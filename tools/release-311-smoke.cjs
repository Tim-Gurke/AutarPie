/* Real shipped weather UI with fictional readings; no physical-device claim. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),wait=require('./browser-wait.cjs');
function weatherFixture(){
 const weather={id:'same-weather-id',metric:'weather',background:'auto',layouts:{compact:{x:0,y:0,w:12,h:6},wide:{x:0,y:0,w:12,h:6}}};
 const board={...apFixture.board,tiles:[weather]},other=JSON.parse(JSON.stringify(board));
 apFixture.board=board;apFixture.workspace=JSON.parse(localStorage.getItem('weather-test-workspace')||'null')||{version:1,pages:[{id:'overview',board},{id:'solar',board:other},{id:'storage',board:JSON.parse(JSON.stringify(other))}],navigation:['overview','solar','storage']};
 const save=WattPit.saveWorkspace;WattPit.saveWorkspace=json=>{const error=save(json);if(!error)localStorage.setItem('weather-test-workspace',json);return error;};
 const original=WattPit.snapshot;WattPit.appVersion=()=>'3.0.12';WattPit.snapshot=()=>{const s=JSON.parse(original()),day=86400000,noon=new Date();noon.setUTCHours(12,0,0,0);s.settings.weatherPlace={name:'Beispielort',latitude:0,longitude:0};s.weather={timezone:'UTC',updated:Date.now(),place:s.settings.weatherPlace,days:Array.from({length:19},(_,i)=>{const date=new Date(+noon+(i-3)*day);return {day:date.toISOString().slice(0,10),hours:i===2?null:i%3===0?8:4,code:[0,2,61][i%3],sunrise:+date-5*3600000,sunset:+date+4*3600000};})};s.solarDaily=s.weather.days.slice(0,3).map((d,i)=>({day:d.day,'Yield(Wh)':300+i*50}));return JSON.stringify(s);};
 WattPit.requestSunsetSoc=(at,id)=>setTimeout(()=>onSolarSunsetSoc({id,point:{t:at,soc:52}}),30);
 const archived=()=>{
  const day=new Date(Date.now()-86400000).toISOString().slice(0,10),from=Date.parse(day+'T11:00:00Z');
  return {day,mobileWh:50,mobileCoveredMillis:7200000,mobilePeriodMillis:86400000,mobilePeriods:[{from,to:from+7200000}]};
 };
 window.weatherMobileRequests=[];
 WattPit.requestMobileArchive=(id,day)=>{
  window.weatherMobileRequests.push(day);
  setTimeout(()=>onMobileArchive(day?{id,error:true}:{id,days:[archived()]}),10);
 };
 WattPit.dailyEnergy=()=>{throw new Error('weather reads the archive instead of requesting raw daily history');};
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.WATTPIT_CHROMIUM?{executablePath:process.env.WATTPIT_CHROMIUM}:{})}),page=await browser.newPage({viewport:{width:412,height:915},locale:'de-DE',timezoneId:'UTC'}),errors=[],out=path.resolve(process.env.WATTPIT_SCREENSHOT_DIR||'app/build/reports/autarpie-ui');fs.mkdirSync(out,{recursive:true});page.on('pageerror',e=>errors.push(e.message));
 const show=async id=>page.evaluate(id=>AutarPieApp.showPage(id),id),close=async()=>page.locator('#closeModal').click();
 const style=()=>page.evaluate(()=>AutarPieApp.dashboard.config.tiles.find(t=>t.metric==='weather').weatherStyle||null);
 const edit=()=>page.evaluate(()=>AutarPieApp.dashboard.editor(AutarPieApp.dashboard.config.tiles.find(t=>t.metric==='weather').id));
 const color=async(id,hex)=>{await page.locator('#'+id+'Hex').fill(hex);await page.locator('#'+id+'Hex').dispatchEvent('input');};
 try{
  await page.addInitScript({content:'('+require('./autarpie-fixture.cjs').toString()+')();('+weatherFixture.toString()+')();'});
  await page.goto('file://'+path.resolve(__dirname,'../app/src/main/assets/index.html'));await wait(page,()=>!!window.WattWeatherStyleUI&&document.querySelectorAll('[data-solar-day]').length>0);assert.deepEqual(errors,[]);
  assert.equal(await page.locator('[data-solar-day]').count(),15);
  assert.deepEqual(await page.locator('[data-solar-day="0"] .solar-bars b').allTextContents(),['Solar','Mobil','Akku']);
  const yesterday=page.locator('[data-weather-history]').last();
  assert.deepEqual(await yesterday.locator('.solar-bars b').allTextContents(),['Soll','Ist','Mobil']);
  await wait(page,()=>document.querySelector('[data-weather-history]:has(+ [data-solar-day="0"]) .solar-scale-mobile em')?.textContent.includes('50 Wh'));
  const requests=await page.evaluate(()=>weatherMobileRequests.filter(Boolean));
  await yesterday.evaluate(e=>e.click());
  assert.match(await page.locator('#modalBody').textContent(),/50 Wh.*Teilwert.*2 h von 24 h/);
  assert.match(await page.locator('#modalBody').textContent(),/11:00–13:00/);
  assert.deepEqual(await page.evaluate(()=>weatherMobileRequests.filter(Boolean)),requests,'opening a stored day does not trigger a new mobile calculation');
  await close();
  await page.locator('[data-solar-day="0"]').click();assert.equal(await page.locator('#modalTitle').textContent(),'Solarvorschau','one ordinary tap still opens the selected day immediately');
  await page.locator('[data-weather-editor]').click();assert.equal(await page.locator('#modalTitle').textContent(),'Wetterkachel anpassen');await page.locator('#weatherColors>summary').click();
  await page.locator('#weatherColors details>summary').click();await color('weatherColor-text','#102030');await color('weatherColor-muted','#405060');await color('weatherColor-solar','#cc8800');await color('weatherColor-battery','#008844');await color('weatherColor-extras','#7744cc');await color('weatherColor-track','#ccddee');
  await color('weatherPart-sun-sun','#ffaa00');await page.locator('#weatherSymbolType').selectOption('partly');await color('weatherPart-partly-sun','#ffbb11');await color('weatherPart-partly-cloud','#ffffff');await page.locator('#weatherSymbolType').selectOption('rain');await color('weatherPart-rain-cloud','#aaaaaa');await color('weatherPart-rain-rain','#2244ff');
  assert.equal(await style(),null,'preview cannot mutate the live tile');await page.getByRole('button',{name:'Abbrechen',exact:true}).click();assert.equal(await style(),null,'cancel discards the complete staged palette');
  await edit();await page.locator('#weatherColors>summary').click();await page.locator('#weatherColors details>summary').click();await color('weatherColor-text','#102030');await color('weatherColor-muted','#405060');await color('weatherColor-solar','#cc8800');await color('weatherColor-battery','#008844');await color('weatherColor-extras','#7744cc');await color('weatherColor-track','#ccddee');
  await color('weatherPart-sun-sun','#ffaa00');await page.locator('#weatherSymbolType').selectOption('partly');await color('weatherPart-partly-sun','#ffbb11');await color('weatherPart-partly-cloud','#ffffff');await page.locator('#weatherSymbolType').selectOption('rain');await color('weatherPart-rain-cloud','#aaaaaa');await color('weatherPart-rain-rain','#2244ff');
  await page.locator('summary').filter({hasText:'Farben & Hintergrund'}).click();await page.locator('#tileBackgroundMode').selectOption('custom');await color('tileBackground','#f0e4d4');await page.locator('#saveTile').click();const saved=await style();assert.equal(saved.icons.partly.cloud,'#ffffff');assert.equal(saved.colors.text,'#102030');assert.equal(saved.colors.track,'#ccddee');assert.equal(await page.locator('.solar-scale-expected').first().evaluate(e=>getComputedStyle(e).color),'rgb(16, 32, 48)','primary text applies immediately after saving');assert.equal(await page.locator('.ap-weather-past time').first().evaluate(e=>getComputedStyle(e).color),'rgb(64, 80, 96)','secondary text applies immediately after saving');
  for(const [type,part,hex]of [['sun','sun','#ffaa00'],['partly','sun','#ffbb11'],['partly','cloud','#ffffff'],['rain','cloud','#aaaaaa'],['rain','rain','#2244ff']])assert.equal(await page.locator('#weatherDays svg[data-weather-type="'+type+'"] [data-weather-part="'+part+'"]').first().getAttribute('stroke'),hex);
  assert.equal(await page.locator('#weatherDays mask g').first().getAttribute('stroke'),'black','component colors cannot alter the cloud mask');const track=await page.locator('[data-solar-day="0"] .solar-track').first().evaluate(e=>({missing:e.closest('.solar-scale-row').classList.contains('solar-no-data'),color:getComputedStyle(e).backgroundColor,image:getComputedStyle(e).backgroundImage}));if(track.missing)assert.match(track.image,/rgb\(204, 221, 238\)/,'unknown values retain the chosen track color in their striped pattern');else assert.equal(track.color,'rgb(204, 221, 238)');
  await show('solar');assert.equal(await style(),null,'another dashboard with the same tile id starts independent');await edit();await page.locator('#weatherColors>summary').click();await page.locator('#weatherColors details>summary').click();await color('weatherColor-text','#f4e5d6');await page.locator('#saveTile').click();
  await show('overview');assert.deepEqual(await style(),saved);await show('storage');assert.equal(await style(),null);await show('overview');
  await page.reload();await wait(page,()=>!!window.WattWeatherStyleUI&&document.querySelectorAll('[data-solar-day]').length>0);await show('overview');assert.deepEqual(await style(),saved,'saved palette survives app reload');await show('solar');assert.equal((await style()).colors.text,'#f4e5d6');await show('overview');
  const scoped=await page.evaluate(()=>WattSettingsCore.normalize({format:'wattnpit-settings',version:1,settings:{theme:'dark',palette:'classic',capacity:100,sampleSeconds:10,miniRange:'today'},dashboard:AutarPieApp.dashboard.config,equipment:{version:1,groups:[]},workspace:AutarPieUI.workspace}).workspace.pages.filter(p=>['overview','solar'].includes(p.id)).map(p=>({id:p.id,style:p.board.tiles.find(t=>t.metric==='weather').weatherStyle})));
  assert.equal(scoped.find(p=>p.id==='overview').style.colors.text,'#102030');assert.equal(scoped.find(p=>p.id==='solar').style.colors.text,'#f4e5d6');
  for(const viewport of [{width:320,height:900},{width:412,height:915},{width:915,height:412}])for(const theme of ['light','dark']){
   await page.setViewportSize(viewport);await page.evaluate(theme=>{AutarPieUI.appearance.theme=theme;AutarPieUI.applyAppearance();WattDisplay.apply(150);},theme);await page.locator('#weatherDays').evaluate(e=>e.scrollLeft=0);
   const cells=await page.locator('.ap-weather-past').evaluateAll(cells=>cells.map(c=>{const a=c.querySelector('.solar-scale-expected').getBoundingClientRect(),b=c.querySelector('.solar-scale-actual').getBoundingClientRect();return {a:a.toJSON(),b:b.toJSON(),values:[...c.querySelectorAll('em')].map(e=>({width:e.clientWidth,scroll:e.scrollWidth}))};}));
   assert.equal(cells.length,14);for(const c of cells){assert.ok(c.a.bottom<=c.b.top+.5,'historical Soll and Ist rows must not overlap: '+JSON.stringify(c));assert.ok(c.values.every(v=>v.scroll<=v.width+1),'historical values must fit their own row');}
   await page.locator('[data-weather-history]').nth(11).evaluate(e=>e.click());assert.equal(await page.locator('#modalTitle').textContent(),'Wetterrückschau');await wait(page,()=>document.getElementById('modalBody').textContent.includes('52 %'));assert.equal(await page.locator('[data-weather-editor]').count(),1);await page.locator('[data-weather-editor]').click();assert.equal(await page.locator('#modalTitle').textContent(),'Wetterkachel anpassen');await page.getByRole('button',{name:'Abbrechen',exact:true}).click();
  }
  await edit();
  const barSettings=page.locator('[data-weather-field-selection="dayBars"]');
  await barSettings.locator('summary').click();
  await barSettings.getByRole('button',{name:'Akku nach oben'}).click();
  await page.getByText('Inhalte der Tagesvorschau',{exact:true}).click();
  await page.locator('#weatherTemperaturesInline').check();
  await page.locator('#saveTile').click();
  await wait(page,()=>document.querySelector('[data-solar-day="0"] .solar-inline-temperatures'));
  assert.deepEqual(await page.locator('[data-solar-day="0"] .solar-bars b').allTextContents(),['Solar','Akku','Mobil']);
  await wait(page,()=>JSON.parse(localStorage.getItem('weather-test-workspace'))?.pages
    .find(p=>p.id==='overview')?.board.tiles.find(t=>t.metric==='weather')?.weatherStyle?.temperaturesInline);
  await page.reload();
  await wait(page,()=>!!window.WattWeatherStyleUI&&document.querySelectorAll('[data-solar-day]').length>0);
  await show('overview');
  await wait(page,()=>document.querySelector('[data-solar-day="0"] .solar-inline-temperatures'));
  assert.deepEqual((await style()).dayBars,['solar','battery','mobile']);
  await page.setViewportSize({width:412,height:915});await page.evaluate(()=>{WattDisplay.apply(100);document.getElementById('toast').hidden=true;});await page.locator('#weatherDays').evaluate(e=>e.scrollLeft=0);await page.screenshot({path:path.join(out,'autarpie-3.0.12-weather.png'),animations:'disabled'});
  await page.locator('[data-solar-day="1"]').evaluate(e=>e.click());assert.match(await page.locator('#modalBody').textContent(),/Solarvorschau|Schätzung/);await page.locator('[data-weather-editor]').click();await page.locator('#weatherColors>summary').click();await page.locator('#weatherSymbolType').selectOption('partly');await page.screenshot({path:path.join(out,'autarpie-3.0.12-weather-settings.png'),animations:'disabled'});assert.deepEqual(errors,[]);
  await close();
  await page.evaluate(()=>{
   const base=WattSolarCore.forecast,day=86400000;
   WattSolarCore.forecast=(...args)=>base(...args).map(row=>({...row,fixed:400,mobile:50,total:450}));
   const date=i=>new Date(Date.now()+i*day).toISOString().slice(0,10);
   const time=Array.from({length:15},(_,i)=>date(i+15));
   const previous=WattPit.snapshot;
   WattPit.snapshot=()=>{const snapshot=JSON.parse(previous());snapshot.weatherTrend={updated:Date.now(),data:{daily:{time,sunshine_duration:time.map(()=>14400)}}};return JSON.stringify(snapshot);};
   WattSolarCore.trendForecast=()=>time.map(day=>({day,fixed:400,mobile:50,total:450}));
   const tile=AutarPieApp.dashboard.config.tiles.find(tile=>tile.metric==='weather');
   tile.weatherStyle={...tile.weatherStyle,forecastWeekBars:['sun','solar','mobile']};
   AutarPieApp.solar.renderKey='';
   poll();
  });
  await wait(page,()=>document.querySelector('[data-weather-future-week] .solar-scale-mobile'));
  for(const [selector,labels] of [['[data-solar-day="0"]',['Solar','Mobil']],['[data-weather-future-week]',['Ø Solar','Ø Mobil']]]){
   const card=page.locator(selector).first();
   const rows=await card.locator('.solar-scale-row').evaluateAll(elements=>elements.map(row=>{
    const track=row.querySelector('.solar-track'),amount=row.querySelector('em');
    return {label:row.querySelector('b').textContent,width:track.getBoundingClientRect().width,filled:parseFloat(track.firstChild.style.width),
     inline:amount.getBoundingClientRect().right<=track.getBoundingClientRect().right+.5,text:amount.textContent};
   }));
   const [fixed,mobile]=labels.map(label=>rows.find(row=>row.label===label));
   assert.match(fixed.text,/400 Wh/);assert.match(mobile.text,/50 Wh/);
   assert.ok(rows.every(row=>row.width===fixed.width&&row.inline),'all tracks in a card share width and contain the numbers');
   assert.equal(mobile.filled,fixed.filled/8);
  }
  await page.locator('[data-weather-future-week]').first().evaluate(e=>e.click());
  assert.match(await page.locator('#modalBody').textContent(),/Solarertrag fest Ø pro Tag≈ 400 Wh.*Solarertrag mobil Ø pro Tag≈ 50 Wh/);
  await close();
  await page.locator('[data-solar-day="0"]').evaluate(e=>e.scrollIntoView({block:'nearest',inline:'start'}));
  await page.locator('#weatherStrip').screenshot({path:path.join(out,'autarpie-3.2.4-vorschau.png'),animations:'disabled'});
  await yesterday.evaluate(e=>e.scrollIntoView({block:'nearest',inline:'end'}));
  await wait(page,()=>document.querySelector('[data-weather-history]:has(+ [data-solar-day="0"]) .solar-scale-mobile em')?.textContent.includes('50 Wh'));
  await page.locator('#weatherStrip').screenshot({path:path.join(out,'autarpie-3.2.4-wetter.png'),animations:'disabled'});
  assert.deepEqual(errors,[]);
  console.log('PASS per-tile weather colors, persistence, history detail and partial periods, equal-width tracks and the 400-to-50 Wh scale in daily and weekly forecasts.');
 }catch(e){await page.screenshot({path:path.join(out,'release-311-failure.png'),fullPage:true}).catch(()=>{});console.error('Page errors:',errors);throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
