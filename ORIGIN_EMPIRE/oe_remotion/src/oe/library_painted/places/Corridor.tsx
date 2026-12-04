/* Corridor (painted) — plaster-and-wood office corridor in one-point perspective, ending at a door that opens
   onto warm light. Same geometry as v1: corridorSpot(t) is the v1 function. */
import React from "react";
import { AbsoluteFill } from "remotion";
import { corridorSpot } from "../../library/places/Corridor";
import { cel, inkOf, lightMix, mix, P, SW, useUid, W } from "../style";
import { BrushDefs, F, Glow, Motes, PaintGrade, Ray } from "../texture";
import { Layer, PlaceProps, poly, PPlant } from "./common";

export { corridorSpot };

const HZ = 500;
const EYE = 390;
const Wd = 400;
const H = 650;
const FAR = 2.0;
const P3 = (inv: number, wx: number, h = 0) => {
  const s = 1 / inv;
  return [960 + wx * s, HZ + EYE * s - h * s] as const;
};

export const Corridor: React.FC<PlaceProps & { doorOpen?: number }> = ({ light = "night", camera, children, doorOpen = 0.55 }) => {
  const g = useUid("pcor");
  const night = light === "night";
  const sh = night ? 0.4 : light === "dusk" ? 0.18 : 0;
  const wall = lightMix(light, W.plaster, mix(W.plaster, W.rose, 0.25), mix(W.plasterShade, W.night, 0.55));
  const wains = lightMix(light, W.woodMid, mix(W.woodMid, W.plum, 0.2), mix(W.wood, W.night, 0.45));
  const floor = lightMix(light, W.woodLight, mix(W.woodMid, W.rose, 0.2), mix(W.wood, W.night, 0.5));
  const ceil = lightMix(light, mix(W.plaster, W.cream, 0.4), mix(W.plaster, W.plum, 0.3), mix(W.plasterShade, W.night, 0.65));
  const outside = night ? P.goldGlow : light === "dusk" ? "#FFD39A" : "#FFF4D6";
  const lampsOn = light === "day" ? [false, false, false, false, false] : night ? [true, false, true, false, true] : [true, true, true, true, true];
  const doorL = P3(FAR, -100, 0);
  const doorR = P3(FAR, 100, 0);
  const doorTop = P3(FAR, 0, 480)[1];
  const leaf = (doorR[0] - doorL[0]) / 2;
  const open = Math.max(0, Math.min(1, doorOpen));
  const near = 0.3;
  const doors = [
    { side: -1, a: 1.75, b: 1.58 },
    { side: 1, a: 1.55, b: 1.38 },
    { side: -1, a: 1.25, b: 1.05 },
    { side: 1, a: 0.98, b: 0.8 },
    { side: -1, a: 0.62, b: 0.45 },
  ];
  const lamps = [1.85, 1.53, 1.2, 0.88, 0.55];
  return (
    <AbsoluteFill style={{ background: W.nightDeep, overflow: "hidden" }}>
      <Layer depth={0.85} camera={camera}>
        <BrushDefs />
        <defs>
          <linearGradient id={`${g}fl`} x1="0" y1={HZ + EYE / FAR} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(floor, outside, 0.45)} />
            <stop offset="30%" stopColor={floor} />
            <stop offset="100%" stopColor={mix(floor, W.nightDeep, 0.35)} />
          </linearGradient>
          <linearGradient id={`${g}lw`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={mix(wall, W.nightDeep, 0.3)} />
            <stop offset="100%" stopColor={mix(wall, outside, 0.25)} />
          </linearGradient>
          <linearGradient id={`${g}rw`} x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor={mix(wall, W.nightDeep, 0.3)} />
            <stop offset="100%" stopColor={mix(wall, outside, 0.25)} />
          </linearGradient>
        </defs>
        <g filter={F.wobble}>
          <polygon points={poly([P3(FAR, -Wd, H), P3(near, -Wd, H), P3(near, -Wd), P3(FAR, -Wd)])} fill={`url(#${g}lw)`} />
          <polygon points={poly([P3(FAR, Wd, H), P3(near, Wd, H), P3(near, Wd), P3(FAR, Wd)])} fill={`url(#${g}rw)`} />
          <polygon points={poly([P3(FAR, -Wd, H), P3(FAR, Wd, H), P3(near, Wd, H), P3(near, -Wd, H)])} fill={ceil} />
          <polygon points={poly([P3(FAR, -Wd), P3(FAR, Wd), P3(near, Wd), P3(near, -Wd)])} fill={`url(#${g}fl)`} />
          <polygon points={poly([P3(FAR, -Wd, H), P3(FAR, Wd, H), P3(FAR, Wd), P3(FAR, -Wd)])} fill={mix(wall, outside, 0.3)} />
          {/* floor boards converging to the door */}
          {[-320, -240, -160, -80, 0, 80, 160, 240, 320].map((wx) => (
            <path key={wx} d={`M ${P3(FAR, wx)[0]} ${P3(FAR, wx)[1]} L ${P3(near, wx)[0]} ${P3(near, wx)[1]}`} stroke={mix(floor, W.ink, 0.4)} strokeWidth={SW.set} opacity={0.45} />
          ))}
          {/* wainscot panels */}
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <polygon points={poly([P3(FAR, sd * Wd, 240), P3(near, sd * Wd, 240), P3(near, sd * Wd), P3(FAR, sd * Wd)])} fill={wains} stroke={inkOf(wains)} strokeWidth={SW.set} />
              <polygon points={poly([P3(FAR, sd * Wd, 30), P3(near, sd * Wd, 30), P3(near, sd * Wd), P3(FAR, sd * Wd)])} fill={cel(wains)} />
              <path d={`M ${P3(FAR, sd * Wd, 244)[0]} ${P3(FAR, sd * Wd, 244)[1]} L ${P3(near, sd * Wd, 244)[0]} ${P3(near, sd * Wd, 244)[1]}`} stroke={mix(W.woodLight, outside, 0.3)} strokeWidth={5} />
            </g>
          ))}
          {/* side doors */}
          {doors.map((dd, i) => {
            const x = dd.side * Wd;
            const frame = [P3(dd.a + 0.02, x, 500), P3(dd.b - 0.02, x, 500), P3(dd.b - 0.02, x), P3(dd.a + 0.02, x)];
            const leafPts = [P3(dd.a, x, 480), P3(dd.b, x, 480), P3(dd.b, x), P3(dd.a, x)];
            const glass = [P3(dd.a - 0.025, x, 450), P3(dd.b + 0.025, x, 450), P3(dd.b + 0.025, x, 300), P3(dd.a - 0.025, x, 300)];
            const knob = P3(dd.b + 0.025, x, 230);
            const sc = 1 / dd.b;
            const doorCol = mix(i % 2 ? W.tealDark : W.wood, W.nightDeep, sh);
            return (
              <g key={i}>
                <polygon points={poly(frame)} fill={mix(W.woodDeep, W.nightDeep, sh)} stroke={inkOf(W.woodDeep)} strokeWidth={1.5} />
                <polygon points={poly(leafPts)} fill={doorCol} stroke={inkOf(doorCol)} strokeWidth={SW.set} />
                <polygon points={poly(glass)} fill={night && i === 2 ? P.goldLight : mix(W.skyPale, W.nightDeep, sh)} opacity={0.85} />
                <circle cx={knob[0]} cy={knob[1]} r={5 * sc} fill={P.goldLight} stroke={inkOf(P.gold)} strokeWidth={1} />
              </g>
            );
          })}
          {/* the end door: open onto warm light */}
          <polygon points={poly([P3(FAR, -130, 520), P3(FAR, 130, 520), P3(FAR, 130), P3(FAR, -130)])} fill={mix(W.woodDeep, W.nightDeep, sh * 0.5)} stroke={inkOf(W.woodDeep)} strokeWidth={2} />
          <rect x={doorL[0]} y={doorTop} width={doorR[0] - doorL[0]} height={doorL[1] - doorTop} fill={outside} />
          {/* a glimpse of garden outside: hedge and sky */}
          <rect x={doorL[0]} y={doorL[1] - 70} width={doorR[0] - doorL[0]} height={70} fill={mix(W.leafLight, outside, 0.45)} />
          <rect x={doorL[0]} y={doorTop} width={leaf} height={doorL[1] - doorTop} fill={mix(W.tealDark, W.nightDeep, sh)} stroke={inkOf(W.tealDark)} strokeWidth={1.5} />
          <rect x={doorL[0] + 10} y={doorTop + 16} width={leaf - 20} height={70} fill={outside} opacity={0.6} />
          <polygon
            points={`${doorR[0] - leaf},${doorTop} ${doorR[0] - leaf + leaf * (1 - open)},${doorTop + 8 * open} ${doorR[0] - leaf + leaf * (1 - open)},${doorL[1] + 10 * open} ${doorR[0] - leaf},${doorL[1]}`}
            fill={mix(W.tealDark, W.nightDeep, sh * 0.6)}
            stroke={inkOf(W.tealDark)}
            strokeWidth={1.5}
          />
        </g>
        {/* exit pictogram (no words) */}
        <g transform={`translate(960 ${doorTop - 44})`}>
          <Glow cx={0} cy={0} rx={90} ry={40} color={W.leafLight} opacity={0.4} />
          <rect x={-34} y={-14} width={68} height={28} rx={4} fill={W.leaf} stroke={W.ink} strokeWidth={1.5} />
          <path d="M -24 0 L 4 0 M -6 -8 L 4 0 L -6 8" stroke={W.cream} strokeWidth={4} fill="none" strokeLinecap="round" />
          <rect x={12} y={-9} width={14} height={18} fill="none" stroke={W.cream} strokeWidth={3} />
        </g>
        <PPlant x={P3(1.9, -Wd + 70)[0]} y={P3(1.9, -Wd + 70)[1]} s={0.6} shade={sh} seed="pcorp" />
        <PPlant x={P3(0.95, Wd - 60)[0]} y={P3(0.95, Wd - 60)[1]} s={1.0} shade={sh} seed="pcorp2" pot={W.teal} />
        {/* flush ceiling lamps */}
        {lamps.map((inv, i) => {
          const c = P3(inv, 0, H);
          const s = 1 / inv;
          const on = lampsOn[i];
          return (
            <g key={i}>
              {on ? <Glow cx={c[0]} cy={c[1] + 20 * s} rx={200 * s} ry={110 * s} color={P.goldGlow} opacity={0.5} /> : null}
              {on ? <Glow cx={P3(inv, 0)[0]} cy={P3(inv, 0)[1]} rx={220 * s} ry={50 * s} color={P.goldGlow} opacity={0.3} /> : null}
              <ellipse cx={c[0]} cy={c[1] + 6 * s} rx={46 * s} ry={9 * s} fill={on ? P.goldGlow : mix(W.creamShade, W.steelBlue, 0.25)} stroke={inkOf(P.gold)} strokeWidth={1.5} />
            </g>
          );
        })}
        {/* light spill from the doorway */}
        <polygon points={poly([doorL, doorR, P3(0.55, 320), P3(0.55, -320)])} fill={outside} opacity={0.16} filter={F.bleed} />
        <Glow cx={960} cy={doorL[1] - 100} rx={460} ry={320} color={outside} opacity={0.45} />
        <Ray x1a={doorL[0]} x1b={doorR[0]} y1={doorTop} x2a={300} x2b={1620} y2={1080} color={outside} opacity={0.2} />
        <Motes x={560} y={300} w={800} h={700} count={34} seed="pcord" color={P.goldGlow} opacity={0.55} />
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      <Layer depth={1.5} camera={camera} blur={6}>
        <rect x={1780} y={-100} width={260} height={1300} fill={mix(W.woodDeep, W.nightDeep, 0.35)} />
        <rect x={1780} y={-100} width={10} height={1300} fill={P.goldLight} opacity={0.25} />
        <rect x={-160} y={-100} width={200} height={1300} fill={mix(W.woodDeep, W.nightDeep, 0.5)} opacity={0.8} />
      </Layer>
      <PaintGrade light={light} vignette={0.55} tint={P.gold} tintOpacity={0.1} />
    </AbsoluteFill>
  );
};
