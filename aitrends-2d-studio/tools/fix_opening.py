#!/usr/bin/env python3
"""Rework the first ~30 s of story/shots.json to the 2026-12-03 opening rules:
 - no separate static title card: the title is overlaid (params.ttl) on the first moving shots (until --ttl-until s)
 - no template/scene repeated more than twice in a row in the opening: the middle repeat becomes a hero close-up
 - shots longer than --max s in the opening are split, the second part a close-up of the hero
Prints the time T (s) up to which the opening changed; render 0..T and splice. Usage:
  python3 tools/fix_opening.py --project projects/<p> --hero YOU [--set home] [--until 30]"""
import argparse, json, copy
ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); ap.add_argument("--hero", default="YOU")
ap.add_argument("--set", default=None); ap.add_argument("--until", type=float, default=30.0); ap.add_argument("--ttl-until", type=float, default=6.5)
ap.add_argument("--max", type=float, default=3.2); a = ap.parse_args()
f = f"{a.project}/story/shots.json"; story = json.load(open(f)); S = story["shots"]
orig_bounds = [s["start"] for s in S]
EXPR = ["surprised", "smile"]
def key(s): p = s["params"]; return (p.get("tpl"), p.get("kind") or p.get("set") or p.get("str", "")[:12])
def face(src, i):
    st = a.set or src["params"].get("set") or "home"
    if st in ("archive", ""): st = "home"
    return {"tpl": "face", "who": a.hero, "set": st, "expr": EXPR[i % len(EXPR)], "side": [0.0, 0.3][i % 2], "rimSide": 1}
# 1) drop the title card, give its time to the next shot, remember the title lines
lines = None
if S and S[0]["params"].get("tpl") == "title":
    lines = S[0]["params"].get("lines"); nxt = S[1]; nxt["start"] = 0.0; nxt["in"] = {"type": "cut"}
    nxt["sfx"] = (S[0].get("sfx") or []) + (nxt.get("sfx") or []); S.pop(0)
# 2) split long opening shots, alternating with hero close-ups
out = []; k = 0
for s in S:
    d = s["end"] - s["start"]
    if s["start"] < a.until and d > a.max and s["params"].get("tpl") not in ("bigline",):
        n = max(2, round(d / 2.6)); step = d / n
        for j in range(n):
            s2 = copy.deepcopy(s); s2["start"] = round(s["start"] + j * step, 3); s2["end"] = round(s["start"] + (j + 1) * step, 3)
            if j > 0: s2["in"] = {"type": "cut"}; s2["sfx"] = []
            if j % 2 == 1: s2["params"] = face(s, k); s2["scene"] = "face"; k += 1
            out.append(s2)
    else: out.append(s)
S = out
# 3) no more than two identical scenes in a row in the opening
for i in range(2, len(S)):
    if S[i]["start"] >= a.until: break
    if key(S[i]) == key(S[i - 1]) == key(S[i - 2]): S[i - 1]["params"] = face(S[i - 1], k); S[i - 1]["scene"] = "face"; k += 1
# 4) title overlay on the first shots
if lines:
    ttl_shots = []
    for s in S:
        if s["start"] >= a.ttl_until or s["params"].get("tpl") == "bigline": break  # never overlay the title on a text card
        ttl_shots.append(s)
    for j, s in enumerate(ttl_shots):
        s["params"]["ttl"] = {"lines": lines, "in": j == 0, "out": j == len(ttl_shots) - 1}
        s["params"].pop("label", None)  # insert top label would collide with the title
        if "labels" in s["params"]: s["params"]["labels"] = [L for L in s["params"]["labels"] if L.get("y", 0.2) > 0.4 or L.get("s") == "تمثيل"]
for i, s in enumerate(S): s["id"] = f"s{i + 1:03d}"
story["shots"] = S; json.dump(story, open(f, "w"), ensure_ascii=False, indent=1)
T = min([b for b in orig_bounds if b >= a.until] or [S[-1]["end"]])
op = [s for s in S if s["start"] < a.until]
print(f"opening shots: {len(op)} in {a.until:.0f}s; changed up to T={T}")
