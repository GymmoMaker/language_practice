// Renders kana (with their illustrations, if any) on a grid to a PNG, for checking placement.
// Run: node tools/sheet.js OUT.png "あいうえお" [grid]   (needs Playwright)
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const [out, chars, grid] = process.argv.slice(2);
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  await page.goto('file://' + root + '/index.html');
  await page.waitForTimeout(200);
  const html = await page.evaluate(([chars, grid]) => {
    const g = window.KANA_GLYPHS, ill = window.KANA_ILLUSTRATIONS || {};
    const gridLines = grid ? Array.from({ length: 9 }, (_, i) => (i + 1) * 100).map(v =>
      `<line x1="${v}" y1="0" x2="${v}" y2="1000" stroke="#4af" stroke-width="2" opacity=".4"/><line x1="0" y1="${v}" x2="1000" y2="${v}" stroke="#4af" stroke-width="2" opacity=".4"/><text x="${v + 4}" y="24" font-size="22" fill="#4af">${v}</text><text x="4" y="${v - 4}" font-size="22" fill="#4af">${v}</text>`).join('') : '';
    let cells = '';
    for (const k of [...chars]) {
      const n = Math.max(1, [0, 1, 2].filter(i => ill[k + i]).length);
      for (let i = 0; i < 3; i++) {
        if (!ill[k + i] && i > 0) continue;
        cells += `<div style="display:inline-block;margin:6px;text-align:center;font:14px sans-serif">
          <svg viewBox="0 0 1000 1000" width="250" height="250" style="background:#fff;border:1px solid #ddd">
          <g transform="translate(80 80) scale(0.84)">${gridLines}${(ill[k + i] || '').includes('|||') ? ill[k + i].split('|||')[0] : ''}<path d="${g[k]}" fill="#2b2622"/>${(ill[k + i] || '').includes('|||') ? ill[k + i].split('|||')[1] : (ill[k + i] || '')}</g></svg><br>${k} ${i}</div>`;
      }
    }
    return cells;
  }, [chars, grid === 'grid']);
  await page.setContent(`<body style="margin:0;background:#f4f1ec">${html}</body>`);
  await page.screenshot({ path: out, fullPage: true });
  await browser.close();
})();
