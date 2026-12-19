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
