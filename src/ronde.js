// Burgerschap op Niveau © 2026 Op Niveau. Mix van een oefenronde (feedback eigenaar 26-12: "nog steeds erg plat, geen
// afbeeldingen, veel begrippen"). Gemeten in 45 rondes: 0-2 plaatjes per 5 rondes en 5-7 begripsvragen per 10.
// Twee regels per ronde, alleen bij oefenen (slim, per domein, per thema):
//  1. hoogstens 3 nieuwe begripsvragen (leerdoelen thema.N b/w, bron nieuw of oefen): daarna een ander leerdoel.
//     Herhaalvragen uit de foutenbank, herhaalmomenten, spiegel- en succesvragen blijven zoals ze zijn en tellen niet mee.
//  2. minstens 2 vragen bij een plaatje (b8n, b8q), rond vraag 3 en 7, als het niveau plaatjesvragen heeft.
//     Hetzelfde plaatje komt niet terug binnen ongeveer 5 rondes (S.beeldRecent, laatste 10 plaatjes); een niveau met
//     weinig plaatjes (minder dan 16) krijgt 1 plaatje per ronde.
// De motor zelf (adaptief.js) blijft gelijk: dit bestand zit er alleen omheen, zoals intro.js om toonItem.
// Meting: items van deze regels krijgen it.mix ('ronde-beeld' of 'ronde-ander'). Bestaat er een vormArm(ld,'beeld') die
// 'uit' geeft (groep zonder plaatje in een meting), dan slaat regel 2 dat leerdoel over.
const RONDE_MAX_BEGRIP=3, RONDE_MIN_BEELD=2, RONDE_BEELD_GEHEUGEN=10;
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
function rondeTel(){ const r={begrip:0,beeld:0}; (SES.gezien||[]).forEach(x=>{ if(x.b) r.begrip++; if(x.f) r.beeld++ }); return r }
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
  if(tel.beeld<beeldMin(ctx.niv||S.niv)&&tel.beeld<Math.floor((i+2)/4)&&!tweeKeerMc()){ const x=beeldItem(ctx); if(x) return x }
  let it=_volgendeRonde(ctx);
  // regel 1: al 3 nieuwe begripsvragen gehad? dan een ander leerdoel van dit niveau (zwakste eerst, met wat toeval)
  if(isNieuwBegrip(it)&&tel.begrip>=RONDE_MAX_BEGRIP){ const n=ctx.niv||S.niv, recent=(ctx.recent||[]).slice(-2);
    const kand=LDS.filter(l=>l.niv===n&&!isBegripLd(l.id)&&!l.oefen&&!l.film&&(!ctx.dom||l.dom===ctx.dom)&&(ctx.modus!=='tijdvak'||l.tv===ctx.tv)&&!recent.includes(l.id));
    if(kand.length){ const sc=l=>(100-ldS(l.id).b)+Math.random()*40; kand.sort((a,b)=>sc(b)-sc(a)); const x=itemVoor(kand[0].id); if(x){ x.mix='ronde-ander'; it=x } } }
  return it };
// onthoud per ronde wat getoond is; plaatjes ook over rondes heen (S.beeldRecent)
const _toonItemRonde=toonItem;
toonItem=function(it){ if(SES&&SES.soort==='oefen'&&it){ (SES.gezien=SES.gezien||[]).push({b:isNieuwBegrip(it),f:isBeeldIt(it)});
    if(isBeeldIt(it)){ const k=beeldSleutel(it); S.beeldRecent=(S.beeldRecent||[]).filter(x=>x!==k).concat([k]).slice(-RONDE_BEELD_GEHEUGEN) } }
  return _toonItemRonde(it) };
// een opgave die niet goed rendert en wordt overgeslagen, telt ook hier niet mee
const _overslaanRonde=opgaveOverslaan;
opgaveOverslaan=function(){ try{ if(SES&&SES.soort==='oefen'&&SES.gezien&&SES.gezien.length) SES.gezien.pop() }catch(e){} return _overslaanRonde() };
