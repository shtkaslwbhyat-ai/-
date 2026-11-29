import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AR, C, SANS, SERIF } from "./brand";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);

export type Move = "in" | "out" | "left" | "right" | "up";
export type Enter = "fade" | "zoom" | "wipe" | "cut";

/* ---------- transition wrapper: animates the incoming layer ---------- */
export const Enter: React.FC<{ type: Enter; xf: number; children: React.ReactNode }> = ({
  type,
  xf,
  children,
}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, xf], [0, 1], { ...clamp, easing: INOUT });
  if (type === "cut") return <AbsoluteFill>{children}</AbsoluteFill>;
  if (type === "zoom")
    return (
      <AbsoluteFill
        style={{
          opacity: p,
          scale: interpolate(p, [0, 1], [1.12, 1]),
          filter: `blur(${interpolate(p, [0, 1], [14, 0])}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
    );
  if (type === "wipe") {
    const x = interpolate(p, [0, 1], [100, 0]);
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${x}%)` }}>{children}</AbsoluteFill>
        {p > 0 && p < 1 ? (
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${x}%`,
              width: 3,
              background: C.gold,
              boxShadow: `0 0 40px 8px ${C.gold}88`,
            }}
          />
        ) : null}
      </AbsoluteFill>
    );
  }
  return <AbsoluteFill style={{ opacity: p }}>{children}</AbsoluteFill>;
};

/* ---------- 3D still with camera move + dust + label ---------- */
export const Shot: React.FC<{ src: string; move: Move; dur: number }> = ({ src, move, dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: Easing.bezier(0.33, 0, 0.67, 1) });
  const s = move === "in" ? 1.04 + 0.12 * t : move === "out" ? 1.16 - 0.12 * t : 1.12;
  const tx = move === "left" ? 3 - 6 * t : move === "right" ? -3 + 6 * t : 0;
  const ty = move === "up" ? 3 - 6 * t : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: C.charcoal, overflow: "hidden" }}>
      <Img
        src={staticFile(`stills/${src}.jpg`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          scale: String(s),
          translate: `${tx}% ${ty}%`,
          filter: "contrast(1.06) saturate(0.92)",
        }}
      />
      <Dust seed={src} />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${C.navy}00 55%, ${C.navy}aa 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 40,
          right: 56,
          fontFamily: AR,
          fontWeight: 500,
          fontSize: 22,
          color: C.ivory,
          opacity: 0.7,
          direction: "rtl",
        }}
      >
        مشهد تمثيلي
      </div>
    </AbsoluteFill>
  );
};

/* floating dust motes for depth */
const Dust: React.FC<{ seed: string }> = ({ seed }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(38).fill(0).map((_, i) => {
        const x0 = random(`${seed}x${i}`) * width;
        const y0 = random(`${seed}y${i}`) * height;
        const sp = 0.15 + random(`${seed}s${i}`) * 0.5;
        const r = 1 + random(`${seed}r${i}`) * 2.6;
        const x = x0 + Math.sin(f / 50 + i) * 18 + f * sp * 0.4;
        const y = (y0 - f * sp + height) % height;
        const tw = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(f / 18 + i * 1.7));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x % width,
              top: y,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: C.ivory,
              opacity: tw * 0.55,
              filter: `blur(${r > 2.6 ? 1.5 : 0.4}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- navy background with slow drifting light ---------- */
export const NavyBG: React.FC = () => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 90) * 12;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 70% 60% at ${x}% 40%, #1c2a42 0%, ${C.navy} 55%, #0a111c 100%)`,
      }}
    />
  );
};

/* ---------- word-by-word Arabic reveal ---------- */
const Words: React.FC<{ text: string; delay: number; size: number; color: string; weight?: number }> = ({
  text,
  delay,
  size,
  color,
  weight = 700,
}) => {
  const f = useCurrentFrame();
  const words = text.split(" ");
  return (
    <div
      style={{
        direction: "rtl",
        display: "flex",
        gap: size * 0.28,
        justifyContent: "center",
        fontFamily: AR,
        fontWeight: weight,
        fontSize: size,
        color,
        lineHeight: 1.3,
      }}
    >
      {words.map((w, i) => {
        const st = delay + i * 5;
        const p = interpolate(f, [st, st + 16], [0, 1], { ...clamp, easing: OUT });
        return (
          <span
            key={i}
            style={{
              opacity: p,
              translate: `0px ${interpolate(p, [0, 1], [28, 0])}px`,
              filter: `blur(${interpolate(p, [0, 1], [10, 0])}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

const GoldRule: React.FC<{ delay: number; w: number }> = ({ delay, w }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [delay, delay + 22], [0, 1], { ...clamp, easing: OUT });
  return <div style={{ width: w * p, height: 2, background: C.gold, margin: "26px auto" }} />;
};

/* ---------- name / title card ---------- */
export const TitleCard: React.FC<{ title: string; sub: string; latin?: boolean }> = ({ title, sub }) => {
  const f = useCurrentFrame();
  const isLatin = /^[A-Z\s]+$/.test(sub);
  const sp = interpolate(f, [10, 60], [0.7, 0.32], { ...clamp, easing: OUT });
  const so = interpolate(f, [12, 30], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <NavyBG />
      <div style={{ zIndex: 1, textAlign: "center", scale: String(interpolate(f, [0, 150], [1, 1.04])) }}>
        <Words text={title} delay={0} size={128} color={C.ivory} />
        <GoldRule delay={8} w={260} />
        <div
          style={{
            opacity: so,
            fontFamily: isLatin ? SANS : AR,
            fontWeight: 600,
            fontSize: isLatin ? 34 : 54,
            letterSpacing: isLatin ? `${sp}em` : 0,
            color: isLatin ? C.gold : C.gold,
            direction: isLatin ? "ltr" : "rtl",
          }}
        >
          {sub}
        </div>
      </div>
      <LightSweep start={18} />
    </AbsoluteFill>
  );
};

/* ---------- big number card with illustrative falling line ---------- */
export const NumberCard: React.FC<{ value: string; caption: string }> = ({ value, caption }) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [0, 70], [1, 0], { ...clamp, easing: INOUT });
  const pts = "0,120 180,110 340,150 520,140 700,230 860,260 1040,340 1220,420 1400,470";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <NavyBG />
      <svg width={1400} height={520} viewBox="0 0 1400 520" style={{ position: "absolute", top: 300, opacity: 0.35 }}>
        <polyline
          points={pts}
          fill="none"
          stroke={C.steel}
          strokeWidth={5}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={draw}
        />
      </svg>
      <div style={{ position: "absolute", left: 270, bottom: 150, fontFamily: AR, fontSize: 20, color: C.steel, direction: "rtl" }}>
        رسم توضيحي
      </div>
      <div style={{ zIndex: 1, textAlign: "center", scale: String(interpolate(f, [0, 20], [0.94, 1], { ...clamp, easing: OUT })) }}>
        <Words text={value} delay={4} size={118} color={C.gold} />
        <GoldRule delay={14} w={200} />
        <Words text={caption} delay={18} size={44} color={C.ivory} weight={500} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- gold light sweep across the frame ---------- */
const LightSweep: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [start, start + 40], [-40, 140], clamp);
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(105deg, transparent ${x - 12}%, ${C.gold}22 ${x}%, transparent ${x + 12}%)`,
        mixBlendMode: "screen",
      }}
    />
  );
};

/* ---------- lower third ---------- */
export const LowerThird: React.FC<{ a: string; b: string }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const bar = interpolate(f, [6, 20], [0, 1], { ...clamp, easing: OUT });
  const rev = interpolate(f, [12, 34], [100, 0], { ...clamp, easing: OUT });
  const out = interpolate(f, [120, 135], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", right: 140, bottom: 140, direction: "rtl", display: "flex", gap: 26, opacity: out }}>
      <div style={{ width: 5, height: 132, background: C.gold, scale: `1 ${bar}`, transformOrigin: "top" }} />
      <div style={{ clipPath: `inset(0 0 0 ${rev}%)` }}>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 76, color: C.ivory, lineHeight: 1 }}>{a}</div>
        <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 40, color: C.gold, marginTop: 14 }}>{b}</div>
      </div>
    </div>
  );
};

/* ---------- three staggered words over a shot ---------- */
export const WordStack: React.FC<{ words: string[]; every: number }> = ({ words, every }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", background: `${C.navy}55` }}>
      <div style={{ display: "flex", gap: 90, direction: "rtl" }}>
        {words.map((w, i) => {
          const st = 4 + i * every;
          const p = interpolate(f, [st, st + 14], [0, 1], { ...clamp, easing: OUT });
          const last = i === words.length - 1 || f < st + every;
          return (
            <div key={w} style={{ textAlign: "center", opacity: p * (last ? 1 : 0.45) }}>
              <div
                style={{
                  fontFamily: AR,
                  fontWeight: 700,
                  fontSize: 104,
                  color: C.ivory,
                  translate: `0px ${interpolate(p, [0, 1], [30, 0])}px`,
                  textShadow: "0 6px 40px #000a",
                }}
              >
                {w}
              </div>
              <div style={{ height: 3, width: 140 * p, background: C.gold, margin: "10px auto 0" }} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- channel title sequence ---------- */
export const TitleSeq: React.FC = () => {
  const f = useCurrentFrame();
  const letters = "ORIGIN EMPIRE".split("");
  const sp = interpolate(f, [0, 110], [0.55, 0.28], { ...clamp, easing: OUT });
  const out = interpolate(f, [128, 150], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: out }}>
      <NavyBG />
      <div style={{ zIndex: 1, textAlign: "center" }}>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 132, color: C.ivory, letterSpacing: `${sp}em`, marginRight: `-${sp}em` }}>
          {letters.map((l, i) => (
            <span key={i} style={{ opacity: interpolate(f, [4 + i * 2.5, 18 + i * 2.5], [0, 1], clamp) }}>
              {l}
            </span>
          ))}
        </div>
        <GoldRule delay={30} w={520} />
        <Words text="من فكرة صغيرة إلى إمبراطورية" delay={40} size={46} color={C.gold} weight={600} />
        <div style={{ height: 34 }} />
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 28,
            letterSpacing: "0.4em",
            color: C.steel,
            opacity: interpolate(f, [62, 80], [0, 1], clamp),
          }}
        >
          EPISODE 001
        </div>
      </div>
      <LightSweep start={50} />
    </AbsoluteFill>
  );
};

/* ---------- chapter card ---------- */
export const ChapterCard: React.FC<{ kicker: string; title: string; num: string }> = ({ kicker, title, num }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <NavyBG />
      <div
        style={{
          position: "absolute",
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: 640,
          color: C.ivory,
          opacity: interpolate(f, [0, 30], [0, 0.05], clamp),
          scale: String(interpolate(f, [0, 96], [1.1, 1])),
        }}
      >
        {num}
      </div>
      <div style={{ zIndex: 1, textAlign: "center" }}>
        <Words text={kicker} delay={2} size={44} color={C.gold} weight={600} />
        <GoldRule delay={8} w={120} />
        <Words text={title} delay={12} size={120} color={C.ivory} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- film grain + vignette on top of everything ---------- */
export const Finish: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 50;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, #000000aa 100%)" }} />
      <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.09, mixBlendMode: "overlay" }}>
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
