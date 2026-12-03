#!/usr/bin/env python3
"""Flag text in the inserts a project actually uses that sits where the camera push crops it
(y < 0.15 of frame height) or where it collides with the captions (0.80 < y < 0.97).
Usage: python3 tools/check_labels.py --project projects/<p>   (exit 1 if anything is flagged)"""
import argparse, json, re, sys
ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); a = ap.parse_args()
shots = json.load(open(f"{a.project}/story/shots.json"))["shots"]
used = {}
for s in shots:
    k = s["params"].get("kind")
    if s["params"].get("tpl") == "insert" and k: used.setdefault(k, s["id"])
src = open(f"{a.project}/scenes/shots/_tpl.js").read()
bad = 0
for k, sid in sorted(used.items()):
    m = re.search(rf"^  {re.escape(k)}: \(g", src, re.M)
    if not m: continue
    nxt = re.search(r"^  [a-zA-Z0-9]+: \(g|^};", src[m.end():], re.M)
    body = src[m.start(): m.end() + (nxt.start() if nxt else len(src))]
    for t in re.finditer(r"text\(g,([^;]{0,160}?)E\.H \* (0\.\d+)\s*[,)]", body):
        y = float(t.group(2))
        if y < 0.15 or 0.82 < y < 0.97:
            bad += 1; why = "cropped by camera push" if y < 0.15 else "collides with captions"
            print(f"⚠ {k} (first used {sid}): text at y={y} — {why}")
print("OK: labels in safe area" if not bad else f"{bad} label(s) to check")
sys.exit(1 if bad else 0)
