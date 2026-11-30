/* Office1997 — a cold late-1990s office in crisis: blinds, fluorescent panels, beige CRTs,
   a whiteboard with a falling line, paper everywhere. Clear floor for characters at x 640–1180, y 880–1000. */
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { alpha, LIGHT, mix, P, SW, useUid } from "../style";
import { CRTMonitor, DeskLamp, DeskPhone, FilingCabinet, Keyboard, Mug, PaperStack, Plant, SideChair, WallClock } from "../props/objects";
import { Beam, Dust, Glow, Grade, Layer, lightMix, PlaceProps } from "./common";
import { CityVista } from "./CityNight";

const FLOOR = 740; // back wall floor line

export const Office1997: React.FC<PlaceProps> = ({ light = "day", camera, children }) => {
  const g = useUid("of");
  const L = LIGHT[light];
  const night = light === "night";
  const wall = lightMix(light, mix(P.mist, P.steel, 0.35), mix(P.steel, P.navy, 0.3), mix(P.steelDeep, P.navy, 0.3));
  const floor = lightMix(light, mix(P.steelDark, P.charcoal, 0.25), mix(P.steelDeep, P.charcoal, 0.3), mix(P.navy, P.charcoal, 0.3));
  const ceil = lightMix(light, mix(P.mist, P.ivory, 0.2), mix(P.steel, P.navy, 0.2), mix(P.steelDeep, P.navy, 0.4));
  const screenGlow = night ? P.mist : P.steelLight;
  const sh = night ? 0.35 : light === "dusk" ? 0.2 : 0.05;
  const blindsY0 = 150;
  const blindsY1 = 600;
  return (
    <AbsoluteFill style={{ background: wall, overflow: "hidden" }}>
      {/* outside the window */}
      <Layer depth={0.2} camera={camera}>
        <g transform="translate(60 60) scale(0.48)">
          <CityVista light={light} base={1200} seed="ofv" moon={{ x: 1400, y: 300 }} />
        </g>
      </Layer>
      {/* room */}
      <Layer depth={0.7} camera={camera}>
        <defs>
          <linearGradient id={`${g}w`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={mix(wall, L.haze, 0.15)} />
            <stop offset="100%" stopColor={mix(wall, P.void, 0.25)} />
          </linearGradient>
          <linearGradient id={`${g}f`} x1="0" y1={FLOOR} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(floor, L.haze, 0.1)} />
            <stop offset="100%" stopColor={mix(floor, P.void, 0.35)} />
          </linearGradient>
        </defs>
        {/* back wall with window cut-out */}
        <path d={`M -300 0 L 2220 0 L 2220 ${FLOOR} L -300 ${FLOOR} Z M 110 ${blindsY0} L 110 ${blindsY1} L 930 ${blindsY1} L 930 ${blindsY0} Z`} fill={`url(#${g}w)`} fillRule="evenodd" />
        {/* ceiling band + fluorescent panels */}
        <rect x={-300} y={-200} width={2520} height={290} fill={ceil} />
        <rect x={-300} y={86} width={2520} height={6} fill={P.void} opacity={0.2} />
        {[-100, 380, 860, 1340, 1820].map((x, i) => (
          <g key={x}>
            <rect x={x} y={40} width={300} height={30} fill={i === 2 && night ? mix(P.mist, P.navy, 0.5) : P.ivory} opacity={night ? 0.55 : 0.9} />
            <rect x={x} y={40} width={300} height={30} fill="none" stroke={P.steel} strokeWidth={2} opacity={0.5} />
            {[1, 2, 3].map((k) => (
              <path key={k} d={`M ${x + k * 75} 40 L ${x + k * 75} 70`} stroke={P.steel} strokeWidth={1.5} opacity={0.4} />
            ))}
            <Glow cx={x + 150} cy={90} rx={260} ry={90} color={P.ivory} opacity={night ? 0.08 : 0.18} />
          </g>
        ))}
        {/* window frame + blinds */}
        <rect x={104} y={blindsY0 - 6} width={832} height={blindsY1 - blindsY0 + 12} fill="none" stroke={mix(P.mist, P.steel, 0.4)} strokeWidth={10} />
        {new Array(Math.floor((blindsY1 - blindsY0) / 15)).fill(0).map((_, i) => {
          const y = blindsY0 + i * 15;
          const pulled = y < 230;
          return <rect key={i} x={110} y={y} width={820} height={pulled ? 13 : 7} fill={mix(P.mist, P.ivory, 0.2)} opacity={pulled ? 0.95 : 0.85} />;
        })}
        <path d="M 330 150 L 330 600 M 710 150 L 710 600" stroke={P.steelLight} strokeWidth={1.5} opacity={0.5} />
        <rect x={100} y={blindsY1} width={840} height={16} fill={mix(P.mist, P.ivory, 0.3)} />
        <rect x={100} y={blindsY1 + 16} width={840} height={6} fill={P.void} opacity={0.2} />
        {/* radiator under the window */}
        <rect x={180} y={640} width={680} height={70} rx={6} fill={mix(wall, P.void, 0.12)} />
        {new Array(22).fill(0).map((_, i) => (
          <rect key={i} x={196 + i * 30} y={648} width={14} height={54} rx={4} fill={mix(wall, P.ivory, 0.12)} opacity={0.7} />
        ))}
        {/* whiteboard with a falling chart (no words) */}
        <g transform="translate(1080 190)">
          <rect x={-6} y={-6} width={572} height={342} rx={4} fill={mix(P.steel, P.mist, 0.3)} />
          <rect x={0} y={0} width={560} height={330} fill={mix(P.ivory, P.mist, night ? 0.6 : 0.15)} />
          <path d="M 50 40 L 50 280 L 520 280" stroke={P.steelDark} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M 60 80 L 130 96 L 190 92 L 250 140 L 300 132 L 360 190 L 420 214 L 490 262" stroke={P.bronze} strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M 470 248 L 492 264 L 466 268" stroke={P.bronze} strokeWidth={6} fill="none" strokeLinecap="round" />
          <circle cx={360} cy={190} r={26} fill="none" stroke={P.steelDark} strokeWidth={3} opacity={0.8} />
          <rect x={30} y={300} width={500} height={10} fill={P.steelLight} />
          <rect x={410} y={24} width={56} height={52} fill={P.goldLight} opacity={0.85} transform="rotate(4 438 50)" />
          <rect x={476} y={30} width={56} height={52} fill={P.goldLight} opacity={0.7} transform="rotate(-3 504 56)" />
          {[0, 1].map((i) => (
            <path key={i} d={`M ${420 + i * 66} ${44 + i * 6} L ${452 + i * 66} ${44 + i * 6} M ${420 + i * 66} ${56 + i * 6} L ${446 + i * 66} ${56 + i * 6}`} stroke={P.steelDark} strokeWidth={3} opacity={0.6} />
          ))}
        </g>
        <WallClock x={1760} y={210} r={36} shade={sh} />
        <FilingCabinet x={1690} y={FLOOR} drawers={4} w={100} color={P.steel} shade={sh + 0.05} />
        <FilingCabinet x={1800} y={FLOOR} drawers={4} w={100} color={P.steel} shade={sh + 0.12} />
        <PaperStack x={1740} y={FLOOR - 208} s={0.8} n={8} shade={sh} seed="fc1" />
        {/* floor */}
        <rect x={-300} y={FLOOR} width={2520} height={500} fill={`url(#${g}f)`} />
        {new Array(17).fill(0).map((_, i) => {
          const xb = -400 + i * 170;
          const xf = 960 + (xb - 960) * 2.2;
          return <path key={i} d={`M ${xb} ${FLOOR} L ${xf} 1180`} stroke={P.void} strokeWidth={SW.fine} opacity={0.16} />;
        })}
        {[790, 860, 960].map((y) => (
          <path key={y} d={`M -300 ${y} L 2220 ${y}`} stroke={P.void} strokeWidth={SW.fine} opacity={0.12} />
        ))}
        {/* striped window light on the floor */}
        {light !== "night"
          ? new Array(10).fill(0).map((_, i) => (
              <polygon key={i} points={`${150 + i * 24},${FLOOR} ${900 + i * 24},${FLOOR} ${1180 + i * 60},${FLOOR + 220} ${300 + i * 60},${FLOOR + 220}`} fill={mix(L.haze, P.ivory, 0.5)} opacity={0.025} />
            ))
          : null}
        <Beam x1a={110} x1b={930} y1={240} x2a={400} x2b={1500} y2={1000} color={L.haze} opacity={night ? 0.04 : 0.12} />
        {/* back desk row with a partition */}
        <rect x={-40} y={540} width={760} height={200} fill={mix(P.steel, P.navy, 0.15 + sh)} />
        <rect x={-40} y={534} width={760} height={10} rx={3} fill={mix(P.mist, P.steel, 0.3)} />
        {new Array(12).fill(0).map((_, i) => (
          <path key={i} d={`M ${-40 + i * 64} 548 L ${-40 + i * 64} 736`} stroke={P.void} strokeWidth={1} opacity={0.12} />
        ))}
        <CRTMonitor x={260} y={540} s={0.7} glow={screenGlow} screen="text" shade={sh} />
        <CRTMonitor x={560} y={540} s={0.7} glow={screenGlow} on={false} shade={sh + 0.1} />
        <PaperStack x={90} y={540} s={0.8} n={9} seed="bd1" shade={sh} />
        <Plant x={760} y={FLOOR} s={0.7} shade={sh + 0.1} seed="ofp" />
        <Dust x={150} y={180} w={900} h={500} count={30} seed="ofd" color={P.ivory} opacity={0.35} />
      </Layer>
      {/* desk cluster on the right (character plane depth) */}
      <Layer depth={0.95} camera={camera}>
        <g>
          <SideChair x={1500} y={900} s={0.82} kind="office" flip shade={sh + 0.15} />
          {/* desk */}
          <rect x={1080} y={736} width={760} height={18} rx={3} fill={mix(P.beige, P.steel, 0.35)} />
          <rect x={1080} y={754} width={760} height={150} fill={mix(P.steelDark, P.navy, sh)} />
          <rect x={1080} y={754} width={760} height={12} fill={P.void} opacity={0.3} />
          <rect x={1110} y={780} width={180} height={110} fill={mix(P.steel, P.navy, 0.1 + sh)} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={1170} y={796 + i * 34} width={60} height={6} rx={3} fill={P.mist} opacity={0.4} />
          ))}
          <CRTMonitor x={1300} y={738} s={0.95} glow={screenGlow} screen="chart-down" shade={sh} />
          {night ? <Glow cx={1290} cy={620} rx={240} ry={160} color={P.mist} opacity={0.25} /> : null}
          <CRTMonitor x={1640} y={738} s={0.8} glow={screenGlow} screen="text" shade={sh + 0.05} />
          <Keyboard x={1310} y={758} s={0.9} />
          <PaperStack x={1500} y={738} s={0.9} n={12} seed="dk1" shade={sh} />
          <PaperStack x={1505} y={738 - 60} s={0.7} n={5} seed="dk2" shade={sh} />
          <Mug x={1450} y={738} s={0.9} color={P.ivoryDim} steam={false} />
          <DeskPhone x={1170} y={738} s={0.9} shade={sh} />
          <DeskLamp x={1760} y={738} s={0.7} on={night} flip />
          {/* scattered sheets on the floor */}
          {new Array(6).fill(0).map((_, i) => (
            <polygon
              key={i}
              points={`0,0 46,4 42,30 -4,26`}
              transform={`translate(${1000 + random(`sh${i}`) * 700} ${900 + random(`shy${i}`) * 70}) rotate(${random(`shr${i}`) * 50 - 25})`}
              fill={P.ivory}
              opacity={0.55}
            />
          ))}
        </g>
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      {/* foreground: back of a big CRT and binders, out of focus, bottom-left */}
      <Layer depth={1.45} camera={camera} blur={7}>
        <rect x={-200} y={890} width={560} height={300} fill={mix(P.steelDark, P.void, 0.45)} />
        <rect x={-200} y={884} width={560} height={12} fill={mix(P.mist, P.void, 0.3)} />
        <path d="M 30 890 L 60 700 L 290 700 L 330 890 Z" fill={mix(P.beige, P.void, 0.7)} />
        {new Array(6).fill(0).map((_, i) => (
          <path key={i} d={`M ${80 + i * 34} 730 L ${80 + i * 34} 760`} stroke={P.void} strokeWidth={6} opacity={0.4} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={340 + i * 34} y={780 - i * 2} width={30} height={110 + i * 2} fill={mix(i % 2 ? P.steel : P.bronze, P.void, 0.45)} />
        ))}
        <rect x={-200} y={890} width={560} height={3} fill={alpha(P.ivory, 0.2)} />
      </Layer>
      <Grade vignette={0.6} tint={P.steel} tintOpacity={0.15} />
    </AbsoluteFill>
  );
};
