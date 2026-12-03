/* «ستايلات خام» — where a sound may start: every cue is PLACED, never dropped, and no
 * onset starts inside a spoken word. A look calls placeCue() while it times its picture, so the picture and its sound
 * agree before anything renders. One file for the browser (window.KhaamCues, staged into assets/shared/) and for Node
 * (require, or kit/shared/cues.mjs).
 *   placeCue(t, "hit", STORY) -> { t, family, onset, move_frames, where }
 *     t            the picture event (seconds in the film)
 *     onset        where the sound starts (in a gap of the voice, or on a word's edge)
 *     move_frames  0, or how many frames (at 30 fps, at most 5) the look must move its event so the two agree
 *     where        "gap" | "edge" | "none" (none: no gap within 5 frames: time the event to another moment)
 *   snap(t, family, STORY) -> the event's time moved by move_frames (t itself when it already agrees, or when none)
 *   isAllowed(t, STORY) -> may a sound start at t?     nearest(t, STORY) -> the nearest such place, however far
 * The voice's gaps and runs come from the story package (STORY.gaps, STORY.runs: measured on the take); the core of each
 * measured word (STORY.words, its start + 30 ms to its end - 30 ms) is never a place, even where the voice dips inside it.
 */
(function (root) {
  const FAMILY = {
    hit: { lead: 0.07, before: 0.12, after: 0.0 },        // lands about 70 ms before its word or event
    pop: { lead: 0.0, before: 0.10, after: 0.07 },         // a pop or a tick: up to 100 ms before its move, or 70 ms after
    tick: { lead: 0.0, before: 0.10, after: 0.07 },
    whoosh: { lead: 0.15, before: 0.25, after: 0.0 },     // swells into its move: up to 250 ms ahead
    bed: { lead: 0.0, before: 0.30, after: 0.30 },        // a soft tonal swell under a long state: fades in over 300 ms
  };
  const EDGE = 0.02, MARGIN = 0.008, CORE = 0.03, FPS = 30, MAXMOVE = 5 / 30;
  const cache = new WeakMap();
  // the places an onset may sit: inside each gap (a hair from its ends), and the first and last 20 ms of each run, minus
  // the core of every measured word (its start + 30 ms to its end - 30 ms): a closure inside a word is never a gap
  function allowed(story) {
    if (cache.has(story)) return cache.get(story);
    const A = [];
    for (const g of story.gaps || []) if (g.e - g.s > 2 * MARGIN) A.push([g.s + MARGIN, g.e - MARGIN, "gap"]);
    for (const [a, b] of story.runs || []) { A.push([a, Math.min(b, a + EDGE), "edge"]); A.push([Math.max(a, b - EDGE), b, "edge"]); }
    const runs = story.runs || [], first = runs.length ? runs[0][0] : 0, last = runs.length ? runs[runs.length - 1][1] : 0;
    A.push([-1, first - MARGIN, "gap"]); A.push([last + MARGIN, 1e6, "gap"]);   // before the first word, after the last
    const core = (story.words || []).map((w) => [w.t0 + CORE, w.t1 - CORE]).filter(([a, b]) => b > a);
    let out = A.filter(([a, b]) => b >= a);
    for (const [c0, c1] of core) out = out.flatMap(([a, b, k]) => (b <= c0 || a >= c1 ? [[a, b, k]] : [[a, Math.min(b, c0), k], [Math.max(a, c1), b, k]].filter(([p, q]) => q > p)));
    cache.set(story, out); return out;
  }
  // is this onset in a place a sound may start? (1 ms of slack for rounding)
  const isAllowed = (t, story) => allowed(story).some(([a, b]) => t >= a - 0.001 && t <= b + 0.001);
  function nearestIn(A, x, lo, hi) {
    let best = null;
    for (const [a, b, kind] of A) { const p = Math.min(Math.max(x, Math.max(a, lo)), Math.min(b, hi)); if (p < a - 1e-9 || p > b + 1e-9 || p < lo - 1e-9 || p > hi + 1e-9) continue; const d = Math.abs(p - x); if (!best || d < best.d || (d === best.d && kind === "gap")) best = { p, d, kind }; }
    return best;
  }
  function placeCue(t, family, story) {
    const F = FAMILY[family] || FAMILY.pop, want = t - F.lead, A = allowed(story);
    const r = nearestIn(A, want, t - F.before, t + F.after);
    if (r) return { t: +t.toFixed(3), family, onset: +Math.max(0, r.p).toFixed(3), move_frames: 0, where: r.kind };
    // no room near the event: move the picture (up to 5 frames) to the nearest place a sound can start
    const r2 = nearestIn(A, want, want - MAXMOVE - F.before, want + MAXMOVE + F.after);
    if (r2) { const mv = Math.round((r2.p + F.lead - t) * FPS); if (Math.abs(mv) <= 5) return { t: +t.toFixed(3), family, onset: +Math.max(0, r2.p).toFixed(3), move_frames: mv, where: r2.kind }; }
    return { t: +t.toFixed(3), family, onset: null, move_frames: null, where: "none" };
  }
  const snap = (t, family, story) => { const p = placeCue(t, family, story); return p.move_frames ? t + p.move_frames / FPS : t; };
  // the nearest place a sound may start, however far (finish.mjs's last resort for a cue with none in reach; reported)
  const nearest = (t, story) => { const r = nearestIn(allowed(story), t, -1, 1e6); return r ? +Math.max(0, r.p).toFixed(3) : t; };
  // a list of cues at once: [{t, family, sound, why}] -> the same with onset, move_frames, where
  const placeAll = (cues, story) => cues.map((c) => ({ ...c, ...placeCue(c.t, c.family || "pop", story) }));
  const api = { FAMILY, placeCue, placeAll, snap, isAllowed, nearest };
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.KhaamCues = api;
})(typeof window !== "undefined" ? window : null);
/* English footer: the cue placement of «ستايلات خام», one file for the browser and Node: a sound's onset goes into a
 * measured gap of the voice (or on a word's edge) near its picture event, by family (a hit 70 ms before, a pop or
 * tick within 100 ms before or 70 ms after, a whoosh up to 250 ms ahead, a soft swell's slow fade); where no gap is
 * in reach the look moves its event up to five frames (snap), and a cue is never dropped. */
