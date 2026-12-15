// Evidence overlays are separate from catalog and world overrides. Never add or remove a faction.
const fields=['status1492','startDR','endDR','region','archetype'];
export function applyHistoricalEvidence(records, curated={}, reviewed={}) {
  return records.map(f=>{
    const e=Object.hasOwn(reviewed??{},f.id)?{...curated?.[f.id],...reviewed[f.id]}:Object.hasOwn(curated??{},f.id)?curated[f.id]:null;
    if(!e || typeof e!=='object' || !['active','historical','unverified'].includes(e.status1492) || typeof e.evidenceNote!=='string' || !e.evidenceNote.trim() || !/^https:\/\//.test(e.evidenceUrl??'')) return f;
    const patch=Object.fromEntries(fields.filter(k=>Object.hasOwn(e,k)).map(k=>[k,e[k]]));
    const out={...f,...patch};
    if(out.startDR!=null&&out.endDR!=null&&out.startDR>out.endDR)return f;
    return {...out,historyEvidence:{note:e.evidenceNote.slice(0,400),url:e.evidenceUrl.slice(0,1000),kind:Object.hasOwn(reviewed??{},f.id)?'reviewed':'curated'}};
  });
}
export function historicalSummary(factions,year,statusFn){
  const counts={active:0,historical:0,future:0,unverified:0,evidence:0};
  for(const f of factions){counts[statusFn(f,year)]++;if(f.historyEvidence)counts.evidence++;}
  return counts;
}
