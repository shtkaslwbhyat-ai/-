/* Corridor — office corridor in one-point perspective ending at a lit exit door.
   Use corridorSpot(t) to place a figure walking away (view="back") toward the door. */
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { alpha, clamp, mix, P, SW, useUid } from "../style";
import { Plant } from "../props/objects";
import { Beam, Dust, Glow, Grade, Layer, lightMix, PlaceProps } from "./common";

const HZ = 500;
const EYE = 390;
const W = 400; // half width
const H = 650; // ceiling
const FAR = 2.0; // 1/scale of the end wall
const P3 = (inv: number, wx: number, h = 0) => {
  const s = 1 / inv;
  return [960 + wx * s, HZ + EYE * s - h * s] as const;
};
const poly = (pts: (readonly [number, number])[]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

/** t = 0 near the camera … 1 at the exit door → {x, y, scale} for a character on the corridor floor */
export const corridorSpot = (t: number, lateral = 0) => {
  const inv = interpolate(t, [0, 1], [0.72, FAR - 0.08], clamp);
  const s = 1 / inv;
  return { x: 960 + lateral * s, y: HZ + EYE * s, scale: s };
};

export const Corridor: React.FC<PlaceProps & { doorOpen?: number }> = ({ light = "night", camera, children, doorOpen = 0.55 }) => {
  const g = useUid("cor");
  const wall = lightMix(light, mix(P.steelLight, P.steel, 0.4), mix(P.steelDark, P.steel, 0.3), mix(P.steelDeep, P.navy, 0.35));
  const wallFar = mix(wall, P.void, 0.15);
  const floor = lightMix(light, mix(P.steel, P.charcoal, 0.4), mix(P.steelDeep, P.charcoal, 0.4), mix(P.navy, P.charcoal, 0.4));
  const ceil = lightMix(light, mix(P.mist, P.steel, 0.3), mix(P.steelDark, P.navy, 0.3), mix(P.navy, P.void, 0.3));
  const panelOn = light === "night" ? [false, true, false, false, true] : [true, true, true, true, true];
  const doorL = P3(FAR, -100, 0);
  const doorR = P3(FAR, 100, 0);
  const doorTop = P3(FAR, 0, 480)[1];
  const leaf = (doorR[0] - doorL[0]) / 2;
  const open = Math.max(0, Math.min(1, doorOpen));
  const near = 0.3;
  const doors: { side: number; a: number; b: number }[] = [
    { side: -1, a: 1.75, b: 1.58 },
    { side: 1, a: 1.55, b: 1.38 },
    { side: -1, a: 1.25, b: 1.05 },
    { side: 1, a: 0.98, b: 0.8 },
    { side: -1, a: 0.62, b: 0.45 },
  ];
  const panels = [
    [1.92, 1.8],
    [1.6, 1.46],
    [1.28, 1.12],
    [0.96, 0.8],
    [0.62, 0.46],
  ];
  return (
    <AbsoluteFill style={{ background: P.void, overflow: "hidden" }}>
      <Layer depth={0.85} camera={camera}>
        <defs>
          <linearGradient id={`${g}fl`} x1="0" y1={HZ + EYE / FAR} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(floor, P.goldLight, 0.25)} />
            <stop offset="35%" stopColor={floor} />
            <stop offset="100%" stopColor={mix(floor, P.void, 0.35)} />
          </linearGradient>
          <linearGradient id={`${g}lw`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={mix(wall, P.void, 0.45)} />
            <stop offset="100%" stopColor={mix(wall, P.gold, 0.12)} />
          </linearGradient>
          <linearGradient id={`${g}rw`} x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor={mix(wall, P.void, 0.45)} />
            <stop offset="100%" stopColor={mix(wall, P.gold, 0.12)} />
          </linearGradient>
          <linearGradient id={`${g}door`} x1="0" y1={doorTop} x2="0" y2={doorL[1]} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={P.goldGlow} />
            <stop offset="100%" stopColor={P.ivory} />
          </linearGradient>
        </defs>
        {/* shell */}
        <polygon points={poly([P3(FAR, -W, H), P3(near, -W, H), P3(near, -W), P3(FAR, -W)])} fill={`url(#${g}lw)`} />
        <polygon points={poly([P3(FAR, W, H), P3(near, W, H), P3(near, W), P3(FAR, W)])} fill={`url(#${g}rw)`} />
        <polygon points={poly([P3(FAR, -W, H), P3(FAR, W, H), P3(near, W, H), P3(near, -W, H)])} fill={ceil} />
        <polygon points={poly([P3(FAR, -W), P3(FAR, W), P3(near, W), P3(near, -W)])} fill={`url(#${g}fl)`} />
        <polygon points={poly([P3(FAR, -W, H), P3(FAR, W, H), P3(FAR, W), P3(FAR, -W)])} fill={wallFar} />
        {/* floor tiles (lines converging to the vanishing point + cross joints) */}
        {[-300, -150, 0, 150, 300].map((wx) => (
          <path key={wx} d={`M ${P3(FAR, wx)[0]} ${P3(FAR, wx)[1]} L ${P3(near, wx)[0]} ${P3(near, wx)[1]}`} stroke={P.void} strokeWidth={SW.fine} opacity={0.22} />
        ))}
        {[1.8, 1.6, 1.4, 1.2, 1.0, 0.85, 0.7, 0.58, 0.48].map((inv) => (
          <path key={inv} d={`M ${P3(inv, -W)[0]} ${P3(inv, -W)[1]} L ${P3(inv, W)[0]} ${P3(inv, W)[1]}`} stroke={P.void} strokeWidth={SW.fine} opacity={0.18} />
        ))}
        {/* skirting boards */}
        {[-1, 1].map((sd) => (
          <polygon key={sd} points={poly([P3(FAR, sd * W, 24), P3(near, sd * W, 24), P3(near, sd * W), P3(FAR, sd * W)])} fill={P.void} opacity={0.4} />
        ))}
        {/* handrail-height chair rail */}
        {[-1, 1].map((sd) => (
          <path key={`r${sd}`} d={`M ${P3(FAR, sd * W, 230)[0]} ${P3(FAR, sd * W, 230)[1]} L ${P3(near, sd * W, 230)[0]} ${P3(near, sd * W, 230)[1]}`} stroke={P.ivory} strokeWidth={3} opacity={0.08} />
        ))}
        {/* side doors */}
        {doors.map((dd, i) => {
          const x = dd.side * W;
          const frame = [P3(dd.a + 0.02, x, 500), P3(dd.b - 0.02, x, 500), P3(dd.b - 0.02, x), P3(dd.a + 0.02, x)];
          const leafPts = [P3(dd.a, x, 480), P3(dd.b, x, 480), P3(dd.b, x), P3(dd.a, x)];
          const knob = P3(dd.b + 0.025, x, 230);
          const sc = 1 / dd.b;
          const pl = [P3(dd.a - 0.03, x, 440), P3(dd.a - 0.08, x, 440), P3(dd.a - 0.08, x, 300), P3(dd.a - 0.03, x, 300)];
          return (
            <g key={i}>
              <polygon points={poly(frame)} fill={mix(wall, P.void, 0.5)} />
              <polygon points={poly(leafPts)} fill={mix(P.wood, P.void, light === "night" ? 0.35 : 0.1)} />
              <polygon points={poly(pl)} fill={P.ivory} opacity={0.1} />
              <circle cx={knob[0]} cy={knob[1]} r={5 * sc} fill={P.goldLight} opacity={0.7} />
              <rect x={P3(dd.a - 0.02, x, 560)[0] - 4 * sc} y={P3(dd.a - 0.02, x, 560)[1]} width={8 * sc} height={8 * sc} fill={P.mist} opacity={0.3} />
            </g>
          );
        })}
        {/* the exit door at the end: open leaf + light behind */}
        <polygon points={poly([P3(FAR, -130, 520), P3(FAR, 130, 520), P3(FAR, 130), P3(FAR, -130)])} fill={mix(P.charcoal, P.void, 0.2)} />
        <rect x={doorL[0]} y={doorTop} width={doorR[0] - doorL[0]} height={doorL[1] - doorTop} fill={`url(#${g}door)`} />
        <rect x={doorL[0]} y={doorTop} width={leaf} height={doorL[1] - doorTop} fill={mix(P.steelDark, P.navy, 0.2)} />
        <rect x={doorL[0] + 10} y={doorTop + 16} width={leaf - 20} height={60} fill={P.goldLight} opacity={0.5} />
        <polygon
          points={`${doorR[0] - leaf},${doorTop} ${doorR[0] - leaf + leaf * (1 - open)},${doorTop + 8 * open} ${doorR[0] - leaf + leaf * (1 - open)},${doorL[1] + 10 * open} ${doorR[0] - leaf},${doorL[1]}`}
          fill={mix(P.steelDark, P.navy, 0.1)}
        />
        <path d={`M ${doorL[0] + leaf} ${doorTop} L ${doorL[0] + leaf} ${doorL[1]}`} stroke={P.void} strokeWidth={3} opacity={0.4} />
        {/* exit sign: generic pictogram, no words */}
        <g transform={`translate(960 ${doorTop - 44})`}>
          <Glow cx={0} cy={0} rx={90} ry={40} color={P.ivory} opacity={0.35} />
          <rect x={-34} y={-14} width={68} height={28} rx={3} fill={P.ivory} />
          <path d="M -24 0 L 4 0 M -6 -8 L 4 0 L -6 8" stroke={P.navy} strokeWidth={4} fill="none" strokeLinecap="round" />
          <rect x={12} y={-9} width={14} height={18} fill="none" stroke={P.navy} strokeWidth={3} />
        </g>
        <Plant x={P3(1.9, -W + 70)[0]} y={P3(1.9, -W + 70)[1]} s={0.55} shade={0.3} seed="corp" />
        {/* ceiling light panels */}
        {panels.map(([a, b], i) => {
          const on = panelOn[i];
          const pts = [P3(a, -70, H), P3(a, 70, H), P3(b, 70, H), P3(b, -70, H)];
          const refl = [P3(a, -70, -H * 0.98), P3(a, 70, -H * 0.98), P3(b, 70, -H * 0.98), P3(b, -70, -H * 0.98)];
          return (
            <g key={i}>
              <polygon points={poly(pts)} fill={on ? P.ivory : mix(ceil, P.ivory, 0.15)} opacity={on ? 0.85 : 1} />
              {on ? <polygon points={poly(refl)} fill={P.ivory} opacity={0.06} /> : null}
            </g>
          );
        })}
        {/* light spill from the doorway */}
        <polygon points={poly([doorL, doorR, P3(0.55, 300), P3(0.55, -300)])} fill={P.goldGlow} opacity={0.14} />
        <polygon points={poly([doorL, doorR, P3(0.9, 140), P3(0.9, -140)])} fill={P.goldGlow} opacity={0.16} />
        <Glow cx={960} cy={doorL[1] - 100} rx={420} ry={300} color={P.goldGlow} opacity={0.4} />
        <Beam x1a={doorL[0]} x1b={doorR[0]} y1={doorTop} x2a={300} x2b={1620} y2={1080} color={P.goldGlow} opacity={0.12} />
        <Dust x={560} y={300} w={800} h={700} count={36} seed="cordust" color={P.goldGlow} opacity={0.5} />
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      {/* foreground: near door frame edge on the right, slightly out of focus */}
      <Layer depth={1.5} camera={camera} blur={6}>
        <rect x={1780} y={-100} width={260} height={1300} fill={mix(P.charcoal, P.void, 0.4)} />
        <rect x={1780} y={-100} width={10} height={1300} fill={P.goldLight} opacity={0.18} />
        <rect x={-160} y={-100} width={200} height={1300} fill={alpha(P.void, 0.6)} />
      </Layer>
      <Grade vignette={0.75} />
    </AbsoluteFill>
  );
};
