/* Workshop — close-up of an electronics bench: circuit board under a magnifier lamp,
   soldering iron with smoke, scope trace, multimeter, parts drawers. Clear left third for a
   character framed waist-up (WORKSHOP_SPOT). */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { alpha, LIGHT, mix, P, pulse, SW, useUid } from "../style";
import { Multimeter, Mug, Oscilloscope, PCB, SolderingStation } from "../props/objects";
import { Dust, Glow, Grade, Layer, lightMix, PlaceProps } from "./common";

export const WORKSHOP_SPOT = { x: 300, y: 1260, scale: 1.55 };

export const Workshop: React.FC<PlaceProps> = ({ light = "night", camera, children }) => {
  const f = useCurrentFrame();
  const g = useUid("ws");
  const L = LIGHT[light];
  const wall = lightMix(light, mix(P.steelDark, P.steel, 0.4), mix(P.navyLift, P.bronze, 0.12), mix(P.navy, P.void, 0.25));
  const bench = lightMix(light, mix(P.woodLight, P.beige, 0.25), P.woodLight, mix(P.wood, P.navy, 0.2));
  const benchY = 540;
  return (
    <AbsoluteFill style={{ background: wall, overflow: "hidden" }}>
      {/* back wall, soft focus */}
      <Layer depth={0.35} camera={camera} blur={2.5}>
        <rect x={-300} y={-200} width={2520} height={benchY + 220} fill={wall} />
        {/* parts drawer cabinets */}
        {[0, 1].map((k) => (
          <g key={k} transform={`translate(${220 + k * 1180} 120)`}>
            <rect x={-10} y={-10} width={420} height={330} rx={6} fill={mix(P.steelDeep, P.void, 0.2)} />
            {new Array(6).fill(0).map((_, r) =>
              new Array(8).fill(0).map((__, c) => (
                <g key={`${r}-${c}`}>
                  <rect x={c * 50} y={r * 52} width={44} height={44} rx={3} fill={mix(P.mist, P.steel, 0.5)} opacity={0.55} />
                  <rect x={c * 50 + 12} y={r * 52 + 8} width={20} height={6} fill={P.ivory} opacity={0.5} />
                  <rect x={c * 50 + 16} y={r * 52 + 30} width={12} height={4} rx={2} fill={P.void} opacity={0.4} />
                  <rect x={c * 50 + 6} y={r * 52 + 20} width={32} height={8} fill={random(`dr${k}${r}${c}`) > 0.5 ? P.bronze : P.goldDeep} opacity={0.3} />
                </g>
              )),
            )}
          </g>
        ))}
        {/* pinned schematic + pinboard */}
        <rect x={700} y={90} width={520} height={340} fill={mix(P.bronzeDeep, P.wood, 0.4)} />
        <g transform="translate(730 115) rotate(-1.5)">
          <rect x={0} y={0} width={300} height={220} fill={P.ivory} opacity={0.85} />
          <path d="M 20 40 L 120 40 L 120 90 L 200 90 L 200 40 L 280 40 M 60 40 L 60 160 L 160 160 M 200 90 L 200 180 L 260 180 M 120 90 L 120 130" stroke={P.steelDark} strokeWidth={2.2} fill="none" />
          <rect x={140} y={120} width={40} height={60} fill="none" stroke={P.steelDark} strokeWidth={2.2} />
          <path d="M 90 150 l 6 -10 l 6 20 l 6 -20 l 6 20 l 6 -10" stroke={P.steelDark} strokeWidth={2} fill="none" />
          <circle cx={150} cy={6} r={5} fill={P.bronze} />
        </g>
        <g transform="translate(1050 140) rotate(3)">
          <rect x={0} y={0} width={140} height={180} fill={P.goldLight} opacity={0.75} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M 16 ${30 + i * 26} L ${110 - (i % 2) * 30} ${30 + i * 26}`} stroke={P.steelDark} strokeWidth={2.4} opacity={0.6} />
          ))}
        </g>
        {/* shelf with wire spools */}
        <rect x={-300} y={450} width={2520} height={14} fill={mix(P.wood, P.void, 0.3)} />
        {[90, 160, 1700, 1780, 1850].map((x, i) => (
          <g key={x}>
            <rect x={x - 26} y={396} width={52} height={54} rx={4} fill={mix(P.charcoalLift, P.void, 0.1)} />
            <rect x={x - 22} y={404} width={44} height={38} fill={[P.goldDeep, P.bronze, P.steel, P.mist, P.goldDeep][i]} opacity={0.75} />
          </g>
        ))}
        <rect x={-300} y={-200} width={2520} height={720} fill={L.ambient} opacity={0.15} />
      </Layer>
      {/* bench surface */}
      <Layer depth={0.8} camera={camera}>
        <defs>
          <linearGradient id={`${g}b`} x1="0" y1={benchY} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(bench, P.void, 0.35)} />
            <stop offset="40%" stopColor={bench} />
            <stop offset="100%" stopColor={mix(bench, P.void, 0.4)} />
          </linearGradient>
        </defs>
        <rect x={-300} y={benchY} width={2520} height={700} fill={`url(#${g}b)`} />
        <rect x={-300} y={benchY} width={2520} height={8} fill={P.void} opacity={0.35} />
        {/* scuffs and wood grain */}
        {new Array(16).fill(0).map((_, i) => (
          <path key={i} d={`M ${-200 + random(`wg${i}`) * 2200} ${benchY + 40 + i * 32} q 200 ${random(`wgq${i}`) * 10 - 5} 420 0`} stroke={P.void} strokeWidth={1.4} opacity={0.12} fill="none" />
        ))}
        {/* anti-static mat */}
        <polygon points="520,640 1500,640 1620,1080 380,1080" fill={mix(P.steelDeep, P.navy, 0.3)} />
        <polygon points="520,640 1500,640 1508,660 512,660" fill={P.ivory} opacity={0.06} />
        {/* oscilloscope at the back left */}
        <Oscilloscope x={420} y={640} s={1.05} />
        <Multimeter x={1720} y={720} s={1.1} />
        <path d="M 1700 600 C 1640 700 1600 820 1520 860" stroke={P.void} strokeWidth={5} fill="none" opacity={0.6} />
        <path d="M 1740 600 C 1760 720 1700 860 1560 900" stroke={P.bronze} strokeWidth={5} fill="none" opacity={0.8} />
        {/* circuit board lying flat */}
        <g transform="translate(990 830) scale(1 0.62)">
          <PCB x={0} y={0} s={1.25} seed="wspcb" glow={1} />
        </g>
        {/* loose components + tweezers + solder spool */}
        {new Array(18).fill(0).map((_, i) => {
          const x = 560 + random(`lc${i}`) * 900;
          const y = 980 + random(`lcy${i}`) * 60;
          return i % 3 ? (
            <g key={i} transform={`rotate(${random(`lcr${i}`) * 60 - 30} ${x} ${y})`}>
              <rect x={x} y={y} width={22} height={7} rx={3} fill={P.beige} />
              <rect x={x + 6} y={y} width={3} height={7} fill={P.bronze} />
              <path d={`M ${x - 14} ${y + 3.5} L ${x} ${y + 3.5} M ${x + 22} ${y + 3.5} L ${x + 36} ${y + 3.5}`} stroke={P.mist} strokeWidth={1.5} />
            </g>
          ) : (
            <rect key={i} x={x} y={y} width={26} height={14} rx={2} fill={P.charcoal} />
          );
        })}
        <path d="M 1240 1000 L 1420 960 L 1424 966 L 1246 1008 Z" fill={P.mist} />
        <g transform="translate(1440 640)">
          <ellipse cx={0} cy={0} rx={52} ry={18} fill={mix(P.charcoalLift, P.void, 0.2)} />
          <rect x={-52} y={-50} width={104} height={50} fill={P.mist} opacity={0.75} />
          <ellipse cx={0} cy={-50} rx={52} ry={18} fill={mix(P.mist, P.ivory, 0.3)} />
          <ellipse cx={0} cy={-50} rx={14} ry={5} fill={P.void} opacity={0.6} />
        </g>
        <SolderingStation x={1340} y={760} s={1.1} />
        <Mug x={1840} y={600} s={1.1} color={P.steelLight} steam />
      </Layer>
      {/* magnifier lamp arm over the board */}
      <Layer depth={1.05} camera={camera}>
        <Glow cx={990} cy={820} rx={560} ry={300} color={P.goldGlow} opacity={light === "day" ? 0.22 : 0.38} />
        <path d="M 2100 -40 L 1520 260 L 1180 470" stroke={P.charcoalLift} strokeWidth={18} fill="none" strokeLinejoin="round" />
        <path d="M 2100 -48 L 1520 252 L 1180 462" stroke={P.steel} strokeWidth={3} fill="none" opacity={0.4} />
        <circle cx={1520} cy={256} r={16} fill={P.steelDark} />
        <ellipse cx={1060} cy={520} rx={190} ry={86} fill={mix(P.charcoalLift, P.void, 0.1)} />
        <ellipse cx={1060} cy={510} rx={164} ry={70} fill={P.goldGlow} opacity={0.5 + 0.05 * pulse(f, 90)} />
        <ellipse cx={1060} cy={510} rx={120} ry={48} fill={P.ivory} opacity={0.35} />
        <path d="M 940 490 C 990 470 1070 468 1120 480" stroke={P.ivory} strokeWidth={5} opacity={0.4} fill="none" strokeLinecap="round" />
        <path d="M 900 540 L 1220 540" stroke={P.void} strokeWidth={SW.detail} opacity={0.2} />
        <polygon points="900,530 1220,530 1520,1080 600,1080" fill={P.goldGlow} opacity={0.06} />
        <Dust x={700} y={300} w={700} h={600} count={30} seed="wsd" color={P.goldGlow} opacity={0.5} />
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      {/* foreground: wire loop crossing the bottom corner, out of focus */}
      <Layer depth={1.5} camera={camera} blur={8}>
        <path d="M 1500 1180 C 1700 980 1900 1060 2100 900" stroke={alpha(P.void, 0.85)} strokeWidth={34} fill="none" />
        <path d="M 1500 1180 C 1700 980 1900 1060 2100 900" stroke={P.gold} strokeWidth={3} opacity={0.15} fill="none" transform="translate(0 -14)" />
      </Layer>
      <Grade vignette={0.75} />
    </AbsoluteFill>
  );
};
