package de.wattpit.app;

import org.json.*;
import java.nio.file.*;
import java.lang.reflect.*;
import java.time.*;
import de.wattpit.app.core.LanWire;

/** Reuse the real PWM/curtailment/site-change regression inputs across two TCP viewers. */
public final class MobileReplicaProof {
    public static void main(String[] args)throws Exception{
        Class.forName("org.sqlite.JDBC");Path root=Path.of(args[0]);LanSyncProof.TestContext center=new LanSyncProof.TestContext(root.resolve("central"));Repository source=LanSyncProof.repository(center);
        LanSync host=LanSyncProof.sync(center);host.create("Mobile replica proof");host.startHost();
        Field config=LanSync.class.getDeclaredField("config"),server=LanSync.class.getDeclaredField("server");config.setAccessible(true);server.setAccessible(true);
        String code=LanWire.encodeInvitation(new JSONObject(config.get(host).toString()).put("port",((java.net.ServerSocket)server.get(host)).getLocalPort()).put("addresses",new JSONArray().put("127.0.0.1")).toString());
        LanSyncProof.TestContext phone1=new LanSyncProof.TestContext(root.resolve("s20"));LanSyncProof.repository(phone1);LanSync one=LanSyncProof.sync(phone1);one.join(code);
        LanSyncProof.TestContext phone2=new LanSyncProof.TestContext(root.resolve("s10"));LanSyncProof.repository(phone2);LanSync two=LanSyncProof.sync(phone2);two.join(code);
        final int[] cases={0};boolean success=false;
        try{
            MobileDisplayProof.run(source,center,(from,to,origin,reference)->{
                JSONArray devices=source.configs();for(int i=0;i<devices.length();i++)devices.getJSONObject(i).put("name",devices.getJSONObject(i).optString("kind"));source.prefs.edit().putString("devices",devices.toString()).commit();
                JSONArray q=new JSONArray().put(from).put(to).put(origin).put(from).put(to);JSONObject a=one.query("energyHistoryWindow",q),b=two.query("energyHistoryWindow",q);
                for(String key:new String[]{"solar","consumption","balance","mobile","external","rollerNet"}){
                    JSONObject expected=reference.getJSONObject(key).getJSONObject("summary"),x=a.getJSONObject(key).getJSONObject("summary"),y=b.getJSONObject(key).getJSONObject("summary");
                    if(!expected.toString().equals(x.toString())||!expected.toString().equals(y.toString()))throw new AssertionError("Replica case "+cases[0]+" "+key+" differs: "+expected+" / "+x+" / "+y);
                }
                cases[0]++;System.out.println("PASS both viewer replicas match native mobile accounting case "+cases[0]);
            });
            if(cases[0]<10)throw new AssertionError("Missing mobile scenarios");
            weatherArchive(one,two,host);success=true;
        }catch(Throwable error){error.printStackTrace();}finally{LanSyncProof.close(two);LanSyncProof.close(one);LanSyncProof.close(host);System.exit(success?0:1);}
    }

    private static void weatherArchive(LanSync one,LanSync two,LanSync host)throws Exception{
        Method refresh=LanSync.class.getDeclaredMethod("refresh");refresh.setAccessible(true);
        refresh.invoke(one);refresh.invoke(two);
        Field planningField=LanSync.class.getDeclaredField("planning");planningField.setAccessible(true);
        SolarPlanning plan=(SolarPlanning)planningField.get(host);
        JSONObject relay=one.weatherArchiveCommand("weatherRelayState",new JSONArray()),place=relay.getJSONObject("place");
        long changed=System.currentTimeMillis();
        JSONObject packet=new JSONObject().put("route","display").put("version",5).put("updated",changed).put("place",place)
            .put("signature",relay.getString("signature")).put("days",new JSONArray()).put("hours",new JSONArray()).put("solar",new JSONArray());
        if(!one.weatherArchiveCommand("weatherRelayForecast",new JSONArray().put(packet)).optBoolean("accepted"))
            throw new AssertionError("The collector must accept a weather packet for its own configuration");
        if(one.weatherArchiveCommand("weatherRelayForecast",new JSONArray().put(new JSONObject(packet.toString()).put("signature","wrong"))).optBoolean("accepted"))
            throw new AssertionError("A different setup may not overwrite the collector's weather");
        refresh.invoke(two);
        if(new JSONObject(two.snapshot()).getJSONObject("weather").optLong("updated")!=changed)
            throw new AssertionError("The offline display should see the relayed weather without a web request");
        System.out.println("PASS current weather packet gets committed by the collector and appears on the other display");
        JSONObject mixed=new JSONObject(packet.toString()).put("modelMixAt",changed+1);
        if(!one.weatherArchiveCommand("weatherRelayForecast",new JSONArray().put(mixed)).optBoolean("accepted")
                ||one.weatherArchiveCommand("weatherRelayForecast",new JSONArray().put(packet)).optBoolean("accepted"))
            throw new AssertionError("Only newer model data may enrich a relay generation");
        refresh.invoke(two);
        if(new JSONObject(two.snapshot()).getJSONObject("weather").optLong("modelMixAt")!=changed+1)
            throw new AssertionError("The second display must receive late model data");
        System.out.println("PASS late model mix reaches a second viewer and cannot be replaced by the original packet");
        ZoneId zone=plan.weatherZone();
        LocalDate today=LocalDate.now(zone),day=today.minusDays(31);
        String date=day.toString();
        JSONObject lease=one.weatherArchiveCommand("weatherDayClaim",new JSONArray().put(date));
        if(!lease.has("lease")||two.weatherArchiveCommand("weatherDayClaim",new JSONArray().put(date)).has("lease"))
            throw new AssertionError("Two viewers should never claim the same unprocessed day");
        JSONObject row=new JSONObject().put("day",date).put("mobileWh",50).put("mobileCoveredMillis",7200000).put("mobilePeriodMillis",36000000)
            .put("fixedWh",150).put("fixedCoveredMillis",36000000).put("fixedPeriodMillis",36000000);
        one.queueWeatherDay(row,lease.getString("lease"));
        JSONObject read=two.syncWeatherResults().getJSONArray("days").getJSONObject(0);
        if(read.getDouble("mobileWh")!=50||read.getDouble("fixedWh")!=150
            ||!two.weatherArchiveCommand("weatherDayClaim",new JSONArray().put(date)).optBoolean("final"))
            throw new AssertionError("The second viewer should receive the immutable stored day");
        System.out.println("PASS encrypted TCP shares a first evaluation 31 days after recording with one writer and two readers");
        JSONObject forecast=new JSONObject().put("day",date).put("issueDay",day.minusDays(1).toString()).put("context","fixture")
            .put("issued",day.minusDays(1).atTime(12,0).atZone(zone).toInstant().toEpochMilli()).put("wh",100);
        JSONObject sameDay=new JSONObject(forecast.toString()).put("issueDay",date).put("inputs",new JSONObject().put("route","display"))
            .put("issued",day.atTime(7,0).atZone(zone).toInstant().toEpochMilli()).put("wh",120);
        JSONObject midday=new JSONObject(sameDay.toString())
            .put("issued",day.atTime(12,0).atZone(zone).toInstant().toEpochMilli()).put("wh",180);
        one.weatherArchiveCommand("weatherForecastStore",new JSONArray().put(new JSONArray().put(forecast).put(midday)));
        two.weatherArchiveCommand("weatherForecastStore",new JSONArray().put(new JSONArray().put(sameDay)));
        JSONObject snapshot=two.syncWeatherResults();
        JSONArray forecasts=snapshot.getJSONArray("forecasts");
        JSONObject original=forecasts.getJSONObject(0);
        if(forecasts.length()!=2||!original.getString("issueDay").equals(date)||original.getDouble("wh")!=120
            ||forecasts.getJSONObject(1).getDouble("wh")!=100)
            throw new AssertionError("Both original forecasts must survive synchronization, including the earliest issue on the target day");
        JSONObject comparison=two.comparison(date,date);
        if(comparison.getJSONArray("originals").length()!=2
                ||!"display".equals(original.getJSONObject("inputs").getString("route"))
                ||comparison.getJSONArray("days").getJSONObject(0).getDouble("fixedWh")!=150)
            throw new AssertionError("The solar comparison must include the first issued forecast and mirrored measurement");
        System.out.println("PASS comparison export reads original forecasts with model provenance and measured Wh from the viewer mirror");
        long revision=original.getLong("_revision");
        String monday=day.minusDays(day.getDayOfWeek().getValue()-1L).toString();
        JSONObject weeklyValues=new JSONObject();
        for(String key:new String[]{"actual","measured","expected","mobile"})
            weeklyValues.put(key,new JSONObject().put("days",1).put("total",key.equals("mobile")?50:150));
        JSONObject week=new JSONObject().put("from",monday).put("inputVersion",revision)
            .put("forecastWeightVersion",1).put("weekValues",weeklyValues);
        if(!two.weatherArchiveCommand("weatherWeekStore",new JSONArray().put(week)).optBoolean("accepted"))
            throw new AssertionError("The week should be stored for matching inputs");
        JSONObject legacyWeek=new JSONObject(week.toString());legacyWeek.remove("forecastWeightVersion");
        if(one.weatherArchiveCommand("weatherWeekStore",new JSONArray().put(legacyWeek)).optBoolean("accepted"))
            throw new AssertionError("An older display must not replace the new weighting");
        JSONObject mirrored=one.syncWeatherResults().getJSONArray("weeks").getJSONObject(0);
        if(!mirrored.getString("from").equals(monday)||mirrored.getInt("forecastWeightVersion")!=1)
            throw new AssertionError("The week was not mirrored");
        if(!one.localWeatherResults().getJSONArray("weeks").getJSONObject(0).getString("from").equals(monday))
            throw new AssertionError("The offline mirror is missing the week");
        System.out.println("PASS original forecast and completed weekly result are stored on the central phone and mirrored locally");

        var db=plan.getWritableDatabase();
        String owner="retry-proof",id=today.toString();
        long close=today.atTime(19,0).atZone(zone).toInstant().toEpochMilli();
        JSONObject initial=SharedWeatherArchive.claim(db,owner,today,today,close,true);
        row.put("day",id);
        SharedWeatherArchive.finish(db,owner,row,initial.getString("lease"),close,zone);
        long next=today.plusDays(1).atTime(6,0).atZone(zone).toInstant().toEpochMilli(),gap=3*3600000L;
        for(int i=0;i<3;i++){
            long now=next+i*gap;
            JSONObject attempt=SharedWeatherArchive.claim(db,owner,today,today.plusDays(1),now,false);
            if(!attempt.has("lease")||!attempt.optBoolean("refresh"))throw new AssertionError("Missing permitted retry "+i);
            SharedWeatherArchive.finish(db,owner,row,attempt.getString("lease"),now,zone);
            if(SharedWeatherArchive.claim(db,owner,today,today.plusDays(1),now+gap-1,false).has("lease"))
                throw new AssertionError("Retry was allowed less than three hours later");
        }
        if(!SharedWeatherArchive.claim(db,owner,today,today.plusDays(1),next+3*gap,false).optBoolean("final")
            ||!SharedWeatherArchive.claim(db,owner,today,today.plusDays(2),next+86400000L,false).optBoolean("final"))
            throw new AssertionError("A fourth or third-day retry must not start");
        System.out.println("PASS shared retry limit is three with exact minimum three-hour spacing and final closure");
    }
}
