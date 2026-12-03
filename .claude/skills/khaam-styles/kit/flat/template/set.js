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
  const H = { ground: 1210, horizon: 760, sky: [170, 230], skyD: 0.2, person: { x: 300, y: 1210 } };
  const COL = {
    sky: "#BFE4F6", skyNight: "#26335E", sun: "#FFD166", ray: "#FFC447", moon: "#FFF2C4", cloud: "#FFFFFF",
    ground: "#E9C58E", groundDark: "#D4A565", wall: "#F6EEDB", hatch: "#CBAF7E",
    blue: "#62AEEC", blueDeep: "#2F6CC0", red: "#E2503D", warm: "#F08A5D", green: "#5DBB7A", yellow: "#FFD166",
    wind: "#FFFFFF", paper: "#FBF4E4", card: "#F3E6CA",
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

  // ================= 2. THE WORLD (replace with the story's) =================
  function sky(ctx, b, st) {
    const n = st.night || 0;
    ctx.fillStyle = C(mix(COL.sky, COL.skyNight, n)); ctx.fillRect(b.x0, b.y0, b.x1 - b.x0, H.horizon + 40 - b.y0);
    for (let k = 0; k < 3; k++) { const x = ((k * 420 + (st.t || 0) * 14) % 1500) - 200, y = 300 + k * 90; ctx.save(); ctx.globalAlpha = 1 - n; ellipse(ctx, x, y, 90, 34, 0, COL.cloud, 4); ellipse(ctx, x + 60, y - 18, 60, 30, 0, COL.cloud, 4); ctx.restore(); }
  }
  function sun(ctx, st) {
    const [x, y] = H.sky, n = st.night || 0, t = st.t || 0;
    if (n < 0.99) { ctx.save(); ctx.globalAlpha = 1 - n; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 0.15; line(ctx, [[x + Math.cos(a) * 92, y + Math.sin(a) * 92], [x + Math.cos(a) * 124, y + Math.sin(a) * 124]], 10, COL.ray); } circle(ctx, x, y, 78, COL.sun, 5); ctx.restore(); }
    if (n > 0.01) { ctx.save(); ctx.globalAlpha = n; circle(ctx, x, y, 64, COL.moon, 5); ctx.restore(); }
  }
  function ground(ctx, b, st) {
    ctx.fillStyle = C(COL.ground); ctx.fillRect(b.x0, H.ground, b.x1 - b.x0, b.y1 - H.ground);
    line(ctx, [[b.x0, H.ground], [b.x1, H.ground]], 5, INK);
    for (let i = 0; i < 24; i++) { const x = b.x0 + ((i * 97) % Math.max(1, b.x1 - b.x0)), y = H.ground + 40 + ((i * 53) % 260); ellipse(ctx, x, y, 12, 6, 0, COL.groundDark, 0); }
  }
  // a placeholder for a thing the story will draw: dashed red, so no board can be shown with it
  function placeholder(ctx, x, y, w, h, u) {
    if (u <= 0.01) return;
    const s = backOut(clamp(u, 0, 1), 1.6);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -w / 2, -h, w, h, 26); fillInk(ctx, "#F6EEDB", 0);
    rrect(ctx, -w / 2, -h, w, h, 26); K.hatch(ctx, -w / 2, -h, w / 2, 0, 22, "#E8C9C2", 3);
    rrect(ctx, -w / 2, -h, w, h, 26); ctx.setLineDash([22, 16]); ctx.lineWidth = lw(6); ctx.strokeStyle = "#E2503D"; ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
  function draw(ctx, cam, view, st, people) {
    let b = K.layer(ctx, cam, 1, view);
    sky(ctx, b, st);
    K.layer(ctx, cam, H.skyD, view); sun(ctx, st);
    b = K.layer(ctx, cam, 1, view);
    ground(ctx, b, st);
    // the story's things: one placeholder a line, arriving on the line's key word (st.parts[n] = 0..1)
    (st.parts || []).forEach((u, k) => placeholder(ctx, 620 + ((k % 3) - 1) * 150, H.ground - 10 - (k % 2) * 40, 300, 260 + (k % 3) * 60, u));
    if (people) people(ctx);
  }

  window.Set1 = { TEMPLATE: true, draw, card, gauge, tag, glow, cut, poly, stroke, spline, at, arrows, windLines, H, COL };
})();
/* English footer: the starting set of look 1 for a new story: general tools (flow paths, moving arrows, wind lines, a
 * name tag, a glow, a cut surface, a pop-up card, a gauge with one number) to keep, and a placeholder world (sky, sun
 * or moon, ground, dashed red placeholders) to replace with the story's own places and parts. */
