package de.wattpit.app;

import android.database.sqlite.SQLiteDatabase;
import java.time.*;
import java.util.*;
import org.json.*;

/** Synthetic high-cadence history. Run in a separate JVM with a fixed heap, no Android build. */
public final class PlanningMemoryProof {
    public static void main(String[] args) throws Exception {
        System.setProperty("wattpit.test.database", args[0]);
        ZoneId zone = ZoneId.of("Europe/Berlin");
        LocalDate first = LocalDate.of(2025, 10, 23);
        int days = Integer.parseInt(args[1]);
        long start = first.atStartOfDay(zone).toInstant().toEpochMilli();
        long end = first.plusDays(days).atStartOfDay(zone).toInstant().toEpochMilli();
        JSONObject weather = new JSONObject().put("timezone", zone.getId());
        try (HistoryDb history = new HistoryDb(null)) {
            SQLiteDatabase db = history.getWritableDatabase();
            // The samples straddle midnight. A one-hour radio outage must remain unknown.
            long gap = first.plusDays(2).atStartOfDay(zone).toInstant().toEpochMilli();
            db.execSQL("WITH RECURSIVE ticks(t) AS (SELECT ? UNION ALL SELECT t+1000 FROM ticks WHERE t<?) "+
                "INSERT INTO readings(ts,device,kind,origin,period,voltage,current,power) "+
                "SELECT t,'sh','shunt','live',1,12,-1,-12 FROM ticks WHERE t<? OR t>?",
                new Object[]{start-500,end+10000,gap,gap+3600000});
            db.execSQL("INSERT INTO readings(ts,device,kind,origin,period,solar,state,voltage,current,error) "+
                "SELECT ts,'pv','solar','live',10,6,3,12,0.5,0 FROM readings WHERE device='sh' AND ts%10000=9500");
            JSONArray rows = history.planningObservations(start,end,weather,"pv","sh",Arrays.asList(start+123456L));
            if (rows.length()!=3*days) throw new AssertionError("Wrong day count");
            long covered=0, cursor=start;
            double wh=0;
            for (int i=0;i<rows.length();i++) {
                JSONObject row=rows.getJSONObject(i);
                if (row.getLong("from")!=cursor || row.getInt("slot")!=i%3) throw new AssertionError("Bad boundary");
                long next=row.getLong("to");
                covered+=Math.round(row.getDouble("coverage")*(next-cursor));
                wh+=row.getDouble("consumption");
                cursor=next;
            }
            long expected=end-start-3610000L;
            if (cursor!=end || covered!=expected || Math.abs(wh-18*expected/3600000.0)>1e-4)
                throw new AssertionError("Coverage or energy changed: "+covered+" "+expected+" "+wh);
            System.out.println("PASS "+days+" days, "+rows.length()+" bins, "+covered+" ms, "+wh+" Wh, heap "+Runtime.getRuntime().maxMemory());
        }
    }
}
