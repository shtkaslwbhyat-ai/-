/* «ستايلات خام» · world3d · the renderer
 * One WebGL canvas. The scene renders into an HDR multisampled target with depth; then, in order:
 *   ambient occlusion (half res, depth-aware blur) · sun shafts ray-marched through the sun's own shadow map, with dust
 *   zones (half res) · height haze with a warm glow toward the sun · depth of field that follows the subject · bloom ·
 *   exposure, ACES filmic tone mapping, a gentle grade, vignette and grain.
 * The light: a sun with soft PCF shadows fitted to the shot every frame (texel-snapped, so nothing crawls), a sky that
 * is also the scene's environment light (PMREM), a weak hemisphere fill, and "zones" that dim the sky light indoors.
 * Every input is a number the film gives; nothing reads the clock; grain is seeded by the frame.
 *   const E = W3D.Engine.create(canvas, {quality: "best"|"good"|"draft"});
 *   E.scene, E.camera, E.sun, E.setTime("golden"|"late"|"dusk"|"night"|"noon", mixTo?, u?), E.fitShadow(center, radius)
 *   E.render({focus, blurInf, maxBlur, exposure, ao, haze, shafts, bloom, grain, frame})
 */
(function () {
  "use strict";
  const T = THREE, W3D = window.W3D;
  const W = 1080, H = 1920;

  // ---------------------------------------------------------------- better soft shadows (16-tap Vogel PCF)
  (function patchShadows() {
    const k = "shadowmap_pars_fragment", src = T.ShaderChunk[k];
    const re = /shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample\( 0, 5, phi \) \* radius, shadowCoord\.z \) \)[\s\S]*?\) \* 0\.2;/;
    if (re.test(src)) {
      T.ShaderChunk[k] = "#ifndef W3D_PCF\n#define W3D_PCF 16\n#endif\n" + src.replace(re,
        "shadow = 0.0;\n for ( int w3dK = 0; w3dK < W3D_PCF; w3dK ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( w3dK, W3D_PCF, phi ) * radius, shadowCoord.z ) );\n shadow /= float( W3D_PCF );");
      W3D.pcfPatched = true;
    } else W3D.pcfPatched = false;
  })();

  const QUALITY = {
    draft: { samples: 0, shadow: 2048, ao: 8, vol: 24, dof: 32, bloom: 4, aniso: 4, pcf: 8 },
    good: { samples: 4, shadow: 4096, ao: 12, vol: 40, dof: 48, bloom: 5, aniso: 8, pcf: 12 },
    best: { samples: 4, shadow: 8192, ao: 16, vol: 56, dof: 64, bloom: 6, aniso: 16, pcf: 16 },
  };

  // ---------------------------------------------------------------- the times of day (linear colours)
  const TIMES = {
    // az: the sun's direction in the ground plane, degrees from +x (east) toward +z (south); 214 ≈ north-west (over the sea)
    noon: { stars: 0, amb: [1.06, 1.0, 0.92], el: 62, az: 200, sun: [1.0, 0.95, 0.86], si: 4.6, zen: [0.14, 0.31, 0.7], hor: [0.62, 0.68, 0.72], sunHor: [0.78, 0.74, 0.68], ground: [0.52, 0.44, 0.33], env: 0.55, hemi: 0.18, haze: 0.0009, hazeCol: [0.62, 0.66, 0.68], glow: [0.9, 0.82, 0.68], cloud: 0.35, exposure: 0.95, lamps: 0, tint: [1, 1, 1] },
    golden: { stars: 0, amb: [1.12, 1.0, 0.84], el: 21, az: 214, sun: [1.0, 0.76, 0.5], si: 5.0, zen: [0.1, 0.23, 0.55], hor: [0.43, 0.5, 0.58], sunHor: [1.0, 0.7, 0.44], ground: [0.46, 0.35, 0.24], env: 0.62, hemi: 0.16, haze: 0.0006, hazeCol: [0.62, 0.55, 0.47], glow: [0.95, 0.62, 0.34], cloud: 0.5, exposure: 1.0, lamps: 0, tint: [1.03, 0.99, 0.94] },
    late: { stars: 0, amb: [1.14, 0.98, 0.8], el: 9, az: 212, sun: [1.0, 0.58, 0.3], si: 4.6, zen: [0.08, 0.17, 0.42], hor: [0.48, 0.45, 0.48], sunHor: [1.0, 0.55, 0.28], ground: [0.4, 0.28, 0.18], env: 0.64, hemi: 0.15, haze: 0.0011, hazeCol: [0.66, 0.5, 0.38], glow: [1.0, 0.5, 0.22], cloud: 0.55, exposure: 1.05, lamps: 0.2, tint: [1.06, 0.97, 0.88] },
    dusk: { stars: 0.45, amb: [1.0, 0.96, 1.04], el: -3, az: 210, sun: [1.0, 0.42, 0.2], si: 0.0, zen: [0.025, 0.05, 0.15], hor: [0.2, 0.2, 0.3], sunHor: [1.0, 0.42, 0.16], ground: [0.1, 0.085, 0.095], env: 1.0, hemi: 0.1, haze: 0.00035, hazeCol: [0.26, 0.22, 0.3], glow: [0.9, 0.4, 0.18], cloud: 0.55, exposure: 1.45, lamps: 1, tint: [1.0, 0.97, 1.03] },
    night: { stars: 1, amb: [0.95, 1.0, 1.08], el: 38, az: 120, sun: [0.55, 0.66, 1.0], si: 0.35, zen: [0.008, 0.014, 0.04], hor: [0.04, 0.05, 0.09], sunHor: [0.06, 0.07, 0.12], ground: [0.02, 0.02, 0.025], env: 1.0, hemi: 0.06, haze: 0.001, hazeCol: [0.05, 0.06, 0.1], glow: [0.2, 0.25, 0.4], cloud: 0.1, exposure: 1.8, lamps: 1, tint: [0.95, 0.98, 1.08] },
  };
  function lerpTime(a, b, u) {
    const o = {};
    for (const k of Object.keys(a)) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => v + (b[k][i] - v) * u) : a[k] + (b[k] - a[k]) * u;
    return o;
  }

  // ---------------------------------------------------------------- shaders
  const VS = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const DEPTH = `
uniform sampler2D tDepth; uniform vec2 uNF; uniform vec2 uTan;
float linZ(float d){ return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
vec3 viewPos(vec2 uv){ float z = linZ(texture2D(tDepth, uv).x); return vec3((uv * 2.0 - 1.0) * uTan * z, -z); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`;
  const SKY_FS = `
uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uSunHor; uniform vec3 uGround; uniform float uCloud; uniform float uDisc; uniform float uTime; uniform float uStars;
varying vec3 vDir;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * n2(p); p = p * 2.07 + vec2(5.3, 1.7); a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  vec2 hz = normalize(d.xz + 1e-5), sz = normalize(uSun.xz + 1e-5);
  float side = pow(dot(hz, sz) * 0.5 + 0.5, 3.0);
  vec3 hor = mix(uHor, uSunHor, side);
  float t = pow(clamp(h, 0.0, 1.0), 0.5);
  vec3 c = mix(hor, uZen, t);
  float mu = dot(d, uSun);
  c += uSunHor * (pow(max(mu, 0.0), 5.0) * 0.3 + pow(max(mu, 0.0), 48.0) * 0.6) * (0.4 + 0.6 * (1.0 - t));
  if (h > 0.0) {
    vec2 q = d.xz / (h + 0.06) * 0.55;
    float n = fb(q * 0.8 + vec2(uTime * 0.004, 0.0)) * 0.7 + fb(vec2(q.x * 0.25, q.y * 2.4) + 9.0) * 0.45;
    float cl = smoothstep(0.6, 0.95, n) * uCloud * smoothstep(0.02, 0.1, h) * (1.0 - smoothstep(0.5, 0.9, h));
    vec3 cc = mix(hor * 1.1 + uZen * 0.2, uSunHor * 1.3 + uSunCol * 0.2, pow(max(mu, 0.0), 3.0) * 0.8 + 0.1);
    c = mix(c, cc, cl * 0.6);
  }
  c += uSunCol * smoothstep(0.99975, 0.99992, mu) * uDisc;
  if (uStars > 0.0 && h > 0.03) { // stars: one in a few hundred cells of the sky, about two pixels wide, fixed in the sky
    vec3 sd = d * 300.0; vec3 ci = floor(sd); vec3 cf = fract(sd) - 0.5;
    float r = fract(sin(dot(ci, vec3(127.1, 311.7, 74.7))) * 43758.5453);
    float st = step(0.9955, r) * smoothstep(0.32, 0.0, length(cf)) * (0.35 + 0.65 * fract(r * 977.0));
    c += vec3(0.85, 0.9, 1.0) * st * uStars * smoothstep(0.03, 0.3, h) * 1.6;
  }
  if (h < 0.0) c = mix(hor * 0.92, uGround, smoothstep(0.0, -0.12, h));
  gl_FragColor = vec4(c, 1.0);
}`;
  const SKY_VS = "varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }";

  const AO_FS = (taps) => `${DEPTH}
uniform vec3 uKernel[${taps}]; uniform float uRadius; uniform float uPower; uniform vec2 uPx;
varying vec2 vUv;
void main(){
  float d = texture2D(tDepth, vUv).x;
  if (d >= 0.99999) { gl_FragColor = vec4(1.0); return; }
  vec3 P = viewPos(vUv);
  vec3 Pr = viewPos(vUv + vec2(uPx.x, 0.0)), Pl = viewPos(vUv - vec2(uPx.x, 0.0)), Pu = viewPos(vUv + vec2(0.0, uPx.y)), Pd = viewPos(vUv - vec2(0.0, uPx.y));
  vec3 dx = abs(Pr.z - P.z) < abs(P.z - Pl.z) ? Pr - P : P - Pl;
  vec3 dy = abs(Pu.z - P.z) < abs(P.z - Pd.z) ? Pu - P : P - Pd;
  vec3 N = normalize(cross(dx, dy));
  float a = ign(gl_FragCoord.xy) * 6.2831853;
  vec3 rv = vec3(cos(a), sin(a), 0.0);
  vec3 tg = normalize(rv - N * dot(rv, N)); vec3 bt = cross(N, tg); mat3 tbn = mat3(tg, bt, N);
  float R = uRadius * (0.6 + 0.4 * clamp(-P.z / 6.0, 0.0, 1.0));
  float occ = 0.0;
  for (int i = 0; i < ${taps}; i++){
    vec3 Q = P + tbn * uKernel[i] * R;
    vec2 q = (Q.xy / (-Q.z) / uTan) * 0.5 + 0.5;
    if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) continue;
    float sz = linZ(texture2D(tDepth, q).x);
    float range = smoothstep(0.0, 1.0, R / max(abs(-P.z - sz), 1e-4));
    occ += (sz <= -Q.z - 0.025 * R ? 1.0 : 0.0) * range;
  }
  float ao = 1.0 - occ / float(${taps});
  ao = pow(clamp(ao, 0.0, 1.0), uPower);
  float fade = smoothstep(140.0, 60.0, -P.z);
  gl_FragColor = vec4(mix(1.0, ao, fade), 0.0, 0.0, 1.0);
}`;
  // depth-aware blur for AO (r) and shafts (rgb)
  const BLUR_FS = `${DEPTH}
uniform sampler2D tSrc; uniform vec2 uDir; uniform float uSharp;
varying vec2 vUv;
void main(){
  float z0 = linZ(texture2D(tDepth, vUv).x);
  vec4 acc = vec4(0.0); float ws = 0.0;
  for (int i = -4; i <= 4; i++){
    vec2 uv = vUv + uDir * float(i);
    float z = linZ(texture2D(tDepth, uv).x);
    float w = exp(-float(i * i) / 9.0) * exp(-abs(z - z0) / max(z0, 0.05) * uSharp);
    acc += texture2D(tSrc, uv) * w; ws += w;
  }
  gl_FragColor = acc / ws;
}`;
  const VOL_FS = (steps) => `${DEPTH}
precision highp sampler2DShadow;
uniform sampler2DShadow tShadow; uniform mat4 uShadowMat; uniform mat4 uCamWorld; uniform vec3 uCamPos;
uniform vec3 uSun; uniform vec3 uSunCol; uniform float uDens; uniform float uFall; uniform float uMaxD; uniform float uG; uniform float uOn;
uniform vec3 uDMin[4]; uniform vec3 uDMax[4]; uniform vec4 uDK[4]; uniform float uTime;
varying vec2 vUv;
float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float dust(vec3 p){
  float k = 0.0;
  for (int i = 0; i < 4; i++){
    if (uDK[i].w < 0.5) continue;
    vec3 d = max(uDMin[i] - p, p - uDMax[i]);
    float sd = length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0);
    float inside = 1.0 - smoothstep(-uDK[i].y, uDK[i].y, sd);
    float sw = n3(p * uDK[i].z + vec3(0.0, uTime * 0.12, uTime * 0.05));
    k += inside * uDK[i].x * (0.45 + 0.9 * sw * sw);
  }
  return k;
}
void main(){
  if (uOn < 0.5) { gl_FragColor = vec4(0.0); return; }
  float d = texture2D(tDepth, vUv).x;
  float z = linZ(d);
  vec3 vp = vec3((vUv * 2.0 - 1.0) * uTan * z, -z);
  vec3 wp = (uCamWorld * vec4(vp, 1.0)).xyz;
  vec3 rd = wp - uCamPos; float L = length(rd); rd /= L;
  float Lm = min(L, uMaxD);
  float dt = Lm / float(${steps});
  float j = ign(gl_FragCoord.xy);
  float mu = dot(rd, uSun);
  float g = uG; float ph = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * mu, 1.5) * 0.0795775;
  float ph2 = 0.0795775 * 0.6;
  vec3 acc = vec3(0.0); float tr = 1.0;
  for (int i = 0; i < ${steps}; i++){
    float t = (float(i) + j) * dt;
    vec3 p = uCamPos + rd * t;
    float dh = uDens * exp(-max(p.y, 0.0) / uFall);
    float dd = dust(p);
    vec4 sc = uShadowMat * vec4(p, 1.0);
    float vis = 1.0;
    if (sc.x > 0.0 && sc.y > 0.0 && sc.x < 1.0 && sc.y < 1.0 && sc.z < 1.0) vis = texture(tShadow, vec3(sc.xy, sc.z - 0.0005));
    acc += vis * (dh * ph + dd * (ph * 0.7 + ph2)) * tr * dt;
    tr *= exp(-(dh + dd * 0.25) * dt);
  }
  gl_FragColor = vec4(acc * uSunCol, 1.0);
}`;
  const COMP_FS = `${DEPTH}
uniform sampler2D tCol; uniform sampler2D tAO; uniform sampler2D tVol; uniform mat4 uCamWorld; uniform vec3 uCamPos;
uniform float uAO; uniform float uHaze; uniform float uFall; uniform vec3 uHazeCol; uniform vec3 uHazeSun; uniform vec3 uGlow; uniform vec3 uSun; uniform float uVol;
uniform float uShim; uniform float uShimT; uniform vec2 uShimPx; uniform vec4 uHZ[4]; uniform float uHZk[4];
varying vec2 vUv;
float hn3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hn3(i), hn3(i + vec3(1, 0, 0)), f.x), mix(hn3(i + vec3(0, 1, 0)), hn3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hn3(i + vec3(0, 0, 1)), hn3(i + vec3(1, 0, 1)), f.x), mix(hn3(i + vec3(0, 1, 1)), hn3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
// heat shimmer: the air over hot ground and roofs (uShim), and pockets of hot air (uHZ: centre, radius; uHZk: strength)
// bend the picture by a pixel or two with a noise that rises; a pure function of the frame time
vec2 shimmer(float d0){
  vec2 nd = vUv * 2.0 - 1.0;
  vec3 rd = normalize((uCamWorld * vec4(nd * uTan, -1.0, 0.0)).xyz);
  float L0 = d0 < 0.99999 ? linZ(d0) * length(vec3(nd * uTan, 1.0)) : 3000.0;
  vec3 wp = uCamPos + rd * L0, np = wp;
  float k = 0.0;
  if (d0 < 0.99999) k += uShim * smoothstep(3.0, 16.0, L0) * (1.0 - smoothstep(8.0, 15.0, wp.y)) * (1.0 - smoothstep(110.0, 260.0, L0));
  for (int i = 0; i < 4; i++) {
    if (uHZk[i] <= 0.0) continue;
    vec4 z = uHZ[i]; vec3 oc = uCamPos - z.xyz; float b = dot(oc, rd), c2 = dot(oc, oc) - z.w * z.w, h = b * b - c2;
    if (h > 0.0) { h = sqrt(h); float t0 = max(-b - h, 0.0), t1 = min(-b + h, L0); if (t1 > t0) { k += uHZk[i] * (t1 - t0) / (2.0 * z.w); np = uCamPos + rd * (0.5 * (t0 + t1)); } }
  }
  if (k <= 0.0) return vec2(0.0);
  vec3 q = np * vec3(1.6, 2.5, 1.6) / (1.0 + L0 * 0.025) + vec3(0.0, -uShimT * 2.3, 0.0);
  vec2 o = vec2(vn3(q) - 0.5, vn3(q + vec3(7.1, 3.3, 1.9)) - 0.5);
  return o * min(k, 2.5) * uShimPx;
}
vec3 fogCol(vec3 rd){
  vec2 hz = normalize(rd.xz + 1e-5), sz = normalize(uSun.xz + 1e-5);
  float side = pow(dot(hz, sz) * 0.5 + 0.5, 3.0);
  float mu = max(dot(rd, uSun), 0.0);
  return mix(uHazeCol, uHazeSun, side) + uGlow * (pow(mu, 8.0) * 0.45 + pow(mu, 2.0) * 0.08);
}
void main(){
  float d = texture2D(tDepth, vUv).x;
  vec2 suv = vUv + ((uShim > 0.0 || uHZk[0] + uHZk[1] + uHZk[2] + uHZk[3] > 0.0) ? shimmer(d) : vec2(0.0));
  vec3 c = texture2D(tCol, suv).rgb;
  float ao = texture2D(tAO, vUv).r;
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float aoK = mix(ao, 1.0, smoothstep(0.5, 3.0, lum) * 0.55);
  c *= mix(1.0, aoK, uAO);
  float e = exp(-max(uCamPos.y, 0.0) / uFall);
  if (d < 0.99999) {
    float z = linZ(d);
    vec3 vp = vec3((vUv * 2.0 - 1.0) * uTan * z, -z);
    vec3 wp = (uCamWorld * vec4(vp, 1.0)).xyz;
    vec3 rd = wp - uCamPos; float L = length(rd); rd /= L;
    float k = (wp.y - uCamPos.y) / uFall;
    float od = uHaze * e * L * (abs(k) > 1e-3 ? (1.0 - exp(-k)) / k : 1.0);
    float tr = exp(-od);
    float farK = mix(1.0, 0.8, smoothstep(1500.0, 12000.0, L));
    c = c * tr + fogCol(rd) * farK * (1.0 - tr);
  } else {
    // the sky: the same height haze along an endless ray, so the far sea and the sky meet without a seam
    vec3 rd = normalize((uCamWorld * vec4((vUv * 2.0 - 1.0) * uTan, -1.0, 0.0)).xyz);
    float od = min(uHaze * e * uFall / max(rd.y, 0.0015), 40.0);
    float tr = exp(-od);
    c = c * tr + fogCol(rd) * (1.0 - tr);
  }
  c += texture2D(tVol, vUv).rgb * uVol;
  gl_FragColor = vec4(c, 1.0);
}`;
  // depth of field: CoC from depth (px at full res), gather at half res on a Vogel disc
  const DOF_FS = (taps) => `${DEPTH}
uniform sampler2D tCol; uniform float uFocus; uniform float uK; uniform float uMax; uniform vec2 uPx;
varying vec2 vUv;
float coc(vec2 uv){ float z = linZ(texture2D(tDepth, uv).x); return clamp(abs(1.0 / uFocus - 1.0 / z) * uK, 0.0, uMax); }
float zat(vec2 uv){ return linZ(texture2D(tDepth, uv).x); }
void main(){
  float c0 = coc(vUv), z0 = zat(vUv);
  // near blur spreads over its edges: look for a near, blurred neighbour
  float R = c0;
  for (int i = 0; i < 8; i++){ float a = float(i) * 0.785398; vec2 o = vec2(cos(a), sin(a)) * uMax * 0.7 * uPx; vec2 uv = vUv + o; float zz = zat(uv); if (zz < uFocus && zz < z0) R = max(R, min(coc(uv), uMax) * 0.85); }
  vec3 acc = texture2D(tCol, vUv).rgb; float ws = 1.0;
  if (R > 0.75) {
    for (int i = 1; i < ${taps}; i++){
      float fi = float(i);
      float r = sqrt(fi / float(${taps})) * R;
      float a = fi * 2.39996323;
      vec2 uv = vUv + vec2(cos(a), sin(a)) * r * uPx;
      float cs = coc(uv), zs = zat(uv);
      float w = smoothstep(r - 1.5, r + 0.5, cs);
      if (zs > z0) w *= smoothstep(r - 1.5, r + 0.5, c0);
      acc += texture2D(tCol, uv).rgb * w; ws += w;
    }
  }
  gl_FragColor = vec4(acc / ws, smoothstep(0.6, 2.2, R));
}`;
  const BRIGHT_FS = `uniform sampler2D tSrc; uniform float uThr; varying vec2 vUv;
void main(){ vec3 c = texture2D(tSrc, vUv).rgb; float l = max(c.r, max(c.g, c.b)); float k = smoothstep(uThr, uThr * 2.5, l); gl_FragColor = vec4(min(c * k, vec3(40.0)), 1.0); }`;
  const DOWN_FS = `uniform sampler2D tSrc; uniform vec2 uPx; varying vec2 vUv;
void main(){ vec3 c = texture2D(tSrc, vUv).rgb * 4.0; c += texture2D(tSrc, vUv + vec2(-1, -1) * uPx).rgb + texture2D(tSrc, vUv + vec2(1, -1) * uPx).rgb + texture2D(tSrc, vUv + vec2(-1, 1) * uPx).rgb + texture2D(tSrc, vUv + vec2(1, 1) * uPx).rgb; gl_FragColor = vec4(c / 8.0, 1.0); }`;
  const UP_FS = `uniform sampler2D tSrc; uniform sampler2D tPrev; uniform vec2 uPx; uniform float uW; varying vec2 vUv;
void main(){ vec3 c = vec3(0.0);
  c += texture2D(tSrc, vUv + vec2(-2.0, 0.0) * uPx).rgb + texture2D(tSrc, vUv + vec2(2.0, 0.0) * uPx).rgb + texture2D(tSrc, vUv + vec2(0.0, -2.0) * uPx).rgb + texture2D(tSrc, vUv + vec2(0.0, 2.0) * uPx).rgb;
  c += (texture2D(tSrc, vUv + vec2(-1.0, -1.0) * uPx).rgb + texture2D(tSrc, vUv + vec2(1.0, -1.0) * uPx).rgb + texture2D(tSrc, vUv + vec2(-1.0, 1.0) * uPx).rgb + texture2D(tSrc, vUv + vec2(1.0, 1.0) * uPx).rgb) * 2.0;
  gl_FragColor = vec4(c / 12.0 + texture2D(tPrev, vUv).rgb * uW, 1.0); }`;
  const FINAL_FS = `uniform sampler2D tCol; uniform sampler2D tDof; uniform sampler2D tBloom; uniform float uBloom; uniform float uExp;
uniform vec3 uTint; uniform float uSat; uniform float uContrast; uniform vec3 uShadowTone; uniform vec3 uHighTone; uniform float uVign; uniform float uGrain; uniform float uFrame; uniform float uDofOn;
varying vec2 vUv;
vec3 aces(vec3 x){ const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14; return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0); }
float hh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main(){
  vec3 c = texture2D(tCol, vUv).rgb;
  if (uDofOn > 0.5) { vec4 df = texture2D(tDof, vUv); c = mix(c, df.rgb, df.a); }
  c += texture2D(tBloom, vUv).rgb * uBloom;
  c *= uExp * uTint;
  c = aces(c);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSat);
  c = mix(c, c * uShadowTone, (1.0 - smoothstep(0.0, 0.45, l)) * 0.5);
  c = mix(c, c * uHighTone, smoothstep(0.45, 1.0, l) * 0.5);
  c = clamp((c - 0.5) * uContrast + 0.5, 0.0, 1.0);
  vec2 q = (vUv - 0.5) * vec2(1.0, 1.35);
  c *= 1.0 - uVign * smoothstep(0.32, 0.95, length(q));
  vec4 o = linearToOutputTexel(vec4(c, 1.0));
  float g = hh(gl_FragCoord.xy + vec2(uFrame * 13.37, uFrame * 7.11)) - 0.5;
  o.rgb += g * uGrain * (0.6 + 0.8 * (1.0 - abs(l - 0.5) * 2.0));
  gl_FragColor = vec4(o.rgb, 1.0);
}`;

  function create(canvas, opts) {
    opts = opts || {};
    const Q = Object.assign({}, QUALITY[opts.quality || "best"] || QUALITY.best, opts.override || {});
    const R = new T.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance", stencil: false, alpha: false });
    R.setPixelRatio(1); R.setSize(W, H, false);
    R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.NoToneMapping;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
    W3D.setAniso(Math.min(Q.aniso, R.capabilities.getMaxAnisotropy()));
    T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replace(/#define W3D_PCF \d+/, "#define W3D_PCF " + Q.pcf);

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(38, W / H, 0.05, 40000);
    // the sun and the fill
    const sun = new T.DirectionalLight(0xffffff, 4);
    sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow);
    sun.shadow.bias = -0.00015; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
    Object.assign(sun.shadow.camera, { near: 1, far: 400 });
    scene.add(sun, sun.target);
    const hemi = new T.HemisphereLight(0xbcd2ff, 0x8a6a48, 0.15); scene.add(hemi);
    // the sky dome (also the environment light)
    const skyU = { uSun: { value: new T.Vector3(0, 1, 0) }, uSunCol: { value: new T.Color() }, uZen: { value: new T.Color() }, uHor: { value: new T.Color() }, uSunHor: { value: new T.Color() }, uGround: { value: new T.Color() }, uCloud: { value: 0.4 }, uDisc: { value: 40 }, uTime: { value: 0 }, uStars: { value: 0 } };
    const skyMat = new T.ShaderMaterial({ uniforms: skyU, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: T.BackSide, depthWrite: false, depthTest: true, fog: false, toneMapped: false });
    const sky = new T.Mesh(new T.SphereGeometry(30000, 48, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = -100; scene.add(sky);
    const envScene = new T.Scene(); const envSky = new T.Mesh(new T.SphereGeometry(100, 48, 24), new T.ShaderMaterial({ uniforms: skyU, vertexShader: "varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: SKY_FS, side: T.BackSide, depthWrite: false })); envScene.add(envSky);
    const pmrem = new T.PMREMGenerator(R);
    let envRT = null, envKey = "";

    // render targets
    const half = (w, h, type) => new T.WebGLRenderTarget(w, h, { type: type || T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    const depthTex = new T.DepthTexture(W, H); depthTex.type = T.FloatType;
    const rtScene = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: Q.samples, depthTexture: depthTex, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    const HW = W >> 1, HH = H >> 1;
    const rtAO = half(HW, HH, T.UnsignedByteType), rtAO2 = half(HW, HH, T.UnsignedByteType);
    const rtVol = half(HW, HH), rtVol2 = half(HW, HH);
    const rtComp = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, depthBuffer: false });
    const rtDof = half(HW, HH);
    const bloomRT = []; { let w = HW, h = HH; for (let i = 0; i < Q.bloom; i++) { bloomRT.push(half(w, h)); w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); } }
    const bloomUp = bloomRT.map((rt) => half(rt.width, rt.height));
    const rtBright = half(HW, HH);

    const quadScene = new T.Scene(), quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadScene.add(quad);
    const depthU = () => ({ tDepth: { value: depthTex }, uNF: { value: new T.Vector2(0.05, 40000) }, uTan: { value: new T.Vector2(1, 1) } });
    const mk = (fs, u, o) => new T.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false }, o || {}));
    // AO kernel (seeded)
    const r = W3D.rng(1234), kernel = [];
    for (let i = 0; i < Q.ao; i++) { const v = new T.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 0.85 + 0.15).normalize(); let s = i / Q.ao; s = 0.12 + 0.88 * s * s; v.multiplyScalar(s * (0.5 + 0.5 * r())); kernel.push(v); }
    const mAO = mk(AO_FS(Q.ao), Object.assign(depthU(), { uKernel: { value: kernel }, uRadius: { value: 0.55 }, uPower: { value: 1.4 }, uPx: { value: new T.Vector2(1 / W, 1 / H) } }));
    const mBlur = mk(BLUR_FS, Object.assign(depthU(), { tSrc: { value: null }, uDir: { value: new T.Vector2() }, uSharp: { value: 12 } }));
    const dustU = { uDMin: { value: [0, 1, 2, 3].map(() => new T.Vector3()) }, uDMax: { value: [0, 1, 2, 3].map(() => new T.Vector3()) }, uDK: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, 0.3, 1.5, 0)) } };
    const mVol = mk(VOL_FS(Q.vol), Object.assign(depthU(), dustU, { tShadow: { value: null }, uShadowMat: { value: new T.Matrix4() }, uCamWorld: { value: new T.Matrix4() }, uCamPos: { value: new T.Vector3() }, uSun: { value: new T.Vector3() }, uSunCol: { value: new T.Color() }, uDens: { value: 0.004 }, uFall: { value: 30 }, uMaxD: { value: 60 }, uG: { value: 0.55 }, uOn: { value: 1 }, uTime: { value: 0 } }));
    const mComp = mk(COMP_FS, Object.assign(depthU(), { tCol: { value: rtScene.texture }, tAO: { value: rtAO.texture }, tVol: { value: rtVol.texture }, uCamWorld: { value: new T.Matrix4() }, uCamPos: { value: new T.Vector3() }, uAO: { value: 1 }, uHaze: { value: 0.002 }, uFall: { value: 40 }, uHazeCol: { value: new T.Color() }, uHazeSun: { value: new T.Color() }, uGlow: { value: new T.Color() }, uSun: { value: new T.Vector3() }, uVol: { value: 1 }, uShim: { value: 0 }, uShimT: { value: 0 }, uShimPx: { value: new T.Vector2(3 / W, 3 / H) }, uHZ: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, -100, 0, 1)) }, uHZk: { value: [0, 0, 0, 0] } }));
    const mDof = mk(DOF_FS(Q.dof), Object.assign(depthU(), { tCol: { value: rtComp.texture }, uFocus: { value: 5 }, uK: { value: 0 }, uMax: { value: 24 }, uPx: { value: new T.Vector2(1 / W, 1 / H) } }));
    const mBright = mk(BRIGHT_FS, { tSrc: { value: rtComp.texture }, uThr: { value: 1.6 } });
    const mDown = mk(DOWN_FS, { tSrc: { value: null }, uPx: { value: new T.Vector2() } });
    const mUp = mk(UP_FS, { tSrc: { value: null }, tPrev: { value: null }, uPx: { value: new T.Vector2() }, uW: { value: 1 } });
    const black = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;
    const mFinal = mk(FINAL_FS, { tCol: { value: rtComp.texture }, tDof: { value: rtDof.texture }, tBloom: { value: black }, uBloom: { value: 0.12 }, uExp: { value: 1 }, uTint: { value: new T.Vector3(1, 1, 1) }, uSat: { value: 1.05 }, uContrast: { value: 1.04 }, uShadowTone: { value: new T.Vector3(0.94, 0.99, 1.06) }, uHighTone: { value: new T.Vector3(1.04, 1.0, 0.94) }, uVign: { value: 0.22 }, uGrain: { value: 0.022 }, uFrame: { value: 0 }, uDofOn: { value: 1 } });

    function pass(mat, target) { quad.material = mat; R.setRenderTarget(target || null); R.render(quadScene, quadCam); }

    // ---------------------------------------------------------- time of day
    let cur = TIMES.golden, sunDir = new T.Vector3(0, 1, 0);
    const lamps = []; // emissive materials and lights that switch on at dusk: {mat, k} or {light, k}
    function setTime(name, mixTo, u) {
      let t = TIMES[name] || TIMES.golden;
      if (mixTo && TIMES[mixTo] && u > 0) t = lerpTime(t, TIMES[mixTo], Math.min(1, u));
      if (typeof name === "object") t = Object.assign({}, TIMES.golden, name);
      cur = t;
      const el = (t.el * Math.PI) / 180, az = (t.az * Math.PI) / 180;
      // az: compass-like angle in the xz plane measured from +x toward +z
      sunDir.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)).normalize();
      sun.color.setRGB(t.sun[0], t.sun[1], t.sun[2]); sun.intensity = Math.max(0, t.si) * Math.min(1, Math.max(0, (t.el + 1.5) / 3));
      hemi.color.setRGB(t.zen[0] * 1.6 + 0.2, t.zen[1] * 1.6 + 0.2, t.zen[2] * 1.6 + 0.2); hemi.groundColor.setRGB(t.ground[0], t.ground[1], t.ground[2]); hemi.intensity = t.hemi;
      skyU.uSun.value.copy(sunDir); skyU.uSunCol.value.setRGB(t.sun[0], t.sun[1], t.sun[2]);
      skyU.uZen.value.setRGB(t.zen[0], t.zen[1], t.zen[2]); skyU.uHor.value.setRGB(t.hor[0], t.hor[1], t.hor[2]); skyU.uSunHor.value.setRGB(t.sunHor[0], t.sunHor[1], t.sunHor[2]);
      skyU.uGround.value.setRGB(t.ground[0], t.ground[1], t.ground[2]); skyU.uCloud.value = t.cloud; skyU.uStars.value = t.stars || 0; skyU.uDisc.value = t.el > -1 ? 60 : 0;
      scene.environmentIntensity = t.env;
      const ab = t.amb || [1, 1, 1]; W3D.zones.uniforms.w3dAmbTint.value.set(ab[0], ab[1], ab[2]);
      for (const L of lamps) { if (L.mat) L.mat.emissiveIntensity = L.k * t.lamps; if (L.light) L.light.intensity = L.k * t.lamps; }
      // environment: rebuilt only when the sky changed (the key is a pure function of the time)
      const key = [t.el, t.az, t.zen, t.hor, t.sunHor, t.ground, t.cloud].flat().map((v) => (+v).toFixed(3)).join(",");
      if (key !== envKey) {
        envKey = key;
        const old = envRT; envRT = pmrem.fromScene(envScene, 0, 0.1, 1000); scene.environment = envRT.texture;
        if (old) old.dispose();
      }
      return t;
    }

    // ---------------------------------------------------------- shadows fitted to the shot (texel-snapped)
    const _R = new T.Vector3(), _U = new T.Vector3(), _c = new T.Vector3();
    function fitShadow(center, radius, o) {
      o = o || {};
      radius = Math.max(2, radius);
      const d = sunDir.y > 0.02 ? sunDir : _c.set(sunDir.x, 0.02, sunDir.z).normalize();
      _R.set(0, 1, 0).cross(d).normalize(); _U.copy(d).cross(_R).normalize();
      const texel = (2 * radius) / Q.shadow;
      const cx = Math.round(center.dot(_R) / texel) * texel, cy = Math.round(center.dot(_U) / texel) * texel, cz = center.dot(d);
      const c = new T.Vector3().addScaledVector(_R, cx).addScaledVector(_U, cy).addScaledVector(d, cz);
      const back = o.back || 160;
      sun.position.copy(c).addScaledVector(d, back); sun.target.position.copy(c);
      sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
      const sc = sun.shadow.camera; sc.left = -radius; sc.right = radius; sc.top = radius; sc.bottom = -radius; sc.near = 1; sc.far = back + (o.depth || 80); sc.updateProjectionMatrix();
      // penumbra about 3.5 cm (more for a big box), in texels
      sun.shadow.radius = Math.max(1.2, Math.min(9, (o.penumbra || 0.035) / texel));
      sun.shadow.normalBias = Math.max(0.01, texel * 1.6);
      sun.shadow.bias = -0.00012 * Math.max(1, radius / 20);
    }

    // ---------------------------------------------------------- frame
    const dustZones = []; // {min, max, k, soft, freq}
    function setDust(list) { dustZones.length = 0; for (const z of list || []) dustZones.push(z); }
    const camW = new T.Matrix4();
    function render(L) {
      L = L || {};
      const t = cur;
      camera.updateMatrixWorld(); camera.updateProjectionMatrix();
      sky.position.copy(camera.position);
      const tanY = Math.tan((camera.fov * Math.PI) / 360), tanX = tanY * camera.aspect;
      for (const m of [mAO, mBlur, mVol, mComp, mDof]) { m.uniforms.uNF.value.set(camera.near, camera.far); m.uniforms.uTan.value.set(tanX, tanY); }
      const time = L.time || 0;
      skyU.uTime.value = time; W3D.zones.uniforms.w3dTime.value = time;
      // 1. the scene (the shadow map renders first, inside this call)
      R.setRenderTarget(rtScene); R.setClearColor(0x000000, 1); R.clear(); R.render(scene, camera);
      // 2. AO
      if ((L.ao == null ? 1 : L.ao) > 0) {
        mAO.uniforms.uRadius.value = L.aoRadius || 0.55;
        pass(mAO, rtAO);
        mBlur.uniforms.uSharp.value = 14;
        mBlur.uniforms.tSrc.value = rtAO.texture; mBlur.uniforms.uDir.value.set(1.5 / HW, 0); pass(mBlur, rtAO2);
        mBlur.uniforms.tSrc.value = rtAO2.texture; mBlur.uniforms.uDir.value.set(0, 1.5 / HH); pass(mBlur, rtAO);
      } else { R.setRenderTarget(rtAO); R.setClearColor(0xffffff, 1); R.clear(); R.setClearColor(0x000000, 1); }
      // 3. sun shafts through the shadow map, with dust
      camW.copy(camera.matrixWorld);
      const shafts = L.shafts == null ? 1 : L.shafts;
      if (shafts > 0 && sun.intensity > 0.01 && sun.shadow.map) {
        const u = mVol.uniforms;
        u.tShadow.value = sun.shadow.map.depthTexture; u.uShadowMat.value.copy(sun.shadow.matrix);
        u.uCamWorld.value.copy(camW); u.uCamPos.value.copy(camera.position); u.uSun.value.copy(sunDir);
        u.uSunCol.value.copy(sun.color).multiplyScalar(sun.intensity * shafts);
        u.uDens.value = L.shaftHaze == null ? t.haze * 1.6 : L.shaftHaze; u.uFall.value = 28; u.uMaxD.value = L.shaftDist || 70; u.uG.value = 0.55; u.uOn.value = 1; u.uTime.value = time;
        for (let i = 0; i < 4; i++) {
          const z = dustZones[i];
          if (z) { u.uDMin.value[i].fromArray(z.min); u.uDMax.value[i].fromArray(z.max); u.uDK.value[i].set(z.k, z.soft || 0.3, z.freq || 1.6, 1); } else u.uDK.value[i].w = 0;
        }
        pass(mVol, rtVol);
        mBlur.uniforms.uSharp.value = 6;
        mBlur.uniforms.tSrc.value = rtVol.texture; mBlur.uniforms.uDir.value.set(1.6 / HW, 0); pass(mBlur, rtVol2);
        mBlur.uniforms.tSrc.value = rtVol2.texture; mBlur.uniforms.uDir.value.set(0, 1.6 / HH); pass(mBlur, rtVol);
      } else { R.setRenderTarget(rtVol); R.setClearColor(0x000000, 1); R.clear(); }
      // 4. composite: AO, haze, shafts
      {
        const u = mComp.uniforms;
        u.uCamWorld.value.copy(camW); u.uCamPos.value.copy(camera.position); u.uSun.value.copy(sunDir);
        u.uAO.value = L.ao == null ? 1 : L.ao; u.uHaze.value = (L.haze == null ? 1 : L.haze) * t.haze; u.uFall.value = L.hazeFall || 60;
        u.uHazeCol.value.setRGB(t.hor[0], t.hor[1], t.hor[2]); u.uHazeSun.value.setRGB(t.sunHor[0], t.sunHor[1], t.sunHor[2]); u.uGlow.value.setRGB(t.glow[0], t.glow[1], t.glow[2]); u.uVol.value = 1;
        u.uShim.value = L.shim || 0; u.uShimT.value = time;
        const hz = L.hz || [];
        for (let i = 0; i < 4; i++) { const z = hz[i]; if (z && z.k > 0) { u.uHZ.value[i].set(z.c[0], z.c[1], z.c[2], z.r); u.uHZk.value[i] = z.k; } else u.uHZk.value[i] = 0; }
        pass(mComp, rtComp);
      }
      // 5. depth of field
      const blurInf = L.blurInf == null ? 6 : L.blurInf;
      const dofOn = blurInf > 0.05;
      if (dofOn) {
        const focus = Math.max(0.1, L.focus || 5);
        mDof.uniforms.uFocus.value = focus; mDof.uniforms.uK.value = blurInf * focus; mDof.uniforms.uMax.value = L.maxBlur || 26;
        pass(mDof, rtDof);
      }
      // 6. bloom
      let bloomTex = black;
      if ((L.bloom == null ? 1 : L.bloom) > 0 && bloomRT.length) {
        mBright.uniforms.uThr.value = L.bloomThr || 1.4; pass(mBright, rtBright);
        let src = rtBright;
        for (let i = 0; i < bloomRT.length; i++) { mDown.uniforms.tSrc.value = src.texture; mDown.uniforms.uPx.value.set(1 / src.width, 1 / src.height); pass(mDown, bloomRT[i]); src = bloomRT[i]; }
        let prev = black;
        for (let i = bloomRT.length - 1; i >= 0; i--) { mUp.uniforms.tSrc.value = bloomRT[i].texture; mUp.uniforms.tPrev.value = i === bloomRT.length - 1 ? black : prev; mUp.uniforms.uPx.value.set(1 / bloomRT[i].width, 1 / bloomRT[i].height); mUp.uniforms.uW.value = 1; pass(mUp, bloomUp[i]); prev = bloomUp[i].texture; }
        bloomTex = bloomUp[0].texture;
      }
      // 7. tone map, grade, grain → the canvas
      const u = mFinal.uniforms;
      u.tBloom.value = bloomTex; u.uBloom.value = L.bloomK == null ? 0.1 : L.bloomK; u.uDofOn.value = dofOn ? 1 : 0;
      u.uExp.value = (L.exposure == null ? 1 : L.exposure) * t.exposure;
      const tint = L.tint || t.tint; u.uTint.value.set(tint[0], tint[1], tint[2]);
      u.uSat.value = L.sat == null ? 1.06 : L.sat; u.uContrast.value = L.contrast == null ? 1.05 : L.contrast; u.uVign.value = L.vign == null ? 0.24 : L.vign;
      u.uGrain.value = L.grain == null ? 0.02 : L.grain; u.uFrame.value = L.frame || 0;
      const st = L.shadowTone || [0.94, 0.99, 1.06], ht = L.highTone || [1.04, 1.0, 0.94]; u.uShadowTone.value.set(st[0], st[1], st[2]); u.uHighTone.value.set(ht[0], ht[1], ht[2]);
      pass(mFinal, null);
    }

    function info() {
      const gl = R.getContext(), ext = gl.getExtension("WEBGL_debug_renderer_info");
      return { gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "?", pcf: W3D.pcfPatched, quality: opts.quality || "best", shadow: Q.shadow, aniso: R.capabilities.getMaxAnisotropy() };
    }

    setTime("golden");
    return { renderer: R, scene, camera, sun, hemi, sky, get sunDir() { return sunDir; }, get time() { return cur; }, setTime, fitShadow, render, setDust, lamps, TIMES, Q, info, W, H };
  }

  W3D.Engine = { create, TIMES, QUALITY, W, H };
})();
/* English footer: the world3d renderer of «ستايلات خام»: HDR scene target, sky dome that also lights the scene through
 * PMREM, a sun with texel-snapped soft PCF shadows fitted to each shot, half-res AO, sun shafts ray-marched through the
 * shadow map with dust zones, height haze with sun glow, depth of field, bloom, ACES tone mapping, grade, vignette and
 * seeded grain; times of day golden, late, dusk, night, noon; quality switch draft/good/best. */
