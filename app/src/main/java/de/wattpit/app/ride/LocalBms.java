package de.wattpit.app.ride;

import android.os.Bundle;
import android.os.SystemClock;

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
        packet = null;
        packetAt = packetElapsed = 0;
        packetMac = "";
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
        if (packet != null && mac.equalsIgnoreCase(packetMac) && now >= packetElapsed && now - packetElapsed <= 8000) {
            out.putByteArray("frame", packet.clone());
            out.putLong("at", packetAt);
            out.putLong("elapsed", packetElapsed);
            out.putString("mac", packetMac);
        }
        return out;
    }
}
