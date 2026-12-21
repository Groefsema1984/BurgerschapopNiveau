// ===== Lokaal profiel: plaats kiezen, oefenen met vragen over de eigen gemeente en lokale klassenopdrachten =====
// De gekozen plaats staat alleen in localStorage op dit apparaat (sleutel bon_gemeente), nooit bij een leerling of op de
// server. Een leerkracht kan de plaats meegeven in de link van een lesbrief (&g=castricum.limmen); het apparaat van de
// leerling onthoudt hem dan.
const LOK_SLEUTEL='bon_gemeente';
const kernCode = k => String(k).toLowerCase().replace(/[^a-z]+/g,'-');   // 'De Rijp' -> 'de-rijp' (ook bruikbaar in een link)
function lokaalKeuze(){ try{ const [g,k]=String(localStorage.getItem(LOK_SLEUTEL)||'').split('.'); if(GEMEENTEN[g]) return {id:g,g:GEMEENTEN[g],kern:GEMEENTEN[g].kernen.find(x=>kernCode(x)===k)||GEMEENTEN[g].kernen[0]} }catch(e){} return null }
function lokaalZet(waarde){ try{ if(waarde) localStorage.setItem(LOK_SLEUTEL,waarde); else localStorage.removeItem(LOK_SLEUTEL) }catch(e){} }
const lokaalCode = k => k?k.id+'.'+kernCode(k.kern):'';
function lokaalKiesHtml(na){
  const k=lokaalKeuze();
  const opties=Object.entries(GEMEENTEN).flatMap(([id,g])=>g.kernen.map(kern=>[id+'.'+kernCode(kern),`${kern} (gemeente ${g.naam})`]));
  return `<label class="lokkies"><span>📍 Plaats van de school</span><select aria-label="Plaats van de school" onchange="lokaalZet(this.value);${na}">
    <option value="">Geen plaats gekozen</option>${opties.map(([v,t])=>`<option value="${v}" ${lokaalCode(k)===v?'selected':''}>${esc(t)}</option>`).join('')}</select></label>
    <p class="zacht klein" style="margin:4px 0 0">Staat uw plaats er niet bij? Laat het weten via <a href="#" onclick="go('contact');return false">Contact</a>, dan voegen we hem toe. De keuze blijft op dit apparaat.</p>`;
}
// De lokale versie bij een lesbrief (in het lesbriefscherm, onder "Doen in de klas").
function lokaalLesHtml(l){
  const k=lokaalKeuze();
  if(!k) return `<div class="kaart lokaal geenprint"><b>📍 Lokale versie</b><p class="klein" style="margin:6px 0">Kies de plaats van uw school, dan krijgt deze opdracht een versie over uw eigen gemeente.</p>${lokaalKiesHtml(`go('lesbrief',{id:'${l.id}'})`)}</div>`;
  const t=lokaalVul(LOKAAL_OPDRACHT[l.taak][lokaalBand(l.niv)-1],k.g,k.kern);
  return `<div class="kaart lokaal"><b>📍 Lokale versie: ${esc(k.kern)} (gemeente ${esc(k.g.naam)})</b><p style="margin:6px 0 0">${esc(t)}</p>
    <p class="zacht klein geenprint" style="margin:8px 0 0">Feiten over de gemeente gecontroleerd op ${esc(new Date(k.g.gecontroleerd).toLocaleDateString('nl-NL'))}. <a href="#" onclick="lokaalZet('');go('lesbrief',{id:'${l.id}'});return false">Andere plaats kiezen</a></p></div>`;
}

// ---------- oefenen: Mijn gemeente ----------
let LQ=null;
function lokaalStart(){
  const k=lokaalKeuze(); if(!k){ go('lokaal'); return }
  const niv=(S&&S.niv)||6, alle=lokaleVragen(k.g,k.kern,niv);
  // afwisselen: nooit meer dan twee keer achter elkaar dezelfde vorm (KWALITEIT.md)
  const mc=shuffle(alle.filter(q=>q.vorm==='mc')), tik=shuffle(alle.filter(q=>q.vorm==='tik')), rij=[];
  while(rij.length<8&&(mc.length||tik.length)){ const laatste2=rij.slice(-2).map(q=>q.vorm).join(); rij.push(laatste2==='mc,mc'&&tik.length?tik.shift():mc.length?mc.shift():tik.shift()) }
  LQ={k,rij:rij.map(q=>Object.assign({},q,{opts:q.vorm==='mc'?shuffle([q.goed].concat(q.fout)):q.woorden})),i:0,goed:0,keuze:[],klaar:false};
  go('lokaalQuiz');
}
SCHERMEN.lokaal=function(){
  const k=lokaalKeuze();
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go(S&&S.naam?'home':'lesbrieven')">← Terug</button><h1>Mijn gemeente</h1></div>
   <div class="kaart"><p style="margin-top:0">Wie beslist er in jouw dorp of stad? Oefen met vragen over je eigen gemeente: de burgemeester, de gemeenteraad, de provincie en het waterschap.</p>
   ${lokaalKiesHtml("go('lokaal')")}
   ${k?`<div class="voet" style="justify-content:flex-start"><button class="knop" onclick="lokaalStart()">Oefen met ${esc(k.kern)}</button></div>${lokaalActueel(k.g)?'':'<p class="zacht klein">Sommige vragen staan even uit, omdat de gegevens over de gemeente opnieuw gecontroleerd moeten worden.</p>'}`:''}</div></div>${VOET()}`;
};
SCHERMEN.lokaalQuiz=function(){
  if(!LQ||!LQ.rij.length) return SCHERMEN.lokaal();
  if(LQ.i>=LQ.rij.length) return `<div class="wrap smal"><div class="kaart mid"><div class="groot">📍</div><h2 style="margin-top:0">${LQ.goed} van de ${LQ.rij.length} goed</h2><p class="zacht">Je weet nu meer over wie er beslist in ${esc(LQ.k.kern)}.</p><div class="voet" style="justify-content:center"><button class="knop" onclick="lokaalStart()">Nog een keer</button><button class="knop zacht" onclick="go(S&&S.naam?'home':'lokaal')">Klaar</button></div></div></div>`;
  const q=LQ.rij[LQ.i], tik=q.vorm==='tik';
  const cls=(o,j)=>{ if(!LQ.klaar) return LQ.keuze.includes(j)?'kies':''; const g=tik?q.goed.includes(o):o===q.goed; return g?'goed':LQ.keuze.includes(j)?'fout':'' };
  return `<div class="wrap smal"><div class="kaart"><span class="eyebrow" style="color:var(--knop)">Mijn gemeente · vraag ${LQ.i+1} van ${LQ.rij.length}</span>
   <h2 style="margin:8px 0 14px">${esc(q.vraag)}</h2>${tik?`<p class="zacht klein" style="margin-top:-6px">Tik er ${AANTAL_WOORD[q.goed.length]||q.goed.length} aan en kies dan Controleer.</p>`:''}
   <div class="opties">${q.opts.map((o,j)=>`<button class="optie ${cls(o,j)}" ${LQ.klaar?'disabled':''} onclick="lokaalKies(${j})"><span>${esc(o)}</span></button>`).join('')}</div>
   ${LQ.klaar?`<p class="lokfb ${LQ.ok?'goed':'fout'}"><b>${LQ.ok?'Goed!':'Niet helemaal.'}</b> ${esc(q.uitleg)}</p>`:''}
   <div class="voet">${LQ.klaar?`<button class="knop" onclick="LQ.i++;LQ.klaar=false;LQ.keuze=[];go('lokaalQuiz')">Volgende →</button>`:tik?`<button class="knop" ${LQ.keuze.length===q.goed.length?'':'disabled'} onclick="lokaalControleer()">Controleer</button>`:''}</div></div></div>`;
};
function lokaalKies(j){ const q=LQ.rij[LQ.i]; if(LQ.klaar) return;
  if(q.vorm==='tik'){ LQ.keuze=LQ.keuze.includes(j)?LQ.keuze.filter(x=>x!==j):LQ.keuze.slice(LQ.keuze.length>=q.goed.length?1:0).concat(j); go('lokaalQuiz'); return }   // nooit meer keuzes dan goede antwoorden (vaste regel 21-12)
  LQ.keuze=[j]; lokaalControleer() }
function lokaalControleer(){ const q=LQ.rij[LQ.i];
  const ok=q.vorm==='tik'?(LQ.keuze.length===q.goed.length&&LQ.keuze.every(j=>q.goed.includes(q.opts[j]))):q.opts[LQ.keuze[0]]===q.goed;
  LQ.ok=ok; if(ok) LQ.goed++; LQ.klaar=true; go('lokaalQuiz') }
