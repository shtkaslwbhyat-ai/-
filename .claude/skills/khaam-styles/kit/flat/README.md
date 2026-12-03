# Look 1 «كرتون مسطح» (flat): how to write a new story for it

Look 1 shows **how a thing works**: the thing cut open, its parts landing on the words that name them (each with its
sound), arrows of flow, a gauge with one number, a card that turns the thing or shows it from above, and the kit's
people reacting. Everything is drawn in Canvas 2D by code; the frame is a pure function of the time `t`, keyed to the
words of the measured voice, so a new take (or «أبطأ شوي») re-times the film by itself.

## How the build runs it
1. `kit/shared/stage.mjs` stages the story (`assets/story/`: the lines, the measured or planned words, the gaps of the
   voice, the caption cards; `assets/shared/`: captions, cues, fonts, narration, music).
2. `node make.mjs --dir <dir> --code .styles/<العنوان>/code/flat` copies `core.js` and `people.js` from here and the
   story's own `set.js` and `film.js` from `--code` (or the sample's with `--sample`), writes `index.html`,
   `assets/board.js`, and `cues.json` (it runs the same code in Node and asks `Look1.cues()`).
3. HyperFrames renders `<dir>`; `scripts/finish.mjs` adds the sounds and the mix (CONTRACT § 3–4).
`scripts/build.mjs board|stills|film` does all three; never run them by hand for the user.

## A new story in five steps
1. **Copy the starting code.** `template/set.js` and `template/film.js` into `.styles/<العنوان>/code/flat/`. As they
   are, they already run on any staged story: a camera move a line, a dashed red placeholder landing on each line's key
   word with a sound, a man in a thobe reacting. The placeholders are there so an unfinished set can never be shown.
2. **The world (`set.js`).** Keep part 1 (TOOLS). Replace part 2 (THE WORLD): the measures `H` (ground, horizon,
   where the sun and the person stand), the colours in `COL` (keep ours: no gradients on parts, flat fills, one light
   step), and `draw(ctx, cam, view, st, people)`: the far layers first (`K.layer(ctx, cam, depth, view)` sets the
   camera for a layer, depth 1 = the scene, under 1 = farther and slower), then the thing cut open (`cut()`), its
   parts (each drawn from a 0..1 value in `st` that `film.js` sets), the flows (`spline` + `arrows` / `windLines`),
   `people(ctx)` where the cast stands, labels (`tag`). Delete `TEMPLATE: true` from `window.Set1` when the last
   placeholder is gone (make.mjs warns until then).
3. **The film (`film.js`).** Keep the parts marked KEEP. Write the parts marked STORY:
   - **EV, the events:** every moment that happens, keyed to a word: `W(line, "word")` its start, `WE` its end,
     `mid(line, "word")` the pause after it. `E(t, family, sound, why)` places it with its sound by the shared rule
     (never inside a word; the event moves at most 5 frames to meet its sound); `Eany([[t, family], …], sound, why)`
     tries several moments. Each sound answers three questions in its `why`: what happened, what should the viewer
     notice, why does sound help. No answer, no sound.
   - **SHOTS, the camera:** one framing a line (`cam: [x, y, zoom]` in world units), an eased move into it (`dur`)
     and a slow drift while it holds (`drift`); a shot starts just before the event it is for.
   - **cast(t):** who stands where, their pose and face, from `People.KINDS`, `POSES`, `EXPR` (below).
   - **stateAt(t):** the 0..1 values `set.js` draws from (a part's arrival, a flow's strength, the gauge, night).
   - **screen-space pieces** (a card with `Set1.card`, a gauge with `Set1.gauge`) in `renderAt` where it says STORY.
4. **Look before the voice.** `node scripts/build.mjs board <plan> --looks flat` renders one still a line on the
   planned clock and the sheet `مشاريع/<العنوان>/اللوحة.jpg`. Read the sheet and the stills
   (`.styles/<العنوان>/board/flat/<n>.png`), fix, again. `build.mjs stills <plan> --look flat --times 3.2,17` for any
   moment. A still the user asks to redraw is the same: change the code, run the board again.
5. **After the voice:** `build.mjs film <plan> --looks flat`. The words are measured now, so the film re-times itself.

## The checks (make.mjs and finish.mjs report them; fix before showing anything)
| Check | Where it shows |
|---|---|
| Frame 0 is already alive (no empty frame, no fade from black) | the board's line 1, the film's first frame |
| Each key thing lands on its word: its hit about 70 ms before the word, never inside one | `cues.json`, finish `onsets_in_words: 0` |
| 30 or more sounding cues for a film under a minute, no stretch over 8 s without one | make `cues`, `silent`, `longest_without_cue_s` |
| One framing a line with a move into it; nothing still on screen over 2.5 s | the 1-fps sheet in `جاهز/<العنوان>/فحص/مسطح/` |
| What a line shows stays out of the caption band (screen y 1104–1334) while a caption is up | the sheet; `KhaamCaptions.boxAt(t)` |
| On screen only short Arabic words: labels and the gauge's number (`K.AR_DIGITS`), no punctuation or harakat | the stills |
| Our drawing: the 5 px `#1F1A17` outline (`K.lw(5)`), arrivals that overshoot a little (`K.backOut`), the 3% paper grain | the stills |
| `TEMPLATE` gone, no dashed red placeholder anywhere | make `template`, the stills |

## What the kit gives (read the code for the rest)
- **`window.STORY`** (staged): `film_s`; `lines[]` = `{n, say, key, beat, show, start, end, slot:[a, b]}` (the slot is the
  line's whole span including its pause); `words[]` = `{line, raw, t0, t1, how}` (`how: "planned"` before the voice);
  `gaps[]` = `{s, e, d}` (the voice's pauses); `planned` (true on the planned clock).
- **`K` (core.js):** easing (`smooth`, `smoother`, `easeOut`, `easeIn`, `easeInOut`, `backOut(u, k)`), drops with a
  bounce (`dropY`, `squashOf`), `rng(seed)`, `noise1`; colours (`C(hex)` applies the time-of-day tone, `shade(hex, k)`,
  `mix(a, b, u)`, `INK`, `PAL`); the camera (`layer`, `toScreen`, `fromScreen`); shapes with our outline (`rrect`,
  `fillInk(ctx, fill, w)`, `box`, `circle`, `ellipse`, `line`, `limb`, `tube`, `hatch`); `paper(ctx, view, k)`;
  `inkText(ctx, text, x, y, size, fill)` (outlined Arabic text); `AR_DIGITS`.
- **`People` (people.js):** `People.draw(ctx, look, st)`, `People.hands(look, st)`. Looks (`{kind: …}`): `thobe` (a man,
  plain white ghutra, no igal), `grandpa` (white beard, plain ghutra), `elder` (red-checked ghutra), `boy` (a boy in a
  thobe and a white qahfiya), `kid`, `girl`, `woman` (abaya), `abaya`, `man` (shirt), `hero` (hoodie); any field can be
  overridden (`{kind: "thobe", robe: "#…"}`). Poses: idle stand walk run sit sitUp sitPointUp point pointUp lookUp
  think wave wipe shrug reach reachHigh carry hold give pour tap catch clap laugh shocked jump stumble dash touchHair
  sleep sleepFlat. Faces: calm happy smile warm curious surprised worried determined delighted laugh shocked sad sly
  sleepy asleep. `st = {x, y, dir, pose, prev, u, expr, blink, t, lwk, alpha, scale}`: `u` eases from `prev` to `pose`.
- **`Set1` tools (template/set.js part 1):** `poly`, `stroke`, `cut(ctx, pts, fill)` (a hatched section surface),
  `spline(pts)` + `at(path, s)` + `sub(path, s0, s1)` (paths), `arrows(ctx, path, {t, from, to, speed, gap, len, w, col,
  alpha})`, `windLines`, `tag(ctx, x, y, text, u)` (a name tag that pops), `glow`, `card(ctx, {cx, cy, w, h, s, a},
  inside)`, `gauge(ctx, {x, y, h, v, a, text, tag, col})`.
- **The look's contract (`window.Look1`):** `mount(canvas)`, `renderAt(t)`, `info(t)`, `cues()`. make.mjs and the page
  call only these.

## The sample
`sample/set.js` and `sample/film.js` are «ليش البرجيل يبرد البيت بدون كهرباء؟» (the house in section, the barjeel and its
four shafts, the wind from the sea, Salem and his grandfather, a thermometer from ٤٩, a card turning the tower and one
from above, night at the end; 40 cues). Read them for how a finished story uses the kit; never ship a new story with
the sample's drawing in it.

*English footer: how a new story is written for look 1 (flat 2D) of «ستايلات خام»: what the build runs, the five steps
from the starting template (the world in set.js, the events, shots, cast and state in film.js, the board before the
voice, the film after it), the checks every film keeps, and the kit's API (STORY, K, People, Set1, Look1).*
