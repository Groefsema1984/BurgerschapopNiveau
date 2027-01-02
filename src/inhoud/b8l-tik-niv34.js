// ===== Burgerschap op Niveau · extra tikvragen niveau 3-4 (groep 5-6) =====
// Verzoek thread 20 (24-12): op niveau 3 en 4 had elk thema-leerdoel maar één tikvraag.
// In een lange doortoets raakte de andere vorm dan op en kwamen er drie meerkeuzevragen achter elkaar.
// Regels (zoals b8k-tik-niv1.js, keuring 16):
// - Het aantal goede keuzes wisselt (2 van 4, 2 van 5, 3 van 5). Foute keuzes zijn echte denkfouten.
// - De vraag noemt het aantal niet: de app zet er zelf "Tik er twee aan." achter.
// - De keuzes staan gemengd: de goede staan niet vooraan (keuring 16, 24-12; de app schudt tikwoorden niet).
// - Hooguit 12 woorden per zin (groep 5-6), ook in de keuzes en de uitleg.
// - De uitleg zegt ook waarom de foute keuzes fout zijn.
// - Geen tweelingen met bestaande vragen van niveau 1-6 (elk kernfeit gegrept in src/inhoud).

tikken('inspraak', `
3 | Waarover kan een leerlingenraad meepraten? | wat de juf thuis eet ; *een goed doel voor de kerstmarkt ; *een activiteit voor de sportdag ; *nieuwe spellen voor de pauze ; hoeveel de juf verdient | Leerlingen praten mee over dingen voor leerlingen. Het salaris regelt het schoolbestuur. Wat de juf thuis eet, is haar eigen zaak.
3 | Wat doe je goed voordat de klas stemt? | *de keuzes duidelijk uitleggen ; alleen de juf laten praten ; meteen stemmen zonder uitleg ; *iedereen laten zeggen wat ze vinden | Eerst uitleggen en praten, dan weet iedereen waarover de klas stemt. Zonder uitleg kies je maar wat.
4 | Hoe krijg je inspraak op school? | spullen van school kapotmaken ; *een gesprek vragen met de directeur ; de muur van de school bekladden ; *met een plan naar de leerlingenraad gaan ; *een brief schrijven aan de directeur | Met een brief, een plan of een gesprek word je gehoord. Bekladden en vernielen is strafbaar.
`);

tikken('bestuur', `
3 | Wat kan de gemeente doen bij een gevaarlijk kruispunt? | alle fietsen in de stad verbieden ; *een verkeersdrempel maken ; de school in de buurt sluiten ; *een zebrapad aanleggen | Een zebrapad en een drempel maken het veiliger. Een school sluiten of fietsen verbieden is veel te zwaar.
3 | Welke zijn provincies van Nederland? | Amsterdam ; *Limburg ; *Noord-Holland ; België ; *Friesland | Noord-Holland, Friesland en Limburg zijn provincies. Amsterdam is een stad. België is een ander land.
4 | Waarover beslist de gemeenteraad? | wie de nieuwe koning wordt ; welke wetten in heel Nederland gelden ; *waar een nieuwe woonwijk komt ; *hoeveel geld de bibliotheek krijgt | De gemeenteraad beslist over zaken in de gemeente. Wetten voor het land maakt het parlement. De koning wordt niet gekozen: zijn oudste kind volgt hem op.
`);

tikken('verkiezingen', `
3 | Voor welke besturen zijn er verkiezingen? | de koning ; *het waterschap ; *de gemeenteraad ; de burgemeester ; *de Tweede Kamer | Voor de Tweede Kamer, de gemeenteraad en het waterschap kun je stemmen. De koning wordt niet gekozen. De burgemeester wordt benoemd.
3 | Hoe probeert een partij stemmen te krijgen? | *haar plannen vertellen ; de stembus mee naar huis nemen ; *met mensen op straat praten ; de uitslag zelf bepalen ; *posters plakken | Een partij legt uit wat ze wil. De stembus hoort bij het stembureau. Niet bij een partij.
4 | Wat mag niet bij verkiezingen? | je mening over een partij geven ; *stiekem kijken wat een ander stemt ; *iemand dwingen om op jouw partij te stemmen ; op straat folders uitdelen | Stemmen is geheim en vrij. Meekijken en dwingen mag dus niet. Je mening geven en folders uitdelen op straat mag wel.
`);

tikken('regels', `
3 | Welke regels zie je vaak op een bord in het park? | *verboden te fietsen ; afval laten liggen op het gras ; *honden aan de lijn ; harde muziek is welkom ; vrij zwemmen in de vijver | Borden vragen om rust, veiligheid en een schoon park. Afval laten liggen en lawaai horen daar niet bij.
3 | Wanneer is een regel goed? | *iedereen begrijpt de regel ; niemand weet waarom de regel er is ; de straf is heel zwaar ; *de regel maakt het veiliger of eerlijker ; de regel geldt alleen voor kinderen die je niet mag | Een goede regel is duidelijk en heeft een doel. Een regel voor alleen sommige kinderen is oneerlijk. Een heel zware straf maakt een regel niet beter.
4 | Wat mag pas als je 18 bent? | met de bus reizen ; *alcohol kopen ; *alleen autorijden ; een fiets kopen ; *sigaretten kopen | Voor alcohol, sigaretten en alleen autorijden moet je 18 zijn. Met de bus reizen en een fiets kopen mag ook als kind.
`);

tikken('grondrechten', `
3 | Je bent het oneens met de regering. Wat mag je doen? | *een brief schrijven aan de minister ; een boze brief met dreigementen sturen ; een ruit ingooien ; *een mail sturen naar een Kamerlid | Je mag je mening laten horen. Dreigen en vernielen mag nooit, ook niet uit protest.
4 | Wat mag niet volgens artikel 1 van de Grondwet? | *iemand geen huis verhuren om zijn afkomst ; een prijs geven voor de mooiste tekening ; *iemand ontslaan om zijn geloof ; de sollicitant met het beste diploma kiezen | Artikel 1 verbiedt discriminatie. Kiezen om je diploma of je tekening is wel eerlijk.
`);

tikken('mensenrechten', `
3 | Welke plichten heb jij als kind? | geld verdienen voor het gezin ; de huur betalen ; *anderen geen pijn doen ; *je aan de regels houden | Ook kinderen houden zich aan regels. Geld verdienen en huur betalen is de taak van volwassenen.
3 | Wat hoort bij het recht om mee te praten? | *je mening geven over je school ; zelf beslissen dat je niet naar school gaat ; stemmen voor de Tweede Kamer ; zelf de wetten maken ; *gehoord worden als je ouders gaan scheiden | Kinderen mogen meepraten over hun leven. Wegblijven van school mag niet. Stemmen kan pas vanaf 18. Wetten maakt het parlement.
4 | Wat staat in de Universele Verklaring van de Rechten van de Mens? | iedereen krijgt een auto ; *iedereen mag zijn mening uiten ; *iedereen is gelijk voor de wet ; iedereen moet hetzelfde geloven ; *niemand mag gemarteld worden | De verklaring beschermt veiligheid, gelijkheid en vrijheid. Een auto staat er niet in. Geloof kies je zelf.
`);

tikken('recht', `
3 | Wat kan de politie voor je doen? | je kapotte fiets maken ; je huiswerk nakijken ; *helpen als je verdwaald bent ; *het verkeer regelen bij een ongeluk | De politie helpt en zorgt voor veiligheid. Huiswerk en fietsen maken horen niet bij haar werk.
3 | Wat is eerlijk in een rechtszaak? | de verdachte mag zijn verhaal niet vertellen ; *de verdachte mag zijn kant vertellen ; *er moet bewijs zijn ; de rechter gelooft altijd de politie | De verdachte mag zijn kant vertellen en er moet bewijs zijn. Anders kan een onschuldige straf krijgen.
4 | Wat mag de politie doen? | *een verdachte meenemen naar het bureau ; iemand zonder reden opsluiten ; *een boete geven ; zelf een straf van jaren bepalen | De politie houdt verdachten aan en geeft boetes. Een zware straf bepaalt alleen de rechter. Zonder reden opsluiten mag nooit.
`);

tikken('basiswaarden', `
3 | Wat hoort bij vrijheid? | door rood fietsen ; anderen pijn doen als je wilt ; *zelf je kleren kiezen ; *zelf je hobby kiezen | Je mag veel zelf kiezen. Maar je vrijheid stopt als je anderen schaadt of in gevaar brengt.
3 | Waarvoor ben jij zelf verantwoordelijk? | het weer van morgen ; *je eigen spullen ; *hoe je anderen behandelt ; *je huiswerk ; wat de buren eten | Voor je spullen, je werk en je gedrag zorg jij. Het weer en het eten van de buren bepaal je niet.
`);

tikken('normen', `
3 | Je logeert bij een vriend. Welke normen passen daarbij? | *je bedankt voor het eten ; je eet zonder te vragen de koelkast leeg ; *je ruimt je spullen op ; je gaat slapen wanneer jij wilt | Bij een ander thuis volg je hun regels. Zomaar eten pakken en zelf de bedtijd kiezen past niet.
3 | Welke normen passen bij de waarde gezondheid? | nooit buiten spelen ; *op tijd naar bed gaan ; *je handen wassen voor het eten ; elke dag snoep als ontbijt | Handen wassen en genoeg slapen houden je gezond. Snoep als ontbijt en altijd binnen zitten niet.
4 | Je bent op vakantie in een ander land. Welke gewoonten kunnen daar anders zijn? | dat je niet mag stelen ; dat je niemand mag slaan ; *hoe je iemand begroet ; *hoe laat je 's avonds eet ; *of je je schoenen uitdoet in een huis | Gewoonten verschillen per land. Niet slaan en niet stelen geldt bijna overal.
`);

tikken('dialoog', `
3 | Welke zinnen maken een ruzie erger? | Ik wil graag even praten. ; Wat vind jij ervan? ; *Jij bent stom! ; *Jij doet altijd alles fout! | Verwijten en schelden maken iemand boos. Rustig praten en vragen stellen helpen juist.
3 | Wat vraag je om de ander beter te begrijpen? | *Waarom vind jij dat? ; Waarom ben je zo dom? ; Mag ik nu weer praten? ; *Hoe zie jij het? | Met een open vraag hoor je wat de ander denkt. Schelden of alleen zelf praten helpt niet.
4 | Welke zinnen zijn een standpunt? | De school heeft twee verdiepingen. ; *Ik vind dat er meer fietspaden moeten komen. ; *Volgens mij moet de pauze langer. ; Het is vandaag dinsdag. | Een standpunt is wat je vindt over een onderwerp. Dinsdag en de verdiepingen zijn feiten.
`);

tikken('identiteit', `
3 | Je voelt je anders dan de groep. Wat helpt? | *gewoon jezelf blijven ; doen alsof je iemand anders bent ; de anderen gaan pesten ; *het vertellen aan iemand die je vertrouwt | Praten helpt, en anders zijn mag. Toneelspelen of pesten maakt het alleen moeilijker.
3 | Wat kan bij je familiegeschiedenis horen? | je huiswerk van vandaag ; *oude foto's en verhalen ; *de taal van je familie ; je lievelingsgame ; *waar je opa en oma vandaan komen | Familiegeschiedenis gaat over je familie van vroeger. Een game en huiswerk horen bij nu.
4 | Wie kan een goed rolmodel zijn? | iemand die steelt om rijk te worden ; *een trainer die eerlijk is ; een influencer die anderen uitlacht ; *een buurvrouw die anderen helpt | Een rolmodel laat goed gedrag zien. Uitlachen en stelen zijn geen voorbeeld om te volgen.
`);

tikken('diversiteit', `
3 | Wat is waar over gezinnen? | een gezin woont altijd in één huis ; elk gezin heeft precies twee kinderen ; *sommige kinderen wonen bij één ouder ; *er zijn gezinnen met twee vaders | Gezinnen zien er heel verschillend uit. Er is geen vast aantal kinderen of huizen.
3 | Wat helpt iemand met een beperking om mee te doen? | *grote letters in een boek ; *ondertiteling bij een filmpje ; snel en zacht praten ; *gebarentaal ; de plaatjes weghalen | Zo kan iedereen volgen wat er gebeurt. Snel praten en plaatjes weghalen maken het juist moeilijker.
4 | Welke uitspraken passen bij gelijkwaardigheid? | Alleen jongens mogen keepen. ; *Jouw taal is net zo mooi als de mijne. ; Jij hoort hier niet bij. ; *Ieder gezin is anders, en dat is goed. | Gelijkwaardig betekent: iedereen telt even zwaar. Mensen buitensluiten past daar niet bij.
`);

tikken('levensbeschouwing', `
3 | Wat doen veel gelovige mensen? | *bidden ; *samen naar een gebedshuis gaan ; nooit over geloof praten ; altijd hetzelfde eten als de buren ; *feestdagen vieren | Bidden, samenkomen en feest vieren horen bij veel geloven. Eten zoals de buren heeft niets met geloof te maken.
4 | Wat hebben veel geloven gemeen? | *ze geven regels voor een goed leven ; ze willen dat iedereen hetzelfde gelooft ; *ze hebben feestdagen ; ze verbieden muziek ; *ze hebben een gebedshuis | Veel geloven hebben feesten, gebedshuizen en leefregels. Muziek is bijna overal welkom. In Nederland kies je zelf je geloof.
`);

tikken('discriminatie', `
3 | Welke zinnen zijn vooroordelen? | *Oude mensen snappen niets van computers. ; Tim houdt van voetbal en van tekenen. ; *Kinderen uit de stad zijn brutaal. ; Sara heeft een rode jas van haar oma. | Een vooroordeel zegt iets over een hele groep. Over Tim en Sara staat gewoon een feit.
3 | Iemand scheldt een ander uit. Wat kun je zeggen? | Daar heb ik niks mee te maken. ; *Kom maar bij ons staan. ; Haha, goeie! ; *Stop, dat doet pijn. | Zeg er iets van en steun het kind. Meelachen of wegkijken laat het kind alleen.
4 | Wat kan pesten met een kind doen? | het krijgt meer vrienden ; *het wil niet meer naar school ; *het slaapt slecht ; het wordt er vrolijk van | Pesten doet pijn, ook van binnen. Niemand wordt er vrolijker van of krijgt er vrienden door.
`);

tikken('meedoen', `
3 | Hoe kun je geld inzamelen voor een goed doel? | *koekjes bakken en verkopen ; geld uit de klassenpot pakken ; *oude spullen verkopen op een kraam ; mensen dwingen om te betalen | Zelf iets maken of verkopen is een goede manier. Pakken of dwingen mag niet.
3 | Wat doen vrijwilligers bij een sportclub? | *de lijnen op het veld zetten ; *een team trainen ; de tegenstander dwarszitten ; *helpen in de kantine ; geld verdienen als profvoetballer | Vrijwilligers helpen de club zonder loon. Een prof krijgt betaald. Dwarszitten helpt niemand.
4 | Wat kun je doen als vrijwilliger bij de dierenopvang? | een dier meenemen naar huis zonder te vragen ; *honden uitlaten ; zelf dieren verkopen ; *hokken schoonmaken | Vrijwilligers zorgen voor de dieren. Verkopen of zomaar meenemen mag niet: de opvang zoekt een goed huis.
`);

tikken('duurzaam', `
3 | Wat kost veel stroom? | een horloge ; een rekenmachine op zonne-energie ; *een wasdroger ; *een elektrische kachel | Een droger en een kachel maken warmte. Dat kost veel stroom. Een horloge en zo'n rekenmachine heel weinig.
3 | Wat helpt tegen plastic in zee? | *een eigen tas meenemen naar de winkel ; plastic in de sloot gooien ; ballonnen oplaten op een feest ; *zwerfafval opruimen op het strand | Minder plastic gebruiken en opruimen helpt. Ballonnen en plastic komen vaak in het water terecht.
4 | Wat zijn gevolgen van klimaatverandering? | de zon wordt kleiner ; *ijs op de polen smelt ; de aarde draait sneller ; *er zijn vaker hittegolven | Door opwarming smelt ijs en wordt het vaker heet. De zon en het draaien van de aarde veranderen er niet door.
`);

tikken('geld', `
3 | Wat helpt om niet te veel uit te geven? | meteen al je zakgeld uitgeven ; *een lijstje maken voor je gaat winkelen ; alles kopen wat in de reclame komt ; *prijzen vergelijken | Met een lijstje en vergelijken koop je wat je nodig hebt. Reclame volgen kost veel geld.
4 | Waarvoor betaal je vaak een abonnement? | een kaartje om één keer te zwemmen ; *een streamingdienst voor films ; *een tijdschrift ; een broodje bij de bakker | Een abonnement betaal je elke maand of elk jaar. Een broodje en één kaartje koop je los.
`);

tikken('nieuws', `
3 | Welke zinnen zijn feiten? | De bus is lelijk. ; *De bus komt om acht uur. ; De bibliotheek is de saaiste plek van de stad. ; *De bibliotheek is op zondag dicht. | Een feit kun je nagaan. Saai en lelijk zijn meningen: dat vindt iemand.
3 | Wat staat in een goed nieuwsbericht? | wat de schrijver het mooiste vindt ; *wanneer het gebeurde ; *waar het gebeurde ; *wat er gebeurd is ; een verzonnen grap | Nieuws vertelt wat, waar en wanneer. Een mening of een verzonnen grap hoort er niet in.
4 | Wat staat er vaak in een krant? | *sportuitslagen ; jouw rapportcijfers ; *nieuws uit het buitenland ; berichten uit je dagboek ; *het weerbericht | Een krant brengt nieuws voor veel mensen. Je rapport en je dagboek zijn privé.
`);

tikken('online', `
3 | Hoe ben je aardig in een groepsapp? | *nadenken voor je iets stuurt ; midden in de nacht veel berichtjes sturen ; nare foto's van anderen doorsturen ; *niemand uit de groep zetten om te pesten | Denk aan de anderen in de groep. Nare foto's en nachtelijke berichtjes doen anderen pijn of storen.
3 | Wat is slim met je tablet of computer? | je wachtwoord op een briefje op de tablet plakken ; je pincode aan iedereen vertellen ; *uitloggen op een computer van school ; *updates installeren als dat gevraagd wordt | Uitloggen en updates beschermen je account. Een wachtwoord op een briefje of een gedeelde pincode niet.
4 | Welke afspraken over schermtijd zijn slim? | de hele nacht gamen ; tijdens het eten filmpjes kijken ; *eerst huiswerk, dan gamen ; *geen scherm vlak voor het slapen | Zo slaap je goed en is er tijd voor andere dingen. Gamen in de nacht en filmpjes aan tafel niet.
`);

tikken('beinvloeding', `
3 | Hoe herken je reclame op internet? | *er staat 'gesponsord' bij ; een nieuwsbericht van het Jeugdjournaal ; *er is een knop 'koop nu' ; een filmpje van je opa | Gesponsord en een koopknop wijzen op reclame. Het Jeugdjournaal en je opa willen niets verkopen.
3 | Waar zie je vaak reclame? | in je eigen dagboek ; *voor een filmpje op internet ; in je rekenboek ; *op een bord langs de weg ; *in een tijdschrift | Reclame staat waar veel mensen kijken. In je dagboek en je rekenboek staat geen reclame.
4 | Wat kan een app over jou leren? | wat je droomt ; *hoe lang je naar iets kijkt ; *welke filmpjes je leuk vindt ; wat je denkt als je niets doet | Een app houdt bij wat je doet. Dromen en gedachten kan een app niet zien.
`);

tikken('desinfo', `
3 | Welke koppen willen vooral dat je klikt? | *Je gelooft nooit wat hier gebeurt! ; Gemeente opent nieuwe bibliotheek ; *Deze truc kent nog niemand!!! ; Morgen regen in het oosten | Overdreven koppen willen dat je klikt. Een gewone kop zegt gewoon wat er is.
`);
