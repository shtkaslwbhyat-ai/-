/* «ستايلات خام» — look 2 «شخصيات 2D في عالم 3D»: the cast, drawn in code.
 * Salem (10, white thobe, white gahfiya) and his grandfather (white beard, a plain white ghutra with NO igal, thobe),
 * in the stickman style of «ستيكمان خام» (video 07): a big round head, a thick dark outline, stick limbs, one robe,
 * hands with a clear thumb. Copied from 07's kit/people.js on 2026-12-02 and changed here (07's kit is never edited).
 * Each state draws two canvases: the colour (with alpha) and a soft normal map (a sphere for the head, a cylinder for
 * the robe and the ghutra), so the flat cut-out takes the scene's light like a lit object and still reads as drawn.
 *   const r = Cast.rig("salem" | "grandpa" | look);  r.draw(state, t) -> true when the picture changed
 *   r.canvas, r.normal (canvases), r.height (m), r.headY (m, the head's centre when standing), r.aspect, r.look
 * state: {face, pose, look:[x,y], turn, tilt (-1 looks up, +1 down), wind:{s 0..1, dir -1|1}, hold, blink, sweat,
 *         aim:[x,y] (where a pointing hand goes, design units), res}
 * Design units: the canvas is 600 x 1000 at res 1 (the feet touch the bottom; the head sits near the top).
 */
(function () {
  "use strict";
  const INK = "#241a15", DW = 600, DH = 1000, NW = 150, NH = 250;
  const LOOKS = {
    salem: { name: "سالم", skin: "#f1d3b0", wear: "thobe", color: "#f2efe7", head: "gahfiya", headColor: "#f4f2ec", beard: "none", moustache: false, build: "slim", size: 0.78, age: "kid", seed: 3.1 },
    grandpa: { name: "الجد", skin: "#e6c29b", wear: "thobe", color: "#ebe4d3", head: "ghutra", headColor: "#f3f0e8", beard: "full", beardColor: "#efebe3", moustache: true, brows: "#dcd6cc", build: "normal", size: 1.0, age: "old", seed: 7.4 },
  };
  const DEF = { skin: "#f1d3b0", wear: "thobe", color: "#f1ede4", head: "ghutra", headColor: "#f3f0e8", beard: "none", beardColor: "#3a2a20", moustache: false, build: "normal", size: 1, age: "adult" };

  // ---------- small drawing helpers ----------
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2); }
  function fillStroke(c, fill, lw, stroke) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = stroke || INK; c.lineJoin = "round"; c.stroke(); } }
  function line(c, pts, lw, col) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.lineWidth = lw; c.strokeStyle = col || INK; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(); }
  function curve(c, a, ctl, b, lw, col) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(ctl[0], ctl[1], b[0], b[1]); c.lineWidth = lw; c.strokeStyle = col || INK; c.lineCap = "round"; c.stroke(); }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return "rgb(" + f(n >> 16) + "," + f((n >> 8) & 255) + "," + f(n & 255) + ")"; }
  function ik(sx, sy, tx, ty, a, b, outward) {
    let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const dd = Math.max(Math.abs(a - b) + 1, Math.min(a + b - 0.5, d));
    if (d < 1e-3) { dx = 0; dy = 1; d = 1; }
    const ux = dx / d, uy = dy / d, ex = sx + ux * dd, ey = sy + uy * dd;
    const cosA = (a * a + dd * dd - b * b) / (2 * a * dd), ang = Math.acos(Math.max(-1, Math.min(1, cosA)));
    const base = Math.atan2(uy, ux), s = outward;
    return { e: [sx + Math.cos(base + s * ang) * a, sy + Math.sin(base + s * ang) * a], h: [ex, ey] };
  }

  // ---------- the face ----------
  // eyes: open wide half narrow down happy sleep cry wink; brows: [lift, tilt] (negative lift raises them)
  const FACE = {
    neutral: { eyes: "open", brows: [0, 0], mouth: "smile" },
    smile: { eyes: "open", brows: [-6, -3], mouth: "grin", blush: true },
    happy: { eyes: "happy", brows: [-8, -4], mouth: "grin", blush: true },
    laugh: { eyes: "happy", brows: [-12, -4], mouth: "laugh", blush: true },
    proud: { eyes: "happy", brows: [-14, -2], mouth: "smirk", blush: true, tilt: -0.45 },
    // hot and suffering (line 1): droopy eyes, heavy brows, the mouth open and panting under a frown, sweat; hot2 is
    // the same face on the out-breath (the film alternates them so he pants)
    hot: { eyes: "half", brows: [24, -13], mouth: "gasp", sweat: 3, flush: true },
    hot2: { eyes: "half", brows: [24, -13], mouth: "gasp2", sweat: 3, flush: true },
    pant: { eyes: "half", brows: [-2, -16], mouth: "pant", sweat: 3, flush: true },
    sweat: { eyes: "open", brows: [-8, -14], mouth: "wavy", sweat: 2 },
    surprised: { eyes: "wide", brows: [-30, -6], mouth: "o", pupil: 10 },
    shock: { eyes: "wide", brows: [-28, -8], mouth: "o", pupil: 9 },
    relief: { eyes: "sleep", brows: [-8, -10], mouth: "smile", blush: true },
    lookup: { eyes: "open", brows: [-24, -6], mouth: "smallo", look: [0.15, -0.95], tilt: -1 },
    wonder: { eyes: "wide", brows: [-30, -4], mouth: "smallo", look: [0.1, -0.95], tilt: -1, pupil: 10 },
    explain: { eyes: "open", brows: [-14, -2], mouth: "talkA" },
    nod: { eyes: "happy", brows: [-6, -3], mouth: "grin", tilt: 0.85, blush: true },
    think: { eyes: "open", brows: [-12, 0], mouth: "side", look: [0.6, -0.7], odd: "think" },
    confused: { eyes: "open", brows: [-14, 0], mouth: "wavy", odd: "confused" },
    worry: { eyes: "open", brows: [-10, -16], mouth: "frown" },
    sleep: { eyes: "sleep", brows: [0, -2], mouth: "smallo" },
  };
  const FACES = Object.keys(FACE);

  function drawEye(c, x, y, s, kind, look, pr, blink, which, skin) {
    const rx = 34 * s, ry = 44 * s;
    if (blink && !["happy", "sleep", "cry"].includes(kind)) kind = "shut";
    if (kind === "happy") { curve(c, [x - rx, y + 8], [x, y - ry * 1.2], [x + rx, y + 8], 9); return; }
    if (kind === "sleep" || kind === "shut") { curve(c, [x - rx, y - 2], [x, y + ry * 0.8], [x + rx, y - 2], 9); return; }
    const k = kind === "wide" ? 1.16 : 1;
    ell(c, x, y, rx * k, ry * k); fillStroke(c, "#fbf8f2", 7);
    const px = x + look[0] * 13, py = y + look[1] * 15 + (kind === "down" ? 12 : 0), r = (pr || 15) * (kind === "wide" ? 0.95 : 1);
    c.save(); ell(c, x, y, rx * k - 2, ry * k - 2); c.clip();
    ell(c, px, py, r, r * 1.08); fillStroke(c, "#1b1310");
    ell(c, px - r * 0.35, py - r * 0.4, r * 0.32, r * 0.32); fillStroke(c, "#ffffff");
    if (kind === "half" || kind === "narrow" || kind === "down") {
      const cover = kind === "half" ? 0.46 : kind === "narrow" ? 0.42 : 0.38;
      c.fillStyle = skin; c.fillRect(x - rx - 6, y - ry - 6, rx * 2 + 12, ry * 2 * cover + 6);
    }
    c.restore();
    if (kind === "half" || kind === "narrow" || kind === "down") {
      const cover = kind === "half" ? 0.46 : kind === "narrow" ? 0.42 : 0.38, ly = y - ry + ry * 2 * cover;
      curve(c, [x - rx * 0.98, ly + 2], [x, ly + (kind === "half" ? 7 : 0)], [x + rx * 0.98, ly + 2], 8);
      ell(c, x, y, rx, ry); fillStroke(c, null, 7);
    }
  }
  function drawMouth(c, mx, my, kind) {
    switch (kind) {
      case "smile": curve(c, [mx - 44, my - 6], [mx, my + 30], [mx + 44, my - 6], 8); break;
      case "smirk": curve(c, [mx - 44, my + 2], [mx + 4, my + 26], [mx + 50, my - 14], 8); break;
      case "side": line(c, [[mx + 4, my + 6], [mx + 44, my + 2]], 8); break;
      case "frown": curve(c, [mx - 40, my + 18], [mx, my - 16], [mx + 40, my + 18], 8); break;
      case "wavy": { c.beginPath(); c.moveTo(mx - 46, my + 6); for (let i = 1; i <= 6; i++) c.lineTo(mx - 46 + i * 15.3, my + 6 + (i % 2 ? -9 : 9)); c.lineWidth = 7; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); break; }
      case "smallo": ell(c, mx, my + 8, 13, 15); fillStroke(c, "#5a1f1c", 6); break;
      case "o": { ell(c, mx, my + 12, 28, 36); fillStroke(c, "#5a1f1c"); c.save(); ell(c, mx, my + 12, 28, 36); c.clip(); ell(c, mx, my + 12 + 27, 22, 17); fillStroke(c, "#e0716b"); c.restore(); ell(c, mx, my + 12, 28, 36); fillStroke(c, null, 7); break; }
      case "talkA": { c.beginPath(); c.moveTo(mx - 40, my); c.quadraticCurveTo(mx, my + 40, mx + 40, my); c.closePath(); fillStroke(c, "#5a1f1c", 7); break; }
      case "pant": {
        // a tired open mouth with the tongue showing (hot)
        c.beginPath(); c.moveTo(mx - 38, my - 2); c.quadraticCurveTo(mx, my - 12, mx + 38, my - 2); c.quadraticCurveTo(mx + 34, my + 44, mx, my + 46); c.quadraticCurveTo(mx - 34, my + 44, mx - 38, my - 2); c.closePath();
        fillStroke(c, "#5a1f1c"); c.save(); c.clip(); ell(c, mx + 4, my + 44, 24, 18); fillStroke(c, "#e0716b"); c.restore();
        c.beginPath(); c.moveTo(mx - 38, my - 2); c.quadraticCurveTo(mx, my - 12, mx + 38, my - 2); c.quadraticCurveTo(mx + 34, my + 44, mx, my + 46); c.quadraticCurveTo(mx - 34, my + 44, mx - 38, my - 2); c.closePath(); fillStroke(c, null, 7);
        break;
      }
      case "gasp": case "gasp2": {
        // panting in the heat, never a smile: the mouth open under an arched (frowning) top edge; on the in-breath
        // (gasp) it is wide and the tongue hangs over the lip, on the out-breath (gasp2) smaller, the tongue inside
        const big = kind === "gasp", w = big ? 44 : 32, top = big ? my - 30 : my - 8, low = big ? my + 30 : my + 26, bot = big ? my + 56 : my + 40;
        const path = () => { c.beginPath(); c.moveTo(mx - w, low); c.quadraticCurveTo(mx, top, mx + w, low); c.quadraticCurveTo(mx, bot, mx - w, low); c.closePath(); };
        path(); fillStroke(c, "#5a1f1c"); c.save(); c.clip(); ell(c, mx + 3, low + 10, w * 0.6, big ? 15 : 11); fillStroke(c, "#e0716b"); c.restore();
        path(); fillStroke(c, null, 7);
        if (big) { c.save(); c.beginPath(); c.moveTo(mx - 20, bot - 12); c.quadraticCurveTo(mx - 22, bot + 22, mx + 3, bot + 24); c.quadraticCurveTo(mx + 26, bot + 22, mx + 24, bot - 12); c.closePath(); fillStroke(c, "#e0716b", 6); curve(c, [mx + 2, bot - 6], [mx + 3, bot + 6], [mx + 2, bot + 14], 3.5, "rgba(120,40,40,0.55)"); c.restore(); }
        break;
      }
      case "grin": case "laugh": {
        const w = kind === "laugh" ? 60 : 52, h = kind === "laugh" ? 62 : 42, top = my - 10;
        const path = () => { c.beginPath(); c.moveTo(mx - w, top); c.lineTo(mx + w, top); c.quadraticCurveTo(mx + w * 0.9, top + h * 1.3, mx, top + h * 1.2); c.quadraticCurveTo(mx - w * 0.9, top + h * 1.3, mx - w, top); c.closePath(); };
        path(); fillStroke(c, "#5a1f1c");
        c.save(); c.clip(); c.fillStyle = "#fbf8f2"; c.fillRect(mx - w, top - 2, w * 2, 15); ell(c, mx, top + h * 1.15, w * 0.6, h * 0.42); fillStroke(c, "#e0716b"); c.restore();
        path(); fillStroke(c, null, 7); break;
      }
    }
  }
  function drop(c, x, y, s, col) {
    c.beginPath(); c.moveTo(x, y - 22 * s); c.bezierCurveTo(x + 14 * s, y - 4 * s, x + 13 * s, y + 12 * s, x, y + 12 * s); c.bezierCurveTo(x - 13 * s, y + 12 * s, x - 14 * s, y - 4 * s, x, y - 22 * s);
    fillStroke(c, col || "#8fd0f2", 4.5 * s); ell(c, x - 4 * s, y + 2 * s, 3 * s, 4.5 * s); fillStroke(c, "#ffffff");
  }

  // ---------- hands: a mitten with a clear thumb ----------
  // e = elbow, h = the hand's centre; the fingers point along e->h; the thumb sits on the side toward the body's middle
  function drawHand(c, e, h, kind, skin, sideHint) {
    const a = Math.atan2(h[1] - e[1], h[0] - e[0]);
    const towardMid = (300 - h[0]) * -Math.sin(a) + (sideHint || 0) * 0.001;
    const sy = towardMid >= 0 ? 1 : -1;
    c.save(); c.translate(h[0], h[1]); c.rotate(a);
    const lw = 5.5;
    // the thumb: a short capsule out of the palm's side, angled forward, drawn first so the palm covers its root
    const thumb = (bx, by, ang, len, hw) => {
      c.save(); c.translate(bx, by); c.rotate(ang); c.beginPath(); c.roundRect(-hw, -hw, len + hw, hw * 2, hw); fillStroke(c, skin, lw); c.restore();
    };
    if (kind === "point") {
      // a fist with the index finger out and the thumb along its top
      c.beginPath(); c.roundRect(6, -7.5, 46, 15, 7.5); fillStroke(c, skin, lw);
      ell(c, 0, 0, 21, 20); fillStroke(c, skin, lw);
      thumb(-6, sy * 12, sy * 0.4, 27, 8.5);
      curve(c, [8, -sy * 9], [15, 0], [8, sy * 9], 3.5, "rgba(36,26,21,0.55)");
    } else if (kind === "open") {
      // an open palm: the mitten a little longer, two finger lines, the thumb well out to the side
      thumb(-6, sy * 12, sy * 1.2, 31, 8.5);
      c.beginPath(); c.roundRect(-18, -19, 52, 38, 17); fillStroke(c, skin, lw);
      for (const k of [-6.5, 6.5]) line(c, [[21, k], [33, k]], 3.5, "rgba(36,26,21,0.6)");
    } else {
      // the mitten: the thumb out of the inner side, then the palm
      thumb(-2, sy * 9, sy * 1.05, 31, 8.5);
      ell(c, 6, 0, 22, 18.5); fillStroke(c, skin, lw);
    }
    c.restore();
  }

  // ---------- poses: hand targets in design units (L = the screen-left arm, R = the screen-right arm) ----------
  function poseHands(pose, P, t, S) {
    const { hy, R, x0, x1, bottom, kid } = P;
    const sw = S.walk == null ? 0 : Math.sin(S.walk * Math.PI * 2);
    const k = S.k == null ? 1 : S.k;          // gesture progress 0..1 (the film moves it; the stills hold it)
    const low = bottom - (kid ? 64 : 110);    // a hanging hand, a little bent at the elbow
    switch (pose) {
      case "walk": return { L: [x0 - 20 + sw * 10, low - sw * 40], R: [x1 + 20 - sw * 10, low + sw * 40] };
      case "run": return { L: [110 + sw * 30, 600 - sw * 90], R: [490 - sw * 30, 600 + sw * 90] };
      case "wipe": return { L: [x0 - 24, low], R: [438 + Math.sin(t * 9) * 8, hy - R * 0.3 + Math.cos(t * 9) * 16], front: true, hands: { R: "mitten" } };
      case "fan": return { L: [x0 - 24, low], R: [470 + Math.sin(t * 14) * 18, hy + 10], front: true, hands: { R: "open" } };
      case "point": {
        // side "l": the screen-left hand points (up and to the left by default)
        if (S.side === "l") { const aim = S.aim || [44, hy - R * 0.9]; return { L: aim, R: [x1 + 18, low - 10], hands: { L: "point" } }; }
        const aim = S.aim || [556, hy - R * 0.9]; return { L: [x0 - 18, low - 10], R: aim, hands: { R: "point" } };
      }
      case "explain": {
        // one hand goes down, one goes up (the air in the shafts): L rises, R sinks as k goes 0 -> 1
        const up = [x0 - 52, hy + R * 0.55 - (R * 1.05) * k], down = [x1 + 44, hy + R * 0.55 + (bottom - 40 - hy - R * 0.55) * k];
        return { L: up, R: down, hands: { L: "open", R: "open" } };
      }
      case "shrug": return { L: [86, 520], R: [514, 520], hands: { L: "open", R: "open" } };
      case "cheer": return { L: [118, 150 + Math.sin(t * 12) * 12], R: [482, 150 - Math.sin(t * 12) * 12], hands: { L: "open", R: "open" } };
      case "hips": return { L: [x0 + 50, bottom - 170], R: [x1 - 50, bottom - 170] };
      case "hang": return { L: [x0 - 24, low], R: [536, hy - R * 0.62], hands: { R: "mitten" } };
      case "sit": return { L: [148, bottom - 34], R: [452, bottom - 34], front: true };
      case "lie": return { L: [214, P.top + 150], R: [386, P.top + 150], front: true };
      default: return { L: [x0 - 24, low], R: [x1 + 24, low] };
    }
  }

  // ---------- headwear ----------
  // the ghutra (plain white, no igal) behind the head: its two tails fall to the shoulders; the wind lifts the
  // tail on the side it blows to
  function ghutraBack(c, L, hx, hy, R, W) {
    const base = L.headColor, bottom = hy + R + 66;
    const fl = (side) => {                      // a tail's tip moves with the wind: the one downwind flies out
      const down = side === W.dir, ph = W.ph + (side > 0 ? 0 : 1.7);
      return down ? [W.dir * W.s * (92 + 30 * Math.sin(ph)), -W.s * (58 + 26 * Math.sin(ph * 1.3 + 0.6))]
        : [W.dir * W.s * (26 + 8 * Math.sin(ph)), -W.s * (8 + 6 * Math.sin(ph * 1.2))];
    };
    const tl = fl(-1), tr = fl(1);
    const P = new Path2D();
    P.moveTo(hx - R * 0.99, hy - 18);
    P.bezierCurveTo(hx - R * 1.08, hy + R * 0.45, hx - R * 1.2 + tl[0] * 0.5, hy + R * 0.95 + tl[1] * 0.5, hx - R * 1.1 + tl[0], bottom + tl[1]);
    P.quadraticCurveTo(hx - R * 0.8 + tl[0] * 0.6, bottom + 22 + tl[1] * 0.6, hx - R * 0.4, bottom + 6);
    P.lineTo(hx + R * 0.4, bottom + 6);
    P.quadraticCurveTo(hx + R * 0.8 + tr[0] * 0.6, bottom + 22 + tr[1] * 0.6, hx + R * 1.1 + tr[0], bottom + tr[1]);
    P.bezierCurveTo(hx + R * 1.2 + tr[0] * 0.5, hy + R * 0.95 + tr[1] * 0.5, hx + R * 1.08, hy + R * 0.45, hx + R * 0.99, hy - 18);
    P.arc(hx, hy - 10, R * 1.04, -0.08, Math.PI + 0.08, true);
    P.closePath();
    c.fillStyle = base; c.fill(P);
    c.save(); c.clip(P);
    const g = c.createLinearGradient(hx - R * 1.2, 0, hx + R * 1.2, 0); g.addColorStop(0, "rgba(150,140,125,0.20)"); g.addColorStop(0.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(150,140,125,0.20)");
    c.fillStyle = g; c.fillRect(hx - R * 1.4, hy - R * 1.2, R * 2.8, R * 2.6); c.restore();
    c.lineWidth = 8; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(P);
    const fold = "rgba(120,110,95,0.42)";
    curve(c, [hx - R * 1.02, hy + 40], [hx - R * 1.16 + tl[0] * 0.4, hy + R * 0.8], [hx - R * 0.98 + tl[0] * 0.8, bottom - 4 + tl[1] * 0.8], 4, fold);
    curve(c, [hx + R * 1.02, hy + 40], [hx + R * 1.16 + tr[0] * 0.4, hy + R * 0.8], [hx + R * 0.98 + tr[0] * 0.8, bottom - 4 + tr[1] * 0.8], 4, fold);
    return P;
  }
  // the ghutra over the crown: a soft rounded crown and a gentle fold at the middle (no notch, no dark shape)
  function ghutraTop(c, L, hx, hy, R, turn) {
    const px = hx + turn * 26;
    const P = new Path2D();
    P.moveTo(hx - R * 1.05, hy - 6);
    P.arc(hx, hy - 6, R * 1.05, Math.PI + 0.04, -0.04);
    P.lineTo(hx + R * 1.05, hy - 6);
    P.quadraticCurveTo(hx + R * 0.8, hy - R * 0.62, px, hy - R * 0.64);
    P.quadraticCurveTo(hx - R * 0.8, hy - R * 0.62, hx - R * 1.05, hy - 6);
    P.closePath();
    c.fillStyle = L.headColor; c.fill(P);
    c.save(); c.clip(P);
    const g = c.createLinearGradient(0, hy - R * 1.1, 0, hy - R * 0.4); g.addColorStop(0, "rgba(255,255,255,0.0)"); g.addColorStop(1, "rgba(150,140,125,0.16)");
    c.fillStyle = g; c.fillRect(hx - R * 1.2, hy - R * 1.2, R * 2.4, R); c.restore();
    c.lineWidth = 8; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(P);
    const fold = "rgba(120,110,95,0.42)";
    curve(c, [hx - R * 0.62, hy - R * 0.9], [hx - R * 0.22, hy - R * 0.74], [px - R * 0.06, hy - R * 0.64], 4, fold);
    curve(c, [hx + R * 0.62, hy - R * 0.9], [hx + R * 0.22, hy - R * 0.74], [px + R * 0.06, hy - R * 0.64], 4, fold);
    return P;
  }
  // the gahfiya: a white skull cap with a fine stitched pattern; the wind can nudge it
  function gahfiya(c, L, hx, hy, R, tilt) {
    c.save(); c.translate(hx, hy - R * 0.5); c.rotate(tilt || 0); c.translate(-hx, -(hy - R * 0.5));
    const P = new Path2D();
    P.moveTo(hx - R * 0.97, hy - R * 0.30);
    P.bezierCurveTo(hx - R * 0.93, hy - R * 1.20, hx + R * 0.93, hy - R * 1.20, hx + R * 0.97, hy - R * 0.30);
    P.quadraticCurveTo(hx, hy - R * 0.46, hx - R * 0.97, hy - R * 0.30);
    P.closePath();
    c.fillStyle = L.headColor; c.fill(P);
    c.save(); c.clip(P);
    c.fillStyle = "rgba(140,135,125,0.30)";
    for (let row = 0; row < 7; row++) {
      const y = hy - R * 1.02 + row * R * 0.11;
      for (let x = hx - R; x < hx + R; x += R * 0.12) { ell(c, x + (row % 2) * R * 0.06, y, 3.2, 3.2); c.fill(); }
    }
    c.fillStyle = "rgba(150,140,125,0.18)"; c.fillRect(hx - R, hy - R * 0.5, R * 2, R * 0.25);
    c.restore();
    c.lineWidth = 8; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(P);
    curve(c, [hx - R * 0.9, hy - R * 0.42], [hx, hy - R * 0.56], [hx + R * 0.9, hy - R * 0.42], 4, "rgba(120,110,95,0.5)");
    c.restore();
    return P;
  }

  // ---------- the whole figure ----------
  function geometry(L, S) {
    const kid = L.age === "kid";
    const pose = S.pose || "stand";
    const sit = pose === "sit", lie = pose === "lie";
    const bob = S.walk != null ? Math.abs(Math.sin(S.walk * Math.PI * 2)) * -14 : 0;
    // sitting cross-legged: the whole body drops so the folded legs sit at the bottom of the picture
    const drop = sit ? (kid ? 250 : 290) : 0;
    const hx = 300, hy = (kid ? 300 : 235) + bob + drop, R = kid ? 175 : 165;
    const wide = L.build === "wide" ? 1.12 : L.build === "slim" ? 0.94 : 1;
    const top = hy + R * 0.82, bottom = sit ? 930 : (kid ? 790 : 812), x0 = 300 - 145 * wide, x1 = 300 + 145 * wide;
    return { kid, sit, lie, hx, hy, R, wide, top, bottom, x0, x1, footY: 966 };
  }

  function drawFigure(c, n, L, S, t) {
    const P = geometry(L, S), { kid, sit, lie, hx, R, wide, top, x0, x1 } = P;
    let { hy, bottom } = P;
    const F = FACE[S.face] || FACE.neutral;
    const W = Object.assign({ s: 0, dir: 1, ph: 0 }, S.wind || {}); W.ph = (W.ph || 0) + t * 9.5;
    const tilt = S.tilt != null ? S.tilt : (F.tilt || 0);     // -1 looks up, +1 looks down (a nod)
    const walk = S.walk, sw = walk == null ? 0 : Math.sin(walk * Math.PI * 2), run = S.pose === "run";

    // the bed (only when lying): the pillow behind the head
    if (lie) {
      c.save(); c.beginPath(); c.roundRect(hx - R * 1.25, hy - R * 1.05, R * 2.5, R * 1.5, 60); fillStroke(c, "#efe6d4", 8);
      curve(c, [hx - R * 1.0, hy - R * 0.8], [hx, hy - R * 0.95], [hx + R * 1.0, hy - R * 0.8], 4, "rgba(120,105,85,0.4)"); c.restore();
      nRect(n, hx - R * 1.25, hy - R * 1.05, R * 2.5, R * 1.5, 0.35);
    }

    // legs and feet (sitting cross-legged: the thobe covers the folded legs; the feet peek out in front, below)
    if (sit) {
      // nothing behind the robe
    } else if (!lie) {
      const legY0 = bottom - 12, footY = P.footY;
      const lift = (k) => walk == null ? 0 : Math.max(0, k * sw) * (run ? 70 : 34);
      for (const [k, lx] of [[1, 262], [-1, 338]]) {
        const fy = footY - lift(k), fx = lx + (k > 0 ? -6 : 6) - (walk == null ? 0 : k * sw * (run ? 26 : 8));
        line(c, [[lx, legY0], [lx + (fy < footY - 4 ? (k > 0 ? -16 : 16) : 0), (legY0 + fy) / 2], [fx, fy]], 13);
        ell(c, fx + (k > 0 ? -12 : 12), fy + 4, 33, 15, k > 0 ? -0.06 : 0.06); fillStroke(c, "#1c1512");
      }
    }

    // arms behind or in front of the body
    const hands = poseHands(S.pose || "stand", P, t, S);
    const shL = [x0 + 16, top + 50], shR = [x1 - 16, top + 50];
    const armLen = kid ? [132, 128] : [152, 148];
    const armsDraw = () => {
      for (const [sh, hd, which] of [[shL, hands.L, "L"], [shR, hands.R, "R"]]) {
        const a1 = ik(sh[0], sh[1], hd[0], hd[1], armLen[0], armLen[1], 1), a2 = ik(sh[0], sh[1], hd[0], hd[1], armLen[0], armLen[1], -1);
        const s = Math.abs(a1.e[0] - 300) + 0.3 * a1.e[1] >= Math.abs(a2.e[0] - 300) + 0.3 * a2.e[1] ? a1 : a2;
        line(c, [sh, s.e, s.h], 12);
        if (which === "R" && S.hold === "cloth") drawCloth(c, s.h, t, W);   // the hand holds the cloth's top edge
        const kind = (hands.hands && hands.hands[which]) || "mitten";
        drawHand(c, s.e, s.h, kind, L.skin, which === "L" ? 1 : -1);
      }
    };

    // the robe (the thobe); the hem ripples in the wind; sitting, it spreads over the knees
    const rs = 92 * wide, rb = 44, rp = new Path2D();
    const fl = sit ? 300 - 95 - x0 : 12;                       // how far the hem flares past the shoulders
    const hemShift = W.s * W.dir * (10 + 6 * Math.sin(W.ph * 0.8));
    const mid = sit ? top + rs + 40 : (top + bottom) / 2 + 40;
    rp.moveTo(x0 + rs, top); rp.lineTo(x1 - rs, top); rp.quadraticCurveTo(x1, top, x1, top + rs);
    rp.quadraticCurveTo(x1 + fl * (sit ? 0.55 : 1) + (wide > 1 ? 26 : 0) + hemShift * 0.5, mid, x1 + fl + hemShift, bottom - rb);
    rp.quadraticCurveTo(x1 + fl + hemShift, bottom, x1 + fl - rb + hemShift, bottom);
    if (W.s > 0.01) {
      const n0 = 5, xa = x1 + fl - rb + hemShift, xb = x0 - fl + rb + hemShift;
      for (let i = 1; i <= n0; i++) {
        const u = i / n0, x = xa + (xb - xa) * u, xm = xa + (xb - xa) * (u - 0.5 / n0);
        const amp = W.s * 11 * Math.sin(W.ph * 1.4 + i * 1.9);
        rp.quadraticCurveTo(xm, bottom + amp, x, bottom + (i === n0 ? 0 : amp * 0.3));
      }
    } else rp.lineTo(x0 - fl + rb, bottom);
    rp.quadraticCurveTo(x0 - fl + hemShift, bottom, x0 - fl + hemShift, bottom - rb);
    rp.quadraticCurveTo(x0 - fl * (sit ? 0.55 : 1) - (wide > 1 ? 26 : 0) + hemShift * 0.5, mid, x0, top + rs); rp.quadraticCurveTo(x0, top, x0 + rs, top); rp.closePath();
    c.save();
    c.fillStyle = L.color; c.fill(rp);
    c.save(); c.clip(rp);
    const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, "rgba(255,255,255,0.10)"); g.addColorStop(0.55, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(60,40,30,0.12)");
    c.fillStyle = g; c.fillRect(0, 0, DW, DH);
    const ink = "rgba(110,100,90,0.35)", turn = S.turn || 0;
    line(c, [[300 + turn * 20, top + 4], [300 + turn * 20, top + 150]], 5, ink);
    for (const y of [top + 60, top + 110]) { ell(c, 300 + turn * 20 + 10, y, 6, 6); fillStroke(c, ink); }
    curve(c, [x0 + 60, bottom - 120], [x0 + 50 + hemShift * 0.4, bottom - 50], [x0 + 70 + hemShift, bottom - 8], 4, ink);
    curve(c, [x1 - 70, bottom - 140], [x1 - 60 + hemShift * 0.4, bottom - 60], [x1 - 78 + hemShift, bottom - 8], 4, ink);
    if (sit) { curve(c, [120, bottom - 70], [300, bottom - 120], [480, bottom - 70], 4, ink); curve(c, [180, bottom - 20], [300, bottom - 70], [420, bottom - 20], 4, ink); }
    c.restore();
    c.lineWidth = 8; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(rp);
    c.restore();
    c.beginPath(); c.ellipse(300 + (S.turn || 0) * 20, top + 8, 52, 18, 0, 0, Math.PI); fillStroke(c, null, 5, "rgba(110,100,90,0.6)");
    nCylinder(n, rp, x0 - fl - 10, x1 + fl + 10, 0.62);
    if (sit) for (const k of [-1, 1]) { ell(c, 300 + k * 62, bottom + 22, 34, 15, k * 0.12); fillStroke(c, "#1c1512"); }

    // the blanket over a sleeper (from the chest down)
    if (lie) {
      const bt = top + 70, bp = new Path2D();
      bp.moveTo(x0 - 40, bt + 10); bp.quadraticCurveTo(300, bt - 18, x1 + 40, bt + 10); bp.lineTo(x1 + 52, 990); bp.lineTo(x0 - 52, 990); bp.closePath();
      c.fillStyle = "#2c4a6b"; c.fill(bp);
      c.save(); c.clip(bp);
      for (let y = bt + 40; y < 1000; y += 64) { c.fillStyle = "#e8dcc2"; c.fillRect(0, y, DW, 8); c.fillStyle = "#c9a24e"; c.fillRect(0, y + 16, DW, 4); }
      for (let x = x0 - 30; x < x1 + 40; x += 44) for (let y = bt + 80; y < 990; y += 128) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y + 14); c.lineTo(x, y + 28); c.lineTo(x - 14, y + 14); c.closePath(); c.fillStyle = "rgba(232,220,194,0.55)"; c.fill(); }
      c.restore();
      c.lineWidth = 8; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(bp);
      curve(c, [x0 - 10, bt + 26], [300, bt + 6], [x1 + 10, bt + 26], 5, "rgba(40,20,15,0.35)");
      nCylinder(n, bp, x0 - 60, x1 + 60, 0.4);
    }

    if (!hands.front) armsDraw();

    // headwear behind the head
    const W2 = { s: W.s, dir: W.dir, ph: W.ph };
    let backPath = null;
    if (L.head === "ghutra") { backPath = ghutraBack(c, L, hx, hy, R, W2); nSoftCloth(n, backPath, hx, R * 1.25, 0.55); }
    // ears
    if (L.head === "gahfiya" || L.head === "none") for (const sx of [-1, 1]) { ell(c, hx + sx * R * 0.98, hy + 18, 26, 34); fillStroke(c, L.skin, 7); }
    // the head (a nod or a look up moves the features; the head stays round)
    ell(c, hx, hy, R, R); fillStroke(c, L.skin);
    c.save(); ell(c, hx, hy, R, R); c.clip();
    const rg = c.createRadialGradient(hx - R * 0.35, hy - R * 0.4, R * 0.1, hx, hy, R * 1.15);
    rg.addColorStop(0, "rgba(255,255,255,0.14)"); rg.addColorStop(0.7, "rgba(255,255,255,0)"); rg.addColorStop(1, "rgba(150,100,70,0.20)");
    c.fillStyle = rg; c.fillRect(0, 0, DW, DH); c.restore();
    ell(c, hx, hy, R, R); fillStroke(c, null, 9);
    nSphere(n, hx, hy, R, 0.85);

    // the face
    const fx = hx + (S.turn || 0) * 40, fy = tilt * 20;     // features shift: up to look up, down to nod
    const look = S.look || F.look || [(S.turn || 0) * 0.8, 0.05];
    if (L.age === "old") {
      for (const sx of [-1, 1]) curve(c, [fx + sx * 100, hy + 40 + fy], [fx + sx * 112, hy + 60 + fy], [fx + sx * 100, hy + 80 + fy], 4, "rgba(80,50,40,0.45)");
      for (const sx of [-1, 1]) curve(c, [fx + sx * 92, hy - 12 + fy], [fx + sx * 104, hy - 4 + fy], [fx + sx * 96, hy + 8 + fy], 3.5, "rgba(80,50,40,0.35)");
    }
    if (F.flush) for (const sx of [-1, 1]) { ell(c, fx + sx * 96, hy + 52 + fy, 30, 17); c.fillStyle = "rgba(230,90,70,0.34)"; c.fill(); }
    if (L.beard && L.beard !== "none") drawBeard(c, L.beard, hx, hy + fy * 0.5, R, fx, L.beardColor);
    const ey = hy - 6 + fy;
    drawEye(c, fx - 58, ey, 1, F.eyes, look, F.pupil, S.blink, 0, L.skin); drawEye(c, fx + 58, ey, 1, F.eyes, look, F.pupil, S.blink, 1, L.skin);
    const by = ey - 66;
    for (const sx of [-1, 1]) {
      const lift = F.brows[0] || 0, tl = F.brows[1] || 0, bx = fx + sx * 58;
      const inner = [bx - sx * 26, by + lift + tl * 0.9], outer = [bx + sx * 30, by + lift - tl * 0.4];
      if (F.odd === "think" && sx > 0) { inner[1] = by - 24; outer[1] = by - 30; }
      if (F.odd === "confused") { if (sx < 0) { inner[1] = by - 24; outer[1] = by - 30; } else { inner[1] = by + 6; outer[1] = by + 6; } }
      if (L.brows) { line(c, [inner, outer], 17); line(c, [inner, outer], 9, L.brows); }
      else line(c, [inner, outer], 12, INK);
    }
    curve(c, [fx + 6, hy + 22 + fy], [fx + 26, hy + 52 + fy], [fx - 2, hy + 60 + fy], 6, "rgba(36,26,21,0.75)");
    const my = hy + 104 + fy;
    if (L.moustache && L.beard !== "full") drawMoustache(c, fx, my, L.beardColor);
    drawMouth(c, fx, my, F.mouth);
    if (L.moustache && L.beard === "full") drawMoustache(c, fx, my, L.beardColor);
    const nDrops = S.sweat != null ? S.sweat : (F.sweat || 0);
    // dropT (0..1, optional): the drop on the left temple slides down the cheek and a new one forms (the film's heat)
    const dT = S.dropT == null ? 0 : S.dropT, dA = S.dropT == null ? 1 : Math.min(1, dT * 6) * Math.min(1, (1 - dT) * 5);
    if (nDrops > 0) { drop(c, fx + 112, hy - 70 + fy, 1.1); if (nDrops > 1) { c.save(); c.globalAlpha = dA; drop(c, fx - 122 + dT * 14, hy - 34 + fy + dT * 96, 0.85 + dT * 0.15); c.restore(); } if (nDrops > 2) drop(c, fx + 132, hy + 30 + fy, 0.7); }
    if (F.blush) for (const sx of [-1, 1]) { ell(c, fx + sx * 96, hy + 56 + fy, 24, 14); c.fillStyle = "rgba(240,120,110,0.26)"; c.fill(); }

    // headwear on top
    if (L.head === "ghutra") { const tp = ghutraTop(c, L, hx, hy, R, S.turn || 0); nSoftCloth(n, tp, hx, R * 1.1, 0.6); }
    else if (L.head === "gahfiya") { const capTilt = W.s * 0.07 * Math.sin(W.ph * 1.1) + tilt * -0.05; const cp = gahfiya(c, L, hx, hy, R, capTilt); nSoftCloth(n, cp, hx, R, 0.6); }

    if (hands.front) armsDraw();
  }

  function drawBeard(c, kind, hx, hy, R, fx, col) {
    const full = kind === "full";
    const down = full ? 62 : 16, inner = full ? 66 : 92;
    c.beginPath();
    c.moveTo(hx - R * 0.97, hy + (full ? 0 : 24));
    c.quadraticCurveTo(hx - R * 0.98, hy + R * 0.9 + down * 0.5, hx, hy + R + down);
    c.quadraticCurveTo(hx + R * 0.98, hy + R * 0.9 + down * 0.5, hx + R * 0.97, hy + (full ? 0 : 24));
    c.quadraticCurveTo(hx + R * 0.82, hy + inner + 10, fx + 60, hy + inner + 12);
    c.quadraticCurveTo(fx, hy + inner + (full ? -6 : 0), fx - 60, hy + inner + 12);
    c.quadraticCurveTo(hx - R * 0.82, hy + inner + 10, hx - R * 0.97, hy + (full ? 0 : 24));
    c.closePath();
    fillStroke(c, col, 7);
    if (full) for (const [a, b] of [[-70, 150], [-20, 180], [40, 168], [86, 132]]) curve(c, [fx + a, hy + b], [fx + a + 8, hy + b + 18], [fx + a + 2, hy + b + 34], 3.5, "rgba(120,110,100,0.45)");
  }
  function drawMoustache(c, fx, my, col) {
    c.beginPath(); c.moveTo(fx - 64, my - 4); c.quadraticCurveTo(fx - 40, my - 34, fx, my - 24); c.quadraticCurveTo(fx + 40, my - 34, fx + 64, my - 4);
    c.quadraticCurveTo(fx + 34, my - 12, fx, my - 10); c.quadraticCurveTo(fx - 34, my - 12, fx - 64, my - 4); c.closePath(); fillStroke(c, col, 6);
  }
  // a wet cloth hanging from the raised hand (line 8): it sways a little and drips
  function drawCloth(c, h, t, W) {
    const sway = 10 * Math.sin(t * 2.6) + W.s * 26 * Math.sin(W.ph * 0.9), len = 300, w = 120;
    const x0 = h[0] - w / 2, x1 = h[0] + w / 2, y0 = h[1] - 6, yb = y0 + len, P = new Path2D();
    P.moveTo(x0, y0); P.lineTo(x1, y0);
    P.quadraticCurveTo(x1 + 8 + sway * 0.4, y0 + len * 0.55, x1 + sway, yb);
    for (let i = 1; i <= 4; i++) { const u = i / 4, x = x1 + sway - w * u; P.quadraticCurveTo(x + w / 8, yb + (i % 2 ? 16 : -6), x, yb + (i === 4 ? 0 : 4)); }
    P.quadraticCurveTo(x0 - 8 + sway * 0.4, y0 + len * 0.55, x0, y0); P.closePath();
    c.fillStyle = "#cddde0"; c.fill(P);
    c.save(); c.clip(P); c.fillStyle = "rgba(70,110,130,0.22)"; for (let i = 0; i < 4; i++) { ell(c, h[0] - 30 + i * 22 + sway * 0.6, y0 + 160 + i * 34, 26, 40); c.fill(); }
    for (let i = 0; i < 3; i++) curve(c, [x0 + 28 + i * 32, y0 + 10], [x0 + 22 + i * 32 + sway * 0.3, y0 + len * 0.5], [x0 + 30 + i * 32 + sway * 0.8, yb - 6], 3.5, "rgba(80,100,110,0.45)");
    c.restore();
    c.lineWidth = 7; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(P);
    for (let i = 0; i < 3; i++) { const ph = ((t * 1.3 + i / 3) % 1); drop(c, x1 + sway - 24 - i * 36, yb + 24 + ph * 150, 0.85); }
  }

  // ---------- the normal map (tangent space: R = right, G = up, B = out of the picture) ----------
  let sphereSprite = null;
  function sphere() {
    if (sphereSprite) return sphereSprite;
    const s = document.createElement("canvas"); s.width = s.height = 128; const x = s.getContext("2d"), d = x.createImageData(128, 128);
    for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) {
      const u = (i + 0.5) / 64 - 1, v = (j + 0.5) / 64 - 1, r2 = u * u + v * v, k = (j * 128 + i) * 4;
      const nx = r2 < 1 ? u : u / Math.sqrt(r2), ny = r2 < 1 ? -v : -v / Math.sqrt(r2), nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      d.data[k] = Math.round((nx * 0.5 + 0.5) * 255); d.data[k + 1] = Math.round((ny * 0.5 + 0.5) * 255); d.data[k + 2] = Math.round((nz * 0.5 + 0.5) * 255); d.data[k + 3] = 255;
    }
    x.putImageData(d, 0, 0); sphereSprite = s; return s;
  }
  // a strength k (0..1) mixes the shape's normal with the flat one; drawn at a quarter of the colour's size
  function nPrep(n) { const x = n.getContext("2d"); x.setTransform(NW / DW, 0, 0, NH / DH, 0, 0); return x; }
  function nSphere(n, cx, cy, r, k) {
    const x = nPrep(n); x.save(); x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.clip();
    x.globalAlpha = k; x.drawImage(sphere(), cx - r, cy - r, 2 * r, 2 * r); x.restore();
  }
  function cylStops(g, k) {
    for (const u of [0, 0.15, 0.3, 0.5, 0.7, 0.85, 1]) {
      const nx = (u * 2 - 1) * 0.9 * k, nz = Math.sqrt(1 - nx * nx);
      g.addColorStop(u, `rgb(${Math.round((nx * 0.5 + 0.5) * 255)},128,${Math.round((nz * 0.5 + 0.5) * 255)})`);
    }
  }
  function nCylinder(n, path, xa, xb, k) {
    const x = nPrep(n), g = x.createLinearGradient(xa, 0, xb, 0); cylStops(g, k);
    x.save(); x.fillStyle = g; x.fill(path); x.restore();
  }
  function nSoftCloth(n, path, cx, r, k) {
    const x = nPrep(n), g = x.createLinearGradient(cx - r, 0, cx + r, 0); cylStops(g, k);
    x.save(); x.fillStyle = g; x.fill(path); x.restore();
  }
  function nRect(n, xa, ya, w, h, k) { const p = new Path2D(); p.roundRect(xa, ya, w, h, 40); nCylinder(n, p, xa, xa + w, k); }

  // ---------- a rig: one look, its two canvases, redrawn only when the state changes ----------
  function rig(lookIn) {
    const L = Object.assign({}, DEF, typeof lookIn === "string" ? LOOKS[lookIn] : lookIn || {});
    const canvas = document.createElement("canvas"); canvas.width = DW; canvas.height = DH;
    const normal = document.createElement("canvas"); normal.width = NW; normal.height = NH;
    const ctx = canvas.getContext("2d"), nctx = normal.getContext("2d");
    const H = 1.8 * (L.size || 1);
    let lastKey = "", res = 1;
    function draw(S, t) {
      S = S || {}; t = t || 0;
      const r = S.res || 1;
      if (r !== res) { res = r; canvas.width = Math.round(DW * r); canvas.height = Math.round(DH * r); lastKey = ""; }
      const blinkPh = (t + L.seed * 0.73) % 3.6;
      const st = Object.assign({}, S, { blink: S.blink != null ? S.blink : blinkPh < 0.11 });
      const moving = ["wipe", "fan", "cheer"].includes(st.pose) || (st.wind && st.wind.s > 0.01) || st.hold === "cloth";
      const animT = moving ? Math.round(t * 15) / 15 : 0;
      const key = JSON.stringify([st.pose, st.face, st.side, st.turn, st.look, st.tilt, st.walk == null ? null : Math.round(st.walk * 24) / 24, st.hold, st.blink, st.sweat, st.wind, st.aim, st.k, st.dropT == null ? null : Math.round(st.dropT * 30) / 30, animT, res]);
      if (key === lastKey) return false;
      lastKey = key;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(res, 0, 0, res, 0, 0);
      nctx.setTransform(1, 0, 0, 1, 0, 0); nctx.fillStyle = "rgb(128,128,255)"; nctx.fillRect(0, 0, NW, NH);
      drawFigure(ctx, normal, L, st, animT);
      return true;
    }
    const P = geometry(L, {});
    return { look: L, canvas, normal, draw, height: H, aspect: DW / DH, headY: H * (1 - P.hy / DH) - H * 0.016,
      headR: H * P.R / DH, name: L.name };
  }

  window.Cast = { rig, LOOKS, FACES, FACE, DW, DH, drop };
})();
/* English footer: the cast of look 2 (2D characters in a 3D world) of «ستايلات خام»: Salem and his grandfather drawn
 * in code in 07's stickman style (copied from «ستيكمان خام»'s people.js and changed), with the story's faces and poses
 * (hot, surprised, relieved, looking up, proud, explaining with both hands, smiling, asleep, sitting, lying), hands with
 * a thumb, wind on the ghutra tails and the thobe hem, and a normal map so the flat figure takes the scene's light. */
