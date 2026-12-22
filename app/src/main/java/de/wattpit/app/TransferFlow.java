package de.wattpit.app;

import android.database.Cursor;
import de.wattpit.app.core.*;
import de.wattpit.app.core.SampleTimeline.Interval;
import de.wattpit.app.core.EnergyIntegral.ModelInterval;
import java.util.*;
import org.json.*;

/** Time-aligned contributions. Never modify the shunt measurement. */
final class TransferFlow {
    final List<Interval> external=new ArrayList<>(), net=new ArrayList<>(), draw=new ArrayList<>();
    private Double received, delivered, extracted, pairedOutput, pairedBms;
    private static Double add(Double wh,double watts,long duration){return (wh==null?0:wh)+watts*duration/3600000.;}
    private final TreeMap<Long,List<Edge>> events=new TreeMap<>();
    private static final class Edge {
        final String key; final int kind; final Interval line;
        Edge(String key,int kind,Interval line){this.key=key;this.kind=kind;this.line=line;}
    }
    void line(String key,int kind,Interval line,long from,long to){
        long a=Math.max(from,line.from),b=Math.min(to,line.to);
        if(b<=a||!Double.isFinite(line.a)||!Double.isFinite(line.b))return;
        events.computeIfAbsent(a,k->new ArrayList<>()).add(new Edge(key,kind,line));
        events.computeIfAbsent(b,k->new ArrayList<>()).add(new Edge(key,kind,null));
    }
    void sample(String mac,JSONObject p,JSONObject q,long from,long to){
        if(p==null||p.optInt("mode")!=1||q.optInt("mode")!=1||
           !"house-source".equals(p.optString("role"))||!"house-source".equals(q.optString("role"))||
           p.optBoolean("scooterSource")!=q.optBoolean("scooterSource")||
           !p.optString("batteryLabel").equals(q.optString("batteryLabel"))||
           q.optLong("elapsed")+2<p.optLong("elapsed")||q.optLong("capacity")<p.optLong("capacity"))return;
        long a=p.optLong("at"),b=q.optLong("at");
        double x=p.optDouble("voltage")*p.optDouble("current"),y=q.optDouble("voltage")*q.optDouble("current");
        if(b>a&&b-a<=15000&&x>=0&&y>=0)line("pd"+mac,p.optBoolean("scooterSource")?1:0,new Interval(a,b,x,y),from,to);
    }
    static TransferFlow read(Repository repo,RollerLedger ledger,long from,long to)throws Exception{
        TransferFlow flow=new TransferFlow();
        String id=repo.prefs.getString(ChargerJournal.SOURCE_KEY,"");
        if(!id.isEmpty())try(Cursor c=ledger.getReadableDatabase().rawQuery(
            "SELECT mac,payload FROM charger_raw WHERE source=? AND end>=? AND start<? ORDER BY mac,start",
            new String[]{id,""+(from-15000),""+(to+15000)})){
            String mac="";JSONObject previous=null;
            while(c.moveToNext()){
                if(!mac.equals(c.getString(0))){mac=c.getString(0);previous=null;}
                JSONArray rows=new JSONArray(c.getString(1));
                for(int i=0;i<rows.length();i++){
                    JSONObject q=rows.getJSONObject(i);
                    if("gap".equals(q.optString("type")))previous=null;
                    if(!"sample".equals(q.optString("type")))continue;
                    flow.sample(mac,previous,q,from,to);previous=q;
                }
            }
        }
        try(Cursor c=ledger.getReadableDatabase().rawQuery(
            "SELECT mac,payload FROM roller_raw WHERE source=? AND end>? AND start<? ORDER BY start",
            new String[]{RollerLedger.source(repo.prefs),""+from,""+to})){
            while(c.moveToNext()){
                JSONArray rows=new JSONArray(c.getString(1));
                for(int i=0;i<rows.length();i++){
                    JSONArray v=rows.getJSONArray(i);long a=v.getLong(0),b=v.getLong(1);
                    double x=v.getDouble(2),y=v.getDouble(3);
                    if(v.optLong(6)>0&&RollerLedger.assigned(v)){
                        double idle=v.getDouble(4),eff=v.getDouble(5);
                        x=Math.max(0,x);y=Math.max(0,y);
                        flow.line("in"+c.getString(0),2,new Interval(a,b,RollerEnergy.inputWatts(x,idle,eff),RollerEnergy.inputWatts(y,idle,eff)),from,to);
                        flow.line("cell"+c.getString(0),3,new Interval(a,b,x,y),from,to);
                    }else if(x<=0&&y<=0&&x+y<0)flow.line("out"+c.getString(0),4,new Interval(a,b,-x,-y),from,to);
                }
            }
        }
        flow.finish();return flow;
    }
    void finish(){
        Map<String,Edge> active=new HashMap<>();long a=0;
        for(Map.Entry<Long,List<Edge>> step:events.entrySet()){
            long b=step.getKey(),dt=b-a;
            if(!active.isEmpty()&&dt>0){
                double[] x=new double[5],y=new double[5];int[] n=new int[5];
                for(Edge e:active.values()){int k=e.kind;n[k]++;x[k]+=e.line.value(a);y[k]+=e.line.value(b);}
                if(n[0]+n[1]>0)external.add(new Interval(a,b,x[0]+x[1],y[0]+y[1]));
                if(n[1]+n[2]>0)net.add(new Interval(a,b,x[1]-x[2],y[1]-y[2]));
                if(n[2]>0)draw.add(new Interval(a,b,x[2],y[2]));
                if(n[3]>0)received=add(received,(x[3]+y[3])/2,dt);
                if(n[1]>0)delivered=add(delivered,(x[1]+y[1])/2,dt);
                if(n[4]==1&&n[1]>0){
                    extracted=add(extracted,(x[4]+y[4])/2,dt);
                    pairedOutput=add(pairedOutput,(x[1]+y[1])/2,dt);
                    pairedBms=add(pairedBms,(x[4]+y[4])/2,dt);
                }
            }
            for(Edge e:step.getValue())if(e.line==null)active.remove(e.key);else active.put(e.key,e);
            a=b;
        }
        events.clear();
    }
    void include(List<ModelInterval> base){
        if(external.isEmpty())return;
        List<ModelInterval> combined=new ArrayList<>();int j=0;
        for(ModelInterval m:base){
            Interval s=m.interval;
            for(long a=s.from;a<s.to;){
                while(j<external.size()&&external.get(j).to<=a)j++;
                Interval e=j<external.size()?external.get(j):null;
                if(e==null||e.from>=s.to){combined.add(m.slice(a,s.to));break;}
                if(a<e.from){combined.add(m.slice(a,e.from));a=e.from;continue;}
                long b=Math.min(e.to,s.to);
                combined.add(new ModelInterval(new Interval(a,b,s.value(a)+e.value(a),s.value(b)+e.value(b)),m.estimated,m.ratedWatts,m.night,m.site,m.basis));
                a=b;
            }
        }
        base.clear();base.addAll(combined);
    }
    JSONObject totals(long a,long b)throws Exception{
        JSONObject out=new JSONObject().put("rollerInWh",received).put("rollerReturnWh",delivered).put("pairedDischargeWh",extracted);
        if(pairedBms!=null&&pairedBms>0&&pairedOutput<=pairedBms)out.put("observedRatio",pairedOutput/pairedBms);
        for(String key:new String[]{"external","rollerNet","rollerDraw"}){
            EnergyIntegral.Result r=EnergyIntegral.calculateIntervals(key.equals("external")?external:key.equals("rollerNet")?net:draw,a,b,false,true);
            out.put(key+"Wh",r.wh).put(key+"Millis",r.coveredMillis);
        }
        return out;
    }
}
