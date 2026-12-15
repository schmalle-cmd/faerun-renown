// World-level usage tracking, independent of the Renown ledger and Actor data.
export const USAGE_MODES = Object.freeze({permanent:'Ohne Zähler',adventure:'Pro Abenteuer',manual:'Manueller Reset',once:'Einmalig'});
export function usagePolicy(perk) {
  const text=String(perk.description??'');
  const inferred=/\beinmal\s+(?:pro|je)\s+abenteuer\b/i.test(text)?'adventure':/\beinmal\s+(?:pro|je)\s+reise\b/i.test(text)?'manual':'permanent';
  const mode=Object.hasOwn(USAGE_MODES,perk.usageMode)?perk.usageMode:inferred;
  const raw=Number(perk.usageLimit??1);
  return {usageMode:mode,usageLimit:mode==='once'||mode==='permanent'?1:Number.isInteger(raw)&&raw>=1&&raw<=100?raw:1};
}
export function usageKey(actorId,factionId,perkId){return JSON.stringify([actorId,factionId,perkId]);}
export function decorateBenefit(perk,state,actorId,factionId){
  const policy=usagePolicy(perk), tracked=policy.usageMode!=='permanent';
  const used=tracked?Math.max(0,Math.trunc(Number(state?.uses?.[usageKey(actorId,factionId,perk.id)]?.count)||0)):0;
  const remaining=tracked?Math.max(0,policy.usageLimit-used):null;
  return {...perk,...policy,actorId,factionId,tracked,used,remaining,spent:tracked&&remaining===0,
    canUse:!!actorId&&perk.unlocked&&tracked&&remaining>0,canRestore:!!actorId&&tracked&&used>0,
    usageLabel:tracked?`${remaining}/${policy.usageLimit} verfügbar · ${USAGE_MODES[policy.usageMode]}`:USAGE_MODES.permanent};
}
const withHistory=(state,uses,events)=>({uses,history:[...(state?.history??[]),...events].slice(-1000)});
// Shared by the live ledger and the schema-5 backup reader.
export function usageDetails({note,amountGP},action) {
  const details = {};
  if (note !== undefined) {
    if (typeof note !== 'string' || note.length>500) throw new Error('Ungültige Notiz (max. 500 Zeichen).');
    if (note.trim()) details.note = note.trim();
  }
  if (amountGP !== undefined) {
    if (action !== 'use' || !Number.isFinite(amountGP) || amountGP<=0 || Number(amountGP.toFixed(2))!==amountGP)
      throw new Error('Ungültiger GP-Betrag. Höchstens zwei Nachkommastellen.');
    details.amountGP = amountGP;
  }
  return details;
}

export function changeUsage(state,{actorId,factionId,perk,action,when,gm,actorName,factionName,details={}}){
  if(!actorId||!factionId||!perk?.id)throw new Error('Vorteil nicht gefunden.');
  const view=decorateBenefit(perk,state,actorId,factionId);
  if(!view.tracked)throw new Error('Dieser Vorteil hat keinen Verbrauchszähler.');
  if(action==='use'&&!view.canUse)throw new Error('Vorteil gesperrt oder bereits verbraucht.');
  if(action==='restore'&&!view.canRestore)throw new Error('Kein Verbrauch zum Zurücknehmen.');
  if(!['use','restore'].includes(action))throw new Error('Unbekannte Aktion.');
  const key=usageKey(actorId,factionId,perk.id), count=view.used+(action==='use'?1:-1);
  const uses={...(state?.uses??{})};
  if(count===0)delete uses[key];else uses[key]={actorId,factionId,perkId:perk.id,count};
  const event={...usageDetails(details,action),actorId,factionId,perkId:perk.id,actorName,factionName,title:perk.title,action,before:view.used,after:count,when,gm};
  return withHistory(state,uses,[event]);
}
// Only reset records whose CURRENT policy is adventure (including currently locked benefits).
export function resetAdventure(state,actorIds,resolve,meta={}){
  const scope=new Set(actorIds), uses={...(state?.uses??{})},events=[];
  for(const [key,record] of Object.entries(uses)){
    if(!scope.has(record.actorId))continue;
    const perk=resolve(record.actorId,record.factionId,record.perkId);
    if(!perk||usagePolicy(perk).usageMode!=='adventure')continue;
    delete uses[key];
    events.push({...meta,actorId:record.actorId,factionId:record.factionId,perkId:record.perkId,title:perk.title,actorName:perk.actorName,factionName:perk.factionName,action:'reset',before:record.count,after:0});
  }
  return {state:withHistory(state,uses,events),count:events.length};
}
