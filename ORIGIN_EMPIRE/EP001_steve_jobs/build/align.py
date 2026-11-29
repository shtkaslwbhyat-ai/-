import re, subprocess, json, sys
EP = "/home/user/-/ORIGIN_EMPIRE/EP001_steve_jobs"
txt = open(f"{EP}/03_VOICEOVER_CLEAN.txt", encoding="utf-8").read()
parts = re.split(r"=+\n(OE_EP001_VO_\S+)\n=+\n", txt)
segs = {parts[i]: parts[i + 1].strip() for i in range(1, len(parts), 2)}
out = []
for name, body in segs.items():
    f = f"{EP}/assets/voiceover/{name}.mp3"
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]))
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "silencedetect=n=-38dB:d=0.22", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    sil = [(a, b) for a, b in zip(st, en) if b < dur - 0.05]
    # sentences
    sents = [s.strip() for s in re.split(r"(?<=[.؟?!])\s+|\n\s*\n", body) if s.strip()]
    lens = [len(re.sub(r"[ً-ْ\s]", "", s)) for s in sents]
    total = sum(lens); speech_end = dur - 0.25
    t_prev = 0.0; cum = 0; bounds = []
    used = set()
    for k, L in enumerate(lens[:-1]):
        cum += L
        est = cum / total * speech_end
        cands = [(abs((a + b) / 2 - est), j) for j, (a, b) in enumerate(sil) if j not in used and (a + b) / 2 > t_prev + 0.6]
        if cands and min(cands)[0] < 3.0:
            j = min(cands)[1]; used.add(j); a, b = sil[j]; cut = (a + b) / 2
        else:
            cut = est
        bounds.append(cut); t_prev = cut
    starts = [0.0] + bounds; ends = bounds + [dur]
    for s, a, b in zip(sents, starts, ends):
        out.append({"seg": name, "start": round(a, 2), "end": round(b, 2), "text": s})
json.dump(out, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for o in out: print(o["seg"][10:], "%6.2f-%6.2f" % (o["start"], o["end"]), o["text"][:60])
