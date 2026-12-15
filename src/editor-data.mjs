import { usagePolicy, USAGE_MODES } from "./usage.mjs";
// World-specific overrides are deliberately separate from bundled and imported catalogs.
const string = (v, max, label, required=true) => {
  const s=String(v??'').trim();
  if ((required && !s) || s.length>max) throw new Error(`${label}: ${required?'1–':'max. '}${max} Zeichen erforderlich.`);
  return s;
};
const integer = (v,min,max,label) => {
  const n=Number(v);
  if (v===null || v===undefined || String(v).trim()==='' || !Number.isInteger(n) || n<min || n>max) throw new Error(`${label}: ganze Zahl zwischen ${min} und ${max} erforderlich.`);
  return n;
};
const rows=(v,max,label,min=0)=>{
  if(!Array.isArray(v)||v.length<min||v.length>max) throw new Error(`${label}: ${min}–${max} Einträge erlaubt.`);
  return v;
};
export function validateProfile(p) {
  if (!p || typeof p!=='object') throw new Error('Profil fehlt.');
  const ranks=rows(p.ranks,30,'Ränge',1).map((r,i)=>({threshold:integer(r.threshold,0,10000,`Rang ${i+1}`),title:string(r.title,120,`Rangname ${i+1}`)})).sort((a,b)=>a.threshold-b.threshold);
  if(ranks[0].threshold!==0 || new Set(ranks.map(r=>r.threshold)).size!==ranks.length) throw new Error('Ränge benötigen genau eine Schwelle 0 und eindeutige Schwellenwerte.');
  const perks=rows(p.perks,50,'Vorteile').map((r,i)=>{
    const id=r.id==null?`legacy-${i}`:string(r.id,100,`Vorteil-ID ${i+1}`);
    if(!/^[a-zA-Z0-9_-]+$/.test(id))throw new Error('Ungültige Vorteil-ID.');
    const base={id,threshold:integer(r.threshold,1,10000,`Vorteil ${i+1}`),title:string(r.title,120,`Vorteilname ${i+1}`),description:string(r.description,2000,`Beschreibung ${i+1}`),type:string(r.type,60,`Vorteiltyp ${i+1}`)};
    if(r.usageMode!=null&&!Object.hasOwn(USAGE_MODES,r.usageMode))throw new Error('Ungültiger Verbrauchstyp.');
    const policy=usagePolicy({...base,usageMode:r.usageMode,usageLimit:r.usageLimit});
    if(['adventure','manual'].includes(policy.usageMode)&&r.usageLimit!=null)policy.usageLimit=integer(r.usageLimit,1,100,`Nutzungen Vorteil ${i+1}`);
    return {...base,...policy};
  }).sort((a,b)=>a.threshold-b.threshold);
  if(new Set(perks.map(p=>p.id)).size!==perks.length)throw new Error('Vorteil-IDs müssen eindeutig sein.');
  if(perks.some(p=>!ranks.some(r=>r.threshold===p.threshold))) throw new Error('Jeder Vorteil muss einer vorhandenen positiven Rangschwelle entsprechen.');
  const rules=rows(p.rules,50,'Vergaberegeln').map((r,i)=>({delta:integer(r.delta,-20,20,`Regel ${i+1}`),title:string(r.title,120,`Regelname ${i+1}`),reason:string(r.reason,240,`Begründung ${i+1}`),origin:'Homebrew'}));
  if(rules.some(r=>!r.delta)) throw new Error('Eine Vergaberegel darf nicht 0 Renown vergeben.');
  return {ranks,perks,rules,downtime:p.downtime===true};
}
export function validateMetadata(d,archetypes) {
  const name=string(d.name,150,'Name');
  const region=string(d.region,100,'Region');
  if(!archetypes.includes(d.archetype)) throw new Error('Unbekannter Organisationstyp.');
  if(!['active','historical','unverified'].includes(d.status1492)) throw new Error('Ungültiger Status.');
  const year=(v,label)=> v==null||String(v).trim()===''?null:integer(v,-100000,100000,label);
  const startDR=year(d.startDR,'Gründungsjahr'),endDR=year(d.endDR,'Endjahr');
  if(startDR!==null&&endDR!==null&&startDR>endDR) throw new Error('Das Endjahr darf nicht vor der Gründung liegen.');
  const sourceUrl=string(d.sourceUrl,1000,'Quell-URL',false);
  if(sourceUrl){let u;try{u=new URL(sourceUrl);}catch{throw new Error('Ungültige Quell-URL.');}if(u.protocol!=='https:')throw new Error('Quell-URL muss HTTPS verwenden.');}
  const aliases=String(d.aliasesText??'').split('\n').map(a=>a.trim()).filter(Boolean);
  if(aliases.length>20 || aliases.some(a=>a.length>150)) throw new Error('Maximal 20 Aliasnamen mit je 150 Zeichen.');
  return {name,region,archetype:d.archetype,status1492:d.status1492,startDR,endDR,sourceUrl,aliases:[...new Set(aliases)],note:string(d.note,400,'Notiz',false)};
}
export function applyOverrides(factions,overrides,normalise) {
  return factions.map(f=>{
    const o=Object.hasOwn(overrides??{},f.id)?overrides[f.id]:null;
    if(!o || typeof o!=='object')return f;
    const edited=normalise({...f,...o,id:f.id,origin:f.origin});
    return edited?{...edited,edited:true}:f;
  }).sort((a,b)=>a.name.localeCompare(b.name,'de'));
}
