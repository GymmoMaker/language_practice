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

  const bird = (x, y, s = 1, color = '#2b2622', flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <ellipse cx="0" cy="0" rx="70" ry="48" fill="${color}"/>${dot(55, -45, 38, color)}
    <path d="M85 -50 L130 -38 L85 -28Z" fill="${C.orange}"/>${dot(65, -52, 9, '#fff')}${dot(67, -52, 4, '#2b2622')}
    <path d="M-60 -10 L-120 -40 L-100 10Z" fill="${color}"/>
    <path d="M-10 45 L-15 80 M20 45 L25 80" stroke="${C.orange}" stroke-width="8" stroke-linecap="round"/></g>`;
  const sparkle = (x, y, r = 30, color = C.yellow) => `<path d="M${x} ${y - r} L${x + r * 0.25} ${y - r * 0.25} L${x + r} ${y} L${x + r * 0.25} ${y + r * 0.25} L${x} ${y + r} L${x - r * 0.25} ${y + r * 0.25} L${x - r} ${y} L${x - r * 0.25} ${y - r * 0.25}Z" fill="${color}"/>`;
  const line = (d, color = '#2b2622', w = 10, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const blob = (d, color, op = 0.35) => `<path d="${d}" fill="${color}" opacity="${op}"/>`;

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

  // ===== か ka =====
  I['か0'] = `
    ${line('M586 290 L586 340', '#2b2622', 8)}
    <path d="M500 340 L586 310 L672 340 L700 560 L472 560Z" fill="${C.blue}" stroke="#2b2622" stroke-width="7" stroke-linejoin="round" opacity=".9"/>
    ${line('M586 340 L586 560', '#2b2622', 5)}
    ${motion(990, 520, 90, 100, 3)}${label(820, 990, 'valt!', C.red)}`;
  I['か1'] = `
    <g transform="translate(840 400) rotate(68)"><rect x="-230" y="-50" width="460" height="100" rx="10" fill="${C.brown}" opacity=".55" stroke="#2b2622" stroke-width="6"/>
      ${line('M-30 -50 L0 0 L-20 50', '#2b2622', 7)}</g>|||
    ${dot(586, 300, 50, C.skin, 'stroke="#2b2622" stroke-width="7"')}
    ${motion(560, 140, 90, -20, 3, C.red)}${bubble(-40, 420, 'KA!', 84)}`;
  I['か2'] = `
    ${bird(380, 200, 1.15)}
    ${line('M1000 200 q30 40 0 80 M1050 170 q50 70 0 140', C.gray, 10)}
    ${bubble(640, -60, 'Kaa!', 74, 'bl')}`;

  // ===== き ki =====
  I['き0'] = `
    <circle cx="460" cy="800" r="150" fill="${C.brown}" opacity=".45"/>
    <circle cx="460" cy="800" r="95" fill="${C.green}" opacity=".45"/>|||
    <ellipse cx="80" cy="320" rx="70" ry="34" fill="${C.green}" transform="rotate(-20 80 320)"/>
    <ellipse cx="930" cy="430" rx="70" ry="34" fill="${C.green}" transform="rotate(20 930 430)"/>
    ${label(460, 1010, 'kiwi', C.brown)}`;
  I['き1'] = `
    ${dot(570, 110, 70, '#2b2622')}${line('M560 45 Q520 -40 600 -60', '#2b2622', 12)}
    <path d="M630 100 L710 115 L630 135Z" fill="${C.orange}"/>${dot(595, 95, 13, '#fff')}${dot(598, 95, 6, '#2b2622')}
    ${line('M120 250 L120 620 M880 220 L880 620', C.brown, 16)}`;
  I['き2'] = `
    <rect x="130" y="400" width="760" height="130" rx="60" fill="${C.yellow}" opacity=".5" transform="rotate(-4 510 465)"/>|||
    ${label(860, 600, '+1 streep', C.red, 58)}`;

  // ===== く ku =====
  I['く0'] = `
    <circle cx="760" cy="540" r="230" fill="${C.brown}" opacity=".35"/>|||
    ${eye(800, 430, 34)}${line('M690 300 Q760 200 860 240', C.brown, 18)}
    ${bubble(-20, 40, 'koe-koek!', 60)}`;
  I['く1'] = `
    <ellipse cx="840" cy="560" rx="200" ry="240" fill="#fff" stroke="#2b2622" stroke-width="8"/>
    ${blob('M760 380 q60 -40 110 10 q-10 70 -80 60z', '#2b2622', 1)}
    <ellipse cx="840" cy="720" rx="120" ry="70" fill="${C.pink}" stroke="#2b2622" stroke-width="6"/>
    ${dot(800, 720, 14, '#2b2622')}${dot(880, 720, 14, '#2b2622')}${eye(780, 520, 26)}${eye(900, 520, 26)}
    ${label(400, 1010, 'hoorn', C.brown)}`;
  I['く2'] = `
    <path d="M260 540 L700 260 A440 440 0 1 0 700 820 Z" fill="${C.yellow}" opacity=".75"/>|||
    ${dot(330, 330, 30, '#2b2622')}${dot(860, 540, 30, C.orange)}${dot(990, 540, 30, C.orange)}`;

  // ===== け ke =====
  I['け0'] = `
    ${head(671, 60, 70)}<path d="M590 20 L752 20 L730 -40 L612 -40Z" fill="${C.brown}" stroke="#2b2622" stroke-width="6"/>
    <path d="M800 470 L860 450 L930 470 L940 640 L790 640Z" fill="${C.green}" stroke="#2b2622" stroke-width="6" opacity=".9"/>
    ${line('M860 280 L860 450', '#2b2622', 6)}`;
  I['け1'] = `
    <path d="M671 120 C600 120 600 260 630 330 C540 450 560 700 671 760 C780 700 800 450 712 330 C742 260 742 120 671 120Z" fill="#fff" stroke="${C.red}" stroke-width="10" opacity=".9"/>|||
    <circle cx="300" cy="880" r="95" fill="#2b2622"/>${dot(270, 850, 14, '#fff')}${dot(320, 840, 14, '#fff')}${dot(300, 890, 14, '#fff')}
    ${motion(80, 860, 80, 0, 3)}`;
  I['け2'] = `
    <path d="M70 90 L135 0 L200 90" fill="${C.brown}" opacity=".8"/>
    ${[420, 510, 600, 690, 780].map(x => `<ellipse cx="${x}" cy="290" rx="40" ry="24" fill="none" stroke="${C.gray}" stroke-width="12"/>`).join('')}
    <rect x="850" y="380" width="150" height="130" rx="20" fill="${C.yellow}" stroke="#2b2622" stroke-width="7"/>
    ${line('M880 380 L880 330 Q925 270 970 330 L970 380', '#2b2622', 14)}${dot(925, 445, 16, '#2b2622')}`;

  // ===== こ ko =====
  I['こ0'] = `
    ${line('M-60 140 L1060 180 M-60 870 L1060 880', C.gray, 6)}
    ${bird(460, 90, 0.8, C.green)}${bird(560, 790, 0.8, C.green, true)}
    <path d="M555 40 L620 -30 M455 740 L380 680" stroke="${C.pink}" stroke-width="10" stroke-linecap="round"/>`;
  I['こ1'] = `
    <rect x="180" y="80" width="660" height="170" rx="80" fill="${C.blue}" opacity=".3" stroke="${C.blue}" stroke-width="8"/>
    <rect x="120" y="760" width="780" height="190" rx="90" fill="${C.red}" opacity=".25" stroke="${C.red}" stroke-width="8"/>|||
    <path d="M840 140 L940 165 L840 190Z" fill="${C.yellow}" stroke="#2b2622" stroke-width="5"/>`;
  I['こ2'] = `
    <rect x="40" y="10" width="940" height="1000" rx="40" fill="none" stroke="${C.gray}" stroke-width="10" opacity=".6"/>
    ${[260, 520, 780].map(y => line(`M60 ${y} L960 ${y}`, C.gray, 6, 'opacity=".5"')).join('')}
    <rect x="200" y="100" width="610" height="140" rx="60" fill="${C.orange}" opacity=".45"/>
    <rect x="140" y="760" width="760" height="170" rx="70" fill="${C.red}" opacity=".35"/>|||
    <path d="M400 760 q20 -70 50 -20 q20 -60 50 0" fill="${C.orange}" opacity=".9"/>${sparkle(700, 60, 30, C.orange)}`;

  // ===== さ sa =====
  I['さ0'] = `
    ${dot(570, 110, 55, C.green)}${eye(590, 95, 18)}
    ${[260, 400, 520].map(t => { const x = 567 + (781 - 567) * t / 600, y = 162 + (614 - 162) * t / 600; return line(`M${x} ${y} l70 -30 M${x} ${y} l-70 30`, C.green, 14); }).join('')}
    <path d="M190 600 Q350 520 560 680" fill="none" stroke="${C.green}" stroke-width="18" stroke-linecap="round" opacity=".7"/>`;
  I['さ1'] = `
    <path d="M60 780 C40 640 260 600 420 640 C600 600 860 660 860 800 C900 960 700 1010 460 1000 C220 1010 70 940 60 780Z" fill="${C.gray}" opacity=".45"/>|||
    <ellipse cx="625" cy="200" rx="90" ry="40" fill="${C.yellow}" stroke="#2b2622" stroke-width="7" transform="rotate(30 625 200)"/>
    ${sparkle(720, 420, 34, C.sky)}`;
  I['さ2'] = `
    ${line('M150 420 L870 380', C.red, 14, 'stroke-dasharray="30 26"')}
    <g transform="translate(700 470) rotate(-10)"><path d="M0 0 L190 0 L190 60 L0 60Z" fill="${C.gray}"/>${line('M0 60 l20 25 l20 -25 l20 25 l20 -25 l20 25 l20 -25 l20 25 l20 -25 l20 25', C.gray, 6)}<rect x="170" y="-20" width="70" height="100" rx="20" fill="${C.brown}"/></g>
    ${label(520, 340, 'afgezaagd', C.red, 58)}`;

  // ===== し shi =====
  I['し0'] = `
    <rect x="215" y="40" width="100" height="90" rx="20" fill="${C.yellow}" stroke="#2b2622" stroke-width="7"/>
    ${sparkle(380, 80, 36)}${sparkle(1000, 560, 30)}${sparkle(140, 500, 26)}${label(640, 300, 'sjiek!', C.yellow, 64)}`;
  I['し1'] = `
    ${line('M262 90 L262 -60', C.gray, 6)}
    <g transform="translate(760 760) rotate(-25)"><path d="M0 0 Q120 -90 230 0 Q120 90 0 0Z" fill="${C.blue}" stroke="#2b2622" stroke-width="6"/><path d="M230 0 L300 -50 L300 50Z" fill="${C.blue}" stroke="#2b2622" stroke-width="6"/>${eye(50, -10, 18)}</g>
    ${bubble(420, 200, 'Beet!', 74)}`;
  I['し2'] = `
    ${line('M0 980 Q500 1060 1040 600', '#fff', 0)}
    <g transform="translate(560 860) rotate(-20)">${head(0, -150, 42)}${line('M0 -108 L0 -40 L-40 0 M0 -40 L40 0 M0 -80 L-60 -50 M0 -80 L60 -60', '#2b2622', 10)}${line('M-110 15 L120 15', C.red, 14)}</g>
    ${motion(330, 840, 80, -10, 3, C.sky)}${bubble(560, 340, 'Sjieee!', 64)}`;

  // ===== す su =====
  I['す0'] = `
    <rect x="465" y="30" width="130" height="920" rx="60" fill="${C.yellow}" opacity=".5" transform="rotate(4 530 500)"/>|||
    ${[[520, 260], [560, 330], [500, 690], [470, 790], [430, 870]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="8" fill="#fff8e0" stroke="#2b2622" stroke-width="3"/>`).join('')}
    ${label(800, 900, 'knoopje!', C.brown, 54)}`;
  I['す1'] = `
    ${line('M100 162 L20 1000 M100 162 L180 1000 M933 162 L853 1000 M933 162 L1013 1000', C.brown, 14)}
    ${motion(90, 800, 90, 40, 3)}${bubble(600, 680, 'Soeeef!', 58)}`;
  I['す2'] = `
    <path d="M60 860 L560 860 Q540 1040 310 1040 Q80 1040 60 860Z" fill="${C.orange}" stroke="#2b2622" stroke-width="8"/>
    ${line('M200 820 q-20 -40 0 -80 M300 820 q-20 -40 0 -80', C.gray, 8)}
    ${bubble(620, 620, 'slurp!', 64)}`;

  // ===== せ se =====
  I['せ0'] = `
    <rect x="20" y="250" width="960" height="120" rx="20" fill="${C.brown}" opacity=".35"/>|||
    <path d="M440 360 L800 360 L780 700 Q680 760 600 680 L560 560 Z" fill="#fff" stroke="${C.blue}" stroke-width="8" opacity=".85"/>
    ${line('M480 420 L760 420 M480 480 L750 480', C.blue, 6, 'opacity=".7"')}`;
  I['せ1'] = `
    <circle cx="300" cy="930" r="90" fill="#2b2622" opacity=".85"/>${dot(300, 930, 35, C.gray)}
    <circle cx="820" cy="930" r="90" fill="#2b2622" opacity=".85"/>${dot(820, 930, 35, C.gray)}
    <rect x="170" y="30" width="120" height="60" rx="25" fill="${C.red}" stroke="#2b2622" stroke-width="6"/>`;
  I['せ2'] = `
    <circle cx="520" cy="700" r="55" fill="#2b2622"/>${dot(520, 700, 20, C.gray)}
    <circle cx="880" cy="980" r="55" fill="#2b2622"/>${dot(880, 980, 20, C.gray)}
    <path d="M330 280 L330 200 Q330 150 380 150 L440 150 Q490 150 490 200 L490 280" fill="#fff" stroke="#2b2622" stroke-width="7"/>
    ${line('M490 190 q50 0 50 40 q0 30 -50 30', '#2b2622', 7)}${motion(980, 860, 70, 180, 3)}`;

  // ===== そ so =====
  I['そ0'] = `
    <path d="M200 60 L800 60 L140 570 L900 420" fill="none" stroke="${C.yellow}" stroke-width="110" stroke-linejoin="round" opacity=".45"/>|||
    <path d="M-40 70 q-40 -90 60 -100 q30 -70 120 -30 q80 -40 110 40 q70 20 30 90Z" fill="${C.gray}" opacity=".8"/>
    ${bubble(560, 620, 'Zo!', 80)}`;
  I['そ1'] = `
    <path d="M180 60 Q257 -60 334 60Z" fill="${C.green}" stroke="#2b2622" stroke-width="7"/>
    ${motion(-40, 520, 80, 30, 3)}
    <path d="M760 960 q40 -80 90 -30 q50 -50 80 30" fill="${C.yellow}" stroke="#2b2622" stroke-width="6"/>${label(800, 1040, 'bananenschil!', C.brown, 44)}`;
  I['そ2'] = `
    <path d="M330 640 L780 560 Q900 700 780 900 Q620 1060 430 980 Q300 900 330 640Z" fill="${C.blue}" opacity=".3"/>|||
    ${line('M-60 40 L1060 40', C.gray, 8)}
    <rect x="300" y="0" width="34" height="110" rx="8" fill="${C.brown}"/><rect x="700" y="0" width="34" height="110" rx="8" fill="${C.brown}"/>`;

  // ===== た ta =====
  I['た0'] = `
    <path d="M500 300 L960 260 L930 470 Z" fill="${C.pink}" opacity=".55"/>
    <path d="M420 590 L980 560 L960 990 L440 990 Z" fill="${C.yellow}" opacity=".45"/>
    <path d="M420 590 L980 560 L975 640 L425 670Z" fill="${C.pink}" opacity=".6"/>|||
    ${dot(960, 250, 30, C.red)}${label(700, 1050, 'taart', C.pink)}`;
  I['た1'] = `
    <text x="250" y="760" font-size="760" font-weight="300" font-family="Georgia, serif" fill="${C.blue}" opacity=".22">t</text>
    <text x="520" y="960" font-size="640" font-weight="300" font-family="Georgia, serif" fill="${C.red}" opacity=".22">a</text>|||
    ${label(250, 60, 't', C.blue, 90)}${label(760, 300, 'a', C.red, 90)}`;
  I['た2'] = `
    <rect x="40" y="110" width="620" height="190" rx="20" fill="${C.red}" opacity=".3"/>
    <path d="M460 470 Q700 200 960 470 Z" fill="${C.yellow}" opacity=".6"/>
    <path d="M430 950 Q700 560 980 950 Z" fill="${C.yellow}" opacity=".6"/>|||
    ${[520, 620, 720, 820].map(x => dot(x, 900 - Math.abs(x - 700) / 4, 20, C.green)).join('')}${dot(700, 820, 22, C.red)}`;

  // ===== ち chi =====
  I['ち0'] = `
    ${bird(660, 110, 0.8, C.yellow)}${bubble(220, -110, 'Tjiep!', 70)}
    <text x="560" y="1000" font-size="300" font-weight="800" font-family="system-ui" fill="${C.blue}" opacity=".35">5</text>`;
  I['ち1'] = `
    ${head(400, 30, 58)}
    ${[[110, 205], [785, 180]].map(([x, y]) => [0, 60, 120, 180, 240, 300].map(a => dot(x + 50 * Math.cos(a * Math.PI / 180), y + 50 * Math.sin(a * Math.PI / 180), 34, C.pink)).join('') + dot(x, y, 34, C.pink)).join('')}
    ${bubble(520, 360, 'Tsjie!', 64)}`;
  I['ち2'] = `
    <rect x="80" y="130" width="740" height="130" rx="60" fill="${C.yellow}" opacity=".5" transform="rotate(-2 450 195)"/>|||
    ${dot(90, 205, 45, C.skin, 'stroke="#2b2622" stroke-width="6"')}${dot(800, 180, 45, C.skin, 'stroke="#2b2622" stroke-width="6"')}
    ${label(450, 360, 'armen', C.red, 58)}`;

  // ===== つ tsu =====
  I['つ0'] = `
    <path d="M71 330 Q100 120 595 160 Q980 220 929 520 Q880 800 333 880 Q650 700 640 480 Q560 330 71 330Z" fill="${C.sky}" opacity=".8"/>|||
    <g transform="translate(560 120) rotate(-30)">${line('M-80 0 L80 0', C.red, 16)}${head(0, -110, 40)}${line('M0 -70 L0 -20 M0 -50 L-60 -90 M0 -50 L60 -80', '#2b2622', 10)}</g>
    ${bubble(80, 520, 'Tsoe!', 70)}`;
  I['つ1'] = `
    <path d="M71 330 Q100 120 595 160 Q980 220 929 520 Q880 800 333 880 L-20 1000 L-20 700 Q200 400 71 330Z" fill="${C.blue}" opacity=".35"/>|||
    ${[[150, 270], [300, 180], [470, 140], [650, 150]].map(([x, y]) => dot(x, y, 34, '#fff', 'stroke="' + C.blue + '" stroke-width="6"')).join('')}
    <path d="M60 960 L60 860 L120 810 L180 860 L180 960Z" fill="${C.orange}" stroke="#2b2622" stroke-width="6"/>`;
  I['つ2'] = `
    <path d="M71 324 Q-20 300 -40 360 Q-10 400 60 395" fill="${C.skin}" stroke="#2b2622" stroke-width="7"/>
    ${[[200, 200], [330, 140], [470, 110], [620, 120], [760, 160], [400, 250], [560, 220], [880, 260]].map(([x, y]) => dot(x, y, 14, C.sky, 'stroke="' + C.blue + '" stroke-width="4"')).join('')}
    ${bubble(380, 400, 'TSOE!', 70)}`;

  // ===== て te =====
  I['て0'] = `
    <ellipse cx="960" cy="120" rx="80" ry="105" fill="none" stroke="${C.red}" stroke-width="14" transform="rotate(30 960 120)"/>
    ${line('M900 200 L870 250', C.red, 16)}${dot(780, 330, 34, C.yellow, 'stroke="#2b2622" stroke-width="5"')}
    ${head(500, 300, 50)}`;
  I['て1'] = `
    ${line('M30 180 L30 1000 M-20 260 L80 260 M940 130 L940 1000 M890 210 L990 210', C.brown, 16)}
    <path d="M740 900 q30 -60 90 -30 l30 50 q-60 50 -120 30Z" fill="${C.red}" stroke="#2b2622" stroke-width="6"/>
    ${bubble(120, 560, 'Hallo?', 60)}`;
  I['て2'] = `
    <ellipse cx="800" cy="930" rx="110" ry="60" fill="${C.skin}" stroke="#2b2622" stroke-width="7"/>${dot(890, 920, 30, C.red)}
    ${sparkle(950, 820, 34)}${sparkle(700, 820, 26)}${bubble(80, 620, 'Au!', 80)}`;

  // ===== と to =====
  I['と0'] = `
    <path d="M800 210 L180 480 Q120 700 400 860 Q700 960 860 870 Z" fill="${C.red}" opacity=".25"/>|||
    ${motion(920, 620, 90, 100, 3)}${line('M60 980 Q500 1040 940 980', C.gray, 8)}`;
  I['と1'] = `
    <path d="M800 210 Q300 330 170 560 Q120 760 360 860 Q600 920 860 870 Q640 700 800 210Z" fill="${C.yellow}" opacity=".5"/>|||
    <path d="M220 60 L220 -40 L320 -10 L220 20" fill="${C.red}" stroke="#2b2622" stroke-width="5"/>
    ${dot(500, 640, 26, C.green)}${dot(620, 760, 24, C.red)}${dot(380, 760, 22, C.green)}`;
  I['と2'] = `
    ${sparkle(225, 20, 80)}${sparkle(460, 520, 34)}${sparkle(700, 420, 26, C.pink)}${sparkle(560, 760, 30, C.sky)}${sparkle(950, 700, 30)}`;

  // ===== な na =====
  I['な0'] = `
    <circle cx="500" cy="790" r="200" fill="${C.yellow}" opacity=".45"/>|||
    <ellipse cx="190" cy="120" rx="70" ry="45" fill="${C.brown}" opacity=".85" transform="rotate(-30 190 120)"/>
    <ellipse cx="300" cy="90" rx="70" ry="45" fill="${C.brown}" opacity=".85" transform="rotate(30 300 90)"/>
    <circle cx="500" cy="790" r="300" fill="none" stroke="${C.gray}" stroke-width="7" stroke-dasharray="12 22"/>`;
  I['な1'] = `
    ${dot(400, 75, 22, '#fff', 'stroke="#2b2622" stroke-width="6"')}
    ${line('M400 75 C700 -60 820 300 620 450 C480 560 420 700 520 820 C640 900 900 850 1000 760', C.red, 9)}`;
  I['な2'] = `
    <path d="M330 700 Q400 450 700 470 L700 700Z" fill="${C.blue}" opacity=".45" stroke="${C.blue}" stroke-width="8"/>|||
    ${line('M330 700 L200 600 L160 600', '#2b2622', 12)}${dot(900, 860, 40, '#2b2622')}`;

  // ===== に ni =====
  I['に0'] = `
    <path d="M60 60 L260 60 L280 520 L250 1000 L60 1000 L120 520 Z" fill="${C.skin}" opacity=".7"/>|||
    <circle cx="650" cy="380" r="300" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="20 18"/>${label(650, 60, 'knieschijf', C.red, 54)}`;
  I['に1'] = `
    <ellipse cx="595" cy="210" rx="190" ry="80" fill="${C.yellow}" opacity=".6"/>
    <ellipse cx="650" cy="780" rx="290" ry="150" fill="${C.yellow}" opacity=".6"/>|||
    ${head(150, 50, 60)}${sparkle(860, 140, 30)}${sparkle(960, 700, 30)}`;
  I['に2'] = `
    <rect x="80" y="960" width="900" height="70" rx="20" fill="${C.gray}"/>
    ${line('M520 320 L520 700 M680 320 L680 700 M520 320 L680 320', C.gray, 14)}`;

  // ===== ぬ nu =====
  I['ぬ0'] = `
    ${line('M120 -60 L520 760', C.brown, 18)}${line('M330 -80 L360 760', C.brown, 18)}
    ${line('M560 700 q40 40 80 0 t80 0 t80 0 M520 820 q40 40 80 0 t80 0 t80 0', C.yellow, 12)}`;
  I['ぬ1'] = `
    <circle cx="630" cy="770" r="140" fill="none" stroke="${C.red}" stroke-width="12"/>${label(640, 990, 'lus = noedel', C.red, 54)}`;
  I['ぬ2'] = `
    <circle cx="630" cy="770" r="150" fill="${C.brown}" opacity=".45"/>|||
    ${line('M990 820 L1030 700 M1030 840 L1090 740', '#2b2622', 8)}${dot(1030, 700, 14, '#2b2622')}${dot(1090, 740, 14, '#2b2622')}
    ${bubble(-30, 900, 'noe-noe…', 52)}`;

  // ===== ね ne =====
  I['ね0'] = `
    <path d="M200 70 L230 -40 L290 40 Z M360 40 L400 -40 L440 60 Z" fill="${C.orange}" stroke="#2b2622" stroke-width="6"/>
    ${eye(240, 120, 20)}${eye(390, 110, 20)}${bubble(560, -110, 'Nee!', 80)}`;
  I['ね1'] = `
    <ellipse cx="660" cy="660" rx="200" ry="150" fill="${C.brown}" opacity=".45"/>|||
    <ellipse cx="640" cy="640" rx="40" ry="30" fill="#fff" stroke="#2b2622" stroke-width="5"/><ellipse cx="710" cy="660" rx="36" ry="28" fill="#fff" stroke="#2b2622" stroke-width="5"/>
    ${label(700, 900, 'nest', C.brown)}`;
  I['ね2'] = `
    <circle cx="640" cy="660" r="180" fill="none" stroke="${C.gray}" stroke-width="5" stroke-dasharray="6 14"/>
    ${line('M500 560 L780 760 M780 560 L500 760 M640 480 L640 840 M460 660 L820 660', C.gray, 4, 'opacity=".7"')}
    <g transform="translate(640 660)"><path d="M-70 0 Q0 -50 60 0 Q0 50 -70 0Z" fill="${C.blue}" stroke="#2b2622" stroke-width="5"/><path d="M60 0 L100 -30 L100 30Z" fill="${C.blue}"/></g>`;

  // ===== の no =====
  I['の0'] = `
    <circle cx="520" cy="500" r="480" fill="#fff" stroke="${C.red}" stroke-width="60"/>|||`;
  I['の1'] = `
    ${label(760, 1000, 'staartje', C.red, 58)}
    <text x="380" y="560" font-size="300" font-weight="700" font-family="Georgia, serif" fill="${C.blue}" opacity=".6">o</text>`;
  I['の2'] = `
    <circle cx="540" cy="460" r="420" fill="${C.brown}" opacity=".3"/>|||
    ${line('M138 900 L80 980 M138 900 L170 990', '#2b2622', 8)}${dot(80, 980, 14, '#2b2622')}${dot(170, 990, 14, '#2b2622')}
    ${label(860, 120, 'zzz', C.blue, 70)}`;

  // ===== は ha =====
  I['は0'] = `
    <path d="M330 820 Q420 640 640 680 Q900 720 980 840 Q880 980 600 960 Q380 950 330 820Z" fill="${C.gray}" opacity=".5"/>|||
    <path d="M600 690 L660 560 L720 700Z" fill="${C.gray}" stroke="#2b2622" stroke-width="5"/>${eye(860, 800, 20)}
    ${line('M110 80 Q400 -40 600 400 L560 700', C.gray, 5)}`;
  I['は1'] = `
    <rect x="380" y="180" width="560" height="130" rx="60" fill="${C.yellow}" opacity=".55" transform="rotate(-3 660 245)"/>|||
    ${label(660, 1050, '1 streep = ha', C.red, 54)}`;
  I['は2'] = `
    ${[100, 260, 420, 580, 740, 900].map((y, i) => `<rect x="${i % 2 ? 30 : 0}" y="${y}" width="80" height="140" fill="${C.red}" opacity=".25" stroke="#fff" stroke-width="6"/>`).join('')}
    <circle cx="560" cy="820" r="170" fill="${C.skin}" opacity=".6"/>|||
    ${head(681, 30, 58)}${bubble(740, 340, 'HA!', 80)}`;

  // ===== ひ hi =====
  I['ひ0'] = `
    <path d="M220 400 Q240 900 430 900 Q640 900 700 320Z" fill="${C.pink}" opacity=".45"/>|||
    <path d="M300 160 L470 -120 L640 140Z" fill="${C.red}" stroke="#2b2622" stroke-width="7"/>
    ${eye(380, 220, 28)}${eye(560, 220, 28)}${bubble(660, 760, 'Hie-hie!', 54)}`;
  I['ひ1'] = `
    ${head(450, 430, 66)}${line('M450 496 L450 700 M450 560 L330 470 M450 560 L570 470', '#2b2622', 12)}
    ${bubble(560, 160, 'Hiii!', 72)}`;
  I['ひ2'] = `
    ${line('M60 100 L60 1000 M960 560 L960 1000', C.brown, 18)}
    ${head(300, 690, 52)}${line('M350 720 Q450 780 560 730', C.blue, 40)}
    ${label(500, 1040, 'zzz', C.blue, 64)}`;

  // ===== ふ fu =====
  I['ふ0'] = `
    <rect x="300" y="300" width="240" height="700" rx="20" fill="${C.yellow}" opacity=".35"/>|||
    <path d="M520 40 q-60 -60 0 -150 q60 90 0 150Z" fill="${C.orange}"/>
    ${line('M-60 600 Q60 560 120 640 M-60 680 Q40 650 100 720', C.sky, 10)}${bubble(640, -120, 'Foe!', 72)}`;
  I['ふ1'] = `
    <path d="M60 1000 L500 200 L960 1000Z" fill="${C.blue}" opacity=".25"/>
    <path d="M410 370 L500 200 L590 370 L550 340 L500 380 L450 340Z" fill="#fff" stroke="${C.blue}" stroke-width="6"/>|||
    <path d="M-60 780 q20 -70 90 -50 q30 -60 100 -20 q60 -10 60 60Z" fill="#fff" stroke="${C.gray}" stroke-width="6"/>
    <path d="M800 560 q20 -70 90 -50 q30 -60 100 -20 q60 -10 60 60Z" fill="#fff" stroke="${C.gray}" stroke-width="6"/>`;
  I['ふ2'] = `
    ${head(560, 30, 56)}<rect x="300" y="760" width="420" height="50" rx="20" fill="#2b2622" transform="rotate(-8 510 785)"/>
    ${motion(-20, 640, 80, 0, 3)}${bubble(700, -80, 'Kungfoe!', 54)}`;

  // ===== へ he =====
  I['へ0'] = `
    <path d="M-40 1000 L52 562 Q180 300 314 229 Q500 360 957 800 L1040 1000Z" fill="${C.green}" opacity=".4"/>|||
    ${line('M314 229 L314 80', C.brown, 18)}${dot(314, 40, 80, C.green)}
    <ellipse cx="600" cy="800" rx="70" ry="45" fill="#fff" stroke="#2b2622" stroke-width="6"/>${dot(660, 780, 24, '#2b2622')}`;
  I['へ1'] = `
    <path d="M120 600 L120 1000 L800 1000 L800 760" fill="${C.orange}" opacity=".3" stroke="${C.orange}" stroke-width="10"/>|||
    <rect x="380" y="780" width="140" height="220" fill="${C.brown}" opacity=".8"/>
    ${[100, 300, 500, 700, 900].map(x => line(`M${x} -60 l-30 90`, C.blue, 8)).join('')}${bubble(560, 160, 'Hé!', 72)}`;
  I['へ2'] = `
    <ellipse cx="500" cy="760" rx="520" ry="80" fill="${C.blue}" opacity=".35"/>
    <path d="M52 562 Q180 300 314 229 Q500 360 957 800Z" fill="${C.blue}" opacity=".35"/>|||
    <rect x="240" y="440" width="150" height="110" rx="10" fill="none" stroke="${C.yellow}" stroke-width="16" transform="rotate(-30 315 495)"/>`;

  // ===== ほ ho =====
  I['ほ0'] = `
    <path d="M330 820 Q420 640 640 680 Q900 720 980 840 Q880 980 600 960 Q380 950 330 820Z" fill="${C.brown}" opacity=".45"/>|||
    <ellipse cx="420" cy="700" rx="40" ry="80" fill="${C.brown}" transform="rotate(-30 420 700)"/>${eye(500, 780, 20)}${dot(380, 850, 18, '#2b2622')}
    ${line('M133 500 Q300 700 360 790', C.gray, 6)}`;
  I['ほ1'] = `
    <rect x="380" y="100" width="560" height="90" rx="45" fill="${C.yellow}" opacity=".6"/>
    <rect x="390" y="290" width="560" height="90" rx="45" fill="${C.yellow}" opacity=".6"/>|||
    ${label(660, 60, 'HO HO', C.red, 64)}`;
  I['ほ2'] = `
    <rect x="320" y="80" width="680" height="640" fill="none" stroke="${C.gray}" stroke-width="10"/>
    ${[420, 520, 620, 720, 820, 920].map(x => line(`M${x} 80 L${x} 720`, C.gray, 4, 'opacity=".5"')).join('')}
    ${[180, 300, 420, 540, 660].map(y => line(`M320 ${y} L1000 ${y}`, C.gray, 4, 'opacity=".5"')).join('')}|||
    ${line('M133 895 Q140 980 40 980', C.brown, 26)}`;

  // ===== ま ma =====
  I['ま0'] = `
    <path d="M520 186 L860 70 L860 186Z M520 360 L800 260 L830 360Z" fill="#fff" stroke="${C.blue}" stroke-width="8"/>
    ${line('M-40 980 q60 -40 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0', C.blue, 12)}`;
  I['ま1'] = `
    ${head(519, 0, 60)}${dot(186, 186, 34, C.skin, 'stroke="#2b2622" stroke-width="6"')}${dot(852, 162, 34, C.skin, 'stroke="#2b2622" stroke-width="6"')}
    ${dot(400, 800, 12, '#2b2622')}${dot(470, 800, 12, '#2b2622')}${line('M400 850 Q435 880 470 850', '#2b2622', 7)}`;
  I['ま2'] = `
    ${line('M186 186 L330 760 M852 162 L700 800 M519 0 L519 -60', C.gray, 5)}
    ${dot(400, 800, 12, '#2b2622')}${dot(470, 800, 12, '#2b2622')}${line('M400 850 Q435 880 470 850', '#2b2622', 7)}
    ${label(780, 1050, 'marionet', C.brown, 54)}`;

  // ===== み mi =====
  I['み0'] = `
    ${[0, 1, 2].map(i => dot(920 + i * 45, 600 + i * 12, 26 - i * 4, '#2b2622')).join('')}${line('M920 580 L890 520 M940 590 L950 520', '#2b2622', 6)}
    ${motion(-30, 900, 80, -20, 3)}${label(820, 760, 'mier', C.brown, 54)}`;
  I['み1'] = `
    <text x="40" y="900" font-size="900" font-weight="300" font-style="italic" font-family="Georgia, serif" fill="${C.blue}" opacity=".18">21</text>|||
    ${label(800, 140, '21!', C.blue, 80)}`;
  I['み2'] = `
    ${[[880, 140], [100, 360]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="40" ry="30" fill="${C.red}" transform="rotate(-20)"/>${line('M36 -10 L36 -150 L90 -110', C.red, 10)}</g>`).join('')}
    ${label(600, 1040, 'do-re-MI', C.red, 58)}`;

  // ===== む mu =====
  I['む0'] = `
    <path d="M800 230 Q700 330 760 410 Q830 460 900 380 Q900 300 800 230Z" fill="${C.sky}" opacity=".9"/>|||
    ${head(410, 0, 55)}${line('M380 30 Q410 15 440 30', '#2b2622', 6)}${label(140, 40, 'zzz', C.blue, 60)}`;
  I['む1'] = `
    <path d="M180 900 Q200 680 520 700 L900 700 L900 980 L240 980Z" fill="${C.blue}" opacity=".3"/>|||
    ${dot(800, 320, 70, C.pink, 'stroke="#2b2622" stroke-width="6"')}${dot(800, 320, 24, '#fff')}
    ${head(410, 0, 52)}`;
  I['む2'] = `${fly(800, 300, 1.1)}${bubble(560, 500, 'Moe!', 72)}`;

  // ===== め me =====
  I['め0'] = `
    <ellipse cx="520" cy="680" rx="470" ry="300" fill="${C.sky}" opacity=".45"/>|||
    <g transform="rotate(30 500 0)">${line('M380 -120 L380 300', C.gray, 22)}${line('M340 -120 L340 0 M380 -120 L380 0 M420 -120 L420 0', C.gray, 8)}</g>
    <g transform="rotate(-30 500 0)"><path d="M600 -140 L640 -140 L640 300 L600 300Z" fill="${C.gray}"/></g>`;
  I['め1'] = `
    <circle cx="560" cy="560" r="130" fill="${C.blue}" opacity=".55"/>${dot(560, 560, 55, '#2b2622')}${dot(590, 530, 18, '#fff')}|||
    ${line('M700 140 L760 60 M800 200 L880 140 M600 110 L620 20', '#2b2622', 12)}`;
  I['め2'] = `
    <circle cx="560" cy="940" r="90" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="20 14"/>
    ${line('M500 880 L620 1000 M620 880 L500 1000', C.red, 12)}${label(840, 1030, 'geen lus', C.red, 54)}`;

  // ===== も mo =====
  I['も0'] = `
    ${line('M329 95 L329 -80', C.gray, 6)}
    <g transform="translate(610 880)"><path d="M-120 0 Q0 -130 120 0 Q0 130 -120 0Z" fill="${C.blue}" stroke="#2b2622" stroke-width="6"/><path d="M110 0 L190 -60 L190 60Z" fill="${C.blue}" stroke="#2b2622" stroke-width="6"/>${eye(-60, -20, 20)}</g>`;
  I['も1'] = `
    ${line('M329 95 L329 -80', C.gray, 6)}
    ${line('M80 286 q-30 -30 -60 0 t-60 0 M614 262 q30 -30 60 0 t60 0 M60 595 q-30 -30 -60 0 t-60 0 M614 557 q30 -30 60 0 t60 0', C.pink, 22)}
    ${label(700, 1040, 'morgen vis!', C.blue, 54)}`;
  I['も2'] = `
    ${head(700, 80, 70)}${line('M660 125 Q700 100 740 125', '#2b2622', 7)}${line('M650 40 L690 55 M750 40 L710 55', '#2b2622', 7)}
    ${bubble(30, 820, 'Niks…', 60)}`;

  // ===== や ya =====
  I['や0'] = `
    ${head(230, 200, 62)}${line('M200 230 Q230 260 260 230', '#2b2622', 7)}
    ${bubble(-40, -60, 'Ja!', 84)}`;
  I['や1'] = `
    <path d="M380 340 Q560 140 780 260 Q900 420 760 640 Q560 760 420 640 Q300 500 380 340Z" fill="${C.brown}" opacity=".4"/>|||
    ${eye(560, 400, 28)}${eye(700, 420, 28)}<ellipse cx="640" cy="560" rx="70" ry="40" fill="${C.pink}" stroke="#2b2622" stroke-width="5"/>
    ${label(820, 1000, 'jak', C.brown)}`;
  I['や2'] = `
    <path d="M400 230 L900 230 L880 560 Q650 760 420 560Z" fill="${C.blue}" opacity=".4" stroke="${C.blue}" stroke-width="10"/>|||
    <rect x="240" y="270" width="80" height="40" rx="8" fill="${C.yellow}" stroke="#2b2622" stroke-width="5" transform="rotate(-20 280 290)"/>
    ${bubble(560, 760, 'JAAA!', 64)}`;

  // ===== ゆ yu =====
  I['ゆ0'] = `
    <ellipse cx="580" cy="450" rx="360" ry="330" fill="none" stroke="${C.yellow}" stroke-width="18" stroke-dasharray="40 20" opacity=".9"/>|||
    ${head(519, -10, 56)}${bubble(-60, 820, 'Joe-hoe!', 54)}`;
  I['ゆ1'] = `
    <path d="M500 60 L540 60 L430 940 L380 940Z" fill="${C.yellow}" opacity=".7"/>
    <ellipse cx="560" cy="450" rx="380" ry="340" fill="${C.pink}" opacity=".35"/>|||
    ${eye(700, 360, 26)}${sparkle(880, 160, 40, C.pink)}${sparkle(140, 120, 30, C.yellow)}${bubble(620, 840, 'Joepie!', 54)}`;
  I['ゆ2'] = `
    <ellipse cx="580" cy="460" rx="390" ry="340" fill="${C.sky}" opacity=".7"/>|||
    <g transform="translate(700 520)"><path d="M-60 0 Q0 -45 50 0 Q0 45 -60 0Z" fill="${C.orange}" stroke="#2b2622" stroke-width="5"/><path d="M50 0 L90 -30 L90 30Z" fill="${C.orange}"/></g>
    ${bubble(-60, 830, 'Joe-joe!', 54)}`;

  // ===== よ yo =====
  I['よ0'] = `
    <circle cx="300" cy="810" r="190" fill="${C.red}" opacity=".45"/>|||
    <rect x="400" y="-100" width="110" height="150" rx="50" fill="${C.skin}" stroke="#2b2622" stroke-width="6"/>
    ${motion(30, 560, 70, -60, 3)}`;
  I['よ1'] = `
    <path d="M440 320 Q470 200 640 200 Q800 200 840 300 L900 320 L440 330Z" fill="${C.red}" stroke="#2b2622" stroke-width="6" opacity=".9"/>
    ${head(650, 410, 56)}${bubble(-40, 200, 'JO!', 84)}`;
  I['よ2'] = `
    <path d="M60 800 Q100 620 340 640 Q560 660 620 800 Q560 980 330 980 Q100 980 60 800Z" fill="${C.brown}" opacity=".45"/>|||
    ${head(452, -20, 52)}${line('M833 300 L960 150', C.brown, 8)}
    <path d="M60 780 L-40 700 L-50 800Z" fill="${C.brown}" opacity=".8"/>${eye(0, 760, 14)}`;

  // ===== ら ra =====
  I['ら0'] = `
    <path d="M200 400 Q600 300 900 560 Q860 900 380 930 Q200 900 200 400Z" fill="${C.gray}" opacity=".45"/>
    <ellipse cx="440" cy="150" rx="250" ry="90" fill="${C.pink}" opacity=".5" transform="rotate(14 440 150)"/>|||
    ${eye(560, 560, 24)}${dot(800, 640, 18, C.pink)}${line('M290 920 Q120 1000 40 900', C.pink, 12)}`;
  I['ら1'] = `
    <path d="M200 380 Q600 300 900 560 Q860 900 380 930 Q200 900 200 380Z" fill="${C.red}" opacity=".3"/>|||
    ${dot(560, 640, 70, C.sky, 'stroke="#2b2622" stroke-width="8"')}
    <path d="M300 940 q-60 60 -40 140 q60 -40 120 -60 q-50 -20 -80 -80Z" fill="${C.orange}"/>`;
  I['ら2'] = `
    ${line('M100 450 L800 430', C.red, 12, 'stroke-dasharray="26 22"')}${label(450, 390, 'geen balk', C.red, 54)}`;

  // ===== り ri =====
  I['り0'] = `
    <rect x="150" y="20" width="60" height="150" rx="30" fill="${C.brown}"/><rect x="510" y="40" width="60" height="150" rx="30" fill="${C.brown}"/>
    ${motion(780, 640, 110, 20, 3, C.gray)}${label(880, 590, 'wind', C.gray, 50)}
    ${line('M-40 980 q60 -40 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0', C.blue, 12)}`;
  I['り1'] = `
    <text x="40" y="820" font-size="760" font-style="italic" font-family="Georgia, serif" fill="${C.blue}" opacity=".18">ri</text>|||
    ${label(820, 140, 'ri', C.blue, 90)}`;
I['り2'] = `
    ${line('M230 110 L225 640', C.sky, 150)}${line('M240 430 Q370 130 580 145 Q770 190 750 560 Q700 850 330 915', C.sky, 150)}
    ${line('M60 980 l20 -60 M100 980 l0 -70 M140 980 l-20 -60', C.green, 10)}${line('M860 900 l20 -60 M900 900 l0 -70 M940 900 l-20 -60', C.green, 10)}|||
    ${label(420, 640, 'beekje', C.blue, 56)}${label(890, 330, 'rivier', C.blue, 56)}`;
  // ===== る ru =====
  I['る0'] = `
    ${line('M200 1000 L200 760 M760 1000 L760 860 M940 1000 L940 600', C.gray, 10)}
    <g transform="translate(340 760) rotate(40)"><rect x="-55" y="-40" width="110" height="65" rx="16" fill="${C.red}" stroke="#2b2622" stroke-width="6"/>${dot(-30, 30, 16, '#2b2622')}${dot(30, 30, 16, '#2b2622')}${head(0, -70, 30)}</g>`;
  I['る1'] = `
    <circle cx="480" cy="820" r="140" fill="none" stroke="${C.red}" stroke-width="12"/>${label(800, 1040, 'lusje = ru', C.red, 54)}`;
  I['る2'] = `
    <circle cx="480" cy="820" r="120" fill="${C.green}" opacity=".5"/>|||
    <rect x="800" y="420" width="120" height="70" rx="16" fill="${C.blue}" stroke="#2b2622" stroke-width="6"/>${dot(825, 495, 16, '#2b2622')}${dot(895, 495, 16, '#2b2622')}`;

  // ===== れ re =====
  I['れ0'] = `
    ${head(620, 200, 52)}${motion(1000, 760, 80, 160, 3)}${motion(80, 560, 70, 200, 3)}`;
  I['れ1'] = `
    <path d="M920 650 a70 70 0 1 1 100 100" fill="none" stroke="${C.gray}" stroke-width="22" stroke-linecap="round"/>
    ${motion(1000, 600, 80, -60, 3)}${label(520, 1050, 'renpaard', C.brown, 54)}`;
  I['れ2'] = `
    ${head(300, -20, 56)}${line('M940 640 l60 -40 M960 720 l70 0', C.red, 10)}${bubble(560, 830, 'Rek!', 64)}`;

  // ===== ろ ro =====
  I['ろ0'] = `
    <path d="M140 640 Q500 380 900 520 Q960 760 600 960 L290 960" fill="none" stroke="${C.gray}" stroke-width="200" opacity=".25" stroke-linecap="round"/>|||
    <text x="880" y="300" font-size="260" font-weight="800" font-family="system-ui" fill="${C.blue}" opacity=".6">3</text>`;
  I['ろ1'] = `
    <path d="M-40 1000 Q300 980 1040 800 L1040 1060 L-40 1060Z" fill="${C.sky}" opacity=".6"/>|||
    <g transform="translate(450 920) rotate(-10)"><rect x="-90" y="-30" width="180" height="40" rx="15" fill="${C.red}" stroke="#2b2622" stroke-width="6"/>${head(-20, -80, 34)}</g>
    ${motion(160, 900, 70, 0, 3)}`;
  I['ろ2'] = `
    <circle cx="470" cy="820" r="100" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="20 14"/>
    ${line('M420 770 L520 870 M520 770 L420 870', C.red, 12)}${label(470, 1040, 'geen lus', C.red, 54)}`;

  // ===== わ wa =====
  I['わ0'] = `
    <path d="M380 340 Q760 240 943 548 Q900 800 538 876 Q700 640 620 460 Q540 380 380 340Z" fill="${C.sky}" opacity=".8"/>|||
    ${dot(1000, 240, 16, C.blue)}${dot(960, 180, 12, C.blue)}${dot(1040, 300, 12, C.blue)}`;
  I['わ1'] = `
    <path d="M300 300 Q760 200 960 560 Q920 860 500 900 Q340 700 300 300Z" fill="${C.red}" opacity=".3"/>
    ${line('M380 400 L880 560 M360 560 L880 720 M520 300 L560 860 M700 300 L740 860', '#fff', 10, 'opacity=".7"')}|||
    ${head(276, -20, 56)}${label(560, -40, 'zzz', C.blue, 60)}`;
  I['わ2'] = `
    <ellipse cx="560" cy="960" rx="520" ry="90" fill="${C.sky}" opacity=".7"/>|||
    <path d="M300 60 L380 90 L300 110Z" fill="${C.orange}"/>${eye(250, 70, 18)}`;

  // ===== を wo =====
  I['を0'] = `
    <path d="M-40 1000 L-40 820 L200 820 L200 640 L440 640 L440 460 L680 460 L680 1000Z" fill="${C.gray}" opacity=".25"/>|||
    ${head(471, -20, 50)}${bubble(560, 300, 'Wo-ow!', 58)}`;
  I['を1'] = `
    ${head(471, 0, 52)}${motion(-30, 340, 80, 30, 3)}${bubble(600, -80, 'Wow!', 72)}`;
  I['を2'] = `
    <path d="M500 140 q-40 -110 80 -130 q40 -90 160 -40 q110 -50 150 60 q90 20 50 120Z" fill="#fff" stroke="${C.gray}" stroke-width="8"/>|||
    ${line('M600 220 l-10 50 M700 220 l-10 60 M800 220 l-10 50', C.blue, 8)}`;

  // ===== ん n =====
  I['ん0'] = `
    <text x="120" y="900" font-size="900" font-family="Georgia, serif" fill="${C.blue}" opacity=".16">n</text>|||${label(850, 140, 'n', C.blue, 90)}`;
  I['ん1'] = `${bubble(560, 60, 'Hmm-n...', 56)}${line('M800 860 q30 -30 60 0 t60 0', C.gray, 8)}`;
  I['ん2'] = `
    <text x="40" y="940" font-size="900" font-family="Georgia, serif" fill="${C.green}" opacity=".16">h</text>|||${bubble(560, 60, 'Nnnee...', 56)}`;

  // ======================= KATAKANA =======================
  // ===== ア a =====
  I['ア0'] = `
    <path d="M700 130 Q960 60 980 260 Q860 400 640 470Z" fill="${C.gray}" opacity=".5"/>|||
    ${line('M467 324 L181 895', C.brown, 26, 'opacity=".55"')}${bubble(-40, 420, 'Aaah!', 74)}`;
  I['ア1'] = `
    <path d="M110 140 Q400 60 700 180 Q560 330 640 470 Q400 420 110 470Z" fill="${C.red}" opacity=".4"/>|||
    ${motion(-30, 160, 80, 0, 3, C.sky)}${bubble(600, 640, 'Aaah!', 70)}`;
  I['ア2'] = `
    <rect x="60" y="100" width="900" height="70" rx="30" fill="${C.brown}" opacity=".45"/>|||
    ${dot(180, 930, 80, C.brown)}${dot(180, 950, 48, C.skin)}${dot(160, 930, 10, '#2b2622')}${dot(205, 930, 10, '#2b2622')}
    ${label(700, 1030, 'aap', C.brown)}`;

  // ===== イ i =====
  I['イ0'] = `
    <rect x="490" y="400" width="110" height="560" fill="${C.brown}" opacity=".45"/>|||
    ${dot(860, 60, 110, C.green, 'opacity=".8"')}${dot(740, 20, 80, C.green, 'opacity=".8"')}${dot(950, 160, 70, C.green, 'opacity=".8"')}`;
  I['イ1'] = `${head(900, 30, 60)}${bubble(-40, 640, 'Iiieh…', 60)}`;
  I['イ2'] = `${bird(320, 400, 0.85, C.blue)}${bubble(-20, 100, 'piep-ie!', 56)}`;

  // ===== ウ u =====
  I['ウ0'] = `
    <path d="M119 240 L886 240 L860 1000 L140 1000Z" fill="${C.orange}" opacity=".25"/>|||
    ${line('M480 40 q-40 -60 0 -120 q40 -60 0 -120', C.gray, 12)}${dot(600, 520, 20, C.blue)}${dot(620, 620, 16, C.blue)}
    ${bubble(-40, 640, 'Oei!', 70)}`;
  I['ウ1'] = `
    <rect x="100" y="230" width="800" height="680" rx="20" fill="none" stroke="${C.brown}" stroke-width="10" stroke-dasharray="26 18"/>|||
    ${label(520, 1040, 'doos', C.brown)}`;
  I['ウ2'] = `
    <path d="M119 240 L886 240 L840 920 L160 920Z" fill="${C.sky}" opacity=".45"/>|||
    ${line('M886 380 q140 20 120 200 q-20 140 -150 140', C.blue, 22)}
    ${line('M380 140 q-40 -60 0 -120 M560 140 q-40 -60 0 -120', C.gray, 10)}${bubble(-40, 640, 'Oeh!', 70)}`;

  // ===== エ e =====
  I['エ0'] = `
    ${[[60, 181], [900, 181], [40, 857], [950, 857]].map(([x, y]) => `<rect x="${x - 50}" y="${y - 120}" width="100" height="240" rx="20" fill="${C.gray}" stroke="#2b2622" stroke-width="6"/>`).join('')}
    ${bubble(560, 440, 'Eh!', 74)}`;
  I['エ1'] = `
    <path d="M60 470 Q60 380 150 380 Q240 380 240 470Z" fill="${C.yellow}" stroke="#2b2622" stroke-width="6"/>${head(150, 520, 60)}
    ${bubble(640, 380, 'Help!', 64)}`;
  I['エ2'] = `
    ${[300, 380, 460, 540, 620, 700].map(y => line(`M430 ${y} L610 ${y + 30}`, C.red, 14)).join('')}`;

  // ===== オ o =====
  I['オ0'] = `
    ${head(524, -10, 56)}${line('M480 -60 q44 -30 88 0', C.gray, 14)}${line('M86 805 L0 980', C.brown, 18)}
    ${bubble(640, 520, 'Oh!', 74)}`;
  I['オ1'] = `
    <circle cx="900" cy="290" r="60" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="18 14"/>
    <path d="M200 700 Q100 900 300 940 Q500 960 700 820" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="22 16"/>
    ${label(760, 1040, 'geen lus, geen stip', C.red, 48)}`;
  I['オ2'] = `${head(524, -10, 56)}${motion(-40, 760, 80, -40, 3)}${bubble(640, 520, 'OH!', 74)}`;

  // ===== カ ka =====
  I['カ0'] = `
    <path d="M780 300 L860 280 L950 300 L960 520 L770 520Z" fill="${C.green}" stroke="#2b2622" stroke-width="6" opacity=".9"/>`;
  I['カ1'] = `
    <path d="M920 160 L990 280" stroke="${C.red}" stroke-width="40" stroke-linecap="round" stroke-dasharray="10 30" fill="none"/>
    ${label(820, 1040, 'geen streepje', C.red, 50)}`;
  I['カ2'] = `
    <path d="M200 760 L900 760 L900 1020 L200 1020Z" fill="${C.yellow}" opacity=".7" stroke="#2b2622" stroke-width="6"/>|||
    ${dot(400, 860, 30, '#fff', 'opacity=".8"')}${dot(700, 900, 24, '#fff', 'opacity=".8"')}${label(560, 1060, 'kaas', C.brown)}`;

  // ===== キ ki =====
  I['キ0'] = `
    ${dot(571, 960, 110, C.brown, 'opacity=".6"')}${dot(571, 960, 70, C.green, 'opacity=".6"')}
    <ellipse cx="60" cy="400" rx="70" ry="34" fill="${C.green}"/><ellipse cx="960" cy="200" rx="70" ry="34" fill="${C.green}"/>`;
  I['キ1'] = `
    <path d="M571 924 Q520 1060 360 1000" fill="none" stroke="${C.red}" stroke-width="12" stroke-dasharray="22 16"/>${label(820, 1040, 'geen krul', C.red, 50)}`;
  I['キ2'] = `
    <path d="M240 60 L480 60 L440 -40 L280 -40Z" fill="${C.brown}" stroke="#2b2622" stroke-width="6"/>${head(357, 120, 56)}
    ${line('M80 420 l-50 30 M80 420 l-60 -10 M940 220 l60 -20 M940 220 l50 40', C.yellow, 12)}`;

  // ===== ク ku =====
  I['ク0'] = `
    <path d="M300 300 Q600 200 820 300 Q760 700 400 800 Q200 600 300 300Z" fill="${C.brown}" opacity=".3"/>|||
    ${eye(420, 460, 24)}${eye(560, 440, 24)}<ellipse cx="490" cy="600" rx="80" ry="45" fill="${C.pink}" stroke="#2b2622" stroke-width="5"/>`;
  I['ク1'] = `
    <path d="M300 220 L600 40 L900 220Z" fill="${C.red}" opacity=".35" stroke="${C.red}" stroke-width="8"/>|||${bubble(560, 640, 'Koe-koek!', 52)}`;
  I['ク2'] = `
    <path d="M520 80 A420 420 0 1 1 120 360 L520 500Z" fill="${C.brown}" opacity=".35"/>|||
    ${dot(600, 400, 26, '#5b3a22')}${dot(700, 700, 26, '#5b3a22')}${dot(460, 760, 22, '#5b3a22')}`;

  // ===== ケ ke =====
  I['ケ0'] = `${head(324, -20, 56)}${line('M276 905 L250 1040', C.brown, 18)}`;
  I['ケ1'] = `
    <text x="60" y="880" font-size="860" font-weight="300" font-family="system-ui" fill="${C.blue}" opacity=".16">K</text>|||${label(840, 120, 'K', C.blue, 90)}`;
  I['ケ2'] = `
    <ellipse cx="230" cy="960" rx="190" ry="70" fill="#2b2622" opacity=".85"/><ellipse cx="230" cy="950" rx="150" ry="45" fill="${C.gray}"/>`;

  // ===== コ ko =====
  I['コ0'] = `
    <rect x="162" y="190" width="690" height="643" fill="${C.brown}" opacity=".3"/>|||
    ${line('M420 190 L420 100 L600 100 L600 190', '#2b2622', 16)}
    <circle cx="350" cy="500" r="50" fill="${C.yellow}"/><rect x="520" y="560" width="120" height="70" rx="10" fill="${C.green}" transform="rotate(-10 580 595)"/>`;
  I['コ1'] = `${label(960, 520, '← vast', C.red, 54)}${line('M900 250 L900 780', C.red, 8, 'stroke-dasharray="16 12"')}`;
  I['コ2'] = `
    <rect x="162" y="190" width="690" height="643" fill="${C.sky}" opacity=".5"/>
    ${line('M200 410 L830 410 M200 620 L830 620', C.gray, 8)}|||
    <rect x="260" y="330" width="80" height="80" rx="10" fill="${C.red}"/>${dot(560, 560, 50, C.orange)}<rect x="660" y="520" width="60" height="100" rx="10" fill="${C.green}"/>`;

  // ===== サ sa =====
  I['サ0'] = `
    <path d="M40 220 L960 220 L960 350 L40 350Z" fill="${C.gray}" opacity=".4"/>|||
    ${line('M60 350 l25 40 l25 -40 l25 40 l25 -40 l25 40 l25 -40 l25 40 l25 -40', C.gray, 6)}
    <rect x="940" y="180" width="90" height="200" rx="30" fill="${C.brown}"/>`;
  I['サ1'] = `
    <path d="M-20 200 Q500 140 1020 200 L1020 120 Q500 60 -20 120Z" fill="${C.red}" opacity=".7"/>|||${label(500, 1040, 'tempelpoort', C.red, 50)}`;
  I['サ2'] = `
    <rect x="30" y="240" width="940" height="80" rx="20" fill="${C.brown}" opacity=".5"/>|||
    <path d="M160 240 L160 160 L260 160 L260 240Z" fill="#fff" stroke="#2b2622" stroke-width="6"/>${line('M260 180 q40 0 40 30 q0 20 -40 20', '#2b2622', 6)}`;

  // ===== シ shi =====
  I['シ1'] = `
    ${line('M60 980 q40 -60 80 0 M150 1000 q40 -80 80 0', C.blue, 10)}${dot(120, 860, 16, C.blue)}${dot(220, 900, 12, C.blue)}
    ${bubble(560, 760, 'Sjjj!', 70)}`;
  I['シ2'] = `
    ${line('M40 100 L40 560', C.red, 10)}${label(40, 50, 'links', C.red, 50)}
    <path d="M560 760 L860 400" stroke="${C.red}" stroke-width="10" fill="none"/><path d="M860 400 L800 420 L850 460Z" fill="${C.red}"/>${label(600, 1000, 'omhoog!', C.red, 54)}`;
  I['シ0'] = `
    <circle cx="520" cy="500" r="480" fill="${C.yellow}" opacity=".4"/>|||${bubble(560, -60, 'Sjiek!', 64)}`;

  // ===== ス su =====
  I['ス0'] = `
    <path d="M181 171 L800 157 Q600 600 86 886 L-40 1000 L60 1000 L800 157Z" fill="${C.red}" opacity=".15"/>|||
    ${head(800, 80, 50)}${motion(130, 700, 80, -40, 3)}${bubble(-40, -80, 'Soeeef!', 58)}`;
  I['ス1'] = `
    <path d="M490 400 Q700 500 880 1000 L1040 900 Q900 500 600 300Z" fill="${C.red}" opacity=".5"/>|||
    ${head(500, 60, 56)}${motion(-30, 400, 80, 0, 3)}${bubble(-30, 520, 'Soeper!', 56)}`;
  I['ス2'] = `
    ${line('M-40 40 L1040 40', C.brown, 18)}${line('M490 40 L490 157', C.gray, 6)}${motion(900, 700, 70, 60, 3)}`;

  // ===== セ se =====
  I['セ0'] = `
    <rect x="30" y="300" width="960" height="100" rx="20" fill="${C.brown}" opacity=".35"/>|||
    <path d="M560 400 L760 360 L720 640 L600 600Z" fill="#fff" stroke="${C.blue}" stroke-width="8" opacity=".9"/>`;
  I['セ1'] = `${label(500, 1040, 'zoals せ, maar simpeler', C.blue, 46)}`;
  I['セ2'] = `
    <rect x="880" y="140" width="110" height="180" rx="18" fill="#2b2622" transform="rotate(20 935 230)"/><rect x="895" y="160" width="80" height="130" rx="10" fill="${C.sky}" transform="rotate(20 935 230)"/>
    ${head(160, 120, 56)}${line('M130 150 Q160 175 190 150', '#2b2622', 6)}`;

  // ===== ソ so =====
  I['ソ0'] = `
    ${[[200, 620], [320, 760], [600, 960], [850, 420]].map(([x, y]) => `<path d="M${x} ${y - 50} Q${x + 35} ${y} ${x} ${y + 20} Q${x - 35} ${y} ${x} ${y - 50}Z" fill="${C.blue}" opacity=".7"/>`).join('')}
    <ellipse cx="400" cy="1000" rx="260" ry="40" fill="${C.sky}"/>${bubble(560, -60, 'Zo, nat!', 56)}`;
  I['ソ1'] = `
    <path d="M100 640 L560 640 L560 900 Q560 1040 380 1040 L140 1040 Q60 1040 80 900Z" fill="${C.red}" opacity=".3"/>|||
    ${dot(900, 900, 80, C.blue, 'opacity=".7"')}${line('M840 870 Q900 840 960 900 M850 930 Q900 900 950 950', '#fff', 6)}`;
  I['ソ2'] = `
    <path d="M160 200 L320 460" stroke="${C.red}" stroke-width="10"/><path d="M320 460 L270 440 L320 410Z" fill="${C.red}"/>
    <path d="M820 220 L380 820" stroke="${C.red}" stroke-width="10"/><path d="M380 820 L390 760 L430 790Z" fill="${C.red}"/>
    ${label(700, 1040, 'beide omlaag', C.red, 52)}`;

  // ===== タ ta =====
  I['タ0'] = `
    <path d="M200 900 L560 60 L960 380Z" fill="${C.pink}" opacity=".35"/>|||
    <rect x="320" y="380" width="520" height="60" rx="20" fill="${C.gray}" opacity=".85" transform="rotate(40 580 410)"/>${label(780, 1040, 'taart', C.pink)}`;
  I['タ1'] = `
    <path d="M140 860 Q120 120 900 200 Q980 700 140 860Z" fill="${C.yellow}" opacity=".45"/>|||
    ${dot(450, 520, 34, C.green)}${dot(580, 600, 30, C.red)}${dot(680, 680, 30, C.green)}`;
  I['タ2'] = `
    <path d="M120 300 L900 300 L860 940 L160 940Z" fill="${C.brown}" opacity=".35"/>|||
    ${[0, 1, 2, 3, 4, 5].map(i => line(`M${400 + i * 65} ${445 + i * 55} l25 -25`, C.yellow, 10)).join('')}${label(500, 1040, 'tas', C.brown)}`;

  // ===== チ chi =====
  I['チ0'] = `${bird(520, 50, 0.8, C.yellow)}${bubble(-40, -100, 'Tjiep!', 70)}`;
  I['チ1'] = `
    <path d="M150 190 Q480 0 820 90 L805 160 Q480 80 162 240Z" fill="${C.yellow}" opacity=".8"/>|||
    ${[[60, 419], [960, 419]].map(([x, y]) => [0, 60, 120, 180, 240, 300].map(a => dot(x + 45 * Math.cos(a * Math.PI / 180), y + 45 * Math.sin(a * Math.PI / 180), 32, C.pink)).join('') + dot(x, y, 32, C.pink)).join('')}
    ${bubble(600, 620, 'Tsjie!', 64)}`;
  I['チ2'] = `${bird(860, 330, 0.7, C.green)}${label(760, 1040, 'tjiftjaf', C.green, 54)}`;

  // ===== ツ tsu =====
  I['ツ0'] = `
    <path d="M905 157 Q980 600 262 895 L1040 1040 L1040 157Z" fill="${C.sky}" opacity=".7"/>|||
    ${[[960, 240], [1010, 320], [940, 380]].map(([x, y]) => dot(x, y, 26, '#fff', 'stroke="' + C.blue + '" stroke-width="5"')).join('')}`;
  I['ツ1'] = `
    ${label(320, 40, 'stipjes boven', C.red, 50)}
    <path d="M850 260 L380 820" stroke="${C.red}" stroke-width="10"/><path d="M380 820 L390 760 L430 790Z" fill="${C.red}"/>${label(700, 1040, 'omlaag!', C.red, 54)}`;
  I['ツ2'] = `
    <rect x="60" y="80" width="520" height="440" rx="40" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="18 14"/>${label(320, 590, 'naast elkaar', C.red, 50)}`;

  // ===== テ te =====
  I['テ0'] = `
    ${line('M500 133 L500 20', '#2b2622', 12)}${dot(500, 10, 26, C.red)}
    ${line('M380 -20 q-40 40 0 80 M620 -20 q40 40 0 80 M320 -60 q-70 80 0 160 M680 -60 q70 80 0 160', C.gray, 8)}`;
  I['テ1'] = `
    ${line('M-40 300 Q100 250 195 133 M814 133 Q900 250 1040 300 M-40 450 L76 371 M910 371 L1040 450', C.gray, 6)}
    ${dot(195, 133, 20, C.green)}${dot(814, 133, 20, C.green)}${bubble(600, 620, 'Hallo?', 60)}`;
  I['テ2'] = `
    <path d="M40 160 Q500 -120 960 160 Z" fill="${C.red}" opacity=".45"/>
    ${[0, 1, 2, 3].map(i => `<path d="M${40 + i * 230} 160 q115 80 230 0" fill="#fff" opacity=".7"/>`).join('')}|||
    <ellipse cx="300" cy="980" rx="250" ry="40" fill="${C.brown}" opacity=".6"/>`;

  // ===== ト to =====
  I['ト0'] = `
    <path d="M220 90 L324 -60 L428 90Z" fill="${C.red}" stroke="#2b2622" stroke-width="6"/>
    <path d="M848 614 L848 450 L1000 500 L848 560" fill="${C.yellow}" stroke="#2b2622" stroke-width="6"/>`;
  I['ト1'] = `
    ${[[150, C.red], [420, C.green], [690, C.blue]].map(([y, c]) => `<rect x="230" y="${y}" width="190" height="200" rx="20" fill="${c}" opacity=".35"/>${eye(290, y + 80, 16)}${eye(360, y + 80, 16)}`).join('')}|||${label(700, 1040, 'totempaal', C.brown, 54)}`;
  I['ト2'] = `<path d="M780 640 L840 620 L910 640 L930 860 L760 860Z" fill="${C.blue}" stroke="#2b2622" stroke-width="6" opacity=".9"/>`;

  // ===== ナ na =====
  I['ナ0'] = `
    <rect x="-40" y="540" width="1080" height="400" fill="${C.pink}" opacity=".25"/>|||
    ${dot(519, 67, 22, '#fff', 'stroke="#2b2622" stroke-width="6"')}${line('M519 67 C750 -60 900 250 700 400 C560 520 760 700 980 640', C.red, 9)}`;
  I['ナ1'] = `
    <path d="M520 700 Q480 900 640 920 Q820 920 900 820" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="22 16"/>${label(760, 1040, 'geen knoop', C.red, 52)}`;
  I['ナ2'] = `
    ${label(519, -30, 'N', C.red, 70)}${label(-10, 420, 'W', C.gray, 60)}${label(1010, 420, 'O', C.gray, 60)}${label(160, 1050, 'Z', C.gray, 60)}
    <circle cx="519" cy="420" r="460" fill="none" stroke="${C.gray}" stroke-width="6" stroke-dasharray="10 16"/>`;

  // ===== ニ ni =====
  I['ニ0'] = `
    <ellipse cx="490" cy="210" rx="380" ry="120" fill="${C.skin}" opacity=".7"/>
    <ellipse cx="520" cy="710" rx="460" ry="130" fill="${C.skin}" opacity=".7"/>|||${label(500, 1000, 'knieën', C.brown)}`;
  I['ニ1'] = `${line('M60 100 L60 900', C.red, 12, 'stroke-dasharray="26 18"')}${label(500, 1000, 'zoals に zonder linkerstreep', C.red, 44)}`;
  I['ニ2'] = `
    ${line('M167 210 L167 320 M810 210 L810 320 M119 710 L119 820 M929 710 L929 820', C.gray, 16)}${label(500, 1000, 'nietjes', C.gray)}`;

  // ===== ヌ nu =====
  I['ヌ0'] = `
    ${line('M80 -40 L560 600', C.brown, 18)}${line('M300 -60 L700 560', C.brown, 18)}
    ${line('M300 900 q40 40 80 0 t80 0 t80 0 t80 0', C.yellow, 12)}`;
  I['ヌ1'] = `
    <g transform="translate(900 700) rotate(-30)">${dot(-40, 40, 40, 'none', 'stroke="' + C.red + '" stroke-width="12"')}${dot(40, 40, 40, 'none', 'stroke="' + C.red + '" stroke-width="12"')}${line('M-20 10 L60 -120 M20 10 L-60 -120', C.gray, 14)}</g>
    ${label(500, 1040, 'doorgeknipt', C.red, 54)}`;
  I['ヌ2'] = `${label(500, 1040, 'zoals ぬ, maar hoekig', C.blue, 46)}`;

  // ===== ネ ne =====
  I['ネ0'] = `
    <circle cx="500" cy="480" r="470" fill="#fff" stroke="${C.red}" stroke-width="40"/>|||${label(500, 1040, 'NEE!', C.red, 70)}`;
  I['ネ1'] = `
    <ellipse cx="571" cy="40" rx="190" ry="70" fill="${C.brown}" opacity=".7"/>${bird(820, -40, 0.7, C.blue, true)}`;
  I['ネ2'] = `
    <path d="M300 820 L700 820 L640 1040 L360 1040Z" fill="none" stroke="${C.gray}" stroke-width="6"/>
    ${line('M330 880 L670 880 M350 960 L650 960 M420 820 L440 1040 M560 820 L540 1040', C.gray, 4)}`;

  // ===== ノ no =====
  I['ノ0'] = `${bubble(-40, 100, 'NOOIT!', 74)}`;
  I['ノ1'] = `<circle cx="500" cy="560" r="440" fill="none" stroke="${C.blue}" stroke-width="10" stroke-dasharray="26 18"/>${label(820, 1060, 'の zonder rondje', C.blue, 46)}`;
  I['ノ2'] = `${motion(820, 500, 110, 130, 3)}${bubble(-40, 100, 'Nog één keer!', 52)}`;

  // ===== ハ ha =====
  I['ハ0'] = `
    ${line('M-40 900 q60 -40 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0', C.blue, 12)}
    <rect x="-40" y="900" width="1080" height="160" fill="${C.sky}" opacity=".7"/>`;
  I['ハ1'] = `
    <path d="M405 300 Q520 360 619 300 L860 820 Q500 960 120 820Z" fill="${C.pink}" opacity=".45"/>|||${bubble(600, -100, 'HA!', 84)}`;
  I['ハ2'] = `${head(510, 0, 64)}${line('M510 64 L510 190 M510 110 L380 50 M510 110 L640 50', '#2b2622', 12)}${bubble(640, 380, 'HA HA!', 64)}`;

  // ===== ヒ hi =====
  I['ヒ1'] = `${head(219, 0, 56)}${bubble(460, 520, 'Hie hie!', 56)}`;
  I['ヒ2'] = `
    <path d="M120 860 L960 860 Q920 1060 540 1060 Q160 1060 120 860Z" fill="${C.orange}" opacity=".6"/>|||
    ${line('M500 820 q-30 -50 0 -100 M640 820 q-30 -50 0 -100', C.gray, 8)}${bubble(460, 520, 'Hie, heet!', 54)}`;
  I['ヒ0'] = `
    <path d="M180 700 L180 960 L960 960 Q1000 900 960 860 L300 860 L300 700Z" fill="${C.brown}" opacity=".35"/>|||${label(560, 1050, 'hiel', C.brown)}`;

  // ===== フ fu =====
  I['フ0'] = `${line('M-60 400 Q100 360 160 440 M-60 500 Q80 470 140 540', C.sky, 10)}${bubble(-40, 600, 'Foe!', 74)}`;
  I['フ1'] = `
    <path d="M-40 1040 L500 120 L1040 1040Z" fill="${C.blue}" opacity=".2"/>
    <path d="M400 290 L500 120 L600 290 L550 260 L500 300 L450 260Z" fill="#fff" stroke="${C.blue}" stroke-width="6"/>|||`;
  I['フ2'] = `
    <path d="M760 80 Q900 40 960 120 L960 220 L800 220Z" fill="${C.skin}" stroke="#2b2622" stroke-width="6"/>
    ${dot(500, -40, 50, '#fff', 'stroke="#2b2622" stroke-width="7"')}${motion(600, 20, 80, 160, 3)}`;

  // ===== ヘ he =====
  I['ヘ0'] = `
    <path d="M-40 1000 L67 600 Q200 320 352 267 Q560 400 948 814 L1040 1000Z" fill="${C.green}" opacity=".4"/>|||
    ${line('M352 267 L352 120', C.brown, 18)}${dot(352, 80, 80, C.green)}`;
  I['ヘ1'] = `${label(600, 160, '= へ', C.blue, 90)}${bubble(-40, 760, 'Hé!', 74)}`;
  I['ヘ2'] = `
    <path d="M150 640 L150 1000 L820 1000 L820 760" fill="${C.orange}" opacity=".3" stroke="${C.orange}" stroke-width="10"/>|||
    <rect x="400" y="780" width="130" height="220" fill="${C.brown}" opacity=".8"/>${[150, 350, 550, 750].map(x => line(`M${x} 0 l-30 90`, C.blue, 8)).join('')}`;

  // ===== ホ ho =====
  I['ホ0'] = `
    ${line('M-40 200 L119 281 M905 281 L1040 200 M-40 360 L119 281 M905 281 L1040 360', C.gray, 5)}
    <path d="M820 520 L760 660 L830 660 L780 800" fill="none" stroke="${C.yellow}" stroke-width="16" stroke-linejoin="round"/>`;
  I['ホ1'] = `
    <path d="M500 40 L960 900 L40 900Z" fill="${C.green}" opacity=".35"/>|||
    ${sparkle(488, 40, 60)}${dot(250, 650, 30, C.red)}${dot(780, 700, 30, C.blue)}${dot(600, 500, 26, C.yellow)}${bubble(560, 900, 'HO HO HO!', 50)}`;
  I['ホ2'] = `
    <path d="M370 40 L610 40 L570 -60 L410 -60Z" fill="${C.brown}" stroke="#2b2622" stroke-width="6"/>${head(488, 110, 50)}
    <path d="M-40 1060 L-40 960 Q500 900 1040 960 L1040 1060Z" fill="${C.yellow}" opacity=".6"/>`;

  // ===== マ ma =====
  I['マ0'] = `
    <path d="M60 140 L940 140 L480 660Z" fill="${C.red}" opacity=".2"/>|||
    <path d="M900 700 l40 0 l0 120 q0 30 -20 30 q-20 0 -20 -30 l0 -90 M960 640 l0 180" fill="none" stroke="${C.gray}" stroke-width="10"/>
    ${line('M40 60 q-30 -40 0 -80 M980 60 q30 -40 0 -80', C.gray, 8)}`;
  I['マ1'] = `
    <circle cx="960" cy="140" r="130" fill="${C.blue}" opacity=".35"/>|||${eye(960, 90, 26)}
    ${line('M229 490 q60 -40 100 20 t100 20 t100 20', C.pink, 22)}`;
  I['マ2'] = `
    ${line('M895 205 L960 140 L1000 180', '#2b2622', 12)}
    <path d="M150 220 L880 220 L520 640Z" fill="${C.green}" opacity=".3"/>|||`;

  // ===== ミ mi =====
  I['ミ0'] = `${label(110, 160, 'do', C.blue, 54)}${label(80, 440, 're', C.blue, 54)}${label(40, 760, 'MI', C.red, 70)}`;
  I['ミ1'] = `
    <g transform="translate(960 560)">${dot(0, 0, 60, C.orange)}${dot(-60, -70, 26, C.orange)}${dot(0, -95, 26, C.orange)}${dot(60, -70, 26, C.orange)}</g>
    ${bubble(-40, 900, 'Miauw!', 60)}`;
  I['ミ2'] = `
    ${[[700, 180], [640, 450], [700, 800]].map(([x, y]) => [0, 1, 2].map(i => dot(x + i * 40, y + i * 10, 20 - i * 3, '#2b2622')).join('') + line(`M${x} ${y - 20} l-25 -50 M${x + 20} ${y - 20} l10 -55`, '#2b2622', 5)).join('')}`;

  // ===== ム mu =====
  I['ム0'] = `${head(500, 30, 56)}${line('M470 55 Q500 40 530 55', '#2b2622', 6)}${label(180, 40, 'zzz', C.blue, 60)}`;
  I['ム1'] = `
    <ellipse cx="850" cy="650" rx="150" ry="110" fill="${C.skin}" opacity=".8" stroke="#2b2622" stroke-width="6"/>|||
    ${bubble(-40, 80, 'Sterk!', 64)}`;
  I['ム2'] = `
    <path d="M500 40 L880 260 L880 700 L500 920 L120 700 L120 260Z" fill="${C.gray}" opacity=".25" stroke="${C.gray}" stroke-width="8"/>|||
    ${motion(-40, 880, 80, 0, 3)}`;

  // ===== メ me =====
  I['メ0'] = `
    ${line('M814 133 L124 895', C.gray, 30, 'opacity=".5"')}${line('M200 230 L170 130 M243 230 L243 120 M290 230 L320 130', C.gray, 12)}`;
  I['メ1'] = `
    <rect x="20" y="20" width="960" height="960" rx="30" fill="${C.yellow}" opacity=".25"/>
    ${line('M60 300 Q300 200 400 400 T700 700', C.brown, 6, 'stroke-dasharray="14 18"')}|||
    <rect x="780" y="860" width="160" height="110" rx="14" fill="${C.brown}" stroke="#2b2622" stroke-width="6"/><rect x="845" y="900" width="30" height="30" fill="${C.yellow}"/>`;
  I['メ2'] = `
    <path d="M150 700 Q60 980 400 980 Q800 980 900 700" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="22 16"/>${label(500, 1060, 'geen boog', C.red, 52)}`;

  // ===== モ mo =====
  I['モ0'] = `
    <path d="M857 162 L1000 20 L1040 80Z M929 448 L1060 560 L1000 600Z M214 162 L60 20 L20 80Z" fill="${C.blue}" opacity=".6"/>|||
    ${dot(500, 305, 30, C.red)}`;
  I['モ1'] = `${label(500, 1040, 'zoals も, hoekiger', C.blue, 48)}`;
  I['モ2'] = `
    <rect x="120" y="60" width="800" height="160" rx="20" fill="${C.pink}" opacity=".4"/>|||${label(520, 30, 'MOTEL', C.pink, 70)}${sparkle(960, 300, 30, C.pink)}`;

  // ===== ヤ ya =====
  I['ヤ0'] = `${head(257, 0, 56)}${line('M230 30 Q257 55 284 30', '#2b2622', 6)}${bubble(560, 620, 'Ja!', 84)}`;
  I['ヤ1'] = `
    <path d="M500 200 Q900 140 960 360 Q900 620 590 600 Q420 500 500 200Z" fill="${C.brown}" opacity=".35"/>|||${eye(700, 330, 24)}${eye(820, 320, 24)}`;
  I['ヤ2'] = `
    ${line('M924 210 L1000 420 L590 567', C.red, 6)}${dot(1000, 420, 28, C.gray)}${bubble(-40, 680, 'Ja, raak!', 54)}`;

  // ===== ユ yu =====
  I['ユ0'] = `
    <rect x="71" y="186" width="760" height="620" fill="${C.brown}" opacity=".3"/>|||${bubble(-60, -80, 'Joe-hoe!', 56)}`;
  I['ユ1'] = `
    <rect x="40" y="760" width="920" height="80" rx="16" fill="${C.brown}" opacity=".45"/>|||
    ${line('M140 840 L140 1000 M860 840 L860 1000', C.brown, 18)}${bubble(-40, 300, 'Joe, ga zitten!', 46)}`;
  I['ユ2'] = `
    ${head(120, 150, 58)}<path d="M70 140 Q120 60 170 140" fill="none" stroke="#2b2622" stroke-width="10"/>
    <rect x="160" y="230" width="560" height="560" fill="#fff" opacity=".0"/>${label(500, 1040, 'judo', C.blue)}`;

  // ===== ヨ yo =====
  I['ヨ0'] = `
    ${[162, 543, 852].map(y => line(`M148 ${y} L60 ${y}`, '#2b2622', 16)).join('')}<rect x="838" y="120" width="120" height="780" rx="40" fill="${C.pink}" opacity=".6"/>
    ${bubble(240, 640, 'Jo!', 70)}`;
  I['ヨ1'] = `
    <text x="1000" y="900" font-size="1000" font-weight="300" font-family="system-ui" fill="${C.blue}" opacity=".16" transform="scale(-1 1) translate(-1100 0)">E</text>|||${label(500, 1050, 'E achterstevoren', C.blue, 48)}`;
  I['ヨ2'] = `
    <rect x="148" y="120" width="740" height="780" fill="${C.brown}" opacity=".25"/>|||
    <rect x="250" y="390" width="140" height="150" fill="${C.red}"/><rect x="420" y="450" width="120" height="90" fill="${C.blue}"/><rect x="300" y="730" width="260" height="120" fill="${C.green}"/>`;

  // ===== ラ ra =====
  I['ラ0'] = `
    <path d="M150 440 Q600 380 870 420 Q860 900 300 905 Q120 800 150 440Z" fill="${C.gray}" opacity=".45"/>|||
    ${eye(560, 600, 24)}${dot(800, 520, 18, C.pink)}${line('M300 905 Q120 1000 40 900', C.pink, 12)}`;
  I['ラ1'] = `
    <path d="M150 420 Q600 360 870 420 Q860 900 300 905 Q120 800 150 420Z" fill="${C.red}" opacity=".3"/>|||
    ${dot(580, 620, 60, C.sky, 'stroke="#2b2622" stroke-width="8"')}<path d="M300 920 q-60 60 -40 140 q60 -40 120 -60 q-50 -20 -80 -80Z" fill="${C.orange}"/>`;
  I['ラ2'] = `
    <rect x="160" y="420" width="700" height="520" fill="${C.sky}" opacity=".45" stroke="${C.blue}" stroke-width="8"/>
    <path d="M871 405 Q600 700 300 905 L871 905Z" fill="${C.red}" opacity=".3"/>|||`;

  // ===== リ ri =====
  I['リ0'] = `
    <rect x="200" y="20" width="60" height="140" rx="30" fill="${C.brown}"/><rect x="705" y="20" width="60" height="140" rx="30" fill="${C.brown}"/>
    ${line('M-40 980 q60 -40 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0', C.blue, 12)}`;
  I['リ1'] = `${label(500, 1050, 'zoals り: rechts langer', C.blue, 48)}`;
  I['リ2'] = `
    <path d="M150 119 L270 119 L280 600 L150 600Z" fill="${C.sky}" opacity=".7"/><path d="M680 119 L790 119 Q790 800 376 960 L300 860 Q680 700 680 119Z" fill="${C.sky}" opacity=".7"/>|||`;

  // ===== ル ru =====
  I['ル0'] = `
    ${head(390, 0, 52)}<path d="M-40 1000 Q300 900 1040 520" fill="none" stroke="${C.gray}" stroke-width="10" opacity=".5"/>`;
  I['ル1'] = `
    ${line('M-40 960 q60 -40 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0', C.blue, 12)}
    <path d="M520 120 L520 60 Q520 20 560 20 L700 20" fill="none" stroke="${C.brown}" stroke-width="16"/>`;
  I['ル2'] = `
    <path d="M200 160 Q400 -60 640 120 Q700 300 540 380 Q300 360 200 160Z" fill="${C.brown}" opacity=".4"/>|||${eye(500, 120, 20)}
    ${motion(980, 460, 80, -40, 3)}`;

  // ===== レ re =====
  I['レ0'] = `
    <rect x="180" y="40" width="130" height="860" rx="20" fill="${C.gray}" opacity=".35"/>|||
    ${[[900, 520], [950, 600], [1000, 520]].map(([x, y]) => `<path d="M${x} ${y - 40} Q${x + 25} ${y} ${x} ${y + 15} Q${x - 25} ${y} ${x} ${y - 40}Z" fill="${C.blue}"/>`).join('')}`;
  I['レ1'] = `<circle cx="520" cy="560" r="460" fill="${C.green}" opacity=".18"/>|||${label(700, 300, 'geregeld!', C.green, 60)}`;
  I['レ2'] = `${dot(980, 300, 40, '#2b2622')}${motion(1000, 360, 70, -60, 3)}`;

  // ===== ロ ro =====
  I['ロ0'] = `
    <rect x="133" y="171" width="738" height="715" fill="${C.gray}" opacity=".3"/>|||
    ${eye(340, 420, 50)}${eye(660, 420, 50)}<rect x="320" y="640" width="360" height="70" rx="20" fill="${C.red}"/>
    ${line('M500 171 L500 40', '#2b2622', 12)}${dot(500, 30, 30, C.red)}`;
  I['ロ1'] = `
    <rect x="133" y="171" width="738" height="715" fill="${C.yellow}" opacity=".2"/>|||
    <rect x="240" y="300" width="160" height="120" fill="${C.brown}" transform="rotate(-8 320 360)"/>${dot(620, 520, 60, C.red)}<rect x="300" y="620" width="240" height="140" fill="${C.blue}" transform="rotate(10 420 690)"/>`;
  I['ロ2'] = `
    <rect x="133" y="171" width="738" height="715" fill="${C.red}" opacity=".35"/>|||
    <rect x="100" y="140" width="800" height="780" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="10 14"/>`;

  // ===== ワ wa =====
  I['ワ0'] = `<path d="M150 200 L870 200 Q820 700 330 880 Q150 700 150 200Z" fill="${C.sky}" opacity=".7"/>|||`;
  I['ワ1'] = `${line('M60 200 L60 700', C.red, 12, 'stroke-dasharray="26 18"')}${label(520, 1050, 'わ zonder linkerstreep', C.red, 46)}`;
  I['ワ2'] = `
    <path d="M150 200 L870 200 Q820 700 330 880 Q150 700 150 200Z" fill="${C.yellow}" opacity=".5"/>
    ${[300, 450, 600].map(x => line(`M${x} 220 L${x - 80} 780`, '#fff', 10)).join('')}${[350, 500, 650].map(y => line(`M170 ${y} L820 ${y}`, '#fff', 10)).join('')}|||`;

  // ===== ヲ wo =====
  I['ヲ0'] = `
    ${[157, 457].map(y => line(`M143 ${y} L60 ${y}`, '#2b2622', 16)).join('')}${bubble(560, 620, 'Wo-ow!', 60)}`;
  I['ヲ1'] = `${line('M286 886 Q140 1000 40 920', C.red, 10, 'stroke-dasharray="18 14"')}${label(700, 1050, 'ヨ + staartje', C.red, 50)}${bubble(-40, 520, 'Wow!', 64)}`;
  I['ヲ2'] = `
    ${line('M80 100 L180 1000 M260 100 L360 1000', C.brown, 12)}${[250, 450, 650, 850].map(y => line(`M${90 + y * 0.11} ${y} L${270 + y * 0.11} ${y}`, C.brown, 10)).join('')}
    ${head(700, 0, 50)}${bubble(560, 620, 'Woah!', 64)}`;

  // ===== ン n =====
  I['ン0'] = `<circle cx="520" cy="540" r="470" fill="${C.yellow}" opacity=".35"/>|||${bubble(-40, 880, 'Nnn...', 60)}`;
  I['ン1'] = `
    <path d="M300 880 L800 400" stroke="${C.red}" stroke-width="10"/><path d="M800 400 L740 420 L790 460Z" fill="${C.red}"/>
    ${label(320, 80, 'één stip', C.red, 50)}${label(700, 1040, 'omhoog!', C.red, 54)}`;
  I['ン2'] = `${label(560, 1040, 'alleen een medeklinker', C.blue, 46)}${bubble(560, 80, 'nnn', 70)}`;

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
