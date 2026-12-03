# How a look plugs into «ستايلات خام» (the contract)

One story → one plan → one voice → up to three films that share every second. A look is a folder in `kit\` that turns the
story package into a HyperFrames project; nothing else in the skill knows how it draws.

| Look | Folder | Arabic name |
|---|---|---|
| 1 flat 2D cartoon | `kit\flat\` | كرتون مسطح |
| 2 2D characters in a 3D world | `kit\paper3d\` | شخصيات 2D في عالم 3D |
| 3 full 3D in a rich world | `kit\world3d\` | 3D كامل |

## 1. What the build hands a look
`kit\shared\stage.mjs` writes it into the look's project folder `<dir>` (and touches nothing else there):
```
node "<skill>\kit\shared\stage.mjs" --project "<user folder>" --film "<title without ؟>" --look flat|paper3d|world3d --dir "<dir>"
```
- `<dir>\assets\story\story.js` (`window.STORY`) and `story.json` (the same, for Node):
  - `film_s` (the film's length: last word + 0.9 s), `fps` 30, `W` 1080, `H` 1920, `title`, `look`;
  - `lines[]` (9): `n`, `say`, `key`, `beat`, `show` (what this look shows on the line, from the plan), `data` (the plan's
    `lines[].looks.<look>`: free-form, owned by the look), `start` / `end` (the speech, measured), `slot` [a, b] (the
    line's span in the film), `words` [first, last];
  - `words[]` (all): `i`, `line`, `w` (as the screen shows it), `raw`, `t0`, `t1`, `how` (measured on the audio: `pause`
    ±0.01 s, `gap` ±0.02 s, `shift` ±0.05 s);
  - `runs` (the voice's speech runs) and `gaps` (every silence of 30 ms or more): where a sound may start;
  - `cards` (the caption cards, made once per story), `cast`, `place`, `mechanism`;
  - `frames` and `thumbs`: the seconds every look delivers (§ 4).
- `<dir>\assets\story\narration.wav`: the voice, used as it is from 0.000 s. **No look adds, removes or moves a pause.**
- `<dir>\assets\shared\captions.js` and `fonts\`: the only caption code a look uses.
- `hyperframes.json`, `package.json`, `meta.json` when missing. Run `stage.mjs` again whenever the plan or the voice changes.

## 2. What a look returns: a HyperFrames project in `<dir>` that renders 1080×1920 at 30 fps, `film_s` long
- `index.html` with `<div id="root" data-composition-id="main" data-start="0" data-duration="{film_s}" data-width="1080" data-height="1920" data-no-timeline>`; the picture inside it, and **on top** `<div id="captions"></div>`.
- On load: `KhaamCaptions.mount(document.getElementById("captions"), { cards: STORY.cards })` (a promise), part of
  `window.__hf.buildReady["khaam-styles-<look>"]`, which resolves when every font, texture and the captions are ready.
- On `hf-seek` (time `t = e.detail.time`, inside `e.detail.waitUntil(...)`): draw the picture for `t`, then `KhaamCaptions.at(t)`.
- The frame is a pure function of `t`: no wall clock, no unseeded random, no CSS animation or transition, no `<video>` or
  `<audio>` (the picture renders silent; § 3 mixes the sound).
- `index.html?t=<s>` draws that moment and sets `document.title = "ready"` (stills). If `assets\board.js` defines
  `window.BOARD` (a list of seconds), frame `n` shows `BOARD[n]` (a board of stills, `BOARD.length / 30` s long).
- The look's own files live in `<dir>\assets\look\`; it never edits `assets\shared\` or `assets\story\`.
- **Captions:** only the shared module. The box sits in the band y 0.575–0.695 (`KhaamCaptions.BAND.low`); the look keeps
  what it shows out of that band while a card is up, or moves that whole card up with `KhaamCaptions.place(id, "high")`
  (band 0.175–0.295). `KhaamCaptions.boxAt(t)` returns the box for the look's own check.
- Arabic only in HTML, never in WebGL or a texture. Frame 0 reads at phone size; nothing still over 2.5 s; our palette
  and our arrivals.

## 3. Sound
- Each film has its own mix of three stems: the narration (as it is), one light music bed shared by the story's films
  (`assets\story\music.wav` when the story has one), and the look's own effects.
- The look writes `<dir>\cues.json`: `[{ "t": <picture event s>, "family": "hit|pop|tick|whoosh|bed", "sound": "<name>", "why": "<what happened / what to notice / why sound helps>", "onset": <s> }]`
  and times its picture with the shared rule `kit\shared\cues.js` (staged as `assets\shared\cues.js`, `window.KhaamCues`;
  in Node `cues.mjs`): `placeCue(t, family, STORY)` → `onset`, `move_frames`, `where`; `snap(t, family, STORY)` → the
  event's time moved so the two agree; `isAllowed(t, STORY)`. Every onset sits in a gap of the voice or on a word's
  edge (its first or last 20 ms), never in the core of a measured word; where none is in reach the picture moves up to
  5 frames, and a moment with no place in reach stays silent (the look gives its sound to another moment). finish.mjs
  never drops a cue: an onset that is not legal is placed again, or forced to the nearest legal place (reported).
  Look 1 builds its list at load (`Look1.cues()`); `kit/flat/make.mjs` runs the same code in Node and writes it to `cues.json`. Each film: 30 or more sounding cues, 0 onsets inside a word, no stretch over 8 s with movement
  and no effect.
- `scripts\finish.mjs` (shared) makes the sounds in code, mixes to −14 LUFS with the true peak under −1 dBTP, muxes,
  and checks the cues on the stems. The names a cue may use (`node finish.mjs --sounds`): hit `thud` `knock` `stone`
  `clank` `cloth`; pop `pop` `drop` `bloop` `chime` `sparkle`; tick `tick` `click`; whoosh `whoosh` `swish` `gust`
  `rise` (its peak lands on the event `t`); bed `swell` `shimmer` (soft tonal, give `len`). **Never a noise bed**: no
  wind, sea, room tone or air layer under the narration (the sound rules, 11-02 and 11-25); the wind is heard as gusts
  on its moves. A cue may carry `gain` (1 = its sound's own level) and its `onset` from `placeCue`; finish.mjs keeps
  a legal onset and places any other one again by the same rule.
- The music: `assets\story\music.wav` (staged from `.styles\…\voice\music.mp3`), 15 dB under the voice for the whole
  film, never ducking or dropping out, faded in over 0.8 s and out over 1.6 s; the effects sit 5 dB under the voice.

## 4. Render and deliver
- **The one command** (the picture), from the look's folder: `npx --yes hyperframes@0.8.225 render --workers 1 --output video.mp4`
  (one worker streams its frames into the encoder: about 2 MB a second of film on disk), with `--browser-gpu` for a
  look that draws WebGL (`webgl: true` in build.mjs: paper3d, world3d), so it never falls back to software drawing.
- Then `node "<skill>/scripts/finish.mjs" --dir "<dir>" --out "<delivery>" [--fx-db -5] [--music-db 0]` writes the
  delivery folder:
  - `film.mp4`: 1080×1920, 30 fps, `film_s` long, H.264 and AAC;
  - `sheet-1fps.jpg`: `ffmpeg -vf "fps=1,scale=216:384,tile=10xN:padding=6:margin=6:color=0x222222"`;
  - `frames/`: 8 PNG at `STORY.frames` (the same seconds in every look);
  - `thumb-src/`: PNG at `STORY.thumbs` (line 3 and line 6) and 0.5 s either side;
  - `report.json`: length, LUFS, true peak, cues, onsets in words, the longest stretch without a cue, stills over
    2.5 s, blank spans, SHA-256, `ok` and `fails`.

## 5. The build (`scripts/build.mjs`): how a look is wired in
- A look is a folder `kit/<id>/` (`flat`, `paper3d`, `world3d`) with a `make.mjs` (§ 2) and, when it needs more, a
  `look.json`: `make` (the script), `cues` (a script `--dir <dir>` that writes `cues.json` after make; flat writes it
  inside make), `story_files` (the story's own code files, e.g. `["story2.js", "film2.js"]`), `new_story` (the guide
  that says how to write them, `README.md`). `build.mjs looks` lists what this copy can build.
- **The story's own code** lives in the user's `.styles/<العنوان>/code/<id>/`. Flat takes it through `make.mjs --code`;
  for the other looks the build copies those files over `<dir>/assets/look/` after make and before `cues`. The plan's
  `"sample": true` uses each kit's sample code (the barjeel story) instead; without it and without the files, the build
  stops with `no_code` and names the folder and the files.
- **Per look**, `<dir>` = `.styles/<العنوان>/<id>/`: `stage.mjs` (`--planned` before the voice), `make.mjs` (with
  `--board t1,…` for stills: frame n draws the n-th time), the story's code, `cues`, then the render (§ 4) with the
  free disk checked first and HyperFrames' top strip cropped if the capture slipped, `finish.mjs` to
  `.styles/<العنوان>/delivery/<id>/`, and the delivery to `جاهز/<العنوان>/` («<العنوان> - <الستايل>.mp4», the cover
  drawn again from the look's own page with `window.NOCAP = true` so no caption sits on it, `فحص/<الستايل>/`).
- Commands: `time`, `board`, `stills`, `film`, `side` (16:9 of the built looks), `cover`. Each prints one JSON line a
  step, `{ok: false, error, code}` when it stops: `no_plan`, `plan_folder`, `no_code`, `look_not_ready`, `film_code`
  (the look's code threw; `detail` has it), `disk_full`, `render_failed`, `finish_failed`, `no_voice`,
  `side_needs_two`, `no_film`, `crash`.

*English footer: the contract between «ستايلات خام» and its looks: what the stage step hands a look (the story
package with measured lines, words, gaps and caption cards, the narration, the shared captions), what a look
returns (a HyperFrames project drawn as a pure function of time with the shared captions on top), how its sound
cues are placed and mixed, the render command, the delivery folder, and how build.mjs wires a look in.*
