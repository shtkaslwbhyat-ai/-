/* «ستايلات خام» · world3d · the wind and the air you can see (look 3; any look may use them):
 *   - cool ribbons from the sea that strike the windward (north) opening of the barjeel, turn down its shaft and fall
 *     into the majlis onto the head of whoever sits under the windward passage (0.85 m in from the tower's north face);
 *   - warm ribbons and a faint shimmer leaving the leeward openings, drawn up and away by the wind;
 *   - dust motes turning in the sunbeam that comes through the majlis door;
 *   - a wet cloth hung in the windward opening that flutters and drips (line 8).
 * Everything is a pure function of the frame time t. Turn parts on per frame: world.frame(t, {fx: {ribbons: 1, warm: 1,
 * motes: 1, cloth: 0}}). The paths are built from the set's barjeel, so they follow the set if it moves.
 */
(function () {
  "use strict";
  const T = THREE, W3D = window.W3D;

  const RIB_VS = `
attribute float aS; attribute float aSide; attribute vec3 aTan; attribute vec4 aInfo; // s along 0..1, side -1/1, tangent, (phase, speed, width, kind)
uniform float uT; uniform float uLen; uniform vec3 uCam;
varying float vA; varying float vS; varying float vSide; varying vec3 vW; varying float vKind; varying float vD; varying float vThin;
void main(){
  vec3 p = position;
  vec3 tg = normalize(aTan);
  vec3 toCam = normalize(uCam - p);
  vec3 sd = normalize(cross(tg, toCam));
  float len = uLen * (aInfo.w > 0.5 && aInfo.w < 1.5 ? 1.7 : 1.0); // the warm air keeps a longer stretch lit
  float head = fract(uT * aInfo.y + aInfo.x) * (1.0 + len);       // the visible window slides along the path
  float u = (head - aS) / len;                                    // 0 at the head, 1 at the tail
  float on = step(0.0, u) * step(u, 1.0);
  float dist = length(uCam - position);
  float w = aInfo.z * (0.35 + 0.65 * sin(clamp(u, 0.0, 1.0) * 3.14159));
  float wMin = dist * 0.0042;     // never thinner than about eight pixels: a far ribbon widens into a soft veil
  vThin = clamp(w / max(wMin, 1e-4), 0.0, 1.0);
  w = max(w, wMin);
  // a soft wobble across the path, stronger in the open air
  float wob = sin(aS * 23.0 + uT * 3.1 + aInfo.x * 40.0) * 0.06 * aInfo.z * 6.0;
  p += sd * (aSide * w + wob);
  // the air gathers out of nothing over the beach and thins out at the end of its path
  float g0 = aInfo.w > 0.5 && aInfo.w < 1.5 ? 0.05 : aInfo.w > 2.5 ? 0.12 : 0.26;
  float fin = smoothstep(0.0, g0, aS), fout = 1.0 - smoothstep(0.94, 1.0, aS);
  vA = on * pow(1.0 - clamp(u, 0.0, 1.0), 1.3) * smoothstep(0.0, 0.08, clamp(u, 0.0, 1.0) + 0.02) * fin * fout;
  vS = aS; vSide = aSide; vW = p; vKind = aInfo.w; vD = dist;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
  const RIB_FS = `
uniform vec3 uCool; uniform vec3 uWarm; uniform vec3 uWarmLo; uniform vec3 uDeep; uniform vec2 uWarmY; uniform float uClothZ;
uniform float uK; uniform float uKw; uniform float uKr; uniform float uKc; uniform vec4 uBox; uniform float uT;
varying float vA; varying float vS; varying float vSide; varying vec3 vW; varying float vKind; varying float vD; varying float vThin;
void main(){
  float edge = exp(-vSide * vSide * 3.2);
  // fine streaks that run along the ribbon with the flow
  float streak = 0.78 + 0.22 * sin(vS * 240.0 - uT * 7.0 + vSide * 1.7);
  float a = vA * edge * streak * mix(1.0, vThin, 0.8); // a widened ribbon keeps about the light of the thin one
  a *= smoothstep(0.25, 1.1, vD) * (1.0 - smoothstep(26.0, 52.0, vD)); // never a tube in front of the lens, never scratches far away
  if (a < 0.003) discard;
  float inside = step(uBox.x, vW.x) * step(vW.x, uBox.z) * step(uBox.y, vW.z) * step(vW.z, uBox.w) * (1.0 - smoothstep(9.4, 10.2, vW.y));
  float room = 1.0 - smoothstep(3.6, 4.2, vW.y);
  float light = mix(1.0, 0.8, max(inside, room));
  // kinds: 0 the cool air down the hero's shaft, 1 the warm air out of the leeward shafts (pale in the room, orange as it
  // rises), 2 the wind wrapping round the tower, 3 the air through the neighbour's wet cloth (a deeper blue past it)
  vec3 c; float k;
  if (vKind < 0.5) { c = uCool; k = uK * 0.42; }
  else if (vKind < 1.5) { float r = smoothstep(uWarmY.x, uWarmY.y, vW.y); c = mix(uWarmLo, uWarm, r); k = uKw * 0.92 * (0.8 + 0.4 * r); }
  else if (vKind < 2.5) { c = uCool; k = uKr * 0.42; }
  else { float dp = smoothstep(uClothZ, uClothZ + 0.45, vW.z); c = mix(uCool, uDeep, dp); k = uKc * 0.42 * (1.0 + 0.5 * dp); }
  c *= light;
  a *= k;
  // premultiplied: part light added, part veil, so the air glows a little on dark walls and still shows on bright ones
  gl_FragColor = vec4(c * a, a * 0.6);
}`;

  function install(world) {
    const set = world.set, E = world.E, bj = set.barjeel, TW = set.TW;
    const r = W3D.rng(4242);
    const cx = bj.cx, cz = bj.cz, S = bj.S, yO0 = bj.yO0, yO1 = bj.yO1, ceil = set.HERO.ceil, top = bj.top;
    const zN = cz - S / 2; // the windward face
    // ---------------------------------------------------------------- ribbon paths
    const paths = [];
    for (let i = 0; i < 26; i++) { // cool air: sea → north opening → down the north shaft → the majlis
      const xi = cx + (r() - 0.5) * 1.15, yIn = yO0 + 0.5 + r() * (yO1 - yO0 - 1.0);
      const pts = [
        [xi + (r() - 0.5) * 3.2, yIn + (r() - 0.5) * 1.4, zN - 34 - r() * 10],
        [xi + (r() - 0.5) * 1.8, yIn + (r() - 0.5) * 0.8, zN - 14],
        [xi + (r() - 0.5) * 0.8, yIn + (r() - 0.5) * 0.4, zN - 3.5],
        [xi, yIn, zN - 0.2],
        [xi * 0.7 + cx * 0.3, yIn - 0.9, zN + 0.45],
        [xi * 0.6 + cx * 0.4, (yIn + ceil) / 2, zN + 0.6 + r() * 0.15],
        [xi * 0.6 + cx * 0.4, ceil + 0.3, zN + 0.65],
        // out of the ceiling's opening and down onto the head of whoever sits under the windward passage (the seat
        // at zN + 0.85), spreading round the shoulders (as many r() calls as before: the other kinds keep their paths)
        [cx + (xi - cx) * 0.45 + (r() - 0.5) * 0.3, ceil - 1.3, zN + 0.72 + r() * 0.25],
        [cx + (r() - 0.5) * 1.0, 0.95 + r() * 0.45, zN + 0.7 + r() * 0.5],
      ];
      paths.push({ pts, kind: 0, width: 0.022 + r() * 0.03, speed: 0.11 + r() * 0.05, phase: r() });
    }
    for (let i = 0; i < 30; i++) { // warm air: from the room up the leeward shafts (south, east, west), out and pulled south
      const side = i < 16 ? 0 : i < 23 ? 1 : 2; // 0 south, 1 east, 2 west
      const a = (r() - 0.5) * 1.1, y0 = yO0 + 0.4 + r() * (yO1 - yO0 - 0.8), lo = 1.3 + r() * 1.0;
      let pts;
      if (side === 0) pts = [[cx + a * 0.9, lo, cz + 0.25 + r() * 0.5], [cx + a * 0.8, ceil - 0.3, cz + 0.6], [cx + a * 0.8, ceil + 0.8, cz + 0.75], [cx + a * 0.9, y0 - 0.6, cz + 0.85],
        [cx + a, y0, cz + S / 2 - 0.1], [cx + a * 1.3, y0 + 0.45, cz + S / 2 + 1.2], [cx + a * 1.6, y0 + 1.2, cz + S / 2 + 3.6], [cx + a * 2.0, y0 + 2.2, cz + S / 2 + 7.5], [cx + a * 2.4, y0 + 3.2, cz + S / 2 + 12]];
      else {
        const sx = side === 1 ? 1 : -1;
        pts = [[cx + sx * 0.35, lo, cz + a * 0.6], [cx + sx * 0.55, ceil - 0.3, cz + a * 0.5], [cx + sx * 0.75, ceil + 0.8, cz + a * 0.5], [cx + sx * 0.85, y0 - 0.6, cz + a * 0.6],
          [cx + sx * (S / 2 - 0.1), y0, cz + a * 0.7], [cx + sx * (S / 2 + 1.1), y0 + 0.5, cz + a + 0.9], [cx + sx * (S / 2 + 1.9), y0 + 1.4, cz + a + 3.4], [cx + sx * (S / 2 + 1.6), y0 + 2.4, cz + a + 7.0], [cx + sx * 1.0, y0 + 3.2, cz + a + 11]];
      }
      paths.push({ pts, kind: 1, width: 0.04 + r() * 0.035, speed: 0.075 + r() * 0.035, phase: r() });
    }
    for (let i = 0; i < 16; i++) { // the wind that wraps round the tower on both sides and closes behind it, heading south
      const sx = i % 2 ? 1 : -1, yIn = yO0 + 0.3 + r() * (yO1 - yO0 - 0.6), d = r();
      const pts = [[cx + sx * (1.4 + d * 2.2), yIn + (r() - 0.5) * 1.6, zN - 30 - r() * 10], [cx + sx * (1.8 + d * 0.9), yIn + (r() - 0.5) * 0.6, zN - 6],
        [cx + sx * (S / 2 + 0.55 + d * 0.7), yIn + (r() - 0.5) * 0.5, cz - 0.4], [cx + sx * (S / 2 + 0.45 + d * 0.5), yIn + (r() - 0.5) * 0.4, cz + S / 2 + 0.7],
        [cx + sx * (0.55 + d * 0.6), yIn + 0.15, cz + S / 2 + 3.0], [cx + sx * 0.25 + (r() - 0.5) * 1.0, yIn + 0.3 + r() * 0.5, cz + S / 2 + 7.0], [cx + (r() - 0.5) * 2.2, yIn + 0.2 + r() * 0.9, cz + S / 2 + 12.5]];
      paths.push({ pts, kind: 2, width: 0.032 + r() * 0.034, speed: 0.1 + r() * 0.04, phase: r() });
    }
    // the neighbour's barjeel to the south (its windward opening faces the hero's tower): the wet cloth hangs there
    const nbH = (set.houses || []).find((h) => h.tw && Math.abs(h.tw.cx + 1.5) < 0.3 && Math.abs(h.tw.cz - 12.4) < 0.3);
    const nb = nbH ? nbH.tw : null;
    let nbCloth = null;
    if (nb) {
      const nzN = nb.cz - nb.S / 2, cw2 = nb.ow * 0.92, chh2 = Math.min(1.9, (nb.yO1 - nb.yO0) * 0.48), cTop2 = nb.yO1 - 0.3, nbCeil = nb.baseY - 0.4;
      nbCloth = { nzN, cw2, chh2, cTop2, x: nb.cx };
      for (let i = 0; i < 12; i++) { // air through the wet cloth: it comes out of the hero tower's wake, crosses the cloth, cools, goes down
        const xi = nb.cx + (r() - 0.5) * cw2 * 0.8, yi = cTop2 - chh2 * (0.2 + r() * 0.6);
        const pts = [[cx + (r() - 0.5) * 2.4, yi + (r() - 0.5) * 1.0, cz + S / 2 + 3.2], [xi + (r() - 0.5) * 1.4, yi + (r() - 0.5) * 0.5, nzN - 4.5], [xi + (r() - 0.5) * 0.5, yi, nzN - 1.0],
          [xi, yi - 0.05, nzN + 0.15], [xi * 0.7 + nb.cx * 0.3, yi - 0.9, nzN + 0.5], [xi * 0.6 + nb.cx * 0.4, (yi + nbCeil) / 2, nzN + 0.6], [xi * 0.6 + nb.cx * 0.4, nbCeil + 0.4, nzN + 0.65]];
        paths.push({ pts, kind: 3, width: 0.026 + r() * 0.026, speed: 0.1 + r() * 0.04, phase: r() });
      }
    }
    { // the cool air out of the windward passage's mouth in the majlis ceiling, falling onto the head of whoever sits under
      // it (they end on the head: a seated child's cap top is about 1.1 m up): short paths, so their lit stretch is always
      // somewhere between the ceiling and the head (on the long paths above
      // that last stretch is a few percent and fades out); their own random stream, so every path above keeps its shape
      const r2 = W3D.rng(4343);
      for (let i = 0; i < 16; i++) {
        const x0 = cx + (r2() - 0.5) * 0.9, z0 = zN + 0.45 + r2() * 0.35;
        const pts = [[x0, ceil + 2.4, z0 - 0.05], [x0 * 0.9 + cx * 0.1, ceil + 0.6, z0 + 0.05],
          [cx + (x0 - cx) * 0.6 + (r2() - 0.5) * 0.2, ceil - 1.2, zN + 0.75 + r2() * 0.2], [cx + (r2() - 0.5) * 0.6, 0.85 + r2() * 0.25, zN + 0.75 + r2() * 0.2]];
        paths.push({ pts, kind: 0, width: 0.02 + r2() * 0.025, speed: 0.24 + r2() * 0.12, phase: r2() });
      }
    }
    // ---------------------------------------------------------------- one merged strip mesh
    const P = [], A_s = [], A_side = [], A_tan = [], A_info = [], idx = [];
    const SEG = 120;
    for (const pth of paths) {
      const curve = new T.CatmullRomCurve3(pth.pts.map((p) => new T.Vector3(p[0], p[1], p[2])), false, "centripetal", 0.5);
      const base = P.length / 3;
      for (let i = 0; i <= SEG; i++) {
        const u = i / SEG, p = curve.getPointAt(u), tg = curve.getTangentAt(u);
        for (const sd of [-1, 1]) { P.push(p.x, p.y, p.z); A_s.push(u); A_side.push(sd); A_tan.push(tg.x, tg.y, tg.z); A_info.push(pth.phase, pth.speed, pth.width, pth.kind); }
        if (i < SEG) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("aS", new T.Float32BufferAttribute(A_s, 1)); g.setAttribute("aSide", new T.Float32BufferAttribute(A_side, 1));
    g.setAttribute("aTan", new T.Float32BufferAttribute(A_tan, 3)); g.setAttribute("aInfo", new T.Float32BufferAttribute(A_info, 4)); g.setIndex(idx);
    g.boundingSphere = new T.Sphere(new T.Vector3(cx, 6, cz - 10), 80);
    const ribU = { uT: { value: 0 }, uLen: { value: 0.32 }, uCam: { value: new T.Vector3() }, uCool: { value: new T.Color(0.78, 0.92, 1.0) }, uWarm: { value: new T.Color(1.0, 0.36, 0.06) }, uWarmLo: { value: new T.Color(1.0, 0.56, 0.24) }, uDeep: { value: new T.Color(0.3, 0.55, 1.0) }, uWarmY: { value: new T.Vector2(0.4, 3.6) }, uClothZ: { value: nbCloth ? nbCloth.nzN + 0.12 : 999 }, uK: { value: 1 }, uKw: { value: 1 }, uKr: { value: 0 }, uKc: { value: 0 }, uBox: { value: new T.Vector4(cx - S / 2, cz - S / 2, cx + S / 2, cz + S / 2) } };
    const ribM = new T.ShaderMaterial({ uniforms: ribU, vertexShader: RIB_VS, fragmentShader: RIB_FS, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
      blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
    const ribbons = new T.Mesh(g, ribM); ribbons.frustumCulled = false; ribbons.renderOrder = 5; ribbons.visible = false; E.scene.add(ribbons);

    // ---------------------------------------------------------------- dust motes in the door's sunbeam
    const NM = 700, mp = new Float32Array(NM * 3), mi = new Float32Array(NM * 2), rm = W3D.rng(777);
    const D = set.DOOR, zDoor = set.HERO.z0 + 0.5;
    for (let i = 0; i < NM; i++) {
      const x = D.x - D.w / 2 + rm() * D.w, y = 0.15 + rm() * (D.h - 0.2), s = 0.1 + rm() * 4.2;
      mp[i * 3] = x; mp[i * 3 + 1] = y; mp[i * 3 + 2] = zDoor; mi[i * 2] = s; mi[i * 2 + 1] = rm();
    }
    const mg = new T.BufferGeometry(); mg.setAttribute("position", new T.Float32BufferAttribute(mp, 3)); mg.setAttribute("aInfo", new T.Float32BufferAttribute(mi, 2));
    mg.boundingSphere = new T.Sphere(new T.Vector3(D.x, 1, zDoor + 2), 8);
    const moteU = { uT: { value: 0 }, uSunDir: { value: new T.Vector3() }, uK: { value: 1 }, uPx: { value: 1920 }, uCol: { value: new T.Color(1.0, 0.86, 0.66) }, uRoom: { value: new T.Vector4(set.ROOM.x0, set.ROOM.z0, set.ROOM.x1, set.ROOM.z1) } };
    const moteM = new T.ShaderMaterial({
      uniforms: moteU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
      vertexShader: `attribute vec2 aInfo; uniform float uT; uniform vec3 uSunDir; uniform float uPx; uniform vec4 uRoom; varying float vA;
        void main(){
          vec3 L = -normalize(uSunDir);
          vec3 p = position + L * aInfo.x;
          float ph = aInfo.y * 6.2831;
          p += vec3(sin(uT * 0.31 + ph) * 0.09, sin(uT * 0.23 + ph * 1.7) * 0.07 - mod(uT * 0.012 + aInfo.y, 1.0) * 0.05, cos(uT * 0.27 + ph * 0.6) * 0.09);
          float inRoom = step(uRoom.x, p.x) * step(p.x, uRoom.z) * step(uRoom.y, p.z) * step(p.z, uRoom.w) * step(0.05, p.y);
          vec4 mv = viewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float tw = 0.55 + 0.45 * sin(uT * (1.5 + aInfo.y * 2.0) + ph * 3.0);
          vA = inRoom * tw * smoothstep(4.4, 3.0, aInfo.x);
          gl_PointSize = clamp(uPx * 0.0022 / -mv.z, 1.2, 7.0);
        }`,
      fragmentShader: `uniform vec3 uCol; uniform float uK; varying float vA;
        void main(){ vec2 q = gl_PointCoord - 0.5; float d = length(q); float a = smoothstep(0.5, 0.0, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(uCol * a * 1.6 * uK, 1.0); }`,
    });
    const motes = new T.Points(mg, moteM); motes.frustumCulled = false; motes.renderOrder = 6; motes.visible = false; E.scene.add(motes);

    // ---------------------------------------------------------------- the wet cloth in the windward opening, and its drops
    const cw = bj.ow * 0.92, chh = Math.min(1.9, (yO1 - yO0) * 0.62), cTop = yO1 - 0.35;
    const cg = new T.PlaneGeometry(cw, chh, 48, 32); cg.translate(0, -chh / 2, 0); cg.computeVertexNormals();
    const clothSet = W3D.tex("cloth", { color: "#cfc6b2", seed: 21 });
    const clothMap = (() => {
      const c = document.createElement("canvas"); c.width = 256; c.height = 512; const x = c.getContext("2d"), rr = W3D.rng(2121);
      x.fillStyle = "#e6ddca"; x.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 2600; i++) { const v = 200 + rr() * 40; x.fillStyle = `rgba(${v | 0},${(v - 12) | 0},${(v - 30) | 0},0.18)`; x.fillRect(rr() * 256, rr() * 512, 1 + rr() * 3, 1); }
      for (let y = 0; y < 512; y += 3) { x.fillStyle = "rgba(120,100,70,0.05)"; x.fillRect(0, y, 256, 1); }
      const band = (y, h, col) => { x.fillStyle = col; x.fillRect(0, y, 256, h); };
      band(30, 7, "#3a5884"); band(43, 3, "#3a5884"); band(430, 9, "#3a5884"); band(446, 4, "#a5463a"); band(456, 3, "#3a5884");
      // wet: darker toward the hem, in soft patches
      const g = x.createLinearGradient(0, 160, 0, 512); g.addColorStop(0, "rgba(70,60,45,0)"); g.addColorStop(1, "rgba(70,60,45,0.28)"); x.fillStyle = g; x.fillRect(0, 0, 256, 512);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
    })();
    const clothM = W3D.patch(new T.MeshStandardMaterial({ map: clothMap, normalMap: clothSet.normalMap, normalScale: new T.Vector2(0.5, 0.5), color: new T.Color("#ffffff"), roughness: 0.32, side: T.DoubleSide }), { zone: true });
    const clothU = { uCT: { value: 0 }, uCW: { value: 1 } };
    const prevC = clothM.onBeforeCompile;
    clothM.onBeforeCompile = (sh) => {
      prevC(sh); Object.assign(sh.uniforms, clothU);
      sh.vertexShader = "uniform float uCT; uniform float uCW;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        { float hang = clamp(-position.y / ${chh.toFixed(3)}, 0.0, 1.0);
          float billow = pow(hang, 1.25) * (0.34 + 0.08 * sin(uCT * 2.3 + position.x * 3.0) + 0.06 * sin(uCT * 5.1 + position.y * 7.0)) * uCW;
          float folds = (0.06 * sin(position.x * 10.0 + uCT * 1.7 + position.y * 2.0) + 0.028 * sin(position.x * 21.0 - uCT * 2.9)) * (0.35 + 0.65 * hang) * uCW;
          transformed.z += billow + folds;
          transformed.y += pow(hang, 2.0) * 0.06 * uCW;
          transformed.x += sin(uCT * 3.7 + position.y * 5.0) * 0.02 * hang * uCW; }`);
    };
    clothM.customProgramCacheKey = () => "w3d-wetcloth";
    const cloth = new T.Mesh(cg, clothM); cloth.position.set(cx, cTop, zN + 0.12); cloth.castShadow = true; cloth.receiveShadow = true; cloth.visible = false; E.scene.add(cloth);
    const dropM = W3D.patch(new T.MeshStandardMaterial({ color: new T.Color("#dfe8ec"), roughness: 0.05, metalness: 0, transparent: true, opacity: 0.85 }), { zone: true });
    const drops = [];
    for (let i = 0; i < 16; i++) { const dg = new T.SphereGeometry(0.011, 10, 8); dg.scale(1, 2.2, 1); const d = new T.Mesh(dg, dropM); d.visible = false; E.scene.add(d); drops.push({ mesh: d, x: (r() - 0.5) * cw * 0.85, ph: r(), rate: 0.7 + r() * 0.6 }); }

    // ---------------------------------------------------------------- the cool column under the shaft, and its dust
    // the sky's light falls down the shaft into the majlis: a soft blue column whose glow is the length of the ray inside
    // it (front faces from outside, back faces from inside), brighter near the ceiling, breathing with a slow noise
    const inn = bj.inner || S - 0.4, bx0 = cx - inn / 2, bx1 = cx + inn / 2, bz0 = cz - inn / 2, bz1 = cz + inn / 2, fl = set.ROOM.floor;
    const beamU = { uMin: { value: new T.Vector3(bx0, fl, bz0) }, uMax: { value: new T.Vector3(bx1, ceil, bz1) }, uCamP: { value: new T.Vector3() }, uK: { value: 0 }, uT: { value: 0 }, uCol: { value: new T.Color(0.5, 0.78, 1.0) } };
    const beamM = new T.ShaderMaterial({ uniforms: beamU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.FrontSide,
      vertexShader: `varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: `uniform vec3 uMin; uniform vec3 uMax; uniform vec3 uCamP; uniform float uK; uniform float uT; uniform vec3 uCol; varying vec3 vW;
        float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
        void main(){
          vec3 ro = uCamP, rd = normalize(vW - uCamP);
          vec3 t0 = (uMin - ro) / rd, t1 = (uMax - ro) / rd, tn = min(t0, t1), tf = max(t0, t1);
          float a = max(max(tn.x, tn.y), max(tn.z, 0.0)), b = min(min(tf.x, tf.y), tf.z);
          if (b <= a) discard;
          float acc = 0.0;
          for (int i = 0; i < 10; i++) {
            vec3 p = ro + rd * mix(a, b, (float(i) + 0.5) / 10.0);
            vec3 q = (p - uMin) / (uMax - uMin);
            float edge = smoothstep(0.0, 0.28, q.x) * smoothstep(1.0, 0.72, q.x) * smoothstep(0.0, 0.28, q.z) * smoothstep(1.0, 0.72, q.z);
            float vert = 0.35 + 0.65 * smoothstep(0.0, 1.0, q.y);
            float n = 0.65 + 0.35 * n3(p * vec3(2.2, 1.2, 2.2) + vec3(0.0, uT * 0.45, 0.0));
            acc += edge * vert * n;
          }
          acc *= (b - a) / 10.0;
          float v = acc * uK * 0.16;
          if (v < 0.002) discard;
          gl_FragColor = vec4(uCol * v, 1.0);
        }` });
    const beam = new T.Mesh(new T.BoxGeometry(inn, ceil - fl, inn), beamM); beam.position.set(cx, (ceil + fl) / 2, cz); beam.frustumCulled = false; beam.renderOrder = 4; beam.visible = false; E.scene.add(beam);
    const NB = 520, bp = new Float32Array(NB * 3), bi = new Float32Array(NB * 2), rb = W3D.rng(818);
    for (let i = 0; i < NB; i++) { bp[i * 3] = bx0 + rb() * inn; bp[i * 3 + 1] = fl + rb() * (ceil - fl); bp[i * 3 + 2] = bz0 + rb() * inn; bi[i * 2] = rb(); bi[i * 2 + 1] = rb(); }
    const bg2 = new T.BufferGeometry(); bg2.setAttribute("position", new T.Float32BufferAttribute(bp, 3)); bg2.setAttribute("aInfo", new T.Float32BufferAttribute(bi, 2));
    const bmU = { uT: { value: 0 }, uK: { value: 0 }, uPx: { value: 1920 }, uMin: beamU.uMin, uMax: beamU.uMax, uCol: { value: new T.Color(0.78, 0.92, 1.0) } };
    const bmM = new T.ShaderMaterial({ uniforms: bmU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
      vertexShader: `attribute vec2 aInfo; uniform float uT; uniform float uPx; uniform vec3 uMin; uniform vec3 uMax; varying float vA;
        void main(){
          vec3 span = uMax - uMin, p = position;
          float ph = aInfo.x * 6.2831;
          p.y = uMin.y + mod(position.y - uMin.y - uT * (0.05 + 0.06 * aInfo.y), span.y);       // the cool air carries it down
          p.x += sin(uT * 0.37 + ph) * 0.12; p.z += cos(uT * 0.29 + ph * 1.3) * 0.12;
          vec3 q = (p - uMin) / span;
          float edge = smoothstep(0.0, 0.22, q.x) * smoothstep(1.0, 0.78, q.x) * smoothstep(0.0, 0.22, q.z) * smoothstep(1.0, 0.78, q.z) * smoothstep(0.0, 0.08, q.y) * smoothstep(1.0, 0.9, q.y);
          vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          vA = edge * (0.55 + 0.45 * sin(uT * (1.3 + aInfo.y * 2.0) + ph * 3.0));
          gl_PointSize = clamp(uPx * 0.0024 / -mv.z, 1.2, 7.0);
        }`,
      fragmentShader: `uniform vec3 uCol; uniform float uK; varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d) * vA * uK; if (a < 0.01) discard; gl_FragColor = vec4(uCol * a * 1.4, 1.0); }` });
    const beamMotes = new T.Points(bg2, bmM); beamMotes.frustumCulled = false; beamMotes.renderOrder = 6; beamMotes.visible = false; E.scene.add(beamMotes);

    // ---------------------------------------------------------------- the neighbour's wet cloth and its drops (line 8)
    let cloth2 = null; const drops2 = [];
    const dropGlint = new T.MeshStandardMaterial({ color: new T.Color("#d8e6ec"), roughness: 0.03, metalness: 0, emissive: new T.Color("#fff0d2"), emissiveIntensity: 1.6, transparent: true, opacity: 0.92 });
    if (nbCloth) {
      cloth2 = new T.Mesh(cg, clothM); cloth2.scale.set(nbCloth.cw2 / cw, nbCloth.chh2 / chh, 1);
      cloth2.position.set(nbCloth.x, nbCloth.cTop2, nbCloth.nzN + 0.12); cloth2.castShadow = true; cloth2.receiveShadow = true; cloth2.visible = false; E.scene.add(cloth2);
      for (let i = 0; i < 22; i++) { const dg = new T.SphereGeometry(0.012, 10, 8); dg.scale(1, 2.0, 1); const d = new T.Mesh(dg, dropGlint); d.visible = false; E.scene.add(d); drops2.push({ mesh: d, x: (r() - 0.5) * nbCloth.cw2 * 0.85, ph: r(), rate: 0.9 + r() * 0.8, zo: 0.18 + r() * 0.16 }); }
    }

    // ---------------------------------------------------------------- per frame
    world.wind = { ribbons, motes, cloth, cloth2, beam, beamMotes, paths, neighbour: nb, nbCloth };
    world.onFrame((t, o) => {
      const fx = o.fx || {};
      ribbons.visible = !!(fx.ribbons || fx.warm || fx.wrap || fx.clothAir);
      ribU.uT.value = t; ribU.uCam.value.copy(E.camera.position); ribU.uK.value = fx.ribbons || 0; ribU.uKw.value = fx.warm || 0; ribU.uKr.value = fx.wrap || 0; ribU.uKc.value = fx.clothAir || 0;
      const cp = E.camera.position, inB = cp.x > bx0 && cp.x < bx1 && cp.z > bz0 && cp.z < bz1 && cp.y > fl && cp.y < ceil;
      beam.visible = !!fx.beam; beamU.uK.value = fx.beam || 0; beamU.uT.value = t; beamU.uCamP.value.copy(cp); beamM.side = inB ? T.BackSide : T.FrontSide;
      beamMotes.visible = !!fx.beamMotes; bmU.uK.value = fx.beamMotes || 0; bmU.uT.value = t;
      if (cloth2) {
        cloth2.visible = !!fx.cloth2;
        for (const d of drops2) {
          d.mesh.visible = false;
          if (!fx.cloth2) continue;
          const cyc = (t * d.rate + d.ph) % 1, fall = cyc * 0.42;
          const y0 = nbCloth.cTop2 - nbCloth.chh2 - 0.02, y = y0 - 4.9 * fall * fall, sill = nb.yO0 + 0.12;
          d.mesh.position.set(nbCloth.x + d.x, y, nbCloth.nzN + d.zo);
          const sc = 0.8 + 0.5 * Math.abs(Math.sin(t * 7.0 + d.ph * 20.0)); d.mesh.scale.set(sc, sc, sc);
          d.mesh.visible = y > sill && cyc > 0.06;
        }
      }
      if (fx.ribbonLen) ribU.uLen.value = fx.ribbonLen;
      motes.visible = !!fx.motes && E.sun.intensity > 0.05; moteU.uT.value = t; moteU.uSunDir.value.copy(E.sunDir); moteU.uK.value = fx.motes || 0;
      cloth.visible = !!fx.cloth; clothU.uCT.value = t; clothU.uCW.value = fx.cloth || 0;
      for (const d of drops) {
        d.mesh.visible = !!fx.cloth;
        if (!fx.cloth) continue;
        const cyc = (t * d.rate + d.ph) % 1, fall = cyc * 0.9; // seconds of fall within the cycle
        const y0 = cTop - chh - 0.02, y = y0 - 4.9 * fall * fall;
        d.mesh.position.set(cx + d.x, y, zN + 0.12 + 0.3);
        d.mesh.visible = y > set.HERO.ceil + 0.05 && cyc > 0.08;
      }
    });
    // only the cool ribbons or only the warm ones: a uniform switch is not needed, the kinds are separated by colour
  }
  W3D.Wind = { install };
})();
/* English footer: the visible air of the world3d layer: cool ribbons from the sea into the barjeel's windward opening and
 * down its shaft into the majlis, warm ribbons leaving the leeward openings, dust motes in the door's sunbeam, and a wet
 * cloth that flutters and drips in the windward opening; all driven by the frame time. */
