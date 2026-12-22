(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./supplies-travel.js'):root.WattSupplyTravel);if(typeof module==='object'&&module.exports)module.exports=api;else root.WattWeatherHistory=api;})(typeof globalThis==='object'?globalThis:this,function(T){
  'use strict';
  const DAY=86400000,finite=n=>typeof n==='number'&&Number.isFinite(n);
  function coverage(config={},now=Date.now()){
    if(config.weather?.version>=2||config.confirmedStays?.length||Array.isArray(config.weatherSites))return travelCoverage(config,now);
    const weather=config.weather||{};let timezone=weather.timezone,verifiedZone=true,format;
    try{if(!timezone)throw Error();format=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'});}catch(e){timezone='UTC';verifiedZone=false;format=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'});}
    const date=t=>{const p=Object.fromEntries(format.formatToParts(t).map(p=>[p.type,p.value]));return `${p.year}-${p.month}-${p.day}`;},today=date(now),limit=date(now-1096*DAY),sites=new Map(),stored=new Map();
    const ensure=(key,name)=>{if(!sites.has(key))sites.set(key,{key,name:name||'Eintragsort',first:null,rows:[]});return sites.get(key);};
    if(weather.siteKey)ensure(weather.siteKey,weather.place?.name);
    for(const e of config.events||[])if(e.site?.key)ensure(e.site.key,e.site.name);
    let unknown=0,truncated=false;
    for(const e of config.events||[]){
      if(!finite(e.at)||date(e.at)>=today)continue;
      if(!e.site?.key){unknown++;continue;}
      const s=ensure(e.site.key,e.site.name),first=date(e.at);truncated=truncated||first<limit;
      if(s.first===null||first<s.first)s.first=first;
    }
    // Keep only usable, completed historical daily records. Forecasts never prove a backfill.
    for(const row of weather.history||[]){
      if(!['archive','recent'].includes(row.source)||!row.site||!finite(row.from)||!finite(row.to)||row.to>now||row.to-row.from<21*3600000||row.to-row.from>27*3600000||!['temperature','wind','heat','windHeat'].every(k=>finite(row[k])))continue;
      const day=date(row.from);if(day>=today||date(row.to-1)!==day)continue;
      const key=row.site+'/'+day,prior=stored.get(key);if(!prior||row.source==='archive')stored.set(key,{...row,date:day});
    }
    for(const row of stored.values())ensure(row.site,row.site===weather.siteKey?weather.place?.name:null).rows.push(row);
    let required=0,available=0;
    const summaries=[...sites.values()].map(s=>{
      const missing=[],present=[],start=s.first===null?null:s.first<limit?limit:s.first;
      if(start)for(let t=Date.parse(start+'T12:00:00Z');new Date(t).toISOString().slice(0,10)<today;t+=DAY){const day=new Date(t).toISOString().slice(0,10);(stored.has(s.key+'/'+day)?present:missing).push(day);}
      required+=present.length+missing.length;available+=present.length;s.rows.sort((a,b)=>a.from-b.from);
      return {...s,start,end:start?new Date(Date.parse(today+'T12:00:00Z')-DAY).toISOString().slice(0,10):null,present,missing,stored:s.rows.length,from:s.rows[0]?.date||null,to:s.rows.at(-1)?.date||null};
    }).filter(s=>s.first!==null||s.stored);
    const missing=required-available,state=!verifiedZone?'unverified':unknown?'unassigned':!required?'idle':missing?'incomplete':'complete';
    return {state,timezone,required,available,missing,unknown,truncated,sites:summaries,stored:stored.size,rows:[...stored.values()].sort((a,b)=>b.from-a.from),pending:!!weather.pending,error:weather.error||'',updated:weather.updated||null};
  }
  function travelCoverage(config,now){
    const weather=config.weather||{},events=(config.events||[]).filter(e=>finite(e.at)&&e.at<=now).sort((a,b)=>a.at-b.at),first=events[0],end=Math.floor(now/3600000)*3600000,start=first?Math.max(first.at,now-1096*DAY):end;
    const route=T.supplyRoute(config,start,end,first?.site),rows=T.canonical(weather.history||[]),basis=T.across(rows,route,start,end),names=new Map();
    for(const point of [...events,...(config.weatherSites||config.sites||[]),...config.confirmedStays||[]])if(point.site?.key)names.set(point.site.key,point.site.name||'Aufenthaltsort');
    const sites=[...new Set(route.map(s=>s.site).filter(Boolean))].map(key=>{
      const spans=route.filter(s=>s.site===key),required=spans.reduce((n,s)=>n+s.to-s.from,0)/3600000,coverage=T.across(rows,spans,start,end),available=(coverage.features?.coverage||coverage.coverage)*(end-start)/3600000;
      return {key,name:names.get(key)||'Aufenthaltsort',required,available,missing:Math.max(0,required-available),from:spans[0].from,to:spans.at(-1).to};
    });
    const required=Math.max(0,end-start)/3600000,available=basis.coverage*required,unknown=basis.unknownLocationMillis/3600000;
    return {travel:true,state:!required?'idle':unknown>0?'unassigned':required-available>1e-6?'incomplete':'complete',required,available,missing:Math.max(0,required-available),unknown,sites,pending:!!weather.pending,error:weather.error||'',updated:weather.updated||null,truncated:!!first&&first.at<now-1096*DAY};
  }
  const dayTime=day=>Date.parse(day+'T00:00:00Z');
  const forecastWeightVersion=1;
  function retainForecasts(previous,days,issueDay,issued,key,basis){
    const from=dayTime(issueDay)-90*DAY,rows=new Map();
    const id=row=>JSON.stringify([row.day,row.issueDay,row.context]);
    for(const row of previous||[])if(dayTime(row.issueDay)>=from&&dayTime(row.issueDay)<=dayTime(issueDay))rows.set(id(row),row);
    for(const day of days||[]){
      const lead=(dayTime(day.day)-dayTime(issueDay))/DAY;
      if(!Number.isInteger(lead)||lead<0||!finite(day.measuredWh)||day.measuredWh<0)continue;
      const row={day:day.day,issueDay,issued,context:key,wh:day.measuredWh};
      if(!rows.has(id(row))){
        if(basis){
          const inputs=basis(day);
          row.inputs=JSON.stringify(inputs).length<=1200?inputs:{omitted:'size'};
        }
        rows.set(id(row),row);
      }
    }
    return [...rows.values()].slice(-1400);
  }
  function weightedForecast(rows,target){
    const eligible=(rows||[]).map(row=>({...row,lead:(dayTime(target)-dayTime(row.issueDay))/DAY}))
      .filter(row=>row.day===target&&Number.isInteger(row.lead)&&row.lead>=0&&finite(row.wh)&&row.wh>=0&&finite(row.issued))
      .sort((a,b)=>a.lead-b.lead||a.issued-b.issued);
    const chosen=new Map(),context=eligible[0]?.context;
    for(const row of eligible)if(row.context===context&&!chosen.has(row.lead))chosen.set(row.lead,{...row,weight:Math.max(1,15-row.lead)});
    const forecasts=[...chosen.values()],weight=forecasts.reduce((sum,row)=>sum+row.weight,0);
    return {wh:weight?forecasts.reduce((sum,row)=>sum+row.weight*row.wh,0)/weight:null,forecasts};
  }
  // Test the candidate against the same immutable originals as the dashboard.
  function comparison(rows,day){
    const original=weightedForecast(rows,day);
    let sum=0,total=0;
    const forecasts=original.forecasts.map(row=>{
      const testWeight=[20,15,10,8,6,4,2][row.lead]??1;
      sum+=row.wh*testWeight;total+=testWeight;
      return {...row,inputs:row.inputs??null,testWeight};
    });
    const forecastsByLead=new Set(forecasts.map(f=>f.lead));
    return {day,displayWh:original.wh,testWh:total?sum/total:null,forecasts,
      missingLeads:Array.from({length:15},(_,i)=>i).filter(i=>!forecastsByLead.has(i))};
  }
  const shiftDay=(day,count)=>new Date(dayTime(day)+count*DAY).toISOString().slice(0,10);
  function weekEstimate(values){
    const available=values.filter(finite);
    if(!available.length)return {days:0,total:null,mean:null,week:null};
    const total=available.reduce((sum,value)=>sum+value,0),mean=total/available.length;
    return {days:available.length,total,mean,week:mean*7};
  }
  function retrospective(today,weather,archive,regulator,forecasts,weekGroups,mobileByDay=new Map(),saved=new Map(),sharedDays=new Map()){
    const first=shiftDay(today,-14);
    const weatherByDay=new Map(weather.map(row=>[row.day,row]));
    const measured=new Map();
    for(const row of archive){
      const wh=row['Yield(Wh)'];
      if(row.day>=today||!finite(dayTime(row.day))||!finite(wh)||wh<0||row.device&&row.device!==regulator)continue;
      if(row.device||!measured.has(row.day))measured.set(row.day,wh);
    }
    const byTarget=new Map();
    for(const row of forecasts||[]){
      if(row.day>=today||!finite(dayTime(row.day)))continue;
      if(!byTarget.has(row.day))byTarget.set(row.day,[]);
      byTarget.get(row.day).push(row);
    }
    const compare=day=>{
      const mobile=mobileByDay.get(day);
      const shared=sharedDays.get(day),actual=shared?.fixedWh??measured.get(day)??null;
      return {
        day,weather:weatherByDay.get(day)||{day},actual,fixedPartial:finite(shared?.fixedWh)&&shared.fixedCoveredMillis<shared.fixedPeriodMillis,
        mobile:mobile?.mobileWh??null,mobilePartial:mobile?.mobileCoveredMillis<mobile?.mobilePeriodMillis,
        expected:weightedForecast(byTarget.get(day),day).wh
      };
    };
    const days=Array.from({length:14},(_,index)=>compare(shiftDay(first,index)));
    const dates=[...new Set([...measured.keys(),...byTarget.keys(),...mobileByDay.keys(),...sharedDays.keys(),...saved.keys()])].filter(day=>day<today);
    const allWeeks=weekGroups({time:dates}).filter(week=>week.to<today||week.from<first).map(week=>{
      let inputVersion=0;
      for(let index=0;index<7;index++){
        const day=shiftDay(week.from,index);
        inputVersion=Math.max(inputVersion,sharedDays.get(day)?._revision||0,...(byTarget.get(day)||[]).map(row=>row._revision||0));
      }
      const retained=saved.get(week.from);
      const overlap=Array.from({length:7},(_,i)=>shiftDay(week.from,i)).filter(day=>day>=first&&day<today).length;
      const currentWeighting=retained?.forecastWeightVersion===forecastWeightVersion;
      const savedWeek=()=>{
        const {expected,actual,measured,mobile}=retained.weekValues;
        return {...week,overlap,inputVersion:retained.inputVersion,stored:true,previousWeighting:!currentWeighting&&expected.days>0,
          paired:actual.days,measured:measured.days,mobileDays:mobile.days,
          expected:expected.week,actual:actual.week,measuredTotal:measured.week,mobile:mobile.week,mobilePartial:retained.mobilePartial,weekValues:retained.weekValues};
      };
      const revised=Array.from({length:7},(_,i)=>shiftDay(week.from,i)).some(day=>{
        const local=mobileByDay.get(day);
        return local&&local!==sharedDays.get(day)&&local.mobileWh!==sharedDays.get(day)?.mobileWh;
      });
      if(!revised&&retained?.inputVersion>=inputVersion&&(currentWeighting||!retained.weekValues.expected.days))return savedWeek();
      const rows=Array.from({length:7},(_,index)=>compare(shiftDay(week.from,index))).filter(row=>row.day<today);
      const measuredRows=rows.filter(row=>finite(row.actual));
      const paired=measuredRows.filter(row=>finite(row.expected));
      if(retained&&!currentWeighting&&paired.length<retained.weekValues.expected.days)return savedWeek();
      const modelled=rows.filter(row=>finite(row.mobile));
      const estimate=(rows,key)=>weekEstimate(rows.map(row=>row[key]));
      const expected=estimate(paired,'expected'),actual=estimate(paired,'actual'),measured=estimate(measuredRows,'actual'),mobile=estimate(modelled,'mobile');
      return {...week,overlap,inputVersion,forecastWeightVersion,
        paired:paired.length,measured:measured.days,mobileDays:mobile.days,mobile:mobile.week,
        mobilePartial:modelled.length>0&&(mobile.days<7||modelled.some(row=>row.mobilePartial)),
        expected:expected.week,actual:actual.week,measuredTotal:measured.week,
        weekValues:{expected,actual,measured,mobile}};
    });
    return {days,weeks:allWeeks.filter(week=>week.from<first),allWeeks};
  }
  return {comparison,coverage,retainForecasts,weightedForecast,retrospective,shiftDay,weekEstimate,forecastWeightVersion};
});
