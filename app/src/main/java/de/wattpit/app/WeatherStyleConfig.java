package de.wattpit.app;

import org.json.*;

/** Portable, tile-local weather colors. No CSS or selector text is accepted. */
final class WeatherStyleConfig {
    private static JSONObject colors(JSONObject input,String... keys)throws Exception {
        JSONObject out=new JSONObject();if(input==null)return out;
        for(String key:keys){String value=input.optString(key);if(value.matches("#[0-9a-fA-F]{6}"))out.put(key,value.toLowerCase(java.util.Locale.ROOT));}return out;
    }
    static JSONObject checked(JSONObject input)throws Exception {
        JSONObject out=new JSONObject().put("version",1).put("colors",new JSONObject()).put("icons",new JSONObject());
        if(input.optInt("version",1)!=1)return out;
        out.put("colors",colors(input.optJSONObject("colors"),"text","muted","symbol","line","control","selected","solar","battery","extras","mobile","sun","expected","actual","track"));
        String[][] types={{"sun","sun"},{"partly","sun","cloud"},{"cloud","cloud"},{"fog","cloud","fog"},{"rain","cloud","rain"},{"snow","cloud","snow"},{"storm","cloud","lightning"},{"unknown","unknown"}};
        JSONObject given=input.optJSONObject("icons"),icons=out.getJSONObject("icons");if(given!=null)for(String[] type:types){JSONObject parts=colors(given.optJSONObject(type[0]),java.util.Arrays.copyOfRange(type,1,type.length));if(parts.length()>0)icons.put(type[0],parts);}
        checkedFields(input,out,"dayFields","symbol","sun","temperatureMin","temperatureMax","temperature","cloud","precipitation","wind","gust","solar","battery","extras","mobile");
        checkedFields(input,out,"weekFields","temperature","rain","solar","cloud");
        checkedFields(input,out,"dayBars","solar","mobile","battery");
        checkedFields(input,out,"forecastWeekBars","sun","solar","mobile");
        checkedFields(input,out,"pastBars","expected","actual","mobile");
        if(input.optBoolean("temperaturesInline"))out.put("temperaturesInline",true);
        return out;
    }
    private static void checkedFields(JSONObject in,JSONObject out,String field,String... keys)throws JSONException{
        JSONArray fields=in.optJSONArray(field);
        if(fields==null)return;
        java.util.Set<String> selected=new java.util.LinkedHashSet<>();
        for(int i=0;i<fields.length();i++)selected.add(fields.optString(i));
        JSONArray valid=new JSONArray();
        for(String key:selected)if(java.util.Arrays.asList(keys).contains(key))valid.put(key);
        out.put(field,valid);
    }
}
