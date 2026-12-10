#!/usr/bin/env python3
"""check_cast.py — catch cast.js mistakes before they break shots at import time.

Checks one project (--project projects/X) or every project (--all):
  1. the same name exported twice in scenes/cast.js (ep27 COACH, ep28 GRANDPA:
     the whole shots module fails to import and every shot errors);
  2. a `top` or `head` value the engine does not draw (ep27 'robe' rendered a bare
     stick body) — the allowed values are read from engine/rig2d.js itself;
  3. names placed in Object.assign(CAST, {...}) that were never declared.

Exit code 1 when a problem is found, so it can sit in the pre-render checks
next to check_inserts.py / check_labels.py.
"""
import argparse, pathlib, re, sys
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parent.parent
RIG = ROOT / 'engine' / 'rig2d.js'


def switch_cases(src, fn):
    """Return the `case '...'` labels inside function `fn` of rig2d.js."""
    m = re.search(r'function %s\b' % re.escape(fn), src)
    if not m:
        return set()
    body = src[m.end():]
    nxt = re.search(r'\n(?:export )?function ', body)
    body = body[:nxt.start()] if nxt else body
    return set(re.findall(r"case '([A-Za-z]+)'", body))


def allowed():
    src = RIG.read_text(encoding='utf-8')
    tops = switch_cases(src, 'torsoWear') | {'none'}
    heads = switch_cases(src, 'drawHeadwear') | {'none', 'hood'}  # hood is drawn in parts()
    return tops, heads


def check(cast_path, tops, heads):
    src = cast_path.read_text(encoding='utf-8')
    problems = []
    decl = re.findall(r'^export const ([A-Z][A-Z0-9_]*)\s*=', src, re.M)
    for name, n in Counter(decl).items():
        if n > 1:
            lines = [i + 1 for i, l in enumerate(src.splitlines()) if re.match(r'export const %s\s*=' % name, l)]
            problems.append(f'duplicate export {name} (lines {", ".join(map(str, lines))}) — rename the new one')
    for i, line in enumerate(src.splitlines(), 1):
        for key, ok in (('top', tops), ('head', heads)):
            for v in re.findall(r"\b%s:\s*'([A-Za-z]+)'" % key, line):
                if v not in ok:
                    problems.append(f"line {i}: {key} '{v}' is not drawn by the engine (allowed: {', '.join(sorted(ok))})")
    declared = set(decl)
    for block in re.findall(r'Object\.assign\(CAST,\s*\{([^}]*)\}', src):
        for name in re.findall(r'[A-Z][A-Z0-9_]*', block):
            if name not in declared:
                problems.append(f'{name} added to CAST but never declared')
    return problems


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--project')
    ap.add_argument('--all', action='store_true')
    a = ap.parse_args()
    if not a.project and not a.all:
        ap.error('give --project projects/X or --all')
    tops, heads = allowed()
    paths = sorted((ROOT / 'projects').glob('*/scenes/cast.js')) if a.all else [ROOT / a.project / 'scenes' / 'cast.js']
    bad = 0
    for p in paths:
        if not p.exists():
            print(f'✗ {p} not found'); bad += 1; continue
        probs = check(p, tops, heads)
        name = p.parent.parent.name
        if probs:
            bad += 1
            print(f'✗ {name}')
            for x in probs:
                print('   -', x)
        elif not a.all:
            print(f'✓ {name}: cast OK')
    if a.all:
        print(f'{len(paths) - bad}/{len(paths)} projects OK')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
