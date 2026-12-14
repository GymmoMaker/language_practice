// Font variety for the quiz: real-life kana don't always look like the textbook.
// Websites use clean "gothic" fonts, books use "mincho" with little brush tips, signs use bold display
// fonts, and people's handwriting goes its own way (き and さ connected or not, そ in one stroke or two…).
//
// All fonts come from Google Fonts, but only the 92 kana are downloaded (the "text=" trick below):
// a full Japanese font is several megabytes because of the thousands of kanji, the kana alone are a few KB.
// If a font can't load (offline, blocked), it's simply left out; the textbook font always works.
(function (root) {
  const TEXTBOOK = { family: 'Klee One', kind: 'textbook' };   // already loaded by index.html
  const FONTS = [
    TEXTBOOK,
    { family: 'Noto Sans JP', kind: 'print · gothic' },          // the "default" look of most websites and apps
    { family: 'Noto Serif JP', kind: 'print · mincho' },         // books and newspapers
    { family: 'Shippori Mincho', kind: 'print · mincho' },
    { family: 'Kaisei Decol', kind: 'print · decorative' },
    { family: 'M PLUS Rounded 1c', kind: 'rounded' },            // friendly signs, packaging
    { family: 'Kosugi Maru', kind: 'rounded' },
    { family: 'Zen Maru Gothic', kind: 'rounded' },
    { family: 'Yomogi', kind: 'handwriting' },
    { family: 'Zen Kurenaido', kind: 'handwriting · brush pen' },
    { family: 'Hachi Maru Pop', kind: 'handwriting · cute' },
    { family: 'Yusei Magic', kind: 'handwriting · marker' },
    { family: 'Yuji Syuku', kind: 'calligraphy · brush' },
    { family: 'RocknRoll One', kind: 'display' },
    { family: 'Dela Gothic One', kind: 'display · heavy' },
    { family: 'DotGothic16', kind: 'pixel · retro games' },
  ];

  const ready = new Set([TEXTBOOK.family]);
  let loading = null;

  // Download all fonts once (only the kana in them) and remember which ones arrived.
  function load(allKana) {
    if (loading) return loading;
    if (!root.document || !document.fonts) return (loading = Promise.resolve(ready));
    const text = encodeURIComponent(allKana);
    loading = Promise.all(FONTS.filter(f => f !== TEXTBOOK).map(f => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${f.family.replace(/ /g, '+')}&text=${text}&display=block`;
      document.head.appendChild(link);
      return new Promise(res => { link.onload = res; link.onerror = res; setTimeout(res, 8000); })
        .then(() => document.fonts.load(`40px "${f.family}"`, allKana.slice(0, 1)))
        .then(found => { if (found && found.length) ready.add(f.family); })
        .catch(() => {});
    })).then(() => { if (api.onready) api.onready(); return ready; });
    return loading;
  }

  const available = () => FONTS.filter(f => ready.has(f.family));

  // Which font for the next card? mode: 'textbook' | 'some' | 'lots'.
  //   some: about one card in three gets another font, the rest the textbook font
  //   lots: every card picks any font, the textbook one included
  // Never the same non-textbook font twice in a row.
  // hasVariant: kana with a clearly different print form (き, さ…) get another font half the time
  // in 'some' mode, so you meet that form more often.
  function pickFont(mode, last, rng, hasVariant) {
    rng = rng || Math.random;
    const others = available().filter(f => f !== TEXTBOOK && f.family !== last);
    if (mode === 'textbook' || !others.length) return TEXTBOOK;
    if (mode === 'some') return rng() < (hasVariant ? 0.5 : 0.35) ? others[Math.floor(rng() * others.length)] : TEXTBOOK;
    const all = [TEXTBOOK, ...others];
    return all[Math.floor(rng() * all.length)];
  }

  // A little "real world" wobble: slightly tilted, squeezed or sized, like a photo of a sign
  // or someone's notes. Small on purpose: it should look natural, not like a puzzle.
  function wobble(font, rng) {
    rng = rng || Math.random;
    if (font === TEXTBOOK) return '';
    const hand = /hand|brush|calli/.test(font.kind);
    const r = (rng() * 2 - 1) * (hand ? 5 : 2.5);
    const sk = (rng() * 2 - 1) * (hand ? 4 : 2);
    const sx = 1 + (rng() * 2 - 1) * 0.06;
    const sy = 1 + (rng() * 2 - 1) * 0.06;
    return `rotate(${r.toFixed(1)}deg) skewX(${sk.toFixed(1)}deg) scale(${sx.toFixed(2)}, ${sy.toFixed(2)})`;
  }

  // CSS font-family value with fallbacks, so a missing glyph never shows a blank box.
  const css = font => `"${font.family}", var(--kana-font)`;

  const api = { FONTS, TEXTBOOK, load, available, pickFont, wobble, css, onready: null };
  root.Fonts = api;
})(typeof window !== 'undefined' ? window : globalThis);
