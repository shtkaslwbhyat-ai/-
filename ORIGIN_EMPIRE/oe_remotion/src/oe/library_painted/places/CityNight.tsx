/* CityNight (painted) — a city under a huge sky, seen from a rooftop terrace with potted plants.
   Same API as v1: light (day/dusk/night, default night), camera, rooftop. Stand line y ≈ 930–1010. */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { inkOf, Light, LIGHT, lightMix, mix, P, SW, useUid, W } from "../style";
import { BrushDefs, F, Glow, Motes, PaintGrade } from "../texture";
import { Layer, PaintedCity, PlaceProps, PPlant } from "./common";

/** reusable painted vista (sky + clouds + buildings), same name as v1 */
export const CityVista: React.FC<{ light: Light; base?: number; seed?: string; moon?: { x: number; y: number } }> = ({ light, base = 860, seed = "city", moon }) => (
  <PaintedCity light={light} base={base} seed={seed} sun={moon && light !== "dusk" ? (light === "day" ? { x: moon.x, y: moon.y - 40 } : moon) : undefined} />
);

export const CityNight: React.FC<PlaceProps & { rooftop?: boolean }> = ({ light = "night", camera, children, rooftop = true }) => {
  const f = useCurrentFrame();
  const g = useUid("pcn");
  const L = LIGHT[light];
  const stone = lightMix(light, "#CDB79A", "#C49A84", "#3A4268");
  const stoneDark = mix(stone, W.nightDeep, 0.25);
  const iron = lightMix(light, W.tealDark, mix(W.plum, W.nightDeep, 0.4), mix(W.nightDeep, W.navy, 0.3));
  const sh = light === "night" ? 0.45 : light === "dusk" ? 0.2 : 0;
  return (
    <AbsoluteFill style={{ background: L.skyTop, overflow: "hidden" }}>
      <Layer depth={0.12} camera={camera}>
        <BrushDefs />
        <PaintedCity light={light} base={880} seed="pcn" />
      </Layer>
      {rooftop ? (
        <>
          <Layer depth={0.6} camera={camera}>
            {/* neighbouring roof with a wooden water tower */}
            <g filter={F.wobble}>
              <path d="M -300 850 L 560 850 L 560 1200 L -300 1200 Z" fill={lightMix(light, "#8B6F5A", "#6C4C5A", "#1B2442")} />
              <g transform="translate(250 850)" fill={lightMix(light, W.wood, "#5C3E46", "#1A2240")} stroke={inkOf(lightMix(light, W.wood, "#5C3E46", "#1A2240"))} strokeWidth={2}>
                <rect x={-62} y={-170} width={124} height={120} rx={8} />
                <path d="M -70 -170 L 0 -216 L 70 -170 Z" />
                <path d="M -50 -50 L -62 0 M 50 -50 L 62 0 M -50 -50 L 52 0 M 50 -50 L -52 0" strokeWidth={6} />
                <path d="M -62 -130 L 62 -130 M -62 -90 L 62 -90" fill="none" strokeWidth={3} />
              </g>
              <circle cx={250} cy={630} r={5} fill={W.ember} opacity={light === "day" ? 0 : 0.5 + 0.5 * Math.sin(f / 9)} />
            </g>
          </Layer>
          <Layer depth={1} camera={camera}>
            <defs>
              <linearGradient id={`${g}fl`} x1="0" y1="880" x2="0" y2="1080" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={mix(stone, L.haze, 0.2)} />
                <stop offset="100%" stopColor={stoneDark} />
              </linearGradient>
            </defs>
            <g filter={F.wobble}>
              <rect x={-300} y={880} width={2520} height={400} fill={`url(#${g}fl)`} />
              {new Array(16).fill(0).map((_, i) => (
                <path key={i} d={`M ${-300 + i * 180} 880 L ${-1000 + i * 290} 1280`} stroke={mix(stone, W.ink, 0.35)} strokeWidth={SW.set} opacity={0.5} />
              ))}
              <path d="M -300 935 L 2220 935 M -300 1010 L 2220 1010" stroke={mix(stone, W.ink, 0.35)} strokeWidth={SW.set} opacity={0.45} />
              {/* parapet + iron railing */}
              <rect x={-300} y={858} width={2520} height={26} fill={mix(stone, W.cream, 0.15)} stroke={inkOf(stone)} strokeWidth={SW.set} />
              <path d="M -300 760 L 2220 760" stroke={iron} strokeWidth={7} />
              {new Array(64).fill(0).map((_, i) => (
                <path key={i} d={`M ${-280 + i * 40} 762 L ${-280 + i * 40} 858`} stroke={iron} strokeWidth={3.4} />
              ))}
              {new Array(16).fill(0).map((_, i) => (
                <circle key={`c${i}`} cx={-260 + i * 160} cy={808} r={14} fill="none" stroke={iron} strokeWidth={3} />
              ))}
              <path d="M -300 758 L 2220 758" stroke={light === "dusk" ? W.peach : light === "day" ? W.cream : W.moonGlow} strokeWidth={2} opacity={0.5} />
            </g>
            {/* warm string lights along the railing */}
            {light !== "day" ? (
              <g>
                <path d="M -100 700 Q 300 760 700 705 Q 1100 760 1500 705 Q 1900 760 2200 705" stroke={mix(iron, W.ink, 0.3)} strokeWidth={2} fill="none" />
                {new Array(26).fill(0).map((_, i) => {
                  const t = i / 25;
                  const xx = -100 + t * 2300;
                  const seg = (t * 2300) % 400;
                  const yy = 705 + Math.sin((seg / 400) * Math.PI) * 42;
                  return (
                    <g key={i}>
                      <Glow cx={xx} cy={yy + 6} rx={34} color={P.goldGlow} opacity={0.5} />
                      <circle cx={xx} cy={yy + 6} r={5} fill={P.goldGlow} opacity={0.75 + 0.25 * Math.sin(f / 13 + i)} />
                    </g>
                  );
                })}
              </g>
            ) : null}
            <PPlant x={1480} y={900} s={1.1} seed="cnp1" shade={sh} />
            <PPlant x={1600} y={905} s={0.8} seed="cnp2" shade={sh} pot={W.teal} />
            <PPlant x={300} y={905} s={0.9} seed="cnp3" shade={sh} />
            {light === "night" ? <rect x={-300} y={880} width={2520} height={200} fill={W.night} opacity={0.25} /> : null}
          </Layer>
          <Layer depth={1} camera={camera} html>
            {children}
          </Layer>
          <Layer depth={1.4} camera={camera} blur={4}>
            {/* foreground: a big leafy planter, out of focus */}
            <PPlant x={60} y={1150} s={2.2} seed="cnfg" shade={sh + 0.25} pot={W.woodDeep} />
          </Layer>
        </>
      ) : (
        <Layer depth={1} camera={camera} html>
          {children}
        </Layer>
      )}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={1920} height={1080}>
          <Motes x={0} y={200} w={1920} h={700} count={22} seed="cnm" color={light === "night" ? W.moonGlow : W.cream} opacity={0.4} />
        </svg>
      </AbsoluteFill>
      <PaintGrade light={light} vignette={0.45} />
    </AbsoluteFill>
  );
};
