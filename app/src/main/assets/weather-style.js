(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WattWeatherStyle=api;})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const TYPES={sun:{label:'Sonne',code:0,parts:{sun:'Sonne'}},partly:{label:'Sonne und Wolke',code:2,parts:{sun:'Sonne',cloud:'Wolke'}},cloud:{label:'Wolken',code:3,parts:{cloud:'Wolke'}},fog:{label:'Nebel',code:45,parts:{cloud:'Wolke',fog:'Nebel'}},rain:{label:'Regen',code:61,parts:{cloud:'Wolke',rain:'Tropfen'}},snow:{label:'Schnee',code:71,parts:{cloud:'Wolke',snow:'Schnee'}},storm:{label:'Gewitter',code:95,parts:{cloud:'Wolke',lightning:'Blitz'}},unknown:{label:'Unbekannt',code:-1,parts:{unknown:'Symbol'}}};
 const FIELDS={text:'Schrift und Zahlen',muted:'Nebenbeschriftungen',symbol:'Symbol-Vorgabe',line:'Trennlinien',control:'Bedienelemente',selected:'Auswahlmarkierung',solar:'Solarbalken',battery:'Akkubalken',extras:'Extras-Balken',track:'Balkenhintergrund'};
 const DAY_FIELDS={symbol:'Wettersymbol',sun:'Sonnenstunden',temperatureMin:'Tiefsttemperatur',
  temperatureMax:'Höchsttemperatur',temperature:'Mitteltemperatur',cloud:'Bewölkung',
  precipitation:'Niederschlag',wind:'Maximaler Wind',gust:'Maximale Böen',solar:'Solarertrag',
  battery:'Akkustand',extras:'Akkustand mit Sonderverbrauchern'};
 const WEEK_FIELDS={temperature:'Temperatur',rain:'Niederschlag',solar:'Strahlung',cloud:'Bewölkung'};
 function weekFields(input){return Object.keys(WEEK_FIELDS).filter(key=>!Array.isArray(input)||input.includes(key));}
 const DEFAULT_DAY_FIELDS=['symbol','sun','temperatureMin','temperatureMax','solar','battery','extras'];
 function dayFields(input){
  return Array.isArray(input)?Object.keys(DAY_FIELDS).filter(key=>input.includes(key)):DEFAULT_DAY_FIELDS.slice();
 }
 const color=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():null;
 function normalize(input){const out={version:1,colors:{},icons:{}};if(!input||typeof input!=='object'||input.version!=null&&input.version!==1)return out;
  for(const key of Object.keys(FIELDS)){const c=color(input.colors?.[key]);if(c)out.colors[key]=c;}
  for(const [type,meta]of Object.entries(TYPES)){const parts={};for(const part of Object.keys(meta.parts)){const c=color(input.icons?.[type]?.[part]);if(c)parts[part]=c;}if(Object.keys(parts).length)out.icons[type]=parts;}
  if(Array.isArray(input.dayFields))out.dayFields=dayFields(input.dayFields);
  if(Array.isArray(input.weekFields))out.weekFields=weekFields(input.weekFields);
  return out;
 }
 function type(code){if(code===0)return 'sun';if(code===1||code===2)return 'partly';if(code===3)return 'cloud';if(code===45||code===48)return 'fog';if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code))return 'rain';if([71,73,75,77,85,86].includes(code))return 'snow';if([95,96,99].includes(code))return 'storm';return 'unknown';}
 return {TYPES,FIELDS,DAY_FIELDS,WEEK_FIELDS,dayFields,weekFields,color,normalize,type};
});
