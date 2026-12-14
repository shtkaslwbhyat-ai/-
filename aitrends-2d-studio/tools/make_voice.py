"""tools/make_voice.py — the channel voiceover in one command.

  python3 tools/make_voice.py <script.txt> <out_dir> --split-only   # 1) writes c1.txt, c2.txt …
  (voice each c<i>.txt with the ElevenLabs MCP tool, Haytham, and save it as <out_dir>/c<i>.mp3)
  python3 tools/make_voice.py <script.txt> <out_dir> [--min 480] [--max 720]   # 2) joins + checks

Splits the vowelized script at sentence ends (~2800 chars per chunk), voices each chunk with
ElevenLabs (channel voice from ep33: Haytham, voice HCllK7LlviMALv0kxIxp, model eleven_v3) through
the session proxy (the proxy injects the xi-api-key saved on the environment for api.elevenlabs.io);
--engine edge falls back to Edge TTS (Bassel, ar-IQ-BasselNeural, +15%, -4Hz). Then it
pads 0.3 s, concatenates, trims long silences with tools/tighten_voice.sh and writes
<out_dir>/voiceover.mp3. Prints words, duration and pace; exits 2 when the duration is
outside [--min, --max] seconds (channel rule: 8–12 minutes), so the writer adds/cuts a scene first.
"""
import argparse, json, os, re, subprocess, sys, urllib.request
VOICE, RATE, PITCH = "ar-IQ-BasselNeural", "+15%", "-4Hz"          # edge fallback
EL_VOICE, EL_MODEL = "HCllK7LlviMALv0kxIxp", "eleven_v3"          # Haytham (owner's pick, ep33+)
ap = argparse.ArgumentParser(); ap.add_argument("script"); ap.add_argument("out")
ap.add_argument("--min", type=float, default=480); ap.add_argument("--max", type=float, default=720)
ap.add_argument("--engine", choices=["files", "eleven", "edge"], default="files")
ap.add_argument("--split-only", action="store_true")
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
t = open(a.script).read().strip()
sents = [l + "\n" for l in t.split("\n") if l.strip()] if t.count("\n") > 5 else (re.findall(r".+?(?:\.\.\.|[.؟?!])(?:\s+|$)", t, flags=re.S) or [t])
if "".join(sents).replace(" ", "").replace("\n", "") != t.replace(" ", "").replace("\n", ""): sents.append(t[len("".join(sents)):])
chunks, cur = [], ""
for s in sents:
    if len(cur) + len(s) > 2800 and cur: chunks.append(cur.strip()); cur = ""
    cur += s
chunks.append(cur.strip())
env = dict(os.environ, SSL_CERT_FILE=os.environ.get("SSL_CERT_FILE", "/root/.ccr/ca-bundle.crt"))
proxy = ["--proxy", os.environ["HTTPS_PROXY"]] if os.environ.get("HTTPS_PROXY") else []
wavs = []
if a.split_only:
    for i, c in enumerate(chunks, 1): open(os.path.join(a.out, f"c{i}.txt"), "w").write(c)
    print(f"{len(chunks)} chunks written to {a.out}/c*.txt -> voice each with ElevenLabs MCP "
          f"(creative_generate_speech, voice_id {EL_VOICE}, model_id {EL_MODEL}, generations_count 1), save as c<i>.mp3, then rerun without --split-only")
    sys.exit(0)
for i, c in enumerate(chunks, 1):
    txt, mp3, wav = (os.path.join(a.out, f"c{i}.{e}") for e in ("txt", "mp3", "wav"))
    if a.engine == "files":
        if not os.path.exists(mp3) or open(txt).read() != c: sys.exit(f"missing or stale {mp3}: run --split-only and voice c{i}.txt first")
    else: open(txt, "w").write(c)
    if a.engine == "files": pass
    elif a.engine == "eleven":
        err = ""
        for attempt in range(3):
            try:
                req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{EL_VOICE}?output_format=mp3_44100_128",
                    data=json.dumps({"text": c, "model_id": EL_MODEL, "language_code": "ar"}).encode(),
                    headers={"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "sk_proxy_injected")})
                with urllib.request.urlopen(req, timeout=300) as resp: open(mp3, "wb").write(resp.read())
                if os.path.getsize(mp3) > 1000: break
            except Exception as e: err = str(e)
        else: sys.exit(f"ElevenLabs failed on chunk {i}: {err[-300:]} (use --engine edge only if the owner agrees)")
    else:
      for attempt in range(3):
        r = subprocess.run(["edge-tts", *proxy, "--voice", VOICE, f"--rate={RATE}", f"--pitch={PITCH}", "-f", txt, "--write-media", mp3], env=env, capture_output=True, text=True, timeout=300)
        if r.returncode == 0 and os.path.getsize(mp3) > 1000: break
      else: sys.exit(f"edge-tts failed on chunk {i}: {r.stderr[-300:]}")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af", "apad=pad_dur=0.3", "-ar", "44100", "-ac", "1", wav], check=True)
    wavs.append(wav)
lst = os.path.join(a.out, "list.txt"); open(lst, "w").write("".join(f"file '{os.path.abspath(w)}'\n" for w in wavs))
joined, final = os.path.join(a.out, "joined.mp3"), os.path.join(a.out, "voiceover.mp3")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c:a", "libmp3lame", "-b:a", "192k", joined], check=True)
subprocess.run(["bash", os.path.join(os.path.dirname(os.path.abspath(__file__)), "tighten_voice.sh"), joined, final], check=True, capture_output=True)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", final], capture_output=True, text=True).stdout)
words = len(t.split())
print(f"{final}\n  words {words} | chunks {len(chunks)} | duration {int(dur//60)}:{dur%60:04.1f} | pace {words/dur*60:.0f} wpm")
if dur < a.min: print(f"  TOO SHORT: need about {int((a.min-dur)/60*words/dur*60)+20} more words (rule: >= {a.min/60:.0f} min)"); sys.exit(2)
if dur > a.max: print(f"  TOO LONG: cut about {int((dur-a.max)/60*words/dur*60)+20} words (rule: <= {a.max/60:.0f} min)"); sys.exit(2)
print("  OK: within the channel's 8–12 minute rule")
