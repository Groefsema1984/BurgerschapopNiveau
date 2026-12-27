// ===== Burgerschap op Niveau · plaatjes die iets laten zien (feedback eigenaar 27-12) =====
// "Ik had gehoopt dat een plaatje echt een rechter laat zien. In welk plaatje zie je een rechter? Wat staat er in een
// wetboek? Wat doet een minister?" Daarom: eigen tekeningen van mensen en dingen uit de samenleving, zonder tekst die
// het antwoord verraadt. Twee soorten vragen:
//  1. kies het goede plaatje (de keuzes zijn tekeningen, 2x2 op het scherm);
//  2. één tekening bij de vraag ("Wat doet deze persoon?"). Het antwoord kun je alleen geven als je de tekening herkent.
// Herkenningstekens (zoals in Nederland): rechter zwarte toga met witte bef en hamer; burgemeester ambtsketen;
// politie donkerblauw uniform met pet en embleem; Kamerlid achter het spreekgestoelte met microfoon.
// Elke keuze-tekening heeft een korte beschrijving voor de schermlezer en voor "Jouw antwoord" (zonder het beroep te noemen).
const FG_HUID=['#f2c9a0','#c68a5a','#8d5a3b','#e8b88f'];
function fgSvg(inh,label,klein){ const w=140,h=150;
  return `<svg class="beeld${klein?' optbeeld':''}" viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${klein?150:220}px" role="img" aria-label="${label}">${inh}</svg>` }
// een persoon: hoofd, haar, romp in een kleur; de rest (toga, ketting, pet) komt erbij
function fgPersoon(o){ const huid=FG_HUID[o.h||0];
  return `<path d="M30 150 L36 100 Q70 82 104 100 L110 150 Z" fill="${o.romp}" stroke="#2b2f36" stroke-width="1.5"/>`+
    `<rect x="62" y="72" width="16" height="16" fill="${huid}"/>`+
    `<circle cx="70" cy="56" r="22" fill="${huid}" stroke="#2b2f36" stroke-width="1.5"/>`+
    (o.haar?`<path d="M48 52 Q50 30 70 31 Q90 30 92 52 Q86 40 70 40 Q54 40 48 52 Z" fill="${o.haar}"/>`:'')+
    `<circle cx="62" cy="57" r="2.2" fill="#2b2f36"/><circle cx="78" cy="57" r="2.2" fill="#2b2f36"/><path d="M63 67 Q70 72 77 67" stroke="#2b2f36" stroke-width="1.8" fill="none"/>` }
const FG={
  rechter:{oms:'persoon in zwarte toga met een hamer',teken:()=>fgPersoon({romp:'#1d1f24',haar:'#6b4a2b',h:0})+
    `<path d="M60 88 L70 100 L80 88" fill="#fff" stroke="#2b2f36"/><rect x="65" y="96" width="4" height="14" fill="#fff" stroke="#2b2f36" stroke-width=".8"/><rect x="71" y="96" width="4" height="14" fill="#fff" stroke="#2b2f36" stroke-width=".8"/>`+
    `<rect x="8" y="122" width="124" height="28" fill="#8a5a2b" stroke="#2b2f36"/><g transform="rotate(-35 104 112)"><rect x="101" y="96" width="6" height="30" rx="2" fill="#7a4a24" stroke="#2b2f36" stroke-width=".8"/><rect x="91" y="86" width="26" height="12" rx="3" fill="#a5683a" stroke="#2b2f36"/></g><rect x="112" y="114" width="20" height="8" rx="2" fill="#c98a4b" stroke="#2b2f36"/>`},
  politie:{oms:'persoon in donkerblauw uniform met pet',teken:()=>fgPersoon({romp:'#1b2a4a',h:1})+
    `<path d="M46 44 Q70 22 94 44 Z" fill="#1b2a4a" stroke="#2b2f36"/><rect x="44" y="42" width="52" height="7" rx="2" fill="#1b2a4a" stroke="#2b2f36"/><path d="M44 49 Q70 56 96 49" stroke="#111" stroke-width="3" fill="none"/><circle cx="70" cy="36" r="4" fill="#e0b43c"/>`+
    `<path d="M36 118 L104 118" stroke="#cfd6e4" stroke-width="6"/><path d="M84 104 l5 -3 l5 3 l-1 6 l-4 3 l-4 -3 z" fill="#e0b43c" stroke="#8a6a12" stroke-width=".8"/>`},
  burgemeester:{oms:'persoon in pak met een gouden ketting',teken:()=>fgPersoon({romp:'#3a3f4a',haar:'#cfcfcf',h:3})+
    `<path d="M62 88 L70 112 L78 88" fill="#fff"/><path d="M68 92 L70 112 L72 92 Z" fill="#9b1c2c"/>`+
    `<path d="M44 96 Q70 134 96 96" stroke="#d9a521" stroke-width="5" fill="none" stroke-dasharray="6 3"/><circle cx="70" cy="120" r="8" fill="#e8c14a" stroke="#8a6a12" stroke-width="1.5"/><path d="M66 120 h8 M70 116 v8" stroke="#8a6a12" stroke-width="1.5"/>`},
  leraar:{oms:'persoon voor een schoolbord',teken:()=>`<rect x="8" y="10" width="124" height="70" rx="3" fill="#2f5d3a" stroke="#5a3b1e" stroke-width="4"/><path d="M20 30 h30 M20 44 h45 M20 58 h22" stroke="#e9efe6" stroke-width="3"/><path d="M80 34 l8 8 l14 -16" stroke="#e9efe6" stroke-width="3" fill="none"/>`+
    `<g transform="translate(20 34) scale(.82)">${fgPersoon({romp:'#c75b39',haar:'#3b2a1a',h:2})}</g>`},
  zorg:{oms:'persoon in wit pak met een rood kruis',teken:()=>fgPersoon({romp:'#f4f6f8',haar:'#2b2016',h:1})+
    `<rect x="54" y="108" width="32" height="32" rx="4" fill="#fff" stroke="#c8323c" stroke-width="2"/><path d="M70 113 v22 M59 124 h22" stroke="#c8323c" stroke-width="6"/>`},
  koning:{oms:'persoon met een kroon en een rode mantel',teken:()=>fgPersoon({romp:'#9b1c2c',h:0})+
    `<path d="M50 38 L54 20 L62 32 L70 16 L78 32 L86 20 L90 38 Z" fill="#e8c14a" stroke="#8a6a12" stroke-width="1.5"/><path d="M36 104 Q70 92 104 104 L102 112 Q70 100 38 112 Z" fill="#fff" stroke="#2b2f36"/>`},
  kamerlid:{oms:'persoon achter een spreekpult met microfoon',teken:()=>[0,1].map(r=>Array.from({length:7},(_,i)=>`<rect x="${4+i*19+r*9}" y="${8+r*20}" width="14" height="12" rx="3" fill="#2a5db0" opacity="${.75-r*.25}"/>`).join('')).join('')+
    `<g transform="translate(6 -6) scale(.9)">${fgPersoon({romp:'#2f3e5c',haar:'#7a4a24',h:2})}</g>`+
    `<path d="M24 112 L116 112 L106 150 L34 150 Z" fill="#b98c5a" stroke="#2b2f36" stroke-width="1.5"/><path d="M70 112 L70 92" stroke="#2b2f36" stroke-width="3"/><ellipse cx="70" cy="88" rx="5" ry="7" fill="#2b2f36"/>`},
  stembus:{oms:'doos met een gleuf en een briefje',teken:()=>`<rect x="26" y="56" width="88" height="80" rx="4" fill="#e07b16" stroke="#2b2f36" stroke-width="2"/><rect x="48" y="62" width="44" height="6" rx="2" fill="#2b2f36"/>`+
    `<g transform="rotate(-8 70 40)"><rect x="52" y="14" width="36" height="46" fill="#fff" stroke="#2b2f36"/><rect x="58" y="22" width="7" height="7" fill="#c8323c" stroke="#2b2f36"/><path d="M68 25 h14 M58 36 h7 M68 39 h14 M58 47 h7 M68 50 h14" stroke="#626873"/><rect x="58" y="33" width="7" height="7" fill="#fff" stroke="#2b2f36"/></g>`+
    `<rect x="118" y="92" width="16" height="4" rx="2" fill="#c8323c" transform="rotate(-50 126 94)"/>`},
  brievenbus:{oms:'doos op een paal met een klep',teken:()=>`<rect x="64" y="96" width="12" height="54" fill="#626873"/><path d="M30 50 Q30 24 56 24 L84 24 Q110 24 110 50 L110 100 L30 100 Z" fill="#c8323c" stroke="#2b2f36" stroke-width="2"/><rect x="44" y="52" width="52" height="8" rx="3" fill="#2b2f36"/><path d="M50 74 h40" stroke="#8a1a22" stroke-width="3"/>`},
  wetboek:{oms:'dik boek met een weegschaal op de kaft',teken:()=>`<rect x="30" y="18" width="84" height="118" rx="4" fill="#5c1a22" stroke="#2b2f36" stroke-width="2"/><rect x="26" y="18" width="12" height="118" rx="3" fill="#3f1117"/><rect x="112" y="24" width="8" height="106" fill="#efe6d2" stroke="#2b2f36"/>`+
    `<g stroke="#e8c14a" stroke-width="3" fill="none"><path d="M74 44 v52 M50 54 h48 M60 104 h28"/><path d="M50 54 l-12 24 h24 z M98 54 l-12 24 h24 z" stroke-width="2"/></g><path d="M38 78 q12 10 24 0 M86 78 q12 10 24 0" fill="#e8c14a"/>`},
  krant:{oms:'vel papier met koppen en een foto',teken:()=>`<rect x="18" y="16" width="104" height="122" fill="#f7f4ec" stroke="#2b2f36" stroke-width="1.5"/><rect x="28" y="26" width="84" height="12" fill="#2b2f36"/><rect x="28" y="46" width="40" height="34" fill="#9fb3c8"/>`+
    `<path d="M74 50 h38 M74 58 h38 M74 66 h38 M74 74 h30 M28 90 h84 M28 98 h84 M28 106 h84 M28 114 h60 M28 122 h70" stroke="#8a8f98" stroke-width="3"/>`},
  verhalenboek:{oms:'boek met een draak op de kaft',teken:()=>`<rect x="30" y="18" width="84" height="118" rx="4" fill="#2e8b4e" stroke="#2b2f36" stroke-width="2"/><rect x="26" y="18" width="12" height="118" rx="3" fill="#1f6136"/>`+
    `<path d="M50 96 Q60 60 84 70 Q96 52 104 66 Q94 66 92 76 Q100 92 80 98 Z" fill="#e07b16" stroke="#2b2f36"/><circle cx="96" cy="64" r="2" fill="#2b2f36"/><path d="M60 80 l-8 -12 l12 4 z" fill="#d9a521"/>`},
  kookboek:{oms:'boek met een pan op de kaft',teken:()=>`<rect x="30" y="18" width="84" height="118" rx="4" fill="#d9a521" stroke="#2b2f36" stroke-width="2"/><rect x="26" y="18" width="12" height="118" rx="3" fill="#a87d12"/>`+
    `<path d="M48 76 h56 v18 q0 12 -12 12 h-32 q-12 0 -12 -12 z" fill="#626873" stroke="#2b2f36"/><path d="M104 82 h14" stroke="#2b2f36" stroke-width="4"/><path d="M62 70 q4 -10 0 -18 M76 70 q4 -10 0 -18 M90 70 q4 -10 0 -18" stroke="#fff" stroke-width="2" fill="none"/>`}
};
// een keuze-tekening: plaatje + korte beschrijving (schermlezer, "Jouw antwoord")
const fgKeuze=k=>`${fgSvg(FG[k].teken(),FG[k].oms,true)}<span class="sr-only">${FG[k].oms}</span>`;
const fgFiguur=k=>fgSvg(FG[k].teken(),FG[k].oms,false);
// soort 1: kies het goede plaatje. fout: [[sleutel, uitleg]]
function fgKiesVraag(id,niv,vraag,goed,fout,uitleg,dtag){
  beeldvraag(id,niv,vraag,fgKeuze(goed),fout.map(([k,u])=>[fgKeuze(k),u]),uitleg,'',dtag||'begrip');
  blLaatste.kern='fg-kies-'+goed; blLaatste.optBeeld=true }
// soort 2: één tekening bij de vraag
function fgFiguurVraag(id,niv,vraag,figuur,goed,fout,uitleg,dtag){
  beeldvraag(id,niv,vraag,goed,fout,uitleg,fgFiguur(figuur),dtag||'begrip'); blLaatste.kern='fg-'+figuur+'-'+id }

// ---------- 1. Wie is wie? (kies het goede plaatje) ----------
const FG_T={rechter:'een rechter: zwarte toga, witte bef en een hamer',politie:'een politieagent: donkerblauw uniform en een pet met embleem',
  burgemeester:'de burgemeester: de gouden ambtsketen',leraar:'een leraar bij het schoolbord',zorg:'een verpleegkundige: wit pak met een rood kruis',
  koning:'een koning: kroon en mantel',kamerlid:'een Kamerlid achter het spreekgestoelte'};
const fgNiet=(k,wie)=>`Dit is ${FG_T[k]}. ${wie}`;
fgKiesVraag('recht',3,'In welk plaatje zie je een politieagent?','politie',
  [['rechter',fgNiet('rechter','Een politieagent draagt een blauw uniform.')],['leraar',fgNiet('leraar','Een politieagent draagt een blauw uniform.')],['zorg',fgNiet('zorg','Een politieagent draagt een blauw uniform.')]],
  'Een politieagent herken je aan het donkerblauwe uniform en de pet met embleem. De politie zorgt dat mensen zich aan de wet houden.');
fgKiesVraag('recht',4,'In welk plaatje zie je een rechter?','rechter',
  [['politie',fgNiet('politie','Een rechter draagt een zwarte toga.')],['burgemeester',fgNiet('burgemeester','Een rechter draagt een zwarte toga.')],['leraar',fgNiet('leraar','Een rechter draagt een zwarte toga.')]],
  'Een rechter draagt in de rechtszaal een zwarte toga met een witte bef. De rechter beslist of iemand de wet heeft overtreden.');
fgKiesVraag('bestuur',4,'In welk plaatje zie je een burgemeester?','burgemeester',
  [['rechter',fgNiet('rechter','Een burgemeester draagt een gouden ketting.')],['politie',fgNiet('politie','Een burgemeester draagt een gouden ketting.')],['koning',fgNiet('koning','Een burgemeester draagt geen kroon, maar een gouden ketting.')]],
  'Een burgemeester draagt bij belangrijke momenten de ambtsketen: een gouden ketting met het wapen van de gemeente.');
fgKiesVraag('rijk',5,'In welk plaatje zie je een Kamerlid dat in de Tweede Kamer spreekt?','kamerlid',
  [['rechter',fgNiet('rechter','Een Kamerlid spreekt achter het spreekgestoelte.')],['burgemeester',fgNiet('burgemeester','Een Kamerlid spreekt achter het spreekgestoelte.')],['leraar',fgNiet('leraar','Een Kamerlid spreekt achter het spreekgestoelte.')]],
  'In de Tweede Kamer spreken Kamerleden vanachter het spreekgestoelte met een microfoon. Zo debatteren ze over nieuwe wetten.');
fgKiesVraag('verkiezingen',3,'In welk plaatje zie je waar je je stembiljet in doet?','stembus',
  [['brievenbus','Dit is een brievenbus. Daar doe je brieven in, geen stembiljet.'],['krant','Dit is een krant. Daar lees je het nieuws in.'],['wetboek','Dit is een wetboek. Daar staan wetten in.']],
  'Na het stemmen vouw je het stembiljet dicht en doe je het in de stembus: een doos met een gleuf.');
fgKiesVraag('regels',5,'In welk boek staan wetten waar iedereen zich aan moet houden?','wetboek',
  [['krant','Dit is een krant. Daar staat het nieuws in, geen wetten.'],['verhalenboek','Dit is een verhalenboek. Daar staan verzonnen verhalen in.'],['kookboek','Dit is een kookboek. Daar staan recepten in.']],
  'In een wetboek staan wetten. De weegschaal is het teken van het recht: eerlijk afwegen. Elk artikel in een wetboek is een regel.');

// ---------- 2. Wat doet deze persoon? (één tekening) ----------
fgFiguurVraag('recht',5,'Kijk naar het plaatje. Wat doet deze persoon?','rechter','Beslissen of iemand de wet heeft overtreden',
  [['Nieuwe wetten maken voor het hele land','Wetten maken doen de regering en het parlement. Kijk naar de zwarte toga en de hamer.'],
   ['Op straat mensen aanhouden die iets stelen','Dat doet de politie, in een blauw uniform. Deze persoon draagt een zwarte toga.'],
   ['De gemeente leiden met de wethouders','Dat doet de burgemeester, met een gouden ketting. Deze persoon draagt een toga.']],
  'De zwarte toga, de witte bef en de hamer horen bij een rechter. Een rechter beslist of iemand de wet heeft overtreden en welke straf past.');
fgFiguurVraag('bestuur',5,'Kijk naar het plaatje. Wat doet deze persoon?','burgemeester','De gemeente leiden samen met de wethouders',
  [['Beslissen of iemand de wet heeft overtreden','Dat doet een rechter, in een zwarte toga. Deze persoon draagt een gouden ketting.'],
   ['Een land regeren als koning of koningin','Een koning draagt een kroon. Deze persoon draagt een gouden ketting.'],
   ['Op straat helpen bij een ongeluk','Dat doen de politie en de ambulance. Kijk naar de gouden ketting.']],
  'De gouden ambtsketen hoort bij de burgemeester. De burgemeester leidt de gemeente samen met de wethouders en zorgt voor orde en veiligheid.');
fgFiguurVraag('recht',4,'Kijk naar het plaatje. Wat doet deze persoon?','politie','Zorgen dat mensen zich aan de wet houden',
  [['Beslissen welke straf iemand krijgt','Dat doet een rechter, in een zwarte toga. Deze persoon draagt een blauw uniform.'],
   ['Zieke mensen verzorgen in het ziekenhuis','Dat doet een verpleegkundige, in een wit pak. Deze persoon draagt een blauw uniform.'],
   ['Nieuwe wetten bedenken in Den Haag','Dat doen de regering en het parlement. Kijk naar het uniform en de pet.']],
  'Het donkerblauwe uniform en de pet met embleem horen bij de politie. De politie zorgt voor veiligheid en dat mensen zich aan de wet houden.');
fgFiguurVraag('rijk',6,'Kijk naar het plaatje. Wat gebeurt hier?','kamerlid','Een Kamerlid praat in de Tweede Kamer over een wet',
  [['Een rechter doet uitspraak in een rechtszaak','Een rechter draagt een toga en zit achter een tafel. Hier staat iemand achter een spreekpult.'],
   ['Een leraar legt een som uit in de klas','In een klas staat een schoolbord. Hier staat iemand achter een spreekpult met microfoon.'],
   ['De koning leest een verhaal voor aan kinderen','Een koning draagt een kroon. Hier staat iemand zonder kroon achter een spreekpult.']],
  'Achter het spreekgestoelte met de microfoon en voor de blauwe stoelen: zo spreken Kamerleden in de Tweede Kamer. Ze praten over nieuwe wetten en controleren de regering.');
fgFiguurVraag('regels',6,'Kijk naar het plaatje. Wat staat er in dit boek?','wetboek','Wetten: regels waar iedereen zich aan moet houden',
  [['Het nieuws van vandaag uit binnen- en buitenland','Het nieuws staat in de krant. Op dit dikke boek staat een weegschaal, het teken van het recht.'],
   ['De afspraken van één klas over samen spelen','Klassenregels staan op een poster in de klas, niet in een wetboek.'],
   ['Verhalen over draken en ridders van vroeger','Dat is een verhalenboek. Op dit dikke boek staat een weegschaal, het teken van het recht.']],
  'De weegschaal is het teken van het recht. In een wetboek staan de wetten, zoals het Wetboek van Strafrecht.');

// ---------- 3. Bij welke macht hoort deze persoon? (vervangt het schema met letters, keuring eigenaar 27-12) ----------
const FG_MACHT={wet:'wetgevende macht',uit:'uitvoerende macht',recht:'rechterlijke macht'};
const fgMachtFout=(zonder,waarom)=>Object.entries(FG_MACHT).filter(([k])=>k!==zonder).map(([k,m])=>[m,waarom[k]]).concat([['controlerende macht','Een aparte controlerende macht bestaat niet in de trias politica. Er zijn drie machten.']]);
fgFiguurVraag('machten',6,'Kijk naar het plaatje. Bij welke macht hoort deze persoon?','rechter',FG_MACHT.recht,
  fgMachtFout('recht',{wet:'De wetgevende macht maakt de wetten: regering en parlement. Deze persoon draagt een toga.',uit:'De uitvoerende macht voert de wetten uit, zoals de ministers en de politie. Een toga hoort bij de rechter.'}),
  'Een rechter in toga hoort bij de rechterlijke macht. Die beslist of iemand de wet heeft overtreden, los van de regering.','machten');
fgFiguurVraag('machten',7,'Kijk naar het plaatje. Bij welke macht hoort deze persoon?','kamerlid',FG_MACHT.wet,
  fgMachtFout('wet',{uit:'De uitvoerende macht voert de wetten uit: de regering met de ministeries. Hier spreekt een Kamerlid.',recht:'De rechterlijke macht zijn de rechters, in toga. Hier spreekt een Kamerlid.'}),
  'Kamerleden maken samen met de regering de wetten. Daarom horen ze bij de wetgevende macht. Ze controleren ook de regering.','machten');
fgFiguurVraag('machten',8,'Kijk naar het plaatje. Bij welke macht hoort deze persoon?','politie',FG_MACHT.uit,
  fgMachtFout('uit',{wet:'De wetgevende macht maakt de wetten. De politie maakt geen wetten, maar zorgt dat mensen ze naleven.',recht:'De rechterlijke macht zijn de rechters. De politie houdt mensen aan, de rechter beslist.'}),
  'De politie zorgt dat de wetten worden uitgevoerd en nageleefd. Ze valt onder de regering en hoort bij de uitvoerende macht.','machten');
