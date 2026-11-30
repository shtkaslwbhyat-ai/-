/* Boardroom — 1980s corporate boardroom, one-point perspective down a long table toward a
   floor-to-ceiling window over the city. Seats are exported for placing seated characters. */
import React from "react";
import { AbsoluteFill } from "remotion";
import { alpha, LIGHT, mix, P, SW, useUid } from "../style";
import { SideChair } from "../props/objects";
import { CityVista } from "./CityNight";
import { Glow, Grade, Layer, lightMix, perspective, PlaceProps } from "./common";

const HZ = 430;
const PV = perspective(HZ);
const ROOM = 900; // half width (world units)
const CEIL = 640;
const BACK = 660; // floor y of the back wall
const TABLE_W = 260;
const TABLE_H = 180;

const pt = (yf: number, wx: number, wy = 0) => {
  const s = PV.scaleAt(yf);
  return [PV.xAt(yf, wx), yf - wy * s] as const;
};
const poly = (pts: (readonly [number, number])[]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

export type Seat = { x: number; y: number; scale: number; facing: "left" | "right" };
const SEAT_Y = [712, 790, 900];
/** seat positions for seated characters (pose="sit", chair={false}); index 0..2 left side far→near, 3..5 right side */
export const BOARDROOM_SEATS: Seat[] = [
  ...SEAT_Y.map((y) => ({ x: PV.xAt(y, -340), y, scale: PV.scaleAt(y), facing: "right" as const })),
  ...SEAT_Y.map((y) => ({ x: PV.xAt(y, 340), y, scale: PV.scaleAt(y), facing: "left" as const })),
];
/** standing spots: in front of the window, and at the near corner of the table */
export const BOARDROOM_SPOTS = {
  window: { x: 960, y: 676, scale: PV.scaleAt(676) },
  windowLeft: { x: 720, y: 700, scale: PV.scaleAt(700) },
  nearLeft: { x: 300, y: 1060, scale: PV.scaleAt(1060) },
};

export const Boardroom: React.FC<PlaceProps & { chairs?: boolean[] }> = ({ light = "night", camera, children, chairs = [true, true, true, true, true, true] }) => {
  const g = useUid("br");
  const L = LIGHT[light];
  const day = light === "day";
  const wall = lightMix(light, mix(P.woodLight, P.steel, 0.35), mix(P.wood, P.navy, 0.35), mix(P.wood, P.navy, 0.55));
  const wallDark = mix(wall, P.void, 0.35);
  const floor = lightMix(light, mix(P.steelDark, P.charcoal, 0.3), mix(P.navy, P.charcoal, 0.4), mix(P.navy, P.void, 0.35));
  const ceil = lightMix(light, mix(P.mist, P.steel, 0.4), mix(P.steelDeep, P.navy, 0.4), mix(P.navy, P.void, 0.45));
  const tableTop = lightMix(light, P.woodLight, P.wood, mix(P.wood, P.void, 0.2));
  const lamps = light !== "day";
  const B0 = pt(BACK, -ROOM);
  const B1 = pt(BACK, ROOM);
  const B0t = pt(BACK, -ROOM, CEIL);
  const B1t = pt(BACK, ROOM, CEIL);
  const near = 1700;
  const N0 = pt(near, -ROOM);
  const N1 = pt(near, ROOM);
  const N0t = pt(near, -ROOM, CEIL);
  const N1t = pt(near, ROOM, CEIL);
  // window opening on the back wall
  const wx0 = B0[0] + 40;
  const wx1 = B1[0] - 40;
  const wy0 = B0t[1] + 26;
  const wy1 = B0[1] - 18;
  const tFar = 700;
  const tNear = 1650;
  const T = [pt(tFar, -TABLE_W, TABLE_H), pt(tFar, TABLE_W, TABLE_H), pt(tNear, TABLE_W, TABLE_H), pt(tNear, -TABLE_W, TABLE_H)];
  const TF = [pt(tFar, -TABLE_W), pt(tFar, TABLE_W), pt(tNear, TABLE_W), pt(tNear, -TABLE_W)];
  const pendants = [770, 900, 1120];
  const vertWall = (yf: number, side: number) => {
    const a = pt(yf, side * ROOM);
    const b = pt(yf, side * ROOM, CEIL);
    return `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`;
  };
  return (
    <AbsoluteFill style={{ background: P.void, overflow: "hidden" }}>
      {/* the city through the window */}
      <Layer depth={0.15} camera={camera}>
        <g transform={`translate(${wx0 - 80} ${wy0 - 60}) scale(${(wx1 - wx0 + 160) / 1920})`}>
          <CityVista light={light} base={(wy1 + 12 - (wy0 - 60)) / ((wx1 - wx0 + 160) / 1920)} seed="brv" moon={{ x: 1500, y: 200 }} />
        </g>
      </Layer>
      {/* room shell */}
      <Layer depth={0.75} camera={camera}>
        <defs>
          <linearGradient id={`${g}floor`} x1="0" y1={BACK} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(floor, L.haze, day ? 0.25 : 0.12)} />
            <stop offset="100%" stopColor={mix(floor, P.void, 0.3)} />
          </linearGradient>
          <linearGradient id={`${g}lw`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={wallDark} />
            <stop offset="100%" stopColor={wall} />
          </linearGradient>
          <linearGradient id={`${g}rw`} x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor={wallDark} />
            <stop offset="100%" stopColor={wall} />
          </linearGradient>
        </defs>
        {/* walls (cut out the window so the vista shows through) */}
        <path
          d={`M ${B0t[0]} ${B0t[1]} L ${B1t[0]} ${B1t[1]} L ${B1[0]} ${B1[1]} L ${B0[0]} ${B0[1]} Z M ${wx0} ${wy0} L ${wx0} ${wy1} L ${wx1} ${wy1} L ${wx1} ${wy0} Z`}
          fill={mix(wall, P.void, 0.2)}
          fillRule="evenodd"
        />
        <polygon points={poly([N0t, B0t, B0, N0])} fill={`url(#${g}lw)`} />
        <polygon points={poly([N1t, B1t, B1, N1])} fill={`url(#${g}rw)`} />
        <polygon points={poly([[-400, -400], [2320, -400], N1t, B1t, B0t, N0t])} fill={ceil} />
        <polygon points={poly([B0, B1, N1, N0])} fill={`url(#${g}floor)`} />
        {/* wood panel seams on side walls */}
        {[690, 730, 790, 870, 990, 1180].map((yf) => (
          <g key={yf} stroke={P.void} strokeWidth={SW.detail} opacity={0.35}>
            <path d={vertWall(yf, -1)} />
            <path d={vertWall(yf, 1)} />
          </g>
        ))}
        {/* dado rail and skirting */}
        {[-1, 1].map((side) => {
          const a = pt(BACK, side * ROOM, 260);
          const b = pt(near, side * ROOM, 260);
          const c = pt(BACK, side * ROOM, 30);
          const d2 = pt(near, side * ROOM, 30);
          return (
            <g key={side}>
              <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke={mix(wall, P.ivory, 0.12)} strokeWidth={4} opacity={0.5} />
              <polygon points={poly([pt(BACK, side * ROOM), c, d2, pt(near, side * ROOM)])} fill={P.void} opacity={0.35} />
            </g>
          );
        })}
        {/* wall sconces */}
        {[760, 900].map((yf) =>
          [-1, 1].map((side) => {
            const p = pt(yf, side * (ROOM - 2), 420);
            const s = PV.scaleAt(yf);
            return (
              <g key={`${yf}${side}`}>
                {lamps ? <Glow cx={p[0]} cy={p[1]} rx={150 * s} ry={220 * s} color={P.gold} opacity={0.35} /> : null}
                <rect x={p[0] - 10 * s} y={p[1] - 40 * s} width={20 * s} height={70 * s} rx={8 * s} fill={lamps ? P.goldLight : P.mist} opacity={0.9} />
              </g>
            );
          }),
        )}
        {/* abstract art on the left wall */}
        {(() => {
          const a = pt(700, -ROOM, 520);
          const b = pt(765, -ROOM, 520);
          const c = pt(765, -ROOM, 300);
          const d2 = pt(700, -ROOM, 300);
          const ia = pt(704, -ROOM, 505);
          const ib = pt(760, -ROOM, 505);
          const ic = pt(760, -ROOM, 315);
          const id = pt(704, -ROOM, 315);
          return (
            <g>
              <polygon points={poly([a, b, c, d2])} fill={P.woodDark} />
              <polygon points={poly([ia, ib, ic, id])} fill={mix(P.ivoryDim, P.void, day ? 0.1 : 0.35)} />
              <polygon points={poly([pt(718, -ROOM, 470), pt(745, -ROOM, 470), pt(745, -ROOM, 380), pt(718, -ROOM, 380)])} fill={mix(P.gold, P.void, day ? 0.1 : 0.35)} />
            </g>
          );
        })()}
        {/* window frame + mullions + reflections */}
        <rect x={wx0} y={wy0} width={wx1 - wx0} height={wy1 - wy0} fill={alpha(L.haze, day ? 0.06 : 0.04)} />
        {new Array(8).fill(0).map((_, i) => {
          const x = wx0 + ((wx1 - wx0) * i) / 7;
          return <rect key={i} x={x - 4} y={wy0} width={8} height={wy1 - wy0} fill={mix(P.charcoal, P.void, 0.3)} />;
        })}
        <rect x={wx0} y={wy0 + (wy1 - wy0) * 0.22} width={wx1 - wx0} height={6} fill={mix(P.charcoal, P.void, 0.3)} />
        <rect x={wx0 - 6} y={wy0 - 6} width={wx1 - wx0 + 12} height={wy1 - wy0 + 12} fill="none" stroke={mix(P.charcoal, P.void, 0.2)} strokeWidth={12} />
        <rect x={wx0} y={wy1} width={wx1 - wx0} height={10} fill={mix(wall, P.ivory, 0.1)} opacity={0.6} />
        {/* window light spill on the floor */}
        <polygon points={poly([[wx0, BACK], [wx1, BACK], [wx1 + 380, 1080], [wx0 - 380, 1080]])} fill={L.haze} opacity={day ? 0.12 : light === "dusk" ? 0.08 : 0.05} />
        {/* recessed ceiling lights */}
        {[700, 780, 900, 1100].map((yf) =>
          [-560, 560].map((wxp) => {
            const p = pt(yf, wxp, CEIL);
            const s = PV.scaleAt(yf);
            return <ellipse key={`${yf}${wxp}`} cx={p[0]} cy={p[1]} rx={26 * s} ry={6 * s} fill={lamps ? P.goldGlow : P.ivory} opacity={0.8} />;
          }),
        )}
        {/* under-table shadow on the floor */}
        <polygon points={poly([pt(tFar, -TABLE_W - 60), pt(tFar, TABLE_W + 60), pt(tNear, TABLE_W + 120), pt(tNear, -TABLE_W - 120)])} fill={P.void} opacity={0.45} />
      </Layer>
      {/* chairs (character plane, behind the characters) */}
      <Layer depth={1} camera={camera}>
        {[0, 1, 2].map((i) =>
          [0, 1].map((side) => {
            const idx = side * 3 + i;
            if (!chairs[idx]) return null;
            const st = BOARDROOM_SEATS[idx];
            return <SideChair key={idx} x={st.x} y={st.y} s={st.scale} kind="exec" flip={side === 1} shade={0.15 + (2 - i) * 0.08} />;
          }),
        )}
        {/* table pedestals (seen in the gap under the top) */}
        <polygon points={poly([TF[0], TF[1], TF[2], TF[3]])} fill={P.void} opacity={0.4} />
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      {/* table top + pendant lights */}
      <Layer depth={1} camera={camera}>
        <defs>
          <linearGradient id={`${g}tbl`} x1="0" y1={T[0][1]} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(tableTop, L.haze, day ? 0.35 : 0.2)} />
            <stop offset="45%" stopColor={tableTop} />
            <stop offset="100%" stopColor={mix(tableTop, P.void, 0.45)} />
          </linearGradient>
        </defs>
        <polygon points={poly(T)} fill={`url(#${g}tbl)`} />
        {/* table edge (thickness) */}
        <polygon points={poly([T[3], T[0], pt(tFar, -TABLE_W, TABLE_H - 14), pt(tNear, -TABLE_W, TABLE_H - 14)])} fill={mix(tableTop, P.void, 0.5)} />
        <polygon points={poly([T[1], T[2], pt(tNear, TABLE_W, TABLE_H - 14), pt(tFar, TABLE_W, TABLE_H - 14)])} fill={mix(tableTop, P.void, 0.5)} />
        {/* reflections: window band + pendant streak */}
        <polygon points={poly([pt(tFar, -TABLE_W * 0.7, TABLE_H), pt(tFar, TABLE_W * 0.7, TABLE_H), pt(880, TABLE_W * 0.3, TABLE_H), pt(880, -TABLE_W * 0.3, TABLE_H)])} fill={L.haze} opacity={day ? 0.22 : 0.12} />
        {lamps
          ? pendants.map((yf) => {
              const p = pt(yf, 0, TABLE_H);
              const s = PV.scaleAt(yf);
              return <Glow key={yf} cx={p[0]} cy={p[1]} rx={260 * s} ry={60 * s} color={P.gold} opacity={0.35} />;
            })
          : null}
        {/* table props: water glasses + leather folders at each seat */}
        {BOARDROOM_SEATS.map((st, i) => {
          const side = st.facing === "right" ? -1 : 1;
          const p = pt(st.y + 20, side * (TABLE_W - 70), TABLE_H);
          const s = PV.scaleAt(st.y + 20);
          return (
            <g key={i}>
              <polygon points={`${p[0] - 34 * s},${p[1]} ${p[0] + 34 * s},${p[1]} ${p[0] + 30 * s},${p[1] - 14 * s} ${p[0] - 30 * s},${p[1] - 14 * s}`} fill={mix(P.charcoal, P.void, 0.2)} />
              <rect x={p[0] - 20 * s} y={p[1] - 12 * s} width={34 * s} height={3 * s} fill={P.ivoryDim} opacity={0.5} />
              <rect x={p[0] + side * 52 * s - 6 * s} y={p[1] - 34 * s} width={12 * s} height={30 * s} rx={2 * s} fill={P.mist} opacity={0.35} />
              <rect x={p[0] + side * 52 * s - 6 * s} y={p[1] - 34 * s} width={3 * s} height={30 * s} fill={P.ivory} opacity={0.4} />
            </g>
          );
        })}
        {/* recessed light slot along the ceiling, mirrored as a streak on the table */}
        <polygon points={poly([pt(720, -150, CEIL), pt(720, 150, CEIL), pt(1700, 150, CEIL), pt(1700, -150, CEIL)])} fill={P.void} opacity={0.35} />
        <polygon points={poly([pt(720, -55, CEIL), pt(720, 55, CEIL), pt(1700, 55, CEIL), pt(1700, -55, CEIL)])} fill={lamps ? P.goldGlow : P.ivory} opacity={lamps ? 0.7 : 0.45} />
        <polygon points={poly([pt(705, -40, TABLE_H), pt(705, 40, TABLE_H), pt(1650, 40, TABLE_H), pt(1650, -40, TABLE_H)])} fill={lamps ? P.goldLight : P.ivory} opacity={0.1} />
        {[0.2, 0.45, 0.7].map((k) => (
          <path key={k} d={`M ${pt(tFar, -TABLE_W * k, TABLE_H)[0]} ${pt(tFar, -TABLE_W * k, TABLE_H)[1]} L ${pt(tNear, -TABLE_W * k, TABLE_H)[0]} ${pt(tNear, -TABLE_W * k, TABLE_H)[1]} M ${pt(tFar, TABLE_W * k, TABLE_H)[0]} ${pt(tFar, TABLE_W * k, TABLE_H)[1]} L ${pt(tNear, TABLE_W * k, TABLE_H)[0]} ${pt(tNear, TABLE_W * k, TABLE_H)[1]}`} stroke={P.void} strokeWidth={1.5} opacity={0.12} />
        ))}
      </Layer>
      {/* foreground: two out-of-focus chair backs at the near end */}
      <Layer depth={1.45} camera={camera} blur={6}>
        <path d="M -120 1080 L -100 820 C -96 780 60 770 120 800 L 160 1080 Z" fill={mix(P.charcoal, P.void, 0.5)} />
        <path d="M 1800 1080 L 1820 800 C 1860 770 2020 780 2030 820 L 2050 1080 Z" fill={mix(P.charcoal, P.void, 0.5)} />
        <path d="M 1830 810 C 1880 790 1980 794 2020 820" stroke={lamps ? P.gold : P.ivory} strokeWidth={3} opacity={0.25} fill="none" />
      </Layer>
      <Grade vignette={0.72} />
    </AbsoluteFill>
  );
};
