#!/usr/bin/env node
/* «ستايلات خام» — stage a look's HyperFrames project: everything the build hands a look (kit/CONTRACT.md § 1).
 *   node stage.mjs --project <the user's folder> --film "{العنوان}" --look flat|paper3d|world3d --dir <the look's project> [--planned]
 * Reads the plan (مشاريع/{العنوان}/الخطة.json) and the measured voice (.styles/{العنوان}/voice/: words-measured.json,
 * beats.json, the narration). --planned (before any voice: the board) times the plan's words at the planned pace
 * instead (2.6 words a second, the pace a tightened take keeps; a line's end 0.20 s, a sentence's end 0.12 s, a comma 0.10 s; each word as long as its
 * letters), marks every time "planned" (STORY.planned = true) and writes a silent narration. Writes into <dir> only:
 *   assets/shared/   captions.js and its font (the only caption code a look uses), cues.js (where a sound may start)
 *   assets/story/    story.js (window.STORY) and story.json (the same, for Node), narration.wav, music.wav (when
 *                    the story has its light music bed)
 *   hyperframes.json, package.json, meta.json   (only when missing)
 * It never touches the look's own files (index.html, assets/look/ ...). Run it again whenever the plan or the voice
 * changes: the story files are replaced, nothing else.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const Cap = require(path.join(HERE, "captions.js"));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const out = (o) => console.log(JSON.stringify(o, null, 1));
const die = (m) => { out({ ok: false, error: m }); process.exit(1); };
// a folder's name: the title without «؟», harakat or characters a file name cannot hold (the same in every script)
const safe = (s) => String(s).replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[\\/:*?"<>|؟?]/g, "").replace(/\s+/g, " ").trim();
const LOOKS = ["flat", "paper3d", "world3d"];
const r3 = (v) => +(+v).toFixed(3);

const proj = path.resolve(opt("project", process.cwd()));
if (!opt("film")) die("give --film");
const film = safe(opt("film")), look = opt("look"), dir = opt("dir") && path.resolve(opt("dir"));
if (!LOOKS.includes(look)) die("give --look flat, paper3d or world3d");
if (!dir) die("give --dir, the look's project folder");
const planF = path.join(proj, "مشاريع", film, "الخطة.json"), VD = path.join(proj, ".styles", film, "voice");
const PLANNED = args.includes("--planned");
if (!fs.existsSync(planF)) die("missing " + path.relative(proj, planF));
const plan = JSON.parse(fs.readFileSync(planF, "utf8").replace(/^\uFEFF/, ""));
let WM, B, wav = null;
if (PLANNED) ({ WM, B } = plannedTimes(plan));
else {
  for (const f of [path.join(VD, "words-measured.json"), path.join(VD, "beats.json")]) if (!fs.existsSync(f)) die("missing " + path.relative(proj, f) + " (run voice.mjs say, tighten, then beats.mjs; or --planned for a board before the voice)");
  WM = JSON.parse(fs.readFileSync(path.join(VD, "words-measured.json"), "utf8")); B = JSON.parse(fs.readFileSync(path.join(VD, "beats.json"), "utf8"));
  wav = path.join(VD, B.source); if (!fs.existsSync(wav)) die("missing the narration " + B.source);
  if ((plan.lines || []).length !== B.lines.length) die(`the plan has ${(plan.lines || []).length} lines and the voice ${B.lines.length}: voice the plan's text again`);
}
// the planned clock (no voice yet): the same shapes as words-measured.json and beats.json, every time "planned"
function plannedTimes(P) {
  const L = (P.lines || []).map((l) => String(l.say || "").replace(/\[[^\]]*\]/g, " ").trim());
  if (!L.length || L.some((x) => !x)) die("every line of the plan needs its say");
  const toks = []; L.forEach((x, k) => x.split(/\s+/).filter((t) => Cap.norm(t)).forEach((raw) => toks.push({ raw, line: k + 1 })));
  const NW = toks.length, pauseAfter = (i) => (i + 1 >= NW ? 0 : toks[i + 1].line !== toks[i].line ? 0.2 : /[.!?؟]$/.test(toks[i].raw) ? 0.12 : /[،,؛;:]$/.test(toks[i].raw) ? 0.1 : 0);
  const len = toks.map((t) => 0.12 + 0.055 * Cap.norm(t.raw).length), pauses = toks.map((_, i) => pauseAfter(i));
  const span = NW / 2.6, speech = Math.max(0.3 * NW, span - pauses.reduce((a, v) => a + v, 0)), k = speech / len.reduce((a, v) => a + v, 0);
  let t = 0.05; const words = toks.map((tk, i) => { const t0 = t, t1 = t + len[i] * k; t = t1 + pauses[i]; return { i, line: tk.line, w: Cap.screenWord(tk.raw), raw: tk.raw, t0: r3(t0), t1: r3(t1), how: "planned" }; });
  const runs = []; let a = words[0].t0; words.forEach((w, i) => { if (i + 1 >= NW || pauses[i] >= 0.03) { runs.push([a, w.t1]); if (i + 1 < NW) a = words[i + 1].t0; } });
  const gaps = runs.slice(1).map((r, q) => ({ s: runs[q][1], e: r[0], d: r3(r[0] - runs[q][1]) }));
  const last = words[NW - 1].t1, film_s = r3(last + 0.9);
  const lines = L.map((text, j) => { const ws = words.filter((w) => w.line === j + 1); return { n: j + 1, text, words: [ws[0].i, ws[ws.length - 1].i], start: ws[0].t0, end: ws[ws.length - 1].t1, start_how: "planned" }; });
  lines.forEach((b, j) => { b.slot = [j === 0 ? 0 : r3((lines[j - 1].end + b.start) / 2), j + 1 < lines.length ? r3((b.end + lines[j + 1].start) / 2) : film_s]; });
  return { WM: { words, runs }, B: { source: null, film_s, lines, gaps, planned: true } };
}

const cards = Cap.cardsFrom(WM.words, plan, { end: B.film_s });
const STORY = {
  title: plan.title, look, fps: 30, W: 1080, H: 1920, film_s: B.film_s,
  lines: B.lines.map((b, k) => { const p = plan.lines[k] || {}; return { n: b.n, say: p.say || b.text, key: p.key ?? p.keys ?? null, beat: p.beat || null, show: (p.show || {})[look] || "", data: (p.looks || {})[look] || null, start: b.start, end: b.end, slot: b.slot, words: b.words }; }),
  words: WM.words.map((w) => ({ i: w.i, line: w.line, w: Cap.screenWord(w.raw), raw: w.raw, t0: w.t0, t1: w.t1, how: w.how })),
  runs: (WM.runs || []).map(([a, b]) => [r3(a), r3(b)]),
  gaps: B.gaps || [],
  cards,
  cast: plan.cast || [], place: plan.place || "", mechanism: plan.mechanism || [],
  thumbs: thumbTimes(), frames: frameTimes(),
  planned: PLANNED, staged: new Date().toISOString(),
};
// the moments every look delivers (CONTRACT § 4): the same seconds in all three films
function keyT(n) { const L = B.lines[n - 1], p = plan.lines[n - 1] || {}, k = [].concat(p.key ?? p.keys ?? [])[0]; const ws = WM.words.filter((w) => w.line === n); const kw = k ? ws.find((w) => Cap.norm(w.raw).startsWith(Cap.norm(k))) : null; return r3((kw ? kw.t0 : (L.start + L.end) / 2) + 0.3); }
function thumbTimes() { const N = B.lines.length; return [...new Set([3, 6].map((n) => Math.max(1, Math.round(n * N / 9))))].map((n) => ({ line: n, t: keyT(n) })); }
function frameTimes() { return [{ line: 1, t: 0 }, ...[2, 3, 4, 5, 6, 7, 9].filter((n) => n <= B.lines.length).map((n) => { const s = B.lines[n - 1].slot; return { line: n, t: r3(Math.round(((s[0] + s[1]) / 2) * 30) / 30) }; })]; }

fs.mkdirSync(path.join(dir, "assets", "shared", "fonts"), { recursive: true });
fs.mkdirSync(path.join(dir, "assets", "story"), { recursive: true });
fs.copyFileSync(path.join(HERE, "captions.js"), path.join(dir, "assets", "shared", "captions.js"));
fs.copyFileSync(path.join(HERE, "cues.js"), path.join(dir, "assets", "shared", "cues.js"));
for (const f of fs.readdirSync(path.join(HERE, "fonts"))) fs.copyFileSync(path.join(HERE, "fonts", f), path.join(dir, "assets", "shared", "fonts", f));
fs.writeFileSync(path.join(dir, "assets", "story", "story.json"), JSON.stringify(STORY, null, 1));
fs.writeFileSync(path.join(dir, "assets", "story", "story.js"), "window.STORY = " + JSON.stringify(STORY) + ";\n");
if (wav) fs.copyFileSync(wav, path.join(dir, "assets", "story", "narration.wav"));
else { const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(B.film_s), path.join(dir, "assets", "story", "narration.wav")]); if (r.status !== 0) die("could not write the silent narration (ffmpeg)"); }
// the story's one light music bed (voice.mjs music), shared by its films; finish.mjs mixes it 15 dB under the voice
// the plan's "music": false = none; a file's path (from the plan's folder) = the user's own; else voice.mjs music's
const musOwn = typeof plan.music === "string" ? path.resolve(path.dirname(planF), plan.music) : null;
if (musOwn && !fs.existsSync(musOwn)) die("the music file is missing: " + plan.music);
const musSrc = PLANNED || plan.music === false ? null : musOwn || ["music.wav", "music.mp3"].map((f) => path.join(VD, f)).find((f) => fs.existsSync(f)), musDst = path.join(dir, "assets", "story", "music.wav");
if (musSrc) { const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", musSrc, "-ac", "1", "-ar", "48000", musDst]); if (r.status !== 0) die("could not copy the music"); }
else if (fs.existsSync(musDst)) fs.unlinkSync(musDst);
const keep = (f, v) => { const p = path.join(dir, f); if (!fs.existsSync(p)) fs.writeFileSync(p, JSON.stringify(v, null, 1)); };
keep("hyperframes.json", { entry: "index.html" });
keep("package.json", { name: "khaam-styles-" + look, private: true, type: "module" });
keep("meta.json", { id: "khaam-styles-" + look, name: "khaam-styles-" + look });
out({ ok: true, look, dir, planned: PLANNED, film_s: B.film_s, lines: STORY.lines.length, words: STORY.words.length, cards: cards.length, gaps: STORY.gaps.length, music: !!musSrc, thumbs: STORY.thumbs, frames: STORY.frames });
/* English footer: the stage step of «ستايلات خام»: copies the shared caption module and its font into a look's
 * HyperFrames project and writes the story package every look reads (the plan's lines with this look's notes, the
 * measured words, beats, gaps and caption cards, the moments to deliver, the narration), without touching the
 * look's own files. */
