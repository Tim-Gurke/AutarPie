(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./supplies-travel.js'):root.WattSupplyTravel);if(typeof module==='object'&&module.exports)module.exports=api;else root.WattSuppliesCore=api;})(typeof globalThis==='object'?globalThis:this,function(T){
  'use strict';
  const PREPARED=Symbol('supply-weather-history'),FORECAST=Symbol('supply-weather-forecast');
  const HOUR=3600000,DAY=24*HOUR,finite=n=>typeof n==='number'&&Number.isFinite(n);
  const quantityUnits=kind=>kind==='gas'?['kg','Flaschen']:['L','Kanister'];
  function quantity(value,kind,unit,containerSize,inverse=false){
    if(!finite(value)||!quantityUnits(kind).includes(unit))return null;
    if(unit===quantityUnits(kind)[0])return value;
    return finite(containerSize)&&containerSize>0?(inverse?value*containerSize:value/containerSize):null;
  }
  function containerHint(kind,size){
    if(!finite(size)||size<=0)return kind==='gas'?'Flaschengröße unbekannt':'Kanistergröße unbekannt';
    return '1 '+(kind==='gas'?'Flasche':'Kanister')+' = '+size.toLocaleString('de-DE',{maximumFractionDigits:6})+' '+quantityUnits(kind)[0];
  }
  function normalize(input={}){
    if(input.version!=null&&input.version!==1)throw Error('Unbekanntes Gas-/Wasserformat.');
    const defaults={water:20,gas:11,waterContainer:20,...input.defaults},events=[...(input.events||[])].map((e,i)=>({...e,order:finite(e.order)?e.order:i}));
    if(events.length>5000||!Array.isArray(input.events||[]))throw Error('Ungültiges Versorgungsjournal.');
    for(const kind of ['water','gas'])if(!finite(defaults[kind])||defaults[kind]<=0||defaults[kind]>(kind==='water'?10000:100))throw Error('Bitte gültige Standardmengen eingeben.');
    if(!finite(defaults.waterContainer)||defaults.waterContainer<=0||defaults.waterContainer>10000)throw Error('Bitte eine gültige Kanistergröße eingeben.');
    const ids=new Set();for(const e of events){if(!/^[A-Za-z0-9_-]{8,80}$/.test(e.id)||ids.has(e.id)||!['water','gas'].includes(e.kind)||!['stock',e.kind==='gas'?'swap':'supply'].includes(e.type)||!finite(e.at)||!finite(e.amount)||e.amount<(e.type==='stock'?0:.01)||e.amount>(e.kind==='water'?10000:100))throw Error('Ungültiger Gas-/Wassereintrag.');ids.add(e.id);}
    return {...input,version:1,defaults,events:events.sort((a,b)=>a.at-b.at||a.order-b.order||a.id.localeCompare(b.id))};
  }
  function duration(hours){
    if(!finite(hours)||hours<0)return '—';if(hours===0)return '0 Stunden';if(hours<1)return 'Weniger als 1 Stunde';
    const total=Math.floor(hours),days=Math.floor(total/24),rest=total%24;
    return [days?days+(days===1?' Tag':' Tage'):'',rest?rest+(rest===1?' Stunde':' Stunden'):''].filter(Boolean).join(' ');
  }
  const mean=values=>values.length?values.reduce((sum,n)=>sum+n,0)/values.length:null;
  function weatherFeatures(rows,from,to,site){return T.features(rows,from,to,site);}
  function historyRows(weather={}){return weather[PREPARED]||T.canonical(weather.history||[]);}
  function intervals(events,kind,now,weather,sites=[],confirmedStays=[],weatherSites){
    const history=kind==='gas'?historyRows(weather):[];
    const journal=events.filter(e=>e.kind===kind&&e.type===(kind==='gas'?'swap':'supply')&&e.at<=now),out=[];
    for(let i=1;i<journal.length;i++){const previous=journal[i-1],next=journal[i],days=(next.at-previous.at)/DAY;if(days<=0||now-next.at>400*DAY||kind==='gas'&&next.empty===false)continue;
      const amount=kind==='gas'?previous.amount:next.amount;
      // A stock correction inside a gas cycle makes its consumed amount unknown.
      if(kind==='gas'&&events.some(e=>e.kind===kind&&e.type==='stock'&&e.at>previous.at&&e.at<next.at))continue;
      const route=kind==='gas'?T.supplyRoute({events,sites,confirmedStays,weatherSites,weather},previous.at,next.at,previous.site):[],basis=kind==='gas'?T.across(history,route,previous.at,next.at):null;
      out.push({from:previous.at,to:next.at,days,amount,rate:amount/days,features:basis?.features||null,weather:basis?{...basis,route}:null});
    }
    return {journal,rows:out.slice(-24)};
  }
  const variables=(features,wind,sun)=>[1,features.heat,...(wind?[features.windHeat]:[]),...(sun?[-features.sunHeat]:[])];
  function fit(rows,dimensions,sun=false){
    const wind=dimensions-Number(sun)===3;
    const coefficients=Array(dimensions).fill(0),x=rows.map(r=>variables(r.features,wind,sun));coefficients[0]=rows.reduce((s,r)=>s+r.amount,0)/rows.reduce((s,r)=>s+r.days,0);
    for(let pass=0;pass<180;pass++)for(let j=0;j<dimensions;j++){let numerator=0,denominator=1e-6;for(let i=0;i<rows.length;i++){let other=0;for(let k=0;k<dimensions;k++)if(k!==j)other+=coefficients[k]*x[i][k];numerator+=rows[i].days*x[i][j]*(rows[i].rate-other);denominator+=rows[i].days*x[i][j]*x[i][j];}coefficients[j]=Math.max(0,numerator/denominator);}
    return coefficients;
  }
  function predict(coefficients,features,sun=false){
    const inputs=variables(features,coefficients.length-Number(sun)===3,sun);
    return coefficients.reduce((sum,c,i)=>sum+c*inputs[i],0);
  }
  function comparisonError(rows,dimensions,sun){
    return rows.reduce((error,row,index)=>{
      const training=rows.filter((_,i)=>i!==index);
      const estimated=predict(fit(training,dimensions,sun),row.features,sun);
      return error+row.days*(row.rate-estimated)**2;
    },0);
  }
  function weatherModel(rows){
    const usable=rows.filter(r=>r.features&&finite(r.days)&&r.days>0&&finite(r.amount)&&r.amount>0);if(!usable.length)return null;
    const days=usable.reduce((sum,r)=>sum+r.days,0),daily=usable.reduce((sum,r)=>sum+r.amount,0)/days,heat=usable.reduce((sum,r)=>sum+r.days*r.features.heat,0)/days;
    // A cautious heating prior, anchored to the observed bottle use. One cycle
    // cannot identify personal heating/cooking coefficients or any wind effect.
    const slope=daily*.5/(heat+5),provisional={coefficients:[daily-slope*heat,slope],intervals:usable.length,wind:false,provisional:true};
    if(usable.length<3||Math.max(...usable.map(r=>r.features.heat))-Math.min(...usable.map(r=>r.features.heat))<3)return provisional;
    let best=null;for(const dimensions of [2,3]){
      if(dimensions===3&&(usable.length<9||usable.some(r=>!finite(r.features.windHeat))))continue;let baseError=0,modelError=0;
      for(let i=0;i<usable.length;i++){const training=usable.filter((_,j)=>j!==i),baseline=training.reduce((s,r)=>s+r.amount,0)/training.reduce((s,r)=>s+r.days,0),estimated=predict(fit(training,dimensions),usable[i].features);baseError+=usable[i].days*(usable[i].rate-baseline)**2;modelError+=usable[i].days*(usable[i].rate-estimated)**2;}
      if(baseError>1e-8&&modelError<baseError*.85&&(!best||modelError<best.error*.95))best={coefficients:fit(usable,dimensions),error:modelError,intervals:usable.length,wind:dimensions===3};
    }
    const sunlight=best&&usable.filter(row=>finite(row.features.sunHeat)&&(!best.wind||finite(row.features.windHeat)));
    if(sunlight&&sunlight.length>=8&&Math.max(...sunlight.map(r=>r.features.sunHeat))-Math.min(...sunlight.map(r=>r.features.sunHeat))>=1){
      const size=best.coefficients.length,base=comparisonError(sunlight,size,false),error=comparisonError(sunlight,size+1,true);
      if(base>1e-8&&error<base*.85){
        const coefficients=fit(sunlight,size+1,true);
        if(coefficients.at(-1)>0)return {...best,coefficients,sun:true,fallback:best,error,intervals:sunlight.length};
      }
    }
    return best||provisional;
  }
  const supportedModel=(model,features)=>features&&model&&(!model.wind||finite(features.windHeat))?
    model.sun&&!finite(features.sunHeat)?model.fallback:model:null;
  const correctedRate=(profile,features,model=supportedModel(profile.model,features))=>Math.min(profile.daily*(model.provisional?1.6:5),
    Math.max(profile.daily*(model.provisional?.65:.15),predict(model.coefficients,features,!!model.sun)));
  const freshForecast=(weather,now)=>weather.enabled!==false&&finite(weather.forecastUpdated??weather.updated)&&now-(weather.forecastUpdated??weather.updated)<30*HOUR;
  const forecastRows=weather=>weather[FORECAST]||T.canonical(weather.forecast||[],['forecast']);
  function projectedRate(profile,features,weatherReady,comparison=features){
    const corrected=!!(weatherReady&&supportedModel(profile.model,features));let rate=corrected?correctedRate(profile,features):profile.daily,floorReason='';
    if(profile.kind==='gas'&&finite(profile.lastDaily)&&profile.lastDaily>0){const reason=!corrected?'forecast-weather-missing':!profile.lastFeatures?'last-weather-missing':!comparison?'forecast-weather-missing':comparison.heat>=profile.lastFeatures.heat?'not-warmer':'';if(reason&&rate<profile.lastDaily){rate=profile.lastDaily;floorReason=reason;}}
    return {rate,weather:corrected,floorReason};
  }
  function rateAt(profile,weather,from,to,currentSite,now,comparisons=new Map()){
    const rows=forecastRows(weather),features=weatherFeatures(rows,from,to,currentSite),day=now+Math.floor((from-now)/DAY)*DAY,key=currentSite+'/'+day;
    // Compare whole forecast days with a complete bottle's mean weather. A mild
    // afternoon alone must not undercut a colder day's conservative lower bound.
    if(!comparisons.has(key))comparisons.set(key,weatherFeatures(rows,day,day+DAY,currentSite));
    return projectedRate(profile,features,freshForecast(weather,now),comparisons.get(key));
  }
  function consumption(profile,weather,from,to,site,future=false,segments=null){
    if(!finite(profile.daily)||profile.daily<=0||to<from)return null;let result=0,compensation=0,corrected=0,floorReason='';
    const rows=future?forecastRows(weather):historyRows(weather),parts=segments||[{from,to,site}],comparisons=new Map();
    for(const part of parts){let cursor=Math.max(from,part.from),limit=Math.min(to,part.to);while(cursor<limit){const end=Math.min(limit,cursor+(future?HOUR:DAY));let rate=profile.daily;
      if(future){const projection=rateAt(profile,weather,cursor,end,part.site,from,comparisons);rate=projection.rate;if(projection.weather)corrected+=end-cursor;floorReason=floorReason||projection.floorReason;}
      else{const features=weatherFeatures(rows,cursor,end,part.site);if(supportedModel(profile.model,features)){rate=correctedRate(profile,features);corrected+=end-cursor;}}
      const addition=rate*(end-cursor)/DAY-compensation,next=result+addition;compensation=(next-result)-addition;result=next;cursor=end;
    }}return {amount:result,weather:corrected>0,coverage:to>from?corrected/(to-from):0,...(future?{floorReason}:{})};
  }
  function weatherStatus(profile,rows,weather,site,now){
    const usable=rows.filter(r=>r.features),count=usable.length,model=profile.model;
    const details=rows.map(r=>({from:r.from,to:r.to,ready:!!r.features,sites:r.weather?.sites||0,coverage:r.weather?.coverage||0,locationCoverage:r.weather?.locationCoverage||0,unknownLocationMillis:r.weather?.unknownLocationMillis||0,missingWeatherMillis:r.weather?.missingWeatherMillis||0,coarseMillis:r.weather?.coarseMillis||0,reason:r.features?'ready':r.weather?.unknownLocationMillis>0?'unknown-location':'missing-weather'}));
    const status={intervals:rows.length,weatherIntervals:count,details,temperatureMinimum:1,windMinimum:9,provisional:!!model?.provisional,model:model?(model.provisional?'temperature-provisional':model.wind?'temperature-wind':'temperature'):null};
    const baseline='Der übliche Tagesbedarf bleibt der Durchschnitt deiner abgeschlossenen Flaschenabschnitte.';
    let state,title,detail;
    if(!model){
      title='Wetterkorrektur noch nicht aktiv';
      if(!rows.length){state='no-intervals';detail='Noch kein vollständiger Flaschenabschnitt. Zwei Wechsel mit leerer vorheriger Flasche liefern den ersten Abschnitt.';}
      else if(!count){state='learning';detail='Für die erste vorläufige Temperaturkorrektur braucht ein vollständiger Flaschenabschnitt passende historische Wetterdaten; Wind wird später gesondert geprüft.';if(count<rows.length)detail+=' Für '+(rows.length-count)+' Abschnitte fehlt eine ausreichende Wetterzuordnung entlang des damaligen Ortsverlaufs.';}
      else if(Math.max(...usable.map(r=>r.features.heat))-Math.min(...usable.map(r=>r.features.heat))<3){state='similar-weather';detail='Genügend Abschnitte, aber noch zu ähnliche Temperaturen für ein verlässliches Wettermodell.';}
      else{state='not-improved';detail='Das Wettermodell erklärt deine bisherigen Verbräuche noch nicht zuverlässig besser als der Durchschnitt.';}
      detail+=' Bis dahin wird aus den Flaschenwechseln geschätzt.';
    }else if(profile.forecastWeatherCorrected||profile.rangeWeatherCorrected){
      state='active';title=model.provisional?'Wetterkorrektur vorläufig aktiv · Temperatur':'Wetterkorrektur aktiv · Temperatur'+(model.wind?' und Wind':'');detail=model.provisional?'Vorsichtige Modellannahme anhand von '+count+' Flaschenabschnitten mit ausreichend zugeordnetem damaligem Ortswetter. Noch kein persönlich gelernter Temperatureinfluss: die Korrektur bleibt auf −35 % bis +60 % des üblichen Tagesbedarfs begrenzt. Weitere unterschiedliche Wetterabschnitte verbessern das persönliche Modell.':'Bedarf und Reichweite verwenden das gelernte Modell, soweit passende Vorhersagetage vorliegen. Für fehlende Vorhersagezeiten gilt die ausgewiesene vorsichtige Annahme.';
    }else{
      title=(model.provisional?'Vorläufiges Wettermodell':'Wettermodell gelernt')+' · Prognose ohne Wetterkorrektur';
      if(weather.enabled===false){state='disabled';detail='Wettervorhersagen sind ausgeschaltet.';}
      else if(!site){state='missing-site';detail='Der aktuelle Wetterort fehlt.';}
      else if(!freshForecast(weather,now)){state='stale';detail='Eine aktuelle Wettervorhersage fehlt. Bitte Wetter ergänzen.';}
      else{state='missing-forecast';detail='Für den aktuellen Ort und Prognosezeitraum fehlen ausreichend abgedeckte Vorhersagetage.';}
      detail+=profile.forecastFloorReason?' Bedarf und Reichweite verwenden vorsichtshalber mindestens den letzten vollständigen Flaschenverbrauch.':' Bedarf und Reichweite verwenden den üblichen Tagesbedarf.';
    }
    if(profile.forecastFloorReason)detail+=' Zusätzliche vorsichtige Untergrenze: '+profile.lastDaily.toLocaleString('de-DE',{maximumFractionDigits:2})+' kg/Tag aus dem letzten vollständigen Flaschenabschnitt. '+(profile.forecastFloorReason==='not-warmer'?'Gleich kaltes oder kälteres Heizwetter wird nicht niedriger angesetzt.':'Solange Vergleichswetter fehlt, wird dieser Verbrauch vorsichtshalber beibehalten.');
    if(profile.historyWeatherCorrected)detail+=' Der bisherige Verbrauch seit dem letzten bekannten Vorrat wurde mit Wetterrückblick korrigiert.';
    return {...status,state,title,detail,baseline};
  }
  function estimatedGasUse(profile,weather,anchor,now,route){
    const archived=(weather.stockForecasts||[]).filter(row=>finite(row.issuedAt)&&row.issuedAt>0&&row.issuedAt<=now&&row.site)
      .sort((a,b)=>a.issuedAt-b.issuedAt);
    const currentIssue=weather.forecastUpdated;
    if(finite(currentIssue)&&currentIssue>0&&currentIssue<=now&&weather.siteKey&&
       !archived.some(row=>row.site===weather.siteKey&&row.issuedAt===currentIssue)){
      archived.push({issuedAt:currentIssue,site:weather.siteKey,days:weather.forecast});
      archived.sort((a,b)=>a.issuedAt-b.issuedAt);
    }
    if(!archived.length)return consumption(profile,weather,anchor.at,now,anchor.site?.key,false,route);
    const actual=historyRows(weather);
    const sources=archived.map(row=>({...row,rows:null,comparisons:new Map()}));
    let amount=0,forecastMillis=0,actualMillis=0,issue=-1;
    for(const stay of route){
      let from=Math.max(anchor.at,stay.from),limit=Math.min(now,stay.to);
      while(from<limit){
        while(issue+1<sources.length&&sources[issue+1].issuedAt<=from)issue++;
        const source=sources[issue],nextIssue=sources[issue+1]?.issuedAt??Infinity;
        const to=Math.min(limit,Math.floor(from/HOUR)*HOUR+HOUR,nextIssue);
        let rate=profile.daily;
        const measured=weatherFeatures(actual,from,to,stay.site),model=supportedModel(profile.model,measured);
        if(model){rate=correctedRate(profile,measured,model);actualMillis+=to-from;}
        else if(source&&source.site===(stay.site||weather.siteKey)&&from-source.issuedAt<30*HOUR){
          source.rows??=T.canonical(source.days||[],['forecast']);
          const retained={enabled:true,forecastUpdated:source.issuedAt,forecast:source.days,[FORECAST]:source.rows};
          const prediction=rateAt(profile,retained,from,to,source.site,source.issuedAt,source.comparisons);
          rate=prediction.rate;
          if(prediction.weather||prediction.floorReason)forecastMillis+=to-from;
        }
        amount+=rate*(to-from)/DAY;from=to;
      }
    }
    return {amount,weather:actualMillis>0,forecastMillis};
  }
  function learningKey(input={},now=Date.now()){
    const config=normalize(input),basis=[1,Math.floor(now/DAY),config.events.filter(e=>e.at<=now).map(e=>[e.id,e.order,e.kind,e.type,e.at,e.amount,e.empty,e.site?.key]),Array.isArray(config.weatherSites)?['confirmed-sites',config.weatherSites.map(s=>[s.at,s.site?.key]),config.weather?.currentPlace?.key]:(config.sites||[]).map(s=>[s.at,s.until,s.site?.key]),(config.weather?.history||[]).filter(r=>['archive','recent'].includes(r.source)).map(r=>[r.site,r.from,r.to,r.source,r.heat,r.windHeat,r.hours,r.resolution])];if(config.confirmedStays?.length)basis.push(config.confirmedStays.map(s=>[s.id,s.from,s.to,s.site?.key,s.updated]));const text=JSON.stringify(basis);
    let a=2166136261,b=3339675911;for(let i=0;i<text.length;i++){a=Math.imul(a^text.charCodeAt(i),16777619);b=Math.imul(b^text.charCodeAt(i),2246822519);}return 'supply-factors-v1:'+(a>>>0).toString(16)+':'+(b>>>0).toString(16)+':'+text.length;
  }
  function learn(input={},now=Date.now()){
    const config=normalize(input),weather={...(config.weather||{})},profiles={};weather[PREPARED]=historyRows(weather);
    for(const kind of ['water','gas']){const {journal,rows}=intervals(config.events,kind,now,weather,config.sites||[],config.confirmedStays||[],config.weatherSites),days=rows.reduce((s,r)=>s+r.days,0),amount=rows.reduce((s,r)=>s+r.amount,0);
      profiles[kind]={journal,rows,daily:days>0?amount/days:null,model:kind==='gas'?weatherModel(rows):null};}
    return {version:1,at:now,inputKey:learningKey(config,now),profiles};
  }
  function build(input={},now=Date.now(),learned=null,options={}){
    const config=normalize(input),weather={...(config.weather||{})},result={};weather[PREPARED]=historyRows(weather);weather[FORECAST]=forecastRows(weather);
    const ready=learned?.inputKey===learningKey(config,now),factors=ready?learned:options.requireLearned?null:learn(config,now);
    for(const kind of ['water','gas']){
      const {journal,rows,daily,model}=factors?.profiles[kind]||{journal:config.events.filter(e=>e.kind===kind&&e.type===(kind==='gas'?'swap':'supply')&&e.at<=now),rows:[],daily:null,model:null};
      const profile={kind,daily,model,lastDaily:rows.at(-1)?.rate??null,lastFeatures:rows.at(-1)?.features??null,expectedDaily:null,expectedDailyWeatherCorrected:false,expectedDailyFloorReason:'',forecastFloorReason:'',containerSize:kind==='gas'?config.defaults.gas:config.defaults.waterContainer,intervals:rows.length,intervalHours:mean(rows.map(r=>r.days*24)),lastAt:journal.at(-1)?.at??null,stock:null,remainingHours:null,rangeHours:null,nextSupplyAt:null,needs:{},weatherCorrected:false,historyWeatherCorrected:false,forecastWeatherCorrected:false,rangeWeatherCorrected:false};
      if(profile.lastAt!==null&&finite(profile.intervalHours))profile.nextSupplyAt=profile.lastAt+profile.intervalHours*HOUR;
      const anchors=config.events.filter(e=>e.kind===kind&&e.at<=now&&(e.type==='stock'||kind==='gas'&&e.type==='swap')),anchor=anchors.at(-1),site=weather.siteKey||anchor?.site?.key;
      if(anchor){let stock=anchor.amount;if(finite(daily)&&daily>0){const route=kind==='gas'?T.supplyRoute(config,anchor.at,now,anchor.site):null;const used=kind==='gas'?estimatedGasUse(profile,weather,anchor,now,route):consumption(profile,weather,anchor.at,now,anchor.site?.key,false,route);stock-=used.amount;profile.historyWeatherCorrected=used.weather;profile.stockForecastEstimated=used.forecastMillis>0;}else if(now-anchor.at>HOUR)stock=null;
        if(stock!==null){if(kind==='water')for(const e of journal)if(e.at>anchor.at||e.at===anchor.at&&e.order>anchor.order)stock+=e.amount;profile.stock=Math.max(0,stock);profile.stockEstimated=now>anchor.at;}}
      if(finite(daily)&&daily>0){
        const expected=consumption(profile,weather,now,now+DAY,site,true);profile.expectedDaily=expected.amount;profile.expectedDailyWeatherCorrected=expected.weather;profile.expectedDailyFloorReason=expected.floorReason;
        for(const horizon of [3,7,14]){const need=consumption(profile,weather,now,now+horizon*DAY,site,true);profile.needs[horizon]=need.amount;profile.forecastWeatherCorrected=profile.forecastWeatherCorrected||need.weather;profile.forecastFloorReason=profile.forecastFloorReason||need.floorReason;}
        if(profile.stock!==null){let remaining=profile.stock,hours=0;const comparisons=new Map();while(remaining>0&&hours<24*1096){const rate=rateAt(profile,weather,now+hours*HOUR,now+(hours+1)*HOUR,site,now,comparisons);if(rate.rate<=0)break;profile.rangeWeatherCorrected=profile.rangeWeatherCorrected||rate.weather;profile.forecastFloorReason=profile.forecastFloorReason||rate.floorReason;const used=rate.rate/24;if(remaining<=used){hours+=remaining/used;remaining=0;break;}remaining-=used;hours++;}if(remaining<=0){profile.remainingHours=Math.round(hours*1e6)/1e6;profile.emptyAt=now+hours*HOUR;}
          const deviation=Math.max((rows.length<3||model?.provisional)?.5:.25,Math.min(.8,Math.sqrt(mean(rows.map(r=>(r.rate-daily)**2))||0)/daily));if(finite(profile.remainingHours))profile.rangeHours=[profile.remainingHours/(1+deviation),profile.remainingHours/Math.max(.2,1-deviation)];
        }
      }
      profile.weatherCorrected=profile.historyWeatherCorrected||profile.forecastWeatherCorrected||profile.rangeWeatherCorrected;
      if(kind==='gas')profile.weatherStatus=weatherStatus(profile,rows,weather,site,now);
      profile.basis=rows.length===0?'Noch kein vollständiger Nutzungsabschnitt':rows.length<3?'Vorläufig · '+rows.length+' Abschnitt'+(rows.length===1?'':'e'):rows.length+' Nutzungsabschnitte';
      if(kind==='water'&&rows.length)profile.basis+=' · aus Beschaffungen geschätzt';
      if(kind==='gas'&&model)profile.basis+=model.provisional?' · Temperatur vorläufig berücksichtigt':' · Temperatur'+(model.wind?' und Wind':'')+(model.sun?' und Sonneneinfluss':'')+' gelernt';
      profile.modelPending=!factors;if(profile.modelPending)profile.basis='Verbrauchsmodell wird geladen';profile.hint=profile.basis+(profile.stockForecastEstimated?' · Vorrat teilweise aus damaliger Prognose geschätzt':'')+(profile.stock===null?' · Vorrat unbekannt':'')+(profile.modelPending?' · Verbrauchsmodell wird geladen':'');result[kind]=profile;
    }return result;
  }
  return {HOUR,DAY,normalize,duration,quantityUnits,quantity,containerHint,weatherFeatures,historyRows,intervals,weatherModel,consumption,estimatedGasUse,learningKey,learn,build};
});
