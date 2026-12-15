import { rankFor, updateRenown } from './core.mjs';

// Pure calculation: no writes, and no mutations of the input ledger or roster.
export function planGroupAward({ledger={}, actors=[], faction, actorIds=[], delta, reason}) {
  if (!faction?.id) throw new Error('Bitte eine Fraktion auswählen.');
  if (!Number.isInteger(delta) || delta < -20 || delta > 20 || delta === 0) throw new Error('Nur ganze Renown-Werte von -20 bis +20, ohne 0.');
  const text=String(reason??'').trim();
  if (!text || text.length>240) throw new Error('Bitte eine Begründung mit 1–240 Zeichen angeben.');
  const roster=new Map(actors.filter(a=>a.type==='character'&&!a.pack).map(a=>[a.id,a]));
  const ids=[...new Set(actorIds)];
  if (!ids.length) throw new Error('Bitte mindestens einen Charakter auswählen.');
  if(ids.some(id=>!roster.has(id))) throw new Error('Ein ausgewählter Charakter ist nicht mehr vorhanden. Bitte Auswahl prüfen.');
  let next={...ledger};
  const rows=[];
  for(const id of ids){
    const actor=roster.get(id), key=`${id}::${faction.id}`;
    const before=Math.max(0,Math.trunc(Number(ledger[key])||0));
    const after=Math.max(0,Math.min(10000,before+delta));
    const oldRank=rankFor(before,faction), newRank=rankFor(after,faction);
    const row={actorId:id,actorName:actor.name,factionId:faction.id,before,after,delta:after-before,oldRank:oldRank.title,newRank:newRank.title,rankChanged:oldRank.index!==newRank.index};
    rows.push(row);
    if(after!==before) next=updateRenown(next,id,faction.id,delta).next;
  }
  return {next,rows,changed:rows.filter(r=>r.delta!==0),reason:text};
}

export function groupHistory(history,plan,{when,gm,batchId}) {
  return [...history,...plan.changed.map(({actorId,factionId,before,after,delta})=>({actorId,factionId,before,after,delta,reason:plan.reason,when,gm,batchId}))].slice(-600);
}
