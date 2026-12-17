#!/usr/bin/env python3
"""Read the channel's public YouTube page (no vidIQ, no login): long videos with views and age.
usage: python3 tools/channel_public.py [@handle] [--csv out.csv]"""
import sys, re, json, urllib.request, csv

def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'ar'})
    return urllib.request.urlopen(req, timeout=30).read().decode('utf-8')

def initial_data(html):
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', html)
    return json.loads(m.group(1)) if m else {}

def find(o, key, acc):
    if isinstance(o, dict):
        if key in o: acc.append(o[key])
        for x in o.values(): find(x, key, acc)
    elif isinstance(o, list):
        for x in o: find(x, key, acc)
    return acc

def views(s):
    s = (s or '').replace(',', '').replace('٬', '')
    m = re.search(r'([\d.]+)\s*(ألف|K)?', s)
    if not m: return None
    n = float(m.group(1)); return int(n * 1000) if m.group(2) else int(n)

def main():
    args = sys.argv[1:]; handle = next((a for a in args if a.startswith('@')), '@AalamLawAR')
    out = args[args.index('--csv') + 1] if '--csv' in args else None
    html = fetch(f'https://www.youtube.com/{handle}/videos')
    head = re.search(r'([\d.,]+\s*(?:ألف\s*)?مشترك[^"]{0,25})', html)
    print(head.group(1) if head else '(subscriber count not found)')
    rows = []
    for v in find(initial_data(html), 'lockupViewModel', []):
        md = v.get('metadata', {}).get('lockupMetadataViewModel', {})
        parts = [p.get('text', {}).get('content') for r in md.get('metadata', {}).get('contentMetadataViewModel', {}).get('metadataRows', []) for p in r.get('metadataParts', [])]
        parts = [p for p in parts if p]
        dur = re.search(r'"thumbnailBadgeViewModel": \{"text": "([^"]+)"', json.dumps(v, ensure_ascii=False))
        rows.append({'id': v.get('contentId'), 'title': md.get('title', {}).get('content'), 'length': dur.group(1) if dur else '',
                     'views': views(parts[0]) if parts else None, 'age': parts[1] if len(parts) > 1 else ''})
    for r in rows: print(f"{r['views'] if r['views'] is not None else '?':>6} | {r['age']:<14} | {r['length']:>5} | {r['title']}")
    if out:
        with open(out, 'w', newline='', encoding='utf-8') as f:
            w = csv.DictWriter(f, fieldnames=['id', 'title', 'length', 'views', 'age']); w.writeheader(); w.writerows(rows)
    if not rows: print('No videos parsed: YouTube page layout may have changed.', file=sys.stderr); sys.exit(1)

main()
