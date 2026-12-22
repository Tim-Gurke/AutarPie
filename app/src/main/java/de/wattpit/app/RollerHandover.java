package de.wattpit.app;

import android.content.Context;
import android.os.SystemClock;
import de.wattpit.app.core.BmsPacket;
import org.json.*;
import java.util.Base64;

/** Authenticated plant-wide reader ownership. Only the current preferred phone can accept a one-time parked command. */
final class RollerHandover {
    private static RollerHandover instance;
    static synchronized RollerHandover get(Context c){if(instance==null)instance=new RollerHandover(c.getApplicationContext());return instance;}
    private final Context context;
    private String phase="host",peer="",token="",leasedMac="",name="Fahrhandy",message="Zentrale liest das Roller-BMS";
    private long expires,readyAt,resumeAt,lastPeer,homeSince,lastSequence=-1,remoteAt,hostAt,reconnectRevision;
    private boolean closed,remoteDischarge,hostDischarge,fallbackOwner;
    private boolean fallbackCanYield,fallbackYield,coordinated;
    private long fallbackReadySince,lastFallbackFailure,quietUntil;
    private static final long FALLBACK_DELAY = 22000;
    private static final long FALLBACK_LEASE = 12000;
    private static final long BLE_SETTLE = 1500;
    private final JSONArray events=new JSONArray();
    private final java.util.Map<String,Long> operations=new java.util.HashMap<>();
    private RollerHandover(Context c){context=c;}
    private void event(String text){message=text;try{
        if(events.length()>0&&text.equals(events.getJSONObject(events.length()-1).optString("text")))return;
        events.put(new JSONObject().put("at",System.currentTimeMillis()).put("text",text));if(events.length()>60)events.remove(0);
    }catch(JSONException ignored){}}
    private boolean returnAcknowledged() { return phase.equals("returning") && resumeAt > 0; }
    private void endAssistance(long now) {
        lastFallbackFailure=now;
        if(fallbackCanYield || coordinated)quietUntil=now+BLE_SETTLE;
        clearLease();
    }
    private String switchId="",switchStatus="",switchToken="";
    private boolean switchDesired,issued,supportsSwitch;
    private long deliverBy,finishBy,issuedSequence;
    private void finishSwitch(String text){
        switchId="";switchStatus=text;event(text);
    }
    synchronized boolean switchBusy(){
        if(!switchId.isEmpty()&&SystemClock.elapsedRealtime()>=(issued?finishBy:deliverBy))
            finishSwitch(issued?"BMS-Schaltzustand unbestätigt · direkt prüfen":"Schaltwunsch abgelaufen");
        return !switchId.isEmpty();
    }
    synchronized void requestSwitch(String mac,boolean enable,long at)throws Exception{
        long now=SystemClock.elapsedRealtime(),wall=System.currentTimeMillis();expire(now);
        if(switchBusy())throw new IllegalArgumentException("Ein BMS-Auftrag läuft bereits.");
        if(!supportsSwitch||!phase.equals("s20")||!mac.equals(leasedMac)||mac.isEmpty()||at<=0||
           at>remoteAt||wall<remoteAt||wall-at>=6000||wall-remoteAt>=4000||remoteDischarge==enable)
            throw new IllegalArgumentException("Bevorzugtes Fahrhandy und aktuellen BMS-Zustand prüfen.");
        JSONObject l=RollerStore.get(context).chargeReading(wall);
        if(l.optLong("at")!=remoteAt||l.optInt("protection",-1)!=0||!l.optBoolean("chargeEnabled")||
           !Double.isFinite(l.optDouble("current"))||Math.abs(l.optDouble("current"))>=.15)
            throw new IllegalArgumentException("BMS-Schutz oder Last prüfen.");
        switchId=java.util.UUID.randomUUID().toString();switchToken=token;
        switchDesired=enable;issued=false;deliverBy=now+4000;finishBy=now+18000;
        switchStatus="Angenommen · warte auf Fahrhandy";event(switchStatus);
    }
    private JSONObject relay(JSONObject result,JSONObject data,boolean priority,long now)throws JSONException{
        supportsSwitch=priority&&data.optBoolean("parkControl")&&phase.equals("s20");
        if(!switchBusy())return result;
        if(!supportsSwitch||!switchToken.equals(token)||!result.optBoolean("granted")){
            finishSwitch("Zuständigkeit geändert · Schaltzustand prüfen");return result;
        }
        if(issued){
            if(switchId.equals(data.optString("parkId"))){
                String state=data.optString("parkResult");
                if(state.equals("confirmed")&&lastSequence>issuedSequence&&remoteDischarge==switchDesired
                    &&System.currentTimeMillis()-remoteAt<4000)
                    finishSwitch(switchDesired?"BMS-Freigabe bestätigt und zurückgelesen":"BMS-Sperre bestätigt und zurückgelesen");
                else if(state.equals("rejected"))finishSwitch("Schaltung unbestätigt · Stillstand, GPS, Schutz und geringe Last prüfen");
                else if(state.equals("ack"))switchStatus="BMS hat angenommen · Rücklesung fehlt";
            }
        }else{
            long age=System.currentTimeMillis()-remoteAt;
            if(!data.optBoolean("tripEnded")||data.optBoolean("parkBusy")||age<0||age>=4000||
               remoteDischarge==switchDesired||ChargeWatch.reverse(Repository.get(context))){
                finishSwitch("Schaltwunsch verworfen · Fahrt, Last oder Verbindung prüfen");return result;
            }
            issued=true;issuedSequence=lastSequence;switchStatus="An Fahrhandy übergeben · unbestätigt";
            result.put("parkCommand",new JSONObject().put("id",switchId).put("enable",switchDesired)
                    .put("mac",leasedMac).put("ttl",Math.min(3000,deliverBy-now)));
        }
        return result;
    }
    private void clearLease() {
        supportsSwitch=false;
        if(switchBusy())finishSwitch("Verbindung beendet · BMS-Zustand unbestätigt");
        coordinated=fallbackOwner=fallbackCanYield=fallbackYield=false;
        phase="host";peer=token=leasedMac="";closed=false;readyAt=resumeAt=0;
    }
    private void expire(long now){if(!peer.isEmpty()&&((now>=expires&&!returnAcknowledged())||!leasedMac.equals(RollerStore.get(context).mac()))){
        if(fallbackOwner || coordinated)endAssistance(now);else clearLease();
        event("Übergabe beendet · Zentrale versucht die Verbindung erneut");}}
    synchronized void readersChanged(RollerReaders readers){
        if(!issued&&switchBusy())finishSwitch("Freigaben geändert · Auftrag verworfen");
        if(!peer.isEmpty()&&!readers.allows(peer))endAssistance(SystemClock.elapsedRealtime());
    }
    synchronized void reset(){clearLease();fallbackReadySince=lastFallbackFailure=quietUntil=0;event("Anlagenverbund beendet · Zentrale liest selbst");}
    synchronized boolean remoteOwns(){long now=SystemClock.elapsedRealtime();expire(now);return now<quietUntil||!peer.isEmpty()&&(!phase.equals("returning")||resumeAt==0||now<resumeAt);}
    synchronized void hostClosed(){if(!peer.isEmpty()&&!closed){closed=true;readyAt=Math.max(quietUntil,SystemClock.elapsedRealtime()+BLE_SETTLE);event("Zentrale hat freigegeben · warte auf BMS-Werte vom Fahrhandy");}}
    synchronized void hostSample(BmsPacket p){fallbackReadySince=0;hostAt=System.currentTimeMillis();hostDischarge=p.dischargeEnabled;if(returnAcknowledged()&&SystemClock.elapsedRealtime()>=resumeAt){clearLease();event("Roller wieder mit Zentrale verbunden");}}
    synchronized long reconnectRevision(){return reconnectRevision;}
    synchronized void reconnect(){reconnectRevision++;event(remoteOwns()?"Fahrhandy liest das BMS · dessen Verbindung bleibt erhalten":"Roller-BMS wird neu verbunden");}
    synchronized JSONObject snapshot()throws JSONException{
        expire(SystemClock.elapsedRealtime());long at=phase.equals("host")?hostAt:remoteAt,age=System.currentTimeMillis()-at;boolean fresh=at>0&&age>=0&&age<=10000;
        return new JSONObject().put("parkControl",supportsSwitch).put("parkBusy",switchBusy()).put("parkStatus",switchStatus).put("protocol",2).put("readerProtocol",3).put("retrying",phase.equals("returning")&&resumeAt>0).put("phase",phase).put("owner",phase.equals("host")?"Zentrale":name).put("status",message)
            .put("at",at).put("fresh",fresh).put("dischargeEnabled",fresh?(phase.equals("host")?hostDischarge:remoteDischarge):JSONObject.NULL).put("events",new JSONArray(events.toString()));
    }
    static JSONObject view(Context c)throws JSONException{JSONObject value=RollerStore.get(c).snapshot();return RideExchange.archive(c, value.put("handover",get(c).snapshot()));}
    synchronized JSONObject handle(String caller,String displayName,RollerReaders readers,String action,JSONObject data)throws Exception{
        long now=SystemClock.elapsedRealtime();expire(now);String mac=data.optString("mac","").toUpperCase(java.util.Locale.ROOT);
        if(!mac.equals(RollerStore.get(context).mac())||mac.isEmpty())return new JSONObject().put("protocol",2).put("available",false);
        if(!java.util.Arrays.asList("inspect","take","offer","released","cancel","leave").contains(action))throw new IllegalArgumentException("Unbekannte BMS-Übergabe.");
        String request=data.optString("token");if(!request.matches("[A-Za-z0-9-]{16,80}")||!caller.matches("[A-Za-z0-9_-]{16}"))throw new IllegalArgumentException("Ungültige BMS-Anfrage.");
        if (!readers.allows(caller)) {
            if (caller.equals(peer)) { expires = now; expire(now); }
            return new JSONObject().put("available", true).put("denied", true)
                    .put("message", "Dieses Gerät ist für das Roller-BMS im Anlagenverbund gesperrt.");
        }
        boolean priority=caller.equals(readers.priority()) && data.optBoolean("coordinated");
        boolean fallback = data.optBoolean("fallback") && !priority;
        long hostAge = System.currentTimeMillis() - hostAt;
        boolean hostFresh = hostAt > 0 && hostAge >= 0 && hostAge <= 10000;
        if ((fallback || data.optBoolean("coordinated")) && fallbackReadySince == 0) fallbackReadySince = now;
        boolean fallbackReady = !hostFresh && now - Math.max(fallbackReadySince, lastFallbackFailure) >= FALLBACK_DELAY;
        android.content.SharedPreferences state=context.getSharedPreferences("wattpit-roller-ownership",Context.MODE_PRIVATE);
        long epoch=data.optLong("epoch",0),previousEpoch=state.getLong("epoch."+caller,0);
        if(epoch<=0||epoch<previousEpoch)throw new IllegalArgumentException("Veraltete BMS-Übergabeanfrage verworfen.");
        long operation=data.optLong("operation",0),previousOperation=epoch>previousEpoch?0:operations.getOrDefault(caller,0L);
        if(operation<=0||operation<previousOperation)throw new IllegalArgumentException("Verspätete BMS-Übergabeanfrage verworfen.");
        if(operations.size()<20||operations.containsKey(caller))operations.put(caller,operation);
        boolean own=caller.equals(peer)&&request.equals(token);
        boolean driveRequested=action.equals("take")&&!fallback&&data.optBoolean("driveRequested");
        boolean automatic = data.optBoolean("coordinated") && !driveRequested;
        if(automatic && action.equals("take") && !own && (hostFresh && !priority || now < quietUntil ||
                !peer.isEmpty() || lastFallbackFailure>0 && now-lastFallbackFailure<FALLBACK_DELAY)){
            return new JSONObject().put("available",true).put("granted",false)
                    .put("hostFresh",hostFresh).put("retryHost",true).put("supportsFallback",true)
                    .put("message","BMS-Leser aktiv · Fahrhandy wartet");
        }
        if(driveRequested&&!own&&fallbackOwner&&fallbackCanYield){
            fallbackYield=true;
            event("Fahrhandy hat Vorrang · Aushilfe gibt das BMS frei");
            return new JSONObject().put("available",true).put("granted",false)
                    .put("message",message);
        }
        if(own&&fallbackYield){
            if(action.equals("released")||action.equals("leave")){
                endAssistance(now);
                event("Aushilfe hat freigegeben · Fahrhandy kann übernehmen");
                return new JSONObject().put("available",true).put("readerReleased",true).put("granted",false).put("message",message);
            }
            return new JSONObject().put("available",true).put("yieldToDriver",true).put("granted",false).put("message",message);
        }
        if(!own&&action.equals("released")&&data.optBoolean("releasedForDrive"))
            return new JSONObject().put("available",true).put("readerReleased",true).put("granted",false).put("message",message);
        if (action.equals("take") && fallback && (!own || returnAcknowledged())) {
            boolean centralRetryElapsed = returnAcknowledged() && now - resumeAt >= FALLBACK_DELAY;
            if (!fallbackReady || !peer.isEmpty() && !centralRetryElapsed) {
                return new JSONObject().put("available", true).put("granted", false)
                        .put("hostFresh", hostFresh).put("supportsFallback", true).put("fallbackReady", false)
                        .put("message", "Zentrale hat Vorrang · Aushilfe wartet");
            }
            if (centralRetryElapsed) { clearLease(); own = false; }
        }
        if(action.equals("take")){
            if(!peer.isEmpty()&&!own&&(!caller.equals(peer)||epoch<=previousEpoch))throw new IllegalArgumentException("Ein anderes Fahrhandy übernimmt bereits das BMS.");
            if(epoch>previousEpoch&&!state.edit().putLong("epoch."+caller,epoch).commit())throw new IllegalArgumentException("Übergabe konnte nicht gespeichert werden.");
            if (returnAcknowledged()) { clearLease(); own = false; }
            if(!own){coordinated=data.optBoolean("coordinated");name=displayName.length()>60?displayName.substring(0,60):displayName;fallbackOwner=fallback;fallbackCanYield=fallback&&data.optBoolean("supportsDrivePriority");peer=caller;token=request;leasedMac=mac;phase="releasing";closed=false;readyAt=resumeAt=0;lastSequence=-1;remoteAt=0;event("Fahrhandy fordert das Roller-BMS an");}
            if(own&&driveRequested)fallbackOwner=fallbackCanYield=false;
            if(now-lastPeer>7000||homeSince==0)homeSince=now;lastPeer=now;expires=now+(fallbackCanYield||priority?FALLBACK_LEASE:45000);
            if(!Repository.get(context).running)hostClosed();
            if(phase.equals("returning")){phase=closed?"s20":"releasing";resumeAt=0;event("Neuer Fahrwunsch · Fahrhandy übernimmt");}
        }
        own=caller.equals(peer)&&request.equals(token);
        if (own && (fallbackOwner || coordinated && !driveRequested) && closed && now - readyAt > 18000
                && (remoteAt == 0 || System.currentTimeMillis() - remoteAt > 12000)) {
            expires = now;
            expire(now);
            return new JSONObject().put("available", true).put("granted", false)
                    .put("retryHost", true).put("supportsFallback", true).put("message", "BMS-Empfang verloren · Zentrale versucht es erneut");
        }
        if(own&&(action.equals("take")||action.equals("offer"))){
            if(now-lastPeer>7000||homeSince==0)homeSince=now;lastPeer=now;expires=now+(fallbackCanYield||priority?FALLBACK_LEASE:45000);
            long seq=data.optLong("sequence",-1),age=data.optLong("age",Long.MAX_VALUE);
            if(seq>lastSequence&&age>=0&&age<=8000&&data.optString("frame").length()<=1400&&closed&&now>=readyAt){
                BmsPacket packet=null;try{packet=BmsPacket.decode(Base64.getDecoder().decode(data.optString("frame")));}catch(IllegalArgumentException ignored){}
                if(packet!=null){lastSequence=seq;remoteAt=System.currentTimeMillis()-age;remoteDischarge=packet.dischargeEnabled;
                    RollerStore.get(context).accept(packet,remoteAt,"Roller-BMS · " + name);
                    if(!phase.equals("returning")){phase="s20";event("Fahrhandy hat übernommen · aktuelle BMS-Werte empfangen");}
                }
            }
        }
        if(action.equals("offer")){
            if(!own)throw new IllegalArgumentException("Diese BMS-Verbindung gehört nicht zu diesem Fahrhandy.");
            if(!Repository.get(context).running)throw new IllegalArgumentException("Aufzeichnung der Zentrale pausiert · Fahrhandy bleibt zuständig.");
            long age=System.currentTimeMillis()-remoteAt;
            if(!data.optBoolean("tripEnded")||age<0||age>4000||remoteDischarge||homeSince==0||now-homeSince<6000)throw new IllegalArgumentException("Rückgabe wartet auf Fahrtende, bestätigte Sperre und eine stabile Verbindung.");
            phase="returning";event("BMS gesperrt · Rückgabe an die Zentrale wird abgestimmt");
        }
        if(action.equals("released")&&own&&phase.equals("returning")){
            if(resumeAt==0){expires=now+24000;resumeAt=now+1500;event("Fahrhandy hat freigegeben · Zentrale verbindet sich");}
        }
        if (own && (action.equals("leave") || action.equals("cancel") && remoteAt == 0)) { expires=now; expire(now); }
        JSONObject result=new JSONObject().put("protocol",2).put("available",true).put("phase",phase).put("priority",priority).put("reserved",own).put("granted",own&&closed&&now>=readyAt&&!phase.equals("returning"))
            .put("returnRequested",own&&phase.equals("returning")&&resumeAt==0).put("returnAcknowledged",own&&returnAcknowledged())
            .put("hostFresh",phase.equals("host")&&hostFresh)
            .put("owner",phase.equals("host")?"Zentrale":name).put("supportsFallback",true).put("fallbackReady",fallbackReady && peer.isEmpty()).put("message",message);
        return own&&action.equals("take")?relay(result,data,priority,now):result;
    }
}
