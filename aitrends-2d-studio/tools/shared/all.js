// shots/all.js — registers every shot in story/shots.json from its params.tpl template.
// Title rule (2026-12-14, owner): the title is plain bold WHITE on a dark band.
// Opening rule (2026-12-03): the title is drawn as an overlay on the moving scene (params.ttl), never as a separate static card.
import { E, registerShot, text, linGrad, prog, ease } from '/engine/core.js';
import { TPL } from './_tpl.js';

function ttlOverlay(g, t, info) {
  const T = info.ttl, d = info.dur || 3;
  let a = 1; if (T.in) a *= ease.out(prog(t, 0, 0.35)); if (T.out) a *= 1 - ease.inOut(prog(t, d - 0.45, d));
  if (a <= 0) return;
  g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0); g.globalAlpha = a;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H * 0.42, ['rgba(6,4,10,0.86)', 'rgba(6,4,10,0)']); g.fillRect(0, 0, E.W, E.H * 0.46);
  const L = T.lines || [];
  if (L[0]) text(g, L[0], E.W / 2, E.H * 0.18, { size: 74, color: '#ffffff', weight: 900, stroke: 14, strokeColor: '#0a0610' });
  if (L[1]) text(g, L[1], E.W / 2, E.H * 0.3, { size: 84, color: '#ffffff', weight: 900, stroke: 14, strokeColor: '#0a0610' });
  g.restore();
}
for (const sh of E.shots) {
  const fn = TPL[sh.params?.tpl];
  if (fn) registerShot(sh.id, { draw: (g, t, info) => { fn(g, t, info); if (info.ttl) ttlOverlay(g, t, info); } });
}
