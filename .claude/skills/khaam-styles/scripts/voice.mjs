#!/usr/bin/env node
/* «ستايلات خام» — the voice: a narrator designed for the user in ElevenLabs (Voice Design, then Eleven v4 with word
 * timings), and light music from ElevenLabs Music. The user's own recording goes through listen.mjs instead.
 * One take drives every look of a story: after `say` and `tighten`, `beats.mjs` measures each word on the audio itself
 * and writes the story's beats; no look ever adds or removes a pause in the voice.
 * The key is read from ELEVENLABS_API_KEY or from the small file «مفتاح الصوت.txt» in the user's folder; it is never
 * printed, logged or copied.
 *
 *   node voice.mjs key                                   -> is there a key? (makes the key file if it is missing)
 *   node voice.mjs design --film "{العنوان}" --desc "<English description>" --text-file <preview, Arabic, 100-1000 chars>
 *        -> three voices to hear in مشاريع/{العنوان}/أصوات الراوي/ (صوت ١، صوت ٢، صوت ٣)
 *   node voice.mjs save --film "{العنوان}" --pick <1-3> --name "<voice name>"   (kept for the next films too)
 *   node voice.mjs say --film "{العنوان}" --text-file <tts text> [--seed 7]      (Eleven v4, timestamps)
 *   node voice.mjs tighten --film "{العنوان}" [--beat <line>] [--slower 1|2] [--dry]   (the pace rule: shorter pauses,
 *        inside silence only; --slower keeps longer pauses for «أبطأ شوي», the voice itself never slowed)
 *   node voice.mjs even --film "{العنوان}" [--words "<w>,<w>" | --index <i,j>]   (after beats.mjs: lifts a word left far under)
 *   node voice.mjs music --film "{العنوان}" --seconds <the film's length + 2> [--prompt "<English: mood, instruments, tempo>"]
 *   node voice.mjs credits | balance
 *   node voice.mjs recover [--get <history id> --film "{العنوان}"]   (a lost answer: find the take in the account's
 *        history before paying again)
 * Work files (the take, its timings, the music, the ledger) sit in the hidden folder .styles; every paid request,
 * the music included, goes into .styles/credits.json.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const API = "https://api.elevenlabs.io";
const args = process.argv.slice(2), cmd = args[0];
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const proj = path.resolve(opt("project", process.cwd()));
// a folder's name: the title without «؟», harakat or characters a file name cannot hold (the same in every script)
const safe = (s) => String(s).replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[\\/:*?"<>|؟?]/g, "").replace(/\s+/g, " ").trim();
const WORK = path.join(proj, ".styles");
const film = opt("film") ? safe(opt("film")) : null;
const TD = film ? path.join(WORK, film, "voice") : path.join(WORK, "voice");
const KEYFILE = path.join(proj, "مفتاح الصوت.txt");
const DIG = (s) => String(s).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
const out = (o) => console.log(JSON.stringify(o, null, 1));
const die = (msg) => { out({ ok: false, error: msg }); process.exit(1); };
function hide() { fs.mkdirSync(WORK, { recursive: true }); if (process.platform === "win32") spawnSync("attrib", ["+h", WORK]); }

function readKey() {
  const env = (process.env.ELEVENLABS_API_KEY || "").trim();
  if (env) return { key: env, from: "env" };
  if (fs.existsSync(KEYFILE)) {
    const line = fs.readFileSync(KEYFILE, "utf8").split(/\r?\n/).map((s) => s.trim())
      .find((s) => s && !s.startsWith("#") && !/[؀-ۿ]/.test(s) && /^[A-Za-z0-9_\-]{20,}$/.test(s));
    if (line) return { key: line, from: "file" };
  }
  return null;
}
function ledger() { const p = path.join(WORK, "credits.json"); return { p, d: fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : { requests: [] } }; }
function note(what, chars, cost, why, ctr) {
  hide(); const L = ledger(); L.d.requests.push({ what, film, characters: chars, cost: cost == null ? null : Number(cost), ...(why ? { note: why } : {}), ...(ctr && ctr.before != null ? { counter_before: ctr.before, counter_after: ctr.after } : {}), utc: new Date().toISOString() });
  L.d.spent = L.d.requests.reduce((a, r) => a + (r.cost || 0), 0); L.d.unknown = L.d.requests.filter((r) => r.cost == null).length; fs.writeFileSync(L.p, JSON.stringify(L.d, null, 1));
  return L.d.spent;
}
// the account's counter: the honest cost of a request is the counter after minus before (the music sends no header)
async function usedChars(k) { try { const s = await fetch(API + "/v1/user/subscription", { headers: { "xi-api-key": k.key } }); return s.ok ? (await s.json()).character_count : null; } catch { return null; } }
async function costAround(k, fn, waits = 8) {
  const before = await usedChars(k); const r = await fn();
  let after = await usedChars(k), same = 0;
  if (r && r.ok === false) return { r, counted: before != null && after != null && after > before ? after - before : null, ctr: { before, after } };   // refused: nothing to wait for
  // the counter settles in steps, seconds after the request: read it every 5 s until it has risen and then stayed the
  // same twice in a row (10 s), up to `waits` reads. A voice design's charge can land a minute or two later still (on
  // 2026-12-02 its 198 landed inside the next request's window; the take's own history item said 308)
  for (let i = 0; i < waits && before != null && after != null; i++) {
    await new Promise((ok) => setTimeout(ok, 5000)); const a2 = await usedChars(k);
    if (a2 == null) continue;
    if (a2 === after && after > before) { if (++same >= 2) break; } else same = 0;
    after = a2;
  }
  return { r, counted: before != null && after != null && after > before ? after - before : null, ctr: { before, after } };
}
async function call(p, body, meta) {
  const k = readKey(); if (!k) die("no-key");
  const { r, counted, ctr } = await costAround(k, async () => {
    const res = await fetch(API + p, { method: "POST", headers: { "xi-api-key": k.key, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { ok: res.ok, status: res.status, txt: await res.text(), header: res.headers.get("character-cost") || res.headers.get("x-character-count"), rid: res.headers.get("request-id") };
  });
  if (!r.ok) {
    // refused: ElevenLabs' safety check ("blocked_generation": a description that reads as a child's voice, say) or another
    // error. Nothing was made; the ledger keeps the refusal with what the counter shows; the skill answers code "blocked"
    // with V-BLOCKED and sends nothing again without his «نعم»
    const blocked = /blocked|safety|guideline/i.test(r.txt);
    if (meta) note(`${meta.what} (refused)`, meta.chars || 0, counted || 0, `HTTP ${r.status}${blocked ? ": refused by ElevenLabs' safety check" : ""}`, ctr);
    out({ ok: false, error: blocked ? "blocked" : `HTTP ${r.status}`, code: blocked ? "blocked" : "http", status: r.status, cost: counted || 0, detail: r.txt.slice(0, 400) });
    process.exit(1);
  }
  return { data: JSON.parse(r.txt), cost: counted != null ? counted : r.header, rid: r.rid, ctr };
}

// pitch (median F0 of voiced frames) and speech span of an audio file, through ffmpeg: helps pick the narrator
export function measure(file) {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  if (r.status !== 0) return null;
  const b = r.stdout, n = b.length >> 1, x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = b.readInt16LE(i * 2) / 32768;
  const FR = 640, HOP = 320, f0 = []; let first = -1, last = -1;
  for (let s = 0; s + FR < n; s += HOP) {
    let e = 0; for (let i = 0; i < FR; i++) e += x[s + i] * x[s + i]; e = Math.sqrt(e / FR);
    if (e > 0.02) { if (first < 0) first = s; last = s + FR; }
    if (e < 0.03) continue;
    let best = 0, lag = 0; for (let L = 64; L <= 228; L++) { let c = 0, a = 0, d = 0; for (let i = 0; i < FR - L; i++) { c += x[s + i] * x[s + i + L]; a += x[s + i] * x[s + i]; d += x[s + i + L] * x[s + i + L]; } const v = c / Math.sqrt(a * d + 1e-9); if (v > best) { best = v; lag = L; } }
    if (best > 0.6) f0.push(16000 / lag);
  }
  f0.sort((p, q) => p - q);
  return { hz: f0.length ? Math.round(f0[f0.length >> 1]) : null, speech: first >= 0 ? +((last - first) / 16000).toFixed(2) : 0 };
}
// words from ElevenLabs' character alignment: tags in [brackets] dropped, harakat kept in "raw", stripped in "w"
export function wordsFromAlignment(al) {
  const ch = al.characters, t0 = al.character_start_times_seconds, t1 = al.character_end_times_seconds, W = [];
  let cur = null, inTag = false;
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (c === "[") { inTag = true; if (cur) { W.push(cur); cur = null; } continue; }
    if (inTag) { if (c === "]") inTag = false; continue; }
    if (/\s/.test(c)) { if (cur) { W.push(cur); cur = null; } continue; }
    if (!cur) cur = { raw: "", t0: t0[i], t1: t1[i] };
    cur.raw += c; cur.t1 = t1[i];
  }
  if (cur) W.push(cur);
  const strip = (s) => s.replace(/[ً-ْٰـ]/g, "").replace(/[،؛؟.,:;!?"«»()\[\]…\-–—]/g, "");
  return W.map((w) => ({ w: strip(w.raw), raw: w.raw, t0: +w.t0.toFixed(3), t1: +w.t1.toFixed(3) })).filter((w) => w.w);
}

const run = {
  async key() {
    const k = readKey();
    if (!k && !fs.existsSync(KEYFILE)) fs.writeFileSync(KEYFILE, "# الصق مفتاح ElevenLabs في السطر اللي تحت هذا، واحفظ الملف (لا تكتبه في المحادثة)\n\n");
    out({ ok: !!k, key: k ? "found" : "missing", from: k ? k.from : null, file: path.basename(KEYFILE) });
  },
  async design() {
    const desc = opt("desc"), tf = opt("text-file"); if (!desc || !tf || !film) die("need --film, --desc and --text-file");
    const text = fs.readFileSync(tf, "utf8").trim();
    if (text.length < 100 || text.length > 1000) die(`preview text must be 100-1000 characters (now ${text.length})`);
    hide();
    const listen = path.join(proj, "مشاريع", film, "أصوات الراوي");
    let n = 1; while (fs.existsSync(path.join(WORK, `design-${n}.json`))) n++;
    const body = { voice_description: desc, model_id: opt("model", "eleven_multilingual_ttv_v2"), text, auto_generate_text: false, loudness: 0.5, guidance_scale: 5 };
    const { data, cost, rid, ctr } = await call("/v1/text-to-voice/design?output_format=mp3_44100_128", body, { what: `design ${n}`, chars: text.length });
    fs.mkdirSync(listen, { recursive: true });
    const nw = text.replace(/\[[^\]]*\]/g, " ").split(/\s+/).filter(Boolean).length;
    const previews = data.previews.map((p, i) => {
      const f = path.join(listen, `${n > 1 ? `جولة ${DIG(n)} ` : ""}صوت ${DIG(i + 1)}.mp3`); fs.writeFileSync(f, Buffer.from(p.audio_base_64, "base64"));
      const m = measure(f) || {};
      return { pick: i + 1, file: path.relative(proj, f), generated_voice_id: p.generated_voice_id, seconds: p.duration_secs, hz: m.hz, wps: m.speech ? +(nw / m.speech).toFixed(2) : null };
    });
    fs.writeFileSync(path.join(WORK, `design-${n}.json`), JSON.stringify({ request: body, request_id: rid, previews }, null, 1));
    // a design reaches the counter late: when it has not moved yet, the ledger keeps the usual price (about one credit
    // a preview character), marked as an estimate; voice.mjs credits reads the counter itself
    const est = cost == null;
    const spent = note(`design ${n}`, text.length, est ? text.length : cost, est ? "estimate: about one credit a preview character; it reaches the counter late (voice.mjs credits reads it)" : undefined, ctr);
    // an adult male narrator: a male pitch (90-165 Hz), and among those the pace closest to 2.5 words a second
    const fit = previews.filter((p) => p.hz && p.hz >= 90 && p.hz <= 165).sort((a, b) => Math.abs((a.wps || 9) - 2.5) - Math.abs((b.wps || 9) - 2.5));
    out({ ok: true, round: n, previews: previews.map((p) => ({ pick: p.pick, file: p.file, seconds: p.seconds, hz: p.hz, wps: p.wps })), suggest: fit.length ? fit[0].pick : 1, cost: cost == null ? null : Number(cost), spent });
  },
  async save() {
    let n = +opt("round", "0"); if (!n) { n = 1; while (fs.existsSync(path.join(WORK, `design-${n + 1}.json`))) n++; }
    const pick = +opt("pick", "1"), name = opt("name", "راوي ستايلات خام");
    const d = JSON.parse(fs.readFileSync(path.join(WORK, `design-${n}.json`), "utf8"));
    const p = d.previews.find((x) => x.pick === pick); if (!p) die("no such pick");
    const { data } = await call("/v1/text-to-voice", { voice_name: name, voice_description: d.request.voice_description.slice(0, 1000), generated_voice_id: p.generated_voice_id });
    fs.writeFileSync(path.join(WORK, "voice.json"), JSON.stringify({ voice_id: data.voice_id, name, round: n, pick, model: "eleven_v4", saved_utc: new Date().toISOString() }, null, 1));
    out({ ok: true, voice: name, saved: true });
  },
  async say() {
    const tf = opt("text-file"); if (!tf || !film) die("need --film and --text-file");
    const vj = path.join(WORK, "voice.json"); const voice = opt("voice") || (fs.existsSync(vj) ? JSON.parse(fs.readFileSync(vj, "utf8")).voice_id : null);
    if (!voice) die("no voice yet: design and save one first");
    const text = fs.readFileSync(tf, "utf8").trim(), seed = +opt("seed", "7");
    const body = { text, model_id: "eleven_v4", seed, voice_settings: { stability: +opt("stability", "0.45"), similarity_boost: 0.75 } };
    const { data, cost, rid, ctr } = await call(`/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_192`, body, { what: `say s${seed}`, chars: text.length });
    fs.mkdirSync(TD, { recursive: true });
    let k = 1; while (fs.existsSync(path.join(TD, `take-${k}.mp3`))) k++;
    const mp3 = path.join(TD, `take-${k}.mp3`); fs.writeFileSync(mp3, Buffer.from(data.audio_base64, "base64"));
    const al = data.alignment || data.normalized_alignment, words = wordsFromAlignment(al);
    fs.writeFileSync(path.join(TD, `take-${k}.json`), JSON.stringify({ model_id: "eleven_v4", seed, voice_settings: body.voice_settings, request_id: rid, text, alignment: al }, null, 1));
    fs.writeFileSync(path.join(TD, "words.json"), JSON.stringify({ source: path.basename(mp3), words }, null, 1));
    try { fs.unlinkSync(path.join(TD, "words-raw.json")); } catch {}
    const spent = note(`say take-${k} s${seed}`, text.length, cost, undefined, ctr), end = words.length ? words[words.length - 1].t1 : 0;
    out({ ok: true, take: k, words: words.length, seconds: +end.toFixed(2), wps: +(words.length / Math.max(0.1, end - words[0].t0)).toFixed(2), cost: cost == null ? null : Number(cost), spent });
  },
  // light music under the narrator. One request, never retried by itself (a failed request may still be billed).
  async music() {
    const sec = +opt("seconds", "0"); if (!(sec >= 10 && sec <= 300) || !film) die("give --film and --seconds 10-300 (the film's length plus 2)");
    const prompt = opt("prompt", "light curious workshop underscore, plucked acoustic guitar, soft marimba and light hand percussion, warm and building gently, steady 100 BPM, no vocals, no heavy drums");
    const k = readKey(); if (!k) die("no-key");
    const body = { prompt, music_length_ms: Math.round(sec * 1000), model_id: opt("model", "music_v2_5"), force_instrumental: true };
    const { r, counted, ctr } = await costAround(k, async () => {
      const res = await fetch(API + "/v1/music?output_format=mp3_44100_128", { method: "POST", headers: { "xi-api-key": k.key, "Content-Type": "application/json", Accept: "audio/mpeg" }, body: JSON.stringify(body) });
      return { ok: res.ok, status: res.status, buf: res.ok ? Buffer.from(await res.arrayBuffer()) : null, txt: res.ok ? "" : (await res.text()).slice(0, 300), header: res.headers.get("character-cost"), rid: res.headers.get("request-id") };
    }, 12);   // the music's charge reaches the account's counter late: watch it for up to a minute
    if (!r.ok) { out({ ok: false, error: "music", status: r.status, plan: [401, 402, 403].includes(r.status), detail: r.txt }); process.exit(1); }
    if (r.buf.length < 20000) die("the music came back empty");
    fs.mkdirSync(TD, { recursive: true });
    const f = path.join(TD, "music.mp3");
    if (fs.existsSync(f)) fs.renameSync(f, path.join(TD, `music-${Date.now()}.mp3`));
    fs.writeFileSync(f, r.buf);
    fs.writeFileSync(path.join(TD, "music.json"), JSON.stringify({ model_id: body.model_id, prompt, seconds: sec, request_id: r.rid, utc: new Date().toISOString() }, null, 1));
    const c = counted != null ? counted : r.header;
    const spent = note(`music ${sec}s`, 0, c, c == null ? "the cost was not reported: the account's usage page has it" : undefined, ctr);
    out({ ok: true, seconds: sec, cost: c == null ? null : Number(c), spent, ...(c == null ? { cost_unknown: true } : {}) });
  },
  // the ledger, and the account's own counter since the first request this folder made (the honest total when no one
  // else spends on the same account meanwhile)
  async credits() {
    const L = ledger(), k = readKey(), first = L.d.requests.find((r) => r.counter_before != null);
    const now = k ? await usedChars(k) : null;
    out({ ok: true, spent: L.d.spent || 0, requests: L.d.requests.length, unknown: L.d.requests.filter((r) => r.cost == null).length,
      ...(first && now != null ? { on_counter_since_first: now - first.counter_before } : {}) });
  },
  // a request whose answer was lost (the connection dropped, the window closed) may still have been made and billed:
  // look in the account's history before paying again. Lists the last takes; --get <history_item_id> saves one as the
  // next take (no word timings: time it with listen.mjs, Whisper on the device). Reading the history costs nothing.
  async recover() {
    const k = readKey(); if (!k) die("no-key");
    const get = opt("get");
    if (!get) {
      const r = await fetch(API + "/v1/history?page_size=" + (+opt("n", "6")), { headers: { "xi-api-key": k.key } }); if (!r.ok) die(`HTTP ${r.status}`);
      const d = await r.json();
      out({ ok: true, items: (d.history || []).map((h) => ({ id: h.history_item_id, utc: new Date(h.date_unix * 1000).toISOString(), voice: h.voice_name, model: h.model_id, characters: (h.text || "").length, text: (h.text || "").slice(0, 60) })) });
      return;
    }
    if (!film) die("need --film");
    const r = await fetch(API + "/v1/history/" + encodeURIComponent(get) + "/audio", { headers: { "xi-api-key": k.key } }); if (!r.ok) die(`HTTP ${r.status}`);
    const buf = Buffer.from(await r.arrayBuffer()); if (buf.length < 20000) die("the take came back empty");
    fs.mkdirSync(TD, { recursive: true });
    let n = 1; while (fs.existsSync(path.join(TD, `take-${n}.mp3`))) n++;
    fs.writeFileSync(path.join(TD, `take-${n}.mp3`), buf);
    fs.writeFileSync(path.join(TD, `take-${n}.json`), JSON.stringify({ recovered_from_history: get, utc: new Date().toISOString() }, null, 1));
    out({ ok: true, take: n, file: path.relative(proj, path.join(TD, `take-${n}.mp3`)), next: "time its words with listen.mjs (Whisper), then beats.mjs" });
  },
  async balance() {
    const k = readKey(); if (!k) die("no-key");
    const r = await fetch(API + "/v1/user/subscription", { headers: { "xi-api-key": k.key } });
    if (!r.ok) die(`HTTP ${r.status}`);
    const d = await r.json();
    out({ ok: true, used: d.character_count, limit: d.character_limit, left: d.character_limit - d.character_count, tier: d.tier });
  },
  // room for one more saved voice? (a designed voice takes a slot of the account's voice limit)
  async slots() {
    const k = readKey(); if (!k) die("no-key");
    const s = await fetch(API + "/v1/user/subscription", { headers: { "xi-api-key": k.key } }); if (!s.ok) die(`HTTP ${s.status}`);
    const d = await s.json();
    const v = await fetch(API + "/v2/voices?page_size=100&voice_type=personal", { headers: { "xi-api-key": k.key } });
    const j = v.ok ? await v.json() : null, mine = j && j.voices ? j.voices.length : null;
    out({ ok: true, voice_limit: d.voice_limit, saved: mine, room: d.voice_limit != null && mine != null ? d.voice_limit - mine : null, has_more: j ? !!j.has_more : null });
  },
  // shorter pauses, never a faster voice, to the pace rule (brain 11-14: silence 8 % or less, no pause over 0.30 s but
  // one beat up to 0.6 s, 2.7 words a second at most). Pauses are found the way beats.mjs's pace check measures them
  // (20 ms windows under the narration's 95th percentile minus 30 dB, and never above -35 dBFS). Each pause at a word
  // boundary is cut in its middle, with a 5 ms crossfade, to its kind's length: a line's end 0.20 s, a sentence's end
  // inside a line 0.12 s, a comma 0.10 s, two words 0.10 s (only a pause of 0.14 s or more there); the take's start
  // to 0.05 s, its end to 0.30 s after the last word. One deliberate beat may keep up to 0.40 s (--beat-len): --beat <n>
  // after line n, or --beat <n>:<word> just before a payoff word of line n; a pause is never made longer. Nothing inside
  // a word is cut. If the voice would then run over 2.7 words a second, the lengths step up until it does not.
  // --dry prints the plan and writes nothing.
  async tighten() {
    const wf = path.join(TD, "words.json"), rf = path.join(TD, "words-raw.json"), dry = args.includes("--dry");
    if (!fs.existsSync(wf)) die("no take yet: voice.mjs say first");
    if (!fs.existsSync(rf)) {
      const cur = JSON.parse(fs.readFileSync(wf, "utf8"));
      if (!cur.from) fs.copyFileSync(wf, rf);
      else { const aj = path.join(TD, cur.from.replace(/\.[^.]+$/, "") + ".json"); if (fs.existsSync(aj)) fs.writeFileSync(rf, JSON.stringify({ source: cur.from, words: wordsFromAlignment(JSON.parse(fs.readFileSync(aj, "utf8")).alignment) }, null, 1)); else die("the raw take's timings are missing: voice it again"); }
    }
    const W = JSON.parse(fs.readFileSync(rf, "utf8")), src = path.join(TD, W.source), WS = W.words, NW = WS.length;
    // the line of every word, from the text the take voiced (one line per beat)
    const tj = path.join(TD, W.source.replace(/\.[^.]+$/, "") + ".json");
    const text = fs.existsSync(tj) ? String(JSON.parse(fs.readFileSync(tj, "utf8")).text || "") : "";
    const strip = (s) => s.replace(/[ً-ْٰـ]/g, "").replace(/[،؛؟.,:;!?"«»()\[\]…\-–—]/g, "");
    const lineOf = []; text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).forEach((ln, k) => ln.replace(/\[[^\]]*\]/g, " ").split(/\s+/).filter((t) => strip(t)).forEach(() => lineOf.push(k + 1)));
    const byLine = lineOf.length === NW, nrm = (s) => strip(String(s || "")).replace(/[أإآ]/g, "ا");
    // --beat <n>: the beat after line n; --beat <n>:<word>: the beat just before that word of line n (a payoff word)
    const bs = String(opt("beat", "")).split(":"), bLine = bs[0] ? +bs[0] : null;
    const beatAt = !byLine || !bLine ? -1 : bs[1] ? WS.findIndex((w, i) => lineOf[i] === bLine && nrm(w.w) === nrm(bs[1])) - 1 : lineOf.lastIndexOf(bLine);
    if (bLine && beatAt < 0) die("the beat's word is not in that line");
    const beat = bLine ? opt("beat") : null;
    const kind = (i) => (i === beatAt ? "beat" : byLine && lineOf[i] !== lineOf[i + 1] ? "line" : /[.!?؟]$/.test(WS[i].raw) ? "sentence" : /[،,؛;:]$/.test(WS[i].raw) ? "comma" : "word");
    // the take, as numbers
    const dec = spawnSync("ffmpeg", ["-v", "error", "-i", src, "-ac", "1", "-ar", "44100", "-f", "s16le", "-"], { maxBuffer: 1 << 30 });
    if (dec.status !== 0) die("could not read the take");
    const SR = 44100, N = dec.stdout.length >> 1, x = new Float32Array(N); for (let i = 0; i < N; i++) x[i] = dec.stdout.readInt16LE(i * 2) / 32768;
    const FR = Math.round(SR * 0.02), HOP = Math.round(SR * 0.005), end = N / SR;
    const dbAt = (a, s) => { let e = 0; for (let i = 0; i < FR; i++) e += a[s + i] * a[s + i]; return 10 * Math.log10(e / FR + 1e-12); };
    // the pace check itself (beats.mjs's way): 20 ms frames on a grid, quiet under p95 - 30 dB, pauses of 150 ms or more
    const paceOf = (a, t0, t1) => {
      const f = []; for (let s = 0; s + FR <= a.length; s += FR) f.push(dbAt(a, s));
      const span = f.map((v, i) => [v, i * 0.02 + 0.01]).filter(([, t]) => t >= t0 && t <= t1).map(([v]) => v).sort((p, q) => p - q);
      const ref = span[Math.floor(0.95 * (span.length - 1))], P = []; let st = null;
      f.forEach((v, i) => { const t = i * 0.02 + 0.01; if (t < t0 || t > t1) return; if (v < ref - 30) { if (st == null) st = t; } else if (st != null) { if (t - st >= 0.15) P.push(+(t - st).toFixed(2)); st = null; } });
      const sp = t1 - t0; return { ref, wps: +(NW / sp).toFixed(2), pauses: P.length, longest: P.length ? Math.max(...P) : 0, silence: +(P.reduce((s, v) => s + v, 0) / sp).toFixed(3), list: P };
    };
    const first = WS[0].t0, last = WS[NW - 1].t1, Q = Math.min(paceOf(x, first, last).ref - 30, -35);
    const db = []; for (let s = 0; s + FR <= N; s += HOP) db.push(dbAt(x, s));
    const tc = (k) => (k * HOP + FR / 2) / SR;
    const S = []; { let st = -1; for (let k = 0; k <= db.length; k++) { const q = k < db.length && db[k] < Q; if (q && st < 0) st = k; if (!q && st >= 0) { S.push([tc(st), tc(k - 1)]); st = -1; } } }
    // each quiet stretch to the word boundary it sits in (the API's times run up to 0.3 s late after a pause): one
    // alignment over the whole take, in order (dynamic programming), where a stretch may also match no boundary (a
    // closure inside a word, a breath); a short one is let go cheaply, so it never takes a real pause's boundary
    const at = [], inner = [];
    for (const [a, b] of S) {
      if (b - a < 0.05) continue;
      if (a < 0.03) { at.push({ a, b, i: -1, k: "lead" }); continue; }
      if (b > end - 0.03) { at.push({ a, b, i: NW - 1, k: "end" }); continue; }
      inner.push([a, b]);
    }
    { const NS = inner.length, NB = NW - 1, INF = 1e9;
      const cost = (s, i) => { const d = (WS[i].t1 + WS[i + 1].t0) / 2 - (inner[s][0] + inner[s][1]) / 2; return d < -0.15 || d > 0.45 ? INF : Math.abs(d - 0.08); };
      const skip = (s) => (inner[s][1] - inner[s][0] < 0.08 ? 0.05 : 0.3);
      const f = Array.from({ length: NS + 1 }, () => new Float64Array(NB + 1).fill(INF)), fr = Array.from({ length: NS + 1 }, () => new Int32Array(NB + 1).fill(-2));
      f[0][0] = 0;
      for (let s = 0; s < NS; s++) for (let m = 0; m <= NB; m++) {
        if (f[s][m] >= INF) continue;
        const v0 = f[s][m] + skip(s); if (v0 < f[s + 1][m]) { f[s + 1][m] = v0; fr[s + 1][m] = -1; }
        for (let i = m; i < NB; i++) { const c = cost(s, i); if (c >= INF) continue; const v = f[s][m] + c; if (v < f[s + 1][i + 1]) { f[s + 1][i + 1] = v; fr[s + 1][i + 1] = m; } }
      }
      let bm = 0; for (let m = 0; m <= NB; m++) if (f[NS][m] < f[NS][bm]) bm = m;
      for (let s = NS, m = bm; s > 0; s--) { const pm = fr[s][m]; if (pm === -1) continue; at.push({ a: inner[s - 1][0], b: inner[s - 1][1], i: m - 1, k: kind(m - 1) }); m = pm; }
      at.sort((p, q) => p.a - q.a); }
    // --slower 1|2 («أبطأ شوي»): the same take with longer pauses kept (never longer than the take's own, never a slower voice)
    const SLOW = Math.max(0, Math.min(2, +opt("slower", args.includes("--slower") ? "1" : "0") || 0));
    const L0 = SLOW === 2 ? { beat: +opt("beat-len", "0.40"), line: 0.6, sentence: 0.36, comma: 0.24, word: 0.14 }
      : SLOW === 1 ? { beat: +opt("beat-len", "0.40"), line: 0.42, sentence: 0.26, comma: 0.18, word: 0.12 }
      : { beat: +opt("beat-len", "0.40"), line: 0.2, sentence: 0.12, comma: 0.1, word: 0.1 }, MIN = { word: SLOW ? 0.18 : 0.14 };
    const planWith = (L) => at.flatMap(({ a, b, k }) => {
      const d = b - a;
      if (k === "lead") return b > 0.06 ? [[0, b - 0.05]] : [];
      if (k === "end") return b - a > 0.3 ? [[a + 0.3, end]] : [];
      const keep = L[k]; if (d < (MIN[k] || keep + 0.02)) return [];
      const m = (a + b) / 2; return [[m - (d - keep) / 2, m + (d - keep) / 2]];
    });
    const XF = Math.round(SR * 0.005);
    const cutWith = (cuts) => {
      const keepLen = N - cuts.reduce((s, [a, b]) => s + Math.round(b * SR) - Math.round(a * SR), 0), y = new Float32Array(keepLen);
      let o = 0, p = 0;
      for (const [a, b] of cuts) {
        const c0 = Math.round(a * SR), c1 = Math.round(b * SR);
        if (c0 === 0) { p = c1; continue; }   // the take's start: quiet, simply dropped
        y.set(x.subarray(p, c0 - XF), o); o += c0 - XF - p;
        for (let j = 0; j < XF; j++) { const r = (j + 0.5) / XF; y[o++] = x[c0 - XF + j] * (1 - r) + x[c1 - XF + j] * r; }
        p = c1;
      }
      y.set(x.subarray(p), o); return y;
    };
    const remapWith = (cuts) => (t) => { let s = 0; for (const [a, b] of cuts) { if (t >= b) s += b - a; else if (t > a) s += t - a; } return +(t - s).toFixed(3); };
    // the plan, stepped up while the voice would run over 2.7 words a second
    let L = { ...L0 }, cuts, y, pc, step = 0;
    for (;;) {
      cuts = planWith(L); y = cutWith(cuts); const rm = remapWith(cuts); pc = paceOf(y, rm(first), rm(last));
      if (SLOW || pc.wps <= 2.7 || step >= 6) break;
      step++; L = { beat: L.beat, line: Math.min(0.28, L.line + 0.02), sentence: 0.12, comma: Math.min(0.12, L.comma + 0.01), word: Math.min(0.12, L.word + 0.01) };
    }
    const removed = +cuts.reduce((s, [a, b]) => s + b - a, 0).toFixed(2), counts = {};
    at.forEach(({ k }) => { counts[k] = (counts[k] || 0) + 1; });
    const rep = { cuts: cuts.length, removed, seconds: +(y.length / SR).toFixed(2), lengths: L, stretches: counts, quiet_dbfs: +Q.toFixed(1), check: { wps: pc.wps, pauses: pc.pauses, longest: pc.longest, silence: pc.silence }, meets: pc.silence <= 0.08 && pc.wps <= 2.7 && pc.list.filter((v) => v > 0.3).length <= (beat ? 1 : 0) && pc.longest <= 0.6 };
    if (dry) { out({ ok: true, dry: true, ...rep, plan: at.map(({ a, b, i, k }) => ({ i, w: i >= 0 ? WS[i].w : "", k, a: +a.toFixed(3), d: +(b - a).toFixed(3) })) }); return; }
    const pcm = Buffer.alloc(y.length * 2); for (let i = 0; i < y.length; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(y[i] * 32768))), i * 2);
    const hd = Buffer.alloc(44); hd.write("RIFF", 0); hd.writeUInt32LE(36 + pcm.length, 4); hd.write("WAVEfmt ", 8); hd.writeUInt32LE(16, 16); hd.writeUInt16LE(1, 20); hd.writeUInt16LE(1, 22); hd.writeUInt32LE(SR, 24); hd.writeUInt32LE(SR * 2, 28); hd.writeUInt16LE(2, 32); hd.writeUInt16LE(16, 34); hd.write("data", 36); hd.writeUInt32LE(pcm.length, 40);
    const name = path.basename(W.source).replace(/\.[^.]+$/, "") + "-tight.wav";
    fs.writeFileSync(path.join(TD, name), Buffer.concat([hd, pcm]));
    const rm = remapWith(cuts), words = WS.map((w) => ({ ...w, t0: rm(w.t0), t1: rm(w.t1) }));
    // where every pause at a word boundary now sits (its quiet stretch after the cut): beats.mjs starts the next word
    // on the voice's own onset there, however short the pause has become
    const pauses = at.filter(({ a, b, i, k }) => i >= 0 && k !== "end" && b - a >= (k === "word" ? 0.1 : 0.08)).map(({ a, b, i, k }) => ({ i, k, a: rm(a), b: rm(b) }));
    fs.writeFileSync(wf, JSON.stringify({ source: name, from: W.source, tightened: { rule: SLOW ? "slower " + SLOW : "pace 11-14", lengths: L, beat: beat, cuts: cuts.length, removed }, pauses, words }, null, 1));
    out({ ok: true, ...rep });
  },
  // a word left far under the narration (a soft falling end) is lifted with a smooth clip gain, never stretched: words
  // more than 6 dB under the speech average (100 Hz-8 kHz, over every word) go to 2 dB under it, at most +9 dB (--max up to 18), with
  // 40 ms raised-cosine ramps outside the word and a short limiter so nothing passes -1 dBFS; --words "<w>,<w>" or
  // --index <i,j> picks them by hand. A gain moves no word: the timing stays. Needs beats.mjs first (the words'
  // measured times); run beats.mjs again after it.
  async even() {
    const mf = path.join(TD, "words-measured.json"), wf = path.join(TD, "words.json");
    if (!fs.existsSync(mf) || !fs.existsSync(wf)) die("run beats.mjs first: the words' measured times");
    const M = JSON.parse(fs.readFileSync(mf, "utf8")), cur = JSON.parse(fs.readFileSync(wf, "utf8"));
    if (M.source !== cur.source) die("the measured times belong to another take: run beats.mjs again");
    const src = path.join(TD, cur.source), SR = 44100;
    const dec = spawnSync("ffmpeg", ["-v", "error", "-i", src, "-ac", "1", "-ar", String(SR), "-f", "s16le", "-"], { maxBuffer: 1 << 30 });
    if (dec.status !== 0) die("could not read the take");
    const N = dec.stdout.length >> 1, x = new Float32Array(N); for (let i = 0; i < N; i++) x[i] = dec.stdout.readInt16LE(i * 2) / 32768;
    const bq = (a, type, f0) => { const y = new Float32Array(a.length), w = 2 * Math.PI * f0 / SR, al = Math.sin(w) / (2 * 0.707), cw = Math.cos(w); let b0, b1, b2; if (type === "lp") { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = b0; } else { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = b0; } const a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < a.length; i++) { const v = (b0 * a[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = a[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
    const band = bq(bq(x, "hp", 100), "lp", 8000), WM = M.words;
    const pow = (t0, t1) => { const a = Math.max(0, Math.round(t0 * SR)), b = Math.min(N, Math.round(t1 * SR)); let e = 0; for (let i = a; i < b; i++) e += band[i] * band[i]; return { e, n: Math.max(1, b - a) }; };
    const tot = WM.reduce((s, w) => { const p = pow(w.t0, w.t1); return { e: s.e + p.e, n: s.n + p.n }; }, { e: 0, n: 0 });
    const avg = 10 * Math.log10(tot.e / tot.n + 1e-20), lvl = WM.map((w) => { const p = pow(w.t0, w.t1); return 10 * Math.log10(p.e / p.n + 1e-20) - avg; });
    const norm = (s) => String(s || "").replace(/[ً-ٰٟـ]/g, "").replace(/[^\p{L}\p{N}]/gu, "");
    const byWord = opt("words") ? opt("words").split(/[,،]/).map(norm).filter(Boolean) : null, byIndex = opt("index") ? opt("index").split(",").map(Number) : null;
    const pick = WM.map((w, i) => (byIndex ? byIndex.includes(i) : byWord ? byWord.includes(norm(w.w)) : lvl[i] < -6));
    // at most +9 dB by default; --max (up to 18) raises it for a word the voice whispered (a falling end can sit 15 dB under)
    const target = +opt("target", "-2"), MAX = Math.min(18, +opt("max", "9")), R = 0.04, lifts = [];
    WM.forEach((w, i) => { if (pick[i] && target - lvl[i] > 0.1) lifts.push({ i, w: w.w, line: w.line, from_db: +lvl[i].toFixed(1), g: Math.min(MAX, target - lvl[i]), t0: w.t0, t1: w.t1 }); });
    if (!lifts.length) { out({ ok: true, lifted: 0, note: "no word is that far under the narration" }); return; }
    // a loud syllable inside a soft word (a falling end) must not clip: the lifted samples go through a short
    // look-ahead limiter at -1 dBFS (2 ms ahead, a 2 ms ramp, 30 ms release); each word is measured again after it
    // and raised by what it still lacks (up to the cap in all); how hard the limiter worked is reported per word
    const TH = Math.pow(10, -1 / 20), LA = Math.round(0.002 * SR), REL = Math.exp(-1 / (0.03 * SR));
    const build = () => {
      const G = new Float32Array(N);
      for (const L of lifts) { const a = L.t0 - R, b = L.t1 + R; for (let s = Math.max(0, Math.round(a * SR)); s < Math.min(N, Math.round(b * SR)); s++) { const t = s / SR, sh = t < L.t0 ? 0.5 - 0.5 * Math.cos(Math.PI * (t - a) / R) : t > L.t1 ? 0.5 - 0.5 * Math.cos(Math.PI * (b - t) / R) : 1; G[s] = Math.max(G[s], L.g * sh); } }
      const y = new Float32Array(N); for (let i = 0; i < N; i++) y[i] = x[i] * Math.pow(10, G[i] / 20);
      for (const L of lifts) {
        const s0 = Math.max(0, Math.round((L.t0 - R) * SR) - LA), s1 = Math.min(N, Math.round((L.t1 + R) * SR) + LA), n = s1 - s0;
        const gr = new Float32Array(n); let env = 0;
        for (let k = 0; k < n; k++) { let m = 0; for (let j = k; j < Math.min(n, k + LA); j++) m = Math.max(m, Math.abs(y[s0 + j])); env = Math.max(m, env * REL); gr[k] = env > TH ? TH / env : 1; }
        let worst = 1, acc = LA;   // a moving average over the last 2 ms (as if the gain were 1 before the region)
        for (let k = 0; k < n; k++) { acc += gr[k] - (k >= LA ? gr[k - LA] : 1); const g = Math.min(1, acc / LA); y[s0 + k] *= g; worst = Math.min(worst, g); }
        L.limited_db = +(-20 * Math.log10(worst)).toFixed(1);
      }
      return y;
    };
    const levelIn = (y) => { const yb = bq(bq(y, "hp", 100), "lp", 8000); let e = 0, n = 0; for (const w of WM) for (let s = Math.round(w.t0 * SR); s < Math.min(N, Math.round(w.t1 * SR)); s++) { e += yb[s] * yb[s]; n++; } const av = 10 * Math.log10(e / n + 1e-20); return (L) => { let f = 0, m = 0; for (let s = Math.round(L.t0 * SR); s < Math.min(N, Math.round(L.t1 * SR)); s++) { f += yb[s] * yb[s]; m++; } return 10 * Math.log10(f / Math.max(1, m) + 1e-20) - av; }; };
    let y = build();
    for (let it = 0; it < 4; it++) {
      const lv = levelIn(y); let more = false;
      for (const L of lifts) { L.now_db = +lv(L).toFixed(1); const d = target - L.now_db; if (d > 0.2 && L.g < MAX) { L.g = Math.min(MAX, L.g + d); more = true; } }
      if (!more) break; y = build();
    }
    { const lv = levelIn(y); lifts.forEach((L) => { L.now_db = +lv(L).toFixed(1); L.gain_db = +L.g.toFixed(1); delete L.g; delete L.t0; delete L.t1; }); }
    const pcm = Buffer.alloc(N * 2); for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(y[i] * 32768))), i * 2);
    const hd = Buffer.alloc(44); hd.write("RIFF", 0); hd.writeUInt32LE(36 + pcm.length, 4); hd.write("WAVEfmt ", 8); hd.writeUInt32LE(16, 16); hd.writeUInt16LE(1, 20); hd.writeUInt16LE(1, 22); hd.writeUInt32LE(SR, 24); hd.writeUInt32LE(SR * 2, 28); hd.writeUInt16LE(2, 32); hd.writeUInt16LE(16, 34); hd.write("data", 36); hd.writeUInt32LE(pcm.length, 40);
    const name = String(cur.source).replace(/(-even)?\.[^.]+$/, "") + "-even.wav";
    fs.writeFileSync(path.join(TD, name), Buffer.concat([hd, pcm]));
    fs.writeFileSync(wf, JSON.stringify({ ...cur, source: name, evened_from: cur.source, even: lifts }, null, 1));
    out({ ok: true, lifted: lifts.length, lifts, speech_avg_dbfs: +avg.toFixed(1) });
  },
};
if (!run[cmd]) die("commands: key | design | save | say | tighten | even | music | credits | balance | slots | recover");
run[cmd]().catch((e) => die(String(e && e.message || e)));
/* English footer: the voice step of «ستايلات خام» — designs a narrator with ElevenLabs Voice Design (three previews the
 * user hears in his project folder), saves it for later films, voices the text on Eleven v4 with character timestamps,
 * tightens the pauses to the pace rule inside silence only (measured the way the pace check measures them), lifts a
 * word left far under the narration with a smooth clip gain, makes light instrumental music with ElevenLabs Music, and
 * records every request's cost from the account's own counter (the music included); the key stays in the environment
 * or the small key file and is never printed. */
