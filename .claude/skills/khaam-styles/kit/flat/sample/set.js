/* «ستايلات خام» — look 1 «كرتون مسطح»: the set of the sample story «ليش البرجيل يبرّد البيت بدون كهرباء؟».
 * A Gulf house by the sea, cut through like a diagram: a roof terrace on the left with the sea behind its parapet, the
 * room under the barjeel, a hot room beside it, three rooms below, the earth under them; the barjeel cut through its two
 * visible shafts (the X of its partitions reads as one wall from the side), the sun or the moon, gulls, a dhow, and the
 * air drawn as moving flow arrows (cool blue, hot red) and white wind lines. Screen-space pieces: the thermometer and
 * the card that shows the barjeel from above (its four shafts and the X).
 * World units are the pixels of the home framing (the whole house in the 1080x1920 frame, camera {x:540, y:883, z:1}).
 * Everything is a pure function of what it is given (st.t drives the idle motion), so any frame draws at any time.
 *   Set1.draw(ctx, cam, view, st, people)   the world under the camera; people(ctx) draws the cast between the walls
 *   Set1.thermo(ctx, st)                    the thermometer (screen space)
 *   Set1.plan(ctx, st)                      the card seen from above (screen space)
 *   Set1.turn(ctx, st)                      the card of the tower from outside, turning (screen space, line 4)
 *   Set1.H, Set1.FLOW, Set1.at              the house's measures, the flow paths, a point on a path
 */
(function () {
  "use strict";
  const K = window.K;
  const { C, INK, shade, mix, clamp, lerp, smooth, easeOut, backOut, rrect, fillInk, circle, ellipse, lw, hash, noise1 } = K;
  const TAU = Math.PI * 2;

  // ---------- the house (world units) ----------
  const H = {
    tx0: 568, tx1: 832, tw: 34, tcx: 700, cap: [58, 94], crown: 30, open: [122, 346], roof: 555, partW: 12,
    rx0: 450, rx1: 950, wall: 35, ceil: 590, floor1: 1040, slab1: 1110, door: [800, 1040],
    para: 1000, horizon: 620, g0: 1110, g1: 1720, X0: -360, X1: 1460,
    salem: { x: 712, y: 1040 }, grandpa: { x: 528, y: 1040 },
    // the sun and the moon hang far away (a layer of depth 0.2): sky = where they sit in the home framing
    sky: [150, 192], skyD: 0.2, gullD: 0.5,
  };
  // a point of the home framing on a far layer of depth d (so the layer barely moves with the camera)
  const far = (sx, sy, d) => [sx - 540 * (1 - d), sy - 883.2 * (1 - d)];
  const COL = {
    stone: "#E9D6AD", hatch: "#CBAF7E", plaster: "#F6EEDB", shaft: "#A38A66", shaftTop: "#CDB893", para: "#EEDDB9",
    hot: "#F5A35A", red: "#E5674B", cool: "#8EC6EE", coolDeep: "#4C8CD2", nightRoom: "#9DB9E6", nightCool: "#A9D0F4",
    wood: "#B07A4A", woodDark: "#7F5330", slab: "#DDC395", log: "#A5733F",
    sea: "#4FA6DC", seaDeep: "#3E8DC6", foam: "#EAF7FD", sand: "#E9C58E", sandDark: "#D4A565",
    earth: "#E2BF88", earthHatch: "#CCA167", rug: "#C8473C", rugEdge: "#F2C35A", cush: "#3E7FC1", cush2: "#D9493A",
    jar: "#C97A4A", jarDark: "#A65F36", brass: "#DDAA3F",
    sun: "#FFD166", ray: "#FFC447", moon: "#FFF2C4",
    blue: "#62AEEC", blueDeep: "#2F6CC0", redA: "#E2503D", wind: "#FFFFFF", windEdge: "#6E9DC4",
  };

  // ---------- small helpers ----------
  const ramp = (t, a, b) => smooth((t - a) / (b - a));
  function poly(ctx, pts, close) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close !== false) ctx.closePath(); }
  const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function bbox(pts) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } return [a, b, c, d]; }
  // a cut surface: filled, hatched, outlined (the section plane of the diagram)
  function cut(ctx, pts, fill, hatchCol, gap) {
    poly(ctx, pts); ctx.fillStyle = C(fill || COL.stone); ctx.fill();
    const b = bbox(pts); poly(ctx, pts); K.hatch(ctx, b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2, gap || 17, hatchCol || COL.hatch, 2.2);
    poly(ctx, pts); ctx.lineWidth = lw(5); ctx.strokeStyle = C(INK); ctx.lineJoin = "round"; ctx.stroke();
  }
  function face(ctx, pts, fill, w) { poly(ctx, pts); fillInk(ctx, fill, w == null ? 5 : w); }
  function roomCol(kind, st) {
    let c = COL.plaster; const h = st.heat || 0;
    c = mix(c, kind === "red" ? COL.red : COL.hot, 0.8 * h);
    if (kind === "barjeel") { c = mix(c, COL.cool, st.cool || 0); c = mix(c, COL.coolDeep, 0.42 * (st.cool2 || 0)); }
    if (st.night) c = mix(c, kind === "barjeel" ? COL.nightCool : COL.nightRoom, 0.9 * st.night);
    return c;
  }

  // ---------- paths for the air (Catmull-Rom through points, sampled by length) ----------
  function spline(pts, step) {
    step = step || 6; const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for (let j = 0; j < n; j++) {
        const u = j / n, u2 = u * u, u3 = u2 * u;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push(pts[pts.length - 1].slice());
    const L = [0]; for (let i = 1; i < out.length; i++) L.push(L[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
    return { p: out, L, len: L[L.length - 1], ctl: pts };
  }
  function at(path, s) {
    s = clamp(s, 0, path.len); let lo = 0, hi = path.L.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (path.L[m] <= s) lo = m; else hi = m; }
    const a = path.p[lo], b = path.p[hi], d = path.L[hi] - path.L[lo] || 1, u = (s - path.L[lo]) / d;
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])];
  }
  function sub(path, s0, s1) { const pts = [at(path, s0)]; for (let i = 0; i < path.L.length; i++) if (path.L[i] > s0 && path.L[i] < s1) pts.push(path.p[i]); pts.push(at(path, s1)); return pts; }
  // the arc length where a path first reaches a height (going down) or passes a point
  function sAtY(path, y) { for (let i = 1; i < path.p.length; i++) if ((path.p[i - 1][1] - y) * (path.p[i][1] - y) <= 0) return path.L[i]; return path.len; }
  function stroke(ctx, pts, w, col, cap) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = cap || "round"; ctx.lineJoin = "round"; ctx.stroke(); }

  // the flows of this house
  const FLOW = {
    // the wind: up off the sea on the left, into the windward opening, bending down into the shaft
    wind: [0, 1, 2, 3].map((k) => spline([[-430, 596 + k * 22], [-150, 586 + k * 20], [110, 520 + k * 14], [330, 372 + k * 22], [500, 212 + k * 44], [560, 168 + k * 52], [604, 170 + k * 52], [636, 206 + k * 42], [648, 266 + k * 30]])),
    // wind that misses the opening: over the crown, then down behind the tower past its back opening and away
    over: [
      spline([[300, 84], [470, 76], [548, 40], [620, 4], [720, -8], [820, 14], [872, 84], [890, 170], [912, 232], [984, 262], [1100, 262], [1260, 252]]),
      spline([[330, 30], [500, 22], [600, -26], [720, -44], [850, -24], [940, 48], [986, 140], [1050, 200], [1180, 214], [1340, 206]]),
      spline([[300, 420], [460, 404], [548, 392], [566, 430], [560, 486], [590, 530]]),
    ],
    // the cool air: down the windward shaft to the boy's head; then the circle: across the floor, up by the far wall,
    // back under the ceiling, up the leeward shaft and out of its opening, where the wind behind the tower takes it
    down: spline([[592, 226], [630, 246], [651, 310], [651, 430], [653, 590], [674, 720], [706, 822]]),
    sleep: spline([[652, 600], [658, 760], [668, 880], [676, 946]]),
    loop: spline([[706, 822], [756, 846], [802, 902], [848, 970], [890, 956], [906, 870], [900, 760], [866, 672], [810, 628], [768, 598], [756, 540], [756, 420], [758, 300], [778, 240], [812, 220], [858, 220], [912, 232], [984, 252], [1090, 256], [1220, 248]]),
  };
  FLOW.downCeil = sAtY(FLOW.down, H.ceil) / FLOW.down.len;           // where the cool air leaves the shaft
  FLOW.loopFloor = 0.0; FLOW.loopWarm = 0; FLOW.loopUp = 0; FLOW.loopOut = 0;
  (function marks() {                                                  // landmarks along the circle (fractions)
    const P = FLOW.loop; let sFloor = 0, sWall = 0, sCeil = 0, sOut = 0;
    for (let i = 1; i < P.p.length; i++) { const [x, y] = P.p[i];
      if (!sFloor && x > 820 && y > 960) sFloor = P.L[i];
      if (!sWall && x > 890 && y < 800) sWall = P.L[i];
      if (!sCeil && sWall && y < H.ceil) sCeil = P.L[i];
      if (!sOut && sCeil && x > H.tx1) sOut = P.L[i]; }
    FLOW.loopFloor = sFloor / P.len; FLOW.loopWarm = sWall / P.len; FLOW.loopUp = sCeil / P.len; FLOW.loopOut = sOut / P.len;
  })();

  // moving fat arrows along a path. o: {t, from, to (0..1 of the path), speed, gap, len, w, col(u) or col, alpha, lead}
  // An arrow is born at `from`, grows in its first 60 px and shrinks in its last 60 px before `to`.
  function arrows(ctx, path, o) {
    const al = o.alpha == null ? 1 : o.alpha; if (al <= 0.01) return;
    const len = o.len || 46, gap = o.gap || 112, w = o.w || 17, speed = o.speed || 150, ow = lw(4.5);
    const s0 = (o.from || 0) * path.len, s1 = (o.to == null ? 1 : o.to) * path.len; if (s1 - s0 < 20) return;
    const off = (((o.t || 0) * speed) % gap + gap) % gap;
    ctx.save(); ctx.globalAlpha *= al;
    for (let s = s0 - gap + off; s < s1 + gap; s += gap) {
      const tip = s + len, mid = s + len / 2;
      if (tip < s0 + 6 || s > s1 - 6) continue;
      const k = clamp(Math.min((tip - s0) / 70, (s1 - s) / 70), 0, 1); if (k < 0.3) continue;
      const a0 = Math.max(s, s0), a1 = Math.min(tip, s1);
      const col = typeof o.col === "function" ? o.col(mid / path.len) : (o.col || COL.blue);
      const ww = w * (0.35 + 0.65 * k), hl = ww * 1.35, hw = ww * 1.2;
      const [tx, ty, ang] = at(path, a1), bx = tx - Math.cos(ang) * hl, by = ty - Math.sin(ang) * hl;
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      const body = a1 - hl * 0.6 > a0 ? sub(path, a0, a1 - hl * 0.6) : null;
      const head = [[tx, ty], [bx + nx * hw, by + ny * hw], [bx - nx * hw, by - ny * hw]];
      ctx.globalAlpha = al * clamp(k * 1.4, 0, 1);
      if (body) stroke(ctx, body, ww + 2 * ow, C(INK), "round");
      poly(ctx, head); ctx.fillStyle = C(col); ctx.fill(); ctx.lineWidth = ow * 1.7; ctx.strokeStyle = C(INK); ctx.lineJoin = "round"; ctx.stroke();
      if (body) stroke(ctx, body, ww, C(col), "round");
      poly(ctx, head); ctx.fillStyle = C(col); ctx.fill();
      // a light stripe on the body (the flat shine of our parts)
      if (body && ww > 9) stroke(ctx, body, ww * 0.28, C(shade(col, 1.35)), "round");
    }
    ctx.restore();
  }
  // white wind lines: dashes running along a path, an edge so they read on sky and on sea
  function windLines(ctx, path, o) {
    const al = o.alpha == null ? 1 : o.alpha; if (al <= 0.01) return;
    const dash = o.dash || 150, gap = o.gap || 210, speed = o.speed || 270;
    const s0 = (o.from || 0) * path.len, s1 = (o.to == null ? 1 : o.to) * path.len;
    const off = (((o.t || 0) * speed + (o.phase || 0)) % gap + gap) % gap;
    ctx.save();
    // the streamline itself, faint, so the eye reads one line; the bright dashes run along it
    if (s1 - s0 > 30) { ctx.globalAlpha = al * 0.34; stroke(ctx, sub(path, s0, s1), lw(4.5), C(o.col || COL.wind), "round"); }
    for (let s = s0 - gap + off; s < s1; s += gap) {
      const a0 = Math.max(s, s0), a1 = Math.min(s + dash, s1); if (a1 - a0 < 8) continue;
      const k = clamp(Math.min((a1 - s0) / 90, (s1 - a0) / 90), 0, 1);
      ctx.globalAlpha = al * k;
      const pts = sub(path, a0, a1);
      stroke(ctx, pts, lw(o.w || 9) + lw(5.5), C(o.edge || COL.windEdge), "round");
      stroke(ctx, pts, lw(o.w || 9), C(o.col || COL.wind), "round");
    }
    ctx.restore();
  }

  // ---------- the sky, the sun, the moon, stars, gulls, the sea ----------
  function sky(ctx, b, st) {
    const n = st.night || 0, g = ctx.createLinearGradient(0, b.y0 - 200, 0, H.horizon);
    g.addColorStop(0, mix("#7FC2EA", "#0E1634", n)); g.addColorStop(0.55, mix("#BFE4F6", "#1E2B57", n)); g.addColorStop(1, mix("#F7E3B8", "#33467A", n));
    ctx.fillStyle = g; ctx.fillRect(b.x0 - 20, b.y0 - 20, b.x1 - b.x0 + 40, H.horizon + 60 - b.y0);
  }
  function sun(ctx, st) {
    const a = st.sun == null ? 1 : st.sun; if (a <= 0.01) return;
    const [x, y] = far(H.sky[0], H.sky[1], H.skyD), r = 112 * (st.sunScale || 1);
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 2.6); g.addColorStop(0, "rgba(255,206,110,0.50)"); g.addColorStop(1, "rgba(255,206,110,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, TAU); ctx.fill();
    const rot = (st.t || 0) * 0.16;
    for (let i = 0; i < 12; i++) {
      const a0 = rot + i * TAU / 12, r0 = r + 14, r1 = r + 52 + (i % 2) * 20 + 4 * Math.sin((st.t || 0) * 3 + i), w = 0.12;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a0 - w) * r0, y + Math.sin(a0 - w) * r0); ctx.lineTo(x + Math.cos(a0) * r1, y + Math.sin(a0) * r1); ctx.lineTo(x + Math.cos(a0 + w) * r0, y + Math.sin(a0 + w) * r0); ctx.closePath();
      fillInk(ctx, COL.ray, 4);
    }
    circle(ctx, x, y, r, COL.sun, 5);
    ctx.beginPath(); ctx.arc(x, y, r * 0.78, Math.PI * 1.05, Math.PI * 1.55); ctx.lineWidth = lw(7); ctx.strokeStyle = C("#FFE7A6"); ctx.lineCap = "round"; ctx.stroke();
    ctx.restore();
  }
  function night(ctx, b, st) {
    const n = st.night || 0; if (n <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= n;
    const R0 = K.rng(11);
    for (let i = 0; i < 50; i++) {
      const [x, y] = far(lerp(-60, 1140, R0()), lerp(-60, 640, R0()), H.skyD), s = 2 + R0() * 3.5, tw = 0.55 + 0.45 * Math.sin((st.t || 0) * (1.2 + R0()) + i);
      ctx.globalAlpha = n * tw; ctx.fillStyle = "#FFF6D8"; ctx.beginPath();
      ctx.moveTo(x, y - s * 2); ctx.quadraticCurveTo(x, y, x + s * 2, y); ctx.quadraticCurveTo(x, y, x, y + s * 2); ctx.quadraticCurveTo(x, y, x - s * 2, y); ctx.quadraticCurveTo(x, y, x, y - s * 2); ctx.fill();
    }
    if (st.shoot > 0 && st.shoot < 1) {   // a shooting star across the sky: a bright head and a fading tail
      const u = st.shoot, [ax, ay] = far(530, 34, H.skyD), [bx, by] = far(262, 142, H.skyD), hx = lerp(ax, bx, u), hy = lerp(ay, by, u);   // left of the tower, over the moon
      const tx = lerp(ax, bx, Math.max(0, u - 0.28)), ty = lerp(ay, by, Math.max(0, u - 0.28)), fade = Math.sin(Math.PI * u);
      ctx.globalAlpha = n * fade; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.lineWidth = 16; ctx.strokeStyle = "rgba(255,236,170,0.22)"; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,246,216,0.95)"; ctx.stroke();
      circle(ctx, hx, hy, 8, "#FFFBEA", 0);
    }
    ctx.globalAlpha = n;
    const [mx, my] = far(H.sky[0], H.sky[1], H.skyD), mr = 70;
    const g = ctx.createRadialGradient(mx, my, mr, mx, my, mr * 3); g.addColorStop(0, "rgba(255,242,196,0.35)"); g.addColorStop(1, "rgba(255,242,196,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, mr * 3, 0, TAU); ctx.fill();
    circle(ctx, mx, my, mr, COL.moon, 5);
    for (const [dx, dy, r] of [[-18, -12, 12], [16, 14, 9], [-6, 26, 6], [22, -20, 5]]) circle(ctx, mx + dx, my + dy, r, "#EDDFA8", 0);
    ctx.restore();
  }
  function gulls(ctx, st) {
    const a = st.gulls == null ? 1 : st.gulls; if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a;
    for (const [sx, sy, s, ph] of [[340, 120, 1, 0], [470, 70, 0.8, 1.7], [420, 236, 0.7, 3.1]]) {
      const [x0, y0] = far(sx, sy, H.gullD);
      const t = st.t || 0, x = x0 + 14 * Math.sin(t * 0.5 + ph), y = y0 + 8 * Math.sin(t * 0.8 + ph), f = Math.sin(t * 6 + ph) * 10 * s;
      ctx.beginPath(); ctx.moveTo(x - 30 * s, y - f); ctx.quadraticCurveTo(x - 14 * s, y - 14 * s - f * 0.5, x, y); ctx.quadraticCurveTo(x + 14 * s, y - 14 * s - f * 0.5, x + 30 * s, y - f);
      ctx.lineWidth = lw(5); ctx.strokeStyle = C(INK); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
    }
    ctx.restore();
  }
  function sea(ctx, b, st) {
    const x0 = b.x0 - 20, x1 = H.rx0, y0 = H.horizon, y1 = H.para + 10, t = st.t || 0;
    const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, C(COL.seaDeep)); g.addColorStop(1, C(COL.sea));
    ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    // waves: short light arcs drifting toward the shore
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    const rows = Math.floor((y1 - y0 - 24) / 42);
    for (let row = 0; row < rows; row++) {
      const y = y0 + 26 + row * 42, sp = 18 + row * 5;
      for (let i = -1; i < 14; i++) {
        const x = x0 + ((i * 120 + row * 47 + t * sp) % 1800) - 60;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20, y - 9, x + 40, y); ctx.lineWidth = lw(4); ctx.strokeStyle = C(COL.foam); ctx.globalAlpha = Math.min(0.95, 0.5 + row * 0.06); ctx.lineCap = "round"; ctx.stroke();
      }
    }
    ctx.restore();
    line(ctx, [[x0, y0], [x1, y0]], 4.5, INK);
    // a dhow out at sea, rocking
    const dx = 290 + 10 * Math.sin(t * 0.25), dy = y0 + 96, rk = 0.05 * Math.sin(t * 1.3);
    ctx.save(); ctx.translate(dx, dy); ctx.rotate(rk);
    poly(ctx, [[-70, -6], [66, -6], [48, 16], [-50, 16]]); fillInk(ctx, COL.woodDark, 4);
    line(ctx, [[-4, -6], [-4, -104]], 4.5, INK);
    poly(ctx, [[-2, -100], [62, -18], [-56, -14]]); fillInk(ctx, "#F6EEDB", 4);
    ctx.restore();
  }
  function haze(ctx, st) {
    const a = (st.heat || 0) * (1 - (st.night || 0)) * (st.haze == null ? 1 : st.haze); if (a < 0.05) return;
    const t = st.t || 0;
    ctx.save(); ctx.globalAlpha = 0.42 * a; ctx.strokeStyle = "#FFF7E6"; ctx.lineWidth = lw(5); ctx.lineCap = "round";
    const cols = [[-200, 1000], [-60, 1000], [90, 1000], [230, 1000], [370, 1000], [500, 555], [880, 555], [1000, 555], [1150, 555]];
    cols.forEach(([x, y], i) => {
      const u = ((t * 0.55 + i * 0.37) % 1), yy = y - 30 - u * 130;
      ctx.globalAlpha = 0.42 * a * Math.sin(u * Math.PI);
      ctx.beginPath(); for (let k = 0; k <= 10; k++) { const py = yy - k * 9, px = x + Math.sin(k * 0.9 + t * 4 + i) * 7; if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke();
    });
    ctx.restore();
  }

  // ---------- the house: back faces, props ----------
  function merlons(ctx, x0, x1, y, h, fill, cutStyle) {
    // stepped crenellations along a wall top (شرفات): each a small stepped triangle
    const n = Math.max(1, Math.round((x1 - x0) / 46)), w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const a = x0 + i * w + w * 0.14, c = x0 + (i + 1) * w - w * 0.14, m = (a + c) / 2, s = (c - a) / 6;
      const pts = [[a, y], [a, y - h * 0.34], [a + s, y - h * 0.34], [a + s, y - h * 0.67], [a + 2 * s, y - h * 0.67], [m, y - h], [c - 2 * s, y - h * 0.67], [c - s, y - h * 0.67], [c - s, y - h * 0.34], [c, y - h * 0.34], [c, y]];
      if (cutStyle) cut(ctx, pts, fill, COL.hatch, 12); else face(ctx, pts, fill, 4);
    }
  }
  function terrace(ctx, b, st) {
    // the parapet at the back of the roof terrace, seen in elevation (not cut)
    const x0 = b.x0 - 20, x1 = H.rx0;
    face(ctx, R(x0, H.para, x1 - x0, H.floor1 - H.para + 4), C(COL.para) && COL.para, 5);
    merlons(ctx, x0 + 10, x1 - 6, H.para, 26, COL.para, false);
    // drain spouts (wooden) and a rolled mat leaning on the parapet
    for (const x of [40, 300]) { if (x < x0) continue; poly(ctx, R(x, H.para + 10, 16, 12)); fillInk(ctx, COL.wood, 3.5); }
  }
  function mat(ctx, x0, x1, y, col, rolled) {
    if (rolled) { ellipse(ctx, x0, y - 26, 22, 26, 0, col, 4); line(ctx, [[x0 - 10, y - 40], [x0 + 12, y - 12]], 3, shade(col, 0.7)); return; }
    poly(ctx, R(x0, y - 12, x1 - x0, 12)); fillInk(ctx, col, 4);
    ctx.save(); ctx.strokeStyle = C(shade(col, 0.78)); ctx.lineWidth = lw(2.4); for (let x = x0 + 14; x < x1 - 6; x += 18) { ctx.beginPath(); ctx.moveTo(x, y - 11); ctx.lineTo(x, y - 1); ctx.stroke(); } ctx.restore();
  }
  function line(ctx, pts, w, col) { K.line(ctx, pts, w, col); }
  function jar(ctx, x, y, s) {
    // a clay water jar (جحلة) on a little wooden stand
    s = s || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const dx of [-34, 30]) { poly(ctx, [[dx, 0], [dx + 8, 0], [dx + 4 + (dx < 0 ? 10 : -10), -56], [dx + (dx < 0 ? 10 : -10), -56]]); fillInk(ctx, COL.woodDark, 4); }
    poly(ctx, R(-44, -64, 88, 12)); fillInk(ctx, COL.wood, 4);
    ctx.beginPath(); ctx.moveTo(-22, -60); ctx.bezierCurveTo(-70, -80, -66, -170, -26, -186); ctx.lineTo(-18, -206); ctx.lineTo(18, -206); ctx.lineTo(26, -186); ctx.bezierCurveTo(66, -170, 70, -80, 22, -60); ctx.closePath(); fillInk(ctx, COL.jar, 5);
    ctx.beginPath(); ctx.moveTo(-46, -132); ctx.quadraticCurveTo(0, -120, 46, -132); ctx.lineWidth = lw(3); ctx.strokeStyle = C(COL.jarDark); ctx.stroke();
    poly(ctx, R(-22, -214, 44, 10)); fillInk(ctx, COL.jarDark, 4);
    ctx.restore();
  }
  function chest(ctx, x, y) {
    // a wooden chest (مندوس) with brass studs
    poly(ctx, R(x - 92, y - 96, 184, 96)); fillInk(ctx, COL.wood, 5);
    poly(ctx, R(x - 98, y - 112, 196, 22)); fillInk(ctx, COL.woodDark, 5);
    ctx.save(); ctx.fillStyle = C(COL.brass);
    for (let i = 0; i < 7; i++) for (const yy of [y - 76, y - 30]) { ctx.beginPath(); ctx.arc(x - 72 + i * 24, yy, 4.5, 0, TAU); ctx.fill(); }
    ctx.restore();
    poly(ctx, R(x - 14, y - 70, 28, 30)); fillInk(ctx, COL.brass, 3.5);
  }
  function lattice(ctx, x, y, w, h) {
    // a window with a wooden lattice (closed against the sun)
    poly(ctx, R(x - 10, y - 10, w + 20, h + 20)); fillInk(ctx, COL.woodDark, 5);
    poly(ctx, R(x, y, w, h)); fillInk(ctx, "#5B3A22", 0);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = C(COL.wood); ctx.lineWidth = lw(6);
    for (let k = -h; k < w + h; k += 28) { ctx.beginPath(); ctx.moveTo(x + k, y); ctx.lineTo(x + k + h, y + h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + k + h, y); ctx.lineTo(x + k, y + h); ctx.stroke(); }
    ctx.restore(); poly(ctx, R(x, y, w, h)); fillInk(ctx, null, 4);
  }
  function door(ctx, x, y, w, h) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h + w / 2); ctx.arc(x + w / 2, y - h + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y); ctx.closePath(); fillInk(ctx, COL.wood, 5);
    line(ctx, [[x + w / 2, y - 4], [x + w / 2, y - h + 10]], 3.5, COL.woodDark);
    ctx.save(); ctx.fillStyle = C(COL.brass); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { ctx.beginPath(); ctx.arc(x + w * (0.25 + c * 0.5), y - 30 - r * 46, 4, 0, TAU); ctx.fill(); } ctx.restore();
  }
  function shelf(ctx, x0, x1, y, items) {
    // a wooden shelf on two pegs, with a coffee pot (dallah), cups and clay pots on it
    poly(ctx, R(x0 - 6, y, x1 - x0 + 12, 12)); fillInk(ctx, COL.wood, 4);
    for (const x of [x0 + 10, x1 - 16]) { poly(ctx, [[x, y + 12], [x + 6, y + 12], [x + 6, y + 30], [x, y + 22]]); fillInk(ctx, COL.woodDark, 3); }
    const n = items.length, w = (x1 - x0) / n;
    items.forEach((it, i) => {
      const cx = x0 + w * (i + 0.5);
      if (it === "dallah") {
        ctx.beginPath(); ctx.moveTo(cx - 18, y); ctx.quadraticCurveTo(cx - 22, y - 30, cx - 10, y - 38); ctx.lineTo(cx - 6, y - 54); ctx.lineTo(cx + 6, y - 54); ctx.lineTo(cx + 10, y - 38); ctx.quadraticCurveTo(cx + 22, y - 30, cx + 18, y); ctx.closePath(); fillInk(ctx, COL.brass, 4);
        ctx.beginPath(); ctx.moveTo(cx - 14, y - 30); ctx.quadraticCurveTo(cx - 36, y - 40, cx - 36, y - 56); ctx.lineWidth = lw(6); ctx.strokeStyle = C(INK); ctx.lineCap = "round"; ctx.stroke(); ctx.lineWidth = lw(3); ctx.strokeStyle = C(COL.brass); ctx.stroke();
        poly(ctx, [[cx - 6, y - 54], [cx + 6, y - 54], [cx, y - 66]]); fillInk(ctx, COL.brass, 3.5);
      } else if (it === "cup") { poly(ctx, [[cx - 10, y], [cx + 10, y], [cx + 13, y - 18], [cx - 13, y - 18]]); fillInk(ctx, "#F4F1EA", 3.5); }
      else if (it === "pot") { ctx.beginPath(); ctx.ellipse(cx, y - 22, 22, 22, 0, 0, TAU); fillInk(ctx, COL.jar, 4); poly(ctx, R(cx - 10, y - 50, 20, 10)); fillInk(ctx, COL.jarDark, 3.5); }
      else { ctx.beginPath(); ctx.moveTo(cx - 16, y); ctx.quadraticCurveTo(cx - 26, y - 30, cx - 8, y - 44); ctx.lineTo(cx + 8, y - 44); ctx.quadraticCurveTo(cx + 26, y - 30, cx + 16, y); ctx.closePath(); fillInk(ctx, "#D98C55", 4); }
    });
  }
  function niche(ctx, x, y, w, h, fill) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h + w / 2); ctx.arc(x + w / 2, y - h + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y); ctx.closePath(); fillInk(ctx, shade(fill, 0.86), 4);
  }
  function lantern(ctx, x, y, glow) {
    if (glow > 0.01) { const g = ctx.createRadialGradient(x, y - 30, 4, x, y - 30, 120); g.addColorStop(0, `rgba(255,214,120,${0.55 * glow})`); g.addColorStop(1, "rgba(255,214,120,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 30, 120, 0, TAU); ctx.fill(); }
    poly(ctx, [[x - 20, y], [x + 20, y], [x + 16, y - 46], [x - 16, y - 46]]); fillInk(ctx, mix("#F3E3B0", "#FFD877", glow), 4);
    poly(ctx, [[x - 22, y - 46], [x + 22, y - 46], [x, y - 64]]); fillInk(ctx, COL.woodDark, 4);
    circle(ctx, x, y - 70, 6, null, 3);
  }
  function cushion(ctx, x, y, w, h, col) {
    rrect(ctx, x - w / 2, y - h, w, h, Math.min(16, h / 2)); fillInk(ctx, col, 5);
    line(ctx, [[x - w / 2 + 10, y - h * 0.5], [x + w / 2 - 10, y - h * 0.5]], 3, shade(col, 1.3));
  }
  function backFaces(ctx, b, st) {
    // the room under the barjeel
    face(ctx, R(H.rx0, H.ceil, H.rx1 - H.rx0, H.floor1 - H.ceil), roomCol("barjeel", st), 0);
    niche(ctx, 808, 838, 64, 120, roomCol("barjeel", st));
    lantern(ctx, 840, 830, st.lamp || 0);
    // the hot room beside it
    face(ctx, R(H.rx1, H.ceil, H.X1 - H.rx1, H.floor1 - H.ceil), roomCol("red", st), 0);
    lattice(ctx, 1020, 700, 110, 160);
    // the shafts' back faces (the far halves of the X partitions): darker as they go down, tinted by their air
    const shaft = (x0, x1, tint, k) => {
      const y0 = H.cap[1], y1 = H.ceil, g = ctx.createLinearGradient(0, y0, 0, y1);
      let top = mix(COL.shaftTop, tint, 0.5 * k), bot = mix(COL.shaft, tint, 0.62 * k);
      if (st.night) { top = mix(top, "#9FB6DE", st.night * 0.8); bot = mix(bot, "#7F98C6", st.night * 0.8); }
      g.addColorStop(0, C(top)); g.addColorStop(1, C(bot));
      ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      // the far partition leaves the middle: a soft shadow along it, and one under the cap
      ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = C(INK);
      ctx.fillRect(x0 < H.tcx ? x1 - 18 : x0, y0, 18, y1 - y0); ctx.globalAlpha = 0.26; ctx.fillRect(x0, y0, x1 - x0, 24); ctx.restore();
    };
    shaft(H.tx0 + H.tw, H.tcx - H.partW / 2, "#5E97D6", st.shaftCool || 0);
    shaft(H.tcx + H.partW / 2, H.tx1 - H.tw, "#E07B4E", st.shaftWarm || 0);
    // the ground floor
    const g0 = H.g0, g1 = H.g1;
    face(ctx, R(b.x0 - 20, g0, H.rx0 - (b.x0 - 20), g1 - g0), roomCol("hot", st), 0);
    face(ctx, R(H.rx0, g0, H.rx1 - H.rx0, g1 - g0), roomCol("red", st), 0);
    face(ctx, R(H.rx1, g0, H.X1 - H.rx1, g1 - g0), roomCol("hot", st), 0);
    lattice(ctx, 610, 1430, 150, 130);
    lattice(ctx, 150, 1430, 130, 130);
    door(ctx, 1040, g1, 120, 270);
    shelf(ctx, 520, 590, 1370, ["dallah", "cup", "cup"]);
    shelf(ctx, 790, 880, 1370, ["pot", "pot2"]);
    shelf(ctx, 20, 120, 1370, ["pot2", "cup"]);
    shelf(ctx, 300, 410, 1370, ["dallah", "pot"]);
    // floors: a rug in the upper room, mats below
    poly(ctx, R(H.rx0 + 50, H.floor1 - 12, 380, 12)); fillInk(ctx, COL.rug, 4);
    ctx.save(); ctx.fillStyle = C(COL.rugEdge); for (let x = H.rx0 + 60; x < H.rx0 + 420; x += 22) { ctx.beginPath(); ctx.moveTo(x, H.floor1 - 6); ctx.lineTo(x + 6, H.floor1 - 11); ctx.lineTo(x + 12, H.floor1 - 6); ctx.lineTo(x + 6, H.floor1 - 1); ctx.closePath(); ctx.fill(); } ctx.restore();
    mat(ctx, 520, 900, g1, "#D9B36A");
    jar(ctx, 250, g1, 1);
    chest(ctx, 700, g1 - 12);
  }
  // the cast's furniture in the upper room (cushions they sit on), drawn before the people
  function seats(ctx, st) {
    if (st.seats == null || st.seats > 0) {
      const a = st.seats == null ? 1 : st.seats; ctx.save(); ctx.globalAlpha *= a;
      cushion(ctx, H.grandpa.x - 6, H.floor1, 118, 66, COL.cush2);       // the grandfather's
      cushion(ctx, H.salem.x + 4, H.floor1, 92, 46, COL.cush);          // the boy's
      ctx.restore();
    }
    // the bolster against the far wall behind the grandfather
    rrect(ctx, H.rx0 + 40, H.floor1 - 150, 44, 138, 20); fillInk(ctx, "#2F6399", 5);
  }
  // a sleeper's pillow (under the head) and a flat blanket (over the body, from the neck to past the feet)
  function pillow(ctx, hx, y, s) { rrect(ctx, hx - 74 * s, y - 40 * s, 128 * s, 40 * s, 16 * s); fillInk(ctx, "#F4F1EA", 4); }
  function blanket(ctx, x0, x1, y, s, col) {
    const h = 122 * s;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0, y - h * 0.86); ctx.quadraticCurveTo(x0 + 6 * s, y - h, x0 + 50 * s, y - h);
    ctx.quadraticCurveTo(lerp(x0, x1, 0.55), y - h * 1.12, x1 - 50 * s, y - h * 0.74); ctx.quadraticCurveTo(x1, y - h * 0.62, x1, y - h * 0.22); ctx.lineTo(x1 + 6, y); ctx.closePath();
    fillInk(ctx, col, 5);
    ctx.save(); ctx.clip(); ctx.strokeStyle = C(shade(col, 0.84)); ctx.lineWidth = lw(5);
    for (let x = x0 + 70 * s; x < x1 - 10; x += 56 * s) { ctx.beginPath(); ctx.moveTo(x, y - h * 1.2); ctx.lineTo(x, y); ctx.stroke(); }
    ctx.restore();
    rrect(ctx, x0 - 6 * s, y - h * 1.02, 54 * s, h * 1.02, 12 * s); fillInk(ctx, shade(col, 1.28), 4.5);
  }

  // ---------- the house: the cut (section plane), drawn over everything inside ----------
  function logs(ctx, x0, x1, y, r, step) { for (let x = x0 + step / 2; x < x1; x += step) { circle(ctx, x, y, r, COL.log, 3.2); circle(ctx, x, y, r * 0.48, null, 2); } }
  function section(ctx, b, st) {
    const X0 = b.x0 - 20, X1 = Math.max(b.x1 + 20, H.rx1 + 60);
    // the earth and the foundations
    cut(ctx, R(X0, H.g1, X1 - X0, 900), COL.earth, COL.earthHatch, 22);
    const P = K.rng(5); ctx.save(); for (let i = 0; i < 40; i++) { const x = lerp(X0, X1, P()), y = H.g1 + 40 + P() * 220; ellipse(ctx, x, y, 8 + P() * 12, 6 + P() * 7, P(), "#CDA56E", 3); } ctx.restore();
    // the slab under the upper floor (the terrace is its roof), with the beams' ends (دناجل)
    cut(ctx, R(X0, H.floor1, X1 - X0, H.slab1 - H.floor1), COL.slab, COL.hatch, 18);
    logs(ctx, X0, X1, H.floor1 + 44, 12, 52);
    // the roof slab of the upper rooms, open under the shaft
    cut(ctx, R(H.rx0, H.roof, H.tx0 + H.tw - H.rx0, H.ceil - H.roof), COL.slab, COL.hatch, 18);
    cut(ctx, R(H.tx1 - H.tw, H.roof, X1 - (H.tx1 - H.tw), H.ceil - H.roof), COL.slab, COL.hatch, 18);
    logs(ctx, H.rx0, H.tx0 + H.tw, H.roof + 18, 8, 40); logs(ctx, H.tx1 - H.tw, X1, H.roof + 18, 8, 40);
    // walls: the room's left wall with its door, its right wall, the parapets above the roof
    const W = H.wall;
    cut(ctx, R(H.rx0, H.roof - 40, W, H.door[0] - (H.roof - 40)), COL.stone);
    poly(ctx, R(H.rx0, H.door[0] - 14, W, 14)); fillInk(ctx, COL.wood, 4);                          // the lintel
    cut(ctx, R(H.rx1 - W, H.roof - 40, W, H.floor1 - (H.roof - 40)), COL.stone);
    merlons(ctx, H.rx0 - 4, H.rx0 + W + 4, H.roof - 40, 24, COL.stone, true);
    merlons(ctx, H.rx1 - W - 4, H.rx1 + 4, H.roof - 40, 24, COL.stone, true);
    // the hot room's far parapet (elevation) on its roof
    face(ctx, R(H.rx1, H.roof - 36, X1 - H.rx1, 36), COL.para, 5); merlons(ctx, H.rx1 + 8, X1 - 8, H.roof - 36, 22, COL.para, false);
    // the ground floor's walls (a door between the left rooms)
    cut(ctx, R(H.rx0, H.slab1, W, 1470 - H.slab1), COL.stone);
    poly(ctx, R(H.rx0, 1456, W, 14)); fillInk(ctx, COL.wood, 4);
    cut(ctx, R(H.rx1 - W, H.slab1, W, H.g1 - H.slab1), COL.stone);
    cut(ctx, R(H.rx0 - 10, H.g1, W + 20, 120), COL.stone, COL.hatch, 12);
    cut(ctx, R(H.rx1 - W - 10, H.g1, W + 20, 120), COL.stone, COL.hatch, 12);
    tower(ctx, st);
  }
  function tower(ctx, st) {
    const { tx0, tx1, tw, tcx, cap, crown, open, roof, partW } = H;
    // the partition (the X's two walls meet here: cut)
    cut(ctx, R(tcx - partW / 2, cap[1], partW, roof - cap[1]), COL.stone, COL.hatch, 10);
    // the outer walls: cut, open from the lintel to the sill
    cut(ctx, R(tx0, cap[1], tw, open[0] - cap[1]), COL.stone, COL.hatch, 12);
    cut(ctx, R(tx0, open[1], tw, roof - open[1]), COL.stone, COL.hatch, 12);
    cut(ctx, R(tx1 - tw, cap[1], tw, open[0] - cap[1]), COL.stone, COL.hatch, 12);
    cut(ctx, R(tx1 - tw, open[1], tw, roof - open[1]), COL.stone, COL.hatch, 12);
    // a wooden lintel over each opening, wooden bars across it (cut through), the poles that stick out of the tower
    poly(ctx, R(tx0 - 4, open[0], tw + 8, 12)); fillInk(ctx, COL.wood, 4);
    poly(ctx, R(tx1 - tw - 4, open[0], tw + 8, 12)); fillInk(ctx, COL.wood, 4);
    for (let k = 1; k <= 4; k++) {
      const y = open[0] + 12 + k * (open[1] - open[0] - 12) / 5;
      for (const x of [tx0, tx1 - tw]) { rrect(ctx, x - 3, y - 5, tw + 6, 10, 4); fillInk(ctx, COL.wood, 3.5); }
    }
    for (const y of [cap[0] + 18, 440]) { poly(ctx, R(tx0 - 26, y - 5, 26, 10)); fillInk(ctx, COL.wood, 3.5); poly(ctx, R(tx1, y - 5, 26, 10)); fillInk(ctx, COL.wood, 3.5); }
    // the cap and its crown
    cut(ctx, R(tx0 - 14, cap[0], tx1 - tx0 + 28, cap[1] - cap[0]), COL.stone, COL.hatch, 12);
    merlons(ctx, tx0 - 12, tx1 + 12, cap[0], cap[0] - crown, COL.stone, true);
    // the openings glow when named (line 4)
    for (const [i, x] of [[0, tx0], [1, tx1 - tw]]) {
      const g = st.openGlow ? st.openGlow[i] || 0 : 0; if (g < 0.02) continue;
      ctx.save(); ctx.globalAlpha = g; rrect(ctx, x - 10, open[0] + 6, tw + 20, open[1] - open[0] - 8, 10); ctx.lineWidth = lw(7); ctx.strokeStyle = C("#FFD166"); ctx.stroke(); ctx.restore();
    }
  }

  // ---------- the wet cloth in the windward shaft (line 8) ----------
  function cloth(ctx, st) {
    const u = st.cloth || 0; if (u <= 0.01) return;
    const t = st.t || 0, x0 = H.tx0 + H.tw + 6, x1 = H.tcx - H.partW / 2 - 6, y0 = H.open[0] + 18;
    const drop = K.dropY(clamp(u, 0, 1), 220), y = y0 + drop;
    line(ctx, [[x0 - 4, y], [x1 + 4, y]], 9, COL.woodDark);
    const hgt = 190, sw = 7 * Math.sin(t * 5.2), sk = 10 + 4 * Math.sin(t * 3.1);
    ctx.beginPath(); ctx.moveTo(x0, y + 3);
    ctx.lineTo(x1, y + 3);
    ctx.quadraticCurveTo(x1 + sk * 0.6 + sw, y + hgt * 0.5, x1 + sk + sw, y + hgt);
    for (let i = 1; i <= 4; i++) { const xx = lerp(x1 + sk + sw, x0 + sk * 0.5 + sw, i / 4), yy = y + hgt + (i % 2 ? 12 : 0); ctx.lineTo(xx, yy); }
    ctx.quadraticCurveTo(x0 + sw * 0.5, y + hgt * 0.5, x0, y + 3); ctx.closePath();
    fillInk(ctx, "#EEF4F7", 4.5);
    // wet patches
    ctx.save(); ctx.clip(); ctx.fillStyle = C("#BFD5E3");
    for (const [dx, dy, r] of [[18, 60, 22], [52, 120, 26], [30, 168, 18]]) { ctx.beginPath(); ctx.ellipse(x0 + dx + sw * 0.5, y + dy, r, r * 1.3, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    // drops falling from its hem
    if (u >= 1) for (let i = 0; i < 6; i++) {
      const ph = ((((t - (st.dripT0 || 0)) * 1.3 + i * 0.37) % 1) + 1) % 1, xx = lerp(x0 + 8, x1 + 4, (i * 0.618) % 1) + sk * 0.7, yy = y + hgt + 8 + ph * ph * 260;
      ctx.save(); ctx.globalAlpha = 1 - ph * 0.8; ctx.beginPath(); ctx.moveTo(xx, yy - 13); ctx.quadraticCurveTo(xx + 8, yy, xx, yy + 5); ctx.quadraticCurveTo(xx - 8, yy, xx, yy - 13); fillInk(ctx, "#7CC0F2", 3); ctx.restore();
    }
  }

  // ---------- labels and highlights in the world ----------
  function tag(ctx, x, y, text, u) {
    if (u <= 0.01) return;
    const s = backOut(clamp(u, 0, 1), 2);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05); ctx.scale(s, s);
    ctx.font = '800 50px "Baloo Bhaijaan 2"'; ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const w = ctx.measureText(text).width + 56;
    line(ctx, [[0, -64], [0, -40]], 3.5, INK); circle(ctx, 0, -66, 5, COL.brass, 3);
    rrect(ctx, -w / 2, -40, w, 78, 18); fillInk(ctx, "#FBF4E4", 5);
    ctx.fillStyle = C(INK); ctx.fillText(text, 0, 2);
    ctx.restore();
  }
  function glow(ctx, x, y, rx, ry, a, col) {
    if (a <= 0.01) return;
    ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, col || `rgba(255,240,190,${0.55 * a})`); g.addColorStop(1, "rgba(255,240,190,0)");
    ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rx, 0, TAU); ctx.fill(); ctx.restore();
  }

  // ---------- the air ----------
  function air(ctx, st) {
    const t = st.t || 0, deep = st.cool2 || 0, n = st.night || 0;
    const blue = mix(mix(COL.blue, COL.blueDeep, deep * 0.85), "#A9D3F5", n * 0.45);
    const sp = 150 * (st.airSpeed || 1), wsp = 270 * (st.airSpeed || 1);
    // wind from the sea, and over the crown
    if (st.wind > 0.01) {
      FLOW.wind.forEach((p, k) => windLines(ctx, p, { t, alpha: st.wind, to: st.windReach == null ? 1 : st.windReach, phase: k * 53, speed: wsp }));
      windLines(ctx, FLOW.over[2], { t, alpha: st.wind * 0.85, phase: 31, speed: wsp });
    }
    if (st.over > 0.01) FLOW.over.slice(0, 2).forEach((p, k) => windLines(ctx, p, { t, alpha: st.over * (k ? 0.85 : 1), phase: 17 + k * 54, to: st.overReach == null ? 1 : st.overReach, speed: wsp }));
    // the cool air down the windward shaft (st.down = [from, to] as fractions of the path, alpha)
    if (st.down && st.down[2] > 0.01) arrows(ctx, FLOW.down, { t, from: st.down[0], to: st.down[1], alpha: st.down[2], col: blue, speed: sp, w: 19, len: 46, gap: 104 });
    if (st.sleepAir > 0.01) arrows(ctx, FLOW.sleep, { t, from: 0, to: 1, alpha: st.sleepAir, col: blue, speed: sp * 0.7, w: 17, len: 42, gap: 110 });
    if (st.loop && st.loop[2] > 0.01) {
      // blue across the floor, warming by the far wall (orange), red up the leeward shaft and out
      const a = FLOW.loopFloor, b = FLOW.loopWarm, c = FLOW.loopUp, hot = st.loopHot == null ? 1 : st.loopHot;
      const warm = mix(blue, "#F29A3A", hot), red = mix(blue, COL.redA, hot);
      arrows(ctx, FLOW.loop, { t, from: st.loop[0], to: st.loop[1], alpha: st.loop[2], speed: sp, w: 17, len: 44, gap: 108,
        col: (u) => { const m = lerp(a, b, 0.55), w = 0.035;          // a short change of colour, never a muddy middle
          return u < m ? blue : u < m + w ? mix(blue, warm, (u - m) / w) : mix(warm, red, smooth((u - m - w) / Math.max(0.02, c - m - w))); } });
    }
    // where the cool air meets the boy: it parts over his head and slides down both sides of it
    if (st.splash && st.splash.a > 0.01) {
      const { x, y, a } = st.splash;
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const ph = (t * 1.1 + i * 0.5) % 1, side = i % 2 ? 1 : -1, d = ph * 26;
        ctx.globalAlpha = a * Math.sin(Math.PI * ph);
        ctx.beginPath(); ctx.moveTo(x + side * 20, y + d); ctx.quadraticCurveTo(x + side * 50, y + 8 + d, x + side * 54, y + 44 + d);
        ctx.lineWidth = lw(11); ctx.strokeStyle = C(INK); ctx.lineCap = "round"; ctx.stroke();
        ctx.lineWidth = lw(6); ctx.strokeStyle = C(mix(blue, "#FFFFFF", 0.3)); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ---------- the whole world under the camera ----------
  function draw(ctx, cam, view, st, people) {
    let b = K.layer(ctx, cam, 1, view);
    sky(ctx, b, st);
    K.layer(ctx, cam, H.skyD, view); night(ctx, b, st); sun(ctx, st);         // far away: they barely move
    K.layer(ctx, cam, H.gullD, view); gulls(ctx, st);
    b = K.layer(ctx, cam, 1, view);
    sea(ctx, b, st);
    terrace(ctx, b, st);
    haze(ctx, st);
    backFaces(ctx, b, st);
    seats(ctx, st);
    if (st.terraceMat) mat(ctx, 30, 376, H.floor1, "#D9B36A");
    else mat(ctx, 80, 0, H.floor1, "#D9B36A", true);
    jar(ctx, 405, H.floor1, 0.62);
    if (st.glowTerrace) glow(ctx, 250, H.floor1 - 40, 230, 120, st.glowTerrace);
    if (st.glowRoom) glow(ctx, 740, H.floor1 - 60, 250, 150, st.glowRoom, `rgba(200,230,255,${0.6 * st.glowRoom})`);
    if (people) people(ctx, b);
    air(ctx, st);
    cloth(ctx, st);
    section(ctx, b, st);
    if (st.label) tag(ctx, H.tcx, 470, st.labelText || "برجيل", st.label);
    if (st.sweat) sweat(ctx, st.sweat);
    return b;
  }
  function sweat(ctx, s) {
    // drops off the boy's head in the sun: s = {x, y, a, t}
    if (!s || s.a <= 0.01) return;
    for (let i = 0; i < 3; i++) {
      const ph = ((((s.t - (s.t0 || 0)) * 1.4 + i * 0.33) % 1) + 1) % 1, x = s.x + (i - 1) * 34 + (i - 1) * ph * 26, y = s.y - 10 + ph * ph * 60;
      ctx.save(); ctx.globalAlpha = s.a * (1 - ph); ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.quadraticCurveTo(x + 7, y, x, y + 5); ctx.quadraticCurveTo(x - 7, y, x, y - 12); fillInk(ctx, "#8FD0F6", 3); ctx.restore();
    }
  }

  // ---------- screen space: the thermometer ----------
  // st.thermo = {x, y, h, v (0..1 of the tube), a (alpha), tag (0..1), slide (px)}
  function thermo(ctx, th) {
    if (!th || th.a <= 0.01) return;
    const x = th.x + (th.slide || 0), y = th.y, h = th.h, v = clamp(th.v, 0, 1), w = 44;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = th.a; const S0 = K.S.lw; K.S.lw = 1;
    // a backing plate
    rrect(ctx, x - 50, y - 40, 100, h + 150, 46); fillInk(ctx, "#FBF4E4", 5);
    rrect(ctx, x - w / 2, y, w, h + 30, w / 2); fillInk(ctx, "#FFFFFF", 5);
    // ticks
    for (let i = 0; i <= 5; i++) line(ctx, [[x + w / 2 - 12, y + 20 + i * (h - 30) / 5], [x + w / 2 - 2, y + 20 + i * (h - 30) / 5]], 3, "#B9AE9C");
    // the red column and the bulb
    const top = y + 14 + (h - 14) * (1 - v);
    rrect(ctx, x - 9, top, 18, y + h + 40 - top, 9); ctx.fillStyle = C("#E0453A"); ctx.fill();
    circle(ctx, x, y + h + 62, 40, "#E0453A", 5);
    circle(ctx, x - 12, y + h + 50, 10, "#F28A80", 0);
    // the tag with the number (only ever ٤٩)
    if (th.tag > 0.01) {
      const s = backOut(clamp(th.tag, 0, 1), 2.2), tx = x - 96, ty = top + 6;
      ctx.save(); ctx.translate(tx, ty); ctx.scale(s, s);
      ctx.font = '800 54px "Baloo Bhaijaan 2"'; ctx.direction = "ltr"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const txt = th.text || "٤٩°", tw = ctx.measureText(txt).width + 34;
      ctx.beginPath(); ctx.moveTo(tw / 2 - 4, -12); ctx.lineTo(tw / 2 + 22, 0); ctx.lineTo(tw / 2 - 4, 12); ctx.closePath(); fillInk(ctx, "#E8322B", 4);
      rrect(ctx, -tw / 2, -40, tw, 80, 22); fillInk(ctx, "#E8322B", 5);
      ctx.fillStyle = "#FFF8EC"; ctx.fillText(txt, 0, 3);
      ctx.restore();
    }
    K.S.lw = S0; ctx.restore();
  }

  // ---------- screen space: the barjeel seen from above (its four shafts and the X) ----------
  // st.plan = {cx, cy, s (0..1 arrival), a, x1, x2 (the two walls drawn 0..1), flash [4], lit (0..1 windward), hot (0..1
  //            the other three), down / up (0..1 the rings in the windward shaft / the others; lit and hot when absent),
  //            flash2 (0..1 the other three outlined), wind (0..1), t}
  function plan(ctx, p) {
    if (!p || p.s <= 0.01 || p.a <= 0.01) return;
    const t = p.t || 0, S0 = K.S.lw; K.S.lw = 1;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = p.a;
    ctx.translate(p.cx, p.cy); ctx.scale(p.s, p.s);
    const CW = 1000, CH = 910, SHAFT = "#9C8461";
    // the card and its shadow
    ctx.save(); ctx.globalAlpha *= 0.25; rrect(ctx, -CW / 2 + 8, -CH / 2 + 16, CW, CH, 44); ctx.fillStyle = "#1F1A17"; ctx.fill(); ctx.restore();
    rrect(ctx, -CW / 2, -CH / 2, CW, CH, 44); fillInk(ctx, "#F3E6CA", 0);
    ctx.save(); rrect(ctx, -CW / 2, -CH / 2, CW, CH, 44); ctx.clip();
    // the roof around the tower: plaster, with a parapet edge seen from above
    ctx.fillStyle = C("#EEDDBB"); ctx.fillRect(-CW / 2, -CH / 2, CW, CH);
    // the sea on the left, its shore
    const shore = -300;
    ctx.fillStyle = C(COL.sea); ctx.fillRect(-CW / 2, -CH / 2, shore + 40 + CW / 2, CH);
    ctx.beginPath(); ctx.moveTo(shore, -CH / 2); for (let y = -CH / 2; y <= CH / 2; y += 30) ctx.lineTo(shore + 10 * Math.sin(y * 0.03 + t * 0.8), y); ctx.lineTo(shore + 70, CH / 2); ctx.lineTo(shore + 70, -CH / 2); ctx.closePath(); ctx.fillStyle = C(COL.sand); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C(INK); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(shore + 70, -CH / 2); ctx.lineTo(shore + 70, CH / 2); ctx.lineWidth = 5; ctx.stroke();
    for (let r = 0; r < 12; r++) for (let c = 0; c < 3; c++) { const yy = -CH / 2 + 40 + r * 74 + ((t * 20 + c * 30) % 74), xx = -CW / 2 + 40 + c * 56; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 14, yy - 8, xx + 28, yy); ctx.lineWidth = 4; ctx.strokeStyle = C(COL.foam); ctx.globalAlpha = 0.7; ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.restore();
    // the tower: outer square, wall thickness, openings, the X
    const ox = 110, oy = 0, hs = 250, tw = 46, gap = 132;
    const A = [ox - hs + tw, oy - hs + tw], B = [ox + hs - tw, oy - hs + tw], Cc = [ox + hs - tw, oy + hs - tw], D = [ox - hs + tw, oy + hs - tw], O = [ox, oy];
    const tri = { left: [A, O, D], right: [B, O, Cc], top: [A, B, O], bottom: [D, Cc, O] };
    const cent = (q) => [(q[0][0] + q[1][0] + q[2][0]) / 3, (q[0][1] + q[1][1] + q[2][1]) / 3];
    const lerpP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    const order = ["left", "top", "right", "bottom"];
    // before its two walls are drawn the tower is one square shaft; the four shafts take over as the walls arrive
    const div = Math.min(p.x1 == null ? 1 : p.x1, p.x2 == null ? 1 : p.x2), a0 = ctx.globalAlpha;
    // flat fills only (no shading into the shafts: drawn that way the card read as a pyramid seen from above)
    if (div < 0.99) {
      ctx.globalAlpha = a0 * (1 - div);
      poly(ctx, [A, B, Cc, D]); ctx.fillStyle = C(SHAFT); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C(INK); ctx.stroke();
    }
    ctx.globalAlpha = a0 * div;
    order.forEach((k, i) => {
      const q = tri[k], c = cent(q);
      const lit = k === "left" ? (p.lit || 0) : (p.hot || 0), fl = p.flash ? p.flash[i] || 0 : 0;
      const fill = mix(SHAFT, k === "left" ? COL.blue : "#F08A5D", lit);
      poly(ctx, q); ctx.fillStyle = C(fill); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C(INK); ctx.stroke();
      if (fl > 0.01) { poly(ctx, q); ctx.fillStyle = `rgba(255,236,150,${0.6 * fl})`; ctx.fill(); }
      const f2 = k !== "left" ? p.flash2 || 0 : 0;
      if (f2 > 0.01) { poly(ctx, q); ctx.lineWidth = 10; ctx.strokeStyle = `rgba(255,209,102,${f2})`; ctx.stroke(); }
      // the air: rings that shrink to the shaft's middle (going down, away from us) in the windward one, and grow from
      // its middle (coming up, towards us) in the others; white with an ink edge so they read on blue and on red
      const amt = k === "left" ? (p.down == null ? lit : p.down) : (p.up == null ? lit : p.up); if (amt > 0.02) {
        for (let j = 0; j < 3; j++) {
          let u = ((t * 0.6 + j / 3) % 1); if (k !== "left") u = 1 - u;
          const sc = lerp(0.86, 0.16, u), al = amt * Math.sin(Math.PI * clamp(u, 0, 1));
          const pts = q.map((v) => lerpP(c, v, sc));
          ctx.save(); ctx.globalAlpha *= clamp(al * 1.4, 0, 1);
          poly(ctx, pts); ctx.lineWidth = 12 * sc + 5; ctx.strokeStyle = C(INK); ctx.stroke();
          poly(ctx, pts); ctx.lineWidth = 12 * sc + 1; ctx.strokeStyle = "#FFFFFF"; ctx.stroke();
          ctx.restore();
        }
      }
    });
    ctx.globalAlpha = a0;
    // the X: two walls from corner to corner, cut (hatched), drawn as they appear
    const wall = (P1, P2, u, w) => {
      if (u <= 0.01) return;
      const m = [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2], a = lerpP(m, P1, u), b2 = lerpP(m, P2, u);
      const ang = Math.atan2(b2[1] - a[1], b2[0] - a[0]), nx = -Math.sin(ang) * w / 2, ny = Math.cos(ang) * w / 2;
      const pts = [[a[0] + nx, a[1] + ny], [b2[0] + nx, b2[1] + ny], [b2[0] - nx, b2[1] - ny], [a[0] - nx, a[1] - ny]];
      cut(ctx, pts, COL.stone, COL.hatch, 10);
    };
    wall(A, Cc, p.x1 == null ? 1 : p.x1, 22); wall(B, D, p.x2 == null ? 1 : p.x2, 22);
    // the four corner piers of the outer wall (the openings are the gaps between them)
    const o0 = ox - hs, o1 = ox + hs, i0 = ox - hs + tw, i1 = ox + hs - tw, y0 = oy - hs, y1 = oy + hs, j0 = oy - hs + tw, j1 = oy + hs - tw;
    const gx0 = ox - gap, gx1 = ox + gap, gy0 = oy - gap, gy1 = oy + gap;
    cut(ctx, [[o0, y0], [gx0, y0], [gx0, j0], [i0, j0], [i0, gy0], [o0, gy0]], COL.stone, COL.hatch, 12);
    cut(ctx, [[o1, y0], [gx1, y0], [gx1, j0], [i1, j0], [i1, gy0], [o1, gy0]], COL.stone, COL.hatch, 12);
    cut(ctx, [[o1, y1], [gx1, y1], [gx1, j1], [i1, j1], [i1, gy1], [o1, gy1]], COL.stone, COL.hatch, 12);
    cut(ctx, [[o0, y1], [gx0, y1], [gx0, j1], [i0, j1], [i0, gy1], [o0, gy1]], COL.stone, COL.hatch, 12);
    // the wind from the sea into the windward opening
    if (p.wind > 0.01) {
      for (let k = 0; k < 4; k++) {
        const yy = -84 + k * 56, path = spline([[-470, yy + 10], [-300, yy + 4], [-150, yy], [i0 - 6, yy * 0.92], [i0 + 40, yy * 0.7]]);
        windLines(ctx, path, { t, alpha: p.wind, phase: k * 41, speed: 260, w: 10 });
      }
    }
    ctx.restore();
    // the card's outline on top
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = p.a; ctx.translate(p.cx, p.cy); ctx.scale(p.s, p.s);
    rrect(ctx, -CW / 2, -CH / 2, CW, CH, 44); ctx.lineWidth = 6; ctx.strokeStyle = C(INK); ctx.stroke(); ctx.restore();
    K.S.lw = S0;
  }


  // ---------- screen space: the barjeel from outside, turning (line 4: «برج مربع مفتوح من الأربع جهات») ----------
  // st.turn = {cx, cy, s (0..1 arrival), a, th (the turn, radians), sq (0..1 its square top flashes), open (0..1 the
  //            openings glow), badge [4] (0..1 each number's arrival, in the order the openings come round), tag (0..1), t}
  // A square tower in a three-quarter view from a little above, every face one flat colour (by where it faces), an
  // opening with wooden bars in each face, its cap and stepped crown; half a turn brings its four openings round, and
  // each is counted (١ ٢ ٣ ٤) as it comes into view, right to left the way the eye reads.
  const TURN = { a: 132, body: 470, cap: [470, 506], capW: 1.12, crown: 30, open: [262, 432], ow: 0.58, k: 0.36, by: 300, order: [0, 90, 180, 270] };
  function cloud(ctx, x, y, s) {
    const B = [[0, 0, 44], [46, -20, 56], [100, -4, 46], [56, 14, 48], [-38, 10, 34], [140, 14, 30]];
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath();
    for (const [cx, cy, r] of B) { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, TAU); }
    ctx.lineWidth = 10; ctx.strokeStyle = C(INK); ctx.lineJoin = "round"; ctx.stroke(); ctx.fillStyle = "#FFFFFF"; ctx.fill();
    ctx.restore();
  }
  function turn(ctx, p) {
    if (!p || p.s <= 0.01 || p.a <= 0.01) return;
    const t = p.t || 0, S0 = K.S.lw; K.S.lw = 1;
    const CW = 1000, CH = 910, T = TURN, a = T.a, wc = a * T.capW, D2R = Math.PI / 180;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = p.a; ctx.translate(p.cx, p.cy); ctx.scale(p.s, p.s);
    ctx.save(); ctx.globalAlpha *= 0.25; rrect(ctx, -CW / 2 + 8, -CH / 2 + 16, CW, CH, 44); ctx.fillStyle = "#1F1A17"; ctx.fill(); ctx.restore();
    ctx.save(); rrect(ctx, -CW / 2, -CH / 2, CW, CH, 44); ctx.clip();
    // the sky with the sun and two drifting clouds, the sea beyond the parapet, the roof: flat fills
    const hz = 76;
    ctx.fillStyle = C("#BFE4F6"); ctx.fillRect(-CW / 2, -CH / 2, CW, hz + CH / 2);
    circle(ctx, -372, -336, 52, COL.sun, 5);
    cloud(ctx, -150 + 9 * (t - 16), -318, 0.85); cloud(ctx, 262 + 6 * (t - 16), -380, 0.62);
    ctx.fillStyle = C(COL.sea); ctx.fillRect(-CW / 2, hz, CW, 30);
    for (let x = -CW / 2 + 30; x < CW / 2; x += 120) { ctx.beginPath(); ctx.moveTo(x + 8 * Math.sin(t * 1.3 + x), hz + 15); ctx.quadraticCurveTo(x + 22, hz + 8, x + 44, hz + 15); ctx.lineWidth = 4; ctx.strokeStyle = C(COL.foam); ctx.stroke(); }
    merlons(ctx, -CW / 2 - 10, CW / 2 + 10, hz + 30, 24, COL.para, false);
    poly(ctx, R(-CW / 2 - 10, hz + 30, CW + 20, 26)); fillInk(ctx, COL.para, 4);
    ctx.fillStyle = C("#EAD7AF"); ctx.fillRect(-CW / 2, hz + 56, CW, CH / 2 - hz - 56);
    ctx.beginPath(); ctx.moveTo(-CW / 2, hz + 56); ctx.lineTo(CW / 2, hz + 56); ctx.lineWidth = 4; ctx.strokeStyle = C(INK); ctx.stroke();
    // the tower, projected: turned by th about its axis, seen from a little above
    const cs = Math.cos(p.th), sn = Math.sin(p.th);
    const P3 = (x, y, z) => [x * cs - z * sn, T.by - y + (x * sn + z * cs) * T.k];
    const N = (f) => [Math.cos(f * D2R), Math.sin(f * D2R)];
    const vis = (f) => Math.sin(f * D2R + p.th);                       // > 0: the face looks at us
    const on = (f, w, u, y, out) => { const [nx, nz] = N(f), r = w + (out || 0); return P3(r * nx - u * nz, y, r * nz + u * nx); };
    const quad = (f, w, u0, u1, y0, y1, out) => [on(f, w, u0, y0, out), on(f, w, u1, y0, out), on(f, w, u1, y1, out), on(f, w, u0, y1, out)];
    const tone = (f) => { const ps = f * D2R + p.th, d = -0.5 * Math.cos(ps) + 0.87 * Math.sin(ps); return mix("#C9AC7E", "#F3E3C1", clamp(d, 0, 1)); };
    // its shadow on the roof (the light comes from the front left)
    poly(ctx, [[-a, -a], [a, -a], [a, a], [-a, a]].map(([x, z]) => { const q = P3(x, 0, z); return [q[0] + 74, q[1] - 22]; }));
    ctx.fillStyle = C("#D2BC92"); ctx.fill();
    const faces = T.order.filter((f) => vis(f) > 0.001).sort((f, g) => vis(f) - vis(g));
    // the body: each face, its opening (the dark of the shaft), a lintel and four wooden bars
    for (const f of faces) {
      poly(ctx, quad(f, a, -a, a, 0, T.body)); fillInk(ctx, tone(f), 5);
      const u = a * T.ow, [y0, y1] = T.open;
      poly(ctx, quad(f, a, -u, u, y0, y1)); fillInk(ctx, mix("#8A6C4C", "#6E5238", clamp(1 - vis(f), 0, 1) * 0.5), 4);
      poly(ctx, quad(f, a, -u - 8, u + 8, y1 - 2, y1 + 14, 2)); fillInk(ctx, COL.wood, 3.5);
      for (let k = 1; k <= 4; k++) { const y = y0 + k * (y1 - y0) / 5; poly(ctx, quad(f, a, -u, u, y - 5, y + 5, 2)); fillInk(ctx, COL.wood, 3); }
      const g = (p.open || 0) * clamp(vis(f) * 3, 0, 1);
      if (g > 0.02) { ctx.save(); ctx.globalAlpha *= g; poly(ctx, quad(f, a, -u - 10, u + 10, y0 - 10, y1 + 18, 3)); ctx.lineWidth = 8; ctx.strokeStyle = C("#FFD166"); ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
    }
    // the cap, its square top, the stepped crown (the far merlons before the top, the near ones after it)
    for (const f of faces) { poly(ctx, quad(f, wc, -wc, wc, T.cap[0], T.cap[1])); fillInk(ctx, tone(f), 5); }
    const crown = (f) => {
      const n = 4, w = (2 * wc) / n, h = T.crown;
      for (let i = 0; i < n; i++) {
        const a0 = -wc + i * w + w * 0.14, c0 = -wc + (i + 1) * w - w * 0.14, m = (a0 + c0) / 2, st = (c0 - a0) / 6;
        const prof = [[a0, 0], [a0, 0.34], [a0 + st, 0.34], [a0 + st, 0.67], [a0 + 2 * st, 0.67], [m, 1], [c0 - 2 * st, 0.67], [c0 - st, 0.67], [c0 - st, 0.34], [c0, 0.34], [c0, 0]];
        poly(ctx, prof.map(([u, k]) => on(f, wc, u, T.cap[1] + k * h))); fillInk(ctx, vis(f) > 0 ? tone(f) : "#D9C29A", 4);
      }
    };
    T.order.filter((f) => vis(f) <= 0.001).forEach(crown);
    const top = [[wc, wc], [-wc, wc], [-wc, -wc], [wc, -wc]].map(([x, z]) => P3(x, T.cap[1], z));
    poly(ctx, top); fillInk(ctx, "#F7EDD3", 5);
    if ((p.sq || 0) > 0.01) { ctx.save(); poly(ctx, top); ctx.fillStyle = `rgba(255,209,102,${0.75 * p.sq})`; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = `rgba(232,150,40,${p.sq})`; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
    faces.forEach(crown);
    // the numbers, each on its opening, turning away with its face
    ctx.font = '800 56px "Baloo Bhaijaan 2"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
    T.order.forEach((f, i) => {
      const v = vis(f), u = p.badge ? p.badge[i] || 0 : 0; if (v <= 0.04 || u <= 0.01) return;
      const [bx, by] = on(f, a, 0, (T.open[0] + T.open[1]) / 2, 8), s = backOut(clamp(u, 0, 1), 2) * (0.62 + 0.38 * clamp(v * 1.6, 0, 1));
      ctx.save(); ctx.globalAlpha *= clamp(v * 4, 0, 1); ctx.translate(bx, by); ctx.scale(s, s);
      circle(ctx, 0, 0, 42, "#FFD166", 5); ctx.fillStyle = C(INK); ctx.fillText("١٢٣٤"[i], 0, 4);
      ctx.restore();
    });
    if (p.tag > 0.01) tag(ctx, 0, T.by - 104, "برجيل", p.tag);
    ctx.restore();
    // the card's outline on top
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = p.a; ctx.translate(p.cx, p.cy); ctx.scale(p.s, p.s);
    rrect(ctx, -CW / 2, -CH / 2, CW, CH, 44); ctx.lineWidth = 6; ctx.strokeStyle = C(INK); ctx.stroke(); ctx.restore();
    ctx.restore(); K.S.lw = S0;
  }
  window.Set1 = { draw, thermo, plan, turn, pillow, blanket, H, COL, FLOW, at, spline, arrows, windLines, roomCol, TURN };
})();
/* English footer: the set of look 1 (flat 2D) for the sample story of «ستايلات خام»: a Gulf house by the sea cut through
 * like a diagram (a roof terrace with the sea behind its parapet, the room under the barjeel with a hot room beside it,
 * three rooms below, the earth with its foundations, the beams' ends in the slabs), the barjeel cut through its two
 * visible shafts with its crown, lintels and poles, the sun or the moon and stars, gulls, a dhow, heat haze, the air as
 * moving fat flow arrows (cool blue, turning red on the way back up) and white wind lines (from the sea, over the
 * crown and curling behind the tower), a wet cloth with drops, a name tag, a shooting star; in screen space a thermometer
 * with its one number, a card of the tower from outside turning half a round so its four openings come round and are
 * counted, and a card that shows the barjeel from above (four shafts in flat colours, the X, the windward one lit with
 * the air going down, the others warm with the air coming up). */
