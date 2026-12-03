/* «ستايلات خام» — look 1 «كرتون مسطح»: the sample film, drawn as a pure function of time from window.STORY (the
 * measured lines and words). Every move is keyed to a word of the voice (W(line, word)), never to a fixed second, so a
 * new take re-times the film by itself. Nine lines:
 *  1 the house in section under a big sun, the thermometer climbs to ٤٩, every room hot; on «باردة» one room turns blue
 *  2 Salem lands on the sunny terrace, wipes his brow, glances at the sun, runs into the room under the tower
 *  3 he sits; blue arrows come down from the ceiling onto his head; on «من فوق؟» he looks up and the arrows reach up
 *  4 the camera rises to the tower; a card shows it from outside: its square top flashes, it turns half a round and its
 *    four openings are counted ١ ٢ ٣ ٤ as they come round; the name «برجيل»
 *  5 wind lines from the sea hit the opening that faces them and turn down the shaft
 *  5b on «وما لها طريق غير تحت» the camera pushes in on the shaft
 *  6 a card: the tower from above, two walls drawn as an X, four shafts flash, the windward one turns blue, air going
 *    down it (flat fills, no shading into the shafts)
 *  7 the other shafts turn red (air going up); back in section the full circle, the wind curling behind the tower pulls
 *    the hot air out
 *  8 a wet cloth drops into the windward shaft and drips; the air turns deeper blue; the thermometer comes back and falls
 *  9 night: the house calm and blue, the moon, a shooting star; the grandfather asleep on the roof, Salem asleep under
 *    the barjeel
 * The sounds: every moment that sounds is an event E(t, family, sound, why), placed once at load with KhaamCues (the
 * shared rule: an onset in a gap of the voice or on a word's edge; the event moves at most 5 frames to meet it), so
 * the picture and its sound agree before anything renders. Look1.cues() is the list finish.mjs mixes (cues.json).
 *   Look1.mount(canvas)   Look1.renderAt(t)   Look1.info(t) (what the still tool prints)   Look1.cues()
 */
(function () {
  "use strict";
  const K = window.K, P = window.People, S1 = window.Set1, ST = window.STORY;
  const { clamp, lerp, smooth, smoother, easeOut, backOut } = K;
  const H = S1.H, view = { W: 1080, H: 1920 };
  const ramp = (t, a, b) => (b <= a ? (t >= a ? 1 : 0) : smooth((t - a) / (b - a)));
  const bump = (t, a, d) => (t < a || t > a + d ? 0 : Math.sin(Math.PI * (t - a) / d));
  const norm = (s) => String(s || "").replace(/[ً-ْٰ]/g, "").replace(/[؟?،,.]/g, "").replace(/[أإآ]/g, "ا").trim();
  const LN = (n) => ST.lines[n - 1], slot = (n) => LN(n).slot;
  function W(n, w, k) {
    const ws = ST.words.filter((x) => x.line === n && norm(x.w) === norm(w));
    return ws.length ? ws[Math.min(k || 0, ws.length - 1)].t0 : LN(n).start;
  }
  const WE = (n, w, k) => { const ws = ST.words.filter((x) => x.line === n && norm(x.w) === norm(w)); return ws.length ? ws[Math.min(k || 0, ws.length - 1)].t1 : LN(n).end; };
  // the middle of the voice's gap right after a word (where a sound may start), or just after the word
  const mid = (n, w, k) => { const e = WE(n, w, k), g = (ST.gaps || []).find((q) => Math.abs(q.s - e) < 0.035); return g ? (g.s + g.e) / 2 : e + 0.02; };
  const END = ST.film_s;

  // ---------- the sounds: each one a picture event, placed where a sound may start (kit/shared/cues.js) ----------
  const KC = window.KhaamCues, CUES = [], SILENT = [];
  function E(t, family, sound, why, o) {
    const p = KC ? KC.placeCue(t, family, ST) : null;
    if (!p || p.onset == null) { SILENT.push({ t: +t.toFixed(3), sound, why }); return t; }
    const t2 = t + (p.move_frames || 0) / 30;
    CUES.push(Object.assign({ t: +t2.toFixed(3), family, sound, onset: p.onset, why }, o || {}));
    return t2;
  }
  const EV = {};
  // line 1: the heat, the number, the one cool room
  EV.heat = E(0, "bed", "swell", "the heat rises with the thermometer: a warm swell under the opening", { len: 2.4 });
  EV.tick1 = E(mid(1, "سنة"), "tick", "tick", "the mercury passes a mark on its way up");
  EV.t49 = E(mid(1, "الخمسين"), "pop", "pop", "the number ٤٩ lands on the thermometer as «الخمسين» ends");
  EV.cool = E(mid(1, "هالبيت"), "pop", "chime", "in the beat before «باردة» one room turns cool blue: the hook's payoff");
  // line 2: Salem
  EV.cam2 = E(slot(2)[0] + 0.05, "whoosh", "whoosh", "the camera moves to the terrace");
  EV.land = E(W(2, "سالم") + 0.21, "hit", "thud", "Salem drops onto the terrace: the thud lands him");
  EV.wipe = E(mid(2, "سالم") + 0.12, "whoosh", "swish", "he wipes the sweat off his brow");
  EV.drip2 = E(mid(2, "سنين"), "pop", "drop", "a drop of sweat falls: the heat on him");
  EV.run = E(W(2, "ويدخل") + 0.1, "whoosh", "swish", "he runs from the sun into the room");
  EV.sit = E(W(3, "واول"), "hit", "cloth", "he sits down on the cushion");
  // line 3: the cool air, «من فوق؟»
  EV.coolAir = E(W(3, "يحس") + 0.1, "whoosh", "gust", "cool air comes down from the ceiling onto him");
  EV.lookUp = E(mid(3, "راسه"), "tick", "click", "he looks up: where does it come from?");
  // line 4: the tower from outside
  EV.cam4 = E(mid(3, "فوق") + 0.1, "whoosh", "whoosh", "the camera rises to the tower on the roof");
  EV.card4 = E(mid(4, "السطح"), "pop", "bloop", "the tower seen from outside pops up on «برج»");
  EV.badge1 = E(mid(4, "مربع"), "tick", "tick", "the first opening is counted (١)");
  EV.turn = E(mid(4, "مربع") + 0.17, "whoosh", "swish", "the tower turns to show its other sides");
  EV.turnEnd = E(mid(4, "جهات"), "hit", "knock", "the turn stops: four openings counted");
  EV.tag4 = E(mid(4, "اسمه"), "pop", "pop", "its name, «برجيل», on «البرجيل»");
  EV.out4 = E(mid(4, "البرجيل") + 0.1, "whoosh", "swish", "the card leaves; back to the house as the wind starts");
  // line 5: the wind
  EV.windHit = E(mid(5, "البحر") + 0.1, "whoosh", "gust", "the wind from the sea hits the opening that faces it");
  EV.down5 = E(mid(5, "قدامها") + 0.12, "whoosh", "swish", "no way but down: the camera follows the air down the shaft");
  // line 6: the card from above
  EV.card6 = E(mid(5, "تحت"), "pop", "bloop", "the tower seen from above pops up");
  EV.wall1 = E(mid(6, "البرج"), "hit", "stone", "the first wall across the tower");
  EV.wall2 = E(mid(6, "بالعرض"), "hit", "stone", "the second wall: an X, four shafts");
  EV.flash = E(mid(6, "يقسمونه"), "pop", "sparkle", "the four shafts light one after another");
  EV.lit = E(mid(6, "ممرات"), "pop", "chime", "the windward shaft turns blue");
  EV.down6 = E(mid(6, "ممر") + 0.1, "whoosh", "swish", "air goes down the blue shaft");
  // line 7: the other shafts, the circle
  EV.others = E(mid(6, "الهوا"), "tick", "tick", "the other three shafts are outlined");
  EV.hot = E(mid(7, "والممرات") + 0.12, "whoosh", "rise", "they warm up: the hot air comes up and out");
  EV.out6 = E(mid(7, "الحار") + 0.12, "whoosh", "swish", "the card leaves; the full circle in the house");
  EV.pull = E(mid(7, "البرج") + 0.12, "whoosh", "gust", "the wind behind the tower pulls the hot air out with it");
  // line 8: the wet cloth
  EV.cam8 = E(mid(7, "معها") + 0.1, "whoosh", "whoosh", "the camera moves to the opening");
  EV.drip8 = E(mid(8, "الفتحة"), "pop", "drop", "a drop falls from the wet cloth; the air cools more, the mercury falls");
  EV.thermoOut = E(mid(8, "ينزل") - 0.03, "whoosh", "swish", "the thermometer slides away");
  // line 9: night
  EV.night = E(mid(8, "ينزل") + 0.03, "bed", "swell", "night falls; the house is calm and blue", { len: 2.6 });
  EV.stars = E(mid(9, "سنة"), "pop", "sparkle", "a shooting star over the sleeping house");
  EV.windNight = E(mid(9, "بالريح"), "whoosh", "gust", "the night wind still turns down the tower");
  EV.glowT = E(mid(9, "وانت"), "pop", "pop", "the first place to sleep: the roof");
  EV.glowR = E(mid(9, "السطح"), "pop", "pop", "or the second: the room under the barjeel");
  EV.end = E(WE(9, "البرجيل") + 0.06, "pop", "chime", "the question hangs: the film ends");
  // the turn of line 4: from 45 deg to -135 deg; openings three and four are counted as each comes into view
  const TR0 = EV.turn - 0.05, TR1 = Math.max(EV.turn + 0.6, EV.turnEnd);
  const thAt = (t) => (45 - 180 * smoother((t - TR0) / (TR1 - TR0))) * Math.PI / 180;
  const seen = (f) => { for (let t = TR0; t <= TR1; t += 0.005) if (Math.sin(f * Math.PI / 180 + thAt(t)) >= 0.3) return t; return TR1; };
  const BADGE = [EV.badge1 - 0.02, EV.badge1 + 0.24, seen(180), seen(270)];

  // ---------- the camera: one shot per line, a move into it, a slow drift while it holds ----------
  // (the home framing keeps the crown 30+ px under the top and the upper floor above the caption band)
  const SHOTS = [
    { t: 0, cam: [540, 868, 1.0], dur: 0, drift: [0, -14, 0.03] },
    { t: EV.cam2 - 0.3, cam: [560, 900, 1.3], dur: 0.7, drift: [16, 0, 0.03] },
    { t: W(2, "ويدخل") + 0.45, cam: [640, 895, 1.5], dur: 1.15, drift: [0, 4, 0.04] },
    { t: EV.cam4 - 0.3, cam: [700, 500, 1.5], dur: 0.9, drift: [0, -10, 0.05] },
    { t: slot(5)[0] - 0.08, cam: [500, 868, 1.0], dur: 0.9, drift: [-10, 0, 0] },
    { t: EV.down5 - 0.25, cam: [620, 960, 1.15], dur: 0.9, drift: [0, 10, 0.02] },   // down the shaft with the air: the room comes up above the captions
    { t: slot(6)[0] - 0.06, cam: [700, 165, 1.1], dur: 0.75, drift: [0, 0, 0.02] },
    { t: EV.out6 - 0.2, cam: [600, 868, 1.0], dur: 0.8, drift: [0, -14, 0.03] },
    { t: EV.cam8 - 0.3, cam: [640, 420, 1.3], dur: 0.8, drift: [0, 10, 0.03] },
    { t: slot(9)[0] - 0.06, cam: [540, 844, 1.06], dur: 1.0, drift: [0, 24, -0.06] },
  ];
  function camAt(t) {
    let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t) i++;
    const s = SHOTS[i], end = i + 1 < SHOTS.length ? SHOTS[i + 1].t : END;
    const from = i ? endOf(i - 1) : s.cam, u = s.dur ? smoother((t - s.t) / s.dur) : 1, dr = clamp((t - s.t) / Math.max(0.1, end - s.t), 0, 1);
    return { x: lerp(from[0], s.cam[0], u) + s.drift[0] * dr, y: lerp(from[1], s.cam[1], u) + s.drift[1] * dr, z: lerp(from[2], s.cam[2], u) + s.drift[2] * dr };
  }
  function endOf(i) { const s = SHOTS[i]; return [s.cam[0] + s.drift[0], s.cam[1] + s.drift[1], s.cam[2] + s.drift[2]]; }

  // ---------- the cast ----------
  const BOY = { kind: "boy" }, GRANDPA = { kind: "grandpa" };
  const blinkAt = (t, seed) => { const p = (t * 0.29 + seed) % 1; return p < 0.035; };
  const T9 = slot(9)[0];                       // night falls
  const SWAP = [T9 + 0.05, T9 + 0.4, T9 + 0.75];  // the room fades out, the night places fade in
  function grandpa(t) {
    const out = [];
    const aDay = 1 - ramp(t, SWAP[0], SWAP[1]), aNight = ramp(t, SWAP[1], SWAP[2]);
    if (aDay > 0.01) {
      const p0 = W(4, "فوق") - 0.08, p1 = W(4, "اسمه") - 0.2;
      let pose = "sit", prev = "sit", u = 1;
      if (t >= p0 && t < p1) { pose = "sitPointUp"; prev = "sit"; u = clamp((t - p0) / 0.4, 0, 1); }
      else if (t >= p1 && t < p1 + 0.6) { pose = "sit"; prev = "sitPointUp"; u = clamp((t - p1) / 0.45, 0, 1); }
      const expr = t < slot(2)[0] ? "calm" : t < W(3, "بارد") ? "smile" : "warm";
      out.push({ look: GRANDPA, st: { x: H.grandpa.x, y: H.grandpa.y, dir: 1, pose, prev, u, expr, blink: blinkAt(t, 0.55), t, lwk: 0.76 / 0.72, alpha: aDay } });
    }
    if (aNight > 0.01) out.push({ look: GRANDPA, sleeper: { col: "#D9C49A", s: 0.72, mat: H.floor1 - 12 }, st: { x: 344, y: H.floor1 - 12 - 40, dir: 1, pose: "sleepFlat", prev: "sleepFlat", u: 1, expr: "asleep", t, lwk: 0.76 / 0.72, alpha: aNight } });
    return out;
  }
  function boy(t) {
    const out = [], arrive = EV.land - 0.31;              // the drop's contact (u = 0.62 of 0.5 s) lands on EV.land
    if (t < arrive) return out;
    const aDay = 1 - ramp(t, SWAP[0], SWAP[1]), aNight = ramp(t, SWAP[1], SWAP[2]);
    const lw = 0.68 / 0.5;
    if (aDay > 0.01) {
      const x0 = 280, x1 = H.salem.x, r0 = EV.run - 0.15, r1 = r0 + 1.05, sit0 = EV.sit, sit1 = sit0 + 0.55;
      const up0 = EV.lookUp - 0.03, up1 = W(4, "مربع");
      let x = x0, y = H.floor1, dir = 1, pose = "idle", prev = "idle", u = 1, gait = null, phase = 0, vx = 0, expr = "worried", kick = 0;
      // the landing: a drop with one soft bounce
      const ud = clamp((t - arrive) / 0.5, 0, 1); y = H.floor1 + K.dropY(ud, 300);
      if (t < r0) {
        const w0 = EV.wipe - 0.2, w1 = W(2, "هارب") - 0.05, s0 = W(2, "الشمس") - 0.2;
        if (t >= w0 && t < w1) { pose = "wipe"; prev = "idle"; u = clamp((t - w0) / 0.35, 0, 1); }
        else if (t >= w1 && t < s0) { pose = "idle"; prev = "wipe"; u = clamp((t - w1) / 0.35, 0, 1); }
        else if (t >= s0) { pose = "lookUp"; prev = "idle"; u = clamp((t - s0) / 0.3, 0, 1); dir = -1; expr = "worried"; if (t > r0 - 0.25) dir = 1; }
      } else if (t < r1) {
        const k = smoother((t - r0) / (r1 - r0)); x = lerp(x0, x1, k); gait = "run"; pose = "run"; prev = "run"; dir = 1;
        phase = (x - x0) / 34; vx = (x1 - x0) / (r1 - r0) * (1 - Math.abs(2 * k - 1)); expr = "determined";
      } else if (t < sit0) {
        x = x1; pose = "idle"; prev = "run"; u = clamp((t - r1) / 0.3, 0, 1); dir = t > r1 + 0.22 ? -1 : 1; expr = "happy";
      } else {
        x = x1; dir = -1;
        if (t < sit1) { pose = "sit"; prev = "idle"; u = clamp((t - sit0) / 0.5, 0, 1); expr = "happy"; }
        else if (t >= up0 && t < up1) { pose = "sitUp"; prev = "sit"; u = clamp((t - up0) / 0.35, 0, 1); expr = "curious"; }
        else if (t >= up1 && t < up1 + 0.6) { pose = "sit"; prev = "sitUp"; u = clamp((t - up1) / 0.45, 0, 1); expr = "smile"; }
        else {
          pose = "sit"; prev = "sit"; u = 1; expr = t >= W(3, "بارد") - 0.05 ? "smile" : "happy";
          const l5 = W(5, "تحت"), l8 = W(8, "يبرد");
          if (t >= l5 - 0.6 && t < l5 + 0.7) { pose = "sitUp"; prev = "sit"; u = clamp((t - (l5 - 0.6)) / 0.35, 0, 1); expr = "curious"; }
          if (t >= l8 - 0.1) expr = "delighted";
        }
      }
      const blink = blinkAt(t, 0.71) && pose !== "run";
      out.push({ look: BOY, st: { x, y, dir, pose, prev, u, gait, gw: gait ? 1 : 0, phase, vx, expr, blink, t, lwk: lw, alpha: aDay, kick } });
    }
    if (aNight > 0.01) out.push({ look: BOY, sleeper: { col: "#6FA3DC", s: 0.5, mat: H.floor1 - 12 }, st: { x: 852, y: H.floor1 - 12 - 28, dir: 1, pose: "sleepFlat", prev: "sleepFlat", u: 1, expr: "asleep", t, lwk: lw, alpha: aNight } });
    return out;
  }

  // ---------- the state of the set at t ----------
  function stateAt(t) {
    const st = { t };
    st.heat = lerp(0.22, 1, ramp(t, 0.1, W(1, "الخمسين") + 0.35));
    st.cool = ramp(t, EV.cool - 0.02, EV.cool + 0.36);
    st.shaftCool = st.cool;
    st.cool2 = ramp(t, W(8, "مبلول") - 0.05, W(8, "ينزل"));
    st.night = ramp(t, T9 + 0.05, T9 + 0.85);
    st.sun = 1 - st.night; st.lamp = st.night;
    st.gulls = 1 - ramp(t, slot(5)[0] - 0.4, slot(5)[0]);
    st.seats = 1 - ramp(t, SWAP[0], SWAP[1]);
    st.terraceMat = t >= SWAP[1];
    // the air
    const dc = S1.FLOW.downCeil;
    const s3 = EV.coolAir - 0.2, s3b = W(3, "بارد"), up3 = EV.lookUp;
    let down = null;
    if (t >= s3) {
      let from = dc, to = lerp(dc, 1, ramp(t, s3, s3b));
      from = lerp(dc, 0.18, ramp(t, up3, up3 + 0.5));            // «من فوق؟»: the arrows reach up the shaft
      const fOpen = W(5, "الفتحة") - 0.05;
      from = lerp(from, 0, ramp(t, fOpen, fOpen + 0.5));            // the wind hits the opening: from the opening down
      let a = ramp(t, s3, s3 + 0.3);
      if (t > T9) a *= 1 - ramp(t, SWAP[0], SWAP[1]);                // at night the air comes down onto the sleeper instead
      down = [from, to, a];
    }
    st.down = down;
    st.sleepAir = ramp(t, SWAP[1], SWAP[2]) * 0.85;
    // where the air meets the boy's head (from «بارد» on, by day)
    st.splashA = t >= s3b - 0.1 ? ramp(t, s3b - 0.1, s3b + 0.3) * (1 - ramp(t, SWAP[0], SWAP[1])) : 0;
    // the wind from the sea (line 5 on)
    const w5 = W(5, "الريح") - 0.08;
    st.wind = ramp(t, w5, w5 + 0.25) * (t > T9 ? lerp(1, 0.55, st.night) : 1);
    st.wind *= 1 + 0.6 * bump(t, EV.windNight - 0.1, 0.9);         // a night gust
    st.windReach = lerp(0.12, 1, ramp(t, w5, EV.windHit + 0.05));
    st.openGlow = [bump(t, EV.windHit - 0.08, 1.3), 0];
    // the circle (line 7 on): it closes along its way, its far part red; behind the tower the wind curls (the wake)
    const c7 = W(7, "والممرات") - 0.05;
    if (t >= c7) {
      const to = ramp(t, c7, W(7, "الحار") + 0.6);
      st.loop = [0, to, (t > T9 ? lerp(1, 0.6, st.night) : 1)];
      st.loopHot = t > T9 ? 1 - st.night : 1;                      // at night the whole circle is calm blue
      st.shaftWarm = ramp(t, c7 + 0.4, W(7, "الحار") + 0.4) * (1 - 0.6 * st.night);
    }
    const o7 = W(7, "تلف") - 0.25;
    st.over = ramp(t, o7, o7 + 0.3) * (t > T9 ? lerp(1, 0.5, st.night) : 1);
    st.overReach = lerp(0.35, 1, ramp(t, o7, W(7, "البرج") + 0.4));
    st.airSpeed = t > T9 ? lerp(1, 0.55, st.night) : 1;
    // the wet cloth (line 8)
    const cl = W(8, "قماش") - 0.12;
    st.cloth = clamp((t - cl) / 0.55, 0, 1);
    // the tag on the tower (line 4)
    const lb = EV.tag4 - 0.02;
    st.label = t >= lb && t < slot(5)[0] + 0.3 ? clamp((t - lb) / 0.35, 0, 1) * (1 - ramp(t, slot(5)[0] - 0.05, slot(5)[0] + 0.3)) : 0;
    // the night's two places
    st.glowTerrace = ramp(t, EV.glowT - 0.02, EV.glowT + 0.3) * lerp(1, 0.45, ramp(t, EV.glowR - 0.05, EV.glowR + 0.3));
    st.glowRoom = ramp(t, EV.glowR - 0.02, EV.glowR + 0.3);
    st.shoot = t > EV.stars - 0.05 && t < EV.stars + 0.65 ? (t - (EV.stars - 0.05)) / 0.7 : 0;
    // the boy's sweat on the terrace (line 2)
    const a2 = EV.land - 0.31, r0 = EV.run - 0.15;
    st.sweatA = t > a2 + 0.3 && t < r0 + 0.3 ? 1 - ramp(t, r0, r0 + 0.3) : 0;
    st.dripT0 = EV.drip8;
    // the thermometer: line 1 (up to ٤٩), line 8 (back, and down)
    const th1 = W(1, "الخمسين"), out1 = slot(2)[0] - 0.05, in8 = W(8, "مبلول") - 0.25, f8 = EV.drip8, out8 = EV.thermoOut - 0.1;
    let tv = lerp(0.34, 0.93, ramp(t, 0.05, th1 + 0.2)), ta = 1, slide = 0, tg = clamp((t - (EV.t49 - 0.02)) / 0.3, 0, 1);
    if (t >= out1 && t < in8) { slide = 220 * easeOut((t - out1) / 0.4); ta = 1 - ramp(t, out1, out1 + 0.4); }
    if (t >= in8) { slide = 220 * (1 - easeOut((t - in8) / 0.4)); ta = ramp(t, in8, in8 + 0.3); tv = lerp(0.93, 0.6, ramp(t, f8, W(8, "ينزل") + 0.3)); tg = 1 - ramp(t, f8, f8 + 0.4); }
    if (t >= out8) { slide = 220 * easeOut((t - out8) / 0.4); ta = 1 - ramp(t, out8, out8 + 0.4); }
    st.thermo = { x: 996, y: 104, h: 248, v: tv, a: ta, tag: tg, slide };
    // the tower from outside, turning (line 4)
    const q0 = EV.card4 - 0.12, qOut = EV.out4 - 0.15;
    if (t >= q0 && t < qOut + 0.32) {
      const sIn = backOut(clamp((t - q0) / 0.42, 0, 1), 1.3), sOut = 1 - smooth((t - qOut) / 0.3);
      st.turn = { cx: 540, cy: 600, s: Math.max(0.02, sIn * (t >= qOut ? lerp(0.25, 1, sOut) : 1)), a: t >= qOut ? sOut : clamp((t - q0) / 0.12, 0, 1), t,
        th: thAt(t), sq: bump(t, W(4, "مربع") - 0.06, 0.55),
        open: ramp(t, EV.badge1 - 0.1, EV.badge1 + 0.2) * (1 - ramp(t, W(4, "اسمه") - 0.1, W(4, "اسمه") + 0.3)),
        badge: BADGE.map((b) => clamp((t - b) / 0.32, 0, 1)), tag: clamp((t - (EV.tag4 - 0.02)) / 0.35, 0, 1) };
    }
    // the card from above (lines 6 and 7)
    const p0 = EV.card6 - 0.12, pOut = EV.out6 - 0.15;
    if (t >= p0 && t < pOut + 0.45) {
      const sIn = backOut(clamp((t - p0) / 0.45, 0, 1), 1.3), sOut = 1 - smooth((t - pOut) / 0.35);
      const fl = [0, 1, 2, 3].map((k) => EV.flash - 0.02 + 0.16 * k);
      st.plan = { cx: 540, cy: 600, s: Math.max(0.02, sIn * (t >= pOut ? lerp(0.25, 1, sOut) : 1)), a: t >= pOut ? sOut : clamp((t - p0) / 0.12, 0, 1), t,
        x1: ramp(t, EV.wall1 - 0.3, EV.wall1), x2: ramp(t, EV.wall2 - 0.3, EV.wall2),
        flash: fl.map((f) => bump(t, f, 0.42)), lit: ramp(t, EV.lit - 0.05, EV.lit + 0.3), hot: ramp(t, EV.hot - 0.15, EV.hot + 0.5),
        down: ramp(t, EV.down6 - 0.15, EV.down6 + 0.2), up: ramp(t, EV.hot - 0.1, EV.hot + 0.4), flash2: bump(t, EV.others - 0.02, 0.5),
        wind: ramp(t, p0 + 0.2, p0 + 0.6) };
      // while the card is up, its own wind replaces the side view's (which would peek out around it)
      const cover = st.plan.a * clamp((st.plan.s - 0.4) / 0.4, 0, 1);
      st.wind *= 1 - cover; st.over = (st.over || 0) * (1 - cover); st.sun *= 1 - cover;
    }
    return st;
  }

  // ---------- render ----------
  let cv = null, ctx = null;
  function mount(canvas) { cv = canvas; ctx = canvas.getContext("2d"); }
  function renderAt(t) {
    t = clamp(t, 0, END);
    const cam = camAt(t), st = stateAt(t);
    K.S.lw = Math.pow(1 / Math.max(0.3, cam.z), 0.55);
    K.S.tone = st.night > 0.01 ? "night" : ""; K.S.toneK = st.night;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, view.W, view.H);
    const cast = grandpa(t).concat(boy(t));
    // the boy's sweat and the cool air's swirls follow his head
    const b = cast.find((c) => c.look === BOY && !c.sleeper);
    if (b) {
      const hd = P.hands(b.look, b.st).head;
      if (st.sweatA > 0.01) st.sweat = { x: hd[0], y: hd[1] - 30, a: st.sweatA, t, t0: EV.drip2 };
      if (st.splashA > 0.01) st.splash = { x: hd[0], y: hd[1] - 52, a: st.splashA * b.st.alpha };
    }
    S1.draw(ctx, cam, view, st, (c) => {
      for (const p of cast) {
        if (!p.sleeper) { P.draw(c, p.look, p.st); continue; }
        // a sleeper: a pillow, the person, then a flat blanket from the neck to past the feet
        const hd = P.hands(p.look, p.st).head, sl = p.sleeper;
        c.save(); c.globalAlpha *= p.st.alpha;
        S1.pillow(c, hd[0], sl.mat, sl.s);
        c.restore();
        P.draw(c, p.look, p.st);
        c.save(); c.globalAlpha *= p.st.alpha;
        S1.blanket(c, hd[0] + 58 * sl.s, p.st.x + 30 * sl.s, sl.mat, sl.s, sl.col);
        c.restore();
      }
    });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    K.S.tone = ""; K.S.toneK = 1;
    S1.thermo(ctx, st.thermo);
    S1.turn(ctx, st.turn);
    S1.plan(ctx, st.plan);
    K.paper(ctx, view, 0.03);
    renderAt.last = { t, cam, st };
  }
  // what a still prints: the camera, where the key things are on screen (to check them against the caption box)
  function info(t) {
    const L = renderAt.last || {}, cam = L.cam || camAt(t);
    const scr = (x, y) => [Math.round(view.W / 2 + (x - cam.x) * cam.z), Math.round(view.H * K.AY + (y - cam.y) * cam.z)];
    return { t: +t.toFixed(3), cam: { x: +cam.x.toFixed(1), y: +cam.y.toFixed(1), z: +cam.z.toFixed(3) }, salemHead: scr(H.salem.x, 863), floor: scr(H.salem.x, H.floor1)[1], ceil: scr(H.tcx, H.ceil)[1], towerTop: scr(H.tcx, H.crown)[1] };
  }
  const cues = () => CUES.map((c) => Object.assign({}, c));
  window.Look1 = { mount, renderAt, info, camAt, stateAt, SHOTS, EV, cues, silent: SILENT };
})();
/* English footer: the sample film of look 1 (flat 2D) of «ستايلات خام»: nine lines keyed to the measured words of the
 * voice: the hot house and the one blue room, Salem's run into it, the cool air on his head, the tower named, the wind
 * from the sea turning down, the card from above with the X and four shafts, the full circle with the wind's pull behind
 * the tower, the wet cloth and the falling thermometer, and the night with the two places to sleep; line 4's card turns
 * the tower half a round and counts its four openings; every sounding moment is an event placed with the shared cue
 * rule, so the picture and its sound agree; the camera holds one framing per line with a move into it, and the frame
 * is a pure function of time. */
