# Extracts the outline of every kana from Noto Sans CJK JP into js/kana-glyphs.js, so pictures can be
# drawn exactly on top of the character, whatever font the visitor's browser has.
# Noto Sans CJK is licensed under the SIL Open Font License 1.1 (embedding outlines is allowed).
# Run: python3 tools/extract-glyphs.py   (needs fontTools and the Noto CJK fonts installed)
import json, re, sys, subprocess
from fontTools.ttLib import TTCollection
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc'
coll = TTCollection(FONT)
font = next(f for f in coll.fonts if 'JP' in f['name'].getDebugName(1))
cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
upm = font['head'].unitsPerEm
asc = font['hhea'].ascent if 'hhea' in font else 880

kana = json.loads(subprocess.check_output(['node', '-e',
  "global.window={};require('./js/kana-data.js');const o=[];for(const s in window.KANA_DATA)for(const r in window.KANA_DATA[s])for(const k of window.KANA_DATA[s][r])o.push(k[0]);console.log(JSON.stringify(o))"]))
out = {}
for k in kana:
    pen = SVGPathPen(glyphs)
    # font units: y up, baseline 0. SVG: y down, 1000x1000 box with the em square filling it.
    tp = TransformPen(pen, (1000 / upm, 0, 0, -1000 / upm, 0, 880 * 1000 / upm))
    glyphs[cmap[ord(k)]].draw(tp)
    d = pen.getCommands()
    d = re.sub(r'(\d+\.\d)\d+', r'\1', d)
    out[k] = d
with open('js/kana-glyphs.js', 'w') as f:
    f.write('// Kana outlines from Noto Sans CJK JP Medium (SIL Open Font License 1.1), in a 1000x1000 box.\n')
    f.write('// Made by tools/extract-glyphs.py. Pictures in js/illustrations.js are drawn on top of these.\n')
    f.write('window.KANA_GLYPHS = ' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n')
print(len(out), 'glyphs,', sum(len(v) for v in out.values()) // 1024, 'KB')
