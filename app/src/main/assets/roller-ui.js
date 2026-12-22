(function(){
  'use strict';
  const $=id=>document.getElementById(id),C=window.WattRollerCore;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=(v,d=1)=>typeof v==='number'&&Number.isFinite(v)?v.toLocaleString('de-DE',{maximumFractionDigits:d}):'—';
  const energy=v=>num(v)+' Wh';
  const dateInput=v=>{if(!v)return '';const d=new Date(v);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);};
  window.WattRoller=class{
    constructor(a){this.a=a;let values;try{values=JSON.parse(a.native?.rollerDisplay?a.native.rollerDisplay():localStorage.getItem('wattpit-roller-values-v1')||'[]');}catch(_){}this.values=C.normalizeDisplay(values);$('rollerValues').onclick=e=>{const cell=e.target.closest('[data-roller-slot]');if(cell)this.valuePicker(Number(cell.dataset.rollerSlot));};this.state={profile:C.defaults,live:{},session:{}};$('rollerConfigure').onclick=$('rollerSetup').onclick=()=>this.configure();$('rollerSettings').onclick=()=>this.configure();$('rollerJournal').onclick=()=>this.journal();$('rollerSession').onclick=()=>this.session();window.onRollerResult=result=>this.result(result);if($('rollerReconnect'))$('rollerReconnect').onclick=async()=>{const error=await this.a.native?.rollerReconnect?.();this.a.toast(error||'BMS-Neuverbindung angefordert. Eine aktive Fahrtverbindung bleibt erhalten.');this.a.poll();};if($('rollerConnectionLog'))$('rollerConnectionLog').onclick=()=>{const h=this.state.handover||{};this.a.openModal('BMS-Verbindungsverlauf',(h.events||[]).slice().reverse().map(e=>`<p><strong>${esc(new Date(e.at).toLocaleString('de-DE'))}</strong><br>${esc(e.text)}</p>`).join('')||'<p>Noch keine Übergabe aufgezeichnet.</p>');};}
    static markTile(el,at,stale,hint=''){
      el.classList.toggle('cached-reading',!!stale);el.dataset.readingState=stale?'stale':'current';if(at>0)el.dataset.bmsAt=String(at);else delete el.dataset.bmsAt;
      let badge=el.querySelector('.tile-data-status');if(stale){if(!badge){badge=document.createElement('span');badge.className='tile-data-status';el.querySelector('.tile-head').insertBefore(badge,el.querySelector('.tile-menu'));}const text='Alt · '+new Date(at).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});if(badge.textContent!==text)badge.textContent=text;badge.title=hint;badge.setAttribute('aria-label',hint);}else badge?.remove();
    }
    expireReadings(now=Date.now()){
      for(const el of document.querySelectorAll('.cockpit-tile[data-bms-at]')){const at=Number(el.dataset.bmsAt);if(el.dataset.readingState==='stale'||!at||now>=at&&now-at<=Math.max(1,Number(this.state.profile?.displayFreshSeconds??15))*1000)continue;const hint='Letzter Stand – keine aktuellen BMS-Daten · '+new Date(at).toLocaleString('de-DE');window.WattRoller.markTile(el,at,true,hint);el.querySelector('.tile-hint').textContent=hint;el.setAttribute('aria-label',(el.querySelector('.tile-label')?.textContent||'Rollerwert')+' · '+hint);}
      const at=this.shownReadingAt;if(at>0&&(now<at||now-at>Math.max(1,Number(this.state.profile?.displayFreshSeconds??15))*1000)){
        this.state=C.readingState(this.state,now);const notice=$('rollerDataNotice');notice.hidden=false;notice.querySelector('span').textContent='Messung vom '+new Date(at).toLocaleString('de-DE')+' · wird erst nach erneutem BMS-Empfang aktualisiert.';
        for(const cell of $('rollerValues').children){if(['charged','input'].includes(cell.dataset.rollerMetric)||cell.dataset.readingState==='stale')continue;cell.dataset.readingState='stale';cell.classList.add('roller-value-stale');cell.querySelector('span').textContent+=' · letzter Stand';cell.title='Letzter Stand – keine aktuellen BMS-Daten · '+new Date(at).toLocaleString('de-DE');cell.setAttribute('aria-label',cell.textContent+' · '+cell.title);}
      }
    }
    render(){
      try{if(this.a.native?.rollerSnapshot)this.state=JSON.parse(this.a.native.rollerSnapshot());else this.state.profile={...C.defaults,...JSON.parse(localStorage.getItem('wattpit-roller')||'{}')};}catch(_){}
      this.state=C.readingState(this.state);
      let local={};
      try{if(!this.a.isDemo()&&this.a.native?.rollerRideReading)local=JSON.parse(this.a.native.rollerRideReading());}catch(_){}
      this.display=C.displaySource(this.state,local);
      const shown=C.displayState(this.display);
      const s=this.state,p={...C.defaults,...s.profile},l=(shown.fresh?shown.live:shown.lastKnown)||{},r=C.plan(p,s.fresh?s.live:{}),session=s.session||{};
      if(s.calculationsOnDisplay&&session.started&&this.a.read&&this.a.native?.rollerEnergy){try{const end=session.active?Math.max(session.started+1,Math.floor(Date.now()/15000)*15000):session.ended;const summary=JSON.parse(this.a.read('rollerEnergy',[session.started,end],'roller-session'));if(!summary.error&&typeof summary.batteryWh==='number')Object.assign(session,summary);if(s.fresh&&typeof s.live?.power==='number')s.estimatedInputWatts=C.input(Math.max(0,s.live.power),p);}catch(_){}}

      const configured=!!p.mac||!!session.started,viewer=!!this.a.native?.isLanViewer?.();
      $('rollerPanel').hidden=this.a.isDemo()||!configured;$('rollerWelcome').hidden=configured&&!this.a.isDemo();$('rollerViewerNote').hidden=!viewer;$('rollerSetup').disabled=false;
      const rideList = $('rollerRideSummary');
      if (rideList) {
        const rides = !this.a.isDemo() && Array.isArray(s.rideSummary) ? s.rideSummary : [];
        const renderKey = JSON.stringify(rides);
        rideList.hidden = rides.length === 0;
        if (rideList.dataset.renderKey !== renderKey) {
          rideList.dataset.renderKey = renderKey;
          const items = rides.map(ride => {
            const item = document.createElement('li');
            const number = value => new Intl.NumberFormat('de-DE', {maximumFractionDigits: 1}).format(value);
            const km = ride.distance / 1000;
            const efficiency = km > 0 ? ` · ${number(ride.energy / km)} Wh/km` : '';
            item.textContent = `${new Date(ride.end).toLocaleString('de-DE')} · ${ride.profile} · ${number(km)} km · ${number(ride.energy)} Wh${efficiency}`;
            return item;
          });
          rideList.querySelector('ul').replaceChildren(...items);
        }
      }
      $('rollerActionStatus').hidden=!this.feedback;$('rollerActionStatus').textContent=this.feedback||'';
      $('rollerName').textContent=p.name;const h=s.handover||{};if($('rollerOwner'))$('rollerOwner').textContent=shown.cockpitReading?(shown.fresh?'Fahr-Cockpit · lokal':'Fahr-Cockpit · letzter Stand'):h.owner?`${h.owner} · ${h.fresh?(h.dischargeEnabled?'BMS-Fahrfreigabe an':'BMS-Fahrfreigabe gesperrt'):'Sperrzustand noch nicht aktuell bestätigt'}${h.at?' · '+new Date(h.at).toLocaleTimeString('de-DE'):''}`:'';
      $('rollerState').textContent=this.a.isDemo()?'Demo · Rollerwerte werden nicht angezeigt':(session.active&&!shown.cockpitReading?(session.automatic?'Automatisch erkannt · Sondernutzung läuft · ':'Sondernutzung · Rollerladung läuft · '):'')+(shown.fresh?(shown.cockpitReading?'BMS-Werte · Fahr-Cockpit':'BMS-Werte'):l.at?'Letzter Datenstand · '+new Date(l.at).toLocaleString('de-DE')+' · Roller nicht erreichbar':s.status||'BMS nicht erreichbar');
      this.shownReadingAt=this.a.isDemo()?0:l.at||0;
      const cached=!shown.fresh&&l.at>0&&!this.a.isDemo(),notice=$('rollerDataNotice');notice.hidden=!cached;notice.querySelector('span').textContent=cached?'Messung vom '+new Date(l.at).toLocaleString('de-DE')+' · wird erst nach erneutem BMS-Empfang aktualisiert.':'';
      $('rollerState').classList.toggle('bms-outdated',!!cached);
      const live=this.a.isDemo()?{}:l;
      for(const cell of $('rollerValues').children){const slot=Number(cell.dataset.rollerSlot),key=this.values[slot],m=C.displayReading(key,p,live,session),text=(m.approximate&&m.value!==null?'≈ ':'')+num(m.value,m.digits??1)+' '+m.unit;
        const stale=cached&&!['charged','input'].includes(key);cell.classList.toggle('roller-value-stale',!!stale);cell.dataset.readingState=stale?'stale':'current';cell.dataset.rollerMetric=key;cell.querySelector('strong').textContent=text;cell.querySelector('span').textContent=m.label+(stale?' · letzter Stand':'');cell.title=stale?'Letzter Stand – keine aktuellen BMS-Daten · '+new Date(l.at).toLocaleString('de-DE'):m.title||'Antippen, um den Wert auszuwählen.';cell.setAttribute('aria-label',m.label+': '+text+(stale?'. '+cell.title:'')+'. Wert auswählen.');
      }
      $('rollerLiveNote').textContent=live.at?(shown.fresh?`${num(live.voltage,2)} V · ${num(live.current,2)} A · ${shown.cockpitReading?`Am Rollerakku ${num(live.power)} W`:`Wohnwagenanteil ≈ ${num(s.estimatedInputWatts)} W`}`:'Gespeicherte BMS-Messung vom '+new Date(live.at).toLocaleString('de-DE')+' · keine aktuelle Ladung bestätigt'):'Noch kein gespeicherter BMS-Datenstand vorhanden.';
      $('rollerSession').textContent=session.active?'Sondernutzung beenden':'Ladung als Sondernutzung starten';$('rollerSession').disabled=!!this.pending||this.a.isDemo()||!this.a.native?.rollerSession&&!this.a.native?.requestRollerSession||!session.active&&!s.fresh||viewer&&s.status==='Hauptgerät nicht erreichbar';
      if(this.pending)$('rollerSession').textContent='Bestätigung wird erwartet …';
      if($('rollerConfirmSession')){$('rollerConfirmSession').disabled=!!this.pending;$('rollerConfirmSession').textContent=this.pending?'Bestätigung wird erwartet …':'Aufzeichnung starten';}
      if(shown.fresh&&live.at){
        const pct=Number.isFinite(live.soc)?num(live.soc)+' %':'—';
        const ratio=Number.isFinite(live.remainingAh)&&live.fullAh>0?100*live.remainingAh/live.fullAh:null;
        const mismatch=ratio!==null&&Number.isFinite(live.soc)&&Math.abs(ratio-live.soc)>10;
        $('rollerLiveNote').textContent+=' · BMS '+pct+' · '+num(live.remainingAh,2)+' / '+num(live.fullAh,2)+' Ah · '+(live.source||'BMS')+' · '+new Date(live.at).toLocaleTimeString('de-DE')+(mismatch?' · Prozent und Kapazität widersprechen sich.':'');
      }
      $('rollerGaps').textContent=session.started?`${num((session.observedMillis||0)/60000)} min erfasst · ${num((session.gapMillis||0)/1000,0)} s ohne Messung${session.active?' · Aufzeichnung läuft':''}`:(p.autoSpecialUse?(s.autoSuppressed?'Automatik pausiert bis zum erkannten Ladeende. Die nächste Ladung wird wieder automatisch zugeordnet.':'Automatische Sondernutzung aktiv: Eine Ladung am Wohnwagen wird anhand des BMS-Ladestroms erkannt.'):'Rollerladung als Sondernutzung starten: Der Roller-Ladeanteil bleibt vom üblichen Tagesbedarf getrennt.');
      let text=r.away?'Geplante Fahrt läuft: Roller als Zusatzspeicher nicht verfügbar.':r.impossible?'Die geplante Fahrt samt Reserve überschreitet die hinterlegte Akkukapazität.':r.missing===null?'Für die Ladeplanung aktuelle BMS-Werte empfangen.':`Bis zum Ladeziel fehlen ≈ ${energy(r.missing)} im Roller. Wohnwagenbedarf ≈ ${energy(r.draw)}, Ladedauer ≈ ${num(r.hours)} h.`;
      if(r.late)text+=' Bis zur geplanten Abfahrt reicht die angesetzte Ladeleistung voraussichtlich nicht.';
      if(p.rideKm>0)text+=` Fahrt: ${num(p.rideKm)} km · Bedarf inkl. Fahrpuffer ${energy(r.rideWh)} plus ${energy(r.capacity*p.reservePercent/100)} Mindestreserve.`;
      const today=this.a.getSolar()?.days?.find(d=>d.day===new Date().toLocaleDateString('sv-SE'));
      if(!r.away&&!r.impossible&&r.draw>0&&today){
        const now=Date.now(),solar=(today.timeline||[]).reduce((sum,h)=>sum+h.wh*Math.max(0,Math.min(1,(h.to-now)/(h.to-h.from))),0),remainingHours=Math.max(0,(new Date(today.day+'T23:59:59').getTime()-now)/3600000),usage=typeof today.usage?.wh==='number'?today.usage.wh*remainingHours/24:null;
        if(usage!==null)text+=` Grober Solarüberschuss bis Tagesende nach üblichem Bedarf: ${energy(Math.max(0,solar-usage))}. ${solar-usage>=r.draw?'Die Vorschau deckt die geplante Ladung rechnerisch.':'Die geplante Ladung benötigt voraussichtlich zusätzlich Batteriereserve.'}`;
      }
      if(p.planCharge||session.active)text+=' Die Akkuprognose berücksichtigt den verbleibenden Ladebedarf ab jetzt, sofern machbar und aktuelle BMS-Werte vorliegen.';
      $('rollerPlan').textContent=text;
    }
    saveDisplay(values){
      const next=C.normalizeDisplay(values);let error='';try{const json=JSON.stringify(next);if(this.a.native?.saveRollerDisplay)error=this.a.native.saveRollerDisplay(json);else localStorage.setItem('wattpit-roller-values-v1',json);}catch(_){error='Die Wertauswahl konnte nicht gespeichert werden.';}
      if(error){$('rollerValueError').textContent=error;$('rollerValueError').hidden=false;return false;}this.values=next;this.render();return true;
    }
    valuePicker(slot){
      if(!Number.isInteger(slot)||slot<0||slot>=6)return;
      this.a.openModal('Wert auswählen · Feld '+(slot+1),`<div class="roller-value-picker"><label class="form-field">Anzeigewert<select id="rollerValueSelect">${C.displayOptions(this.display?.lastKnown||{},this.values).map(([key,label])=>`<option value="${esc(key)}">${esc(label)}</option>`).join('')}</select></label><p class="muted">Die Auswahl wird auf diesem Handy gespeichert.</p><p id="rollerValueError" class="form-error" hidden></p><div class="form-actions roller-value-actions"><button id="rollerValueDefaults" class="quiet">Alle Standardwerte</button><button id="rollerValueApply" class="primary">Übernehmen</button></div></div>`);
      $('rollerValueSelect').value=this.values[slot];$('rollerValueApply').onclick=()=>{const next=[...this.values];next[slot]=$('rollerValueSelect').value;if(this.saveDisplay(next))this.a.closeModal();};$('rollerValueDefaults').onclick=()=>{if(this.saveDisplay(C.displayDefaults))this.a.closeModal();};
    }
    parkedJournal(){
      const entries=this.state.parkedCharges||[];
      if(!entries.length)return '';
      const house=[...(this.state.journal||[]),this.state.session].filter(s=>s?.started);
      const overlaps=r=>house.some(s=>s.started<r.end&&(s.ended||Date.now())>r.start);
      const stamp=t=>new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
      const grouped=new Map();
      for(const row of entries){
        const date=t=>new Date(t).toLocaleDateString('de-DE');
        if(date(row.start)!==date(row.end-1))continue;
        const day=date(row.start);if(!grouped.has(day))grouped.set(day,[]);
        grouped.get(day).push(row);
      }
      const history=[...grouped].map(([day,points])=>{
        const start=Math.min(...points.map(p=>p.start)),end=Math.max(...points.map(p=>p.end));
        const x=t=>4+292*(t-start)/Math.max(1,end-start);
        const lines=points.map(p=>`<line x1="${x(p.start)}" x2="${x(p.end)}" y1="9" y2="9" stroke="${p.gap?'#efbd66':'#62c6db'}" stroke-width="4" stroke-dasharray="${p.gap?'6 4':'none'}"/>`).join('');
        const away=points.filter(p=>!p.gap&&p.origin==='away'&&!overlaps(p));
        return `<div><strong>${day}</strong> · auswärts ${away.length?energy(away.reduce((n,r)=>n+r.wh,0)):'—'}
          <svg width="100%" viewBox="0 0 300 18" aria-label="Messzeiten und geschätzte Abschnitte">${lines}</svg>
          <div style="display:flex;justify-content:space-between"><span>${stamp(start).slice(-5)}</span><span>${stamp(end).slice(-5)}</span></div></div>`;
      }).join('');
      const rows=entries.map(r=>{
        const linked=overlaps(r),source=linked?'house':r.origin;
        const options=[['unknown','Quelle offen'],['away','Auswärts'],['house','Wohnwagen']].map(([value,label])=>`<option value="${value}" ${value===source?'selected':''}>${label}</option>`).join('');
        const value=r.gap?'Geschätzt · Nettozuwachs ≈ '+energy(r.wh):'Am Rollerakku gemessen · '+energy(r.wh);
        return `<article class="card" style="padding:14px;margin:12px 0"><strong>${stamp(r.start)} – ${stamp(r.end)}</strong>
          <p style="border-left:4px ${r.gap?'dashed #efbd66':'solid #62c6db'};padding-left:10px">${value}</p>
          ${r.amps?'<p>Stabiler Ladestrom · '+num(r.amps,2)+' A</p>':''}
          ${r.gap?'<p class="muted">Funklücke · Ladezeiten und Verlauf unbekannt.'+(r.expectedAh?' Bei gleichbleibendem Strom wären '+num(r.expectedAh,2)+' Ah möglich gewesen.':'')+'</p>':''}
          <label>Ladequelle<select data-parked="${Number(r.start)}" ${linked||!this.a.native?.labelParkedCharge?'disabled':''}>${options}</select></label>
          ${linked?'<p>Überschneidung mit Sondernutzung · keine zusätzliche Buchung.</p>':''}
        </article>`;
      });
      const away=entries.filter(r=>!r.gap&&r.origin==='away'&&!overlaps(r));
      return '<h3>Standladungen</h3>'+history+'<p class="muted">Durchgezogen gemessen · gestrichelt geschätzt. Tagesübergreifende Lücken stehen nur in der Liste.</p><p>Auswärts gemessen · '+(away.length?energy(away.reduce((n,r)=>n+r.wh,0)):'—')+' · angezeigte Abschnitte</p><p class="muted">Die Quelle am Fahrhandy kennzeichnen. Diese Notiz verändert weder den Akkustand noch die Wohnwagenbilanz.</p>'+rows.join('')+'<h3>Sondernutzung</h3>';
    }
    journal(){const rows=(this.state.journal||[]).map(s=>{if(s.calculationSource==='display'&&this.a.read){try{const summary=JSON.parse(this.a.read('rollerEnergy',[s.started,s.ended],'roller-journal-'+s.started));if(!summary.pending&&!summary.error)return {...s,...summary};}catch(_){}}return s;});this.a.openModal('Lokales Ladejournal',this.parkedJournal()+(rows.length?rows.slice().reverse().map(s=>`<article class="card" style="padding:14px;margin:12px 0"><strong>${esc(s.profile?.name||'Roller')} · ${esc(new Date(s.started).toLocaleString('de-DE'))}</strong><p class="muted">Sondernutzung · Rollerladung</p><p>BMS: ${energy(s.batteryWh)} · Wohnwagenanteil geschätzt: ${energy(s.inputWh)}</p><p class="muted">${num(s.observedMillis/60000)} min erfasst · ${num(s.gapMillis/1000,0)} s ohne Messung</p></article>`).join(''):'<p>Noch keine abgeschlossene Ladeaufzeichnung.</p>'));
      this.bindParked();
    }
    bindParked(){
      for(const select of document.querySelectorAll('[data-parked]'))select.onchange=()=>{
        if(!this.a.native?.labelParkedCharge?.(Number(select.dataset.parked),select.value)){
          select.value=this.state.parkedCharges.find(r=>r.start===Number(select.dataset.parked))?.origin||'unknown';
          select.after(' Bitte am aufzeichnenden Fahrhandy ändern.');return;
        }
        this.render();this.journal();
      };
    }
    session(){if(this.a.isDemo()||this.pending)return;const active=!!this.state.session?.active;
      if(!active){this.a.openModal('Rollerladung zuordnen',`<p>Der Ladeweg muss dem Wohnwagen zugeordnet sein, zum Beispiel Lastausgang → Step-up → Roller. Andere Ladequellen vorab prüfen.</p><p><strong>Sondernutzung:</strong> Bei zeitlich passenden BMS-Werten wird der geschätzte Roller-Ladeanteil vom Verbrauchslernen abgezogen. Ohne passende Werte bleibt der betreffende Ladeabschnitt ausgeschlossen. Die tatsächliche Energie bleibt im Gesamtverbrauch enthalten.</p><p class="muted">BMS-Ladeenergie wird gemessen. Der Wohnwagenanteil wird mit dem vorläufigen Verlustprofil geschätzt und nicht zum Shuntverbrauch addiert. Die letzte Aufzeichnung bleibt im lokalen Ladejournal erhalten.</p><button class="primary" id="rollerConfirmSession">Aufzeichnung starten</button>`);$('rollerConfirmSession').onclick=()=>this.toggle(true);}
      else this.toggle(false);
    }
    toggle(start){
      if(this.pending)return;
      if(this.a.native?.requestRollerSession){
        this.pending=true;this.feedback='Änderung wird bestätigt …';this.render();
        try{this.a.native.requestRollerSession(start,Number(this.state.sessionRevision)||0);}catch(e){this.result({error:'Die Ladeanfrage konnte nicht gesendet werden.'});}
      }else{const error=this.a.native.rollerSession(start);this.result(error?{error}:{ok:true});}
    }
    result(result){
      this.pending=false;if(result.roller)this.state=result.roller;this.a.poll();this.render();
      if(result.error){this.feedback=result.error;this.a.toast(result.error);}
      else{this.feedback=this.state.session?.active?'Bestätigt: Sondernutzung läuft.':'Bestätigt: Sondernutzung beendet.';if($('rollerConfirmSession'))this.a.closeModal();this.a.toast(this.feedback);}
      this.render();
    }
    configure(){this.render();const p={...C.defaults,...this.state.profile};
      const field=(key,label,step='any')=>`<label class="form-field">${label}<input id="roller-${key}" type="number" step="${step}" value="${p[key]}"></label>`;
      this.a.openModal('Roller · Speicher und Ladeweg',`<p class="muted">Direktverbindung zu JBD/Overkill-BMS. Aktuelles ScootPit teilt BMS-Werte lokal und über den eingerichteten Anlagenverbund. Am Fahrhandy löst dein Einschaltwunsch die Übernahme aus. Zurückgegeben wird bei Fahrtende und bestätigter Sperre. Overkill muss bei belegter Verbindung weiterhin getrennt werden. AutarPie liest Messwerte und ändert keine BMS-Einstellungen.</p><label class="form-field">Name<input id="roller-name" maxlength="60" value="${esc(p.name)}"></label><label class="form-field">Bluetooth-Adresse des BMS<input id="roller-mac" placeholder="AA:BB:CC:DD:EE:FF" value="${esc(p.mac)}" autocapitalize="characters"></label><div id="rollerBonded"></div><p class="muted">Adresse wie in ScootPit/Overkill oder aus den gekoppelten Geräten wählen.</p><label class="form-field">Batterietechnologie<select id="roller-technology"><option value="Li-Ion">Lithium-Ionen</option><option value="LiFePO4">LiFePO₄</option></select></label><div class="roller-fields">${field('capacityAh','Nennkapazität · Ah')}${field('nominalVoltage','Nennspannung · V')}${field('reservePercent','Mindestreserve · %')}${field('targetPercent','Ladeziel · %')}</div><h3>Ladeweg</h3><label class="form-field">Verbindung<select id="roller-chargePath"><option value="load-output">Lastausgang → Step-up → Roller-BMS</option><option value="relay">Relais · Lastausgang schaltet nur die Spule</option><option value="inverter">Wechselrichter → Ladegerät</option><option value="step-up">Direkter Step-Up · Wohnwagen → Roller</option><option value="away">Auswärts · keine automatische Sondernutzung</option><option value="other">Anderer Ladeweg</option></select></label><p class="muted">Der Wirkungsgrad ist ein Profilwert, keine Messung der gesamten Kette. Direkt am Step-Up erkennt die Automatik Ladungen am BMS. Vor fremder Ladung „Auswärts“ wählen. Das bisherige Wechselrichterprofil bleibt für vorhandene Aufzeichnungen erhalten. Ein Step-up wird ohne Wechselrichter-Grundbedarf angesetzt. Relaisbetrieb erst nach dem tatsächlichen Umbau manuell wählen. Dann bleibt der Wohnwagenanteil aus BMS und hinterlegtem Wirkungsgrad geschätzt; der Lastausgang misst nur die Relaisspule.</p><div class="roller-fields">${field('idleWatts','Ladeweg-Grundbedarf · W')}${field('displayFreshSeconds','Als nicht aktuell markieren nach · Sekunden (1–300)')}${field('conversionEfficiency','Wirkungsgrad ohne Grundbedarf · 0–1')}${field('chargeWatts','Angesetzte BMS-Ladeleistung · W')}</div><label class="form-field"><span><input id="roller-planCharge" type="checkbox"> Ladung ab jetzt in der Akkuprognose einplanen</span></label><p class="muted">Die Prognose zieht nur den noch benötigten Ladebedarf ab. Während einer Ladeaufzeichnung gilt dies automatisch. Empfangslücken unterbrechen diese Zusatzprognose.</p><h3>Automatische Sondernutzung</h3><label class="form-field"><span><input id="roller-autoSpecialUse" type="checkbox"> Laden am Wohnwagen automatisch zuordnen</span></label><p class="muted">Einmal einschalten, wenn der Roller über den Wohnwagen geladen wird. Frischer positiver BMS-Ladestrom startet die Sondernutzung; bestätigtes Ladeende beendet sie. Empfangslücken erzeugen keine Ladeenergie. Das BMS erkennt die Stromquelle nicht: Vor dem Laden an einer externen Steckdose diese Option ausschalten. Manuelles Beenden pausiert die Automatik bis zum erkannten Ladeende.</p><h3>Geplante Fahrt</h3><div class="roller-fields">${field('rideKm','Gesamtstrecke · km')}${field('whPerKm','Verbrauch · Wh/km')}${field('rideReservePercent','Zusätzlicher Fahrpuffer · %')}</div><label class="form-field">Abfahrt<input id="roller-departure" type="datetime-local" value="${dateInput(p.departure)}"></label><label class="form-field">Rückkehr<input id="roller-returnAt" type="datetime-local" value="${dateInput(p.returnAt)}"></label><p class="muted">Fahrverbrauch vorerst manuell. BMS-Livewerte aus ScootPit werden automatisch übernommen. Der Austausch abgeschlossener Fahrten ist noch nicht enthalten. Ohne Rückspeisemessung wird keine nutzbare Energie für den Rückweg zum Wohnwagen zugesagt.</p><p id="rollerError" class="form-error" role="alert" hidden></p><button class="primary" id="rollerSave">Profil speichern</button>`);
      $('roller-technology').value=p.technology;$('roller-chargePath').value=p.chargePath||'inverter';$('roller-chargePath').onchange=()=>{if(['load-output','relay','step-up'].includes($('roller-chargePath').value))$('roller-idleWatts').value=0;};$('roller-planCharge').checked=!!p.planCharge;$('roller-autoSpecialUse').checked=!!p.autoSpecialUse;
      try{const devices=JSON.parse(this.a.native?.rollerDevices?.()||'[]');for(const d of devices){const b=document.createElement('button');b.className='quiet';b.textContent=(d.name||'Bluetooth-Gerät')+' · '+d.mac;b.onclick=()=>$('roller-mac').value=d.mac;$('rollerBonded').append(b);}}catch(_){}
      $('rollerSave').disabled=!!this.state.session?.active;
      if(this.state.session?.active){$('rollerError').hidden=false;$('rollerError').textContent='Vor Profiländerungen die Ladeaufzeichnung beenden.';}
      $('rollerSave').onclick=async()=>{try{
        const next={...p,chargePath:$('roller-chargePath').value,autoSpecialUse:$('roller-autoSpecialUse').checked,planCharge:$('roller-planCharge').checked,name:$('roller-name').value.trim(),mac:$('roller-mac').value.trim().toUpperCase(),technology:$('roller-technology').value};
        for(const k of Object.keys(C.defaults))if(typeof C.defaults[k]==='number'){const el=$('roller-'+k);if(k==='departure'||k==='returnAt'){next[k]=el.value?new Date(el.value).getTime():0;}else{if(!el.value.trim())throw Error('Bitte alle Zahlenfelder ausfüllen.');next[k]=Number(el.value);if(!Number.isFinite(next[k]))throw Error('Bitte gültige Zahlen eingeben.');}}
        const error=await this.a.native?.saveRoller?.(JSON.stringify(next));if(error)throw Error(error);if(!this.a.native)localStorage.setItem('wattpit-roller',JSON.stringify(next));this.a.closeModal();this.a.poll();this.render();this.a.toast('Rollerprofil gespeichert. Aufzeichnung für Bluetooth-Empfang starten.');
      }catch(e){$('rollerError').hidden=false;$('rollerError').textContent=e.message;}};
    }
  };
})();


// The standalone browser preview has no Android activity bridge.
(() => {
  const button = document.getElementById('openRideCockpit');
  if (!button || typeof window.WattPit?.openRideCockpit !== 'function') return;
  button.hidden = false;
  button.addEventListener('click', () => window.WattPit.openRideCockpit());
})();
