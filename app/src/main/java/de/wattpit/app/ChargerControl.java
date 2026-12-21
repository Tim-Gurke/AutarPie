package de.wattpit.app;

import de.wattpit.app.core.EnergyProtocol;
import de.wattpit.app.core.EnergyProtocol.ChargerSample;
import de.wattpit.app.core.EnergyProtocol.Preset;
import org.json.*;
import java.util.UUID;

/** One instance per authenticated 608PD connection. Never persists or retries an action. */
final class ChargerControl {
    private ChargerSample sample;
    private Preset[] slots;
    private byte[] settings;
    private long sampledAt, sentAt;
    private String token=UUID.randomUUID().toString(), message="";
    private Request pending;
    private boolean accepted, matched;
    private int activeMv, requestedMa;

    static final class Request {
        final String op, token;
        final int mv, ma;
        final long at;
        Request(String value){
            if("start".equals(value)||"stop".equals(value)){
                op=value;token="";mv=ma=0;at=0;return;
            }
            if(value==null||value.length()>110||!value.matches(
                    "pd:(begin|change|save5|toneOn|toneOff|read):[a-f0-9-]{36}:[0-9]{1,14}:[0-9]{1,4}:[0-9]{1,5}"))
                throw new IllegalArgumentException("Unbekannter Laderauftrag.");
            String[] f=value.split(":");
            op=f[1];token=f[2];at=Long.parseLong(f[3]);mv=Integer.parseInt(f[4]);ma=Integer.parseInt(f[5]);
        }
        boolean charging(){return op.equals("begin")||op.equals("change");}
        boolean sound(){return op.equals("toneOn")||op.equals("toneOff");}
    }

    private static void require(boolean valid,String problem){
        if(!valid)throw new IllegalArgumentException(problem);
    }

    // Also called on the command thread for immediate feedback. Rechecked at the head of the BLE queue.
    synchronized byte[] packet(Request r,JSONObject config,long now){
        require(sample!=null&&now>=sampledAt&&now-sampledAt<10000&&config.optBoolean("enabled"),
                "Aktuelle Werte des gewählten Laders abwarten.");
        if(r.op.equals("stop")){
            require(sample.mode!=0||pending!=null&&pending.charging(),"Der Lader ist bereits im Ruhemodus.");
            return EnergyProtocol.chargerStop();
        }
        require(pending==null,"Die Antwort des Laders steht noch aus.");
        boolean idle=sample.mode==0;
        if(r.op.equals("start")){
            require("model".equals(config.optString("role")),"Wohnwagenladung erfordert das LiFe-Profil.");
            require(idle,"Lader ist bereits aktiv.");
            return EnergyProtocol.chargerStart(3,4210,500);
        }
        require(token.equals(r.token)&&r.at<=sampledAt&&now-r.at<10000,
                "Der Laderzustand hat sich geändert. Bitte neu auswählen.");
        require(!config.optBoolean("pairingPending")&&config.optBoolean("confirmed",true),
                "Zuerst die Kopplung bestätigen.");
        if(r.op.equals("read"))return EnergyProtocol.readPresets();
        if(r.sound()){
            require(idle,"Ton nur im Ruhemodus ändern.");
            return EnergyProtocol.tone(settings,r.op.equals("toneOn"));
        }
        require("house-source".equals(config.optString("role")),"Bitte den Ladeweg zum Wohnwagenakku auswählen.");
        if(r.op.equals("save5")){
            require(idle&&slots!=null,"Zuerst im Ruhemodus die Speicherplätze abrufen.");
            return EnergyProtocol.life4(true,r.mv,r.ma);
        }
        require(sample.inputVoltage>=5&&sample.inputVoltage<=30&&sample.voltage>=10&&sample.voltage<=14.6
                &&(sample.cells==0||sample.cells==4),"Eingang, Akkuanschluss und Zellenzahl prüfen.");
        if(r.op.equals("begin")){
            require(idle&&sample.voltage<r.mv*4/1000.0,"Lader aktiv oder Zielspannung bereits erreicht.");
        }else{
            require(r.op.equals("change")&&sample.mode==1&&sample.chemistry==3&&activeMv!=0&&activeMv==r.mv,
                    "Stromänderung nur in der hier bestätigten LiFe-Ladung möglich.");
        }
        return EnergyProtocol.life4(false,r.mv,r.ma);
    }

    synchronized void sent(Request r,long now){
        token=UUID.randomUUID().toString();
        pending=r;sentAt=now;accepted=false;matched=false;
        message="Auftrag gesendet · warte auf den Lader";
        if(r.op.equals("read")){slots=null;settings=null;}
    }
    private void finish(String text){
        message=text;pending=null;token=UUID.randomUUID().toString();
    }
    synchronized void expire(long now){
        if(pending!=null&&(now<sentAt||now-sentAt>=8000)){
            if(pending.charging()){activeMv=0;requestedMa=0;}
            finish("Keine eindeutige Bestätigung vom Lader. Livewerte prüfen.");
        }
    }

    // Only the correlated acknowledgement and a separate readback can complete a write.
    synchronized byte[] response(byte[] b,long now){
        expire(now);
        Preset[] list=EnergyProtocol.presets(b);
        if(list!=null)slots=list;
        boolean prefs=EnergyProtocol.preferences(b);
        if(prefs)settings=b.clone();
        Request r=pending;
        if(r==null)return null;
        if(r.op.equals("read")){
            if(slots!=null&&settings!=null)finish("Speicherplätze und Ton gelesen.");
            return null;
        }
        boolean save=r.op.equals("save5");
        int reply=r.sound()?0x9d:r.op.equals("stop")?0xe7:0xeb;
        if(EnergyProtocol.reply(b,reply,3)){
            if(b[2]!=0){finish("Lader hat den Auftrag abgelehnt ("+(b[2]&255)+").");return null;}
            accepted=true;
            message="Lader hat geantwortet · Rückmeldung ausstehend";
            if(r.sound())return EnergyProtocol.readPreferences();
            if(save&&!matched)return EnergyProtocol.readPresets();
        }
        if(save&&list!=null)matched=slots[4].matchesLife(r.mv,r.ma);
        if(accepted&&save&&matched)finish("Profil 5 vom Lader zurückgelesen.");
        if(accepted&&r.sound()&&prefs&&((settings[2]==1)==r.op.equals("toneOn")))
            finish("Ton vom Lader bestätigt.");
        return null;
    }
    synchronized void observe(ChargerSample s,long now){
        expire(now);
        boolean reset=sample!=null&&s.mode==1&&sample.mode==1&&
                (s.elapsed+2<sample.elapsed||s.capacity<sample.capacity||s.chemistry!=sample.chemistry);
        if(sample==null||s.mode!=sample.mode||reset)token=UUID.randomUUID().toString();
        sample=s;sampledAt=now;
        if(s.mode!=1||s.chemistry!=3||reset){
            if(activeMv!=0&&pending==null)message="";
            activeMv=requestedMa=0;
        }
        if(pending==null)return;
        if(pending.op.equals("change")&&(reset||s.mode!=1||s.chemistry!=3)){
            finish("Ladevorgang hat gewechselt. Stromänderung unbestätigt.");return;
        }
        if(pending.op.equals("stop")&&s.mode==0&&s.current==0){
            finish("Ruhemodus vom Lader bestätigt.");return;
        }
        if(pending.op.equals("start")&&s.mode==1){finish("Ladebetrieb gemeldet.");return;}
        if(!accepted||!pending.charging()||s.mode!=1||s.chemistry!=3)return;
        if(s.cells!=0&&s.cells!=4){finish("Abweichende Zellenzahl. Lader prüfen.");return;}
        activeMv=pending.mv;requestedMa=pending.ma;
        finish("LiFe-Ladebetrieb gemeldet. Sollstrom und Messwert getrennt prüfen.");
    }
    synchronized JSONObject state() throws JSONException {
        JSONObject out=new JSONObject().put("token",token).put("message",message)
                .put("pending",pending!=null).put("mv",activeMv).put("ma",requestedMa);
        if(settings!=null)out.put("tone",settings[2]==1);
        if(slots!=null){
            JSONArray list=new JSONArray();
            for(Preset p:slots)list.put(new JSONObject().put("kind",p.kind).put("chemistry",p.chemistry)
                    .put("cells",p.cells).put("mv",p.mv).put("ma",p.ma));
            out.put("slots",list);
        }
        return out;
    }
}
