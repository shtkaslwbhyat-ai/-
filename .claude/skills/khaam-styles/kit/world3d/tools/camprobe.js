// «ستايلات خام» · world3d · camprobe: the camera-in-prop check. It runs inside a look-3 film page (shoot-page.mjs
// --probe evaluates this file there) and walks the whole film, frame by frame, without drawing:
//   through  the camera crosses a surface between two frames (a wall, a prop, a palm frond, the tower's roof)
//   touch    the lens comes closer than opts.touch metres to a surface (0.15; the camera's near plane is 0.05)
//   fill     most of the frame (opts.fillShare of 15 rays) meets a surface closer than opts.fill metres (1.0):
//            a flat wall in front of the lens, the picture names nothing
//   person   the camera is inside a person's box
// It needs window.Film3 with view(t) and pose(t) (look 3's film). Returns {tris, cells, ms, flags, near}: flags are
// merged into spans [{t0, t1, kind, d, what}], near is the closest surface per line ({line: [metres, t, what]}).
(function camProbe(opts) {
  opts = Object.assign({ fps: 30, touch: 0.15, fill: 1.0, fillShare: 0.6, cell: 1.0, near: 0.6 }, opts || {});
  const T = THREE, F = window.Film3, world = F.world, set = world.set, scene = world.scene;
  const FILM = window.STORY.film_s, T0 = performance.now(), C = opts.cell;
  const matName = new Map(); if (set.M) for (const [k, m] of Object.entries(set.M)) matName.set(m, k);
  const nameOf = (o) => o.name || (o.material && (matName.get(o.material) || o.material.name)) || o.type;
  // what moves or vanishes is kept apart and tested as a box: the people, the hero tower's roof (a film may cut it away)
  const dyn = new Set(), boxes = [];
  for (const [name, P] of Object.entries(world.people || {})) if (P && P.obj) { P.obj.traverse((o) => dyn.add(o)); boxes.push({ name, obj: P.obj, person: true }); }
  if (set.barjeel && set.barjeel.cap) { dyn.add(set.barjeel.cap); boxes.push({ name: "the tower's roof", obj: set.barjeel.cap, cap: true }); }
  // the camera path first: only the cells near it are indexed
  const N = Math.round(FILM * opts.fps), cams = [];
  for (let i = 0; i <= N; i++) { const t = Math.min(FILM, i / opts.fps), v = F.view(t); cams.push({ t, v, p: new T.Vector3().fromArray(v.cam.pos) }); }
  const ci = (x) => Math.floor(x / C), key = (i, j, k) => ((i + 512) * 1024 + (j + 512)) * 1024 + (k + 512);
  const active = new Set();
  for (let n = 0; n < cams.length; n++) {
    const a = cams[n].p, b = cams[Math.min(n + 1, cams.length - 1)].p;
    for (let s = 0; s <= 4; s++) { const x = a.x + (b.x - a.x) * s / 4, y = a.y + (b.y - a.y) * s / 4, z = a.z + (b.z - a.z) * s / 4;
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) for (let dk = -1; dk <= 1; dk++) active.add(key(ci(x) + di, ci(y) + dj, ci(z) + dk)); }
  }
  const activeList = [...active].map((k) => [Math.floor(k / 1048576) - 512, Math.floor(k / 1024) % 1024 - 512, k % 1024 - 512, k]);
  // the triangles of every solid, still surface in those cells
  const cells = new Map(), tri = [], triWhat = [], whatList = [], whatIdx = new Map();
  const va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), M4 = new T.Matrix4(), IM = new T.Matrix4();
  scene.updateMatrixWorld(true);
  const solid = (o) => {
    if (!o.isMesh || dyn.has(o)) return false;
    for (let q = o; q; q = q.parent) if (q.visible === false) return false;
    const m = o.material; if (!m || Array.isArray(m)) return false;
    return !(m.transparent || m.depthWrite === false || m.colorWrite === false || m.side === T.BackSide || m.isShaderMaterial && m.blending === T.AdditiveBlending);
  };
  function addTri(w) {
    const x0 = Math.min(va.x, vb.x, vc.x), x1 = Math.max(va.x, vb.x, vc.x), y0 = Math.min(va.y, vb.y, vc.y), y1 = Math.max(va.y, vb.y, vc.y), z0 = Math.min(va.z, vb.z, vc.z), z1 = Math.max(va.z, vb.z, vc.z);
    const i0 = ci(x0), i1 = ci(x1), j0 = ci(y0), j1 = ci(y1), k0 = ci(z0), k1 = ci(z1);
    let id = -1; const put = (k) => { if (id < 0) { id = tri.length / 9; tri.push(va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z); triWhat.push(w); } let l = cells.get(k); if (!l) cells.set(k, (l = [])); l.push(id); };
    if ((i1 - i0 + 1) * (j1 - j0 + 1) * (k1 - k0 + 1) <= 343) { for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) { const kk = key(i, j, k); if (active.has(kk)) put(kk); } }
    else for (const [i, j, k, kk] of activeList) if (i >= i0 && i <= i1 && j >= j0 && j <= j1 && k >= k0 && k <= k1) put(kk);
  }
  scene.traverse((o) => {
    if (!solid(o)) return;
    const g = o.geometry, P = g && g.attributes && g.attributes.position; if (!P) return;
    const nm = nameOf(o); if (!whatIdx.has(nm)) { whatIdx.set(nm, whatList.length); whatList.push(nm); } const w = whatIdx.get(nm);
    const ix = g.index, n = ix ? ix.count : P.count, inst = o.isInstancedMesh ? o.count : 1;
    for (let s = 0; s < inst; s++) {
      M4.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(s, IM); M4.multiply(IM); }
      for (let q = 0; q + 2 < n; q += 3) {
        const a = ix ? ix.getX(q) : q, b = ix ? ix.getX(q + 1) : q + 1, c = ix ? ix.getX(q + 2) : q + 2;
        va.fromBufferAttribute(P, a).applyMatrix4(M4); vb.fromBufferAttribute(P, b).applyMatrix4(M4); vc.fromBufferAttribute(P, c).applyMatrix4(M4);
        addTri(w);
      }
    }
  });
  const TR = new Float32Array(tri), nT = TR.length / 9, stamp = new Int32Array(nT); let gen = 0;
  function near(x0, y0, z0, x1, y1, z1) { // triangle ids in the cells of a box
    gen++; const out = [];
    for (let i = ci(x0); i <= ci(x1); i++) for (let j = ci(y0); j <= ci(y1); j++) for (let k = ci(z0); k <= ci(z1); k++) {
      const l = cells.get(key(i, j, k)); if (l) for (const id of l) if (stamp[id] !== gen) { stamp[id] = gen; out.push(id); }
    }
    return out;
  }
  // a segment or ray against one triangle (Möller–Trumbore): the distance along d (d not normalised) or -1
  function hit(id, ox, oy, oz, dx, dy, dz, tmax) {
    const o = id * 9, ax = TR[o], ay = TR[o + 1], az = TR[o + 2];
    const e1x = TR[o + 3] - ax, e1y = TR[o + 4] - ay, e1z = TR[o + 5] - az, e2x = TR[o + 6] - ax, e2y = TR[o + 7] - ay, e2z = TR[o + 8] - az;
    const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
    if (Math.abs(det) < 1e-12) return -1;
    const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) return -1;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) return -1;
    const s = (e2x * qx + e2y * qy + e2z * qz) * inv; return s >= 0 && s <= tmax ? s : -1;
  }
  // the closest distance from a point to one triangle (Ericson, Real-Time Collision Detection 5.1.5)
  function dist(id, px, py, pz) {
    const o = id * 9, a = [TR[o], TR[o + 1], TR[o + 2]], b = [TR[o + 3], TR[o + 4], TR[o + 5]], c = [TR[o + 6], TR[o + 7], TR[o + 8]];
    const sub = (u, w) => [u[0] - w[0], u[1] - w[1], u[2] - w[2]], dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2], p = [px, py, pz];
    const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap); let q;
    if (d1 <= 0 && d2 <= 0) q = a; else {
      const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp);
      if (d3 >= 0 && d4 <= d3) q = b; else {
        const vc2 = d1 * d4 - d3 * d2;
        if (vc2 <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); q = [a[0] + ab[0] * v, a[1] + ab[1] * v, a[2] + ab[2] * v]; } else {
          const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp);
          if (d6 >= 0 && d5 <= d6) q = c; else {
            const vb2 = d5 * d2 - d1 * d6;
            if (vb2 <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); q = [a[0] + ac[0] * w, a[1] + ac[1] * w, a[2] + ac[2] * w]; } else {
              const va2 = d3 * d6 - d5 * d4;
              if (va2 <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + (d5 - d6)); q = [b[0] + (c[0] - b[0]) * w, b[1] + (c[1] - b[1]) * w, b[2] + (c[2] - b[2]) * w]; } else {
                const den = 1 / (va2 + vb2 + vc2), v = vb2 * den, w = vc2 * den; q = [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w];
              }
            }
          }
        }
      }
    }
    return Math.hypot(px - q[0], py - q[1], pz - q[2]);
  }
  // a ray against a box (slabs): the entry distance along d within [0, tmax], or -1; inside counts as 0
  function boxHit(B, ox, oy, oz, dx, dy, dz, tmax) {
    let t0 = 0, t1 = tmax; const o = [ox, oy, oz], d = [dx, dy, dz], lo = [B.min.x, B.min.y, B.min.z], hi = [B.max.x, B.max.y, B.max.z];
    for (let a = 0; a < 3; a++) {
      if (Math.abs(d[a]) < 1e-12) { if (o[a] < lo[a] || o[a] > hi[a]) return -1; continue; }
      let ta = (lo[a] - o[a]) / d[a], tb = (hi[a] - o[a]) / d[a]; if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return -1;
    }
    return t0;
  }
  const lineOf = (t) => { let l = 1; for (const L of window.STORY.lines) if (t >= L.slot[0]) l = L.n; return l; };
  const raw = [], nearest = {}, f = new T.Vector3(), r = new T.Vector3(), u = new T.Vector3(), d = new T.Vector3(), B = new T.Box3();
  const capBox = boxes.find((b) => b.cap); if (capBox) capBox.box = new T.Box3().setFromObject(capBox.obj);
  for (let n = 0; n < cams.length; n++) {
    const { t, v, p } = cams[n], q = cams[Math.min(n + 1, cams.length - 1)].p;
    if (F.pose) F.pose(t);
    const solidBoxes = [];
    for (const b of boxes) {
      if (b.cap) { if (!v.capOff) solidBoxes.push({ name: b.name, box: b.box }); continue; }
      if (!b.obj.visible) continue; b.obj.updateMatrixWorld(true); B.setFromObject(b.obj);
      if (!B.isEmpty()) solidBoxes.push({ name: b.name, box: B.clone().expandByScalar(0.04), person: true });
    }
    // through: the step from this frame to the next
    const sx = q.x - p.x, sy = q.y - p.y, sz = q.z - p.z;
    if (Math.hypot(sx, sy, sz) > 1e-6) {
      for (const id of near(Math.min(p.x, q.x), Math.min(p.y, q.y), Math.min(p.z, q.z), Math.max(p.x, q.x), Math.max(p.y, q.y), Math.max(p.z, q.z))) {
        if (hit(id, p.x, p.y, p.z, sx, sy, sz, 1) >= 0) { raw.push({ t, kind: "through", d: 0, what: whatList[triWhat[id]] }); break; }
      }
      for (const b of solidBoxes) if (boxHit(b.box, p.x, p.y, p.z, sx, sy, sz, 1) >= 0) raw.push({ t, kind: b.person ? "person" : "through", d: 0, what: b.name });
    }
    // touch: the closest surface
    const R = opts.near; let best = Infinity, bw = "";
    for (const id of near(p.x - R, p.y - R, p.z - R, p.x + R, p.y + R, p.z + R)) { const dd = dist(id, p.x, p.y, p.z); if (dd < best) { best = dd; bw = whatList[triWhat[id]]; } }
    for (const b of solidBoxes) { const dd = b.box.distanceToPoint(p); if (dd < best) { best = dd; bw = b.name; } }
    if (best < opts.touch) raw.push({ t, kind: "touch", d: +best.toFixed(3), what: bw });
    const L = lineOf(t); if (!nearest[L] || best < nearest[L][0]) nearest[L] = [+Math.min(best, R).toFixed(3), +t.toFixed(3), best < R ? bw : "nothing within " + R + " m"];
    // fill: 15 rays across the frame
    f.fromArray(v.cam.target).sub(p).normalize(); u.fromArray(v.cam.up || [0, 1, 0]); r.crossVectors(f, u).normalize(); u.crossVectors(r, f);
    const th = Math.tan((v.cam.fov * Math.PI) / 360), asp = (world.W || 1080) / (world.H || 1920), FL = opts.fill;
    const ids = near(p.x - FL, p.y - FL, p.z - FL, p.x + FL, p.y + FL, p.z + FL);
    let full = 0, what = {};
    for (const gx of [-2 / 3, 0, 2 / 3]) for (const gy of [-0.8, -0.4, 0, 0.4, 0.8]) {
      d.copy(f).addScaledVector(r, gx * th * asp).addScaledVector(u, gy * th).normalize();
      let h = Infinity, hw = "";
      for (const id of ids) { const s = hit(id, p.x, p.y, p.z, d.x, d.y, d.z, FL); if (s >= 0 && s < h) { h = s; hw = whatList[triWhat[id]]; } }
      for (const b of solidBoxes) { const s = boxHit(b.box, p.x, p.y, p.z, d.x, d.y, d.z, FL); if (s >= 0 && s < h) { h = s; hw = b.name; } }
      if (h <= FL) { full++; what[hw] = (what[hw] || 0) + 1; }
    }
    if (full >= Math.ceil(15 * opts.fillShare)) raw.push({ t, kind: "fill", d: full, what: Object.entries(what).sort((a, b) => b[1] - a[1])[0][0] });
    for (const b of solidBoxes) if (b.box.containsPoint(p)) raw.push({ t, kind: b.person ? "person" : "inside", d: 0, what: b.name });
  }
  if (F.pose) F.pose(0);
  // merge frame flags into spans
  const flags = [];
  for (const e of raw) {
    const last = flags.find((s) => s.kind === e.kind && s.what === e.what && Math.abs(e.t - s.t1) <= 1.5 / opts.fps);
    if (last) { last.t1 = +e.t.toFixed(3); if (e.kind === "touch") last.d = Math.min(last.d, e.d); if (e.kind === "fill") last.d = Math.max(last.d, e.d); }
    else flags.push({ t0: +e.t.toFixed(3), t1: +e.t.toFixed(3), kind: e.kind, d: e.d, what: e.what });
  }
  return { tris: nT, cells: cells.size, ms: Math.round(performance.now() - T0), flags, near: nearest };
})
// English footer: a check for look 3's films: it indexes the set's triangles near the camera's path and walks the film
// frame by frame, flagging a camera that crosses a surface, nearly touches one, faces a wall that fills the frame, or
// stands inside a person; run it with `node tools/shoot-page.mjs --page <index.html> --probe`.
