package de.wattpit.app;

import android.app.*;
import android.content.Context;
import org.json.*;
import java.util.Map;

/** Called under EnergyStore's lock. Never starts a charger or switches a BMS. */
final class ChargeWatch {
    private static final String CHANNEL="autarpie-charge-alerts", PD="watchPD", DIRECT="watchDirect", OUT="watchOutput";
    private static final int NOTICE=608;
    private static String lastAlert="", lastWarning="";
    private static long lastAttempt;
    private ChargeWatch(){}

    static JSONObject settings(JSONObject config)throws JSONException{
        JSONObject rules=config.getJSONObject("rules"), limits=config.optJSONObject("limits");
        JSONObject l=limits==null?new JSONObject():new JSONObject(limits.toString());
        int reserve=rules.optInt("reserve",35),target=rules.optInt("target",85);
        l.put("reserve",reserve).put("target",target);
        String[] keys={"reserveAlarm","targetAlarm","scooterReserve","houseGoal","scooterAlarm","houseAlarm"};
        int[] defaults={Math.min(100,reserve+5),Math.max(1,target-5),30,80,35,75};
        for(int i=0;i<keys.length;i++) if(!l.has(keys[i]))l.put(keys[i],defaults[i]);
        for(String k:new String[]{"forwardAlarm","reverseAlarm","reverseStop","reminder"})
            if(!l.has(k))l.put(k,true);
        return l;
    }
    private static void save(Repository repo,JSONObject c)throws Exception{
        if(!repo.prefs.edit().putString(EnergyStore.KEY,c.toString()).commit())
            throw new java.io.IOException("Ladeeinstellungen konnten nicht gespeichert werden.");
    }
    static void update(Repository repo, JSONObject in,JSONObject c)throws Exception{
        String type=in.getString("edit");
        if(type.equals("pv")){
            boolean enable=in.getBoolean("enabled");
            if(!enable&&(c.getJSONObject("rules").optBoolean("enabled")||output(repo)))
                throw new IllegalArgumentException("Zuerst die Rollerladung und Überschussautomatik beenden.");
            save(repo,c.put("monitor",enable));return;
        }
        if(type.equals("direct")){
            boolean enable=in.getBoolean("enabled");
            if(enable&&(!repo.running||reverse(repo)||output(repo)))
                throw new IllegalArgumentException("Aufzeichnung starten und anderen Ladeweg beenden.");
            if(enable&&!settings(c).getBoolean("forwardAlarm"))throw new IllegalArgumentException("Zuerst den Roller-Ladealarm aktivieren.");
            if(!repo.prefs.edit().putBoolean(DIRECT,enable).commit())throw new java.io.IOException();
            lastWarning="";lastAlert="";
            if(!enable){clear(repo);report(repo,"Direkte Überwachung beendet",false);}
            return;
        }
        if(!type.equals("limits"))throw new IllegalArgumentException("Unbekannte Einstellung.");
        JSONObject l=new JSONObject();
        for(String k:new String[]{"reserve","target","reserveAlarm","targetAlarm","scooterReserve","houseGoal","scooterAlarm","houseAlarm"}){
            double v=in.getDouble(k);
            if(!Double.isFinite(v)||v<0||v>100||v!=Math.rint(v))throw new IllegalArgumentException("Ganze Prozentwerte von 0 bis 100 eingeben.");
            l.put(k,(int)v);
        }
        for(String k:new String[]{"forwardAlarm","reverseAlarm","reverseStop","reminder"})l.put(k,in.getBoolean(k));
        if(l.getInt("target")==0||l.getInt("houseGoal")==0||
                l.getBoolean("forwardAlarm")&&(l.getInt("reserveAlarm")<l.getInt("reserve")||l.getInt("targetAlarm")>l.getInt("target"))||
                l.getBoolean("reverseAlarm")&&l.getBoolean("reverseStop")&&(l.getInt("scooterAlarm")<l.getInt("scooterReserve")||l.getInt("houseAlarm")>l.getInt("houseGoal")))
            throw new IllegalArgumentException("Alarm vor oder bei der Abschaltung einstellen.");
        if(direct(repo)&&!l.getBoolean("forwardAlarm"))throw new IllegalArgumentException("Zuerst die direkte Überwachung beenden.");
        if(!l.getBoolean("reverseAlarm")&&!l.getBoolean("reverseStop"))throw new IllegalArgumentException("Für den 608PD Alarm oder Stopp auswählen.");
        c.getJSONObject("rules").put("reserve",l.getInt("reserve")).put("target",l.getInt("target"));
        save(repo,c.put("limits",l));lastWarning="";
    }
    static boolean direct(Repository r){return r.prefs.getBoolean(DIRECT,false);}
    static boolean output(Repository r){return r.prefs.getBoolean(OUT,false);}
    static void output(Repository r,boolean on){r.prefs.edit().putBoolean(OUT,on).apply();}
    static boolean reverse(Repository r){return !r.prefs.getString(PD,"").isEmpty();}
    static JSONObject view(Repository r,JSONObject c)throws JSONException{
        JSONObject status=new JSONObject().put("limits",settings(c)).put("direct",direct(r)).put("output",output(r))
            .put("pd",r.prefs.getString(PD,"")).put("message",r.prefs.getString("watchMessage",""))
            .put("at",r.prefs.getLong("watchAt",0)).put("pending",r.prefs.getString("watchStop",""));
        long now=System.currentTimeMillis();
        double house=r.liveHouseSoc(now);
        JSONObject live=RollerStore.get(r.applicationContext()).chargeReading(now);
        status.put("sampledAt",now).put("house",Double.isFinite(house)?house:JSONObject.NULL)
              .put("scooter",live.opt("soc"));
        try{
            NotificationManager m=r.applicationContext().getSystemService(NotificationManager.class);
            NotificationChannel ch=m.getNotificationChannel(CHANNEL);
            status.put("audible",m.areNotificationsEnabled()&&(ch==null||ch.getImportance()>=3&&ch.getSound()!=null));
        }catch(RuntimeException ignored){}
        return status;
    }
    static final class Reading {
        final double house,scooter;
        final boolean valid,protectedBattery;
        Reading(Repository r,long now)throws JSONException{
            house=r.liveHouseSoc(now);
            JSONObject l=RollerStore.get(r.applicationContext()).chargeReading(now);
            scooter=l.optDouble("soc",Double.NaN);
            double full=l.optDouble("fullAh"),left=l.optDouble("remainingAh");
            valid=l.has("at")&&house>=0&&house<=100&&scooter>=0&&scooter<=100&&
                  l.optDouble("voltage")>0&&!(full>0&&(left>full*1.05||Math.abs(100*left/full-scooter)>10));
            protectedBattery=l.optInt("protection")!=0;
        }
        String reason(JSONObject l,boolean reverse,boolean alarm){
            if(!valid)return "Aktuelle, plausible Akkudaten fehlen";
            if(protectedBattery)return "Roller-BMS meldet Schutzstatus";
            return threshold(l,reverse,alarm,house,scooter);
        }
    }
    static String threshold(JSONObject l,boolean reverse,boolean alarm,double house,double scooter){
        if(reverse){
            if(scooter<=l.optInt(alarm?"scooterAlarm":"scooterReserve"))return "Rollerreserve erreicht";
            if(house>=l.optInt(alarm?"houseAlarm":"houseGoal"))return "Wohnwagen-Ladeziel erreicht";
        }else{
            if(house<=l.optInt(alarm?"reserveAlarm":"reserve"))return "Wohnwagenreserve erreicht";
            if(scooter>=l.optInt(alarm?"targetAlarm":"target"))return "Roller-Ladeziel erreicht";
        }
        return "";
    }
    static void requireStart(Repository r,boolean reverse,String mac)throws JSONException{
        JSONObject c=EnergyStore.config(r),l=settings(c);
        if(direct(r)||reverse&&(output(r)||!r.prefs.getString(PD,mac).equals(mac)||!r.prefs.getString("watchStop","").isEmpty())
                ||!reverse&&reverse(r))throw new IllegalArgumentException("Anderer Ladeweg aktiv oder Stopp unbestätigt.");
        if(!reverse&&!c.optBoolean("monitor",true))throw new IllegalArgumentException("Lastausgang zuerst aktiv auslesen.");
        if(reverse&&!RollerStore.get(r.applicationContext()).chargeReading(System.currentTimeMillis()).optBoolean("dischargeEnabled"))
            throw new IllegalArgumentException("Zuerst die aktuelle Entladefreigabe des Roller-BMS abwarten.");
        String fail=new Reading(r,System.currentTimeMillis()).reason(l,reverse,reverse&&!l.optBoolean("reverseStop"));
        if(!fail.isEmpty())throw new IllegalArgumentException(fail);
    }
    static void bind(Repository r,String mac,long now){
        if(!reverse(r)){
            r.prefs.edit().putString(PD,mac).putLong("watchSince",now).apply();
            lastWarning=lastAlert="";lastAttempt=0;
        }
    }
    static void report(Repository r,String text,boolean alert){
        long now=System.currentTimeMillis();
        if(text.equals(lastAlert))return;
        lastAlert=text;
        r.prefs.edit().putString("watchMessage",text).putLong("watchAt",now).apply();
        Context context=r.applicationContext();
        CentralLog.add(context,"Ladegrenzen",text);
        if(!alert)return;
        try{
            NotificationManager manager=context.getSystemService(NotificationManager.class);
            if(manager==null||!manager.areNotificationsEnabled())return;
            if(android.os.Build.VERSION.SDK_INT>=33&&context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED)return;
            manager.createNotificationChannel(new NotificationChannel(CHANNEL,"Ladegrenzen und Verbindungsfehler",NotificationManager.IMPORTANCE_HIGH));
            manager.notify(NOTICE,new Notification.Builder(context,CHANNEL).setSmallIcon(R.drawable.ic_bolt)
                .setContentTitle("AutarPie · Ladegrenze").setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text)).setCategory(Notification.CATEGORY_ALARM)
                .setAutoCancel(true).build());
        }catch(RuntimeException ignored){}
    }
    private static void clear(Repository r){
        lastAlert=lastWarning="";
        try{r.applicationContext().getSystemService(NotificationManager.class).cancel(NOTICE);}catch(RuntimeException ignored){}
    }
    static void alarm(Repository r,String reason,boolean manual){
        if(!reason.isEmpty()&&!reason.equals(lastWarning)){
            lastWarning=reason;
            report(r,reason+(manual?" · Bitte abstecken":" · Ladung prüfen"),true);
        }
    }
    static void tick(Repository r,JSONObject c,Map<String,JSONObject> samples,long now)throws Exception{
        if(!reverse(r))for(JSONObject s:samples.values()){
            if(!s.optBoolean("disconnected")&&s.optBoolean("scooterSource")&&s.optInt("mode")==1&&now>=s.optLong("at")&&now-s.optLong("at")<10000){
                bind(r,s.optString("device"),now);break;
            }
        }
        if(!reverse(r)&&!direct(r)&&!output(r)){lastWarning=lastAlert="";return;}
        JSONObject limits=settings(c);
        Reading reading=new Reading(r,now);
        if(!reverse(r)){
            if(limits.optBoolean("forwardAlarm"))alarm(r,reading.reason(limits,false,true),direct(r));
            return;
        }
        String mac=r.prefs.getString(PD,""),reason=r.prefs.getString("watchStop","");
        JSONObject s=samples.get(mac);
        long since=r.prefs.getLong("watchSince",0);
        boolean fresh=s!=null&&!s.optBoolean("disconnected")&&s.optLong("at")>=since&&now>=s.optLong("at")&&now-s.optLong("at")<10000;
        boolean active=fresh&&s.optInt("mode")==1;
        if(fresh&&s.optInt("mode")==0&&s.optDouble("current")==0&&
                (r.prefs.getBoolean("watchSeen",false)||now-since>=10000)){
            r.prefs.edit().remove(PD).remove("watchStop").remove("watchSeen").apply();
            clear(r);
            report(r,(reason.isEmpty()?"":reason+" · ")+"608PD im Ruhemodus · 0 A"+(limits.optBoolean("reminder")?" · Bitte abstecken":""),limits.optBoolean("reminder"));
            return;
        }
        if(active&&!r.prefs.getBoolean("watchSeen",false))r.prefs.edit().putBoolean("watchSeen",true).apply();
        // A disconnect invalidates control immediately. Keep the original deadline
        // measured from the last reply, including while a new link is opening.
        if(!active&&reason.isEmpty()&&now-since<10000)return;
        if(!active&&reason.isEmpty()&&s!=null&&s.optBoolean("disconnected")&&
                now>=s.optLong("at")&&now-s.optLong("at")<10000&&reading.valid&&!reading.protectedBattery&&
                !output(r)&&!direct(r)&&(!limits.optBoolean("reverseStop")||reading.reason(limits,true,false).isEmpty()))return;
        if(reason.isEmpty()){
            if(!active)reason="608PD-Status fehlt";
            else if(!reading.valid||reading.protectedBattery)reason=reading.reason(limits,true,false);
            else if(output(r)||direct(r))reason="Gegenrichtung aktiv";
            else if(limits.optBoolean("reverseStop"))reason=reading.reason(limits,true,false);
            if(reason.isEmpty()){
                if(limits.optBoolean("reverseAlarm"))alarm(r,reading.reason(limits,true,true),!limits.optBoolean("reverseStop"));
                return;
            }
            r.prefs.edit().putString("watchStop",reason).apply();
        }
        if(!active){
            report(r,reason+" · Stopp unbestätigt, 608PD prüfen",true);return;
        }
        if(lastAttempt==0||now-lastAttempt>=10000){
            boolean retry=lastAttempt!=0;
            lastAttempt=now;
            CentralLog.add(r.applicationContext(),"Ladegrenzen",retry?"Stopp erneut anfordern":"Stopp anfordern");
            try{
                ChargerBle.commandFor(r.applicationContext(),mac,"stop");
                report(r,reason+(retry?" · Stopp unbestätigt, 608PD prüfen":" · Stopp angefordert"),retry||limits.optBoolean("reverseAlarm"));
            }catch(Exception e){report(r,reason+" · Stopp unbestätigt, 608PD prüfen",true);}
        }
    }
}
