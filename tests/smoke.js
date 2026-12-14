// Opens the page in a real browser, picks mnemonics, answers right and wrong in the quiz.
// Run from the repository root: node tests/smoke.js [SCREENSHOT_DIR]   (needs Playwright + Chromium)
const path = require('path');
const { chromium } = require('playwright');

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

  await browser.close();
  if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
  console.log('smoke test passed');
})();
