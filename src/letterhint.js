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
