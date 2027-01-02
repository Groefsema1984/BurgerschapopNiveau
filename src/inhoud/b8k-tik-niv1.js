// ===== Burgerschap op Niveau · extra tik- en volgordevragen niveau 1 (groep 3) =====
// Keuring niveautoets 24-12 (thread 16): op niveau 1 had elk domein te weinig vragen die geen meerkeuze zijn.
// Nu heeft elk domein minstens 30% tik-, volgorde- of verbetervragen.
// Regels (keuring 16, 24-12):
// - Het aantal goede keuzes wisselt (2 van 4, 2 van 5, 3 van 5), met minstens twee foute keuzes die een kind kan kiezen.
// - De vraag noemt het aantal niet: de app zet er zelf "Tik er twee aan." achter (tikVraagMetAantal).
// - De keuzes staan gemengd: de goede staan niet vooraan (keuring 16, 24-12; de app schudt tikwoorden niet).
// - Hooguit 8 woorden per zin, ook in de keuzes en de uitleg. De uitleg zegt ook waarom de foute keuzes fout zijn.
// - Tik- en volgordevragen van niveau 1-2 komen alleen één niveau hoger voor (kies() in b0-themas.js).
// - Geen tweelingen met bestaande vragen (ook niet in een andere vorm).
// Bron hoesten (vraag "Je moet hoesten"): RIVM, hoesten en niezen in je elleboog of in een papieren zakdoek (rivm.nl).

tikken('inspraak', `
1 | Wanneer praat de klas samen mee? | als de juf voorleest ; als de bel gaat ; *bij het kiezen van een uitje ; *bij een nieuwe klassenregel ; tijdens een toets | Bij samen kiezen praat je mee. Bij voorlezen en een toets ben je stil.
1 | Waarover kan de klas samen kiezen? | *een plek voor de leeshoek ; hoe laat de school begint ; *een tekening voor de deur ; *een naam voor de klassenvis ; of je naar school gaat | Die dingen kies je samen. Naar school gaan en schooltijden kies je niet.
1 | Waarover kies je thuis samen? | *welk spel jullie spelen ; of het gaat regenen ; hoe laat de school begint ; hoe laat het donker wordt ; *wat jullie eten op zondag | Spel en eten kun je samen kiezen. Het weer en het donker kies je niet.
1 | In de kring praat iedereen om de beurt. Wat hoort daarbij? | zelf steeds praten ; *de ander laten uitpraten ; door een ander heen roepen ; weglopen uit de kring ; *wachten op je beurt | Om de beurt praten is eerlijk. Roepen en steeds zelf praten is niet eerlijk.
1 | Je wilt iets anders in de klas. Wat kun je doen? | boos worden ; *het vragen aan de juf of meester ; heel hard roepen ; *een idee geven in de kring ; stiekem iets veranderen | Vragen en een idee geven helpt. Boos worden, stiekem doen of roepen helpt niet.
1 | Wie kan een idee geven in de klas? | *een kind dat net nieuw is ; alleen de juf ; *een jongen ; alleen wie het hardst roept ; *een meisje | Iedereen mag een idee geven. Hard roepen geeft je geen voorrang.
`);

tikken('regels', `
1 | Wat zijn regels in het zwembad? | zonder badmeester zwemmen ; duiken waar het niet diep is ; *niet rennen langs het bad ; *eerst douchen ; elkaar onder water duwen | Rennen en duwen is gevaarlijk. Duiken in ondiep water ook.
1 | Wat doe je bij het oversteken? | meteen gaan rennen ; op je telefoon kijken ; *stoppen bij de stoep ; *links en rechts kijken ; *luisteren of er een auto komt | Stoppen, kijken en luisteren is veilig. Rennen of op je telefoon kijken is gevaarlijk.
1 | Wat kan er gebeuren zonder regels? | iedereen is altijd blij ; *iemand raakt gewond ; *er komt ruzie ; alles gaat vanzelf goed | Regels houden het fijn en veilig. Zonder regels gaat niet alles vanzelf goed.
1 | Welke regels gelden in de dierentuin? | *niet op de hekken klimmen ; je afval bij de apen gooien ; *de dieren geen eten geven ; hard op het glas bonken | Zo blijven de dieren en jij veilig. Bonken en afval maken dieren bang of ziek.
`);
volgordes('regels', `
1 | Zo ga je naar buiten voor de pauze. Zet het in de goede volgorde. | De juf zegt: opruimen > Je ruimt je tafel op > Je gaat in de rij staan > Je loopt rustig naar buiten | Eerst zegt de juf het. Dan ruim je op. Dan in de rij en rustig naar buiten.
`);

tikken('mensenrechten', `
1 | Wat leert elk kind op school? | een huis kopen ; geld verdienen met werk ; autorijden ; *rekenen ; *lezen | Op school leer je lezen en rekenen. Autorijden, werken en een huis kopen komen later.
1 | Waar kan een kind veilig spelen? | *in de speeltuin ; bij het spoor ; *in het park ; op een drukke weg ; *op het schoolplein | Elk kind mag spelen, op een veilige plek. Een drukke weg of het spoor is gevaarlijk.
1 | Wat mag niemand met een kind doen? | helpen met de jas ; *uitschelden ; *slaan ; *geen eten geven ; voorlezen | Niemand mag een kind pijn doen. Elk kind krijgt eten. Voorlezen en helpen zijn juist goed. Gebeurt dit bij jou? Vertel het aan iemand die je vertrouwt.
1 | Wat is alleen van jou? | je klas ; *je dagboek ; het schoolplein ; *je geheimen | Je dagboek en je geheimen zijn privé. De klas en het plein zijn van iedereen.
`);

tikken('basiswaarden', `
1 | Wat kun je met een ander delen? | *een spelletje ; je onderbroek ; je tandenborstel ; *je kleurpotloden | Potloden en spelletjes kun je delen. Een tandenborstel deel je niet. Je onderbroek ook niet.
1 | Wat mag iedereen? | een ander pijn doen ; *zeggen wat je vindt ; *zelf je vrienden kiezen ; een ander uitlachen ; spullen afpakken | Je mag zeggen wat je vindt. Je mag je vrienden kiezen. Pijn doen, uitlachen en afpakken mag nooit.
1 | Wat is aardig voor een ander? | iemand buitensluiten ; *helpen dragen ; *een compliment geven ; iemand negeren ; *samen spelen | Complimenten, helpen en samen spelen zijn aardig. Buitensluiten en negeren doen pijn.
1 | Wat doet een goede vriend? | *je helpen ; je uitlachen ; *naar je luisteren ; je spullen afpakken ; je geheimen doorvertellen | Een goede vriend luistert en helpt. Geheimen doorvertellen en uitlachen doet een vriend niet.
`);

tikken('normen', `
1 | Wat is netjes aan tafel? | met je eten gooien ; met volle mond smakken ; boeren zonder sorry ; *vragen of iemand iets wil doorgeven ; *met je mond dicht eten | Netjes eten is fijn voor iedereen. Gooien, boeren en smakken zijn niet netjes.
1 | Wat doe je in de bus? | *je plek geven aan iemand die moeilijk loopt ; *zachtjes praten ; hard gillen ; je voeten op de stoel zetten ; *blijven zitten | In de bus let je op anderen. Gillen en voeten op de stoel horen niet.
1 | Je vriend is jarig. Wat doe je? | *samen zingen ; als eerste de taart pakken ; het feestje overnemen ; *je vriend feliciteren ; zelf het cadeau openmaken | Je feliciteert de jarige en zingt. Het cadeau is voor de jarige. Je wacht tot de jarige de taart uitdeelt.
1 | Je moet hoesten. Wat doe je? | *in je elleboog hoesten ; in je hand hoesten ; *een papieren zakdoek pakken ; in iemands gezicht hoesten | Hoest in je elleboog of in een zakdoek. Niet in je hand. Dan komen bacteriën op je hand.
1 | Je leent een spel van een vriend. Wat doe je? | het houden zonder te vragen ; *er zuinig op zijn ; *het op tijd teruggeven ; het uitlenen aan een ander | Het spel is van je vriend. Pas er goed op en geef het terug. Houden of doorgeven mag niet zomaar.
`);

tikken('dialoog', `
1 | Je bent het niet eens met je vriend. Wat helpt? | weglopen en nooit meer praten ; *rustig praten ; gaan slaan ; *naar elkaar luisteren ; hard schreeuwen | Praten en luisteren helpen. Slaan en schreeuwen maken het erger. Weglopen lost niets op.
1 | Welke vragen zijn vriendelijk? | Wat moet jij hier? ; *Wil je meedoen? ; Waarom doe je zo gek? ; *Hoe gaat het met je? | Zo laat je zien dat de ander telt. De andere twee vragen zijn onaardig.
1 | Je snapt iets niet. Wat zeg je? | Doe niet zo moeilijk! ; *Ik snap het niet. ; *Kun je het nog eens zeggen? ; Laat maar, het maakt niet uit. ; *Wat bedoel je? | Vragen stellen is slim. Zo begrijp je elkaar. Boos doen of opgeven helpt niet.
1 | Wat helpt als je verdrietig bent? | iemand anders pijn doen ; *een knuffel vragen ; het aan niemand vertellen ; *het vertellen aan iemand | Praten en een knuffel helpen. Alles binnenhouden helpt niet. Een ander pijn doen mag nooit.
`);

tikken('identiteit', `
1 | Wat kun je leren? | *zwemmen ; *fietsen ; hoe lang je bent ; de kleur van je ogen ; *lezen | Zwemmen, fietsen en lezen kun je leren. Je ogen en je lengte niet.
1 | Wat kies jij zelf? | wie je opa en oma zijn ; *je lievelingskleur ; *je hobby ; de dag van je verjaardag | Je kleur en je hobby kies je zelf. Je verjaardag en je opa en oma niet.
1 | Waar kun je goed in worden? | jarig zijn ; *tekenen ; *voetballen ; ouder worden | Tekenen en voetballen kun je oefenen. Jarig zijn en ouder worden gaan vanzelf.
1 | Bij welke clubs kan een kind horen? | *een muziekclub ; het ziekenhuis ; de bakker ; *een voetbalclub ; *een zwemclub | Bij een club hoor je bij een groep. Bakker en ziekenhuis zijn geen club.
1 | Waar kun je trots op zijn? | dat je een ander hebt uitgelachen ; dat je het duurste speelgoed hebt ; *dat je een ander hebt geholpen ; *dat je iets nieuws hebt geleerd | Trots ben je op wat je zelf doet. Duur speelgoed zegt niets over jou. Uitlachen is gemeen.
`);

tikken('diversiteit', `
1 | Jij en Sam zijn heel verschillend. Wat kun je samen doen? | elkaar negeren ; elkaar uitlachen ; ruzie zoeken ; *elkaar helpen ; *samen spelen | Verschillend zijn is geen probleem. Uitlachen en ruzie zoeken zijn niet aardig.
1 | Een kind kan iets nog niet goed. Wat doe je? | *helpen als het dat wil ; alles overnemen zonder te vragen ; zeggen dat het dom is ; het kind uitlachen ; *samen oefenen | Iedereen kan iets wel en iets niet. Je helpt als het kind dat wil. Uitlachen is gemeen.
1 | Wat kan in elk land anders zijn? | of mensen water drinken ; *de feesten ; of mensen slapen ; *het eten ; *de taal | Elk land doet dingen op zijn eigen manier. Slapen en drinken doet iedereen.
1 | Een kind spreekt nog geen Nederlands. Wat helpt? | *voordoen hoe het spel gaat ; heel hard praten ; het kind negeren ; *dingen aanwijzen | Aanwijzen en voordoen helpt. Hard praten helpt niet. Negeren is niet aardig.
`);

tikken('meedoen', `
1 | Je speelt samen. Wat doe je? | *je beurt afwachten ; boos weglopen als je verliest ; *het speelgoed delen ; alles alleen willen | Samen spelen is fijn als iedereen meedoet. Alles willen of weglopen past daar niet bij.
1 | De school houdt een opruimdag. Wat kun jij doen? | *papiertjes oprapen ; thuis op de bank liggen ; afval op de grond gooien ; *de tafels schoonmaken | Samen maak je de school mooi. Wie thuisblijft of afval gooit, helpt niet.
1 | Hoe kun je thuis helpen? | *de was vouwen ; *de tafel afruimen ; de hele dag tv kijken ; *je speelgoed opruimen ; alles laten liggen | Thuis help je mee. Alles laten liggen helpt niemand.
1 | De straat houdt een buurtfeest. Wat kun je doen? | thuisblijven en klagen over herrie ; *helpen met de tafels ; alleen maar eten pakken ; *iets lekkers meenemen | Samen maak je er een feest van. Alleen pakken of klagen helpt niet.
`);
volgordes('meedoen', `
1 | Jullie maken samen een tekening voor opa. Zet het in de goede volgorde. | Jullie kiezen wat je tekent > Ieder tekent een stukje > Jullie zetten je namen eronder > Jullie geven de tekening aan opa | Eerst kiezen, dan tekenen. Pas daarna geef je hem weg.
`);

tikken('duurzaam', `
1 | Wat kun je lenen in plaats van kopen? | een cadeau voor een vriend ; een ijsje ; *een boor van de buren ; *een boek uit de bibliotheek | Lenen is zuinig. Dan hoeft niet iedereen alles te kopen. Een cadeau geef je weg. Een ijsje eet je op.
1 | Wat mag bij het oud papier? | *een oude krant ; een lege glazen pot ; een bananenschil ; *een tekening die weg mag ; *een kartonnen doos | Papier en karton gaan bij het oud papier. Glas gaat in de glasbak. Een schil is geen papier.
1 | Hoe ben je zuinig met water? | voor de lol met de tuinslang spuiten ; *regenwater opvangen voor de plantjes ; het bad helemaal vol laten lopen ; *de afwas in een bak doen | Regenwater en een afwasbak sparen kraanwater. Een vol bad en spuiten kosten veel water.
1 | Wat kun je maken in plaats van weggooien? | *een fietsband met een gat ; een opgegeten appel ; *een knuffel met een scheur ; een gebruikt theezakje | Een band en een knuffel kun je maken. Een klokhuis en een theezakje niet.
`);

tikken('geld', `
1 | Wat kun je met geld doen? | *het sparen ; *het aan een ander geven ; het zelf maken met de printer ; het gratis halen in de winkel ; *iets kopen | Met geld kun je kopen, sparen of geven. Zelf geld maken mag niet. De winkel geeft geen geld weg.
1 | Wat kun je in een winkel kopen? | een les op school ; je verjaardag ; een vriend ; *brood ; *een bal | Brood en een bal koop je. Een vriend, verjaardag of les koop je niet.
1 | Wat is gratis? | een ijsje uit de winkel ; *buiten spelen ; een nieuwe bal ; *een tekening maken ; een kaartje voor de bioscoop | Buiten spelen en tekenen kosten niets. IJsjes, de bioscoop en een bal kosten geld.
1 | Wat heb je echt nodig? | *water ; een spelcomputer ; *een jas als het koud is ; een nieuwe knuffel ; *eten | Je hebt eten, water en een jas nodig. Een knuffel of spelcomputer is fijn. Nodig is het niet.
`);

tikken('nieuws', `
1 | Wat heeft een verslaggever bij zich? | een schep ; een toverstaf ; *een camera ; *een microfoon | Met een microfoon en camera neemt ze op. Een toverstaf en schep heeft ze niet nodig.
1 | Je vertelt wat er gebeurd is. Wat doe je? | dingen erbij verzinnen ; *zeggen wat je echt zag ; *zeggen waar het was ; alleen het spannende stuk vertellen | Vertel wat echt gebeurde, en waar. Verzinnen klopt niet. Een stuk weglaten ook niet.
1 | Wat kun je in de schoolkrant zetten? | het geheim van je vriend ; *een stukje over het schoolfeest ; *een foto van de moestuin ; een verzonnen ruzie van de juf | De schoolkrant vertelt wat echt op school gebeurt. Geheimen en verzonnen dingen horen er niet in.
1 | Waar kan het Jeugdjournaal over gaan? | *een storm ; jouw nieuwe sokken ; *een nieuwe dierentuin ; *een sportwedstrijd ; wat jij gisteren at | Nieuws is voor veel mensen belangrijk. Je eten en je sokken zijn geen nieuws.
`);
volgordes('nieuws', `
1 | Zo maakt een verslaggever nieuws. Zet het in de goede volgorde. | Er gebeurt iets > De verslaggever gaat erheen > De verslaggever praat met mensen > Het nieuws komt op tv | Eerst gebeurt er iets. Daarna komt het op tv.
`);

tikken('online', `
1 | Wat kun je op een tablet doen? | buiten fietsen ; een ijsje eten ; *een filmpje kijken ; *een berichtje sturen naar opa | Op een tablet kijk en stuur je. Een ijsje eten en fietsen doe je echt.
1 | Waarmee kun je op internet? | *een computer ; een zaklamp ; *een tablet ; een rekenmachine ; *een telefoon | Met een tablet of telefoon ga je online. Een zaklamp en een rekenmachine kunnen dat niet.
1 | Wat vraag je eerst aan een ouder? | een boek lezen ; een tekening maken ; *een foto van jezelf sturen ; *een nieuwe app ophalen | Iets nieuws online? Vraag het eerst. Een boek lezen en tekenen mag zo.
1 | Wat doe je zonder scherm? | *buiten spelen ; *fietsen ; een spelletje op de tablet ; *knutselen ; een filmpje kijken | Niet alles gebeurt op een scherm. Filmpjes en tabletspelletjes wel.
1 | Wie mag je online een berichtje sturen? | *je vriend uit de klas ; iemand die je nooit hebt gezien ; *opa en oma ; een onbekende uit een spelletje | Stuur alleen berichtjes aan mensen die je kent. Onbekenden kun je niet vertrouwen.
`);

tikken('beinvloeding', `
1 | Wat is reclame? | een prentenboek ; *een poster van een pretpark ; *een bord met: nu nieuw ijs! ; het weerbericht | Reclame wil dat je iets koopt. Het weerbericht en een prentenboek niet.
1 | Hoe maakt reclame dat je iets wilt? | zonder plaatjes ; met een lange tekst in kleine letters ; *met een bekend figuurtje ; *met een cadeautje erbij | Reclame gebruikt leuke dingen. Kleine letters en geen plaatjes trekken niemand.
1 | Wie maakt reclame? | je opa ; *een speelgoedwinkel ; je juf ; *een snoepfabriek | Een winkel en een fabriek willen verkopen. Je juf en opa niet.
`);
