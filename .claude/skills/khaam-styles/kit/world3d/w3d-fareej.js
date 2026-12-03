/* «ستايلات خام» · world3d · the set «الفريج»: an old Gulf coral-stone quarter by the sea.
 * Axes: x east, y up, z south (inland); the sea lies north (−z). Units are metres. Ground at y = 0.
 *   The grandfather's house: x −6..6, z −5..5, roof top 4.3. The majlis under the barjeel: x −5.5..−0.5, z −4.5..0,
 *   its door on the west wall (centre z −2.25) on the lane (x −9.5..−6). The barjeel: centre (−3, −2.25), 2.8 m square,
 *   roof to 10.6 m, open on four sides with arched openings, two diagonal walls inside (four triangular shafts) that
 *   come down to the majlis ceiling (3.97 m). The beach starts at z −5, the waterline near z −14.
 *   const set = W3D.Fareej.build(engine, {detail: 1});  set.anchors, set.spots, set.update(t), set.barjeel
 */
(function () {
  "use strict";
  const T = THREE, W3D = window.W3D, G = W3D.geo;
  const D2R = Math.PI / 180;

  // ---------------------------------------------------------------- the shoreline (shared with the water shader)
  const shoreZ = (x) => -14 - 2.5 * Math.sin(x * 0.045) - 1.2 * Math.sin(x * 0.13 + 1.0);
  const WATER_Y = -0.28;
  function groundY(x, z) { // the beach slopes from the houses (z −5.5) into the water
    const zs = shoreZ(x);
    if (z > -5.5) return 0;
    const u = (-5.5 - z) / (-5.5 - zs + 6); // 0 at the houses, 1 six metres past the waterline
    return -0.62 * Math.pow(Math.min(1.3, u), 1.25) + 0.05 * Math.sin(x * 0.7 + z * 0.3) * Math.min(1, u * 3);
  }

  function build(E, opts) {
    opts = opts || {};
    const root = new T.Group(); root.name = "fareej"; E.scene.add(root);
    const B = new G.Bucket();
    const M = {
      plaster: W3D.material("plaster", { wear: 0.55 }),
      plasterHero: W3D.material("plaster", { wear: 0.45 }),
      plasterIn: W3D.material("plasterIn", {}),
      floorIn: W3D.material("plasterIn", { color: "#bba886", dirt: 0.2 }),
      coral: W3D.material("coral"),
      wood: W3D.material("wood"),
      woodDark: W3D.material("wood", { tex: { dark: "#3e2e22", mid: "#55402e", light: "#7a6450", seed: 3 } }),
      danjal: W3D.material("danjal"),
      danjalIn: W3D.material("danjal", { tex: { inside: true } }),
      mat: W3D.material("mat"),
      sand: W3D.material("sand"),
      clay: W3D.material("clay"),
      trunk: W3D.material("trunk"),
      frond: W3D.material("frond"),
      frondDry: W3D.material("frond", { tex: { dry: true, seed: 5 } }),
      sadu: W3D.material("sadu"),
      cushion: W3D.material("cushion"),
      cushion2: W3D.material("cushion", { tex: { color: "#1f3a33", gold: "#b88a3a" } }),
      door: W3D.material("door"),
      door2: W3D.material("door", { tex: { color: "#6a4a30", seed: 7 } }),
      lattice: W3D.material("lattice"),
      arish: W3D.material("arish"),
      brass: W3D.material("brass"),
      iron: W3D.material("iron"),
      dark: W3D.material("flat", { color: "#17120e", rough: 0.95 }),
      cloth: W3D.material("cloth"),
      sail: W3D.material("cloth", { tex: { color: "#ddd0b4", seed: 9 }, side: T.DoubleSide }),
      rope: W3D.material("flat", { color: "#8a7350", rough: 0.9 }),
      hull: W3D.material("wood", { tex: { dark: "#4a3524", mid: "#6b4c32", light: "#8d7356", seed: 11 } }),
      date: W3D.material("flat", { color: "#c7862a", rough: 0.55 }),
    };
    for (const k of ["plaster", "plasterHero", "plasterIn", "floorIn"]) M[k].vertexColors = true;
    // glass and the lamp flame (emissive, switched by the time of day)
    M.glass = W3D.patch(new T.MeshStandardMaterial({ color: new T.Color("#d8c9a0"), roughness: 0.15, metalness: 0, transparent: true, opacity: 0.35, depthWrite: false }), { zone: true });
    M.flame = new T.MeshStandardMaterial({ color: new T.Color("#000000"), emissive: new T.Color("#ffb45a"), emissiveIntensity: 0 });
    M.window = new T.MeshStandardMaterial({ color: new T.Color("#120d0a"), roughness: 0.9, emissive: new T.Color("#ff9d4a"), emissiveIntensity: 0 });
    E.lamps.push({ mat: M.flame, k: 6 }, { mat: M.window, k: 2.2 });
    const glows = []; // warm halos around the lamps at dusk and night: [x, y, z, diameter (m), strength]
    let haloRef = null;

    const tints = ["#ffffff", "#fbf1e2", "#efdcc2", "#fff6ea", "#e8e1d6", "#f6e4d6", "#e9dac2"].map((h) => new T.Color(h));
    const add = (mat, geo, tile, tint) => { if (!geo) return; if (tint) setColor(geo, tint); else if (mat.vertexColors) setColor(geo, tints[0]); B.add(mat, geo, tile); };
    function setColor(geo, c) { const n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute("color", new T.BufferAttribute(a, 3)); }
    // a wall from (x0,z0) to (x1,z1), from y0 up h, thickness t centred on the line; holes in wall coordinates (s along, y up)
    function slab(mat, x0, z0, x1, z1, y0, h, t, holes, tint, tile) {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const geo = G.wall(len, h, t, holes, 0.022);
      geo.translate(0, 0, -t / 2);
      geo.applyMatrix4(new T.Matrix4().makeRotationY(Math.atan2(-(z1 - z0), x1 - x0)));
      geo.translate(x0, y0, z0);
      add(mat, geo, tile || 2.4, tint);
      return geo;
    }
    function block(mat, x0, y0, z0, x1, y1, z1, r, tint, tile) {
      const g = G.roundBox(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), r == null ? 0.03 : r, 2);
      g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); add(mat, g, tile || 2.4, tint); return g;
    }
    function pole(mat, a, b, r, tile, seg) { // a cylinder between two points
      const A = new T.Vector3(...a), Bv = new T.Vector3(...b), len = A.distanceTo(Bv);
      const g = new T.CylinderGeometry(r * 0.96, r, len, seg || 10, 1, false).toNonIndexed();
      // pole UVs: u around, v along (metres / 2)
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * len / 2.0);
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), Bv.clone().sub(A).normalize());
      g.applyQuaternion(q); g.translate((A.x + Bv.x) / 2, (A.y + Bv.y) / 2, (A.z + Bv.z) / 2);
      B.add(mat, g, null); return g;
    }

    // ---------------------------------------------------------------- generic house parts
    // a flat «شرفة» tooth: a short base and a pointed top, as thick as the parapet (extruded in the wall's plane)
    const MERLON = new Map();
    function merlonGeo(k, t) {
      const key = k.toFixed(2) + "_" + t.toFixed(2);
      if (!MERLON.has(key)) {
        const s2 = new T.Shape(), w = 0.12 * k;
        s2.moveTo(-w, 0); s2.lineTo(w, 0); s2.lineTo(w, 0.08 * k); s2.lineTo(0.022 * k, 0.29 * k); s2.quadraticCurveTo(0, 0.315 * k, -0.022 * k, 0.29 * k); s2.lineTo(-w, 0.08 * k); s2.lineTo(-w, 0);
        const bv = 0.01, g = new T.ExtrudeGeometry(s2, { depth: Math.max(0.01, t - 2 * bv), bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 1, curveSegments: 3 });
        g.translate(0, 0, -t / 2 + bv); MERLON.set(key, g.index ? g.toNonIndexed() : g); // an extrusion is already non-indexed (no console warning)
      }
      return MERLON.get(key).clone();
    }
    // a parapet along a closed rectangle; style "teeth" (a row of «شرفات»), "vents" (pointed slots through it, teeth at
    // the corners only) or "plain" (a rounded coping)
    function parapet(x0, z0, x1, z1, y, h, tint, o) {
      o = o || {};
      const style = o.style || "teeth";
      const t = 0.26, edges = [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]];
      for (const [ax, az, bx, bz] of edges) {
        const len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len;
        const nx = -dz, nz = dx;
        const holes = style === "vents" && h > 0.6 ? (() => { const n = Math.floor((len - 0.6) / 0.85), hs = []; for (let i = 0; i < n; i++) { const c = 0.3 + (i + 0.5) * ((len - 0.6) / n); hs.push({ x: c - 0.08, y: h * 0.3, w: 0.16, h: h * 0.42, arch: 0.6, pointed: true }); } return hs; })() : (o.holes ? o.holes(len) : null);
        slab(o.mat || M.plaster, ax + nx * t / 2, az + nz * t / 2, bx + nx * t / 2, bz + nz * t / 2, y, h, t, holes, tint);
        // coping band
        const ch = style === "plain" ? 0.1 : 0.06;
        const cg = G.roundBox(len + 0.05, ch, t + 0.06, style === "plain" ? 0.045 : 0.02, 2); cg.applyMatrix4(new T.Matrix4().makeRotationY(Math.atan2(-dz, dx))); cg.translate((ax + bx) / 2 + nx * t / 2, y + h + ch / 2, (az + bz) / 2 + nz * t / 2); add(o.mat || M.plaster, cg, 2.4, tint);
        if (style === "plain") continue;
        const step = o.step || 0.5, n = Math.max(1, Math.floor(len / step)), k = o.mk || 1;
        for (let i = 0; i < n; i++) {
          if (style === "vents" && i > 0 && i < n - 1) continue;
          const sAl = (i + 0.5) * (len / n), cx = ax + dx * sAl + nx * t / 2, cz = az + dz * sAl + nz * t / 2;
          const m = merlonGeo(k, t * 0.84); m.applyMatrix4(new T.Matrix4().makeRotationY(Math.atan2(-dz, dx))); m.translate(cx, y + h + ch, cz);
          add(o.mat || M.plaster, m, 2.4, tint);
        }
      }
    }
    // a row of mangrove pole ends sticking out of a façade just under the roof
    function poleEnds(ax, az, bx, bz, y, outX, outZ, spacing, len) {
      const L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / spacing);
      for (let i = 1; i < n; i++) {
        const s = i / n, x = ax + (bx - ax) * s, z = az + (bz - az) * s, jitter = (W3D.hash2(Math.round(x * 10), Math.round(z * 10), 3) - 0.5) * 0.08;
        const l = (len || 0.32) + jitter;
        pole(M.danjal, [x - outX * 0.1, y + jitter * 0.3, z - outZ * 0.1], [x + outX * l, y + jitter * 0.3 - 0.01, z + outZ * l], 0.06 + jitter * 0.12, null, 8);
      }
    }
    // a door that is not a real opening: a dark reveal, a heavy frame and two closed leaves
    function fakeDoor(x, z, outX, outZ, w, h, mat) {
      const along = [outZ, -outX]; // horizontal direction along the façade
      const cx = x + outX * 0.02, cz = z + outZ * 0.02;
      const geoL = new T.BoxGeometry(w / 2 - 0.01, h, 0.07).toNonIndexed(), geoR = geoL.clone();
      const rot = new T.Matrix4().makeRotationY(Math.atan2(outX, outZ));
      geoL.applyMatrix4(rot); geoR.applyMatrix4(rot);
      geoL.translate(cx + along[0] * (-w / 4), h / 2 + 0.08, cz + along[1] * (-w / 4));
      geoR.translate(cx + along[0] * (w / 4), h / 2 + 0.08, cz + along[1] * (w / 4));
      B.add(mat || M.door2, geoL, null); B.add(mat || M.door2, geoR, null);
      // frame
      const f1 = G.roundBox(0.14, h + 0.2, 0.2, 0.02); f1.applyMatrix4(rot); f1.translate(cx + along[0] * (-w / 2 - 0.05), (h + 0.2) / 2 + 0.02, cz + along[1] * (-w / 2 - 0.05)); B.add(M.woodDark, f1, 1.2);
      const f2 = G.roundBox(0.14, h + 0.2, 0.2, 0.02); f2.applyMatrix4(rot); f2.translate(cx + along[0] * (w / 2 + 0.05), (h + 0.2) / 2 + 0.02, cz + along[1] * (w / 2 + 0.05)); B.add(M.woodDark, f2, 1.2);
      const f3 = G.roundBox(w + 0.4, 0.18, 0.24, 0.02); f3.applyMatrix4(rot); f3.translate(cx, h + 0.2, cz); B.add(M.woodDark, f3, 1.2);
      // a plaster surround
      const s1 = G.roundBox(w + 0.8, 0.12, 0.06, 0.02); s1.applyMatrix4(rot); s1.translate(cx, h + 0.42, cz); add(M.plaster, s1, 2.4);
      // most doors have a lantern on an iron bracket beside them (lit at dusk)
      if (W3D.hash2(Math.round(x * 3), Math.round(z * 3), 5) < 0.75) {
        const bx = x + along[0] * (w / 2 + 0.42), bz = z + along[1] * (w / 2 + 0.42), lx = bx + outX * 0.34, lz = bz + outZ * 0.34;
        pole(M.iron, [bx, h + 0.2, bz], [lx, h + 0.2, lz], 0.012, null, 6); pole(M.iron, [lx, h + 0.2, lz], [lx, h + 0.08, lz], 0.008, null, 5);
        const p = lantern(lx, h - 0.3, lz, 0.95); glows.push([p[0], p[1] + 0.02, p[2], 1.4, 1.1]);
      }
    }
    function fakeWindow(x, y, z, outX, outZ, w, h) {
      glows.push([x + outX * 0.3, y, z + outZ * 0.3, 1.6, 1.0]);
      const rot = new T.Matrix4().makeRotationY(Math.atan2(outX, outZ)), along = [outZ, -outX];
      const back = new T.PlaneGeometry(w, h).toNonIndexed(); back.applyMatrix4(rot); back.translate(x + outX * 0.015, y, z + outZ * 0.015); B.add(M.window, back, null);
      for (const s of [-1, 1]) { // shutters, open against the wall
        const sh = G.roundBox(w / 2, h, 0.04, 0.01); sh.applyMatrix4(rot); sh.translate(x + outX * 0.06 + along[0] * s * (w * 0.75 + 0.03), y, z + outZ * 0.06 + along[1] * s * (w * 0.75 + 0.03)); B.add(M.wood, sh, 1.2);
      }
      const sill = G.roundBox(w + 0.16, 0.06, 0.14, 0.015); sill.applyMatrix4(rot); sill.translate(x + outX * 0.05, y - h / 2 - 0.03, z + outZ * 0.05); B.add(M.woodDark, sill, 1.2);
      const lin = G.roundBox(w + 0.24, 0.08, 0.12, 0.015); lin.applyMatrix4(rot); lin.translate(x + outX * 0.05, y + h / 2 + 0.05, z + outZ * 0.05); B.add(M.woodDark, lin, 1.2);
      for (let i = 1; i < 4; i++) pole(M.iron, [x + along[0] * (-w / 2 + (i * w) / 4) + outX * 0.03, y - h / 2, z + along[1] * (-w / 2 + (i * w) / 4) + outZ * 0.03], [x + along[0] * (-w / 2 + (i * w) / 4) + outX * 0.03, y + h / 2, z + along[1] * (-w / 2 + (i * w) / 4) + outZ * 0.03], 0.012, null, 6);
    }

    // ---------------------------------------------------------------- the barjeel
    function barjeel(cx, cz, baseY, o) {
      o = o || {};
      const S = o.size || 2.8, wt = 0.2, top = baseY + (o.h || 6.3), tint = o.tint;
      const yO0 = baseY + (o.solid || 2.3), yO1 = top - 0.95;
      const ow = S * 0.6, oh = yO1 - yO0 - 0.1;
      const hole = (L) => [{ x: (L - ow) / 2, y: yO0 - baseY + 0.12, w: ow, h: oh, arch: 0.34, pointed: true }];
      const mat = o.mat || M.plasterHero;
      const h = top - baseY - 0.25;
      // faces: north and south full width, east and west between them
      slab(mat, cx - S / 2, cz - S / 2 + wt / 2, cx + S / 2, cz - S / 2 + wt / 2, baseY, h, wt, hole(S), tint);
      slab(mat, cx + S / 2, cz + S / 2 - wt / 2, cx - S / 2, cz + S / 2 - wt / 2, baseY, h, wt, hole(S), tint);
      slab(mat, cx + S / 2 - wt / 2, cz - S / 2 + wt, cx + S / 2 - wt / 2, cz + S / 2 - wt, baseY, h, wt, hole(S - 2 * wt), tint);
      slab(mat, cx - S / 2 + wt / 2, cz + S / 2 - wt, cx - S / 2 + wt / 2, cz - S / 2 + wt, baseY, h, wt, hole(S - 2 * wt), tint);
      // decorative tall niches on the solid lower part (a thin plate with holes just outside each face)
      const nh = yO0 - baseY - 0.55, plate = (L) => [0, 1, 2].map((i) => ({ x: L * (0.17 + i * 0.26), y: 0.3, w: L * 0.14, h: nh, arch: 0.5 }));
      const pt = 0.07, off = S / 2 + pt / 2;
      slab(mat, cx - S / 2 - pt, cz - off, cx + S / 2 + pt, cz - off, baseY, yO0 - baseY - 0.05, pt, plate(S + 2 * pt), tint);
      slab(mat, cx + S / 2 + pt, cz + off, cx - S / 2 - pt, cz + off, baseY, yO0 - baseY - 0.05, pt, plate(S + 2 * pt), tint);
      slab(mat, cx + off, cz - S / 2, cx + off, cz + S / 2, baseY, yO0 - baseY - 0.05, pt, plate(S), tint);
      slab(mat, cx - off, cz + S / 2, cx - off, cz - S / 2, baseY, yO0 - baseY - 0.05, pt, plate(S), tint);
      // bands: under the openings and the cornice on top
      const band = (y0, y1, grow) => { const g2 = S + grow * 2; for (const [x0, z0, x1, z1] of [[cx - g2 / 2, cz - g2 / 2, cx + g2 / 2, cz - g2 / 2 + 0.12], [cx - g2 / 2, cz + g2 / 2 - 0.12, cx + g2 / 2, cz + g2 / 2], [cx - g2 / 2, cz - g2 / 2, cx - g2 / 2 + 0.12, cz + g2 / 2], [cx + g2 / 2 - 0.12, cz - g2 / 2, cx + g2 / 2, cz + g2 / 2]]) block(mat, x0, y0, z0, x1, y1, z1, 0.02, tint); };
      band(yO0 - 0.06, yO0 + 0.06, 0.09);
      band(top - 0.62, top - 0.26, 0.1);
      // roof of the tower (closed) and its merlons. o.capOwn: the roof is its own mesh, so a film can cut it away (the
      // shafts seen from above) while its shadow stays (update's o.capOff)
      let cap = null;
      if (o.capOwn) {
        const g = G.roundBox(S - 0.1, 0.2, S - 0.1, 0.02, 2); g.translate(cx, top - 0.46, cz);
        if (tint) setColor(g, tint); else if (mat.vertexColors) setColor(g, tints[0]);
        G.boxUV(g, 2.4); cap = new T.Mesh(g, mat); cap.castShadow = true; cap.receiveShadow = true; cap.userData.mat = mat; root.add(cap);
      } else block(mat, cx - S / 2 + 0.05, top - 0.56, cz - S / 2 + 0.05, cx + S / 2 - 0.05, top - 0.36, cz + S / 2 - 0.05, 0.02, tint);
      for (const sg of [-1, 1]) for (let i = 0; i < 7; i++) {
        const u = -S / 2 + 0.14 + (i * (S - 0.28)) / 6;
        for (const [px, pz, ry] of [[cx + u, cz + sg * (S / 2 - 0.05), 0], [cx + sg * (S / 2 - 0.05), cz + u, Math.PI / 2]]) {
          const m = merlonGeo(0.95, 0.16); m.rotateY(ry); m.translate(px, top - 0.27, pz); add(mat, m, 2.4, tint);
        }
      }
      // wooden poles across each opening and sticking out of the cornice
      for (const y of [yO0 + oh * 0.33, yO0 + oh * 0.58]) {
        pole(M.danjal, [cx - S / 2 - 0.28, y, cz - S / 2 + wt / 2], [cx + S / 2 + 0.28, y, cz - S / 2 + wt / 2], 0.055, null, 8);
        pole(M.danjal, [cx - S / 2 - 0.28, y + 0.02, cz + S / 2 - wt / 2], [cx + S / 2 + 0.28, y + 0.02, cz + S / 2 - wt / 2], 0.055, null, 8);
        pole(M.danjal, [cx - S / 2 + wt / 2, y + 0.04, cz - S / 2 - 0.28], [cx - S / 2 + wt / 2, y + 0.04, cz + S / 2 + 0.28], 0.055, null, 8);
        pole(M.danjal, [cx + S / 2 - wt / 2, y + 0.06, cz - S / 2 - 0.28], [cx + S / 2 - wt / 2, y + 0.06, cz + S / 2 + 0.28], 0.055, null, 8);
      }
      for (const s of [-0.28, 0.28]) {
        pole(M.danjal, [cx + s * S, top - 0.45, cz - S / 2 - 0.05], [cx + s * S, top - 0.47, cz - S / 2 - 0.5], 0.06, null, 8);
        pole(M.danjal, [cx + s * S, top - 0.45, cz + S / 2 + 0.05], [cx + s * S, top - 0.47, cz + S / 2 + 0.5], 0.06, null, 8);
        pole(M.danjal, [cx - S / 2 - 0.05, top - 0.45, cz + s * S], [cx - S / 2 - 0.5, top - 0.47, cz + s * S], 0.06, null, 8);
        pole(M.danjal, [cx + S / 2 + 0.05, top - 0.45, cz + s * S], [cx + S / 2 + 0.5, top - 0.47, cz + s * S], 0.06, null, 8);
      }
      // the two diagonal walls inside (four triangular shafts), from the room ceiling to the tower roof
      const inner = S - 2 * wt, diag = inner * Math.SQRT2 + 0.06, y0 = o.shaftBottom == null ? baseY : o.shaftBottom, y1 = top - 0.5;
      for (const a of [45, -45]) {
        const g = G.roundBox(diag, y1 - y0, 0.12, 0.02, 1);
        g.applyMatrix4(new T.Matrix4().makeRotationY(a * D2R)); g.translate(cx, (y0 + y1) / 2, cz);
        add(o.inMat || M.plasterIn, g, 2.4);
      }
      return { cx, cz, S, inner, baseY, top, yO0, yO1, ow, oh, cap };
    }

    // ---------------------------------------------------------------- a generic courtyard house (other houses)
    function house(sp) {
      const r = W3D.rng(sp.seed || 1), tint = tints[1 + Math.floor(r() * (tints.length - 1))];
      const { x0, x1, z0, z1 } = sp, h = sp.h || 4.2 + r() * 0.6, t = 0.5;
      const mat = M.plaster;
      // outer walls as rounded blocks
      block(mat, x0, 0, z0, x1, h, z0 + t, 0.05, tint); block(mat, x0, 0, z1 - t, x1, h, z1, 0.05, tint);
      block(mat, x0, 0, z0 + t, x0 + t, h, z1 - t, 0.05, tint); block(mat, x1 - t, 0, z0 + t, x1, h, z1 - t, 0.05, tint);
      // the roof: around a courtyard when there is one
      const c = sp.court;
      if (c) {
        block(mat, x0 + t, h - 0.35, z0 + t, x1 - t, h, c.z0, 0.02, tint);
        block(mat, x0 + t, h - 0.35, c.z1, x1 - t, h, z1 - t, 0.02, tint);
        block(mat, x0 + t, h - 0.35, c.z0, c.x0, h, c.z1, 0.02, tint);
        block(mat, c.x1, h - 0.35, c.z0, x1 - t, h, c.z1, 0.02, tint);
        // courtyard walls
        block(mat, c.x0 - 0.3, 0, c.z0 - 0.3, c.x1 + 0.3, h, c.z0, 0.04, tint); block(mat, c.x0 - 0.3, 0, c.z1, c.x1 + 0.3, h, c.z1 + 0.3, 0.04, tint);
        block(mat, c.x0 - 0.3, 0, c.z0, c.x0, h, c.z1, 0.04, tint); block(mat, c.x1, 0, c.z0, c.x1 + 0.3, h, c.z1, 0.04, tint);
        add(M.sand, G.at(new T.PlaneGeometry(c.x1 - c.x0, c.z1 - c.z0).toNonIndexed(), (c.x0 + c.x1) / 2, 0.01, (c.z0 + c.z1) / 2, -Math.PI / 2, 0, 0), 4);
        parapet(c.x0 - 0.3, c.z0 - 0.3, c.x1 + 0.3, c.z1 + 0.3, h, 0.55, tint, { step: 0.6, style: "plain" });
      } else block(mat, x0 + t, h - 0.35, z0 + t, x1 - t, h, z1 - t, 0.02, tint);
      const pr = r(), style = sp.style || (pr < 0.42 ? "teeth" : pr < 0.74 ? "vents" : "plain");
      parapet(x0, z0, x1, z1, h, 0.85 + r() * 0.35, tint, { step: 0.5 + r() * 0.12, style });
      // a palm-rib shade on some roofs (where people sit and sleep in summer)
      if (!sp.noShade && r() < 0.45) {
        const w = 2.2 + r() * 1.3, d = 1.8 + r() * 1.0, ax = r() < 0.5 ? x0 + 0.45 : x1 - 0.45 - w, az = r() < 0.5 ? z0 + 0.45 : z1 - 0.45 - d;
        arish(ax, az, ax + w, az + d, h + 2.05);
        for (const [px, pz] of [[ax + 0.05, az + 0.05], [ax + w - 0.05, az + 0.05], [ax + 0.05, az + d - 0.05], [ax + w - 0.05, az + d - 0.05]]) pole(M.danjal, [px, h, pz], [px, h + 2.08, pz], 0.05, null, 7);
      }
      // a plinth band and the pole ends on the façades that face a lane or the sea
      for (const f of sp.faces || ["n", "s", "e", "w"]) {
        if (f === "n") { poleEnds(x0 + 0.3, z0, x1 - 0.3, z0, h - 0.22, 0, -1, 0.42); block(mat, x0 - 0.03, 0, z0 - 0.04, x1 + 0.03, 0.42, z0 + 0.02, 0.02, tint); }
        if (f === "s") { poleEnds(x0 + 0.3, z1, x1 - 0.3, z1, h - 0.22, 0, 1, 0.42); block(mat, x0 - 0.03, 0, z1 - 0.02, x1 + 0.03, 0.42, z1 + 0.04, 0.02, tint); }
        if (f === "w") { poleEnds(x0, z0 + 0.3, x0, z1 - 0.3, h - 0.22, -1, 0, 0.42); block(mat, x0 - 0.04, 0, z0 - 0.03, x0 + 0.02, 0.42, z1 + 0.03, 0.02, tint); }
        if (f === "e") { poleEnds(x1, z0 + 0.3, x1, z1 - 0.3, h - 0.22, 1, 0, 0.42); block(mat, x1 - 0.02, 0, z0 - 0.03, x1 + 0.04, 0.42, z1 + 0.03, 0.02, tint); }
      }
      for (const d of sp.doors || []) fakeDoor(d[0], d[1], d[2], d[3], d[4] || 1.2, d[5] || 2.2, d[6]);
      for (const w of sp.windows || []) fakeWindow(w[0], w[1], w[2], w[3], w[4], w[5] || 0.7, w[6] || 0.95);
      if (sp.tower) sp.tw = barjeel(sp.tower[0], sp.tower[1], h, { size: sp.tower[2] || 2.6, h: sp.tower[3] || 5.6, mat: M.plaster, tint, inMat: M.plaster, shaftBottom: h - 0.4 });
      // dusk: a lantern on the roof where the family sits and sleeps in summer, one in the courtyard (own random stream)
      { const rl = W3D.rng((sp.seed || 1) * 13 + 7);
        if (rl() < 0.65) { const lx = rl() < 0.5 ? x0 + 1.0 : x1 - 1.0, lz = rl() < 0.5 ? z0 + 1.0 : z1 - 1.0, p = lantern(lx, h, lz, 1.25); glows.push([p[0], p[1] + 0.05, p[2], 1.5, 1.15]); }
        if (c) { const p = lantern((c.x0 + c.x1) / 2 + (rl() - 0.5) * 1.5, 0.02, (c.z0 + c.z1) / 2 + (rl() - 0.5) * 1.5, 1.3); glows.push([p[0], p[1] + 0.1, p[2], 2.6, 0.9]); }
      }
      if (!sp.noProps) roofProps(x0 + 0.5, x1 - 0.5, z0 + 0.5, z1 - 0.5, h, sp.seed || 1);
      return { h, tint };
    }

    // ---------------------------------------------------------------- the grandfather's house (the hero)
    const HERO = { x0: -6, x1: 6, z0: -5, z1: 5, roof: 4.3, ceil: 3.97 };
    const ROOM = { x0: -5.5, x1: -0.5, z0: -4.5, z1: 0.0, floor: 0.04 };
    const DOOR = { x: -3.0, w: 1.25, h: 2.3 };
    const TW = { cx: -3.0, cz: -2.25, S: 2.8 };
    const tH = tints[0];
    {
      const P = M.plasterHero, PI = M.plasterIn, r0 = HERO.roof;
      // the majlis door is on the north (sea) façade, under the tower: x −3.625..−2.375, with a lattice above it and
      // a window on each side; outer layer (exterior plaster) and inner layer (room plaster)
      const dx0 = DOOR.x - DOOR.w / 2;
      const nOut = [{ x: dx0 + 6, y: 0, w: DOOR.w, h: DOOR.h }, { x: dx0 + 6, y: 2.6, w: DOOR.w, h: 0.62 }, { x: -4.9 + 6, y: 1.05, w: 0.7, h: 1.05 }, { x: -1.8 + 6, y: 1.05, w: 0.7, h: 1.05 }];
      slab(P, HERO.x0, HERO.z0 + 0.14, HERO.x1, HERO.z0 + 0.14, 0, r0, 0.28, nOut, tH);
      const nIn = [{ x: dx0 + 5.5, y: 0, w: DOOR.w, h: DOOR.h }, { x: dx0 + 5.5, y: 2.6, w: DOOR.w, h: 0.62 }, { x: -4.9 + 5.5, y: 1.05, w: 0.7, h: 1.05 }, { x: -1.8 + 5.5, y: 1.05, w: 0.7, h: 1.05 }];
      slab(PI, HERO.x0 + 0.5, HERO.z0 + 0.39, ROOM.x1 + 0.05, HERO.z0 + 0.39, 0, HERO.ceil, 0.22, nIn, tH);
      // west wall on the lane: outer layer whole, inner layer with two niches (s runs from z = 0 at s = 0 to z = −4.5)
      slab(P, HERO.x0 + 0.14, HERO.z1, HERO.x0 + 0.14, HERO.z0, 0, r0, 0.28, [], tH);
      slab(PI, HERO.x0 + 0.4, 0, HERO.x0 + 0.4, HERO.z0 + 0.5, 0, HERO.ceil, 0.22, [{ x: 0.95, y: 1.1, w: 0.62, h: 0.9, arch: 0.45 }, { x: 2.95, y: 1.1, w: 0.62, h: 0.9, arch: 0.45 }], tH);
      // east and south walls of the house (outer), the partitions of the majlis
      slab(P, HERO.x1 - 0.25, HERO.z0, HERO.x1 - 0.25, HERO.z1, 0, r0, 0.5, [], tH);
      slab(P, HERO.x1, HERO.z1 - 0.25, HERO.x0, HERO.z1 - 0.25, 0, r0, 0.5, [{ x: 3.2, y: 0, w: 1.2, h: 2.25 }], tH);
      slab(PI, ROOM.x1 + 0.17, ROOM.z0, ROOM.x1 + 0.17, ROOM.z1 + 0.35, 0, HERO.ceil, 0.34, [{ x: 3.35, y: 0, w: 0.95, h: 2.15 }, { x: 0.9, y: 1.1, w: 0.55, h: 0.75, arch: 0.4 }, { x: 2.0, y: 1.1, w: 0.55, h: 0.75, arch: 0.4 }], tH);
      slab(PI, ROOM.x1 + 0.34, ROOM.z1 + 0.17, ROOM.x0 - 0.0, ROOM.z1 + 0.17, 0, HERO.ceil, 0.34, [{ x: 1.0, y: 1.0, w: 0.6, h: 0.85, arch: 0.45 }, { x: 3.6, y: 1.0, w: 0.6, h: 0.85, arch: 0.45 }], tH);
      // the rest of the house: rooms around a courtyard (closed volumes)
      block(P, 0.0, 0, -4.75, 5.75, r0, -1.0, 0.03, tH); // north-east rooms
      block(P, -5.75, 0, 0.55, -1.0, r0, 4.75, 0.03, tH); // south-west rooms
      add(M.sand, G.at(new T.PlaneGeometry(5.3, 5.3).toNonIndexed(), 3.05, 0.01, 2.05, -Math.PI / 2, 0, 0), 4); // courtyard floor
      block(P, -1.0, 0, -0.6, 0.4, r0, 4.75, 0.03, tH); // the corridor block between the majlis and the courtyard
      // roof slab: over the majlis with the shaft hole, and over the rest
      const hs = TW.S / 2 - 0.2; // inner half size of the tower
      const holeX0 = TW.cx - hs, holeX1 = TW.cx + hs, holeZ0 = TW.cz - hs, holeZ1 = TW.cz + hs;
      block(P, HERO.x0, HERO.ceil, HERO.z0, holeX0, r0, 0.6, 0.02, tH);
      block(P, holeX1, HERO.ceil, HERO.z0, 0.4, r0, 0.6, 0.02, tH);
      block(P, holeX0, HERO.ceil, HERO.z0, holeX1, r0, holeZ0, 0.02, tH);
      block(P, holeX0, HERO.ceil, holeZ1, holeX1, r0, 0.6, 0.02, tH);
      block(P, 0.4, HERO.ceil, HERO.z0, HERO.x1, r0, -0.6, 0.02, tH);
      block(P, HERO.x0, HERO.ceil, 0.6, -1.0, r0, HERO.z1, 0.02, tH);
      // parapets: around the house, around the courtyard
      parapet(HERO.x0, HERO.z0, HERO.x1, HERO.z1, r0, 1.0, tH, { mat: P, step: 0.5 });
      parapet(0.4, -0.6, 5.72, 4.72, r0, 0.55, tH, { mat: P, step: 0.55, style: "plain" });
      // plinth, pole ends, rain spouts on the lane and sea façades
      block(P, HERO.x0 - 0.04, 0, HERO.z0, HERO.x0 + 0.02, 0.45, HERO.z1, 0.02, tH);
      block(P, HERO.x0, 0, HERO.z0 - 0.04, dx0 - 0.25, 0.45, HERO.z0 + 0.02, 0.02, tH);
      block(P, dx0 + DOOR.w + 0.25, 0, HERO.z0 - 0.04, HERO.x1, 0.45, HERO.z0 + 0.02, 0.02, tH);
      poleEnds(HERO.x0, HERO.z1 - 0.2, HERO.x0, HERO.z0 + 0.2, HERO.ceil + 0.1, -1, 0, 0.34, 0.3);
      poleEnds(HERO.x0 + 0.2, HERO.z0, HERO.x1 - 0.2, HERO.z0, HERO.ceil + 0.1, 0, -1, 0.34, 0.3);
      for (const z of [3.4, -3.9]) pole(M.danjal, [HERO.x0 + 0.1, r0 + 0.08, z], [HERO.x0 - 0.75, r0 + 0.02, z], 0.08, null, 10); // rain spouts (marzam)
      for (const x of [-5.4, 1.6, 4.6]) pole(M.danjal, [x, r0 + 0.08, HERO.z0 + 0.1], [x, r0 + 0.02, HERO.z0 - 0.75], 0.08, null, 10);
      // the dakka benches on both sides of the door, under the windows
      block(P, HERO.x0 + 0.3, 0, HERO.z0 - 0.55, dx0 - 0.3, 0.48, HERO.z0 + 0.02, 0.05, tH);
      block(P, dx0 + DOOR.w + 0.3, 0, HERO.z0 - 0.55, -0.2, 0.48, HERO.z0 + 0.02, 0.05, tH);
      // pilasters framing the door (raised plaster) and the carved band above the lattice
      block(P, dx0 - 0.2, 0.45, HERO.z0 - 0.06, dx0 - 0.08, 3.35, HERO.z0 + 0.02, 0.02, tH);
      block(P, dx0 + DOOR.w + 0.08, 0.45, HERO.z0 - 0.06, dx0 + DOOR.w + 0.2, 3.35, HERO.z0 + 0.02, 0.02, tH);
      block(P, dx0 - 0.3, 3.3, HERO.z0 - 0.08, dx0 + DOOR.w + 0.3, 3.45, HERO.z0 + 0.02, 0.02, tH);
      // door frame, threshold, lintel (through the wall)
      block(M.woodDark, dx0 - 0.1, 0, HERO.z0 - 0.02, dx0 + DOOR.w + 0.1, 0.1, HERO.z0 + 0.55, 0.02, null, 1.2);
      block(M.woodDark, dx0 - 0.16, DOOR.h, HERO.z0 - 0.04, dx0 + DOOR.w + 0.16, DOOR.h + 0.2, HERO.z0 + 0.56, 0.02, null, 1.2);
      block(M.woodDark, dx0 - 0.12, 0.1, HERO.z0 - 0.04, dx0, DOOR.h, HERO.z0 + 0.56, 0.015, null, 1.2);
      block(M.woodDark, dx0 + DOOR.w, 0.1, HERO.z0 - 0.04, dx0 + DOOR.w + 0.12, DOOR.h, HERO.z0 + 0.56, 0.015, null, 1.2);
      // the gypsum lattice over the door (the sun comes through it in a pattern)
      const lat = new T.PlaneGeometry(DOOR.w + 0.04, 0.64).toNonIndexed();
      const luv = lat.attributes.uv; for (let i = 0; i < luv.count; i++) { luv.setXY(i, luv.getX(i) * 2.1, luv.getY(i) * 1.07); }
      lat.translate(DOOR.x, 2.6 + 0.31, HERO.z0 + 0.27);
      B.add(M.lattice, lat, null);
      // the windows beside the door: bars, open shutters, sill and lintel
      for (const zx of [-4.55, -1.45]) {
        for (let i = 1; i < 5; i++) pole(M.iron, [zx - 0.35 + i * 0.14, 1.05, HERO.z0 + 0.12], [zx - 0.35 + i * 0.14, 2.1, HERO.z0 + 0.12], 0.013, null, 6);
        for (const s of [-1, 1]) { const g = G.roundBox(0.36, 1.05, 0.045, 0.01); g.applyMatrix4(new T.Matrix4().makeRotationY(s * 1.25)); g.translate(zx + s * 0.52, 1.58, HERO.z0 - 0.17); B.add(M.wood, g, 1.2); }
        block(M.woodDark, zx - 0.45, 0.98, HERO.z0 - 0.06, zx + 0.45, 1.06, HERO.z0 + 0.3, 0.01, null, 1.2);
        block(M.woodDark, zx - 0.5, 2.1, HERO.z0 - 0.06, zx + 0.5, 2.2, HERO.z0 + 0.3, 0.01, null, 1.2);
      }
      fakeWindow(HERO.x0 - 0.02, 1.72, 2.6, -1, 0, 0.7, 0.95);
      fakeWindow(2.55, 1.62, HERO.z0 - 0.02, 0, -1, 0.7, 0.95);
      fakeWindow(4.4, 1.62, HERO.z0 - 0.02, 0, -1, 0.7, 0.95);
      fakeDoor(HERO.x0, -0.6 + 3.0, -1, 0, 1.0, 2.1);
    }
    // the open door leaves of the majlis (hinged at the jambs on the inner face, swung into the room, +z)
    const doorLeaves = [];
    for (const s of [-1, 1]) {
      const w = DOOR.w / 2 - 0.02, geo = new T.BoxGeometry(w, DOOR.h - 0.12, 0.075);
      geo.translate(w / 2, 0, 0);
      const leaf = new T.Mesh(geo, M.door); leaf.castShadow = leaf.receiveShadow = true;
      const pivot = new T.Group(); pivot.position.set(DOOR.x + s * (DOOR.w / 2 - 0.01), 0.1 + (DOOR.h - 0.12) / 2, HERO.z0 + 0.5);
      pivot.add(leaf); root.add(pivot); doorLeaves.push({ pivot, s });
    }
    // the closed leaf points along ∓z toward the middle of the doorway; open = 1 swings it about 115° into the room (+x)
    function setDoorAngles(open) {
      for (const d of doorLeaves) {
        // s = +1: hinge on the east jamb, closed leaf points −x (rotation π); s = −1: west jamb, points +x (rotation 0)
        const closed = d.s > 0 ? Math.PI : 0;
        d.pivot.rotation.y = closed + d.s * 2.0 * open;
      }
    }
    setDoorAngles(0.92);

    // ---------------------------------------------------------------- the barjeel over the majlis
    const tower = barjeel(TW.cx, TW.cz, HERO.roof, { size: TW.S, h: 6.3, solid: 2.3, mat: M.plasterHero, inMat: M.plasterIn, shaftBottom: HERO.ceil, tint: tH, capOwn: true });

    // ---------------------------------------------------------------- the majlis inside
    {
      // floor
      add(M.floorIn, G.at(new T.PlaneGeometry(ROOM.x1 - ROOM.x0 + 0.1, ROOM.z1 - ROOM.z0 + 0.1).toNonIndexed(), (ROOM.x0 + ROOM.x1) / 2, ROOM.floor, (ROOM.z0 + ROOM.z1) / 2, -Math.PI / 2, 0, 0), 2.4, tints[0]);
      // ceiling: the palm mat and the mangrove poles (danjal) across the room, framing the shaft
      const hs = TW.S / 2 - 0.2, hx0 = TW.cx - hs, hx1 = TW.cx + hs, hz0 = TW.cz - hs, hz1 = TW.cz + hs;
      const ceil = HERO.ceil;
      const matPlane = (x0, x1, z0, z1) => { const g = G.at(new T.PlaneGeometry(x1 - x0, z1 - z0).toNonIndexed(), (x0 + x1) / 2, ceil - 0.005, (z0 + z1) / 2, Math.PI / 2, 0, 0); G.boxUV(g, 0.6); B.add(M.mat, g, null); };
      matPlane(ROOM.x0, hx0, ROOM.z0, ROOM.z1); matPlane(hx1, ROOM.x1, ROOM.z0, ROOM.z1); matPlane(hx0, hx1, ROOM.z0, hz0); matPlane(hx0, hx1, hz1, ROOM.z1);
      for (let x = ROOM.x0 + 0.18; x < ROOM.x1 - 0.1; x += 0.3) {
        const jit = (W3D.hash2(Math.round(x * 100), 7, 1) - 0.5) * 0.02, r = 0.062 + jit;
        if (x > hx0 - 0.05 && x < hx1 + 0.05) { pole(M.danjalIn, [x, ceil - r, ROOM.z0 - 0.15], [x, ceil - r, hz0 - 0.12], r, null, 9); pole(M.danjalIn, [x, ceil - r, hz1 + 0.12], [x, ceil - r, ROOM.z1 + 0.15], r, null, 9); }
        else pole(M.danjalIn, [x, ceil - r, ROOM.z0 - 0.15], [x, ceil - r, ROOM.z1 + 0.15], r, null, 9);
      }
      // header beams around the shaft opening
      block(M.woodDark, hx0 - 0.16, ceil - 0.2, hz0 - 0.16, hx1 + 0.16, ceil, hz0, 0.02, null, 1.2);
      block(M.woodDark, hx0 - 0.16, ceil - 0.2, hz1, hx1 + 0.16, ceil, hz1 + 0.16, 0.02, null, 1.2);
      block(M.woodDark, hx0 - 0.16, ceil - 0.18, hz0, hx0, ceil, hz1, 0.02, null, 1.2);
      block(M.woodDark, hx1, ceil - 0.18, hz0, hx1 + 0.16, ceil, hz1, 0.02, null, 1.2);
      // niche backs (darker boxes inside the wall behind the niche holes) — the outer layer already closes them
      // the sadu rug under the tower
      const rug = new T.PlaneGeometry(2.2, 3.1).toNonIndexed(); rug.rotateX(-Math.PI / 2); rug.rotateY(Math.PI / 2); rug.translate(TW.cx - 0.1, ROOM.floor + 0.012, TW.cz + 0.05);
      const rugM = new T.Mesh(rug, M.sadu); rugM.receiveShadow = true; root.add(rugM);
      // floor cushions along the west wall, the two north corners (beside the door) and the east wall; back cushions; bolsters
      const seat = (x0, z0, x1, z1, mat) => block(mat, x0, ROOM.floor, z0, x1, ROOM.floor + 0.17, z1, 0.06, null, 0.5);
      seat(ROOM.x0 + 0.05, ROOM.z0 + 0.05, ROOM.x0 + 0.72, ROOM.z1 - 0.05, M.cushion);
      seat(ROOM.x0 + 0.75, ROOM.z0 + 0.05, -3.95, ROOM.z0 + 0.72, M.cushion);
      seat(-2.05, ROOM.z0 + 0.05, ROOM.x1 - 0.05, ROOM.z0 + 0.72, M.cushion);
      seat(ROOM.x1 - 0.72, ROOM.z0 + 0.75, ROOM.x1 - 0.05, ROOM.z1 - 1.25, M.cushion);
      for (let z = ROOM.z0 + 0.1; z < ROOM.z1 - 0.5; z += 0.62) block(M.cushion2, ROOM.x0 + 0.05, ROOM.floor + 0.17, z, ROOM.x0 + 0.3, ROOM.floor + 0.66, z + 0.58, 0.09, null, 0.5);
      for (let z = ROOM.z0 + 0.8; z < ROOM.z1 - 1.4; z += 0.62) block(M.cushion2, ROOM.x1 - 0.3, ROOM.floor + 0.17, z, ROOM.x1 - 0.05, ROOM.floor + 0.66, z + 0.58, 0.09, null, 0.5);
      for (const x of [ROOM.x0 + 0.35, -4.6, -1.4]) if (x > -5.2) block(M.cushion2, x, ROOM.floor + 0.17, ROOM.z0 + 0.05, x + 0.58, ROOM.floor + 0.62, ROOM.z0 + 0.3, 0.09, null, 0.5);
      for (const [x, z, a] of [[-3.82, ROOM.z0 + 0.42, 0], [-2.18, ROOM.z0 + 0.42, 0], [ROOM.x0 + 0.42, ROOM.z1 - 0.3, 90], [ROOM.x1 - 0.4, ROOM.z1 - 1.4, 90]]) {
        const g = new T.CylinderGeometry(0.13, 0.13, 0.62, 16).toNonIndexed(); g.rotateZ(Math.PI / 2); g.rotateY(a * D2R); g.translate(x, ROOM.floor + 0.3, z); G.boxUV(g, 0.5); B.add(M.cushion2, g, null);
      }
      // the clay water jar (hib) on a wooden stand by the chest, with a cup
      jar(-1.45, ROOM.floor, ROOM.z1 - 0.5, 1.0, true);
      // the wooden chest (mandoos) with brass bands, against the south wall
      chest(-2.9, ROOM.floor, ROOM.z1 - 0.45, 0);
      // a brass coffee pot and cups on a tray by the cushions
      dallah(-4.35, ROOM.floor, -2.7);
      // lanterns in the two niches of the south wall
      glows.push([...lantern(-4.06, 1.0, 0.17, 0.85), 0.9, 0.8]);
      glows.push([...lantern(-1.46, 1.0, 0.17, 0.85), 0.9, 0.8]);
      // a small jar in a niche of the west wall; the inner doorway to the house is dark
      jar(-5.6, 1.05, -0.9, 0.35, false);
      add(M.dark, G.at(new T.PlaneGeometry(1.1, 2.3).toNonIndexed(), -0.08, 1.15, -0.68, 0, -Math.PI / 2, 0), 2.4);
      // a woven palm mat under the sadu rug
      { const g = G.at(new T.PlaneGeometry(3.7, 4.0).toNonIndexed(), TW.cx - 0.2, ROOM.floor + 0.006, TW.cz - 0.05, -Math.PI / 2, 0, 0); G.boxUV(g, 0.6); B.add(M.mat, g, null); }
      // a wooden shelf on the west wall with small jars, a brass bowl and folded cloths
      block(M.woodDark, ROOM.x0 - 0.02, 1.86, -3.95, ROOM.x0 + 0.27, 1.92, -1.25, 0.01, null, 1.2);
      for (const z of [-3.75, -2.6, -1.45]) block(M.woodDark, ROOM.x0 - 0.02, 1.68, z - 0.03, ROOM.x0 + 0.07, 1.86, z + 0.03, 0.005, null, 1.2);
      jar(ROOM.x0 + 0.14, 1.92, -3.6, 0.28, false); jar(ROOM.x0 + 0.14, 1.92, -3.25, 0.22, false); jar(ROOM.x0 + 0.14, 1.92, -1.6, 0.3, false);
      { const bowl = new T.SphereGeometry(0.09, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).toNonIndexed(); bowl.scale(1, 0.6, 1); bowl.translate(ROOM.x0 + 0.14, 1.92 + 0.055, -2.85); B.add(M.brass, bowl, null); }
      block(M.cloth, ROOM.x0 + 0.02, 1.92, -2.45, ROOM.x0 + 0.25, 1.99, -1.95, 0.02, null, 0.5); block(M.cushion, ROOM.x0 + 0.03, 1.99, -2.42, ROOM.x0 + 0.24, 2.05, -1.98, 0.02, null, 0.5);
      // a lantern hanging from a ceiling pole near the door, on a thin chain
      glows.push([...lantern(-4.15, 2.3, -3.85, 1.0), 0.9, 0.8]);
      pole(M.iron, [-4.15, HERO.ceil - 0.08, -3.85], [-4.15, 2.3 + 0.37, -3.85], 0.005, null, 4);
    }

    // ---------------------------------------------------------------- props
    function jar(x, y, z, k, stand) {
      const pts = [[0.0, 0], [0.11, 0.0], [0.16, 0.05], [0.25, 0.22], [0.28, 0.38], [0.26, 0.52], [0.18, 0.64], [0.1, 0.7], [0.085, 0.76], [0.11, 0.8], [0.1, 0.82], [0.075, 0.8]].map(([a, b]) => new T.Vector2(a * k, b * k));
      const g = new T.LatheGeometry(pts, 28).toNonIndexed();
      const yy = stand ? y + 0.42 * k : y;
      g.translate(x, yy, z); B.add(M.clay, g, null);
      if (stand) {
        for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.4; pole(M.woodDark, [x + Math.cos(a) * 0.3 * k, y, z + Math.sin(a) * 0.3 * k], [x + Math.cos(a) * 0.16 * k, yy + 0.08 * k, z + Math.sin(a) * 0.16 * k], 0.025 * k + 0.01, null, 6); }
        const ring = new T.TorusGeometry(0.2 * k, 0.025, 6, 20).toNonIndexed(); ring.rotateX(Math.PI / 2); ring.translate(x, yy + 0.06 * k, z); B.add(M.woodDark, ring, null);
        const cup = new T.CylinderGeometry(0.045, 0.035, 0.08, 12).toNonIndexed(); cup.translate(x + 0.02, yy + 0.84 * k, z); B.add(M.brass, cup, null);
      }
    }
    function chest(x, y, z, rot) {
      const g = G.roundBox(1.05, 0.5, 0.55, 0.02); g.translate(x, y + 0.1 + 0.25, z); B.add(M.woodDark, g, 1.0);
      const lid = G.roundBox(1.08, 0.08, 0.58, 0.02); lid.translate(x, y + 0.64, z); B.add(M.woodDark, lid, 1.0);
      for (const dx of [-0.48, 0.48]) for (const dz of [-0.22, 0.22]) { const l = G.roundBox(0.08, 0.12, 0.08, 0.01); l.translate(x + dx, y + 0.06, z + dz); B.add(M.woodDark, l, 1.0); }
      for (const dx of [-0.36, -0.12, 0.12, 0.36]) { const b = G.roundBox(0.05, 0.5, 0.012, 0.004); b.translate(x + dx, y + 0.35, z - 0.28); B.add(M.brass, b, null); }
      const pl = G.roundBox(0.18, 0.12, 0.012, 0.004); pl.translate(x, y + 0.5, z - 0.285); B.add(M.brass, pl, null);
      for (let i = 0; i < 9; i++) { const s = new T.SphereGeometry(0.012, 8, 6).toNonIndexed(); s.translate(x - 0.44 + i * 0.11, y + 0.18, z - 0.285); B.add(M.brass, s, null); const s2 = s.clone(); s2.translate(0, 0.34, 0); B.add(M.brass, s2, null); }
    }
    function dallah(x, y, z) {
      const tray = new T.CylinderGeometry(0.26, 0.24, 0.02, 32).toNonIndexed(); tray.translate(x, y + 0.01, z); B.add(M.brass, tray, null);
      const pts = [[0, 0], [0.09, 0], [0.1, 0.02], [0.11, 0.08], [0.1, 0.13], [0.06, 0.17], [0.05, 0.22], [0.07, 0.25], [0.06, 0.28], [0.035, 0.3], [0.02, 0.33], [0.0, 0.34]].map(([a, b]) => new T.Vector2(a, b));
      const d = new T.LatheGeometry(pts, 24).toNonIndexed(); d.translate(x - 0.08, y + 0.02, z); B.add(M.brass, d, null);
      const spout = new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(x - 0.02, y + 0.14, z), new T.Vector3(x + 0.06, y + 0.2, z), new T.Vector3(x + 0.08, y + 0.3, z)), 8, 0.012, 6).toNonIndexed(); B.add(M.brass, spout, null);
      for (let i = 0; i < 3; i++) { const c = new T.CylinderGeometry(0.03, 0.022, 0.045, 12).toNonIndexed(); c.translate(x + 0.1 + (i % 2) * 0.05, y + 0.042, z - 0.08 + i * 0.07); B.add(M.cloth, c, null); }
    }
    // roof life on the other houses: a low bed, jars by the parapet, a palm mat drying, a washing line (own random stream)
    function roofProps(x0, x1, z0, z1, h, seed) {
      const rp = W3D.rng(seed * 31 + 11), y = h, W = x1 - x0, D = z1 - z0;
      if (W < 5 || D < 5) return;
      if (rp() < 0.6) { // a low wooden bed along one wall
        const alongX = rp() < 0.5, bw = alongX ? 2.0 : 1.1, bd = alongX ? 1.1 : 2.0;
        const bx = alongX ? x0 + 1.2 + rp() * (W - 4.4) : (rp() < 0.5 ? x0 + 0.75 : x1 - 0.75 - bw), bz = alongX ? (rp() < 0.5 ? z0 + 0.75 : z1 - 0.75 - bd) : z0 + 1.2 + rp() * (D - 4.4);
        block(M.woodDark, bx, y + 0.3, bz, bx + bw, y + 0.37, bz + bd, 0.02, null, 1.2);
        for (const [px, pz] of [[bx + 0.05, bz + 0.05], [bx + bw - 0.05, bz + 0.05], [bx + 0.05, bz + bd - 0.05], [bx + bw - 0.05, bz + bd - 0.05]]) block(M.woodDark, px - 0.035, y, pz - 0.035, px + 0.035, y + 0.31, pz + 0.035, 0.01, null, 1.2);
        block(rp() < 0.5 ? M.cloth : M.sadu, bx + 0.08, y + 0.37, bz + 0.08, bx + bw - 0.08, y + 0.47, bz + bd - 0.08, 0.04, null, 0.5);
      }
      const nj = 1 + Math.floor(rp() * 3); // clay jars by the parapet
      for (let i = 0; i < nj; i++) { const onX = rp() < 0.5; const jx = onX ? x0 + 0.85 + rp() * (W - 1.7) : (rp() < 0.5 ? x0 + 0.8 : x1 - 0.8), jz = onX ? (rp() < 0.5 ? z0 + 0.8 : z1 - 0.8) : z0 + 0.85 + rp() * (D - 1.7); jar(jx, y, jz, 0.55 + rp() * 0.3, false); }
      if (rp() < 0.5) { const mx = x0 + 1.0 + rp() * (W - 3.5), mz = rp() < 0.5 ? z0 + 0.9 : z1 - 2.4; const g = G.at(new T.PlaneGeometry(1.4, 1.5).toNonIndexed(), mx + 0.7, y + 0.012, mz + 0.75, -Math.PI / 2, 0, rp() * 0.6); G.boxUV(g, 0.6); B.add(M.mat, g, null); }
      if (rp() < 0.4) { // a washing line with cloths between two poles
        const lz = rp() < 0.5 ? z0 + 1.3 : z1 - 1.3, la = x0 + 1.2, lb = Math.min(x1 - 1.2, la + 2.5 + rp() * 2.0);
        pole(M.danjal, [la, y, lz], [la, y + 1.75, lz], 0.03, null, 6); pole(M.danjal, [lb, y, lz], [lb, y + 1.75, lz], 0.03, null, 6);
        pole(M.rope, [la, y + 1.7, lz], [lb, y + 1.66, lz], 0.006, null, 4);
        for (let k = 0; k < 3; k++) { const cx = la + (lb - la) * (0.2 + k * 0.28), cw = 0.45 + rp() * 0.25, ch = 0.5 + rp() * 0.3; const g = new T.PlaneGeometry(cw, ch).toNonIndexed(); g.translate(cx, y + 1.67 - ch / 2, lz); B.add(M.sail, g, null); }
      }
    }
    function lantern(x, y, z, k) {
      const base = new T.CylinderGeometry(0.09 * k, 0.1 * k, 0.03 * k, 12).toNonIndexed(); base.translate(x, y + 0.015 * k, z); B.add(M.brass, base, null);
      const top = new T.ConeGeometry(0.1 * k, 0.09 * k, 12).toNonIndexed(); top.translate(x, y + 0.3 * k, z); B.add(M.brass, top, null);
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.785; pole(M.brass, [x + Math.cos(a) * 0.08 * k, y + 0.03 * k, z + Math.sin(a) * 0.08 * k], [x + Math.cos(a) * 0.08 * k, y + 0.26 * k, z + Math.sin(a) * 0.08 * k], 0.006 * k, null, 5); }
      const ring = new T.TorusGeometry(0.03 * k, 0.006 * k, 6, 12).toNonIndexed(); ring.translate(x, y + 0.37 * k, z); B.add(M.brass, ring, null);
      const glass = new T.CylinderGeometry(0.075 * k, 0.075 * k, 0.22 * k, 12, 1, true); const gm = new T.Mesh(glass, M.glass); gm.position.set(x, y + 0.145 * k, z); root.add(gm);
      const fl = new T.SphereGeometry(0.018 * k, 10, 8); fl.scale(1, 1.8, 1); const fm = new T.Mesh(fl, M.flame); fm.position.set(x, y + 0.12 * k, z); root.add(fm);
      return [x, y + 0.13 * k, z];
    }

    // ---------------------------------------------------------------- the other houses of the quarter
    const houses = [];
    const H = (sp) => houses.push(Object.assign(house(sp), sp));
    // west of the lane (front row on the beach, then inland)
    H({ x0: -20.5, x1: -9.5, z0: -5.4, z1: 3.0, seed: 3, court: { x0: -17.5, x1: -13.4, z0: -2.4, z1: 0.6 }, faces: ["n", "e"], doors: [[-9.5, -0.6, 1, 0, 1.1, 2.15]], windows: [[-9.48, 1.7, -3.6, 1, 0], [-9.48, 1.7, 1.6, 1, 0], [-12.6, 1.7, -5.42, 0, -1], [-16.6, 1.7, -5.42, 0, -1]], tower: [-17.8, -3.1, 2.5, 5.2] });
    H({ x0: -19.8, x1: -9.5, z0: 3.4, z1: 12.4, seed: 5, h: 7.4, faces: ["e"], doors: [[-9.5, 9.6, 1, 0, 1.15, 2.2]], windows: [[-9.48, 1.8, 5.8, 1, 0], [-9.48, 5.2, 5.8, 1, 0], [-9.48, 5.2, 9.6, 1, 0], [-9.48, 5.2, 11.4, 1, 0]] });
    H({ x0: -21.2, x1: -9.5, z0: 12.8, z1: 22.0, seed: 7, court: { x0: -18.0, x1: -13.2, z0: 15.0, z1: 19.6 }, faces: ["e"], doors: [[-9.5, 14.6, 1, 0]], windows: [[-9.48, 1.7, 18.2, 1, 0], [-9.48, 1.7, 20.6, 1, 0]] });
    // east of the hero (front row)
    H({ x0: 6.4, x1: 16.8, z0: -5.3, z1: 5.0, seed: 11, h: 7.6, faces: ["n", "s"], windows: [[8.4, 1.8, -5.32, 0, -1], [8.4, 5.3, -5.32, 0, -1], [11.6, 5.3, -5.32, 0, -1], [14.6, 5.3, -5.32, 0, -1], [14.6, 1.8, -5.32, 0, -1]] });
    H({ x0: 17.2, x1: 28.6, z0: -5.6, z1: 4.6, seed: 13, court: { x0: 20.0, x1: 25.2, z0: -2.4, z1: 2.0 }, faces: ["n"], windows: [[19.6, 1.7, -5.62, 0, -1], [26.4, 1.7, -5.62, 0, -1]], tower: [21.0, -3.6, 2.7, 6.0] });
    H({ x0: 29.0, x1: 39.0, z0: -5.9, z1: 4.4, seed: 17, faces: ["n"], windows: [[31.2, 1.7, -5.92, 0, -1], [35.6, 1.7, -5.92, 0, -1]] });
    // inland rows (south of the lane along z 5..8.6)
    const inland = [[-21, -9.8, 8.8, 19.5, 19, true], [-6.2, 5.6, 8.6, 19.0, 23, false, [-1.5, 12.4]], [6.2, 18.0, 8.8, 18.8, 29, true], [18.4, 29.6, 8.6, 19.6, 31, false], [-6.5, 6.0, 22.6, 33.0, 37, true], [6.6, 18.6, 22.4, 32.6, 41, false, [12.0, 27.0]], [-21.0, -7.2, 22.8, 33.6, 43, false], [19.0, 30.6, 23.0, 34.0, 47, true], [-34, -22.5, -5.2, 6.0, 53, true], [-34.5, -22.4, 7.0, 19.0, 59, false, [-28.0, 13.4]], [-35, -22.0, 21.0, 33.0, 61, true], [30.8, 41, 7.4, 19.6, 67, true], [40.0, 52, -5.8, 5.6, 71, false, [46, -1]], [-46, -35.2, -4.8, 6.4, 73, false]];
    for (const [x0, x1, z0, z1, seed, court, tower] of inland) {
      const cw = (x1 - x0) * 0.42, cd = (z1 - z0) * 0.42, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      H({ x0, x1, z0, z1, seed, h: 4.0 + W3D.hash2(seed, 1, 2) * 3.6, court: court ? { x0: cx - cw / 2, x1: cx + cw / 2, z0: cz - cd / 2, z1: cz + cd / 2 } : null, faces: ["n", "s", "e", "w"], tower: tower ? [tower[0], tower[1], 2.4 + W3D.hash2(seed, 3, 4) * 0.5, 5.0 + W3D.hash2(seed, 5, 6) * 1.6] : null,
        doors: [[x0 + (x1 - x0) * 0.4, z0, 0, -1, 1.1, 2.15]], windows: [[x0 + (x1 - x0) * 0.75, 1.7, z0 - 0.01, 0, -1]] });
    }
    // far houses along the shore and inland: simple plastered blocks with parapets (they live in the haze)
    {
      const rr = W3D.rng(99);
      for (let i = 0; i < 70; i++) {
        let x = -150 + rr() * 300, z = -4 + rr() * 120; if (Math.abs(x) < 54 && z < 40) continue;
        const w = 7 + rr() * 9, d = 7 + rr() * 9, h = 3.8 + rr() * 4.5, tint = tints[1 + Math.floor(rr() * 6)];
        if (z - d / 2 < -5) z = -5 + d / 2 + rr() * 2;
        block(M.plaster, x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2, 0.06, tint);
        parapet(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, 0.9, tint, { step: 0.55, style: rr() < 0.4 ? "teeth" : "plain" });
        if (rr() < 0.18) barjeel(x + (rr() - 0.5) * w * 0.4, z + (rr() - 0.5) * d * 0.4, h, { size: 2.4, h: 5.2, mat: M.plaster, tint, inMat: M.plaster, shaftBottom: h - 0.3 });
        { const rw = W3D.rng(1000 + i); // a window that glows at dusk (its own random stream: the houses stay where they were)
          for (let k = 0; k < 2; k++) { if (rw() > 0.6) continue;
            const face = Math.floor(rw() * 4), wy = 1.6 + rw() * Math.max(0.2, h - 3.0); let px = x, pz = z, ox = 0, oz = 0;
            if (face === 0) { pz = z - d / 2; oz = -1; px = x + (rw() - 0.5) * w * 0.6; } else if (face === 1) { pz = z + d / 2; oz = 1; px = x + (rw() - 0.5) * w * 0.6; }
            else if (face === 2) { px = x - w / 2; ox = -1; pz = z + (rw() - 0.5) * d * 0.6; } else { px = x + w / 2; ox = 1; pz = z + (rw() - 0.5) * d * 0.6; }
            const pane = new T.PlaneGeometry(0.7, 0.95).toNonIndexed(); pane.applyMatrix4(new T.Matrix4().makeRotationY(Math.atan2(ox, oz))); pane.translate(px + ox * 0.03, wy, pz + oz * 0.03); B.add(M.window, pane, null);
            glows.push([px + ox * 0.4, wy, pz + oz * 0.4, 1.9, 0.85]); } }
      }
    }

    // ---------------------------------------------------------------- arish shades over the lane and the hero roof
    function arish(x0, z0, x1, z1, y, rot) {
      const w = x1 - x0, d = z1 - z0;
      const g = new T.PlaneGeometry(w, d, 1, 1).toNonIndexed(); g.rotateX(-Math.PI / 2);
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 1.2, uv.getY(i) * d / 1.2);
      g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); B.add(M.arish, g, null);
      // frame poles and the posts
      pole(M.danjal, [x0, y - 0.05, z0], [x1, y - 0.05, z0], 0.06, null, 8); pole(M.danjal, [x0, y - 0.05, z1], [x1, y - 0.05, z1], 0.06, null, 8);
      for (let z = z0 + 0.6; z < z1; z += 0.9) pole(M.danjal, [x0 - 0.1, y - 0.12, z], [x1 + 0.1, y - 0.12, z], 0.045, null, 8);
      return g;
    }
    arish(-9.45, 3.2, -6.05, 8.4, 2.75);
    for (const z of [3.2, 8.4]) for (const x of [-9.3, -6.2]) pole(M.danjal, [x, 0, z], [x, 2.78, z], 0.07, null, 8);
    arish(-9.45, 13.2, -6.05, 16.6, 2.65);
    for (const z of [13.2, 16.6]) for (const x of [-9.3, -6.2]) pole(M.danjal, [x, 0, z], [x, 2.68, z], 0.07, null, 8);
    // roof shade over the sleeping corner, by the parapet facing the sea
    arish(1.0, -4.6, 4.6, -1.6, HERO.roof + 2.05);
    for (const z of [-4.55, -1.65]) for (const x of [1.05, 4.55]) pole(M.danjal, [x, HERO.roof, z], [x, HERO.roof + 2.08, z], 0.06, null, 8);
    // the roof bed (a low wooden frame with a mattress) and a rolled mat
    {
      const y = HERO.roof;
      block(M.woodDark, 1.5, y + 0.3, -4.2, 3.6, y + 0.38, -3.1, 0.02, null, 1.2);
      for (const [x, z] of [[1.55, -4.15], [3.55, -4.15], [1.55, -3.15], [3.55, -3.15]]) block(M.woodDark, x - 0.04, y, z - 0.04, x + 0.04, y + 0.32, z + 0.04, 0.01, null, 1.2);
      block(M.cloth, 1.6, y + 0.38, -4.1, 3.5, y + 0.5, -3.2, 0.05, null, 0.5);
      block(M.cushion, 1.65, y + 0.5, -4.05, 2.1, y + 0.62, -3.25, 0.05, null, 0.5);
      const roll = new T.CylinderGeometry(0.14, 0.14, 0.9, 16).toNonIndexed(); roll.rotateZ(Math.PI / 2); roll.translate(4.0, y + 0.14, -1.0); G.boxUV(roll, 0.6); B.add(M.mat, roll, null);
      jar(0.4, y, -4.2, 0.85, false);
    }
    // lane life: a big jar by a door, poles leaning on a wall, a second jar
    jar(-9.05, 0, 1.2, 1.1, false); jar(-6.6, 0, 6.4, 0.95, false);
    // a ladder up the hero's lane wall to the roof
    { const lx = HERO.x0 - 0.42, z0 = 1.1, z1 = 1.65;
      pole(M.danjal, [lx - 0.55, 0, z0], [lx + 0.2, HERO.roof + 0.9, z0], 0.04, null, 7); pole(M.danjal, [lx - 0.55, 0, z1], [lx + 0.2, HERO.roof + 0.9, z1], 0.04, null, 7);
      for (let i = 1; i < 13; i++) { const u = i / 13; pole(M.danjal, [lx - 0.55 + 0.75 * u, (HERO.roof + 0.9) * u, z0], [lx - 0.55 + 0.75 * u, (HERO.roof + 0.9) * u, z1], 0.022, null, 6); } }
    // the beach: dome-shaped wire fish traps (gargoor) and a net drying on poles
    {
      const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256; const c = cv.getContext("2d");
      c.clearRect(0, 0, 256, 256); c.strokeStyle = "#3e3a33"; c.lineWidth = 3.2;
      for (let i = -8; i <= 16; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 256, 256); c.stroke(); c.beginPath(); c.moveTo(i * 32, 256); c.lineTo(i * 32 + 256, 0); c.stroke(); }
      const netTex = new T.CanvasTexture(cv); netTex.wrapS = netTex.wrapT = T.RepeatWrapping; netTex.colorSpace = T.SRGBColorSpace; netTex.anisotropy = 8;
      const wire = W3D.patch(new T.MeshStandardMaterial({ map: netTex, alphaTest: 0.45, side: T.DoubleSide, color: new T.Color("#8a8278"), roughness: 0.5, metalness: 0.4 }), { zone: true });
      const net = W3D.patch(new T.MeshStandardMaterial({ map: netTex, alphaTest: 0.45, side: T.DoubleSide, color: new T.Color("#9a7b52"), roughness: 0.9 }), { zone: true });
      const trap = (x, z, s, tilt) => {
        const g = new T.SphereGeometry(0.95 * s, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed(); g.scale(1, 0.48, 1);
        const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 9, uv.getY(i) * 2.2);
        const m = new T.Mesh(g, wire); m.position.set(x, groundY(x, z) + 0.02, z); m.rotation.set(tilt || 0, x * 0.7, 0); m.castShadow = m.receiveShadow = true;
        m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: netTex, alphaTest: 0.45 }); root.add(m);
        const rim = new T.Mesh(new T.TorusGeometry(0.95 * s, 0.025, 6, 32).rotateX(Math.PI / 2), M.iron); rim.position.copy(m.position); root.add(rim);
      };
      trap(-6.6, -7.6, 1.0); trap(-5.0, -8.3, 0.85, 0.05); trap(-7.3, -9.4, 0.9, -0.04); trap(-0.4, -7.4, 1.05);
      const ng = new T.PlaneGeometry(3.2, 1.5, 24, 10); const p = ng.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const u = x / 1.6; p.setZ(i, (1 - u * u) * 0.18 * (0.75 - y / 1.5)); p.setY(i, y - (1 - u * u) * 0.22 * (0.5 + y / 1.5)); }
      ng.computeVertexNormals(); const uv = ng.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 3);
      const nm = new T.Mesh(ng, net); nm.position.set(-9.9, groundY(-9.9, -7.0) + 1.15, -7.0); nm.rotation.y = 0.35; nm.castShadow = nm.receiveShadow = true;
      nm.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: netTex, alphaTest: 0.45, side: T.DoubleSide }); root.add(nm);
      for (const s of [-1, 1]) { const px = -9.9 + s * 1.55 * Math.cos(0.35), pz = -7.0 - s * 1.55 * Math.sin(0.35); pole(M.danjal, [px, groundY(px, pz) - 0.1, pz], [px, groundY(px, pz) + 2.0, pz], 0.045, null, 7); }
    }
    for (let i = 0; i < 4; i++) pole(M.danjal, [-9.35, 0, 10.6 + i * 0.16], [-9.0 - i * 0.03, 2.6, 10.4 + i * 0.18], 0.05, null, 7);

    // ---------------------------------------------------------------- ground: the lanes and yards (sand), the beach
    {
      const g = new T.PlaneGeometry(420, 170, 1, 1).toNonIndexed(); g.rotateX(-Math.PI / 2); g.translate(0, 0, 80);
      add(M.sand, g, 4);
      // the beach strip: a grid that follows the slope into the water
      const bw = 420, bd = 34, nx = 840, nz = 68, geo = new T.PlaneGeometry(bw, bd, nx, nz); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -5.0 - bd / 2);
      const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, groundY(p.getX(i), p.getZ(i)));
      geo.computeVertexNormals(); const gn = geo.toNonIndexed(); add(M.sand, gn, 4);
    }
    // the sea
    const water = makeWater(E);
    root.add(water.mesh);

    // ---------------------------------------------------------------- boats: a beached one, two moored, a dhow far out
    function hullGeo(L, Wd, Hd, bow) {
      const g = new T.BufferGeometry(), P = [], N = 14, M2 = 8;
      for (let i = 0; i <= N; i++) {
        const u = i / N, x = (u - 0.5) * L, taper = Math.pow(Math.sin(Math.PI * (0.06 + u * 0.88)), 0.7), rise = (u > 0.7 ? Math.pow((u - 0.7) / 0.3, 2) * bow : 0) + (u < 0.12 ? Math.pow((0.12 - u) / 0.12, 2) * bow * 0.6 : 0);
        for (let j = 0; j <= M2; j++) { const v = j / M2, a = Math.PI * v; P.push(x, -Math.sin(a) * Hd * (0.4 + 0.6 * taper) + rise, Math.cos(a) * Wd * 0.5 * taper); }
      }
      const idx = []; for (let i = 0; i < N; i++) for (let j = 0; j < M2; j++) { const a = i * (M2 + 1) + j, b = a + M2 + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(idx); g.computeVertexNormals();
      const ng = g.toNonIndexed(); return ng;
    }
    function boat(x, y, z, rot, L, kind) {
      const grp = new T.Group();
      const hg = hullGeo(L, L * 0.3, L * 0.13, L * 0.08); G.boxUV(hg, 1.0);
      const hm = new T.Mesh(hg, M.hull); hm.castShadow = hm.receiveShadow = true; hm.material.side = T.DoubleSide; grp.add(hm);
      const rim = new T.Mesh(G.roundBox(L * 0.9, 0.05, 0.05, 0.01), M.woodDark); rim.position.set(0, 0.02, L * 0.14); grp.add(rim); const rim2 = rim.clone(); rim2.position.z = -L * 0.14; grp.add(rim2);
      if (kind === "dhow") {
        const mast = new T.Mesh(new T.CylinderGeometry(0.12, 0.18, L * 0.9, 8), M.woodDark); mast.position.set(L * 0.08, L * 0.43, 0); mast.rotation.z = -0.08; grp.add(mast);
        const sg = new T.BufferGeometry(); const s = L;
        sg.setAttribute("position", new T.Float32BufferAttribute([-s * 0.45, s * 0.22, 0, s * 0.5, s * 0.95, 0, s * 0.12, s * 0.12, 0, s * 0.5, s * 0.95, 0, s * 0.6, s * 0.15, 0, s * 0.12, s * 0.12, 0], 3)); sg.computeVertexNormals();
        sg.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 1, 1, 0.5, 0, 1, 1, 1, 0, 0.5, 0], 2));
        const sail = new T.Mesh(sg, M.sail); sail.position.z = 0.2; sail.castShadow = true; grp.add(sail);
      }
      grp.position.set(x, y, z); grp.rotation.y = rot; grp.rotation.z = kind === "beached" ? 0.12 : 0; root.add(grp);
      return grp;
    }
    const boats = [boat(-14.5, groundY(-14.5, -9.2) + 0.35, -9.2, 0.5, 5.2, "beached"), boat(8, WATER_Y + 0.2, -19.5, -0.3, 6.5, "moored"), boat(19, WATER_Y + 0.2, -22.5, 0.2, 5.8, "moored"), boat(20, WATER_Y + 0.6, -215, 0.4, 18, "dhow"), boat(140, WATER_Y + 0.5, -620, -0.2, 26, "dhow")];

    // ---------------------------------------------------------------- palms
    const palms = [];
    function palm(x, z, h, seed, lean, y0) {
      const r = W3D.rng(seed), y = y0 || 0, la = r() * Math.PI * 2, lx = Math.cos(la) * lean, lz = Math.sin(la) * lean;
      const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new T.Vector3(x + lx * h * u * u * 0.7, y + h * u, z + lz * h * u * u * 0.7)); }
      const curve = new T.CatmullRomCurve3(pts);
      // tapered trunk: rings along the curve
      const segs = 40, rad = 12, P = [], Nn = [], U = [];
      const frames = curve.computeFrenetFrames(segs, false);
      for (let i = 0; i <= segs; i++) {
        const u = i / segs, c = curve.getPointAt(u), rr = 0.24 * (1 - 0.32 * u) + 0.05 * Math.exp(-u * 30) + 0.012 * Math.sin(u * 60);
        const nrm = frames.normals[i], bin = frames.binormals[i];
        for (let j = 0; j <= rad; j++) { const a = (j / rad) * Math.PI * 2, cx = Math.cos(a), sx = Math.sin(a); const n = new T.Vector3().addScaledVector(nrm, cx).addScaledVector(bin, sx); P.push(c.x + n.x * rr, c.y + n.y * rr, c.z + n.z * rr); Nn.push(n.x, n.y, n.z); U.push(j / rad, (u * h) / 1.6); }
      }
      const idx = []; for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const tg = new T.BufferGeometry(); tg.setAttribute("position", new T.Float32BufferAttribute(P, 3)); tg.setAttribute("normal", new T.Float32BufferAttribute(Nn, 3)); tg.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); tg.setIndex(idx);
      B.add(M.trunk, tg.toNonIndexed(), null);
      const top = curve.getPointAt(1);
      // fronds: live ones arching out and down, a skirt of dry ones hanging
      const nF = 24;
      for (let k = 0; k < nF + 8; k++) {
        const dry = k >= nF, az = (k / (dry ? 8 : nF)) * Math.PI * 2 + r() * 0.4 + (dry ? 0.2 : 0);
        const len = dry ? 2.2 + r() * 0.6 : 3.3 + r() * 1.1, lift = dry ? -1.4 - r() * 0.4 : 0.6 + r() * 0.9 - (k % 3) * 0.35, droop = dry ? 0.2 : 1.5 + r() * 0.7, wid = dry ? 0.45 : 0.75 + r() * 0.15;
        B.add(dry ? M.frondDry : M.frond, frondGeo(top, az, len, lift, droop, wid, r), null);
      }
      // date clusters (near palms only)
      for (let k = 0; k < (palms.length < 12 ? 4 : 0); k++) {
        const a = r() * Math.PI * 2, cx = top.x + Math.cos(a) * 0.35, cz = top.z + Math.sin(a) * 0.35, cy = top.y - 0.45;
        for (let q = 0; q < 26; q++) { const s = new T.SphereGeometry(0.035, 6, 5).toNonIndexed(); s.scale(1, 1.4, 1); s.translate(cx + (r() - 0.5) * 0.22, cy - r() * 0.45, cz + (r() - 0.5) * 0.22); B.add(M.date, s, null); }
      }
      palms.push({ x, z, top });
    }
    function frondGeo(base, az, len, lift, droop, wid, r) {
      const n = 16, P = [], U = [], dir = new T.Vector3(Math.cos(az), 0, Math.sin(az)), side = new T.Vector3(-Math.sin(az), 0, Math.cos(az));
      const fold = 0.42 + r() * 0.2, twist = (r() - 0.5) * 0.5;
      for (let i = 0; i <= n; i++) {
        const s = i / n, along = len * s, y = lift * Math.sin(Math.min(1, s * 1.6) * Math.PI * 0.5) - droop * s * s * s;
        const c = new T.Vector3().copy(base).addScaledVector(dir, along * (1 - 0.1 * s)).add(new T.Vector3(0, y, 0));
        const w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + s * 0.95)), 0.6);
        const tw = twist * s, sd = side.clone().multiplyScalar(Math.cos(tw)).add(new T.Vector3(0, Math.sin(tw), 0));
        const up = new T.Vector3(0, w * Math.sin(fold), 0);
        const L = c.clone().addScaledVector(sd, -w * Math.cos(fold)).add(up), R = c.clone().addScaledVector(sd, w * Math.cos(fold)).add(up);
        P.push(L, c, R); U.push([s, 0], [s, 0.5], [s, 1]);
      }
      const pos = [], uv = [];
      for (let i = 0; i < n; i++) for (const [a, b] of [[0, 1], [1, 2]]) {
        const p00 = P[i * 3 + a], p01 = P[i * 3 + b], p10 = P[(i + 1) * 3 + a], p11 = P[(i + 1) * 3 + b];
        const u00 = U[i * 3 + a], u01 = U[i * 3 + b], u10 = U[(i + 1) * 3 + a], u11 = U[(i + 1) * 3 + b];
        pos.push(...p00.toArray(), ...p10.toArray(), ...p01.toArray(), ...p01.toArray(), ...p10.toArray(), ...p11.toArray());
        uv.push(...u00, ...u10, ...u01, ...u01, ...u10, ...u11);
      }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
      return g;
    }
    palm(3.2, 2.3, 8.6, 5, 0.06);            // the hero courtyard
    palm(-15.4, -1.0, 7.2, 9, 0.12);         // the west neighbour's courtyard
    palm(22.6, -0.2, 9.4, 13, 0.08);
    // on the beach, leaning to the sea; moved 2 m along the sun's ray toward the houses (and 0.77 m shorter) so its
    // fronds' shadow still falls on the majlis door while the first line's camera passes it with room to spare
    palm(-9.94, -9.38, 7.03, 17, 0.22, groundY(-9.94, -9.38));
    palm(-1.5, -9.0, 6.6, 19, 0.16, groundY(-1.5, -9.0));
    palm(13.5, -9.8, 8.4, 23, 0.2, groundY(13.5, -9.8));
    palm(-27, 1.0, 8.2, 29, 0.1); palm(12.2, 13.8, 7.6, 31, 0.07); palm(-15.4, 17.3, 8.8, 37, 0.06); palm(0.0, 27.8, 9.0, 41, 0.05); palm(25.0, 28.4, 8.0, 43, 0.09); palm(35.8, 13.5, 7.4, 47, 0.12);
    for (let i = 0; i < 26; i++) { const rr = W3D.rng(300 + i); const x = -140 + rr() * 280, z = 40 + rr() * 80; palm(x, z, 7 + rr() * 4, 300 + i, 0.1 * rr()); }

    // the hero house at dusk: a lantern on a bracket beside the majlis door, one on the roof by the beds
    { const bx = DOOR.x + 1.25, bz = HERO.z0; pole(M.iron, [bx, 2.78, bz + 0.05], [bx, 2.78, bz - 0.36], 0.012, null, 6); pole(M.iron, [bx, 2.78, bz - 0.36], [bx, 2.66, bz - 0.36], 0.008, null, 5);
      const p = lantern(bx, 2.26, bz - 0.36, 1.0); glows.push([p[0], p[1] + 0.02, p[2], 1.5, 1.2]);
      const q = lantern(3.5, HERO.roof, -4.35, 1.2); glows.push([q[0], q[1] + 0.05, q[2], 1.5, 1.1]); }
    // build the merged meshes
    const meshes = B.build(root, {});

    // ---------------------------------------------------------------- the zones: sky light inside (dimmed), dust in the beams
    W3D.zones.set(0, [ROOM.x0, 0, ROOM.z0], [ROOM.x1, HERO.ceil, ROOM.z1], 0.1, 0.16, 0.25);
    W3D.zones.set(1, [TW.cx - 1.2, HERO.ceil - 0.2, TW.cz - 1.2], [TW.cx + 1.2, tower.top - 0.45, TW.cz + 1.2], 0.14, 0.5, 0.12);
    E.setDust([
      { min: [ROOM.x0, 0, ROOM.z0], max: [ROOM.x1, HERO.ceil, ROOM.z1], k: 0.55, soft: 0.3, freq: 1.8 },
      { min: [TW.cx - 1.2, HERO.ceil, TW.cz - 1.2], max: [TW.cx + 1.2, tower.top - 0.5, TW.cz + 1.2], k: 0.35, soft: 0.2, freq: 1.6 },
      { min: [-9.5, 0, -6], max: [-6, 3.5, 10], k: 0.06, soft: 0.6, freq: 1.0 },
    ]);
    // a warm bounce from the sunlit floor patch in the room, and soft sky light down the shaft
    const bounce = new T.PointLight(0xffc896, 0, 6.5, 2); bounce.position.set(-2.0, 0.35, -3.5); root.add(bounce);
    const shaftLight = new T.SpotLight(0xd8e2ff, 0, 0, 0.42, 1.0, 2); shaftLight.position.set(TW.cx, tower.yO0 + 0.2, TW.cz); shaftLight.target.position.set(TW.cx, 0, TW.cz); root.add(shaftLight, shaftLight.target);
    const lanternLights = [];
    for (const p of [[-4.5, 1.2, 0.0], [-1.2, 1.2, 0.0]]) { const l = new T.PointLight(0xffa04a, 0, 5, 2); l.position.set(p[0], p[1], p[2] - 0.15); root.add(l); lanternLights.push(l); E.lamps.push({ light: l, k: 3.5 }); }
    // a cool fill inside the majlis by its door (per frame, o.coolFill): seen from the hot beach the room glows blue
    const coolFill = new T.PointLight(0x9cc8ff, 0, 7.5, 2); coolFill.position.set(DOOR.x, 1.7, ROOM.z0 + 1.1); root.add(coolFill);
    const doorLamp = new T.PointLight(0xff9a40, 0, 9, 2); doorLamp.position.set(DOOR.x + 1.25, 2.4, HERO.z0 - 0.6); root.add(doorLamp); E.lamps.push({ light: doorLamp, k: 6 });
    const roofLamp = new T.PointLight(0xffa04a, 0, 8, 2); roofLamp.position.set(3.5, HERO.roof + 0.55, -4.2); root.add(roofLamp); E.lamps.push({ light: roofLamp, k: 4 });
    // warm halos around every lamp (dusk and night): additive sprites sized in metres, hidden by walls
    {
      const n = glows.length, P = new Float32Array(n * 3), I = new Float32Array(n * 2);
      glows.forEach((g, i) => { P[i * 3] = g[0]; P[i * 3 + 1] = g[1]; P[i * 3 + 2] = g[2]; I[i * 2] = g[3]; I[i * 2 + 1] = g[4]; });
      const hg = new T.BufferGeometry(); hg.setAttribute("position", new T.Float32BufferAttribute(P, 3)); hg.setAttribute("aInfo", new T.Float32BufferAttribute(I, 2));
      hg.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 30), 400);
      const U = { uK: { value: 0 }, uScale: { value: 2000 }, uCol: { value: new T.Color(1.0, 0.58, 0.26) } };
      const hm = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
        vertexShader: `attribute vec2 aInfo; uniform float uScale; varying float vK;
          void main(){ vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
            gl_PointSize = clamp(aInfo.x * uScale / max(-mv.z, 0.2), 2.0, 420.0); vK = aInfo.y; }`,
        fragmentShader: `uniform vec3 uCol; uniform float uK; varying float vK;
          void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = (exp(-d * d * 5.0) * 0.45 + exp(-d * d * 40.0) * 1.5) * (1.0 - smoothstep(0.8, 1.0, d));
            a *= uK * vK; if (a < 0.002) discard; gl_FragColor = vec4(uCol * a, 1.0); }` });
      const halos = new T.Points(hg, hm); halos.frustumCulled = false; halos.renderOrder = 7; halos.visible = false; root.add(halos);
      E.lamps.push({ mat: { set emissiveIntensity(v) { U.uK.value = v; halos.visible = v > 0.001; } }, k: 0.9 });
      haloRef = { mesh: halos, U, count: n };
    }
    // warm streaks on the sea under the lamps near the shore (dusk and night): each one lies on the water from the
    // waterline below its lamp toward the camera, broken by the ripples; rebuilt every frame from the camera position
    let streakRef = null;
    {
      const src = glows.filter((g, i) => g[2] < -3.0 && Math.abs(g[0]) < 48 && g[1] > 0.5 && (g[3] >= 1.4 || W3D.hash2(i, 5, 1) < 0.35));
      const n = src.length, P = new Float32Array(n * 12), A = new Float32Array(n * 12), idx = [];
      for (let i = 0; i < n; i++) {
        const sd = W3D.hash2(i, 7, 3);
        for (let k = 0; k < 4; k++) { A[i * 12 + k * 3] = k % 2 ? 1 : -1; A[i * 12 + k * 3 + 1] = k < 2 ? 0 : 1; A[i * 12 + k * 3 + 2] = sd; }
        const b = i * 4; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
      const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(P, 3)); sg.setAttribute("aSt", new T.BufferAttribute(A, 3)); sg.setIndex(idx);
      sg.boundingSphere = new T.Sphere(new T.Vector3(0, 0, -20), 300);
      const SU = { uK: { value: 0 }, uT: { value: 0 }, uCol: { value: new T.Color(1.0, 0.6, 0.3) } };
      const sm = new T.ShaderMaterial({ uniforms: SU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
        vertexShader: `attribute vec3 aSt; varying vec3 vSt; void main(){ vSt = aSt; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform float uK; uniform float uT; uniform vec3 uCol; varying vec3 vSt;
          void main(){ float u = vSt.x, v = vSt.y, sd = vSt.z;
            float rip = sin(v * 31.0 + sin(v * 9.0 + sd * 5.0) * 2.4 + sd * 31.0 - uT * 1.3) * 0.5 + 0.5; rip = 0.45 + 0.55 * rip * rip;
            float br = sin(v * 7.0 + sd * 11.0 + uT * 0.7) * 0.5 + 0.5;
            float a = exp(-u * u * (2.6 + v * 3.0)) * pow(1.0 - v, 1.8) * smoothstep(0.0, 0.06, v) * rip * (0.6 + 0.4 * br) * uK;
            if (a < 0.002) discard; gl_FragColor = vec4(uCol * a, 1.0); }` });
      const streaks = new T.Mesh(sg, sm); streaks.frustumCulled = false; streaks.renderOrder = 4; streaks.visible = false; root.add(streaks);
      streakRef = { streaks, SU, src, P, sg };
      E.lamps.push({ mat: { set emissiveIntensity(v) { SU.uK.value = v; streaks.visible = v > 0.001; } }, k: 0.42 });
    }

    // ---------------------------------------------------------------- anchors and camera spots
    const anchors = {
      "lane-start": [-7.7, 0, 7.5], "lane-mid": [-7.6, 0, 2.0], "lane-mouth": [-7.6, 0, -6.4], "door-out": [-3.0, 0, -6.3], "door-in": [-3.0, ROOM.floor, -4.05],
      "room-sit": [-3.15, ROOM.floor, -2.8], "room-center": [TW.cx, ROOM.floor, TW.cz], "roof-tower": [-0.9, HERO.roof, -2.2], "roof-sea": [-3.0, HERO.roof, -4.45],
      "roof-bed": [2.5, HERO.roof, -3.6], "beach": [-4.5, groundY(-4.5, -9.5), -9.5], "shaft-top": [TW.cx, tower.yO0 + 1.2, TW.cz],
    };
    // camera spots: pos, target, vertical fov, focus distance (m), blur at infinity (px), and an exposure trim
    const spots = {
      high: { pos: [33, 36, 32.5], target: [-42.6, 4, -40], fov: 50, focus: 60, blurInf: 0.5 },
      lane: { pos: [-7.9, 1.55, 11.5], target: [-7.4, 1.4, -2], fov: 40, focus: 9, blurInf: 2.5 },
      doorway: { pos: [-4.1, 1.45, -11.2], target: [-2.9, 1.55, -4.6], fov: 40, focus: 5.2, blurInf: 4 },
      "room-up": { pos: [-3.45, 0.72, -1.55], target: [-3.0, 8.0, -2.65], fov: 56, focus: 4.6, blurInf: 3.5, exposure: 1.25 },
      "roof-sea": { pos: [-0.2, 5.95, -0.4], target: [-4.0, 6.4, -12], fov: 46, focus: 6, blurInf: 2.5 },
      "tower-sea": { pos: [2.6, 12.6, 6.2], target: [-4.0, 7.6, -6.0], fov: 44, focus: 13.5, blurInf: 1.2 },
      shaft: { pos: [-3.0, 8.1, -3.12], target: [-3.05, 0.0, -2.5], fov: 64, focus: 7.8, blurInf: 2.0, exposure: 1.2 },
      "dusk-wide": { pos: [24, 22, 38], target: [-16, 7, -26], fov: 46, focus: 60, blurInf: 0.5 },
    };

    const capHidden = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    function update(t, o) {
      o = o || {};
      water.update(t);
      const d = o.door == null ? 0.92 : o.door; setDoorAngles(d);
      // light inside the room follows the sun: the bounce from the floor patch, the sky down the shaft
      const sunK = E.sun.intensity;
      if (haloRef) haloRef.U.uScale.value = E.H / (2 * Math.tan((E.camera.fov * Math.PI) / 360));
      // per frame (o.bounceK, o.shaftK: multipliers; o.shaftCol, o.coolFillCol: [r, g, b]; o.coolFill: the door's cool fill,
      // o.coolFillPos: [x, y, z] to move it, e.g. onto a person in the shade):
      // a look may cool or warm the room per shot
      bounce.intensity = 2.2 * Math.min(1, sunK / 4) * (o.bounceK == null ? 1 : o.bounceK);
      shaftLight.intensity = (E.time.env || 0.6) * 38 * (E.time.el > 0 ? 1 : 0.35) * (o.shaftK == null ? 1 : o.shaftK);
      if (o.shaftCol) shaftLight.color.setRGB(o.shaftCol[0], o.shaftCol[1], o.shaftCol[2]); else shaftLight.color.set(0xd8e2ff);
      coolFill.intensity = o.coolFill || 0;
      if (o.coolFillPos) coolFill.position.set(o.coolFillPos[0], o.coolFillPos[1], o.coolFillPos[2]); else coolFill.position.set(DOOR.x, 1.7, ROOM.z0 + 1.1);
      // o.capOff: the hero tower's roof is cut away (it draws nothing but still casts its shadow, so the shafts keep their light)
      if (tower.cap) tower.cap.material = o.capOff ? capHidden : tower.cap.userData.mat;
      if (o.coolFillCol) coolFill.color.setRGB(o.coolFillCol[0], o.coolFillCol[1], o.coolFillCol[2]); else coolFill.color.set(0x9cc8ff);
      if (streakRef && streakRef.streaks.visible) {
        const { src, P, sg, SU } = streakRef, cp = E.camera.position; SU.uT.value = t;
        for (let i = 0; i < src.length; i++) {
          const g = src[i], x = g[0], zw = shoreZ(x) - 0.4, dx = cp.x - x, dz = cp.z - zw, dl = Math.hypot(dx, dz) || 1;
          const ux = dx / dl, uz = dz / dl, len = Math.min(20, dl * 0.42) * (0.65 + 0.35 * W3D.hash2(i, 2, 9)), wv = 0.3 + 0.25 * Math.min(1, g[3] / 2);
          const px = -uz, pz = ux, y = WATER_Y + 0.03;
          const pts = [[x - px * wv, zw - pz * wv], [x + px * wv, zw + pz * wv], [x - px * wv * 2.2 + ux * len, zw - pz * wv * 2.2 + uz * len], [x + px * wv * 2.2 + ux * len, zw + pz * wv * 2.2 + uz * len]];
          for (let k = 0; k < 4; k++) { P[i * 12 + k * 3] = pts[k][0]; P[i * 12 + k * 3 + 1] = y; P[i * 12 + k * 3 + 2] = pts[k][1]; }
        }
        sg.attributes.position.needsUpdate = true;
      }
    }

    const out = { root, M, meshes, anchors, spots, update, groundY, shoreZ, WATER_Y, HERO, ROOM, DOOR, TW, barjeel: tower, palms, boats, houses, setDoor: setDoorAngles, lights: { bounce, shaftLight, lanternLights, doorLamp, coolFill } };
    out.solidAt = (p, o) => solidAt(out, p, o);
    return out;
  }

  // ---------------------------------------------------------------- where a camera cannot stand
  // solidAt(S, p, o) on a built set S: null in the open, else the name of the solid that p = [x, y, z] is in, from the
  // set's own numbers, each solid grown by o.pad m (default 0.15, the camera probe's nearest): the ground and the sea;
  // the hero house (walls, closed rooms, roof slab, parapets; open: the majlis under its poles, its doorway, the courtyard
  // and its door to the south lane); the majlis door's leaves at o.door (default 0.92; 1.5 folds them back); the barjeel
  // over the majlis (walls and four shafts, with its roof or without); the other houses of the quarter, their parapets
  // and towers; the palms (the trunk, and the crown's inner 3 m where the fronds are thick). Not in it: the far houses in
  // the haze and the small things (boats, poles, cushions, the lane's shades): tools/camprobe.js checks every triangle.
  function solidAt(S, p, o) {
    o = o || {};
    const g = o.pad == null ? 0.15 : o.pad, x = p[0], y = p[1], z = p[2], f = (v) => (+v).toFixed(2);
    const box = (x0, y0, z0, x1, y1, z1, e) => x > x0 - e && x < x1 + e && y > y0 - e && y < y1 + e && z > z0 - e && z < z1 + e;
    const ring = (x0, z0, x1, z1, y0, y1, w) => box(x0, y0, z0, x1, y1, z1, g) && !box(x0 + w, y0 - 1, z0 + w, x1 - w, y1 + 1, z1 - w, -g);
    const gy = Math.max(S.groundY(x, z), S.WATER_Y);
    if (y < gy + g) return "the ground (the sand or the sea, " + f(gy) + " m)";
    const H = S.HERO, R = S.ROOM, D = S.DOOR, b = S.barjeel, dx0 = D.x - D.w / 2, dx1 = D.x + D.w / 2;
    if (box(b.cx - b.S / 2 - 0.1, H.ceil, b.cz - b.S / 2 - 0.1, b.cx + b.S / 2 + 0.1, b.top + 0.1, b.cz + b.S / 2 + 0.1, g))
      return "the barjeel over the majlis (its walls and four shafts: x " + f(b.cx - b.S / 2) + ".." + f(b.cx + b.S / 2) + ", z " + f(b.cz - b.S / 2) + ".." + f(b.cz + b.S / 2) + ", " + f(H.ceil) + ".." + f(b.top) + " m)";
    const open = o.door == null ? 0.92 : o.door, lw = D.w / 2 - 0.02;
    for (const s of [-1, 1]) { // each leaf hangs on its jamb at the wall's inner face and swings into the room
      const a = (s > 0 ? Math.PI : 0) + s * 2.0 * open, ux = Math.cos(a), uz = -Math.sin(a), ex = x - (D.x + s * (D.w / 2 - 0.01)), ez = z - (H.z0 + 0.5);
      const al = ex * ux + ez * uz, ac = Math.abs(ez * ux - ex * uz);
      if (al > -g && al < lw + g && ac < 0.0375 + g && y > 0.1 - g && y < D.h - 0.02 + g) return "the majlis door's " + (s < 0 ? "west" : "east") + " leaf (door " + open + ")";
    }
    if (box(H.x0, 0, H.z0, H.x1, H.roof, H.z1, g)) {
      const inOpen = box(R.x0, R.floor, R.z0, R.x1, H.ceil - 0.2, R.z1, -g) // the majlis, under its poles and beams
        || box(dx0, 0.1, H.z0 - 1, dx1, D.h, R.z0 + 1, -g)                  // its doorway, through the façade
        || box(0.4, 0.01, -0.6, H.x1 - 0.5, H.roof + 2, H.z1 - 0.5, -g)    // the courtyard, open to the sky
        || box(1.6, 0, H.z1 - 1, 2.8, 2.25, H.z1 + 1, -g);                  // the courtyard's door to the south lane
      if (!inOpen) return "the hero house: " + (z < H.z0 + 0.5 + g ? "the majlis's north façade (z " + f(H.z0) + ".." + f(H.z0 + 0.5) + ")" : y > H.ceil - 0.2 - g ? "the roof slab (" + f(H.ceil - 0.2) + ".." + f(H.roof) + " m)" : "a wall or a closed room (open inside: the majlis x " + R.x0 + ".." + R.x1 + ", z " + R.z0 + ".." + R.z1 + ", and the courtyard x 0.4..5.5, z -0.6..4.5)");
    }
    if (ring(H.x0, H.z0, H.x1, H.z1, H.roof, H.roof + 1.0, 0.3)) return "the hero house's parapet (" + f(H.roof) + ".." + f(H.roof + 1) + " m along the roof's edge)";
    if (ring(0.25, -0.75, 5.87, 4.87, H.roof, H.roof + 0.55, 0.15)) return "the parapet round the hero's courtyard";
    for (const hs of S.houses || []) {
      const c = hs.court, t = hs.tw, nm = "the house at x " + hs.x0 + ".." + hs.x1 + ", z " + hs.z0 + ".." + hs.z1;
      if (t && box(t.cx - t.S / 2 - 0.1, t.baseY - 0.4, t.cz - t.S / 2 - 0.1, t.cx + t.S / 2 + 0.1, t.top + 0.1, t.cz + t.S / 2 + 0.1, g)) return "the barjeel on " + nm;
      if (box(hs.x0, 0, hs.z0, hs.x1, hs.h, hs.z1, g) && !(c && box(c.x0, 0.01, c.z0, c.x1, hs.h + 3, c.z1, -g))) return nm + " (up to its roof, " + f(hs.h) + " m)";
      if (ring(hs.x0, hs.z0, hs.x1, hs.z1, hs.h, hs.h + 1.2, 0.3)) return "the parapet of " + nm;
      if (c && ring(c.x0 - 0.45, c.z0 - 0.45, c.x1 + 0.45, c.z1 + 0.45, hs.h, hs.h + 0.55, 0.45)) return "the parapet round the courtyard of " + nm;
    }
    for (const pm of S.palms || []) {
      const t = pm.top, fy = S.groundY(pm.x, pm.z), sx = t.x - pm.x, sy = t.y - fy, sz = t.z - pm.z, nm = "the palm at x " + pm.x + ", z " + pm.z;
      const u = Math.max(0, Math.min(1, ((x - pm.x) * sx + (y - fy) * sy + (z - pm.z) * sz) / (sx * sx + sy * sy + sz * sz)));
      if (Math.hypot(x - pm.x - sx * u, y - fy - sy * u, z - pm.z - sz * u) < 0.45 + g) return "the trunk of " + nm;
      if (Math.hypot(x - t.x, z - t.z) < 3.0 && y > t.y - 2.3 && y < t.y + 1.0) return "the crown of " + nm + " (its fronds, thick within 3 m of its top at " + f(t.x) + ", " + f(t.y) + ", " + f(t.z) + ")";
    }
    return null;
  }

  // ---------------------------------------------------------------- the sea
  // a flat grid at WATER_Y over x0..x1, z0..z1 whose cells are d0 m round (cx, cz) and grow k times a step outward;
  // its uv is the old quad's (u along x, v from z1 toward z0), so the water's normal map and colours read the same
  function seaGrid(x0, x1, z0, z1, cx, cz, d0, k) {
    const axis = (lo, hi, c) => {
      const out = [c]; let d = d0, v = c;
      while (v < hi) { v = Math.min(hi, v + d); out.push(v); d *= k; }
      d = d0; v = c; const neg = [];
      while (v > lo) { v = Math.max(lo, v - d); neg.push(v); d *= k; }
      return neg.reverse().concat(out);
    };
    const xs = axis(x0, x1, cx), zs = axis(z0, z1, cz), nx = xs.length, nz = zs.length;
    const pos = new Float32Array(nx * nz * 3), nor = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const n = j * nx + i;
      pos[n * 3] = xs[i]; pos[n * 3 + 1] = WATER_Y; pos[n * 3 + 2] = zs[j]; nor[n * 3 + 1] = 1;
      uv[n * 2] = (xs[i] - x0) / (x1 - x0); uv[n * 2 + 1] = (z1 - zs[j]) / (z1 - z0);
    }
    const idx = [];
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, c = a + nx, e = c + 1;
      idx.push(a, c, b, b, c, e); // counter-clockwise seen from above: the face looks up
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nor, 3)); g.setAttribute("uv", new T.BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
  function makeWater(E) {
    const set = W3D.tex("water", {});
    const nm = set.normalMap;
    const mat = new T.MeshStandardMaterial({ color: new T.Color("#1d5560"), roughness: 0.07, metalness: 0.0, normalMap: nm, normalScale: new T.Vector2(0.45, 0.45) });
    const U = { uWT: { value: 0 }, uDusk: { value: 0 } };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, W3D.zones.uniforms);
      sh.vertexShader = "varying vec3 vWW;\n" + sh.vertexShader.replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n vWW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = "varying vec3 vWW;\nuniform float uWT;\nuniform float uDusk;\n" + sh.fragmentShader
        .replace("vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;",
          `vec3 mapN = (texture2D( normalMap, vWW.xz * 0.11 + vec2(uWT * 0.013, uWT * 0.021) ).xyz + texture2D( normalMap, vWW.xz * 0.037 + vec2(-uWT * 0.006, uWT * 0.009) ).xyz + texture2D( normalMap, vWW.xz * 0.31 + vec2(uWT * 0.03, -uWT * 0.02) ).xyz * 0.6) / 2.6 * 2.0 - 1.0;
           float wDist = length(vWW.xz - cameraPosition.xz); mapN.xy *= mix(1.0, 0.35, smoothstep(30.0, 400.0, wDist));`)
        .replace("#include <color_fragment>", `#include <color_fragment>
          { float zs = -14.0 - 2.5 * sin(vWW.x * 0.045) - 1.2 * sin(vWW.x * 0.13 + 1.0);
            float dd = zs - vWW.z; // metres out from the waterline
            vec3 shallow = vec3(0.16, 0.42, 0.38), mid = vec3(0.05, 0.22, 0.26), deep = vec3(0.02, 0.09, 0.14);
            vec3 c = mix(shallow, mid, smoothstep(0.0, 10.0, dd)); c = mix(c, deep, smoothstep(14.0, 120.0, dd));
            float fn = sin(dd * 2.4 - uWT * 1.3 + sin(vWW.x * 0.3) * 2.0) * 0.5 + 0.5;
            float foam = (1.0 - smoothstep(0.0, 1.6, dd)) * (0.55 + 0.45 * fn) * step(-0.2, dd);
            // dusk and night: the water becomes a dim lavender slate that mirrors the evening sky, never a saturated navy
            c = mix(c, vec3(0.13, 0.13, 0.18), uDusk * 0.85);
            diffuseColor.rgb = mix(c, vec3(0.78, 0.76, 0.7), foam * 0.75 * (1.0 - uDusk * 0.4)); }`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n { float zs2 = -14.0 - 2.5 * sin(vWW.x * 0.045) - 1.2 * sin(vWW.x * 0.13 + 1.0); roughnessFactor = mix(0.6, roughnessFactor, smoothstep(0.0, 1.8, zs2 - vWW.z)); roughnessFactor = mix(roughnessFactor, max(roughnessFactor, 0.22), uDusk); }")
        // the evening glow on the water follows the ripples and grows toward the horizon (a grazing reflection), so the
        // sea keeps its texture and depth instead of a flat sheet
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
          { float rip = texture2D( normalMap, vWW.xz * 0.11 + vec2(uWT * 0.013, uWT * 0.021) ).x * 0.6 + texture2D( normalMap, vWW.xz * 0.037 + vec2(-uWT * 0.006, uWT * 0.009) ).y * 0.4;
            float graz = 1.0 - abs(normalize(vWW - cameraPosition).y);
            totalEmissiveRadiance *= (0.35 + 1.3 * rip) * (0.25 + 1.0 * graz * graz); }`);
    };
    mat.customProgramCacheKey = () => "w3d-water";
    // the sea as one graded grid: 1.5 m cells round the quarter, each step 9% longer out to the 70 km edges. It was
    // one 70 km quad: clipped at the lens's 5 cm near plane, its depth came out more than half a metre wrong near
    // the shore, and the sand under the water showed through it in single frames (fixed 2026-12-03)
    const g = seaGrid(-35000, 35000, -34996, 4, 0, -14, 1.5, 1.09);
    const mesh = new T.Mesh(g, mat); mesh.receiveShadow = true; mesh.name = "sea";
    // the lamps' switch (0 by day, 1 at dusk and night) also settles the sea
    // at dusk the only light is the blue zenith, which would leave the sea a crushed navy: a faint glow of the evening
    // sky's own lavender stands in for the reflection of the low sky that a real sea shows at a grazing angle
    mat.emissive = new T.Color(0.045, 0.045, 0.068);
    return { mesh, update(t) { U.uWT.value = t; const dk = Math.min(1, (E.time && E.time.lamps) || 0); U.uDusk.value = dk; mat.envMapIntensity = 1 - 0.5 * dk; mat.emissiveIntensity = dk; } };
  }

  W3D.Fareej = { build, shoreZ, groundY, WATER_Y, solidAt };
})();
/* English footer: the set «الفريج» of the world3d layer: an old Gulf coral-stone quarter by the sea, built in code —
 * the grandfather's house with a four-sided barjeel (arched openings, poles, two diagonal walls making four shafts down
 * to the majlis), the majlis under it (mangrove-pole ceiling, palm mat, sadu rug, cushions, water jar, chest, coffee pot,
 * lanterns, a lattice over the door), the lane with palm-rib shades, the neighbouring houses with parapets, pole ends and
 * more barjeels, the beach, boats, a dhow far out, real date palms, the sea; anchors and named camera spots. */
