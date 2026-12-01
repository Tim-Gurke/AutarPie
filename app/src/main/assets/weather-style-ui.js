(function(){
 'use strict';
 const W=window.WattWeatherStyle,H=window.WattColorInput,A=window.AutarPieCore,app=window.AutarPieApp,ui=window.AutarPieUI,$=id=>document.getElementById(id);
 const esc=app.escapeHtml,copy=A.clone,previewSymbols={symbolId:1000000000};
 function capture(){const tile=app.dashboard.config.tiles.find(t=>t.metric==='weather');return tile?{page:ui.active,id:tile.id}:null;}
 function tileFor(context){return (context?.page===ui.active?app.dashboard.config:ui.workspace.pages.find(p=>p.id===context?.page)?.board)?.tiles.find(t=>t.id===context?.id&&window.WattDashboardCore.CATALOG[t.metric]?.kind==='weather');}
 function surface(t,context){const page=ui.workspace.pages.find(p=>p.id===(context?.page||ui.active)),a=A.pageAppearance(ui.appearance,page),light=a.theme==='light'||a.theme==='system'&&matchMedia('(prefers-color-scheme: light)').matches;return t.backgroundSurface||(t.background!=='auto'?{mode:'solid',first:t.background}:!a.customSurfaces&&light?{mode:'solid',first:'#ffffff'}:a.tile);}
 function defaults(t,context){const s=surface(t,context),text=A.textOn(s),darkText=text==='#142236',page=ui.workspace.pages.find(p=>p.id===(context?.page||ui.active)),a=A.pageAppearance(ui.appearance,page);return {text:t.colorSource==='custom'?t.color:text,muted:darkText?'#50677e':'#a0b1c5',line:darkText?'#718294':'#52677e',control:text,selected:a.accent,symbol:a.colors.solar,solar:a.colors.solar,battery:a.colors.storage,extras:a.accent,mobile:'#e8bb57',sun:'#f6cd68',expected:a.colors.solar,actual:a.colors.storage,track:darkText?'#c4cfda':'#30475d'};}
 function symbols(host,style){for(const svg of host.querySelectorAll('svg[data-weather-type]'))for(const g of svg.querySelectorAll('[data-weather-part]'))g.setAttribute('stroke',style.icons[svg.dataset.weatherType]?.[g.dataset.weatherPart]||'currentColor');}
 function paint(host,t,context){const style=W.normalize(t.weatherStyle),base=defaults(t,context),colors={...base,expected:style.colors.solar||base.expected,actual:style.colors.battery||base.actual,...style.colors};host.classList.add('weather-themed');for(const [key,value]of Object.entries(colors))host.style.setProperty('--weather-'+key,value);symbols(host,style);return colors;}
 function apply(el,t){if(window.WattDashboardCore.CATALOG[t.metric]?.kind==='weather')paint(el,t,{page:ui.active,id:t.id});}
 function fields(t){const style=W.normalize(t.weatherStyle),base=defaults(t),field=(id,label,value,enabled)=>`<div class="weather-color-field"><label class="check-field"><input id="${id}Own" type="checkbox" ${enabled?'checked':''}>${esc(label)} · eigene Farbe</label>${H.field(id,value,label)}</div>`;
  const options=(type,selected)=>Object.entries(type).map(([key,label])=>
   `<label class="check-field"><input type="checkbox" data-weather-day-field="${key}" ${selected.includes(key)?'checked':''}>${esc(label)}</label>`).join('');
  const bars=(key,title,selection=W.bars(key,style[key]))=>{
   const available=W.BAR_OPTIONS[key],ordered=[...new Set([...selection,...Object.keys(available)])];
   return `<details data-weather-field-selection="${key}"><summary>${title}</summary><div>`+ordered.map(id=>
    `<div class="weather-bar-option"><label class="check-field"><input type="checkbox" data-weather-day-field="${id}" ${selection.includes(id)?'checked':''}>${esc(available[id])}</label><button type="button" class="quiet" data-weather-move="-1" aria-label="${esc(available[id])} nach oben">↑</button><button type="button" class="quiet" data-weather-move="1" aria-label="${esc(available[id])} nach unten">↓</button></div>`).join('')+'</div></details>';
  };
  const dayKeys=W.dayFields(style.dayFields);
  const dayBars=W.bars('dayBars',style.dayBars).filter(key=>style.dayBars||dayKeys.includes(key));
  const dayFields=(t.metric==='weather'?`<details data-weather-field-selection="dayFields"><summary>Inhalte der Tagesvorschau</summary>${options(Object.fromEntries(Object.entries(W.DAY_FIELDS).filter(([key])=>!(key in W.BAR_OPTIONS.dayBars))),dayKeys)}<label class="check-field"><input id="weatherTemperaturesInline" type="checkbox" ${style.temperaturesInline?'checked':''}>Temperaturen neben Sonnenstunden</label></details>`+
   bars('dayBars','Balken der Tagesvorschau',dayBars)+bars('forecastWeekBars','Balken der Wochenvorschau')+bars('pastBars','Balken der Rückschau'):
   t.metric==='weatherTrend'?bars('forecastWeekBars','Balken der Wochenvorschau'):
   t.metric==='weatherPast'?bars('pastBars','Balken der Rückschau'):'')+
   (t.metric==='weatherTrend'||t.metric==='weather'?`<details data-weather-field-selection="weekFields"><summary>Wetterwerte im Wochendetail</summary>${options(W.WEEK_FIELDS,W.weekFields(style.weekFields))}</details>`:'');
  return dayFields+`<details id="weatherColors"><summary>Wetter: Schrift, Balken & Symbole</summary><p class="muted">Nur diese Wetterkachel. Ohne Häkchen gilt die zum Dashboard passende Vorgabe.</p><div id="weatherStylePreview" class="weather-style-preview" aria-label="Vorschau der Wetterfarben"></div><details><summary>Schrift & weitere Farben</summary>${Object.entries(W.FIELDS).map(([key,label])=>field('weatherColor-'+key,label,style.colors[key]||base[key],!!style.colors[key])).join('')}</details><label class="form-field">Wettersymbol<select id="weatherSymbolType">${Object.entries(W.TYPES).map(([key,v])=>`<option value="${key}">${esc(v.label)}</option>`).join('')}</select></label>${Object.entries(W.TYPES).map(([type,meta])=>`<div data-weather-symbol-fields="${type}" ${type==='sun'?'':'hidden'}>${Object.entries(meta.parts).map(([part,label])=>field('weatherPart-'+type+'-'+part,label,style.icons[type]?.[part]||style.colors.symbol||base.symbol,!!style.icons[type]?.[part])).join('')}</div>`).join('')}</details>`;
 }
 function read(){const style={version:1,colors:{},icons:{}};for(const key of Object.keys(W.FIELDS)){const id='weatherColor-'+key;if($(id+'Own').checked)style.colors[key]=H.read(id);}for(const [type,meta]of Object.entries(W.TYPES))for(const part of Object.keys(meta.parts)){const id='weatherPart-'+type+'-'+part;if($(id+'Own').checked)(style.icons[type]??={})[part]=H.read(id);}for(const section of document.querySelectorAll('[data-weather-field-selection]'))style[section.dataset.weatherFieldSelection]=[...section.querySelectorAll('[data-weather-day-field]:checked')].map(input=>input.dataset.weatherDayField);if($('weatherTemperaturesInline')?.checked)style.temperaturesInline=true;return W.normalize(style);}
 function bind(t){const preview=()=>{try{const draft=copy(t);draft.weatherStyle=read();const mode=$('tileBackgroundMode').value;if(mode==='auto'){draft.background='auto';delete draft.backgroundSurface;}else draft.backgroundSurface={mode:mode==='gradient'?'gradient':'solid',first:H.read('tileBackground'),second:H.read('tileBackgroundSecond'),angle:Number($('tileBackgroundAngle').value)||0};const type=$('weatherSymbolType').value,host=$('weatherStylePreview');host.style.background=A.surfaceCss(surface(draft));host.innerHTML=window.WattExtras.prototype.symbol.call(previewSymbols,W.TYPES[type].code)+'<strong>Heute · 4,1 h</strong><span class="weather-preview-muted">Ort · Datum · Hinweise</span><span>Solar · 250 Wh &nbsp; Mobil · ≈ 120 Wh &nbsp; Akku · 70 %</span><span class="weather-preview-tracks"><i></i><i></i><i></i></span>';paint(host,draft,capture());}catch(_){}};
  const wire=id=>{H.bind(id,{native:app.native,toast:app.toast},()=>{$(id+'Own').checked=true;preview();});$(id+'Own').onchange=preview;};
  document.querySelectorAll('[data-weather-move]').forEach(button=>button.onclick=()=>{
   const row=button.parentElement;
   if(button.dataset.weatherMove==='-1')row.previousElementSibling?.before(row);
   else row.nextElementSibling?.after(row);
   button.focus();
  });
  for(const key of Object.keys(W.FIELDS))wire('weatherColor-'+key);
  for(const [type,meta]of Object.entries(W.TYPES))for(const part of Object.keys(meta.parts))wire('weatherPart-'+type+'-'+part);
  $('weatherSymbolType').onchange=()=>{for(const group of document.querySelectorAll('[data-weather-symbol-fields]'))group.hidden=group.dataset.weatherSymbolFields!==$('weatherSymbolType').value;preview();};
  for(const id of ['tileBackgroundMode','tileBackgroundAngle','tileBackgroundHex','tileBackgroundSecondHex'])$(id)?.addEventListener('input',preview);preview();
 }
 function addEditAction(context=capture()){
  const tile=tileFor(context),body=$('modalBody');if(!tile||!body||body.querySelector('[data-weather-editor]'))return;
  const wrapper=document.createElement('div');wrapper.className='weather-detail';while(body.firstChild)wrapper.append(body.firstChild);body.append(wrapper);const colors=paint(wrapper,tile,context);wrapper.style.background=A.surfaceCss(surface(tile,context));
  for(const [key,value]of Object.entries({text:colors.text,muted:colors.muted,border:colors.line,orange:colors.solar,mint:colors.battery,blue:colors.extras,panel:A.surfaceBase(surface(tile,context)),panel2:A.textOn(surface(tile,context))==='#142236'?'#e6edf5':'#1b2c40'}))wrapper.style.setProperty('--'+key,value);
  const action=document.createElement('button');action.className='quiet weather-edit-action';action.dataset.weatherEditor=tile.id;action.textContent='✎ Wetterkachel bearbeiten';action.onclick=()=>{if(ui.active!==context.page)app.showPage(context.page);if(tileFor(context))app.dashboard.editor(context.id);};wrapper.append(action);
 }
 window.WattWeatherStyleUI={fields,bind,read,apply,capture,addEditAction};
 const oldTiles=ui.applyTiles.bind(ui);ui.applyTiles=function(){oldTiles();for(const t of app.dashboard.config.tiles){const el=app.dashboard.elements.get(t.id);if(el)apply(el,t);}};
 const oldBoardRender=app.dashboard.render.bind(app.dashboard);app.dashboard.render=function(...args){oldBoardRender(...args);ui.applyTiles();};
 const oldRender=app.solar.render.bind(app.solar);app.solar.render=function(){oldRender();ui.applyTiles();};
 const oldOpen=app.solar.openDay.bind(app.solar);app.solar.openDay=function(index){const context=capture();oldOpen(index);if($('modalTitle').textContent==='Solarvorschau')addEditAction(context);};
 ui.applyTiles();
})();
