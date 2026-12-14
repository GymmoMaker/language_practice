// Picks which kana comes next in the quiz, and keeps per-kana stats.
// Pure logic, no page access, so tests can load it in Node (see tests/logic.js).
//
// Idea in plain words:
// - Every kana has a weight. Higher weight = picked more often.
// - A wrong answer doubles the weight (at least 4) AND schedules a "retry" a few cards later,
//   so you test yourself again while the mnemonic is still fresh but not instantly.
// - A right answer halves the weight, and 3 right in a row puts it back to normal (1), however
//   high it was. One lucky guess doesn't wipe the slate, a short run of right answers does.
// - The same kana never comes twice in a row (when there's a choice).
// - Kana you've never been asked get a bit of extra weight, so new ones show up early.
(function (root) {
  const MIN_W = 1;
  const MAX_W = 16;
  const WRONG_MIN_W = 4;
  const UNSEEN_W = 3;
  const RIGHT_FACTOR = 0.5;
  const BACK_TO_NORMAL = 3;   // right answers in a row that reset the weight to MIN_W

  function newStat() {
    return { w: MIN_W, seen: 0, right: 0, wrong: 0, streak: 0, due: null, last: null };
  }

  // Record an answer. `turn` is a counter that goes up by one per question (kept across sessions).
  function record(stat, correct, turn, poolSize, rng) {
    const s = stat || newStat();
    s.seen += 1;
    s.last = turn;
    if (correct) {
      s.right += 1;
      s.streak += 1;
      s.w = s.streak >= BACK_TO_NORMAL ? MIN_W : Math.max(MIN_W, s.w * RIGHT_FACTOR);
      s.due = null;
    } else {
      s.wrong += 1;
      s.streak = 0;
      s.w = Math.min(MAX_W, Math.max(WRONG_MIN_W, s.w * 2));
      // Come back after 3-5 other cards (fewer if the pool is tiny).
      const gap = 3 + Math.floor(rng() * 3);
      s.due = turn + Math.max(1, Math.min(gap, poolSize - 1));
    }
    return s;
  }

  function weightOf(stat) {
    return stat ? stat.w : UNSEEN_W;
  }

  // pool: array of ids. stats: { id: stat }. recent: ids shown most recently (newest last).
  function pick(pool, stats, turn, recent, rng) {
    if (pool.length === 0) return null;
    if (pool.length === 1) return pool[0];
    const avoid = new Set(recent.slice(-Math.min(2, pool.length - 1)));
    const options = pool.filter(id => !avoid.has(id));

    // A retry that's due wins (the one that has waited longest).
    let dueId = null;
    for (const id of options) {
      const s = stats[id];
      if (s && s.due !== null && s.due <= turn && (dueId === null || s.due < stats[dueId].due)) dueId = id;
    }
    if (dueId !== null) return dueId;

    let total = 0;
    for (const id of options) total += weightOf(stats[id]);
    let r = rng() * total;
    for (const id of options) {
      r -= weightOf(stats[id]);
      if (r < 0) return id;
    }
    return options[options.length - 1];
  }

  // Is the typed answer right? Case and spaces don't matter.
  function normalise(text) {
    return String(text || '').toLowerCase().replace(/\s+/g, '');
  }
  function isCorrect(item, typed) {
    const t = normalise(typed);
    return t !== '' && [item.romaji, ...item.alts].includes(t);
  }

  // Auto-check while typing (v0.8): decide after every keystroke, no Check button needed.
  //   'right' → typed is an accepted answer for this kana
  //   'wait'  → could still become the right answer, or is halfway through another kana's reading
  //             ("s" while aiming for "sa"): wait, so a wrong answer is judged on the whole reading
  //             and the "you typed さ" comparison still works
  //   'maybe' → a full reading that ALSO starts a longer one: only "n" (ん, but also na/ni/…).
  //             The app waits a moment for more letters, then judges it.
  //   'wrong' → a complete other reading, or letters that can't become any reading at all
  // allReadings: every accepted spelling of every kana (romaji + alts).
  function judgeTyping(item, typed, allReadings) {
    const t = normalise(typed);
    if (!t) return 'wait';
    const mine = [item.romaji, ...item.alts];
    if (mine.includes(t)) return 'right';
    if (mine.some(r => r.startsWith(t))) return 'wait';
    const longer = allReadings.some(r => r.length > t.length && r.startsWith(t));
    const complete = allReadings.includes(t);
    if (complete && longer) return 'maybe';
    if (longer) return 'wait';
    return 'wrong';
  }

  // ---------- words (v0.14) ----------
  // A word card is judged kana by kana, so a miss on one kana doesn't count against the others.
  // The typed text is cut into pieces, one per kana, left to right:
  //   - if it starts with a spelling of the expected kana, that piece is right (longest spelling wins,
  //     so "nn" for ん is taken whole; the word list makes sure that can't swallow the next kana)
  //   - otherwise the piece grows letter by letter until judgeTyping calls it wrong; that piece is
  //     wrong and the next kana starts after it. If the letters only went wrong because the NEXT
  //     kana started ("n" then "k"), the piece is cut before that letter.
  // Returns { results: ['right'|'wrong', …], parts: [typed piece per judged kana],
  //           state: 'done' | 'wait' | 'maybe', at: index of the kana still being typed, rest: its letters }
  function judgeWord(items, typed, allReadings) {
    const t = normalise(typed);
    const results = [], parts = [];
    let pos = 0;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const rest = t.slice(pos);
      if (!rest) return { results, parts, state: 'wait', at: i, rest: '' };
      const mine = [item.romaji, ...item.alts];
      // Small っ (v0.17): right only if the consonant really is doubled ("kk" in gakkou). If not, it
      // counts as missed WITHOUT eating any letters, so the next kana is still judged fairly.
      if (item.gem) {
        const next = items[i + 1];
        const nextStarts = next ? [next.romaji, ...next.alts].map(r => r[0]) : [];
        const c = mine.find(x => rest.startsWith(x));
        if (c && rest.length <= c.length) return { results, parts, state: 'wait', at: i, rest };
        if (c && nextStarts.includes(rest[c.length])) { results.push('right'); parts.push(c); pos += c.length; }
        else { results.push('wrong'); parts.push(''); }
        continue;
      }
      let hit = mine.filter(r => rest.startsWith(r)).sort((a, b) => b.length - a.length)[0];
      // ん + な-row (こんにちは, v0.18): "konnichiwa" is ko-n-ni-chi-wa. Longest-first would read "nn" as
      // ん and leave "ichiwa" for に. So take a shorter spelling when only that lets the next kana fit.
      const nxt = items[i + 1];
      if (hit && nxt && !nxt.rule) {
        const nextFits = r => [nxt.romaji, ...nxt.alts].some(x => rest.slice(r.length).startsWith(x));
        if (!nextFits(hit)) {
          const shorter = mine.filter(r => r.length < hit.length && rest.startsWith(r) && nextFits(r)).sort((a, b) => b.length - a.length)[0];
          if (shorter) hit = shorter;
        }
      }
      // Long ー (v0.17): the vowel again (or "-"). Not typed → missed, again without eating letters.
      if (item.zero && !hit) { results.push('wrong'); parts.push(''); continue; }
      if (hit) {
        // "n" for ん in the middle of a word could still become "nn": wait for the next letter.
        const last = i === items.length - 1;
        if (!last && rest === hit && mine.some(r => r.length > hit.length && r.startsWith(rest)))
          return { results, parts, state: 'wait', at: i, rest };
        results.push('right'); parts.push(hit); pos += hit.length;
        continue;
      }
      let cut = 0, verdict = 'wait';
      for (let len = 1; len <= rest.length; len++) {
        const buf = rest.slice(0, len);
        const v = judgeTyping(item, buf, allReadings);
        if (v === 'wrong') {
          const prev = rest.slice(0, len - 1);
          cut = !allReadings.includes(buf) && prev && allReadings.includes(prev) ? len - 1 : len;
          verdict = 'wrong';
          break;
        }
        verdict = v;
      }
      if (verdict !== 'wrong') return { results, parts, state: verdict === 'maybe' ? 'maybe' : 'wait', at: i, rest };
      results.push('wrong'); parts.push(rest.slice(0, cut)); pos += cut;
    }
    return { results, parts, state: 'done', at: items.length, rest: t.slice(pos) };
  }

  // Enter, "Don't know" or the pause after "n": judge whatever is typed now.
  // The kana being typed counts as right only if its letters are a full spelling; the rest are wrong.
  function finishWord(items, typed, allReadings) {
    const r = judgeWord(items, typed, allReadings);
    if (r.state === 'done') return r;
    const results = r.results.slice(), parts = r.parts.slice();
    for (let i = r.at; i < items.length; i++) {
      const piece = i === r.at ? r.rest : '';
      results.push(piece && !items[i].gem && [items[i].romaji, ...items[i].alts].includes(piece) ? 'right' : 'wrong');
      parts.push(piece);
    }
    return { results, parts, state: 'done', at: items.length, rest: '' };
  }

  // Words that can be built entirely from the kana in the pool.
  // words: [{ text, ids: [kana, …] }]
  function wordsInPool(words, pool) {
    const inPool = new Set(pool);
    return words.filter(w => w.ids.every(id => inPool.has(id)));
  }

  // A word that contains `target` (the kana the scheduler picked). Words full of tricky kana are
  // preferred: weight = the average weight of its kana. The last few words are avoided when possible.
  // Returns null if no word fits: the app then shows the kana on its own.
  function pickWord(words, target, stats, recentWords, rng) {
    let options = words.filter(w => w.ids.includes(target));
    if (!options.length) return null;
    const fresh = options.filter(w => !recentWords.includes(w.text));
    if (fresh.length) options = fresh;
    const weight = w => w.ids.reduce((sum, id) => sum + weightOf(stats[id]), 0) / w.ids.length;
    let total = 0;
    for (const w of options) total += weight(w);
    let r = rng() * total;
    for (const w of options) {
      r -= weight(w);
      if (r < 0) return w;
    }
    return options[options.length - 1];
  }

  // Whispered vowels (v0.16): in standard Japanese an i or u between two "voiceless" consonants
  // (k, s, sh, t, ch, ts, h, f, p: the ones where your vocal cords don't buzz) is usually whispered:
  // つき sounds like "ts(u)ki", ひと like "h(i)to". Returns the positions of those kana in a word.
  // Kept to the safe core of the rule: word-final vowels (です → "des(u)") aren't marked, because for
  // ordinary words that depends on the sentence, and real speech has exceptions (pitch, fast speech).
  const VOICELESS_IU = /^(k|s|sh|ch|ts|h|f|p)y?[iu]$/;   // also kyu, hyu, pyu (v0.17)
  const VOICELESS_START = /^(k|s|sh|t|ch|ts|h|f|p)/;
  function whispered(items) {
    const out = [];
    for (let i = 0; i < items.length - 1; i++) {
      // Two in a row (きく before a k…): usually only the first is whispered.
      if (out.includes(i - 1)) continue;
      if (VOICELESS_IU.test(items[i].romaji) && VOICELESS_START.test(items[i + 1].romaji)) out.push(i);
    }
    return out;
  }

  // Small seeded random generator for tests (mulberry32).
  function seeded(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // "Tricky right now": still above normal weight. A kana you once missed but have since
  // answered right enough times is no longer tricky.
  const isTricky = stat => !!stat && stat.wrong > 0 && stat.w > MIN_W;

  const api = { newStat, record, pick, isCorrect, judgeTyping, judgeWord, finishWord, wordsInPool, pickWord, whispered,
    normalise, seeded, weightOf, isTricky,
    MIN_W, MAX_W, UNSEEN_W, BACK_TO_NORMAL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Scheduler = api;
})(typeof window !== 'undefined' ? window : globalThis);
