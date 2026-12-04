/* Garage (painted) — a cosy 1970s family garage turned workshop: plank walls, pegboard tools, homebrew
   electronics on the bench, a bare bulb, and a half-raised door onto a sunny street with a big cloud.
   Same API as v1 (light default dusk, doorOpen). Clear floor for characters x 560–1160, y 860–1010. */
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { cel, inkOf, LIGHT, lightMix, mix, P, SW, useUid, W } from "../style";
import { BrushDefs, Cumulus, F, Glow, Motes, PaintGrade, PaintedSky, Ray } from "../texture";
import { Inked, Layer, Mug, PlaceProps, PLamp, PMonitor, PPlant } from "./common";

const FLOOR = 770;

export const Garage: React.FC<PlaceProps & { doorOpen?: number }> = ({ light = "dusk", camera, children, doorOpen = 0.32 }) => {
  const g = useUid("pgar");
  const L = LIGHT[light];
  const night = light === "night";
  const sh = night ? 0.35 : light === "dusk" ? 0.1 : 0;
  const wall = lightMix(light, W.woodLight, mix(W.woodLight, W.orange, 0.15), mix(W.woodMid, W.night, 0.45));
  const floor = lightMix(light, W.concrete, mix(W.concrete, W.peach, 0.25), mix(W.concreteDark, W.night, 0.5));
  const outside = lightMix(light, "#FFF4D6", W.peach, W.nightLift);
  const doorX = 1360;
  const doorTop = 150;
  const openY = FLOOR - (FLOOR - doorTop) * doorOpen;
  const dk = (c: string, k = 0) => mix(c, W.nightDeep, Math.min(0.85, sh + k));
  const doorPanel = lightMix(light, W.cream, mix(W.cream, W.rose, 0.3), mix(W.creamShade, W.night, 0.55));
  return (
    <AbsoluteFill style={{ background: W.nightDeep, overflow: "hidden" }}>
      {/* outside, seen under the raised door and through the window */}
      <Layer depth={0.3} camera={camera}>
        <BrushDefs />
        <PaintedSky light={light} y0={-200} y1={FLOOR} sun={light === "dusk" ? { x: 1800, y: 600 } : light === "day" ? { x: 1750, y: 200 } : { x: 1700, y: 260 }} />
        <Cumulus x={1720} y={560} w={600} h={330} seed="pgarc" light={light} />
        <g filter={F.leaf}>
          <path d={`M 1300 ${FLOOR} C 1340 620 1460 600 1520 650 C 1580 590 1720 600 1760 660 C 1840 620 1960 640 2000 700 L 2100 ${FLOOR} Z`} fill={dk(W.leaf)} stroke={inkOf(W.leaf)} strokeWidth={2} />
          <path d={`M 1380 ${FLOOR} C 1420 690 1500 670 1560 700 C 1640 680 1700 700 1720 ${FLOOR} Z`} fill={dk(W.leafLight)} />
        </g>
        <rect x={1300} y={FLOOR - 30} width={900} height={60} fill={dk(W.concrete)} />
      </Layer>
      <Layer depth={0.7} camera={camera}>
        <defs>
          <radialGradient id={`${g}wall`} cx="0.42" cy="0.3" r="0.8">
            <stop offset="0%" stopColor={mix(wall, P.goldGlow, night ? 0.35 : 0.25)} />
            <stop offset="55%" stopColor={wall} />
            <stop offset="100%" stopColor={mix(wall, W.nightDeep, 0.45)} />
          </radialGradient>
          <linearGradient id={`${g}fl`} x1="0" y1={FLOOR} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(floor, P.goldGlow, 0.15)} />
            <stop offset="100%" stopColor={mix(floor, W.nightDeep, 0.35)} />
          </linearGradient>
        </defs>
        <g filter={F.wobble}>
          {/* plank wall with a cut-out for the door opening */}
          <path d={`M -300 -200 L 2220 -200 L 2220 ${FLOOR} L -300 ${FLOOR} Z M ${doorX} ${openY} L 2220 ${openY} L 2220 ${FLOOR} L ${doorX} ${FLOOR} Z M -40 170 L -40 450 L 120 430 L 120 200 Z`} fill={`url(#${g}wall)`} fillRule="evenodd" />
          {new Array(20).fill(0).map((_, i) => (
            <path key={i} d={`M ${-280 + i * 130} -200 L ${-280 + i * 130} ${i * 130 - 280 > doorX ? openY : FLOOR}`} stroke={mix(wall, W.ink, 0.35)} strokeWidth={SW.set} opacity={0.5} />
          ))}
          {/* ceiling joists */}
          <rect x={-300} y={-200} width={2520} height={270} fill={dk(W.wood, 0.25)} />
          {new Array(16).fill(0).map((_, i) => (
            <polygon key={i} points={`${-300 + i * 170},70 ${-266 + i * 170},70 ${(-266 + i * 170 - 900) * 1.6 + 900},-200 ${(-300 + i * 170 - 900) * 1.6 + 900},-200`} fill={dk(W.woodMid, 0.15)} stroke={inkOf(W.wood)} strokeWidth={1.2} />
          ))}
          <rect x={-300} y={62} width={2520} height={16} fill={dk(W.woodMid)} stroke={inkOf(W.wood)} strokeWidth={1.5} />
          {/* window frame */}
          <polygon points="-40,170 120,200 120,430 -40,450" fill="none" stroke={dk(W.tealDark)} strokeWidth={14} />
          <path d="M 40 185 L 40 440 M -40 310 L 120 315" stroke={dk(W.tealDark)} strokeWidth={8} />
          {/* sectional door, partly raised */}
          <rect x={doorX - 18} y={doorTop - 18} width={2220 - doorX} height={FLOOR - doorTop + 18} fill="none" stroke={dk(W.woodDeep)} strokeWidth={18} />
          {new Array(5).fill(0).map((_, i) => {
            const hgt = (openY - doorTop) / 5;
            const y = doorTop + i * hgt;
            return (
              <g key={i}>
                <rect x={doorX} y={y} width={2220 - doorX} height={hgt - 3} fill={doorPanel} stroke={inkOf(doorPanel)} strokeWidth={1.5} />
                <rect x={doorX + 40} y={y + 10} width={180} height={hgt - 24} rx={4} fill={cel(doorPanel, 0.15)} />
                <rect x={doorX + 260} y={y + 10} width={180} height={hgt - 24} rx={4} fill={cel(doorPanel, 0.15)} />
              </g>
            );
          })}
          {/* pegboard + tool silhouettes */}
          <rect x={190} y={200} width={1000} height={330} fill={dk(W.beigeShade)} stroke={inkOf(W.beigeShade)} strokeWidth={SW.set} />
          {new Array(12).fill(0).map((_, r) =>
            new Array(39).fill(0).map((__, c) => <circle key={`${r}-${c}`} cx={207 + c * 25} cy={216 + r * 25} r={2.2} fill={mix(W.beigeShade, W.ink, 0.5)} opacity={0.5} />),
          )}
          {[
            { x: 260, d: "M 0 0 L 0 90 M -14 90 L 14 90 L 10 130 L -10 130 Z", c: W.ember },
            { x: 340, d: "M -4 0 L 4 0 L 4 110 L -4 110 Z M -16 0 L 16 0 L 16 16 L -16 16 Z", c: W.steelDark },
            { x: 420, d: "M 0 0 C 30 10 30 50 0 60 C -30 50 -30 10 0 0 Z M -4 60 L 4 60 L 6 140 L -6 140 Z", c: W.teal },
            { x: 520, d: "M -30 0 L 30 0 L 30 12 L 6 12 L 6 120 L -6 120 L -6 12 L -30 12 Z", c: W.woodMid },
            { x: 610, d: "M -6 0 L 6 0 L 10 100 L -10 100 Z", c: P.gold },
            { x: 680, d: "M -6 0 L 6 0 L 10 100 L -10 100 Z", c: W.leaf },
          ].map((t, i) => (
            <g key={i} transform={`translate(${t.x} 240)`}>
              <path d={t.d} fill={dk(t.c)} stroke={inkOf(t.c)} strokeWidth={2} />
            </g>
          ))}
          <path d="M 760 250 C 800 230 860 230 900 250 C 940 270 940 330 900 350 C 860 370 800 370 760 350" stroke={dk(W.ember)} strokeWidth={6} fill="none" />
          {/* pinned schematic sheets */}
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${1010 + i * 80} ${236 + i * 30}) rotate(${i ? 4 : -3})`}>
              <rect x={0} y={0} width={120} height={150} fill={dk(W.cream)} stroke={inkOf(W.cream)} strokeWidth={1.5} />
              <path d="M 14 30 L 50 30 L 50 70 L 90 70 M 30 30 L 30 110 L 100 110 M 70 70 L 70 130" stroke={W.skyDeep} strokeWidth={2} fill="none" />
              <circle cx={60} cy={6} r={4} fill={W.ember} />
            </g>
          ))}
          {/* bicycle by the door */}
          <g transform="translate(1180 770)" stroke={dk(W.ember)} strokeWidth={5} fill="none">
            <circle cx={-70} cy={-62} r={60} stroke={dk(W.ink, 0)} />
            <circle cx={90} cy={-62} r={60} stroke={dk(W.ink, 0)} />
            <path d="M -70 -62 L -10 -62 L 40 -130 L -30 -130 Z M -10 -62 L -38 -148 M 40 -130 L 90 -62 M 36 -142 L 58 -156" strokeLinejoin="round" />
            <path d="M -54 -148 L -22 -148" strokeWidth={8} strokeLinecap="round" stroke={dk(W.woodDeep)} />
          </g>
          {/* workbench */}
          <Inked d="M 130 598 L 1240 598 L 1240 628 L 130 628 Z" fill={dk(W.woodLight)} />
          <rect x={130} y={628} width={1110} height={10} fill={cel(dk(W.woodLight))} />
          <Inked d="M 150 638 L 510 638 L 510 718 L 150 718 Z" fill={dk(W.woodMid)} />
          {[0, 1].map((i) => (
            <g key={i}>
              <rect x={160} y={646 + i * 36} width={340} height={30} fill={dk(W.woodLight)} stroke={inkOf(W.woodLight)} strokeWidth={1.2} />
              <rect x={310} y={656 + i * 36} width={40} height={7} rx={3} fill={P.goldLight} />
            </g>
          ))}
          {[150, 690, 1210].map((x) => (
            <rect key={x} x={x} y={638} width={24} height={FLOOR - 638} fill={dk(W.wood)} stroke={inkOf(W.wood)} strokeWidth={1.5} />
          ))}
          <rect x={510} y={720} width={710} height={14} fill={dk(W.wood)} />
          {/* boxes on the lower shelf */}
          <Inked d="M 560 720 L 700 720 L 700 650 L 560 650 Z" fill={dk("#C9A26E")} />
          <path d="M 560 650 L 540 630 L 640 640 Z" fill={dk("#B48D5C")} stroke={inkOf("#B48D5C")} strokeWidth={1.5} />
          <Inked d="M 720 720 L 830 720 L 830 664 L 720 664 Z" fill={dk("#B48D5C")} />
          {/* floor */}
          <rect x={-300} y={FLOOR} width={2520} height={500} fill={`url(#${g}fl)`} />
          {new Array(9).fill(0).map((_, i) => (
            <path key={i} d={`M ${-200 + i * 300} ${FLOOR} L ${(-200 + i * 300 - 900) * 2.6 + 900} 1180`} stroke={mix(floor, W.ink, 0.35)} strokeWidth={SW.set} opacity={0.35} />
          ))}
          <ellipse cx={1500} cy={930} rx={210} ry={40} fill={W.celTint} opacity={0.2} />
        </g>
        {/* bench objects */}
        <PLamp x={210} y={600} s={0.8} on={light !== "day"} />
        <PMonitor x={640} y={598} s={0.85} body={dk("#D8C49A")} glow={night ? "#B9E2C8" : "#A8D8BE"} />
        <g transform="translate(880 598)">
          <Inked d="M -120 0 L 120 0 L 110 -60 L -110 -60 Z" fill={dk(W.woodMid)} />
          <rect x={-100} y={-44} width={200} height={34} rx={5} fill={dk(W.beige)} stroke={inkOf(W.beige)} strokeWidth={1.5} />
          {[0, 1, 2].map((r) => (
            <path key={r} d={`M ${-90 + r * 4} ${-38 + r * 10} L ${90 - r * 4} ${-38 + r * 10}`} stroke={dk(W.beigeShade)} strokeWidth={5} strokeDasharray="10 4" />
          ))}
        </g>
        {/* green circuit board + oscilloscope */}
        <g transform="translate(1040 586)">
          <rect x={0} y={-6} width={120} height={12} fill={dk("#3F7A5A")} stroke={inkOf("#3F7A5A")} strokeWidth={1.2} transform="skewX(-30)" />
          {new Array(8).fill(0).map((_, i) => (
            <rect key={i} x={6 + i * 12} y={-12} width={6} height={6} fill={i % 3 ? W.ink : P.gold} />
          ))}
        </g>
        <g transform="translate(1150 598)">
          <Inked d="M -50 0 L 50 0 L 50 -84 L -50 -84 Z" fill={dk(W.steelBlue)} />
          <rect x={-40} y={-74} width={56} height={44} rx={5} fill={night ? "#B9E2C8" : "#8FC9AE"} stroke={W.ink} strokeWidth={1.2} />
          <path d="M -36 -52 C -28 -66 -20 -38 -12 -52 C -4 -66 4 -38 12 -52" stroke={W.tealDark} strokeWidth={2} fill="none" />
          <circle cx={34} cy={-62} r={6} fill={W.cream} stroke={W.ink} strokeWidth={1} />
          <circle cx={34} cy={-40} r={6} fill={W.cream} stroke={W.ink} strokeWidth={1} />
        </g>
        <Mug x={330} y={598} s={0.9} color={W.cream} steam />
        {new Array(14).fill(0).map((_, i) => (
          <rect key={i} x={1000 - 260 + random(`pgp${i}`) * 300} y={590 + random(`pgpy${i}`) * 6} width={6 + random(`pgpw${i}`) * 10} height={4} rx={2} fill={i % 3 ? W.ember : W.cream} />
        ))}
        <PPlant x={60} y={FLOOR} s={0.75} seed="pgarp" shade={sh} pot={W.teal} />
        {/* light from outside */}
        <Ray x1a={60} x1b={120} y1={200} x2a={400} x2b={900} y2={FLOOR + 160} color={outside} opacity={night ? 0.08 : 0.25} />
        <polygon points={`${doorX},${FLOOR} 2220,${FLOOR} 2220,1080 ${doorX - 600},1080`} fill={outside} opacity={night ? 0.06 : 0.2} filter={F.bleed} />
        {/* the bulb */}
        <Glow cx={780} cy={260} rx={760} ry={560} color={P.goldGlow} opacity={night ? 0.45 : 0.28} />
        <path d="M 780 70 L 780 220" stroke={W.ink} strokeWidth={2} />
        <rect x={772} y={214} width={16} height={14} rx={2} fill={W.steelDark} />
        <circle cx={780} cy={240} r={14} fill={P.goldGlow} stroke={inkOf(P.gold)} strokeWidth={1.5} />
        <Glow cx={780} cy={240} rx={70} color={W.cream} opacity={0.7} />
        <Motes x={0} y={150} w={1300} h={700} count={40} seed="pgard" color={P.goldGlow} opacity={0.5} />
      </Layer>
      <Layer depth={1} camera={camera}>
        {/* wooden stool */}
        <g transform="translate(470 960)">
          <ellipse cx={0} cy={4} rx={70} ry={10} fill={W.celTint} opacity={0.3} />
          <path d="M -44 -134 L -56 0 M 44 -134 L 56 0 M -20 -134 L -24 -4 M 20 -134 L 24 -4 M -50 -60 L 50 -60" stroke={inkOf(W.wood)} strokeWidth={11} strokeLinecap="round" />
          <path d="M -44 -134 L -56 0 M 44 -134 L 56 0 M -20 -134 L -24 -4 M 20 -134 L 24 -4 M -50 -60 L 50 -60" stroke={dk(W.woodMid)} strokeWidth={7} strokeLinecap="round" />
          <rect x={-56} y={-150} width={112} height={16} rx={6} fill={dk(W.woodLight)} stroke={inkOf(W.woodLight)} strokeWidth={SW.set} />
        </g>
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      <Layer depth={1.4} camera={camera} blur={6}>
        <path d="M -100 1040 C 200 990 300 1080 520 1030 C 700 990 760 1060 900 1120" stroke={dk(W.ember, 0.3)} strokeWidth={10} fill="none" />
        <g transform="translate(1520 1140)">
          <rect x={0} y={-230} width={420} height={230} fill={dk("#C9A26E", 0.3)} stroke={inkOf("#C9A26E")} strokeWidth={3} />
          <polygon points="0,-230 -40,-280 220,-262 200,-230" fill={dk("#B48D5C", 0.3)} />
          <rect x={160} y={-230} width={70} height={120} fill={dk(W.cream, 0.4)} />
        </g>
      </Layer>
      <PaintGrade light={light} vignette={0.5} tint={L.key} tintOpacity={0.1} />
    </AbsoluteFill>
  );
};
