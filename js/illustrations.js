// Pictures for the mnemonics, drawn ON TOP of the kana outline (js/kana-glyphs.js).
// Key: kana + option number ("あ0" = first mnemonic of あ). Value: SVG drawn in the glyph's
// 1000x1000 box (see the grid from `node tools/sheet.js OUT.png "あいう" grid`); it may go a little
// outside the box, the renderer leaves a margin.
// If you rewrite or reorder a mnemonic in kana-data.js, update its picture here too.
(function () {
  const C = { red: '#e0533d', orange: '#f29c38', yellow: '#f2c230', green: '#4f9e57', blue: '#3f84c8',
    pink: '#ee8fb0', gray: '#9a948e', brown: '#9a6b45', skin: '#f3c9a5', sky: '#bfe0f5' };

  // ---- small drawing helpers (all return SVG text) ----
  const bubble = (x, y, text, size = 80, tail = 'bl') => {
    const w = text.length * size * 0.58 + size * 0.9, h = size * 1.5;
    const tx = tail === 'bl' ? x + w * 0.2 : x + w * 0.8;
    return `<g class="ill-bubble"><path d="M${tx - 25} ${y + h - 4} L${tail === 'bl' ? tx - 60 : tx + 60} ${y + h + 55} L${tx + 25} ${y + h - 4}" fill="#fff" stroke="#2b2622" stroke-width="8" stroke-linejoin="round"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#fff" stroke="#2b2622" stroke-width="8"/>
      <rect x="${tx - 22}" y="${y + h - 14}" width="44" height="16" fill="#fff"/>
      <text x="${x + w / 2}" y="${y + h * 0.68}" font-size="${size}" font-weight="800" text-anchor="middle" font-family="system-ui, sans-serif" fill="#2b2622">${text}</text></g>`;
  };
  const label = (x, y, text, color = C.blue, size = 54) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" font-family="system-ui, sans-serif" fill="${color}" stroke="#fff" stroke-width="14" paint-order="stroke">${text}</text>`;
  const dot = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  const eye = (x, y, r = 22) => dot(x, y, r, '#fff', 'stroke="#2b2622" stroke-width="6"') + dot(x + r * 0.25, y + r * 0.15, r * 0.5, '#2b2622');
  const motion = (x, y, len = 90, angle = 0, n = 3, color = C.gray) => {
    let s = '';
    for (let i = 0; i < n; i++) s += `<line x1="0" y1="${i * 34}" x2="${len - i * 18}" y2="${i * 34}" stroke="${color}" stroke-width="12" stroke-linecap="round"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${angle})">${s}</g>`;
  };
  const fly = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="-28" cy="-30" rx="30" ry="18" fill="${C.sky}" stroke="#2b2622" stroke-width="5" transform="rotate(-30 -28 -30)"/>
    <ellipse cx="28" cy="-30" rx="30" ry="18" fill="${C.sky}" stroke="#2b2622" stroke-width="5" transform="rotate(30 28 -30)"/>
    <ellipse cx="0" cy="0" rx="26" ry="20" fill="#2b2622"/>${dot(-12, -4, 6, '#fff')}${dot(12, -4, 6, '#fff')}</g>`;
  const mouse = (x, y, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M-60 20 Q-120 30 -150 -10" fill="none" stroke="${C.pink}" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="65" ry="42" fill="${C.gray}"/>${dot(45, -38, 22, C.gray)}${dot(45, -38, 12, C.pink)}
    ${dot(58, -8, 7, '#2b2622')}${dot(68, 12, 8, C.pink)}</g>`;
  const head = (x, y, r = 55, fill = C.skin) => dot(x, y, r, fill, 'stroke="#2b2622" stroke-width="7"') + dot(x - r * 0.35, y - r * 0.1, r * 0.12, '#2b2622') + dot(x + r * 0.35, y - r * 0.1, r * 0.12, '#2b2622');

  const I = {};

  // ===== あ a =====
  // 0: achtbaan-looping
  I['あ0'] = `
    <g transform="translate(330 905) rotate(15)"><rect x="-55" y="-40" width="110" height="65" rx="16" fill="${C.red}" stroke="#2b2622" stroke-width="6"/>
      ${dot(-30, 30, 16, '#2b2622')}${dot(30, 30, 16, '#2b2622')}${head(0, -70, 34)}
      <path d="M-30 -85 L-55 -140 M30 -85 L55 -140" stroke="#2b2622" stroke-width="10" stroke-linecap="round"/></g>
    ${bubble(560, 20, 'Aaah!', 88)}`;
  // 1: appel
  I['あ1'] = `
    <path d="M520 360 C330 300 90 420 110 650 C130 860 330 990 520 930 C710 990 930 860 940 640 C950 420 720 300 520 360Z" fill="${C.red}" opacity=".28"/>|||
    <path d="M500 150 C600 60 760 70 820 120 C730 200 600 210 500 150Z" fill="${C.green}" stroke="#2b2622" stroke-width="6"/>
    ${label(520, 1000, 'appel', C.red)}`;
  // 2: vs お: geen stip
  I['あ2'] = `
    <circle cx="870" cy="300" r="70" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="22 16"/>
    <path d="M830 260 L910 340 M910 260 L830 340" stroke="${C.red}" stroke-width="12" stroke-linecap="round"/>
    ${label(860, 440, 'geen stip', C.red, 57)}`;

  // ===== い i =====
  // 0: twee rietjes in een glas
  I['い0'] = `
    <path d="M60 470 L130 1000 L940 1000 L1000 470Z" fill="${C.sky}" opacity=".55"/>|||
    <path d="M60 470 L130 1000 L940 1000 L1000 470" fill="none" stroke="${C.blue}" stroke-width="12" stroke-linejoin="round"/>
    <path d="M85 640 Q300 600 520 640 T975 640" fill="none" stroke="${C.blue}" stroke-width="8" opacity=".6"/>
    ${dot(300, 820, 22, '#fff', 'opacity=".8"')}${dot(700, 900, 16, '#fff', 'opacity=".8"')}`;
  // 1: muisje piept ie-ie
  I['い1'] = `${mouse(620, 900, 1.05)}${bubble(560, 520, 'ie-ie!', 72, 'bl')}`;
  // 2: op je tenen, Iiiek!
  I['い2'] = `
    ${head(450, 80, 62)}
    <path d="M450 142 L450 230 M450 230 L260 200 M450 230 L760 210 M330 120 L230 30 M570 120 L680 30" stroke="#2b2622" stroke-width="12" stroke-linecap="round" fill="none"/>
    ${mouse(560, 960, 0.8, true)}${bubble(640, 0, 'Iiiek!', 76)}`;

  // ===== う u =====
  // 0: oor met een vlieg
  I['う0'] = `
    <path d="M330 470 C520 420 640 520 600 640 C570 720 470 740 460 820" fill="none" stroke="${C.pink}" stroke-width="22" stroke-linecap="round"/>
    ${fly(520, 40, 1.1)}${bubble(30, 610, 'Oe!', 76)}`;
  // 1: buikpijn met hoedje
  I['う1'] = `
    <path d="M250 175 L760 175 L700 60 L330 60Z" fill="${C.brown}" stroke="#2b2622" stroke-width="7"/>
    ${head(120, 360, 58)}
    <path d="M90 405 Q120 380 150 405" fill="none" stroke="#2b2622" stroke-width="6"/>
    <path d="M520 560 l40 -30 l20 40 l40 -30 M500 700 l40 -30 l20 40 l40 -30" fill="none" stroke="${C.red}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    ${bubble(40, 700, 'Oeh…', 72)}`;
  // 2: liggende U met accent
  I['う2'] = `
    <text x="0" y="0" font-size="820" font-weight="300" font-family="system-ui, sans-serif" fill="${C.blue}" opacity=".22" transform="translate(860 780) rotate(-90)">U</text>|||
    ${label(520, 330, 'accent', C.blue, 55)}`;

  // ===== え e =====
  // 0: eend met kuifje
  I['え0'] = `
    <path d="M720 330 L860 300 L790 410Z" fill="${C.orange}" stroke="#2b2622" stroke-width="6" stroke-linejoin="round"/>
    ${eye(600, 300, 26)}
    <path d="M60 960 l70 -40 l10 60 M100 980 l40 -60" fill="${C.orange}" stroke="${C.orange}" stroke-width="20" stroke-linecap="round"/>
    <path d="M870 860 l80 -10 l-10 60 M880 900 l60 -40" stroke="${C.orange}" stroke-width="20" stroke-linecap="round"/>
    ${bubble(20, 380, 'Eh!', 76)}`;
  // 1: ballerina met kroontje
  I['え1'] = `
    <path d="M300 200 L300 60 L400 140 L505 30 L610 140 L710 60 L710 200Z" fill="${C.yellow}" stroke="#2b2622" stroke-width="7" stroke-linejoin="round" opacity=".9"/>
    <path d="M340 620 Q520 520 700 640 Q520 740 340 620Z" fill="${C.pink}" opacity=".75" stroke="#2b2622" stroke-width="5"/>
    ${motion(930, 700, 90, 70, 3, C.pink)}${bubble(-20, 380, 'Eh voilà!', 62)}`;
  // 2: ezel met oor omhoog
  I['え2'] = `
    <ellipse cx="505" cy="170" rx="250" ry="110" fill="${C.gray}" opacity=".45"/>|||
    ${eye(620, 300, 24)}${motion(-20, 760, 100, -50, 3)}${bubble(560, 440, 'Ieh-aah!', 62)}`;

  // ===== お o =====
  // 0: golfer slaat de bal weg
  I['お0'] = `
    ${head(390, 20, 55)}
    <path d="M560 260 Q650 160 760 230" fill="none" stroke="${C.gray}" stroke-width="12" stroke-dasharray="4 30" stroke-linecap="round"/>
    <path d="M1000 380 L1000 120 L1080 160 L1000 200" fill="${C.red}" stroke="#2b2622" stroke-width="6"/>
    ${bubble(-40, 520, 'Oooh!', 69)}`;
  // 1: vs あ: een stip die wegvliegt
  I['お1'] = `${motion(470, 370, 150, -35, 3, C.red)}${label(860, 470, 'extra stip!', C.red, 55)}${bubble(560, 560, 'Oh!', 72)}`;
  // 2: olifant
  I['お2'] = `
    <ellipse cx="200" cy="200" rx="120" ry="150" fill="${C.gray}" opacity=".55" stroke="#2b2622" stroke-width="5"/>
    <path d="M150 560 C80 680 120 900 330 900 C560 900 780 900 800 680 C810 560 650 430 440 450Z" fill="${C.gray}" opacity=".35"/>|||
    ${eye(500, 120, 22)}
    ${fly(860, 290, 0.95)}`;

  window.KANA_ILLUSTRATIONS = I;

  // Full SVG for one picture: the kana outline with the drawing on top. Anything before "|||"
  // in a picture is drawn BEHIND the kana (fills, backgrounds), the rest in front.
  window.illustrationSVG = function (kana, i) {
    const pic = I[kana + i], glyph = window.KANA_GLYPHS && window.KANA_GLYPHS[kana];
    if (!pic || !glyph) return '';
    const [back, front] = pic.includes('|||') ? pic.split('|||') : ['', pic];
    return `<svg class="ill" viewBox="0 0 1000 1000" role="img" aria-hidden="true">
      <g transform="translate(80 80) scale(0.84)">${back}<path d="${glyph}" class="ill-glyph"/>${front}</g></svg>`;
  };
})();
