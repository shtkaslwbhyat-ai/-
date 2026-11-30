/* Garage — a 1970s family garage turned workshop: workbench, pegboard tools, homebrew electronics,
   a bare bulb, a half-open sectional door. Clear floor for characters x 560–1160, y 860–1010. */
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { alpha, LIGHT, mix, P, SW, useUid } from "../style";
import { Box, CRTMonitor, DeskLamp, HangingBulb, Mug, Oscilloscope, PCB, SolderingStation, ToolWall } from "../props/objects";
import { Beam, Dust, Glow, Grade, Layer, lightMix, PlaceProps } from "./common";

const FLOOR = 770;

export const Garage: React.FC<PlaceProps & { doorOpen?: number }> = ({ light = "dusk", camera, children, doorOpen = 0.32 }) => {
  const g = useUid("gar");
  const L = LIGHT[light];
  const outside = lightMix(light, mix(P.ivory, P.gold, 0.1), P.goldLight, mix(P.steel, P.navy, 0.3));
  const wall = lightMix(light, mix(P.woodLight, P.beige, 0.4), mix(P.woodLight, P.wood, 0.4), mix(P.wood, P.navy, 0.35));
  const floor = lightMix(light, P.concrete, mix(P.concrete, P.bronze, 0.12), mix(P.concrete, P.navy, 0.4));
  const sh = light === "night" ? 0.25 : 0.08;
  const doorX = 1360;
  const doorTop = 150;
  const openY = FLOOR - (FLOOR - doorTop) * doorOpen;
  return (
    <AbsoluteFill style={{ background: P.void, overflow: "hidden" }}>
      <Layer depth={0.7} camera={camera}>
        <defs>
          <radialGradient id={`${g}wall`} cx="0.42" cy="0.3" r="0.8">
            <stop offset="0%" stopColor={mix(wall, P.goldGlow, 0.25)} />
            <stop offset="55%" stopColor={wall} />
            <stop offset="100%" stopColor={mix(wall, P.void, 0.55)} />
          </radialGradient>
          <linearGradient id={`${g}fl`} x1="0" y1={FLOOR} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(floor, P.goldLight, 0.12)} />
            <stop offset="100%" stopColor={mix(floor, P.void, 0.45)} />
          </linearGradient>
        </defs>
        {/* back wall: plywood sheets + studs */}
        <rect x={-300} y={-200} width={2520} height={FLOOR + 200} fill={`url(#${g}wall)`} />
        {new Array(12).fill(0).map((_, i) => (
          <path key={i} d={`M ${-120 + i * 244} -200 L ${-120 + i * 244} ${FLOOR}`} stroke={P.void} strokeWidth={SW.detail} opacity={0.22} />
        ))}
        <path d={`M -300 380 L 2220 380`} stroke={P.void} strokeWidth={SW.fine} opacity={0.15} />
        {/* ceiling joists */}
        <rect x={-300} y={-200} width={2520} height={270} fill={mix(wall, P.void, 0.55)} />
        {new Array(16).fill(0).map((_, i) => (
          <polygon key={i} points={`${-300 + i * 170},70 ${-270 + i * 170},70 ${(-270 + i * 170 - 900) * 1.6 + 900},-200 ${(-300 + i * 170 - 900) * 1.6 + 900},-200`} fill={mix(P.wood, P.void, 0.35)} />
        ))}
        <rect x={-300} y={62} width={2520} height={14} fill={mix(P.wood, P.void, 0.2)} />
        {/* left wall window with light beam */}
        <g>
          <polygon points="-40,170 120,200 120,430 -40,450" fill={outside} opacity={0.95} />
          <path d="M 40 185 L 40 440 M -40 310 L 120 315" stroke={mix(P.wood, P.void, 0.4)} strokeWidth={8} />
          <polygon points="-40,170 120,200 120,430 -40,450" fill="none" stroke={mix(P.wood, P.void, 0.4)} strokeWidth={12} />
        </g>
        <Beam x1a={60} x1b={120} y1={200} x2a={400} x2b={900} y2={FLOOR + 160} color={outside} opacity={light === "night" ? 0.08 : 0.16} />
        {/* sectional garage door (right), partly raised */}
        <rect x={doorX - 16} y={doorTop - 16} width={2220 - doorX} height={FLOOR - doorTop + 16} fill={mix(P.wood, P.void, 0.4)} />
        <rect x={doorX} y={openY} width={2220 - doorX} height={FLOOR - openY} fill={outside} />
        {/* the driveway outside */}
        <polygon points={`${doorX},${FLOOR} 2220,${FLOOR} 2220,${FLOOR - 40} ${doorX},${FLOOR - 26}`} fill={mix(outside, P.steel, 0.4)} opacity={0.6} />
        {new Array(5).fill(0).map((_, i) => {
          const y = doorTop + i * ((openY - doorTop) / 5);
          const hgt = (openY - doorTop) / 5;
          return (
            <g key={i}>
              <rect x={doorX} y={y} width={2220 - doorX} height={hgt - 4} fill={lightMix(light, P.beige, mix(P.beige, P.bronze, 0.3), mix(P.steelDark, P.navy, 0.2))} />
              <rect x={doorX} y={y + hgt - 6} width={2220 - doorX} height={4} fill={P.void} opacity={0.3} />
              <rect x={doorX + 40} y={y + 10} width={180} height={hgt - 26} fill={P.void} opacity={0.08} />
              <rect x={doorX + 260} y={y + 10} width={180} height={hgt - 26} fill={P.void} opacity={0.08} />
            </g>
          );
        })}
        <rect x={doorX - 6} y={openY - 6} width={2220 - doorX} height={8} fill={P.void} opacity={0.5} />
        {/* bicycle leaning by the door */}
        <g transform="translate(1180 770)" stroke={mix(P.steelDark, P.void, sh)} strokeWidth={5} fill="none">
          <circle cx={-70} cy={-62} r={60} />
          <circle cx={90} cy={-62} r={60} />
          <path d="M -70 -62 L -10 -62 L 40 -130 L -30 -130 Z M -10 -62 L -38 -148 M 40 -130 L 90 -62 M 36 -142 L 58 -156" strokeLinejoin="round" />
          <path d="M -54 -148 L -22 -148" strokeWidth={8} strokeLinecap="round" />
        </g>
        {/* pegboard with tools */}
        <rect x={190} y={200} width={1000} height={330} fill={mix(P.beige, P.wood, 0.5)} />
        <rect x={190} y={200} width={1000} height={330} fill="none" stroke={P.void} strokeOpacity={0.3} strokeWidth={4} />
        {new Array(13).fill(0).map((_, r) =>
          new Array(40).fill(0).map((__, c) => <circle key={`${r}-${c}`} cx={205 + c * 25} cy={214 + r * 25} r={2.2} fill={P.void} opacity={0.22} />),
        )}
        <ToolWall x={220} y={220} s={1.4} color={P.charcoal} shade={sh} />
        {/* schematic sheets pinned up */}
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${1010 + i * 80} ${236 + i * 30}) rotate(${i ? 4 : -3})`}>
            <rect x={0} y={0} width={120} height={150} fill={P.ivory} opacity={0.88} />
            <path d="M 14 30 L 50 30 L 50 70 L 90 70 M 30 30 L 30 110 L 100 110 M 70 70 L 70 130" stroke={P.steelDark} strokeWidth={2} fill="none" opacity={0.7} />
            <rect x={40} y={60} width={20} height={20} fill="none" stroke={P.steelDark} strokeWidth={2} opacity={0.7} />
            <circle cx={60} cy={6} r={4} fill={P.bronze} />
          </g>
        ))}
        {/* workbench */}
        <rect x={130} y={598} width={1110} height={28} fill={mix(P.woodLight, P.goldLight, 0.1)} />
        <rect x={130} y={598} width={1110} height={5} fill={P.ivory} opacity={0.15} />
        <rect x={130} y={626} width={1110} height={10} fill={P.void} opacity={0.35} />
        <rect x={150} y={636} width={360} height={80} fill={mix(P.wood, P.void, sh)} />
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x={160} y={646 + i * 36} width={340} height={30} fill={mix(P.woodLight, P.void, sh + 0.1)} />
            <rect x={310} y={656 + i * 36} width={40} height={6} rx={3} fill={P.mist} opacity={0.6} />
          </g>
        ))}
        {[150, 690, 1210].map((x) => (
          <rect key={x} x={x} y={636} width={22} height={FLOOR - 636} fill={mix(P.wood, P.void, 0.2)} />
        ))}
        <rect x={510} y={720} width={710} height={14} fill={mix(P.wood, P.void, 0.25)} />
        <Box x={560} y={720} w={140} h={70} open shade={sh} />
        <Box x={720} y={720} w={110} h={56} shade={sh + 0.1} />
        <g transform="translate(900 720)">
          <rect x={0} y={-60} width={48} height={60} fill={mix(P.steel, P.void, 0.2)} />
          <ellipse cx={24} cy={-60} rx={24} ry={6} fill={P.mist} opacity={0.6} />
          <rect x={60} y={-46} width={40} height={46} fill={mix(P.bronze, P.void, 0.3)} />
        </g>
        {/* bench objects */}
        <DeskLamp x={210} y={600} s={0.8} on />
        <SolderingStation x={420} y={598} s={0.62} />
        <CRTMonitor x={640} y={598} s={0.85} body={mix(P.woodLight, P.beige, 0.3)} glow={P.goldLight} screen="text" />
        {/* homebrew computer: wooden case + keyboard */}
        <g transform="translate(880 598)">
          <path d="M -120 0 L 120 0 L 110 -60 L -110 -60 Z" fill={mix(P.woodLight, P.wood, 0.3)} />
          <path d="M -110 -60 L 110 -60 L 104 -66 L -104 -66 Z" fill={P.ivory} opacity={0.15} />
          <rect x={-100} y={-44} width={200} height={34} rx={4} fill={P.beige} />
          {[0, 1, 2].map((r) => (
            <path key={r} d={`M ${-90 + r * 4} ${-38 + r * 10} L ${90 - r * 4} ${-38 + r * 10}`} stroke={P.beigeShade} strokeWidth={5} strokeDasharray="10 4" />
          ))}
          <rect x={60} y={-58} width={30} height={10} fill={P.charcoal} />
        </g>
        <PCB x={1060} y={586} s={0.32} seed="gpcb" />
        <Oscilloscope x={1130} y={598} s={0.62} body={mix(P.steelDark, P.beige, 0.2)} />
        <Mug x={330} y={598} s={0.9} color={P.ivoryDim} steam />
        {/* parts scattered on the bench */}
        {new Array(14).fill(0).map((_, i) => (
          <rect key={i} x={740 + random(`gp${i}`) * 300} y={590 + random(`gpy${i}`) * 6} width={6 + random(`gpw${i}`) * 10} height={4} rx={2} fill={i % 3 ? P.bronze : P.mist} opacity={0.8} />
        ))}
        {/* concrete floor */}
        <rect x={-300} y={FLOOR} width={2520} height={500} fill={`url(#${g}fl)`} />
        {new Array(9).fill(0).map((_, i) => (
          <path key={i} d={`M ${-200 + i * 300} ${FLOOR} L ${(-200 + i * 300 - 900) * 2.6 + 900} 1180`} stroke={P.void} strokeWidth={SW.fine} opacity={0.18} />
        ))}
        <path d={`M -300 ${FLOOR + 90} L 2220 ${FLOOR + 90}`} stroke={P.void} strokeWidth={SW.fine} opacity={0.12} />
        <ellipse cx={1500} cy={930} rx={210} ry={40} fill={P.void} opacity={0.25} />
        <ellipse cx={1540} cy={940} rx={90} ry={16} fill={P.void} opacity={0.2} />
        <path d="M 200 860 L 260 900 L 250 940 L 330 990" stroke={P.void} strokeWidth={1.5} opacity={0.3} fill="none" />
        {/* light from the door gap on the floor */}
        <polygon points={`${doorX},${FLOOR} 2220,${FLOOR} 2220,1080 ${doorX - 600},1080`} fill={outside} opacity={light === "night" ? 0.06 : 0.16} />
        {/* bulb */}
        <Glow cx={780} cy={260} rx={700} ry={520} color={P.goldGlow} opacity={light === "night" ? 0.35 : 0.22} />
        <HangingBulb x={780} y={70} len={150} />
        <Glow cx={780} cy={252} rx={60} color={P.ivory} opacity={0.6} />
        <Dust x={0} y={150} w={1300} h={700} count={40} seed="gard" color={P.goldGlow} opacity={0.45} />
      </Layer>
      <Layer depth={1} camera={camera}>
        {/* wooden stool in the clear area edge */}
        <g transform="translate(470 960)">
          <ellipse cx={0} cy={4} rx={70} ry={10} fill={P.void} opacity={0.4} />
          <rect x={-56} y={-150} width={112} height={16} rx={6} fill={mix(P.woodLight, P.void, sh)} />
          <path d="M -44 -134 L -56 0 M 44 -134 L 56 0 M -20 -134 L -24 -4 M 20 -134 L 24 -4 M -50 -60 L 50 -60" stroke={mix(P.wood, P.void, sh + 0.1)} strokeWidth={8} strokeLinecap="round" />
        </g>
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      {/* foreground: extension cord + box corner */}
      <Layer depth={1.4} camera={camera} blur={6}>
        <path d="M -100 1040 C 200 990 300 1080 520 1030 C 700 990 760 1060 900 1120" stroke={mix(P.charcoal, P.void, 0.3)} strokeWidth={10} fill="none" />
        <g transform="translate(1660 1120)">
          <rect x={0} y={-230} width={340} height={230} fill={mix(P.woodLight, P.void, 0.45)} />
          <polygon points="0,-230 -30,-270 200,-250" fill={mix(P.woodLight, P.void, 0.55)} />
          <rect x={0} y={-230} width={340} height={4} fill={alpha(P.goldLight, 0.3)} />
          <rect x={130} y={-230} width={60} height={110} fill={mix(P.beige, P.void, 0.5)} />
        </g>
      </Layer>
      <Grade vignette={0.7} tint={L.key} tintOpacity={0.06} />
    </AbsoluteFill>
  );
};
