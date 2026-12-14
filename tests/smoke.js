// Opens the page in a real browser, picks mnemonics, answers right and wrong in the quiz.
// Run from the repository root: node tests/smoke.js [SCREENSHOT_DIR]   (needs Playwright + Chromium)
const path = require('path');
const { chromium } = require('playwright');
// hiragana → katakana, the same way js/voice.js does it
const window_kata = k => k.replace(/[\u3041-\u3096]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));

(async () => {
  const shots = process.argv[2];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text()) && !/ERR_/.test(m.text())) errors.push(m.text()); });
  const check = (ok, what) => { if (!ok) errors.push('FAILED: ' + what); };
  const shot = async name => { if (shots) await page.screenshot({ path: path.join(shots, name + '.png'), fullPage: true }); };
  // Click, then give the page a moment (hash links switch screens asynchronously).
  const click = async sel => { await page.click(sel); await page.waitForTimeout(120); };
  const url = 'file://' + path.resolve(__dirname, '..', 'index.html');

  await page.goto(url);
  await page.waitForTimeout(200);
  check(await page.isVisible('#screen-home'), 'home shows first');
  await shot('1-home');

  // learn grid
  await click('a[href="#learn/hiragana"] >> nth=0');
  check(await page.locator('#screen-learn .cell:not(.empty)').count() === 46, '46 hiragana cells');
  await click('#screen-learn .tab >> text=Katakana');
  check(await page.locator('#screen-learn .cell:not(.empty)').count() === 46, '46 katakana cells');
  await click('#screen-learn .tab >> text=Hiragana');

  // pick mnemonics for the vowel row
  await click('.cell >> nth=0');
  check(await page.textContent('.big-kana') === 'あ', 'あ card opens');
  check(await page.locator('.mn[data-pick]').count() === 3, 'three mnemonics');
  await click('.mn[data-pick="1"]');
  check(await page.locator('.mn.picked').count() === 1, 'one picked');
  await shot('2-card');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(100);
  check(await page.textContent('.big-kana') === 'い', 'arrow moves to い');
  await page.keyboard.press('3');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(100);
  await page.fill('#custom', 'My own: a hat over a U.');
  check(await page.locator('.mn-custom.picked').count() === 1, 'own mnemonic picked');
  await page.reload();
  await page.waitForTimeout(150);
  check(await page.locator('.mn-custom.picked').count() === 1, 'own mnemonic remembered after reload');
  await page.goto(url + '#learn/hiragana');
  check(await page.locator('#screen-learn .cell.picked').count() === 3, 'three cells marked picked');
  await shot('3-grid');

  // a saved pick on an old り mnemonic follows the rewrite (and doesn't become an "own" one)
  {
    const oldText = 'Twee rietstengels, de rechter langer: RIEt → ri.';
    await page.evaluate(t => {
      const s = JSON.parse(localStorage.getItem('kana-practice-v1'));
      s.picks['り'] = 0; s.pickText['り'] = t; delete s.custom['り'];
      localStorage.setItem('kana-practice-v1', JSON.stringify(s));
    }, oldText);
    await page.goto(url + '#kana/' + encodeURIComponent('り'));
    await page.reload();
    await page.waitForTimeout(200);
    check(await page.locator('.mn.picked[data-pick="0"]').count() === 1, 'り pick moved to the rewritten reed mnemonic');
    check((await page.inputValue('#custom')) === '', 'old り text did not become an own mnemonic');
    if (shots) await page.screenshot({ path: path.join(shots, '15-ri-card.png'), fullPage: true });
    await page.evaluate(() => {   // leave no trace for the tests below
      const s = JSON.parse(localStorage.getItem('kana-practice-v1'));
      delete s.picks['り']; delete s.pickText['り'];
      localStorage.setItem('kana-practice-v1', JSON.stringify(s));
    });
    await page.reload();
  }

  // two forms (print vs handwriting)
  await page.goto(url + '#learn/hiragana');
  await page.waitForTimeout(150);
  check(await page.locator('.cell .two-forms').count() === 5, 'five hiragana marked as having two forms');
  await page.goto(url + '#kana/' + encodeURIComponent('さ'));
  await page.waitForTimeout(150);
  check(await page.isVisible('.variants'), 'さ shows "Twee vormen"');
  await page.goto(url + '#kana/' + encodeURIComponent('あ'));
  await page.waitForTimeout(150);
  check(await page.locator('.variants').count() === 0, 'あ has no "Twee vormen"');

  // font style setting (fonts can't load in this test browser, so the quiz stays on the textbook font)
  await page.goto(url + '#');
  await page.waitForTimeout(150);
  check(await page.locator('#font-chips .chip').count() === 3, 'three font style choices');
  check(await page.getAttribute('[data-fonts="some"]', 'class').then(c => c.includes('on')), '"Some variety" is the default');
  await click('[data-fonts="lots"]');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('kana-practice-v1')).settings.fonts) === 'lots', 'font style is saved');
  await click('[data-fonts="some"]');
  // cards: words by default (v0.14); the single-kana checks below switch to single characters
  check(await page.getAttribute('[data-cards="words"]', 'class').then(c => c.includes('on')), '"Words" is the default');
  check(/\d+ words they can make/.test(await page.textContent('#pool-note')), 'home says how many words fit');
  await click('[data-cards="single"]');

  // quiz with only the vowel row (default)
  await page.goto(url + '#');
  await click('#start');
  await page.waitForTimeout(100);
  const data = await page.evaluate(() => Object.fromEntries(window.__kana.ITEMS.map(i => [i.kana, i.romaji])));
  let rights = 0, wrongs = 0;
  for (let n = 0; n < 12; n++) {
    const k = await page.textContent('#q-kana');
    check(Object.keys(data).slice(0, 5).includes(k), 'quiz only asks the vowel row, got ' + k);
    if (n % 3 === 2) {
      const typed = data[k] === 'i' ? 'u' : 'i';
      await page.type('#q-input', typed);            // no Enter: it checks itself
      await page.waitForTimeout(100);
      check(await page.isVisible('#q-study'), 'study panel after wrong');
      check(await page.isDisabled('#q-ok'), 'Got it locked at first');
      check(await page.locator('.confuse').count() === 1, 'lookalike/typed kana shown side by side');
      if (n === 2) await shot('5-wrong');
      await page.keyboard.press('Enter');            // a stray Enter must not skip studying
      check(await page.isVisible('#q-study'), 'stray Enter does not skip');
      await page.waitForTimeout(1300);
      await click('#q-ok');
      wrongs++;
    } else {
      await page.type('#q-input', data[k].toUpperCase());   // no Enter: it checks itself
      await page.waitForTimeout(50);
      if (n === 0) await page.keyboard.press('Enter');       // habit-Enter must not become "don't know" on the next card
      if (n === 0) await shot('4-right');
      check((await page.getAttribute('#q-card', 'class')).includes('right'), 'right answer turns green');
      await page.waitForTimeout(750);
      rights++;
    }
  }
  check(await page.textContent('#q-score') === `${rights} / ${rights + wrongs}`, 'score counts');
  // "n" waits a moment (could be na/ni/…), then is judged on its own
  {
    const before = await page.textContent('#q-score');
    await page.type('#q-input', 'n');
    await page.waitForTimeout(300);
    check(!(await page.isVisible('#q-study')), '"n" is not judged straight away');
    await page.waitForTimeout(900);
    check(await page.isVisible('#q-study') && await page.textContent('#q-score') !== before, '"n" is judged after a pause');
    await page.waitForTimeout(1300);
    await click('#q-ok');
  }
  // skip (empty Enter) shows all three when nothing picked: switch to katakana only
  await click('#q-stop');
  await page.waitForTimeout(150);
  check(await page.isVisible('#screen-summary'), 'summary after stop');
  await shot('6-summary');
  await page.goto(url + '#');
  await click('[data-script="katakana"]');
  await click('[data-script="hiragana"]');
  await click('#start');
  await page.waitForTimeout(150);
  await click('#q-skip');
  await page.waitForTimeout(100);
  check(await page.locator('#q-study .mn[data-qpick]').count() === 3, 'no pick yet → three to choose from');
  await click('#q-study .mn[data-qpick="0"]');
  check(await page.locator('#q-study .study-mn').count() === 1, 'picking in the quiz shows the chosen one');
  await shot('7-pick-in-quiz');
  await page.goto(url + '#');
  check(await page.locator('.tricky .kana-chip').count() > 0, 'trickiest list on home');

  // backup: download, wipe, load
  await page.goto(url + '#');
  await page.waitForTimeout(150);
  const [dl] = await Promise.all([page.waitForEvent('download'), click('#backup-download')]);
  const file = path.join(require('os').tmpdir(), 'kana-backup-test.json');
  await dl.saveAs(file);
  const saved = JSON.parse(require('fs').readFileSync(file, 'utf8'));
  check(saved.format === 'language-practice/kana-progress' && saved.kana['あ'].picked, 'backup file has the あ pick');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(150);
  check((await page.textContent('.progress-num')) === '0 / 46', 'progress gone after wiping storage');
  await page.setInputFiles('#backup-file', file);
  await page.waitForTimeout(300);
  check((await page.textContent('.progress-num')).startsWith('3 '), 'picks back after loading backup');
  check((await page.textContent('#backup-msg')).startsWith('Loaded'), 'load message shown');
  await shot('11-backup');
  await page.setInputFiles('#backup-file', { name: 'nope.json', mimeType: 'application/json', buffer: Buffer.from('{"x":1}') });
  await page.waitForTimeout(300);
  check((await page.getAttribute('#backup-msg', 'class')).includes('error'), 'bad file gives an error message');

  // phone size
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url + '#learn/hiragana');
  await shot('8-phone-grid');
  await page.goto(url + '#quiz');
  await shot('9-phone-quiz');

  // the main site has no preview badge; a copy inside a /preview/ folder does
  check(await page.locator('.preview-badge').count() === 0, 'no PREVIEW badge on main');
  {
    const fs = require('fs');
    const dir = path.join(require('os').tmpdir(), 'kana-site', 'preview');
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    for (const f of ['index.html', 'style.css', 'js']) fs.cpSync(path.resolve(__dirname, '..', f), path.join(dir, f), { recursive: true });
    await page.setViewportSize({ width: 900, height: 900 });
    await page.goto('file://' + path.join(dir, 'index.html') + '#');
    await page.waitForTimeout(150);
    check(await page.isVisible('.preview-badge'), 'PREVIEW badge on the preview site');
    check((await page.title()).startsWith('PREVIEW'), 'PREVIEW in the tab title');
    await shot('12-preview-badge');
    await page.setViewportSize({ width: 390, height: 844 });
    await shot('13-preview-badge-phone');
  }

  // sound: the test browser has no voices, so fake a Japanese one and record what gets said
  {
    const p2 = await browser.newPage({ viewport: { width: 900, height: 900 } });
    p2.on('pageerror', e => errors.push(e.message));
    await p2.addInitScript(() => {
      window.__said = [];
      const fakeVoice = { name: 'Fake Japanese', lang: 'ja-JP', localService: true };
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
        getVoices: () => [{ name: 'English', lang: 'en-US' }, fakeVoice],
        speak: u => { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 300); }, cancel() {}, addEventListener() {} } });
      window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    });
    await p2.goto(url + '#');
    await p2.evaluate(() => localStorage.clear());
    await p2.reload();
    await p2.click('[data-cards="single"]');
    await p2.goto(url + '#quiz');
    await p2.waitForTimeout(150);
    const data = await p2.evaluate(() => Object.fromEntries(window.__kana.ITEMS.map(i => [i.kana, i.romaji])));
    let k = await p2.textContent('#q-kana');
    await p2.type('#q-input', data[k]);
    await p2.waitForTimeout(50);
    check((await p2.evaluate(() => window.__said)).join() === window_kata(k), 'right answer is spoken (as katakana): ' + k);
    await p2.waitForTimeout(400);
    check(await p2.isVisible('.quiz-card.right'), 'still green while the voice is speaking');
    await p2.waitForTimeout(500);
    check(!(await p2.isVisible('.quiz-card.right')), 'next card once the voice is done');
    k = await p2.textContent('#q-kana');
    await p2.type('#q-input', 'x');
    await p2.waitForTimeout(100);
    check((await p2.evaluate(() => window.__said)).slice(-1)[0] === window_kata(k), 'wrong answer: the right sound is spoken');
    await p2.click('#q-say');
    check((await p2.evaluate(() => window.__said)).length === 3, '"Hear it" says it again');
    if (shots) await p2.screenshot({ path: path.join(shots, '14-sound-wrong.png') });
    await p2.waitForTimeout(1300);
    await p2.click('#q-ok');
    await p2.click('#q-sound');                    // mute
    k = await p2.textContent('#q-kana');
    await p2.type('#q-input', data[k]);
    await p2.waitForTimeout(50);
    check((await p2.evaluate(() => window.__said)).length === 3, 'muted: nothing spoken');
    check(await p2.textContent('#q-sound') === '🔇', 'mute button shows muted');
    await p2.close();
  }
  // without any Japanese voice the button is greyed out and nothing breaks
  await page.goto(url + '#quiz');
  await page.waitForTimeout(150);
  check(await page.locator('#q-sound').isDisabled(), 'no Japanese voice → sound button disabled');
  check(!(await page.isVisible('#q-say')), 'no Japanese voice → no "Hear it" button');

  // word cards (v0.14)
  {
    const p3 = await browser.newPage({ viewport: { width: 900, height: 900 } });
    p3.on('pageerror', e => errors.push(e.message));
    const shot3 = async name => { if (shots) await p3.screenshot({ path: path.join(shots, name + '.png'), fullPage: true }); };
    await p3.goto(url + '#');
    await p3.evaluate(() => localStorage.clear());
    await p3.goto(url + '#quiz');
    await p3.waitForTimeout(150);
    const card = () => p3.evaluate(() => { const c = window.__kana.quiz.card; return { kana: c.items.map(i => i.kana), romaji: c.items.map(i => i.romaji), word: c.word && c.word.text }; });
    let c = await card();
    check(!!c.word && c.kana.length >= 2, 'vowel row gives word cards: ' + c.kana.join(''));
    check(c.kana.every(k => 'あいうえお'.includes(k)), 'word uses only the selected row');
    check((await p3.getAttribute('#q-box', 'class')).includes('word'), 'word card styling');
    await p3.type('#q-input', c.romaji[0]);
    await p3.waitForTimeout(50);
    check(await p3.locator('.q-ch.ok').count() === 1, 'first kana turns green while typing');
    check(await p3.locator('.q-ch.cur').count() === 1, 'next kana is underlined');
    await shot3('16-word-typing');
    await p3.type('#q-input', c.romaji.slice(1).join(''));
    await p3.waitForTimeout(50);
    check(await p3.isVisible('.quiz-card.right'), 'whole word right turns green');
    check((await p3.textContent('#q-reveal')).includes(' '), 'meaning shown after the word');
    await shot3('17-word-right');
    check((await p3.textContent('#q-score')) === '1 / 1', 'a word counts as one card');
    await p3.waitForTimeout(1700);
    // wrong: the first kana right, the second wrong
    c = await card();
    const wrong2 = c.romaji[1] === 'i' ? 'u' : 'i';
    await p3.type('#q-input', c.romaji[0] + wrong2 + c.romaji.slice(2).join(''));
    await p3.waitForTimeout(100);
    check(await p3.isVisible('#q-study'), 'study panel after a wrong word');
    check(await p3.locator('.wb').count() === c.kana.length, 'breakdown shows every kana of the word');
    check(await p3.locator('.wb.bad').count() === 1, 'only the missed kana is marked red');
    check(await p3.locator('.kana-study').count() === 1, 'one study block: only the missed kana');
    check(await p3.locator('.kana-study .mn[data-qpick]').count() === 3, 'no pick yet → three to choose from');
    await shot3('18-word-wrong');
    await p3.click('.kana-study .mn[data-qpick="0"]');
    check(await p3.locator('.kana-study .study-mn').count() === 1, 'picking in a word study works');
    const stats = await p3.evaluate(() => window.__kana.store.stats);
    check(stats[c.kana[1]].wrong === 1, 'missed kana recorded as wrong');
    if (c.kana[0] !== c.kana[1]) check(stats[c.kana[0]].right >= 1 && stats[c.kana[0]].wrong === 0, 'right kana in the same word recorded as right');
    await p3.waitForTimeout(100);
    await p3.click('#q-ok');
    await p3.waitForTimeout(100);
    // "Don't know" after typing part of the word: typed part still counts
    c = await card();
    await p3.type('#q-input', c.romaji[0]);
    await p3.click('#q-skip');
    await p3.waitForTimeout(100);
    check(await p3.locator('.wb.ok').count() >= 1 && await p3.locator('.wb.bad').count() >= 1, "Don't know: typed kana right, the rest wrong");
    await p3.setViewportSize({ width: 390, height: 844 });
    await shot3('19-word-wrong-phone');
    // a long word fits the card
    await p3.goto(url + '#');
    await p3.evaluate(() => { const s = window.__kana.store; s.settings.rows = ['a','k','s','t','n','h','m','y','r','w']; s.settings.scripts = ['hiragana']; });
    await p3.goto(url + '#quiz');
    await p3.waitForTimeout(150);
    await p3.evaluate(() => {
      const q = window.__kana.quiz, B = window.__kana.BY_ID;
      q.card = { items: [...'しんかんせん'].map(k => B[k]), word: { text: 'しんかんせん', nl: 'hogesnelheidstrein', romaji: 'shinkansen', ids: [...'しんかんせん'] } };
      document.getElementById('q-box').style.setProperty('--n', 6);
      document.getElementById('q-kana').innerHTML = q.card.items.map(i => `<span class="q-ch">${i.kana}</span>`).join('');
    });
    const fits = await p3.evaluate(() => document.getElementById('q-kana').getBoundingClientRect().width <= document.getElementById('q-card').getBoundingClientRect().width);
    check(fits, 'six-kana word fits on a phone');
    await p3.type('#q-input', 'shinkansen');
    await p3.waitForTimeout(50);
    check(await p3.isVisible('.quiz-card.right'), 'しんかんせん typed with single n is right');
    await shot3('20-long-word-phone');
    await p3.close();
  }

  // ゛ and ゜ (v0.15)
  {
    const p4 = await browser.newPage({ viewport: { width: 900, height: 900 } });
    p4.on('pageerror', e => errors.push(e.message));
    const shot4 = async name => { if (shots) await p4.screenshot({ path: path.join(shots, name + '.png'), fullPage: true }); };
    await p4.goto(url + '#');
    await p4.evaluate(() => localStorage.clear());
    await p4.reload();
    await p4.waitForTimeout(150);
    check(await p4.locator('#mark-chips .chip').count() === 5, 'five ゛/゜ row chips on home');
    await p4.click('#mark-chips [data-row="g"]');
    await p4.waitForTimeout(100);
    check((await p4.evaluate(() => JSON.parse(localStorage.getItem('kana-practice-v1')).settings.rows)).includes('g'), 'ga row can be selected');
    await p4.goto(url + '#learn/marks');
    await p4.waitForTimeout(150);
    check(await p4.locator('.mark-card').count() === 2, 'learn page explains both marks');
    check(await p4.locator('#screen-learn .cell').count() === 50, '50 kana with marks');
    await shot4('21-marks-learn');
    await p4.goto(url + '#learn/hiragana');
    await p4.waitForTimeout(100);
    check(await p4.locator('#screen-learn .cell:not(.empty)').count() === 46, 'hiragana grid still 46');
    await p4.goto(url + '#kana/' + encodeURIComponent('ぢ'));
    await p4.waitForTimeout(150);
    check((await p4.textContent('.formula')).includes('ち'), 'ぢ card shows ち + ゛');
    check(await p4.isVisible('.mark-note'), 'ぢ has a note');
    check((await p4.textContent('.mark-explain')).includes('Pick one'), 'no pick for ち yet → link to pick one');
    await shot4('22-marks-card');
    await p4.keyboard.press('ArrowRight');
    await p4.waitForTimeout(100);
    check(await p4.textContent('.big-kana') === 'づ', 'arrow moves through the marked kana');
    // quiz: only the ga row, single characters; typing "ka" for が
    await p4.evaluate(() => { const s = window.__kana.store; s.settings.rows = ['g']; s.settings.cards = 'single'; s.picks['か'] = 0; s.pickText['か'] = window.__kana.BY_ID['か'].mnemonics[0].text; });
    await p4.goto(url + '#quiz');
    await p4.waitForTimeout(150);
    const k = await p4.textContent('#q-kana');
    check('がぎぐげご'.includes(k), 'quiz asks the ga row: ' + k);
    if (k === 'が') {
      await p4.type('#q-input', 'ka');
      await p4.waitForTimeout(100);
      check(await p4.isVisible('#q-study .mark-explain') && await p4.locator('.confuse').count() === 1, 'miss on が: rule + か side by side');
      check(await p4.isVisible('#q-study .mark-explain .study-mn'), 'your か mnemonic is shown');
      await shot4('23-marks-quiz-wrong');
    } else {
      await p4.type('#q-input', 'x');
      await p4.waitForTimeout(100);
      check(await p4.isVisible('#q-study .mark-explain'), 'miss on a marked kana shows how it is built');
      await shot4('23-marks-quiz-wrong');
    }
    // words with marks
    await p4.evaluate(() => { const s = window.__kana.store; s.settings.rows = ['a', 'k', 'g', 's', 'z']; s.settings.cards = 'words'; });
    await p4.goto(url + '#');
    await p4.goto(url + '#quiz');
    await p4.waitForTimeout(150);
    await p4.evaluate(() => { const q = window.__kana.quiz; q.recent = ['あ', 'い']; });
    let sawMarkWord = false;
    for (let n = 0; n < 12 && !sawMarkWord; n++) {
      const c = await p4.evaluate(() => { const c = window.__kana.quiz.card; return { ids: c.items.map(i => i.kana), romaji: c.items.map(i => i.romaji).join('') }; });
      sawMarkWord = c.ids.some(x => 'がぎぐげござじずぜぞ'.includes(x));
      await p4.type('#q-input', c.romaji);
      await p4.waitForTimeout(1800);
    }
    check(sawMarkWord, 'words with ゛ show up when those rows are on');
    await p4.close();
  }

  // whispered vowels (v0.16): force the word つき and answer it
  {
    const p5 = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p5.on('pageerror', e => errors.push(e.message));
    await p5.goto(url + '#');
    await p5.evaluate(() => localStorage.clear());
    await p5.evaluate(() => { localStorage.setItem('kana-practice-v1', JSON.stringify({ v: 1, settings: { scripts: ['hiragana'], rows: ['a', 'k', 't'], cards: 'words' } })); });
    await p5.reload();
    await p5.goto(url + '#quiz');
    await p5.waitForTimeout(150);
    const force = word => p5.evaluate(w => {
      const q = window.__kana.quiz, B = window.__kana.BY_ID;
      q.card = { items: [...w].map(k => B[k]), word: { text: w, nl: 'maan', romaji: [...w].map(k => B[k].romaji).join(''), ids: [...w] } };
      document.getElementById('q-kana').innerHTML = q.card.items.map(i => `<span class="q-ch">${i.kana}</span>`).join('');
    }, word);
    await force('つき');
    await p5.type('#q-input', 'tsuki');
    await p5.waitForTimeout(50);
    check((await p5.textContent('#q-whisper')).includes('ts(u)ki'), 'つき shows the whisper tip ts(u)ki');
    if (shots) await p5.screenshot({ path: path.join(shots, '24-whisper.png') });
    await p5.waitForTimeout(1200);
    check(await p5.isVisible('.quiz-card.right'), 'green pause is longer when there is a tip to read');
    await p5.waitForTimeout(1500);
    await force('いけ');
    await p5.type('#q-input', 'ike');
    await p5.waitForTimeout(50);
    check((await p5.textContent('#q-whisper')) === '', 'no tip for いけ');
    await p5.close();
  }

  // combos, っ and ー (v0.17)
  {
    const p6 = await browser.newPage({ viewport: { width: 900, height: 900 } });
    p6.on('pageerror', e => errors.push(e.message));
    const shot6 = async name => { if (shots) await p6.screenshot({ path: path.join(shots, name + '.png'), fullPage: true }); };
    await p6.goto(url + '#');
    await p6.evaluate(() => localStorage.clear());
    await p6.reload();
    await p6.waitForTimeout(150);
    check(await p6.locator('#extra-chips .chip').count() === 3, 'three "combos and more" chips');
    await p6.goto(url + '#learn/more');
    await p6.waitForTimeout(150);
    check(await p6.locator('.mark-card').count() === 3, 'learn page explains combos, っ and ー');
    check(await p6.locator('#screen-learn .cell').count() === 69, '66 combos + っ ッ ー');
    await shot6('25-more-learn');
    await p6.goto(url + '#kana/' + encodeURIComponent('しゃ'));
    await p6.waitForTimeout(150);
    check((await p6.textContent('.formula')).includes('し'), 'しゃ card: し + ゃ');
    check((await p6.textContent('.mark-explain')).includes('sha'), 'しゃ card has the sh note');
    check(await p6.locator('.example').count() >= 1, 'しゃ card shows example words');
    await shot6('26-combo-card');
    await p6.goto(url + '#kana/' + encodeURIComponent('っ'));
    await p6.waitForTimeout(150);
    check(await p6.locator('.example').count() >= 3, 'っ card shows example words');
    await shot6('27-sokuon-card');
    // quiz: words mode, force がっこう and forget the っ
    await p6.evaluate(() => { const s = window.__kana.store; s.settings.rows = ['a', 'k', 'sokuon']; s.settings.cards = 'words'; });
    await p6.goto(url + '#quiz');
    await p6.waitForTimeout(150);
    const pool = await p6.evaluate(() => window.__kana.quiz.pool);
    check(pool.includes('っ'), 'っ is in the pool when selected (words mode)');
    await p6.evaluate(() => {
      const q = window.__kana.quiz, B = window.__kana.BY_ID;
      const items = window.resolveWord(window.splitWord('がっこう'), B);
      q.card = { items, word: { text: 'がっこう', nl: 'school', romaji: 'gakkou', ids: window.splitWord('がっこう'), items } };
      document.getElementById('q-box').style.setProperty('--n', 4);
      document.getElementById('q-kana').innerHTML = items.map(i => `<span class="q-ch">${i.kana}</span>`).join('');
    });
    await p6.type('#q-input', 'gakou');
    await p6.waitForTimeout(100);
    check(await p6.isVisible('#q-study'), 'forgetting っ is a miss');
    check(await p6.locator('.wb.bad').count() === 1, 'only っ is red');
    check((await p6.textContent('#q-study .mark-explain')).includes('gakkou'), 'study explains っ in this word');
    await shot6('28-sokuon-miss');
    await p6.click('#q-ok', { delay: 1300 }).catch(() => {});
    // combos in single-character mode
    await p6.evaluate(() => { const s = window.__kana.store; s.settings.rows = ['k', 'yoon', 'sokuon']; s.settings.cards = 'single'; });
    await p6.goto(url + '#');
    await p6.goto(url + '#quiz');
    await p6.waitForTimeout(150);
    const pool2 = await p6.evaluate(() => window.__kana.quiz.pool);
    check(pool2.includes('きゃ') && !pool2.includes('しゃ') && !pool2.includes('っ'), 'single mode: きゃ yes (k-row on), しゃ no, っ no');
    await p6.close();
  }

  // vocabulary (v0.18)
  {
    const p7 = await browser.newPage({ viewport: { width: 900, height: 900 } });
    p7.on('pageerror', e => errors.push(e.message));
    const shot7 = async name => { if (shots) await p7.screenshot({ path: path.join(shots, name + '.png'), fullPage: true }); };
    await p7.goto(url + '#');
    await p7.evaluate(() => localStorage.clear());
    await p7.reload();
    await p7.click('[data-nav="vocab"]');
    await p7.waitForTimeout(150);
    check(await p7.isVisible('#screen-vocab'), 'Vocab screen opens from the nav');
    check(await p7.locator('.vocab-row').count() >= 100, 'word list shows 100+ words');
    await p7.click('#v-new [data-n="5"]');
    check((await p7.textContent('#v-start')).includes('5 new'), 'start button: 5 new');
    await shot7('29-vocab-home');
    await p7.click('#v-start');
    await p7.waitForTimeout(150);
    const W = await p7.evaluate(() => Object.fromEntries(window.Vocab.words.map(w => [w.text, w.romaji])));
    let intros = 0, tests = 0, missedOne = false, shotTest = false;
    for (let n = 0; n < 40; n++) {
      const sess = await p7.evaluate(() => { const v = window.Vocab.session; return v && { phase: v.phase, w: v.current && v.current.w }; });
      if (!sess || sess.phase === 'done') break;
      if (sess.phase === 'intro') {
        intros++;
        if (intros === 1) await shot7('30-vocab-intro');
        await p7.click('#v-ok');
      } else if (sess.phase === 'read') {
        tests++;
        await p7.type('#v-input', W[sess.w]);
        await p7.waitForTimeout(50);
        check((await p7.evaluate(() => window.Vocab.session.phase)) === 'meaning', 'typing the reading moves on to "what does it mean?"');
        await p7.keyboard.press('Space');
        await p7.waitForTimeout(50);
        if (!shotTest) { await shot7('31-vocab-meaning'); shotTest = true; }
        if (!missedOne) {
          missedOne = true;
          await p7.keyboard.press('1');
          await p7.waitForTimeout(50);
          check(await p7.isVisible('.v-test.wrong'), "didn't know → red, study the mnemonic");
          await shot7('32-vocab-missed');
          await p7.waitForTimeout(1300);
          await p7.click('#v-ok');
        } else await p7.keyboard.press('2');
      }
      await p7.waitForTimeout(60);
    }
    check(intros === 5, '5 intro cards: ' + intros);
    check(tests === 6, '5 tests + 1 retry of the missed word: ' + tests);
    check(await p7.isVisible('#v-more'), 'session done, offer more new words');
    await shot7('33-vocab-done');
    const states = await p7.evaluate(() => window.__kana.store.vocab);
    check(Object.keys(states).length === 5 && Object.values(states).every(s => s.box === 0), 'all 5 words learned, due tomorrow');
    // reading slip: comes back once more
    await p7.goto(url + '#vocab');
    await p7.waitForTimeout(100);
    check((await p7.textContent('.vocab-stats')).includes('5'), 'overview counts 5 learned');
    await p7.goto(url + '#vocab/w/' + encodeURIComponent('ねこ'));
    await p7.waitForTimeout(100);
    check((await p7.textContent('.v-mn')).includes('NEK'), 'word page shows the keyword mnemonic');
    await p7.fill('#v-own', 'mijn eigen kat');
    await p7.dispatchEvent('#v-own', 'input');
    check((await p7.evaluate(() => window.__kana.store.vocabOwn['ねこ'])) === 'mijn eigen kat', 'own mnemonic saved');
    await shot7('34-vocab-word');
    await p7.setViewportSize({ width: 390, height: 844 });
    await p7.goto(url + '#vocab');
    await p7.waitForTimeout(100);
    await shot7('35-vocab-home-phone');
    await p7.close();
  }

  // kanji (v0.19)
  {
    const p8 = await browser.newPage({ viewport: { width: 900, height: 900 } });
    p8.on('pageerror', e => errors.push(e.message));
    const shot8 = async name => { if (shots) await p8.screenshot({ path: path.join(shots, name + '.png'), fullPage: true }); };
    await p8.goto(url + '#');
    await p8.evaluate(() => localStorage.clear());
    await p8.reload();
    await p8.click('[data-nav="kanji"]');
    await p8.waitForTimeout(150);
    check(await p8.locator('.k-cell').count() >= 70, 'kanji overview lists 70+ kanji');
    check((await p8.textContent('.done-msg')).includes('No kanji unlocked'), 'nothing unlocked before learning Vocab words');
    // learn five vocab words → their kanji unlock
    await p8.evaluate(() => {
      const st = window.__kana.store;
      for (const w of ['やま', 'かわ', 'ひと', 'いち', 'せんせい']) st.vocab[w] = { box: 0, due: '2099-01-01', right: 1, wrong: 0, lapses: 0 };
    });
    await p8.goto(url + '#kanji/x');
    await p8.goto(url + '#kanji');
    await p8.waitForTimeout(100);
    check((await p8.textContent('#k-start')).includes('5 new'), 'five kanji ready (山 川 人 一 + 先 or 生)');
    check(await p8.locator('.k-cell.locked').count() >= 60, 'the rest stays locked');
    await shot8('36-kanji-home');
    await p8.click('#k-start');
    await p8.waitForTimeout(150);
    let intros = 0, tests = 0, missed = false;
    for (let n = 0; n < 30; n++) {
      const s = await p8.evaluate(() => { const k = window.Kanji.session; return k && { phase: k.phase, w: k.w && k.w.romaji }; });
      if (!s || s.phase === 'done') break;
      if (s.phase === 'intro') { intros++; if (intros === 1) await shot8('37-kanji-intro'); await p8.click('#k-ok'); }
      else if (s.phase === 'read') {
        tests++;
        if (!missed) {
          missed = true;
          await p8.type('#k-input', 'x');
          await p8.click('#k-skip');
          await p8.waitForTimeout(80);
          check(await p8.isVisible('.k-test.wrong'), 'wrong reading → red + story');
          await shot8('38-kanji-wrong');
          await p8.waitForTimeout(1300);
          await p8.click('#k-ok');
        } else {
          await p8.type('#k-input', s.w);
          await p8.waitForTimeout(80);
          if (tests === 2) { check(await p8.isVisible('.k-test.right'), 'right reading → green'); await shot8('39-kanji-right'); }
          await p8.waitForTimeout(1600);
        }
      } else await p8.waitForTimeout(300);
      await p8.waitForTimeout(60);
    }
    check(intros === 5 && tests === 6, `5 intros, 5 tests + 1 retry: ${intros}/${tests}`);
    const kst = await p8.evaluate(() => window.__kana.store.kanji);
    check(Object.values(kst).filter(s => s.box === 0).length === 5, 'five kanji learned, due tomorrow');
    await p8.goto(url + '#kanji/k/' + encodeURIComponent('男'));
    await p8.waitForTimeout(100);
    check((await p8.textContent('.k-parts')).includes('kracht'), '男 card shows its parts');
    check(await p8.isVisible('.badge.locked'), '男 is still locked');
    await shot8('40-kanji-card');
    await p8.setViewportSize({ width: 390, height: 844 });
    await p8.goto(url + '#kanji/k/' + encodeURIComponent('山'));
    await p8.waitForTimeout(100);
    await shot8('41-kanji-card-phone');
    for (const h of ['#', '#vocab', '#kanji', '#learn/more']) {
      await p8.goto(url + h);
      await p8.waitForTimeout(100);
      await p8.evaluate(() => { if (!document.querySelector('.preview-badge')) document.querySelector('.brand').insertAdjacentHTML('afterend', '<span class="preview-badge">PREVIEW</span>'); });
      check(await p8.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `no sideways scrolling on a phone: ${h}`);
    }
    await p8.close();
  }

  await browser.close();
  if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
  console.log('smoke test passed');
})();
