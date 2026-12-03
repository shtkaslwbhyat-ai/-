/* Painted-variant character rig: the v1 body and animation, restyled as hand-inked cels —
   soft coloured outlines, flat colour + ONE cel-shadow tone, simple anime faces (dot eyes, brow, tiny mouth).
   Types, WALK and pose behaviour are identical to ../../library/characters/rig so scenes can swap libraries. */
import React from "react";
import { useCurrentFrame } from "remotion";
import { cel, inkOf, mix, P, SW, W } from "../style";
import { WALK } from "../../library/characters/rig";
import type { ChairKind, Facing, HandShape, HairStyle, Look, Outfit, OutfitKind, PoseName, RigProps, View } from "../../library/characters/rig";

export { WALK };
export type { ChairKind, Facing, HandShape, HairStyle, Look, Outfit, OutfitKind, PoseName, RigProps, View };

/** anime proportions: slightly larger heads than v1 */
const HEAD_SCALE = 1.12;

/* ---------- pose data (side view; angles in degrees, forward = positive) ---------- */
type Limb = [number, number, number]; // shoulder|hip, elbow|knee, wrist|ankle
type PoseData = { lean: number; head: number; drop: number; nA: Limb; fA: Limb; nL: Limb; fL: Limb; nH: HandShape; fH: HandShape };

const POSES: Record<Exclude<PoseName, "walk">, PoseData> = {
  stand: { lean: 0, head: 0, drop: 0, nA: [-3, 8, 4], fA: [5, 12, 4], nL: [3, -3, 0], fL: [-4, -1, 5], nH: "relaxed", fH: "relaxed" },
  sit: { lean: -5, head: 2, drop: 100, nA: [10, 62, 18], fA: [6, 70, 10], nL: [88, -88, 0], fL: [92, -96, 4], nH: "relaxed", fH: "relaxed" },
  present: { lean: 2, head: -4, drop: 0, nA: [28, 78, -18], fA: [14, 56, 4], nL: [9, -5, -4], fL: [-9, -2, 11], nH: "open", fH: "open" },
  think: { lean: 3, head: 7, drop: 0, nA: [35, 160, 0], fA: [6, 34, 4], nL: [3, -3, 0], fL: [-5, -2, 7], nH: "fist", fH: "relaxed" },
};

const walkPose = (t: number): PoseData => {
  const s = Math.sin(t);
  const legN = (ph: number): Limb => {
    const sp = Math.sin(ph);
    const hip = 24 * sp;
    const knee = -(5 + 44 * Math.pow(Math.max(0, Math.cos(ph - 0.35)), 1.6));
    const footGlobal = 0.12 * (hip + knee) + (sp < 0 ? 14 * sp : 0);
    return [hip, knee, footGlobal - (hip + knee)];
  };
  return {
    lean: 4,
    head: -2 + 1.2 * Math.cos(2 * t),
    drop: 7 * s * s,
    nL: legN(t),
    fL: legN(t + Math.PI),
    nA: [-20 * s, 12 + 18 * Math.max(0, -s), 2],
    fA: [20 * s, 12 + 18 * Math.max(0, s), 2],
    nH: "relaxed",
    fH: "relaxed",
  };
};

const lerpLimb = (a: Limb, b: Limb, t: number): Limb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const blendPose = (a: PoseData, b: PoseData, t: number): PoseData => ({
  lean: a.lean + (b.lean - a.lean) * t,
  head: a.head + (b.head - a.head) * t,
  drop: a.drop + (b.drop - a.drop) * t,
  nA: lerpLimb(a.nA, b.nA, t),
  fA: lerpLimb(a.fA, b.fA, t),
  nL: lerpLimb(a.nL, b.nL, t),
  fL: lerpLimb(a.fL, b.fL, t),
  nH: t < 0.5 ? a.nH : b.nH,
  fH: t < 0.5 ? a.fH : b.fH,
});
const poseAt = (name: PoseName, frame: number, speed: number) =>
  name === "walk" ? walkPose(((frame * speed) / WALK.cycleFrames) * Math.PI * 2) : POSES[name];

/* ---------- geometry helpers ---------- */
/** tapered limb along +y; front (+x) side gets a soft bulge */
const limbPath = (L: number, a: number, b: number, f = 0) =>
  `M ${-a / 2} 0 C ${-a / 2 - 0.5} ${L * 0.4} ${-b / 2} ${L * 0.72} ${-b / 2} ${L} A ${b / 2} ${b / 2} 0 0 0 ${b / 2} ${L} C ${b / 2 + f * 0.6} ${L * 0.62} ${a / 2 + f} ${L * 0.3} ${a / 2} 0 A ${a / 2} ${a / 2} 0 0 0 ${-a / 2} 0 Z`;
const limbShade = (L: number, a: number, b: number) =>
  `M ${-a / 2} 0 C ${-a / 2 - 0.5} ${L * 0.4} ${-b / 2} ${L * 0.72} ${-b / 2} ${L} L ${-b / 2 + b * 0.38} ${L} C ${-b * 0.1} ${L * 0.6} ${-a * 0.12} ${L * 0.3} ${-a / 2 + a * 0.38} 0 Z`;
const limbLight = (L: number, a: number, b: number, f = 0) =>
  `M ${a / 2 - a * 0.22} ${a * 0.1} C ${a * 0.2 + f * 0.6} ${L * 0.3} ${b * 0.2} ${L * 0.62} ${b / 2 - b * 0.22} ${L - 1} L ${b / 2} ${L - 1} C ${b / 2 + f * 0.6} ${L * 0.62} ${a / 2 + f} ${L * 0.3} ${a / 2} ${a * 0.1} Z`;

const HAND: Record<HandShape, { palm: string; thumb: string; lines: string[] }> = {
  relaxed: {
    palm: "M -6 0 C -7.5 8 -7.2 16 -4.8 22.5 C -2.6 27.2 2.8 27.4 4.6 22.6 C 6.2 17.6 6.6 9 6 0 Z",
    thumb: "M 4.2 3 C 9.4 6 10.8 11.4 9.4 15.4 C 8.4 17.6 5.6 17 5.6 14.2 C 5.6 11.2 5 8.2 3.6 6 Z",
    lines: ["M -1.5 17 L -1.2 24", "M 1.8 16.5 L 2 24"],
  },
  open: {
    palm: "M -6 0 C -7.5 9 -7.6 19 -5.8 27.5 C -4.6 31.4 3.4 31.6 4.6 27.4 C 6 20 6.6 10 6 0 Z",
    thumb: "M 4 3.5 C 10.5 4.5 14.5 8.6 15 13 C 15.2 15.4 12.6 15.8 11.6 13.8 C 10 10.8 7 9 3.8 8 Z",
    lines: ["M -3.2 17 L -3.2 29", "M -0.2 16.5 L 0 30", "M 2.6 17 L 2.8 29"],
  },
  point: {
    palm: "M -6 0 C -7.8 7 -7.4 14 -4.4 17.6 C -1 20.4 4.4 19.6 6 15.4 L 6 0 Z",
    thumb: "M 1.4 14 L 2.2 31 C 2.4 33.2 5.6 33.2 5.8 31 L 6.2 13 Z",
    lines: ["M -4 14 C -2 16 0 16.4 1.4 15.6"],
  },
  fist: {
    palm: "M -6 0 C -8 7 -7.6 14.5 -4.6 18 C -1 21 4.6 20 6.4 15.8 C 7.4 12.4 7 6 6 0 Z",
    thumb: "M 5 5.4 C 8.6 7.4 8.8 12 6.2 14.2 C 4 15.4 2.2 13.6 3.4 11.6 C 4.4 10 4.2 8 3.4 6.8 Z",
    lines: ["M -5 11.5 C -2 13.4 1 13.4 3 12.6", "M -4.4 15.4 C -1.6 17 1.4 17 3 16.2"],
  },
};

/* ---------- head & hair (side view, head-centre local, facing +x) ---------- */
const HEAD = "M -21 -6 C -22 -24 -8 -32 5 -31 C 18 -30 25 -19 25 -5 C 25 3 26 7 26.5 11 C 26 20 20 28 10 29.5 C 3 30.5 -4 27 -8 22 C -16 15 -20 6 -21 -6 Z";
const HEAD_SHADE = "M -21 -6 C -20 6 -16 15 -8 22 C -4 26 0 28.5 4 29.6 C -5 22 -11 10 -11 -4 C -11 -14 -6 -22 2 -27 C -12 -26 -21 -18 -21 -6 Z";

const HAIR_SIDE: Record<HairStyle, { d: string; strands?: string[] }> = {
  short: {
    d: "M -22.5 -2 C -25.5 -23 -12 -35.5 4 -34.5 C 18.5 -33.5 27 -24 26.5 -11.5 C 22 -16.5 15.5 -19.5 8 -18.5 C 2 -17.5 -2 -12 -5.5 -4 C -7.5 2 -9.5 8 -12 12.5 C -18.5 10.5 -22.5 4.5 -22.5 -2 Z",
    strands: ["M 20 -27 C 12 -24 4 -23 -6 -24", "M -14 -22 C -16 -14 -17 -6 -16 4"],
  },
  swept: {
    d: "M -22.5 0 C -26.5 -24 -11 -39 8 -38.5 C 23 -38 31.5 -27 28 -13.5 C 24.5 -18.5 18 -21.5 10 -20.5 C 2 -19.5 -1 -12 -5 -4 C -7 2 -9 8 -11.5 12.5 C -18.5 10.5 -23 6 -22.5 0 Z",
    strands: ["M 24 -30 C 14 -31 2 -30 -10 -26", "M 18 -24 C 8 -26 -4 -24 -14 -18"],
  },
  long70s: {
    d: "M -23.5 -2 C -27 -25 -12 -38 5 -37 C 21 -36 29.5 -25 28 -9.5 C 25 -14 19.5 -16.5 13.5 -16.5 C 9.5 -10 5 -2 3 8 C 1 18 -1 28 -5 35 C -14 33 -22 27 -24.5 17 C -25.5 10 -24.5 4 -23.5 -2 Z",
    strands: ["M 18 -28 C 6 -26 -6 -20 -14 -6", "M -18 -14 C -20 0 -19 14 -14 28", "M -6 -6 C -6 8 -7 20 -9 30"],
  },
  curly: { d: "" }, // drawn from circles
  receding: {
    d: "M -22.5 -2 C -23.5 -12 -19.5 -20 -12.5 -24.5 C -10 -16 -8 -8.5 -5.5 -2.5 C -7.5 3.5 -9.5 8.5 -12 12.5 C -18.5 10.5 -22.5 5 -22.5 -2 Z",
    strands: ["M -18 -14 C -19 -6 -18 2 -15 8"],
  },
  bun: {
    d: "M -22.5 0 C -25 -22 -11 -34.5 5 -33.5 C 19 -32.5 26.5 -23 26 -10 C 21 -16 14 -18.5 6 -17.5 C 0 -16 -3 -10 -6 -2 C -8 4 -10 9 -12.5 13 C -19 11 -22.5 6 -22.5 0 Z",
    strands: ["M 20 -26 C 8 -24 -4 -20 -14 -10"],
  },
  ponytail: {
    d: "M -22.5 0 C -25 -22 -11 -34.5 5 -33.5 C 19 -32.5 26.5 -23 26 -10 C 21 -16 14 -18.5 6 -17.5 C 0 -16 -3 -10 -6 -2 C -8 4 -10 9 -12.5 13 C -19 11 -22.5 6 -22.5 0 Z",
    strands: ["M 20 -26 C 8 -24 -4 -20 -14 -10"],
  },
  crop: {
    d: "M -21.5 -4 C -22.5 -22 -10 -33 4 -33 C 16 -32.5 23.5 -25 25 -16 C 21 -17.5 17 -17 13.5 -15 C 9 -13 4 -12 1 -9 L 1.5 2 C 0 3 -1.5 3 -2.5 1.5 L -4 -4 C -6 -2 -8 3 -11 10.5 C -17.5 8.5 -21.5 2.5 -21.5 -4 Z",
    strands: ["M 21 -24 C 12 -26 2 -25 -8 -22", "M -14 -18 C -16 -10 -17 -2 -15 6"],
  },
};
const CURLS_SIDE: [number, number, number][] = [
  [-19, -16, 9.5], [-13, -27, 10.5], [-1, -33, 10.5], [11, -32, 9.5], [21, -24, 8], [-22, -3, 8.5], [-18, 9, 7], [-8, -21, 10], [5, -24, 9], [14, -21, 6.5],
];
const BEARD = "M 26.3 5 C 27.6 16 23.5 27.5 12.5 31.5 C 4 34 -4 30.5 -9 22.5 C -7 18 -5.5 14 -4.5 10 C -0.5 13.5 5.5 15 11.5 13.8 C 17.5 12.4 22.5 9.4 26.3 5 Z";

/* ---------- tone helpers ---------- */
type Tone = {
  /** base colour after scene shade (or the silhouette colour) */
  c: (col: string, extra?: number) => string;
  /** the single cel-shadow tone of an (already toned) colour */
  sh: (toned: string) => string;
  /** outline colour for an (already toned) fill; "none" for silhouettes */
  ink: (toned: string) => string;
  flat: boolean;
  detail: number;
  lw: number;
};
const makeTone = (silhouette: string | undefined, shade: number, outline = true): Tone => ({
  c: (col, extra = 0) => (silhouette ? silhouette : mix(col, W.nightDeep, Math.min(0.85, shade * 0.9 + extra * 0.55))),
  sh: (toned) => (silhouette ? silhouette : cel(toned)),
  ink: (toned) => (silhouette || !outline ? "none" : inkOf(toned)),
  flat: !!silhouette,
  detail: silhouette ? 0 : 1,
  lw: SW.ink,
});
/** outline-only overlay of a shape (drawn after its shading so the line stays crisp) */
const Ink: React.FC<{ d: string; t: Tone; col: string; w?: number }> = ({ d, t, col, w }) =>
  t.flat ? null : <path d={d} fill="none" stroke={t.ink(col)} strokeWidth={w ?? t.lw} strokeLinejoin="round" strokeLinecap="round" />;

/* ---------- limb renderers ---------- */
const Shaded: React.FC<{ d: string; shade: string; light?: string; fill: string; t: Tone }> = ({ d, shade, light, fill, t }) => (
  <>
    <path d={d} fill={fill} />
    {t.detail ? <path d={shade} fill={t.sh(fill)} /> : null}
    {t.detail && light ? <path d={light} fill={W.cream} opacity={0.12} /> : null}
    <Ink d={d} t={t} col={fill} />
  </>
);

const Hand: React.FC<{ shape: HandShape; fill: string; t: Tone; shadeCol: string }> = ({ shape, fill, t }) => {
  const h = HAND[shape];
  return (
    <g>
      <path d={h.palm} fill={fill} />
      <Ink d={h.palm} t={t} col={fill} w={t.lw * 0.8} />
      <path d={h.thumb} fill={fill} />
      <Ink d={h.thumb} t={t} col={fill} w={t.lw * 0.8} />
      {t.detail
        ? h.lines.map((l) => <path key={l} d={l} stroke={t.ink(fill)} strokeWidth={SW.hair} strokeLinecap="round" fill="none" opacity={0.7} />)
        : null}
    </g>
  );
};

const Arm: React.FC<{ limb: Limb; look: Look; hand: HandShape; t: Tone; far?: boolean }> = ({ limb, look, hand, t, far }) => {
  const o = look.outfit;
  const ex = far ? 0.28 : 0;
  const sleeve = t.c(o.top, ex);
  const skin = t.c(look.skin, ex);
  const rolled = o.kind === "shirt" && o.rolled;
  const forearmFill = rolled ? skin : sleeve;
  const cuff = o.kind === "suit" ? t.c(o.under ?? P.ivory, ex) : o.kind === "sweater" ? t.sh(t.c(o.top, ex)) : null;
  const fore = rolled ? limbPath(70, 15, 11, 1) : limbPath(70, 16, 12.5, 1);
  return (
    <g transform={`rotate(${-limb[0]})`}>
      <Shaded d={limbPath(80, 22, 17, 2)} shade={limbShade(80, 22, 17)} light={limbLight(80, 22, 17, 2)} fill={sleeve} t={t} />
      {t.detail ? <path d="M -4 62 C 0 66 4 66 7 63" stroke={t.ink(sleeve)} strokeWidth={SW.hair} fill="none" opacity={0.5} /> : null}
      <g transform={`translate(0 78) rotate(${-limb[1]})`}>
        {rolled ? (
          <>
            <path d={fore} fill={skin} />
            {t.detail ? <path d={limbShade(70, 15, 11)} fill={t.sh(skin)} /> : null}
            <Ink d={fore} t={t} col={skin} />
          </>
        ) : (
          <Shaded d={fore} shade={limbShade(70, 16, 12.5)} light={limbLight(70, 16, 12.5, 1)} fill={forearmFill} t={t} />
        )}
        {rolled ? <path d="M -8.5 4 L 8.5 4 L 8 16 C 2 18 -2 18 -8 16 Z" fill={sleeve} stroke={t.ink(sleeve)} strokeWidth={t.lw * 0.8} strokeLinejoin="round" /> : null}
        {cuff && !t.flat ? <rect x={-6.5} y={63} width={13} height={5} rx={2} fill={cuff} stroke={t.ink(cuff)} strokeWidth={SW.fine} /> : null}
        {o.accent && !far && !t.flat ? <rect x={-6.2} y={58} width={12.4} height={3.2} rx={1.4} fill={t.c(o.accent)} /> : null}
        <g transform={`translate(0 ${rolled ? 68 : 66}) rotate(${-limb[2]})`}>
          <Hand shape={hand} fill={skin} t={t} shadeCol={t.sh(skin)} />
        </g>
      </g>
    </g>
  );
};

const SHOE = "M -9.5 -3 C -10.5 5 -9.5 9 -7.5 11.6 L 25.5 11.6 C 30 11.6 31 7.6 28 4.8 C 22 1.6 12.5 0.2 8.5 -4.5 Z";
const Leg: React.FC<{ limb: Limb; look: Look; t: Tone; far?: boolean }> = ({ limb, look, t, far }) => {
  const o = look.outfit;
  const ex = far ? 0.3 : 0;
  const pants = t.c(o.pants, ex);
  const shoe = t.c(o.shoes, ex);
  return (
    <g transform={`rotate(${-limb[0]})`}>
      <circle r={19} cy={2} fill={pants} />
      <Shaded d={limbPath(104, 39, 24, 3)} shade={limbShade(104, 39, 24)} light={limbLight(104, 39, 24, 3)} fill={pants} t={t} />
      {t.detail ? <path d="M 4 70 C 8 80 9 90 8 98" stroke={t.ink(pants)} strokeWidth={SW.hair} fill="none" opacity={0.45} /> : null}
      <g transform={`translate(0 102) rotate(${-limb[1]})`}>
        <Shaded d={limbPath(96, 24, 17, 1)} shade={limbShade(96, 24, 17)} light={limbLight(96, 24, 17, 1)} fill={pants} t={t} />
        {t.detail ? <path d="M -9 14 C -4 18 2 18 8 14" stroke={t.ink(pants)} strokeWidth={SW.hair} fill="none" opacity={0.45} /> : null}
        <g transform={`translate(0 96) rotate(${-limb[2]})`}>
          <path d={SHOE} fill={shoe} />
          {t.detail ? <path d="M -8 10.2 L 28 10.2" stroke={t.sh(shoe)} strokeWidth={2.6} /> : null}
          <Ink d={SHOE} t={t} col={shoe} w={t.lw * 0.9} />
          <path d="M -9.6 -10 L 9.6 -10 L 9.8 -1 C 4 0.8 -4 0.8 -9.8 -1 Z" fill={pants} />
          {!t.flat ? <path d="M 9.8 -1 C 4 0.8 -4 0.8 -9.8 -1" fill="none" stroke={t.ink(pants)} strokeWidth={t.lw * 0.8} strokeLinecap="round" /> : null}
        </g>
      </g>
    </g>
  );
};

/* ---------- torso (side view; origin at hip joint, y up is negative) ---------- */
const Torso: React.FC<{ look: Look; t: Tone }> = ({ look, t }) => {
  const o = look.outfit;
  const top = t.c(o.top);
  const pants = t.c(o.pants);
  const jacket = o.kind === "suit";
  const hem = jacket ? 18 : -20;
  const body = `M -16 -134 C -4 -143 16 -143 24 -125 C 30.5 -108 29 -88 24.5 -70 C 21.5 -54 22 -36 22.5 ${hem - 6} L 22 ${hem} C 8 ${hem + 4} -12 ${hem + 4} -23.5 ${hem - 2} C -25 -40 -24 -60 -20.5 -78 C -18 -96 -24 -114 -16 -134 Z`;
  const shadeD = `M -16 -134 C -24 -114 -18 -96 -20.5 -78 C -24 -60 -25 -40 -23.5 ${hem - 2} C -18 ${hem} -14 ${hem + 1} -10 ${hem + 1} C -12 -50 -10 -100 -2 -138 C -8 -138 -12 -137 -16 -134 Z`;
  const PELVIS = "M -23 -30 L 22 -30 L 23 10 C 14 16 -8 18 -24 9 C -27 -4 -26 -18 -23 -30 Z";
  return (
    <g transform={`scale(${look.build * 1.1} 1)`}>
      {/* pelvis / trousers */}
      <path d={PELVIS} fill={pants} />
      {t.detail ? <path d="M -24 9 C -16 3 -14 -6 -15 -16 L -26 -14 C -27 -4 -26 4 -24 9 Z" fill={t.sh(pants)} /> : null}
      <Ink d={PELVIS} t={t} col={pants} />
      {/* belt (tucked shirts, turtleneck) */}
      {!jacket && o.kind !== "sweater" ? <rect x={-23.6} y={-27} width={46.4} height={6} rx={1.5} fill={t.c(W.woodDeep)} /> : null}
      {!jacket && o.kind !== "sweater" && !t.flat ? <rect x={16} y={-27.6} width={6} height={7} rx={1} fill={t.c(P.goldDeep)} /> : null}
      {/* garment */}
      <path d={body} fill={top} />
      {t.detail ? <path d={shadeD} fill={t.sh(top)} /> : null}
      {t.detail ? <path d="M 24 -125 C 30 -108 29 -88 24.5 -70 C 22 -58 21.5 -46 22 -36 L 19 -38 C 19 -58 25 -90 20 -124 Z" fill={W.cream} opacity={0.14} /> : null}
      {/* outfit details */}
      {o.kind === "turtleneck" && !t.flat ? (
        <>
          <path d="M 2 -126 C 8 -110 6 -96 4 -86" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.35} />
          <path d="M 20 -44 C 12 -40 4 -40 -4 -43" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.45} />
          <path d="M 21 -36 C 14 -33 6 -33 -2 -35" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.35} />
        </>
      ) : null}
      {o.kind === "suit" && !t.flat ? (
        <>
          <path d="M 8 -136 L 24 -126 L 27 -96 L 23 -70 L 20 -70 L 21 -98 Z" fill={t.c(o.under ?? P.ivory)} />
          <path d="M 21 -130 L 26.5 -126 L 27.4 -88 L 25 -80 L 22.5 -88 Z" fill={t.c(o.tie ?? P.bronze)} />
          <path d="M 8 -136 L 15 -110 L 12 -104 L 19 -98 L 21.5 -66" stroke={W.ink} strokeWidth={SW.fine} fill="none" opacity={0.6} />
          <path d="M 15 -110 L 12 -104 L 19 -98 Z" fill={P.void} opacity={0.18} />
          <circle cx={21.5} cy={-56} r={1.8} fill={P.void} opacity={0.6} />
          <circle cx={21.8} cy={-40} r={1.8} fill={P.void} opacity={0.6} />
          <path d="M 4 -14 L 19 -14" stroke={W.ink} strokeWidth={SW.fine} opacity={0.5} />
          <path d="M -22 -40 C -20 -20 -21 0 -23 15" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.5} />
          <path d="M 6 -100 C 10 -80 10 -60 8 -40" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.3} />
          {o.accent ? <path d="M 14 -96 L 20 -96 L 19 -92 L 15 -92 Z" fill={t.c(o.accent)} /> : null}
        </>
      ) : null}
      {o.kind === "shirt" && !t.flat ? (
        <>
          <path d="M 22.5 -122 C 25 -100 24 -70 21.5 -34" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.4} />
          {[-110, -92, -74, -56, -40].map((yy) => (
            <circle key={yy} cx={23 - (yy + 110) * 0.02} cy={yy} r={1.1} fill={P.void} opacity={0.4} />
          ))}
          <path d="M 8 -104 L 19 -104 L 19 -92 C 15 -90 11 -90 8 -92 Z" fill="none" stroke={W.ink} strokeWidth={SW.hair} opacity={0.4} />
          <path d="M 18 -42 C 10 -38 0 -38 -10 -42" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.4} />
          <path d="M -12 -120 C -6 -104 -6 -90 -10 -76" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.3} />
        </>
      ) : null}
      {o.kind === "sweater" && !t.flat ? (
        <>
          <path d="M -23 -26 L 22.5 -26 L 22.5 -16 C 8 -13 -12 -13 -23.5 -18 Z" fill={t.c(o.top, 0.12)} />
          {[-18, -10, -2, 6, 14].map((xx) => (
            <path key={xx} d={`M ${xx} -25 L ${xx} -15`} stroke={W.ink} strokeWidth={SW.hair} opacity={0.35} />
          ))}
          <path d="M 12 -134 L 20 -122 L 26 -128 Z" fill={t.c(o.under ?? P.ivoryDim)} />
          <path d="M 6 -110 C 10 -90 8 -70 4 -50" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.3} />
          <path d="M 20 -48 C 12 -44 2 -44 -8 -47" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.35} />
        </>
      ) : null}
      {o.kind === "open70s" && !t.flat ? (
        <>
          <path d="M 12 -136 L 26 -122 L 23 -104 Z" fill={t.c(look.skin)} />
          <path d="M 6 -138 L 18 -124 L 9 -116 L 2 -130 Z" fill={t.c(o.top, -0.1)} stroke={W.ink} strokeWidth={SW.hair} strokeOpacity={0.4} />
          <path d="M 24 -104 C 25 -80 23 -60 22 -34" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.4} />
          <path d="M 18 -42 C 10 -38 0 -38 -10 -42" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.4} />
          <path d="M -12 -120 C -6 -104 -6 -90 -10 -76" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.3} />
        </>
      ) : null}
      <Ink d={body} t={t} col={top} />
    </g>
  );
};

/* neck + head + hair, origin = neck pivot */
const Head: React.FC<{ look: Look; t: Tone; tilt: number }> = ({ look, t, tilt }) => {
  const skin = t.c(look.skin);
  const hair = t.c(look.hairColor);
  const h = HAIR_SIDE[look.hair];
  const turtle = look.outfit.kind === "turtleneck";
  const NECK = "M -3 4 L -4 -16 L 12 -16 L 13 4 Z";
  const TURTLE = "M -6 6 L -6.5 -9 C 2 -12 10 -12 15 -9 L 15.5 6 Z";
  const COLLAR = "M -4 2 L -3 -6 C 4 -4 10 -4 14 -7 L 16 2 Z";
  const collarCol = t.c(look.outfit.kind === "suit" ? (look.outfit.under ?? P.ivory) : look.outfit.top);
  const lineCol = t.flat ? "none" : mix(t.c(look.hairColor), W.ink, 0.55);
  const glassesCol = look.glasses ? t.c(look.glasses) : "none";
  return (
    <g>
      <path d={NECK} fill={t.sh(skin)} />
      <Ink d={NECK} t={t} col={skin} w={t.lw * 0.8} />
      {turtle ? (
        <>
          <path d={TURTLE} fill={t.c(look.outfit.top)} />
          <Ink d={TURTLE} t={t} col={t.c(look.outfit.top)} />
        </>
      ) : null}
      {turtle && !t.flat ? (
        <>
          <path d="M -6 -2 C 2 -5 10 -5 15.5 -2" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.45} />
          <path d="M -6 2.5 C 2 -0.5 10 -0.5 15.5 2.5" stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.35} />
        </>
      ) : null}
      {(look.outfit.kind === "suit" || look.outfit.kind === "shirt") && !t.flat ? (
        <>
          <path d={COLLAR} fill={collarCol} />
          <Ink d={COLLAR} t={t} col={collarCol} w={t.lw * 0.8} />
        </>
      ) : null}
      <g transform={`rotate(${tilt}) translate(4 -40) scale(${HEAD_SCALE})`}>
        {look.hair === "ponytail" ? (
          <path d="M -16 -16 C -30 -6 -32 14 -26 34 C -22 38 -18 34 -19 26 C -21 12 -18 -2 -10 -10 Z" fill={hair} stroke={t.ink(hair)} strokeWidth={t.lw * 0.8} />
        ) : null}
        {look.hair === "bun" ? <circle cx={-18} cy={-22} r={10} fill={hair} stroke={t.ink(hair)} strokeWidth={t.lw * 0.8} /> : null}
        <path d={HEAD} fill={skin} />
        {t.detail ? <path d={HEAD_SHADE} fill={t.sh(skin)} /> : null}
        <Ink d={HEAD} t={t} col={skin} w={t.lw * 0.85} />
        {/* ear */}
        <ellipse cx={-3.5} cy={3} rx={4.2} ry={6.6} fill={t.sh(skin)} stroke={t.ink(skin)} strokeWidth={t.flat ? 0 : SW.fine} />
        {/* face: simple anime profile — dot eye with a catch-light, soft brow, blush, tiny mouth */}
        {!t.flat ? (
          <g>
            <ellipse cx={15.5} cy={-1.5} rx={2.3} ry={3.6} fill={W.ink} />
            <circle cx={16.3} cy={-2.8} r={0.85} fill={W.cream} />
            <path d="M 10.5 -10.5 C 13.5 -12.2 17 -12.2 20 -10.8" stroke={lineCol} strokeWidth={1.7} fill="none" strokeLinecap="round" />
            <ellipse cx={13} cy={8} rx={5} ry={2.4} fill={W.blush} opacity={0.4} />
            {!look.beard ? <path d="M 18.5 16.2 C 20 16.8 21.4 16.7 22.8 15.8" stroke={mix(skin, W.ink, 0.6)} strokeWidth={1.3} fill="none" strokeLinecap="round" /> : null}
          </g>
        ) : null}
        {look.beard ? (
          <>
            <path d={BEARD} fill={hair} />
            <Ink d={BEARD} t={t} col={hair} w={t.lw * 0.8} />
          </>
        ) : null}
        {look.hair === "curly" ? (
          <g>
            <g fill={hair} stroke={t.ink(hair)} strokeWidth={t.lw * 0.8}>
              {CURLS_SIDE.map(([cx, cy, r], i) => (
                <circle key={i} cx={cx} cy={cy} r={r} />
              ))}
            </g>
            <g fill={hair}>
              {CURLS_SIDE.map(([cx, cy, r], i) => (
                <circle key={i} cx={cx} cy={cy} r={r - 1.4} />
              ))}
              <path d="M -22 4 C -24 -20 -10 -30 6 -30 C 16 -30 22 -24 24 -18 C 14 -20 4 -18 -4 -10 C -8 -2 -10 6 -12 12 Z" />
            </g>
            {!t.flat ? <path d="M -16 -20 C -10 -27 0 -29 8 -27" stroke={mix(hair, W.cream, 0.35)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.6} /> : null}
          </g>
        ) : (
          <>
            <path d={h.d} fill={hair} />
            <Ink d={h.d} t={t} col={hair} w={t.lw * 0.85} />
          </>
        )}
        {/* hair sheen: one soft highlight band (anime) */}
        {t.detail && look.hair !== "curly" && look.hair !== "receding" ? (
          <path d="M -12 -24 C -4 -29 6 -30 14 -27" stroke={mix(hair, W.cream, 0.4)} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.55} />
        ) : null}
        {t.detail && h.strands
          ? h.strands.map((sd) => <path key={sd} d={sd} stroke={t.ink(hair)} strokeWidth={SW.hair} fill="none" opacity={0.55} strokeLinecap="round" />)
          : null}
        {look.glasses && !t.flat ? (
          <g fill="none" stroke={glassesCol} strokeWidth={1.6}>
            <circle cx={16} cy={-1.5} r={6} fill={W.cream} fillOpacity={0.18} />
            <path d="M 10 -2.5 L -1 -3" />
            <path d="M 21.8 -2.6 L 24.6 -3.4" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/* ---------- chairs (side view, origin at feet line under the hip) ---------- */
const Chair: React.FC<{ kind: ChairKind; t: Tone; front?: boolean }> = ({ kind, t, front }) => {
  const frame = t.c(W.steelDark);
  const pad = t.c(kind === "exec" ? W.wood : W.tealDark);
  const ol = t.ink(pad);
  const lw = t.lw;
  if (front) {
    if (kind === "stool") return null;
    return <path d="M -30 -150 L 30 -150 C 34 -150 34 -142 30 -142 L -30 -142 Z" fill={pad} stroke={ol} strokeWidth={lw} />;
  }
  if (kind === "stool")
    return (
      <g>
        <path d="M -24 -106 L -32 0 M 28 -106 L 36 0 M -26 -48 L 30 -48" stroke={t.ink(frame)} strokeWidth={8} strokeLinecap="round" />
        <path d="M -24 -106 L -32 0 M 28 -106 L 36 0 M -26 -48 L 30 -48" stroke={t.c(W.woodMid)} strokeWidth={5} strokeLinecap="round" />
        <rect x={-34} y={-116} width={72} height={10} rx={5} fill={t.c(W.woodLight)} stroke={ol} strokeWidth={lw} />
      </g>
    );
  const backTop = kind === "exec" ? -330 : -270;
  const BACK = `M -48 -112 L -44 ${backTop + 14} C -43 ${backTop} -30 ${backTop - 2} -28 ${backTop + 12} L -26 -112 Z`;
  return (
    <g>
      <path d={BACK} fill={pad} stroke={ol} strokeWidth={lw} strokeLinejoin="round" />
      {kind === "exec" && !t.flat ? <path d={`M -42 ${backTop + 40} L -30 ${backTop + 40} M -42 -200 L -29 -200`} stroke={ol} strokeWidth={SW.fine} opacity={0.6} /> : null}
      <path d="M -2 -102 L -2 -40" stroke={ol} strokeWidth={11} />
      <path d="M -2 -102 L -2 -40" stroke={frame} strokeWidth={7} />
      <path d="M -50 -6 L -2 -36 L 46 -6" stroke={ol} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M -50 -6 L -2 -36 L 46 -6" stroke={frame} strokeWidth={5} fill="none" strokeLinecap="round" />
      <rect x={-46} y={-118} width={92} height={16} rx={7} fill={pad} stroke={ol} strokeWidth={lw} />
      <circle cx={-50} cy={-4} r={4} fill={frame} stroke={ol} strokeWidth={SW.fine} />
      <circle cx={46} cy={-4} r={4} fill={frame} stroke={ol} strokeWidth={SW.fine} />
    </g>
  );
};

/* ---------- back view ---------- */
const HAIR_BACK: Record<HairStyle, string> = {
  short: "M -22.5 6 C -25 -18 -12 -29 0 -29 C 12 -29 25 -18 22.5 6 C 18 12 10 14 0 14 C -10 14 -18 12 -22.5 6 Z",
  swept: "M -23 6 C -26 -20 -12 -31 0 -31 C 12 -31 26 -20 23 6 C 18 12 10 14 0 14 C -10 14 -18 12 -23 6 Z",
  long70s: "M -25 30 C -28 -18 -14 -31 0 -31 C 14 -31 28 -18 25 30 C 16 36 -16 36 -25 30 Z",
  curly: "",
  receding: "M -21.5 -6 C -17 -15 17 -15 21.5 -6 C 23 4 18 11 0 12 C -18 11 -23 4 -21.5 -6 Z",
  bun: "M -22.5 6 C -25 -18 -12 -29 0 -29 C 12 -29 25 -18 22.5 6 C 18 12 10 14 0 14 C -10 14 -18 12 -22.5 6 Z",
  ponytail: "M -22.5 6 C -25 -18 -12 -29 0 -29 C 12 -29 25 -18 22.5 6 C 18 12 10 14 0 14 C -10 14 -18 12 -22.5 6 Z",
  crop: "M -21.5 2 C -23 -18 -11 -28 0 -28 C 11 -28 23 -18 21.5 2 C 16 8 8 10 0 10 C -8 10 -16 8 -21.5 2 Z",
};

const CURLS_BACK: [number, number, number][] = [[-16, -14, 10], [0, -22, 11], [16, -14, 10], [-19, 2, 8], [19, 2, 8], [-10, 8, 9], [10, 8, 9], [0, 4, 11], [-8, -10, 10], [8, -10, 10]];
const BackFigure: React.FC<{ look: Look; t: Tone; pose: PoseName; frame: number; speed: number; chair?: ChairKind | false; seated?: boolean }> = ({ look, t, pose, frame, speed, chair, seated }) => {
  const o = look.outfit;
  const top = t.c(o.top);
  const pants = t.c(o.pants);
  const skin = t.c(look.skin);
  const hair = t.c(look.hairColor);
  const ph = ((frame * speed) / WALK.cycleFrames) * Math.PI * 2;
  const walking = pose === "walk";
  const sitting = pose === "sit" || !!seated;
  const sway = walking ? 3 * Math.sin(ph) : 0;
  const bob = walking ? 4 * Math.pow(Math.sin(ph), 2) : 0;
  const drop = sitting ? 100 : bob;
  const lift = (k: number) => (walking ? Math.max(0, Math.sin(ph + k * Math.PI)) : 0);
  const b = look.build;
  const raise = pose === "present" ? 1 : 0;
  const think = pose === "think";
  const ink = t.flat ? "none" : inkOf(mix(top, pants, 0.4));
  return (
    <g stroke={ink} strokeWidth={t.lw} strokeLinejoin="round">
      {sitting && chair ? <rect x={-50} y={-118} width={100} height={16} rx={7} fill={t.c(W.tealDark)} /> : null}
      {/* legs */}
      {!sitting
        ? [-1, 1].map((side, i) => {
            const l = lift(i);
            return (
              <g key={side} transform={`translate(${side * 12 * b + sway * 0.3} ${-212 + drop})`}>
                <g transform={`scale(1 ${1 - 0.12 * l})`}>
                  <path d={limbPath(104, 31, 22)} fill={pants} />
                  {t.detail ? <path d={limbShade(104, 31, 22)} fill={t.sh(pants)} stroke="none" opacity={side < 0 ? 1 : 0.5} /> : null}
                </g>
                <g transform={`translate(0 ${102 - 12 * l}) scale(1 ${1 - 0.3 * l})`}>
                  <path d={limbPath(96 + drop * 0, 21, 16)} fill={pants} />
                  <rect x={-10} y={90} width={20} height={14} rx={6} fill={t.c(o.shoes)} />
                </g>
              </g>
            );
          })
        : null}
      <g transform={`translate(${sway} ${-212 + drop})`}>
        {/* pelvis */}
        <path d={`M ${-27 * b} -26 L ${27 * b} -26 L ${28 * b} 8 C ${12 * b} 16 ${-12 * b} 16 ${-28 * b} 8 Z`} fill={pants} />
        {/* torso back */}
        <path
          d={`M ${-26 * b} ${o.kind === "suit" ? 16 : -20} C ${-27 * b} -60 ${-34 * b} -96 ${-42 * b} -116 C ${-44 * b} -126 ${-36 * b} -134 ${-24 * b} -136 L ${-9} -142 L 9 -142 L ${24 * b} -136 C ${36 * b} -134 ${44 * b} -126 ${42 * b} -116 C ${34 * b} -96 ${27 * b} -60 ${26 * b} ${o.kind === "suit" ? 16 : -20} Z`}
          fill={top}
        />
        {t.detail ? (
          <>
            <path d={`M ${-26 * b} -20 C ${-27 * b} -60 ${-34 * b} -96 ${-42 * b} -116 C ${-30 * b} -100 ${-18 * b} -60 ${-14 * b} -20 Z`} fill={t.sh(top)} stroke="none" />
            {o.kind === "suit" ? <path d="M 0 -138 L 0 16 M -4 16 L -4 -6" stroke={W.ink} strokeWidth={SW.hair} opacity={0.5} /> : null}
            <path d={`M ${-18 * b} -100 C ${-8 * b} -92 ${8 * b} -92 ${18 * b} -100`} stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.35} />
            <path d={`M ${-20 * b} -40 C ${-6 * b} -36 ${6 * b} -36 ${20 * b} -40`} stroke={W.ink} strokeWidth={SW.hair} fill="none" opacity={0.3} />
          </>
        ) : null}
        {/* arms beside the torso */}
        {[-1, 1].map((side, i) => {
          const up = raise && side > 0 ? 1 : 0;
          const thinkUp = think && side > 0 ? 1 : 0;
          const swing = walking ? Math.sin(ph + i * Math.PI) : 0;
          const a = -side * (up ? 140 : thinkUp ? 14 : 7);
          const elbow = up ? -side * 15 : thinkUp ? side * 150 : side * 4;
          return (
            <g key={side} transform={`translate(${side * 38 * b} -118) rotate(${a})`}>
              <g transform={`scale(1 ${1 - 0.08 * Math.abs(swing)})`}>
                <path d={limbPath(80, 19, 15)} fill={top} />
                {t.detail ? <path d={limbShade(80, 19, 15)} fill={t.sh(top)} stroke="none" transform={side > 0 ? "scale(-1 1)" : undefined} /> : null}
                <g transform={`translate(0 78) rotate(${elbow})`}>
                  <path d={limbPath(70, 15, 12)} fill={o.kind === "shirt" && o.rolled ? skin : top} />
                  <path d="M -6 66 C -7.5 74 -7 82 -4.5 90 C -2.4 94 2.6 94 4.4 90 C 6 84 6.4 74 6 66 Z" fill={skin} />
                </g>
              </g>
            </g>
          );
        })}
        {o.kind === "turtleneck" ? <rect x={-12} y={-152} width={24} height={16} rx={5} fill={top} /> : null}
        {/* neck + head */}
        <rect x={-8} y={-154} width={16} height={16} fill={t.sh(skin)} />
        <g transform={`translate(0 -178) rotate(${think ? 8 : 0})`}>
          {look.hair === "ponytail" ? <path d="M -6 4 L 6 4 L 5 44 C 3 48 -3 48 -5 44 Z" fill={hair} /> : null}
          <ellipse cx={-21.5} cy={2} rx={4} ry={6.6} fill={t.sh(skin)} />
          <ellipse cx={21.5} cy={2} rx={4} ry={6.6} fill={t.sh(skin)} />
          <ellipse cx={0} cy={0} rx={21.5} ry={27} fill={skin} />
          {look.hair === "curly" ? (
            <>
              <g fill={hair}>
                {CURLS_BACK.map(([cx, cy, r], k) => (
                  <circle key={k} cx={cx} cy={cy} r={r} />
                ))}
              </g>
              <g fill={hair} stroke="none">
                {CURLS_BACK.map(([cx, cy, r], k) => (
                  <circle key={k} cx={cx} cy={cy} r={r - 1.4} />
                ))}
              </g>
            </>
          ) : (
            <path d={HAIR_BACK[look.hair]} fill={hair} />
          )}
          {look.hair === "bun" ? <circle cx={0} cy={-8} r={9.5} fill={t.c(look.hairColor, 0.12)} /> : null}
          {t.detail ? <path d="M -12 -18 C -6 -4 -6 6 -10 12 M 10 -20 C 6 -8 6 4 9 12" stroke={mix(hair, W.cream, 0.35)} strokeWidth={2} fill="none" opacity={0.5} /> : null}
        </g>
      </g>
    </g>
  );
};

/* ---------- the rig ---------- */
export const Rig: React.FC<RigProps> = ({
  look,
  pose = "stand",
  fromPose,
  blend = 1,
  facing = "right",
  view = "side",
  x = 960,
  y = 900,
  scale = 1,
  rim,
  silhouette,
  shade = 0,
  phase = 0,
  walkSpeed = 1,
  shadow = true,
  chair,
  hands,
  opacity = 1,
  seated,
}) => {
  const frame = useCurrentFrame() + phase;
  const s = scale * look.height;
  const flip = facing === "left" ? -1 : 1;
  const sitting = pose === "sit" && (fromPose === undefined || blend > 0.5);
  const chairKind: ChairKind | false = chair === undefined ? (sitting ? "office" : false) : chair;
  const body = (t: Tone, withChair: boolean) => {
    if (view === "back") return <BackFigure look={look} t={t} pose={pose} frame={frame} speed={walkSpeed} chair={withChair ? chairKind : false} seated={seated} />;
    let pd = poseAt(pose, frame, walkSpeed);
    if (fromPose && blend < 1) pd = blendPose(poseAt(fromPose, frame, walkSpeed), pd, blend);
    // idle breathing (not while walking)
    const br = Math.sin((frame / 96) * Math.PI * 2);
    const sway = pose === "walk" ? 0 : 0.7 * Math.sin((frame / 150) * Math.PI * 2);
    const breath = pose === "walk" ? 0 : br;
    const nH = hands?.near ?? pd.nH;
    const fH = hands?.far ?? pd.fH;
    const hipY = -212 + pd.drop;
    const torsoT = `translate(0 ${hipY}) rotate(${pd.lean + sway})`;
    const shoulder = (dx: number) => `translate(${2 * look.build + dx} ${-124 - breath * 0.9})`;
    return (
      <g>
        {withChair && chairKind && sitting ? <Chair kind={chairKind} t={t} /> : null}
        {/* far arm */}
        <g transform={torsoT}>
          <g transform={shoulder(-5)}>
            <Arm limb={[pd.fA[0] + breath * 0.6, pd.fA[1], pd.fA[2]]} look={look} hand={fH} t={t} far />
          </g>
        </g>
        {/* legs */}
        <g transform={`translate(-3 ${hipY})`}>
          <Leg limb={pd.fL} look={look} t={t} far />
        </g>
        <g transform={`translate(2 ${hipY})`}>
          <Leg limb={pd.nL} look={look} t={t} />
        </g>
        <g transform={torsoT}>
          <g transform={`scale(1 ${1 + breath * 0.006})`}>
            <Torso look={look} t={t} />
          </g>
          <g transform={`translate(${6 * look.build} ${-136 - breath * 0.8})`}>
            <Head look={look} t={t} tilt={pd.head - pd.lean * 0.4} />
          </g>
          <g transform={shoulder(0)}>
            <Arm limb={[pd.nA[0] - breath * 0.6, pd.nA[1], pd.nA[2]]} look={look} hand={nH} t={t} />
          </g>
        </g>
        {withChair && chairKind && sitting ? <Chair kind={chairKind} t={t} front /> : null}
      </g>
    );
  };
  const t = makeTone(silhouette, shade);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity }}>
      <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
        {shadow ? <ellipse cx={sitting ? 30 : 6} cy={2} rx={sitting ? 80 : 62} ry={9} fill={W.celTint} opacity={0.3} /> : null}
        {shadow ? <ellipse cx={sitting ? 30 : 6} cy={1} rx={sitting ? 46 : 34} ry={5} fill={W.ink} opacity={0.35} /> : null}
        {rim ? (
          <g transform="translate(-3 -1.6)" opacity={0.95} stroke={rim} strokeWidth={3.2} strokeLinejoin="round">
            {body(makeTone(rim, 0), false)}
          </g>
        ) : null}
        {body(t, true)}
      </g>
    </svg>
  );
};
