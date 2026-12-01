package de.wattpit.app;

import de.wattpit.app.core.ForecastTime;
import org.json.*;
import java.util.*;

final class WeatherModelMix {
    private static final String[] IDS={"icon_seamless","ecmwf_ifs025","ncep_gfs_seamless"};
    private static final String[] NAMES={"DWD ICON","ECMWF IFS","NOAA GFS"};
    static final String QUERY=String.join(",",IDS);
    static final String DAILY="temperature_2m_min,temperature_2m_mean,temperature_2m_max,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max,sunshine_duration";
    private static final String[] DAY_FIELDS={"temperatureMin","temperature","temperatureMax","precipitation","wind","gust","hours","cloud"};
    private static final long HOUR=3600000L;

    static boolean mergeDays(JSONObject cache,JSONObject provider)throws Exception{
        JSONObject daily=provider.getJSONObject("daily");
        JSONArray dates=daily.getJSONArray("time"),days=cache.getJSONArray("days");
        int offset=provider.getInt("utc_offset_seconds");
        Map<String,JSONObject> byDay=new HashMap<>();
        for(int i=0;i<days.length();i++){
            JSONObject day=days.getJSONObject(i);
            byDay.put(day.getString("day"),day);
        }
        java.time.ZoneId zone=java.time.ZoneId.of(provider.getString("timezone"));
        JSONObject hourly=provider.optJSONObject("hourly");
        Map<Long,Integer> hourIndex=new HashMap<>();
        JSONArray hours=hourly==null?null:hourly.optJSONArray("time");
        if(hours!=null)for(int i=0;i<hours.length();i++)hourIndex.put(hours.getLong(i)*1000L,i);
        String[] params=(DAILY+",cloud_cover").split(",");
        boolean available=false;
        for(int i=0;i<dates.length();i++){
            java.time.LocalDate date=ForecastTime.providerDate(dates.getLong(i),offset);
            JSONObject day=byDay.get(date.toString());
            if(day==null)continue;
            JSONObject spread=new JSONObject();
            for(int field=0;field<params.length;field++){
                double sum=0,min=Double.POSITIVE_INFINITY,max=Double.NEGATIVE_INFINITY;
                JSONArray sources=new JSONArray();
                for(int model=0;model<IDS.length;model++){
                    boolean cloud=field==DAY_FIELDS.length-1;
                    JSONArray series=series(cloud?hourly:daily,params[field],model);
                    double value=series==null?Double.NaN:cloud?cloudMean(series,hourIndex,ForecastTime.boundaries(date,zone)):series.optDouble(i,Double.NaN);
                    if(!Double.isFinite(value)||value<(field<3?-90:0)||field<3&&value>65)continue;
                    if(DAY_FIELDS[field].equals("hours"))value/=3600;
                    sources.put(NAMES[model]);sum+=value;min=Math.min(min,value);max=Math.max(max,value);
                }
                if(sources.length()==0)continue;
                day.put(DAY_FIELDS[field],sum/sources.length());
                spread.put(DAY_FIELDS[field],new JSONObject().put("min",min).put("max",max).put("sources",sources));
                available=true;
            }
            if(spread.length()>0)day.put("modelSpread",spread);
        }
        return available;
    }

    static JSONArray irradiance(JSONObject provider)throws Exception{
        JSONObject hourly=provider.getJSONObject("hourly");
        JSONArray times=hourly.getJSONArray("time"),result=new JSONArray();
        if(times.length()<1||times.length()>400)return result;
        long from=times.getLong(0)*1000L;
        for(int i=1;i<times.length();i++)if(times.getLong(i)*1000L!=from+i*HOUR)return result;
        for(int model=0;model<IDS.length;model++){
            JSONArray series=series(hourly,"global_tilted_irradiance",model);
            if(series==null)continue;
            JSONArray values=new JSONArray();boolean available=false;
            for(int i=0;i<times.length();i++){
                double value=series.optDouble(i,Double.NaN);
                if(Double.isFinite(value)&&value>=0&&value<=2000){values.put(Math.round(value*10)/10.0);available=true;}
                else values.put(JSONObject.NULL);
            }
            if(available)result.put(new JSONObject().put("name",NAMES[model]).put("from",from).put("values",values));
        }
        return result;
    }

    private static double cloudMean(JSONArray values,Map<Long,Integer> hourIndex,long[] bounds){
        double sum=0;int samples=0;
        for(long time=bounds[0];time<bounds[3];time+=HOUR){
            Integer index=hourIndex.get(time);
            double value=index==null?Double.NaN:values.optDouble(index,Double.NaN);
            if(!Double.isFinite(value)||value<0||value>100)return Double.NaN;
            sum+=value;samples++;
        }
        return samples>0?sum/samples:Double.NaN;
    }
    private static JSONArray series(JSONObject data,String parameter,int model){
        if(data==null)return null;
        JSONArray values=data.optJSONArray(parameter+"_"+IDS[model]);
        if(values==null&&model==2)values=data.optJSONArray(parameter+"_gfs_seamless");
        return values;
    }
    private WeatherModelMix(){}
}
