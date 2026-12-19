package de.wattpit.app;

import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import de.wattpit.app.core.ForecastTime;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;

/** Opt-in weather only. Energy data and device identifiers never enter requests. */
final class WeatherClient {
    private static final ExecutorService NETWORK=Executors.newSingleThreadExecutor();
    private static final ExecutorService MODELS=Executors.newSingleThreadExecutor();
    private static final AtomicBoolean BUSY=new AtomicBoolean();
    static JSONObject get(String url) throws Exception {
        URL target=new URL(url);
        if(!target.getProtocol().equals("https")||!(target.getHost().equals("api.open-meteo.com")||target.getHost().equals("geocoding-api.open-meteo.com")||target.getHost().equals("archive-api.open-meteo.com")||target.getHost().equals("seasonal-api.open-meteo.com")))throw new IOException();
        HttpURLConnection c=(HttpURLConnection)target.openConnection();c.setConnectTimeout(12000);c.setReadTimeout(15000);c.setInstanceFollowRedirects(false);c.setRequestProperty("Accept","application/json");
        try {
            if(c.getResponseCode()!=200)throw new IOException();
            try(InputStream input=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] b=new byte[4096];int n;while((n=input.read(b))!=-1){out.write(b,0,n);if(out.size()>1024*1024)throw new IOException();}
                return new JSONObject(out.toString(StandardCharsets.UTF_8.name()));
            }
        }finally{c.disconnect();}
    }
    static JSONArray search(String query) throws Exception {
        if(query.trim().length()<2||query.length()>120)throw new IllegalArgumentException("Bitte einen Ort mit mindestens zwei Zeichen eingeben.");
        JSONObject result=get("https://geocoding-api.open-meteo.com/v1/search?count=6&language=de&name="+URLEncoder.encode(query.trim(),"UTF-8"));
        JSONArray out=new JSONArray(),places=result.optJSONArray("results");
        if(places!=null)for(int i=0;i<places.length();i++){
            JSONObject p=places.getJSONObject(i);String name=p.getString("name");
            if(!p.optString("admin1").isEmpty()&&!p.optString("admin1").equals(name))name+=", "+p.getString("admin1");
            if(!p.optString("country").isEmpty())name+=", "+p.getString("country");
            out.put(new JSONObject().put("name",name).put("latitude",p.getDouble("latitude")).put("longitude",p.getDouble("longitude")));
        }
        return out;
    }
    static void place(Repository repository,JSONObject input) throws Exception {
        boolean enabled=!input.optBoolean("off");
        android.content.SharedPreferences.Editor edit=repository.prefs.edit();
        storePlace(repository,edit,enabled?checkedPlace(input):null);
        if(!edit.commit())throw new IOException("Wetterort konnte nicht gespeichert werden.");
        SuppliesStore.recordSite(repository);
        if(enabled)refresh(repository,false);
        SuppliesWeather.refresh(repository,true);
    }
    static void storePlace(Repository repo,android.content.SharedPreferences.Editor edit,JSONObject place)throws Exception{
        SupplyLocations.storeConfirmedSite(repo,edit,place);
        if(place==null){
            edit.remove("weatherPlace").remove("weatherCache").remove("weatherError").remove("weatherTrend").remove("weatherTrendError");
            return;
        }
        JSONObject previous=new JSONObject(repo.prefs.getString("weatherPlace","{}"));
        edit.putString("weatherPlace",place.toString());
        if(previous.optDouble("latitude")!=place.getDouble("latitude")||previous.optDouble("longitude")!=place.getDouble("longitude")){
            edit.remove("weatherCache").remove("weatherError").remove("weatherTrend").remove("weatherTrendError");
        }else if(!place.optString("name").equals(previous.optString("name"))){
            JSONObject cache=new JSONObject(repo.prefs.getString("weatherCache","{}"));
            if(cache.has("place"))edit.putString("weatherCache",cache.put("place",place).toString());
            JSONObject trend=new JSONObject(repo.prefs.getString("weatherTrend","{}"));
            if(previous.toString().equals(trend.optString("placeKey")))
                edit.putString("weatherTrend",trend.put("place",place).put("placeKey",place.toString()).toString());
        }
    }
    static JSONObject checkedPlace(JSONObject input)throws Exception{
        double lat=input.getDouble("latitude"),lon=input.getDouble("longitude");String name=input.getString("name").trim();
        if(!Double.isFinite(lat)||!Double.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||name.isEmpty()||name.length()>180)throw new IllegalArgumentException("Ungültiger Wetterort.");
        return new JSONObject().put("latitude",lat).put("longitude",lon).put("name",name);
    }
    static boolean current(JSONObject cached,String signature,int pastDays,String error,long now){
        long age=now-cached.optLong("updated");
        boolean retry=cached.optBoolean("partial")&&now-cached.optLong("geometryAttempt")>=15*60000L;
        return !retry&&error.isEmpty()&&cached.optInt("version")==5&&cached.optInt("forecastDays")>=16&&cached.optInt("pastDays",7)>=pastDays&&signature.equals(cached.optString("signature"))&&age>=0&&age<6*3600000L;
    }
    static boolean reusableTimeline(JSONObject cache,JSONObject place,int pastDays,long now){
        JSONObject old=cache.optJSONObject("place");
        long age=now-cache.optLong("updated");
        return old!=null&&old.optDouble("latitude")==place.optDouble("latitude")&&old.optDouble("longitude")==place.optDouble("longitude")&&
            age>=0&&age<6*3600000L&&cache.optInt("version")==5&&cache.optInt("forecastDays")>=16&&
            cache.optInt("pastDays",7)>=pastDays&&cache.optJSONArray("hours")!=null&&cache.optJSONArray("days")!=null&&cache.optJSONArray("weatherHours")!=null;
    }
    static void refresh(Repository repository,boolean force){
        String place=repository.prefs.getString("weatherPlace","");if(place.isEmpty()||!BUSY.compareAndSet(false,true))return;
        String equipment=repository.prefs.getString("equipment-v1","{\"version\":1,\"groups\":[]}"),setup=repository.prefs.getString("solar-setup-v1","{}");
        String signature=equipment+"|"+setup;
        NETWORK.execute(()->{
            try {
                JSONObject cached=new JSONObject(repository.prefs.getString("weatherCache","{}"));
                int pastDays=Math.max(14,pastDays(repository.prefs.getLong("planningWeatherSince",0),System.currentTimeMillis(),cached.optString("timezone","Europe/Berlin")));
                if(!force&&current(cached,signature,pastDays,repository.prefs.getString("weatherError",""),System.currentTimeMillis()))return;
                JSONObject p=new JSONObject(place);long updated=System.currentTimeMillis();
                String base="https://api.open-meteo.com/v1/forecast?latitude="+p.getDouble("latitude")+"&longitude="+p.getDouble("longitude")+"&forecast_days=16&past_days="+pastDays+"&timeformat=unixtime&timezone=auto";
                boolean reuse=!force&&reusableTimeline(cached,p,pastDays,updated);
                JSONObject cache=reuse?cached:timeline(get(base+"&daily=weather_code,sunshine_duration,sunrise,sunset,shortwave_radiation_sum,temperature_2m_mean,temperature_2m_min,temperature_2m_max,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max&hourly=shortwave_radiation,sunshine_duration,cloud_cover,temperature_2m,precipitation,wind_speed_10m,wind_gusts_10m,weather_code"),updated).put("forecastDays",16).put("updated",updated).put("pastDays",pastDays);
                java.util.LinkedHashMap<String,JSONObject> byGeometry=new java.util.LinkedHashMap<>();
                JSONArray previous=reuse?cache.optJSONArray("solar"):null;
                if(previous!=null)for(int i=0;i<previous.length();i++){
                    JSONObject row=previous.getJSONObject(i);
                    byGeometry.put(row.getString("geometry"),row);
                }
                JSONObject eq=new JSONObject(equipment),plan=SolarPlanning.checked(new JSONObject(setup),eq);JSONArray groups=eq.getJSONArray("groups");java.util.Set<String> requested=new java.util.LinkedHashSet<>();boolean partial=false;
                for(int i=0;i<groups.length();i++){
                    JSONObject g=groups.getJSONObject(i),setting=plan.getJSONObject("groups").getJSONObject(g.getString("id"));
                    // Keep the known mobile geometry after switching it off, for recent learning.
                    String geometry=SolarPlanning.geometry(g,setting);if(geometry==null||!requested.add(geometry)||byGeometry.containsKey(geometry))continue;
                    if(!place.equals(repository.prefs.getString("weatherPlace",""))||!setup.equals(repository.prefs.getString("solar-setup-v1","{}")))break;
                    try{
                        String[] angles=geometry.split(":");byGeometry.put(geometry,irradiance(geometry,get(base+"&hourly=global_tilted_irradiance&tilt="+angles[0]+"&azimuth="+angles[1])).put("updated",updated));
                    }catch(Exception e){partial=true;}
                }
                JSONArray series=new JSONArray();
                for(String geometry:requested)if(byGeometry.containsKey(geometry))series.put(byGeometry.get(geometry));
                for(String geometry:byGeometry.keySet())if(!requested.contains(geometry)&&series.length()<32)series.put(byGeometry.get(geometry));
                cache.put("signature",signature).put("place",p).put("solar",series).put("partial",partial).put("geometryAttempt",updated);
                if(place.equals(repository.prefs.getString("weatherPlace",""))&&equipment.equals(repository.prefs.getString("equipment-v1","{\"version\":1,\"groups\":[]}"))&&setup.equals(repository.prefs.getString("solar-setup-v1","{}"))){
                    if(!reuse)cache.put("route","direct");
                    String saved=cache.toString();
                    repository.prefs.edit().putString("weatherCache",saved).remove("weatherError").apply();
                    MODELS.execute(()->mixModels(repository,place,p,saved,requested));
                }
            }catch(Exception e){if(place.equals(repository.prefs.getString("weatherPlace","")))try{
                JSONObject saved=new JSONObject(repository.prefs.getString("weatherCache","{}"));
                if(!current(saved,signature,14,"",System.currentTimeMillis()))repository.prefs.edit().putString("weatherError","Solarvorschau gerade nicht erreichbar. Gespeicherte Daten bleiben verfügbar.").apply();
            }catch(JSONException ignored){}}
            finally {BUSY.set(false);if(!place.equals(repository.prefs.getString("weatherPlace",""))||!equipment.equals(repository.prefs.getString("equipment-v1","{\"version\":1,\"groups\":[]}"))||!setup.equals(repository.prefs.getString("solar-setup-v1","{}")))refresh(repository,false);}
        });
    }
    private static void mixModels(Repository repo,String place,JSONObject location,String original,java.util.Set<String> geometries){
        try{
            if(!currentMix(repo,place,original))return;
            JSONObject cache=new JSONObject(original);
            boolean changed=addModels(cache,location,geometries,()->currentMix(repo,place,original));
            if(changed&&currentMix(repo,place,original))repo.prefs.edit().putString("weatherCache",cache.toString()).apply();
        }catch(Exception unavailable){/* Optional model spread never blocks ordinary weather. */}
    }
    static void relayModels(Runnable task){ MODELS.execute(task); }
    static boolean addModels(JSONObject cache,JSONObject location,java.util.Set<String> geometries,
                             java.util.function.BooleanSupplier current)throws Exception{
            String base="https://api.open-meteo.com/v1/forecast?latitude="+location.getDouble("latitude")+"&longitude="+location.getDouble("longitude")
                +"&forecast_days=16&timeformat=unixtime&timezone=auto&models="+WeatherModelMix.QUERY;
            boolean changed=false;
            if(!cache.has("modelMixAt"))try{
                changed=WeatherModelMix.mergeDays(cache,get(base+"&daily="+WeatherModelMix.DAILY+"&hourly=cloud_cover"));
                if(changed)cache.put("modelMixAt",System.currentTimeMillis());
            }catch(Exception unavailable){/* The usual forecast is already available. */}
            JSONArray solar=cache.getJSONArray("solar");
            for(int i=0;i<solar.length();i++){
                JSONObject series=solar.getJSONObject(i);String geometry=series.getString("geometry");
                if(!geometries.contains(geometry)||series.has("models"))continue;
                if(!current.getAsBoolean())return false;
                try{
                    String[] angles=geometry.split(":");
                    JSONArray mix=WeatherModelMix.irradiance(get(base+"&hourly=global_tilted_irradiance&tilt="+angles[0]+"&azimuth="+angles[1]));
                    if(mix.length()>0){series.put("models",mix);changed=true;}
                }catch(Exception unavailable){/* Keep regular irradiance for this geometry. */}
            }
            if(changed)cache.put("modelMixAt",System.currentTimeMillis());
            return changed;
    }
    private static boolean currentMix(Repository repo,String place,String cache){
        return place.equals(repo.prefs.getString("weatherPlace",""))&&cache.equals(repo.prefs.getString("weatherCache",""));
    }
    private static final ExecutorService TREND_NETWORK=Executors.newSingleThreadExecutor();
    private static final AtomicBoolean TREND_BUSY=new AtomicBoolean();
    static void trend(Repository repository){
        String place=repository.prefs.getString("weatherPlace","");if(place.isEmpty()||!TREND_BUSY.compareAndSet(false,true))return;
        TREND_NETWORK.execute(()->{try{
            JSONObject previous=new JSONObject(repository.prefs.getString("weatherTrend","{}"));long now=System.currentTimeMillis();
            JSONObject p=new JSONObject(place),equipment=repository.equipment();
            JSONObject setup=SolarPlanning.checked(new JSONObject(repository.prefs.getString("solar-setup-v1","{}")),equipment);
            java.util.Set<String> geometries=trendGeometries(equipment,setup);
            String signature=geometries.toString();
            if(place.equals(previous.optString("placeKey"))&&signature.equals(previous.optString("geometrySignature"))&&
                now-previous.optLong("updated")<(previous.optBoolean("solarPartial")?15*60000L:24*3600000L))return;
            JSONObject trend=downloadTrend(p,place,geometries,now);
            if(place.equals(repository.prefs.getString("weatherPlace","")))repository.prefs.edit()
                .putString("weatherTrend",trend.toString()).remove("weatherTrendError").apply();
        }catch(Exception e){repository.prefs.edit().putString("weatherTrendError","Langfristtrend konnte nicht geladen werden. Letzten Datenstand prüfen.").apply();}finally{TREND_BUSY.set(false);}});
    }

    static java.util.Set<String> trendGeometries(JSONObject equipment,JSONObject setup)throws JSONException{
        java.util.Set<String> geometries=new java.util.TreeSet<>();
        JSONArray groups=equipment.getJSONArray("groups");
        for(int i=0;i<groups.length();i++){
            JSONObject group=groups.getJSONObject(i),config=setup.getJSONObject("groups").getJSONObject(group.getString("id"));
            String geometry=SolarPlanning.geometry(group,config);
            if(geometry!=null&&config.optBoolean("active"))geometries.add(geometry);
        }
        return geometries;
    }

    static JSONObject downloadTrend(JSONObject p,String place,java.util.Set<String> geometries,long now)throws Exception{
            String base="https://seasonal-api.open-meteo.com/v1/seasonal?latitude="+p.getDouble("latitude")+"&longitude="+p.getDouble("longitude")+"&forecast_days=46&models=ecmwf_ec46_ensemble_mean&timezone=auto";
            JSONObject data=get(base+"&daily=temperature_2m_mean,precipitation_sum,shortwave_radiation_sum,cloud_cover_mean,sunshine_duration");
            if(data.optJSONObject("daily")==null||data.getJSONObject("daily").optJSONArray("time")==null)throw new IOException("Trenddaten fehlen.");
            JSONArray solar=new JSONArray();
            for(String geometry:geometries){
                try{
                    String[] angles=geometry.split(":");
                    JSONObject series=get(base+"&timeformat=unixtime&temporal_resolution=hourly&hourly=global_tilted_irradiance&tilt="+angles[0]+"&azimuth="+angles[1]).getJSONObject("hourly");
                    solar.put(compactTrendSeries(geometry,series));
                }catch(Exception unavailable){/* Ordinary trend weather remains usable. */}
            }
            return new JSONObject().put("updated",now).put("placeKey",place).put("place",p)
                .put("source","Open-Meteo · ECMWF EC46").put("data",data).put("solar",solar)
                .put("geometrySignature",geometries.toString()).put("solarPartial",solar.length()<geometries.size());
    }
    static JSONObject compactTrendSeries(String geometry,JSONObject hourly)throws Exception{
        JSONArray times=hourly.getJSONArray("time"),values=hourly.getJSONArray("global_tilted_irradiance"),clean=new JSONArray();
        long from=times.getLong(0);
        if(times.length()!=values.length()||times.length()>46*25)throw new IOException("Unvollständige Trendstrahlung.");
        for(int i=0;i<times.length();i++){
            if(times.getLong(i)!=from+3600L*i)throw new IOException("Stündliche Trendstrahlung hat Lücken.");
            clean.put(finiteAt(values,i,1));
        }
        return new JSONObject().put("geometry",geometry).put("from",from*1000L).put("values",clean);
    }
    static int pastDays(long since,long now,String timezone){
        if(since<=0||since>now)return 7;java.time.ZoneId zone;try{zone=java.time.ZoneId.of(timezone);}catch(Exception e){zone=java.time.ZoneId.of("Europe/Berlin");}
        long days=java.time.temporal.ChronoUnit.DAYS.between(java.time.Instant.ofEpochMilli(since).atZone(zone).toLocalDate(),java.time.Instant.ofEpochMilli(now).atZone(zone).toLocalDate());
        return (int)Math.max(7,Math.min(92,days+1));
    }
    static JSONObject irradiance(String geometry,JSONObject result)throws Exception{
        JSONObject tilted=result.getJSONObject("hourly");JSONArray t=tilted.getJSONArray("time"),v=tilted.getJSONArray("global_tilted_irradiance"),values=new JSONArray();
        for(int j=0;j<t.length();j++)values.put(new JSONObject().put("t",t.getLong(j)*1000L).put("v",finiteAt(v,j,1)));
        return new JSONObject().put("geometry",geometry).put("values",values);
    }
    /** Same parser for live responses and recorded public API contract checks. */
    static JSONObject timeline(JSONObject result)throws Exception{
        return timeline(result,0);
    }
    static JSONObject timeline(JSONObject result,long now)throws Exception{
        JSONObject daily=result.getJSONObject("daily"),hourly=result.getJSONObject("hourly");
        java.time.ZoneId zone=java.time.ZoneId.of(result.getString("timezone"));int offset=result.getInt("utc_offset_seconds");
        JSONArray dates=daily.getJSONArray("time"),codes=daily.getJSONArray("weather_code"),sun=daily.getJSONArray("sunshine_duration"),days=new JSONArray(),windows=new JSONArray(),hours=new JSONArray();
        final long hour=3600000L;
        JSONArray weatherHours=new JSONArray();
        java.util.Map<Long,Double> cloudByHour=new java.util.HashMap<>();
        JSONArray times=hourly.getJSONArray("time"),cloud=hourly.optJSONArray("cloud_cover");
        for(int i=0;i<times.length();i++){
            long time=times.getLong(i)*1000L;
            hours.put(new JSONObject().put("t",time).put("ghi",finiteAt(hourly.optJSONArray("shortwave_radiation"),i,1)).put("sun",finiteAt(hourly.optJSONArray("sunshine_duration"),i,1)));
            double cover=cloud==null?Double.NaN:cloud.optDouble(i,Double.NaN);
            if(Double.isFinite(cover)&&cover>=0&&cover<=100)cloudByHour.put(time,cover);
            if(now>0&&time>=now-24*hour&&time<now+48*hour){
                JSONArray temperature=hourly.optJSONArray("temperature_2m");
                double degrees=temperature==null?Double.NaN:temperature.optDouble(i,Double.NaN);
                weatherHours.put(new JSONObject().put("t",time)
                    .put("temperature",Double.isFinite(degrees)&&degrees>=-90&&degrees<=65?degrees:JSONObject.NULL)
                    .put("cloud",cloudByHour.containsKey(time)?cover:JSONObject.NULL)
                    .put("precipitation",finiteAt(hourly.optJSONArray("precipitation"),i,1))
                    .put("wind",finiteAt(hourly.optJSONArray("wind_speed_10m"),i,1))
                    .put("gust",finiteAt(hourly.optJSONArray("wind_gusts_10m"),i,1))
                    .put("code",finiteAt(hourly.optJSONArray("weather_code"),i,1)));
            }
        }
        LocalDate previous=null;
        for(int i=0;i<dates.length();i++){
            LocalDate date=ForecastTime.providerDate(dates.getLong(i),offset);
            if(previous!=null&&!date.equals(previous.plusDays(1)))throw new IOException("Wettertage sind nicht aufeinanderfolgend.");previous=date;
            long rise=daily.getJSONArray("sunrise").optLong(i)*1000L,set=daily.getJSONArray("sunset").optLong(i)*1000L;
            days.put(new JSONObject().put("day",date.toString()).put("code",codes.isNull(i)?JSONObject.NULL:codes.getInt(i)).put("hours",finiteAt(sun,i,3600)).put("radiation",finiteAt(daily.optJSONArray("shortwave_radiation_sum"),i,.0036)).put("sunrise",rise>0?rise:JSONObject.NULL).put("sunset",set>rise?set:JSONObject.NULL));
            JSONObject day=days.getJSONObject(days.length()-1);for(String field:new String[]{"temperature","temperatureMin","temperatureMax"}){String parameter=field.equals("temperature")?"temperature_2m_mean":field.equals("temperatureMin")?"temperature_2m_min":"temperature_2m_max";JSONArray temperatures=daily.optJSONArray(parameter);Object temperature=JSONObject.NULL;if(temperatures!=null&&!temperatures.isNull(i)){double v=temperatures.optDouble(i,Double.NaN);if(Double.isFinite(v)&&v>=-90&&v<=65)temperature=v;}day.put(field,temperature);}
            day.put("precipitation",finiteAt(daily.optJSONArray("precipitation_sum"),i,1))
               .put("wind",finiteAt(daily.optJSONArray("wind_speed_10m_max"),i,1))
               .put("gust",finiteAt(daily.optJSONArray("wind_gusts_10m_max"),i,1));
            long[] bounds=ForecastTime.boundaries(date,zone);
            for(int slot=0;slot<3;slot++)windows.put(new JSONObject().put("day",date.toString()).put("slot",slot).put("from",bounds[slot]).put("to",bounds[slot+1]));
            double sum=0;int samples=0;
            for(long t=bounds[0];t<bounds[3];t+=hour){
                Double value=cloudByHour.get(t);
                if(value!=null){sum+=value;samples++;}
            }
            day.put("cloud",samples>0&&samples*hour==bounds[3]-bounds[0]?sum/samples:JSONObject.NULL);
        }
        if(days.length()==0)throw new IOException();
        return new JSONObject().put("version",5).put("timezone",zone.getId()).put("utcOffsetSeconds",offset).put("days",days).put("windows",windows).put("hours",hours).put("weatherHours",weatherHours);
    }
    private static Object finiteAt(JSONArray values,int index,double divisor){
        if(values==null||values.isNull(index))return JSONObject.NULL;double value=values.optDouble(index,Double.NaN);return Double.isFinite(value)&&value>=0?value/divisor:JSONObject.NULL;
    }
}
