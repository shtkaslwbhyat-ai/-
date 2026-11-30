import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, sec } from "./brand";
import { ChapterCard, Enter, Finish, NumberCard, TitleCard, TitleSeq } from "./components";
import {
  BoardVote,
  CompanyBattle,
  Departure,
  NotGenius,
  PowersRevoked,
  RiseToTop,
  TheQuestion,
  ThreeIcons,
  TwelveYears,
  YearRuler,
} from "./graphics";

/* Motion-graphics-only version of the EP001 hook (no 3D stills).
   Timings match the narration alignment so cuts land on the baked-in SFX. */
type Item = { a: number; b: number; enter: Enter; el: React.ReactNode; name: string };

const ITEMS: Item[] = [
  { a: 0, b: 6.53, enter: "cut", name: "1985", el: <YearRuler from={1975} to={1985} caption="رجلٌ في الثلاثين من عمره" /> },
  { a: 6.53, b: 12.47, enter: "fade", name: "Company", el: <CompanyBattle /> },
  { a: 12.47, b: 15.76, enter: "zoom", name: "Board", el: <BoardVote /> },
  { a: 15.76, b: 18.09, enter: "wipe", name: "Powers", el: <PowersRevoked /> },
  { a: 18.09, b: 22.24, enter: "fade", name: "Departure", el: <Departure /> },
  { a: 22.24, b: 23.73, enter: "zoom", name: "Name", el: <TitleCard title="ستيف جوبز" sub="STEVE JOBS" /> },
  { a: 23.73, b: 28.82, enter: "wipe", name: "12 years", el: <TwelveYears /> },
  { a: 28.82, b: 33.61, enter: "zoom", name: "Loss", el: <NumberCard value="أكثر من مليار دولار" caption="خسائر آبل في السنة المالية 1997" /> },
  { a: 33.61, b: 38.37, enter: "fade", name: "Question", el: <TheQuestion /> },
  { a: 38.37, b: 43.13, enter: "wipe", name: "Rise", el: <RiseToTop /> },
  { a: 43.13, b: 46.48, enter: "zoom", name: "Not genius", el: <NotGenius /> },
  { a: 46.48, b: 54.49, enter: "fade", name: "Three", el: <ThreeIcons /> },
  { a: 54.49, b: 58.63, enter: "zoom", name: "Jobs & Apple", el: <TitleCard title="ستيف جوبز" sub="وآبل" /> },
  { a: 58.63, b: 63.93, enter: "fade", name: "Title", el: <TitleSeq /> },
  { a: 63.93, b: 68, enter: "wipe", name: "Chapter 1", el: <ChapterCard kicker="الفصل الأول" title="طفلٌ بقصّتين" num="01" /> },
];

const XF = 14;

const Fades: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 30, 2010, 2040], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />;
};

export const EP001HookMG: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.navy }}>
    {ITEMS.map((it, i) => (
      <Sequence key={i} name={it.name} from={sec(it.a)} durationInFrames={sec(it.b - it.a) + XF} layout="absolute-fill">
        <Enter type={it.enter} xf={XF}>
          {it.el}
        </Enter>
      </Sequence>
    ))}
    <Finish />
    <Fades />
    <Audio src={staticFile("hook_audio.m4a")} />
  </AbsoluteFill>
);
