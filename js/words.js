// Real Japanese words for the quiz (v0.14): reading whole words links kana that often go together.
// Format: [word, Dutch meaning]. The romaji is worked out from the kana data, so it can't be mistyped here.
//
// Rules (tests/logic.js checks them):
// - Only the 92 base kana the app teaches: no dakuten (が, ば…), no small kana (っ, ゃ…), no long-vowel mark (ー).
// - At least two kana per word.
// - ん is never followed by a vowel, a y-kana or an n-kana (ん+い, ん+や, ん+な…): typed as romaji those
//   are ambiguous ("kani" = かに or かんい?), so the quiz couldn't tell what you meant.
// The quiz only uses words whose kana are ALL in the rows you selected, so add words for every row.
window.KANA_WORDS = {
  hiragana: [
    // vowels only
    ['あい', 'liefde'], ['あお', 'blauw'], ['いえ', 'huis'], ['うえ', 'boven'], ['おい', 'neefje'],
    ['いう', 'zeggen'], ['あう', 'ontmoeten'],
    // + k
    ['あか', 'rood'], ['いか', 'inktvis'], ['えき', 'station'], ['かお', 'gezicht'], ['いけ', 'vijver'],
    ['こい', 'karper'], ['かい', 'schelp'], ['きく', 'luisteren'], ['ここ', 'hier'], ['こえ', 'stem'],
    ['あき', 'herfst'], ['いく', 'gaan'], ['かき', 'kaki (vrucht)'], ['きかい', 'machine'],
    // + s
    ['あさ', 'ochtend'], ['いす', 'stoel'], ['すし', 'sushi'], ['さけ', 'zalm'], ['あし', 'voet'],
    ['うし', 'koe'], ['しお', 'zout'], ['すいか', 'watermeloen'], ['そこ', 'daar'], ['かさ', 'paraplu'],
    ['おかし', 'snoep'], ['すき', 'leuk vinden'], ['せかい', 'wereld'], ['あそこ', 'daarginds'],
    // + t
    ['たこ', 'octopus'], ['した', 'onder'], ['くち', 'mond'], ['つくえ', 'bureau'], ['ちかてつ', 'metro'],
    ['そと', 'buiten'], ['あした', 'morgen'], ['とけい', 'klok'], ['たいこ', 'trommel'], ['いと', 'draad'],
    ['つき', 'maan'], ['たかい', 'hoog; duur'], ['ちいさい', 'klein'], ['おと', 'geluid'], ['あつい', 'heet'],
    ['うた', 'lied'], ['いち', 'één'],
    // + n
    ['いぬ', 'hond'], ['ねこ', 'kat'], ['なつ', 'zomer'], ['なに', 'wat?'], ['あに', 'oudere broer'],
    ['あね', 'oudere zus'], ['にく', 'vlees'], ['きのこ', 'paddenstoel'], ['たぬき', 'wasbeerhond'],
    ['おかね', 'geld'], ['さかな', 'vis'], ['なか', 'binnenin'], ['にし', 'west'], ['くに', 'land'],
    // + h
    ['はな', 'bloem; neus'], ['ひと', 'mens'], ['ほし', 'ster'], ['ふね', 'schip'], ['へそ', 'navel'],
    ['ひこうき', 'vliegtuig'], ['はし', 'eetstokjes; brug'], ['ふたつ', 'twee (dingen)'], ['はなし', 'verhaal'],
    ['ひとつ', 'één (ding)'], ['ふく', 'kleren'], ['はこ', 'doos'], ['ほね', 'bot'],
    // + m
    ['みみ', 'oor'], ['むし', 'insect'], ['まち', 'stad'], ['みせ', 'winkel'], ['もも', 'perzik'],
    ['あたま', 'hoofd'], ['なまえ', 'naam'], ['くも', 'wolk; spin'], ['うみ', 'zee'], ['さむい', 'koud'],
    ['まめ', 'boon'], ['もの', 'ding'], ['いま', 'nu'], ['みち', 'weg'], ['かみ', 'papier; haar'],
    ['あめ', 'regen'], ['しま', 'eiland'], ['くま', 'beer'],
    // + y
    ['やま', 'berg'], ['ゆき', 'sneeuw'], ['ゆめ', 'droom'], ['やさい', 'groente'], ['へや', 'kamer'],
    ['よむ', 'lezen'], ['やすみ', 'vakantie; pauze'], ['ふゆ', 'winter'], ['やね', 'dak'],
    // + r
    ['はる', 'lente'], ['よる', 'nacht'], ['そら', 'lucht'], ['さる', 'aap'], ['くるま', 'auto'],
    ['くすり', 'medicijn'], ['とり', 'vogel'], ['みる', 'kijken'], ['りす', 'eekhoorn'], ['ろく', 'zes'],
    ['しろ', 'wit'], ['くろ', 'zwart'], ['さくら', 'kersenbloesem'], ['ひかり', 'licht'], ['いろ', 'kleur'],
    ['もり', 'bos'], ['こころ', 'hart'], ['れきし', 'geschiedenis'],
    // + w and ん
    ['わたし', 'ik'], ['かわ', 'rivier'], ['にわ', 'tuin'], ['わに', 'krokodil'], ['かわいい', 'schattig'],
    ['わかる', 'begrijpen'], ['ほん', 'boek'], ['みかん', 'mandarijn'], ['せんせい', 'leraar'],
    ['てんき', 'het weer'], ['にほん', 'Japan'], ['かんたん', 'makkelijk'], ['おんせん', 'hete bron'],
    ['しんかんせん', 'hogesnelheidstrein'], ['らいねん', 'volgend jaar'],
  ],
  // Katakana is mostly used for words borrowed from other languages, so these will often sound familiar.
  katakana: [
    ['ホテル', 'hotel'], ['カメラ', 'camera'], ['トマト', 'tomaat'], ['メモ', 'memo'], ['メロン', 'meloen'],
    ['レモン', 'citroen'], ['ミルク', 'melk'], ['テニス', 'tennis'], ['ネクタイ', 'stropdas'], ['ナイフ', 'mes'],
    ['トイレ', 'wc'], ['イタリア', 'Italië'], ['アメリカ', 'Amerika'], ['マスク', 'mondkapje'], ['スイス', 'Zwitserland'],
    ['ハワイ', 'Hawaï'], ['ロシア', 'Rusland'], ['メキシコ', 'Mexico'], ['ケニア', 'Kenia'], ['アイス', 'ijsje'],
    ['クリスマス', 'Kerstmis'], ['オムレツ', 'omelet'], ['キウイ', 'kiwi'], ['レタス', 'sla'], ['ココア', 'chocolademelk'],
    ['ハンサム', 'knap'], ['インク', 'inkt'], ['テント', 'tent'], ['ハム', 'ham'], ['ミシン', 'naaimachine'],
    ['カナリア', 'kanarie'], ['アフリカ', 'Afrika'], ['フランス', 'Frankrijk'], ['ハンカチ', 'zakdoek'],
    ['マラソン', 'marathon'], ['コアラ', 'koala'], ['ライオン', 'leeuw'], ['キリン', 'giraf'],
    ['カメレオン', 'kameleon'], ['イルカ', 'dolfijn'], ['ワイン', 'wijn'], ['ミント', 'munt (kruid)'],
    ['シナモン', 'kaneel'], ['タオル', 'handdoek'], ['アイロン', 'strijkijzer'], ['ラムネ', 'limonade'],
    ['カタカナ', 'katakana'], ['セロリ', 'selderij'], ['ユニセフ', 'Unicef'], ['ヒマラヤ', 'Himalaya'],
    ['エアコン', 'airco'], ['ヌテラ', 'Nutella'], ['テクノ', 'techno'], ['モノクロ', 'zwart-wit'],
    ['ヘルシンキ', 'Helsinki'], ['トヨタ', 'Toyota'],
  ],
};
