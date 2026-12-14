// Vocabulary module (v0.18): learn words with keyword mnemonics, spaced over days (js/srs.js).
//
// A practice session, per word:
//   new word  → an intro card first (word, sound, meaning, mnemonic); tested a few cards later
//   test card → 1. type the reading (reading practice, judged like the kana quiz)
//               2. think of the meaning, then reveal it
//               3. be honest: "Knew it" / "Didn't know". Didn't know → study the mnemonic, the word
//                  comes back in a few cards and tomorrow. Knew it → it moves up the ladder.
// Self-grading for the meaning, because typed Dutch meanings would need endless synonym lists
// ("leuk", "gezellig", "fijn"…); the honest flip-and-grade of flashcards works well for recognition.
// The reading IS checked: a slip there brings the word back once more this session (to read it
// again), but doesn't change its spacing.
(function () {
  let C;          // context from app.js: store, save, $, esc, S, BY_ID, ALL_READINGS, speak, soundOn
  let WORDS = [];
  let BY_TEXT = {};
  let vs = null;  // the running session

  const NEW_CHOICES = [5, 10, 20];
  const STUDY_LOCK = 1200;
  const today = () => SRS.dayOf(new Date());

  function init(ctx) {
    C = ctx;
    C.store.vocab = C.store.vocab || {};
    C.store.vocabOwn = C.store.vocabOwn || {};
    WORDS = [];
    for (const [topic, list] of window.VOCAB) {
      for (const [text, nl, mn, opts = {}] of list) {
        const ids = window.splitWord(text);
        let items = window.resolveWord(ids, C.BY_ID);
        // こんにちは: the last は is read "wa" (old particle). Accept "ha" too.
        if (opts.wa) items = items.map((it, i) => i === items.length - 1 ? Object.assign({}, it, { romaji: 'wa', alts: ['ha'] }) : it);
        WORDS.push({ text, nl, mn, opts, topic, ids, items, romaji: items.map(i => i.romaji).join('') });
      }
    }
    BY_TEXT = Object.fromEntries(WORDS.map(w => [w.text, w]));
  }

  const st = w => C.store.vocab[w.text];
  const mnemonicOf = w => (C.store.vocabOwn[w.text] || '').trim() || w.mn;
  // Keywords are written in CAPITALS: show them bold.
  const fmt = text => C.esc(text).replace(/([A-ZÀ-ÖØ-Þ][A-ZÀ-ÖØ-Þ'’-]+)/g, '<b class="kw">$1</b>');

  function statusOf(w) {
    const s = st(w);
    if (!s || s.box < 0) return { cls: 'new', text: 'new' };
    if (s.due <= today()) return { cls: 'due', text: 'due today' };
    const days = Math.round((new Date(s.due) - new Date(today())) / 864e5);
    return { cls: 'ok', text: days === 1 ? 'tomorrow' : `in ${days} days` };
  }

  // ---------- overview ----------
  function renderHome() {
    const t = today();
    const states = C.store.vocab;
    const p = SRS.plan(WORDS.map(w => w.text), states, t, newPerSession());
    const learned = WORDS.filter(w => st(w) && st(w).box >= 0).length;
    const coming = SRS.dueCounts(states, t, 7);
    const comingText = coming.map((n, i) => n ? `${i === 0 ? 'tomorrow' : `in ${i + 1} days`}: ${n}` : '').filter(Boolean).join(' · ');
    const startLabel = p.reviews.length || p.news.length
      ? `Start: ${p.reviews.length ? `${p.reviews.length} to review` : ''}${p.reviews.length && p.news.length ? ' + ' : ''}${p.news.length ? `${p.news.length} new` : ''}`
      : '';

    C.$('#screen-vocab').innerHTML = `
      <div class="panel vocab-top">
        <h2>Vocabulary</h2>
        <p class="muted">Elk woord heeft een <b>keyword</b>: een Nederlands woord dat erop lijkt (in HOOFDLETTERS), gekoppeld aan de betekenis in een plaatje. <i>neko</i> → <b>NEK</b> → een kat in je nek → <b>kat</b>. Je typt eerst de uitspraak (leesoefening), bedenkt dan de betekenis en geeft eerlijk aan of je hem wist. Woorden die je kent, zie je steeds later terug: morgen, over 3 dagen, een week…</p>
        <div class="vocab-stats">
          <div><b>${learned}</b><span>learned</span></div>
          <div><b>${p.reviews.length}</b><span>due today</span></div>
          <div><b>${p.newLeft}</b><span>new left</span></div>
        </div>
        <div class="field-label">New words per session</div>
        <div class="chips" id="v-new">${NEW_CHOICES.map(n => `<button class="chip ${newPerSession() === n ? 'on' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
        ${startLabel ? `<a class="btn btn-primary big" href="#vocab/session" id="v-start">${startLabel} →</a>`
          : `<p class="done-msg">All done for today! 🎉 ${comingText ? `Coming up: ${comingText}.` : ''}</p>`}
        ${startLabel && comingText ? `<p class="muted small">Coming up: ${comingText}</p>` : ''}
      </div>
      ${window.VOCAB.map(([topic]) => `
        <h3>${C.esc(topic)}</h3>
        <div class="vocab-list">${WORDS.filter(w => w.topic === topic).map(w => {
          const s = statusOf(w);
          return `<a class="vocab-row" href="#vocab/w/${encodeURIComponent(w.text)}">
            <span class="k">${w.text}</span><span class="r">${w.romaji}</span><span class="nl">${C.esc(w.nl)}</span>
            <span class="badge ${s.cls}">${s.text}</span></a>`;
        }).join('')}</div>`).join('')}
    `;
    C.$('#v-new').onclick = e => {
      const b = e.target.closest('[data-n]'); if (!b) return;
      C.store.settings.vocabNew = Number(b.dataset.n);
      C.save(); renderHome();
    };
  }
  const newPerSession = () => C.store.settings.vocabNew || 10;

  // ---------- one word ----------
  function wordBlock(w, withOwn) {
    const own = (C.store.vocabOwn[w.text] || '').trim();
    return `
      <div class="v-word"><span class="k">${w.text}</span></div>
      <div class="v-romaji">${w.romaji} <button class="btn btn-ghost say" data-say="${C.esc(w.text)}" ${C.voiceOK() ? '' : 'hidden'}>🔊</button></div>
      <div class="v-meaning">${C.esc(w.nl)}</div>
      <div class="study-mn v-mn">${own ? '<span class="pill pill-me">Mine</span>' : ''}<span>${fmt(mnemonicOf(w))}</span></div>
      ${own ? `<p class="muted small">Original: ${fmt(w.mn)}</p>` : ''}
      ${w.opts.note ? `<p class="mark-note">${C.esc(w.opts.note)}</p>` : ''}
      ${w.opts.loan ? '<p class="muted small">Leenwoord: geen ezelsbruggetje nodig, het lijkt al op een woord dat je kent.</p>' : ''}
      ${withOwn ? `<div class="field-label">Your own mnemonic</div>
        <textarea id="v-own" rows="2" placeholder="Een eigen keyword + plaatje werkt vaak het best. Leeg = de bovenstaande.">${C.esc(own)}</textarea>` : ''}`;
  }

  function bindSay(root) {
    root.querySelectorAll('[data-say]').forEach(b => { b.onclick = () => C.speak(b.dataset.say, null, true); });
  }

  function renderWord(text) {
    const w = BY_TEXT[text];
    if (!w) { location.hash = '#vocab'; return; }
    const s = statusOf(w);
    const stt = st(w);
    C.$('#screen-vocab').innerHTML = `
      <div class="card-top"><a href="#vocab">← All words</a><span class="badge ${s.cls}">${s.text}</span></div>
      <div class="v-card">${wordBlock(w, true)}
        ${stt && stt.box >= 0 ? `<p class="muted small center">Known ${stt.right}× · missed ${stt.wrong}×</p>` : ''}
      </div>`;
    bindSay(C.$('#screen-vocab'));
    C.$('#v-own').oninput = e => {
      const t = e.target.value;
      if (t.trim()) C.store.vocabOwn[w.text] = t; else delete C.store.vocabOwn[w.text];
      C.save();
    };
  }

  // ---------- session ----------
  function startSession() {
    const t = today();
    const p = SRS.plan(WORDS.map(w => w.text), C.store.vocab, t, newPerSession());
    vs = {
      day: t, pending: SRS.shuffle(p.reviews.map(w => ({ w, kind: 'test', notBefore: 0 })), Math.random), news: p.news.slice(),
      shown: 0, sinceIntro: 99, current: null,
      missed: new Set(), graded: new Set(), readAgain: new Set(),
      counts: { reviewed: 0, newWords: p.news.length, knew: 0, didnt: 0 }, phase: null, timer: null,
    };
    C.$('#screen-vocab-session').innerHTML = `
      <div class="quiz-top">
        <button class="btn btn-ghost" id="v-stop">■ Stop</button>
        <div class="score"><span id="v-left"></span></div>
      </div>
      <div id="v-stage"></div>`;
    C.$('#v-stop').onclick = endSession;
    next();
  }

  function next() {
    clearTimeout(vs.timer);
    const card = SRS.pickNext(vs);
    if (!card) { endSession(); return; }
    if (card.kind === 'intro') { vs.news.shift(); vs.sinceIntro = 0; }
    else { vs.pending.splice(card.idx, 1); vs.sinceIntro += 1; }
    vs.current = card;
    vs.shown += 1;
    C.$('#v-left').textContent = `${vs.pending.length + vs.news.length + 1} left`;
    if (card.kind === 'intro') showIntro(BY_TEXT[card.w]);
    else showTest(BY_TEXT[card.w]);
  }
  // Test this word again a few cards from now (after an intro, a miss, or a reading slip).
  const again = w => vs.pending.push({ w: w.text, kind: 'test', notBefore: vs.shown + 2 + Math.floor(Math.random() * 3) });

  function showIntro(w) {
    vs.phase = 'intro';
    C.$('#v-stage').innerHTML = `
      <div class="v-card intro"><div class="v-label">New word</div>${wordBlock(w, false)}</div>
      <div class="v-actions"><button class="btn btn-primary" id="v-ok">Got it →</button></div>`;
    bindSay(C.$('#v-stage'));
    C.speak(w.text);
    C.$('#v-ok').onclick = () => { again(w); next(); };
    C.$('#v-ok').focus();
  }

  function showTest(w) {
    vs.phase = 'read';
    vs.word = w;
    C.$('#v-stage').innerHTML = `
      <div class="quiz-card v-test" id="v-card">
        <div class="q-kana word" id="v-box" style="--n:${w.items.length}"><span class="q-glyph">${w.items.map(i => `<span class="q-ch">${i.kana}</span>`).join('')}</span></div>
        <div class="q-reveal" id="v-reveal"></div>
      </div>
      <form id="v-form" class="q-form" autocomplete="off">
        <input id="v-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type the reading…" aria-label="Reading in romaji">
        <button class="btn btn-secondary" type="button" id="v-skip">Don't know</button>
      </form>
      <div id="v-after"></div>`;
    const input = C.$('#v-input');
    input.oninput = () => {
      const r = C.S.judgeWord(w.items, input.value, C.ALL_READINGS);
      mark(r);
      if (r.state === 'done') afterRead(input.value);
    };
    C.$('#v-form').onsubmit = e => { e.preventDefault(); afterRead(input.value); };
    C.$('#v-skip').onclick = () => afterRead(input.value);
    input.focus();
  }

  function mark(r) {
    C.$('#v-box').querySelectorAll('.q-ch').forEach((el, i) => {
      const res = r && r.results[i];
      el.className = 'q-ch' + (res === 'right' ? ' ok' : res === 'wrong' ? ' bad' : '');
    });
  }

  function afterRead(typed) {
    if (vs.phase !== 'read') return;
    const w = vs.word;
    const r = C.S.finishWord(w.items, typed, C.ALL_READINGS);
    mark(r);
    const readOK = r.results.every(x => x === 'right');
    if (!readOK) vs.readAgain.add(w.text);
    C.$('#v-input').readOnly = true;
    C.$('#v-form').hidden = true;
    C.$('#v-reveal').innerHTML = `<span class="${readOK ? 'good' : 'bad'}">${w.romaji}</span>`;
    C.speak(w.text);
    vs.phase = 'meaning';
    C.$('#v-after').innerHTML = `
      ${readOK ? '' : `<p class="muted small center">Reading: <b>${w.romaji}</b> (you typed “${C.esc(typed.trim()) || '…'}”). It'll come back once more to read again.</p>`}
      <p class="center v-ask">What does it mean? Think of it first…</p>
      <div class="v-actions"><button class="btn btn-primary" id="v-show">Show meaning <span class="kbd">space</span></button></div>`;
    C.$('#v-show').onclick = showMeaning;
    C.$('#v-show').focus();
  }

  function showMeaning() {
    if (vs.phase !== 'meaning') return;
    const w = vs.word;
    vs.phase = 'grade';
    C.$('#v-after').innerHTML = `
      <div class="v-card answer">
        <div class="v-meaning">${C.esc(w.nl)}</div>
        <div class="study-mn v-mn"><span>${fmt(mnemonicOf(w))}</span></div>
        ${w.opts.note ? `<p class="mark-note">${C.esc(w.opts.note)}</p>` : ''}
      </div>
      <div class="v-actions">
        <button class="btn btn-secondary" id="v-no">✗ Didn't know <span class="kbd">1</span></button>
        <button class="btn btn-primary" id="v-yes">✓ Knew it <span class="kbd">2</span></button>
      </div>`;
    C.$('#v-no').onclick = () => grade(false);
    C.$('#v-yes').onclick = () => grade(true);
  }

  function grade(knew) {
    if (vs.phase !== 'grade') return;
    const w = vs.word;
    const missedBefore = vs.missed.has(w.text);
    // Only the first answer of the day moves a word up; a later "knew it" after a miss = tomorrow again.
    if (!knew || !vs.graded.has(w.text) || missedBefore) {
      C.store.vocab[w.text] = SRS.grade(C.store.vocab[w.text], knew, vs.day, missedBefore);
      C.save();
    }
    if (!vs.graded.has(w.text)) vs.counts.reviewed += 1;
    vs.graded.add(w.text);
    vs.counts[knew ? 'knew' : 'didnt'] += 1;
    if (!knew) {
      vs.missed.add(w.text);
      again(w);
      vs.phase = 'study';
      C.$('#v-after').querySelector('.v-actions').innerHTML = `<button class="btn btn-primary" id="v-ok" disabled>Got it →</button>`;
      C.$('#v-card').classList.add('wrong');
      const ok = C.$('#v-ok');
      ok.onclick = next;
      vs.timer = setTimeout(() => { ok.disabled = false; ok.focus(); }, STUDY_LOCK);
      return;
    }
    if (vs.readAgain.has(w.text)) {   // meaning known, reading slipped: read it once more today
      vs.readAgain.delete(w.text);
      again(w);
    }
    C.$('#v-card').classList.add('right');
    next();
  }

  function endSession() {
    if (!vs) { location.hash = '#vocab'; return; }
    clearTimeout(vs.timer);
    const c = vs.counts;
    const p = SRS.plan(WORDS.map(w => w.text), C.store.vocab, today(), newPerSession());
    const coming = SRS.dueCounts(C.store.vocab, today(), 1)[0];
    vs.phase = 'done';
    C.$('#screen-vocab-session').innerHTML = `
      <div class="panel center">
        <h2>Session done</h2>
        <p><b>${c.reviewed}</b> word${c.reviewed === 1 ? '' : 's'} practised · knew it <b>${c.knew}</b>× · didn't know <b>${c.didnt}</b>×</p>
        <p class="muted">${coming ? `Tomorrow: ${coming} word${coming === 1 ? '' : 's'} to review.` : ''} Words you knew come back later and later; missed ones tomorrow.</p>
        <div class="v-actions">
          ${p.newLeft ? `<button class="btn btn-secondary" id="v-more">Learn ${Math.min(newPerSession(), p.newLeft)} more new words</button>` : ''}
          <a class="btn btn-primary" href="#vocab">Back to overview</a>
        </div>
      </div>`;
    if (C.$('#v-more')) C.$('#v-more').onclick = () => { startSession(); };
  }

  // Keyboard: space/enter to reveal, 1/2 to grade, enter for "Got it".
  document.addEventListener('keydown', e => {
    if (!vs || C.$('#screen-vocab-session').hidden || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (vs.phase === 'meaning' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); showMeaning(); }
    // preventDefault: otherwise the "2" also lands in the next card's input box once it gets focus
    else if (vs.phase === 'grade' && e.key === '1') { e.preventDefault(); grade(false); }
    else if (vs.phase === 'grade' && e.key === '2') { e.preventDefault(); grade(true); }
  });

  // Returns the screen to show for a #vocab… address.
  function route(h) {
    if (h === '#vocab/session') { startSession(); return 'screen-vocab-session'; }
    if (vs && vs.phase !== 'done') vs = null;
    if (h.startsWith('#vocab/w/')) { renderWord(decodeURIComponent(h.slice(9))); return 'screen-vocab'; }
    renderHome();
    return 'screen-vocab';
  }

  window.Vocab = { init, route, get words() { return WORDS; }, get session() { return vs; } };
})();
