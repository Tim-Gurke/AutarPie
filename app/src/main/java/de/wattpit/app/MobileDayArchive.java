package de.wattpit.app;

import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import org.json.*;
import java.time.*;

/** Compact derived values for the weather cards, isolated by measurement history and devices. */
final class MobileDayArchive {
    static void create(SQLiteDatabase db){
        db.execSQL("CREATE TABLE IF NOT EXISTS mobile_day_results(owner TEXT NOT NULL,day TEXT NOT NULL,payload TEXT NOT NULL,PRIMARY KEY(owner,day))");
    }

    static JSONArray read(SQLiteDatabase db,String owner)throws JSONException{
        JSONArray rows=new JSONArray();
        try(Cursor cursor=db.rawQuery("SELECT payload FROM mobile_day_results WHERE owner=? ORDER BY day DESC LIMIT 1096",new String[]{owner})){
            while(cursor.moveToNext())rows.put(new JSONObject(cursor.getString(0)));
        }
        return rows;
    }

    static JSONObject day(SQLiteDatabase db,String owner,String day)throws JSONException{
        try(Cursor cursor=db.rawQuery("SELECT payload FROM mobile_day_results WHERE owner=? AND day=?",new String[]{owner,day})){
            return cursor.moveToFirst()?new JSONObject(cursor.getString(0)):null;
        }
    }

    static void save(SQLiteDatabase db,String owner,JSONObject row)throws JSONException{
        String day=row.getString("day");
        db.execSQL("INSERT OR REPLACE INTO mobile_day_results(owner,day,payload) VALUES(?,?,?)",
            new Object[]{owner,day,row.toString()});
        db.delete("mobile_day_results","day<?",new String[]{LocalDate.now(ZoneOffset.UTC).minusDays(1096).toString()});
    }

    private MobileDayArchive(){}
}
