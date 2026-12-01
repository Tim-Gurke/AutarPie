package de.wattpit.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.Context;
import android.content.pm.PackageManager;
import android.location.*;
import android.os.*;
import org.json.JSONObject;

/** One fresh fix per explicit request, only on an opted-in foreground display. */
final class ViewerLocation implements LocationListener {
    private final Context context;
    private final LanSync lan;
    private final LocationManager manager;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final Runnable timeout=this::stop;
    private String seen="",pending="";
    private Object owner;
    private long startedNanos,expires;

    ViewerLocation(Context context,LanSync lan){
        this.context=context;
        this.lan=lan;
        manager=context.getSystemService(LocationManager.class);
    }
    boolean permitted(){
        return context.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED
            ||context.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED;
    }
    @SuppressLint("MissingPermission") void receive(JSONObject request){
        if(request==null||manager==null||!lan.shareViewerLocation()||!permitted())return;
        String id=request.optString("id");
        long now=System.currentTimeMillis(),until=request.optLong("until");
        if(!id.matches("[A-Za-z0-9_-]{22}")||id.equals(seen)||until<=now||until-now>90000)return;
        stop();
        seen=pending=id;expires=until;owner=lan.identity();startedNanos=SystemClock.elapsedRealtimeNanos();
        boolean running=false;
        for(String provider:new String[]{LocationManager.GPS_PROVIDER,LocationManager.NETWORK_PROVIDER}){
            try{
                if(manager.isProviderEnabled(provider)){
                    manager.requestLocationUpdates(provider,0,0,this,Looper.getMainLooper());running=true;
                }
            }catch(SecurityException|IllegalArgumentException unavailable){/* The other provider may still be available. */}
        }
        if(running)handler.postDelayed(timeout,Math.min(25000,until-now));else stop();
    }
    @Override public void onLocationChanged(Location location){
        long now=System.currentTimeMillis();
        if(pending.isEmpty()||now>expires||owner!=lan.identity()||!lan.shareViewerLocation()
            ||location.getElapsedRealtimeNanos()<startedNanos||!SupplyLocationRecorder.usable(location))return;
        try{
            JSONObject fix=new JSONObject().put("id",pending).put("at",now).put("accuracy",location.getAccuracy())
                .put("latitude",location.getLatitude()).put("longitude",location.getLongitude());
            lan.sendViewerLocation(owner,fix);
        }catch(Exception invalid){/* A bad fix cannot replace a confirmed weather site. */}
        stop();
    }
    @SuppressLint("MissingPermission") void stop(){
        handler.removeCallbacks(timeout);pending="";owner=null;
        if(manager!=null)try{manager.removeUpdates(this);}catch(SecurityException ignored){}
    }
    @Override public void onStatusChanged(String provider,int status,Bundle extras){}
    @Override public void onProviderEnabled(String provider){}
    @Override public void onProviderDisabled(String provider){}
}
