/* ORIGIN EMPIRE — painted variant ("hand-painted anime" look).
   Single source of truth for the painted palette, outline weights and light presets.
   Warmer and more colourful than v1, but the channel's navy and gold stay the anchors:
   night scenes lean navy, the protagonist keeps a gold rim, light sources are gold. */
import { C } from "../brand";
import { alpha, mix, P as P1, useUid, clamp, pulse, lerp, ramp, layerTransform, FRAME } from "../library/style";
import type { Camera, Light } from "../library/style";

export { C, alpha, mix, useUid, clamp, pulse, lerp, ramp, layerTransform, FRAME };
export type { Camera, Light };

/* ---------- painted palette (warm, colourful; brand navy/gold kept as anchors) ---------- */
export const W = {
  // brand anchors
  navy: C.navy,
  gold: C.gold,
  bronze: C.bronze,
  ivory: C.ivory,
  // paper & cream
  paper: "#F2E8D5",
  cream: "#F7EEDC",
  creamShade: "#E3D2B4",
  // skies
  skyDeep: "#3F72A8",
  sky: "#6FA3D0",
  skyLight: "#A9CDE6",
  skyPale: "#DCEBEF",
  horizon: "#F3E4C6",
  // clouds
  cloud: "#FFF9EE",
  cloudShade: "#9EB0CE",
  cloudShadeWarm: "#D9B9A8",
  // sunset
  peach: "#F4C08F",
  orange: "#E8935A",
  ember: "#D06F4A",
  rose: "#D88E86",
  plum: "#7A5C88",
  dusk: "#4F4D7E",
  // night (navy family)
  nightDeep: "#0E1628",
  night: "#18264A",
  nightMid: "#26386A",
  nightLift: "#3C5187",
  moon: "#E9EEDF",
  moonGlow: "#B7C9E0",
  // greens
  leafDark: "#3E6748",
  leaf: "#5F8F55",
  leafLight: "#9DBE6E",
  moss: "#7E9A5A",
  // woods & interiors
  woodDeep: "#4E3326",
  wood: "#7C5236",
  woodMid: "#9E6D45",
  woodLight: "#C2915F",
  plaster: "#EAD9B8",
  plasterShade: "#C9AF8A",
  teal: "#4F8A8B",
  tealDark: "#2F5E66",
  brick: "#B4664A",
  concrete: "#A9A49A",
  concreteDark: "#7D786F",
  steelBlue: "#6C87A3",
  steelDark: "#40566E",
  beige: "#E3D3AE",
  beigeShade: "#BCA67F",
  // characters
  skin: "#F2C9A4",
  skinShade: "#D99E7E",
  skinDeep: "#B9805E",
  skinDeepShade: "#946049",
  blush: "#E8907C",
  hairDark: "#2E2522",
  hairBrown: "#6A4430",
  hairAuburn: "#8A4F2E",
  hairGrey: "#B9B6B0",
  denim: "#4C6A92",
  // lines
  ink: "#2B2230",
  inkSoft: "#4A3C46",
  // cel shadow tint (cool lavender), mixed into a colour to get its one shadow tone
  celTint: "#4E4A7A",
} as const;

/** v1-compatible palette (same keys as ../library P) with warmer painted values.
    Scenes use it for rim colours such as P.goldGlow. */
export const P: { [K in keyof typeof P1]: string } = {
  ...P1,
  void: mix(C.navy, "#000000", 0.5),
  ivory: W.cream,
  ivoryDim: W.creamShade,
  gold: "#D7A54E",
  goldLight: "#EDC77E",
  goldGlow: "#FBE3A8",
  goldDeep: "#B9853C",
  bronze: "#94673A",
  skin: W.skin,
  skinShade: W.skinShade,
  skinDeep: W.skinDeep,
  hairDark: W.hairDark,
  hairBrown: W.hairBrown,
  hairGrey: W.hairGrey,
  denim: W.denim,
  wood: W.wood,
  woodLight: W.woodLight,
  woodDark: W.woodDeep,
  beige: W.beige,
  beigeShade: W.beigeShade,
};

/* ---------- outline / brush weights (frame px at scale 1) ---------- */
export const SW = {
  hair: 0.9,
  fine: 1.4,
  /** character outline */
  ink: 2.6,
  detail: 2,
  line: 3,
  bold: 5,
  /** painted set lines (window frames, furniture edges) */
  set: 2.2,
} as const;

/** the one cel-shadow tone of a colour */
export const cel = (c: string, k = 0.36) => mix(c, W.celTint, k);
/** outline colour derived from a fill (coloured line art, like hand-inked cels) */
export const inkOf = (c: string) => mix(c, W.ink, 0.78);

/* ---------- light presets ---------- */
export const LIGHT: Record<Light, { skyTop: string; skyMid: string; skyLow: string; key: string; ambient: string; haze: string; cloud: string; cloudShade: string; shade: number }> = {
  day: { skyTop: W.skyDeep, skyMid: W.sky, skyLow: W.horizon, key: W.cream, ambient: W.skyLight, haze: W.skyPale, cloud: W.cloud, cloudShade: W.cloudShade, shade: 0 },
  dusk: { skyTop: W.dusk, skyMid: W.rose, skyLow: W.peach, key: W.orange, ambient: W.plum, haze: W.peach, cloud: "#FBDDB8", cloudShade: "#9A7698", shade: 0.12 },
  night: { skyTop: W.nightDeep, skyMid: W.night, skyLow: W.nightLift, key: W.moonGlow, ambient: W.night, haze: W.nightLift, cloud: "#5F739E", cloudShade: "#24335C", shade: 0.4 },
};
export const lightMix = (light: Light, day: string, dusk: string, night: string) => (light === "day" ? day : light === "dusk" ? dusk : night);
