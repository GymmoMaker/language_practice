// Combinations (きゃ), small っ and long ー (v0.17). Like ゛/゜, taught as RULES on top of kana you know.
//
// - Combos (yōon): an i-kana + a small ゃ/ゅ/ょ = one syllable: き + ゃ = kya. 33 per script.
//   Built from the base kana; an item's mnemonic is the base kana's mnemonic + the rule.
// - Small っ (sokuon): a tiny pause; typed by doubling the next consonant (きって = kitte).
// - Long ー (chōonpu, katakana only): hold the vowel before it (コーヒー = koohii).
// っ and ー have no sound of their own, so their "reading" depends on the word they're in:
// resolveWord() works it out per word. They only appear in word cards, never alone.

window.KANA_EXTRAS = {
  combo: {
    name: 'Combinaties', example: 'き + ゃ = きゃ', change: 'ki + ya → kya, in één tel',
    mnemonic: 'De kleine ゃ, ゅ of ょ is een klein broertje dat op de rug van de grote kana klimt: samen maken ze één klank, in één tel. き + ゃ = kya ("kja"), niet ki-ja.',
    tip: 'Let op de grootte: きや (ki-ya, twee tellen) is iets anders dan きゃ (kya, één tel). びよういん is een schoonheidssalon, びょういん een ziekenhuis!',
  },
  sokuon: {
    name: 'Kleine tsu', example: 'きって', change: 'een haperinkje → dubbele medeklinker',
    mnemonic: 'Een kleine っ is een drempeltje: je mond staat al klaar voor de volgende klank, je hapert heel even, en dan pas komt hij. きって = ki…tte. Typ de volgende medeklinker dubbel: kitte, gakkou.',
    tip: 'Vergelijk きて (kite, kom) met きって (kitte, postzegel): alleen dat haperinkje verschilt. Voor ch typ je tch: まっちゃ = matcha.',
  },
  long: {
    name: 'Lange klinker', example: 'コーヒー', change: 'de klinker ervoor langer aanhouden',
    mnemonic: 'De streep is letterlijk een streep: hou de klinker ervoor even lang aan, zoals een noot die doorklinkt. コーヒー = ko-o-hi-i (koffie). Typ de klinker dubbel (of een streepje: ko-hi-).',
    tip: 'Alleen in katakana. In hiragana schrijf je de klinker gewoon nog een keer: おかあさん (okaasan). En えい / おう klinken meestal als een lange e / o: せんせい ≈ "sensee", とうきょう ≈ "tookyoo".',
  },
};

// Combos: [base kana (hiragana), [readings for ya, yu, yo], [alt spellings per reading], note]
window.KANA_COMBO_BASES = [
  ['き', ['kya', 'kyu', 'kyo'], [[], [], []], ''],
  ['ぎ', ['gya', 'gyu', 'gyo'], [[], [], []], ''],
  ['し', ['sha', 'shu', 'sho'], [['sya'], ['syu'], ['syo']], 'し is shi, dus: sha, shu, sho ("sja, sjoe, sjo"), niet sya.'],
  ['じ', ['ja', 'ju', 'jo'], [['zya', 'jya'], ['zyu', 'jyu'], ['zyo', 'jyo']], 'じ is ji, dus: ja, ju, jo ("dzja, dzjoe, dzjo").'],
  ['ち', ['cha', 'chu', 'cho'], [['tya', 'cya'], ['tyu', 'cyu'], ['tyo', 'cyo']], 'ち is chi, dus: cha, chu, cho ("tsja, tsjoe, tsjo").'],
  ['に', ['nya', 'nyu', 'nyo'], [[], [], []], ''],
  ['ひ', ['hya', 'hyu', 'hyo'], [[], [], []], ''],
  ['び', ['bya', 'byu', 'byo'], [[], [], []], ''],
  ['ぴ', ['pya', 'pyu', 'pyo'], [[], [], []], ''],
  ['み', ['mya', 'myu', 'myo'], [[], [], []], ''],
  ['り', ['rya', 'ryu', 'ryo'], [[], [], []], ''],
];

const KANA_SMALL_Y = { hiragana: 'ゃゅょ', katakana: 'ャュョ' };
const toKatakanaChar = c => String.fromCharCode(c.charCodeAt(0) + 0x60);

// All combo items and the っ/ー items, as plain objects. The app adds ids and links them to the
// base kana. byKana: lookup of the base + marked kana (to find each base kana's row).
window.buildExtraKana = function (byKana) {
  const out = [];
  for (const script of ['hiragana', 'katakana']) {
    for (const [hira, readings, alts, note] of window.KANA_COMBO_BASES) {
      const base = script === 'hiragana' ? hira : toKatakanaChar(hira);
      [...KANA_SMALL_Y[script]].forEach((small, i) => {
        out.push({ kana: base + small, romaji: readings[i], alts: alts[i], script, row: 'yoon',
          baseRow: byKana[base].row, base, small, kind: 'combo', note });
      });
    }
    out.push({ kana: script === 'hiragana' ? 'っ' : 'ッ', romaji: '', alts: [], script, row: 'sokuon', kind: 'rule', rule: 'sokuon', note: '' });
  }
  out.push({ kana: 'ー', romaji: '', alts: [], script: 'katakana', row: 'long', kind: 'rule', rule: 'long', note: '' });
  return out;
};

// A word cut into units: a kana plus a following small ゃ/ゅ/ょ counts as one (きょう → きょ, う).
window.splitWord = function (text) {
  const units = [];
  for (const c of text) {
    if ('ゃゅょャュョ'.includes(c) && units.length) units[units.length - 1] += c;
    else units.push(c);
  }
  return units;
};

// The items for one word, with っ and ー given their reading in THIS word:
// っ before こ reads "k" (gakkou), before ち/ちゃ "t" (or "c": matcha / maccha); ー after コ reads "o".
window.resolveWord = function (units, byId) {
  const items = [];
  units.forEach((u, i) => {
    const item = byId[u];
    if (item.rule === 'sokuon') {
      const next = byId[units[i + 1]];
      const starts = [...new Set([next.romaji, ...next.alts].map(r => r[0]))];
      const main = next.romaji.startsWith('ch') ? 't' : next.romaji[0];
      if (next.romaji.startsWith('ch') && !starts.includes('t')) starts.push('t');
      items.push(Object.assign({}, item, { romaji: main, alts: starts.filter(s => s !== main), gem: true }));
    } else if (item.rule === 'long') {
      const vowel = items[i - 1].romaji.slice(-1);
      items.push(Object.assign({}, item, { romaji: vowel, alts: ['-'], zero: true }));
    } else items.push(item);
  });
  return items;
};
