/* «ستايلات خام» · world3d · core
 * Seeded numbers and noise, textures drawn in code (albedo + normal + roughness, no image files), the material patch
 * (world-space weathering, coral stone showing through plaster, rising damp, rain streaks, and the "zones" that dim the
 * sky light inside rooms), and geometry helpers (rounded boxes, walls with holes and arches, box-projected UVs, merge).
 * Nothing here reads the clock or Math.random: the same inputs give the same pixels.
 *   W3D.rng(seed) · W3D.fbm2 · W3D.tex(name) → {map, normalMap, roughnessMap, alphaMap?} · W3D.material(kind, opts)
 *   W3D.geo.roundBox / wall / box / cyl / mergeTo / boxUV · W3D.zones (the sky-light zones, shared by every material)
 */
(function () {
  "use strict";
  const T = THREE;
  const W3D = (window.W3D = window.W3D || {});

  // ---------------------------------------------------------------- numbers
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, u) => a + (b - a) * u;
  const ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash2(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  // value noise that tiles with period p (integer cells)
  function vnoise(x, y, p, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const x0 = ((xi % p) + p) % p, y0 = ((yi % p) + p) % p, x1 = (x0 + 1) % p, y1 = (y0 + 1) % p;
    const a = hash2(x0, y0, s), b = hash2(x1, y0, s), c = hash2(x0, y1, s), d = hash2(x1, y1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // tileable fbm on the unit square (u, v in 0..1), base frequency f0 cells
  function fbm2(u, v, f0, oct, s, gain) {
    gain = gain || 0.5; let a = 0.5, sum = 0, norm = 0, f = f0;
    for (let i = 0; i < oct; i++) { sum += a * vnoise(u * f, v * f, f, s + i * 31); norm += a; a *= gain; f *= 2; }
    return sum / norm;
  }
  // anisotropic tileable fbm (fx cells across, fy cells along)
  function fbmA(u, v, fx, fy, oct, s) {
    let a = 0.5, sum = 0, norm = 0;
    for (let i = 0; i < oct; i++) { const k = 1 << i; sum += a * vnoise2(u * fx * k, v * fy * k, fx * k, fy * k, s + i * 17); norm += a; a *= 0.5; }
    return sum / norm;
  }
  function vnoise2(x, y, px, py, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const x0 = ((xi % px) + px) % px, y0 = ((yi % py) + py) % py, x1 = (x0 + 1) % px, y1 = (y0 + 1) % py;
    const a = hash2(x0, y0, s), b = hash2(x1, y0, s), c = hash2(x0, y1, s), d = hash2(x1, y1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // tileable cellular noise: distance to the nearest and second-nearest jittered point (n cells), and the cell id
  function worley(u, v, n, s) {
    const x = u * n, y = v * n, xi = Math.floor(x), yi = Math.floor(y);
    let f1 = 9, f2 = 9, id = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const cx = xi + i, cy = yi + j, wx = ((cx % n) + n) % n, wy = ((cy % n) + n) % n;
      const px = cx + hash2(wx, wy, s), py = cy + hash2(wx, wy, s + 7);
      const d = Math.hypot(px - x, py - y);
      if (d < f1) { f2 = f1; f1 = d; id = hash2(wx, wy, s + 13); } else if (d < f2) f2 = d;
    }
    return [f1, f2, id];
  }
  const EASE = {
    linear: (t) => t,
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    outQuart: (t) => 1 - Math.pow(1 - t, 4),
    inOutQuint: (t) => (t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2),
  };
  Object.assign(W3D, { clamp, lerp, ss, rng, hash2, vnoise, fbm2, fbmA, worley, EASE });

  // ---------------------------------------------------------------- texture plumbing
  let MAXANISO = 8;
  W3D.setAniso = (n) => { MAXANISO = n; };
  function dataTex(data, w, h, srgb, rep) {
    const t = new T.DataTexture(data, w, h, T.RGBAFormat, T.UnsignedByteType);
    t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true;
    t.anisotropy = MAXANISO;
    if (rep) t.repeat.set(rep[0], rep[1]);
    t.needsUpdate = true;
    return t;
  }
  // height (mm, v-up rows) → tangent-space normal map; mmPerPx is the texel size in millimetres
  function normalFromHeight(H, w, h, mmPerPx, k) {
    k = k == null ? 1 : k;
    const out = new Uint8Array(w * h * 4), s = k / (2 * mmPerPx);
    for (let y = 0; y < h; y++) {
      const yu = ((y + 1) % h) * w, yd = ((y - 1 + h) % h) * w, yr = y * w;
      for (let x = 0; x < w; x++) {
        const xr = (x + 1) % w, xl = (x - 1 + w) % w;
        let nx = -(H[yr + xr] - H[yr + xl]) * s, ny = -(H[yu + x] - H[yd + x]) * s, nz = 1;
        const il = 1 / Math.hypot(nx, ny, nz); nx *= il; ny *= il; nz *= il;
        const o = (yr + x) * 4;
        out[o] = (nx * 0.5 + 0.5) * 255; out[o + 1] = (ny * 0.5 + 0.5) * 255; out[o + 2] = (nz * 0.5 + 0.5) * 255; out[o + 3] = 255;
      }
    }
    return out;
  }
  // a canvas drawn top-down → v-up RGBA bytes (and a luma height)
  function canvasBytes(cv) {
    const w = cv.width, h = cv.height, src = cv.getContext("2d").getImageData(0, 0, w, h).data, out = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) out.set(src.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    return out;
  }
  function canvasHeight(cv, mm) {
    const b = canvasBytes(cv), n = cv.width * cv.height, H = new Float32Array(n);
    for (let i = 0; i < n; i++) H[i] = (b[i * 4] / 255) * mm;
    return H;
  }
  function makeCanvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  // blur a height field in place (separable box, r texels, wrapping) — softens stamped shapes
  function blurH(H, w, h, r) {
    const tmp = new Float32Array(H.length), n = 2 * r + 1;
    for (let y = 0; y < h; y++) { let acc = 0; for (let i = -r; i <= r; i++) acc += H[y * w + ((i + w) % w)]; for (let x = 0; x < w; x++) { tmp[y * w + x] = acc / n; acc += H[y * w + ((x + r + 1) % w)] - H[y * w + ((x - r + w) % w)]; } }
    for (let x = 0; x < w; x++) { let acc = 0; for (let i = -r; i <= r; i++) acc += tmp[((i + h) % h) * w + x]; for (let y = 0; y < h; y++) { H[y * w + x] = acc / n; acc += tmp[((y + r + 1) % h) * w + x] - tmp[((y - r + h) % h) * w + x]; } }
  }
  function pack(w, h, albedo, H, mmPerPx, rough, opts) {
    opts = opts || {};
    const set = {
      map: dataTex(albedo, w, h, true),
      normalMap: H ? dataTex(normalFromHeight(H, w, h, mmPerPx, opts.nk), w, h, false) : null,
      roughnessMap: rough ? dataTex(rough, w, h, false) : null,
      size: [w, h],
    };
    return set;
  }
  const col = (hex) => { const h = hex.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }; // sRGB bytes of a hex (no colour management)
  function put(A, i, c, k, a) { A[i * 4] = clamp(c[0] * k, 0, 255); A[i * 4 + 1] = clamp(c[1] * k, 0, 255); A[i * 4 + 2] = clamp(c[2] * k, 0, 255); A[i * 4 + 3] = a == null ? 255 : a; }
  function mixc(a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
  function roughArr(n, f) { const R = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const r = clamp(f(i), 0.02, 1) * 255; R[i * 4] = 255; R[i * 4 + 1] = r; R[i * 4 + 2] = 0; R[i * 4 + 3] = 255; } return R; }

  // ---------------------------------------------------------------- the procedural textures
  const GEN = {};
  // gypsum-lime plaster, trowelled by hand, with pits and hairline cracks (tile 2.4 m)
  GEN.plaster = (o) => {
    const N = o.n || 1024, mm = 2400 / N, H = new Float32Array(N * N), A = new Uint8Array(N * N * 4), r = rng(o.seed || 11);
    const base = col(o.color || "#d6c3a0"), warm = col(o.warm || "#cdb088"), cool = col(o.cool || "#cfc6b4");
    const tones = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, i = y * N + x;
      const low = fbm2(u, v, 3, 4, 101), mid = fbm2(u, v, 14, 3, 202), fine = fbm2(u, v, 110, 2, 303);
      const trowel = Math.sin((u * 7 + v * 2 + low * 2.4) * Math.PI * 2) * Math.sin((v * 5 - u * 3 + mid) * Math.PI * 2);
      H[i] = low * 2.2 + mid * 0.7 + fine * 0.22 + trowel * 0.35 * mid;
      tones[i] = 0.93 + 0.13 * (low - 0.5) + 0.07 * (mid - 0.5) + 0.06 * (fine - 0.5);
    }
    // pits
    for (let k = 0; k < (o.pits || 2600); k++) {
      const cx = r() * N, cy = r() * N, rad = 0.6 + r() * r() * 3.2, dep = 0.25 + r() * 0.5;
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy) / rad; if (d > 1) continue;
        const i = (((cy + dy) | 0) + N) % N * N + ((((cx + dx) | 0) + N) % N);
        H[i] -= dep * (1 - d * d); tones[i] *= 1 - 0.18 * (1 - d);
      }
    }
    // hairline cracks: short branching walks
    for (let k = 0; k < (o.cracks || 16); k++) {
      let x = r() * N, y = r() * N, a = r() * Math.PI * 2; const len = 40 + r() * 220;
      for (let s = 0; s < len; s++) {
        a += (r() - 0.5) * 0.7; x += Math.cos(a); y += Math.sin(a);
        const w = s < len * 0.85 ? 1 : 0.5;
        for (let q = -1; q <= 1; q++) { const i = (((y + q * 0.6) | 0) % N + N) % N * N + (((x | 0) % N + N) % N); H[i] -= 0.5 * w * (q === 0 ? 1 : 0.35); tones[i] *= q === 0 ? 0.86 : 0.95; }
        if (r() < 0.01) a += (r() < 0.5 ? -1 : 1) * 0.9;
      }
    }
    for (let i = 0; i < N * N; i++) {
      const u = (i % N) / N, v = ((i / N) | 0) / N, hue = fbm2(u, v, 2, 3, 404);
      const c = mixc(mixc(base, warm, ss(0.45, 0.75, hue)), cool, ss(0.55, 0.2, hue) * 0.5);
      put(A, i, c, tones[i]);
    }
    const R = roughArr(N * N, (i) => 0.86 - (tones[i] - 0.93) * 0.8);
    return pack(N, N, A, H, mm, R);
  };
  // coral stone under the plaster: rough porous blocks in uneven courses, lime mortar (tile 2.4 m)
  GEN.coral = (o) => {
    const N = o.n || 1024, mm = 2400 / N, H = new Float32Array(N * N), A = new Uint8Array(N * N * 4), r = rng(o.seed || 23);
    const stone = col("#b3a283"), stone2 = col("#a08c6c"), mortar = col("#cdbf9f");
    // courses that sum to N
    const rows = []; let yy = 0; while (yy < N) { let hgt = Math.round(N * (0.09 + r() * 0.05)); if (N - yy - hgt < N * 0.07) hgt = N - yy; rows.push([yy, hgt, r() * N]); yy += hgt; }
    const blocks = rows.map(() => { const b = []; let xx = 0; while (xx < N) { let wd = Math.round(N * (0.12 + r() * 0.14)); if (N - xx - wd < N * 0.08) wd = N - xx; b.push([xx, wd, r(), r()]); xx += wd; } return b; });
    for (let y = 0; y < N; y++) {
      let ri = 0; while (ri < rows.length - 1 && y >= rows[ri][0] + rows[ri][1]) ri++;
      const [ry, rh, rofs] = rows[ri];
      for (let x = 0; x < N; x++) {
        const xs = (x + rofs) % N; let bi = 0; const bl = blocks[ri]; while (bi < bl.length - 1 && xs >= bl[bi][0] + bl[bi][1]) bi++;
        const [bx, bw, bt, bs] = bl[bi];
        const u = x / N, v = y / N, i = y * N + x;
        const wob = (fbm2(u, v, 24, 2, 77) - 0.5) * 7;
        const dEdge = Math.min(xs - bx, bx + bw - xs, y - ry, ry + rh - y) + wob;
        const face = ss(1, 9, dEdge);
        const pores = worley(u, v, 90, 31 + ri)[0];
        const pore = ss(0.22, 0.05, pores) * (0.6 + 0.4 * bs);
        const rough = fbm2(u, v, 40, 3, 55 + bi);
        H[i] = face * (3.2 + bt * 1.5 + rough * 2.2) - pore * 1.6 + (1 - face) * fbm2(u, v, 80, 2, 9) * 0.8;
        const sc = mixc(stone, stone2, bt * 0.7 + 0.3 * rough);
        const c = mixc(mortar, sc, face);
        put(A, i, c, (0.9 + 0.2 * (rough - 0.5)) * (1 - pore * 0.35));
      }
    }
    const R = roughArr(N * N, (i) => 0.93);
    return pack(N, N, A, H, mm, R);
  };
  // weathered teak: grey sun-bleached boards, raised grain and splits (grain along v; tile 1.2 m)
  GEN.wood = (o) => {
    const N = o.n || 512, mm = 1200 / N, H = new Float32Array(N * N), A = new Uint8Array(N * N * 4), r = rng(o.seed || 37);
    const dark = col(o.dark || "#5a4634"), light = col(o.light || "#9a8670"), mid = col(o.mid || "#76624c");
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, i = y * N + x;
      const g = fbmA(u, v, 64, 2, 4, 5 + (o.seed || 0)), g2 = fbmA(u, v, 160, 3, 2, 9);
      const ring = Math.sin((u * 60 + fbm2(u, v, 4, 3, 3) * 6) * Math.PI);
      H[i] = g * 1.2 + g2 * 0.5 + ring * 0.25;
      const c = mixc(mixc(dark, mid, g), light, ss(0.55, 0.85, fbmA(u, v, 6, 1, 3, 21)) * 0.8);
      put(A, i, c, 0.86 + 0.28 * (g2 - 0.5) + 0.06 * ring);
    }
    for (let k = 0; k < 14; k++) { // splits along the grain
      const x0 = r() * N, y0 = r() * N, len = 40 + r() * 160;
      for (let s = 0; s < len; s++) { const x = ((x0 + Math.sin(s * 0.05) * 1.5) | 0) % N, y = ((y0 + s) | 0) % N; const i = y * N + x; H[i] -= 0.9; A[i * 4] *= 0.55; A[i * 4 + 1] *= 0.55; A[i * 4 + 2] *= 0.55; }
    }
    const R = roughArr(N * N, (i) => 0.78);
    return pack(N, N, A, H, mm, R);
  };
  // mangrove poles (danjal): stripped reddish wood, fibres along v, knots (u wraps around the pole)
  GEN.danjal = (o) => {
    const W = 256, Hh = 1024, mm = 2000 / Hh, H = new Float32Array(W * Hh), A = new Uint8Array(W * Hh * 4), r = rng(o.seed || 41);
    const c1 = col(o.inside ? "#6e4c36" : "#6c5d4d"), c2 = col(o.inside ? "#8d6446" : "#8e7d68"), c3 = col(o.inside ? "#4a3122" : "#493d31");
    const knots = []; for (let k = 0; k < 9; k++) knots.push([r() * W, r() * Hh, 6 + r() * 10]);
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      const u = x / W, v = y / Hh, i = y * W + x;
      const f = fbmA(u, v, 24, 3, 4, 3), f2 = fbmA(u, v, 64, 8, 2, 8);
      let kn = 0; for (const [kx, ky, kr] of knots) { const dx = Math.min(Math.abs(x - kx), W - Math.abs(x - kx)), dy = Math.min(Math.abs(y - ky), Hh - Math.abs(y - ky)); kn = Math.max(kn, ss(kr, 0, Math.hypot(dx, dy * 0.7))); }
      H[i] = f * 1.4 + f2 * 0.5 + kn * 2.0;
      const c = mixc(mixc(c1, c2, f), c3, kn * 0.8 + ss(0.6, 0.9, f2) * 0.3);
      put(A, i, c, 0.85 + 0.3 * (f2 - 0.5));
    }
    const R = roughArr(W * Hh, (i) => 0.72);
    return pack(W, Hh, A, H, mm, R);
  };
  // a woven palm-leaf mat (the ceiling between the poles, floor mats): twill of strips (tile 0.6 m)
  GEN.mat = (o) => {
    const N = o.n || 512, mm = 600 / N, H = new Float32Array(N * N), A = new Uint8Array(N * N * 4);
    const straw = col(o.color || "#b3a07a"), straw2 = col(o.color2 || "#8c7a5a"), K = 24;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, i = y * N + x;
      const cx = Math.floor(u * K), cy = Math.floor(v * K), fx = u * K - cx, fy = v * K - cy;
      const over = ((cx + Math.floor(cy / 1) + Math.floor(cx / 2)) % 4) < 2; // twill
      const across = over ? fx : fy, along = over ? fy : fx;
      const bump = Math.sin(across * Math.PI) * 0.9 + Math.sin(along * Math.PI) * 0.4;
      const fib = fbmA(over ? u : v, over ? v : u, 220, 12, 2, over ? 3 : 4);
      H[i] = bump * 1.2 + fib * 0.3;
      const c = mixc(straw2, straw, 0.4 + 0.6 * Math.sin(across * Math.PI)) ;
      put(A, i, c, (over ? 1.0 : 0.88) * (0.88 + 0.24 * fib) * (0.92 + 0.16 * hash2(cx, cy, 5)));
    }
    const R = roughArr(N * N, () => 0.8);
    return pack(N, N, A, H, mm, R);
  };
  // the palm-rib shade (arish): parallel jareed ribs with gaps, bound by cord (alpha in a)
  GEN.arish = (o) => {
    const W = 512, Hh = 512, A = new Uint8Array(W * Hh * 4), H = new Float32Array(W * Hh), r = rng(o.seed || 61), mm = 1200 / W;
    const c1 = col("#a9885a"), c2 = col("#7d6440");
    // ribs along v; widths in texels
    const ribs = []; let x = 0; while (x < W) { const w = 7 + r() * 6, gap = 2 + r() * 7; ribs.push([x, w, r()]); x += w + gap; }
    for (let y = 0; y < Hh; y++) {
      const bind = Math.abs(((y / Hh) * 3) % 1 - 0.5) < 0.018;
      for (let xx = 0; xx < W; xx++) {
        const i = y * W + xx; let on = 0, t = 0, k = 0;
        for (const [rx, rw, rt] of ribs) { if (xx >= rx && xx < rx + rw) { on = 1; t = (xx - rx) / rw; k = rt; break; } }
        if (bind) { on = 1; t = 0.5; k = 0.2; }
        const f = fbmA(xx / W, y / Hh, 40, 4, 2, 7);
        H[i] = on ? Math.sin(t * Math.PI) * 2 + f : 0;
        put(A, i, mixc(c2, c1, k * 0.6 + 0.4 * Math.sin(t * Math.PI)), bind ? 0.6 : 0.85 + 0.3 * f, on ? 255 : 0);
      }
    }
    const R = roughArr(W * Hh, () => 0.85);
    return pack(W, Hh, A, H, mm, R);
  };
  // beach and lane sand: wind ripples, grains, a few pebbles and shell bits (tile 4 m)
  GEN.sand = (o) => {
    const N = o.n || 1024, mm = 4000 / N, H = new Float32Array(N * N), A = new Uint8Array(N * N * 4), r = rng(o.seed || 71);
    const s1 = col(o.color || "#d8bd8c"), s2 = col(o.color2 || "#c6a575"), s3 = col("#e6d2a8");
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, i = y * N + x;
      const warp = fbm2(u, v, 3, 3, 81), warp2 = fbm2(u, v, 9, 2, 82);
      const ph = (v * 34 + u * 6 + warp * 3.2 + warp2 * 0.8);
      const rip = Math.pow(Math.sin(ph * Math.PI * 2) * 0.5 + 0.5, 1.6);
      const amp = ss(0.25, 0.65, fbm2(u, v, 4, 3, 83));
      const grain = fbm2(u, v, 300, 1, 84);
      H[i] = rip * 2.4 * amp + grain * 0.35 + fbm2(u, v, 20, 3, 85) * 1.2;
      const c = mixc(mixc(s2, s1, 0.5 + 0.5 * rip * amp), s3, ss(0.6, 0.9, fbm2(u, v, 6, 3, 86)) * 0.5);
      put(A, i, c, 0.92 + 0.16 * (grain - 0.5) + 0.06 * (warp - 0.5));
    }
    for (let k = 0; k < (o.pebbles || 380); k++) { // pebbles and shell bits
      const cx = r() * N, cy = r() * N, rad = 0.8 + r() * r() * 4, shell = r() < 0.12, pc = shell ? col("#d9cdb6") : mixc(col("#9c8866"), col("#bba783"), r());
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy * 1.2) / rad; if (d > 1) continue;
        const i = (((cy + dy) | 0) % N + N) % N * N + ((((cx + dx) | 0) % N + N) % N);
        H[i] += (shell ? 0.4 : 1.2) * Math.sqrt(1 - d * d); put(A, i, pc, 0.95 + 0.1 * (1 - d));
      }
    }
    const R = roughArr(N * N, () => 0.95);
    return pack(N, N, A, H, mm, R);
  };
  // terracotta for jars: wheel rings, fired spots (tile wraps the jar once around)
  GEN.clay = (o) => {
    const N = 512, mm = 900 / N, H = new Float32Array(N * N), A = new Uint8Array(N * N * 4);
    const c1 = col(o.color || "#9a6347"), c2 = col("#6e4431"), c3 = col("#bf9878");
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, i = y * N + x;
      const rings = Math.sin(v * 140 + fbm2(u, v, 3, 2, 5) * 4) * 0.5 + 0.5, sp = fbm2(u, v, 20, 3, 6), big = fbm2(u, v, 3, 3, 7);
      H[i] = rings * 0.45 + sp * 0.4;
      const c = mixc(mixc(c1, c3, ss(0.5, 0.8, big) * 0.6), c2, ss(0.55, 0.8, sp) * 0.7);
      put(A, i, c, 0.92 + 0.1 * rings);
    }
    const R = roughArr(N * N, (i) => 0.8);
    return pack(N, N, A, H, mm, R);
  };
  // the palm trunk: a lattice of old frond bases (u wraps around, v along; tile ~1.6 m of trunk)
  GEN.trunk = (o) => {
    const W = 512, Hh = 1024, mm = 1600 / Hh, H = new Float32Array(W * Hh), A = new Uint8Array(W * Hh * 4);
    const c1 = col("#7a6650"), c2 = col("#5a4a3a"), c3 = col("#9c8a70");
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      const u = x / W, v = y / Hh, i = y * W + x;
      // two spirals crossing: diamond scales
      const a = (u * 8 + v * 12) % 1, b = (u * 8 - v * 12 + 10) % 1;
      const da = Math.abs(a - 0.5), db = Math.abs(b - 0.5);
      const scale = ss(0.5, 0.1, Math.max(da, db) * 1.0);
      const fib = fbmA(u, v, 90, 30, 2, 9), lumpy = fbm2(u, v, 8, 3, 10);
      H[i] = scale * 9 + fib * 1.6 + lumpy * 2;
      const c = mixc(mixc(c2, c1, scale), c3, ss(0.6, 0.9, lumpy) * 0.5 + fib * 0.15);
      put(A, i, c, 0.8 + 0.3 * scale);
    }
    const R = roughArr(W * Hh, () => 0.92);
    return pack(W, Hh, A, H, mm, R);
  };
  // one palm frond as a strip: rachis along u (base at u = 0), leaflets swept to the tip on both sides, alpha cut-out
  GEN.frond = (o) => {
    const W = 1024, Hh = 256, cv = makeCanvas(W, Hh), c = cv.getContext("2d"), r = rng(o.seed || 91);
    c.clearRect(0, 0, W, Hh);
    const dry = !!o.dry;
    // date palm leaflets: long, stiff, grey-green, pointing toward the tip
    const g1 = dry ? "#8a6a3c" : "#5f7046", g2 = dry ? "#a4824e" : "#7d8a5c", g3 = dry ? "#6a5030" : "#46563a";
    for (let k = 0; k < 150; k++) {
      const t = 0.1 + (k / 150) * 0.88, x = t * W, side = k % 2 ? 1 : -1;
      const len = Hh * 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.02)), 0.7) * (0.82 + 0.18 * r());
      const ang = (0.5 + 0.18 * r()) * side, ex = x + Math.cos(ang) * len * 1.1, ey = Hh / 2 + Math.sin(ang) * len;
      const grad = c.createLinearGradient(x, Hh / 2, ex, ey); grad.addColorStop(0, g3); grad.addColorStop(0.35, r() < 0.5 ? g1 : g2); grad.addColorStop(1, g2);
      c.strokeStyle = grad; c.lineWidth = 2.6 + r() * 1.6; c.lineCap = "round";
      c.beginPath(); c.moveTo(x, Hh / 2); c.lineTo(ex, ey); c.stroke();
    }
    c.strokeStyle = dry ? "#6e5230" : "#55662f"; c.lineWidth = 7; c.beginPath(); c.moveTo(0, Hh / 2); c.lineTo(W, Hh / 2); c.stroke();
    const A = canvasBytes(cv);
    // a little vertical darkening noise so leaflets do not look printed
    for (let i = 0; i < W * Hh; i++) { const f = 0.85 + 0.3 * hash2(i % W >> 2, (i / W) >> 2, 3); A[i * 4] *= f; A[i * 4 + 1] *= f; A[i * 4 + 2] *= f; A[i * 4 + 3] = A[i * 4 + 3] > 90 ? 255 : 0; }
    const set = { map: dataTex(A, W, Hh, true), normalMap: null, roughnessMap: null, size: [W, Hh] };
    set.map.wrapS = set.map.wrapT = T.ClampToEdgeWrapping;
    return set;
  };
  // water ripples (normal only), tileable
  GEN.water = (o) => {
    const N = 512, H = new Float32Array(N * N);
    const waves = [[3, 1, 1.0], [-2, 3, 0.7], [5, -2, 0.45], [7, 4, 0.3], [-9, 5, 0.22], [12, -7, 0.15], [-15, -11, 0.1], [19, 13, 0.07]];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N; let h = 0;
      for (const [a, b, amp] of waves) h += amp * Math.sin((a * u + b * v) * Math.PI * 2 + fbm2(u, v, 4, 2, 3) * 2);
      H[y * N + x] = h + fbm2(u, v, 32, 3, 5) * 0.8;
    }
    const A = new Uint8Array(N * N * 4).fill(255);
    return { map: null, normalMap: dataTex(normalFromHeight(H, N, N, 1.2, 1), N, N, false), roughnessMap: null, size: [N, N], _a: A };
  };
  // Bedouin sadu weave: bands of triangles, diamonds and ticks in red, black, cream and orange (u across, v along)
  GEN.sadu = (o) => {
    const W = 512, Hh = 1024, cv = makeCanvas(W, Hh), c = cv.getContext("2d");
    const R1 = "#7e2119", BK = "#261d18", CR = "#c8b896", OR = "#a85a26", GR = "#45502f";
    c.fillStyle = R1; c.fillRect(0, 0, W, Hh);
    const band = (y, h, fn) => { c.save(); c.beginPath(); c.rect(0, y, W, h); c.clip(); fn(y, h); c.restore(); };
    const tri = (y, h, n, a, b) => { c.fillStyle = a; c.fillRect(0, y, W, h); c.fillStyle = b; for (let i = 0; i < n; i++) { const x = (i / n) * W; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + W / n / 2, y); c.lineTo(x + W / n, y + h); c.fill(); } };
    const dia = (y, h, n, a, b, cc) => { c.fillStyle = a; c.fillRect(0, y, W, h); for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n; c.fillStyle = b; c.beginPath(); c.moveTo(x, y + 3); c.lineTo(x + W / n / 2 - 3, y + h / 2); c.lineTo(x, y + h - 3); c.lineTo(x - W / n / 2 + 3, y + h / 2); c.fill(); c.fillStyle = cc; c.fillRect(x - 5, y + h / 2 - 5, 10, 10); } };
    const ticks = (y, h, a, b) => { c.fillStyle = a; c.fillRect(0, y, W, h); c.fillStyle = b; for (let x = 0; x < W; x += 16) c.fillRect(x, y, 8, h); };
    let y = 0;
    const plan = [[40, (y, h) => ticks(y, h, BK, CR)], [90, (y, h) => tri(y, h, 8, R1, BK)], [24, (y, h) => ticks(y, h, CR, BK)], [150, (y, h) => dia(y, h, 4, BK, R1, CR)], [24, (y, h) => ticks(y, h, OR, BK)], [110, (y, h) => tri(y, h, 10, CR, R1)], [60, (y, h) => { c.fillStyle = R1; c.fillRect(0, y, W, h); }], [24, (y, h) => ticks(y, h, BK, CR)], [150, (y, h) => dia(y, h, 4, CR, BK, OR)], [24, (y, h) => ticks(y, h, GR, CR)], [90, (y, h) => tri(y, h, 8, BK, OR)], [40, (y, h) => { c.fillStyle = R1; c.fillRect(0, y, W, h); }], [150, (y, h) => dia(y, h, 4, R1, CR, BK)], [48, (y, h) => ticks(y, h, BK, CR)]];
    let total = plan.reduce((s, p) => s + p[0], 0); const k = Hh / total;
    for (const [h, fn] of plan) { band(Math.round(y), Math.round(h * k) + 1, fn); y += h * k; }
    const A0 = canvasBytes(cv), A = new Uint8Array(W * Hh * 4), Hm = new Float32Array(W * Hh);
    for (let yy = 0; yy < Hh; yy++) for (let x = 0; x < W; x++) { // weft rows: sample each 5-texel row once, jitter along it
      const ry = Math.min(Hh - 1, Math.floor(yy / 5) * 5 + 2), jx = Math.round((hash2(Math.floor(yy / 5), Math.floor(x / 9), 17) - 0.5) * 4);
      const sx = Math.min(W - 1, Math.max(0, x + jx)), j = (ry * W + sx) * 4, i = (yy * W + x) * 4;
      A[i] = A0[j]; A[i + 1] = A0[j + 1]; A[i + 2] = A0[j + 2]; A[i + 3] = 255;
    }
    for (let yy = 0; yy < Hh; yy++) for (let x = 0; x < W; x++) {
      const i = yy * W + x, warp = Math.sin((x / W) * 256 * Math.PI) * 0.5 + 0.5, weft = Math.sin((yy / Hh) * 700 * Math.PI) * 0.5 + 0.5, f = fbm2(x / W, yy / Hh, 30, 2, 4);
      Hm[i] = warp * 0.6 + weft * 0.25 + f * 0.4;
      const k2 = 0.74 + 0.3 * warp * (0.6 + 0.4 * Math.sin((yy % 5) / 5 * Math.PI)) + 0.16 * (f - 0.5); A[i * 4] *= k2; A[i * 4 + 1] *= k2; A[i * 4 + 2] *= k2;
    }
    return pack(W, Hh, A, Hm, 2400 / W, roughArr(W * Hh, () => 0.95));
  };
  // cushion cloth: deep red with a woven gold lozenge (tile 0.5 m)
  GEN.cushion = (o) => {
    const N = 512, A = new Uint8Array(N * N * 4), Hm = new Float32Array(N * N);
    const base = col(o.color || "#6e1a1a"), gold = col(o.gold || "#c09040"), dk = col("#3a0e0e");
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, i = y * N + x;
      const du = Math.abs(((u * 4) % 1) - 0.5), dv = Math.abs(((v * 4) % 1) - 0.5), d = du + dv;
      const line = ss(0.05, 0.0, Math.abs(d - 0.38)) + ss(0.04, 0.0, Math.abs(d - 0.18)) * 0.8;
      const weave = Math.sin(u * 600) * Math.sin(v * 600) * 0.5 + 0.5;
      Hm[i] = weave * 0.3 + line * 0.4;
      const c = mixc(mixc(base, dk, ss(0.45, 0.5, d) * 0.4), gold, clamp(line, 0, 1));
      put(A, i, c, 0.85 + 0.25 * weave);
    }
    return pack(N, N, A, Hm, 500 / N, roughArr(N * N, () => 0.9));
  };
  // a heavy Gulf door leaf: vertical boards, a frame, rows of iron studs, a carved band (0.75 x 2.3 m)
  GEN.door = (o) => {
    const W = 512, Hh = 1536, cv = makeCanvas(W, Hh), c = cv.getContext("2d"), hv = makeCanvas(W, Hh), h = hv.getContext("2d"), r = rng(o.seed || 97);
    const wood = o.color || "#5e4632";
    c.fillStyle = wood; c.fillRect(0, 0, W, Hh); h.fillStyle = "#808080"; h.fillRect(0, 0, W, Hh);
    // boards
    for (let x = 0; x < W; x += 85) { c.fillStyle = `rgba(30,20,12,${0.35 + r() * 0.2})`; c.fillRect(x, 0, 3, Hh); h.fillStyle = "#3a3a3a"; h.fillRect(x, 0, 3, Hh); c.fillStyle = `rgba(${150 + r() * 40},${130 + r() * 30},${100 + r() * 30},${0.06 + r() * 0.08})`; c.fillRect(x + 4, 0, 80, Hh); }
    // grain streaks
    for (let k = 0; k < 900; k++) { const x = r() * W, y = r() * Hh, l = 30 + r() * 200; c.fillStyle = r() < 0.5 ? "rgba(20,12,6,0.12)" : "rgba(190,170,140,0.07)"; c.fillRect(x, y, 1 + r() * 1.5, l); }
    // frame (raised)
    const fr = 34; h.fillStyle = "#c0c0c0"; h.fillRect(0, 0, W, fr); h.fillRect(0, Hh - fr, W, fr); h.fillRect(0, 0, fr, Hh); h.fillRect(W - fr, 0, fr, Hh);
    c.fillStyle = "rgba(0,0,0,0.18)"; c.fillRect(fr, fr, W - 2 * fr, 4); c.fillRect(fr, fr, 4, Hh - 2 * fr);
    // middle rails
    for (const yy of [Hh * 0.34, Hh * 0.62]) { h.fillStyle = "#b8b8b8"; h.fillRect(0, yy, W, 30); c.fillStyle = "rgba(0,0,0,0.15)"; c.fillRect(0, yy + 30, W, 3); }
    // carved band at the top: rosettes
    const by = 60, bh = 150; h.fillStyle = "#6a6a6a"; h.fillRect(fr + 10, by, W - 2 * fr - 20, bh);
    for (let i = 0; i < 3; i++) {
      const cx = fr + 10 + (i + 0.5) * (W - 2 * fr - 20) / 3, cy = by + bh / 2;
      for (let p = 0; p < 8; p++) { const a = p * Math.PI / 4; h.fillStyle = "#b0b0b0"; h.beginPath(); h.ellipse(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, 18, 9, a, 0, 7); h.fill(); }
      h.fillStyle = "#d0d0d0"; h.beginPath(); h.arc(cx, cy, 14, 0, 7); h.fill();
      c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.arc(cx, cy, 52, 0, 7); c.fill(); c.fillStyle = wood; c.beginPath(); c.arc(cx, cy, 46, 0, 7); c.fill();
    }
    // studs: dome rows
    for (const yy of [Hh * 0.30, Hh * 0.42, Hh * 0.55, Hh * 0.70, Hh * 0.82, Hh * 0.93]) for (let x = fr + 30; x < W - fr - 10; x += 52) {
      const g = h.createRadialGradient(x, yy, 0, x, yy, 11); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#808080"); h.fillStyle = g; h.beginPath(); h.arc(x, yy, 11, 0, 7); h.fill();
      c.fillStyle = "#2c2620"; c.beginPath(); c.arc(x, yy, 11, 0, 7); c.fill(); c.fillStyle = "rgba(140,120,90,0.45)"; c.beginPath(); c.arc(x - 3, yy - 3, 4, 0, 7); c.fill();
    }
    const A = canvasBytes(cv), Hm = canvasHeight(hv, 6);
    // grain into height
    for (let i = 0; i < W * Hh; i++) Hm[i] += (A[i * 4] / 255) * 0.8;
    blurH(Hm, W, Hh, 1);
    return pack(W, Hh, A, Hm, 750 / W, roughArr(W * Hh, () => 0.7));
  };
  // carved gypsum lattice (alpha): an eight-point star grid (tile 0.6 m)
  GEN.lattice = (o) => {
    const N = 512, cv = makeCanvas(N, N), c = cv.getContext("2d");
    c.fillStyle = o.color || "#ddd0b6"; c.fillRect(0, 0, N, N);
    c.globalCompositeOperation = "destination-out";
    const n = 4, s = N / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const cx = (i + 0.5) * s, cy = (j + 0.5) * s;
      for (let k = 0; k < 2; k++) { c.save(); c.translate(cx, cy); c.rotate(k * Math.PI / 4); c.fillRect(-s * 0.26, -s * 0.26, s * 0.52, s * 0.52); c.restore(); }
      c.beginPath(); c.arc(i * s, j * s, s * 0.09, 0, 7); c.fill();
    }
    c.globalCompositeOperation = "source-over";
    c.fillStyle = o.color || "#ddd0b6";
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { c.beginPath(); c.arc((i + 0.5) * s, (j + 0.5) * s, s * 0.08, 0, 7); c.fill(); }
    const A = canvasBytes(cv), Hm = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) { Hm[i] = A[i * 4 + 3] > 128 ? 2 : 0; A[i * 4 + 3] = A[i * 4 + 3] > 128 ? 255 : 0; }
    blurH(Hm, N, N, 2);
    return pack(N, N, A, Hm, 600 / N, roughArr(N * N, () => 0.85));
  };
  // plain cloth with a fine weave (thobes, ghutra, the wet cloth, sails): white is kept below pure white
  GEN.cloth = (o) => {
    const N = 256, A = new Uint8Array(N * N * 4), Hm = new Float32Array(N * N), base = col(o.color || "#e9e3d6");
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, w = (Math.sin(x * Math.PI / 2) * Math.sin(y * Math.PI / 2)) * 0.5 + 0.5, f = fbm2(x / N, y / N, 8, 3, o.seed || 3);
      Hm[i] = w * 0.15 + f * 0.3; put(A, i, base, 0.95 + 0.05 * w + 0.06 * (f - 0.5));
    }
    return pack(N, N, A, Hm, 300 / N, roughArr(N * N, () => o.rough || 0.85));
  };

  const CACHE = new Map();
  // a texture set by name: {map, normalMap, roughnessMap}; repeat is set per material (texture objects are shared)
  W3D.tex = function (name, opts) {
    opts = opts || {};
    const key = name + JSON.stringify(opts);
    if (CACHE.has(key)) return CACHE.get(key);
    const set = GEN[name](opts);
    CACHE.set(key, set);
    return set;
  };
  W3D.texNames = Object.keys(GEN);

  // ---------------------------------------------------------------- zones (sky light dimmed inside rooms and shafts)
  const MAXZ = 6;
  const zoneU = {
    w3dZoneMin: { value: Array.from({ length: MAXZ }, () => new T.Vector3()) },
    w3dZoneMax: { value: Array.from({ length: MAXZ }, () => new T.Vector3()) },
    w3dZoneK: { value: Array.from({ length: MAXZ }, () => new T.Vector4(1, 1, 0.2, 0)) },
    w3dTime: { value: 0 },
    w3dWetness: { value: 0 },
    w3dAmbTint: { value: new T.Vector3(1, 1, 1) },
  };
  W3D.zones = {
    uniforms: zoneU,
    // a box [min, max] where the sky light is multiplied by kBottom..kTop (by height), soft edge in metres
    set(i, min, max, kBottom, kTop, soft) { zoneU.w3dZoneMin.value[i].set(min[0], min[1], min[2]); zoneU.w3dZoneMax.value[i].set(max[0], max[1], max[2]); zoneU.w3dZoneK.value[i].set(kBottom, kTop == null ? kBottom : kTop, soft || 0.2, 1); },
    clear(i) { zoneU.w3dZoneK.value[i].w = 0; },
    MAX: MAXZ,
  };

  // ---------------------------------------------------------------- the material patch
  const GLSL_COMMON = `
varying vec3 vW3dWorld;
uniform vec3 w3dZoneMin[${MAXZ}]; uniform vec3 w3dZoneMax[${MAXZ}]; uniform vec4 w3dZoneK[${MAXZ}];
uniform float w3dTime; uniform vec3 w3dAmbTint;
float w3dHash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float w3dNoise(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(w3dHash(i), w3dHash(i + vec3(1,0,0)), f.x), mix(w3dHash(i + vec3(0,1,0)), w3dHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(w3dHash(i + vec3(0,0,1)), w3dHash(i + vec3(1,0,1)), f.x), mix(w3dHash(i + vec3(0,1,1)), w3dHash(i + vec3(1,1,1)), f.x), f.y), f.z); }
float w3dFbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * w3dNoise(p); p = p * 2.03 + vec3(17.1, 3.7, 9.2); a *= 0.5; } return s / 0.9375; }
float w3dZone(vec3 p){
  float k = 1.0;
  for (int i = 0; i < ${MAXZ}; i++){
    vec4 z = w3dZoneK[i];
    if (z.w < 0.5) continue;
    vec3 mn = w3dZoneMin[i]; vec3 mx = w3dZoneMax[i];
    vec3 d = max(mn - p, p - mx);
    float sd = length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0);
    float inside = 1.0 - smoothstep(-z.z, z.z, sd);
    float h = clamp((p.y - mn.y) / max(mx.y - mn.y, 1e-3), 0.0, 1.0);
    k = mix(k, min(k, mix(z.x, z.y, h)), inside);
  }
  return k;
}
`;
  const PATCH_KEYS = new Map();
  // opts: {wall: {stone: set, scale, wear, damp, streaks}, dirt: 0..1 (darker toward the ground), zone: true (default),
  //        tint: [r,g,b] world-noise variation amount, ground: y of the ground under this surface}
  function patch(m, o) {
    o = o || {};
    const wall = o.wall || null;
    const key = "w3d:" + JSON.stringify({ w: !!wall, d: o.dirt || 0, v: o.vary || 0, z: o.zone !== false, s: o.streaks || 0, dm: wall ? wall.damp || 0 : 0, g: o.ground || 0, wr: wall ? wall.wear : 0, cav: o.cavity || 0 });
    m.customProgramCacheKey = () => key;
    const extraU = {};
    if (wall) {
      extraU.w3dStoneMap = { value: wall.stone.map };
      extraU.w3dStoneNormal = { value: wall.stone.normalMap };
      extraU.w3dWear = { value: wall.wear == null ? 0.35 : wall.wear };
      extraU.w3dStoneScale = { value: wall.scale || 1 / 2.4 };
    }
    m.userData.w3d = { extraU, o };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, zoneU, extraU);
      sh.vertexShader = "varying vec3 vW3dWorld;\n" + sh.vertexShader.replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n vW3dWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      let defs = GLSL_COMMON;
      if (wall) defs += `
uniform sampler2D w3dStoneMap; uniform sampler2D w3dStoneNormal; uniform float w3dWear; uniform float w3dStoneScale;
float w3dStoneMask(){
  vec3 p = vW3dWorld;
  float n = w3dFbm(p * vec3(0.9, 1.1, 0.9) + 3.1) * 0.75 + w3dNoise(p * 4.3) * 0.25;
  float low = 1.0 - smoothstep(0.0, 1.1, p.y - ${(o.ground || 0).toFixed(3)});   // the plaster goes first near the ground
  float t = 0.72 - w3dWear * 0.32 - low * 0.16;
  return smoothstep(t, t + 0.035, n);
}
vec2 w3dStoneUv(vec2 uv){ return uv * 1.0; }
`;
      sh.fragmentShader = sh.fragmentShader.replace("void main() {", defs + "\nvoid main() {");
      if (wall) {
        sh.fragmentShader = sh.fragmentShader
          .replace("vec4 sampledDiffuseColor = texture2D( map, vMapUv );",
            `float w3dM = w3dStoneMask();
             vec4 sampledDiffuseColor = mix(texture2D( map, vMapUv ), texture2D( w3dStoneMap, vMapUv * 1.0 ), w3dM);
             // the broken lip of plaster around a patch reads a little lighter, then a thin shadow
             float w3dEdge = smoothstep(0.0, 0.5, w3dM) * (1.0 - smoothstep(0.5, 1.0, w3dM));
             sampledDiffuseColor.rgb *= 1.0 + w3dEdge * 0.12;`)
          .replace("vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;",
            `vec3 mapN = mix(texture2D( normalMap, vNormalMapUv ).xyz, texture2D( w3dStoneNormal, vNormalMapUv ).xyz, w3dM) * 2.0 - 1.0;`);
      }
      // world-space colour variation, rising damp, rain streaks: applied to diffuseColor after the map
      let after = "";
      if (o.vary) after += `{ float w3dV = w3dFbm(vW3dWorld * 0.35 + 7.0); diffuseColor.rgb *= 1.0 + (w3dV - 0.5) * ${(o.vary * 0.5).toFixed(3)}; }\n`;
      if (o.dirt) after += `{ float w3dY = vW3dWorld.y - ${(o.ground || 0).toFixed(3)}; float w3dN = w3dNoise(vec3(vW3dWorld.x + vW3dWorld.z, vW3dWorld.y, 0.0) * 3.0);
        float w3dD = 1.0 - smoothstep(0.0, 0.55 + 0.35 * w3dN, w3dY); diffuseColor.rgb *= 1.0 - ${(o.dirt * 0.38).toFixed(3)} * w3dD; }\n`;
      if (o.streaks) after += `{ float w3dS = w3dNoise(vec3((vW3dWorld.x + vW3dWorld.z) * 7.0, vW3dWorld.y * 0.35, 1.0)); float w3dT = smoothstep(0.62, 0.9, w3dS);
        diffuseColor.rgb *= 1.0 - ${(o.streaks * 0.22).toFixed(3)} * w3dT * (0.4 + 0.6 * w3dNoise(vW3dWorld * 0.8)); }\n`;
      if (after) sh.fragmentShader = sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n" + after);
      if (o.zone !== false) {
        sh.fragmentShader = sh.fragmentShader.replace("#include <lights_fragment_end>",
          `{ float w3dK = w3dZone(vW3dWorld);
            #if defined( RE_IndirectDiffuse )
              irradiance *= w3dK * w3dAmbTint; iblIrradiance *= w3dK * w3dAmbTint;
            #endif
            #if defined( RE_IndirectSpecular )
              radiance *= w3dK;
            #endif
          }
          #include <lights_fragment_end>`);
      }
      if (o.extraFrag) o.extraFrag(sh);
    };
    return m;
  }
  W3D.patch = patch;

  // a standard material from a texture set; uvScale = repeats per metre handled by the geometry's world UVs
  W3D.material = function (kind, o) {
    o = o || {};
    let m;
    const std = (p) => patch(new T.MeshStandardMaterial(Object.assign({ roughness: 0.85, metalness: 0 }, p)), o.patch || { vary: 0.25 });
    switch (kind) {
      case "plaster": { const s = W3D.tex("plaster", o.tex || {}), st = W3D.tex("coral", {}); m = patch(new T.MeshStandardMaterial({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, normalScale: new T.Vector2(1, 1), color: new T.Color(o.color || "#ffffff") }), { wall: { stone: st, wear: o.wear == null ? 0.35 : o.wear }, vary: 0.35, dirt: o.dirt == null ? 0.7 : o.dirt, streaks: o.streaks == null ? 0.8 : o.streaks, ground: o.ground || 0, zone: true }); break; }
      case "plasterIn": { const s = W3D.tex("plaster", { color: "#ddcfb5", warm: "#d6c29f", cool: "#d8d2c4", seed: 13, pits: 1400, cracks: 12 }), st = W3D.tex("coral", {}); m = patch(new T.MeshStandardMaterial({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, normalScale: new T.Vector2(0.8, 0.8), color: new T.Color(o.color || "#ffffff") }), { wall: { stone: st, wear: o.wear == null ? 0.05 : o.wear }, vary: 0.25, dirt: o.dirt == null ? 0.45 : o.dirt, ground: o.ground || 0, zone: true }); break; }
      case "coral": { const s = W3D.tex("coral", {}); m = std({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap }); break; }
      case "wood": { const s = W3D.tex("wood", o.tex || {}); m = std({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, color: new T.Color(o.color || "#ffffff") }); break; }
      case "danjal": { const s = W3D.tex("danjal", o.tex || {}); m = std({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap }); break; }
      case "mat": { const s = W3D.tex("mat", o.tex || {}); m = std({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, side: o.side || T.FrontSide }); break; }
      case "sand": { const s = W3D.tex("sand", o.tex || {}); m = patch(new T.MeshStandardMaterial({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, normalScale: new T.Vector2(1.2, 1.2), color: new T.Color(o.color || "#ffffff") }), { vary: 0.5, zone: true }); break; }
      case "clay": { const s = W3D.tex("clay", {}); m = std({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, color: new T.Color(o.color || "#ffffff") }); break; }
      case "trunk": { const s = W3D.tex("trunk", {}); m = std({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, normalScale: new T.Vector2(1.4, 1.4) }); break; }
      case "sadu": { const s = W3D.tex("sadu", {}); m = std({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap }); break; }
      case "cushion": { const s = W3D.tex("cushion", o.tex || {}); m = std({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap }); break; }
      case "door": { const s = W3D.tex("door", o.tex || {}); m = std({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, normalScale: new T.Vector2(1.6, 1.6) }); break; }
      case "lattice": { const s = W3D.tex("lattice", {}); m = std({ map: s.map, normalMap: s.normalMap, alphaTest: 0.5, side: T.DoubleSide }); break; }
      case "arish": { const s = W3D.tex("arish", {}); m = std({ map: s.map, normalMap: s.normalMap, alphaTest: 0.5, side: T.DoubleSide }); break; }
      case "frond": { const s = W3D.tex("frond", o.tex || {}); m = patch(new T.MeshStandardMaterial({ map: s.map, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.7 }), { zone: true }); break; }
      case "cloth": { const s = W3D.tex("cloth", o.tex || {}); m = std({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, side: o.side || T.FrontSide, color: new T.Color(o.color || "#ffffff") }); break; }
      case "brass": m = patch(new T.MeshStandardMaterial({ color: new T.Color(o.color || "#9c7a3c"), metalness: 1, roughness: o.rough || 0.42 }), { zone: true }); break;
      case "iron": m = patch(new T.MeshStandardMaterial({ color: new T.Color("#2e2a27"), metalness: 0.6, roughness: 0.6 }), { zone: true }); break;
      default: m = patch(new T.MeshStandardMaterial({ color: new T.Color(o.color || "#999999"), roughness: o.rough == null ? 0.8 : o.rough, metalness: o.metal || 0 }), { zone: true });
    }
    if (o.side) m.side = o.side;
    return m;
  };

  // ---------------------------------------------------------------- geometry helpers
  const G = {};
  // world-scale box-projected UVs (metres / tile); call after the geometry sits where it will stay
  G.boxUV = function (geo, tile, mtx) {
    tile = tile || 1;
    const p = geo.attributes.position, n = geo.attributes.normal, cnt = p.count;
    if (!n) geo.computeVertexNormals();
    const nn = geo.attributes.normal, uv = new Float32Array(cnt * 2), v = new T.Vector3(), w = new T.Vector3();
    const nm = mtx ? new T.Matrix3().getNormalMatrix(mtx) : null;
    for (let i = 0; i < cnt; i++) {
      v.fromBufferAttribute(p, i); w.fromBufferAttribute(nn, i);
      if (mtx) { v.applyMatrix4(mtx); w.applyMatrix3(nm); }
      const ax = Math.abs(w.x), ay = Math.abs(w.y), az = Math.abs(w.z);
      let a, b;
      if (ay >= ax && ay >= az) { a = v.x; b = v.z; } else if (ax >= az) { a = w.x > 0 ? -v.z : v.z; b = v.y; } else { a = w.z > 0 ? v.x : -v.x; b = v.y; }
      uv[i * 2] = a / tile; uv[i * 2 + 1] = b / tile;
    }
    geo.setAttribute("uv", new T.BufferAttribute(uv, 2));
    return geo;
  };
  // a box with rounded edges (radius r, k segments per rounded edge), centred at the origin
  G.roundBox = function (w, h, d, r, k) {
    k = k || 2; r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
    const seg = k * 2 + 1, geo = new T.BoxGeometry(1, 1, 1, seg, seg, seg).toNonIndexed();
    const pos = geo.attributes.position, nor = geo.attributes.normal, half = 0.5 / seg, box = new T.Vector3(w / 2 - r, h / 2 - r, d / 2 - r), p = new T.Vector3(), n = new T.Vector3();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i); n.copy(p);
      n.x -= Math.sign(n.x) * half; n.y -= Math.sign(n.y) * half; n.z -= Math.sign(n.z) * half; n.normalize();
      pos.setXYZ(i, box.x * Math.sign(p.x) + n.x * r, box.y * Math.sign(p.y) + n.y * r, box.z * Math.sign(p.z) + n.z * r);
      nor.setXYZ(i, n.x, n.y, n.z);
    }
    return geo;
  };
  // a flat wall in the XY plane (x 0..w, y 0..h, thickness along +z from 0 to t), with holes:
  //   {x, y, w, h, arch: 0..1 (arch rise as a share of w), pointed: bool}
  G.wall = function (w, h, t, holes, bevel) {
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.lineTo(0, 0);
    for (const o of holes || []) {
      const p = new T.Path(), x0 = o.x, x1 = o.x + o.w, y0 = o.y, yt = o.y + o.h;
      p.moveTo(x0, y0); p.lineTo(x1, y0);
      if (o.arch) {
        const rise = o.w * o.arch, ys = yt - rise; p.lineTo(x1, ys);
        if (o.pointed) { p.quadraticCurveTo(x1, ys + rise * 0.75, (x0 + x1) / 2, yt); p.quadraticCurveTo(x0, ys + rise * 0.75, x0, ys); }
        else { p.absellipse((x0 + x1) / 2, ys, o.w / 2, rise, 0, Math.PI, false); }
      } else p.lineTo(x1, yt), p.lineTo(x0, yt);
      p.lineTo(x0, y0);
      s.holes.push(p);
    }
    const bv = bevel == null ? Math.min(0.03, t * 0.2) : bevel;
    const geo = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, t - 2 * bv), bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelSegments: 2, curveSegments: 18 });
    geo.translate(0, 0, bv);
    return geo.index ? geo.toNonIndexed() : geo; // an extrusion is already non-indexed (no console warning per wall)
  };
  G.box = (w, h, d, r) => (r ? G.roundBox(w, h, d, r, 2) : new T.BoxGeometry(w, h, d).toNonIndexed());
  G.cyl = (rt, rb, h, seg, open) => new T.CylinderGeometry(rt, rb, h, seg || 12, 1, !!open).toNonIndexed();
  // place a geometry: rotate (euler XYZ radians) then translate; returns it
  G.at = function (geo, x, y, z, rx, ry, rz) {
    if (rx || ry || rz) geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)));
    geo.translate(x, y, z);
    return geo;
  };
  // merge non-indexed geometries with position + normal (+ uv when all have it)
  G.merge = function (list) {
    list = list.filter(Boolean).map((g) => (g.index ? g.toNonIndexed() : g));
    if (!list.length) return null;
    let n = 0; for (const g of list) n += g.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), hasUV = list.every((g) => g.attributes.uv), U = hasUV ? new Float32Array(n * 2) : null;
    const hasC = list.some((g) => g.attributes.color), C = hasC ? new Float32Array(n * 3).fill(1) : null;
    let o = 0;
    for (const g of list) {
      if (!g.attributes.normal) g.computeVertexNormals();
      P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3);
      if (U) U.set(g.attributes.uv.array, o * 2);
      if (C && g.attributes.color) C.set(g.attributes.color.array, o * 3);
      o += g.attributes.position.count;
    }
    const out = new T.BufferGeometry();
    out.setAttribute("position", new T.BufferAttribute(P, 3)); out.setAttribute("normal", new T.BufferAttribute(N, 3));
    if (U) out.setAttribute("uv", new T.BufferAttribute(U, 2));
    if (C) out.setAttribute("color", new T.BufferAttribute(C, 3));
    out.computeBoundingSphere(); out.computeBoundingBox();
    return out;
  };
  // a bucket that collects geometries per material and becomes merged meshes
  G.Bucket = class {
    constructor() { this.parts = new Map(); }
    add(mat, geo, uvTile) { if (!geo) return; if (uvTile) G.boxUV(geo, uvTile); if (!this.parts.has(mat)) this.parts.set(mat, []); this.parts.get(mat).push(geo); }
    build(parent, o) {
      o = o || {};
      const out = [];
      for (const [mat, list] of this.parts) {
        const geo = G.merge(list); if (!geo) continue;
        const m = new T.Mesh(geo, mat); m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; m.matrixAutoUpdate = false; m.updateMatrix();
        if (mat.alphaTest > 0 && mat.map) m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: mat.map, alphaTest: mat.alphaTest });
        parent.add(m); out.push(m);
      }
      this.parts.clear();
      return out;
    }
  };
  W3D.geo = G;
})();
/* English footer: the world3d core of the skill «ستايلات خام»: seeded noise, procedural textures drawn in code with
 * normal and roughness maps (plaster, coral stone, teak, mangrove poles, palm mats and ribs, sand, clay, palm trunk and
 * fronds, sadu, cushion cloth, a carved door, gypsum lattice, cloth, water), a material patch for world-space weathering
 * and sky-light zones, and geometry helpers. */
