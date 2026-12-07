#!/usr/bin/env python3
"""tools/replace_teaser.py — swap the "next episode" teaser line of a finished project for a new line
without re-transcribing or re-rendering the whole video (channel rule 2026-12-06: the teaser never names
the next episode's title, because titles change).

  python3 tools/replace_teaser.py --project projects/<p> [--deliverable ../deliverables/NN-x]

What it does (all in place; the old files are kept in <project>/build/teaser_backup/):
 1. finds the teaser words in timeline/words.json: «وَفِي الْحَلْقَةِ الْقَادِمَةِ: …» up to the word before «وَالْآنَ»
 2. finds the real pauses around it in input/voiceover.mp3 (silencedetect), voices the new line with the
    channel voice (Edge TTS, same settings as make_voice.py), and splices it in, keeping both pauses
 3. rewrites words.json / sentences.json: words before the teaser are untouched (so every earlier shot keeps
    its exact timing), the new words are spread over the new line, later words shift by the length change
 4. replaces the teaser in input/script.txt (and <deliverable>/script.txt) and the teaser card in build_shots.py
Then run build_shots.py + fix_opening.py and render from the first changed shot (tools/teaser_tail.sh).
"""
import argparse, json, os, re, shutil, subprocess, sys

LINE = "وَفِي الْحَلْقَةِ الْقَادِمَةِ: قِصَّةٌ جَدِيدَةٌ… أَغْرَبُ مِمَّا تَتَخَيَّلُ."
CARD = "قصة جديدة… أغرب مما تتخيل"
VOICE, RATE, PITCH = "ar-IQ-BasselNeural", "+15%", "-4Hz"

ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); ap.add_argument("--deliverable")
ap.add_argument("--line", default=LINE); ap.add_argument("--card", default=CARD); a = ap.parse_args()
P = a.project; B = f"{P}/build/teaser_backup"; os.makedirs(B, exist_ok=True)
run = lambda *c, **k: subprocess.run(c, check=True, capture_output=True, text=True, **k)
dur = lambda f: float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f).stdout)

D = json.load(open(f"{P}/timeline/words.json")); W = D["words"]; S = json.load(open(f"{P}/timeline/sentences.json"))
try:
    i = next(k for k in range(len(W) - 2) if W[k]["word"].startswith("وَفِي") and "الْحَلْقَةِ" in W[k + 1]["word"] and "الْقَادِمَةِ" in W[k + 2]["word"])
except StopIteration: sys.exit("teaser not found in words.json")
j = next((k for k in range(i, len(W)) if W[k]["word"].startswith("وَالْآنَ")), None)
if j is None: sys.exit("no «وَالْآنَ» after the teaser")
old_words = W[i:j]; old_text = " ".join(w["word"] for w in old_words)
if "قِصَّةٌ جَدِيدَةٌ" in old_text: sys.exit("already generic: " + old_text)
for f in ("input/voiceover.mp3", "timeline/words.json", "timeline/sentences.json", "input/script.txt", "build_shots.py"):
    if not os.path.exists(f"{B}/{os.path.basename(f)}"): shutil.copy(f"{P}/{f}", B)

# --- 2. audio: cut points at the pauses around the teaser
vo = f"{P}/input/voiceover.mp3"; full = f"{B}/full.wav"
run("ffmpeg", "-v", "error", "-y", "-i", vo, "-ar", "44100", "-ac", "1", full)
log = subprocess.run(["ffmpeg", "-i", full, "-af", "silencedetect=n=-38dB:d=0.08", "-f", "null", "-"], capture_output=True, text=True).stderr
sil = []; st = None
for m in re.finditer(r"silence_(start|end): ([\d.]+)", log):
    if m.group(1) == "start": st = float(m.group(2))
    elif st is not None: sil.append((st, float(m.group(2)))); st = None
def near(t, lo, hi):
    c = [s for s in sil if s[1] >= lo and s[0] <= hi]
    if not c: sys.exit(f"no pause found near {t:.2f}")
    return min(c, key=lambda s: abs((s[0] + s[1]) / 2 - t))
t0, t1 = old_words[0]["start"], old_words[-1]["end"]
s_before = near(t0, W[i - 1]["end"] - 0.3, t0 + 0.35)
s_after = near(t1, t1 - 0.35, W[j]["start"] + 0.3)
A = s_before[1] - 0.04          # keep the pause before, cut just before the teaser speech
Bc = s_after[0] + 0.04          # cut just after the teaser speech, keep the pause after
txt = f"{B}/line.txt"; open(txt, "w").write(a.line)
env = dict(os.environ, SSL_CERT_FILE=os.environ.get("SSL_CERT_FILE", "/root/.ccr/ca-bundle.crt"))
proxy = ["--proxy", os.environ["HTTPS_PROXY"]] if os.environ.get("HTTPS_PROXY") else []
for _ in range(3):
    r = subprocess.run(["edge-tts", *proxy, "--voice", VOICE, f"--rate={RATE}", f"--pitch={PITCH}", "-f", txt, "--write-media", f"{B}/line.mp3"], env=env, capture_output=True, text=True, timeout=120)
    if r.returncode == 0 and os.path.getsize(f"{B}/line.mp3") > 1000: break
else: sys.exit("edge-tts failed: " + r.stderr[-300:])
trim = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
# same loudness as the rest of the voiceover (tighten_voice.sh normalises to -16 LUFS)
run("ffmpeg", "-v", "error", "-y", "-i", f"{B}/line.mp3", "-af", trim + ",loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1", f"{B}/line.wav")
run("ffmpeg", "-v", "error", "-y", "-i", full, "-af", f"atrim=end={A},asetpts=N/SR/TB", f"{B}/a.wav")
run("ffmpeg", "-v", "error", "-y", "-i", full, "-af", f"atrim=start={Bc},asetpts=N/SR/TB", f"{B}/b.wav")
run("ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "0.04", f"{B}/p.wav")
lst = f"{B}/list.txt"; open(lst, "w").write("".join(f"file '{os.path.abspath(B)}/{x}.wav'\n" for x in ("a", "p", "line", "p", "b")))
run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c:a", "pcm_s16le", f"{B}/new.wav")
run("ffmpeg", "-v", "error", "-y", "-i", f"{B}/new.wav", "-c:a", "libmp3lame", "-b:a", "192k", "-ar", "44100", "-ac", "1", vo)
L = dur(f"{B}/line.wav"); n_start = A + 0.04; n_end = n_start + L
delta = (n_end + 0.04) - Bc     # length change; everything after Bc moves by delta

# --- 3. timeline
def mp(t):
    if t <= A: return t
    if t >= Bc: return round(t + delta, 3)
    return round(n_start + (t - A) / (Bc - A) * L, 3)
toks = a.line.split(); w8 = [len(re.sub(r"[ً-ْ]", "", x)) + 1 for x in toks]; tot = sum(w8); new, c = [], n_start
for x, k in zip(toks, w8):
    e = c + L * k / tot; new.append({"word": x, "start": round(c, 3), "end": round(e, 3)}); c = e
rest = [dict(w, start=round(w["start"] + delta, 3), end=round(w["end"] + delta, 3)) for w in W[j:]]
D["words"] = W[:i] + new + rest; json.dump(D, open(f"{P}/timeline/words.json", "w"), ensure_ascii=False, indent=1)
for s in S:
    if old_text in s["text"]: s["text"] = s["text"].replace(old_text, a.line)
    elif "الْحَلْقَةِ الْقَادِمَةِ" in s["text"]: s["text"] = re.sub(r"وَفِي الْحَلْقَةِ الْقَادِمَةِ:.*?[؟.]|وَفِي الْحَلْقَةِ الْقَادِمَةِ:.*$", a.line, s["text"], count=1)
    s["start"], s["end"] = mp(s["start"]), mp(s["end"])
json.dump(S, open(f"{P}/timeline/sentences.json", "w"), ensure_ascii=False, indent=1)
tp = f"{P}/timeline/transcript.txt"
if os.path.exists(tp): open(tp, "w").write("\n".join(s["text"] for s in S) + "\n")

# --- 4. script + board
pat = re.compile(r"وَفِي الْحَلْقَةِ الْقَادِمَةِ:[^؟]*؟")
for f in [f"{P}/input/script.txt"] + ([f"{a.deliverable}/script.txt"] if a.deliverable else []):
    t = open(f).read(); t2, n = pat.subn(a.line, t, count=1)
    print(f"{f}: {'replaced' if n else 'TEASER NOT FOUND'}"); open(f, "w").write(t2)
bs = open(f"{P}/build_shots.py").read()
bs2, n = re.subn(r'(b\("وفي الحلقه القادمه", bl\(")[^"]*(")', lambda m: m.group(1) + a.card + m.group(2), bs, count=1)
open(f"{P}/build_shots.py", "w").write(bs2); print("build_shots card:", "replaced" if n else "NOT FOUND")
print(f"old: {old_text}\nnew: {a.line}\ncut {A:.2f}–{Bc:.2f}  new line {L:.2f}s  delta {delta:+.2f}s  voice {dur(vo):.2f}s")
