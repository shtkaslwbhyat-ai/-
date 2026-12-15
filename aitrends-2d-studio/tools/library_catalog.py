"""tools/library_catalog.py — list the characters and backgrounds that already exist, so nobody redraws them.

  python3 tools/library_catalog.py --project projects/<slug> [--out ../docs/visual-library.md]

Reads scenes/cast.js (export const NAME = {...} // comment) and scenes/shots/_tpl.js
(background keys: bg === 'key', grouped by the helper that draws them; animals: k === 'key').
"""
import argparse, os, re

ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); ap.add_argument("--out", default="../docs/visual-library.md"); a = ap.parse_args()
cast = open(os.path.join(a.project, "scenes/cast.js"), encoding="utf-8").read()
tpl = open(os.path.join(a.project, "scenes/shots/_tpl.js"), encoding="utf-8").read()

chars = []
for m in re.finditer(r"^export const ([A-Z][A-Z0-9_]*)\s*=\s*(\{[^\n]*?\});?[ \t]*(?://\s*(.*))?$", cast, re.M):
    chars.append((m.group(1), m.group(2), (m.group(3) or "").strip()))

# background keys grouped by helper function (mkBg / dbBg / cBg / drBg …)
helpers = {}
for m in re.finditer(r"^function (\w*Bg)\s*\(", tpl, re.M):
    start = m.start(); nxt = re.search(r"^function ", tpl[m.end():], re.M)
    body = tpl[start: m.end() + (nxt.start() if nxt else len(tpl))]
    keys = sorted(set(re.findall(r"bg === '([a-z0-9_]+)'", body)))
    if keys: helpers[m.group(1)] = keys
animals = sorted(set(re.findall(r"k === '([a-z0-9_]+)'", tpl)))
scenes = sorted(set(re.findall(r"sc === '([a-z0-9_]+)'", tpl)))

L = ["# المكتبة البصرية — الشخصيات والخلفيات الموجودة",
     f"مولّد تلقائيًا من {a.project} بـ tools/library_catalog.py. **راجعه قبل رسم أي شخصية أو خلفية جديدة.**", "",
     f"## الشخصيات ({len(chars)}) — scenes/cast.js", "| الاسم | الشكل | ملاحظة |", "|---|---|---|"]
L += [f"| {n} | `{d}` | {c} |" for n, d, c in chars]
L += ["", "## الخلفيات (حسب الدالة التي ترسمها في _tpl.js)"]
for h, ks in helpers.items(): L.append(f"- **{h}**: " + "، ".join(ks))
if animals: L += ["", "## الحيوانات (beast)", "، ".join(animals)]
L += ["", f"## مشاهد الإدراج الجاهزة ({len(scenes)})", "، ".join(scenes), ""]
open(a.out, "w", encoding="utf-8").write("\n".join(L))
print(f"{len(chars)} characters, {sum(map(len, helpers.values()))} backgrounds in {len(helpers)} helpers, {len(animals)} animals, {len(scenes)} insert scenes -> {a.out}")
