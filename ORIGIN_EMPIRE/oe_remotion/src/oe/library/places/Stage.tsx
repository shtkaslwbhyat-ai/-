/* Stage — keynote stage: giant blank screen, haze, lighting truss, spotlight pool and a dark audience.
   Presenter spot: STAGE_SPOT (x 960, y 840, scale 0.78). `screen` renders any content on the big screen. */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { mix, P, pulse, SW, useUid } from "../style";
import { AudienceRows } from "../characters/cast";
import { Beam, Dust, Glow, Grade, Layer, PlaceProps } from "./common";

export const STAGE_SPOT = { x: 960, y: 842, scale: 0.78 };
export const STAGE_SCREEN = { x: 440, y: 96, w: 1040, h: 585 };

export const Stage: React.FC<PlaceProps & { screen?: React.ReactNode; spot?: number; audience?: boolean; houseLights?: number }> = ({ light = "night", camera, children, screen, spot = 1, audience = true, houseLights }) => {
  const f = useCurrentFrame();
  const g = useUid("stg");
  const house = houseLights ?? (light === "day" ? 0.6 : light === "dusk" ? 0.3 : 0);
  const S = STAGE_SCREEN;
  const floorTop = 752;
  const floorFront = 900;
  return (
    <AbsoluteFill style={{ background: mix(P.void, P.navy, 0.3 + house * 0.4), overflow: "hidden" }}>
      <Layer depth={0.55} camera={camera}>
        <defs>
          <radialGradient id={`${g}scr`} cx="50%" cy="45%" r="70%">
            <stop offset="0%" stopColor={mix(P.navyMid, P.steel, 0.25)} />
            <stop offset="70%" stopColor={P.navy} />
            <stop offset="100%" stopColor={mix(P.navy, P.void, 0.4)} />
          </radialGradient>
          <linearGradient id={`${g}fl`} x1="0" y1={floorTop} x2="0" y2={floorFront} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(P.charcoal, P.steel, 0.12)} />
            <stop offset="100%" stopColor={mix(P.charcoal, P.void, 0.3)} />
          </linearGradient>
        </defs>
        {/* back wall: vertical acoustic slats */}
        {new Array(40).fill(0).map((_, i) => (
          <rect key={i} x={-200 + i * 60} y={-200} width={40} height={1000} fill={mix(mix(P.navy, P.steel, house * 0.35), P.void, 0.45 - house * 0.4)} />
        ))}
        {/* screen + spill */}
        <Glow cx={960} cy={390} rx={900} ry={480} color={P.steel} opacity={0.22} />
        <rect x={S.x - 10} y={S.y - 10} width={S.w + 20} height={S.h + 20} rx={14} fill={P.void} />
        <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={8} fill={`url(#${g}scr)`} />
        {!screen ? (
          <>
            <Glow cx={960} cy={380} rx={220} color={P.gold} opacity={0.22 + 0.06 * pulse(f, 150)} />
            <circle cx={960} cy={380} r={46} fill="none" stroke={P.goldLight} strokeWidth={SW.line} opacity={0.55} />
            <circle cx={960} cy={380} r={6} fill={P.goldLight} opacity={0.8} />
          </>
        ) : null}
        <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={8} fill="none" stroke={P.ivory} strokeOpacity={0.08} strokeWidth={2} />
        {/* side wings / speaker towers */}
        {[150, 1770].map((x) => (
          <g key={x}>
            <rect x={x - 90} y={160} width={180} height={600} fill={mix(P.charcoal, P.void, 0.3)} />
            {new Array(5).fill(0).map((_, i) => (
              <circle key={i} cx={x} cy={220 + i * 110} r={38} fill={mix(P.charcoal, P.void, 0.6)} stroke={P.steel} strokeOpacity={0.15} strokeWidth={2} />
            ))}
            <rect x={x - 90} y={160} width={4} height={600} fill={P.steel} opacity={0.2} />
          </g>
        ))}
        {/* stage floor (glossy) */}
        <polygon points={`-200,${floorTop} 2120,${floorTop} 2120,${floorFront} -200,${floorFront}`} fill={`url(#${g}fl)`} />
        <polygon points={`${S.x + 60},${floorTop} ${S.x + S.w - 60},${floorTop} ${S.x + S.w + 120},${floorFront} ${S.x - 120},${floorFront}`} fill={P.steel} opacity={0.07} />
        <path d={`M -200 ${floorTop} L 2120 ${floorTop}`} stroke={P.ivory} strokeWidth={2} opacity={0.1} />
        {/* stage front edge with LED strip */}
        <rect x={-200} y={floorFront} width={2320} height={70} fill={mix(P.charcoal, P.void, 0.5)} />
        <rect x={-200} y={floorFront} width={2320} height={3} fill={P.gold} opacity={0.55} />
        {/* spotlight pool */}
        <ellipse cx={960} cy={845} rx={250 * spot} ry={46 * spot} fill={P.goldGlow} opacity={0.22 * spot} />
        <ellipse cx={960} cy={845} rx={150 * spot} ry={26 * spot} fill={P.ivory} opacity={0.22 * spot} />
      </Layer>
      {screen ? (
        <Layer depth={0.55} camera={camera} html>
          <div style={{ position: "absolute", left: S.x, top: S.y, width: S.w, height: S.h, overflow: "hidden", borderRadius: 8 }}>{screen}</div>
        </Layer>
      ) : null}
      {/* truss, fixtures and beams through haze */}
      <Layer depth={0.75} camera={camera}>
        <rect x={-200} y={24} width={2320} height={22} fill={mix(P.charcoal, P.void, 0.2)} />
        {new Array(60).fill(0).map((_, i) => (
          <path key={i} d={`M ${-200 + i * 40} 24 L ${-180 + i * 40} 46`} stroke={P.steelDeep} strokeWidth={2} />
        ))}
        {[260, 560, 1360, 1660].map((x, i) => {
          const tx = i < 2 ? 960 + (i - 1.5) * 120 : 960 + (i - 1.5) * 120;
          return (
            <g key={x}>
              <Beam x1a={x - 16} x1b={x + 16} y1={70} x2a={tx - 260} x2b={tx + 260} y2={floorFront} color={P.ivory} opacity={0.08} />
              <rect x={x - 22} y={44} width={44} height={40} rx={6} fill={P.charcoalLift} />
              <ellipse cx={x} cy={84} rx={18} ry={6} fill={P.goldGlow} />
            </g>
          );
        })}
        {/* main spotlight */}
        <Beam x1a={940} x1b={980} y1={70} x2a={960 - 280 * spot} x2b={960 + 280 * spot} y2={850} color={P.goldGlow} opacity={0.3 * spot} />
        <rect x={936} y={44} width={48} height={44} rx={6} fill={P.charcoalLift} />
        <ellipse cx={960} cy={88} rx={20} ry={7} fill={P.ivory} />
        <Dust x={680} y={120} w={560} h={700} count={46} seed="stg" color={P.goldGlow} opacity={0.55} />
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      {audience ? (
        <Layer depth={1.3} camera={camera} html blur={2}>
          <AudienceRows rows={3} perRow={11} yBack={1010} yFront={1190} scaleBack={0.56} scaleFront={0.95} silhouette={mix(P.void, P.navy, 0.35 + house * 0.3)} seed={7} />
        </Layer>
      ) : null}
      {audience ? (
        <Layer depth={1.3} camera={camera}>
          <rect x={-200} y={1000} width={2320} height={200} fill={P.void} opacity={0.35} />
        </Layer>
      ) : null}
      <Grade vignette={0.7} />
    </AbsoluteFill>
  );
};
