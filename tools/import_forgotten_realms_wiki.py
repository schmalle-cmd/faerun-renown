#!/usr/bin/env python3
"""Import category titles (not wiki prose) into the Faerûn Renown catalog.

This script runs on the user's own computer with an internet connection.
It does not bypass login, captchas, rate limits, or site restrictions.
All imported entries remain status1492=unverified by design.
"""
from __future__ import annotations
import argparse
import hashlib
import json
from pathlib import Path
import sys
import time
import unicodedata
from urllib.parse import urlencode, quote
from urllib.request import Request, urlopen

ROOT = 'Category:Organizations in Faerûn'
API = 'https://forgottenrealms.fandom.com/api.php'
PAGE_URL = 'https://forgottenrealms.fandom.com/wiki/'


def make_record(title: str) -> dict:
    title = title.strip()
    suffix = hashlib.sha1(title.casefold().encode('utf-8')).hexdigest()[:14]
    return {
        'id': f'wiki-{suffix}',
        'name': title,
        'archetype': 'general',
        'region': 'Unbekannt',
        'status1492': 'unverified',
        'startDR': None,
        'endDR': None,
        'sourceUrl': PAGE_URL + quote(title.replace(' ', '_'), safe="_()'"),
        'note': 'Automatisch importierter Kategoriename; Aktivität und Art für 1492 DR nicht geprüft.',
        'origin': 'wiki-import'
    }


def api_request(category: str, continuation: str | None, timeout: int) -> dict:
    q = {
        'action': 'query', 'list': 'categorymembers', 'cmtitle': category,
        'cmtype': 'page|subcat', 'cmlimit': 'max', 'format': 'json', 'formatversion': '2'
    }
    if continuation:
        q['cmcontinue'] = continuation
    req = Request(API + '?' + urlencode(q), headers={
        'User-Agent': 'FaerunRenownCatalog/0.1 (personal local tool; descriptive source link)',
        'Accept': 'application/json'
    })
    with urlopen(req, timeout=timeout) as f:
        data = json.load(f)
    if 'error' in data:
        raise RuntimeError(f"Wiki API: {data['error']}")
    return data


def gather_titles(root: str, depth_limit: int, category_limit: int, interval: float, timeout: int):
    queue = [(root, 0)]
    categories_seen = set()
    pages = set()
    while queue and len(categories_seen) < category_limit:
        category, depth = queue.pop(0)
        if category in categories_seen:
            continue
        categories_seen.add(category)
        continuation = None
        while True:
            payload = api_request(category, continuation, timeout)
            for member in payload.get('query', {}).get('categorymembers', []):
                ns = member.get('ns')
                title = member.get('title', '').strip()
                if ns == 0 and title:
                    pages.add(title)
                elif ns == 14 and depth < depth_limit and title not in categories_seen:
                    queue.append((title, depth + 1))
            next_page = payload.get('continue', {})
            continuation = next_page.get('cmcontinue')
            time.sleep(interval)
            if not continuation:
                break
        print(f'{len(categories_seen):3} Kategorien · {len(pages):5} Namen · {category}', file=sys.stderr)
    if queue:
        print('WARNUNG: Kategorie-Limit erreicht; Import möglicherweise unvollständig.', file=sys.stderr)
    return pages, categories_seen


def name_key(title: str) -> str:
    title = unicodedata.normalize('NFKD', title.casefold())
    return ''.join(c for c in title if c.isalnum())


def merge_import(pages, curated, previous):
    """Keep every previous ID, even if a later curated entry is similar.
    Only skip new duplicate titles; never delete existing ledger references."""
    known = {name_key(n) for f in [*curated, *previous]
             for n in [f.get('name', ''), *f.get('aliases', [])] if n}
    records = list(previous)
    skipped = 0
    for title in sorted(pages, key=str.casefold):
        key = name_key(title)
        if key in known:
            skipped += 1
            continue
        records.append(make_record(title))
        known.add(key)
    return records, skipped


def main():
    p = argparse.ArgumentParser(description='Faerûn Wiki-Kategorietitel importieren (kein kanonischer 1492-Abgleich)')
    p.add_argument('--out', default='data/wiki-organizations.json')
    p.add_argument('--root', default=ROOT)
    p.add_argument('--seed', default='data/seed-factions.json', help='Kuratierter Katalog für den Dublettenabgleich')
    p.add_argument('--max-depth', type=int, default=8)
    p.add_argument('--max-categories', type=int, default=500)
    p.add_argument('--delay', type=float, default=0.8)
    p.add_argument('--timeout', type=int, default=20)
    p.add_argument('--titles-file', help='Offline-Test: Eine Zeile pro Organisationsname statt Wiki-Anfrage')
    args = p.parse_args()
    if args.titles_file:
        pages = {x.strip() for x in Path(args.titles_file).read_text(encoding='utf-8').splitlines() if x.strip()}
        categories = set()
    else:
        try:
            pages, categories = gather_titles(args.root, args.max_depth, args.max_categories, args.delay, args.timeout)
        except Exception as exc:
            p.error(f'Wiki-Abfrage fehlgeschlagen: {exc}. Prüfe Internet/Website; es wird nichts überschrieben.')
    if not pages:
        p.error('Keine Einträge gefunden; die bestehende Datei bleibt erhalten.')
    target = Path(args.out)
    try:
        curated = json.loads(Path(args.seed).read_text(encoding='utf-8'))
        previous = json.loads(target.read_text(encoding='utf-8')) if target.exists() else []
        if not isinstance(curated, list) or not isinstance(previous, list):
            raise ValueError('Katalog muss eine JSON-Liste sein')
        records, skipped = merge_import(pages, curated, previous)
    except Exception as exc:
        p.error(f'Dublettenabgleich fehlgeschlagen: {exc}; bestehende Datei bleibt erhalten.')
    print(f'{skipped} bereits bekannte Titel übersprungen; {len(records)-len(previous)} neue Einträge.')
    target.parent.mkdir(parents=True, exist_ok=True)
    temp = target.with_suffix('.json.tmp')
    temp.write_text(json.dumps(records, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    temp.replace(target)
    print(f'{len(records)} Organisationsnamen aus {len(categories)} Kategorien in {target} geschrieben.')
    print('Neue Einträge sind UNGEPRÜFT für 1492 DR. Keine Artikeltexte oder Bilder importiert.')

if __name__ == '__main__':
    main()
