// The page: home (quiz setup), learn section (pick mnemonics), quiz and summary.
// Everything is stored in this browser's localStorage (no account, no server).
(function () {
  const VERSION = 'v0.19';
  const D = window.KANA_DATA;
  const ROWS = window.KANA_ROWS;
  const S = window.Scheduler;
  const SCRIPTS = ['hiragana', 'katakana'];
  const SCRIPT_NAME = { hiragana: 'Hiragana', katakana: 'Katakana' };
  const LANG_NAME = { en: 'EN', nl: 'NL', me: 'Mine' };

  // ---------- data ----------
  const ITEMS = [];
  const BY_ID = {};
  for (const script of SCRIPTS) {
    for (const [rowId] of ROWS) {
      for (const [kana, romaji, alts, mns] of D[script][rowId]) {
        const item = {
          id: kana, kana, romaji, alts, script, row: rowId,
          mnemonics: mns.map(m => ({ lang: m.slice(0, 2), text: m.slice(3) })),
        };
        ITEMS.push(item);
        BY_ID[kana] = item;
      }
    }
  }
  // Kana with ゛ or ゜ (v0.15): built from the base kana + a rule, no mnemonics of their own.
  const MARKS = window.KANA_MARKS;
  const MARK_ROWS = window.KANA_MARK_ROWS;
  for (const m of window.buildMarkedKana(D)) {
    const item = Object.assign({ id: m.kana, mnemonics: [] }, m);
    ITEMS.push(item);
    BY_ID[m.kana] = item;
  }
  // Combos (きゃ), small っ and long ー (v0.17): also rules on top of the kana you know.
  const EXTRAS = window.KANA_EXTRAS;
  for (const m of window.buildExtraKana(BY_ID)) {
    const item = Object.assign({ id: m.kana, mnemonics: [] }, m);
    ITEMS.push(item);
    BY_ID[m.kana] = item;
  }
  const EXTRA_ROWS = [['yoon', 'きゃ combos', EXTRAS.combo.change], ['sokuon', 'っ pause', EXTRAS.sokuon.change], ['long', 'ー long', EXTRAS.long.change + ' (katakana)']];
  const ROW_IDS = ROWS.map(r => r[0]);
  const ALL_ROW_IDS = [...ROW_IDS, ...MARK_ROWS.map(r => r[0]), ...EXTRA_ROWS.map(r => r[0])];
  // The kana whose mnemonic counts for this one: itself, or the base kana for が, ぱ, きゃ (ぎゃ → ぎ → き).
  const owner = item => item.base ? owner(BY_ID[item.base]) : item;
  const LOOKALIKE = {};
  for (const group of window.KANA_LOOKALIKES) {
    for (const k of group) {
      LOOKALIKE[k] = LOOKALIKE[k] || new Set();
      for (const other of group) if (other !== k) LOOKALIKE[k].add(other);
    }
  }
  const inScript = script => ITEMS.filter(i => i.script === script && !i.base && !i.rule);
  const marksIn = script => ITEMS.filter(i => i.script === script && i.mark);
  const combosIn = script => ITEMS.filter(i => i.script === script && i.kind === 'combo');
  const RULE_ITEMS = ITEMS.filter(i => i.rule);
  // Real words for the quiz (js/words.js). The romaji is built from the kana data.
  // ids: the word cut into units (きょう → きょ, う); items: with っ/ー given their reading in this word.
  const makeWord = (text, nl, script) => {
    const ids = window.splitWord(text);
    const items = window.resolveWord(ids, BY_ID);
    return { text, nl, script, ids, items, romaji: items.map(i => i.romaji).join('') };
  };
  const WORDS = SCRIPTS.flatMap(script => ((window.KANA_WORDS || {})[script] || []).map(([text, nl]) => makeWord(text, nl, script)));

  // ---------- storage ----------
  // The preview site gets its own storage, so testing a preview can never mess up main's progress.
  // (Browsers share storage per domain, and main and preview live on the same domain.)
  const IS_PREVIEW = /\/preview\//.test(location.pathname);
  const MAIN_KEY = 'kana-practice-v1';
  const KEY = IS_PREVIEW ? 'kana-practice-preview-v1' : MAIN_KEY;
  const defaults = () => ({
    v: 1, picks: {}, pickText: {}, custom: {}, stats: {}, turn: 0, vocab: {}, vocabOwn: {}, kanji: {},
    settings: { scripts: ['hiragana'], rows: ['a'], sound: true, fonts: 'some', cards: 'words', vocabNew: 10, kanjiNew: 5 },
  });
  function load() {
    try {
      let raw = localStorage.getItem(KEY);
      // First visit to preview: start from a copy of main's progress.
      if (raw === null && IS_PREVIEW) raw = localStorage.getItem(MAIN_KEY);
      const d = JSON.parse(raw);
      if (d && d.v === 1) {
        const base = defaults();
        return Object.assign(base, d, { settings: Object.assign(base.settings, d.settings) });
      }
    } catch (e) { /* storage unavailable or broken: start fresh */ }
    return defaults();
  }
  const store = load();
  // Picks are stored as "option 1/2/3" plus that option's text. If a new version rewrote or
  // reordered the mnemonics, find the pick again by its text, or keep the old text as your own.
  function reconcilePicks() {
    store.pickText = store.pickText || {};
    for (const item of ITEMS) {
      const p = store.picks[item.id];
      if (p === undefined || p === 3) continue;
      let text = store.pickText[item.id];
      if (text === undefined) {
        // Saved by v0.1, which stored only the option number: look up what that number meant then.
        const old = window.LEGACY_MNEMONICS_V1 && window.LEGACY_MNEMONICS_V1[item.id];
        if (old && old[p] !== undefined) text = old[p];
        else { if (item.mnemonics[p]) store.pickText[item.id] = item.mnemonics[p].text; continue; }
        store.pickText[item.id] = text;
      }
      if (item.mnemonics[p] && item.mnemonics[p].text === text) continue;
      let idx = item.mnemonics.findIndex(m => m.text === text);
      const renamed = (window.KANA_MNEMONIC_RENAMES || {})[text];   // a mnemonic that was rewritten
      if (idx < 0 && renamed) idx = item.mnemonics.findIndex(m => m.text === renamed);
      if (idx >= 0) { store.picks[item.id] = idx; store.pickText[item.id] = item.mnemonics[idx].text; }
      else if (!(store.custom[item.id] || '').trim()) { store.custom[item.id] = text; store.picks[item.id] = 3; }
      else { store.picks[item.id] = 3; }
    }
  }
  reconcilePicks();
  function setPickIndex(item, i) {
    store.picks[item.id] = i;
    if (i === 3) delete store.pickText[item.id];
    else store.pickText[item.id] = item.mnemonics[i].text;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* private mode etc. */ }
  }
  save(); // keep what reconcilePicks fixed

  // The mnemonic the player chose for an item, or null.
  function chosen(item) {
    const p = store.picks[item.id];
    if (p === 3) {
      const t = (store.custom[item.id] || '').trim();
      return t ? { lang: 'me', text: t } : null;
    }
    return p === undefined ? null : item.mnemonics[p];
  }

  // ---------- helpers ----------
  const $ = sel => document.querySelector(sel);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Language label: only shown for your own mnemonics and any non-Dutch ones (Dutch is the default).
  const langPill = lang => lang === 'nl' ? '' : `<span class="pill pill-${lang}">${LANG_NAME[lang]}</span>`;
  const pic = (item, i, cls = '') => {
    const svg = window.illustrationSVG ? window.illustrationSVG(item.id, i) : '';
    return svg ? `<span class="pic ${cls}">${svg}</span>` : '';
  };
  const hasPics = item => [0, 1, 2].some(i => window.KANA_ILLUSTRATIONS && window.KANA_ILLUSTRATIONS[item.id + i]);
  const kanaLink = item => `<a class="kana-chip" href="#kana/${encodeURIComponent(item.id)}"><span class="k">${item.kana}</span>${item.romaji}</a>`;

  function show(id) {
    document.querySelectorAll('.screen').forEach(s => { s.hidden = s.id !== id; });
    document.querySelectorAll('[data-nav]').forEach(a => {
      const nav = a.dataset.nav;
      const vocab = id.startsWith('screen-vocab'), kanji = id.startsWith('screen-kanji');
      a.classList.toggle('active', (nav === 'learn' && (id === 'screen-learn' || id === 'screen-card')) ||
        (nav === 'vocab' && vocab) || (nav === 'kanji' && kanji) ||
        (nav === 'home' && !vocab && !kanji && id !== 'screen-learn' && id !== 'screen-card'));
    });
    window.scrollTo(0, 0);
  }

  // ---------- fonts ----------
  // Real-life kana come in many fonts and handwritings; see js/fonts.js.
  const FONT_MODES = [
    ['textbook', 'Textbook only', 'Always the clean textbook shapes the mnemonics describe'],
    ['some', 'Some variety', 'About one card in three in another font or handwriting'],
    ['lots', 'Lots of variety', 'Every card in a random font: print, handwriting, brush, signs…'],
  ];
  const ALL_KANA = ITEMS.map(i => i.kana).join('');
  Fonts.load(ALL_KANA);
  Fonts.onready = () => {
    const wild = $('#wild');
    if (wild && wild.dataset.kana) fillWild(BY_ID[wild.dataset.kana]);
  };

  // The learn page shows the kana in every font, so the variety is never a surprise.
  const VARIANTS = window.KANA_VARIANTS || {};
  const PRINT_FONT = Fonts.FONTS.find(f => f.family === 'Noto Sans JP');

  // "Two forms" for kana that look clearly different in print (き, さ, り, そ, ふ).
  function variantBox(item, shownFont) {
    const note = VARIANTS[item.kana];
    if (!note) return '';
    const ready = Fonts.available();
    const hasPrint = ready.includes(PRINT_FONT);
    // In the quiz: also show the font this card was in, if it's neither of the two.
    const card = shownFont && shownFont !== Fonts.TEXTBOOK && shownFont !== PRINT_FONT && ready.includes(shownFont) ? shownFont : null;
    return `<div class="variants">
      <div class="variants-title">Twee vormen</div>
      <div class="variants-pair">
        <div><span class="k">${item.kana}</span><span class="muted small">met de hand</span></div>
        ${hasPrint ? `<div><span class="k" style='font-family:${Fonts.css(PRINT_FONT)}'>${item.kana}</span><span class="muted small">gedrukt</span></div>` : ''}
        ${card ? `<div class="this-card"><span class="k" style='font-family:${Fonts.css(card)}'>${item.kana}</span><span class="muted small">deze kaart</span></div>` : ''}
      </div>
      <p class="small">${esc(note)}</p>
    </div>`;
  }

  function fillWild(item) {
    const wild = $('#wild');
    if (!wild) return;
    const fonts = Fonts.available();
    wild.innerHTML = variantBox(item) + (fonts.length > 1
      ? `<div class="field-label">In the wild</div>
         <p class="muted small wild-note">The same character in other fonts and handwriting. Hover or tap for the font's name.</p>
         <div class="wild-row">${fonts.map(f => `<div class="wild" title="${esc(f.family)} · ${esc(f.kind)}">
           <span class="k" style='font-family:${Fonts.css(f)}'>${item.kana}</span><span class="wild-kind">${esc(f.kind.split(' · ')[0])}</span></div>`).join('')}</div>`
      : '');
  }

  // ---------- home: quiz setup ----------
  function poolFromSettings() {
    const { scripts, rows, cards } = store.settings;
    return ITEMS.filter(i => scripts.includes(i.script) && rows.includes(i.row) &&
      (i.kind !== 'combo' || rows.includes(i.baseRow)) &&        // きゃ only when the k-row is on too
      (!i.rule || (cards || 'words') === 'words'))               // っ and ー only exist inside words
      .map(i => i.id);
  }

  const CARD_MODES = [
    ['words', 'Words', 'Real words made from the kana in your rows, so you learn which kana go together. Falls back to single characters when no word fits.'],
    ['single', 'Single characters', 'One kana at a time'],
  ];

  function renderHome() {
    const st = store.settings;
    const pool = poolFromSettings();
    const nWords = S.wordsInPool(WORDS, pool).length;
    const unpicked = new Set(pool.map(id => owner(BY_ID[id])).filter(i => !i.rule && !chosen(i))).size;
    const progress = SCRIPTS.map(s => {
      const all = inScript(s);
      const n = all.filter(chosen).length;
      return `<a class="progress-row" href="#learn/${s}">
        <span class="progress-label">${SCRIPT_NAME[s]}</span>
        <span class="bar"><span style="width:${(100 * n / all.length).toFixed(1)}%"></span></span>
        <span class="progress-num">${n} / ${all.length}</span></a>`;
    }).join('');

    const tricky = ITEMS.filter(i => S.isTricky(store.stats[i.id]))
      .sort((a, b) => store.stats[b.id].w - store.stats[a.id].w).slice(0, 10);

    $('#screen-home').innerHTML = `
      <div class="hero">
        <h1>Learn kana the memorable way</h1>
        <p>Pick a mnemonic for each character, then quiz yourself. Miss one, and you study it right there.</p>
      </div>
      <div class="panels">
        <div class="panel">
          <h2><span class="step">1</span> Learn</h2>
          <p class="muted">Every character has three Dutch mnemonics. Choose the one that sticks, or write your own.</p>
          ${progress}
          <a class="btn btn-secondary" href="#learn/hiragana">Open the learn section</a>
        </div>
        <div class="panel">
          <h2><span class="step">2</span> Quiz</h2>
          <div class="field-label">Scripts</div>
          <div class="chips" id="script-chips">
            ${SCRIPTS.map(s => `<button class="chip ${st.scripts.includes(s) ? 'on' : ''}" data-script="${s}">${SCRIPT_NAME[s]}</button>`).join('')}
          </div>
          <div class="field-label">Rows <button class="link-btn" id="rows-all">${st.rows.length === ALL_ROW_IDS.length ? 'none' : 'all'}</button></div>
          <div class="chips" id="row-chips">
            ${ROWS.map(([id, label]) => `<button class="chip ${st.rows.includes(id) ? 'on' : ''}" data-row="${id}">${label}</button>`).join('')}
          </div>
          <div class="field-label">With marks (が, ぱ…) <a class="link-btn" href="#learn/marks">how they work</a></div>
          <div class="chips" id="mark-chips">
            ${MARK_ROWS.map(([id, label, , mark]) => `<button class="chip ${st.rows.includes(id) ? 'on' : ''}" data-row="${id}" title="${MARKS[mark].change}">${label}</button>`).join('')}
          </div>
          <div class="field-label">Combos and more <a class="link-btn" href="#learn/more">how they work</a></div>
          <div class="chips" id="extra-chips">
            ${EXTRA_ROWS.map(([id, label, tip]) => `<button class="chip ${st.rows.includes(id) ? 'on' : ''}" data-row="${id}" title="${tip}">${label}</button>`).join('')}
          </div>
          <div class="field-label">Font style</div>
          <div class="chips" id="font-chips">
            ${FONT_MODES.map(([id, label, tip]) => `<button class="chip ${(st.fonts || 'some') === id ? 'on' : ''}" data-fonts="${id}" title="${tip}">${label}</button>`).join('')}
          </div>
          <div class="field-label">Cards</div>
          <div class="chips" id="card-chips">
            ${CARD_MODES.map(([id, label, tip]) => `<button class="chip ${(st.cards || 'words') === id ? 'on' : ''}" data-cards="${id}" title="${tip}">${label}</button>`).join('')}
          </div>
          <p class="muted small" id="pool-note">${pool.length} characters${(st.cards || 'words') === 'words' ? ` · ${nWords} word${nWords === 1 ? '' : 's'} they can make` : ''} in the quiz${unpicked ? ` · ${unpicked} without a chosen mnemonic (you'll see all three when you miss them)` : ''}</p>
          <button class="btn btn-primary" id="start" ${pool.length ? '' : 'disabled'}>Start quiz</button>
        </div>
      </div>
      <div class="panel backup">
        <h2>Backup</h2>
        <p class="muted small">Your picks and stats live in this browser only. Download a backup file to keep them safe or move them to another device; it also works with future versions of the app.</p>
        <div class="row-btns left">
          <button class="btn btn-secondary" id="backup-download">⬇ Download backup</button>
          <button class="btn btn-ghost" id="backup-load">Load backup…</button>
          <input type="file" id="backup-file" accept=".json,application/json" hidden>
        </div>
        <p class="small" id="backup-msg" role="status"></p>
      </div>
      ${tricky.length ? `<div class="panel tricky"><h2>Tricky right now</h2>
        <p class="muted small">Missed recently, so they come up more often. A few right in a row (${S.BACK_TO_NORMAL} at most) and they're back to normal.</p><div class="chips">${tricky.map(i => {
        const s = store.stats[i.id];
        return `<a class="kana-chip" href="#kana/${encodeURIComponent(i.id)}" title="${s.right} right, ${s.wrong} wrong · ${s.streak || 0} right in a row now"><span class="k">${i.kana}</span>${i.romaji}<span class="miss">${s.wrong}×</span></a>`;
      }).join('')}</div>
        <button class="link-btn danger" id="reset-stats">Reset quiz stats</button></div>` : ''}
    `;

    $('#script-chips').onclick = e => {
      const s = e.target.closest('[data-script]'); if (!s) return;
      const list = st.scripts;
      const i = list.indexOf(s.dataset.script);
      if (i >= 0) { if (list.length > 1) list.splice(i, 1); } else list.push(s.dataset.script);
      save(); renderHome();
    };
    $('#row-chips').onclick = $('#mark-chips').onclick = $('#extra-chips').onclick = e => {
      const r = e.target.closest('[data-row]'); if (!r) return;
      const i = st.rows.indexOf(r.dataset.row);
      if (i >= 0) st.rows.splice(i, 1); else st.rows.push(r.dataset.row);
      save(); renderHome();
    };
    $('#font-chips').onclick = e => {
      const c = e.target.closest('[data-fonts]'); if (!c) return;
      st.fonts = c.dataset.fonts;
      save(); renderHome();
    };
    $('#card-chips').onclick = e => {
      const c = e.target.closest('[data-cards]'); if (!c) return;
      st.cards = c.dataset.cards;
      save(); renderHome();
    };
    $('#rows-all').onclick = () => {
      st.rows = st.rows.length === ALL_ROW_IDS.length ? [] : ALL_ROW_IDS.slice();
      save(); renderHome();
    };
    $('#start').onclick = () => { location.hash = '#quiz'; };
    $('#backup-download').onclick = downloadBackup;
    $('#backup-load').onclick = () => $('#backup-file').click();
    $('#backup-file').onchange = e => { const f = e.target.files[0]; if (f) loadBackup(f); };
    const reset = $('#reset-stats');
    if (reset) reset.onclick = () => {
      if (reset.dataset.armed) { store.stats = {}; store.turn = 0; save(); renderHome(); return; }
      reset.dataset.armed = '1'; reset.textContent = 'Click again to reset (your mnemonics stay)';
    };
  }

  // ---------- backup ----------
  const BACKUP_KNOWN = { MIN_W: S.MIN_W, MAX_W: S.MAX_W, scripts: SCRIPTS, rows: ALL_ROW_IDS };

  function downloadBackup() {
    const data = window.Backup.buildExport(store, ITEMS, VERSION);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `kana-practice-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    const n = Object.keys(data.kana).filter(k => data.kana[k].picked).length;
    setBackupMsg(`Downloaded: ${n} picks saved in the file.`, false);
  }

  function loadBackup(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const sum = window.Backup.applyImport(store, data, ITEMS, BACKUP_KNOWN);
        for (const item of ITEMS) {
          const p = store.picks[item.id];
          if (p !== undefined && p !== 3) store.pickText[item.id] = item.mnemonics[p].text;
          if (p === 3) delete store.pickText[item.id];
        }
        save();
        const parts = [`${sum.picks + sum.own + sum.movedToOwn} picks`, `stats for ${sum.stats} kana`];
        let msg = `Loaded ${parts.join(' and ')}.`;
        if (sum.movedToOwn) msg += ` ${sum.movedToOwn} mnemonic(s) were changed in this version, so your old pick is kept as your own mnemonic.`;
        renderHome();
        setBackupMsg(msg, false);
      } catch (e) {
        setBackupMsg(e instanceof SyntaxError ? "Couldn't read that file: it isn't a valid backup." : e.message, true);
      }
    };
    reader.readAsText(file);
  }

  function setBackupMsg(text, isError) {
    const el = $('#backup-msg');
    if (!el) return;
    el.textContent = text;
    el.className = 'small ' + (isError ? 'error' : 'ok');
  }

  // ---------- learn: grid ----------
  function rowLayout(rowId, items) {
    if (rowId === 'y') return [[items[0], null, items[1], null, items[2]]];
    if (rowId === 'w') return [[items[0], null, null, null, items[1]], [items[2]]];
    return [items];
  }

  const learnTabs = on => [...SCRIPTS.map(s => [s, SCRIPT_NAME[s]]), ['marks', 'が ぱ'], ['more', 'きゃ っ ー']]
    .map(([s, label]) => `<a class="tab ${s === on ? 'on' : ''}" href="#learn/${s}">${label}</a>`).join('');

  // ---------- learn: ゛ and ゜ (v0.15) ----------
  function markCard(markId) {
    const m = MARKS[markId];
    return `<div class="mark-card">
      <div class="mark-sign">${m.sign}</div>
      <div><div class="mark-title">${m.name} <span class="muted small">· ${m.nick}</span></div>
        <div class="mark-change">${m.change}</div>
        <p>${esc(m.mnemonic)}</p></div>
    </div>`;
  }

  function renderMarks() {
    $('#screen-learn').innerHTML = `
      <div class="tabs">${learnTabs('marks')}</div>
      <p class="muted center">Two little marks top-right change the sound of a kana. No new shapes to learn: it's the kana you know, plus a rule.</p>
      <div class="marks-intro">${markCard('dakuten')}${markCard('handakuten')}</div>
      <p class="muted center small">The h-row gets both: は → <b>ば (ba)</b> with the strokes, は → <b>ぱ (pa)</b> with the circle. Tap a character to see how it's built.</p>
      ${SCRIPTS.map(script => `<h3 class="center">${SCRIPT_NAME[script]}</h3>
        <div class="grid">${MARK_ROWS.map(([rowId]) => `<div class="grid-row">${marksIn(script).filter(i => i.row === rowId).map(i => `
          <a class="cell ${chosen(owner(i)) ? 'picked' : ''} ${i.note ? 'has-note' : ''}" href="#kana/${encodeURIComponent(i.id)}" title="${i.base} + ${MARKS[i.mark].sign}">
            <span class="k">${i.kana}</span><span class="r">${i.romaji}</span>
          </a>`).join('')}</div>`).join('')}</div>`).join('')}
      <p class="muted center small">A green cell means you've chosen a mnemonic for the kana underneath.</p>`;
  }

  // ---------- learn: combos, っ, ー (v0.17) ----------
  function extraCard(key) {
    const x = EXTRAS[key];
    return `<div class="mark-card stacked">
      <div class="mark-sign extra">${x.example}</div>
      <div><div class="mark-title">${x.name}</div>
        <div class="mark-change">${x.change}</div>
        <p>${esc(x.mnemonic)}</p><p class="small muted">${esc(x.tip)}</p></div>
    </div>`;
  }
  const cellFor = i => `<a class="cell ${i.rule || chosen(owner(i)) ? 'picked' : ''} ${i.note ? 'has-note' : ''}" href="#kana/${encodeURIComponent(i.id)}">
      <span class="k">${i.kana}</span><span class="r">${i.romaji || (i.rule === 'sokuon' ? 'pauze' : 'lang')}</span></a>`;

  function renderExtras() {
    $('#screen-learn').innerHTML = `
      <div class="tabs">${learnTabs('more')}</div>
      <p class="muted center">Three more rules, and you can read almost every word written in kana.</p>
      <div class="marks-intro three">${extraCard('combo')}${extraCard('sokuon')}${extraCard('long')}</div>
      ${SCRIPTS.map(script => `<h3 class="center">${SCRIPT_NAME[script]}</h3>
        <div class="grid combos">${window.KANA_COMBO_BASES.map((_, r) => `<div class="grid-row">${combosIn(script).slice(r * 3, r * 3 + 3).map(cellFor).join('')}</div>`).join('')}</div>
        <div class="grid combos"><div class="grid-row">${RULE_ITEMS.filter(i => i.script === script).map(cellFor).join('')}</div></div>`).join('')}
      <p class="muted center small">A green combo means you've chosen a mnemonic for the kana it starts with.</p>`;
  }

  // Words from the word list that contain this kana (examples on the learn card).
  const wordsWith = item => WORDS.filter(w => w.ids.includes(item.id));
  const exampleList = (item, n = 6) => {
    const ws = wordsWith(item).slice(0, n);
    return ws.length ? `<div class="field-label">In words</div><div class="examples">${ws.map(w =>
      `<span class="example"><span class="k">${w.text}</span><b>${w.romaji}</b><span class="muted small">${esc(w.nl)}</span></span>`).join('')}</div>` : '';
  };

  // Combos (きゃ) and っ/ー: how they're built, the rule, and the mnemonic for the base kana.
  function extraExplain(item, inQuiz, word) {
    if (item.rule) {
      const x = EXTRAS[item.rule];
      const inThis = word ? `<p class="mark-note">In ${word.text}: <b>${word.romaji}</b>. ${item.rule === 'sokuon'
        ? `De っ = de <b>${item.romaji}</b> dubbel.` : `De ー = de <b>${item.romaji}</b> nog een keer.`}</p>` : '';
      return `<div class="mark-rule"><div class="mark-title">${item.kana} · ${x.name}: ${x.change}</div>
        <p>${esc(x.mnemonic)}</p><p class="small">${esc(x.tip)}</p>${inThis}</div>${inQuiz ? '' : exampleList(item)}`;
    }
    const base = BY_ID[item.base];
    const own = owner(base);
    const mine = chosen(own);
    const x = EXTRAS.combo;
    const ownMn = mine
      ? `<div class="study-mn">${store.picks[own.id] !== 3 ? pic(own, store.picks[own.id], inQuiz ? 'big' : '') : ''}${langPill(mine.lang)}<span>${esc(mine.text)}</span></div>`
      : inQuiz
        ? `<p class="muted small">You haven't chosen a mnemonic for ${own.kana} yet. Tap the one you like:</p>${pickList(own)}`
        : `<p class="muted">No mnemonic chosen for ${own.kana} yet. <a href="#kana/${encodeURIComponent(own.id)}">Pick one →</a></p>`;
    return `<div class="formula">
        <a class="k" href="#kana/${encodeURIComponent(base.id)}">${base.kana}</a><span class="op">+</span>
        <span class="k small-k">${item.small}</span><span class="op">=</span><span class="k">${item.kana}</span>
      </div>
      <p class="center formula-sound"><b>${base.romaji}</b> + <b>${['ya', 'yu', 'yo']['ゃゅょャュョ'.indexOf(item.small) % 3]}</b> → <b>${item.romaji}</b></p>
      <div class="mark-rule">
        <div class="mark-title">${x.name}: ${x.change}</div>
        <p>${esc(x.mnemonic)}</p>
        <p class="small">${esc(x.tip)}</p>
        ${item.note ? `<p class="mark-note">${esc(item.note)}</p>` : ''}
        ${base.mark ? `<p class="small">${base.kana} = ${BY_ID[base.base].kana} met ${base.mark === 'dakuten' ? 'streepjes' : 'rondje'}.</p>` : ''}
      </div>
      <div class="field-label">Your mnemonic for ${own.kana} (${own.romaji})</div>
      ${ownMn}${inQuiz ? '' : exampleList(item)}`;
  }

  // How a kana with a mark is built: か + ゛ = が, the rule, notes, and your mnemonic for the base kana.
  // inQuiz: no pick yet → show the three to choose from (like any miss); on the learn card a link instead.
  function markExplain(item, inQuiz) {
    const base = BY_ID[item.base];
    const m = MARKS[item.mark];
    const mine = chosen(base);
    const baseMn = mine
      ? `<div class="study-mn">${store.picks[base.id] !== 3 ? pic(base, store.picks[base.id], inQuiz ? 'big' : '') : ''}${langPill(mine.lang)}<span>${esc(mine.text)}</span></div>`
      : inQuiz
        ? `<p class="muted small">You haven't chosen a mnemonic for ${base.kana} yet. Tap the one you like:</p>${pickList(base)}`
        : `<p class="muted">No mnemonic chosen for ${base.kana} yet. <a href="#kana/${encodeURIComponent(base.id)}">Pick one →</a></p>`;
    return `<div class="formula">
        <a class="k" href="#kana/${encodeURIComponent(base.id)}" title="Open ${base.kana}">${base.kana}</a><span class="op">+</span>
        <span class="k sign">${m.sign}</span><span class="op">=</span><span class="k">${item.kana}</span>
      </div>
      <p class="center formula-sound"><b>${base.romaji}</b> → <b>${item.romaji}</b></p>
      <div class="mark-rule">
        <div class="mark-title">${m.name}: ${m.change}</div>
        <p>${esc(m.mnemonic)}</p>
        <p class="small">${esc(item.tip)}</p>
        ${item.note ? `<p class="mark-note">${esc(item.note)}</p>` : ''}
      </div>
      <div class="field-label">Your mnemonic for ${base.kana} (${base.romaji})</div>
      ${baseMn}`;
  }

  function renderMarkCard(item) {
    const list = item.mark ? marksIn(item.script) : item.kind === 'combo' ? combosIn(item.script) : RULE_ITEMS;
    const idx = list.indexOf(item);
    const prev = list[(idx - 1 + list.length) % list.length];
    const next = list[(idx + 1) % list.length];
    $('#screen-card').innerHTML = `
      <div class="card-top">
        <a href="#learn/${item.mark ? 'marks' : 'more'}">← All ${item.mark ? 'が ぱ' : 'きゃ っ ー'}</a>
        <span class="muted">${idx + 1} / ${list.length}</span>
      </div>
      <div class="card-hero">
        <a class="arrow" href="#kana/${encodeURIComponent(prev.id)}" aria-label="Previous">‹</a>
        <div><div class="big-kana">${item.kana}</div><div class="big-romaji">${item.romaji || EXTRAS[item.rule].name.toLowerCase()}</div></div>
        <a class="arrow" href="#kana/${encodeURIComponent(next.id)}" aria-label="Next">›</a>
      </div>
      <div class="mark-explain">${item.mark ? markExplain(item, false) : extraExplain(item, false)}</div>
      <div id="wild" class="wild-box" data-kana="${esc(item.id)}"></div>
    `;
    fillWild(item);
  }

  function renderLearn(script) {
    const all = inScript(script);
    const n = all.filter(chosen).length;
    const rows = ROWS.map(([rowId]) => rowLayout(rowId, all.filter(i => i.row === rowId))).flat();
    $('#screen-learn').innerHTML = `
      <div class="tabs">
        ${learnTabs(script)}
      </div>
      <p class="muted center">Tap a character to choose its mnemonic. <b>${n} / ${all.length}</b> chosen.</p>
      <p class="muted center small sound-tip">Uitspraak-tip: Japanse <b>u</b> = 'oe', <b>i</b> = 'ie', <b>e</b> = 'e' als in 'bed', <b>shi</b> = 'sjie', <b>chi</b> = 'tsjie', <b>tsu</b> = 'tsoe', <b>y</b> = 'j'. Een i of u tussen k, s, t, h of p wordt vaak gefluisterd: つき klinkt als 'ts(u)ki'.</p>
      <div class="grid">
        ${rows.map(r => `<div class="grid-row">${r.map(i => i ? `
          <a class="cell ${chosen(i) ? 'picked' : ''}" href="#kana/${encodeURIComponent(i.id)}">
            <span class="k">${i.kana}</span><span class="r">${i.romaji}</span>${VARIANTS[i.kana] ? '<span class="two-forms" title="Ziet er gedrukt anders uit">2</span>' : ''}
          </a>` : '<span class="cell empty"></span>').join('')}</div>`).join('')}
      </div>`;
  }

  // ---------- learn: one character ----------
  function renderCard(id) {
    const item = BY_ID[id];
    if (!item) { location.hash = '#learn/hiragana'; return; }
    if (item.base || item.rule) { renderMarkCard(item); return; }
    const list = inScript(item.script);
    const idx = list.indexOf(item);
    const prev = list[(idx - 1 + list.length) % list.length];
    const next = list[(idx + 1) % list.length];
    const pick = store.picks[item.id];
    const looks = [...(LOOKALIKE[item.id] || [])].map(k => BY_ID[k]);

    $('#screen-card').innerHTML = `
      <div class="card-top">
        <a href="#learn/${item.script}">← All ${SCRIPT_NAME[item.script].toLowerCase()}</a>
        <span class="muted">${idx + 1} / ${list.length}</span>
      </div>
      <div class="card-hero">
        <a class="arrow" href="#kana/${encodeURIComponent(prev.id)}" aria-label="Previous">‹</a>
        <div><div class="big-kana">${item.kana}</div><div class="big-romaji">${item.romaji}</div></div>
        <a class="arrow" href="#kana/${encodeURIComponent(next.id)}" aria-label="Next">›</a>
      </div>
      <p class="muted center small">Pick the one that sticks best for you. Keys: 1–3 to pick, ← → to move.</p>
      <div class="mnemonics ${hasPics(item) ? 'cols' : ''}">
        ${item.mnemonics.map((m, i) => `
          <button class="mn ${pick === i ? 'picked' : ''}" data-pick="${i}">
            ${pic(item, i)}${langPill(m.lang)}<span class="mn-text">${esc(m.text)}</span><span class="check">✓</span>
          </button>`).join('')}
      </div>
      <div class="mnemonics own">
        <label class="mn mn-custom ${pick === 3 ? 'picked' : ''}">
          ${langPill('me')}
          <textarea id="custom" rows="2" placeholder="Or write your own…">${esc(store.custom[item.id] || '')}</textarea>
          <span class="check">✓</span>
        </label>
      </div>
      ${looks.length ? `<div class="lookalikes"><span class="muted">Easy to mix up with:</span> ${looks.map(kanaLink).join('')}</div>` : ''}
      <div id="wild" class="wild-box" data-kana="${esc(item.id)}"></div>
    `;
    fillWild(item);
    $('#screen-card').querySelectorAll('[data-pick]').forEach(b => {
      b.onclick = () => { setPick(item, Number(b.dataset.pick)); };
    });
    const ta = $('#custom');
    ta.oninput = () => {
      store.custom[item.id] = ta.value;
      if (ta.value.trim()) setPickIndex(item, 3);
      else if (store.picks[item.id] === 3) delete store.picks[item.id];
      save();
      $('#screen-card').querySelectorAll('.mn').forEach(el => el.classList.remove('picked'));
      if (store.picks[item.id] === 3) ta.closest('.mn').classList.add('picked');
    };
  }

  function setPick(item, i) {
    setPickIndex(item, i);
    save();
    $('#screen-card').querySelectorAll('.mn').forEach(el => {
      el.classList.toggle('picked', el.dataset.pick === String(i));
    });
  }

  // ---------- quiz ----------
  let quiz = null;
  const RIGHT_PAUSE = 650;   // ms the green "correct" stays before the next card (without sound)
  const AFTER_VOICE = 400;   // with sound: wait until the voice is done, then this much longer
  const VOICE_MAX = 2500;    // …but never longer than this, in case the browser forgets to say it's done
  const STUDY_LOCK = 1200;   // ms before "Got it" can be pressed, so a stray Enter can't skip studying
  const EMPTY_ENTER_GRACE = 500; // ms after a new card in which an empty Enter is ignored
  const MAYBE_WAIT = 900;    // ms to wait after "n" (ん, or the start of na/ni/…) before judging it
  // Every accepted spelling of every kana, for judging answers while typing.
  const ALL_READINGS = [...new Set(ITEMS.filter(i => !i.rule).flatMap(i => [i.romaji, ...i.alts]))];   // っ/ー have none of their own

  const WORD_PAUSE = 1600;   // words: a bit longer, so you can read the meaning
  const WORD_VOICE_MAX = 4000;
  const WHISPER_EXTRA = 900;   // a whisper tip to read: the green pause is this much longer

  // Whispered vowels (v0.16): つき sounds like "ts(u)ki". Explained right under the answer.
  const WHISPER_WHY = "Tussen twee 'stemloze' medeklinkers (k, s, t, h, p: waarbij je stembanden niet trillen) wordt een i of u in het Japans meestal gefluisterd. Je typt hem gewoon wel.";
  function whisperTip(items) {
    const idx = S.whispered(items);
    if (!idx.length) return '';
    const spoken = items.map((it, i) => idx.includes(i) ? it.romaji.replace(/[iu]$/, '($&)') : it.romaji).join('');
    const which = idx.length === 1
      ? `de ${items[idx[0]].romaji.slice(-1)} van ${items[idx[0]].kana} wordt gefluisterd`
      : 'de klinkers tussen haakjes worden gefluisterd';
    return `<div class="whisper" title="${WHISPER_WHY}">🤫 Klinkt als <b>${spoken}</b>: ${which}.</div>`;
  }

  function startQuiz() {
    const pool = poolFromSettings();
    if (!pool.length) { location.hash = '#'; return; }
    quiz = { pool, recent: [], card: null, phase: 'ask', answered: 0, correct: 0, streak: 0, best: 0, missed: {}, timer: null,
      words: (store.settings.cards || 'words') === 'words' ? S.wordsInPool(WORDS, pool) : [], recentWords: [] };
    $('#screen-quiz').innerHTML = `
      <div class="quiz-top">
        <button class="btn btn-ghost" id="q-stop">■ Stop</button>
        <div class="score"><button class="btn btn-ghost sound-toggle" id="q-sound"></button><span id="q-score">0 / 0</span><span id="q-streak" class="streak"></span></div>
      </div>
      <div class="quiz-card" id="q-card">
        <div class="q-kana" id="q-box"><span class="q-glyph" id="q-kana"></span></div>
        <div class="q-reveal" id="q-reveal"></div>
        <div id="q-whisper"></div>
        <div class="q-font muted small" id="q-font"></div>
      </div>
      <form id="q-form" class="q-form" autocomplete="off">
        <input id="q-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
               placeholder="Type the reading…" aria-label="Reading in romaji">
        <button class="btn btn-secondary" type="button" id="q-skip">Don't know</button>
      </form>
      <p class="muted small center" id="q-hint">Just type: it checks itself. Enter with an empty box = don't know.</p>
      <div id="q-study" class="study" hidden></div>
    `;
    $('#q-stop').onclick = stopQuiz;
    $('#q-sound').onclick = () => { store.settings.sound = !store.settings.sound; save(); updateSoundButton(); };
    Voice.onchange = updateSoundButton;   // the voice list can arrive a moment after the page loads
    updateSoundButton();
    $('#q-form').onsubmit = e => {
      e.preventDefault();
      const typed = $('#q-input').value;
      // Old habit: Enter right after an auto-checked answer. Don't count it as "don't know" on the new card.
      if (!typed.trim() && Date.now() - quiz.shownAt < EMPTY_ENTER_GRACE) return;
      answer(typed);
    };
    $('#q-skip').onclick = () => answer($('#q-input').value);   // whatever is typed so far still counts
    $('#q-input').oninput = onTyping;
    nextCard();
  }

  // A card is one kana, or (v0.14) a word that contains the kana the scheduler picked.
  // The scheduler still decides which kana is due; the word is just the "vehicle" for it.
  function nextCard() {
    clearTimeout(quiz.timer);
    clearTimeout(quiz.maybeTimer);
    const rng = Math.random;
    // っ and ー can't be asked on their own: if one is due but no word with it fits, pick again without it.
    let pool = quiz.pool, id, word;
    for (;;) {
      id = S.pick(pool, store.stats, store.turn, quiz.recent, rng);
      word = quiz.words.length ? S.pickWord(quiz.words, id, store.stats, quiz.recentWords, rng) : null;
      if (word || !BY_ID[id].rule || pool.length <= 1) break;
      pool = pool.filter(x => x !== id);
    }
    quiz.recent.push(id);
    if (quiz.recent.length > 5) quiz.recent.shift();
    if (word) { quiz.recentWords.push(word.text); if (quiz.recentWords.length > 8) quiz.recentWords.shift(); }
    const items = word ? word.items : [BY_ID[id]];
    quiz.card = { items, word };
    quiz.phase = 'ask';
    $('#q-card').className = 'quiz-card';
    const box = $('#q-box');
    box.className = 'q-kana' + (word ? ' word' : '');
    box.style.setProperty('--n', items.length);
    $('#q-kana').innerHTML = items.map(i => `<span class="q-ch">${i.kana}</span>`).join('');
    // Font for this card: textbook, or (with font variety on) a random print/handwriting/brush font.
    quiz.font = Fonts.pickFont(store.settings.fonts || 'some', quiz.font && quiz.font.family, undefined, items.some(i => VARIANTS[i.kana]));
    $('#q-kana').style.fontFamily = Fonts.css(quiz.font);
    $('#q-kana').style.transform = Fonts.wobble(quiz.font);
    $('#q-font').textContent = '';
    $('#q-reveal').textContent = '';
    $('#q-whisper').innerHTML = '';
    $('#q-study').hidden = true;
    $('#q-form').hidden = false;
    $('#q-hint').hidden = false;
    const input = $('#q-input');
    input.value = '';
    input.readOnly = false;
    input.placeholder = word ? 'Type the whole word…' : 'Type the reading…';
    input.focus();
    markProgress(null);
    quiz.shownAt = Date.now();
  }

  // Colour each kana of a word as soon as it's judged, and underline the one you're typing now.
  function markProgress(r) {
    const chars = $('#q-kana').querySelectorAll('.q-ch');
    chars.forEach((el, i) => {
      const res = r && r.results[i];
      el.className = 'q-ch' + (res === 'right' ? ' ok' : res === 'wrong' ? ' bad' : '') +
        (chars.length > 1 && (r ? r.at : 0) === i && quiz.phase === 'ask' ? ' cur' : '');
    });
  }

  // Checked after every keystroke, so there's no need to press Check.
  function onTyping() {
    if (quiz.phase !== 'ask') return;
    clearTimeout(quiz.maybeTimer);
    const typed = $('#q-input').value;
    const r = S.judgeWord(quiz.card.items, typed, ALL_READINGS);
    markProgress(r);
    if (r.state === 'done') answer(typed);
    else if (r.state === 'maybe') quiz.maybeTimer = setTimeout(() => answer(typed), MAYBE_WAIT);
  }

  function answer(typed) {
    if (quiz.phase !== 'ask') return;
    clearTimeout(quiz.maybeTimer);
    $('#q-input').readOnly = true;   // letters typed during the green pause shouldn't spill into the next card
    const card = quiz.card;
    const { items, word } = card;
    const r = S.finishWord(items, typed, ALL_READINGS);
    // Stats per kana. A kana that appears twice (ここ) counts once: right only if both were right.
    const okById = {};
    items.forEach((it, i) => { okById[it.id] = okById[it.id] !== false && r.results[i] === 'right'; });
    for (const [kid, ok] of Object.entries(okById)) {
      store.stats[kid] = S.record(store.stats[kid], ok, store.turn, quiz.pool.length, Math.random);
      if (!ok) quiz.missed[kid] = (quiz.missed[kid] || 0) + 1;
    }
    store.turn += 1;   // one turn per card, so "comes back after 3-5 cards" still means cards
    save();
    quiz.answered += 1;
    quiz.phase = 'shown';
    markProgress(r);
    $('#q-reveal').innerHTML = word
      ? `${word.romaji} <span class="q-nl">${esc(word.nl)}</span>`
      : items[0].romaji;
    const tip = word ? whisperTip(items) : '';
    $('#q-whisper').innerHTML = tip;
    if (quiz.font !== Fonts.TEXTBOOK) $('#q-font').textContent = `${quiz.font.family} · ${quiz.font.kind}`;
    if (r.results.every(x => x === 'right')) {
      quiz.correct += 1;
      quiz.streak += 1;
      quiz.best = Math.max(quiz.best, quiz.streak);
      quiz.phase = 'right';
      $('#q-card').className = 'quiz-card right';
      updateScore();
      // Move on after a short pause, or, with sound on, once the voice has finished (plus a short breath).
      const pause = (word ? WORD_PAUSE : RIGHT_PAUSE) + (tip ? WHISPER_EXTRA : 0);
      const started = Date.now();
      const next = () => { if (quiz && quiz.phase === 'right' && quiz.card === card) nextCard(); };
      const speaking = say(card, () => {
        if (!quiz || quiz.phase !== 'right' || quiz.card !== card) return;
        clearTimeout(quiz.timer);
        quiz.timer = setTimeout(next, Math.max(AFTER_VOICE, pause - (Date.now() - started)));
      });
      quiz.timer = setTimeout(next, speaking ? (word ? WORD_VOICE_MAX : VOICE_MAX) + (tip ? WHISPER_EXTRA : 0) : pause);
    } else {
      quiz.streak = 0;
      quiz.phase = 'wrong';
      $('#q-card').className = 'quiz-card wrong';
      updateScore();
      quiz.result = r;
      showStudy();
      say(card);
    }
  }

  // ---------- sound ----------
  const soundOn = () => store.settings.sound !== false && Voice.available();
  const speakCard = (card, onEnd) => card.word ? Voice.speak(card.word.text, onEnd, true) : Voice.speak(card.items[0].kana, onEnd);
  function say(card, onEnd) { return soundOn() && speakCard(card, onEnd); }
  function updateSoundButton() {
    const b = $('#q-sound');
    if (!b) return;
    if (!Voice.available()) {
      b.textContent = '🔇';
      b.disabled = true;
      b.title = Voice.supported()
        ? 'No Japanese voice found on this device. On Windows: Settings → Time & language → Language → add Japanese (with speech). Chrome and Edge usually have one built in.'
        : "This browser can't speak.";
      return;
    }
    b.disabled = false;
    b.textContent = store.settings.sound !== false ? '🔊' : '🔇';
    b.title = store.settings.sound !== false ? `Sound on (${Voice.name()}). Click to mute.` : 'Sound off. Click to hear the pronunciation.';
    b.setAttribute('aria-label', b.title);
    $('#q-study') && $('#q-study').querySelectorAll('.say').forEach(x => { x.hidden = !Voice.available(); });
  }

  function updateScore() {
    $('#q-score').textContent = `${quiz.correct} / ${quiz.answered}`;
    $('#q-streak').textContent = quiz.streak >= 3 ? `🔥 ${quiz.streak}` : '';
  }

  // Study block for one missed kana: font comparison, your mnemonic, and the kana you typed instead.
  // inWord: part of a word card, so it gets its own little heading.
  function kanaStudy(item, part, inWord) {
    // Did they type the reading of another kana (in the same script)? Then show that one too.
    const mixed = part && !item.rule ? ITEMS.find(i => i.script === item.script && i.id !== item.id && !i.rule && S.isCorrect(i, part)) : null;
    const built = item.base || item.rule;
    const mine = built ? null : chosen(item);

    const mnBlock = built ? `<div class="mark-explain">${item.mark ? markExplain(item, true) : extraExplain(item, true, quiz.card.word)}</div>` : mine
      ? `<div class="study-mn">${store.picks[item.id] !== 3 ? pic(item, store.picks[item.id], 'big') : ''}${langPill(mine.lang)}<span>${esc(mine.text)}</span></div>`
      : `<p class="muted small">You haven't chosen a mnemonic for this one yet. Tap the one you like:</p>
         ${pickList(item)}`;

    const other = mixed ? (() => {
      const m = mixed.mark   // typed e.g. "ga" for か: explain the mark instead of a mnemonic
        ? { text: `${mixed.base} with ${MARKS[mixed.mark].name}: ${MARKS[mixed.mark].change}` }
        : mixed.kind === 'combo' ? { text: `${mixed.base} + small ${mixed.small}: ${EXTRAS.combo.change}` }
        : chosen(mixed) || mixed.mnemonics[0];
      return `<div class="confuse">
        <div class="confuse-side"><span class="k">${item.kana}</span><b>${item.romaji}</b><span class="muted small">this one</span></div>
        <div class="confuse-side other"><span class="k">${mixed.kana}</span><b>${mixed.romaji}</b><span class="muted small">what you typed</span>
          <span class="small">${esc(m.text)}</span></div>
      </div>`;
    })() : '';

    return `<div class="kana-study">
      ${inWord ? `<div class="study-sub"><span class="k">${item.kana}</span> = ${item.rule === 'sokuon' ? `double <b>${item.romaji}${item.romaji}</b>`
        : item.rule === 'long' ? `long <b>${item.romaji}${item.romaji}</b>` : `<b>${item.romaji}</b>`}${part ? `, not “${esc(part)}”` : item.rule ? ' (missed)' : ''}</div>` : ''}
      ${VARIANTS[item.kana] ? variantBox(item, quiz.font) : quiz.font !== Fonts.TEXTBOOK ? `<div class="textbook-compare">
        <span class="k" style='font-family:${Fonts.css(quiz.font)}'>${item.kana}</span><span class="arrow-eq">=</span><span class="k">${item.kana}</span>
        <span class="muted small">Same character, in the textbook shape your mnemonic describes.</span></div>` : ''}
      ${mnBlock}
      ${other}
      ${mine ? `<details class="other-mn"><summary>Pick a different mnemonic</summary>${pickList(item)}</details>` : ''}
    </div>`;
  }

  // After a wrong answer: show the mnemonic(s) and wait for "Got it".
  function showStudy() {
    const { items, word } = quiz.card;
    const r = quiz.result;
    // Each missed kana once, with what you typed for it the first time.
    const missed = [];
    items.forEach((it, i) => { if (r.results[i] === 'wrong' && !missed.some(m => m.item === it)) missed.push({ item: it, part: r.parts[i] }); });

    const sayBtn = `<button class="btn btn-ghost say" id="q-say" title="Hear it again" ${Voice.available() ? '' : 'hidden'}>🔊 Hear it</button>`;
    let head;
    if (word) {
      head = `<div class="study-head">It's <b>${word.romaji}</b> <span class="q-nl">${esc(word.nl)}</span>${sayBtn}</div>
        <div class="word-break">${items.map((it, i) => `<div class="wb ${r.results[i] === 'right' ? 'ok' : 'bad'}">
          <span class="k">${it.kana}</span><b>${it.romaji}</b><span class="small">${r.results[i] === 'right' ? '✓' : r.parts[i] ? `“${esc(r.parts[i])}”` : '–'}</span></div>`).join('')}</div>`;
    } else {
      const part = missed[0].part;
      head = `<div class="study-head">It's <b>${items[0].romaji}</b>${part ? `, not “${esc(part)}”` : ''}.${sayBtn}</div>`;
    }

    $('#q-study').innerHTML = `
      ${head}
      ${missed.map(m => kanaStudy(m.item, m.part, !!word)).join('')}
      <button class="btn btn-primary" id="q-ok" disabled>Got it →</button>
    `;
    $('#q-say').onclick = () => speakCard(quiz.card);   // works even when auto-sound is muted
    $('#q-study').hidden = false;
    $('#q-form').hidden = true;
    $('#q-hint').hidden = true;
    $('#q-study').querySelectorAll('[data-qpick]').forEach(b => {
      b.onclick = () => {
        setPickIndex(BY_ID[b.dataset.kid], Number(b.dataset.qpick));
        save();
        showStudy();
        enableOk(0);
      };
    });
    enableOk(STUDY_LOCK);
  }

  function enableOk(delay) {
    const ok = $('#q-ok');
    ok.onclick = nextCard;
    clearTimeout(quiz.timer);
    quiz.timer = setTimeout(() => { ok.disabled = false; ok.focus(); }, delay);
  }

  function pickList(item) {
    const pick = store.picks[item.id];
    return `<div class="mnemonics compact ${hasPics(item) ? 'cols' : ''}">${item.mnemonics.map((m, i) => `
      <button class="mn ${pick === i ? 'picked' : ''}" data-qpick="${i}" data-kid="${item.id}">${pic(item, i)}${langPill(m.lang)}<span class="mn-text">${esc(m.text)}</span><span class="check">✓</span></button>`).join('')}
    </div>`;
  }

  function stopQuiz() {
    if (quiz) { clearTimeout(quiz.timer); clearTimeout(quiz.maybeTimer); }
    location.hash = '#summary';
  }

  function renderSummary() {
    if (!quiz || quiz.answered === 0) { location.hash = '#'; return; }
    const missed = Object.entries(quiz.missed).sort((a, b) => b[1] - a[1]);
    const pct = Math.round(100 * quiz.correct / quiz.answered);
    $('#screen-summary').innerHTML = `
      <div class="panel summary">
        <h2>Nice session!</h2>
        <div class="stats">
          <div><b>${quiz.answered}</b><span>answered</span></div>
          <div><b>${pct}%</b><span>right</span></div>
          <div><b>${quiz.best}</b><span>best streak</span></div>
        </div>
        ${missed.length ? `<h3>Missed this time</h3><div class="chips">${missed.map(([id, n]) =>
          `<a class="kana-chip" href="#kana/${encodeURIComponent(id)}"><span class="k">${BY_ID[id].kana}</span>${BY_ID[id].romaji}<span class="miss">${n}×</span></a>`).join('')}</div>
          <p class="muted small">These will keep coming up more often next time.</p>` : '<p>No misses at all. 🎉</p>'}
        <div class="row-btns">
          <a class="btn btn-primary" href="#quiz">Again</a>
          <a class="btn btn-secondary" href="#">Home</a>
        </div>
      </div>`;
    quiz = null;
  }

  // ---------- keyboard ----------
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'TEXTAREA') return;
    const screen = document.querySelector('.screen:not([hidden])');
    if (screen && screen.id === 'screen-card') {
      const id = decodeURIComponent(location.hash.slice(6));
      const item = BY_ID[id];
      if (!item) return;
      if (['1', '2', '3'].includes(e.key) && !item.base && !item.rule) setPick(item, Number(e.key) - 1);
      const list = item.mark ? marksIn(item.script) : item.kind === 'combo' ? combosIn(item.script) : item.rule ? RULE_ITEMS : inScript(item.script);
      const idx = list.indexOf(item);
      if (e.key === 'ArrowRight') location.hash = '#kana/' + encodeURIComponent(list[(idx + 1) % list.length].id);
      if (e.key === 'ArrowLeft') location.hash = '#kana/' + encodeURIComponent(list[(idx - 1 + list.length) % list.length].id);
    }
  });

  // ---------- routing (the part after # in the address) ----------
  function route() {
    const h = location.hash;
    if (h !== '#quiz' && h !== '#summary' && quiz) { clearTimeout(quiz.timer); quiz = null; }
    if (h.startsWith('#learn/')) {
      const s = h.slice(7);
      if (s === 'marks') renderMarks();
      else if (s === 'more') renderExtras();
      else renderLearn(SCRIPTS.includes(s) ? s : 'hiragana');
      show('screen-learn');
    } else if (h.startsWith('#kana/')) {
      renderCard(decodeURIComponent(h.slice(6)));
      show('screen-card');
    } else if (h === '#quiz') {
      startQuiz();
      show('screen-quiz');
      $('#q-input') && $('#q-input').focus();
    } else if (h.startsWith('#vocab')) {
      show(Vocab.route(h));
    } else if (h.startsWith('#kanji')) {
      show(Kanji.route(h));
    } else if (h === '#summary') {
      renderSummary();
      show('screen-summary');
    } else {
      renderHome();
      show('screen-home');
    }
  }
  window.addEventListener('hashchange', route);
  $('#version').textContent = `Kana Practice ${VERSION}`;
  // A loud label on the preview site only, so it's obvious which of the two you're testing.
  if (IS_PREVIEW) {
    document.body.classList.add('is-preview');
    $('.brand').insertAdjacentHTML('afterend', '<span class="preview-badge" title="Test version. Your progress here is kept separately from the main site.">PREVIEW</span>');
    document.title = 'PREVIEW · ' + document.title;
    $('#version').textContent += ' (preview)';
  }
  // Vocabulary (v0.18): its own module, js/vocab.js.
  Vocab.init({
    store, save, $, esc, S, BY_ID, ALL_READINGS,
    voiceOK: () => Voice.available(),
    // force: the 🔊 button works even with sound muted
    speak: (text, onEnd, force) => (force || soundOn()) && Voice.speak(text, onEnd, true),
  });
  // Kanji (v0.19): learned through the Vocab words, so it gets those.
  Kanji.init({
    store, save, $, esc, S, ALL_READINGS, vocabWords: () => Vocab.words,
    speak: text => soundOn() && Voice.speak(text, null, true),
  });

  route();

  // For tests.
  window.__kana = { ITEMS, BY_ID, store, get quiz() { return quiz; } };
})();
