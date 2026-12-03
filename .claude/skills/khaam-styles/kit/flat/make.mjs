// «ستايلات خام» — look 1 «كرتون مسطح»: puts the look into a staged project folder (kit/CONTRACT.md § 2).
//   node make.mjs --dir "<look project>" [--code "<story code folder>"] [--sample] [--board "t1,t2,..."]
// Needs stage.mjs to have run first (assets\story\, assets\shared\). Copies the look's kit (core.js, people.js) into
// <dir>\assets\look\ and the story's own code (set.js: its places and parts; film.js: its clock, sounds, camera and
// cast) from --code, or the sample's (--sample: «ليش البرجيل يبرد البيت بدون كهرباء»). Writes <dir>\index.html with the
// story's length (or a board: frame n shows the n-th time of --board, the page then lasts n/30 s), assets\board.js,
// and <dir>\cues.json: the film's sounds (Look1.cues(): every picture event placed by the shared rule, kit\shared\
// cues.js), worked out in Node from the same code the page runs. Touches nothing else.
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const a = process.argv.slice(2), opt = {};
for (let i = 0; i < a.length; i++) if (a[i].startsWith("--")) { const k = a[i].slice(2); opt[k] = a[i + 1] && !a[i + 1].startsWith("--") ? a[++i] : true; }
const out = (o) => { console.log(JSON.stringify(o)); process.exit(o.ok ? 0 : 1); };
if (!opt.dir) out({ ok: false, error: "give --dir (the look's project folder)" });
const dir = path.resolve(opt.dir), storyFile = path.join(dir, "assets", "story", "story.json");
if (!fs.existsSync(storyFile)) out({ ok: false, error: "the story is not staged in this folder: run kit/shared/stage.mjs first" });
const story = JSON.parse(fs.readFileSync(storyFile, "utf8").replace(/^﻿/, ""));
const look = path.join(dir, "assets", "look");
fs.mkdirSync(look, { recursive: true });
// the kit, always; the story's own code from --code, else the sample's (only with --sample)
for (const f of ["core.js", "people.js"]) fs.copyFileSync(path.join(here, f), path.join(look, f));
const codeDir = opt.code ? path.resolve(opt.code) : opt.sample ? path.join(here, "sample") : null;
if (!codeDir) out({ ok: false, error: "no_code: write the story's set.js and film.js (kit/flat/README.md) and give --code, or --sample for the sample story" });
for (const f of ["set.js", "film.js"]) {
  const src = path.join(codeDir, f);
  if (!fs.existsSync(src)) out({ ok: false, error: `no_code: ${f} is missing in ${codeDir}` });
  fs.copyFileSync(src, path.join(look, f));
}
// the page: the film, or a board of stills
const board = String(opt.board && opt.board !== true ? opt.board : "").split(",").map((s) => s.trim()).filter(Boolean).map(Number).filter((v) => Number.isFinite(v));
const dur = board.length ? +(board.length / 30).toFixed(4) : story.film_s;
fs.writeFileSync(path.join(dir, "assets", "board.js"), "window.BOARD = " + (board.length ? JSON.stringify(board) : "null") + ";\n");
fs.writeFileSync(path.join(dir, "index.html"), fs.readFileSync(path.join(here, "index.html"), "utf8").replace(/__DURATION__/g, String(dur)));
// the sounds: run the page's own scripts in Node (no drawing) and ask the film for its cue list
let cues = null, silent = [], err = null, tmpl = false;
try {
  // a 2D context that draws nothing (numbers and strings read back as set), for a quick test of every moment
  const fake2d = () => {
    const st = { globalAlpha: 1, lineWidth: 1, fillStyle: "#000", strokeStyle: "#000", font: "10px sans-serif", textAlign: "start", textBaseline: "alphabetic", direction: "ltr", globalCompositeOperation: "source-over", lineCap: "butt", lineJoin: "miter", miterLimit: 10, shadowBlur: 0, shadowColor: "transparent", shadowOffsetX: 0, shadowOffsetY: 0, filter: "none", lineDashOffset: 0, imageSmoothingEnabled: true };
    const grad = { addColorStop() {} };
    const fns = { measureText: (s) => ({ width: String(s || "").length * 10, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 }), createLinearGradient: () => grad, createRadialGradient: () => grad, createConicGradient: () => grad, createPattern: () => grad,
      getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, (w | 0) * (h | 0) * 4)), width: w, height: h }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(4, (w | 0) * (h | 0) * 4)), width: w, height: h }),
      getLineDash: () => [], isPointInPath: () => false, getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) };
    return new Proxy(st, { get: (t, k) => (k in t ? t[k] : k in fns ? fns[k] : typeof k === "string" ? () => undefined : undefined), set: (t, k, v) => { t[k] = v; return true; } });
  };
  const canvas = () => { const c = { width: 1080, height: 1920, style: {} }; const g = fake2d(); g.canvas = c; c.getContext = () => g; return c; };
  const ctx = { console: { log() {}, warn() {}, error() {} }, performance: { now: () => 0 }, Image: function () {}, OffscreenCanvas: function (w, h) { return Object.assign(canvas(), { width: w, height: h }); } };
  ctx.window = ctx; ctx.document = { fonts: null, createElement: () => canvas(), getElementById: () => canvas() }; vm.createContext(ctx);
  for (const f of ["assets/story/story.js", "assets/shared/cues.js", "assets/look/core.js", "assets/look/people.js", "assets/look/set.js", "assets/look/film.js"])
    vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx, { filename: f, timeout: 20000 });
  const L = ctx.Look1;
  if (!L || typeof L.cues !== "function") throw new Error("film.js must define window.Look1 with cues()");
  cues = L.cues(); silent = L.silent || []; tmpl = !!(L.template || (ctx.Set1 && ctx.Set1.TEMPLATE));
  // a quick test that every moment draws without an error (a 2D context that does nothing)
  if (L.mount && L.renderAt) {
    L.mount(canvas());
    for (let t = 0; t <= story.film_s + 1e-6; t += 0.5) L.renderAt(Math.min(t, story.film_s));
  }
} catch (e) { err = String(e && (e.stack || e.message) || e).split("\n").slice(0, 3).join(" | "); }
if (err) out({ ok: false, error: "film_code: " + err });
fs.writeFileSync(path.join(dir, "cues.json"), JSON.stringify(cues, null, 1));
const ons = cues.map((c) => c.onset).filter((v) => v != null).sort((p, q) => p - q);
let longest = 0, prev = 0; for (const t of ons.concat([story.film_s])) { longest = Math.max(longest, t - prev); prev = t; }
out({ ok: true, dir, film_s: story.film_s, duration: dur, board: board.length, code: codeDir === path.join(here, "sample") ? "sample" : codeDir, ...(tmpl ? { template: true, warn: "the starting template is still in: replace its placeholders with the story's own drawing (kit/flat/README.md)" } : {}), cues: cues.length, silent: silent.length, longest_without_cue_s: +longest.toFixed(2), planned: !!story.planned });
// English footer: the make step of look 1 (flat 2D) of «ستايلات خام»: copies the kit and the story's own code into a
// staged HyperFrames project, writes the film page or a board of stills, and writes the film's sound cues by running
// the same film code in Node, with a quick draw of every half second to catch an error before any render.
