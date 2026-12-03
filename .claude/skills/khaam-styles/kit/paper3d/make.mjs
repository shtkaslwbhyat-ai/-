#!/usr/bin/env node
// «ستايلات خام» — look 2 (paper3d): turn a staged project into look 2's HyperFrames film.
//   node make.mjs --dir <the look's project> [--board "t1,t2,..."] [--quality best|good|draft]
// Needs stage.mjs to have run first (assets\story\, assets\shared\). Copies the world layer (kit\world3d, as it is
// now) and look 2's code into <dir>\assets\look\, writes <dir>\index.html with the story's length, and assets\board.js
// (a board of stills when --board is given: frame n shows the n-th time, the page then lasts n/30 s). Touches nothing
// else. The story's own code is story2.js + film2.js (look.json "story_files"): the kit's are the barjeel sample; for a
// new story the build copies <project>\.styles\<title>\code\paper3d\ over <dir>\assets\look\ after this step (README.md).
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORLD = path.join(HERE, "..", "world3d");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const out = (o) => console.log(JSON.stringify(o));
const dir = opt("dir") && path.resolve(opt("dir"));
if (!dir) { out({ ok: false, error: "give --dir" }); process.exit(1); }
const storyF = path.join(dir, "assets", "story", "story.json");
if (!fs.existsSync(storyF)) { out({ ok: false, error: "run stage.mjs first (no assets/story/story.json)" }); process.exit(1); }
const story = JSON.parse(fs.readFileSync(storyF, "utf8"));
const look = path.join(dir, "assets", "look");
fs.mkdirSync(look, { recursive: true });
const worldFiles = ["three.min.js", "LICENSE-three.txt", "w3d-core.js", "w3d-engine.js", "w3d-fareej.js", "w3d-people.js", "w3d-fx.js", "w3d-cards.js", "w3d-world.js"];
const ownFiles = ["cast.js", "figure.js", "look2-world.js", "story2.js", "film2.js"];
for (const f of worldFiles) fs.copyFileSync(path.join(WORLD, f), path.join(look, f));
for (const f of ownFiles) fs.copyFileSync(path.join(HERE, f), path.join(look, f));
const board = (opt("board") || "").split(",").map((s) => s.trim()).filter(Boolean).map(Number).filter((v) => Number.isFinite(v));
const dur = board.length ? +(board.length / 30).toFixed(4) : story.film_s;
fs.writeFileSync(path.join(dir, "assets", "board.js"), "window.BOARD = " + (board.length ? JSON.stringify(board) : "null") + ";\n");
const quality = opt("quality", "best");
const scripts = ["assets/shared/captions.js", "assets/story/story.js", "assets/board.js",
  ...worldFiles.filter((f) => f.endsWith(".js")).map((f) => "assets/look/" + f), ...ownFiles.map((f) => "assets/look/" + f)];
const html = `<!doctype html>
<html lang="ar">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
${scripts.map((s) => `    <script src="${s}"></script>`).join("\n")}
    <style>
      @font-face { font-family: "Baloo Bhaijaan 2"; src: url("assets/shared/fonts/BalooBhaijaan2.ttf") format("truetype"); font-weight: 400 800; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      /* the page colour is a sentinel: a strip of it in a frame means the capture slipped */
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: #ff00fe; }
      #root { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden; z-index: 1; background: #000; }
      #gl, #out { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }
      #out { visibility: hidden; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${dur}" data-width="1080" data-height="1920" data-no-timeline>
      <canvas id="gl" width="1080" height="1920"></canvas>
      <canvas id="out" width="1080" height="1920"></canvas>
      <div id="captions"></div>
    </div>
    <script>
      (function () {
        const fonts = document.fonts && document.fonts.load
          ? document.fonts.load('800 54px "Baloo Bhaijaan 2"', "برجيل ٤٩°").then(() => document.fonts.ready)
          : Promise.resolve();
        const q = new URLSearchParams(location.search);
        const ready = Promise.all([KhaamCaptions.mount(document.getElementById("captions"), { cards: STORY.cards }), fonts])
          .then(() => { Film2.mount(document.getElementById("gl"), document.getElementById("out"), { quality: q.get("q") || "${quality}" }); return true; });
        window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
        window.__hf.buildReady["khaam-styles-paper3d"] = ready;
        // a board of stills is a short film whose frame n shows BOARD[n]
        const timeFor = (t) => (window.BOARD && window.BOARD.length ? window.BOARD[Math.min(window.BOARD.length - 1, Math.floor(t * 30 + 1e-6))] : t);
        const draw = (t0) => { const t = timeFor(t0); Film2.renderAt(t); KhaamCaptions.at(t); window.__info = Object.assign(Film2.info(t), { t, box: KhaamCaptions.boxAt(t) }); };
        window.addEventListener("hf-seek", (e) => {
          const t = e.detail.time;
          if (e.detail.waitUntil) e.detail.waitUntil(ready.then(() => draw(t)));
          else ready.then(() => draw(t));
        });
        // tests only (tools/shoot.mjs): draw a moment ("12.4" or "s:<shot>:<u>") and return the picture with the shown
        // caption card painted where it sits (the DOM layer is not in a canvas); ov.boxes outlines figures and subjects
        window.__p3dShoot = (name, ov) => {
          const n = String(name);
          let t = parseFloat(n);
          if (n.startsWith("s:")) { const [, id, u] = n.split(":"), s = Film2.shots().find((x) => x.id === id); t = s.t0 + Math.min(1, Math.max(0, +u)) * (s.t1 - s.t0 - 1 / 30); }
          draw(t);
          const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; const x = c.getContext("2d");
          x.drawImage(document.getElementById("gl"), 0, 0);
          const o = document.getElementById("out"); if (o.style.visibility === "visible") x.drawImage(o, 0, 0);
          const B = window.__info.box, el = B && document.querySelector('.kc-card[data-id="' + B.id + '"]');
          if (B && el) {
            x.fillStyle = "rgba(31,26,23,0.84)"; x.beginPath(); x.roundRect(B.x, B.y, B.w, B.h, 28); x.fill();
            x.fillStyle = "#FFF8EC"; x.font = '800 ' + parseFloat(el.style.fontSize) + 'px "Khaam Captions"'; x.textAlign = "center"; x.direction = "rtl";
            const rows = [...el.querySelectorAll(".kc-line")].map((r) => r.innerText.replace(/\\s+/g, " ").trim());
            rows.forEach((r, i) => x.fillText(r, 540, B.y + (B.h / rows.length) * (i + 0.5) + parseFloat(el.style.fontSize) * 0.32));
          }
          if (ov && ov.boxes) for (const b of window.__info.boxes) { x.strokeStyle = b.kind === "fig" ? "rgba(0,255,120,0.8)" : "rgba(255,200,0,0.8)"; x.lineWidth = 3; x.strokeRect(b.b[0], b.b[1], b.b[2] - b.b[0], b.b[3] - b.b[1]); }
          x.fillStyle = "rgba(0,0,0,0.55)"; x.fillRect(0, 0, 330, 54); x.fillStyle = "#fff"; x.font = "600 34px monospace"; x.textAlign = "left"; x.direction = "ltr";
          x.fillText(window.__info.shot + "  " + t.toFixed(2) + "s", 12, 40);
          return { ms: 0, url: c.toDataURL("image/jpeg", 0.86) };   // no clock in the page (HyperFrames' lint)
        };
        ready.then(() => { draw(q.has("t") ? parseFloat(q.get("t")) : 0); window.__info.load = { shots: Film2.shots(), cards: Film2.cards(), warn: Film2.warn() }; document.title = "ready"; })
          .catch((err) => { console.log(err && (err.stack || err.message)); document.title = "error " + (err && err.message); });
      })();
    </script>
  </body>
</html>
<!-- English footer: the film page of look 2 (2D characters in a 3D world) of «ستايلات خام»: the world3d layer drawn on the GPU, look 2's lit drawn cast in it, a 2D canvas for the heat shimmer, and the shared captions on top; HyperFrames seeks it frame by frame; ?t= draws one still. -->
`;
fs.writeFileSync(path.join(dir, "index.html"), html);
out({ ok: true, dir, film_s: story.film_s, duration: dur, board: board.length, files: worldFiles.length + ownFiles.length });
// English footer: the make step of look 2: copies the world3d layer and look 2's code into the staged project, writes
// the film page (or a board of stills) for HyperFrames. Nothing outside <dir> is written.
