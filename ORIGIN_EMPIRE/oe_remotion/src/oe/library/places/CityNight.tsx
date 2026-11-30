/* CityNight — city skyline with twinkling windows, seen from a rooftop terrace.
   Stand line for characters: y ≈ 930–1010 (scale 0.9–1.1). */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { alpha, Light, LIGHT, mix, P, SW, useUid } from "../style";
import { Clouds, Glow, Grade, Layer, lightMix, PlaceProps, Sky, Skyline } from "./common";

/** reusable skyline vista (sky + 3 building layers + haze). Used by CityNight and Boardroom's window. */
export const CityVista: React.FC<{ light: Light; base?: number; seed?: string; parallax?: { far: number; mid: number; near: number }; moon?: { x: number; y: number } }> = ({ light, base = 860, seed = "city", parallax, moon = { x: 1460, y: 210 } }) => {
  const hazeId = useUid("haze");
  const L = LIGHT[light];
  const far = lightMix(light, mix(P.steelLight, P.mist, 0.4), mix(P.steel, P.bronze, 0.25), mix(P.navyMid, P.navy, 0.25));
  const mid = lightMix(light, mix(P.steel, P.mist, 0.2), mix(P.steelDark, P.navy, 0.3), mix(P.navyLift, P.navy, 0.2));
  const near = lightMix(light, P.steelDark, mix(P.navy, P.void, 0.3), mix(P.navy, P.void, 0.3));
  const edge = light === "dusk" ? P.gold : light === "day" ? P.ivory : P.steel;
  const lit = light === "night" ? 1 : light === "dusk" ? 0.55 : 0;
  const px = parallax ?? { far: 0, mid: 0, near: 0 };
  return (
    <g>
      <Sky light={light} y1={base} sun={light === "day" ? { x: moon.x, y: moon.y - 40 } : light === "dusk" ? { x: moon.x - 300, y: base - 160 } : moon} />
      <Clouds light={light} y={light === "dusk" ? base - 300 : 260} seed={`${seed}cl`} />
      <g transform={`translate(${px.far} 0)`}>
        <Skyline seed={`${seed}f`} base={base - 70} minH={60} maxH={260} minW={40} maxW={110} color={far} lit={0.18 * lit} win={3} windowColor={P.goldLight} glass={light === "day" ? mix(far, P.navy, 0.3) : undefined} />
      </g>
      <rect x={-400} y={base - 220} width={2720} height={160} fill={`url(#${hazeId})`} />
      <g transform={`translate(${px.mid} 0)`}>
        <Skyline seed={`${seed}m`} base={base - 30} minH={120} maxH={440} minW={60} maxW={150} color={mid} edge={edge} lit={0.24 * lit} win={4.5} windowColor={P.goldLight} beacons={light !== "day"} glass={light === "day" ? mix(mid, P.navy, 0.4) : undefined} />
      </g>
      <g transform={`translate(${px.near} 0)`}>
        <Skyline seed={`${seed}n`} base={base} minH={150} maxH={560} minW={90} maxW={220} color={near} edge={edge} lit={0.2 * lit} win={6} windowColor={P.goldLight} beacons={light !== "day"} glass={light === "day" ? mix(near, P.navy, 0.5) : undefined} />
      </g>
      <defs>
        <linearGradient id={hazeId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={L.haze} stopOpacity={0} />
          <stop offset="100%" stopColor={L.haze} stopOpacity={light === "night" ? 0.25 : 0.35} />
        </linearGradient>
      </defs>
    </g>
  );
};

export const CityNight: React.FC<PlaceProps & { rooftop?: boolean }> = ({ light = "night", camera, children, rooftop = true }) => {
  const f = useCurrentFrame();
  const floorId = useUid("roof");
  const L = LIGHT[light];
  const floorCol = lightMix(light, P.concrete, mix(P.charcoal, P.bronze, 0.15), P.charcoal);
  return (
    <AbsoluteFill style={{ background: L.skyTop, overflow: "hidden" }}>
      <Layer depth={0.08} camera={camera}>
        <Sky light={light} y1={900} sun={light === "day" ? { x: 1500, y: 170 } : light === "dusk" ? { x: 1180, y: 700 } : { x: 1500, y: 190 }} />
        <Clouds light={light} y={light === "dusk" ? 520 : 250} seed="cn" />
      </Layer>
      <Layer depth={0.18} camera={camera}>
        <CityVista light={light} base={880} seed="cnv" parallax={{ far: 0, mid: 0, near: 0 }} moon={{ x: 1500, y: 190 }} />
      </Layer>
      {rooftop ? (
        <>
          <Layer depth={0.6} camera={camera}>
            {/* neighbouring roof edge + water tower silhouette */}
            <path d="M -300 860 L 520 860 L 520 1200 L -300 1200 Z" fill={lightMix(light, P.steelDeep, P.navy, P.void)} />
            <g transform="translate(260 860)" fill={lightMix(light, P.steelDeep, P.navy, P.void)}>
              <rect x={-60} y={-150} width={120} height={110} rx={6} />
              <path d="M -66 -150 L 0 -196 L 66 -150 Z" />
              <path d="M -50 -40 L -60 0 M 50 -40 L 60 0 M -50 -40 L 50 0 M 50 -40 L -50 0" stroke={lightMix(light, P.steelDeep, P.navy, P.void)} strokeWidth={5} />
            </g>
            <circle cx={260} cy={656} r={4} fill={P.gold} opacity={light === "day" ? 0 : 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(f / 9))} />
          </Layer>
          <Layer depth={1} camera={camera}>
            <defs>
              <linearGradient id={floorId} x1="0" y1="880" x2="0" y2="1080" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={mix(floorCol, L.haze, 0.18)} />
                <stop offset="100%" stopColor={mix(floorCol, P.void, 0.4)} />
              </linearGradient>
            </defs>
            {/* terrace floor */}
            <rect x={-300} y={880} width={2520} height={400} fill={`url(#${floorId})`} />
            {new Array(14).fill(0).map((_, i) => (
              <path key={i} d={`M ${-300 + i * 200} 880 L ${-900 + i * 300} 1280`} stroke={P.void} strokeWidth={SW.fine} opacity={0.25} />
            ))}
            <path d="M -300 940 L 2220 940 M -300 1020 L 2220 1020" stroke={P.void} strokeWidth={SW.fine} opacity={0.2} />
            {/* glass railing at the terrace edge */}
            <rect x={-300} y={800} width={2520} height={80} fill={alpha(L.haze, light === "night" ? 0.06 : 0.1)} />
            <path d="M -300 800 L 2220 800" stroke={lightMix(light, P.mist, P.goldLight, P.steelLight)} strokeWidth={SW.line} opacity={0.6} />
            {new Array(14).fill(0).map((_, i) => (
              <rect key={i} x={-260 + i * 190} y={800} width={6} height={80} fill={lightMix(light, P.steel, P.navyMid, P.steelDeep)} />
            ))}
            <path d="M -300 880 L 2220 880" stroke={P.void} strokeWidth={SW.detail} opacity={0.6} />
            {/* reflected skyline glow on the floor */}
            <rect x={-300} y={880} width={2520} height={60} fill={L.haze} opacity={light === "day" ? 0.08 : 0.06} />
          </Layer>
          <Layer depth={1} camera={camera} html>
            {children}
          </Layer>
          <Layer depth={1.4} camera={camera} blur={5}>
            {/* foreground: rooftop HVAC unit and vent pipe */}
            <g transform="translate(1700 1100)" fill={lightMix(light, P.steelDeep, P.navy, P.void)}>
              <rect x={0} y={-230} width={360} height={230} rx={6} />
              {new Array(8).fill(0).map((_, i) => (
                <rect key={i} x={30} y={-200 + i * 22} width={300} height={8} rx={3} fill={P.void} opacity={0.35} />
              ))}
              <rect x={0} y={-236} width={360} height={10} fill={L.haze} opacity={0.15} />
            </g>
            <g fill={lightMix(light, P.steelDeep, P.navy, P.void)}>
              <rect x={-40} y={760} width={70} height={400} />
              <rect x={-60} y={740} width={110} height={30} rx={6} />
            </g>
            <Glow cx={960} cy={1200} rx={900} ry={200} color={P.void} opacity={0.5} />
          </Layer>
        </>
      ) : (
        <Layer depth={1} camera={camera} html>
          {children}
        </Layer>
      )}
      <Grade vignette={0.7} />
    </AbsoluteFill>
  );
};
