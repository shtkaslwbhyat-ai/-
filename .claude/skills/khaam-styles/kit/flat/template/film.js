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

  // ================= STORY: the events (replace with the story's own moments) =================
  // The starting film gives each line three: the camera moving to its shot, its key thing landing on the key word,
  // and the person's reaction. Rename them, add the story's own (a part locking, a drop falling, a light coming on),
  // and remove what the story does not have.
  const EV = {};
  for (let n = 1; n <= NL; n++) {
    const k = keyOf(n), a = slot(n)[0], pw = k ? prevWord(n, k) : null;
    if (n > 1) EV["cam" + n] = Eany([[a + 0.05, "whoosh"], [LN(n).start - 0.02, "whoosh"]], n % 2 ? "whoosh" : "swish", `the camera moves to line ${n}'s shot`);
    EV["key" + n] = k ? Eany([[W(n, k) - 0.02, "hit"], ...(pw ? [[mid(n, pw) + 0.07, "hit"]] : []), [WE(n, k) + 0.03, "pop"], [mid(n, k), "pop"]], n % 3 === 0 ? "knock" : "thud", `line ${n}'s key thing lands on its word`)
      : Eany([[a + 0.6, "pop"], [LN(n).start + 0.4, "pop"]], "pop", `line ${n}'s thing appears`);
    EV["react" + n] = Eany([[(k ? mid(n, k) : a + 0.9) + 0.06, "tick"], [LN(n).end + 0.05, "tick"], [slot(n)[1] - 0.12, "tick"]], n % 2 ? "tick" : "click", `the person reacts on line ${n}`);
  }
  EV.end = E(ST.words[ST.words.length - 1].t1 + 0.06, "pop", "chime", "the question hangs: the film ends");

  // ================= STORY: the camera (one shot a line: where it looks, a move into it, a slow drift) =================
  // cam: [x, y, zoom] in world units; dur: the move's length; drift: [dx, dy, dzoom] over the shot. Keep the things a
  // line shows above the caption band (screen y 1104-1334) while a caption is up, and nothing still over 2.5 s.
  const SHOTS = [{ t: 0, cam: [540, 883, 1.0], dur: 0, drift: [0, -14, 0.03] }];
  for (let n = 2; n <= NL; n++) SHOTS.push({ t: EV["cam" + n] - 0.3, cam: n % 3 === 0 ? [600, 830, 1.25] : n % 3 === 1 ? [540, 883, 1.0] : [470, 860, 1.12], dur: 0.8, drift: [n % 2 ? 12 : -12, 0, 0.03] });
  // ================= KEEP: the camera's motion =================
  function camAt(t) {
    let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t) i++;
    const s = SHOTS[i], end = i + 1 < SHOTS.length ? SHOTS[i + 1].t : END;
    const from = i ? endOf(i - 1) : s.cam, u = s.dur ? smoother((t - s.t) / s.dur) : 1, dr = clamp((t - s.t) / Math.max(0.1, end - s.t), 0, 1);
    return { x: lerp(from[0], s.cam[0], u) + s.drift[0] * dr, y: lerp(from[1], s.cam[1], u) + s.drift[1] * dr, z: lerp(from[2], s.cam[2], u) + s.drift[2] * dr };
  }
  function endOf(i) { const s = SHOTS[i]; return [s.cam[0] + s.drift[0], s.cam[1] + s.drift[1], s.cam[2] + s.drift[2]]; }

  // ================= STORY: the cast =================
  // People.KINDS: thobe (a man, plain ghutra), elder, boy, grandpa, man (shirt), kid, girl, woman (abaya), hero.
  // People.POSES: idle stand walk run sit point pointUp lookUp think wave wipe shrug reach carry hold give pour clap
  //   laugh shocked jump stumble sitUp sitPointUp sleepFlat ...; People.EXPR: calm happy smile warm curious surprised
  //   worried determined delighted shocked sad sleepy asleep. A pose change eases in over u (0..1) from prev.
  const ONE = { kind: "thobe" }, REACT = ["think", "point", "lookUp", "shrug", "wave", "point", "think", "pointUp", "wave"], FACE = ["curious", "surprised", "smile", "worried", "happy", "curious", "delighted", "warm", "smile"];
  const blinkAt = (t, seed) => ((t * 0.29 + seed) % 1) < 0.035;
  function cast(t) {
    const H = S1.H, n = ST.lines.findIndex((L) => t < L.slot[1]) + 1 || NL, r0 = EV["react" + n] - 0.08;
    let pose = "idle", prev = "idle", u = 1;
    if (t >= r0) { pose = REACT[(n - 1) % REACT.length]; u = clamp((t - r0) / 0.35, 0, 1); }
    return [{ look: ONE, st: { x: H.person.x, y: H.person.y, dir: 1, pose, prev, u, expr: FACE[(n - 1) % FACE.length], blink: blinkAt(t, 0.4), t, lwk: 1, alpha: 1 } }];
  }

  // ================= STORY: the state of the world at t =================
  function stateAt(t) {
    const st = { t };
    st.parts = [];
    for (let n = 1; n <= NL; n++) { const a = EV["key" + n] - 0.2; st.parts.push(clamp((t - a) / 0.45, 0, 1) * (1 - ramp(t, slot(n)[1] - 0.1, slot(n)[1] + 0.3))); }
    st.night = ramp(t, slot(NL)[0], slot(NL)[0] + 0.8) * 0;        // set to 1 for a story that ends at night
    return st;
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
    S1.draw(ctx, cam, view, st, (c) => { for (const p of people) P.draw(c, p.look, p.st); });
    ctx.setTransform(1, 0, 0, 1, 0, 0); K.S.tone = ""; K.S.toneK = 1;
    // STORY: screen-space pieces go here (S1.card(ctx, st.card, inside), S1.gauge(ctx, st.gauge))
    K.paper(ctx, view, 0.03);
    renderAt.last = { t, cam, st };
  }
  function info(t) { const L = renderAt.last || {}, cam = L.cam || camAt(t); return { t: +t.toFixed(3), cam: { x: +cam.x.toFixed(1), y: +cam.y.toFixed(1), z: +cam.z.toFixed(3) }, template: !!S1.TEMPLATE }; }
  const cues = () => CUES.map((c) => Object.assign({}, c));
  window.Look1 = { mount, renderAt, info, camAt, stateAt, SHOTS, EV, cues, silent: SILENT, template: !!S1.TEMPLATE };
})();
/* English footer: the starting film of look 1 for a new story: the clock keyed to the measured words, the sound events
 * placed by the shared rule at load, one camera shot a line with an eased move and a drift, a person who reacts on
 * each line, the line's key thing landing on its key word, and the render; the STORY parts are replaced with the
 * story's own moments, shots, cast and state. */
