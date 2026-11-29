#!/usr/bin/env python3
"""ORIGIN EMPIRE EP001 — full-episode compositor.
python3 compose_ep1.py plan|audio|video|mux|test <args>"""
import os, sys, json, math, subprocess, functools
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from shotlist import SHOTS, CHAPTERS

EP = "/home/user/-/ORIGIN_EMPIRE/EP001_steve_jobs"
VO_DIR = f"{EP}/assets/voiceover"
W, H, FPS = 1920, 1080, 25
NAVY = (16, 26, 42); GOLD = (196, 154, 72); IVORY = (232, 229, 221); STEEL = (82, 101, 121)
CHAR = (23, 27, 34); BRONZE = (128, 100, 58)
XF = 0.35                 # crossfade seconds
TITLE_DUR, CH_DUR, END_TAIL = 5.0, 3.2, 4.5

# ------------------------------------------------------------------ plan
def build_plan():
    sents = json.load(open(os.path.join(HERE, "sentences.json"), encoding="utf-8"))
    by_seg = {}
    for s in sents: by_seg.setdefault(s["seg"], []).append(s)
    items, vo_place, events = [], [], []
    t = 0.6
    for seg, shots in SHOTS.items():
        ch = CHAPTERS[seg]
        if ch:
            items.append(dict(start=t, end=t + CH_DUR, vis=("CH", ch[0], ch[1]), ov=None))
            events.append(("chapter", t)); t += CH_DUR + 0.25
        vo_start = t
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                             "-of", "csv=p=0", f"{VO_DIR}/{seg}.mp3"]))
        vo_place.append((seg, vo_start, dur))
        for s, spec in zip(by_seg[seg], shots):
            a, b = vo_start + s["start"], vo_start + s["end"]
            if spec is None:
                items[-1]["end"] = b; continue
            vis, ov = (spec if isinstance(spec, tuple) else (spec, None))
            n = len(vis)
            for k, v in enumerate(vis):
                items.append(dict(start=a + (b - a) * k / n, end=a + (b - a) * (k + 1) / n, vis=v,
                                  ov=ov if (ov and (("lower" in ov and k == 0) or ("words" in ov and k == n - 1))) else None))
                if v[0] in ("Y", "N", "C", "T", "Q"): events.append((v[0], items[-1]["start"]))
        t = vo_start + dur
        if seg == "OE_EP001_VO_01_Hook":
            t += 0.4
            items.append(dict(start=t, end=t + TITLE_DUR, vis=("TITLE",), ov=None))
            events.append(("title", t)); t += TITLE_DUR + 0.3
        else:
            t += 0.5
    # extend END card to the tail
    items[-1]["end"] = t + END_TAIL
    total = items[-1]["end"]
    for it in items:
        if it["vis"][0] == "END": events.append(("end", it["start"]))
    plan = dict(items=items, vo=vo_place, events=events, total=total)
    json.dump(plan, open(os.path.join(HERE, "plan.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return plan

# ------------------------------------------------------------------ fonts / text cache
FD = os.path.join(ROOT, "fonts")
@functools.lru_cache(None)
def font(kind, size):
    if kind == "ar": return ImageFont.truetype(f"{FD}/PlexAr-Bold.ttf", size, layout_engine=ImageFont.Layout.RAQM)
    if kind == "ars": return ImageFont.truetype(f"{FD}/PlexAr-SemiBold.ttf", size, layout_engine=ImageFont.Layout.RAQM)
    if kind == "arm": return ImageFont.truetype(f"{FD}/PlexAr-Medium.ttf", size, layout_engine=ImageFont.Layout.RAQM)
    if kind == "pf":
        f = ImageFont.truetype(f"{FD}/Playfair.ttf", size)
        try: f.set_variation_by_axes([700])
        except Exception: pass
        return f
    return ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Medium.otf", size)

def is_ar(s): return any("؀" <= c <= "ۿ" for c in s)

@functools.lru_cache(4096)
def text_img(s, kind, size, color, shadow=True, track=0):
    f = font(kind, size)
    kw = {"direction": "rtl", "language": "ar"} if is_ar(s) and kind.startswith("ar") else {}
    if track:
        ws = [f.getlength(c) for c in s]; w = int(sum(ws) + track * (len(s) - 1)) + 20; h = int(size * 1.5)
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); x = 10
        for c, cw in zip(s, ws): d.text((x, h // 2), c, font=f, fill=color + (255,), anchor="lm"); x += cw + track
        return im
    l, t, r, b = ImageDraw.Draw(Image.new("RGBA", (1, 1))).textbbox((0, 0), s, font=f, **kw)
    pad = 12
    im = Image.new("RGBA", (r - l + 2 * pad, b - t + 2 * pad), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if shadow: d.text((pad - l + 2, pad - t + 3), s, font=f, fill=(0, 0, 0, 140), **kw)
    d.text((pad - l, pad - t), s, font=f, fill=color + (255,), **kw)
    return im

def put(img, s, kind, size, color, cx, cy, alpha=1.0, anchor="m", shadow=True, track=0):
    if alpha <= 0.004 or not s: return
    ti = text_img(s, kind, size, color, shadow, track)
    if alpha < 0.999:
        a = ti.getchannel("A").point(lambda v: int(v * alpha)); ti = ti.copy(); ti.putalpha(a)
    w, h = ti.size
    x = cx - w // 2 if anchor == "m" else (cx - w if anchor == "r" else cx)
    img.alpha_composite(ti, dest=(int(x), int(cy - h // 2)))

def ease(x): x = min(max(x, 0.0), 1.0); return x * x * (3 - 2 * x)

def rect(img, box, color, alpha):
    if alpha <= 0: return
    x0, y0, x1, y1 = [int(v) for v in box]
    if x1 <= x0 or y1 <= y0: return
    img.alpha_composite(Image.new("RGBA", (x1 - x0, y1 - y0), color + (int(255 * alpha),)), dest=(x0, y0))

# ------------------------------------------------------------------ backgrounds
_yy, _xx = np.mgrid[0:H, 0:W].astype(np.float32)
_r = np.sqrt(((_xx - W * .5) / (W * .62)) ** 2 + ((_yy - H * .46) / (H * .7)) ** 2)
_t = np.clip(_r, 0, 1) ** 1.4
_BG = (np.array(NAVY, np.float32) * (1 - _t)[..., None] + np.array(CHAR, np.float32) * _t[..., None])
_BG *= (1 - .35 * np.clip(_r - .75, 0, 1))[..., None]
BG_IMG = Image.fromarray(np.clip(_BG, 0, 255).astype(np.uint8)).convert("RGBA")
def card_bg(): return BG_IMG.copy()

# ------------------------------------------------------------------ stills
@functools.lru_cache(12)
def still(name):
    fn = os.path.join(HERE, "stills", f"{name}.png")
    if not os.path.exists(fn) or os.environ.get("ALLOW_PREVIEW") and not os.path.exists(fn):
        if not os.environ.get("ALLOW_PREVIEW"): raise FileNotFoundError(fn)
        fn = os.path.join(ROOT, "prev1", f"{name}.png")
        if not os.path.exists(fn): fn = os.path.join(ROOT, "final", f"{name}.png")
        if not os.path.exists(fn): fn = os.path.join(ROOT, "prev", f"{name}.png")
    im = Image.open(fn).convert("RGB")
    if im.size[0] < 1900: im = im.resize((2040, 1148), Image.BICUBIC)
    a = np.asarray(im, np.float32); h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx - w / 2) / (w * .6)) ** 2 + ((yy - h / 2) / (h * .62)) ** 2)
    a *= (1 - .45 * np.clip(r - .55, 0, 1) ** 1.3)[..., None]
    lum = a.mean(axis=2, keepdims=True) / 255
    a = a + np.clip(1 - lum * 3, 0, 1) * np.array(NAVY, np.float32) * .55
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

MOVES = {"in": (1.0, 1.10, 0, 0, 0, 0), "out": (1.10, 1.0, 0, 0, 0, 0),
         "left": (1.09, 1.09, .03, 0, -.03, 0), "right": (1.09, 1.09, -.03, 0, .03, 0),
         "up": (1.09, 1.09, 0, .03, 0, -.03), "down": (1.09, 1.09, 0, -.03, 0, .03)}

def scene_frame(name, move, k):
    z0, z1, x0, y0, x1, y1 = MOVES[move]
    k = 0.3 * ease(k) + 0.7 * min(max(k, 0), 1)
    z = z0 + (z1 - z0) * k; px = x0 + (x1 - x0) * k; py = y0 + (y1 - y0) * k
    im = still(name); sw, sh = im.size; cw, ch = sw / z, sh / z
    cx = min(max(sw / 2 + px * sw, cw / 2), sw - cw / 2); cy = min(max(sh / 2 + py * sh, ch / 2), sh - ch / 2)
    return im.resize((W, H), Image.BICUBIC, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)).convert("RGBA")

# ------------------------------------------------------------------ cards
def gold_line(img, cy, half, alpha, w=2):
    rect(img, (W / 2 - half, cy - w / 2, W / 2 + half, cy + w / 2), GOLD, alpha)

def card_year(lt, d, year, cap):
    img = card_bg(); a = ease(lt / .5)
    y = int(year); start = y - 6; n = min(6, int(lt / .1))
    shown = str(start + n) if lt < .7 else year
    put(img, shown, "pf", 230, GOLD, W / 2, H / 2 - 50, a)
    gold_line(img, H / 2 + 70, 220 * ease((lt - .4) / .8), a * .8)
    put(img, cap, "arm", 50, IVORY, W / 2, H / 2 + 140, a * ease((lt - .6) / .5))
    return img

def card_title(lt, d, title, sub):
    img = card_bg(); a = ease(lt / .5)
    big = 120 if len(title) < 14 else 84
    put(img, title, "ar" if is_ar(title) else "pf", big, IVORY, W / 2, H / 2 - 40 + 10 * (1 - a), a)
    if sub:
        gold_line(img, H / 2 + 55, 160 * ease((lt - .3) / .7), a * .8)
        if is_ar(sub): put(img, sub, "arm", 46, GOLD if len(sub) < 10 else STEEL, W / 2, H / 2 + 120, a * ease((lt - .5) / .5))
        else: put(img, sub, "in", 36, STEEL, W / 2, H / 2 + 115, a * ease((lt - .5) / .5), track=10)
    return img

def card_number(lt, d, num, cap):
    img = card_bg(); a = ease(lt / .4)
    sc = 0.94 + 0.06 * ease(lt / .8)
    put(img, num, "ar" if is_ar(num) else "pf", int(190 * sc), GOLD, W / 2, H / 2 - 40, a)
    gold_line(img, H / 2 + 80, 200 * ease((lt - .3) / .7), a * .7)
    put(img, cap, "arm", 46, IVORY, W / 2, H / 2 + 150, a * ease((lt - .5) / .5))
    return img

def card_quote(lt, d, q, attr):
    img = card_bg(); a = ease(lt / .6)
    put(img, "”", "pf", 260, GOLD, W / 2 + 430, H / 2 - 120, a * .6, shadow=False)
    put(img, q, "ars", 96, IVORY, W / 2, H / 2 - 20, a)
    put(img, attr, "arm", 36, STEEL, W / 2, H / 2 + 110, a * ease((lt - .6) / .6))
    return img

def card_chapter(lt, d, num, title):
    img = card_bg(); a = ease(lt / .6) * (1 - ease((lt - (d - .5)) / .5))
    put(img, num, "arm", 40, GOLD, W / 2, H / 2 - 80, a)
    gold_line(img, H / 2 - 35, 120 * ease((lt - .2) / .8), a * .8)
    put(img, title, "ar", 110, IVORY, W / 2, H / 2 + 50, a)
    return img

def card_titleseq(lt, d):
    img = card_bg(); a = ease(lt / .9) * (1 - ease((lt - (d - .6)) / .6))
    put(img, "ORIGIN EMPIRE", "pf", 52, GOLD, W / 2, H / 2 - 190, a, track=14, shadow=False)
    gold_line(img, H / 2 - 135, 240 * ease((lt - .5) / 1.0), a * .7)
    put(img, "ستيف جوبز", "ar", 130, IVORY, W / 2, H / 2 - 30, a * ease((lt - .6) / .6))
    put(img, "كيف بنى إمبراطورية آبل ثم عاد لينقذها؟", "ars", 54, IVORY, W / 2, H / 2 + 100, a * ease((lt - 1.2) / .6))
    return img

def card_end(lt, d):
    img = card_bg(); a = ease(lt / .9); cx, cy = W // 2, H // 2
    put(img, "ORIGIN EMPIRE", "pf", 118, GOLD, cx, cy - 60, a, track=18, shadow=False)
    gold_line(img, cy + 30, 380 * ease((lt - .5) / 1.0), a * .7)
    put(img, "Every Fortune Has a Beginning.", "in", 38, IVORY, cx, cy + 95, a * ease((lt - 1.2) / .7), shadow=False, track=2)
    put(img, "نروي القصة من بدايتها", "arm", 48, STEEL, cx, cy + 175, a * ease((lt - 1.8) / .7), shadow=False)
    return img

def bars(img, vals, labels, lt, maxv, unit_fmt, base_y=H / 2 + 230, top=420, colors=None):
    n = len(vals); bw = 230; gap = 200
    xs = [W / 2 + (n - 1) * (bw + gap) / 2 - i * (bw + gap) for i in range(n)]       # RTL order
    for i, (v, lab, x) in enumerate(zip(vals, labels, xs)):
        g = ease((lt - .3 - i * .5) / 1.0); hgt = abs(v) / maxv * top * g
        col = (colors or [GOLD] * n)[i]
        if v >= 0: rect(img, (x - bw / 2, base_y - hgt, x + bw / 2, base_y), col, .95)
        else: rect(img, (x - bw / 2, base_y, x + bw / 2, base_y + hgt), col, .95)
        ty = base_y - hgt - 50 if v >= 0 else base_y + hgt + 50
        put(img, unit_fmt(v), "pf" if not is_ar(unit_fmt(v)) else "ar", 64, IVORY, x, ty, ease((lt - .9 - i * .5) / .4))
        put(img, lab, "arm", 40, STEEL, x, base_y + (40 if v >= 0 else -40), ease((lt - .2) / .4))
    rect(img, (W / 2 - 600, base_y - 1, W / 2 + 600, base_y + 1), IVORY, .35)

def card_chart(lt, d, cid):
    img = card_bg(); a = ease(lt / .4)
    if cid == "ipo":
        put(img, "سعر سهم آبل — 12 ديسمبر 1980", "ars", 50, IVORY, W / 2, 140, a)
        bars(img, [22, 29], ["الافتتاح", "الإغلاق"], lt, 32, lambda v: f"${v}")
    elif cid == "loss97":
        put(img, "صافي خسارة آبل — السنة المالية 1997", "ars", 50, IVORY, W / 2, 140, a)
        bars(img, [-1.05], ["1997"], lt, 1.3, lambda v: "−$1.05B", base_y=330, top=480, colors=[BRONZE])
        put(img, "B = مليار دولار — المصدر: نتائج آبل المالية (CNN Money، 1997)", "arm", 28, STEEL, W / 2, H - 70, a * .8, shadow=False)
    elif cid == "profit98":
        put(img, "من الخسارة إلى الربح", "ars", 50, IVORY, W / 2, 120, a)
        bars(img, [-1045, 309], ["1997", "1998"], lt, 1100, lambda v: (f"−${abs(v):,}M" if v < 0 else f"+${v}M"),
             base_y=H / 2 + 20, top=360, colors=[BRONZE, GOLD])
        put(img, "صافي النتيجة السنوية (M = مليون دولار) — المصدر: CNN Money / تقرير آبل السنوي", "arm", 28, STEEL, W / 2, H - 60, a * .8, shadow=False)
    elif cid == "mcap":
        put(img, "القيمة السوقية عند الإغلاق — 10 أغسطس 2011", "ars", 50, IVORY, W / 2, 140, a)
        bars(img, [337.2, 330.9], ["آبل", "إكسون موبيل"], lt, 380, lambda v: f"{v}", colors=[GOLD, STEEL])
        put(img, "بمليارات الدولارات — المصدر: MacRumors / Bloomberg", "arm", 28, STEEL, W / 2, H - 60, a * .8, shadow=False)
    elif cid == "timeline":
        xr, xl, ly = W / 2 + 560, W / 2 - 560, H / 2 + 20
        rect(img, (xl, ly - 2, xr, ly + 2), STEEL, a * .8)
        p = ease((lt - .5) / 2.0); rect(img, (xr - (xr - xl) * p, ly - 3, xr, ly + 3), GOLD, a)
        put(img, "1997", "pf", 90, IVORY, xr, ly + 90, a); put(img, "2011", "pf", 90, GOLD, xl, ly + 90, a * ease((lt - 2.2) / .5))
        put(img, "خسارة تتجاوز مليار دولار", "arm", 40, STEEL, xr, ly - 70, a)
        put(img, "الأعلى قيمة في العالم", "arm", 40, GOLD, xl, ly - 70, a * ease((lt - 2.4) / .5))
        put(img, "14 عامًا", "ars", 60, IVORY, W / 2, ly - 170, a * ease((lt - 1.2) / .6))
    elif cid == "grid":
        cx, cy, cw, chh = W / 2, H / 2 + 40, 360, 220
        put(img, "خطة التقليص", "ars", 48, IVORY, W / 2, 110, a)
        g1 = ease((lt - .3) / 1.0)
        rect(img, (cx - 1, cy - chh * g1, cx + 1, cy + chh * g1), GOLD, a)
        rect(img, (cx - cw * g1, cy - 1, cx + cw * g1, cy + 1), GOLD, a)
        put(img, "للمستخدم العادي", "arm", 38, IVORY, cx + cw / 2, cy - chh - 40, ease((lt - 1.0) / .5))
        put(img, "للمحترفين", "arm", 38, IVORY, cx - cw / 2, cy - chh - 40, ease((lt - 1.6) / .5))
        put(img, "مكتبي", "arm", 38, IVORY, cx + cw + 110, cy - chh / 2, ease((lt - 10.8) / .5))
        put(img, "محمول", "arm", 38, IVORY, cx + cw + 110, cy + chh / 2, ease((lt - 11.6) / .5))
        for i, (dx, dy) in enumerate(((1, -1), (-1, -1), (1, 1), (-1, 1))):
            al = ease((lt - (13.9 + i * .3)) / .4)
            rect(img, (cx + dx * cw / 2 - 40, cy + dy * chh / 2 - 40, cx + dx * cw / 2 + 40, cy + dy * chh / 2 + 40), GOLD, al * .9)
        # other products fading out
        for i in range(14):
            x = 160 + (i % 7) * 40 if i < 7 else W - 400 + (i % 7) * 40
            y = 300 + (i // 7) * 380
            al = ease((lt - 2.0) / .6) * (1 - ease((lt - (16.2 + i * .05)) / .5))
            for j in range(4): rect(img, (x, y + j * 70, x + 28, y + j * 70 + 28), STEEL, al * .7)
        put(img, "منتجٌ واحد في كل مربع", "ars", 44, GOLD, W / 2, H - 90, ease((lt - 14.2) / .5))
    return img

# ------------------------------------------------------------------ overlays
def overlay(img, ov, lt, d):
    if not ov: return
    if "lower" in ov:
        big, small = ov["lower"]
        al = ease((lt - .3) / .5) * (1 - ease((lt - (d - .5)) / .4))
        if al <= 0: return
        x = W - 120; y = H - 175
        rect(img, (x - 4, y - 70, x, y - 70 + 140 * ease((lt - .3) / .6)), GOLD, al)
        put(img, big, "pf" if not is_ar(big) else "ar", 62 if not is_ar(big) else 54, GOLD if not is_ar(big) else IVORY,
            x - 28, y - 30, al, anchor="r")
        put(img, small, "ars", 40, IVORY if not is_ar(big) else GOLD, x - 28, y + 40, al, anchor="r")
    if "words" in ov:
        ws = ov["words"]; xs = [W / 2 + 380, W / 2, W / 2 - 380]
        for i, (w_, x) in enumerate(zip(ws, xs)):
            ts = d * (0.12 + i * 0.25)
            al = ease((lt - ts) / .45) * (1 - ease((lt - (d - .4)) / .4))
            put(img, w_, "ar", 96, IVORY, x, H / 2 + 18 * (1 - ease((lt - ts) / .45)), al)

# ------------------------------------------------------------------ frame
def vis_frame(it, t):
    lt = t - it["start"]; d = it["end"] - it["start"]; v = it["vis"]; k = v[0]
    if k == "S": img = scene_frame(v[1], v[2], lt / max(d, .1))
    elif k == "Y": img = card_year(lt, d, v[1], v[2])
    elif k == "T": img = card_title(lt, d, v[1], v[2])
    elif k == "N": img = card_number(lt, d, v[1], v[2])
    elif k == "Q": img = card_quote(lt, d, v[1], v[2])
    elif k == "C": img = card_chart(lt, d, v[1])
    elif k == "CH": img = card_chapter(lt, d, v[1], v[2])
    elif k == "TITLE": img = card_titleseq(lt, d)
    elif k == "END": img = card_end(lt, d)
    overlay(img, it["ov"], lt, d)
    if k == "S": put(img, "مشهد تمثيلي", "arm", 28, IVORY, W - 56, 50, .7, anchor="r")
    return img

rng = np.random.default_rng(3)
GRAIN = [rng.normal(0, 3.2, (H, W, 1)).astype(np.float32) for _ in range(5)]

def frame(plan, fi):
    t = fi / FPS; items = plan["items"]
    cur = None
    for i, it in enumerate(items):
        if it["start"] <= t < it["end"]: cur = i; break
    if cur is None:
        return Image.new("RGB", (W, H), (0, 0, 0))
    it = items[cur]; img = vis_frame(it, t)
    if cur > 0 and t - it["start"] < XF and abs(items[cur - 1]["end"] - it["start"]) < 0.05:
        prev = vis_frame(items[cur - 1], t)
        img = Image.blend(prev, img, ease((t - it["start"]) / XF))
    elif cur > 0 and t - it["start"] < .5:               # after a gap: fade from black
        img = Image.blend(Image.new("RGBA", (W, H), (0, 0, 0, 255)), img, ease((t - it["start"]) / .5))
    if it["end"] - t < .5 and (cur + 1 >= len(items) or items[cur + 1]["start"] - it["end"] > 0.05):
        img = Image.blend(Image.new("RGBA", (W, H), (0, 0, 0, 255)), img, ease((it["end"] - t) / .5))
    arr = np.asarray(img.convert("RGB"), np.float32) + GRAIN[fi % 5]
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

def render_chunk(a, b, out):
    plan = json.load(open(os.path.join(HERE, "plan.json"), encoding="utf-8"))
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "fast", "-crf", "21", "-tune", "grain",
                          "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for fi in range(a, b):
        p.stdin.write(frame(plan, fi).tobytes())
        if (fi - a) % 500 == 0: print(out, fi - a, "/", b - a, flush=True)
    p.stdin.close(); p.wait()

# ------------------------------------------------------------------ audio
SR = 48000
def decode(f):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, np.float32)

def build_audio(out):
    plan = json.load(open(os.path.join(HERE, "plan.json"), encoding="utf-8"))
    N = int(plan["total"] * SR) + SR
    vo = np.zeros(N, np.float32); fx = np.zeros(N, np.float32)
    for seg, st, dur in plan["vo"]:
        x = decode(f"{VO_DIR}/{seg}.mp3"); i = int(st * SR); vo[i:i + len(x)] += x[:N - i]
    r = np.random.default_rng(1)
    def add(sig, at, g):
        i = int(at * SR); j = min(N, i + len(sig))
        if i < N: fx[i:j] += g * sig[:j - i]
    def lp(x, k): return np.convolve(x, np.ones(k) / k, mode="same")
    def boom(f0, d, tau):
        x = np.arange(int(d * SR)) / SR; f = f0 * (1 + .6 * np.exp(-x / .08))
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / tau)
    def noise(d): return r.normal(0, 1, int(d * SR)).astype(np.float32)
    def tick():
        x = np.arange(int(.03 * SR)) / SR
        return np.sin(2 * np.pi * 2300 * x) * np.exp(-x / .006) + .5 * noise(.03) * np.exp(-x / .002)
    def whoosh(d=1.2):
        w = lp(noise(d), 24); e = np.sin(np.pi * np.linspace(0, 1, len(w))) ** 2
        return w * e / (np.abs(w).max() + 1e-9)
    def shimmer():
        x = np.arange(int(3 * SR)) / SR
        s = sum(np.sin(2 * np.pi * f * x) * np.exp(-x / tau) for f, tau in ((1210, .9), (1873, .7), (2911, .5), (4130, .35)))
        return s / 4 * np.clip(x / .01, 0, 1)
    # room tone
    room = lp(lp(r.normal(0, 1, N).astype(np.float32), 300), 150); room /= np.abs(room).max() + 1e-9
    fx += .03 * room
    for kind, t in plan["events"]:
        if kind in ("title", "end"):
            add(whoosh(1.0), t - .8, .10); add(boom(40, 3.0, .9), t, .55); add(shimmer(), t, .09)
        elif kind == "chapter":
            add(whoosh(1.2), t - .6, .10); add(boom(52, 1.8, .5), t + .1, .32)
        elif kind == "Y":
            for k in range(6): add(tick(), t + k * .1, .09)
            add(boom(55, 1.4, .4), t + .65, .26)
        elif kind == "N":
            add(boom(62, 1.2, .35), t + .05, .24)
        elif kind in ("T", "Q", "C"):
            add(boom(90, .5, .1), t + .05, .14); add(whoosh(.7), t - .3, .04)
    # gentle ducking of fx under voice
    env = np.convolve(np.abs(vo), np.ones(SR // 10) / (SR // 10), mode="same")
    duck = 1 - .5 * np.clip(env / .05, 0, 1)
    mix = vo + fx * duck
    tmp = os.path.join(HERE, "mix_raw.f32"); mix.astype(np.float32).tofile(tmp)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", tmp,
                    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "-c:a", "pcm_s16le", out], check=True)
    os.remove(tmp)

# ------------------------------------------------------------------ main
if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "plan":
        p = build_plan(); print("items", len(p["items"]), "total %.1fs" % p["total"])
        gaps = [(round(b["start"] - a["end"], 2)) for a, b in zip(p["items"], p["items"][1:]) if b["start"] - a["end"] > .05]
        long = [(round(it["end"] - it["start"], 1), it["vis"][:2]) for it in p["items"] if it["end"] - it["start"] > 7.5]
        print("gaps", gaps); print("long items", long)
    elif cmd == "test":
        plan = json.load(open(os.path.join(HERE, "plan.json"), encoding="utf-8"))
        for ts in map(float, sys.argv[2].split(",")):
            frame(plan, int(ts * FPS)).save(os.path.join(HERE, f"t_{ts:07.2f}.png"))
    elif cmd == "chunk":
        render_chunk(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
    elif cmd == "audio":
        build_audio(sys.argv[2])
