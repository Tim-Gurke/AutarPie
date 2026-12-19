package de.wattpit.app.ride;

import android.os.Bundle;
import android.os.SystemClock;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Mediates access if both the built-in cockpit and the plant reader run on the same handset. */
public final class LocalBms {
    private static final BmsLinkLease LEASE = new BmsLinkLease();
    private static final String PLANT_READER = "autarpie-local-plant-reader";
    private static String packetMac = "";
    private static byte[] packet;
    private static long packetAt;
    private static long packetElapsed;

    private LocalBms() {}

    static void internal(boolean running) {
        LEASE.internal(running, SystemClock.elapsedRealtime());
        if (!running) clear();
    }

    static boolean mayConnect() { return LEASE.internalAllowed(SystemClock.elapsedRealtime()); }
    static boolean interested(String mac) { return LEASE.interestedIn(mac, SystemClock.elapsedRealtime()); }

    static synchronized void publish(String mac, byte[] frame) {
        packetMac = mac;
        packet = frame.clone();
        packetAt = System.currentTimeMillis();
        packetElapsed = SystemClock.elapsedRealtime();
    }

    static synchronized void clear() {
        // Retain the last measured packet for the display only.
        packetElapsed = 0;
    }

    private static boolean fresh(long now) {
        return packetElapsed > 0 && now >= packetElapsed && now - packetElapsed <= 8000;
    }

    public static synchronized String displayReading() {
        BmsPacket reading = BmsPacket.decode(packet);
        if (reading == null || packetMac.isEmpty()) return "{}";
        try {
            JSONObject result = new JSONObject().put("mac", packetMac).put("at", packetAt)
                    .put("fresh", fresh(SystemClock.elapsedRealtime()))
                    .put("current", reading.current).put("remainingAh", reading.remainingAh)
                    .put("fullAh", reading.fullAh);
            if (reading.soc >= 0) result.put("soc", reading.soc);
            if (reading.voltage > 0) {
                result.put("voltage", reading.voltage).put("power", reading.current * reading.voltage);
            }
            JSONArray temperatures = new JSONArray();
            for (double value : reading.temperatures) temperatures.put(value);
            return result.put("temperatures", temperatures).toString();
        } catch (JSONException ignored) {
            return "{}";
        }
    }

    public static boolean owns(String mac) {
        return LEASE.internal() && BmsMonitorService.selects(mac);
    }

    public static boolean plantMayConnect(String mac) {
        if (!BmsMonitorService.selects(mac)) return true;
        return LEASE.acquire(PLANT_READER, SystemClock.elapsedRealtime());
    }

    public static void plantReleased() { LEASE.release(PLANT_READER, SystemClock.elapsedRealtime()); }

    public static synchronized Bundle plantReading(String mac) {
        long now = SystemClock.elapsedRealtime();
        LEASE.interested(mac, now);
        Bundle out = new Bundle();
        if (packet != null && mac.equalsIgnoreCase(packetMac) && fresh(now)) {
            out.putByteArray("frame", packet.clone());
            out.putLong("at", packetAt);
            out.putLong("elapsed", packetElapsed);
            out.putString("mac", packetMac);
        }
        return out;
    }
}
