/* ORIGIN EMPIRE motion-graphics library — PAINTED variant ("hand-painted anime" look).
   Drop-in replacement for ../library: same names, same props. Swap `from "./library"` → `from "./library_painted"`. */
export * from "./style";
export { Rig, WALK } from "./characters/rig";
export type { RigProps, PoseName, Facing, View, HandShape, HairStyle, Look, Outfit, OutfitKind, ChairKind } from "./characters/rig";
export { Founder, Engineer, Executive, BoardMember, Worker, Audience, AudienceRows, workerLook } from "./characters/cast";
export type { CharacterProps, FounderEra } from "./characters/cast";
export { BrushDefs, PaperGrain, PaintGrade, Wash, Cumulus, CloudStreaks, PaintedSky, Glow, Ray, Motes, F } from "./texture";
export { Layer, perspective, PaintedCity, PChair, PPlant, PMonitor, PLamp, PPapers } from "./places/common";
export type { PlaceProps } from "./places/common";
export { Boardroom, BOARDROOM_SEATS, BOARDROOM_SPOTS } from "./places/Boardroom";
export { Corridor, corridorSpot } from "./places/Corridor";
export { CityNight, CityVista } from "./places/CityNight";
export { Office1997 } from "./places/Office1997";
export { Stage, STAGE_SPOT, STAGE_SCREEN } from "./places/Stage";
export { Garage } from "./places/Garage";
/* v1 props and helpers not restyled yet (still v1 look), re-exported for import compatibility */
export * from "../library/props/objects";
export { Grade, Beam, Dust, Sky, Clouds, Skyline } from "../library/places/common";
/* not yet repainted: v1 versions re-exported so scenes importing them still compile */
export { SuburbHouse, SUBURB_SIDEWALK, Campus, Workshop, WORKSHOP_SPOT } from "../library";
export { Gallery, GALLERY_FRAMES, GALLERY_INDEX } from "./Gallery";
