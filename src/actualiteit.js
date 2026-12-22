// ===== Actualiteitenkaart (grote ronde 22-12) =====
// Rond een vaste dag uit het burgerschapsjaar staat op het dashboard een kaartje met een korte uitleg en een knop
// naar het thema. Het kaartje staat er vanaf 6 dagen vóór de dag tot en met de dag erna, en verdwijnt dan vanzelf.
// Alleen vaste, jaarlijkse dagen; geen verkiezingsdata of nieuws dat moet worden bijgehouden. Er wordt niets bewaard.
// Bronnen: Grondwet art. 65 (Prinsjesdag = derde dinsdag van september), Europadag 9 mei (EU, Schumanverklaring 9-5-1950),
// Verdrag inzake de rechten van het kind 20-11-1989, Universele Verklaring van de Rechten van de Mens 10-12-1948.
function actDerdeDinsdagSept(j){ const d=new Date(j,8,1); const eerste=(2-d.getDay()+7)%7; return new Date(j,8,1+eerste+14) }
const ACTUALITEIT=[
  {id:'prinsjesdag',th:'rijk',ic:'👑',naam:'Prinsjesdag',datum:j=>actDerdeDinsdagSept(j),
   tekst:['De koning leest de troonrede voor.','Het kabinet vertelt zijn plannen.','Het laat ook zien wat het uitgeeft.']},
  {id:'europadag',th:'europa',ic:'🇪🇺',naam:'Europadag',datum:j=>new Date(j,4,9),
   tekst:['Dan vieren landen de Europese samenwerking.','Ze werken samen aan vrede en handel.']},
  {id:'kinderrechten',th:'mensenrechten',ic:'🧒',naam:'de Dag van de Rechten van het Kind',datum:j=>new Date(j,10,20),
   tekst:['In 1989 kwam het Kinderrechtenverdrag.','Daarin staan de rechten van elk kind.']},
  {id:'mensenrechten',th:'mensenrechten',ic:'🕊️',naam:'de Dag van de Mensenrechten',datum:j=>new Date(j,11,10),
   tekst:['In 1948 kwam de Universele Verklaring.','Daarin staan de rechten van ieder mens.']}
];
// het kaartje voor vandaag (of null): van 6 dagen vóór tot en met 1 dag na de dag, en alleen als het thema op dit niveau bestaat
function actualiteitNu(nu,niv){ nu=nu||new Date(); const vandaag=new Date(nu.getFullYear(),nu.getMonth(),nu.getDate());
  for(const a of ACTUALITEIT){ const d=a.datum(vandaag.getFullYear()), verschil=Math.round((d-vandaag)/864e5); const t=TH[a.th];
    if(verschil<=6&&verschil>=-1&&t&&(!niv||(niv>=t.van&&niv<=t.tot))) return Object.assign({},a,{dag:d,verschil}) }
  return null }
function actualiteitHtml(a){ const datum=a.dag.toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'});
  const wanneer=a.verschil===0?'Vandaag is het':a.verschil<0?`Gisteren was het`:`Op ${datum} is het`;
  return `<div class="kaart actkaart" style="margin-bottom:10px"><span class="eyebrow">${a.ic} Actueel</span><p style="margin:6px 0"><b>${wanneer} ${esc(a.naam)}.</b> ${a.tekst.map(esc).join(' ')}</p><button class="knop rand klein" onclick="go('thema',{th:${TH[a.th].nr}})">Oefen met ${esc(TH[a.th].naam)}</button></div>` }
const _homeActualiteit=SCHERMEN.home;
SCHERMEN.home=function(p){ const h=_homeActualiteit.call(this,p);
  try{ const a=S&&S.niv?actualiteitNu(window.ACT_NU?new Date(window.ACT_NU):new Date(),S.niv):null; const plek='<button class="verder" onclick="startFit()"';
    return a&&h.includes(plek)?h.replace(plek,actualiteitHtml(a)+plek):h }catch(e){ return h } };
