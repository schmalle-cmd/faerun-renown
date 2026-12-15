#!/usr/bin/env python3
"""Local metadata scan. Never stores wiki article prose or automatically asserts canon history."""
import argparse, csv, json, re, time
from collections import Counter
from pathlib import Path
from urllib.parse import urlencode, quote
from urllib.request import Request, urlopen
from review_history import API, catalog, load, atomic, hints

NOBLE_REGIONS={'waterdhavian houses':'Waterdeep','baldurian patriar families':"Baldur's Gate",'houses of menzoberranzan':'Menzoberranzan'}
NOBLE_CATS={'noble houses','noble families',*NOBLE_REGIONS}
TYPE_CATS={'mercenary companies':'mercenary','thieves\' guilds':'criminal','criminal organizations':'criminal','religious organizations':'faith','military organizations':'military','magical organizations':'magic','merchant organizations':'trade','trade guilds':'trade','scholarly organizations':'scholarly','cults':'cult'}
# Deliberately broad flags: false positives mean manual review, not exclusion.
RISK=re.compile(r'\b(?:extinct|extinction|died out|extirpated|exterminated|annihilated|destroyed|disbanded|dissolved|defunct|eradicated|wiped out|ceased to exist|last surviving|last (?:member|heir)|no longer (?:a |considered |recognized as )?(?:noble|nobility|a noble house)|lost (?:its|their) (?:nobility|noble status)|stripped of (?:its|their) (?:nobility|titles?)|fell from (?:power|grace)|former noble (?:house|family)|no longer counted among|re-?formed|re-?established|re-?founded|revived|resurrected|reconstituted)\b',re.I)
DATE=re.compile(r'(?<!\d)([−-]?\d{1,5})\s*(?:\]\])?\s*DR\b',re.I)

def clean_cat(c):return c.removeprefix('Category:').replace('_',' ').strip()
def analyze(raw,categories,title,redirect=False):
 cats=sorted({clean_cat(c) for c in categories}); lower={c.casefold() for c in cats}
 flags=[]
 text=re.sub(r'<!--.*?-->|<ref\b[^>]*>.*?</ref>|<ref\b[^>]*/\s*>','',raw,flags=re.I|re.S)
 h=hints(text)
 # Avoid extracting whole descriptions. Retain category names and controlled tokens only.
 typevals=set()
 noble=bool(lower&NOBLE_CATS)
 # Exact infobox classification or explicit noble-family description, not just "House" in a title.
 if re.search(r'^[ \t]*\|[ \t]*(?:type|organization type)[ \t]*=[ \t]*(?:\[\[)?(?:noble (?:house|family)|patriar family)(?:\]\])?[ \t]*$',text,re.I|re.M):noble=True
 if noble:typevals.add('noble')
 typevals.update(v for k,v in TYPE_CATS.items() if k in lower)
 regions={NOBLE_REGIONS[c] for c in lower&NOBLE_REGIONS.keys()}
 if not regions:
  regions={c[len('Organizations in '):] for c in cats if c.casefold().startswith('organizations in ') and c[len('Organizations in '):].casefold() not in {'faerûn','toril','the realms'}}
 # A single plain infobox location is a candidate only if no regional category exists.
 if not regions:
  for v in re.findall(r'^[ \t]*\|[ \t]*(?:base|headquarters|location)[ \t]*=[ \t]*\[\[([^|\]\n]+)(?:\|[^\]\n]+)?\]\][ \t]*$',text,re.I|re.M):
   if 0<len(v.strip())<=100 and not v.startswith(('File:','Category:')):regions.add(v.strip())
 if len(regions)>1:flags.append('multiple-regions')
 if len(typevals)>1:flags.append('multiple-types')
 if redirect:flags.append('redirect')
 if not raw:flags.append('no-content')
 if not cats:flags.append('no-categories')
 # Field names alone are not evidence of termination. Keep the actual field values.
 prose=re.sub(r'^[ \t]*\|[ \t]*[^=|\n]+=[ \t]*', '', text, flags=re.M)
 plain=re.sub(r'\[\[([^\[\]]+)\]\]',lambda m:m[1].split('|')[-1],prose)
 if RISK.search(plain):flags.append('possible-termination-or-reformation')
 if any(re.search(r'\b(?:defunct|extinct|disbanded|destroyed|dissolved|former noble)\b',c,re.I) for c in cats):flags.append('historical-category')
 if h['ending_hint'] or re.search(r'^[ \t]*\|[ \t]*(?:disbanded|dissolved|destroyed|disbandment|extinct|ended|defunct|end|fate)[ \t]*=[ \t]*[^ \t\r\n]',text,re.I|re.M):flags.append('ending-field')
 if 'Mehrdeutige Datumsangabe' in h['review_hint']:flags.append('ambiguous-date')
 if h['founding_hint'] and int(h['founding_hint'])>1492:flags.append('future-founding')
 # A future-only timeline does not establish that the house existed by 1492.
 years=sorted({int(v.replace('−','-')) for v in DATE.findall(text)})
 if years and min(years)>1492:flags.append('future-only-dates')
 return {'schema':2,'title':title,'source_url':'https://forgottenrealms.fandom.com/wiki/'+quote(title.replace(' ','_'),safe="_()'"),'categories':cats,'region_candidates':sorted(regions),'type_candidates':sorted(typevals),'noble_family':noble,'flags':sorted(set(flags)),'founding_hint':h['founding_hint'],'ending_hint':h['ending_hint'],'latest_date_mention':max(years) if years else None}

def fetch(titles,timeout):
 params={'action':'query','format':'json','formatversion':'2','prop':'revisions|categories','rvprop':'content','rvslots':'main','redirects':'1','cllimit':'max','titles':'|'.join(titles)}
 pages={};aliases={};cont={};seen=set()
 while True:
  with urlopen(Request(API+'?'+urlencode({**params,**cont}),headers={'User-Agent':'FaerunRenownCatalogReview/0.6.4 (local metadata review)','Accept':'application/json'}),timeout=timeout) as r:d=json.load(r)
  if 'error' in d:raise RuntimeError(str(d['error']))
  q=d.get('query',{});aliases.update({x['from']:x['to'] for k in ('normalized','redirects') for x in q.get(k,[])})
  for p in q.get('pages',[]):
   entry=pages.setdefault(p['title'],{'raw':'','categories':set()})
   entry['categories'].update(c['title'] for c in p.get('categories',[]))
   rev=p.get('revisions') or []
   if rev:entry['raw']=rev[0].get('slots',{}).get('main',{}).get('content','') or entry['raw']
  cont=d.get('continue',{})
  if not cont:break
  token=json.dumps(cont,sort_keys=True)
  if token in seen:raise RuntimeError('Repeated continuation')
  seen.add(token);time.sleep(1)
 out={}
 for t in titles:
  target=t;chain=set()
  while target in aliases and target not in chain:chain.add(target);target=aliases[target]
  p=pages.get(target,{'raw':'','categories':set()});out[t]=analyze(p['raw'],p['categories'],target, target.casefold().replace('_',' ')!=t.casefold().replace('_',' '))
 return out

def suggestions(records,cache,evidence,reviewed,old_hints=None):
 out={};rows=[];old_hints=old_hints or {}
 for id,f in records.items():
  # Explicit source review outranks all inference, including regional metadata.
  explicit=id in evidence or id in reviewed
  effective={**f,**evidence.get(id,{}),**reviewed.get(id,{})}
  m=cache.get(f['name'],{});flags=list(m.get('flags',[]));h=old_hints.get(id,{})
  if h.get('ending_hint'):flags.append('previous-ending-hint')
  if 'Wiedergründung' in h.get('review_hint',''):flags.append('previous-reformation-warning')
  if h.get('founding_hint') and int(h['founding_hint'])>1492:flags.append('previous-future-founding')
  if effective.get('endDR') is not None or (effective.get('startDR') is not None and effective['startDR']>1492):flags.append('catalog-date-conflict')
  region=m.get('region_candidates',[]);types=m.get('type_candidates',[])
  patch={};safe=bool(m) and not {'redirect','no-content','no-categories'}.intersection(flags)
  if safe and not explicit:
   if f.get('region','Unbekannt') in ('','Unbekannt') and len(region)==1:patch['region']=region[0]
   if f.get('archetype','general')=='general' and len(types)==1:patch['archetype']=types[0]
   if (m.get('noble_family') and types==['noble'] and f.get('archetype','general') in ('general','noble') and effective.get('status1492','unverified')=='unverified' and not (set(flags)-{'multiple-regions'})):patch['nobleContinuity']=True
  if patch:out[id]={'name':f['name'],**patch,'sourceUrl':m['source_url']}
  rows.append({'id':id,'name':f['name'],'status_before':effective.get('status1492','unverified'),'scanned':bool(m),'explicit_review':explicit,'region_candidates':' | '.join(region),'type_candidates':' | '.join(types),'noble_family':m.get('noble_family',False),'proposed_region':patch.get('region',''),'proposed_type':patch.get('archetype',''),'noble_continuity_assumed':patch.get('nobleContinuity',False),'founding_hint':m.get('founding_hint',''),'ending_hint':m.get('ending_hint',''),'latest_date_mention':m.get('latest_date_mention',''),'flags':' | '.join(sorted(set(flags))),'source_url':m.get('source_url',f.get('sourceUrl',''))})
 return out,rows

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--online',action='store_true');p.add_argument('--limit',type=int,default=0);p.add_argument('--timeout',type=int,default=30);p.add_argument('--delay',type=float,default=1.5);p.add_argument('--cache',default='catalog-metadata-cache-v2.json');p.add_argument('--previous-report');p.add_argument('--noble-report',help='Only scan IDs marked noble_family=True in an earlier metadata CSV; preview only');p.add_argument('--out',default='catalog-metadata-review.csv');p.add_argument('--write',action='store_true',help='publish proposed metadata and clearly labeled noble continuity assumptions');a=p.parse_args()
 if a.limit<0: p.error('--limit must be nonnegative')
 if a.noble_report and a.write:p.error('--noble-report is preview only; do not overwrite a full overlay')
 records=catalog();e=load('data/history-evidence.json');r=load('data/history-reviewed.json');cache=load(a.cache) if Path(a.cache).exists() else {};old={}
 if a.previous_report:
  with open(a.previous_report,encoding='utf-8-sig',newline='') as s:old={x['id']:x for x in csv.DictReader(s)}
 # Invalidate old parser caches (schema 1); a new scan is needed to remove false flags.
 cache={k:v for k,v in cache.items() if isinstance(v,dict) and v.get('schema')==2}
 noble_ids=None
 if a.noble_report:
  with open(a.noble_report,encoding='utf-8-sig',newline='') as stream:noble_ids={x['id'] for x in csv.DictReader(stream) if x.get('noble_family')=='True'}
 pending=list(dict.fromkeys(f['name'] for id,f in records.items() if (noble_ids is None or id in noble_ids) and id not in e and id not in r and f.get('origin')!='custom' and f['name'] not in cache))
 interrupted=False
 if a.online:
  if a.limit:pending=pending[:a.limit]
  for i in range(0,len(pending),15):
   try:cache.update(fetch(pending[i:i+15],a.timeout));atomic(a.cache,cache)
   except Exception as exc:print(f'Online-Abfrage unterbrochen: {exc}. Cache bleibt erhalten; erneuter Lauf setzt fort.');interrupted=True;break
   print(f'{min(i+15,len(pending))}/{len(pending)} Artikel abgefragt',flush=True);time.sleep(max(1,a.delay))
 if Path(a.out).exists():raise SystemExit('Bericht existiert bereits; andere --out-Datei wählen.')
 overlay,rows=suggestions(records,cache,e,r,old)
 with open(a.out,'w',encoding='utf-8-sig',newline='') as s:
  w=csv.DictWriter(s,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
 print(f'{len(rows)} Fraktionen; {sum(x["scanned"] for x in rows)} mit Cache-Daten; {len(overlay)} Vorschläge; {sum(bool(v.get("nobleContinuity")) for v in overlay.values())} Fortbestandsannahmen. Bericht: {a.out}')
 if a.write:
  if interrupted:raise SystemExit('Online-Abfrage unterbrochen; Overlay nicht verändert.')
  if not cache:raise SystemExit('Kein Metadaten-Cache; Overlay nicht verändert.')
  path=Path('data/history-inferred.json');previous=load(path) if path.exists() else {}
  # Full recomputation from accumulated cache. Avoid erasing a previous published overlay if cache is missing entries.
  if any(id in records and records[id]['name'] not in cache and id not in e and id not in r for id in previous):raise SystemExit('Cache unvollständig gegenüber bisherigem Overlay; keine Änderung.')
  if path.exists():atomic(Path(str(path)+'.bak'),previous)
  atomic(path,overlay);print('Overlay geschrieben:',path)
 else:print('Nur Vorschau; zum Veröffentlichen --write ergänzen.')
if __name__=='__main__':main()
