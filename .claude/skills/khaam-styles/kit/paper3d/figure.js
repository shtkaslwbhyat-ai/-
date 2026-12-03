/* «ستايلات خام» — look 2: a flat drawn character standing in a three.js world, never a sticker.
 * The picture (Cast rig) goes on a plane that always turns to the camera, with a lit material (MeshStandardMaterial):
 *  - it takes the scene's lights (sun, sky, bounce, environment) through a soft normal map (the head is a sphere,
 *    the robe a cylinder), so the side that faces the sun is warm and the other side cooler;
 *  - it receives the world's shadows (a door's light, a wall's shade) without shadowing itself: its shadow lookup is
 *    moved onto the sun-facing caster plane, a little toward the sun;
 *  - a second, invisible plane turns to the sun and casts the figure's shadow into the world's shadow map;
 *  - a soft contact shadow sits under the feet (it grounds the figure even in the shade);
 *  - it writes depth (alpha-tested), so the world's depth of field and haze blur and fade it like everything else.
 *   const f = Figure.make(rig, {contact: 0.5});  scene.add(f.obj);
 *   f.update({state, t, camera, sun (direction toward the sun), res, lie: {yaw}})
 */
(function () {
  "use strict";
  const T = THREE;
  let blobTex = null;
  function blob() {
    if (blobTex) return blobTex;
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.35, "rgba(0,0,0,0.75)"); g.addColorStop(0.7, "rgba(0,0,0,0.22)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    blobTex = new T.CanvasTexture(c); return blobTex;
  }

  const RE_DIRECT = /float dotNL = saturate\( dot\( geometryNormal, directLight\.direction \) \);\s*vec3 irradiance = dotNL \* directLight\.color;/;
  let warned = false;
  // worldPatch (optional): the host world's own material patch (world3d: W3D.patch, which dims sky light indoors);
  // it runs first, then ours (they touch different shader chunks)
  function patch(mat, U, worldPatch) {
    let theirs = null, theirKey = "";
    if (worldPatch) { worldPatch(mat); theirs = mat.onBeforeCompile; theirKey = mat.customProgramCacheKey ? mat.customProgramCacheKey() : ""; }
    mat.onBeforeCompile = (sh, r) => {
      if (theirs) theirs(sh, r);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = "uniform vec3 p3dSun;\nuniform vec3 p3dC;\nuniform float p3dBias;\n" + sh.vertexShader.replace("#include <shadowmap_vertex>", `
#ifdef USE_SHADOWMAP
  vec4 p3dWP0 = worldPosition;
  {
    vec3 S = normalize( p3dSun );
    vec3 Nc = vec3( S.x, 0.0, S.z ); float nl = length( Nc ); Nc = nl > 0.05 ? Nc / nl : vec3( 0.0, 1.0, 0.0 );
    float den = max( dot( S, Nc ), 0.05 );
    float tt = ( p3dBias - dot( worldPosition.xyz - p3dC, Nc ) ) / den;
    worldPosition.xyz += S * tt;
  }
#endif
#include <shadowmap_vertex>
#ifdef USE_SHADOWMAP
  worldPosition = p3dWP0;
#endif`);
      let lp = T.ShaderChunk.lights_physical_pars_fragment;
      if (RE_DIRECT.test(lp)) {
        lp = lp.replace(RE_DIRECT, `float dotNL = saturate( ( dot( geometryNormal, directLight.direction ) + p3dWrap ) / ( 1.0 + p3dWrap ) );
	vec3 irradiance = dotNL * directLight.color;
	float p3dR = smoothstep( 0.03, 0.14, 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ) ) * saturate( dot( - geometryViewDir, directLight.direction ) * 0.8 + 0.2 );
	reflectedLight.directDiffuse += p3dRim * p3dR * directLight.color * ( 0.3 + 0.7 * material.diffuseColor );`);
      } else if (!warned) { warned = true; console.log("figure.js: lights chunk changed; wrap and rim are off"); }
      sh.fragmentShader = "uniform float p3dWrap;\nuniform float p3dRim;\n" + sh.fragmentShader.replace("#include <lights_physical_pars_fragment>", lp);
    };
    mat.customProgramCacheKey = () => "p3d-figure-2|" + theirKey;
  }

  function make(rig, o) {
    o = Object.assign({ contact: 0.5, normal: 0.55, wrap: 0.3, rim: 0.55, rough: 0.9, bias: 0.09 }, o || {});
    const tex = new T.CanvasTexture(rig.canvas); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const ntex = new T.CanvasTexture(rig.normal); ntex.colorSpace = T.NoColorSpace;
    const H = rig.height, W = H * rig.aspect;
    const geo = new T.PlaneGeometry(W, H); geo.translate(0, H / 2 - H * 0.016, 0);
    const geoFlat = new T.PlaneGeometry(W, H);                     // a sleeper lies centred on his mattress
    const U = { p3dSun: { value: new T.Vector3(0, 1, 0) }, p3dC: { value: new T.Vector3() }, p3dBias: { value: o.bias }, p3dWrap: { value: o.wrap }, p3dRim: { value: o.rim } };
    const vis = new T.MeshStandardMaterial({ map: tex, normalMap: ntex, normalScale: new T.Vector2(o.normal, o.normal), roughness: o.rough, metalness: 0,
      alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide });
    patch(vis, U, o.worldPatch);
    const casterM = new T.MeshBasicMaterial({ map: tex, alphaTest: 0.5, colorWrite: false, depthWrite: false, side: T.DoubleSide });
    const face = new T.Mesh(geo, vis), caster = new T.Mesh(geo, casterM);
    face.castShadow = false; face.receiveShadow = true; face.renderOrder = 2;
    caster.castShadow = true; caster.receiveShadow = false;
    const contactM = new T.MeshBasicMaterial({ map: blob(), color: 0x000000, transparent: true, opacity: o.contact, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const contact = new T.Mesh(new T.PlaneGeometry(1, 1), contactM); contact.rotation.x = -Math.PI / 2; contact.position.y = 0.006; contact.renderOrder = 1;
    const obj = new T.Group(); obj.add(face); obj.add(caster); obj.add(contact);
    let res = 1, lieOn = false;
    const wp = new T.Vector3();
    function update(a) {
      const S = Object.assign({}, a.state || {}), t = a.t || 0, r = a.res || 1;
      if (r !== res) { res = r; tex.dispose(); }
      S.res = r;
      if (rig.draw(S, t)) { tex.needsUpdate = true; ntex.needsUpdate = true; }
      obj.updateMatrixWorld(true); obj.getWorldPosition(wp);
      const lie = S.pose === "lie", side = lie && a.lie && a.lie.side;
      const mode = side ? "side" : lie ? "flat" : "stand";
      if (mode !== lieOn) { lieOn = mode; face.geometry = lie ? geoFlat : geo; caster.geometry = lie ? geoFlat : geo; caster.visible = mode !== "flat"; }
      if (mode === "flat") {
        // the picture lies flat (face up); yaw turns it on the floor (a camera looking down)
        face.rotation.set(-Math.PI / 2, 0, ((a.lie && a.lie.yaw) || 0) * Math.PI / 180);
        face.position.y = 0.012; face.scale.set(1, 1, 1);
        contact.visible = false;
      } else if (mode === "side") {
        // the sleeper as a paper-theatre card: the drawing turned on its side, standing on the mattress and facing the
        // camera (a low camera); lift = the card's centre above the figure's origin
        const cam = a.camera.position, yaw = Math.atan2(cam.x - wp.x, cam.z - wp.z) - obj.rotation.y, dir = a.lie.side > 0 ? 1 : -1;
        face.rotation.set(0, yaw, dir * Math.PI / 2); caster.rotation.set(0, a.sun ? Math.atan2(a.sun.x, a.sun.z) - obj.rotation.y : yaw, dir * Math.PI / 2);
        face.position.y = caster.position.y = a.lie.lift == null ? W * 0.32 : a.lie.lift;
        face.scale.set(1, 1, 1); caster.scale.set(1, 1, 1);
        contact.visible = o.contact > 0; contact.scale.set(H * 0.8, W * 0.55, 1); contact.rotation.z = yaw; contact.position.y = (a.lie.floor || 0) + 0.006;
      } else {
        const cam = a.camera.position;
        face.rotation.set(0, Math.atan2(cam.x - wp.x, cam.z - wp.z) - obj.rotation.y, 0);
        face.position.y = 0; caster.position.y = 0; contact.position.y = 0.006;
        if (a.sun) caster.rotation.set(0, Math.atan2(a.sun.x, a.sun.z) - obj.rotation.y, 0);
        const br = a.still ? 1 : 1 + 0.012 * Math.sin(t * 2.4 + (rig.look.seed || 0));
        face.scale.set(1, br, 1); caster.scale.set(1, br, 1);
        contact.visible = o.contact > 0;
        const sit = S.pose === "sit";
        contact.scale.set(W * (sit ? 0.95 : 0.62), W * (sit ? 0.5 : 0.36), 1);
        contact.rotation.z = face.rotation.y;
      }
      if (a.sun) U.p3dSun.value.copy(a.sun).normalize();
      U.p3dC.value.copy(wp);
    }
    return { obj, face, caster, contact, update, rig, uniforms: U, material: vis, height: H, width: W };
  }

  window.Figure = { make };
})();
/* English footer: the flat-figure layer of look 2: a camera-facing lit plane (normal map, wrap light, rim) that takes the
 * world's light, receives its shadows without self-shadowing, casts a sun shadow through an invisible sun-facing plane,
 * keeps a soft contact shadow, and writes depth so the depth of field and haze treat it like the set. */
