/* Painterly building blocks: brush filters, paper grain, watercolour washes, cumulus clouds, painted skies.
   Every noise uses a fixed seed and is anchored to the element it filters, so nothing flickers between frames. */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { alpha, Light, LIGHT, mix, useUid, W } from "./style";

/* ---------- filters (document-global ids; identical definitions may be repeated safely) ---------- */
export const F = {
  /** gentle hand-drawn wobble on edges */
  wobble: "url(#oep-wobble)",
  /** watercolour edge bleed: larger displacement + softening */
  bleed: "url(#oep-bleed)",
  /** cloud puffs: wobble + soft edge */
  cloud: "url(#oep-cloud)",
  /** foliage: crisp but irregular edges */
  leaf: "url(#oep-leaf)",
} as const;

export const BrushDefs: React.FC = () => (
  <defs>
    <filter id="oep-wobble" x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={2} seed={7} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={6} xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="oep-bleed" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves={2} seed={11} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={16} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feGaussianBlur in="d" stdDeviation={1.6} />
    </filter>
    <filter id="oep-cloud" x="-20%" y="-30%" width="140%" height="160%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={4} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={12} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feGaussianBlur in="d" stdDeviation={1.4} />
    </filter>
    <filter id="oep-leaf" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={1} seed={21} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={9} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
);

/* ---------- paper grain + brush streaks: a static screen-space overlay ----------
   Rendered at half resolution and scaled up (cheap); the noise is identical on every frame. */
export const PaperGrain: React.FC<{ strength?: number; streaks?: number; blotch?: number }> = ({ strength = 1, streaks = 1, blotch = 1 }) => (
  <>
    {/* large watercolour blotches (pigment pooling) */}
    {blotch > 0 ? (
      <AbsoluteFill style={{ mixBlendMode: "soft-light", opacity: 0.55 * blotch * strength, pointerEvents: "none" }}>
        <svg width={480} height={270} viewBox="0 0 480 270" style={{ position: "absolute", left: 0, top: 0, transform: "scale(4)", transformOrigin: "0 0" }}>
          <filter id="oep-blotch" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={3} seed={5} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  1.6 0 0 0 -0.55" />
          </filter>
          <rect width={480} height={270} filter="url(#oep-blotch)" />
        </svg>
      </AbsoluteFill>
    ) : null}
    {/* horizontal dry-brush streaks */}
    {streaks > 0 ? (
      <AbsoluteFill style={{ mixBlendMode: "multiply", opacity: 0.09 * streaks * strength, pointerEvents: "none" }}>
        <svg width={960} height={540} viewBox="0 0 960 540" style={{ position: "absolute", left: 0, top: 0, transform: "scale(2)", transformOrigin: "0 0" }}>
          <filter id="oep-streak" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.05" numOctaves={2} seed={9} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.62  0 0 0 0 0.55  0 0 0 0 0.5  -2.2 0 0 0 1.35" />
          </filter>
          <rect width={960} height={540} filter="url(#oep-streak)" />
        </svg>
      </AbsoluteFill>
    ) : null}
    {/* fine paper tooth */}
    <AbsoluteFill style={{ mixBlendMode: "multiply", opacity: 0.16 * strength, pointerEvents: "none" }}>
      <svg width={960} height={540} viewBox="0 0 960 540" style={{ position: "absolute", left: 0, top: 0, transform: "scale(2)", transformOrigin: "0 0" }}>
        <filter id="oep-tooth" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={2} seed={3} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.48  0 0 0 0 0.42  -1.4 0 0 0 1.05" />
        </filter>
        <rect width={960} height={540} filter="url(#oep-tooth)" />
      </svg>
    </AbsoluteFill>
  </>
);

/** final painted grade: warm/cool vignette, colour tint, paper texture. Never moves with the camera. */
export const PaintGrade: React.FC<{ light?: Light; vignette?: number; tint?: string; tintOpacity?: number; grain?: number }> = ({ light = "day", vignette = 0.4, tint, tintOpacity = 0.14, grain = 1 }) => {
  const edge = light === "night" ? W.nightDeep : light === "dusk" ? mix(W.plum, W.nightDeep, 0.4) : mix(W.woodDeep, W.plum, 0.3);
  return (
    <>
      {tint ? <AbsoluteFill style={{ background: tint, opacity: tintOpacity, mixBlendMode: "soft-light" }} /> : null}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 72% at 50% 46%, transparent 50%, ${alpha(edge, vignette)} 100%)` }} />
      {grain > 0 ? <PaperGrain strength={grain} /> : null}
    </>
  );
};

/* ---------- watercolour wash: a shape painted in 2–3 translucent passes with bled edges ---------- */
export const Wash: React.FC<{ d: string; color: string; opacity?: number; edge?: number; passes?: number }> = ({ d, color, opacity = 0.5, edge = 0.5, passes = 2 }) => (
  <g filter={F.bleed}>
    {new Array(passes).fill(0).map((_, i) => (
      <path key={i} d={d} fill={color} opacity={opacity / passes + 0.05} transform={i ? `translate(${(i % 2 ? 1 : -1) * 4 * i} ${2 * i})` : undefined} />
    ))}
    {/* pigment gathers at the edge of a wash */}
    {edge > 0 ? <path d={d} fill="none" stroke={mix(color, W.ink, 0.25)} strokeWidth={3} opacity={opacity * edge * 0.5} /> : null}
  </g>
);

/* ---------- cumulus cloud: a heap of bulbous puffs, each with its own soft shaded underside ---------- */
type Puff = { x: number; y: number; r: number };
const puffs = (seed: string, w: number, h: number): Puff[] => {
  const out: Puff[] = [];
  const rnd = (k: string) => random(`${seed}${k}`);
  // envelope: a dome, flatter at the bottom; puffs are scattered inside it, bigger near the crown
  const n = 22;
  for (let i = 0; i < n; i++) {
    const u = (i + rnd(`u${i}`) * 0.8) / n; // 0..1 left→right
    const xx = (u - 0.5) * w * 0.9;
    const top = h * (0.25 + 0.75 * Math.pow(Math.sin(u * Math.PI), 1.3)) * (0.85 + 0.3 * rnd(`t${i}`));
    const depth = rnd(`d${i}`);
    const yy = -top * (0.35 + 0.6 * depth);
    const r = h * (0.13 + 0.16 * Math.sin(u * Math.PI) + 0.08 * rnd(`r${i}`)) * (0.75 + 0.45 * depth);
    out.push({ x: xx, y: Math.min(yy, -r * 0.45), r });
  }
  // top-most puffs drawn first, lower ones overlap them
  return out.sort((a, b) => a.y - a.r * 0.3 - (b.y - b.r * 0.3));
};

export const Cumulus: React.FC<{ x: number; y: number; w: number; h: number; seed: string; light: Light; drift?: number; opacity?: number; warmBelly?: boolean }> = ({ x, y, w, h, seed, light, drift = 0.06, opacity = 1, warmBelly }) => {
  const f = useCurrentFrame();
  const clip = useUid("cuc");
  const grad = useUid("cug");
  const L = LIGHT[light];
  const ps = puffs(seed, w, h);
  const lit = L.cloud;
  const shade = L.cloudShade;
  const belly = light === "dusk" || warmBelly ? (light === "night" ? W.nightLift : W.orange) : null;
  const rim = light === "night" ? W.moonGlow : light === "dusk" ? "#FFE9C6" : "#FFFFFF";
  const base: Puff[] = new Array(6).fill(0).map((_, i) => {
    const u = i / 5;
    const r = h * (0.13 + 0.07 * random(`${seed}bb${i}`));
    return { x: (u - 0.5) * w * 0.95, y: -r * 0.35, r };
  });
  return (
    <g transform={`translate(${x + f * drift} ${y})`} opacity={opacity}>
      <defs>
        <clipPath id={clip}>
          <rect x={-w * 1.5} y={-h * 3} width={w * 3} height={h * 3 + 2} />
        </clipPath>
        <linearGradient id={grad} x1="0" y1={-h * 1.05} x2="0" y2={-h * 0.05} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={rim} />
          <stop offset="35%" stopColor={lit} />
          <stop offset="75%" stopColor={mix(lit, shade, 0.35)} />
          <stop offset="100%" stopColor={mix(shade, lit, 0.2)} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <g filter={F.cloud}>
          {ps.map((p, i) => (
            <circle key={`s${i}`} cx={p.x} cy={p.y} r={p.r} fill={shade} />
          ))}
          {ps.map((p, i) => (
            <g key={i}>
              <circle cx={p.x + p.r * 0.06} cy={p.y + p.r * 0.06} r={p.r * 0.96} fill={mix(shade, lit, 0.25)} />
              <circle cx={p.x - p.r * 0.14} cy={p.y - p.r * 0.24} r={p.r * 0.82} fill={`url(#${grad})`} />
            </g>
          ))}
          {/* the shaded flat underside */}
          {base.map((p, i) => (
            <ellipse key={`b${i}`} cx={p.x} cy={p.y + p.r * 0.2} rx={p.r * 1.7} ry={p.r * 0.55} fill={mix(shade, lit, 0.12)} />
          ))}
          <ellipse cx={0} cy={0} rx={w * 0.5} ry={h * 0.09} fill={shade} />
          {belly ? <ellipse cx={0} cy={-h * 0.04} rx={w * 0.46} ry={h * 0.09} fill={belly} opacity={0.42} /> : null}
        </g>
      </g>
    </g>
  );
};

/** a band of distant flat clouds (cheap, behind the cumulus) */
export const CloudStreaks: React.FC<{ light: Light; y: number; seed: string; count?: number; drift?: number }> = ({ light, y, seed, count = 6, drift = 0.03 }) => {
  const f = useCurrentFrame();
  const L = LIGHT[light];
  return (
    <g filter={F.bleed}>
      {new Array(count).fill(0).map((_, i) => {
        const r = random(`${seed}${i}`);
        const cx = ((r * 2700 + f * drift) % 2700) - 400;
        const cy = y + (random(`${seed}y${i}`) - 0.5) * 120;
        const w = 180 + random(`${seed}w${i}`) * 320;
        return (
          <g key={i}>
            <ellipse cx={cx} cy={cy + 6} rx={w} ry={12 + r * 10} fill={L.cloudShade} opacity={0.35} />
            <ellipse cx={cx - 20} cy={cy} rx={w * 0.85} ry={9 + r * 8} fill={L.cloud} opacity={0.55} />
          </g>
        );
      })}
    </g>
  );
};

/* ---------- painted sky: gradient + colour washes + sun/moon + stars ---------- */
export const PaintedSky: React.FC<{ light: Light; x0?: number; y0?: number; x1?: number; y1?: number; sun?: { x: number; y: number }; stars?: boolean }> = ({ light, x0 = -400, y0 = -300, x1 = 2320, y1 = 900, sun, stars = true }) => {
  const id = useUid("psky");
  const glow = useUid("psun");
  const f = useCurrentFrame();
  const L = LIGHT[light];
  const sunCol = light === "night" ? W.moon : light === "dusk" ? "#FFE2A8" : "#FFF6DE";
  const haloCol = light === "night" ? W.moonGlow : light === "dusk" ? W.orange : "#FFF1C9";
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1={y0} x2="0" y2={y1} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={L.skyTop} />
          <stop offset="55%" stopColor={L.skyMid} />
          <stop offset="100%" stopColor={L.skyLow} />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0%" stopColor={haloCol} stopOpacity={light === "night" ? 0.45 : 0.75} />
          <stop offset="40%" stopColor={haloCol} stopOpacity={light === "night" ? 0.15 : 0.32} />
          <stop offset="100%" stopColor={haloCol} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={`url(#${id})`} />
      {/* uneven watercolour washes across the sky (soft radial blobs: cheap, no filter) */}
      {[
        { cx: 0.25, cy: 0.3, rx: 760, ry: 170, c: light === "dusk" ? W.plum : light === "night" ? W.nightMid : W.skyDeep, o: 0.3 },
        { cx: 0.7, cy: 0.55, rx: 860, ry: 150, c: light === "dusk" ? W.orange : light === "night" ? W.dusk : W.skyLight, o: 0.34 },
        { cx: 0.45, cy: 0.97, rx: 1400, ry: 160, c: light === "dusk" ? "#FFD79C" : light === "night" ? W.nightLift : W.cream, o: 0.45 },
      ].map((b, i) => (
        <Glow key={i} cx={x0 + (x1 - x0) * b.cx} cy={y0 + (y1 - y0) * b.cy} rx={b.rx} ry={b.ry} color={b.c} opacity={b.o * (light === "night" ? 0.7 : 1)} />
      ))}
      {light === "night" && stars
        ? new Array(90).fill(0).map((_, i) => {
            const tw = 0.6 + 0.4 * Math.sin(f / (40 + (i % 7) * 9) + i);
            return <circle key={i} cx={x0 + random(`pst${i}`) * (x1 - x0)} cy={y0 + random(`psty${i}`) * (y1 - y0) * 0.6} r={0.8 + random(`pstr${i}`) * 1.6} fill={i % 9 === 0 ? W.peach : W.moon} opacity={(0.25 + random(`psto${i}`) * 0.55) * (i % 5 === 0 ? tw : 1)} />;
          })
        : null}
      {sun ? (
        <>
          <circle cx={sun.x} cy={sun.y} r={light === "night" ? 260 : 520} fill={`url(#${glow})`} />
          <circle cx={sun.x} cy={sun.y} r={light === "night" ? 34 : light === "dusk" ? 62 : 46} fill={sunCol} />
          {light === "night" ? (
            <>
              <circle cx={sun.x - 9} cy={sun.y + 6} r={7} fill={W.moonGlow} opacity={0.5} />
              <circle cx={sun.x + 10} cy={sun.y - 10} r={4.5} fill={W.moonGlow} opacity={0.45} />
            </>
          ) : null}
        </>
      ) : null}
    </g>
  );
};

/* ---------- soft light pool ---------- */
export const Glow: React.FC<{ cx: number; cy: number; rx: number; ry?: number; color: string; opacity?: number }> = ({ cx, cy, rx, ry, color, opacity = 0.5 }) => {
  const id = useUid("pglow");
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={color} stopOpacity={opacity} />
          <stop offset="50%" stopColor={color} stopOpacity={opacity * 0.32} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry ?? rx} fill={`url(#${id})`} />
    </>
  );
};

/** soft painted god-ray from a narrow top to a wide bottom */
export const Ray: React.FC<{ x1a: number; x1b: number; y1: number; x2a: number; x2b: number; y2: number; color: string; opacity?: number }> = ({ x1a, x1b, y1, x2a, x2b, y2, color, opacity = 0.25 }) => {
  const id = useUid("pray");
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1={y1} x2="0" y2={y2} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={color} stopOpacity={opacity} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={`${x1a},${y1} ${x1b},${y1} ${x2b},${y2} ${x2a},${y2}`} fill={`url(#${id})`} filter={F.bleed} />
    </>
  );
};

/** floating dust / pollen motes (deterministic) */
export const Motes: React.FC<{ x: number; y: number; w: number; h: number; count?: number; seed?: string; color?: string; opacity?: number }> = ({ x, y, w, h, count = 30, seed = "mote", color = W.cream, opacity = 0.6 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {new Array(count).fill(0).map((_, i) => {
        const r1 = random(`${seed}a${i}`);
        const r2 = random(`${seed}b${i}`);
        const r3 = random(`${seed}c${i}`);
        const px = x + ((r1 * w + f * (0.12 + r3 * 0.2)) % w);
        const py = y + ((r2 * h - f * (0.08 + r1 * 0.15) + h * 10) % h);
        return <circle key={i} cx={px} cy={py} r={1 + r3 * 2.2} fill={color} opacity={opacity * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f / (30 + r2 * 30) + r1 * 6)))} />;
      })}
    </g>
  );
};
