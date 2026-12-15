#!/usr/bin/env python3
"""Review historical catalog metadata; only explicitly approved CSV rows are published.
No wiki article text is saved. Network errors leave the catalog untouched.
"""
import argparse, csv, json, re, time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlencode, urlsplit
from collections import Counter

API='https://forgottenrealms.fandom.com/api.php'
FIELDS=['id','name','current_status','current_region','current_type','founding_hint','ending_hint','review_hint','source_url','approved','status1492','startDR','endDR','region','archetype','evidence_note']
TYPES=set('general intrigue military magic nature faith trade criminal noble scholarly mercenary cult'.split())

def load(p): return json.loads(Path(p).read_text(encoding='utf-8'))
def atomic(p,v):
 p=Path(p); tmp=p.with_suffix(p.suffix+'.tmp'); tmp.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf-8'); tmp.replace(p)
def catalog():
 return {f['id']:f for path in ('data/seed-factions.json','data/wiki-organizations.json') for f in load(path)}
def date_hint(raw):
 # Only a single, explicit DR date; approximations, ranges, and templates are left for review.
 raw=re.sub(r'<!--.*?-->|<ref\b[^>]*>.*?</ref>|<ref\b[^>]*/\s*>','',raw,flags=re.I|re.S).strip()
 m=re.fullmatch(r'(?:\[\[)?([−-]?\d{1,5})\s*DR(?:\]\])?',raw,re.I)
 return int(m[1].replace('−','-')) if m else None

def hints(wikitext):
 result={'founding_hint':'','ending_hint':'','review_hint':''}
 for label,field in [(r'founded|formation|formed|established|founding','founding_hint'),(r'disbanded|dissolved|destroyed|disbandment','ending_hint')]:
  vals=re.findall(r'^[ \t]*\|[ \t]*(?:'+label+r')[ \t]*=[ \t]*([^\r\n]*)',wikitext,re.I|re.M)
  dates={date_hint(v) for v in vals}
  if len(dates)==1 and None not in dates: result[field]=str(next(iter(dates)))
  elif any(v.strip() for v in vals):result['review_hint']+='Mehrdeutige Datumsangabe; '
 if re.search(r'\b(?:re-?formed|re-?established|re-?founded|revived|resurrected|reconstituted)\b',wikitext,re.I):result['review_hint']+='Mögliche Wiedergründung; '
 if not result['founding_hint'] and not result['ending_hint']:result['review_hint']+='Keine eindeutigen Datumsfelder; '
 return result

def fetch(titles,timeout):
 params={'action':'query','format':'json','formatversion':'2','prop':'revisions','rvprop':'content','rvslots':'main','redirects':'1','titles':'|'.join(titles)}
 with urlopen(Request(API+'?'+urlencode(params),headers={'User-Agent':'FaerunRenownHistoricalReview/0.6 (local user review; no article reproduction)','Accept':'application/json'}),timeout=timeout) as r:d=json.load(r)
 if 'error' in d: raise RuntimeError(str(d['error']))
 q=d.get('query',{}); aliases={x['from']:x['to'] for k in ('normalized','redirects') for x in q.get(k,[])}
 pages={p['title']:p for p in q.get('pages',[])}; out={}
 for t in titles:
  target=t; seen=set()
  while target in aliases and target not in seen:seen.add(target);target=aliases[target]
  p=pages.get(target,{}); rev=p.get('revisions') or []
  raw=rev[0].get('slots',{}).get('main',{}).get('content','') if rev else ''
  out[t]=hints(raw) if raw else {'founding_hint':'','ending_hint':'','review_hint':'Kein Artikelinhalt verfügbar; manuell prüfen'}
  if target!=t:out[t]['review_hint']+=' Weiterleitung: Identität prüfen.'
 return out

def scan(args):
 records=catalog(); evidence=load('data/history-evidence.json'); reviewed=load('data/history-reviewed.json') if Path('data/history-reviewed.json').exists() else {}
 rows=[]; cache=load(args.cache) if Path(args.cache).exists() else {}
 pending=[f for id,f in records.items() if id not in evidence and id not in reviewed and f.get('origin')=='wiki-import' and f['name'] not in cache]
 if args.online:
  if args.limit:pending=pending[:args.limit]
  for i in range(0,len(pending),20):
   batch=[f['name'] for f in pending[i:i+20]]
   try:cache.update(fetch(batch,args.timeout));atomic(args.cache,cache)
   except Exception as e:print(f'Online-Prüfung unterbrochen: {e}. Cache bleibt erhalten; erneuter Lauf setzt fort.');break
   print(f'{min(i+20,len(pending))}/{len(pending)} Artikel abgefragt',flush=True);time.sleep(max(1,args.delay))
 if Path(args.out).exists():raise SystemExit('Bericht existiert bereits. Andere --out-Datei wählen, damit Freigaben erhalten bleiben.')
 for id,f in records.items():
  e=reviewed.get(id,evidence.get(id,{})); h=cache.get(f['name'],{}) if f.get('origin')=='wiki-import' else {}
  rows.append({'id':id,'name':f['name'],'current_status':e.get('status1492',f.get('status1492','unverified')),'current_region':e.get('region',f.get('region','Unbekannt')),'current_type':e.get('archetype',f.get('archetype','general')),'source_url':e.get('evidenceUrl',f.get('sourceUrl','')),'review_hint':e.get('evidenceNote','') if e else 'Manuell prüfen',**h})
 with open(args.out,'w',encoding='utf-8-sig',newline='') as stream:
  w=csv.DictWriter(stream,fieldnames=FIELDS);w.writeheader();w.writerows(rows)
 print(f'{len(rows)} Einträge; Status: {dict(Counter(r["current_status"] for r in rows))}; {len(cache)} Artikel im Hinweis-Cache. Bericht: {args.out}')

def review_rows(rows,records):
 patches={}
 for r in rows:
  if r.get('approved','').strip().lower() not in ('yes','ja','1'):continue
  id=r['id']; f=records.get(id)
  if not f or id in patches:raise ValueError(f'Unbekannte oder doppelte ID: {id}')
  status=r['status1492'].strip(); note=r['evidence_note'].strip(); url=r['source_url'].strip()
  if status not in ('active','historical','unverified') or not note or len(note)>400 or urlsplit(url).scheme!='https' or not urlsplit(url).netloc:raise ValueError(f'{id}: Status, eigene Begründung und HTTPS-Quelle erforderlich')
  e={'name':f['name'],'status1492':status,'evidenceNote':note,'evidenceUrl':url}
  for k in ('startDR','endDR'):
   # Blank fields keep original values, CLEAR explicitly removes a date.
   v=r.get(k,'').strip()
   if v:e[k]=None if v.upper()=='CLEAR' else int(v)
  start=e.get('startDR',f.get('startDR'));end=e.get('endDR',f.get('endDR'))
  if start is not None and end is not None and start>end:raise ValueError(f'{id}: widersprüchliche Jahresgrenzen')
  if status=='active' and ((start is not None and start>1492) or (end is not None and end<1492)):raise ValueError(f'{id}: aktiv widerspricht Jahresgrenzen')
  if r.get('region','').strip():e['region']=r['region'].strip()[:100]
  if r.get('archetype','').strip():
   if r['archetype'] not in TYPES:raise ValueError(f'{id}: unbekannter Organisationstyp')
   e['archetype']=r['archetype']
  patches[id]=e
 return patches

def apply(args):
 records=catalog(); path=Path('data/history-reviewed.json'); previous=load(path) if path.exists() else {}
 evidence=load('data/history-evidence.json')
 records={id:{**f,**evidence.get(id,{}),**previous.get(id,{})} for id,f in records.items()}
 with open(args.csv,encoding='utf-8-sig',newline='') as s:patches=review_rows(csv.DictReader(s),records)
 print(f'{len(patches)} freigegebene Änderungen. Seed/Wiki bleiben unverändert.')
 if args.write and patches:
  if path.exists():atomic(Path(str(path)+'.bak'),previous)
  # Preserve earlier fields not edited in this review.
  atomic(path,{**previous,**{id:{**previous.get(id,{}),**e} for id,e in patches.items()}})
  print('Overlay geschrieben:',path)
 else:print('Nur Vorschau; zum Speichern --write ergänzen.')

def main():
 p=argparse.ArgumentParser();sub=p.add_subparsers(dest='command',required=True)
 s=sub.add_parser('scan');s.add_argument('--out',default='history-review.csv');s.add_argument('--cache',default='history-review-cache.json');s.add_argument('--online',action='store_true');s.add_argument('--limit',type=int,default=0);s.add_argument('--timeout',type=int,default=30);s.add_argument('--delay',type=float,default=1.2)
 a=sub.add_parser('apply');a.add_argument('csv');a.add_argument('--write',action='store_true');args=p.parse_args()
 if args.command=='scan':scan(args)
 else:apply(args)
if __name__=='__main__':main()
