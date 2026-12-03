/* «ستايلات خام» — look 1 «كرتون مسطح»: the STARTING set for a new story (kit/flat/README.md). Copy it to
 * .styles/<العنوان>/code/flat/set.js and make it the story's world. Two parts:
 *   1. TOOLS (keep): flow paths and moving arrows, wind lines, a name tag, a gauge, a pop-up card, a glow, a cut
 *      surface: the pieces the sample used, made general.
 *   2. THE WORLD (replace): sky, ground and the dashed red placeholders. Every placeholder must be gone before a board
 *      is shown (Set1.TEMPLATE = true until you delete it; make.mjs reports it).
 * World units are the pixels of the home framing (the whole scene in the 1080x1920 frame, camera {x:540, y:883, z:1}).
 * Everything is a pure function of what it is given (st.t drives idle motion), so any frame draws at any time.
 *   Set1.draw(ctx, cam, view, st, people)   the world under the camera; people(ctx) draws the cast where you call it
 *   Set1.card(ctx, p, inside)               a pop-up card in screen space; inside(ctx, w, h) draws in it, clipped
 *   Set1.gauge(ctx, g)                      a thermometer-like gauge with one number (screen space)
 *   Set1.spline / at / arrows / windLines / tag / glow / cut / poly / COL / H
 */
(function () {
  "use strict";
  const K = window.K;
  const { C, INK, shade, mix, clamp, lerp, smooth, backOut, rrect, fillInk, circle, ellipse, line, lw } = K;
  const TAU = Math.PI * 2;

  // ---------- the measures of the world (world units; change them for the story) ----------
  const H = {
    ground: 1000, horizon: 700, sky: [880, 210], skyD: 0.2, person: { x: 210, y: 1000 },
    cx0: 60, cx1: 720, wall: 34, roof: 470, doorTop: 690, counter: [110, 330, 830],
    abu: { x: 205, y: 1000 }, tables: [415, 605], seats: [[340, 1], [490, -1], [530, 1], [680, -1]],
    board: { x: 875, y: 470, w: 230, h: 170 }, signY: 425,
  };
  const COL = {
    sky: "#BFE4F6", skyNight: "#26335E", sun: "#FFD166", ray: "#FFC447", moon: "#FFF2C4", cloud: "#FFFFFF",
    ground: "#E9C58E", groundDark: "#D4A565", wall: "#F6EEDB", hatch: "#CBAF7E",
    blue: "#62AEEC", blueDeep: "#2F6CC0", red: "#E2503D", warm: "#F08A5D", green: "#5DBB7A", yellow: "#FFD166",
    wind: "#FFFFFF", paper: "#FBF4E4", card: "#F3E6CA",
    plaster: "#F6EEDB", inside: "#EBCF9E", insideDark: "#D9B57E", wood: "#B07A4A", woodDark: "#7F5330", rug: "#C8473C", rugEdge: "#F2C35A",
    cush: "#3E7FC1", cush2: "#D9493A", brass: "#DDAA3F", street: "#DCC9A6", far: "#E3CFA6", farDark: "#CBB48A", coffee: "#7A4A2A",
    cup: "#FFFFFF", date: "#6B3A1E", sweet: "#F2B84B", tray: "#D9A441", lamp: "#FFE39A",
  };

  // ================= 1. TOOLS (keep) =================
  function poly(ctx, pts, close) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close !== false) ctx.closePath(); }
  function stroke(ctx, pts, w, col, cap) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = cap || "butt"; ctx.lineJoin = "round"; ctx.stroke(); }
  // a cut surface (the section plane of a diagram): filled, hatched, outlined
  function cut(ctx, pts, fill, hatchCol, gap) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    poly(ctx, pts); ctx.fillStyle = C(fill || COL.wall); ctx.fill();
    poly(ctx, pts); K.hatch(ctx, a - 2, b - 2, c + 2, d + 2, gap || 17, hatchCol || COL.hatch, 2.2);
    poly(ctx, pts); ctx.lineWidth = lw(5); ctx.strokeStyle = C(INK); ctx.lineJoin = "round"; ctx.stroke();
  }
  // paths: a Catmull-Rom curve through points, sampled by length; at(path, s) -> [x, y, angle]
  function spline(pts, step) {
    step = step || 6; const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for (let j = 0; j < n; j++) { const u = j / n, u2 = u * u, u3 = u2 * u, f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3); out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); }
    }
    out.push(pts[pts.length - 1].slice());
    const L = [0]; for (let i = 1; i < out.length; i++) L.push(L[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
    return { p: out, L, len: L[L.length - 1] };
  }
  function at(path, s) {
    s = clamp(s, 0, path.len); let lo = 0, hi = path.L.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (path.L[m] <= s) lo = m; else hi = m; }
    const a = path.p[lo], b = path.p[hi], d = path.L[hi] - path.L[lo] || 1, u = (s - path.L[lo]) / d;
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])];
  }
  function sub(path, s0, s1) { const pts = [at(path, s0)]; for (let i = 0; i < path.L.length; i++) if (path.L[i] > s0 && path.L[i] < s1) pts.push(path.p[i]); pts.push(at(path, s1)); return pts; }
  // moving fat arrows along a path: o = {t, from, to (0..1), speed, gap, len, w, col, alpha}
  function arrows(ctx, path, o) {
    const al = o.alpha == null ? 1 : o.alpha; if (al <= 0.01) return;
    const len = o.len || 46, gap = o.gap || 112, w = o.w || 17, speed = o.speed || 150, ow = lw(4.5);
    const s0 = (o.from || 0) * path.len, s1 = (o.to == null ? 1 : o.to) * path.len; if (s1 - s0 < 20) return;
    const off = (((o.t || 0) * speed) % gap + gap) % gap;
    ctx.save();
    for (let s = s0 - gap + off; s < s1 + gap; s += gap) {
      const tip = s + len; if (tip < s0 + 6 || s > s1 - 6) continue;
      const k = clamp(Math.min((tip - s0) / 70, (s1 - s) / 70), 0, 1); if (k < 0.3) continue;
      const a0 = Math.max(s, s0), a1 = Math.min(tip, s1), col = o.col || COL.blue;
      const ww = w * (0.35 + 0.65 * k), hl = ww * 1.35, hw = ww * 1.2;
      const [tx, ty, ang] = at(path, a1), bx = tx - Math.cos(ang) * hl, by = ty - Math.sin(ang) * hl, nx = -Math.sin(ang), ny = Math.cos(ang);
      const body = a1 - hl * 0.6 > a0 ? sub(path, a0, a1 - hl * 0.6) : null, head = [[tx, ty], [bx + nx * hw, by + ny * hw], [bx - nx * hw, by - ny * hw]];
      ctx.globalAlpha = al * clamp(k * 1.4, 0, 1);
      if (body) stroke(ctx, body, ww + 2 * ow, C(INK), "round");
      poly(ctx, head); ctx.fillStyle = C(col); ctx.fill(); ctx.lineWidth = ow * 1.7; ctx.strokeStyle = C(INK); ctx.stroke();
      if (body) stroke(ctx, body, ww, C(col), "round");
      poly(ctx, head); ctx.fillStyle = C(col); ctx.fill();
      if (body && ww > 9) stroke(ctx, body, ww * 0.28, C(shade(col, 1.35)), "round");
    }
    ctx.restore();
  }
  // white dashes running along a path (wind, a stream, a signal): o = {t, from, to, speed, dash, gap, alpha, col}
  function windLines(ctx, path, o) {
    const al = o.alpha == null ? 1 : o.alpha; if (al <= 0.01) return;
    const dash = o.dash || 150, gap = o.gap || 210, speed = o.speed || 270, s0 = (o.from || 0) * path.len, s1 = (o.to == null ? 1 : o.to) * path.len;
    const off = (((o.t || 0) * speed + (o.phase || 0)) % gap + gap) % gap;
    ctx.save();
    if (s1 - s0 > 30) { ctx.globalAlpha = al * 0.34; stroke(ctx, sub(path, s0, s1), lw(4.5), C(o.col || COL.wind), "round"); }
    for (let s = s0 - gap + off; s < s1; s += gap) {
      const a0 = Math.max(s, s0), a1 = Math.min(s + dash, s1); if (a1 - a0 < 8) continue;
      ctx.globalAlpha = al * clamp(Math.min((a1 - s0) / 90, (s1 - a0) / 90), 0, 1);
      const pts = sub(path, a0, a1); stroke(ctx, pts, lw(11), "#6E9DC4", "round"); stroke(ctx, pts, lw(6.5), C(o.col || COL.wind), "round");
    }
    ctx.restore();
  }
  // a name tag on a short stalk (u: 0..1 arrival). The text has no harakat and no punctuation.
  function tag(ctx, x, y, text, u) {
    if (u <= 0.01) return;
    const s = backOut(clamp(u, 0, 1), 2);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05); ctx.scale(s, s);
    ctx.font = '800 50px "Baloo Bhaijaan 2"'; ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const w = ctx.measureText(text).width + 56;
    line(ctx, [[0, -64], [0, -40]], 3.5, INK); circle(ctx, 0, -66, 5, "#DDAA3F", 3);
    rrect(ctx, -w / 2, -40, w, 78, 18); fillInk(ctx, COL.paper, 5);
    ctx.fillStyle = C(INK); ctx.fillText(text, 0, 2);
    ctx.restore();
  }
  function glow(ctx, x, y, r, a, rgb) {
    if (a <= 0.01) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r), c = rgb || "255,240,190";
    g.addColorStop(0, `rgba(${c},${0.55 * a})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.save(); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
  }
  // a pop-up card in screen space: p = {cx, cy, w, h, s (0..1 arrival), a}; inside(ctx, w, h) draws centred, clipped
  function card(ctx, p, inside) {
    if (!p || p.s <= 0.01 || p.a <= 0.01) return;
    const w = p.w || 1000, h = p.h || 900, S0 = K.S.lw; K.S.lw = 1;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = p.a; ctx.translate(p.cx || 540, p.cy || 600); ctx.scale(p.s, p.s);
    ctx.save(); ctx.globalAlpha *= 0.25; rrect(ctx, -w / 2 + 8, -h / 2 + 16, w, h, 44); ctx.fillStyle = "#1F1A17"; ctx.fill(); ctx.restore();
    rrect(ctx, -w / 2, -h / 2, w, h, 44); fillInk(ctx, p.fill || COL.card, 0);
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 44); ctx.clip(); if (inside) inside(ctx, w, h); ctx.restore();
    rrect(ctx, -w / 2, -h / 2, w, h, 44); ctx.lineWidth = 6; ctx.strokeStyle = C(INK); ctx.stroke();
    K.S.lw = S0; ctx.restore();
  }
  // a gauge (a thermometer-like column with one number): g = {x, y, h, v (0..1), a, text, tag (0..1), col, slide}
  function gauge(ctx, g) {
    if (!g || g.a <= 0.01) return;
    const x = g.x + (g.slide || 0), y = g.y, h = g.h || 248, v = clamp(g.v, 0, 1), w = 44, col = g.col || "#E0453A";
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = g.a; const S0 = K.S.lw; K.S.lw = 1;
    rrect(ctx, x - 50, y - 40, 100, h + 150, 46); fillInk(ctx, COL.paper, 5);
    rrect(ctx, x - w / 2, y, w, h + 30, w / 2); fillInk(ctx, "#FFFFFF", 5);
    for (let i = 0; i <= 5; i++) line(ctx, [[x + w / 2 - 12, y + 20 + i * (h - 30) / 5], [x + w / 2 - 2, y + 20 + i * (h - 30) / 5]], 3, "#B9AE9C");
    const top = y + 14 + (h - 14) * (1 - v);
    rrect(ctx, x - 9, top, 18, y + h + 40 - top, 9); ctx.fillStyle = C(col); ctx.fill();
    circle(ctx, x, y + h + 62, 40, col, 5); circle(ctx, x - 12, y + h + 50, 10, shade(col, 1.4), 0);
    if (g.text && g.tag > 0.01) {
      const s = backOut(clamp(g.tag, 0, 1), 2.2);
      ctx.save(); ctx.translate(x - 96, top + 6); ctx.scale(s, s);
      ctx.font = '800 54px "Baloo Bhaijaan 2"'; ctx.direction = "ltr"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const tw = ctx.measureText(g.text).width + 34;
      ctx.beginPath(); ctx.moveTo(tw / 2 - 4, -12); ctx.lineTo(tw / 2 + 22, 0); ctx.lineTo(tw / 2 - 4, 12); ctx.closePath(); fillInk(ctx, "#E8322B", 4);
      rrect(ctx, -tw / 2, -40, tw, 80, 22); fillInk(ctx, "#E8322B", 5);
      ctx.fillStyle = "#FFF8EC"; ctx.fillText(g.text, 0, 3); ctx.restore();
    }
    K.S.lw = S0; ctx.restore();
  }

  // ================= 2. THE WORLD: a small café in a lane of an old quarter, cut open from the side =================
  function sky(ctx, b, st) {
    ctx.fillStyle = C(COL.sky); ctx.fillRect(b.x0, b.y0, b.x1 - b.x0, H.ground + 10 - b.y0);
    for (let k = 0; k < 3; k++) { const x = ((k * 430 + (st.t || 0) * 16) % 1500) - 200, y = 160 + k * 70; ellipse(ctx, x, y, 80, 30, 0, COL.cloud, 4); ellipse(ctx, x + 55, y - 16, 55, 26, 0, COL.cloud, 4); }
  }
  function sun(ctx, st) {
    const [x, y] = H.sky, t = st.t || 0;
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 0.15; line(ctx, [[x + Math.cos(a) * 82, y + Math.sin(a) * 82], [x + Math.cos(a) * 110, y + Math.sin(a) * 110]], 9, COL.ray); }
    circle(ctx, x, y, 68, COL.sun, 5);
  }
  // the far side of the lane: plain old houses with small windows (a slower layer)
  function farHouses(ctx) {
    const hs = [[-260, 560, 300], [60, 520, 260], [330, 590, 240], [600, 540, 260], [880, 575, 300], [1180, 530, 280]];
    for (const [x, y, w] of hs) {
      box(ctx, x, y, w, H.ground - y + 40, COL.far, 4);
      line(ctx, [[x, y + 18], [x + w, y + 18]], 3, COL.farDark);
      for (let k = 0; k < 2; k++) box(ctx, x + 50 + k * (w - 140), y + 70, 40, 56, COL.woodDark, 3, 8);
    }
  }
  function box(ctx, x, y, w, h, fill, wd, r) { K.box(ctx, x, y, w, h, fill, wd, r); }
  function street(ctx, b) {
    ctx.fillStyle = C(COL.street); ctx.fillRect(b.x0, H.ground, b.x1 - b.x0, b.y1 - H.ground);
    line(ctx, [[b.x0, H.ground], [b.x1, H.ground]], 5, INK);
    // cobbles of the lane, rows getting bigger toward us
    for (let r = 0; r < 9; r++) {
      const y = H.ground + 40 + r * (50 + r * 9), h = 18 + r * 4, w = 60 + r * 14, off = (r % 2) * w * 0.5;
      for (let x = b.x0 - w + off; x < b.x1 + w; x += w * 1.25) { const j = K.hash ? 0 : 0; K.rrect(ctx, x, y, w, h, h / 2); ctx.fillStyle = C(COL.groundDark); ctx.globalAlpha = 0.45; ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  // a lamp post on the street
  function lamp(ctx, st) {
    const x = 1040; line(ctx, [[x, H.ground], [x, 640]], 12, INK); line(ctx, [[x, H.ground], [x, 640]], 6, "#5A4636");
    line(ctx, [[x, 645], [x - 40, 645]], 6, INK); box(ctx, x - 62, 645, 44, 54, COL.lamp, 4, 10);
  }
  // the café in section: the back wall inside, the cut roof and walls, the counter, the low tables, the facade
  function cafe(ctx, st, people) {
    const { cx0, cx1, wall, roof, ground } = H;
    // inside
    box(ctx, cx0, roof, cx1 - cx0, ground - roof, COL.inside, 0);
    ctx.save(); ctx.globalAlpha = 0.5; for (let x = cx0 + 40; x < cx1 - 40; x += 70) line(ctx, [[x, roof + 30], [x, ground - 4]], 2, COL.insideDark); ctx.restore();
    // a shelf on the back wall with jars, a window to the lane
    box(ctx, 130, 640, 190, 14, COL.wood, 4);
    for (let k = 0; k < 4; k++) { const x = 150 + k * 44; box(ctx, x, 596, 30, 44, k % 2 ? COL.brass : "#C97A4A", 3.5, 8); }
    box(ctx, 430, 560, 170, 150, "#BFE4F6", 5, 10); line(ctx, [[515, 560], [515, 710]], 5, INK); line(ctx, [[430, 635], [600, 635]], 5, INK);
    // the rug
    box(ctx, 340, ground - 14, 360, 14, COL.rug, 4); ctx.save(); ctx.setLineDash([10, 10]); line(ctx, [[350, ground - 7], [690, ground - 7]], 3, COL.rugEdge); ctx.restore();
    // low tables (the trays sit on them)
    for (let i = 0; i < H.tables.length; i++) {
      const x = H.tables[i];
      line(ctx, [[x - 40, ground - 12], [x - 34, ground - 70]], 8, COL.woodDark); line(ctx, [[x + 40, ground - 12], [x + 34, ground - 70]], 8, COL.woodDark);
      box(ctx, x - 70, ground - 84, 140, 16, COL.wood, 5, 6);
    }
    // the cushions where people sit
    for (const [x] of H.seats) box(ctx, x - 42, ground - 30, 84, 20, (x / 10) % 2 > 1 ? COL.cush : COL.cush2, 4, 9);
    if (people) people(ctx, "seated");
    // the trays and cups on the tables
    for (let i = 0; i < H.tables.length; i++) {
      const u = (st.trays || [])[i] || 0; if (u > 0.01) tray(ctx, H.tables[i], ground - 84, 0.55 * backOut(clamp(u, 0, 1), 2), st.glowTray || 0);
    }
    if (st.cupA > 0.01) cup(ctx, 300, H.counter[2] - 2, 0.7 * backOut(clamp(st.cupA, 0, 1), 2));
    if (st.glowCup > 0.01) glow(ctx, 300, H.counter[2] - 30, 120, st.glowCup, "255,236,160");
    if (st.glowTray > 0.01) for (const x of H.tables) glow(ctx, x, ground - 100, 140, st.glowTray, "255,236,160");
    // Abu Abdullah stands behind the counter
    if (people) people(ctx, "back");
    // the counter (in front of him) with the dallah
    const [c0, c1, ct] = H.counter;
    box(ctx, c0, ct, c1 - c0, ground - ct, COL.wood, 5, 6);
    box(ctx, c0 - 8, ct - 14, c1 - c0 + 16, 18, COL.woodDark, 5, 4);
    for (let k = 0; k < 3; k++) line(ctx, [[c0 + 30 + k * 70, ct + 30], [c0 + 30 + k * 70, ground - 20]], 3, COL.woodDark);
    dallah(ctx, 150, ct - 14, 1);
    // the cut roof and walls
    cut(ctx, [[cx0 - 20, roof - 40], [cx1 + 30, roof - 40], [cx1 + 30, roof], [cx0 - 20, roof]], COL.plaster);
    cut(ctx, [[cx0 - 20, roof], [cx0 + wall - 20, roof], [cx0 + wall - 20, ground], [cx0 - 20, ground]], COL.plaster);
    // the facade wall with its door (the right side)
    cut(ctx, [[cx1 - 4, roof], [cx1 + 30, roof], [cx1 + 30, H.doorTop], [cx1 - 4, H.doorTop]], COL.plaster);
    box(ctx, cx1 - 6, H.doorTop - 10, 44, 18, COL.woodDark, 4);
    // the shop's name board on the roof edge
    const sg = st.signOn || 0;
    glow(ctx, 390, H.signY, 260, sg * 0.8, "255,230,150");
    box(ctx, 250, H.signY - 46, 280, 84, sg > 0.5 ? "#FFF3C9" : COL.paper, 5, 14);
    ctx.save(); ctx.font = '800 54px "Baloo Bhaijaan 2"'; ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = C(INK); ctx.fillText("مقهى", 390, H.signY); ctx.restore();
    line(ctx, [[300, H.signY + 38], [300, roof - 40]], 5, INK); line(ctx, [[480, H.signY + 38], [480, roof - 40]], 5, INK);
    // the price board hanging off the facade
    priceBoard(ctx, st);
    if (people) people(ctx, "street");
  }
  function dallah(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    poly(ctx, [[-22, 0], [22, 0], [16, -40], [10, -58], [-10, -58], [-16, -40]]); fillInk(ctx, COL.brass, 4.5);
    poly(ctx, [[14, -38], [46, -66], [50, -60], [20, -26]]); fillInk(ctx, COL.brass, 4);
    ellipse(ctx, 0, -64, 14, 7, 0, COL.brass, 4); circle(ctx, 0, -74, 6, COL.brass, 3.5);
    ctx.restore();
  }
  function cup(ctx, x, y, s) {
    if (s <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    poly(ctx, [[-34, -60], [34, -60], [26, 0], [-26, 0]]); fillInk(ctx, COL.cup, 5);
    ellipse(ctx, 0, -60, 34, 9, 0, COL.coffee, 4);
    line(ctx, [[-30, -40], [30, -40]], 4, "#5DA7D9");
    ctx.restore();
  }
  function dates(ctx, x, y, s) {
    if (s <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ellipse(ctx, 0, -8, 52, 14, 0, "#FFFFFF", 4.5);
    for (const [dx, dy] of [[-24, -22], [2, -26], [26, -20], [-10, -36], [14, -38]]) ellipse(ctx, dx, dy, 15, 10, 0.3, COL.date, 3.5);
    ctx.restore();
  }
  function sweet(ctx, x, y, s) {
    if (s <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ellipse(ctx, 0, -8, 50, 14, 0, "#FFFFFF", 4.5);
    for (const [dx, dy] of [[-22, -24], [0, -26], [22, -24], [-11, -42], [11, -42], [0, -56]]) circle(ctx, dx, dy, 14, COL.sweet, 3.5);
    ctx.restore();
  }
  // a tray with the three things (u0..2 = how far each has arrived, 1 = all)
  function tray(ctx, x, y, s, gl, parts) {
    const p = parts || [1, 1, 1];
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ellipse(ctx, 0, -6, 150, 24, 0, COL.tray, 5); ellipse(ctx, 0, -12, 128, 16, 0, shade(COL.tray, 1.15), 0);
    const drop = (u) => (u >= 1 ? 0 : -260 * Math.pow(1 - clamp(u, 0, 1), 2));
    if (p[0] > 0.01) cup(ctx, -78, -10 + drop(p[0]), 1);
    if (p[1] > 0.01) dates(ctx, 10, -6 + drop(p[1]), 1);
    if (p[2] > 0.01) sweet(ctx, 92, -6 + drop(p[2]), 1);
    ctx.restore();
  }
  function priceBoard(ctx, st) {
    const b = H.board, x0 = b.x - b.w / 2, y0 = b.y, sw = Math.sin((st.t || 0) * 1.6) * 0.02 + (st.boardSwing || 0) * 0.12;
    line(ctx, [[H.cx1 + 30, b.y - 30], [b.x + 70, b.y - 30]], 7, INK);
    ctx.save(); ctx.translate(b.x, b.y - 30); ctx.rotate(sw); ctx.translate(-b.x, -(b.y - 30));
    line(ctx, [[x0 + 30, b.y - 30], [x0 + 30, y0]], 4, INK); line(ctx, [[x0 + b.w - 30, b.y - 30], [x0 + b.w - 30, y0]], 4, INK);
    box(ctx, x0, y0, b.w, b.h, COL.paper, 5, 16);
    ctx.save(); ctx.font = '800 46px "Baloo Bhaijaan 2"'; ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = C(INK);
    const ch = st.cheapA || 0;
    if (ch < 0.5) { ctx.fillText("قهوة", b.x + 20, y0 + 56); }
    ctx.restore();
    if (ch < 0.5) cup(ctx, x0 + 46, y0 + 80, 0.45);
    if (ch >= 0.5) { const s2 = backOut(clamp((ch - 0.5) * 2, 0, 1), 2.2); ctx.save(); ctx.translate(b.x, y0 + 60); ctx.scale(s2, s2); ctx.font = '800 64px "Baloo Bhaijaan 2"'; ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = C(COL.red); ctx.fillText("أرخص", 0, 0); ctx.restore(); }
    // the arrow that slides down (st.down 0..1)
    const d = st.down || 0;
    if (d > 0.01) {
      const ay = y0 + 100 + 30 * K.easeOut(clamp(d, 0, 1));
      ctx.save(); ctx.globalAlpha = clamp(d * 3, 0, 1);
      poly(ctx, [[b.x - 14, ay - 34], [b.x + 14, ay - 34], [b.x + 14, ay], [b.x + 32, ay], [b.x, ay + 30], [b.x - 32, ay], [b.x - 14, ay]]); fillInk(ctx, COL.green, 4.5);
      ctx.restore();
    }
    ctx.restore();
  }
  // the counter of money (screen space): a coin and the number
  function counter(ctx, c) {
    if (!c || c.a <= 0.01) return;
    const S0 = K.S.lw; K.S.lw = 1;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = c.a;
    const s = 1 + 0.12 * (c.pop || 0); ctx.translate(c.x, c.y); ctx.scale(s, s);
    rrect(ctx, -190, -62, 380, 124, 34); fillInk(ctx, COL.paper, 5);
    circle(ctx, 130, 0, 40, COL.yellow, 5); circle(ctx, 130, 0, 26, shade(COL.yellow, 0.9), 3);
    ctx.font = '800 66px "Baloo Bhaijaan 2"'; ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = C(c.col || INK); ctx.fillText(c.text, -30, 6);
    ctx.restore(); K.S.lw = S0;
  }
  function draw(ctx, cam, view, st, people) {
    let b = K.layer(ctx, cam, 1, view);
    sky(ctx, b, st);
    K.layer(ctx, cam, H.skyD, view); sun(ctx, st);
    K.layer(ctx, cam, 0.7, view); farHouses(ctx);
    b = K.layer(ctx, cam, 1, view);
    street(ctx, b);
    lamp(ctx, st);
    cafe(ctx, st, people);
    if (st.idea > 0.01) { const s = backOut(clamp(st.idea, 0, 1), 2); ctx.save(); ctx.translate(H.abu.x + 20, 520); ctx.scale(s, s); glow(ctx, 0, 0, 90, 1); circle(ctx, 0, 0, 30, COL.lamp, 5); box(ctx, -14, 26, 28, 18, "#B9AE9C", 4, 4); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.55; line(ctx, [[Math.cos(a) * 44, Math.sin(a) * 44], [Math.cos(a) * 64, Math.sin(a) * 64]], 6, COL.ray); } ctx.restore(); }
    for (const tg of st.tags || []) tag(ctx, tg.x, tg.y, tg.text, tg.u);
  }

  window.Set1 = { draw, card, gauge, tag, glow, cut, poly, stroke, spline, at, arrows, windLines, tray, cup, counter, H, COL };
})();
/* English footer: the set of «كيف صار أبو عبدالله يربح ٢٥ ألف؟» for look 1: a small café in a lane of an old quarter, cut
 * open from the side: the counter with a dallah, low tables and cushions, the name board, a price board with an arrow
 * that slides down, the street with a lamp post; a tray that fills with coffee, dates and sweets; a money counter. */
