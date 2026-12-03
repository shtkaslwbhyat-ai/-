/* «ستايلات خام» · world3d · the world: engine + set + camera + one call per frame.
 *   const world = W3D.createWorld(canvas, {quality: "best", time: "golden"});   // the quarter by the sea (W3D.Fareej)
 *   W3D.createWorld(canvas, {set: MySet, setOpts})   another place: any {build(E, opts)} returning the set's fields
 *   world.spot("doorway")                  → {pos, target, fov, focus, blurInf} (a copy you may change)
 *   world.camera.set({pos, target, fov, roll})   world.anchor("room-sit") → [x, y, z]
 *   world.frame(t, {cam, time, mixTo, u, focus, blurInf, shadow: {center, radius}, ...look})   draws one frame
 *   world.solidAt([x, y, z], {door, pad}) → null in the open, or the name of the solid a camera there would sit in
 *   world.card(...)  flat character planes (w3d-cards.js) · world.people / world.wind (w3d-people.js, w3d-fx.js)
 */
(function () {
  "use strict";
  const T = THREE, W3D = window.W3D;

  function createWorld(canvas, opts) {
    opts = opts || {};
    const E = W3D.Engine.create(canvas, { quality: opts.quality || "best" });
    // the place: the quarter by the sea unless the story brings its own set module ({build(E, opts)}, README § A new place)
    const SetMod = opts.set && typeof opts.set === "object" && typeof opts.set.build === "function" ? opts.set : W3D.Fareej;
    const set = SetMod.build(E, opts.setOpts || {});
    const world = { E, set, scene: E.scene, sun: E.sun, updaters: [], cards: [], W: E.W, H: E.H };
    const cam = E.camera;
    const _t = new T.Vector3();
    world.camera = {
      three: cam,
      set(c) {
        cam.position.fromArray(c.pos); _t.fromArray(c.target);
        if (c.up) cam.up.fromArray(c.up).normalize(); else cam.up.set(0, 1, 0);
        cam.lookAt(_t);
        if (c.roll) cam.rotateZ(c.roll);
        cam.fov = c.fov || 40; cam.updateProjectionMatrix();
        world.camera.target = _t.clone();
        return c;
      },
      target: new T.Vector3(),
    };
    world.spot = (name) => { const s = set.spots[name]; if (!s) throw new Error("no spot " + name); return JSON.parse(JSON.stringify(s)); };
    world.spots = () => Object.keys(set.spots);
    world.anchor = (name) => { const a = set.anchors[name]; if (!a) throw new Error("no anchor " + name); return a.slice(); };
    world.anchors = () => Object.keys(set.anchors);
    world.onFrame = (fn) => world.updaters.push(fn);
    // where a camera cannot stand (the set's solids from its numbers; a set without solidAt says nothing)
    world.solidAt = (p, o) => (typeof set.solidAt === "function" ? set.solidAt(p, o) : null);
    world.setTime = (name, mixTo, u) => E.setTime(name, mixTo, u);
    if (W3D.Cards) W3D.Cards.install(world);
    if (W3D.People3D) W3D.People3D.install(world);
    if (W3D.Wind && set.barjeel) W3D.Wind.install(world);   // the visible air follows a barjeel: a set without one has none

    let lastTime = null;
    world.frame = function (t, o) {
      o = o || {};
      const tkey = JSON.stringify([o.time || opts.time || "golden", o.mixTo || null, o.u == null ? 0 : +(+o.u).toFixed(4)]);
      if (tkey !== lastTime) { E.setTime(o.time || opts.time || "golden", o.mixTo, o.u); lastTime = tkey; }
      const c = o.cam ? world.camera.set(typeof o.cam === "string" ? world.spot(o.cam) : o.cam) : null;
      set.update(t, o);
      for (const fn of world.updaters) fn(t, o, world);
      // shadows: around what the camera looks at (or a given box)
      const sh = o.shadow || (c && c.shadow) || null;
      const pos = cam.position, tgt = world.camera.target, dir = _t.copy(tgt).sub(pos).normalize();
      let center, radius;
      if (sh && sh.center) { center = new T.Vector3().fromArray(sh.center); radius = sh.radius; }
      else { const f = (o.focus || (c && c.focus) || 8); center = pos.clone().addScaledVector(dir, Math.min(f, 60) * 0.85); radius = sh && sh.radius ? sh.radius : Math.max(7, Math.min(110, f * 1.25 + 4)); }
      E.fitShadow(center, radius, sh || {});
      const L = Object.assign({ time: t, frame: Math.round(t * 30) }, c ? { focus: c.focus, blurInf: c.blurInf, exposure: c.exposure } : {}, o.look || {}, pick(o, ["focus", "blurInf", "maxBlur", "exposure", "ao", "aoRadius", "haze", "hazeFall", "shafts", "shaftHaze", "shaftDist", "bloom", "bloomK", "bloomThr", "grain", "sat", "contrast", "vign", "tint", "shim", "hz", "shadowTone", "highTone"]));
      E.render(L);
    };
    function pick(o, keys) { const r = {}; for (const k of keys) if (o[k] != null) r[k] = o[k]; return r; }
    return world;
  }
  W3D.createWorld = createWorld;
})();
/* English footer: the world3d entry point: builds the engine and the set, exposes named camera spots and anchors, and
 * draws one frame per call (time of day, camera, shadows fitted to the shot, post settings). */
