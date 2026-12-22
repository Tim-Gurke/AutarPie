package de.wattpit.app;

import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Locale;

/** Stores completed rides and last BMS readings independently of the charging ledger. */
public final class RideExchange {
    private static final String PREFERENCES = "autarpie-ride-exchange";
    private static final int SYNC_JOB = 33001;
    private static final String MAC = "([0-9A-F]{2}:){5}[0-9A-F]{2}";
    private static final String PENDING = "pending.";

    private RideExchange() {}

    private static SharedPreferences store(Context context) {
        return context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE);
    }

    public static String configuredMac(Context context) {
        LanSync lan = LanSync.get(context);
        if (!lan.viewer()) return RollerStore.get(context).mac();
        try {
            JSONObject roller = new JSONObject(lan.part("roller"));
            String value = roller.getJSONObject("profile").optString("mac");
            return value.matches(MAC) ? value : "";
        } catch (JSONException ignored) {
            return "";
        }
    }

    public static void completed(Context context, String address, String profile, long start, long end,
                                 double distance, double energy, double maxSpeed, double ascent,
                                 long moving, long stopped, double peakPower) {
        if (address == null || !address.toUpperCase(Locale.ROOT).matches(MAC)) return;
        try {
            JSONObject trip = new JSONObject().put("type", "ride").put("mac", address)
                    .put("profile", profile).put("start", start).put("end", end)
                    .put("distance", distance).put("energy", energy).put("maxSpeed", maxSpeed)
                    .put("ascent", ascent).put("moving", moving).put("stopped", stopped).put("peakPower", peakPower);
            record(context, trip);
        } catch (JSONException | IllegalArgumentException e) {
            android.util.Log.w("AutarPie", "Fahrtzusammenfassung konnte nicht übernommen werden", e);
        }
    }

    public static boolean parked(Context context, String address, int soc, long at, String source) {
        try {
            JSONObject data = new JSONObject().put("type", "parked").put("mac", address)
                    .put("soc", soc).put("at", at).put("source", source);
            return record(context, data);
        } catch (JSONException | IllegalArgumentException ignored) {
            return false;
        }
    }

    static synchronized boolean record(Context context, JSONObject data) throws JSONException {
        String group = LanSync.get(context).rideGroup();
        JSONObject row = checked(data);
        if(row.optString("type").equals("charge")){
            JSONObject saved=new JSONObject(store(context).getString("local."+key(row),"{}"));
            if(saved.optLong("revision")>row.optLong("revision"))row.put("origin",saved.getString("origin")).put("revision",saved.getLong("revision"));
        }
        String id = key(row);
        SharedPreferences prefs = store(context);
        String local = "local." + id;
        if (row.optString("type").equals("parked")) {
            JSONObject previous = new JSONObject(prefs.getString(local, "{}"));
            if (previous.optLong("at") >= row.getLong("at")) return true;
        }
        SharedPreferences.Editor edit = prefs.edit().putString(local, row.toString());
        if(row.optString("type").equals("charge"))ChargeDiary.append(prefs,edit,"local",row);
        if (row.getString("type").equals("ride")) appendRecent(prefs, edit, "local", row);
        if (!group.isEmpty()) edit.putString(PENDING + group + "." + id, row.toString());
        if (!edit.commit()) return false;
        if (row.optString("type").equals("parked") && group.isEmpty()) RollerStore.get(context).acceptParked(row);
        if (!group.isEmpty()) schedule(context);
        return true;
    }

    static synchronized JSONObject receive(Context context, String group, String peer, JSONObject data) throws Exception {
        if (!peer.matches("[A-Za-z0-9_-]{16}")) throw new IllegalArgumentException("Ungültiges Fahrhandy.");
        JSONObject row = checked(data);
        boolean parked = row.getString("type").equals("parked");
        if(row.optString("type").equals("charge")){
            SharedPreferences prefs=store(context);SharedPreferences.Editor edit=prefs.edit();
            ChargeDiary.append(prefs,edit,group,row);
            if(!edit.commit())throw new IllegalStateException("Standladung konnte nicht gespeichert werden.");
        }else if (parked) {
            SharedPreferences prefs = store(context);
            String key = "receivedParked." + group + "." + row.getString("mac");
            JSONObject previous = new JSONObject(prefs.getString(key, "{}"));
            if (previous.optLong("at") < row.getLong("at") && !prefs.edit().putString(key, row.toString()).commit()) {
                throw new IllegalStateException("Ladestand konnte nicht übernommen werden.");
            }
            RollerStore.get(context).acceptParked(row);
        } else {
            SharedPreferences prefs = store(context);
            String id = "received." + group + "." + peer + "." + key(row);
            if (!prefs.contains(id)) {
                SharedPreferences.Editor edit = prefs.edit().putString(id, row.toString());
                appendRecent(prefs, edit, group, row);
                if (!edit.commit()) throw new IllegalStateException("Fahrt konnte nicht gespeichert werden.");
            }
        }
        return new JSONObject().put("accepted", true);
    }

    private static void appendRecent(SharedPreferences prefs, SharedPreferences.Editor edit,
                                     String scope, JSONObject row) throws JSONException {
        String key = "recent." + scope;
        JSONArray old = new JSONArray(prefs.getString(key, "[]"));
        ArrayList<JSONObject> rides = new ArrayList<>();
        rides.add(row);
        for (int i = 0; i < old.length(); i++) {
            JSONObject candidate = old.getJSONObject(i);
            if (candidate.optLong("start") != row.getLong("start") || !candidate.optString("mac").equals(row.optString("mac"))) {
                rides.add(candidate);
            }
        }
        rides.sort((a, b) -> Long.compare(b.optLong("end"), a.optLong("end")));
        JSONArray latest = new JSONArray();
        for (int i = 0; i < Math.min(rides.size(), 12); i++) latest.put(rides.get(i));
        edit.putString(key, latest.toString());
    }

    static JSONObject archive(Context context, JSONObject roller) throws JSONException {
        LanSync lan = LanSync.get(context);
        String group = lan.host() ? lan.plantId() : "local";
        SharedPreferences prefs = store(context);
        if(roller.optJSONObject("profile")!=null)ChargeDiary.display(context,prefs,group,roller);
        roller.put("rideSummary", new JSONArray(prefs.getString("recent." + group, "[]")));
        if (lan.host()) {
            String mac = roller.getJSONObject("profile").optString("mac");
            JSONObject parked = new JSONObject(prefs.getString("receivedParked." + group + "." + mac, "{}"));
            JSONObject last = roller.optJSONObject("lastKnown");
            if (parked.optLong("at") > (last == null ? 0 : last.optLong("at"))) roller.put("lastKnown", parked);
        }
        return roller;
    }

    static String annotate(Context context, String snapshot) {
        try {
            JSONObject roller = new JSONObject(snapshot);
            JSONObject profile = roller.optJSONObject("profile");
            if (profile == null) return snapshot;
            String mac = profile.optString("mac");
            ChargeDiary.display(context,store(context),"local",roller);
            JSONObject candidate = new JSONObject(store(context).getString("local.parked." + mac, "{}"));
            JSONObject last = roller.optJSONObject("lastKnown");
            if (candidate.optLong("at") > (last == null ? 0 : last.optLong("at"))) {
                roller.put("lastKnown", candidate);
            }
            return roller.toString();
        } catch (JSONException e) {
            return snapshot;
        }
    }

    private static String key(JSONObject data) throws JSONException {
        String id = data.getString("type") + "." + data.getString("mac");
        return !"parked".equals(data.getString("type")) ? id + "." + data.getLong("start") : id;
    }

    static JSONObject checked(JSONObject data) throws JSONException {
        String address = data.getString("mac").toUpperCase(Locale.ROOT);
        if (!address.matches(MAC)) throw new IllegalArgumentException("Ungültige BMS-Adresse.");
        String type = data.getString("type");
        JSONObject row = new JSONObject().put("type", type).put("mac", address);
        if(type.equals("charge"))return ChargeDiary.checked(data,row);
        if (type.equals("parked")) {
            long at = data.getLong("at");
            int soc = data.getInt("soc");
            if (at <= 0 || at > System.currentTimeMillis() + 120000 || soc < 0 || soc > 100) {
                throw new IllegalArgumentException("Ungültiger Roller-Ladestand.");
            }
            String source = data.optString("source").startsWith("ScootPit") ? "ScootPit · Abstellstand" : "Fahr-Cockpit · Abstellstand";
            return row.put("at", at).put("soc", soc).put("source", source);
        }
        if (!type.equals("ride")) throw new IllegalArgumentException("Unbekannte Roller-Meldung.");
        long start = data.getLong("start"), end = data.getLong("end");
        if (start <= 0 || end < start || end > System.currentTimeMillis() + 120000) {
            throw new IllegalArgumentException("Ungültiger Fahrtzeitraum.");
        }
        String profile = data.getString("profile");
        if (profile.length() > 80) throw new IllegalArgumentException("Ungültiges Rollerprofil.");
        row.put("profile", profile).put("start", start).put("end", end);
        for (String field : new String[]{"distance", "energy", "maxSpeed", "ascent", "moving", "stopped", "peakPower"}) {
            double value = data.getDouble(field);
            if (!Double.isFinite(value) || value < 0) throw new IllegalArgumentException("Ungültiger Fahrtwert.");
            row.put(field, value);
        }
        return row;
    }

    static synchronized boolean label(Context c,long start,String origin)throws Exception{
        String mac=configuredMac(c);
        JSONObject row=new JSONObject(store(c).getString("local.charge."+mac+"."+start,"{}"));
        if(!row.has("start"))return false;
        return record(c,row.put("origin",origin).put("revision",System.currentTimeMillis()));
    }

    static void schedule(Context context) {
        JobScheduler scheduler = context.getSystemService(JobScheduler.class);
        if (scheduler == null || scheduler.getPendingJob(SYNC_JOB) != null) return;
        JobInfo job = new JobInfo.Builder(SYNC_JOB, new ComponentName(context, RideSyncJobService.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setBackoffCriteria(15000, JobInfo.BACKOFF_POLICY_EXPONENTIAL)
                .setPersisted(true).build();
        scheduler.schedule(job);
    }

    static boolean flush(Context context) throws Exception {
        LanSync lan = LanSync.get(context);
        String group = lan.rideGroup();
        if (group.isEmpty()) return true;
        String prefix = PENDING + group + ".";
        SharedPreferences prefs = store(context);
        ArrayList<String> keys = new ArrayList<>();
        for (String key : prefs.getAll().keySet()) if (key.startsWith(prefix)) keys.add(key);
        Collections.sort(keys);
        for (String key : keys) {
            if (Thread.currentThread().isInterrupted()) return false;
            String sent = prefs.getString(key, "");
            if (sent.isEmpty()) continue;
            if (!lan.sendRide(group, new JSONObject(sent)).optBoolean("accepted")) return false;
            synchronized (RideExchange.class) {
                if (sent.equals(prefs.getString(key, "")) && !prefs.edit().remove(key).commit()) return false;
            }
        }
        for (String key : prefs.getAll().keySet()) if (key.startsWith(prefix)) return false;
        return true;
    }
}
