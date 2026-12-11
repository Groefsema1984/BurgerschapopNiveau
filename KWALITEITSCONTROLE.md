# Kwaliteitscontrole uitbreiding burgerschap (december 2026)

Na elke bouwstap is het werk getoetst aan drie dingen:

1. **De eisen van de regering**: de wettelijke burgerschapsopdracht (WPO art. 8 lid 3, WVO art. 2.7), de kerndoelen burgerschap
   (SLO, juli 2025; van kracht 1 augustus 2027) en de Kamerbrief van staatssecretaris Tielen van 29 juni 2026 (Kamerstuk 31293, nr. 878):
   jongeren moeten de spelregels van de democratie kennen, ze doorleven en zich erbij betrokken voelen.
2. **Het toezicht van de inspectie**: standaard OP0 Basisvaardigheden. Burgerschapsonderwijs moet *doelgericht*, *samenhangend* en
   *herkenbaar in de praktijk* zijn, met aandacht voor schoolcultuur (de school als oefenplaats) en zicht op wat leerlingen leren.
   De meeste herstelopdrachten in de Staat van het Onderwijs 2026 gingen over deze drie punten.
3. **De eigen kwaliteitseisen** uit KWALITEIT.md: één goed antwoord, feiten gecontroleerd in een primaire bron, taalcheck zonder nieuwe
   meldingen, leesniveau passend, nooit meer dan twee keer meerkeuze achter elkaar, anoniem door ontwerp, neutraal bij open vragen.

Elke stap hieronder noemt wat er gebouwd is, hoe het is gecontroleerd en wat de uitkomst is.

## Stap 1 · Lokaal profiel: de eigen gemeente

**Gebouwd.** De school kiest haar plaats (bijvoorbeeld Limmen, gemeente Castricum). Daarna krijgt elke klassenopdracht een lokale versie
(30 sjablonen: vijf taken maal zes leeftijdsbanden), geeft de oefenlink de plaats mee en kunnen leerlingen oefenen met *Mijn gemeente*
(22 vragen van groep 3 tot en met 6 vwo, meerkeuze en aantikken afgewisseld).

| Eis | Toets | Uitkomst |
| --- | --- | --- |
| Kerndoel po 21A en vo 20A: de eigen gemeente, bestuur en verkiezingen | Vragen over burgemeester, raad, college, coalitie, provincie, waterschap, bezwaar | Voldoet |
| Kerndoel po 21B en vo 20B: bijdragen aan de eigen omgeving | Taak D per leeftijd: actie in de buurt, waterschap, vrijwilligers, burgerinitiatief | Voldoet |
| Inspectie: herkenbaar in de praktijk | De opdrachten gaan over echte plekken en mensen in de eigen gemeente | Voldoet |
| Inspectie: samenhangend | Lokale versie hoort bij dezelfde lesbrief, dezelfde taak en hetzelfde niveau als de landelijke | Voldoet |
| Feiten kloppen | Castricum gecontroleerd op 10-12-2026 bij [overheid.nl](https://organisaties.overheid.nl/35518/Gemeente_Castricum) en Rodi: 25 zetels, Lokaal Vitaal 7, coalitie LV, VVD en D66 (14 zetels) | Voldoet. controleer.js telt de zetels na en weigert verouderde feiten (na 183 dagen) |
| Neutraal | Geen oordeel over partijen; vragen over partijen zijn feitelijk (zetels, coalitie) | Voldoet |
| Anoniem | De plaats staat alleen in localStorage (`bon_gemeente`), niet bij een leerling en niet op de server | Voldoet, getest in tools/lokaaltest.js |
| Afwisseling vormen | Nooit drie keer meerkeuze achter elkaar | Voldoet, getest |
| Taal | Taalcheck 0 nieuwe meldingen (één melding verbeterd: "Een paar vragen staan" werd "Sommige vragen staan") | Voldoet |

**Beperking.** Er is nu één gemeente (Castricum, met Castricum, Limmen, Akersloot en Bakkum). Andere gemeenten komen erbij zodra een school
daar begint; per gemeente kost dat een kwartier controleren in de primaire bronnen.

## Stap 2 · Kerndoelenkaart

**Gebouwd.** Een kaart per schoolsoort (basisschool, onderbouw, maatschappijleer) met per kerndoel en per niveau het aantal thema's in de
app en het aantal klassenopdrachten (gegeven/beschikbaar). De leerkracht vinkt in een lesbrief aan dat hij gegeven is. De kaart is te printen.

| Eis | Toets | Uitkomst |
| --- | --- | --- |
| Inspectie: doelgericht | Elk kerndoel staat met naam en omschrijving op de kaart; elke lesbrief noemt zijn kerndoelen | Voldoet |
| Inspectie: samenhangend | Per kerndoel is de lijn over de leerjaren te zien, in app en klas samen | Voldoet |
| Inspectie: zicht op aanbod | Printbaar overzicht met datum, voor het gesprek met de inspectie | Voldoet |
| Kerndoelen volledig gedekt | controleer.js eist dat elk kerndoel in zijn schoolsoort zowel een app-thema als een klassenopdracht heeft | Voldoet: alle 16 rijen (6 po, 6 vo, 4 maatschappijleer) gedekt |
| Anoniem | Alleen lesbrief-ids met een datum in localStorage (`bon_gegeven`), geen namen | Voldoet, getest in tools/lesbrieventest.js |
| Eerlijke claim | De kaart toont het *aanbod* en wat de leerkracht gaf, niet wat leerlingen beheersen; dat staat in de uitleg | Voldoet |
| Taal | Taalcheck 0 nieuwe meldingen | Voldoet |

**Let op.** De maatschappijleer-domeinen B tot en met E combineren het programma van 2007 en de concepten (vmbo 2024, havo 2026), omdat de
thema's naar beide verwijzen. De namen op de kaart zeggen dat ook.

## Stap 3 · Thuisvraag en "vast of open" bij elke klassenopdracht

**Gebouwd.** Elke lesbrief (60) heeft een eigen thuisvraag. De leerling ziet die ook na de terugblik in de app. Bij het klassengesprek staat
per burgerschapstaak wat vaststaat (de basiswaarden van de rechtsstaat) en wat een open vraag is, waarbij de leerkracht neutraal blijft.

| Eis | Toets | Uitkomst |
| --- | --- | --- |
| Wetenschap: ouders betrekken | Kids Voting-onderzoek (Donbavand en Hoskins, 2021): thuis praten over democratie vergroot later meedoen | Voldoet: 60 thuisvragen |
| Wetenschap: open klasklimaat en neutraliteit | Hess en McAvoy (2015): onderscheid tussen vaste waarden en open vragen | Voldoet: vast/open bij elke taak |
| Regering: basiswaarden vrijheid, gelijkwaardigheid, solidariteit | De vaste punten noemen gelijkwaardigheid, artikel 1, onafhankelijke rechter, rechten van minderheden | Voldoet |
| Inspectie en Eerste Kamer: geen ideologische sturing | Open vragen zijn expliciet open; geen standpunt van de app | Voldoet |
| Privacy van het gezin | Thuisvragen zijn vrijwillig; controleer.js weigert een thuisvraag die naar stemgedrag vraagt; vraag 5a zegt er zelfs bij dat ouders hun stem niet hoeven te vertellen | Voldoet |
| Leesniveau | Thuisvragen niveau 1-2 in korte zinnen voor ouder en kind samen | Voldoet |
| Taal | Taalcheck: één melding ("w-vragen") nagekeken, juist volgens de Woordenlijst, op de akkoordlijst | Voldoet |

## Stap 4 · Vaardighedenkaart en koppeling met de terugblik

**Gebouwd.** Onder elke lesbrief beoordeelt de leerkracht na de les de klas als geheel op de punten van de kijkwijzer (nog niet, deels,
goed) en tikt aan hoeveel leerlingen in de terugblik het doel gehaald vonden. De app geeft dan een advies voor de volgende les: herhalen
met de makkelijkere variant of de lesbrief van een niveau lager, verder op dit niveau, of door naar het volgende niveau. Op de
kerndoelenkaart staat de vaardighedenkaart van de klas per burgerschapstaak.

| Eis | Toets | Uitkomst |
| --- | --- | --- |
| Regering en wetsevaluatie: monitoring van opbrengsten staat "in de kinderschoenen" | Na elke klassenopdracht een beoordeling van de vaardigheden, opgeteld per taak | Voldoet |
| Inspectie: zicht op ontwikkeling | Kaart per burgerschapstaak (democratisch handelen, verschillen, conflicten, verantwoordelijkheid, media) | Voldoet |
| Wetenschap: niet alleen zelfrapportage (Nieuwelink, 2026) | De leerkracht beoordeelt wat hij ziet (kijkwijzer); de terugblik van leerlingen telt als aparte rij | Voldoet |
| Anoniem | Alleen lesbrief-id, tijd en scores 0-2 op het apparaat (`bon_klaskaart`); nooit per kind | Voldoet, getest |
| Geen extra toetsdruk | Leerlingen doen niets extra; de leerkracht tikt in een minuut | Voldoet |
| Bruikbaar advies | Advies verwijst naar een bestaande lesbrief en naar de differentiatie (makkelijker of moeilijker) | Voldoet, getest voor laag en hoog |
| Taal | Taalcheck 0 nieuwe meldingen | Voldoet |

**Beperking.** De kaart is per apparaat. Een leerkracht met meer klassen ziet de klassen samen; een klaskeuze komt pas als het
scholenplatform (thread 18) dat anoniem kan bewaren.

## Stap 5 · Eigen vragen voor niveau 11 en 12

**Gebouwd.** Nieuw bestand `src/inhoud/b8b-bovenbouw.js`: 94 meerkeuzevragen verdeeld over alle 21 thema's die tot niveau 12 lopen
(per thema twee op niveau 11 en twee of drie op niveau 12), 10 vormopgaven (volgorde, aantikken, De Saboteur) en tot 20 nieuwe begrippen
(alleen als het begrip nog niet bestond). Niveau 11 vraagt om begrippen toepassen op een bron of situatie; niveau 12 om theorieën te
vergelijken en argumenten te wegen (Mill, Rawls, Nozick, communitarisme, Esping-Andersen, Putnam, Allport).

| Eis | Toets | Uitkomst |
| --- | --- | --- |
| Examenprogramma maatschappijleer en maatschappijwetenschappen | Domeinen rechtsstaat, democratie, verzorgingsstaat en pluriforme samenleving; concept havo 2026 D en E; kernconcepten vorming, verhouding, binding, verandering | Voldoet |
| Regering: democratische weerbaarheid en desinformatie | Vragen over deepfakes, leugenaarsdividend, lateraal lezen, microtargeting, EU-regels voor politieke reclame en de DSA | Voldoet |
| Één goed antwoord | controleer.js (300 opgaven per leerdoel) zonder fouten; per vraag zelf nagelopen dat de afleiders echt fout zijn | Voldoet |
| Feiten | Grondwet art. 42, 94, 120, 23; burgerinitiatief 40.000; kiesdeler 1/150; artikel 7 EU-Verdrag (Polen 2017, Hongarije 2018); Urgenda 2019; doxing strafbaar sinds 1-1-2024; AVG 2018; Raad van Europa 46 lidstaten | Voldoet |
| Neutraal | Politieke vragen gaan over begrippen en afwegingen; bij open kwesties (kiesdrempel, gekozen burgemeester, publieke omroep) staan voor- en tegenargumenten | Voldoet |
| Afwisseling | vormmeting: gemiddeld 47% meerkeuze (norm ≤ 70%); afwisseltest groen | Voldoet |
| Taal | Taalcheck: één fout verbeterd ("De artikel 7-procedure"); drie vaktermen nagekeken en goedgekeurd (Matteüseffect, non-refoulement, leugenaarsdividend) | Voldoet |

**Nog te doen.** Een docent maatschappijleer kijkt de set na voordat niveau 11 en 12 open gaan voor scholen, net als bij Engels.

## Stap 6 · Jaarkalender en vmbo-spoor

**Gebouwd.** Een jaarkalender (`KALENDER` in `src/lesbrief-inhoud.js`, scherm `#kalender`) met acht echte momenten: Prinsjesdag,
Dag van de Democratie (15 september), Dag van de Rechten van het Kind (20 november), Dag van de Rechten van de Mens (10 december),
Dag tegen Racisme en Discriminatie (21 maart), 4 en 5 mei, Keti Koti (1 juli) en de verkiezingen voor Provinciale Staten en
waterschappen (maart 2027). Elk moment heeft een opdracht voor po en vo en verwijst naar passende lesbrieven. In de weken ervoor
staat het moment bovenaan de klassenopdrachten. Daarnaast heeft elke lesbrief van klas 1 tot en met 3 (niveau 7 tot en met 9, 15
lesbrieven) een tip voor vmbo-basis en vmbo-kader: korter, concreter, met steun bij praten en schrijven.

| Eis | Toets | Uitkomst |
| --- | --- | --- |
| Regering: burgerschap verbinden met de actualiteit en de echte democratie | Momenten sluiten aan op Prinsjesdag, verkiezingen en herdenkingen; verkiezingen alleen in het juiste jaar (getest) | Voldoet |
| Inspectie OP0: aanbod afgestemd op de leerlingen | Vmbo-spoor bij alle 15 lesbrieven klas 1-3; controleer.js eist de tip | Voldoet |
| Inspectie: samenhang en planning door de jaren heen | Kalender koppelt aan bestaande lesbrieven (ids gecontroleerd), printbaar als jaarplanning | Voldoet |
| Neutraal | Opdrachten gaan over hoe het werkt en waarom we herdenken, niet over een partij of mening | Voldoet |
| Feiten | Data gecontroleerd: Internationale Dag van de Democratie (VN, 15-9), Kinderrechtendag (20-11), Dag van de Mensenrechten (10-12), VN-dag tegen racisme (21-3), Keti Koti (1-7), PS- en waterschapsverkiezingen maart 2027 | Voldoet |
| Taal | Taalcheck: drie zelfgemaakte samenstellingen herschreven, "vmbo-basis en vmbo-kader" met streepjes | Voldoet |
| Tests | lesbrieventest: kalender toont momenten, kiest het juiste moment bij een datum, vmbo-tip alleen bij klas 1-3 | Voldoet |

## Stap 7 · Voor- en nameting per klas

**Gebouwd.** Geen nieuwe soort meting, maar dezelfde werkwijze als de schoolpilot van Rekenen (Rekenen op Niveau PR 139): de leerkracht
zet bij de klasinstellingen **Start- en eindmeting** aan. Elke leerling van die klas maakt bij de volgende keer openen één keer de
startmeting (24 vragen, 4 per domein, zonder uitleg tussendoor). De **eindmeting** (dezelfde leerdoelen, andere vragen) gaat pas open als
de leerkracht hem openzet en ten vroegste 28 dagen na de startmeting; de leerling kan hem niet zelf te vroeg starten. Het effectrapport
voor de leerkracht toont geen namen en geen leerlingnummers meer, alleen klas, scores en de effectgrootte.

| Eis | Toets | Uitkomst |
| --- | --- | --- |
| Inspectie OP0/KA: school weet wat leerlingen leren en gebruikt dat | Groei per klas met effectgrootte en uitleg (zonder vergelijkingsgroep is het groei, geen bewezen effect); samen met de vaardighedenkaart (stap 4) ziet de school kennis én gedrag in de klas | Voldoet |
| Regering: resultaten van burgerschap in beeld (peilingen 2028) | Meting per klas, herhaalbaar per schooljaar, past bij de aanpak van de kwaliteitsdashboards | Voldoet |
| Afspraak onderwijskwaliteit: één mechanisme, geen tweede meting | Zelfde code en schermen als Rekenen PR 139 (startmeting, eindmeting open door leerkracht) | Voldoet |
| Privacy: anoniem door ontwerp | Rapport zonder naam en id (servertest); alleen twee vinkjes per klas op de server | Voldoet |
| Privacy: politieke voorkeur is een bijzonder persoonsgegeven | Meting gebruikt alleen leerdoelen met een goed antwoord; nooit een mening of stemkeuze; de leerling leest dat vooraf (metingtest) | Voldoet |
| Geen extra toetsdruk | Twee keer per periode, alleen als de leerkracht het aanzet | Voldoet |
| Tests | servertest (5 nieuwe controles), nieuwe metingtest (12 controles) in de automatische controle | Voldoet |

**Beperking.** Een echte effectmeting vraagt een vergelijkingsgroep; het rapport zegt dat er ook bij. Houdingen en gedrag meten we
bewust niet per leerling; daarvoor is de anonieme vaardighedenkaart van de klas.

## Eindcontrole stap 1-7

Alle controles groen op 10 december 2026: controleer.js 0 fouten (659 leerdoelen, 60 lesbrieven, lokaal profiel, kerndoelenkaart),
DEKKING 0 gaten, vormmeting 47% meerkeuze, taalcheck 0 nieuwe meldingen, servertest, beveiligingstest, apptest, afwisseltest,
lesbrieventest, lokaaltest, metingtest, installtest, xsstest, contacttest en voorpaginatest geslaagd. Niets staat live buiten de
proefsite (noindex).

## Verbeterronde 2 (11 december 2026) · Gelijkwaardige foute antwoorden

**Screening.** Bij 635 van de 814 meerkeuzevragen (78%) was het goede antwoord het langste. Bij 306 vragen was het zelfs minstens twee keer
zo lang als elk fout antwoord, en vaak was het foute antwoord onzinnig ("Een soort vishaak"). Een kind kan dan raden zonder de stof te
kennen (testwijsheid). Dat maakt oefenen minder leerzaam en de meting minder betrouwbaar.

**Gebouwd.** Bij alle 128 opvallende vragen van niveau 1 tot en met 6 zijn de foute antwoorden herschreven, en waar nodig is het goede
antwoord ingekort. De foute antwoorden zijn nu even lang en geloofwaardig, en waar het kan bevatten ze een echte denkfout (bijvoorbeeld
"Bij meepraten stem je mee, bij meebeslissen geef je alleen je mening"). controleer.js bewaakt dit nu: op de basisschool mag geen enkele
vraag een opvallend lang goed antwoord hebben; voor niveau 7-12 mag het aantal (nu 178) alleen dalen.

| Eis | Toets | Uitkomst |
| --- | --- | --- |
| Eén goed antwoord | Elke herschreven vraag zelf nagelopen: de foute antwoorden zijn echt fout, maar wel geloofwaardig | Voldoet |
| Richtlijnen voor meerkeuzevragen (Haladyna, Downing en Rodriguez 2002) | Opties even lang en van dezelfde soort, geloofwaardige afleiders, geen "geen van alle" | Basisschool voldoet (0 opvallend), vo volgt |
| Leesniveau | Bij niveau 1-3 zijn de goede antwoorden juist korter gemaakt | Voldoet |
| Taal | Taalcheck 0 nieuwe meldingen | Voldoet |
| Tests | controleer.js, vormmeting en alle browsertests geslaagd | Voldoet |

**Volgende ronde.** De 178 vragen van niveau 7-12 op dezelfde manier herschrijven en het plafond in controleer.js verlagen naar 0.

## Verbeterronde 3 (11 december 2026) · Geen lengte-cue meer, ook in het voortgezet onderwijs

**Screening.** Na ronde 2 was het goede antwoord nog in 27% van alle gegenereerde meerkeuzevragen duidelijk het langst (meetscript van
Onderwijskwaliteit, `ronde/lang.js`). Bij 168 leerdoelen lag dat boven de vaste grens van 40% per leerdoel. In niveau 7-12 hadden
178 vragen een goed antwoord dat minstens twee keer zo lang was als elk fout antwoord.

**Gebouwd.** Alle 178 opvallende vragen van niveau 7-12 en daarna nog 502 vragen waarvan het goede antwoord minstens een kwart langer was,
zijn herschreven: de foute antwoorden zijn even lang en geloofwaardig gemaakt, met een echte denkfout waar dat kan. Uitkomst: het goede
antwoord is nog maar in 6% van de vragen duidelijk het langst (toeval is ongeveer 25% voor "het langst"), en geen enkel leerdoel zit
boven 40%. Alleen geld.5w (begrippen als keuzes, 41%) staat op de basislijst, omdat de lengte van een begrip vastligt.

**Bewaakt in controleer.js.** (1) Geen vraag op welk niveau dan ook met een goed antwoord dat twee keer zo lang is als de foute.
(2) Per leerdoel maximaal 40% vragen waarin het goede antwoord duidelijk het langst is (vaste regel Op Niveau). (3) Nieuw: geen bijna-dubbele
keuzes, waarbij een foute keuze het begin is van een andere keuze.

| Eis | Toets | Uitkomst |
| --- | --- | --- |
| Eén goed antwoord per vraag | controleer.js (300 opgaven per leerdoel en vorm), handmatig nagelopen bij alle herschreven vragen | 0 fouten |
| Geen testwijsheid door lengte | lengte-cue per leerdoel, afleiders po en vo | 0 leerdoelen boven 40%, 0 opvallende vragen |
| Spelling en grammatica | taalcheck (LanguageTool) | 0 nieuwe meldingen; non-refoulement nagekeken en goedgekeurd |
| Werking app | alle browsertests en servertests | groen |

## Verbeterronde 4 (11 december 2026) · Uitleg per foute keuze

**Screening.** Geen enkele foute keuze had een eigen uitleg: na een fout zag de leerling alleen de algemene uitleg van de vraag. Ook bleek
de lijst met denkfouten (src/misconcepties.js) nog die van Taal te zijn (werkwoordspelling, zinsdelen), waardoor de docent geen bruikbaar
overzicht van burgerschapsdenkfouten kreeg. Rapport: https://claude.ai/artifact/4AMRSCyMk1Uw1yXXyhz7GG

**Gebouwd.** 150 vragen hebben nu een eigen uitleg bij de meest voor de hand liggende foute keuze (160 keuzes), in dezelfde schrijfwijze als
Taal: `fout § uitleg § denkfout`. De uitleg benoemt de denkfout ("De koning is staatshoofd, maar de minister-president leidt het kabinet").
De lijst met denkfouten is vervangen door negen burgerschapsdenkfouten (machten verwisseld, bestuurslagen verwisseld, meerderheid beslist
alles, vrijheid zonder grenzen, feit en mening, online risico, geld en schulden, wij-zij-denken, begrippen verwisseld), elk met een tip voor
een korte instructie.

**Bewaakt in controleer.js.** Elke uitleg is hooguit 20 woorden, hoort bij een bestaande foute keuze en heeft een bekende denkfout; het
aantal vragen met uitleg (nu 150) mag alleen stijgen.

| Eis | Toets | Uitkomst |
| --- | --- | --- |
| Eén goed antwoord per vraag | controleer.js | 0 fouten |
| Uitleg klopt inhoudelijk | elke uitleg nagelopen tegen de vraag en de bronnen (o.a. art. 120 Grondwet, art. 7 VEU, Kieswet) | in orde |
| Spelling en grammatica | taalcheck (LanguageTool) | 0 nieuwe meldingen (evenveel, jouw eigen opgelost) |
| Privacy | uitleg en denkfout blijven op het apparaat; alleen het label gaat mee in het anonieme klasoverzicht, zoals bij de andere vakken | in orde |
| Werking app | alle browsertests en servertests | groen |

## Verbeterronde 5 (11 december 2026) · Lokaal profiel Heiloo, Uitgeest en Alkmaar

**Gebouwd.** Naast Castricum (met Limmen, Akersloot en Bakkum) kunnen scholen nu ook Heiloo, Uitgeest en Alkmaar (met onder meer Oudorp,
Koedijk, De Rijp, Graft, Stompetoren en Schermerhorn) kiezen. De vragen en klassenopdrachten gebruiken dan de eigen burgemeester,
wethouders, raad (19, 15 en 39 zetels), coalitie 2026-2030 en buurgemeenten. Plaatsen met een spatie (De Rijp) werken ook in een lesbrieflink
(`&g=alkmaar.de-rijp`). Bij een gelijke stand van de grootste partijen (Uitgeest: drie partijen met 3 zetels) vervalt de vraag "Welke partij
heeft de meeste zetels?", zodat er altijd één goed antwoord is.

**Feiten gecontroleerd op 11-12-2026** met organisaties.overheid.nl (burgemeester, wethouders, aantal zetels), de uitslagen van de
gemeenteraadsverkiezingen van 18 maart 2026 en de berichten over de nieuwe colleges (bronnen per gemeente in src/lokaal-inhoud.js).
Het adres van het gemeentehuis is alleen opgenomen waar het in een officiële bron staat (Uitgeest); bij Heiloo en Alkmaar staat alleen de plaats.

**Halfjaarlijkse bijwerkronde.** Feiten vervallen na 183 dagen (vóór 12 juni 2027 bijwerken). De automatische controle draait nu ook elke
maand op de 1e; 30 dagen voor het verlopen geeft controleer.js een waarschuwing en daarna faalt de controle, zodat bijwerken niet vergeten
wordt. Werkwijze: per gemeente organisaties.overheid.nl en de gemeentesite nalopen, veld `gecontroleerd` aanpassen, lokaaltest draaien.

| Eis | Toets | Uitkomst |
| --- | --- | --- |
| Eén goed antwoord | controleer.js lokaal profiel (alle 4 gemeenten, alle niveaus) | 0 fouten |
| Feiten actueel | bronnen per gemeente, controledatum 2026-12-11 | in orde |
| Privacy | plaats blijft alleen op het apparaat (localStorage), nooit op de server | ongewijzigd |
| Werking | lokaaltest (nu ook De Rijp en Uitgeest via link) en alle andere tests | groen |

### Aanvulling ronde 5: nooit twee keer dezelfde vraag in een toets

**Signaal (thread Onderwijskwaliteit, 11-12).** Een begrip kan als kennisvraag én als begripsvraag (b-leerdoel, een niveau hoger) bestaan,
bijvoorbeeld "Wat betekent decentralisatie?". Gemeten: in 540 gegenereerde toetsen (niveautoetsen 1-12 en oefentoetsen) kwam 526 keer een
vraag dubbel voor, ook doordat de niveautoets per domein zes keer uit dezelfde pool trekt.

**Gebouwd.** `uniekItem` in toets.js: instaptoets, niveautoets (ook de extra vragen), oefentoets en start-/eindmeting trekken een nieuwe vraag
als dezelfde vraagtekst al in de toets zat. Op niveau 1 had het domein media maar vijf verschillende vragen voor zes plekken; daar zijn drie
vragen bijgekomen (schermtijd, kopen in een spel, gemeen bericht). Nieuwe test `tools/toetsdubbeltest.js` (in CI): 540 toetsen, 0 dubbele vragen.

### Aanvulling ronde 5: restjes uit Taal en Geschiedenis opgeruimd (11-12)
Signaal van thread Onderwijskwaliteit. Gevonden en hersteld:
- De regelkaart had nog spellingregels van Taal; de sleutel `regels` viel samen met het thema "Regels en wetten", dus daar zag een leerling klankgroepregels. Nu een geheugenkaart per thema (28 thema's).
- Ouderoverzicht: thuistips en "doe liever niet" waren Taal-tips (bij `regels`: "schrijf het zoals je het hoort"). Nu per thema, zonder eigen mening op te leggen.
- Begrippenlijst: Taalbegrippen (stam, onderwerp, alinea) werden in vakvragen aangetikt. Nu 30 burgerschapsbegrippen, en alleen in de feedback, omdat veel vragen juist naar de betekenis vragen.
- Server (Code.gs) kende de domeinen van Geschiedenis (T, P, C, B, R, V): voortgang van 5 van de 6 Burgerschap-domeinen werd niet opgeslagen. Nu D, R, W, S, M, N; docentoverzicht toont dezelfde kolommen. Contact meldt app "burgerschap".
- controleer.js bewaakt nu dat geheugenkaart en thuistips precies de thema's dekken en dat er geen Taal- of Geschiedenisregels terugkomen.

## Verbeterronde 6 (11-12): begrippen toepassen
Rapport: https://claude.ai/artifact/MBkPhRogDQeqSasPfAzNLw. Sander koos "V1 en V2, in volgorde".
- Meting vooraf: 63% van de leerdoelen is een begrippen-leerdoel, 27% van de themavragen is "Wat is/betekent ...?". Bronnen: ICCS 2022 (NL laag op burgerschapskennis), Peil.Burgerschap 2023 (kennen gaat beter dan toepassen).
- V1: src/inhoud/b8c-situaties.js, 168 situatievragen (6 per thema, binnen de niveaus van het thema). Elke foute keuze heeft een eigen uitleg en denkfout. controleer.js: minstens 6 per thema, totaal ≥168, ondergrens uitleg per keuze naar 318 vragen.
- Nakijklijst: één goed antwoord per vraag (feiten: Grondwet art. 1, 7, 23; AVG; Vluchtelingenverdrag; WW/AOW/bijstand; Akkoord van Parijs; jeugdstrafrecht vanaf 12 jaar; burgerinitiatief 40.000 handtekeningen). Lengte-cue: 4 vo-vragen herschreven tot 0 opvallend lang goed antwoord. Taalcheck: 0 nieuw (scheiding der machten = staande uitdrukking).
- Voorlezen (signaal thread Onderwijskwaliteit): voorleesTekst volgt de standaard (pauze na .kp, knoppen, li, td, th en br; zinnummer los; [hidden] eruit; geen plaatjes). Voorleescheck: geplakt 595 LD → 0, verborgen 4 → 0. Nieuw: tools/voorleestest.js in CI.
- V2: uitleg per foute keuze bij 152 begripsvragen ("Wat is/betekent ...?"), elk met denkfout uit misconcepties.js. Totaal 470 vragen met uitleg per keuze (was 150); controleer.js-ondergrens naar 470. Nakijk: korte uitleg (≤20 woorden) die zegt wat de foute keuze wél is (bijv. "Dat is een amendement"), feiten gecontroleerd (burgemeester door de Kroon benoemd, raadgevend referendum ingetrokken 2018, Raad van State hoogste bestuursrechter).
- Vaste regel Sander: het woord "hangen" (ook afhangen, samenhangen, ophangen) uit 13 teksten gehaald (vragen, lesbrieven, kerndoelenkaart, DIDACTIEK.md). Alleen in de citaten van inspectietermen hierboven staat het nog.

## Verbeterronde 7 (11-12): uitleg zonder het begrip zelf
Rapport: https://claude.ai/artifact/6GWrzYvrdti9wnaZy91uKb. Signaal thread Onderwijskwaliteit (koppelvragen met hetzelfde woord links en rechts).
- Meting: bij 48 van 346 begrippen (14%) stond het begrip zelf in de uitleg ("Tweede Kamer: de gekozen kamer ..."). Bij koppel-, meerkeuze- en invulvragen kon een kind daardoor op het woord raden. Richtlijn: Haladyna, Downing & Rodriguez (2002), geen clang associations.
- V1: 51 uitleggen herschreven (48 + 3 die de nieuwe controle vond in b8b), plus "regel" zonder het woord "afspraak" (dat is ook een begrip in hetzelfde thema). controleer.js 'woord-hint': geen woord van 4+ letters uit het begrip in de uitleg, en ook niet de eerste 6 letters van een lang woord.
- Nakijk: betekenis gelijk gebleven, feiten ongewijzigd, taalcheck 0 nieuw, lengte-cue 0 boven 40%.

## Verbeterronde 8 (11-12-2026): uitleg bij elke foute begripskeuze

Advies: https://claude.ai/artifact/7VbbD68NB37hsk78VpfRwL

- **Meting vooraf:** 470 van 1.706 verschillende meerkeuzevragen (28%) gaven uitleg bij een foute keuze. Bij begripsvragen zag de leerling alleen het goede antwoord.
- **V1 gebouwd:** bij "Wat betekent …?" staat bij een foute keuze bij welk begrip die uitleg wél hoort. Bij "Welk begrip past?" en bij de invulvraag (als meerkeuze) staat de betekenis van het gekozen begrip. Denkfout: "begrip". Er komt geen nieuwe tekst bij: de betekenissen zijn in ronde 7 nagekeken.
- **Na de bouw:** 1.190 van 1.706 (70%).
- **Controle:** controleer.js "uitleg bij foute begripskeuzes" maakt 20 vragen per begrippenleerdoel (8.340 vragen). Hij faalt als een foute keuze geen uitleg heeft, als de betekenis langer is dan 20 woorden of als de denkfout geen "begrip" is.
- **Taal:** "online identiteit" is gewijzigd in "online-identiteit" (klinkerbotsing, Woordenlijst). Na nakijken staan op akkoord: socialisator (vakterm maatschappijleer), "zonder god" (algemeen bedoeld), CO2 en "naar een tv kijkt" (correct los).

## Lanceerklaar maken (11-12-2026, opdracht Sander)

Overgezet uit Engels op Niveau (live), zodat Burgerschap net zo koppelt als de gelanceerde vakken:
- **Koppelen:** `src/gezin.js` met de nieuwe koppelflow. Een koppellink `?koppel=CODE` koppelt vanzelf. Op de iPad in Safari eerst naar het beginscherm, de code wordt 7 dagen als cookie bewaard. Kent de server het apparaat niet meer (401), dan verschijnt "niet meer gekoppeld". Portaal: op-niveau.nl. App-id `burgerschap`; de server is klaar (thread Betalen).
- **Op Niveau-app:** `src/opnapp.js` (gelijk aan de andere vakken) en `src/opnvak.js` (id burgerschap, zes domeinen D R W S M N). Knop "← Alle vakken" met `?vg=burgerschap~n~p~d1..d6`, gratis instaptoets met `?test=1`, geen kooplinks in de winkel-app, Slimme Start.
- **Leerlingdossier:** bij opslaan gaat `vak` mee (alleen getallen: n, p, d, h, od).
- **Voorleesstem:** `src/aoede.js` (zelfde bestand als alle vakken) en meeloopbalk. Voorheen was de stem Roos via Google Apps Script.
- **Links:** "Voor ouders" en de voorpagina wijzen naar op-niveau.nl (was taalenrekenenopniveau.nl).
- **Test:** `tools/koppeltest.js` in CI. Taalcheck: "het deel-icoon" (icoon is een het-woord) en "op-niveau.nl een" (domeinnaam) staan na nakijken op akkoord.
- **Nog niet gedaan (lanceerdag, na akkoord Sander):** noindex en robots eraf, 'burgerschap' in OPNIVEAU.vakken (config.js), app-tegel zichtbaar.
- **Voorpagina (zelfde opbouw als de andere vakken):** de hoofdknop is nu "Probeer 7 dagen gratis" (naar op-niveau.nl, zonder prijzen). Slimme Start is uitgelegd. "Combineer met een andere app" toont de vijf vakken. De inlogpagina verwijst ouders naar op-niveau.nl met een koppelcode. Scholen gaan via "Inloggen met een kaartje of als leerkracht". voorpaginatest is aangepast. Taalcheck: "op-niveau.nl" (domeinnaam) staat op akkoord.
