# world3d · the rich 3D world layer of «ستايلات خام»

A reusable three.js world rendered **frame by frame from a time you give it** (nothing reads the wall clock, nothing random without a seed), so HyperFrames can capture it. Look 3 «3D كامل» is this world with clay people and wind; look 2 stands flat drawn people in it. Everything is drawn in code: no downloaded models, textures or HDRIs (three.js r187 is the only outside file, MIT licence beside it).

## Files (load in this order, all plain `<script>` tags, global `W3D`)
| File | What |
|---|---|
| `three.min.js` | three.js r187 (global `THREE`), `LICENSE-three.txt` |
| `w3d-core.js` | seeded noise, the procedural textures (plaster over coral stone, coral stone, carved wood, mangrove poles, palm-frond mats, sand with ripples and footprints, sea, sadu, clay), `W3D.material(kind)`, `W3D.patch(material)`, the light zones, geometry helpers |
| `w3d-engine.js` | the renderer: HDR target, sky that is also the environment light, sun with soft shadows fitted to each shot, AO, sun shafts with dust, height haze, depth of field, bloom, ACES, grade, grain; times of day; quality switch |
| `w3d-fareej.js` | the set: an old Gulf quarter by the sea (sandy lanes, coral-stone houses, the grandfather's house with the square barjeel and the majlis under it, palms, boats, a dhow, the sea), anchors and camera spots, `solidAt` (where a camera cannot stand) |
| `w3d-people.js` | look 3's clay people (Salem, the grandfather) |
| `w3d-fx.js` | wind ribbons, warm shimmer, dust motes, the wet cloth |
| `w3d-cards.js` | flat character planes for look 2 (and any drawn cast) |
| `w3d-world.js` | `W3D.createWorld()`: one call per frame, `world.solidAt` |
| `w3d-look3.js` | look 3's named views for the LOOK3 stills |
| `film3.js` | **the story's film** (the barjeel sample): one camera along timed keys, the people's paths, the look along the film (grade, shimmer, light, visible air), the caption bands; `window.Film3` |
| `story3.js` | **the story's sound events** (the barjeel sample): `cues(ctx)`, each event with its reason (UMD, read in Node) |
| `make.mjs` | turns a staged project into look 3's HyperFrames film: copies this folder's layer and story code into `<dir>\assets\look\`, writes `index.html` and `assets\board.js` |
| `cues3.mjs` | places the story's sound events with the shared rule and writes `<dir>\cues.json` (reads `<dir>\assets\look\story3.js`, never this folder's) |
| `look.json` | what the build runs: `make`, `cues`, `story_files` (`film3.js`, `story3.js`), `new_story` (this README) |
| `lab.html`, `tools/shoot.mjs` | the test page and the still/sequence shooter (GPU, headless Chrome of HyperFrames) |
| `tools/shoot-page.mjs` | shoots moments of a made film page (`--page <dir>\index.html --out <dir> --times 1,2.5 [--seq name:t0:t1:fps] [--nocap] [--nolabel] [--probe]`), the caption card painted where it sits |
| `tools/camprobe.js` | the camera-in-prop check that `shoot-page.mjs --probe` runs in the page (§ Shooting and timing) |

## Coordinates and scale
Metres. **x east, y up, z south (inland); the sea is north (−z).** The golden-hour sun comes from the west-north-west, over the sea (summer sunset in the Gulf), so the sea façades are lit and the lanes running north–south get raking light. The hero house: majlis door on its north (sea) façade at about x −3.0, z −4.6; the barjeel over the majlis. Every solid's numbers are in the next section.

## Where the camera can go
The quarter's solids in numbers (metres; x east, y up, z south, the sea north; the minus signs are plain `-` so they paste into code). A camera inside one shows a flat sand, beige, brown or black plane, or nothing.

```text
OPEN
  the majlis (inside)        x -5.5..-0.5    z -4.5..0      y 0.04 (floor) .. 3.85 (its poles; 3.77 at the beams round the shaft's hole)
  its doorway                x -3.625..-2.375               y 0.1 (threshold) .. 2.3 (lintel), through the facade z -5.0..-4.5:
                             the only way into or out of the majlis
  the courtyard              x 0.4..5.5      z -0.6..4.5    open to the sky; its door to the south lane x 1.6..2.8, y 0..2.25
  the lanes and the beach    west of the hero x -9.5..-6.0; south of it z 5.0..8.6; the beach north of z -5.5
  the roofs                  above each roof (the hero's at y 4.3), 0.45 m in from its edge (the parapets)

SOLID
  the north (sea) facade     z -5.0..-4.5 (outer face -5.0)  x -6..6  y 0..4.3, its parapet to 5.3; the windows beside the
                             door (x -4.9..-4.2 and -1.8..-1.1, y 1.05..2.1) are barred, the lattice over it (y 2.6..3.22) closed
  the door's two leaves      door 0.92 (the default): west x -3.78..-3.62, east x -2.39..-2.23, z -4.5..-3.92, y 0.1..2.28,
  (inside the room)          across the way in; door 1.5 (folded flat on the wall): west x -4.21..-3.62, east x -2.39..-1.79,
                             z -4.5..-4.38
  the barjeel                x -4.4..-1.6    z -3.65..-0.85  y 3.97..10.6: walls from the roof (4.3) to 10.35, its four shafts
  (over the majlis)          from the majlis's ceiling (3.97; the hole x -4.2..-1.8, z -3.45..-1.05), openings y 6.72..9.67
                             (1.68 m wide, mid-face), the X walls to 10.1, its roof 10.04..10.24; bands 0.1 m and poles
                             0.5 m out from the faces
  the rest of the hero house x -6..6         z -5..5        y 0..4.3 (closed rooms round the majlis and the courtyard)
  the palms                  foot -> the crown's top: the courtyard (3.2, 2.3) -> (3.07, 8.60, 1.96); the beach east of the
                             door (-1.5, -9.0) -> (-0.81, 6.52, -8.73); the beach west of it (-9.94, -9.38) -> (-10.42, 6.91,
                             -10.35); trunks 0.3 m in radius at the foot; fronds out to 4 m from the top, from 2.3 m below
                             it to 1.6 m above (world.set.palms: {x, z, top})
  the other houses           world.set.houses (x0..x1, z0..z1, roof h, court, tower tw): west x -20.5..-9.5 z -5.4..3.0
                             (roof 4.2, a barjeel at -17.8, -3.1 up to 9.4) and x -19.8..-9.5 z 3.4..12.4 (roof 7.4); east
                             x 6.4..16.8 z -5.3..5.0 (roof 7.6; 0.4 m from the hero: no way between); south x -6.2..5.6
                             z 8.6..19.0 (roof 5.6, the wet-cloth barjeel at -1.5, 12.4 up to 10.9)
  the ground and the sea     y 0 on land; the beach falls from z -5.5 to the sea (y -0.28; the shore near z -14)

RULES
  keep 0.15 m off every surface (the lens's near plane is 0.05 m)
  into and out of the majlis only through its doorway, and only with door 1.5
  into the tower never: look down into it with capOff from 2 m or more above its walls (y 12.35 or more; film 3 holds at 12.55)
  a palm: keep 4.5 m from its crown's top at the crown's height, or pass under it (below top - 2.3) or over it (above top + 1.6);
  at their crowns' height the two beach palms leave a gap about 1.5 m wide round x -5.5, z -9..-11 (film 3's crane)
```

`world.solidAt([x, y, z], {door, pad})` answers from the same numbers (`w3d-fareej.js`): `null` in the open, or the name of the solid, each grown by `pad` (0.15 m), the door's leaves where `door` puts them (default 0.92). `film3.js`'s `mount` asks it about every camera key, with the door as `viewAt` opens it there, and names each key inside a solid in `Film3.warn()` and on the page's console, so `tools/shoot-page.mjs` prints it on its `ready` line before any frame is drawn. Not in the numbers: the small things (cushions, poles, boats, the lane's shades), the far houses in the haze and the frond tips 3–4 m out; nor is the path between two keys. The probe (§ Shooting and timing) checks every triangle along the whole film.

## Quick start
```html
<canvas id="gl" width="1080" height="1920"></canvas>
<script>
  const world = W3D.createWorld(document.getElementById("gl"), { quality: "best" });   // ~8 s to build
  // every frame (HyperFrames seeks t):
  world.frame(t, { cam: "doorway", time: "golden" });
</script>
```

## `W3D.createWorld(canvas, opts)`
`opts.quality`: `"best"` (8K shadow map, 16-tap PCF, MSAA 4, 56 shaft steps, 64 DOF taps), `"good"`, `"draft"` (for quick previews). The canvas is 1080×1920.

Returns `world` with:
- `world.frame(t, o)` draws one frame at time `t` (seconds). Options, all optional:
  - `cam`: a spot name (`"doorway"`) or `{pos:[x,y,z], target:[x,y,z], fov, roll, up}` (fov is vertical, degrees).
  - `time`: `"golden"` (lines 1–8), `"late"`, `"dusk"` (line 9), `"night"`, `"noon"`; `mixTo` + `u` (0–1) blends two times for a sunset move; or an object that overrides fields of golden.
  - `focus` (m) and `blurInf` (px of blur at infinity; 0 = no DOF), `maxBlur` (px).
  - `exposure` (multiplier), `ao` (0–1), `aoRadius` (m), `haze` (multiplier of the time's haze), `hazeFall` (m), `shafts` (0–1), `shaftHaze`, `shaftDist` (m), `bloom` (0/1), `bloomK`, `bloomThr`, `grain`, `sat`, `contrast`, `vign`, `tint` ([r,g,b]).
  - `shadow`: `{center:[x,y,z], radius, penumbra}` to fit the sun's shadow box yourself (default: around what the camera looks at, from the focus distance). A smaller radius = sharper, finer shadows.
  - `door`: how open the majlis door leaves are (0 closed … 1 wide; default 0.92; 1.5 folds them back flat against the room's wall, so a camera can come in and out between them, as film 3 does).
  - `capOff`: `true` hides the hero barjeel's roof block and keeps its shadow (a cutaway: look straight down into its four passages, as film 3's lines 6–7 do; nothing changes from below the cornice).
  - Per-frame light and grade (look 3 drives these along its film; any look may): `bounceK` (the warm floor bounce in the majlis, multiplier), `shaftK` and `shaftCol` (the cool sky light down the shaft: multiplier, [r, g, b]), `coolFill`, `coolFillCol` and `coolFillPos` (a cool point light inside the majlis door, so the doorway glows cool from the hot beach: intensity, [r, g, b], and [x, y, z] to move it, e.g. high by the door in front of a seated person), `shim` (0–1, a heat shimmer over sunlit ground at 3–110 m and under 8 m high) and `hz` (`[{c: [x, y, z], r, k}]`, up to 4 hot-air pockets that shimmer what is seen through them), `shadowTone` and `highTone` ([r, g, b] multipliers of the shadows and the highlights: a cool or warm split grade). Stars come with the time of day (`dusk` 0.45, `night` 1, none before).
  - `fx`: the visible air, below (§ Wind and visible air).
- `world.spot(name)` → a copy of a camera spot `{pos, target, fov, focus, blurInf, exposure?}`; `world.spots()` lists them.
- `world.anchor(name)` → `[x, y, z]` on the floor of a place; `world.anchors()` lists them.
- `world.camera.set({pos, target, fov, roll})` (to measure distances before a frame), `world.camera.three` (the THREE camera).
- `world.solidAt([x, y, z], {door, pad})` → `null` in the open, or the name of the solid a camera there would sit in (§ Where the camera can go).
- `world.onFrame(fn(t, o, world))` runs your updates (your people, props) before each draw.
- `world.scene`, `world.E` (engine: `E.camera`, `E.sun`, `E.sunDir`, `E.setTime`, `E.info()`), `world.set` (the set: `HERO`, `ROOM`, `DOOR`, `TW` = tower box, `barjeel`, `palms`, `houses`, `groundY(x, z)`, `solidAt`).

### The names (stable: renamed only with a note here)
Spots: `high` (over the quarter, the sea behind in haze), `lane`, `doorway` (the majlis door from the lane), `room-up` (inside, looking up the shaft), `roof-sea` (the roof by the tower facing the sea), `tower-sea` (the tower and the sea), `shaft` (inside the windward shaft), `dusk-wide` (the wide at dusk).

Anchors: `lane-start`, `lane-mid`, `lane-mouth`, `door-out` (outside the majlis door), `door-in` (just inside it), `room-sit` (where Salem sits), `room-center` (under the shaft), `roof-tower` (by the barjeel on the roof), `roof-sea` (the roof's sea edge), `roof-bed` (where one sleeps on the roof), `beach`, `shaft-top`.

## The light rig (what a figure placed in the world receives)
- **Sun**: a directional light with soft PCF shadows (8192² at best, 16 taps, ~3.5 cm penumbra), fitted to each shot and texel-snapped so nothing crawls when the camera moves.
- **Sky**: a procedural sky dome (sun disc, horizon glow toward the sun, high thin clouds) that is also the scene's image-based light (PMREM), rebuilt only when the time changes.
- **Bounce/fill**: a hemisphere fill, a warm bounce light from the sunlit floor patch inside the majlis, a cool sky spot down the shaft.
- **Zones**: boxes (the majlis, the shaft) where the sky light is dimmed, so interiors are darker and warmer than outside. Any custom material gets them with `W3D.patch(material)`.
- **Haze**: exponential height fog with a warm glow toward the sun; **sun shafts** ray-marched through the shadow map with dust zones (the majlis, the shaft, the lane).
- **Lamps**: at dusk and night (`late` a little) they switch on by themselves: the majlis lanterns, a lantern on a bracket beside the majlis door and beside most doors of the quarter, lanterns on roofs (where families sit and sleep in summer) and in courtyards, lit windows on the far houses; each one carries a warm halo sized in metres, hidden by walls, so the quarter reads from far away.

## Flat character planes (look 2)
`const c = world.card({canvas, height: 1.35, at: [x, y, z], pivot: [0.5, 0.0], round: 0.3, contact: 0.4})`
- turns to the camera about its vertical axis every frame;
- takes the scene's light: the sun where it reaches (its own shadow lookup is moved toward the sun so it never shades itself), cooler and darker in shade, the sky light dimmed indoors by the zones, an optional cylinder roundness (`round`);
- a hidden sun-facing plane casts its silhouette shadow on the ground and walls (`castShadow: false` to switch it off);
- writes depth, so DOF, haze, AO and the sun shafts treat it like the set;
- a soft contact blob grounds its feet (`contact: 0` to switch it off).
`c.set({at, height, map, flipX, visible, dirty})` (`dirty: true` after you redraw the canvas), `c.obj` (THREE.Group).
`world.adoptCard(person)` takes a «ستيكمان خام» person (`People.make(look)`) as it is: swaps its face material for the lit one and adds the contact blob; keep calling `person.set(state, t, world.camPos, world.sunDir)`.
Your own material can join the world's light with `W3D.patch(new THREE.MeshStandardMaterial({...}))` (zones, the world's fixes).

## Clay people (look 3)
`world.people.salem` and `world.people.grandpa` (added by `w3d-people.js`, hidden until placed): soft clay figures, big heads, bead eyes, cloth that moves in the wind; Salem in a white thobe and white cap, the grandfather with a white beard and a plain white ghutra, no igal.
`p.obj.visible = true; p.set({at: [x, y, z], face, pose, phase, crouch, look: [yaw, pitch], wind, windDir: [x, z], fill, t})`: `face` in radians (0 looks toward +z), `pose` one of `stand`, `walk` (with `phase`, 0..1 per step pair), `sit`, `lookup`, `point`, `hang`, `lie`; `crouch` 0–1 settles a standing figure toward sitting (before `pose: "sit"`); `look` turns the head (pitch < 0 looks up); `wind` 0–1 moves the hem and the ghutra; `fill` 0–1 is a bounce card: an even lift of the white cloth and the skin past the room's dark ambient, so a thobe stays white in the majlis's shade (film 3 turns it on as Salem steps out of the sun).

## Wind and visible air (`w3d-fx.js`)
Per frame: `world.frame(t, {fx: {ribbons: 1, warm: 1, wrap: 1, clothAir: 1, beam: 1, beamMotes: 1, motes: 1, cloth: 1, cloth2: 1, ribbonLen: 0.32}})` (each 0–1, a strength).
- `ribbons`: cool ribbons from the sea into the barjeel's windward (north) opening, down its passage and onto the head of whoever sits under it in the majlis (0.85 m in from the tower's north face: x −3.0, z −2.8 on the hero, where film 3 seats Salem); each is a soft glowing streak that gathers out of the air over the beach, slides along its path with the time, and fades near the lens and far away (`ribbonLen` = the visible part of each path, 0–1);
- `warm`: warm ribbons from the majlis up the three leeward passages (pale low, orange as they rise), out of the openings and drawn south;
- `wrap`: the wind wrapping round the tower on both sides and closing behind it, heading south;
- `clothAir`: air from the tower's wake through the neighbour barjeel's wet cloth, a deeper blue past it, down its shaft;
- `beam` and `beamMotes`: the cool column of light under the shaft in the majlis, and the dust drifting down in it;
- `motes`: dust turning in the sunbeam through the majlis door;
- `cloth`: the wet cloth in the hero's windward opening (0–1 = how hard the wind blows it); `cloth2`: the wet cloth in the neighbour's windward opening (south of the hero, at x −1.5, z 11.1), striped woven cotton, darker where wet, with drops catching the light under its hem.
`world.wind` holds the parts and `world.wind.neighbour` / `nbCloth` the neighbour tower's numbers (its opening, the cloth's top and height) for a camera to frame them.

## Look 3's film: how the sample is built (`film3.js`)
One camera that never stops, through one place, on the voice's lines (`window.STORY`, staged by `stage.mjs`). Everything is a pure function of t.
- **The voice's clock**: every time in the film (the camera keys, the look channels, Salem's walk and moments, the tower's cutaway, dusk) is a measured word or line of `STORY`, or a fraction between two, never a fixed second, so another take, «أبطأ شوي» or another voice keeps every move on its word. `w(n, "word", k)` is the word's start in line n (its k-th match), `we(…)` its end, `on(n, "word", u, k)` a fraction u through it (0 its start, 1 its end), `ls(n)` the line's slot start, `mix(a, b, u)` a fraction of the way between two times, `end()` the film's end. A word is found the way the captions find it (harakat and punctuation ignored, أإآ → ا, ة → ه, ى → ي, else the first word that starts with it); a word missing from its line stops the page with its name. `story3.js` has the same clock (`Story3.clock`).
- **The camera rail**: `keys` in `buildKeys()`, each `{t, p: [x, y, z], g: [x, y, z] (target), fov (vertical), f (focus m), e? (exposure), stop?}`. `track(keys, field)` runs a Hermite curve through them with non-uniform finite-difference tangents, so the velocity is continuous (the camera never jerks); a key with `stop: true` eases to rest (the last key, and the bottom of a push that turns back). Speeds that read well in 9:16: 8–12 m/s for an aerial sweep, 2–4 m/s when landing on a subject, under 1 m/s for a close detail ("arrive fast, land soft"). The 9:16 frame is narrow (the horizontal fov is about 0.56× the vertical: 26° at fov 46), so keep 10 m or more from a building you want whole.
- **Where the camera may go**: through doors and over walls, never into a shaft, an arch or a passage, and never facing a flat wall within a metre (brown planes that name nothing): every second names something the voice says. To show inside the tower, cut its roof away (`capOff`) and look straight down from 2 m or more above its walls; to come into the majlis and out again, fold the door's leaves back (`door: 1.5`). The palms' fronds reach 3–4.4 m from the trunk at the crown's height: pass between two palms, not beside one. Every solid's numbers are in § Where the camera can go, and `mount` names any key that sits inside one (`Film3.warn()`).
- **The up vector**: only near-vertical looks (steeper than about 58°) move the frame's top to the side the camera travels toward (south when looking down, north when looking up), so a pass straight down over the tower never spins and a diagonal look never rolls.
- **The look along the film**: `steps([[t, v], …])` channels eased between keys: the grade (`HOT` outside, `COOL` inside, `WARM` outside later, blended by `lookAt`: 1.6 = a little cool over the windward passage), `shimAt` (heat shimmer) and the `hz` pockets in `viewAt`, the visible air (`fxAt.*`), the room's light (`shaftK`, `coolFill` at `FILL_AT`, high by the door in front of the seated Salem, `bounceK`), `shaftsAt` (the sun shafts' dust, held lower where it reads as stars), the tower's cutaway (`CAP`, from its cornice out of sight to the camera's leaving), `duskU` (golden into dusk on the last line).
- **The people**: Salem walks a path `SAL` of `[t, x, z]` (Hermite again, his steps from the distance walked), stops under the windward passage, turns to face the door in one step (`SM.turn`), then `crouch` → `sit`; `look` turns his head, `wind` moves his clothes, `fill` (the bounce card, on from the doorway) keeps his thobe white in the room's shade; the grandfather stands on the roof at the end. People stay at mid distance (the whole figure 30–45% of the frame's height) or far; a three-quarter where the face reads is good; never a back-of-head close-up, never a frontal close-up. `Film3.pose(t)` places the people without drawing (the camera-in-prop check walks the film with it).
- **Captions**: low band by default; `HIGH` lists the cards that go to the top band because their picture's subject sits low (`KhaamCaptions.place(id, "high")`). Choose them shot by shot on a test sheet (`tools/shoot-page.mjs` paints each card where it sits).
- **Sound**: `story3.js` lists the events (a dive, the door, the sit, the rise, the wind, the cloth, the dusk) with their reasons, on the same clock; `cues3.mjs` places them in the voice's pauses or on a word's edge (never inside a word) and writes `cues.json`; `finish.mjs` makes the sounds and mixes.

## A new story for look 3
1. Copy `film3.js` and `story3.js` from this folder into `<project>\.styles\<title>\code\world3d\`. The build runs `make.mjs` (the kit's layer and the sample's code into `<dir>\assets\look\`), then copies your folder over `<dir>\assets\look\`, then runs `cues3.mjs`, which reads your `story3.js` there.
2. In `film3.js` change, in this order: the people (`SAL`, `SM`, `salem(t)`, `grandpa(t)`: who is where, when they turn, sit or look up); the camera keys (one key at each place the story goes, each timed with the clock to its line and key word; test the path on a sheet before anything else); the look channels (where it is hot or cool, where the air shows, dusk or not); `HIGH` (after a test sheet with the captions). Keep `mount`, `renderAt`, `info`, `pose` and the exports as they are: the page and the checks call them.
3. In `story3.js` list the events a sound helps, each with its reason; time them with the same clock (`w`, `we`, `on`, `mix`, `ls`) and the pauses (`gapNear(t, reach)`), so they move with a new take. Aim for 30+ sounding cues and never 8 s without one.
4. Test: `node make.mjs --dir <dir>`, then `tools/shoot-page.mjs --probe` (the camera-in-prop check over the whole film, below; its `ready` line also names any camera key inside a solid) with a handful of moments, then a 1 s spread of the whole film, then the render. A test shot is a heavy job: one at a time on the machine, never beside a render. To prove the clock, read every key's time on your take and on a copy re-timed with `voice.mjs tighten --slower 1`: each key stays on its word and every rail stays in order.

## A new place
The quarter by the sea (`w3d-fareej.js`, `W3D.Fareej`) is one set, not the only one. A place is a module `{build(E, opts)}` returning the set's fields (`root`, `anchors`, `spots`, `update(t, o)`, `groundY(x, z)`, and for the barjeel story `HERO`, `ROOM`, `DOOR`, `TW`, `barjeel`, `houses`, `palms`, `lights`; `solidAt(p, o)` too, so `mount` can warn a camera off its solids); pass it as `W3D.createWorld(canvas, {set: MyPlace})`. Today the quickest way is a copy of `w3d-fareej.js` under a new name with its layout changed: inside it are the pieces (`house()` with its rooms, roofs, doors and windows; `barjeel()`; `palm()`; the boats and the dhow; the lanes, the beach and the sea; the lamps that light at dusk), all built from `W3D.material(kind)` (plaster over coral stone, coral stone, carved wood, mangrove poles, palm-frond mats, sand, sea, sadu, clay), `W3D.geo` and `W3D.patch` (the light zones). Put the new place's code at the top of your `film3.js` (the page loads only the files `make.mjs` lists) and hand it to `createWorld`. The visible air (`w3d-fx.js`) follows a barjeel: a place without one simply has none. Build a big flat surface (a sea, a wide ground) as a graded grid (`seaGrid` in `w3d-fareej.js`: small cells near the action, longer ones far out), never as one huge quad: the lens's near plane is 5 cm, and a quad tens of kilometres wide comes out with its depth wrong by more than half a metre near the camera, so whatever lies a little under or over it (the sand under the shallow water) shows through it in single frames, a flicker.

## What the layer can and cannot show
- **Can**: an old Gulf quarter at any time of day (golden, late, dusk with lamps and stars, night), lit interiors with cool and warm light, sun shafts and dust, heat shimmer, haze and depth of field; one continuous camera through doors, rooms and over roofs, down onto a tower's open top (its roof cut away); visible air as ribbons (cool, warm, wrapping, through cloth); a wet cloth with drops; soft clay people that walk, sit, crouch, look up and stand in the wind; flat drawn people (look 2's cards) lit by the same world; the sea with lamp streaks at dusk.
- **Cannot (yet)**: faces in close-up (the clay heads read at mid and far distance only), hands that hold or use things, talking mouths, crowds, animals, cars or anything modern, water splashing or flowing, fire and smoke, readable text in the 3D picture (Arabic only in the HTML layer above), cuts between places (one camera; a cut is two films), interiors other than the majlis without building them, a place other than the quarter without a new set file.

## Arabic text and signs
Never in WebGL. Arabic goes in the HTML layer above the canvas (captions, signs). A sign in the world is a blank board in the set; place the HTML text over it from the camera's projection of its corners (`THREE.Vector3.project(world.camera.three)`).

## Shooting and timing
`node tools/shoot.mjs --out <dir> --views a,b@t --q best --fmt png|jpg [--seq name:t0:t1:fps] [--page lab.html]` (a heavy job: one at a time on the machine, never beside a render). It prints the build time and the render time per frame.

The page's console has no `toNonIndexed` warnings: neither the geometry helpers nor the set's merlons call it on geometry that is already non-indexed (fixed 2026-12-03). `shoot-page.mjs` and `shoot.mjs` list the page's console errors and warnings in their output (Puppeteer names a warning `warn`; before 2026-12-03 they listened for `warning` only and missed them).

**Two checks keep the camera out of the set.** The first runs by itself on every page: `mount` asks `world.solidAt` about each camera key and names a key inside a solid in `Film3.warn()` (§ Where the camera can go). The second is **the camera-in-prop check** (`tools/camprobe.js`, run by `node tools/shoot-page.mjs --page <dir>\index.html --out <dir> --probe`): it indexes the set's triangles near the camera's path and walks the whole film frame by frame without drawing, and prints every span where the camera passes through a surface between two frames (a wall, a prop, a palm frond, the tower's roof), comes closer than 0.15 m to one (the lens's near plane is 0.05 m), faces a surface closer than 1 m over most of the frame (a flat wall that names nothing), or stands inside a person's box; then the closest surface per line. Run it before every render of a new camera path: a 1 s sheet can miss a pass through a palm between two of its frames. On film 3 it indexes 9–18 thousand triangles and walks the 1334 frames in about 0.4 s; the shoot it rides on takes 10–15 s once the heavy slot is free.

Measured 2026-12-02 on the RTX 4080 SUPER (ANGLE D3D11) at 1080×1920, quality best:
- the page builds once in about 4 s (8 s when the PC is busy);
- a frame (scene, shadows, AO, sun shafts, haze, DOF, bloom, grade) takes 5–75 ms on the GPU; the first frame after a change of time takes 200–400 ms while the sky light is rebuilt;
- in a HyperFrames render (`npx --yes hyperframes@0.8.225 render --workers 1 --quality looks --browser-gpu`, GPU capture) a frame costs about 0.19 s on the wall clock, so a 47 s film (1413 frames) captures in about 4.5 minutes. The page `make.mjs` writes is the template: a root `data-composition-id`, `window.__hf.buildReady["khaam-styles-world3d"]`, and `hf-seek` drawing `Film3.renderAt(t)` then the captions.
- film 3 (2026-12-03, 44.443 s, 1334 frames, the PC shared with other renders): 3 min 14 s in HyperFrames (`--workers 1 --quality looks --browser-gpu`, capture by drawElement on the hardware GPU, 0.14 s a frame), 164 MB before the finish step; the later renders of the same film took 2 min 42 s to 3 min 5 s (about 190 MB). **Always pass `--browser-gpu`** for this layer: it is WebGL with an 8K shadow map, ray-marched shafts and DOF.

*English footer: the README of the world3d layer: files, coordinates, where the camera can go (every solid's numbers and world.solidAt), the createWorld/frame API with every option, the spot and anchor names, the light rig, the flat character planes for look 2, the clay people, the visible air, how look 3's film is built on the voice's clock and where its camera may go, a new story, Arabic text in the HTML layer, the shooting tool, the camera-in-prop check, and the measured times.*
