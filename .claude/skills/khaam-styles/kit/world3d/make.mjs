#!/usr/bin/env node
// «ستايلات خام» — look 3 (world3d): turn a staged project into look 3's HyperFrames film.
//   node make.mjs --dir <the look's project> [--board "t1,t2,..."] [--quality best|good|draft]
// Needs stage.mjs to have run first (assets\story\, assets\shared\). Copies the world layer and look 3's code (this
// folder, as it is now) into <dir>\assets\look\, writes <dir>\index.html with the story's length, and assets\board.js
// (a board of stills when --board is given: frame n shows the n-th time, the page then lasts n/30 s). Touches nothing
// else. The story's own code is film3.js + story3.js (look.json "story_files"): the kit's are the barjeel sample; for a
// new story the build copies <project>\.styles\<title>\code\world3d\ over <dir>\assets\look\ after this step (README.md
// § A new story).
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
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
// the world layer (in load order), then the story's own code (film3.js draws, story3.js lists its sound events)
const worldFiles = ["three.min.js", "LICENSE-three.txt", "w3d-core.js", "w3d-engine.js", "w3d-fareej.js", "w3d-people.js", "w3d-fx.js", "w3d-cards.js", "w3d-world.js"];
const ownFiles = ["film3.js", "story3.js"];
for (const f of [...worldFiles, ...ownFiles]) fs.copyFileSync(path.join(HERE, f), path.join(look, f));
const board = (opt("board") || "").split(",").map((s) => s.trim()).filter(Boolean).map(Number).filter((v) => Number.isFinite(v));
const dur = board.length ? +(board.length / 30).toFixed(4) : story.film_s;
fs.writeFileSync(path.join(dir, "assets", "board.js"), "window.BOARD = " + (board.length ? JSON.stringify(board) : "null") + ";\n");
const quality = opt("quality", "best");
const scripts = ["assets/shared/captions.js", "assets/story/story.js", "assets/board.js",
  ...worldFiles.filter((f) => f.endsWith(".js")).map((f) => "assets/look/" + f), "assets/look/film3.js"];
const html = `<!doctype html>
<html lang="ar">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
${scripts.map((s) => `    <script src="${s}"></script>`).join("\n")}
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      /* the page colour is a sentinel: a strip of it in a frame means the capture slipped */
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: #ff00fe; }
      #root { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden; z-index: 1; background: #000; }
      #gl { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${dur}" data-width="1080" data-height="1920" data-no-timeline>
      <canvas id="gl" width="1080" height="1920"></canvas>
      <div id="captions"></div>
    </div>
    <script>
      (function () {
        const q = new URLSearchParams(location.search);
        const ready = KhaamCaptions.mount(document.getElementById("captions"), { cards: STORY.cards })
          .then(() => new Promise((res, rej) => setTimeout(() => { try { Film3.mount(document.getElementById("gl"), { quality: q.get("q") || "${quality}" }); res(true); } catch (e) { rej(e); } }, 0)));
        window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
        window.__hf.buildReady["khaam-styles-world3d"] = ready;
        // a board of stills is a short film whose frame n shows BOARD[n]
        const timeFor = (t) => (window.BOARD && window.BOARD.length ? window.BOARD[Math.min(window.BOARD.length - 1, Math.floor(t * 30 + 1e-6))] : t);
        const draw = (t0) => { const t = timeFor(t0); Film3.renderAt(t); KhaamCaptions.at(t); window.__info = Object.assign(Film3.info(t), { t, box: KhaamCaptions.boxAt(t) }); };
        window.addEventListener("hf-seek", (e) => {
          const t = e.detail.time;
          if (e.detail.waitUntil) e.detail.waitUntil(ready.then(() => draw(t)));
          else ready.then(() => draw(t));
        });
        // tests only (world3d\\tools\\shoot-page.mjs): draw a moment and return the picture with the shown caption card
        // painted where it sits (the caption layer is HTML, not in the canvas); no clock is read in the page
        window.__shoot = (t, ov) => {
          draw(t);
          const gl = document.getElementById("gl"), c = document.createElement("canvas"); c.width = 1080; c.height = 1920; const x = c.getContext("2d");
          x.drawImage(gl, 0, 0);
          const B = window.__info.box, el = B && document.querySelector('.kc-card[data-id="' + B.id + '"]');
          if (B && el && !(ov && ov.noCap)) {
            x.fillStyle = "rgba(31,26,23,0.84)"; x.beginPath(); x.roundRect(B.x, B.y, B.w, B.h, 28); x.fill();
            x.fillStyle = "#FFF8EC"; x.font = "800 " + parseFloat(el.style.fontSize) + 'px "Khaam Captions"'; x.textAlign = "center"; x.direction = "rtl";
            const rows = [...el.querySelectorAll(".kc-line")].map((r) => r.innerText.replace(/\\s+/g, " ").trim());
            rows.forEach((r, i) => x.fillText(r, 540, B.y + (B.h / rows.length) * (i + 0.5) + parseFloat(el.style.fontSize) * 0.32));
          }
          if (!(ov && ov.noLabel)) { x.fillStyle = "rgba(0,0,0,0.55)"; x.fillRect(0, 0, 300, 50); x.fillStyle = "#fff"; x.font = "600 32px monospace"; x.textAlign = "left"; x.direction = "ltr"; x.fillText("L" + window.__info.line + "  " + t.toFixed(2) + "s", 12, 36); }
          return { ms: 0, url: c.toDataURL(ov && ov.png ? "image/png" : "image/jpeg", 0.88) };
        };
        ready.then(() => { draw(q.has("t") ? parseFloat(q.get("t")) : 0); window.__ready = true; document.title = "ready"; })
          .catch((err) => { console.log(err && (err.stack || err.message)); window.__err = String(err && (err.stack || err.message)); document.title = "error " + (err && err.message); });
      })();
    </script>
  </body>
</html>
<!-- English footer: the film page of look 3 (full 3D in a rich world) of «ستايلات خام»: the world3d layer drawn on the GPU along one continuous camera, the shared captions on top; HyperFrames seeks it frame by frame; ?t= draws one still; a board of stills draws BOARD[n] at frame n. -->
`;
fs.writeFileSync(path.join(dir, "index.html"), html);
out({ ok: true, dir, film_s: story.film_s, duration: dur, board: board.length, files: worldFiles.length + ownFiles.length });
// English footer: the make step of look 3: copies the world3d layer and look 3's story code (film3.js, story3.js) into
// the staged project and writes the film page (or a board of stills) for HyperFrames. Nothing outside <dir> is written.
