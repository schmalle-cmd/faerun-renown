#!/usr/bin/env python3
"""Targeted, preview-only continuity review for churches and economic institutions."""
import argparse, csv, re, time
from collections import Counter
from pathlib import Path
from review_history import catalog, load, atomic
from review_catalog_metadata import fetch

CHURCH = re.compile(r'^church of\b', re.I)
GUILD = re.compile(r'\b(?:guild|guilds|trade union)\b', re.I)
MERCHANT = re.compile(r'\b(?:trade house|trading house|trading coster|trade consortium|merchant consortium|merchant association|merchant league|merchant house|trading company|trading priakos|trade cartel)\b', re.I)
EXCLUDE = re.compile(r'\b(?:cult|temple|shrine|priest|thieves|thief|assassins?|mercenary|adventurers?|pirates?|caravan|expedition)\b', re.I)
BLOCK_CATS={'cults','temples','shrines','specialty priests','thieves\' guilds','criminal organizations','mercenary companies','adventuring companies','military organizations','buildings','locations','shops','trading posts','caravans'}
TRADE_GUILD_CATS={'trade guilds','craft guilds','merchant guilds','handicraft guilds','artisan guilds'}

def eligible(f,old,explicit):
 return not explicit and f.get('status1492','unverified')=='unverified' and f.get('origin')!='custom' and (f.get('archetype') in ('faith','trade') or bool(set(old.get('type_candidates','').split(' | '))&{'faith','trade'}) or bool(CHURCH.search(f['name']) or GUILD.search(f['name']) or MERCHANT.search(f['name'])))

def classify(f,m,old_history):
 if not m:return '', ['not-scanned'], ''
 cats={c.casefold() for c in m.get('categories',[])}; types=set(m.get('type_candidates',[])); name=f['name']; flags=set(m.get('flags',[]))
 if old_history.get('ending_hint'):flags.add('previous-ending-hint')
 if 'Wiedergründung' in old_history.get('review_hint',''):flags.add('previous-reformation-warning')
 if old_history.get('founding_hint'):
  try:
   if int(old_history['founding_hint'])>1492:flags.add('previous-future-founding')
  except ValueError:flags.add('previous-date-unclear')
 if m.get('ending_hint') or f.get('endDR') is not None or (f.get('startDR') is not None and f['startDR']>1492):flags.add('catalog-date-conflict')
 if cats & BLOCK_CATS or EXCLUDE.search(name):flags.add('excluded-institution-type')
 kind='';basis=''
 if CHURCH.search(name) and cats&{'churches','religious organizations'} and not types-{'faith'}:
  kind='church';basis='Kirchenname und Wiki-Kategorie Kirche/Religionsorganisation'
 elif cats&TRADE_GUILD_CATS and not types-{'trade'}:
  kind='guild';basis='Eindeutige Kategorie für Handwerks-/Handelsgilden'
 elif GUILD.search(name) and {'guilds','merchant organizations'}<=cats and not types-{'trade'}:
  kind='guild';basis='Gildenname und Wiki-Kategorien Guilds und Merchant organizations'
 elif MERCHANT.search(name) and 'merchant organizations' in cats and not types-{'trade'}:
  kind='merchant';basis='Institutioneller Handelsname und Wiki-Kategorie Merchant organizations'
 if not kind:flags.add('institution-not-established')
 if m.get('noble_family'):flags.add('noble-rule-separate')
 if f.get('archetype','general') not in ('general',{'church':'faith','guild':'trade','merchant':'trade'}.get(kind)):flags.add('catalog-type-conflict')
 # Only overlapping locations are harmless. All other flags require review.
 return kind if not flags-{'multiple-regions'} else '', sorted(flags), basis

def read_csv(path):
 with open(path,encoding='utf-8-sig',newline='') as s:return {r['id']:r for r in csv.DictReader(s)}

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--metadata-report',required=True);p.add_argument('--previous-report',required=True);p.add_argument('--online',action='store_true');p.add_argument('--limit',type=int,default=0);p.add_argument('--cache',default='institution-review-cache.json');p.add_argument('--out',default='catalog-institutions-review.csv');p.add_argument('--timeout',type=int,default=30);p.add_argument('--delay',type=float,default=1.5);a=p.parse_args()
 if a.limit<0:p.error('--limit must be nonnegative')
 if Path(a.out).exists():p.error('Bericht existiert bereits; anderen Dateinamen wählen.')
 records=catalog();old=read_csv(a.metadata_report);hist=read_csv(a.previous_report);e=load('data/history-evidence.json');r=load('data/history-reviewed.json');inf=load('data/history-inferred.json');prior=load('data/history-institutions.json');cache=load(a.cache) if Path(a.cache).exists() else {};cache={k:v for k,v in cache.items() if isinstance(v,dict) and v.get('schema')==2}
 rows0={id:{**f,'archetype':f.get('archetype','general') if f.get('archetype','general')!='general' else inf.get(id,{}).get('archetype','general')} for id,f in records.items() if eligible(f,old.get(id,{}),id in e or id in r or id in prior or inf.get(id,{}).get('nobleContinuity'))}
 pending=list(dict.fromkeys(f['name'] for f in rows0.values() if f['name'] not in cache));interrupted=False
 if a.online:
  if a.limit:pending=pending[:a.limit]
  for i in range(0,len(pending),15):
   try:cache.update(fetch(pending[i:i+15],a.timeout));atomic(a.cache,cache)
   except Exception as exc:print(f'Abfrage unterbrochen: {exc}; Cache erhalten.');interrupted=True;break
   print(f'{min(i+15,len(pending))}/{len(pending)} Artikel abgefragt',flush=True);time.sleep(max(1,a.delay))
 rows=[]
 for id,f in rows0.items():
  m=cache.get(f['name'],{});kind,flags,basis=classify(f,m,hist.get(id,{}));rows.append(dict(id=id,name=f['name'],current_type=f['archetype'],scanned=bool(m),proposed_continuity=kind,identity_basis=basis,flags=' | '.join(flags),categories=' | '.join(m.get('categories',[])),founding_hint=m.get('founding_hint',''),ending_hint=m.get('ending_hint',''),latest_date_mention=m.get('latest_date_mention',''),source_url=m.get('source_url',f.get('sourceUrl',''))))
 fields=['id','name','current_type','scanned','proposed_continuity','identity_basis','flags','categories','founding_hint','ending_hint','latest_date_mention','source_url']
 with open(a.out,'w',encoding='utf-8-sig',newline='') as s:w=csv.DictWriter(s,fieldnames=fields);w.writeheader();w.writerows(rows)
 print(f'{len(rows)} Kandidaten; {sum(x["scanned"] for x in rows)} geprüft; Vorschläge {dict(Counter(x["proposed_continuity"] for x in rows if x["proposed_continuity"]))}. Nur Vorschau: {a.out}')
 if interrupted:raise SystemExit(1)
if __name__=='__main__':main()
