/* «ستايلات خام» · look 3 «3D كامل» · the story's sound events (the barjeel story): what moves on screen and when, with
 * the reason a sound helps. Read by world3d\cues3.mjs (Node), which places every event with the shared rule
 * (kit\shared\cues.mjs: in a pause of the voice or on a word's edge, never inside a word) and writes <dir>\cues.json.
 * UMD: module.exports in Node, window.Story3 in a page.
 *   cues({ STORY, gapNear }) -> [{ t, family, sound, why, len? }]
 *     gapNear(t, reach) -> the middle of the voice's pause nearest t (within reach seconds), else t
 *   clock(STORY) -> { w, we, ls, on, mix }: the voice's clock (below); Story3.clock is exported for checks
 * Every time is keyed to the measured words like film3.js's camera keys and people; a new story writes its own list.
 */
(function (root) {
  "use strict";
  // the voice's clock, the same as film3.js's: every cue is a measured word or line, or a fraction between two, never a
  // fixed second, so another take moves every sound with its word
  //   w(n, "word", k) start   we(n, "word", k) end   ls(n) the line's slot start   on(n, "word", u, k) a fraction u
  //   through the word   mix(a, b, u) a fraction u of the way from time a to time b
  function clock(STORY) {
    const nrm = (s) => String(s || "").replace(/[ً-ٰٟـ]/g, "").replace(/[^\p{L}\p{N}]/gu, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
    function word(n, key, k) {
      const nk = nrm(key), ws = STORY.words.filter((x) => x.line === n);
      let m = ws.filter((x) => nrm(x.raw || x.w) === nk);
      if (!m.length) m = ws.filter((x) => nrm(x.raw || x.w).startsWith(nk));
      if (!m.length) throw new Error("story 3: no word «" + key + "» in line " + n);
      return m[Math.min(k || 0, m.length - 1)];
    }
    const w = (n, key, k) => +word(n, key, k).t0, we = (n, key, k) => +word(n, key, k).t1, ls = (n) => STORY.lines[n - 1].slot[0];
    const mix = (a, b, u) => a + (b - a) * u, on = (n, key, u, k) => mix(w(n, key, k), we(n, key, k), u);
    return { w, we, ls, mix, on };
  }
  function cues(ctx) {
    const { gapNear: g } = ctx, { w, we, ls, on, mix } = clock(ctx.STORY);
    return [
      // line 1: the hot quarter by the sea, the dive round the tower to the beach
      { t: 0.0, family: "bed", sound: "swell", len: 2.2, why: "the film opens high over the hot quarter: a low warm swell under the first look" },
      { t: g(mix(we(1, "سنة"), w(1, "صيف"), 0.74), 0.3), family: "whoosh", sound: "gust", why: "the camera starts its dive over the roofs toward the tower" },
      { t: g(mix(we(1, "الخمسين"), w(1, "ولا"), 0.42), 0.3), family: "whoosh", sound: "swish", why: "the camera swings round the tower's west side" },
      { t: g(mix(we(1, "هالبيت"), w(1, "باردة"), 0.81), 0.3), family: "whoosh", sound: "whoosh", why: "the camera drops over the beach and turns to face the majlis door" },
      { t: we(1, "باردة") + 0.02, family: "pop", sound: "chime", why: "«باردة» lands as the doorway glows cool against the hot beach" },
      // line 2: Salem crosses the sill into the cool room
      { t: g(w(2, "هارب"), 0.3), family: "hit", sound: "stone", why: "his foot on the door's stone sill" },
      { t: g(mix(we(2, "الشمس"), w(2, "ويدخل"), 0.9), 0.3), family: "whoosh", sound: "gust", why: "he steps into the cool room; the camera stops at the threshold behind him" },
      { t: on(2, "ويدخل", 0.77), family: "bed", sound: "shimmer", len: 1.6, why: "the cool room: a soft high shimmer as the heat falls away" },
      // line 3: he turns to face the door and sits under the opening; the camera comes in to a high three-quarter in front
      // of him; the cool air falls on his head
      { t: we(3, "يقعد") + 0.02, family: "hit", sound: "cloth", why: "he sits right after «يقعد»: his thobe settles on the floor" },
      { t: g(mix(we(3, "يقعد"), w(3, "يحس"), 0.62), 0.3), family: "bed", sound: "shimmer", len: 1.8, why: "the cool air starts falling onto him from the opening" },
      { t: g(mix(we(3, "راسه"), w(3, "من"), 0.5), 0.25), family: "whoosh", sound: "rise", why: "«من فوق؟»: he looks up and the camera backs out of the door, the doorway framing him" },
      // line 4: up the front of the house, the tower whole above the roof, round its corner
      { t: g(ls(4), 0.2), family: "whoosh", sound: "whoosh", why: "the camera rises up the front between the two palms to the roof's edge" },
      { t: g(mix(we(4, "السطح"), w(4, "برج"), 0.3), 0.2), family: "whoosh", sound: "rise", why: "the tower rises into the frame whole above the roof on «برج مربع»" },
      { t: g(mix(we(4, "مربع"), w(4, "مفتوح"), 0.56), 0.2), family: "whoosh", sound: "swish", why: "«مفتوح»: the camera swings round the tower's corner" },
      { t: g(mix(we(4, "جهات"), w(4, "اسمه"), 0.46), 0.2), family: "bed", sound: "swell", len: 1.4, why: "the tower whole, two openings on its corner" },
      { t: w(4, "البرجيل"), family: "hit", sound: "stone", why: "the tower's name, «البرجيل», lands on the tower seen whole" },
      // line 5: the wind from the sea, a loop over the water, in with it to the opening
      { t: g(mix(we(4, "البرجيل"), ls(5), 0.93), 0.2), family: "whoosh", sound: "gust", why: "«الريح تجي من البحر»: the camera swings out over the sea" },
      { t: g(mix(we(5, "البحر"), w(5, "تضرب"), 0.52), 0.2), family: "whoosh", sound: "swish", why: "the loop turns round over the water" },
      { t: g(mix(we(5, "قدامها"), w(5, "وما"), 0.42), 0.2), family: "whoosh", sound: "whoosh", why: "in with the wind, then up over the windward opening on «غير تحت»" },
      // line 6: straight down over the open top: the X, the four passages, then a slow push toward the windward one
      { t: g(mix(we(5, "تحت"), ls(6), 0.89), 0.2), family: "tick", sound: "click", why: "over the open top: the two walls cross in an X below" },
      { t: g(mix(we(6, "البرج"), w(6, "جدارين"), 0.42), 0.2), family: "whoosh", sound: "gust", why: "straight above the X: the wind pours into the windward passage" },
      { t: g(mix(we(6, "ممرات"), w(6, "ممر"), 0.39), 0.2), family: "whoosh", sound: "swish", why: "«ممر»: the camera sinks toward the windward passage as the cool air pours down it" },
      { t: g(mix(we(6, "ممر"), w(6, "ينزل"), 0.37), 0.2), family: "tick", sound: "tick", why: "Salem looks up from far below" },
      // line 7: back up from over the passage, the warm air up the other three, higher: the wrap; over and south with it
      { t: g(ls(7), 0.2), family: "bed", sound: "shimmer", len: 1.5, why: "the camera holds over the windward passage: the cool air reaches him far below, the warm air starts up the others" },
      { t: g(mix(we(7, "والممرات"), w(7, "الثانية"), 0.55), 0.2), family: "whoosh", sound: "rise", why: "the camera climbs back up over the top" },
      { t: g(mix(we(7, "الثانية"), w(7, "يطلع"), 0.45), 0.2), family: "bed", sound: "swell", len: 1.0, why: "the warm air rises up the other three passages, orange as it climbs" },
      { t: g(mix(we(7, "الحار"), w(7, "لأن"), 0.47), 0.2), family: "whoosh", sound: "rise", why: "higher over the tower: the wind wraps round it" },
      { t: g(mix(we(7, "البرج"), w(7, "تسحبه"), 0.55), 0.2), family: "whoosh", sound: "whoosh", why: "over the top and down south with the warm air the wind drags out" },
      { t: g(mix(ls(8), w(8, "وبعضهم"), 0.13), 0.2), family: "whoosh", sound: "gust", why: "on with the wind toward the neighbour's barjeel" },
      // line 8: the neighbour's wet cloth, its drops, the air cooler past it
      { t: on(8, "يعلق", 0.09), family: "hit", sound: "cloth", why: "the neighbour's opening comes close: the wet cloth flapping in it" },
      { t: g(mix(we(8, "الفتحة"), w(8, "فالهوا"), 0.53), 0.2), family: "pop", sound: "drop", why: "a drop falls from the cloth's hem" },
      { t: g(mix(we(8, "الفتحة"), w(8, "فالهوا"), 0.53), 0.2), family: "bed", sound: "shimmer", len: 1.6, why: "«فالهوا يبرد»: the air through the wet cloth turns a deeper blue" },
      // line 9: back and up over the quarter into dusk
      { t: g(ls(9), 0.2), family: "whoosh", sound: "gust", why: "the camera pulls back and up from the cloth over the quarter" },
      { t: g(mix(we(9, "سنة"), w(9, "أجدادنا"), 0.49), 0.2), family: "whoosh", sound: "rise", why: "up over the roofs as the sky turns to dusk" },
      { t: g(mix(we(9, "بالريح"), w(9, "وانت"), 0.34), 0.2), family: "bed", sound: "swell", len: 2.0, why: "dusk settles over the quarter and the sea" },
      { t: g(mix(we(9, "وانت"), w(9, "كنت"), 0.54), 0.2), family: "pop", sound: "sparkle", why: "the lamps and the first stars come on" },
      { t: g(mix(we(9, "السطح"), w(9, "ولا"), 0.6), 0.2), family: "bed", sound: "shimmer", len: 1.6, why: "the lamps' light streaks on the water" },
      { t: ctx.STORY.words[ctx.STORY.words.length - 1].t1 + 0.06, family: "pop", sound: "chime", why: "the last word is said: a soft chime closes the film on the wide" },
    ];
  }
  const api = { cues, clock };
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.Story3 = api;
})(typeof window !== "undefined" ? window : null);
/* English footer: look 3's sound events for the barjeel story of «ستايلات خام»: each picture event of the one-take film
 * (the dive, the door, the sit, the crane up to the tower, the wind, the X from above, the push over the passage, the
 * warm air, the wet cloth, the dusk) with the reason a sound helps it; cues3.mjs places them in the voice's pauses or on
 * a word's edge, never inside a word. */
