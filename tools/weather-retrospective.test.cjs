const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const solarCore=require('../app/src/main/assets/solar-core.js');
const source=fs.readFileSync(path.join(__dirname,'../app/src/main/assets/update-ui.js'),'utf8');
const decorate=source.slice(source.indexOf(' function pastBars(row,max,style,stale=false){'),source.indexOf('\n let pastDay='));
const pastDetail=source.slice(source.indexOf(' function showPastDay(d){'),source.indexOf('\n function refreshPast(){'));
const extras=fs.readFileSync(path.join(__dirname,'../app/src/main/assets/extras.js'),'utf8');
const H=3600000,today='2026-11-24';
const day=(date,hours,code)=>{const from=Date.parse(date+'T08:00:00Z');return {day:date,hours,code,sunrise:from,sunset:from+9*H};};

// Execute the productive retrospective builder and SVG renderer. DOM adapters
// collect markup; this is not a browser layout or a physical weather measurement.
function render(days){
 const children=[],symbols=[],window={WattSolarCore:solarCore,WattWeatherHistory:require('../app/src/main/assets/weather-history.js')},container={dataset:{},prepend:b=>children.unshift(b),querySelector:()=>null};
 const elements={weatherDays:container,apWeatherToday:{}};
 const context={window,W:require('../app/src/main/assets/weather-style.js'),tileStyle:()=>null,mobileHistory:()=>({values:new Map(),stale:new Set()}),solarBar:(kind,label)=>label,weeklyForecast:()=>({weeks:[],longRange:false}),weekScales:()=>({}),readVisibleMobile(){},document:{createElement:()=>({dataset:{}})},app:{snapshot:{weather:{days}}},solar:{days:[{day:today}],a:{symbol:code=>{symbols.push(code);return window.WattExtras.prototype.symbol.call({},code);}},layoutPreview(){}},C:{finite:Number.isFinite},$:id=>elements[id],esc:x=>String(x),U:require('../app/src/main/assets/update-core.js'),localShort:date=>date,pastValue:(value,unit)=>Number.isFinite(value)?value.toLocaleString('de-DE')+' '+unit:'—',requestTrend(){},requestAnimationFrame(){},renderTrendButton(){}};
 Object.assign(context,{currentWeatherDay:()=>today,reviewRows:()=>[],archivedWeeks:new Map(),archivedMobile:new Map(),scheduleWeekPublish:[]});
 vm.createContext(context);vm.runInContext(extras,context);vm.runInContext(decorate+'\ndecorateWeather();',context);
 return {children:children.slice(-3),all:children,symbols,container};
}

test('retrospective sunshine agrees with its sunshine duration instead of a rain or fog severity code',()=>{
 const days=[day('2026-11-21',7.5,61),day('2026-11-22',1.2,45),day('2026-11-23',6.0,45)],before=JSON.stringify(days),result=render(days);
 assert.deepEqual(result.children.map(b=>b.dataset.weatherHistory),days.map(d=>d.day));
 assert.match(result.children[0].innerHTML,/aria-label="Sonnig"/);
 assert.match(result.children[1].innerHTML,/aria-label="Bewölkt"/);
 assert.match(result.children[2].innerHTML,/aria-label="Heiter bis wolkig"/);
 for(let i=0;i<days.length;i++)assert.match(result.children[i].innerHTML,new RegExp(days[i].hours.toLocaleString('de-DE')+' h'));
 assert.equal(JSON.stringify(days),before,'the original provider code and weather rows remain intact');
});
test('missing sunshine inputs retain the provider symbol and missing weather stays unknown',()=>{
 const days=[{day:'2026-11-21',code:45},{...day('2026-11-22',8,61),sunset:null},{day:'2026-11-23',hours:null,code:null}],result=render(days);
 assert.match(result.children[0].innerHTML,/aria-label="Nebel"/);
 assert.match(result.children[1].innerHTML,/aria-label="Regen"/);
 assert.match(result.children[2].innerHTML,/aria-label="Keine Vorhersage"/);
});
test('retrospective keeps fourteen completed local calendar dates and labels zero sunshine as cloudy',()=>{
 const result=render([day('2026-11-20',9,0),day('2026-11-21',0,0),day('2026-11-22',8,48),day('2026-11-23',8,61),day(today,8,61)]);
 assert.deepEqual(result.children.map(b=>b.dataset.weatherHistory),['2026-11-21','2026-11-22','2026-11-23']);
 assert.match(result.children[0].innerHTML,/aria-label="Bewölkt"/);
 assert.match(result.children[0].innerHTML,/>0 h</);
 assert.equal(result.container.dataset.backlook,'true');
 assert.equal(result.all.length,14);
 assert.equal(result.all[0].dataset.weatherHistory,'2026-11-10');
});
test('retrospective details explain the day symbol without changing regulator yield or stored battery data',()=>{
 let modal;const context={app:{openModal:(title,html)=>{modal={title,html};}},pastValues:()=>({yieldWh:600,point:{v:70,t:Date.parse('2026-11-23T17:00:00Z')}}),reviewMarkup:()=>'',limitationMarkup:()=>'',pastValue:(v,unit)=>v+' '+unit,esc:String,window:{},pastContext:null,mobileHistory:()=>({values:new Map(),stale:new Set()}),mobileDetail:()=>'',readMobile(){},C:{finite:Number.isFinite}};
 vm.createContext(context);vm.runInContext(pastDetail,context);context.showPastDay(day('2026-11-23',6.0,45));
 assert.equal(modal.title,'Wetterrückschau');
 assert.match(modal.html,/Tagessymbol beschreibt den Sonnenanteil des Tages/);
 assert.match(modal.html,/Fehlen passende Sonnenzeiten/);
 assert.match(modal.html,/600 Wh/);assert.match(modal.html,/70 %/);
});

test('ISO archive weeks compare matched days and report overlap across the year boundary',()=>{
 const {retrospective}=require('../app/src/main/assets/weather-history.js');
 const {forecastWeeks}=require('../app/src/main/assets/update-core.js');
 const result=retrospective('2027-01-15',[],[
  {day:'2026-12-30',device:'test','Yield(Wh)':200},
  {day:'2026-12-31',device:'test','Yield(Wh)':50},
  {day:'2027-01-01',device:'test','Yield(Wh)':0}
 ],'test',[
  {day:'2026-12-30',issueDay:'2026-12-29',issued:1,context:'test',wh:100}
 ],forecastWeeks,new Map([['2026-12-30',{mobileWh:75,mobileCoveredMillis:2*H,mobilePeriodMillis:24*H}],['2027-01-01',{mobileWh:0,mobileCoveredMillis:24*H,mobilePeriodMillis:24*H}]]));
 assert.equal(result.days[0].actual,0);
 assert.equal(result.days[0].mobile,0);
 assert.equal(result.days[0].expected,null);
 const [week]=result.weeks;
 assert.equal(week.mobile,262.5);assert.equal(week.mobileDays,2);assert.equal(week.mobilePartial,true);
 assert.deepEqual([week.year,week.week,week.overlap,week.expected,week.actual,week.measuredTotal,week.paired],[2026,53,3,700,1400,250/3*7,1]);
 assert.equal(week.weekValues.measured.total,250);
});

test('a week with only mobile history retains its partial yield and has no invented fixed values',()=>{
 const {retrospective}=require('../app/src/main/assets/weather-history.js');
 const {forecastWeeks}=require('../app/src/main/assets/update-core.js');
 const mobile=new Map([['2026-12-30',{mobileWh:50,mobileCoveredMillis:2*H,mobilePeriodMillis:24*H}]]);
 const {weeks}=retrospective('2027-01-15',[],[],null,[],forecastWeeks,mobile);
 assert.deepEqual([weeks.length,weeks[0].mobile,weeks[0].mobilePartial,weeks[0].measuredTotal,weeks[0].expected],[1,350,true,null,null]);
});

test('weekly estimates divide by six when one day is missing and retain known zero days',()=>{
 const {weekEstimate}=require('../app/src/main/assets/weather-history.js');
 assert.deepEqual(weekEstimate([0,60,90,null,120,150,180]),{days:6,total:600,mean:100,week:700});
 assert.deepEqual(weekEstimate([null,undefined]),{days:0,total:null,mean:null,week:null});
});

test('a shared week uses its stored estimate until one of its own days changes',()=>{
 const {retrospective,weekEstimate}=require('../app/src/main/assets/weather-history.js');
 const {forecastWeeks}=require('../app/src/main/assets/update-core.js');
 const day='2026-11-02',results=new Map([[day,{fixedWh:100,_revision:10}]]);
 const weekValues={actual:weekEstimate([]),expected:weekEstimate([]),measured:weekEstimate([42]),mobile:weekEstimate([])};
 const saved=new Map([[day,{inputVersion:10,weekValues}]]);
 const render=()=>retrospective('2026-11-30',[],[],null,[],forecastWeeks,new Map(),saved,results).weeks[0];
 assert.equal(render().stored,true);assert.equal(render().measuredTotal,294);
 results.set('2026-11-23',{fixedWh:900,_revision:11});
 assert.equal(render().stored,true);
 results.set(day,{fixedWh:101,_revision:12});
 assert.equal(render().stored,undefined);assert.equal(render().measuredTotal,707);
});

test('old weekly comparisons are recomputed from originals and retained when the originals are missing',()=>{
 const {retrospective,weekEstimate,forecastWeightVersion}=require('../app/src/main/assets/weather-history.js');
 const {forecastWeeks}=require('../app/src/main/assets/update-core.js');
 const day='2026-11-02',measured=new Map([[day,{fixedWh:100,_revision:11}]]);
 const weekValues={actual:weekEstimate([100]),expected:weekEstimate([50]),measured:weekEstimate([100]),mobile:weekEstimate([])};
 const saved=new Map([[day,{inputVersion:11,weekValues}]]);
 const result=forecasts=>retrospective('2026-11-30',[],[],null,forecasts,forecastWeeks,new Map(),saved,measured).weeks[0];
 assert.equal(result([]).previousWeighting,true);
 assert.equal(result([]).expected,350);
 const originals=[
  {day,issueDay:day,issued:2,context:'test',wh:120,_revision:11},
  {day,issueDay:'2026-11-01',issued:1,context:'test',wh:30,_revision:10}
 ];
 const recalculated=result(originals);
 assert.equal(recalculated.expected,(15*120+14*30)*7/29);
 assert.equal(recalculated.forecastWeightVersion,forecastWeightVersion);
 assert.equal(recalculated.stored,undefined);
 saved.set(day,recalculated);
 assert.equal(result(originals).stored,true);
});
