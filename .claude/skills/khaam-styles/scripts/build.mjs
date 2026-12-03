#!/usr/bin/env node
/* «ستايلات خام» — the build. One plan (مشاريع/<العنوان>/الخطة.json), one voice, up to three looks (kit/CONTRACT.md).
 *   node build.mjs looks                                  -> the looks this copy can build, and which have the sample
 *   node build.mjs time   <plan>                          -> the film's length (measured when the voice exists, else planned)
 *   node build.mjs board  <plan> [--looks flat,paper3d,world3d]
 *        one still per line in each look, on the voice's measured clock or (before the voice) the planned one, and one
 *        sheet: مشاريع/<العنوان>/اللوحة.jpg (a row per look, line 1 on the right)
 *   node build.mjs stills <plan> --look flat --times 12.5,40   -> full-size pictures in مشاريع/<العنوان>/صور/
 *   node build.mjs film   <plan> [--looks ...]
 *        per look: stage on the measured voice, make, render 1080x1920 at 30 fps (HyperFrames, one worker), the sounds
 *        and the mix (finish.mjs: every cue placed outside the words, light music 15 dB under the voice, -14 LUFS),
 *        then جاهز/<العنوان>/: «<العنوان> - <الستايل>.mp4», «الغلاف - <الستايل>.jpg», العنوان.txt, الوصف.txt,
 *        سؤال التعليقات.txt and فحص/<الستايل>/ (a sheet of every second and the report)
 *   node build.mjs side   <plan>                          -> جاهز/<العنوان>/«<العنوان> - الثلاثة جنب بعض.mp4» (16:9)
 *   node build.mjs cover  <plan> [--looks ...]            -> the covers again, after a change to the plan's "cover"
 * Each look is a folder in kit/ (flat, paper3d, world3d) with its own make.mjs (and look.json when it needs more). A
 * new story's own drawing code lives in .styles/<العنوان>/code/<look>/ (written by Claude, kit/<look>/README.md); the
 * plan's "sample": true uses the sample's own code. Run it from the user's folder. Prints one JSON line per step.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HF = "hyperframes@0.8.225";
const args = process.argv.slice(2), cmd = args[0];
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const proj = path.resolve(opt("project", process.cwd()));
const win = process.platform === "win32";
const say = (o) => console.log(JSON.stringify(o));
let SOFT = 0;   // inside a step that may fail without stopping the build (the cover's picture): a failure throws instead
const die = (m, code, extra) => { if (SOFT) throw Object.assign(new Error(m), { code }); say({ ok: false, error: m, ...(code ? { code } : {}), ...(extra || {}) }); process.exit(1); };
const crash = (e) => { say({ ok: false, error: "وقف البناء بخطأ غير متوقع في المهارة. اللي انبنى محفوظ، وإعادة الأمر تكمل من بعده.", detail: String((e && e.stack) || e).slice(0, 700), code: "crash" }); process.exit(1); };
process.on("uncaughtException", crash); process.on("unhandledRejection", crash);
// a folder's name: the title without «؟», harakat or characters a file name cannot hold (the same in every script)
const safe = (s) => String(s).replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[\\/:*?"<>|؟?]/g, "").replace(/\s+/g, " ").trim();
const DIG = (s) => String(s).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
const HARAKAT = /[ً-ْٰ]/g;
const r3 = (v) => +(+v).toFixed(3);
const WORK = path.join(proj, ".styles");
function hideWork() { fs.mkdirSync(WORK, { recursive: true }); if (win) spawnSync("attrib", ["+h", WORK]); }
function rmrf(p) { try { fs.rmSync(p, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} }
const run = (exe, a, o = {}) => {
  const eo = { cwd: o.cwd || proj, encoding: "utf8", env: { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1", HYPERFRAMES_SKIP_SKILLS: "1", ...(o.env || {}) }, maxBuffer: 1 << 28, timeout: o.timeout || 7200000 };
  const r = o.shell ? spawnSync([exe, ...a].join(" "), { ...eo, shell: true }) : spawnSync(exe, a, eo);
  if (r.status !== 0 && !o.soft) die(o.what || `${path.basename(exe)} failed`, o.code || "step", { detail: (r.stderr || r.stdout || "").slice(-900) });
  return r;
};
const lastJson = (txt) => { for (const l of String(txt || "").split(/\r?\n/).reverse()) { const s = l.trim(); if (s.startsWith("{")) { try { return JSON.parse(s); } catch {} } } return null; };
const node = (script, a, o = {}) => { const r = run(process.execPath, [script, ...a], { ...o, soft: true }); const j = lastJson(r.stdout); if (r.status !== 0 || (j && j.ok === false)) { if (o.soft) return j || { ok: false }; die(o.what || (j && j.error) || "a step failed", (j && j.code) || o.code || "step", { detail: ((j && j.error) || r.stderr || r.stdout || "").slice(-900) }); } return j || { ok: true }; };

// ---------- the looks ----------
const BASE = {
  flat: { name: "كرتون مسطح", short: "مسطح", make: "make.mjs", codeArg: true, code: ["set.js", "film.js"], cues: null, guide: "README.md" },
  paper3d: { name: "شخصيات 2D في عالم 3D", short: "شخصيات في عالم 3D", make: "make.mjs", codeArg: false, code: ["story2.js", "film2.js"], cues: "cues2.mjs", guide: "README.md", webgl: true },
  world3d: { name: "3D كامل", short: "3D كامل", make: "make.mjs", codeArg: false, code: ["film3.js"], cues: "cues3.mjs", guide: "README.md", webgl: true },
};   // webgl: the look draws with WebGL (three.js), so it renders on the graphics card (render(…, gpu))
const ORDER = ["flat", "paper3d", "world3d"];
function lookInfo(id) {
  const dir = path.join(SKILL, "kit", id), b = BASE[id]; if (!b) return null;
  let j = {}; try { j = JSON.parse(fs.readFileSync(path.join(dir, "look.json"), "utf8")); } catch {}
  const L = { id, dir, ...b, ...j };
  if (Array.isArray(j.story_files) && j.story_files.length) L.code = j.story_files;   // look.json names its story's own files
  if (j.new_story) L.guide = j.new_story;
  L.ready = fs.existsSync(path.join(dir, L.make));
  L.sample = id === "flat" ? fs.existsSync(path.join(dir, "sample", "film.js")) : L.ready;
  L.hasGuide = fs.existsSync(path.join(dir, L.guide || "README.md"));
  return L;
}
if (cmd === "looks") { say({ ok: true, looks: ORDER.map((id) => { const L = lookInfo(id); return { id, name: L.name, ready: L.ready, sample: L.sample, guide: L.hasGuide ? path.relative(proj, path.join(L.dir, L.guide)) : null }; }) }); process.exit(0); }

if (!["time", "board", "stills", "film", "side", "cover"].includes(cmd)) die("usage: build.mjs looks | time|board|stills|film|side|cover <plan> [--looks flat,paper3d,world3d]");
const planFile = args[1] && path.resolve(args[1]);
if (!planFile || !fs.existsSync(planFile)) die("no plan: give the plan's path (مشاريع/<العنوان>/الخطة.json)", "no_plan");
const P = JSON.parse(fs.readFileSync(planFile, "utf8").replace(/^﻿/, ""));
const title = String(P.title || path.basename(path.dirname(planFile))).trim(), film = safe(title);
if (path.basename(path.dirname(planFile)) !== film) die(`the plan must sit in مشاريع/${film}/ (its title without «؟»)`, "plan_folder");
if (!Array.isArray(P.lines) || !P.lines.length) die("the plan has no lines", "plan");
hideWork();
const work = path.join(WORK, film); fs.mkdirSync(work, { recursive: true });
const VD = path.join(work, "voice"), planDir = path.dirname(planFile);
const measured = () => { try { const B = JSON.parse(fs.readFileSync(path.join(VD, "beats.json"), "utf8")); return B.lines && B.lines.length === P.lines.length && fs.existsSync(path.join(VD, "words-measured.json")); } catch { return false; } };
const wantLooks = () => {
  const ls = String(opt("looks", opt("look", "")) || "").split(/[,،\s]+/).filter(Boolean);
  const list = ls.length ? ls : Array.isArray(P.looks) && P.looks.length ? P.looks : ["flat"];
  for (const id of list) if (!BASE[id]) die(`unknown look «${id}»: flat, paper3d or world3d`, "look");
  return ORDER.filter((id) => list.includes(id));
};
const lookDir = (id) => path.join(work, id);
const codeDir = (id) => path.join(work, "code", id);

// stage + make (+ the story's own code + the look's cues) into .styles/<العنوان>/<look>/
function prepare(id, { planned, board }) {
  const L = lookInfo(id);
  if (!L.ready) die(`look_not_ready: «${L.name}» is not in this copy of the skill yet`, "look_not_ready", { look: id });
  const dir = lookDir(id);
  node(path.join(SKILL, "kit", "shared", "stage.mjs"), ["--project", proj, "--film", film, "--look", id, "--dir", dir, ...(planned ? ["--planned"] : [])], { what: "stage" });
  // the story's own code wins when it is there (a sample film whose code was copied to change it); else the sample's
  const own = codeDir(id), hasOwn = L.code.every((f) => fs.existsSync(path.join(own, f)));
  if (!P.sample && !hasOwn) die(`no_code: write this story's own code for «${L.name}» in ${path.relative(proj, own)} (${L.code.join(", ")}), by ${path.relative(proj, path.join(L.dir, L.guide || "README.md"))}`, "no_code", { look: id, files: L.code, folder: path.relative(proj, own) });
  const makeArgs = ["--dir", dir, ...(board ? ["--board", board.join(",")] : [])];
  if (L.codeArg) makeArgs.push(...(hasOwn ? ["--code", own] : ["--sample"]));
  const m = node(path.join(L.dir, L.make), makeArgs, { what: "make", code: "film_code" });
  // a look whose make copies its sample code: the story's own files go over it
  if (!L.codeArg && hasOwn) for (const f of fs.readdirSync(own)) fs.copyFileSync(path.join(own, f), path.join(dir, "assets", "look", f));
  if (L.cues) node(path.join(L.dir, L.cues), ["--dir", dir], { what: "cues", code: "film_code" });
  return { L, dir, make: m };
}

// ---------- rendering ----------
function freeGB(p) { try { const s = fs.statfsSync(p); return s.bavail * s.bsize / 1e9; } catch { return null; } }
// gpu (the WebGL looks): --browser-gpu, the graphics card forced. HyperFrames' own default probes for one on its first
// launch and falls back to software (SwiftShader) when the probe finds none, which draws a 3D film many times slower; a
// PC where the forced card cannot draw gets one more try on HyperFrames' own choice
function render(dir, out, sec, gpu) {
  const t = Date.now();
  rmrf(path.join(dir, out));
  if (sec) {
    // one worker streams its frames into the encoder: about 2 MB a second of film, plus room for the encoder
    const free = freeGB(work), need = (2 * sec + 600) / 1000;
    if (free != null && free < need) die(`disk_full: ${free.toFixed(1)} GB free, the film needs about ${need.toFixed(1)} GB`, "disk_full", { free_gb: +free.toFixed(1), need_gb: +need.toFixed(1) });
  }
  const tmp = path.join(work, "tmp"); fs.mkdirSync(tmp, { recursive: true });
  const go = (g) => run("npx", ["--yes", HF, "render", "--workers", "1", ...(g ? ["--browser-gpu"] : []), "--output", out], { cwd: dir, shell: win, soft: true, env: { TMP: tmp, TEMP: tmp, TMPDIR: tmp } });
  let r = go(gpu);
  if (gpu && (r.status !== 0 || !fs.existsSync(path.join(dir, out)))) { rmrf(path.join(dir, out)); r = go(false); }
  rmrf(tmp);
  if (r.status !== 0 || !fs.existsSync(path.join(dir, out))) die("render_failed: HyperFrames could not draw the film", "render_failed", { detail: (r.stderr || r.stdout || "").slice(-900) });
  return (Date.now() - t) / 1000;
}
// HyperFrames 0.8.225 can capture a page a few pixels low: a strip of the page's sentinel colour (#ff00fe) on top
function topBand(file, times, W, H) {
  let k = 99;
  for (const t of times) {
    const g = spawnSync("ffmpeg", ["-v", "error", "-ss", Number(t).toFixed(2), "-i", file, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 28 });
    const b = g.stdout; if (!b || b.length < W * H * 3) return 0;
    let n = 0;
    for (let y = 0; y < 40; y++) { let mag = 0; for (let x = 0; x < W; x += 4) { const o = (y * W + x) * 3; if (b[o] > 200 && b[o + 1] < 60 && b[o + 2] > 200) mag++; } if (mag > W / 4 * 0.9) n = y + 1; else break; }
    k = Math.min(k, n);
  }
  return k === 99 ? 0 : k;
}
const unband = (k, W, H) => (k > 0 ? `crop=${W}:${H - k}:0:${k},scale=${W}:${H}:flags=lanczos,setsar=1` : "null");
function frameOut(file, i, outPng, W, H, k) { run("ffmpeg", ["-v", "error", "-y", "-i", file, "-vf", `select=eq(n\\,${i}),${unband(k, W, H)}`, "-vsync", "0", "-frames:v", "1", outPng], { what: "frame" }); }
// a still made in HTML (a cover, the labels of the 16:9 film): one frame rendered by HyperFrames
function htmlStill(html, W, H, outPng, files) {
  const dir = path.join(work, "still-" + process.pid + "-" + Date.now()); fs.mkdirSync(dir, { recursive: true });
  for (const [name, src] of Object.entries(files || {})) { fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true }); fs.copyFileSync(src, path.join(dir, name)); }
  fs.writeFileSync(path.join(dir, "index.html"), html);
  fs.writeFileSync(path.join(dir, "hyperframes.json"), JSON.stringify({ entry: "index.html" }));
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name: "khaam-styles-still", private: true, type: "module" }));
  fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify({ id: "khaam-styles-still", name: "khaam-styles-still" }));
  render(dir, "still.mp4");
  frameOut(path.join(dir, "still.mp4"), 0, outPng, W, H, topBand(path.join(dir, "still.mp4"), [0], W, H));
  rmrf(dir);
}
const pageHead = (W, H, extra) => `<!doctype html><html lang="ar"><head><meta charset="UTF-8"><meta name="viewport" content="width=${W}, height=${H}">
<style>@font-face{font-family:"Lalezar";src:url("Lalezar-Regular.ttf") format("truetype")}@font-face{font-family:"Baloo Bhaijaan 2";src:url("BalooBhaijaan2.ttf") format("truetype");font-weight:400 800}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden;background:#ff00fe}${extra || ""}</style></head>`;
const pageReady = `<script>(function(){const imgs=[...document.images].map(i=>i.decode?i.decode().catch(()=>0):0);const f=document.fonts?Promise.all([document.fonts.load('80px "Lalezar"',"ابت"),document.fonts.load('800 40px "Baloo Bhaijaan 2"',"ابت")]).then(()=>document.fonts.ready):Promise.resolve();
const ready=Promise.all([f,...imgs]).then(()=>{if(window.draw)window.draw();return true});window.__hf=window.__hf||{};window.__hf.buildReady=window.__hf.buildReady||{};window.__hf.buildReady.still=ready;
window.addEventListener("hf-seek",(e)=>{if(e.detail.waitUntil)e.detail.waitUntil(ready)});ready.then(()=>{document.title="ready"})})();</script>`;
const FONTS = { "Lalezar-Regular.ttf": path.join(SKILL, "kit", "shared", "fonts", "Lalezar-Regular.ttf"), "BalooBhaijaan2.ttf": path.join(SKILL, "kit", "shared", "fonts", "BalooBhaijaan2.ttf") };

// ---------- the moments ----------
const normW = (s) => String(s || "").replace(HARAKAT, "").replace(/[^\p{L}\p{N}]/gu, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
function storyOf(id) { return JSON.parse(fs.readFileSync(path.join(lookDir(id), "assets", "story", "story.json"), "utf8")); }
// a line's still: the plan's "board" (0-1 of the line's span, or a word), else just after its key word lands
function boardTimes(S) {
  return S.lines.map((L, k) => {
    const p = P.lines[k] || {}, [a, b] = L.slot, ws = S.words.filter((w) => w.line === L.n);
    let t = null;
    if (typeof p.board === "number") t = a + (b - a) * Math.max(0, Math.min(1, p.board));
    else {
      const key = typeof p.board === "string" ? p.board : [].concat(p.key ?? p.keys ?? [])[0];
      const w = key ? ws.find((x) => normW(x.raw).startsWith(normW(key))) : null;
      t = w ? w.t1 + 0.35 : a + (b - a) * 0.6;
    }
    return r3(Math.max(a + 0.05, Math.min(b - 0.08, t)));
  });
}

// ElevenLabs credits for P's lines, estimated the same way every time (measured on the sample, 2026-12-02): the take
// about half a credit a character of the voice's text (tts.txt, else the plan's lines with their harakat words), the
// design of three voices about one credit a preview character (preview.txt, else the first lines up to 150-300
// characters; not in `narrator` once a narrator is saved), music about 15 a second for the film plus 2 s; rounded up to ten
function credits(sec) {
  const up10 = (v) => Math.ceil(v / 10) * 10, read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").trim() : null);
  const own = !!(P.narrator && P.narrator.kind === "own"), saved = fs.existsSync(path.join(WORK, "voice.json"));
  let tts = read(path.join(work, "tts.txt"));
  if (tts == null) {
    tts = P.lines.map((l) => String(l.say || "").trim()).join("\n");
    for (const h of [].concat((P.voice && P.voice.harakat) || [])) { const plain = String(h).replace(HARAKAT, ""); if (plain && plain !== h) tts = tts.split(plain).join(h); }
  }
  let pv = read(path.join(work, "preview.txt"));
  if (pv == null) { pv = ""; for (const l of P.lines) { if (pv.length >= 150) break; pv = (pv ? pv + " " : "") + String(l.say || "").trim(); } pv = pv.slice(0, 300); }
  const design = own ? 0 : pv.length, take = own ? 0 : Math.ceil(tts.length / 2);   // design: also what «تصميم جديد» costs
  return { narrator: up10((saved ? 0 : design) + take), design, take, music: P.music === false || typeof P.music === "string" ? 0 : up10(15 * (sec + 2)), narrator_saved: saved, own_voice: own };
}

// ---------- the commands ----------
if (cmd === "time") {
  const planned = !measured(), tmp = path.join(work, "time-check");
  node(path.join(SKILL, "kit", "shared", "stage.mjs"), ["--project", proj, "--film", film, "--look", "flat", "--dir", tmp, ...(planned ? ["--planned"] : [])], { what: "stage" });
  const S = JSON.parse(fs.readFileSync(path.join(tmp, "assets", "story", "story.json"), "utf8")); rmrf(tmp);
  const words = S.words.length, span = S.words[words - 1].t1 - S.words[0].t0;
  say({ ok: true, seconds: S.film_s, planned, words, wps: +(words / span).toFixed(2), lines: S.lines.map((L) => ({ n: L.n, start: L.start, end: L.end })), credits: credits(S.film_s) });
}

else if (cmd === "board" || cmd === "stills") {
  const T0 = Date.now(), planned = !measured(), looks = cmd === "stills" ? [wantLooks()[0]] : wantLooks();
  const rows = [];
  for (const id of looks) {
    // the times come from the staged story; stage first (make with no board), then make again with the board
    const pre = prepare(id, { planned });
    const S = storyOf(id), times = cmd === "stills" ? String(opt("times", "")).split(/[,،\s]+/).filter(Boolean).map(Number).filter((v) => Number.isFinite(v) && v >= 0 && v <= S.film_s) : boardTimes(S);
    if (!times.length) die("give --times inside the film (seconds)", "times");
    prepare(id, { planned, board: times });
    const sec = render(pre.dir, "board.mp4", 0, pre.L.webgl);
    const k = topBand(path.join(pre.dir, "board.mp4"), [0], 1080, 1920);
    const outDir = cmd === "stills" ? path.join(planDir, "صور") : path.join(work, "board", id);
    fs.mkdirSync(outDir, { recursive: true });
    const files = times.map((t, i) => { const f = path.join(outDir, cmd === "stills" ? `${pre.L.short} ${DIG(t.toFixed(1))}.png` : `${i + 1}.png`); frameOut(path.join(pre.dir, "board.mp4"), i, f, 1080, 1920, k); return f; });
    // the look goes back to its film page (the board page lasts a few frames)
    prepare(id, { planned });
    rows.push({ id, name: pre.L.name, files, times, render_s: Math.round(sec) });
  }
  if (cmd === "stills") { say({ ok: true, step: "stills", look: rows[0].id, files: rows[0].files.map((f) => path.relative(proj, f)), planned }); process.exit(0); }
  // the sheet keeps a row for every look of the plan already drawn: a look added later never wipes the others' rows
  for (const id of ORDER) {
    if (rows.some((r) => r.id === id) || !(Array.isArray(P.looks) && P.looks.includes(id))) continue;
    const files = P.lines.map((_, i) => path.join(work, "board", id, `${i + 1}.png`));
    if (files.every((f) => fs.existsSync(f))) rows.push({ id, name: lookInfo(id).name, files, times: null, render_s: 0, kept: true });
  }
  rows.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  // the sheet: a row per look, line 1 on the right (read right to left), 300x533 a still
  const n = Math.max(...rows.map((r) => r.files.length)), w = 300, h = 533, g = 12, sheet = path.join(planDir, "اللوحة.jpg");
  const inputs = [], parts = [], lay = [];
  rows.forEach((r, ri) => r.files.forEach((f, i) => { inputs.push("-i", f); lay.push(`${g + (n - 1 - i) * (w + g)}_${g + ri * (h + g)}`); }));
  const N = lay.length;
  for (let i = 0; i < N; i++) parts.push(`[${i}]scale=${w}:${h}[s${i}]`);
  const fc = parts.join(";") + ";" + Array.from({ length: N }, (_, i) => `[s${i}]`).join("") + `xstack=inputs=${N}:layout=${lay.join("|")}:fill=0x1F1A17,pad=${g + n * (w + g)}:${g + rows.length * (h + g)}:0:0:color=0x1F1A17[o]`;
  run("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", fc, "-map", "[o]", "-q:v", "3", sheet], { what: "sheet" });
  say({ ok: true, step: "board", planned, sheet: path.relative(proj, sheet), looks: rows.map((r) => ({ look: r.id, name: r.name, stills: r.files.length, times: r.times, render_s: r.render_s, ...(r.kept ? { kept: true } : {}) })), minutes: +((Date.now() - T0) / 60000).toFixed(1) });
}

else if (cmd === "film") {
  if (!measured()) die("no_voice: make the voice first (voice.mjs say, tighten, then beats.mjs; or listen.mjs for your own recording)", "no_voice");
  const T0 = Date.now(), looks = wantLooks(), out = path.join(proj, "جاهز", film); fs.mkdirSync(out, { recursive: true });
  // the texts first (they do not depend on the films): the title, the description, the question to pin
  const sentences = (s) => String(s || "").split(/(?<=[.!؟?])\s+/).map((x) => x.trim()).filter(Boolean);
  const lastQ = sentences((P.lines[P.lines.length - 1] || {}).say).filter((x) => /[؟?]$/.test(x)).pop() || "";
  const pinned = String(P.pinned || P.question || lastQ).trim();
  fs.writeFileSync(path.join(out, "العنوان.txt"), title + "\n");
  fs.writeFileSync(path.join(out, "الوصف.txt"), [].concat(P.description || [title, "", pinned]).join("\n").trim() + "\n");
  fs.writeFileSync(path.join(out, "سؤال التعليقات.txt"), pinned + "\n");
  const done = [];
  for (const id of looks) {
    const t1 = Date.now(), { L, dir } = prepare(id, { planned: false });
    const S = storyOf(id);
    if (!fs.existsSync(path.join(dir, "cues.json"))) die(`no_cues: «${L.name}» wrote no cues.json`, "film_code");
    const rsec = render(dir, "video.mp4", S.film_s, L.webgl);
    // a capture that slipped a few pixels: crop the strip and scale back, before the sound goes on
    const k = topBand(path.join(dir, "video.mp4"), [Math.min(1, S.film_s * 0.2), S.film_s * 0.5, S.film_s * 0.8], 1080, 1920);
    if (k > 0) { run("ffmpeg", ["-v", "error", "-y", "-i", "video.mp4", "-vf", unband(k, 1080, 1920), "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-r", "30", "video-fixed.mp4"], { cwd: dir, what: "re-encode" }); fs.renameSync(path.join(dir, "video-fixed.mp4"), path.join(dir, "video.mp4")); }
    const del = path.join(work, "delivery", id); rmrf(del);
    // the plan's "fxDb" / "musicDb": the effects and the music in dB from where they sit (−4 = 4 dB lower)
    const lv = ["--fx-db", String(-5 + (+P.fxDb || 0)), "--music-db", String(+P.musicDb || 0)];
    const fin = node(path.join(SKILL, "scripts", "finish.mjs"), ["--dir", dir, "--out", del, ...lv], { what: "finish", soft: true });
    if (!fs.existsSync(path.join(del, "film.mp4"))) die("finish_failed: the sound and the mix did not finish", "finish_failed", { detail: JSON.stringify(fin).slice(0, 600) });
    const rep = JSON.parse(fs.readFileSync(path.join(del, "report.json"), "utf8"));
    const mp4 = path.join(out, `${film} - ${L.short}.mp4`); rmrf(mp4);
    try { fs.renameSync(path.join(del, "film.mp4"), mp4); } catch { fs.copyFileSync(path.join(del, "film.mp4"), mp4); }   // one copy on the disk
    const chk = path.join(out, "فحص", L.short); fs.mkdirSync(chk, { recursive: true });
    fs.copyFileSync(path.join(del, "sheet-1fps.jpg"), path.join(chk, "ورقة كل ثانية.jpg"));
    fs.copyFileSync(path.join(del, "report.json"), path.join(chk, "تقرير.json"));
    // the cover: the film's own frame at the plan's cover line (3 by default) with two or three huge words
    let cover = null;
    try { cover = makeCover(id, L, del, path.join(out, `الغلاف - ${L.short}.jpg`), S); } catch (e) { cover = null; }
    done.push({ look: id, name: L.name, file: path.relative(proj, mp4), cover: cover ? path.relative(proj, cover) : null, seconds: rep.seconds, lufs: rep.lufs, cues: rep.cues, onsets_in_words: rep.onsets_in_words, longest_without_cue_s: rep.longest_without_cue_s, ok: rep.ok, fails: rep.fails, render_s: Math.round(rsec), minutes: +((Date.now() - t1) / 60000).toFixed(1) });
    say({ ok: true, step: "film", ...done[done.length - 1] });
  }
  say({ ok: done.every((d) => d.ok), step: "delivered", folder: path.relative(proj, out), films: done, minutes: +((Date.now() - T0) / 60000).toFixed(1) });
}

else if (cmd === "side") {
  // the three films side by side on one 16:9 frame, on the same second: the comparison the user posts («أي ستايل فاز؟»)
  const out = path.join(proj, "جاهز", film), have = ORDER.map((id) => ({ id, L: lookInfo(id) })).map((x) => ({ ...x, f: path.join(out, `${film} - ${x.L.short}.mp4`) })).filter((x) => fs.existsSync(x.f));
  if (have.length < 2) die("side_needs_two: build at least two looks first (build.mjs film … --looks flat,paper3d,world3d)", "side_needs_two");
  const n = have.length, W = 1920, H = 1080, fh = 960, fw = Math.round(fh * 9 / 16 / 2) * 2, gap = Math.round((W - n * fw) / (n + 1)), top = 26;
  const xs = have.map((_, i) => W - gap - fw - i * (fw + gap));   // the first look on the right
  const labels = have.map((x, i) => `<div class="lb" style="left:${xs[i]}px;width:${fw}px;top:${top + fh + 14}px">${x.L.name}</div>`).join("");
  const bgPng = path.join(work, "side-bg.png");
  htmlStill(pageHead(W, H, `.bg{position:absolute;inset:0;background:#1F1A17}.lb{position:absolute;text-align:center;font:400 52px "Lalezar";color:#FFF8EC;direction:rtl}.fr{position:absolute;border-radius:18px;background:#2B2521}`) +
    `<body><div id="root" data-composition-id="main" data-start="0" data-duration="0.0334" data-width="${W}" data-height="${H}" data-no-timeline><div class="bg"></div>${have.map((_, i) => `<div class="fr" style="left:${xs[i] - 6}px;top:${top - 6}px;width:${fw + 12}px;height:${fh + 12}px"></div>`).join("")}${labels}</div>${pageReady}</body></html>`, W, H, bgPng, FONTS);
  // the sound: the story's one voice and its music (the same in every film), no look's effects over another's
  const st = path.join(lookDir(have[0].id), ".finish"), vo = path.join(st, "stem-voice.wav"), mu = path.join(st, "stem-music.wav");
  const audioIn = fs.existsSync(vo) ? ["-i", vo, ...(fs.existsSync(mu) ? ["-i", mu] : [])] : ["-i", have[0].f];
  const ai = n + 1, aGraph = fs.existsSync(vo) ? (fs.existsSync(mu) ? `[${ai}:a][${ai + 1}:a]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]` : `[${ai}:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]`) : `[${ai}:a]anull[a]`;
  const vGraph = `[0:v]format=yuv420p[b0];` + have.map((_, i) => `[${i + 1}:v]scale=${fw}:${fh}:flags=lanczos,setsar=1[f${i}]`).join(";") + ";" + have.map((_, i) => `[${i === 0 ? "b0" : "b" + i}][f${i}]overlay=${xs[i]}:${top}:shortest=1[b${i + 1}]`).join(";");
  const file = path.join(out, `${film} - الثلاثة جنب بعض.mp4`);
  run("ffmpeg", ["-v", "error", "-y", "-loop", "1", "-framerate", "30", "-i", bgPng, ...have.flatMap((x) => ["-i", x.f]), ...audioIn, "-filter_complex", vGraph + ";" + aGraph, "-map", `[b${n}]`, "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", file], { what: "side", timeout: 3600000 });
  say({ ok: true, step: "side", file: path.relative(proj, file), looks: have.map((x) => x.id), size: `${W}x${H}` });
}

else if (cmd === "cover") {
  // the covers again (after a change to the plan's "cover"), for every look already delivered
  const out = path.join(proj, "جاهز", film), made = [], ids = opt("looks") || opt("look") ? wantLooks() : ORDER;
  for (const id of ids) {
    const L = lookInfo(id), del = path.join(work, "delivery", id);
    if (!fs.existsSync(path.join(del, "report.json")) || !fs.existsSync(path.join(lookDir(id), "assets", "story", "story.json"))) continue;
    made.push(path.relative(proj, makeCover(id, L, del, path.join(out, `الغلاف - ${L.short}.jpg`), storyOf(id))));
  }
  if (!made.length) die("no_film: build the film first (build.mjs film)", "no_film");
  say({ ok: true, step: "cover", covers: made });
}

// ---------- the cover ----------
// the cover's picture: the look's own frame at the cover line's moment, drawn again with no caption on it
function coverStill(id, S, ln) {
  const cv = P.cover || {}, [a, b] = S.lines[ln - 1].slot;
  const t = typeof cv.at === "number" ? r3(a + (b - a) * Math.max(0, Math.min(1, cv.at))) : boardTimes(S)[ln - 1];
  const png = path.join(work, `cover-bg-${id}.png`);
  SOFT++;
  try {
    const { L, dir } = prepare(id, { planned: false, board: [t] });
    fs.appendFileSync(path.join(dir, "assets", "board.js"), "window.NOCAP = true;\n");
    render(dir, "cover.mp4", 0, L.webgl);
    frameOut(path.join(dir, "cover.mp4"), 0, png, 1080, 1920, topBand(path.join(dir, "cover.mp4"), [0], 1080, 1920));
    rmrf(path.join(dir, "cover.mp4"));
  } catch { rmrf(png); } finally { SOFT--; }
  prepare(id, { planned: false });   // the look's folder goes back to its film page
  return fs.existsSync(png) ? png : null;
}
function makeCover(id, L, del, outJpg, S) {
  const cv = P.cover || {}, ln = Math.max(1, Math.min(P.lines.length, +(cv.line || 3)));
  let src = S ? coverStill(id, S, ln) : null;
  // else a frame of the film itself (it carries the caption of its moment)
  const thumbs = fs.existsSync(path.join(del, "thumb-src")) ? fs.readdirSync(path.join(del, "thumb-src")).filter((f) => f.startsWith(`line${ln}-`)).sort() : [];
  if (!src && thumbs.length) src = path.join(del, "thumb-src", thumbs[Math.floor(thumbs.length / 2)]);
  if (!src) { const fr = fs.readdirSync(path.join(del, "frames")).sort(); src = path.join(del, "frames", fr[Math.min(fr.length - 1, 2)]); }
  const strip = (s) => String(s).replace(HARAKAT, "").replace(/[،؛.,:!…"«»]/g, "").trim();
  const tw = strip(title).replace(/[؟?]/g, "").split(/\s+/).filter(Boolean);
  const words = (cv.words && cv.words.length ? cv.words : [tw.slice(0, 2).join(" "), tw.slice(2, 4).join(" ") + (/[؟?]$/.test(title) ? "؟" : "")]).map((w) => strip(w)).filter(Boolean).slice(0, 3);
  const html = pageHead(1080, 1920, `#root{position:absolute;inset:0}img{position:absolute;inset:0;width:1080px;height:1920px}canvas{position:absolute;inset:0}`) +
    `<body><div id="root" data-composition-id="main" data-start="0" data-duration="0.0334" data-width="1080" data-height="1920" data-no-timeline><img src="bg.png"><canvas id="c" width="1080" height="1920"></canvas></div>
<script>window.draw=function(){const c=document.getElementById("c").getContext("2d"),W=${JSON.stringify(words)},y0=${(cv.y != null ? +cv.y : 0.13) * 1920};
c.direction="rtl";c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";
W.forEach((t,i)=>{let s=${cv.size ? +cv.size : 190};c.font=s+'px "Lalezar"';while(c.measureText(t).width>980&&s>60){s-=6;c.font=s+'px "Lalezar"';}
const y=y0+i*s*1.08+s/2;c.lineWidth=s*0.2;c.strokeStyle="#1F1A17";c.strokeText(t,540,y);c.fillStyle=i===W.length-1&&W.length>1?"#FFD166":"#FFFFFF";c.fillText(t,540,y);});};</script>${pageReady}</body></html>`;
  const png = path.join(work, `cover-${id}.png`);
  htmlStill(html, 1080, 1920, png, { "bg.png": src, ...FONTS });
  run("ffmpeg", ["-v", "error", "-y", "-i", png, "-q:v", "2", outJpg], { what: "cover" });
  return outJpg;
}
/* English footer: the build of «ستايلات خام»: lists the looks, gives the film's length on the planned or measured clock,
 * renders a board (one still per line in each chosen look, one sheet read right to left) before or after the voice,
 * full-size stills, the films (stage, make, the story's own code over the look, render on one worker under a disk
 * check, the capture-strip fix, finish.mjs for the sounds and the mix, delivery to جاهز with a cover per look, the
 * title, the description and the pinned question), and the 16:9 film of the looks side by side on the same second. */
