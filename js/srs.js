// Spaced repetition for vocabulary (v0.18): pure logic, no page needed (tests run it in Node).
//
// Kana are few, so the kana quiz just weights them. Vocabulary grows into the hundreds, so words
// need real spacing across DAYS: every word has a "box" on a ladder of intervals. Knowing it moves it
// up a box (seen again later and later); missing it drops it to the bottom (tomorrow again).
//   box -1 = never learned · box 0 = 1 day · 1 = 3 days · 2 = 7 · 3 = 16 · 4 = 35 · 5 = 80 · 6 = 180
// Within one session a missed word comes back after a few other cards (like the kana quiz), and
// only the FIRST answer of the day can move a word up: getting it right after a miss just means
// "see you tomorrow".
(function (root) {
  const LADDER = [1, 3, 7, 16, 35, 80, 180];

  // Dates as 'YYYY-MM-DD' in local time, so "today" means the player's today, not London's.
  const pad = n => String(n).padStart(2, '0');
  function dayOf(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
  function addDays(day, n) {
    const [y, m, d] = day.split('-').map(Number);
    return dayOf(new Date(y, m - 1, d + n));
  }

  function newState() { return { box: -1, due: null, right: 0, wrong: 0, lapses: 0 }; }

  // missedToday: this word was already missed earlier in this session.
  function grade(state, knew, today, missedToday) {
    const s = Object.assign(newState(), state);
    if (!knew) {
      if (s.box >= 0 && !missedToday) s.lapses += 1;   // forgot a word it had learned
      s.wrong += 1;
      s.box = 0;
      s.due = today;                                    // still due: it comes back in this session
      return s;
    }
    s.right += 1;
    s.box = missedToday || s.box < 0 ? 0 : Math.min(s.box + 1, LADDER.length - 1);
    s.due = addDays(today, LADDER[s.box]);
    return s;
  }

  // What to do today: words due for review (oldest first) and up to newLimit new words (list order).
  function plan(words, states, today, newLimit) {
    const reviews = words.filter(w => { const s = states[w]; return s && s.box >= 0 && s.due <= today; })
      .sort((a, b) => (states[a].due < states[b].due ? -1 : states[a].due > states[b].due ? 1 : 0));
    const fresh = words.filter(w => !states[w] || states[w].box < 0);
    return { reviews, news: fresh.slice(0, newLimit), newLeft: fresh.length };
  }

  // The next card of a session. s = { pending: [{ w, kind: 'test', notBefore }], news: [words not yet
  // introduced], shown: cards shown so far, sinceIntro: cards since the last new word }.
  // - A test may only come once `notBefore` cards have been shown: after an intro or a miss it waits
  //   2-4 other cards, so it isn't answered from short-term memory.
  // - New words are spread out: at most one every 2 cards, and also whenever nothing is ready yet.
  //   With 5 new words and nothing to review that gives: i1 i2 i3 t1 t2 i4 t3 i5 t4 t5.
  function pickNext(s) {
    const ready = s.pending.findIndex(c => c.notBefore <= s.shown);
    if (s.news.length && (ready < 0 || s.sinceIntro >= 2)) return { w: s.news[0], kind: 'intro' };
    if (ready >= 0) return Object.assign({ idx: ready }, s.pending[ready]);
    if (s.pending.length) return Object.assign({ idx: 0 }, s.pending[0]);   // nothing else left: a bit early is fine
    return null;
  }

  function shuffle(a, rng) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // How many words fall due on each of the next days (for the "coming up" line).
  function dueCounts(states, today, days) {
    const out = [];
    for (let i = 1; i <= days; i++) {
      const d = addDays(today, i);
      out.push(Object.values(states).filter(s => s.box >= 0 && s.due === d).length);
    }
    return out;
  }

  const api = { LADDER, dayOf, addDays, newState, grade, plan, pickNext, shuffle, dueCounts };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SRS = api;
})(typeof window !== 'undefined' ? window : globalThis);
