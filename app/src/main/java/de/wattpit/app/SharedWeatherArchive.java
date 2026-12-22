package de.wattpit.app;

import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import java.time.*;
import org.json.*;

/** A plant's acknowledged results and the finite retry schedule for incomplete days. */
final class SharedWeatherArchive {
    private static final long RETRY=3*3600000L, LEASE=15*60000L;

    static void create(SQLiteDatabase db){
        db.execSQL("CREATE TABLE IF NOT EXISTS shared_weather_results(revision INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT NOT NULL,kind TEXT NOT NULL,id TEXT NOT NULL,payload TEXT NOT NULL,UNIQUE(owner,kind,id))");
        db.execSQL("CREATE INDEX IF NOT EXISTS shared_weather_changes ON shared_weather_results(owner,revision)");
        db.execSQL("CREATE TABLE IF NOT EXISTS shared_weather_attempts(owner TEXT NOT NULL,day TEXT NOT NULL,token TEXT NOT NULL,since INTEGER NOT NULL,tries INTEGER NOT NULL,last INTEGER NOT NULL,PRIMARY KEY(owner,day))");
    }

    static JSONObject scan(SQLiteDatabase db,String owner,long after)throws JSONException{
        JSONArray rows=new JSONArray();long cursor=after;
        try(Cursor c=db.rawQuery("SELECT revision,kind,id,payload FROM shared_weather_results WHERE owner=? AND revision>? ORDER BY revision LIMIT 100",new String[]{owner,""+after})){
            while(c.moveToNext()){
                cursor=c.getLong(0);rows.put(new JSONObject().put("revision",cursor).put("kind",c.getString(1))
                    .put("id",c.getString(2)).put("value",new JSONObject(c.getString(3))));
            }
        }
        return new JSONObject().put("cursor",cursor).put("rows",rows).put("more",rows.length()==100);
    }

    static JSONArray list(SQLiteDatabase db,String owner,String kind,int limit)throws JSONException{
        JSONArray rows=new JSONArray();
        try(Cursor c=db.rawQuery("SELECT payload,revision FROM shared_weather_results WHERE owner=? AND kind=? ORDER BY id DESC LIMIT "+limit,new String[]{owner,kind})){
            while(c.moveToNext()){
                JSONObject payload=new JSONObject(c.getString(0));
                if(!payload.has("_revision"))payload.put("_revision",c.getLong(1));
                rows.put(payload);
            }
        }
        return rows;
    }

    static JSONObject get(SQLiteDatabase db,String owner,String kind,String id)throws JSONException{
        try(Cursor c=db.rawQuery("SELECT payload FROM shared_weather_results WHERE owner=? AND kind=? AND id=?",new String[]{owner,kind,id})){
            return c.moveToFirst()?new JSONObject(c.getString(0)):null;
        }
    }

    static void store(SQLiteDatabase db,String owner,String kind,String id,JSONObject row)throws JSONException{
        JSONObject existing=get(db,owner,kind,id);
        if(existing!=null&&existing.toString().equals(row.toString()))return;
        db.execSQL("INSERT OR REPLACE INTO shared_weather_results(owner,kind,id,payload) VALUES(?,?,?,?)",new Object[]{owner,kind,id,row.toString()});
    }

    static JSONObject claim(SQLiteDatabase db,String owner,LocalDate day,LocalDate today,long now,boolean closedToday)throws JSONException{
        String id=day.toString();
        if(day.isAfter(today)||day.equals(today)&&!closedToday)
            return new JSONObject().put("retryAt",now+60000);
        db.beginTransaction();try{
            JSONObject row=get(db,owner,"day",id);
            if(row!=null&&(row.optBoolean("complete")||day.isBefore(today.minusDays(1))))
                return new JSONObject().put("day",row).put("final",true);
            int tries=0;long last=0,since=0;
            try(Cursor c=db.rawQuery("SELECT since,tries,last FROM shared_weather_attempts WHERE owner=? AND day=?",new String[]{owner,id})){
                if(c.moveToFirst()){since=c.getLong(0);tries=c.getInt(1);last=c.getLong(2);}
            }
            if(row!=null&&day.equals(today))return new JSONObject().put("day",row);
            if(since!=0&&now-since<LEASE)return new JSONObject().put("retryAt",since+LEASE);
            if(row!=null){
                if(tries>=3)return new JSONObject().put("day",row).put("final",true);
                if(last!=0&&now-last<RETRY)return new JSONObject().put("retryAt",last+RETRY);
                tries++;last=now;
            }else if(day.equals(today.minusDays(1))){
                // A first evaluation on the following day also occupies a retry slot.
                if(tries>=3){
                    JSONObject missing=new JSONObject().put("day",id).put("complete",false).put("checkedAt",now);
                    store(db,owner,"day",id,missing);db.setTransactionSuccessful();
                    return new JSONObject().put("day",missing).put("final",true);
                }
                if(last!=0&&now-last<RETRY)return new JSONObject().put("retryAt",last+RETRY);
                tries++;last=now;
            }
            String lease=java.util.UUID.randomUUID().toString();
            db.execSQL("INSERT OR REPLACE INTO shared_weather_attempts(owner,day,token,since,tries,last) VALUES(?,?,?,?,?,?)",
                new Object[]{owner,id,lease,now,tries,last});
            db.setTransactionSuccessful();
            return new JSONObject().put("lease",lease).put("refresh",row!=null);
        }finally{db.endTransaction();}
    }

    static JSONObject finish(SQLiteDatabase db,String owner,JSONObject input,String lease,long now,ZoneId zone)throws JSONException{
        LocalDate date=LocalDate.parse(input.getString("day"));String id=date.toString();
        db.beginTransaction();try{
            JSONObject old=get(db,owner,"day",id);
            try(Cursor c=db.rawQuery("SELECT token FROM shared_weather_attempts WHERE owner=? AND day=?",new String[]{owner,id})){
                if(!c.moveToFirst()||!lease.equals(c.getString(0))||lease.isEmpty())return new JSONObject().put("accepted",false).put("day",old);
                if(old!=null&&date.isBefore(Instant.ofEpochMilli(now).atZone(zone).toLocalDate().minusDays(1)))
                    return new JSONObject().put("accepted",false).put("day",old);
            }
            JSONObject row=new JSONObject().put("day",id);
            addValue(row,old,input,"mobileWh","mobileCoveredMillis","mobilePeriodMillis",true);
            addValue(row,old,input,"fixedWh","fixedCoveredMillis","fixedPeriodMillis",false);
            for(String key:new String[]{"externalWh","rollerNetWh","rollerDrawWh","rollerReturnWh","rollerInWh","balanceWh","pairedDischargeWh","observedRatio"}){
                double value=input.optDouble(key,Double.NaN);
                if(Double.isFinite(value)&&Math.abs(value)<1000000)row.put(key,value);
            }
            row.put("complete",complete(row,"mobile")&&complete(row,"fixed")).put("checkedAt",now);
            store(db,owner,"day",id,row);
            db.execSQL("UPDATE shared_weather_attempts SET token='',since=0 WHERE owner=? AND day=?",new Object[]{owner,id});
            db.setTransactionSuccessful();
            return new JSONObject().put("accepted",true).put("day",row);
        }finally{db.endTransaction();}
    }

    private static boolean complete(JSONObject row,String prefix){
        return row.has(prefix+"Wh")&&row.optLong(prefix+"PeriodMillis")>0&&row.optLong(prefix+"CoveredMillis")>=row.optLong(prefix+"PeriodMillis");
    }

    private static void addValue(JSONObject output,JSONObject previous,JSONObject next,String value,String covered,String total,boolean mobile)throws JSONException{
        JSONObject source=next;
        if(!Double.isFinite(next.optDouble(value,Double.NaN))||next.optDouble(value)<0||next.optLong(covered)<=0
            ||next.optLong(covered)>next.optLong(total)||next.optLong(total)>26L*3600000
            ||previous!=null&&previous.has(value)&&coverage(previous,covered,total)>coverage(next,covered,total))source=previous;
        if(source==null||!source.has(value))return;
        output.put(value,source.getDouble(value)).put(covered,source.getLong(covered)).put(total,source.getLong(total));
        if(!mobile)output.put("fixedSource",source.optString("fixedSource","g5"));
        if(mobile){
            JSONArray periods=source.optJSONArray("mobilePeriods");
            if(periods!=null&&periods.length()<=100)output.put("mobilePeriods",periods);
        }
    }

    private static double coverage(JSONObject row,String covered,String total){
        return row.optLong(covered)/(double)Math.max(1,row.optLong(total));
    }

    static void forecasts(SQLiteDatabase db,String owner,JSONArray values,long now,ZoneId zone)throws JSONException{
        if(values.length()>100)throw new IllegalArgumentException();
        LocalDate today=Instant.ofEpochMilli(now).atZone(zone).toLocalDate();
        db.beginTransaction();try{
            for(int i=0;i<values.length();i++){
                JSONObject row=values.getJSONObject(i);
                LocalDate day=LocalDate.parse(row.getString("day")),issue=LocalDate.parse(row.getString("issueDay"));
                String context=row.getString("context");long issued=row.getLong("issued");
                double wh=row.getDouble("wh");
                if(day.isBefore(issue)||issue.isAfter(today)||issue.isBefore(today.minusDays(1096))
                    ||issued<=0||issued>now+120000||context.length()>128||!Double.isFinite(wh)||wh<0)continue;
                String id=day+"/"+issue+"/"+context;
                JSONObject old=get(db,owner,"forecast",id);
                if(old==null||old.optLong("issued")>issued)store(db,owner,"forecast",id,new JSONObject()
                    .put("day",day.toString()).put("issueDay",issue.toString()).put("context",context).put("issued",issued).put("wh",wh)
                    .put("inputs",row.optJSONObject("inputs")!=null&&row.optJSONObject("inputs").toString().length()<=1200?row.optJSONObject("inputs"):null));
            }
            db.setTransactionSuccessful();
        }finally{db.endTransaction();}
    }

    static JSONObject week(SQLiteDatabase db,String owner,JSONObject input)throws JSONException{
        LocalDate start=LocalDate.parse(input.getString("from"));
        if(start.getDayOfWeek()!=DayOfWeek.MONDAY)throw new IllegalArgumentException();
        String from=start.toString(),to=start.plusDays(6).toString();
        int forecastWeightVersion=input.optInt("forecastWeightVersion");
        JSONObject data=input.getJSONObject("weekValues"),value=new JSONObject();
        for(String kind:new String[]{"expected","actual","measured","mobile"}){
            JSONObject item=data.getJSONObject(kind);int days=item.getInt("days");
            if(days<0||days>7)throw new IllegalArgumentException();
            double total=item.optDouble("total",Double.NaN);
            if(days>0&&(!Double.isFinite(total)||total<0))throw new IllegalArgumentException();
            value.put(kind,new JSONObject().put("days",days).put("total",days==0?JSONObject.NULL:total)
                .put("mean",days==0?JSONObject.NULL:total/days).put("week",days==0?JSONObject.NULL:total/days*7));
        }
        db.beginTransaction();try{
            long revision=0;
            try(Cursor c=db.rawQuery("SELECT MAX(revision) FROM shared_weather_results WHERE owner=? AND kind IN ('day','forecast') AND substr(id,1,10) BETWEEN ? AND ?",new String[]{owner,from,to})){
                if(c.moveToFirst())revision=c.getLong(0);
            }
            JSONObject old=get(db,owner,"week",from);
            if(revision==0||revision!=input.getLong("inputVersion")||old!=null&&old.optInt("forecastWeightVersion")>forecastWeightVersion)
                return new JSONObject().put("accepted",false);
            JSONObject row=new JSONObject().put("from",from).put("to",to).put("inputVersion",revision)
                .put("forecastWeightVersion",forecastWeightVersion).put("mobilePartial",input.optBoolean("mobilePartial")).put("weekValues",value);
            store(db,owner,"week",from,row);
            db.setTransactionSuccessful();
            return new JSONObject().put("accepted",true).put("week",row);
        }finally{db.endTransaction();}
    }

    private SharedWeatherArchive(){}
}
