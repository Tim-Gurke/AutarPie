(function(){
 'use strict';
 const app=window.AutarPieApp,ui=window.AutarPieUI,A=window.AutarPieCore,C=window.WattDashboardCore,U=window.AutarPieUpdate,H=window.WattColorInput,$=id=>document.getElementById(id),esc=app.escapeHtml,copy=A.clone;
 const field=(label,html)=>`<label class="form-field">${label}${html}</label>`;
 const paletteKey='autarpie-own-colors-v1';
 try{if(!localStorage.getItem('autarpie-ui-defaults-304')){const defaults=JSON.parse(app.native?.uiDefaults?.()||'{}');if([1,2].includes(defaults.version)){if(!localStorage.getItem(paletteKey))localStorage.setItem(paletteKey,JSON.stringify(defaults.ownColors||[]));if(!localStorage.getItem('autarpie-weather-trend-v1'))localStorage.setItem('autarpie-weather-trend-v1',String(defaults.viewSettings?.weatherTrend===true));}localStorage.setItem('autarpie-ui-defaults-304','true');}}catch(_){}

 try{const saved=JSON.parse(app.native?.localPresentation?.()||'{}'),restore=saved.restore&&localStorage.getItem('autarpie-local-restore')!==saved.restore;if(saved.ownColors&&(restore||!localStorage.getItem(paletteKey)))localStorage.setItem(paletteKey,JSON.stringify(saved.ownColors));if(typeof saved.weatherTrend==='boolean'&&(restore||!localStorage.getItem('autarpie-weather-trend-v1')))localStorage.setItem('autarpie-weather-trend-v1',String(saved.weatherTrend));if(restore)localStorage.setItem('autarpie-local-restore',saved.restore);}catch(_){}
 const persistLocal=()=>{try{app.native?.saveLocalPresentation?.(JSON.stringify({ownColors:H.ownColors(),weatherTrend:localStorage.getItem('autarpie-weather-trend-v1')==='true'}));}catch(_){}};

 H.ownColors=()=>{try{return [...new Set(JSON.parse(localStorage.getItem(paletteKey)||'[]').filter(v=>/^#[0-9a-f]{6}$/i.test(v)).map(v=>v.toLowerCase()))].slice(0,512);}catch(_){return [];}};
 H.remember=colors=>{const next=[...new Set([...H.ownColors(),...colors.filter(v=>/^#[0-9a-f]{6}$/i.test(v)).map(v=>v.toLowerCase())])].slice(-512);localStorage.setItem(paletteKey,JSON.stringify(next));persistLocal();};
 persistLocal();
 function collectColors(value,label='',out=new Map()){
  if(typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)){const key=value.toLowerCase();if(!out.has(key))out.set(key,label||value);}
  else if(Array.isArray(value))value.forEach((v,i)=>collectColors(v,label+' '+(i+1),out));
  else if(value&&typeof value==='object')for(const [k,v]of Object.entries(value))collectColors(v,A.CATEGORIES[k]?.name||C.CATALOG[k]?.label||({app:'App-Hintergrund',tile:'Kachelhintergrund',accent:'Akzent',color:'Wertfarbe',first:'Farbe 1',second:'Farbe 2',text:'Text'})[k]||label,out);
  return out;
 }
 // Import only actually stored custom colors; do not fill the own palette with defaults.
 const migrated=[];for(const p of ui.workspace.pages){for(const t of p.board?.tiles||[]){if(t.colorSource==='custom')migrated.push(t.color);if(t.backgroundSurface)migrated.push(t.backgroundSurface.first,t.backgroundSurface.second);}}H.remember(migrated);
 const originalBind=H.bind;
 H.bind=function(id,a,changed=()=>{}){originalBind(id,a,changed);const picker=$(id);if(!picker)return;picker.onclick=e=>{e.preventDefault();openColor(id,changed);};};
 function openColor(id,changed){
  if($('apColorDialog'))return;const initial=H.read(id),layer=document.createElement('dialog');layer.id='apColorDialog';layer.className='ap-color-dialog';
  const colors=collectColors(ui.appearance);for(const p of ui.workspace.pages){collectColors(p.design,p.name,colors);collectColors(p.board,p.name,colors);}const css=getComputedStyle(document.documentElement);for(const [key,name]of [['--text','Text'],['--muted','Sekundärtext'],['--border','Trennlinien'],['--bg','Hintergrund'],['--panel','Kachelfläche'],['--panel2','Zweite Fläche']]){let c=css.getPropertyValue(key).trim();const rgb=c.match(/^rgb\((\d+),?\s+(\d+),?\s+(\d+)\)$/);if(rgb)c='#'+rgb.slice(1).map(v=>Number(v).toString(16).padStart(2,'0')).join('');collectColors(c,name,colors);}collectColors(app.dashboard.config.valueColors,'Messwert',colors);
  const swatches=entries=>entries.map(([c,n])=>`<button type="button" class="ap-swatch" data-swatch="${c}" style="--swatch:${c}" aria-label="${esc(n)} ${c}" title="${esc(n)} ${c}"></button>`).join('');
  layer.innerHTML=`<h2>Farbe anpassen</h2><div id="apColorPreview" class="ap-color-preview"></div>${field('Farbcode',`<input id="apColorHex" value="${initial.toUpperCase()}" maxlength="7" spellcheck="false">`)}${['Rot','Grün','Blau'].map((n,i)=>field(n,`<input type="range" data-rgb="${i}" min="0" max="255" value="${parseInt(initial.slice(1+i*2,3+i*2),16)}">`)).join('')}<details open><summary>App-Farben</summary><div class="ap-swatches">${swatches([...colors])}</div></details><details open><summary>Eigene Farben</summary><div class="ap-swatches">${swatches(H.ownColors().map(c=>[c,'Eigene Farbe']))||'<span class="muted">Übernommene Mischfarben erscheinen hier automatisch.</span>'}</div></details><p id="apColorError" class="form-error"></p><div class="form-actions"><button id="apColorCancel" class="quiet">Abbrechen</button><button id="apColorApply" class="primary">Farbe übernehmen</button></div>`;
  document.body.append(layer);let value=initial;
  const preview=c=>{value=c.toLowerCase();$('apColorHex').value=value.toUpperCase();layer.querySelectorAll('[data-rgb]').forEach(el=>el.value=parseInt(value.slice(1+Number(el.dataset.rgb)*2,3+Number(el.dataset.rgb)*2),16));$('apColorPreview').style.background=value;layer.querySelectorAll('[data-swatch]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.swatch===value)));};
  layer.querySelectorAll('[data-rgb]').forEach(el=>el.oninput=()=>preview('#'+[...layer.querySelectorAll('[data-rgb]')].map(e=>Number(e.value).toString(16).padStart(2,'0')).join('')));
  $('apColorHex').oninput=()=>{const c=$('apColorHex').value.trim();if(/^#[0-9a-f]{6}$/i.test(c)){preview(c);$('apColorError').textContent='';}else $('apColorError').textContent='Bitte #RRGGBB eingeben.';};layer.querySelectorAll('[data-swatch]').forEach(b=>b.onclick=()=>preview(b.dataset.swatch));
  const close=()=>{layer.close();layer.remove();$(id)?.focus({preventScroll:true});};$('apColorCancel').onclick=close;layer.oncancel=e=>{e.preventDefault();close();};
  $('apColorApply').onclick=()=>{if(!/^#[0-9a-f]{6}$/i.test($('apColorHex').value.trim()))return;H.set(id,value);changed(value);H.remember([value]);close();};preview(value);layer.showModal();
 }
 const oldBack=window.handleBack;
 window.handleBack=()=>{const d=$('apColorDialog');if(d){$('apColorCancel').click();return true;}return oldBack();};
 ui.back=function(){if(document.querySelector('.page.active')?.id!=='settings')return false;if(!$('apSettingsBack').hidden){$('apSettingsBack').click();return true;}const previous=this.settingsReturn||this.menuReturn||this.active||'overview';app.showPage(previous);this.areas();this.settingsReturn='';return true;};
 ui.bindShortcutMove=function(){
  const move=(id,target)=>{const old=[...this.workspace.navigation],from=old.indexOf(id);if(from<0||target<0||target>=old.length)return;this.workspace.navigation.splice(from,1);this.workspace.navigation.splice(target,0,id);const error=this.persist();if(error){this.workspace.navigation=old;app.toast(error);return;}this.navigation();this.manage(id);app.toast('Reihenfolge gespeichert.');};
  document.querySelectorAll('[data-move-down]').forEach(b=>b.onclick=()=>move(b.dataset.moveDown,this.workspace.navigation.indexOf(b.dataset.moveDown)+1));
  document.querySelectorAll('[data-drag-shortcut]').forEach(b=>{b.ondragstart=e=>e.dataTransfer.setData('text/plain',b.dataset.dragShortcut);b.onpointerdown=e=>{if(!this.workspace.navigation.includes(b.dataset.dragShortcut))return;const id=b.dataset.dragShortcut,startY=e.clientY;let y=startY;b.setPointerCapture(e.pointerId);b.onpointermove=ev=>{y=ev.clientY;};b.onpointerup=()=>{if(Math.abs(y-startY)<12)return;const target=[...document.querySelectorAll('[data-shortcut]')].find(row=>{const r=row.getBoundingClientRect();return y>=r.top&&y<=r.bottom;});if(target)move(id,this.workspace.navigation.indexOf(target.dataset.shortcut));};};});
  document.querySelectorAll('[data-shortcut]').forEach(row=>{row.ondragover=e=>e.preventDefault();row.ondrop=e=>{e.preventDefault();move(e.dataTransfer.getData('text/plain'),this.workspace.navigation.indexOf(row.dataset.shortcut));};});
 };
 const originalAreas=ui.areas.bind(ui);ui.areas=function(){originalAreas();const b=document.createElement('button');b.className='quiet';b.id='apDashboardDesign';b.textContent='Farben dieses Dashboards';b.onclick=()=>this.editDashboardDesign();$('modalBody').querySelector('.form-actions').append(b);};
 ui.editDashboardDesign=function(){
  const page=this.workspace.pages.find(p=>p.id===(this.visiblePage||this.active)),d=A.dashboardDesign(page.design),effective=A.pageAppearance(this.appearance,page);app.openModal('Dashboard-Design · '+page.name,`<label class="check-field"><input id="apPageEnabled" type="checkbox" ${d.enabled?'checked':''}>Eigenes Dashboard-Design</label><p class="muted">Gemeinsame Vorgaben für diese Seite. Eigene Kachelanpassungen bleiben möglich.</p>${['app','tile'].map(k=>`<h3>${k==='app'?'Seitenhintergrund':'Kachelflächen'}</h3>${field('Darstellung',`<select id="apPageMode-${k}"><option value="solid">Eine Farbe</option><option value="gradient" ${(d[k]||effective[k]).mode==='gradient'?'selected':''}>Farbverlauf</option></select>`)}${field('Farbe 1',H.field('apPageFirst-'+k,(d[k]||effective[k]).first))}${field('Farbe 2',H.field('apPageSecond-'+k,(d[k]||effective[k]).second))}${field('Winkel',`<input id="apPageAngle-${k}" type="number" min="0" max="360" value="${(d[k]||effective[k]).angle}">`)}`).join('')}${field('Akzent',H.field('apPageAccent',d.accent||effective.accent))}<label class="check-field"><input id="apPageValueEnabled" type="checkbox" ${d.value?'checked':''}>Gemeinsame Wert- und Diagrammfarbe</label>${H.field('apPageValue',d.value||effective.colors.scooter)}<label class="check-field"><input id="apPageApplyAll" type="checkbox">Ausgewählte Gestaltung auf alle Kacheln dieses Dashboards anwenden</label><div id="apPagePreview" class="ap-page-preview"></div><p id="apPageError" class="form-error"></p><div class="form-actions"><button id="apPageCancel" class="quiet">Abbrechen</button><button id="apPageSave" class="primary">Speichern</button></div>`);
  const read=()=>{const out={enabled:$('apPageEnabled').checked,accent:H.read('apPageAccent')};for(const k of ['app','tile'])out[k]=A.surface({mode:$('apPageMode-'+k).value,first:H.read('apPageFirst-'+k),second:H.read('apPageSecond-'+k),angle:Number($('apPageAngle-'+k).value)});if($('apPageValueEnabled').checked)out.value=H.read('apPageValue');return out;};
  const preview=()=>{const d=read(),a=A.pageAppearance(this.appearance,{design:d});$('apPagePreview').style.background=A.surfaceCss(a.app);$('apPagePreview').innerHTML=`<strong style="color:${A.textOn(a.app)}">${esc(page.name)}</strong><div style="background:${A.surfaceCss(a.tile)};color:${d.value||A.textOn(a.tile)}">Kachel · 123 W</div>`;};
  for(const id of ['apPageAccent','apPageValue',...['app','tile'].flatMap(k=>['apPageFirst-'+k,'apPageSecond-'+k])])H.bind(id,{native:app.native,toast:app.toast},preview);$('modalBody').querySelectorAll('select,input:not([type=color]):not(.color-code)').forEach(el=>el.addEventListener('change',preview));preview();
  $('apPageCancel').onclick=app.closeModal;$('apPageSave').onclick=()=>{const old=copy(this.workspace),target=this.workspace.pages.find(p=>p.id===page.id),loaded=target.id===this.active,board=copy(loaded?this.board.config:target.board);target.design=read();if($('apPageApplyAll').checked)for(const t of board?.tiles||[]){delete t.backgroundSurface;t.background='auto';if(target.design.value)t.colorSource='value';}if(board)target.board=board;const e=this.persist();if(e){this.workspace=old;$('apPageError').textContent=e;return;}if(loaded){this.board.config=C.normalize(board);this.board.saved=copy(this.board.config);}this.applyAppearance();app.closeModal();};
 };
 function currentView(){return window.WattSettingsCore.create(app.snapshot,ui.board.config,app.equipment.config());}
 async function applyView(view){
  if(view.appearance){const error=await app.native?.saveAppearance?.(JSON.stringify(view.appearance));if(error)throw Error(error);if(!app.native?.saveAppearance)localStorage.setItem('autarpie-appearance-v1',JSON.stringify(view.appearance));}
  const previous=ui.workspace;ui.workspace=A.normalize(view.workspace,view.dashboard);const error=ui.persist();if(error){ui.workspace=previous;throw Error(error);}ui.appearance=A.appearance(view.appearance||ui.appearance);ui.hasAppearance=true;
  if(view.viewSettings){const v=view.viewSettings;if(window.WattDisplay&&window.WattDisplay.value!==v.displayScale){const e=await app.native?.saveDisplayScale?.(v.displayScale);if(e)throw Error(e);if(!app.native?.saveDisplayScale)localStorage.setItem('wattpit-display-scale-v1',String(v.displayScale));window.WattDisplay.restored(v.displayScale);}localStorage.setItem('autarpie-weather-trend-v1',String(v.weatherTrend));if($('apWeatherTrendEnabled'))$('apWeatherTrendEnabled').checked=v.weatherTrend;if(v.rollerDisplay?.length===6){const e=await app.native?.saveRollerDisplay?.(JSON.stringify(v.rollerDisplay));if(e)throw Error(e);if(!app.native?.saveRollerDisplay)localStorage.setItem('wattpit-roller-values-v1',JSON.stringify(v.rollerDisplay));app.roller.values=window.WattRollerCore.normalizeDisplay(v.rollerDisplay);}}
  if(view.ownColors)H.remember(view.ownColors);for(const p of ui.workspace.pages)if(!p.builtin)ui.makePage(p);const active=ui.workspace.pages.some(p=>p.id===ui.active)?ui.active:'overview';ui.loadBoard(active);ui.navigation();app.showPage(active);ui.applyAppearance();
 }
 function defaultsView(current){const v=copy(current);v.appearance=A.appearance({});v.ownColors=H.ownColors();v.viewSettings={displayScale:100,weatherTrend:false,rollerDisplay:window.WattRollerCore.displayDefaults};for(const p of v.workspace.pages){p.design={enabled:false};for(const [i,t]of (p.board?.tiles||[]).entries()){const d=C.tile(t.metric,t.id);for(const k of U.COLOR_KEYS){if(k in d)t[k]=copy(d[k]);else delete t[k];}for(const profile of ['compact','wide'])t.layouts[profile]={x:i%2*6,y:Math.floor(i/2)*6,w:6,h:6};}if(p.board)p.board.valueColors=C.valueColors();}v.dashboard=v.workspace.pages.find(p=>p.id==='overview').board;return v;}
 function resetSource(current,parts){const result=defaultsView(current),factory=A.normalize({},C.defaults()),seeds={storage:['rollerSoc','rollerPower','rollerStored'],solar:['solar','soc','pvVoltage','solarCurrent','state','load','weather'],supplies:['waterStock','waterRange','gasStock','gasRange'],model:['isdtVoltage','isdtCurrent','isdtCapacity']};for(const p of factory.pages)if(!p.board){p.board=C.normalize({version:1,showMiniHistory:false,showRecording:false,lanTileVersion:1,tiles:(seeds[p.id]||[]).map((id,i)=>{const t=C.tile(id,p.id+'-'+id);for(const profile of ['compact','wide'])t.layouts[profile]={x:i%2*6,y:Math.floor(i/2)*6,w:6,h:6};return t;}),blockOrder:['tiles','history','record']});}
  if(parts.includes('selection'))for(const p of result.workspace.pages)p.board=factory.pages.find(x=>x.id===p.id)?.board||C.normalize({version:1,tiles:[],blockOrder:['tiles','history','record'],lanTileVersion:1});
  if(parts.includes('dashboards')){result.workspace.pages=factory.pages.map(p=>({...p,board:result.workspace.pages.find(x=>x.id===p.id)?.board||p.board,design:{enabled:false}}));result.workspace.navigation=factory.navigation;}
  result.dashboard=result.workspace.pages.find(p=>p.id==='overview').board;return result;
 }
 function viewOptions(saved,reset=false){
  const current=currentView(),source=reset?defaultsView(current):saved;
  app.openModal(reset?'Ansicht zurücksetzen':'Ansicht wiederherstellen',`<p class="muted">Mehrere Bereiche kombinieren. Messdaten, Lernwerte, Vorräte, Geräte und Schlüssel bleiben erhalten.</p><label class="check-field"><input id="apViewAll" type="checkbox">Alles auswählen</label>${Object.entries(U.VIEW_PARTS).map(([id,n])=>`<label class="check-field"><input type="checkbox" data-view-part="${id}" ${id==='dashboards'&&!source.workspace?'disabled':''}>${esc(n)}</label>`).join('')}<p id="apViewError" class="form-error"></p><div class="form-actions"><button id="apViewCancel" class="quiet">Abbrechen</button><button id="apViewApply" class="primary">${reset?'Auswahl zurücksetzen':'Auswahl wiederherstellen'}</button></div>`);
  $('apViewAll').onchange=()=>document.querySelectorAll('[data-view-part]:not(:disabled)').forEach(i=>i.checked=$('apViewAll').checked);$('apViewCancel').onclick=app.closeModal;
  $('apViewApply').onclick=async()=>{try{const parts=[...document.querySelectorAll('[data-view-part]:checked')].map(i=>i.dataset.viewPart);if(!parts.length)throw Error('Bitte mindestens einen Bereich auswählen.');const merged=U.mergeView(current,reset?resetSource(current,parts):source,parts);await applyView(merged);app.closeModal();app.toast(reset?'Ausgewählte Ansicht zurückgesetzt.':'Ausgewählte Ansicht wiederhergestellt.');}catch(e){$('apViewError').textContent=e.message;}};
 }
 // The full portable backup remains readable; this dialog applies only selected view portions.
 window.onAutarPieConfigurationApplied=backup=>{if(backup.workspace){ui.workspace=A.normalize(backup.workspace,backup.dashboard);for(const p of ui.workspace.pages)if(!p.builtin)ui.makePage(p);const active=ui.workspace.pages.some(p=>p.id===ui.active)?ui.active:'overview';ui.loadBoard(active);ui.navigation();ui.afterPage(active);}if(backup.appearance)ui.appearance=A.appearance(backup.appearance);if(backup.ownColors)H.remember(backup.ownColors);ui.applyAppearance();if(backup.viewSettings)applyView(backup).catch(e=>app.toast(e.message));};
 const originalImportPreview=window.onSettingsImportPreview;window.onSettingsImportPreview=result=>{try{const backup=window.WattSettingsCore.normalize(result.backup);viewOptions(backup);const full=document.createElement('button');full.id='apImportFullSettings';full.className='quiet';full.textContent='Vollständige Einstellungen einschließlich Anlage übernehmen';full.onclick=()=>originalImportPreview(result);$('modalBody').append(full);}catch(e){app.toast(e.message);}};
 const dataCard=document.createElement('article');dataCard.className='card';dataCard.innerHTML='<h2>Ansicht sichern & wiederherstellen</h2><p class="muted">Farben, Kacheln, Anordnung und Dashboards einzeln oder gemeinsam zurücksetzen und aus der Einstellungssicherung laden.</p><div class="form-actions"><button id="apViewExport" class="primary">Ansicht sichern</button><button id="apViewImport" class="quiet">Wiederherstellen</button><button id="apViewReset" class="quiet">Zurücksetzen auswählen</button></div>';ui.group('data').prepend(dataCard);
 $('apViewExport').onclick=()=>$('exportConfiguration').click();$('apViewImport').onclick=()=>$('importConfiguration').click();$('apViewReset').onclick=()=>viewOptions(null,true);
 const roller=app.roller;
 roller.journal=function(refresh=false){const now=Date.now(),rows=[...(this.state.journal||[])];if(this.state.session?.active)rows.push({...this.state.session,profile:this.state.profile,active:true});
  const computed=rows.map(s=>{let q={};if(this.a.read)try{q=JSON.parse(this.a.read('rollerEnergy',[s.started,s.active?now:s.ended],'roller-journal-'+s.started));}catch(e){q={error:'Abruf fehlgeschlagen'};}return {...s,...(q.batteryWh!==undefined?q:{}),loading:q.pending,error:q.error||q.refreshError};});
  const key=JSON.stringify([computed,this.state.parkedCharges]);if(refresh&&key===this.journalKey)return;this.journalKey=key;const sheet=$('modal').querySelector('.sheet'),scroll=sheet.scrollTop,expanded=new Set([...document.querySelectorAll('[data-charge-details][open]')].map(d=>d.dataset.chargeDetails)),n=(v,u='')=>C.finite(v)?Number(v).toLocaleString('de-DE',{maximumFractionDigits:2})+(u?' '+u:''):'—',stamp=t=>t?new Date(t).toLocaleString('de-DE'):'Noch offen';
  this.a.openModal('Ladejournal',this.parkedJournal()+(computed.length?computed.slice().reverse().map(s=>{const duration=Math.max(0,(s.active?now:s.ended)-s.started),has=C.finite(s.batteryWh),eff=C.finite(s.measuredEfficiency)&&s.measuredEfficiency>=0&&s.measuredEfficiency<=100?s.measuredEfficiency:null;return `<article class="card ap-charge-entry"><strong>${esc(s.profile?.name||'Roller')}</strong><p>${esc(stamp(s.started))} → ${s.active?'Läuft':esc(stamp(s.ended))}</p><p class="muted">${esc(({inverter:'Wechselrichter + Original-Ladegerät','load-output':'Lastausgang → Step-up → BMS',relay:'Relais → Step-up → BMS · Wohnwagenanteil geschätzt','step-up':'Direkter Step-Up · Profilwert',away:'Auswärts',other:'Anderer Ladeweg'})[s.profile?.chargePath]||'Ladeweg nicht gespeichert')} · ${n(duration/60000,'min')} insgesamt</p><p>BMS-Ladeenergie: <strong>${n(s.batteryWh,'Wh')}</strong></p><p>Wohnwagen-Eingang · gemessen: <strong>${n(s.measuredInputWh,'Wh')}</strong></p><p>Wirkungsgrad gemeinsamer Abschnitte: <strong>${eff===null?'Nicht bestimmbar':n(eff,'%')}</strong></p><p class="muted">${s.error?'Abruf fehlgeschlagen: '+esc(s.error):s.loading&&!has?'Wird berechnet · Daten werden geladen':!has?'Keine geeigneten Messdaten':n(s.observedMillis/60000,'min')+' erfasst · '+n(s.gapMillis/1000,'s')+' ohne Messung'}${s.loading&&has?' · Letzter Stand, Aktualisierung läuft':''}</p><details data-charge-details="${s.started}" ${expanded.has(String(s.started))?'open':''}><summary>Messwerte und Ladungsverlauf</summary><p>Akkustand: ${n(s.startSoc,'%')} → ${n(s.endSoc,'%')}</p><p class="muted">Erste Messung: ${esc(stamp(s.startSocAt))} · Letzte Messung: ${esc(stamp(s.endSocAt))}</p><p>Gemeinsam erfasst: ${n(s.pairedMillis/60000,'min')} · Rollerenergie darin: ${n(s.pairedBatteryWh,'Wh')}</p><p>Verluste dieser Abschnitte: ${eff===null?'Nicht bestimmbar':n(s.measuredLossWh,'Wh')}</p><p>Wohnwagenanteil aus Verlustprofil · geschätzt: ${n(s.inputWh,'Wh')}</p><p>Endegrund: ${esc(s.active?'Laufende Ladung':s.endReason||'Nicht gespeichert')}</p>${journalPlot(s.samples,'power','BMS-Leistung · W')}${journalPlot(s.samples,'voltage','BMS-Spannung · V')}${journalPlot(s.samples,'current','BMS-Strom · A')}${journalPlot(s.samples,'soc','BMS-Ladezustand · %')}<p class="muted">Energieauswertung auf diesem Anzeigehandy. Der gemessene Wirkungsgrad verwendet nur unabhängige Eingangs- und BMS-Messungen im selben Zeitraum; die Profil-Schätzung ist davon getrennt.</p></details></article>`;}).join(''):'<p>Noch keine Ladeaufzeichnung vorhanden.</p>'));this.bindParked();if(refresh){sheet.scrollTop=scroll;requestAnimationFrame(()=>sheet.scrollTop=scroll);}
 };
 roller.refreshJournal=function(){if(!$('modal').hidden&&$('modalTitle').textContent==='Ladejournal')this.journal(true);};
 function journalPlot(samples,field,label){const rows=(samples||[]).filter(s=>C.finite(s.at)&&C.finite(s[field]));if(rows.length<2)return `<p class="muted">${esc(label)}: keine gespeicherte Kurve.</p>`;const from=rows[0].at,to=rows.at(-1).at,low=Math.min(...rows.map(p=>p[field])),high=Math.max(...rows.map(p=>p[field])),span=high-low||1;let path='',last;for(const r of rows){path+=(last&&!r.gap&&r.at-last.at<=45000?'L':'M')+(4+(r.at-from)/Math.max(1,to-from)*392).toFixed(2)+','+(76-(r[field]-low)/span*68).toFixed(2);last=r;}return `<figure class="ap-journal-plot"><figcaption>${esc(label)} · ${low.toLocaleString('de-DE',{maximumFractionDigits:2})} bis ${high.toLocaleString('de-DE',{maximumFractionDigits:2})}</figcaption><svg viewBox="0 0 400 80" role="img" aria-label="${esc(label)}"><path d="${path}" fill="none" stroke="var(--ap-scooter)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></figure>`;}
 const solar=app.solar,solarRender=solar.render.bind(solar),layoutWeather=solar.layoutPreview.bind(solar);
 const todayPosition=(container,today)=>today?container.scrollLeft+(today.getBoundingClientRect().left-container.getBoundingClientRect().left)/(container.getBoundingClientRect().width/container.clientWidth||1):0;
 solar.layoutPreview=function(){layoutWeather();const container=$('weatherDays'),today=container.querySelector('[data-solar-day="0"]');if(today&&container.clientWidth>0&&container.dataset.positioned!=='true'){container.scrollLeft=todayPosition(container,today)+Number(container.dataset.restoreOffset||0);delete container.dataset.restoreOffset;container.dataset.positioned='true';}};
 const W=window.WattWeatherStyle;
 const tileStyle=()=>app.dashboard.config.tiles.find(tile=>tile.metric==='weather')?.weatherStyle;
 let trendForecastCache=null;
 function weeklyForecast(){
  const trend=app.snapshot.weatherTrend||{},days=(solar.days||[]).slice(0,15);
  const eq=solar.equipment(),plan=solar.plan(),weather=app.snapshot.weather||{},core=window.WattSolarCore;
  const place=app.snapshot.settings?.weatherPlace;
  const matches=!place?.name||!trend.place||
   place.latitude===trend.place.latitude&&place.longitude===trend.place.longitude;
  const key=JSON.stringify([trend.updated,trend.geometrySignature,matches,eq,plan,solar.forecastBasis?.source,
   solar.forecastBasis?.learnedModel?.revision,solar.forecastBasis?.batteryVoltage,days[0]?.day]);
  if(trendForecastCache?.key!==key)trendForecastCache={key,days:matches?core.trendForecast(trend,eq,plan,solar.forecastBasis,Date.now()):[]};
  const daily=matches?trend.data?.daily:null;
  return {weeks:U.solarWeeks(daily,days,trendForecastCache.days),longRange:!!daily};
 }
 const solarBar=(kind,label,value,max,unit='Wh',estimated=false,description=label,stale=false,partial=false)=>
  solar.scale(kind,label,C.finite(value)?100*value/max:null,C.finite(value)?(estimated?'≈ ':'')+pastValue(value,unit)+(partial?' *':''):'—',
   description+(partial?' · Teilwert':''),
   stale);
 const weekTitle=w=>`KW ${w.week}/${w.year}`;
 const weekDate=w=>`${localShort(w.from)}–${localShort(w.to)}`;
 const weekHeading=w=>`<time datetime="${w.from}">${weekTitle(w)}</time><small class="ap-week-date">${weekDate(w)}</small>`;
 const weeklyBarValues={sun:['hours','Ø Sonne',3600,'h','Erwartete Sonnenstunden pro Tag'],solar:['sun','Ø Solar',1,'Wh','Erwarteter Ertrag der fest verbauten Module pro Tag'],mobile:['mobile','Ø Mobil',1,'Wh','Geschätzter erwarteter Ertrag der mobilen Module pro Tag']};
 function weekScales(weeks){
  const max=keys=>Math.max(1,...weeks.flatMap(week=>keys.map(key=>week.metrics[key].mean)).filter(C.finite));
  return {sun:max(['sun']),energy:max(['yield','mobile'])};
 }
 function weekBars(week,scales,style,stale=false){
  return W.bars('forecastWeekBars',style?.forecastWeekBars).map(key=>{
   const [kind,label,factor,unit,description]=weeklyBarValues[key],metric=key==='solar'?'yield':key;
   const data=week.metrics[metric],max=key==='sun'?scales.sun:scales.energy;
   return solarBar(kind,label,data.mean===null?null:data.mean/factor,max/factor,unit,true,description+' · '+data.days+'/7 Tage',!!stale);
  }).join('');
 }
 const mobileRanges=new Map();
 const archivedMobile=new Map();
 const archivedWeeks=new Map(),archiveRetry=new Map(),forecastPublication=new Map();
 let archivedForecasts=[],pendingPublication=null,archiveRequest=null,archiveRequestId=0,archiveLoadedAt=0,archiveFillAfter=0,archiveSyncAfter=0,archivePublishAfter=0;
 function requestMobileArchive(day=''){
  if(archiveRequest&&Date.now()-archiveRequest.at<90000)return;
  archiveRequest={id:++archiveRequestId,day,at:Date.now()};
  app.native.requestMobileArchive(archiveRequest.id,day);
 }
 const scheduleWeekPublish=[];
 function receiveWeatherArchive(result){
  const before=JSON.stringify([[...archivedMobile],[...archivedWeeks],archivedForecasts]);
  if(Array.isArray(result.days)){
   archivedMobile.clear();
   for(const row of result.days)archivedMobile.set(row.day,row);
  }
  if(result.day)archivedMobile.set(result.day.day,result.day);
  if(Array.isArray(result.weeks)){
   archivedWeeks.clear();for(const week of result.weeks)archivedWeeks.set(week.from,week);
  }
  if(Array.isArray(result.forecasts))archivedForecasts=result.forecasts;
  if(before!==JSON.stringify([[...archivedMobile],[...archivedWeeks],archivedForecasts])){
   refreshWeatherTimeline();
   refreshPast();
   if(pastWeek&&!$('modal').hidden&&$('modalTitle').textContent==='Solarertrag · '+weekTitle(pastWeek.week))
    showPastWeek(scheduleWeekPublish.find(row=>row.from===pastWeek.week.from)||pastWeek.week,pastWeek.coverage,pastWeek.context);
   refreshWeatherPastWidgets();
  }
 }
 window.onMobileArchive=result=>{
  if(result.id!==archiveRequest?.id)return;
  const date=archiveRequest.day;
  archiveRequest=null;
  if(date)archiveRetry.set(date,result.retryAt||Date.now()+((result.error||result.final)?300000:3600000));
  receiveWeatherArchive(result);
 };
 window.onSharedWeatherArchive=receiveWeatherArchive;
 window.onWeatherArchivePublished=result=>{
  if(result.id!==pendingPublication?.id)return;
  if(result.accepted&&pendingPublication.kind==='forecast')for(const [key,issued] of pendingPublication.forecasts)forecastPublication.set(key,issued);
  if(result.accepted&&pendingPublication.kind==='week'){archiveLoadedAt=archiveSyncAfter=0;}
  pendingPublication=null;
 };
 const forecastId=row=>JSON.stringify([row.day,row.issueDay,row.context]);
 function reviewRows(){
  const rows=new Map();
  for(const entry of [...archivedForecasts,...(solar.reviewStore?.value?.rows||[])]){
   const key=forecastId(entry),old=rows.get(key);
   if(!old||entry.issued<old.issued)rows.set(key,entry);
  }
  return [...rows.values()];
 }
 if($('solarComparison'))$('solarComparison').onclick=()=>{
  const H=window.WattWeatherHistory,today=window.WattSolarCore.stamp(Date.now(),app.snapshot.weather?.timezone)?.day;
  if(!today||!app.native?.requestSolarComparison)return app.toast('Solarvergleich auf dem Auswertungshandy mit gültigem Wetterort öffnen.');
  app.openModal('Solarvergleich exportieren',field('Von',`<input type="date" id="compareFrom" value="${H.shiftDay(today,-14)}">`)+
   field('Bis einschließlich',`<input type="date" id="compareTo" value="${H.shiftDay(today,-1)}">`)+
   '<p>Bis zu 31 abgeschlossene Tage aus dem lokalen Datenbestand. Die JSON-Datei enthält Prognosen, Anlagenparameter, Lernintervalle und Erträge. Fehlende Werte bleiben offen.</p><button id="compareSave" class="primary">JSON erstellen</button>');
  $('compareSave').onclick=()=>{
   const first=$('compareFrom').value,last=$('compareTo').value;
   if(!first||!last||last<first||last>=today||last>H.shiftDay(first,30))return app.toast('Bitte 1 bis 31 abgeschlossene Tage auswählen.');
   const windows={};
   for(const d of app.snapshot.weather?.days||[])if(d.day>=first&&d.day<=last&&C.finite(d.sunrise)&&C.finite(d.sunset))windows[d.day]=[d.sunrise,d.sunset];
   $('compareSave').disabled=true;
   app.native.requestSolarComparison(first,last,JSON.stringify(windows));
  };
 };
 window.onSolarComparison=result=>{
  if(!$('compareSave'))return;
  $('compareSave').disabled=false;
  if(!result.days)return app.toast('Solarvergleich konnte nicht geladen werden.');
  const H=window.WattWeatherHistory,rows=[...result.originals,...reviewRows()],audit=[];
  window.WattSolarCore.calibration(result.observed,result.predicted,'','',Date.now(),audit);
  const regulator=app.snapshot.devices?.find(d=>d.kind==='solar')?.mac,measured=new Map();
  for(const d of app.snapshot.solarDaily||[])if(C.finite(d['Yield(Wh)'])&&d['Yield(Wh)']>=0&&(!d.device||d.device===regulator)&&(d.device||!measured.has(d.day)))measured.set(d.day,d['Yield(Wh)']);
  const days=result.days.map(d=>{
   const data=H.comparison(rows,d.day),fixedWh=d.fixedWh??measured.get(d.day)??null;
   const originals=new Map();
   for(const row of rows)if(row.day===d.day)originals.set(JSON.stringify([forecastId(row),row.issued]),{...row,inputs:row.inputs??null});
   return {...d,...data,fixedWh,mobileEstimateWh:d.mobileWh??null,limits:d.limits??null,originals:[...originals.values()],
     fixedCoverage:d.fixedPeriodMillis>0?d.fixedCoveredMillis/d.fixedPeriodMillis:null,
     mobileCoverage:d.mobilePeriodMillis>0?d.mobileCoveredMillis/d.mobilePeriodMillis:null};
  });
  app.native.saveSolarComparison(JSON.stringify({version:result.version,zone:result.zone,from:result.first,to:result.last,
    exportedAt:Date.now(),scope:'local',days,learningIntervals:audit,dayCount:days.length,completeExport:true}));
 };
 function publishWeather(now){
  if(!app.native?.publishWeatherArchive||pendingPublication&&now-pendingPublication.at<90000||now<archivePublishAfter)return;
  const saved=new Map(archivedForecasts.map(row=>[forecastId(row),row.issued]));
  const forecasts=(solar.reviewStore?.value?.rows||[]).filter(row=>{
   const key=forecastId(row);
   return Math.min(saved.get(key)??Infinity,forecastPublication.get(key)??Infinity)>row.issued;
  }).slice(-50);
  const week=scheduleWeekPublish.find(row=>!row.stored&&row.inputVersion);
  if(!forecasts.length&&!week)return;
  const id=++archiveRequestId,kind=forecasts.length?'forecast':'week';
  pendingPublication={id,kind,at:now,forecasts:forecasts.map(row=>[forecastId(row),row.issued])};
  archivePublishAfter=now+8000;
  app.native.publishWeatherArchive(id,kind,JSON.stringify(forecasts.length?forecasts:week));
 }
 function maintainMobileArchive(today){
  if(!app.native?.requestMobileArchive||!today||window.wattDisplayActive===false)return;
  const now=Date.now();
  const lan=app.snapshot.lan;
  if(lan?.sharedWeather&&lan.connected&&now>=archiveSyncAfter){
   archiveSyncAfter=now+60000;
   app.native.syncWeatherArchive?.();
  }
  if((!lan||lan.role!=='viewer'||lan.connected)&&!app.dashboard.detail?.active)publishWeather(now);
  if(archiveRequest&&now-archiveRequest.at<90000)return;
  if(!archiveLoadedAt||now-archiveLoadedAt>=45000){
   archiveLoadedAt=now;
   requestMobileArchive();
   return;
  }
  if(now<archiveFillAfter||app.snapshot.archiveBusy||lan?.role==='viewer'&&!lan.connected||app.dashboard.detail?.active||app.initialHistoryPending?.()||!$('modal').hidden)return;
  const weather=app.snapshot.weather||{},sunset=weather.days?.find(day=>day.day===today)?.sunset;
  const activeToday=C.finite(sunset)&&sunset<=now;
  const shift=window.WattWeatherHistory.shiftDay;
  const yesterday=shift(today,-1),since=app.snapshot.stats?.from;
  const first=Number.isFinite(since)&&since>0?window.WattSolarCore.stamp(since,weather.timezone)?.day:null;
  const candidates=Array.from({length:35+(activeToday?1:0)},(_,index)=>shift(today,-index-(activeToday?0:1)));
  const day=candidates.find(day=>{
   if((archiveRetry.get(day)||0)>now||first&&day<first)return false;
   const row=archivedMobile.get(day);
   return !row||day===yesterday&&!row.complete&&now-(row.checkedAt||0)>=3*3600000;
  });
  if(day){
   archiveFillAfter=now+15000;
   requestMobileArchive(day);
  }
 }
 function readMobile(from,to,detail=false){
  if(app.native?.requestMobileArchive&&!detail)return;
  if(!app.native?.dailyEnergy)return;
  // Include adjacent calendar days so the analysis can use the installation's zone.
  const day=86400000,start=Date.parse(from+'T00:00:00Z')-day,end=Date.parse(to+'T00:00:00Z')+2*day;
  const scope=JSON.stringify(['weather-mobile',from,to]),before=mobileRanges.get(scope);
  let result;
  try{result=JSON.parse(app.read('dailyEnergy',[start,end,app.snapshot.historyRevision||0,0],scope));}catch(_){return;}
  if(!result.days?.length)return;
  const rows=result.days.filter(row=>row.day>=from&&row.day<=to);
  const key=JSON.stringify([rows,!!result.stale]);
  if(before?.key===key)return;
  if(mobileRanges.size>=24&&!before)mobileRanges.delete(mobileRanges.keys().next().value);
  mobileRanges.set(scope,{key,rows,stale:!!result.stale});
  return true;
 }
 function mobileHistory(){
  const values=new Map(),stale=new Set();
  for(const [day,row] of archivedMobile)values.set(day,row);
  for(const entry of mobileRanges.values())for(const row of entry.rows){
   if(stale.has(row.day)||!values.has(row.day)||!entry.stale){
    const prior=values.get(row.day);
    values.set(row.day,prior&&C.finite(prior.mobileWh)&&(!C.finite(row.mobileWh)||row.mobileCoveredMillis<prior.mobileCoveredMillis)
      ?{...row,mobileWh:prior.mobileWh,mobileCoveredMillis:prior.mobileCoveredMillis,mobilePeriodMillis:prior.mobilePeriodMillis,mobilePeriods:prior.mobilePeriods,mobileRetained:true}:row);
    if(entry.stale)stale.add(row.day);else stale.delete(row.day);
   }
  }
  return {values,stale};
 }
 let mobileSource;
 function clearMobileWhenSourceChanges(){
  const snapshot=app.snapshot,devices=(snapshot.devices||[]).filter(row=>['solar','shunt'].includes(row.kind)).map(row=>row.mac).sort();
  const source=JSON.stringify([snapshot.lan?.id,snapshot.lan?.sourceEpoch,snapshot.historyEpoch,devices]);
  if(mobileSource!==source){
   mobileSource=source;mobileRanges.clear();archivedMobile.clear();archivedWeeks.clear();archiveRetry.clear();forecastPublication.clear();
   archivedForecasts=[];scheduleWeekPublish.length=0;archiveRequest=pendingPublication=null;
   archiveLoadedAt=archiveFillAfter=archiveSyncAfter=archivePublishAfter=0;
  }
 }
 function readVisibleMobile(){
  if(app.native?.requestMobileArchive||window.wattDisplayActive===false||!W.bars('pastBars',tileStyle()?.pastBars).includes('mobile'))return;
  const container=$('weatherDays'),rect=container.getBoundingClientRect();
  if(rect.width<=0||!container.getClientRects().length)return;
  const visible=[...container.querySelectorAll('[data-weather-history],[data-weather-past-week]')].filter(cell=>{
   const box=cell.getBoundingClientRect();return box.right>rect.left+6&&box.left<rect.right-6;
  });
  const today=solar.days?.[0]?.day,shift=window.WattWeatherHistory.shiftDay;
  if(!today)return;
  const weeks=new Set(visible.map(cell=>cell.dataset.weatherPastWeek));
  let changed=false;
  for(const week of weeks)if(week?readMobile(week,shift(week,6)):readMobile(shift(today,-14),shift(today,-1)))changed=true;
  if(changed)refreshWeatherTimeline();
 }
 function refreshWeatherTimeline(){
  const container=$('weatherDays'),today=container.querySelector('[data-solar-day="0"]');
  const offset=today?container.scrollLeft-todayPosition(container,today):container.scrollLeft;
  for(const cell of container.querySelectorAll('[data-weather-history],[data-weather-past-week],[data-weather-future-week]'))cell.remove();
  decorateWeather(offset);
 }
 solar.render=function(){
  clearMobileWhenSourceChanges();
  const before=this.renderKey,inputs=JSON.stringify([app.snapshot.solarDaily,app.snapshot.weatherTrend?.updated,app.snapshot.weatherTrendError,solar.reviewStore?.value?.at,tileStyle()]);
  const supplementChanged=inputs!==this.timelineInputs,container=$('weatherDays'),initialized=container.dataset.backlook==='true';
  const positioned=container.dataset.positioned==='true'&&container.clientWidth>0;
  const offset=positioned?container.scrollLeft-todayPosition(container,container.querySelector('[data-solar-day="0"]')):undefined;
  if(window.wattDisplayActive===false)return;
  solarRender();this.timelineInputs=inputs;
  maintainMobileArchive(currentWeatherDay());
  if(!supplementChanged&&before===this.renderKey&&initialized){this.layoutPreview();renderTrendButton();return;}
  if(before===this.renderKey&&initialized){refreshWeatherTimeline();return;}
  decorateWeather(offset);
 };
 function pastBars(row,max,style,stale=false){
  return '<span class="solar-bars">'+W.bars('pastBars',style?.pastBars).map(key=>{
   if(key==='mobile')return solarBar('mobile','Mobil',row.mobile,max,'Wh',true,'Geschätzter tatsächlicher Mobilertrag',stale,row.mobilePartial);
   const expected=key==='expected';
   const days=expected||row.paired?row.paired:row.measured,projected=!!row.weekValues&&days>0&&days<7;
   return solarBar(key,expected?'Soll':'Ist',row[key]??(!expected?row.measuredTotal:null),max,'Wh',projected,
    (expected?'Damals prognostizierter Solarertrag':'Gemessener Solarertrag')+(projected?' · aus '+days+'/7 Tagen hochgerechnet':''),false,!expected&&row.fixedPartial);
  }).join('')+'</span>';
 }
 function currentWeatherDay(){
  return solar.days?.[0]?.day||window.WattSolarCore.stamp(Date.now(),app.snapshot.weather?.timezone)?.day;
 }
 function decorateWeather(offset){
  const weather=app.snapshot.weather||{},today=currentWeatherDay(),container=$('weatherDays'),style=tileStyle();if(!today)return;
  const history=mobileHistory();
  const {days,weeks,allWeeks}=window.WattWeatherHistory.retrospective(today,weather.days||[],app.snapshot.solarDaily||[],
   (app.snapshot.devices||[]).find(device=>device.kind==='solar')?.mac,reviewRows(),U.forecastWeeks,history.values,archivedWeeks,archivedMobile);
  scheduleWeekPublish.splice(0,scheduleWeekPublish.length,...allWeeks.slice(-160).reverse());
  const scale=rows=>Math.max(1,...rows.flatMap(row=>[row.actual??row.measuredTotal,row.expected,row.mobile]).filter(C.finite));
  const dayScale=scale(days),weekScale=scale(weeks),daySelections=W.dayFields(style?.dayFields);
  const cell=markup=>{const b=document.createElement('button');b.className='weather-day solar-day ap-weather-bands';b.innerHTML=markup;return b;};
  const bars=(row,max,stale=false)=>pastBars(row,max,style,stale);
  for(const row of [...days].reverse()){
   const d=row.weather,date=new Date(d.day+'T12:00:00');
   const b=cell(`<time datetime="${esc(d.day)}">${esc(date.toLocaleDateString('de-DE',{weekday:'short'}))}<small>${localShort(d.day)}</small></time>${daySelections.includes('symbol')?solar.a.symbol(window.WattSolarCore.sunshineCode(d)):''}${daySelections.includes('sun')?`<span class="solar-sun-hours">${pastValue(d.hours,'h')}</span>`:''}${bars(row,dayScale,history.stale.has(d.day))}`);
   b.className+=' ap-weather-past';b.dataset.weatherHistory=d.day;
   b.onclick=()=>{pastDay=d;pastContext=window.WattWeatherStyleUI?.capture();showPastDay(d);};
   container.prepend(b);
  }
  for(const w of [...weeks].reverse()){
   const coverage=`${w.paired}/7 im Vergleich`+(w.overlap?` · ${w.overlap} einzeln`:'');
   const stale=[...history.stale].some(day=>day>=w.from&&day<=w.to);
   const b=cell(`${weekHeading(w)}<span class="solar-sun-hours">${coverage}</span>${bars(w,weekScale,stale)}`);
   b.className+=' ap-weather-past ap-weather-week';b.dataset.weatherPastWeek=w.from;
   b.onclick=()=>showPastWeek(w,coverage,window.WattWeatherStyleUI?.capture());
   container.prepend(b);
  }
  const visible=(solar.days||[]).slice(0,15),last=visible.at(-1)?.day??today;
  const forecast=weeklyForecast(),trend=app.snapshot.weatherTrend;
  const shown=forecast.weeks.filter(w=>forecast.longRange&&w.to>last),scales=weekScales(shown);
  for(const w of shown){
   const overlap=visible.filter(d=>d.day>=w.from&&d.day<=w.to).length;
   const stale=app.snapshot.weatherTrendError||Date.now()-trend.updated>48*3600000;
   const coverage=`${stale?'Veraltet':'Trend'}`+(overlap?` · ${overlap} einzeln`:'');
   const b=cell(`${weekHeading(w)}<span class="solar-sun-hours">${coverage}</span><span class="solar-bars">${weekBars(w,scales,style,stale)}</span>`);
   b.className+=' ap-weather-week';b.dataset.weatherFutureWeek=w.from;
   b.onclick=()=>showTrend(style?.weekFields,w.from);
   container.append(b);
  }
  container.onscroll=readVisibleMobile;
  requestTrend();
  const first=container.querySelector('[data-solar-day="0"]');first?.setAttribute('aria-current','date');if(first){const time=first.querySelector('time');time.title='Heute';time.firstChild.textContent='Heute';}
  if(!$('apWeatherToday')){const b=document.createElement('button');b.id='apWeatherToday';b.className='quiet';b.textContent='Heute';b.onclick=()=>{const t=container.querySelector('[data-solar-day="0"]');if(t)container.scrollTo({left:todayPosition(container,t),behavior:'smooth'});};$('weatherPeriod').after(b);}
  container.dataset.backlook='true';delete container.dataset.positioned;if(offset!==undefined)container.dataset.restoreOffset=String(offset);solar.layoutPreview();requestAnimationFrame(()=>solar.layoutPreview());renderTrendButton();
 }
 let pastDay=null,pastContext=null,pastRequestId=-1;const pastRequests=new Map(),pastCache=new Map(),originalSunsetSoc=window.onSolarSunsetSoc;
 let pastWeek=null;
 function transfers(rows){
  const sums=[['externalWh','Extern geladen'],['balanceWh','Akkubilanz'],['rollerNetWh','Ladebilanz Roller'],['rollerReturnWh','Roller → Wohnwagen'],['pairedDischargeWh','Rollerentnahme bei gleichzeitiger PD-Messung'],['rollerDrawWh','Wohnwagen → Roller, geschätzter Bedarf'],['rollerInWh','Davon am Roller angekommen']];
  const estimated=rows.some(r=>C.finite(r.rollerDrawWh));
  const parts=sums.map(([key,label])=>{
   const values=rows.map(r=>r[key]).filter(C.finite);
   return '<p>'+label+' · <strong>'+(values.length?((key==='rollerNetWh'&&estimated?'≈ ':'')+pastValue(values.reduce((a,b)=>a+b,0),'Wh')):'—')+'</strong></p>';
  });
  const ratio=rows.length===1&&C.finite(rows[0].observedRatio)?'<p>PD-Ausgang / BMS-Entnahme · '+Math.round(rows[0].observedRatio*100)+' % · nur bei gleicher Messzeit, mögliche Nebenlasten</p>':'';
  return '<h3>Wohnwagen und Roller</h3>'+parts.join('')+ratio+'<p class="muted">Teilsummen aus erfassten Abschnitten. Rückladung ist in „Extern geladen“ enthalten. Fehlende Messungen bleiben offen.</p>';
 }
 function showPastWeek(week,coverage,context){
  pastWeek={week,coverage,context};
  readMobile(week.from,week.to,true);
  const history=mobileHistory(),today=currentWeatherDay();
  const rows=[...history.values.values()].filter(row=>row.day>=week.from&&row.day<=week.to&&row.day<today);
  const mobile=week.weekValues.mobile;
  const partial=rows.some(row=>row.mobileCoveredMillis<row.mobilePeriodMillis);
  const stale=rows.some(row=>history.stale.has(row.day));
  const line=(label,data)=>{
   if(!data.days)return `<p>${label} · keine Werte</p>`;
   return `<p>${label} · ${data.days<7?'≈ ':''}${pastValue(data.week,'Wh')} für die Woche · Ø ${pastValue(data.mean,'Wh')} pro Tag · ${data.days}/7 Tage${data.days<7?' · hochgerechnet':''}</p>`;
  };
  const weighting=week.previousWeighting?'<p>Soll · gespeicherter Wochenwert mit früherer Gewichtung.</p>':'';
  app.openModal('Solarertrag · '+weekTitle(week),`<p>${coverage}</p>${transfers(rows)}${line('Soll an Vergleichstagen',week.weekValues.expected)}${weighting}${line('Ist an Vergleichstagen',week.weekValues.actual)}${line('Ist aus allen Reglertagen',week.weekValues.measured)}${line('Mobil geschätzt',mobile)}${partial?'<p>In der mobilen Hochrechnung sind Tages-Teilwerte enthalten.</p>':''}${stale?'<p>Mobiler Ertrag · gespeicherter Stand.</p>':''}`);
  window.WattWeatherStyleUI?.addEditAction(context);
 }
 window.onSolarSunsetSoc=result=>{const pending=pastRequests.get(result.id);if(!pending){originalSunsetSoc?.(result);return;}pastRequests.delete(result.id);pending.done=true;pending.point=result.point;pending.error=result.error;refreshPast();};
 const pastValue=(v,unit)=>C.finite(v)?v.toLocaleString('de-DE',{maximumFractionDigits:1})+' '+unit:'—';
 function pastValues(d){
  const archive=(app.snapshot.solarDaily||[]).filter(row=>row.day===d.day);
  const regulator=(app.snapshot.devices||[]).find(device=>device.kind==='solar')?.mac;
  const row=archive.find(row=>row.device===regulator)||archive.find(row=>!row.device);
  const archived=archivedMobile.get(d.day),yieldWh=archived?.fixedWh??row?.['Yield(Wh)'];
  const yieldSource=C.finite(archived?.fixedWh)&&archived.fixedSource!=='regulator'
   ?(app.snapshot.lan?.role==='viewer'?'Aufzeichnung der Zentrale':'Eigene Aufzeichnung')+(archived.fixedCoveredMillis<archived.fixedPeriodMillis?' · Teilwert':'')
   :'Regler-Tagesarchiv';
  let point=null,pending=false;
  if(C.finite(d.sunset)&&app.native?.requestSunsetSoc){
   const key=d.sunset+':'+(app.snapshot.devices||[]).filter(v=>v.kind==='shunt').map(v=>v.mac).join('|'),revision=app.snapshot.historyRevision,now=Date.now();let cached=pastCache.get(key);
   if(!cached||cached.done&&cached.revision!==revision&&now-cached.requested>=60000){cached={id:pastRequestId--,revision,requested:now,done:false};pastCache.set(key,cached);pastRequests.set(cached.id,cached);app.native.requestSunsetSoc(d.sunset,cached.id);}
   pending=!cached.done;const actual=cached.point;if(cached.done&&C.finite(actual?.soc)&&actual.soc>=0&&actual.soc<=100&&C.finite(actual.t)&&Math.abs(actual.t-d.sunset)<=15*60000)point={...actual,v:actual.soc};
  }
  return {yieldWh,yieldSource,point,pending};
 }
 function limitationMarkup(day){
  if(!C.finite(day.sunrise)||!C.finite(day.sunset)||day.sunset<=day.sunrise)
   return '<p>Begrenzung unklar · Tageslichtfenster fehlt.</p>';
  let result;
  try{result=JSON.parse(app.read('forecastLimits',[day.sunrise,day.sunset],JSON.stringify(['forecast-limits',day.day])));}
  catch(_){result={error:'Ladephasen konnten nicht gelesen werden.'};}
  if(!Array.isArray(result?.phases))
   return '<p>'+esc(result?.progress||result?.error||(result?.pending?'Ladephasen werden geladen …':'Begrenzung unklar'))+'</p>';
  const duration=ms=>pastValue(ms/60000,'min'),zone=app.snapshot.weather?.timezone;
  const labels={voltage:'Spannungsregelung',current:'Regler nahe Stromlimit',batteryFull:'Laderegelung bei vollem Akku'};
  const rows=result.phases.map(phase=>
   `<li>${esc(weatherTime(phase.from,zone))}–${esc(weatherTime(phase.to,zone))} · ${esc(labels[phase.reason]||'Begrenzung')} · ${duration(phase.to-phase.from)}</li>`).join('');
  return `<p>Beobachtete Begrenzungsphasen · ${duration(result.limitedMillis)}${result.unknownMillis?' · Begrenzung unklar für '+duration(result.unknownMillis):''}${result.stale?' · gespeicherter Stand':''}</p>${rows?`<details><summary>Zeiten im Tagesverlauf</summary><ul>${rows}</ul>${result.omitted?'<p>Weitere kurze Abschnitte sind in der Gesamtdauer enthalten.</p>':''}</details>`:''}`;
 }
 function reviewMarkup(day,actual){
  const review=window.WattWeatherHistory.weightedForecast(reviewRows(),day.day);
  const old=review.wh,delta=C.finite(actual)&&C.finite(old)?actual-old:null;
  const percent=delta!==null&&old>0?delta/old*100:null;
  const records=review.forecasts.map(row=>`<li>${esc(new Date(row.issued).toLocaleString('de-DE'))} · ${row.lead===0?'am Zieltag':row.lead===1?'1 Tag Vorlauf':row.lead+' Tage Vorlauf'} · ${pastValue(row.wh,'Wh')} · Gewicht ${row.weight}</li>`).join('');
  const count=review.forecasts.length;
  return `<section class="card"><h3>Ursprüngliche Ertragsprognose</h3><p>Gewichteter Mittelwert · ${count} ${count===1?'Ausgabe':'Ausgaben'} · <strong>${pastValue(old,'Wh')}</strong></p><p>Ist minus Prognose · <strong>${pastValue(delta,'Wh')}</strong>${percent===null?'':' · '+pastValue(percent,'%')}</p>${records?`<details><summary>Gespeicherte Ausgaben</summary><ul>${records}</ul></details>`:'<p class="muted">Für diesen Tag liegt keine damals gespeicherte Soll-Prognose vor. Die Vergleichshistorie wächst mit neuen Vorhersagen.</p>'}</section>`;
 }
 function mobileDetail(day,model){
  const mobile=model.values.get(day);
  if(!mobile)return app.native?.requestMobileArchive
   ?'<p>Mobiler Ertrag · für diesen Tag ist kein Wert gespeichert.</p>'
   :'<p>Mobiler Ertrag · keine Schätzung verfügbar.</p>';
  const zone=app.snapshot.weather?.timezone,partial=mobile.mobileCoveredMillis<mobile.mobilePeriodMillis;
  const depth=mobile.mobilePeriodMillis>0?pastValue(mobile.mobileCoveredMillis/3600000,'h')+' von '+pastValue(mobile.mobilePeriodMillis/3600000,'h')+' mit bekannter Grundlage':'';
  const periods=(mobile.mobilePeriods||[]).map(({from,to})=>`<li>${esc(weatherTime(from,zone))}–${esc(weatherTime(to,zone))}</li>`).join('');
  return transfers([mobile])+`<p>Geschätzter tatsächlicher Mobilertrag · <strong>≈ ${pastValue(mobile.mobileWh,'Wh')}</strong>${partial?' · Teilwert (*)':''}${depth?' · '+depth:''}${model.stale.has(day)||mobile.mobileRetained?' · gespeicherter Stand':''}</p>${periods?`<details><summary>Zeiträume mit geschätztem Mobilertrag</summary><ul>${periods}</ul></details>`:''}`;
 }
 function showPastDay(d){
  readMobile(d.day,d.day,true);
  const v=pastValues(d);app.openModal('Wetterrückschau',`<h3>${esc(new Date(d.day+'T12:00:00').toLocaleDateString('de-DE'))}</h3><p>${pastValue(d.hours,'Sonnenstunden')}</p><p>Solarertrag · ${v.yieldSource||'Regler-Tagesarchiv'}: <strong>${pastValue(v.yieldWh,'Wh')}</strong></p><p>Wohnwagenakku bei Sonnenuntergang: <strong>${pastValue(v.point?.v,'%')}</strong>${v.point?' · gemessen um '+esc(new Date(v.point.t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})):v.pending?' · Messwert wird geladen':' · kein gespeicherter Wert innerhalb von 15 Minuten zum Sonnenuntergang'}</p><p class="muted">Das Tagessymbol beschreibt den Sonnenanteil des Tages. Fehlen passende Sonnenzeiten, wird das Wettersymbol des Anbieters verwendet.</p><p class="muted">Wetter: archivierte beziehungsweise modellbasierte Daten von Open-Meteo. Solar: gespeicherter Tageswert aus der Aufzeichnung oder dem Reglerarchiv. Akku: gespeicherter SmartShunt-Messwert; fehlende Messungen bleiben offen. Ungemessenes mobiles Solar ist im Reglerertrag nicht enthalten.</p>${mobileDetail(d.day,mobileHistory())}${reviewMarkup(d,v.yieldWh)}${limitationMarkup(d)}`);window.WattWeatherStyleUI?.addEditAction(pastContext);}
 function refreshPast(){if(pastDay&&!$('modal').hidden&&$('modalTitle').textContent==='Wetterrückschau')showPastDay(pastDay);}
 function refreshWeatherPastWidgets(){
  for(const tile of app.dashboard.config.tiles.filter(tile=>tile.metric==='weatherPast')){
    const host=app.dashboard.elements.get(tile.id)?.querySelector('.ap-weather-widget');
    if(host){delete host.dataset.render;window.AutarPieWeatherWidgets.render(host,tile,app.snapshot);}
  }
 }
 window.addEventListener('autarpie-history-ready',event=>{
  if(event.detail?.method==='dailyEnergy'){
   readVisibleMobile();
   if(pastWeek&&!$('modal').hidden&&$('modalTitle').textContent==='Solarertrag · '+weekTitle(pastWeek.week))
    showPastWeek(pastWeek.week,pastWeek.coverage,pastWeek.context);
   refreshWeatherPastWidgets();
  }
  refreshPast();
 });
 const trendCard=document.createElement('article');trendCard.className='card';trendCard.innerHTML='<h2>Wettertrend</h2><label class="check-field"><input id="apWeatherTrendEnabled" type="checkbox">Wettertrend anzeigen · bis zu 46 Tage</label><p class="muted">Optionaler Langfristtrend mit erhöhter Unsicherheit. Normale Vorschau und Rückblick bleiben erhalten.</p>';ui.group('solar').append(trendCard);
 $('apWeatherTrendEnabled').checked=localStorage.getItem('autarpie-weather-trend-v1')==='true';$('apWeatherTrendEnabled').onchange=()=>{localStorage.setItem('autarpie-weather-trend-v1',String($('apWeatherTrendEnabled').checked));persistLocal();renderTrendButton(true);};
 let trendRequested=0;
 function requestTrend(force=false){
  const cached=app.snapshot.weatherTrend,now=Date.now();
  if(!app.snapshot.settings?.weatherPlace?.name)return;
  const core=window.WattSolarCore,plan=solar.plan(),eq=solar.equipment();
  const geometry=[...new Set(eq.groups.filter(group=>plan.groups[group.id]?.active).map(group=>core.geometry(group,plan.groups[group.id])).filter(Boolean))].sort();
  const signature='['+geometry.join(', ')+']';
  const needsData=cached?.geometrySignature!==signature||!cached?.updated||now-cached.updated>(cached?.solarPartial?15*60000:24*3600000);
  if((force||now-trendRequested>300000)&&needsData){
   trendRequested=now;
   Promise.resolve(app.native?.requestWeatherTrend?.()).then(e=>{if(e&&force)app.toast(e);}).catch(()=>{});
  }
 }
 function renderTrendButton(force=false){
  if(!$('apWeatherTrendEnabled')?.checked){$('apWeatherTrend')?.remove();return;}
  if(!$('apWeatherTrend')){
   const b=document.createElement('button');b.id='apWeatherTrend';b.className='quiet';b.textContent='Wettertrend';
   b.onclick=()=>showTrend();$('weatherPeriod').after(b);
  }
  requestTrend(force);
 }
 const trendFields={temperature:['Temperatur','°C'],rain:['Niederschlag','mm/Tag'],solar:['Strahlung','MJ/m²/Tag'],cloud:['Bewölkung','%']};
 const localShort=date=>new Date(date+'T12:00:00').toLocaleDateString('de-DE',{day:'numeric',month:'numeric'});
 function trendMarkup(snapshot,selection,week){
  const trend=snapshot.weatherTrend||{},weeks=weeklyForecast().weeks.filter(w=>!week||w.from===week);
  const fields=(window.WattWeatherStyle?.weekFields(selection)||Object.keys(trendFields)).map(key=>[key,trendFields[key]]);
  const ranges=Object.fromEntries(fields.map(([key])=>{
   const values=weeks.map(w=>w.metrics[key].mean).filter(Number.isFinite);
   return [key,[Math.floor(Math.min(0,...values)),Math.ceil(Math.max(1,...values))]];
  }));
  const n=value=>value.toLocaleString('de-DE',{maximumFractionDigits:1});
  const cards=weeks.map(w=>{
   const metrics=fields.map(([key,[label,unit]])=>{
    const {mean,days}=w.metrics[key],[min,max]=ranges[key];
    return `<div class="ap-week-value"><dt>${label} Ø</dt><dd>${mean===null?'Keine Daten':`${n(mean)} ${unit} · ${days}/7 Tage <meter min="${min}" max="${max}" value="${mean}" aria-label="${label} im Wochenvergleich"></meter><small>${n(min)} bis ${n(max)} ${unit}</small>`}</dd></div>`;
   }).join('');
   const summary=['sun','yield','mobile'].map((key,i)=>{
    const data=w.metrics[key],value=data.mean===null?null:data.mean/(i===0?3600:1);
    return `<div class="ap-week-value"><dt>${['Sonnenstunden','Solarertrag fest','Solarertrag mobil'][i]} Ø pro Tag</dt><dd>${value===null?'Keine Daten':`≈ ${pastValue(value,i===0?'h':'Wh')} · ${data.days}/7 Tage`}</dd></div>`;
   }).join('');
   return `<article class="card ap-week-card"><h3>KW ${w.week} / ${w.year}</h3><p>${localShort(w.from)} – ${localShort(w.to)} · ${w.days}/7 Tage verfügbar</p><dl>${summary}${metrics}</dl></article>`;
  }).join('');
  return `<p>${esc(trend.source||'Open-Meteo · ECMWF EC46')}${trend.updated?' · Stand '+esc(new Date(trend.updated).toLocaleString('de-DE')):''}</p>${snapshot.weatherTrendError?`<p class="form-error">${esc(snapshot.weatherTrendError)}</p>`:''}${trend.updated&&Date.now()-trend.updated>48*3600000?'<p class="form-error">Datenstand veraltet.</p>':''}${cards?`<div class="ap-week-scroller" tabindex="0" aria-label="Kalenderwochen">${cards}</div>`:'<p class="muted">Trend noch nicht verfügbar. Wetterort, Zentrale und Internetverbindung prüfen.</p>'}`;
 }
 function showTrend(selection,week,context=window.WattWeatherStyleUI?.capture()){
  requestTrend(true);
  app.openModal('Langfristtrend · erhöhte Unsicherheit',`<p class="muted">Kalenderwochen von Montag bis Sonntag. Die Mittelwerte beziehen sich auf die verfügbaren Tage.</p>${trendMarkup(app.snapshot,selection,week)}`);
  window.WattWeatherStyleUI?.addEditAction(context);
 }
 const hourlyFields={temperature:['Temperatur','°C'],cloud:['Wolken','%'],precipitation:['Regen','mm'],wind:['Wind','km/h'],gust:['Böen','km/h']};
 const weatherTime=(time,zone)=>new Date(time).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:zone||undefined});
 const dayAt=(now,zone)=>window.WattSolarCore.stamp(now,zone)?.day;
 function hourValues(row){
  return Object.entries(hourlyFields).map(([key,[name,unit]])=>`<dl><dt>${name}</dt><dd>${pastValue(row[key],unit)}</dd></dl>`).join('');
 }
 function recentWeather(weather,now){
  return (weather.weatherHours||[]).filter(row=>row.t<=now&&now-row.t<3600000).at(-1);
 }
 function previousWeather(weather,now){
  const today=dayAt(now,weather.timezone);
  if(!today)return [];
  const available=new Map((weather.days||[]).map(day=>[day.day,day]));
  return Array.from({length:14},(_,index)=>{
   const date=new Date(Date.parse(today+'T12:00:00Z')-(index+1)*86400000).toISOString().slice(0,10);
   return available.get(date)||{day:date};
  });
 }
 window.AutarPieWeatherWidgets={render(host,tile,snapshot){
  const {metric,weatherStyle}=tile,weather=snapshot.weather||{},now=Date.now(),zone=weather.timezone;
  const place=snapshot.settings?.weatherPlace;
  const today=metric==='weatherHours'?dayAt(now,zone):null;
  const hours=today?(weather.weatherHours||[]).filter(row=>dayAt(row.t,zone)===today):[];
  const recent=metric==='weatherNow'?recentWeather(weather,now):null,past=metric==='weatherPast'?previousWeather(weather,now):[];
  if(metric==='weatherTrend')requestTrend();
  const values={weatherNow:[recent,weather.updated],weatherHours:hours,weatherTrend:[snapshot.weatherTrend?.updated,snapshot.weatherTrendError,weatherStyle,(solar.days||[]).slice(0,15).map(row=>[row.day,row.hours,row.fixed,row.mobile])],weatherPast:[past,snapshot.solarDaily,weatherStyle,solar.reviewStore?.value?.at,[...mobileHistory().values]],weatherPlace:place};
  const key=JSON.stringify([tile.id,values[metric],snapshot.weatherError]);
  if(host.dataset.render===key)return;
  host.dataset.render=key;
  switch(metric){
   case 'weatherNow':
    host.innerHTML=recent?`<p>${solar.a.symbol(recent.code)} Ortszeit ${esc(weatherTime(recent.t,zone))} · Modellwert</p><div class="ap-weather-hour-values">${hourValues(recent)}</div>`:'<p class="muted">Keine aktuellen Wetterwerte verfügbar.</p>';
    break;
   case 'weatherHours':
    host.innerHTML=hours.length?`<div class="ap-week-scroller" tabindex="0" aria-label="Wetterstunden">${hours.map(row=>`<article class="ap-weather-hour"><h3>${esc(weatherTime(row.t,zone))}</h3>${hourValues(row)}</article>`).join('')}</div>`:'<p class="muted">Keine stündlichen Wetterwerte für heute verfügbar.</p>';
    break;
   case 'weatherTrend':{
    const weeks=weeklyForecast().weeks,scales=weekScales(weeks);
    host.innerHTML=weeks.length?`<div class="ap-week-scroller" tabindex="0" aria-label="Kalenderwochen">${weeks.map(w=>`<button class="ap-weather-hour ap-weather-bands" data-weather-open="${w.from}">${weekHeading(w)}<span class="solar-bars">${weekBars(w,scales,weatherStyle)}</span></button>`).join('')}</div>`:'<p class="muted">Trend noch nicht verfügbar.</p>';
    host.querySelectorAll('[data-weather-open]').forEach(button=>button.onclick=()=>showTrend(weatherStyle?.weekFields,button.dataset.weatherOpen,{page:ui.active,id:tile.id,metric:tile.metric}));
    break;
   }
   case 'weatherPast':{
    const today=dayAt(now,zone);
    if(today&&W.bars('pastBars',weatherStyle?.pastBars).includes('mobile')){
     const shift=window.WattWeatherHistory.shiftDay;
     readMobile(shift(today,-14),shift(today,-1));
    }
    const history=mobileHistory();
    const rows=today?window.WattWeatherHistory.retrospective(today,weather.days||[],snapshot.solarDaily||[],
     snapshot.devices?.find(device=>device.kind==='solar')?.mac,reviewRows(),U.forecastWeeks,history.values,archivedWeeks,archivedMobile).days.reverse():[];
    const max=Math.max(1,...rows.flatMap(row=>[row.actual,row.expected,row.mobile]).filter(C.finite));
    host.innerHTML=rows.length?`<div class="ap-week-scroller" tabindex="0" aria-label="Vergangene Kalendertage">${rows.map((row,index)=>{
     const day=row.weather;
     return `<button class="ap-weather-hour ap-weather-bands quiet" data-weather-past="${index}">${esc(localShort(day.day))}${solar.a.symbol(window.WattSolarCore.sunshineCode(day))}${pastBars(row,max,weatherStyle,history.stale.has(day.day))}</button>`;
    }).join('')}</div>`:'<p class="muted">Rückblick braucht einen Wetterort.</p>';
    host.querySelectorAll('[data-weather-past]').forEach(button=>button.onclick=()=>{
     pastDay=rows[Number(button.dataset.weatherPast)].weather;
     pastContext={page:ui.active,id:tile.id,metric:tile.metric};
     showPastDay(pastDay);
    });
    break;
   }
   case 'weatherPlace':
    host.innerHTML=`<p>${esc(place?.name||'Kein Wetterort gewählt')}</p><button class="quiet" data-weather-open>Wetterort wählen</button>`;
    host.querySelector('[data-weather-open]').onclick=()=>solar.openSetup();
  }
 }};
 const setup=solar.openSetup.bind(solar);solar.openSetup=function(...args){setup(...args);const overview=document.createElement('section');overview.id='apSolarTopology';overview.className='ap-topology';$('solarHardware').before(overview);const paint=()=>{try{this.a.equipment.gather();renderTopology(this.a.equipment.draft);}catch(e){overview.textContent='Zuordnung noch unvollständig: '+e.message;}};$('solarGroupRows').addEventListener('input',paint);$('solarGroupRows').addEventListener('change',paint);paint();};
 function renderTopology(equipment){const host=$('apSolarTopology');if(!host)return;const controllers=new Map();for(const g of equipment.groups||[]){const key=g.electrical?.regulator||g.id,list=controllers.get(key)||[];list.push(g);controllers.set(key,list);}host.innerHTML='<h3>Module → Regler → Batterie</h3>'+[...controllers].map(([key,groups])=>{const count=groups.reduce((n,g)=>n+Number(g.count),0),wp=groups.reduce((n,g)=>n+Number(g.count)*Number(g.watts),0),voltage=app.reading('shunt')?.voltage||groups[0].electrical?.systemVoltage||12.8,limits=groups.flatMap(g=>[g.electrical?.maxChargeA?g.electrical.maxChargeA*voltage:Infinity,g.electrical?.maxPower||Infinity]),limit=Math.min(...limits);return `<article><div class="ap-topology-modules">${groups.map(g=>{const series=Number(g.electrical?.series),parallel=series>0?Number(g.count)/series:null;return `<div><strong>${esc(g.label)}</strong><p>${esc(g.count)} × ${esc(g.watts)} Wp</p><small>${series&&Number.isInteger(parallel)?`${parallel} parallele Stränge · je ${series} Modul${series===1?'':'e'} in Reihe`:'Verschaltung noch festlegen'}</small></div>`;}).join('')}</div><div class="ap-topology-controller">↓ ${esc(groups[0].electrical?.regulator||groups[0].controller||'Regler noch benennen')} ↓</div><p><strong>${count} Module an 1 Regler · ${wp} Wp</strong><br>${Number.isFinite(limit)?'Gemeinsame Ausgangsgrenze ≈ '+Math.round(limit)+' W bei '+voltage.toLocaleString('de-DE',{maximumFractionDigits:2})+' V':'Reglerbegrenzung noch eintragen'}</p></article>`;}).join('');}
 decorateWeather(0,false);renderTrendButton();
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('modal').hidden&&document.querySelector('.page.active')?.id==='settings'){e.preventDefault();ui.back();}});
})();
