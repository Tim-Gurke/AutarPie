const {test}=require('node:test'),assert=require('node:assert/strict');
const Bridge=require('../app/src/main/assets/read-bridge.js');
test('targeted retries retain the affected curve and leave another current tile unchanged',()=>{
 const requests=[],bridge=new Bridge({requestHistory:json=>requests.push(JSON.parse(json))},()=>{}),args=[0,100000,'power','all'];
 const first={method:'history',args,scope:'first'},second={method:'history',args:[0,100000,'voltage','all'],scope:'second'};
 for(const [query,value] of [[first,12],[second,13.2]]){bridge.read(query.method,query.args,query.scope);bridge.result({id:requests.at(-1).id,data:{points:[{v:value}]}});}
 bridge.retry([first,first]);assert.equal(requests.length,3);
 const old=JSON.parse(bridge.read(first.method,args,first.scope));assert.equal(old.points[0].v,12);assert.equal(old.stale,true);assert.equal(old.pending,true);
 const healthy=JSON.parse(bridge.read(second.method,second.args,second.scope));assert.equal(healthy.points[0].v,13.2);assert.equal(healthy.stale,undefined);assert.equal(requests.length,3);
 bridge.result({id:requests.at(-1).id,data:{points:[{v:14}]}});assert.equal(JSON.parse(bridge.read(first.method,args,first.scope)).points[0].v,14);
});
test('repeated stale-field retries cannot duplicate a transfer that is already running',()=>{
 const requests=[],bridge=new Bridge({requestHistory:json=>requests.push(JSON.parse(json))},()=>{}),query={method:'history',args:[0,100000,'power','all'],scope:'first'};
 bridge.read(query.method,query.args,query.scope);for(let i=0;i<20;i++)bridge.retry([query]);assert.equal(requests.length,1);assert.equal(bridge.queue.size,0);
 bridge.result({id:requests[0].id,data:{points:[{v:0}]}});assert.equal(JSON.parse(bridge.read(query.method,query.args,query.scope)).points[0].v,0);
});
test('a paused display does not submit targeted retries',()=>{
 const requests=[],bridge=new Bridge({requestHistory:json=>requests.push(JSON.parse(json))},()=>{});
 bridge.setActive(false);bridge.retry([{method:'history',args:[0,100000,'power','all'],scope:'first'}]);assert.equal(requests.length,0);
});
test('LAN viewers read asynchronously, refresh on revision changes and reject stale in-flight results',()=>{
 const requests=[];const b=new Bridge({isLanViewer:()=>true,history:()=>{throw Error('Blocking LAN query');},requestHistory:json=>requests.push(JSON.parse(json))},()=>{});
 assert.equal(JSON.parse(b.bridge.history(0,100000,'power','all')).pending,true);const first=requests[0];
 b.invalidate();b.bridge.history(0,100000,'power','all');b.result({id:first.id,data:{points:[{v:999}]}});
 assert.equal(requests.length,2);assert.equal(b.cache.size,0);b.result({id:requests[1].id,data:{points:[{v:12}]}});
 assert.equal(JSON.parse(b.bridge.history(0,100000,'power','all')).points[0].v,12);
});
test('calendar-day consumption is asynchronous even without a running import and preserves unknown and zero',()=>{
 const requests=[],ready=[];const b=new Bridge({dailyEnergy:()=>{throw Error('Synchronous daily query');},requestHistory:json=>requests.push(JSON.parse(json))},method=>ready.push(method));
 assert.equal(JSON.parse(b.bridge.dailyEnergy(0,100000,1,10)).pending,true);assert.equal(requests.length,1);
 const days=[{day:'2026-10-20',last:null,coverage:0},{day:'2026-10-21',last:0,coverage:1}];b.result({id:requests[0].id,data:{days}});
 assert.deepEqual(JSON.parse(b.bridge.dailyEnergy(0,100000,1,10)).days,days);assert.equal(requests.length,1);assert.deepEqual(ready,['dailyEnergy']);
 assert.equal(JSON.parse(b.bridge.dailyEnergy(0,100000,2,10)).pending,true);assert.equal(requests.length,2,'newly imported data must invalidate the old day summaries');
});
function setup(){const requests=[],calls=[];let notifications=0;const raw={history:(...args)=>{calls.push(args);return JSON.stringify({points:[{t:args[0],v:42}]});},energyHistoryWindow:()=>JSON.stringify({solar:{summary:{last:100}},consumption:{summary:{last:150}},balance:{summary:{last:-50}}}),requestHistory:json=>requests.push(JSON.parse(json)),settings:json=>json};const b=new Bridge(raw,()=>notifications++);return {b,requests,calls,notifications:()=>notifications};}
test('a retained native day is displayed immediately while the same refresh continues',()=>{
 const {b,requests}=setup(),args=[0,100000,'all',0,100000];b.read('energyHistoryWindow',args,'day');const request=requests[0];
 b.result({id:request.id,interim:true,data:{solar:{summary:{last:0},points:[],pending:true,stale:true},pending:true,stale:true}});
 assert.equal(b.inflight.id,request.id);const retained=JSON.parse(b.read('energyHistoryWindow',args,'day'));assert.equal(retained.solar.summary.last,0);assert.equal(retained.pending,true);assert.equal(requests.length,1);
 b.result({id:request.id,data:{solar:{summary:{last:120},points:[]}}});assert.equal(b.inflight,null);assert.equal(JSON.parse(b.read('energyHistoryWindow',args,'day')).solar.summary.last,120);
 b.result({id:request.id,interim:true,data:{solar:{summary:{last:999}}}});assert.equal(JSON.parse(b.read('energyHistoryWindow',args,'day')).solar.summary.last,120);
});
test('older interfaces without a history worker retain the synchronous fallback',()=>{const {b,calls}=setup();delete b.raw.requestHistory;assert.equal(JSON.parse(b.bridge.history(0,100000,'power','all')).points[0].v,42);assert.equal(calls.length,1);assert.equal(b.bridge.settings('ok'),'ok');});
test('ordinary local reads use the worker and cannot block the WebView',()=>{const {b,requests,calls}=setup();assert.equal(JSON.parse(b.bridge.history(0,100000,'power','all')).pending,true);assert.equal(calls.length,0);assert.equal(requests.length,1);b.result({id:requests[0].id,data:{points:[{v:42}]}});assert.equal(JSON.parse(b.bridge.history(0,100000,'power','all')).points[0].v,42);assert.equal(b.bridge.settings('ok'),'ok');});
test('busy energy requests are asynchronous and never invent zero Wh',()=>{const {b,requests,calls}=setup();b.state({busy:true,runId:1});const result=JSON.parse(b.bridge.energyHistoryWindow(0,100000,'all',1000,90000));assert.equal(result.pending,true);for(const key of ['solar','consumption','balance']){assert.equal(result[key].summary.last,undefined);assert.equal(result[key].pending,true);}assert.equal(requests.length,1);assert.equal(calls.length,0);});
test('one request is in flight and duplicate queries share its eventual result',()=>{const {b,requests,notifications}=setup();b.state({busy:true,runId:1});for(let i=0;i<4;i++)b.bridge.history(0,100000,'power','all');assert.equal(requests.length,1);b.result({id:requests[0].id,data:{points:[{v:7}]}});assert.equal(notifications(),1);assert.equal(JSON.parse(b.bridge.history(0,100000,'power','all')).points[0].v,7);assert.equal(requests.length,1);});
test('a nearby complete response stays visible until the asynchronous refresh finishes',()=>{const {b,requests}=setup();b.bridge.history(10000,100000,'power','all');b.result({id:requests[0].id,data:{points:[{v:42}]}});b.state({busy:true,runId:1});assert.equal(JSON.parse(b.bridge.history(20000,110000,'power','all')).points[0].v,42);assert.equal(requests.length,2);});
test('requests are bounded and only one native query is submitted at a time',()=>{const {b,requests}=setup();b.state({busy:true,runId:1});for(let i=0;i<100;i++)b.bridge.history(i*60000,i*60000+60000,'power','all');assert.equal(requests.length,1);assert.equal(b.queue.size,24);b.result({id:requests[0].id,data:{points:[]}});assert.equal(requests.length,2);assert.equal(b.queue.size,23);});
test('late responses from a finished or previous run cannot overwrite current data',()=>{const {b,requests,notifications}=setup();b.state({busy:true,runId:1});b.bridge.history(0,100000,'power','all');const old=requests[0];b.state({busy:false,runId:1});b.state({busy:true,runId:2});b.bridge.history(0,100000,'power','all');b.result({id:old.id,data:{points:[{v:999}]}});assert.equal(notifications(),0);assert.equal(requests.length,2);assert.equal(JSON.parse(b.bridge.history(0,100000,'power','all')).pending,true);});
test('a failed read remains explicit and completion requests fresh data through the worker',()=>{const {b,requests,calls}=setup();b.state({busy:true,runId:1});b.bridge.history(0,100000,'power','all');b.result({id:requests[0].id,data:{error:'Lesefehler'}});assert.equal(JSON.parse(b.bridge.history(0,100000,'power','all')).error,'Lesefehler');b.state({busy:false,runId:1});assert.equal(JSON.parse(b.bridge.history(0,100000,'power','all')).pending,true);b.result({id:requests.at(-1).id,data:{points:[{v:42}]}});assert.equal(JSON.parse(b.bridge.history(0,100000,'power','all')).points[0].v,42);assert.equal(calls.length,0);});

test('an import starting between status poll and read cannot cache an empty synchronous result',()=>{const {b,requests}=setup();b.raw.history=()=>'{"syncing":true}';b.raw.syncState=()=>'{"busy":true,"runId":1}';assert.equal(JSON.parse(b.bridge.history(0,100000,'power','all')).pending,true);assert.equal(requests.length,1);assert.equal(b.cache.size,0);});

function viewer(){const requests=[];let plant='one';const b=new Bridge({isLanViewer:()=>true,lanState:()=>JSON.stringify({id:plant}),requestHistory:q=>requests.push(JSON.parse(q))},()=>{});return {b,requests,plant:id=>plant=id,reply:data=>b.result({id:requests.at(-1).id,data})};}
test('revision refresh retains the last success until a complete replacement arrives',()=>{
 const {b,requests,reply}=viewer();b.read('history',[0,100000,'power','all'],'power-day');reply({points:[{v:12}]});
 b.invalidate();let value=JSON.parse(b.read('history',[0,100000,'power','all'],'power-day'));assert.equal(value.points[0].v,12);assert.equal(value.pending,true);assert.equal(value.stale,true);assert.equal(requests.length,2);
 reply({points:[{v:37}]});value=JSON.parse(b.read('history',[0,100000,'power','all'],'power-day'));assert.equal(value.points[0].v,37);assert.equal(value.stale,undefined);assert.equal(value.pending,undefined);
});
test('an error retains valid points and remains explicit; a successful empty replacement clears them',()=>{
 const {b,reply}=viewer();b.read('history',[0,100000,'power','all'],'same-view');reply({points:[{v:12}]});b.invalidate();b.read('history',[0,100000,'power','all'],'same-view');reply({error:'Hauptgerät nicht erreichbar'});
 let value=JSON.parse(b.read('history',[0,100000,'power','all'],'same-view'));assert.equal(value.points[0].v,12);assert.equal(value.pending,false);assert.equal(value.stale,true);assert.match(value.refreshError,/nicht erreichbar/);assert.equal(value.error,undefined);
 b.invalidate();b.read('history',[0,100000,'power','all'],'same-view');reply({points:[]});value=JSON.parse(b.read('history',[0,100000,'power','all'],'same-view'));assert.deepEqual(value.points,[]);assert.equal(value.stale,undefined);
});
test('a moving scoped live window survives a long refresh, while another metric or period never inherits it',()=>{
 const {b,reply}=viewer();b.read('history',[0,100000,'power','all'],'last-hour');reply({points:[{v:12}]});
 const retained=JSON.parse(b.read('history',[600000,700000,'power','all'],'last-hour'));assert.equal(retained.points[0].v,12);assert.equal(retained.stale,true);
 assert.deepEqual(JSON.parse(b.read('history',[600000,700000,'voltage','all'],'last-hour')).points,[]);
 assert.deepEqual(JSON.parse(b.read('history',[600000,700000,'power','all'],'another-period')).points,[]);
});
test('offline and provisional empty replies keep the last complete curve and its timestamp',()=>{
 const requests=[],state={id:'one',connected:true},clock=Date.now();
 const b=new Bridge({isLanViewer:()=>true,lanState:()=>JSON.stringify(state),requestHistory:q=>requests.push(JSON.parse(q))},()=>{});
 const read=()=>JSON.parse(b.read('energyHistoryWindow',[0,100000,'all',0,100000],'today'));
 const original={points:[{t:60000,v:0},{t:100000,v:24}],summary:{last:24,coverage:1}};
 read();b.result({id:requests.at(-1).id,data:{solar:original,consumption:original,balance:original}});
 state.connected=false;b.invalidate();
 assert.equal(read().solar.stale,true);
 const empty={points:[],summary:{last:0,coverage:0}};
 b.result({id:requests.at(-1).id,data:{solar:empty,consumption:original,balance:empty}});
 const retained=read();
 assert.deepEqual(retained.solar.points,original.points);
 assert.equal(retained.solar.summary.last,24);
 assert.equal(retained.solar.stale,true);
 assert.equal(retained.solar.pending,false);
 assert.ok(retained.solar.dataAt>=clock);
 state.connected=true;b.invalidate();read();
 b.result({id:requests.at(-1).id,data:{solar:empty,consumption:original,balance:empty}});
 assert.deepEqual(read().solar.points,[]);
 assert.equal(read().solar.stale,undefined);
});
test('previous energy summaries and calendar-day zero/unknown values survive refresh with explicit stale flags',()=>{
 const {b,reply}=viewer();const energy={solar:{summary:{last:20}},consumption:{summary:{last:30}},balance:{summary:{last:-10}}};b.read('energyHistoryWindow',[0,100000,'all',1000,90000],'flow');reply(energy);b.invalidate();
 const flow=JSON.parse(b.read('energyHistoryWindow',[0,110000,'all',1000,100000],'flow'));for(const key of ['solar','consumption','balance']){assert.equal(flow[key].summary.last,energy[key].summary.last);assert.equal(flow[key].stale,true);assert.equal(flow[key].pending,true);}
});
test('calendar-day refresh ignores cache-busting revisions without losing measured zero or unknown days',()=>{
 const {b,reply}=viewer(),days=[{day:'2026-10-20',last:null},{day:'2026-10-21',last:0},{day:'2026-10-22',last:29.68}];b.read('dailyEnergy',[0,100000,1,1],'month');reply({days});b.invalidate();
 const value=JSON.parse(b.read('dailyEnergy',[0,100000,2,2],'month'));assert.deepEqual(value.days,days);assert.equal(value.stale,true);assert.equal(value.pending,true);
});
test('switching plant drops the previous source and rejects its late response',()=>{
 const {b,requests,reply,plant}=viewer();b.read('history',[0,100000,'power','all'],'day');reply({points:[{v:12}]});b.invalidate();b.read('history',[0,100000,'power','all'],'day');const previous=requests.at(-1);
 plant('two');const value=JSON.parse(b.read('history',[0,100000,'power','all'],'day'));assert.deepEqual(value.points,[]);b.result({id:previous.id,data:{points:[{v:999}]}});assert.deepEqual(JSON.parse(b.read('history',[0,100000,'power','all'],'day')).points,[]);reply({points:[{v:2}]});assert.equal(JSON.parse(b.read('history',[0,100000,'power','all'],'day')).points[0].v,2);
});
test('slow queries coalesce moving requests for the same logical view',()=>{
 const {b,requests,reply}=viewer();b.read('history',[0,100000,'power','all'],'day');
 for(let i=1;i<=50;i++)b.read('history',[i*10000,i*10000+100000,'power','all'],'day');assert.equal(requests.length,1);assert.equal(b.queue.size,1);reply({points:[{v:12}]});assert.equal(requests.length,2);assert.equal(requests[1].args[0],500000);
});
test('energy bounds following a live window share its bucket without a repaint query loop',()=>{
 const {b,requests,reply}=viewer();b.read('energyHistoryWindow',[0,100000,'all',0,100000],'today');reply({accountingVersion:2,solar:{summary:{last:20}},consumption:{summary:{last:30}},balance:{summary:{last:-10}},mobile:{summary:{last:0}}});
 for(let delta=1;delta<1000;delta++)assert.equal(JSON.parse(b.read('energyHistoryWindow',[0,100000+delta,'all',0,100000+delta],'today')).solar.summary.last,20);
 assert.equal(requests.length,1,'repainting must not start another native calculation within the existing time bucket');
 b.read('energyHistoryWindow',[0,120000,'all',0,120000],'today');assert.equal(requests.length,2,'the next bucket must still refresh');
});
test('independent solar boundaries remain distinct even within a live time bucket',()=>{
 const {b,requests,reply}=viewer();b.read('energyHistoryWindow',[0,100000,'all',2000,90000],'today');reply({solar:{summary:{last:20}}});
 assert.equal(JSON.parse(b.read('energyHistoryWindow',[0,100000,'all',2500,90000],'today')).pending,true);assert.equal(requests.length,2);
});

test('hidden display pauses new work and accepts completed data without repainting',()=>{
 const requests=[],ready=[];const b=new Bridge({requestHistory:q=>requests.push(JSON.parse(q))},m=>ready.push(m));
 b.read('history',[0,100000,'power','all'],'one');b.setActive(false);b.read('history',[0,200000,'power','all'],'two');
 b.result({id:requests[0].id,data:{points:[{v:12}]}});assert.equal(requests.length,1);assert.deepEqual(ready,[]);
 b.setActive(true);assert.equal(requests.length,2);assert.deepEqual(ready,['resume']);assert.equal(JSON.parse(b.read('history',[0,100000,'power','all'],'one')).points[0].v,12);
 b.result({id:requests[1].id,data:{points:[{v:13}]}});
});
test('chunk progress extends the pending request and retains the last complete curve',()=>{
 const requests=[];const b=new Bridge({requestHistory:q=>requests.push(JSON.parse(q))},()=>{});
 b.read('history',[0,100000,'power','all'],'day');b.result({id:requests[0].id,data:{points:[{v:42}]}});b.invalidate();b.read('history',[0,100000,'power','all'],'day');
 b.progress({id:requests[1].id,message:'Messdaten werden abgeglichen …'});const value=JSON.parse(b.read('history',[0,100000,'power','all'],'day'));
 assert.equal(value.points[0].v,42);assert.equal(value.pending,true);assert.match(value.progress,/Messdaten/);
 b.progress({id:requests[0].id,message:'wrong source'});assert.match(JSON.parse(b.read('history',[0,100000,'power','all'],'day')).progress,/Messdaten/);
 b.result({id:requests[1].id,data:{points:[{v:45}]}});assert.equal(JSON.parse(b.read('history',[0,100000,'power','all'],'day')).progress,undefined);
});

test('a cold viewer displays its first complete scoped result while live readings keep advancing',()=>{
 const {b,requests,reply}=viewer();
 b.read('energyHistoryWindow',[0,100000,'all',0,100000],'overview-energy');
 for(let i=0;i<5;i++){b.invalidate();b.read('energyHistoryWindow',[0,100000,'all',0,100000],'overview-energy');}
 reply({accountingVersion:2,solar:{summary:{last:20}},consumption:{summary:{last:30}},balance:{summary:{last:-10}}});
 const value=JSON.parse(b.read('energyHistoryWindow',[0,100000,'all',0,100000],'overview-energy'));
 assert.equal(value.solar.summary.last,20,'an overtaken but complete first result must not leave the viewer empty');
 assert.equal(value.solar.stale,true);assert.equal(value.solar.pending,true);
 assert.equal(requests.length,2,'refresh the completed result instead of accumulating duplicate native reads');
});

test('continuous revisions cannot starve the other visible chart queries during initial loading',()=>{
 const {b,requests}=viewer(),metrics=['solar','power','voltage','soc'];
 const paint=()=>metrics.map(metric=>JSON.parse(b.read('dashboardHistory',[0,100000,metric],'tile-'+metric)));
 paint();
 for(let i=0;i<4;i++){
  b.invalidate();paint();
  const request=requests.at(-1);
  b.result({id:request.id,data:{points:[{v:i+1}],summary:{last:i+1}}});
  paint();
 }
 assert.deepEqual(requests.slice(0,4).map(request=>request.args[2]),metrics,'each visible chart must receive a turn despite newer live snapshots');
 for(const value of paint())assert.ok(value.points.length,'all four first results must remain visible while refreshing');
});

test('an import boundary rejects an overtaken scoped first result',()=>{
 const {b,requests}=viewer();b.state({busy:false,runId:1});b.read('history',[0,100000,'power','all'],'day');
 const before=requests[0];b.state({busy:true,runId:2});b.read('history',[0,100000,'power','all'],'day');
 b.result({id:before.id,data:{points:[{v:999}]}});
 assert.deepEqual(JSON.parse(b.read('history',[0,100000,'power','all'],'day')).points,[]);
});

test('a native snapshot overtaken by weather remains visible and schedules a fresh read',()=>{
 const {b,requests,reply}=viewer(),args=[0,100000,'all',0,100000];
 b.read('energyHistoryWindow',args,'overview');
 const flow=last=>Object.fromEntries(['solar','consumption','balance','mobile'].map(kind=>[kind,{points:[{t:100000,v:last}],summary:{last}}]));
 reply({accountingVersion:2,stale:true,analysis:{inputsChanged:true},...flow(42)});
 const retained=JSON.parse(b.read('energyHistoryWindow',args,'overview'));
 for(const kind of ['solar','consumption','balance','mobile']){assert.equal(retained[kind].summary.last,42);assert.equal(retained[kind].stale,true);assert.equal(retained[kind].pending,true);}
 assert.equal(requests.length,2,'a native stale result must refresh even when no JS revision has advanced');
 reply({accountingVersion:2,analysis:{inputsChanged:false},...flow(43)});
 const current=JSON.parse(b.read('energyHistoryWindow',args,'overview'));assert.equal(current.solar.summary.last,43);assert.equal(current.stale,undefined);assert.equal(current.solar.pending,undefined);assert.equal(requests.length,2);
});

test('initial visible reads take priority over learning, while later refreshes do not starve learning',()=>{
 const {b,requests}=viewer();
 const read=metric=>b.read('dashboardHistory',[0,100000,metric],'tile-'+metric);
 read('solar');read('power');assert.equal(b.initialPending(),true);
 b.result({id:requests.at(-1).id,data:{points:[{v:1}],summary:{last:1}}});assert.equal(b.initialPending(),true,'another cold visible query is still waiting');
 b.result({id:requests.at(-1).id,data:{points:[{v:2}],summary:{last:2}}});assert.equal(b.initialPending(),false);
 b.invalidate();read('solar');read('power');assert.equal(b.initialPending(),false,'complete earlier series allow learning even as recording continues');
 b.result({id:requests.at(-1).id,data:{points:[{v:3}],summary:{last:3}}});b.result({id:requests.at(-1).id,data:{points:[{v:4}],summary:{last:4}}});
});
test('routine revisions throttle cached reads, but explicit refresh and import completion keep priority',()=>{
 const {b,requests,reply}=viewer(),args=[0,100000,'power','all'];b.read('history',args,'tile');reply({points:[{v:1}]});const first=requests.length;
 b.invalidate(false,true);const old=JSON.parse(b.read('history',args,'tile'));assert.equal(old.stale,false);assert.equal(old.pending,false);assert.equal(old.refreshing,true);assert.equal(requests.length,first);
 b.invalidate();b.invalidate(false,true);b.read('history',args,'tile');assert.equal(requests.length,first+1,'a following routine revision cannot suppress an explicit refresh');reply({points:[{v:2}]});
});

test('charger journal reads stay asynchronous and cannot reuse another charger under the same modal scope',()=>{
 const requests=[],bridge=new Bridge({requestHistory:json=>requests.push(JSON.parse(json))},()=>{});
 assert.equal(JSON.parse(bridge.read('chargerJournal',[0,100000,'charger-a'],'journal')).pending,true);
 const first=requests[0];bridge.result({id:first.id,data:{sessions:[{id:'a',batteryWh:0,state:'unknown'}],sampleCount:1}});
 const known=JSON.parse(bridge.read('chargerJournal',[0,100000,'charger-a'],'journal'));assert.equal(known.sessions[0].batteryWh,0);assert.equal(known.sessions[0].state,'unknown');
 const other=JSON.parse(bridge.read('chargerJournal',[0,100000,'charger-b'],'journal'));assert.equal(other.pending,true);assert.equal(other.sessions,undefined);
 bridge.result({id:requests[1].id,data:{sessions:[],sampleCount:0}});assert.deepEqual(JSON.parse(bridge.read('chargerJournal',[0,100000,'charger-b'],'journal')).sessions,[]);
});

test('routine live revisions and moving windows keep recently completed tiles current across repeated polls',t=>{
 let now=1000000;t.mock.method(Date,'now',()=>now);
 const {b,requests,reply}=viewer(),args=()=>[0,now,'power','all'];
 const read=()=>JSON.parse(b.read('history',args(),'tile'));
 read();reply({points:[{v:12}],summary:{last:12}});
 let answered=requests.length;
 for(let second=1;second<=180;second++){
  now+=1000;b.invalidate(false,true);
  const value=read();assert.equal(!!value.stale,false,'a normal live revision must not gray a recent complete curve');assert.equal(!!value.pending,false);
  if(requests.length>answered){now+=200;b.invalidate(false,true);reply({points:[{v:12}],summary:{last:12}});answered=requests.length;assert.equal(!!read().stale,false,'an intervening live revision must not gray the completed response');}
 }
 assert.ok(requests.length>=6,'background refresh must continue through multiple 30-second windows');
});

test('a recent energy result stays current while the next bounded refresh is in flight',t=>{
 let now=1000000;t.mock.method(Date,'now',()=>now);
 const {b,reply}=viewer(),args=()=>[0,now,'all',0,now],read=()=>JSON.parse(b.read('energyHistoryWindow',args(),'flow'));
 read();const flow=Object.fromEntries(['solar','consumption','balance','mobile'].map(kind=>[kind,{points:[],summary:{last:kind==='mobile'?null:0}}]));reply({accountingVersion:2,...flow});
 now+=31000;b.invalidate(false,true);const value=read();
 for(const key of Object.keys(flow)){assert.equal(!!value[key].stale,false);assert.equal(!!value[key].pending,false);assert.equal(value[key].refreshing,true);assert.equal(value[key].summary.last,flow[key].summary.last);}
 now+=15000;b.invalidate(false,true);const delayed=read();assert.equal(delayed.solar.stale,true);assert.equal(delayed.solar.pending,true,'a genuinely delayed refresh must still gray the tile');
});

test('refresh failures, explicit invalidation and native stale results still gray recent data',t=>{
 let now=1000000;t.mock.method(Date,'now',()=>now);
 const {b,reply}=viewer(),args=()=>[0,now,'power','all'],read=()=>JSON.parse(b.read('history',args(),'tile'));
 read();reply({points:[{v:12}]});now+=31000;b.invalidate(false,true);assert.equal(!!read().stale,false);
 reply({error:'Hauptgerät nicht erreichbar'});let value=read();assert.equal(value.stale,true);assert.match(value.refreshError,/nicht erreichbar/);assert.equal(value.points[0].v,12);
 b.invalidate();read();reply({points:[{v:13}]});b.invalidate();assert.equal(read().stale,true,'an explicit rebuild invalidates freshness immediately');
 reply({points:[{v:14}],stale:true});b.invalidate(false,true);assert.equal(read().stale,true,'native incomplete inputs must not become current');
});

test('a slow response is aged from request start rather than arrival',t=>{
 let now=1000000;t.mock.method(Date,'now',()=>now);
 const {b,reply}=viewer(),read=()=>JSON.parse(b.read('history',[0,1000000,'power','all'],'tile'));
 read();now+=46000;b.invalidate(false,true);reply({points:[{v:12}]});
 assert.equal(read().stale,true,'a delayed response must not receive another full freshness interval');
});
