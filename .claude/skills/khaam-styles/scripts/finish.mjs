#!/usr/bin/env node
/* «ستايلات خام» — finish a look's film (kit/CONTRACT.md § 3–4): the sounds made in code, the mix, the delivery folder.
 *   node finish.mjs --dir "<the look's project>" --out "<delivery folder>" [--video video.mp4] [--no-music]
 *   node finish.mjs --sounds            -> the sound names a look may use in cues.json, by family
 * Reads <dir>/video.mp4 (the rendered picture, silent), <dir>/assets/story/story.json and narration.wav (and music.wav
 * when the story has one) and <dir>/cues.json (the look's cues: [{ t, family, sound, why, onset?, len?, gain? }]).
 * Writes <out>/: film.mp4, sheet-1fps.jpg, frames/, thumb-src/, report.json. It reads and writes video: one heavy job
 * at a time.
 * The mix: the narration as it is (only its plosive peaks tamed); one light music bed 15 dB under it, never dropping
 * out and never ducking; the effects about 5 dB under the voice; then -14 LUFS with the true peak under -1 dBTP.
 * Every effect is a short sound on a move: no noise, hiss, room tone or air layer is ever made (the sound rules of
 * 11-02 and 11-25); a "bed" cue is a soft tonal swell, never noise.
 * A cue is never dropped: its onset is the look's own (from cues.mjs) when it is legal, else placed again by the same
 * rule (kit/shared/cues.js); the report lists every cue, where it sounds and why, and checks the stems: onsets inside a
 * word (must be 0), the longest stretch without a cue (8 s at most), the music's own holes and jumps.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { placeCue, isAllowed, nearest } = await import(pathToFileURL(path.join(HERE, "..", "kit", "shared", "cues.mjs")).href);
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const flag = (k) => args.includes("--" + k);
const say = (o) => console.log(JSON.stringify(o, null, 1));
const die = (m) => { say({ ok: false, error: m }); process.exit(1); };
const SR = 48000;
const r3 = (v) => +(+v).toFixed(3);

// ---------- the sounds, made in code (seeded: the same film always sounds the same) ----------
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function biquad(x, type, f0, q) {
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const f = typeof f0 === "function" ? f0(i / SR) : f0, w = 2 * Math.PI * Math.min(f, SR * 0.45) / SR, al = Math.sin(w) / (2 * q), cw = Math.cos(w);
    let b0, b1, b2; if (type === "lp") { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = b0; } else if (type === "hp") { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = b0; } else { b0 = al; b1 = 0; b2 = -al; }
    const a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al, v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
const noise = (n, R) => Float32Array.from({ length: n }, () => R() * 2 - 1);
const env = (t, a, d) => Math.min(1, t / a) * Math.exp(-t / d);
const buf = (s) => new Float32Array(Math.max(1, Math.round(s * SR)));
const metal = (R, f0s, dec, lowF, lowG, nz) => { const y = buf(Math.max(...dec) * 5 + 0.1), n = biquad(noise(y.length, R), "bp", 3200, 1.2); for (let i = 0; i < y.length; i++) { const t = i / SR; let v = 0; f0s.forEach((f, k) => { v += Math.sin(2 * Math.PI * f * t + k) * Math.exp(-t / dec[k % dec.length]) / f0s.length; }); v += Math.sin(2 * Math.PI * (lowF - 20 * t) * t) * lowG * Math.exp(-t / 0.06); v += n[i] * (nz || 0.4) * Math.exp(-t / 0.012); y[i] = v * Math.min(1, t / 0.0015); } return y; };
// whoosh-like moves: band-limited noise shaped as one swell that peaks at `peak` s (a move, never a bed)
const sweep = (R, len, peak, f0, f1, f2, q, g) => { const y = buf(len), n = biquad(noise(y.length, R), "bp", (t) => (t < peak ? f0 + (f1 - f0) * (t / peak) : f1 + (f2 - f1) * Math.min(1, (t - peak) / Math.max(0.05, len - peak))), q); for (let i = 0; i < y.length; i++) { const t = i / SR, u = t < peak ? Math.sin(Math.PI / 2 * t / peak) ** 2 : Math.cos(Math.PI / 2 * Math.min(1, (t - peak) / Math.max(0.05, len - peak))) ** 2; y[i] = n[i] * u * g; } return y; };
const SOUNDS = {
  // hit: lands about 70 ms before its word or event
  thud: { family: "hit", gain: 0.85, make: (R) => { const y = buf(0.45), n = biquad(noise(y.length, R), "lp", 420, 0.8); for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] = (Math.sin(2 * Math.PI * (82 - 30 * t) * t) * 0.9 + n[i] * 1.5) * env(t, 0.002, 0.08); } return y; } },
  knock: { family: "hit", gain: 0.6, make: (R) => { const y = buf(0.22), n = biquad(noise(y.length, R), "bp", 900, 1.4); for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] = (n[i] * 1.2 + Math.sin(2 * Math.PI * 240 * t) * 0.6) * env(t, 0.001, 0.035); } return y; } },
  stone: { family: "hit", gain: 0.8, make: (R) => { const y = buf(0.3), n = biquad(noise(y.length, R), "lp", 300, 0.7); for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] = (n[i] * 1.4 + Math.sin(2 * Math.PI * 92 * t) * 0.7) * env(t, 0.0015, 0.05); } return y; } },
  clank: { family: "hit", gain: 0.7, make: (R) => metal(R, [523, 1170, 1890, 2710, 3530], [0.16, 0.1, 0.07], 120, 0.9, 0.5) },
  cloth: { family: "hit", gain: 0.55, make: (R) => { const y = buf(0.25), n = biquad(noise(y.length, R), "bp", 700, 0.9); for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] = n[i] * env(t, 0.01, 0.06) * 1.1; } return y; } },
  // pop / tick: up to 100 ms before its move, or 70 ms after
  pop: { family: "pop", gain: 0.45, make: () => { const y = buf(0.14); for (let i = 0; i < y.length; i++) { const t = i / SR, f = 520 + 1100 * Math.min(1, t / 0.05); y[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t / 0.035) * 0.7 * Math.min(1, t / 0.001); } return y; } },
  drop: { family: "pop", gain: 0.4, make: () => { const y = buf(0.12); for (let i = 0; i < y.length; i++) { const t = i / SR, f = 700 + 900 * Math.min(1, t / 0.03); y[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t / 0.025) * 0.7 * Math.min(1, t / 0.001); } return y; } },
  bloop: { family: "pop", gain: 0.4, make: () => { const y = buf(0.18); for (let i = 0; i < y.length; i++) { const t = i / SR, f = 900 - 500 * Math.min(1, t / 0.08); y[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t / 0.05) * 0.7 * Math.min(1, t / 0.002); } return y; } },
  tick: { family: "tick", gain: 0.45, make: (R) => { const y = buf(0.06), n = biquad(noise(y.length, R), "hp", 3000, 0.8); for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] = (n[i] * 0.8 * Math.exp(-t / 0.003) + Math.sin(2 * Math.PI * 2400 * t) * 0.35 * Math.exp(-t / 0.012)) * Math.min(1, t / 0.0005); } return y; } },
  click: { family: "tick", gain: 0.55, make: (R) => { const y = buf(0.18), n = biquad(noise(y.length, R), "hp", 2500, 0.8); for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] = (n[i] * 0.9 * Math.exp(-t / 0.004) + Math.sin(2 * Math.PI * 1850 * t) * 0.35 * Math.exp(-t / 0.03)) * Math.min(1, t / 0.0005); } return y; } },
  chime: { family: "pop", gain: 0.3, make: () => { const y = buf(1.4); for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] = (Math.sin(2 * Math.PI * 1318.5 * t) + 0.5 * Math.sin(2 * Math.PI * 1975.5 * t) + 0.3 * Math.sin(2 * Math.PI * 2637 * t)) * 0.3 * Math.min(1, t / 0.004) * Math.exp(-t / 0.4); } return y; } },
  sparkle: { family: "pop", gain: 0.25, make: () => { const y = buf(0.5); [2093, 2637, 3136, 3951].forEach((f, k) => { const d = k * 0.045; for (let i = Math.round(d * SR); i < y.length; i++) { const t = i / SR - d; y[i] += Math.sin(2 * Math.PI * f * t) * 0.22 * Math.min(1, t / 0.002) * Math.exp(-t / 0.12); } }); return y; } },
  // whoosh: swells into its move, up to 250 ms ahead (its peak lands on the move)
  whoosh: { family: "whoosh", gain: 0.5, make: (R, o) => sweep(R, (o.peak || 0.2) + 0.3, o.peak || 0.2, 500, 2200, 800, 1.6, 1) },
  swish: { family: "whoosh", gain: 0.42, make: (R, o) => sweep(R, (o.peak || 0.12) + 0.14, o.peak || 0.12, 1200, 4200, 2000, 1.8, 1) },
  gust: { family: "whoosh", gain: 0.45, make: (R, o) => sweep(R, (o.peak || 0.25) + 0.5, o.peak || 0.25, 250, 900, 350, 1.2, 1) },
  rise: { family: "whoosh", gain: 0.3, make: (R, o) => { const pk = o.peak || 0.25, y = buf(pk + 0.25); for (let i = 0; i < y.length; i++) { const t = i / SR, f = 300 + 600 * Math.min(1, t / pk); y[i] = (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(4 * Math.PI * f * t)) * 0.35 * Math.sin(Math.PI / 2 * Math.min(1, t / pk)) ** 2 * (t > pk ? Math.exp(-(t - pk) / 0.08) : 1); } return y; } },
  // bed: a soft tonal swell under a long state (never noise); len s, faded in over 0.3 s and out over 0.5 s
  swell: { family: "bed", gain: 0.12, make: (R, o) => { const L = Math.max(0.8, o.len || 1.5), y = buf(L); for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] = (Math.sin(2 * Math.PI * 110 * t) + 0.6 * Math.sin(2 * Math.PI * 165 * t) + 0.35 * Math.sin(2 * Math.PI * 220 * t)) * 0.4 * Math.min(1, t / 0.3, (L - t) / 0.5); } return y; } },
  shimmer: { family: "bed", gain: 0.08, make: (R, o) => { const L = Math.max(0.8, o.len || 1.5), y = buf(L); for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] = (Math.sin(2 * Math.PI * 1318.5 * t) + 0.7 * Math.sin(2 * Math.PI * 1760 * t)) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 5 * t)) * 0.3 * Math.min(1, t / 0.3, (L - t) / 0.5); } return y; } },
};
const DEFAULT = { hit: "thud", pop: "pop", tick: "tick", whoosh: "whoosh", bed: "swell" };
if (flag("sounds")) { const by = {}; for (const [k, v] of Object.entries(SOUNDS)) (by[v.family] = by[v.family] || []).push(k); say({ ok: true, families: by, default: DEFAULT }); process.exit(0); }

// ---------- inputs ----------
const dir = opt("dir") && path.resolve(opt("dir")), outDir = opt("out") && path.resolve(opt("out"));
if (!dir || !outDir) die("give --dir (the look's project) and --out (the delivery folder)");
const storyF = path.join(dir, "assets", "story", "story.json"), voiceF = path.join(dir, "assets", "story", "narration.wav");
const videoF = path.resolve(dir, opt("video", "video.mp4")), cuesF = path.join(dir, "cues.json");
for (const f of [storyF, voiceF, videoF, cuesF]) if (!fs.existsSync(f)) die("missing " + f);
const STORY = JSON.parse(fs.readFileSync(storyF, "utf8")), DUR = STORY.film_s;
const C0 = JSON.parse(fs.readFileSync(cuesF, "utf8")), CUES = Array.isArray(C0) ? C0 : C0.cues || [];
const work = path.join(dir, ".finish"); fs.mkdirSync(work, { recursive: true });
const run = (exe, a, o = {}) => { const r = spawnSync(exe, a, { encoding: "utf8", maxBuffer: 1 << 28, ...o }); if (r.status !== 0 && !o.soft) die(`${exe} failed: ${(r.stderr || "").slice(-400)}`); return r; };
const pcmOf = (file) => { const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", String(SR), "-f", "s16le", "-"], { maxBuffer: 1 << 30 }); if (r.status !== 0) die("could not read " + file); const b = r.stdout, n = b.length >> 1, x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = b.readInt16LE(i * 2) / 32768; return x; };
function writeWav(file, x) { const pcm = Buffer.alloc(x.length * 2); for (let i = 0; i < x.length; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))), i * 2); const h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40); fs.writeFileSync(file, Buffer.concat([h, pcm])); }
function loudness(file) { const r = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], { soft: true }); const s = r.stderr || ""; const I = s.match(/I:\s+(-?[\d.]+) LUFS/g), P = s.match(/Peak:\s+(-?[\d.]+) dBFS/g); return { I: I ? parseFloat(I[I.length - 1].split(/\s+/)[1]) : null, peak: P ? parseFloat(P[P.length - 1].split(/\s+/)[1]) : null }; }
const probe = (f) => JSON.parse(run("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate", "-of", "json", f]).stdout);

// the picture: the right size, rate and length
const vp = probe(videoF), vs = vp.streams.find((s) => s.codec_type === "video");
if (!vs || vs.width !== 1080 || vs.height !== 1920) die(`the picture is ${vs ? vs.width + "x" + vs.height : "missing"}, not 1080x1920`);
if (Math.abs(+vp.format.duration - DUR) > 0.15) die(`the picture is ${(+vp.format.duration).toFixed(2)} s, the story ${DUR} s`);

// ---------- the cues: each one placed (never dropped) and made ----------
const EDGE = 0.02;
const len = Math.ceil(DUR * SR), fx = new Float32Array(len), list = [];
CUES.forEach((c, n) => {
  const name = SOUNDS[c.sound] ? c.sound : DEFAULT[c.family] || "pop", S = SOUNDS[name], fam = c.family || S.family;
  let onset = c.onset != null && isAllowed(+c.onset, STORY) ? +c.onset : null, where = onset != null ? "look" : null;
  if (onset == null) { const p = placeCue(+c.t, fam, STORY); if (p.onset != null) { onset = p.onset; where = p.where; } }
  if (onset == null) { onset = nearest(+c.t, STORY); where = "forced"; }   // nothing within the family's reach: the nearest legal place, however far (reported)
  const peak = Math.max(0.06, +c.t - onset), x = S.make(rng(1000 + 37 * n), { peak, len: c.len });
  const g = S.gain * (c.gain != null ? +c.gain : 1), s0 = Math.round(onset * SR);
  for (let i = 0; i < x.length && s0 + i < len; i++) if (s0 + i >= 0) fx[s0 + i] += x[i] * g;
  list.push({ t: r3(c.t), onset: r3(onset), family: fam, sound: name, ...(name !== c.sound ? { asked: c.sound || null } : {}), where, why: c.why || "" });
});

// ---------- the stems ----------
let voice = pcmOf(voiceF); { const v = new Float32Array(len); v.set(voice.subarray(0, Math.min(len, voice.length))); voice = v; }
writeWav(path.join(work, "voice-raw.wav"), voice);
// tame only the voice's rare peaks (plosives) first, 13 dB over its loudness, so the final limiter barely works; both
// limiters compensate their look-ahead (latency=1), so no stem moves against the picture or the story's times
const L0 = loudness(path.join(work, "voice-raw.wav")).I, ceil = L0 == null ? 1 : Math.min(1, Math.max(0.0625, Math.pow(10, (L0 + 13) / 20)));
run("ffmpeg", ["-v", "error", "-y", "-i", "voice-raw.wav", "-af", `alimiter=limit=${ceil.toFixed(4)}:attack=2:release=50:level=0:latency=1`, "-ar", String(SR), "stem-voice.wav"], { cwd: work });
writeWav(path.join(work, "stem-fx.wav"), fx);
let musicFrom = "none";
const musF = [opt("music"), path.join(dir, "assets", "story", "music.wav")].filter(Boolean).map((f) => path.resolve(dir, f)).find((f) => fs.existsSync(f));
if (musF && !flag("no-music")) {
  // a track shorter than the film loops with a 2 s crossfade, so it never drops out; in over 0.8 s, out over 1.6 s
  const raw = pcmOf(musF), m = new Float32Array(len), xf = Math.round(2 * SR); let o = 0;
  while (o < len) { for (let i = 0; i < raw.length && o + i < len; i++) { const w = o > 0 && i < xf ? i / xf : 1; m[o + i] = m[o + i] * (1 - w) + raw[i] * w; } o += Math.max(SR, raw.length - xf); }
  for (let i = 0; i < len; i++) { const t = i / SR; m[i] *= Math.min(1, t / 0.8, (DUR - t) / 1.6); }
  writeWav(path.join(work, "stem-music.wav"), m); musicFrom = path.basename(musF);
}
const Lv = loudness(path.join(work, "stem-voice.wav")).I, Lm = musicFrom !== "none" ? loudness(path.join(work, "stem-music.wav")).I : null;
const musicDb = Lm != null ? Lv - 15 + (+opt("music-db", "0")) - Lm : 0, fxDb = +opt("fx-db", "-5");
const inputs = ["-i", "stem-voice.wav", "-i", "stem-fx.wav"].concat(Lm != null ? ["-i", "stem-music.wav"] : []);
const graph = `[0]anull[v];[1]volume=${fxDb}dB[s]` + (Lm != null ? `;[2]volume=${musicDb.toFixed(2)}dB[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest[o]` : ";[v][s]amix=inputs=2:normalize=0:duration=longest[o]");
run("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", graph, "-map", "[o]", "-t", String(DUR), "-ar", String(SR), "mix.wav"], { cwd: work });
// -14 LUFS, the true peak under -1 dBTP (oversampled limiter, measured again until both hold)
let gain = -14 - (loudness(path.join(work, "mix.wav")).I || -20), L2 = null;
for (const lim of [0.84, 0.79, 0.74, 0.7]) {
  for (let pass = 0; pass < 6; pass++) {
    run("ffmpeg", ["-v", "error", "-y", "-i", "mix.wav", "-af", `aresample=192000,volume=${gain.toFixed(2)}dB,alimiter=limit=${lim}:attack=4:release=60:level=0:latency=1,aresample=48000`, "final.wav"], { cwd: work });
    L2 = loudness(path.join(work, "final.wav")); if (L2.I == null || Math.abs(L2.I + 14) <= 0.25) break; gain += -14 - L2.I;
  }
  if (L2.peak != null && L2.peak <= -1) break;
}

// ---------- the checks on the stems ----------
// onsets inside a word: the voice's speech runs measured again on the voice stem by the story's own method (beats.mjs:
// the voice band in 10 ms windows every 5 ms, over the narration's loudness minus 38 dB, dips under 30 ms bridged); an
// onset more than 30 ms inside a run, or inside the core of a measured word, is inside a word
const vx = pcmOf(path.join(work, "stem-voice.wav")), vb = biquad(biquad(vx, "hp", 100, 0.707), "lp", 8000, 0.707);
const vRuns = []; {
  const h = Math.round(SR * 0.005), w = Math.round(SR * 0.01), e = []; for (let s0 = 0; s0 + w < vb.length; s0 += h) { let a = 0; for (let i = 0; i < w; i++) a += vb[s0 + i] * vb[s0 + i]; e.push(10 * Math.log10(a / w + 1e-12)); }
  const THR = (L0 == null ? Lv : L0) - 38; let s0 = -1;   // the narration's own loudness, as beats.mjs measured it
  for (let i = 0; i < e.length; i++) { const on = e[i] > THR; if (on && s0 < 0) s0 = i; if (!on && s0 >= 0) { let j = i; while (j < e.length && e[j] <= THR && (j - i) * 0.005 < 0.03) j++; if (j < e.length && e[j] > THR && (j - i) * 0.005 < 0.03) { i = j; continue; } vRuns.push([s0 * 0.005, i * 0.005 + 0.01]); s0 = -1; } }
  if (s0 >= 0) vRuns.push([s0 * 0.005, e.length * 0.005]);
}
const core = (STORY.words || []).map((x) => [x.t0 + 0.03, x.t1 - 0.03]).filter(([a, b]) => b > a);
// (10 ms of slack past the 20 ms edge: the stem is measured on a 48 kHz grid, the story on the take's own 44.1 kHz grid,
// so a run's end can differ by one 5 ms hop each way)
const inWords = list.filter((c) => vRuns.some(([a, b]) => b - a >= 0.04 && c.onset > a + EDGE + 0.01 && c.onset < b - EDGE - 0.01) || core.some(([a, b]) => c.onset > a && c.onset < b));
const ons = list.map((c) => c.onset).sort((a, b) => a - b); let longest = 0, prev = 0; for (const t of ons.concat([DUR])) { longest = Math.max(longest, t - prev); prev = t; }
// the music on its own, past its fades: no hole (0.4 s under its median by 20 dB or more) and no jump (its 3 s level
// moving 6 dB or more within a second): a bed that never drops out or ducks; a note's own decay is not a jump
let musicCheck = null;
if (Lm != null) {
  const m = pcmOf(path.join(work, "stem-music.wav")), hop = Math.round(0.1 * SR), sq = new Float64Array(m.length + 1); for (let i = 0; i < m.length; i++) sq[i + 1] = sq[i] + m[i] * m[i];
  const lvl = (c, half) => { const a = Math.max(0, c - half), b = Math.min(m.length, c + half); return 10 * Math.log10((sq[b] - sq[a]) / Math.max(1, b - a) + 1e-12); };
  const k0 = Math.ceil((0.8 + 1.5) / 0.1), k1 = Math.floor((DUR - 1.6 - 1.5) / 0.1), mom = [], st = [];
  for (let k = k0; k <= k1; k++) { mom.push(lvl(k * hop, Math.round(0.2 * SR))); st.push(lvl(k * hop, Math.round(1.5 * SR))); }
  const med = [...mom].sort((a, b) => a - b)[mom.length >> 1] ?? -60;
  let holes = 0, run0 = 0; for (const v of mom) { if (v < med - 20) { run0++; if (run0 === 4) holes++; } else run0 = 0; }
  let jumps = 0; for (let k = 10; k < st.length; k++) if (Math.abs(st[k] - st[k - 10]) >= 6) jumps++;
  musicCheck = { from: musicFrom, under_voice_lu: r3(Lv - (Lm + musicDb)), holes, jumps, level_range_db: r3(Math.max(...st) - Math.min(...st)) };
}

// ---------- deliver ----------
fs.mkdirSync(path.join(outDir, "frames"), { recursive: true }); fs.mkdirSync(path.join(outDir, "thumb-src"), { recursive: true });
const mp4 = path.join(outDir, "film.mp4");
run("ffmpeg", ["-v", "error", "-y", "-i", videoF, "-i", path.join(work, "final.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", String(DUR), mp4]);
const fp = probe(mp4), fv = fp.streams.find((s) => s.codec_type === "video");
const N = Math.ceil(DUR), rows = Math.ceil(N / 10);
run("ffmpeg", ["-v", "error", "-y", "-i", mp4, "-vf", `fps=1,scale=216:384,tile=10x${rows}:padding=6:margin=6:color=0x222222`, "-frames:v", "1", "-q:v", "3", path.join(outDir, "sheet-1fps.jpg")]);
const still = (t, f) => run("ffmpeg", ["-v", "error", "-y", "-ss", Math.max(0, Math.min(DUR - 1 / 30, t)).toFixed(3), "-i", mp4, "-frames:v", "1", f]);
const sec = (t) => (+t).toFixed(3).replace(".", "_");
(STORY.frames || []).forEach((f, k) => still(f.t, path.join(outDir, "frames", `${String(k + 1).padStart(2, "0")}-line${f.line}-${sec(f.t)}.png`)));
(STORY.thumbs || []).forEach((f) => [-0.5, 0, 0.5].forEach((d) => still(f.t + d, path.join(outDir, "thumb-src", `line${f.line}-${sec(f.t + d)}.png`))));
// stills over 2.5 s and blank frames, on the delivered film
const fz = run("ffmpeg", ["-hide_banner", "-nostats", "-i", mp4, "-vf", "freezedetect=n=-60dB:d=2.5", "-an", "-f", "null", "-"], { soft: true });
const freezes = ((fz.stderr || "").match(/freeze_duration: [\d.]+/g) || []).map((s) => +s.split(" ")[1]);
const bd = run("ffmpeg", ["-hide_banner", "-nostats", "-i", mp4, "-vf", "blackdetect=d=0.05:pix_th=0.06", "-an", "-f", "null", "-"], { soft: true });
const sha = createHash("sha256").update(fs.readFileSync(mp4)).digest("hex");
const report = {
  film: mp4, seconds: r3(+fp.format.duration), size: `${fv.width}x${fv.height}`, fps: fv.r_frame_rate, sha256: sha,
  lufs: L2.I, true_peak_dbtp: L2.peak, music: musicCheck || "none", fx_db: fxDb,
  cues: list.length, cues_ok: list.length >= 30, onsets_in_words: inWords.length, in_words: inWords.map((c) => ({ t: c.t, onset: c.onset, sound: c.sound })),
  longest_without_cue_s: r3(longest), placed_again: list.filter((c) => c.where !== "look").length, forced: list.filter((c) => c.where === "forced").length,
  stills_over_2_5_s: freezes, blank_spans: ((bd.stderr || "").match(/black_start:[\d.]+/g) || []).length,
  frames: (STORY.frames || []).length, thumbs: (STORY.thumbs || []).length * 3,
  list,
};
fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 1));
const fails = [];
if (report.onsets_in_words) fails.push(`${report.onsets_in_words} onsets inside a word`);
if (!(L2.peak <= -1)) fails.push(`true peak ${L2.peak} dBTP`);
if (!(Math.abs(L2.I + 14) <= 0.5)) fails.push(`loudness ${L2.I} LUFS`);
if (!report.cues_ok) fails.push(`${list.length} cues (30 or more)`);
if (report.longest_without_cue_s > 8) fails.push(`${report.longest_without_cue_s} s without a cue`);
if (musicCheck && (musicCheck.holes || musicCheck.jumps)) fails.push(`music: ${musicCheck.holes} holes, ${musicCheck.jumps} jumps`);
if (freezes.length) fails.push(`still ${freezes.join(", ")} s`);
if (report.blank_spans) fails.push(`${report.blank_spans} blank spans`);
report.ok = !fails.length; report.fails = fails; fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 1));
say({ ok: !fails.length, fails, film: mp4, seconds: report.seconds, sha256: sha, lufs: L2.I, true_peak_dbtp: L2.peak, cues: list.length, onsets_in_words: inWords.length, longest_without_cue_s: report.longest_without_cue_s, placed_again: report.placed_again, forced: report.forced, music: musicCheck || "none", stills_over_2_5_s: freezes });
/* English footer: the finish step of «ستايلات خام»: makes every sound cue of a look in code (short effects on moves,
 * never a noise bed), places any onset the look left inside a word by the same rule as cues.mjs, mixes the narration,
 * the shared light music bed (15 dB under, never dropping out) and the effects to -14 LUFS with the true peak under
 * -1 dBTP, muxes the film and writes the delivery folder (film.mp4, a 1-fps sheet, the eight frames, the thumbnail
 * sources) with a report that checks the cues on the stems. */
