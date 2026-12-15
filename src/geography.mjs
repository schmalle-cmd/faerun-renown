// Geographic hints from wiki categories are not proof of present-day activity.
// A DAG permits overlapping regions without forcing a single political boundary.
const key = s => String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'").trim().toLowerCase().replace(/^the\s+/,'').replace(/\s+/g,' ');
export function createGeography(nodes={}) {
  const names=Object.keys(nodes), canonical=new Map(), closure=new Map();
  for(const name of names) for(const alias of [name,...(nodes[name].aliases??[])]){
    const k=key(alias);if(canonical.has(k)&&canonical.get(k)!==name)canonical.set(k,null);else if(!canonical.has(k))canonical.set(k,name);
  }
  const resolve=s=>canonical.get(key(s))??null;
  function ancestors(name,trail=new Set()){
    if(closure.has(name))return closure.get(name);
    if(trail.has(name))throw new Error(`Geography cycle: ${name}`);
    const result=new Set([name]);
    for(const parent of nodes[name]?.parents??[]){
      if(!Object.hasOwn(nodes,parent))throw new Error(`Unknown geography parent: ${parent}`);
      for(const p of ancestors(parent,new Set([...trail,name])))result.add(p);
    }
    closure.set(name,result);return result;
  }
  for(const name of names)ancestors(name);
  const below=(a,b)=>a===b||ancestors(a).has(b);
  const deepest=xs=>xs.filter(a=>!xs.some(b=>a!==b&&below(b,a)));
  const unique=xs=>[...new Set(xs)];
  function narrow(xs){
    const leaves=deepest(unique(xs));
    if(leaves.length===1)return leaves[0];
    if(!leaves.length)return null;
    const shared=[...ancestors(leaves[0])].filter(n=>leaves.every(x=>below(x,n))&&['local','city','district'].includes(nodes[n]?.level));
    const common=deepest(shared);return common.length===1?common[0]:null;
  }
  function enrich(f,hint){
    const direct=String(f.region??'Unbekannt');
    const base=unique(direct.split(/\s+\/\s+/).map(resolve).filter(Boolean));
    const allow=!f.edited&&f.origin!=='custom'&&hint?.name===f.name&&/^https:\/\/forgottenrealms\.fandom\.com\/wiki\//.test(hint.sourceUrl??'');
    const recognized=allow?unique((hint.candidates??[]).map(resolve).filter(Boolean)):[];
    let primary=base.length===1?base[0]:null;
    let anchors=base;
    let inferred=false, ambiguous=false;
    // Never narrow a manually edited or custom region. Curated/explicit regions
    // remain the authoritative anchor; refine only by compatible category hints.
    if(allow&&recognized.length){
      if(!base.length&&key(direct)==='unbekannt'){
        const candidate=narrow(recognized);
        if(candidate){primary=candidate;anchors=[candidate];inferred=true;}else ambiguous=true;
      }else if(base.length===1){
        const compatible=recognized.filter(n=>below(n,primary)||below(primary,n));
        const conflict=recognized.some(n=>!compatible.includes(n));
        if(!conflict&&compatible.length){const candidate=narrow([primary,...compatible]);if(candidate&&below(candidate,primary)&&candidate!==primary){primary=candidate;anchors=[candidate];inferred=true;}}
        else if(conflict)ambiguous=true;
      }
    }
    const memberships=unique(anchors.flatMap(n=>[...ancestors(n)]));
    const path=[];
    if(primary){let p=primary;while(p){path.unshift(p);p=nodes[p]?.parents?.[0];}}
    const label=primary??direct;
    return {...f,geography:{primary,label,path:path.join(' › '),memberships,inferred,ambiguous,candidates:ambiguous?recognized:[],sourceUrl:allow?hint.sourceUrl:''}};
  }
  function options(factions,current='any'){
    const counts=new Map();const bump=n=>counts.set(n,(counts.get(n)??0)+1);
    for(const f of factions){const values=new Set(f.geography?.memberships??[]);if(!values.size)values.add(f.region);for(const n of values)bump(n);}
    const children=new Map();for(const n of counts.keys()){const parent=nodes[n]?.parents?.[0]??null;if(!children.has(parent))children.set(parent,[]);children.get(parent).push(n);}
    const result=[{value:'any',label:'Alle Regionen',selected:current==='any'}];
    const seen=new Set();function visit(n,depth){if(seen.has(n))return;seen.add(n);result.push({value:n,label:`${'  '.repeat(depth)}${depth?'↳ ':''}${n} (${counts.get(n)})`,selected:current===n});for(const c of (children.get(n)??[]).sort((a,b)=>a.localeCompare(b,'de')))visit(c,depth+1);}
    for(const n of (children.get(null)??[]).sort((a,b)=>a.localeCompare(b,'de')))visit(n,0);
    for(const n of [...counts.keys()].sort((a,b)=>a.localeCompare(b,'de')))visit(n,0);
    return result;
  }
  return {resolve,ancestors,enrich,options};
}
export function matchesRegion(f,region){return region==='any'||(f.geography?.memberships?.length ? f.geography.memberships.includes(region) : f.region===region);}
export function geographySummary(factions){return {located:factions.filter(f=>f.geography?.primary||f.geography?.memberships?.length).length,inferred:factions.filter(f=>f.geography?.inferred).length,ambiguous:factions.filter(f=>f.geography?.ambiguous).length};}
