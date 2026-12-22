package de.wattpit.app;

import org.json.*;
import java.nio.file.*;

/** Real JSON validation and SQLite input/analysis separation; no radio or Android boot claim. */
public final class AutarPieConfigurationProof {
    private static void check(boolean pass,String text){if(!pass)throw new AssertionError(text);System.out.println("PASS "+text);}
    public static void main(String[] args)throws Exception{
        Class.forName("org.sqlite.JDBC");LanSyncProof.TestContext c=new LanSyncProof.TestContext(Path.of(args[0]));Repository repo=LanSyncProof.repository(c);
        JSONObject input=new JSONObject(Files.readString(Path.of("app/src/test/resources/dashboard-preset.json"))),board=ConfigurationBackup.dashboard(input);JSONObject surface=new JSONObject("{\"mode\":\"gradient\",\"first\":\"#112233\",\"second\":\"#334455\",\"angle\":275}");board.getJSONArray("tiles").getJSONObject(0).put("backgroundSurface",surface);
        check(ConfigurationBackup.dashboard(board).getJSONArray("tiles").getJSONObject(0).getJSONObject("backgroundSurface").getInt("angle")==275,"single-tile gradients survive the portable configuration validator");
        JSONArray pages=new JSONArray();for(String id:new String[]{"overview","storage","solar","supplies","model","history","devices","settings"})pages.put(new JSONObject().put("id",id).put("name",id).put("board",board));pages.put(new JSONObject().put("id","custom-winter").put("name","Winter").put("board",board));JSONObject workspace=AutarPieConfig.workspace(new JSONObject().put("pages",pages).put("navigation",new JSONArray("[\"overview\",\"custom-winter\"]")).toString());check(workspace.getJSONArray("pages").length()==9,"custom dashboards and navigation preserve the existing complete boards");
        JSONObject weather=new JSONObject("{\"id\":\"weather-portable\",\"metric\":\"weather\",\"weatherStyle\":{\"version\":1,\"colors\":{\"text\":\"#112233\"},\"icons\":{\"partly\":{\"sun\":\"#fedcba\",\"cloud\":\"#ffffff\"}}}}");
        weather.getJSONObject("weatherStyle").put("dayFields",new JSONArray().put("temperatureMin").put("gust").put("battery"));
        weather.getJSONObject("weatherStyle").put("dayBars",new JSONArray().put("battery").put("mobile").put("solar"))
            .put("forecastWeekBars",new JSONArray().put("mobile").put("sun")).put("pastBars",new JSONArray().put("actual").put("expected"))
            .put("temperaturesInline",true);
        JSONObject weatherBoard=new JSONObject(board.toString());weatherBoard.getJSONArray("tiles").put(weather);
        JSONObject restored=ConfigurationBackup.dashboard(new JSONObject(weatherBoard.toString()));
        check(restored.getJSONArray("tiles").getJSONObject(restored.getJSONArray("tiles").length()-1).getJSONObject("weatherStyle").toString().equals(weather.getJSONObject("weatherStyle").toString()),"portable dashboard validation preserves independent sun, cloud and text colors");
        JSONObject trend=new JSONObject().put("id","weather-trend-test").put("metric","weatherTrend")
            .put("weatherStyle",new JSONObject().put("weekFields",new JSONArray().put("rain").put("bogus")));
        JSONObject trendBoard=new JSONObject(board.toString());trendBoard.getJSONArray("tiles").put(trend);
        JSONArray trendTiles=ConfigurationBackup.dashboard(trendBoard).getJSONArray("tiles");
        check(trendTiles.getJSONObject(trendTiles.length()-1).getJSONObject("weatherStyle").getJSONArray("weekFields").toString().equals("[\"rain\"]"),
            "weekly weather fields survive native validation independently of daily settings");
        JSONObject solarBoard=new JSONObject(weatherBoard.toString());solarBoard.getJSONArray("tiles").getJSONObject(solarBoard.getJSONArray("tiles").length()-1).getJSONObject("weatherStyle").getJSONObject("colors").put("text","#abcdef");
        JSONArray scoped=new JSONArray(pages.toString());for(int i=0;i<scoped.length();i++){JSONObject page=scoped.getJSONObject(i);if(page.getString("id").equals("overview"))page.put("board",weatherBoard);if(page.getString("id").equals("solar"))page.put("board",solarBoard);}
        JSONObject separate=AutarPieConfig.workspace(new JSONObject().put("pages",scoped).put("navigation",new JSONArray("[\"overview\",\"solar\"]")).toString());
        String own="";for(int i=0;i<separate.getJSONArray("pages").length();i++){JSONObject page=separate.getJSONArray("pages").getJSONObject(i);if(!page.optString("id").equals("overview")&&!page.optString("id").equals("solar"))continue;JSONArray tiles=page.getJSONObject("board").getJSONArray("tiles");own=tiles.getJSONObject(tiles.length()-1).getJSONObject("weatherStyle").getJSONObject("colors").getString("text");check(own.equals(page.getString("id").equals("overview")?"#112233":"#abcdef"),"same weather tile id keeps its page-local colors through native workspace export/import: "+page.getString("id"));}
        JSONObject dirty=new JSONObject("{\"colors\":{\"text\":\"url(unsafe)\",\"unknown\":\"#ffffff\"},\"icons\":{\"partly\":{\"sun\":\"#ABCDEF\",\"mask\":\"#ff0000\"}}}");
        JSONObject sanitized=WeatherStyleConfig.checked(dirty);check(sanitized.getJSONObject("colors").length()==0&&sanitized.getJSONObject("icons").getJSONObject("partly").length()==1&&sanitized.getJSONObject("icons").getJSONObject("partly").getString("sun").equals("#abcdef"),"weather colors accept only known parts and hexadecimal values, never mask or CSS input");
        JSONObject privateConfig=new JSONObject().put("mac","00:00:00:00:00:04").put("secret","synthetic-private-marker");repo.prefs.edit().putString(EnergyStore.CHARGER,privateConfig.toString()).commit();JSONObject publicConfig=ChargerBle.publicConfig(repo);check(publicConfig.optBoolean("hasAuth")&&!publicConfig.has("secret"),"608PD public state never returns its private handshake");
        RollerLedger ledger=new RollerLedger(c,"autarpie-raw-proof.db");long a=System.currentTimeMillis()-20000,b=a+10000;String source="synthetic-plant";ledger.rawAdd(source,"synthetic-bms",a,a,b,100,200,0,1);
        check(ledger.read(source,a,b).length()==0,"central raw collection does not calculate charger input energy");ledger.derive(a,b);JSONArray intervals=ledger.read(source,a,b);check(intervals.length()==1&&Math.abs(intervals.getJSONObject(0).getDouble("wh")-150.0/360)<.000001,"display-side analysis derives energy only from recorded finite BMS intervals");JSONObject summary=ledger.summary(source,a,b);check(summary.getLong("observedMillis")==10000&&summary.getLong("gapMillis")==0,"display summaries retain measured coverage and do not fill gaps");ledger.close();
        de.wattpit.app.core.Reading one=new de.wattpit.app.core.Reading();one.timestamp=a;one.device="sample-regulator";one.kind="solar";one.origin="live";one.period=10;one.voltage=12.0;one.load=2.0;repo.db.insert(one);de.wattpit.app.core.Reading two=new de.wattpit.app.core.Reading();two.timestamp=b;two.device=one.device;two.kind="solar";two.origin="live";two.period=10;two.voltage=12.0;two.load=2.0;repo.db.insert(two);JSONObject load=repo.db.energyData(a,b,"loadEnergy","all");check(Math.abs(load.getJSONObject("summary").getDouble("last")-24.0/360)<.000001,"load-output Wh integrate the saved output current without adding another consumption stream");repo.db.close();
        RollerStore roller=RollerStore.get(c);
        JSONObject direct=RollerStore.checked(new JSONObject()).put("chargePath","step-up").put("idleWatts",0)
                .put("chargeWatts",268).put("conversionEfficiency",.93).put("autoSpecialUse",true);
        roller.configure(direct.toString());
        String original=roller.snapshot().getJSONObject("profile").toString();
        JSONObject rules=new JSONObject().put("target",85).put("reserve",35).put("houseTarget",90)
                .put("forecastReserveWh",200).put("startW",150).put("stopW",100).put("delaySeconds",30)
                .put("powerW",140).put("efficiency",.9).put("mode","live").put("enabled",false);
        EnergyStore.configure(repo,new JSONObject().put("assignment","scooter").put("monitor",true).put("rules",rules).toString());
        check(original.equals(roller.snapshot().getJSONObject("profile").toString()),"saving a 140 W output cannot overwrite the 268 W direct Step-Up profile");
    }
}
