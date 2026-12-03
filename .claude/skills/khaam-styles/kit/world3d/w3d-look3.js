/* «ستايلات خام» · world3d · look 3 «3D كامل»: the named views (the LOOK3 stills, tests) and the moving test's camera
 * path. A view returns the options for world.frame(t, o) and places the people for that moment.
 *   W3D.Look3.install(world) · W3D.Look3.view(world, name, t) → frame options · W3D.Look3.names()
 */
(function () {
  "use strict";
  const T = THREE, W3D = window.W3D;
  const VIEWS = {};
  const EASE = {
    inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    out: (x) => 1 - Math.pow(1 - x, 3),
    sine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
  };

  // ---- people helpers: hide everyone, then place who the view needs
  function people(world, list) {
    const P = world.people || {};
    for (const k of Object.keys(P)) P[k].obj.visible = false;
    for (const [who, st] of list || []) { const p = P[who]; if (!p) continue; p.obj.visible = true; p.set(st); }
  }

  // ---- the six LOOK3 stills (lines 1, 2, 3, 4, 6, 9 of STORY.md)
  VIEWS["line1-high"] = (world, t) => { // high over the quarter, the sea behind in haze, the house with the square tower
    people(world, [["salem", { at: [-7.6, 0, 2.4], face: Math.PI, pose: "walk", phase: (t * 0.9) % 1, t }]]);
    return { cam: { pos: [-17, 24, 28], target: [-2.5, 8, -10], fov: 48 }, time: "golden", focus: 38, blurInf: 0.6, shadow: { center: [-5, 0, -2], radius: 40 } };
  };
  VIEWS["line2-doorway"] = (world, t) => { // Salem at the majlis door, the room shaded ahead of him
    people(world, [["salem", { at: [-3.1, 0, -5.55], face: 0.12, pose: "walk", phase: 0.3, look: [0.25, 0.0], t }]]);
    return { cam: { pos: [-4.7, 1.2, -8.4], target: [-2.85, 1.2, -4.0], fov: 48 }, time: "golden", focus: 3.2, blurInf: 4.5, fx: { motes: 1 }, shadow: { center: [-3, 1, -4.8], radius: 7 }, door: 0.92 };
  };
  VIEWS["line3-room-up"] = (world, t) => { // from Salem up to the opening in the ceiling: the start of the tower from below
    // the camera sits low by the door and looks past Salem's upturned face to the opening and up the shaft
    people(world, [["salem", { at: [-3.0, 0.06, -2.3], face: 1.71, pose: "sit", look: [0.15, -0.5], wind: 0.6, windDir: [0.1, 0.5], t }]]);
    return { cam: { pos: [-0.85, 0.6, -2.6], target: [-3.6, 2.8, -2.2], fov: 78 }, time: "golden", focus: 2.6, blurInf: 1.2, exposure: 1.15, fx: { ribbons: 0.9, motes: 1, ribbonLen: 0.45 }, shadow: { center: [-3, 2, -2.4], radius: 7 } };
  };
  VIEWS["line4-tower"] = (world, t) => { // the whole tower from the west-south-west: two of its four openings, the roof, the palm and the sea
    people(world, []);
    return { cam: { pos: [-15, 12.5, 8], target: [-1.5, 7.4, -6], fov: 50 }, time: "golden", focus: 17, blurInf: 1.2, fx: { ribbons: 1, warm: 1, ribbonLen: 0.4 }, shadow: { center: [-3, 6, -3], radius: 16 } };
  };
  VIEWS["line4-south"] = (world, t) => { // the first framing of line 4: from the south, the tower against the sea
    people(world, []);
    return { cam: { pos: [-6.37, 13, 10.3], target: [-1.34, 8.16, -8.45], fov: 50 }, time: "golden", focus: 13.5, blurInf: 1.2, exposure: 0.94, contrast: 1.08, fx: { ribbons: 1, warm: 1, ribbonLen: 0.4 }, shadow: { center: [-3, 6, -3], radius: 16 } };
  };
  VIEWS["line6-shaft"] = (world, t) => { // inside the windward shaft, the air ribbons diving down
    people(world, [["salem", { at: [-3.4, 0.06, -3.0], face: 0.55, pose: "sit", look: [0, -0.8], wind: 0.7, windDir: [0.2, 0.6], t }]]);
    return { cam: { pos: [-3.0, 7.25, -3.22], target: [-3.0, 3.9, -2.8], fov: 70, up: [0, 0, 1] }, time: "golden", focus: 2.6, blurInf: 2.0, exposure: 1.25, fx: { ribbons: 1, ribbonLen: 0.6 }, shadow: { center: [-3, 6, -2.3], radius: 6 } };
  };
  VIEWS["line9-dusk"] = (world, t) => { // the wide at dusk: the camera has risen out of the quarter
    // high over the sea, looking back at the quarter in the blue of dusk: lit windows, lanterns by the doors and on the roofs
    people(world, [["grandpa", { at: [3.0, 4.3, -4.55], face: Math.PI - 0.5, pose: "stand", t }]]);
    return { cam: { pos: [-22, 15, -44], target: [3, 6, 3], fov: 50 }, time: "dusk", focus: 46, blurInf: 0.5, fx: { warm: 0.0 }, shadow: { center: [-4, 0, -6], radius: 40 } };
  };

  // ---- the moving test (lines 5 to 6): over the sea, following the wind into the windward opening, down the shaft,
  // out over Salem in the majlis. One camera that never stops.
  const PATH = [ // [t, pos, target]
    [0.0, [-6.2, 8.9, -19.5], [-3.0, 8.1, -3.6]],
    [2.2, [-4.4, 8.4, -11.0], [-3.0, 8.0, -3.6]],
    [3.6, [-3.25, 8.0, -6.0], [-3.0, 7.85, -2.6]],
    [4.6, [-3.02, 7.98, -3.95], [-3.0, 6.6, -2.95]],
    [5.6, [-3.0, 6.9, -3.3], [-3.02, 3.0, -2.8]],
    [6.6, [-3.0, 5.0, -3.15], [-3.1, 0.6, -2.7]],
    [7.5, [-3.0, 3.55, -3.1], [-3.3, 0.4, -2.85]],
  ];
  function along(tt) {
    const n = PATH.length, t0 = PATH[0][0], t1 = PATH[n - 1][0];
    const u = Math.max(0, Math.min(1, (tt - t0) / (t1 - t0)));
    // time remapped so the move keeps going: a gentle ease in and out over the whole take
    const ue = 0.15 * u + 0.85 * EASE.sine(u), tq = t0 + ue * (t1 - t0);
    let i = 0; while (i < n - 2 && tq > PATH[i + 1][0]) i++;
    const a = PATH[i], b = PATH[i + 1], f = (tq - a[0]) / (b[0] - a[0]);
    const pc = new T.CatmullRomCurve3(PATH.map((p) => new T.Vector3(...p[1])), false, "centripetal");
    const tc = new T.CatmullRomCurve3(PATH.map((p) => new T.Vector3(...p[2])), false, "centripetal");
    const k = (i + f) / (n - 1);
    return { pos: pc.getPoint(k).toArray(), target: tc.getPoint(k).toArray() };
  }
  VIEWS["move-wind"] = (world, t) => {
    people(world, [["salem", { at: [-3.4, 0.06, -3.0], face: 0.55, pose: "sit", look: [0, -0.75], wind: 0.7, windDir: [0.2, 0.6], t }]]);
    const c = along(t), pos = new T.Vector3(...c.pos), tg = new T.Vector3(...c.target);
    const dir = tg.clone().sub(pos).normalize();
    // when the camera looks steeply down, the top of the frame turns toward where it travels (south, +z)
    const steep = W3D.ss ? W3D.ss(0.55, 0.9, -dir.y) : 0;
    const up = new T.Vector3(0, 1, 0).lerp(new T.Vector3(0, 0, 1), steep).normalize();
    const focus = Math.max(1.5, Math.min(14, pos.distanceTo(new T.Vector3(-3.0, 8.0, -3.6)) * (1 - steep) + steep * Math.max(1.5, pos.y - 1.0)));
    return { cam: { pos: c.pos, target: c.target, fov: 58, up: up.toArray() }, time: "golden", focus, blurInf: 2.0, fx: { ribbons: 1, warm: 1, motes: 1, ribbonLen: 0.34 }, shadow: { center: [-3, 6, -3], radius: 11 } };
  };

  // ---- a test of the flat card API (what look 2 uses)
  let testCards = null;
  function testFigure(kind) {
    const c = document.createElement("canvas"); c.width = 360; c.height = 720;
    const x = c.getContext("2d"), ink = "#2a1d16";
    x.lineJoin = "round"; x.lineCap = "round"; x.lineWidth = 10; x.strokeStyle = ink;
    x.fillStyle = "#ebe5d8"; x.beginPath(); x.moveTo(110, 300); x.quadraticCurveTo(180, 262, 250, 300); x.lineTo(280, 700); x.lineTo(80, 700); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = "#e9c9a6"; x.beginPath(); x.arc(180, 190, 92, 0, Math.PI * 2); x.fill(); x.stroke();
    x.fillStyle = kind === "kid" ? "#f1eee6" : "#f4f1ea";
    if (kind === "kid") { x.beginPath(); x.arc(180, 170, 94, Math.PI * 1.02, Math.PI * 1.98); x.closePath(); x.fill(); x.stroke(); }
    else { x.beginPath(); x.moveTo(84, 300); x.quadraticCurveTo(70, 120, 180, 92); x.quadraticCurveTo(290, 120, 276, 300); x.lineTo(250, 300); x.quadraticCurveTo(262, 170, 180, 150); x.quadraticCurveTo(98, 170, 110, 300); x.closePath(); x.fill(); x.stroke(); }
    x.fillStyle = ink; x.beginPath(); x.arc(150, 200, 11, 0, 7); x.arc(212, 200, 11, 0, 7); x.fill();
    return c;
  }
  function ensureCards(world) {
    if (testCards) return testCards;
    testCards = {
      kid: world.card({ canvas: testFigure("kid"), height: 1.25, at: world.anchor("door-out"), round: 0.3 }),
      old: world.card({ canvas: testFigure("old"), height: 1.72, at: world.anchor("room-center"), round: 0.3 }),
    };
    return testCards;
  }
  VIEWS["card-test"] = (world, t) => {
    people(world, []);
    const c = ensureCards(world); const a = world.anchor("door-out");
    c.kid.set({ at: [a[0] - 0.5, a[1], a[2] - 1.4], visible: true }); c.old.set({ visible: true });
    return { cam: "doorway", time: "golden" };
  };
  function hideTests() { if (testCards) { testCards.kid.set({ visible: false }); testCards.old.set({ visible: false }); } }

  // ---- people check: both figures side by side in the lane light
  VIEWS["people-test"] = (world, t) => {
    people(world, [["salem", { at: [-7.2, 0, -1.0], face: Math.PI + 0.5, pose: "stand", look: [-0.25, -0.05], t }], ["grandpa", { at: [-8.2, 0, -0.6], face: Math.PI - 0.45, pose: "point", look: [0.1, -0.1], wind: 0.6, t }]]);
    return { cam: { pos: [-6.9, 1.25, -4.6], target: [-7.7, 1.0, -0.8], fov: 36 }, time: "golden", focus: 3.9, blurInf: 4, shadow: { center: [-7.6, 1, -0.8], radius: 5 } };
  };

  function install(world) {}
  function view(world, name, t) {
    if (!/^card-test/.test(name)) hideTests();
    if (VIEWS[name]) return VIEWS[name](world, t);
    people(world, []);
    const s = world.spot(name);
    return { cam: s, time: name === "dusk-wide" ? "dusk" : "golden" };
  }
  function names() { return Object.keys(VIEWS); }
  W3D.Look3 = { install, view, names, VIEWS, along, PATH };
})();
/* English footer: look 3's views for the world3d layer: the six LOOK3 stills (lines 1, 2, 3, 4, 6, 9), the moving test
 * (over the sea, into the windward opening, down the shaft, over Salem), a people check and the flat card test. */
