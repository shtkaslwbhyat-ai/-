/* «ستايلات خام» — where a sound may start, for Node (ES modules). The rule itself lives in cues.js (one file for the
 * browser and Node); this file only re-exports it, so `import { placeCue, placeAll, snap, FAMILY } from "./cues.mjs"`
 * keeps working.
 *   placeCue(t, "hit", STORY) -> { t, family, onset, move_frames, where }   (see cues.js; also snap, isAllowed, nearest)
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const C = require("./cues.js");
export const FAMILY = C.FAMILY, placeCue = C.placeCue, placeAll = C.placeAll, snap = C.snap, isAllowed = C.isAllowed, nearest = C.nearest;
/* English footer: the ES-module door to the shared cue placement of «ستايلات خام» (cues.js). */
