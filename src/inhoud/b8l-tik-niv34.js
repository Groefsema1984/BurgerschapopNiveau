// ===== Burgerschap op Niveau · extra tikvragen niveau 3-4 (groep 5-6) =====
// Verzoek thread 20 (24-12): op niveau 3 en 4 had elk thema-leerdoel maar één tikvraag.
// In een lange doortoets raakte de andere vorm dan op en kwamen er drie meerkeuzevragen achter elkaar.
// Regels (zoals b8k-tik-niv1.js, keuring 16):
// - Het aantal goede keuzes wisselt (2 van 4, 2 van 5, 3 van 5). Foute keuzes zijn echte denkfouten.
// - De vraag noemt het aantal niet: de app zet er zelf "Tik er twee aan." achter.
// - Hooguit 12 woorden per zin (groep 5-6), ook in de keuzes en de uitleg.
// - De uitleg zegt ook waarom de foute keuzes fout zijn.
// - Geen tweelingen met bestaande vragen van niveau 1-6 (elk kernfeit gegrept in src/inhoud).

tikken('inspraak', `
3 | Waarover kan een leerlingenraad meepraten? | *een activiteit voor de sportdag ; *nieuwe spellen voor de pauze ; *een goed doel voor de kerstmarkt ; het salaris van de juf ; wie de nieuwe directeur wordt | Leerlingen praten mee over dingen voor leerlingen. Salaris en directeur kiezen doet het schoolbestuur.
3 | Wat doe je goed voordat de klas stemt? | *de keuzes duidelijk uitleggen ; *iedereen laten zeggen wat hij vindt ; meteen stemmen zonder uitleg ; alleen de juf laten praten | Eerst uitleggen en praten, dan weet iedereen waarover hij stemt. Zonder uitleg kies je maar wat.
4 | Hoe krijg je inspraak op school? | *een brief schrijven aan de directeur ; *met een plan naar de leerlingenraad gaan ; *een gesprek vragen met de directeur ; de muur van de school bekladden ; spullen van school kapotmaken | Met een brief, een plan of een gesprek word je gehoord. Bekladden en vernielen is strafbaar.
`);

tikken('bestuur', `
3 | Wat kan de gemeente doen bij een gevaarlijk kruispunt? | *een zebrapad aanleggen ; *een verkeersdrempel maken ; de school in de buurt sluiten ; alle fietsen in de stad verbieden | Een zebrapad en een drempel maken het veiliger. Een school sluiten of fietsen verbieden is veel te zwaar.
3 | Welke zijn provincies van Nederland? | *Noord-Holland ; *Friesland ; *Limburg ; Amsterdam ; België | Noord-Holland, Friesland en Limburg zijn provincies. Amsterdam is een stad. België is een ander land.
4 | Waarover beslist de gemeenteraad? | *waar een nieuwe woonwijk komt ; *hoeveel geld de bibliotheek krijgt ; wie de nieuwe koning wordt ; welke wetten in heel Nederland gelden | De gemeenteraad beslist over zaken in de gemeente. Wetten voor het land maakt het parlement. De koning kiest niemand.
`);

tikken('verkiezingen', `
3 | Voor welke besturen zijn er verkiezingen? | *de Tweede Kamer ; *de gemeenteraad ; *het waterschap ; de koning ; de burgemeester | Voor de Tweede Kamer, de gemeenteraad en het waterschap kun je stemmen. De koning wordt niet gekozen. De burgemeester wordt benoemd.
3 | Hoe probeert een partij stemmen te krijgen? | *haar plannen vertellen ; *met mensen op straat praten ; *posters plakken ; zelf stembiljetten invullen ; mensen geld geven voor hun stem | Een partij legt uit wat ze wil. Stembiljetten invullen of stemmen kopen is fraude.
4 | Wat mag niet bij verkiezingen? | *stemmen kopen met geld ; *het stembiljet van een ander invullen ; je mening over een partij geven ; folders van een partij uitdelen | Stemmen kopen en voor een ander invullen is fraude. Je mening geven en folders uitdelen mag gewoon.
`);

tikken('regels', `
3 | Welke regels zie je vaak op een bord in het park? | *honden aan de lijn ; *verboden te fietsen ; vrij zwemmen in de vijver ; afval laten liggen op het gras ; harde muziek is welkom | Borden vragen om rust, veiligheid en een schoon park. Afval laten liggen en lawaai horen daar niet bij.
3 | Wanneer is een regel goed? | *iedereen begrijpt de regel ; *de regel maakt het veiliger of eerlijker ; de regel geldt alleen voor kinderen die je niet mag ; niemand weet waarom de regel er is ; de straf is heel zwaar | Een goede regel is duidelijk en heeft een doel. Een regel voor alleen sommige kinderen is oneerlijk.
4 | Wat mag pas als je 18 bent? | *alcohol kopen ; *sigaretten kopen ; *zelf autorijden ; met de bus reizen ; een fiets kopen | Voor alcohol, sigaretten en autorijden moet je 18 zijn. Bus en fiets mogen ook kinderen.
`);

tikken('grondrechten', `
3 | Je bent het oneens met de regering. Wat mag je doen? | *een mail sturen naar een Kamerlid ; *een brief schrijven aan de minister ; iemand bedreigen ; een ruit ingooien | Je mag je mening laten horen. Bedreigen en vernielen mag nooit, ook niet uit protest.
4 | Wat mag niet volgens artikel 1 van de Grondwet? | *iemand geen huis verhuren om zijn afkomst ; *iemand ontslaan om zijn geloof ; de sollicitant met het beste diploma kiezen ; een prijs geven voor de mooiste tekening | Artikel 1 verbiedt discriminatie. Kiezen om je diploma of je tekening is wel eerlijk.
`);

tikken('mensenrechten', `
3 | Welke plichten heb jij als kind? | *anderen geen pijn doen ; *je aan de regels houden ; geld verdienen voor het gezin ; de huur betalen | Ook kinderen houden zich aan regels. Geld verdienen en huur betalen is de taak van volwassenen.
3 | Wat hoort bij het recht om mee te praten? | *je mening geven over je school ; *gehoord worden als je ouders gaan scheiden ; zelf beslissen dat je niet naar school gaat ; stemmen voor de Tweede Kamer ; zelf de wetten maken | Kinderen mogen meepraten over hun leven. Wegblijven van school mag niet. Stemmen kan pas vanaf 18.
4 | Wat staat in de Universele Verklaring van de Rechten van de Mens? | *niemand mag gemarteld worden ; *iedereen is gelijk voor de wet ; *iedereen mag zijn mening uiten ; iedereen krijgt een auto ; iedereen moet hetzelfde geloven | De verklaring beschermt veiligheid, gelijkheid en vrijheid. Een auto staat er niet in. Geloof kies je zelf.
`);

tikken('recht', `
3 | Wat kan de politie voor je doen? | *helpen als je verdwaald bent ; *het verkeer regelen bij een ongeluk ; je huiswerk nakijken ; je kapotte fiets maken | De politie helpt en zorgt voor veiligheid. Huiswerk en fietsen maken horen niet bij haar werk.
3 | Wat is eerlijk in een rechtszaak? | *de verdachte mag zijn verhaal doen ; *er moet bewijs zijn ; de rechter gelooft altijd de politie ; de verdachte mag niets zeggen | Iedereen mag zijn kant vertellen en er moet bewijs zijn. Anders kan een onschuldige straf krijgen.
4 | Wat mag de politie doen? | *een verdachte meenemen naar het bureau ; *een boete geven ; zelf een straf van jaren bepalen ; iemand zonder reden opsluiten | De politie houdt verdachten aan en geeft boetes. Een zware straf bepaalt alleen de rechter.
`);

tikken('basiswaarden', `
3 | Wat hoort bij vrijheid? | *zelf je kleren kiezen ; *zelf je hobby kiezen ; anderen pijn doen als je wilt ; door rood fietsen | Je mag veel zelf kiezen. Maar je vrijheid stopt als je anderen schaadt of in gevaar brengt.
3 | Waarvoor ben jij zelf verantwoordelijk? | *je eigen spullen ; *je huiswerk ; *hoe je anderen behandelt ; het weer van morgen ; wat de buren eten | Voor je spullen, je werk en je gedrag zorg jij. Het weer en het eten van de buren bepaal je niet.
`);

tikken('normen', `
3 | Je logeert bij een vriend. Welke normen passen daarbij? | *je bedankt voor het eten ; *je ruimt je spullen op ; je eet zonder te vragen de koelkast leeg ; je gaat slapen wanneer jij wilt | Bij een ander thuis volg je hun regels. Zomaar eten pakken en zelf de bedtijd kiezen past niet.
3 | Welke normen passen bij de waarde gezondheid? | *je handen wassen voor het eten ; *op tijd naar bed gaan ; elke dag snoep als ontbijt ; nooit buiten spelen | Handen wassen en genoeg slapen houden je gezond. Snoep als ontbijt en altijd binnen zitten niet.
4 | Wat kan per land anders zijn? | *hoe je iemand begroet ; *hoe laat je 's avonds eet ; *of je met je handen eet ; dat je niemand mag slaan ; dat je niet mag stelen | Gewoonten verschillen per land. Niet slaan en niet stelen geldt bijna overal.
`);

tikken('dialoog', `
3 | Welke zinnen maken een ruzie erger? | *Jij doet altijd alles fout! ; *Jij bent stom! ; Ik wil graag even praten. ; Wat vind jij ervan? | Verwijten en schelden maken iemand boos. Rustig praten en vragen stellen helpen juist.
3 | Wat vraag je om de ander beter te begrijpen? | *Waarom vind jij dat? ; *Hoe zie jij het? ; Waarom ben je zo dom? ; Mag ik nu weer praten? | Met een open vraag hoor je wat de ander denkt. Schelden of alleen zelf praten helpt niet.
4 | Welke zinnen zijn een standpunt? | *Ik vind dat er meer fietspaden moeten komen. ; *Volgens mij moet de pauze langer. ; Het is vandaag dinsdag. ; De school heeft twee verdiepingen. | Een standpunt is wat je vindt over een onderwerp. Dinsdag en de verdiepingen zijn feiten.
`);

tikken('identiteit', `
3 | Je voelt je anders dan de groep. Wat helpt? | *het vertellen aan iemand die je vertrouwt ; *gewoon jezelf blijven ; doen alsof je iemand anders bent ; de anderen gaan pesten | Praten helpt, en anders zijn mag. Toneelspelen of pesten maakt het alleen moeilijker.
3 | Wat kan bij je familiegeschiedenis horen? | *waar je opa en oma vandaan komen ; *de taal van je familie ; *oude foto's en verhalen ; je lievelingsgame ; je huiswerk van vandaag | Familiegeschiedenis gaat over je familie van vroeger. Een game en huiswerk horen bij nu.
4 | Wie kan een goed rolmodel zijn? | *een trainer die eerlijk is ; *een buurvrouw die anderen helpt ; een influencer die anderen uitlacht ; iemand die steelt om rijk te worden | Een rolmodel laat goed gedrag zien. Uitlachen en stelen zijn geen voorbeeld om te volgen.
`);

tikken('diversiteit', `
3 | Wat is waar over gezinnen? | *er zijn gezinnen met twee vaders ; *sommige kinderen wonen bij één ouder ; elk gezin heeft precies twee kinderen ; een gezin woont altijd in één huis | Gezinnen zien er heel verschillend uit. Er is geen vast aantal kinderen of huizen.
3 | Wat helpt iemand met een beperking om mee te doen? | *gebarentaal ; *ondertiteling bij een filmpje ; *grote letters in een boek ; snel en zacht praten ; de plaatjes weghalen | Zo kan iedereen volgen wat er gebeurt. Snel praten en plaatjes weghalen maken het juist moeilijker.
4 | Welke uitspraken zijn gelijkwaardig? | *Ieder gezin is anders, en dat is goed. ; *Jouw taal is net zo mooi als de mijne. ; Alleen jongens mogen keepen. ; Jij hoort hier niet bij. | Gelijkwaardig betekent: iedereen telt even zwaar. Mensen buitensluiten past daar niet bij.
`);

tikken('levensbeschouwing', `
3 | Wat doen veel gelovige mensen? | *bidden ; *samen naar een gebedshuis gaan ; *feestdagen vieren ; altijd hetzelfde eten als de buren ; nooit over geloof praten | Bidden, samenkomen en feest vieren horen bij veel geloven. Eten zoals de buren heeft niets met geloof te maken.
4 | Wat hebben veel geloven gemeen? | *ze hebben feestdagen ; *ze hebben een gebedshuis ; *ze geven regels voor een goed leven ; ze verbieden muziek ; ze willen dat iedereen hetzelfde gelooft | Veel geloven hebben feesten, gebedshuizen en leefregels. Muziek is bijna overal welkom. In Nederland kies je zelf je geloof.
`);

tikken('discriminatie', `
3 | Welke zinnen zijn vooroordelen? | *Oude mensen snappen niets van computers. ; *Kinderen uit de stad zijn brutaal. ; Tim houdt van voetbal. ; Sara heeft een rode jas. | Een vooroordeel zegt iets over een hele groep. Over Tim en Sara staat gewoon een feit.
3 | Iemand scheldt een ander uit. Wat kun je zeggen? | *Stop, dat doet pijn. ; *Kom maar bij ons staan. ; Haha, goeie! ; Daar heb ik niks mee te maken. | Zeg er iets van en steun het kind. Meelachen of wegkijken laat het kind alleen.
4 | Wat kan pesten met een kind doen? | *het slaapt slecht ; *het wil niet meer naar school ; het krijgt meer vrienden ; het wordt er vrolijk van | Pesten doet pijn, ook van binnen. Niemand wordt er vrolijker van of krijgt er vrienden door.
`);

tikken('meedoen', `
3 | Hoe kun je geld inzamelen voor een goed doel? | *koekjes bakken en verkopen ; *oude spullen verkopen op een kraam ; geld uit de klassenpot pakken ; mensen dwingen om te betalen | Zelf iets maken of verkopen is een goede manier. Pakken of dwingen mag niet.
3 | Wat doen vrijwilligers bij een sportclub? | *de kantine runnen ; *een team trainen ; *de lijnen op het veld zetten ; de tegenstander dwarszitten ; geld verdienen als profvoetballer | Vrijwilligers helpen de club zonder loon. Een prof krijgt betaald. Dwarszitten helpt niemand.
4 | Wat kun je doen als vrijwilliger bij de dierenopvang? | *honden uitlaten ; *hokken schoonmaken ; zelf dieren verkopen ; een dier meenemen naar huis zonder te vragen | Vrijwilligers zorgen voor de dieren. Verkopen of zomaar meenemen mag niet: de opvang zoekt een goed huis.
`);

tikken('duurzaam', `
3 | Wat kost veel stroom? | *een wasdroger ; *een elektrische kachel ; een horloge ; een rekenmachine op zonne-energie | Een droger en een kachel maken warmte. Dat kost veel stroom. Een horloge en zo'n rekenmachine heel weinig.
3 | Wat helpt tegen plastic in zee? | *een eigen tas meenemen naar de winkel ; *zwerfafval opruimen op het strand ; ballonnen oplaten op een feest ; plastic in de sloot gooien | Minder plastic gebruiken en opruimen helpt. Ballonnen en plastic komen vaak in het water terecht.
4 | Wat zijn gevolgen van klimaatverandering? | *ijs op de polen smelt ; *er zijn vaker hittegolven ; de zon wordt kleiner ; de aarde draait sneller | Door opwarming smelt ijs en wordt het vaker heet. De zon en het draaien van de aarde veranderen er niet door.
`);

tikken('geld', `
3 | Wat helpt om niet te veel uit te geven? | *een lijstje maken voor je gaat winkelen ; *prijzen vergelijken ; alles kopen wat in de reclame komt ; meteen al je zakgeld uitgeven | Met een lijstje en vergelijken koop je wat je nodig hebt. Reclame volgen kost veel geld.
4 | Waarvoor betaal je vaak een abonnement? | *een sportclub ; *een streamingdienst voor films ; een broodje bij de bakker ; een kaartje om één keer te zwemmen | Een abonnement betaal je elke maand of elk jaar. Een broodje en één kaartje koop je los.
`);

tikken('nieuws', `
3 | Welke zinnen zijn feiten? | *De bibliotheek is op zondag dicht. ; *De bus komt om acht uur. ; De bibliotheek is saai. ; De bus is lelijk. | Een feit kun je nagaan. Saai en lelijk zijn meningen: dat vindt iemand.
3 | Wat staat in een goed nieuwsbericht? | *wat er gebeurd is ; *waar het gebeurde ; *wanneer het gebeurde ; wat de schrijver het mooiste vindt ; een verzonnen grap | Nieuws vertelt wat, waar en wanneer. Een mening of een verzonnen grap hoort er niet in.
4 | Wat staat er vaak in een krant? | *nieuws uit het buitenland ; *sportuitslagen ; *het weerbericht ; jouw rapportcijfers ; berichten uit je dagboek | Een krant brengt nieuws voor veel mensen. Je rapport en je dagboek zijn privé.
`);

tikken('online', `
3 | Hoe ben je aardig in een groepsapp? | *niemand uit de groep zetten om te pesten ; *nadenken voor je iets stuurt ; nare foto's van anderen doorsturen ; midden in de nacht veel berichtjes sturen | Denk aan de anderen in de groep. Nare foto's en nachtelijke berichtjes doen anderen pijn of storen.
3 | Wat is slim met je tablet of computer? | *uitloggen op een computer van school ; *updates installeren als dat gevraagd wordt ; je wachtwoord op een briefje op de tablet plakken ; je pincode aan iedereen vertellen | Uitloggen en updates beschermen je account. Een wachtwoord op een briefje of een gedeelde pincode niet.
4 | Welke afspraken over schermtijd zijn slim? | *geen scherm vlak voor het slapen ; *eerst huiswerk, dan gamen ; de hele nacht gamen ; tijdens het eten filmpjes kijken | Zo slaap je goed en is er tijd voor andere dingen. Gamen in de nacht en filmpjes aan tafel niet.
`);

tikken('beinvloeding', `
3 | Hoe herken je reclame op internet? | *er staat 'gesponsord' bij ; *er is een knop 'koop nu' ; een nieuwsbericht van het Jeugdjournaal ; een filmpje van je opa | Gesponsord en een koopknop wijzen op reclame. Het Jeugdjournaal en je opa willen niets verkopen.
3 | Waar zie je vaak reclame? | *op een bord langs de weg ; *in een tijdschrift ; *voor een filmpje op internet ; in je eigen dagboek ; in je rekenboek | Reclame staat waar veel mensen kijken. In je dagboek en je rekenboek staat geen reclame.
4 | Wat kan een app over jou leren? | *welke filmpjes je leuk vindt ; *hoe lang je naar iets kijkt ; wat je droomt ; wat je denkt als je niets doet | Een app houdt bij wat je doet. Dromen en gedachten kan een app niet zien.
`);

tikken('desinfo', `
3 | Welke koppen willen vooral dat je klikt? | *Je gelooft nooit wat hier gebeurt! ; *Deze truc kent nog niemand!!! ; Gemeente opent nieuwe bibliotheek ; Morgen regen in het oosten | Overdreven koppen willen dat je klikt. Een gewone kop zegt gewoon wat er is.
`);
