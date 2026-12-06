// All kana with their readings and three mnemonics each.
// A plain .js file (not .json) so the app also works when index.html is opened straight from disk.
//
// Format per character:  [kana, romaji, [other accepted spellings], [three mnemonics]]
// Each mnemonic starts with "en:" (English) or "nl:" (Dutch).
// Good mnemonics: describe the SHAPE first, then land on the SOUND (→ romaji).
// Where two kana look alike, at least one mnemonic should say how to tell them apart.

window.KANA_ROWS = [
  // id, label shown on the row chip
  ['a', 'a i u e o'], ['k', 'ka'], ['s', 'sa'], ['t', 'ta'], ['n', 'na'],
  ['h', 'ha'], ['m', 'ma'], ['y', 'ya'], ['r', 'ra'], ['w', 'wa · wo · n'],
];

window.KANA_DATA = {
  hiragana: {
    a: [
      ['あ', 'a', [], [
        'en:The big loop at the bottom is an apple; the cross on top is its stalk and leaf. Apple → a.',
        'en:Someone tumbles over the cross and into the loop of a rollercoaster, screaming "AAAH!" → a.',
        'nl:Een kruis met een grote krul eronder: iemand die "Aaah!" gilt terwijl hij in de achtbaan de looping in schiet → a.',
      ]],
      ['い', 'i', [], [
        'en:Two eels swimming side by side. Eels → i (say "ee").',
        'en:It\'s the letters "ii" written lazily, without the dots. → i.',
        'nl:Twee rietjes in je drankje: r-IE-tjes → i.',
      ]],
      ['う', 'u', [], [
        'en:Someone doubled over, clutching their stomach, with a little dash of hat on top: "Oooh, ugh." → u.',
        'en:A "U" lying on its side, with a dash above it like an accent. → u.',
        'nl:Een oor met een vlieg (het streepje) erboven: "Oe, ga weg!" → u (klinkt als "oe").',
      ]],
      ['え', 'e', [], [
        'en:An exotic bird: the dash is its crest, the zigzag its body strutting off to the right. "Eh?" it squawks. → e.',
        'en:An energetic dancer with a hat, kicking one leg out to the side. → e.',
        'nl:Een eend met een kuifje (streepje) die met een zwaai wegwaggelt: "Eh!" kwaakt hij. → e.',
      ]],
      ['お', 'o', [], [
        'en:A golfer (the cross is the club) swings, the ball (the dot) flies off: "Ohhh!" → o.',
        'en:Like あ (a), but with an extra dot flying away on the right: you dropped something — "Oh!" → o.',
        'nl:Een golfer slaat de bal (de stip) en roept "Oooh!" als die wegvliegt. → o.',
      ]],
    ],
    k: [
      ['か', 'ka', [], [
        'en:A karate chop: the bent stroke is the arm, the dash on the right is the board flying away. "KA!" → ka.',
        'en:A crow on a branch cawing: the dash is the "caw!" → ka.',
        'nl:Een kapstok met een haak eraan, en een losse haak die ernaast valt: KApstok → ka.',
      ]],
      ['き', 'ki', [], [
        'en:A key: two teeth (the bars) on a shaft, with the round grip at the bottom. Key → ki.',
        'en:A kite with two crossbars, its tail curling underneath. → ki.',
        'nl:Een kiwi-plantje: twee takjes aan een steel en een rond kiwi-bolletje onderaan. KIwi → ki.',
      ]],
      ['く', 'ku', [], [
        'en:A cuckoo\'s open beak: "<" — "Coo-coo!" → ku.',
        'en:A Pac-Man mouth eating to the right, cooing happily. → ku.',
        'nl:Een koekoek met zijn snavel wijd open: koe-koek → ku (klinkt als "koe").',
      ]],
      ['け', 'ke', [], [
        'en:A keg on a stand: the left line is a post, the right part is the tap with a long spout. Keg → ke.',
        'en:Like は (ha) without the loop: the keg is empty, nothing left to laugh about. → ke.',
        'nl:Een kerel die tegen een paal leunt naast een kapstok: KErel → ke.',
      ]],
      ['こ', 'ko', [], [
        'en:Two coins lying on top of each other. Coins → ko.',
        'en:Two coins; in katakana コ they\'re joined at the side into a corner. → ko.',
        'nl:Twee kolibries op een elektriciteitsdraad: KOlibrie → ko.',
      ]],
    ],
    s: [
      ['さ', 'sa', [], [
        'en:A samurai sword stuck in a rock: the cross is the hilt, the curve below is the rock. SAmurai → sa.',
        'en:Like き (ki) with one bar sawn off: someone SAwed a tooth off the key. → sa.',
        'nl:Een salamander die over een stok klimt en zijn staart krult: SAlamander → sa.',
      ]],
      ['し', 'shi', ['si'], [
        'en:A fishing hook: SHE caught a fish with it. → shi.',
        'en:A long hair hanging down and curling up at the end: SHEep\'s wool caught on a fence. → shi.',
        'nl:Een sjieke wandelstok, ondersteboven gehouden: SJIEk → shi.',
      ]],
      ['す', 'su', [], [
        'en:A swing: the bar at the top, the rope with a knot in it hanging down. SWing → su.',
        'en:Someone slurping SOUP through a straw with a loop in it. → su.',
        'nl:Een soepstengel met een knoopje erin: SOEp → su (klinkt als "soe").',
      ]],
      ['せ', 'se', [], [
        'en:Open wide and SAY "ahh": the long line is your lip, the two fangs hang down, one curls into a smile. → se.',
        'en:A Segway lying on its side: handlebar sticking up, the base curving along the floor. → se.',
        'nl:Een servet dat over een tafelpoot hangt en onderaan omkrult: SErvet → se.',
      ]],
      ['そ', 'so', [], [
        'en:A zigzag of thread being SEWN: the needle goes up, across, down and around. → so.',
        'en:A lightning bolt with a curly tail — "So that\'s what struck me!" → so.',
        'nl:Een bliksemschicht met een krul eronder: "Zo, die was raak!" → so.',
      ]],
    ],
    t: [
      ['た', 'ta', [], [
        'en:It looks like the letters "t" and "a" squashed together: the cross is a t, the two strokes on the right an "a". → ta.',
        'en:A taco stand: the cross is the sign, the two strokes beside it are tacos stacked on a plate. → ta.',
        'nl:Een kruis en twee taartpunten ernaast: TAart → ta.',
      ]],
      ['ち', 'chi', ['ti'], [
        'en:It\'s a 5 with a bar through it: give me five — CHEers! → chi.',
        'en:A cheerleader doing a high kick: arms out (the cross), leg curving up. CHEEr → chi.',
        'nl:Een cijfer 5 met een streep erdoor, en een vogeltje erop: "Tjiep!" → chi.',
      ]],
      ['つ', 'tsu', ['tu'], [
        'en:A tsunami wave rolling over from left to right. TSUnami → tsu.',
        'en:A big sneeze spraying out in an arc: "TSU!" → tsu.',
        'nl:Een golf die omkrult — "Tsoe!" zegt de surfer als hij eraf valt. TSUnami → tsu.',
      ]],
      ['て', 'te', [], [
        'en:A telephone cable: a straight line with the cord hanging down and curling. TElephone → te.',
        'en:A "T" whose leg got bent: a TErrible fall. → te.',
        'nl:Een tennisser die uitvalt: de bovenlijn is het racket, het gebogen been de uitval. TEnnis → te.',
      ]],
      ['と', 'to', [], [
        'en:A toe with a splinter in it: the curve is the toe, the slanted stroke is the splinter. TOE → to.',
        'en:A spinning top tipping over, its stick poking out. TOp → to.',
        'nl:Een tol die omvalt, het stokje steekt schuin uit: TOl → to.',
      ]],
    ],
    n: [
      ['な', 'na', [], [
        'en:A cross on the left and a knot on the right: a NAutical knot tied to a mast. → na.',
        'en:A nanny (the cross, arms out) pushing a pram with a round wheel. NAnny → na.',
        'nl:Een nachtvlinder (het kruis) die rondjes om de lamp vliegt: NAcht → na.',
      ]],
      ['に', 'ni', [], [
        'en:A knee: the left line is the leg, the two short lines are the kneecap and shin. KNEE → ni.',
        'en:Someone kneeling next to two coins (こ, ko) to pick them up. KNEEl → ni.',
        'nl:Een knie: het been en de knieschijf. KNIE → ni.',
      ]],
      ['ぬ', 'nu', [], [
        'en:Chopsticks (the two crossing strokes) lifting a noodle that loops at the end. NOOdle → nu.',
        'en:Like め (me), but with a loop at the end: the loop is a NOOdle. No loop → me. Loop → nu.',
        'nl:Noedels aan stokjes, met een lusje onderaan: NOEdels → nu (klinkt als "noe").',
      ]],
      ['ね', 'ne', [], [
        'en:A cat (NEko in Japanese) sitting by a post, its tail curled into a loop. → ne.',
        'en:Same family as わ (wa) and れ (re); ね curls into a loop like a NEst. → ne.',
        'nl:Een kat met een opgekrulde staart: "Nee!" zegt de kat als je haar optilt. NEE → ne.',
      ]],
      ['の', 'no', [], [
        'en:A "No entry" sign: a circle with a slash through it. NO → no.',
        'en:A lowercase "o" with a tail swirled through it: the "o" of "no". → no.',
        'nl:Een verbodsbord, rondje met streep: NOOIT! → no.',
      ]],
    ],
    h: [
      ['は', 'ha', [], [
        'en:Someone leaning on a wall (the left line), belly-laughing "HA!" with a round belly at the bottom. → ha.',
        'en:Like ほ (ho), but with only ONE bar on top: "ha" is the short laugh, "ho ho" gets two bars. → ha.',
        'nl:Een haai aan een hengel: de linker streep is de hengel, de lus de haai die aan de lijn spartelt. HAai → ha.',
      ]],
      ['ひ', 'hi', [], [
        'en:A wide grinning mouth, cheeks pulled up at both ends: "HEE hee!" → hi.',
        'en:Someone doing the splits and squeaking "Heee!" → hi.',
        'nl:Een grijnzende mond: "Hie-hie-hie!" lacht de kabouter. → hi.',
      ]],
      ['ふ', 'fu', ['hu'], [
        'en:Mount FUji with clouds around it: the middle stroke is the peak, the side strokes are clouds. → fu.',
        'en:A kung-FU fighter: a dot for a head, a swaying body and both arms kicked out. → fu.',
        'nl:Iemand die een kaars uitblaast, de vlammetjes waaien opzij: "Foe!" → fu (klinkt als "foe").',
      ]],
      ['へ', 'he', [], [
        'en:A roof seen from the side: "HEY, get under the roof, it\'s raining!" → he.',
        'en:A single hill. HEaven is at the top. (Bonus: katakana ヘ looks exactly the same.) → he.',
        'nl:Een heuvel: HEuvel → he. (In het katakana ziet hij er precies zo uit.)',
      ]],
      ['ほ', 'ho', [], [
        'en:Like は (ha), but with an extra bar: Santa\'s double laugh "HO HO" gets two bars. → ho.',
        'en:A hockey stick on the left and a goal with a puck (the loop) on the right. HOckey → ho.',
        'nl:Een hond (de lus) aan een paal, vastgebonden met twee touwtjes: HOnd → ho.',
      ]],
    ],
    m: [
      ['ま', 'ma', [], [
        'en:A MAma holding a baby: the two bars are her arms, the loop is the baby in her lap. → ma.',
        'en:A ship\'s mast with two sails and a loop of rope at the bottom. MAst → ma.',
        'nl:Een mast met twee zeilen en een lus touw onderaan: MAst → ma.',
      ]],
      ['み', 'mi', [], [
        'en:It looks like "21" written in cursive: "ME at 21!" → mi.',
        'en:A music note doing a loop and a stick: do-re-MI. → mi.',
        'nl:Een mier die een looping maakt en wegloopt: MIEr → mi.',
      ]],
      ['む', 'mu', [], [
        'en:A cow: the cross is its horn, the loop its snout, the dot a fly buzzing around. "MOO!" → mu.',
        'en:Like す (su) with an extra dot: a cow on a swing with a fly next to it. "MOO!" → mu.',
        'nl:Iemand die zo moe is dat hij in elkaar zakt (de lus), met een zweetdruppel (de stip). MOE → mu.',
      ]],
      ['め', 'me', [], [
        'en:An eye — "me" actually means eye in Japanese! The crossing strokes are lashes, the curve the eyeball. → me.',
        'en:Like ぬ (nu), but WITHOUT the loop at the end: no noodle loop, so it\'s just ME. → me.',
        'nl:Een mes en een vork die elkaar kruisen boven een bord: MEs → me.',
      ]],
      ['も', 'mo', [], [
        'en:A fish hook with two worms on it: the fisherman wants MORE fish. → mo.',
        'en:Like し (shi) with two bars across: she caught MORE. → mo.',
        'nl:Een mollig visje aan de haak, met twee vinnen (de streepjes): MOllig → mo.',
      ]],
    ],
    y: [
      ['や', 'ya', [], [
        'en:A YAk: the curve is its head, the long stroke its horn, the dot its ear. → ya.',
        'en:A knight lunging with a sword through a shield: "YA!" → ya.',
        'nl:Iemand die enthousiast zijn arm opsteekt: "Ja!" → ya (Nederlands "ja" klinkt precies als "ya").',
      ]],
      ['ゆ', 'yu', [], [
        'en:A fish swimming with a loop for a body and a line through it: "YOU look like a fish." → yu.',
        'en:A unicorn horn (the vertical line) through a looped mane: "YOU-nicorn". → yu.',
        'nl:Iemand zwaait met een lasso (de lus): "Joe-hoe!" → yu (klinkt als "joe").',
      ]],
      ['よ', 'yo', [], [
        'en:A YO-yo hanging from a finger: the bars are the hand, the loop is the yo-yo. → yo.',
        'en:A rapper with a cap (the dash) bending down: "YO!" → yo.',
        'nl:Een jojo aan een vinger: JOjo → yo (Nederlands "jo" klinkt als "yo").',
      ]],
    ],
    r: [
      ['ら', 'ra', [], [
        'en:A RAbbit with one ear (the dash) and a round body. → ra.',
        'en:Like ち (chi), but with only a small dash instead of a crossbar: a rapper leaning back. "RAp!" → ra.',
        'nl:Een rat met één oortje en een dik rond lijf: RAt → ra.',
      ]],
      ['り', 'ri', [], [
        'en:Two REEDs by the river, the right one longer. → ri.',
        'en:It looks like "ri" written fast in joined-up handwriting. → ri.',
        'nl:Twee rietstengels, de rechter langer: RIEt → ri.',
      ]],
      ['る', 'ru', [], [
        'en:A ROUte with a roundabout (the loop) at the end. → ru.',
        'en:Like ろ (ro), but with a loop at the bottom: RU has a RUby ring. No loop → ro. → ru.',
        'nl:Een roetsjbaan met een looping onderaan: ROETSJbaan → ru (klinkt als "roe").',
      ]],
      ['れ', 're', [], [
        'en:A RElay runner: the post on the left, legs kicking out to the right. → re.',
        'en:Same family as ね (ne) and わ (wa); れ ends with a straight kick: REady, set, go! → re.',
        'nl:Een rennend poppetje dat zich afzet tegen een paal: REnnen → re.',
      ]],
      ['ろ', 'ro', [], [
        'en:A ROad: a sharp bend at the top, then a long curve. → ro.',
        'en:Like る (ru) WITHOUT the loop: the ROad has no roundabout. → ro.',
        'nl:Een cijfer 3 met een platte bovenkant, geschilderd op de weg: ROute → ro.',
      ]],
    ],
    w: [
      ['わ', 'wa', [], [
        'en:Same family as ね (ne) and れ (re), but the end curves back like a WAve. → wa.',
        'en:A swan floating on WAter: the vertical stroke is its neck, the curve its body. → wa.',
        'nl:Een golf water die tegen een paal klotst: WAter → wa.',
      ]],
      ['を', 'wo', ['o'], [
        'en:Someone tripping over a step: "WHOA!" (It\'s usually pronounced just "o".) → wo.',
        'en:A person (the cross) stepping down a zigzag staircase: "WOah, steep!" → wo.',
        'nl:Iemand die over een trapje struikelt: "Wo-ow!" → wo (meestal uitgesproken als "o").',
      ]],
      ['ん', 'n', ['nn'], [
        'en:A lowercase "n" written with a flourish and a tail. → n.',
        'en:Someone humming "Hmm-n…": it\'s the only kana that\'s just a consonant. → n.',
        'nl:Een kleine "n" met een staartje: "Nnn…" → n.',
      ]],
    ],
  },

  katakana: {
    a: [
      ['ア', 'a', [], [
        'en:An axe seen from the side: the top bar and hook are the blade, the long stroke the handle. Axe → a.',
        'en:A flag on a pole that\'s bending over in the wind: "AAH, it\'s falling!" → a.',
        'nl:Een bijl van opzij — "Aaah!" roept de houthakker. → a.',
      ]],
      ['イ', 'i', [], [
        'en:An EAgle perched on a branch: the short slash is its body, the vertical line the branch. → i.',
        'en:A person leaning against a pole: "Eeeh, I\'m tired." → i.',
        'nl:Een iep (boom) met één schuine tak: IEP → i.',
      ]],
      ['ウ', 'u', [], [
        'en:Like hiragana う (u), but boxier: the same little hat, now on a box. → u.',
        'en:A little house with a chimney on top: "Oooh, cosy!" → u.',
        'nl:Een huisje met een schoorsteen: "Oei, het lekt!" → u (klinkt als "oe").',
      ]],
      ['エ', 'e', [], [
        'en:An Elevator shaft: the top floor, the bottom floor, and the shaft between. → e.',
        'en:A steel I-beam on a building site; the worker lifting it groans "Ehh!" → e.',
        'nl:Een halter van opzij: "Eh, zwaar!" → e.',
      ]],
      ['オ', 'o', [], [
        'en:Like hiragana お (o), with the loop and dot left off: the same cross shape. → o.',
        'en:Someone throwing their arms wide with one leg kicked out: "OH!" → o.',
        'nl:Een opa met een wandelstok die bijna omvalt: "Oh!" → o.',
      ]],
    ],
    k: [
      ['カ', 'ka', [], [
        'en:Hiragana か (ka) without its extra dash: the same karate-chop arm. → ka.',
        'en:A CAr jack: a bent bar with a handle sticking up. → ka.',
        'nl:Een kapstok met één haak: KApstok → ka.',
      ]],
      ['キ', 'ki', [], [
        'en:A KEY with two teeth, like hiragana き (ki) without the curl at the bottom. → ki.',
        'en:A KIte frame: one long stick with two crossbars. → ki.',
        'nl:Twee takjes aan een stengel: een KIwi-plantje → ki.',
      ]],
      ['ク', 'ku', [], [
        'en:Like hiragana く (ku) with a little roof: a cuckoo\'s beak wearing a hat. "Coo!" → ku.',
        'en:A COOK\'s hat seen from the side, flopping over. → ku.',
        'nl:Een koeienkop van opzij met één hoorn: KOE → ku.',
      ]],
      ['ケ', 'ke', [], [
        'en:Looks like a "K" written fast, with a roof on top. → ke.',
        'en:Like ク (ku), but the second stroke shoots past as a long line: the tap on a KEg. → ke.',
        'nl:Een kerel met een wandelstok die ver naar beneden reikt: KErel → ke.',
      ]],
      ['コ', 'ko', [], [
        'en:A CORner of a box. → ko.',
        'en:Like hiragana こ (ko): the two coins, joined at the right side. → ko.',
        'nl:Een open koffer van opzij: KOffer → ko.',
      ]],
    ],
    s: [
      ['サ', 'sa', [], [
        'en:A SAw blade with two teeth hanging down; the right one curves. → sa.',
        'en:A gate at a SAmurai\'s temple: one crossbar, two posts. → sa.',
        'nl:Een zaag met twee tanden: ZAag → sa.',
      ]],
      ['シ', 'shi', ['si'], [
        'en:A smiling face looking UP at the sky: SHE\'s happy. The two dots are on the LEFT and the long stroke sweeps UP. → shi.',
        'en:シ vs ツ: shi\'s dots stand stacked on the left like a wall, and the tail sweeps upward from the bottom. → shi.',
        'nl:Een lachend gezichtje dat naar boven kijkt: "Sjiek!" Stipjes links, staart naar boven. → shi.',
      ]],
      ['ス', 'su', [], [
        'en:A SUperhero flying with a cape flapping behind. → su.',
        'en:A swing seat hanging by a rope, swinging out to the right. SWing → su.',
        'nl:Iemand die van een glijbaan afschiet: "Soeeef!" → su (klinkt als "soe").',
      ]],
      ['セ', 'se', [], [
        'en:Like hiragana せ (se), simplified: the same lip and fang curling into a smile. "SAY cheese!" → se.',
        'en:A sail on a mast, seen from the side: SEa sailing. → se.',
        'nl:Een servet dat over een tafelrand hangt: SErvet → se.',
      ]],
      ['ソ', 'so', [], [
        'en:Needle and thread: two strokes coming DOWN from the top, like SEWing. → so.',
        'en:ソ vs ン: in ソ (so) both strokes fall down from the top; in ン (n) the long stroke sweeps UP from the bottom. → so.',
        'nl:Twee druppels die naar beneden vallen: "Zo, nat!" Beide strepen gaan omlaag. → so.',
      ]],
    ],
    t: [
      ['タ', 'ta', [], [
        'en:Like ク (ku) with an extra stroke inside: a TAco with the filling showing. → ta.',
        'en:A pointy TAil sticking out of a bag. → ta.',
        'nl:Een taartpunt met een mes erin: TAart → ta.',
      ]],
      ['チ', 'chi', ['ti'], [
        'en:A CHEErleader: the top stroke is her hair, the cross her arms, the leg kicks down. → chi.',
        'en:A CHIck standing on a fence post. → chi.',
        'nl:Een vogeltje op een paaltje met een dwarsbalk: "Tjiep!" → chi.',
      ]],
      ['ツ', 'tsu', ['tu'], [
        'en:A TSUnami: the dots are on TOP and the big stroke crashes DOWN from the top like a wave. → tsu.',
        'en:ツ vs シ: tsu\'s dots sit side by side on top, and the long stroke falls downward. → tsu.',
        'nl:Een golf die van bovenaf naar beneden slaat: TSUnami → tsu. Stipjes boven, staart omlaag.',
      ]],
      ['テ', 'te', [], [
        'en:A TElephone pole: two bars at the top and the cable going down. → te.',
        'en:A "T" with an extra roof: TEa house. → te.',
        'nl:Een televisiemast met twee dwarsbalken: TElevisie → te.',
      ]],
      ['ト', 'to', [], [
        'en:A TOtem pole with one branch sticking out. → to.',
        'en:A TOE with a splinter: hiragana と (to) straightened out. → to.',
        'nl:Een torentje met een vlaggetje: TOren → to.',
      ]],
    ],
    n: [
      ['ナ', 'na', [], [
        'en:A NAil hammered in crooked through a plank. → na.',
        'en:Just the cross from hiragana な (na), without the knot. → na.',
        'nl:Een naald die schuin door een stuk stof steekt: NAald → na.',
      ]],
      ['ニ', 'ni', [], [
        'en:Two lines = two KNEEs, side by side. → ni.',
        'en:Hiragana に (ni) without its left line: just the kneecap and shin. → ni.',
        'nl:Twee knieën boven elkaar: KNIE → ni.',
      ]],
      ['ヌ', 'nu', [], [
        'en:Chopsticks picking up a NOOdle: like hiragana ぬ (nu), simplified. → nu.',
        'en:Like ス (su) with a slash through it: someone cut the NOOdle. → nu.',
        'nl:Noedels aan stokjes: NOEdels → nu.',
      ]],
      ['ネ', 'ne', [], [
        'en:A NEcktie hanging from a hook, with a dot for the knot. → ne.',
        'en:A bird pecking at its NEst on top of a branch. → ne.',
        'nl:Een verkeersbord met een dwarsbalk: "NEE, niet doorrijden!" → ne.',
      ]],
      ['ノ', 'no', [], [
        'en:A single slash: "NO!" — one quick stroke. → no.',
        'en:The slash from the "No entry" sign の (no), without the circle. → no.',
        'nl:Eén schuine streep: NOOIT! → no.',
      ]],
    ],
    h: [
      ['ハ', 'ha', [], [
        'en:Two lines spreading apart like an open laughing mouth: "HA!" → ha.',
        'en:A HAt, seen from the front, without the top. → ha.',
        'nl:Twee haaienvinnen die uit elkaar zwemmen: HAai → ha.',
      ]],
      ['ヒ', 'hi', [], [
        'en:Someone sitting with their legs out, giggling "HEE hee". → hi.',
        'en:A HEEl of a shoe, seen from the side. → hi.',
        'nl:Een hiel van een schoen van opzij: HIEl → hi.',
      ]],
      ['フ', 'fu', ['hu'], [
        'en:The middle stroke of hiragana ふ (fu): the slope of Mount FUji. → fu.',
        'en:A FOOt kicking forward. → fu.',
        'nl:Iemand die opzij blaast: "Foe!" → fu.',
      ]],
      ['ヘ', 'he', [], [
        'en:Exactly the same as hiragana へ (he): a single hill. "HEY, it\'s the same!" → he.',
        'en:A roof: "HEad inside, it\'s raining." → he.',
        'nl:Een heuvel, precies hetzelfde als in het hiragana: HEuvel → he.',
      ]],
      ['ホ', 'ho', [], [
        'en:A cross with two legs kicking out below: a HOly cross on a hill. → ho.',
        'en:A small Christmas tree with branches: Santa\'s "HO HO HO". → ho.',
        'nl:Een hoogspanningsmast met twee schuine draden: HOogspanning → ho.',
      ]],
    ],
    m: [
      ['マ', 'ma', [], [
        'en:A MAma bird\'s beak, with a worm (the dash) for the baby. → ma.',
        'en:A folded MAp, with one crease peeking out. → ma.',
        'nl:Een magneet in de vorm van een driehoekje: MAgneet → ma.',
      ]],
      ['ミ', 'mi', [], [
        'en:Three strokes: do-re-MI, the THIRD note. → mi.',
        'en:Three claw marks: a cat scratched "ME, ME, ME". → mi.',
        'nl:Drie streepjes: do-re-MI, de derde noot. → mi.',
      ]],
      ['ム', 'mu', [], [
        'en:A cow\'s nose, from below: "MOO!" → mu.',
        'en:An arm flexing a MUscle. → mu.',
        'nl:Iemand die moe op de grond zit met opgetrokken knieën: MOE → mu.',
      ]],
      ['メ', 'me', [], [
        'en:An X marks the spot: ME found the treasure! → me.',
        'en:Hiragana め (me), without the curve: just the crossing lashes. → me.',
        'nl:Een mes en vork gekruist: MEs → me.',
      ]],
      ['モ', 'mo', [], [
        'en:Like hiragana も (mo): the fish hook with two bars, more angular. MORE fish. → mo.',
        'en:A MOtel sign on a post with two arms. → mo.',
        'nl:Een molentje met twee wieken aan een paal: MOlen → mo.',
      ]],
    ],
    y: [
      ['ヤ', 'ya', [], [
        'en:A YAk with a horn: like hiragana や (ya), without the dot. → ya.',
        'en:A slingshot pulled back: "YA!" → ya.',
        'nl:Iemand die zijn arm opsteekt: "Ja!" → ya.',
      ]],
      ['ユ', 'yu', [], [
        'en:A U-turn sign knocked on its side: "YOU turn!" → yu.',
        'en:A YUcca pot seen from the side. → yu.',
        'nl:Een kartonnen doos met de open kant naar links: "Joe-hoe, iemand thuis?" → yu.',
      ]],
      ['ヨ', 'yo', [], [
        'en:A backwards "E": the YO-yo kid writes it backwards. → yo.',
        'en:A comb with three teeth: "YO, nice hair!" → yo.',
        'nl:Een kam met drie tanden: "Jo, mooi haar!" → yo.',
      ]],
    ],
    r: [
      ['ラ', 'ra', [], [
        'en:A RAbbit with a flat ear on top: like hiragana ら (ra). → ra.',
        'en:A RAzor: the handle on top, the blade curving down. → ra.',
        'nl:Een rat met een plat oortje: RAt → ra.',
      ]],
      ['リ', 'ri', [], [
        'en:Two REEDs, just like hiragana り (ri). → ri.',
        'en:Two strokes, the right one longer: RIvers flowing down. → ri.',
        'nl:Twee rietstengels: RIEt → ri.',
      ]],
      ['ル', 'ru', [], [
        'en:Two ROOts splitting apart, the right one curling up. → ru.',
        'en:A kangaROO\'s legs: one straight, one kicking. → ru.',
        'nl:Twee benen van een roetsjbaan-glijder: ROETSJbaan → ru.',
      ]],
      ['レ', 're', [], [
        'en:A RElay baton being swung upward. → re.',
        'en:A check mark: "REady!" → re.',
        'nl:Een regenpijp die onderaan afbuigt: REgenpijp → re.',
      ]],
      ['ロ', 'ro', [], [
        'en:A square ROom seen from above. → ro.',
        'en:A ROBOt\'s square head. → ro.',
        'nl:Een vierkant robothoofd: ROBot → ro.',
      ]],
    ],
    w: [
      ['ワ', 'wa', [], [
        'en:A WAter bowl, tipped to the side. → wa.',
        'en:Like hiragana わ (wa) without the left line: just the WAve. → wa.',
        'nl:Een bak water van opzij: WAter → wa.',
      ]],
      ['ヲ', 'wo', ['o'], [
        'en:Like ヨ (yo) with a tail kicking off the bottom: "WHOA!" (Usually pronounced "o".) → wo.',
        'en:A ladder slipping out from under someone: "WOah!" → wo.',
        'nl:Een kam met een staart: "Wo-ow, wat een kam!" → wo (meestal uitgesproken als "o").',
      ]],
      ['ン', 'n', ['nn'], [
        'en:A face winking: the dot on top is an eye, the long stroke sweeps UP from the bottom like シ (shi). → n.',
        'en:ン vs ソ: ン (n) has one dot and a stroke sweeping UP from below; ソ (so) has both strokes falling DOWN. → n.',
        'nl:Een knipogend gezichtje: "Nnn…" Eén stip, de streep gaat omhoog. → n.',
      ]],
    ],
  },
};

// Groups of kana that are easy to mix up. When a wrong answer happens to be the reading of a
// lookalike, the quiz shows both side by side.
window.KANA_LOOKALIKES = [
  ['シ', 'ツ'], ['ソ', 'ン'], ['シ', 'ン'], ['ツ', 'ソ'],
  ['ぬ', 'め'], ['る', 'ろ'], ['ね', 'れ', 'わ'], ['は', 'ほ'], ['あ', 'お'],
  ['き', 'さ'], ['ち', 'ら'], ['い', 'り'], ['こ', 'に'],
  ['ク', 'タ', 'ケ', 'ワ'], ['ウ', 'ワ'], ['ス', 'ヌ'], ['ア', 'マ'], ['ヨ', 'ヲ'],
  ['コ', 'ユ'], ['ロ', 'コ'], ['ノ', 'メ'], ['ナ', 'メ'],
];
