// ===== Denkfouten: elke fout krijgt een categorie (over leerdoelen heen) =====
// Een vraag kan de categorie zelf meegeven (derde deel van een foute keuze: 'fout § uitleg § machten').
// Anders wordt de feedbacktekst herkend. De docent ziet per klas welke denkfouten het vaakst voorkomen, met een tip
// voor een korte instructie aan de instructietafel.
const MISCONCEPTIES = [
  {id:'machten',naam:'Machten verwisseld (wetten maken, uitvoeren, rechtspreken)',re:/rechter|politie|regering|kamer|minister|advocaat|openbaar ministerie|\bom\b|wetten? maakt|machten/,
   tip:'Teken de trias politica op het bord en laat leerlingen bij elk ambt (Kamerlid, minister, rechter, agent, officier van justitie) aanwijzen bij welke macht het hoort en wat het wel en niet mag.'},
  {id:'lagen',naam:'Bestuurslagen verwisseld (gemeente, provincie, waterschap, Rijk, EU)',re:/gemeente|provincie|waterschap|burgemeester|commissaris|europe|\beu\b|lidsta/,
   tip:'Maak een kaart van de bestuurslagen van klein naar groot. Laat leerlingen voorbeelden uit hun eigen omgeving (speeltuin, dijk, snelweg, paspoort) bij de juiste laag plakken.'},
  {id:'meerderheid',naam:'Democratie gezien als: de meerderheid beslist alles',re:/meerderheid|minderheid|meeste stemmen|helft|zin krijgt/,
   tip:'Bespreek een voorbeeld waarin de meerderheid iets wil wat een minderheid raakt. Laat zien dat grondrechten en de rechter ook de minderheid beschermen.'},
  {id:'vrijheid',naam:'Vrijheid zonder grenzen of zonder afweging',re:/vrijheid|afweg|botsen|grens|eigen rechter/,
   tip:'Werk met een dilemma: twee rechten botsen. Laat leerlingen per recht een argument geven en daarna samen afwegen wat zwaarder weegt, en waarom.'},
  {id:'mening',naam:'Feit en mening verward',re:/feit|mening|controleren|waar|nepnieuws|vooroordeel/,
   tip:'Vraag bij elke bewering: kun je dit nakijken? Zo ja, hoe? Laat leerlingen een bewering herschrijven van mening naar feit en andersom.'},
  {id:'online',naam:'Online risico of werking van algoritmes onderschat',re:/online|internet|adres|wachtwoord|algoritme|account|deepfake|bot\b|filter/,
   tip:'Laat leerlingen hun eigen tijdlijn bekijken en bespreken waarom ze juist deze berichten zien. Oefen de stappen: stoppen, nadenken, een volwassene vertellen.'},
  {id:'geld',naam:'Geld, lenen en schulden',re:/geld|lenen|schuld|rente|sparen|betalen|tekort|uitgaven|inkomsten/,
   tip:'Reken samen een maandbudget door met inkomsten en uitgaven. Laat zien hoe achteraf betalen en kleine aankopen in games optellen.'},
  {id:'groep',naam:'Wij-zij-denken, vooroordelen en uitsluiting',re:/discrimin|vooroordeel|groepsdruk|uitlach|meedoen|evenveel waard/,
   tip:'Laat leerlingen een vooroordeel ombuigen naar een vraag ("Klopt dit voor iedereen?") en bespreek wat ze kunnen doen als ze uitsluiting zien.'},
  {id:'begrip',naam:'Begrippen verwisseld',re:/betekent|heet|is iets anders|omgedraaid|dat is een|begrip/,
   tip:'Zet de verwarde begrippen naast elkaar in een tabel met een kenmerk en een voorbeeld. Laat leerlingen zelf een voorbeeld bij elk begrip bedenken.'},
  {id:'argument',naam:'Argument, feit en mening door elkaar gehaald',re:/argument|andere keuze|mening zonder reden/,
   tip:'Laat leerlingen bij een keuze hardop zeggen: ik kies dit, omdat ... Wat na omdat komt, is het argument. Bespreek dat beide kanten argumenten hebben.'},
  {id:'aflezen',naam:'Niet goed gekeken in het plaatje, schema of de grafiek',re:/kijk|staaf|vakje|pijl|plaatje|grafiek/,
   tip:'Laat leerlingen eerst hardop zeggen wat ze in het plaatje zien, en dan pas antwoorden. Wijs samen aan waar het antwoord staat.'},
];
function misTag(fb,tag){
  if(tag==='woordvorm') return 'Woordvorm (betekenis goed)';   // geen spelling: het woord klopt, de vorm niet
  if(tag){ const m=MISCONCEPTIES.find(x=>x.id===tag); if(m) return m.naam }
  const t=String(fb||'').replace(/<[^>]+>/g,' ').toLowerCase(); if(!t.trim()) return '';
  const m=MISCONCEPTIES.find(x=>x.re.test(t)); return m?m.naam:'Overige denkfout';
}
const misTip = naam => (MISCONCEPTIES.find(m=>m.naam===naam||ontsmet(m.naam)===naam)||{}).tip||'';
