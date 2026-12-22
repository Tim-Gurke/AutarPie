package de.wattpit.app;

import android.app.*;
import android.content.*;
import android.graphics.Bitmap;
import android.view.WindowManager;
import android.widget.*;
import de.wattpit.app.core.LanWire;
import de.wattpit.app.core.PairingQr;
import java.io.IOException;
import java.util.List;
import org.json.JSONObject;

/** Independent of the plant-wide key, restart consent and backup/export settings. */
final class ScreenAccess {
    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("local-screen-access",Context.MODE_PRIVATE);
    }
    private static String slot(String group,String peer) { return group+"."+peer; }
    static String key(Context c,String group,String peer) {
        String id=slot(group,peer);
        if(System.currentTimeMillis()>prefs(c).getLong(id+".until",Long.MAX_VALUE))return "";
        return prefs(c).getString(id,"");
    }
    static synchronized boolean accept(Context c,String group,String peer,String secret) {
        String id=slot(group,peer);
        return !secret.isEmpty()&&secret.equals(key(c,group,peer))&&
            (!prefs(c).contains(id+".until")||prefs(c).edit().remove(id+".until").commit());
    }
    static synchronized void read(Context c,LanSync lan,String code)throws Exception {
        JSONObject data=new JSONObject(LanWire.decodeInvitation(code));
        if(!lan.viewer()||!"screen1".equals(data.getString("purpose"))||
            !lan.screenGroup().equals(data.getString("plant"))||!lan.screenPeer().equals(data.getString("viewer")))
            throw new IOException("Falsches Gerät");
        String secret=data.getString("secret");
        LanWire.key(secret);
        if(!prefs(c).edit().putString(slot(lan.screenGroup(),lan.screenPeer()),secret).commit())throw new IOException();
    }
    private static void info(Activity a,String msg){Toast.makeText(a,msg,Toast.LENGTH_LONG).show();}
    static void manage(Activity a,LanSync lan) {
        if(ScreenHost.active()){
            new AlertDialog.Builder(a).setTitle("Fernsteuerung aktiv").setMessage("Zum Ändern der Freigaben zuerst die Verbindung trennen.")
                .setPositiveButton("Sitzung beenden",(d,w)->ScreenHost.stop()).setNegativeButton("Zurück",null).show();
            return;
        }
        List<RollerReaders.Device> devices=lan.rollerReaders().devices();
        if(!lan.host()||devices.isEmpty()){info(a,"Zuerst ein Anzeigehandy im Anlagenverbund verbinden.");return;}
        String group=lan.screenGroup();
        String[] labels=new String[devices.size()];
        for(int i=0;i<devices.size();i++){
            RollerReaders.Device v=devices.get(i);
            labels[i]=v.name+" · "+v.id.substring(12)+(key(a,group,v.id).isEmpty()?" · gesperrt":" · freigegeben / QR offen");
        }
        new AlertDialog.Builder(a).setTitle("Fernsteuerung · Anzeige wählen").setItems(labels,(d,i)->{
            RollerReaders.Device v=devices.get(i);
            AlertDialog.Builder dialog=new AlertDialog.Builder(a).setTitle(v.name+" · "+v.id.substring(12))
                .setMessage("Dieses Handy darf im lokalen Verbund den gesamten Android-Bildschirm sehen und bedienen, einschließlich anderer Apps und Einstellungen. Nur für eigene Geräte. Benötigt Superuser und sichtbare Benachrichtigungen. Ein neuer QR-Code ersetzt die bisherige Freigabe.")
                .setNegativeButton("Abbrechen",null).setPositiveButton("QR-Code erstellen",(b,w)->{
                    Object plant=lan.identity();
                    new Thread(()->{
                        boolean ok=CentralRestart.authorized();
                        a.runOnUiThread(()->{
                            if(a.isFinishing()||a.isDestroyed()||plant!=lan.identity())return;
                            if(!ok){info(a,"Superuser-Freigabe fehlt.");return;}
                            show(a,lan,group,v.id);
                        });
                    },"Screen-consent").start();
                });
            if(!key(a,group,v.id).isEmpty())dialog.setNeutralButton("Entziehen",(b,w)->{
                String id=slot(group,v.id);
                boolean done=prefs(a).edit().remove(id).remove(id+".until").commit();
                ScreenHost.stop();
                info(a,done?"Freigabe entzogen":"Entzug konnte nicht gespeichert werden");
            });
            dialog.show();
        }).show();
    }
    private static void show(Activity a,LanSync lan,String group,String peer){
        try{
            if(!lan.host()||!lan.screenGroup().equals(group)||ScreenHost.active())return;
            String secret=LanWire.random(32),id=slot(group,peer);
            String code=LanWire.encodeInvitation(new JSONObject().put("purpose","screen1").put("plant",group)
                .put("viewer",peer).put("secret",secret).toString());
            ImageView image=new ImageView(a);
            image.setImageBitmap(Bitmap.createBitmap(PairingQr.pixels(code),PairingQr.SIZE,PairingQr.SIZE,Bitmap.Config.ARGB_8888));
            image.setAdjustViewBounds(true);
            if(!prefs(a).edit().putString(id,secret).putLong(id+".until",System.currentTimeMillis()+120000).commit())throw new IOException();
            AlertDialog qr=new AlertDialog.Builder(a).setTitle("Fernsteuerung · "+peer.substring(12))
                .setMessage("Binnen 2 Minuten am Anzeigehandy unter Einstellungen → Zentrale fernsteuern scannen und verbinden. Danach gilt die Freigabe bis zum Entzug.")
                .setView(image).setPositiveButton("Schließen",null).create();
            qr.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
            qr.show();
            image.postDelayed(new Runnable(){
                public void run(){
                    if(!qr.isShowing())return;
                    if(ScreenHost.active()||key(a,group,peer).isEmpty())qr.dismiss();
                    else image.postDelayed(this,500);
                }
            },500);
        }catch(Exception e){info(a,"Freigabe fehlgeschlagen.");}
    }
}
