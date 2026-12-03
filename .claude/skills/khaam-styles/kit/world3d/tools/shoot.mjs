// «ستايلات خام» · world3d · shoot: open the lab page once in HyperFrames' headless Chrome (on the GPU) and save views.
//   node shoot.mjs --out <dir> --views a,b,c [--q best|good|draft] [--t 0] [--seq name:t0:t1:fps] [--fmt png|jpg]
//                  [--page <lab.html>]
// Prints the GPU, the build time, and the render time of every frame (scene + post, read back), as JSON lines.
// A heavy job: one at a time on the machine, never beside a render.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const out = path.resolve(opt("out", path.join(here, "..", "_shots")));
const page = path.resolve(opt("page", path.join(here, "..", "lab.html")));
const q = opt("q", "best"), fmt = opt("fmt", "png"), t0 = parseFloat(opt("t", "0"));
const views = (opt("views", "") || "").split(",").filter(Boolean);
const seq = opt("seq", "");
fs.mkdirSync(out, { recursive: true });

function findPuppeteer() {
  const base = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "npm-cache", "_npx");
  const cands = [];
  for (const d of fs.existsSync(base) ? fs.readdirSync(base) : []) { const p = path.join(base, d, "node_modules", "puppeteer-core"); if (fs.existsSync(path.join(p, "package.json"))) cands.push(p); }
  if (!cands.length) throw new Error("puppeteer-core not found (run `npx hyperframes doctor` once)");
  return cands[0];
}
function findChrome() {
  const base = path.join(os.homedir(), ".cache", "hyperframes", "chrome", "chrome-headless-shell");
  if (fs.existsSync(base)) for (const v of fs.readdirSync(base).sort().reverse()) { const exe = path.join(base, v, "chrome-headless-shell-win64", "chrome-headless-shell.exe"); if (fs.existsSync(exe)) return exe; }
  throw new Error("chrome-headless-shell not found (run `npx hyperframes browser ensure`)");
}
const require = createRequire(path.join(findPuppeteer(), "package.json"));
const puppeteer = require(findPuppeteer());
const say = (o) => console.log(JSON.stringify(o));

const browser = await puppeteer.launch({
  executablePath: findChrome(), headless: true,
  args: ["--use-gl=angle", "--use-angle=d3d11", "--enable-gpu-rasterization", "--ignore-gpu-blocklist", "--allow-file-access-from-files", "--window-size=1080,1920", "--force-device-scale-factor=1"],
  defaultViewport: { width: 1080, height: 1920, deviceScaleFactor: 1 }, protocolTimeout: 600000,
});
try {
  const pg = await browser.newPage();
  const logs = [];
  pg.on("console", (m) => { const t = m.type(); if (t === "error" || t === "warn" || t === "warning") logs.push(t + ": " + m.text()); }); // puppeteer names console.warn "warn" (older ones "warning")
  pg.on("pageerror", (e) => logs.push("pageerror: " + e.message));
  const T0 = Date.now();
  await pg.goto(pathToFileURL(page).href + "?q=" + q, { waitUntil: "load", timeout: 300000 });
  await pg.waitForFunction("window.__w3dReady === true", { timeout: 300000, polling: 200 });
  const info = await pg.evaluate(() => Object.assign({}, window.__w3dInfo || {}, { errors: window.__w3dErrors || [] }));
  say({ step: "ready", loadMs: Date.now() - T0, info, logs: logs.slice(0, 20) });
  if (info.errors && info.errors.length) { say({ step: "page-errors", errors: info.errors }); process.exitCode = 2; }
  const save = (name, url) => { const b64 = url.split(",")[1]; const file = path.join(out, name + (fmt === "jpg" ? ".jpg" : ".png")); fs.writeFileSync(file, Buffer.from(b64, "base64")); return file; };
  // a warm-up frame (shader compiles, environment) that is not timed
  if (views.length || seq) await pg.evaluate((v, t) => window.__w3dShoot(v, t, "none"), views[0] || seq.split(":")[0], t0);
  for (const v of views) {
    const [name, tt] = v.split("@");
    const r = await pg.evaluate((n, t, f) => window.__w3dShoot(n, t, f), name, tt ? parseFloat(tt) : t0, fmt);
    const file = save(name.replace(/[^\w.-]+/g, "_") + (tt ? "_" + tt : ""), r.url);
    say({ step: "still", view: name, t: tt ? parseFloat(tt) : t0, renderMs: r.ms, file });
  }
  if (seq) {
    const [name, a, b, fps] = seq.split(":"); const f = parseFloat(fps || "30"), n = Math.round((parseFloat(b) - parseFloat(a)) * f);
    const dir = path.join(out, name + "_frames"); fs.mkdirSync(dir, { recursive: true });
    const times = [];
    for (let i = 0; i < n; i++) {
      const t = parseFloat(a) + i / f, T1 = Date.now();
      const r = await pg.evaluate((nn, tt, ff) => window.__w3dShoot(nn, tt, ff), name, t, fmt === "png" ? "png" : "jpg");
      const b64 = r.url.split(",")[1]; fs.writeFileSync(path.join(dir, String(i).padStart(5, "0") + (fmt === "png" ? ".png" : ".jpg")), Buffer.from(b64, "base64"));
      times.push({ gpu: r.ms, wall: Date.now() - T1 });
    }
    const avg = (k) => Math.round(times.reduce((s, x) => s + x[k], 0) / times.length);
    say({ step: "sequence", view: name, frames: n, avgRenderMs: avg("gpu"), avgWallMsPerFrame: avg("wall"), dir });
  }
  if (logs.length) say({ step: "console", logs: logs.slice(0, 40) });
} finally {
  await browser.close();
}
// English footer: the world3d shooting tool: opens the lab page once in HyperFrames' headless Chrome on the GPU, saves
// named views or a frame sequence, and reports the render time per frame.
