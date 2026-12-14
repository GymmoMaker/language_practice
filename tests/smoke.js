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

  await browser.close();
  if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
  console.log('smoke test passed');
})();
