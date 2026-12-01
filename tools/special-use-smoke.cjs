const autarpieControls=require('./autarpie-test-controls.cjs');
const wait=require('./browser-wait.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const S=require('../app/src/main/assets/solar-core.js'),D=require('../app/src/main/assets/dashboard-core.js'),R=require('../app/src/main/assets/roller-core.js');
const H=3600000,start=Date.parse('2026-11-01T00:00:00Z'),now=start+5*H;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.WATTPIT_CHROMIUM,args:['--no-sandbox','--disable-gpu']});
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'de-DE',timezoneId:'UTC'}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date(now));
 const equipment={version:1,groups:[{id:'roof',label:'Testmodule',count:2,watts:100,tilt:30,placement:'fixed',measurement:'solar',controller:'MPPT'}]},setup=S.normalize({groups:{roof:{azimuth:180,shade:[0,0,0]}},usageMode:'manual',manual:[240,240,240,240]},equipment);
 const weather={version:5,timezone:'UTC',place:{name:'Testort',latitude:52,longitude:13},updated:now,days:[],hours:[],windows:[],solar:[{geometry:'30:0',values:[]}]};
 for(let i=0;i<15;i++){const t=start+i*24*H,day=new Date(t).toISOString().slice(0,10);weather.days.push({day,hours:9,radiation:4000,sunrise:t+7*H,sunset:t+17*H});for(let k=0;k<3;k++)weather.windows.push({day,slot:k,from:t+[0,11,16][k]*H,to:t+[11,16,24][k]*H});for(let j=1;j<=24;j++){weather.hours.push({t:t+j*H});weather.solar[0].values.push({t:t+j*H,v:j>7&&j<18?200:0});}}
 await page.addInitScript(({equipment,setup,weather,board,roller})=>{
  window.fixture={equipment,settings:{capacity:100,sampleSeconds:10,theme:'dark',palette:'classic',miniRange:'today',weatherPlace:weather.place,solarSetup:setup},weather,running:true,devices:[{kind:'shunt',mac:'s',name:'Testshunt'}],readings:[{kind:'shunt',device:'s',soc:49,voltage:13.11,current:-.5,power:-6.5,t:Date.now()}],found:[],stats:{},historyRevision:1};window.rollerFixture=roller;window.specialFixture=JSON.parse(localStorage.getItem('special-use-test')||'{"version":1,"profiles":[],"events":[]}');
  window.WattPit={appVersion:()=> '1.8.0',snapshot:()=>JSON.stringify(fixture),syncState:()=>JSON.stringify({busy:false,cockpitNoticeAccepted:true,theme:'dark',palette:'classic'}),dashboard:()=>JSON.stringify(board),saveDashboard:()=>'',solarSetup:()=>JSON.stringify(setup),rollerSnapshot:()=>JSON.stringify(rollerFixture),specialUses:()=>JSON.stringify(specialFixture),saveSpecialUses:json=>{if(window.rejectSpecialSave)return 'Hauptgerät nicht erreichbar.';window.specialFixture=JSON.parse(json);localStorage.setItem('special-use-test',json);return '';},settings:()=>'',history:()=> '{}',dashboardHistory:()=> '{}',energyHistoryWindow:()=> '{}',requestHistory:json=>{const q=JSON.parse(json);setTimeout(()=>window.onHistoryResult({id:q.id,data:{points:[],summary:{}}}),1);},requestSolarData:()=>setTimeout(()=>window.onSolarPlanData({source:'test',observations:[],forecasts:[],updated:Date.now()}),1)};
 },{equipment,setup,weather,board:D.defaults(),roller:{fresh:true,profile:{...R.defaults,mac:'AA:BB:CC:DD:EE:FF',planCharge:true},live:{soc:45,at:now},session:{active:false}}});
 const origin='http://autarpie-special-uses.test',assets=path.resolve(__dirname,'../app/src/main/assets');
 await page.route(origin+'/**',route=>{
  const file=path.resolve(assets,'.'+new URL(route.request().url()).pathname);
  return file.startsWith(assets+path.sep)?route.fulfill({path:file}):route.abort();
 });
 await page.goto(origin+'/index.html');await autarpieControls.prepare(page);await page.locator('[data-solar-day]').first().waitFor();
 await wait(page,()=>!!AutarPieApp.solar.modelStore.value&&AutarPieApp.solar.modelStore.value.revision===AutarPieApp.solar.factorInputRevision);
 assert.equal(await page.locator('.solar-scale-extras').count(),0);const base=await page.locator('.solar-scale-battery em').first().textContent();assert.match(base,/≈/);
 await page.locator('[data-solar-day="0"]').click();assert.match(await page.locator('.solar-budget').textContent(),/Roller.*konkrete Restladung.*mit Extras/s);const normal=await page.locator('.solar-scale-battery em').first().textContent();
 await page.evaluate(()=>{rollerFixture.fresh=false;poll();});assert.equal(await page.locator('.solar-scale-battery em').first().textContent(),normal);assert.match(await page.locator('.solar-budget').textContent(),/Bedarf unklar.*BMS/s);assert.match(await page.locator('.solar-reserve').textContent(),/ohne Extras.*mit Extras/s);
 await page.locator('#closeModal').click();await page.locator('#solarSpecialUses').click();await page.locator('#specialAdd').click();await page.locator('#specialName').fill('Minibackofen');await page.locator('#specialWh').fill('200');await page.locator('#specialSave').click();assert.match(await page.locator('.special-list').textContent(),/Minibackofen/);assert.equal(await page.evaluate(()=>specialFixture.profiles[0].name),'Minibackofen');
 await page.locator('#closeModal').click();await page.locator('[data-solar-day="0"]').click();assert.match(await page.locator('.solar-budget').textContent(),/Minibackofen.*200 Wh/s);
 await page.evaluate(()=>{rollerFixture.profile.planCharge=false;specialFixture.profiles.push({id:'roller',name:'Roller',kind:'roller',mode:'manual',enabled:false});poll();});assert.match(await page.locator('.solar-reserve').textContent(),/mit Extras/);assert.equal(await page.locator('.solar-scale-battery em').first().textContent(),base);
 for(const theme of ['dark','light'])for(const viewport of [{width:360,height:800},{width:844,height:390}]){await page.setViewportSize(viewport);await page.evaluate(t=>theme(t,false),theme);assert.equal(await page.evaluate(()=>document.querySelector('.sheet').scrollWidth>document.querySelector('.sheet').clientWidth+1),false);}
 // Deletion is explicit, cancellable, durable and keeps unrelated uses and measured inputs.
 await page.locator('#closeModal').click();await page.evaluate(()=>solar.special.open());
 await page.locator('[data-special-edit="roller"]').click();assert.equal(await page.locator('#specialDelete').count(),0);await page.locator('#specialBack').click();
 await page.locator('[data-special-log]').filter({hasText:'Nutzung erfassen'}).last().click();await page.locator('#specialEnergy').fill('50');await page.locator('#specialRecord').click();
 await page.locator('#specialAdd').click();assert.equal(await page.locator('#specialDelete').count(),0);await page.locator('#specialName').fill('Roller');await page.locator('#specialSave').click();
 const accidental=await page.evaluate(()=>specialFixture.profiles.find(p=>p.name==='Roller'&&p.id!=='roller').id);
 await page.locator(`[data-special-log="${accidental}"]`).click();await page.locator('#specialEnergy').fill('80');await page.locator('#specialRecord').click();
 await page.locator(`[data-special-log="${accidental}"]`).click();await page.locator('#specialFrom').fill('2026-11-01T07:00');await page.locator('#specialTo').fill('2026-11-01T08:00');await page.locator('#specialEnergy').fill('150');await page.locator('#specialRecord').click();
 const beforeDelete=await page.evaluate(()=>structuredClone(specialFixture)),rawBefore=await page.evaluate(()=>JSON.stringify(fixture));
 await page.locator(`[data-special-edit="${accidental}"]`).click();await page.locator('#specialDelete').click();assert.match(await page.locator('.sheet').textContent(),/Roller.*2 manuell.*Energiedaten bleiben/s);
 await page.locator('#specialKeep').click();assert.deepEqual(await page.evaluate(()=>specialFixture),beforeDelete);
 await page.locator('#specialDelete').click();await page.evaluate(()=>window.rejectSpecialSave=true);await page.locator('#specialConfirmDelete').click();assert.match(await page.locator('#specialError').textContent(),/nicht erreichbar/);assert.deepEqual(await page.evaluate(()=>specialFixture),beforeDelete);
 await page.evaluate(()=>window.rejectSpecialSave=false);await page.locator('#specialConfirmDelete').click();await page.locator('#specialAdd').waitFor();
 assert.equal(await page.evaluate(id=>specialFixture.profiles.some(p=>p.id===id),accidental),false);assert.equal(await page.evaluate(id=>specialFixture.events.some(e=>e.profileId===id),accidental),false);
 assert.deepEqual(await page.evaluate(()=>specialFixture.profiles),beforeDelete.profiles.filter(p=>p.id!==accidental));assert.deepEqual(await page.evaluate(()=>specialFixture.events),beforeDelete.events.filter(e=>e.profileId!==accidental));assert.equal(await page.evaluate(()=>JSON.stringify(fixture)),rawBefore);
 const persisted=await page.evaluate(()=>JSON.parse(localStorage.getItem('special-use-test')));
 assert.deepEqual(persisted.profiles,beforeDelete.profiles.filter(p=>p.id!==accidental));
 assert.ok(persisted.profiles.some(p=>p.name==='Minibackofen'));
 await page.reload();
 await page.evaluate(()=>solar.special.open());
 assert.deepEqual(await page.evaluate(()=>specialFixture.profiles),persisted.profiles);assert.equal(await page.locator(`[data-special-edit="${accidental}"]`).count(),0);assert.match(await page.locator('.special-list').textContent(),/Minibackofen/);
 await page.locator('#closeModal').click();await page.locator('[data-solar-day="0"]').click();assert.doesNotMatch(await page.locator('.solar-budget').textContent(),/Roller.*80 Wh/);
 if(process.env.WATTPIT_SCREENSHOT_DIR){const fs=require('fs');fs.mkdirSync(process.env.WATTPIT_SCREENSHOT_DIR,{recursive:true});await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{theme('dark',false);});await page.waitForTimeout(100);await page.locator('.sheet').screenshot({path:path.join(process.env.WATTPIT_SCREENSHOT_DIR,'special-use-day.png')});await page.locator('#closeModal').click();await page.locator('#weatherStrip').screenshot({path:path.join(process.env.WATTPIT_SCREENSHOT_DIR,'special-use-weather.png')});}assert.deepEqual(errors,[]);console.log('PASS special uses: details, independent baseline, explicit BMS gaps, named device and consistent modal, 360/844px, dark/light');await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
