/* Real shipped UI and acknowledged viewer commands, neutral places only. No APK/radio test. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),wait=require('./browser-wait.cjs');
(async()=>{
 const root=path.resolve(__dirname,'../app/src/main/assets'),out=process.env.WATTPIT_SCREENSHOT_DIR||'app/build/reports/stay-confirmation';fs.mkdirSync(out,{recursive:true});
 const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}try{res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const errors=[];
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.WATTPIT_CHROMIUM,args:['--no-sandbox','--disable-gpu']});const page=await browser.newPage({viewport:{width:412,height:915},locale:'de-DE',timezoneId:'Europe/Berlin'});page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date('2026-11-20T06:00:00Z'));
  await page.addInitScript(require('./autarpie-fixture.cjs'));
  await page.addInitScript(()=>{
   const now=Date.now(),H=3600000,D=24*H,A={key:'50000:8000',latitude:50,longitude:8,name:'Beispielort A'},B={key:'51000:9000',latitude:51,longitude:9,name:'Beispielort B'};
   const fresh=()=>({version:1,protocol:1,stayConfirmationSupported:true,revision:1,defaults:{water:20,waterContainer:20,gas:11},events:[50,30,10,0].map((n,i)=>({id:'neutral-bottle-'+i,kind:'gas',type:'swap',at:now-n*D,amount:11,empty:true,site:A})),sites:[{at:now-50*D,until:now-8*D,site:A},{at:now-6*D,until:now+H,site:A}],confirmedStays:[],weather:{version:2,siteKey:A.key,place:A,currentPlace:A,updated:now,forecastUpdated:now,history:[{source:'archive',site:A.key,from:now-50*D,to:now-30*D,heat:3,windHeat:2},{source:'archive',site:A.key,from:now-30*D,to:now-10*D,heat:5,windHeat:2},{source:'archive',site:A.key,from:now-10*D,to:now,heat:12,windHeat:2}],forecast:[{source:'forecast',site:A.key,from:now,to:now+16*D,heat:18,windHeat:2}]}});
   apFixture.supplies=JSON.parse(localStorage.getItem('neutral-stays-config')||'null')||fresh();apFixture.resetStays=()=>{apFixture.supplies=fresh();localStorage.setItem('neutral-stays-config',JSON.stringify(apFixture.supplies));};apFixture.online=true;apFixture.plantRevision=1;apFixture.writes=0;apFixture.requests=[];apFixture.learnCalls=0;
   let core;Object.defineProperty(window,'WattSuppliesCore',{configurable:true,get:()=>core,set:v=>{core=v;const learn=v.learn;v.learn=(...args)=>{apFixture.learnCalls++;return learn(...args);};}});
   const snapshot=WattPit.snapshot;WattPit.appVersion=()=>'3.1.6';WattPit.isLanViewer=()=>true;WattPit.controlRevision=()=>apFixture.plantRevision;WattPit.lanState=()=>JSON.stringify({role:'viewer',id:'neutral-stays-plant',connected:apFixture.online});WattPit.snapshot=()=>{const s=JSON.parse(snapshot());s.lan={role:'viewer',id:'neutral-stays-plant',connected:apFixture.online};s.controlRevision=apFixture.plantRevision;s.settings.weatherPlace=A;return JSON.stringify(s);};WattPit.suppliesSnapshot=()=>JSON.stringify(apFixture.supplies);WattPit.saveSupplies=()=>{throw Error('Viewer must use acknowledged controls');};WattPit.refreshLan=()=>{};WattPit.refreshSuppliesWeather=()=>{};
   WattPit.searchSupplyPlaces=query=>setTimeout(()=>onSupplyPlaces({query,places:[B]}),10);
   WattPit.requestPlantCommand=json=>{const command=JSON.parse(json),value=JSON.parse(command.args[0]);apFixture.requests.push(value);setTimeout(()=>{
    if(apFixture.reject||!apFixture.online){onPlantResult({id:command.id,error:apFixture.reject||'Zentrale nicht erreichbar.'});return;}
    if(command.revision!==apFixture.plantRevision){onPlantResult({id:command.id,error:'Daten wurden inzwischen geändert.'});return;}
    const config=apFixture.supplies;if(value.op==='confirmStay'){const stay={id:value.id,from:value.from,to:value.to,site:value.site,source:'user-confirmed',updated:now},index=config.confirmedStays.findIndex(s=>s.id===value.id);if(index<0)config.confirmedStays.push(stay);else config.confirmedStays[index]=stay;}else if(value.op==='deleteStay')config.confirmedStays=config.confirmedStays.filter(s=>s.id!==value.id);else throw Error('Unexpected command');
    config.revision++;apFixture.writes++;apFixture.plantRevision++;localStorage.setItem('neutral-stays-config',JSON.stringify(config));onPlantResult({id:command.id,ok:true,revision:apFixture.plantRevision});
   },350);};
  });
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await wait(page,()=>!!AutarPieApp.supplies.modelStore?.value);await page.locator('[data-page="supplies"]').click();
  const question=page.locator('.supply-stay-question'),profile=()=>page.evaluate(()=>AutarPieApp.supplies.analysis.gas),original=await page.evaluate(()=>JSON.stringify([apFixture.supplies.events,apFixture.supplies.sites]));
  const pastPanel=page.locator('#pastStayQuestions');
  const openPast=async()=>{if(!await pastPanel.evaluate(el=>el.open))await pastPanel.locator('summary').click();};
  assert.equal(await question.isVisible(),false,'historical gaps wait for an explicit review');
  await openPast();
  assert.match(await question.textContent(),/Warst du weiterhin in Beispielort A/);assert.match(await question.textContent(),/48 Stunden/);assert.equal((await profile()).weatherStatus.weatherIntervals,2);assert.ok((await profile()).expectedDaily>=1.1);assert.match(await page.locator('#supplies-gas .supply-facts').textContent(),/1,10 kg\/Tag/);assert.match(await page.locator('#supplies-gas .supply-facts').textContent(),/damaliges Vergleichswetter unvollständig/);
  for(const theme of ['dark','light']){await page.evaluate(theme=>{AutarPieUI.appearance.theme=theme;AutarPieUI.applyAppearance();},theme);await question.screenshot({path:path.join(out,'stay-question-'+theme+'.png')});assert.equal(await page.evaluate(()=>document.body.scrollWidth>innerWidth),false);}
  await page.locator('[data-stay-yes]').click();assert.equal(await page.evaluate(()=>apFixture.writes),0,'no success before host acknowledgement');assert.equal(await page.locator('#stayEditor').count(),0,'Yes requires no date/place form');await wait(page,()=>apFixture.writes===1&&AutarPieApp.supplies.analysis.gas.weatherStatus.weatherIntervals===3);assert.equal(await question.count(),0);assert.equal(await page.evaluate(()=>JSON.stringify([apFixture.supplies.events,apFixture.supplies.sites])),original);assert.equal(await page.evaluate(()=>apFixture.requests[0].from),Date.parse('2026-11-12T06:00:00Z'));assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('autarpie-supply-outbox-v1')||'[]').length),0,'stay confirmations use no optimistic journal overlay');
  await page.locator('.supply-confirmed-stays:not(#pastStayQuestions) summary').click();await page.locator('.supply-confirmed-stays:not(#pastStayQuestions)').screenshot({path:path.join(out,'stay-confirmed.png')});await page.reload();await wait(page,()=>!!AutarPieApp.supplies.modelStore?.value);await page.locator('[data-page="supplies"]').click();assert.equal(await question.count(),0);assert.equal(await page.evaluate(()=>apFixture.learnCalls),0,'restart reuses stored factors including the confirmed stay');assert.equal((await profile()).weatherStatus.weatherIntervals,3);
  await page.locator('.supply-confirmed-stays:not(#pastStayQuestions) summary').click();await page.locator('[data-stay-edit]').click();await page.locator('#stayTo').fill('2026-11-14T06:00');await page.locator('#stayCancel').click();assert.equal(await question.count(),0,'cancel correction preserves the confirmation');await page.locator('[data-stay-delete]').click();await page.locator('#stayKeep').click();assert.equal(await question.count(),0);await page.locator('[data-stay-delete]').click();await page.locator('#supplySave').click();await wait(page,()=>!!document.querySelector('[data-stay-no]'));await openPast();
  await page.locator('[data-stay-no]').click();assert.equal(await page.locator('#stayPlace').inputValue(),'');await page.locator('#supplySave').click();assert.match(await page.locator('#supplyError').textContent(),/Ort.*Zeitraum/);await page.locator('#stayQuery').fill('Beispielort B');await page.locator('#staySearch').click();await page.locator('#stayResults button').click();await page.locator('#stayPlace').selectOption('50000:8000');await page.locator('#stayPlace').selectOption('51000:9000');await page.locator('#stayFrom').fill('2026-11-12T13:00');
  await page.locator('#stayEditor').screenshot({path:path.join(out,'stay-correction.png')});assert.equal(await page.evaluate(()=>document.body.scrollWidth>innerWidth),false);await page.locator('#supplySave').click();await wait(page,()=>document.getElementById('modal').hidden);assert.equal(await page.evaluate(()=>apFixture.supplies.confirmedStays[0].site.key),'51000:9000');assert.equal(await page.evaluate(()=>apFixture.supplies.confirmedStays[0].from),Date.parse('2026-11-12T12:00:00Z'));assert.equal(await page.evaluate(()=>JSON.stringify([apFixture.supplies.events,apFixture.supplies.sites])),original);
  await wait(page,()=>AutarPieApp.supplies.analysis.gas.modelPending===false);assert.equal((await profile()).weatherStatus.weatherIntervals,2,'choosing another site does not invent its historical weather');
  await page.evaluate(()=>{apFixture.resetStays();AutarPieApp.poll();AutarPieApp.supplies.render();});await openPast();await wait(page,()=>AutarPieApp.supplies.analysis.gas.modelPending===false);
  for(const theme of ['dark','light']){await page.evaluate(theme=>{AutarPieUI.appearance.theme=theme;AutarPieUI.applyAppearance();document.querySelector('.bottom-nav').hidden=true;document.getElementById('plantActionStatus').hidden=true;document.getElementById('toast').hidden=true;},theme);await page.locator('#supplies-gas').screenshot({path:path.join(out,'gas-3.1.6-'+theme+'.png'),animations:'disabled'});await page.evaluate(()=>document.querySelector('.bottom-nav').hidden=false);}
  await page.evaluate(()=>{apFixture.reject='Bestätigung konnte nicht gespeichert werden.';AutarPieApp.poll();AutarPieApp.supplies.render();});await page.locator('[data-stay-yes]').click();await wait(page,()=>document.getElementById('pastStayQuestionError')?.textContent.includes('nicht gespeichert'));assert.equal(await page.evaluate(()=>apFixture.supplies.confirmedStays.length),0);assert.equal(await question.count(),1);
  await page.evaluate(()=>{apFixture.reject='';apFixture.online=false;AutarPieApp.poll();AutarPieApp.supplies.render();});assert.equal(await page.locator('[data-stay-yes]').isDisabled(),true);assert.match(await question.textContent(),/Zentrale verbinden/);
  await page.evaluate(()=>{apFixture.online=true;apFixture.supplies.stayConfirmationSupported=false;AutarPieApp.poll();AutarPieApp.supplies.render();});assert.equal(await page.locator('[data-stay-yes]').isDisabled(),true);assert.match(await question.textContent(),/Zentrale und Anzeige aktualisieren/);
  await page.evaluate(()=>{apFixture.supplies.stayConfirmationSupported=true;AutarPieApp.poll();AutarPieApp.supplies.render();});await page.setViewportSize({width:1100,height:950});assert.equal(await page.evaluate(()=>document.body.scrollWidth>innerWidth),false);await page.locator('#supplies-gas').screenshot({path:path.join(out,'gas-forecast-wide.png')});assert.deepEqual(errors,[]);
  // The actual card stays quiet for a new half-hour gap, including after a saved answer.
  const expiry=await page.evaluate(()=>{
   const expiry=Date.now()-30*60000,config=apFixture.supplies;
   config.sites=[{...config.sites[0],until:expiry}];
   config.events.at(-1).at=expiry-3600000;
   AutarPieApp.supplies.render();
   return expiry;
  });
  assert.equal(await question.count(),0);
  await page.clock.setFixedTime(new Date(expiry+86400000));
  await page.evaluate(()=>AutarPieApp.supplies.render());
  assert.match(await question.textContent(),/Bist du weiterhin in Beispielort A/);
  await page.locator('[data-stay-yes]').click();
  await wait(page,()=>!document.querySelector('.supply-stay-question'));
  await page.clock.setFixedTime(new Date(expiry+86400000+30*60000));
  await page.evaluate(()=>AutarPieApp.supplies.render());
  assert.equal(await question.count(),0);
  await page.clock.setFixedTime(new Date(expiry+3*86400000));
  await page.evaluate(()=>{
   const config=apFixture.supplies,site=config.events[0].site;
   config.confirmedStays=[];
   config.weatherSites=[{at:config.events[0].at,site}];
   config.weather.location={automatic:true,confirmed:site,lastAt:config.sites[0].until,
    status:'Bestätigter Stellplatz: Beispielort A. Er gilt bis zu deiner nächsten Ortsänderung.'};
   AutarPieApp.supplies.render();
  });
  await wait(page,()=>document.querySelector('.supply-weather')?.textContent.includes('Bestätigter Stellplatz: Beispielort A'));
  assert.equal(await question.count(),0,'a known stationary site never triggers a question because GPS is stale');
  assert.match(await page.locator('.supply-weather').textContent(),/davon 3 fürs Wetterlernen geeignet/);
  if(process.env.AUTARPIE_STATIONARY_SCREENSHOT){
   await page.locator('.supply-weather').screenshot({path:process.env.AUTARPIE_STATIONARY_SCREENSHOT,animations:'disabled'});
  }
  console.log('PASS actual UI: Yes without typing, acknowledged persistence and saved-model restart, No/cancel/search/edit/delete, honest weather gaps, offline/old-host/error handling, both themes and mobile/wide layouts.');
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exit(1);});
