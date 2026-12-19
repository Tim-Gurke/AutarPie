package de.wattpit.app;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import java.io.IOException;
import java.time.*;
import java.util.*;
import org.json.*;

/** Fetch weather on an online display and commit it on the paired collector. */
final class WeatherRelay {
    private static final String DAILY="weather_code,sunshine_duration,sunrise,sunset,shortwave_radiation_sum,temperature_2m_mean,temperature_2m_min,temperature_2m_max,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max";

    static boolean online(Context context){
        ConnectivityManager manager=context.getSystemService(ConnectivityManager.class);
        if(manager==null)return false;
        NetworkCapabilities capabilities=manager.getNetworkCapabilities(manager.getActiveNetwork());
        return capabilities!=null&&capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            &&capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
    }

    private static String coordinates(JSONObject location)throws Exception{
        JSONObject checked=WeatherClient.checkedPlace(location);
        return "latitude="+checked.getDouble("latitude")+"&longitude="+checked.getDouble("longitude")+"&timeformat=unixtime&timezone=auto";
    }

    private static boolean sameLocation(JSONObject a,JSONObject b){
        return a!=null&&b!=null&&a.optDouble("latitude")==b.optDouble("latitude")&&a.optDouble("longitude")==b.optDouble("longitude");
    }

    static JSONObject state(Repository repo)throws JSONException{
        String equipment=repo.prefs.getString("equipment-v1","{\"version\":1,\"groups\":[]}"),setup=repo.prefs.getString("solar-setup-v1","{}");
        JSONObject place=new JSONObject(repo.prefs.getString("weatherPlace","{}")),cache=new JSONObject(repo.prefs.getString("weatherCache","{}"));
        String signature=equipment+"|"+setup;
        return new JSONObject().put("place",place).put("equipment",new JSONObject(equipment)).put("setup",new JSONObject(setup))
            .put("signature",signature).put("fresh",sameLocation(place,cache.optJSONObject("place"))&&WeatherClient.current(cache,signature,14,"",System.currentTimeMillis()));
    }

    static JSONObject downloadForecast(JSONObject state)throws Exception{
        JSONObject place=state.getJSONObject("place"),equipment=state.getJSONObject("equipment"),setup=SolarPlanning.checked(state.getJSONObject("setup"),equipment);
        long now=System.currentTimeMillis();
        String base="https://api.open-meteo.com/v1/forecast?"+coordinates(place)+"&forecast_days=16&past_days=14";
        String hourly="shortwave_radiation,sunshine_duration,cloud_cover,temperature_2m,precipitation,wind_speed_10m,wind_gusts_10m,weather_code";
        JSONObject cache=WeatherClient.timeline(WeatherClient.get(base+"&daily="+DAILY+"&hourly="+hourly),now);
        Set<String> geometries=new LinkedHashSet<>();
        JSONArray groups=equipment.getJSONArray("groups"),series=new JSONArray();
        for(int i=0;i<groups.length();i++){
            JSONObject group=groups.getJSONObject(i);
            String geometry=SolarPlanning.geometry(group,setup.getJSONObject("groups").getJSONObject(group.getString("id")));
            if(geometry!=null)geometries.add(geometry);
        }
        for(String geometry:geometries)try{series.put(irradiance(base,geometry).put("updated",now));}catch(Exception ignored){}
        return cache.put("route","display").put("version",5).put("forecastDays",16).put("pastDays",14).put("updated",now).put("geometryAttempt",now)
            .put("partial",series.length()<geometries.size()).put("signature",state.getString("signature")).put("place",place).put("solar",series);
    }

    private static JSONObject irradiance(String url,String geometry)throws Exception{
        if(!geometry.matches("[0-9.]+:-?[0-9.]+"))throw new IllegalArgumentException();
        String[] parts=geometry.split(":");
        return WeatherClient.irradiance(geometry,WeatherClient.get(url+"&hourly=global_tilted_irradiance&tilt="+parts[0]+"&azimuth="+parts[1]));
    }

    static synchronized JSONObject acceptForecast(Repository repo,SolarPlanning planning,JSONObject cache)throws Exception{
        JSONObject configured=state(repo);
        long now=System.currentTimeMillis(),updated=cache.getLong("updated");
        if(!sameLocation(configured.getJSONObject("place"),cache.optJSONObject("place"))||!configured.getString("signature").equals(cache.optString("signature"))
            ||updated>now+120000||updated<now-3600000||cache.optJSONArray("solar")==null||cache.getJSONArray("solar").length()>32
            ||cache.optJSONArray("days")==null||cache.getJSONArray("days").length()>40||cache.optJSONArray("hours")==null)return rejected();
        JSONObject old=new JSONObject(repo.prefs.getString("weatherCache","{}"));
        if(old.optLong("updated")>updated)return rejected();
        if(old.optLong("updated")==updated){
            // Only enrich the exact relay generation. Never resurrect an older forecast.
            if(!"display".equals(old.optString("route")) || !"display".equals(cache.optString("route"))
                    || cache.optLong("modelMixAt")<=old.optLong("modelMixAt"))return rejected();
        }
        if(!repo.prefs.edit().putString("weatherCache",cache.toString()).remove("weatherError").commit())throw new IOException();
        planning.captureNative();
        return new JSONObject().put("accepted",true);
    }

    static JSONObject trendState(Repository repo)throws Exception{
        JSONObject state=state(repo),equipment=state.getJSONObject("equipment"),place=state.getJSONObject("place");
        Set<String> geometries=WeatherClient.trendGeometries(equipment,SolarPlanning.checked(state.getJSONObject("setup"),equipment));
        JSONObject old=new JSONObject(repo.prefs.getString("weatherTrend","{}"));
        long age=System.currentTimeMillis()-old.optLong("updated");
        return new JSONObject().put("place",place).put("geometries",new JSONArray(geometries)).put("signature",geometries.toString())
            .put("fresh",sameLocation(place,old.optJSONObject("place"))&&geometries.toString().equals(old.optString("geometrySignature"))
                &&age>=0&&age<(old.optBoolean("solarPartial")?900000L:86400000L));
    }

    static JSONObject acceptTrend(Repository repo,JSONObject trend)throws Exception{
        JSONObject state=trendState(repo);long updated=trend.getLong("updated"),now=System.currentTimeMillis();
        if(updated>now+120000||updated<now-3600000||!sameLocation(state.getJSONObject("place"),trend.optJSONObject("place"))
            ||!state.getString("signature").equals(trend.optString("geometrySignature"))||trend.optJSONObject("data")==null)return rejected();
        JSONObject old=new JSONObject(repo.prefs.getString("weatherTrend","{}"));
        if(old.optLong("updated")>=updated)return new JSONObject().put("accepted",true);
        if(!repo.prefs.edit().putString("weatherTrend",trend.toString()).remove("weatherTrendError").commit())throw new IOException();
        return new JSONObject().put("accepted",true);
    }

    static JSONObject need(SolarPlanning planning,String date)throws Exception{
        LocalDate day=LocalDate.parse(date);
        ZoneId zone=planning.weatherZone();
        LocalDate today=LocalDate.now(zone);
        if(day.isBefore(today.minusDays(1096))||day.isAfter(today))throw new IllegalArgumentException();
        long from=day.atStartOfDay(zone).toInstant().toEpochMilli();
        long to=Math.min(System.currentTimeMillis(),day.plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli());
        planning.display.archiveWeather();
        return new JSONObject().put("day",date).put("zone",zone.getId()).put("tasks",planning.display.missingWeather(from,to));
    }

    static JSONObject downloadHistory(JSONObject need)throws Exception{
        String date=need.getString("day");
        JSONArray tasks=need.getJSONArray("tasks"),packets=new JSONArray();
        HashMap<String,JSONObject> byPlace=new HashMap<>();
        for(int i=0;i<Math.min(tasks.length(),12);i++){
            JSONObject task=tasks.getJSONObject(i),place=task.getJSONObject("place");String loc=coordinates(place),geometry=task.getString("geometry");
            String url="https://archive-api.open-meteo.com/v1/archive?"+loc+"&start_date="+date+"&end_date="+LocalDate.parse(date).plusDays(1)+"&models=ecmwf_ifs";
            try{
                JSONObject packet=byPlace.get(loc);
                if(packet==null){
                    JSONObject timeline=WeatherClient.timeline(WeatherClient.get(url+"&daily="+DAILY+"&hourly=shortwave_radiation"),System.currentTimeMillis());
                    packet=new JSONObject().put("place",place).put("timezone",timeline.getString("timezone")).put("days",timeline.getJSONArray("days")).put("solar",new JSONArray());
                    byPlace.put(loc,packet);packets.put(packet);
                }
                packet.getJSONArray("solar").put(irradiance(url,geometry));
            }catch(Exception ignored){/* Incomplete input remains eligible for the bounded next-day check. */}
        }
        return new JSONObject().put("day",date).put("packets",packets);
    }

    static JSONObject acceptHistory(SolarPlanning planning,JSONObject payload)throws Exception{
        String date=payload.getString("day");
        JSONArray tasks=need(planning,date).getJSONArray("tasks"),packets=payload.getJSONArray("packets");
        if(packets.length()>12)throw new IllegalArgumentException();
        ZoneId zone=planning.weatherZone();LocalDate day=LocalDate.parse(date);
        long from=day.atStartOfDay(zone).toInstant().toEpochMilli(),end=day.plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli();
        for(int i=0;i<packets.length();i++){
            JSONObject packet=packets.getJSONObject(i),site=packet.getJSONObject("place");
            JSONArray series=packet.getJSONArray("solar"),approved=new JSONArray();
            for(int j=0;j<series.length();j++){
                JSONObject row=series.getJSONObject(j);String geometry=row.getString("geometry");boolean authorized=false;
                for(int k=0;k<tasks.length();k++){
                    JSONObject task=tasks.getJSONObject(k);
                    if(sameLocation(site,task.getJSONObject("place"))&&geometry.equals(task.getString("geometry")))authorized=true;
                }
                if(!authorized)continue;
                JSONArray values=row.getJSONArray("values"),selected=new JSONArray();
                for(int k=0;k<values.length();k++){
                    JSONObject point=values.getJSONObject(k);long time=point.getLong("t");
                    if(time>from&&time<=end+3600000L)selected.put(point);
                }
                if(selected.length()<=26)approved.put(new JSONObject().put("geometry",geometry).put("values",selected));
            }
            planning.display.archiveWeather(new JSONObject().put("place",site).put("timezone",packet.getString("timezone"))
                .put("days",packet.getJSONArray("days")).put("solar",approved),true);
        }
        return new JSONObject().put("accepted",true).put("covered",need(planning,date).getJSONArray("tasks").length()==0);
    }

    private static JSONObject rejected()throws JSONException{return new JSONObject().put("accepted",false);}
    private WeatherRelay(){}
}
