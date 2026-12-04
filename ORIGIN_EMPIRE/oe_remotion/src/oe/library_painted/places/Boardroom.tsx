/* Boardroom (painted) — warm wood-panelled 1980s boardroom, one-point perspective down a long table toward
   a tall window over the painted city. Same geometry as v1, so BOARDROOM_SEATS / BOARDROOM_SPOTS are identical. */
import React from "react";
import { AbsoluteFill } from "remotion";
import { perspective } from "../../library/places/common";
import { BOARDROOM_SEATS, BOARDROOM_SPOTS } from "../../library/places/Boardroom";
import { cel, inkOf, LIGHT, lightMix, mix, P, SW, useUid, W } from "../style";
import { BrushDefs, F, Glow, Motes, PaintGrade, Ray } from "../texture";
import { Layer, PaintedCity, PChair, PlaceProps, poly, PPlant } from "./common";

export { BOARDROOM_SEATS, BOARDROOM_SPOTS };

const HZ = 430;
const PV = perspective(HZ);
const ROOM = 900;
const CEIL = 640;
const BACK = 660;
const TABLE_W = 260;
const TABLE_H = 180;
const pt = (yf: number, wx: number, wy = 0) => {
  const s = PV.scaleAt(yf);
  return [PV.xAt(yf, wx), yf - wy * s] as const;
};

export const Boardroom: React.FC<PlaceProps & { chairs?: boolean[] }> = ({ light = "night", camera, children, chairs = [true, true, true, true, true, true] }) => {
  const g = useUid("pbr");
  const L = LIGHT[light];
  const night = light === "night";
  const lamps = light !== "day";
  const wall = lightMix(light, W.woodMid, mix(W.woodMid, W.plum, 0.25), mix(W.wood, W.night, 0.45));
  const wallLit = lightMix(light, W.woodLight, mix(W.woodLight, W.orange, 0.2), mix(W.woodMid, P.goldLight, 0.15));
  const carpet = lightMix(light, "#5E7D5A", mix("#5E7D5A", W.plum, 0.3), mix("#3E5A4E", W.night, 0.45));
  const ceil = lightMix(light, W.plaster, mix(W.plaster, W.rose, 0.3), mix(W.plasterShade, W.night, 0.6));
  const tableTop = lightMix(light, W.wood, mix(W.wood, W.plum, 0.15), mix(W.wood, W.nightDeep, 0.25));
  const sh = night ? 0.3 : light === "dusk" ? 0.15 : 0;
  const B0 = pt(BACK, -ROOM);
  const B1 = pt(BACK, ROOM);
  const B0t = pt(BACK, -ROOM, CEIL);
  const B1t = pt(BACK, ROOM, CEIL);
  const near = 1700;
  const N0 = pt(near, -ROOM);
  const N1 = pt(near, ROOM);
  const N0t = pt(near, -ROOM, CEIL);
  const N1t = pt(near, ROOM, CEIL);
  const wx0 = B0[0] + 40;
  const wx1 = B1[0] - 40;
  const wy0 = B0t[1] + 26;
  const wy1 = B0[1] - 18;
  const tFar = 700;
  const tNear = 1650;
  const T = [pt(tFar, -TABLE_W, TABLE_H), pt(tFar, TABLE_W, TABLE_H), pt(tNear, TABLE_W, TABLE_H), pt(tNear, -TABLE_W, TABLE_H)];
  const TF = [pt(tFar, -TABLE_W), pt(tFar, TABLE_W), pt(tNear, TABLE_W), pt(tNear, -TABLE_W)];
  const vertWall = (yf: number, side: number) => {
    const a = pt(yf, side * ROOM);
    const b = pt(yf, side * ROOM, CEIL);
    return `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`;
  };
  const vs = (wx1 - wx0 + 160) / 1920;
  return (
    <AbsoluteFill style={{ background: W.nightDeep, overflow: "hidden" }}>
      <Layer depth={0.15} camera={camera}>
        <BrushDefs />
        <g transform={`translate(${wx0 - 80} ${wy0 - 60}) scale(${vs})`}>
          <PaintedCity light={light} base={(wy1 + 12 - (wy0 - 60)) / vs} seed="pbrv" sun={light === "dusk" ? { x: 1100, y: 560 } : { x: 1500, y: 200 }} />
        </g>
      </Layer>
      <Layer depth={0.75} camera={camera}>
        <defs>
          <linearGradient id={`${g}fl`} x1="0" y1={BACK} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(carpet, L.haze, 0.2)} />
            <stop offset="100%" stopColor={mix(carpet, W.nightDeep, 0.3)} />
          </linearGradient>
          <linearGradient id={`${g}lw`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={mix(wall, W.nightDeep, 0.35)} />
            <stop offset="100%" stopColor={wallLit} />
          </linearGradient>
          <linearGradient id={`${g}rw`} x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor={mix(wall, W.nightDeep, 0.35)} />
            <stop offset="100%" stopColor={wallLit} />
          </linearGradient>
        </defs>
        <g filter={F.wobble}>
          <path
            d={`M ${B0t[0]} ${B0t[1]} L ${B1t[0]} ${B1t[1]} L ${B1[0]} ${B1[1]} L ${B0[0]} ${B0[1]} Z M ${wx0} ${wy0} L ${wx0} ${wy1} L ${wx1} ${wy1} L ${wx1} ${wy0} Z`}
            fill={mix(wall, W.nightDeep, 0.15)}
            fillRule="evenodd"
          />
          <polygon points={poly([N0t, B0t, B0, N0])} fill={`url(#${g}lw)`} />
          <polygon points={poly([N1t, B1t, B1, N1])} fill={`url(#${g}rw)`} />
          <polygon points={poly([[-400, -400], [2320, -400], N1t, B1t, B0t, N0t])} fill={ceil} />
          <polygon points={poly([B0, B1, N1, N0])} fill={`url(#${g}fl)`} />
          {/* ceiling beams */}
          {[700, 760, 850, 1000, 1300].map((yf) => {
            const a = pt(yf, -ROOM, CEIL);
            const b = pt(yf, ROOM, CEIL);
            const s = PV.scaleAt(yf);
            return <rect key={yf} x={a[0]} y={a[1] - 2} width={b[0] - a[0]} height={22 * s} fill={mix(W.wood, W.nightDeep, sh)} stroke={inkOf(W.wood)} strokeWidth={1.5} />;
          })}
          {/* wall panels: vertical seams + raised panel insets */}
          {[690, 730, 790, 870, 990, 1180].map((yf) => (
            <g key={yf} stroke={inkOf(wall)} strokeWidth={SW.set} opacity={0.6}>
              <path d={vertWall(yf, -1)} />
              <path d={vertWall(yf, 1)} />
            </g>
          ))}
          {[-1, 1].map((side) => {
            const a = pt(BACK, side * ROOM, 260);
            const b = pt(near, side * ROOM, 260);
            return (
              <g key={side}>
                <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke={mix(wallLit, W.cream, 0.3)} strokeWidth={5} opacity={0.6} />
                <polygon points={poly([pt(BACK, side * ROOM), pt(BACK, side * ROOM, 30), pt(near, side * ROOM, 30), pt(near, side * ROOM)])} fill={W.woodDeep} opacity={0.7} />
              </g>
            );
          })}
          {/* landscape painting on the left wall: green hills under a big cloud */}
          {(() => {
            const a = pt(700, -ROOM, 540);
            const b = pt(770, -ROOM, 540);
            const c = pt(770, -ROOM, 290);
            const d2 = pt(700, -ROOM, 290);
            const ia = pt(705, -ROOM, 525);
            const ib = pt(765, -ROOM, 525);
            const ic = pt(765, -ROOM, 305);
            const id = pt(705, -ROOM, 305);
            const hm = pt(735, -ROOM, 380);
            return (
              <g>
                <polygon points={poly([a, b, c, d2])} fill={P.goldDeep} stroke={inkOf(P.goldDeep)} strokeWidth={2} />
                <polygon points={poly([ia, ib, ic, id])} fill={mix(W.skyLight, W.nightDeep, sh)} />
                <polygon points={poly([pt(705, -ROOM, 360), hm, pt(765, -ROOM, 340), ic, id])} fill={mix(W.leaf, W.nightDeep, sh)} />
                <ellipse cx={(ia[0] + ib[0]) / 2} cy={pt(735, -ROOM, 460)[1]} rx={(ib[0] - ia[0]) * 0.3} ry={30} fill={mix(W.cloud, W.nightDeep, sh)} />
              </g>
            );
          })()}
          {/* window frame: wooden mullions */}
          {new Array(6).fill(0).map((_, i) => {
            const x = wx0 + ((wx1 - wx0) * i) / 5;
            return <rect key={i} x={x - 6} y={wy0} width={12} height={wy1 - wy0} fill={mix(W.woodDeep, W.nightDeep, sh)} stroke={inkOf(W.woodDeep)} strokeWidth={1.5} />;
          })}
          <rect x={wx0} y={wy0 + (wy1 - wy0) * 0.24} width={wx1 - wx0} height={9} fill={mix(W.woodDeep, W.nightDeep, sh)} />
          <rect x={wx0 - 8} y={wy0 - 8} width={wx1 - wx0 + 16} height={wy1 - wy0 + 16} fill="none" stroke={mix(W.woodDeep, W.nightDeep, sh)} strokeWidth={16} />
          <rect x={wx0 - 14} y={wy1} width={wx1 - wx0 + 28} height={14} fill={mix(W.woodLight, W.nightDeep, sh)} stroke={inkOf(W.woodLight)} strokeWidth={1.5} />
          {/* curtains */}
          {[-1, 1].map((side) => {
            const x = side < 0 ? wx0 - 30 : wx1 + 30;
            const col = mix("#7A3F3A", W.nightDeep, sh);
            const dd = `M ${x - 34} ${wy0 - 20} C ${x - 44} ${wy0 + 120} ${x - 30} ${wy1 - 80} ${x - 46} ${BACK} L ${x + 46} ${BACK} C ${x + 30} ${wy1 - 80} ${x + 44} ${wy0 + 120} ${x + 34} ${wy0 - 20} Z`;
            return (
              <g key={side}>
                <path d={dd} fill={col} stroke={inkOf(col)} strokeWidth={SW.set} />
                <path d={`M ${x - 8} ${wy0} C ${x - 14} ${wy0 + 150} ${x - 4} ${wy1 - 80} ${x - 14} ${BACK}`} stroke={cel(col)} strokeWidth={10} fill="none" />
                <path d={`M ${x + 18} ${wy0} C ${x + 14} ${wy0 + 150} ${x + 22} ${wy1 - 80} ${x + 18} ${BACK}`} stroke={mix(col, W.cream, 0.15)} strokeWidth={6} fill="none" />
              </g>
            );
          })}
        </g>
        {/* window light spill */}
        <polygon points={poly([[wx0, BACK], [wx1, BACK], [wx1 + 380, 1080], [wx0 - 380, 1080]])} fill={L.haze} opacity={light === "day" ? 0.16 : light === "dusk" ? 0.14 : 0.08} filter={F.bleed} />
        {light !== "night" ? <Ray x1a={wx0} x1b={wx1} y1={wy0} x2a={wx0 - 300} x2b={wx1 + 300} y2={1080} color={light === "dusk" ? W.peach : W.cream} opacity={0.18} /> : null}
        {/* brass wall sconces */}
        {[760, 900].map((yf) =>
          [-1, 1].map((side) => {
            const p = pt(yf, side * (ROOM - 2), 420);
            const s = PV.scaleAt(yf);
            return (
              <g key={`${yf}${side}`}>
                {lamps ? <Glow cx={p[0]} cy={p[1]} rx={180 * s} ry={240 * s} color={P.goldGlow} opacity={0.5} /> : null}
                <path d={`M ${p[0] - 14 * s} ${p[1] - 30 * s} L ${p[0] + 14 * s} ${p[1] - 30 * s} L ${p[0] + 8 * s} ${p[1] + 6 * s} L ${p[0] - 8 * s} ${p[1] + 6 * s} Z`} fill={lamps ? P.goldGlow : W.cream} stroke={inkOf(P.gold)} strokeWidth={1.5} />
              </g>
            );
          }),
        )}
        <PPlant x={pt(690, ROOM - 120)[0]} y={pt(690, ROOM - 120)[1]} s={PV.scaleAt(690) * 1.3} seed="pbrp" shade={sh} />
        <polygon points={poly([pt(tFar, -TABLE_W - 60), pt(tFar, TABLE_W + 60), pt(tNear, TABLE_W + 120), pt(tNear, -TABLE_W - 120)])} fill={W.celTint} opacity={0.35} />
      </Layer>
      <Layer depth={1} camera={camera}>
        {[0, 1, 2].map((i) =>
          [0, 1].map((side) => {
            const idx = side * 3 + i;
            if (!chairs[idx]) return null;
            const st = BOARDROOM_SEATS[idx];
            return <PChair key={idx} x={st.x} y={st.y} s={st.scale} kind="exec" flip={side === 1} shade={sh + (2 - i) * 0.05} />;
          }),
        )}
        <polygon points={poly([TF[0], TF[1], TF[2], TF[3]])} fill={W.nightDeep} opacity={0.35} />
      </Layer>
      <Layer depth={1} camera={camera} html>
        {children}
      </Layer>
      <Layer depth={1} camera={camera}>
        <defs>
          <linearGradient id={`${g}tbl`} x1="0" y1={T[0][1]} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={mix(tableTop, L.haze, 0.35)} />
            <stop offset="40%" stopColor={tableTop} />
            <stop offset="100%" stopColor={mix(tableTop, W.nightDeep, 0.35)} />
          </linearGradient>
        </defs>
        <g filter={F.wobble}>
          <polygon points={poly(T)} fill={`url(#${g}tbl)`} stroke={inkOf(tableTop)} strokeWidth={SW.set} />
          <polygon points={poly([T[3], T[0], pt(tFar, -TABLE_W, TABLE_H - 16), pt(tNear, -TABLE_W, TABLE_H - 16)])} fill={cel(tableTop)} stroke={inkOf(tableTop)} strokeWidth={1.5} />
          <polygon points={poly([T[1], T[2], pt(tNear, TABLE_W, TABLE_H - 16), pt(tFar, TABLE_W, TABLE_H - 16)])} fill={cel(tableTop)} stroke={inkOf(tableTop)} strokeWidth={1.5} />
          {/* wood grain strokes */}
          {[0.15, 0.35, 0.6, 0.8].map((k) =>
            [-1, 1].map((sd) => {
              const a = pt(tFar, sd * TABLE_W * k, TABLE_H);
              const b = pt(tNear, sd * TABLE_W * k, TABLE_H);
              return <path key={`${k}${sd}`} d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke={mix(tableTop, W.ink, 0.3)} strokeWidth={2} opacity={0.3} />;
            }),
          )}
        </g>
        {/* window reflection on the polished table */}
        <polygon points={poly([pt(tFar, -TABLE_W * 0.7, TABLE_H), pt(tFar, TABLE_W * 0.7, TABLE_H), pt(900, TABLE_W * 0.3, TABLE_H), pt(900, -TABLE_W * 0.3, TABLE_H)])} fill={L.haze} opacity={light === "day" ? 0.12 : 0.1} filter={F.bleed} />
        {/* pendant lamps over the table */}
        {[800, 1000].map((yf) => {
          const top = pt(yf, 0, CEIL);
          const p = pt(yf, 0, 540);
          const s = PV.scaleAt(yf);
          const onTable = pt(yf, 0, TABLE_H);
          return (
            <g key={yf}>
              {lamps ? <Glow cx={onTable[0]} cy={onTable[1]} rx={300 * s} ry={70 * s} color={P.goldGlow} opacity={0.45} /> : null}
              {lamps ? <Glow cx={p[0]} cy={p[1] + 10 * s} rx={110 * s} color={P.goldGlow} opacity={0.35} /> : null}
              <path d={`M ${top[0]} ${top[1]} L ${p[0]} ${p[1] - 20 * s}`} stroke={W.ink} strokeWidth={2 * s} />
              <path d={`M ${p[0] - 56 * s} ${p[1] + 10 * s} C ${p[0] - 50 * s} ${p[1] - 26 * s} ${p[0] + 50 * s} ${p[1] - 26 * s} ${p[0] + 56 * s} ${p[1] + 10 * s} Z`} fill={mix(W.tealDark, W.nightDeep, sh * 0.5)} stroke={W.ink} strokeWidth={2} />
              <ellipse cx={p[0]} cy={p[1] + 10 * s} rx={52 * s} ry={9 * s} fill={lamps ? P.goldGlow : W.cream} />
            </g>
          );
        })}
        {/* folders, glasses and a water carafe on the table */}
        {BOARDROOM_SEATS.map((st, i) => {
          const side = st.facing === "right" ? -1 : 1;
          const p = pt(st.y + 20, side * (TABLE_W - 70), TABLE_H);
          const s = PV.scaleAt(st.y + 20);
          return (
            <g key={i}>
              <polygon points={`${p[0] - 34 * s},${p[1]} ${p[0] + 34 * s},${p[1]} ${p[0] + 30 * s},${p[1] - 14 * s} ${p[0] - 30 * s},${p[1] - 14 * s}`} fill={i % 2 ? "#7A3F3A" : W.tealDark} stroke={W.ink} strokeWidth={1.2} />
              <rect x={p[0] - 22 * s} y={p[1] - 12 * s} width={36 * s} height={3 * s} fill={W.cream} opacity={0.8} />
              <rect x={p[0] + side * 52 * s - 6 * s} y={p[1] - 34 * s} width={12 * s} height={30 * s} rx={2 * s} fill={W.skyPale} opacity={0.55} stroke={W.inkSoft} strokeWidth={1} />
            </g>
          );
        })}
      </Layer>
      <Layer depth={1.45} camera={camera} blur={6}>
        <path d="M -120 1080 L -100 820 C -96 780 60 770 120 800 L 160 1080 Z" fill={mix("#6E3B32", W.nightDeep, 0.45)} />
        <path d="M 1800 1080 L 1820 800 C 1860 770 2020 780 2030 820 L 2050 1080 Z" fill={mix("#6E3B32", W.nightDeep, 0.45)} />
        <path d="M 1830 810 C 1880 790 1980 794 2020 820" stroke={lamps ? P.goldLight : W.cream} strokeWidth={4} opacity={0.35} fill="none" />
      </Layer>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={1920} height={1080}>
          <Motes x={500} y={250} w={900} h={600} count={26} seed="pbrm" color={P.goldGlow} opacity={lamps ? 0.45 : 0.3} />
        </svg>
      </AbsoluteFill>
      <PaintGrade light={light} vignette={0.5} tint={lamps ? P.gold : undefined} tintOpacity={0.12} />
    </AbsoluteFill>
  );
};
