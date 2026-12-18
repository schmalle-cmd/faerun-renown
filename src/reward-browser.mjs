import {REGIONAL_REWARDS} from "./regional-rewards.mjs";
import {rewardsFor,rankFor} from './core.mjs';
import {PROFILES} from './profiles.mjs';
import {decorateBenefit,usagePolicy,USAGE_MODES} from './usage.mjs';

const statuses = {available:'Verfügbar',spent:'Verbraucht',locked:'Gesperrt'};
const fold = text => String(text).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('ß','ss');
const byName = (a,b) => a.name.localeCompare(b.name,'de');
const options = (pairs,current) => pairs.map(([value,label])=>({value,label,selected:value===current}));

// Only traverse recorded relationships. Preview profiles once, never per actor.
export function rewardBrowser(actors,factions,ledger,usage,filters={},showAll=false) {
  const {catalog=false,actorId='',factionId='',status='',type='',mode='',query=''}=filters;
  const roster=actors.filter(a=>a.type==='character'&&!a.pack&&(showAll||a.assignedToPlayer)).sort(byName);
  const people=new Map(roster.map(a=>[a.id,a]));
  const index=new Map(factions.map(f=>[f.id,f]));
  const choices=new Map(), types=new Set(), rows=[];
  const words=fold(query).trim().split(/\s+/).filter(Boolean);
  const counts={available:0,spent:0,locked:0};
  function add(f,actor,points) {
    choices.set(f.id,f);
    const rank=actor ? rankFor(points,f).title : '';
    for (const perk of rewardsFor(f,points)) {
      types.add(perk.type);
      if ((actorId&&actor&&actor.id!==actorId)||(factionId&&f.id!==factionId)||(type&&perk.type!==type)) continue;
      const policy=usagePolicy(perk);
      if (mode&&policy.usageMode!==mode) continue;
      if (words.length) {
        const haystack=fold([actor?.name,f.name,...(f.aliases??[]),perk.title,perk.description,perk.type,rank].join(' '));
        if (!words.every(word=>haystack.includes(word))) continue;
      }
      const view=actor ? decorateBenefit(perk,usage,actor.id,f.id) : perk;
      const state=catalog?'preview':!perk.unlocked?'locked':view.spent?'spent':'available';
      if (!catalog) {
        counts[state]++;
        if (status&&status!==state) continue;
      }
      rows.push({...view,actorName:actor?.name,factionName:f.name,factionId:f.id,rank,points,state,
        label:statuses[state]??'Vorschau',missing:state==='locked'?perk.threshold-points:0,
        cadence:USAGE_MODES[policy.usageMode],canRestore:!!actor&&perk.unlocked&&view.canRestore});
    }
  }
  if (catalog) {
    for (const f of factions) if (Object.hasOwn(PROFILES,f.id)||Object.hasOwn(REGIONAL_REWARDS,f.id)||f.profile) add(f,null,0);
  } else {
    for (const [key,value] of Object.entries(ledger??{})) {
      const [a,id,extra]=key.split('::'), points=Math.trunc(Number(value));
      if (extra===undefined&&people.has(a)&&index.has(id)&&Number.isFinite(points)&&points>0)
        add(index.get(id),people.get(a),points);
    }
  }
  rows.sort((a,b)=>(a.actorName??'').localeCompare(b.actorName??'','de')||
    a.factionName.localeCompare(b.factionName,'de')||a.threshold-b.threshold);
  const size=20, pages=Math.max(1,Math.ceil(rows.length/size));
  const page=Math.min(pages-1,Math.max(0,filters.page||0));
  return {catalog,showAll,query,counts,total:rows.length,page,pageNumber:page+1,pages,
    prev:page>0,next:page+1<pages,items:rows.slice(page*size,(page+1)*size),
    actors:options(roster.map(a=>[a.id,a.name]),actorId),
    factions:options([...choices.values()].sort(byName).map(f=>[f.id,f.name]),factionId),
    types:options([...types].sort().map(t=>[t,t]),type),
    modes:options(Object.entries(USAGE_MODES),mode),statuses:options(Object.entries(statuses),status)};
}
