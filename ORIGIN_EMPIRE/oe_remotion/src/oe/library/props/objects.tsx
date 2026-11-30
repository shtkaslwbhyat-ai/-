/* Small objects used to dress places. All are SVG <g> elements: place them inside an <svg>.
   Each takes x, y (anchor = bottom centre unless noted) and s (scale). Devices are generic: no logos, no copied product designs. */
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { alpha, mix, P, pulse, SW, useUid } from "../style";

type G = { x: number; y: number; s?: number; shade?: number };
const d = (c: string, k = 0) => (k ? mix(c, P.void, k) : c);

/** CRT monitor, 3/4 front view. `glow` = screen colour; `screen` = 'chart-down' | 'text' | 'blank' */
export const CRTMonitor: React.FC<G & { glow?: string; screen?: "chart-down" | "text" | "blank"; body?: string; on?: boolean }> = ({ x, y, s = 1, shade = 0, glow = P.mist, screen = "text", body = P.beige, on = true }) => {
  const f = useCurrentFrame();
  const id = useUid("crt");
  const b = d(body, shade);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={id} cx="45%" cy="40%" r="75%">
          <stop offset="0%" stopColor={on ? glow : P.steelDeep} stopOpacity={on ? 0.95 : 1} />
          <stop offset="100%" stopColor={on ? mix(glow, P.navy, 0.55) : P.navy} />
        </radialGradient>
      </defs>
      {/* stand */}
      <path d="M -40 0 L 40 0 L 30 -10 L -30 -10 Z" fill={d(body, shade + 0.25)} />
      <rect x={-16} y={-22} width={32} height={14} fill={d(body, shade + 0.15)} />
      {/* deep back */}
      <path d="M -70 -150 L 62 -150 L 84 -136 L 84 -40 L 62 -22 L -70 -22 Z" fill={d(body, shade + 0.3)} />
      {/* bezel */}
      <rect x={-86} y={-160} width={150} height={140} rx={10} fill={b} />
      <rect x={-86} y={-160} width={150} height={140} rx={10} fill="none" stroke={P.void} strokeOpacity={0.25} strokeWidth={SW.fine} />
      <path d="M -86 -150 L -86 -30 C -86 -24 -82 -20 -76 -20 L -60 -20 L -60 -160 L -76 -160 C -82 -160 -86 -156 -86 -150 Z" fill={P.ivory} opacity={0.12} />
      <rect x={-74} y={-148} width={126} height={100} rx={12} fill={`url(#${id})`} />
      {on && screen === "chart-down" ? (
        <g stroke={mix(glow, P.navy, 0.75)} strokeWidth={3} fill="none" strokeLinejoin="round">
          <path d="M -62 -128 L -40 -122 L -22 -112 L -4 -116 L 12 -96 L 28 -84 L 42 -62" />
          <path d="M -64 -58 L 44 -58 M -64 -58 L -64 -138" strokeWidth={1.5} opacity={0.6} />
        </g>
      ) : null}
      {on && screen === "text"
        ? [0, 1, 2, 3, 4, 5].map((r) => (
            <rect key={r} x={-62} y={-136 + r * 13} width={30 + random(`crt${r}`) * 70} height={5} fill={mix(glow, P.navy, 0.7)} opacity={0.7} />
          ))
        : null}
      {on ? <rect x={-62} y={-136 + 6 * 13} width={8} height={6} fill={mix(glow, P.navy, 0.7)} opacity={pulse(f, 30) > 0.5 ? 0.8 : 0.1} /> : null}
      <rect x={-74} y={-148} width={126} height={100} rx={12} fill="none" stroke={P.void} strokeWidth={3} opacity={0.35} />
      <path d="M -66 -142 C -40 -146 -10 -146 20 -143" stroke={P.ivory} strokeWidth={4} opacity={0.18} fill="none" strokeLinecap="round" />
      <circle cx={46} cy={-32} r={3} fill={on ? P.gold : P.steelDeep} />
      <rect x={-60} y={-34} width={40} height={4} rx={2} fill={P.void} opacity={0.25} />
    </g>
  );
};

/** generic keyboard seen from the front-top */
export const Keyboard: React.FC<G & { w?: number; body?: string }> = ({ x, y, s = 1, shade = 0, w = 170, body = P.beige }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M ${-w / 2} 0 L ${w / 2} 0 L ${w / 2 - 10} -22 L ${-w / 2 + 10} -22 Z`} fill={d(body, shade + 0.1)} />
    <rect x={-w / 2} y={0} width={w} height={6} fill={d(body, shade + 0.35)} />
    {[0, 1, 2].map((r) => (
      <path key={r} d={`M ${-w / 2 + 14 + r * 3} ${-6 - r * 6} L ${w / 2 - 14 - r * 3} ${-6 - r * 6}`} stroke={d(body, shade + 0.45)} strokeWidth={3.4} strokeDasharray="7 3" />
    ))}
  </g>
);

/** stack of paper / folders */
export const PaperStack: React.FC<G & { n?: number; seed?: string }> = ({ x, y, s = 1, shade = 0, n = 6, seed = "ps" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {new Array(n).fill(0).map((_, i) => {
      const off = (random(`${seed}${i}`) - 0.5) * 8;
      const folder = random(`${seed}f${i}`) > 0.7;
      return (
        <g key={i}>
          <rect x={-40 + off} y={-(i + 1) * 5} width={80} height={5} fill={d(folder ? P.steelLight : P.ivory, shade + 0.08 * (i % 2))} />
          <rect x={-40 + off} y={-(i + 1) * 5 + 4} width={80} height={1} fill={P.void} opacity={0.2} />
        </g>
      );
    })}
  </g>
);

/** coffee mug */
export const Mug: React.FC<G & { color?: string; steam?: boolean }> = ({ x, y, s = 1, shade = 0, color = P.ivoryDim, steam }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 10 -22 C 20 -22 20 -8 10 -8" stroke={d(color, shade + 0.1)} strokeWidth={4} fill="none" />
      <path d="M -12 -30 L 12 -30 L 11 -2 C 11 0 9 1 7 1 L -7 1 C -9 1 -11 0 -11 -2 Z" fill={d(color, shade)} />
      <path d="M -12 -30 L -4 -30 L -4 1 L -7 1 C -9 1 -11 0 -11 -2 Z" fill={P.void} opacity={0.15} />
      <ellipse cx={0} cy={-30} rx={12} ry={3} fill={d(P.bronzeDeep, shade)} />
      {steam
        ? [0, 1].map((i) => (
            <path key={i} d={`M ${-4 + i * 8} -36 C ${-10 + i * 8 + 6 * Math.sin(f / 20 + i)} -50 ${2 + i * 8} -58 ${-4 + i * 8 + 5 * Math.sin(f / 16 + i)} -72`} stroke={P.ivory} strokeWidth={2} fill="none" opacity={0.18} strokeLinecap="round" />
          ))
        : null}
    </g>
  );
};

/** desk phone (generic) */
export const DeskPhone: React.FC<G> = ({ x, y, s = 1, shade = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -34 0 L 34 0 L 26 -22 L -26 -22 Z" fill={d(P.charcoalLift, shade)} />
    <path d="M -36 -24 C -36 -34 36 -34 36 -24 L 30 -18 L -30 -18 Z" fill={d(P.charcoal, shade)} />
    {[0, 1, 2].map((r) => (
      <path key={r} d={`M -10 ${-14 + r * 4} L 14 ${-14 + r * 4}`} stroke={P.steel} strokeWidth={2} strokeDasharray="4 3" opacity={0.6} />
    ))}
    <path d="M -30 -20 C -50 -10 -40 10 -20 14" stroke={d(P.charcoal, shade)} strokeWidth={2} fill="none" />
  </g>
);

/** potted plant */
export const Plant: React.FC<G & { h?: number; seed?: string }> = ({ x, y, s = 1, shade = 0, h = 160, seed = "pl" }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {new Array(9).fill(0).map((_, i) => {
        const a = -70 + i * 17 + (random(`${seed}${i}`) - 0.5) * 10 + Math.sin(f / 70 + i) * 1.2;
        const len = h * (0.6 + random(`${seed}l${i}`) * 0.45);
        const rad = (a * Math.PI) / 180;
        const tx = Math.sin(rad) * len;
        const ty = -Math.cos(rad) * len - 50;
        return (
          <path
            key={i}
            d={`M 0 -50 Q ${tx * 0.3} ${ty * 0.6} ${tx} ${ty} Q ${tx * 0.6 + 8} ${ty * 0.5} 0 -50 Z`}
            fill={d(i % 2 ? P.steelDeep : P.steelDark, shade)}
          />
        );
      })}
      <path d="M -30 -54 L 30 -54 L 24 0 L -24 0 Z" fill={d(P.charcoalLift, shade)} />
      <rect x={-32} y={-58} width={64} height={8} rx={2} fill={d(P.steelDeep, shade)} />
    </g>
  );
};

/** office side chair, side view (matches the rig chair) — facing right */
export const SideChair: React.FC<G & { kind?: "office" | "exec"; flip?: boolean }> = ({ x, y, s = 1, shade = 0, kind = "exec", flip }) => {
  const pad = d(kind === "exec" ? P.charcoalLift : P.steelDark, shade);
  const frame = d(P.steelDeep, shade);
  const top = kind === "exec" ? -330 : -270;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M -48 -112 L -44 ${top + 14} C -43 ${top} -30 ${top - 2} -28 ${top + 12} L -26 -112 Z`} fill={pad} />
      <path d={`M -44 ${top + 14} C -43 ${top} -30 ${top - 2} -28 ${top + 12} L -30 ${top + 30} L -44 ${top + 30} Z`} fill={P.ivory} opacity={0.08} />
      <rect x={-46} y={-118} width={92} height={16} rx={7} fill={pad} />
      <path d="M -30 -150 L 30 -150" stroke={pad} strokeWidth={8} strokeLinecap="round" />
      <path d="M -24 -150 L -24 -118" stroke={frame} strokeWidth={5} />
      <path d="M -2 -102 L -2 -40" stroke={frame} strokeWidth={8} />
      <path d="M -50 -6 L -2 -36 L 46 -6" stroke={frame} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** filing cabinet, front view (anchor bottom-left) */
export const FilingCabinet: React.FC<G & { drawers?: number; w?: number; color?: string }> = ({ x, y, s = 1, shade = 0, drawers = 4, w = 90, color = P.steelDark }) => {
  const h = drawers * 52;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={0} y={-h} width={w} height={h} fill={d(color, shade)} />
      <rect x={w - 12} y={-h} width={12} height={h} fill={P.void} opacity={0.25} />
      {new Array(drawers).fill(0).map((_, i) => (
        <g key={i}>
          <rect x={6} y={-h + 6 + i * 52} width={w - 18} height={44} fill={d(color, shade - 0.05)} stroke={P.void} strokeOpacity={0.3} strokeWidth={SW.fine} />
          <rect x={w / 2 - 20} y={-h + 18 + i * 52} width={28} height={6} rx={3} fill={d(P.mist, shade + 0.2)} />
          <rect x={w / 2 - 14} y={-h + 30 + i * 52} width={16} height={6} fill={d(P.ivory, shade + 0.3)} opacity={0.6} />
        </g>
      ))}
    </g>
  );
};

/** 1970s sedan, side view, facing right (anchor = ground under body centre). ~620 long at s=1 */
export const Car70s: React.FC<G & { color?: string; lights?: boolean }> = ({ x, y, s = 1, shade = 0, color = P.steelLight, lights }) => {
  const c = d(color, shade);
  const glass = d(P.navyLift, shade);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={320} ry={14} fill={P.void} opacity={0.5} />
      {/* body */}
      <path d="M -310 -40 L -306 -92 C -304 -100 -296 -104 -286 -104 L -150 -108 L -100 -168 C -94 -175 -86 -178 -76 -178 L 90 -178 C 102 -178 110 -174 118 -166 L 176 -110 L 290 -104 C 304 -103 312 -96 314 -86 L 316 -40 C 316 -32 310 -26 302 -26 L -296 -26 C -304 -26 -310 -32 -310 -40 Z" fill={c} />
      {/* shading lower body */}
      <path d="M -310 -64 L 316 -64 L 316 -40 C 316 -32 310 -26 302 -26 L -296 -26 C -304 -26 -310 -32 -310 -40 Z" fill={P.void} opacity={0.25} />
      <path d="M -306 -92 L 300 -98" stroke={P.ivory} strokeWidth={2.5} opacity={0.3} />
      {/* windows */}
      <path d="M -132 -110 L -90 -162 C -86 -166 -82 -168 -76 -168 L -6 -168 L -6 -110 Z" fill={glass} />
      <path d="M 6 -110 L 6 -168 L 88 -168 C 96 -168 102 -165 108 -160 L 156 -112 Z" fill={glass} />
      <path d="M -120 -114 L -86 -158 L -64 -158 L -100 -114 Z" fill={P.ivory} opacity={0.12} />
      <path d="M 20 -114 L 50 -164 L 64 -164 L 36 -114 Z" fill={P.ivory} opacity={0.1} />
      {/* chrome strip, door lines, handles */}
      <path d="M -300 -70 L 308 -72" stroke={d(P.mist, shade)} strokeWidth={3} />
      <path d="M -150 -108 L -150 -30 M 0 -110 L 0 -30 M 176 -110 L 176 -30" stroke={P.void} strokeWidth={SW.fine} opacity={0.4} />
      <rect x={-130} y={-96} width={22} height={5} rx={2} fill={d(P.mist, shade)} />
      <rect x={20} y={-96} width={22} height={5} rx={2} fill={d(P.mist, shade)} />
      {/* bumpers */}
      <rect x={-318} y={-50} width={30} height={12} rx={4} fill={d(P.mist, shade)} />
      <rect x={292} y={-50} width={30} height={12} rx={4} fill={d(P.mist, shade)} />
      {/* lights */}
      <rect x={304} y={-90} width={10} height={16} rx={3} fill={lights ? P.goldGlow : d(P.ivoryDim, shade)} />
      <rect x={-312} y={-90} width={8} height={18} rx={3} fill={d(P.bronze, shade)} />
      {lights ? <ellipse cx={420} cy={-60} rx={120} ry={30} fill={P.goldGlow} opacity={0.12} /> : null}
      {/* wheels */}
      {[-200, 200].map((wx) => (
        <g key={wx}>
          <path d={`M ${wx - 62} -26 A 62 62 0 0 1 ${wx + 62} -26 Z`} fill={P.void} opacity={0.6} />
          <circle cx={wx} cy={-22} r={44} fill={d(P.hairDark, shade)} />
          <circle cx={wx} cy={-22} r={24} fill={d(P.mist, shade + 0.2)} />
          <circle cx={wx} cy={-22} r={10} fill={d(P.steel, shade + 0.2)} />
        </g>
      ))}
    </g>
  );
};

/** deciduous tree (anchor = trunk base). `leaf` and `leafLight` colours; autumn sheds leaves when `falling` */
export const Tree: React.FC<G & { h?: number; leaf?: string; leafLight?: string; seed?: string; trunk?: string; sway?: number }> = ({ x, y, s = 1, shade = 0, h = 420, leaf = P.bronze, leafLight = P.gold, seed = "tr", trunk = P.woodDark, sway = 1 }) => {
  const f = useCurrentFrame();
  const blobs = new Array(14).fill(0).map((_, i) => {
    const a = random(`${seed}a${i}`) * Math.PI * 2;
    const rr = random(`${seed}r${i}`);
    return { cx: Math.cos(a) * h * 0.26 * rr, cy: -h * 0.66 + Math.sin(a) * h * 0.2 * rr, r: h * (0.12 + random(`${seed}s${i}`) * 0.1) };
  });
  const sw = Math.sin(f / 60 + random(seed) * 6) * 2 * sway;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M -10 0 C -8 ${-h * 0.25} -12 ${-h * 0.4} -4 ${-h * 0.55} L 4 ${-h * 0.55} C 10 ${-h * 0.4} 8 ${-h * 0.25} 12 0 Z`} fill={d(trunk, shade)} />
      <path d={`M -4 ${-h * 0.45} L ${-h * 0.16} ${-h * 0.62} M 4 ${-h * 0.5} L ${h * 0.14} ${-h * 0.7}`} stroke={d(trunk, shade)} strokeWidth={6} strokeLinecap="round" />
      <g transform={`rotate(${sw * 0.4} 0 ${-h * 0.4})`}>
        {blobs.map((b, i) => (
          <circle key={`d${i}`} cx={b.cx + b.r * 0.1} cy={b.cy + b.r * 0.16} r={b.r} fill={d(mix(leaf, P.void, 0.4), shade)} />
        ))}
        {blobs.map((b, i) => (
          <circle key={`m${i}`} cx={b.cx - b.r * 0.06} cy={b.cy - b.r * 0.08} r={b.r * 0.88} fill={d(leaf, shade)} />
        ))}
        {blobs
          .filter((b) => b.cy < -h * 0.62)
          .map((b, i) => (
            <circle key={`l${i}`} cx={b.cx - b.r * 0.24} cy={b.cy - b.r * 0.3} r={b.r * 0.52} fill={d(mix(leaf, leafLight, 0.6), shade)} />
          ))}
      </g>
    </g>
  );
};

/** falling leaves across an area (deterministic loop) */
export const FallingLeaves: React.FC<{ x: number; y: number; w: number; h: number; count?: number; seed?: string; colors?: string[] }> = ({ x, y, w, h, count = 24, seed = "lv", colors = [P.gold, P.bronze, P.goldDeep] }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {new Array(count).fill(0).map((_, i) => {
        const r = random(`${seed}${i}`);
        const speed = 0.7 + random(`${seed}v${i}`) * 0.9;
        const py = y + ((r * h + f * speed) % h);
        const px = x + random(`${seed}x${i}`) * w + Math.sin(f / 25 + i) * 24 - ((f * 0.4) % w) * 0.1;
        const rot = (f * (2 + r * 3) + r * 360) % 360;
        return <ellipse key={i} cx={px} cy={py} rx={7} ry={3.5} transform={`rotate(${rot} ${px} ${py})`} fill={colors[i % colors.length]} opacity={0.75} />;
      })}
    </g>
  );
};

/** palm tree (anchor = trunk base) */
export const PalmTree: React.FC<G & { h?: number; lean?: number }> = ({ x, y, s = 1, shade = 0, h = 520, lean = 30 }) => {
  const f = useCurrentFrame();
  const tx = lean;
  const ty = -h;
  const col = d(P.steelDeep, shade);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M -9 0 Q ${tx * 0.2} ${ty * 0.5} ${tx - 4} ${ty} L ${tx + 4} ${ty} Q ${tx * 0.2 + 10} ${ty * 0.5} 9 0 Z`} fill={d(P.woodDark, shade)} />
      {new Array(9).fill(0).map((_, i) => {
        const a = -170 + i * 40 + Math.sin(f / 50 + i) * 3;
        const rad = (a * Math.PI) / 180;
        const L = 130 + (i % 3) * 20;
        const ex = tx + Math.cos(rad) * L;
        const ey = ty + Math.sin(rad) * L * 0.6 + 40;
        return <path key={i} d={`M ${tx} ${ty} Q ${tx + Math.cos(rad) * L * 0.5} ${ty + Math.sin(rad) * L * 0.4 - 30} ${ex} ${ey} Q ${tx + Math.cos(rad) * L * 0.5} ${ty + Math.sin(rad) * L * 0.3 - 12} ${tx} ${ty} Z`} fill={col} />;
      })}
    </g>
  );
};

/** street lamp (anchor = base). `on` lights it */
export const StreetLamp: React.FC<G & { on?: boolean; h?: number; style?: "modern" | "classic" }> = ({ x, y, s = 1, shade = 0, on, h = 380, style = "modern" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on ? <ellipse cx={style === "modern" ? 60 : 0} cy={0} rx={150} ry={26} fill={P.goldGlow} opacity={0.12} /> : null}
    <rect x={-5} y={-h} width={10} height={h} fill={d(P.charcoalLift, shade)} />
    <rect x={-12} y={-16} width={24} height={16} fill={d(P.charcoalLift, shade)} />
    {style === "modern" ? (
      <>
        <path d={`M 0 ${-h} Q 10 ${-h - 30} 60 ${-h - 24}`} stroke={d(P.charcoalLift, shade)} strokeWidth={8} fill="none" />
        <path d={`M 40 ${-h - 30} L 84 ${-h - 26} L 78 ${-h - 16} L 44 ${-h - 18} Z`} fill={d(P.charcoalLift, shade)} />
        {on ? <path d={`M 46 ${-h - 18} L 78 ${-h - 16} L 74 ${-h - 12} L 50 ${-h - 13} Z`} fill={P.goldGlow} /> : null}
      </>
    ) : (
      <>
        <path d={`M -18 ${-h} L 18 ${-h} L 12 ${-h - 50} L -12 ${-h - 50} Z`} fill={on ? P.goldGlow : d(P.mist, shade + 0.3)} />
        <path d={`M -22 ${-h - 50} L 22 ${-h - 50} L 0 ${-h - 68} Z`} fill={d(P.charcoalLift, shade)} />
        <rect x={-20} y={-h - 4} width={40} height={6} fill={d(P.charcoalLift, shade)} />
      </>
    )}
  </g>
);

/** park bench, front view */
export const Bench: React.FC<G> = ({ x, y, s = 1, shade = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((i) => (
      <rect key={i} x={-110} y={-96 + i * 16} width={220} height={10} rx={3} fill={d(P.wood, shade + i * 0.05)} />
    ))}
    <rect x={-116} y={-48} width={232} height={12} rx={3} fill={d(P.woodLight, shade)} />
    <path d="M -100 -100 L -100 0 M 100 -100 L 100 0 M -100 -36 L -110 0 M 100 -36 L 110 0" stroke={d(P.charcoalLift, shade)} strokeWidth={7} />
  </g>
);

/** printed circuit board, top-down-ish (anchor centre). Generic: navy board, gold traces */
export const PCB: React.FC<G & { w?: number; h?: number; seed?: string; glow?: number }> = ({ x, y, s = 1, w = 420, h = 260, seed = "pcb", glow = 0 }) => {
  const f = useCurrentFrame();
  const chips = new Array(7).fill(0).map((_, i) => ({
    x: -w / 2 + 40 + random(`${seed}x${i}`) * (w - 140),
    y: -h / 2 + 30 + random(`${seed}y${i}`) * (h - 90),
    w: 50 + random(`${seed}w${i}`) * 50,
    hh: 22 + random(`${seed}h${i}`) * 18,
  }));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={8} fill={P.void} opacity={0.5} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={P.steelDeep} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill="none" stroke={P.steel} strokeWidth={SW.detail} opacity={0.6} />
      {new Array(16).fill(0).map((_, i) => {
        const yy = -h / 2 + 16 + i * ((h - 32) / 15);
        const x1 = -w / 2 + 12 + random(`${seed}t${i}`) * 60;
        const x2 = w / 2 - 12 - random(`${seed}u${i}`) * 80;
        const kink = random(`${seed}k${i}`) * 30;
        return <path key={i} d={`M ${x1} ${yy} L ${(x1 + x2) / 2} ${yy} L ${(x1 + x2) / 2 + kink} ${yy + 8} L ${x2} ${yy + 8}`} stroke={P.goldDeep} strokeWidth={1.6} fill="none" opacity={0.55} />;
      })}
      {new Array(30).fill(0).map((_, i) => (
        <circle key={i} cx={-w / 2 + 14 + random(`${seed}vx${i}`) * (w - 28)} cy={-h / 2 + 14 + random(`${seed}vy${i}`) * (h - 28)} r={2.6} fill={P.gold} opacity={0.75} />
      ))}
      {chips.map((c, i) => (
        <g key={i}>
          <rect x={c.x + 3} y={c.y + 4} width={c.w} height={c.hh} fill={P.void} opacity={0.5} />
          <rect x={c.x} y={c.y} width={c.w} height={c.hh} rx={2} fill={P.charcoal} />
          <rect x={c.x} y={c.y} width={c.w} height={3} fill={P.ivory} opacity={0.12} />
          {new Array(Math.floor(c.w / 8)).fill(0).map((__, k) => (
            <g key={k}>
              <rect x={c.x + 4 + k * 8} y={c.y - 4} width={3} height={4} fill={P.mist} />
              <rect x={c.x + 4 + k * 8} y={c.y + c.hh} width={3} height={4} fill={P.mist} />
            </g>
          ))}
          <circle cx={c.x + 6} cy={c.y + 6} r={2} fill={P.steel} />
        </g>
      ))}
      {/* resistors & capacitors */}
      {new Array(8).fill(0).map((_, i) => {
        const rx = -w / 2 + 30 + random(`${seed}rx${i}`) * (w - 60);
        const ry = -h / 2 + 20 + random(`${seed}ry${i}`) * (h - 40);
        return i % 2 ? (
          <g key={i}>
            <rect x={rx} y={ry} width={22} height={7} rx={3} fill={P.beige} />
            <rect x={rx + 5} y={ry} width={2.5} height={7} fill={P.bronze} />
            <rect x={rx + 11} y={ry} width={2.5} height={7} fill={P.goldDeep} />
          </g>
        ) : (
          <g key={i}>
            <circle cx={rx} cy={ry} r={9} fill={P.steel} />
            <circle cx={rx} cy={ry} r={9} fill="none" stroke={P.mist} strokeWidth={1.5} />
            <path d={`M ${rx - 4} ${ry - 6} L ${rx - 4} ${ry + 6}`} stroke={P.mist} strokeWidth={2} opacity={0.6} />
          </g>
        );
      })}
      {glow ? <circle cx={chips[0].x + chips[0].w + 14} cy={chips[0].y + 6} r={4} fill={P.gold} opacity={glow * (0.4 + 0.6 * pulse(f, 24))} /> : null}
    </g>
  );
};

/** small oscilloscope with an animated trace (anchor bottom centre) */
export const Oscilloscope: React.FC<G & { body?: string }> = ({ x, y, s = 1, shade = 0, body = P.steelDark }) => {
  const f = useCurrentFrame();
  const pts = new Array(41)
    .fill(0)
    .map((_, i) => `${-62 + i * 3.1},${-92 + Math.sin(i / 3 + f / 6) * 16 * (0.6 + 0.4 * Math.sin(f / 40))}`)
    .join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-96} y={-150} width={200} height={150} rx={8} fill={d(body, shade + 0.25)} />
      <rect x={-104} y={-156} width={196} height={156} rx={8} fill={d(body, shade)} />
      <rect x={-104} y={-156} width={196} height={8} rx={4} fill={P.ivory} opacity={0.1} />
      <rect x={-86} y={-138} width={110} height={92} rx={6} fill={P.void} />
      <rect x={-82} y={-134} width={102} height={84} rx={4} fill={mix(P.navy, P.gold, 0.08)} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M -82 ${-130 + i * 21} L 20 ${-130 + i * 21} M ${-78 + i * 25} -134 L ${-78 + i * 25} -50`} stroke={P.gold} strokeWidth={0.8} opacity={0.15} />
      ))}
      <polyline points={pts} fill="none" stroke={P.goldGlow} strokeWidth={2.4} />
      <polyline points={pts} fill="none" stroke={P.gold} strokeWidth={6} opacity={0.25} />
      {[0, 1, 2].map((r) =>
        [0, 1].map((c) => <circle key={`${r}${c}`} cx={46 + c * 26} cy={-124 + r * 32} r={8} fill={d(P.charcoal, shade)} stroke={P.mist} strokeWidth={1.2} strokeOpacity={0.4} />),
      )}
      <circle cx={46} cy={-20} r={4} fill={P.gold} />
    </g>
  );
};

/** soldering iron resting in a coil stand, with smoke wisps */
export const SolderingStation: React.FC<G & { smoke?: boolean }> = ({ x, y, s = 1, shade = 0, smoke = true }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={70} ry={14} fill={d(P.charcoal, shade)} />
      <ellipse cx={0} cy={-4} rx={66} ry={11} fill={d(P.charcoalLift, shade)} />
      {/* coil stand */}
      {new Array(7).fill(0).map((_, i) => (
        <ellipse key={i} cx={-10 + i * 9} cy={-30 - i * 6} rx={10} ry={14} fill="none" stroke={d(P.mist, shade + 0.1)} strokeWidth={2} />
      ))}
      {/* iron */}
      <path d="M -60 -6 L 40 -76 L 46 -70 L -54 0 Z" fill={d(P.ivoryDim, shade)} />
      <path d="M 40 -76 L 92 -112 L 94 -108 L 46 -70 Z" fill={d(P.mist, shade + 0.1)} />
      <path d="M -60 -6 L -20 -34 L -14 -28 L -54 0 Z" fill={d(P.steelDark, shade)} />
      <circle cx={93} cy={-110} r={2.4} fill={P.gold} />
      <path d="M -60 -4 C -110 10 -150 0 -200 20" stroke={d(P.charcoal, shade)} strokeWidth={4} fill="none" />
      {smoke
        ? [0, 1, 2].map((i) => {
            const t = ((f + i * 30) % 90) / 90;
            return (
              <path
                key={i}
                d={`M 94 -114 C ${94 + Math.sin(f / 12 + i) * 8} ${-130 - t * 30} ${86 + Math.sin(f / 9 + i) * 14} ${-150 - t * 60} ${92 + Math.sin(f / 14 + i) * 18} ${-170 - t * 90}`}
                stroke={P.ivory}
                strokeWidth={2.5 + t * 4}
                fill="none"
                opacity={0.22 * (1 - t)}
                strokeLinecap="round"
              />
            );
          })
        : null}
    </g>
  );
};

/** generic multimeter (anchor bottom centre) */
export const Multimeter: React.FC<G> = ({ x, y, s = 1, shade = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-40} y={-120} width={80} height={120} rx={10} fill={d(P.goldDeep, shade + 0.2)} />
    <rect x={-34} y={-114} width={68} height={108} rx={7} fill={d(P.charcoal, shade)} />
    <rect x={-26} y={-104} width={52} height={26} rx={3} fill={d(P.mist, shade + 0.1)} />
    <rect x={-20} y={-96} width={28} height={10} fill={P.charcoal} opacity={0.6} />
    <circle cx={0} cy={-44} r={18} fill={d(P.charcoalLift, shade)} stroke={P.mist} strokeOpacity={0.3} />
    <path d="M 0 -44 L 10 -58" stroke={P.ivory} strokeWidth={3} strokeLinecap="round" />
    <circle cx={-18} cy={-14} r={4} fill={P.void} />
    <circle cx={18} cy={-14} r={4} fill={P.bronze} />
  </g>
);

/** wall pegboard tool silhouettes: hammer, wrench, saw, pliers, coil of wire (anchor top-left) */
export const ToolWall: React.FC<G & { color?: string }> = ({ x, y, s = 1, shade = 0, color = P.charcoal }) => {
  const c = d(color, shade);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
      {/* hammer */}
      <rect x={40} y={30} width={10} height={120} rx={4} fill={d(P.woodLight, shade)} />
      <path d="M 22 24 L 72 24 L 76 40 L 22 40 Z" />
      {/* wrenches */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${110 + i * 26} 30)`}>
          <rect x={-4} y={10} width={8} height={90 + i * 16} rx={4} />
          <path d="M -10 0 L 10 0 L 10 14 L 4 8 L -4 8 L -10 14 Z" />
        </g>
      ))}
      {/* saw */}
      <path d="M 210 40 L 320 40 L 320 70 L 220 110 Z" fill={d(P.mist, shade + 0.25)} />
      <rect x={186} y={34} width={30} height={46} rx={8} fill={d(P.woodLight, shade)} />
      {/* pliers */}
      <path d="M 350 30 L 362 30 L 372 120 L 364 122 Z M 378 30 L 390 30 L 378 122 L 370 120 Z" />
      {/* coil of wire */}
      <circle cx={450} cy={80} r={34} fill="none" stroke={d(P.goldDeep, shade + 0.1)} strokeWidth={8} />
      <circle cx={450} cy={80} r={24} fill="none" stroke={d(P.bronze, shade + 0.1)} strokeWidth={5} />
      {/* screwdrivers */}
      {[0, 1, 2, 3].map((i) => (
        <g key={`s${i}`} transform={`translate(${520 + i * 18} 30)`}>
          <rect x={-5} y={0} width={10} height={34} rx={4} fill={d(i % 2 ? P.bronze : P.steel, shade)} />
          <rect x={-1.5} y={34} width={3} height={40} fill={d(P.mist, shade + 0.2)} />
        </g>
      ))}
      {/* hooks */}
      {[45, 120, 146, 172, 260, 370, 450, 520, 538, 556, 574].map((hx) => (
        <rect key={hx} x={hx - 2} y={18} width={4} height={8} fill={d(P.mist, shade + 0.4)} />
      ))}
    </g>
  );
};

/** cardboard box (anchor bottom-left) */
export const Box: React.FC<G & { w?: number; h?: number; open?: boolean }> = ({ x, y, s = 1, shade = 0, w = 120, h = 80, open }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={0} y={-h} width={w} height={h} fill={d(P.woodLight, shade + 0.1)} />
    <rect x={w * 0.72} y={-h} width={w * 0.28} height={h} fill={P.void} opacity={0.2} />
    <rect x={w * 0.42} y={-h} width={w * 0.16} height={h * 0.4} fill={d(P.beige, shade + 0.2)} opacity={0.7} />
    {open ? <path d={`M 0 ${-h} L -18 ${-h - 22} L ${w * 0.4} ${-h - 10} Z M ${w} ${-h} L ${w + 14} ${-h - 24} L ${w * 0.6} ${-h - 8} Z`} fill={d(P.woodLight, shade + 0.25)} /> : null}
    <path d={`M 0 ${-h + 1} L ${w} ${-h + 1}`} stroke={P.void} strokeWidth={SW.fine} opacity={0.3} />
  </g>
);

/** hanging bare bulb with cord (anchor = ceiling point) */
export const HangingBulb: React.FC<G & { len?: number; on?: boolean; color?: string }> = ({ x, y, s = 1, len = 180, on = true, color = P.goldGlow }) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f / 45) * 1.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sw})`}>
      <path d={`M 0 0 L 0 ${len}`} stroke={P.void} strokeWidth={2.5} />
      <rect x={-7} y={len} width={14} height={16} rx={2} fill={P.steelDark} />
      <ellipse cx={0} cy={len + 32} rx={15} ry={19} fill={on ? color : P.mist} />
      {on ? <ellipse cx={0} cy={len + 32} rx={8} ry={10} fill={P.ivory} /> : null}
    </g>
  );
};

/** a framed abstract print (no text). anchor top-left */
export const FramedArt: React.FC<G & { w?: number; h?: number; seed?: string }> = ({ x, y, s = 1, shade = 0, w = 160, h = 200, seed = "art" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={0} y={0} width={w} height={h} fill={d(P.woodDark, shade)} />
    <rect x={10} y={10} width={w - 20} height={h - 20} fill={d(P.ivoryDim, shade + 0.15)} />
    <circle cx={w * (0.35 + random(seed) * 0.3)} cy={h * 0.42} r={w * 0.22} fill={d(P.gold, shade + 0.2)} opacity={0.8} />
    <rect x={20} y={h * 0.62} width={w - 40} height={h * 0.16} fill={d(P.steelDark, shade + 0.1)} />
    <rect x={0} y={0} width={w} height={h} fill="none" stroke={P.ivory} strokeOpacity={0.1} strokeWidth={2} />
  </g>
);

/** wall clock without numerals (anchor centre) */
export const WallClock: React.FC<G & { r?: number }> = ({ x, y, s = 1, shade = 0, r = 34 }) => {
  const f = useCurrentFrame();
  const sec = (f / 30) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r + 5} fill={d(P.charcoalLift, shade)} />
      <circle r={r} fill={d(P.ivoryDim, shade + 0.1)} />
      {new Array(12).fill(0).map((_, i) => (
        <rect key={i} x={-1.2} y={-r + 3} width={2.4} height={i % 3 ? 4 : 8} fill={P.charcoal} transform={`rotate(${i * 30})`} />
      ))}
      <rect x={-2} y={-r * 0.55} width={4} height={r * 0.6} fill={P.charcoal} transform="rotate(300)" />
      <rect x={-1.5} y={-r * 0.8} width={3} height={r * 0.85} fill={P.charcoal} transform="rotate(62)" />
      <rect x={-0.6} y={-r * 0.85} width={1.2} height={r * 0.95} fill={P.bronze} transform={`rotate(${sec})`} />
      <circle r={2.5} fill={P.charcoal} />
    </g>
  );
};

/** desk lamp (gooseneck), anchor base; glow when on */
export const DeskLamp: React.FC<G & { on?: boolean; flip?: boolean }> = ({ x, y, s = 1, shade = 0, on = true, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {on ? <ellipse cx={100} cy={0} rx={130} ry={24} fill={P.goldGlow} opacity={0.22} /> : null}
    <ellipse cx={0} cy={-4} rx={34} ry={8} fill={d(P.charcoalLift, shade)} />
    <path d="M 0 -8 L 10 -120 L 78 -150" stroke={d(P.charcoalLift, shade)} strokeWidth={7} fill="none" strokeLinejoin="round" />
    <circle cx={10} cy={-120} r={7} fill={d(P.steelDark, shade)} />
    <path d="M 64 -170 L 120 -140 L 104 -110 L 56 -142 Z" fill={d(P.charcoalLift, shade)} />
    {on ? <path d="M 104 -110 L 120 -140 L 114 -122 Z" fill={P.goldGlow} /> : null}
    {on ? <path d="M 104 -112 L 122 -138 L 220 0 L 40 0 Z" fill={P.goldGlow} opacity={0.08} /> : null}
  </g>
);

export { alpha };
