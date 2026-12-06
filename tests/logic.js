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
console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
