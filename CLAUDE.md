# Kana Practice — Project Context

Notes for Claude (or any AI assistant). The player brings the ideas, the assistant does the coding. Explain IT things in basic terms. Be a sparring partner: critical where it helps, never disagreeing just for the sake of it. Warm tone, humour welcome.

Last updated: 2026-12-14 (v0.12)

## Purpose

Learn Japanese hiragana and katakana with **mnemonics first**, not brute-force drilling. The player has a cognitive-psychology background; design choices should hold up against what's known about memory (retrieval practice, elaborative encoding, spacing). Most kana apps just drill; this one makes the mnemonic the centre.

Language learning in general is the long-term idea (the repo is `language_practice`), kana is the first module.

## What the player asked for (v0.1)

- **Learn section**: every character has **three** mnemonics. Since v0.3 **all Dutch** (player's first language; they always picked the Dutch one, which defeated the point of having three. A language switch was considered and rejected: double the writing for an option they wouldn't use). The player picks the one that works best; the pick is saved. (Added by Claude, player hasn't objected: a fourth "write your own" option. Self-made mnemonics tend to stick best.)
- **Quiz**: show a kana, the player answers.
  - Right → show it's right and **move on automatically**.
  - Wrong → **don't** move on. Show the chosen mnemonic so they can study it; continue only when they press OK ("Got it").
  - Goes on **indefinitely** until the player stops.
  - Characters answered wrong appear **more often**.
- Branches: `main` and `preview` (see Workflow).

## How it works

Static site, no build step, no dependencies: `index.html`, `style.css`, `js/`. Plain `<script>` files (not ES modules) so it also works when `index.html` is opened straight from disk.

- `js/kana-data.js` — all 92 kana: `[kana, romaji, [other accepted spellings], [3 mnemonics]]`, grouped by script and row; `KANA_ROWS`; `KANA_LOOKALIKES` (groups that are easy to confuse).
  - Mnemonics start with `nl:` (`en:` still supported by the code). Mind Dutch spelling vs Japanese sounds: u = 'oe', i = 'ie', shi = 'sji', chi = 'tsji', tsu = 'tsoe', y = 'j' (so 'koe' fits ku, 'nu' does NOT fit nu). The learn grid shows this as a pronunciation tip. Language pills are only shown for non-Dutch and own mnemonics. Shape first, then the sound, ending in `→ romaji`. Where kana look alike, at least one mnemonic says how to tell them apart (シ/ツ, ソ/ン, ぬ/め, る/ろ, は/ほ…). **Mnemonics must survive both forms** (player's point, v0.11): anchor on features that stay the same in print and handwriting (number of crossbars, overall outline, which side is longer), never on a gap between strokes, because print joins き さ り and writes そ in one stroke. Checked in v0.11: all 15 mnemonics for き さ そ ふ り hold up except り's "two reeds/two oars"; v0.12 rewrote those as reed bending in the wind and a stream flowing into a river ("met een gaatje of al samengestroomd": naming both forms inside the mnemonic), with new pictures.
  - Accepted alternatives: shi/si, chi/ti, tsu/tu, fu/hu, wo/o, n/nn.
- `js/scheduler.js` — pure logic (Node-loadable): weights, retries, answer checking.
  - Weight starts at 1; never-asked kana count as 3 so new ones show up early.
  - Wrong → weight doubles (at least 4, max 16) and the kana is **scheduled to come back after 3-5 other cards** (a retry while the mnemonic is still fresh, but not instantly: that would just test short-term memory).
  - Right → weight × 0.6 (min 1).
  - Never the same kana twice in a row; the two most recent are avoided when possible.
  - Stats are kept across sessions, so a kana that was hard yesterday still comes up often today.
- `js/app.js` — screens, routing via the part after `#` (`#learn/hiragana`, `#kana/あ`, `#quiz`, `#summary`), localStorage (`kana-practice-v1`: picks, custom mnemonics, stats, settings).
  - Quiz answers are **typed** (romaji), not multiple choice: recall is a much stronger memory test than recognition. Empty Enter or the "Don't know" button = "I don't know".
  - **Auto-check while typing** (v0.8, player's request): no Check button. `S.judgeTyping` runs on every keystroke: right as soon as an accepted spelling is typed; wrong once the letters form a whole other reading ("sa" for か) or can't become any reading ("x"); waits while halfway through some reading ("s"), so the "you typed さ" comparison still works. Only "n" is ambiguous (ん, or the start of na/ni…): judged after 900 ms. Enter still submits whatever is typed. An empty Enter within 500 ms of a new card is ignored (habit-Enter after an auto-checked answer). Trade-off: a typo can no longer be fixed before it counts.
  - **Sound** (v0.9, player's request: hearing it helps remember the pronunciation): `js/voice.js` uses the browser's built-in text-to-speech (Web Speech API, no audio files). After every answer, right or wrong, the kana is spoken. It always speaks the **katakana** twin, because a lone hiragana は/へ can be read as the particle "wa"/"e". Prefers online/natural/Google Japanese voices; rate 0.8. 🔊/🔇 toggle in the quiz top bar (`settings.sound`, not in the backup: it's per device). "🔊 Hear it" button on the wrong-answer panel works even when muted. No Japanese voice on the device → button greyed out with a tooltip on how to add one (Windows: add Japanese language with speech); nothing else breaks. The smoke test fakes a voice to check what gets said.
  - Correct: green, then next card: 650 ms without sound; with sound (v0.10) it waits until the voice is done + 400 ms (at least 650 ms, at most 2.5 s in case the browser never reports "done").
  - **Font variety** (v0.10, player's request: real-life kana don't look like the app's one font): `js/fonts.js` has 16 Google Fonts (textbook Klee One + print gothic/mincho, rounded, handwriting, brush calligraphy, display, pixel). Only the 92 kana are downloaded (`&text=` parameter: a few KB per font instead of MB). Fonts that fail to load are left out. Home setting "Font style": Textbook only / **Some variety** (default, ~1 in 3 cards) / Lots of variety (every card random). Non-textbook cards get a small random tilt/skew/squeeze (more for handwriting). After answering, the font name + kind shows under the card; on a wrong answer the study panel shows the kana in that font = textbook shape, because the mnemonics describe textbook shapes. Learn pages have an "In the wild" row: the kana in every font. Stats stay per kana (not per font). **Two forms** (v0.11, player's request after spotting the joined さ in Shippori Mincho): `KANA_VARIANTS` in `kana-data.js` (き, さ, り, そ, ふ; Dutch notes) for kana whose print form clearly differs from handwriting (print joins strokes, a leftover from brush writing; handwriting/textbooks lift the pen). Yellow "Twee vormen" box on the learn page (met de hand = Klee One, gedrukt = Noto Sans JP), a small "2" badge in the learn grid, and the same box after a miss in the quiz with a third column "deze kaart" when the card used another font. In 'some' mode these kana get another font 50% of the time instead of 35%. Checked against all 16 fonts before writing the notes. To see real fonts where Google Fonts is blocked: `node tools/font-preview.js OUT_DIR FONTSOURCE_NODE_MODULES` (npm `@fontsource/*` packages; see the file).
  - Wrong: red, the chosen mnemonic (or all three to pick from, if none chosen yet). If the typed answer is the reading of another kana in the same script, both are shown side by side with that kana's mnemonic. "Got it" is locked for 1.2 s so a stray Enter can't skip studying. You can switch mnemonics from there.
  - Quiz setup on the home screen: scripts (hiragana/katakana/both) and rows. Default: hiragana vowels only. Starting small is deliberate.
  - Home shows "Trickiest so far" (kana with misses, by weight) and a two-click "Reset quiz stats" (mnemonic picks stay).
- **Storage per site** (v0.2): main uses `kana-practice-v1`, preview `kana-practice-preview-v1` (both sites share one domain, so they'd otherwise share storage). On its first visit, preview starts from a copy of main's data. Since v0.8.1 the preview site shows a yellow **PREVIEW** badge, warning-tape stripe on top, "PREVIEW ·" in the tab title and "(preview)" after the version (the player once tested main by mistake). Addresses: main `https://gymmomaker.github.io/language_practice/`, preview `…/language_practice/preview/`. GitHub Pages caches files ~10 min (browser + CDN), so a fresh deploy can take a while to show.
- **Picks survive mnemonic edits** (v0.2): a pick is stored as the option number plus that option's text (`pickText`). On load, if the text at that number changed, the pick is found again by its text; if the text is gone, it becomes the player's own mnemonic. So editing or reordering mnemonics in `kana-data.js` never silently changes someone's pick. **When you rewrite a mnemonic, add `old text → new text` to `KANA_MNEMONIC_RENAMES`** (end of `kana-data.js`, v0.12): picks and backup files on the old text then move to the new one instead of becoming an own mnemonic. A logic test checks every rename points at an existing text. Picks saved by v0.1 have no text; `js/legacy-picks.js` holds the v0.1-v0.2 mnemonic lists to translate them (v0.3 replaced the English ones: an English pick becomes the player's own mnemonic).
- **Backup file** (v0.2, `js/backup.js`): "Download backup" / "Load backup…" on the home screen. JSON with `format: "language-practice/kana-progress"`, `formatVersion: 1`. Keyed by the kana character, stores the picked mnemonic's TEXT (not its number), own mnemonics, stats and quiz settings. Loading matches picks by text; a text that no longer exists becomes an own mnemonic. **Future versions must keep loading formatVersion 1 files** (the player relies on this to avoid re-picking 92 times). Add fields freely; bump formatVersion only when old fields change meaning, and keep a converter for older files.
- **Pictures** (v0.4-v0.7): all 92 kana × 3 options = 276 pictures done. Key = kana + option number, and option order is [original Dutch, new 1, new 2] from v0.3; double-check the mapping when drawing (v0.7 caught シ and ヒ drawn in the wrong slots). The player likes the doodle style and wants a picture for **all three** options of every kana; the rest is still to be drawn. Since v0.5 the three options are shown **side by side** with a big picture on top (phones: swipe sideways), because the thumbnails were too small; own mnemonic box below. Kana without pictures keep the plain list. `js/illustrations.js`, keyed `kana + option number` (`あ1`). Drawn as SVG on top of the kana outline from `js/kana-glyphs.js` (Noto Sans CJK JP Medium outlines, OFL, made by `tools/extract-glyphs.py`), so props line up with the strokes whatever font the browser has. Text before `|||` is drawn behind the kana, the rest in front. Shown as thumbnails on the mnemonic options and big in the quiz study panel. Check placement with `node tools/sheet.js OUT.png "あいう" [grid]`. When a mnemonic text changes, its picture must change too.
- Font: Klee One (Google Fonts), a handwriting-style font, so kana look like the textbook shapes the mnemonics describe. Falls back to system Japanese fonts offline.

## Workflow

- Work on `preview`; the player tests at `/preview/`. When happy, merge to `main`.
- `.github/workflows/test.yml` runs `tests/logic.js` on push. `deploy.yml` runs after tests pass and publishes **both** branches as one Pages site: main at the root, preview under `/preview/`. Pages source must be set to "GitHub Actions" in the repo settings.
- Before pushing: `node tests/logic.js` and `node tests/smoke.js [SCREENSHOT_DIR]` (Playwright). Look at the screenshots yourself.
- Bump `VERSION` in `js/app.js` for each change the player will see.

## Ideas not built yet (don't build unasked)

- Dakuten/handakuten (が, ぱ…) and combos (きゃ…): could be taught as rules on top of the base kana rather than 3 mnemonics each.
- Reverse direction (romaji → pick the kana), export/import of progress between devices.
- Fonts: a 'trickiest fonts' stat, or start with textbook and add variety automatically once a kana is known.
