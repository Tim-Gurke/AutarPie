/* Production AutarPie surface, fictional readings and explicit persistence assertions. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),wait=require('./browser-wait.cjs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.WATTPIT_CHROMIUM?{executablePath:process.env.WATTPIT_CHROMIUM}:{})}),page=await browser.newPage({viewport:{width:412,height:915},locale:'de-DE',timezoneId:'Europe/Berlin'}),errors=[];
 const out=path.resolve(process.env.WATTPIT_SCREENSHOT_DIR||'app/build/reports/autarpie-ui');fs.mkdirSync(out,{recursive:true});page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.addInitScript(require('./autarpie-fixture.cjs'));
  await page.goto('file://'+path.resolve(__dirname,'../app/src/main/assets/index.html'));await wait(page,()=>!!window.AutarPieUI&&!!window.AutarPieEnergy);assert.deepEqual(errors,[]);
  assert.equal(await page.locator('#themeToggle').isVisible(),false);assert.match(await page.locator('.wordmark').textContent(),/AutarPie/);assert.equal(await page.locator('[data-tile]').count(),6);
  const original=await page.evaluate(()=>dashboard.config.tiles.map(t=>({id:t.id,layouts:t.layouts})));
  await page.locator('#autarpieAreas').click();assert.equal(await page.locator('[data-area]').count(),9);assert.equal(await page.locator('[data-area=weather]').textContent(),'Wetter');await page.locator('#autarpieNew').click();await page.locator('#apDashName').fill('Winter');await page.locator('#apDashSource').selectOption('overview');await page.locator('#apDashSave').click();await wait(page,()=>document.querySelector('.page.active h1')?.textContent==='Winter');assert.deepEqual(await page.evaluate(()=>dashboard.config.tiles.map(t=>({id:t.id,layouts:t.layouts}))),original);await page.locator('#editDashboard').click();
  await page.locator('[data-tile]').first().click();await page.locator('#tileActionSettings').click();await page.locator('#removeTile').click();assert.match(await page.locator('#modalTitle').textContent(),/entfernen/);await page.locator('#cancelRemoveTile').click();await page.locator('#cancelTile').click();assert.equal(await page.locator('[data-tile]').count(),6);
  await page.locator('[data-tile]').first().click();await page.locator('#tileActionSettings').click();await page.locator('summary').filter({hasText:'Farben & Schrift'}).click();await page.locator('#tileBackgroundMode').selectOption('gradient');await page.locator('#tileBackgroundAngle').fill('275');await page.locator('#saveTile').click();assert.equal(await page.evaluate(()=>dashboard.config.tiles[0].backgroundSurface.angle),275);
  await page.locator('#autarpieAreas').click();await page.locator('[data-area="overview"]').click();assert.equal(await page.evaluate(()=>dashboard.config.tiles[0].backgroundSurface===undefined),true,'a copied dashboard must not modify its source');
  await page.locator('#autarpieAreas').click();await page.locator('#autarpieManage').click();await page.locator('[data-pin="model"]').check();await page.locator('#apManageClose').click();assert.equal(await page.locator('.bottom-nav [data-page="model"]').count(),1);
  await page.evaluate(()=>AutarPieUI.openSettings('design'));await page.locator('#apSizeOpen').click();await page.locator('#apSize').fill('110');await page.locator('#apSize').dispatchEvent('input');assert.equal(await page.evaluate(()=>apFixture.scaleWrites),0);await page.locator('#apSizeCancel').click();assert.equal(await page.evaluate(()=>WattDisplay.value),100);assert.equal(await page.evaluate(()=>apFixture.scaleWrites),0);
  await page.locator('#apSizeOpen').click();await page.locator('#apSize').fill('105');await page.locator('#apSize').dispatchEvent('input');await page.locator('#apSizeSave').click();assert.equal(await page.evaluate(()=>apFixture.scale),105);assert.equal(await page.evaluate(()=>apFixture.scaleWrites),1);await page.evaluate(()=>WattDisplay.apply(100));
  await page.locator('#apAppearance').click();await page.locator('#apTheme').selectOption('dark');await page.locator('#apAppearanceSave').click();await page.evaluate(()=>AutarPieApp.showPage('overview'));await page.evaluate(()=>document.getElementById('toast').hidden=true);await page.screenshot({path:path.join(out,'autarpie-3.0.4-dark.png'),fullPage:false,animations:'disabled'});
  await page.evaluate(()=>AutarPieUI.openSettings('design'));await page.locator('#apAppearance').click();await page.locator('#apTheme').selectOption('light');await page.locator('#apAppearanceSave').click();await page.evaluate(()=>{AutarPieApp.showPage('overview');AutarPieApp.poll();});assert.equal(await page.locator('html').getAttribute('data-theme'),'light');await page.evaluate(()=>document.getElementById('toast').hidden=true);await page.screenshot({path:path.join(out,'autarpie-3.0.4-light.png'),fullPage:false,animations:'disabled'});
  await page.evaluate(()=>{AutarPieApp.showPage('settings');document.getElementById('apSettingsBack').click();document.getElementById('toast').hidden=true;});await page.screenshot({path:path.join(out,'autarpie-3.0.4-settings.png'),fullPage:false,animations:'disabled'});
  await page.evaluate(()=>{
    const phone=AutarPieApp.native;
    phone.openCentralScreen=()=>window.opened=true;
    phone.confirmCentralRestart=()=>window.asked=true;
    phone.isLanViewer=()=>true;
    document.querySelectorAll('[data-app-version]').forEach(n=>n.textContent='3.7.1');
    Object.defineProperty(AutarPieApp,'snapshot',{value:{...AutarPieApp.snapshot,lan:{role:'viewer',connected:true},running:true,
      devices:[{name:'SmartSolar',seen:Date.now()-4000},{name:'SmartShunt',seen:Date.now()-2000}],
      restart:{version:'3.7.1',screen:true,enabled:true,token:'fixture',blocked:true,reason:'Step-Up-Alarmüberwachung aktiv · Wohnwagen → Roller'}}});
    AutarPieUI.restartStatus();
  });
  assert.equal(await page.locator('#apQuickRestart').isDisabled(),true);
  assert.match(await page.locator('#apQuickReason').textContent(),/Step-Up/);
  await page.locator('#apMirror').click();assert.ok(await page.evaluate(()=>window.opened));
  await page.screenshot({path:path.join(out,'autarpie-3.7.1-light.png'),animations:'disabled'});
  await page.evaluate(()=>{
    AutarPieUI.appearance.theme='dark';AutarPieUI.applyAppearance();
    AutarPieApp.snapshot.restart.blocked=false;AutarPieUI.restartStatus();
  });
  await page.locator('#apQuickRestart').click();assert.ok(await page.evaluate(()=>window.asked));
  await page.screenshot({path:path.join(out,'autarpie-3.7.1-settings.png'),animations:'disabled'});
  await page.evaluate(()=>{AutarPieApp.snapshot.lan.connected=false;AutarPieUI.restartStatus();});
  assert.equal(await page.locator('#apQuickRestart').isDisabled(),true);
  assert.equal(await page.locator('#apMirror').isDisabled(),true);
  await page.evaluate(()=>AutarPieUI.openSettings('central'));
  assert.equal(await page.locator('#apStation').isVisible(),false);
  await page.screenshot({path:path.join(out,'autarpie-3.7.1-central.png'),animations:'disabled'});
  assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[]);console.log('PASS AutarPie: existing layouts, all sections, independent dashboard copy, removal cancellation, per-tile gradient, pinned section, staged display scale, central themes, screenshots.');
  require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'charger-control-smoke.cjs')],{stdio:'inherit',env:{...process.env,PD_SHOTS:out}});
 }catch(e){await page.screenshot({path:path.join(out,'autarpie-ui-failure.png'),fullPage:true}).catch(()=>{});console.error('Page errors:',errors);throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
