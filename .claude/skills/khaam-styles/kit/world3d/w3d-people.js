/* «ستايلات خام» · world3d · look 3's people: soft clay figures (Salem, 10, white thobe and white cap; his grandfather,
 * white beard, a plain white ghutra with no igal, thobe). Stylised on purpose: big heads, bead eyes, soft clay with
 * fingerprints, cloth that moves in the wind; never a realistic face.
 *   const p = W3D.People3D.make("salem" | "grandpa");  world.scene.add(p.obj)   (world.people.salem when installed)
 *   p.set({at: [x, y, z], face: radians (0 = looking +z), pose: "stand"|"walk"|"sit"|"lookup"|"point"|"hang"|"lie",
 *          phase (walk cycle, 0..1 per step pair), look: [yaw, pitch] (radians, pitch < 0 looks up), wind: 0..1, t,
 *          crouch: 0..1 (sitting down), fill: 0..1 (a bounce card's lift in the shade, keeps the thobe white)})
 */
(function () {
  "use strict";
  const T = THREE, W3D = window.W3D;

  // ---------------------------------------------------------------- small textures drawn here (clay, cloth, knit, hair)
  function normalTex(kind, N, seed) {
    const H = new Float32Array(N * N), r = W3D.rng(seed);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, i = y * N + x;
      if (kind === "clay") H[i] = W3D.fbm2(u, v, 6, 3, seed) * 1.4 + W3D.fbm2(u, v, 40, 2, seed + 1) * 0.35;
      else if (kind === "cloth") H[i] = W3D.fbmA(u, v, 7, 1.2, 3, seed) * 3.2 + W3D.fbm2(u, v, 3, 3, seed + 7) * 1.0 + W3D.fbm2(u, v, 160, 1, seed + 9) * 0.05;
      else if (kind === "knit") { const cx = (u * 40) % 1, cy = (v * 28) % 1; H[i] = Math.sin(cx * Math.PI) * Math.sin(cy * Math.PI) * 0.8 + W3D.fbm2(u, v, 60, 2, seed) * 0.2; }
      else if (kind === "hair") H[i] = W3D.fbmA(u, v, 90, 10, 3, seed) * 1.2 + W3D.fbm2(u, v, 8, 2, seed + 3) * 0.6;
    }
    // fingerprints on the clay: short arcs pressed in
    if (kind === "clay") for (let k = 0; k < 60; k++) {
      const cx = r() * N, cy = r() * N, R = 6 + r() * 10, a0 = r() * 6.28;
      for (let ring = 0; ring < 5; ring++) for (let s = 0; s < 40; s++) {
        const a = a0 + (s / 40) * 2.2, rr = R - ring * 1.6; const x = Math.round(cx + Math.cos(a) * rr), y = Math.round(cy + Math.sin(a) * rr);
        const i = ((y % N + N) % N) * N + ((x % N + N) % N); H[i] -= 0.12;
      }
    }
    const D = new Uint8Array(N * N * 4), k = kind === "cloth" ? 0.9 : kind === "hair" ? 1.6 : 1.2;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, l = H[y * N + ((x - 1 + N) % N)], rr = H[y * N + ((x + 1) % N)], d = H[((y - 1 + N) % N) * N + x], u = H[((y + 1) % N) * N + x];
      let nx = (l - rr) * k, ny = (d - u) * k, nz = 1; const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
      D[i * 4] = (nx * 0.5 + 0.5) * 255; D[i * 4 + 1] = (ny * 0.5 + 0.5) * 255; D[i * 4 + 2] = (nz * 0.5 + 0.5) * 255; D[i * 4 + 3] = 255;
    }
    const t = new T.DataTexture(D, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
    return t;
  }
  let TEX = null;
  function textures() {
    if (TEX) return TEX;
    TEX = { clay: normalTex("clay", 256, 501), cloth: normalTex("cloth", 256, 502), knit: normalTex("knit", 256, 503), hair: normalTex("hair", 256, 504) };
    return TEX;
  }
  function mat(color, rough, nmap, rep, o) {
    o = o || {};
    const m = new T.MeshStandardMaterial({ color: new T.Color(color), roughness: rough, metalness: 0, normalMap: nmap || null, normalScale: new T.Vector2(o.ns || 0.6, o.ns || 0.6), side: o.side || T.FrontSide });
    if (nmap && rep) { m.normalMap = nmap.clone(); m.normalMap.repeat.set(rep, rep); m.normalMap.needsUpdate = true; }
    return W3D.patch(m, { zone: true });
  }

  // ---------------------------------------------------------------- body parts
  const V2 = (a, b) => new T.Vector2(a, b);
  function thobeGeo(H, wide) { // a soft lathe from the hem to the neck (the figure faces +z)
    const k = H / 1.32, w = wide || 1;
    const prof = [[0.0, 0.05], [0.218, 0.05], [0.226, 0.07], [0.212, 0.16], [0.196, 0.3], [0.182, 0.45], [0.172, 0.56], [0.175, 0.66], [0.185, 0.74], [0.193, 0.8], [0.196, 0.84], [0.178, 0.882], [0.128, 0.918], [0.074, 0.94], [0.06, 0.96], [0.056, 0.985]];
    const g = new T.LatheGeometry(prof.map(([r, y]) => V2(r * k * w, y * k)), 40);
    g.scale(1, 1, 0.74); g.computeVertexNormals();
    return { g, neckY: 0.985 * k, shoulderY: 0.86 * k, shoulderX: 0.2 * k * w, hemY: 0.05 * k };
  }
  function sitGeo(H, wide) { // the thobe over crossed legs
    const k = H / 1.32, w = wide || 1;
    const prof = [[0.0, 0.0], [0.33, 0.0], [0.36, 0.05], [0.33, 0.13], [0.22, 0.2], [0.17, 0.27], [0.168, 0.38], [0.176, 0.48], [0.17, 0.56], [0.148, 0.61], [0.1, 0.65], [0.062, 0.67], [0.055, 0.69]];
    const g = new T.LatheGeometry(prof.map(([r, y]) => V2(r * k * w, y * k)), 40);
    g.scale(1, 1, 0.86); g.computeVertexNormals();
    return { g, neckY: 0.69 * k, shoulderY: 0.585 * k, shoulderX: 0.19 * k * w };
  }
  function sphere(r, sx, sy, sz, seg) { const g = new T.SphereGeometry(r, seg || 32, Math.max(8, (seg || 32) >> 1)); g.scale(sx || 1, sy || 1, sz || 1); return g; }
  function capsule(r, len, seg) { return new T.CapsuleGeometry(r, len, 6, seg || 14); }

  function make(who) {
    const TX = textures();
    const old = who === "grandpa";
    const H = old ? 1.74 : 1.32, wide = old ? 1.08 : 1;
    const M = {
      // matte cloth: a white thobe that stays white in the shade (no sheen that goes grey-brown)
      thobe: mat(old ? "#e0dacd" : "#e8e2d6", 0.96, TX.cloth, 1, { ns: 0.6 }),
      // a light warm clay skin (the old tone went to a dark orange ball in the shade)
      skin: mat(old ? "#d2a586" : "#e2b796", 0.6, TX.clay, 2, { ns: 0.4 }),
      // matte hair with its strands in the normal map, never a glossy ball
      hair: mat("#3e2c1f", 0.96, TX.hair, 2, { ns: 1.3 }),
      cap: mat("#e2dbce", 0.9, TX.knit, 1, { ns: 0.7 }),
      capRim: mat("#d6cfc1", 0.85, TX.knit, 1, { ns: 0.5 }),
      ghutra: mat("#e9e5da", 0.85, TX.cloth, 1, { ns: 0.6, side: T.DoubleSide }),
      beard: mat("#e4e0d8", 0.95, TX.hair, 2, { ns: 1.0 }),
      // eyes that read at phone size: a white, a dark pupil and a catch light
      eyeWhite: W3D.patch(new T.MeshStandardMaterial({ color: new T.Color("#f3efe7"), roughness: 0.25, metalness: 0 }), { zone: true }),
      eye: W3D.patch(new T.MeshStandardMaterial({ color: new T.Color("#21160f"), roughness: 0.1, metalness: 0 }), { zone: true }),
      glint: new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.55, 1.45), toneMapped: false }),
      cheek: mat("#e8a08c", 0.75, null),
      brow: mat(old ? "#dcd8d0" : "#3a2519", 0.9, null),
      lip: mat("#8a4232", 0.6, null),
      sandal: mat("#5a3b26", 0.7, TX.clay, 2),
    };
    const obj = new T.Group(); obj.name = who;
    const body = new T.Group(); obj.add(body);
    const add = (parent, geo, m, x, y, z) => { const mesh = new T.Mesh(geo, m); mesh.position.set(x || 0, y || 0, z || 0); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh; };

    // the standing thobe and the sitting one
    const st = thobeGeo(H, wide), si = sitGeo(H, wide);
    const thobeStand = add(body, st.g, M.thobe), thobeSit = add(body, si.g, M.thobe); thobeSit.visible = false;
    const hemDisc = add(body, new T.CircleGeometry(0.2 * (H / 1.32) * wide, 24).rotateX(Math.PI / 2).scale(1, 1, 0.8), M.thobe, 0, st.hemY + 0.002, 0);
    // a placket and collar line on the chest
    const placket = add(body, capsule(0.008 * (H / 1.32), 0.22 * (H / 1.32), 6), M.thobe, 0, st.neckY - 0.16 * (H / 1.32), 0.145 * (H / 1.32) * 0.8 * wide);
    const collar = add(body, new T.TorusGeometry(0.06 * (H / 1.32), 0.012 * (H / 1.32), 8, 24).rotateX(Math.PI / 2), M.thobe, 0, st.neckY - 0.012, 0);
    // feet in sandals
    const feet = [-1, 1].map((s) => add(body, sphere(0.05 * (H / 1.32), 0.75, 0.42, 1.35, 16), M.sandal, s * 0.07 * (H / 1.32), 0.022, 0.04));
    // arms: a shoulder pivot, the sleeve, the hand
    const arms = [-1, 1].map((s) => {
      const piv = new T.Group(); piv.position.set(s * st.shoulderX, st.shoulderY, 0); body.add(piv);
      const L = (old ? 0.6 : 0.43), r = (old ? 0.058 : 0.05);
      const sleeve = add(piv, capsule(r, L - r * 2, 12), M.thobe, 0, -L / 2, 0);
      const cuff = add(piv, new T.CylinderGeometry(r * 1.08, r * 1.15, r * 0.9, 14), M.thobe, 0, -L + r * 0.4, 0);
      const hand = add(piv, sphere(r * 0.95, 0.85, 1.05, 0.8, 16), M.skin, 0, -L - r * 0.45, 0);
      return { piv, sleeve, hand, s, L };
    });
    // the head: a pivot at the neck
    const neck = new T.Group(); neck.position.set(0, st.neckY, 0); body.add(neck);
    const R = old ? 0.152 : 0.165, hy = R * 0.95;
    const head = add(neck, sphere(R, 1, 1.03, 0.96, 40), M.skin, 0, hy, 0);
    for (const s of [-1, 1]) add(neck, sphere(R * 0.22, 0.6, 1, 0.8, 12), M.skin, s * R * 0.97, hy, -R * 0.05);
    const nose = add(neck, sphere(R * (old ? 0.17 : 0.13), 1, 0.9, 1, 16), M.skin, 0, hy - R * 0.12, R * 0.95);
    const eyes = [-1, 1].map((s) => {
      const w = add(neck, sphere(R * 0.165, 0.9, 1.1, 0.5, 20), M.eyeWhite, s * R * 0.34, hy + R * 0.05, R * 0.875);
      add(neck, sphere(R * 0.1, 1, 1.1, 0.5, 16), M.eye, s * R * 0.325, hy + R * 0.03, R * 0.93);
      const g = add(neck, sphere(R * 0.032, 1, 1, 0.5, 8), M.glint, s * R * 0.325 - R * 0.035, hy + R * 0.075, R * 0.972); g.castShadow = false;
      return w;
    });
    for (const s of [-1, 1]) { const c = add(neck, sphere(R * 0.13, 1, 0.7, 0.35, 14), M.cheek, s * R * 0.52, hy - R * 0.13, R * 0.8); c.castShadow = false; }
    const brows = [-1, 1].map((s) => { const b = add(neck, capsule(R * (old ? 0.075 : 0.058), R * 0.27, 8), old ? M.beard : M.brow, s * R * 0.35, hy + R * 0.33, R * 0.875); b.rotation.z = Math.PI / 2 - s * 0.2; return b; });
    let smile = null;
    if (!old) { smile = add(neck, new T.TorusGeometry(R * 0.2, R * 0.035, 6, 16, Math.PI * 0.62), M.lip, 0, hy - R * 0.2, R * 0.88); smile.rotation.z = Math.PI + Math.PI * 0.19; smile.rotation.x = -0.25; }
    // headwear: Salem's white cap; the grandfather's plain white ghutra (cap + a drape open at the face), no igal
    if (!old) {
      const capG = new T.Group(); capG.position.set(0, hy + R * 0.04, -R * 0.03); capG.rotation.x = -0.18; neck.add(capG);
      add(capG, new T.SphereGeometry(R * 1.04, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.43), M.cap);
      // a soft rolled edge so the white cap reads as a cap against the skin and the hair
      const a = Math.PI * 0.43, rim = add(capG, new T.TorusGeometry(R * 1.04 * Math.sin(a), R * 0.045, 8, 40).rotateX(Math.PI / 2), M.capRim, 0, R * 1.04 * Math.cos(a), 0); rim.castShadow = false;
      // the hair has a little shape: soft clumps (outward only, so the skin never shows through) and a fuller back; under
      // the cap (above capY on the unit sphere) the clumps flatten, so the hair never pokes through the cap's side
      const clumps = (g, amp, capY) => { const P = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = v.clone().normalize();
        const f = 0.5 * Math.sin(9 * n.x + 3) * Math.sin(7 * n.z + 1) + 0.3 * Math.sin(13 * n.y + 5 * n.x) + 0.2 * Math.sin(17 * n.z - 11 * n.x);
        const u = capY == null ? 0 : Math.max(0, Math.min(1, (n.y - (capY - 0.25)) / 0.3)), under = u * u * (3 - 2 * u);
        v.multiplyScalar(1 + amp * (0.5 + 0.5 * f) * (1 - under)); P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
      add(neck, clumps(new T.SphereGeometry(R * 1.018, 36, 14, Math.PI / 2 + 1.05, Math.PI * 2 - 2.1, Math.PI * 0.28, Math.PI * 0.36), 0.05, 0.25), M.hair, 0, hy, -R * 0.01);
      // the back of the head: short hair down to the nape (from behind he reads as a boy, not a headband)
      add(neck, clumps(new T.SphereGeometry(R * 1.012, 36, 10, Math.PI * 1.5 - 1.25, 2.5, Math.PI * 0.6, Math.PI * 0.2), 0.06), M.hair, 0, hy, -R * 0.01).scale.set(1.03, 1, 1.05);
    } else {
      add(neck, new T.SphereGeometry(R * 1.07, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), M.ghutra, 0, hy + R * 0.02, -R * 0.02).rotation.x = -0.12;
      const drapeProf = [[R * 1.07, 0.0], [R * 1.06, -R * 0.45], [R * 1.05, -R * 0.85], [R * 1.14, -R * 1.2], [R * 1.42, -R * 1.55], [R * 1.62, -R * 1.76]].map(([a, b]) => V2(a, b));
      const drape = new T.LatheGeometry(drapeProf, 40, 1.25, Math.PI * 2 - 2.5);
      const dm = add(neck, drape, M.ghutra, 0, hy + R * 0.02, -R * 0.02); dm.scale.set(1, 1, 0.92);
      const backProf = [[R * 1.62, -R * 1.76], [R * 1.6, -R * 2.3], [R * 1.42, -R * 2.85], [R * 1.1, -R * 3.15]].map(([a, b]) => V2(a, b));
      const back = new T.LatheGeometry(backProf, 16, Math.PI - 0.75, 1.5);
      const bm = add(neck, back, M.ghutra, 0, hy + R * 0.02, -R * 0.02); bm.scale.set(1, 1, 0.92);
      // the beard and moustache
      add(neck, sphere(R * 0.78, 1.0, 1.05, 0.62, 24), M.beard, 0, hy - R * 0.55, R * 0.42);
      add(neck, capsule(R * 0.1, R * 0.42, 8), M.beard, 0, hy - R * 0.25, R * 0.88).rotation.z = Math.PI / 2;
    }
    // the hem and the ghutra take the wind in the vertex shader (a flutter that grows toward the free edge)
    const windU = { uWind: { value: 0 }, uWT: { value: 0 }, uWDir: { value: new T.Vector2(0, 1) } };
    for (const [m, axis] of [[M.thobe, "hem"], [M.ghutra, "drape"]]) {
      const prev = m.onBeforeCompile;
      m.onBeforeCompile = (sh) => {
        prev(sh);
        Object.assign(sh.uniforms, windU);
        sh.vertexShader = "uniform float uWind; uniform float uWT; uniform vec2 uWDir;\n" + sh.vertexShader.replace("#include <begin_vertex>",
          `#include <begin_vertex>
           {
             float free = ${axis === "hem" ? `1.0 - smoothstep(0.0, ${(H * 0.42).toFixed(3)}, position.y)` : `smoothstep(0.0, ${(R * 1.8).toFixed(3)}, -position.y)`};
             float w = uWind * free;
             float ph = uWT * 9.0 + position.x * 9.0 + position.z * 7.0;
             transformed.xz += uWDir * w * (0.025 + 0.018 * sin(ph)) ;
             transformed.y += w * 0.012 * sin(ph * 1.3);
           }`);
      };
      m.customProgramCacheKey = () => "w3d-person-" + axis + "-" + H + "-" + R;
    }

    const state = { at: [0, 0, 0], face: 0, pose: "stand", phase: 0, look: [0, 0], wind: 0, t: 0 };
    function set(s) {
      Object.assign(state, s || {});
      const S = state, k = H / 1.32;
      obj.position.fromArray(S.at); obj.rotation.set(0, S.face || 0, 0);
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0);
      const sit = S.pose === "sit";
      thobeStand.visible = !sit; hemDisc.visible = !sit; thobeSit.visible = sit; for (const f of feet) f.visible = !sit;
      // crouch 0..1: a standing figure that settles toward the sitting height (sitting down, before pose "sit")
      const cr = sit ? 0 : Math.max(0, Math.min(1, S.crouch || 0)), sq = 1 - 0.3 * cr;
      thobeStand.scale.set(1 + 0.12 * cr, sq, 1 + 0.1 * cr); hemDisc.scale.set(1 + 0.12 * cr, 1, 1 + 0.1 * cr);
      const nY = sit ? si.neckY : st.neckY * sq, sY = sit ? si.shoulderY : st.shoulderY * sq, sX = sit ? si.shoulderX : st.shoulderX;
      neck.position.y = nY; collar.position.y = nY - 0.012; placket.position.y = nY - 0.16 * (H / 1.32); // the placket follows the chest when he sits
      // arms: down a little away from the body by default
      let aL = [0.05, 0, -0.1], aR = [0.05, 0, 0.1];
      if (S.pose === "walk") {
        const w = Math.sin(S.phase * Math.PI * 2);
        body.position.y = Math.abs(Math.cos(S.phase * Math.PI * 2)) * 0.022 * k;
        body.rotation.z = w * 0.025; body.rotation.y = w * 0.05;
        aL = [w * 0.38, 0, -0.08]; aR = [-w * 0.38, 0, 0.08];
        feet[0].position.z = 0.04 + w * 0.1 * k; feet[1].position.z = 0.04 - w * 0.1 * k;
        feet[0].position.y = 0.022 + Math.max(0, w) * 0.025; feet[1].position.y = 0.022 + Math.max(0, -w) * 0.025;
      } else { feet[0].position.set(-0.07 * k, 0.022, 0.04); feet[1].position.set(0.07 * k, 0.022, 0.04); }
      if (sit) { aL = [-0.55, 0, -0.2]; aR = [-0.55, 0, 0.2]; }
      else if (cr > 0) { aL = [aL[0] * (1 - cr) - 0.5 * cr, 0, aL[2] - 0.1 * cr]; aR = [aR[0] * (1 - cr) - 0.5 * cr, 0, aR[2] + 0.1 * cr]; }
      if (S.pose === "point") aR = [-2.1, 0.2, 0.35];
      if (S.pose === "hang") { aL = [-2.6, 0, -0.25]; aR = [-2.6, 0, 0.25]; }
      if (S.pose === "lookup") { aL = [0.1, 0, -0.16]; aR = [0.1, 0, 0.16]; }
      if (S.arms) { if (S.arms[0]) aL = S.arms[0]; if (S.arms[1]) aR = S.arms[1]; }
      arms[0].piv.position.set(-sX, sY, 0); arms[1].piv.position.set(sX, sY, 0);
      arms[0].piv.rotation.set(aL[0], aL[1], aL[2]); arms[1].piv.rotation.set(aR[0], aR[1], aR[2]);
      // head: yaw and pitch (pitch < 0 looks up)
      const look = S.look || [0, 0];
      neck.rotation.set(look[1] || 0, look[0] || 0, 0, "YXZ");
      if (S.pose === "lie") { obj.rotation.set(-Math.PI / 2, S.face || 0, 0, "YXZ"); obj.position.y = S.at[1] + 0.18 * k; }
      windU.uWind.value = S.wind || 0; windU.uWT.value = S.t || 0;
      const wd = S.windDir || [0, 1]; windU.uWDir.value.set(wd[0], wd[1]);
      // fill 0..1: the light a bright doorway or a sunlit floor bounces onto a person in the shade (a bounce card): it
      // lifts the white cloth and the skin evenly, past the room's dark ambient, so a thobe stays white inside
      const fl = Math.max(0, Math.min(1, S.fill || 0));
      for (const [m, k] of FILL) m.emissive.copy(m.color).multiplyScalar(k * fl);
    }
    const FILL = [[M.thobe, 0.16], [M.cap, 0.14], [M.capRim, 0.12], [M.ghutra, 0.14], [M.skin, 0.09]];
    set({});
    return { obj, set, state, height: H, headY: () => obj.localToWorld(new T.Vector3(0, neck.position.y + hy, 0)), who };
  }

  function install(world) {
    world.people = world.people || {};
    for (const who of ["salem", "grandpa"]) { const p = make(who); p.obj.visible = false; world.scene.add(p.obj); world.people[who] = p; }
  }
  W3D.People3D = { make, install };
})();
/* English footer: look 3's clay people for the world3d layer: Salem (white thobe, white cap) and his grandfather (white
 * beard, plain white ghutra without an igal, thobe), stylised soft clay with fingerprints, bead eyes and cloth that moves
 * in the wind; poses stand, walk, sit, look up, point, hang, lie; a per-frame fill lifts the white cloth in the shade. */
