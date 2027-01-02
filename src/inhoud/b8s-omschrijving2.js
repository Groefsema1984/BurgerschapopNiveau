// ===== Burgerschap op Niveau · tweede omschrijving per begrip =====
// Weekmeting 28-12 (thread 16): de begripsvragen "Welk begrip past bij deze uitleg?" (*.Nw en *.Nb) hadden per leerdoel
// maar 4 of 5 verschillende vragen, omdat elk begrip één vaste uitleg had. Een tweede omschrijving uit een andere hoek
// (voorbeeld, situatie of kenmerk) verdubbelt dat, zonder nieuwe begrippen te vragen.
// Regels (tools/omschrijvingtest.js): het begrip of zijn stam staat er niet in, binnen de leesnorm van het niveau,
// anders dan de eerste uitleg, en het past niet beter bij een ander begrip uit hetzelfde thema.
const OMSCHR2 = {
  // basiswaarden
  basiswaarde:'iets wat we samen zo belangrijk vinden dat de samenleving erop steunt',
  gelijkwaardigheid:'niemand is meer waard dan een ander',
  vrijheid:'zelf mogen kiezen wat je zegt of doet',
  // beïnvloeding
  cookies:'kleine stukjes data die een website op jouw apparaat bewaart',
  influencer:'iemand die online veel volgers heeft en hun dingen aanraadt',
  reclame:'een spotje of advertentie die je iets wil laten kopen',
  techbedrijf:'een bedrijf zoals Google of Meta dat apps en websites maakt',
  'verborgen reclame':'een post die betaald is, maar die je niet als advertentie herkent',
  // bestuur
  'Gedeputeerde Staten':'het college dat elke dag de provincie bestuurt, met de commissaris van de Koning',
  'Provinciale Staten':'het gekozen bestuur dat het dagelijks bestuur van de provincie controleert',
  dijkgraaf:'de persoon die het bestuur leidt dat ons tegen hoog water beschermt',
  eilandsraad:'wat op Saba de plaats heeft van een gemeenteraad',
  // desinformatie
  betrouwbaarheid:'of je erop aan kunt dat een website de waarheid vertelt',
  bewerkt:'aangepast met een programma, zodat het er anders uitziet dan echt',
  bot:'een computerprogramma dat online automatisch berichten plaatst',
  controleren:'in een tweede bron nagaan of iets waar is',
  factchecker:'een journalist die uitzoekt of wat iemand zegt waar is',
  misinformatie:'fout nieuws dat iemand doorstuurt omdat die denkt dat het klopt',
  // dilemma
  afweging:'nadenken over wat er voor en tegen een keuze pleit',
  belang:'het voordeel dat iemand of een groep bij iets heeft',
  eigenbelang:'je eigen voordeel, los van wat goed is voor anderen',
  // discriminatie
  antidiscriminatievoorziening:'een plek in je regio waar je kunt melden dat je ongelijk behandeld bent',
  'indirecte discriminatie':'een regel voor iedereen die toch vooral één groep benadeelt',
  uitsluiting:'iemand expres niet laten meedoen',
  // diversiteit
  afkomst:'waar je ouders of grootouders vandaan komen',
  diversiteit:'een groep met mensen die heel verschillend zijn',
  handicap:'bijvoorbeeld slecht zien of in een rolstoel zitten',
  minderheid:'een kleine groep naast een grote groep',
  'politieke gezindheid':'of je eerder links, rechts of in het midden stemt',
  // duurzaam
  broeikasgas:'een gas dat de aarde warmer maakt, zoals methaan',
  emissiehandel:'het kopen en verkopen van toestemming om CO2 uit te stoten',
  'fossiele brandstof':'olie, gas of kolen die we uit de grond halen om te stoken',
  // geld
  'achteraf betalen':'kopen terwijl je het geld pas na een paar weken overmaakt',
  brutoloon:'het loon dat in je contract staat, voordat er iets af gaat',
  nettoloon:'het bedrag dat je echt krijgt, nadat de belasting eraf is',
  // grondrechten
  briefgeheim:'de post van een ander mag je niet zomaar openmaken',
  'censuur vooraf':'de overheid moet een boek eerst goedkeuren voordat het mag verschijnen',
  'vrijheid van onderwijs':'ouders mogen een school beginnen met een eigen geloof of visie',
  'vrijheid van vereniging':'je mag samen met anderen een club of partij beginnen',
  // identiteit
  groep:'mensen die bij elkaar horen, zoals een team',
  identiteit:'wat jou anders maakt dan ieder ander',
  // invloed
  actiegroep:'een groep die met protestacties iets probeert tegen te houden',
  inspreken:'in de raadsvergadering vertellen wat jij van een plan vindt',
  meebeslissen:'niet alleen je mening geven, maar ook mee kiezen wat er gebeurt',
  // mensenrechten
  'Amnesty International':'een bekende organisatie die campagne voert tegen marteling en voor gevangenen',
  UVRM:'de afkorting voor de verklaring met dertig artikelen over de rechten van alle mensen',
  Veiligheidsraad:'de groep van vijftien landen in de VN die over oorlog en vrede beslist',
  foltering:'iemand met opzet veel pijn doen, vaak om iets te laten bekennen',
  refoulement:'een vluchteling terugsturen naar een land waar die vervolgd kan worden',
  universeel:'het geldt voor alle mensen op de hele wereld',
  // migratie
  arbeidsmigrant:'iemand die uit een ander land komt om hier te werken',
  emigrant:'iemand die uit Nederland vertrekt om in een ander land te gaan wonen',
  // nieuws
  journalist:'iemand die berichten maakt voor de krant of de tv',
  opiniestuk:'een artikel in de krant waarin de schrijver zegt wat die vindt',
  subjectief:'niet neutraal, maar gekleurd door wie het schrijft',
  // normen
  beleefdheid:'aardig en vriendelijk doen tegen anderen',
  eerlijkheid:'niet liegen en niet valsspelen',
  // online
  AVG:'de wet die zegt wat bedrijven met jouw gegevens mogen doen',
  delen:'een foto online zetten voor anderen',
  wachtwoord:'geheime letters en cijfers om in te loggen',
  // verkiezingen
  ideologie:'een samenhangend beeld van hoe de samenleving hoort te zijn, zoals het socialisme',
  kiesrecht:'je mag stemmen en je mag zelf kandidaat zijn',
  opkomst:'hoeveel procent van de mensen die mogen stemmen het ook echt doet',
  stembureau:'de plek, vaak een school of buurthuis, waar je op de verkiezingsdag heen gaat',
  verkiezingsprogramma:'een lijst met plannen die een partij wil uitvoeren als ze wint',
  waarborgsom:'een bedrag dat een nieuwe partij vooraf betaalt en bij genoeg stemmen terugkrijgt',
  // verzorgingsstaat
  belasting:'geld dat je aan de overheid moet betalen, zoals btw bij een aankoop',
  zorgverzekering:'die heb je verplicht vanaf 18 jaar, zodat de dokter en het ziekenhuis vergoed worden'
};
// kies de omschrijving voor een vraag: de eerste uitleg of (als die er is) de tweede, om en om op toeval
const omschrijving = (b,r) => OMSCHR2[b[0]]&&r.ja() ? OMSCHR2[b[0]] : b[1];
