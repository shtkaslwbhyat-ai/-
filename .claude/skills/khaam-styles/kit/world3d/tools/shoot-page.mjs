// «ستايلات خام» · world3d · shoot-page: open a film page once in HyperFrames' headless Chrome (on the GPU) and save
// moments from it. The page must expose window.__shoot(t, ov) -> {ms, url} and set window.__ready (look 3's index.html).
//   node shoot-page.mjs --page <index.html> --out <dir> [--times 0,1.5,12] [--seq name:t0:t1:fps] [--q best] [--fmt jpg|png]
//                       [--nocap] [--nolabel] [--probe]
// Prints the build time and the GPU time of every frame as JSON lines. --probe first walks the whole film with
// tools/camprobe.js (a camera through a surface, touching one, or facing a wall that fills the frame) and prints it.
// A heavy job: one at a time on the machine, never beside a render.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const flag = (k) => args.includes("--" + k);
const page = path.resolve(opt("page", "index.html")), out = path.resolve(opt("out", "_shots"));
const q = opt("q", "best"), fmt = opt("fmt", "jpg");
const times = (opt("times", "") || "").split(",").filter(Boolean).map(Number);
const seq = opt("seq", "");
fs.mkdirSync(out, { recursive: true });
function findPuppeteer() {
  const base = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "npm-cache", "_npx");
  for (const d of fs.existsSync(base) ? fs.readdirSync(base) : []) { const p = path.join(base, d, "node_modules", "puppeteer-core"); if (fs.existsSync(path.join(p, "package.json"))) return p; }
  throw new Error("puppeteer-core not found (run `npx hyperframes doctor` once)");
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
  defaultViewport: { width: 1080, height: 1920, deviceScaleFactor: 1 }, protocolTimeout: 900000,
});
try {
  const pg = await browser.newPage();
  const logs = [];
  pg.on("console", (m) => { const t = m.type(); if (t === "error" || t === "warn" || t === "warning" || t === "log") logs.push(t + ": " + m.text()); }); // puppeteer names console.warn "warn" (older ones "warning")
  pg.on("pageerror", (e) => logs.push("pageerror: " + e.message));
  const T0 = Date.now();
  await pg.goto(pathToFileURL(page).href + "?q=" + q, { waitUntil: "load", timeout: 300000 });
  await pg.waitForFunction("window.__ready === true || !!window.__err", { timeout: 300000, polling: 200 });
  const err = await pg.evaluate(() => window.__err || null);
  const warn = await pg.evaluate(() => (window.Film3 && window.Film3.warn ? window.Film3.warn() : []));
  say({ step: "ready", loadMs: Date.now() - T0, err, warn, logs: logs.slice(0, 12) });
  if (err) process.exit(2);
  if (flag("probe")) {
    const src = fs.readFileSync(new URL("./camprobe.js", import.meta.url), "utf8").replace(/\/\/ English footer:[\s\S]*$/, "");
    const rep = await pg.evaluate(`(${src.trim()})(${JSON.stringify({})})`);
    say({ step: "probe", tris: rep.tris, cells: rep.cells, ms: rep.ms, flags: rep.flags.length });
    for (const f of rep.flags) say({ step: "flag", ...f });
    say({ step: "nearest", byLine: rep.near });
  }
  const ov = { noCap: flag("nocap"), noLabel: flag("nolabel"), png: fmt === "png" };
  const save = (name, url) => { const file = path.join(out, name + (fmt === "png" ? ".png" : ".jpg")); fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64")); return file; };
  await pg.evaluate((o) => window.__shoot(0, o), ov); // warm-up
  for (const t of times) {
    const T1 = Date.now(); const r = await pg.evaluate((tt, o) => window.__shoot(tt, o), t, ov);
    const file = save("t" + t.toFixed(3).padStart(7, "0"), r.url);
    say({ step: "still", t, gpuMs: r.ms, wallMs: Date.now() - T1, file: path.basename(file) });
  }
  if (seq) {
    const [name, a, b, fps] = seq.split(":"); const f = parseFloat(fps || "30"), n = Math.round((parseFloat(b) - parseFloat(a)) * f);
    const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
    let gsum = 0, wsum = 0;
    for (let i = 0; i < n; i++) {
      const t = parseFloat(a) + i / f, T1 = Date.now();
      const r = await pg.evaluate((tt, o) => window.__shoot(tt, o), t, ov);
      fs.writeFileSync(path.join(dir, String(i).padStart(5, "0") + (fmt === "png" ? ".png" : ".jpg")), Buffer.from(r.url.split(",")[1], "base64"));
      gsum += r.ms; wsum += Date.now() - T1;
    }
    say({ step: "sequence", name, frames: n, avgGpuMs: Math.round(gsum / n), avgWallMs: Math.round(wsum / n), dir });
  }
  const tail = logs.filter((l) => !l.startsWith("log:"));
  if (tail.length) say({ step: "console", logs: tail.slice(0, 30) });
} finally { await browser.close(); }
// English footer: the world3d tool that shoots moments of a film page (look 3's index.html) in HyperFrames' headless
// Chrome on the GPU: stills at given times or a sequence, with the shown caption card painted, and their render times.
