(function(){
 'use strict';const app=window.AutarPieApp,A=window.AutarPieCore,$=id=>document.getElementById(id),esc=app.escapeHtml,H=window.WattColorInput;
 const num=(v,d=1)=>typeof v==='number'&&Number.isFinite(v)?v.toLocaleString('de-DE',{maximumFractionDigits:d}):'—';
 const select=(id,rows,value)=>`<select id="${id}">${rows.map(([v,n])=>`<option value="${v}" ${String(v)===String(value)?'selected':''}>${n}</option>`).join('')}</select>`;
 const field=(label,html)=>`<label class="form-field">${label}${html}</label>`;
 class EnergyUI{
  constructor(){this.state={};this.ruleState={};this.sequence=0;this.lastPlanAt=0;this.owner=localStorage.getItem('autarpie-plan-owner');if(!this.owner){this.owner='display-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);localStorage.setItem('autarpie-plan-owner',this.owner);}
   for(const id of ['solar','storage']){const p=document.createElement('article');p.className='card ap-energy-panel';p.dataset.energyPanel=id;$(id).append(p);}
   const model=document.createElement('article');model.id='apChargerPanel';model.className='card';$('model').append(model);const journal=document.createElement('article');journal.className='card';journal.innerHTML='<h2>Lade- & Powerbankjournal</h2><p class="muted">Beobachtete Vorgänge aller gespeicherten 608PD. Messlücken bleiben erkennbar; Energie bezieht sich auf die Akkuseite.</p><button class="secondary" id="apOpenChargerJournal">Journal öffnen</button>';$('model').append(journal);$('apOpenChargerJournal').onclick=()=>this.openJournal();window.addEventListener('autarpie-history-ready',event=>{
    if($('apJournalRows')&&['chargerJournal','resume','refresh'].includes(event.detail?.method))this.renderJournal();
   });
   const phase=document.createElement('article');phase.className='card';phase.id='apPhasePanel';phase.innerHTML='<h2>Ladephasen des Solarreglers</h2><p class="muted">Heute · bestätigte Zustände, Messlücken bleiben grau.</p><div id="apPhaseChart" class="ap-phase-chart"></div><div id="apPhaseLegend" class="ap-phase-legend"></div>';$('history').append(phase);
   window.onChargePlanResult=result=>{this.planError=result.error||'';this.sending=false;};
   this.timer=setInterval(()=>this.poll(),3000);this.poll();
  }
  poll(){try{this.state=app.snapshot.energy||JSON.parse(app.native?.energySnapshot?.()||'{}');}catch(_){this.state={};}app.snapshot.energy=this.state;this.render();this.renderDiscovery();this.plan();if($('history').classList.contains('active'))this.phases();}
  render(){const s=this.state,o=s.output||{},fresh=Date.now()-o.at<45000&&Date.now()>=o.at,c=s.config||{},bms=app.roller?.state,charging=fresh&&o.state===1&&(c.powerPath==='relay'||o.current>.1)&&bms?.fresh&&bms.live?.current>.1;
   for(const panel of document.querySelectorAll('[data-energy-panel]')){const key=JSON.stringify([s,bms?.fresh,charging,Math.floor(Date.now()/10000)]);if(panel.dataset.render===key)continue;panel.dataset.render=key;const assigned=({unassigned:'Nicht zugeordnet',scooter:'E-Scooter',model:'Modellbau',other:'Anderer Verbraucher'})[c.assignment]||'Nicht zugeordnet';panel.innerHTML=`<div class="section-heading"><div><p class="eyebrow">${esc(assigned)}</p><h2>${c.powerPath==='relay'?'Lastausgang · Relais':'Lastausgang'}</h2></div><button class="quiet" data-energy-rules>Einrichten</button></div><div class="ap-energy-values"><div><strong>${fresh?o.state===1?'An':o.state===0?'Aus':'—':'—'}</strong><span>Bestätigter Zustand</span></div><div><strong>${num(fresh?o.current:null,2)} A</strong><span>Ausgangsstrom</span></div><div><strong>${num(fresh&&typeof o.current==='number'&&typeof o.voltage==='number'?o.current*o.voltage:null)} W</strong><span>${c.powerPath==='relay'?'Relaisspule · gemessen':'Ausgangsleistung'}</span></div></div><p class="muted">${s.queued!==undefined?'Schaltwunsch vorgemerkt · '+esc(s.queueReason||'Warte auf den Regler'):s.requested!==undefined?'Schaltauftrag gesendet · Bestätigung wird erwartet.':charging?'Rollerladung durch Lastausgang und BMS bestätigt.':s.goalReached?'Ladeziel erreicht · automatische Wiederaufnahme gesperrt.':s.manualOff?'Manuell aus · Automatik pausiert bis zur erneuten Freigabe.':s.plan?.reason||'Keine automatische Ladung freigegeben.'}</p>${s.outputError?`<p class="form-error">${esc(s.outputError)}</p>`:''}<div class="form-actions"><button class="quiet" data-output="false" ${s.queued===false||s.requested===false||s.queued===undefined&&s.requested===undefined&&fresh&&o.state===0||!app.native?.setLoadOutput?'disabled':''}>Ausschalten</button><button class="secondary" data-output="true" ${s.queued===true||s.requested===true||s.queued===undefined&&s.requested===undefined&&fresh&&o.state===1||!app.native?.setLoadOutput?'disabled':''}>Einschalten</button></div>`;panel.querySelector('[data-energy-rules]').onclick=()=>this.openRules();panel.querySelectorAll('[data-output]').forEach(b=>b.onclick=async()=>{b.disabled=true;const error=await app.native?.setLoadOutput?.(b.dataset.output==='true');app.toast(error||'Schaltauftrag übermittelt. Der bestätigte Zustand folgt vom Regler.');app.poll();});}
   const m=s.charger||{},mc=s.chargerConfig||{},mf=m.at>0&&m.device===mc.mac&&!m.disconnected&&mc.enabled!==false&&Date.now()-m.at<10000&&Date.now()>=m.at,known=mf||!!mc.mac&&m.device===mc.mac&&m.at>0&&m.at<=Date.now(),p=$('apChargerPanel');p.innerHTML=`<div class="section-heading"><div><p class="eyebrow">${mc.role==='house-source'?'EXTERNE BATTERIELADUNG':'LADEGERÄTE'}</p><h2>${esc(mc.name||'608PD')}</h2></div><button class="quiet" id="apChargerSetup">Einrichten</button></div><p class="muted">${known?(mf?'':'Keine aktuellen Laderdaten · Letzter Stand · ')+'<span>'+(({0:'Bereit',1:'Laden',3:'Powerbank / Entladen'})[m.mode]||'Modus unbekannt')+'</span> · '+new Date(m.at).toLocaleString('de-DE')+(m.disconnected?' · Bluetooth getrennt':''):'Keine aktuellen Laderdaten'}</p><div class="ap-energy-values"><div><strong>${num(known?m.voltage:null,2)} V</strong><span>Akkuspannung</span></div><div><strong>${num(known?m.current:null,2)} A</strong><span>Akkustrom</span></div><div><strong>${num(known?m.capacity:null,0)} mAh</strong><span>Gezählte Kapazität</span></div><div><strong>${num(known?m.elapsed/60:null)} min</strong><span>Laufzeit</span></div></div><p class="muted">${known?(m.cells||[]).map((v,i)=>'Zelle '+(i+1)+': '+num(v,3)+' V').join(' · '):''}</p>${s.chargerError?`<p class="form-error">${esc(s.chargerError)}</p>`:''}<div class="form-actions"><button class="quiet" id="apChargerStop" ${!mf||m.mode===0?'disabled':''}>Beenden</button><button class="secondary" id="apChargerStart" ${!mf||m.mode!==0||mc.role!=='model'?'disabled':''}>3S-Ladeprofil starten</button></div><p class="muted">Powerbank-Modus am Gerät starten. Externe Wohnwagenladung wird als eigene Quelle eingeordnet; sie ist bereits in der Shuntbilanz enthalten.</p>` ;this.renderProfiles();
   if(mc.mac&&app.native?.saveCharger){
     const choices=document.createElement('div');choices.className='form-actions';
     const selected=mc.role==='house-source'&&mc.scooterSource?'scooter':mc.role;
     for(const [role,label] of [['model','Modellbauakku laden'],['house-source','Wohnwagenakku laden'],['scooter','Roller → Step-down → Wohnwagenakku']]){
       const button=document.createElement('button');button.className=selected===role?'secondary':'quiet';
       button.textContent=label;button.setAttribute('aria-pressed',String(selected===role));
       button.disabled=selected===role||mf&&m.mode!==0||!!this.rolePending;
       button.onclick=()=>this.switchChargerRole(mc,role);choices.append(button);
     }
     p.querySelector('.section-heading').after(choices);
   }
   $('apChargerSetup').onclick=()=>this.openCharger();$('apChargerStop').onclick=()=>this.chargerCommand('stop');$('apChargerStart').onclick=()=>{app.openModal('Ladeprofil prüfen','<p>Lader: <strong>'+esc(mc.name||'608PD')+'</strong></p><p><strong>3S LiPo · 4,21 V pro Zelle · 0,50 A</strong></p><p>Dieses Profil wurde in der Aufzeichnung beobachtet. Nur starten, wenn es zum angeschlossenen Akku passt. Andere Profile am Lader einstellen und starten.</p><div class="form-actions"><button id="apChargeCancel" class="quiet">Abbrechen</button><button id="apChargeConfirm" class="primary">Dieses Profil starten</button></div>');$('apChargeCancel').onclick=app.closeModal;$('apChargeConfirm').onclick=()=>this.chargerCommand('start',mc.mac);};
   this.renderChargerControls(p,mc,m,mf);
   p.classList.toggle('pd-outdated',!!known&&!mf);
   if(s.watch?.pending||(s.watch?.pd===mc.mac&&mc.mac&&!mf)){
    const alert=document.createElement('p');alert.className='form-error';alert.setAttribute('role','alert');
    alert.textContent=(s.watch.pending?'Stopp unbestätigt':'Ladezustand unbestätigt')+' · Jetzt direkt am 608PD prüfen.';
    p.querySelector('.section-heading').after(alert);
   }
   this.renderLimits(mc,m,mf);
  }
  async editEnergy(input){
   if(!app.native?.saveLoadConfiguration||!this.state.watch)throw Error('Zuerst die Zentrale aktualisieren.');
   const error=await app.native.saveLoadConfiguration(JSON.stringify(input));
   if(error)throw Error(error);
   app.poll();
  }
  renderLimits(c,m,fresh){
   const w=this.state.watch,source=c.role==='house-source'&&c.scooterSource;
   const pv=$('apPvRead');
   if(pv&&!pv.dataset.saving){
    pv.disabled=!w||!app.native?.saveLoadConfiguration;
    pv.checked=this.state.config?.monitor!==false;
    pv.onchange=async()=>{
     pv.disabled=true;pv.dataset.saving='1';
     try{await this.editEnergy({edit:'pv',enabled:pv.checked});app.toast('Abruf gespeichert.');}
     catch(e){pv.checked=!pv.checked;app.toast(e.message);}
     finally{delete pv.dataset.saving;pv.disabled=false;}
    };
   }
   for(const name of ['storage','model']){
    let card=$('watch-'+name);
    if(!card){
     card=document.createElement('article');card.id='watch-'+name;card.className='card charge-watch';
     if(name==='storage')$('rollerPanel').after(card);else $('apChargerPanel').after(card);
    }
    const model=name==='model';
    card.hidden=!w?.limits||(model&&!source);
    if(card.hidden)continue;
    const find=key=>card.querySelector('[data-watch="'+key+'"]');
    const reverse=model||(this.reverseTab??!!w.pd);
    const assigned=this.state.config?.assignment==='scooter';
    const path=app.roller?.state?.profile?.chargePath;
    const stop=reverse||assigned&&!w.direct&&!['step-up','away'].includes(path);
    const keys=reverse?['scooterAlarm','scooterReserve','houseAlarm','houseGoal']:['reserveAlarm','reserve','targetAlarm','target'];
    const alarm=reverse?'reverseAlarm':'forwardAlarm';
    const l=w.limits,key=JSON.stringify([reverse,stop,l,!!source]);
    if(card.dataset.key!==key){
     card.dataset.key=key;
     const check=(id,title)=>`<label class="check-field"><input data-setting="${id}" type="checkbox" ${l[id]?'checked':''}>${title}</label>`;
     const entry=(id,label)=>`<input type="number" inputmode="numeric" min="0" max="100" step="1" required data-setting="${id}" aria-label="${label} in Prozent" value="${Number(l[id])}">`;
     const row=(title,side,i)=>`<span>${title}<small>${i?'Ziel ≥':'Reserve ≤'}</small></span><strong data-watch="${side}"></strong>${entry(keys[i],title+' Alarm')}${stop?entry(keys[i+1],title+' Stopp'):'<span>Manuell</span>'}`;
     card.innerHTML=`<p class="eyebrow">LADEGRENZEN · %</p>
      ${model?'<h2>Roller → Wohnwagen</h2>':`<div class="watch-tabs"><button data-watch="forward" class="${reverse?'quiet':'secondary'}">Wohnwagen → Roller</button><button data-watch="reverse" class="${reverse?'secondary':'quiet'}">Roller → Wohnwagen</button></div>`}
      <div class="watch-grid"><span>Akku</span><span>Aktuell</span><span>Alarm</span><span>Stopp</span>
      ${row(reverse?'Roller':'Wohnwagen',reverse?'scooter':'house',0)}
      ${row(reverse?'Wohnwagen':'Roller',reverse?'house':'scooter',2)}</div>
      ${check(alarm,'Akustischer Alarm')}
      ${reverse?check('reverseStop','608PD automatisch stoppen')+check('reminder','Nach Stopp ans Abstecken erinnern'):''}
      <p data-watch="help" class="muted"></p><button class="secondary" data-watch="save" disabled>Grenzen speichern</button>
      <p data-watch="bmsState" role="status"></p><button class="secondary" data-watch="bms"></button>
      <p data-watch="live"></p><div class="form-actions"><button class="primary" data-watch="action"></button><button class="quiet" data-watch="stop">608PD stoppen</button></div>
      <p class="muted" data-watch="status" role="status"></p><p data-watch="error" class="form-error"></p>`;
     const field=id=>card.querySelector('[data-setting="'+id+'"]');
     const toggle=()=>{
      for(let i=0;i<4;i++)if(field(keys[i]))field(keys[i]).disabled=i%2?reverse&&!field('reverseStop').checked:!field(alarm).checked;
     };
     toggle();
     card.oninput=()=>{toggle();find('save').disabled=false;};
     if(!model)for(const dir of ['forward','reverse'])find(dir).onclick=()=>{
      if(!find('save').disabled){find('error').textContent='Bitte zuerst die geänderten Grenzen speichern.';return;}
      this.reverseTab=dir==='reverse';this.render();
     };
     find('save').onclick=async()=>{
      const values={...l,edit:'limits'};
      for(const input of card.querySelectorAll('[data-setting]')){
       if(!input.checkValidity()||input.value===''){find('error').textContent='Ganze Prozentwerte von 0 bis 100 eingeben.';return;}
       values[input.dataset.setting]=input.type==='checkbox'?input.checked:Number(input.value);
      }
      find('save').disabled=true;
      try{await this.editEnergy(values);find('error').textContent='';app.toast('Ladegrenzen gespeichert.');}
      catch(e){find('save').disabled=false;find('error').textContent=e.message;}
     };
    }
    const current=Date.now()-w.sampledAt>=0&&Date.now()-w.sampledAt<10000;
    for(const id of ['scooter','house'])find(id).textContent=current&&Number.isFinite(w[id])?num(w[id])+' %':'—';
    find('help').textContent=reverse?'Die erste erreichte Grenze gilt. Bei Messausfall fordert die Zentrale einen Stopp an.':stop?'Stopp gilt am zugeordneten Reglerausgang. Beim direkt angeschlossenen Step-Up bitte manuell abstecken.':'Direkter Step-Up · bei Alarm selbst abstecken.';
    find('status').textContent=[w.audible===false?'Ton oder Benachrichtigungen am Hauptgerät deaktiviert.':'',w.pending?'Stopp unbestätigt · Jetzt am 608PD prüfen.':'',w.at?'Letztes Ereignis · '+new Date(w.at).toLocaleTimeString('de-DE')+' · '+w.message:''].filter(Boolean).join(' ');
    const bms=find('bms'),bmsState=find('bmsState'),r=app.roller?.state,h=r?.handover;
    bms.hidden=bmsState.hidden=!reverse||!app.native?.isLanViewer?.();
    if(!bms.hidden){
     const valid=!app.isDemo?.()&&h?.fresh&&typeof h.dischargeEnabled==='boolean'&&Date.now()>=h.at&&Date.now()-h.at<6000;
     const enable=!h?.dischargeEnabled,mac=r?.profile?.mac;
     bmsState.textContent=[valid?(enable?'Roller gesperrt':'Roller freigegeben'):'BMS-Zustand offen',h?.parkStatus,
        h?.parkControl?'':'Bevorzugtes Fahrhandy mit aktiver Bereitschaft erforderlich.'].filter(Boolean).join(' · ');
     bms.textContent=enable?'Roller freigeben':'Roller sperren';
     bms.disabled=!valid||!mac||!h?.parkControl||h.parkBusy||!!w.pd||!!w.pending||!app.native.switchParked;
     bms.onclick=()=>{
      app.openModal(enable?'Gesamten Roller freigeben?':'Roller sperren?',`<p>${esc(r.profile.name)} · ${esc(mac)}</p>
       <p>Nur im Stand bei ausgeschaltetem Roller und geringer Last. Der Lader startet separat.</p>
       <div class="form-actions"><button class="quiet" id="parkCancel">Abbrechen</button><button class="primary" id="parkConfirm">Bestätigen</button></div>`);
      $('parkCancel').onclick=app.closeModal;
      $('parkConfirm').onclick=async()=>{
       $('parkConfirm').disabled=true;
       const recent=app.roller?.state;
       if(mac!==recent?.profile?.mac||h.dischargeEnabled!==recent?.handover?.dischargeEnabled){
        app.closeModal();app.toast('Roller oder Zustand geändert.');return;
       }
       try{const error=await app.native.switchParked(mac,enable,recent.handover.at);
        app.toast(error||'Angenommen · BMS-Bestätigung abwarten.');
       }catch(e){app.toast(e.message);}finally{app.closeModal();app.poll();}
      };
     };
    }
    const action=find('action'),off=find('stop');
    off.hidden=!(reverse&&!model&&source&&fresh&&m.mode===1);
    off.onclick=()=>this.chargerCommand('stop',c.mac);
    if(reverse){
     find('live').textContent=!source?'Unter Ladegeräte den Pfad Roller → Step-down → Wohnwagenakku wählen.':!fresh?'Warte auf 608PD':c.name+' · '+(m.mode===1?num(m.current,2)+' A · '+num(m.voltage,2)+' V':m.mode===0?'Ruhemodus':'Anderer Betrieb');
     action.hidden=model;
     action.textContent=!source?'Ladegeräte öffnen':m.mode===1?'Ladestrom ändern':'LiFe 4S · Ladung einrichten';
     action.disabled=source&&(!fresh||!$('apLife')||$('apLife').disabled||!!w.pending||w.direct||w.output);
     action.onclick=()=>source?$('apLife')?.click():app.showPage('model');
    }else{
     action.hidden=false;action.disabled=!!w.pd||w.output;
     action.textContent=w.direct?'Überwachung beenden':'Direkten Step-Up überwachen';
     find('live').textContent=w.direct?'Alarmüberwachung aktiv · manuell abstecken':w.output?'Reglerausgang wird überwacht':'';
     action.onclick=async()=>{action.disabled=true;try{await this.editEnergy({edit:'direct',enabled:!w.direct});find('error').textContent='';}catch(e){find('error').textContent=e.message;}finally{action.disabled=false;}};
    }
   }
  }
  renderChargerControls(panel,c,m,fresh){
   const known=fresh||!!c.mac&&m.device===c.mac&&m.at>0&&m.at<=Date.now(),pd=m.pd,house=c.role==='house-source',idle=m.mode===0;
   const start=$('apChargerStart'),stop=$('apChargerStop');
   start.hidden=house;
   stop.textContent='Stopp';
   if(!pd?.token){
    if(house&&fresh)stop.parentElement.insertAdjacentHTML('beforebegin','<p class="muted">Für die LiFe-Steuerung auch die Zentrale aktualisieren.</p>');
    return;
   }
   const live=fresh&&m.device===c.mac&&!!app.native?.chargerCommandFor;
   const allowed=live&&!pd.pending&&!this.pdSending&&!this.rolePending;
   const changing=m.mode===1&&m.chemistry===3&&!!pd.mv;
   const voltageOk=m.voltage>=10&&m.voltage<=14.6&&m.inputVoltage>=5&&m.inputVoltage<=30&&[0,4].includes(m.cells?.length);
   const disabled=ok=>ok?'':'disabled';
   const details=document.createElement('div');details.className='ap-pd';
   const goal=pd.ma&&fresh?'Letzter Auftrag · '+num(pd.ma/1000,1)+' A · '+num(pd.mv/1000,3)+' V/Zelle':'';
   details.innerHTML=`
    <div class="ap-energy-values"><div><strong>${num(known?m.inputVoltage:null,2)} V</strong><span>Eingang</span></div>
     <div><strong>${num(known?m.inputWatts:null,0)} W</strong><span>Eingangsleistung</span></div>
     <div><strong>${num(known&&Number.isFinite(m.voltage)&&Number.isFinite(m.current)?m.voltage*m.current:null,1)} W</strong><span>Akkuseite · berechnet</span></div></div>
    ${goal?`<p>${goal}</p>`:''}
    ${fresh&&pd.message?`<p class="muted" role="status">${esc(pd.message)}</p>`:''}
    ${house?`<button class="primary" id="apLife" ${disabled(allowed&&voltageOk&&(idle||changing))}>${idle?'LiFe 4S · Ladung einrichten':'Ladestrom ändern'}</button>
    ${fresh&&!voltageOk?'<p class="muted">Eingang, Akkuanschluss und Zellenzahl prüfen.</p>':''}
    ${fresh&&m.mode===1&&!changing?'<p class="muted">Stromänderung nur in einer von hier gestarteten LiFe-Ladung. Stopp bleibt verfügbar.</p>':''}`:''}`;
   stop.parentElement.before(details);
   const tools=document.createElement('div');tools.className='form-actions';
   tools.innerHTML=`<button class="quiet" id="apPdProfiles" ${disabled(allowed)}>Profile am Lader</button>
    <button class="quiet" id="apPdSound" ${disabled(allowed&&idle&&typeof pd.tone==='boolean')}>${fresh&&typeof pd.tone==='boolean'?(pd.tone?'Ton ausschalten':'Ton einschalten'):'Ton · —'}</button>`;
   stop.parentElement.after(tools);
   if(house)$('apLife').onclick=()=>this.lifeDialog(c,m,idle?'begin':'change');
   if(pd.pending)start.disabled=true;
   $('apPdProfiles').onclick=()=>this.pdProfiles(c,m);
   $('apPdSound').onclick=()=>this.sendPd(c,m,pd.tone?'toneOff':'toneOn');
  }
  async sendPd(c,m,op,mv=0,ma=0){
   if(this.pdSending)return;
   const latest=this.state.charger,mac=c.mac;
   const wait=message=>{
    if($('apPdNotice'))$('apPdNotice').textContent=message;
    else app.toast(message);
    app.poll();
   };
   if(mac!==this.state.chargerConfig?.mac||latest?.device&&mac!==latest.device){
    app.closeModal();app.toast('Anderer Lader gewählt. Eingaben verworfen.');return;
   }
   if(this.state.chargerConfig?.enabled===false||!latest?.pd?.token||latest.disconnected||!Number.isFinite(latest.at)||Date.now()<latest.at||
      Date.now()-latest.at>=10000||!app.native?.chargerCommandFor){
    wait('Keine frische Messung. Gerätezeit und Verbindung prüfen, danach erneut bestätigen.');return;
   }
   if(latest.pd.pending){wait('Der Lader bestätigt noch den vorigen Auftrag.');return;}
   if(latest.pd.token!==m.pd.token){
    if(['begin','change'].includes(op)&&latest.mode===m.mode&&c.role===this.state.chargerConfig.role&&
       !!c.scooterSource===!!this.state.chargerConfig.scooterSource&&(!latest.mode||latest.pd.mv===mv)&&$('apPdConfirm')){
     this.lifeDialog(this.state.chargerConfig,latest,op);
     $('apPdMv').value=String(mv);$('apPdMa').value=String(ma);$('apPdMa').onchange();
     wait('Verbindung oder Zustand geändert. Neue Messwerte prüfen und erneut bestätigen.');
    }else{app.closeModal();app.toast('Zustand geändert. Auftrag verworfen, bitte neu auswählen.');}
    return;
   }
   this.pdSending=true;
   try{
    const error=await app.native.chargerCommandFor(mac,['pd',op,m.pd.token,latest.at,mv,ma].join(':'));
    if(!error)app.closeModal();
    app.toast(error||'Auftrag übergeben · Rückmeldung des 608PD abwarten.');
   }catch(e){app.toast(e.message);}
   finally{this.pdSending=false;app.poll();}
  }
  slotLabel(s){
   if(!s||s.kind!==1||!s.cells)return 'Nicht definiert';
   return [({1:'LiPo',3:'LiFe'})[s.chemistry]||'Typ '+s.chemistry,s.cells+'S',num(s.mv/1000,3)+' V',num(s.ma/1000,2)+' A'].join(' · ');
  }
  pdProfiles(c,m){
   const slots=m.pd.slots||[],edit=c.role==='house-source'&&m.mode===0&&slots.length===5;
   app.openModal('Profile am 608PD',`<p>${esc(c.name)} · ${esc(c.mac)}</p>
    ${slots.length?slots.map((s,i)=>`<p><strong>${i+1}</strong> · ${esc(this.slotLabel(s))}</p>`).join(''):'<p>Speicherplätze noch unbekannt.</p>'}
    <p class="muted">Für LiFe 4S ist Platz 5 im Ruhemodus am Ladeweg zum Wohnwagen beschreibbar. Speichern startet keine Ladung.</p>
    <div class="form-actions"><button class="quiet" id="apPdRead">Neu auslesen</button>
    ${edit?'<button class="secondary" id="apPdEdit">Profil 5 bearbeiten</button>':''}</div>`);
   $('apPdRead').onclick=()=>this.sendPd(c,m,'read');
   if(edit)$('apPdEdit').onclick=()=>this.lifeDialog(c,m,'save5');
  }
  lifeDialog(c,m,op){
   const save=op==='save5',change=op==='change',s=m.pd.slots?.[4];
   const valid=save&&s?.kind===1&&s.chemistry===3&&s.cells===4;
   const mv=change?m.pd.mv:valid&&s.mv===3500?3500:3550;
   const ma=change?m.pd.ma:valid&&s.ma>=500&&s.ma<=10000&&s.ma%100===0?s.ma:500;
   const currents=Array.from({length:96},(_,i)=>[500+i*100,num((5+i)/10,1)+' A']);
   const voltage=select('apPdMv',[[3500,'3,50 V · 14,0 V gesamt'],[3550,'3,55 V · 14,2 V gesamt']],mv);
   app.openModal(save?'LiFe auf Platz 5 speichern':change?'Ladestrom ändern':'Wohnwagenakku laden',`
    <p><strong>${esc(c.name||'608PD')} · ${esc(c.mac)}</strong></p>
    <p>${c.scooterSource?'Roller → Step-down → ':''}608PD → ${esc(c.batteryLabel||'Wohnwagenakku')}</p>
    <p><strong>LiFePO₄ · 4S</strong> · Akku ${num(m.voltage,2)} V</p>
    ${save?`<p>Überschreibt Platz 5 · ${esc(this.slotLabel(s))}. Keine Ladung.</p>`:''}
    ${field('Ladeschlussspannung je Zelle',voltage)}
    ${field('Ladestrom am Akku',select('apPdMa',currents,ma))}
    <p class="muted" id="apPdRange" role="status" hidden>4 A und 10 A wurden am Testgerät zurückgemeldet. Kein Dauerlasttest. Prüfe, ob Ladeweg und Akku für den gewählten Strom ausgelegt sind.</p>
    <p class="muted">${change?'Der Lader erhält den neuen Strom im laufenden Vorgang.':save?'Die übrigen vier Plätze bleiben erhalten.':'Akkutyp und Zellenzahl am angeschlossenen Akku prüfen. Der Lader meldet den tatsächlichen Strom separat.'}</p>
    <p role="status" id="apPdNotice"></p><div class="form-actions"><button class="quiet" id="apPdCancel">Abbrechen</button>
    <button class="primary" id="apPdConfirm">${save?'Platz 5 überschreiben':change?'Strom übernehmen':'LiFe 4S starten'}</button></div>`);
   $('apPdMv').disabled=change;
   const current=$('apPdMa'),confirm=$('apPdConfirm'),label=confirm.textContent;
   current.onchange=()=>{
    $('apPdRange').hidden=Number(current.value)<=4000;
    confirm.textContent=label+' · '+num(Number(current.value)/1000,1)+' A';
   };
   current.onchange();
   $('apPdCancel').onclick=app.closeModal;
   $('apPdConfirm').onclick=()=>this.sendPd(c,m,op,Number($('apPdMv').value),Number($('apPdMa').value));
  }
  async switchChargerRole(profile,role){
   if(this.rolePending)return;
   this.rolePending=true;this.render();
   try{
    const error=await app.native.saveCharger(JSON.stringify({mac:profile.mac,name:profile.name,enabled:profile.enabled,role:role==='scooter'?'house-source':role,scooterSource:role==='scooter'}));
    if(error)throw new Error(error);
    app.poll();app.toast('Energiepfad gespeichert.');
   }catch(error){app.toast(error.message);}
   finally{this.rolePending=false;this.poll();}
  }
  async chargerCommand(action,mac=this.state.chargerConfig?.mac){if(mac!==this.state.chargerConfig?.mac){app.closeModal();app.toast('Lader gewechselt. Auftrag verworfen.');return;}const error=await (app.native?.chargerCommandFor?app.native.chargerCommandFor(mac,action):app.native?.chargerCommand?.(action));app.toast(error||'Auftrag gesendet · Betriebszustand wird am Lader geprüft.');if(!error)app.closeModal();}
  openRules(){const c=this.state.config||{},r=A.chargeSettings(c.rules),n=(id,label,min,max,step=1)=>field(label,`<input id="apRule-${id}" type="number" min="${min}" max="${max}" step="${step}" value="${r[id]}">`);
   app.openModal('Lastausgang & Überschuss',`${field('Regler für Steuerung und Roller-Ladeweg',select('apOutputRegulator',[['','Erster eingerichteter Regler'],...(app.snapshot.devices||[]).filter(d=>d.kind==='solar').map(d=>[d.mac,esc(d.name||d.mac)])],c.regulator||''))}${field('Lastausgang zuordnen',select('apAssignment',[['unassigned','Nicht zugeordnet'],['scooter','E-Scooter'],['model','Modellbau'],['other','Anderer Verbraucher']],c.assignment||'unassigned'))}${field('Strompfad · erst nach Umbau umstellen',select('apPowerPath',[['direct','Bisheriger Betrieb · Ladestrom durch Lastausgang'],['relay','Relaisbetrieb · Lastausgang schaltet nur die Spule']],c.powerPath||'direct'))}<label class="check-field"><input type="checkbox" id="apOutputMonitor" ${c.monitor!==false?'checked':''}>PV-Spannung und Lastausgang aktiv auslesen</label><label class="check-field"><input type="checkbox" id="apExclusiveScooter" ${c.exclusiveScooter?'checked':''}>Dieser Ladeweg versorgt ausschließlich die Rollerladung</label><p class="muted">Die ausschließliche Zuordnung ermöglicht auch das Lernen aus überwachten Aus-Zeiten, während der Roller unterwegs ist. Im bisherigen Betrieb ermöglicht sie den gemessenen Wirkungsgrad. Im Relaisbetrieb misst der Ausgang nur die Spule: BMS-Ladeenergie bleibt gemessen, der Wohnwagenanteil wird mit dem Referenzwirkungsgrad geschätzt. Ein höherer Ladestrom kann die Verluste verändern.</p><h3>Automatische Rollerladung</h3><label class="check-field"><input type="checkbox" id="apRuleEnabled" ${r.enabled?'checked':''}>Automatik ausdrücklich freigeben</label>${field('Überschuss bewerten',select('apRuleMode',[['both','Aktuelle Leistung und Tagesprognose'],['live','Nur aktuelle Überschussleistung'],['forecast','Nur Tagesprognose']],r.mode))}<div class="form-grid">${n('target','Roller-Ladeziel · %',1,100)}${n('reserve','Wohnwagen-Mindestreserve · %',0,100)}${n('houseTarget','Wohnwagen-Tagesziel · %',0,100)}${n('forecastReserveWh','Zusätzliche Prognosereserve · Wh',0,100000)}${n('startW','Startschwelle · W Überschuss',0,10000)}${n('stopW','Stoppschwelle · W Überschuss',0,10000)}${n('delaySeconds','Startverzögerung · Sekunden',0,3600)}${n('powerW','Erwarteter Wohnwagenbedarf der Rollerladung · W',1,5000)}${n('efficiency','Referenzwirkungsgrad des Ladewegs · 0–1',.1,1,.01)}</div><button class="quiet" id="apReferenceEfficiency">Gemessenen Wirkungsgrad dieser Ladung übernehmen</button><p class="muted" id="apReferenceNote"></p><p class="muted">Bei Zuordnung zum E-Scooter übernimmt das Rollerprofil den gewählten Strompfad ohne Wechselrichter-Grundbedarf. Die Umstellung erfolgt erst beim Speichern dieser Auswahl. Wirkungsgrad und angenommene Leistung stammen aus diesen Angaben.</p><p class="muted">Überschuss = Solarleistung abzüglich laufendem Wohnwagenbedarf. Die Prognose reserviert zusätzlich Energie bis zum Wohnwagen-Tagesziel. BMS-Empfang erkennt den Roller; tatsächliche Ladung wird erst mit Strom am Ausgang und am BMS bestätigt.</p><p class="muted">Die Berechnung läuft auf dem aktiven Anzeigehandy bzw. im eigenständigen Betrieb. Die Freigabe gilt höchstens eine Minute. Ohne rechtzeitige Erneuerung beendet die Zentrale eine automatische Ladung. Nach Ladeziel oder manuellem Aus startet sie erst nach erneuter Freigabe hier.</p><p class="form-error" id="apRuleError"></p><div class="form-actions"><button class="quiet" id="apRuleCancel">Abbrechen</button><button class="primary" id="apRuleSave">Speichern & freigeben</button></div>`);
   let reference,canUse;const currentSession=app.roller?.state?.session,referenceArgs=currentSession?.started?[currentSession.started,currentSession.active?Math.max(currentSession.started+1,Math.floor(Date.now()/30000)*30000):currentSession.ended]:null;
   const updateReference=()=>{reference=app.snapshot.rollerPairedSummary;if(referenceArgs&&app.read)try{reference=JSON.parse(app.read('rollerEnergy',referenceArgs,'load-reference-efficiency'));}catch(_){}
    canUse=typeof reference?.measuredEfficiency==='number'&&reference.measuredEfficiency>0&&reference.measuredEfficiency<=100&&reference.pairedMillis>=60000&&!reference.pending&&!reference.stale;
    if(!$('apReferenceEfficiency'))return;$('apReferenceEfficiency').disabled=!canUse;$('apReferenceNote').textContent=canUse?'Mindestens eine Minute unabhängig gemessene gemeinsame Abschnitte verfügbar.':reference?.pending?'Gemeinsam gemessene Abschnitte werden geladen …':'Noch kein ausreichend langer, gemeinsam gemessener Wirkungsgrad verfügbar. Der hinterlegte Wert bleibt eine Annahme.';
   };updateReference();
   const onReference=()=>{if(!$('apReferenceEfficiency')){window.removeEventListener('autarpie-history-ready',onReference);return;}updateReference();};window.addEventListener('autarpie-history-ready',onReference);
   $('apReferenceEfficiency').onclick=()=>{if(!canUse)return;$('apRule-efficiency').value=(reference.measuredEfficiency/100).toFixed(4);$('apRule-efficiency').step='any';$('apReferenceNote').textContent='Referenz aus gemeinsam gemessenen Wh übernommen. Mit Speichern bestätigen.';};
   $('apRuleCancel').onclick=app.closeModal;$('apRuleSave').onclick=async()=>{try{const rules={...r,enabled:$('apRuleEnabled').checked,mode:$('apRuleMode').value};for(const id of ['target','reserve','houseTarget','forecastReserveWh','startW','stopW','delaySeconds','powerW','efficiency']){const input=$('apRule-'+id);if(!input.value.trim()||!input.checkValidity())throw Error('Bitte alle Ladegrenzen innerhalb der angegebenen Bereiche eingeben.');rules[id]=Number(input.value);}if(rules.stopW>=rules.startW)throw Error('Die Stoppschwelle muss unter der Startschwelle liegen.');if(rules.enabled&&$('apAssignment').value!=='scooter')throw Error('Für die Rollerautomatik den Ausgang dem E-Scooter zuordnen.');const config={powerPath:$('apPowerPath').value,regulator:$('apOutputRegulator').value,assignment:$('apAssignment').value,monitor:$('apOutputMonitor').checked,exclusiveScooter:$('apExclusiveScooter').checked,rules};if(rules.enabled&&!config.monitor)throw Error('Die automatische Ladung benötigt die aktive Messung des Lastausgangs.');const error=await app.native?.saveLoadConfiguration?.(JSON.stringify(config));if(error)throw Error(error);this.state.config=config;this.ruleState={};this.lastPlanAt=0;app.closeModal();app.poll();}catch(e){$('apRuleError').textContent=e.message;}};
  }
  profiles(){return this.state.chargerProfiles||[this.state.chargerConfig||{}].filter(p=>p.mac);}
  renderProfiles(){const profiles=this.profiles();if(profiles.length<2)return;const host=document.createElement('div');host.className='ap-charger-profiles';host.setAttribute('aria-label','Gespeicherte Ladegeräte');for(const profile of profiles){const button=document.createElement('button'),sample=profile.sample||{},fresh=!sample.disconnected&&profile.enabled!==false&&sample.at>0&&Date.now()>=sample.at&&Date.now()-sample.at<10000;button.className=profile.mac===this.state.chargerConfig?.mac?'secondary':'quiet';button.textContent=(profile.name||'608PD')+' · '+(fresh?({0:'Bereit',1:'Laden',3:'Powerbank / Entladen'})[sample.mode]:'Keine aktuellen Daten');button.dataset.charger=profile.mac;button.setAttribute('aria-pressed',String(profile.mac===this.state.chargerConfig?.mac));button.onclick=async()=>{const error=await app.native?.selectCharger?.(profile.mac);if(error){app.toast(error);return;}this.state.chargerConfig=profile;this.state.charger=sample;this.state.chargerError=profile.error||'';this.render();app.poll();};host.append(button);}$('apChargerPanel').querySelector('.section-heading').after(host);}
  openCharger(mac=null){const profiles=this.profiles(),c=mac===''?{}:profiles.find(p=>p.mac===(mac||this.state.chargerConfig?.mac))||this.state.chargerConfig||{};
   app.openModal('608PD einrichten',`<div class="ap-charger-profiles">${profiles.map(p=>`<button class="quiet" data-charger-edit="${esc(p.mac)}">${esc(p.name||'608PD')} · ${esc(p.mac)}</button>`).join('')}<button class="secondary" id="apChargerNew" ${profiles.length>=3?'disabled':''}>Weiteren 608PD hinzufügen (${profiles.length}/3)</button></div>${field('Name',`<input id="apChargerName" maxlength="60" value="${esc(c.name||'608PD')}">`)}<button class="secondary" id="apFindChargers">608PD in Reichweite suchen</button><p class="muted" id="apDiscoveryStatus"></p><div class="ap-charger-found" id="apDiscoveryResults"></div>${field('Bluetooth-Adresse',`<input id="apChargerMac" value="${esc(c.mac||'')}" placeholder="AA:BB:CC:DD:EE:FF">`)}${field('Energiepfad',select('apChargerRole',[['model','Modellbauakku laden / als Powerbank nutzen'],['house-source','Powerbank → 608PD → Wohnwagenakku'],['scooter','Roller → Step-down → 608PD → Wohnwagenakku'],['other','Andere Anwendung']],c.scooterSource?'scooter':c.role||'model'))}${field('Akkubezeichnung im Journal (optional)',`<input id="apBatteryLabel" maxlength="60" value="${esc(c.batteryLabel||'')}">`)}<p class="muted" id="apPairStatus"></p><button class="primary" id="apChargerPair">${c.hasAuth?'Gespeicherte Verbindung verwenden':'Neue Verbindung am Lader bestätigen'}</button><label class="check-field"><input type="checkbox" id="apChargerEnabled" ${c.enabled?'checked':''}>Bluetooth-Verbindung aktivieren</label><details><summary>Vorhandene eigene Aufzeichnung übernehmen</summary><p class="muted">Falls nötig, zuerst dieses Profil speichern und eine Aufzeichnung genau dieses Laders auswählen. Bereits eingerichtete Geräte benötigen keine neue Aufzeichnung.</p><button class="quiet" id="apChargerImport">Eigene Bluetooth-Aufzeichnung übernehmen</button></details><p class="form-error" id="apChargerError"></p><div class="form-actions"><button class="quiet" id="apChargerCancel">Schließen</button><button class="primary" id="apChargerSave">Speichern</button></div>${c.mac?'<button class="textbutton" id="apChargerRemove">Dieses Profil entfernen</button>':''}`);
   const value=()=>({name:$('apChargerName').value,mac:$('apChargerMac').value.trim().toUpperCase(),role:$('apChargerRole').value==='scooter'?'house-source':$('apChargerRole').value,scooterSource:$('apChargerRole').value==='scooter',batteryLabel:$('apBatteryLabel').value.trim(),enabled:$('apChargerEnabled').checked});
   document.querySelectorAll('[data-charger-edit]').forEach(b=>b.onclick=()=>this.openCharger(b.dataset.chargerEdit));$('apChargerNew').onclick=()=>this.openCharger('');$('apChargerCancel').onclick=app.closeModal;
   $('apFindChargers').onclick=async()=>{const error=await app.native?.searchChargers?.();$('apChargerError').textContent=error||'';if(!error)$('apDiscoveryStatus').textContent='Suche am erfassenden Handy gestartet …';app.poll();};
   $('apChargerPair').onclick=async()=>{const profile=value();$('apChargerPair').disabled=true;const error=await app.native?.pairCharger?.(JSON.stringify(profile));if(error){$('apChargerPair').disabled=false;$('apChargerError').textContent=error;return;}this.pairMac=profile.mac;$('apPairStatus').textContent='Verbindung wird vorbereitet. Falls der Lader wartet, dort eine Taste zur Bestätigung drücken. Die neue Einrichtung am 608PD anschließend mit aktuellen Messwerten prüfen.';app.poll();};
   $('apChargerSave').onclick=async()=>{const error=await app.native?.saveCharger?.(JSON.stringify(value()));if(error){$('apChargerError').textContent=error;return;}app.closeModal();app.poll();};
   $('apChargerImport').onclick=async()=>{const profile=value(),error=await app.native?.saveCharger?.(JSON.stringify({...profile,enabled:false}));if(error){$('apChargerError').textContent=error;return;}if(app.native?.chooseChargerCaptureFor)app.native.chooseChargerCaptureFor(profile.mac);else app.native?.chooseChargerCapture?.();app.closeModal();};
   if($('apChargerRemove'))$('apChargerRemove').onclick=()=>{app.openModal('Laderprofil entfernen',`<p>${esc(c.name||'608PD')} entfernen? Seine aufgezeichneten Vorgänge bleiben im Journal erhalten.</p><div class="form-actions"><button class="quiet" id="apRemoveCancel">Abbrechen</button><button class="primary" id="apRemoveConfirm">Profil entfernen</button></div>`);$('apRemoveCancel').onclick=()=>this.openCharger(c.mac);$('apRemoveConfirm').onclick=async()=>{const error=await app.native?.removeCharger?.(c.mac);if(error){app.toast(error);return;}app.closeModal();app.poll();};};this.renderDiscovery();
  }
  renderDiscovery(){if(!$('apDiscoveryResults'))return;const discovery=this.state.chargerDiscovery||{};$('apDiscoveryStatus').textContent=discovery.message||'Suche findet Geräte in Reichweite der Zentrale bzw. des direkt erfassenden Handys.';$('apFindChargers').disabled=!!discovery.active;const host=$('apDiscoveryResults');host.replaceChildren();for(const device of discovery.devices||[]){const button=document.createElement('button');button.className='quiet';button.textContent=(device.name||'608PD')+' · '+device.mac;button.onclick=()=>{if(this.profiles().some(p=>p.mac===device.mac)){this.openCharger(device.mac);return;}$('apChargerMac').value=device.mac;$('apChargerName').value=device.name||'608PD';$('apPairStatus').textContent='Gerät ausgewählt. Mit Neue Verbindung am Lader bestätigen fortfahren.';};host.append(button);}const mac=$('apChargerMac').value.trim().toUpperCase(),profile=this.profiles().find(p=>p.mac===mac),sample=profile?.sample||{},fresh=sample.at>0&&Date.now()>=sample.at&&Date.now()-sample.at<10000;
   if(profile){$('apPairStatus').textContent=profile.error|| (fresh?'Aktuelle Laderdaten empfangen · '+({0:'Bereit',1:'Laden',3:'Powerbank / Entladen'})[sample.mode]:profile.pairingPending?'Neue Verbindung jetzt mit einer Taste am 608PD bestätigen.':profile.hasAuth?'Private Verbindung: vorhanden. Aktuelle Messwerte bestätigen den Empfang.':'Private Verbindung noch nicht bestätigt.');if(fresh&&this.pairMac===mac){this.pairMac='';app.toast((profile.name||'608PD')+' verbunden · aktuelle Messwerte empfangen.');this.openCharger(mac);return;}document.querySelectorAll('#apChargerName,#apChargerMac,#apChargerRole,#apChargerEnabled,#apChargerSave').forEach(el=>el.disabled=!!profile.pairingPending);$('apChargerPair').disabled=!!profile.pairingPending;}
  }
  openJournal(){const profiles=this.profiles();this.journalDays=30;this.journalMac='';app.openModal('608PD · Lade- & Powerbankjournal',`<p class="muted">Ab Beginn der Aufzeichnung in 3.0.8. Energie nur für beobachtete Messabschnitte auf der 608PD-Akkuseite; bereits in der Shuntbilanz enthaltene Energie wird nicht erneut addiert.</p><div class="ap-journal-toolbar">${select('apJournalDevice',[['','Alle Lader'],...profiles.map(p=>[esc(p.mac),esc(p.name||'608PD')])],this.journalMac)}${select('apJournalDays',[[0,'Heute'],[7,'7 Tage'],[30,'30 Tage'],[90,'90 Tage']],30)}<button class="quiet" id="apJournalRefresh">Aktualisieren</button></div><p class="muted" id="apJournalStatus"></p><div id="apJournalRows" class="ap-journal-list"></div><button class="secondary" id="apJournalExport" disabled>Journal als JSON exportieren</button>`);for(const id of ['apJournalDevice','apJournalDays'])$(id).onchange=()=>{this.journalMac=$('apJournalDevice').value;this.journalDays=Number($('apJournalDays').value);this.journalEnd=0;this.renderJournal();};$('apJournalRefresh').onclick=()=>{this.journalEnd=Date.now();this.renderJournal();};$('apJournalExport').onclick=()=>{const error=app.native?.exportChargerJournal?.(JSON.stringify(this.journalData));if(error)app.toast(error);};document.addEventListener('watt-modal-close',()=>app.readFocus?.('dashboard'),{once:true});
   app.readFocus?.('detail','608pd-journal');this.journalEnd=0;this.renderJournal();}
  renderJournal(){const rows=$('apJournalRows'),status=$('apJournalStatus'),exportButton=$('apJournalExport');
   if(!rows)return;
   const now=Date.now(),today=new Date(now).setHours(0,0,0,0);
   this.journalEnd=this.journalEnd||Math.max(today+1,Math.floor(now/60000)*60000);const end=this.journalEnd,from=this.journalDays?end-this.journalDays*86400000:today;
   let data;
   try{
    const scope=JSON.stringify(['detail','608pd-journal',this.journalDays]);
    data=JSON.parse(app.read('chargerJournal',[from,end,this.journalMac],scope));
    if(!data||typeof data!=='object')throw new Error();
   }catch(_){data={error:'Laderjournal konnte nicht geladen werden.'};}
   this.journalData=data;
   const sessions=Array.isArray(data.sessions)?data.sessions:null;
   exportButton.disabled=!sessions||!!data.pending||!!data.error||!app.native?.exportChargerJournal;
   rows.replaceChildren();
   if(data.error){status.textContent=data.error;return;}
   if(!sessions){
    status.textContent=data.progress||(data.pending?'Gespeicherte Laderdaten werden abgeglichen …':'Laderjournal ist auf diesem Gerät nicht verfügbar.');
    return;
   }
   let message=sessions.length+' beobachtete Vorgänge · '+(data.sampleCount||0)+' gespeicherte Messpunkte';if(data.dataAt||data.at)message+=' · Stand '+new Date(data.dataAt||data.at).toLocaleString('de-DE');if(data.stale||data.analysis?.stale)message+=' · gespeicherter Stand';if(data.refreshError)message+=' · '+data.refreshError;else if(data.pending)message+=' · '+(data.progress||'Aktualisierung läuft …');if(data.truncated)message+=' · Ausgabe begrenzt; Zeitraum verkleinern';$('apJournalStatus').textContent=message;if(!sessions.length){rows.innerHTML='<p class="muted">Für diesen Zeitraum sind keine Ladevorgänge aufgezeichnet. Frühere, nicht gespeicherte Vorgänge lassen sich nicht nachträglich rekonstruieren.</p>';}
   if(data.observedEnergy){
    const summary=document.createElement('p');summary.className='muted';
    summary.textContent='Beobachtete Energie · Modellbauakku '+num(data.observedEnergy.model?.wh,2)+' Wh · externe Wohnwagenladung '+num(data.observedEnergy['house-source']?.wh,2)+' Wh. Die Shuntbilanz enthält diese Nutzung bereits.';
    rows.prepend(summary);
   }
   const time=at=>new Date(at).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'});for(const session of sessions.slice(0,60)){const entry=document.createElement('article');entry.className='ap-journal-entry';const state=({complete:'Beobachteter Vorgang beendet',incomplete:'Unvollständig beobachtet',active:'Aktuell aktiv',unknown:'Ende unbekannt'})[session.state]||'Unbekannt';const destination=session.mode===3?'USB-Ausgang':session.role==='house-source'?'Wohnwagenakku':session.role==='model'?'Modellbauakku':'Ladeziel unbekannt';entry.innerHTML=`<h3>${esc(session.name||'608PD')} · ${session.mode===3?'Powerbank / Entladen':'Laden'}</h3><p>Ziel laut damaligem Laderprofil · ${esc(destination)}${session.scooterSource&&session.mode===1?' · Roller → Step-down → 608PD':''}${session.batteryLabel?' · '+esc(session.batteryLabel):''}</p><p>${esc(time(session.startAt))} – ${session.endAt?esc(time(session.endAt)):'letzter Messwert '+esc(time(session.lastAt))}</p><p><strong>${session.observedMillis>0?num(session.batteryWh,2)+' Wh':'— Wh'}</strong> · Akkuseite · ${num(session.observedMillis/60000,1)} min durch Messabschnitte belegt</p><p class="muted">${esc(state)}${!session.startObserved?' · Beginn nicht vollständig beobachtet':''}${session.endAt&&!session.endObserved?' · Ende nicht beobachtet':''}${session.hasGap?' · Messlücke':''}${session.reason?' · '+esc(session.reason):''}</p><p class="muted">Gerätezähler: ${num(session.counterMah,0)} mAh · ${num(session.deviceElapsed/60,1)} min · ${num(session.voltage,2)} V</p>`;rows.append(entry);}if(sessions.length>60){const note=document.createElement('p');note.className='muted';note.textContent='Die ersten 60 Vorgänge werden angezeigt. Der Export enthält alle Vorgänge dieses Ergebnisses.';rows.append(note);}if((data.commands||[]).length){const details=document.createElement('details');details.innerHTML='<summary>App-Aufträge und Bestätigungen</summary>'+data.commands.map(c=>'<p>'+esc(time(c.at))+' · '+esc(c.device)+' · '+(c.action==='start'?'Ladestart':c.action==='change'?'Stromänderung':'Beenden')+(c.ma?' · '+num(c.ma/1000,1)+' A':'')+' angefordert · '+(c.reason?esc(c.reason)+' · ':'')+(c.confirmed?'durch Messwert bestätigt':'keine passende Bestätigung aufgezeichnet')+'</p>').join('');rows.append(details);}
  }
  plan(){if(!window.wattDisplayActive||document.hidden||this.sending||Date.now()-this.lastPlanAt<20000||!app.native?.issueChargePlan)return;const s=this.state,c=s.config||{},r=A.chargeSettings(c.rules);if(!r.enabled)return;
   const now=Date.now(),sh=app.reading('shunt'),pv=app.reading('solar'),bms=app.roller?.state,o=s.output||{},charging=o.state===1&&(c.powerPath==='relay'?bms?.fresh&&bms.live?.current>.1:o.current>.1);
   const house=typeof sh?.power==='number'?sh.power:typeof sh?.voltage==='number'&&typeof sh?.current==='number'?sh.voltage*sh.current:null,solar=pv?.solar;
   // Net battery power plus the assigned load reconstructs spare power; measured solar caps it so an external supply cannot masquerade as sunlight.
   const external=this.profiles().reduce((sum,p)=>{const m=p.sample||(p.mac===this.state.chargerConfig?.mac?this.state.charger:{});return sum+(p.role==='house-source'&&!m?.disconnected&&m?.mode===1&&now>=m.at&&now-m.at<10000&&Number.isFinite(m.voltage)&&Number.isFinite(m.current)?m.voltage*m.current:0);},0);
   const coil=typeof o.voltage==='number'&&typeof o.current==='number'?o.voltage*o.current:0;
   const chargeInput=charging?(c.powerPath==='relay'?Math.max(0,bms.live.power)/r.efficiency+coil:coil):0;
   const surplus=A.availableSurplus(house,solar,chargeInput,external);
   const day=app.solar?.days?.find(d=>d.day===new Date().toLocaleDateString('sv-SE')),hours=day?.timeline||[],futureSolar=day?.complete?hours.reduce((sum,h)=>sum+h.wh*Math.max(0,Math.min(1,(h.to-now)/(h.to-h.from))),0):null;
   const remainingHours=Math.max(0,(new Date((day?.day||'')+'T23:59:59').getTime()-now)/3600000),usage=typeof day?.usage?.wh==='number'?day.usage.wh*remainingHours/24:null;
   const storedNeed=typeof sh?.soc==='number'&&typeof sh?.voltage==='number'?Math.max(0,r.houseTarget-sh.soc)/100*(app.snapshot.settings?.capacity||100)*sh.voltage:null;
   const forecastWh=typeof futureSolar==='number'&&typeof usage==='number'&&storedNeed!==null?futureSolar-usage-storedNeed:null;
   const at=sh&&pv&&bms?.fresh?Math.min(sh.t,pv.t,bms.live?.at||0):null;
   const decision=A.chargeDecision(r,{assignment:c.assignment,at,houseSoc:sh?.soc,scooterSoc:bms?.fresh?bms.live?.soc:null,surplusW:surplus,forecastWh},{...this.ruleState,manualOff:s.manualOff||s.goalReached,charging},now);this.ruleState.since=decision.since;
   this.lastPlanAt=now;this.sending=true;const permit={owner:this.owner,sequence:++this.sequence,issued:now,expires:now+60000,allow:decision.allow,reason:decision.reason};try{app.native.issueChargePlan(JSON.stringify(permit));}catch(_){this.sending=false;}
  }
  phases(){const now=Date.now();if(!app.read||this.phaseAt&&now-this.phaseAt<30000)return;this.phaseAt=now;const start=new Date(now);start.setHours(0,0,0,0);try{const data=JSON.parse(app.read('history',[start.getTime(),now,'state','all'],'autarpie-phases'));if(data.pending){this.phaseAt=0;return;}const segments=A.phases(data.points||[],start.getTime(),now),colors={3:'var(--ap-solar)',4:'var(--ap-model)',5:'var(--ap-calculated)',unknown:'var(--border)'},names={0:'Aus',3:'Bulk',4:'Absorption',5:'Float'};const chart=$('apPhaseChart');chart.replaceChildren();const seen=new Set();for(const s of segments){const span=document.createElement('span');span.style.flex=String(s.to-s.from);span.style.background=colors[s.state]||'var(--ap-system)';const label=names[s.state]|| (s.state==='unknown'?'Keine Messung':'Phase '+s.state);span.title=new Date(s.from).toLocaleTimeString('de-DE')+' – '+new Date(s.to).toLocaleTimeString('de-DE')+' · '+label;span.setAttribute('aria-label',span.title);chart.append(span);seen.add(s.state);}$('apPhaseLegend').innerHTML=[...seen].map(k=>`<span><i style="background:${colors[k]||'var(--ap-system)'}"></i>${esc(names[k]||(k==='unknown'?'Keine Messung':'Phase '+k))}</span>`).join('');}catch(_){$('apPhaseLegend').textContent='Ladephasen konnten noch nicht geladen werden.';}}
 }
 window.AutarPieEnergy=new EnergyUI();
})();
