/* «ستايلات خام» — the shared captions: the only caption code the three looks use, so the three films read the same.
 * The cards are made once per story from the words measured on the voice (cardsFrom, in Node or the browser), and
 * every look draws them with this file as an HTML layer on top of its picture (never in a canvas or WebGL: Chromium's
 * own text layout shapes the Arabic). Everything is a pure function of the time: any frame, any order, any worker.
 *
 *   Node:    const C = require(".../captions.js"); const cards = C.cardsFrom(words, plan, { end: beats.film_s });
 *   Browser: <script src="assets/shared/captions.js"></script>
 *            const ready = KhaamCaptions.mount(document.getElementById("captions"), { cards, fontUrl });   // a promise
 *            on every seek: KhaamCaptions.at(t)            KhaamCaptions.boxAt(t) -> the shown card's box {x,y,w,h} or null
 *
 * The rules it keeps (brain/rules/on-screen.md, the 11-14 pace numbers): 3-5 words a card (1-2 only at a sentence's
 * end or for a key word), never across two lines of the story; two lines at most, the widest 62 % of the width or less;
 * each word lights on its spoken word; the line's key word on the red box; no harakat, no punctuation except the «؟» of a
 * real question; the text inside its box with even room on both sides; the box centred at y 0.635 (or 0.235 when a look
 * moves a whole card up because its subject would be under it).
 */
(function (root) {
  "use strict";
  const HARAKAT = /[ً-ٰٟـ]/g;                               // harakat, superscript alef, tatweel
  const PUNCT = /[،؛.,:;!"«»()\[\]…\-–—]/g;
  const AR = (s) => String(s).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const easeOut = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
  const backOut = (u, s) => { u = clamp(u, 0, 1); s = s == null ? 1.7 : s; const c = s + 1; return 1 + c * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); };

  // a word as the screen shows it
  function screenWord(raw) {
    let s = String(raw || "").replace(/\[[^\]]*\]/g, "").replace(HARAKAT, "");
    const q = /[؟?]\s*$/.test(s);
    s = s.replace(/[؟?]/g, "").replace(PUNCT, "").trim();
    return AR(s) + (q ? "؟" : "");
  }
  const norm = (s) => String(s || "").replace(HARAKAT, "").replace(/[^\p{L}\p{N}]/gu, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  const stop = (raw) => (/[.؟?!]\s*$/.test(raw) ? 2 : /[،,؛:]\s*$/.test(raw) ? 1 : 0);
  // where Arabic phrases open, and the small words a card should not end on (it would cut them from what they lead)
  const OPEN = new Set(["في", "من", "على", "عن", "الى", "لين", "ورا", "تحت", "فوق", "قبل", "بعد", "اللي", "عشان", "لان", "بس", "يعني", "ولا", "مع", "زي", "مثل", "حتى", "لما", "اذا", "لو"].map((s) => s));
  const TAIL = new Set(["وهي", "هي", "هو", "وهو", "اللي", "في", "من", "على", "عن", "الى", "ما", "ولا", "لان", "قبل", "بعد", "لين", "ورا", "و", "يا", "كل", "بس", "اول", "واول", "مع", "عشان", "لما", "اذا", "لو", "ان", "انه", "كان", "يعني"]);
  const opens = (n) => OPEN.has(n) || (/^[وف]/.test(n) && n.length > 3);

  // ---------- the cards, once per story ----------
  // words: the measured words [{i, line, raw, t0, t1}] (voice/words.json); plan.lines[n-1].key: a word or a list
  // A card never crosses a story line. Inside a line the breaks are chosen together (a small dynamic programme): 3-5
  // words, at a sentence's end or a comma when there is one, about 0.8-2.2 s on screen.
  function cardsFrom(words, plan, opts) {
    opts = opts || {};
    const lines = (plan && plan.lines) || [];
    const keysOf = (n) => { const k = lines[n - 1] && (lines[n - 1].key != null ? lines[n - 1].key : lines[n - 1].keys); return (Array.isArray(k) ? k : k ? [k] : []).map(norm); };
    const W = words.map((w) => ({ i: w.i, line: w.line, raw: w.raw, w: screenWord(w.raw), n: norm(w.raw), t0: +w.t0, t1: +w.t1, stop: stop(w.raw) }));
    // the key words: each named key once per line, the first time it is said
    const byLine = {};
    W.forEach((w) => { (byLine[w.line] = byLine[w.line] || []).push(w); });
    for (const ln of Object.keys(byLine)) { const used = new Set(); for (const k of keysOf(+ln)) { const w = byLine[ln].find((x) => !used.has(x.i) && (x.n === k || x.n.startsWith(k) || (k.length > 3 && k.startsWith(x.n) && x.n.length > 2))); if (w) { w.key = true; used.add(w.i); } } }
    const cards = [];
    const lineNs = Object.keys(byLine).map(Number).sort((a, b) => a - b);
    lineNs.forEach((ln, li) => {
      const L = byLine[ln], N = L.length, nextT0 = li + 1 < lineNs.length ? byLine[lineNs[li + 1]][0].t0 : (opts.end || L[N - 1].t1 + 1);
      const cost = (a, b) => {                       // a card of L[a..b-1]
        const n = b - a, last = L[b - 1], first = L[a];
        const one = n === 1 && (last.stop === 2 || first.key || b === N);
        let c = n >= 3 && n <= 5 ? 0 : n === 2 ? 0.8 : n === 1 ? (one ? 1.2 : 3.5) : n === 6 ? 2.5 : Infinity;
        if (c === Infinity) return c;
        if (b < N) {
          c += last.stop === 2 ? -0.6 : last.stop === 1 ? -0.3 : 0.4;
          if (!last.stop) { if (TAIL.has(last.n)) c += 0.35; if (opens(L[b].n)) c -= 0.15; if (L[b].key) c += 1.0; }
        }
        for (let k = a; k < b - 1; k++) c += L[k].stop === 2 ? 1.2 : L[k].stop === 1 ? 0.5 : 0;
        let keys = 0; for (let k = a; k < b; k++) if (L[k].key) keys++; if (keys > 1) c += 1.5;
        const end = b < N ? L[b].t0 : nextT0, d = end - first.t0;
        if (d < 0.8) c += (0.8 - d) * 2; if (d > 2.2) c += (d - 2.2) * 1.5;
        return c;
      };
      const f = new Array(N + 1).fill(Infinity), from = new Array(N + 1).fill(-1); f[0] = 0;
      for (let b = 1; b <= N; b++) for (let a = Math.max(0, b - 6); a < b; a++) { const v = f[a] + cost(a, b); if (v < f[b]) { f[b] = v; from[b] = a; } }
      const cuts = []; for (let b = N; b > 0; b = from[b]) cuts.unshift([from[b], b]);
      for (const [a, b] of cuts) { let keyed = false; cards.push({ line: ln, words: L.slice(a, b).map((w) => { const k = w.key && !keyed; if (k) keyed = true; return { i: w.i, w: w.w, t0: +w.t0.toFixed(3), t1: +w.t1.toFixed(3), ...(k ? { key: true } : {}) }; }) }); }
    });
    // on screen from just before its first word until the next card (a pause of 0.8 s or more lets it go 0.45 s after its last word)
    const LEAD = 0.06;
    cards.forEach((c, j) => {
      const nx = cards[j + 1], first = c.words[0], last = c.words[c.words.length - 1];
      c.id = "c" + (j + 1);
      c.t0 = +Math.max(0, first.t0 - LEAD).toFixed(3);
      const nt = nx ? Math.max(0, nx.words[0].t0 - LEAD) : (opts.end != null ? opts.end : last.t1 + 0.6);
      c.t1 = +(nx && nt - last.t1 > 0.8 ? last.t1 + 0.45 : nt).toFixed(3);
      c.fade = nx ? c.t1 < nt - 0.01 : false;
      c.place = "low";
    });
    if (cards[0]) cards[0].still = true;            // frame 0 shows the first card whole, no entrance
    return cards;
  }

  // ---------- the layer, in the browser ----------
  const S = { el: null, cards: [], built: [], W: 1080, H: 1920, ready: null };
  const STYLE = (font, url) => `
    @font-face { font-family: "${font}"; src: url("${url}") format("truetype"); font-weight: 400 800; }
    .kc-layer { position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; z-index: 50; }
    .kc-card { position: absolute; left: 50%; top: 0; display: none; flex-direction: column; align-items: center;
      padding: 0.23em 0.6em 0.27em; border-radius: 0.42em; background: rgba(31, 26, 23, 0.84);
      box-shadow: 0 0.06em 0.22em rgba(10, 8, 6, 0.28); direction: rtl; white-space: nowrap;
      font-family: "${font}"; font-weight: 800; line-height: 1.36; color: #FFF8EC; will-change: transform, opacity; }
    .kc-line { display: flex; flex-direction: row; justify-content: center; align-items: center; gap: 0.24em; direction: rtl; }
    .kc-w { position: relative; display: inline-block; padding: 0 0.1em; isolation: isolate; }
    .kc-w .kc-bg { position: absolute; left: -0.06em; right: -0.06em; top: 0.12em; bottom: 0.06em; border-radius: 0.2em; background: #E8322B; transform-origin: 50% 55%; z-index: -1; }
    .kc-w span { position: relative; z-index: 1; }
    .kc-measure { position: absolute; left: -9999px; top: 0; visibility: hidden; white-space: nowrap; font-weight: 800; }
  `;
  function mount(el, o) {
    o = o || {};
    S.el = el; S.cards = o.cards || []; S.W = o.W || 1080; S.H = o.H || 1920;
    const font = o.font || "Khaam Captions", size = o.size || 68, maxW = (o.maxW || 0.62) * S.W;
    const st = document.createElement("style"); st.textContent = STYLE(font, o.fontUrl || "assets/shared/fonts/BalooBhaijaan2.ttf"); document.head.appendChild(st);
    el.classList.add("kc-layer");
    const text = S.cards.map((c) => c.words.map((w) => w.w).join(" ")).join(" ") + " ؟";
    S.ready = (document.fonts && document.fonts.load ? document.fonts.load(`800 ${size}px "${font}"`, text).then(() => document.fonts.ready) : Promise.resolve()).then(() => {
      const meas = document.createElement("div"); meas.className = "kc-measure"; meas.style.fontFamily = `"${font}"`; el.appendChild(meas);
      S.built = S.cards.map((c) => build(c, font, size, maxW, meas));
      meas.remove();
      return true;
    });
    return S.ready;
  }
  // one card: the words on one line, or two lines split where the wider line is narrowest
  function build(c, font, size0, maxW, meas) {
    let size = size0, lines = null;
    for (; size >= 58; size -= 2) {
      meas.style.fontSize = size + "px";
      const ws = c.words.map((w) => { const s = document.createElement("span"); s.className = "kc-w"; s.textContent = w.w; meas.appendChild(s); const v = s.getBoundingClientRect().width; s.remove(); return v; });
      const gap = 0.24 * size, wOf = (a, b) => ws.slice(a, b).reduce((p, q) => p + q, 0) + gap * Math.max(0, b - a - 1);
      if (wOf(0, ws.length) <= maxW) { lines = [[0, ws.length]]; break; }
      let best = null; for (let k = 1; k < ws.length; k++) { const m = Math.max(wOf(0, k), wOf(k, ws.length)); if (m <= maxW && (!best || m < best.m)) best = { k, m }; }
      if (best) { lines = [[0, best.k], [best.k, ws.length]]; break; }
    }
    if (!lines) { size = 58; lines = [[0, Math.ceil(c.words.length / 2)], [Math.ceil(c.words.length / 2), c.words.length]]; }
    const card = document.createElement("div"); card.className = "kc-card"; card.style.fontSize = size + "px"; card.dataset.id = c.id || "";
    const spans = [];
    for (const [a, b] of lines) {
      const row = document.createElement("div"); row.className = "kc-line";
      for (let k = a; k < b; k++) {
        const w = c.words[k], s = document.createElement("span"); s.className = "kc-w";
        let bg = null; if (w.key) { bg = document.createElement("i"); bg.className = "kc-bg"; s.appendChild(bg); }
        const tx = document.createElement("span"); tx.textContent = w.w; s.appendChild(tx);
        row.appendChild(s); spans.push({ s, bg, w });
      }
      card.appendChild(row);
    }
    S.el.appendChild(card);
    return { c, card, spans, size, lines: lines.length };
  }
  const yOf = (place) => (place === "high" ? 0.235 : 0.635);
  function current(t) { for (const B of S.built) if (t >= B.c.t0 && t < B.c.t1) return B; return null; }
  function at(t) {
    if (!S.built.length) return;
    const B = root.NOCAP ? null : current(t);   // a cover's picture is drawn with no caption (build.mjs sets NOCAP)
    for (const X of S.built) if (X !== B && X.card.style.display !== "none") X.card.style.display = "none";
    if (!B) return;
    const c = B.c, card = B.card;
    card.style.display = "flex";
    const u = c.still && t < 0.5 ? 1 : easeOut((t - c.t0) / 0.14);
    const out = c.fade ? clamp((c.t1 - t) / 0.12, 0, 1) : 1;
    const y = yOf(c.place) * S.H;
    card.style.opacity = String(Math.min(u, out));
    card.style.transform = `translate(-50%, -50%) translate(0px, ${(y + (1 - u) * 18).toFixed(2)}px) scale(${(0.965 + 0.035 * u).toFixed(4)})`;
    for (const { s, bg, w } of B.spans) {
      const on = t >= w.t0 - 0.03;
      s.style.opacity = on ? "1" : "0.5";
      if (bg) { const k = clamp((t - (w.t0 - 0.03)) / 0.2, 0, 1); bg.style.opacity = on ? "1" : "0"; bg.style.transform = `scale(${on ? (0.72 + 0.28 * backOut(k)).toFixed(4) : 0.7})`; }
    }
  }
  // the shown card's box in frame pixels (for a look's own check that nothing it shows sits under it)
  function boxAt(t) {
    const B = current(t); if (!B) return null;
    at(t); const r = B.card.getBoundingClientRect(), p = S.el.getBoundingClientRect();
    return { id: B.c.id, x: r.left - p.left, y: r.top - p.top, w: r.width, h: r.height, place: B.c.place };
  }
  // a look may move a whole card to the top, for the whole card, when its subject would be under it
  function place(id, where) { for (const B of S.built) if (B.c.id === id) B.c.place = where === "high" ? "high" : "low"; }

  const API = { cardsFrom, screenWord, norm, mount, at, boxAt, place, BAND: { low: [0.575, 0.695], high: [0.175, 0.295] }, get ready() { return S.ready; } };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.KhaamCaptions = API;
})(typeof window !== "undefined" ? window : globalThis);
/* English footer: the shared caption module of «ستايلات خام»: builds the caption cards once per story from the words
 * measured on the voice (3-5 words a card, never across a story line, breaks at sentence ends and commas, about
 * 0.8-2.2 s each, the line's key word marked), and draws them in every look as an HTML layer: a dark box centred at
 * y 0.635 (or 0.235 for a card a look moves up), one or two balanced lines no wider than 62 % of the frame, each word
 * lighting on its spoken word, the key word popping on a red box, no harakat or punctuation but a real question's «؟»;
 * a pure function of time, for HyperFrames' frame-by-frame capture. */
