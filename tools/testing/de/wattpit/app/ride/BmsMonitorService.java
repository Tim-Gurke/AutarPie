package de.wattpit.app.ride;

import android.content.Context;

/** No cockpit service runs in the storage and LAN test process. */
public final class BmsMonitorService {
    private BmsMonitorService() {}

    public static boolean restoreReadiness(Context context) {
        return false;
    }

    static boolean selects(String mac) {
        return false;
    }
}
