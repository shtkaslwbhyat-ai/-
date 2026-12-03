/* «ستايلات خام» — look 1 «كرتون مسطح»: the STARTING film for a new story (kit/flat/README.md). Copy it to
 * .styles/<العنوان>/code/flat/film.js. It already runs on any staged story: every line gets a camera move, its key
 * thing arrives on its key word with a sound, and a person reacts. Make it the story's film by changing only the parts
 * marked STORY; keep the parts marked KEEP (the clock, the sounds, the camera, the render).
 * Every move is keyed to a word of the voice (W(line, word)), never to a fixed second, so a new take (or «أبطأ شوي»)
 * re-times the film by itself. The frame is a pure function of t.
 *   Look1.mount(canvas)  Look1.renderAt(t)  Look1.info(t)  Look1.cues()   (make.mjs writes cues() to cues.json)
 */
(function () {
  "use strict";
  // ================= KEEP: the clock =================
  const K = window.K, P = window.People, S1 = window.Set1, ST = window.STORY;
  const { clamp, lerp, smooth, smoother, backOut } = K;
  const view = { W: 1080, H: 1920 }, END = ST.film_s, NL = ST.lines.length;
  const ramp = (t, a, b) => (b <= a ? (t >= a ? 1 : 0) : smooth((t - a) / (b - a)));
  const bump = (t, a, d) => (t < a || t > a + d ? 0 : Math.sin(Math.PI * (t - a) / d));
  const norm = (s) => String(s || "").replace(/[ً-ْٰ]/g, "").replace(/[؟?،,.!:؛"«»]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").trim();
  const LN = (n) => ST.lines[n - 1], slot = (n) => LN(n).slot;
  const wordsOf = (n, w) => ST.words.filter((x) => x.line === n && (norm(x.raw) === norm(w) || norm(x.raw).startsWith(norm(w))));
  // W(n, w, k): the start of the k-th word w of line n; WE: its end (the line's start/end when the word is not there)
  const W = (n, w, k) => { const ws = wordsOf(n, w); return ws.length ? ws[Math.min(k || 0, ws.length - 1)].t0 : LN(n).start; };
  const WE = (n, w, k) => { const ws = wordsOf(n, w); return ws.length ? ws[Math.min(k || 0, ws.length - 1)].t1 : LN(n).end; };
  // the middle of the voice's gap right after a word (where a sound may start), or just after the word
  const mid = (n, w, k) => { const e = WE(n, w, k), g = (ST.gaps || []).find((q) => Math.abs(q.s - e) < 0.035); return g ? (g.s + g.e) / 2 : e + 0.02; };
  const keyOf = (n) => { const k = [].concat(LN(n).key ?? [])[0]; return k && wordsOf(n, k).length ? k : null; };

  // ================= KEEP: the sounds =================
  // Every moment that sounds is an event E(t, family, sound, why): placed once, here, by the shared rule (an onset in
  // a gap of the voice or on a word's edge, never inside a word; the event moves at most 5 frames to meet it). Families
  // and sound names: hit (thud knock stone clank cloth), pop (pop drop bloop chime sparkle), tick (tick click),
  // whoosh (whoosh swish gust rise), bed (swell shimmer: soft, give len). Never a noise bed. Each answers: what happened,
  // what should the viewer notice, why does sound help (the `why`). Aim for 30 or more in a film of under a minute.
  const KC = window.KhaamCues, CUES = [], SILENT = [];
  function E(t, family, sound, why, o) {
    const p = KC ? KC.placeCue(t, family, ST) : null;
    if (!p || p.onset == null) { SILENT.push({ t: +t.toFixed(3), sound, why }); return t; }
    const t2 = t + (p.move_frames || 0) / 30;
    CUES.push(Object.assign({ t: +t2.toFixed(3), family, sound, onset: p.onset, why }, o || {}));
    return t2;
  }
  // the first of several candidate moments [t, family] that has a place for its sound (else the first, silent)
  function Eany(cands, sound, why, o) {
    for (const [t, fam] of cands) { const p = KC ? KC.placeCue(t, fam, ST) : null; if (p && p.onset != null) return E(t, fam, sound, why, o); }
    SILENT.push({ t: +cands[0][0].toFixed(3), sound, why }); return cands[0][0];
  }
  const prevWord = (n, w) => { const ws = ST.words.filter((x) => x.line === n), i = ws.findIndex((x) => x === wordsOf(n, w)[0]); return i > 0 ? ws[i - 1].raw : null; };

  // ================= STORY: the events =================
  const EV = {};
  // line 1: the café opens, nobody comes in
  EV.open = Eany([[W(1, "فتح") - 0.02, "pop"], [mid(1, "عبدالله"), "pop"]], "chime", "the name board lights up: the café opens");
  EV.walk = Eany([[mid(1, "مقهى"), "tick"], [W(1, "واول"), "tick"]], "tick", "a man stops at the door and looks in");
  EV.zero = Eany([[W(1, "زبون") - 0.02, "hit"], [mid(1, "ولا") + 0.07, "hit"], [WE(1, "زبون") + 0.03, "pop"]], "thud", "the counter shows zero: not one customer");
  EV.leave = Eany([[mid(1, "دخل"), "whoosh"], [slot(2)[0], "whoosh"]], "swish", "the man walks away; Abu Abdullah's shoulders drop");
  // line 2: the plan changes, the package is built
  EV.idea = Eany([[W(2, "غير") - 0.02, "pop"], [slot(2)[0] + 0.05, "pop"]], "sparkle", "an idea lights over Abu Abdullah's head");
  EV.card = Eany([[mid(2, "الخطة"), "pop"], [W(2, "وسوى"), "pop"]], "bloop", "a card with an empty tray pops up");
  EV.tag = Eany([[W(2, "باكج") - 0.02, "hit"], [mid(2, "وسوى") + 0.07, "hit"], [WE(2, "باكج") + 0.03, "pop"]], "knock", "the word package lands on the tray");
  EV.cupIn = Eany([[W(2, "قهوة") - 0.02, "hit"], [mid(2, "باكج") + 0.07, "hit"], [WE(2, "قهوة") + 0.03, "pop"]], "clank", "the coffee cup drops onto the tray");
  EV.datesIn = Eany([[W(2, "وتمر") - 0.02, "hit"], [WE(2, "قهوة") + 0.02, "hit"], [WE(2, "وتمر") + 0.03, "pop"]], "thud", "the dates drop in");
  EV.sweetIn = Eany([[W(2, "وحلا") - 0.02, "hit"], [WE(2, "وتمر") + 0.02, "hit"], [WE(2, "وحلا") + 0.03, "pop"]], "thud", "the sweets drop in: the package is whole");
  EV.shine = Eany([[mid(2, "وحدة"), "pop"], [WE(2, "صينية") + 0.03, "pop"]], "sparkle", "one tray, all three on it: it shines");
  // line 3: the price comes down, people turn and come in
  EV.out = Eany([[slot(3)[0] + 0.05, "whoosh"], [LN(3).start - 0.02, "whoosh"]], "whoosh", "the card leaves, the camera goes to the price board");
  EV.down = Eany([[W(3, "السعر") - 0.02, "whoosh"], [mid(3, "ونزل") + 0.1, "whoosh"]], "swish", "the green arrow slides down the price board");
  EV.cheap = Eany([[W(3, "أرخص") - 0.02, "hit"], [mid(3, "كامل") + 0.07, "hit"], [WE(3, "أرخص") + 0.03, "pop"]], "knock", "cheaper: the word lands on the board");
  EV.turn = Eany([[mid(3, "أرخص") + 0.05, "tick"], [WE(3, "القهوة") + 0.03, "tick"]], "click", "people on the street turn their heads");
  EV.enter = Eany([[mid(3, "لحالها"), "whoosh"], [slot(4)[0], "whoosh"]], "swish", "they walk in through the door");
  // line 4: the café full, the counter climbs, the choice
  EV.full = Eany([[W(4, "والحين") - 0.02, "pop"], [slot(4)[0] + 0.1, "pop"]], "pop", "the café is full, a tray on every table");
  EV.tickA = Eany([[mid(4, "يدخل"), "tick"], [WE(4, "يدخل") + 0.03, "tick"]], "tick", "the counter starts to climb");
  EV.tickB = Eany([[mid(4, "خمسة"), "tick"], [WE(4, "خمسة") + 0.03, "tick"]], "tick", "it climbs");
  EV.k25 = Eany([[W(4, "ألف") - 0.02, "hit"], [mid(4, "وعشرين") + 0.07, "hit"], [WE(4, "ألف") + 0.03, "pop"]], "thud", "the counter lands on 25 thousand");
  EV.month = Eany([[mid(4, "بالشهر"), "pop"], [WE(4, "بالشهر") + 0.03, "pop"]], "chime", "the number glows: a month's income");
  EV.cupGlow = Eany([[W(4, "القهوة") - 0.02, "pop"], [mid(4, "تشتري"), "pop"]], "pop", "the first choice: the cup alone lights up");
  EV.trayGlow = Eany([[W(4, "الباكج") - 0.02, "pop"], [mid(4, "ولا"), "pop"]], "pop", "or the second: the trays light up");
  EV.end = E(ST.words[ST.words.length - 1].t1 + 0.06, "pop", "chime", "the question hangs: the film ends");

  // ================= STORY: the camera =================
  const SHOTS = [
    { t: 0, cam: [560, 800, 1.06], dur: 0, drift: [-10, 0, 0.05] },
    { t: EV.idea - 0.35, cam: [330, 700, 1.3], dur: 0.7, drift: [0, -8, 0.03] },
    { t: EV.out - 0.25, cam: [850, 640, 1.2], dur: 0.8, drift: [10, 0, 0.03] },
    { t: EV.enter - 0.3, cam: [560, 790, 1.0], dur: 0.8, drift: [0, -10, 0.05] },
    { t: EV.cupGlow - 0.3, cam: [470, 820, 1.12], dur: 0.7, drift: [10, 0, 0.03] },
  ];
  // ================= KEEP: the camera's motion =================
  function camAt(t) {
    let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t) i++;
    const s = SHOTS[i], end = i + 1 < SHOTS.length ? SHOTS[i + 1].t : END;
    const from = i ? endOf(i - 1) : s.cam, u = s.dur ? smoother((t - s.t) / s.dur) : 1, dr = clamp((t - s.t) / Math.max(0.1, end - s.t), 0, 1);
    return { x: lerp(from[0], s.cam[0], u) + s.drift[0] * dr, y: lerp(from[1], s.cam[1], u) + s.drift[1] * dr, z: lerp(from[2], s.cam[2], u) + s.drift[2] * dr };
  }
  function endOf(i) { const s = SHOTS[i]; return [s.cam[0] + s.drift[0], s.cam[1] + s.drift[1], s.cam[2] + s.drift[2]]; }

  // ================= STORY: the cast =================
  const ABU = { kind: "thobe" }, SC = 0.85;
  const blinkAt = (t, seed) => ((t * 0.29 + seed) % 1) < 0.035;
  const walker = (look, t, keys, scale, seed) => {
    // keys: [[t, x], ...] positions over time; standing poses between moves
    let x = keys[0][1], dir = -1, moving = false, k = 0;
    for (let i = 0; i + 1 < keys.length; i++) {
      const [t0, x0] = keys[i], [t1, x1] = keys[i + 1];
      if (t >= t0 && t < t1) { const u = smoother((t - t0) / (t1 - t0)); x = lerp(x0, x1, u); moving = x0 !== x1; dir = x1 < x0 ? -1 : 1; k = i; break; }
      if (t >= t1) { x = x1; dir = x1 < x0 ? -1 : (x1 > x0 ? 1 : dir); }
    }
    return { x, dir, moving, phase: x / 30 };
  };
  function cast(t) {
    const H = S1.H, out = [];
    // Abu Abdullah behind the counter
    let pose = "idle", prev = "idle", u = 1, expr = "calm";
    const pp = (p0, a, b, e) => { if (t >= a) { prev = pose; pose = p0; u = clamp((t - a) / 0.35, 0, 1); expr = e; } };
    pp("idle", 0, 0, "smile");
    pp("think", EV.walk, 0, "curious");
    pp("shrug", EV.zero - 0.1, 0, "sad");
    pp("think", EV.idea - 0.4, 0, "worried");
    pp("pointUp", EV.idea - 0.05, 0, "surprised");
    pp("clap", EV.cupIn - 0.1, 0, "delighted");
    pp("point", EV.cheap - 0.1, 0, "happy");
    pp("laugh", EV.k25 - 0.1, 0, "delighted");
    pp("wave", EV.cupGlow - 0.1, 0, "warm");
    out.push({ g: "back", look: ABU, st: { x: H.abu.x, y: H.abu.y, dir: 1, pose, prev, u, expr, blink: blinkAt(t, 0.4), t, lwk: 1 / SC, scale: SC, alpha: 1 } });
    // line 1: a man walks up to the door, looks, and walks away
    const T0 = 0, T1 = EV.walk - 0.2, T2 = EV.leave - 0.1, T3 = T2 + 1.6;
    if (t < T3) {
      const w = walker(ABU, t, [[T0, 1100], [T1, 830], [T2, 830], [T3, 1250]]);
      const looking = t >= T1 && t < T2;
      out.push({ g: "street", look: { kind: "thobe", robe: "#E8E2D4" }, st: { x: w.x, y: H.ground, dir: looking ? -1 : w.dir, pose: w.moving ? "walk" : (t > EV.zero ? "shrug" : "think"), prev: w.moving ? "walk" : "walk", u: w.moving ? 1 : clamp((t - T1) / 0.3, 0, 1), gait: w.moving ? "walk" : null, gw: w.moving ? 1 : 0, phase: w.phase, vx: w.moving ? 120 : 0, expr: "curious", blink: blinkAt(t, 0.2), t, lwk: 1 / SC, scale: SC, alpha: 1 } });
    }
    // line 3: people on the street turn to the board and walk in
    const comers = [[{ kind: "abaya" }, 1180, 0.85], [{ kind: "man" }, 1320, 0.85], [{ kind: "kid" }, 1250, 0.55]];
    const c0 = EV.down - 0.6;
    comers.forEach(([look, x0, sc], i) => {
      const a0 = c0 + i * 0.15, s0 = EV.turn - 0.1, e0 = EV.enter - 0.15 + i * 0.12, e1 = e0 + 0.9;
      if (t < a0 || t > e1 + 0.05) return;
      const stopX = 1010 + i * 95;
      const w = walker(look, t, [[a0, x0], [s0, stopX], [e0, stopX], [e1, H.cx1 - 10]]);
      const al = 1 - ramp(t, e1 - 0.25, e1);
      const stopped = !w.moving;
      out.push({ g: "street", look, st: { x: w.x, y: H.ground, dir: stopped ? -1 : w.dir, pose: w.moving ? "walk" : "pointUp", prev: "walk", u: w.moving ? 1 : clamp((t - s0) / 0.3, 0, 1), gait: w.moving ? "walk" : null, gw: w.moving ? 1 : 0, phase: w.phase, vx: w.moving ? 140 : 0, expr: stopped ? "surprised" : "curious", blink: blinkAt(t, 0.3 + i * 0.2), t, lwk: 1 / sc, scale: sc, alpha: al } });
    });
    // line 4: everyone seated on the cushions
    const f0 = EV.full - 0.1;
    if (t >= f0) {
      const looks = [{ kind: "thobe", robe: "#E8E2D4" }, { kind: "abaya" }, { kind: "man" }, { kind: "kid" }];
      H.seats.forEach(([x, dir], i) => {
        const sc = looks[i].kind === "kid" ? 0.5 : 0.72;
        const ex = t > EV.k25 ? "delighted" : "happy";
        out.push({ g: "seated", look: looks[i], st: { x, y: H.ground - 12, dir, pose: t > EV.k25 + 0.1 && i % 2 ? "laugh" : "sit", prev: "sit", u: clamp((t - EV.k25) / 0.35, 0, 1), expr: ex, blink: blinkAt(t, 0.1 + i * 0.23), t, lwk: 1 / sc, scale: sc, alpha: ramp(t, f0, f0 + 0.3) } });
      });
    }
    return out;
  }

  // ================= STORY: the state of the world at t =================
  const AR = K.AR_DIGITS;
  function stateAt(t) {
    const st = { t }, H = S1.H;
    st.signOn = ramp(t, EV.open - 0.05, EV.open + 0.2);
    // the money counter: zero in line 1, climbs in line 4
    const z0 = EV.zero - 0.05;
    let txt = "صفر", pop = bump(t, z0, 0.35), col = "#E2503D";
    const up0 = EV.tickA - 0.05, up1 = EV.k25;
    if (t >= up0) {
      const v = Math.round(25 * smooth((t - up0) / Math.max(0.3, up1 - up0)));
      txt = t >= up1 ? AR("25") + " ألف" : AR(String(v)) + " ألف"; col = t >= up1 ? "#2E8B57" : "#1F1A17"; pop = bump(t, up1 - 0.02, 0.4) + 0.4 * bump(t, EV.month, 0.5);
    }
    const ca = (1 - ramp(t, EV.idea, EV.idea + 0.3)) * ramp(t, 0, 0.01) + ramp(t, EV.full - 0.2, EV.full + 0.2);
    st.counter = { x: 540, y: 150, a: clamp(t < 0.01 ? 1 : ca, 0, 1), text: txt, pop, col };
    // the idea over his head
    st.idea = t >= EV.idea - 0.05 && t < EV.card + 0.2 ? clamp((t - (EV.idea - 0.05)) / 0.3, 0, 1) * (1 - ramp(t, EV.card - 0.1, EV.card + 0.2)) : 0;
    // the card with the tray
    const q0 = EV.card - 0.12, qOut = EV.out - 0.1;
    if (t >= q0 && t < qOut + 0.32) {
      const sIn = backOut(clamp((t - q0) / 0.42, 0, 1), 1.3), sOut = 1 - smooth((t - qOut) / 0.3);
      const pu = (e) => clamp((t - (e - 0.25)) / 0.25, 0, 1);
      st.card = { cx: 540, cy: 470, w: 860, h: 560, s: Math.max(0.02, sIn * (t >= qOut ? lerp(0.25, 1, sOut) : 1)), a: t >= qOut ? sOut : clamp((t - q0) / 0.12, 0, 1),
        parts: [pu(EV.cupIn), pu(EV.datesIn), pu(EV.sweetIn)], tag: clamp((t - (EV.tag - 0.02)) / 0.35, 0, 1), shine: bump(t, EV.shine - 0.05, 0.6) };
    }
    // the price board
    st.down = clamp((t - (EV.down - 0.05)) / 0.45, 0, 1);
    st.boardSwing = bump(t, EV.cheap - 0.05, 0.5);
    const tags = [];
    const zt = clamp((t - (EV.zero - 0.02)) / 0.35, 0, 1) * (1 - ramp(t, slot(2)[0] - 0.1, slot(2)[0] + 0.2));
    if (zt > 0.01) tags.push({ x: 560, y: 820, text: "ولا زبون", u: zt });
    st.cheapA = clamp((t - (EV.cheap - 0.2)) / 0.4, 0, 1);
    st.tags = tags;
    // line 4: trays on the tables, then the two choices
    st.trays = H.tables.map((_, i) => clamp((t - (EV.full - 0.05 + i * 0.12)) / 0.35, 0, 1));
    st.cupA = ramp(t, EV.cupGlow - 0.25, EV.cupGlow);
    st.glowCup = ramp(t, EV.cupGlow - 0.05, EV.cupGlow + 0.2) * (1 - 0.6 * ramp(t, EV.trayGlow - 0.05, EV.trayGlow + 0.2));
    st.glowTray = ramp(t, EV.trayGlow - 0.05, EV.trayGlow + 0.2);
    st.night = 0;
    return st;
  }
  function drawCard(ctx, c) {
    if (!c) return;
    S1.card(ctx, c, (cx, w, h) => {
      cx.fillStyle = "#FFF6E2"; cx.fillRect(-w / 2, -h / 2, w, h);
      if (c.shine > 0.01) S1.glow(cx, 0, 40, 380, c.shine, "255,236,160");
      S1.tray(cx, 0, 150, 2.1, 0, c.parts);
      if (c.tag > 0.01) cx.save(); cx.translate(0, -150); cx.scale(1.7, 1.7); S1.tag(cx, 0, 0, "باكج", c.tag); cx.restore();
    });
  }
  // ================= KEEP: render =================
  let cv = null, ctx = null;
  function mount(canvas) { cv = canvas; ctx = canvas.getContext("2d"); }
  function renderAt(t) {
    t = clamp(t, 0, END);
    const cam = camAt(t), st = stateAt(t), people = cast(t);
    K.S.lw = Math.pow(1 / Math.max(0.3, cam.z), 0.55);
    K.S.tone = st.night > 0.01 ? "night" : ""; K.S.toneK = st.night || 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, view.W, view.H);
    S1.draw(ctx, cam, view, st, (c, g) => { for (const p of people) if (p.g === g) P.draw(c, p.look, p.st); });
    ctx.setTransform(1, 0, 0, 1, 0, 0); K.S.tone = ""; K.S.toneK = 1;
    drawCard(ctx, st.card); S1.counter(ctx, st.counter);
    K.paper(ctx, view, 0.03);
    renderAt.last = { t, cam, st };
  }
  function info(t) { const L = renderAt.last || {}, cam = L.cam || camAt(t); return { t: +t.toFixed(3), cam: { x: +cam.x.toFixed(1), y: +cam.y.toFixed(1), z: +cam.z.toFixed(3) } }; }
  const cues = () => CUES.map((c) => Object.assign({}, c));
  window.Look1 = { mount, renderAt, info, camAt, stateAt, SHOTS, EV, cues, silent: SILENT };
})();
/* English footer: the starting film of look 1 for a new story: the clock keyed to the measured words, the sound events
 * placed by the shared rule at load, one camera shot a line with an eased move and a drift, a person who reacts on
 * each line, the line's key thing landing on its key word, and the render; the STORY parts are replaced with the
 * story's own moments, shots, cast and state. */
