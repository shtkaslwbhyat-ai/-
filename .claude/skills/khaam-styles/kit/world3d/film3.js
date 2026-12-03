/* «ستايلات خام» · look 3 «3D كامل» · the film: one camera that never stops, through one place, on the voice's lines.
 * Reads window.STORY (the staged story: lines, words, cards, film_s). Draws the world3d layer for a time t.
 *   Film3.mount(canvas, {quality})   Film3.renderAt(t)   Film3.info(t)   Film3.keys()
 * Path (timed on the line starts in STORY.lines and the measured words; the sample runs on VOICE v2.1):
 *   1 high over the quarter toward the sea, round the tower's west side, down to the beach facing the majlis door
 *   2 behind Salem at walking distance to the threshold, looking into the cool room through the door; he walks in,
 *     stops under the opening and turns to face the door
 *   3 in through the door (its leaves folded back against the wall) to a high three-quarter in front of him as he sits,
 *     his whole figure about 40% of the frame: the cool air comes down onto his head; on «من فوق؟» back out of the
 *     door, the doorway framing him, and up the front between the two beach palms
 *   4 the roof's edge on «السطح», the tower whole above it on «برج مربع», then round its corner: two openings
 *   5 a loop out over the sea, then in with the wind and up over the windward opening
 *   6 straight down over the open top (its roof cut away): the X of the two walls, the four passages, then a slow push
 *     toward the windward passage (never into it) with the cool air going down to Salem far below
 *   7 back up: the warm air rising in the other three passages; higher, the wind wrapping round the tower; over it and
 *     down south with the warm air it drags out
 *   8 on with the wind to the neighbour's barjeel: the wet cloth in its opening, the drops, the air turning a deeper blue
 *   9 back and up over the quarter while the sky turns to dusk, ending on the wide over the sea
 * No camera ever passes through a surface or faces one closer than a metre (tools/camprobe.js checks every frame).
 * Everything is a pure function of t (no clock, seeded noise only).
 */
(function () {
  "use strict";
  const T = THREE, W3D = window.W3D;
  const S = window.STORY;
  const FILM = S.film_s;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const lerpA = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

  // ---------------------------------------------------------------- tracks: Hermite through timed keys (velocity is
  // continuous, so the camera never jerks or stops; a key with stop:true eases to rest)
  function track(keys, field) {
    const K = keys.filter((k) => k[field] != null), n = K.length, ts = K.map((k) => k.t);
    const arr = Array.isArray(K[0][field]), V = K.map((k) => (arr ? k[field] : [k[field]]));
    const M = V.map((v, i) => {
      if (K[i].stop) return v.map(() => 0);
      if (i === 0) return v.map((x, d) => (V[1][d] - x) / (ts[1] - ts[0]));
      if (i === n - 1) return v.map((x, d) => (x - V[n - 2][d]) / (ts[n - 1] - ts[n - 2]));
      const h0 = ts[i] - ts[i - 1], h1 = ts[i + 1] - ts[i];
      return v.map((x, d) => { const s0 = (x - V[i - 1][d]) / h0, s1 = (V[i + 1][d] - x) / h1; return (s0 * h1 + s1 * h0) / (h0 + h1); });
    });
    return (t) => {
      let r;
      if (t <= ts[0]) r = V[0].slice(); else if (t >= ts[n - 1]) r = V[n - 1].slice();
      else {
        let i = 0; while (i < n - 2 && t > ts[i + 1]) i++;
        const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
        const a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, d = u3 - u2;
        r = V[i].map((p0, k) => a * p0 + b * h * M[i][k] + c * V[i + 1][k] + d * h * M[i + 1][k]);
      }
      return arr ? r : r[0];
    };
  }
  // a channel of [t, value] pairs eased between (smoothstep), for the look settings
  function steps(list) {
    return (t) => {
      if (t <= list[0][0]) return list[0][1];
      for (let i = 0; i < list.length - 1; i++) {
        const [t0, v0] = list[i], [t1, v1] = list[i + 1];
        if (t <= t1) { const u = ss(t0, t1, t); return Array.isArray(v0) ? lerpA(v0, v1, u) : lerp(v0, v1, u); }
      }
      return list[list.length - 1][1];
    };
  }

  let world = null, set = null, nb = null, NB = null, CAM = null, keys = null, warn = [];
  const L = (n) => S.lines[n - 1];

  // ---------------------------------------------------------------- the voice's clock
  // every time in this film is a measured word or line of STORY, or a fraction between two of them (never a fixed
  // second), so another take, «أبطأ شوي» or another voice keeps every move on its word:
  //   w(n, "word", k) the word's start in line n (its k-th match)   we(n, "word", k) its end   ls(n) the line's slot start
  //   end() the film's end   mix(a, b, u) a fraction u of the way from time a to time b   on(n, "word", u, k) a fraction u
  //   through the word (0 its start, 1 its end)
  const nrm = (s) => (window.KhaamCaptions && window.KhaamCaptions.norm ? window.KhaamCaptions.norm(s)
    : String(s || "").replace(/[ً-ٰٟـ]/g, "").replace(/[^\p{L}\p{N}]/gu, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي"));
  function word(n, key, k) {
    const nk = nrm(key), ws = S.words.filter((x) => x.line === n);
    let m = ws.filter((x) => nrm(x.raw || x.w) === nk);
    if (!m.length) m = ws.filter((x) => nrm(x.raw || x.w).startsWith(nk));
    if (!m.length) throw new Error("film 3: no word «" + key + "» in line " + n);
    return m[Math.min(k || 0, m.length - 1)];
  }
  const w = (n, key, k) => +word(n, key, k).t0, we = (n, key, k) => +word(n, key, k).t1;
  const ls = (n) => S.lines[n - 1].slot[0], end = () => FILM;
  const mix = (a, b, u) => a + (b - a) * u, on = (n, key, u, k) => mix(w(n, key, k), we(n, key, k), u);

  function buildKeys() {
    const TW = set.TW, cx = TW.cx, cz = TW.cz;
    // the neighbour's barjeel (south): its windward opening, the cloth's middle
    const nz = NB ? NB.nzN : 11.1, nx = NB ? NB.x : -1.5, ncy = NB ? NB.cTop2 - NB.chh2 * 0.5 : 9.4;
    const nTop = nb ? nb.top : 12;
    const t1 = L(2).slot[0], t2 = L(3).slot[0], t3 = L(4).slot[0], t4 = L(5).slot[0], t5 = L(6).slot[0], t6 = L(7).slot[0], t7 = L(8).slot[0], t8 = L(9).slot[0];
    keys = [
      // line 1: the quarter and the sea; round the tower to the beach
      { t: 0.0, p: [-17, 24, 28], g: [-2.5, 8, -10], fov: 48, f: 38, e: 1.0 },
      { t: on(1, "الخليج", 0.7), p: [-15.0, 19.6, 18.6], g: [-3.0, 8.4, -6.0], fov: 47, f: 30 },
      { t: on(1, "فيه", 0.52), p: [-14.5, 14.0, 2.5], g: [-3.0, 7.8, -3.0], fov: 46, f: 14 },
      { t: on(1, "وحدة", 0.51), p: [-17.5, 9.5, -12.5], g: [-3.6, 5.0, -4.5], fov: 46, f: 15 },
      { t: mix(we(1, "هالبيت"), w(1, "باردة"), 0.45), p: [-11.0, 5.0, -16.0], g: [-3.8, 1.3, -5.6], fov: 46, f: 11.5 },
      { t: t1, p: [-7.4, 2.9, -13.5], g: [-3.5, 1.15, -5.2], fov: 45, f: 7.6 },
      // line 2: behind Salem at walking distance (his whole figure 30-45% of the frame) to the threshold; the camera
      // stays outside and looks into the cool room through the door
      { t: on(2, "عشر", 0.62), p: [-4.5, 1.95, -9.6], g: [-3.05, 1.2, -5.0], fov: 45, f: 4.0 },
      { t: on(2, "الشمس", 0.18), p: [-3.4, 1.85, -8.15], g: [-3.0, 1.05, -3.9], fov: 47, f: 3.7 },
      { t: on(2, "ويدخل", 0.92), p: [-3.2, 1.95, -7.1], g: [-3.0, 1.0, -3.4], fov: 50, f: 3.3 },
      { t: on(2, "تحت", 0.65), p: [-3.12, 2.0, -6.75], g: [-3.0, 0.95, -3.1], fov: 50, f: 3.6 },
      { t: t2, p: [-3.08, 2.02, -6.45], g: [-3.0, 0.88, -2.95], fov: 51, f: 3.6 },
      // line 3: in through the door as he turns and sits facing it, to a high three-quarter in front of his right
      // shoulder (his whole figure about 40% of the frame, his face reads): the cool air comes down onto his head; on
      // «من فوق؟» back out of the door, the doorway framing him, then up the front between the two beach palms
      { t: on(3, "يحس", 0.1), p: [-2.96, 1.98, -4.9], g: [-3.0, 0.72, -2.85], fov: 53, f: 2.25 },
      { t: on(3, "هوا", 0.6), p: [-2.62, 2.0, -4.32], g: [-3.0, 0.7, -2.82], fov: 54, f: 1.95 },
      { t: on(3, "بارد", 0.6), p: [-2.2, 2.05, -4.2], g: [-3.0, 0.84, -2.8], fov: 55, f: 2.05 },
      { t: w(3, "على"), p: [-2.05, 2.08, -4.15], g: [-3.0, 0.92, -2.8], fov: 55, f: 2.1 },
      { t: on(3, "راسه", 0.5), p: [-2.45, 2.02, -4.25], g: [-3.0, 0.92, -2.85], fov: 54, f: 1.95 },
      { t: on(3, "من", 0.5), p: [-2.95, 1.98, -4.85], g: [-3.0, 1.0, -2.9], fov: 54, f: 2.3 },
      { t: on(3, "فوق", 0.5), p: [-3.1, 2.25, -6.35], g: [-3.0, 1.35, -3.0], fov: 54, f: 3.6 },
      { t: mix(ls(4), w(4, "فوق"), 0.66), p: [-3.75, 2.95, -8.2], g: [-3.0, 3.2, -3.0], fov: 58, f: 3.3 },
      // line 4: up the front between the two beach palms: the roof's edge with the tower rising on «السطح», the tower
      // whole above the roof on «برج مربع», then round its corner high over the west palm (two openings), back on the
      // diagonal for «اسمه البرجيل»
      { t: on(4, "السطح", 0.25), p: [-5.25, 4.6, -9.1], g: [-3.0, 5.7, -2.7], fov: 56, f: 5.6 },
      { t: w(4, "برج"), p: [-5.5, 5.9, -10.1], g: [-3.0, 7.2, -2.3], fov: 57, f: 8.2 },
      { t: w(4, "مربع"), p: [-5.9, 7.0, -11.0], g: [-3.0, 7.35, -2.25], fov: 52, f: 9.2 },
      { t: on(4, "مفتوح", 0.69), p: [-8.0, 9.8, -10.6], g: [-3.15, 7.5, -2.35], fov: 48, f: 9.6 },
      { t: on(4, "جهات", 0.35), p: [-10.0, 11.0, -9.2], g: [-3.2, 7.3, -2.4], fov: 48, f: 9.8 },
      { t: on(4, "البرجيل", 0.06), p: [-11.2, 11.3, -10.4], g: [-3.1, 7.0, -2.5], fov: 48, f: 11.5 },
      { t: t4, p: [-12.2, 11.4, -12.6], g: [-3.1, 6.6, -2.6], fov: 49, f: 13.5 },
      // line 5: out over the sea, round, and in with the wind; on «وما لها طريق غير تحت» up over its opening
      { t: on(5, "من", 0.87), p: [-11.0, 10.8, -16.4], g: [-3.3, 6.4, -3.2], fov: 50, f: 15 },
      { t: on(5, "في", 0.39), p: [-9.3, 9.8, -18.3], g: [-3.25, 6.9, -3.6], fov: 50, f: 15.5 },
      { t: on(5, "قدامها", 0.47), p: [-6.3, 9.0, -15.6], g: [-3.1, 7.4, -3.6], fov: 52, f: 12 },
      { t: on(5, "لها", 0.78), p: [-4.0, 9.3, -9.8], g: [-3.0, 8.0, -3.4], fov: 52, f: 6.5 },
      { t: w(5, "تحت"), p: [-3.3, 11.4, -6.9], g: [-3.0, 7.6, -2.9], fov: 54, f: 5.0 },
      // line 6: straight down over the open top (its roof cut away, its shadow kept): the two walls cross in an X, the
      // four passages; then a slow push toward the windward one (the camera stays 2.4 m above its walls, never in it)
      // with the cool air going down it to Salem far below
      { t: on(6, "داخل", 0.5), p: [-3.08, 14.2, -4.6], g: [-3.0, 5.8, -2.5], fov: 56, f: 6.0 },
      { t: mix(we(6, "البرج"), w(6, "جدارين"), 0.09), p: [-3.02, 16.0, -3.5], g: [-3.0, 5.0, -2.35], fov: 58, f: 6.0 },
      { t: on(6, "يقسمونه", 0.05), p: [-3.0, 15.2, -3.0], g: [-3.0, 4.5, -2.3], fov: 58, f: 5.3 },
      { t: on(6, "ممرات", 0.18), p: [-3.0, 14.3, -2.95], g: [-3.0, 4.0, -2.5], fov: 58, f: 4.3 },
      { t: on(6, "ممر", 0.42), p: [-3.0, 13.3, -3.05], g: [-3.0, 3.0, -2.95], fov: 57, f: 3.25 },
      { t: on(6, "فيه", 0.03), p: [-3.0, 12.75, -3.05], g: [-3.0, 2.0, -2.95], fov: 56, f: 2.7 },
      { t: t6, p: [-3.0, 12.55, -3.05], g: [-3.0, 1.5, -2.95], fov: 56, f: 2.5, stop: true },
      // line 7: back up from over the windward passage: the warm air rising in the other three; higher, the wind wraps
      // round the tower; over it and down south with the warm air the wind drags out
      { t: on(7, "الثانية", 0.69), p: [-3.0, 13.5, -3.1], g: [-3.0, 3.0, -2.6], fov: 58, f: 3.4 },
      { t: on(7, "الحار", 0.23), p: [-3.0, 15.0, -3.6], g: [-3.0, 4.0, -1.9], fov: 60, f: 5.0 },
      { t: on(7, "الريح", 0.81), p: [-3.0, 18.0, -5.2], g: [-3.0, 5.0, -0.6], fov: 58, f: 9.5 },
      { t: on(7, "ورا", 0.84), p: [-3.0, 17.0, -2.0], g: [-3.0, 5.0, 4.5], fov: 56, f: 11 },
      { t: on(7, "تسحبه", 0.7), p: [-2.85, 13.5, 0.8], g: [-2.2, 7.0, 9.5], fov: 52, f: 9 },
      // line 8: on with the wind to the neighbour's wet cloth; close; the air goes on, cooler, down
      { t: on(8, "وبعضهم", 0.38), p: [-2.6, ncy + 0.35, nz - 8.5], g: [nx - 0.05, ncy, nz + 0.1], fov: 46, f: 8.5 },
      { t: on(8, "قماش", 0.33), p: [-2.3, ncy + 0.3, nz - 5.6], g: [nx, ncy - 0.05, nz + 0.1], fov: 45, f: 5.6 },
      { t: on(8, "الفتحة", 0.79), p: [-2.15, ncy + 0.25, nz - 4.3], g: [nx, ncy - 0.2, nz + 0.1], fov: 44, f: 4.3 },
      { t: on(8, "يبرد", 0.86), p: [-2.0, ncy + 0.2, nz - 3.3], g: [nx, ncy - 0.55, nz + 0.2], fov: 44, f: 3.35 },
      // line 9: back and up over the quarter into dusk, ending on the wide over the sea
      { t: on(9, "يعني", 0.53), p: [-2.1, ncy + 0.5, nz - 3.6], g: [nx, ncy - 0.5, nz + 0.3], fov: 45, f: 3.6 },
      { t: on(9, "بمية", 0.69), p: [-2.6, Math.max(12.6, nTop + 1.2), nz - 8.0], g: [nx, ncy - 0.5, nz], fov: 49, f: 8 },
      { t: on(9, "مكيف", 0.08), p: [-5.2, 15.0, -5.6], g: [-1.0, 6.5, 4.0], fov: 50, f: 16 },
      { t: w(9, "بتنام"), p: [-12.8, 16.0, -25.0], g: [1.5, 6.2, 3.2], fov: 50, f: 34 },
      { t: on(9, "البرجيل", 0.51), p: [-20.4, 15.2, -40.6], g: [2.8, 6.0, 3.0], fov: 50, f: 44 },
      { t: FILM, p: [-22, 15, -44], g: [3, 6, 3], fov: 50, f: 46, e: 1.0, stop: true },
    ];
    CAM = { p: track(keys, "p"), g: track(keys, "g"), fov: track(keys, "fov"), f: track(keys, "f") };
    // exposure: its own keys (it is not on every camera key)
    CAM.e = steps([[0, 1.0], [we(2, "الشمس"), 1.0], [on(2, "تحت", 0.85), 1.08], [on(3, "يقعد", 0.49), 1.12], [on(3, "من", 0.44), 1.12], [on(4, "فوق", 0.56), 1.0], [on(5, "تحت", 0.98), 1.0], [on(6, "البرج", 0.68), 1.06], [on(6, "ممر", 0.08), 1.06], [on(6, "ينزل", 0.89), 1.1], [on(7, "والممرات", 0.24), 1.1], [on(7, "الثانية", 0.93), 1.06], [on(7, "الحار", 0.82), 1.0], [FILM, 1.0]]);
  }

  // ---------------------------------------------------------------- the look along the film (hot outside, cool inside)
  const HOT = { tint: [1.085, 0.995, 0.86], shadowTone: [1.0, 0.95, 0.96], highTone: [1.07, 1.0, 0.88], sat: 1.09, contrast: 1.07, bloomK: 0.17, bloomThr: 1.1 };
  const COOL = { tint: [0.97, 1.0, 1.04], shadowTone: [0.86, 0.97, 1.12], highTone: [1.0, 1.0, 1.01], sat: 1.12, contrast: 1.06, bloomK: 0.1, bloomThr: 1.55 };
  const WARM = { tint: [1.05, 0.995, 0.9], shadowTone: [0.97, 0.96, 1.0], highTone: [1.05, 1.0, 0.92], sat: 1.07, contrast: 1.06, bloomK: 0.14, bloomThr: 1.25 };
  const mixLook = (a, b, u) => { const o = {}; for (const k of Object.keys(a)) o[k] = Array.isArray(a[k]) ? lerpA(a[k], b[k], u) : lerp(a[k], b[k], u); return o; };
  // 0 = hot, 1 = cool, 2 = warm (outside later in the film); the blend between neighbouring states (1.6 over the
  // windward passage: a little cool from it, the sunlit X keeps most of the warm)
  const LOOKS = [HOT, COOL, WARM];
  const lookAt = steps([[0, 0], [on(2, "ويدخل", 0.3), 0], [on(2, "تحت", 0.44), 1], [on(3, "فوق", 0.16), 1], [on(4, "السطح", 0.4), 2], [mix(we(6, "ممرات"), w(6, "ممر"), 0.1), 2], [on(6, "ينزل", 0.4), 1.6], [on(7, "والممرات", 0.4), 1.6], [mix(we(7, "الثانية"), w(7, "يطلع"), 0.78), 2], [FILM, 2]]);
  function look(t) {
    const v = lookAt(t), i = Math.floor(clamp(v, 0, 1.999)), u = v - i;
    // between 1 and 2 the order is cool → warm; between 0 and 1 hot → cool
    return mixLook(LOOKS[i], LOOKS[i + 1], u);
  }
  // the hot air's shimmer over the beach, the warm wake behind the tower, and the lens blur of the far background
  const HZ = {
    beach: [on(1, "باردة", 0.84), on(2, "سالم", 0.79), on(2, "ويدخل", 0.45), on(2, "اللي", 0.03)],
    wake: [on(7, "لأن", 0.24), on(7, "تلف", 0.4), on(8, "الفتحة", 0.4), on(8, "أكثر", 0.64)],
    blur: [on(1, "كهرباء", 0.82), on(2, "سالم", 0.04), on(9, "أجدادنا", 0.31)],
  };
  const shimAt = steps([[0, 1.0], [on(2, "الشمس", 0.67), 1.0], [on(2, "الغرفة", 0.08), 0], [on(3, "فوق", 0.55), 0], [on(4, "السطح", 0.61), 0.5], [on(5, "تحت", 0.19), 0.45], [on(6, "داخل", 0.2), 0], [mix(we(7, "البرج"), w(7, "تسحبه"), 0.17), 0], [on(7, "معها", 0.18), 0.45], [on(9, "المكيف", 0.07), 0.4], [on(9, "أجدادنا", 0.31), 0], [FILM, 0]]);
  const fxAt = {
    ribbons: steps([[0, 0], [on(3, "يقعد", 0.14), 0], [on(3, "يحس", 0.67), 1.5], [on(3, "فوق", 0.55), 1.5], [on(4, "السطح", 0.2), 0.35], [on(4, "البرجيل", 0.45), 0.35], [on(5, "الريح", 0.45), 1.0], [on(7, "والممرات", 0.4), 1.0], [on(7, "منها", 0.4), 0.75], [on(7, "تسحبه", 0.07), 0.55], [mix(we(8, "وبعضهم"), w(8, "يعلق"), 0.2), 0.3], [on(8, "ينزل", 0.58), 0.3], [on(9, "المكيف", 0.78), 0], [FILM, 0]]),
    warm: steps([[0, 0], [on(6, "ينزل", 0.89), 0], [on(7, "والممرات", 0.24), 1.0], [on(8, "وبعضهم", 0.39), 1.0], [on(8, "مبلول", 0.37), 0.45], [on(9, "المكيف", 0.24), 0], [FILM, 0]]),
    wrap: steps([[0, 0], [on(7, "يطلع", 0.7), 0], [on(7, "لأن", 0.87), 1.0], [on(8, "قماش", 0.33), 1.0], [on(8, "أكثر", 0.64), 0.5], [on(9, "بمية", 0.19), 0], [FILM, 0]]),
    clothAir: steps([[0, 0], [on(7, "البرج", 0.48), 0], [on(8, "وبعضهم", 0.08), 1.0], [on(9, "قبل", 0.32), 1.0], [on(9, "سنة", 0.18), 0], [FILM, 0]]),
    beam: steps([[0, 0], [on(1, "وحدة", 0.76), 0], [on(1, "هالبيت", 0.95), 1.3], [on(2, "هارب", 0.15), 1.3], [on(2, "الغرفة", 0.7), 0.75], [on(3, "فوق", 0.03), 0.75], [on(4, "السطح", 0.2), 0.2], [on(6, "أربع", 0.19), 0.2], [on(6, "ممر", 0.98), 1.0], [on(7, "يطلع", 0.2), 1.0], [on(7, "الحار", 0.82), 0.2], [FILM, 0.2]]),
    beamMotes: steps([[0, 0], [on(2, "الشمس", 0.34), 0.4], [on(2, "اللي", 0.53), 1.0], [on(3, "فوق", 0.03), 1.0], [on(4, "فوق", 0.56), 0], [on(6, "ممرات", 0.81), 0], [on(6, "ينزل", 0.4), 1.0], [on(7, "الثانية", 0.44), 1.0], [on(7, "يطلع", 0.7), 0], [FILM, 0]]),
    motes: steps([[0, 0], [on(2, "سنين", 0.73), 0.6], [on(2, "ويدخل", 0.45), 1.0], [on(3, "وأول", 0.36), 0.5], [on(3, "بارد", 0.23), 0.25], [FILM, 0.25]]),
    cloth2: steps([[0, 0], [on(7, "ورا", 0.84), 0], [on(7, "البرج", 0.2), 1], [FILM, 1]]),
    len: steps([[0, 0.42], [on(4, "البرجيل", 0.45), 0.42], [on(5, "الريح", 0.7), 0.34], [on(6, "داخل", 0.2), 0.36], [on(6, "جدارين", 0.24), 0.5], [on(7, "والممرات", 0.08), 0.5], [on(7, "يطلع", 0.2), 0.42], [FILM, 0.42]]),
  };
  const shaftK = steps([[0, 1.0], [on(1, "وحدة", 0.76), 1.0], [on(1, "هالبيت", 0.95), 3.2], [on(2, "سنين", 0.73), 3.2], [on(2, "اللي", 0.53), 1.45], [on(3, "فوق", 0.03), 1.45], [on(4, "السطح", 0.2), 1.0], [on(6, "ممرات", 0.6), 1.0], [on(6, "ينزل", 0.4), 1.7], [on(7, "الثانية", 0.44), 1.7], [on(7, "منها", 0.4), 1.0], [FILM, 1.0]]);
  // the room's cool fill: a blue glow seen from the beach, then a cool white light just inside the door, high, that keeps
  // Salem's thobe white in the shade while the camera is with him
  const coolFill = steps([[0, 0], [on(1, "وحدة", 0.26), 0], [on(1, "هالبيت", 0.81), 20], [on(2, "سنين", 0.49), 20], [on(2, "الشمس", 0.5), 7], [on(3, "فوق", 0.03), 7], [on(4, "فوق", 0.56), 0], [FILM, 0]]);
  const coolFillCol = steps([[0, [0.44, 0.66, 1.0]], [on(2, "سنين", 0.49), [0.44, 0.66, 1.0]], [on(2, "الشمس", 0.5), [0.8, 0.9, 1.0]], [FILM, [0.8, 0.9, 1.0]]]);
  const FILL_AT = [-2.6, 2.7, -4.35];
  const bounceK = steps([[0, 1.0], [on(2, "ويدخل", 0.45), 1.0], [on(2, "البرج", 0.2), 0.7], [on(3, "فوق", 0.03), 0.7], [on(4, "السطح", 0.2), 1.0], [on(6, "ممرات", 0.6), 1.0], [on(6, "ينزل", 0.4), 0.7], [on(7, "الثانية", 0.44), 0.7], [on(7, "منها", 0.4), 1.0], [FILM, 1.0]]);
  // the sun shafts' dust reads as stars against the dark windward passage: held a little lower while the camera looks
  // down it
  const shaftsAt = steps([[0, 1.0], [on(6, "ممرات", 0.39), 1.0], [on(6, "ممر", 0.31), 0.8], [on(7, "الثانية", 0.44), 0.8], [on(7, "يطلع", 0.7), 1.0], [FILM, 1.0]]);
  // the hero tower's roof is cut away while the camera looks down into its shafts (lines 6 and 7); it is out of sight
  // from below the cornice when it goes, and behind the camera when it comes back
  const CAP = [on(5, "وما", 0.44), mix(we(8, "وبعضهم"), w(8, "يعلق"), 0.2)];
  const capOffAt = (t) => t > CAP[0] && t < CAP[1];
  const DUSK = [on(9, "قبل", 0.74), on(9, "السطح", 0.49)];
  const duskU = (t) => ss(DUSK[0], DUSK[1], t);

  // ---------------------------------------------------------------- the people
  // Salem runs down the lane to the beach, along the front to the door, walks in, stops under the windward passage
  // (0.85 m in from the tower's north face, where its cool air falls), turns to face the door and sits
  const SAL = [ // [t, x, z]
    [on(1, "صيف", 0.55), -7.7, 2.0], [w(1, "في"), -7.6, -6.35], [on(1, "هالبيت", 0.52), -7.0, -6.75], [on(2, "عمره", 0.02), -3.25, -6.6],
    [on(2, "عشر", 0.45), -3.0, -6.0], [on(2, "هارب", 0.31), -3.0, -4.9], [on(2, "ويدخل", 0.3), -3.0, -3.95], [on(2, "تحت", 0.44), -3.0, -3.05],
    [mix(ls(3), w(3, "وأول"), 0.39), -3.0, -2.8],
  ];
  const salPos = track(SAL.map(([t, x, z]) => ({ t, v: [x, z] })), "v");
  const SAL0 = SAL[0][0], SAL1 = SAL[SAL.length - 1][0];
  // his moments: he stops, turns to face the door (one step), crouches and sits on «يقعد», glances, feels the air,
  // looks up at «ينزل», down again, up at the camera far above on «ينزل فيه الهوا»; the bounce card's fill on his
  // thobe from the doorway on; the grandfather on the roof at the end
  const SM = {
    stops: on(2, "البرج", 0.5), turn: [on(2, "البرج", 0.62), on(3, "وأول", 0.9)], sit: [on(3, "ما", 0.21), mix(we(3, "يقعد"), w(3, "يحس"), 0.25)],
    fill: [on(2, "هارب", 0.2), on(2, "الشمس", 0.3)],
    glance: [on(3, "يقعد", 0.83), on(3, "هوا", 0.29)], air: [mix(we(3, "يقعد"), w(3, "يحس"), 0.62), on(3, "بارد", 0.23)],
    calm: [on(7, "ورا", 0.84), on(7, "معها", 0.18)], look: [on(3, "ينزل", 0.06), on(3, "من", 0.44)],
    down: [on(6, "أربع", 0.19), on(6, "ممر", 0.53)], up: [on(6, "ممر", 0.98), on(6, "الهوا", 0.45)],
    gone: on(9, "يعني", 0.49), grandpa: on(9, "المكيف", 0.24),
  };
  // cumulative distance for the step cycle
  const SAL_D = (() => { const out = []; let d = 0, prev = null; for (let i = 0; i <= 420; i++) { const t = SAL0 + (i / 420) * (SAL1 - SAL0), p = salPos(t); if (prev) d += Math.hypot(p[0] - prev[0], p[1] - prev[1]); out.push([t, d]); prev = p; } return out; })();
  const salDist = (t) => { if (t <= SAL_D[0][0]) return 0; for (let i = 1; i < SAL_D.length; i++) if (t <= SAL_D[i][0]) { const [ta, da] = SAL_D[i - 1], [tb, db] = SAL_D[i]; return da + (db - da) * (t - ta) / (tb - ta); } return SAL_D[SAL_D.length - 1][1]; };
  function salem(t) {
    const P = world.people.salem;
    if (t < SAL0 || t > SM.gone) { P.obj.visible = false; return; }
    P.obj.visible = true;
    const p = salPos(t), q = salPos(Math.min(SAL1, t + 0.08));
    let face = Math.atan2(q[0] - p[0], q[1] - p[1]);
    const moving = t < SM.stops, turnU = ss(SM.turn[0], SM.turn[1], t);
    // he walks in facing south; stopped under the opening he turns (one step) to face the door, north, and the breeze
    if (!moving || Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.004) face = Math.PI * turnU;
    // then he sits right after «يقعد» (the sound of his thobe settling is on that word's edge)
    const crouch = ss(SM.sit[0], SM.sit[1], t), seated = t >= SM.sit[1];
    const lookUp = ss(SM.look[0], SM.look[1], t) * (1 - ss(SM.down[0], SM.down[1], t)) + ss(SM.up[0], SM.up[1], t) * 0.6;
    const air = ss(SM.air[0], SM.air[1], t) * (1 - ss(SM.calm[0], SM.calm[1], t));
    P.set({ at: [p[0], seated ? 0.06 : 0.0, p[1]], face, pose: seated ? "sit" : "walk", crouch: seated ? 0 : crouch, phase: salDist(t) / 1.25 + 0.5 * turnU,
      look: [0, -0.62 * lookUp + 0.12 * (1 - lookUp) * ss(SM.glance[0], SM.glance[1], t)], wind: 0.75 * air, windDir: [0.05, 0.35], t,
      fill: ss(SM.fill[0], SM.fill[1], t) });
  }
  function grandpa(t) {
    const P = world.people.grandpa;
    P.obj.visible = t > SM.grandpa;
    if (P.obj.visible) P.set({ at: [3.0, set.HERO.roof, -4.55], face: Math.PI - 0.5, pose: "stand", wind: 0.4 * (1 - duskU(t)), windDir: [0.3, 0.8], t });
  }

  // ---------------------------------------------------------------- one frame
  const _d = new T.Vector3();
  function viewAt(t) {
    const pos = CAM.p(t), tgt = CAM.g(t), fov = CAM.fov(t), f = CAM.f(t);
    _d.set(tgt[0] - pos[0], tgt[1] - pos[1], tgt[2] - pos[2]).normalize();
    // near-vertical looks keep the frame's top on the side the camera travels toward: south when looking down, north
    // when looking up. Only past ~58 degrees: a diagonal look at a shallower angle keeps +y, so the picture never rolls
    const dn = ss(0.85, 0.98, -_d.y), upk = ss(0.85, 0.98, _d.y);
    const up = new T.Vector3(0, 1, 0).lerp(new T.Vector3(0, 0, 1), dn).lerp(new T.Vector3(0, 0, -1), upk).normalize();
    const lk = look(t), du = duskU(t);
    const hz = [];
    const k7 = ss(HZ.wake[0], HZ.wake[1], t) * (1 - ss(HZ.wake[2], HZ.wake[3], t));
    // the warm air's shimmer where the wind drags it out behind the tower (none over the open top: it would blur the X)
    if (k7 > 0) { const b = set.barjeel; hz.push({ c: [b.cx, (b.yO0 + b.yO1) / 2 + 0.8, b.cz + b.S / 2 + 1.4], r: 2.2, k: 1.25 * k7 }); }
    const k1 = ss(HZ.beach[0], HZ.beach[1], t) * (1 - ss(HZ.beach[2], HZ.beach[3], t)); // hot air over the beach in front of the door
    if (k1 > 0) hz.push({ c: [-3.0, 0.9, -7.4], r: 3.2, k: 0.55 * k1 });
    const tgtV = new T.Vector3(...tgt);
    const shC = [tgtV.x * 0.5 + pos[0] * 0.5, 2, tgtV.z * 0.5 + pos[2] * 0.5];
    return {
      cam: { pos, target: tgt, fov, up: up.toArray(), focus: Math.max(0.6, f), blurInf: t < HZ.blur[1] ? 0.7 + ss(HZ.blur[0], HZ.blur[1], t) * 1.6 : t > HZ.blur[2] ? 0.6 : 2.2, exposure: CAM.e(t) },
      time: "golden", mixTo: du > 0 ? "dusk" : null, u: du,
      focus: Math.max(0.6, f), exposure: CAM.e(t),
      tint: lk.tint, shadowTone: lk.shadowTone, highTone: lk.highTone, sat: lk.sat, contrast: lk.contrast, bloomK: lk.bloomK, bloomThr: lk.bloomThr,
      shim: shimAt(t) * (1 - du), hz,
      shaftK: shaftK(t), shaftCol: [0.75, 0.88, 1.0], bounceK: bounceK(t), coolFill: coolFill(t), coolFillCol: coolFillCol(t), coolFillPos: FILL_AT, shafts: shaftsAt(t),
      capOff: capOffAt(t),
      fx: { ribbons: fxAt.ribbons(t), warm: fxAt.warm(t), wrap: fxAt.wrap(t), clothAir: fxAt.clothAir(t), beam: fxAt.beam(t), beamMotes: fxAt.beamMotes(t), motes: fxAt.motes(t), cloth2: fxAt.cloth2(t), ribbonLen: fxAt.len(t) },
      shadow: { center: shC, radius: 40 },
      door: 1.5, // the majlis door's leaves folded back against the wall: the camera comes in and out between them
    };
  }

  function renderAt(t) {
    t = clamp(t, 0, FILM);
    salem(t); grandpa(t);
    world.frame(t, viewAt(t));
  }

  function mount(canvas, opts) {
    world = W3D.createWorld(canvas, { quality: (opts && opts.quality) || "best" });
    set = world.set; nb = world.wind ? world.wind.neighbour : null; NB = world.wind ? world.wind.nbCloth : null;
    if (!nb) warn.push("no neighbour barjeel found for line 8");
    buildKeys();
    // a camera key inside a solid (a wall, a door leaf, the tower, a house, a palm, the ground: world.solidAt, README §
    // Where the camera can go) is named in warn, on the page's console and in shoot-page's ready line, before any frame;
    // between the keys the probe (tools/shoot-page.mjs --probe) checks every triangle
    if (world.solidAt) for (const k of keys) {
      const hit = world.solidAt(k.p, { door: viewAt(k.t).door });
      if (hit) { const m = "camera key at " + k.t.toFixed(2) + " s [" + k.p.join(", ") + "] is inside " + hit; warn.push(m); console.warn(m); }
    }
    // captions: a card whose subject sits in the low band goes up for the whole card
    for (const id of HIGH) KhaamCaptions.place(id, "high");
    renderAt(0);
  }
  // the cards that go to the top band (their picture's subject is in the low band): set after looking at every card
  const HIGH = ["c6", "c7", "c8", "c9", "c10", "c11", "c12", "c25", "c26", "c27", "c28"];

  function info(t) {
    const p = CAM.p(t), g = CAM.g(t);
    let line = 1; for (const l of S.lines) if (t >= l.slot[0]) line = l.n;
    return { line, cam: p.map((v) => +v.toFixed(2)), target: g.map((v) => +v.toFixed(2)), fov: +CAM.fov(t).toFixed(1) };
  }

  // pose(t): the people only, no drawing (the camera-in-prop check walks the film with it)
  const pose = (t) => { t = clamp(t, 0, FILM); salem(t); grandpa(t); };
  window.Film3 = { mount, renderAt, info, pose, keys: () => keys, warn: () => warn, view: viewAt, get world() { return world; } };
})();
/* English footer: look 3's film for «ستايلات خام»: the world3d layer seeked frame by frame along one continuous camera
 * (Hermite-timed keys on the measured lines of VOICE v2.1): the quarter, the beach and the door, the cool room, up the
 * windward shaft and out, a loop over the sea and in with the wind, down the shaft, the warm air out of the leeward
 * passages, the neighbour's wet cloth, and the pull-back into dusk; hot grade and shimmer outside, cool light inside. */
