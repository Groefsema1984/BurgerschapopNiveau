// ===== Burgerschap op Niveau · lokaal profiel: de eigen gemeente in vragen en klassenopdrachten =====
// De school (of de ouder) kiest de plaats. Dat is een gegeven over de school, niet over een kind: het blijft op het
// apparaat en gaat nooit naar de server (anoniem door ontwerp).
// Elk feit heeft een controledatum. Feiten die ouder zijn dan LOKAAL_GELDIG dagen worden niet meer gevraagd, zodat er
// nooit een verouderd antwoord in een oefening of toets komt. tools/controleer.js waarschuwt ruim van tevoren.
// Bronnen per gemeente staan in het veld bron. Kerndoelen: po 21A (gemeente, verkiezingen) en 21B, vo 20A.
const LOKAAL_GELDIG = 183;
const GEMEENTEN = {
  castricum:{naam:'Castricum',kernen:['Castricum','Limmen','Akersloot','Bakkum'],provincie:'Noord-Holland',
    waterschap:'Hoogheemraadschap Hollands Noorderkwartier',gemeentehuis:'aan het Raadhuisplein 1 in Castricum',
    burgemeester:'Ben Tap',wethouders:['Roel Beems','Judith Schram','Andries de Rooij','Ivor Balke'],
    raad:25,zetels:[['Lokaal Vitaal',7],['PRO',4],['VVD',4],['D66',3],['Forza! Castricum',3],['CDA',2],['Partij voor de Dieren',1],['De VrijeLijst',1]],
    coalitie:['Lokaal Vitaal','VVD','D66'],periode:'2026-2030',
    buren:['Heiloo','Uitgeest','Bergen','Heemskerk','Alkmaar'],nietInRaad:['PVV','SP','BBB'],
    gecontroleerd:'2026-12-10',
    bron:['https://organisaties.overheid.nl/35518/Gemeente_Castricum','https://www.rodi.nl/castricum/gemeentenieuws/499346/nieuwe-college-castricum-bekend-dit-zijn-de-wethouders-en-hun-taken']},
  heiloo:{naam:'Heiloo',kernen:['Heiloo'],provincie:'Noord-Holland',
    waterschap:'Hoogheemraadschap Hollands Noorderkwartier',gemeentehuis:'in Heiloo',
    burgemeester:'Mascha ten Bruggencate',wethouders:['Linda Veerbeek','Greet Burkels','Peter van Dorsten'],
    raad:19,zetels:[['Heiloo-2000',5],['PRO Heiloo',4],['VVD',3],['D66',3],['CDA',2],['Gemeentebelangen Heiloo',2]],
    coalitie:['Heiloo-2000','PRO Heiloo','CDA'],periode:'2026-2030',
    buren:['Alkmaar','Castricum','Bergen'],nietInRaad:['PVV','SP','BBB'],
    gecontroleerd:'2026-12-11',
    bron:['https://organisaties.overheid.nl/27630/Gemeente_Heiloo','https://www.rodi.nl/heiloo/politiek/487524/uitslag-gemeenteraadsverkiezingen-heiloo-2026','https://www.rodi.nl/heiloo/gemeentenieuws/495287/nieuw-college-in-heiloo-officieel-van-start-met-drie-nieuwe-wethouders','https://www.heiloo.nl/fileadmin/Heiloo/nieuws/Collegeakkoord-Samen-Werken-voor-Heiloo-2026-2030.pdf']},
  uitgeest:{naam:'Uitgeest',kernen:['Uitgeest'],provincie:'Noord-Holland',
    waterschap:'Hoogheemraadschap Hollands Noorderkwartier',gemeentehuis:'aan de Middelweg 28 in Uitgeest',
    burgemeester:'Sebastiaan Nieuwland',wethouders:['Simon Twaalfhoven Bakkum','René Oud','Judie Kloosterman'],
    raad:15,zetels:[['Onafhankelijk Uitgeest',3],['Progressief Uitgeest',3],['D66',3],['CDA',2],['VVD',2],['Uitgeest Lokaal',1],['GroenLinks-PvdA',1]],
    coalitie:['Progressief Uitgeest','D66','CDA'],periode:'2026-2030',
    buren:['Castricum','Heemskerk','Zaanstad'],nietInRaad:['PVV','SP','BBB'],
    gecontroleerd:'2026-12-11',
    bron:['https://organisaties.overheid.nl/26536/Gemeente_Uitgeest','https://www.uitgeester.nl/nieuws/nieuws/58420/definitieve-uitslag-en-vervolg-gemeenteraadsverkiezingen-geme','https://www.uitgeest.nl/raad-en-college/burgemeester-en-wethouders']},
  alkmaar:{naam:'Alkmaar',kernen:['Alkmaar','Oudorp','Koedijk','De Rijp','Graft','Stompetoren','Schermerhorn'],provincie:'Noord-Holland',
    waterschap:'Hoogheemraadschap Hollands Noorderkwartier',gemeentehuis:'in Alkmaar',
    burgemeester:'Anja Schouten',wethouders:['Robert te Beest','Odile Rasch','Marius Wiegman','Tineke Bouchier','Gijsbert van Iterson Scholten','Marco Wiesehahn-Vrijman'],
    raad:39,zetels:[['PRO (GroenLinks-PvdA)',9],['D66',5],['Belangen Alkmaarse Samenleving',5],['Onafhankelijke Partij Alkmaar',4],['VVD',4],['CDA',3],['Forum voor Democratie',3],['Leefbaar Alkmaar',2],['Partij voor de Dieren',1],['SeniorenPartij Alkmaar',1],['SP',1],['Status Quo',1]],
    coalitie:['PRO (GroenLinks-PvdA)','D66','VVD','CDA'],periode:'2026-2030',
    buren:['Heiloo','Bergen','Dijk en Waard','Castricum'],nietInRaad:['PVV','BBB','JA21'],
    gecontroleerd:'2026-12-11',
    bron:['https://organisaties.overheid.nl/38624/Gemeente_Alkmaar/','https://www.rodi.nl/alkmaar/politiek/487489/uitslag-gemeenteraadsverkiezingen-alkmaar-2026','https://hetwaagstukalkmaar.nl/alkmaar-heeft-een-nieuw-akkoord-dit-zijn-de-wethouders/']}
};
// Ter vergelijking (afleiders): bestaande provincies en waterschappen.
const PROVINCIES = ['Noord-Holland','Zuid-Holland','Utrecht','Flevoland','Friesland','Gelderland'];
const WATERSCHAPPEN = ['Hoogheemraadschap Hollands Noorderkwartier','Hoogheemraadschap van Rijnland','Waterschap Amstel, Gooi en Vecht','Waterschap Zuiderzeeland'];

// De lokale klassenopdracht hoort bij de taak van de lesbrief (A-E) en de leeftijd (band 1-6: niveau 1-2, 3-4 ... 11-12).
// {gemeente} {kern} {burgemeester} {provincie} {waterschap} {raad} {huis} worden ingevuld.
const LOKAAL_OPDRACHT = {
  A:['Wandel met de klas een rondje om de school. Kijk wat van iedereen is: de speeltuin, een bankje, de stoep. Vraag: wie zorgt daarvoor? Vertel dat de gemeente {gemeente} dat regelt en dat de burgemeester {burgemeester} heet.',
     'Kies met de klas één ding dat beter kan in {kern}, zoals een zebrapad of een speelplek. Stem in de klas en maak samen een tekening-brief voor burgemeester {burgemeester} van de gemeente {gemeente}.',
     'Speel een raadsvergadering na. De gemeenteraad van {gemeente} heeft {raad} leden. Verdeel de klas in groepjes die elk een partij zijn, bespreek één voorstel voor {kern} en stem af. Wie heeft de meerderheid?',
     'Bekijk met de klas een stukje van een raadsvergadering van {gemeente} (live of terugkijken). Noteer welk onderwerp besproken werd, welke partijen iets zeiden en wat er besloten werd.',
     'Kies een onderwerp dat in {gemeente} speelt. Zoek op welke partijen in de raad zitten en wat zij erover zeggen. Schrijf een brief aan de gemeenteraad of vraag of je mag inspreken.',
     'Kies een lokaal vraagstuk uit het coalitieakkoord van {gemeente}. Bekijk het vanuit de bestuurskunde: wie beslist, welke belangen spelen, welke invloed hebben inwoners? Geef een advies aan de raad.'],
  B:['Wie wonen er in {kern}? Laat kinderen vertellen wie ze kennen in hun straat: jong, oud, met een hond, met een winkel. Iedereen hoort erbij.',
     'Maak een klassenkaart van {kern}. Iedereen zet een stip bij een plek waar hij graag komt. Bespreek: welke plekken zijn voor iedereen, en voor wie is een plek lastig te bereiken?',
     'Onderzoek of {kern} goed te gebruiken is voor iemand in een rolstoel of met een kinderwagen. Loop een route rond school en noteer wat goed gaat en wat niet. Stuur de tips naar de gemeente {gemeente}.',
     'Interview iemand uit {kern} die anders leeft dan jij (een oudere, een nieuwkomer, een ondernemer). Wat vindt die persoon belangrijk in het dorp of de stad? Vergelijk de antwoorden in de klas.',
     'Zoek uit welke groepen in {gemeente} minder goed vertegenwoordigd zijn in de gemeenteraad (jongeren, ouderen, nieuwkomers). Bedenk hoe de gemeente hen beter kan laten meepraten.',
     'Analyseer de samenstelling van de gemeenteraad van {gemeente} ({raad} zetels). Wie stemt er en wie niet? Vergelijk met de opkomst landelijk en bespreek wat dat betekent voor de legitimiteit.'],
  C:['Op het plein of in de straat is er weleens ruzie over wie ergens mag spelen. Speel na hoe je dat oplost met stop, praat, kies. Wie in {kern} kan helpen als het niet lukt?',
     'In {kern} willen sommige mensen meer parkeerplekken en anderen meer groen. Laat twee groepen elk hun kant uitleggen. Kan de klas een oplossing vinden waar beide groepen mee kunnen leven?',
     'Kies een echt dilemma uit {gemeente}, zoals nieuwe huizen bouwen op een weiland. Verdeel rollen (bewoner, boer, gezin dat een huis zoekt, wethouder) en voer het gesprek.',
     'De gemeenteraad van {gemeente} moet kiezen. Zoek een besluit waar inwoners het niet over eens waren. Zet de argumenten voor en tegen op een rij en bespreek welke waarden botsen.',
     'Ga na hoe een inwoner van {gemeente} bezwaar kan maken tegen een besluit van de gemeente. Speel de stappen na: besluit, bezwaar, bezwaarcommissie, beroep bij de rechter.',
     'Kies een lokaal conflict in {gemeente} en beoordeel het met twee rechtvaardigheidstheorieën. Welke uitkomst kiest elke theorie, en welke vind jij het sterkst?'],
  D:['Wat kan de klas doen voor {kern}? Raap samen zwerfafval rond school (met handschoenen) en tel wat je vindt. Vertel wie normaal de straat schoonhoudt.',
     'Bedenk met de klas een kleine actie voor de buurt in {kern}: een tekening voor een verzorgingshuis, een opruimactie of een kaart voor de buren. Voer hem uit en vertel wat het opleverde.',
     'Het waterschap ({waterschap}) zorgt voor droge voeten in {kern}. Zoek uit wat het waterschap doet en bedenk wat inwoners zelf kunnen doen tegen wateroverlast.',
     'Zoek een vrijwilligersorganisatie in {gemeente}. Wat doen ze, en wat zou er gebeuren als niemand dat werk deed? Presenteer het aan de klas.',
     'Kies een duurzaamheidsdoel van de gemeente {gemeente} of van de provincie {provincie}. Maak een plan voor een actie op school die bij dat doel past en meet het effect.',
     'Bedenk een burgerinitiatief voor {gemeente}. Werk het uit tot een voorstel met een doel, een begroting en steun van inwoners, en presenteer het alsof je inspreekt bij de raad.'],
  E:['Laat een foto zien van een plek in {kern}. Wie zou de foto gemaakt hebben? Waar zou je de foto kunnen tegenkomen?',
     'Zoek met de klas een bericht over {kern} of {gemeente} in de lokale krant of op de website van de gemeente. Is het een feit of een mening? Hoe weet je dat?',
     'Vergelijk twee berichten over hetzelfde onderwerp in {gemeente}: één van de gemeente en één uit de lokale krant. Wat is hetzelfde, wat is anders, en waarom?',
     'Bekijk wat raadsleden of partijen uit {gemeente} op sociale media zeggen over een onderwerp. Zoek de feiten erbij op. Klopt wat ze zeggen?',
     'Lokale nieuwsmedia verdwijnen op veel plaatsen. Zoek uit welke nieuwsbronnen er over {gemeente} berichten. Wie controleert de gemeente als er geen lokale journalist meer is?',
     'Analyseer hoe er online gesproken wordt over een lokaal besluit in {gemeente}. Welke rol spelen algoritmes en polarisatie? Schrijf een advies aan de gemeente over goede online informatie.']
};
const lokaalBand = niv => Math.min(6,Math.max(1,Math.ceil(niv/2)));
function lokaalVul(t,g,kern){
  return t.replace(/\{gemeente\}/g,g.naam).replace(/\{kern\}/g,kern||g.naam).replace(/\{burgemeester\}/g,g.burgemeester)
    .replace(/\{provincie\}/g,g.provincie).replace(/\{waterschap\}/g,g.waterschap).replace(/\{raad\}/g,g.raad).replace(/\{huis\}/g,g.gemeentehuis);
}
const lokaalDagenOud = g => Math.floor((Date.now()-new Date(g.gecontroleerd).getTime())/864e5);
const lokaalActueel = g => lokaalDagenOud(g)<=LOKAAL_GELDIG;

// Lokale vragen. vorm 'mc' (kies één) of 'tik' (tik alle goede). Vragen met actuele feiten (act:true) vervallen na
// LOKAAL_GELDIG dagen. Afleiders zijn echte namen van andere functies, buurgemeenten, provincies en waterschappen.
function lokaleVragen(g,kern,niv){
  const k=kern||g.kernen[0], grootste=g.zetels[0], meer=Math.floor(g.raad/2)+1, coal=g.coalitie.reduce((s,p)=>s+(g.zetels.find(z=>z[0]===p)||[0,0])[1],0);
  const andereKern=g.kernen.find(x=>x!==k)||k;
  const v=[
    {niv:1,vorm:'mc',act:true,vraag:`Wie is de burgemeester van de gemeente ${g.naam}?`,goed:g.burgemeester,fout:g.wethouders.slice(0,3),uitleg:`${g.burgemeester} is de burgemeester. De anderen zijn wethouder: zij besturen samen met de burgemeester de gemeente.`},
    {niv:1,vorm:'mc',vraag:`${k} hoort bij een gemeente. Welke?`,goed:g.naam,fout:g.buren.slice(0,3),uitleg:`${k} hoort bij de gemeente ${g.naam}. ${g.buren.slice(0,3).join(', ')} zijn buurgemeenten.`},
    {niv:2,vorm:'mc',vraag:`Wie zorgt in ${k} voor de speeltuinen, de stoep en het ophalen van het afval?`,goed:'De gemeente',fout:['De koning','De school','De politie'],uitleg:`Dat regelt de gemeente ${g.naam}. Daar betaal je samen voor met belasting.`},
    {niv:1,vorm:'tik',vraag:`Tik alles wat de gemeente ${g.naam} regelt.`,woorden:shuffle(['Afval ophalen','Speeltuinen','Stoepen en fietspaden','Het leger','De Tweede Kamer','Het geld (de euro)']),goed:['Afval ophalen','Speeltuinen','Stoepen en fietspaden'],uitleg:'De gemeente zorgt voor dingen dicht bij huis, zoals afval, speeltuinen en stoepen. Het leger en het geld regelt het Rijk.'},
    {niv:2,vorm:'tik',vraag:`Tik wie er meebeslissen in de gemeente ${g.naam}.`,woorden:shuffle(['De burgemeester','De wethouders','De gemeenteraad','De koning','De minister-president']),goed:['De burgemeester','De wethouders','De gemeenteraad'],uitleg:'In de gemeente beslissen de gemeenteraad, de burgemeester en de wethouders. De koning en de minister-president werken voor heel Nederland.'},
    {niv:4,vorm:'tik',act:true,vraag:`Tik de partijen die in de gemeenteraad van ${g.naam} zitten.`,woorden:shuffle(g.zetels.slice(0,3).map(z=>z[0]).concat(g.nietInRaad)),goed:g.zetels.slice(0,3).map(z=>z[0]),uitleg:`In de raad van ${g.naam} zitten onder meer ${g.zetels.slice(0,3).map(z=>z[0]).join(', ')}. ${g.nietInRaad.join(', ')} hebben daar geen zetels.`},
    {niv:3,vorm:'tik',vraag:`Tik alle plaatsen die bij de gemeente ${g.naam} horen.`,woorden:shuffle(g.kernen.concat(g.buren.slice(0,3))),goed:g.kernen,uitleg:`De gemeente ${g.naam} bestaat uit ${g.kernen.join(', ')}.`},
    {niv:3,vorm:'mc',vraag:`In welke provincie ligt ${k}?`,goed:g.provincie,fout:PROVINCIES.filter(p=>p!==g.provincie).slice(0,3),uitleg:`${k} ligt in de provincie ${g.provincie}.`},
    {niv:4,vorm:'mc',vraag:`Waar vergadert de gemeenteraad van ${g.naam}?`,goed:'In het gemeentehuis',fout:['In het provinciehuis','In de Tweede Kamer','In de rechtbank'],uitleg:`De gemeenteraad vergadert in het gemeentehuis ${g.gemeentehuis}.`},
    {niv:4,vorm:'mc',act:true,vraag:`Hoeveel leden heeft de gemeenteraad van ${g.naam}?`,goed:String(g.raad),fout:[String(g.raad-10),String(g.raad+14),'150'],uitleg:`De gemeenteraad van ${g.naam} heeft ${g.raad} leden. Hoe meer inwoners een gemeente heeft, hoe groter de raad. De Tweede Kamer heeft 150 leden.`},
    {niv:5,vorm:'mc',vraag:`Welk waterschap zorgt in ${k} voor de dijken en schoon water?`,goed:g.waterschap,fout:WATERSCHAPPEN.filter(w=>w!==g.waterschap).slice(0,3),uitleg:`In ${k} is dat het ${g.waterschap}. Ook voor het waterschap zijn er verkiezingen.`},
    {niv:5,vorm:'mc',act:true,vraag:`${g.wethouders[0]} is in ${g.naam}...`,goed:'wethouder',fout:['burgemeester','Tweede Kamerlid','commissaris van de Koning'],uitleg:`${g.wethouders[0]} is wethouder. Burgemeester en wethouders vormen samen het college; zij voeren uit wat de raad besluit.`},
    (g.zetels[1][1]<grootste[1])&&{niv:6,vorm:'mc',act:true,vraag:`Welke partij heeft de meeste zetels in de gemeenteraad van ${g.naam}?`,goed:grootste[0],fout:g.zetels.slice(1,4).map(z=>z[0]),uitleg:`${grootste[0]} heeft ${grootste[1]} van de ${g.raad} zetels.`},
    {niv:6,vorm:'mc',vraag:`Hoeveel zetels heb je in de gemeenteraad van ${g.naam} nodig voor een meerderheid?`,goed:String(meer),fout:[String(meer-1),String(g.raad),String(Math.ceil(g.raad/3))],uitleg:`De raad heeft ${g.raad} zetels. Meer dan de helft is ${meer}.`},
    {niv:7,vorm:'tik',act:true,vraag:`Tik de partijen die samen de coalitie vormen in ${g.naam} (${g.periode}).`,woorden:shuffle(g.zetels.slice(0,6).map(z=>z[0])),goed:g.coalitie,uitleg:`De coalitie bestaat uit ${g.coalitie.join(', ')}. Samen hebben ze ${coal} van de ${g.raad} zetels.`},
    {niv:8,vorm:'mc',act:true,vraag:`De coalitie in ${g.naam} heeft ${coal} van de ${g.raad} zetels. Wat betekent dat?`,goed:coal>=meer?'Ze hebben een meerderheid in de raad':'Ze hebben geen meerderheid en hebben steun van andere partijen nodig',fout:coal>=meer?['Ze hebben geen meerderheid','Ze mogen zonder de raad besluiten','De burgemeester beslist als het gelijk staat']:['Ze hebben een meerderheid','Ze mogen zonder de raad besluiten','De burgemeester beslist als het gelijk staat'],uitleg:`Voor een meerderheid zijn ${meer} zetels nodig.`},
    {niv:9,vorm:'mc',vraag:`Hoe wordt de burgemeester van ${g.naam} benoemd?`,goed:'Door de regering (de Kroon), op aanbeveling van de gemeenteraad',fout:['Door de inwoners bij verkiezingen','Door de wethouders','Door de commissaris van de Koning alleen'],uitleg:'In Nederland kies je de burgemeester niet zelf. De gemeenteraad doet een aanbeveling en de regering benoemt de burgemeester voor zes jaar.'},
    {niv:10,vorm:'mc',vraag:`Een inwoner van ${andereKern} is het niet eens met een besluit van de gemeente ${g.naam}. Wat is de eerste formele stap?`,goed:'Bezwaar maken bij de gemeente',fout:['Meteen naar de Hoge Raad','Een brief aan de koning','Een referendum aanvragen bij de provincie'],uitleg:'Eerst maak je bezwaar bij de gemeente zelf. Daarna kun je in beroep bij de bestuursrechter.'},
    {niv:11,vorm:'mc',vraag:`Wie controleert het college van burgemeester en wethouders in ${g.naam}?`,goed:'De gemeenteraad',fout:['De provincie '+g.provincie,'De Tweede Kamer','Het waterschap'],uitleg:'De gemeenteraad is het hoogste orgaan van de gemeente en controleert het college. Dat is het dualisme op lokaal niveau.'}
  ];
  const ok=lokaalActueel(g);
  return v.filter(q=>q&&q.niv<=niv&&(ok||!q.act));
}
