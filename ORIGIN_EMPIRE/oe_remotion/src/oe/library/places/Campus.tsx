/* Campus — an autumn college quad: classical hall, bell tower, lamp-lit path, falling leaves.
   Characters walk on the path: y 880–1000 (scale 0.75–0.95). */
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { LIGHT, mix, P, SW, useUid } from "../style";
import { Bench, FallingLeaves, StreetLamp, Tree } from "../props/objects";
import { Clouds, Glow, Grade, Layer, lightMix, PlaceProps, Sky } from "./common";

const BASE = 700;

export const Campus: React.FC<PlaceProps & { leaves?: boolean }> = ({ light = "dusk", camera, children, leaves = true }) => {
  const g = useUid("cam");
  const L = LIGHT[light];
  const lampsOn = light !== "day";
  const brick = lightMix(light, P.brick, mix(P.brick, P.bronze, 0.25), P.brickDark);
  const stone = lightMix(light, mix(P.ivory, P.beige, 0.4), mix(P.beige, P.gold, 0.2), mix(P.steel, P.navy, 0.3));
  const stoneShade = mix(stone, P.void, 0.3);
  const lawn = lightMix(light, mix(P.steel, P.steelDark, 0.5), mix(P.steelDeep, P.bronze, 0.2), mix(P.navy, P.void, 0.2));
  const far = lightMix(light, mix(P.steelLight, P.mist, 0.3), mix(P.steel, P.bronze, 0.3), mix(P.navyLift, P.navy, 0.3));
  const win = lampsOn ? P.goldGlow : mix(P.steelLight, P.ivory, 0.2);
  const sh = light === "night" ? 0.35 : light === "dusk" ? 0.12 : 0;
  const cols = [700, 800, 900, 1020, 1120, 1220];
  return (
    <AbsoluteFill style={{ background: L.skyTop, overflow: "hidden" }}>
      <Layer depth={0.05} camera={camera}>
        <Sky light={light} y1={720} sun={light === "dusk" ? { x: 380, y: 560 } : light === "day" ? { x: 360, y: 180 } : { x: 360, y: 170 }} />
        <Clouds light={light} y={light === "dusk" ? 380 : 200} seed="cam" />
      </Layer>
      <Layer depth={0.2} camera={camera}>
        {/* distant buildings + bell tower */}
        <g fill={far}>
          <rect x={-200} y={560} width={520} height={200} />
          <polygon points="-220,564 340,564 260,520 -140,520" />
          <rect x={1560} y={540} width={600} height={220} />
          <polygon points="1540,544 2180,544 2100,500 1620,500" />
          <rect x={1600} y={300} width={110} height={260} />
          <polygon points="1590,300 1720,300 1655,190" />
          <rect x={1650} y={168} width={10} height={30} />
        </g>
        <rect x={1625} y={330} width={60} height={70} rx={30} fill={mix(far, P.void, 0.3)} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M 1630 ${350 + i * 16} L 1680 ${350 + i * 16}`} stroke={far} strokeWidth={4} />
        ))}
        {new Array(10).fill(0).map((_, i) => (
          <rect key={i} x={-160 + i * 48} y={600 + (i % 2) * 60} width={20} height={34} fill={win} opacity={lampsOn ? 0.4 + random(`cw${i}`) * 0.4 : 0.25} />
        ))}
        {new Array(11).fill(0).map((_, i) => (
          <rect key={`r${i}`} x={1590 + i * 50} y={590 + (i % 2) * 70} width={22} height={36} fill={win} opacity={lampsOn ? 0.3 + random(`cwr${i}`) * 0.5 : 0.25} />
        ))}
      </Layer>
      <Layer depth={0.5} camera={camera}>
        <defs>
          <linearGradient id={`${g}fac`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={mix(brick, P.void, 0.2)} />
            <stop offset="50%" stopColor={brick} />
            <stop offset="100%" stopColor={mix(brick, P.void, 0.3)} />
          </linearGradient>
        </defs>
        {/* side wings */}
        <rect x={300} y={430} width={1320} height={BASE - 430} fill={`url(#${g}fac)`} />
        <rect x={290} y={418} width={1340} height={18} fill={stone} />
        <rect x={300} y={436} width={1320} height={14} fill={P.void} opacity={0.2} />
        {new Array(12).fill(0).map((_, i) => (
          <path key={i} d={`M 300 ${462 + i * 20} L 1620 ${462 + i * 20}`} stroke={P.void} strokeWidth={1} opacity={0.1} />
        ))}
        {[360, 460, 560, 1360, 1460, 1560].map((x) => (
          <g key={x}>
            <path d={`M ${x - 30} 640 L ${x - 30} 520 C ${x - 30} 480 ${x + 30} 480 ${x + 30} 520 L ${x + 30} 640 Z`} fill={mix(P.charcoal, P.void, 0.2)} />
            <path d={`M ${x - 24} 634 L ${x - 24} 522 C ${x - 24} 488 ${x + 24} 488 ${x + 24} 522 L ${x + 24} 634 Z`} fill={win} opacity={lampsOn ? 0.75 : 0.4} />
            <path d={`M ${x} 490 L ${x} 634 M ${x - 24} 570 L ${x + 24} 570`} stroke={mix(P.charcoal, P.void, 0.2)} strokeWidth={4} />
            <rect x={x - 36} y={640} width={72} height={10} fill={stone} />
          </g>
        ))}
        {/* central portico */}
        <rect x={640} y={330} width={640} height={BASE - 330} fill={mix(brick, P.void, 0.15)} />
        <polygon points="610,340 1310,340 960,220" fill={stone} />
        <polygon points="650,330 1270,330 960,246" fill={stoneShade} />
        <circle cx={960} cy={292} r={20} fill="none" stroke={stone} strokeWidth={4} />
        <rect x={610} y={330} width={700} height={22} fill={stone} />
        <rect x={610} y={352} width={700} height={10} fill={P.void} opacity={0.25} />
        {/* doorway glow between columns */}
        <rect x={900} y={470} width={120} height={200} fill={mix(P.charcoal, P.void, 0.3)} />
        <rect x={912} y={482} width={96} height={188} fill={win} opacity={lampsOn ? 0.8 : 0.35} />
        <path d="M 960 482 L 960 670" stroke={mix(P.charcoal, P.void, 0.3)} strokeWidth={4} />
        {lampsOn ? <Glow cx={960} cy={640} rx={260} ry={120} color={P.goldGlow} opacity={0.35} /> : null}
        {cols.map((x) => (
          <g key={x}>
            <rect x={x - 22} y={362} width={44} height={300} fill={stone} />
            <rect x={x - 22} y={362} width={14} height={300} fill={P.ivory} opacity={0.15} />
            <rect x={x + 8} y={362} width={14} height={300} fill={P.void} opacity={0.2} />
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M ${x - 12 + k * 12} 372 L ${x - 12 + k * 12} 652`} stroke={P.void} strokeWidth={1} opacity={0.15} />
            ))}
            <rect x={x - 30} y={362} width={60} height={12} fill={stone} />
            <rect x={x - 30} y={652} width={60} height={12} fill={stone} />
          </g>
        ))}
        {/* steps */}
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={620 - i * 24} y={664 + i * 9} width={680 + i * 48} height={9} fill={mix(stone, P.void, 0.05 + i * 0.04)} />
            <rect x={620 - i * 24} y={664 + i * 9} width={680 + i * 48} height={2} fill={P.ivory} opacity={0.12} />
          </g>
        ))}
      </Layer>
      <Layer depth={0.8} camera={camera}>
        <defs>
          <linearGradient id={`${g}lawn`} x1="0" y1={BASE} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(lawn, P.void, 0.15)} />
            <stop offset="100%" stopColor={mix(lawn, P.void, 0.35)} />
          </linearGradient>
        </defs>
        <rect x={-300} y={BASE + 6} width={2520} height={500} fill={`url(#${g}lawn)`} />
        {/* path toward the hall */}
        <polygon points="860,710 1060,710 1500,1100 420,1100" fill={lightMix(light, P.mist, mix(P.beige, P.bronze, 0.3), mix(P.concrete, P.navy, 0.35))} />
        <polygon points="860,710 1060,710 1500,1100 420,1100" fill={L.haze} opacity={0.06} />
        {[780, 840, 920, 1020].map((y) => {
          const t = (y - 710) / 390;
          return <path key={y} d={`M ${860 - 440 * t} ${y} L ${1060 + 440 * t} ${y}`} stroke={P.void} strokeWidth={SW.fine} opacity={0.15} />;
        })}
        {/* leaves on the lawn */}
        {new Array(70).fill(0).map((_, i) => {
          const x = random(`gl${i}`) * 1920;
          const y = 730 + random(`gly${i}`) * 340;
          return <ellipse key={i} cx={x} cy={y} rx={6} ry={3} fill={i % 3 ? P.bronze : P.goldDeep} opacity={0.5} transform={`rotate(${random(`glr${i}`) * 180} ${x} ${y})`} />;
        })}
        <Tree x={200} y={800} s={1.15} h={520} leaf={P.bronze} leafLight={P.gold} seed="ct1" shade={sh} />
        <Tree x={520} y={760} s={0.8} h={460} leaf={mix(P.bronze, P.goldDeep, 0.4)} leafLight={P.goldLight} seed="ct2" shade={sh + 0.1} />
        <Tree x={1420} y={765} s={0.85} h={460} leaf={P.bronzeDeep} leafLight={P.goldDeep} seed="ct3" shade={sh + 0.1} />
        <Tree x={1720} y={810} s={1.2} h={520} leaf={P.bronze} leafLight={P.gold} seed="ct4" shade={sh} />
        <StreetLamp x={760} y={800} s={0.7} h={360} on={lampsOn} style="classic" />
        <StreetLamp x={1160} y={800} s={0.7} h={360} on={lampsOn} style="classic" />
        {lampsOn ? (
          <>
            <Glow cx={760} cy={530} rx={120} color={P.goldGlow} opacity={0.5} />
            <Glow cx={1160} cy={530} rx={120} color={P.goldGlow} opacity={0.5} />
          </>
        ) : null}
        <Bench x={420} y={900} s={0.8} shade={sh} />
        <Bench x={1500} y={900} s={0.8} shade={sh} />
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      <Layer depth={1.1} camera={camera}>{leaves ? <FallingLeaves x={-100} y={-60} w={2120} h={1160} count={34} seed="camlv" /> : null}</Layer>
      <Layer depth={1.5} camera={camera} blur={8}>
        {/* foreground foliage corners */}
        <g fill={mix(P.bronze, P.void, 0.55)}>
          {[[-40, -30, 150], [110, -70, 120], [-90, 140, 110], [1990, -40, 160], [1830, -80, 120], [2010, 150, 120]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
        <g fill={mix(P.gold, P.void, 0.5)}>
          {[[60, -10, 50], [1880, 20, 50]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} opacity={0.6} />
          ))}
        </g>
      </Layer>
      <Grade vignette={0.62} tint={L.key} tintOpacity={0.08} />
    </AbsoluteFill>
  );
};
