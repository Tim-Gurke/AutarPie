package de.wattpit.app;

import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import org.json.*;
import java.lang.reflect.Field;
import java.nio.file.*;
import java.util.*;

/** Real journal SQLite, fresh-process resume, and the production typed replica transport. */
public final class ChargerJournalProof {
    private static int checks;
    private static final String SOURCE="synthetic-plant",A="00:00:00:00:00:11",B="00:00:00:00:00:12",C="00:00:00:00:00:13";
    private static void check(boolean value,String text){if(!value)throw new AssertionError(text);checks++;System.out.println("PASS "+text);}
    private static JSONObject point(long at,int mode,long elapsed,long capacity)throws Exception{return new JSONObject().put("at",at).put("type","sample").put("mode",mode).put("elapsed",elapsed).put("capacity",capacity).put("voltage",12).put("current",mode==0?0:2).put("cells",new JSONArray().put(4).put(4).put(4)).put("name","Neutraler Testlader").put("role","model");}
    private static void sample(SQLiteDatabase db,String mac,long at,int mode,long elapsed,long capacity)throws Exception{JSONObject input=point(at,mode,elapsed,capacity);
        if(C.equals(mac))input.put("role","house-source").put("scooterSource",true).put("batteryLabel","Testakku");
        ChargerJournal.record(db,SOURCE,mac,input);}
    private static JSONObject session(JSONObject report,String mac,int index)throws Exception{int found=0;JSONArray sessions=report.getJSONArray("sessions");for(int i=0;i<sessions.length();i++){JSONObject s=sessions.getJSONObject(i);if(mac.equals(s.optString("device"))&&found++==index)return s;}throw new AssertionError("Missing session "+mac+" "+index);}
    private static void changes(RollerLedger ledger,long base,boolean write)throws Exception{
        JSONArray testChargers=new JSONArray().put(new JSONObject().put("enabled",true));
        check(CentralRestart.blocked(false,false,false,false,testChargers,100000),"Unknown enabled charger blocks restart");
        testChargers.getJSONObject(0).put("sample",new JSONObject().put("mode",0).put("current",0).put("at",99000));
        check(!CentralRestart.blocked(false,false,false,false,testChargers,100000)&&CentralRestart.blocked(true,false,false,false,testChargers,100000)&&CentralRestart.blocked(false,false,false,false,testChargers,120000),"Restart requires idle and fresh state with no active monitor");
        check(CentralRestart.reason(false,true,false,false,testChargers,100000).contains("Archivabruf")
            &&CentralRestart.reason(false,false,true,false,testChargers,100000).contains("Ladeplan")
            &&CentralRestart.reason(false,false,false,true,testChargers,100000).contains("Sondernutzung")
            &&CentralRestart.reason(false,false,false,false,testChargers,120000).contains("21 s")
            &&!CentralRestart.blocked(false,false,false,false,new JSONArray(),100000),"Distinct restart reasons and no phantom charger");
        java.io.ByteArrayOutputStream bytes=new java.io.ByteArrayOutputStream();
        java.io.DataOutputStream stream=new java.io.DataOutputStream(bytes);
        ScreenWire.input(new JSONArray().put("touch").put(0).put(110).put(120).toString(),stream,540,960);
        check(bytes.size()==32&&bytes.toByteArray()[0]==2,"Touch encoded in the scrcpy 3.3.4 format");
        for(String invalid:new String[]{"['key',26]","['touch',1,540,0]","['command','unknown']"}){
            try{ScreenWire.input(invalid.replace((char)39,(char)34),stream,540,960);throw new AssertionError();}
            catch(java.io.IOException expected){check(bytes.size()==32,"Invalid input rejected before sending");}
        }
        JSONObject gap=new JSONObject().put("start",100).put("end",200).put("gap",true);
        JSONObject measured=new JSONObject().put("start",110).put("end",150).put("gap",false);
        JSONArray merged=ChargeDiary.merge(new JSONArray().put(gap),new JSONArray().put(measured).put(measured),12);
        check(merged.length()==1&&!merged.getJSONObject(0).getBoolean("gap"),"Measured readings replace overlapping estimates without duplication");
        TransferFlow f=new TransferFlow();
        long h=3600000;
        f.line("stepup",2,new de.wattpit.app.core.SampleTimeline.Interval(0,h,100,100),0,3*h);
        f.line("pd",1,new de.wattpit.app.core.SampleTimeline.Interval(2*h,3*h,186,186),0,3*h);
        f.line("powerbank",0,new de.wattpit.app.core.SampleTimeline.Interval(2*h,3*h,20,20),0,3*h);
        f.line("bms",4,new de.wattpit.app.core.SampleTimeline.Interval(2*h,3*h,200,200),0,3*h);
        f.finish();
        JSONObject totals=f.totals(0,3*h);
        check(totals.getDouble("rollerNetWh")==86&&totals.getDouble("externalWh")==206&&totals.getDouble("observedRatio")==.93,"Only assigned house transfers count once");
        List<de.wattpit.app.core.EnergyIntegral.ModelInterval> extra=new ArrayList<>();
        extra.add(new de.wattpit.app.core.EnergyIntegral.ModelInterval(0,3*h,10,true));f.include(extra);
        check(extra.size()==2&&extra.get(0).interval.a==10&&extra.get(1).interval.a==216,"Concurrent mobile PV and two sources split on sample times");
        String source="synthetic-current-changes";SQLiteDatabase db=ledger.getWritableDatabase();
        if(write){
            ChargerJournal.record(db,source,C,point(base,0,0,0));
            ChargerJournal.record(db,source,C,point(base+1000,1,1,0));
            for(int i=0;i<2;i++){
                ChargerJournal.record(db,source,C,new JSONObject().put("type","command").put("action","change")
                        .put("at",base+2000+5000*i).put("ma",3000+i*1000).put("mv",3550));
                ChargerJournal.record(db,source,C,point(base+6000+5000*i,1,6+5*i,4+4*i).put("current",2.96));
            }
            ChargerJournal.record(db,source,C,point(base+16000,0,16,10));
        }
        JSONObject report=ChargerJournal.query(ledger,source,base-1000,base+30000,C,base+30000);
        JSONArray commands=report.getJSONArray("commands");
        check(report.getJSONArray("sessions").length()==1&&session(report,C,0).getLong("observedMillis")==10000,
                "current changes preserve one continuous session");
        check(commands.length()==2&&commands.getJSONObject(1).getInt("ma")==3000
                &&commands.getJSONObject(1).getInt("mv")==3550&&commands.getJSONObject(1).getBoolean("confirmed")
                &&!commands.getJSONObject(0).getBoolean("confirmed"),"unchanged charging mode alone cannot confirm a different requested current");
    }
    private static void fixture(SQLiteDatabase db,long base)throws Exception{
        sample(db,A,base-5000,0,0,0);sample(db,A,base,1,0,0);sample(db,A,base+5000,1,5,1);sample(db,A,base+10000,1,10,2);sample(db,A,base+15000,0,0,0);
        sample(db,B,base-5000,0,0,0);sample(db,B,base,3,0,0);sample(db,B,base+5000,3,5,1);ChargerJournal.record(db,SOURCE,B,new JSONObject().put("at",base+7000).put("type","gap"));sample(db,B,base+20000,3,20,8);sample(db,B,base+25000,3,25,9);sample(db,B,base+30000,0,0,0);
        sample(db,C,base+1000,1,120,50);sample(db,C,base+6000,1,125,51);sample(db,C,base+11000,1,0,0);sample(db,C,base+16000,1,5,1);
        // Requests precede their observations; record() preserves chronological arrival order.
    }
    private static void commands(SQLiteDatabase db,long base)throws Exception{
        ChargerJournal.record(db,SOURCE,A,new JSONObject().put("at",base-1000).put("type","command").put("action","start"));
        ChargerJournal.record(db,SOURCE,A,new JSONObject().put("at",base+12000).put("type","command").put("action","stop"));
        ChargerJournal.record(db,SOURCE,B,new JSONObject().put("at",base+10000).put("type","command").put("action","stop"));
    }
    private static void verify(JSONObject report)throws Exception{
        check(report.getInt("version")==1,"the standalone journal export declares its format version");
        check(report.getJSONArray("sessions").length()==4,"three chargers retain four distinct observed sessions after one counter reset");
        JSONObject a=session(report,A,0),b=session(report,B,0),c=session(report,C,0),old=session(report,C,1);
        check(a.getString("state").equals("complete")&&a.getBoolean("startObserved")&&a.getBoolean("endObserved"),"fresh idle/start/end observations produce a complete charge");
        check(a.getLong("observedMillis")==10000&&Math.abs(a.getDouble("batteryWh")-24*10/3600.0)<1e-10,"battery-side Wh integrate only the two observed five-second intervals");
        check(a.getLong("counterMah")==2,"the final idle counter does not overwrite the last active capacity");
        check(b.getInt("mode")==3&&b.getBoolean("hasGap")&&b.getString("state").equals("incomplete"),"powerbank use is retained with its actual connection gap");
        check(b.getLong("observedMillis")==10000&&b.getLong("gapMillis")==15000,"the gap contributes no invented energy or observed duration");
        check(Math.abs(b.getDouble("batteryWh")-a.getDouble("batteryWh"))<1e-10,"longer unobserved operation cannot inflate the energy integral");
        check(c.getBoolean("scooterSource")&&"Testakku".equals(c.getString("batteryLabel"))&&"house-source".equals(c.getString("role")),"scooter input and pack label survive archive and replication");
        check(c.getString("state").equals("unknown")&&!c.getBoolean("startObserved"),"an unresolved active sample remains an unknown end after silence");
        check(old.getString("reason").contains("zurückgesetzt")&&!old.getBoolean("endObserved"),"a counter reset preserves the earlier incomplete fragment");
        check(report.getString("energySide").equals("608PD-Akkuseite"),"the energy reference cannot be confused with a second house-side total");
        JSONArray commands=report.getJSONArray("commands");int confirmed=0;for(int i=0;i<commands.length();i++)if(commands.getJSONObject(i).optBoolean("confirmed"))confirmed++;
        check(commands.length()==3&&confirmed==2,"requests require a matching later device state within the confirmation window");
    }
    public static void main(String[] args)throws Exception{
        Path root=Path.of(args[0]);LanSyncProof.TestContext context=new LanSyncProof.TestContext(root.resolve("host"));Repository repo=LanSyncProof.repository(context);
        RollerLedger ledger=new RollerLedger(context,"journal.db");SQLiteDatabase db=ledger.getWritableDatabase();Field singleton=RollerLedger.class.getDeclaredField("instance");singleton.setAccessible(true);singleton.set(null,ledger);
        long base;if(args[1].equals("write")){
            String journalSource=ChargerJournal.source(repo);repo.prefs.edit().putString("devices","[{\"kind\":\"solar\",\"mac\":\"00:00:00:00:00:30\"}]").commit();
            check(journalSource.equals(ChargerJournal.source(repo)),"changing Victron devices cannot change the journal's persistent plant identity");
            db.execSQL("INSERT INTO input_intervals(source,start,end,wh,mac,session) VALUES('existing-input',1,2,3,'00:00:00:00:00:20',1)");
            db.execSQL("DROP TABLE charger_raw");db.execSQL("PRAGMA user_version=3");ledger.close();
            ledger=new RollerLedger(context,"journal.db");db=ledger.getWritableDatabase();singleton.set(null,ledger);
            try(Cursor c=db.rawQuery("SELECT wh FROM input_intervals WHERE source='existing-input'",null)){check(c.moveToFirst()&&c.getDouble(0)==3,"the version-three ledger upgrades without losing existing roller records");}
            try(Cursor c=db.rawQuery("SELECT COUNT(*) FROM charger_raw",null)){check(c.moveToFirst()&&c.getLong(0)==0,"the journal table is added by the real SQLite upgrade");}
            base=System.currentTimeMillis()/60000*60000-86400000;Files.writeString(root.resolve("time.txt"),""+base);
            // Interleave commands in their real arrival order.
            ChargerJournal.record(db,SOURCE,A,new JSONObject().put("at",base-1000).put("type","command").put("action","start"));
            fixture(db,base);commands(db,base);
            JSONObject secret=point(base+100000,0,0,0).put("secret","NEVER-IN-JOURNAL").put("auth","NEVER-IN-JOURNAL");ChargerJournal.record(db,SOURCE,A,secret);
            sample(db,A,base+10000,1,10,2);
            try(Cursor c=db.rawQuery("SELECT payload FROM charger_raw",null)){while(c.moveToNext())check(!c.getString(0).contains("NEVER-IN-JOURNAL"),"private fields are excluded before persistent journal storage");}
        }else base=Long.parseLong(Files.readString(root.resolve("time.txt")));
        JSONObject result=ChargerJournal.query(ledger,SOURCE,base-60000,base+120000,"",base+120000);verify(result);
        check(ChargerJournal.query(ledger,"different-plant",base-60000,base+120000,"",base+120000).getJSONArray("sessions").length()==0,"another plant's observations are isolated");
        check(ChargerJournal.query(ledger,SOURCE,base-60000,base+120000,B,base+120000).getJSONArray("sessions").length()==1,"device filtering does not merge the three chargers");
        JSONObject exported=new JSONObject(result.toString());check(exported.getJSONArray("sessions").toString().equals(result.getJSONArray("sessions").toString()),"the JSON journal export preserves all derived session fields");
        if(args[1].equals("write")){Files.writeString(root.resolve("sessions.json"),result.getJSONArray("sessions").toString());}
        else check(result.getJSONArray("sessions").toString().equals(Files.readString(root.resolve("sessions.json"))),"a fresh process reconstructs exactly the same sessions from persisted observations");
        String version=AnalysisExchange.version("charger_raw",repo,null,ledger,base-60000,base+120000);JSONObject page=AnalysisExchange.page(context,repo,null,"charger_raw",base-60000,base+120000,version,0);JSONArray rows=page.getJSONArray("rows");
        check(rows.length()>0&&!page.optBoolean("changed"),"the actual typed analysis protocol exports charger observations");
        LanSyncProof.TestContext target=new LanSyncProof.TestContext(root.resolve("replica-"+args[1]));Repository replica=LanSyncProof.repository(target);RollerLedger replicaLedger=new RollerLedger(target,"journal-replica.db");replicaLedger.getWritableDatabase();
        AnalysisExchange.install("charger_raw",replica,null,replicaLedger,base-60000,base+120000,rows);AnalysisExchange.install("charger_raw",replica,null,replicaLedger,base-60000,base+120000,rows);
        JSONObject copied=ChargerJournal.query(replicaLedger,SOURCE,base-60000,base+120000,"",base+120000);check(copied.getJSONArray("sessions").toString().equals(result.getJSONArray("sessions").toString()),"repeated viewer replication cannot duplicate a session or its Wh");
        changes(ledger,base,args[1].equals("write"));
        ledger.close();replicaLedger.close();repo.db.close();replica.db.close();System.out.println("RESULT "+checks+" charger journal "+args[1]+" checks");
    }
}
