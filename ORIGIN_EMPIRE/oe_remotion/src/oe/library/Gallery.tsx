/* OE-Library gallery: every asset in its own time window (see GALLERY_INDEX for frame ranges). */
import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { SANS } from "../brand";
import { Light, mix, P } from "./style";
import { WALK } from "./characters/rig";
import { Audience, BoardMember, Engineer, Executive, Founder, Worker } from "./characters/cast";
import { PoseName } from "./characters/rig";
import { Boardroom, BOARDROOM_SEATS, BOARDROOM_SPOTS } from "./places/Boardroom";
import { Corridor, corridorSpot } from "./places/Corridor";
import { CityNight } from "./places/CityNight";
import { Office1997 } from "./places/Office1997";
import { Stage, STAGE_SPOT } from "./places/Stage";
import { Garage } from "./places/Garage";
import { SuburbHouse, SUBURB_SIDEWALK } from "./places/SuburbHouse";
import { Campus } from "./places/Campus";
import { Workshop, WORKSHOP_SPOT } from "./places/Workshop";

const CH = 60; // frames per character window
const PL = 120; // frames per place window (3 lights × 40)
const LIGHTS: Light[] = ["night", "dusk", "day"];

const Label: React.FC<{ title: string; sub?: string }> = ({ title, sub }) => (
  <div style={{ position: "absolute", left: 48, bottom: 36, fontFamily: SANS, color: P.ivory, textShadow: `0 2px 8px ${P.void}` }}>
    <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: 1 }}>{title}</div>
    {sub ? <div style={{ fontSize: 22, fontWeight: 500, color: P.goldLight, marginTop: 4 }}>{sub}</div> : null}
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: string }> = ({ x, y, t }) => (
  <div style={{ position: "absolute", left: x - 150, top: y, width: 300, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 22, color: P.mist }}>{t}</div>
);

/* neutral studio backdrop for characters */
const Studio: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 50% 45%, ${mix(P.navy, P.steel, 0.28)} 0%, ${P.navy} 55%, ${P.void} 100%)` }}>
    <AbsoluteFill style={{ top: 900, background: `linear-gradient(${mix(P.navy, P.steel, 0.12)}, ${P.void})` }} />
    {children}
  </AbsoluteFill>
);

const POSES: PoseName[] = ["stand", "walk", "sit", "present", "think"];
const POSE_X = [260, 610, 960, 1310, 1660];

type Win = { name: string; from: number; dur: number; el: React.ReactNode; sub?: string };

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

/* camera drift inside a place window */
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

const walkX = (from: number, scale: number, speed = 1) => {
  // feet-locked walker position for the current frame
  return (f: number) => from + f * WALK.speed(scale, speed);
};
const WalkAcross: React.FC<{ children: (x: number) => React.ReactNode; from: number; scale: number; dir?: 1 | -1 }> = ({ children, from, scale, dir = 1 }) => {
  const f = useCurrentFrame() % 40;
  const x = from + dir * (walkX(0, scale)(f));
  return <>{children(x)}</>;
};

export const GALLERY_INDEX: Win[] = [];
const W = (name: string, dur: number, el: React.ReactNode, sub?: string) => {
  const from = GALLERY_INDEX.reduce((a, w) => a + w.dur, 0);
  GALLERY_INDEX.push({ name, from, dur, el, sub });
};

/* ---------------- characters ---------------- */
W(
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
W("Founder — poses (keynote97)", CH, <Studio><PosesRow render={(p, x) => <Founder pose={p} x={x} y={880} scale={1.2} />} /></Studio>);
W(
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
W("Engineer — poses", CH, <Studio><PosesRow render={(p, x, i) => <Engineer pose={p} x={x} y={880} scale={1.2} era={i % 2 ? "80s" : "70s"} />} /></Studio>);
W("Executive — poses", CH, <Studio><PosesRow render={(p, x) => <Executive pose={p} x={x} y={880} scale={1.2} facing={p === "present" ? "left" : "right"} />} /></Studio>);
W("BoardMember — poses / variants", CH, <Studio><PosesRow render={(p, x, i) => <BoardMember pose={p} x={x} y={880} scale={1.2} variant={i} />} /></Studio>);
W(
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
W(
  "Audience — from behind",
  CH,
  <Studio>
    <PosesRow render={(p, x, i) => <Audience pose={p} x={x} y={880} scale={1.2} variant={i} seat={p !== "stand" && p !== "walk"} />} />
  </Studio>,
);

/* ---------------- places ---------------- */
W(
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
W("Corridor", PL, <PlaceWindow title="Corridor" render={(light, cam) => <CorridorWalker light={light} cam={cam} />} />);
W(
  "CityNight",
  PL,
  <PlaceWindow
    title="CityNight"
    render={(light, cam) => (
      <CityNight light={light} camera={cam}>
        <Founder x={1060} y={980} scale={1.05} pose="think" />
      </CityNight>
    )}
  />,
);
W(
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
W(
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
W(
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
const SuburbWalker: React.FC<{ light: Light; cam: { x: number; y: number; zoom: number } }> = ({ light, cam }) => (
  <SuburbHouse light={light} camera={cam}>
    <WalkAcross from={520} scale={SUBURB_SIDEWALK.scale}>
      {(x) => <Founder era="garage70s" pose="walk" x={x} y={SUBURB_SIDEWALK.y} scale={SUBURB_SIDEWALK.scale} />}
    </WalkAcross>
  </SuburbHouse>
);
W("SuburbHouse", PL, <PlaceWindow title="SuburbHouse" render={(light, cam) => <SuburbWalker light={light} cam={cam} />} />);
W(
  "Campus",
  PL,
  <PlaceWindow
    title="Campus"
    render={(light, cam) => (
      <Campus light={light} camera={cam}>
        <WalkAcross from={700} scale={0.85}>
          {(x) => <Founder era="garage70s" pose="walk" x={x} y={960} scale={0.85} />}
        </WalkAcross>
        <Worker variant={6} x={1380} y={930} scale={0.78} pose="stand" facing="left" shade={0.15} />
      </Campus>
    )}
  />,
);
W(
  "Workshop",
  PL,
  <PlaceWindow
    title="Workshop"
    render={(light, cam) => (
      <Workshop light={light} camera={cam}>
        <Engineer x={WORKSHOP_SPOT.x} y={WORKSHOP_SPOT.y} scale={WORKSHOP_SPOT.scale} pose="think" shade={0.1} rim={P.goldGlow} />
      </Workshop>
    )}
  />,
);

export const GALLERY_FRAMES = GALLERY_INDEX.reduce((a, w) => a + w.dur, 0);

export const Gallery: React.FC = () => (
  <AbsoluteFill style={{ background: P.void }}>
    {GALLERY_INDEX.map((w) => (
      <Sequence key={w.name} from={w.from} durationInFrames={w.dur}>
        {w.el}
        {w.dur === CH ? <Label title={w.name} sub={`frames ${w.from}–${w.from + w.dur - 1}`} /> : null}
      </Sequence>
    ))}
  </AbsoluteFill>
);
