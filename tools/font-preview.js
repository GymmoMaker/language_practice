// Screenshots with the REAL quiz fonts, for when the machine running this can't reach Google Fonts.
// It serves the same fonts from the npm "@fontsource" packages instead.
//
//   mkdir /tmp/fontsrc && cd /tmp/fontsrc && npm i @fontsource/klee-one @fontsource/noto-sans-jp …  (one per font in js/fonts.js)
//   node tools/font-preview.js OUT_DIR /tmp/fontsrc/node_modules
//
// Makes: a sheet of every kana in every font (fonts-sheet.png), the learn page "in the wild" row,
// and a few quiz cards in "Lots of variety" mode.
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const [out, nm] = process.argv.slice(2);
if (!out || !nm) { console.log('usage: node tools/font-preview.js OUT_DIR FONTSOURCE_NODE_MODULES'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const slug = family => family.toLowerCase().replace(/ /g, '-');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
  const missing = [];
  await page.route(/fonts\.googleapis\.com\/css2/, route => {
    const family = new URL(route.request().url()).searchParams.get('family').split(':')[0];
    const dir = path.join(nm, '@fontsource', slug(family));
    const weight = family === 'Klee One' ? '600' : '400';
    const file = path.join(dir, `${weight}.css`);
    if (!fs.existsSync(file)) { missing.push(family); return route.fulfill({ status: 404, body: '' }); }
    const css = fs.readFileSync(file, 'utf8').replace(/url\(\.\/files\//g, `url(https://fontsrc.local/${slug(family)}/files/`);
    route.fulfill({ status: 200, contentType: 'text/css', body: css });
  });
  await page.route(/fontsrc\.local/, route => {
    const p = new URL(route.request().url()).pathname.split('/').filter(Boolean);
    route.fulfill({ status: 200, body: fs.readFileSync(path.join(nm, '@fontsource', ...p)) });
  });
  await page.route(/fonts\.gstatic\.com/, route => route.abort());

  const url = 'file://' + path.resolve(__dirname, '..', 'index.html');
  await page.goto(url + '#');
  await page.evaluate(() => localStorage.clear());
  await page.goto(url + '#kana/' + encodeURIComponent('さ'));
  await page.waitForFunction(() => window.Fonts.available().length > 1, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(800);
  const ready = await page.evaluate(() => window.Fonts.available().map(f => f.family));
  console.log(`${ready.length} fonts ready:`, ready.join(', '));
  if (missing.length) console.log('no npm package found for:', missing.join(', '));
  await page.screenshot({ path: path.join(out, 'learn-wild.png'), fullPage: true });

  // every kana × every font
  await page.evaluate(() => {
    const kana = window.__kana.ITEMS.map(i => i.kana);
    document.body.innerHTML = `<table style="border-collapse:collapse;font-size:26px">${window.Fonts.available().map(f =>
      `<tr><td style="font:11px sans-serif;padding-right:8px;white-space:nowrap">${f.family}</td>${kana.map(k =>
        `<td style='font-family:${window.Fonts.css(f)};padding:0 1px'>${k}</td>`).join('')}</tr>`).join('')}</table>`;
    document.body.style.width = 'max-content';
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, 'fonts-sheet.png'), fullPage: true });

  // quiz cards with lots of variety
  await page.goto(url + '#');
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('kana-practice-v1')) || { settings: {} };
    s.settings.fonts = 'lots'; s.settings.rows = ['a', 'k', 's']; s.settings.sound = false;
    localStorage.setItem('kana-practice-v1', JSON.stringify(s));
  });
  await page.reload();
  await page.waitForTimeout(300);
  await page.click('#start');
  await page.waitForFunction(() => window.Fonts.available().length > 1, null, { timeout: 30000 }).catch(() => {});
  for (let n = 0; n < 6; n++) {
    await page.click('#q-skip');
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(out, `quiz-${n}.png`) });
    await page.waitForTimeout(1300);
    await page.click('#q-ok');
    await page.waitForTimeout(150);
  }
  await browser.close();
})();
