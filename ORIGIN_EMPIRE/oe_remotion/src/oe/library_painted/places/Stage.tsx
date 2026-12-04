/* Stage (painted) — keynote stage painted like a theatre: velvet side curtains, a large blank screen glowing
   indigo, a warm spotlight cone through painted haze, wooden boards, and the audience in silhouette.
   Same API as v1: STAGE_SPOT, STAGE_SCREEN, screen, spot, audience, houseLights. */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { STAGE_SCREEN, STAGE_SPOT } from "../../library/places/Stage";
import { cel, inkOf, mix, P, SW, useUid, W } from "../style";
import { AudienceRows } from "../characters/cast";
import { BrushDefs, F, Glow, Motes, PaintGrade, Ray } from "../texture";
import { Layer, PlaceProps } from "./common";

export { STAGE_SPOT, STAGE_SCREEN };

export const Stage: React.FC<PlaceProps & { screen?: React.ReactNode; spot?: number; audience?: boolean; houseLights?: number }> = ({ light = "night", camera, children, screen, spot = 1, audience = true, houseLights }) => {
  const f = useCurrentFrame();
  const g = useUid("pstg");
  const house = houseLights ?? (light === "day" ? 0.6 : light === "dusk" ? 0.3 : 0);
  const S = STAGE_SCREEN;
  const floorTop = 752;
  const floorFront = 900;
  const back = mix(mix(W.nightDeep, W.dusk, 0.35), W.plum, house * 0.5);
  const velvet = mix("#6E2F35", W.nightDeep, 0.35 - house * 0.25);
  const boards = mix(W.wood, W.nightDeep, 0.45 - house * 0.3);
  return (
    <AbsoluteFill style={{ background: back, overflow: "hidden" }}>
      <Layer depth={0.55} camera={camera}>
        <BrushDefs />
        <defs>
          <radialGradient id={`${g}scr`} cx="50%" cy="45%" r="70%">
            <stop offset="0%" stopColor={mix(W.nightLift, W.skyDeep, 0.4)} />
            <stop offset="70%" stopColor={W.night} />
            <stop offset="100%" stopColor={W.nightDeep} />
          </radialGradient>
          <linearGradient id={`${g}fl`} x1="0" y1={floorTop} x2="0" y2={floorFront} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(boards, W.nightDeep, 0.2)} />
            <stop offset="100%" stopColor={boards} />
          </linearGradient>
        </defs>
        <g filter={F.wobble}>
          {/* back wall: soft painted panels */}
          {new Array(24).fill(0).map((_, i) => (
            <rect key={i} x={-200 + i * 100} y={-200} width={92} height={1000} fill={mix(back, i % 2 ? W.nightDeep : W.plum, 0.12)} />
          ))}
        </g>
        <Glow cx={960} cy={390} rx={900} ry={480} color={W.skyDeep} opacity={0.3} />
        <rect x={S.x - 12} y={S.y - 12} width={S.w + 24} height={S.h + 24} rx={16} fill={W.nightDeep} stroke={W.ink} strokeWidth={SW.set} />
        <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={10} fill={`url(#${g}scr)`} />
        {!screen ? (
          <g filter={F.bleed}>
            <Glow cx={960} cy={380} rx={260} color={P.gold} opacity={0.28 + 0.06 * Math.sin(f / 24)} />
            <circle cx={960} cy={380} r={48} fill="none" stroke={P.goldLight} strokeWidth={SW.line} opacity={0.7} />
            <circle cx={960} cy={380} r={7} fill={P.goldGlow} />
          </g>
        ) : null}
        {/* stage floor: boards */}
        <g filter={F.wobble}>
          <polygon points={`-200,${floorTop} 2120,${floorTop} 2120,${floorFront} -200,${floorFront}`} fill={`url(#${g}fl)`} />
          {new Array(26).fill(0).map((_, i) => (
            <path key={i} d={`M ${-200 + i * 95} ${floorTop} L ${(-200 + i * 95 - 960) * 1.25 + 960} ${floorFront}`} stroke={mix(boards, W.ink, 0.4)} strokeWidth={1.6} opacity={0.6} />
          ))}
          <path d={`M -200 ${floorTop} L 2120 ${floorTop}`} stroke={W.cream} strokeWidth={2} opacity={0.15} />
          <rect x={-200} y={floorFront} width={2320} height={80} fill={mix(boards, W.nightDeep, 0.5)} stroke={W.ink} strokeWidth={SW.set} />
          <rect x={-200} y={floorFront} width={2320} height={4} fill={P.gold} opacity={0.65} />
        </g>
        {/* spotlight pool */}
        <g filter={F.bleed}>
          <ellipse cx={960} cy={845} rx={270 * spot} ry={50 * spot} fill={P.goldGlow} opacity={0.32 * spot} />
          <ellipse cx={960} cy={845} rx={160 * spot} ry={28 * spot} fill={W.cream} opacity={0.3 * spot} />
        </g>
      </Layer>
      {screen ? (
        <Layer depth={0.55} camera={camera} html>
          <div style={{ position: "absolute", left: S.x, top: S.y, width: S.w, height: S.h, overflow: "hidden", borderRadius: 10 }}>{screen}</div>
        </Layer>
      ) : null}
      <Layer depth={0.75} camera={camera}>
        {/* velvet curtains + valance */}
        {[-1, 1].map((side) => {
          const x0 = side < 0 ? -200 : 1700;
          const x1 = side < 0 ? 300 : 2120;
          const inner = side < 0 ? x1 : x0;
          return (
            <g key={side} filter={F.wobble}>
              <path d={`M ${x0} -100 L ${x1} -100 L ${x1} 120 C ${inner - side * -40} 400 ${inner + side * 30} 700 ${inner + side * 10} ${floorFront} L ${side < 0 ? x0 : x1} ${floorFront} Z`} fill={velvet} stroke={inkOf(velvet)} strokeWidth={SW.set} />
              {new Array(6).fill(0).map((_, i) => {
                const xx = x0 + ((x1 - x0) * (i + 0.5)) / 6;
                return <path key={i} d={`M ${xx} -80 C ${xx + 10} 300 ${xx - 10} 600 ${xx + 6} ${floorFront}`} stroke={i % 2 ? cel(velvet) : mix(velvet, P.goldLight, 0.15)} strokeWidth={i % 2 ? 14 : 6} fill="none" opacity={0.8} />;
              })}
            </g>
          );
        })}
        <g filter={F.wobble}>
          <path d="M -200 -100 L 2120 -100 L 2120 60 C 1800 90 1500 50 1200 80 C 900 50 600 90 300 60 C 100 80 -100 60 -200 70 Z" fill={velvet} stroke={inkOf(velvet)} strokeWidth={SW.set} />
          <path d="M -200 54 C 100 74 300 54 600 82 C 900 46 1200 76 1500 46 C 1800 84 2000 54 2120 54" stroke={P.gold} strokeWidth={4} fill="none" opacity={0.7} />
        </g>
        {/* side lights */}
        {[340, 620, 1300, 1580].map((x, i) => (
          <g key={x}>
            <Ray x1a={x - 14} x1b={x + 14} y1={90} x2a={960 + (i - 1.5) * 140 - 240} x2b={960 + (i - 1.5) * 140 + 240} y2={floorFront} color={W.skyLight} opacity={0.05} />
            <rect x={x - 20} y={70} width={40} height={34} rx={8} fill={W.steelDark} stroke={W.ink} strokeWidth={1.5} />
          </g>
        ))}
        {/* main warm spotlight */}
        <Ray x1a={940} x1b={980} y1={96} x2a={960 - 290 * spot} x2b={960 + 290 * spot} y2={850} color={P.goldGlow} opacity={0.42 * spot} />
        <rect x={936} y={70} width={48} height={40} rx={8} fill={W.steelDark} stroke={W.ink} strokeWidth={1.5} />
        <ellipse cx={960} cy={110} rx={20} ry={7} fill={W.cream} />
        <Motes x={680} y={120} w={560} h={700} count={44} seed="pstg" color={P.goldGlow} opacity={0.6} />
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      {audience ? (
        <Layer depth={1.3} camera={camera} html blur={1.5}>
          <AudienceRows rows={3} perRow={11} yBack={1010} yFront={1190} scaleBack={0.56} scaleFront={0.95} silhouette={mix(W.nightDeep, W.dusk, 0.25 + house * 0.3)} seed={7} />
        </Layer>
      ) : null}
      {audience ? (
        <Layer depth={1.3} camera={camera}>
          <rect x={-200} y={1000} width={2320} height={200} fill={W.nightDeep} opacity={0.3} />
        </Layer>
      ) : null}
      <PaintGrade light="night" vignette={0.55} />
    </AbsoluteFill>
  );
};
