/* The ORIGIN EMPIRE cast — painted variant. Same components, props and variants as ../../library/characters/cast,
   restyled with the warm painted palette. The Founder keeps a gold rim; he is identified only by hair, clothes and glasses. */
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { inkOf, mix, P, SW, W } from "../style";
import { Look, Rig, RigProps } from "./rig";

export type CharacterProps = Omit<RigProps, "look">;

/* ---------- Founder — the episode protagonist (gold accent) ---------- */
export type FounderEra = "garage70s" | "boardroom85" | "keynote97";
const FOUNDER_LOOKS: Record<FounderEra, Look> = {
  // late-1970s: longer hair, open-collar mustard-cream shirt, jeans
  garage70s: {
    hair: "long70s",
    hairColor: W.hairBrown,
    skin: W.skin,
    skinShade: W.skinShade,
    build: 0.94,
    height: 1.01,
    outfit: { kind: "open70s", top: "#E3C78E", pants: W.denim, shoes: W.woodMid },
  },
  // mid-1980s: dark navy suit, gold tie
  boardroom85: {
    hair: "short",
    hairColor: W.hairBrown,
    skin: W.skin,
    skinShade: W.skinShade,
    build: 0.96,
    height: 1.01,
    outfit: { kind: "suit", top: "#26324A", under: W.cream, tie: P.gold, pants: "#26324A", shoes: W.hairDark, accent: P.goldLight },
  },
  // late-1990s: dark turtleneck, jeans, light sneakers, round glasses
  keynote97: {
    hair: "crop",
    hairColor: W.hairDark,
    glasses: "#B98A3E",
    skin: W.skin,
    skinShade: W.skinShade,
    build: 0.94,
    height: 1.01,
    outfit: { kind: "turtleneck", top: "#23232E", pants: "#5A7397", shoes: "#D9D4C8" },
  },
};
export const Founder: React.FC<CharacterProps & { era?: FounderEra; noRim?: boolean }> = ({ era = "keynote97", noRim, rim, ...p }) => (
  <Rig look={FOUNDER_LOOKS[era]} rim={noRim ? undefined : (rim ?? P.gold)} {...p} />
);

/* ---------- Engineer — curly hair, beard, knitted vest / rolled shirt ---------- */
export const Engineer: React.FC<CharacterProps & { era?: "70s" | "80s" }> = ({ era = "70s", ...p }) => (
  <Rig
    look={{
      hair: "curly",
      hairColor: W.hairAuburn,
      beard: true,
      skin: W.skin,
      skinShade: W.skinShade,
      build: 1.08,
      height: 0.98,
      outfit:
        era === "70s"
          ? { kind: "sweater", top: W.leaf, under: W.cream, pants: W.woodMid, shoes: W.woodDeep, accent: P.bronze }
          : { kind: "shirt", top: "#9CB9D3", pants: W.wood, shoes: W.woodDeep, rolled: true, accent: P.bronze },
    }}
    {...p}
  />
);

/* ---------- Executive — a 1980s corporate executive in a charcoal-blue suit ---------- */
export const Executive: React.FC<CharacterProps> = (p) => (
  <Rig
    look={{
      hair: "swept",
      hairColor: mix(W.hairDark, W.hairGrey, 0.35),
      skin: W.skin,
      skinShade: W.skinShade,
      build: 1.02,
      height: 1.04,
      outfit: { kind: "suit", top: "#3B4A66", under: W.cream, tie: W.ember, pants: "#3B4A66", shoes: W.hairDark, accent: W.creamShade },
    }}
    {...p}
  />
);

/* ---------- BoardMember — generic board director (steel-blue / grey suits) ---------- */
export const BoardMember: React.FC<CharacterProps & { variant?: number }> = ({ variant = 0, ...p }) => {
  const r = (k: number) => random(`board-${variant}-${k}`);
  const suits = [W.steelDark, "#56677F", "#4A4F5E", "#5B5A6E"];
  const ties = [W.tealDark, "#7A3F3A", W.navy, P.bronze];
  const hairs = ["receding", "short", "swept"] as const;
  const suit = suits[Math.floor(r(7) * suits.length)];
  return (
    <Rig
      look={{
        hair: hairs[Math.floor(r(1) * hairs.length)],
        hairColor: r(2) > 0.4 ? W.hairGrey : mix(W.hairDark, W.hairGrey, 0.45),
        glasses: r(3) > 0.6 ? W.steelDark : undefined,
        skin: r(4) > 0.7 ? W.skinDeep : W.skin,
        skinShade: r(4) > 0.7 ? W.skinDeepShade : W.skinShade,
        build: 1.02 + r(5) * 0.14,
        height: 0.97 + r(6) * 0.06,
        outfit: { kind: "suit", top: suit, under: r(8) > 0.5 ? W.cream : "#D6E0E6", tie: ties[Math.floor(r(9) * ties.length)], pants: suit, shoes: W.hairDark },
      }}
      {...p}
    />
  );
};

/* ---------- Worker — generic crowd / staff; `variant` picks a deterministic look ---------- */
export const workerLook = (variant: number): Look => {
  const r = (k: number) => random(`worker-${variant}-${k}`);
  const hairs = ["short", "crop", "bun", "ponytail", "curly", "swept", "long70s"] as const;
  const tops = ["#9CB9D3", W.cream, "#E3C78E", W.teal, W.leaf, "#C9836A", "#7E7AA6"];
  const pants = ["#3F4656", W.denim, W.wood, "#5C6E5A", "#4A4F6A"];
  const hairCols = [W.hairDark, W.hairBrown, W.hairAuburn, mix(W.hairDark, W.hairGrey, 0.3), W.hairGrey];
  const kinds = ["shirt", "shirt", "sweater", "turtleneck"] as const;
  const hair = hairs[Math.floor(r(1) * hairs.length)];
  const kind = kinds[Math.floor(r(2) * kinds.length)];
  const dark = r(3) > 0.65;
  return {
    hair,
    hairColor: hairCols[Math.floor(r(4) * (r(9) > 0.85 ? 5 : 4))],
    glasses: r(5) > 0.8 ? W.steelDark : undefined,
    skin: dark ? W.skinDeep : W.skin,
    skinShade: dark ? W.skinDeepShade : W.skinShade,
    build: hair === "bun" || hair === "ponytail" ? 0.88 + r(6) * 0.06 : 0.95 + r(6) * 0.15,
    height: hair === "bun" || hair === "ponytail" ? 0.94 + r(7) * 0.04 : 0.97 + r(7) * 0.06,
    outfit: { kind, top: tops[Math.floor(r(8) * tops.length)], under: W.cream, pants: pants[Math.floor(r(10) * pants.length)], shoes: r(11) > 0.5 ? W.hairDark : W.woodDeep, rolled: r(12) > 0.5 },
  };
};
export const Worker: React.FC<CharacterProps & { variant?: number }> = ({ variant = 0, ...p }) => <Rig look={workerLook(variant)} {...p} />;

/* ---------- Audience — seated, seen from behind (theatre seat in front of the body) ---------- */
export const Audience: React.FC<CharacterProps & { variant?: number; seat?: boolean }> = ({ variant = 0, seat = true, pose = "sit", x = 960, y = 900, scale = 1, shade = 0, silhouette, phase = 0, ...p }) => {
  const frame = useCurrentFrame() + phase + variant * 13;
  const look = workerLook(variant + 100);
  const seated = pose === "sit" || pose === "present" || pose === "think";
  const shiftX = Math.sin(frame / (70 + (variant % 5) * 9)) * 1.6;
  const sc = scale * look.height;
  const seatCol = silhouette ?? mix("#7A3F3A", W.nightDeep, Math.min(0.9, shade + 0.2));
  const ol = silhouette ? "none" : inkOf(seatCol);
  return (
    <>
      <Rig look={look} view="back" pose={pose} seated={seated} x={x + shiftX * scale} y={y} scale={scale} shade={shade} silhouette={silhouette} phase={phase + variant * 7} shadow={!seated} chair={false} {...p} />
      {seat && seated ? (
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <g transform={`translate(${x} ${y}) scale(${sc})`} stroke={ol} strokeWidth={SW.ink} strokeLinejoin="round">
            <path d="M -58 -196 C -58 -212 58 -212 58 -196 L 60 -120 C 60 -112 -60 -112 -60 -120 Z" fill={seatCol} />
            {!silhouette ? <path d="M -52 -198 C -52 -206 52 -206 52 -198" stroke={W.cream} strokeWidth={SW.line} fill="none" opacity={0.15} /> : null}
            <path d="M -54 -124 L 54 -124 L 50 0 L -50 0 Z" fill={mix(seatCol, W.nightDeep, 0.2)} />
            <rect x={-70} y={-110} width={18} height={10} rx={4} fill={seatCol} />
            <rect x={52} y={-110} width={18} height={10} rx={4} fill={seatCol} />
          </g>
        </svg>
      ) : null}
    </>
  );
};

/** a block of theatre audience seen from behind; rows go from back (index 0) to front */
export const AudienceRows: React.FC<{ rows?: number; perRow?: number; x0?: number; x1?: number; yBack?: number; yFront?: number; scaleBack?: number; scaleFront?: number; shade?: number; silhouette?: string; seed?: number }> = ({
  rows = 3,
  perRow = 9,
  x0 = 80,
  x1 = 1840,
  yBack = 1040,
  yFront = 1240,
  scaleBack = 0.62,
  scaleFront = 0.9,
  shade = 0.3,
  silhouette,
  seed = 0,
}) => (
  <>
    {new Array(rows).fill(0).map((_, r) => {
      const t = rows === 1 ? 1 : r / (rows - 1);
      const sc = scaleBack + (scaleFront - scaleBack) * t;
      const n = perRow - Math.round(t * 2);
      const yy = yBack + (yFront - yBack) * t;
      return new Array(n).fill(0).map((__, i) => {
        const off = (r % 2) * 0.5;
        const xx = x0 + ((x1 - x0) * (i + 0.5 + off * 0.5)) / n;
        return <Audience key={`${r}-${i}`} variant={seed + r * 31 + i} x={xx} y={yy} scale={sc} shade={shade + (1 - t) * 0.15} silhouette={silhouette} />;
      });
    })}
  </>
);
