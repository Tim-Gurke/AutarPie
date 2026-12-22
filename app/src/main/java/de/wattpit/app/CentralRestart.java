package de.wattpit.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.SystemClock;
import android.provider.Settings;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import org.json.*;

/** One authenticated request, gated by explicit consent on this installation.
 * No commands, arguments or executable paths come from the network. */
final class CentralRestart {
    private static volatile boolean pending;
    private static String token="";
    private static long issued;
    private static SharedPreferences prefs(Context c){return c.getSharedPreferences("local-restart-consent",Context.MODE_PRIVATE);}
    static boolean enabled(Context c){return prefs(c).getBoolean("enabled",false);}
    static synchronized void set(Context c,boolean allowed)throws Exception{
        token="";
        if(!prefs(c).edit().putBoolean("enabled",allowed).commit())throw new java.io.IOException();
    }
    static boolean authorized(){
        try{
            Process p=new ProcessBuilder("su","-c","/system/bin/id -u").start();
            if(!p.waitFor(12,TimeUnit.SECONDS)){p.destroyForcibly();return false;}
            try(java.io.BufferedReader in=new java.io.BufferedReader(new java.io.InputStreamReader(p.getInputStream()))){
                return p.exitValue()==0&&"0".equals(in.readLine());
            }
        }catch(Exception e){return false;}
    }
    private static int boot(Context c){
        try{return Settings.Global.getInt(c.getContentResolver(),Settings.Global.BOOT_COUNT,-1);}
        catch(Exception e){return -1;}
    }
    static synchronized JSONObject view(Context c)throws JSONException{
        JSONObject out=new JSONObject().put("version",BuildConfig.VERSION_NAME).put("screen",true);
        if(!enabled(c))return out;
        long now=SystemClock.elapsedRealtime();
        if(token.isEmpty()||now-issued>=30000){token=UUID.randomUUID().toString();issued=now;}
        try{guard(c,Repository.get(c));}catch(Exception e){out.put("blocked",true).put("reason",e instanceof IllegalArgumentException?e.getMessage():"Schutzstatus nicht verfügbar");}
        int old=prefs(c).getInt("before",-1),current=boot(c);
        boolean restarted=old>=0&&current>old;
        return out.put("enabled",true).put("token",pending?"":token).put("pending",pending)
            .put("at",prefs(c).getLong("at",0)).put("bootChanged",restarted)
            .put("status",prefs(c).getString("status",""));
    }
    static boolean blocked(boolean monitoring,boolean busy,boolean planned,boolean session,JSONArray profiles,long now)throws JSONException{
        return !reason(monitoring,busy,planned,session,profiles,now).isEmpty();
    }
    static String reason(boolean monitoring,boolean busy,boolean planned,boolean session,JSONArray profiles,long now)throws JSONException{
        if(monitoring)return "Ladeüberwachung aktiv";
        if(busy)return "Archivabruf läuft";
        if(planned)return "Ladeplan noch gültig";
        if(session)return "Roller-Ladung als Sondernutzung aktiv";
        for(int i=0;i<profiles.length();i++){
            JSONObject p=profiles.getJSONObject(i);
            if(!p.optBoolean("enabled"))continue;
            JSONObject s=p.optJSONObject("sample");
            String name=p.optString("name","608PD");
            if(s==null||s.optLong("at")<=0)return name+" · keine Rückmeldung";
            long age=now-s.optLong("at");
            if(age<0)return name+" · Zeitstempel in der Zukunft";
            String ageText=age/1000+" s alt";
            if(s.optBoolean("disconnected"))return name+" · Bluetooth getrennt";
            if(age>=10000)return name+" · Rückmeldung "+ageText+" (max. 10 s)";
            if(s.optInt("mode",-1)!=0||s.optDouble("current")!=0)return name+" · kein bestätigter Ruhezustand · "+ageText;
        }
        return "";
    }
    private static void guard(Context c,Repository r)throws Exception{
        JSONObject energy=EnergyStore.snapshot(r),plan=energy.getJSONObject("plan");
        JSONObject session=RollerStore.get(c).snapshot().optJSONObject("session");
        long now=System.currentTimeMillis();
        if(!enabled(c))throw new IllegalArgumentException("Neustart am Zentralhandy gesperrt");
        String why=ChargeWatch.direct(r)?"Step-Up-Alarmüberwachung aktiv · Wohnwagen → Roller":
            ChargeWatch.output(r)?"Überwachung am Lastausgang aktiv":
            ChargeWatch.reverse(r)?"608PD-Überwachung aktiv · Roller → Wohnwagen":
            EnergyStore.holdsRegulator()?"Reglersteuerung aktiv":
            !r.prefs.getString("watchStop","").isEmpty()?"Ladestopp noch nicht bestätigt":
            reason(false,r.archiveBusy,plan.optBoolean("allow")&&plan.optLong("expires")>now,
                session!=null&&session.optBoolean("active"),energy.getJSONArray("chargerProfiles"),now);
        if(!why.isEmpty())throw new IllegalArgumentException(why);
    }
    static synchronized void request(Context c,Repository r,JSONArray args)throws Exception{
        if(!enabled(c)||pending||args.length()!=1||token.isEmpty()||!token.equals(args.optString(0))||SystemClock.elapsedRealtime()-issued>=30000)
            throw new IllegalArgumentException("Neustart nicht freigegeben oder Bestätigung abgelaufen.");
        token="";guard(c,r);
        if(!prefs(c).edit().putLong("at",System.currentTimeMillis()).putInt("before",boot(c)).putString("status","Auftrag angenommen").commit())
            throw new java.io.IOException();
        pending=true;
        new Thread(()->{
            try{
                Thread.sleep(1500);
                if(!authorized())throw new IllegalStateException();
                guard(c,r);
                if(!r.prefs.edit().putLong("restartSavedAt",System.currentTimeMillis()).commit())throw new java.io.IOException();
                // SQLite observations are committed on insertion. Flush filesystem buffers before reboot.
                Process sync=new ProcessBuilder("/system/bin/sync").start();
                if(!sync.waitFor(4,TimeUnit.SECONDS)||sync.exitValue()!=0)throw new java.io.IOException();
                guard(c,r);
                Process reboot=new ProcessBuilder("su","-c","/system/bin/reboot").start();
                if(!reboot.waitFor(5,TimeUnit.SECONDS)){reboot.destroyForcibly();throw new java.io.IOException();}
                if(reboot.exitValue()!=0)throw new java.io.IOException();
                Thread.sleep(20000);
            }catch(Exception e){prefs(c).edit().putString("status","Neustart nicht bestätigt. Freigabe und Ladezustand prüfen.").commit();}
            finally{pending=false;}
        },"AutarPie-Restart").start();
    }
}
