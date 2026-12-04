/* Shared painted set pieces: city vista, chairs, plants, monitors, lamps. Parallax uses the v1 Layer/camera maths. */
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Layer, perspective } from "../../library/places/common";
import type { PlaceProps } from "../../library/places/common";
import { inkOf, Light, LIGHT, lightMix, mix, P, SW, W, cel } from "../style";
import { Cumulus, CloudStreaks, F, Glow, PaintedSky } from "../texture";

export { Layer, perspective };
export type { PlaceProps };

/** outlined shape helper: fill + soft coloured ink line */
export const Inked: React.FC<React.SVGProps<SVGPathElement> & { d: string; fill: string; w?: number }> = ({ d, fill, w = SW.set, ...rest }) => (
  <path d={d} fill={fill} stroke={inkOf(fill)} strokeWidth={w} strokeLinejoin="round" {...rest} />
);
export const poly = (pts: (readonly [number, number])[]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
export const polyD = (pts: (readonly [number, number])[]) => "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + " Z";

/* ---------- painted city vista: sky, cumulus, three rows of buildings with warm windows ---------- */
type Bld = { x: number; w: number; h: number; roof: number; k: number };
const buildings = (seed: string, x0: number, x1: number, minH: number, maxH: number, minW: number, maxW: number) => {
  const out: Bld[] = [];
  let x = x0;
  let k = 0;
  while (x < x1) {
    const w = minW + random(`${seed}w${k}`) * (maxW - minW);
    const h = minH + Math.pow(random(`${seed}h${k}`), 1.3) * (maxH - minH);
    out.push({ x, w, h, roof: Math.floor(random(`${seed}r${k}`) * 5), k });
    x += w + (random(`${seed}g${k}`) < 0.3 ? 8 : -3);
    k++;
  }
  return out;
};

const BuildingRow: React.FC<{ seed: string; base: number; minH: number; maxH: number; minW: number; maxW: number; color: string; lit: number; win: number; light: Light; outline?: boolean }> = ({ seed, base, minH, maxH, minW, maxW, color, lit, win, light, outline }) => {
  const f = useCurrentFrame();
  const blds = buildings(seed, -400, 2320, minH, maxH, minW, maxW);
  const warm = light === "day" ? mix(W.skyLight, W.cream, 0.4) : P.goldLight;
  const side = light === "dusk" ? mix(color, W.orange, 0.25) : light === "day" ? mix(color, W.cream, 0.3) : mix(color, W.nightLift, 0.3);
  return (
    <g>
      {blds.map((b) => {
        const top = base - b.h;
        const hue = [W.brick, W.creamShade, W.teal, W.plum, W.woodMid][Math.floor(random(`${seed}hue${b.k}`) * 5)];
        const tone = mix(color, hue, light === "day" ? 0.3 : light === "dusk" ? 0.18 : 0.1);
        const wins: React.ReactNode[] = [];
        const gx = win * 2.4;
        const gy = win * 2.3;
        const cols = Math.max(1, Math.floor((b.w - 12) / gx));
        const rows = Math.floor((b.h - 24) / gy);
        const ox = b.x + (b.w - cols * gx) / 2;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const rr = random(`${seed}-${b.k}-${r}-${c}`);
            let o = rr < lit ? 0.55 + 0.45 * random(`${seed}o${b.k}-${r}-${c}`) : light === "day" ? 0.25 : 0;
            if (rr > 0.97 && light !== "day") o = 0.9 * Math.max(0, Math.min(1, (0.5 + 0.5 * Math.sin(f / (40 + rr * 60) + rr * 50) - 0.3) * 2.5));
            if (o > 0.02) wins.push(<rect key={`${r}-${c}`} x={ox + c * gx} y={top + 14 + r * gy} width={win * 1.4} height={win * 1.1} rx={1} fill={rr < lit ? (rr < lit * 0.4 ? W.peach : warm) : mix(tone, W.navy, 0.4)} opacity={o} />);
          }
        }
        const roof =
          b.roof === 0 ? (
            <g>
              <rect x={b.x + b.w * 0.55} y={top - 34} width={b.w * 0.25} height={26} rx={3} fill={tone} />
              <path d={`M ${b.x + b.w * 0.55} ${top - 34} L ${b.x + b.w * 0.675} ${top - 46} L ${b.x + b.w * 0.8} ${top - 34} Z`} fill={tone} />
              <path d={`M ${b.x + b.w * 0.58} ${top - 8} L ${b.x + b.w * 0.58} ${top} M ${b.x + b.w * 0.77} ${top - 8} L ${b.x + b.w * 0.77} ${top}`} stroke={tone} strokeWidth={3} />
            </g>
          ) : b.roof === 1 ? (
            <path d={`M ${b.x + b.w * 0.4} ${top - 60} L ${b.x + b.w * 0.4} ${top}`} stroke={tone} strokeWidth={3} />
          ) : b.roof === 2 ? (
            <rect x={b.x + 6} y={top - 10} width={b.w - 12} height={10} fill={tone} />
          ) : null;
        return (
          <g key={b.k}>
            {roof}
            <rect x={b.x} y={top} width={b.w} height={b.h + 600} fill={tone} stroke={outline ? inkOf(tone) : undefined} strokeWidth={outline ? 2 : 0} />
            <rect x={b.x + b.w * 0.78} y={top} width={b.w * 0.22} height={b.h + 600} fill={side} opacity={0.5} />
            {wins}
            {b.roof === 1 && light !== "day" ? <circle cx={b.x + b.w * 0.4} cy={top - 62} r={3.5} fill={W.ember} opacity={0.4 + 0.6 * (0.5 + 0.5 * Math.sin(f / 10 + b.k))} /> : null}
          </g>
        );
      })}
    </g>
  );
};

export const PaintedCity: React.FC<{ light: Light; base?: number; seed?: string; sun?: { x: number; y: number }; clouds?: boolean }> = ({ light, base = 860, seed = "pc", sun, clouds = true }) => {
  const L = LIGHT[light];
  const far = lightMix(light, mix(W.skyLight, W.steelBlue, 0.35), mix(W.rose, W.plum, 0.45), mix(W.nightMid, W.nightLift, 0.35));
  const mid = lightMix(light, mix(W.steelBlue, W.skyLight, 0.25), mix(W.plum, W.dusk, 0.45), mix(W.night, W.nightMid, 0.5));
  const near = lightMix(light, mix(W.steelBlue, W.creamShade, 0.25), mix(W.dusk, W.nightDeep, 0.35), W.nightDeep);
  const lit = light === "night" ? 0.42 : light === "dusk" ? 0.22 : 0;
  const s = sun ?? (light === "day" ? { x: 1500, y: 170 } : light === "dusk" ? { x: 1150, y: base - 210 } : { x: 1500, y: 190 });
  return (
    <g>
      <PaintedSky light={light} y1={base} sun={s} />
      {clouds ? (
        <>
          <CloudStreaks light={light} y={base - 330} seed={`${seed}st`} />
          <Cumulus x={360} y={base - 230} w={820} h={light === "night" ? 300 : 420} seed={`${seed}c1`} light={light} opacity={light === "night" ? 0.75 : 1} />
          <Cumulus x={1560} y={base - 260} w={600} h={280} seed={`${seed}c2`} light={light} opacity={light === "night" ? 0.6 : 0.95} />
        </>
      ) : null}
      <g filter={F.wobble}>
        <BuildingRow seed={`${seed}f`} base={base - 80} minH={70} maxH={280} minW={50} maxW={120} color={far} lit={lit * 0.5} win={3} light={light} />
      </g>
      <rect x={-400} y={base - 230} width={2720} height={170} fill={L.haze} opacity={light === "night" ? 0.18 : 0.3} filter={F.bleed} />
      <g filter={F.wobble}>
        <BuildingRow seed={`${seed}m`} base={base - 30} minH={130} maxH={430} minW={70} maxW={160} color={mid} lit={lit * 0.7} win={4.5} light={light} />
      </g>
      <rect x={-400} y={base - 120} width={2720} height={120} fill={L.haze} opacity={light === "night" ? 0.12 : 0.18} filter={F.bleed} />
      <g filter={F.wobble}>
        <BuildingRow seed={`${seed}n`} base={base} minH={140} maxH={430} minW={100} maxW={230} color={near} lit={lit} win={6} light={light} outline />
      </g>
    </g>
  );
};

/* ---------- painted side chair (same footprint as v1 SideChair so seats line up) ---------- */
export const PChair: React.FC<{ x: number; y: number; s?: number; kind?: "office" | "exec"; flip?: boolean; shade?: number; color?: string }> = ({ x, y, s = 1, kind = "exec", flip, shade = 0, color }) => {
  const pad = mix(color ?? (kind === "exec" ? "#6E3B32" : W.tealDark), W.nightDeep, shade);
  const frame = mix(W.steelDark, W.nightDeep, shade);
  const top = kind === "exec" ? -330 : -270;
  const back = `M -48 -112 L -44 ${top + 14} C -43 ${top} -30 ${top - 2} -28 ${top + 12} L -26 -112 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <Inked d={back} fill={pad} w={SW.ink} />
      <path d={`M -44 ${top + 14} C -43 ${top} -30 ${top - 2} -28 ${top + 12} L -30 ${top + 40} L -44 ${top + 40} Z`} fill={W.cream} opacity={0.14} />
      <path d={`M -36 ${top + 60} L -36 -130`} stroke={cel(pad)} strokeWidth={6} opacity={0.8} />
      <rect x={-46} y={-118} width={92} height={16} rx={7} fill={pad} stroke={inkOf(pad)} strokeWidth={SW.ink} />
      <path d="M -30 -150 L 30 -150" stroke={inkOf(pad)} strokeWidth={11} strokeLinecap="round" />
      <path d="M -30 -150 L 30 -150" stroke={pad} strokeWidth={7} strokeLinecap="round" />
      <path d="M -24 -146 L -24 -118" stroke={frame} strokeWidth={5} />
      <path d="M -2 -102 L -2 -40" stroke={inkOf(frame)} strokeWidth={11} />
      <path d="M -2 -102 L -2 -40" stroke={frame} strokeWidth={7} />
      <path d="M -50 -6 L -2 -36 L 46 -6" stroke={inkOf(frame)} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M -50 -6 L -2 -36 L 46 -6" stroke={frame} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};

/* ---------- potted plant (lush, painted) ---------- */
export const PPlant: React.FC<{ x: number; y: number; s?: number; seed?: string; shade?: number; pot?: string }> = ({ x, y, s = 1, seed = "pp", shade = 0, pot = W.brick }) => {
  const f = useCurrentFrame();
  const dk = (c: string) => mix(c, W.nightDeep, shade);
  const potC = dk(pot);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g filter={F.leaf}>
        {new Array(14).fill(0).map((_, i) => {
          const a = -150 + (i / 13) * 120 + (random(`${seed}${i}`) - 0.5) * 16 + Math.sin(f / 50 + i) * 1.5;
          const len = 90 + random(`${seed}l${i}`) * 70;
          const rad = (a * Math.PI) / 180;
          const ex = Math.cos(rad) * len;
          const ey = -70 + Math.sin(rad) * len;
          const col = dk(i % 3 === 0 ? W.leafLight : i % 3 === 1 ? W.leaf : W.leafDark);
          return <path key={i} d={`M 0 -70 Q ${ex * 0.5 - 14} ${(ey - 70) * 0.5 - 10} ${ex} ${ey} Q ${ex * 0.5 + 14} ${(ey - 70) * 0.5 + 10} 0 -70 Z`} fill={col} stroke={inkOf(col)} strokeWidth={1.4} />;
        })}
      </g>
      <Inked d="M -38 -74 L 38 -74 L 30 0 L -30 0 Z" fill={potC} />
      <path d="M -36 -64 L 36 -64" stroke={cel(potC)} strokeWidth={6} />
      <path d="M 14 -70 L 10 -4" stroke={W.cream} strokeWidth={4} opacity={0.18} />
    </g>
  );
};

/* ---------- generic beige CRT monitor (no logos) ---------- */
export const PMonitor: React.FC<{ x: number; y: number; s?: number; glow?: string; on?: boolean; screen?: "text" | "chart-down" | "blank"; body?: string; shade?: number }> = ({ x, y, s = 1, glow = "#9FD0C6", on = true, screen = "text", body = W.beige, shade = 0 }) => {
  const f = useCurrentFrame();
  const b = mix(body, W.nightDeep, shade);
  const scr = on ? glow : mix(W.tealDark, W.nightDeep, 0.4);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {on ? <Glow cx={-10} cy={-100} rx={150} ry={110} color={glow} opacity={0.25} /> : null}
      <Inked d="M -40 0 L 40 0 L 30 -12 L -30 -12 Z" fill={cel(b)} />
      <Inked d="M -66 -150 L 62 -150 L 84 -134 L 84 -40 L 62 -22 L -66 -22 Z" fill={cel(b)} />
      <rect x={-86} y={-162} width={150} height={142} rx={14} fill={b} stroke={inkOf(b)} strokeWidth={SW.set} />
      <rect x={-74} y={-150} width={126} height={102} rx={12} fill={scr} stroke={inkOf(b)} strokeWidth={SW.set} />
      {on ? <rect x={-74} y={-150} width={126} height={40} rx={12} fill={W.cream} opacity={0.18} /> : null}
      {on && screen === "text"
        ? [0, 1, 2, 3, 4].map((r) => <rect key={r} x={-62} y={-136 + r * 14} width={30 + random(`pm${r}${x}`) * 64} height={5} rx={2} fill={mix(glow, W.tealDark, 0.6)} opacity={0.8} />)
        : null}
      {on && screen === "chart-down" ? <path d="M -62 -132 L -40 -124 L -20 -112 L -2 -116 L 14 -94 L 30 -82 L 44 -62" stroke={W.ember} strokeWidth={4} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : null}
      {on ? <rect x={-62} y={-66} width={8} height={6} fill={mix(glow, W.tealDark, 0.6)} opacity={Math.sin(f / 5) > 0 ? 0.9 : 0.1} /> : null}
      <circle cx={46} cy={-32} r={3.5} fill={on ? W.leafLight : W.steelDark} />
    </g>
  );
};

/* ---------- desk lamp with warm cone ---------- */
export const PLamp: React.FC<{ x: number; y: number; s?: number; on?: boolean; flip?: boolean }> = ({ x, y, s = 1, on = true, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {on ? <Glow cx={40} cy={-40} rx={220} ry={120} color={P.goldGlow} opacity={0.45} /> : null}
    <Inked d="M -30 0 L 30 0 L 24 -10 L -24 -10 Z" fill={W.tealDark} />
    <path d="M 0 -10 L -20 -90 L 30 -150" stroke={inkOf(W.tealDark)} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 0 -10 L -20 -90 L 30 -150" stroke={W.tealDark} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <Inked d="M 14 -170 L 70 -128 L 52 -110 L 4 -150 Z" fill={W.teal} />
    {on ? <ellipse cx={62} cy={-118} rx={12} ry={5} fill={P.goldGlow} transform="rotate(38 62 -118)" /> : null}
  </g>
);

/* ---------- paper stack ---------- */
export const PPapers: React.FC<{ x: number; y: number; s?: number; n?: number; seed?: string }> = ({ x, y, s = 1, n = 6, seed = "pp" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {new Array(n).fill(0).map((_, i) => (
      <rect key={i} x={-40 + (random(`${seed}${i}`) - 0.5) * 8} y={-6 - i * 5} width={80} height={5} fill={i % 2 ? W.cream : "#F6F0E2"} stroke={inkOf(W.cream)} strokeWidth={1} transform={`rotate(${(random(`${seed}r${i}`) - 0.5) * 4})`} />
    ))}
  </g>
);

export const Mug: React.FC<{ x: number; y: number; s?: number; color?: string; steam?: boolean }> = ({ x, y, s = 1, color = W.cream, steam }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Inked d="M -14 0 L 14 0 L 16 -32 L -16 -32 Z" fill={color} />
      <path d="M 16 -26 C 28 -26 28 -10 15 -10" stroke={inkOf(color)} strokeWidth={4} fill="none" />
      {steam
        ? [0, 1].map((i) => <path key={i} d={`M ${-6 + i * 10} -38 C ${-12 + i * 10} -50 ${2 + i * 10} -58 ${-4 + i * 10} -72`} stroke={W.cream} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.35 + 0.25 * Math.sin(f / 12 + i)} />)
        : null}
    </g>
  );
};
