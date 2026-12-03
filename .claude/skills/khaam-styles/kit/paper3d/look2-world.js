/* «ستايلات خام» — look 2 in the world layer (kit\world3d, read only): what look 2 adds to that world, in its own scene
 * objects, and nothing else of the world is touched.
 *   const L2 = Look2World.install(world, {cast}) → {figs, props, place(shot), post(canvas2d, glCanvas, shot, t)}
 *   L2.figs[id] (by default salem and grandpa)  Figure.make cards (lit, shadowed, depth-written: the world's DoF, haze,
 *                                               AO and sun shafts treat them like the set)
 *   props: the stars (night), a cool light and breath in the majlis door (line 1), a mattress under the tower (line 9)
 * Positions are given as an anchor of the set plus an offset ({a: "room-center", d: [x, y, z]}) or as [x, y, z].
 */
(function () {
  "use strict";
  const T = THREE;

  function P(world, p) {
    if (Array.isArray(p)) return p.slice();
    const a = p.a ? world.anchor(p.a) : [0, 0, 0], d = p.d || [0, 0, 0];
    return [a[0] + d[0], a[1] + d[1], a[2] + d[2]];
  }

  function radial(stops) {
    const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (const [k, col] of stops) g.addColorStop(k, col);
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }

  // opts.cast: {id: a Cast look name ("salem", "grandpa") or a look object (see cast.js LOOKS)}; the sample's two by default
  function install(world, opts) {
    const scene = world.scene, E = world.E, set = world.set;
    const castDef = (opts && opts.cast) || { salem: "salem", grandpa: "grandpa" }, figs = {};
    for (const [id, look] of Object.entries(castDef)) figs[id] = Figure.make(Cast.rig(look), { worldPatch: W3D.patch, contact: 0.45 });
    for (const f of Object.values(figs)) { f.obj.visible = false; scene.add(f.obj); }

    // ---- the stars: a seeded field on the upper sky, seen only at night (the world's sky has none yet)
    const r = W3D.rng ? W3D.rng(1107) : Math.random, N = 2600, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const u = r(), v = r(), az = u * Math.PI * 2, el = Math.asin(0.04 + 0.96 * Math.pow(v, 0.8));
      const R = 1500; pos[i * 3] = Math.cos(el) * Math.cos(az) * R; pos[i * 3 + 1] = Math.sin(el) * R; pos[i * 3 + 2] = Math.cos(el) * Math.sin(az) * R;
      const b = 0.35 + Math.pow(r(), 6) * 2.6, warm = r();
      col[i * 3] = b * (0.85 + 0.15 * warm); col[i * 3 + 1] = b * (0.9 + 0.05 * warm); col[i * 3 + 2] = b;
    }
    const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(pos, 3)); sg.setAttribute("color", new T.BufferAttribute(col, 3));
    const starM = new T.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 1, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false });
    const stars = new T.Points(sg, starM); stars.frustumCulled = false; stars.renderOrder = -90; stars.visible = false; scene.add(stars);

    // ---- line 1: cool light and a faint cool breath in the majlis door, seen from the hot sea front
    const doorX = set.DOOR ? set.DOOR.x : -3.0, doorZ = set.HERO ? set.HERO.z0 : -5.0;
    const coolLight = new T.PointLight(0x7fb6ff, 0, 5.5, 2); coolLight.position.set(doorX, 1.15, doorZ + 0.9); scene.add(coolLight);
    const breathM = new T.MeshBasicMaterial({ map: radial([[0, "rgba(150,205,255,0.85)"], [0.45, "rgba(120,185,255,0.35)"], [1, "rgba(100,160,255,0)"]]), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, toneMapped: false });
    const breath = new T.Mesh(new T.PlaneGeometry(2.1, 2.9), breathM); breath.position.set(doorX, 1.25, doorZ - 0.12); breath.rotation.y = Math.PI; breath.renderOrder = 3; scene.add(breath);

    // ---- line 9: a plain mattress under the tower (the sleeper's card lies on it)
    const matM = W3D.patch(new T.MeshStandardMaterial({ color: new T.Color("#b8a88b"), roughness: 0.95, metalness: 0 }));
    const mattress = new T.Mesh(new T.BoxGeometry(1.75, 0.1, 0.82), matM); mattress.castShadow = true; mattress.receiveShadow = true; mattress.visible = false; scene.add(mattress);
    const pillowM = W3D.patch(new T.MeshStandardMaterial({ color: new T.Color("#e9e1cf"), roughness: 0.9 }));
    const pillow = new T.Mesh(new T.BoxGeometry(0.42, 0.09, 0.6), pillowM); pillow.castShadow = pillow.receiveShadow = true; pillow.visible = false; scene.add(pillow);

    // ---- lines 3 and 6: the cool air falling from the shaft: a soft light, a faint column and slow motes in it
    const TW = set.TW || { cx: -3.0, cz: -2.25 }, ceil = set.HERO ? set.HERO.ceil : 3.97, floorY = set.ROOM ? set.ROOM.floor : 0.04;
    const fall = new T.SpotLight(0xd2e6ff, 0, 7, 0.6, 0.85, 1.3); fall.position.set(TW.cx, ceil - 0.1, TW.cz); fall.target.position.set(TW.cx, floorY, TW.cz); scene.add(fall, fall.target);
    const beamU = { uOp: { value: 0 }, uCol: { value: new T.Color("#bfdcff") }, uY0: { value: floorY }, uY1: { value: ceil } };
    const beamM = new T.ShaderMaterial({
      uniforms: beamU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false,
      vertexShader: "varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: "uniform float uOp; uniform vec3 uCol; uniform float uY0; uniform float uY1; varying vec3 vW; varying vec3 vN;\n" +
        "void main(){ vec3 V = normalize(cameraPosition - vW); float f = pow(abs(dot(normalize(vN), V)), 1.6); float h = clamp((vW.y - uY0) / (uY1 - uY0), 0.0, 1.0);\n" +
        "  float a = uOp * f * (0.25 + 0.75 * h) * smoothstep(0.0, 0.12, h); gl_FragColor = vec4(uCol * a, a); }",
    });
    const beam = new T.Mesh(new T.CylinderGeometry(0.95, 1.2, ceil - floorY, 40, 1, true), beamM); beam.position.set(TW.cx, (ceil + floorY) / 2, TW.cz); beam.renderOrder = 4; beam.visible = false; scene.add(beam);
    const MN = 160, mp = new Float32Array(MN * 3), mr = W3D.rng ? W3D.rng(1303) : Math.random;
    for (let i = 0; i < MN; i++) { const a = mr() * Math.PI * 2, rr = Math.sqrt(mr()) * 1.0; mp[i * 3] = Math.cos(a) * rr; mp[i * 3 + 1] = mr(); mp[i * 3 + 2] = Math.sin(a) * rr; }
    const moteG = new T.BufferGeometry(); moteG.setAttribute("position", new T.BufferAttribute(mp, 3));
    const moteM = new T.PointsMaterial({ size: 0.0065, sizeAttenuation: true, color: 0xe8f2ff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
    const motes = new T.Points(moteG, moteM); motes.position.set(TW.cx, floorY, TW.cz); motes.scale.set(1, ceil - floorY, 1); motes.frustumCulled = false; motes.visible = false; scene.add(motes);

    // ---- the shaft's mouth glows with the cool air coming down (seen from below: line 3's look up, line 8)
    const glowM = new T.MeshBasicMaterial({ map: radial([[0, "rgba(220,238,255,1)"], [0.55, "rgba(175,210,255,0.55)"], [1, "rgba(150,190,255,0)"]]), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, toneMapped: false });
    const holeGlow = new T.Mesh(new T.PlaneGeometry(3.0, 3.0), glowM); holeGlow.rotation.x = Math.PI / 2; holeGlow.position.set(TW.cx, ceil - 0.03, TW.cz); holeGlow.renderOrder = 4; holeGlow.visible = false; scene.add(holeGlow);
    // ---- night on the roof: a warm lantern beside the grandfather (the world's roof has none)
    const roofLamp = new T.PointLight(0xffa850, 0, 6, 2); scene.add(roofLamp);
    // ---- a low warm fill (the floor's bounce on a figure's front, line 2's backlit doorway); placed by the shot
    const fill = new T.PointLight(0xffb47a, 0, 3.2, 2); scene.add(fill);
    const DEF_RIM = 0.55, DEF_CONTACT = 0.45;
    const motesY0 = mp.filter((_, i) => i % 3 === 1);

    let cur = null;
    // the texture resolution of a card from its height on screen (the film fixes it per shot so it never pops)
    function resFor(f, cam) {
      const fovK = 1920 / (2 * Math.tan((cam.fov * Math.PI) / 360));
      const px = (f.height / Math.max(0.5, cam.position.distanceTo(f.obj.position))) * fovK;
      return Math.max(0.6, Math.min(2.4, Math.round((px / 1000) * 1.3 * 10) / 10));
    }
    world.onFrame((t, o, w) => {
      if (!cur) return;
      // a shot may tone down the set's warm floor bounce (it sits by the door and fills a figure's shadow there);
      // the set sets it every frame, so this runs after it and changes nothing in the set's files
      if (cur.bounceK != null && set.lights && set.lights.bounce) set.lights.bounce.intensity *= cur.bounceK;
      // the cool motes fall slowly through the shaft's light (a pure function of t)
      if (motes.visible) {
        const a = moteG.attributes.position, sp = cur.moteSpeed || 0.09;
        for (let i = 0; i < MN; i++) { const y = motesY0[i] - t * sp * (0.7 + 0.6 * ((i * 0.618) % 1)); a.array[i * 3 + 1] = y - Math.floor(y); }
        a.needsUpdate = true;
      }
      const cam = w.E.camera;
      for (const p of cur.people) {
        const f = figs[p.id];
        const res = (cur.res && cur.res[p.id]) || resFor(f, cam);
        f.update({ state: p.state, t: p.t == null ? t : p.t, camera: cam, sun: w.E.sunDir, res, still: !!cur.still, lie: p.lie });
      }
    });

    function place(S) {
      cur = S;
      for (const f of Object.values(figs)) f.obj.visible = false;
      for (const p of S.people || []) {
        const f = figs[p.id], at = P(world, p.at);
        if (p.g && set.groundY) at[1] = set.groundY(at[0], at[2]) + ((p.at.d && p.at.d[1]) || 0);   // stand on the set's ground
        f.obj.visible = true; f.obj.position.fromArray(at); f.obj.rotation.set(0, 0, 0);
      }
      for (const [id, f] of Object.entries(figs)) {
        f.uniforms.p3dRim.value = S.rim && S.rim[id] != null ? S.rim[id] : DEF_RIM;
        f.contact.material.opacity = S.contact && S.contact[id] != null ? S.contact[id] : DEF_CONTACT;
      }
      fill.intensity = S.fill ? S.fill.i : 0;
      if (S.fill) { fill.position.fromArray(P(world, S.fill.at)); fill.color.set(S.fill.color || "#ffb47a"); fill.distance = S.fill.dist || 3.2; }
      const night = S.time === "night";
      stars.visible = night || !!S.stars; starM.opacity = S.stars == null ? 1 : S.stars;
      coolLight.intensity = S.cool || 0; breathM.opacity = S.breath || 0;
      roofLamp.intensity = S.roofLamp || 0;
      fall.intensity = S.fall || 0; fall.color.set(S.fallColor || "#d2e6ff");
      // the falling light aims at the person named in S.fallOn (the sample: Salem), else at the floor under the shaft
      { const tgt = (S.people || []).find((x) => x.id === (S.fallOn || "salem")), a = tgt ? P(world, tgt.at) : [TW.cx, floorY, TW.cz]; fall.target.position.set(a[0], floorY, a[2]); }
      beam.visible = !!S.beam; beamU.uOp.value = S.beam || 0; beamU.uCol.value.set(S.beamColor || "#bfdcff");
      motes.visible = !!S.motes; moteM.opacity = S.motes || 0;
      holeGlow.visible = !!S.holeGlow; glowM.opacity = S.holeGlow || 0;
      // the lantern stands beside S.roofLampBy (the sample: the grandfather) or the first person, or at S.roofLampAt
      if (S.roofLamp) { const ppl = S.people || [], g = ppl.find((x) => x.id === (S.roofLampBy || "grandpa")) || ppl[0]; const a = P(world, (S.roofLampAt) || (g ? g.at : [0, 0, 0])); roofLamp.position.set(a[0] + 0.7, a[1] + 1.1, a[2] + 0.6); }
      mattress.visible = !!S.mattress; pillow.visible = !!(S.mattress && S.mattress.pillow);
      if (S.mattress) {
        const m = P(world, S.mattress.at), yaw = ((S.mattress.yaw || 0) * Math.PI) / 180;
        mattress.position.set(m[0], m[1] + 0.05, m[2]); mattress.rotation.set(0, yaw, 0);
        pillow.position.set(m[0] - Math.cos(yaw) * 0.62, m[1] + 0.175, m[2] + Math.sin(yaw) * 0.62); pillow.rotation.set(0, yaw, 0);
      }
    }

    // the focus point of a shot: the head of the person named in S.focus (or a point)
    function focusPoint(S) {
      if (Array.isArray(S.focus) || (S.focus && S.focus.a)) return new T.Vector3().fromArray(P(world, S.focus));
      const p = (S.people || []).find((x) => x.id === S.focus) || (S.people || [])[0];
      if (!p) return null;
      const f = figs[p.id], v = f.obj.position.clone();
      const pose = p.state.pose;
      v.y += pose === "lie" ? (p.lie && p.lie.side ? 0.3 : 0.1) : pose === "sit" ? f.height * 0.43 : f.rig.headY;
      return v;
    }

    // after the world's frame: a heat mirage on the canvas (a band of rows that wobble), drawn into a 2D canvas
    function post(out, gl, S, t) {
      const x = out.getContext("2d");
      x.drawImage(gl, 0, 0);
      const m = S.mirage;
      if (m) {
        const y0 = m.y0, y1 = m.y1, A = m.amp || 3, x0 = m.x0 || 0, x1 = m.x1 == null ? 1080 : m.x1, skip = m.skip || [];
        for (let y = y0; y < y1; y += 2) {
          const e = Math.sin(((y - y0) / (y1 - y0)) * Math.PI);
          const off = A * e * (Math.sin(y * 0.19 + t * 7.0) * 0.7 + Math.sin(y * 0.053 - t * 3.1) * 0.3);
          // the rows wobble everywhere but over a figure (m.skip: screen boxes [x0, y0, x1, y1] left sharp)
          let segs = [[x0, x1]];
          for (const b of skip) if (y + 2 > b[1] && y < b[3]) segs = segs.flatMap(([a, c]) => (b[2] <= a || b[0] >= c ? [[a, c]] : [[a, Math.max(a, b[0])], [Math.min(c, b[2]), c]]).filter(([p, r]) => r - p > 4));
          for (const [a, c] of segs) x.drawImage(gl, a, y, c - a, 2, a + off, y, c - a, 2);
        }
      }
    }

    return { figs, place, post, focusPoint, resFor, P: (p) => P(world, p), props: { stars, coolLight, breath, mattress, pillow, roofLamp, fall, beam, motes, fill } };
  }

  window.Look2World = { install };
})();
/* English footer: look 2's layer on the world3d set: places the two drawn characters as lit cards (texture
 * resolution by screen size), adds look 2's own props (a seeded star field at night, a cool light and breath in the
 * majlis door, a mattress and pillow under the tower), gives each shot's focus point, and draws a heat mirage after the
 * world's frame. The world's own files are never edited. */
