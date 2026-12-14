// The two marks that change a kana's sound (v0.15): ゛ (dakuten) and ゜ (handakuten).
// Taught as RULES on top of the base kana: が = your mnemonic for か + "゛ makes k → g".
// So these 50 kana have no three mnemonics of their own; the app builds them from the base kana
// (か + ゛ → が is a Unicode composition, see js/app.js) and the readings below.
window.KANA_MARKS = {
  dakuten: {
    sign: '゛', name: 'dakuten', nick: 'tenten (puntjes)',
    change: 'k → g, s → z, t → d, h → b',
    mnemonic: 'Twee streepjes = twee trillende stembanden. Leg je hand op je keel en zeg "kkk… ggg…": bij de g trilt het. De streepjes zetten de trilling aan: k → g, s → z, t → d, h → b.',
  },
  handakuten: {
    sign: '゜', name: 'handakuten', nick: 'maru (rondje)',
    change: 'h → p (alleen de h-rij)',
    mnemonic: 'Een rondje = je lippen getuit tot een rondje, klaar om "P!" te laten ploffen. Of een ballonnetje dat knalt: Pop! Komt alleen op de h-rij: h → p.',
  },
};

// id, chip label, base row, mark, tip for the whole row (Dutch), then per kana in base-row order:
// [romaji, [other accepted spellings], note (or '')].
window.KANA_MARK_ROWS = [
  ['g', 'ga', 'k', 'dakuten', 'De g is een harde g, zoals in het Engelse "go" of "goal". Niet de Nederlandse keel-g!', [
    ['ga', [], ''], ['gi', [], ''], ['gu', [], ''], ['ge', [], ''], ['go', [], ''],
  ]],
  ['z', 'za', 's', 'dakuten', 'De z zoemt, zoals in het Engelse "zoo".', [
    ['za', [], ''],
    ['ji', ['zi'], 'し is al een uitzondering (shi, niet si). Met streepjes wordt het ji ("dzjie", zoals in "jeans"), niet zi.'],
    ['zu', [], ''], ['ze', [], ''], ['zo', [], ''],
  ]],
  ['d', 'da', 't', 'dakuten', 'Gewoon een d. Let op ぢ en づ: die zijn zeldzaam en klinken als じ en ず.', [
    ['da', [], ''],
    ['ji', ['di', 'zi'], 'Klinkt precies als じ (ji). Zeldzaam: vooral als ち in een samengesteld woord streepjes krijgt, zoals はな + ち → はなぢ (hanaji, neusbloeding). Typ ji (di mag ook).'],
    ['zu', ['du'], 'Klinkt precies als ず (zu). Zeldzaam: vooral als つ herhaald wordt, zoals in つづく (tsuzuku, doorgaan). Typ zu (du mag ook).'],
    ['de', [], ''], ['do', [], ''],
  ]],
  ['b', 'ba', 'h', 'dakuten', 'Met streepjes wordt de h een b, niet een v of een g. Ook ふ (fu) wordt gewoon bu.', [
    ['ba', [], ''], ['bi', [], ''], ['bu', [], 'ふ (fu) met streepjes = bu: de f verdwijnt, het wordt een gewone b.'], ['be', [], ''], ['bo', [], ''],
  ]],
  ['p', 'pa', 'h', 'handakuten', 'Het rondje komt alleen op de h-rij: de h wordt een p. Ook ふ (fu) wordt pu.', [
    ['pa', [], ''], ['pi', [], ''], ['pu', [], 'ふ (fu) met rondje = pu.'], ['pe', [], ''], ['po', [], ''],
  ]],
];

// Builds the 50 marked kana from the base kana data: か + ゛ → が (one character, via Unicode
// "composition": the base kana followed by a combining mark, normalised into a single character).
// Shared by the app and the tests, so both see exactly the same kana.
window.buildMarkedKana = function (data) {
  const COMBINING = { dakuten: '゙', handakuten: '゚' };
  const out = [];
  for (const script of ['hiragana', 'katakana']) {
    for (const [row, , baseRow, mark, tip, list] of window.KANA_MARK_ROWS) {
      data[script][baseRow].forEach(([base], i) => {
        const [romaji, alts, note] = list[i];
        out.push({ kana: (base + COMBINING[mark]).normalize('NFC'), romaji, alts, script, row, base, mark, tip, note });
      });
    }
  }
  return out;
};
