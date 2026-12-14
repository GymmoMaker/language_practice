// Kanji module (v0.19): learn kanji through Vocab words you already know.
//
// - A kanji unlocks once you've learned (in Vocab) a word that uses it: 山 after やま.
// - New kanji: an intro card (keyword, parts, story, the words you know it from).
// - Test: a known word written WITH the kanji (山, 食べる, 先生); you type its reading.
//   Objective, so no self-grading: right → next, wrong → study the kanji story, back in 2-4 cards.
// - The kanji is the unit (its own spacing over days, js/srs.js), the word is just the vehicle:
//   the same idea as kana inside words in the kana quiz.
(function () {
  let C;
  let KANJI = [];
  let BY_K = {};
  let ks = null;   // running session

  const NEW_CHOICES = [3, 5, 10];
  const RIGHT_PAUSE = 1500;
  const STUDY_LOCK = 1200;
  const IS_KANJI = /[一-鿿]/;
  const today = () => SRS.dayOf(new Date());

  function init(ctx) {
    C = ctx;
    C.store.kanji = C.store.kanji || {};
    const vocabByText = Object.fromEntries(C.vocabWords().map(w => [w.text, w]));
    // Every Vocab word that has a kanji spelling, with the kanji in it.
    const spelled = Object.entries(window.KANJI_SPELLINGS).map(([text, [spelling, note]]) =>
      Object.assign({}, vocabByText[text], { spelling, spellNote: note || '', kanji: [...spelling].filter(c => IS_KANJI.test(c)) }));
    KANJI = window.KANJI.map(([k, nl, parts, story]) => ({ k, nl, parts, story, words: spelled.filter(w => w.kanji.includes(k)) }));
    BY_K = Object.fromEntries(KANJI.map(x => [x.k, x]));
  }

  const vocabKnown = w => { const s = C.store.vocab[w.text]; return !!(s && s.box >= 0); };
  const learned = x => { const s = C.store.kanji[x.k]; return !!(s && s.box >= 0); };
  const unlocked = x => x.words.some(vocabKnown);

  function statusOf(x) {
    if (!unlocked(x)) return { cls: 'locked', text: 'locked' };
    const s = C.store.kanji[x.k];
    if (!s || s.box < 0) return { cls: 'new', text: 'new' };
    if (s.due <= today()) return { cls: 'due', text: 'due today' };
    const days = Math.round((new Date(s.due) - new Date(today())) / 864e5);
    return { cls: 'ok', text: days === 1 ? 'tomorrow' : `in ${days} days` };
  }

  // ---------- pieces ----------
  const partsHtml = x => x.parts.length
    ? `<div class="k-parts">${x.parts.map(p => { const [c, ...name] = p.split(' '); return `<span class="k-part"><span class="kc">${c}</span>${C.esc(name.join(' '))}</span>`; }).join('<span class="op">+</span>')}</div>`
    : '';
  const wordLine = (w, known) => `<div class="k-wordline ${known ? '' : 'unknown'}">
      <span class="kw-sp">${w.spelling}</span><span class="kw-kana">${w.text}</span><b>${w.romaji}</b><span class="muted">${C.esc(w.nl)}</span>
      ${known ? '' : '<span class="badge new">learn in Vocab</span>'}</div>`;

  function kanjiBlock(x, opts = {}) {
    return `<div class="k-head">
        <div class="k-big">${x.k}</div>
        <div><div class="k-keyword">${C.esc(x.nl)}</div>${partsHtml(x)}</div>
      </div>
      <div class="study-mn"><span>${C.esc(x.story)}</span></div>
      ${opts.words === false ? '' : `<div class="field-label">${opts.intro ? 'You know it from' : 'In words'}</div>
        ${x.words.map(w => wordLine(w, vocabKnown(w))).join('')}
        ${x.words.filter(w => w.spellNote).map(w => `<p class="mark-note">${C.esc(w.spellNote)}</p>`).join('')}`}`;
  }

  // ---------- overview ----------
  const newPerSession = () => C.store.settings.kanjiNew || 5;
  const unlockedList = () => KANJI.filter(unlocked).map(x => x.k);

  function renderHome() {
    const t = today();
    const p = SRS.plan(unlockedList(), C.store.kanji, t, newPerSession());
    const nLearned = KANJI.filter(learned).length;
    const nLocked = KANJI.filter(x => !unlocked(x)).length;
    const start = p.reviews.length || p.news.length
      ? `Start: ${p.reviews.length ? `${p.reviews.length} to review` : ''}${p.reviews.length && p.news.length ? ' + ' : ''}${p.news.length ? `${p.news.length} new` : ''}` : '';
    const coming = SRS.dueCounts(C.store.kanji, t, 7).map((n, i) => n ? `${i === 0 ? 'tomorrow' : `in ${i + 1} days`}: ${n}` : '').filter(Boolean).join(' · ');
    C.$('#screen-kanji').innerHTML = `
      <div class="panel vocab-top">
        <h2>Kanji</h2>
        <p class="muted">Kanji leer je hier via woorden die je al kent. Elk kanji heeft een <b>keyword</b> (de kernbetekenis), <b>bouwstenen</b> en een <b>verhaaltje</b> dat ze aan elkaar knoopt. Een kanji komt vrij zodra je in Vocab een woord ermee hebt geleerd: 山 na やま. Oefenen = het woord lezen zoals het echt geschreven wordt (山, 食べる) en de uitspraak typen. Een kanji heeft vaak meerdere uitspraken; die leer je per woord.</p>
        <div class="vocab-stats">
          <div><b>${nLearned}</b><span>learned</span></div>
          <div><b>${p.reviews.length}</b><span>due today</span></div>
          <div><b>${p.newLeft}</b><span>ready to learn</span></div>
          <div><b>${nLocked}</b><span>still locked</span></div>
        </div>
        <div class="field-label">New kanji per session</div>
        <div class="chips" id="k-new">${NEW_CHOICES.map(n => `<button class="chip ${newPerSession() === n ? 'on' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
        ${start ? `<a class="btn btn-primary big" href="#kanji/session" id="k-start">${start} →</a>`
          : `<p class="done-msg">${nLearned || p.newLeft ? `All done for today! 🎉 ${coming ? `Coming up: ${coming}.` : ''}`
            : 'No kanji unlocked yet. Learn a few words in <a href="#vocab">Vocab</a> first: the first kanji open with words like ひと, なに and the numbers.'}</p>`}
        ${start && coming ? `<p class="muted small">Coming up: ${coming}</p>` : ''}
      </div>
      <div class="k-grid">${KANJI.map(x => {
        const s = statusOf(x);
        return `<a class="k-cell ${s.cls}" href="#kanji/k/${encodeURIComponent(x.k)}" title="${C.esc(x.nl)} · ${s.text}">
          <span class="kc">${x.k}</span><span class="kn">${C.esc(x.nl.split(';')[0])}</span></a>`;
      }).join('')}</div>
      <p class="muted center small">Grey = locked (learn one of its words in Vocab first) · blue = ready to learn · green = learned.</p>`;
    C.$('#k-new').onclick = e => {
      const b = e.target.closest('[data-n]'); if (!b) return;
      C.store.settings.kanjiNew = Number(b.dataset.n);
      C.save(); renderHome();
    };
  }

  function renderCard(k) {
    const x = BY_K[k];
    if (!x) { location.hash = '#kanji'; return; }
    const s = statusOf(x);
    const i = KANJI.indexOf(x);
    const prev = KANJI[(i - 1 + KANJI.length) % KANJI.length], next = KANJI[(i + 1) % KANJI.length];
    C.$('#screen-kanji').innerHTML = `
      <div class="card-top"><a href="#kanji">← All kanji</a><span class="badge ${s.cls}">${s.text}</span></div>
      <div class="k-nav"><a class="arrow" href="#kanji/k/${encodeURIComponent(prev.k)}" aria-label="Previous">‹</a>
        <div class="v-card k-card">${kanjiBlock(x)}</div>
        <a class="arrow" href="#kanji/k/${encodeURIComponent(next.k)}" aria-label="Next">›</a></div>
      ${s.cls === 'locked' ? `<p class="muted center">Locked: learn ${x.words.map(w => w.text).join(' or ')} in <a href="#vocab">Vocab</a> first.</p>` : ''}`;
  }

  // ---------- session ----------
  function startSession() {
    const t = today();
    const p = SRS.plan(unlockedList(), C.store.kanji, t, newPerSession());
    ks = {
      day: t, pending: SRS.shuffle(p.reviews.map(k => ({ w: k, kind: 'test', notBefore: 0 })), Math.random), news: p.news.slice(),
      shown: 0, sinceIntro: 99, current: null, introduced: new Set(), missed: new Set(), graded: new Set(),
      counts: { right: 0, wrong: 0, newK: p.news.length }, phase: null, timer: null,
    };
    C.$('#screen-kanji-session').innerHTML = `
      <div class="quiz-top">
        <button class="btn btn-ghost" id="k-stop">■ Stop</button>
        <div class="score"><span id="k-left"></span></div>
      </div>
      <div id="k-stage"></div>`;
    C.$('#k-stop').onclick = endSession;
    next();
  }

  function next() {
    clearTimeout(ks.timer);
    const card = SRS.pickNext(ks);   // same spreading as Vocab: tests wait 2-4 cards after an intro or miss
    if (!card) { endSession(); return; }
    if (card.kind === 'intro') { ks.news.shift(); ks.sinceIntro = 0; ks.introduced.add(card.w); }
    else { ks.pending.splice(card.idx, 1); ks.sinceIntro += 1; }
    ks.current = card;
    ks.shown += 1;
    C.$('#k-left').textContent = `${ks.pending.length + ks.news.length + 1} left`;
    if (card.kind === 'intro') showIntro(BY_K[card.w]);
    else showTest(BY_K[card.w]);
  }
  const again = k => ks.pending.push({ w: k, kind: 'test', notBefore: ks.shown + 2 + Math.floor(Math.random() * 3) });

  function showIntro(x) {
    ks.phase = 'intro';
    C.$('#k-stage').innerHTML = `
      <div class="v-card intro k-card"><div class="v-label">New kanji</div>${kanjiBlock(x, { intro: true })}</div>
      <div class="v-actions"><button class="btn btn-primary" id="k-ok">Got it →</button></div>`;
    C.$('#k-ok').onclick = () => { again(x.k); next(); };
    C.$('#k-ok').focus();
  }

  // Which known word carries this kanji in the test? Prefer words whose other kanji you also know
  // (or met this session), so the test is about this kanji and not a stranger next to it.
  function vehicle(x) {
    const known = x.words.filter(vocabKnown);
    const pool = known.length ? known : x.words;
    const fine = pool.filter(w => w.kanji.every(c => c === x.k || learned(BY_K[c]) || ks.introduced.has(c)));
    const list = fine.length ? fine : pool;
    return list[Math.floor(Math.random() * list.length)];
  }

  function showTest(x) {
    const w = vehicle(x);
    ks.phase = 'read';
    ks.x = x; ks.w = w;
    C.$('#k-stage').innerHTML = `
      <div class="quiz-card k-test" id="k-card">
        <div class="q-kana word k-word" style="--n:${[...w.spelling].length}">${w.spelling}</div>
        <div class="q-reveal" id="k-reveal"></div>
      </div>
      <form id="k-form" class="q-form" autocomplete="off">
        <input id="k-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type the reading…" aria-label="Reading in romaji">
        <button class="btn btn-secondary" type="button" id="k-skip">Don't know</button>
      </form>
      <div id="k-after"></div>`;
    const input = C.$('#k-input');
    input.oninput = () => { if (C.S.judgeWord(w.items, input.value, C.ALL_READINGS).state === 'done') answer(input.value); };
    C.$('#k-form').onsubmit = e => { e.preventDefault(); answer(input.value); };
    C.$('#k-skip').onclick = () => answer(input.value);
    input.focus();
  }

  function answer(typed) {
    if (ks.phase !== 'read') return;
    const { x, w } = ks;
    const r = C.S.finishWord(w.items, typed, C.ALL_READINGS);
    const ok = r.results.every(v => v === 'right');
    C.$('#k-input').readOnly = true;
    C.$('#k-form').hidden = true;
    // The reading in kana, each kana green/red, then romaji and meaning.
    C.$('#k-reveal').innerHTML = `<span class="k-kana">${w.items.map((it, i) => `<span class="${r.results[i] === 'right' ? 'good' : 'bad'}">${it.kana}</span>`).join('')}</span>
      <span class="${ok ? 'good' : 'bad'}">${w.romaji}</span> <span class="q-nl">${C.esc(w.nl)}</span>`;
    C.speak(w.text);
    const missedBefore = ks.missed.has(x.k);
    if (!ok || !ks.graded.has(x.k) || missedBefore) {
      C.store.kanji[x.k] = SRS.grade(C.store.kanji[x.k], ok, ks.day, missedBefore);
      C.save();
    }
    ks.graded.add(x.k);
    ks.counts[ok ? 'right' : 'wrong'] += 1;
    if (ok) {
      ks.phase = 'right';
      C.$('#k-card').classList.add('right');
      ks.timer = setTimeout(next, RIGHT_PAUSE);
      return;
    }
    ks.phase = 'study';
    ks.missed.add(x.k);
    again(x.k);
    C.$('#k-card').classList.add('wrong');
    // Study: this kanji's story first, then any other kanji in the word.
    const others = w.kanji.filter(c => c !== x.k && BY_K[c]);
    C.$('#k-after').innerHTML = `
      ${typed.trim() ? `<p class="center muted small">You typed “${C.esc(typed.trim())}”.</p>` : ''}
      ${w.spellNote ? `<p class="mark-note">${C.esc(w.spellNote)}</p>` : ''}
      <div class="v-card k-card">${kanjiBlock(x, { words: false })}</div>
      ${others.map(c => `<div class="v-card k-card small-card">${kanjiBlock(BY_K[c], { words: false })}</div>`).join('')}
      <div class="v-actions"><button class="btn btn-primary" id="k-ok" disabled>Got it →</button></div>`;
    const okBtn = C.$('#k-ok');
    okBtn.onclick = next;
    ks.timer = setTimeout(() => { okBtn.disabled = false; okBtn.focus(); }, STUDY_LOCK);
  }

  function endSession() {
    if (!ks) { location.hash = '#kanji'; return; }
    clearTimeout(ks.timer);
    ks.phase = 'done';
    const c = ks.counts;
    const p = SRS.plan(unlockedList(), C.store.kanji, today(), newPerSession());
    const tomorrow = SRS.dueCounts(C.store.kanji, today(), 1)[0];
    C.$('#screen-kanji-session').innerHTML = `
      <div class="panel center">
        <h2>Session done</h2>
        <p>Read right <b>${c.right}</b>× · missed <b>${c.wrong}</b>×${c.newK ? ` · <b>${c.newK}</b> new kanji` : ''}</p>
        <p class="muted">${tomorrow ? `Tomorrow: ${tomorrow} kanji to review.` : ''}</p>
        <div class="v-actions">
          ${p.newLeft ? `<button class="btn btn-secondary" id="k-more">Learn ${Math.min(newPerSession(), p.newLeft)} more</button>` : ''}
          <a class="btn btn-primary" href="#kanji">Back to overview</a>
        </div>
      </div>`;
    if (C.$('#k-more')) C.$('#k-more').onclick = startSession;
  }

  function route(h) {
    if (h === '#kanji/session') { startSession(); return 'screen-kanji-session'; }
    if (ks && ks.phase !== 'done') { clearTimeout(ks.timer); ks = null; }
    if (h.startsWith('#kanji/k/')) { renderCard(decodeURIComponent(h.slice(9))); return 'screen-kanji'; }
    renderHome();
    return 'screen-kanji';
  }

  window.Kanji = { init, route, get list() { return KANJI; }, get session() { return ks; } };
})();
