const {test}=require('node:test'),assert=require('node:assert/strict'),H=require('../app/src/main/assets/weather-history.js');
const time=s=>Date.parse(s),now=time('2026-11-05T12:00:00Z'),key='example-site';
const row=(day,source='archive')=>({site:key,from:time(day+'T00:00:00Z'),to:time(day+'T00:00:00Z')+86400000,temperature:8,wind:14,heat:10,windHeat:4,source});
const fixture=()=>({events:[{at:time('2026-11-02T12:00:00Z'),site:{key,name:'Beispielort'}}],weather:{timezone:'UTC',updated:now,siteKey:key,place:{name:'Beispielort'},history:[row('2026-11-02'),row('2026-11-03','recent'),row('2026-11-04')]}});
test('historical coverage counts actual stored days and archive/recent duplicates only once',()=>{
 const f=fixture();f.weather.history.push(row('2026-11-02','recent'));const result=H.coverage(f,now);
 assert.equal(result.state,'complete');assert.equal(result.available,3);assert.equal(result.required,3);assert.equal(result.stored,3);assert.equal(result.sites[0].from,'2026-11-02');
});
test('a current retrieval timestamp, forecasts and records for another place never hide a missing day',()=>{
 const f=fixture();f.weather.history[1].source='forecast';f.weather.history.push({...row('2026-11-03'),site:'wrong-place'});f.weather.forecast=[row('2026-11-03')];
 const result=H.coverage(f,now);assert.equal(result.state,'incomplete');assert.equal(result.available,2);assert.deepEqual(result.sites[0].missing,['2026-11-03']);
});
test('invalid/incomplete records and today do not count; errors and pending stay visible',()=>{
 const f=fixture();delete f.weather.history[0].wind;f.weather.history.push(row('2026-11-05'));f.weather.error='Abruf fehlgeschlagen';f.weather.pending=true;
 const result=H.coverage(f,now);assert.equal(result.stored,2);assert.equal(result.missing,1);assert.equal(result.pending,true);assert.equal(result.error,'Abruf fehlgeschlagen');
});
test('missing timezone, missing event location and no journal cannot report a completed backfill',()=>{
 const f=fixture();delete f.weather.timezone;assert.equal(H.coverage(f,now).state,'unverified');
 f.weather.timezone='UTC';delete f.events[0].site;assert.equal(H.coverage(f,now).state,'unassigned');
 f.events=[];assert.equal(H.coverage(f,now).state,'idle');
});
test('DST days count as one local day instead of fixed 24-hour buckets',()=>{
 const f={events:[{at:time('2026-10-25T00:00:00Z'),site:{key}}],weather:{timezone:'Europe/Berlin',history:[{...row('2026-10-25'),from:time('2026-10-24T22:00:00Z'),to:time('2026-10-25T23:00:00Z')}]}};
 const result=H.coverage(f,time('2026-10-26T12:00:00Z'));assert.equal(result.state,'complete');assert.equal(result.required,1);assert.equal(result.stored,1);
});

test('saved forecasts use at most one issue per calendar lead and keep the first original',()=>{
 const {retainForecasts,weightedForecast}=require('../app/src/main/assets/weather-history.js');
 const target='2026-12-01',rows=[];
 const record=(old,issueDay,wh,context='same',hour='10')=>retainForecasts(old,[{day:target,complete:true,measuredWh:wh}],issueDay,Date.parse(issueDay+'T'+hour+':00:00Z'),context);
 let saved=record(rows,'2026-11-16',40);
 saved=record(saved,'2026-11-17',80);
 saved=record(saved,'2026-11-18',60);
 saved=record(saved,'2026-11-25',100);
 saved=record(saved,'2026-11-29',130);
 saved=record(saved,'2026-11-30',180);
 saved=record(saved,'2026-11-30',900,'same','12');
 saved=record(saved,'2026-11-30',999,'other setup','12');
 const beforeToday=weightedForecast(saved,target);
 assert.equal(beforeToday.forecasts[0].weight,14);
 assert.equal(beforeToday.wh,(14*180+13*130+9*100+2*60+80+40)/40);
 saved=record(saved,'2026-12-01',null,'same','05');
 saved=record(saved,'2026-12-01',500,'same','06');
 saved=record(saved,'2026-12-01',900,'same','12');
 saved=record(saved,'2026-12-02',999);
 const result=weightedForecast(saved,target);
 assert.equal(result.wh,(15*500+14*180+13*130+9*100+2*60+80+40)/55);
 assert.deepEqual(result.forecasts.map(row=>[row.lead,row.weight]),[[0,15],[1,14],[2,13],[6,9],[13,2],[14,1],[15,1]]);
 assert.equal(weightedForecast(saved,'2026-12-02').wh,null);
});

test('a genuinely issued regulator forecast survives unrelated missing mobile weather',()=>{
 const target='2026-12-01',issueDay='2026-11-30',issued=Date.parse(issueDay+'T09:00:00Z');
 const records=H.retainForecasts([], [{day:target,complete:false,measuredWh:400}],issueDay,issued,'setup');
 assert.equal(H.weightedForecast(records,target).wh,400);
 assert.deepEqual(H.retainForecasts([], [{day:target,complete:false,measuredWh:null}],issueDay,issued,'setup'),[]);
});
test('comparison retains original issue and route, ignores missing leads and normalizes both weightings',()=>{
 const day='2026-12-19',old=H.shiftDay(day,-7);
 let rows=H.retainForecasts([],[{day,measuredWh:800}],old,100,'roof');
 rows=H.retainForecasts(rows,[{day,measuredWh:170}],day,200,'roof',()=>({route:'display'}));
 rows=H.retainForecasts(rows,[{day,measuredWh:999}],day,300,'roof');
 const result=H.comparison(rows,day);
 assert.equal(result.displayWh,(15*170+8*800)/23);
 assert.equal(result.testWh,200);assert.equal(result.forecasts[0].inputs.route,'display');
 assert.equal(result.forecasts[1].inputs,null);assert.equal(result.forecasts[1].testWeight,1);
 assert.equal(result.missingLeads.length,13);assert.equal(H.comparison([],day).testWh,null);
});
test('diagnostic learning eligibility uses the production interval filters',()=>{
 const S=require('../app/src/main/assets/solar-core.js'),audit=[],to=Date.now()-1,from=to-3600000;
 const o={key:'roof',from,to,slot:0,solarCoverage:1,solarEligible:true,learningVersion:2};
 S.calibration([{...o,solar:2},{...o,solar:90}],[{key:'roof',from,to,wh:100,issued:from-86400000}],'','',Date.now(),audit);
 assert.equal(audit[0].reason,'outlier');assert.equal(audit[1].eligible,true);
});
