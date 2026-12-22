// ===== Klasrapport per kerndoel (grote ronde 22-12, top 5 punt 5) =====
// Een printbaar overzicht (als PDF te bewaren) voor de schoolleiding en de inspectie: welke kerndoelen burgerschap
// deze klas oefende. Sinds de Wet burgerschap (2021) moet een school laten zien wat ze aanbiedt.
// Anoniem door ontwerp: het rapport toont alleen klasgemiddelden en aantallen, nooit een naam, ID of code.
// Het gebruikt de gegevens die het docentendashboard al heeft (domeinpercentages per leerling) en de lesbrieven die
// de leerkracht als gegeven aanvinkte (alleen op dit apparaat). De beheersing wordt per domein gemeten; een kerndoel
// krijgt het gemiddelde van de domeinen waar zijn thema's onder vallen. Dat staat ook eerlijk op het rapport.
// Anonimiteit: geen rapport bij minder dan KR_MIN leerlingen, en een aantal 'x van n' alleen als x en n-x allebei 0 of minstens KR_MIN zijn.
const KR_MIN=5;
const krTelbaar=(x,n)=>(x===0||x>=KR_MIN)&&(n-x===0||n-x>=KR_MIN);
function krSector(ll){ const g=ll.length?ll.reduce((s,l)=>s+(+l['Huidig niveau']||0),0)/ll.length:0; return g<=6.5?'po':g<=8.5?'vo':'ml' }
// de domeinen waar de thema's van een kerndoel onder vallen, binnen de niveaus van de schoolsoort
function krDomeinen(sec,code){ const K=KERNDOELEN[sec]; const ds=new Set();
  K.niv.forEach(n=>kerndoelAanbod(sec,code,n).th.forEach(t=>ds.add(t.dom))); return DOMEINEN.filter(d=>ds.has(d.id)) }
function krRij(sec,code,ll){
  const doms=krDomeinen(sec,code), kol=doms.map(d=>d.naam+' %');
  const waarden=ll.map(l=>kol.map(k=>+l[k]||0));
  const oefen=waarden.filter(w=>w.some(x=>x>0)), geoefend=oefen.length;
  // gemiddelde alleen over leerlingen die in deze domeinen oefenden, en alleen bij minstens KR_MIN van hen
  const gem=geoefend>=KR_MIN&&kol.length?Math.round(oefen.reduce((s,w)=>s+w.reduce((a,b)=>a+b,0)/w.length,0)/geoefend):null;
  const K=KERNDOELEN[sec], geg=lesGegeven(), lb=K.niv.flatMap(n=>kerndoelAanbod(sec,code,n).lb), gg=lb.filter(l=>geg[l.id]);
  const th=new Set(K.niv.flatMap(n=>kerndoelAanbod(sec,code,n).th.map(t=>t.id)));
  return {doms,geoefend,gem,th:th.size,lb:lb.length,gg:gg.length};
}
function klasRapport(){ if(!DOC.data) return go('docentLogin'); DOC.krSec=null; go('klasrapport') }
SCHERMEN.klasrapport=function(p){
  if(!DOC.data) return SCHERMEN.docentLogin();
  const d=DOC.data, ll=d.leerlingen.filter(l=>!DOC.klas||l.Klas===DOC.klas);
  const sec=(p&&p.sec)||DOC.krSec||krSector(ll); DOC.krSec=sec; const K=KERNDOELEN[sec];
  if(ll.length<KR_MIN) return `<div class="wrap"><div class="top"><button class="terug" onclick="go('docent')">← Docentendashboard</button><h1>Klasrapport per kerndoel</h1></div>
   <div class="kaart"><p><b>Te weinig leerlingen voor een anoniem rapport.</b></p><p class="zacht">Een rapport kan pas vanaf ${KR_MIN} leerlingen. Kies alle klassen of een grotere klas. Bij minder leerlingen zou het rapport iets over één leerling kunnen zeggen.</p></div></div>`;
  const opg=ll.reduce((s,l)=>s+(+l['Opgaven gemaakt']||0),0), min=ll.reduce((s,l)=>s+(+l['Oefentijd totaal (min)']||0),0);
  const datum=new Date().toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric'});
  const pct=v=>v==null?'<span class="zacht">–</span>':`<span class="pctcel ${v>=80?'hoog':v<50?'laag':''}">${v}%</span>`;
  const rijen=K.doelen.map(([code,naam,uit])=>{ const r=krRij(sec,code,ll);
    return `<tr><th scope="row">${sec==='ml'?'Domein ':''}${code==='dig'?'':esc(code)+' '}${esc(naam)}<br><span class="zacht klein">${esc(uit)}</span></th>
      <td>${r.th?r.th+' thema\'s':'<span class="zacht">geen</span>'}</td><td>${krTelbaar(r.geoefend,ll.length)?r.geoefend+' van '+ll.length:'<span class="zacht">niet getoond*</span>'}</td><td>${pct(r.gem)}${r.gem!=null?` <span class="zacht klein">(n = ${r.geoefend})</span>`:''}</td>
      <td>${r.lb?r.gg+' van '+r.lb:'<span class="zacht">geen</span>'}</td><td class="klein zacht">${esc(r.doms.map(x=>x.kort).join(', '))||'–'}</td></tr>` }).join('');
  return `<div class="wrap"><div class="top geenprint"><button class="terug" onclick="go('docent')">← Docentendashboard</button><h1>Klasrapport per kerndoel</h1><button class="knop zacht klein" onclick="window.print()">🖨 Printen of bewaren als pdf</button></div>
   <h1 class="alleenprint">Klasrapport burgerschap per kerndoel</h1>
   <p><b>${DOC.klas?esc(DOC.klas):'Alle klassen'}</b> · ${esc(K.naam)} · ${esc(datum)}</p>
   <div class="nivkeuze geenprint" role="group" aria-label="Schoolsoort">${Object.entries(KERNDOELEN).map(([k,x])=>`<button class="${k===sec?'aan':''}" onclick="go('klasrapport',{sec:'${k}'})">${esc(x.naam)}</button>`).join('')}</div>
   <div class="statstrook" style="margin:16px 0 18px"><div><small>Leerlingen</small><span class="getal">${ll.length}</span></div><div><small>Opgaven gemaakt</small><span class="getal">${opg}</span></div><div><small>Oefentijd (uur)</small><span class="getal">${Math.round(min/60)}</span></div></div>
   <div class="kaart tabelwrap"><table class="kdtabel"><thead><tr><th>Kerndoel</th><th>Aanbod in de app</th><th>Leerlingen die oefenden</th><th>Gemiddelde beheersing</th><th>Klassenopdrachten gegeven</th><th>Gemeten via domein</th></tr></thead>
   <tbody>${rijen}</tbody></table></div>
   <p class="zacht klein" style="margin-top:12px">Dit rapport helpt de school te laten zien welk burgerschapsonderwijs zij aanbiedt, zoals de wet vraagt. Het is anoniem: het bevat alleen klasgemiddelden en aantallen, geen namen of andere leerlinggegevens. Een gemiddelde staat er alleen bij minstens ${KR_MIN} leerlingen die oefenden (n). *Een aantal dat iets over minder dan ${KR_MIN} leerlingen zou zeggen, staat er niet. De app meet de beheersing per domein. Een kerndoel krijgt het gemiddelde van de domeinen waar zijn thema's onder vallen, alleen over leerlingen die daarin oefenden. Klassenopdrachten tellen als gegeven als de leerkracht ze op dit apparaat heeft aangevinkt.</p>
   </div>`;
};
