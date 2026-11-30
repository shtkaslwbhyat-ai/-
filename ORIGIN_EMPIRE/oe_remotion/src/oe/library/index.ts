/* ORIGIN EMPIRE motion-graphics library — public API */
export * from "./style";
export { Rig, WALK } from "./characters/rig";
export type { RigProps, PoseName, Facing, View, HandShape, HairStyle, Look, Outfit, OutfitKind, ChairKind } from "./characters/rig";
export { Founder, Engineer, Executive, BoardMember, Worker, Audience, AudienceRows, workerLook } from "./characters/cast";
export type { CharacterProps, FounderEra } from "./characters/cast";
export * from "./props/objects";
export { Layer, Grade, Glow, Beam, Dust, Sky, Clouds, Skyline, perspective } from "./places/common";
export type { PlaceProps } from "./places/common";
export { Boardroom, BOARDROOM_SEATS, BOARDROOM_SPOTS } from "./places/Boardroom";
export { Corridor, corridorSpot } from "./places/Corridor";
export { CityNight, CityVista } from "./places/CityNight";
export { Office1997 } from "./places/Office1997";
export { Stage, STAGE_SPOT, STAGE_SCREEN } from "./places/Stage";
export { Garage } from "./places/Garage";
export { SuburbHouse, SUBURB_SIDEWALK } from "./places/SuburbHouse";
export { Campus } from "./places/Campus";
export { Workshop, WORKSHOP_SPOT } from "./places/Workshop";
export { Gallery, GALLERY_FRAMES, GALLERY_INDEX } from "./Gallery";
