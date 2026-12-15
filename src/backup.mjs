import {validateQuests} from './quests.mjs';
import { validateMetadata, validateProfile } from './editor-data.mjs';
import { VALID_ARCHETYPES, normaliseFaction } from './core.mjs';
import { usageKey, usageDetails } from './usage.mjs';

export const BACKUP_KEYS=['customFactions','factionOverrides','ledger','history','benefitUsage','campaignYear','showPlayerRenown','quests'];
const copy=v=>JSON.parse(JSON.stringify(v));
const fail=m=>{throw new Error(m);};
const obj=(v,label)=>{if(!v||typeof v!=='object'||Array.isArray(v))fail(`${label}: Objekt erwartet.`);return v;};
const arr=(v,max,label)=>{if(!Array.isArray(v)||v.length>max)fail(`${label}: ungültige Liste (max. ${max}).`);return v;};
const str=(v,max,label,required=true)=>{if(typeof v!=='string'||v.length>max||(required&&!v.trim()))fail(`${label}: ungültiger Text.`);return v;};
const int=(v,min,max,label)=>{if(!Number.isInteger(v)||v<min||v>max)fail(`${label}: ungültige Zahl.`);return v;};
const id=(v,label)=>{str(v,110,label);if(!/^[a-zA-Z0-9_-]+$/.test(v)||['__proto__','constructor','prototype'].includes(v))fail(`${label}: ungültige ID.`);return v;};
const factionId=v=>{id(v,'Fraktions-ID');if(!/^[a-z0-9][a-z0-9-_]{1,100}$/i.test(v))fail('Ungültige Fraktions-ID.');return v;};
const date=v=>{str(v,100,'Zeitpunkt');if(!Number.isFinite(Date.parse(v)))fail('Ungültiger Zeitpunkt.');return v;};
function meta(v){obj(v,'Fraktion');if(v.aliases!==undefined)arr(v.aliases,20,'Aliasnamen').forEach(x=>str(x,150,'Aliasname'));
  return validateMetadata({...v,aliasesText:(v.aliases??[]).join('\n')},VALID_ARCHETYPES);}
function profile(v){obj(v,'Profil');return validateProfile(v);}
function entries(v,label,max=100000){const rows=Object.entries(obj(v,label));if(rows.length>max)fail(`${label}: zu viele Einträge.`);return rows;}
export function makeBackup(state, actors, worldId, worldTitle, now=new Date().toISOString()){
  return {schemaVersion:5,exported:now,world:{id:worldId??'',title:worldTitle??''},actors:actors.map(a=>({id:a.id,name:a.name})),...Object.fromEntries(BACKUP_KEYS.map(k=>[k,copy(state[k])]))};
}
export function validateBackup(input){
  const b=obj(input,'Backup');const version=int(b.schemaVersion,1,5,'Backup-Schema');
  const result={schemaVersion:version,exported:date(b.exported),world:null,actors:[],campaignYear:int(b.campaignYear,-100000,100000,'Kampagnenjahr'),customFactions:[],factionOverrides:{},ledger:{},history:[],benefitUsage:{uses:{},history:[]}};
  if(version>=4){const w=obj(b.world,'Quellwelt');result.world={id:str(w.id,200,'Welt-ID',false),title:str(w.title,300,'Welttitel',false)};
    if(typeof b.showPlayerRenown!=='boolean')fail('Ungültige Spielersichtbarkeit.');result.showPlayerRenown=b.showPlayerRenown;
    result.actors=arr(b.actors,100000,'Charakterliste').map(a=>({id:id(a.id,'Actor-ID'),name:str(a.name,300,'Charaktername')}));
    if(new Set(result.actors.map(a=>a.id)).size!==result.actors.length)fail('Doppelte Actor-ID in Charakterliste.');}
  const customIds=new Set();
  for(const f of arr(b.customFactions,100000,'Eigene Fraktionen')){obj(f,'Fraktion');const fid=factionId(f.id);if(customIds.has(fid))fail('Doppelte eigene Fraktions-ID.');customIds.add(fid);
    if(f.origin!=='custom')fail('Eigene Fraktion hat ungültige Herkunft.');const clean=normaliseFaction({...meta(f),id:fid,origin:'custom',...(f.profile?{profile:profile(f.profile)}:{})});if(!clean)fail('Ungültige eigene Fraktion.');result.customFactions.push(clean);}
  if(version>=2)for(const [fid,o] of entries(b.factionOverrides,'Profiländerungen')){factionId(fid);result.factionOverrides[fid]={...meta(o),profile:profile(o.profile)};}
  for(const [key,n] of entries(b.ledger,'Renown-Werte')){const p=key.split('::');if(p.length!==2)fail('Ungültiger Renown-Schlüssel.');id(p[0],'Actor-ID');factionId(p[1]);result.ledger[key]=int(n,0,10000,'Renown');}
  const baseEvent=e=>{obj(e,'Historieneintrag');return {actorId:id(e.actorId,'Actor-ID'),factionId:factionId(e.factionId),when:date(e.when),gm:str(e.gm,300,'GM',false)};};
  result.history=arr(b.history,600,'Renown-Historie').map(e=>{const before=int(e.before,0,10000,'Vorher'),after=int(e.after,0,10000,'Nachher'),delta=int(e.delta,-10000,10000,'Änderung');if(after-before!==delta)fail('Inkonsistente Renown-Historie.');return {...baseEvent(e),before,after,delta,reason:str(e.reason,240,'Begründung',false),...(e.batchId!==undefined?{batchId:str(e.batchId,200,'Vorgangs-ID')}: {})};});
  if(version>=3){const u=obj(b.benefitUsage,'Verbrauchsdaten');for(const [key,r] of entries(u.uses,'Verbrauchszähler')){obj(r,'Verbrauchszähler');const actorId=id(r.actorId,'Actor-ID'),fid=factionId(r.factionId),perkId=id(r.perkId,'Vorteil-ID');if(key!==usageKey(actorId,fid,perkId))fail('Inkonsistenter Verbrauchsschlüssel.');result.benefitUsage.uses[key]={actorId,factionId:fid,perkId,count:int(r.count,1,100,'Verbrauch')};}
    result.benefitUsage.history=arr(u.history,1000,'Verbrauchshistorie').map(e=>{if(!['use','restore','reset'].includes(e.action))fail('Ungültige Nutzungsaktion.');const before=int(e.before,0,100,'Vorher'),after=int(e.after,0,100,'Nachher');if((e.action==='use'&&after!==before+1)||(e.action==='restore'&&after!==before-1)||(e.action==='reset'&&after!==0))fail('Inkonsistente Verbrauchshistorie.');return {...baseEvent(e),...usageDetails(e,e.action),perkId:id(e.perkId,'Vorteil-ID'),actorName:str(e.actorName??'',300,'Charaktername',false),factionName:str(e.factionName??'',150,'Fraktionsname',false),title:str(e.title,120,'Vorteilname'),action:e.action,before,after};});}
  result.quests=version>=5?validateQuests(b.quests):[];
  return result;
}
export function referencedActors(b){return [...new Set([...Object.keys(b.ledger).map(k=>k.split('::')[0]),...b.history.map(e=>e.actorId),...Object.values(b.benefitUsage.uses).map(e=>e.actorId),...b.benefitUsage.history.map(e=>e.actorId),...b.quests.flatMap(q=>q.actorIds)])].sort();}
export function suggestMapping(b,actors,worldId){const map={};const names=new Map(b.actors.map(a=>[a.id,a.name]));const same=b.world?.id&&b.world.id===worldId;for(const old of referencedActors(b)){const name=names.get(old),byId=actors.find(a=>a.id===old),matches=name?actors.filter(a=>a.name.trim().toLowerCase()===name.trim().toLowerCase()):[];
  map[old]=(same||b.schemaVersion<4)&&byId?byId.id:matches.length===1?matches[0].id:'';}return map;}
export function planRestore(b,mapping,actors,baseFactions,current){
  const available=new Set(actors.map(a=>a.id)),mapped=new Set(),skips=[];
  for(const old of referencedActors(b)){const target=Object.hasOwn(mapping,old)?mapping[old]:'';if(target==='@skip'){skips.push(old);continue;}if(!available.has(target))fail(`Charakter ${old}: Ziel wählen oder ausdrücklich überspringen.`);if(mapped.has(target))fail('Ein Zielcharakter darf nur einmal zugeordnet werden.');mapped.add(target);}
  const fids=new Set(baseFactions.map(f=>f.id));for(const f of b.customFactions){if(fids.has(f.id))fail(`Eigene Fraktion kollidiert mit Katalog-ID: ${f.id}`);fids.add(f.id);}
  const missing=new Set();const check=f=>{if(!fids.has(f))missing.add(f);};
  Object.keys(b.factionOverrides).forEach(check);
  const next={customFactions:copy(b.customFactions),factionOverrides:copy(b.factionOverrides),ledger:{},history:[],benefitUsage:{uses:{},history:[]},campaignYear:b.campaignYear,showPlayerRenown:b.schemaVersion>=4?b.showPlayerRenown:current.showPlayerRenown};
  let dropped=0;const remap=e=>{const target=mapping[e.actorId];if(target==='@skip'){dropped++;return null;}check(e.factionId);return {...e,actorId:target};};
  for(const [key,n] of Object.entries(b.ledger)){const [actorId,fid]=key.split('::');const r=remap({actorId,factionId:fid});if(r)next.ledger[`${r.actorId}::${fid}`]=n;}
  for(const e of b.history){const r=remap(e);if(r)next.history.push(r);}
  for(const e of Object.values(b.benefitUsage.uses)){const r=remap(e);if(r)next.benefitUsage.uses[usageKey(r.actorId,r.factionId,r.perkId)]=r;}
  for(const e of b.benefitUsage.history){const r=remap(e);if(r)next.benefitUsage.history.push(r);}
  next.quests=b.quests.map(q=>{q.rewards.forEach(r=>check(r.factionId));return {...copy(q),actorIds:q.actorIds.flatMap(old=>{if(mapping[old]==='@skip'){dropped++;return [];}return [mapping[old]];})};});
  if(missing.size)fail(`Fraktionen fehlen im Zielkatalog: ${[...missing].slice(0,12).join(', ')}${missing.size>12?' …':''}. Gleiche Katalogversion installieren.`);
  return {next,dropped,skips,counts:backupCounts(next)};
}
export function backupCounts(s){return {custom:s.customFactions.length,overrides:Object.keys(s.factionOverrides).length,scores:Object.keys(s.ledger).length,history:s.history.length,uses:Object.keys(s.benefitUsage.uses).length,usageHistory:s.benefitUsage.history.length,quests:s.quests.length};}
// Foundry settings are not transactional. Attempt to roll back every attempted write on error.
export async function restoreSettings(next,{read,write,expected,canWrite=()=>true}){
  if(!canWrite())fail('Nur die Spielleitung darf Backups einspielen.');
  const before=Object.fromEntries(BACKUP_KEYS.map(k=>[k,copy(read(k))]));
  if(expected!==JSON.stringify(before))fail('Welt-Daten wurden inzwischen geändert. Backup erneut prüfen.');
  const attempted=[];
  try{for(const key of BACKUP_KEYS){if(!canWrite())fail('Keine Schreibberechtigung.');if(JSON.stringify(before[key])===JSON.stringify(next[key]))continue;attempted.push(key);await write(key,copy(next[key]));}}
  catch(e){const failures=[];for(const key of attempted.reverse())try{await write(key,before[key]);}catch{failures.push(key);}
    fail(failures.length?`Import fehlgeschlagen: ${e.message}. Rollback fehlgeschlagen für ${failures.join(', ')}. Sicherung verwenden!`:`Import fehlgeschlagen: ${e.message}. Vorherige Einstellungen wiederhergestellt.`);}
}
