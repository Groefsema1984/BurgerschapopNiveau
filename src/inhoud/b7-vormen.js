// ===== Burgerschap op Niveau · andere vraagvormen dan meerkeuze =====
// Zodat oefenen niet eentonig wordt: naast meerkeuze en koppelen ook
//   volgorde  'niveau | vraag | deel > deel > deel | uitleg'           zet de stappen in de goede volgorde
//   tik       'niveau | vraag | woord ; *goed ; woord | uitleg'          tik alles aan wat erbij hoort (* = goed)
//   saboteur  'niveau | intro | zin ; *foute zin ; zin | verbetering / ook goed | uitleg'
//             (in één zin zit een fout: de leerling tikt die zin aan en typt het goede woord)
// De motor (b0-themas.js) koppelt ze aan het kennisleerdoel van elk thema vanaf het niveau van de opgave.
// Open invulvragen bij begrippen maakt de motor zelf uit de begrippenlijst (leerdoel ".w").

volgordes('inspraak', `
2 | Zo kiest de klas samen een uitje. Zet de stappen in de goede volgorde. | Iedereen mag een idee noemen > De ideeën komen op het bord > Iedereen stemt > Het idee met de meeste stemmen wint | Eerst ideeën verzamelen, dan stemmen. De meerderheid beslist.
4 | Zo werkt een leerlingenraad. Zet de stappen in de goede volgorde. | De klas kiest een vertegenwoordiger > De leerlingenraad vergadert met de directeur > De vertegenwoordiger vertelt in de klas wat er besloten is | De vertegenwoordiger spreekt namens de klas. Daarna vertelt hij wat er is besproken.
`);
tikken('inspraak', `
3 | Tik alle manieren aan waarop je op school kunt meepraten. | *stemmen in de klas ; *een idee geven in de klassenraad ; *in de leerlingenraad gaan ; de juf alles laten beslissen ; *je mening zeggen in de kring | In een democratie op school mag iedereen meepraten. Bijvoorbeeld in de kring of de leerlingenraad.
`);
saboteurs('inspraak', `
3 | Lees wat Sem vertelt over stemmen in de klas. | We wilden samen een klassenuitje kiezen. ; Iedereen mocht één stem geven. ; *Het idee met de [minste] stemmen won. ; Daarna gingen we naar de kinderboerderij. | meeste / Het idee met de minste stemmen won niet / won niet / Het idee met de minste stemmen heeft niet gewonnen / Het idee met de meeste stemmen won | Bij stemmen wint meestal het idee met de meeste stemmen. De meerderheid beslist.
`);

volgordes('bestuur', `
5 | Zo komt een nieuw speeltuintje in de wijk. Zet de stappen in de goede volgorde. | Bewoners vragen de gemeente om een speeltuin > De wethouder maakt een voorstel > De gemeenteraad stemt over het voorstel > De gemeente laat de speeltuin bouwen | Het college (burgemeester en wethouders) maakt voorstellen. De gemeenteraad beslist.
7 | Iemand is het niet eens met een besluit van de gemeente. Zet de stappen in de goede volgorde. | De gemeente neemt een besluit > Je maakt bezwaar bij de gemeente > De gemeente kijkt opnieuw naar het besluit > Ben je het nog niet eens, dan ga je in beroep bij de rechter | Eerst bezwaar bij de gemeente zelf, daarna pas beroep bij de rechter.
`);
tikken('bestuur', `
4 | Tik alles aan wat de gemeente regelt. | *de vuilnisophaal ; het leger ; *speeltuinen in de wijk ; *het paspoort dat je aanvraagt ; de euro | De gemeente regelt zaken dicht bij huis, zoals afval, speeltuinen en paspoorten. Het leger en de euro horen bij het Rijk en Europa.
6 | Tik alles aan wat het waterschap doet. | *dijken onderhouden ; *het water schoonmaken ; scholen bouwen ; *het waterpeil regelen ; belasting op inkomen innen | Het waterschap zorgt voor droge voeten en schoon water: dijken, waterpeil en waterzuivering.
`);
saboteurs('bestuur', `
5 | Lees de uitleg over de gemeente. | Elke gemeente heeft een gemeenteraad. ; De inwoners kiezen de gemeenteraad. ; *De burgemeester wordt [door de inwoners gekozen]{benoemd/niet door de inwoners gekozen/door de Kroon benoemd/benoemd door de Kroon/door de regering benoemd/benoemd door de regering/door de koning benoemd/benoemd door de koning/niet gekozen maar benoemd}. ; De wethouders voeren samen met de burgemeester het beleid uit. | benoemd / wordt benoemd / door de Kroon benoemd / benoemd door de Kroon / door de regering benoemd / benoemd door de regering / door de koning benoemd / benoemd door de koning / niet gekozen maar benoemd / De burgemeester wordt niet gekozen door de inwoners / De burgemeester wordt niet gekozen / wordt niet gekozen door de inwoners / niet gekozen door de inwoners / wordt niet gekozen / niet gekozen / aangesteld / door de koning / door de regering aangesteld / door de koning aangesteld | De burgemeester wordt niet gekozen, maar benoemd door de Kroon. De gemeenteraad geeft eerst een voorkeur.
7 | Lees de uitleg over de provincie. | Nederland heeft twaalf provincies. ; De inwoners kiezen Provinciale Staten. ; *De provincie wordt geleid door de [burgemeester]{Commissaris van de Koning/commissaris van de Koning/Gedeputeerde Staten}. ; Provinciale Staten kiezen ook de Eerste Kamer. | Commissaris van de Koning / commissaris van de koning / Gedeputeerde Staten / De provincie wordt niet geleid door de burgemeester / wordt niet geleid door de burgemeester / niet door de burgemeester / De provincie wordt niet door de burgemeester geleid / wordt niet door de burgemeester geleid / niet door de burgemeester geleid / commissaris / de commissaris | De commissaris van de Koning is voorzitter van Provinciale Staten en Gedeputeerde Staten. Samen met de gedeputeerden bestuurt de commissaris de provincie.
`);

volgordes('rijk', `
6 | Zo komt een nieuwe wet tot stand. Zet de stappen in de goede volgorde. | De regering schrijft een wetsvoorstel > De Tweede Kamer bespreekt en stemt > De Eerste Kamer stemt > De koning en de minister ondertekenen de wet | Een wetsvoorstel gaat eerst naar de Tweede Kamer en daarna naar de Eerste Kamer. Pas na ondertekening is het een wet.
7 | Zet deze stappen van een wetsvoorstel in de goede volgorde. | De minister maakt een wetsvoorstel > De Raad van State geeft advies > De Tweede Kamer kan amendementen indienen en stemt > De Eerste Kamer stemt alleen voor of tegen > De wet wordt ondertekend en gepubliceerd | De Raad van State adviseert vooraf. De Tweede Kamer mag het voorstel wijzigen, de Eerste Kamer niet.
5 | Zo gaat Prinsjesdag. Zet de stappen in de goede volgorde. | De koning rijdt in de koets naar de Ridderzaal > De koning leest de troonrede voor > De minister van Financiën biedt de Miljoenennota aan de Tweede Kamer aan | Op Prinsjesdag (derde dinsdag van september) presenteert de regering haar plannen en de begroting.
`);
tikken('rijk', `
5 | Tik alle delen van het parlement aan. | *de Tweede Kamer ; de gemeenteraad ; *de Eerste Kamer ; het kabinet ; de rechter | Het parlement (de Staten-Generaal) bestaat uit de Tweede en de Eerste Kamer.
7 | Tik alle rechten van de Tweede Kamer aan. | *recht van amendement ; *recht van enquête ; recht om rechters te ontslaan ; *recht van initiatief ; recht om de koning te kiezen | De Tweede Kamer mag wetsvoorstellen wijzigen (amendement), zelf wetten voorstellen (initiatief) en groot onderzoek doen (enquête).
`);
saboteurs('rijk', `
5 | Lees de uitleg over het parlement. | Nederland heeft een parlement. ; *De Tweede Kamer heeft [75]{150/honderdvijftig} leden. ; De Eerste Kamer heeft 75 leden. ; Samen heten ze de Staten-Generaal. | 150 / 150 leden / honderdvijftig / honderdvijftig leden / 150 Kamerleden / honderdvijftig Kamerleden / 150 zetels / honderdvijftig zetels | De Tweede Kamer heeft 150 leden, de Eerste Kamer 75.
8 | Lees de uitleg over ministeriële verantwoordelijkheid. | De koning is onschendbaar. ; *De koning legt zelf verantwoording af aan het parlement. ; De ministers zijn verantwoordelijk voor wat de regering doet. ; Een minister die het vertrouwen kwijt is, treedt meestal af. | de ministers / ministers / de minister / De koning legt zelf geen verantwoording af aan het parlement / De koning legt geen verantwoording af aan het parlement / legt zelf geen verantwoording af / legt geen verantwoording af / De ministers leggen verantwoording af aan het parlement / niet zelf / De koning legt geen verantwoording af / De koning legt zelf geen verantwoording af | De koning is onschendbaar: de ministers zijn verantwoordelijk en leggen verantwoording af aan het parlement.
`);

volgordes('verkiezingen', `
5 | Van verkiezingen tot nieuw kabinet. Zet de stappen in de goede volgorde. | Partijen maken een verkiezingsprogramma > Kiezers stemmen > De zetels worden verdeeld > Partijen onderhandelen over een coalitie > Het nieuwe kabinet wordt beëdigd | Na de verkiezingen volgt de formatie: partijen zoeken samen een meerderheid en vormen een kabinet.
6 | Zo stem je bij de Tweede Kamerverkiezing. Zet de stappen in de goede volgorde. | Je krijgt een stempas thuis > Je gaat met je stempas en identiteitsbewijs naar het stembureau > Je kleurt in het stemhokje één vakje rood > Je stopt het stembiljet in de stembus | Stemmen is geheim: je kleurt in het stemhokje één kandidaat aan.
`);
tikken('verkiezingen', `
6 | Partij A, B, C en D zitten in de Tweede Kamer. A en B vormen samen de coalitie. Tik alle partijen aan die in de oppositie zitten. | A ; B ; *C ; *D | Partijen die niet in de coalitie zitten, vormen de oppositie. Zij volgen de regering kritisch.
7 | Tik de voorwaarden aan om bij de Tweede Kamerverkiezing te mogen stemmen. | *Nederlander zijn ; *18 jaar of ouder ; een baan hebben ; *niet uitgesloten door de rechter ; in de Randstad wonen | Actief kiesrecht voor de Tweede Kamer: Nederlander, 18 jaar of ouder en niet door de rechter uitgesloten.
`);
saboteurs('verkiezingen', `
6 | Lees wat Noor schrijft over de verkiezingen. | Normaal zijn er elke vier jaar Tweede Kamerverkiezingen. ; Je mag stemmen vanaf 18 jaar. ; *De partij met de meeste stemmen regeert [altijd in haar eentje]{samen met andere partijen/met andere partijen/niet alleen/niet in haar eentje/bijna nooit in haar eentje/meestal niet in haar eentje/in een coalitie/meestal in een coalitie/niet altijd in haar eentje}. ; Meestal moeten partijen samenwerken in een coalitie. | samen met andere partijen / met andere partijen / samen / niet alleen / niet in haar eentje / bijna nooit in haar eentje / meestal niet in haar eentje / in een coalitie / coalitie / de coalitie / meerdere partijen samen / niet altijd in haar eentje / regeert niet altijd in haar eentje / De partij met de meeste stemmen regeert niet altijd in haar eentje / nooit alleen / niet altijd alleen / samen met anderen / met anderen samen / met andere partijen samen / samen met andere | Meestal heeft geen partij alleen een meerderheid. Daarom regeren meerdere partijen samen in een coalitie.
9 | Lees de uitleg over het kiesstelsel. | Nederland heeft evenredige vertegenwoordiging. ; Een partij krijgt ongeveer hetzelfde deel van de zetels als van de stemmen. ; *Er is een kiesdrempel van [vijf procent]{één zetel/een zetel/1 zetel/een volle zetel/één volle zetel/0,67 procent/0,67%/0,67 %/ongeveer 0,67 procent/ongeveer 0,67%/0,67 procent van de stemmen}. ; Daardoor komen er veel partijen in de Kamer. | één zetel / een zetel / 1 zetel / een volle zetel / één volle zetel / 0,67 procent / 0,67% / 0,67 / 0.67 / 0.67% / 0.67 procent / 0,67 procent van de stemmen / 0.67 procent van de stemmen / 1 op 150 / één op 150 / ongeveer 0,67 procent / ongeveer 0,67% / 0,67 % | In Nederland is de kiesdrempel één volle zetel (ongeveer 0,67 procent), daarom zitten er veel partijen in de Kamer.
`);

volgordes('europa', `
8 | Zo komt een Europese wet tot stand. Zet de stappen in de goede volgorde. | De Europese Commissie doet een voorstel > Het Europees Parlement en de Raad van de EU beslissen samen > De lidstaten voeren de regel uit | De Commissie stelt voor, het Parlement en de Raad (ministers van de lidstaten) beslissen samen.
`);
tikken('europa', `
6 | Tik alles aan wat EU-burgers mogen. | *vrij reizen in andere EU-landen ; *in een ander EU-land gaan werken ; stemmen voor de Tweede Kamer van een ander land ; *stemmen voor het Europees Parlement | EU-burgers mogen vrij reizen, wonen en werken in de EU en kiezen het Europees Parlement.
`);
saboteurs('europa', `
7 | Lees de uitleg over de Europese Unie. | Nederland is lid van de Europese Unie. ; *Het Europees Parlement wordt elke [vier]{vijf/5} jaar gekozen. ; De Europese Commissie doet voorstellen voor wetten. ; Veel EU-landen betalen met de euro. | vijf / 5 / vijf jaar / 5 jaar / elke vijf jaar / om de vijf jaar / iedere vijf jaar | Het Europees Parlement wordt elke vijf jaar gekozen.
`);

volgordes('invloed', `
7 | Zo werkt een burgerinitiatief. Zet de stappen in de goede volgorde. | Burgers bedenken een voorstel > Ze verzamelen minstens 40.000 handtekeningen > De Tweede Kamer bespreekt het voorstel | Met 40.000 handtekeningen kun je een onderwerp op de agenda van de Tweede Kamer zetten.
`);
tikken('invloed', `
6 | Tik alle legale manieren aan om invloed uit te oefenen. | *een petitie starten ; *vreedzaam demonstreren ; *een brief aan de gemeenteraad schrijven ; een bushokje vernielen ; *lid worden van een politieke partij | Er zijn veel legale manieren: petities, demonstreren, inspreken, lid worden van een partij of belangengroep. Geweld en vernielingen horen daar niet bij.
`);
saboteurs('invloed', `
8 | Lees de uitleg over demonstreren. | Demonstreren is een grondrecht. ; Je meldt een demonstratie vooraf bij de gemeente. ; *De burgemeester mag een demonstratie verbieden [omdat hij het niet eens is met de mening]{vanwege de veiligheid of de openbare orde/vanwege de veiligheid/vanwege de openbare orde/voor de veiligheid/als het niet veilig is/als het onveilig is/omdat het onveilig is/als het gevaarlijk is/omdat het gevaarlijk is/omdat het gevaarlijk wordt/bij gevaar/bij onrust}. ; De burgemeester mag wel maatregelen nemen om de openbare orde te bewaren. | vanwege de veiligheid of de openbare orde / vanwege de veiligheid / vanwege de openbare orde / voor de veiligheid / als het niet veilig is / als het onveilig is / omdat het onveilig is / als het gevaarlijk is / omdat het gevaarlijk is / omdat het gevaarlijk wordt / bij gevaar / bij onrust / openbare orde / orde bewaren / De burgemeester mag een demonstratie niet verbieden omdat hij het niet eens is met de mening / mag een demonstratie niet verbieden omdat hij het niet eens is met de mening / niet verbieden omdat hij het niet eens is met de mening / om de openbare orde / bij wanordelijkheden / om wanordelijkheden te voorkomen / bij rellen / mag een demonstratie niet verbieden / niet verbieden / mag een demonstratie niet verbieden vanwege de mening / omdat de openbare orde in gevaar is / als de openbare orde in gevaar is / als de openbare orde in gevaar komt / als het uit de hand loopt / omdat het uit de hand loopt / als er rellen komen / omdat er rellen komen / als er gevaar is / alleen als het gevaarlijk is / alleen vanwege de veiligheid | De burgemeester mag nooit verbieden vanwege de mening, alleen ingrijpen voor veiligheid en openbare orde.
`);

volgordes('regels', `
4 | Er is ruzie op het plein. Zet de stappen in de goede volgorde. | Je stopt en haalt rustig adem > Je vertelt wat er gebeurde > Je luistert naar de ander > Samen bedenk je een oplossing | Bij een ruzie word je eerst rustig. Dan vertel en luister je. Samen zoek je een oplossing. | 0 2 1 3
`);
tikken('regels', `
2 | Welke regels gelden in de klas? | *je vinger opsteken ; *op je beurt wachten ; door de klas rennen ; *netjes met spullen omgaan | Klassenregels zorgen ervoor dat iedereen fijn kan werken.
5 | Tik alles aan wat een wet is (en dus door de overheid is gemaakt). | *de leerplicht ; de huisregel dat je om 8 uur naar bed moet ; *de verkeersregels ; *het verbod op stelen ; de regel dat je in de klas je pet afzet | Wetten gelden voor iedereen in het land. Huisregels en schoolregels gelden alleen thuis of op school.
`);
saboteurs('regels', `
4 | Lees wat Daan vertelt over regels. | Regels zorgen ervoor dat we prettig samenleven. ; Op school gelden schoolregels. ; *Wetten gelden [alleen voor volwassenen]{voor iedereen/niet alleen voor volwassenen}. ; Wie een wet overtreedt, kan een straf krijgen. | voor iedereen / iedereen / ook voor kinderen / voor alle mensen / voor iedereen in Nederland / voor iedereen die in Nederland is / voor volwassenen en kinderen | Wetten gelden voor iedereen, ook voor kinderen. De straf houdt wel rekening met de leeftijd.
`);

tikken('grondrechten', `
5 | Tik alle grondrechten aan. | *vrijheid van meningsuiting ; *vrijheid van godsdienst ; recht op een gratis telefoon ; *gelijke behandeling ; recht op vakantie in het buitenland | Grondrechten staan in hoofdstuk 1 van de Grondwet. Zoals vrijheid van meningsuiting en gelijke behandeling.
6 | Tik de sociale grondrechten aan: de overheid moet daarvoor zorgen. | *onderwijs ; *gezondheidszorg ; vrijheid van vereniging ; *werkgelegenheid ; vrijheid van meningsuiting | Sociale grondrechten vragen iets van de overheid. Klassieke grondrechten (zoals meningsuiting en vereniging) beschermen je juist tegen de overheid.
`);
saboteurs('grondrechten', `
5 | Lees de uitleg over de Grondwet. | De Grondwet is de belangrijkste wet van Nederland. ; In hoofdstuk 1 staan de grondrechten. ; *Artikel 1 gaat over [vrijheid van meningsuiting]{gelijke behandeling/gelijkheid/het discriminatieverbod/gelijke behandeling in gelijke gevallen}. ; Artikel 1 verbiedt discriminatie. | gelijke behandeling / gelijkheid / discriminatieverbod / het discriminatieverbod / gelijke behandeling in gelijke gevallen / Artikel 1 gaat niet over vrijheid van meningsuiting / gaat niet over vrijheid van meningsuiting / niet over vrijheid van meningsuiting / discriminatie / verbod op discriminatie / het verbod op discriminatie / gelijke rechten / gelijk behandelen / discriminatie verbod | Artikel 1 gaat over gelijke behandeling: discriminatie is verboden. Vrijheid van meningsuiting staat in artikel 7.
8 | Lees de uitleg over grenzen aan de vrijheid van meningsuiting. | Je mag je mening zeggen zonder vooraf toestemming te vragen. ; Je bent wel verantwoordelijk voor wat je zegt. ; *Beledigen en aanzetten tot haat zijn [altijd toegestaan]{verboden/strafbaar/niet toegestaan}. ; Daarvoor kun je achteraf door de rechter gestraft worden. | verboden / strafbaar / niet toegestaan / niet altijd toegestaan / nooit toegestaan / niet altijd / nooit | Vrijheid van meningsuiting heeft grenzen: wie een groep beledigt of aanzet tot haat of geweld is strafbaar.
`);

tikken('mensenrechten', `
3 | Tik alle kinderrechten aan. | *naar school gaan ; *spelen ; een eigen telefoon ; *veilig opgroeien ; elke dag snoep | In het Kinderrechtenverdrag staat het recht op onderwijs. Ook op spelen en een veilig thuis.
`);
saboteurs('mensenrechten', `
4 | Lees de uitleg over kinderrechten. | Kinderrechten staan in het Kinderrechtenverdrag van de Verenigde Naties. ; *Kinderrechten gelden [alleen voor kinderen in Nederland]{voor alle kinderen/niet alleen voor kinderen in Nederland/voor elk kind/overal}. ; Elk kind heeft recht op onderwijs. ; Kinderen mogen hun mening geven over dingen die hen aangaan. | voor alle kinderen / alle kinderen / elk kind / voor elk kind / overal / in de hele wereld / wereldwijd / over de hele wereld / voor alle kinderen in de wereld / voor iedereen / voor alle kinderen op de wereld / voor kinderen in alle landen / voor kinderen over de hele wereld / voor kinderen in de hele wereld / voor ieder kind / voor elk kind op de wereld / in alle landen | Kinderrechten gelden voor alle kinderen in de wereld.
7 | Lees de uitleg over mensenrechten. | In 1948 maakten de Verenigde Naties de Universele Verklaring van de Rechten van de Mens. ; Het Europees Verdrag voor de Rechten van de Mens (EVRM) geldt in Europa. ; *Klachten over het EVRM gaan naar het [Internationaal Strafhof]{Europees Hof voor de Rechten van de Mens/EHRM/Europees Hof}. ; Nederland heeft het EVRM ondertekend. | Europees Hof voor de Rechten van de Mens / het Europees Hof voor de Rechten van de Mens / EHRM / het EHRM / Europees Hof / het Europees Hof / Klachten over het EVRM gaan niet naar het Internationaal Strafhof / gaan niet naar het Internationaal Strafhof / niet naar het Internationaal Strafhof / Europese Hof voor de Rechten van de Mens / het Europese Hof voor de Rechten van de Mens / Europese Hof / Hof in Straatsburg / het hof in Straatsburg | Klachten over het EVRM gaan naar het Europees Hof voor de Rechten van de Mens in Straatsburg.
`);

volgordes('machten', `
7 | Wie doet wat bij een wet? Zet de stappen in de goede volgorde. | De wetgevende macht maakt de wet > De uitvoerende macht voert de wet uit > De rechterlijke macht beslist bij een conflict over de wet | Trias politica: wetgeving (regering en parlement), uitvoering (regering) en rechtspraak (rechters).
`);
tikken('machten', `
6 | Tik alles aan wat bij de rechterlijke macht hoort. | *de rechtbank ; de Tweede Kamer ; *de Hoge Raad ; de minister ; *het gerechtshof | Rechtbank, gerechtshof en Hoge Raad horen bij de rechterlijke macht.
`);
saboteurs('machten', `
7 | Lees de uitleg over de scheiding der machten. | De macht is verdeeld over drie machten. ; De Franse denker Montesquieu maakte dit idee bekend. ; *De rechters [krijgen hun opdrachten van de minister]{zijn onafhankelijk/krijgen hun opdrachten niet van de minister/krijgen geen opdrachten/zijn onafhankelijk van de minister/krijgen geen opdrachten van de minister}. ; Zo kan niemand alle macht krijgen. | zijn onafhankelijk / onafhankelijk / rechters zijn onafhankelijk / niemand / van niemand / geen opdrachten / krijgen geen opdrachten / zijn onafhankelijk van de minister / krijgen geen opdrachten van de minister / De rechters krijgen geen opdrachten van de minister / beslissen zelf | Rechters zijn onafhankelijk: de regering mag hen niet vertellen wat ze moeten beslissen.
`);

volgordes('recht', `
6 | Iemand wordt verdacht van diefstal. Zet de stappen in de goede volgorde. | De politie houdt de verdachte aan > De officier van justitie besluit om te vervolgen > De rechter behandelt de zaak op de zitting > De rechter doet uitspraak | De politie spoort op, de officier van justitie (OM) vervolgt, de rechter beslist.
8 | Zet de rechters in de goede volgorde: van eerste zaak tot hoogste rechter. | Rechtbank > Gerechtshof (hoger beroep) > Hoge Raad (cassatie) | Ben je het niet eens met de rechtbank, dan kun je in hoger beroep bij het gerechtshof. Daarna kan cassatie bij de Hoge Raad.
`);
tikken('recht', `
6 | Tik alle rechten aan die een verdachte heeft. | *zwijgrecht ; *recht op een advocaat ; recht om de rechter zelf te kiezen ; *onschuldig tot het tegendeel bewezen is | Een verdachte hoeft niet mee te werken aan zijn eigen veroordeling. Hij heeft recht op een advocaat. Hij is onschuldig tot de rechter anders beslist.
`);
saboteurs('recht', `
7 | Lees de uitleg over het strafrecht. | De politie zoekt uit wat er is gebeurd. ; *[De politie]{De rechter} bepaalt welke straf de verdachte krijgt. ; De officier van justitie vraagt een straf. ; De rechter beslist of iemand schuldig is. | de rechter / rechter / De politie bepaalt niet welke straf de verdachte krijgt / Niet de politie bepaalt welke straf de verdachte krijgt / Niet de politie maar de rechter bepaalt welke straf de verdachte krijgt / bepaalt niet welke straf de verdachte krijgt / De rechter bepaalt de straf / Alleen de rechter | Alleen de rechter legt een straf op. De officier van justitie eist een straf, de politie spoort op.
`);

tikken('basiswaarden', `
4 | Tik alles aan waaruit blijkt dat iedereen gelijkwaardig is. | *iedereen mag meedoen met het spel ; alleen jongens mogen voetballen ; *iedereen krijgt een beurt ; *iedereen wordt eerlijk behandeld | Gelijkwaardig betekent: iedereen telt even zwaar mee, hoe je ook bent.
5 | Tik alle voorbeelden van solidariteit aan. | *geld inzamelen voor mensen na een overstroming ; *boodschappen doen voor een zieke buurvrouw ; alleen voor jezelf zorgen ; *meebetalen aan zorg voor anderen via belasting | Solidariteit is opkomen voor elkaar en elkaar helpen, ook als je de ander niet kent.
`);
saboteurs('basiswaarden', `
5 | Lees de uitleg over de basiswaarden. | De democratische rechtsstaat heeft drie basiswaarden. ; *Die zijn vrijheid, gelijkwaardigheid en [rijkdom]. ; Vrijheid betekent dat je zelf keuzes mag maken. ; Gelijkwaardig betekent dat iedereen evenveel telt. | solidariteit | De drie basiswaarden zijn vrijheid, gelijkwaardigheid en solidariteit.
`);

tikken('normen', `
3 | Tik alle normen aan: afspraken over hoe je je gedraagt. | *je zegt dankjewel ; eerlijkheid ; *je wacht op je beurt ; *je ruimt je spullen op ; vriendschap | Een norm is een regel voor gedrag (wat je doet). Eerlijkheid en vriendschap zijn waarden: wat je belangrijk vindt.
`);
saboteurs('normen', `
5 | Lees wat Lisa schrijft over waarden en normen. | Een waarde is iets wat je belangrijk vindt. ; Eerlijkheid is een waarde. ; *Een norm is [iets wat je belangrijk vindt]{een regel/een gedragsregel/een regel voor gedrag/een regel voor hoe je je gedraagt/niet iets wat je belangrijk vindt}. ; Normen verschillen soms per land of per gezin. | een regel / regel / gedragsregel / een gedragsregel / regel voor gedrag / een regel voor gedrag / een regel voor hoe je je gedraagt / regel voor hoe je je gedraagt / Een norm is niet iets wat je belangrijk vindt / niet iets wat je belangrijk vindt / is niet iets wat je belangrijk vindt / een regel over hoe je je gedraagt / regel over hoe je je gedraagt / een regel over gedrag / hoe je je gedraagt / hoe je je hoort te gedragen / een regel voor hoe je je hoort te gedragen | Een norm is een regel voor gedrag die bij een waarde hoort. Bij eerlijkheid hoort de norm: je liegt niet.
`);

volgordes('dialoog', `
4 | Zo voer je een goed klassengesprek. Zet de stappen in de goede volgorde. | Je luistert naar wat de ander zegt > Je vraagt door als je iets niet snapt > Je vertelt je eigen mening met een argument > Je zoekt samen naar wat jullie allebei vinden | In een dialoog luister je eerst en vraag je door. Daarna geef je je mening.
`);
tikken('dialoog', `
5 | Tik alle zinnen aan die een argument geven. | *Ik vind dit, omdat het veilig is ; Jij snapt er niks van ; *Een reden daarvoor is dat het gezond is ; Dat is gewoon zo ; *Uit onderzoek blijkt dat het helpt | Een argument is een reden waarom je iets vindt. "Jij snapt er niks van" valt de persoon aan, niet de mening.
`);

saboteurs('dilemma', `
6 | Lees de uitleg over een dilemma. | Bij een dilemma moet je kiezen tussen twee dingen. ; Beide keuzes hebben voor- en nadelen. ; *Bij een dilemma is er [altijd één]{niet altijd één} antwoord dat goed is. ; Je weegt de waarden tegen elkaar af. | niet altijd één / niet altijd / meerdere / Bij een dilemma is er niet altijd één antwoord dat goed is / Bij een dilemma is er geen antwoord dat voor iedereen goed is / geen antwoord dat voor iedereen goed is / Er is niet één goed antwoord / niet één goed antwoord / meerdere antwoorden / er is geen goed antwoord / geen goed antwoord / niet één / nooit één / geen / niet maar één | Bij een dilemma is er geen antwoord dat voor iedereen goed is. Je weegt waarden af en legt uit waarom je kiest.
`);
tikken('dilemma', `
7 | De gemeente wil camera's in het centrum. Tik alle argumenten aan die vóór camera's zijn. | *Het wordt veiliger op straat ; Je privacy wordt minder ; *Daders worden sneller gepakt ; Het kost veel geld ; *Mensen voelen zich veiliger | Bij dit dilemma botsen veiligheid en privacy. De andere argumenten zijn tegenargumenten.
`);

tikken('identiteit', `
3 | Tik alle groepen aan waar een kind bij kan horen. | *een gezin ; *een sportclub ; *een klas ; een land op de maan | Je hoort bij veel groepen tegelijk: je gezin, je klas, je club.
`);
saboteurs('identiteit', `
5 | Lees de uitleg over identiteit. | Je identiteit is wie je bent. ; Groepen waar je bij hoort, horen bij je identiteit. ; *Je identiteit [blijft je hele leven precies hetzelfde]{verandert/kan veranderen/ontwikkelt zich/groeit mee/wordt anders/blijft niet hetzelfde/blijft niet je hele leven precies hetzelfde/blijft niet je hele leven hetzelfde/blijft je hele leven niet hetzelfde}. ; Je kunt meerdere identiteiten tegelijk hebben. | verandert / kan veranderen / ontwikkelt zich / groeit mee / wordt anders / blijft niet hetzelfde / niet hetzelfde / blijft niet je hele leven precies hetzelfde / blijft niet je hele leven hetzelfde / verandert steeds / kan anders worden / blijft niet altijd hetzelfde / verandert als je ouder wordt / verandert soms / kan later veranderen / kan later anders worden | Je identiteit ontwikkelt zich. Wat je belangrijk vindt, kan veranderen.
`);

tikken('diversiteit', `
4 | Tik alles aan waarin mensen van elkaar kunnen verschillen. | *de taal die ze thuis spreken ; *hun geloof ; *of ze een beperking hebben ; *hoe hun gezin eruitziet ; of ze mensenrechten hebben | Mensen verschillen in veel dingen, maar iedereen heeft dezelfde mensenrechten.
`);
saboteurs('diversiteit', `
6 | Lees de uitleg over diversiteit. | In Nederland wonen mensen met veel verschillende achtergronden. ; Dat noemen we diversiteit. ; *Volgens de Grondwet moeten mensen met een andere achtergrond [anders]{gelijk/niet anders} behandeld worden. ; Iedereen in Nederland heeft recht op gelijke behandeling. | gelijk / gelijk behandeld / niet anders / hetzelfde / precies hetzelfde / net zo | Artikel 1 van de Grondwet zegt: iedereen wordt in gelijke gevallen gelijk behandeld.
`);

tikken('levensbeschouwing', `
5 | Tik alle levensbeschouwingen aan. | *christendom ; *islam ; *humanisme ; *jodendom ; voetbal | Christendom, islam, jodendom en humanisme zijn levensbeschouwingen. Een levensbeschouwing kan religieus zijn of niet.
`);
volgordes('levensbeschouwing', `
5 | Zet deze godsdiensten in de volgorde waarin ze ontstonden. Begin bij de oudste. | jodendom > christendom > islam | Het jodendom is het oudst. Daarna kwam het christendom, en in de zevende eeuw de islam.
`);
saboteurs('levensbeschouwing', `
6 | Lees de uitleg over vrijheid van godsdienst. | In Nederland geldt vrijheid van godsdienst. ; Je mag zelf kiezen wat je gelooft. ; *De overheid [bepaalt welk geloof het beste is]{bepaalt niet welk geloof het beste is/kiest geen geloof/bepaalt dat niet}. ; Je mag ook niet geloven. | bepaalt niet welk geloof het beste is / kiest geen geloof / bepaalt dat niet / bepaalt niet / geen / niet / niemand / De overheid is neutraal / is neutraal / neutraal / bemoeit zich niet met geloof / mag niet bepalen welk geloof het beste is / mag dat niet bepalen | De overheid is neutraal: ze kiest geen geloof en beschermt de vrijheid van iedereen.
`);

tikken('discriminatie', `
5 | Tik alle voorbeelden van discriminatie aan. | *Een sollicitant krijgt geen baan vanwege zijn achternaam ; Een leerling krijgt een onvoldoende omdat hij niet geleerd heeft ; *Een meisje mag niet meedoen omdat ze een hoofddoek draagt ; *Een man in een rolstoel wordt geweigerd bij de club | Discriminatie is mensen ongelijk behandelen om wie ze zijn. Bijvoorbeeld om hun afkomst of geloof.
`);
saboteurs('discriminatie', `
6 | Lees de uitleg over vooroordelen. | Een vooroordeel is een mening over iemand voordat je hem kent. ; *Een vooroordeel is [hetzelfde als discriminatie]{geen discriminatie/niet hetzelfde als discriminatie/niet hetzelfde/iets anders dan discriminatie}. ; Bij discriminatie behandel je iemand echt anders. ; Bij discriminatie kun je een melding doen bij een meldpunt. | geen discriminatie / niet hetzelfde als discriminatie / niet hetzelfde / iets anders dan discriminatie / verschilt van discriminatie / iets anders / anders dan discriminatie / niet altijd discriminatie | Een vooroordeel zit in je hoofd. Discriminatie is wat je doet: iemand ongelijk behandelen.
`);

volgordes('migratie', `
8 | Zo gaat een asielaanvraag. Zet de stappen in de goede volgorde. | Iemand vlucht en komt in Nederland aan > Hij vraagt asiel aan > De IND onderzoekt het verhaal > De IND beslist of hij mag blijven | De IND (Immigratie- en Naturalisatiedienst) beslist over asiel. Daarbij kijkt ze of iemand echt gevaar loopt.
`);
tikken('migratie', `
6 | Tik alle redenen aan waarom mensen migreren. | *werk ; *oorlog in hun land ; *studie ; *bij familie gaan wonen ; omdat het in Nederland vaak regent | Mensen migreren om werk, studie, familie of omdat ze vluchten voor oorlog of vervolging.
`);
saboteurs('migratie', `
7 | Lees de uitleg over vluchtelingen. | Een vluchteling is iemand die zijn land moet ontvluchten. ; Dat komt door oorlog of vervolging. ; *Een arbeidsmigrant is [ook een vluchteling]{geen vluchteling/niet een vluchteling}. ; Het Vluchtelingenverdrag beschermt vluchtelingen. | geen vluchteling / niet een vluchteling / komt om te werken / komt hier werken / komt voor werk / geld verdienen / iemand die komt werken / iemand die voor werk komt / iemand die hier komt werken / niet altijd een vluchteling / geen | Een arbeidsmigrant komt vrijwillig voor werk en is geen vluchteling.
`);

tikken('meedoen', `
4 | Tik alles aan waarmee je iets doet voor anderen. | *helpen bij de buurtschoonmaak ; *een oudere buurvrouw helpen ; *vrijwilliger zijn bij de sportclub ; de hele dag gamen | Vrijwilligerswerk en burenhulp maken de samenleving sterker.
`);
saboteurs('meedoen', `
5 | Lees wat Ahmed vertelt over vrijwilligerswerk. | Mijn moeder is trainer bij mijn voetbalclub. ; Ze krijgt daar geen loon voor. ; *Daarom is het [geen vrijwilligerswerk]{wel vrijwilligerswerk/vrijwilligerswerk}. ; Veel clubs bestaan dankzij vrijwilligers. | wel vrijwilligerswerk / wel / vrijwilligerswerk / juist vrijwilligerswerk / juist wel vrijwilligerswerk | Vrijwilligerswerk doe je juist zonder loon, voor anderen of de samenleving.
`);

volgordes('duurzaam', `
4 | Wat gebeurt er met plastic dat je goed weggooit? Zet de stappen in de goede volgorde. | Je doet plastic in de plasticbak > De vuilniswagen haalt het op > Het plastic wordt gesorteerd > Er worden nieuwe spullen van gemaakt | Door afval te scheiden kan het opnieuw gebruikt worden: recyclen.
`);
tikken('duurzaam', `
4 | Tik alles aan wat goed is voor het milieu. | *de fiets nemen in plaats van de auto ; *het licht uitdoen ; elke dag lang douchen ; *spullen repareren ; *tweedehands kopen | Minder energie en grondstoffen gebruiken is goed voor het milieu.
`);
saboteurs('duurzaam', `
6 | Lees de uitleg over het klimaat. | Bij het verbranden van olie, gas en kolen komt CO2 vrij. ; *CO2 maakt de aarde [kouder]. ; Daardoor verandert het klimaat. ; Landen maakten in het Klimaatakkoord van Parijs afspraken. | warmer / CO2 maakt de aarde niet kouder maar warmer / CO2 maakt de aarde warmer / niet kouder maar warmer / heter / steeds warmer / niet kouder | CO2 is een broeikasgas: het houdt warmte vast en de aarde wordt warmer.
`);

volgordes('geld', `
4 | Je wilt een fiets kopen. Zet de stappen in de goede volgorde. | Je kijkt hoeveel de fiets kost > Je spaart elke week een deel van je zakgeld > Je hebt genoeg gespaard > Je koopt de fiets | Sparen is geld opzij zetten voor later. Zo kun je iets duurs kopen zonder te lenen.
6 | Zo maak je een begroting. Zet de stappen in de goede volgorde. | Je schrijft op hoeveel geld je krijgt > Je schrijft je vaste uitgaven op > Je kijkt wat er overblijft > Je besluit hoeveel je spaart en uitgeeft | Een begroting begint met inkomsten, dan vaste lasten. Wat overblijft kun je sparen of uitgeven.
`);
tikken('geld', `
3 | Tik alle manieren aan om te betalen. | *met munten en briefjes ; *met een pinpas ; *met je telefoon ; met een knuffel | Je kunt contant betalen, pinnen of met je telefoon betalen.
5 | Tik alle vaste lasten aan. | *huur ; *energie ; een bioscoopkaartje ; *zorgverzekering ; een nieuwe game | Vaste lasten betaal je elke maand, zoals huur, energie en verzekering.
`);
saboteurs('geld', `
5 | Lees wat Tim vertelt over lenen. | Ik wilde een nieuwe telefoon van 300 euro. ; Ik kocht hem met achteraf betalen. ; *Bij achteraf betalen [hoef je het geld nooit te betalen]{moet je het geld wel betalen/moet je het geld later betalen/moet je het geld terugbetalen/moet je het geld altijd betalen/moet je het wel betalen/moet je wel betalen/moet je terugbetalen/moet je het later betalen}. ; Nu moet ik elke maand een deel terugbetalen. | moet je het geld wel betalen / moet je het geld later betalen / moet je het geld terugbetalen / moet je wel betalen / moet je het wel betalen / moet je terugbetalen / wel betalen / niet gratis / moet je later betalen / later betalen / moet je alsnog betalen / alsnog betalen / moet je toch betalen / toch betalen / altijd betalen / moet je altijd betalen / moet je het geld later terugbetalen / moet je het later terugbetalen / terugbetalen | Achteraf betalen is een vorm van lenen. Je moet het altijd terugbetalen, soms met extra kosten.
`);

volgordes('verzorgingsstaat', `
8 | Zo werkt de WW. Zet de stappen in de goede volgorde. | Je werkt en je werkgever betaalt premie > Je raakt je baan kwijt > Je vraagt een uitkering aan bij het UWV > Je krijgt een tijdje een uitkering en zoekt nieuw werk | De WW is een werknemersverzekering: werkgevers betalen premie, en wie werkloos wordt, krijgt tijdelijk een uitkering.
`);
tikken('verzorgingsstaat', `
6 | Tik alle voorzieningen van de verzorgingsstaat aan. | *AOW voor ouderen ; *kinderbijslag ; *bijstand ; een gratis auto ; *WW bij werkloosheid | De verzorgingsstaat zorgt voor bestaanszekerheid: AOW, kinderbijslag, bijstand, WW en meer.
`);
saboteurs('verzorgingsstaat', `
9 | Lees de uitleg over de verzorgingsstaat. | De AOW is een volksverzekering voor ouderen. ; De bijstand is een vangnet als je geen ander inkomen hebt. ; *De verzorgingsstaat wordt betaald uit [de winst van de koning]{belasting en premies/belastingen/premies/belasting}. ; Werkenden betalen belasting en premies. | belasting en premies / belastingen / premies / De verzorgingsstaat wordt niet betaald uit de winst van de koning / wordt niet betaald uit de winst van de koning / niet uit de winst van de koning / De verzorgingsstaat wordt niet uit de winst van de koning betaald / wordt niet uit de winst van de koning betaald / niet uit de winst van de koning betaald / belastinggeld / premies en belastingen / belastingen en premies / premies en belasting / belastinggeld en premies / premies en belastinggeld / geld van belastingen / geld van de belasting | De verzorgingsstaat wordt betaald uit belastingen en premies.
`);

volgordes('nieuws', `
5 | Zo maakt een journalist een nieuwsbericht. Zet de stappen in de goede volgorde. | De journalist hoort over een gebeurtenis > Hij zoekt uit wat er echt gebeurd is > Hij checkt het bij minstens twee bronnen > Hij schrijft het bericht en de redactie controleert het | Goede journalisten controleren hun informatie bij meerdere bronnen voordat ze iets publiceren.
`);
tikken('nieuws', `
4 | Welke woorden laten zien dat het een mening is? | Het museum gaat morgen open. ; *Ik vind ; *het mooiste ; *volgens mij ; Er kwamen 500 bezoekers. | Een mening herken je aan woorden als "ik vind". Of "volgens mij" en "het mooiste". Een feit kun je controleren.
`);
saboteurs('nieuws', `
5 | Lees wat Mila vertelt over feiten en meningen. | Een feit kun je controleren. ; "Amsterdam is de hoofdstad van Nederland" is een feit. ; *"Voetbal is de leukste sport" is een [feit]. ; Een mening is wat iemand vindt. | mening / een mening / geen feit / is geen feit / "Voetbal is de leukste sport" is geen feit / "Voetbal is de leukste sport" is een mening / Voetbal is de leukste sport is geen feit / 'Voetbal is de leukste sport' is geen feit / Voetbal is de leukste sport is een mening / 'Voetbal is de leukste sport' is een mening | "De leukste sport" is wat iemand vindt: een mening.
`);

volgordes('online', `
5 | Je wordt online gepest. Zet de stappen in de goede volgorde. | Je reageert niet terug > Je maakt een schermafbeelding als bewijs > Je blokkeert of meldt degene die pest > Je vertelt het aan een volwassene die je vertrouwt | Niet terugpesten, bewijs bewaren, blokkeren en melden, en praten met iemand die je vertrouwt. | 0 1 3 2
`);
tikken('online', `
3 | Tik alles aan wat je beter niet online deelt. | *je adres ; *je wachtwoord ; een tekening van een kat ; *je telefoonnummer ; je lievelingskleur | Persoonlijke gegevens zoals je adres, telefoonnummer en wachtwoord deel je niet online.
`);
saboteurs('online', `
4 | Lees de tips voor een sterk wachtwoord. | Gebruik een lang wachtwoord. ; *Gebruik [je naam en geboortedatum]{een lange zin die niemand kan raden}, dan onthoud je het goed. ; Gebruik niet overal hetzelfde wachtwoord. ; Vertel je wachtwoord aan niemand. | een lange zin die niemand kan raden / een lang wachtwoord / een sterk wachtwoord / een moeilijk wachtwoord / niemand kan raden / niet je naam en geboortedatum / gebruik niet je naam en geboortedatum / gebruik nooit je naam en geboortedatum / willekeurige woorden / een lange zin / iets wat niemand kan raden / niet je naam | Je naam en geboortedatum zijn makkelijk te raden. Een lange zin is veel sterker. Een rij willekeurige woorden ook.
`);

tikken('beinvloeding', `
5 | Tik alle trucs aan die reclame gebruikt. | *een bekende influencer ; *"Nu met 50% korting!" ; *"Op is op" ; de echte prijs eerlijk vergelijken | Reclame maakt het aantrekkelijk met bekende mensen, kortingen en haast ("op is op").
`);
saboteurs('beinvloeding', `
7 | Lees de uitleg over algoritmes. | Sociale media gebruiken algoritmes. ; Een algoritme kiest welke berichten jij ziet. ; *Het algoritme laat iedereen [precies dezelfde]{andere/verschillende/niet dezelfde} berichten zien. ; Zo kun je in een filterbubbel komen. | andere / verschillende / wat bij jou past / niet dezelfde / andere berichten / verschillende berichten / iedereen iets anders / iedereen andere berichten / Het algoritme laat niet iedereen precies dezelfde berichten zien / Het algoritme laat niet iedereen dezelfde berichten zien / laat niet iedereen precies dezelfde berichten zien / laat niet iedereen dezelfde berichten zien / niet precies dezelfde / niet precies dezelfde berichten | Het algoritme toont elke gebruiker andere berichten, passend bij wat je eerder bekeek.
`);

volgordes('desinfo', `
6 | Zo check je of een bericht klopt. Zet de stappen in de goede volgorde. | Je stopt even voordat je het deelt > Je kijkt wie het bericht maakte > Je zoekt of betrouwbare bronnen hetzelfde melden > Pas dan beslis je of je het deelt | Eerst stoppen, dan de bron checken en vergelijken met betrouwbare bronnen.
`);
tikken('desinfo', `
6 | Tik alle signalen aan dat een bericht nepnieuws kan zijn. | *alles in HOOFDLETTERS ; *geen bron vermeld ; *"Deel dit voordat het wordt verwijderd!" ; een bekende krant als bron ; *een vreemd webadres | Nepnieuws herken je aan schreeuwerige koppen, geen bron, haast om te delen en vreemde webadressen.
`);
saboteurs('desinfo', `
6 | Lees de uitleg over deepfakes. | Een deepfake is een nepvideo die met AI is gemaakt. ; Iemand lijkt dan iets te zeggen wat hij nooit zei. ; *Een deepfake herken je [altijd meteen]{niet altijd/niet meteen/vaak niet/soms niet/niet altijd meteen}. ; Kijk daarom goed naar de bron. | niet altijd / niet meteen / vaak niet / soms niet / moeilijk te herkennen / moeilijk / niet makkelijk / lastig | Deepfakes zijn vaak heel echt. Je herkent ze niet altijd, daarom is de bron zo belangrijk.
`);

// ---------- tweede reeks: meer keuze, zodat dezelfde opgave minder vaak terugkomt ----------
volgordes('inspraak', `
5 | Zo maak je samen een compromis. Zet de stappen in de goede volgorde. | Iedereen vertelt wat hij wil > Je zoekt wat jullie allebei belangrijk vinden > Iedereen geeft een beetje toe > Jullie spreken samen een oplossing af | Bij een compromis geeft iedereen een beetje toe. Zo komt er een oplossing voor iedereen.
`);
saboteurs('inspraak', `
5 | Lees de uitleg over meerderheid en minderheid. | Bij stemmen beslist meestal de meerderheid. ; De meerderheid is meer dan de helft. ; *In een democratie is de minderheid [niet belangrijk]{ook belangrijk/belangrijk/wel belangrijk}. ; Een goede democratie beschermt ook de minderheid. | ook belangrijk / belangrijk / wel belangrijk / ook heel belangrijk / In een democratie is de minderheid ook belangrijk / In een democratie is de minderheid wel belangrijk / In een democratie is de minderheid belangrijk | In een democratie beslist de meerderheid, maar de minderheid wordt gehoord en beschermd.
`);
saboteurs('bestuur', `
4 | Lees wat Emma vertelt over haar gemeente. | In mijn gemeente is een gemeentehuis. ; Daar kun je een paspoort aanvragen. ; *De gemeenteraad wordt gekozen door de [koning]{inwoners/mensen}. ; De gemeenteraad beslist over plannen voor de stad. | inwoners / de inwoners / de mensen / De gemeenteraad wordt niet gekozen door de koning / wordt niet gekozen door de koning / niet door de koning / De gemeenteraad wordt niet door de koning gekozen / wordt niet door de koning gekozen / niet door de koning gekozen / burgers / de burgers / kiezers / de kiezers / het volk / de bevolking / bewoners / de inwoners van de gemeente | De inwoners kiezen de gemeenteraad, elke vier jaar.
`);
volgordes('bestuur', `
4 | Zet deze bestuurslagen in de goede volgorde: van klein naar groot. | gemeente > provincie > Rijk > Europese Unie | De gemeente is het dichtst bij je. Daarna komen de provincie, het Rijk en de EU.
`);
saboteurs('rijk', `
6 | Lees de uitleg over de regering. | De regering bestaat uit de koning en de ministers. ; De minister-president is de leider van het kabinet. ; *De [Tweede Kamer]{regering} voert de wetten uit. ; De Tweede Kamer controleert de regering. | regering / de regering / ministers / De Tweede Kamer voert de wetten niet uit / voert de wetten niet uit / kabinet / het kabinet / de ministers | De regering voert de wetten uit. De Tweede Kamer maakt mee de wetten en controleert de regering.
`);
saboteurs('verkiezingen', `
5 | Lees wat Bram vertelt over stemmen. | Mijn vader ging stemmen in een school. ; Hij nam zijn stempas en zijn identiteitsbewijs mee. ; *In het stemhokje zei [een buurman] wat hij moest kiezen. ; Stemmen is geheim. | niemand / niet / niemand zei / zelf / koos hij zelf / alleen / hij zelf / mocht hij zelf kiezen / koos mijn vader zelf / niemand iets | Stemmen is vrij en geheim: niemand mag je in het stemhokje vertellen wat je kiest.
`);
volgordes('verkiezingen', `
8 | Zet de stappen van de formatie in de goede volgorde. | De Tweede Kamer wijst een verkenner aan > Een informateur onderzoekt welke partijen kunnen samenwerken en begeleidt het akkoord > Een formateur zoekt de ministers > De koning beëdigt het kabinet | Na de verkiezingen zoeken verkenner, informateur en formateur een coalitie en een nieuw kabinet.
`);
saboteurs('europa', `
9 | Lees de uitleg over de instellingen van de EU. | De Europese Commissie bestaat uit één commissaris per lidstaat. ; *Het Europees Parlement wordt [benoemd door de regeringen]{gekozen/door de burgers gekozen/gekozen door de burgers/niet benoemd door de regeringen/niet door de regeringen benoemd}. ; In de Raad van de EU zitten ministers van de lidstaten. ; De Europese Raad bestaat uit de regeringsleiders. | gekozen / door de burgers gekozen / burgers / Het Europees Parlement wordt niet benoemd door de regeringen / niet benoemd door de regeringen / wordt niet benoemd door de regeringen / Het Europees Parlement wordt niet door de regeringen benoemd / wordt niet door de regeringen benoemd / niet door de regeringen benoemd / gekozen door burgers / gekozen door de inwoners / door de inwoners gekozen / gekozen door het volk / door het volk gekozen / gekozen door kiezers / gekozen door de kiezers / door de kiezers gekozen / door burgers gekozen / rechtstreeks gekozen / door de inwoners van de EU gekozen | Het Europees Parlement wordt gekozen door de burgers van de EU.
`);
volgordes('regels', `
2 | Zo ga je naar de wc. Zet de stappen in de goede volgorde. | Je steekt je vinger op > De juf zegt dat het mag > Je pakt het wc-kaartje > Je gaat rustig naar de wc | Regels houden de klas rustig.
`);
saboteurs('regels', `
3 | Lees wat Fleur vertelt over de regels in de klas. | In onze klas hebben we samen regels gemaakt. ; We steken onze vinger op als we iets willen zeggen. ; *Als iemand praat, [praten we er doorheen]{luisteren we/zijn we stil}. ; We ruimen samen de klas op. | luisteren we / luisteren / zijn we stil / Als iemand praat, praten we er niet doorheen / praten we er niet doorheen / we praten er niet doorheen / Als iemand praat praten we er niet doorheen / luisteren we goed / zijn we stil en luisteren we / praten we niet / zijn wij stil / luisteren wij | Als iemand praat, luister je. Dan kan iedereen zijn beurt krijgen.
`);
volgordes('grondrechten', `
4 | Zet deze wetten in de goede volgorde: van belangrijkst naar minder belangrijk. | de Grondwet > een gewone wet van het Rijk > een regel van de gemeente | De Grondwet is het belangrijkst. Andere wetten en regels moeten ermee kloppen.
`);
saboteurs('mensenrechten', `
5 | Lees de uitleg over de rechten van het kind. | Het Kinderrechtenverdrag geldt voor iedereen onder de 18. ; Kinderen hebben recht op onderwijs. ; Kinderen hebben recht op bescherming tegen geweld. ; *Kinderen mogen [nooit] hun mening geven. | wel / wel hun mening geven / mogen wel hun mening geven / altijd / mogen hun mening geven / Kinderen mogen hun mening geven / mogen altijd hun mening geven / Kinderen mogen altijd hun mening geven / ook / gewoon / best | Kinderen hebben het recht hun mening te geven over zaken die hen aangaan.
`);
tikken('machten', `
8 | Tik alles aan wat bij de wetgevende macht hoort. | *de regering ; *de Staten-Generaal ; de rechtbank ; de politie | De wetgevende macht bestaat in Nederland uit de regering en het parlement (Staten-Generaal) samen.
`);
saboteurs('recht', `
5 | Lees wat Lucas vertelt over de politie. | De politie zorgt voor veiligheid op straat. ; De politie helpt bij ongelukken. ; *[De politie]{De rechter} bepaalt of iemand naar de gevangenis gaat. ; De politie houdt verdachten aan. | de rechter / rechter / De politie bepaalt niet of iemand naar de gevangenis gaat / Niet de politie bepaalt of iemand naar de gevangenis gaat / Niet de politie maar de rechter bepaalt of iemand naar de gevangenis gaat / bepaalt niet of iemand naar de gevangenis gaat / Alleen de rechter / De rechter bepaalt dat | De rechter beslist over straffen. De politie houdt verdachten aan en zoekt uit wat er gebeurde.
`);
volgordes('recht', `
6 | Zo werkt HALT bij een jongere die iets vernielde. Zet de stappen in de goede volgorde. | De politie betrapt de jongere > De jongere wordt naar HALT gestuurd > De jongere doet een leerstraf en praat met de benadeelde > Er komt geen strafblad | HALT is een kans om een fout goed te maken zonder strafblad. Het is voor jongeren vanaf 12 jaar.
`);
saboteurs('basiswaarden', `
3 | Lees wat een kind vertelt. | In onze klas zitten kinderen uit veel landen. ; We zijn allemaal anders. ; *Daarom tellen sommige kinderen meer mee dan anderen. ; Iedereen is evenveel waard. | evenveel / even zwaar / iedereen telt mee / Daarom tellen sommige kinderen niet meer mee dan anderen / tellen sommige kinderen niet meer mee dan anderen / niet meer mee dan anderen / Iedereen telt evenveel mee / even veel / alle kinderen / Alle kinderen tellen evenveel mee / Daarom tellen alle kinderen evenveel mee / Alle kinderen tellen mee / alle kinderen evenveel / iedereen telt evenveel / Daarom telt iedereen evenveel mee / Daarom telt elk kind evenveel mee | Iedereen is gelijkwaardig: iedereen telt evenveel mee, ook als je anders bent.
`);
volgordes('dialoog', `
3 | Je bent het niet eens met een vriend. Zet de stappen in de goede volgorde. | Je laat je vriend uitpraten > Je zegt rustig wat jij vindt > Jullie zoeken samen een oplossing | Uitpraten, rustig vertellen en samen een oplossing zoeken. | 1 0 2
`);
saboteurs('dialoog', `
5 | Lees de tips voor een goede discussie. | Laat de ander uitpraten. ; Geef argumenten voor je mening. ; *Val [de persoon]{de mening/het argument/de argumenten/de mening van de ander/het argument van de ander/het standpunt} aan als je het niet eens bent. ; Je mag van mening veranderen. | de mening / het argument / de argumenten / de mening van de ander / het argument van de ander / het standpunt / niet de persoon / Val de persoon niet aan als je het niet eens bent / Val niet de persoon aan als je het niet eens bent / Val de persoon niet aan / Val niet de persoon aan / de persoon niet / reageer op het argument / op het argument / het idee / iemands mening / zijn mening | In een goede discussie bespreek je de mening en de argumenten, niet de persoon.
`);
volgordes('dilemma', `
6 | Zo denk je na over een dilemma. Zet de stappen in de goede volgorde. | Je zegt wat het dilemma is > Je zoekt argumenten voor beide keuzes > Je weegt af welke waarde jij belangrijker vindt > Je kiest en legt uit waarom | Bij een dilemma weeg je argumenten en waarden af. Je legt uit waarom je kiest.
`);
tikken('identiteit', `
5 | Tik alles aan wat bij je identiteit kan horen. | *je hobby's ; *je taal ; *je geloof of levensovertuiging ; *de groepen waar je bij hoort ; het weer van vandaag | Je identiteit bestaat uit veel dingen. Wat je doet, waar je bij hoort en wat je belangrijk vindt.
`);
saboteurs('diversiteit', `
4 | Lees wat Zoë vertelt over gezinnen. | Gezinnen zien er verschillend uit. ; Sommige kinderen hebben twee moeders. ; *Een gezin bestaat [altijd]{niet altijd/soms/meestal/vaak} uit een vader, een moeder en kinderen. ; Ook een opa die voor zijn kleinkind zorgt, kan een gezin zijn. | niet altijd / soms / verschillend / meestal / vaak / lang niet altijd | Gezinnen zijn er in allerlei vormen. Er is niet één goede vorm.
`);
saboteurs('levensbeschouwing', `
5 | Lees de uitleg over feestdagen. | Christenen vieren Kerstmis. ; Moslims vieren het Suikerfeest. ; *Joden vieren [Divali]{geen Divali/Chanoeka/Chanoekah/Pesach/Pesah/Jom Kipoer/Jom Kippoer/Poerim/Soekot/Rosj Hasjana/Sjavoeot/Sjabbat}. ; Hindoes vieren Divali, het lichtjesfeest. | Chanoeka / Chanoekah / Pesach / Pesah / Jom Kipoer / Jom Kippoer / Poerim / Soekot / Rosj Hasjana / Sjavoeot / Sjabbat / Joden vieren Divali niet / Joden vieren geen Divali / Divali niet / geen Divali / Hindoes vieren Divali | Joden vieren onder meer Chanoeka en Pesach. Divali is een hindoeïstisch feest.
`);
volgordes('discriminatie', `
6 | Je ziet dat iemand gediscrimineerd wordt. Zet de stappen in de goede volgorde. | Je zorgt dat je zelf veilig bent > Je steunt degene die het overkomt > Je vertelt het aan een volwassene of docent > Je meldt het bij een meldpunt discriminatie | Veilig blijven, steunen, vertellen en melden. | 0 2 1 3
`);
saboteurs('meedoen', `
4 | Lees wat Jesse vertelt over de buurt. | In onze straat hielden we een opruimdag. ; Iedereen hielp mee. ; *Daarna lag er [nog meer]{minder/geen/niet meer} afval op straat. ; De buurt zag er weer mooi uit. | minder / geen / minder afval / geen afval / Daarna lag er niet meer afval op straat / niet meer afval / bijna geen / veel minder / bijna niets | Door samen op te ruimen lag er minder afval op straat.
`);
saboteurs('duurzaam', `
4 | Lees de uitleg over afval scheiden. | Glas gaat in de glasbak. ; Papier gaat in de papierbak. ; *Batterijen [gooi je bij het gewone afval]{lever je in/gooi je in de batterijenbak/breng je naar klein chemisch afval/breng je naar een inzamelpunt/gooi je niet bij het gewone afval}. ; Groente- en fruitafval gaat in de groene bak. | lever je in / gooi je in de batterijenbak / breng je naar klein chemisch afval / breng je naar een inzamelpunt / inleveren / in de batterijenbak / klein chemisch afval / Batterijen gooi je niet bij het gewone afval / gooi je niet bij het gewone afval / niet bij het gewone afval / lever je in bij de winkel / lever je in bij de supermarkt / lever je in de winkel in / in de winkel / breng je naar de winkel / breng je naar de supermarkt / gooi je in de batterijbak / in de batterijbak / in een speciale bak / gooi je in een speciale bak / in een aparte bak / breng je naar de milieustraat / lever je apart in / bij het klein chemisch afval / bij een inzamelpunt | Batterijen zijn gevaarlijk afval: je levert ze in bij een inzamelpunt.
`);
volgordes('duurzaam', `
7 | Zet de afvalladder in de goede volgorde: van beste naar slechtste keuze. | afval voorkomen > hergebruiken > recyclen > verbranden > storten | Afval voorkomen is het best. Storten is het slechtst. Dat heet de ladder van Lansink.
`);
saboteurs('geld', `
3 | Lees wat Sophie vertelt over haar spaarpot. | Ik krijg elke week 2 euro zakgeld. ; Daarvan geef ik 1 euro uit en spaar ik 1 euro. ; *Na vier weken heb ik [8 euro]{4 euro/vier euro} gespaard. ; Ik spaar voor een boek. | 4 euro / vier euro / 4 / Na acht weken heb ik 8 euro gespaard / Na 8 weken heb ik 8 euro gespaard | Ze spaart 1 euro per week, dus na vier weken 4 euro.
`);
saboteurs('verzorgingsstaat', `
7 | Lees de uitleg over belasting. | De overheid heft belasting. ; Met dat geld betaalt ze bijvoorbeeld wegen en onderwijs. ; *Wie meer verdient, betaalt in Nederland [minder]{meer/juist meer} belasting. ; Dat heet een progressief belastingstelsel. | meer / juist meer | Bij een progressief stelsel betaal je over een hoger inkomen een hoger percentage belasting.
`);
volgordes('online', `
2 | Je ziet iets naars op de tablet. Zet de stappen in de goede volgorde. | Je stopt met kijken > Je vertelt het aan een volwassene > Samen kijken jullie wat je moet doen | Zie je iets naars? Stop en vertel het aan een volwassene.
`);
saboteurs('online', `
3 | Lees de tips voor veilig internetten. | Je deelt je wachtwoord met niemand. ; *Je [klikt op elke link]{klikt niet op elke link/klikt niet zomaar op elke link/klikt niet op links} die je krijgt. ; Je vraagt hulp als je iets naars ziet. ; Je bent online net zo aardig als in het echt. | klikt niet op elke link / klikt niet zomaar op elke link / niet op elke link / niet zomaar / niet / klikt alleen op links die je vertrouwt / klikt alleen op links die je kent / alleen op links die je vertrouwt / alleen op links die je kent / klikt niet zomaar op een link / klikt niet | Klik niet zomaar op links: ze kunnen naar nep-websites of virussen leiden.
`);
volgordes('beinvloeding', `
6 | Zo verdient een gratis app geld. Zet de stappen in de goede volgorde. | Je gebruikt de app gratis > De app verzamelt gegevens over wat je doet > De app verkoopt reclameplekken aan adverteerders > Je ziet reclame die bij jou past | Bij gratis apps betaal je vaak met je gegevens: jij bent het product.
`);
saboteurs('nieuws', `
6 | Lees de uitleg over de pers. | In Nederland is er persvrijheid. ; Journalisten mogen kritisch schrijven over de regering. ; *[De regering bepaalt]{De redactie bepaalt/Journalisten bepalen/De regering bepaalt niet} wat er in de krant staat. ; Een vrije pers helpt de macht te controleren. | De redactie bepaalt / Journalisten bepalen / De regering bepaalt niet / de redactie / journalisten / niet de regering / de krant / de krant zelf / de krant bepaalt zelf / de journalist / de journalist bepaalt / De krant bepaalt / De hoofdredacteur bepaalt | Door persvrijheid bepaalt de redactie wat er in de krant staat, niet de regering.
`);

// ===== Groep 3-5: meer tikvragen, zodat er minder meerkeuze is (ronde 9, stap 3) =====
tikken('bestuur', `
2 | Wat doet de gemeente voor je wijk? | *het afval ophalen ; *een speeltuin maken ; de koning kiezen ; *lantaarnpalen neerzetten | De gemeente zorgt voor dingen dicht bij huis. Zoals afval, speeltuinen en straatlicht.
`);
tikken('verkiezingen', `
3 | Tik aan wat bij verkiezingen hoort. | *stemmen ; *een stembiljet ; *een stemhokje ; een verjaardagstaart | Bij verkiezingen ga je naar een stemhokje. Je kleurt een vakje op het stembiljet.
`);
tikken('grondrechten', `
3 | Tik aan wat je in Nederland mag. | *zeggen wat je vindt ; *je eigen geloof kiezen ; iemand pijn doen ; *met anderen een club maken | In Nederland mag je zeggen wat je vindt. Je mag je geloof kiezen. Maar je doet niemand pijn.
`);
tikken('recht', `
3 | Tik aan wie er in een rechtszaal werkt. | *de rechter ; *de advocaat ; de bakker ; *de officier van justitie | In de rechtszaal werken de rechter en de advocaat. Ook de officier van justitie.
`);
tikken('basiswaarden', `
2 | Tik aan wat eerlijk is in de klas. | *iedereen mag meedoen ; *om de beurt praten ; alleen je vrienden laten kiezen ; *samen de regels maken | Eerlijk is: iedereen telt mee. Iedereen krijgt een beurt.
`);
tikken('dialoog', `
2 | Wat doe je als je goed luistert? | *de ander aankijken ; *laten uitpraten ; door de ander heen praten ; *een vraag stellen | Goed luisteren is aankijken en laten uitpraten. En vragen stellen.
`);
tikken('identiteit', `
2 | Tik aan wat bij jou als persoon hoort. | *je naam ; *wat je leuk vindt ; *je familie ; de kleur van de lucht | Wie je bent: je naam en je familie. En wat je leuk vindt.
`);
tikken('diversiteit', `
3 | Tik aan waarin kinderen van elkaar kunnen verschillen. | *de taal die ze thuis spreken ; *wat ze graag eten ; *hun geloof ; of ze mens zijn | Kinderen verschillen in taal, eten en geloof. Ze zijn evenveel waard.
`);
tikken('levensbeschouwing', `
3 | Tik alle gebedshuizen aan. | *kerk ; *moskee ; *synagoge ; supermarkt | In een kerk, moskee en synagoge komen gelovigen samen om te bidden.
`);
tikken('discriminatie', `
3 | Tik aan wat je kunt doen als een kind wordt buitengesloten. | *het kind vragen mee te spelen ; *het tegen de juf zeggen ; meelachen met de anderen ; *zeggen dat het niet eerlijk is | Wordt iemand buitengesloten? Haal het kind erbij of vertel het.
`);
tikken('meedoen', `
2 | Hoe help je in je buurt? | *afval oprapen ; *een buurvrouw helpen met boodschappen ; *meedoen met een opruimdag ; de straat vies maken | Meedoen is iets doen voor een ander. Of voor je buurt.
`);
tikken('duurzaam', `
1 | Tik aan wat goed is voor de aarde. | *het licht uitdoen ; *afval scheiden ; een lamp de hele nacht aanlaten ; *met de fiets gaan | Licht uit en afval scheiden is goed. Fietsen ook.
3 | Tik aan wat je opnieuw kunt gebruiken. | *een glazen pot ; *een tas ; *een oud boek ; een vieze papieren zakdoek | Veel spullen kun je opnieuw gebruiken. Dat scheelt afval.
`);
tikken('nieuws', `
2 | Tik aan waar je nieuws kunt vinden. | *het Jeugdjournaal ; *de krant ; *een nieuwssite ; een prentenboek | Nieuws vind je in het Jeugdjournaal. Ook in de krant en op internet.
`);
tikken('beinvloeding', `
3 | Tik aan wat reclame is. | *een reclamefilmpje voor een speeltje ; *een poster voor frisdrank ; het weerbericht ; *een folder van de supermarkt | Reclame wil dat je iets koopt. Het weerbericht wil dat niet.
`);
tikken('desinfo', `
3 | Tik aan wat je doet als je twijfelt of een bericht klopt. | *het vragen aan een grote mens ; *kijken of het ergens anders ook staat ; het meteen doorsturen ; *kijken wie het heeft gemaakt | Twijfel je? Stuur het niet door, maar controleer het eerst.
`);
tikken('mensenrechten', `
2 | Tik aan waar elk kind recht op heeft. | *naar school gaan ; *spelen ; *een veilig huis ; elke dag een ijsje | Elk kind heeft recht op onderwijs en spelen. En op veiligheid.
`);
tikken('normen', `
2 | Tik aan wat beleefd is. | *dank je wel zeggen ; *op je beurt wachten ; voordringen ; *hallo zeggen | Beleefd zijn is een norm. Zo zijn we vriendelijk voor elkaar.
`);

// grote ronde 22-12: vijf leerdoelen hadden alleen meerkeuze (tools/vormmeting.js). Hier een tikvraag op hun niveau.
tikken('identiteit', `
1 | Mila stelt zich voor in de klas. Tik alles aan wat ze kan vertellen. | *haar naam ; *wat ze graag doet ; *hoe oud ze is ; hoe laat het is | Je naam hoort bij jou. Wat je graag doet ook. En hoe oud je bent. De tijd zegt niets over jou.
`);
tikken('nieuws', `
1 | Tik aan wat echt nieuws kan zijn. | *De bakker in de straat gaat dicht. ; *De brug in het dorp is kapot. ; Een reus woont in de wolken. ; Een kat kan praten. | Nieuws is echt gebeurd. Reuzen en pratende katten zijn verzonnen.
`);
tikken('beinvloeding', `
1 | Tik aan wat een reclame vaak zegt. | *Het is het beste! ; *Nu nieuw! ; *Koop het snel! ; Het is een beetje saai. | Reclame zegt dat iets het beste is. Saaie dingen zegt reclame niet.
`);
tikken('dilemma', `
5 | Tik alle situaties aan die een dilemma zijn. | *Je mag één vriend meenemen, maar twee vrienden willen mee. ; *Je hebt beloofd op je broertje te passen. Je beste vriend vraagt of je hem komt helpen. ; *Je vriendin vraagt of je haar tekening mooi vindt. Jij vindt hem lelijk. ; Je kiest tussen appelsap en water. ; Het regent, dus je trekt je jas aan. | Bij een dilemma botsen twee dingen die je allebei belangrijk vindt. Kiezen tussen appelsap en water is gewoon een keuze. Bij regen een jas aantrekken ook.
`);
