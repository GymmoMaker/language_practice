// Kanji (v0.19), step 3 of the plan: learned THROUGH words you already know from Vocab.
//
// Each kanji gets: a Dutch keyword (its core meaning), its building blocks (parts), and a short story
// that ties the parts to the meaning (Heisig / WaniKani style: elaborative encoding again).
// A kanji is unlocked once you've learned a Vocab word that uses it. It's practised by READING that
// word in kanji (山 → yama): an objective test, no self-grading needed.
// Kanji have several readings; here you learn them per word, the way you'll meet them in real text.
//
// KANJI: [kanji, Dutch keyword, [parts: 'char name'], story]. Introduced in this order (once unlocked).
window.KANJI = [
  // numbers
  ['一', 'één', [], 'Eén streep: één.'],
  ['二', 'twee', [], 'Twee strepen: twee.'],
  ['三', 'drie', [], 'Drie strepen: drie.'],
  ['十', 'tien', [], 'Een kruis, net als de Romeinse X: tien.'],
  ['四', 'vier', ['口 doos', '儿 beentjes'], 'Een doos met vier hoeken, met twee beentjes erin gezet: vier.'],
  ['五', 'vijf', [], 'Een rare 5 met een plankje erboven en eronder: vijf.'],
  ['六', 'zes', ['亠 hoedje', '八 benen'], 'Een kabouter met een hoedje die met gespreide benen zes stappen zet: zes.'],
  ['七', 'zeven', [], 'Een omgekeerde 7 met een streep erdoor, zoals je in Europa een 7 schrijft: zeven.'],
  ['八', 'acht', [], 'De bovenkant van een 8 die openvalt: twee lijnen die uit elkaar gaan. Acht.'],
  ['九', 'negen', [], 'Een 9 die gaat zitten, met een hoekig armpje: negen.'],
  ['百', 'honderd', ['一 één', '白 wit'], 'Eén (一) boven wit (白): honderd witte schapen, en één staat er bovenop. Honderd.'],
  // people and body
  ['人', 'mens', [], 'Twee benen die lopen: een mens.'],
  ['口', 'mond', [], 'Een open mond (of een doosje): mond.'],
  ['目', 'oog', [], 'Een oog, rechtop gezet, met de pupil in het midden: oog.'],
  ['耳', 'oor', [], 'Een oor met al zijn plooien: oor.'],
  ['手', 'hand', [], 'Een hand: vingers bovenaan, de arm loopt naar beneden. Hand.'],
  ['足', 'voet; been', ['口 knie', '止 stoppen'], 'Een knie (口) boven een voet die stilstaat (止): voet, been.'],
  ['女', 'vrouw', [], 'Een vrouw die sierlijk zit met gekruiste benen: vrouw.'],
  ['男', 'man', ['田 rijstveld', '力 kracht'], 'Kracht (力) op het rijstveld (田): de man die het zware werk doet.'],
  ['私', 'ik', ['禾 graan', '厶 privé'], 'Mijn graan (禾), privé (厶), van niemand anders: ik.'],
  ['何', 'wat', ['亻 persoon', '可 kan'], 'Een persoon (亻) die steeds vraagt: kan (可) dat? Wat?!'],
  ['先', 'vooraan; eerder', ['⺧ koeienkop', '儿 benen'], 'Iemand loopt met zijn benen (儿) vooraan, nog vóór de koe (⺧): eerder.'],
  ['生', 'leven; geboren', [], 'Een plantje dat uit de grond (土) omhoog schiet: leven. 先生 = wie eerder geboren is: de leraar.'],
  // nature and animals
  ['山', 'berg', [], 'Drie bergtoppen: berg.'],
  ['川', 'rivier', [], 'Drie stroompjes naast elkaar: rivier.'],
  ['水', 'water', [], 'Een hoofdstroom in het midden, met spetters links en rechts: water.'],
  ['雨', 'regen', [], 'Een raam met regendruppels erachter: regen.'],
  ['空', 'lucht', ['穴 gat', '工 werk'], 'Een gat (穴) in het dak boven je werk (工): daardoor zie je de lucht.'],
  ['海', 'zee', ['氵 water', '毎 elke'], 'Water (氵) naar elke (毎) kant: zee.'],
  ['犬', 'hond', ['大 groot', '丶 stip'], 'Een groot (大) beest met een stip: het flaporoor van de hond.'],
  ['鳥', 'vogel', ['灬 pootjes'], 'Een vogel: kop met oog bovenaan, het lijf, en onderaan de pootjes (灬). Vogel.'],
  ['魚', 'vis', ['田 schubben', '灬 staart'], 'Een kop bovenaan, het lijf met schubben (田) en een gespreide staart (灬): vis.'],
  // time
  ['日', 'zon; dag', [], 'Een raam met een streep: de zon die erdoor schijnt. Elke zon is een dag.'],
  ['今', 'nu', ['へ dak', 'フ wijzer'], 'Onder een puntdak (へ) hangt een klok met één wijzer (フ): nu.'],
  ['明', 'helder', ['日 zon', '月 maan'], 'Zon (日) en maan (月) samen: alles is helder. 明日 = als het weer licht wordt: morgen.'],
  ['朝', 'ochtend', ['十 gras', '日 zon', '月 maan'], 'De zon (日) komt op tussen het gras (十), terwijl de maan (月) er nog staat: ochtend.'],
  ['昼', 'middag', ['尺 meetlat', '旦 zon boven de horizon'], 'Onder een meetlat (尺) staat de zon het hoogst boven de horizon (旦): middag.'],
  ['夜', 'nacht', ['亠 hoed', '亻 persoon', '夕 avond'], 'Een persoon (亻) met een hoed (亠) loopt in de avond (夕) naar huis: nacht.'],
  // food
  ['肉', 'vlees', ['人 ribben'], 'Een stuk vlees aan de haak, met twee ribben (人) erin: vlees.'],
  ['卵', 'ei', [], 'Twee eitjes naast elkaar, elk met een dooier-stipje: ei.'],
  ['茶', 'thee', ['艹 gras', '人 persoon', '木 boom'], 'Een persoon (人) tussen het gras (艹) en de boom (木) plukt blaadjes: thee.'],
  ['食', 'eten', ['人 dak', '良 goed'], 'Onder een dak (人) staat iets goeds (良) klaar: eten.'],
  ['飲', 'drinken', ['飠 eten', '欠 open mond'], 'Naast het eten (飠) zit iemand met wijd open mond (欠): drinken.'],
  // places and things
  ['木', 'boom', [], 'Een boom: stam, takken naar opzij, wortels naar beneden.'],
  ['本', 'boek; oorsprong', ['木 boom', '一 streep'], 'Een boom (木) met een streep bij de wortel: de oorsprong. Van bomen maak je papier: boek.'],
  ['家', 'huis', ['宀 dak', '豕 varken'], 'Een varken (豕) onder een dak (宀): vroeger woonden de dieren gewoon mee in huis.'],
  ['店', 'winkel', ['广 afdak', '占 waarzeggen'], 'Onder een afdak (广) zit een waarzegger (占) die ook spulletjes verkoopt: winkel.'],
  ['学', 'leren', ['⺍ ideeën', '冖 deksel', '子 kind'], 'Een kind (子) onder een deksel (冖) met drie ideeën die eruit springen (⺍): leren.'],
  ['校', 'school', ['木 boom', '交 kruising'], 'Bomen (木) bij een kruispunt (交): het schoolplein.'],
  ['車', 'wagen; auto', [], 'Een wagen van bovenaf: de bak in het midden, de as met twee wielen. Wagen, auto.'],
  ['電', 'elektriciteit', ['雨 regen', '电 bliksem'], 'Regen (雨) met een bliksemflits eronder (电): elektriciteit.'],
  ['金', 'goud; geld', ['人 dak', '王 koning', '丷 klompjes'], 'Onder een dak (人) ligt de schat van de koning (王): klompjes (丷) goud. Geld.'],
  ['切', 'snijden', ['七 zeven', '刀 mes'], 'Zeven (七) keer met een mes (刀): snijden. 切手 = een afgesneden stukje papier: postzegel.'],
  // verbs
  ['行', 'gaan', ['彳 stap', '亍 stap'], 'Een kruispunt van twee straten: hier ga je ergens heen.'],
  ['来', 'komen', ['木 boom'], 'Een boom (木) waar twee rijstkorrels bovenop komen: de oogst komt eraan. Komen.'],
  ['見', 'zien', ['目 oog', '儿 beentjes'], 'Een oog (目) op pootjes (儿) dat rondloopt om alles te zien.'],
  ['聞', 'horen', ['門 poort', '耳 oor'], 'Een oor (耳) tegen de poort (門): horen wat er binnen gebeurt.'],
  ['話', 'praten', ['言 woorden', '舌 tong'], 'Woorden (言) en een tong (舌): praten.'],
  ['読', 'lezen', ['言 woorden', '売 verkopen'], 'Woorden (言) die verkocht worden (売): je koopt een boek om te lezen.'],
  ['書', 'schrijven', ['聿 penseel', '日 vel'], 'Een penseel (聿) boven een vel papier (日): schrijven.'],
  ['買', 'kopen', ['罒 net', '貝 schelp'], 'Een net (罒) vol schelpen (貝), vroeger betaalmiddel: kopen.'],
  ['待', 'wachten', ['彳 stap', '寺 tempel'], 'Je stapt (彳) naar de tempel (寺) en daar moet je wachten.'],
  ['起', 'opstaan', ['走 rennen', '己 zelf'], 'Jezelf (己) aan het rennen (走) krijgen: opstaan.'],
  ['分', 'delen; begrijpen', ['八 splitsen', '刀 mes'], 'Een mes (刀) splitst (八) iets in stukjes: in stukjes kun je het begrijpen.'],
  ['会', 'ontmoeten', ['人 dak', '云 praten'], 'Onder één dak (人) zitten mensen te praten (云): ontmoeten.'],
  ['歩', 'lopen', ['止 stoppen', '少 een beetje'], 'Stoppen (止), een beetje (少) verder, weer stoppen: stap voor stap lopen.'],
  // describing
  ['大', 'groot', ['人 mens'], 'Een mens (人) die zijn armen wijd spreidt: zóóó groot.'],
  ['小', 'klein', [], 'Een klein streepje met twee druppeltjes ernaast: klein.'],
  ['高', 'hoog; duur', [], 'Een hoge toren met een dakje en verdiepingen: hoog. Wat hoog gegrepen is, is duur.'],
  ['安', 'rustig; goedkoop', ['宀 dak', '女 vrouw'], 'Een vrouw (女) veilig onder een dak (宀): rustig. Een rustig prijsje: goedkoop.'],
  ['楽', 'plezier', ['白 wit', '木 boom'], 'Een witte (白) trommel op een standaard van hout (木): muziek maken. Plezier!'],
  ['新', 'nieuw', ['立 staan', '木 boom', '斤 bijl'], 'Een boom (木) die nog staat (立) wordt met een bijl (斤) omgehakt: vers, nieuw hout.'],
  ['古', 'oud', ['十 tien', '口 mond'], 'Tien (十) monden (口): tien generaties die het verhaal doorvertellen. Oud.'],
  // colours
  ['白', 'wit', ['丿 straaltje', '日 zon'], 'De zon (日) met een straaltje licht erop: wit.'],
  ['赤', 'rood', ['土 aarde', '灬 vuur'], 'Aarde (土) met vuur eronder: gloeiend rood.'],
  ['青', 'blauw', ['龶 groeien', '月 maan'], 'Planten groeien (龶) onder de maan (月): blauwgroen.'],
  ['黒', 'zwart', ['里 dorp', '灬 vuur'], 'Een dorp (里) boven het vuur (灬): alles zwartgeblakerd. Zwart.'],
];

// How the Vocab words are written with kanji: kana spelling → [kanji spelling, note].
// Words not listed here are normally written in kana (はい, ありがとう, ここ…).
window.KANJI_SPELLINGS = {
  'いち': ['一'], 'に': ['二'], 'さん': ['三'], 'よん': ['四'], 'ご': ['五'], 'ろく': ['六'], 'なな': ['七'],
  'はち': ['八'], 'きゅう': ['九'], 'じゅう': ['十'], 'ひゃく': ['百'],
  'き': ['木'], 'ひと': ['人'], 'おとこ': ['男'], 'おんな': ['女'], 'わたし': ['私'], 'なに': ['何'], 'せんせい': ['先生'],
  'くち': ['口'], 'め': ['目'], 'みみ': ['耳'], 'て': ['手'], 'あし': ['足'],
  'やま': ['山'], 'かわ': ['川'], 'みず': ['水'], 'あめ': ['雨'], 'そら': ['空'], 'うみ': ['海'],
  'いぬ': ['犬'], 'とり': ['鳥'], 'さかな': ['魚'],
  'いま': ['今'],
  'きょう': ['今日', 'Een speciale lezing: 今日 lees je als geheel als きょう, niet "ima-hi".'],
  'あした': ['明日', 'Een speciale lezing: 明日 lees je als geheel als あした.'],
  'あさ': ['朝'], 'ひる': ['昼'], 'よる': ['夜'],
  'にく': ['肉'], 'たまご': ['卵'], 'おちゃ': ['お茶', 'De お ervoor is beleefdheid: "de thee".'],
  'たべる': ['食べる'], 'のむ': ['飲む'],
  'ほん': ['本'], 'いえ': ['家'], 'みせ': ['店'], 'がっこう': ['学校'], 'くるま': ['車'], 'でんしゃ': ['電車'],
  'でんわ': ['電話'], 'おかね': ['お金', 'De お ervoor is beleefdheid: "het geld".'], 'きって': ['切手'],
  'いく': ['行く'], 'くる': ['来る'], 'みる': ['見る'], 'きく': ['聞く'], 'はなす': ['話す'], 'よむ': ['読む'],
  'かく': ['書く'], 'かう': ['買う'], 'まつ': ['待つ'], 'おきる': ['起きる'], 'わかる': ['分かる'], 'あう': ['会う'],
  'あるく': ['歩く'],
  'おおきい': ['大きい'], 'ちいさい': ['小さい'], 'たかい': ['高い'], 'やすい': ['安い'], 'たのしい': ['楽しい'],
  'あたらしい': ['新しい'], 'ふるい': ['古い'],
  'しろ': ['白'], 'あか': ['赤'], 'あお': ['青'], 'くろ': ['黒'],
};
