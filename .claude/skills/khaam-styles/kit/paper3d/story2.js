/* «ستايلات خام» — look 2's film times, shared by the picture (film2.js, in the page) and the sound (cues2.mjs, in Node):
 * every cut is keyed to a line or a word of the measured voice, never to a fixed second.
 *   const T = Story2.times(STORY, norm)   norm = KhaamCaptions.norm (the caption module's word normaliser)
 *   T.W0(line, word, k) / T.W1(...)       a word's start / end (k-th match in the line; exact word first, then prefix)
 *   T.CUT(line, word)                     a cut: 2 frames before the word
 *   T.LS(line)                            the line's slot start (where its picture begins)
 *   T.AFTER(line, word)                   just after the word ends (in the pause that follows, where a sound may start)
 *   T.shots                               [{id, t0, t1}] the 22 shots in order
 */
(function (root) {
  "use strict";
  // the cuts: each shot ends where the next begins (the last ends with the film)
  const CUTS = [
    ["1a", ["CUT", 1, "ولا"]], ["1b", ["CUT", 1, "بس"]], ["1c", ["LS", 2]],
    ["2a", ["CUT", 2, "ويدخل"]], ["2b", ["LS", 3]],
    ["3a", ["CUT", 3, "من"]], ["3b", ["LS", 4]],
    ["4a", ["CUT", 4, "اسمه"]], ["4b", ["LS", 5]],
    ["5a", ["CUT", 5, "تضرب"]], ["5b", ["CUT", 5, "وما"]], ["5c", ["LS", 6]],
    ["6a", ["CUT", 6, "أربع"]], ["6b", ["LS", 7]],
    ["7a", ["CUT", 7, "لأن"]], ["7b", ["LS", 8]],
    ["8a", ["CUT", 8, "فالهوا"]], ["8b", ["LS", 9]],
    ["9a", ["CUT", 9, "أجدادنا"]], ["9b", ["CUT", 9, "وانت"]], ["9c", ["CUT", 9, "ولا"]], ["9d", ["END"]],
  ];
  function times(STORY, norm) {
    const q = (t) => Math.round(t * 30) / 30;
    function word(n, key, k) {
      const nk = norm(key), ws = STORY.words.filter((w) => w.line === n);
      let m = ws.filter((w) => norm(w.raw) === nk);
      if (!m.length) m = ws.filter((w) => norm(w.raw).startsWith(nk));
      if (!m.length) throw new Error("look 2: no word «" + key + "» in line " + n);
      return m[Math.min(k || 0, m.length - 1)];
    }
    const W0 = (n, key, k) => word(n, key, k).t0, W1 = (n, key, k) => word(n, key, k).t1;
    const CUT = (n, key, k) => q(word(n, key, k).t0 - 0.06);
    const LS = (n) => q(STORY.lines[n - 1].slot[0]);
    const AFTER = (n, key, k) => q(word(n, key, k).t1 + 0.03);
    const at = (spec) => (spec[0] === "CUT" ? CUT(spec[1], spec[2], spec[3]) : spec[0] === "LS" ? LS(spec[1]) : STORY.film_s);
    let t0 = 0;
    const shots = CUTS.map(([id, spec]) => { const t1 = Math.min(STORY.film_s, at(spec)); const s = { id, t0, t1 }; t0 = t1; return s; });
    return { q, word, W0, W1, CUT, LS, AFTER, shots };
  }
  // ---- the sound cues of this story (read by cues2.mjs in Node, never in the page): each picture event a sound helps,
  // with its reason (what moves, what the viewer should notice, why the sound); cues2.mjs places them by the shared rule
  //   ctx = { T (this file's times), S (shots by id), STORY, gapIn(a, b, k): the middle of the k-th pause in [a, b] }
  function cues(ctx) {
    const { T, S, STORY, gapIn } = ctx, C = [];
    const cue = (t, family, sound, why, extra) => C.push(Object.assign({ t: +t.toFixed(3), family, sound, why }, extra || {}));
    // the cuts: each one moves the eye to a new place; a short air sound carries the jump (never a bed)
    const CUTCUES = {
      "1b": ["swish", "cut from Salem's hot face to the whole old quarter in the haze; notice there is no wire anywhere; a quick air sound carries the jump"],
      "1c": ["whoosh", "cut to the majlis door seen from the beach; notice the dark cool doorway; the whoosh leads the eye to it"],
      "2a": ["whoosh", "cut into Salem running along the sea front; the run starts on the sound"],
      "3a": ["swish", "cut to Salem under the opening; the room is new, the swish says so"],
      "3b": ["rise", "his eyes go up to the mouth of the shaft; the rising tone lifts the eye with the camera"],
      "4a": ["whoosh", "out to the roof: the barjeel seen from the sea side as the camera climbs it"],
      "4b": ["thud", "the name «البرجيل» comes with the grandfather pointing at it; a soft thud gives the name its weight", "hit"],
      "5a": ["gust", "the sea wind reaches the roof and the grandfather's ghutra; the gust is that wind"],
      "5b": ["thud", "the wind strikes the windward opening; notice where it goes in; the thud is the strike", "hit"],
      "5c": ["whoosh", "inside the shaft the air turns down; the sound falls with it"],
      "6a": ["swish", "back in the majlis, Salem small under the opening looking up into the tower"],
      "6b": ["rise", "up the shaft to the two crossed walls; the rise follows the camera up"],
      "7a": ["swish", "to the grandfather explaining with his hands"],
      "7b": ["gust", "outside, the wind going round behind the tower; the gust is the wind that pulls the warm air"],
      "8a": ["whoosh", "on the roof: the grandfather holds up the wet cloth"],
      "8b": ["swish", "back under the shaft, the air colder now; the swish brings us in"],
      "9a": ["whoosh", "cut to night at the house; the change of time starts on a soft move"],
      "9b": ["swish", "to Salem asleep under the tower"],
      "9c": ["whoosh", "up to the roof under the stars"],
      "9d": ["swish", "back down to the sleeper for the question"],
    };
    for (const [id, [sound, why, fam]] of Object.entries(CUTCUES)) cue(S[id].t0, fam || "whoosh", sound, why);
    // the events inside the shots
    cue(0.05, "bed", "shimmer", "the heat: a high shimmer under the first words while the far sand shimmers; notice the heat before anything is said; it sets the summer", { len: Math.min(2.6, S["1a"].t1 - 0.1) });
    cue(T.AFTER(1, "سنة"), "pop", "drop", "a sweat drop starts down Salem's cheek; notice he is sweating; the tiny drip makes the heat felt");
    cue(T.W0(1, "باردة") - 0.04, "pop", "sparkle", "the cool breath grows in the majlis door and Salem's face lifts on «باردة»; notice the cold room; a cool sparkle marks it");
    { const a = gapIn(S["2a"].t0 + 0.4, S["2a"].t1 - 0.3, 0), b = gapIn(S["2a"].t0 + 0.4, S["2a"].t1 - 0.3, 2);
      if (a) cue(a, "tick", "click", "his feet hit the sand as he runs; the steps give the run its speed");
      if (b && b !== a) cue(b, "tick", "click", "another step of the run toward the door"); }
    cue(T.AFTER(3, "يقعد"), "hit", "cloth", "he drops to sit on the floor as «يقعد» ends; notice he sat down; a soft cloth thud gives the body weight");
    cue(T.W0(3, "يحس") - 0.05, "bed", "shimmer", "the cool air starts falling on him; a cool shimmer under it while it lasts", { len: Math.max(0.9, S["3a"].t1 - T.W0(3, "يحس")) });
    cue(T.W0(4, "البرجيل") - 0.03, "pop", "chime", "the word to keep: «البرجيل»; a chime marks the name");
    { const g = gapIn(S["4a"].t0 + 0.8, S["4a"].t1 - 0.3, 1); if (g) cue(g, "whoosh", "rise", "the camera keeps climbing the tower's open faces; a light rise under the climb"); }
    { const g = gapIn(S["5a"].t0 + 0.2, S["5a"].t1 - 0.1, 0); if (g) cue(g, "hit", "cloth", "the ghutra snaps in the sea wind; notice the wind is strong; the cloth sound is that snap"); }
    cue(T.W0(6, "ممر") - 0.04, "pop", "pop", "one of the four passages: the one the air comes down; the pop points at it");
    cue(T.W0(7, "يطلع") - 0.02, "whoosh", "rise", "the grandfather's hand rises with «يطلع»: the warm air goes up; the rise goes up with the hand");
    { const a = gapIn(S["8a"].t0 + 0.3, S["8a"].t1 - 0.2, 0), b = gapIn(S["8a"].t0 + 0.3, S["8a"].t1 - 0.2, 1);
      if (a) cue(a, "pop", "drop", "the wet cloth drips; notice it is wet; the drip says so");
      if (b && b !== a) cue(b, "pop", "drop", "another drop falls from the wet cloth"); }
    { const g = gapIn(S["8b"].t0 + 0.1, S["8b"].t1 - 0.2, 0); if (g) cue(g, "pop", "bloop", "Salem laughs in the cold air; a light bloop for his joy"); }
    cue(S["9a"].t0 + 0.05, "bed", "swell", "night falls on the house; a soft warm swell carries the change of time", { len: Math.max(1.2, S["9a"].t1 - S["9a"].t0) });
    { const g = gapIn(S["9a"].t0 + 0.4, S["9a"].t1, 0); if (g) cue(g, "pop", "chime", "the tower rises against the first stars; a small chime for the night sky"); }
    cue(S["9b"].t0 + 0.1, "bed", "swell", "Salem asleep in the cool night air; a calm low swell while he sleeps", { len: Math.max(1.2, S["9b"].t1 - S["9b"].t0) });
    { const g = gapIn(S["9c"].t0 + 0.2, S["9c"].t1, 0); if (g) cue(g, "pop", "sparkle", "the stars over the grandfather on the roof; a sparkle as the camera tilts up to them"); }
    { const last = STORY.words[STORY.words.length - 1]; cue(last.t1 + 0.06, "pop", "chime", "the question is asked and hangs over the sleeping boy; a soft chime closes the film"); }
    return C;
  }

  const API = { times, CUTS, cues };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.Story2 = API;
})(typeof window !== "undefined" ? window : globalThis);
/* English footer: the shared timing table of look 2's film for one story (the barjeel sample): the 22 shots' cuts keyed
 * to the story's lines and words, the word-time helpers, and the story's sound cues with their reasons; read by the
 * picture (film2.js, in the page) and by the sound (cues2.mjs, in Node). A new story replaces this file. */
