// ===== Burgerschap op Niveau · meer vragen bij een afbeelding (feedback eigenaar 26-12: "nog steeds erg plat, geen afbeeldingen") =====
// Aanvulling op b8n-beeld.js voor de niveaus met (bijna) geen plaatjes: groep 3 en klas 3-6. Zelfde regels: het antwoord
// staat in het plaatje, eigen SVG, verzonnen namen en getallen, de regels en de opbouw kloppen.

// ---------- 14. Vinger opsteken (inspraak, groep 3) ----------
// Een rij kinderen; wie iets wil zeggen, steekt de vinger op.
function kinderRij(rij){   // rij: lijst van true (vinger op) / false
  let o=''; rij.forEach((op,i)=>{ const x=30+i*52, kl=['#2a5db0','#2e8b4e','#e07b16','#7b4bb0','#c8323c','#d9a521'][i%6];
    o+=`<circle cx="${x}" cy="44" r="11" fill="#f2c9a0" stroke="#626873"/><rect x="${x-13}" y="57" width="26" height="34" rx="8" fill="${kl}"/>`;
    o+=op?`<line x1="${x+11}" y1="62" x2="${x+19}" y2="18" stroke="${kl}" stroke-width="7" stroke-linecap="round"/><circle cx="${x+19}" cy="15" r="5" fill="#f2c9a0" stroke="#626873"/>`
         :`<line x1="${x+11}" y1="62" x2="${x+16}" y2="88" stroke="${kl}" stroke-width="7" stroke-linecap="round"/>` });
  return blSvg(30+rij.length*52,100,o,`${rij.length} kinderen, ${rij.filter(Boolean).length} met de vinger omhoog`) }
const BL_VINGER=[[1,0,1,0,0],[0,1,1,1,0,0],[1,0,0,0],[1,1,0,1,1,0],[0,0,1,0,1,0],[1,1,1,0,0]];
BL_VINGER.forEach(r=>{ const rij=r.map(Boolean), op=rij.filter(Boolean).length, n=rij.length;
  const fout=[[op+1,'Dat is één te veel. Tel de armen omhoog.'],[op-1,'Dat is één te weinig. Tel nog eens.'],[n,'Dat zijn alle kinderen. Tel alleen de armen omhoog.'],[n-op,'Dat zijn de kinderen met de arm omlaag.']]
    .filter(([x])=>x>=0&&x!==op).filter((x,i,a)=>a.findIndex(y=>y[0]===x[0])===i).slice(0,3).map(([x,u])=>[String(x),u]);
  beeldvraag('inspraak',1,'Hoeveel kinderen steken hun vinger op?',String(op),fout,
    `${op} kinderen steken hun vinger op. Zij willen iets zeggen.`,kinderRij(rij)) });

// ---------- 15. Een strafzaak bij de rechter (recht, klas 3-5) ----------
// In een strafzaak: eerst de rechtbank, dan hoger beroep bij het gerechtshof, dan cassatie bij de Hoge Raad.
const BL_RECHT=[['Rechtbank','eerste uitspraak'],['Gerechtshof','hoger beroep'],['Hoge Raad','cassatie']];
function rechtSchema(leeg){
  let o=blTekst(4,16,'Een strafzaak: niet eens met de uitspraak?',{b:true,s:14});
  BL_RECHT.forEach(([r,w],i)=>{ const y=28+i*58;
    o+=blVak(30,y,250,38,{f:i===leeg?'#fff7ec':'#fff',st:i===leeg?'#a85400':'#626873'})+blTekst(155,y+17,i===leeg?'?':r,{a:'middle',s:14,b:true})+blTekst(155,y+32,w,{a:'middle',s:12,k:'#444b57'});
    if(i<2) o+=blPijl(155,y+38,155,y+58)+blTekst(165,y+52,'in beroep',{s:11,k:'#444b57'}) });
  return blSvg(320,28+3*58,o,'Schema strafzaak: '+BL_RECHT.map(([r],i)=>i===leeg?'vraagteken':r).join(', dan ')) }
const BL_RECHT_FOUT={'Raad van State':'De Raad van State geeft advies over wetten en is rechter bij ruzie met de overheid, niet in een strafzaak.',
  'Openbaar Ministerie':'Het Openbaar Ministerie is de aanklager. Die doet geen uitspraak.',
  'Tweede Kamer':'De Tweede Kamer maakt wetten, maar doet geen uitspraak in een rechtszaak.',
  'Internationaal Strafhof':'Het Internationaal Strafhof gaat over de zwaarste misdaden tussen landen, niet over een gewone strafzaak.'};
[[0,9],[1,9],[2,10],[1,11]].forEach(([leeg,niv],v)=>{ const goed=BL_RECHT[leeg][0];
  const andere=BL_RECHT.filter((x,i)=>i!==leeg).map(([r],i)=>[r,`Die rechter staat er al in het schema. Kijk welke stap ontbreekt.`]);
  const los=leeg===1?(v===1?'Openbaar Ministerie':'Internationaal Strafhof'):leeg===0?'Tweede Kamer':'Raad van State';   // lengte: het goede antwoord is niet steeds de langste
  beeldvraag('recht',niv,'Welke rechter hoort op de plek van het vraagteken?',goed,andere.concat([[los,BL_RECHT_FOUT[los]]]),
    'In een strafzaak: eerst de rechtbank (eerste uitspraak), dan het gerechtshof (hoger beroep), dan de Hoge Raad (cassatie).',rechtSchema(leeg),'machten') });

// ---------- 16. Zetels uitrekenen met de kiesdeler (verkiezingen, klas 5-6) ----------
// Volle zetels = stemmen gedeeld door de kiesdeler (alle geldige stemmen : 150), naar beneden afgerond. De rest gaat naar restzetels.
const blGetal=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function kiesUitslag(totaal,rij){
  let o=blTekst(4,18,'Uitslag Tweede Kamer (verzonnen)',{b:true,s:14})+blTekst(4,38,`Geldige stemmen: ${blGetal(totaal)} · zetels: 150`,{s:13});
  const max=Math.max(...rij.map(x=>x[1]));
  rij.forEach(([p,s],i)=>{ const y=52+i*30, w=Math.round(170*s/max);
    o+=blTekst(4,y+15,'Partij '+p,{s:13})+`<rect x="104" y="${y}" width="${w}" height="20" rx="3" fill="${BL_KLEUR[p]}"/>`+blTekst(110+w,y+15,blGetal(s)+' stemmen',{s:12,b:true}) });
  return blSvg(420,58+rij.length*30,o,`Uitslag: ${blGetal(totaal)} geldige stemmen, 150 zetels. `+rij.map(([p,s])=>`Partij ${p}: ${blGetal(s)} stemmen`).join(', ')) }
const BL_KIES=[[9000000,[['Rood',1290000],['Blauw',945000],['Groen',618000],['Paars',372000]]],
  [10500000,[['Oranje',1785000],['Geel',1015000],['Groen',665000],['Blauw',301000]]]];
BL_KIES.forEach(([tot,rij],u)=>{ const kd=tot/150, fig=kiesUitslag(tot,rij);
  rij.forEach(([p,s],i)=>{ const z=Math.floor(s/kd), afr=Math.round(s/kd), pct=Math.round(100*s/tot), hon=Math.round(s/100000);
    const kand=[[afr===z?z+1:afr,'Bij volle zetels rond je niet af naar boven. Wat overblijft, telt mee voor de restzetels.','aflezen'],
      [pct,`Dat is het percentage van de stemmen (${pct}%), niet het aantal zetels.`,'aflezen'],
      [hon,'Je deelde door 100.000. Deel door de kiesdeler: alle stemmen gedeeld door 150.','aflezen'],
      [z+2,'Dat is te veel. Reken de kiesdeler uit: alle stemmen gedeeld door 150.','aflezen'],
      [z-1,'Dat is te weinig. Deel de stemmen door de kiesdeler.','aflezen']];
    const fout=kand.filter(([x])=>x!==z&&x>0).filter((x,j,a)=>a.findIndex(y=>y[0]===x[0])===j).slice(0,3).map(([x,uitl,t])=>[String(x),uitl,t]);
    beeldvraag('verkiezingen',11+(i+u)%2,`Hoeveel volle zetels krijgt partij ${p}?`,String(z),fout,
      `Kiesdeler: ${blGetal(tot)} : 150 = ${blGetal(kd)} stemmen. ${blGetal(s)} : ${blGetal(kd)} = ${String(Math.round(s/kd*100)/100).replace('.',',')}. Dat zijn ${z} volle zetels.`,fig) }) });

// ---------- 17. Werkenden per 65-plusser (verzorgingsstaat, klas 3-6) ----------
// Verzonnen land, zelfde soort daling als in veel Europese landen. De AOW wordt betaald door wie nu werkt.
const BL_GRIJS=[[['1990',5.2],['2000',4.6],['2010',3.9],['2020',3.2],['2030',2.6],['2040',2.2]],
  [['1990',4.8],['2000',4.4],['2010',3.6],['2020',2.9],['2030',2.4],['2040',2.1]],
  [['1990',5.6],['2000',4.9],['2010',4.3],['2020',3.4],['2030',2.8],['2040',2.3]]];
BL_GRIJS.forEach((rij,v)=>{ const r=rij.map(([j,n])=>[j,String(n).replace('.',',')]);
  const fig=blSvg(400,38+rij.length*30,(()=>{ const max=Math.max(...rij.map(x=>x[1])); let o=blTekst(4,18,'Werkenden per 65-plusser in Land '+'ABC'[v]+' (verzonnen)',{b:true,s:14});
    rij.forEach(([j,n],i)=>{ const y=32+i*30, w=Math.round(220*n/max); o+=blTekst(4,y+15,j,{s:13})+`<rect x="60" y="${y}" width="${w}" height="20" rx="3" fill="#2a5db0"/>`+blTekst(66+w,y+15,String(n).replace('.',','),{s:12,b:true}) });
    return o })(),'Werkenden per 65-plusser: '+r.map(([j,n])=>j+' '+n).join(', '));
  const eerst=rij.find(x=>x[1]<3)[0], jaren=rij.map(x=>x[0]);
  beeldvraag('verzorgingsstaat',9,'In welk jaar zijn er voor het eerst minder dan 3 werkenden per 65-plusser?',eerst,
    jaren.filter(j=>j!==eerst&&Math.abs(+j-+eerst)<=20).slice(0,3).map(j=>[j,+j<+eerst?`In ${j} waren het er nog 3 of meer.`:`In ${j} was het al minder dan 3, maar niet voor het eerst.`]),
    `In ${eerst} zakt het voor het eerst onder de 3.`,fig);
  const goed='Steeds minder werkenden betalen voor elke 65-plusser';
  beeldvraag('verzorgingsstaat',10+v%2,'Werkenden betalen de AOW. Wat laat de grafiek daarover zien?',goed,
    [['Steeds meer werkenden betalen samen voor elke 65-plusser','Kijk naar de staven: ze worden korter. Het aantal werkenden per 65-plusser daalt.'],
     ['Het aantal werkenden per 65-plusser blijft ongeveer gelijk','De staven worden steeds korter. Het blijft dus niet gelijk.'],
     ['65-plussers betalen hun eigen AOW helemaal zelf','De AOW wordt betaald door mensen die nu werken. Daarom gaat de grafiek over werkenden.','begrip']],
    `Van ${r[0][1]} in ${jaren[0]} naar ${r[r.length-1][1]} in ${jaren[jaren.length-1]}: steeds minder werkenden per 65-plusser.`,fig) });
