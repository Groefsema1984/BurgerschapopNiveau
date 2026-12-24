// ===== Burgerschap op Niveau · extra tik- en volgordevragen niveau 1 (groep 3) =====
// Keuring niveautoets 24-12 (thread 16): op niveau 1 had elk domein te weinig vragen die geen meerkeuze zijn.
// Nu heeft elk domein minstens 30% tik-, volgorde- of verbetervragen.
// Regels (keuring 16, 24-12):
// - Het aantal goede keuzes wisselt (2 van 4, 2 van 5, 3 van 5), met minstens twee foute keuzes die een kind kan kiezen.
// - De vraag noemt het aantal niet: de app zet er zelf "Tik er twee aan." achter (tikVraagMetAantal).
// - Hooguit 8 woorden per zin, ook in de keuzes en de uitleg. De uitleg zegt ook waarom de foute keuzes fout zijn.
// - Tik- en volgordevragen van niveau 1-2 komen alleen één niveau hoger voor (kies() in b0-themas.js).
// - Geen tweelingen met bestaande vragen (ook niet in een andere vorm).
// Bron hoesten (vraag "Je moet hoesten"): RIVM, hoesten en niezen in je elleboog of in een papieren zakdoek (rivm.nl).

tikken('inspraak', `
1 | Wanneer praat de klas samen mee? | *bij een nieuwe klassenregel ; *bij het kiezen van een uitje ; als de juf voorleest ; tijdens een toets ; als de bel gaat | Bij samen kiezen praat je mee. Bij voorlezen en een toets ben je stil.
1 | Waarover kan de klas samen kiezen? | *een plek voor de leeshoek ; *een naam voor de klassenvis ; *een tekening voor de deur ; of je naar school gaat ; hoe laat de school begint | Die dingen kies je samen. Naar school gaan en schooltijden kies je niet.
1 | Waarover kies je thuis samen? | *welk spel jullie spelen ; *wat jullie eten op zondag ; hoe laat het donker wordt ; of het gaat regenen ; hoe laat de school begint | Spel en eten kun je samen kiezen. Het weer en het donker kies je niet.
1 | In de kring praat iedereen om de beurt. Wat hoort daarbij? | *wachten op je beurt ; *de ander laten uitpraten ; zelf steeds praten ; door een ander heen roepen ; weglopen uit de kring | Om de beurt praten is eerlijk. Roepen en steeds zelf praten is niet eerlijk.
1 | Je wilt iets anders in de klas. Wat kun je doen? | *het vragen aan de juf of meester ; *een idee geven in de kring ; boos worden ; stiekem iets veranderen ; heel hard roepen | Vragen en een idee geven helpt. Boos worden, stiekem doen of roepen helpt niet.
1 | Wie kan een idee geven in de klas? | *een jongen ; *een meisje ; *een kind dat net nieuw is ; alleen de juf ; alleen wie het hardst roept | Iedereen mag een idee geven. Hard roepen geeft je geen voorrang.
`);

tikken('regels', `
1 | Wat zijn regels in het zwembad? | *niet rennen langs het bad ; *eerst douchen ; duiken waar het niet diep is ; elkaar onder water duwen ; zonder badmeester zwemmen | Rennen en duwen is gevaarlijk. Duiken in ondiep water ook.
1 | Wat doe je bij het oversteken? | *stoppen bij de stoep ; *links en rechts kijken ; *luisteren of er een auto komt ; meteen gaan rennen ; op je telefoon kijken | Stoppen, kijken en luisteren is veilig. Rennen of op je telefoon kijken is gevaarlijk.
1 | Wat kan er gebeuren zonder regels? | *er komt ruzie ; *iemand raakt gewond ; iedereen is altijd blij ; alles gaat vanzelf goed | Regels houden het fijn en veilig. Zonder regels gaat niet alles vanzelf goed.
1 | Welke regels gelden in de dierentuin? | *de dieren geen eten geven ; *niet op de hekken klimmen ; hard op het glas bonken ; je afval bij de apen gooien | Zo blijven de dieren en jij veilig. Bonken en afval maken dieren bang of ziek.
`);
volgordes('regels', `
1 | Zo ga je naar buiten voor de pauze. Zet het in de goede volgorde. | De juf zegt: opruimen > Je ruimt je tafel op > Je gaat in de rij staan > Je loopt rustig naar buiten | Eerst zegt de juf het. Dan ruim je op. Dan in de rij en rustig naar buiten.
`);

tikken('mensenrechten', `
1 | Wat leert elk kind op school? | *lezen ; *rekenen ; autorijden ; geld verdienen met werk ; een huis kopen | Op school leer je lezen en rekenen. Autorijden, werken en een huis kopen komen later.
1 | Waar kan een kind veilig spelen? | *in de speeltuin ; *op het schoolplein ; *in het park ; op een drukke weg ; bij het spoor | Elk kind mag spelen, op een veilige plek. Een drukke weg of het spoor is gevaarlijk.
1 | Wat mag niemand met een kind doen? | *slaan ; *uitschelden ; *geen eten geven ; voorlezen ; helpen met de jas | Niemand mag een kind pijn doen. Elk kind krijgt eten. Voorlezen en helpen zijn juist goed. Gebeurt dit bij jou? Vertel het aan iemand die je vertrouwt.
1 | Wat is alleen van jou? | *je dagboek ; *je geheimen ; je klas ; het schoolplein | Je dagboek en je geheimen zijn privé. De klas en het plein zijn van iedereen.
`);

tikken('basiswaarden', `
1 | Wat kun je met een ander delen? | *je kleurpotloden ; *een spelletje ; je tandenborstel ; je onderbroek | Potloden en spelletjes kun je delen. Een tandenborstel deel je niet. Je onderbroek ook niet.
1 | Wat mag iedereen? | *zeggen wat je vindt ; *zelf je vrienden kiezen ; een ander pijn doen ; een ander uitlachen ; spullen afpakken | Je mag zeggen wat je vindt. Je mag je vrienden kiezen. Pijn doen, uitlachen en afpakken mag nooit.
1 | Wat is aardig voor een ander? | *een compliment geven ; *helpen dragen ; *samen spelen ; iemand buitensluiten ; iemand negeren | Complimenten, helpen en samen spelen zijn aardig. Buitensluiten en negeren doen pijn.
1 | Wat doet een goede vriend? | *naar je luisteren ; *je helpen ; je geheimen doorvertellen ; je uitlachen ; je spullen afpakken | Een goede vriend luistert en helpt. Geheimen doorvertellen en uitlachen doet een vriend niet.
`);

tikken('normen', `
1 | Wat is netjes aan tafel? | *met je mond dicht eten ; *vragen of iemand iets wil doorgeven ; met je eten gooien ; boeren zonder sorry ; met volle mond smakken | Netjes eten is fijn voor iedereen. Gooien, boeren en smakken zijn niet netjes.
1 | Wat doe je in de bus? | *blijven zitten ; *zachtjes praten ; *je plek geven aan iemand die moeilijk loopt ; hard gillen ; je voeten op de stoel zetten | In de bus let je op anderen. Gillen en voeten op de stoel horen niet.
1 | Je vriend is jarig. Wat doe je? | *je vriend feliciteren ; *samen zingen ; zelf het cadeau openmaken ; als eerste de taart pakken ; het feestje overnemen | Je feliciteert de jarige en zingt. Het cadeau is voor de jarige. Je wacht tot de jarige de taart uitdeelt.
1 | Je moet hoesten. Wat doe je? | *in je elleboog hoesten ; *een papieren zakdoek pakken ; in je hand hoesten ; in iemands gezicht hoesten | Hoest in je elleboog of in een zakdoek. Niet in je hand. Dan komen bacteriën op je hand.
1 | Je leent een spel van een vriend. Wat doe je? | *er zuinig op zijn ; *het op tijd teruggeven ; het houden zonder te vragen ; het uitlenen aan een ander | Het spel is van je vriend. Pas er goed op en geef het terug. Houden of doorgeven mag niet zomaar.
`);

tikken('dialoog', `
1 | Je bent het niet eens met je vriend. Wat helpt? | *rustig praten ; *naar elkaar luisteren ; gaan slaan ; hard schreeuwen ; weglopen en nooit meer praten | Praten en luisteren helpen. Slaan en schreeuwen maken het erger. Weglopen lost niets op.
1 | Welke vragen zijn vriendelijk? | *Hoe gaat het met je? ; *Wil je meedoen? ; Waarom doe je zo gek? ; Wat moet jij hier? | Zo laat je zien dat de ander telt. De andere twee vragen zijn onaardig.
1 | Je snapt iets niet. Wat zeg je? | *Kun je het nog eens zeggen? ; *Wat bedoel je? ; *Ik snap het niet. ; Doe niet zo moeilijk! ; Laat maar, het maakt niet uit. | Vragen stellen is slim. Zo begrijp je elkaar. Boos doen of opgeven helpt niet.
1 | Wat helpt als je verdrietig bent? | *het vertellen aan iemand ; *een knuffel vragen ; het aan niemand vertellen ; iemand anders pijn doen | Praten en een knuffel helpen. Alles binnenhouden helpt niet. Een ander pijn doen mag nooit.
`);

tikken('identiteit', `
1 | Wat kun je leren? | *zwemmen ; *fietsen ; *lezen ; de kleur van je ogen ; hoe lang je bent | Zwemmen, fietsen en lezen kun je leren. Je ogen en je lengte niet.
1 | Wat kies jij zelf? | *je lievelingskleur ; *je hobby ; de dag van je verjaardag ; wie je opa en oma zijn | Je kleur en je hobby kies je zelf. Je verjaardag en je opa en oma niet.
1 | Waar kun je goed in worden? | *tekenen ; *voetballen ; jarig zijn ; ouder worden | Tekenen en voetballen kun je oefenen. Jarig zijn en ouder worden gaan vanzelf.
1 | Bij welke clubs kan een kind horen? | *een voetbalclub ; *een zwemclub ; *een muziekclub ; de bakker ; het ziekenhuis | Bij een club hoor je bij een groep. Bakker en ziekenhuis zijn geen club.
1 | Waar kun je trots op zijn? | *dat je iets nieuws hebt geleerd ; *dat je een ander hebt geholpen ; dat je het duurste speelgoed hebt ; dat je een ander hebt uitgelachen | Trots ben je op wat je zelf doet. Duur speelgoed zegt niets over jou. Uitlachen is gemeen.
`);

tikken('diversiteit', `
1 | Jij en Sam zijn heel verschillend. Wat kun je samen doen? | *samen spelen ; *elkaar helpen ; elkaar uitlachen ; ruzie zoeken ; elkaar negeren | Verschillend zijn is geen probleem. Uitlachen en ruzie zoeken zijn niet aardig.
1 | Een kind kan iets nog niet goed. Wat doe je? | *helpen als het dat wil ; *samen oefenen ; het kind uitlachen ; zeggen dat het dom is ; alles overnemen zonder te vragen | Iedereen kan iets wel en iets niet. Je helpt als het kind dat wil. Uitlachen is gemeen.
1 | Wat kan in elk land anders zijn? | *de taal ; *het eten ; *de feesten ; of mensen slapen ; of mensen water drinken | Elk land doet dingen op zijn eigen manier. Slapen en drinken doet iedereen.
1 | Een kind spreekt nog geen Nederlands. Wat helpt? | *dingen aanwijzen ; *voordoen hoe het spel gaat ; het kind negeren ; heel hard praten | Aanwijzen en voordoen helpt. Hard praten helpt niet. Negeren is niet aardig.
`);

tikken('meedoen', `
1 | Je speelt samen. Wat doe je? | *je beurt afwachten ; *het speelgoed delen ; alles alleen willen ; boos weglopen als je verliest | Samen spelen is fijn als iedereen meedoet. Alles willen of weglopen past daar niet bij.
1 | De school houdt een opruimdag. Wat kun jij doen? | *papiertjes oprapen ; *de tafels schoonmaken ; thuis op de bank liggen ; afval op de grond gooien | Samen maak je de school mooi. Wie thuisblijft of afval gooit, helpt niet.
1 | Hoe kun je thuis helpen? | *de tafel afruimen ; *je speelgoed opruimen ; *de was vouwen ; alles laten liggen ; de hele dag tv kijken | Thuis help je mee. Alles laten liggen helpt niemand.
1 | De straat houdt een buurtfeest. Wat kun je doen? | *iets lekkers meenemen ; *helpen met de tafels ; alleen maar eten pakken ; thuisblijven en klagen over herrie | Samen maak je er een feest van. Alleen pakken of klagen helpt niet.
`);
volgordes('meedoen', `
1 | Jullie maken samen een tekening voor opa. Zet het in de goede volgorde. | Jullie kiezen wat je tekent > Ieder tekent een stukje > Jullie zetten je namen eronder > Jullie geven de tekening aan opa | Eerst kiezen, dan tekenen. Pas daarna geef je hem weg.
`);

tikken('duurzaam', `
1 | Wat kun je lenen in plaats van kopen? | *een boek uit de bibliotheek ; *een boor van de buren ; een cadeau voor een vriend ; een ijsje | Lenen is zuinig. Dan hoeft niet iedereen alles te kopen. Een cadeau geef je weg. Een ijsje eet je op.
1 | Wat mag bij het oud papier? | *een oude krant ; *een kartonnen doos ; *een tekening die weg mag ; een lege glazen pot ; een bananenschil | Papier en karton gaan bij het oud papier. Glas gaat in de glasbak. Een schil is geen papier.
1 | Hoe ben je zuinig met water? | *regenwater opvangen voor de plantjes ; *de afwas in een bak doen ; het bad helemaal vol laten lopen ; voor de lol met de tuinslang spuiten | Regenwater en een afwasbak sparen kraanwater. Een vol bad en spuiten kosten veel water.
1 | Wat kun je maken in plaats van weggooien? | *een fietsband met een gat ; *een knuffel met een scheur ; een opgegeten appel ; een gebruikt theezakje | Een band en een knuffel kun je maken. Een klokhuis en een theezakje niet.
`);

tikken('geld', `
1 | Wat kun je met geld doen? | *iets kopen ; *het sparen ; *het aan een ander geven ; het zelf maken met de printer ; het gratis halen in de winkel | Met geld kun je kopen, sparen of geven. Zelf geld maken mag niet. De winkel geeft geen geld weg.
1 | Wat kun je in een winkel kopen? | *brood ; *een bal ; een vriend ; je verjaardag ; een les op school | Brood en een bal koop je. Een vriend, verjaardag of les koop je niet.
1 | Wat is gratis? | *buiten spelen ; *een tekening maken ; een ijsje uit de winkel ; een kaartje voor de bioscoop ; een nieuwe bal | Buiten spelen en tekenen kosten niets. IJsjes, de bioscoop en een bal kosten geld.
1 | Wat heb je echt nodig? | *eten ; *water ; *een jas als het koud is ; een nieuwe knuffel ; een spelcomputer | Je hebt eten, water en een jas nodig. Een knuffel of spelcomputer is fijn. Nodig is het niet.
`);

tikken('nieuws', `
1 | Wat heeft een verslaggever bij zich? | *een microfoon ; *een camera ; een toverstaf ; een schep | Met een microfoon en camera neemt ze op. Een toverstaf en schep heeft ze niet nodig.
1 | Je vertelt wat er gebeurd is. Wat doe je? | *zeggen wat je echt zag ; *zeggen waar het was ; dingen erbij verzinnen ; alleen het spannende stuk vertellen | Vertel wat echt gebeurde, en waar. Verzinnen klopt niet. Een stuk weglaten ook niet.
1 | Wat kun je in de schoolkrant zetten? | *een stukje over het schoolfeest ; *een foto van de moestuin ; het geheim van je vriend ; een verzonnen ruzie van de juf | De schoolkrant vertelt wat echt op school gebeurt. Geheimen en verzonnen dingen horen er niet in.
1 | Waar kan het Jeugdjournaal over gaan? | *een storm ; *een nieuwe dierentuin ; *een sportwedstrijd ; wat jij gisteren at ; jouw nieuwe sokken | Nieuws is voor veel mensen belangrijk. Je eten en je sokken zijn geen nieuws.
`);
volgordes('nieuws', `
1 | Zo maakt een verslaggever nieuws. Zet het in de goede volgorde. | Er gebeurt iets > De verslaggever gaat erheen > Ze praat met mensen > Het nieuws komt op tv | Eerst gebeurt er iets. Daarna komt het op tv.
`);

tikken('online', `
1 | Wat kun je op een tablet doen? | *een filmpje kijken ; *een berichtje sturen naar opa ; een ijsje eten ; buiten fietsen | Op een tablet kijk en stuur je. Een ijsje eten en fietsen doe je echt.
1 | Waarmee kun je op internet? | *een tablet ; *een telefoon ; *een computer ; een zaklamp ; een rekenmachine | Met een tablet of telefoon ga je online. Een zaklamp en een rekenmachine kunnen dat niet.
1 | Wat vraag je eerst aan een ouder? | *een nieuwe app ophalen ; *een foto van jezelf sturen ; een boek lezen ; een tekening maken | Iets nieuws online? Vraag het eerst. Een boek lezen en tekenen mag zo.
1 | Wat doe je zonder scherm? | *buiten spelen ; *knutselen ; *fietsen ; een filmpje kijken ; een spelletje op de tablet | Niet alles gebeurt op een scherm. Filmpjes en tabletspelletjes wel.
1 | Wie mag je online een berichtje sturen? | *opa en oma ; *je vriend uit de klas ; iemand die je nooit hebt gezien ; een onbekende uit een spelletje | Stuur alleen berichtjes aan mensen die je kent. Onbekenden kun je niet vertrouwen.
`);

tikken('beinvloeding', `
1 | Wat is reclame? | *een poster van een pretpark ; *een bord met: nu nieuw ijs! ; het weerbericht ; een prentenboek | Reclame wil dat je iets koopt. Het weerbericht en een prentenboek niet.
1 | Hoe maakt reclame dat je iets wilt? | *met een cadeautje erbij ; *met een bekend figuurtje ; met een lange tekst in kleine letters ; zonder plaatjes | Reclame gebruikt leuke dingen. Kleine letters en geen plaatjes trekken niemand.
1 | Wie maakt reclame? | *een snoepfabriek ; *een speelgoedwinkel ; je juf ; je opa | Een winkel en een fabriek willen verkopen. Je juf en opa niet.
`);
