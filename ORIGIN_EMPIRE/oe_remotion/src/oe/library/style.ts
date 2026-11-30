/* ORIGIN EMPIRE motion-graphics library — single source of truth for colour, line and light.
   Every colour used by the library is derived from the six brand tokens in ../brand.ts. */
import { useId } from "react";
import { interpolate } from "remotion";
import { C } from "../brand";

export { C };

/* ---------- colour maths (palette derivation only) ---------- */
const toRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (r: number[]) => "#" + r.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
/** linear mix of two hex colours (t=0 → a, t=1 → b) */
export const mix = (a: string, b: string, t: number) => {
  const x = toRgb(a);
  const y = toRgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
};
/** hex colour with alpha (0..1) */
export const alpha = (c: string, a: number) => c.slice(0, 7) + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, "0");
const BLACK = "#000000";

/* ---------- palette: brand tokens + derived tints / shades ---------- */
export const P = {
  // base (midnight navy family)
  void: mix(C.navy, BLACK, 0.62),
  ink: mix(C.navy, BLACK, 0.42),
  night: mix(C.navy, BLACK, 0.2),
  navy: C.navy,
  navyLift: mix(C.navy, C.steel, 0.22),
  navyMid: mix(C.navy, C.steel, 0.45),
  charcoal: C.charcoal,
  charcoalLift: mix(C.charcoal, C.steel, 0.2),
  // secondary (steel)
  steelDeep: mix(C.steel, C.navy, 0.55),
  steelDark: mix(C.steel, C.navy, 0.3),
  steel: C.steel,
  steelLight: mix(C.steel, C.ivory, 0.35),
  mist: mix(C.steel, C.ivory, 0.62),
  // light
  ivoryDim: mix(C.ivory, C.steel, 0.28),
  ivory: C.ivory,
  // accent
  gold: C.gold,
  goldLight: mix(C.gold, C.ivory, 0.45),
  goldGlow: mix(C.gold, C.ivory, 0.7),
  goldDeep: mix(C.gold, C.bronze, 0.55),
  bronze: C.bronze,
  bronzeDeep: mix(C.bronze, C.charcoal, 0.5),
  // materials (still brand-derived)
  wood: mix(C.bronze, C.charcoal, 0.6),
  woodLight: mix(C.bronze, C.charcoal, 0.3),
  woodDark: mix(C.bronze, C.charcoal, 0.8),
  brick: mix(C.bronze, C.steel, 0.35),
  brickDark: mix(mix(C.bronze, C.steel, 0.35), C.navy, 0.45),
  concrete: mix(C.steel, C.charcoal, 0.45),
  beige: mix(C.ivory, C.bronze, 0.22), // 70s/90s plastics
  beigeShade: mix(C.ivory, C.bronze, 0.5),
  skin: mix(C.ivory, C.bronze, 0.4),
  skinShade: mix(C.ivory, C.bronze, 0.72),
  skinDeep: mix(C.bronze, C.charcoal, 0.25),
  denim: mix(C.steel, C.navy, 0.18),
  hairDark: mix(C.charcoal, BLACK, 0.25),
  hairBrown: mix(C.bronze, C.charcoal, 0.62),
  hairGrey: mix(C.steel, C.ivory, 0.5),
} as const;

/* ---------- line weights (in 1920×1080 frame px at scale 1) ---------- */
export const SW = {
  hair: 0.75, // finest details (fold lines on characters)
  fine: 1.25,
  detail: 2,
  line: 3,
  bold: 5,
} as const;

/* ---------- light presets ---------- */
export type Light = "day" | "dusk" | "night";
export const LIGHT: Record<Light, { skyTop: string; skyMid: string; skyLow: string; ambient: string; key: string; haze: string; shade: number }> = {
  day: { skyTop: mix(C.steel, C.ivory, 0.35), skyMid: mix(C.steel, C.ivory, 0.62), skyLow: mix(C.ivory, C.gold, 0.12), ambient: mix(C.steel, C.ivory, 0.15), key: C.ivory, haze: C.ivory, shade: 0.15 },
  dusk: { skyTop: mix(C.navy, C.steel, 0.35), skyMid: mix(C.steel, C.bronze, 0.45), skyLow: mix(C.gold, C.ivory, 0.25), ambient: mix(C.navy, C.bronze, 0.3), key: C.gold, haze: mix(C.gold, C.ivory, 0.45), shade: 0.35 },
  night: { skyTop: mix(C.navy, BLACK, 0.45), skyMid: C.navy, skyLow: mix(C.navy, C.steel, 0.35), ambient: C.navy, key: C.steel, haze: mix(C.steel, C.navy, 0.3), shade: 0.55 },
};

/* ---------- shadows ---------- */
export const SHADOW = {
  ambient: { color: P.void, opacity: 0.5 },
  contact: { color: P.void, opacity: 0.55 },
  /** CSS drop shadow for HTML layers */
  css: `drop-shadow(0 18px 30px ${alpha(P.void, 0.55)})`,
} as const;

/* ---------- camera / parallax ---------- */
export type Camera = { x?: number; y?: number; zoom?: number };
/** depth: 0 = infinitely far (does not move), 1 = character plane, >1 = foreground */
export const layerTransform = (camera: Camera | undefined, depth: number) => {
  const x = camera?.x ?? 0;
  const y = camera?.y ?? 0;
  const z = camera?.zoom ?? 1;
  const s = 1 + (z - 1) * depth;
  return `scale(${s}) translate(${-x * depth}px, ${-y * depth}px)`;
};
/** depth of the plane characters stand on in every place */
export const CHARACTER_DEPTH = 1;

/* ---------- helpers ---------- */
/** unique, url()-safe id prefix for gradients inside a component */
export const useUid = (name: string) => name + useId().replace(/[^a-zA-Z0-9]/g, "");
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** smooth deterministic 0..1 pulse used for twinkles (period in frames) */
export const pulse = (frame: number, period: number, phase = 0) => 0.5 + 0.5 * Math.sin(((frame + phase) / period) * Math.PI * 2);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

export const FRAME = { w: 1920, h: 1080 } as const;
