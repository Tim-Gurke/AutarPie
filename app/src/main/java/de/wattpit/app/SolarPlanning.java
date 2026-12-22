package de.wattpit.app;

import android.content.*;
import android.database.Cursor;
import android.database.sqlite.*;
import org.json.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Consumer;
import de.wattpit.app.core.VictronSettings;
import de.wattpit.app.core.SolarEquipment;

/** Forecast history is separate from measurements. All history work runs off the UI/bridge thread. */
final class SolarPlanning extends SQLiteOpenHelper {
    static final int ALGORITHM=1722;
    static final String DAILY_ENERGY_CACHE_VERSION="mobile-day-v3";
    private final RollerLedger rollerLedger;
    private final Context context;
    private final String previewName;
    private JSONArray rollerInputs=new JSONArray(),presenceHistory=new JSONArray();
    static volatile String sharedKnowledge="{}";
    private final Repository repository;
    final MobileSolarDisplay display;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private final AtomicBoolean busy=new AtomicBoolean();
    private final AtomicBoolean requestedAgain=new AtomicBoolean();
    private final Consumer<JSONObject> callback;
    private volatile boolean closed;
    final boolean analysis;
    private volatile JSONArray suppliedPresence;
    private volatile JSONObject suppliedPresenceState;
    private volatile long forcedSince=Long.MAX_VALUE;
    private volatile JSONArray invalidationRanges;
    private volatile long analysisUntil,invalidateSince=Long.MAX_VALUE;
    private volatile JSONObject lastKnowledge=new JSONObject();
    private volatile String lastFailure="";
    private volatile boolean displayActive=true;
    private String nativeForecastSeen="";
    private MobileSolarDisplay.LearningInputs historicalWeather;
    private String recoveryKey(){return "planningHistoryRecovery."+RollerLedger.source(repository.prefs);}
    boolean needsHistoricalRecovery(){return repository.prefs.getInt(recoveryKey(),0)<ALGORITHM;}
    void completeHistoricalRecovery(long from,long to){repository.prefs.edit().putInt(recoveryKey(),ALGORITHM).putLong(recoveryKey()+".from",from).putLong(recoveryKey()+".to",to).commit();}
    void rebuildHistory()throws Exception{worker.submit(()->repository.prefs.edit().remove(recoveryKey()).putInt("planningEnergyVersion."+RollerLedger.source(repository.prefs),0).commit()).get(30,TimeUnit.SECONDS);}
    void displayActive(boolean active){displayActive=active;}
    SolarPlanning(Context context,Repository repository,Consumer<JSONObject> callback){
        this(context,repository,callback,"wattpit-planning.db",null);
    }
    SolarPlanning(Context context,Repository repository,Consumer<JSONObject> callback,String database,RollerLedger ledger){
        super(context,database,null,9);this.repository=repository;this.callback=callback;this.context=context.getApplicationContext();previewName=database;analysis=ledger!=null;rollerLedger=ledger==null?RollerLedger.get(context):ledger;display=new MobileSolarDisplay(repository,this);setWriteAheadLoggingEnabled(true);
    }
    @Override public void onCreate(SQLiteDatabase db){
        db.execSQL("CREATE TABLE observations(start INTEGER NOT NULL,end INTEGER NOT NULL,source TEXT NOT NULL,payload TEXT NOT NULL,PRIMARY KEY(start,end,source))");
        db.execSQL("CREATE TABLE forecasts(key TEXT NOT NULL,start INTEGER NOT NULL,end INTEGER NOT NULL,issued INTEGER NOT NULL,payload TEXT NOT NULL,PRIMARY KEY(key,start,end,issued))");
        db.execSQL("CREATE TABLE contexts(at INTEGER PRIMARY KEY,key TEXT NOT NULL,mobile_free INTEGER NOT NULL,source TEXT NOT NULL,solar_key TEXT NOT NULL DEFAULT '',payload TEXT NOT NULL DEFAULT '{}')");
        PlanningConfirmation.create(db);
        MobileSolarDisplay.create(db);
        createModelRevision(db);createDailyJournal(db);MobileDayArchive.create(db);SharedWeatherArchive.create(db);
    }
    @Override public void onUpgrade(SQLiteDatabase db,int oldVersion,int newVersion){
        if(oldVersion<2){db.execSQL("ALTER TABLE contexts ADD COLUMN solar_key TEXT NOT NULL DEFAULT ''");db.execSQL("ALTER TABLE contexts ADD COLUMN payload TEXT NOT NULL DEFAULT '{}'");}
        if(oldVersion<3&&newVersion>=3)PlanningConfirmation.create(db);
        if(oldVersion<4&&newVersion>=4)MobileSolarDisplay.create(db);
        if(oldVersion==4&&newVersion>=5){db.execSQL("ALTER TABLE model_weather ADD COLUMN night INTEGER NOT NULL DEFAULT 0");db.execSQL("ALTER TABLE model_weather ADD COLUMN sunrise INTEGER NOT NULL DEFAULT 0");db.execSQL("ALTER TABLE model_weather ADD COLUMN sunset INTEGER NOT NULL DEFAULT 0");}
        if(oldVersion<6&&newVersion>=6)createModelRevision(db);
        if(oldVersion<7&&newVersion>=7)createDailyJournal(db);
        if(oldVersion<8&&newVersion>=8)MobileDayArchive.create(db);
        if(oldVersion<9&&newVersion>=9)SharedWeatherArchive.create(db);
    }
    private static void createDailyJournal(SQLiteDatabase db){db.execSQL("CREATE TABLE IF NOT EXISTS daily_energy_results(start INTEGER PRIMARY KEY,end INTEGER NOT NULL,token TEXT NOT NULL,payload TEXT NOT NULL)");}
    private static void createModelRevision(SQLiteDatabase db){
        db.execSQL("CREATE TABLE IF NOT EXISTS analysis_model_meta(revision INTEGER NOT NULL)");db.execSQL("INSERT INTO analysis_model_meta SELECT 1 WHERE NOT EXISTS(SELECT 1 FROM analysis_model_meta)");
        db.execSQL("CREATE TABLE IF NOT EXISTS analysis_model_tables(name TEXT PRIMARY KEY,revision INTEGER NOT NULL)");
        for(String table:AnalysisExchange.TABLES){db.execSQL("INSERT OR IGNORE INTO analysis_model_tables VALUES(?,1)",new Object[]{table});for(String event:new String[]{"INSERT","UPDATE","DELETE"})db.execSQL("CREATE TRIGGER IF NOT EXISTS model_"+table+"_"+event+" AFTER "+event+" ON "+table+" BEGIN UPDATE analysis_model_meta SET revision=revision+1; UPDATE analysis_model_tables SET revision=(SELECT revision FROM analysis_model_meta) WHERE name='"+table+"'; END");}
        db.execSQL("CREATE INDEX IF NOT EXISTS analysis_observations ON observations(start)");db.execSQL("CREATE INDEX IF NOT EXISTS analysis_forecasts ON forecasts(start)");
    }
    long modelRevision(){try(Cursor c=getReadableDatabase().rawQuery("SELECT revision FROM analysis_model_meta",null)){return c.moveToFirst()?c.getLong(0):0;}}
    boolean hasObservations(){try(Cursor c=getReadableDatabase().rawQuery("SELECT 1 FROM observations WHERE source=? LIMIT 1",new String[]{RollerLedger.source(repository.prefs)})){return c.moveToFirst();}}
    void analysisPresence(JSONArray rows,JSONObject state,long since,long until){suppliedPresence=rows;suppliedPresenceState=state;forcedSince=Math.min(forcedSince,since);analysisUntil=until;}
    void invalidateLearning(long since){if(since>0)invalidateSince=Math.min(invalidateSince,since);}
    void invalidateLearning(JSONArray ranges){invalidationRanges=ranges;}
    long learningSince(long now)throws Exception{
        long since=now-7L*86400000;String source=source(devices());
        try(Cursor c=getReadableDatabase().rawQuery("SELECT MAX(end) FROM observations WHERE source=? AND end<=?",new String[]{source,""+now})){if(c.moveToFirst()&&!c.isNull(0))since=Math.max(since,c.getLong(0)-2L*86400000);else{long first=repository.db.stats().optLong("from");if(first>0)since=Math.min(since,first);}}
        try(Cursor c=getReadableDatabase().rawQuery("SELECT MIN(start) FROM observations WHERE source=? AND instr(payload,?)>0",new String[]{source,"\"rebuildPending\":true"})){if(c.moveToFirst()&&!c.isNull(0))since=Math.min(since,c.getLong(0));}
        return Math.max(LearningWindow.since(now),Math.min(since,forcedSince));
    }
    void captureNative(){if(analysis)return;try{
        display.record();display.archiveWeather();JSONObject eq=repository.equipment(),plan=setup(),place=new JSONObject(repository.prefs.getString("weatherPlace","{}"));String src=RollerLedger.source(repository.prefs);
        String key=SolarKeys.key(eq,plan,place,src,false,false);if(key.isEmpty())return;
        context(new JSONObject().put("key",key).put("solarKey",SolarKeys.key(eq,plan,place,src,true,false)).put("systemKey",SolarKeys.key(eq,plan,new JSONObject("{\"latitude\":0,\"longitude\":0}"),src,true,true)).toString());
        String weather=repository.prefs.getString("weatherCache","{}");String seen=key+weather;
        if(!AppRole.get(context).equals("central")&&!seen.equals(nativeForecastSeen)){JSONObject w=new JSONObject(weather);String signature=repository.prefs.getString("equipment-v1","{\"version\":1,\"groups\":[]}")+"|"+repository.prefs.getString("solar-setup-v1","{}");if(w.optInt("version")<4||signature.equals(w.optString("signature"))){JSONArray rows=NativeForecast.rows(eq,plan,w,src);if(rows.length()>0)remember(rows.toString());}nativeForecastSeen=seen;}
    }catch(Exception ignored){}}
    JSONObject knowledge(){return lastKnowledge;}
    /** Read already derived rows, without downloading inputs or rebuilding measurement history. */
    JSONObject cachedKnowledge(String expectedSource,String epoch)throws Exception{
        String own=source(devices());if(!own.equals(expectedSource))return null;
        if(analysis&&!epoch.equals(repository.prefs.getString("analysis.epoch","")))return null;
        JSONObject saved=SolarPreviewCache.read(context,previewName,own,epoch,System.currentTimeMillis());if(saved!=null){if(!saved.has("factorInputToken")){saved.put("factorInputToken",factorToken(saved));SolarPreviewCache.save(context,previewName,epoch,saved);}return saved;}
        if(repository.prefs.getInt("planningEnergyVersion."+own,0)!=ALGORITHM)return null;
        long revision=modelRevision(),updated=0;JSONArray samples=new JSONArray(),forecasts=new JSONArray();Set<String> keys=new HashSet<>();SQLiteDatabase db=getReadableDatabase();
        try(Cursor c=db.rawQuery("SELECT payload FROM observations WHERE source=? AND end>=? ORDER BY start DESC LIMIT 3500",new String[]{own,""+LearningWindow.since(System.currentTimeMillis())})){while(c.moveToNext()){JSONObject row=new JSONObject(c.getString(0));samples.put(row);updated=Math.max(updated,row.optLong("to"));keys.add(row.optString("key"));keys.add(row.optString("solarKey",row.optString("key")));}}
        if(samples.length()==0)return null;
        try(Cursor c=db.rawQuery("SELECT payload,MIN(issued) FROM forecasts WHERE issued<=start-43200000 AND issued>=start-259200000 GROUP BY key,start,end ORDER BY start DESC LIMIT 15000",null)){while(c.moveToNext()&&forecasts.length()<3500){JSONObject row=new JSONObject(c.getString(0));if(keys.contains(row.optString("key")))forecasts.put(row);}}
        if(revision!=modelRevision()||!own.equals(source(devices())))return null;
        saved=new JSONObject().put("source",own).put("updated",updated).put("observations",samples).put("forecasts",forecasts).put("confirmedSetups",new JSONArray()).put("cached",true).put("stale",true);
        saved.put("factorInputToken",factorToken(saved));try{SolarPreviewCache.save(context,previewName,epoch,saved);}catch(Exception ignored){}return saved;
    }
    JSONObject refreshComparisons(JSONObject saved)throws Exception{
        Set<String> keys=new HashSet<>();JSONArray observations=saved.optJSONArray("observations"),previous=saved.optJSONArray("forecasts");
        for(JSONArray rows:new JSONArray[]{observations,previous})if(rows!=null)for(int i=0;i<rows.length();i++){JSONObject row=rows.getJSONObject(i);keys.add(row.optString("key"));keys.add(row.optString("solarKey"));}
        JSONArray forecasts=new JSONArray();try(Cursor cursor=getReadableDatabase().rawQuery("SELECT payload,MIN(issued) FROM forecasts WHERE issued<=start-43200000 AND issued>=start-259200000 GROUP BY key,start,end ORDER BY start DESC LIMIT 15000",null)){
            while(cursor.moveToNext()&&forecasts.length()<3500){JSONObject row=new JSONObject(cursor.getString(0));if(keys.contains(row.optString("key")))forecasts.put(row);}
        }
        saved.put("forecasts",forecasts);saved.put("factorInputToken",factorToken(saved));SolarPreviewCache.save(context,previewName,repository.prefs.getString("analysis.epoch",""),saved);return saved;
    }
    static String factorToken(JSONObject data)throws Exception{
        StringBuilder text=new StringBuilder("factor-input-v1|").append(ALGORITHM).append("|").append(data.optString("source")).append(data.optJSONArray("observations"));
        Set<String> intervals=new HashSet<>();JSONArray rows=data.optJSONArray("observations"),forecasts=data.optJSONArray("forecasts");
        if(rows!=null)for(int i=0;i<rows.length();i++){JSONObject r=rows.getJSONObject(i);intervals.add(r.optString("solarKey",r.optString("key"))+":"+r.optLong("from")+":"+r.optLong("to"));}
        if(forecasts!=null)for(int i=0;i<forecasts.length();i++){JSONObject f=forecasts.getJSONObject(i);if(intervals.contains(f.optString("key")+":"+f.optLong("from")+":"+f.optLong("to")))text.append(f);}
        return AnalysisResultCache.hash(text.toString());
    }
    void clearPreview(){SolarPreviewCache.clear(context,previewName);}
    JSONObject calculateKnowledge()throws Exception{request();JSONObject value=worker.submit(()->lastKnowledge).get(120,TimeUnit.SECONDS);if(value.length()==0||!lastFailure.isEmpty())throw new java.io.IOException(lastFailure.isEmpty()?"Lerndaten konnten nicht berechnet werden.":lastFailure);return value;}
    void flushInputs()throws Exception{worker.submit(()->{}).get(10,TimeUnit.SECONDS);}
    private MobileSolarDisplay.Model displayModel(long from,long to,String source)throws Exception{
        long lookback=Math.max(0,from/86400000L*86400000L-4L*86400000L);MobileSolarDisplay.Model potential=display.model(lookback,to);
        TransferFlow transfers=TransferFlow.read(repository,rollerLedger,from,to);
        boolean needsAccounting=false;for(de.wattpit.app.core.EnergyIntegral.ModelInterval m:potential.extra)if(m.estimated&&m.interval.to>from&&m.interval.from<to){needsAccounting=true;break;}
        if(!needsAccounting){MobileSolarDisplay.Model result=new MobileSolarDisplay.Model();for(de.wattpit.app.core.EnergyIntegral.ModelInterval m:potential.extra){long a=Math.max(from,m.interval.from),b=Math.min(to,m.interval.to);if(b>a)result.extra.add(m.slice(a,b));}for(de.wattpit.app.core.EnergyIntegral.ModelInterval m:potential.mobile){long a=Math.max(from,m.interval.from),b=Math.min(to,m.interval.to);if(b>a)result.mobile.add(m.slice(a,b));}result.transfers=transfers;transfers.include(result.extra);return result;}
        List<de.wattpit.app.core.SampleTimeline.Interval> special=new ArrayList<>();JSONArray rows=rollerLedger.read(RollerLedger.source(repository.prefs),lookback,to);
        for(int i=0;i<rows.length();i++){JSONObject r=rows.getJSONObject(i);long a=r.optLong("from"),b=r.optLong("to");double wh=r.optDouble("wh",Double.NaN);if(b>a&&Double.isFinite(wh)&&wh>=0)special.add(new de.wattpit.app.core.SampleTimeline.Interval(a,b,wh*3600000/(b-a),wh*3600000/(b-a)));}
        de.wattpit.app.core.MobileSolarAccounting.Result adjusted=repository.db.adjustMobileModel(lookback,from,to,source,potential.extra,potential.mobile,special,transfers.external);
        MobileSolarDisplay.Model result=new MobileSolarDisplay.Model();result.extra.addAll(adjusted.extra);result.transfers=transfers;transfers.include(result.extra);result.mobile.addAll(adjusted.mobile);result.missingPriorMillis=adjusted.missingPriorMillis;result.abnormalMillis=adjusted.abnormalMillis;result.limitedMillis=adjusted.limitedMillis;return result;
    }
    private JSONObject modelNotes(JSONObject data,MobileSolarDisplay.Model model)throws Exception{
        data.getJSONObject("summary").put("missingPriorMillis",model.missingPriorMillis).put("abnormalMillis",model.abnormalMillis).put("limitedUnknownMillis",model.limitedMillis).put("mobileAccountingVersion",2);return data;
    }
    JSONObject energyFlow(long from,long to,long solarFrom,long solarTo,String source)throws Exception{
        long until=Math.min(to,System.currentTimeMillis());MobileSolarDisplay.Model model=displayModel(from,until,source);
        JSONObject result=repository.db.energyFlow(from,until,solarFrom,solarTo,source,model.extra,model.mobile).put("accountingVersion",2);
        modelNotes(result.getJSONObject("consumption"),model);
        TransferFlow t=model.transfers;
        result.put("transfers",t.totals(from,until));
        result.put("external",repository.db.energyJson(de.wattpit.app.core.EnergyIntegral.calculateIntervals(t.external,from,until,false,true),from,until,"external"));
        JSONObject net=repository.db.energyJson(de.wattpit.app.core.EnergyIntegral.calculateIntervals(t.net,from,until,false,true),from,until,"rollerNet");
        net.getJSONObject("summary").put("estimated",!t.draw.isEmpty());
        result.put("rollerNet",net);
        JSONObject mobile=modelNotes(result.getJSONObject("mobile"),model);
        if(source.equals("all")&&until>from&&until-from<=26L*3600000){
            try{archiveDisplayedMobileDay(from,until,mobile.getJSONObject("summary"),model);}
            catch(Exception ignored){} // The live result remains usable even if local storage is unavailable.
        }
        return result;
    }

    private JSONObject mobileWeather()throws JSONException{
        return new JSONObject(repository.prefs.getString("weatherCache","{}"));
    }

    private java.time.ZoneId analysisZone(JSONObject weather){
        return new ZoneIdHolder(weather.optString("analysisTimezone",weather.optString("timezone",
            repository.prefs.getString("analysisTimezone",TimeZone.getDefault().getID())))).value;
    }

    String mobileArchiveOwner()throws Exception{
        String epoch=analysis?repository.prefs.getString("analysis.epoch",""):HistoryExchange.epoch(repository.db);
        return epoch+"|"+RollerLedger.source(repository.prefs);
    }

    JSONArray savedMobileDays()throws Exception{
        return MobileDayArchive.read(getReadableDatabase(),mobileArchiveOwner());
    }

    java.time.ZoneId weatherZone()throws JSONException{return analysisZone(mobileWeather());}

    JSONObject weatherDay(String date)throws JSONException{
        JSONArray days=mobileWeather().optJSONArray("days");
        if(days!=null)for(int i=0;i<days.length();i++){
            JSONObject row=days.getJSONObject(i);
            if(date.equals(row.optString("day")))return row;
        }
        return new JSONObject();
    }

    JSONObject claimWeatherDay(String date,long now)throws Exception{
        java.time.ZoneId zone=weatherZone();
        java.time.LocalDate day=java.time.LocalDate.parse(date),today=java.time.Instant.ofEpochMilli(now).atZone(zone).toLocalDate();
        if(day.isBefore(today.minusDays(1096)))throw new IllegalArgumentException();
        long sunset=weatherDay(date).optLong("sunset");
        return SharedWeatherArchive.claim(getWritableDatabase(),mobileArchiveOwner(),day,today,now,sunset>0&&sunset<=now);
    }

    private void archiveDisplayedMobileDay(long from,long until,JSONObject summary,MobileSolarDisplay.Model model)throws Exception{
        JSONObject weather=mobileWeather();
        java.time.ZoneId zone=analysisZone(weather);
        java.time.LocalDate date=java.time.Instant.ofEpochMilli(from).atZone(zone).toLocalDate();
        long start=date.atStartOfDay(zone).toInstant().toEpochMilli();
        long end=date.plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli();
        JSONObject sun=null;
        JSONArray weatherDays=weather.optJSONArray("days");
        if(weatherDays!=null)for(int i=0;i<weatherDays.length();i++){
            JSONObject row=weatherDays.getJSONObject(i);
            if(date.toString().equals(row.optString("day"))){sun=row;break;}
        }
        long rise=sun==null?0:sun.optLong("sunrise"),set=sun==null?0:sun.optLong("sunset");
        boolean daylight=rise>=start&&set>rise&&set<=end;
        if(until>end||!((from==start&&until==end)||(daylight&&(from==start||from==rise)&&until>=set)))return;
        double wh=summary.optDouble("last",Double.NaN);
        if(!Double.isFinite(wh)||wh<0||wh==0&&!display.hasHistoricalSetup(from))return;
        long covered=0;
        long windowStart=daylight?rise:start;
        long windowEnd=daylight?set:end;
        for(var row:model.mobile)covered+=Math.max(0,Math.min(windowEnd,row.interval.to)-Math.max(windowStart,row.interval.from));
        if(covered==0)return;
        JSONObject saved=new JSONObject().put("day",date.toString()).put("mobileWh",wh)
            .put("mobileCoveredMillis",covered).put("mobilePeriodMillis",windowEnd-windowStart)
            .put("mobilePeriods",mobilePeriods(model));
        String owner=mobileArchiveOwner();
        JSONObject previous=MobileDayArchive.day(getReadableDatabase(),owner,date.toString());
        if(previous==null||!saved.toString().equals(previous.toString())&&covered/(double)(windowEnd-windowStart)>=previous.optLong("mobileCoveredMillis")/(double)Math.max(1,previous.optLong("mobilePeriodMillis")))
            MobileDayArchive.save(getWritableDatabase(),owner,saved);
    }

    JSONObject completeMobileDay(long from,long to)throws Exception{return completeMobileDay(from,to,false);}
    JSONObject completeMobileDay(long from,long to,boolean refresh)throws Exception{
        JSONObject weather=mobileWeather();
        java.time.ZoneId zone=analysisZone(weather);
        java.time.LocalDate date=java.time.Instant.ofEpochMilli(from).atZone(zone).toLocalDate();
        long start=date.atStartOfDay(zone).toInstant().toEpochMilli(),end=date.plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli();
        long until=Math.min(end,Math.min(to,System.currentTimeMillis()));
        if(from!=start||until<=start)throw new IllegalArgumentException("Ungültiger Solartag.");
        String owner=mobileArchiveOwner();
        JSONObject retained=MobileDayArchive.day(getReadableDatabase(),owner,date.toString());
        JSONObject summary=new JSONObject().put("day",date.toString());
        String basisToken=AnalysisResultCache.token(repository,this,rollerLedger,Math.max(0,start-5L*86400000),until);
        if(!refresh&&retained!=null&&basisToken.equals(retained.optString("transferBasis"))&&retained.has("mobileWh")){
            summary=retained;
        }else{
            JSONObject row=dailyEnergy(start,until,weather).getJSONArray("days").getJSONObject(0);
            // Recover a completed estimate if its old model inputs are no longer available.
            if(retained!=null&&retained.has("mobileWh")&&(!row.has("mobileWh")||
                    row.optLong("mobileCoveredMillis")<retained.optLong("mobileCoveredMillis"))){
                for(String k:new String[]{"mobileWh","mobileCoveredMillis","mobilePeriodMillis","mobilePeriods"})
                    if(retained.has(k))row.put(k,retained.get(k));
                summary.put("mobileRetained",true);
            }
            summary.put("transferBasis",basisToken);
            for(String field:new String[]{"externalWh","rollerNetWh","rollerInWh","rollerReturnWh","rollerDrawWh","pairedDischargeWh","observedRatio","balanceWh","mobileWh","mobileCoveredMillis","mobilePeriodMillis","mobilePeriods"})
                if(row.has(field))summary.put(field,row.get(field));
        }
        JSONObject sun=weatherDay(date.toString());
        long rise=sun.optLong("sunrise"),set=sun.optLong("sunset");
        long daylightFrom=rise>=start&&rise<until&&set>rise&&set<=end?rise:start;
        long daylightTo=daylightFrom==rise?Math.min(until,set):until;
        if(!summary.has("fixedWh"))repository.db.fixedSolarDay(summary,daylightFrom,daylightTo);
        if(summary.optLong("fixedCoveredMillis")<daylightTo-daylightFrom)
            useRegulatorDay(summary,repository.db.daily(),repository.configs(),daylightTo-daylightFrom);
        // A missing basis is retained as a status for this day, not as 0 Wh.
        MobileDayArchive.save(getWritableDatabase(),owner,summary.put("checkedAt",System.currentTimeMillis()));
        return summary;
    }
    static void useRegulatorDay(JSONObject row,JSONArray archive,JSONArray devices,long duration)throws JSONException{
        if(archive==null||devices==null||duration<=0)return;
        String regulator="";
        for(int i=0;i<devices.length();i++)if(devices.getJSONObject(i).optString("kind").equals("solar")){
            regulator=devices.getJSONObject(i).optString("mac");break;
        }
        for(int i=0;i<archive.length();i++){
            JSONObject entry=archive.getJSONObject(i);double wh=entry.optDouble("Yield(Wh)",Double.NaN);
            if(row.optString("day").equals(entry.optString("day"))&&regulator.equals(entry.optString("device",regulator))&&Double.isFinite(wh)&&wh>=0){
                row.put("fixedWh",wh).put("fixedCoveredMillis",duration).put("fixedPeriodMillis",duration).put("fixedSource","regulator");
                return;
            }
        }
    }
    JSONObject energyFlow(long from,long to,long solarFrom,String source)throws Exception{return energyFlow(from,to,solarFrom,to,source);}
    JSONObject dashboardData(long from,long to,String metric)throws Exception{
        if(metric.equals("externalPower")){
            TransferFlow t=TransferFlow.read(repository,rollerLedger,from,Math.min(to,System.currentTimeMillis()));
            JSONArray points=new JSONArray();long previous=0;double last=0;
            int stride=Math.max(1,(t.external.size()+1199)/1200),i=0;
            for(var x:t.external){
                if(i++%stride==0||x.from!=previous||i==t.external.size())
                    points.put(new JSONObject().put("t",x.to).put("v",x.b).put("gap",x.from!=previous));
                previous=x.to;last=x.b;
            }
            return new JSONObject().put("points",points).put("summary",new JSONObject().put("last",previous>0?last:JSONObject.NULL).put("n",points.length()));
        }
        if(metric.equals("mobileSolarPower")){long until=Math.min(to,System.currentTimeMillis());MobileSolarDisplay.Model model=displayModel(from,until,"all");return modelNotes(display.power(from,until,model),model);}
        String kind=metric.equals("externalEnergy")?"external":metric.equals("rollerNetEnergy")?"rollerNet":metric.equals("mobileSolarEnergy")?"mobile":metric.equals("consumptionEnergy")?"consumption":metric.equals("flowSolarEnergy")?"solar":metric.equals("flowBalanceEnergy")?"balance":null;
        return kind==null?repository.db.dashboardData(from,to,metric):energyFlow(from,to,from,to,"all").getJSONObject(kind);
    }
    JSONArray history(long from,long to,String metric,String source)throws Exception{
        if(metric.equals("externalPower")||metric.equals("mobileSolarPower"))return dashboardData(from,to,metric).getJSONArray("points");
        String kind=metric.equals("externalEnergy")?"external":metric.equals("rollerNetEnergy")?"rollerNet":metric.equals("mobileSolarEnergy")?"mobile":metric.equals("consumptionEnergy")?"consumption":metric.equals("flowSolarEnergy")?"solar":metric.equals("flowBalanceEnergy")?"balance":null;
        return kind==null?repository.db.query(from,to,metric,source):energyFlow(from,to,from,to,source).getJSONObject(kind).getJSONArray("points");
    }
    JSONObject dailyEnergy(long from,long to,JSONObject weather)throws Exception{
        if(from<0||to<=from||to-from>32L*86400000)throw new IllegalArgumentException("Ungültiger Tageszeitraum.");
        long until=Math.min(to,System.currentTimeMillis());ZoneIdHolder zone=new ZoneIdHolder(weather.optString("analysisTimezone",weather.optString("timezone",repository.prefs.getString("analysisTimezone",TimeZone.getDefault().getID()))));
        JSONObject basis=new JSONObject(weather.toString()).put("analysisTimezone",zone.value.getId());JSONArray days=new JSONArray();int reused=0,calculated=0;
        for(long start=from;start<until;){checkpoint();long end=Math.min(until,java.time.Instant.ofEpochMilli(start).atZone(zone.value).toLocalDate().plusDays(1).atStartOfDay(zone.value).toInstant().toEpochMilli());
            long prior=Math.max(0,start/86400000L*86400000L-4L*86400000L);String token=AnalysisResultCache.token(repository,this,rollerLedger,prior,end);String date=java.time.Instant.ofEpochMilli(start).atZone(zone.value).toLocalDate().toString();JSONArray dayBasis=new JSONArray().put(zone.value.getId());JSONArray givenDays=basis.optJSONArray("days");if(givenDays!=null)for(int j=0;j<givenDays.length();j++){JSONObject w=givenDays.getJSONObject(j);if(date.equals(w.optString("day")))dayBasis.put(w.opt("sunrise")).put(w.opt("sunset"));}token=AnalysisResultCache.hash(token+dayBasis.toString()+DAILY_ENERGY_CACHE_VERSION);JSONObject part=null;
            try(Cursor cursor=getReadableDatabase().rawQuery("SELECT payload FROM daily_energy_results WHERE start=? AND end=? AND token=?",new String[]{""+start,""+end,token})){if(cursor.moveToFirst())try{part=new JSONObject(cursor.getString(0));}catch(JSONException ignored){}}
            if(part==null){
                MobileSolarDisplay.Model model=displayModel(start,end,"all");
                part=repository.db.dailyEnergy(start,end,basis,model.extra);
                appendMobileDay(part.getJSONArray("days"),start,end,model);
                JSONObject transfers=model.transfers.totals(start,end);
                for(int k=0;k<part.getJSONArray("days").length();k++){
                    JSONObject d=part.getJSONArray("days").getJSONObject(k);
                    for(Iterator<String> it=transfers.keys();it.hasNext();){String key=it.next();d.put(key,transfers.get(key));}
                }
                calculated++;
            }else reused++;
            JSONArray values=part.getJSONArray("days"),weatherDays=basis.optJSONArray("days");
            for(int i=0;i<values.length();i++){JSONObject day=values.getJSONObject(i);if(weatherDays!=null)for(int j=0;j<weatherDays.length();j++){JSONObject w=weatherDays.getJSONObject(j);if(!day.optString("day").equals(w.optString("day")))continue;for(String field:new String[]{"temperature","temperatureMin","temperatureMax"})if(w.has(field))day.put(field,w.get(field));day.put("temperatureSource","weather-model");break;}days.put(day);}
            ContentValues entry=new ContentValues();entry.put("start",start);entry.put("end",end);entry.put("token",token);entry.put("payload",part.toString());getWritableDatabase().insertWithOnConflict("daily_energy_results",null,entry,SQLiteDatabase.CONFLICT_REPLACE);start=end;
        }
        return new JSONObject().put("days",days).put("accountingVersion",2).put("reusedDays",reused).put("calculatedDays",calculated);

    }

    private void appendMobileDay(JSONArray days,long start,long end,MobileSolarDisplay.Model model)throws JSONException{
        double wh=0;
        long covered=0;
        for(de.wattpit.app.core.EnergyIntegral.ModelInterval row:model.mobile){
            long duration=row.interval.to-row.interval.from;
            covered+=duration;
            wh+=(row.interval.a+row.interval.b)*0.5*duration/3600000;
        }
        if(covered==0||!Double.isFinite(wh)||wh<0||wh==0&&!display.hasHistoricalSetup(start))return;
        JSONArray periods=mobilePeriods(model);
        for(int i=0;i<days.length();i++){
            days.getJSONObject(i).put("mobileWh",wh).put("mobileCoveredMillis",covered)
                .put("mobilePeriodMillis",end-start).put("mobilePeriods",periods);
        }
    }

    private JSONArray mobilePeriods(MobileSolarDisplay.Model model)throws JSONException{
        JSONArray periods=new JSONArray();
        JSONObject previous=null;
        for(var row:model.mobile){
            if(!row.estimated)continue;
            long from=row.interval.from,to=row.interval.to;
            if(previous!=null&&previous.getLong("to")==from){
                previous.put("to",to);
            }else{
                previous=new JSONObject().put("from",from).put("to",to);
                periods.put(previous);
            }
        }
        return periods;
    }
    private static final class ZoneIdHolder{final java.time.ZoneId value;ZoneIdHolder(String id){java.time.ZoneId zone;try{zone=java.time.ZoneId.of(id);}catch(Exception e){zone=java.time.ZoneId.systemDefault();}value=zone;}}
    static JSONObject checked(JSONObject input,JSONObject equipment)throws JSONException{
        if(input.has("version")&&input.optInt("version")!=1)throw new IllegalArgumentException("Unbekannte Aufstellung.");
        JSONObject groups=new JSONObject(),given=input.optJSONObject("groups");JSONArray list=equipment.getJSONArray("groups");
        for(int i=0;i<list.length();i++){
            JSONObject g=list.getJSONObject(i),p=given==null?null:given.optJSONObject(g.getString("id"));if(p==null)p=new JSONObject();
            Object az=JSONObject.NULL;if(!p.isNull("azimuth")){double value=p.getDouble("azimuth");if(!Double.isFinite(value)||value<0||value>=360)throw new IllegalArgumentException("Bitte eine gültige Himmelsrichtung wählen.");az=value;}
            JSONArray shade=p.optJSONArray("shade"),clean=new JSONArray();if(shade!=null&&shade.length()!=3)throw new IllegalArgumentException("Bitte die Verschattung prüfen.");
            for(int j=0;j<3;j++){if(shade==null||shade.isNull(j))clean.put(JSONObject.NULL);else{double v=shade.getDouble(j);if(v!=Math.rint(v)||v<0||v>3)throw new IllegalArgumentException("Bitte die Verschattung prüfen.");clean.put((int)v);}}
            groups.put(g.getString("id"),new JSONObject().put("active",p.optBoolean("active",!g.optString("placement").equals("mobile")&&g.optBoolean("defaultActive",true))).put("azimuth",az).put("shade",clean));
        }
        JSONArray manual=input.optJSONArray("manual"),values=new JSONArray();if(manual!=null&&manual.length()!=4)throw new IllegalArgumentException("Bitte die saisonalen Verbrauchswerte prüfen.");
        for(int i=0;i<4;i++){if(manual==null||manual.isNull(i))values.put(JSONObject.NULL);else{double v=manual.getDouble(i);if(!Double.isFinite(v)||v<0||v>100000)throw new IllegalArgumentException("Bitte gültige Verbrauchswerte eingeben.");values.put(v);}}
        return new JSONObject().put("version",1).put("groups",groups).put("usageMode",input.optString("usageMode").equals("manual")?"manual":"auto").put("manual",values);
    }
    JSONObject setup()throws Exception{return checked(new JSONObject(repository.prefs.getString("solar-setup-v1","{}")),repository.equipment());}
    static String geometry(JSONObject g,JSONObject p){
        if(g.isNull("tilt"))return null;double tilt=g.optDouble("tilt",Double.NaN);if(!Double.isFinite(tilt))return null;
        double az=tilt==0?180:p==null?Double.NaN:p.optDouble("azimuth",Double.NaN);if(!Double.isFinite(az))return null;
        return decimal(tilt)+":"+decimal(az-180);
    }
    private static String decimal(double value){return java.math.BigDecimal.valueOf(value).stripTrailingZeros().toPlainString();}
    void save(String json,boolean newSite)throws Exception{
        if(json.length()>32000)throw new IllegalArgumentException("Die Aufstellung ist zu groß.");
        JSONObject clean=checked(new JSONObject(json),repository.equipment());
        if(newSite){JSONArray groups=repository.equipment().getJSONArray("groups");for(int i=0;i<groups.length();i++){JSONObject g=groups.getJSONObject(i);if(g.optString("placement").equals("mobile"))clean.getJSONObject("groups").getJSONObject(g.getString("id")).put("active",false);}}
        if(!repository.prefs.edit().putString("solar-setup-v1",clean.toString()).commit())throw new java.io.IOException();
        WeatherClient.refresh(repository,false);
    }
    void saveSite(String setupJson,String placeJson)throws Exception{
        if(setupJson.length()>32000||placeJson.length()>2000)throw new IllegalArgumentException("Die Aufstellung ist zu groß.");
        JSONObject clean=checked(new JSONObject(setupJson),repository.equipment()),given=new JSONObject(placeJson);
        android.content.SharedPreferences.Editor edit=repository.prefs.edit().putString("solar-setup-v1",clean.toString());
        if(given.length()>0)WeatherClient.storePlace(repository,edit,WeatherClient.checkedPlace(given));
        if(!edit.commit())throw new java.io.IOException();SuppliesStore.recordSite(repository);WeatherClient.refresh(repository,false);
    }
    JSONObject comparison(String owner,String first,String last)throws Exception{
        java.time.LocalDate start=java.time.LocalDate.parse(first),end=java.time.LocalDate.parse(last);
        java.time.ZoneId zone=weatherZone();
        if(end.isBefore(start)||end.isAfter(start.plusDays(30))||!end.isBefore(java.time.LocalDate.now(zone)))
            throw new IllegalArgumentException("Bitte bis zu 31 abgeschlossene Tage wählen.");
        SQLiteDatabase db=getReadableDatabase();
        JSONObject result=new JSONObject().put("first",first).put("last",last).put("zone",zone.getId());
        JSONArray days=new JSONArray(),originals=new JSONArray(),observed=new JSONArray(),predicted=new JSONArray();
        for(java.time.LocalDate date=start;!date.isAfter(end);date=date.plusDays(1)){
            JSONObject row=SharedWeatherArchive.get(db,owner,"day",date.toString());
            days.put(row!=null?row:new JSONObject().put("day",date.toString()));
        }
        try(Cursor c=db.rawQuery("SELECT payload FROM shared_weather_results WHERE owner=? AND kind='forecast' AND id>=? AND id<? ORDER BY id",
                new String[]{owner,first+"/",end.plusDays(1)+"/"})){
            while(c.moveToNext())originals.put(new JSONObject(c.getString(0)));
        }
        String from=""+start.atStartOfDay(zone).toInstant().toEpochMilli(),to=""+end.plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli();
        try(Cursor c=db.rawQuery("SELECT payload FROM observations WHERE source=? AND start>=? AND start<? ORDER BY start",new String[]{source(devices()),from,to})){
            while(c.moveToNext()){
                JSONObject sample=new JSONObject(c.getString(0)),clean=new JSONObject();
                for(String k:new String[]{"day","slot","key","solarKey","from","to","solar","yieldParts","learningVersion","solarEligible","solarCoverage","mobileFree","coverage","bulkCoverage","rebuildPending"})
                    if(sample.has(k))clean.put(k,sample.get(k));
                observed.put(clean);
            }
        }
        try(Cursor c=db.rawQuery("SELECT payload,MIN(issued) FROM forecasts WHERE start>=? AND start<? AND issued<=start-43200000 AND issued>=start-259200000 GROUP BY key,start,end",new String[]{from,to})){
            while(c.moveToNext())predicted.put(new JSONObject(c.getString(0)));
        }
        return result.put("days",days).put("originals",originals).put("observed",observed).put("predicted",predicted);
    }
    JSONObject forecastLimits(long from,long to)throws Exception{
        if(from<0||to<=from||to-from>26L*3600000||to>System.currentTimeMillis())throw new java.io.IOException("Ungültiges Tageslichtfenster.");
        String[] devices=devices();
        return repository.db.observedSolarLimits(from,to,devices[0],devices[1]);
    }
    private String[] devices()throws JSONException{
        return selectedDevices(repository.configs());
    }
    private static String[] selectedDevices(JSONArray configs)throws JSONException{String solar="",shunt="";for(int i=0;i<configs.length();i++){JSONObject d=configs.getJSONObject(i);if(d.optString("kind").equals("solar"))solar=d.optString("mac");if(d.optString("kind").equals("shunt"))shunt=d.optString("mac");}return new String[]{solar,shunt};}
    static String selectedSource(JSONArray configs)throws Exception{return source(selectedDevices(configs));}
    private static String source(String[] devices)throws Exception{
        byte[] hash=MessageDigest.getInstance("SHA-256").digest(String.join("|",devices).getBytes(StandardCharsets.UTF_8));StringBuilder out=new StringBuilder();for(byte b:hash)out.append(String.format(Locale.ROOT,"%02x",b&255));return out.toString();
    }
    private boolean mobileFree()throws Exception{
        JSONObject settings=setup().getJSONObject("groups");JSONArray groups=repository.equipment().getJSONArray("groups");
        for(int i=0;i<groups.length();i++){JSONObject g=groups.getJSONObject(i);if(settings.getJSONObject(g.getString("id")).optBoolean("active")&&(g.optString("placement").equals("mobile")||!g.optString("measurement").equals("solar")))return false;}return true;
    }
    void context(String input){
        if(closed||input.length()>300)return;
        try{
            JSONObject keys=input.startsWith("{")?new JSONObject(input):new JSONObject().put("key",input).put("solarKey",input);
            String key=keys.optString("key"),solarKey=keys.optString("solarKey",key),systemKey=keys.optString("systemKey","");
            if(!key.matches("k-[a-f0-9]{16}")||!solarKey.matches("k-[a-f0-9]{16}")||!systemKey.isEmpty()&&!systemKey.matches("k-[a-f0-9]{16}"))return;
            // Capture at the bridge call, before another quick mobile/site change can alter prefs.
            String source=source(devices());boolean free=mobileFree();long at=System.currentTimeMillis();
            JSONObject payload=new JSONObject().put("systemKey",systemKey).put("equipment",repository.equipment()).put("setup",setup()).put("place",new JSONObject(repository.prefs.getString("weatherPlace","{}")));
            worker.execute(()->{try{
                SQLiteDatabase db=getWritableDatabase();
                try(Cursor c=db.rawQuery("SELECT at,key,mobile_free,solar_key,payload FROM contexts WHERE source=? ORDER BY at DESC LIMIT 1",new String[]{source})){
                    if(c.moveToFirst()&&key.equals(c.getString(1))&&free==(c.getInt(2)==1)){
                        if(payload.toString().equals(c.getString(4))&&solarKey.equals(c.getString(3)))return;
                        // A matching legacy key already encodes exactly this equipment and setup.
                        if(c.getString(4).equals("{}")){ContentValues v=new ContentValues();v.put("payload",payload.toString());v.put("solar_key",solarKey);db.update("contexts",v,"at=? AND source=?",new String[]{c.getString(0),source});return;}
                    }
                }
                ContentValues v=new ContentValues();v.put("at",at);v.put("key",key);v.put("source",source);v.put("mobile_free",free?1:0);v.put("solar_key",solarKey);v.put("payload",payload.toString());db.insertWithOnConflict("contexts",null,v,SQLiteDatabase.CONFLICT_REPLACE);
            }catch(Exception ignored){/* Unknown context remains ineligible for estimated daylight learning. */}});
        }catch(Exception ignored){}
    }
    void remember(String json){
        if(closed||json.length()>128000)return;worker.execute(()->{SQLiteDatabase db=null;try{
            JSONArray rows=new JSONArray(json);if(rows.length()>48)return;db=getWritableDatabase();db.beginTransaction();long now=System.currentTimeMillis();
            for(int i=0;i<rows.length();i++){
                JSONObject row=rows.getJSONObject(i);String key=row.getString("key");long from=row.getLong("from"),to=row.getLong("to"),issued=row.getLong("issued");double wh=row.getDouble("wh");
                if(!key.matches("k-[a-f0-9]{16}")||!Double.isFinite(wh)||wh<0||wh>10000000||issued>now+60000||issued<now-86400000||from<issued||from>issued+16L*86400000||to<=from||to-from>12L*3600000)throw new IllegalArgumentException();
                ContentValues v=new ContentValues();v.put("key",key);v.put("start",from);v.put("end",to);v.put("issued",issued);v.put("payload",row.toString());db.insertWithOnConflict("forecasts",null,v,SQLiteDatabase.CONFLICT_IGNORE);
            }db.delete("forecasts","start<?",new String[]{""+(LearningWindow.since(now))});db.setTransactionSuccessful();
        }catch(Exception ignored){}finally{if(db!=null&&db.inTransaction())db.endTransaction();}});
    }
    private static final class ContextEntry {
        final long at;final String key,solarKey;final boolean free;final JSONObject payload;
        ContextEntry(Cursor c)throws Exception{at=c.getLong(0);key=c.getString(1);free=c.getInt(2)==1;solarKey=c.getString(3).isEmpty()?key:c.getString(3);payload=new JSONObject(c.getString(4));}
    }
    private static ContextEntry at(NavigableMap<Long,ContextEntry> entries,long time){Map.Entry<Long,ContextEntry> e=entries.floorEntry(time);return e==null?null:e.getValue();}
    private static boolean samePlace(JSONObject a,JSONObject b){
        if(a==null||b==null)return false;
        for(String name:new String[]{"latitude","longitude"}){double x=a.optDouble(name,Double.NaN),y=b.optDouble(name,Double.NaN);if(!Double.isFinite(x)||!Double.isFinite(y)||Math.round(x*1000)!=Math.round(y*1000))return false;}return true;
    }
    private static JSONObject profileAt(JSONArray profiles,long from,long to)throws Exception{
        for(int i=profiles.length()-1;i>=0;i--){JSONObject p=profiles.getJSONObject(i);long start=p.getLong("since"),end=p.getLong("until");
            if(from>=start&&to<=end+(i==profiles.length()-1?VictronSettings.MAX_AGE:0))return p.getJSONObject("values");
        }return null;
    }
    private static Double number(JSONObject value,String key){double n=value==null?Double.NaN:value.optDouble(key,Double.NaN);return Double.isFinite(n)?n:null;}
    private static boolean unrestricted(JSONObject segment,JSONObject profile){
        return profile!=null&&segment.optDouble("bulkCoverage",0)>=.98&&segment.optDouble("errorMax",Double.NaN)==0
            &&VictronSettings.limit(3,segment.optDouble("voltageMax",Double.NaN),segment.optDouble("currentMax",Double.NaN),number(profile,"absorptionVoltage"),number(profile,"maxChargeCurrent"),number(profile,"temperatureCompensation")).equals("clear");
    }
    /** Potential unmetered generation is only a labelled estimate for unconstrained daylight. */
    private static Double mobileEstimate(JSONObject snapshot,JSONObject weather,long from,long to,int slot)throws Exception{
        JSONObject plan=snapshot.optJSONObject("setup"),equipment=snapshot.optJSONObject("equipment");if(plan==null||equipment==null)return null;
        JSONArray groups=equipment.getJSONArray("groups"),series=weather.optJSONArray("solar");double result=0;
        for(int i=0;i<groups.length();i++){
            JSONObject g=groups.getJSONObject(i),p=plan.getJSONObject("groups").getJSONObject(g.getString("id"));
            if(!p.optBoolean("active")||g.optString("measurement").equals("solar"))continue;
            String geometry=geometry(g,p);if(geometry==null||series==null)return null;JSONArray values=null;
            for(int j=0;j<series.length();j++)if(geometry.equals(series.getJSONObject(j).optString("geometry")))values=series.getJSONObject(j).optJSONArray("values");
            if(values==null)return null;long covered=0;double irradiance=0;
            for(int j=0;j<values.length();j++){
                JSONObject h=values.getJSONObject(j);long end=h.optLong("t"),a=Math.max(from,end-3600000),b=Math.min(to,end);if(b<=a)continue;
                double v=h.optDouble("v",Double.NaN);if(!Double.isFinite(v)||v<0)return null;covered+=b-a;irradiance+=v*(b-a)/3600000.0;
            }
            if(covered!=to-from)return null;JSONArray shade=p.getJSONArray("shade");int value=shade.isNull(slot)?0:shade.getInt(slot);
            double factor=SolarEquipment.yieldFactor(g.optString("controller"),g.optString("controllerType","auto"),g.optString("yieldMode"),number(g,"yieldFactor"));
            result+=g.getInt("count")*g.getDouble("watts")*irradiance/1000*factor*new double[]{1,.8,.55,.25}[value];
        }return result;
    }
    private static boolean unmetered(JSONObject snapshot)throws Exception{
        JSONObject equipment=snapshot.getJSONObject("equipment"),plan=snapshot.getJSONObject("setup").getJSONObject("groups");JSONArray groups=equipment.getJSONArray("groups");
        for(int i=0;i<groups.length();i++){JSONObject g=groups.getJSONObject(i);if(plan.getJSONObject(g.getString("id")).optBoolean("active")&&!g.optString("measurement").equals("solar"))return true;}return false;
    }
    private static boolean unshadedMeasured(JSONObject snapshot,int slot)throws Exception{
        JSONArray groups=snapshot.getJSONObject("equipment").getJSONArray("groups");JSONObject settings=snapshot.getJSONObject("setup").getJSONObject("groups");boolean any=false;
        for(int i=0;i<groups.length();i++){JSONObject g=groups.getJSONObject(i);if(!g.optString("measurement").equals("solar"))continue;JSONObject p=settings.optJSONObject(g.getString("id"));
            if(p==null||!p.optBoolean("active")||geometry(g,p)==null)return false;JSONArray shade=p.optJSONArray("shade");if(shade==null||shade.isNull(slot)||shade.optInt(slot,-1)!=0)return false;any=true;
        }return any;
    }
    private static boolean rollerCharging(JSONArray windows,long from,long to)throws JSONException{
        for(int i=0;i<windows.length();i++){JSONObject w=windows.getJSONObject(i);long end=w.optLong("to");if(w.optLong("from")<to&&(end==0||end>from))return true;}return false;
    }
    private static void reject(JSONObject reasons,String code,long millis)throws Exception{reasons.put(code,reasons.optLong(code)+millis);}
    private static void rejectUsage(JSONObject reasons,JSONObject presence,String occupancy,String code,long millis)throws Exception{
        reject(reasons,code,millis);JSONObject bucket=presence.optJSONObject(occupancy);if(bucket==null){bucket=new JSONObject();presence.put(occupancy,bucket);}
        JSONObject rejected=bucket.optJSONObject("rejected");if(rejected==null){rejected=new JSONObject();bucket.put("rejected",rejected);}reject(rejected,code,millis);
    }
    private static boolean reconstructionAllowed(JSONObject part,JSONObject profile){
        if(part.has("stateMax")&&(part.optDouble("stateMin")!=3||part.optDouble("stateMax")!=3))return false;
        if(part.has("errorMax")&&part.optDouble("errorMax")!=0)return false;
        String limit=VictronSettings.limit(3,part.optDouble("voltageMax",Double.NaN),part.optDouble("currentMax",Double.NaN),number(profile,"absorptionVoltage"),number(profile,"maxChargeCurrent"),number(profile,"temperatureCompensation"));
        return !limit.equals("voltage")&&!limit.equals("current");
    }
    private boolean annotate(JSONObject row,NavigableMap<Long,ContextEntry> contexts,JSONArray profiles,JSONObject weather,String currentKey,String solarKey,long now,JSONArray specialUses,List<PlanningConfirmation.Entry> confirmations)throws Exception{
        JSONArray segments=row.getJSONArray("segments");double wh=0,estimatedWh=0,reconstructedWh=0,rollerInputWh=0;long duration=0,estimated=0,latest=0,excluded=0,reconstructed=0,confirmedMillis=0,rollerAdjustedMillis=0;boolean solarEligible=true,portableEligible=true,free=true;String rowKey="",rowSolarKey="",rowSystemKey="";JSONObject rejected=new JSONObject(),presenceUsage=new JSONObject();JSONArray yieldParts=new JSONArray();
        JSONObject current=new JSONObject().put("equipment",repository.equipment()).put("setup",setup());
        for(int i=0;i<segments.length();i++){
            JSONObject segment=segments.getJSONObject(i);long from=segment.getLong("from"),to=segment.getLong("to");ContextEntry context=at(contexts,from);String occupancy=PresenceStore.at(presenceHistory,from,to);
            PlanningConfirmation.Entry confirmation=null;if(context==null)for(PlanningConfirmation.Entry e:confirmations)if(e.contains(from,to)){confirmation=e;break;}
            JSONObject snapshot=null;boolean known=false,extra=true;
            if(context!=null){
                if(rowKey.isEmpty())rowKey=context.key;free&=context.free;
                if(context.payload.length()>0){
                    // Preserve previously stored observations across a site change, including night windows.
                    snapshot=context.payload;known=true;extra=unmetered(snapshot);
                }else{
                    if(!context.key.equals(currentKey))return false;
                    snapshot=current;known=true;extra=context.free?false:unmetered(snapshot);
                }
            }else if(confirmation!=null){snapshot=confirmation.payload;known=true;extra=unmetered(snapshot);free&=!extra;if(rowKey.isEmpty())rowKey=confirmation.key;}
            else free=false;
            Boolean savedNight=historicalWeather==null?null:historicalWeather.night(snapshot,from,to);
            boolean sameSite=confirmation!=null||snapshot==null||samePlace(snapshot.optJSONObject("place"),weather.optJSONObject("place"));
            boolean night=savedNight!=null?savedNight:sameSite&&segment.optLong("lightMillis",1)==0,clear=unrestricted(segment,profileAt(profiles,from,to));
            if(context!=null){if(rowSolarKey.isEmpty())rowSolarKey=context.solarKey;else if(!rowSolarKey.equals(context.solarKey))solarEligible=false;
                String hardware=context.payload.optString("systemKey","");if(hardware.isEmpty())portableEligible=false;if(rowSystemKey.isEmpty())rowSystemKey=hardware;else if(!rowSystemKey.equals(hardware))portableEligible=false;}
            if(!night&&(segment.optDouble("solarCoverage",0)<.98||!clear||context==null))solarEligible=false;
            if(snapshot==null||!unshadedMeasured(snapshot,row.getInt("slot")))portableEligible=false;
            JSONArray pieces=segment.optJSONArray("usageSegments");if(pieces==null)pieces=new JSONArray().put(segment);
            double sectionWh=0,sectionEstimatedWh=0,sectionPotential=0,sectionRollerWh=0;long sectionDuration=0,sectionEstimated=0,sectionLatest=0,sectionReconstructed=0,sectionRollerMillis=0;
            for(int j=0;j<pieces.length();j++){
                JSONObject part=pieces.getJSONObject(j);long a=part.getLong("from"),b=part.getLong("to");
                if(context!=null&&snapshot!=null&&part.optLong("lightMillis",0)>0&&part.optDouble("solarCoverage",0)>=.98&&unrestricted(part,profileAt(profiles,a,b))&&b<=now){
                    double measured=part.optDouble("solar",Double.NaN);if(Double.isFinite(measured)&&measured>=0)yieldParts.put(new JSONObject().put("from",a).put("to",b).put("solar",measured).put("key",context.solarKey).put("systemKey",context.payload.optString("systemKey","")).put("portableEligible",unshadedMeasured(snapshot,row.getInt("slot"))));
                }
                // Deliberately assigned roller charging must not become normal household demand.
                boolean generic=false;for(int u=0;u<specialUses.length();u++){JSONObject use=specialUses.getJSONObject(u);if(use.optString("type").equals("special-use")&&use.optLong("from")<b&&use.optLong("to")>a){generic=true;break;}}
                if(generic){rejectUsage(rejected,presenceUsage,occupancy,"specialUse",b-a);continue;}
                boolean roller=rollerCharging(specialUses,a,b);Double rollerWh=Double.valueOf(0);if(roller)rollerWh=RollerLedger.estimate(rollerInputs,a,b);
                if(roller&&rollerWh==null){excluded+=b-a;rejectUsage(rejected,presenceUsage,occupancy,"roller",b-a);continue;}
                // Unknown intervals stay out; only their actually observed neighbours can teach usage.
                if(!known&&part.optDouble("actualSolarCoverage",0)<.98){rejectUsage(rejected,presenceUsage,occupancy,"solarGap",b-a);continue;}
                if(part.optDouble("coverage",0)<.98){rejectUsage(rejected,presenceUsage,occupancy,"measurementGap",b-a);continue;}
                double value=part.optDouble("consumption",Double.NaN);if(!Double.isFinite(value)){rejectUsage(rejected,presenceUsage,occupancy,"missingValue",b-a);continue;}
                if(roller)value-=rollerWh;
                boolean estimate=extra&&!night,reconstructPart=false;double partPotential=0;
                if(estimate){
                    if(!known){rejectUsage(rejected,presenceUsage,occupancy,"unknownSetup",b-a);continue;}
                    JSONObject profile=profileAt(profiles,a,b);boolean clearPart=unrestricted(part,profile),reconstruct=confirmation!=null&&!clearPart&&reconstructionAllowed(part,profile);
                    if(!clearPart&&!reconstruct){rejectUsage(rejected,presenceUsage,occupancy,profile==null&&reconstructionAllowed(part,null)?"controllerProfile":"chargeLimit",b-a);continue;}
                    Double mobile=sameSite?mobileEstimate(snapshot,confirmation==null?weather:confirmation.weather,a,b,row.getInt("slot")):null;
                    if(mobile==null&&historicalWeather!=null)mobile=historicalWeather.estimate(snapshot,a,b);
                    if(mobile==null){rejectUsage(rejected,presenceUsage,occupancy,"weather",b-a);continue;}
                    value+=mobile;
                    if(reconstruct){reconstructPart=true;partPotential=mobile;}
                }else if(segment.optBoolean("extraCharging")||part.optBoolean("extraCharging")){rejectUsage(rejected,presenceUsage,occupancy,"extraCharging",b-a);continue;}
                if(Math.abs(value)>1000000){rejectUsage(rejected,presenceUsage,occupancy,"invalidValue",b-a);continue;}
                if(reconstructPart){sectionReconstructed+=b-a;sectionPotential+=partPotential;}
                sectionWh+=value;sectionDuration+=b-a;sectionLatest=Math.max(sectionLatest,b);
                if(estimate||roller){sectionEstimated+=b-a;sectionEstimatedWh+=value;}
                if(roller){sectionRollerMillis+=b-a;sectionRollerWh+=rollerWh;}
            }
            // Keep the original hourly/setup bucket: clipping negative fragments alone
            // would bias a variable mobile source upwards. Judge their signed sum together.
            if(sectionWh<0||sectionWh>1000000){rejectUsage(rejected,presenceUsage,occupancy,"inconsistentEnergy",sectionDuration);continue;}
            if(sectionReconstructed>0){
                // Unknown historical curtailment: actual mobile input lies between
                // no contribution and model potential. Use the feasible midpoint
                // of the signed hourly bucket, never clip individual fragments.
                double adjustment=(Math.max(0,sectionWh-sectionPotential)+sectionWh)/2-sectionWh;
                sectionWh+=adjustment;sectionEstimatedWh+=adjustment;
                reconstructed+=sectionEstimated;reconstructedWh+=sectionEstimatedWh;
            }
            rollerAdjustedMillis+=sectionRollerMillis;rollerInputWh+=sectionRollerWh;wh+=sectionWh;duration+=sectionDuration;estimated+=sectionEstimated;estimatedWh+=sectionEstimatedWh;latest=Math.max(latest,sectionLatest);
            if(confirmation!=null)confirmedMillis+=sectionDuration;
            if(sectionDuration>0){JSONObject u=presenceUsage.optJSONObject(occupancy);if(u==null){u=new JSONObject();presenceUsage.put(occupancy,u);}
                String[] fields={"wh","duration","estimatedDuration","estimatedWh","measuredWh","reconstructedDuration","reconstructedWh","rollerAdjustedDuration","rollerInputWh"};
                double[] amounts={sectionWh,sectionDuration,sectionEstimated,sectionEstimatedWh,sectionWh-sectionEstimatedWh,sectionReconstructed,sectionReconstructed>0?sectionEstimatedWh:0,sectionRollerMillis,sectionRollerWh};
                for(int k=0;k<fields.length;k++)u.put(fields[k],u.optDouble(fields[k],0)+amounts[k]);u.put("latest",Math.max(u.optLong("latest"),sectionLatest));
            }
        }
        row.remove("segments");row.put("key",rowKey).put("solarKey",rowSolarKey.isEmpty()?solarKey:rowSolarKey).put("systemKey",rowSystemKey).put("portableEligible",portableEligible&&solarEligible&&!rowSystemKey.isEmpty()).put("mobileFree",free&&!row.optBoolean("extraCharging"))
            .put("usageByPresence",presenceUsage).put("presenceRejections",true).put("learningVersion",2).put("yieldParts",yieldParts).put("solarEligible",solarEligible&&row.getLong("to")<=now)
            .put("usage",new JSONObject().put("wh",wh).put("duration",duration).put("excludedRollerMillis",excluded).put("estimatedDuration",estimated).put("estimatedWh",estimatedWh).put("measuredWh",wh-estimatedWh).put("rollerAdjustedDuration",rollerAdjustedMillis).put("rollerInputWh",rollerInputWh).put("reconstructedDuration",reconstructed).put("reconstructedWh",reconstructedWh).put("confirmedDuration",confirmedMillis).put("rejected",rejected).put("latest",latest));return true;
    }
    volatile java.util.concurrent.Callable<Void> analysisCheckpoint;
    private void checkpoint()throws Exception{if(analysis&&analysisCheckpoint!=null)analysisCheckpoint.call();}
    void request(){
        if(closed||AppRole.get(context).equals("central")||!analysis&&!displayActive)return;if(!busy.compareAndSet(false,true)){requestedAgain.set(true);return;}
        worker.execute(()->{JSONObject result=new JSONObject();try{
            checkpoint();if(repository.archiveBusy)return;long now=analysis&&analysisUntil>0?analysisUntil:System.currentTimeMillis();String[] devices=devices();String source=source(devices());
            JSONObject weather=new JSONObject(repository.prefs.getString("weatherCache","{}"));SQLiteDatabase db=getWritableDatabase();long since=now-7L*86400000;
            boolean confirmed=PlanningConfirmation.installApproved(db,source);PlanningConfirmation.Result confirmations=PlanningConfirmation.read(db,source,weather);
            repository.prefs.edit().putLong("planningWeatherSince",confirmations.weatherSince).apply();
            if(confirmations.weatherSince>0&&!analysis)WeatherClient.refresh(repository,false);
            JSONArray days=new JSONArray();Set<String> dated=new HashSet<>();for(PlanningConfirmation.Entry e:confirmations.entries){JSONArray old=e.weather.optJSONArray("days");if(old!=null)for(int i=0;i<old.length();i++){JSONObject d=old.getJSONObject(i);if(dated.add(d.getString("day")))days.put(d);}}
            JSONArray freshDays=weather.optJSONArray("days");if(freshDays!=null)for(int i=0;i<freshDays.length();i++){JSONObject d=freshDays.getJSONObject(i);if(dated.add(d.getString("day")))days.put(d);}
            JSONObject observationWeather=new JSONObject(weather.toString()).put("days",days);
            String timeRevision=repository.db.archiveClockRevision();
            boolean rebuild=needsHistoricalRecovery()||confirmed||repository.prefs.getInt("planningEnergyVersion."+source,0)<ALGORITHM||!timeRevision.equals(repository.prefs.getString("planningArchiveTimeRevision."+source,""));
            if(rebuild){long first=repository.db.stats().optLong("from",0);if(first>0)since=Math.max(LearningWindow.since(now),Math.min(since,first));try(Cursor c=db.rawQuery("SELECT MIN(start) FROM observations WHERE source=?",new String[]{source})){if(c.moveToFirst()&&!c.isNull(0))since=Math.max(LearningWindow.since(now),Math.min(since,c.getLong(0)));}}
            else try(Cursor c=db.rawQuery("SELECT MAX(end) FROM observations WHERE source=? AND end<=?",new String[]{source,""+now})){if(c.moveToFirst()&&!c.isNull(0))since=Math.max(since,c.getLong(0)-2L*86400000);}
            if(confirmations.changedFrom!=Long.MAX_VALUE)since=Math.max(LearningWindow.since(now),Math.min(since,confirmations.changedFrom));
            since=Math.max(LearningWindow.since(now),Math.min(since,forcedSince));
            long[] inputRange=rollerLedger.range(source);long previousInputEnd=repository.prefs.getLong("planningRollerInputEnd."+source,0);
            if(inputRange[1]>previousInputEnd)since=Math.max(LearningWindow.since(now),Math.min(since,previousInputEnd>0?previousInputEnd-3600000:inputRange[0]));
            try{java.time.ZoneId zone=java.time.ZoneId.of(weather.optString("timezone",java.time.ZoneId.systemDefault().getId()));since=java.time.Instant.ofEpochMilli(since).atZone(zone).toLocalDate().atStartOfDay(zone).toInstant().toEpochMilli();}catch(Exception ignored){}
            JSONArray specialUses=SpecialUses.windows(repository.prefs,new JSONArray(repository.prefs.getString("rollerChargeWindows","[]"))),previousUses=new JSONArray(repository.prefs.getString("planningSpecialUsage."+source,"[]"));
            // The charger battery's Wh are not the house-side load. Exclude its observed
            // windows from ordinary demand learning without adjusting measured balances.
            ChargerJournal.appendLearningWindows(repository,rollerLedger,specialUses,since,now);
            Map<Long,Long> previousWindows=new HashMap<>(),nextWindows=new HashMap<>();
            for(int i=0;i<previousUses.length();i++){JSONObject use=previousUses.getJSONObject(i);previousWindows.put(use.getLong("from"),use.optLong("to"));}
            for(int i=0;i<specialUses.length();i++){JSONObject use=specialUses.getJSONObject(i);nextWindows.put(use.getLong("from"),use.optLong("to"));}
            long changedAt=now;Set<Long> starts=new HashSet<>(previousWindows.keySet());starts.addAll(nextWindows.keySet());
            for(long at:starts)if(!Objects.equals(previousWindows.get(at),nextWindows.get(at)))changedAt=Math.min(changedAt,at);
            if(changedAt<now){java.time.ZoneId zone;try{zone=java.time.ZoneId.of(weather.optString("timezone",java.time.ZoneId.systemDefault().getId()));}catch(Exception e){zone=java.time.ZoneId.systemDefault();}
                long dayStart=java.time.Instant.ofEpochMilli(changedAt).atZone(zone).toLocalDate().atStartOfDay(zone).toInstant().toEpochMilli();since=Math.max(LearningWindow.since(now),Math.min(since,dayStart));}
            if(analysis&&forcedSince!=Long.MAX_VALUE)since=forcedSince;
            NavigableMap<Long,ContextEntry> contexts=new TreeMap<>();List<Long> changes=new ArrayList<>();
            try(Cursor c=db.rawQuery("SELECT at,key,mobile_free,solar_key,payload FROM contexts WHERE source=? ORDER BY at",new String[]{source})){while(c.moveToNext()){ContextEntry entry=new ContextEntry(c);contexts.put(entry.at,entry);changes.add(entry.at);}}
            for(PlanningConfirmation.Entry e:confirmations.entries){changes.add(e.from);changes.add(e.to);}
            ContextEntry latest=contexts.isEmpty()?null:contexts.lastEntry().getValue();String currentKey=latest==null?"":latest.key,solarKey=latest==null?"":latest.solarKey;
            presenceHistory=suppliedPresence==null?PresenceStore.get(context).history(since):suppliedPresence;
            for(int i=0;i<presenceHistory.length();i++)changes.add(presenceHistory.getJSONObject(i).getLong("at"));
            JSONArray profiles=repository.db.deviceSettingsHistory(devices[0],since,now);
            for(int i=0;i<profiles.length();i++){JSONObject p=profiles.getJSONObject(i);changes.add(p.getLong("since"));changes.add(p.getLong("until"));changes.add(p.getLong("until")+VictronSettings.MAX_AGE);}
            // Split at actual special-use boundaries; preserve ordinary household evidence
            // immediately before/after charging rather than discarding the enclosing hour.
            for(int i=0;i<specialUses.length();i++){JSONObject use=specialUses.getJSONObject(i);changes.add(use.getLong("from"));if(use.optLong("to")>0)changes.add(use.getLong("to"));}
            String signature=repository.prefs.getString("equipment-v1","{\"version\":1,\"groups\":[]}")+"|"+repository.prefs.getString("solar-setup-v1","{}");
            rollerInputs=rollerLedger.read(source,since,now);
            for(int i=0;i<rollerInputs.length();i++){JSONObject input=rollerInputs.getJSONObject(i);changes.add(input.getLong("from"));changes.add(input.getLong("to"));}
            historicalWeather=display.learningInputs(since,now);
            JSONArray archivedDays=historicalWeather.days(weather.optJSONObject("place"),weather.optString("timezone",TimeZone.getDefault().getID()));
            for(int i=0;i<archivedDays.length();i++){JSONObject day=archivedDays.getJSONObject(i);if(dated.add(day.getString("day")))days.put(day);}
            boolean weatherPending=weather.optInt("version")>=4&&!signature.equals(weather.optString("signature"));
            checkpoint();JSONArray observations=weatherPending?new JSONArray():repository.db.planningObservations(since,now,observationWeather,devices[0],devices[1],changes);
            db.beginTransaction();try{
                // Keep the last evidence until a complete replacement exists. Changed inputs
                // suspend its use in forecasts instead of deleting irreplaceable knowledge.
                if(analysis&&invalidationRanges!=null){for(int k=0;k<invalidationRanges.length();k++){JSONArray range=invalidationRanges.getJSONArray(k);retainForRebuild(db,source,range.getLong(0),range.getLong(1));}}
                else if(analysis&&invalidateSince!=Long.MAX_VALUE)retainForRebuild(db,source,invalidateSince,now);
                for(int i=0;i<observations.length();i++){
                checkpoint();JSONObject row=observations.getJSONObject(i);long from=row.getLong("from"),to=row.getLong("to");
                // A shorter rolling weather cache cannot erase an older valid
                // observation before its missing historical weather is restored.
                if(!dated.contains(row.getString("day"))&&!rollerCharging(specialUses,from,to))try(Cursor c=db.rawQuery("SELECT payload FROM observations WHERE source=? AND start=? AND end=?",new String[]{source,""+from,""+to})){if(c.moveToFirst()&&!new JSONObject(c.getString(0)).optBoolean("rebuildPending"))continue;}
                if(!annotate(row,contexts,profiles,weather,currentKey,solarKey,now,specialUses,confirmations.entries))continue;
                // Keep irreplaceable evidence if only part of an interval can be rebuilt.
                try(Cursor existing=db.rawQuery("SELECT payload FROM observations WHERE source=? AND start=? AND end=?",new String[]{source,""+from,""+to})){
                    if(existing.moveToFirst()){JSONObject old=new JSONObject(existing.getString(0));
                        JSONObject reasons=row.getJSONObject("usage").getJSONObject("rejected");boolean incomplete=false;
                        for(String reason:new String[]{"weather","unknownSetup","controllerProfile","measurementGap","solarGap","missingValue"})incomplete|=reasons.optLong(reason)>0;
                        if(incomplete&&old.optBoolean("rebuildPending")&&old.optJSONObject("usage")!=null&&old.getJSONObject("usage").optLong("duration")>row.getJSONObject("usage").optLong("duration")){
                            old.put("rebuildDiagnostic",row);ContentValues retained=new ContentValues();retained.put("payload",old.toString());db.update("observations",retained,"source=? AND start=? AND end=?",new String[]{source,""+from,""+to});continue;
                        }
                    }
                }
                if(row.getJSONObject("usage").optLong("duration")==0&&row.optDouble("solarCoverage",0)<=0)continue;
                // Replacing a fully rebuilt interval also retires differently split old rows.
                db.delete("observations","source=? AND start>=? AND end<=? AND instr(payload,?)>0",new String[]{source,""+from,""+to,"\"rebuildPending\":true"});
                ContentValues v=new ContentValues();v.put("start",from);v.put("end",to);v.put("source",source);v.put("payload",row.toString());db.insertWithOnConflict("observations",null,v,SQLiteDatabase.CONFLICT_REPLACE);
            }db.delete("observations","end<?",new String[]{""+(LearningWindow.since(now))});db.delete("contexts","at<? AND at NOT IN (SELECT MAX(at) FROM contexts WHERE at<? GROUP BY source)",new String[]{""+(LearningWindow.since(now)-10L*86400000),""+(LearningWindow.since(now)-10L*86400000)});db.setTransactionSuccessful();}finally{db.endTransaction();}
            if(observations.length()>0)repository.prefs.edit().putInt("planningEnergyVersion."+source,ALGORITHM).putLong("planningRollerInputEnd."+source,inputRange[1]).putString("planningArchiveTimeRevision."+source,timeRevision).putString("planningSpecialUsage."+source,specialUses.toString()).apply();
            JSONArray samples=new JSONArray(),forecasts=new JSONArray();
            try(Cursor c=db.rawQuery("SELECT payload FROM observations WHERE source=? ORDER BY start DESC LIMIT 3500",new String[]{source})){while(c.moveToNext()){JSONObject row=new JSONObject(c.getString(0));if(!row.has("solarKey")&&currentKey.equals(row.optString("key")))row.put("solarKey",solarKey);samples.put(row);}}
            // One original eligible prediction per interval keeps the bridge payload small.
            // SQLite's single MIN aggregate selects payload from that same earliest row.
            Set<String> forecastKeys=new HashSet<>();for(ContextEntry entry:contexts.values()){forecastKeys.add(entry.key);forecastKeys.add(entry.solarKey);}for(PlanningConfirmation.Entry e:confirmations.entries){forecastKeys.add(e.key);forecastKeys.add(e.solarKey);}
            try(Cursor c=db.rawQuery("SELECT payload,MIN(issued) FROM forecasts WHERE issued<=start-43200000 AND issued>=start-259200000 GROUP BY key,start,end ORDER BY start DESC LIMIT 15000",null)){while(c.moveToNext()&&forecasts.length()<3500){JSONObject f=new JSONObject(c.getString(0));if(forecastKeys.contains(f.optString("key")))forecasts.put(f);}}
            JSONArray notices=new JSONArray();for(PlanningConfirmation.Entry e:confirmations.entries)notices.put(e.notice());
            if(!analysis&&!weatherPending&&observations.length()>0)completeHistoricalRecovery(since,now);
            if(!analysis){JSONObject learning=rollerLedger.usageLearning(source,RollerStore.get(context).snapshot(),now,weather.optString("timezone",TimeZone.getDefault().getID()));result.put("rollerLearning",learning);repository.prefs.edit().putString("roller-usage-cache-v1",learning.toString()).apply();}
            result.put("historyRange",repository.db.stats()).put("historyScanFrom",since).put("historyScanTo",now).put("historyRecoveryPending",weatherPending).put("source",source).put("observations",samples).put("forecasts",forecasts).put("confirmedSetups",notices).put("presence",suppliedPresenceState==null?PresenceStore.get(context).snapshot():suppliedPresenceState).put("updated",now);result.put("factorInputToken",factorToken(result));
        }catch(Exception e){try{result.put("error","Lerndaten gerade nicht verfügbar. Die Solarvorschau bleibt nutzbar.");}catch(JSONException ignored){}}
        finally{busy.set(false);lastFailure=result.optString("error","");if(!closed&&result.length()>0){if(!result.has("error")){lastKnowledge=result;forcedSince=invalidateSince=Long.MAX_VALUE;invalidationRanges=null;try{SolarPreviewCache.save(context,previewName,analysis?repository.prefs.getString("analysis.epoch",""):HistoryExchange.epoch(repository.db),result);}catch(Exception ignored){}if(!analysis)sharedKnowledge=result.toString();}callback.accept(result);}if(!closed&&requestedAgain.getAndSet(false))request();}});
    }
    private static void retainForRebuild(SQLiteDatabase db,String source,long from,long to)throws JSONException{
        java.util.List<JSONObject> rows=new java.util.ArrayList<>();
        try(Cursor c=db.rawQuery("SELECT payload FROM observations WHERE source=? AND end>? AND start<?",new String[]{source,""+from,""+to})){while(c.moveToNext())rows.add(new JSONObject(c.getString(0)));}
        for(JSONObject row:rows){row.put("rebuildPending",true);ContentValues values=new ContentValues();values.put("payload",row.toString());db.update("observations",values,"source=? AND start=? AND end=?",new String[]{source,""+row.getLong("from"),""+row.getLong("to")});}
    }
    Future<JSONObject> diagnosticSnapshot(){return worker.submit(this::diagnosticSnapshotNow);}
    /** Read stored state on the export worker, independently of a pending calculation. */
    JSONObject diagnosticSnapshotNow()throws Exception{
        long now=System.currentTimeMillis();String[] selected=devices();String currentSource=source(selected);SQLiteDatabase db=getReadableDatabase();
        JSONObject result=new JSONObject().put("format","Watt-n-Pit-Diagnose").put("version",2).put("appVersion",BuildConfig.VERSION_NAME).put("learningAlgorithm",ALGORITHM).put("at",now)
            .put("timezone",java.util.TimeZone.getDefault().getID()).put("source",currentSource).put("equipment",repository.equipment()).put("setup",setup())
            .put("weather",new JSONObject(repository.prefs.getString("weatherCache","{}"))).put("history",repository.db.stats())
            .put("capacity",repository.prefs.getFloat("capacity",100f)).put("sampleSeconds",repository.prefs.getInt("sampleSeconds",10))
            .put("historyRecoveryVersion",repository.prefs.getInt(recoveryKey(),0)).put("historyRecoveryFrom",repository.prefs.getLong(recoveryKey()+".from",0)).put("historyRecoveryThrough",repository.prefs.getLong(recoveryKey()+".to",0))
            .put("presenceHistory",suppliedPresence==null?(analysis?new JSONArray():PresenceStore.get(context).history(LearningWindow.since(now))):suppliedPresence);
        JSONArray observations=new JSONArray(),forecasts=new JSONArray(),contexts=new JSONArray(),devices=new JSONArray();
        try(Cursor c=db.rawQuery("SELECT payload FROM observations WHERE source=? ORDER BY start",new String[]{currentSource})){while(c.moveToNext())observations.put(new JSONObject(c.getString(0)));}
        try(Cursor c=db.rawQuery("SELECT payload FROM forecasts ORDER BY start,issued",null)){while(c.moveToNext())forecasts.put(new JSONObject(c.getString(0)));}
        try(Cursor c=db.rawQuery("SELECT at,key,mobile_free,solar_key,payload FROM contexts WHERE source=? ORDER BY at",new String[]{currentSource})){while(c.moveToNext())contexts.put(new JSONObject().put("at",c.getLong(0)).put("key",c.getString(1)).put("mobileFree",c.getInt(2)==1).put("solarKey",c.getString(3)).put("payload",new JSONObject(c.getString(4))));}
        for(int i=0;i<selected.length;i++)if(!selected[i].isEmpty())devices.put(new JSONObject().put("kind",i==0?"solar":"shunt").put("device",selected[i]).put("profiles",repository.db.deviceSettingsHistory(selected[i],LearningWindow.since(now)-10L*86400000,now)).put("archiveTime",repository.archiveTimeDiagnostic(selected[i])));
        JSONArray confirmations=new JSONArray();try(Cursor c=db.rawQuery("SELECT id,start,end,key,solar_key,payload,weather FROM confirmed_setups WHERE source=? ORDER BY start",new String[]{currentSource})){while(c.moveToNext()){PlanningConfirmation.Entry e=new PlanningConfirmation.Entry(c);confirmations.put(e.notice().put("id",e.id).put("key",e.key).put("solarKey",e.solarKey).put("payload",e.payload).put("weather",e.weather));}}
        return result.put("mobileDisplay",display.diagnostic(currentSource)).put("rollerInputIntervals",rollerLedger.read(currentSource,LearningWindow.since(now),now)).put("rollerHandover",RollerHandover.get(context).snapshot()).put("observations",observations).put("forecasts",forecasts).put("contexts",contexts).put("confirmedSetups",confirmations).put("devices",devices);
    }
    void shutdown(){closed=true;worker.shutdown();/* Existing jobs finish before the process releases SQLite. */}
}
