(function () {
  'use strict';
  const C=window.WattDashboardCore, $=id=>document.getElementById(id);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const copy=x=>JSON.parse(JSON.stringify(x));
  const option=(v,label)=>`<option value="${esc(v)}">${esc(label)}</option>`;
  const field=(label,content)=>`<label class="form-field">${label}${content}</label>`;
  const select=(id,items)=>`<select id="${id}">${items.map(x=>option(x[0],x[1])).join('')}</select>`;
  const input=(id,value,extra='')=>`<input id="${id}" value="${esc(value)}" ${extra}>`;
  const dateInput=t=>{const d=new Date(t);return new Date(t-d.getTimezoneOffset()*60000).toISOString().slice(0,16);};
  const stamp=t=>new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  const aggregateNames={avg:'Durchschnitt',min:'Minimum',max:'Maximum',last:'Letzter Wert'};
  // 620 px board plus its normal 22 px frame; display scaling does not select another saved layout.
  const screenProfile=()=>window.matchMedia('(min-width:642px)').matches?'wide':'compact';
  class WattDashboard {
    constructor(adapter) {
      this.a=adapter;this.board=$('dashboardBoard');this.weatherContent=$('weatherStrip');this.widgets={weather:{content:this.weatherContent,dock:$('weatherDock')},lan:{content:$('lanBanner'),dock:$('lanDock')}};this.editing=false;this.cache=new Map();this.elements=new Map();this.profile='';
      const chargeDock=document.createElement('div');chargeDock.hidden=true;document.body.append(chargeDock);this.widgets.charge={content:document.createElement('div'),dock:chargeDock};
      const weatherDock=document.createElement('div');weatherDock.hidden=true;document.body.append(weatherDock);
      for(const metric of ['weatherNow','weatherHours','weatherTrend','weatherPast','weatherPlace']){
        const content=document.createElement('div');content.className='ap-weather-widget';
        this.widgets[metric]={content,dock:weatherDock};
      }
      this.chargeEstimator=new C.BatteryTimeEstimator();this.chargeDemo=null;this.chargeEstimate=null;
      let stored;
      try { stored=JSON.parse(adapter.native?.dashboard?adapter.native.dashboard():localStorage.getItem('wattpit-dashboard-v1') || '{}'); } catch (_) { stored={}; }
      this.config=C.normalize(stored);this.saved=copy(this.config);this.history=$('miniHistory');
      const handle=$('miniHistoryResize');
      handle.onpointerdown=event=>this.historyPointerDown(event);
      handle.onpointermove=event=>this.historyPointerMove(event);
      handle.onpointerup=event=>this.historyPointerEnd(event,false);
      handle.onpointercancel=event=>this.historyPointerEnd(event,true);
      handle.onlostpointercapture=event=>this.historyPointerEnd(event,true);
      handle.onkeydown=event=>{
        if(!this.editing||!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
        event.preventDefault();this.config.historyHeight[this.profile]=event.key==='Home'?300:event.key==='End'?1000:C.clamp(this.config.historyHeight[this.profile]+(event.key==='ArrowUp'?-20:20),300,1000);this.commit();handle.focus({preventScroll:true});
      };
      $('addTile').onclick=()=>this.picker();
      $('editDashboard').onclick=()=>{if(this.historyDrag)this.historyPointerEnd({pointerId:this.historyDrag.pointer},true);this.editing=!this.editing;this.render();};
      $('resetDashboard').onclick=()=>this.reset();
      this.observer=new ResizeObserver(()=>{if(this.resizePending)return;this.resizePending=requestAnimationFrame(()=>{this.resizePending=0;if(!this.drag)this.layout();});});this.observer.observe(this.board);
      this.render();
    }
    commit() {
      const scrollX=window.scrollX,scrollY=window.scrollY;const restore=()=>window.scrollTo(scrollX,scrollY);
      this.config=C.normalize(this.config);
      try {
        const json=JSON.stringify(this.config);
        if(this.workspaceSave){const error=this.workspaceSave(this.config);if(error)throw new Error(error);}
        else if(this.a.native?.saveDashboard) {const error=this.a.native.saveDashboard(json);if(error)throw new Error(error);}
        else localStorage.setItem('wattpit-dashboard-v1',json);
        this.saved=copy(this.config);this.render();restore();requestAnimationFrame(restore);return true;
      } catch(error) {this.config=copy(this.saved);this.render();restore();this.a.toast(error.message || 'Die Übersicht konnte nicht gespeichert werden.');return false;}
    }
    clearCache() {this.cache.clear();this.update();}
    render() {
      const weatherDays=this.weatherContent.querySelector('#weatherDays'),today=weatherDays?.querySelector('[data-solar-day="0"]');if(weatherDays){if(weatherDays.clientWidth>0&&today&&weatherDays.dataset.positioned==='true'){const zoom=weatherDays.getBoundingClientRect().width/weatherDays.clientWidth||1;this.weatherOffset=-(today.getBoundingClientRect().left-weatherDays.getBoundingClientRect().left)/zoom;}delete weatherDays.dataset.positioned;if(this.weatherOffset!==undefined)weatherDays.dataset.restoreOffset=String(this.weatherOffset);}
      this.profile=screenProfile();
      this.board.classList.toggle('is-editing',this.editing);
      this.history.classList.toggle('is-editing',this.editing);$('miniHistoryResize').hidden=!this.editing;$('miniHistorySize').hidden=!this.editing;
      $('editDashboard').textContent=this.editing?'Fertig':'Anordnen';
      $('editDashboard').setAttribute('aria-pressed',String(this.editing));
      $('layoutHelp').hidden=!this.editing;
      this.renderBlockOrder();
      $('layoutProfile').textContent=this.profile==='wide'?'Breite Ansicht':'Schmale Ansicht';
      for(const widget of Object.values(this.widgets))widget.dock.append(widget.content);
      this.board.innerHTML='';this.elements.clear();
      for (const t of this.config.tiles) {
        const m=C.CATALOG[t.metric],el=document.createElement('article');
        el.className='cockpit-tile type-'+t.type;el.dataset.tile=t.id;el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label',(t.title || m.label)+' anpassen');
        el.innerHTML=`<div class="tile-head"><span class="tile-label">${esc(t.title || m.label)}</span><button class="tile-menu" aria-label="${esc(t.title || m.label)} bearbeiten">···</button></div><div class="tile-visual"></div><div class="tile-hint"></div><span class="tile-resize" aria-hidden="true"></span>`;
        if(m.widget)el.querySelector('.tile-visual').append(this.widgets[m.widget].content);
        if(t.metric==='weather'){this.weatherContent.dataset.title=t.title;window.WattExtras.placeHeading(this.weatherContent.querySelector('#weatherPlaceName'),this.a.getSnapshot().settings.weatherPlace||{},t.title);el.querySelector('.tile-visual').insertAdjacentHTML('beforeend','<span class="weather-disabled">Wetterort in den Einstellungen wählen.</span>');}
        el.style.setProperty('--tile-color',t.color);el.style.setProperty('--number-size',t.fontSize+'px');
        el.style.setProperty('--tile-bg',t.background==='auto'?`color-mix(in srgb,var(--panel) ${t.opacity}%,transparent)`:`${t.background}${Math.round(t.opacity*2.55).toString(16).padStart(2,'0')}`);
        el.querySelector('.tile-menu').onclick=e=>{e.stopPropagation();this.editor(t.id);};
        el.onclick=e=>{if(m.widget&&e.target.closest('.weather-days,button'))return;if(Date.now()-(this.lastDrag || 0)>300)this.editing?this.editor(t.id):this.choose(t.id);};
        el.onkeydown=e=>{
          if(e.target!==el)return;
          if(e.key==='Enter' || e.key===' '){e.preventDefault();this.editing?this.editor(t.id):this.choose(t.id);}
          if(this.editing && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
            e.preventDefault();const p=t.layouts[this.profile];p.x=C.clamp(p.x+(e.key==='ArrowLeft'?-.5:e.key==='ArrowRight'?.5:0),0,12-p.w);p.y=Math.max(0,p.y+(e.key==='ArrowUp'?-.5:e.key==='ArrowDown'?.5:0));this.commit();this.elements.get(t.id)?.focus({preventScroll:true});
          }
        };
        el.addEventListener('pointerdown',e=>this.pointerDown(e,t));
        el.addEventListener('pointermove',e=>this.pointerMove(e));
        el.addEventListener('pointerup',e=>this.pointerEnd(e,false));
        el.addEventListener('pointercancel',e=>this.pointerEnd(e,true));
        this.board.append(el);this.elements.set(t.id,el);
      }
      $('dashboardEmpty').hidden=!!this.config.tiles.length;
      this.layout();this.update();
    }
    renderBlockOrder() {
      const container=$('overviewBlocks'),controls=$('overviewOrder'),labels={tiles:'Kacheln',history:'Verlauf',record:'Start / Pause'};
      for(const key of this.config.blockOrder){const block=container.querySelector(`[data-overview-block="${key}"]`);if(block)container.append(block);}
      controls.hidden=!this.editing;
      const order=this.config.blockOrder.filter(key=>labels[key]);
      controls.innerHTML='<p>Reihenfolge der Blöcke</p>'+order.map((key,i)=>`<div class="overview-order-row"><span>${labels[key]}</span><button class="quiet" data-block="${key}" data-move="-1" aria-label="${labels[key]} nach oben" ${i===0?'disabled':''}>↑</button><button class="quiet" data-block="${key}" data-move="1" aria-label="${labels[key]} nach unten" ${i===order.length-1?'disabled':''}>↓</button></div>`).join('');
      controls.querySelectorAll('button').forEach(button=>button.onclick=()=>{const i=order.indexOf(button.dataset.block),next=i+Number(button.dataset.move);if(next<0||next>=order.length)return;const a=this.config.blockOrder.indexOf(order[i]),b=this.config.blockOrder.indexOf(order[next]);[this.config.blockOrder[a],this.config.blockOrder[b]]=[this.config.blockOrder[b],this.config.blockOrder[a]];this.commit();controls.querySelector(`[data-block="${button.dataset.block}"][data-move="${button.dataset.move}"]`)?.focus({preventScroll:true});});
      this.sortStorage();
    }
    sortStorage(){
      const host=$('storage')?.querySelector('.autarpie-dashboard-host'),panel=$('rollerPanel'),watch=$('watch-storage');
      if(!host||!panel||!watch||!host.contains(this.board))return;
      const nodes={tiles:host,storage:panel,limits:watch},labels={tiles:'Eigene Kacheln',storage:'Zusatzspeicher',limits:'Ladegrenzen'};
      const key='autarpie-storage-order-'+(window.matchMedia('(orientation: landscape)').matches?'landscape':'portrait');
      let saved=[];try{saved=JSON.parse(localStorage.getItem(key)||'[]');}catch(_){}
      const order=[...new Set([...(Array.isArray(saved)?saved:[]),...Object.keys(nodes)])].filter(k=>Object.hasOwn(nodes,k));
      const first=Array.from(host.parentNode.children).find(n=>Object.values(nodes).includes(n));
      let target=first;
      for(const id of order){const node=nodes[id];if(node!==target)host.parentNode.insertBefore(node,target);target=node.nextElementSibling;}
      const controls=$('overviewOrder');controls.querySelector('.storage-order')?.remove();
      if(!this.editing)return;
      const section=document.createElement('div');section.className='storage-order';section.innerHTML='<p>Bereiche im Roller-Dashboard</p>';
      order.forEach((id,i)=>{
        const row=document.createElement('div');row.className='overview-order-row';row.innerHTML='<span>'+labels[id]+'</span>';
        for(const d of [-1,1]){
          const b=document.createElement('button');b.className='quiet';b.textContent=d<0?'↑':'↓';b.disabled=!order[i+d];
          b.setAttribute('aria-label',labels[id]+(d<0?' nach oben':' nach unten'));
          b.onclick=()=>{[order[i],order[i+d]]=[order[i+d],order[i]];try{localStorage.setItem(key,JSON.stringify(order));}catch(_){b.textContent='Speichern fehlgeschlagen';return;}this.sortStorage();};
          row.append(b);
        }
        section.append(row);
      });
      controls.prepend(section);
    }
    layout() {
      const profile=screenProfile();
      const direction=window.matchMedia('(orientation: landscape)').matches;
      if(direction!==this.storageDirection){this.storageDirection=direction;this.sortStorage();}
      if(this.profile!==profile){if(this.historyDrag)this.historyPointerEnd({pointerId:this.historyDrag.pointer},true);this.profile=profile;this.render();return;}
      this.layoutHistory();
      this.row=this.profile==='wide'?30:26;
      const width=this.board.clientWidth;
      for(const t of this.config.tiles){const p=t.layouts[this.profile],el=this.elements.get(t.id);if(!el)continue;
        el.classList.toggle('short-tile',p.h<=3);
        el.classList.toggle('narrow-tile',p.w/12*width-10<95);
        el.classList.toggle('tile-resource',!!C.CATALOG[t.metric].resource);
        el.classList.toggle('narrow-weather',t.metric==='weather'&&p.w<8);
        Object.assign(el.style,{left:(p.x/12*width+5)+'px',top:(p.y*this.row+5)+'px',width:(p.w/12*width-10)+'px',height:(p.h*this.row-10)+'px'});
      }
      const visible=this.config.tiles.filter(t=>!this.elements.get(t.id)?.hidden);
      this.board.style.height=(visible.length?Math.max(...visible.map(t=>{const p=t.layouts[this.profile];return p.y+p.h;}))+(this.editing?2:0):0)*this.row+'px';
      this.fitNumbers();
    }
    layoutHistory() {
      const height=this.config.historyHeight[this.profile];
      this.history.style.height=height+'px';$('miniHistoryResize').setAttribute('aria-valuenow',String(height));$('miniHistoryResize').setAttribute('aria-valuetext',height+' Pixel');$('miniHistorySize').textContent=height+' px · Höhe ziehen';
      this.a.resizeMini?.();
    }
    historyPointerDown(event) {
      if(!this.editing||event.button!==0||this.historyDrag)return;
      event.preventDefault();this.historyDrag={pointer:event.pointerId,startY:event.clientY,profile:this.profile,origin:this.config.historyHeight[this.profile],moved:false};event.currentTarget.setPointerCapture(event.pointerId);
    }
    historyPointerMove(event) {
      const d=this.historyDrag;if(!d||event.pointerId!==d.pointer)return;
      event.preventDefault();const zoom=this.history.getBoundingClientRect().width/this.history.offsetWidth||1,dy=(event.clientY-d.startY)/zoom;if(Math.abs(dy)>3)d.moved=true;
      if(d.moved){this.config.historyHeight[d.profile]=Math.round(C.clamp(d.origin+dy,300,1000));this.layoutHistory();}
    }
    historyPointerEnd(event,cancelled) {
      const d=this.historyDrag;if(!d||event.pointerId!==d.pointer)return;
      this.historyDrag=null;
      if(cancelled)this.config.historyHeight[d.profile]=d.origin;
      const handle=$('miniHistoryResize');if(handle.hasPointerCapture(d.pointer))handle.releasePointerCapture(d.pointer);
      if(!cancelled&&d.moved)this.commit();else this.layoutHistory();
    }
    pointerDown(event,t) {
      if(!this.editing || event.button!==0 || event.target.closest('button'))return;
      const el=this.elements.get(t.id),p=t.layouts[this.profile];
      this.drag={id:t.id,element:el,pointer:event.pointerId,startX:event.clientX,startY:event.clientY,origin:{...p},resize:!!event.target.closest('.tile-resize'),moved:false};
      el.setPointerCapture(event.pointerId);el.classList.add('is-dragging');
    }
    pointerMove(event) {
      const d=this.drag;if(!d || d.pointer!==event.pointerId)return;
      const zoom=this.board.getBoundingClientRect().width/this.board.clientWidth||1,dx=(event.clientX-d.startX)/zoom,dy=(event.clientY-d.startY)/zoom;
      if(Math.abs(dx)+Math.abs(dy)>5)d.moved=true;
      if(!d.moved)return;
      event.preventDefault();const t=this.config.tiles.find(t=>t.id===d.id),p=t.layouts[this.profile],cols=Math.round(dx/(this.board.clientWidth/24))/2,rows=Math.round(dy/(this.row/2))/2;
      if(d.resize){const m=C.CATALOG[t.metric],min=m.widget||m.resourceDuration?4:2;p.w=C.clamp(d.origin.w+cols,min,12-d.origin.x);p.h=C.clamp(d.origin.h+rows,m.resourceDuration?6:min,18);}
      else{p.x=C.clamp(d.origin.x+cols,0,12-p.w);p.y=C.clamp(d.origin.y+rows,0,1000);}
      this.layout();
    }
    pointerEnd(event,cancelled) {
      const d=this.drag;if(!d || d.pointer!==event.pointerId)return;
      this.drag=null;d.element.classList.remove('is-dragging');
      if(cancelled){this.config.tiles.find(t=>t.id===d.id).layouts[this.profile]=d.origin;this.layout();return;}
      if(d.moved){this.lastDrag=Date.now();this.commit();}
    }
    data(t,window,solarFrom=window.from,solarTo=window.to,retainScope) {
      if(this.a.isBlocked?.()||window.to<=window.from)return {points:[],summary:{}};
      const m=C.CATALOG[t.metric];if(m.computedHistory)return globalThis.AutarPieMetricUI?.history(this,t,window)||{points:[],summary:{},error:'Berechnung noch nicht verfügbar'};if(m.kind==='output'||['loadVoltage','loadMode'].includes(t.metric))return globalThis.AutarPieMetricUI?.sourceHistory(this,t,window,'load-'+t.id)||{points:[],summary:{}};const backend=m.backend || m.field;
      const period=t.period,day=['today','sunrise'].includes(period.mode)?new Date(window.from).toLocaleDateString('sv-SE'):'';
      const baseScope=retainScope||JSON.stringify(['dashboard',m.flow?'flow':backend,period,day,this.a.isDemo()]);
      // A full-day solar query includes time outside the physical solar
      // window; a sunrise query does not. Keep those response families
      // separate, including comparisons with an explicit detail scope.
      const scope=m.flow?JSON.stringify([baseScope,window.from<solarFrom||window.to>solarTo?'solar-support':'selected-range']):baseScope;
      const read=(method,args)=>{(this.readScopes??=new Map()).set(t.id,{method,args,scope});return this.a.read?this.a.read(method,args,scope):this.a.native[method](...args);};
      const key=JSON.stringify([scope,m.flow?'energy-flow':backend,Math.floor(window.from/30000),Math.floor(window.to/30000),m.flow?Math.floor(solarFrom/30000):'',m.flow?Math.floor(solarTo/30000):'',this.a.isDemo()]);
      if(this.cache.has(key))return m.flow?this.cache.get(key)[m.flow]:this.cache.get(key);
      let data={points:[],summary:{}};
      try {
        if(m.flow){
          if(this.a.isDemo())data=this.demoFlow(t,window,solarFrom,solarTo);
          else if(this.a.native?.energyHistoryWindow)data=JSON.parse(read('energyHistoryWindow',[Math.floor(window.from),Math.ceil(window.to),'all',Math.floor(solarFrom),Math.ceil(solarTo)]));
          else if(this.a.native?.energyHistory)data=JSON.parse(read('energyHistory',[Math.floor(window.from),Math.ceil(window.to),'all',solarFrom]));
          else throw new Error('Energieberechnung nicht verfügbar.');
          if(data.error||!data.solar||!data.consumption||!data.balance)throw new Error('Energiedaten nicht verfügbar.');
          if(!this.a.isDemo()&&!data.pending&&data.accountingVersion!==2){const missing={points:[],summary:{},error:true,updateRequired:true};data.consumption=missing;data.mobile=missing;}
        }
        else if(this.a.isDemo())data=this.demoData(t,window);
        else if(this.a.native?.dashboardHistory)data=JSON.parse(read('dashboardHistory',[Math.floor(window.from),Math.ceil(window.to),backend]));
        else if(this.a.native?.history){data=JSON.parse(read('history',[Math.floor(window.from),Math.ceil(window.to),backend,'all']));data.summary=this.summary(data.points || []);}
      } catch(_){const missing={points:[],summary:{},error:true};data=m.flow?{solar:missing,consumption:missing,balance:missing,mobile:missing,error:true}:missing;}
      // A fixed period (for example sunset) must retry a failed first read. Its
      // bounds will not move, so caching an error here would hide the retry path.
      if(m.flow)for(const kind of ['external','rollerNet'])data[kind]??={points:[],summary:{},pending:!!data.pending,error:!!data.error};
      if(!data.pending&&!data.refreshing&&!data.error&&!data.stale&&!data.refreshError){if(this.cache.size>128)this.cache.clear();this.cache.set(key,data);}
      return m.flow?data[m.flow]:data;
    }
    summary(points) {
      const valid=points.filter(p=>C.finite(p.v));if(!valid.length)return {};
      const n=valid.reduce((n,p)=>n+(p.n || 1),0),last=valid[valid.length-1];
      return {n,avg:valid.reduce((n,p)=>n+p.v*(p.n || 1),0)/n,min:Math.min(...valid.map(p=>p.min??p.v)),max:Math.max(...valid.map(p=>p.max??p.v)),last:last.v,lastTime:last.last || last.t};
    }
    demoData(t,window) {
      const m=C.CATALOG[t.metric],now=Date.now(),step=Math.max(60000,(window.to-window.from)/240),out=[];
      let energy=0,previous=null;
      for(let time=window.from;time<=Math.min(now,window.to);time+=step){
        const hour=new Date(time).getHours()+new Date(time).getMinutes()/60,solar=Math.max(0,Math.sin((hour-7)/12*Math.PI))*170;
        const shunt={soc:70+6*Math.sin((hour-9)/24*Math.PI*2),ttg:480,voltage:13+.15*Math.sin(hour/12*Math.PI),current:(solar*.9-32)/13,power:solar*.9-32,consumed:-23.6,temperature:null,aux:null,alarm:0};
        const reg={solar,voltage:13.08,current:solar/13.08,yieldWh:Math.max(0,Math.min(900,(hour-7)*80)),state:solar>1?3:0,error:0,load:0};
        let value=t.metric==='remainingWh'?shunt.soc*shunt.voltage/100:t.metric==='remainingAh'?shunt.soc:t.metric==='consumed'?Math.abs(shunt.consumed):(m.kind==='shunt'?shunt:reg)[m.field];
        if(m.energy){const power=t.metric==='solarEnergy'?solar:t.metric==='consumptionEnergy'?solar-shunt.power:['energyBalance','batteryEnergy'].includes(t.metric)?shunt.power:Math.max(0,-shunt.power);if(previous!=null)energy+=(previous+power)/2*step/3600000;previous=power;value=energy;}
        if(m.modelPower)value=0;
        if(C.finite(value))out.push({t:time,last:time,kind:m.kind,device:'demo-'+m.kind,origin:'live',v:value,min:value,max:value,n:1});
      }
      return {points:out,summary:{...this.summary(out),...(m.energy?{coverage:1}:{}),...(m.modelPower?{live:0,liveAt:now,estimated:true}:{})}};
    }
    demoFlow(t,window,solarFrom,solarTo=window.to){
      const result={solar:{points:[]},consumption:{points:[]},balance:{points:[]},mobile:{points:[]}},totals={solar:0,consumption:0,balance:0,mobile:0};
      const times=Array.from({length:241},(_,i)=>window.from+(window.to-window.from)*i/240);
      const productionStart=new Date(window.from);productionStart.setHours(7,0,0,0);const productionEnd=productionStart.getTime()+12*3600000;
      solarFrom=Math.max(window.from,Math.min(solarFrom,productionStart.getTime(),window.to));solarTo=Math.min(window.to,Math.max(solarTo,productionEnd));
      if(solarFrom>window.from&&solarFrom<window.to)times.push(solarFrom);if(solarTo>window.from&&solarTo<window.to)times.push(solarTo);times.sort((a,b)=>a-b);
      let last=null;
      for(const time of times){
        const d=new Date(time),hour=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600,solar=hour>=7&&hour<=19?Math.max(0,Math.sin((hour-7)/12*Math.PI))*170:0,net=solar*.9-32;
        if(last){
          const hours=(time-last.time)/3600000;
          totals.solar+=(last.solar+solar)/2*hours;
          totals.balance+=(last.net+net)/2*hours;
          totals.consumption=totals.solar-totals.balance;
        }
        for(const kind of Object.keys(result))if(kind!=='solar'||time>=solarFrom&&time<=solarTo){const v=totals[kind];result[kind].points.push({t:time,last:time,v,min:v,max:v,n:1,gap:false,kind,device:'demo-'+kind,origin:'calculated'});}
        last={time,solar,net};
      }
      for(const kind of Object.keys(result))result[kind].summary={...this.summary(result[kind].points),last:totals[kind],coverage:1,from:kind==='solar'?solarFrom:window.from,to:kind==='solar'?solarTo:window.to};
      return result;
    }
    supplyUnitHint(t,unit=t.unit){
      const m=C.CATALOG[t.metric];
      return m.resourceNeed&&unit===m.units[1]?window.WattSuppliesCore.containerHint(m.resource,this.a.getSnapshot().suppliesAnalysis?.[m.resource]?.containerSize):'';
    }
    updateChargeEstimate(shunt=this.a.reading('shunt'),snapshot=this.a.getSnapshot()) {
      const demo=this.a.isDemo();
      if(demo!==this.chargeDemo){this.chargeEstimator.reset();this.chargeDemo=demo;}
      this.chargeEstimate=this.chargeEstimator.update(shunt,snapshot.settings.capacity,Date.now());
      return this.chargeEstimate;
    }
    update() {
      if(this.a.isBlocked?.()||!this.a.getSnapshot)return;
      const snapshot={...this.a.getSnapshot()},shunt=this.a.reading('shunt'),solar=this.a.reading('solar'),now=this.a.dataTime?.()??Date.now();
      if(snapshot.roller)snapshot.roller=window.WattRollerCore.displayState(snapshot.roller);
      this.updateChargeEstimate(shunt,snapshot);globalThis.AutarPieMetricUI?.prepare(this,snapshot,Date.now());
      const sun=C.miniWindow('sunrise',snapshot.weather||{},now);
      let visibilityChanged=false;
      for(const t of this.config.tiles){
        const el=this.elements.get(t.id);if(!el)continue;
        if(t.metric==='weather'){
          const configured=!!snapshot.settings.weatherPlace?.name,hidden=!configured&&!this.editing;
          if(el.hidden!==hidden){el.hidden=hidden;visibilityChanged=true;}
          this.markDataStatus(el,{stale:this.weatherContent.dataset.outdated==='true',pending:this.weatherContent.dataset.pending==='true',at:Number(this.weatherContent.dataset.updated)||0},'Wetter und Solarvorschau');
          el.querySelector('.weather-disabled').hidden=configured;continue;
        }
        if(C.CATALOG[t.metric].kind==='weather'){
          const widget=this.widgets[t.metric];
          if(widget)globalThis.AutarPieWeatherWidgets?.render(widget.content,t,snapshot);
          continue;
        }
        if(C.CATALOG[t.metric].widget){
          if(t.colorSource==='value')t.color=C.metricColor(this.config,t.metric);
          el.style.setProperty('--tile-color',this.paint(t.color,t,true));
          let status;
          if(t.metric==='rollerCharge'){
            this.widgets.charge.content.innerHTML=globalThis.AutarPieMetricUI?.chargeWidget(snapshot)||'';
            const paired=snapshot.roller?.cockpitReading?null:snapshot.rollerPairedSummary;
            status=C.dataStatus(t,paired,snapshot,shunt,solar,Date.now());
            const at=snapshot.roller?.live?.at||snapshot.roller?.lastKnown?.at;
            globalThis.WattRoller.markTile(el,at,!!at&&!snapshot.roller?.fresh);
          }else status={stale:snapshot.lan?.role==='viewer'&&!snapshot.lan.connected,at:snapshot.lan?.receivedAt};
          this.markDataStatus(el,status,C.CATALOG[t.metric].label);
          continue;
        }
        if(t.colorSource==='value')t.color=C.metricColor(this.config,t.metric);
        el.style.setProperty('--tile-color',this.paint(t.color,t,true));
        el.style.setProperty('--tile-muted',this.paint(getComputedStyle(document.documentElement).getPropertyValue('--muted').trim(),t,true));
        const m=C.CATALOG[t.metric];let window=C.windowFor(t,now,snapshot.weather);
        if(t.metric==='chargeTime'){
          const label=C.tileLabel(t,this.chargeEstimate);el.querySelector('.tile-label').textContent=label;
          el.setAttribute('aria-label',label+' anpassen');el.querySelector('.tile-menu').setAttribute('aria-label',label+' bearbeiten');
        }
        const solarSunrise=window&&t.period.mode==='sunrise'&&(t.metric==='solar'||m.flow==='solar');
        const query=solarSunrise?C.solarQueryWindow(window):window|| (m.modelPower?{from:Math.max(0,now-60000),to:now}:null);
        // Daylight describes the physical solar input, never another tile's
        // display period. Keep observed night consumption in a full-day query.
        const dailyFlow=m.flow&&['today','sunrise'].includes(t.period.mode);
        let data=query?this.data(t,query,dailyFlow?Math.max(query.from,sun.solarFrom??query.from):query.from,dailyFlow?sun.solarTo??query.to:query.to):null;
        if(window&&t.period.mode==='sunrise'&&(t.metric==='solar'||m.flow==='solar'))window=C.solarPlotWindow(window,data?.points||[],m.flow==='solar'?data?.summary:null);
        if(window?.solarFrom!=null&&t.metric==='solar'&&!m.flow&&data){const points=(data.points||[]).filter(p=>p.t>=window.from&&p.t<=window.to);data={...data,points,summary:this.summary(points)};}
        const shown=C.tileDisplayValue(t,data,shunt,solar,snapshot,this.chargeEstimate);
        const value=C.convert(shown.value,t.unit,t.metric,snapshot);
        const info=globalThis.AutarPieMetricUI?.describe(t,snapshot,shunt,solar,m.resourceCategory==='scooter'?Date.now():now);const estimated=m.modelPower||m.estimated||info?.estimated||data?.summary?.estimated||data?.summary?.modelledMillis>0;
        const reading=`<strong class="tile-number">${esc(C.format(value,t))}</strong><span class="tile-unit">${!m.status?esc(t.unit):''}${estimated?'<small class="tile-estimate-tag"> · geschätzt</small>':''}</span>`;
        const visual=el.querySelector('.tile-visual');
        if(t.type==='gauge')visual.innerHTML=this.gauge(t,value,reading);
        else if(t.type==='chart')visual.innerHTML=`<div class="tile-reading chart-reading">${reading}</div>${this.sparkline(t,data?.points || [],window,snapshot.settings.capacity,data?.summary,data)}`;
        else visual.innerHTML=`<div class="tile-reading">${reading}</div>`;
        let hint=window?`${aggregateNames[t.period.aggregate]} · ${this.periodLabel(t,window)}`:m.kind==='shunt'?'SmartShunt':m.kind==='roller'?(snapshot.roller?.profile?.name||'Roller')+(snapshot.roller?.cockpitReading?' · Fahr-Cockpit':' · BMS'):t.metric==='pvVoltage'?(snapshot.devices.find(d=>t.device?d.mac===t.device:d.kind==='solar')?.name||'Solarladeregler'):m.kind==='output'?'Lastausgang · Regler':m.kind==='isdt'?'608PD':'Berechnet';
        if(info?.reason)hint=info.reason;
        if(!window && t.metric==='remaining' && !C.finite(value))hint=shunt?.current>.03?'Akku wird geladen':'Wert vom SmartShunt';
        if(t.metric==='chargeTime')hint=C.chargeHint(this.chargeEstimate);
        if(m.resource)hint=(!snapshot.lan||snapshot.lan.role!=='viewer'||snapshot.lan.connected?'':'Letzter Stand · ')+(snapshot.suppliesAnalysis?.[m.resource]?.hint||'Einträge unter Gas / Wasser erfassen');
        if(this.supplyUnitHint(t))hint+=' · '+this.supplyUnitHint(t);
        if(!window && t.metric==='solar' && solar?.state!=null)hint=C.PHASES[solar.state] || 'Ladephase '+solar.state;
        if(!window && t.metric==='power' && C.finite(shunt?.power))hint=shunt.power>.4?'Akku wird geladen':shunt.power<-.4?'Akku wird entladen':'Bilanz ausgeglichen';
        const percent=v=>!Number.isFinite(v)?'—':v>0&&v<.01?'< 1':Math.floor(v*100);
        if(m.energy&&!data?.error)hint=t.period.mode==='sunrise'?`${this.periodLabel(t,window)} · ${percent(data?.summary?.coverage)} %`:`Berechnet · ${this.periodLabel(t,window)} · ${percent(data?.summary?.coverage)} % erfasst`;
        if(m.energy&&data?.summary?.interpolatedMillis>0)hint=this.periodLabel(t,window)+' · '+percent(data.summary.measuredCoverage??data.summary.coverage)+' % gemessen · kurz interpoliert';
        if(data?.summary?.estimated||data?.summary?.modelledMillis>0)hint=this.periodLabel(t,window)+' · '+percent(data.summary.coverage)+' % abgedeckt · mit mobilem Modellanteil';
        if(t.type==='chart'&&C.usesLiveValue(t))hint=`${shown.at?'Letzter Messwert':C.finite(value)?'Aktuell':'Kein Livewert'} · ${data?.error?'Verlauf nicht verfügbar':(t.period.mode==='sunrise'?'':'Verlauf: ')+this.periodLabel(t,window)}`;
        else if(data?.error)hint='Zeitraum nicht verfügbar';
        if(data?.pending)hint=data.stale?'Letzter Stand · neue Daten werden geladen …':'Daten werden im Hintergrund geladen …';
        else if(data?.refreshError)hint='Letzter Stand · Aktualisierung fehlgeschlagen';
        else if(data?.stale)hint='Letzter Stand · '+hint;
        else if(data?.refreshing)hint+=' · Aktualisierung im Hintergrund';
        if(m.modelPower||m.estimated||data?.summary?.estimated||data?.summary?.modelledMillis>0)hint='Geschätzt · '+hint;
        if(data?.summary?.inconsistentMillis>0)hint+=' · Schätzung und Messbilanz passen teilweise nicht zusammen';
        if(data?.summary?.adjustedMillis>0)hint+=' · bilanzgestützt';
        if(data?.summary?.limitedMillis>0)hint+=' · Ladebegrenzung berücksichtigt';
        if(data?.summary?.missingPriorMillis>0)hint+=' · Ladebegrenzung, Grundbedarf noch unbekannt';
        if(data?.summary?.abnormalMillis>0)hint+=' · auffällige Messwerte';
        if(m.energy&&C.finite(value)&&data?.summary?.coverage<.995)hint='Teilsumme · '+hint;
        if(data?.updateRequired)hint='Bitte auch das Hauptgerät auf 1.6.10 oder neuer aktualisieren';
        const coverage=m.energy?percent(data?.summary?.coverage)+' % des Zeitraums abgedeckt'+(data?.summary?.interpolatedMillis>0?' · davon '+(data.summary.interpolatedMillis/60000).toLocaleString('de-DE',{maximumFractionDigits:1})+' min kurz interpoliert':''):'';
        const cachedRoller=C.usesLiveValue(t)&&(m.kind==='roller'||info?.stale)&&!snapshot.roller?.fresh&&snapshot.roller?.lastKnown?.at;el.classList.toggle('cached-reading',!!cachedRoller);
        if(!C.bmsOnly(t)){delete el.dataset.bmsAt;delete el.dataset.readingState;}
        const status=C.dataStatus(t,data,snapshot,shunt,solar,Date.now(),info);
        if(shown.at){status.at=shown.at;status.stale=true;}
        if(status.stale&&!cachedRoller){if(!/Letzter Stand|geladen|verfügbar/.test(hint))hint='Letzter Stand · '+hint;if(status.at)hint+=' · Stand '+new Date(status.at).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});}
        if(m.kind==='isdt'&&status.stale&&status.at)hint='Letzter Stand · '+new Date(status.at).toLocaleString('de-DE')+(snapshot.energy?.charger?.disconnected?' · Bluetooth getrennt':'');
        if(cachedRoller)hint='Letzter Stand – keine aktuellen BMS-Daten · '+new Date(snapshot.roller.lastKnown.at).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+' · Roller nicht erreichbar';
        if(C.bmsOnly(t)){const at=snapshot.roller?.fresh?snapshot.roller?.live?.at:snapshot.roller?.lastKnown?.at;globalThis.WattRoller.markTile(el,at,!!cachedRoller,hint);el.setAttribute('aria-label',(t.title||m.label)+(cachedRoller?' · '+hint:'')+' anpassen');}
        this.markDataStatus(el,status,t.title||m.label);
        const hintElement=el.querySelector('.tile-hint');hintElement.textContent=t.metric==='consumptionEnergy'&&C.finite(value)&&value<0?'Zusätzliche Einspeisung · '+hint:hint;hintElement.title=[hint,window?.note||'',coverage,m.hint||''].filter(Boolean).join(' ');hintElement.classList.toggle('period-sunrise',t.period.mode==='sunrise');
        el.classList.toggle('no-value',!C.finite(value));
      }
      if(visibilityChanged)this.layout();else this.fitNumbers();
      this.detail?.themeChanged();
    }
    markDataStatus(el,status,label){
      el.classList.toggle('data-outdated',!!status.stale);
      let badge=el.querySelector('.tile-data-status');
      if(status.stale){if(!badge){badge=document.createElement('span');badge.className='tile-data-status';el.querySelector('.tile-head').insertBefore(badge,el.querySelector('.tile-menu'));}badge.textContent=el.dataset.readingState==='stale'&&Number(el.dataset.bmsAt)>0?'Alt · '+new Date(Number(el.dataset.bmsAt)).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}):status.pending?'Lädt':status.at?'Letzter Stand':'Nicht aktuell';badge.title=status.at?'Stand '+new Date(status.at).toLocaleString('de-DE'):'Aktualisierung noch nicht abgeschlossen';}
      else if(badge)badge.remove();
      el.setAttribute('aria-label',label+(status.stale?' · '+(status.pending?'Aktualisierung läuft':'Letzter Stand')+(status.at?' · '+new Date(status.at).toLocaleString('de-DE'):''):'')+' anpassen');
    }
    fitNumbers() {
      for(const el of this.elements.values()){
        const number=el.querySelector('.tile-number');if(!number)continue;
        number.style.fontSize='';const parent=number.closest('.tile-reading') || number.parentElement;parent.classList.remove('stack-unit');
        let available=parent.clientWidth-(parent.querySelector('.tile-unit')?.offsetWidth || 0)-8;
        const font=parseFloat(getComputedStyle(number).fontSize),natural=number.scrollWidth;
        // Keep a readable value on narrow tiles; put the unit below before shrinking further.
        if((available<=10||font*available/Math.max(1,natural)<14)&&parent.classList.contains('tile-reading')){parent.classList.add('stack-unit');available=parent.clientWidth;}
        if(natural>available&&available>10)number.style.fontSize=Math.max(14,Math.floor(font*available/natural))+'px';
      }
    }
    periodLabel(t,window) {
      const p=t.period;
      if(p.mode==='today')return 'heute';
      if(p.mode==='sunrise')return window?.label==='Seit Sonnenaufgang'?'seit Sonnenaufgang':'heute (Ersatz)';
      if(p.mode==='reset')return 'seit '+stamp(p.resetAt);
      if(p.mode==='custom')return stamp(p.from)+' – '+stamp(p.to);
      if(p.mode==='live')return 'letzte 6 h';
      return 'letzte '+p.amount+' '+({min:'min',h:'h',d:'Tage'}[p.unit]);
    }
    gauge(t,value,reading) {
      const {min,max}=C.fixedRange(t,this.a.getSnapshot()),percent=C.finite(value)?C.clamp((value-min)/(max-min),0,1):0;
      const point=angle=>{const r=angle*Math.PI/180;return [80+61*Math.cos(r),80+61*Math.sin(r)];};
      let paths='';
      for(let i=0;i<60;i++){
        const a=point(135+i/60*270),b=point(135+(i+1.02)/60*270),f=t.invert?1-i/60:i/60;
        const central=window.AutarPieAppearance?.scales;
        const tone=t.multicolor?(central&&t.scaleSource!=='custom'?window.AutarPieCore.scaleColor(central,f*100):this.blend(f<.5?t.color:t.colorMid,f<.5?t.colorMid:t.colorEnd,f<.5?f*2:(f-.5)*2)):t.color;
        paths+=`<path d="M${a} A61 61 0 0 1 ${b}" stroke="${this.paint(tone,t)}" opacity="${C.finite(value) && i/60<percent?1:.13}"/>`;
      }
      const p=point(135+percent*270),arrow=C.finite(value)?`<circle cx="${p[0]}" cy="${p[1]}" r="3.7" fill="var(--text)" stroke="var(--panel)" stroke-width="1.5"/>`:'';
      return `<div class="tile-gauge"><svg viewBox="0 0 160 150" aria-hidden="true"><g fill="none" stroke-width="6" stroke-linecap="round">${paths}</g>${arrow}</svg><div class="gauge-reading">${reading}</div><span class="gauge-min">${esc(this.short(min))}</span><span class="gauge-max">${esc(this.short(max))}</span></div>`;
    }
    short(n){return C.finite(n)?Number(n.toFixed(Math.abs(n)<10?1:0)).toLocaleString('de-DE'):'—';}
    blend(a,b,p){const ca=parseInt(a.slice(1),16),cb=parseInt(b.slice(1),16);return '#'+[16,8,0].map(s=>Math.round(((ca>>s)&255)*(1-p)+((cb>>s)&255)*p).toString(16).padStart(2,'0')).join('');}
    paint(color,t,text=false) {
      if((t.colorSource==='value'||t.adaptiveColor===false)&&!text)return color;
      const css=getComputedStyle(document.documentElement);
      if(t.colorSource!=='value'&&t.adaptiveColor!==false&&color===C.CATALOG[t.metric]?.color){const tone=['solar','mobileSolarPower','mobileSolarEnergy','yieldWh','solarEnergy','solarVoltage','solarCurrent','pvVoltage','state','error'].includes(t.metric)?'--orange':['energyBalance','batteryEnergy','temperature','aux','load'].includes(t.metric)?'--blue':'--mint';color=css.getPropertyValue(tone).trim()||color;}
      const background=t.backgroundSurface&&window.AutarPieCore?window.AutarPieCore.surfaceBase(t.backgroundSurface):t.background==='auto'?css.getPropertyValue('--panel').trim():t.background;
      const page=css.getPropertyValue('--bg').trim(),target=text?7:4.5,key=[color,background,page,t.opacity,target].join(':');this.paintCache=this.paintCache || new Map();
      if(this.paintCache.has(key))return this.paintCache.get(key);
      const result=C.readableColor(color,background,page,t.opacity,target);
      this.paintCache.set(key,result);return result;
    }
    sparkline(t,points,window,capacity,summary,state) {
      if(!window)return '';
      const series=points.map(p=>({...p,v:C.convert(C.signedValue(t,C.historicalValue(t.metric,p.v,capacity)),t.unit,t.metric,this.a.getSnapshot())})).filter(p=>C.finite(p.v));
      if(!series.length)return `<div class="tile-chart-empty">${state?.pending?'Werte werden geladen …':state?.error?'Werte konnten nicht geladen werden':'Keine gespeicherten Werte'}</div>`;
      const bounds=C.chartRange(t,points,capacity,summary,this.a.getSnapshot()),low=bounds.min,high=bounds.max,x=p=>4+(p.t-window.from)/(window.to-window.from)*292,y=p=>58-C.clamp((p.v-low)/(high-low),0,1)*52;
      const zero=low<0&&high>=0?`<path class="tile-zero-line" d="M4 ${y({v:0}).toFixed(2)}H296" stroke="var(--border)" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`:'';
      let path='',last=null;
      for(const p of series){const gap=C.seriesGap(last,p,Math.max(this.a.isDemo()?600001:45000,(p.period||0)*1500,(window.to-window.from)/600*3));path+=(last&&!gap?'L':'M')+x(p).toFixed(2)+','+y(p).toFixed(2);last=p;}
      return `<svg class="tile-sparkline" data-scale-min="${low}" data-scale-max="${high}" viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden="true"><path d="M4 60H296" stroke="var(--border)"/>${zero}<path d="${path}" fill="none" stroke="${this.paint(t.color,t)}" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><div class="tile-chart-range"><span>${esc(C.axisLabel(low,high-low))}</span>${bounds.auto?'<span title="Skala nach bisherigen Messwerten im gewählten Zeitraum">Auto</span>':''}<span>${esc(C.axisLabel(high,high-low))} ${esc(t.unit)}</span></div>`;
    }
    choose(id) {
      const t=this.config.tiles.find(t=>t.id===id);if(!t)return;
      if(t.metric==='lan'){$('lanOpen').click();return;}
      if(C.CATALOG[t.metric].kind==='weather'){this.editor(id);return;}
      this.a.openModal(C.tileLabel(t,this.chargeEstimate),`<div class="tile-actions"><button class="primary" id="tileActionDetail">Großansicht öffnen</button><button class="secondary" id="tileActionSettings">Kachel-Einstellungen</button></div>`);
      $('tileActionSettings').onclick=()=>this.editor(id);
      $('tileActionDetail').onclick=()=>{this.a.closeModal();if(!this.detail)this.detail=new window.WattTileDetail(this);this.detail.open(id);};
    }
    picker() {
      if(this.config.tiles.length>=64){this.a.toast('Bis zu 64 Kacheln sind möglich.');return;}
      const groups=[...new Set(Object.values(C.CATALOG).map(m=>m.group))];
      this.a.openModal('Kachel hinzufügen',`${field('Messwert suchen','<input id="tileSearch" type="search" placeholder="Zum Beispiel Restlaufzeit">')}<div class="tile-catalog">${groups.map(group=>`<div class="catalog-group"><h3>${group}</h3>${Object.entries(C.CATALOG).filter(([,m])=>m.group===group).map(([key,m])=>`<button class="metric-option" data-metric="${key}"><i style="background:${C.metricColor(this.config,key)}"></i><span>${esc(m.label)}</span><b>+</b></button>`).join('')}</div>`).join('')}</div>`);
      $('tileSearch').oninput=()=>{const query=$('tileSearch').value.toLocaleLowerCase('de-DE');document.querySelectorAll('.metric-option').forEach(el=>el.hidden=!el.textContent.toLocaleLowerCase('de-DE').includes(query));document.querySelectorAll('.catalog-group').forEach(el=>el.hidden=![...el.querySelectorAll('.metric-option')].some(el=>!el.hidden));};
      document.querySelectorAll('.metric-option').forEach(el=>el.onclick=()=>this.add(el.dataset.metric));
    }
    add(metric,prototype) {
      if(C.CATALOG[metric]?.widget&&this.config.tiles.some(t=>t.metric===metric)){this.a.closeModal();this.a.toast('Diese Kachel ist bereits vorhanden. Über „Anordnen“ verschieben oder anpassen.');return;}
      const t=prototype?{...copy(prototype),id:C.tile(metric).id}:C.tile(metric);
      for(const profile of ['compact','wide']){const y=this.config.tiles.length?Math.max(...this.config.tiles.map(t=>t.layouts[profile].y+t.layouts[profile].h)):0;t.layouts[profile]={...t.layouts[profile],x:0,y};}
      this.config.tiles.push(t);
      if(this.commit()){this.a.closeModal();requestAnimationFrame(()=>this.elements.get(t.id)?.scrollIntoView({behavior:'smooth',block:'center'}));this.a.toast('Kachel hinzugefügt. Antippen zum Anpassen.');}
    }
    editor(id,unsaved) {
      const original=this.config.tiles.find(t=>t.id===id);if(!original)return;
      const t=copy(unsaved || original),m=C.CATALOG[t.metric],p=t.layouts[this.profile],H=window.WattColorInput;let layer='keep';
      if(t.colorSource==='value')t.color=C.metricColor(this.config,t.metric);
      if(m.widget){this.widgetEditor(t);return;}
      const types=m.status?[['number','Zahlenwert']]:[['number','Zahlenwert'],['gauge','Rundinstrument'],...(!m.liveOnly?[['chart','Verlauf']]:[])];
      const fields=`<div class="form-grid">${field('Messwert',select('tileMetric',Object.entries(C.CATALOG).map(([key,m])=>[key,m.label])))}${field('Eigene Beschriftung',input('tileTitle',t.title,'maxlength="60" placeholder="'+esc(m.label)+'"'))}${field('Darstellung',select('tileType',types))}${field('Einheit',select('tileUnit',m.units.map(u=>[u,u || 'Ohne Einheit'])))}</div><p class="muted tile-explanation">${esc(m.hint || (m.kind==='shunt'?'Messwert vom SmartShunt.':'Messwert vom SmartSolar.'))}</p><p class="muted" id="tileSupplyUnitHint">${esc(this.supplyUnitHint(t))}</p>`;
      const period=`<details open><summary>Wert & Zeitraum</summary><div class="form-grid">${field('<span id="tilePeriodLabel">Zeitraum</span>',select('tilePeriod',m.liveOnly?[['live','Aktuell']]:[['live','Aktuell'],['last','Letzte …'],['today','Heute'],['sunrise','Seit Sonnenaufgang'],['reset','Seit Zurücksetzen'],['custom','Freier Zeitraum']]))}${field('<span id="tileAggregateLabel">Auswertung</span>',select('tileAggregate',m.status?[['last','Letzter Wert']]:Object.entries(aggregateNames)))}</div><p class="muted" id="tileLiveHint" hidden>Aktuell zeigt den Liveempfang. Ohne frischen Wert erscheint —; die gespeicherte Kurve bleibt sichtbar.</p><p class="muted" id="tileSunriseHint" hidden></p>${m.energy&&!m.flow?'<label class="check-field"><input type="checkbox" id="tileReverseSign"> Vorzeichen umkehren (+/−)</label>':''}${m.flow?'<p class="muted">Der Zeitraum gilt nur für diese Kachel. Andere Kacheln behalten ihre eigene Auswahl. Für einen direkten Energievergleich überall denselben Zeitraum wählen; „Heute“ enthält auch die Nachtstunden. Geräteverbrauch = festes Solar + geschätzte zusätzliche Solarerzeugung − Akkubilanz. Mobile Anteile sind geschätzt; bei Mobil aus zählt ab dem Umschaltzeitpunkt 0 W. Frühere mobile Erträge bleiben erhalten.</p>':''}<div id="tileLastFields" class="form-grid">${field('Anzahl',input('tileAmount',t.period.amount,'type="number" min="1" max="10000"'))}${field('Zeiteinheit',select('tileTimeUnit',[['min','Minuten'],['h','Stunden'],['d','Tage']]))}</div><div id="tileCustomFields" class="form-grid">${field('Von',input('tileFrom',dateInput(t.period.from || Date.now()-86400000),'type="datetime-local"'))}${field('Bis',input('tileTo',dateInput(t.period.to || Date.now()),'type="datetime-local"'))}</div><div id="tileResetFields"><p class="muted" id="tileResetLabel"></p><button class="quiet" id="tileReset">Jetzt zurücksetzen</button></div></details>`;
      const appearance=`<details><summary>Farben & Schrift</summary><div class="form-grid">${field('Farbzuordnung',select('tileColorSource',[['value','Zentrale Messwertfarbe'],['custom','Eigene Kachelfarbe']]))}${field('Wertfarbe',H.field('tileColor',t.color,'Wertfarbe'))}${field('Schriftgröße',input('tileFont',t.fontSize,'type="number" min="18" max="20"'))}${field('Nachkommastellen',select('tileDigits',[[0,'Keine'],[1,'Eine'],[2,'Zwei'],[3,'Drei']]))}${field('Deckkraft der Fläche',input('tileOpacity',t.opacity,'type="range" min="0" max="100"'))}${field('Hintergrund',select('tileBackgroundMode',[['auto','Zentraler Kachelhintergrund'],['custom','Eigene Farbe'],['gradient','Eigener Farbverlauf']]))}${field('Hintergrund · Farbe 1',H.field('tileBackground',t.backgroundSurface?.first|| (t.background==='auto'?(window.AutarPieCore.pageAppearance(window.AutarPieUI.appearance,window.AutarPieUI.workspace.pages.find(p=>p.id===window.AutarPieUI.active)).tile.first):t.background),'Hintergrundfarbe 1'))}${field('Hintergrund · Farbe 2',H.field('tileBackgroundSecond',t.backgroundSurface?.second||'#31465a','Hintergrundfarbe 2'))}${field('Verlaufwinkel · °',input('tileBackgroundAngle',t.backgroundSurface?.angle??135,'type="number" min="0" max="360"'))}</div><label class="check-field"><input type="checkbox" id="tileAdaptiveColor"> Kurven- und Instrumentfarben an Hell/Dunkel anpassen</label></details>`;
      const scale=`<details><summary>Skala</summary><div id="tileChartScale">${field('Verlaufsskala',select('tileScaleMode',[['fixed','Feste Skala'],['auto','Automatisch nach bisherigen Werten']]))}<p class="muted" id="tileScaleHint" hidden>Passt sich den Messwerten im gewählten Zeitraum an, mit etwas Platz über dem Maximum. Spannung, Temperatur und Akkustand passen auch die Untergrenze an. Für die bisherigen Tageswerte den Zeitraum „Heute“ wählen.</p></div><div class="form-grid">${field('Minimum',input('tileMin',this.shortInput(C.fixedRange(t,this.a.getSnapshot()).min),'type="number" step="any"'))}${field('Maximum',input('tileMax',this.shortInput(C.fixedRange(t,this.a.getSnapshot()).max),'type="number" step="any"'))}</div><label class="check-field"><input type="checkbox" id="tileMulticolor"> Mehrfarbiges Rundinstrument</label>${field('Skalenfarben',select('tileScaleSource',[['central','Zentrale Skalenfarben & Übergänge'],['custom','Eigene Farben']]))}<div class="form-grid">${field('Mittlere Farbe',H.field('tileColorMid',t.colorMid,'Mittlere Farbe'))}${field('Endfarbe',H.field('tileColorEnd',t.colorEnd,'Endfarbe'))}</div><label class="check-field"><input type="checkbox" id="tileInvert"> Farbverlauf umkehren</label></details>`;
      const arrangement=`<details><summary>Größe & Ebene</summary><div class="form-grid">${field('Breite',input('tileWidth',p.w,'type="range" min="'+(m.resourceDuration?4:2)+'" max="12" step="0.5"'))}${field('Höhe',input('tileHeight',p.h,'type="range" min="'+(m.resourceDuration?6:2)+'" max="18" step="0.5"'))}</div><div class="row"><button class="quiet" id="tileBack">Nach hinten</button><button class="quiet" id="tileFront">Nach vorne</button><button class="quiet" id="duplicateTile">Duplizieren</button></div><p class="muted">Gilt für die ${this.profile==='wide'?'breite':'schmale'} Ansicht. Andere Kacheln behalten ihre Position.</p></details>`;
      this.a.openModal('Kachel anpassen',`<div class="tile-editor">${fields}${globalThis.AutarPieMetricUI?.fields(t)||''}${period}${appearance}${m.status?'':scale}${arrangement}<p class="form-error" id="tileError" hidden></p><div class="form-actions"><button class="quiet" id="cancelTile">Abbrechen</button><button class="primary" id="saveTile">Speichern</button></div><button class="quiet danger-text remove-tile-separated" id="removeTile">Kachel entfernen</button></div>`);
      globalThis.AutarPieMetricUI?.bind(t);$('cancelTile').onclick=()=>this.a.closeModal();
      const values={tileMetric:t.metric,tileType:t.type,tileUnit:t.unit,tilePeriod:t.period.mode,tileAggregate:m.status?'last':t.period.aggregate,tileTimeUnit:t.period.unit,tileDigits:t.digits,tileColorSource:t.colorSource,tileBackgroundMode:t.backgroundSurface?.mode==='gradient'?'gradient':t.backgroundSurface?'custom':t.background==='auto'?'auto':'custom'};
      for(const [id,value] of Object.entries(values))$(id).value=value;
      $('tileAdaptiveColor').checked=t.adaptiveColor!==false;
      for(const key of ['tileColor','tileBackground','tileBackgroundSecond','tileColorMid','tileColorEnd'])if($(key))H.bind(key,this.a);
      const colorChanged=()=>{const inherited=$('tileColorSource').value==='value';if(inherited)H.set('tileColor',C.metricColor(this.config,t.metric));H.disabled('tileColor',inherited);$('tileAdaptiveColor').disabled=inherited;};
      $('tileColorSource').onchange=colorChanged;colorChanged();
      if($('tileReverseSign')){$('tileReverseSign').checked=t.reverseSign;$('tileReverseSign').onchange=()=>{const min=$('tileMin').value,max=$('tileMax').value;$('tileMin').value=this.shortInput(-Number(max));$('tileMax').value=this.shortInput(-Number(min));};}
      if($('tileMulticolor')){$('tileMulticolor').checked=t.multicolor;$('tileInvert').checked=t.invert;$('tileScaleSource').value=t.scaleSource||'central';}
      const scaleChanged=()=>{if(!$('tileScaleMode'))return;const chart=$('tileType').value==='chart',auto=chart&&$('tileScaleMode').value==='auto';$('tileChartScale').hidden=!chart;$('tileScaleHint').hidden=!auto;$('tileMin').disabled=auto;$('tileMax').disabled=auto;};
      if($('tileScaleMode')){$('tileScaleMode').value=t.scaleMode||'fixed';$('tileScaleMode').onchange=scaleChanged;}scaleChanged();
      const periodChanged=()=>{
        const chart=$('tileType').value==='chart',mode=$('tilePeriod').value;
        $('tilePeriodLabel').textContent=chart?'Kurvenzeitraum':'Zeitraum';$('tileAggregateLabel').textContent=chart?'Große Zahl':'Auswertung';
        const liveOption=$('tilePeriod').querySelector('option[value="live"]');liveOption.hidden=chart||!!m.energy;liveOption.disabled=chart||!!m.energy;
        $('tileLastFields').hidden=mode!=='last';$('tileCustomFields').hidden=mode!=='custom';$('tileResetFields').hidden=mode!=='reset';
        $('tileAggregate').disabled=!!m.energy||!chart&&mode==='live';$('tileLiveHint').hidden=!chart||$('tileAggregate').value!=='live';
        $('tileResetLabel').textContent='Ab '+stamp(t.period.resetAt);
        $('tileSunriseHint').hidden=mode!=='sunrise';
        if(mode==='sunrise'){
          const weather=this.a.getSnapshot().weather||{},window=C.windowFor({...t,period:{...t.period,mode:'sunrise'}},Date.now(),weather);
          $('tileSunriseHint').textContent=window.label==='Seit Sonnenaufgang'?'Ab '+new Date(window.from).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:weather.timezone||undefined})+' Uhr am gewählten Wetterort. '+window.note:window.note+' Es werden ersatzweise die heutigen Daten gezeigt.';
        }
      };
      const valueOptions=value=>{const chart=$('tileType').value==='chart';$('tileAggregate').innerHTML=(m.energy?[['last','Berechnete Energie']]:m.status?[['last','Letzter Wert']]:[...(chart?[['live','Aktuell (Live)']]:[]),...Object.entries(aggregateNames).map(([key,name])=>[key,key==='last'?'Letzter gespeicherter Wert':name])]).map(x=>option(...x)).join('');$('tileAggregate').value=value;};
      valueOptions(t.type==='chart'&&t.valueMode==='live'?'live':t.period.aggregate);
      if(t.type==='chart'&&$('tilePeriod').value==='live'){$('tilePeriod').value='last';$('tileAmount').value=6;$('tileTimeUnit').value='h';}
      $('tilePeriod').onchange=periodChanged;$('tileAggregate').onchange=periodChanged;periodChanged();
      $('tileReset').onclick=()=>{t.period.resetAt=Date.now();periodChanged();};
      $('tileType').onchange=()=>{
        const chart=$('tileType').value==='chart',value=$('tileAggregate').value;
        if($('tileType').value!=='number')$('tileHeight').value=Math.max(Number($('tileHeight').value),6);
        const wasLive=$('tilePeriod').value==='live';
        if(chart&&wasLive)$('tilePeriod').value='last';
        if(!chart&&value==='live')$('tilePeriod').value='live';
        valueOptions(chart&&wasLive?'live':value==='live'?t.period.aggregate:value);periodChanged();scaleChanged();
      };
      let previousUnit=t.unit;
      $('tileUnit').onchange=()=>{if($('tileMin'))for(const id of ['tileMin','tileMax'])$(id).value=this.shortInput(C.convert(C.unconvert(Number($(id).value),previousUnit,t.metric,this.a.getSnapshot()),$('tileUnit').value,t.metric,this.a.getSnapshot()));previousUnit=$('tileUnit').value;$('tileSupplyUnitHint').textContent=this.supplyUnitHint(t,previousUnit);};
      $('tileMetric').onchange=()=>{const changed=C.tile($('tileMetric').value,id);changed.layouts=copy(t.layouts);changed.title=$('tileTitle').value;this.editor(id,changed);};
      $('tileBackgroundMode').onchange=()=>{const mode=$('tileBackgroundMode').value;H.disabled('tileBackground',mode==='auto');H.disabled('tileBackgroundSecond',mode!=='gradient');$('tileBackgroundAngle').disabled=mode!=='gradient';};$('tileBackgroundMode').onchange();
      $('tileBack').onclick=()=>{layer='back';this.a.toast('Wird hinter die anderen Kacheln gelegt.');};
      $('tileFront').onclick=()=>{layer='front';this.a.toast('Wird vor die anderen Kacheln gelegt.');};
      $('duplicateTile').onclick=()=>{if(this.config.tiles.length<64)this.add(t.metric,t);else this.a.toast('Bis zu 64 Kacheln sind möglich.');};
      $('removeTile').onclick=()=>this.confirmRemove(id);
      $('saveTile').onclick=()=>{
        try {
          t.title=$('tileTitle').value.trim();t.unit=$('tileUnit').value;t.type=$('tileType').value;t.reverseSign=!!$('tileReverseSign')?.checked;
          const selectedValue=$('tileAggregate').value;t.valueMode=t.type==='chart'&&selectedValue==='live'?'live':'history';
          t.period={...t.period,mode:$('tilePeriod').value,aggregate:selectedValue==='live'?t.period.aggregate:selectedValue,amount:Number($('tileAmount').value),unit:$('tileTimeUnit').value,from:new Date($('tileFrom').value).getTime(),to:new Date($('tileTo').value).getTime()};
          if(t.type==='chart' && t.period.mode==='live')t.period.mode='last';
          if(t.period.mode==='last' && (!C.finite(t.period.amount)||t.period.amount<1||t.period.amount>10000))throw new Error('Bitte einen Zeitraum zwischen 1 und 10.000 wählen.');
          if(t.period.mode==='custom' && (!C.finite(t.period.from)||!C.finite(t.period.to)||t.period.from>=t.period.to))throw new Error('Bitte einen gültigen Zeitraum wählen.');
          if($('tileMin')){t.scaleMode=$('tileScaleMode').value;if(t.type!=='chart'||t.scaleMode!=='auto'){const min=C.unconvert(Number($('tileMin').value),t.unit,t.metric,this.a.getSnapshot()),max=C.unconvert(Number($('tileMax').value),t.unit,t.metric,this.a.getSnapshot());t.min=t.reverseSign?-max:min;t.max=t.reverseSign?-min:max;if(!C.finite(t.min)||!C.finite(t.max)||t.min>=t.max)throw new Error('Das Skalenmaximum muss größer als das Minimum sein.');}t.scaleSource=$('tileScaleSource').value;t.multicolor=$('tileMulticolor').checked;t.invert=$('tileInvert').checked;t.colorMid=H.read('tileColorMid');t.colorEnd=H.read('tileColorEnd');}
          t.adaptiveColor=$('tileAdaptiveColor').checked;t.colorSource=$('tileColorSource').value;t.color=t.colorSource==='value'?C.metricColor(this.config,t.metric):H.read('tileColor');t.digits=Number($('tileDigits').value);t.fontSize=Number($('tileFont').value);t.opacity=Number($('tileOpacity').value);t.background=$('tileBackgroundMode').value==='auto'?'auto':H.read('tileBackground');
          if($('tileBackgroundMode').value==='auto')delete t.backgroundSurface;else{const angle=Number($('tileBackgroundAngle').value);if(!Number.isFinite(angle)||angle<0||angle>360)throw Error('Der Winkel muss zwischen 0 und 360° liegen.');t.backgroundSurface={mode:$('tileBackgroundMode').value==='gradient'?'gradient':'solid',first:H.read('tileBackground'),second:H.read('tileBackgroundSecond'),angle};}
          Object.assign(t,globalThis.AutarPieMetricUI?.read(t)||{});t.layouts[this.profile]={...t.layouts[this.profile],w:Number($('tileWidth').value),h:Number($('tileHeight').value)};
          t.layouts[this.profile].x=Math.min(t.layouts[this.profile].x,12-t.layouts[this.profile].w);
          this.config.tiles=this.config.tiles.map(old=>old.id===id?t:old);
          if(layer!=='keep'){this.config.tiles=this.config.tiles.filter(old=>old.id!==id);if(layer==='front')this.config.tiles.push(t);else this.config.tiles.unshift(t);}
          if(this.commit()){this.a.closeModal();this.a.toast('Kachel gespeichert.');}
        } catch(error){$('tileError').hidden=false;$('tileError').textContent=error.message;}
      };
    }
    widgetEditor(t){
      const H=window.WattColorInput,p=t.layouts[this.profile],weather=C.CATALOG[t.metric].kind==='weather',charge=t.metric==='rollerCharge',label=charge?'Rollerladung':t.metric==='weather'?'Wetterkachel':weather?C.CATALOG[t.metric].label:'Verbundkachel';
      this.a.openModal(label+' anpassen',`<div class="tile-editor"><p class="muted">${charge?'Aktuelle Rollerladung mit gemessenen Wirkungsgraden und gemeinsam erfassten Energien.':weather?'Wetterkachel für dieses Dashboard.':'Name, Rolle und Verbindungsstand deines Anlagenverbunds.'} Unter „Anordnen“ frei zwischen deine Messkacheln verschieben.</p>${field('Eigene Beschriftung',input('tileTitle',t.title,'maxlength="60"'))}<div class="form-grid">${field('Breite',input('tileWidth',p.w,'type="range" min="4" max="12" step="0.5"'))}${field('Höhe',input('tileHeight',p.h,'type="range" min="4" max="18" step="0.5"'))}${field('Deckkraft der Fläche',input('tileOpacity',t.opacity,'type="range" min="0" max="100"'))}</div><details><summary>Farben & Hintergrund</summary>${field('Wertfarbe',select('tileColorSource',[['value','Dashboard-/Messwertfarbe'],['custom','Eigene Kachelfarbe']]))}${H.field('tileColor',t.color)}${field('Kachelfläche',select('tileBackgroundMode',[['auto','Dashboard-/App-Vorgabe'],['custom','Eine eigene Farbe'],['gradient','Eigener Farbverlauf']]))}${H.field('tileBackground',t.backgroundSurface?.first||(t.background==='auto'?window.AutarPieUI.appearance.tile.first:t.background))}${H.field('tileBackgroundSecond',t.backgroundSurface?.second||'#31465a')}${field('Verlaufwinkel',input('tileBackgroundAngle',t.backgroundSurface?.angle??135,'type="number" min="0" max="360"'))}</details>${weather?window.WattWeatherStyleUI?.fields(t)||'':''}<button id="tileWidgetSettings" class="quiet">${charge?'Ladeweg einrichten':weather?'Wetterort ändern':'Verbund öffnen'}</button><div class="form-actions"><button class="quiet" id="removeTile">Entfernen</button><button class="primary" id="saveTile">Übernehmen</button></div></div>`);
      $('tileColorSource').value=t.colorSource;$('tileBackgroundMode').value=t.backgroundSurface?.mode==='gradient'?'gradient':t.backgroundSurface?'custom':t.background==='auto'?'auto':'custom';for(const id of ['tileColor','tileBackground','tileBackgroundSecond'])H.bind(id,this.a);if(weather)window.WattWeatherStyleUI?.bind(t);
      $('tileWidgetSettings').onclick=()=>{if(charge){window.AutarPieEnergy.openRules();return;}if(!weather){$('lanOpen').click();return;}this.a.closeModal();window.AutarPieApp?.showPage('settings');$('weatherQuery')?.focus();};
      const cancel=document.createElement('button');cancel.className='quiet';cancel.textContent='Abbrechen';cancel.onclick=()=>this.a.closeModal();$('saveTile').before(cancel);$('removeTile').classList.add('remove-tile-separated');
      $('removeTile').onclick=()=>this.confirmRemove(t.id);
      $('saveTile').onclick=()=>{try{const style=weather?window.WattWeatherStyleUI?.read():null;t.title=$('tileTitle').value.trim();t.opacity=Number($('tileOpacity').value);t.colorSource=$('tileColorSource').value;t.color=t.colorSource==='custom'?H.read('tileColor'):C.metricColor(this.config,t.metric);const mode=$('tileBackgroundMode').value,angle=Number($('tileBackgroundAngle').value);if(!Number.isFinite(angle)||angle<0||angle>360){this.a.toast('Bitte einen Winkel von 0 bis 360° wählen.');return;}t.background=mode==='auto'?'auto':H.read('tileBackground');if(mode==='auto')delete t.backgroundSurface;else t.backgroundSurface={mode:mode==='gradient'?'gradient':'solid',first:H.read('tileBackground'),second:H.read('tileBackgroundSecond'),angle};t.layouts[this.profile]={...p,w:Number($('tileWidth').value),h:Number($('tileHeight').value)};t.layouts[this.profile].x=Math.min(p.x,12-t.layouts[this.profile].w);if(style)t.weatherStyle=style;this.config.tiles=this.config.tiles.map(old=>old.id===t.id?t:old);if(this.commit()){this.a.closeModal();this.a.toast(label+' gespeichert.');}}catch(error){this.a.toast(error.message);}};
    }
    shortInput(n){return C.finite(n)?Math.round(n*1e6)/1e6:'';}
    confirmRemove(id){const tile=this.config.tiles.find(t=>t.id===id);if(!tile)return;const label=tile.title||C.CATALOG[tile.metric].label;
      this.a.openModal('Kachel entfernen?',`<p>„${esc(label)}“ aus diesem Dashboard entfernen?</p><div class="form-actions"><button id="cancelRemoveTile" class="quiet">Abbrechen</button><button id="confirmRemoveTile" class="primary">Entfernen</button></div>`);
      $('cancelRemoveTile').onclick=()=>this.editor(id);$('confirmRemoveTile').onclick=()=>{this.config.tiles=this.config.tiles.filter(t=>t.id!==id);if(this.commit())this.a.closeModal();};
    }
    reset() {
      this.a.openModal('Standardübersicht wiederherstellen?',`<p class="muted">Alle Kacheln, Größen, Positionen, Kachelfarben und Blockreihenfolgen werden für Hoch- und Queransicht auf die Standardübersicht zurückgesetzt. Auch die Verlaufshöhe wird zurückgesetzt. Geräte, Rollerprofil und Messdaten bleiben erhalten.</p><div class="form-actions"><button class="quiet" id="keepDashboard">Behalten</button><button class="primary" id="confirmDashboardReset">Wiederherstellen</button></div>`);
      $('keepDashboard').onclick=()=>this.a.closeModal();$('confirmDashboardReset').onclick=()=>{this.config=C.defaults();if(this.commit())this.a.closeModal();};
    }
  }
  window.WattDashboard=WattDashboard;
})();
