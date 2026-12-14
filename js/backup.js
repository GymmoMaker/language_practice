// Backup file: export your picks + stats to a JSON file, and load it back (also into future versions).
// Pure logic (no page access) so tests can run it in Node.
//
// Built to survive future versions:
// - Kana are keyed by the character itself (あ, ア), never by a position in a list.
// - The file stores the TEXT of the mnemonic you picked, not just "option 2". If a future
//   version rewrites or reorders mnemonics, loading still finds your pick by its text; if the
//   text no longer exists, it becomes your own mnemonic, so nothing you chose is ever lost.
// - `format` + `formatVersion` say what the file is; new fields can be added later, and
//   loaders ignore fields they don't know.
(function (root) {
  const FORMAT = 'language-practice/kana-progress';
  const FORMAT_VERSION = 1;

  function buildExport(store, items, appVersion, now) {
    const kana = {};
    for (const item of items) {
      const entry = {};
      const p = store.picks[item.id];
      const custom = (store.custom[item.id] || '').trim();
      if (p === 3 && custom) entry.picked = { own: true, text: custom };
      else if (p !== undefined && p !== 3 && item.mnemonics[p]) {
        entry.picked = { own: false, lang: item.mnemonics[p].lang, text: item.mnemonics[p].text };
      }
      if (custom) entry.ownMnemonic = custom;
      const s = store.stats[item.id];
      if (s && s.seen) entry.stats = { seen: s.seen, right: s.right, wrong: s.wrong, streak: s.streak, weight: round(s.w) };
      if (Object.keys(entry).length) kana[item.id] = Object.assign({ script: item.script, romaji: item.romaji }, entry);
    }
    return {
      format: FORMAT,
      formatVersion: FORMAT_VERSION,
      appVersion,
      exportedAt: (now || new Date()).toISOString(),
      note: 'Kana Practice backup. Load it with "Load backup" on the home screen.',
      settings: { scripts: store.settings.scripts.slice(), rows: store.settings.rows.slice(), cards: store.settings.cards || 'words', vocabNew: store.settings.vocabNew || 10, kanjiNew: store.settings.kanjiNew || 5 },
      kana,
      // v0.18: vocabulary progress (box on the spacing ladder, next due day) and own mnemonics, keyed by word
      vocab: Object.fromEntries(Object.keys(Object.assign({}, store.vocab, store.vocabOwn)).map(w => {
        const v = Object.assign({}, (store.vocab || {})[w]);
        const own = ((store.vocabOwn || {})[w] || '').trim();
        if (own) v.ownMnemonic = own;
        return [w, v];
      })),
      // v0.19: kanji progress, keyed by the kanji (same spacing fields as vocab)
      kanji: Object.assign({}, store.kanji),
    };
  }

  const round = x => Math.round(x * 100) / 100;
  const num = (x, min, max) => (typeof x === 'number' && isFinite(x) ? Math.min(max, Math.max(min, x)) : null);

  // Reads a backup into the store. Returns a summary, or throws an Error with a readable message.
  function applyImport(store, data, items, known) {
    if (!data || typeof data !== 'object' || data.format !== FORMAT) {
      throw new Error("This doesn't look like a Kana Practice backup file.");
    }
    if (typeof data.formatVersion !== 'number' || data.formatVersion > FORMAT_VERSION) {
      throw new Error('This backup was made by a newer version of the app. Refresh the page and try again.');
    }
    const byId = {};
    for (const i of items) byId[i.id] = i;
    const sum = { picks: 0, own: 0, movedToOwn: 0, stats: 0, skipped: 0 };

    for (const [id, e] of Object.entries(data.kana || {})) {
      const item = byId[id];
      if (!item || !e || typeof e !== 'object') { sum.skipped++; continue; }
      if (typeof e.ownMnemonic === 'string' && e.ownMnemonic.trim()) store.custom[id] = e.ownMnemonic;
      const pk = e.picked;
      if (pk && typeof pk.text === 'string' && pk.text.trim()) {
        if (pk.own) { store.custom[id] = pk.text; store.picks[id] = 3; sum.own++; }
        else {
          let idx = item.mnemonics.findIndex(m => m.text === pk.text);
          const renamed = ((typeof window !== 'undefined' && window.KANA_MNEMONIC_RENAMES) || {})[pk.text];
          if (idx < 0 && renamed) idx = item.mnemonics.findIndex(m => m.text === renamed);   // rewritten since
          if (idx >= 0) { store.picks[id] = idx; sum.picks++; }
          else {
            // That mnemonic was changed in this version: keep it as your own.
            store.custom[id] = pk.text; store.picks[id] = 3; sum.movedToOwn++;
          }
        }
      }
      const s = e.stats;
      if (s && typeof s === 'object') {
        const seen = num(s.seen, 0, 1e7);
        if (seen) {
          store.stats[id] = {
            w: num(s.weight, known.MIN_W, known.MAX_W) || known.MIN_W,
            seen, right: num(s.right, 0, 1e7) || 0, wrong: num(s.wrong, 0, 1e7) || 0,
            streak: num(s.streak, 0, 1e7) || 0, due: null, last: null,
          };
          sum.stats++;
        }
      }
    }
    const st = data.settings;
    if (st && Array.isArray(st.scripts) && Array.isArray(st.rows)) {
      const scripts = st.scripts.filter(x => known.scripts.includes(x));
      const rows = st.rows.filter(x => known.rows.includes(x));
      if (scripts.length) store.settings.scripts = scripts;
      store.settings.rows = rows;
      if (st.cards === 'words' || st.cards === 'single') store.settings.cards = st.cards;   // v0.14; older files: keep current
      if ([5, 10, 20].includes(st.vocabNew)) store.settings.vocabNew = st.vocabNew;           // v0.18
      if ([3, 5, 10].includes(st.kanjiNew)) store.settings.kanjiNew = st.kanjiNew;            // v0.19
    }
    // v0.18: vocabulary. Older files have none: keep what's there.
    if (data.vocab && typeof data.vocab === 'object') {
      store.vocab = store.vocab || {};
      store.vocabOwn = store.vocabOwn || {};
      sum.vocab = 0;
      for (const [w, v] of Object.entries(data.vocab)) {
        if (!v || typeof v !== 'object' || typeof w !== 'string' || w.length > 20) continue;
        const box = num(v.box, -1, 6);
        if (box !== null && (v.due === null || /^\d{4}-\d{2}-\d{2}$/.test(v.due))) {
          store.vocab[w] = { box: Math.round(box), due: v.due, right: num(v.right, 0, 1e6) || 0, wrong: num(v.wrong, 0, 1e6) || 0, lapses: num(v.lapses, 0, 1e6) || 0 };
          sum.vocab++;
        }
        if (typeof v.ownMnemonic === 'string' && v.ownMnemonic.trim()) store.vocabOwn[w] = v.ownMnemonic.slice(0, 1000);
      }
    }
    // v0.19: kanji. Older files have none: keep what's there.
    if (data.kanji && typeof data.kanji === 'object') {
      store.kanji = store.kanji || {};
      sum.kanji = 0;
      for (const [k, v] of Object.entries(data.kanji)) {
        if (!v || typeof v !== 'object' || [...k].length !== 1) continue;
        const box = num(v.box, -1, 6);
        if (box === null || !(v.due === null || /^\d{4}-\d{2}-\d{2}$/.test(v.due))) continue;
        store.kanji[k] = { box: Math.round(box), due: v.due, right: num(v.right, 0, 1e6) || 0, wrong: num(v.wrong, 0, 1e6) || 0, lapses: num(v.lapses, 0, 1e6) || 0 };
        sum.kanji++;
      }
    }
    return sum;
  }

  const api = { buildExport, applyImport, FORMAT, FORMAT_VERSION };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Backup = api;
})(typeof window !== 'undefined' ? window : globalThis);
