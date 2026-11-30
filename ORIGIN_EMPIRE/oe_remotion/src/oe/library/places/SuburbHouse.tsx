/* SuburbHouse — a 1950s–70s California ranch house on a quiet street, with attached garage.
   Characters walk on the sidewalk: y ≈ 900 (scale ≈ 0.62), or stand on the driveway. */
import React from "react";
import { AbsoluteFill } from "remotion";
import { LIGHT, mix, P, SW, useUid } from "../style";
import { Car70s, PalmTree, StreetLamp, Tree } from "../props/objects";
import { Clouds, Glow, Grade, Layer, lightMix, PlaceProps, Sky } from "./common";

export const SUBURB_SIDEWALK = { y: 902, scale: 0.6 };

export const SuburbHouse: React.FC<PlaceProps & { garageOpen?: number }> = ({ light = "dusk", camera, children, garageOpen = 0 }) => {
  const g = useUid("sub");
  const L = LIGHT[light];
  const night = light === "night";
  const lampsOn = light !== "day";
  const stucco = lightMix(light, mix(P.ivory, P.beige, 0.5), mix(P.beige, P.bronze, 0.35), mix(P.steelDark, P.navy, 0.3));
  const roof = lightMix(light, P.steelDark, mix(P.steelDeep, P.bronze, 0.2), mix(P.navy, P.void, 0.3));
  const lawn = lightMix(light, mix(P.steel, P.steelDark, 0.5), mix(P.steelDeep, P.bronze, 0.15), mix(P.navy, P.void, 0.2));
  const hill1 = lightMix(light, mix(P.steelLight, P.mist, 0.4), mix(P.steel, P.bronze, 0.35), mix(P.navyLift, P.navy, 0.3));
  const hill2 = lightMix(light, mix(P.steel, P.steelLight, 0.4), mix(P.steelDark, P.bronze, 0.2), mix(P.navy, P.void, 0.15));
  const warm = night ? P.goldLight : light === "dusk" ? P.goldGlow : mix(P.steelLight, P.ivory, 0.3);
  const shade = night ? 0.35 : light === "dusk" ? 0.15 : 0;
  const leaf = lightMix(light, P.steelDark, mix(P.steelDeep, P.bronze, 0.25), mix(P.navy, P.void, 0.1));
  const leafLight = lightMix(light, P.steel, mix(P.bronze, P.gold, 0.3), P.navyLift);
  return (
    <AbsoluteFill style={{ background: L.skyTop, overflow: "hidden" }}>
      <Layer depth={0.05} camera={camera}>
        <Sky light={light} y1={720} sun={light === "dusk" ? { x: 1500, y: 600 } : light === "day" ? { x: 1560, y: 170 } : { x: 1520, y: 160 }} />
        <Clouds light={light} y={light === "dusk" ? 420 : 200} seed="sub" />
      </Layer>
      <Layer depth={0.15} camera={camera}>
        <path d="M -300 600 C 100 520 300 560 600 520 C 900 480 1200 560 1500 520 C 1800 490 2000 540 2220 520 L 2220 900 L -300 900 Z" fill={hill1} />
        <path d="M -300 650 C 0 610 300 640 700 610 C 1100 590 1400 640 1800 620 C 2000 610 2100 630 2220 625 L 2220 900 L -300 900 Z" fill={hill2} />
      </Layer>
      <Layer depth={0.45} camera={camera}>
        {/* neighbour houses at the sides */}
        <g fill={mix(stucco, P.void, 0.25)}>
          <rect x={-200} y={590} width={420} height={150} />
          <polygon points="-230,594 250,594 180,545 -160,545" fill={mix(roof, P.void, 0.2)} />
          <rect x={1700} y={600} width={460} height={140} />
          <polygon points="1670,604 2200,604 2130,556 1740,556" fill={mix(roof, P.void, 0.2)} />
        </g>
        <rect x={40} y={630} width={70} height={50} fill={warm} opacity={lampsOn ? 0.75 : 0.3} />
        <rect x={1800} y={640} width={80} height={46} fill={warm} opacity={lampsOn ? 0.7 : 0.3} />
        <Tree x={260} y={740} s={0.75} h={420} leaf={leaf} leafLight={leafLight} seed="sbt1" shade={0.15} />
        <PalmTree x={1640} y={740} s={1} h={540} lean={-40} shade={shade + 0.1} />
        <PalmTree x={1720} y={740} s={0.82} h={500} lean={30} shade={shade + 0.2} />
      </Layer>
      <Layer depth={0.75} camera={camera}>
        <defs>
          <linearGradient id={`${g}lawn`} x1="0" y1="740" x2="0" y2="880" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(lawn, P.void, 0.2)} />
            <stop offset="100%" stopColor={lawn} />
          </linearGradient>
        </defs>
        {/* lawn + driveway */}
        <rect x={-300} y={736} width={2520} height={160} fill={`url(#${g}lawn)`} />
        <polygon points="1190,760 1530,760 1680,880 1100,880" fill={lightMix(light, P.mist, mix(P.concrete, P.bronze, 0.2), mix(P.concrete, P.navy, 0.45))} />
        <path d="M 1360 760 L 1390 880" stroke={P.void} strokeWidth={SW.fine} opacity={0.2} />
        <polygon points="880,760 950,760 960,880 870,880" fill={lightMix(light, P.mist, mix(P.concrete, P.bronze, 0.15), mix(P.concrete, P.navy, 0.5))} />
        {/* house body */}
        <rect x={380} y={520} width={790} height={240} fill={stucco} />
        <rect x={1170} y={556} width={390} height={204} fill={mix(stucco, P.void, 0.06)} />
        {/* board-and-batten lower band */}
        <rect x={380} y={700} width={790} height={60} fill={mix(stucco, P.wood, 0.4)} />
        {new Array(26).fill(0).map((_, i) => (
          <path key={i} d={`M ${390 + i * 30} 700 L ${390 + i * 30} 760`} stroke={P.void} strokeWidth={1.2} opacity={0.2} />
        ))}
        {/* chimney */}
        <rect x={560} y={380} width={70} height={150} fill={lightMix(light, P.brick, P.brick, P.brickDark)} />
        {new Array(7).fill(0).map((_, i) => (
          <path key={i} d={`M 560 ${394 + i * 20} L 630 ${394 + i * 20}`} stroke={P.void} strokeWidth={1.2} opacity={0.25} />
        ))}
        <rect x={552} y={372} width={86} height={14} fill={mix(P.brickDark, P.void, 0.2)} />
        {/* low hip roof with deep eaves */}
        <polygon points="320,530 1230,530 1140,452 410,452" fill={roof} />
        <polygon points="1120,566 1620,566 1550,500 1190,500" fill={mix(roof, P.void, 0.1)} />
        <rect x={320} y={526} width={910} height={10} fill={mix(roof, P.void, 0.35)} />
        <rect x={1120} y={562} width={500} height={10} fill={mix(roof, P.void, 0.35)} />
        <rect x={380} y={536} width={790} height={26} fill={P.void} opacity={0.22} />
        <rect x={1170} y={572} width={390} height={22} fill={P.void} opacity={0.22} />
        {new Array(14).fill(0).map((_, i) => (
          <path key={i} d={`M ${420 + i * 52} 456 L ${380 + i * 58} 528`} stroke={P.void} strokeWidth={1} opacity={0.15} />
        ))}
        {/* picture window with warm interior */}
        <rect x={460} y={590} width={360} height={110} fill={mix(P.charcoal, P.void, 0.2)} />
        <rect x={468} y={598} width={344} height={94} fill={warm} opacity={lampsOn ? 0.9 : 0.45} />
        {lampsOn ? <Glow cx={640} cy={700} rx={260} ry={80} color={P.goldGlow} opacity={0.3} /> : null}
        <path d="M 468 598 C 500 640 510 680 500 692 L 468 692 Z M 812 598 C 780 640 770 680 780 692 L 812 692 Z" fill={mix(P.bronze, P.void, 0.2)} opacity={0.85} />
        <path d="M 582 598 L 582 692 M 698 598 L 698 692" stroke={mix(P.charcoal, P.void, 0.2)} strokeWidth={6} />
        <rect x={452} y={700} width={376} height={10} fill={mix(stucco, P.ivory, 0.2)} />
        {/* second window */}
        <rect x={1000} y={596} width={120} height={90} fill={mix(P.charcoal, P.void, 0.2)} />
        <rect x={1006} y={602} width={108} height={78} fill={warm} opacity={lampsOn ? 0.5 : 0.3} />
        <path d="M 1060 602 L 1060 680" stroke={P.charcoal} strokeWidth={5} />
        {/* front door + porch light */}
        <rect x={880} y={590} width={74} height={170} fill={lightMix(light, P.bronze, P.bronze, P.bronzeDeep)} />
        <rect x={892} y={606} width={50} height={60} fill={P.void} opacity={0.18} />
        <rect x={892} y={680} width={50} height={64} fill={P.void} opacity={0.18} />
        <circle cx={940} cy={680} r={4} fill={P.goldLight} />
        <rect x={964} y={606} width={12} height={20} rx={3} fill={lampsOn ? P.goldGlow : P.mist} />
        {lampsOn ? <Glow cx={970} cy={616} rx={90} color={P.goldGlow} opacity={0.5} /> : null}
        {/* garage door */}
        <rect x={1210} y={600} width={310} height={160} fill={mix(P.charcoal, P.void, 0.2)} />
        {garageOpen > 0 ? <rect x={1214} y={604} width={302} height={156} fill={P.goldGlow} opacity={lampsOn ? 0.6 : 0.25} /> : null}
        {new Array(4).fill(0).map((_, i) => {
          const hh = 39;
          const y = 602 + i * hh - garageOpen * 150;
          if (y + hh < 600) return null;
          return (
            <g key={i}>
              <rect x={1214} y={Math.max(602, y)} width={302} height={hh - 3 - Math.max(0, 602 - y)} fill={lightMix(light, mix(P.ivory, P.beige, 0.4), mix(P.beige, P.bronze, 0.25), mix(P.steelDark, P.navy, 0.3))} />
              {[0, 1, 2, 3].map((k) => (
                <rect key={k} x={1222 + k * 74} y={Math.max(606, y + 6)} width={66} height={Math.max(0, hh - 15 - Math.max(0, 602 - y))} fill={P.void} opacity={0.08} />
              ))}
            </g>
          );
        })}
        {/* shrubs along the front */}
        {[400, 470, 540, 760, 830, 1010, 1080, 1150].map((x, i) => (
          <g key={x}>
            <ellipse cx={x} cy={752} rx={44} ry={30} fill={mix(leaf, P.void, 0.1)} />
            <ellipse cx={x - 8} cy={744} rx={28} ry={18} fill={leafLight} opacity={0.45 + (i % 2) * 0.1} />
          </g>
        ))}
        {/* car in the driveway */}
        <Car70s x={1380} y={826} s={0.52} color={lightMix(light, P.steelLight, mix(P.steelLight, P.bronze, 0.3), P.steelDark)} shade={shade} />
      </Layer>
      {/* sidewalk + street (character plane) */}
      <Layer depth={1} camera={camera}>
        <rect x={-300} y={876} width={2520} height={46} fill={lightMix(light, P.mist, mix(P.concrete, P.bronze, 0.25), mix(P.concrete, P.navy, 0.4))} />
        {new Array(20).fill(0).map((_, i) => (
          <path key={i} d={`M ${-260 + i * 130} 876 L ${-268 + i * 130} 922`} stroke={P.void} strokeWidth={1.5} opacity={0.2} />
        ))}
        <rect x={-300} y={922} width={2520} height={16} fill={lightMix(light, P.ivoryDim, mix(P.concrete, P.bronze, 0.3), P.concrete)} />
        <rect x={-300} y={938} width={2520} height={200} fill={lightMix(light, P.steelDark, mix(P.charcoal, P.steel, 0.2), mix(P.charcoal, P.void, 0.2))} />
        <path d="M -300 1010 L 2220 1010" stroke={P.ivoryDim} strokeWidth={4} strokeDasharray="60 50" opacity={0.25} />
        <StreetLamp x={150} y={900} s={1} h={420} on={lampsOn} style="modern" />
        {lampsOn ? <Glow cx={210} cy={480} rx={140} color={P.goldGlow} opacity={0.45} /> : null}
        {/* mailbox */}
        <g transform="translate(1180 900)">
          <rect x={-4} y={-100} width={8} height={100} fill={mix(P.wood, P.void, shade)} />
          <path d="M -26 -100 L 26 -100 L 26 -132 C 26 -146 -26 -146 -26 -132 Z" fill={mix(P.steelLight, P.void, shade)} />
          <rect x={20} y={-140} width={4} height={26} fill={P.bronze} />
        </g>
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      {/* foreground: tree branch silhouette upper-left */}
      <Layer depth={1.5} camera={camera} blur={8}>
        <g fill={mix(leaf, P.void, 0.55)}>
          {[[-60, -40, 160], [80, -60, 140], [200, -80, 110], [-80, 120, 120], [40, 60, 90]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
      </Layer>
      <Grade vignette={0.6} tint={L.key} tintOpacity={0.08} />
    </AbsoluteFill>
  );
};
