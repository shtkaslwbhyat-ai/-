#!/usr/bin/env node
// «ستايلات خام» — look 2's sound cues: every picture event of the film that a sound helps, placed with the shared rule
// (kit\shared\cues.mjs: in a pause of the voice or on a word's edge, never inside a word), written to <dir>\cues.json.
//   node cues2.mjs --dir <the look's project>
// The story's own code decides the events: <dir>\assets\look\story2.js (the story's cut table, copied there by make.mjs
// or, for a new story, by the build from <project>\.styles\<title>\code\paper3d\). Its cues(ctx) lists the events with
// their reasons; a story file without cues() gets one air sound on each cut and a soft chime after the last word.
// A new voice take moves every sound with the cuts, since both read the same measured words.
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath, pathToFileURL } from "url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
// load a page script written as UMD (module.exports in Node, a window global in the page) whatever package.json says
// around it (a HyperFrames project is "type": "module", which would make require() see an empty ES module)
const require = (file) => { const m = { exports: {} }; vm.runInContext(fs.readFileSync(file, "utf8"), vm.createContext({ module: m, exports: m.exports, console }), { filename: file }); return m.exports; };
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const say = (o) => console.log(JSON.stringify(o));
const dir = path.resolve(opt("dir", process.cwd()));
const storyJson = path.join(dir, "assets", "story", "story.json");
if (!fs.existsSync(storyJson)) { say({ ok: false, error: "no assets/story/story.json in --dir (run stage.mjs first)" }); process.exit(1); }
// the caption module's word normaliser: the staged copy first (what the page uses), else the kit's
const capF = [path.join(dir, "assets", "shared", "captions.js"), path.join(HERE, "..", "shared", "captions.js")].find((f) => fs.existsSync(f));
const Cap = require(capF);
// the story's code: the project's copy (this story's), else the kit's (the sample's)
const storyF = [path.join(dir, "assets", "look", "story2.js"), path.join(HERE, "story2.js")].find((f) => fs.existsSync(f));
const API = require(storyF);
const { placeCue } = await import(pathToFileURL(path.join(HERE, "..", "shared", "cues.mjs")).href);
const STORY = JSON.parse(fs.readFileSync(storyJson, "utf8"));
const T = API.times(STORY, Cap.norm), S = Object.fromEntries(T.shots.map((s) => [s.id, s]));
// the middle of the k-th pause of the voice inside [a, b] (a sound there never touches a word)
const gapIn = (a, b, k) => { const g = (STORY.gaps || []).filter((x) => (x.s + x.e) / 2 > a && (x.s + x.e) / 2 < b); const x = g[Math.min(k || 0, g.length - 1)]; return x ? (x.s + x.e) / 2 : null; };

let C;
if (typeof API.cues === "function") C = API.cues({ T, S, STORY, gapIn });
else {
  // no cue list in the story: an air sound on each cut (whoosh and swish in turn) and a soft chime after the last word
  C = T.shots.slice(1).map((s, i) => ({ t: +s.t0.toFixed(3), family: "whoosh", sound: i % 2 ? "swish" : "whoosh", why: `the cut to shot ${s.id} moves the eye to a new place; a short air sound carries the jump` }));
  const last = STORY.words[STORY.words.length - 1];
  C.push({ t: +(last.t1 + 0.06).toFixed(3), family: "pop", sound: "chime", why: "the last word is said; a soft chime closes the film" });
}

// ---- place them all (the same rule the finish step checks). Where the voice runs on through the event (no pause in
// reach), the sound goes to the nearest pause inside the same shot while its move still runs, and the event time is
// moved with it (a camera move, a drip, a gust go on through the shot), so the picture and the sound agree
const LEAD = { hit: 0.07, pop: 0.0, tick: 0.0, whoosh: 0.15, bed: 0.0 };
const shotOf = (t) => T.shots.find((s) => t >= s.t0 - 0.002 && t < s.t1 - 0.002) || T.shots[T.shots.length - 1];
const placed = C.map((c) => {
  let p = placeCue(c.t, c.family, STORY);
  if (p.where === "none" || p.onset == null || p.move_frames) {
    const sh = shotOf(c.t), gs = (STORY.gaps || []).filter((g) => g.e - g.s > 0.04 && g.s >= sh.t0 - 0.05 && g.e <= sh.t1 + 0.05);
    gs.sort((x, y) => Math.abs((x.s + x.e) / 2 - c.t) - Math.abs((y.s + y.e) / 2 - c.t));
    if (gs.length) { const g = gs[0], t2 = +((g.s + g.e) / 2 + (LEAD[c.family] || 0)).toFixed(3); c = Object.assign({}, c, { t: t2, why: c.why + " (in the pause next to it: the voice runs on at the event)" }); p = placeCue(t2, c.family, STORY); }
  }
  return Object.assign({}, c, { onset: p.onset, move_frames: p.move_frames, where: p.where });
});
// a cue whose shot has no pause at all near it is not written (a sound there would start inside a word); reported
const unplaced = placed.filter((c) => c.where === "none" || c.onset == null);
fs.writeFileSync(path.join(dir, "cues.json"), JSON.stringify(placed.filter((c) => !unplaced.includes(c)).map(({ move_frames, where, ...c }) => c), null, 1));
const moved = placed.filter((c) => c.move_frames);
say({ ok: true, story: path.relative(dir, storyF).startsWith("..") ? storyF : path.relative(dir, storyF), cues: placed.length - unplaced.length,
  moved: moved.map((c) => [c.t, c.sound, c.move_frames]), notWritten: unplaced.map((c) => [c.t, c.sound]),
  where: placed.reduce((o, c) => ((o[c.where] = (o[c.where] || 0) + 1), o), {}) });
// English footer: the sound cues of look 2's film: the story's own events (its story2.js cues(), each with its reason) or
// one air sound per cut, placed in the voice's pauses or on a word's edge by the shared rule, written to cues.json.
