#!/usr/bin/env python3
"""ORIGIN EMPIRE sample v2 — 3D stills (Blender) + camera moves + captions + voice + SFX (no music)."""
import os, sys, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE, OUT = sys.argv[1], sys.argv[2]
W, H, FPS = 1920, 1080, 25
O, VO_DUR = 1.0, 31.87
TOTAL = O + VO_DUR + 3.0
NAVY = (16, 26, 42); GOLD = (196, 154, 72); IVORY = (232, 229, 221); STEEL = (82, 101, 121); CHAR = (23, 27, 34)

def F(n, s): return ImageFont.truetype(os.path.join(HERE, "fonts", n), s, layout_engine=ImageFont.Layout.RAQM)
def playfair(s, w=700):
    f = ImageFont.truetype(os.path.join(HERE, "fonts", "Playfair.ttf"), s)
    try: f.set_variation_by_axes([w])
    except Exception: pass
    return f
inter = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Medium.otf", s)
AR_B = F("PlexAr-Bold.ttf", 96); AR_M = F("PlexAr-Medium.ttf", 30); AR_S = F("PlexAr-SemiBold.ttf", 46)
AR_E = F("PlexAr-Medium.ttf", 48)

def ease(x): x = min(max(x, 0), 1); return x * x * (3 - 2 * x)

# ---------- shots: (file, start, end, zoom0, zoom1, pan0(x,y), pan1(x,y)) pan in fraction of frame ----------
SHOTS = [
    ("garage",    0.0,  4.25, 1.00, 1.10, (0.00, 0.00), (0.02, 0.01)),
    ("boardroom", 3.75, 8.15, 1.00, 1.09, (0.00, 0.02), (0.00, 0.00)),
    ("exit",      7.65, 12.55, 1.02, 1.14, (0.00, 0.00), (0.00, -0.01)),
    ("return",    12.05, 16.55, 1.10, 1.02, (0.00, 0.00), (0.00, 0.00)),
    ("crisis",    16.05, 19.55, 1.06, 1.06, (0.03, 0.00), (-0.03, 0.00)),
    ("desk",      19.05, 23.25, 1.12, 1.02, (0.00, 0.00), (0.00, 0.00)),
    ("skyline",   22.75, 29.2, 1.00, 1.07, (0.00, 0.02), (0.00, -0.01)),
]
XF = 0.5   # crossfade

def grade(img):
    a = np.asarray(img.convert("RGB"), np.float32)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx - w / 2) / (w * 0.6)) ** 2 + ((yy - h / 2) / (h * 0.62)) ** 2)
    a *= (1 - 0.45 * np.clip(r - 0.55, 0, 1) ** 1.3)[..., None]          # vignette
    lum = a.mean(axis=2, keepdims=True) / 255
    shadow = np.clip(1 - lum * 3, 0, 1)                                   # navy lift in shadows
    a = a + shadow * np.array(NAVY, np.float32) * 0.55
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

stills = {name: grade(Image.open(os.path.join(HERE, "final", f"{name}.png"))) for name, *_ in SHOTS}

def shot_frame(spec, t):
    name, a, b, z0, z1, p0, p1 = spec
    k = ease((t - a) / (b - a)) * 0.3 + 0.7 * min(max((t - a) / (b - a), 0), 1)   # gentle, near-linear
    z = z0 + (z1 - z0) * k
    px = p0[0] + (p1[0] - p0[0]) * k; py = p0[1] + (p1[1] - p0[1]) * k
    im = stills[name]; sw, sh = im.size
    cw, ch = sw / z, sh / z
    cx = sw / 2 + px * sw; cy = sh / 2 + py * sh
    cx = min(max(cx, cw / 2), sw - cw / 2); cy = min(max(cy, ch / 2), sh - ch / 2)
    return im.resize((W, H), Image.BICUBIC, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))

def text(img, s, font, color, xy, alpha, rtl=True, anchor="mm", shadow=True):
    if alpha <= 0.003: return
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    kw = {"direction": "rtl", "language": "ar"} if rtl else {}
    if shadow:
        d.text((xy[0] + 2, xy[1] + 3), s, font=font, fill=(0, 0, 0, int(150 * alpha)), anchor=anchor, **kw)
    d.text(xy, s, font=font, fill=color + (int(255 * alpha),), anchor=anchor, **kw)
    img.alpha_composite(layer)

def spaced(img, s, font, color, cx, cy, alpha, track):
    if alpha <= 0.003: return
    ws = [font.getlength(c) for c in s]; x = cx - (sum(ws) + track * (len(s) - 1)) / 2
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    for c, w in zip(s, ws):
        d.text((x, cy), c, font=font, fill=color + (int(255 * alpha),), anchor="lm"); x += w + track
    img.alpha_composite(layer)

def rect(img, box, color, alpha):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).rectangle(box, fill=color + (int(255 * alpha),)); img.alpha_composite(layer)

def lower_third(img, year, label, t, a, b):
    al = ease((t - a) / 0.5) * (1 - ease((t - (b - 0.5)) / 0.5))
    if al <= 0: return
    x = W - 120; y = H - 170
    grow = ease((t - a) / 0.6)
    rect(img, (x - 4, y - 70, x, y - 70 + 140 * grow), GOLD, al)
    text(img, year, playfair(64), GOLD, (x - 28, y - 32), al, rtl=False, anchor="rm")
    text(img, label, AR_S, IVORY, (x - 28, y + 42), al, anchor="rm")

rng = np.random.default_rng(3)
GRAIN = [rng.normal(0, 3.5, (H, W, 1)).astype(np.float32) for _ in range(6)]
WORDS = [(22.8, "قرارات"), (24.0, "أخطاء"), (25.2, "عودة")]
END = 28.7

def end_card(t):
    img = Image.new("RGBA", (W, H), NAVY + (255,))
    a = ease((t - END) / 0.9); cx, cy = W // 2, H // 2
    spaced(img, "ORIGIN EMPIRE", playfair(118), GOLD, cx, cy - 60, a, 18)
    half = 380 * ease((t - 29.2) / 1.0)
    ImageDraw.Draw(img).line([(cx - half, cy + 30), (cx + half, cy + 30)], fill=GOLD, width=2)
    spaced(img, "Every Fortune Has a Beginning.", inter(38), IVORY, cx, cy + 95, a * ease((t - 30.0) / 0.7), 2)
    text(img, "نروي القصة من بدايتها", AR_E, STEEL, (cx, cy + 175), a * ease((t - 30.6) / 0.7), shadow=False)
    return img

def frame(fi):
    t = fi / FPS
    img = None
    for spec in SHOTS:
        a, b = spec[1], spec[2]
        if a <= t <= b:
            fr = shot_frame(spec, t).convert("RGBA")
            w = 1.0
            if t < a + XF and spec is not SHOTS[0]: w = ease((t - a) / XF)
            img = fr if img is None else Image.blend(img, fr, w)
    if t >= END - 0.5:
        ec = end_card(t)
        w = ease((t - (END - 0.5)) / 0.9)
        img = ec if img is None else Image.blend(img, ec, w)
    # grain
    arr = np.asarray(img.convert("RGB"), np.float32) + GRAIN[fi % 6]
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    # captions
    lower_third(img, "1985", "الخروج من الشركة", t, 4.3, 11.9)
    lower_third(img, "1997", "العودة", t, 12.5, 18.9)
    xs = [W // 2 + 360, W // 2, W // 2 - 360]
    for (ts, wd), x in zip(WORDS, xs):
        al = ease((t - ts) / 0.45) * (1 - ease((t - 28.4) / 0.5))
        text(img, wd, AR_B, IVORY, (x, H // 2 + 20 * (1 - ease((t - ts) / 0.45))), al)
    # dramatization label (scenes only)
    lab = ease(t / 0.8) * (1 - ease((t - (END - 0.3)) / 0.5))
    text(img, "مشهد تمثيلي", AR_M, IVORY, (W - 56, 52), 0.7 * lab, anchor="rm")
    k = ease(t / 0.7) * (1 - ease((t - TOTAL + 0.9) / 0.9))
    if k < 1: img = Image.blend(Image.new("RGBA", img.size, (0, 0, 0, 255)), img, k)
    return img.convert("RGB")

if os.environ.get("TEST"):
    for ts in map(float, os.environ["TEST"].split(",")):
        frame(int(ts * FPS)).save(os.path.join(HERE, f"v2_{ts:05.1f}.png"))
    sys.exit(0)

silent = os.path.join(HERE, "v2_silent.mp4")
p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                      "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                      "-tune", "grain", "-pix_fmt", "yuv420p", silent], stdin=subprocess.PIPE)
n = int(TOTAL * FPS)
for fi in range(n):
    p.stdin.write(frame(fi).tobytes())
    if fi % 100 == 0: print("frame", fi, "/", n, flush=True)
p.stdin.close(); p.wait()
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", VOICE, "-i", os.path.join(HERE, "sfx.wav"),
    "-filter_complex",
    f"[1:a]adelay={int(O*1000)},aresample=48000[v];[2:a]aresample=48000,volume=0.9[s];"
    "[v][s]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[a]",
    "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-tune", "grain",
    "-maxrate", "10M", "-bufsize", "20M", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
    "-movflags", "+faststart", "-shortest", OUT], check=True)
print("done", OUT)
