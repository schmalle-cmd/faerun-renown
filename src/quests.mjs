import {planGroupAward,groupHistory} from './group-award.mjs';
const fail=m=>{throw new Error(m);};
const text=(v,max,label,required=true)=>{if(typeof v!=='string'||v.length>max||(required&&!v.trim()))fail(`${label}: ungültiger Text.`);return v.trim();};
const id=(v,label)=>{if(typeof v!=='string'||!/^[a-zA-Z0-9_-]{1,110}$/.test(v)||['__proto__','constructor','prototype'].includes(v))fail(`${label}: ungültige ID.`);return v;};
const date=(v)=>{if(typeof v!=='string'||v.length>100||!Number.isFinite(Date.parse(v)))fail('Ungültiger Zeitpunkt.');return v;};
export function validateQuest(q){
  if(!q||typeof q!=='object'||Array.isArray(q))fail('Ungültiger Auftrag.');
  const status=q.status??'planned';if(!['planned','completed','cancelled'].includes(status))fail('Ungültiger Auftragsstatus.');
  if(!Array.isArray(q.rewards)||!q.rewards.length||q.rewards.length>20)fail('1–20 Fraktionsänderungen erforderlich.');
  const rewards=q.rewards.map(r=>{const factionId=id(r?.factionId,'Fraktion');if(!Number.isInteger(r.delta)||!r.delta||Math.abs(r.delta)>20)fail('Renown je Fraktion: ganze Zahl von -20 bis +20, ohne 0.');return {factionId,delta:r.delta,reason:text(r.reason??'',140,'Begründung',false)};});
  if(new Set(rewards.map(r=>r.factionId)).size!==rewards.length)fail('Jede Fraktion darf nur einmal vorkommen.');
  const actorIds=q.actorIds??[];if(!Array.isArray(actorIds)||actorIds.length>1000)fail('Ungültige Teilnehmerliste.');actorIds.forEach(a=>id(a,'Charakter'));if(new Set(actorIds).size!==actorIds.length)fail('Doppelte Teilnehmer.');
  if(status!=='completed'&&actorIds.length)fail('Nur abgeschlossene Aufträge enthalten Teilnehmer.');
  const closedAt=status==='planned'?null:date(q.closedAt);
  return {id:id(q.id,'Auftrag'),title:text(q.title,90,'Titel'),description:text(q.description??'',2000,'Notizen',false),status,rewards,actorIds:[...actorIds],createdAt:date(q.createdAt),closedAt};
}
export function validateQuests(list){if(!Array.isArray(list)||list.length>2000)fail('Ungültige Auftragsliste (max. 2000).');const result=list.map(validateQuest);if(new Set(result.map(q=>q.id)).size!==result.length)fail('Doppelte Auftrags-ID.');return result;}
export function planQuest({quest,actorIds,actors,factions,ledger,history,when,gm}){
  const q=validateQuest(quest);if(q.status!=='planned')fail('Auftrag ist bereits abgeschlossen oder abgebrochen.');
  if(!actorIds.length)fail('Bitte Teilnehmer auswählen.');
  let next={...ledger},events=[...history];const rows=[];
  for(const reward of q.rewards){const faction=factions.find(f=>f.id===reward.factionId);if(!faction)fail(`Fraktion fehlt: ${reward.factionId}`);
    const plan=planGroupAward({ledger:next,actors,faction,actorIds,delta:reward.delta,reason:[q.title,reward.reason||'Auftrag abgeschlossen'].join(' – ').slice(0,240)});
    next=plan.next;events=groupHistory(events,plan,{when,gm,batchId:q.id});rows.push(...plan.rows.map(r=>({...r,factionName:faction.name})));}
  const closed=validateQuest({...q,status:'completed',actorIds:[...new Set(actorIds)],closedAt:when});
  return {ledger:next,history:events,quest:closed,rows,changed:rows.filter(r=>r.delta!==0).length};
}
// Foundry settings have no multi-document transaction. Check stale state, then attempt rollback on failure.
export async function commitQuest(next,{read,write,expected,canWrite=()=>true}){
  const keys=['ledger','history','quests'];const copy=v=>JSON.parse(JSON.stringify(v));
  if(!canWrite())fail('Nur die Spielleitung darf Aufträge verbuchen.');
  const before=Object.fromEntries(keys.map(k=>[k,copy(read(k))]));
  if(JSON.stringify(before)!==expected)fail('Daten wurden inzwischen geändert. Bitte erneut prüfen.');
  const attempted=[];
  try{for(const key of keys){if(!canWrite())fail('Keine Schreibberechtigung.');if(JSON.stringify(before[key])===JSON.stringify(next[key]))continue;attempted.push(key);await write(key,copy(next[key]));}}
  catch(e){const failures=[];for(const k of attempted.reverse())try{await write(k,before[k]);}catch{failures.push(k);}
    fail(failures.length?`Verbuchung fehlgeschlagen: ${e.message}. Rollback fehlgeschlagen (${failures.join(', ')}). NICHT erneut verbuchen; Backup prüfen!`:`Verbuchung fehlgeschlagen: ${e.message}. Vorherige Daten wiederhergestellt.`);}
}
