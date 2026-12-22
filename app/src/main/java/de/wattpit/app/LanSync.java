package de.wattpit.app;

import android.content.*;
import android.database.sqlite.SQLiteDatabase;
import android.net.ConnectivityManager;
import android.net.LinkProperties;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.RouteInfo;
import android.net.nsd.*;
import android.os.*;
import de.wattpit.app.core.LanWire;
import de.wattpit.app.core.ArchiveRun;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Consumer;

/** Local plant data and explicitly scoped, acknowledged app controls. Never merges databases. */
final class LanSync {
    private static LanSync instance;
    static synchronized LanSync get(Context context){if(instance==null)instance=new LanSync(context.getApplicationContext());return instance;}
    static final String READ_ONLY="Bitte diese Einstellung am Hauptgerät ändern.";
    private static final String TYPE="_wattpit._tcp.";
    private final Context context;
    private final SharedPreferences prefs;
    private final Repository repository;
    private final NsdManager nsd;
    private final ScheduledExecutorService client=Executors.newSingleThreadScheduledExecutor();
    private final AtomicBoolean refreshing=new AtomicBoolean();
    private final AtomicBoolean refreshQueued=new AtomicBoolean();
    private final Map<String,JSONObject> peers=new ConcurrentHashMap<>();
    private final LinkedHashMap<String,Boolean> requests=new LinkedHashMap<>();
    private volatile JSONObject config,remote=new JSONObject();
    private volatile long receivedAt,receivedElapsed,lastPlanRequest,lastCacheElapsed;
    private volatile long analysisAt;
    private volatile boolean analysisPending;
    private volatile long rollerDiscoveryUntil;
    private JSONObject locationRequest,locationReply;
    private Object locationOwner;
    private volatile String error="",resolvedHost="";
    private volatile int resolvedPort;
    private volatile boolean visible,hosting,backgroundViewer;
    private ScheduledFuture<?> refreshTask,rollerDiscoveryTask;
    private long refreshEpoch;
    private volatile Consumer<JSONObject> listener;
    private ServerSocket server;
    private ExecutorService acceptor;
    private ThreadPoolExecutor connections;
    private ThreadPoolExecutor analysisConnections,screenConnections;
    private NsdManager.RegistrationListener registration;
    private Set<String> registrationAddresses=Collections.emptySet();
    private NsdManager.DiscoveryListener discovery;
    private final AtomicBoolean resolving=new AtomicBoolean();
    private long discoveryAttemptElapsed;
    private SolarPlanning planning;
    private ViewerAnalysis analysis;
    private Object analysisIdentity;
    private final File cache;
    private String controlFingerprint="";
    private long controlRevision;

    private LanSync(Context context){
        this.context=context;repository=Repository.get(context);prefs=context.getSharedPreferences("wattpit-lan",Context.MODE_PRIVATE);nsd=context.getSystemService(NsdManager.class);
        try{config=new JSONObject(prefs.getString("config","{}"));}catch(Exception e){config=new JSONObject();}
        if(!prefs.contains("deviceId"))prefs.edit().putString("deviceId",LanWire.random(12)).apply();
        cache=new File(context.getFilesDir(),"lan-display.json");
        controlRevision=prefs.getLong("controlRevision",0);
        if(viewer()&&cache.length()<=LanWire.MAX_RESPONSE)try(InputStream in=new FileInputStream(cache)){ByteArrayOutputStream bytes=new ByteArrayOutputStream();byte[] block=new byte[8192];int n;while((n=in.read(block))!=-1){if(bytes.size()+n>LanWire.MAX_RESPONSE)throw new IOException();bytes.write(block,0,n);}JSONObject saved=new JSONObject(bytes.toString("UTF-8"));if(config.optString("id").equals(saved.optString("id"))){remote=saved.getJSONObject("bundle");receivedAt=saved.optLong("at");}}catch(Exception ignored){}
    }
    boolean viewer(){return "viewer".equals(config.optString("role"));}
    boolean host(){return "host".equals(config.optString("role"));}
    void hostFailed(){error="Anlagenverbund konnte nicht gestartet werden. App erneut öffnen und WLAN prüfen.";}
    synchronized void foreground(Consumer<JSONObject> callback){visible=true;listener=callback;updateRefreshLoop();if(viewer())discover();}
    synchronized void background(){visible=false;listener=null;updateRefreshLoop();if(viewer()&&!backgroundViewer&&SystemClock.elapsedRealtime()>=rollerDiscoveryUntil)stopDiscovery();}
    synchronized void backgroundViewer(boolean enabled){
        enabled=enabled&&viewer()&&backgroundPresenceEnabled();if(backgroundViewer==enabled)return;
        backgroundViewer=enabled;updateRefreshLoop();if(enabled)discover();else if(!visible&&SystemClock.elapsedRealtime()>=rollerDiscoveryUntil)stopDiscovery();
    }
    boolean backgroundPresenceEnabled(){return prefs.getBoolean("backgroundPresence",false);}
    synchronized void backgroundPresence(boolean enabled)throws IOException{
        if(!viewer())throw new IllegalStateException("Diese Einstellung gehört zur Anzeige.");
        if(!prefs.edit().putBoolean("backgroundPresence",enabled).commit())throw new IOException("Die Einstellung konnte nicht gespeichert werden.");
        if(!enabled)backgroundViewer(false);
    }
    private boolean refreshAllowed(){return viewer()&&(visible||backgroundViewer&&backgroundPresenceEnabled());}
    private synchronized void updateRefreshLoop(){
        long epoch=++refreshEpoch;
        if(refreshTask!=null){refreshTask.cancel(false);refreshTask=null;}
        if(refreshAllowed())refreshTask=client.scheduleWithFixedDelay(()->refresh(epoch),visible?0:60,visible?3:60,TimeUnit.SECONDS);
    }
    private void save(JSONObject next)throws Exception{
        if(!prefs.edit().putString("config",next.toString()).putBoolean("joinedNotice","viewer".equals(next.optString("role"))).commit())throw new IOException();config=next;
    }
    synchronized void applyDeviceRole(String role)throws Exception{
        if((role.equals("central")&&host())||(role.equals("viewer")&&viewer())||(role.equals("direct")&&!host()&&!viewer()))return;
        String current=host()?"host":viewer()?"viewer":"";
        if(!current.isEmpty()&&!prefs.edit().putString("role-"+current,config.toString()).commit())throw new IOException("Kopplung konnte nicht gesichert werden.");
        leave();repository.prefs.edit().putBoolean("recording",false).commit();
        String wanted=role.equals("central")?"host":role.equals("viewer")?"viewer":"";
        if(!wanted.isEmpty()){
            JSONObject saved=new JSONObject(prefs.getString("role-"+wanted,"{}"));
            if(saved.optString("role").equals(wanted))save(saved);
            else if(wanted.equals("host"))create("AutarPie");
        }
        updateRefreshLoop();
    }
    synchronized boolean consumeJoined(){return viewer()&&prefs.getBoolean("joinedNotice",false)&&prefs.edit().putBoolean("joinedNotice",false).commit();}
    synchronized void create(String name)throws Exception{
        name=name.trim();if(name.isEmpty()||name.length()>60)throw new IllegalArgumentException("Bitte einen Namen mit 1 bis 60 Zeichen eingeben.");
        if(viewer()||hosting)throw new IllegalArgumentException("Bitte den bestehenden Anlagenverbund zuerst verlassen.");
        save(new JSONObject().put("role","host").put("name",name).put("id",LanWire.random(16)).put("key",LanWire.random(32)));
        error="";
    }
    private static JSONObject invitation(String text)throws Exception{
        try{
        JSONObject input=new JSONObject(LanWire.decodeInvitation(text));
        if(!input.optString("id").matches("[A-Za-z0-9_-]{22}")||input.optString("name").isEmpty()||input.optString("name").length()>60)throw new IllegalArgumentException("Ungültiger Verbindungscode.");
        try{LanWire.key(input.getString("key"));}catch(IllegalArgumentException e){throw new IllegalArgumentException(LanWire.INVALID_INVITATION);}int port=input.getInt("port");if(port<1024||port>65535)throw new IllegalArgumentException("Ungültige Hauptgerät-Adresse.");
        JSONArray addresses=input.getJSONArray("addresses");if(addresses.length()==0||addresses.length()>8)throw new IllegalArgumentException("Keine lokale Hauptgerät-Adresse im Code.");
        for(int i=0;i<addresses.length();i++)if(!LanWire.localAddress(addresses.getString(i)))throw new IllegalArgumentException("Nur lokale WLAN-Adressen sind erlaubt.");
        // Whitelist fields: invitations can never supply a command, path or external URL.
        return new JSONObject().put("role","viewer").put("id",input.getString("id")).put("name",input.getString("name")).put("key",input.getString("key")).put("port",port).put("addresses",addresses);
        }catch(JSONException e){throw new IllegalArgumentException(LanWire.INVALID_INVITATION);}
    }
    synchronized void join(String code)throws Exception{
        if(host()||viewer())throw new IllegalArgumentException("Bitte den bestehenden Anlagenverbund zuerst verlassen.");
        if(repository.archiveBusy)throw new IllegalArgumentException("Bitte den Geräteabruf zuerst abschließen oder abbrechen.");
        JSONObject next=invitation(code),bundle=rpc(next,"bundle",new JSONArray());validateBundle(bundle);
        next.put("previousRecording",repository.prefs.getBoolean("recording",false));save(next);
        context.stopService(new Intent(context,MonitorService.class));remote=new JSONObject();receivedElapsed=lastCacheElapsed=0;resolvedHost="";
        accept(bundle,next);updateRefreshLoop();discover();
    }
    synchronized boolean leave()throws Exception{
        boolean resume=viewer()&&config.optBoolean("previousRecording");stopHost();stopDiscovery();save(new JSONObject());
        remote=new JSONObject();receivedAt=receivedElapsed=lastCacheElapsed=0;resolvedHost="";resolvedPort=0;error="";cache.delete();
        backgroundViewer=false;rollerDiscoveryUntil=0;if(rollerDiscoveryTask!=null){rollerDiscoveryTask.cancel(false);rollerDiscoveryTask=null;}updateRefreshLoop();return resume;
    }
    String pairingCode()throws Exception{
        if(!host()||!hosting)throw new IllegalArgumentException("Der Anlagenverbund ist noch nicht bereit.");
        JSONArray addresses=addresses();if(addresses.length()==0)throw new IllegalArgumentException("Bitte WLAN oder Hotspot einschalten.");
        JSONObject token=new JSONObject().put("id",config.getString("id")).put("name",config.getString("name")).put("key",config.getString("key")).put("port",server.getLocalPort()).put("addresses",addresses);
        return LanWire.encodeInvitation(token.toString());
    }
    private JSONArray addresses()throws Exception{
        Set<String> vpnInterfaces=new HashSet<>();
        ConnectivityManager manager=connectivity();
        if(manager!=null)for(Network network:manager.getAllNetworks()){
            LinkProperties link=manager.getLinkProperties(network);
            if(isVpn(manager.getNetworkCapabilities(network))&&link!=null)vpnInterfaces.add(link.getInterfaceName());
        }
        JSONArray out=new JSONArray();Enumeration<NetworkInterface> interfaces=NetworkInterface.getNetworkInterfaces();
        while(interfaces!=null&&interfaces.hasMoreElements()){NetworkInterface net=interfaces.nextElement();if(!net.isUp()||net.isLoopback()||vpnInterfaces.contains(net.getName()))continue;Enumeration<InetAddress> values=net.getInetAddresses();
            while(values.hasMoreElements()){InetAddress value=values.nextElement();if(value instanceof Inet4Address&&LanWire.localAddress(value.getHostAddress())&&!value.isLoopbackAddress()&&out.length()<8)out.put(value.getHostAddress());}}
        return out;
    }
    JSONObject state(){
        JSONObject result=new JSONObject();try{
            long now=SystemClock.elapsedRealtime();JSONArray connected=new JSONArray();for(JSONObject peer:peers.values())if(now-peer.optLong("seen")<20000)connected.put(new JSONObject().put("name",peer.optString("name")));
            result.put("role",config.optString("role","off")).put("id",config.optString("id")).put("name",config.optString("name")).put("hosting",hosting).put("connected",viewer()?receivedElapsed>0&&now-receivedElapsed<10000:hosting)
                .put("receivedAt",receivedAt).put("analysisAt",analysisAt).put("analysisPending",analysisPending).put("error",error).put("peers",connected).put("address",resolvedHost)
                .put("backgroundPresence",backgroundPresenceEnabled()).put("sourceEpoch",remote.optString("analysisEpoch"));
            if(viewer())result.put("sharedWeather",sharedWeatherSupported());
            if(hosting)result.put("addresses",addresses()).put("port",server.getLocalPort());
        }catch(Exception ignored){}return result;
    }
    String snapshot(){
        try{
            JSONObject result=new JSONObject(remote.optJSONObject("snapshot")==null?"{\"devices\":[],\"found\":[],\"readings\":[],\"stats\":{},\"settings\":{}}":remote.getJSONObject("snapshot").toString());
            JSONObject settings=result.getJSONObject("settings");for(String key:new String[]{"theme","palette","miniRange"})settings.put(key,repository.prefs.getString(key,key.equals("theme")?"dark":key.equals("palette")?"classic":"today"));
            if(!state().optBoolean("connected"))result.put("running",false);
            return result.put("controlRevision",remote.optLong("controlRevision",-1)).put("lan",state()).toString();
        }catch(Exception e){return "{}";}
    }
    String part(String name){JSONObject value=remote.optJSONObject(name);if(value==null)return "{}";try{JSONObject result=new JSONObject(value.toString());
            ViewerAnalysis current=analysis;JSONObject observed=current==null?null:current.rollerObservations();
            if(observed!=null&&name.equals("specialUses")){JSONObject days=result.optJSONObject("rollerDays");if(days==null)days=new JSONObject();JSONObject derived=observed.optJSONObject("days");if(derived!=null)for(java.util.Iterator<String> keys=derived.keys();keys.hasNext();){String key=keys.next();JSONObject next=derived.getJSONObject(key),old=days.optJSONObject(key);if(old==null||old.optBoolean("derived")||next.optLong("millis")>=old.optLong("millis"))days.put(key,next);}result.put("rollerDays",days);if(observed.optJSONObject("learning")!=null)result.put("rollerLearning",observed.getJSONObject("learning"));}
            if(observed!=null&&name.equals("roller")){JSONObject durations=observed.optJSONObject("sessions");JSONArray journal=result.optJSONArray("journal");if(durations!=null&&journal!=null)for(int i=0;i<journal.length();i++){JSONObject entry=journal.getJSONObject(i);String key=""+entry.optLong("started");if(entry.optString("calculationSource").equals("display")&&durations.has(key)){long duration=Math.max(0,entry.optLong("ended")-entry.optLong("started")),coverage=durations.optLong(key);entry.put("observedMillis",coverage).put("gapMillis",Math.max(0,duration-coverage));}}}
            if(name.equals("presence")&&!state().optBoolean("connected"))result.put("state","unknown").put("stale",true).put("pending",new JSONArray());if(name.equals("roller")&&!state().optBoolean("connected")){if(!result.has("lastKnown")&&result.optJSONObject("live")!=null)result.put("lastKnown",result.getJSONObject("live"));result.put("fresh",false).put("status","Hauptgerät nicht erreichbar");}return result.toString();}catch(Exception e){return "{}";}}
    String bondedDevices(){return viewer()?remote.optJSONArray("bonded")==null?"[]":remote.optJSONArray("bonded").toString():PlantCommands.bonded(context).toString();}
    long controlRevision(){if(viewer())return remote.optLong("controlRevision",-1);synchronized(this){try{return currentControlRevision();}catch(Exception e){return -1;}}}
    String remoteSyncState(){JSONObject sync=remote.optJSONObject("sync");try{
        JSONObject value=sync==null?new JSONObject():new JSONObject(sync.toString());
        // Progress is shared, while notice consent, theme and palette belong to this handset.
        JSONObject local=new JSONObject(repository.syncState());for(String k:new String[]{"cockpitNoticeAccepted","theme","palette"})value.put(k,local.opt(k));
        if(!state().optBoolean("connected"))value.put("busy",false).put("archive",new JSONObject());
        return value.toString();
    }catch(Exception e){return "{}";}}
    private String fingerprint()throws Exception{
        JSONArray values=new JSONArray();Map<String,?> all=repository.prefs.getAll();
        for(String key:new String[]{AutarPieConfig.APPEARANCE,EnergyStore.KEY,EnergyStore.CHARGER,ChargerProfiles.KEY,"archiveIntervalMinutes","autostart","devices","equipment-v1","solar-setup-v1","weatherPlace","capacity","sampleSeconds","recording",SpecialUses.KEY,SuppliesStore.KEY})values.put(all.get(key));
        ArchiveRun.State run=repository.archiveRun.state();values.put(run.id).put(run.startedAt).put(run.busy);
        values.put(RollerStore.get(context).snapshot().optJSONObject("profile"));values.put(context.getSharedPreferences("wattpit-presence",Context.MODE_PRIVATE).getLong("revision",0));return digest(values.toString());
    }
    private static String digest(String value)throws Exception{return java.util.Base64.getEncoder().encodeToString(java.security.MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));}
    private synchronized long currentControlRevision()throws Exception{
        String next=fingerprint();if(!next.equals(controlFingerprint)){
            controlRevision++;if(!prefs.edit().putLong("controlRevision",controlRevision).commit())throw new IOException();controlFingerprint=next;
        }return controlRevision;
    }
    synchronized void localControl(String action,JSONArray args,SolarPlanning source)throws Exception{
        if(viewer())throw new IllegalArgumentException(READ_ONLY);
        PlantCommands.apply(context,repository,source,action,args);controlFingerprint="";currentControlRevision();
    }
    synchronized void importLocalConfiguration(String json,SolarPlanning source)throws Exception{
        if(viewer())throw new IllegalArgumentException(READ_ONLY);
        boolean changed=repository.importConfiguration(json);if(changed)WeatherClient.refresh(repository,true);source.request();controlFingerprint="";currentControlRevision();
    }
    JSONObject control(String action,JSONArray args,long expectedRevision)throws Exception{
        if(!viewer())throw new IllegalStateException();JSONObject active=config;
        if(remote.optInt("controlProtocol")!=1)throw new IllegalArgumentException("Bitte zuerst das Hauptgerät auf Version 1.6.3 oder neuer aktualisieren.");
        JSONObject bundle=rpc(active,"control",new JSONArray().put(action).put(args).put(expectedRevision).put(LanWire.random(16)));
        validateBundle(bundle);if(active!=config)throw new IOException("Anlage wurde gewechselt.");accept(bundle,active);return bundle;
    }
    private JSONObject applyControl(JSONArray args)throws Exception{
        if(args.length()!=4||!(args.get(1) instanceof JSONArray))throw new IllegalArgumentException("Ungültige Bedienanfrage.");
        String action=args.getString(0),id=args.getString(3),hash=digest(action+args.getJSONArray(1).toString());
        if(!id.matches("[A-Za-z0-9_-]{22}"))throw new IllegalArgumentException("Ungültige Bedienanfrage.");
        JSONArray receipts=new JSONArray(prefs.getString("controlReceipts","[]"));
        for(int i=0;i<receipts.length();i++){JSONObject receipt=receipts.getJSONObject(i);if(id.equals(receipt.optString("id"))){if(!hash.equals(receipt.optString("hash")))throw new IllegalArgumentException("Die Anfragekennung wurde bereits verwendet.");return read("bundle",new JSONArray());}}
        if(args.getLong(2)!=currentControlRevision())throw new IllegalArgumentException("Die Einstellungen wurden inzwischen geändert. Bitte die Ansicht schließen, neu öffnen und erneut versuchen.");
        if("restartCentral".equals(action))CentralRestart.request(context,repository,args.getJSONArray(1));
        else PlantCommands.apply(context,repository,planning,action,args.getJSONArray(1));
        controlFingerprint="";currentControlRevision();JSONArray kept=new JSONArray();for(int i=Math.max(0,receipts.length()-31);i<receipts.length();i++)kept.put(receipts.get(i));kept.put(new JSONObject().put("id",id).put("hash",hash));
        if(!prefs.edit().putString("controlReceipts",kept.toString()).commit())throw new IOException();
        return read("bundle",new JSONArray());
    }
    synchronized void refreshNow(){if(refreshAllowed()&&refreshQueued.compareAndSet(false,true)){long epoch=refreshEpoch;client.execute(()->{refreshQueued.set(false);refresh(epoch);});}}
    /** Explicit snapshots are independent of the automatic display refresh loop. */
    private void refresh(){refresh(-1);}
    private void refresh(long epoch){
        synchronized(this){if(!viewer()||epoch>=0&&(epoch!=refreshEpoch||!refreshAllowed())||!refreshing.compareAndSet(false,true))return;}
        JSONObject active=config;
        try{JSONObject bundle=rpc(active,"bundle",new JSONArray());validateBundle(bundle);synchronized(this){if(epoch<0||epoch==refreshEpoch&&refreshAllowed())accept(bundle,active);}}
        catch(Exception e){synchronized(this){if(active==config&&(epoch<0||epoch==refreshEpoch&&refreshAllowed())){error=e instanceof LocalRouteException?e.getMessage():"Hauptgerät nicht erreichbar. WLAN und Zentrale prüfen.";recoverDiscovery();}}}
        finally{refreshing.set(false);}
    }
    private static void validateBundle(JSONObject bundle)throws JSONException{
        JSONObject snapshot=bundle.getJSONObject("snapshot");snapshot.getJSONArray("devices");snapshot.getJSONArray("readings");snapshot.getJSONObject("settings");
    }
    private static JSONObject cacheableBundle(JSONObject bundle)throws JSONException{
        if(!bundle.has("viewerLocationRequest"))return bundle;
        JSONObject cached=new JSONObject(bundle.toString());cached.remove("viewerLocationRequest");return cached;
    }
    private synchronized void accept(JSONObject bundle,JSONObject expected){
        if(expected!=config||!viewer())return;
        if(bundle.optLong("controlRevision",-1)<remote.optLong("controlRevision",-1))return;
        // A slower background poll must not undo a newer, acknowledged charge command.
        JSONObject oldRoller=remote.optJSONObject("roller"),newRoller=bundle.optJSONObject("roller");
        if(oldRoller!=null&&newRoller!=null&&oldRoller.optLong("sessionRevision")>newRoller.optLong("sessionRevision"))try{bundle.put("roller",oldRoller);}catch(JSONException ignored){}
        try{JSONObject presence=bundle.optJSONObject("presence");if(presence!=null)PresenceStore.notifySnapshot(context,presence,config.optString("id"));}catch(Exception ignored){}
        remote=bundle;receivedAt=System.currentTimeMillis();receivedElapsed=SystemClock.elapsedRealtime();error="";
        // A cached display never becomes live merely because the Activity or process restarts.
        // Live refreshes stay in memory; avoid rewriting the full weather/learning bundle
        // every three seconds. The saved display is explicitly timestamped on restart.
        if(lastCacheElapsed==0||receivedElapsed-lastCacheElapsed>=60000)try{File temporary=new File(cache.getPath()+".tmp");try(OutputStream out=new FileOutputStream(temporary)){out.write(new JSONObject().put("id",config.optString("id")).put("at",receivedAt).put("bundle",cacheableBundle(bundle)).toString().getBytes(StandardCharsets.UTF_8));}if(temporary.renameTo(cache))lastCacheElapsed=receivedElapsed;else temporary.delete();}catch(Exception ignored){}
        Consumer<JSONObject> callback=listener;if(callback!=null)callback.accept(bundle);
    }
    JSONObject query(String method,JSONArray args)throws Exception{
        return query(method,args,null);
    }
    JSONObject query(String method,JSONArray args,Consumer<String> progress)throws Exception{
        if(Arrays.asList("forecastLimits","chargerJournal","rollerEnergy","loadHistory","history","dashboardHistory","energyHistoryWindow","energyHistory","dailyEnergy","mobileDay").contains(method)){analysisPending=true;try{JSONObject result=analysis().query(method,args,progress);analysisAt=result.getJSONObject("analysis").optLong("at");return result;}finally{analysisPending=false;}}
        return queryInput(method,args);
    }
    boolean analysisBatch(){return remote.optInt("analysisBatch")==1;}
    boolean analysisModelBatch(){return remote.optInt("analysisModelBatch")==1;}
    int analysisProtocol(){return remote.optInt("analysisProtocol");}
    private synchronized ViewerAnalysis analysis(){
        if(!viewer())throw new IllegalStateException();if(analysis==null||analysisIdentity!=config){if(analysis!=null)analysis.close();analysis=new ViewerAnalysis(context,this,config.optString("id"));analysisIdentity=config;}return analysis;
    }
    private volatile String displayFocus="";
    private final java.util.concurrent.atomic.AtomicLong displayDemand=new java.util.concurrent.atomic.AtomicLong();
    String displayFocus(){return displayFocus;}
    long displayDemand(){return displayDemand.get();}
    void displayPriority(String focus){displayFocus=focus;displayDemand.incrementAndGet();}
    void displayHistoryRequested(){displayDemand.incrementAndGet();}
    JSONObject analysisKnowledge(Consumer<String> progress)throws Exception{analysisPending=true;try{JSONObject result=analysis().knowledge(progress);analysisAt=result.getJSONObject("analysis").optLong("at");return result;}finally{analysisPending=false;}}
    JSONObject cachedKnowledge()throws Exception{
        Object owner=identity();JSONObject bundle=remote;ViewerAnalysis replica=analysis();JSONObject snapshot=bundle.optJSONObject("snapshot");
        if(snapshot==null||snapshot.optJSONArray("devices")==null)return null;
        String epoch=bundle.optString("analysisEpoch",replica.repo.prefs.getString("analysis.epoch",""));
        JSONObject result=replica.planning.cachedKnowledge(SolarPlanning.selectedSource(snapshot.getJSONArray("devices")),epoch);
        if(owner!=identity()||!viewer())return null;
        return result==null?null:result.put("analysis",new JSONObject().put("plant",config.optString("id")).put("epoch",epoch).put("local",true));
    }
    JSONObject analysisDiagnostics()throws Exception{return analysis().diagnostics();}
    JSONArray savedMobileDays()throws Exception{
        ViewerAnalysis replica=analysis();
        String epoch=remote.optString("analysisEpoch");
        return epoch.isEmpty()||!epoch.equals(replica.repo.prefs.getString("analysis.epoch",""))
            ?new JSONArray():replica.planning.savedMobileDays();
    }
    boolean sharedWeatherSupported(){return viewer()&&remote.optInt("sharedWeatherProtocol")==1;}
    private String sharedWeatherOwner()throws Exception{
        JSONObject source=remote.optJSONObject("planning");
        String epoch=remote.optString("analysisEpoch"),device=source==null?"":source.optString("source");
        if(epoch.isEmpty()||device.isEmpty())throw new IOException("Anlagendaten fehlen.");
        return epoch+"|"+device;
    }

    JSONObject comparisonLimits(long from,long to)throws Exception{
        return analysis().planning.forecastLimits(from,to);
    }
    JSONObject comparison(String first,String last)throws Exception{
        return analysis().planning.comparison(sharedWeatherOwner(),first,last);
    }
    JSONObject localWeatherResults()throws Exception{
        SolarPlanning local=analysis().planning;
        return weatherResults(local.getReadableDatabase(),sharedWeatherOwner());
    }

    static JSONObject weatherResults(SQLiteDatabase db,String owner)throws JSONException{
        return new JSONObject().put("days",SharedWeatherArchive.list(db,owner,"day",1096))
            .put("weeks",SharedWeatherArchive.list(db,owner,"week",160))
            .put("forecasts",SharedWeatherArchive.list(db,owner,"forecast",1400));
    }

    JSONObject syncWeatherResults()throws Exception{
        SolarPlanning local=analysis().planning;Object plant=identity();
        SQLiteDatabase db=local.getWritableDatabase();String owner=sharedWeatherOwner(),key="weatherResultsCursor."+owner;
        flushWeatherDays(owner);
        long after=prefs.getLong(key,0);
        for(int batch=0;batch<6;batch++){
            JSONObject reply=queryInput("weatherResults",new JSONArray().put(owner).put(after));
            if(plant!=identity()||!owner.equals(sharedWeatherOwner()))throw new IOException("Anlage wurde gewechselt.");
            JSONArray rows=reply.getJSONArray("rows");
            db.beginTransaction();try{
                for(int i=0;i<rows.length();i++){
                    JSONObject row=rows.getJSONObject(i);
                    SharedWeatherArchive.store(db,owner,row.getString("kind"),row.getString("id"),row.getJSONObject("value").put("_revision",row.getLong("revision")));
                }
                db.setTransactionSuccessful();
            }finally{db.endTransaction();}
            after=reply.getLong("cursor");
            if(!prefs.edit().putLong(key,after).commit())throw new IOException("Wetterarchiv konnte nicht gespeichert werden.");
            if(!reply.optBoolean("more"))break;
        }
        return weatherResults(db,owner);
    }

    void queueWeatherDay(JSONObject row,String lease)throws Exception{
        String owner=sharedWeatherOwner(),key="weatherPending."+owner+"."+row.getString("day");
        if(!prefs.edit().putString(key,new JSONObject().put("day",row).put("lease",lease).toString()).commit())
            throw new IOException("Tageswert konnte nicht vorgemerkt werden.");
        flushWeatherDays(owner);
    }

    private final Object weatherOutbox=new Object();
    private void flushWeatherDays(String owner)throws Exception{synchronized(weatherOutbox){
        String prefix="weatherPending."+owner+".";int sent=0;
        for(var entry:prefs.getAll().entrySet()){
            if(!entry.getKey().startsWith(prefix)||sent>=4)continue;
            JSONObject pending=new JSONObject((String)entry.getValue());
            JSONObject reply=weatherArchiveCommand("weatherDayStore",new JSONArray().put(pending.getJSONObject("day")).put(pending.getString("lease")));
            if(reply.has("accepted")){prefs.edit().remove(entry.getKey()).commit();sent++;}
        }
    }}

    boolean relayWeather(boolean force)throws Exception{
        if(!sharedWeatherSupported()||!WeatherRelay.online(context))return false;
        JSONObject state=weatherArchiveCommand("weatherRelayState",new JSONArray());
        if(!state.getJSONObject("place").has("latitude")||!force&&state.optBoolean("fresh"))return false;
        Object plant=identity();
        JSONObject cache=WeatherRelay.downloadForecast(state);
        if(plant!=identity())return false;
        boolean accepted=weatherArchiveCommand("weatherRelayForecast",new JSONArray().put(cache)).optBoolean("accepted");
        if(accepted){
            refresh();
            WeatherClient.relayModels(()->{
                try{
                    if(plant!=identity())return;
                    Set<String> geometries=new LinkedHashSet<>();
                    JSONArray entries=cache.getJSONArray("solar");
                    for(int i=0;i<entries.length();i++){
                        String geometry=entries.getJSONObject(i).getString("geometry");
                        if(geometry.matches("[0-9.]+:-?[0-9.]+"))geometries.add(geometry);
                    }
                    if(WeatherClient.addModels(cache,cache.getJSONObject("place"),geometries,()->plant==identity())
                            && plant==identity() && weatherArchiveCommand("weatherRelayForecast",new JSONArray().put(cache)).optBoolean("accepted"))refresh();
                }catch(Exception unavailable){/* The base forecast remains usable. */}
            });
        }
        return accepted;
    }

    boolean relayHistoricalWeather(String date)throws Exception{
        JSONObject need=weatherArchiveCommand("weatherRelayNeed",new JSONArray().put(date));
        if(need.getJSONArray("tasks").length()==0)return true;
        if(!WeatherRelay.online(context))return false;
        JSONObject weather=WeatherRelay.downloadHistory(need);
        return weatherArchiveCommand("weatherRelayHistory",new JSONArray().put(weather)).optBoolean("covered");
    }

    void relayWeatherTrend()throws Exception{
        if(!sharedWeatherSupported()||!WeatherRelay.online(context))return;
        JSONObject state=weatherArchiveCommand("weatherRelayTrendState",new JSONArray()),place=state.getJSONObject("place");
        if(state.optBoolean("fresh")||!place.has("latitude"))return;
        JSONArray values=state.getJSONArray("geometries");Set<String> geometries=new TreeSet<>();
        for(int i=0;i<values.length();i++)geometries.add(values.getString(i));
        Object plant=identity();
        JSONObject trend=WeatherClient.downloadTrend(place,place.toString(),geometries,System.currentTimeMillis());
        if(plant==identity()&&weatherArchiveCommand("weatherRelayTrend",new JSONArray().put(trend)).optBoolean("accepted"))refresh();
    }

    JSONObject weatherArchiveCommand(String method,JSONArray args)throws Exception{
        JSONArray request=new JSONArray().put(sharedWeatherOwner());
        for(int i=0;i<args.length();i++)request.put(args.get(i));
        return queryInput(method,request);
    }
    void rebuildLearningHistory()throws Exception{analysis().rebuildHistory();}
    boolean exportAnalysisDiagnostics(java.io.OutputStream output)throws Exception{Object owner=identity();boolean complete=analysis().exportDiagnostics(output);if(owner!=identity())throw new IOException("Anlage wurde gewechselt. Bitte Diagnose erneut exportieren.");return complete;}
    JSONObject queryInput(String method,JSONArray args)throws Exception{
        if(!viewer())throw new IllegalStateException();JSONObject active=config;JSONObject result;
        try{result=rpc(active,method,args);}catch(IOException failure){if(active==config)recoverDiscovery();throw failure;}
        if(active!=config)throw new IOException("Anlage wurde gewechselt.");return result;
    }
    RollerReaders rollerReaders() { return new RollerReaders(context, config.optString("id")); }
    String plantId() { return config.optString("id"); }
    String rideGroup() { return viewer() ? config.optString("id") : ""; }
    JSONObject sendRide(String group, JSONObject data) throws Exception {
        JSONObject active = config;
        if (!viewer() || !group.equals(active.optString("id"))) throw new IOException("Anlage wurde gewechselt.");
        discoverForRoller();
        JSONObject ack = rpc(active, "rideExchange", new JSONArray().put(data));
        if (config != active) throw new IOException("Anlage wurde gewechselt.");
        return ack;
    }
    private synchronized void discoverForRoller() {
        rollerDiscoveryUntil=SystemClock.elapsedRealtime()+30000;discover();
        if(rollerDiscoveryTask!=null)rollerDiscoveryTask.cancel(false);
        rollerDiscoveryTask=client.schedule(()->{synchronized(this){if(!visible&&!backgroundViewer&&SystemClock.elapsedRealtime()>=rollerDiscoveryUntil)stopDiscovery();}},30,TimeUnit.SECONDS);
    }
    JSONObject rollerLink(String action,JSONObject data)throws Exception{
        if(!viewer())return new JSONObject().put("available",false);
        discoverForRoller();
        if(!data.has("operation"))data=new JSONObject(data.toString()).put("operation",SystemClock.elapsedRealtimeNanos());
        return query("rollerLink",new JSONArray().put(action).put(data));
    }
    JSONObject rollerSession(boolean start)throws Exception{
        JSONObject roller=remote.optJSONObject("roller");return rollerSession(start,roller==null?-1:roller.optLong("sessionRevision",-1));
    }
    Object identity(){return config;}
    JSONObject rollerSession(boolean start,long expectedRevision)throws Exception{
        if(!viewer())throw new IllegalStateException();JSONObject active=config,roller=remote.optJSONObject("roller");
        if(roller==null||!roller.has("sessionRevision"))throw new IllegalArgumentException("Bitte auch das Hauptgerät auf Version 1.6.2 oder neuer aktualisieren.");
        JSONObject bundle=rpc(active,"rollerSession",new JSONArray().put(start).put(expectedRevision).put(LanWire.random(16)));
        validateBundle(bundle);if(active!=config)throw new IOException("Anlage wurde gewechselt.");accept(bundle,active);return bundle.getJSONObject("roller");
    }
    private static final class LocalRouteException extends IOException {
        LocalRouteException(String message){super(message);}
    }
    private ConnectivityManager connectivity(){
        Object service=context.getSystemService(Context.CONNECTIVITY_SERVICE);
        return service instanceof ConnectivityManager?(ConnectivityManager)service:null;
    }
    private static boolean isVpn(NetworkCapabilities capabilities){
        return capabilities!=null&&capabilities.hasTransport(NetworkCapabilities.TRANSPORT_VPN);
    }
    /** A local session may use an on-link Wi-Fi route. Internet requests keep the system route. */
    private static Network localWifi(ConnectivityManager manager,InetAddress destination){
        for(Network network:manager.getAllNetworks()){
            NetworkCapabilities capabilities=manager.getNetworkCapabilities(network);
            if(capabilities==null||isVpn(capabilities)||!capabilities.hasTransport(NetworkCapabilities.TRANSPORT_WIFI))continue;
            LinkProperties link=manager.getLinkProperties(network);
            if(link==null)continue;
            for(RouteInfo route:link.getRoutes()){
                InetAddress gateway=route.getGateway();
                if(!route.isDefaultRoute()&&(gateway==null||gateway.isAnyLocalAddress())&&route.matches(destination))return network;
            }
        }
        return null;
    }
    private final ThreadLocal<Long> connectTiming=ThreadLocal.withInitial(()->0L);
    long lastConnectNanos(){return connectTiming.get();}
    String screenGroup(){return config.optString("id");}
    String screenPeer(){return prefs.getString("deviceId","");}
    interface ScreenClient { void connected(Socket socket,String nonce)throws Exception; }
    void screen(ScreenClient client)throws Exception{
        JSONObject plant=config;
        if(!viewer()||!plant.optString("role").equals("viewer"))throw new IOException();
        rpc(plant,"screen1",new JSONArray(),client);
    }
    private JSONObject rpc(JSONObject target,String method,JSONArray args)throws Exception{
        return rpc(target,method,args,null);
    }
    private JSONObject rpc(JSONObject target,String method,JSONArray args,ScreenClient clientScreen)throws Exception{
        connectTiming.set(0L);List<String> hosts=new ArrayList<>();int port=target.getInt("port");
        if(target==config&&LanWire.localAddress(resolvedHost)){hosts.add(resolvedHost);if(resolvedPort>0)port=resolvedPort;}
        JSONArray listed=target.getJSONArray("addresses");for(int i=0;i<listed.length();i++)if(!hosts.contains(listed.getString(i)))hosts.add(listed.getString(i));
        long deadline=SystemClock.elapsedRealtime()+(method.equals("rollerLink")?3000:10000);
        boolean command=method.equals("rollerSession")||method.equals("control")||method.equals("rollerLink");
        ConnectivityManager manager=connectivity();
        Network activeNetwork=manager==null?null:manager.getActiveNetwork();
        boolean vpn=activeNetwork!=null&&isVpn(manager.getNetworkCapabilities(activeNetwork));
        boolean wifiFound=false,wifiBound=false;
        for(String host:hosts){long remaining=deadline-SystemClock.elapsedRealtime();if(remaining<=0)break;if(!LanWire.localAddress(host))continue;try(Socket socket=new Socket()){
            InetSocketAddress address=new InetSocketAddress(host,port);
            if(vpn){
                Network wifi=localWifi(manager,address.getAddress());
                if(wifi!=null){
                    wifiFound=true;
                    wifi.bindSocket(socket);
                    wifiBound=true;
                }
            }
            long connecting=System.nanoTime();try{socket.connect(address,(int)Math.min(1800,remaining));}finally{connectTiming.set(connectTiming.get()+System.nanoTime()-connecting);}remaining=deadline-SystemClock.elapsedRealtime();if(remaining<=0)break;socket.setSoTimeout((int)Math.min(command?4000:10000,remaining));
            String nonce=LanWire.random(18);JSONObject request=new JSONObject().put("group",target.getString("id")).put("nonce",nonce).put("at",System.currentTimeMillis())
                .put("peer",prefs.getString("deviceId","")).put("name",Build.MODEL).put("method",method).put("args",args);
            byte[] key=LanWire.key(target.getString("key"));LanWire.write(socket.getOutputStream(),key,request.toString(),LanWire.MAX_REQUEST);
            if(clientScreen!=null){
                if(target!=config)throw new IllegalArgumentException("Anlage gewechselt.");
                try{clientScreen.connected(socket,nonce);}
                catch(Exception e){throw new IllegalArgumentException("Verbindung beendet. Freigabe und Zentralenstatus prüfen.",e);}
                return new JSONObject();
            }
            JSONObject response=new JSONObject(LanWire.read(socket.getInputStream(),key,LanWire.MAX_RESPONSE));
            if(!nonce.equals(response.optString("nonce")))throw new IOException("Falsche Antwort.");if(response.has("error")){if(command)throw new IllegalArgumentException(response.getString("error"));throw new IOException(response.getString("error"));}
            if(target==config){resolvedHost=host;resolvedPort=port;}return response.getJSONObject("data");
        }catch(IllegalArgumentException e){throw e;}catch(Exception ignored){if(method.equals("control")&&"restartCentral".equals(args.optString(0)))break;/* Try another local interface from the same invitation. */}}
        if(vpn){
            if(wifiFound&&!wifiBound)throw new LocalRouteException("VPN aktiv. Android hat die direkte WLAN-Verbindung zur Zentrale nicht zugelassen.");
            if(wifiBound)throw new LocalRouteException("Zentrale über das lokale WLAN nicht erreichbar. Hotspot, Zentrale und LAN-Freigabe des VPN prüfen.");
            throw new LocalRouteException("VPN aktiv. Kein passendes lokales WLAN zur Zentrale erkannt. Beide Geräte mit demselben WLAN oder Hotspot verbinden.");
        }
        throw new IOException("Hauptgerät nicht erreichbar oder Verbindungscode ungültig.");
    }
    synchronized void startHost()throws Exception{
        if(!host()||hosting)return;
        connections=new ThreadPoolExecutor(2,2,30,TimeUnit.SECONDS,new ArrayBlockingQueue<>(6));
        screenConnections=new ThreadPoolExecutor(1,1,30,TimeUnit.SECONDS,new SynchronousQueue<>());
        analysisConnections=new ThreadPoolExecutor(2,2,30,TimeUnit.SECONDS,new ArrayBlockingQueue<>(6));
        server=new ServerSocket();server.setReuseAddress(true);try{server.bind(new InetSocketAddress(28760));}catch(IOException used){server.bind(new InetSocketAddress(0));}
        server.setSoTimeout(2000);hosting=true;planning=new SolarPlanning(context,repository,result->{});planning.displayActive(false);planning.captureNative();
        final ServerSocket currentServer=server;
        acceptor=Executors.newSingleThreadExecutor();acceptor.execute(()->{while(hosting&&server==currentServer){try{
            Socket socket=currentServer.accept();if(!LanWire.localAddress(socket.getInetAddress().getHostAddress())){socket.close();continue;}
            try{connections.execute(new SocketWork(socket,()->serve(socket)));}catch(RejectedExecutionException busy){socket.close();}
        }catch(SocketTimeoutException ignored){}catch(Exception e){if(hosting)error="Lokale Verbindung wurde unterbrochen.";}}});
        maintainHostDiscovery();error="";
    }
    boolean shareViewerLocation(){
        return viewer()&&prefs.getBoolean("shareLocation."+config.optString("id"),false);
    }
    void shareViewerLocation(boolean enabled)throws IOException{
        if(!viewer()||!prefs.edit().putBoolean("shareLocation."+config.optString("id"),enabled).commit())
            throw new IOException("Standortfreigabe konnte nicht gespeichert werden.");
    }
    synchronized void askViewerLocation()throws Exception{
        if(!host()||!hosting)throw new IOException("Zuerst den lokalen Anlagenverbund starten.");
        long now=System.currentTimeMillis();
        locationOwner=config;locationReply=null;
        locationRequest=new JSONObject().put("id",LanWire.random(16)).put("at",now).put("until",now+90000);
    }
    synchronized JSONObject viewerLocationStatus()throws JSONException{
        long now=System.currentTimeMillis();
        if(locationOwner!=config||locationRequest==null)return new JSONObject();
        JSONObject status=new JSONObject().put("waiting",locationReply==null&&locationRequest.optLong("until")>=now);
        if(locationReply!=null&&now-locationReply.optLong("at")<=120000)status.put("fix",new JSONObject(locationReply.toString()));
        else if(!status.getBoolean("waiting"))status.put("expired",true);
        return status;
    }
    void sendViewerLocation(Object owner,JSONObject fix){
        client.execute(()->{
            if(owner!=config||!viewer()||!visible||!shareViewerLocation())return;
            try{rpc(config,"viewerLocation",new JSONArray().put(fix));}catch(Exception ignored){}
        });
    }
    private synchronized JSONObject receiveViewerLocation(JSONObject request)throws Exception{
        JSONObject fix=request.getJSONArray("args").getJSONObject(0);
        long now=System.currentTimeMillis(),at=fix.optLong("at");
        double accuracy=fix.optDouble("accuracy",Double.NaN);
        if(locationOwner!=config||locationRequest==null||locationReply!=null
            ||!locationRequest.getString("id").equals(fix.optString("id"))||now>locationRequest.getLong("until")
            ||at<locationRequest.getLong("at")-10000||at>now+10000||now-at>30000
            ||!Double.isFinite(accuracy)||accuracy<0||accuracy>2000)
            throw new IllegalArgumentException("Keine passende frische Standortanfrage.");
        JSONObject checked=WeatherClient.checkedPlace(new JSONObject().put("name","GPS-Standort vom Anzeigehandy")
            .put("latitude",fix.getDouble("latitude")).put("longitude",fix.getDouble("longitude")));
        locationReply=new JSONObject().put("place",checked).put("at",now).put("accuracy",accuracy)
            .put("display",request.optString("name").substring(0,Math.min(60,request.optString("name").length())));
        return new JSONObject().put("accepted",true);
    }
    private static final List<String> BULK_ANALYSIS=Arrays.asList("analysisBatch","analysisManifest","analysisChanges","analysisMetadata","analysisPage","analysisModelPage","analysisModelBatch");
    private static final class SocketWork implements Runnable {
        final Socket socket;
        final Runnable work;
        SocketWork(Socket socket,Runnable work){this.socket=socket;this.work=work;}
        @Override public void run(){work.run();}
        void close(){closeSocket(socket);}
    }
    private static void closeSocket(Socket socket){try{socket.close();}catch(IOException ignored){}}
    private static void stopConnections(ThreadPoolExecutor pool){
        if(pool!=null)for(Runnable task:pool.shutdownNow())if(task instanceof SocketWork)((SocketWork)task).close();
    }
    private void serve(Socket socket){
        boolean transferred=false;
        try{socket.setSoTimeout(10000);JSONObject active=config;byte[] key=LanWire.key(active.getString("key"));
            JSONObject request=new JSONObject(LanWire.read(socket.getInputStream(),key,LanWire.MAX_REQUEST));String nonce=request.getString("nonce");
            if(!host()||!active.getString("id").equals(request.optString("group"))||!nonce.matches("[A-Za-z0-9_-]{24}")||Math.abs(System.currentTimeMillis()-request.optLong("at"))>120000)return;
            synchronized(requests){if(requests.containsKey(nonce))return;requests.put(nonce,true);if(requests.size()>512)requests.remove(requests.keySet().iterator().next());}
            if("screen1".equals(request.optString("method"))){
                screenConnections.execute(new SocketWork(socket,()->{
                    try(Socket open=socket){
                        if(active==config&&hosting)ScreenHost.serve(context,this,open,request);
                    }catch(Exception ignored){/* No details on failed authentication. */}
                }));
                transferred=true;
                return;
            }
            if(BULK_ANALYSIS.contains(request.optString("method"))){
                analysisConnections.execute(new SocketWork(socket,()->reply(socket,active,request,key,nonce)));
                transferred=true;
            }else reply(socket,active,request,key,nonce);
        }catch(Exception ignored){/* Authentication errors never reveal data or key material. */}
        finally{if(!transferred)closeSocket(socket);}
    }
    private void reply(Socket socket,JSONObject active,JSONObject request,byte[] key,String nonce){
        try(Socket open=socket){
            if(!host()||active!=config)return;
            String peer = request.optString("peer");
            String readerName = request.optString("name");
            RollerReaders readers = new RollerReaders(context, active.optString("id"));
            readers.seen(peer, readerName);
            JSONObject response=new JSONObject().put("nonce",nonce);try{
                if("control".equals(request.optString("method"))&&"switchParked".equals(request.getJSONArray("args").optString(0))
                        &&!readers.canSwitch(peer))throw new IllegalArgumentException("Dieses Anzeigehandy an der Zentrale für BMS-Schaltaufträge freigeben.");
                if(request.optString("method").equals("rollerLink")){synchronized(this){if(active!=config||!host())return;response.put("data",RollerHandover.get(context).handle(peer, readerName, readers, request.getJSONArray("args").getString(0), request.getJSONArray("args").getJSONObject(1)));}}
                else if(request.optString("method").equals("rideExchange")) {
                    synchronized (this) {
                        if (active != config || !host()) return;
                        response.put("data", RideExchange.receive(context, active.getString("id"),
                            request.optString("peer"), request.getJSONArray("args").getJSONObject(0)));
                    }
                }
                else if(request.optString("method").equals("viewerLocation")){synchronized(this){if(active!=config||!host())return;response.put("data",receiveViewerLocation(request));}}
                else if(request.optString("method").equals("rollerSession")||request.optString("method").equals("control")||request.optString("method").equals("bundle")||request.optString("method").startsWith("weather")){synchronized(this){if(active!=config||!host())return;response.put("data",read(request.getString("method"),request.getJSONArray("args")));}}
                else response.put("data",read(request.getString("method"),request.getJSONArray("args")));
            }catch(Exception e){response.put("error",(request.optString("method").equals("rollerSession")||request.optString("method").equals("control")||request.optString("method").equals("rollerLink"))&&e instanceof IllegalArgumentException?e.getMessage():"Die Anfrage konnte gerade nicht abgeschlossen werden. Bitte erneut versuchen.");}
            if(!host()||active!=config)return;
            LanWire.write(open.getOutputStream(),key,response.toString(),LanWire.MAX_RESPONSE);
            if(peers.size()<20||peers.containsKey(request.optString("peer")))peers.put(request.optString("peer"),new JSONObject().put("name",request.optString("name").substring(0,Math.min(60,request.optString("name").length()))).put("seen",SystemClock.elapsedRealtime()));
        }catch(Exception ignored){/* Authentication errors never reveal data or key material. */}
    }
    private JSONObject read(String method,JSONArray args)throws Exception{
        if(method.startsWith("weather")){
            String owner=planning.mobileArchiveOwner();
            if(!owner.equals(args.optString(0)))throw new IOException("Anlage oder Messdaten wurden gewechselt.");
            SQLiteDatabase db=planning.getWritableDatabase();long now=System.currentTimeMillis();
            switch(method){
                case "weatherResults":return SharedWeatherArchive.scan(db,owner,Math.max(0,args.getLong(1)));
                case "weatherDayClaim":return planning.claimWeatherDay(args.getString(1),now);
                case "weatherDayStore":return SharedWeatherArchive.finish(db,owner,args.getJSONObject(1),args.getString(2),now,planning.weatherZone());
                case "weatherForecastStore":
                    SharedWeatherArchive.forecasts(db,owner,args.getJSONArray(1),now,planning.weatherZone());
                    return new JSONObject().put("accepted",true);
                case "weatherWeekStore":
                    return SharedWeatherArchive.week(db,owner,args.getJSONObject(1));
                case "weatherRelayState":return WeatherRelay.state(repository);
                case "weatherRelayForecast":return WeatherRelay.acceptForecast(repository,planning,args.getJSONObject(1));
                case "weatherRelayTrendState":return WeatherRelay.trendState(repository);
                case "weatherRelayTrend":return WeatherRelay.acceptTrend(repository,args.getJSONObject(1));
                case "weatherRelayNeed":return WeatherRelay.need(planning,args.getString(1));
                case "weatherRelayHistory":return WeatherRelay.acceptHistory(planning,args.getJSONObject(1));
            }
        }
        if(method.equals("readoutCredentials")){
            JSONArray devices=new JSONArray(),configured=repository.configs();
            for(int i=0;i<configured.length();i++){
                JSONObject d=configured.getJSONObject(i);String kind=d.optString("kind");
                if((!kind.equals("solar")&&!kind.equals("shunt"))||!d.has("secret"))continue;
                byte[] key=KeyVault.decrypt(d.getString("secret"));
                try{devices.put(new JSONObject().put("mac",d.getString("mac")).put("kind",kind).put("readoutKey",java.util.Base64.getEncoder().encodeToString(key)));}
                finally{java.util.Arrays.fill(key,(byte)0);}
            }
            return new JSONObject().put("plant",config.getString("id")).put("devices",devices);
        }
        if(method.equals("analysisBatch"))return HistoryExchange.batch(repository.db,args.getJSONArray(0));
        if(method.equals("analysisManifest"))return HistoryExchange.manifest(repository.db,args.getLong(0),args.getLong(1));
        if(method.equals("analysisChanges"))return HistoryExchange.changes(repository.db,args.getLong(0));
        if(method.equals("analysisInputState"))return AnalysisExchange.state(repository,planning,currentControlRevision());
        if(method.equals("analysisPage"))return HistoryExchange.page(repository.db,args.getLong(0),args.getLong(1),args.getLong(2));
        if(method.equals("analysisMetadata")){long revision;synchronized(this){revision=currentControlRevision();}return AnalysisExchange.metadata(context,repository,planning,args.getLong(0),args.getLong(1),revision);}
        if(method.equals("analysisModelPage"))return AnalysisExchange.page(context,repository,planning,args.getString(0),args.getLong(1),args.getLong(2),args.getString(3),args.getLong(4));
        if(method.equals("analysisModelBatch"))return AnalysisExchange.batch(context,repository,planning,args.getString(0),args.getLong(1),args.getLong(2),args.getString(3),args.getLong(4));
        if(method.equals("control"))return applyControl(args);
        if(method.equals("rollerSession")){
            if(args.length()!=3||!(args.get(0) instanceof Boolean))throw new IllegalArgumentException("Ungültige Ladeanfrage.");
            RollerStore.get(context).command(args.getBoolean(0),args.getLong(1),args.getString(2));repository.invalidateStats();planning.request();return read("bundle",new JSONArray());
        }
        if(method.equals("bundle")){
            backgroundInputs();
            JSONObject snapshot=repository.archiveBusy?new JSONObject(repository.backgroundSnapshot()):repository.snapshot();snapshot.put("restart",CentralRestart.view(context));snapshot.remove("archiveDiagnostics");snapshot.remove("event");snapshot.remove("eventId");
            JSONObject bundle=new JSONObject().put("readoutProtocol",1).put("analysisProtocol",1).put("analysisBatch",1).put("analysisModelBatch",1).put("sharedWeatherProtocol",1).put("analysisEpoch",HistoryExchange.epoch(repository.db)).put("snapshot",snapshot).put("setup",planning.setup()).put("planning",new JSONObject().put("source",RollerLedger.source(repository.prefs))).put("roller",RollerHandover.view(context))
                .put("supplies",SuppliesStore.snapshot(repository)).put("specialUses",SpecialUses.snapshot(repository.prefs)).put("presence",PresenceStore.get(context).snapshot()).put("controlProtocol",1).put("controlRevision",currentControlRevision()).put("sync",new JSONObject(repository.syncState())).put("bonded",PlantCommands.bonded(context));
            if(locationOwner==config&&locationRequest!=null&&locationReply==null&&locationRequest.optLong("until")>=System.currentTimeMillis())
                bundle.put("viewerLocationRequest",locationRequest);
            return bundle;
        }
        long from=args.getLong(0);if(method.equals("sunsetSoc")){
            if(from<=0||from>System.currentTimeMillis())throw new IllegalArgumentException();String shunt="";JSONArray devices=repository.configs();
            for(int i=0;i<devices.length();i++)if(devices.getJSONObject(i).optString("kind").equals("shunt")){shunt=devices.getJSONObject(i).optString("mac");break;}
            JSONObject point=shunt.isEmpty()?null:repository.db.sunsetSoc(from,System.currentTimeMillis(),shunt);return new JSONObject().put("point",point==null?JSONObject.NULL:point);
        }
        long to=args.getLong(1);
        if(AppRole.get(context).equals("central"))throw new IllegalArgumentException("Auswertungen werden auf dem Anzeigehandy berechnet. Bitte das Anzeigehandy aktualisieren.");
        // Calendar-month requests include their future month end. HistoryDb validates
        // their bounded 32-day span and only calculates consumption up to the present.
        if(method.equals("dailyEnergy"))return planning.dailyEnergy(from,to,new JSONObject(repository.prefs.getString("weatherCache","{}")));
        if(from<0||to<=from||to-from>366L*86400000||to>System.currentTimeMillis()+86400000)throw new IllegalArgumentException();
        switch(method){
            case "history":return new JSONObject().put("points",planning.history(from,to,args.getString(2),args.getString(3)));
            case "dashboardHistory":return planning.dashboardData(from,to,args.getString(2));
            case "energyHistoryWindow":return planning.energyFlow(from,to,args.getLong(3),args.getLong(4),args.getString(2));
            case "energyHistory":return planning.energyFlow(from,to,args.getLong(3),args.getString(2));
            default:throw new IllegalArgumentException();
        }
    }
    synchronized void backgroundInputs(){
        long now=System.currentTimeMillis();if(!host()||planning==null||now-lastPlanRequest<30000)return;
        lastPlanRequest=now;WeatherClient.refresh(repository,false);if(!repository.archiveBusy)planning.captureNative();
    }
    synchronized void stopHost(){
        ScreenHost.stop();
        if(host())RollerHandover.get(context).reset();
        hosting=false;if(server!=null)try{server.close();}catch(IOException ignored){}
        if(acceptor!=null)acceptor.shutdownNow();stopConnections(connections);stopConnections(analysisConnections);stopConnections(screenConnections);if(planning!=null){planning.shutdown();planning=null;}
        unregister();peers.clear();synchronized(requests){requests.clear();}
    }
    private void unregister(){
        NsdManager.RegistrationListener old=registration;registration=null;registrationAddresses=Collections.emptySet();
        if(old!=null&&nsd!=null)try{nsd.unregisterService(old);}catch(Exception ignored){}
    }
    synchronized void maintainHostDiscovery(){
        if(nsd==null||!hosting||!host())return;
        try{
            Set<String> current=new HashSet<>();JSONArray addresses=addresses();
            for(int i=0;i<addresses.length();i++)current.add(addresses.getString(i));
            if(registration!=null&&registrationAddresses.equals(current))return;
            unregister();if(current.isEmpty())return;
            NsdServiceInfo service=new NsdServiceInfo();service.setServiceName("WattPit-"+config.optString("id").substring(0,8));service.setServiceType(TYPE);service.setPort(server.getLocalPort());service.setAttribute("group",config.optString("id"));
            registration=new NsdManager.RegistrationListener(){
                public void onServiceRegistered(NsdServiceInfo info){}
                public void onRegistrationFailed(NsdServiceInfo info,int code){synchronized(LanSync.this){if(registration==this)registration=null;}}
                public void onServiceUnregistered(NsdServiceInfo info){}
                public void onUnregistrationFailed(NsdServiceInfo info,int code){}
            };
            registrationAddresses=current;nsd.registerService(service,NsdManager.PROTOCOL_DNS_SD,registration);
        }catch(Exception ignored){unregister();}
    }
    @SuppressWarnings("deprecation")
    private synchronized void discover(){
        if(nsd==null||discovery!=null||!viewer()||!visible&&!backgroundViewer&&SystemClock.elapsedRealtime()>rollerDiscoveryUntil)return;
        discoveryAttemptElapsed=SystemClock.elapsedRealtime();
        discovery=new NsdManager.DiscoveryListener(){
            public void onDiscoveryStarted(String type){}public void onDiscoveryStopped(String type){}public void onStartDiscoveryFailed(String type,int code){synchronized(LanSync.this){if(discovery==this)stopDiscovery();}}public void onStopDiscoveryFailed(String type,int code){}public void onServiceLost(NsdServiceInfo info){}
            public void onServiceFound(NsdServiceInfo info){synchronized(LanSync.this){
                if(discovery!=this||!viewer()||!info.getServiceName().startsWith("WattPit-"+config.optString("id").substring(0,8))||!resolving.compareAndSet(false,true))return;
                NsdManager.DiscoveryListener search=this;JSONObject owner=config;
                try{nsd.resolveService(info,new NsdManager.ResolveListener(){public void onResolveFailed(NsdServiceInfo value,int code){synchronized(LanSync.this){if(discovery==search&&owner==config)resolving.set(false);}}public void onServiceResolved(NsdServiceInfo value){synchronized(LanSync.this){
                    if(discovery!=search||owner!=config)return;
                    resolving.set(false);byte[] group=value.getAttributes().get("group");String host=value.getHost()==null?"":value.getHost().getHostAddress();
                    if(viewer()&&group!=null&&config.optString("id").equals(new String(group,StandardCharsets.UTF_8))&&LanWire.localAddress(host)){resolvedHost=host;resolvedPort=value.getPort();refreshNow();}
                }}});}catch(Exception e){resolving.set(false);}
            }}
        };
        try{nsd.discoverServices(TYPE,NsdManager.PROTOCOL_DNS_SD,discovery);}catch(Exception e){discovery=null;}
    }
    /** Retry a failed or silent first search while the display remains open. */
    private synchronized void recoverDiscovery(){
        long now=SystemClock.elapsedRealtime();
        if(nsd==null||!viewer()||!refreshAllowed()&&now>=rollerDiscoveryUntil||now-discoveryAttemptElapsed<30000)return;
        stopDiscovery();discover();
    }
    private synchronized void stopDiscovery(){NsdManager.DiscoveryListener old=discovery;discovery=null;resolving.set(false);if(old!=null&&nsd!=null)try{nsd.stopServiceDiscovery(old);}catch(Exception ignored){}}
}
