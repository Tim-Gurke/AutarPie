package de.wattpit.app;

import android.app.*;
import android.content.Intent;
import android.graphics.*;
import android.media.*;
import android.os.*;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.net.Socket;
import java.nio.ByteBuffer;
import java.util.Base64;
import java.util.concurrent.*;
import org.json.*;

/** Native viewer. No video, QR secret or touch events cross the WebView bridge. */
public final class ScreenActivity extends Activity {
    private LanSync lan;
    private TextView status;
    private Button start,scan;
    private FrameLayout area;
    private TextureView picture;
    private LinearLayout keys;
    private volatile Connection current;
    private volatile int width,height;
    private Button button(LinearLayout row,String label,Runnable action){
        Button b=new Button(this);
        b.setAllCaps(false);b.setText(label);b.setTextSize(13);b.setMinWidth(0);b.setMinimumWidth(0);
        b.setPadding(2,0,2,0);b.setOnClickListener(v->action.run());
        row.addView(b,new LinearLayout.LayoutParams(0,-2,1));
        return b;
    }
    private LinearLayout row(LinearLayout column){
        LinearLayout row=new LinearLayout(this);column.addView(row,new LinearLayout.LayoutParams(-1,-2));return row;
    }
    @Override protected void onCreate(Bundle state){
        super.onCreate(state);lan=LanSync.get(this);
        if(!lan.viewer()){finish();return;}
        getWindow().getDecorView().setOnApplyWindowInsetsListener((view,insets)->{
            view.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());return insets.consumeSystemWindowInsets();
        });
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE|WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(0xff091627);
        status=new TextView(this);status.setPadding(28,20,28,16);status.setTextSize(16);status.setTextColor(Color.WHITE);
        root.addView(status);
        LinearLayout actions=row(root);
        start=button(actions,"Verbinden",this::connect);
        scan=button(actions,"QR scannen",()->{try{LanQr.scan(this);}catch(Exception e){status.setText("Kamera nicht verfügbar.");}});
        button(actions,"Schließen",this::finish);
        area=new FrameLayout(this);root.addView(area,new LinearLayout.LayoutParams(-1,0,1));
        picture=new TextureView(this);area.addView(picture,new FrameLayout.LayoutParams(-1,-1,Gravity.CENTER));
        area.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob)->fit());
        picture.setOnTouchListener((v,e)->touch(e));
        keys=row(root);
        button(keys,"Zurück",()->key(4));button(keys,"Home",()->key(3));button(keys,"Apps",()->key(187));
        button(keys,"Text",this::text);button(keys,"⌫",()->key(67));button(keys,"↵",()->key(66));
        setContentView(root);reset("");
    }
    private String secret(){return ScreenAccess.key(this,lan.screenGroup(),lan.screenPeer());}
    private void reset(String msg){
        boolean ready=!secret().isEmpty();
        start.setEnabled(ready);scan.setVisibility(View.VISIBLE);keys.setVisibility(View.GONE);
        picture.setAlpha(0f);width=height=0;
        status.setText(msg+"\nFernsteuerung · Anzeige "+lan.screenPeer().substring(12)+"\n"+
            (ready?"Verbinden teilt Bildschirm und Bedienung für maximal 15 Minuten. Bei entzogener Freigabe den neuen QR-Code scannen.":
            "Am Zentralhandy unter Anlagenverbund → Fernsteuerung freigeben diese Anzeige wählen. Dann hier den QR-Code scannen."));
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        try{
            JSONObject qr=LanQr.result(request,result,data);
            if(qr!=null&&qr.has("code")){
                ScreenAccess.read(this,lan,qr.getString("code"));reset("Code gespeichert. Jetzt verbinden.");
            }else if(qr!=null)reset(qr.optString("error","Scan abgebrochen."));
        }catch(Exception e){reset("Code passt nicht zu dieser Anzeige und Zentrale.");}
    }
    private void fit(){
        if(width<=0||height<=0||area.getWidth()==0||area.getHeight()==0)return;
        float ratio=Math.min((float)area.getWidth()/width,(float)area.getHeight()/height);
        picture.setLayoutParams(new FrameLayout.LayoutParams(Math.round(width*ratio),Math.round(height*ratio),Gravity.CENTER));
    }
    private boolean touch(MotionEvent e){
        if(current==null||width==0)return false;
        int action=e.getActionMasked();
        if(action>3)return true;
        int x=Math.max(0,Math.min(width-1,(int)(e.getX()*width/picture.getWidth())));
        int y=Math.max(0,Math.min(height-1,(int)(e.getY()*height/picture.getHeight())));
        send(new JSONArray().put("touch").put(action).put(x).put(y));
        if(action==MotionEvent.ACTION_UP)picture.performClick();
        return true;
    }
    private void key(int code){send(new JSONArray().put("key").put(code));}
    private void text(){
        EditText field=new EditText(this);
        field.setFilters(new android.text.InputFilter[]{new android.text.InputFilter.LengthFilter(70)});
        new AlertDialog.Builder(this).setTitle("Text ins aktive Feld senden").setView(field)
            .setPositiveButton("Senden",(d,w)->send(new JSONArray().put("text").put(field.getText().toString())))
            .setNegativeButton("Abbrechen",null).show();
    }
    private void send(JSONArray event){
        Connection c=current;if(c!=null&&!c.events.offer(event.toString()))c.stop();
    }
    private void connect(){
        if(current!=null||!picture.isAvailable()||!lan.viewer())return;
        start.setEnabled(false);scan.setVisibility(View.GONE);
        status.setText("Zentrale wird verbunden …");
        current=new Connection(new Surface(picture.getSurfaceTexture()));
        new Thread(current,"Screen-viewer").start();
    }
    @Override protected void onPause(){
        if(current!=null)current.stop();
        super.onPause();
    }
    private final class Connection implements Runnable {
        final Surface surface;
        final Object plant=lan.identity();
        final String grant=secret();
        final ArrayBlockingQueue<String> events=new ArrayBlockingQueue<>(128);
        volatile boolean done;
        volatile Socket socket;
        String reason="Verbindung beendet. Zentralenstatus und Version in den Einstellungen prüfen.";
        Connection(Surface surface){this.surface=surface;}
        void stop(){
            done=true;
            try{if(socket!=null)socket.close();}catch(Exception ignored){}
        }
        @Override public void run(){
            try{lan.screen(this::stream);}
            catch(Exception e){if(width==0&&!done&&reason.startsWith("Verbindung beendet"))reason="Keine Verbindung. WLAN, QR-Freigabe und Superuser am Zentralhandy prüfen.";}
            finally{
                stop();surface.release();
                runOnUiThread(()->{if(current==this){current=null;reset(reason);}});
            }
        }
        void stream(Socket s,String nonce)throws Exception{
            socket=s;
            if(done||plant!=lan.identity())return;
            ScreenWire auth=new ScreenWire(s,grant,true);
            String challenge=auth.get();
            if(!challenge.startsWith(nonce+"."))throw new IOException();
            auth.put(challenge.substring(nonce.length()+1));
            String reply=auth.get();
            if(!reply.startsWith("ok.")){reason=reply;return;}
            ScreenWire wire=new ScreenWire(s,reply.substring(3),true);
            s.setSoTimeout(18000);
            String size=wire.get();
            if(size.startsWith("!")){reason=size.substring(1);return;}
            String[] dimensions=size.split("x");
            int w=Integer.parseInt(dimensions[0]),h=Integer.parseInt(dimensions[1]);
            if(w<1||h<1||w>960||h>960)throw new IOException();
            new Thread(()->{
                try{
                    while(!done&&lan.identity()==plant){
                        String next=events.poll(1,TimeUnit.SECONDS);
                        if(!done)wire.put(next==null?"ping":next);
                    }
                }catch(Exception ignored){}finally{stop();}
            },"Screen-events").start();
            MediaCodec codec=MediaCodec.createDecoderByType("video/avc");
            HandlerThread output=new HandlerThread("Screen-decoder");output.start();
            BlockingQueue<Integer> slots=new LinkedBlockingQueue<>();
            try{
                codec.setCallback(new MediaCodec.Callback(){
                    @Override public void onInputBufferAvailable(MediaCodec c,int index){slots.offer(index);}
                    @Override public void onOutputBufferAvailable(MediaCodec c,int index,MediaCodec.BufferInfo info){
                        if(!done)c.releaseOutputBuffer(index,true);
                    }
                    @Override public void onError(MediaCodec c,MediaCodec.CodecException e){stop();}
                    @Override public void onOutputFormatChanged(MediaCodec c,MediaFormat f){
                        int fw=f.getInteger(MediaFormat.KEY_WIDTH),fh=f.getInteger(MediaFormat.KEY_HEIGHT);
                        runOnUiThread(()->{
                            if(current!=Connection.this||done)return;
                            width=fw;height=fh;fit();picture.setAlpha(1f);keys.setVisibility(View.VISIBLE);
                            status.setText("Zentrale · Fernsteuerung aktiv");
                        });
                    }
                },new Handler(output.getLooper()));
                MediaFormat format=MediaFormat.createVideoFormat("video/avc",w,h);
                format.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE,1048576);
                codec.configure(format,surface,null,0);codec.start();
                while(!done){
                    String frame=wire.get();
                    if(frame.startsWith("!")){reason=frame.substring(1);break;}
                    byte[] data=Base64.getDecoder().decode(frame.substring(1));
                    Integer slot=slots.poll(3,TimeUnit.SECONDS);
                    if(slot==null)throw new IOException();
                    ByteBuffer buf=codec.getInputBuffer(slot);buf.clear();buf.put(data);
                    codec.queueInputBuffer(slot,0,data.length,System.nanoTime()/1000,frame.charAt(0)=='C'?MediaCodec.BUFFER_FLAG_CODEC_CONFIG:0);
                }
            }finally{stop();codec.release();output.quitSafely();}
        }
    }
}
