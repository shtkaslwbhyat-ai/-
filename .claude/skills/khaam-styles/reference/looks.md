# The three looks, line by line («ستايلات خام»)

The words and the voice are the same in every look; the picture is not. This page is what each look gives a line,
how fast it cuts, and what it can draw today. The same facts, as data with `use_when`, are in `looks.json`; the
beats are in `beats.json`.

| Look | Folder | Leans on | Use when the story is about | Rhythm |
|---|---|---|---|---|
| **مسطح** (flat 2D cartoon) | `kit/flat/` | the mechanism: the thing cut open, parts, arrows, a counter, a card that turns it | something from the inside: the body, a machine, a building | each part lands on its word; one framing a line with a move into it |
| **شخصيات في عالم 3D** (2D characters in a 3D world) | `kit/paper3d/` | faces and reactions (sweats, wonders, smiles), with the world's light and shade on them | people in a situation | a new shot about every second, on the faces |
| **3D كامل** (full 3D in a rich world) | `kit/world3d/` | the place: stone, wood, sunlight, one camera that keeps moving | a place, or why an old thing was built the way it was | one continuous camera from the first second to the last |

## What each look shows, beat by beat (the sample's choices)
| Beat | مسطح | شخصيات في عالم 3D | 3D كامل |
|---|---|---|---|
| 1 hook | the house in section under a big sun, the thermometer climbs to ٤٩, every room hot; on «باردة» one room turns blue | the quarter in the heat haze, Salem wipes his sweat, his eyes on a door with cool blue light | high over the quarter, the sea behind in haze; the camera comes down toward a house with a square tower |
| 2 who | Salem lands on the terrace, wipes his sweat, runs into the room under the tower | Salem comes in through the door, the light from the door falls on him, his shadow on the floor | the camera follows Salem from the door into the shaded room |
| 3 felt | he sits; blue arrows come down on his head; on «من فوق؟» he looks up | his cap and the hem of his thobe move in the air; his face relaxes, then wonders, and he looks up | the camera looks up from Salem to the opening in the ceiling, the tower from below |
| 4 the part | a card: the tower from outside turns half a round, its four openings counted ١ ٢ ٣ ٤, its name | the grandfather on the roof beside the tower, proud, pointing at it | the camera rises out of the tower from its top: the whole tower, the quarter and the sea |
| 5 step 1 | wind lines from the sea hit the opening that faces them and turn down the shaft | the grandfather's ghutra flaps, the sea behind him | ribbons of air fly in from the sea into the opening, the camera following them |
| 6 step 2 | a card from above: two walls as an X, four shafts, the windward one blue with the air going down | Salem below looks up into the tower: the two walls and the light coming down | the camera dives down the shaft with the ribbons of air |
| 7 the loop | the other shafts turn warm with the air coming up; the full circle in the section | the grandfather shows it with his hands (one going down, one going up), Salem nods | the camera turns to see the hot air shimmer as it leaves the back openings |
| 8 the extra | a wet cloth drops into the opening and drips; the thermometer falls | the grandfather hangs the cloth, drops fall, Salem smiles | close on a cloth fluttering in the opening, the drops catching the light |
| 9 payoff + question | night: the house calm and blue, a shooting star, the two places to sleep | night: Salem asleep under the tower, the grandfather on the roof under the stars | the camera goes back up and out of the quarter at dusk; the one move ends on a wide shot |

A new story writes its own row of `show` for each line in the plan, in Arabic, in this spirit: flat shows **how it
works**, characters show **who feels it**, full 3D shows **where it is**.

## What each look can draw today (be honest in the plan)
- **مسطح:** anything Claude draws in code with the kit (`kit/flat/README.md`): places, parts, arrows, cards, a
  thermometer or any gauge, and the kit's people (a man in a thobe and a plain ghutra, an elder, a boy, a girl, a woman
  in an abaya, a man in a shirt) with poses (walk, run, sit, point, look up, wipe the brow, sleep). A new story writes
  its own `set.js` and `film.js` (most of the work of a new story is here).
- **شخصيات في عالم 3D** and **3D كامل:** their world is an old Gulf quarter by the sea (lanes, coral-stone houses, a
  majlis, a roof with a barjeel, palms, boats, the sea, day to night), built in code with three.js. A story set in a
  place like it fits; a story set somewhere else needs that place built first (a big job: say so in the plan, and offer
  the flat look for it). Each look's own `README.md` says how a new story is written for it.

## Measured (the build PC, 2026-12-02, one render worker, the PC shared with other renders)
| What | Number | How it was measured |
|---|---|---|
| Flat film, 44.4 s | rendered in 1 min 55 s; sound, mix and checks about 1 min | HyperFrames 0.8.225 render log; finish.mjs, PC clock |
| Flat film's sounds | 40 cues, 0 inside a word, the longest stretch without one 2.6 s | finish.mjs `report.json`, the cues checked on the voice stem |
| Flat board, 9 stills | rendered in 16 s | build.mjs board, the planned clock |
| Characters-in-3D board / full-3D board, 9 stills each | 34 s / 35 s | build.mjs board from the installed zip, the planned clock (2026-12-03) |
| Characters-in-3D film, 44.4 s, render | 2 min 54 s (1,334 frames) | its render log |
| Characters-in-3D film, 44.4 s | 34 cues, 0 inside a word, 22 shots | its `report.json` and the film's shot table |
| Full-3D film, 44.4 s, render | 3 min 14 s (1,334 frames, 0.14 s a frame on the graphics card); sound and checks 22 s | its render log, PC clock (2026-12-03) |
A slower computer can take twice as long; the full-3D look is the slowest (its world takes seconds to build before the
first frame).

*English footer: the three looks of «ستايلات خام» side by side: what each leans on, when to use it and its rhythm;
the sample's picture for each of the nine beats in each look; what each look can draw today (the flat kit draws any
place in code, the two 3D looks have one rich world, an old Gulf quarter by the sea); and the measured render and
sound numbers with how they were measured.*
