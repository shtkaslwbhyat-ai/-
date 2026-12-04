/* EP001 hook — sample in the painted (anime-inspired) style (places + characters). */
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { AR, C, SERIF, sec } from "./brand";
import { ChapterCard, Enter, Finish, LowerThird, TitleCard, TitleSeq } from "./components";
import { NotGenius, PowersRevoked } from "./graphics";
import {
  BoardMember,
  Boardroom,
  BOARDROOM_SEATS,
  BOARDROOM_SPOTS,
  CityNight,
  Corridor,
  corridorSpot,
  Engineer,
  Executive,
  Founder,
  Garage,
  Office1997,
  P,
  Stage,
  STAGE_SPOT,
  Worker,
} from "./library_painted";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IO = Easing.bezier(0.45, 0, 0.55, 1);

/* camera move across the shot's duration */
const useCam = (from: { x: number; y: number; zoom: number }, to: { x: number; y: number; zoom: number }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = interpolate(f, [0, durationInFrames], [0, 1], { ...cl, easing: IO });
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, zoom: from.zoom + (to.zoom - from.zoom) * t };
};

/* small label: dramatised illustration */
const Label: React.FC = () => (
  <div style={{ position: "absolute", top: 40, right: 56, fontFamily: AR, fontWeight: 500, fontSize: 22, color: C.ivory, opacity: 0.6, direction: "rtl" }}>
    رسم تمثيلي
  </div>
);

/* caption over a scene (bottom band) */
const SceneCaption: React.FC<{ text: string; delay?: number; gold?: boolean; size?: number }> = ({ text, delay = 8, gold, size = 56 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [delay, delay + 18], [0, 1], { ...cl, easing: OUT });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 62%, ${C.navy}e6 100%)` }} />
      <div
        style={{
          position: "absolute",
          bottom: 92,
          width: "100%",
          textAlign: "center",
          direction: "rtl",
          fontFamily: AR,
          fontWeight: 700,
          fontSize: size,
          color: gold ? C.gold : C.ivory,
          opacity: p,
          translate: `0px ${interpolate(p, [0, 1], [22, 0])}px`,
          filter: `blur(${interpolate(p, [0, 1], [8, 0])}px)`,
          textShadow: "0 4px 30px #000c",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/* big year stamp in a corner */
const YearStamp: React.FC<{ year: string; sub?: string }> = ({ year, sub }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [6, 26], [0, 1], { ...cl, easing: OUT });
  return (
    <div style={{ position: "absolute", left: 120, top: 110, opacity: p, translate: `${interpolate(p, [0, 1], [-30, 0])}px 0px` }}>
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 150, color: C.gold, lineHeight: 1, textShadow: "0 6px 40px #000a" }}>{year}</div>
      <div style={{ height: 3, width: 220 * p, background: C.gold, marginTop: 14 }} />
      {sub ? <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 40, color: C.ivory, marginTop: 14, direction: "rtl", textAlign: "left" }}>{sub}</div> : null}
    </div>
  );
};

/* ---------------- shots ---------------- */
const Seated: React.FC<{ founderPose?: "sit" | "think"; memberPose?: "sit" | "present" | "think"; exec?: boolean }> = ({ founderPose = "sit", memberPose = "sit", exec }) => (
  <>
    {BOARDROOM_SEATS.map((s, i) =>
      i === 2 ? (
        <Founder key={i} era="boardroom85" pose={founderPose} chair={false} x={s.x} y={s.y} scale={s.scale} facing={s.facing} />
      ) : (
        <BoardMember key={i} variant={i + 3} pose={memberPose === "present" && i % 2 === 0 ? "sit" : memberPose} phase={i * 9} chair={false} x={s.x} y={s.y} scale={s.scale} facing={s.facing} shade={0.15} />
      ),
    )}
    {exec ? (
      <Executive x={BOARDROOM_SPOTS.window.x} y={BOARDROOM_SPOTS.window.y} scale={BOARDROOM_SPOTS.window.scale} facing="left" pose="present" shade={0.25} />
    ) : null}
  </>
);

const S1: React.FC = () => {
  const cam = useCam({ x: 0, y: 0, zoom: 1.0 }, { x: 0, y: -20, zoom: 1.14 });
  return (
    <AbsoluteFill>
      <Boardroom light="night" camera={cam}>
        <Seated exec />
      </Boardroom>
      <YearStamp year="1985" />
      <SceneCaption text="رجلٌ في الثلاثين… يخسر معركةً داخل شركته" delay={40} />
      <Label />
    </AbsoluteFill>
  );
};

const S2: React.FC = () => {
  const cam = useCam({ x: 220, y: 60, zoom: 1.5 }, { x: 260, y: 90, zoom: 1.7 });
  return (
    <AbsoluteFill>
      <Boardroom light="night" camera={cam}>
        <Seated founderPose="think" exec />
      </Boardroom>
      <SceneCaption text="الشركة التي شارك في تأسيسها" delay={20} />
      <Label />
    </AbsoluteFill>
  );
};

const S3: React.FC = () => {
  const cam = useCam({ x: -200, y: 40, zoom: 1.35 }, { x: -160, y: 30, zoom: 1.2 });
  return (
    <AbsoluteFill>
      <Boardroom light="night" camera={cam}>
        <Seated memberPose="present" exec />
      </Boardroom>
      <SceneCaption text="مجلس الإدارة لم يقف إلى جانبه" delay={6} />
      <Label />
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const cam = useCam({ x: 0, y: 0, zoom: 1.2 }, { x: 0, y: 0, zoom: 1.28 });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(10px) brightness(0.55)" }}>
        <Boardroom light="night" camera={cam}>
          <Seated />
        </Boardroom>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "transparent" }}>
        <PowersOverlay />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
/* reuse the powers card without its grid background */
const PowersOverlay: React.FC = () => (
  <AbsoluteFill style={{ mixBlendMode: "normal" }}>
    <div style={{ position: "absolute", inset: 0, opacity: 0.999 }}>
      <PowersRevoked transparent />
    </div>
  </AbsoluteFill>
);

const S5: React.FC = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 125], [0.12, 0.78], cl);
  const sp = corridorSpot(t);
  const door = interpolate(f, [0, 30, 95, 125], [0.25, 0.75, 0.75, 0.1], cl);
  const cam = useCam({ x: 0, y: 0, zoom: 1.0 }, { x: 0, y: -10, zoom: 1.08 });
  const month = f < 40 ? "مايو 1985" : f < 75 ? "يوليو 1985" : "سبتمبر 1985";
  return (
    <AbsoluteFill>
      <Corridor light="night" camera={cam} doorOpen={door}>
        <Founder era="boardroom85" view="back" pose="walk" x={sp.x} y={sp.y} scale={sp.scale} rim={P.goldGlow} shade={0.35} opacity={interpolate(t, [0.66, 0.78], [1, 0], cl)} />
      </Corridor>
      <div style={{ position: "absolute", left: 120, top: 110, fontFamily: AR, fontWeight: 700, fontSize: 64, color: C.gold, direction: "rtl" }}>{month}</div>
      <SceneCaption text="وبعد أشهرٍ قليلة… غادر" delay={60} />
      <Label />
    </AbsoluteFill>
  );
};

const S7: React.FC = () => {
  const cam = useCam({ x: 120, y: 30, zoom: 1.3 }, { x: 0, y: 0, zoom: 1.05 });
  return (
    <AbsoluteFill>
      <CityNight light="dusk" camera={cam}>
        <Founder x={1060} y={980} scale={1.05} pose="think" facing="left" />
      </CityNight>
      <Label />
    </AbsoluteFill>
  );
};

const S8: React.FC = () => {
  const f = useCurrentFrame();
  const cam = useCam({ x: 0, y: 0, zoom: 1.05 }, { x: 160, y: -60, zoom: 1.35 });
  const p = interpolate(f, [8, 28], [0, 1], { ...cl, easing: OUT });
  return (
    <AbsoluteFill>
      <Office1997 light="day" camera={cam}>
        <Worker x={760} y={985} scale={1.0} variant={2} pose="think" />
        <Worker x={1120} y={985} scale={1.0} variant={4} facing="left" pose="present" shade={0.1} />
      </Office1997>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 45%, ${C.navy}f0 100%)` }} />
      <div style={{ position: "absolute", bottom: 90, width: "100%", textAlign: "center", direction: "rtl", opacity: p }}>
        <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 104, color: C.gold, textShadow: "0 6px 40px #000c" }}>أكثر من مليار دولار</div>
        <div style={{ fontFamily: AR, fontWeight: 500, fontSize: 40, color: C.ivory, marginTop: 6 }}>خسائر آبل في السنة المالية 1997</div>
      </div>
      <Label />
    </AbsoluteFill>
  );
};

const S9: React.FC = () => {
  const cam = useCam({ x: 0, y: -30, zoom: 1.25 }, { x: 0, y: -40, zoom: 1.45 });
  return (
    <AbsoluteFill>
      <Boardroom light="night" camera={cam} chairs={[true, true, true, true, true, true]}>
        <Founder era="keynote97" x={BOARDROOM_SPOTS.window.x} y={BOARDROOM_SPOTS.window.y} scale={BOARDROOM_SPOTS.window.scale} pose="stand" view="back" />
      </Boardroom>
      <SceneCaption text="فكيف يعود رجلٌ إلى المكان الذي أُخرج منه؟" delay={14} />
      <Label />
    </AbsoluteFill>
  );
};

const S10: React.FC = () => {
  const cam = useCam({ x: 0, y: 60, zoom: 1.0 }, { x: -60, y: -40, zoom: 1.18 });
  return (
    <AbsoluteFill>
      <CityNight light="night" camera={cam}>
        <Founder x={1080} y={985} scale={0.9} pose="stand" view="back" />
      </CityNight>
      <SceneCaption text="…ليجعله الشركة الأعلى قيمةً في العالم" delay={10} gold />
      <Label />
    </AbsoluteFill>
  );
};

/* three quick beats: decisions / mistakes / return */
const Beat: React.FC<{ word: string; children: React.ReactNode }> = ({ word, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [4, 20], [0, 1], { ...cl, easing: OUT });
  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill style={{ background: `${C.navy}66` }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 150, color: C.ivory, opacity: p, scale: String(interpolate(p, [0, 1], [1.12, 1])), textShadow: "0 8px 50px #000" }}>{word}</div>
        <div style={{ height: 4, width: 240 * p, background: C.gold, marginTop: 6 }} />
      </AbsoluteFill>
      <Label />
    </AbsoluteFill>
  );
};
const B1: React.FC = () => {
  const cam = useCam({ x: 0, y: 0, zoom: 1.1 }, { x: 60, y: 0, zoom: 1.25 });
  return (
    <Beat word="قراراتٌ جريئة">
      <Garage light="dusk" camera={cam}>
        <Founder era="garage70s" x={760} y={980} scale={1.0} pose="present" />
        <Engineer x={1060} y={970} scale={0.98} pose="think" facing="left" />
      </Garage>
    </Beat>
  );
};
const B2: React.FC = () => {
  const cam = useCam({ x: 100, y: -40, zoom: 1.3 }, { x: 140, y: -60, zoom: 1.45 });
  return (
    <Beat word="أخطاءٌ مكلفة">
      <Office1997 light="dusk" camera={cam}>
        <Worker x={900} y={990} scale={1.0} variant={1} pose="think" />
      </Office1997>
    </Beat>
  );
};
const B3: React.FC = () => {
  const cam = useCam({ x: 0, y: 0, zoom: 1.0 }, { x: 0, y: -20, zoom: 1.12 });
  return (
    <Beat word="وعودة">
      <Stage light="night" camera={cam}>
        <Founder x={STAGE_SPOT.x} y={STAGE_SPOT.y} scale={STAGE_SPOT.scale} pose="present" />
      </Stage>
    </Beat>
  );
};

const S13: React.FC = () => {
  const f = useCurrentFrame();
  const cam = useCam({ x: 0, y: 0, zoom: 1.0 }, { x: 0, y: -30, zoom: 1.2 });
  const p = interpolate(f, [10, 30], [0, 1], { ...cl, easing: OUT });
  return (
    <AbsoluteFill>
      <Stage light="night" camera={cam} screen={<g />} spot={interpolate(f, [0, 20], [0.3, 1], cl)}>
        <Founder x={STAGE_SPOT.x} y={STAGE_SPOT.y} scale={STAGE_SPOT.scale} pose="stand" />
      </Stage>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.navy}cc 0%, transparent 35%)` }} />
      <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center", opacity: p, direction: "rtl" }}>
        <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 96, color: C.ivory }}>هذه قصة ستيف جوبز</div>
        <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 64, color: C.gold, opacity: interpolate(f, [60, 76], [0, 1], cl) }}>…وآبل</div>
      </div>
      <Label />
    </AbsoluteFill>
  );
};

/* ---------------- timeline ---------------- */
type Item = { a: number; b: number; enter: "fade" | "zoom" | "wipe" | "cut"; el: React.ReactNode; name: string };
const ITEMS: Item[] = [
  { a: 0, b: 6.53, enter: "cut", name: "Boardroom wide", el: <S1 /> },
  { a: 6.53, b: 12.47, enter: "fade", name: "Boardroom founder", el: <S2 /> },
  { a: 12.47, b: 15.76, enter: "zoom", name: "Board", el: <S3 /> },
  { a: 15.76, b: 18.09, enter: "fade", name: "Powers", el: <S4 /> },
  { a: 18.09, b: 22.24, enter: "fade", name: "Corridor exit", el: <S5 /> },
  { a: 22.24, b: 23.73, enter: "zoom", name: "Name", el: <TitleCard title="ستيف جوبز" sub="STEVE JOBS" /> },
  { a: 23.73, b: 28.82, enter: "wipe", name: "12 years later", el: <S7 /> },
  { a: 28.82, b: 33.61, enter: "zoom", name: "Loss 1997", el: <S8 /> },
  { a: 33.61, b: 38.37, enter: "fade", name: "Question", el: <S9 /> },
  { a: 38.37, b: 43.13, enter: "wipe", name: "Most valuable", el: <S10 /> },
  { a: 43.13, b: 46.48, enter: "zoom", name: "Not genius", el: <NotGenius /> },
  { a: 46.48, b: 49.15, enter: "fade", name: "Decisions", el: <B1 /> },
  { a: 49.15, b: 51.82, enter: "wipe", name: "Mistakes", el: <B2 /> },
  { a: 51.82, b: 54.49, enter: "wipe", name: "Return", el: <B3 /> },
  { a: 54.49, b: 58.63, enter: "fade", name: "Jobs & Apple", el: <S13 /> },
  { a: 58.63, b: 63.93, enter: "fade", name: "Title", el: <TitleSeq /> },
  { a: 63.93, b: 68, enter: "wipe", name: "Chapter 1", el: <ChapterCard kicker="الفصل الأول" title="طفلٌ بقصّتين" num="01" /> },
];
const XF = 14;

const Fades: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 30, 2010, 2040], [1, 0, 0, 1], cl) }} />;
};

export const EP001HookPainted: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.navy }}>
    {ITEMS.map((it, i) => (
      <Sequence key={i} name={it.name} from={sec(it.a)} durationInFrames={sec(it.b - it.a) + XF} layout="absolute-fill">
        <Enter type={it.enter} xf={XF}>
          {it.el}
        </Enter>
      </Sequence>
    ))}
    <Sequence name="Lower third 1997" from={sec(23.73)} durationInFrames={sec(5)} layout="absolute-fill">
      <LowerThird a="1997" b="العودة" />
    </Sequence>
    <Finish />
    <Fades />
    <Audio src={staticFile("hook_audio.m4a")} />
  </AbsoluteFill>
);
