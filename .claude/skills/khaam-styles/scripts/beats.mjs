#!/usr/bin/env node
/* «ستايلات خام» — the story's beats, measured on the voice itself.
 * One take drives every look, so every look must read the same clock. ElevenLabs' word times run late after a pause
 * (up to about 0.3 s), so they only name the words here; the times come from the take's own envelope:
 *   - speech runs: the voice band (100 Hz-8 kHz) in 10 ms windows every 5 ms, over the take's loudness minus 38 dB
 *     (gaps under 30 ms bridged);
 *   - every pause of 0.10 s or more is a word boundary: the word after it starts where the run starts ("pause", ±0.01 s);
 *     so is every pause voice.mjs tighten left at a word boundary (words.json "pauses"), however short it has become;
 *   - the words between two pauses keep the API's spacing from their phrase's measured start ("shift", ±0.05 s), or
 *     start on a short gap (30-100 ms) within 60 ms of it ("gap", ±0.02 s).
 *   node beats.mjs --film "{العنوان}" [--text-file .styles/{العنوان}/tts.txt] [--whisper <words.json>] [--tail 0.9]
 * The text file has one line per beat (the story's lines, in order). Writes, beside the take:
 *   words-measured.json  every word: the API's time, the measured time, how it was measured, its error bar
 *   beats.json           every line's start and end (speech), its slot in the film, the pace numbers
 * No look adds or removes a pause in the voice: the take, its words and its beats are the same in every film.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const out = (o) => console.log(JSON.stringify(o, null, 1));
const die = (msg) => { out({ ok: false, error: msg }); process.exit(1); };
// a folder's name: the title without «؟», harakat or characters a file name cannot hold (the same in every script)
const safe = (s) => String(s).replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[\\/:*?"<>|؟?]/g, "").replace(/\s+/g, " ").trim();
const proj = path.resolve(opt("project", process.cwd()));
if (!opt("film")) die("give --film with the story's title");
const film = safe(opt("film")), WD = path.join(proj, ".styles", film), VD = path.join(WD, "voice");
const wf = path.join(VD, "words.json"); if (!fs.existsSync(wf)) die("no take yet: voice.mjs say (and tighten) first");
const TW = JSON.parse(fs.readFileSync(wf, "utf8")), audio = path.join(VD, TW.source);
const textFile = path.resolve(proj, opt("text-file", path.join(".styles", film, "tts.txt")));
if (!fs.existsSync(textFile)) die("no text file with the story's lines");
const TAIL = +opt("tail", "0.9");

// ---------- words of each line, the same way voice.mjs cuts the alignment ----------
const strip = (s) => s.replace(/[ً-ْٰـ]/g, "").replace(/[،؛؟.,:;!?"«»()\[\]…\-–—]/g, "");
const lines = fs.readFileSync(textFile, "utf8").replace(/^﻿/, "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
const lineOf = []; lines.forEach((ln, k) => ln.replace(/\[[^\]]*\]/g, " ").split(/\s+/).filter((t) => strip(t)).forEach(() => lineOf.push(k)));
const W = TW.words;
if (lineOf.length !== W.length) die(`the text has ${lineOf.length} words and the take ${W.length}: voice the same text again`);

// ---------- the take: PCM, voice band, envelope, runs ----------
const SR = 44100;
function pcmOf(file) { const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", String(SR), "-f", "s16le", "-"], { maxBuffer: 1 << 30 }); if (r.status !== 0) die("could not read the take"); const b = r.stdout, n = b.length >> 1, x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = b.readInt16LE(i * 2) / 32768; return x; }
function biquad(x, type, f0, q) {
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const w = 2 * Math.PI * Math.min(f0, SR * 0.45) / SR, al = Math.sin(w) / (2 * q), cw = Math.cos(w);
  let b0, b1, b2; if (type === "lp") { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2; } else { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2; }
  const a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al;
  for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
// frames in whole samples (221 and 441 at 44.1 kHz), so frame i starts at exactly i * HOP seconds: rounding the hop to
// whole samples while counting time in 5 ms steps put every time 0.23 % early (0.1 s by the end of a 44 s take)
const HOP = Math.round(SR * 0.005) / SR, WIN = Math.round(SR * 0.010) / SR;
function envelope(x) { const h = Math.round(SR * HOP), w = Math.round(SR * WIN), e = []; for (let s = 0; s + w < x.length; s += h) { let a = 0; for (let i = 0; i < w; i++) a += x[s + i] * x[s + i]; e.push(10 * Math.log10(a / w + 1e-12)); } return e; }
function loudness(file) { const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }); const m = (r.stderr || "").match(/I:\s+(-?[\d.]+) LUFS/g); return m ? parseFloat(m[m.length - 1].split(/\s+/)[1]) : null; }
const x = pcmOf(audio), dur = x.length / SR;
const env = envelope(biquad(biquad(x, "hp", 100, 0.707), "lp", 8000, 0.707));
const L = loudness(audio); if (L == null) die("could not measure the take's loudness");
const THR = L - 38, tAt = (i) => i * HOP + WIN / 2, iAt = (t) => Math.max(0, Math.min(env.length - 1, Math.round((t - WIN / 2) / HOP)));
const runs = []; {
  let s = -1;
  for (let i = 0; i < env.length; i++) {
    const on = env[i] > THR;
    if (on && s < 0) s = i;
    if (!on && s >= 0) { let j = i; while (j < env.length && env[j] <= THR && (j - i) * HOP < 0.03) j++; if (j < env.length && env[j] > THR && (j - i) * HOP < 0.03) { i = j; continue; } runs.push([+(s * HOP).toFixed(3), +(i * HOP + WIN).toFixed(3)]); s = -1; }
  }
  if (s >= 0) runs.push([+(s * HOP).toFixed(3), +dur.toFixed(3)]);
}
// a run shorter than 40 ms that is far from any word is a click or a breath, not speech
const speech = runs.filter(([a, b]) => b - a >= 0.04 || W.some((w) => w.t1 > a - 0.3 && w.t0 < b + 0.3));

// ---------- 1. pauses: each run after a gap of 0.10 s or more starts a word (the API may be up to 0.3 s late) ----------
const P = speech.map((r, k) => ({ k, a: r[0], gap: k === 0 ? Infinity : r[0] - speech[k - 1][1] })).filter((p) => p.gap >= 0.10);
const LAG = 0.08, lo = -0.15, hi = 0.40, SKIP = 0.6;
const cost = (p, j) => { const d = W[j].t0 - p.a; if (d < lo || d > hi) return Infinity; const apiGap = j === 0 ? 1 : W[j].t0 - W[j - 1].t1; return Math.abs(d - LAG) + (apiGap < 0.03 ? 0.05 : 0); };
// dynamic programming: pause p matched to word j (strictly increasing), or skipped at a cost
const NP = P.length, NW = W.length, INF = 1e9;
const f = Array.from({ length: NP + 1 }, () => new Float64Array(NW + 1).fill(INF)), from = Array.from({ length: NP + 1 }, () => new Int32Array(NW + 1).fill(-2));
f[0][0] = 0; // f[p][m]: p pauses handled, the last matched word index < m (m = last matched + 1)
for (let p = 0; p < NP; p++) for (let m = 0; m <= NW; m++) {
  if (f[p][m] >= INF) continue;
  if (f[p][m] + SKIP < f[p + 1][m]) { f[p + 1][m] = f[p][m] + SKIP; from[p + 1][m] = -1; }  // skip this pause
  for (let j = m; j < NW; j++) { const c = cost(P[p], j); if (c === Infinity) continue; const v = f[p][m] + c; if (v < f[p + 1][j + 1]) { f[p + 1][j + 1] = v; from[p + 1][j + 1] = m; } }
}
let bestM = 0; for (let m = 0; m <= NW; m++) if (f[NP][m] < f[NP][bestM]) bestM = m;
const match = new Array(NP).fill(null); for (let p = NP, m = bestM; p > 0; p--) { const pm = from[p][m]; if (pm === -1) { match[p - 1] = null; } else { match[p - 1] = m - 1; m = pm; } }
const found = []; P.forEach((p, i) => { if (match[i] != null) found.push({ j: match[i], k: p.k, a: p.a }); });
// the pauses voice.mjs tighten left at word boundaries (words.json "pauses", their quiet stretch after the cut): the
// next word starts on the speech run that begins inside that stretch, however short the pause has become
const byJ = new Map(found.map((A) => [A.j, A]));
for (const h of TW.pauses || []) {
  const j = h.i + 1; if (j <= 0 || j >= NW) continue;
  let best = null;
  speech.forEach((r, k) => { if (k === 0 || r[0] < h.a || r[0] > h.b + 0.03 || speech[k - 1][1] < h.a - 0.03) return; if (!best || Math.abs(r[0] - h.b) < Math.abs(best.a - h.b)) best = { j, k, a: r[0], hint: h.k }; });
  if (best) byJ.set(j, best);
}
const anchors = [...byJ.values()].sort((p, q) => p.j - q.j).filter((A, n, arr) => n === 0 || A.a > arr[n - 1].a + 0.04);
if (!anchors.length || anchors[0].j !== 0) die("the first word could not be found on the take");

// ---------- 2. the words between two pauses: the API's spacing from the measured start of their phrase ----------
// (measured on the sample take against Whisper's inner-word starts: a constant shift from the phrase's measured start
// scattered least, MAD 0.030 s, against 0.041 for stretching the API's phrase onto the measured one and 0.045 with
// energy dips; a short gap of 30-100 ms near the shifted start is taken as the boundary)
const T = W.map((w) => ({ t0: null, t1: null, how: null }));
const runEndBefore = (a) => { let b = null; for (const [ra, rb] of speech) if (rb <= a + 1e-6) b = rb; return b; };
const shortGaps = speech.map((r, q) => (q > 0 ? { s: speech[q - 1][1], e: r[0] } : null)).filter((g) => g && g.e - g.s < 0.10);
const shifts = [];
for (let s = 0; s < anchors.length; s++) {
  const A0 = anchors[s], j0 = A0.j, j1 = s + 1 < anchors.length ? anchors[s + 1].j - 1 : NW - 1;
  const Am = A0.a, Bm = s + 1 < anchors.length ? runEndBefore(anchors[s + 1].a) : speech[speech.length - 1][1];
  const sh = Am - W[j0].t0; shifts.push(+sh.toFixed(3));
  T[j0].t0 = Am; T[j0].how = "pause"; T[j1].t1 = Bm;
  // the shifted starts; if the phrase's last word would start too late for its measured end, squeeze the phrase
  let e = []; for (let i = j0 + 1; i <= j1; i++) e.push(W[i].t0 + sh);
  const room = Bm - 0.12; if (e.length && e[e.length - 1] > room) { const k = (room - Am) / (e[e.length - 1] - Am); e = e.map((t) => Am + (t - Am) * k); }
  for (let i = j0 + 1; i <= j1; i++) {
    const c = e[i - j0 - 1];
    const g = shortGaps.filter((g) => g.s >= Am - 1e-6 && g.e <= Bm + 1e-6 && Math.abs(g.e - c) <= 0.06).sort((p, q) => Math.abs(p.e - c) - Math.abs(q.e - c))[0];
    if (g) { T[i].t0 = g.e; T[i - 1].t1 = g.s; T[i].how = "gap"; }
    else { T[i].t0 = c; T[i - 1].t1 = c; T[i].how = "shift"; }
  }
}
// the end of a word before a pause is its run's end; keep every word at least 40 ms long and in order
for (const A of anchors) if (A.j > 0) { const b = runEndBefore(A.a); if (b != null) T[A.j - 1].t1 = b; }
for (let i = 0; i < NW; i++) { if (i > 0 && T[i].t0 < T[i - 1].t0 + 0.04) T[i].t0 = T[i - 1].t0 + 0.04; if (T[i].t1 == null || T[i].t1 < T[i].t0 + 0.04) T[i].t1 = Math.min(dur, T[i].t0 + 0.04); }
const ERR = { pause: 0.01, gap: 0.02, shift: 0.05 };

// ---------- 3. an optional second clock: Whisper's words, matched by their letters ----------
let wh = null;
if (opt("whisper")) {
  const J = JSON.parse(fs.readFileSync(path.resolve(opt("whisper")), "utf8")), H = (J.words || []).map((w) => ({ n: norm(w.w ?? w.text), s: w.s ?? w.start }));
  const A = W.map((w) => norm(w.w));
  // longest common subsequence on whole words (alef forms, ة/ه, ى/ي and the article's alef folded)
  const D = Array.from({ length: A.length + 1 }, () => new Int32Array(H.length + 1));
  for (let i = A.length - 1; i >= 0; i--) for (let j = H.length - 1; j >= 0; j--) D[i][j] = A[i] && A[i] === H[j].n ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
  const pairs = []; for (let i = 0, j = 0; i < A.length && j < H.length;) { if (A[i] && A[i] === H[j].n) { pairs.push([i, j]); i++; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
  pairs.forEach(([i, j]) => { T[i].wh = +H[j].s.toFixed(3); });
  const d = pairs.map(([i, j]) => T[i].t0 - H[j].s).sort((p, q) => p - q), q = (fr) => +d[Math.min(d.length - 1, Math.floor(fr * d.length))].toFixed(3);
  wh = { file: path.basename(opt("whisper")), heard: H.length, matched: pairs.length, of: A.length, measured_minus_whisper_s: d.length ? { median: q(0.5), p10: q(0.1), p90: q(0.9), max_abs: +Math.max(...d.map(Math.abs)).toFixed(3) } : null };
}
function norm(w) { return String(w || "").replace(/[ً-ٰٟـ]/g, "").replace(/[^\p{L}\p{N}]/gu, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي"); }

// ---------- 4. the files ----------
const r3 = (v) => +(+v).toFixed(3);
const words = W.map((w, i) => ({ i, line: lineOf[i] + 1, w: w.w, raw: w.raw, t0: r3(T[i].t0), t1: r3(T[i].t1), how: T[i].how, err: ERR[T[i].how], api_t0: w.t0, api_t1: w.t1, ...(T[i].wh != null ? { whisper_t0: T[i].wh } : {}) }));
const first = words[0].t0, last = words[NW - 1].t1, filmEnd = r3(Math.min(dur, last + 0.3) + Math.max(0, TAIL - 0.3));
const B = lines.map((text, k) => { const ws = words.filter((w) => w.line === k + 1); return { n: k + 1, text, words: [ws[0].i, ws[ws.length - 1].i], start: ws[0].t0, end: ws[ws.length - 1].t1, start_how: ws[0].how }; });
B.forEach((b, k) => { b.slot = [k === 0 ? 0 : r3((B[k - 1].end + b.start) / 2), k + 1 < B.length ? r3((b.end + B[k + 1].start) / 2) : filmEnd]; });
// pace, as the pace study measures it (pace.py): pauses are quiet stretches of 150 ms or more, quiet meaning 20 ms
// frames under the narration's 95th percentile minus 30 dB; silence share = their sum over the speech span
const fr = Math.round(SR * 0.02), fdb = []; for (let s = 0; s + fr <= x.length; s += fr) { let a = 0; for (let i = 0; i < fr; i++) a += x[s + i] * x[s + i]; fdb.push(10 * Math.log10(a / fr + 1e-12)); }
const inSpan = fdb.map((v, i) => [v, i * 0.02 + 0.01]).filter(([, t]) => t >= first && t <= last).map(([v]) => v).sort((p, q) => p - q);
const ref = inSpan[Math.floor(0.95 * (inSpan.length - 1))], qr = [];
{ let st = null; fdb.forEach((v, i) => { const t = i * 0.02 + 0.01; if (t < first || t > last) return; if (v < ref - 30) { if (st == null) st = t; } else if (st != null) { if (t - st >= 0.15) qr.push(t - st); st = null; } }); }
const span = last - first, sorted = [...qr].sort((p, q) => p - q);
const pace = { words: NW, speech_span_s: r3(span), words_per_s: +(NW / span).toFixed(2), pauses_150ms: qr.length, pauses_per_min: +(qr.length / (span / 60)).toFixed(1), pause_median_s: sorted.length ? r3(sorted[sorted.length >> 1]) : 0, pause_longest_s: sorted.length ? r3(sorted[sorted.length - 1]) : 0, silence_share: +(qr.reduce((s, v) => s + v, 0) / span).toFixed(3), first_word_s: r3(first), last_word_end_s: r3(last), take_s: r3(dur), loudness_lufs: L };
// every gap in the voice (between its speech runs, 30 ms or more): where a sound may start (kit/shared/cues.js)
const gapsAll = speech.slice(1).map((r, q) => ({ s: r3(speech[q][1]), e: r3(r[0]), d: r3(r[0] - speech[q][1]) })).filter((g) => g.d >= 0.03);
const how = {}; words.forEach((w) => { how[w.how] = (how[w.how] || 0) + 1; });
const meta = { source: TW.source, text: path.relative(proj, textFile), threshold_dbfs: +THR.toFixed(1), runs: speech.length, pauses_used: anchors.length, pauses_found: NP, phrase_shift_s: { min: Math.min(...shifts), max: Math.max(...shifts) }, how, measured_utc: new Date().toISOString() };
fs.writeFileSync(path.join(VD, "words-measured.json"), JSON.stringify({ ...meta, ...(wh ? { whisper: wh } : {}), runs: speech.map(([a, b]) => [r3(a), r3(b)]), words }, null, 1));
fs.writeFileSync(path.join(VD, "beats.json"), JSON.stringify({ source: TW.source, film_s: filmEnd, tail_s: TAIL, lines: B, gaps: gapsAll, pace, measured: "on the take's own envelope (words-measured.json says how, word by word)" }, null, 1));
out({ ok: true, words: NW, lines: B.length, how, pace, film_s: filmEnd, gaps: gapsAll.length, shift: meta.phrase_shift_s, ...(wh ? { whisper: wh } : {}) });
/* English footer: the beat step of «ستايلات خام»: times every word of the narration on the take's own envelope (the
 * API's word times only name the words: they run late after a pause), fits the words between pauses to the measured
 * speech and moves each inner boundary onto a short gap or an energy dip, optionally compares with Whisper, and writes
 * words-measured.json and beats.json (each line's start and end, its slot in the film, and the pace numbers) beside the
 * take; every look reads the same files. */
