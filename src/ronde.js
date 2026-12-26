// Burgerschap op Niveau © 2026 Op Niveau. Mix van een oefenronde (feedback eigenaar 26-12: "nog steeds erg plat, geen
// afbeeldingen, veel begrippen"). Gemeten in 45 rondes: 0-2 plaatjes per 5 rondes en 5-7 begripsvragen per 10.
// Twee regels per ronde, alleen bij oefenen (slim, per domein, per thema):
//  1. hoogstens 3 begripsvragen (leerdoelen thema.N b/w): daarna kiest de motor een ander leerdoel;
//  2. minstens 2 vragen bij een plaatje (b8n-beeld.js, rond vraag 3 en 7), als het niveau plaatjesvragen heeft.
// De motor zelf (adaptief.js) blijft gelijk: dit bestand zit er alleen omheen, zoals intro.js om toonItem.
const RONDE_MAX_BEGRIP=3, RONDE_MIN_BEELD=2;
const isBegripLd=id=>/\.\d+[bw]$/.test(id||'');
// thema-leerdoelen (thema.N) met een plaatjesvraag op niveau n of n-1, per niveau één keer uitgerekend
const _beeldLds={};
function beeldLds(n){ if(_beeldLds[n]) return _beeldLds[n];
  return _beeldLds[n]=THEMAS.filter(t=>t.vragen.some(q=>q.fig&&q.niv<=n&&q.niv>=n-1)&&LD[t.id+'.'+n]).map(t=>t.id+'.'+n) }
function rondeTel(){ const r={begrip:0,beeld:0}; (SES.gezien||[]).forEach(x=>{ if(x.b) r.begrip++; if(x.f) r.beeld++ }); return r }
function beeldItem(ctx){ const n=ctx.niv||S.niv, lds=beeldLds(n).filter(id=>!ctx.dom||LD[id].dom===ctx.dom).filter(id=>ctx.modus!=='tijdvak'||LD[id].tv===ctx.tv);
  if(!lds.length) return null; const gehad=[].concat(...(SES.tw||[]));
  for(let p=0;p<24;p++){ const id=lds[Math.floor(Math.random()*lds.length)]; const it=maakItem(id,{trede:3,vorm:'mc'});
    if(it&&it.fig&&!tweelingSleutels(it).some(k=>gehad.includes(k))) return it }
  return null }
const _volgendeRonde=volgende;
volgende=function(ctx){
  if(!SES||SES.soort!=='oefen'||!['slim','domein','tijdvak'].includes(ctx.modus||'slim')) return _volgendeRonde(ctx);
  const tel=rondeTel(), i=SES.i||0;
  // regel 2: rond vraag 3 en 7 een plaatjesvraag als die er nog niet was
  if(tel.beeld<RONDE_MIN_BEELD&&tel.beeld<Math.floor((i+2)/4)){ const x=beeldItem(ctx); if(x) return x }
  let it=_volgendeRonde(ctx);
  // regel 1: al 3 begripsvragen gehad? dan een ander leerdoel (de motor kiest opnieuw met de begrippen als 'net gehad')
  if(it&&isBegripLd(it.ld)&&tel.begrip>=RONDE_MAX_BEGRIP){ const n=ctx.niv||S.niv, recent=(ctx.recent||[]).slice(-2);
    const kand=LDS.filter(l=>l.niv===n&&!isBegripLd(l.id)&&!l.oefen&&!l.film&&(!ctx.dom||l.dom===ctx.dom)&&(ctx.modus!=='tijdvak'||l.tv===ctx.tv)&&!recent.includes(l.id));
    if(kand.length){ const sc=l=>(100-ldS(l.id).b)+Math.random()*40; kand.sort((a,b)=>sc(b)-sc(a)); const x=itemVoor(kand[0].id); if(x) it=x } }
  return it };
// onthoud per ronde wat getoond is (ook spiegel-, herhaal- en succesvragen tellen mee)
const _toonItemRonde=toonItem;
toonItem=function(it){ if(SES&&SES.soort==='oefen'&&it) (SES.gezien=SES.gezien||[]).push({b:isBegripLd(it.ld),f:!!it.fig}); return _toonItemRonde(it) };
