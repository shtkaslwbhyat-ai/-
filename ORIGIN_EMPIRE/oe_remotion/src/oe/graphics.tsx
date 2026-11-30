/* Pure motion-graphics scenes (no 3D stills). Flat editorial style in brand colours. */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AR, C, SANS, SERIF } from "./brand";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IO = Easing.bezier(0.65, 0, 0.35, 1);
const p = (f: number, a: number, b: number, e = OUT) => interpolate(f, [a, b], [0, 1], { ...cl, easing: e });

/* background: navy + slowly drifting blueprint grid */
export const GridBG: React.FC<{ drift?: number }> = ({ drift = 1 }) => {
  const f = useCurrentFrame();
  const o = (f * 0.4 * drift) % 80;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 65% at 50% 45%, #1b2940 0%, ${C.navy} 60%, #0a111c 100%)` }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.steel}22 1px, transparent 1px), linear-gradient(90deg, ${C.steel}22 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
          backgroundPosition: `${o}px ${o * 0.5}px`,
          maskImage: "radial-gradient(ellipse at center, #000 30%, transparent 80%)",
        }}
      />
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ text: string; delay: number; y?: number; size?: number; color?: string }> = ({
  text,
  delay,
  y = 820,
  size = 52,
  color = C.ivory,
}) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        width: "100%",
        textAlign: "center",
        direction: "rtl",
        fontFamily: AR,
        fontWeight: 600,
        fontSize: size,
        color,
        opacity: p(f, delay, delay + 16),
        translate: `0px ${interpolate(p(f, delay, delay + 16), [0, 1], [24, 0])}px`,
        filter: `blur(${interpolate(p(f, delay, delay + 16), [0, 1], [8, 0])}px)`,
      }}
    >
      {text}
    </div>
  );
};

/* simple silhouette figure: head + rounded body (no face) */
const Figure: React.FC<{ x: number; y: number; s?: number; color: string; o?: number }> = ({ x, y, s = 1, color, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle cx={0} cy={-58} r={18} fill={color} />
    <rect x={-24} y={-34} width={48} height={70} rx={22} fill={color} />
  </g>
);

/* 1 — year counter on a sliding timeline ruler */
export const YearRuler: React.FC<{ from: number; to: number; caption: string }> = ({ from, to, caption }) => {
  const f = useCurrentFrame();
  const t = p(f, 6, 90, IO);
  const year = Math.round(from + (to - from) * t);
  return (
    <AbsoluteFill>
      <GridBG />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {new Array(60).fill(0).map((_, i) => {
          const x = i * 60 - t * 600 + 360;
          const big = i % 5 === 0;
          return <line key={i} x1={x} x2={x} y1={640} y2={big ? 590 : 615} stroke={big ? C.gold : C.steel} strokeWidth={big ? 3 : 2} opacity={0.8} />;
        })}
        <line x1={0} x2={1920} y1={640} y2={640} stroke={C.steel} strokeWidth={2} />
        <polygon points="960,655 948,676 972,676" fill={C.gold} />
      </svg>
      <div
        style={{
          position: "absolute",
          top: 300,
          width: "100%",
          textAlign: "center",
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: 230,
          color: C.gold,
          opacity: p(f, 0, 14),
          scale: String(interpolate(f, [0, 180], [1, 1.05])),
        }}
      >
        {year}
      </div>
      <Caption text={caption} delay={70} y={730} />
    </AbsoluteFill>
  );
};

/* 2 — the company: building drawn in lines, one gold figure inside, pressure closing in */
export const CompanyBattle: React.FC = () => {
  const f = useCurrentFrame();
  const draw = 1 - p(f, 0, 50, IO);
  const press = p(f, 50, 150, IO);
  return (
    <AbsoluteFill>
      <GridBG />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path
          d="M560 760 V360 L960 200 L1360 360 V760 Z M560 760 H1360"
          fill="none"
          stroke={C.ivory}
          strokeWidth={4}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={draw}
          opacity={0.8}
        />
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3, 4].map((c) => (
            <rect key={`${r}${c}`} x={630 + c * 140} y={400 + r * 100} width={80} height={50} fill={C.steel} opacity={0.25 * p(f, 30 + (r * 5 + c) * 2, 50 + (r * 5 + c) * 2)} />
          )),
        )}
        <Figure x={960} y={720} s={1.1} color={C.gold} o={p(f, 40, 56)} />
        {[-1, 1].map((side) =>
          [0, 1, 2].map((k) => (
            <Figure
              key={`${side}${k}`}
              x={960 + side * interpolate(press, [0, 1], [420 - k * 40, 120 + k * 70])}
              y={720}
              s={0.9}
              color={C.steel}
              o={p(f, 52 + k * 6, 66 + k * 6)}
            />
          )),
        )}
      </svg>
      <Caption text="معركةٌ داخل الشركة التي شارك في تأسيسها" delay={60} y={830} size={48} />
    </AbsoluteFill>
  );
};

/* 3 — board table from above, seats turn against the gold seat */
export const BoardVote: React.FC = () => {
  const f = useCurrentFrame();
  const seats = [
    [760, 380], [960, 380], [1160, 380], [760, 700], [960, 700], [1160, 700], [600, 540],
  ];
  return (
    <AbsoluteFill>
      <GridBG />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <rect x={680} y={440} width={560} height={200} rx={100} fill="none" stroke={C.ivory} strokeWidth={4} opacity={0.7 * p(f, 0, 14)} />
        {seats.map(([x, y], i) => {
          const on = p(f, 18 + i * 7, 26 + i * 7);
          return (
            <g key={i} opacity={p(f, 4 + i * 2, 14 + i * 2)}>
              <circle cx={x} cy={y} r={38} fill={C.navy} stroke={C.steel} strokeWidth={4} />
              <circle cx={x} cy={y} r={30 * on} fill={C.steel} />
            </g>
          );
        })}
        <circle cx={1320} cy={540} r={40} fill={C.gold} opacity={p(f, 8, 20)} />
        <circle cx={1320} cy={540} r={40 + 30 * ((f % 40) / 40)} fill="none" stroke={C.gold} strokeWidth={3} opacity={(1 - (f % 40) / 40) * 0.6} />
      </svg>
      <Caption text="مجلس الإدارة لم يقف إلى جانبه" delay={10} y={830} />
    </AbsoluteFill>
  );
};

/* 4 — powers struck off a card one by one */
export const PowersRevoked: React.FC<{ transparent?: boolean }> = ({ transparent }) => {
  const f = useCurrentFrame();
  // Verified: in May 1985 he was removed from running the Macintosh division and left with no operating role.
  const items = ["قيادة قسم ماكنتوش", "أي دورٍ تنفيذي"];
  return (
    <AbsoluteFill>
      {transparent ? null : <GridBG />}
      <div
        style={{
          position: "absolute",
          left: 660,
          top: 200,
          width: 600,
          padding: "44px 56px",
          background: `${C.charcoal}ee`,
          border: `2px solid ${C.steel}66`,
          borderTop: `6px solid ${C.gold}`,
          direction: "rtl",
          scale: String(interpolate(p(f, 0, 14), [0, 1], [0.95, 1])),
          opacity: p(f, 0, 10),
        }}
      >
        <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 46, color: C.gold, marginBottom: 26 }}>الصلاحيات</div>
        {items.map((t, i) => {
          const s = p(f, 12 + i * 10, 22 + i * 10);
          return (
            <div key={t} style={{ position: "relative", display: "table", fontFamily: AR, fontWeight: 500, fontSize: 40, color: C.ivory, opacity: 1 - 0.55 * s, margin: "18px 0" }}>
              {t}
              <div style={{ position: "absolute", right: 0, top: "52%", height: 4, width: `${s * 100}%`, background: C.gold }} />
            </div>
          );
        })}
      </div>
      <Caption text="سُحبت منه صلاحياته" delay={6} y={840} />
    </AbsoluteFill>
  );
};

/* 5 — months flip, then a figure leaves through a lit door that closes */
export const Departure: React.FC = () => {
  const f = useCurrentFrame();
  const months = ["مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر"];
  const mi = Math.min(months.length - 1, Math.floor(interpolate(f, [0, 60], [0, months.length - 0.01], cl)));
  const walk = p(f, 66, 110, IO);
  const close = p(f, 104, 122, IO);
  const doorW = 220 * (1 - close);
  return (
    <AbsoluteFill>
      <GridBG drift={0.3} />
      <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", opacity: 1 - p(f, 60, 72) }}>
        <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 96, color: C.ivory, direction: "rtl" }}>{months[mi]}</div>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 64, color: C.gold }}>1985</div>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="dl" cx="50%" cy="80%" r="70%">
            <stop offset="0%" stopColor={C.ivory} stopOpacity={0.55} />
            <stop offset="100%" stopColor={C.ivory} stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse cx={960} cy={900} rx={500 * (1 - close)} ry={80} fill="url(#dl)" opacity={p(f, 50, 70)} />
        <rect x={960 - doorW / 2} y={420} width={doorW} height={480} fill={C.ivory} opacity={0.9 * p(f, 50, 66)} />
        <rect x={850} y={410} width={220} height={500} fill="none" stroke={C.steel} strokeWidth={6} opacity={p(f, 50, 66)} />
        <Figure x={960} y={interpolate(walk, [0, 1], [990, 860])} s={interpolate(walk, [0, 1], [2.3, 1.1])} color="#05080d" o={p(f, 56, 66) * (1 - close)} />
      </svg>
      <Caption text="وبعد أشهرٍ قليلة… غادر" delay={70} y={140} size={60} />
    </AbsoluteFill>
  );
};

/* 7 — a line drawn across 12 years: 1985 → 1997 */
export const TwelveYears: React.FC = () => {
  const f = useCurrentFrame();
  const t = p(f, 6, 100, IO);
  const x0 = 260;
  const x1 = 1660;
  return (
    <AbsoluteFill>
      <GridBG />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <line x1={x0} x2={x0 + (x1 - x0) * t} y1={540} y2={540} stroke={C.gold} strokeWidth={4} />
        {new Array(13).fill(0).map((_, i) => {
          const x = x0 + ((x1 - x0) * i) / 12;
          const on = t >= i / 12 ? 1 : 0;
          const big = i === 0 || i === 12;
          return <circle key={i} cx={x} cy={540} r={big ? 14 : 7} fill={big ? C.gold : C.ivory} opacity={on * (big ? 1 : 0.7)} />;
        })}
      </svg>
      {[
        ["1985", x0, "الخروج", 0],
        ["1997", x1, "العودة", 1],
      ].map(([y, x, l, k]) => (
        <div
          key={y as string}
          style={{
            position: "absolute",
            left: (x as number) - 150,
            width: 300,
            top: 380,
            textAlign: "center",
            opacity: k ? p(f, 96, 110) : p(f, 0, 12),
          }}
        >
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 84, color: C.ivory }}>{y}</div>
          <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 40, color: C.gold, marginTop: 120 }}>{l}</div>
        </div>
      ))}
      <div style={{ position: "absolute", top: 620, width: "100%", textAlign: "center", fontFamily: AR, fontWeight: 700, fontSize: 64, color: C.ivory, direction: "rtl", opacity: p(f, 30, 46) }}>
        {Math.round(12 * t)} سنة
      </div>
    </AbsoluteFill>
  );
};

/* 9a — the question: from "pushed out" to "most valuable" */
export const TheQuestion: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <GridBG />
      <div
        style={{
          position: "absolute",
          width: "100%",
          top: 60,
          textAlign: "center",
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: 760,
          lineHeight: 1,
          color: "transparent",
          WebkitTextStroke: `3px ${C.gold}`,
          opacity: 0.18 * p(f, 0, 20),
          scale: String(interpolate(f, [0, 150], [1.08, 1])),
        }}
      >
        ?
      </div>
      <div style={{ position: "absolute", top: 380, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 70, direction: "rtl" }}>
        <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 64, color: C.steel, opacity: p(f, 8, 24) }}>أُخرج منه</div>
        <svg width={220} height={40} style={{ opacity: p(f, 24, 40), scale: "-1 1" }}>
          <line x1={0} x2={200 * p(f, 24, 50)} y1={20} y2={20} stroke={C.gold} strokeWidth={4} />
          <polygon points="200,20 182,8 182,32" fill={C.gold} opacity={p(f, 46, 52)} />
        </svg>
        <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 64, color: C.gold, opacity: p(f, 46, 62) }}>الأعلى قيمةً في العالم</div>
      </div>
      <Caption text="فكيف يعود رجلٌ إلى المكان الذي أُخرج منه؟" delay={70} y={660} size={54} />
    </AbsoluteFill>
  );
};

/* 9b — a rising line climbing to #1 (illustrative) */
export const RiseToTop: React.FC = () => {
  const f = useCurrentFrame();
  const d = 1 - p(f, 0, 90, IO);
  const pts = "300,820 460,800 600,830 760,720 920,690 1080,560 1240,500 1400,360 1560,250";
  return (
    <AbsoluteFill>
      <GridBG />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <polyline points={pts} fill="none" stroke={C.gold} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={d} />
        <circle cx={1560} cy={250} r={16} fill={C.gold} opacity={p(f, 86, 96)} />
        <circle cx={1560} cy={250} r={16 + 40 * p(f, 90, 130)} fill="none" stroke={C.gold} strokeWidth={3} opacity={1 - p(f, 90, 130)} />
      </svg>
      <div style={{ position: "absolute", left: 1500, top: 140, fontFamily: SANS, fontWeight: 600, fontSize: 64, color: C.gold, opacity: p(f, 90, 104) }}>#1</div>
      <Caption text="الشركة الأعلى قيمةً في العالم" delay={40} y={880} />
      <div style={{ position: "absolute", left: 120, bottom: 60, fontFamily: AR, fontSize: 22, color: C.steel, direction: "rtl" }}>رسم توضيحي</div>
    </AbsoluteFill>
  );
};

/* 10 — "not the story of a genius who never errs" with a strike-through */
export const NotGenius: React.FC = () => {
  const f = useCurrentFrame();
  const s = p(f, 40, 58);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <GridBG />
      <div style={{ zIndex: 1, textAlign: "center", direction: "rtl" }}>
        <div style={{ fontFamily: AR, fontWeight: 500, fontSize: 52, color: C.steel, opacity: p(f, 0, 14) }}>هذه ليست قصة</div>
        <div style={{ position: "relative", display: "inline-block", marginTop: 20 }}>
          <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 120, color: C.ivory, opacity: p(f, 8, 24) * (1 - 0.5 * s) }}>عبقريٍّ لا يُخطئ</div>
          <div style={{ position: "absolute", right: -20, top: "55%", height: 8, width: `calc(${s * 100}% + 40px)`, background: C.gold, rotate: "-2deg" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 11 — three drawn icons: decisions, mistakes, return */
export const ThreeIcons: React.FC = () => {
  const f = useCurrentFrame();
  const every = 70;
  const icons = [
    { w: "قراراتٌ جريئة", d: "M100 180 V110 M100 110 L40 40 M100 110 L160 40 M28 58 L40 40 L60 44 M172 58 L160 40 L140 44" },
    { w: "أخطاءٌ مكلفة", d: "M30 40 H170 V170 H30 Z M100 40 L85 80 L115 105 L90 140 L105 170" },
    { w: "عودة", d: "M150 70 A60 60 0 1 0 160 120 M150 70 L150 30 M150 70 L110 70" },
  ];
  return (
    <AbsoluteFill>
      <GridBG />
      <div style={{ position: "absolute", top: 300, width: "100%", display: "flex", justifyContent: "center", gap: 160, direction: "rtl" }}>
        {icons.map((ic, i) => {
          const st = 6 + i * every;
          const a = p(f, st, st + 30, IO);
          const active = f >= st && (i === 2 || f < st + every);
          return (
            <div key={ic.w} style={{ textAlign: "center", opacity: p(f, st, st + 10) * (active ? 1 : 0.4) }}>
              <svg width={200} height={200} viewBox="0 0 200 200">
                <path d={ic.d} fill="none" stroke={C.gold} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a} />
              </svg>
              <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 60, color: C.ivory, marginTop: 30 }}>{ic.w}</div>
            </div>
          );
        })}
      </div>
      <Caption text="وعودةٌ غيّرت صناعةً كاملة" delay={2 * every + 30} y={800} color={C.gold} />
    </AbsoluteFill>
  );
};
