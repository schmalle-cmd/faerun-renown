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
  const counts={active:0,historical:0,future:0,unverified:0,evidence:0,assumed:0,inferred:0};
  for(const f of factions){counts[statusFn(f,year)]++;if(f.historyEvidence)counts.evidence++;if(f.metadataInference&&!f.edited)counts.inferred++;if(assumedContinuity(f,year,statusFn))counts.assumed++;}
  return counts;
}

// Machine-derived metadata is not a historical source or a confirmed status.
export function applyInferredMetadata(records, inferred={}, curated={}, reviewed={}) {
  const types=new Set(['general','intrigue','military','magic','nature','faith','trade','criminal','noble','scholarly','mercenary','cult']);
  return records.map(f=>{
    if(Object.hasOwn(curated??{},f.id)||Object.hasOwn(reviewed??{},f.id)||f.origin==='custom')return f;
    const e=Object.hasOwn(inferred??{},f.id)?inferred[f.id]:null;
    if(!e||e.name!==f.name||!/^https:\/\/forgottenrealms\.fandom\.com\/wiki\//.test(e.sourceUrl??''))return f;
    const patch={};
    if((!f.region||f.region==='Unbekannt')&&typeof e.region==='string'&&e.region.trim())patch.region=e.region.trim().slice(0,100);
    if((!f.archetype||f.archetype==='general')&&types.has(e.archetype))patch.archetype=e.archetype;
    const nobleContinuity=e.nobleContinuity===true&&(patch.archetype??f.archetype)==='noble'&&(f.status1492??'unverified')==='unverified'&&f.endDR==null&&(f.startDR==null||f.startDR<=1492);
    if(!Object.keys(patch).length&&!nobleContinuity)return f;
    return {...f,...patch,metadataInference:{nobleContinuity,url:e.sourceUrl, note:nobleContinuity?'Kampagnenannahme: identifiziertes Adelshaus ohne erkannte Gegenhinweise; Fortbestand nicht historisch bestätigt.':'Region oder Typ aus Wiki-Kategorien abgeleitet; historischer Status unverändert.'}};
  });
}
export function assumedContinuity(f,year,statusFn){return year===1492&&!f.edited&&(f.metadataInference?.nobleContinuity===true||Boolean(f.metadataInference?.institutionContinuity))&&statusFn(f,year)==='active';}

// Separate overlay: cannot be erased by rebuilding the older metadata overlay.
export function applyInstitutionContinuity(records, institutions={}, curated={}, reviewed={}) {
  const types={church:'faith', guild:'trade', merchant:'trade'};
  const labels={church:'Kirche',guild:'Handwerks-/Handelsgilde',merchant:'Handelsorganisation'};
  return records.map(f=>{
    if(Object.hasOwn(curated??{},f.id)||Object.hasOwn(reviewed??{},f.id)||f.origin==='custom'||f.edited||f.historyEvidence||f.metadataInference?.nobleContinuity) return f;
    const e=Object.hasOwn(institutions??{},f.id)?institutions[f.id]:null;
    if(!e||e.name!==f.name||!Object.hasOwn(types,e.kind)||!/^https:\/\/forgottenrealms\.fandom\.com\/wiki\//.test(e.sourceUrl??'')||typeof e.basis!=='string'||!e.basis.trim())return f;
    if((f.status1492??'unverified')!=='unverified'||f.endDR!=null||(f.startDR!=null&&f.startDR>1492))return f;
    if(f.archetype&&f.archetype!=='general'&&f.archetype!==types[e.kind])return f;
    return {...f,archetype:types[e.kind],metadataInference:{...f.metadataInference,institutionContinuity:e.kind,url:e.sourceUrl,note:`Kampagnenannahme: ${labels[e.kind]} ohne bestätigten Untergang. ${e.basis.slice(0,350)} Kein historischer Nachweis für 1492 DR.`}};
  });
}
