import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import "./brand";
import { C, sec } from "./brand";
import {
  ChapterCard,
  Enter,
  Finish,
  LowerThird,
  Move,
  NumberCard,
  Shot,
  TitleCard,
  TitleSeq,
  WordStack,
} from "./components";

/* Timings (seconds) follow the narration alignment used for the main episode,
   so cuts land on the same sound effects baked into hook_audio.m4a. */
type Item =
  | { t: "S"; a: number; b: number; src: string; move: Move; enter: Enter }
  | { t: "T"; a: number; b: number; title: string; sub: string; enter: Enter }
  | { t: "N"; a: number; b: number; value: string; caption: string; enter: Enter }
  | { t: "TITLE"; a: number; b: number; enter: Enter }
  | { t: "CH"; a: number; b: number; kicker: string; title: string; num: string; enter: Enter };

const ITEMS: Item[] = [
  { t: "S", a: 0, b: 6.53, src: "boardroom", move: "in", enter: "fade" },
  { t: "S", a: 6.53, b: 12.47, src: "window", move: "left", enter: "fade" },
  { t: "S", a: 12.47, b: 15.76, src: "boardroom_head", move: "in", enter: "zoom" },
  { t: "S", a: 15.76, b: 18.09, src: "chair", move: "out", enter: "fade" },
  { t: "S", a: 18.09, b: 22.24, src: "exit_low", move: "in", enter: "fade" },
  { t: "T", a: 22.24, b: 23.73, title: "ستيف جوبز", sub: "STEVE JOBS", enter: "zoom" },
  { t: "S", a: 23.73, b: 28.82, src: "return", move: "in", enter: "wipe" },
  { t: "N", a: 28.82, b: 33.61, value: "أكثر من مليار دولار", caption: "خسائر آبل في السنة المالية 1997", enter: "zoom" },
  { t: "S", a: 33.61, b: 38.37, src: "skyline_high", move: "right", enter: "wipe" },
  { t: "S", a: 38.37, b: 43.13, src: "dawn", move: "up", enter: "fade" },
  { t: "S", a: 43.13, b: 46.48, src: "desk", move: "out", enter: "zoom" },
  { t: "S", a: 46.48, b: 50.49, src: "founders", move: "in", enter: "fade" },
  { t: "S", a: 50.49, b: 54.49, src: "stage_close", move: "in", enter: "fade" },
  { t: "T", a: 54.49, b: 58.63, title: "ستيف جوبز", sub: "وآبل", enter: "zoom" },
  { t: "TITLE", a: 58.63, b: 63.93, enter: "fade" },
  { t: "CH", a: 63.93, b: 68, kicker: "الفصل الأول", title: "طفلٌ بقصّتين", num: "01", enter: "wipe" },
];

const XF = 14; // transition overlap in frames

const Visual: React.FC<{ it: Item }> = ({ it }) => {
  const dur = sec(it.b - it.a) + XF;
  switch (it.t) {
    case "S":
      return <Shot src={it.src} move={it.move} dur={dur} />;
    case "T":
      return <TitleCard title={it.title} sub={it.sub} />;
    case "N":
      return <NumberCard value={it.value} caption={it.caption} />;
    case "TITLE":
      return <TitleSeq />;
    case "CH":
      return <ChapterCard kicker={it.kicker} title={it.title} num={it.num} />;
  }
};

const FadeFromBlack: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 30, 2010, 2040], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />;
};

export const EP001Hook: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.navy }}>
      {ITEMS.map((it, i) => (
        <Sequence key={i} name={`${i} ${it.t}`} from={sec(it.a)} durationInFrames={sec(it.b - it.a) + XF} layout="absolute-fill">
          <Enter type={i === 0 ? "cut" : it.enter} xf={XF}>
            <Visual it={it} />
          </Enter>
        </Sequence>
      ))}
      <Sequence name="Lower third 1997" from={sec(23.73)} durationInFrames={sec(5)} layout="absolute-fill">
        <LowerThird a="1997" b="العودة" />
      </Sequence>
      <Sequence name="Words" from={sec(50.49)} durationInFrames={sec(4)} layout="absolute-fill">
        <WordStack words={["قرارات", "أخطاء", "عودة"]} every={36} />
      </Sequence>
      <Finish />
      <FadeFromBlack />
      <Audio src={staticFile("hook_audio.m4a")} />
    </AbsoluteFill>
  );
};
