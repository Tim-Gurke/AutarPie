package de.wattpit.app;

import android.app.*;
import android.annotation.SuppressLint;
import android.content.*;
import android.net.LocalServerSocket;
import android.net.LocalSocket;
import android.os.SystemClock;
import de.wattpit.app.core.LanWire;
import java.io.*;
import java.net.Socket;
import java.security.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;

/** Only for explicitly authorised local viewers. No network daemon or shell interface. */
final class ScreenHost {
    private static final String CHANNEL="screen-access";
    private static final int NOTICE=236;
    private static volatile ScreenHost current;
    private final Socket socket;
    private volatile long lastInput=SystemClock.elapsedRealtime();
    private volatile boolean closed;
    private volatile LocalSocket video,controls;
    private volatile LocalServerSocket listener;
    private volatile Process process;
    private ScreenHost(Socket socket){this.socket=socket;}
    static boolean active(){return current!=null;}
    static void stop(){ScreenHost host=current;if(host!=null)host.close();}
    private void close(){
        closed=true;
        try{socket.close();}catch(Exception ignored){}
        try{if(listener!=null){try{android.system.Os.shutdown(listener.getFileDescriptor(),android.system.OsConstants.SHUT_RDWR);}catch(Exception ignored){}listener.close();}}catch(Exception ignored){}
        try{if(video!=null)video.close();}catch(Exception ignored){}
        try{if(controls!=null)controls.close();}catch(Exception ignored){}
        if(process!=null)process.destroy();
    }
    @SuppressLint("MissingPermission") // Notification permission is checked via areNotificationsEnabled() before starting.
    static void serve(Context c,LanSync lan,Socket s,JSONObject req)throws Exception{
        String peer=req.getString("peer"),group=req.getString("group");
        if(!peer.matches("[A-Za-z0-9_-]{16}"))return;
        String secret=ScreenAccess.key(c,group,peer);
        if(secret.isEmpty())return;
        ScreenWire auth=new ScreenWire(s,secret,false);
        String challenge=LanWire.random(32);
        auth.put(req.getString("nonce")+"."+challenge);
        if(!challenge.equals(auth.get())||!lan.host()||!group.equals(lan.screenGroup()))return;
        ScreenHost session=new ScreenHost(s);
        synchronized(ScreenHost.class){
            if(current!=null){auth.put("Schon eine Fernsteuerung aktiv.");return;}
            if(!ScreenAccess.accept(c,group,peer,secret))return;
            current=session;
        }
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        ScheduledExecutorService watchdog=Executors.newSingleThreadScheduledExecutor();
        try{
            KeyguardManager km=c.getSystemService(KeyguardManager.class);
            if(km==null||km.isDeviceLocked()){auth.put("Zentrale vor Ort entsperren.");return;}
            nm.createNotificationChannel(new NotificationChannel(CHANNEL,"Fernsteuerung",NotificationManager.IMPORTANCE_DEFAULT));
            if((android.os.Build.VERSION.SDK_INT>=33&&c.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED)||!nm.areNotificationsEnabled()||nm.getNotificationChannel(CHANNEL).getImportance()==NotificationManager.IMPORTANCE_NONE){
                auth.put("Benachrichtigungen für Fernsteuerung am Zentralhandy einschalten.");return;
            }
            PendingIntent stop=PendingIntent.getService(c,NOTICE,new Intent(c,LanService.class).setAction("endScreen"),PendingIntent.FLAG_IMMUTABLE);
            nm.notify(NOTICE,new Notification.Builder(c,CHANNEL).setSmallIcon(R.drawable.ic_bolt)
                .setContentTitle("Fernsteuerung aktiv · "+peer.substring(12)).setContentText("Bildschirm und Bedienung geteilt · Zum Beenden antippen")
                .setOngoing(true).setContentIntent(stop).addAction(new Notification.Action.Builder((android.graphics.drawable.Icon)null,"Beenden",stop).build()).build());
            long start=SystemClock.elapsedRealtime();
            watchdog.scheduleAtFixedRate(()->{
                long now=SystemClock.elapsedRealtime();
                if(now-start>=900000||now-session.lastInput>15000||km.isDeviceLocked()||!lan.host()||
                    !group.equals(lan.screenGroup())||!secret.equals(ScreenAccess.key(c,group,peer))||!nm.areNotificationsEnabled()||nm.getNotificationChannel(CHANNEL).getImportance()==NotificationManager.IMPORTANCE_NONE)session.close();
            },1,1,TimeUnit.SECONDS);
            String key=LanWire.random(32);
            auth.put("ok."+key);
            ScreenWire stream=new ScreenWire(s,key,false);
            try{session.start(c,stream);}
            catch(Exception e){if(!session.closed)stream.put("!Übertragung beendet. Superuser und Bildschirm der Zentrale prüfen.");}
        }finally{
            session.close();watchdog.shutdownNow();
            try{nm.cancel(NOTICE);}finally{current=null;}
        }
    }
    private static File server(Context c)throws Exception {
        File jar=File.createTempFile("mirror",".jar",c.getCodeCacheDir());
        if(!jar.getAbsolutePath().matches("/[a-zA-Z0-9/._-]+"))throw new IOException();
        MessageDigest hash=MessageDigest.getInstance("SHA-256");
        try(InputStream in=c.getAssets().open("scrcpy-server-v3.3.4.bin");OutputStream out=new FileOutputStream(jar)){
            if(!jar.setReadOnly())throw new IOException();
            byte[] buf=new byte[16384];
            int n;while((n=in.read(buf))!=-1){hash.update(buf,0,n);out.write(buf,0,n);}
        }
        if(!new java.math.BigInteger(1,hash.digest()).toString(16).equals("8588238c9a5a00aa542906b6ec7e6d5541d9ffb9b5d0f6e1bc0e365e2303079e"))throw new IOException();
        return jar;
    }
    private LocalSocket accept()throws IOException {
        LocalSocket connection=listener.accept();
        if(closed||connection.getPeerCredentials().getUid()!=0){connection.close();throw new IOException();}
        return connection;
    }
    private void start(Context c,ScreenWire stream)throws Exception {
        File jar=server(c);
        try{
            String id=String.format(Locale.ROOT,"%08x",new SecureRandom().nextInt(Integer.MAX_VALUE));
            listener=new LocalServerSocket("scrcpy_"+id);
            if(closed) return;
            process=new ProcessBuilder("su","-c","CLASSPATH="+jar.getAbsolutePath()+
                " /system/bin/app_process / com.genymobile.scrcpy.Server 3.3.4 scid="+id+
                " audio=false max_size=960 video_bit_rate=1500000 max_fps=15 clipboard_autosync=false cleanup=false send_device_meta=false send_dummy_byte=false")
                .redirectErrorStream(true).start();
            new Thread(()->{
                try(InputStream log=process.getInputStream()){byte[] sink=new byte[1024];while(log.read(sink)!=-1){ /* discard */ }}
                catch(Exception ignored){}finally{close();}
            },"Screen-server").start();
            video=accept();controls=accept();listener.close();
            DataInputStream frames=new DataInputStream(new BufferedInputStream(video.getInputStream()));
            if(frames.readInt()!=0x68323634)throw new IOException();
            int w=frames.readInt(),h=frames.readInt();
            if(w<=0||h<=0||w>960||h>960)throw new IOException();
            stream.put(w+"x"+h);
            lastInput=SystemClock.elapsedRealtime();
            new Thread(()->{
                try(DataOutputStream out=new DataOutputStream(new BufferedOutputStream(controls.getOutputStream()))){
                    while(!closed){
                        String event=stream.get();
                        if(closed)break;
                        if(!"ping".equals(event))ScreenWire.input(event,out,w,h);
                        lastInput=SystemClock.elapsedRealtime();
                    }
                }catch(Exception ignored){}finally{close();}
            },"Screen-input").start();
            boolean configured=false;
            while(!closed){
                long flags=frames.readLong();int n=frames.readInt();
                if(n<1||n>1048576)throw new IOException();
                byte[] packet=new byte[n];frames.readFully(packet);
                if(flags<0&&configured){
                    stream.put("!Bildschirmformat geändert. Bitte neu verbinden.");
                    return;
                }
                if(flags<0)configured=true;
                stream.put((flags<0?"C":"V")+Base64.getEncoder().encodeToString(packet));
            }
        }finally{if(!jar.delete())jar.deleteOnExit();}
    }
}
