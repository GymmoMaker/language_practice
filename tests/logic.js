// Checks the kana data and the scheduler without a browser.  Run: node tests/logic.js
const assert = require('assert');
const S = require('../js/scheduler.js');
global.window = {};
require('../js/kana-data.js');
const { KANA_DATA, KANA_ROWS, KANA_LOOKALIKES } = global.window;

let fails = 0;
const test = (name, fn) => { try { fn(); console.log('ok  ', name); } catch (e) { fails++; console.log('FAIL', name, '\n    ', e.message); } };

const items = [];
for (const script of ['hiragana', 'katakana'])
  for (const [row] of KANA_ROWS)
    for (const [kana, romaji, alts, mns] of KANA_DATA[script][row]) items.push({ script, row, kana, romaji, alts, mns });

test('46 hiragana and 46 katakana', () => {
  assert.strictEqual(items.filter(i => i.script === 'hiragana').length, 46);
  assert.strictEqual(items.filter(i => i.script === 'katakana').length, 46);
});
test('every kana is unique', () => assert.strictEqual(new Set(items.map(i => i.kana)).size, items.length));
test('hiragana and katakana have the same readings in the same order', () => {
  const h = items.filter(i => i.script === 'hiragana').map(i => i.romaji);
  const k = items.filter(i => i.script === 'katakana').map(i => i.romaji);
  assert.deepStrictEqual(h, k);
});
test('every kana has exactly three mnemonics, each en: or nl:, mentioning its reading', () => {
  for (const i of items) {
    assert.strictEqual(i.mns.length, 3, i.kana);
    for (const m of i.mns) {
      assert.ok(/^(en|nl):\S/.test(m), `${i.kana}: ${m}`);
      assert.ok(m.includes('→ ' + i.romaji) || m.toLowerCase().includes(i.romaji), `${i.kana} mnemonic never names "${i.romaji}": ${m}`);
    }
  }
});
test('all mnemonics are Dutch (v0.3) and every kana has three different ones', () => {
  for (const i of items) {
    assert.ok(i.mns.every(m => m.startsWith('nl:')), i.kana);
    assert.strictEqual(new Set(i.mns).size, 3, i.kana);
  }
});
test('no reading is accepted for two kana in the same script', () => {
  for (const script of ['hiragana', 'katakana']) {
    const seen = {};
    for (const i of items.filter(x => x.script === script))
      for (const r of [i.romaji, ...i.alts]) {
        // を is "wo" but also accepted as "o", which is お's reading; that overlap is intended.
        if (seen[r] && !(r === 'o')) assert.fail(`${r}: ${seen[r]} and ${i.kana}`);
        seen[r] = i.kana;
      }
  }
});
test('lookalike groups only use real kana', () => {
  const all = new Set(items.map(i => i.kana));
  for (const g of KANA_LOOKALIKES) for (const k of g) assert.ok(all.has(k), k);
});
test('isCorrect accepts alternatives, case and spaces', () => {
  const shi = { romaji: 'shi', alts: ['si'] };
  assert.ok(S.isCorrect(shi, 'shi')); assert.ok(S.isCorrect(shi, ' SI ')); assert.ok(!S.isCorrect(shi, 'tsu')); assert.ok(!S.isCorrect(shi, ''));
});
test('auto-check while typing: right, wait, maybe, wrong', () => {
  const all = [...new Set(items.flatMap(i => [i.romaji, ...i.alts]))];
  const k = romaji => items.find(i => i.romaji === romaji);
  const j = (r, typed) => S.judgeTyping(k(r), typed, all);
  assert.strictEqual(j('shi', 's'), 'wait'); assert.strictEqual(j('shi', 'sh'), 'wait');
  assert.strictEqual(j('shi', 'shi'), 'right'); assert.strictEqual(j('shi', 'SI'), 'right');
  assert.strictEqual(j('ka', 's'), 'wait');          // halfway through another reading: wait for it
  assert.strictEqual(j('ka', 'sa'), 'wrong');        // whole other reading: judge now
  assert.strictEqual(j('ka', 'x'), 'wrong');         // can't become any reading
  assert.strictEqual(j('ka', 'kx'), 'wrong');
  assert.strictEqual(j('ka', 'n'), 'maybe');         // ん, or the start of na/ni/…
  assert.strictEqual(j('n', 'n'), 'right');          // ん itself: no waiting
  assert.strictEqual(j('na', 'n'), 'wait');
  assert.strictEqual(j('wo', 'o'), 'right'); assert.strictEqual(j('o', 'wo'), 'wrong');
  assert.strictEqual(j('ka', ''), 'wait');
  // every kana can be answered by typing alone, letter by letter, without a false "wrong" on the way
  for (const i of items) for (const ans of [i.romaji, ...i.alts])
    for (let n = 1; n <= ans.length; n++) {
      const v = S.judgeTyping(i, ans.slice(0, n), all);
      assert.ok(n === ans.length ? v === 'right' || (ans === 'nn') : v === 'wait' || v === 'right', `${i.kana} ${ans.slice(0, n)} → ${v}`);
      if (v === 'right') break;
    }
});
test('never the same kana twice in a row', () => {
  const pool = ['a', 'b', 'c'], stats = {}, rng = S.seeded(1), recent = [];
  for (let t = 0; t < 2000; t++) {
    const id = S.pick(pool, stats, t, recent, rng);
    if (recent.length) assert.notStrictEqual(id, recent[recent.length - 1]);
    recent.push(id);
    stats[id] = S.record(stats[id], rng() < 0.7, t, pool.length, rng);
  }
});
test('a missed kana comes back within 3-6 cards', () => {
  const pool = 'abcdefghij'.split(''), stats = {}, rng = S.seeded(7), recent = [];
  let gaps = [];
  for (let t = 0; t < 3000; t++) {
    const id = S.pick(pool, stats, t, recent, rng);
    recent.push(id);
    const wrong = id === 'a' && (stats.a ? stats.a.due === null : true);
    if (stats[id] && stats[id].missedAt !== undefined) { gaps.push(t - stats[id].missedAt); delete stats[id].missedAt; }
    stats[id] = S.record(stats[id], !wrong, t, pool.length, rng);
    if (wrong) stats[id].missedAt = t;
  }
  assert.ok(gaps.length > 20);
  assert.ok(gaps.every(g => g >= 3 && g <= 6), 'gaps ' + [...new Set(gaps)]);
});
test('kana answered wrong appear more often', () => {
  const pool = 'abcdefghij'.split(''), stats = {}, rng = S.seeded(3), recent = [], count = {};
  for (let t = 0; t < 5000; t++) {
    const id = S.pick(pool, stats, t, recent, rng);
    recent.push(id); count[id] = (count[id] || 0) + 1;
    const wrong = id === 'a' ? rng() < 0.5 : rng() < 0.05;
    stats[id] = S.record(stats[id], !wrong, t, pool.length, rng);
  }
  const others = pool.slice(1).map(id => count[id]);
  const avg = others.reduce((a, b) => a + b) / others.length;
  console.log(`      hard kana shown ${count.a}×, others ~${Math.round(avg)}× each`);
  assert.ok(count.a > avg * 2);
});
test('weights stay within bounds', () => {
  let s = null; const rng = S.seeded(2);
  for (let i = 0; i < 20; i++) s = S.record(s, false, i, 10, rng);
  assert.strictEqual(s.w, S.MAX_W);
  for (let i = 0; i < 40; i++) s = S.record(s, true, i, 10, rng);
  assert.strictEqual(s.w, S.MIN_W);
});
test('3 right in a row puts the weight back to normal, however high it was', () => {
  let s = null; const rng = S.seeded(3);
  for (let i = 0; i < 10; i++) s = S.record(s, false, i, 10, rng);
  assert.strictEqual(s.w, S.MAX_W); assert.ok(S.isTricky(s));
  s = S.record(s, true, 20, 10, rng); assert.strictEqual(s.w, S.MAX_W / 2);
  s = S.record(s, true, 21, 10, rng); assert.strictEqual(s.w, S.MAX_W / 4);
  s = S.record(s, true, 22, 10, rng); assert.strictEqual(s.w, S.MIN_W); assert.ok(!S.isTricky(s));
  // a miss in between restarts the count
  // a single miss from normal: 2 right answers are enough (4 → 2 → 1)
  s = S.record(s, false, 23, 10, rng); assert.strictEqual(s.w, 4);
  s = S.record(s, true, 24, 10, rng); assert.ok(S.isTricky(s));
  s = S.record(s, true, 25, 10, rng); assert.ok(!S.isTricky(s));
  // a miss in the middle of a run restarts the count
  for (let i = 0; i < 4; i++) s = S.record(s, false, 30 + i, 10, rng);
  s = S.record(s, true, 40, 10, rng); s = S.record(s, true, 41, 10, rng);
  s = S.record(s, false, 42, 10, rng);
  s = S.record(s, true, 43, 10, rng); s = S.record(s, true, 44, 10, rng); assert.ok(S.isTricky(s));
  s = S.record(s, true, 45, 10, rng); assert.ok(!S.isTricky(s));
});
test('every picture belongs to an existing kana and mnemonic', () => {
  global.window.KANA_GLYPHS = {};
  require('../js/kana-glyphs.js');
  require('../js/illustrations.js');
  const ill = global.window.KANA_ILLUSTRATIONS;
  for (const key of Object.keys(ill)) {
    const kana = key.slice(0, -1), i = Number(key.slice(-1));
    const it = items.find(x => x.kana === kana);
    assert.ok(it && i >= 0 && i < 3, key);
    assert.ok(global.window.KANA_GLYPHS[kana], 'outline for ' + kana);
  }
  console.log(`      ${Object.keys(ill).length} pictures so far`);
});

// ---- backup file ----
const B = require('../js/backup.js');
const appItems = items.map(i => ({ id: i.kana, kana: i.kana, romaji: i.romaji, script: i.script, row: i.row,
  mnemonics: i.mns.map(m => ({ lang: m.slice(0, 2), text: m.slice(3) })) }));
const known = { MIN_W: S.MIN_W, MAX_W: S.MAX_W, scripts: ['hiragana', 'katakana'], rows: KANA_ROWS.map(r => r[0]) };
const freshStore = () => ({ picks: {}, pickText: {}, custom: {}, stats: {}, turn: 0, settings: { scripts: ['hiragana'], rows: ['a'], cards: 'words', vocabNew: 10, kanjiNew: 5 }, vocab: {}, vocabOwn: {}, kanji: {} });

test('backup: export then import gives the same picks, own mnemonics, stats and settings', () => {
  const a = freshStore();
  a.picks['あ'] = 1; a.picks['い'] = 3; a.custom['い'] = 'my eel'; a.custom['う'] = 'unpicked own';
  a.picks['シ'] = 2;
  a.stats['あ'] = { w: 5.123, seen: 4, right: 1, wrong: 3, streak: 0, due: 99, last: 98 };
  a.settings = { scripts: ['hiragana', 'katakana'], rows: ['a', 'k'], cards: 'single', vocabNew: 20, kanjiNew: 3 };
  const file = JSON.parse(JSON.stringify(B.buildExport(a, appItems, 'v0.2')));
  const b = freshStore();
  const sum = B.applyImport(b, file, appItems, known);
  assert.deepStrictEqual(b.picks, a.picks);
  assert.strictEqual(b.custom['い'], 'my eel'); assert.strictEqual(b.custom['う'], 'unpicked own');
  assert.strictEqual(b.stats['あ'].wrong, 3); assert.strictEqual(b.stats['あ'].due, null);
  assert.deepStrictEqual(b.settings, a.settings);
  assert.strictEqual(sum.picks + sum.own, 3);
});
test('backup: a pick whose text changed in a new version becomes an own mnemonic', () => {
  const a = freshStore(); a.picks['か'] = 0;
  const file = B.buildExport(a, appItems, 'v0.2');
  const newer = appItems.map(i => i.id === 'か' ? Object.assign({}, i, { mnemonics: [{ lang: 'en', text: 'brand new' }, ...i.mnemonics.slice(1)] }) : i);
  const b = freshStore();
  const sum = B.applyImport(b, file, newer, known);
  assert.strictEqual(b.picks['か'], 3); assert.strictEqual(b.custom['か'], appItems.find(i => i.id === 'か').mnemonics[0].text);
  assert.strictEqual(sum.movedToOwn, 1);
});
test('backup: a pick on a rewritten mnemonic follows the rewrite (り, v0.12)', () => {
  const R = global.window.KANA_MNEMONIC_RENAMES;
  const old = 'Twee riemen (roeispanen) naast een bootje, de rechter langer. RIEm → ri.';
  assert.ok(R[old], 'rename listed');
  const ri = appItems.find(i => i.id === 'り');
  const file = { format: B.FORMAT, formatVersion: 1, kana: { 'り': { picked: { text: old } } } };
  const b = freshStore(); const sum = B.applyImport(b, file, appItems, known);
  assert.strictEqual(b.picks['り'], ri.mnemonics.findIndex(m => m.text === R[old]));
  assert.strictEqual(sum.movedToOwn, 0);
});
test('every rename points at a mnemonic that exists', () => {
  const all = new Set(appItems.flatMap(i => i.mnemonics.map(m => m.text)));
  for (const [from, to] of Object.entries(global.window.KANA_MNEMONIC_RENAMES)) {
    assert.ok(all.has(to), 'missing: ' + to); assert.ok(!all.has(from), 'old text still present: ' + from);
  }
});
test('backup: reordered mnemonics are found by text', () => {
  const a = freshStore(); a.picks['き'] = 2;
  const file = B.buildExport(a, appItems, 'v0.2');
  const newer = appItems.map(i => i.id === 'き' ? Object.assign({}, i, { mnemonics: i.mnemonics.slice().reverse() }) : i);
  const b = freshStore(); B.applyImport(b, file, newer, known);
  assert.strictEqual(b.picks['き'], 0);
});
test('backup: wrong or newer files are refused with a readable message', () => {
  assert.throws(() => B.applyImport(freshStore(), { hello: 1 }, appItems, known), /doesn't look like/);
  assert.throws(() => B.applyImport(freshStore(), { format: B.FORMAT, formatVersion: 99, kana: {} }, appItems, known), /newer version/);
  const s = freshStore();
  B.applyImport(s, { format: B.FORMAT, formatVersion: 1, kana: { 'X': {}, 'あ': { stats: { seen: 'lots', weight: 1e9 } } } }, appItems, known);
  assert.deepStrictEqual(s.stats, {});
});

// ---------- words (v0.14) ----------
require('../js/words.js');
require('../js/marks-data.js');
const marked = global.window.buildMarkedKana(KANA_DATA);
require('../js/extras-data.js');
const BASE_AND_MARKED = Object.fromEntries([...items, ...marked].map(i => [i.kana, i]));
const extras = global.window.buildExtraKana(BASE_AND_MARKED);
const allKana = [...items, ...marked, ...extras];
const BYK = Object.fromEntries(allKana.map(i => [i.kana, i]));
// っ and ー have no reading of their own, so they're not in the list of readings (like the app)
const READINGS = [...new Set(allKana.filter(i => !i.rule).flatMap(i => [i.romaji, ...i.alts]))];
const wordItems = w => global.window.resolveWord(global.window.splitWord(w), BYK);
const allWords = ['hiragana', 'katakana'].flatMap(s => global.window.KANA_WORDS[s].map(([text, nl]) => ({ text, nl, script: s, ids: global.window.splitWord(text) })));
test('words: only kana the app teaches, of the right script, at least two, with a Dutch meaning, no duplicates', () => {
  for (const w of allWords) {
    assert.ok(w.ids.length >= 2, w.text);
    for (const k of w.ids) assert.ok(BYK[k] && BYK[k].script === w.script, `${w.text}: ${k} is not a ${w.script} kana the app teaches`);
    const first = BYK[w.ids[0]], last = BYK[w.ids[w.ids.length - 1]];
    assert.ok(!first.rule && last.rule !== 'sokuon', `${w.text}: っ/ー can't start a word, っ can't end one`);
    w.ids.forEach((k, i) => { if (BYK[k].rule === 'sokuon') assert.ok(!/^[aiueon]/.test(BYK[w.ids[i + 1]].romaji || 'a'), `${w.text}: っ before a vowel/n/ー`); });
    assert.ok(w.nl && w.nl.trim(), w.text);
  }
  assert.strictEqual(new Set(allWords.map(w => w.text)).size, allWords.length);
});
test('words: ん is never followed by a vowel, y- or n-kana (ambiguous in romaji)', () => {
  for (const w of allWords) w.ids.forEach((k, i) => {
    const next = w.ids[i + 1];
    if (BYK[k].romaji === 'n' && next) assert.ok(BYK[next].rule !== 'long' && !/^[aiueoyn]/.test(BYK[next].romaji), w.text);
  });
});
test('words: every kana except を (and ヂ ヅ) appears in at least one word', () => {
  const used = new Set(allWords.flatMap(w => w.ids));
  // combos: many are rare in real words (ヒュ, ピュ…), so only base, marked, っ and ー must all appear
  const missing = allKana.filter(i => i.kind !== 'combo' && !used.has(i.kana) && i.romaji !== 'wo' && !'ヂヅ'.includes(i.kana)).map(i => i.kana);
  assert.deepStrictEqual(missing, []);
});
test('words: the starting set (hiragana vowels) has a few words', () => {
  const pool = items.filter(i => i.script === 'hiragana' && i.row === 'a').map(i => i.kana);
  assert.ok(S.wordsInPool(allWords, pool).length >= 5);
});
test('judgeWord: typing the full reading of every word is all right', () => {
  for (const w of allWords) {
    const its = wordItems(w.text);
    const r = S.judgeWord(its, its.map(i => i.romaji).join(''), READINGS);
    assert.strictEqual(r.state, 'done', w.text);
    assert.ok(r.results.every(x => x === 'right'), w.text);
  }
});
test('judgeWord: alternative spellings, and nn for ん', () => {
  const ok = (word, typed) => { const r = S.judgeWord(wordItems(word), typed, READINGS); return r.state === 'done' && r.results.every(x => x === 'right'); };
  assert.ok(ok('すし', 'susi'));
  assert.ok(ok('ちかてつ', 'tikatetu'));
  assert.ok(ok('せんせい', 'sennsei'));
  assert.ok(ok('かんたん', 'kantann'));
  assert.ok(ok('ほん', 'hon'));
});
test('judgeWord: one wrong kana in the middle, the rest still counts', () => {
  const r = S.judgeWord(wordItems('はなし'), 'hamashi', READINGS);
  assert.deepStrictEqual(r.results, ['right', 'wrong', 'right']);
  assert.deepStrictEqual(r.parts, ['ha', 'ma', 'shi']);
  const r2 = S.judgeWord(wordItems('いぬ'), 'ixnu', READINGS);   // a typo: "x" can't be anything
  assert.deepStrictEqual(r2.results, ['right', 'wrong']);
});
test('judgeWord: waits halfway, and while "n" could still become "nn"', () => {
  assert.strictEqual(S.judgeWord(wordItems('すし'), 'sus', READINGS).state, 'wait');
  const r = S.judgeWord(wordItems('せんせい'), 'sen', READINGS);
  assert.strictEqual(r.state, 'wait'); assert.deepStrictEqual(r.results, ['right']);
  assert.deepStrictEqual(S.judgeWord(wordItems('せんせい'), 'sens', READINGS).results, ['right', 'right']);
});
test('judgeWord: a stray "n" for another kana is cut off when the next kana starts', () => {
  const r = S.judgeWord(wordItems('かき'), 'nki', READINGS);
  assert.deepStrictEqual(r.results, ['wrong', 'right']);
  assert.deepStrictEqual(r.parts, ['n', 'ki']);
});
test('finishWord: Enter or "don\'t know" counts the rest as wrong', () => {
  assert.deepStrictEqual(S.finishWord(wordItems('さかな'), 'sa', READINGS).results, ['right', 'wrong', 'wrong']);
  assert.deepStrictEqual(S.finishWord(wordItems('さかな'), '', READINGS).results, ['wrong', 'wrong', 'wrong']);
  assert.deepStrictEqual(S.finishWord(wordItems('みかん'), 'mika', READINGS).results, ['right', 'right', 'wrong']);
});
test('single kana through judgeWord behaves like before', () => {
  const ka = [BYK['か']];
  assert.deepStrictEqual(S.finishWord(ka, 'ka', READINGS).results, ['right']);
  assert.strictEqual(S.judgeWord(ka, 'sa', READINGS).results[0], 'wrong');
  assert.strictEqual(S.judgeWord(ka, 'n', READINGS).state, 'maybe');
  assert.strictEqual(S.judgeWord([BYK['ん']], 'n', READINGS).results[0], 'right');
});
test('pickWord: always contains the target, avoids recent words, null when none fits', () => {
  const pool = items.filter(i => i.script === 'hiragana').map(i => i.kana);
  const ws = S.wordsInPool(allWords, pool);
  const rng = S.seeded(5);
  for (let n = 0; n < 200; n++) {
    const target = pool[Math.floor(rng() * pool.length)];
    const w = S.pickWord(ws, target, {}, ['さかな'], rng);
    if (w) { assert.ok(w.ids.includes(target)); if (target === 'さ' && ws.filter(x => x.ids.includes('さ')).length > 1) assert.notStrictEqual(w.text, 'さかな'); }
  }
  assert.strictEqual(S.pickWord(ws, 'を', {}, [], rng), null);
});
test('pickWord: words with tricky kana come up more', () => {
  const ws = [{ text: 'あい', ids: ['あ', 'い'] }, { text: 'あお', ids: ['あ', 'お'] }];
  const stats = { 'あ': S.newStat(), 'い': S.newStat(), 'お': Object.assign(S.newStat(), { w: 16 }) };
  const rng = S.seeded(9); let ao = 0;
  for (let n = 0; n < 1000; n++) if (S.pickWord(ws, 'あ', stats, [], rng).text === 'あお') ao++;
  assert.ok(ao > 800, ao);
});

// ---------- ゛ and ゜ (v0.15) ----------
test('marks: 25 hiragana and 25 katakana with ゛/゜, each a single new character', () => {
  assert.strictEqual(marked.filter(i => i.script === 'hiragana').length, 25);
  assert.strictEqual(marked.filter(i => i.script === 'katakana').length, 25);
  for (const m of marked) { assert.strictEqual([...m.kana].length, 1, m.kana); assert.ok(!BYK[m.base].base); }
  assert.strictEqual(new Set(allKana.map(i => i.kana)).size, allKana.length);
});
test('marks: spot checks', () => {
  const r = k => BYK[k] && BYK[k].romaji;
  assert.deepStrictEqual(['が', 'じ', 'ぢ', 'づ', 'ば', 'ぱ', 'ぷ', 'ガ', 'ヅ', 'ポ'].map(r), ['ga', 'ji', 'ji', 'zu', 'ba', 'pa', 'pu', 'ga', 'zu', 'po']);
  assert.ok(BYK['ぢ'].alts.includes('di') && BYK['づ'].alts.includes('du') && BYK['じ'].alts.includes('zi'));
  assert.strictEqual(BYK['ぱ'].base, 'は'); assert.strictEqual(BYK['ぱ'].mark, 'handakuten');
});
test('marks: typing the base reading for a marked kana is wrong, and shows what you typed', () => {
  const r = S.judgeWord([BYK['が']], 'ka', READINGS);
  assert.deepStrictEqual(r.results, ['wrong']); assert.deepStrictEqual(r.parts, ['ka']);
  assert.deepStrictEqual(S.judgeWord([BYK['ぱ'], BYK['ん']], 'pan', READINGS).results, ['right', 'right']);
});

// ---------- whispered vowels (v0.16) ----------
test('whispered: the classic examples', () => {
  const w = word => S.whispered(wordItems(word));
  assert.deepStrictEqual(w('つき'), [0]);      // ts(u)ki
  assert.deepStrictEqual(w('ひと'), [0]);      // h(i)to
  assert.deepStrictEqual(w('した'), [0]);      // sh(i)ta
  assert.deepStrictEqual(w('すき'), [0]);      // s(u)ki
  assert.deepStrictEqual(w('ちかてつ'), [0]);  // ch(i)katetsu
  assert.deepStrictEqual(w('くすり'), [0]);    // k(u)suri
});
test('whispered: not next to voiced sounds, not at the end of a word', () => {
  for (const word of ['いす', 'くに', 'つづく', 'みず', 'ふね', 'しま', 'あき', 'じかん'])
    assert.deepStrictEqual(S.whispered(wordItems(word)), [], word);
  assert.deepStrictEqual(S.whispered(wordItems('すし')), [0]);   // s(u)shi: su between s and sh
});
test('whispered: two candidates in a row, only the first', () => {
  assert.deepStrictEqual(S.whispered(wordItems('ききち')), [0]);  // made-up, just the rule
});

// ---------- combos, っ and ー (v0.17) ----------
test('extras: 33 combos per script, readings spot-checked', () => {
  assert.strictEqual(extras.filter(i => i.kind === 'combo' && i.script === 'hiragana').length, 33);
  assert.strictEqual(extras.filter(i => i.kind === 'combo' && i.script === 'katakana').length, 33);
  const r = k => BYK[k].romaji;
  assert.deepStrictEqual(['きゃ', 'しゅ', 'じょ', 'ちゃ', 'ぴょ', 'キュ', 'ジャ', 'リョ'].map(r), ['kya', 'shu', 'jo', 'cha', 'pyo', 'kyu', 'ja', 'ryo']);
  assert.strictEqual(BYK['ぎゃ'].baseRow, 'g'); assert.strictEqual(BYK['キャ'].baseRow, 'k');
});
test('splitWord: small ゃゅょ join the kana before them', () => {
  assert.deepStrictEqual(global.window.splitWord('とうきょう'), ['と', 'う', 'きょ', 'う']);
  assert.deepStrictEqual(global.window.splitWord('コンピューター'), ['コ', 'ン', 'ピュ', 'ー', 'タ', 'ー']);
});
test('resolveWord: っ reads as the next consonant, ー as the vowel before it', () => {
  const rom = w => wordItems(w).map(i => i.romaji).join('');
  assert.strictEqual(rom('がっこう'), 'gakkou');
  assert.strictEqual(rom('まっちゃ'), 'matcha');
  assert.strictEqual(rom('コーヒー'), 'koohii');
  assert.strictEqual(rom('コンピューター'), 'konpyuutaa');
  assert.strictEqual(rom('はっぴゃく'), 'happyaku');
});
test('judgeWord: っ and ー, also with the other spellings', () => {
  const ok = (word, typed) => { const r = S.judgeWord(wordItems(word), typed, READINGS); return r.state === 'done' && r.results.every(x => x === 'right'); };
  assert.ok(ok('まっちゃ', 'maccha')); assert.ok(ok('まっちゃ', 'mattya'));
  assert.ok(ok('コーヒー', 'ko-hi-'));
  assert.ok(ok('ざっし', 'zassi'));
  assert.ok(ok('しゃしん', 'syasin'));
});
test('judgeWord: forgetting っ or ー only costs that one, the rest of the word still counts', () => {
  assert.deepStrictEqual(S.judgeWord(wordItems('がっこう'), 'gakou', READINGS).results, ['right', 'wrong', 'right', 'right']);
  assert.deepStrictEqual(S.judgeWord(wordItems('コーヒー'), 'kohi', READINGS).results.slice(0, 3), ['right', 'wrong', 'right']);
  assert.deepStrictEqual(S.finishWord(wordItems('コーヒー'), 'kohi', READINGS).results, ['right', 'wrong', 'right', 'wrong']);
  assert.strictEqual(S.judgeWord(wordItems('がっこう'), 'gak', READINGS).state, 'wait');   // "k" could still become "kk"
});
test('judgeWord: き+や for きゃ is wrong, and says what you typed', () => {
  const r = S.judgeWord(wordItems('きょう'), 'kiyou', READINGS);
  assert.strictEqual(r.results[0], 'wrong'); assert.strictEqual(r.parts[0], 'ki');
});
test('whispered: also before っ and in combos', () => {
  assert.deepStrictEqual(S.whispered(wordItems('きって')), [0]);   // k(i)tte
  assert.deepStrictEqual(S.whispered(wordItems('しゅくだい')), [0]);   // sh(u)kudai
});

// ---------- vocabulary (v0.18) ----------
const SRS = require('../js/srs.js');
require('../js/vocab-data.js');
const vocab = global.window.VOCAB.flatMap(([topic, list]) => list.map(([text, nl, mn, opts]) => ({ text, nl, mn, opts: opts || {}, topic })));
test('vocab: every word uses only kana the app teaches, has a meaning and a mnemonic, no duplicates', () => {
  assert.ok(vocab.length >= 100, vocab.length);
  for (const w of vocab) {
    for (const u of global.window.splitWord(w.text)) assert.ok(BYK[u], `${w.text}: ${u} not taught`);
    assert.ok(w.nl && w.mn, w.text);
    if (!w.opts.loan) assert.ok(/[A-Z]{2,}/.test(w.mn), `${w.text}: keyword in CAPITALS missing`);
  }
  assert.strictEqual(new Set(vocab.map(w => w.text)).size, vocab.length);
});
test('vocab: typing the reading of every word is right (こんにちは: wa and ha)', () => {
  for (const w of vocab) {
    let its = wordItems(w.text);
    if (w.opts.wa) its = its.map((it, i) => i === its.length - 1 ? Object.assign({}, it, { romaji: 'wa', alts: ['ha'] }) : it);
    const r = S.judgeWord(its, its.map(i => i.romaji).join(''), READINGS);
    assert.ok(r.state === 'done' && r.results.every(x => x === 'right'), w.text);
    if (w.opts.wa) assert.ok(S.judgeWord(its, its.map(i => i.romaji).join('').replace(/wa$/, 'ha'), READINGS).results.every(x => x === 'right'), w.text);
  }
});
test('srs: dates', () => {
  assert.strictEqual(SRS.addDays('2026-12-31', 1), '2027-01-01');
  assert.strictEqual(SRS.addDays('2026-03-28', 2), '2026-03-30');   // across the clock change
});
test('srs: knowing a word moves it up the ladder, missing drops it', () => {
  let s = SRS.grade(undefined, true, '2026-12-14', false);
  assert.deepStrictEqual([s.box, s.due], [0, '2026-12-15']);
  s = SRS.grade(s, true, '2026-12-15', false);
  assert.deepStrictEqual([s.box, s.due], [1, '2026-12-18']);
  s = SRS.grade(s, true, '2026-12-18', false);
  assert.deepStrictEqual([s.box, s.due], [2, '2026-12-25']);
  s = SRS.grade(s, false, '2026-12-25', false);
  assert.deepStrictEqual([s.box, s.due, s.lapses], [0, '2026-12-25', 1]);
  s = SRS.grade(s, true, '2026-12-25', true);   // right again later that session: just tomorrow
  assert.deepStrictEqual([s.box, s.due], [0, '2026-12-26']);
});
test('srs: plan picks due reviews (oldest first) and N new words in list order', () => {
  const states = { a: { box: 1, due: '2026-12-10' }, b: { box: 0, due: '2026-12-14' }, c: { box: 2, due: '2026-12-20' } };
  const p = SRS.plan(['a', 'b', 'c', 'd', 'e', 'f'], states, '2026-12-14', 2);
  assert.deepStrictEqual(p.reviews, ['a', 'b']);
  assert.deepStrictEqual(p.news, ['d', 'e']);
  assert.strictEqual(p.newLeft, 3);
});
test('srs: new words are spread out, tests wait a few cards', () => {
  const s = { pending: [], news: ['a', 'b', 'c', 'd', 'e'], shown: 0, sinceIntro: 99 };
  const order = [];
  for (let c; (c = SRS.pickNext(s));) {
    if (c.kind === 'intro') { s.news.shift(); s.sinceIntro = 0; } else { s.pending.splice(c.idx, 1); s.sinceIntro++; }
    s.shown++;
    order.push((c.kind === 'intro' ? 'i' : 't') + c.w);
    if (c.kind === 'intro') s.pending.push({ w: c.w, kind: 'test', notBefore: s.shown + 2 });
  }
  assert.deepStrictEqual(order, ['ia', 'ib', 'ic', 'ta', 'tb', 'id', 'tc', 'ie', 'td', 'te']);
});
test('srs: reviews come before new words when nothing else is waiting', () => {
  const c = SRS.pickNext({ pending: [{ w: 'r', kind: 'test', notBefore: 0 }], news: ['n'], shown: 0, sinceIntro: 0 });
  assert.strictEqual(c.w, 'r');
});
test('backup: vocabulary progress and own mnemonics survive export + import', () => {
  const a = freshStore();
  a.vocab = { 'ねこ': { box: 2, due: '2026-12-20', right: 3, wrong: 1, lapses: 0 } };
  a.vocabOwn = { 'いぬ': 'mijn eigen' };
  const file = JSON.parse(JSON.stringify(B.buildExport(a, appItems, 'test')));
  const b = freshStore();
  B.applyImport(b, file, appItems, { MIN_W: S.MIN_W, MAX_W: S.MAX_W, scripts: ['hiragana', 'katakana'], rows: ['a', 'k'] });
  assert.deepStrictEqual(b.vocab['ねこ'], a.vocab['ねこ']);
  assert.strictEqual(b.vocabOwn['いぬ'], 'mijn eigen');
});

// ---------- kanji (v0.19) ----------
require('../js/kanji-data.js');
const KJ = global.window.KANJI, SPELL = global.window.KANJI_SPELLINGS;
const IS_KANJI = /[\u4e00-\u9fff]/;
test('kanji: unique, each with a Dutch keyword and a story', () => {
  assert.strictEqual(new Set(KJ.map(k => k[0])).size, KJ.length);
  for (const [k, nl, parts, story] of KJ) {
    assert.ok([...k].length === 1 && IS_KANJI.test(k), k);
    assert.ok(nl && story && Array.isArray(parts), k);
    for (const p of parts) assert.ok(/^\S+ \S/.test(p), `${k}: part "${p}" should be "char name"`);
  }
});
test('kanji: every kanji can be unlocked through a Vocab word, every spelled kanji is taught', () => {
  const vocabTexts = new Set(vocab.map(w => w.text));
  const taught = new Set(KJ.map(k => k[0]));
  const used = new Set();
  for (const [text, [spelling]] of Object.entries(SPELL)) {
    assert.ok(vocabTexts.has(text), `${text} is not a Vocab word`);
    for (const c of spelling) if (IS_KANJI.test(c)) { assert.ok(taught.has(c), `${spelling}: ${c} is not taught`); used.add(c); }
  }
  assert.deepStrictEqual(KJ.map(k => k[0]).filter(k => !used.has(k)), []);
});
test('kanji: the kana in a spelling (食べる) match the end/start of the reading (たべる)', () => {
  for (const [text, [spelling]] of Object.entries(SPELL)) {
    const tail = spelling.replace(/^.*[\u4e00-\u9fff]/u, '');
    const head = spelling.match(/^[^\u4e00-\u9fff]*/u)[0];
    assert.ok(text.endsWith(tail) && text.startsWith(head), `${spelling} vs ${text}`);
  }
});

console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
