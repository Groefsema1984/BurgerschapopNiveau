// ===== Klassenopdrachten: bibliotheek met lesbrieven, oefenset delen en terugblik =====
// De inhoud staat in src/lesbrief-inhoud.js (vijf lesbrieven per niveau, één per burgerschapstaak). De cyclus per
// lesbrief (zie DIDACTIEK.md): 1) oefenen in de app, 2) doen in de klas, 3) bespreken, 4) terugblikken in de app.
// Anoniem door ontwerp: de oefenset en de terugblik gaan via een link (#les=…, #terugblik=…); de terugblik bestaat uit
// keuzeknoppen zonder open tekst en blijft op het apparaat van de leerling (in S.terug).
const lesThema = l => l.th?TH[l.th]:null;
const lesOefenNaam = l => { const t=lesThema(l); return t?`${t.ic} ${t.naam}`:DOM[l.dom].naam };
const lesLink = (soort,l) => { const k=lokaalKeuze(); return location.origin+location.pathname+'#'+soort+'='+l.id+(k&&soort==='les'?'&g='+lokaalCode(k):'') };
function lesOefenCtx(l){ const t=lesThema(l); return t?{modus:'tijdvak',tv:t.nr,niv:l.niv,les:l.id,n:10}:{modus:'domein',dom:l.dom,niv:l.niv,les:l.id,n:10} }
const lesTaakChip = l => `<span class="chip lestaak lestaak-${l.taak}">${LESTAKEN[l.taak].ic} ${esc(LESTAKEN[l.taak].naam)}</span>`;

// ---------- de bibliotheek ----------
SCHERMEN.lesbrieven=function(p){
  const niv=+(p&&p.niv)||(S&&S.niv)||(DOC.lesNiv)||1; DOC.lesNiv=niv; const N=NIVEAUS[niv-1];
  const lijst=LESBRIEVEN.filter(l=>l.niv===niv);
  return `<div class="wrap"><div class="top"><button class="terug" onclick="go(DOC.data?'docent':S&&S.naam?'home':'docentLogin')">← Terug</button><h1>Klassenopdrachten</h1></div>
   <p class="zacht">Vijf lesbrieven per niveau, één per burgerschapstaak. Kies wat bij uw groep past. Elke lesbrief heeft dezelfde opbouw: eerst oefenen in de app, dan doen en bespreken in de klas, en tot slot een korte terugblik in de app.</p>
   <div class="kaart lokaal geenprint" style="margin-bottom:14px">${lokaalKiesHtml("go('lesbrieven',{niv:"+niv+"})")}</div>
   <div class="nivkeuze lesniv" role="group" aria-label="Niveau">${NIVEAUS.map(x=>`<button class="${x.n===niv?'aan':''}" onclick="go('lesbrieven',{niv:${x.n}})" title="${esc(x.ref)}">${x.n}</button>`).join('')}</div>
   ${kalenderNuHtml(niv)}
   <h2 class="sectie">Niveau ${niv} · ${esc(N.ref)} · ${esc(N.titel)}</h2>
   <div class="lesraster">${lijst.map(l=>`<button class="kaart lescel" onclick="go('lesbrief',{id:'${l.id}'})">
     ${lesTaakChip(l)}<h3>${esc(l.titel)}</h3><p class="zacht klein">${esc(l.vorm)} · ${l.duur} minuten</p><p class="klein">${esc(l.doel)}</p>${lesGegeven()[l.id]?`<span class="chip">✓ gegeven op ${esc(new Date(lesGegeven()[l.id]).toLocaleDateString('nl-NL'))}</span>`:''}</button>`).join('')}</div>
   <div class="voet geenprint" style="justify-content:flex-start;margin-top:14px"><button class="knop zacht" onclick="go('kerndoelen',{sec:${niv}<=6?'po':${niv}<=8?'vo':'ml'})">🗺 Kerndoelenkaart</button></div>
   <p class="zacht klein" style="margin-top:18px">De lesbrieven sluiten aan op de kerndoelen burgerschap (SLO, 2025) en de eindtermen maatschappijleer. De didactische keuzes en de onderbouwing uit onderzoek staan op de pagina <a href="#" onclick="go('lesDidactiek');return false">Zo zijn de lesbrieven opgebouwd</a>.</p>
  </div>${VOET()}`;
};

// ---------- één lesbrief (ook om te printen) ----------
SCHERMEN.lesbrief=function(p){
  const l=LB[p&&p.id]||LESBRIEVEN[0], N=NIVEAUS[l.niv-1], regels=l.niv<=6?GESPREKSREGELS.jong:GESPREKSREGELS.oud;
  const lijst=a=>`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
  const klaarzet=serverModus()&&DOC.code&&DOC.data&&!DOC.data.lokaal&&(DOC.data.klassen||[]).length?`<div class="lesklaar"><select id="lesKlas" aria-label="Klas">${DOC.data.klassen.map(k=>`<option>${esc(k)}</option>`).join('')}</select><button class="knop zacht klein" onclick="lesKlaarzetten('${l.id}')">Zet de oefenset klaar voor deze klas</button></div>`:'';
  return `<div class="wrap smal lesbrief"><div class="top geenprint"><button class="terug" onclick="go('lesbrieven',{niv:${l.niv}})">← Alle lesbrieven van niveau ${l.niv}</button><button class="knop zacht klein" onclick="window.print()">🖨 Printen</button></div>
   <span class="eyebrow">Klassenopdracht · Niveau ${l.niv} · ${esc(N.ref)}</span>
   <h1 style="margin:6px 0 10px">${esc(l.titel)}</h1>
   <p>${lesTaakChip(l)} <span class="chip">⏱ ${l.duur} minuten</span> <span class="chip">${esc(l.vorm)}</span></p>
   <div class="kaart lesdoel"><b>Doel voor de leerling:</b> ${esc(l.doel)}<br><span class="zacht klein">Kerndoelen: ${esc(l.kd)} · Nodig: ${esc(l.nodig)}</span></div>
   <h2 class="sectie">1 · Oefenen in de app (10 minuten, vooraf)</h2>
   <div class="kaart"><p style="margin-top:0">De leerlingen oefenen tien opgaven over <b>${esc(lesOefenNaam(l))}</b> op niveau ${l.niv}. Zo hebben ze de begrippen paraat voordat het gesprek begint.</p>
    <p class="klein">Link voor de leerlingen:</p><div class="leslink"><code>${esc(lesLink('les',l))}</code><button class="knop zacht klein geenprint" onclick="lesKopieer('${esc(lesLink('les',l))}')">Kopieer</button></div>
    ${klaarzet}</div>
   <h2 class="sectie">2 · Doen in de klas</h2>
   <div class="kaart"><ol class="lesstappen">${l.stap.map(x=>{ const m=x.match(/^([^:]{2,24}): (.*)$/); return `<li>${m?`<b>${esc(m[1])}:</b> ${esc(m[2])}`:esc(x)}</li>` }).join('')}</ol></div>
   ${lokaalLesHtml(l)}
   <h2 class="sectie">3 · Bespreken</h2>
   <div class="kaart"><p style="margin-top:0"><b>Gespreksregels</b></p>${lijst(regels)}<p><b>Doorvragen</b></p>${lijst(l.vraag)}
    <p><b>Vast of open?</b> <span class="klein">Dit staat vast: ${esc(VAST_OPEN[l.taak].vast)} Dit is een open vraag, waarover redelijke mensen verschillen (blijf hier neutraal): ${esc(VAST_OPEN[l.taak].open)}</span></p>
    ${l.gevoelig?`<p class="lesgevoelig">${esc(GEVOELIG)}</p>`:''}</div>
   <h2 class="sectie">Thuisvraag</h2>
   <div class="kaart lesthuis"><p style="margin-top:0">🏠 <b>${esc(l.thuis)}</b></p><p class="zacht klein" style="margin-bottom:0">Geef de vraag mee naar huis. Praten over democratie thuis maakt de kans groter dat kinderen later meedoen. De vraag is vrijwillig: niemand hoeft in de klas te vertellen wat er thuis gezegd is of wat ouders stemmen.</p></div>
   <h2 class="sectie">4 · Terugblik in de app (3 minuten, na de les)</h2>
   <div class="kaart"><p style="margin-top:0">Drie korte vragen met knoppen, zonder namen en zonder open tekst. De leerling kijkt terug op het doel, op het gesprek en op wat hij of zij meeneemt.</p>
    <div class="leslink"><code>${esc(lesLink('terugblik',l))}</code><button class="knop zacht klein geenprint" onclick="lesKopieer('${esc(lesLink('terugblik',l))}')">Kopieer</button></div></div>
   <div class="kaart geenprint lesgegeven"><label><input type="checkbox" ${lesGegeven()[l.id]?'checked':''} onchange="lesZetGegeven('${l.id}',this.checked);melding(this.checked?'Op de kerndoelenkaart gezet.':'Van de kerndoelenkaart gehaald.')"> Deze lesbrief heb ik gegeven <span class="zacht klein">(telt mee op de kerndoelenkaart, blijft op dit apparaat)</span></label></div>
   <h2 class="sectie">Kijkwijzer: zo ziet u dat het lukt</h2>
   <div class="kaart">${lijst(l.kijk)}</div>
   <h2 class="sectie">Differentiëren</h2>
   <div class="kaart"><p style="margin-top:0"><b>Makkelijker:</b> ${esc(l.mak)}</p><p style="margin-bottom:0"><b>Moeilijker:</b> ${esc(l.moe)}</p>${l.vmbo?`<p style="margin-bottom:0"><b>Voor vmbo-basis en vmbo-kader:</b> ${esc(l.vmbo)}</p>`:''}</div>
   ${kkHtml(l)}
  </div>${VOET()}`;
};
function lesKopieer(t){ try{ navigator.clipboard.writeText(t).then(()=>melding('Link gekopieerd.'),()=>melding('Kopiëren lukte niet. Selecteer de link en kopieer hem zelf.')) }catch(e){ melding('Kopiëren lukte niet. Selecteer de link en kopieer hem zelf.') } }
async function lesKlaarzetten(id){
  const l=LB[id], t=lesThema(l), klas=$('#lesKlas').value;
  const opdracht={titel:'Klassenopdracht: '+l.titel,niv:l.niv,dom:t?t.dom:l.dom,tv:t?t.nr:undefined,n:10};
  try{ const j=await api('klasinstelling',{docentcode:DOC.code,klas,opdracht}); DOC.data.klasinst[klas]=j.klasinst; melding('De oefenset staat klaar voor '+esc(klas)+'.') }catch(e){ melding(esc(e.message)) }
}

// ---------- de leerling: oefenset via de link, daarna de terugblik ----------
function lesStart(id){
  const l=LB[id]; if(!l) return go('home');
  if(!S||!S.naam||!S.niv) return go('lesbrief',{id});
  startOefen(lesOefenCtx(l)); SES.titel='Klassenopdracht: '+l.titel;
}
function lesNaOefenHtml(id){ const l=LB[id]; if(!l) return '';
  return `<div class="kaart melden" style="text-align:left"><b>Straks in de klas: ${esc(l.titel)}.</b><br>${esc(l.doel)}</div>` }
// Thuisvraag met de gedeelde zelfcheck in spreekmodus (intro.js gesprekZc): geen tekstvak, het antwoord wordt nergens bewaard
function lesThuisHtml(id){ const l=LB[id]; return l&&l.thuis?`<div class="lesthuis" style="text-align:left;margin-top:14px"><span class="eyebrow">🏠 Thuisvraag</span>${gesprekZc('thuis-'+id,l.thuis,l.niv)}</div>`:'' }
const TERUGVRAGEN = [
  {v:'Hoe goed lukte het doel van de les?',o:['Nog niet','Een beetje','Goed','Heel goed']},
  {v:'Wat deed jij in het gesprek?',o:['Ik zei wat ik vond','Ik luisterde vooral','Ik vond het lastig om mee te doen']},
  {v:'Wat neem je mee?',o:['Ik weet er nu meer over','Ik kijk er nu anders naar','Ik wil er meer over weten','Ik denk er nog steeds anders over, en dat mag']}
];
SCHERMEN.terugblik=function(p){
  const l=LB[p&&p.id]; if(!l) return SCHERMEN.lesbrieven({});
  DOC.terug=DOC.terug||{}; const a=DOC.terug[l.id]||[];
  const klaar=TERUGVRAGEN.every((_,i)=>a[i]!=null);
  return `<div class="wrap smal"><div class="kaart"><span class="eyebrow" style="color:var(--knop)">Terugblik · ${esc(l.titel)}</span>
   <p class="klein zacht" style="margin:8px 0 0">Het doel was: ${esc(l.doel)}</p>
   ${TERUGVRAGEN.map((q,i)=>`<h3 style="margin:18px 0 8px">${esc(q.v)}</h3><div class="terugknoppen">${q.o.map((o,j)=>`<button class="knop ${a[i]===j?'':'zacht'}" onclick="terugKies('${l.id}',${i},${j})">${esc(o)}</button>`).join('')}</div>`).join('')}
   <div class="voet"><button class="knop vol" ${klaar?'':'disabled'} onclick="terugKlaar('${l.id}')">Klaar</button></div>
   <p class="zacht klein">Je antwoorden blijven op dit apparaat. Er staat geen naam bij.</p></div></div>${VOET()}`;
};
function terugKies(id,i,j){ DOC.terug=DOC.terug||{}; const a=(DOC.terug[id]=DOC.terug[id]||[]); a[i]=j; go('terugblik',{id}) }
function terugKlaar(id){
  const a=(DOC.terug||{})[id]; if(!a) return;
  if(S&&S.naam){ S.terug=Object.assign({},S.terug||{},{[id]:{t:Date.now(),a:a.slice()}}); bewaar() }
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><div class="groot">🙌</div><h2 style="margin-top:0">Dank je wel!</h2><p class="zacht">Terugkijken helpt je om te onthouden wat je geleerd hebt.</p>${lesThuisHtml(id)}<div class="voet" style="justify-content:center"><button class="knop" onclick="go(S&&S.naam?'home':'welkom')">Verder</button></div></div></div>`});
}

// ---------- uitleg over de opbouw ----------
SCHERMEN.lesDidactiek=function(){
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('lesbrieven')">← Lesbrieven</button><h1>Zo zijn de lesbrieven opgebouwd</h1></div>
   <div class="kaart"><p style="margin-top:0">Elke lesbrief volgt dezelfde vier stappen. Die keuze is gebaseerd op onderzoek naar burgerschapsonderwijs.</p>
   <ol>
    <li><b>Oefenen in de app.</b> Kennis van de democratische rechtsstaat is een voorwaarde om mee te kunnen praten. Oefenen door jezelf te overhoren werkt beter dan herlezen (Adesope e.a., 2017).</li>
    <li><b>Doen in de klas.</b> Leerlingen leren burgerschap door het te ervaren: stemmen, debatteren, een conflict oplossen, iets doen voor een ander. Coöperatieve werkvormen met een eigen taak voor iedereen werken (Johnson en Johnson, 2009).</li>
    <li><b>Bespreken in een open klasklimaat.</b> Waar leerlingen veilig hun mening kunnen geven en verschillende standpunten horen, groeien kennis en betrokkenheid, juist ook bij leerlingen met minder kansen (Campbell, 2008). Bij open vragen blijft de leerkracht neutraal, bij de basiswaarden niet (Hess en McAvoy, 2015).</li>
    <li><b>Terugblikken.</b> Reflectie maakt maatschappelijke projecten effectiever (Celio, Durlak en Dymnicki, 2011).</li>
   </ol>
   <p>De vijf lesbrieven per niveau volgen de burgerschapstaken van Ten Dam en collega's (2011): democratisch handelen, omgaan met verschillen, omgaan met conflicten, verantwoordelijkheid nemen, aangevuld met media en informatie (digitale geletterdheid).</p>
   <p class="zacht klein" style="margin-bottom:0">Meer uitleg en de volledige bronnen staan in DIDACTIEK.md in de broncode van de app.</p></div></div>${VOET()}`;
};

// ---------- jaarkalender: momenten die nu of binnenkort spelen ----------
function kalenderNu(d=new Date()){
  const md=d.getMonth()+1, dag=d.getDate(), x=md*100+dag;
  return KALENDER.filter(k=>{ if(k.jaar&&k.jaar!==d.getFullYear()) return false; const v=k.van[0]*100+k.van[1], t=k.tot[0]*100+k.tot[1]; return v<=t?(x>=v&&x<=t):(x>=v||x<=t) });
}
function kalenderNuHtml(niv){
  const nu=kalenderNu(); if(!nu.length) return `<p class="klein geenprint" style="margin:0 0 10px"><a href="#" onclick="go('kalender');return false">📅 Jaarkalender: burgerschap bij echte momenten</a></p>`;
  return nu.map(k=>`<div class="kaart lokaal" style="margin:0 0 12px"><b>📅 Binnenkort: ${esc(k.naam)} (${esc(k.wanneer)})</b><p style="margin:6px 0">${esc(niv<=6?k.po:k.vo)}</p><p class="klein" style="margin:0">Past bij: ${k.les.map(id=>`<a href="#" onclick="go('lesbrief',{id:'${id}'});return false">${esc(LB[id].titel)}</a>`).join(' · ')} · <a href="#" onclick="go('kalender');return false">Hele jaarkalender</a></p></div>`).join('');
}
SCHERMEN.kalender=function(){
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('lesbrieven')">← Klassenopdrachten</button><h1>Jaarkalender</h1><button class="knop zacht klein geenprint" onclick="window.print()">🖨 Printen</button></div>
   <p class="zacht">Burgerschap wordt herkenbaarder als het aansluit bij wat er in het land gebeurt. Bij elk moment staat een korte opdracht voor de basisschool en voor het voortgezet onderwijs, met de lesbrieven die erbij passen.</p>
   ${KALENDER.map(k=>`<div class="kaart" style="margin-top:12px"><span class="eyebrow" style="color:var(--knop)">${esc(k.wanneer)}</span><h3 style="margin:6px 0">${esc(k.naam)}</h3>
     <p style="margin:0 0 6px"><b>Basisschool:</b> ${esc(k.po)}</p><p style="margin:0 0 6px"><b>Voortgezet onderwijs:</b> ${esc(k.vo)}</p>
     <p class="klein" style="margin:0">Lesbrieven: ${k.les.map(id=>`<a href="#" onclick="go('lesbrief',{id:'${id}'});return false">${esc(LB[id].titel)} (niveau ${LB[id].niv})</a>`).join(' · ')}</p></div>`).join('')}
  </div>${VOET()}`;
};
