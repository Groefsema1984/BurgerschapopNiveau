// Op Niveau © 2026. Checkronde 17-12: bij "Begrippen invullen" helpt de beginletter alleen bij zelf typen.
// In de meerkeuzevorm verklapt die letter vaak het antwoord (maar één keuze begint ermee). Daar valt de hint weg,
// op het scherm en in het voorlezen. Wrapper om maakItem, zodat de gedeelde motor (vraag.js) gelijk blijft.
const _maakItemLetter=maakItem;
maakItem=function(id,opt){ const it=_maakItemLetter(id,opt);
  // stap 4 (25-12): een afbeelding hoort bij de meerkeuzevraag zelf, niet bij een tik-, volgorde- of koppelvraag van hetzelfde leerdoel
  if(it&&it.vorm!=='mc'&&it.v&&it.v.fig) it.fig='';
  if(it&&it.vorm==='mc'&&typeof it.vraag==='string') it.vraag=it.vraag.replace(/<br><span class="zacht klein letterhint">[\s\S]*?<\/span>/,'');
  return it };
