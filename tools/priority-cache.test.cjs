const {test}=require('node:test'),assert=require('node:assert/strict');
const Bridge=require('../app/src/main/assets/read-bridge.js'),R=require('../app/src/main/assets/roller-core.js');
test('opening a detail cancels the previous queue and submits only its dependencies',()=>{
 const requests=[],focus=[],b=new Bridge({requestHistory:q=>requests.push(JSON.parse(q)),setReadFocus:q=>focus.push(q)},()=>{});
 b.setFocus('dashboard','overview');b.read('history',[1,1000,'power','all'],'solar');b.read('history',[1,1000,'voltage','all'],'battery');
 b.setFocus('detail','solar-today');b.read('history',[1,2000,'power','all'],JSON.stringify(['detail','solar']));
 b.read('history',[1,2000,'voltage','all'],'battery');b.result({id:requests[0].id,data:{points:[{v:900}]}});
 assert.equal(requests.length,2);assert.equal(b.queue.size,0);assert.equal(b.inflight.id,requests[1].id);
 b.result({id:requests[1].id,data:{points:[{v:42}]}});assert.equal(requests.length,2);assert.equal(focus.length,2);b.setActive(false);
});
test('energy detail scopes nested inside an energy family retain priority',()=>{
 const requests=[],b=new Bridge({requestHistory:q=>requests.push(JSON.parse(q))},()=>{});b.setFocus('detail','flow');
 b.read('energyHistoryWindow',[1,2000,'all',1,2000],JSON.stringify([JSON.stringify(['detail','flow']),'selected-range']));
 assert.equal(requests.length,1);b.setActive(false);
});
test('completed results survive a new bridge while a changed plant cannot read them',()=>{
 const values=new Map();global.localStorage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 const args=[1,1000,'power','all'];let plant='first',requests=[];const native={isLanViewer:()=>true,lanState:()=>JSON.stringify({id:plant,sourceEpoch:'source-v1'}),requestHistory:q=>requests.push(JSON.parse(q))};
 const a=new Bridge(native,()=>{});a.read('history',args,'solar');a.result({id:requests[0].id,data:{points:[{v:17}],summary:{last:17}}});a.setActive(false);
 const b=new Bridge(native,()=>{}),warm=JSON.parse(b.read('history',args,'solar'));assert.equal(warm.points[0].v,17);assert.equal(warm.stale,true);assert.equal(warm.pending,true);b.setActive(false);
 plant='other';const c=new Bridge(native,()=>{}),foreign=JSON.parse(c.read('history',args,'solar'));assert.equal(foreign.points.length,0);c.setActive(false);delete global.localStorage;
});
test('display tolerance preserves BMS values without extending control or planning freshness',()=>{
 const now=100000,state={fresh:false,live:{},lastKnown:{at:85000,soc:70},profile:{displayFreshSeconds:20}};
 assert.equal(R.displayState(state,now).fresh,true);assert.equal(R.readingState(state,now).fresh,false);
 assert.equal(R.displayState(state,106000).fresh,false);assert.equal(R.displayState({...state,lastKnown:{at:110000}},now).fresh,false);
 assert.equal(R.displayState({...state,lastKnown:{at:99000,soc:30}},now).live.soc,30);
});

test('the default display tolerance is fifteen seconds while missing and future times stay unknown',()=>{
 const state={fresh:false,lastKnown:{at:100000,soc:40},profile:{}};assert.equal(R.displayState(state,114999).fresh,true);assert.equal(R.displayState(state,115001).fresh,false);assert.equal(R.displayState({profile:{}},100000).fresh,false);
});
test('a paired ride reading stays display-only and expires on disconnect',()=>{
 const state={profile:{mac:'AA:01'},fresh:false,lastKnown:{at:2000,soc:45}};
 const packet={mac:'aa:01',at:32000,current:2.5,power:125,soc:55,fresh:true};
 assert.equal(R.displaySource(state,packet,33000).live.power,125);
 assert.equal(state.fresh,false);
 assert.equal(R.displaySource(state,{...packet,mac:'AA:02'},33000).lastKnown.soc,45);
 assert.equal(R.displaySource({...state,fresh:true,live:{at:32500,soc:60}},packet,33000).live.soc,60);
 const lost=R.displaySource(state,{...packet,fresh:false},34000);
 assert.equal(R.displayState(lost,34000).fresh,false);
 assert.equal(lost.lastKnown.soc,55);
 assert.equal(R.displaySource(state,packet,42000).fresh,false);
});
test('a disk preview cannot supersede fresh energy totals while the real read is running',()=>{
 const requests=[],b=new Bridge({requestHistory:q=>requests.push(JSON.parse(q))},()=>{});
 const read=()=>JSON.parse(b.read('energyHistoryWindow',[1000,91000,'all',1000,91000],'today'));
 read();b.result({id:requests[0].id,data:{solar:{wh:77},balance:{wh:1}}});
 b.invalidate(false,true);for(const entry of b.cache.values())entry.at-=31000;
 read();const id=requests[1].id;
 b.result({id,interim:true,data:{stale:true,solar:{wh:42}}});
 assert.equal(read().solar.wh,77);assert.equal(read().stale,false);
 b.result({id,data:{error:'offline'}});assert.equal(read().stale,true);b.setActive(false);
});
test('the offline plant status affects plant readings but not the live local scooter',()=>{
 const C=require('../app/src/main/assets/dashboard-core.js'),now=60000;
 const snapshot={lan:{role:'viewer',connected:false},devices:[],roller:R.displaySource(
   {profile:{mac:'01'}},{mac:'01',at:now,soc:68,current:2.5,power:125,fresh:true},now)};
 for(const id of ['rollerSoc','rollerCurrent','rollerPower','rollerVoltage']){
   const tile=C.tile(id,id);
   assert.equal(C.dataStatus(tile,null,snapshot,null,null,now).stale,false);
   assert.equal(C.dataStatus(tile,null,snapshot,null,null,now+16000).stale,true);
 }
 assert.equal(C.dataStatus(C.tile('solar','solar'),null,snapshot,null,{t:now},now).stale,true);
});

test('local scooter estimates stay current offline, expire and recover with the BMS',()=>{
 const C=require('../app/src/main/assets/dashboard-core.js'),now=100000;
 const profile={...R.defaults,mac:'01',targetPercent:85,displayFreshSeconds:60};
 const local={mac:'01',fresh:true,at:now,voltage:46.22,current:1.95,power:90.1,soc:12,remainingAh:3.05,fullAh:26,temperatures:[24.1]};
 const s={lan:{role:'viewer',connected:false},roller:R.displaySource({profile},local,now),rollerChargeAverage:90.1};
 const status=(id,time=now,data=null)=>C.dataStatus(C.tile(id),data,s,null,null,time);
 const metrics=['rollerSoc','rollerVoltage','rollerCurrent','rollerPower','rollerStored','rollerTemperature','rollerRange','rollerChargeTime','rollerCharge'];
 for(const connected of [false,true]){
   s.lan.connected=connected;
   for(const id of metrics){
     assert.equal(status(id,now+8000).stale,false,id);
     assert.equal(status(id,now+8001).stale,true,id);
   }
   assert.equal((C.liveValue('rollerChargeTime',null,null,s,now)/60).toFixed(1),'10.1');
   assert.equal(C.liveValue('rollerRange',null,null,s,now).toFixed(1),'7.7');
 }
 s.lan.connected=false;
 for(const data of [{stale:true},{pending:true},{refreshError:'timeout'},{error:'unknown'}])
   assert.ok(status('rollerRange',now,data).stale);
 const later=now+9000;
 s.roller=R.displaySource({profile},{...local,at:later},later);
 assert.ok(!status('rollerChargeTime',later).stale);
 s.rollerChargeAverage=null;
 assert.ok(status('rollerChargeTime',later).stale);
 s.roller.live.soc=85;
 assert.equal(C.liveValue('rollerChargeTime',null,null,s,later),0);
 assert.ok(!status('rollerChargeTime',later).stale);
 delete s.roller.profile.targetPercent;
 assert.ok(status('rollerChargeTime',later).stale);
 s.roller=R.displaySource({profile},{...local,mac:'02'},now);
 assert.ok(status('rollerRange').stale);
});

test('only available BMS inputs can override an offline station',()=>{
 const C=require('../app/src/main/assets/dashboard-core.js'),now=120000;
 const live={mac:'01',fresh:true,at:now,power:90,voltage:45,current:2,soc:12,remainingAh:3};
 const s={lan:{role:'viewer',connected:false},roller:R.displaySource({profile:{...R.defaults,mac:'01'}},live,now),
   rollerPairedSummary:{pairedMillis:10000,measuredInputWh:90,pairedBatteryWh:80,measuredEfficiency:89,measuredLossWh:10,at:now}};
 const status=(t,data=null)=>C.dataStatus(t,data,s,{t:now,voltage:13},null,now);
 for(const id of ['rollerCellVoltage','rollerCellMin','rollerCellMax','rollerCellDelta']){
   delete s.roller.live.cells;
   assert.ok(status(C.tile(id)).stale);
   Object.assign(s.roller.live,{cells:[3.5,3.55],cellsAt:now-30000});
   assert.ok(!status(C.tile(id)).stale);
   s.roller.live.cellsAt--;
   assert.ok(status(C.tile(id)).stale);
 }
 for(const id of ['rollerMeasuredInput','rollerPairedEnergy','rollerEnergyEfficiency','rollerLossEnergy',
   'rollerEfficiency','rollerInputPower','rollerLossPower','rollerNetEnergy','externalPower','voltage','solar']){
   assert.ok(status(C.tile(id)).stale,id);
 }
 const t=C.tile('formula');
 t.formula={expression:'A+B',variables:{A:{metric:'rollerPower'},B:{metric:'rollerRange'}}};
 assert.ok(!status(t).stale);
 t.formula.variables.B.metric='voltage';
 assert.ok(status(t).stale);
 t.formula.variables.B.metric='rollerCellMin';
 assert.ok(status(t).stale);
 t.formula.variables.B.metric='rollerPower';
 t.period.mode='today';
 assert.ok(status(t,{summary:{last:180}}).stale);
 s.roller={fresh:true,profile:R.defaults,live};
 assert.ok(status(C.tile('rollerRange')).stale);
 s.lan.connected=true;
 assert.ok(!status(C.tile('rollerRange')).stale);
});
