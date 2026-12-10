// ===== Vaardighedenkaart: na de klassenopdracht legt de leerkracht in een paar tikken vast hoe het in de klas ging =====
// Op klasniveau, nooit per kind (anoniem door ontwerp). Per kijkwijzerpunt: nog niet, deels of goed. Plus de terugblik
// van de klas in één tik. Zo ontstaat zicht op vaardigheden zonder zelfrapportage van kinderen (Nieuwelink, 2026), en de
// app stelt de volgende lesbrief voor. Alles staat alleen op dit apparaat (sleutel bon_klaskaart).
const KK_SCHAAL=['Nog niet','Deels','Goed'];
const KK_TERUG=['Minder dan de helft','Ongeveer de helft','Meer dan de helft'];
const klasKaart = () => { try{ return JSON.parse(localStorage.getItem('bon_klaskaart')||'{}') }catch(e){ return {} } };
function kkZet(id,i,x){ const k=klasKaart(); const r=k[id]||{t:Date.now(),s:[]}; r.s[i]=x; r.t=Date.now(); k[id]=r; try{ localStorage.setItem('bon_klaskaart',JSON.stringify(k)) }catch(e){} lesZetGegeven(id,true); go('lesbrief',{id}) }
// score 0-100 voor één lesbrief (alleen ingevulde punten tellen)
function kkScore(id){ const r=klasKaart()[id]; if(!r) return null; const s=r.s.filter(x=>x!=null); return s.length?Math.round(s.reduce((a,b)=>a+b,0)/(s.length*2)*100):null }
// advies voor de volgende les
function kkAdvies(l){
  const sc=kkScore(l.id); if(sc==null) return '';
  const geg=lesGegeven(), zelfde=LESBRIEVEN.filter(x=>x.niv===l.niv&&!geg[x.id]&&x.id!==l.id);
  if(sc<50){ const lager=LESBRIEVEN.find(x=>x.niv===l.niv-1&&x.taak===l.taak);
    return `Deze vaardigheid heeft nog oefening nodig. Herhaal de opdracht met de makkelijkere variant (${esc(l.mak)})${lager?`, of neem eerst <a href="#" onclick="go('lesbrief',{id:'${lager.id}'});return false">${esc(lager.titel)}</a> van niveau ${lager.niv}`:''}.` }
  if(sc<80) return `Dit gaat de goede kant op. Kies een volgende lesbrief en let opnieuw op ${esc(LESTAKEN[l.taak].uitleg)}.${zelfde.length?` Op dit niveau staat nog open: <a href="#" onclick="go('lesbrief',{id:'${zelfde[0].id}'});return false">${esc(zelfde[0].titel)}</a>.`:''}`;
  const hoger=LESBRIEVEN.find(x=>x.niv===l.niv+1&&x.taak===l.taak);
  return `Dit beheerst de klas goed.${zelfde.length?` Kies een andere taak op dit niveau, bijvoorbeeld <a href="#" onclick="go('lesbrief',{id:'${zelfde[0].id}'});return false">${esc(zelfde[0].titel)}</a>`:''}${hoger?`${zelfde.length?', of':' Ga door met'} <a href="#" onclick="go('lesbrief',{id:'${hoger.id}'});return false">${esc(hoger.titel)}</a> van niveau ${hoger.niv}`:''}. Probeer ook de moeilijkere variant: ${esc(l.moe)}`;
}
function kkHtml(l){
  const r=klasKaart()[l.id]||{s:[]};
  const rij=(tekst,i,schaal)=>`<div class="kkrij"><span>${esc(tekst)}</span><div class="kkknop" role="group" aria-label="${esc(tekst)}">${schaal.map((o,x)=>`<button class="knop klein ${r.s[i]===x?'':'zacht'}" onclick="kkZet('${l.id}',${i},${x})">${esc(o)}</button>`).join('')}</div></div>`;
  const ad=kkAdvies(l);
  return `<h2 class="sectie geenprint">Na de les: hoe ging het in de klas?</h2>
   <div class="kaart geenprint kk"><p style="margin-top:0" class="klein">Kijk naar de klas als geheel, niet naar één kind. Tik per punt uit de kijkwijzer. Het blijft op dit apparaat en vult de vaardighedenkaart.</p>
   ${l.kijk.map((k,i)=>rij(k,i,KK_SCHAAL)).join('')}
   ${rij('Terugblik: hoeveel leerlingen kozen bij het doel "Goed" of "Heel goed"?',l.kijk.length,KK_TERUG)}
   ${ad?`<p class="kkadvies"><b>Advies voor de volgende les:</b> ${ad}</p>`:''}</div>`;
}
// overzicht per burgerschapstaak: gemiddelde van de laatste drie lesbrieven met die taak
function kkPerTaak(){
  const k=klasKaart(); return Object.keys(LESTAKEN).map(t=>{ const ids=Object.keys(k).filter(id=>LB[id]&&LB[id].taak===t).sort((a,b)=>k[b].t-k[a].t).slice(0,3);
    const sc=ids.map(kkScore).filter(x=>x!=null); return {t,n:sc.length,sc:sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length):null} });
}
function kkOverzichtHtml(){
  const r=kkPerTaak(); if(!r.some(x=>x.n)) return `<div class="kaart"><h3 class="kaartkop">Vaardighedenkaart van de klas</h3><p class="zacht klein" style="margin:0">Nog leeg. Vul na een klassenopdracht in hoe het ging; dan verschijnt hier per burgerschapstaak hoe ver de klas is.</p></div>`;
  return `<div class="kaart"><h3 class="kaartkop">Vaardighedenkaart van de klas</h3><p class="zacht klein">Gemiddelde van de laatste drie klassenopdrachten per taak, zoals u ze na de les beoordeelde.</p>
   ${r.map(x=>`<div class="minirij"><span>${LESTAKEN[x.t].ic} ${esc(LESTAKEN[x.t].naam)}</span>${x.sc==null?'<span class="zacht klein">nog niet beoordeeld</span>':balk(x.sc,'var(--knop)')+`<b>${x.sc}%</b>`}</div>`).join('')}</div>`;
}
