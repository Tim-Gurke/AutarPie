package de.wattpit.app;

import android.content.Context;
import android.content.SharedPreferences;
import de.wattpit.app.core.ParkedCharge;
import org.json.*;
import java.util.*;

/** One durable boundary per battery. Only a summary goes to the paired central phone. */
public final class ChargeDiary {
    private ChargeDiary(){}
    private static SharedPreferences state(Context c){return c.getSharedPreferences("autarpie-parked-charge",Context.MODE_PRIVATE);}
    public static synchronized void observe(Context c,String mac,long now,boolean parked,double v,double i,double ah,double full,double nominal){
        if(mac==null||mac.isEmpty())return;
        try{
            SharedPreferences p=state(c);
            JSONObject prev=new JSONObject(p.getString(mac,"{}"));
            long last=prev.optLong("at"),dt=now-last;
            if(dt<=0)return;
            boolean usable=parked&&i>=-.1&&ParkedCharge.valid(v,i,ah,full,nominal);
            JSONObject next=new JSONObject().put("at",now).put("valid",usable);
            if(usable)next.put("v",v).put("i",i).put("ah",ah).put("full",full).put("nominal",nominal);
            JSONObject open=prev.optJSONObject("open");
            boolean same=usable&&prev.optBoolean("valid")&&nominal==prev.optDouble("nominal")&&Math.abs(full-prev.optDouble("full"))<.01;
            double prior=prev.optDouble("i"),power=same?ParkedCharge.measured(dt,prev.optDouble("v"),prior,v,i):Double.NaN;
            if(open!=null&&(!Double.isFinite(power)||!sameDay(open.getLong("start"),now)||now-open.getLong("start")>3600000)){
                if(!RideExchange.record(c,open))return;
                open=null;
            }
            if(Double.isFinite(power)){
                int count=ParkedCharge.stable(prior,i)?prev.optInt("count")+1:0;
                double avg=count>0?(prev.optDouble("avg",prior)*count+i)/(count+1):i;
                next.put("count",count).put("avg",avg);
                if(open==null)open=row(mac,last,now,false);
                open.put("end",now).put("wh",open.optDouble("wh",0)+power);
                if(count>=4)open.put("amps",avg);
                next.put("open",open);
                if(now/60000!=last/60000)RideExchange.record(c,open);
            }else if(same&&dt>8000){
                double plateau=prev.optInt("count")>=4?prev.optDouble("avg"):0;
                double gain=ParkedCharge.gain(dt,prev.optDouble("ah"),full,ah,full,nominal,prev.optDouble("v"),v,plateau);
                if(Double.isFinite(gain)){
                    JSONObject gap=row(mac,last,now,true).put("wh",gain);
                    if(plateau>0)gap.put("amps",plateau).put("expectedAh",plateau*dt/3600000.);
                    if(!RideExchange.record(c,gap))return;
                }
            }
            if(usable||prev.optBoolean("valid"))p.edit().putString(mac,next.toString()).apply();
        }catch(Exception e){android.util.Log.w("AutarPie","Standladung konnte nicht gesichert werden");}
    }
    private static boolean sameDay(long a,long b){
        java.time.ZoneId zone=java.time.ZoneId.systemDefault();
        return java.time.Instant.ofEpochMilli(a).atZone(zone).toLocalDate().equals(java.time.Instant.ofEpochMilli(b).atZone(zone).toLocalDate());
    }
    private static JSONObject row(String mac,long start,long end,boolean gap)throws JSONException{
        return new JSONObject().put("type","charge").put("mac",mac).put("start",start).put("end",end).put("gap",gap).put("origin","unknown");
    }
    static JSONObject checked(JSONObject data,JSONObject row)throws JSONException{
        long start=data.getLong("start"),end=data.getLong("end");double wh=data.getDouble("wh");
        if(start<=0||end<=start||end-start>72L*3600000||end>System.currentTimeMillis()+120000||!(wh>0&&wh<=60000))throw new JSONException("Ladeabschnitt ungültig");
        String source=data.optString("origin");
        if(!Arrays.asList("unknown","away","house").contains(source))throw new JSONException("Unbekannter Ladeweg");
        for(String k:new String[]{"amps","expectedAh"})if(data.has(k)&&data.getDouble(k)>0&&data.getDouble(k)<10000)row.put(k,data.getDouble(k));
        return row.put("start",start).put("end",end).put("gap",data.optBoolean("gap")).put("wh",wh).put("origin",source).put("revision",data.optLong("revision"));
    }
    static JSONArray merge(JSONArray old,JSONArray updates,int limit)throws JSONException{
        TreeMap<Long,JSONObject> byStart=new TreeMap<>(Collections.reverseOrder());
        for(JSONArray inputs:new JSONArray[]{old,updates})for(int i=0;i<inputs.length();i++){
            JSONObject row=inputs.getJSONObject(i),prior=byStart.get(row.getLong("start"));
            if(prior!=null){
                if(row.optBoolean("gap")&&!prior.optBoolean("gap"))continue;
                if(row.optLong("end")<prior.optLong("end")&&row.optBoolean("gap")==prior.optBoolean("gap"))continue;
                if(prior.optLong("revision")>row.optLong("revision"))row.put("origin",prior.optString("origin")).put("revision",prior.optLong("revision"));
            }
            byStart.put(row.getLong("start"),row);
        }
        // Never stack overlapping phone observations or estimates on measured sections.
        List<JSONObject> selected=new ArrayList<>();
        for(boolean gap:new boolean[]{false,true})for(JSONObject r:byStart.values()){
            if(gap!=r.optBoolean("gap"))continue;
            boolean conflict=false;for(JSONObject s:selected)if(s.optLong("start")<r.optLong("end")&&s.optLong("end")>r.optLong("start")){conflict=true;break;}
            if(!conflict)selected.add(r);
        }
        selected.sort((a,b)->Long.compare(b.optLong("start"),a.optLong("start")));
        JSONArray result=new JSONArray();for(JSONObject s:selected)if(result.length()<limit)result.put(s);
        return result;
    }
    static void append(SharedPreferences prefs,SharedPreferences.Editor edit,String group,JSONObject row)throws JSONException{
        String key="charges."+group+"."+row.getString("mac");
        edit.putString(key,merge(new JSONArray(prefs.getString(key,"[]")),new JSONArray().put(row),180).toString());
    }
    static void display(Context c,SharedPreferences prefs,String scope,JSONObject roller)throws JSONException{
        String mac=roller.getJSONObject("profile").optString("mac");
        JSONArray remote=roller.optJSONArray("parkedCharges");if(remote==null)remote=new JSONArray();
        JSONArray local=new JSONArray(prefs.getString("charges."+scope+"."+mac,"[]"));
        if("local".equals(scope)){
            JSONObject open=new JSONObject(state(c).getString(mac,"{}")).optJSONObject("open");
            if(open!=null)local.put(open);
        }
        roller.put("parkedCharges",merge(remote,local,"local".equals(scope)?180:12));
    }
}
