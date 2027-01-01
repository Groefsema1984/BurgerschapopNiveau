// Op Niveau © 2026. Checkronde 17-12: bij "Begrippen invullen" helpt de beginletter alleen bij zelf typen.
// In de meerkeuzevorm verklapt die letter vaak het antwoord (maar één keuze begint ermee). Daar valt de hint weg,
// op het scherm en in het voorlezen. Wrapper om maakItem, zodat de gedeelde motor (vraag.js) gelijk blijft.
const _maakItemLetter=maakItem;
maakItem=function(id,opt){ const it=_maakItemLetter(id,opt);
  // De figuur hoort bij de meerkeuzevraag van het leerdoel. Een tik- of verbetervraag uit een thema (v.ti, v.sa) stelt een andere vraag:
  // daar gaat hij weg, net als bij volgorde en koppel. Stelt tik/open/saboteur dezelfde vraag (inspraak, verkiezingen, geld), dan blijft hij
  // staan (melding Digitaal 28-12, keuring 16).
  if(it&&it.v&&it.v.fig&&((it.vorm==='tik'&&it.v.ti)||(it.vorm==='sab'&&it.v.sa)||['volgorde','koppel'].includes(it.vorm))) it.fig='';
  if(it&&it.vorm==='mc'&&typeof it.vraag==='string') it.vraag=it.vraag.replace(/<br><span class="zacht klein letterhint">[\s\S]*?<\/span>/,'');
  return it };
// Kwaliteitscontrole 1-1-2027: in het voortgezet onderwijs (niveau 7-12) verraadt de beginletter bij "Begrippen invullen"
// te veel. Daar staat de letter niet meer in de vraag. Bij oefenen krijgt het kind na de eerste fout een hint over de betekenis
// (het begrip anders gezegd, b8s) en nog één poging; pas daarna komt het antwoord. Lukt anders zeggen niet, dan is de hint de letter.
const voBegripHint = it => !!(it&&it.vorm==='open'&&/\.\d+w$/.test(it.ld||'')&&LD[it.ld]&&LD[it.ld].niv>=7);
const _maakItemVoHint=maakItem;
maakItem=function(id,opt){ const it=_maakItemVoHint(id,opt);
  if(voBegripHint(it)&&typeof it.vraag==='string') it.vraag=it.vraag.replace(/<br><span class="zacht klein letterhint">[\s\S]*?<\/span>/,'');
  return it };
const _hintMogelijkVo=hintMogelijk;
hintMogelijk=function(it){ return _hintMogelijkVo(it)||!!(voBegripHint(it)&&SES&&SES.soort==='oefen'&&it.trede===3&&it.bron!=='spiegel'&&it.v&&it.v.b) };
const _hintTekstVo=hintTekst;
hintTekst=function(it,res){
  if(!voBegripHint(it)||!it.v||!it.v.b||(res&&res.fb)) return _hintTekstVo(it,res);
  const b=it.v.b, twee=typeof OMSCHR2!=='undefined'?OMSCHR2[b[0]]:'', gezien=String(it.v.oms||b[1]);
  const anders=twee&&twee!==gezien?twee:(gezien!==b[1]?b[1]:'');
  return anders?`<p><b>Hint · anders gezegd:</b> ${metPunt(Cap(anders))}</p>`:`<p><b>Hint:</b> het begint met de letter <b>${b[0].charAt(0).toUpperCase()}</b>.</p>` };
