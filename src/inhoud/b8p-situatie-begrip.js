// ===== Burgerschap op Niveau · eerst de situatie, dan het begrip (stap 2 "minder plat", feedback eigenaar 25-12) =====
// De eigenaar: "dan moet je de hele begrippenlijst uit je hoofd weten, ook in het begin al". Keuring 16 (25-12, keuze A):
// per begrip van groep 3-6 een korte, herkenbare situatie. Bij het oefenen krijgt een kind een begrip de eerste
// keren zo: eerst de situatie, dan het woord kiezen. De definitie ("Wat betekent ...?") komt daarna.
// Regels: leesnorm van het niveau waarop het begrip begint (groep 3-4 max 8, groep 5-6 max 12 woorden per zin),
// het woord zelf staat niet in de situatie, verzonnen namen. De derde waarde noemt begrippen die in deze situatie
// ook zouden kunnen passen; die komen dan niet als foute keuze (anders zijn er twee goede antwoorden).
// tools/situatiebegriptest.js controleert dit in CI.
function sitBegrip(id,lijst){ const t=TH[id]; t.sitBegrip=t.sitBegrip||{}; t.sitNiet=t.sitNiet||{};
  lijst.forEach(([w,tekst,niet])=>{ t.sitBegrip[w]=tekst; if(niet) t.sitNiet[w]=niet }) }

sitBegrip('inspraak',[
  ['democratie','In de klas beslist niet één kind alleen. Iedereen mag meepraten en stemmen. Hoe heet dat?',['samen beslissen','stemmen','kiezen','inspraak','stemronde','meerderheid']],
  ['meerderheid','20 van de 25 kinderen kiezen het bos. Hoe heet die grote groep?',['democratie']],
  ['minderheid','5 van de 25 kinderen kiezen de zee. Hoe heet die kleine groep?'],
  ['compromis','Noor wil voetballen. Sem wil tikkertje. Ze doen eerst voetbal en daarna tikkertje. Hoe heet zo\'n oplossing?',['samen beslissen']],
  ['leerlingenraad','Gekozen kinderen praten mee over de school. Hoe heet die groep?',['vertegenwoordiger','democratie','inspraak']],
  ['inspraak','De gemeente vraagt kinderen wat er in het nieuwe park moet komen. Hoe heet het als je zo mag meepraten?',['democratie','samen beslissen']],
  ['vertegenwoordiger','Daan is gekozen. Hij praat in de leerlingenraad namens zijn hele klas. Wat is Daan?',['leerlingenraad']],
  ['stemronde','De klas steekt de handen op. Daarna tellen we de handen. Hoe heet dat?',['stemmen','kiezen','democratie','samen beslissen','meerderheid']],
  ['argument','Lina wil een langere pauze. Ze zegt: "Dan kunnen we daarna beter opletten." Wat geeft Lina?'],
  ['geheime stemming','Iedereen schrijft zijn keuze op een briefje. Niemand ziet wat een ander kiest. Hoe heet dat?',['stemmen','kiezen','stemronde','democratie']],
  ['beurt','Tom is klaar met praten. Nu mag Ayla. Wat heeft Ayla nu?'],
]);

sitBegrip('bestuur',[
  ['gemeente','Jouw dorp of stad zorgt voor de straten en speeltuinen. Hoe heet dat bestuur?',['gemeenteraad','burgemeester','wethouder','gemeentehuis','college van B en W']],
  ['gemeenteraad','De inwoners kiezen een groep mensen die over hun stad beslist. Hoe heet die groep?',['gemeente','wethouder']],
  ['burgemeester','Deze persoon leidt de vergadering van de raad. Hij zorgt ook voor veiligheid. Wie is dat?',['wethouder']],
  ['wethouder','Mila zorgt in de gemeente voor sport en onderwijs. Zij hoort bij het college. Wat is Mila?',['burgemeester']],
  ['provincie','Noord-Holland en Friesland zijn twee voorbeelden. Hoe heten die delen van Nederland?'],
  ['waterschap','Dit bestuur zorgt voor sterke dijken en schoon water in de sloten. Hoe heet het?'],
  ['gemeentehuis','Je haalt hier een paspoort en de raad vergadert hier. Hoe heet dat gebouw?',['gemeente']],
  ['dorp','Hier wonen weinig mensen. Er is één school en één winkel. Hoe heet zo\'n plek?'],
  ['stad','Hier wonen heel veel mensen. Er zijn veel winkels en scholen. Hoe heet zo\'n plek?'],
  ['inwoner','Fenna woont in Lindewijk. Wat is Fenna van Lindewijk?'],
  ['speeltuin','Hier staan een schommel en een glijbaan. Hoe heet die plek?'],
]);

sitBegrip('verkiezingen',[
  ['stembus','Na het stemmen stop je je briefje in een dichte doos. Hoe heet die doos?'],
  ['stembiljet','Op dit papier staan alle namen. Je maakt er één vakje rood. Hoe heet dit papier?'],
  ['kandidaat','Bram staat op de lijst. Je kunt op hem stemmen. Wat is Bram?'],
  ['uitslag','Na het tellen hoor je wie de meeste stemmen heeft. Hoe heet dat?'],
]);

sitBegrip('regels',[
  ['regel','In de klas mag je niet rennen. Wat is dat?',['afspraak','huisregel','verboden']],
  ['wet','Overal in Nederland moet je stoppen voor een rood stoplicht. De overheid heeft dat bepaald. Wat is dat?',['regel']],
  ['straf','Sem heeft gepest. Nu mag hij niet mee buitenspelen. Wat krijgt Sem?',['boete']],
  ['boete','Omar fietst door rood. Hij moet nu geld betalen. Wat krijgt Omar?',['straf','overtreding']],
  ['overtreding','Lotte fietst zonder licht in het donker. Dat mag niet, maar het is niet heel ernstig. Hoe heet dat?',['boete','misdrijf']],
  ['politie','Er is ingebroken. Wie bel je?'],
  ['leerplicht','Jesse is zes jaar. Hij moet naar school, ook als hij geen zin heeft. Hoe heet die regel?'],
  ['afspraak','Noor en Yara spelen om drie uur. Dat hebben ze samen gezegd. Wat hebben ze gemaakt?',['regel']],
  ['huisregel','Bij Finn thuis moeten je schoenen uit bij de deur. Wat is dat?',['regel','afspraak']],
  ['eerlijk','Iedereen krijgt evenveel snoepjes. Hoe is dat?'],
  ['veilig','Je fietst met licht en een helm. Hoe fiets je dan?'],
  ['verboden','Hier mag je niet zwemmen. Dat mag echt niet. Hoe heet dat?',['regel','overtreding']],
  ['toestemming','Mila vraagt: "Mag ik naar buiten?" De juf zegt ja. Wat heeft Mila nu?'],
]);

sitBegrip('grondrechten',[
  ['Grondwet','In dit boek staan de belangrijkste regels van Nederland. Ook de rechten van iedereen staan erin. Hoe heet het?',['grondrecht']],
  ['grondrecht','Iedereen in Nederland mag zeggen wat hij denkt. Dat staat in de Grondwet. Wat is dat?',['vrijheid van meningsuiting','vrij']],
  ['vrijheid van meningsuiting','Daan schrijft in de krant: "Het plan is slecht." Dat mag gewoon. Welk recht gebruikt Daan?',['grondrecht','persvrijheid','vrij']],
  ['vrijheid van godsdienst','Een kind gaat naar de moskee. Een ander kind gaat naar de kerk. Een derde kind gaat nergens heen. Dat mogen ze zelf weten. Welk recht is dat?',['grondrecht','vrij']],
  ['discriminatieverbod','Een winkel laat iemand niet binnen om zijn huidskleur. Dat mag niet. Welke regel is dat?',['grondrecht','gelijkheidsbeginsel','Grondwet']],
  ['demonstratie','Veel mensen lopen samen door de stad met borden. Ze willen iets laten weten. Hoe heet dat?'],
  ['vrij','Je mag zelf kiezen wat je zegt en wat je gelooft. Hoe ben je dan?'],
  ['beschermen','De Grondwet zorgt ervoor dat niemand je rechten zomaar afpakt. Wat doet de Grondwet met je rechten?'],
  ['persvrijheid','Een krant schrijft iets kritisch over de regering. De regering kan dat niet verbieden. Hoe heet dat recht?',['vrijheid van meningsuiting','grondrecht','vrij']],
]);

sitBegrip('mensenrechten',[
  ['kinderrecht','Elk kind mag naar school en mag spelen. Wat zijn dat?',['onderwijs','spelen','mensenrecht']],
  ['mensenrecht','Niemand mag gemarteld worden, waar ter wereld je ook woont. Wat is dat?',['kinderrecht']],
  ['Kinderrechtenverdrag','Bijna alle landen hebben afspraken over de rechten van kinderen ondertekend. Hoe heet dat?',['kinderrecht','verdrag']],
  ['bescherming','Een kind wordt thuis geslagen. Een hulpverlener zorgt dat het veilig is. Wat krijgt het kind?',['zorg']],
  ['zorg','Noor is ziek. De dokter helpt haar beter te worden. Wat krijgt Noor?',['bescherming']],
  ['onderwijs','Elke ochtend gaat Sem naar school. Wat krijgt Sem?',['kinderrecht']],
  ['spelen','Na school gaan Lina en Finn naar buiten. Ze bouwen een hut. Wat doen ze?',['kinderrecht']],
]);

sitBegrip('recht',[
  ['aangifte','Yara\'s fiets is gestolen. Ze gaat naar het politiebureau en vertelt wat er is gebeurd. Wat doet Yara?'],
  ['agent','Hij draagt een uniform en regelt het verkeer bij een ongeluk. Wat is hij?'],
  ['bewijs','Op de camera is te zien wie de ruit heeft ingegooid. Wat is die opname?',['getuige']],
  ['getuige','Bram zag het ongeluk gebeuren. Hij vertelt de politie wat hij zag. Wat is Bram?',['bewijs']],
]);

sitBegrip('basiswaarden',[
  ['vrijheid','Je mag zelf kiezen welke hobby je doet. Hoe heet dat?',['negatieve vrijheid']],
  ['gelijkwaardigheid','Jongens en meisjes zijn evenveel waard. Hoe heet dat?',['gelijke behandeling','respect']],
  ['solidariteit','Iedereen geeft een beetje geld voor een klasgenoot die alles kwijt is. Hoe heet dat?',['helpen']],
  ['respect','Tom is het niet eens met Ayla. Toch luistert hij goed. Wat laat Tom zien?',['vriendelijk','gelijkwaardigheid']],
  ['verantwoordelijkheid','Milan zorgt elke dag zelf dat de klassenplant water krijgt. Wat neemt Milan?'],
  ['gelijke behandeling','De juf geeft iedereen dezelfde tijd voor de toets. Hoe heet dat?',['gelijkwaardigheid']],
  ['helpen','Fenna draagt de zware tas van haar opa. Wat doet Fenna?',['vriendelijk']],
  ['troosten','Sara is gevallen en huilt. Daan slaat een arm om haar heen. Wat doet Daan?',['helpen','vriendelijk']],
  ['vriendelijk','Lotte lacht naar de nieuwe jongen. Hoe is Lotte?',['helpen','respect']],
  ['meedoen','Iedereen mag bij het spel. Ook de nieuwe jongen. Wat mag hij?'],
]);

sitBegrip('normen',[
  ['waarde','Noor vindt eerlijk zijn heel belangrijk. Wat is eerlijkheid voor Noor?',['norm','eerlijkheid']],
  ['norm','Op school vindt iedereen dat je je hand opsteekt. Het staat nergens. Hoe heet zo\'n regel?',['waarde','beleefdheid']],
  ['beleefdheid','Je zegt dank je wel. Je houdt de deur open. Hoe heet dat?',['waarde','norm']],
  ['eerlijkheid','Sem zegt dat hij het raam heeft gebroken. Ook al krijgt hij straf. Wat laat Sem zien?',['waarde']],
  ['sorry','Je hebt per ongeluk iemand geduwd. Wat zeg je?'],
  ['liegen','Finn zegt dat hij zijn huiswerk heeft gemaakt. Dat is niet waar. Wat doet Finn?',['valsspelen']],
  ['valsspelen','Yara kijkt stiekem in andermans kaarten. Wat doet ze?',['liegen']],
]);

sitBegrip('dialoog',[
  ['luisteren','Ayla vertelt iets. Tom kijkt haar aan en zegt niets terug. Wat doet Tom?'],
  ['ik-boodschap','Lina zegt: "Ik word boos als je mijn pen pakt." Hoe heet zo\'n zin?'],
  ['conflict','Twee kinderen willen allebei de bal. Ze worden boos op elkaar. Hoe heet dat?',['ruzie']],
  ['bemiddelaar','Mila helpt twee ruziënde klasgenoten om het samen op te lossen. Ze kiest geen kant. Wat is Mila?'],
  ['discussie','De klas praat over de vraag of er een snoepverbod moet komen. Iedereen geeft zijn mening. Hoe heet dat?',['standpunt','dialoog']],
  ['standpunt','Omar zegt: "Ik vind dat we langer buiten moeten spelen." Wat geeft Omar?',['discussie']],
  ['ruzie','Bram en Jesse schreeuwen naar elkaar. Wat hebben ze?',['conflict']],
  ['goedmaken','Na de ruzie geeft Finn een hand. Ze zijn weer vrienden. Wat doet hij?',['uitpraten']],
  ['gevoel','Noor is blij, maar ook een beetje bang. Wat zijn blij en bang?'],
  ['uitpraten','Sem en Lotte zitten samen. Ze vertellen allebei wat er mis ging. Wat doen ze?',['goedmaken']],
]);

sitBegrip('identiteit',[
  ['identiteit','Daan houdt van paarden en tekenen. Hij is een broer. Dat hoort bij wie hij is. Hoe heet dat?'],
  ['groep','Vijf kinderen spelen altijd samen in de pauze. Wat zijn ze?',['vriend']],
  ['groepsdruk','Iedereen gooit met zand. Sara wil het niet, maar doet toch mee. Waardoor komt dat?'],
  ['rolmodel','Milan kijkt op naar zijn trainer en wil later net zo worden. Wat is de trainer voor Milan?'],
  ['familie','Opa, oma, je ouders, broers en zussen. Hoe heet dat?'],
  ['vriend','Fenna speelt elke dag met Lina. Ze vertrouwt haar. Wat is Lina?',['groep']],
  ['hobby','Tom tekent graag in zijn vrije tijd. Wat is tekenen voor Tom?'],
  ['klas','Bij juf Anna zitten 26 kinderen. Wat zijn ze samen?',['groep']],
]);

sitBegrip('diversiteit',[
  ['diversiteit','De kinderen komen uit veel landen. Ze spreken veel talen. Hoe heet dat?',['verschillend','multiculturele samenleving','superdiversiteit','pluriforme samenleving']],
  ['afkomst','Een kind heeft ouders uit een ander land. Waar zegt dat iets over?'],
  ['handicap','Sem zit in een rolstoel. Hij kan zijn benen niet gebruiken. Wat heeft Sem?'],
  ['levensovertuiging','Een vrouw gelooft niet in een god. Ze vindt goed leven wel heel belangrijk. Wat heeft zij?'],
  ['verschillend','Ayla is lang, Tom is klein. Hoe zijn ze?',['diversiteit']],
  ['taal','Thuis praat een kind Turks. Op school is het Nederlands. Wat zijn Turks en Nederlands?'],
  ['feest','De school bestaat 50 jaar. Iedereen viert het. Wat is er?'],
  ['buurman','Hij woont in het huis naast jou. Wie is hij?'],
]);

sitBegrip('levensbeschouwing',[
  ['christendom','Mensen lezen de Bijbel en volgen Jezus. Hoe heet die godsdienst?',['kerk']],
  ['islam','Mensen lezen de Koran en vasten in de ramadan. Hoe heet die godsdienst?',['moskee']],
  ['jodendom','Mensen lezen de Thora en vieren sjabbat. Hoe heet die godsdienst?',['synagoge']],
  ['hindoeïsme','Mensen vieren Divali, het lichtjesfeest. Hoe heet die godsdienst?'],
  ['boeddhisme','Mensen mediteren en volgen de lessen van Boeddha. Hoe heet die levensbeschouwing?'],
  ['geloof','Een kind bidt elke avond tot God. Wat heeft dat kind?',['bidden']],
  ['bidden','Iemand vouwt de handen en praat in stilte tot God. Wat doet hij?',['geloof']],
  ['feestdag','Met Kerstmis en het Suikerfeest zijn veel mensen vrij. Wat zijn dat?'],
]);

sitBegrip('discriminatie',[
  ['vooroordeel','Tom denkt dat alle meisjes slecht zijn in voetbal. Hij kent ze niet eens. Wat heeft Tom?',['generaliseren','discriminatie']],
  ['discriminatie','Een club laat een jongen niet meedoen vanwege zijn huidskleur. Hoe heet dat?',['uitsluiting','buitensluiten']],
  ['uitsluiting','De groep laat Fenna nooit meedoen in de pauze. Hoe heet dat?',['buitensluiten','pesten','discriminatie']],
  ['pesten','Elke dag maakt Bram een klasgenoot belachelijk. Hoe heet dat?',['uitlachen','schelden']],
  ['buitensluiten','"Jij mag niet meedoen!" zegt Jesse tegen Lina. Wat doet Jesse?',['uitsluiting','pesten']],
  ['uitlachen','Mila valt. De anderen wijzen naar haar en lachen. Wat doen ze?',['pesten']],
  ['gelijk behandelen','De juf geeft elk kind evenveel aandacht. Wat doet de juf?'],
  ['schelden','Finn roept lelijke woorden naar Sem. Wat doet Finn?',['pesten']],
]);

sitBegrip('meedoen',[
  ['vrijwilliger','Opa helpt zonder geld bij de voetbalclub. Wat is opa?',['vrijwillig']],
  ['vereniging','Noor zit op hockey. Ze betaalt contributie en traint elke week. Waar is Noor lid van?'],
  ['goed doel','De klas haalt geld op voor arme kinderen. Waarvoor is het geld?'],
  ['plicht','Je moet naar school. Dat moet van de wet. Wat is dat?',['recht']],
  ['recht','Ben je ziek? Dan mag je naar de dokter. Dat mag iedereen. Wat is dat?',['plicht']],
  ['buurt','De straten rond je huis met je buren. Hoe heet dat?'],
  ['voedselbank','Gezinnen met weinig geld halen hier gratis eten. Hoe heet dat?'],
  ['opruimen','De klas raapt al het afval op. Wat doen ze?'],
  ['taak','Ayla moet elke dag de plantjes water geven. Wat heeft Ayla?'],
  ['team','Vijf kinderen werken samen aan één opdracht. Wat zijn ze?'],
  ['vrijwillig','Niemand dwingt Tom. Hij helpt uit zichzelf. Hoe helpt hij?',['vrijwilliger']],
]);

sitBegrip('duurzaam',[
  ['duurzaam','Lina koopt een stevige jas die jaren meegaat. Hoe is die jas?',['zuinig']],
  ['recyclen','Van oude flessen maakt een fabriek nieuwe flessen. Hoe heet dat?',['afval']],
  ['afval','Lege pakken gooi je in de bak. Wat is dat?'],
  ['zuinig','Sem gaat weg. Hij doet het licht uit. Hoe is Sem?',['duurzaam','energie']],
  ['energie','De lamp en de tv hebben het nodig. Wat is het?'],
  ['natuur','Bomen, bloemen en dieren in het bos. Wat is dat?'],
  ['vervuiling','In de sloot drijven plastic zakken. Het water stinkt. Hoe heet dat?',['afval']],
]);

sitBegrip('geld',[
  ['inkomsten','Bram krijgt zakgeld en verdient iets met krantenwijk. Wat zijn dat?'],
  ['uitgaven','Bram koopt snoep en een strip. Wat zijn dat?'],
  ['sparen','Fenna stopt elke week geld in haar spaarpot. Wat doet ze?'],
  ['budget','Je mag dit weekend maximaal tien euro uitgeven. Wat is die tien euro?'],
  ['lenen','Jesse krijgt vijf euro van zijn zus. Volgende week geeft hij het terug. Wat doet Jesse?',['schuld']],
  ['rente','Je leent geld van de bank. Je moet meer terugbetalen dan je kreeg. Hoe heet dat extra geld?'],
  ['schuld','Milan moet zijn vriend nog tien euro terugbetalen. Wat heeft Milan?',['lenen']],
  ['pinnen','In de winkel betaal je met je bankpas. Wat doe je?'],
  ['abonnement','Elke maand betaalt Noor voor haar muziekapp. Wat heeft ze?'],
  ['munt','Dit geld is rond en van metaal. Wat is het?',['briefje']],
  ['briefje','Dit geld is van papier. Wat is het?',['munt']],
  ['winkel','Hier koop je brood en melk. Wat is het?'],
  ['prijs','Op het kaartje staat: twee euro. Wat is dat?'],
]);

sitBegrip('nieuws',[
  ['feit','Gisteren regende het in Lindewijk. Dat kun je nakijken. Wat is dat?',['bericht']],
  ['mening','Daan zegt: "Regen is het stomste weer dat er is." Wat geeft Daan?'],
  ['bron','Je wilt weten waar een bericht vandaan komt. Je zoekt wie het schreef. Wat zoek je?',['journalist']],
  ['journalist','Yara zoekt uit wat er gebeurd is. Ze schrijft erover in de krant. Wat is Yara?',['verslaggever']],
  ['krant','Elke ochtend ligt dit nieuws op de mat. Wat is het?',['bericht']],
  ['bericht','Je krijgt een appje van school. Morgen is de school dicht. Wat krijg je?'],
  ['weerbericht','Op tv hoor je: morgen wordt het zonnig. Wat is dat?',['bericht','Jeugdjournaal']],
  ['verslaggever','Zij staat met een microfoon bij een brand. Ze vertelt wat ze ziet. Wat is zij?',['journalist']],
  ['Jeugdjournaal','Dit is elke dag nieuws voor kinderen. Hoe heet dat?',['bericht']],
]);

sitBegrip('online',[
  ['privacy','Je adres en je foto\'s zijn van jou. Een ander mag ze niet zomaar zien. Hoe heet dat?',['geheim']],
  ['wachtwoord','Alleen jij kent dit woord. Zo open je je account. Wat is het?',['geheim']],
  ['account','Je maakt een eigen plek in een spel. Je kiest een naam en een wachtwoord. Wat maak je?'],
  ['delen','Je stuurt een foto naar je vrienden. Wat doe je?'],
  ['persoonsgegevens','Je naam, je adres en je geboortedatum. Wat zijn dat?',['privacy']],
  ['cyberpesten','Kinderen sturen elke avond gemene berichtjes naar Lotte in de groepsapp. Hoe heet dat?'],
  ['schermtijd','Omar zit elke dag drie uur op zijn tablet. Hoe heet die tijd?'],
  ['tablet','Een plat scherm dat je aanraakt. Wat is het?',['app']],
  ['internet','Hiermee kun je filmpjes kijken en berichten sturen. Wat is het?',['app','tablet']],
  ['app','Een programma op je telefoon, zoals een spelletje. Wat is het?',['tablet']],
  ['geheim','Je vertelt het aan niemand. Wat is het?',['privacy','wachtwoord']],
]);

sitBegrip('beinvloeding',[
  ['reclame','In een filmpje zegt iemand dat je deze nieuwe schoenen moet kopen. Wat is dat?',['spotje','influencer']],
  ['influencer','Een bekende vlogger laat nieuw speelgoed zien. Ze krijgt er geld voor. Wat is zij?'],
  ['kopen','Je betaalt geld en krijgt een speelgoedauto. Wat doe je?'],
  ['aanbieding','Vandaag kost het ijsje één euro minder. Wat is dat?'],
  ['verleiden','Bij de kassa liggen snoepjes. Zo wil jij ze hebben. Wat doet de winkel?'],
  ['spotje','Tussen twee programma\'s zie je kort: drink limonade! Wat is dat?',['reclame']],
  ['merk','Op je schoenen staat een bekend logo. Wat is dat?'],
]);

sitBegrip('desinfo',[
  ['echt','De foto is niet veranderd. Wat er staat, is gebeurd. Hoe is de foto?'],
  ['nep','Op de foto vliegt een olifant. Dat is niet echt gebeurd. Hoe is de foto?',['bewerkt']],
  ['controleren','Je zoekt het nieuws ook op een andere site. Klopt het? Wat doe je?'],
  ['bewerkt','Iemand heeft met een app een hoed op de foto getekend. Hoe is de foto?',['nep']],
]);
