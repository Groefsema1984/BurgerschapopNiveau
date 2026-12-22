// ===== De burgerschapskaart die volloopt (dashboard) =====
// Zoals de tijdlijn bij Geschiedenis op Niveau en de kaart bij Topo: per domein de thema's, met een balk die volloopt
// met wat de leerling beheerst en per thema een bolletje voor elk niveau waarop het thema terugkomt. Een bolletje kleurt
// vol als dat niveau van het thema beheerst is (80% of meer), half als er al aan gewerkt is, en is gestippeld als het
// niveau nog komt. Een thema is "beheerst" bij 80% (gemiddelde van alle leerdoelen tot en met het eigen niveau).
const thLds = (nr,niv=S.niv) => LDS.filter(l=>l.tv===nr&&l.niv<=niv);
function thB(nr,niv=S.niv){ const l=thLds(nr,niv); if(!l.length) return 0; return Math.round(l.reduce((a,x)=>a+ldS(x.id).b,0)/l.length) }
function thNivStand(t,n){ if(n>S.niv) return 'later'; const l=LDS.filter(x=>x.tv===t.nr&&x.niv===n); if(!l.length) return 'nog';
  const b=l.reduce((a,x)=>a+ldS(x.id).b,0)/l.length; return b>=DREMPEL?'af':l.some(x=>ldS(x.id).n)?'bezig':'nog' }
const thRef = n => (NIVEAUS[n-1]||{}).ref||'';
function themaKaart(){
  const n=S.niv, open=THEMAS.filter(t=>t.van<=n), af=open.filter(t=>thB(t.nr)>=DREMPEL).length;
  const rij=t=>{ const later=t.van>n, b=later?0:thB(t.nr), nu=!later&&t.van>=n-1;
    return `<button class="tlrij${b>=DREMPEL?' af':''}${nu?' focus':''}${later?' later':''}" onclick="go('thema',{th:${t.nr}})" title="${esc(t.naam)}">
      <span class="tlnr">${t.ic||''}</span><span class="tlnaam"><b>${esc(t.naam)}</b><small>${later?'vanaf '+esc(thRef(t.van).toLowerCase()):nu?'nieuw op jouw niveau':esc(thRef(t.van))+' t/m '+esc(thRef(t.tot).toLowerCase())}</small></span>
      <span class="tlbalk"><i style="width:${b}%"></i></span><span class="tlpct">${later?'🔒':b>=DREMPEL?'✓':b+'%'}</span>
      <span class="tlvensters">${Array.from({length:t.tot-t.van+1},(_,i)=>t.van+i).map(k=>`<i class="${thNivStand(t,k)}" title="Niveau ${k}"></i>`).join('')}</span></button>` };
  return `<div class="kaart tijdlijn"><div class="tlkop"><h3 class="kaartkop">Jouw burgerschapskaart</h3><span class="zacht klein">${af} van ${open.length} thema's beheerst</span></div>
    ${DOMEINEN.map(d=>`<div class="tldomein" style="--k:${d.k}"><h4>${d.ic} ${esc(d.naam)} <span>${domB(n,d.id)}%</span></h4><div class="tlrijen">${THEMAS.filter(t=>t.dom===d.id).map(rij).join('')}</div></div>`).join('')}
    <p class="tllegenda zacht klein"><span><i class="af"></i>niveau beheerst</span><span><i class="bezig"></i>mee bezig</span><span><i class="nog"></i>nog niet geoefend</span><span><i class="later"></i>komt op een hoger niveau</span></p></div>`;
}
SCHERMEN.thema=function(p){
  const t=THEMAS[(+p.th||1)-1]||THEMAS[0], n=S.niv, later=t.van>n, b=later?0:thB(t.nr), d=DOM[t.dom];
  const bg=t.begrippen.filter(x=>x[2]<=Math.max(n,t.van)&&!(x[3]<Math.max(n,t.van))).sort((a,c)=>a[0].localeCompare(c[0],'nl'));
  const buren=THEMAS.filter(x=>x.dom===t.dom), i=buren.indexOf(t);
  return `<section class="foto paginakop tvkop" style="border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><button class="terug" onclick="go('home')">← Dashboard</button>
     <span class="eyebrow" style="display:block;margin-top:10px">${esc(d.naam)} · ${esc(thRef(t.van))} t/m ${esc(thRef(t.tot).toLowerCase())}${later?'':' · '+b+'%'}</span><h1>${t.ic||''} ${esc(t.naam)}</h1></div></section>
   <div class="wrap smal">
    <div class="kaart"><div class="tlbalk groot"><i style="width:${b}%"></i></div>
     <p class="klein zacht" style="margin:10px 0 14px">${later?`Dit thema komt vanaf Niveau ${t.van} (${esc(thRef(t.van).toLowerCase())}). Je kunt de uitleg al lezen.`:b>=DREMPEL?'Dit thema heb je beheerst. Herhaal af en toe, dan blijft het zitten.':'Bij 80% heb je dit thema beheerst.'}</p>
     ${later?'':`<button class="knop vol" onclick="startOefen({modus:'tijdvak',tv:${t.nr}})">Oefen dit thema</button>`}${['desinfo','nieuws','beinvloeding'].includes(t.id)&&n>=5?` <button class="knop rand" onclick="nlStart()">🔍 Trucdetector</button>`:''}</div>
    <h2 class="sectie">Wat je moet weten</h2>
    <div class="kaart"><ul class="tlkenmerk">${themaKern(t,Math.max(n,t.van)).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
    ${bg.length?`<h2 class="sectie">Begrippen (${bg.length})</h2><div class="kaart"><dl class="begrippen">${bg.map(x=>`<dt>${esc(x[0])}</dt><dd>${esc(Cap(x[1]))}.</dd>`).join('')}</dl></div>`:''}
    <p class="zacht klein" style="margin-top:14px">Hoort bij: kerndoelen burgerschap en maatschappijleer (${esc(t.kd||'')}).</p>
    <div class="voet" style="justify-content:center;margin-top:24px">${i>0?`<button class="knop rand" onclick="go('thema',{th:${buren[i-1].nr}})">← ${esc(buren[i-1].naam)}</button>`:''}${i<buren.length-1?`<button class="knop rand" onclick="go('thema',{th:${buren[i+1].nr}})">${esc(buren[i+1].naam)} →</button>`:''}</div>
   </div>${VOET()}`;
};
