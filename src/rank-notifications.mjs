import { rankFor, rewardsFor } from './core.mjs';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
// Only explicit, committed awards are passed here; never listen to settings changes.
export function promotionRows(rows,factions,actors){
 const fs=new Map(factions.map(f=>[f.id,f])), as=new Map(actors.map(a=>[a.id,a]));
 return rows.flatMap(r=>{
  const faction=fs.get(r.factionId),actor=as.get(r.actorId);
  if(!actor||!faction||!Number.isFinite(r.before)||!Number.isFinite(r.after)||r.after<=r.before)return [];
  const old=rankFor(r.before,faction),next=rankFor(r.after,faction);
  if(next.index<=old.index)return [];
  return [{actor,faction,before:r.before,after:r.after,oldRank:old.title,newRank:next.title,perks:rewardsFor(faction,r.after).filter(p=>p.threshold>r.before&&p.unlocked)}];
 });
}
export function recipients(actor,users,mode,showPlayers,gmId){
 if(mode==='off')return null;
 if(mode==='public'&&showPlayers)return [];
 const ids=new Set(gmId?[gmId]:[]);
 for(const user of users){
  if(user.isGM||(mode==='owners'&&showPlayers&&actor.testUserPermission?.(user,'OWNER')))if(user.id)ids.add(user.id);
 }
 // An empty whisper array would make the message public. Fail closed.
 return ids.size?[...ids]:null;
}
export function promotionContent(p){
 const perks=p.perks.length?`<p><strong>Neu freigeschaltete Privilegien</strong></p><ul>${p.perks.map(b=>`<li><strong>${esc(b.title)}</strong>: ${esc(b.description)}</li>`).join('')}</ul>`:'<p>Keine zusätzlichen Privilegien auf dieser Stufe.</p>';
 return `<div class="frn-rank-chat"><h3>Rangaufstieg</h3><p><strong>${esc(p.actor.name)}</strong> · ${esc(p.faction.name)}</p><p>${esc(p.oldRank)} → <strong>${esc(p.newRank)}</strong></p><p>Renown: ${p.before} → ${p.after}</p>${perks}</div>`;
}
// Chat is a secondary effect. A failed message must never turn a committed award into a failed award.
export async function publishPromotions({rows,factions,actors,users,mode,showPlayers,gmId,create}){
 if(mode==='off')return {sent:0,failed:0};
 let sent=0,failed=0;
 for(const p of promotionRows(rows,factions,actors)){
  try{
   const whisper=recipients(p.actor,users,mode,showPlayers,gmId);
   if(whisper===null)throw Error('Keine sicheren Empfänger');
   await create({speaker:{alias:'Faerûn Renown'},content:promotionContent(p),whisper});sent++;
  }catch(e){failed++;console.warn('Faerûn Renown: Rangnachricht fehlgeschlagen',e);}
 }
 return {sent,failed};
}
