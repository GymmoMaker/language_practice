// All kana with their readings and three Dutch mnemonics each.
// A plain .js file (not .json) so the app also works when index.html is opened straight from disk.
//
// Format per character:  [kana, romaji, [other accepted spellings], [three mnemonics]]
// Each mnemonic starts with "nl:" (Dutch) or "en:" (English). Since v0.3 all are Dutch: the player's
// first language, and they kept picking the Dutch option anyway.
// Good mnemonics: describe the SHAPE first, then land on the SOUND (→ romaji).
// Mind Dutch spelling vs Japanese sounds: u = "oe", i = "ie", chi = "tsji", shi = "sji", y = "j".
// Where two kana look alike, at least one mnemonic should say how to tell them apart.
// Editing or reordering mnemonics is safe: saved picks are matched by their text (see CLAUDE.md).

window.KANA_ROWS = [
  // id, label shown on the row chip
  ["a", "a i u e o"], ["k", "ka"], ["s", "sa"], ["t", "ta"], ["n", "na"], ["h", "ha"], ["m", "ma"], ["y", "ya"], ["r", "ra"], ["w", "wa · wo · n"],
];

window.KANA_DATA = {
  hiragana: {
    a: [
      ["あ", "a", [], [
        "nl:Een kruis met een grote krul eronder: iemand die \"Aaah!\" gilt terwijl hij in de achtbaan de looping in schiet → a.",
        "nl:De grote lus onderaan is een appel, het kruis erboven het steeltje met een blaadje. Appel → a.",
        "nl:Lijkt op お (o), maar zonder het losse stipje rechts: bij あ is niets weggevlogen. Aah, alles nog heel. → a.",
      ]],
      ["い", "i", [], [
        "nl:Twee rietjes in je drankje: r-IE-tjes → i.",
        "nl:Twee piepkleine i'tjes zonder puntje naast elkaar: 'ie-ie' piept een muisje. → i.",
        "nl:Twee benen van iemand die op zijn tenen staat en 'Iiiek!' gilt omdat er een muis langs rent. → i.",
      ]],
      ["う", "u", [], [
        "nl:Een oor met een vlieg (het streepje) erboven: \"Oe, ga weg!\" → u (klinkt als \"oe\").",
        "nl:Iemand die dubbelgevouwen over zijn buik wrijft, met een hoedje (het streepje) op: 'Oeh, buikpijn.' → u (klinkt als 'oe').",
        "nl:Een liggende U met een accentje erboven: de U van 'oe'. → u.",
      ]],
      ["え", "e", [], [
        "nl:Een eend met een kuifje (streepje) die met een zwaai wegwaggelt: \"Eh!\" kwaakt hij. → e.",
        "nl:Een ballerina met een kroontje (het streepje) die met één been een sierlijke zwaai maakt: 'Eh voilà!' → e.",
        "nl:Een ezel met één oor omhoog (het streepje) die zigzaggend wegdraaft: 'Eeh-aah!' → e.",
      ]],
      ["お", "o", [], [
        "nl:Een golfer slaat de bal (de stip) en roept \"Oooh!\" als die wegvliegt. → o.",
        "nl:Lijkt op あ (a), maar met een extra stipje dat rechts wegvliegt: je laat iets vallen, 'Oh!' → o.",
        "nl:Een olifant: het kruis is zijn slurf, de lus zijn dikke buik, en de stip een vlieg die wegvliegt. Olifant → o.",
      ]],
    ],
    k: [
      ["か", "ka", [], [
        "nl:Een kapstok met een haak eraan, en een losse haak die ernaast valt: KApstok → ka.",
        "nl:Een karateklap: de gebogen streep is de arm, het streepje rechts de plank die wegvliegt. 'KA!' → ka.",
        "nl:Een kraai op een tak die 'Kaa!' krast; het losse streepje is het geluid. → ka.",
      ]],
      ["き", "ki", [], [
        "nl:Een kiwi-plantje: twee takjes aan een steel en een rond kiwi-bolletje onderaan. KIwi → ki.",
        "nl:Een kievit op een hek met twee latten, zijn staart krult onderaan om. KIEvit → ki.",
        "nl:Vergelijk met さ (sa): き heeft één dwarsstreep méér. Extra streep = extra KIES. → ki.",
      ]],
      ["く", "ku", [], [
        "nl:Een koekoek met zijn snavel wijd open: koe-koek → ku (klinkt als \"koe\").",
        "nl:Een koeienhoorn die naar links wijst. KOE → ku.",
        "nl:Een Pac-Man-mond die naar rechts hapt en tevreden 'koe-koe' koert. → ku (klinkt als 'koe').",
      ]],
      ["け", "ke", [], [
        "nl:Een kerel die tegen een paal leunt naast een kapstok: KErel → ke.",
        "nl:Een kegelbaan: links een paal, rechts een kegel met een lange schaduw. KEgel → ke.",
        "nl:Een tuinhek (links) met een kettinkje en een hangslot rechts. KEtting → ke.",
      ]],
      ["こ", "ko", [], [
        "nl:Twee kolibries op een elektriciteitsdraad: KOlibrie → ko.",
        "nl:Twee potloodkokers die boven elkaar liggen. KOker → ko.",
        "nl:Twee kooltjes op de barbecue, een beetje scheef. KOlen → ko.",
      ]],
    ],
    s: [
      ["さ", "sa", [], [
        "nl:Een salamander die over een stok klimt en zijn staart krult: SAlamander → sa.",
        "nl:Een samoeraizwaard dat in een rots steekt: het kruis is het gevest, de boog eronder de rots. SAmoerai → sa.",
        "nl:Lijkt op き (ki), maar er is één dwarsstreep afgezaagd. ZAAG → sa.",
      ]],
      ["し", "shi", ["si"], [
        "nl:Een sjieke wandelstok, ondersteboven gehouden: SJIEk → shi.",
        "nl:Een vishaak: 'Sjiek, beet!' Een J achterstevoren die onderaan omhoog krult. → shi.",
        "nl:Een skischans: zoef naar beneden en aan het eind weer omhoog. 'Sjieee!' → shi.",
      ]],
      ["す", "su", [], [
        "nl:Een soepstengel met een knoopje erin: SOEp → su (klinkt als \"soe\").",
        "nl:Een schommel: bovenaan de stang, het touw met een knoop erin hangt naar beneden. 'Soeeef!' → su.",
        "nl:Iemand slurpt soep door een rietje met een lus erin. SOEp → su.",
      ]],
      ["せ", "se", [], [
        "nl:Een servet dat over een tafelpoot hangt en onderaan omkrult: SErvet → se.",
        "nl:Een segway op zijn kant: het stuur steekt omhoog, de plank krult over de vloer. SEgway → se.",
        "nl:Een serveerwagentje: een plank met twee poten, waarvan één onderaan doorrolt. SErveren → se.",
      ]],
      ["そ", "so", [], [
        "nl:Een bliksemschicht met een krul eronder: \"Zo, die was raak!\" → so.",
        "nl:Een soldaat die zigzaggend wegrent en onderaan uitglijdt. SOldaat → so.",
        "nl:Een sok aan de waslijn die zigzaggend wappert en onderaan omkrult. SOk → so.",
      ]],
    ],
    t: [
      ["た", "ta", [], [
        "nl:Een kruis en twee taartpunten ernaast: TAart → ta.",
        "nl:Het lijkt op de letters t en a tegen elkaar gedrukt: links een t, rechts een soort a. → ta.",
        "nl:Een tacokraampje: het kruis is het bord, ernaast liggen twee taco's op elkaar. TAco → ta.",
      ]],
      ["ち", "chi", ["ti"], [
        "nl:Een cijfer 5 met een streep erdoor, en een vogeltje erop: \"Tjiep!\" → chi.",
        "nl:Een cheerleader die haar been hoog zwaait, armen wijd (het kruis): 'Tsjie!' → chi.",
        "nl:Lijkt op ら (ra), maar met een dwarsbalk in plaats van een streepje: ち heeft armen en roept 'tsjie'. → chi.",
      ]],
      ["つ", "tsu", ["tu"], [
        "nl:Een golf die omkrult — \"Tsoe!\" zegt de surfer als hij eraf valt. TSUnami → tsu.",
        "nl:Een tsunamigolf die van links naar rechts omrolt. TSUnami → tsu.",
        "nl:Een flinke nies in een grote boog: 'Tsoe!' → tsu.",
      ]],
      ["て", "te", [], [
        "nl:Een tennisser die uitvalt: de bovenlijn is het racket, het gebogen been de uitval. TEnnis → te.",
        "nl:Een telefoondraad: een rechte lijn met het snoer dat naar beneden hangt en krult. TElefoon → te.",
        "nl:Een T met een gebogen been: teen gestoten! TEEn → te.",
      ]],
      ["と", "to", [], [
        "nl:Een tol die omvalt, het stokje steekt schuin uit: TOl → to.",
        "nl:Een tortilla die dubbelklapt, met een prikker (het schuine streepje) erin. TOrtilla → to.",
        "nl:Een toverstaf (het schuine streepje) die een boog toverlicht maakt. TOveren → to.",
      ]],
    ],
    n: [
      ["な", "na", [], [
        "nl:Een nachtvlinder (het kruis) die rondjes om de lamp vliegt: NAcht → na.",
        "nl:Een naald met draad: het kruis is de naald, de lus de draad die je erdoor haalt. NAald → na.",
        "nl:Een nanny (het kruis, armen wijd) met een kinderwagen met een rond wieltje. NAnny → na.",
      ]],
      ["に", "ni", [], [
        "nl:Een knie: het been en de knieschijf. KNIE → ni.",
        "nl:Iemand knielt naast twee muntjes (こ) om ze op te rapen. KNIElen → ni.",
        "nl:Een nietmachine: links de staander, rechts de twee armen. NIEten → ni.",
      ]],
      ["ぬ", "nu", [], [
        "nl:Noedels aan stokjes, met een lusje onderaan: NOEdels → nu (klinkt als \"noe\").",
        "nl:Lijkt op め (me), maar met een lusje aan het eind: het lusje is een NOEdel. Geen lus → me. Lus → nu.",
        "nl:Een slak (het lusje) die over twee gekruiste takjes kruipt: 'Noe-noe', zegt hij, heel langzaam. → nu.",
      ]],
      ["ね", "ne", [], [
        "nl:Een kat met een opgekrulde staart: \"Nee!\" zegt de kat als je haar optilt. NEE → ne.",
        "nl:Lijkt op わ (wa) en れ (re), maar de staart krult in een lusje: een NEst. → ne.",
        "nl:Een paal met een netje eraan, onderaan een lusje vol vis. NEt → ne.",
      ]],
      ["の", "no", [], [
        "nl:Een verbodsbord, rondje met streep: NOOIT! → no.",
        "nl:Een kleine o met een staartje erdoorheen: de o van 'no'. → no.",
        "nl:Een slak die zich helemaal oprolt: 'Nog even slapen…' NOg → no.",
      ]],
    ],
    h: [
      ["は", "ha", [], [
        "nl:Een haai aan een hengel: de linker streep is de hengel, de lus de haai die aan de lijn spartelt. HAai → ha.",
        "nl:Lijkt op ほ (ho), maar met maar ÉÉN streep bovenaan: 'ha' is de korte lach, 'ho ho' krijgt twee strepen. → ha.",
        "nl:Iemand die tegen een muur leunt (de linker streep) en 'HA!' schatert, met een ronde buik onderaan. → ha.",
      ]],
      ["ひ", "hi", [], [
        "nl:Een grijnzende mond: \"Hie-hie-hie!\" lacht de kabouter. → hi.",
        "nl:Iemand die de spagaat doet en 'Hiii!' piept. → hi.",
        "nl:Een hangmat tussen twee paaltjes: 'Hie-hie, lekker!' → hi.",
      ]],
      ["ふ", "fu", ["hu"], [
        "nl:Iemand die een kaars uitblaast, de vlammetjes waaien opzij: \"Foe!\" → fu (klinkt als \"foe\").",
        "nl:De berg Fuji (zeg: Foeji) met wolkjes eromheen: het middelste streepje is de top. → fu.",
        "nl:Een kungfu-vechter: een stip als hoofd, een slingerend lijf en twee armen opzij. KungFOE! → fu.",
      ]],
      ["へ", "he", [], [
        "nl:Een heuvel: HEuvel → he. (In het katakana ziet hij er precies zo uit.)",
        "nl:Een dak van opzij: 'Hé, kom onder het dak, het regent!' → he.",
        "nl:Een heksenhoed die plat is geslagen. HEks → he.",
      ]],
      ["ほ", "ho", [], [
        "nl:Een hond (de lus) aan een paal, vastgebonden met twee touwtjes: HOnd → ho.",
        "nl:Lijkt op は (ha), maar met een extra streep: Sinterklaas lacht 'HO HO' en krijgt twee strepen. → ho.",
        "nl:Een hockeystick links en een doel met een bal (de lus) rechts. HOckey → ho.",
      ]],
    ],
    m: [
      ["ま", "ma", [], [
        "nl:Een mast met twee zeilen en een lus touw onderaan: MAst → ma.",
        "nl:Een mama met een baby: de twee strepen zijn haar armen, de lus is de baby op schoot. MAma → ma.",
        "nl:Een marionet: een kruis met twee latjes, en het poppetje (de lus) bungelt aan een touw. MArionet → ma.",
      ]],
      ["み", "mi", [], [
        "nl:Een mier die een looping maakt en wegloopt: MIEr → mi.",
        "nl:Het lijkt op '21' in schrijfletters: Mientje wordt 21! MIEntje → mi.",
        "nl:Een muzieknoot die een looping maakt: do-re-MI. → mi.",
      ]],
      ["む", "mu", [], [
        "nl:Iemand die zo moe is dat hij in elkaar zakt (de lus), met een zweetdruppel (de stip). MOE → mu.",
        "nl:Een moeder die een kinderwagen (de lus) duwt, en de speen (de stip) valt eruit. MOEder → mu.",
        "nl:Lijkt op す (su) met een stip erbij: een schommel met een vlieg eromheen. 'Ik word er moe van!' MOE → mu.",
      ]],
      ["め", "me", [], [
        "nl:Een mes en een vork die elkaar kruisen boven een bord: MEs → me.",
        "nl:Een oog: 'me' betekent echt 'oog' in het Japans! De gekruiste strepen zijn wimpers, de boog de oogbal. → me.",
        "nl:Lijkt op ぬ (nu), maar ZONDER lusje aan het eind: geen noedel, dus hij doet niet MEE. → me.",
      ]],
      ["も", "mo", [], [
        "nl:Een mollig visje aan de haak, met twee vinnen (de streepjes): MOllig → mo.",
        "nl:Een vishaak met twee wormen eraan: morgen eten we vis! MOrgen → mo.",
        "nl:Een mokkende visser: twee wormen (de strepen) aan zijn haak, en nóg niks gevangen. MOkken → mo.",
      ]],
    ],
    y: [
      ["や", "ya", [], [
        "nl:Iemand die enthousiast zijn arm opsteekt: \"Ja!\" → ya (Nederlands \"ja\" klinkt precies als \"ya\").",
        "nl:Een jak: de boog is zijn kop, de lange streep zijn hoorn, de stip zijn oor. JAk → ya.",
        "nl:Een ridder die met zijn zwaard door een schild steekt: 'JAAA!' → ya.",
      ]],
      ["ゆ", "yu", [], [
        "nl:Iemand zwaait met een lasso (de lus): \"Joe-hoe!\" → yu (klinkt als \"joe\").",
        "nl:Een eenhoorn: de rechte streep is de hoorn, de lus zijn manen. 'Joepie!' JOEpie → yu.",
        "nl:Een rond vissenkommetje met een stok erdoor: 'Joe-joe!' roep je de vis. → yu (klinkt als 'joe').",
      ]],
      ["よ", "yo", [], [
        "nl:Een jojo aan een vinger: JOjo → yo (Nederlands \"jo\" klinkt als \"yo\").",
        "nl:Een rapper met een pet (het streepje) die buigt: 'JO!' → yo.",
        "nl:Een jockey op een paard: het streepje is zijn zweep, de lus de rug van het paard. JOckey → yo.",
      ]],
    ],
    r: [
      ["ら", "ra", [], [
        "nl:Een rat met één oortje en een dik rond lijf: RAt → ra.",
        "nl:Een raket met één vinnetje (het streepje) die een bocht maakt. RAket → ra.",
        "nl:Lijkt op ち (chi), maar met alleen een streepje in plaats van een dwarsbalk: een rapper die achteroverleunt. RApper → ra.",
      ]],
      ["り", "ri", [], [
        "nl:Riet aan de waterkant: links een kort sprietje, rechts een lange stengel die onderaan omzwiept in de wind. Los of onderaan aan elkaar gegroeid, het blijft riet. RIEt → ri.",
        "nl:Het lijkt op 'ri' in vlug handschrift. → ri.",
        "nl:Een rivier van bovenaf: links een kort beekje dat uitmondt in de lange rivier rechts, die onderaan wegbuigt. Met een gaatje of al samengestroomd, het blijft een rivier. RIvier → ri.",
      ]],
      ["る", "ru", [], [
        "nl:Een roetsjbaan met een looping onderaan: ROETSJbaan → ru (klinkt als \"roe\").",
        "nl:Lijkt op ろ (ro), maar met een lusje onderaan: bij ru zit een ROEtsjbaan-looping. Geen lus → ro. → ru.",
        "nl:Een route met een rotonde (het lusje) aan het eind. ROEte → ru.",
      ]],
      ["れ", "re", [], [
        "nl:Een rennend poppetje dat zich afzet tegen een paal: REnnen → re.",
        "nl:Een renpaard dat achteruit trapt tegen een paal. REnpaard → re.",
        "nl:Iemand die rekt: steunt op een paal en strekt zijn been uit. REkken → re.",
      ]],
      ["ろ", "ro", [], [
        "nl:Een cijfer 3 met een platte bovenkant, geschilderd op de weg: ROute → ro.",
        "nl:Een rodelbaan (slee) met een scherpe bocht en een lange boog, maar zonder looping. ROdelen → ro.",
        "nl:Lijkt op る (ru), maar ZONDER lusje: geen looping, gewoon rond. ROnd → ro.",
      ]],
    ],
    w: [
      ["わ", "wa", [], [
        "nl:Een golf water die tegen een paal klotst: WAter → wa.",
        "nl:Lijkt op ね (ne) en れ (re), maar het eind buigt terug als een warme deken die om je heen slaat. WArm → wa.",
        "nl:Een zwaan in een wak (gat in het ijs): de rechte streep is de nek, de boog het lijf. WAk → wa.",
      ]],
      ["を", "wo", ["o"], [
        "nl:Iemand die over een trapje struikelt: \"Wo-ow!\" → wo (meestal uitgesproken als \"o\").",
        "nl:Een poppetje (het kruis) dat een zigzag-trapje afloopt: 'Wow, steil!' → wo (meestal uitgesproken als 'o').",
        "nl:Een wolk die aan een kruis blijft haken en zigzaggend naar beneden zakt. WOlk → wo (meestal uitgesproken als 'o').",
      ]],
      ["ん", "n", ["nn"], [
        "nl:Een kleine \"n\" met een staartje: \"Nnn…\" → n.",
        "nl:Iemand die 'Hmm-n…' bromt: de enige kana die alleen een medeklinker is. → n.",
        "nl:Een kleine h die zijn staart naar rechts uitsteekt: 'Nnnee…' twijfelt hij. → n.",
      ]],
    ],
  },
  katakana: {
    a: [
      ["ア", "a", [], [
        "nl:Een bijl van opzij — \"Aaah!\" roept de houthakker. → a.",
        "nl:Een vlag aan een paal die doorbuigt in de wind: 'Aaah, hij valt!' → a.",
        "nl:Een aap die aan een tak hangt: de bovenste streep is de tak, de lange streep zijn arm. AAP → a.",
      ]],
      ["イ", "i", [], [
        "nl:Een iep (boom) met één schuine tak: IEP → i.",
        "nl:Iemand die tegen een paal leunt: 'Iiieh, wat ben ik moe.' → i.",
        "nl:Een vogeltje (de korte schuine streep) op een tak, dat 'piep-ie' zingt. → i.",
      ]],
      ["ウ", "u", [], [
        "nl:Een huisje met een schoorsteen: \"Oei, het lekt!\" → u (klinkt als \"oe\").",
        "nl:Net als う (u), maar hoekiger: hetzelfde hoedje, nu op een doos. 'Oe, een doos!' → u.",
        "nl:Een kopje met een streepje stoom erboven: 'Oeh, heet!' → u (klinkt als 'oe').",
      ]],
      ["エ", "e", [], [
        "nl:Een halter van opzij: \"Eh, zwaar!\" → e.",
        "nl:Een stalen balk op een bouwplaats; de bouwvakker die hem optilt kreunt 'Eh, help!' → e.",
        "nl:Een eenvoudige spoel garen van opzij: boven- en onderrand en de as ertussen. EEnvoudig → e.",
      ]],
      ["オ", "o", [], [
        "nl:Een opa met een wandelstok die bijna omvalt: \"Oh!\" → o.",
        "nl:Net als お (o), maar zonder lus en stip: alleen het kruis met een schuine streep. → o.",
        "nl:Iemand die zijn armen wijd gooit en een been uitschopt: 'OH!' → o.",
      ]],
    ],
    k: [
      ["カ", "ka", [], [
        "nl:Een kapstok met één haak: KApstok → ka.",
        "nl:Net als か (ka), maar zonder het losse streepje: dezelfde karate-arm. 'KA!' → ka.",
        "nl:Een kaasschaaf: het handvat steekt omhoog, het blad buigt naar beneden. KAAS → ka.",
      ]],
      ["キ", "ki", [], [
        "nl:Twee takjes aan een stengel: een KIwi-plantje → ki.",
        "nl:Net als き (ki), zonder het krulletje onderaan: dezelfde twee dwarsstrepen. → ki.",
        "nl:Een vogelverschrikker voor kieviten: een stok met twee armen. KIEvit → ki.",
      ]],
      ["ク", "ku", [], [
        "nl:Een koeienkop van opzij met één hoorn: KOE → ku.",
        "nl:Net als く (ku) met een dakje: een koekoekssnavel met een hoedje op. 'Koe-koek!' → ku.",
        "nl:Een koekje waar een punt uit is gehapt. KOEkje → ku.",
      ]],
      ["ケ", "ke", [], [
        "nl:Een kerel met een wandelstok die ver naar beneden reikt: KErel → ke.",
        "nl:Lijkt op een snel geschreven K met een dak erop. → ke.",
        "nl:Lijkt op ク (ku), maar de tweede streep schiet ver door: de lange steel van een keukenpan. KEuken → ke.",
      ]],
      ["コ", "ko", [], [
        "nl:Een open koffer van opzij: KOffer → ko.",
        "nl:Net als こ (ko): de twee kooltjes, maar nu aan de rechterkant met elkaar verbonden. → ko.",
        "nl:Een koelkast van opzij, met de deur open naar links. KOelkast → ko.",
      ]],
    ],
    s: [
      ["サ", "sa", [], [
        "nl:Een zaag met twee tanden: ZAag → sa.",
        "nl:Een poort bij een samoeraitempel: één dwarsbalk, twee palen. SAmoerai → sa.",
        "nl:Een salontafel met één kromme poot. SAlontafel → sa.",
      ]],
      ["シ", "shi", ["si"], [
        "nl:Een lachend gezichtje dat naar boven kijkt: \"Sjiek!\" Stipjes links, staart naar boven. → shi.",
        "nl:Druppels die opspatten vanaf de grond: de stipjes staan links, de lange streep gaat van onder naar BOVEN. 'Sjjj!' → shi.",
        "nl:シ vs ツ: bij shi staan de stipjes links ONDER elkaar als een muurtje, en de staart zwiept van onder omhoog. → shi.",
      ]],
      ["ス", "su", [], [
        "nl:Iemand die van een glijbaan afschiet: \"Soeeef!\" → su (klinkt als \"soe\").",
        "nl:Een superheld die vliegt, met een cape die achter hem wappert. 'SOEper!' → su.",
        "nl:Een schommel aan één touw die naar rechts uitzwaait: 'soe-soe', heen en weer. → su.",
      ]],
      ["セ", "se", [], [
        "nl:Een servet dat over een tafelrand hangt: SErvet → se.",
        "nl:Net als せ (se), versimpeld: dezelfde plank met één poot die omkrult. → se.",
        "nl:Een selfiestick met een telefoon aan het eind die omkrult. SElfie → se.",
      ]],
      ["ソ", "so", [], [
        "nl:Twee druppels die naar beneden vallen: \"Zo, nat!\" Beide strepen gaan omlaag. → so.",
        "nl:Twee breinaalden die schuin naar beneden steken, in een half gebreide sok. SOk → so.",
        "nl:ソ vs ン: bij ソ (so) vallen beide strepen van boven naar BENEDEN; bij ン (n) zwiept de lange streep van onderen OMHOOG. → so.",
      ]],
    ],
    t: [
      ["タ", "ta", [], [
        "nl:Een taartpunt met een mes erin: TAart → ta.",
        "nl:Net als ク (ku), maar met een extra streepje binnenin: een taco waar de vulling uitsteekt. TAco → ta.",
        "nl:Een tas: de bovenkant is het hengsel, het streepje binnenin de rits. TAS → ta.",
      ]],
      ["チ", "chi", ["ti"], [
        "nl:Een vogeltje op een paaltje met een dwarsbalk: \"Tjiep!\" → chi.",
        "nl:Een cheerleader: de bovenste streep is haar haar, het kruis haar armen, het been zwaait omlaag. 'Tsjie!' → chi.",
        "nl:Een tjiftjaf (vogeltje) op een paaltje met een dwarslat. TJIftjaf → chi.",
      ]],
      ["ツ", "tsu", ["tu"], [
        "nl:Een golf die van bovenaf naar beneden slaat: TSUnami → tsu. Stipjes boven, staart omlaag.",
        "nl:Een tsunami: de stipjes staan BOVENAAN naast elkaar en de lange streep slaat van boven naar BENEDEN als een golf. → tsu.",
        "nl:ツ vs シ: bij tsu staan de stipjes naast elkaar bovenaan, en de staart valt naar beneden. → tsu.",
      ]],
      ["テ", "te", [], [
        "nl:Een televisiemast met twee dwarsbalken: TElevisie → te.",
        "nl:Een telefoonpaal: twee dwarsbalken bovenaan en de kabel die naar beneden loopt. TElefoon → te.",
        "nl:Een terrasparasol: het dak, de stok en een scheve voet. TErras → te.",
      ]],
      ["ト", "to", [], [
        "nl:Een torentje met een vlaggetje: TOren → to.",
        "nl:Een totempaal met één tak die opzij steekt. TOtem → to.",
        "nl:Een kapstok met één haak: toch nog een plekje voor je jas. TOch → to.",
      ]],
    ],
    n: [
      ["ナ", "na", [], [
        "nl:Een naald die schuin door een stuk stof steekt: NAald → na.",
        "nl:Alleen het kruis van な (na), zonder de knoop. → na.",
        "nl:Een navigatiekruis: links-rechts, met de weg die schuin naar beneden loopt. NAvigatie → na.",
      ]],
      ["ニ", "ni", [], [
        "nl:Twee knieën boven elkaar: KNIE → ni.",
        "nl:Net als に (ni), maar zonder de linker streep: alleen de knieschijf en het scheenbeen. → ni.",
        "nl:Twee nietjes onder elkaar. NIEtjes → ni.",
      ]],
      ["ヌ", "nu", [], [
        "nl:Noedels aan stokjes: NOEdels → nu.",
        "nl:Lijkt op ス (su) met een schuine streep erdoor: iemand heeft de noedel doorgeknipt. NOEdel → nu.",
        "nl:Net als ぬ (nu), maar hoekig en zonder lus: dezelfde gekruiste stokjes. → nu.",
      ]],
      ["ネ", "ne", [], [
        "nl:Een verkeersbord met een dwarsbalk: \"NEE, niet doorrijden!\" → ne.",
        "nl:Een vogel die bovenop zijn nest pikt, met een tak eronder. NEst → ne.",
        "nl:Een netje dat aan een haak hangt, met een stip als knoopje. NEt → ne.",
      ]],
      ["ノ", "no", [], [
        "nl:Eén schuine streep: NOOIT! → no.",
        "nl:Het schuine streepje uit の (no), zonder het rondje. → no.",
        "nl:Eén snelle streep: 'Nog één keer!' NOg → no.",
      ]],
    ],
    h: [
      ["ハ", "ha", [], [
        "nl:Twee haaienvinnen die uit elkaar zwemmen: HAai → ha.",
        "nl:Twee strepen die uit elkaar lopen als een lachende mond: 'HA!' → ha.",
        "nl:De benen van iemand die schatert: 'HA HA!' en wijdbeens gaat staan. → ha.",
      ]],
      ["ヒ", "hi", [], [
        "nl:Een hiel van een schoen van opzij: HIEl → hi.",
        "nl:Iemand die met gestrekte benen zit en 'Hie hie' giechelt. → hi.",
        "nl:Een lepel met een zijwaarts handvat in de soep: 'Hie, heet!' → hi.",
      ]],
      ["フ", "fu", ["hu"], [
        "nl:Iemand die opzij blaast: \"Foe!\" → fu.",
        "nl:De middelste streep van ふ (fu): de helling van de berg Fuji (Foeji). → fu.",
        "nl:Een voet die naar voren schopt: 'Foe!' → fu.",
      ]],
      ["ヘ", "he", [], [
        "nl:Een heuvel, precies hetzelfde als in het hiragana: HEuvel → he.",
        "nl:Precies hetzelfde als het hiragana へ (he): 'Hé, die ken ik al!' → he.",
        "nl:Een dak: 'Hé, naar binnen, het regent!' → he.",
      ]],
      ["ホ", "ho", [], [
        "nl:Een hoogspanningsmast met twee schuine draden: HOogspanning → ho.",
        "nl:Een kleine kerstboom met takjes: 'HO HO HO!' → ho.",
        "nl:Een vogelverschrikker in het hooi: een kruis met twee schuine benen. HOoi → ho.",
      ]],
    ],
    m: [
      ["マ", "ma", [], [
        "nl:Een magneet in de vorm van een driehoekje: MAgneet → ma.",
        "nl:Een mama-vogelsnavel met een wormpje (het streepje) voor de baby. MAma → ma.",
        "nl:Een mantel aan een haak: de kraag bovenaan, de jas valt schuin naar beneden. MAntel → ma.",
      ]],
      ["ミ", "mi", [], [
        "nl:Drie streepjes: do-re-MI, de derde noot. → mi.",
        "nl:Drie krasjes van een kat: 'Miauw, miauw, miauw!' MIauw → mi.",
        "nl:Drie mieren op een rij. MIEr → mi.",
      ]],
      ["ム", "mu", [], [
        "nl:Iemand die moe op de grond zit met opgetrokken knieën: MOE → mu.",
        "nl:Een arm die zijn spierballen laat zien: een moedige krachtpatser. MOEdig → mu.",
        "nl:Een driehoekje met een staart: een moer (van een bout) die wegrolt. MOEr → mu.",
      ]],
      ["メ", "me", [], [
        "nl:Een mes en vork gekruist: MEs → me.",
        "nl:Een X op de schatkaart: hier ligt de schat, neem een schep mee! MEE → me.",
        "nl:Net als め (me), zonder de boog: alleen de gekruiste wimpers. → me.",
      ]],
      ["モ", "mo", [], [
        "nl:Een molentje met twee wieken aan een paal: MOlen → mo.",
        "nl:Net als も (mo), maar hoekiger: de vishaak met twee strepen. → mo.",
        "nl:Een motelbord aan een paal met twee armen. MOtel → mo.",
      ]],
    ],
    y: [
      ["ヤ", "ya", [], [
        "nl:Iemand die zijn arm opsteekt: \"Ja!\" → ya.",
        "nl:Een jak met een hoorn, net als や (ya) maar zonder stip. JAk → ya.",
        "nl:Een katapult die wordt aangetrokken: 'JA, raak!' → ya.",
      ]],
      ["ユ", "yu", [], [
        "nl:Een kartonnen doos met de open kant naar links: \"Joe-hoe, iemand thuis?\" → yu.",
        "nl:Een bankje zonder rugleuning: 'Joe, ga zitten!' → yu (klinkt als 'joe').",
        "nl:Een judoka (zeg: joedoka) die vooroverbuigt met gestrekte armen. JUdo → yu.",
      ]],
      ["ヨ", "yo", [], [
        "nl:Een kam met drie tanden: \"Jo, mooi haar!\" → yo.",
        "nl:Een achterstevoren E: het jojo-kind schrijft hem steeds verkeerd om. JOjo → yo.",
        "nl:Een kast met drie planken: 'Jo, opgeruimd!' → yo.",
      ]],
    ],
    r: [
      ["ラ", "ra", [], [
        "nl:Een rat met een plat oortje: RAt → ra.",
        "nl:Een raket met een plat vinnetje bovenop, net als ら (ra). RAket → ra.",
        "nl:Een raam met een gordijnroede erboven; het gordijn valt schuin naar beneden. RAam → ra.",
      ]],
      ["リ", "ri", [], [
        "nl:Twee rietstengels: RIEt → ri.",
        "nl:Twee strepen, net als り (ri): de rechter is langer. → ri.",
        "nl:Twee rivieren die naar beneden stromen, de rechter langer. RIvier → ri.",
      ]],
      ["ル", "ru", [], [
        "nl:Twee benen van een roetsjbaan-glijder: ROETSJbaan → ru.",
        "nl:Twee roeiriemen; de rechter tilt op uit het water. ROEien → ru.",
        "nl:De poten van een kangoeroe: één recht, één trappend. KangoeROE → ru.",
      ]],
      ["レ", "re", [], [
        "nl:Een regenpijp die onderaan afbuigt: REgenpijp → re.",
        "nl:Een vinkje: alles is geregeld. geREgeld → re.",
        "nl:Een hockeystick: recht naar beneden en dan omhoog. REchtsaf! → re.",
      ]],
      ["ロ", "ro", [], [
        "nl:Een vierkant robothoofd: ROBot → ro.",
        "nl:Een vierkante kamer van bovenaf: de rommelkamer. ROmmel → ro.",
        "nl:Een rode postzegel: een simpel vierkantje. ROde → ro.",
      ]],
    ],
    w: [
      ["ワ", "wa", [], [
        "nl:Een bak water van opzij: WAter → wa.",
        "nl:Net als わ (wa), zonder de linker streep: alleen de golf. → wa.",
        "nl:Een wafelijzer dat openklapt. WAfel → wa.",
      ]],
      ["ヲ", "wo", ["o"], [
        "nl:Een kam met een staart: \"Wo-ow, wat een kam!\" → wo (meestal uitgesproken als \"o\").",
        "nl:Lijkt op ヨ (yo) met een staartje onderaan: 'Wow!' → wo (meestal uitgesproken als 'o').",
        "nl:Een ladder die onder iemand wegschuift: 'Woah!' → wo (meestal uitgesproken als 'o').",
      ]],
      ["ン", "n", ["nn"], [
        "nl:Een knipogend gezichtje: \"Nnn…\" Eén stip, de streep gaat omhoog. → n.",
        "nl:ン vs ソ: ン (n) heeft één stip en een streep die van onder OMHOOG zwiept; bij ソ (so) vallen beide strepen naar BENEDEN. → n.",
        "nl:De enige kana die alleen een medeklinker is: een stipje en een lange 'nnn' die omhoog loopt. → n.",
      ]],
    ],
  },
};

// Groups of kana that are easy to mix up. Shown as 'easy to mix up with' links on each card.
window.KANA_LOOKALIKES = [
  ["シ", "ツ"], ["ソ", "ン"], ["シ", "ン"], ["ツ", "ソ"], ["ぬ", "め"], ["る", "ろ"], ["ね", "れ", "わ"], ["は", "ほ"], ["あ", "お"], ["き", "さ"], ["ち", "ら"], ["い", "り"], ["こ", "に"], ["ク", "タ", "ケ", "ワ"], ["ウ", "ワ"], ["ス", "ヌ"], ["ア", "マ"], ["ヨ", "ヲ"], ["コ", "ユ"], ["ロ", "コ"], ["ノ", "メ"], ["ナ", "メ"],
];

// Kana that look clearly different in print than in handwriting (v0.11).
// Handwriting and textbooks lift the pen between strokes; most print fonts join them, a leftover from
// brush writing, where the brush flows on to the next stroke. Both forms are correct.
// Shown as "Twee vormen" on the learn page and in the quiz after a miss.
window.KANA_VARIANTS = {
  'き': 'Gedrukt zit de onderste boog vast aan de strepen erboven. Met de hand til je je pen op: de boog is een losse streep.',
  'さ': 'Gedrukt loopt de schuine streep door in de onderste boog. Met de hand zijn het twee losse strepen, met een gaatje ertussen.',
  'り': 'Gedrukt zijn de twee strepen vaak één doorlopende lijn. Met de hand zijn het twee losse strepen, de rechter langer.',
  'そ': 'Gedrukt is het één zigzag-streep. Met de hand schrijven veel mensen bovenaan een los streepje, en dan de zigzag. Allebei goed.',
  'ふ': 'Gedrukt zitten het bovenste streepje en de middelste haak vaak aan elkaar vast. Met de hand zijn het vier losse streepjes.',
};

// Rewritten mnemonics: old text → new text. A saved pick on the old text moves to the new one
// (instead of becoming an "own" mnemonic). Also used when loading older backup files.
window.KANA_MNEMONIC_RENAMES = {
  // v0.12: り's mnemonics now work for both the handwritten form (two strokes) and print (joined)
  'Twee rietstengels, de rechter langer: RIEt → ri.': 'Riet aan de waterkant: links een kort sprietje, rechts een lange stengel die onderaan omzwiept in de wind. Los of onderaan aan elkaar gegroeid, het blijft riet. RIEt → ri.',
  'Twee riemen (roeispanen) naast een bootje, de rechter langer. RIEm → ri.': 'Een rivier van bovenaf: links een kort beekje dat uitmondt in de lange rivier rechts, die onderaan wegbuigt. Met een gaatje of al samengestroomd, het blijft een rivier. RIvier → ri.',
};
