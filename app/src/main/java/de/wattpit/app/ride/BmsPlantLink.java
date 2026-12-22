package de.wattpit.app.ride;

import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.*;
import org.json.*;
import java.util.*;
import java.util.concurrent.*;

/** Calls official local Watt'n'Pit, which authenticates the existing plant LAN. No routes/GPS. */
final class BmsPlantLink implements AutoCloseable {
    private final Uri uri;
    private final Context context;
    private final SharedPreferences prefs;
    private final Handler main=new Handler(Looper.getMainLooper());
    private final Runnable yield;
    private volatile String parkId="",parkResult="";
    private volatile boolean connectedHost;
    void parkUpdate(String state){parkResult=state;}
    boolean parkAllowed(){return connectedHost&&priority&&granted&&allowed()&&!yielding&&!stopped;}

    private final ScheduledExecutorService worker=Executors.newSingleThreadScheduledExecutor();
    private final String token;
    private final long epoch;
    private final boolean fallback;
    private volatile String mac="",message="BMS-Zuständigkeit wird geprüft";
    private volatile boolean ready,available,granted,wanted,released,yielding,stopped,tripEnded=true,busy;
    private volatile long generation,lastHost,retainUntil;
    private volatile boolean hostSupportsFallback,searchReady,priority;
    private volatile boolean driveRequested,directDrive,denied,driveYield,grantedAsFallback;
    private long nextSequence;
    private static final class Sample {final String mac;final byte[] frame;final long elapsed,sequence;Sample(String m,byte[] f,long at,long seq){mac=m;frame=f.clone();elapsed=at;sequence=seq;}}
    private volatile Sample sample;
    BmsPlantLink(Context c,Runnable callback){context=c;uri=Uri.parse("content://"+c.getPackageName()+".roller-link");yield=callback;prefs=c.getSharedPreferences("autarpie-fahr-cockpit",Context.MODE_PRIVATE);
        token=UUID.randomUUID().toString();epoch=prefs.getLong("plant_reader_epoch",0)+1;prefs.edit().putLong("plant_reader_epoch",epoch).commit();
        fallback=prefs.getBoolean("ride_fallback",false);
        wanted=!fallback && prefs.getBoolean("plant_reader_wanted",false);
    }
    private String readerToken(){return token;}
    void start(){worker.scheduleWithFixedDelay(this::exchange,0,2,TimeUnit.SECONDS);}
    void state(String address,boolean ended,boolean controlBusy){
        if(!address.equals(mac)){mac=address;sample=null;nextSequence=0;retainUntil=0;priority=searchReady=hostSupportsFallback=false;generation++;ready=false;available=granted=released=yielding=directDrive=denied=driveYield=grantedAsFallback=false;lastHost=0;}
        tripEnded=ended;busy=controlBusy;
    }
    void sample(String address,byte[] bytes){sample=new Sample(address,bytes,SystemClock.elapsedRealtime(),++nextSequence);if(!fallback&&!available&&!wanted&&!released){wanted=true;prefs.edit().putBoolean("plant_reader_wanted",true).apply();}}
    void disconnected(){sample=null;retainUntil=0;}
    void request(){wanted=true;released=yielding=false;granted=false;generation++;prefs.edit().putBoolean("plant_reader_wanted",true).apply();worker.execute(this::exchange);}
    void requestDrive(){driveRequested=true;wanted=true;released=yielding=false;generation++;prefs.edit().putBoolean("plant_reader_wanted",true).apply();worker.execute(this::exchange);}
    void finishDriveRequest(){driveRequested=false;}
    void cancelTake(){driveRequested=directDrive=wanted=granted=false;generation++;prefs.edit().putBoolean("plant_reader_wanted",false).apply();worker.execute(()->callCancel());}
    boolean allowed(){
        if (!ready || yielding) return false;
        if (released) return !fallback && !available && SystemClock.elapsedRealtime() - lastHost > 60000;
        if (fallback || grantedAsFallback && available && !driveRequested) return available && granted && SystemClock.elapsedRealtime()-lastHost<8000;
        return available ? granted : directDrive || lastHost == 0 || SystemClock.elapsedRealtime()-lastHost > 60000;
    }
    // A returning direct reader already has a live GATT. Preserve only that
    // connection while the host settles. No new scan, connection or command.
    boolean retainConnection(){
        Sample current=sample;
        long now=SystemClock.elapsedRealtime();
        return current!=null && now<retainUntil && now-current.elapsed<8000 && !yielding && !denied;
    }
    boolean keepConnected(){ return retainConnection() || allowed() && (available || sample != null); }
    boolean mayScan(){
        if(mac.isEmpty())return !fallback;
        return allowed();
    }
    boolean assistOnly(){ return fallback; }
    boolean fallback(){ return fallback || !wanted && available && tripEnded && !busy; }
    boolean awaiting(){return ready&&available&&!allowed();}
    boolean shouldYield(){return yielding&&!busy&&tripEnded;}
    boolean yieldingToDriver(){return driveYield;}
    void closedForReturn(){released=true;yielding=false;disconnected();worker.execute(this::exchange);}
    String message(){return message;}
    @SuppressWarnings("deprecation") private boolean trusted(){
        PackageManager pm=context.getPackageManager();ProviderInfo provider=pm.resolveContentProvider(uri.getAuthority(),0);if(provider==null)return false;
        if(!provider.packageName.equals(context.getPackageName()))throw new SecurityException("Unerwartete Anlagen-App");
        return provider.applicationInfo.uid == android.os.Process.myUid();
    }
    private Bundle call(String action,String address,JSONObject data){Bundle extras=new Bundle();extras.putString("payload",data.toString());return context.getContentResolver().call(uri,action,address,extras);}
    private void callCancel(){try{if(trusted()&&!mac.isEmpty())call("cancel",mac,new JSONObject().put("token",readerToken()).put("epoch",epoch));}catch(Exception ignored){}}
    private void lostNetwork(JSONObject cached){
        if (!fallback && !denied && driveRequested) directDrive=true;
        granted=!denied && cached.optBoolean("granted")
                && SystemClock.elapsedRealtime()-lastHost < (grantedAsFallback?8000:40000);
        connectedHost=false;
        Sample current=sample;
        if(!fallback && !denied && current!=null && SystemClock.elapsedRealtime()-current.elapsed<8000)directDrive=true;
        available=!directDrive && (granted || denied);
        message=directDrive?"Zentrale nicht erreichbar · Fahrhandy verbindet sich direkt":
                granted?"Netzantwort fehlt · bestehende BMS-Verbindung bleibt erhalten":"Zentrale nicht erreichbar";
    }
    private synchronized void exchange(){
        if(stopped||mac.isEmpty())return;long version=generation;String address=mac;
        try{
            if(!trusted()){ready=true;available=false;granted=true;message="Direkte BMS-Verbindung · keine gekoppelte Zentrale";return;}
            long now=SystemClock.elapsedRealtime();Sample captured=sample;long age=captured==null?Long.MAX_VALUE:now-captured.elapsed;
            byte[] packet=captured==null||!captured.mac.equalsIgnoreCase(address)?null:captured.frame;
            // The central can assign a specific reader, even for a parked scooter.
            boolean assist=!priority && !driveRequested && (fallback || !wanted && tripEnded && !busy);
            boolean fallbackTake = assist && hostSupportsFallback && (granted || searchReady);
            String action=released?"released":priority||wanted||fallbackTake?"take":"inspect";
            JSONObject input=new JSONObject().put("token",readerToken()).put("epoch",epoch).put("sequence",captured==null?-1:captured.sequence).put("age",age).put("tripEnded",tripEnded).put("fallback",assist)
                    .put("driveRequested",!fallback&&driveRequested).put("coordinated",true).put("supportsDrivePriority",true).put("releasedForDrive",driveYield);
            input.put("parkControl",true).put("parkId",parkId).put("parkResult",parkResult).put("parkBusy",busy);
            if(packet!=null&&age>=0&&age<=8000)input.put("frame",Base64.getEncoder().encodeToString(packet));
            Bundle response=call(action,address,input);if(version!=generation||stopped)return;
            ready=true;
            if(response!=null&&response.getBoolean("networkLost")){
                lostNetwork(new JSONObject(response.getString("response","{}")));return;
            }
            if(response==null||response.getInt("protocol")!=2||!response.getBoolean("available")){available=false;granted=true;message="Zentrale nicht erreichbar · Fahrhandy verbindet sich direkt";return;}
            JSONObject result=new JSONObject(response.getString("response","{}"));
            if(result.has("available")&&!result.optBoolean("available")){available=false;granted=true;message="Dieses BMS wird direkt vom Fahrhandy gelesen";return;}
            if(result.has("priority")||result.optBoolean("denied")) priority=result.optBoolean("priority");
            hostSupportsFallback=result.optBoolean("supportsFallback");
            searchReady=result.optBoolean("fallbackReady") || result.optBoolean("reserved");
            available=true;lastHost=now;
            directDrive=false;denied=result.optBoolean("denied");
            granted=result.optBoolean("granted")&&!denied;
            retainUntil=result.optBoolean("reserved")&&!granted&&captured!=null&&age<=8000?now+6000:0;
            connectedHost=granted;
            JSONObject cmd=result.optJSONObject("parkCommand");
            if(cmd!=null&&parkAllowed()&&cmd.getString("mac").equals(address)&&!cmd.getString("id").equals(parkId)){
                parkResult="rejected";parkId=cmd.getString("id");
                long deadline=now+Math.min(3000,cmd.getLong("ttl"));
                boolean enable=cmd.getBoolean("enable");
                String requested=parkId;
                main.post(()->{
                    if(version==generation&&parkAllowed()&&requested.equals(parkId)&&context instanceof BmsMonitorService)
                        ((BmsMonitorService)context).parkSwitch(address,enable,deadline);
                });
            }
            if(granted)grantedAsFallback=assist;
            if(!granted && !driveRequested && !busy && tripEnded && wanted
                    && (result.optBoolean("hostFresh") || result.optBoolean("retryHost"))){
                wanted=false;
                prefs.edit().putBoolean("plant_reader_wanted",false).apply();
            }
            message=result.optString("message",response.getString("error","Warte auf BMS-Freigabe der Zentrale"));
            if((result.optBoolean("returnRequested")||result.optBoolean("yieldToDriver"))&&!yielding&&!released){
                driveYield=result.optBoolean("yieldToDriver");yielding=true;
                main.post(()->{if(!stopped&&version==generation&&shouldYield())yield.run();else yielding=driveYield=false;});
            }
            if (released && (result.optBoolean("readerReleased") || result.optBoolean("returnAcknowledged") || result.optBoolean("hostFresh") || result.optString("phase").equals("host"))) {
                wanted=released=granted=driveYield=false;retainUntil=0;prefs.edit().putBoolean("plant_reader_wanted",false).apply();
            }
        }catch(SecurityException e){connectedHost=false;ready=true;available=true;granted=false;message="BMS-Übergabe verweigert · App-Signaturen prüfen";}
        catch(Exception e){connectedHost=false;if(version==generation){ready=true;available=true;granted=false;message="BMS-Übergabe konnte nicht geprüft werden";}}
    }
    @Override public void close(){
        stopped = true;
        generation++;
        String address = mac;
        if (available && !address.isEmpty()) worker.execute(() -> {
            try {
                if (trusted()) call("leave", address, new JSONObject().put("token", readerToken()).put("epoch", epoch));
            } catch (Exception ignored) { /* The lease also expires on its own. */ }
        });
        worker.shutdown();
    }
}
