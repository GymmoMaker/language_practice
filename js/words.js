// Real Japanese words for the quiz (v0.14): reading whole words links kana that often go together.
// Format: [word, Dutch meaning]. The romaji is worked out from the kana data, so it can't be mistyped here.
//
// Rules (tests/logic.js checks them):
// - Only kana the app teaches: the 92 base kana and (v0.15) the 50 with ゛/゜ (が, ぱ…).
//   Since v0.17 also combos (きゃ), small っ and ー. Not taught (so not allowed): small ァィゥェォ (ティ, ファ…).
// - っ never first or last, ー never first, nothing after っ that isn't a consonant.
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
    // with ゛ and ゜ (v0.15): only asked when those rows are selected
    ['ながい', 'lang'], ['かがみ', 'spiegel'], ['えいが', 'film'], ['かぎ', 'sleutel'], ['うさぎ', 'konijn'],
    ['ぎんこう', 'bank'], ['すぐ', 'meteen'], ['かぐ', 'meubels'], ['かげ', 'schaduw'], ['げんき', 'gezond; energiek'],
    ['ごはん', 'rijst; maaltijd'], ['りんご', 'appel'], ['たまご', 'ei'], ['ひざ', 'knie'], ['ざる', 'vergiet'],
    ['じかん', 'tijd'], ['ひじ', 'elleboog'], ['じしん', 'aardbeving'], ['みず', 'water'], ['ちず', 'landkaart'],
    ['すずめ', 'mus'], ['かぜ', 'wind; verkoudheid'], ['ぜんぶ', 'alles'], ['なぞ', 'raadsel'], ['かぞく', 'gezin'],
    ['ぞう', 'olifant'], ['からだ', 'lichaam'], ['ただ', 'gratis'], ['くだもの', 'fruit'], ['はなぢ', 'neusbloeding'],
    ['つづく', 'doorgaan'], ['でんわ', 'telefoon'], ['でぐち', 'uitgang'], ['まど', 'raam'], ['どこ', 'waar?'],
    ['こども', 'kind'], ['かばん', 'tas'], ['ばら', 'roos'], ['そば', 'boekweitnoedels'], ['えび', 'garnaal'],
    ['くび', 'nek'], ['へび', 'slang'], ['ぶた', 'varken'], ['ぶどう', 'druif'], ['たべもの', 'eten'],
    ['なべ', 'pan'], ['かべ', 'muur'], ['ぼうし', 'hoed'], ['ぼく', 'ik (jongens)'], ['かんぱい', 'proost!'],
    ['しんぱい', 'zorgen'], ['ぴかぴか', 'glimmend'], ['えんぴつ', 'potlood'], ['てんぷら', 'tempura'],
    ['ぺこぺこ', 'rammelende maag'], ['ぺらぺら', 'vloeiend (praten)'], ['さんぽ', 'wandeling'],
    ['たんぽぽ', 'paardenbloem'], ['みどり', 'groen'], ['ひらがな', 'hiragana'],
    // combos (v0.17): only asked when "きゃ combos" and the base kana's row are selected
    ['きょう', 'vandaag'], ['ぎゅうにゅう', 'melk'], ['しゃしん', 'foto'], ['しゅくだい', 'huiswerk'], ['じしょ', 'woordenboek'],
    ['ちゃいろ', 'bruin'], ['ひゃく', 'honderd'], ['びょういん', 'ziekenhuis'], ['りょこう', 'reis'], ['りょうり', 'gerecht; koken'],
    ['しょくどう', 'kantine'], ['きゅうり', 'komkommer'], ['ぎゅうどん', 'rundvleeskom'], ['じゅぎょう', 'les'], ['でんしゃ', 'trein'],
    ['かいしゃ', 'bedrijf'], ['いしゃ', 'dokter'], ['おちゃ', 'groene thee'], ['ちゃわん', 'rijstkom'], ['しょうゆ', 'sojasaus'],
    ['じゃま', 'in de weg'], ['きんぎょ', 'goudvis'], ['ぎゃく', 'omgekeerd'], ['みゃく', 'hartslag'], ['りゃく', 'afkorting'],
    ['ひょう', 'luipaard'], ['にょろにょろ', 'kronkelend'], ['ちゅうい', 'opgepast'], ['にゃあ', 'miauw'], ['とうきょう', 'Tokio'],
    ['じゅう', 'tien'], ['きゅう', 'negen'], ['ちゅうごく', 'China'], ['しゅみ', 'hobby'], ['かしゅ', 'zanger'],
    // small っ (v0.17)
    ['がっこう', 'school'], ['きって', 'postzegel'], ['ちょっと', 'een beetje; even'], ['いっしょ', 'samen'], ['ざっし', 'tijdschrift'],
    ['もっと', 'meer'], ['きっぷ', 'kaartje'], ['はっぴゃく', 'achthonderd'], ['まっすぐ', 'rechtdoor'], ['みっつ', 'drie (dingen)'],
    ['よっつ', 'vier (dingen)'], ['ずっと', 'de hele tijd'], ['けっこう', 'prima; genoeg'], ['せっけん', 'zeep'], ['にっき', 'dagboek'],
    ['まっちゃ', 'matcha'], ['ぴょんぴょん', 'huppelend'], ['ろっぴゃく', 'zeshonderd'],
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
    // with ゛ and ゜ (v0.15). ヂ and ヅ are left out: they hardly exist in real words.
    ['ガム', 'kauwgom'], ['ガラス', 'glas'], ['ギフト', 'cadeau'], ['グラス', 'drinkglas'], ['ゲスト', 'gast'],
    ['ゴリラ', 'gorilla'], ['ゴルフ', 'golf'], ['ピザ', 'pizza'], ['デザイン', 'ontwerp'], ['ラジオ', 'radio'],
    ['ジム', 'sportschool'], ['ズボン', 'broek'], ['ゼロ', 'nul'], ['プレゼント', 'cadeautje'], ['アマゾン', 'Amazone'],
    ['ゾンビ', 'zombie'], ['オランダ', 'Nederland'], ['カナダ', 'Canada'], ['パンダ', 'panda'], ['デニム', 'spijkerstof'],
    ['ドア', 'deur'], ['ドイツ', 'Duitsland'], ['サラダ', 'salade'], ['バナナ', 'banaan'], ['バス', 'bus'],
    ['テレビ', 'tv'], ['ビル', 'kantoorgebouw'], ['ブラシ', 'borstel'], ['ベル', 'bel'], ['ベンチ', 'bankje'],
    ['ボタン', 'knop'], ['パン', 'brood'], ['パリ', 'Parijs'], ['ピアノ', 'piano'], ['プリン', 'pudding'],
    ['ペン', 'pen'], ['スペイン', 'Spanje'], ['ポスト', 'brievenbus'], ['ポテト', 'patat'],
    // combos, small ッ and long ー (v0.17)
    ['シャツ', 'overhemd'], ['チョコ', 'chocola'], ['ニュース', 'nieuws'], ['メニュー', 'menukaart'], ['キャンプ', 'kamperen'],
    ['ジャム', 'jam'], ['チャンス', 'kans'], ['ジュース', 'sap'], ['リュック', 'rugzak'], ['シュークリーム', 'roomsoes'],
    ['ジョギング', 'joggen'], ['ギョーザ', 'gyoza'], ['チャーハン', 'gebakken rijst'], ['コンピューター', 'computer'], ['ミュージック', 'muziek'],
    ['ショッピング', 'winkelen'], ['ギャラリー', 'galerie'],
    ['ベッド', 'bed'], ['ポケット', 'broekzak'], ['チケット', 'kaartje'], ['サッカー', 'voetbal'], ['ロケット', 'raket'],
    ['クッキー', 'koekje'], ['ヨット', 'zeilboot'], ['カップ', 'kopje'], ['ネット', 'internet'], ['マッチ', 'lucifer'],
    ['コーヒー', 'koffie'], ['ケーキ', 'taart'], ['ノート', 'schrift'], ['スーパー', 'supermarkt'], ['ビール', 'bier'],
    ['テーブル', 'tafel'], ['カレー', 'curry'], ['ラーメン', 'ramen'], ['ゲーム', 'spel'], ['ボール', 'bal'],
    ['セーター', 'trui'], ['タクシー', 'taxi'], ['スキー', 'skiën'], ['メール', 'e-mail'], ['ユーロ', 'euro'],
    ['チーズ', 'kaas'], ['ハンバーガー', 'hamburger'], ['アイスクリーム', 'ijsje'], ['ルール', 'regel'],
  ],
};
