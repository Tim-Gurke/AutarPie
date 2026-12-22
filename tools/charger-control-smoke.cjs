/* Exercise the shipped display, direct and LAN bridge. No radio or private data. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const wait=require('./browser-wait.cjs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.WATTPIT_CHROMIUM||undefined});
 try{
  for(const viewer of [false,true]){
   const page=await browser.newPage({viewport:{width:viewer?360:412,height:800},locale:'de-DE'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
   await page.addInitScript({content:'('+require('./autarpie-fixture.cjs').toString()+')();('+function(p){
    apFixture.board=p.dashboard;apFixture.workspace=p.workspace;apFixture.appearance=p.appearance;
    window.testPD={calls:[],mode:0,age:0,token:'00000000-0000-0000-0000-000000000001',viewer:false};
    const c={name:'Lader Test',mac:'00:00:00:00:00:04',role:'house-source',scooterSource:true,enabled:true,hasAuth:true};
    testPD.limits={reserve:35,reserveAlarm:40,target:85,targetAlarm:80,scooterAlarm:35,scooterReserve:30,houseAlarm:75,houseGoal:80,forwardAlarm:true,reverseAlarm:true,reverseStop:true,reminder:true};
    WattPit.appVersion=()=>'3.7.0';
    WattPit.saveLoadConfiguration=json=>{
     const edit=JSON.parse(json);if(edit.edit==='limits')testPD.limits=edit;
     else if(edit.edit==='pv')testPD.monitor=edit.enabled;
     return '';
    };
    WattPit.isLanViewer=()=>testPD.viewer;
    WattPit.switchParked=()=>{throw Error('Viewer must send a plant command');};
    WattPit.rollerSnapshot=()=>JSON.stringify({profile:{mac:'00:00:00:00:00:11',name:'Testroller'},handover:{
     parkControl:true,dischargeEnabled:false,fresh:true,at:Date.now(),parkBusy:false}});
    WattPit.chargerCommandFor=(mac,action)=>{testPD.calls.push(['direct',mac,action]);return '';};
    WattPit.requestPlantCommand=s=>{
     const r=JSON.parse(s);if(r.action==='saveLoadConfiguration')WattPit.saveLoadConfiguration(...r.args);else testPD.calls.push([r.action,...r.args]);
     queueMicrotask(()=>onPlantResult({id:r.id,ok:true,revision:0}));
    };
    WattPit.energySnapshot=()=>JSON.stringify({config:{monitor:testPD.monitor!==false,rules:{enabled:false}},chargerConfig:c,
     watch:{limits:testPD.limits,sampledAt:Date.now(),scooter:62,house:54},
     charger:{at:Date.now()-testPD.age,device:c.mac,mode:testPD.mode,chemistry:3,inputVoltage:24,inputWatts:16,
      current:testPD.mode?1:0,voltage:13.25,capacity:1,elapsed:12,cells:[],pd:{token:testPD.token,
       tone:false,ma:testPD.mode?1000:0,mv:testPD.mode?3550:0,slots:Array(5).fill({kind:1,chemistry:3,cells:4,mv:3550,ma:500})}}});
    const snapshot=WattPit.snapshot;WattPit.snapshot=()=>JSON.stringify({...JSON.parse(snapshot()),controlRevision:0,energy:JSON.parse(WattPit.energySnapshot())});
   }.toString()+')('+JSON.stringify(require('../app/src/main/assets/ui-preset.json'))+');'});
   await page.goto('file://'+path.resolve(__dirname,'../app/src/main/assets/index.html'));
   await wait(page,()=>!!window.AutarPieEnergy);
   await page.evaluate(v=>{testPD.viewer=v;AutarPieApp.showPage('model');},viewer);
   const update=value=>page.evaluate(v=>{Object.assign(testPD,v);AutarPieApp.poll();AutarPieEnergy.poll();},value);
   await update({});
   const click=id=>page.locator('#'+id).click();
   const card=page.locator('#watch-model');
   assert.ok(await card.isVisible());
   assert.deepEqual(await card.locator('.watch-grid > span').allTextContents().then(xs=>xs.slice(0,4)),['Akku','Aktuell','Alarm','Stopp']);
   assert.deepEqual(await card.locator('.watch-grid > strong').allTextContents(),['62 %','54 %']);
   assert.ok(await card.evaluate(node=>node.scrollWidth<=node.clientWidth+1));
   await card.locator('[data-setting="scooterReserve"]').fill('28');
   await update({});
   assert.equal(await card.locator('[data-setting="scooterReserve"]').inputValue(),'28');
   await card.locator('[data-watch="save"]').click();
   await update({});
   await page.evaluate(()=>AutarPieApp.showPage('storage'));
   const order=()=>page.evaluate(()=>Array.from(document.querySelector('#storage').children).filter(n=>n.matches('.autarpie-dashboard-host,#rollerPanel,#watch-storage')).map(n=>n.id||'tiles'));
   assert.deepEqual(await order(),['tiles','rollerPanel','watch-storage']);
   await page.evaluate(()=>{
    const r=AutarPieApp.roller,t=Date.parse('2026-12-20T13:00:00Z');
    r.state={profile:{},parkedCharges:[{start:t+3600000,end:t+7200000,wh:81.77,gap:true,origin:'unknown',amps:1.7,expectedAh:1.7},
      {start:t,end:t+3600000,wh:80,gap:false,origin:'away',amps:1.7}]};
    r.journal();
   });
   assert.equal(await page.locator('#modal line[stroke-dasharray="6 4"]').count(),1);
   assert.match(await page.locator('#modal').innerText(),/Auswärts gemessen · 80 Wh/);
   if(process.env.PD_SHOTS&&!viewer)await page.locator('#modal').screenshot({path:process.env.PD_SHOTS+'/diary.png'});
   await page.evaluate(()=>AutarPieApp.closeModal());
   await page.evaluate(()=>{AutarPieApp.dashboard.editing=true;AutarPieApp.dashboard.render();});
   if(process.env.PD_SHOTS&&!viewer)await page.locator('.storage-order').screenshot({path:process.env.PD_SHOTS+'/order.png'});
   await page.locator('.storage-order button[aria-label="Ladegrenzen nach oben"]').click();
   await update({});
   assert.deepEqual(await order(),['tiles','watch-storage','rollerPanel']);
   await page.setViewportSize({width:800,height:360});
   await wait(page,()=>document.querySelector('#rollerPanel').nextElementSibling?.id==='watch-storage');
   await page.setViewportSize({width:viewer?360:412,height:800});
   await wait(page,()=>document.querySelector('#watch-storage').nextElementSibling?.id==='rollerPanel');
   await page.evaluate(()=>{AutarPieApp.dashboard.editing=false;AutarPieApp.dashboard.render();});
   await page.locator('#watch-storage [data-watch="reverse"]').click();
   assert.equal(await page.inputValue('#watch-storage [data-setting="scooterReserve"]'),'28');
   assert.ok(await page.locator('#watch-storage').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await page.evaluate(()=>AutarPieApp.showPage('model'));
   if(process.env.PD_SHOTS&&!viewer){
    await card.screenshot({path:process.env.PD_SHOTS+'/limits.png'});
    await page.locator('#apChargerPanel').screenshot({path:process.env.PD_SHOTS+'/pd.png'});
   }
   await click('apLife');
   assert.equal(await page.inputValue('#apPdMa'),'500');
   assert.equal(await page.locator('#apPdMa option').count(),96);
   await page.selectOption('#apPdMa','4100');assert.ok(await page.isVisible('#apPdRange'));
   await page.selectOption('#apPdMa','4000');assert.ok(await page.isHidden('#apPdRange'));
   await page.selectOption('#apPdMa','2000');
   await update({});assert.equal(await page.inputValue('#apPdMa'),'2000');
   assert.equal(await page.evaluate(()=>document.querySelector('#modal .sheet').scrollWidth<=document.querySelector('#modal .sheet').clientWidth+1),true);
   await click('apPdConfirm');await update({mode:1});
   await click('apLife');assert.equal(await page.isDisabled('#apPdMv'),true);
   await page.selectOption('#apPdMa','3000');await click('apPdConfirm');
   await click('apLife');await page.selectOption('#apPdMa','10000');
   assert.match(await page.textContent('#apPdConfirm'),/10([,.]0)? A$/);
   await click('apPdConfirm');
   await click('apChargerStop');await update({mode:0});
   await click('apPdProfiles');await click('apPdEdit');await page.selectOption('#apPdMv','3500');
   await click('apPdConfirm');await click('apPdSound');
   await click('apLife');await update({token:'00000000-0000-0000-0000-000000000002'});await click('apPdConfirm');
   assert.match(await page.textContent('#apPdNotice'),/erneut bestätigen/);
   await update({age:11000});await click('apPdConfirm');
   assert.match(await page.textContent('#apPdNotice'),/Keine frische/);
   await click('apPdCancel');
   assert.match(await page.textContent('#apChargerPanel'),/Letzter Stand/);
   assert.match(await page.textContent('#apChargerPanel'),/13,25/);
   assert.equal(await page.isDisabled('#apLife'),true);
   const calls=await page.evaluate(()=>testPD.calls);
   assert.deepEqual(calls.map(x=>x[2].replace(/:[a-f0-9-]{36}:\d+:/,':')),['pd:begin:3550:2000','pd:change:3550:3000','pd:change:3550:10000','stop','pd:save5:3500:500','pd:toneOn:0:0']);
   assert.ok(calls.every(x=>x[0]===(viewer?'chargerCommandFor':'direct')&&x[1]==='00:00:00:00:00:04'));
   if(viewer){
    await card.locator('[data-watch="bms"]').click();
    await click('parkCancel');
    assert.equal(await page.evaluate(()=>testPD.calls.length),calls.length);
    await card.locator('[data-watch="bms"]').click();
    await click('parkConfirm');
    assert.deepEqual(await page.evaluate(()=>testPD.calls.at(-1).slice(0,3)),['switchParked','00:00:00:00:00:11',true]);
   }
   assert.deepEqual(errors,[]);await page.close();
   console.log('PASS 608PD '+(viewer?'viewer':'standalone')+' · start/change/stop/preset/tone/stale/changed session');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
