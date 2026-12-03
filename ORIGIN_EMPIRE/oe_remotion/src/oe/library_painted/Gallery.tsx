/* OE-Library-Painted gallery: every painted asset in its own time window (see GALLERY_INDEX for frame ranges). */
import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { SANS } from "../brand";
import { Light, mix, P, W } from "./style";
import { PoseName, WALK } from "./characters/rig";
import { Audience, BoardMember, Engineer, Executive, Founder, Worker } from "./characters/cast";
import { BrushDefs, Cumulus, PaintGrade, PaintedSky } from "./texture";
import { Boardroom, BOARDROOM_SEATS, BOARDROOM_SPOTS } from "./places/Boardroom";
import { Corridor, corridorSpot } from "./places/Corridor";
import { CityNight } from "./places/CityNight";
import { Office1997 } from "./places/Office1997";
import { Stage, STAGE_SPOT } from "./places/Stage";
import { Garage } from "./places/Garage";

const CH = 60; // frames per character window
const PL = 120; // frames per place window (3 lights × 40)
const LIGHTS: Light[] = ["night", "dusk", "day"];

const Label: React.FC<{ title: string; sub?: string }> = ({ title, sub }) => (
  <div style={{ position: "absolute", left: 48, bottom: 36, fontFamily: SANS, color: W.cream, textShadow: `0 2px 10px ${W.nightDeep}` }}>
    <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: 1 }}>{title}</div>
    {sub ? <div style={{ fontSize: 22, fontWeight: 500, color: P.goldLight, marginTop: 4 }}>{sub}</div> : null}
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: string }> = ({ x, y, t }) => (
  <div style={{ position: "absolute", left: x - 150, top: y, width: 300, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 22, color: W.woodDeep }}>{t}</div>
);

/* painted studio backdrop for characters: summer sky, a cumulus, a meadow line */
const Studio: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: W.skyLight }}>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <BrushDefs />
      <PaintedSky light="day" y1={880} sun={{ x: 1700, y: 120 }} />
      <Cumulus x={420} y={560} w={760} h={380} seed="studio1" light="day" />
      <Cumulus x={1500} y={600} w={520} h={250} seed="studio2" light="day" />
      <path d="M -10 860 C 300 830 700 850 1000 838 C 1300 826 1600 846 1930 832 L 1930 1090 L -10 1090 Z" fill={W.leafLight} />
      <path d="M -10 880 C 400 868 900 884 1930 870 L 1930 1090 L -10 1090 Z" fill={mix(W.leafLight, W.cream, 0.45)} />
    </svg>
    {children}
    <PaintGrade light="day" vignette={0.25} grain={0.8} />
  </AbsoluteFill>
);

const POSES: PoseName[] = ["stand", "walk", "sit", "present", "think"];
const POSE_X = [260, 610, 960, 1310, 1660];

type Win = { name: string; from: number; dur: number; el: React.ReactNode };

const PosesRow: React.FC<{ render: (pose: PoseName, x: number, i: number) => React.ReactNode }> = ({ render }) => (
  <>
    {POSES.map((p, i) => (
      <React.Fragment key={p}>
        {render(p, POSE_X[i], i)}
        <Tag x={POSE_X[i]} y={930} t={p} />
      </React.Fragment>
    ))}
  </>
);

const useDrift = (len: number) => {
  const f = useCurrentFrame() % len;
  return { x: interpolate(f, [0, len], [-40, 40]), y: interpolate(f, [0, len], [10, -10]), zoom: interpolate(f, [0, len], [1.0, 1.05]) };
};

const PlaceWindow: React.FC<{ render: (light: Light, cam: { x: number; y: number; zoom: number }) => React.ReactNode; title: string; lights?: Light[] }> = ({ render, title, lights = LIGHTS }) => {
  const f = useCurrentFrame();
  const per = PL / lights.length;
  const i = Math.min(lights.length - 1, Math.floor(f / per));
  const cam = useDrift(per);
  return (
    <AbsoluteFill>
      {render(lights[i], cam)}
      <Label title={title} sub={`light: ${lights[i]}`} />
    </AbsoluteFill>
  );
};

export const GALLERY_INDEX: Win[] = [];
const Wn = (name: string, dur: number, el: React.ReactNode) => {
  const from = GALLERY_INDEX.reduce((a, w) => a + w.dur, 0);
  GALLERY_INDEX.push({ name, from, dur, el });
};

/* ---------------- characters ---------------- */
Wn(
  "Cast lineup",
  CH,
  <Studio>
    <Founder x={200} y={880} scale={1.15} />
    <Engineer x={470} y={880} scale={1.15} />
    <Executive x={740} y={880} scale={1.15} />
    <BoardMember x={1010} y={880} scale={1.15} />
    <Worker x={1280} y={880} scale={1.15} variant={3} />
    <Audience x={1600} y={880} scale={1.15} variant={2} />
    {["Founder", "Engineer", "Executive", "BoardMember", "Worker", "Audience"].map((t, i) => (
      <Tag key={t} x={[200, 470, 740, 1010, 1280, 1600][i]} y={910} t={t} />
    ))}
  </Studio>,
);
Wn("Founder — poses (keynote97)", CH, <Studio><PosesRow render={(p, x) => <Founder pose={p} x={x} y={880} scale={1.2} />} /></Studio>);
Wn(
  "Founder — eras + back view",
  CH,
  <Studio>
    <Founder era="garage70s" x={260} y={880} scale={1.2} pose="stand" />
    <Founder era="garage70s" x={610} y={880} scale={1.2} pose="walk" />
    <Founder era="boardroom85" x={960} y={880} scale={1.2} pose="present" />
    <Founder era="boardroom85" x={1310} y={880} scale={1.2} pose="sit" />
    <Founder era="keynote97" x={1660} y={880} scale={1.2} view="back" pose="walk" />
    {["garage70s · stand", "garage70s · walk", "boardroom85 · present", "boardroom85 · sit", "keynote97 · back walk"].map((t, i) => (
      <Tag key={t} x={POSE_X[i]} y={930} t={t} />
    ))}
  </Studio>,
);
Wn("Engineer — poses", CH, <Studio><PosesRow render={(p, x, i) => <Engineer pose={p} x={x} y={880} scale={1.2} era={i % 2 ? "80s" : "70s"} />} /></Studio>);
Wn("Executive — poses", CH, <Studio><PosesRow render={(p, x) => <Executive pose={p} x={x} y={880} scale={1.2} facing={p === "present" ? "left" : "right"} />} /></Studio>);
Wn("BoardMember — poses / variants", CH, <Studio><PosesRow render={(p, x, i) => <BoardMember pose={p} x={x} y={880} scale={1.2} variant={i} />} /></Studio>);
Wn(
  "Worker — variants",
  CH,
  <Studio>
    {new Array(8).fill(0).map((_, i) => (
      <Worker key={i} variant={i} x={170 + i * 225} y={880} scale={1.1} pose={i === 2 ? "walk" : i === 5 ? "think" : "stand"} facing={i % 2 ? "left" : "right"} />
    ))}
    {new Array(8).fill(0).map((_, i) => (
      <Tag key={i} x={170 + i * 225} y={910} t={`variant ${i}`} />
    ))}
  </Studio>,
);
Wn(
  "Audience — from behind",
  CH,
  <Studio>
    <PosesRow render={(p, x, i) => <Audience pose={p} x={x} y={880} scale={1.2} variant={i} seat={p !== "stand" && p !== "walk"} />} />
  </Studio>,
);

/* ---------------- places ---------------- */
Wn(
  "Boardroom",
  PL,
  <PlaceWindow
    title="Boardroom"
    render={(light, cam) => (
      <Boardroom light={light} camera={cam}>
        {BOARDROOM_SEATS.map((s, i) =>
          i === 2 ? (
            <Founder key={i} era="boardroom85" pose="sit" chair={false} x={s.x} y={s.y} scale={s.scale} facing={s.facing} />
          ) : (
            <BoardMember key={i} variant={i + 3} pose={i === 4 ? "think" : "sit"} chair={false} x={s.x} y={s.y} scale={s.scale} facing={s.facing} shade={0.15} />
          ),
        )}
        <Executive x={BOARDROOM_SPOTS.window.x} y={BOARDROOM_SPOTS.window.y} scale={BOARDROOM_SPOTS.window.scale} facing="left" pose="present" shade={0.25} />
      </Boardroom>
    )}
  />,
);
const CorridorWalker: React.FC<{ light: Light; cam: { x: number; y: number; zoom: number } }> = ({ light, cam }) => {
  const f = useCurrentFrame() % 40;
  const sp = corridorSpot(0.15 + f * 0.004);
  return (
    <Corridor light={light} camera={cam}>
      <Founder era="boardroom85" view="back" pose="walk" x={sp.x} y={sp.y} scale={sp.scale} rim={P.goldGlow} shade={0.35} />
    </Corridor>
  );
};
Wn("Corridor", PL, <PlaceWindow title="Corridor" render={(light, cam) => <CorridorWalker light={light} cam={cam} />} />);
Wn(
  "CityNight",
  PL,
  <PlaceWindow
    title="CityNight"
    render={(light, cam) => (
      <CityNight light={light} camera={cam}>
        <Founder x={1060} y={980} scale={1.05} pose="think" facing="left" />
      </CityNight>
    )}
  />,
);
Wn(
  "Office1997",
  PL,
  <PlaceWindow
    title="Office1997"
    render={(light, cam) => (
      <Office1997 light={light} camera={cam}>
        <Founder x={820} y={1000} scale={1.05} pose="present" />
        <Worker x={1120} y={985} scale={1.0} variant={4} facing="left" pose="think" shade={0.1} />
      </Office1997>
    )}
  />,
);
Wn(
  "Stage",
  PL,
  <PlaceWindow
    title="Stage"
    render={(light, cam) => (
      <Stage light={light} camera={cam}>
        <Founder x={STAGE_SPOT.x} y={STAGE_SPOT.y} scale={STAGE_SPOT.scale} pose="present" />
      </Stage>
    )}
  />,
);
Wn(
  "Garage",
  PL,
  <PlaceWindow
    title="Garage"
    render={(light, cam) => (
      <Garage light={light} camera={cam}>
        <Founder era="garage70s" x={760} y={980} scale={1.0} pose="present" />
        <Engineer x={1060} y={970} scale={0.98} pose="think" facing="left" />
      </Garage>
    )}
  />,
);
/* walking check: a feet-locked walker crossing the garage floor */
const GarageWalk: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Garage light="day">
      <Founder era="garage70s" pose="walk" x={420 + f * WALK.speed(1)} y={985} scale={1} />
    </Garage>
  );
};
Wn("Garage — walk check", CH, <GarageWalk />);

export const GALLERY_FRAMES = GALLERY_INDEX.reduce((a, w) => a + w.dur, 0);

export const Gallery: React.FC = () => (
  <AbsoluteFill style={{ background: W.nightDeep }}>
    {GALLERY_INDEX.map((w) => (
      <Sequence key={w.name} from={w.from} durationInFrames={w.dur}>
        {w.el}
        {w.dur === CH ? <Label title={w.name} sub={`frames ${w.from}–${w.from + w.dur - 1}`} /> : null}
      </Sequence>
    ))}
  </AbsoluteFill>
);
