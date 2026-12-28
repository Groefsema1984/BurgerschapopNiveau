// Op Niveau © 2026. Checkronde 17-12: bij "Begrippen invullen" helpt de beginletter alleen bij zelf typen.
// In de meerkeuzevorm verklapt die letter vaak het antwoord (maar één keuze begint ermee). Daar valt de hint weg,
// op het scherm en in het voorlezen. Wrapper om maakItem, zodat de gedeelde motor (vraag.js) gelijk blijft.
const _maakItemLetter=maakItem;
maakItem=function(id,opt){ const it=_maakItemLetter(id,opt);
  // De figuur blijft staan als de vraag hem nodig heeft (melding Digitaal 28-12: open/tik/saboteur stellen dezelfde vraag over de grafiek);
  // bij koppel en volgorde laat maakItem hem zelf al weg.
  if(it&&it.vorm==='mc'&&typeof it.vraag==='string') it.vraag=it.vraag.replace(/<br><span class="zacht klein letterhint">[\s\S]*?<\/span>/,'');
  return it };
