/* «ستايلات خام» · world3d · flat character planes that live in the world (look 2).
 * A card is a drawing (canvas or texture, transparent background) standing on the ground:
 *   - it turns to the camera about its vertical axis;
 *   - it takes the scene's light: warm where the sun reaches it, cooler and darker in shade (it samples the sun's
 *     shadow map like any surface; its own shadow caster is stepped out of the way so it never shades itself),
 *     the sky light (dimmed indoors by the zones) and an optional roundness that shades its far side a little;
 *   - a second, invisible plane turned to the sun casts its shadow on the ground and walls;
 *   - it writes depth, so the depth of field, the haze, the AO and the sun shafts treat it like the set;
 *   - a soft contact blob grounds its feet.
 *   const c = world.card({canvas, height: 1.35, at: [x, y, z], pivot: [0.5, 0.02], round: 0.3, contact: 0.4});
 *   c.set({at, height, map, flipX, visible}); c.obj (THREE.Group)
 *   world.adoptCard(person)   for a «ستيكمان خام» person ({obj, canvas}): swaps its face material for the lit one,
 *                              adds the contact blob; keep calling person.set(state, t, world.camPos, world.sunDir).
 */
(function () {
  "use strict";
  const T = THREE, W3D = window.W3D;

  function cardMaterial(map, o) {
    o = o || {};
    const m = new T.MeshStandardMaterial({ map, alphaTest: o.alphaTest == null ? 0.5 : o.alphaTest, side: T.DoubleSide, roughness: 0.92, metalness: 0, color: new T.Color(o.color || "#ffffff") });
    m.alphaToCoverage = true;
    const U = { uCardSun: { value: new T.Vector3(0, 1, 0) }, uCardSelf: { value: o.self == null ? 0.45 : o.self }, uCardFlat: { value: o.flat == null ? 0.85 : o.flat }, uCardRound: { value: o.round == null ? 0.3 : o.round }, uCardLift: { value: o.lift == null ? 0.0 : o.lift } };
    m.userData.cardU = U;
    W3D.patch(m, {
      zone: true,
      extraFrag(sh) {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = "uniform vec3 uCardSun; uniform float uCardSelf;\n" + sh.vertexShader.replace("#include <shadowmap_vertex>",
          "vec4 w3dWP = worldPosition; worldPosition.xyz += uCardSun * uCardSelf;\n#include <shadowmap_vertex>\nworldPosition = w3dWP;");
        sh.fragmentShader = "uniform vec3 uCardSun; uniform float uCardFlat; uniform float uCardRound; uniform float uCardLift;\n" + sh.fragmentShader.replace("#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
           {
             // a normal that faces the sun and the sky (the drawing is lit evenly where the sun reaches it) ...
             vec3 nSun = normalize((viewMatrix * vec4(normalize(uCardSun + vec3(0.0, 0.7, 0.0)), 0.0)).xyz);
             // ... bent like a cylinder across the drawing, so the side away from the sun shades a little
             #ifdef USE_MAP
               float cx = (vMapUv.x - 0.5) * 2.0;
             #else
               float cx = 0.0;
             #endif
             vec3 nCyl = normalize(vec3(sin(cx * 1.2), 0.15, cos(cx * 1.2)));
             normal = normalize(mix(nSun, nCyl, uCardRound * (1.0 - uCardFlat * 0.3)));
           }`).replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uCardLift;");
      },
    });
    m.customProgramCacheKey = () => "w3d-card";
    return m;
  }

  // a soft dark blob texture for contact shadows
  let BLOB = null;
  function blobTex() {
    if (BLOB) return BLOB;
    const N = 128, d = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = (x + 0.5) / N * 2 - 1, dy = (y + 0.5) / N * 2 - 1, r = Math.hypot(dx, dy); const a = Math.pow(Math.max(0, 1 - r), 1.8); const i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = Math.round(a * 255); }
    BLOB = new T.DataTexture(d, N, N); BLOB.needsUpdate = true; BLOB.magFilter = T.LinearFilter; BLOB.minFilter = T.LinearFilter;
    return BLOB;
  }
  function contactBlob(w, k) {
    const m = new T.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: k, color: 0x000000, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const g = new T.PlaneGeometry(w, w * 0.55); g.rotateX(-Math.PI / 2);
    const mesh = new T.Mesh(g, m); mesh.renderOrder = 1; mesh.position.y = 0.006;
    return mesh;
  }

  function install(world) {
    const E = world.E;
    world.sunDir = E.sunDir;
    Object.defineProperty(world, "camPos", { get: () => E.camera.position });

    world.card = function (o) {
      o = o || {};
      let tex = o.map || null;
      if (!tex && o.canvas) { tex = new T.CanvasTexture(o.canvas); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; }
      const img = o.canvas || (tex && tex.image) || { width: 1, height: 2 };
      let H = o.height || 1.7, Wd = o.width || H * (img.width / img.height);
      const pv = o.pivot || [0.5, 0.0];
      const geo = new T.PlaneGeometry(1, 1); geo.translate(0.5 - pv[0], 0.5 - pv[1], 0);
      const mat = cardMaterial(tex, o);
      const face = new T.Mesh(geo, mat); face.castShadow = false; face.receiveShadow = true; face.scale.set(Wd, H, 1);
      const casterMat = new T.MeshBasicMaterial({ map: tex, alphaTest: 0.5, colorWrite: false, depthWrite: false, side: T.DoubleSide });
      const caster = new T.Mesh(geo, casterMat); caster.castShadow = o.castShadow !== false; caster.receiveShadow = false; caster.scale.copy(face.scale);
      caster.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: 0.5, side: T.DoubleSide });
      const obj = new T.Group(); obj.add(face, caster);
      const blob = o.contact === 0 ? null : contactBlob(Wd * 0.9, o.contact == null ? 0.38 : o.contact);
      if (blob) obj.add(blob);
      if (o.at) obj.position.fromArray(o.at);
      E.scene.add(obj);
      const card = {
        obj, face, caster, blob, material: mat, texture: tex,
        set(s) {
          s = s || {};
          if (s.at) obj.position.fromArray(s.at);
          if (s.height || s.width) { H = s.height || H; Wd = s.width || H * (img.width / img.height); face.scale.set(Wd, H, 1); caster.scale.copy(face.scale); if (blob) blob.scale.set(Wd / (o.width || Wd), 1, Wd / (o.width || Wd)); }
          if (s.map && s.map !== tex) { tex = s.map; mat.map = tex; casterMat.map = tex; caster.customDepthMaterial.map = tex; mat.needsUpdate = casterMat.needsUpdate = caster.customDepthMaterial.needsUpdate = true; }
          if (s.flipX != null) face.scale.x = Math.abs(face.scale.x) * (s.flipX ? -1 : 1);
          if (s.visible != null) obj.visible = s.visible;
          if (s.dirty && tex) tex.needsUpdate = true;
        },
        update() {
          const cp = E.camera.position, p = obj.position;
          face.rotation.y = Math.atan2(cp.x - p.x, cp.z - p.z);
          const sd = E.sunDir; caster.rotation.y = Math.atan2(sd.x, sd.z);
          mat.userData.cardU.uCardSun.value.copy(sd);
        },
      };
      world.cards.push(card);
      return card;
    };

    // a «ستيكمان خام» person: {obj (Group with face + shadow meshes), canvas}
    world.adoptCard = function (person, o) {
      o = o || {};
      const face = person.obj.children[0], shadow = person.obj.children[1];
      const old = face.material, mat = cardMaterial(old.map, o);
      mat.color.copy(old.color);
      face.material = mat; face.receiveShadow = true;
      if (shadow) { shadow.castShadow = true; shadow.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: old.map, alphaTest: 0.5, side: T.DoubleSide }); }
      const blob = o.contact === 0 ? null : contactBlob((person.height || 1.8) * 0.55, o.contact == null ? 0.38 : o.contact);
      if (blob) person.obj.add(blob);
      if (!person.obj.parent) E.scene.add(person.obj);
      const card = { obj: person.obj, face, caster: shadow, blob, material: mat, update() { mat.userData.cardU.uCardSun.value.copy(E.sunDir); } };
      world.cards.push(card);
      return card;
    };

    world.onFrame(() => { for (const c of world.cards) c.update(); });
  }

  W3D.cardMaterial = cardMaterial;
  W3D.Cards = { install, cardMaterial, contactBlob };
})();
/* English footer: flat character planes for the world3d layer: camera-facing cards that take the sun's shadow and the
 * sky light (dimmed indoors), cast their own shadow through a hidden sun-facing plane, write depth for the depth of
 * field and haze, and stand on a soft contact blob; also adopts «ستيكمان خام» people as they are. */
