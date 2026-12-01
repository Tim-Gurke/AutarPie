const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.WATTPIT_CHROMIUM,
    args: ['--no-sandbox', '--disable-gpu']
  });
  try {
    const page = await browser.newPage({viewport: {width: 412, height: 900}});
    await page.addInitScript(require('./autarpie-fixture.cjs'));
    await page.addInitScript(() => {
      window.journalRequests = [];
      window.focusChanges = [];
      WattPit.setReadFocus = (focus, detail) => focusChanges.push({focus, detail});
      WattPit.requestHistory = json => {
        const request = JSON.parse(json);
        if (request.method==='chargerJournal') journalRequests.push(request);
        else setTimeout(() => onHistoryResult({id:request.id,data:{points:[],summary:{}}}),0);
      };
      WattPit.chargerJournal = () => '{}';
    });
    await page.goto(pathToFileURL(path.resolve(__dirname,'../app/src/main/assets/index.html')).href);
    await page.evaluate(() => document.getElementById('apOpenChargerJournal').click());
    const status = page.locator('#apJournalStatus');
    assert.match(await status.textContent(), /werden abgeglichen/);
    const first = await page.evaluate(() => journalRequests.at(-1));
    assert.equal(first.args[2], '');
    assert.match(first.focus, /detail:608pd-journal$/);
    await page.evaluate(id => {
      const now = Date.now();
      onHistoryResult({id, data:{sessions:[{
        name:'Testlader',role:'house-source',mode:1,startAt:now-120000,lastAt:now-60000,
        observedMillis:60000,batteryWh:3.25,state:'incomplete',hasGap:true
      }],sampleCount:2}});
    }, first.id);
    const sessions = page.locator('#apJournalRows');
    assert.match(await sessions.textContent(), /Testlader.*Wohnwagenakku.*3,25 Wh.*Messlücke/);
    await page.evaluate(() => document.getElementById('apJournalRefresh').click());
    assert.match(await sessions.textContent(), /3,25 Wh/);
    await page.locator('#apJournalDays').selectOption('7');
    assert.doesNotMatch(await sessions.textContent(), /3,25 Wh/);
    for(const request of await page.evaluate(() => journalRequests.slice(1))) {
      await page.evaluate(id => onHistoryResult({id,data:{error:'Zentrale nicht erreichbar'}}),request.id);
    }
    const last = await page.evaluate(() => journalRequests.at(-1));
    await page.evaluate(id => onHistoryResult({id,data:{error:'Zentrale nicht erreichbar'}}), last.id);
    assert.match(await status.textContent(), /Zentrale nicht erreichbar/);
    await page.locator('#closeModal').click();
    assert.equal(await page.evaluate(() => focusChanges.at(-1).detail), false);
    console.log('PASS 608PD journal focus, retained measurements, destination, range and offline feedback.');
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error);process.exitCode=1;});
