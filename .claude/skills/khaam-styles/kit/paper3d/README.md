# Look 2 «شخصيات 2D في عالم 3D» (paper3d): how to write a new story for it

Look 2 is drawn figures in the stickman style of «ستيكمان خام» (big round head, thick dark outline, stick limbs, one robe)
standing as lit cards in the world layer's 3D set (`kit\world3d\`, read only here). They take the set's sun, shade, bounce,
haze and depth of field, cast a shadow and sit on a contact shadow, so they live in the place instead of sitting on it.
The camera moves in every shot; every cut is keyed to a word of the measured voice, never to a second.

## How the build runs it (`look.json`)
1. `kit\shared\stage.mjs` stages the story (words, gaps, cards, narration, music) into `<dir>\assets\story\` and `assets\shared\`.
2. `node make.mjs --dir <dir> [--board "t1,t2,..."]` copies the world layer and look 2's code into `<dir>\assets\look\` and writes `<dir>\index.html` (a board: frame n draws `BOARD[n]`, the page lasts n/30 s).
3. The build copies the story's own code, `<project>\.styles\<title>\code\paper3d\story2.js` and `film2.js`, over `<dir>\assets\look\`. Without them the page plays the kit's sample (the barjeel story), so a new story **must** bring both.
4. `node cues2.mjs --dir <dir>` reads `<dir>\assets\look\story2.js` and writes `<dir>\cues.json`.
5. HyperFrames renders `<dir>`; `scripts\finish.mjs` mixes and delivers (CONTRACT § 3–4).

## What to write for a new story
Start from the kit's `story2.js` and `film2.js` (the sample: «ليش البرجيل يبرّد البيت بدون كهرباء؟», 9 lines, 22 shots). Copy both into the story's code folder and change only these parts.

### `story2.js`: the cuts and the sounds (read by the page and by Node)
- `CUTS`: one row per shot, in order: `[id, end]`. The end of a shot is the start of the next:
  - `["CUT", line, "word"]` = 2 frames before that word of that line (`["CUT", 3, "من", 1]` = its 2nd match);
  - `["LS", line]` = the start of that line's slot (its first word, after the pause);
  - `["END"]` = the end of the film (the last shot ends 0.9 s after the last word).
  - A word matches by the caption normaliser (the exact word first, then the first word that starts with it). Keep a shot 0.7–3 s (the page warns under 0.45 s), about two shots a line, and change the place every sentence or two.
- `cues(ctx)`: the story's sounds. Each cue is one picture event a sound helps, with its reason: what moves, what the viewer should notice, why the sound. `ctx = {T, S, STORY, gapIn}`:
  - a cut: `cue(S["4a"].t0, "whoosh", "swish", why)`; an event on a word: `cue(T.W0(4, "البرجيل") - 0.03, "pop", "chime", why)` or just after one `T.AFTER(3, "يقعد")`; in a pause inside a shot: `gapIn(S["2a"].t0, S["2a"].t1, k)` (null when there is none);
  - families `hit`, `pop`, `tick`, `whoosh`, `bed` and the sound names that `node scripts\finish.mjs --sounds` lists; a `bed` takes `{len}`;
  - aim at 30+ sounding cues and no stretch over 8 s without one. `cues2.mjs` moves a cue into the nearest legal pause of its shot and drops one that has none (reported as notWritten). Leave `cues()` out and every cut gets one air sound.

### `film2.js`: the cast and the shots (the page)
- `CAST`: `{ id: look }`, where a look is `"salem"`, `"grandpa"` or a look object (below). Every `people[].id` in a shot must be in it. Keep it to two or three people: each one is a card drawn every frame.
- `shots()`: `[{ id, f(t, u) → state }]`, the same ids as `CUTS`. `u` runs 0→1 over the shot, `t` is the film time (for faces and gestures on words: `W0(line, word)`, `AFTER(line, word)`). Use the helpers already there: `ease(u, "soft"|"io"|"out"|"out3"|"lin")`, `L3` (lerp of points), `ramp(t, t0, t1, a, b)`, `A(anchor, dx, dy, dz)`, `G(x, z)` (the ground under x, z).
- The rest of the file (the frame, the screen boxes, the caption bands, mount) stays as it is.

A shot's state (every key optional unless said):
| key | what |
|---|---|
| `cam` (needed) | `{pos, target, fov, roll}`; fov is vertical, degrees (44–66 in the sample). Move it in every shot. |
| `time` | `"golden"`, `"late"`, `"dusk"`, `"night"`, `"noon"`, or `{el, az}` (the sun's elevation and azimuth for that shot only) |
| `people` | `[{id, at:[x,y,z], state, lie:{yaw}}]`: the figure's feet at `at` (the card turns to the camera by itself) |
| `focus` / `focusDist`, `blurInf` | depth of field on a person id or a point, or a distance; `blurInf` the far blur |
| `exposure`, `haze`, `shafts`, `bloom`, `sat`, `contrast`, `tint`, `door` | the world's grade per shot (world3d README) |
| `shadow` | `{center, radius}`: where the sun's shadow map is fitted |
| `fx` | the world's air: `ribbons` (sea wind down the barjeel), `warm` (warm air out of the leeward side), `wrap` (wind round the tower), `motes`, `cloth`, `clothAir`, `ribbonLen` |
| `subjects` | `[box(x0,y0,z0,x1,y1,z1)]`: what the shot shows that a caption must not cover (a door, an opening) |
| `capBand` | `"high"` or `"low"`: force the caption band where the subject fills the frame |
| look 2's props | `stars`; `cool` + `breath` (a cool light and breath in the majlis door); `fall`, `fallColor`, `fallOn` (a cool light down the shaft, aimed at a person), `beam`, `beamColor`, `motes`, `moteSpeed`, `holeGlow` (the air falling from the shaft's mouth); `roofLamp`, `roofLampBy`/`roofLampAt` (a lantern at night); `mattress {at, yaw, pillow}`; `fill {at, color, i, dist}` (a soft front light on a face); `rim {id: k}`, `contact {id: k}`; `bounceK` (tone down the majlis floor's warm bounce); `mirage {y0, y1, amp}` (a heat shimmer band, kept off the figures) |

## The cast (`cast.js`)
- Looks: `salem` (a boy of 10, white thobe, white gahfiya), `grandpa` (white full beard, a plain white ghutra with no igal). A look object: `{name, skin, color (the robe), head: "gahfiya" | "ghutra" | "none" (a bare round head, no hair), headColor, beard: "none" | "full", beardColor, moustache, brows, build: "slim" | "normal" | "wide", size (height = 1.8 m × size; the boy 0.78), age: "kid" | "adult" | "old", seed}`. Everyone wears one long robe; there are no trousers, shirts, hair styles, glasses or other clothes.
- Faces (`state.face`): neutral, smile, happy, laugh, proud, hot, hot2, pant, sweat, surprised, shock, relief, lookup, wonder, explain, nod, think, confused, worry, sleep. At phone size use the strong ones (hot/pant with sweat drops, laugh, shock, lookup).
- Poses (`state.pose`): stand (default), walk (`walk` = step phase), run (`walk` too), wipe (the brow), fan (fanning the face), point (`side: "l"|"r"`, `aim: [x, y]` in design units), explain (`k` 0→1 lifts a hand), shrug, cheer, hips, hang (one hand up, hanging something), sit (on the floor), lie (flat on the floor with a pillow and a blanket; `people[].lie.yaw`).
- Also: `look: [x, y]` (the eyes), `turn` (−1..1), `tilt` (−1 looks up … +1 down), `wind: {s 0..1, dir ±1, ph}` (robe and head cover move), `hold: "cloth"` (a dripping wet cloth, the only held object), `dropT` (a sweat drop running down, 0→1), blinking by itself.

## Standing people in the world
- Metres: x east, y up, z south; the sea is north (−z). `world.anchor(name)` gives a floor point: `lane-start`, `lane-mid`, `lane-mouth`, `door-out`, `door-in`, `room-sit`, `room-center` (under the shaft), `roof-tower`, `roof-sea`, `roof-bed`, `beach`, `shaft-top` (world3d README, "The names"). The majlis floor is at y 0.04, the roof at y 4.3; outdoors use `G(x, z)`, the ground under a point.
- A person stands with the feet at `at`; sitting is `pose: "sit"` at floor level; lying is `pose: "lie"` with a `mattress` under. Two people side by side need about 0.8 m between them.
- Test every new camera: a low camera near a corner of the majlis can sit inside a prop and fill the frame with black (the sample's first 6a).

## What the world can show, and what it cannot
- **One place:** an old Gulf quarter on the sea about a hundred years ago: the grandfather's house with a square barjeel over its majlis, sandy lanes, coral-stone houses, palms, boats, a dhow, the beach and the sea, flat roofs with parapets. Inside, only the majlis (carpets, cushions, the door, niches, a mashrabiya window, a lantern, the shaft's mouth in the ceiling). Times from golden to night; the barjeel's air made visible.
- **Not there:** any other place (a modern room, a school, a clinic, a lab, a street with cars, inside a body, a machine), other objects (phones, tools, food, animals, vehicles; the only held object is the cloth), crowds, modern clothes. Text never goes into the 3D world: Arabic only in the HTML layer (the shared captions).
- A story about something else is told here through the people: a grandfather explains to a boy in the majlis or on the roof, the boy acts it out with his face and hands, the place and the light carry the mood. When a story needs a place or an object the set does not have, say in the plan that look 2 does not fit it; the world layer can take a new set file later (world3d README, "A new place").

## Captions
The shared cards sit low (y 0.635) unless a figure or a declared subject would be under one at any moment of the card, then high (y 0.235); `capBand` forces a band. The page lists each card's band and the cards that overlap in both bands (`window.__info.load.warn`). After the render, check every card on `sheet-1fps.jpg` against the figures.

## Checking before the render
- Test stills: `node <skill>/scripts/build.mjs stills "مشاريع/<العنوان>/الخطة.json" --look paper3d --times 3.2,17` (full-size pictures in `مشاريع/<العنوان>/صور/`), or `build.mjs board … --looks paper3d` for one still a line.
- Lessons of the sample: no bloom on wide views toward the low sun over the sea (it glares); `shafts: 0` when looking up the shaft (the sun shafts draw a dark disc at the shadow map's edge); a light from straight above greys the middle of a round face, so give it a soft front `fill`; a backlit doorway needs exposure for the person (exposure ~0.9, `bounceK`, a warm `fill`, a thin `rim`); keep a face at least ~250 px wide where its expression carries the line.

*English footer: how a new story is written for look 2 of «ستايلات خام»: the build steps, the two story files (the cut table with its sound cues, and the shots with the cast), every key a shot may set, the cast's looks, faces and poses, the world's anchors, what the set can and cannot show, the caption bands, and the checks before the render.*
