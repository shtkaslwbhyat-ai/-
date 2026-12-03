#!/usr/bin/env node
// «ستايلات خام» — look 3's sound cues: every picture event of the film that a sound helps, placed with the shared rule
// (kit\shared\cues.mjs: in a pause of the voice or on a word's edge, never inside a word), written to <dir>\cues.json.
//   node cues3.mjs --dir <the look's project>
// The story's own code decides the events: <dir>\assets\look\story3.js (copied there by make.mjs, or for a new story by
// the build from <project>\.styles\<title>\code\world3d\). Its cues(ctx) lists the events with their reasons; a story
// without story3.js (or without cues()) gets one air sound in a pause near each line start and a soft chime at the end.
// A new voice take moves every sound with the words, since both read the same measured words.
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath, pathToFileURL } from "url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
// load a page script written as UMD (module.exports in Node, a window global in the page) whatever package.json says
// around it (a HyperFrames project is "type": "module", which would make require() see an empty ES module)
const load = (file) => { const m = { exports: {} }; vm.runInContext(fs.readFileSync(file, "utf8"), vm.createContext({ module: m, exports: m.exports, console }), { filename: file }); return m.exports; };
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const say = (o) => console.log(JSON.stringify(o));
const dir = path.resolve(opt("dir", process.cwd()));
const storyJson = path.join(dir, "assets", "story", "story.json");
if (!fs.existsSync(storyJson)) { say({ ok: false, error: "no assets/story/story.json in --dir (run stage.mjs first)" }); process.exit(1); }
const STORY = JSON.parse(fs.readFileSync(storyJson, "utf8"));
// the caption module's word normaliser: the staged copy first (what the page uses), else the kit's
const capF = [path.join(dir, "assets", "shared", "captions.js"), path.join(HERE, "..", "shared", "captions.js")].find((f) => fs.existsSync(f));
const norm = load(capF).norm;
// the story's code: only the project's copy (assets\look\story3.js), never the kit folder's
const storyF = path.join(dir, "assets", "look", "story3.js");
const API = fs.existsSync(storyF) ? load(storyF) : {};
const { placeCue } = await import(pathToFileURL(path.join(HERE, "..", "shared", "cues.mjs")).href);

const gaps = (STORY.gaps || []).filter((g) => g.e - g.s > 0.02);
const ctx = {
  STORY,
  line: (n) => STORY.lines[n - 1],
  // the measured word nearest `near` whose text is `text` (spelling normalised like the captions)
  word: (text, near) => { const k = norm(text); let best = null; for (const w of STORY.words) if (norm(w.raw) === k && (!best || Math.abs(w.t0 - near) < Math.abs(best.t0 - near))) best = w; return best; },
  // the middle of the voice's pause nearest t, within reach seconds (else t itself)
  gapNear: (t, reach) => { let best = null; for (const g of gaps) { const m = (g.s + g.e) / 2, d = Math.abs(m - t); if (d <= (reach == null ? 0.3 : reach) && (!best || d < best.d)) best = { m, d }; } return best ? +best.m.toFixed(3) : t; },
};
let C;
if (typeof API.cues === "function") C = API.cues(ctx);
else {
  C = STORY.lines.slice(1).map((l, i) => ({ t: ctx.gapNear(l.slot[0], 0.4), family: "whoosh", sound: i % 2 ? "swish" : "whoosh", why: `line ${l.n} begins: the camera moves on to its next place` }));
  const last = STORY.words[STORY.words.length - 1];
  C.push({ t: +(last.t1 + 0.06).toFixed(3), family: "pop", sound: "chime", why: "the last word is said; a soft chime closes the film" });
}
// ---- place them all (the same rule the finish step checks). Where the voice runs on through the event (no pause in
// reach), the sound goes to the nearest pause within 0.6 s while the camera's move still runs (the camera never stops,
// so the move and its sound still meet), and the event time moves with it
const LEAD = { hit: 0.07, pop: 0.0, tick: 0.0, whoosh: 0.15, bed: 0.0 };
const placed = C.map((c0) => {
  let c = Object.assign({}, c0, { t: +(+c0.t).toFixed(3) }), p = placeCue(c.t, c.family, STORY);
  if (p.where === "none" || p.onset == null || p.move_frames) {
    const gs = gaps.filter((g) => Math.abs((g.s + g.e) / 2 - c.t) <= 0.6).sort((x, y) => Math.abs((x.s + x.e) / 2 - c.t) - Math.abs((y.s + y.e) / 2 - c.t));
    if (gs.length) { const g = gs[0], t2 = +((g.s + g.e) / 2 + (LEAD[c.family] || 0)).toFixed(3); c = Object.assign({}, c, { t: t2, why: c.why + " (in the pause next to it: the voice runs on at the event)" }); p = placeCue(t2, c.family, STORY); }
  }
  return Object.assign({}, c, { onset: p.onset, move_frames: p.move_frames, where: p.where });
});
const unplaced = placed.filter((c) => c.where === "none" || c.onset == null);
const out = placed.filter((c) => !unplaced.includes(c)).map(({ move_frames, where, ...c }) => c).sort((a, b) => a.onset - b.onset);
fs.writeFileSync(path.join(dir, "cues.json"), JSON.stringify(out, null, 1));
let longest = 0; { let prev = 0; for (const c of out) { longest = Math.max(longest, c.onset - prev); prev = c.onset; } longest = Math.max(longest, STORY.film_s - prev); }
say({ ok: true, story: fs.existsSync(storyF) ? "assets/look/story3.js" : "(none: one air sound per line)", cues: out.length,
  moved: placed.filter((c) => c.move_frames).map((c) => [c.t, c.sound, c.move_frames]), notWritten: unplaced.map((c) => [c.t, c.sound]),
  where: placed.reduce((o, c) => ((o[c.where] = (o[c.where] || 0) + 1), o), {}), longestWithoutCue: +longest.toFixed(2) });
// English footer: the sound cues of look 3's film: the story's own events (its story3.js cues(), each with its reason) or
// one air sound per line, placed in the voice's pauses or on a word's edge by the shared rule, written to cues.json.
