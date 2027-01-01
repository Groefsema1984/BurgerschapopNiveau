// ===== Kerndoelenkaart: welke kerndoelen burgerschap komen aan bod, per niveau, in de app en in de klas =====
// Voor de leerkracht, de intern begeleider en het gesprek met de inspectie (standaard OP0: doelgericht, met een logische opbouw,
// herkenbaar). De kaart leest de kerndoelen uit de thema's (veld kd) en uit de lesbrieven (veld kd). Welke lesbrieven
// gegeven zijn, vinkt de leerkracht zelf aan; dat staat alleen op dit apparaat (sleutel bon_gegeven), zonder namen.
const KERNDOELEN = {
  po:{naam:'Basisschool',niv:[1,2,3,4,5,6],doelen:[
    ['19A','School als oefenplaats','oefenen met democratisch handelen in de klas en op school'],
    ['20A','Basiswaarden en rechten','vrijheid, gelijkwaardigheid, solidariteit, grondrechten en kinderrechten'],
    ['20B','Omgaan met verschillen','achtergrond, cultuur, levensbeschouwing, gender, beperking'],
    ['21A','Democratie en bestuur','samen besluiten, gemeente, provincie, Rijk en verkiezingen'],
    ['21B','Bijdragen aan de samenleving','meedoen, duurzaamheid en omgaan met geld'],
    ['dig','Digitale geletterdheid','nieuws, informatie beoordelen, veilig en respectvol online']]},
  vo:{naam:'Onderbouw voortgezet onderwijs',niv:[7,8],doelen:[
    ['18A','School als oefenplaats','dialoog, meningsvorming en democratische besluitvorming'],
    ['19A','Basiswaarden en rechtsstaat','grondrechten, machtenscheiding, rechtspraak en verdragen'],
    ['19B','Omgaan met verschillen','diversiteit, discriminatie en levensbeschouwing'],
    ['20A','Democratie','bestuurslagen, parlement, verkiezingen en de Europese Unie'],
    ['20B','Maatschappelijke vraagstukken','duurzaamheid, werk, zorg en solidariteit'],
    ['dig','Digitale geletterdheid','mediawijsheid, algoritmes en desinformatie']]},
  ml:{naam:'Maatschappijleer (bovenbouw)',niv:[9,10,11,12],doelen:[
    ['B','Rechtsstaat en waarden','grondrechten, rechtspraak (programma 2007 en concepten)'],
    ['C','Democratie en sociale cohesie','parlementaire democratie, binding en media'],
    ['D','Politiek, macht en verzorgingsstaat','besluitvorming, partijen, sociale zekerheid'],
    ['E','Samenleving, dilemma\'s en rechtvaardigheid','pluriforme samenleving, migratie, rechtvaardigheid']]}
};
// kd-tekst naar codes, bijvoorbeeld 'po 19A, digitale geletterdheid 22B · vo 21B · ML C3' -> po:19A, po:dig, vo:dig, ml:C
function kdCodes(kd){
  const uit=new Set();
  String(kd||'').split('·').forEach(seg=>{
    const s=seg.trim();
    const ml=s.match(/^(?:ML|maatschappijleer)\b/i);
    if(ml){ (s.match(/\b([B-E])\d*\b/g)||[]).forEach(x=>uit.add('ml:'+x[0])); if(/maatschappijleer/i.test(s)&&!/\b[B-E]\d*\b/.test(s)) uit.add('ml:alg'); return }
    const sec=(s.match(/\b(po|vo)\b/)||[])[1]; if(!sec) return;
    (s.match(/\b(1[89]|2[0-4])([A-C])?\b/g)||[]).forEach(c=>{ const n=parseInt(c), l=c.replace(/\d+/,'');
      const dig=sec==='po'?n>=22:n>=21; uit.add(sec+':'+(dig?'dig':n+(l||'A'))) });
  });
  return [...uit];
}
const lesGegeven = () => { try{ return JSON.parse(localStorage.getItem('bon_gegeven')||'{}') }catch(e){ return {} } };
function lesZetGegeven(id,aan){ const g=lesGegeven(); if(aan) g[id]=Date.now(); else delete g[id]; try{ localStorage.setItem('bon_gegeven',JSON.stringify(g)) }catch(e){} }
// het aanbod per kerndoel en niveau: thema's in de app en lesbrieven
function kerndoelAanbod(sec,code,niv){
  const key=sec+':'+code;
  const th=THEMAS.filter(t=>niv>=t.van&&niv<=t.tot&&kdCodes(t.kd).includes(key));
  const lb=LESBRIEVEN.filter(l=>l.niv===niv&&(kdCodes(l.kd).includes(key)||(sec==='ml'&&kdCodes(l.kd).includes('ml:alg')&&(l.th&&kdCodes((TH[l.th]||{}).kd).includes(key)))));
  return {th,lb};
}
SCHERMEN.kerndoelen=function(p){
  const sec=(p&&p.sec)||(DOC.kdSec)||'po'; DOC.kdSec=sec; const K=KERNDOELEN[sec], geg=lesGegeven();
  const cel=(code,n)=>{ const a=kerndoelAanbod(sec,code,n); const gg=a.lb.filter(l=>geg[l.id]);
    if(!a.th.length&&!a.lb.length) return '<td class="kdcel leeg">–</td>';
    return `<td class="kdcel"><span title="${esc(a.th.map(t=>t.naam).join(', '))}">${a.th.length?'📱 '+a.th.length:''}</span>${a.lb.length?` <span title="${esc(a.lb.map(l=>l.titel).join(', '))}">📋 ${gg.length}/${a.lb.length}</span>`:''}</td>` };
  const totaal=code=>{ const r=K.niv.map(n=>kerndoelAanbod(sec,code,n)); const th=r.some(a=>a.th.length), lb=r.flatMap(a=>a.lb), gg=lb.filter(l=>geg[l.id]);
    return `<td class="kdcel">${th?'✓ app':'<span class="zacht">geen app</span>'} · ${gg.length?`<b>✓ ${gg.length} gegeven</b>`:lb.length?'<span class="zacht">nog niet gegeven</span>':'<span class="zacht">geen lesbrief</span>'}</td>` };
  return `<div class="wrap"><div class="top geenprint"><button class="terug" onclick="go('lesbrieven')">← Klassenopdrachten</button><h1>Kerndoelenkaart</h1><button class="knop zacht klein" onclick="window.print()">🖨 Printen</button></div>
   <h1 class="alleenprint">Kerndoelenkaart burgerschap · ${esc(K.naam)}</h1>
   <p class="zacht">Per kerndoel en per niveau ziet u wat er in het aanbod zit: 📱 het aantal thema's waarmee leerlingen in de app oefenen, 📋 het aantal klassenopdrachten (gegeven/beschikbaar). Vink in een lesbrief aan dat u hem gegeven hebt; dat blijft op dit apparaat. Zo laat u zien dat het burgerschapsonderwijs doelgericht, met een logische opbouw en herkenbaar is.</p>
   <div class="nivkeuze geenprint" role="group" aria-label="Schoolsoort">${Object.entries(KERNDOELEN).map(([k,x])=>`<button class="${k===sec?'aan':''}" onclick="go('kerndoelen',{sec:'${k}'})">${esc(x.naam)}</button>`).join('')}</div>
   <div class="kaart tabelwrap" style="margin-top:12px"><table class="kdtabel"><thead><tr><th>Kerndoel</th>${K.niv.map(n=>`<th title="${esc(NIVEAUS[n-1].ref)}">Niv. ${n}<br><span class="zacht klein">${esc(NIVEAUS[n-1].ref)}</span></th>`).join('')}<th>Samen</th></tr></thead>
   <tbody>${K.doelen.map(([code,naam,uit])=>`<tr><th scope="row">${sec==='ml'?'Domein':''} ${code==='dig'?'':esc(code)} ${esc(naam)}<br><span class="zacht klein">${esc(uit)}</span></th>${K.niv.map(n=>cel(code,n)).join('')}${totaal(code)}</tr>`).join('')}</tbody></table></div>
   <div style="margin-top:14px">${kkOverzichtHtml()}</div>
   <p class="zacht klein">Bronnen: SLO, conceptkerndoelen burgerschap en digitale geletterdheid (juli 2025); ontwerpbesluit, naar verwachting van kracht op 1 augustus 2027, scholen hebben tot 1 augustus 2031; examenprogramma maatschappijleer. Afgedrukt op ${new Date().toLocaleDateString('nl-NL')}.</p>
  </div>${VOET()}`;
};
