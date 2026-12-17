#!/usr/bin/env python3
"""Pre-publish retention check for a project's narration (timeline/sentences.json).
Flags stretches with no re-hook (question / open loop / surprise) longer than --gap seconds,
and "ending" phrases that appear before 85% of the episode (they tell viewers to leave).
usage: python3 tools/check_retention.py --project projects/X [--gap 60]"""
import argparse, json, re, sys
ap = argparse.ArgumentParser(); ap.add_argument('--project', required=True); ap.add_argument('--gap', type=float, default=60)
a = ap.parse_args()
S = json.load(open(f'{a.project}/timeline/sentences.json', encoding='utf-8'))
strip = lambda s: re.sub(r'[\u064B-\u0652\u0670]', '', s)
HOOK = re.compile(r'؟|\?|لكن|لكنّ|انتظر|إلا|الا |سر|فجأة|المشكلة|الغريب|المفاجأة|لم يكن|ما لم|سنعرف|بعد قليل|في آخر|تخيل|ماذا لو|لماذا|كيف')
END = re.compile(r'في النهاية|وأخيرا|وأخيرًا|ختاما|ختامًا|قبل أن نختم|في ختام|الحلقة القادمة')
CTA = re.compile(r'اشترك')  # owner rule: one mid CTA after the first real case; flagged only before 40%
total = S[-1]['end']; hooks = [s for s in S if HOOK.search(strip(s['text']))]
gaps, prev = [], 0.0
for s in hooks:
    if s['start'] - prev > a.gap: gaps.append((prev, s['start']))
    prev = s['start']
if total - prev > a.gap: gaps.append((prev, total))
early = [s for s in S if (END.search(strip(s['text'])) and s['start'] < 0.85 * total) or (CTA.search(strip(s['text'])) and s['start'] < 0.40 * total)]
mm = lambda t: f'{int(t // 60)}:{int(t % 60):02d}'
print(f'{a.project}: {mm(total)}, {len(hooks)} re-hooks (one every {total / max(len(hooks), 1):.0f}s avg)')
for g0, g1 in gaps: print(f'  GAP {mm(g0)}–{mm(g1)} ({g1 - g0:.0f}s with no question/open loop)')
for s in early: print(f'  EARLY ENDING at {mm(s["start"])}: {s["text"][:60]}')
ok = not gaps and not early; print('  OK' if ok else f'  {len(gaps)} gap(s), {len(early)} early ending(s)'); sys.exit(0 if ok else 1)
