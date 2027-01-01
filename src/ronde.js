// Burgerschap op Niveau © 2026 Op Niveau. Mix van een oefenronde (feedback eigenaar 26-12: "nog steeds erg plat, geen
// afbeeldingen, veel begrippen"). Gemeten in 45 rondes: 0-2 plaatjes per 5 rondes en 5-7 begripsvragen per 10.
// Drie regels per ronde, alleen bij oefenen (slim, per domein, per thema):
//  1. hoogstens 3 nieuwe begripsvragen (leerdoelen thema.N b/w, bron nieuw of oefen): daarna een ander leerdoel.
//     Herhaalvragen uit de foutenbank, herhaalmomenten, spiegel- en succesvragen blijven zoals ze zijn en tellen niet mee.
//  2. minstens 2 vragen bij een plaatje (b8n, b8q), rond vraag 3 en 7, als het niveau plaatjesvragen heeft.
//     Hetzelfde plaatje komt niet terug binnen ongeveer 5 rondes (S.beeldRecent, laatste 10 plaatjes); een niveau met
//     weinig plaatjes (minder dan 16) krijgt 1 plaatje per ronde.
// De motor zelf (adaptief.js) blijft gelijk: dit bestand zit er alleen omheen, zoals intro.js om toonItem.
// Meting: items van deze regels krijgen it.mix ('ronde-beeld' of 'ronde-ander'). Bestaat er een vormArm(ld,'beeld') die
// 'uit' geeft (groep zonder plaatje in een meting), dan slaat regel 2 dat leerdoel over.
const RONDE_MAX_BEGRIP=3, RONDE_MIN_BEELD=2, RONDE_BEELD_GEHEUGEN=10;
// 3. (ronde 28-12, panel: redeneren bleef 4-13% van een ronde) 3 redeneervragen, rond vraag 2, 5 en 8: waarom,
//    welk argument, welk belang, wat doe je in deze situatie, wie wil wat. Dat is meerkeuze, of na twee keer meerkeuze
//    de koppelvraag 'Wie wil wat?' (thema vraagstuk), zodat de afwisselregel blijft gelden.
const RONDE_MIN_REDENEER=3;   // doel 3 (30%); de test eist er minstens 2
// groep 3-5 (niveau 1-3) heeft geen koppelvraag 'Wie wil wat?': daar zou een derde redeneervraag (meerkeuze) de
// plaatjes verdringen, want na twee keer meerkeuze moet er een andere vorm komen. Daar is het doel 2.
const redeneerDoel=n=>n<=3?2:RONDE_MIN_REDENEER;
const REDENEER=/(\bwaarom\b|\bargument|\breden\b|\bbelang\b|\bwelke waarden?\b|\bwat doe je\b|\bwat kun je\b|\bwat is hier\b|\bwat klopt (er )?niet\b|\bwie wil wat\b|\bwat is eerlijk\b)/i;
const isRedeneerQ=q=>!!q&&!q.fig&&!q.optBeeld&&REDENEER.test(String(q.vraag||''));
const isRedeneerIt=it=>!!(it&&it.v&&((it.vorm==='mc'&&isRedeneerQ(it.v))||(it.vorm==='koppel'&&it.v.kp)));
// een vraag bij een plaatje, of een meerkeuzevraag waarvan de keuzes tekeningen zijn (b8r)
const isBeeldIt=it=>!!(it&&(it.fig||(it.vorm==='mc'&&it.v&&it.v.optBeeld)));
const isBegripLd=id=>/\.\d+[bw]$/.test(id||'');
const isNieuwBegrip=it=>!!it&&isBegripLd(it.ld)&&['nieuw','oefen',undefined].includes(it.bron)&&!it.tussen;
const beeldSleutel=it=>it&&it.v?(it.v.kern||String(it.v.vraag||'')+'|'+String(it.v.goed||'')):'';
// thema-leerdoelen (thema.N) met een plaatjesvraag op niveau n of n-1, per niveau één keer uitgerekend.
// Heeft een niveau minder dan RONDE_MIN_SLEUTELS verschillende plaatjes (klas 6: 8), dan krijgt een ronde er maar 1;
// anders komt hetzelfde plaatje binnen een paar rondes terug. Lenen van lagere niveaus doen we niet: dan krijgt
// 6 vwo groep-8-sommen (keuring 16, M3-8 en r3).
const RONDE_MIN_SLEUTELS=16, _beeldLds={}, _beeldAantal={};
const beeldSleutels=(lo,hi)=>{ const ks=new Set(); THEMAS.forEach(t=>t.vragen.filter(q=>(q.fig||q.optBeeld)&&q.niv<=hi&&q.niv>=lo).forEach(q=>ks.add(q.kern||q.vraag+'|'+q.goed))); return ks.size };
function beeldLds(n){ if(_beeldLds[n]) return _beeldLds[n];
  return _beeldLds[n]=THEMAS.filter(t=>t.vragen.some(q=>(q.fig||q.optBeeld)&&q.niv<=n&&q.niv>=n-1)&&LD[t.id+'.'+n]).map(t=>t.id+'.'+n) }
function beeldMin(n){ return beeldSleutels(n-1,n)>=RONDE_MIN_SLEUTELS?RONDE_MIN_BEELD:1 }
function rondeTel(){ const r={begrip:0,beeld:0,redeneer:0}; (SES.gezien||[]).forEach(x=>{ if(x.b) r.begrip++; if(x.f) r.beeld++; if(x.r) r.redeneer++ }); return r }
// thema-leerdoelen met redeneervragen op niveau n of n-1 (en de koppelvraag 'Wie wil wat?' tot 3 niveaus lager)
const _redLds={};
function redeneerLds(n){ if(_redLds[n]) return _redLds[n];
  return _redLds[n]=THEMAS.filter(t=>LD[t.id+'.'+n]&&(t.vragen.some(q=>isRedeneerQ(q)&&q.niv<=n&&q.niv>=n-1)||(t.kop||[]).some(k=>k.niv<=n&&k.niv>=n-3))).map(t=>t.id+'.'+n) }
function redeneerItem(ctx){ const n=ctx.niv||S.niv, nietMc=tweeKeerMc();
  const mag=redeneerLds(n).filter(id=>(!ctx.dom||LD[id].dom===ctx.dom)&&(ctx.modus!=='tijdvak'||LD[id].tv===ctx.tv)&&!jongVoorbeeld(id)&&(!nietMc||LD[id].koppel));
  if(!mag.length) return null; const gehad=[].concat(...(SES.tw||[]));
  try{ rondeBeeldFilter=q=>isRedeneerQ(q)&&q.niv>=n-1;   // in maak() van het thema-leerdoel alleen redeneervragen
    // minder meerkeuze: is er een koppelvraag 'Wie wil wat?', dan krijgt die vaak voorrang (ook redeneren, geen meerkeuze)
    const kop=mag.filter(id=>LD[id].koppel), metKop=nietMc||(kop.length&&Math.random()<0.5);
    const pogingen=(metKop?[['koppel',kop]]:[]).concat(nietMc?[]:[['mc',mag]]);   // lukt de koppelvraag niet, dan meerkeuze
    for(const [vorm,lijst] of pogingen) for(let p=0;p<20&&lijst.length;p++){ const id=lijst[Math.floor(Math.random()*lijst.length)]; const it=maakItem(id,{trede:3,vorm,bron:'oefen'});
      if(it&&isRedeneerIt(it)&&!tweelingSleutels(it).some(k=>gehad.includes(k))){ it.mix='ronde-redeneer'; return it } } }
  finally{ rondeBeeldFilter=null }
  return null }
function beeldItem(ctx){ const n=ctx.niv||S.niv;
  const mag=beeldLds(n).filter(id=>(!ctx.dom||LD[id].dom===ctx.dom)&&(ctx.modus!=='tijdvak'||LD[id].tv===ctx.tv)
    &&!jongVoorbeeld(id)&&!(typeof vormArm==='function'&&vormArm(id,'beeld')==='uit'));
  // liefst een leerdoel dat niet midden in een trapje zit en een plaatje dat het kind een tijd niet zag; lukt dat niet,
  // dan eerst ook de andere leerdoelen, daarna een korter geheugen (anders valt het plaatje na een paar rondes weg)
  if(!mag.length) return null; const rustig=mag.filter(id=>[0,3].includes(ldS(id).tr||0)), gehad=[].concat(...(SES.tw||[])), geh=beeldGeheugen(n);
  const pogingen=[[rustig,geh],[mag,geh],[mag,Math.floor(geh/2)],[mag,0]].filter(([l])=>l.length);
  try{ for(const [lds,m] of pogingen){ const recent=m?(S.beeldRecent||[]).slice(-m):[];
      rondeBeeldFilter=q=>(q.fig||q.optBeeld)&&q.niv>=n-1&&!recent.includes(q.kern||String(q.vraag)+'|'+String(q.goed));   // in maak() van het thema-leerdoel alleen deze vragen
      for(let p=0;p<20;p++){ const id=lds[Math.floor(Math.random()*lds.length)]; const it=maakItem(id,{trede:3,vorm:'mc',bron:'oefen'});
        if(it&&isBeeldIt(it)&&!(it.v.bniv<n-1)&&!recent.includes(beeldSleutel(it))&&!tweelingSleutels(it).some(k=>gehad.includes(k))){ it.mix='ronde-beeld'; return it } } } }
  finally{ rondeBeeldFilter=null }
  return null }
// hoeveel plaatjes niet terugkomen: 10 (ongeveer 5 rondes), minder als het niveau weinig verschillende plaatjes heeft
function beeldGeheugen(n){ if(_beeldAantal[n]==null) _beeldAantal[n]=beeldSleutels(n-1,n);
  return Math.min(RONDE_BEELD_GEHEUGEN,Math.max(2,_beeldAantal[n]-3)) }
const _volgendeRonde=volgende;
volgende=function(ctx){
  if(!SES||SES.soort!=='oefen'||!['slim','domein','tijdvak'].includes(ctx.modus||'slim')) return _volgendeRonde(ctx);
  const tel=rondeTel(), i=SES.i||0;
  // regel 2: rond vraag 3 en 7 een plaatjesvraag als die er nog niet was. Niet na twee keer meerkeuze: dan zou de
  // afwisselregel het plaatje (meerkeuze) ombouwen naar een andere vorm, en valt het plaatje weg. Dan een vraag later.
  // regel 3: rond vraag 2, 5 en 8 een redeneervraag als die er nog niet genoeg waren. Is er ook een plaatje nodig, dan
  // gaat het plaatje voor; na een spiegelvraag (meerkeuze) kan het vaak pas een vraag later.
  // kwaliteitscontrole 1-1-2027 (rondemixtest wiebelde per seed): aan het eind van de ronde haalt een regel wat nog
  // mist in, zodra er niet meer vragen over zijn dan er nog nodig zijn (plus één voor de afwisselregel).
  const n0=ctx.niv||S.niv, rest=Math.max(0,(SES.n||10)-i), nodigB=Math.max(0,beeldMin(n0)-tel.beeld), nodigR=Math.max(0,redeneerDoel(n0)-tel.redeneer), haast=nodigB+nodigR>=rest-1;
  const tekBeeld=nodigB?(haast?nodigB:Math.floor((i+3)/4)-tel.beeld):0, tekRed=nodigR?(haast?nodigR:Math.floor((i+3)/3)-tel.redeneer):0;
  // kwaliteitscontrole 1-1-2027 (expert leren): de vaste plekken gingen vóór de foutenbank, en bij een zwak kind bleven fouten
  // dan open (53 van 57 na 30 dagen). Staan er fouten klaar, dan komen die in een Slim-ronde eerst, tot 3 per ronde, op elke
  // plek waar geen plaatjes- of redeneerregel wacht.
  if((ctx.modus||'slim')==='slim'&&tekBeeld<=0&&tekRed<=0&&(SES.fbRonde||0)<3&&typeof fbDue==='function'&&fbDue().length){ const x=_volgendeRonde(Object.assign({},ctx,{modus:'fouten'})); if(x){ SES.fbRonde=(SES.fbRonde||0)+1; return x } }
  const regels=[[tekBeeld,()=>!tweeKeerMc()&&beeldItem(ctx)],[tekRed,()=>redeneerItem(ctx)]].filter(([t])=>t>0);   // plaatje eerst: daar zijn er minder van
  for(const [,maak] of regels){ const x=maak(); if(x) return x }
  let it=_volgendeRonde(ctx);
  // regel 1: al 3 nieuwe begripsvragen gehad? dan een ander leerdoel van dit niveau (zwakste eerst, met wat toeval)
  if(isNieuwBegrip(it)&&tel.begrip>=RONDE_MAX_BEGRIP){ const n=ctx.niv||S.niv, recent=(ctx.recent||[]).slice(-2);
    const kand=LDS.filter(l=>l.niv===n&&!isBegripLd(l.id)&&!l.oefen&&!l.film&&(!ctx.dom||l.dom===ctx.dom)&&(ctx.modus!=='tijdvak'||l.tv===ctx.tv)&&!recent.includes(l.id));
    if(kand.length){ const sc=l=>(100-ldS(l.id).b)+Math.random()*40; kand.sort((a,b)=>sc(b)-sc(a)); const x=itemVoor(kand[0].id); if(x){ x.mix='ronde-ander'; it=x } } }
  return it };
// onthoud per ronde wat getoond is; plaatjes ook over rondes heen (S.beeldRecent)
const _toonItemRonde=toonItem;
toonItem=function(it){ if(SES&&SES.soort==='oefen'&&it){ (SES.gezien=SES.gezien||[]).push({b:isNieuwBegrip(it),f:isBeeldIt(it),r:isRedeneerIt(it)});
    if(isBeeldIt(it)){ const k=beeldSleutel(it); S.beeldRecent=(S.beeldRecent||[]).filter(x=>x!==k).concat([k]).slice(-RONDE_BEELD_GEHEUGEN) } }
  return _toonItemRonde(it) };
// een opgave die niet goed rendert en wordt overgeslagen, telt ook hier niet mee
const _overslaanRonde=opgaveOverslaan;
opgaveOverslaan=function(){ try{ if(SES&&SES.soort==='oefen'&&SES.gezien&&SES.gezien.length) SES.gezien.pop() }catch(e){} return _overslaanRonde() };
