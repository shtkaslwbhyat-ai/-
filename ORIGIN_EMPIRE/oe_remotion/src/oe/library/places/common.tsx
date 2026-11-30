/* Shared building blocks for places: parallax layers, light, haze, sky and skylines. */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { alpha, Camera, layerTransform, Light, LIGHT, mix, P, pulse, useUid } from "../style";

export type PlaceProps = {
  light?: Light;
  /** parallax camera: x/y in px at the character plane, zoom 1 = framing as designed */
  camera?: Camera;
  /** characters / scene content rendered on the character plane (between midground and foreground) */
  children?: React.ReactNode;
};

/** one parallax plane. depth 0 = infinitely far, 1 = character plane, > 1 = foreground */
export const Layer: React.FC<{ depth: number; camera?: Camera; children?: React.ReactNode; html?: boolean; style?: React.CSSProperties; blur?: number }> = ({ depth, camera, children, html, style, blur }) => (
  <AbsoluteFill style={{ transform: layerTransform(camera, depth), transformOrigin: "50% 50%", filter: blur ? `blur(${blur}px)` : undefined, ...style }}>
    {html ? (
      children
    ) : (
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", overflow: "visible" }}>
        {children}
      </svg>
    )}
  </AbsoluteFill>
);

/** final grade: vignette + optional tint, never moves with the camera */
export const Grade: React.FC<{ vignette?: number; tint?: string; tintOpacity?: number }> = ({ vignette = 0.65, tint, tintOpacity = 0.12 }) => (
  <>
    {tint ? <AbsoluteFill style={{ background: tint, opacity: tintOpacity, mixBlendMode: "soft-light" }} /> : null}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 72% 70% at 50% 48%, transparent 45%, ${alpha(P.void, vignette)} 100%)` }} />
  </>
);

/** soft radial light pool */
export const Glow: React.FC<{ cx: number; cy: number; rx: number; ry?: number; color: string; opacity?: number; core?: number }> = ({ cx, cy, rx, ry, color, opacity = 0.6, core = 0 }) => {
  const id = useUid("glow");
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={color} stopOpacity={opacity} />
          <stop offset={`${Math.round(core * 100)}%`} stopColor={color} stopOpacity={opacity * (core ? 1 : 1)} />
          <stop offset="55%" stopColor={color} stopOpacity={opacity * 0.28} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry ?? rx} fill={`url(#${id})`} />
    </>
  );
};

/** light beam from a narrow top (x1a..x1b at y1) to a wide bottom (x2a..x2b at y2), fading downward */
export const Beam: React.FC<{ x1a: number; x1b: number; y1: number; x2a: number; x2b: number; y2: number; color: string; opacity?: number; fade?: "down" | "up" }> = ({ x1a, x1b, y1, x2a, x2b, y2, color, opacity = 0.25, fade = "down" }) => {
  const id = useUid("beam");
  const a = fade === "down" ? opacity : 0;
  const b = fade === "down" ? 0 : opacity;
  const mid = (x2a + x2b) / 2;
  const half = (x2b - x2a) / 2;
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1={y1} x2="0" y2={y2} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={color} stopOpacity={a} />
          <stop offset="100%" stopColor={color} stopOpacity={b} />
        </linearGradient>
      </defs>
      <polygon points={`${x1a},${y1} ${x1b},${y1} ${x2b},${y2} ${x2a},${y2}`} fill={`url(#${id})`} opacity={0.55} />
      <polygon points={`${x1a + (x1b - x1a) * 0.2},${y1} ${x1b - (x1b - x1a) * 0.2},${y1} ${mid + half * 0.6},${y2} ${mid - half * 0.6},${y2}`} fill={`url(#${id})`} opacity={0.7} />
    </>
  );
};

/** slow floating dust motes inside a rectangle (deterministic) */
export const Dust: React.FC<{ x: number; y: number; w: number; h: number; count?: number; seed?: string; color?: string; opacity?: number }> = ({ x, y, w, h, count = 40, seed = "dust", color = P.ivory, opacity = 0.5 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {new Array(count).fill(0).map((_, i) => {
        const r1 = random(`${seed}-a${i}`);
        const r2 = random(`${seed}-b${i}`);
        const r3 = random(`${seed}-c${i}`);
        const px = x + ((r1 * w + f * (0.15 + r3 * 0.25)) % w);
        const py = y + ((r2 * h - f * (0.1 + r1 * 0.2) + h * 10) % h);
        return <circle key={i} cx={px} cy={py} r={0.8 + r3 * 1.8} fill={color} opacity={opacity * (0.3 + 0.7 * pulse(f, 90 + r2 * 60, r1 * 90))} />;
      })}
    </g>
  );
};

/** sky gradient for a light, covering x0..x1, y0..y1 */
export const Sky: React.FC<{ light: Light; x0?: number; y0?: number; x1?: number; y1?: number; stars?: boolean; sun?: { x: number; y: number } }> = ({ light, x0 = -400, y0 = -300, x1 = 2320, y1 = 900, stars = true, sun }) => {
  const id = useUid("sky");
  const L = LIGHT[light];
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1={y0} x2="0" y2={y1} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={L.skyTop} />
          <stop offset="62%" stopColor={L.skyMid} />
          <stop offset="100%" stopColor={L.skyLow} />
        </linearGradient>
      </defs>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={`url(#${id})`} />
      {light === "night" && stars
        ? new Array(70).fill(0).map((_, i) => (
            <circle key={i} cx={x0 + random(`st${i}`) * (x1 - x0)} cy={y0 + random(`sty${i}`) * (y1 - y0) * 0.55} r={0.6 + random(`str${i}`) * 1.1} fill={P.ivory} opacity={0.15 + random(`sto${i}`) * 0.4} />
          ))
        : null}
      {sun ? (
        light === "night" ? (
          <>
            <Glow cx={sun.x} cy={sun.y} rx={160} color={P.mist} opacity={0.18} />
            <circle cx={sun.x} cy={sun.y} r={30} fill={P.ivory} opacity={0.9} />
            <circle cx={sun.x + 9} cy={sun.y - 6} r={27} fill={L.skyTop} opacity={0.5} />
          </>
        ) : (
          <>
            <Glow cx={sun.x} cy={sun.y} rx={light === "dusk" ? 520 : 380} color={light === "dusk" ? P.gold : P.ivory} opacity={light === "dusk" ? 0.55 : 0.35} />
            <circle cx={sun.x} cy={sun.y} r={light === "dusk" ? 56 : 40} fill={light === "dusk" ? P.goldGlow : P.ivory} opacity={0.9} />
          </>
        )
      ) : null}
    </>
  );
};

/** long soft cloud bands */
export const Clouds: React.FC<{ light: Light; y?: number; seed?: string; drift?: number }> = ({ light, y = 220, seed = "cl", drift = 0.08 }) => {
  const f = useCurrentFrame();
  const col = light === "dusk" ? P.goldLight : light === "day" ? P.ivory : P.steelDark;
  const op = light === "night" ? 0.25 : light === "dusk" ? 0.32 : 0.45;
  return (
    <g>
      {new Array(7).fill(0).map((_, i) => {
        const r = random(`${seed}${i}`);
        const cx = ((r * 2600 + f * drift * (0.6 + r)) % 2600) - 340;
        const cy = y + (random(`${seed}y${i}`) - 0.5) * 260;
        const w = 220 + random(`${seed}w${i}`) * 380;
        return <ellipse key={i} cx={cx} cy={cy} rx={w} ry={10 + r * 16} fill={col} opacity={op * (0.5 + r * 0.5)} />;
      })}
    </g>
  );
};

/** procedural skyline with lit windows that slowly twinkle */
export const Skyline: React.FC<{
  seed: string;
  base: number; // ground line y
  x0?: number;
  x1?: number;
  minH: number;
  maxH: number;
  minW?: number;
  maxW?: number;
  color: string;
  edge?: string; // lit edge colour (key light side)
  windowColor?: string;
  lit?: number; // 0..1 share of lit windows
  win?: number; // window size
  beacons?: boolean;
  /** draw unlit glass windows in this colour (daylight) */
  glass?: string;
}> = ({ seed, base, x0 = -300, x1 = 2220, minH, maxH, minW = 60, maxW = 170, color, edge, windowColor = P.goldLight, lit = 0.3, win = 6, beacons, glass }) => {
  const f = useCurrentFrame();
  const blds: { x: number; w: number; h: number; roof: number; k: number }[] = [];
  let x = x0;
  let k = 0;
  while (x < x1) {
    const w = minW + random(`${seed}w${k}`) * (maxW - minW);
    const h = minH + Math.pow(random(`${seed}h${k}`), 1.4) * (maxH - minH);
    blds.push({ x, w, h, roof: Math.floor(random(`${seed}r${k}`) * 5), k });
    x += w + (random(`${seed}g${k}`) < 0.25 ? 6 : -2);
    k++;
  }
  return (
    <g>
      {blds.map((b) => {
        const top = base - b.h;
        const wins: React.ReactNode[] = [];
        if (lit > 0 || glass) {
          const ww = win * 1.5;
          const wh = win * 0.95;
          const gx = win * 2.3;
          const gy = win * 2.2;
          const cols = Math.max(1, Math.floor((b.w - 14) / gx));
          const rows = Math.floor((b.h - 30) / gy);
          const ox = b.x + (b.w - cols * gx) / 2 + (gx - ww) / 2;
          const style = random(`${seed}st${b.k}`);
          for (let r = 0; r < rows; r++) {
            const floorLit = random(`${seed}fl${b.k}-${r}`) < 0.18 ? 2.4 : 0.7;
            for (let c = 0; c < cols; c++) {
              const rr = random(`${seed}-${b.k}-${r}-${c}`);
              const twinkler = rr > 1 - 0.05;
              let o = rr < lit * floorLit ? 0.3 + 0.65 * random(`${seed}o${b.k}-${r}-${c}`) : 0;
              if (twinkler) o = 0.85 * Math.max(0, Math.min(1, (pulse(f, 120 + rr * 200, rr * 500) - 0.35) * 3));
              if (glass && o <= 0.02) {
                if (rr < 0.75) wins.push(<rect key={`${r}-${c}`} x={ox + c * gx} y={top + 18 + r * gy} width={style > 0.7 ? win * 0.8 : ww} height={style > 0.7 ? win * 1.4 : wh} fill={glass} opacity={0.22 + 0.2 * random(`${seed}g${b.k}-${r}-${c}`)} />);
                continue;
              }
              if (o > 0.02) wins.push(<rect key={`${r}-${c}`} x={ox + c * gx} y={top + 18 + r * gy} width={style > 0.7 ? win * 0.8 : ww} height={style > 0.7 ? win * 1.4 : wh} fill={style > 0.45 ? windowColor : mix(windowColor, P.ivory, 0.5)} opacity={o} />);
            }
          }
        }
        const roof =
          b.roof === 0 ? (
            <rect x={b.x + b.w * 0.3} y={top - 16} width={b.w * 0.4} height={16} fill={color} />
          ) : b.roof === 1 ? (
            <path d={`M ${b.x + b.w * 0.5} ${top - 70} L ${b.x + b.w * 0.5} ${top}`} stroke={color} strokeWidth={4} />
          ) : b.roof === 2 ? (
            <polygon points={`${b.x},${top} ${b.x + b.w},${top} ${b.x + b.w},${top - b.w * 0.25}`} fill={color} />
          ) : b.roof === 3 ? (
            <rect x={b.x + 8} y={top - 10} width={b.w - 16} height={10} fill={color} />
          ) : null;
        return (
          <g key={b.k}>
            {roof}
            <rect x={b.x} y={top} width={b.w} height={b.h + 400} fill={color} />
            {edge ? <rect x={b.x + b.w - 5} y={top} width={5} height={b.h} fill={edge} opacity={0.35} /> : null}
            <rect x={b.x} y={top} width={Math.min(18, b.w * 0.15)} height={b.h} fill={P.void} opacity={0.18} />
            {wins}
            {beacons && b.roof === 1 && b.h > maxH * 0.6 ? <circle cx={b.x + b.w * 0.5} cy={top - 72} r={4} fill={P.gold} opacity={0.25 + 0.75 * pulse(f, 60, b.k * 11)} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** perspective helper: one-point floor mapping. horizon = eye level of a standing figure. */
export const perspective = (horizon: number, vpX = 960, eye = 390) => ({
  /** character scale for a figure standing on floor line y */
  scaleAt: (y: number) => (y - horizon) / eye,
  /** x of a world-offset (units at scale 1) at floor line y */
  xAt: (y: number, worldX: number) => vpX + (worldX * (y - horizon)) / eye,
});

export const lightMix = (light: Light, day: string, dusk: string, night: string) => (light === "day" ? day : light === "dusk" ? dusk : night);
export { mix };
