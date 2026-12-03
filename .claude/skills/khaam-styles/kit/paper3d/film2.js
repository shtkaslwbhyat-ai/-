/* «ستايلات خام» — look 2's film: the drawn cast standing in the world3d layer, one shot table keyed to the story's
 * lines and words (never to fixed seconds: a new voice take moves every cut with it).
 *   Film2.mount(glCanvas, outCanvas) → a promise (the world built, the shots timed, the captions placed)
 *   Film2.renderAt(t)                  draws the frame at t (a pure function of t)
 *   Film2.info(t)                      {shot, u, boxes, ...} for the checks
 * Needs: THREE, W3D (kit\world3d), Cast, Figure, Look2World (kit\paper3d), STORY, KhaamCaptions.
 * Cuts land 2 frames before their word; a card of the shared captions moves to the high band when a figure or the
 * shot's subject (the door, the opening, the shaft) would sit under it.
 */
(function () {
  "use strict";
  const T = THREE;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sm = (u) => u * u * (3 - 2 * u);
  function ease(u, k) {
    u = clamp(u, 0, 1);
    switch (k) {
      case "lin": return u;
      case "out": return 1 - (1 - u) * (1 - u);
      case "out3": return 1 - Math.pow(1 - u, 3);
      case "in": return u * u;
      case "io": return sm(u);
      default: return 0.62 * u + 0.38 * sm(u);           // "soft": still moving at both ends, so a cut is in motion
    }
  }
  const lerp = (a, b, k) => a + (b - a) * k;
  const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const add = (a, d) => [a[0] + d[0], a[1] + d[1], a[2] + d[2]];
  const ramp = (t, t0, t1, a, b, e) => lerp(a, b, ease(t1 > t0 ? (t - t0) / (t1 - t0) : t >= t1 ? 1 : 0, e || "io"));
  const q = (t) => Math.round(t * 30) / 30;

  // ---------- the story's times (story2.js: the same table the sound cues read) ----------
  let TM = null, W0, W1, AFTER;

  // the story's cast: an id per person, each a Cast look ("salem", "grandpa") or a look object (cast.js LOOKS)
  const CAST = { salem: "salem", grandpa: "grandpa" };

  let world, L2, gl, out, SH = [], curS = null, warn = [];
  const pant = (t) => (Math.floor(t * 4.5) % 2 ? "hot2" : "hot");   // he pants in the heat

  // ---------- the shots (built once the world exists: they read its anchors); their cuts are in story2.js ----------
  const dropAt = (t, starts) => { let s = -1e9; for (const x of starts) if (x <= t) s = Math.max(s, x); return clamp((t - s) / 1.5, 0, 1); };
  function shots() {
    const A = (n, dx, dy, dz) => { const a = world.anchor(n); return [a[0] + (dx || 0), a[1] + (dy || 0), a[2] + (dz || 0)]; };
    const G = (x, z, dy) => [x, world.set.groundY(x, z) + (dy || 0), z];
    const RC = A("room-center"), DI = A("door-in"), RT = A("roof-tower"), RS = A("roof-sea");
    const TW = world.set.TW || { cx: -3, cz: -2.25 }, ceil = world.set.HERO ? world.set.HERO.ceil : 3.97;
    const HOLE = [TW.cx, ceil, TW.cz];
    const HEAT = { sat: 1.02, contrast: 1.07, tint: [1.08, 0.99, 0.86], haze: 2.2, door: 0.95 };
    const box = (x0, y0, z0, x1, y1, z1) => [[x0, y0, z0], [x1, y1, z1]];
    const DOOR = box(-3.65, 0, -5.1, -2.35, 2.35, -4.9), OPEN = box(-4.45, 6.6, -3.75, -1.55, 10.6, -0.75);
    const NORTH_LOW = box(-4.4, 6.6, -3.75, -1.6, 9.2, -3.55), HOLE_BOX = box(-4.2, ceil - 0.05, -3.45, -1.8, ceil + 0.4, -1.05);
    const salemSitsAt = add(RC, [0.05, 0, 0]);
    const cool = (k) => ({ fall: 14 * k, beam: 0.5 * k, motes: 0.38 * k });
    const sweatStarts = () => [-0.3, AFTER(1, "سنة")];
    const sleeper = () => ({ time: "night", door: 0.95, mattress: { at: add(RC, [0, 0, -0.1]), yaw: 90 },
      fall: 11, fallColor: "#9fbfff", beam: 0.35, beamColor: "#a9c4ff", motes: 0.2, moteSpeed: 0.05, shafts: 0,
      people: [{ id: "salem", at: add(RC, [0, 0.1, -0.1]), lie: { yaw: 0 }, state: { face: "sleep", pose: "lie" } }], focus: "salem" });

    return [
      // ١ «قبل مية سنة صيف الخليج قريب الخمسين»: Salem close on the hot sea front (frame 0 reads at phone size): he
      //   pants, wipes his brow, a drop runs down his cheek; the far sand shimmers
      { id: "1a", f: (t, u) => {
        const s = G(-5.28, -7.17), P = add(s, [0, 0.93, 0]), d = lerp(2.95, 2.45, ease(u)), az = lerp(256, 251, ease(u));
        const a = (az * Math.PI) / 180;
        return Object.assign({ time: "golden" }, HEAT, {
          cam: { pos: [P[0] + d * Math.sin(a), P[1] + 0.05, P[2] + d * Math.cos(a)], target: P, fov: 44 },
          focus: "salem", blurInf: 4.2, mirage: { y0: 850, y1: 1010, amp: 2.4 },
          people: [{ id: "salem", at: s, state: { face: pant(t), pose: "wipe", look: [0.25, 0.06], turn: 0.12, dropT: dropAt(t, sweatStarts()) } }] });
      } },
      // «ولا فيه كهرباء»: the whole old quarter in the haze of the heat, the sea behind it: no wire anywhere
      { id: "1b", f: (t, u) => {
        const sp = world.spot("high"), k = ease(u, "lin");
        // the low sun over the sea glares on the water: no bloom here, and tilted down a little to fill the frame with the
        //   quarter
        const tg = add(sp.target, [0, -9, 0]);
        return Object.assign({ time: "golden" }, HEAT, { haze: 1.5, bloom: 0, exposure: 0.92,
          cam: { pos: L3(sp.pos, L3(sp.pos, tg, 0.08), k), target: tg, fov: lerp(50, 48, k) },
          focusDist: sp.focus, blurInf: 0.5, people: [] });
      } },
      // «بس غرفة وحدة في هالبيت باردة»: from the beach, the majlis door dark and cool; Salem turns to it, and on
      //   «باردة» the cool breath grows and his face lifts
      { id: "1c", f: (t, u) => {
        const s = G(-4.3, -7.6), tb = W0(1, "باردة"), k = ease(u), c = ramp(t, tb - 0.55, tb + 0.2, 0.35, 1);
        const after = t >= tb - 0.03;
        return Object.assign({ time: "golden" }, HEAT, {
          cam: { pos: L3([-4.9, s[1] + 1.3, -11.3], [-4.75, s[1] + 1.31, -10.95], k), target: L3([-3.3, s[1] + 1.42, -5.0], [-3.28, s[1] + 1.38, -5.0], k), fov: 46 },
          focus: "salem", blurInf: 3.4, cool: 9 * c, breath: 0.6 * c, mirage: { y0: 1170, y1: 1290, amp: 2.4 },
          subjects: [DOOR],
          people: [{ id: "salem", at: s, state: after ? { face: "surprised", pose: "stand", look: [0.75, -0.05], turn: 0.3 } : { face: pant(t), pose: "fan", look: [0.7, 0.05], turn: 0.25, dropT: dropAt(t, sweatStarts()) } }] });
      } },

      // ٢ «سالم عمره عشر سنين هارب من الشمس»: he runs along the sea front toward the door; the camera runs with him
      { id: "2a", f: (t, u) => {
        const x = lerp(-8.4, -4.6, u), s = G(x, -6.95), P = add(s, [0, 0.9, 0]);
        return Object.assign({ time: "golden" }, HEAT, { haze: 1.6,
          cam: { pos: add(P, [0.55, 0.22, -3.3]), target: add(P, [0.35, 0.02, 0.5]), fov: 46 },
          focus: "salem", blurInf: 3.6,
          people: [{ id: "salem", at: s, state: { face: pant(t), pose: "run", walk: (x + 8.4) / 1.5, look: [0.6, 0], turn: 0.3 } }] });
      } },
      // «ويدخل الغرفة اللي تحت البرج»: in through the door (the sun turned to az 238 for this shot); exposed for him:
      //   his front in the room's shade with a low warm bounce from the floor, a thin rim, no bloom; his feet on the floor
      { id: "2b", f: (t, u) => {
        const s = L3(add(DI, [0.02, 0, -0.38]), add(DI, [0.2, 0, 0.32]), ease(u, "lin"));
        const cam = L3(add(RC, [1.7, 1.51, 1.2]), add(RC, [1.5, 1.45, 1.0]), ease(u));
        const toC = [cam[0] - s[0], 0, cam[2] - s[2]], l = Math.hypot(toC[0], toC[2]);
        return { time: { el: 21, az: 238 }, door: 0.95, exposure: 0.9, shafts: 0.08, haze: 0.5, bounceK: 0.35, bloom: 0,
          cam: { pos: cam, target: add(s, [0, 0.85, 0]), fov: 50 }, focus: "salem", blurInf: 4.0,
          shadow: { center: add(RC, [0, 1.5, -1.0]), radius: 9 },
          rim: { salem: 0.14 }, contact: { salem: 0.75 },
          fill: { at: [s[0] + (toC[0] / l) * 0.7, s[1] + 0.3, s[2] + (toC[2] / l) * 0.7], color: "#ffb27a", i: 2.6, dist: 2.8 },
          people: [{ id: "salem", at: s, state: { face: pant(t), pose: "walk", walk: (u * 0.72) / 0.8, look: [0.3, 0.1] } }] };
      } },

      // ٣ «وأول ما يقعد يحس هوا بارد ينزل على راسه»: he sits under the opening as «يقعد» ends; the cool air comes down
      //   on «هوا», his cap and hem move; tired, then relief, then surprise
      { id: "3a", f: (t, u) => {
        const tq = AFTER(3, "يقعد"), tf = W0(3, "يحس"), th = W0(3, "هوا"), tb = W0(3, "بارد"), tn = W0(3, "ينزل"), ta = W0(3, "على");
        const face = t < tq ? pant(t) : t < tf ? "hot2" : t < tn ? "relief" : t < ta ? "surprised" : "lookup";
        const k = ramp(t, tf - 0.25, th + 0.1, 0, 1), ty = t < tq ? 1.0 : ramp(t, tq, tq + 0.4, 1.0, 0.84, "out");
        return Object.assign({ time: "golden", exposure: 1.15, shafts: 0.3 }, cool(k), {
          cam: { pos: L3(add(RC, [1.8, 0.78, 1.55]), add(RC, [1.45, 0.66, 1.25]), ease(u)), target: add(RC, [0.05, ty, 0]), fov: 56 },
          focus: "salem", blurInf: 4, shadow: { center: add(RC, [0, 2.0, 0]), radius: 10 },
          fill: { at: add(salemSitsAt, [0.75, 0.35, 0.65]), color: "#ffc08a", i: 0.9, dist: 2.4 },
          people: [{ id: "salem", at: salemSitsAt, state: { face, pose: t < tq ? "stand" : "sit", wind: { s: ramp(t, tf, tb, 0, 0.75), dir: 1, ph: 0.4 } } }] });
      } },
      // «من فوق؟»: his eyes go up to the mouth of the shaft in the ceiling: it glows with the cool air, motes falling
      //   (the tilt starts above the door, so the first frame is already the ceiling)
      { id: "3b", f: (t, u) => {
        const k = ease(u, "out3");
        return Object.assign({ time: "golden", exposure: 1.35, shafts: 0, holeGlow: lerp(0.35, 0.6, k) }, cool(1), { motes: 0.5,
          cam: { pos: L3([-2.55, 0.75, -0.85], [-2.6, 0.8, -0.95], u), target: L3([-2.75, 1.6, -1.4], [HOLE[0], HOLE[1] - 0.05, HOLE[2] - 0.05], k), fov: 68 },
          focus: HOLE, blurInf: 2.0, shadow: { center: add(RC, [0, 2.0, 0]), radius: 10 }, subjects: [HOLE_BOX], people: [] });
      } },

      // ٤ «فوق السطح برج مربع مفتوح من الأربع جهات»: the barjeel on the roof from the sea side, rising up its open faces
      { id: "4a", f: (t, u) => {
        const k = ease(u);
        // from straight over the beach (the line the night shot 9a looks along: no palm in the way)
        return { time: "golden", cam: { pos: L3([-4.9, 5.2, -13.2], [-4.6, 9.4, -12.6], k), target: L3([-3.0, 6.2, -2.25], [-3.0, 8.4, -2.25], k), fov: 44 },
          focus: [TW.cx, lerp(6.2, 8.4, k), TW.cz], blurInf: 1.4, subjects: [OPEN], people: [] };
      } },
      // «اسمه البرجيل»: the grandfather on the roof, proud, pointing up at it (LOOK2 still 4, now moving in)
      { id: "4b", f: (t, u) => {
        const k = ease(u);
        return { time: "golden", cam: { pos: L3(add(RT, [-4.84, 1.7, 7.47]), add(RT, [-4.5, 1.74, 6.9]), k), target: L3(add(RT, [-2.1, 3.2, -0.05]), add(RT, [-2.1, 3.28, -0.05]), k), fov: 58 },
          focus: "grandpa", blurInf: 2.2, shadow: { center: add(RT, [-2.2, 2.5, 1.5]), radius: 12 },
          people: [{ id: "grandpa", at: add(RT, [-1.95, 0, 2.55]), state: { face: "proud", pose: "point", side: "l" } }] };
      } },

      // ٥ «الريح تجي من البحر»: on the roof, the sea wind in the grandfather's ghutra; the cool ribbons come in past him
      { id: "5a", f: (t, u) => {
        const k = ease(u), g = [-3.3, RS[1], -4.55];
        return { time: "golden", fx: { ribbons: 1, ribbonLen: 0.32 },
          cam: { pos: L3([-6.6, RS[1] + 1.65, -3.7], [-6.45, RS[1] + 1.6, -3.8], k), target: L3([-3.0, RS[1] + 1.05, -5.0], [-3.0, RS[1] + 1.1, -5.05], k), fov: 58 },
          focus: "grandpa", blurInf: 2.4, shadow: { center: add(g, [0, 1.5, 0.5]), radius: 9 },
          people: [{ id: "grandpa", at: g, state: { face: "relief", pose: "stand", wind: { s: 0.95, dir: 1, ph: 0 } } }] };
      } },
      // «تضرب في الفتحة اللي قدامها»: the ribbons strike the windward opening
      { id: "5b", f: (t, u) => {
        const k = ease(u);
        return { time: "golden", fx: { ribbons: 1, ribbonLen: 0.34 },
          cam: { pos: L3([-1.9, 7.6, -8.6], [-2.2, 7.75, -7.7], k), target: [-3.0, 7.9, -3.65], fov: lerp(48, 46, k) },
          focus: [-3.0, 8.3, -3.65], blurInf: 1.8, subjects: [NORTH_LOW], people: [] };
      } },
      // «وما لها طريق غير تحت»: inside the shaft, the air turns down into the majlis
      { id: "5c", f: (t, u) => {
        const k = ease(u);
        return { time: "golden", exposure: 1.7, shafts: 0, fx: { ribbons: 1, ribbonLen: 0.36 },
          cam: { pos: L3([-3.0, 8.1, -3.12], [-3.0, 7.35, -3.0], k), target: [-3.05, 0.0, -2.5], fov: 64 },
          // the majlis floor seen down the shaft fills the middle of the frame: the caption goes up on the shaft's walls
          focusDist: 7.8, blurInf: 2.0, capBand: "high", people: [] };
      } },

      // ٦ «داخل البرج جدارين بالعرض يقسمونه»: low in the majlis, looking up past Salem (his head at the bottom of the
      //   frame) to the glowing mouth of the tower over him
      { id: "6a", f: (t, u) => {
        const k = ease(u);
        return Object.assign({ time: "golden", exposure: 1.2, shafts: 0, holeGlow: 0.3, fx: { ribbons: 1, ribbonLen: 0.36 } }, cool(1), {
          cam: { pos: L3(add(RC, [1.45, 0.2, 1.3]), add(RC, [1.38, 0.22, 1.22]), k), target: L3(add(RC, [0.0, 1.6, 0.0]), add(RC, [0.0, 1.66, 0.0]), k), fov: 66 },
          focus: "salem", blurInf: 2.6, shadow: { center: add(RC, [0, 2.0, 0]), radius: 10 }, subjects: [HOLE_BOX],
          fill: { at: add(salemSitsAt, [0.6, 0.75, 0.55]), color: "#fff1e2", i: 0.9, dist: 2.4 },
          people: [{ id: "salem", at: salemSitsAt, state: { face: "lookup", pose: "sit", wind: { s: 0.6, dir: 1, ph: 0.4 } } }] });
      } },
      // «أربع ممرات ممر ينزل فيه الهوا»: up the shaft: the two walls cross into four passages, the air comes down one
      { id: "6b", f: (t, u) => {
        const k = ease(u);
        return Object.assign({ time: "golden", exposure: 1.25, shafts: 0, holeGlow: 0.12, fx: { ribbons: 1, ribbonLen: 0.4 } }, cool(0.7), {
          cam: { pos: L3([-3.45, 0.72, -1.55], [-3.36, 1.45, -1.72], k), target: [-3.0, 8.0, -2.65], fov: lerp(56, 52, k), roll: lerp(0, 0.22, k) },
          focusDist: 4.6, blurInf: 3.0, people: [] });
      } },

      // ٧ «والممرات الثانية يطلع منها الحار»: the grandfather shows it with his hands, one rises on «يطلع»; Salem nods
      { id: "7a", f: (t, u) => {
        const k = ease(u), ty = W0(7, "يطلع");
        return Object.assign({ time: "golden", exposure: 1.2 }, cool(0.45), {
          cam: { pos: L3(add(RC, [2.2, 1.21, 1.95]), add(RC, [2.02, 1.17, 1.72]), k), target: add(RC, [-0.35, 1.24, -0.8]), fov: 49 },
          focus: "grandpa", blurInf: 3.5, shadow: { center: add(RC, [0, 1.5, 0]), radius: 9 },
          people: [{ id: "grandpa", at: add(RC, [-0.68, 0, -0.49]), state: { face: "explain", pose: "explain", k: ramp(t, ty - 0.25, ty + 0.35, 0.12, 1, "out") } },
            { id: "salem", at: add(RC, [0.255, 0, -0.88]), state: { face: "nod", pose: "sit", look: [-0.7, -0.25], tilt: 0.45 + 0.4 * Math.sin(t * 5.2) } }] });
      } },
      // «لأن الريح وهي تلف ورا البرج تسحبه معها»: outside, the warm air leaves the far side, drawn up and away as the
      //   camera goes round the tower
      { id: "7b", f: (t, u) => {
        const k = ease(u);
        // the world's wind that wraps round the tower and closes behind it, and the warm air pulled out of the leeward side
        return { time: "golden", fx: { warm: 1, wrap: 1, ribbonLen: 0.36 },
          cam: { pos: L3([3.2, 12.2, 8.5], [2.0, 12.4, 9.2], k), target: L3([-3.2, 8.4, -2.3], [-3.2, 8.5, -2.2], k), fov: 44 },
          focusDist: 12.6, blurInf: 1.2, subjects: [OPEN], people: [] };
      } },

      // ٨ «وبعضهم يعلق قماش مبلول في الفتحة»: the grandfather on the roof holds up a wet cloth, dripping, to hang it in
      //   the opening (the cloth is drawn, like him)
      { id: "8a", f: (t, u) => {
        const k = ease(u), g = [-2.7, RS[1], -0.35];
        return { time: "golden",
          cam: { pos: L3([-4.0, 5.45, 3.4], [-3.85, 5.4, 3.05], k), target: L3([-2.75, 6.0, -0.7], [-2.75, 6.05, -0.75], k), fov: 56 },
          focus: "grandpa", blurInf: 2.4, shadow: { center: add(g, [0, 1.5, 0.3]), radius: 9 },
          people: [{ id: "grandpa", at: g, state: { face: "proud", pose: "hang", hold: "cloth", look: [0.3, -0.5], wind: { s: 0.35, dir: 1, ph: 0 } } }] };
      } },
      // «فالهوا يبرد أكثر وهو ينزل»: back under the shaft, colder: Salem laughs in it
      { id: "8b", f: (t, u) => {
        const k = ease(u);
        // the cold reads in the light from above and the motes; the column stays faint so his face stays clean
        return { time: "golden", exposure: 1.15, shafts: 0.3, fall: 16, fallColor: "#c4e0ff", beam: 0.22, beamColor: "#b8d8ff", motes: 0.55,
          cam: { pos: L3(add(RC, [-1.55, 0.78, 1.35]), add(RC, [-1.25, 0.7, 1.05]), k), target: add(RC, [0.05, 0.86, 0]), fov: 54 },
          focus: "salem", blurInf: 4, shadow: { center: add(RC, [0, 2.0, 0]), radius: 10 },
          // a soft front fill: the light from straight above lit only the rim of his round face and left its middle grey
          fill: { at: add(salemSitsAt, [-0.57, 0.38, 0.49]), color: "#fff1e2", i: 1.1, dist: 2.4 },
          people: [{ id: "salem", at: salemSitsAt, state: { face: u < 0.55 ? "laugh" : "happy", pose: "sit", wind: { s: 0.95, dir: -1, ph: 1 } } }] };
      } },

      // ٩ «يعني قبل المكيف بمية سنة»: night, the house from the beach: the lit door, the tower against the stars
      { id: "9a", f: (t, u) => {
        const k = ease(u);
        return { time: "night", door: 0.95, stars: 1,
          cam: { pos: L3([-4.1, 1.45, -11.2], [-4.0, 3.0, -11.6], k), target: L3([-2.9, 1.55, -4.6], [-2.95, 5.2, -3.6], k), fov: lerp(40, 44, k) },
          focusDist: 7.5, blurInf: 1.5, subjects: [DOOR], people: [] };
      } },
      // «أجدادنا بنوا مكيف يشتغل بالريح»: Salem asleep under the tower, under his blanket, the night air falling on him
      { id: "9b", f: (t, u) => {
        const k = ease(u);
        return Object.assign(sleeper(), { cam: { pos: L3(add(RC, [0.05, 2.05, 2.1]), add(RC, [0.0, 1.95, 1.85]), k), target: L3(add(RC, [0, 0.2, -0.35]), add(RC, [0, 0.18, -0.3]), k), fov: 52 },
          blurInf: 2.4, shadow: { center: add(RC, [0, 1.0, 0]), radius: 8 } });
      } },
      // «وانت كنت بتنام فوق السطح»: the grandfather on the roof under the stars (LOOK2 still 9b), the camera tilts up
      { id: "9c", f: (t, u) => {
        const k = ease(u);
        return { time: "night", stars: 1, roofLamp: 3.5,
          cam: { pos: add(RT, [-4.3, 1.5, 6.6]), target: L3(add(RT, [-2.1, 2.7, -0.05]), add(RT, [-2.1, 3.45, -0.05]), k), fov: 62 },
          focus: "grandpa", blurInf: 1.4, shadow: { center: add(RT, [-2.2, 2.5, 1.5]), radius: 12 },
          people: [{ id: "grandpa", at: add(RT, [-2.35, 0, 2.55]), state: { face: "lookup", pose: "stand" } }] };
      } },
      // «ولا تحت البرجيل؟»: back to the sleeper under the tower, the camera rising (it ends 0.9 s after the last word)
      { id: "9d", f: (t, u) => {
        const k = ease(u);
        return Object.assign(sleeper(), { cam: { pos: L3(add(RC, [0.05, 1.85, 1.95]), add(RC, [0.0, 2.9, 2.1]), k), target: L3(add(RC, [0, 0.25, -0.3]), add(RC, [0, 0.35, -0.4]), k), fov: lerp(50, 54, k) },
          blurInf: 2.4, shadow: { center: add(RC, [0, 1.0, 0]), radius: 8 } });
      } },
    ];
  }

  // ---------- one frame ----------
  function shotAt(t) {
    let lo = 0, hi = SH.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SH[m].t0 <= t) lo = m; else hi = m - 1; }
    return SH[lo];
  }
  function evalShot(t) {
    const sh = shotAt(t), dur = sh.t1 - sh.t0, u = clamp((t - sh.t0) / dur, 0, 1);
    const S = sh.f(t, u, t - sh.t0, sh);
    S.res = sh.res; S.shot = sh.id; S.u = u;
    return S;
  }
  const V = (a) => new T.Vector3().fromArray(a);
  function setCam(S) {
    const cam = { pos: S.cam.pos, target: S.cam.target, fov: S.cam.fov, roll: S.cam.roll || 0 };
    world.camera.set(cam);
    world.E.camera.updateMatrixWorld(true);
    return cam;
  }
  // the screen boxes of the shown figures and of the shot's subjects, [x0, y0, x1, y1] in frame pixels
  function boxes(S) {
    const cam = world.E.camera, res = [];
    const pr = (p) => { const v = new T.Vector3(p[0], p[1], p[2]).project(cam); return v.z > 1 ? null : [(v.x + 1) * 540, (1 - v.y) * 960]; };
    const bb = (pts, kind, id) => {
      const s = pts.map(pr).filter(Boolean); if (!s.length) return;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of s) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      x0 = clamp(x0, 0, 1080); x1 = clamp(x1, 0, 1080); y0 = clamp(y0, 0, 1920); y1 = clamp(y1, 0, 1920);
      if (x1 - x0 > 2 && y1 - y0 > 2) res.push({ kind, id, b: [x0, y0, x1, y1] });
    };
    for (const p of S.people || []) {
      const f = L2.figs[p.id], at = f.obj.position, H = f.height, Wd = f.width, st = p.state || {};
      if (st.pose === "lie") {
        const yaw = (((p.lie && p.lie.yaw) || 0) * Math.PI) / 180, c = Math.cos(yaw), s = Math.sin(yaw), pts = [];
        for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { const x = a * Wd * 0.8, y = b * H; pts.push([at.x + x * c - y * s, at.y + 0.02, at.z - (x * s + y * c)]); }
        bb(pts, "fig", p.id);
      } else {
        const camP = cam.position, th = Math.atan2(camP.x - at.x, camP.z - at.z), r = [Math.cos(th), 0, -Math.sin(th)];
        const kid = f.rig && f.rig.look && f.rig.look.age === "kid";
        const top = (st.pose === "sit" ? (kid ? 0.64 : 0.68) : kid ? 0.91 : 0.96) * H, hw = 0.46 * Wd, pts = [];
        for (const y of [0, top]) for (const sx of [-1, 1]) pts.push([at.x + r[0] * hw * sx, at.y + y, at.z + r[2] * hw * sx]);
        bb(pts, "fig", p.id);
      }
    }
    for (const [i, B] of (S.subjects || []).entries()) {
      const [a, b] = B, pts = [];
      for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) pts.push([x, y, z]);
      bb(pts, "subject", "s" + i);
    }
    return res;
  }

  function renderAt(t) {
    const S = evalShot(t);
    curS = S;
    L2.place(S);
    const cam = setCam(S);
    const fp = S.focusDist ? null : L2.focusPoint(S);
    const focus = S.focusDist || (fp ? fp.distanceTo(V(cam.pos)) : 4);
    const o = { cam, time: S.time, focus, blurInf: S.blurInf, door: S.door, fx: S.fx || {} };
    for (const k of ["exposure", "ao", "aoRadius", "haze", "hazeFall", "shafts", "shaftHaze", "shaftDist", "bloom", "bloomK", "bloomThr", "grain", "sat", "contrast", "vign", "tint", "maxBlur"]) if (S[k] != null) o[k] = S[k];
    if (S.shadow) o.shadow = { center: S.shadow.center, radius: S.shadow.radius, penumbra: S.shadow.penumbra };
    world.frame(t, o);
    if (S.mirage) {
      S.mirage.skip = boxes(S).filter((x) => x.kind === "fig").map((x) => [x.b[0] - 6, x.b[1] - 6, x.b[2] + 6, x.b[3] + 6]);
      L2.post(out, gl, S, t); out.style.visibility = "visible";
    } else out.style.visibility = "hidden";
    return S;
  }

  // ---------- before the first frame: the shots' times, a fixed texture size per shot, the captions' band ----------
  function prepare() {
    TM = Story2.times(STORY, KhaamCaptions.norm); W0 = TM.W0; W1 = TM.W1; AFTER = TM.AFTER;
    SH = shots().map((s) => { const tm = TM.shots.find((x) => x.id === s.id); if (!tm) throw new Error("film2: shot " + s.id + " has no cut"); return Object.assign({}, s, { t0: tm.t0, t1: tm.t1 }); });
    for (const s of SH) if (s.t1 - s.t0 < 0.45) warn.push(`shot ${s.id} is ${(s.t1 - s.t0).toFixed(2)} s`);
    // a fixed texture size per shot and figure (the largest it reaches on screen), so a push-in never pops
    for (const sh of SH) {
      sh.res = {};
      for (const u of [0, 0.5, 1]) {
        const t = lerp(sh.t0, sh.t1 - 0.001, u), S = sh.f(t, u, t - sh.t0, sh);
        L2.place(S); setCam(S);
        for (const p of S.people || []) sh.res[p.id] = Math.max(sh.res[p.id] || 0, L2.resFor(L2.figs[p.id], world.E.camera));
      }
    }
    // each caption card: low unless a figure or the shot's subject sits under it while it is up, then high
    const cards = STORY.cards, H = 1920, placed = [];
    for (const c of cards) {
      const bx = KhaamCaptions.boxAt(lerp(c.t0, c.t1, 0.5)) || { w: 600, h: 130 };
      const band = (y) => [540 - bx.w / 2 - 16, y * H - bx.h / 2 - 16, 540 + bx.w / 2 + 16, y * H + bx.h / 2 + 16];
      const lowB = band(0.635), highB = band(0.235);
      // a shot may name its band (capBand) where its subject is the whole middle of the frame
      let lowHit = 0, highHit = 0, wantLow = 0, wantHigh = 0;
      for (let i = 0; i < 7; i++) {
        const t = lerp(c.t0 + 0.02, c.t1 - 0.02, i / 6), S = evalShot(t);
        L2.place(S); setCam(S);
        for (const x of boxes(S)) { lowHit += area(x.b, lowB); highHit += area(x.b, highB); }
        if (S.capBand === "high") wantHigh++; else if (S.capBand === "low") wantLow++;
      }
      const lowCost = lowHit + wantHigh * 1e6, highCost = highHit + wantLow * 1e6;
      const where = lowCost <= 0 ? "low" : highCost <= 0 ? "high" : highCost < lowCost ? "high" : "low";
      if (where === "high") KhaamCaptions.place(c.id, "high");
      if (lowHit > 0 && highHit > 0) warn.push(`card ${c.id} overlaps in both bands (low ${Math.round(lowHit)}, high ${Math.round(highHit)})`);
      placed.push({ id: c.id, t0: c.t0, t1: c.t1, where, lowHit: Math.round(lowHit), highHit: Math.round(highHit), text: c.words.map((w) => w.w).join(" ") });
    }
    KhaamCaptions.at(0);
    return placed;
  }
  function area(a, b) { const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? w * h : 0; }

  let placedCards = [];
  function mount(glCanvas, outCanvas, opts) {
    gl = glCanvas; out = outCanvas;
    world = W3D.createWorld(gl, { quality: (opts && opts.quality) || "best" });
    L2 = Look2World.install(world, { cast: CAST });
    placedCards = prepare();
    return world;
  }
  function info(t) {
    const S = curS || evalShot(t);
    return { shot: S.shot, u: +S.u.toFixed(3), boxes: boxes(S).map((x) => ({ kind: x.kind, id: x.id, b: x.b.map(Math.round) })), res: S.res, warn };
  }
  window.Film2 = { mount, renderAt, info, shots: () => SH.map((s) => ({ id: s.id, t0: +s.t0.toFixed(3), t1: +s.t1.toFixed(3), res: s.res })), cards: () => placedCards, warn: () => warn, get world() { return world; } };
})();
/* English footer: the film of look 2 (2D characters in a 3D world) of «ستايلات خام»: 22 shots keyed to the story's lines
 * and words (cuts two frames before their word), each a function of the time that sets the camera, the light, the
 * people's faces and poses, look 2's props and the world's wind; a fixed texture size per shot; the shared caption
 * cards moved to the high band where a figure or the shot's subject would sit under them; a pure function of t. */
