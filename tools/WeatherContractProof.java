package de.wattpit.app;

import org.json.*;
import java.nio.file.*;
import java.time.*;
import java.util.*;

/** Replays public Berlin API responses through the production network-response parsers. */
final class WeatherContractProof {
    private static void check(boolean value,String text){if(!value)throw new AssertionError(text);System.out.println("PASS "+text);}
    static void weatherPlace(Repository repo)throws Exception{
        String setup="{\"version\":1,\"groups\":{\"mobile\":{\"active\":true,\"azimuth\":157.5,\"shade\":[0,1,2]}}}";
        JSONObject original=WeatherClient.checkedPlace(new JSONObject().put("name","Testort").put("latitude",50).put("longitude",10));
        JSONObject cache=new JSONObject().put("place",original).put("updated",1000);
        repo.prefs.edit().putString("solar-setup-v1",setup).putString("weatherPlace",original.toString()).putString("weatherCache",cache.toString()).commit();
        android.content.SharedPreferences.Editor edit=repo.prefs.edit();
        JSONObject renamed=new JSONObject(original.toString()).put("name","GPS · Testort");
        WeatherClient.storePlace(repo,edit,renamed);edit.commit();
        check(new JSONObject(repo.prefs.getString("weatherCache","{}")).getLong("updated")==1000,"a name correction keeps the original weather issue time");
        edit=repo.prefs.edit();WeatherClient.storePlace(repo,edit,new JSONObject(original.toString()).put("latitude",51));edit.commit();
        check(!repo.prefs.contains("weatherCache")&&setup.equals(repo.prefs.getString("solar-setup-v1","")),"changing weather coordinates withdraws the other location's forecast and preserves the physical setup");
        WeatherClient.place(repo,new JSONObject().put("off",true));
        check(!repo.prefs.contains("weatherPlace")&&setup.equals(repo.prefs.getString("solar-setup-v1","")),"disabling weather keeps the direction, shadow and mobile circuit state");
    }
    static void run(Path fixtures,Path output)throws Exception{
        JSONObject raw=new JSONObject(Files.readString(fixtures.resolve("berlin-2026-10-24-base.json"))),tilted=new JSONObject(Files.readString(fixtures.resolve("berlin-2026-10-24-tilted.json")));
        JSONObject weather=WeatherClient.timeline(raw).put("place",new JSONObject().put("name","Öffentlicher Testort Berlin").put("latitude",52.52).put("longitude",13.41)).put("updated",Instant.parse("2026-10-24T08:27:00Z").toEpochMilli())
            .put("solar",new JSONArray().put(WeatherClient.irradiance("35:0",tilted)));
        JSONArray days=weather.getJSONArray("days"),windows=weather.getJSONArray("windows"),hours=weather.getJSONArray("hours");Set<String> unique=new HashSet<>();ZoneId zone=ZoneId.of(weather.getString("timezone"));LocalDate previous=null;int index=-1;
        for(int i=0;i<days.length();i++){LocalDate date=LocalDate.parse(days.getJSONObject(i).getString("day"));check(previous==null||date.equals(previous.plusDays(1)),"provider day "+date+" remains consecutive across the offset change");unique.add(date.toString());previous=date;if(date.equals(LocalDate.of(2026,10,25)))index=i;}
        check(days.length()==22&&unique.size()==22&&index>=0,"all 22 recorded provider days remain unique, including Sunday 25 October");
        check(weather.getInt("version")==5&&weather.getInt("utcOffsetSeconds")==7200,"new cache retains the provider's fixed response offset");
        long from=windows.getJSONObject(index*3).getLong("from"),to=windows.getJSONObject(index*3+2).getLong("to");int count=0,two=0;
        for(int i=0;i<hours.length();i++){long t=hours.getJSONObject(i).getLong("t");if(t>from&&t<=to){count++;if(Instant.ofEpochMilli(t-1800000L).atZone(zone).getHour()==2)two++;}}
        check(to-from==25*3600000L&&count==25&&two==2,"real hourly timestamps retain both autumn 02:00 hours in one 25-hour Sunday");
        for(int i=index-1;i<index+13;i++){long a=windows.getJSONObject(i*3).getLong("from"),b=windows.getJSONObject(i*3+2).getLong("to");int found=0;JSONArray values=weather.getJSONArray("solar").getJSONObject(0).getJSONArray("values");for(int j=0;j<values.length();j++){JSONObject v=values.getJSONObject(j);if(v.getLong("t")>a&&v.getLong("t")<=b&&!v.isNull("v"))found++;}check(found==(b-a)/3600000L,"complete recorded irradiance remains available for "+days.getJSONObject(i).getString("day"));}
        JSONObject extended=new JSONObject(raw.toString()),extendedDaily=extended.getJSONObject("daily"),extendedHourly=extended.getJSONObject("hourly");
        extendedDaily.put("precipitation_sum",new JSONArray().put(index,0));
        extendedDaily.put("wind_speed_10m_max",new JSONArray().put(index,25));
        extendedDaily.put("wind_gusts_10m_max",new JSONArray().put(index,48));
        JSONArray cloud=new JSONArray(),timestamps=extendedHourly.getJSONArray("time");int missingCloud=-1;
        for(int i=0;i<timestamps.length();i++){
            long time=timestamps.getLong(i)*1000L;
            cloud.put(time==from?100:25);
            if(time==from)missingCloud=i;
        }
        check(missingCloud>=0,"the recorded data cover the beginning of the autumn day");
        extendedHourly.put("cloud_cover",cloud);
        JSONObject details=WeatherClient.timeline(extended).getJSONArray("days").getJSONObject(index);
        check(details.getDouble("precipitation")==0&&details.getDouble("wind")==25&&details.getDouble("gust")==48,"zero precipitation, steady wind and gusts remain distinct");
        check(details.getDouble("cloud")==28,"cloud cover weights every real hour of the autumn day");
        extendedHourly.put("temperature_2m",new JSONArray().put(missingCloud,-2.5));
        extendedHourly.put("wind_speed_10m",new JSONArray().put(missingCloud,12));
        extendedHourly.put("wind_gusts_10m",new JSONArray().put(missingCloud,29));
        JSONArray localHours=WeatherClient.timeline(extended,from).getJSONArray("weatherHours");
        JSONObject localHour=null;
        for(int i=0;i<localHours.length();i++)if(localHours.getJSONObject(i).getLong("t")==from)localHour=localHours.getJSONObject(i);
        check(localHours.length()<=72&&localHour!=null&&localHour.getDouble("temperature")==-2.5&&localHour.getDouble("wind")==12&&localHour.getDouble("gust")==29,
            "compact local-hour payload keeps signed temperature and separates wind from gusts");

        cloud.put(missingCloud,JSONObject.NULL);
        check(WeatherClient.timeline(extended).getJSONArray("days").getJSONObject(index).isNull("cloud"),"incomplete hourly cloud cover cannot imply a full-day average");
        JSONObject modelDaily=new JSONObject(extendedDaily.toString());
        modelDaily.put("temperature_2m_mean_icon_seamless",new JSONArray().put(index,-2));
        modelDaily.put("temperature_2m_mean_ecmwf_ifs025",new JSONArray().put(index,2));
        modelDaily.put("temperature_2m_mean_ncep_gfs_seamless",new JSONArray().put(index,JSONObject.NULL));
        JSONObject modelResponse=new JSONObject().put("daily",modelDaily).put("timezone","Europe/Berlin").put("utc_offset_seconds",7200);
        JSONObject mixed=new JSONObject(weather.toString());
        check(WeatherModelMix.mergeDays(mixed,modelResponse),"explicit individual NOAA, DWD and ECMWF data are optional");
        JSONObject mixedDay=mixed.getJSONArray("days").getJSONObject(index),spread=mixedDay.getJSONObject("modelSpread").getJSONObject("temperature");
        check(mixedDay.getDouble("temperature")==0&&spread.getDouble("min")==-2&&spread.getDouble("max")==2&&spread.getJSONArray("sources").length()==2,
            "model mean and span count only the available forecasts on the correct local date");
        JSONObject modelHour=new JSONObject().put("hourly",new JSONObject().put("time",new JSONArray().put(from/1000).put(from/1000+3600))
            .put("global_tilted_irradiance_icon_seamless",new JSONArray().put(0).put(456))
            .put("global_tilted_irradiance_ncep_gfs_seamless",new JSONArray().put(JSONObject.NULL).put(530)));
        JSONArray models=WeatherModelMix.irradiance(modelHour);
        check(models.length()==2&&models.getJSONObject(0).getJSONArray("values").getDouble(0)==0&&models.getJSONObject(1).getJSONArray("values").isNull(0),
            "compacted model radiation preserves the difference between zero and missing");
        // Keep failures explicit rather than accepting duplicate or skipped provider labels.
        JSONObject broken=new JSONObject(raw.toString());broken.getJSONObject("daily").getJSONArray("time").put(index+1,broken.getJSONObject("daily").getJSONArray("time").getLong(index));boolean rejected=false;
        try{WeatherClient.timeline(broken);}catch(Exception expected){rejected=true;}check(rejected,"duplicate provider days are rejected before entering the cache");
        Files.writeString(output,weather.toString());
    }
}
