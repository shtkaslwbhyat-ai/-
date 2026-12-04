/* Office1997 (painted) — a late-1990s office in crisis, painted: venetian blinds with city light slicing through,
   pale green-grey walls, beige CRTs, a whiteboard with a falling line, papers everywhere.
   Same API as v1. Clear floor for characters x 640–1180, y 880–1000. */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { cel, inkOf, LIGHT, lightMix, mix, P, SW, useUid, W } from "../style";
import { BrushDefs, F, Glow, Motes, PaintGrade, Ray } from "../texture";
import { Inked, Layer, Mug, PaintedCity, PlaceProps, PLamp, PMonitor, PPapers, PPlant } from "./common";

const FLOOR = 740;

const Cabinet: React.FC<{ x: number; y: number; w: number; drawers: number; color: string }> = ({ x, y, w, drawers, color }) => {
  const h = drawers * 52;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={-h} width={w} height={h} rx={4} fill={color} stroke={inkOf(color)} strokeWidth={SW.set} />
      <rect x={w - 14} y={-h} width={14} height={h} fill={cel(color)} />
      {new Array(drawers).fill(0).map((_, i) => (
        <g key={i}>
          <rect x={8} y={-h + 6 + i * 52} width={w - 22} height={42} rx={3} fill="none" stroke={inkOf(color)} strokeWidth={1.4} />
          <rect x={w / 2 - 18} y={-h + 20 + i * 52} width={26} height={6} rx={3} fill={mix(color, W.ink, 0.5)} />
        </g>
      ))}
    </g>
  );
};

export const Office1997: React.FC<PlaceProps> = ({ light = "day", camera, children }) => {
  const f = useCurrentFrame();
  const g = useUid("pof");
  const L = LIGHT[light];
  const night = light === "night";
  const sh = night ? 0.4 : light === "dusk" ? 0.18 : 0.03;
  const wall = lightMix(light, "#C9D3C0", mix("#C9D3C0", W.rose, 0.3), mix("#8E9AA0", W.night, 0.55));
  const floor = lightMix(light, "#7E8C8A", mix("#7E8C8A", W.plum, 0.3), mix("#55606A", W.night, 0.5));
  const ceil = lightMix(light, "#E4E6D8", mix("#E4E6D8", W.rose, 0.3), mix("#9AA2A6", W.night, 0.6));
  const sunCol = light === "dusk" ? W.peach : light === "day" ? "#FFF2D0" : W.moonGlow;
  const desk = mix(W.beige, W.nightDeep, sh);
  const screen = night ? "#A9D8D0" : "#9FD0C6";
  const by0 = 150;
  const by1 = 600;
  return (
    <AbsoluteFill style={{ background: wall, overflow: "hidden" }}>
      <Layer depth={0.2} camera={camera}>
        <BrushDefs />
        <g transform="translate(60 60) scale(0.48)">
          <PaintedCity light={light} base={1200} seed="pofv" clouds={false} sun={{ x: 1300, y: light === "dusk" ? 950 : 300 }} />
        </g>
      </Layer>
      <Layer depth={0.7} camera={camera}>
        <defs>
          <linearGradient id={`${g}w`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={mix(wall, sunCol, 0.2)} />
            <stop offset="100%" stopColor={mix(wall, W.nightDeep, 0.2)} />
          </linearGradient>
          <linearGradient id={`${g}f`} x1="0" y1={FLOOR} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(floor, sunCol, 0.15)} />
            <stop offset="100%" stopColor={mix(floor, W.nightDeep, 0.3)} />
          </linearGradient>
        </defs>
        <g filter={F.wobble}>
          <path d={`M -300 0 L 2220 0 L 2220 ${FLOOR} L -300 ${FLOOR} Z M 110 ${by0} L 110 ${by1} L 930 ${by1} L 930 ${by0} Z`} fill={`url(#${g}w)`} fillRule="evenodd" />
          <rect x={-300} y={-200} width={2520} height={290} fill={ceil} />
          <rect x={-300} y={86} width={2520} height={8} fill={cel(ceil)} />
          {[-100, 380, 860, 1340, 1820].map((x, i) => (
            <rect key={x} x={x} y={40} width={300} height={30} rx={4} fill={i === 2 && night ? mix(W.cream, W.night, 0.5) : W.cream} stroke={inkOf(ceil)} strokeWidth={1.5} opacity={night ? 0.7 : 1} />
          ))}
          {/* window frame and blinds */}
          <rect x={104} y={by0 - 6} width={832} height={by1 - by0 + 12} fill="none" stroke={mix(W.cream, W.nightDeep, sh)} strokeWidth={12} />
          {new Array(Math.floor((by1 - by0) / 15)).fill(0).map((_, i) => {
            const y = by0 + i * 15;
            const pulled = y < 230;
            return <rect key={i} x={110} y={y} width={820} height={pulled ? 13 : 7} fill={mix(W.cream, W.nightDeep, sh * 0.8)} opacity={pulled ? 0.95 : 0.85} />;
          })}
          <rect x={100} y={by1} width={840} height={16} fill={mix(W.cream, W.nightDeep, sh)} stroke={inkOf(W.cream)} strokeWidth={1.5} />
          {/* radiator */}
          <rect x={180} y={640} width={680} height={70} rx={8} fill={mix(wall, W.cream, 0.3)} stroke={inkOf(wall)} strokeWidth={1.5} />
          {new Array(22).fill(0).map((_, i) => (
            <rect key={i} x={196 + i * 30} y={648} width={14} height={54} rx={5} fill={cel(mix(wall, W.cream, 0.3), 0.2)} />
          ))}
          {/* whiteboard with a falling line + sticky notes (no words) */}
          <g transform="translate(1080 190)">
            <rect x={-8} y={-8} width={576} height={346} rx={6} fill={mix(W.steelBlue, W.nightDeep, sh)} stroke={W.ink} strokeWidth={1.5} />
            <rect x={0} y={0} width={560} height={330} fill={mix(W.cream, W.nightDeep, sh)} />
            <path d="M 50 40 L 50 280 L 520 280" stroke={W.steelDark} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M 60 80 L 130 96 L 190 92 L 250 140 L 300 132 L 360 190 L 420 214 L 490 262" stroke={W.ember} strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M 470 248 L 492 264 L 466 268" stroke={W.ember} strokeWidth={6} fill="none" strokeLinecap="round" />
            <circle cx={360} cy={190} r={26} fill="none" stroke={W.steelDark} strokeWidth={3} />
            <rect x={410} y={24} width={56} height={52} fill={P.goldLight} transform="rotate(4 438 50)" stroke={inkOf(P.goldLight)} strokeWidth={1} />
            <rect x={476} y={30} width={56} height={52} fill="#E9A99A" transform="rotate(-3 504 56)" stroke={inkOf("#E9A99A")} strokeWidth={1} />
            <rect x={30} y={300} width={500} height={10} fill={W.steelBlue} />
          </g>
          {/* wall clock */}
          <g transform="translate(1760 210)">
            <circle r={38} fill={W.cream} stroke={W.ink} strokeWidth={3} />
            <path d={`M 0 0 L 0 -24 M 0 0 L ${16 * Math.cos(f / 300)} ${16 * Math.sin(f / 300)}`} stroke={W.ink} strokeWidth={3} strokeLinecap="round" />
          </g>
          <Cabinet x={1690} y={FLOOR} w={100} drawers={4} color={mix(W.steelBlue, W.nightDeep, sh)} />
          <Cabinet x={1800} y={FLOOR} w={100} drawers={4} color={mix("#8FA5A3", W.nightDeep, sh)} />
          <PPapers x={1740} y={FLOOR - 208} s={0.8} n={8} seed="pfc1" />
          {/* floor */}
          <rect x={-300} y={FLOOR} width={2520} height={500} fill={`url(#${g}f)`} />
          {new Array(17).fill(0).map((_, i) => {
            const xb = -400 + i * 170;
            return <path key={i} d={`M ${xb} ${FLOOR} L ${960 + (xb - 960) * 2.2} 1180`} stroke={mix(floor, W.ink, 0.35)} strokeWidth={SW.set} opacity={0.4} />;
          })}
          {/* back desk row with partition */}
          <rect x={-40} y={540} width={760} height={200} fill={mix("#8FA5A3", W.nightDeep, sh + 0.05)} stroke={inkOf("#8FA5A3")} strokeWidth={SW.set} />
          <rect x={-40} y={534} width={760} height={10} rx={3} fill={mix(W.cream, W.nightDeep, sh)} />
        </g>
        {/* blind-sliced light across the floor and wall */}
        {!night
          ? new Array(9).fill(0).map((_, i) => <polygon key={i} points={`${150 + i * 26},${FLOOR} ${880 + i * 26},${FLOOR} ${1180 + i * 64},${FLOOR + 230} ${300 + i * 64},${FLOOR + 230}`} fill={sunCol} opacity={0.06} />)
          : null}
        <Ray x1a={110} x1b={930} y1={240} x2a={400} x2b={1500} y2={1000} color={sunCol} opacity={night ? 0.08 : 0.22} />
        <PMonitor x={260} y={540} s={0.7} glow={screen} shade={sh} />
        <PMonitor x={560} y={540} s={0.7} on={false} shade={sh} />
        <PPapers x={90} y={540} s={0.8} n={9} seed="pbd1" />
        <PPlant x={790} y={FLOOR} s={0.8} shade={sh} seed="pofp" />
        <Motes x={150} y={180} w={900} h={500} count={30} seed="pofd" color={sunCol} opacity={0.5} />
      </Layer>
      <Layer depth={0.95} camera={camera}>
        <g filter={F.wobble}>
          <Inked d="M 1080 736 L 1840 736 L 1840 754 L 1080 754 Z" fill={desk} />
          <Inked d="M 1080 754 L 1840 754 L 1840 904 L 1080 904 Z" fill={cel(desk, 0.25)} />
          <rect x={1110} y={780} width={180} height={110} fill={cel(desk, 0.35)} stroke={inkOf(desk)} strokeWidth={1.5} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={1170} y={796 + i * 34} width={60} height={6} rx={3} fill={W.cream} opacity={0.6} />
          ))}
        </g>
        <PMonitor x={1300} y={738} s={0.95} glow={screen} screen="chart-down" shade={sh} />
        <PMonitor x={1640} y={738} s={0.8} glow={screen} shade={sh} />
        <Inked d="M 1230 758 L 1390 758 L 1380 742 L 1240 742 Z" fill={mix(W.beige, W.nightDeep, sh)} w={1.5} />
        <PPapers x={1500} y={738} s={0.9} n={12} seed="pdk1" />
        <Mug x={1450} y={738} s={0.9} color={W.cream} steam={!night} />
        <PLamp x={1770} y={738} s={0.7} on={night || light === "dusk"} flip />
        {new Array(6).fill(0).map((_, i) => (
          <polygon key={i} points="0,0 46,4 42,30 -4,26" transform={`translate(${1000 + random(`psh${i}`) * 700} ${900 + random(`pshy${i}`) * 70}) rotate(${random(`pshr${i}`) * 50 - 25})`} fill={W.cream} stroke={inkOf(W.cream)} strokeWidth={1} opacity={0.9} />
        ))}
        {night ? <Glow cx={1290} cy={620} rx={260} ry={170} color={screen} opacity={0.3} /> : null}
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      <Layer depth={1.45} camera={camera} blur={6}>
        <rect x={-200} y={890} width={560} height={300} fill={mix(W.steelDark, W.nightDeep, 0.35)} />
        <path d="M 30 890 L 60 700 L 290 700 L 330 890 Z" fill={mix(W.beige, W.nightDeep, 0.55)} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={340 + i * 34} y={780 - i * 2} width={30} height={110 + i * 2} fill={mix([W.ember, W.teal, P.gold, W.leaf][i], W.nightDeep, 0.4)} />
        ))}
      </Layer>
      <PaintGrade light={light} vignette={0.45} tint={night ? W.nightMid : W.teal} tintOpacity={0.12} />
      {/* ambient wash colour of the hour */}
      <AbsoluteFill style={{ background: L.ambient, opacity: night ? 0.12 : 0.05, mixBlendMode: "multiply", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
