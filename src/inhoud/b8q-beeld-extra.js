// ===== Burgerschap op Niveau · meer vragen bij een afbeelding (feedback eigenaar 26-12: "nog steeds erg plat, geen afbeeldingen") =====
// Aanvulling op b8n-beeld.js voor de niveaus met (bijna) geen plaatjes: groep 3 en klas 3-6. Zelfde regels: het antwoord
// staat in het plaatje, eigen SVG, verzonnen namen en getallen, de regels en de opbouw kloppen.
// Keuring 16 (26-12, F1-F17): cassatie, Strafhof, afleiders die echt op een rechter lijken, stemmen met de vinger,
// meer uitslagen voor de kiesdeler, verwachte jaren, grotere letters op de telefoon.
function beeldKern(id,kern){ blLaatste.kern=kern }   // vragen bij één plaatje niet samen in een ronde

// ---------- 14. Stemmen met je vinger (inspraak, groep 3) ----------
// Een rij kinderen; wie voor de keuze is, steekt de vinger op.
function kinderRij(rij){   // rij: lijst van true (vinger op) / false
  let o=''; rij.forEach((op,i)=>{ const x=30+i*52, kl=['#2a5db0','#2e8b4e','#e07b16','#7b4bb0','#c8323c','#d9a521'][i%6];
    o+=`<circle cx="${x}" cy="44" r="11" fill="#f2c9a0" stroke="#626873"/><rect x="${x-13}" y="57" width="26" height="34" rx="8" fill="${kl}"/>`;
    o+=op?`<line x1="${x+11}" y1="62" x2="${x+19}" y2="18" stroke="${kl}" stroke-width="7" stroke-linecap="round"/><circle cx="${x+19}" cy="15" r="5" fill="#f2c9a0" stroke="#626873"/>`
         :`<line x1="${x+11}" y1="62" x2="${x+16}" y2="88" stroke="${kl}" stroke-width="7" stroke-linecap="round"/>` });
  // per kind een label: ook met een schermlezer moet je zelf tellen (keuring 16, F16)
  return blSvg(30+rij.length*52,100,o,'Kinderen van links naar rechts: '+rij.map(op=>op?'vinger omhoog':'vinger omlaag').join(', ')) }
const BL_VINGER=[['buitenspelen',[1,0,1,0,0]],['een film kijken',[0,1,1,1,0,0]],['tekenen',[1,0,0,0]],['voetballen',[1,1,0,1,1,0]],['zingen',[0,0,1,0,1,0]],['een verhaal horen',[1,1,1,0,0]]];
BL_VINGER.forEach(([wat,r])=>{ const rij=r.map(Boolean), op=rij.filter(Boolean).length, n=rij.length;
  const fout=[[op+1,'Dat is één te veel. Tel de vingers omhoog.'],[op-1,'Dat is één te weinig. Tel nog eens.'],[n,'Dat zijn alle kinderen. Tel alleen de vingers omhoog.'],[n-op,'Dat zijn de kinderen met de vinger omlaag.']]
    .filter(([x])=>x>=0&&x!==op).filter((x,i,a)=>a.findIndex(y=>y[0]===x[0])===i).slice(0,3).map(([x,u])=>[String(x),u]);
  beeldvraag('inspraak',1,`Wil je ${wat}? Steek je vinger op. Hoeveel kinderen willen ${wat}?`,String(op),fout,
    op===1?`Eén kind steekt de vinger op. Dat kind wil ${wat}.`:`${op} kinderen steken de vinger op. Zij willen ${wat}.`,kinderRij(rij)) });

// ---------- 15. Een strafzaak bij de rechter (recht, klas 3-5) ----------
// In een strafzaak: eerst de rechtbank, dan hoger beroep bij het gerechtshof, dan cassatie bij de Hoge Raad.
// De Hoge Raad kijkt niet opnieuw naar de feiten, alleen of het recht goed is toegepast (rechtspraak.nl).
const BL_RECHT=[['Rechtbank','eerste uitspraak'],['Gerechtshof','hoger beroep'],['Hoge Raad','cassatie']];
function rechtSchema(leeg){
  let o=blTekst(4,18,'Een strafzaak: niet eens met de uitspraak?',{b:true,s:15});
  BL_RECHT.forEach(([r,w],i)=>{ const y=30+i*62;
    o+=blVak(30,y,250,42,{f:i===leeg?'#fff7ec':'#fff',st:i===leeg?'#a85400':'#626873'})+blTekst(155,y+19,i===leeg?'?':r,{a:'middle',s:16,b:true})+blTekst(155,y+36,w,{a:'middle',s:14,k:'#444b57'});
    if(i<2) o+=blPijl(155,y+42,155,y+62)+blTekst(165,y+57,i===0?'in hoger beroep':'in cassatie',{s:13,k:'#444b57'}) });
  return blSvg(320,32+3*62,o,'Schema strafzaak: '+BL_RECHT.map(([r],i)=>i===leeg?'vraagteken':r).join(', dan ')) }
// afleiders die echt op een rechter lijken en niet in het schema staan (keuring 16, F4)
const BL_RECHT_FOUT={'Raad van State':'De Raad van State is de hoogste bestuursrechter bij veel ruzies met de overheid. Hij doet geen strafzaken.',
  'Centrale Raad van Beroep':'De Centrale Raad van Beroep gaat over uitkeringen en ambtenaren, niet over strafzaken.',
  'Europees Hof voor de Rechten van de Mens':'Bij dit Europese hof kun je pas klagen als alle Nederlandse rechters klaar zijn. Het hoort niet in dit schema.',
  'Internationaal Strafhof':'Het Internationaal Strafhof berecht mensen voor de zwaarste misdaden, zoals oorlogsmisdaden. Een gewone strafzaak komt daar niet.'};
const BL_RECHT_UITLEG='In een strafzaak: eerst de rechtbank, dan in hoger beroep het gerechtshof, dan in cassatie de Hoge Raad. De Hoge Raad kijkt niet opnieuw naar de feiten. Hij kijkt alleen of het recht goed is toegepast.';
[[0,9,[0,1,2]],[1,9,[0,2,3]],[2,10,[1,2,3]],[1,11,[0,1,3]],[2,11,[0,2,3]],[0,10,[1,2,3]]].forEach(([leeg,niv,keus])=>{ const goed=BL_RECHT[leeg][0], k=Object.keys(BL_RECHT_FOUT);
  beeldvraag('recht',niv,'Welke rechter hoort op de plek van het vraagteken?',goed,keus.map(i=>[k[i],BL_RECHT_FOUT[k[i]]]),BL_RECHT_UITLEG,rechtSchema(leeg),'machten') });

// ---------- 16. Zetels uitrekenen met de kiesdeler (verkiezingen, klas 5-6) ----------
// Volle zetels = stemmen gedeeld door de kiesdeler (alle geldige stemmen : 150), naar beneden afgerond. De rest gaat naar restzetels.
const blGetal=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function kiesUitslag(totaal,rij){
  let o=blTekst(4,20,'Uitslag Tweede Kamer (verzonnen)',{b:true,s:16})+blTekst(4,42,`Geldige stemmen: ${blGetal(totaal)}`,{s:15})+blTekst(4,62,'Zetels: 150',{s:15});
  const max=Math.max(...rij.map(x=>x[1]));
  rij.forEach(([p,s],i)=>{ const y=74+i*34, w=Math.round(110*s/max);
    o+=blTekst(4,y+17,p,{s:15})+`<rect x="74" y="${y}" width="${w}" height="24" rx="3" fill="${BL_KLEUR[p]}"/>`+blTekst(80+w,y+17,blGetal(s),{s:15,b:true}) });
  return blSvg(320,80+rij.length*34,o,`Uitslag: ${blGetal(totaal)} geldige stemmen, 150 zetels. `+rij.map(([p,s])=>`Partij ${p}: ${blGetal(s)} stemmen`).join(', ')) }
const BL_KIES=[[9000000,[['Rood',1290000],['Blauw',945000],['Groen',618000],['Paars',372000]]],
  [10500000,[['Oranje',1785000],['Geel',1015000],['Groen',665000],['Blauw',301000]]],
  [7500000,[['Paars',1130000],['Rood',780000],['Geel',512000],['Oranje',236000]]],
  [12000000,[['Blauw',2120000],['Groen',1460000],['Rood',730000],['Geel',395000]]]];
BL_KIES.forEach(([tot,rij],u)=>{ const kd=tot/150, fig=kiesUitslag(tot,rij);
  rij.forEach(([p,s],i)=>{ const z=Math.floor(s/kd), afr=Math.round(s/kd), pct=Math.round(100*s/tot), hon=Math.round(s/100000);
    const kand=[[afr===z?z+1:afr,'Bij volle zetels rond je niet af naar boven. Wat overblijft, telt mee voor de restzetels.'],
      [pct,`Dat is het percentage van de stemmen (${pct}%), niet het aantal zetels.`],
      [hon,'Je deelde door 100.000. Deel door de kiesdeler: alle stemmen gedeeld door 150.'],
      [z+2,'Dat is te veel. Reken de kiesdeler uit: alle stemmen gedeeld door 150.'],
      [z-1,'Dat is te weinig. Deel de stemmen door de kiesdeler.']];
    const fout=kand.filter(([x])=>x!==z&&x>0).filter((x,j,a)=>a.findIndex(y=>y[0]===x[0])===j).slice(0,3).map(([x,uitl])=>[String(x),uitl]);
    beeldvraag('verkiezingen',11+(i+u)%2,`Hoeveel volle zetels krijgt partij ${p}?`,String(z),fout,
      `Kiesdeler: ${blGetal(tot)} : 150 = ${blGetal(kd)} stemmen. ${blGetal(s)} : ${blGetal(kd)} = ${String(Math.round(s/kd*100)/100).replace('.',',')}. Dat zijn ${z} volle zetels.`,fig);
    beeldKern('verkiezingen','kiesdeler'+u) }) });

// ---------- 17. Mensen van 20 tot 65 per 65-plusser (verzorgingsstaat, klas 3-6) ----------
// Verzonnen land, zelfde soort daling als in veel Europese landen. 2030 en 2040 zijn verwachtingen.
// De AOW wordt vooral betaald door mensen die nu werken (omslagstelsel), aangevuld met belastinggeld.
const BL_GRIJS=[[['1990',5.2],['2000',4.6],['2010',3.9],['2020',3.2],['2030',2.6],['2040',2.2]],
  [['1990',4.8],['2000',4.4],['2010',3.6],['2020',2.9],['2030',2.4],['2040',2.1]],
  [['1990',5.6],['2000',4.9],['2010',4.3],['2020',3.4],['2030',2.8],['2040',2.3]]];
const blKomma=n=>String(n).replace('.',',');
BL_GRIJS.forEach((rij,v)=>{ const land='Land '+'ABC'[v], jaren=rij.map(x=>x[0]);
  const fig=blSvg(340,62+rij.length*32,(()=>{ const max=Math.max(...rij.map(x=>x[1]));
    let o=blTekst(4,20,`${land} (verzonnen): mensen van 20 tot 65`,{b:true,s:15})+blTekst(4,40,'per 65-plusser',{b:true,s:15});
    rij.forEach(([j,n],i)=>{ const y=52+i*32, w=Math.round(150*n/max), verw=+j>2025;
      o+=blTekst(4,y+17,j+(verw?'*':''),{s:15})+`<rect x="62" y="${y}" width="${w}" height="24" rx="3" fill="${verw?'#8fb0e0':'#2a5db0'}"/>`+blTekst(68+w,y+17,blKomma(n),{s:15,b:true}) });
    return o+blTekst(4,60+rij.length*32,'* verwachting',{s:13,k:'#444b57'}) })(),
    `${land}, mensen van 20 tot 65 per 65-plusser: `+rij.map(([j,n])=>j+(+j>2025?' (verwacht)':'')+' '+blKomma(n)).join(', '));
  const eerst=rij.find(x=>x[1]<3)[0];
  beeldvraag('verzorgingsstaat',9,'In welk jaar zijn er voor het eerst (naar verwachting) minder dan 3 mensen van 20 tot 65 per 65-plusser?',eerst,
    jaren.filter(j=>j!==eerst&&Math.abs(+j-+eerst)<=20).slice(0,3).map(j=>[j,+j<+eerst?`In ${j} zijn het er nog 3 of meer.`:`In ${j} is het al minder dan 3, maar niet voor het eerst.`]),
    `In ${eerst} zakt het voor het eerst onder de 3.`,fig);
  beeldKern('verzorgingsstaat','grijs'+v);
  if(v===0){   // de trendvraag één keer: het antwoord is bij elk land hetzelfde (keuring 16, F5)
    beeldvraag('verzorgingsstaat',10,'De AOW wordt vooral betaald door mensen die nu werken. Wat laat de grafiek daarover zien?','Per 65-plusser zijn er steeds minder mensen die meebetalen',
      [['Per 65-plusser zijn er steeds meer mensen die meebetalen aan de AOW','Kijk naar de staven: ze worden korter. Het aantal per 65-plusser daalt.'],
       ['Het aantal mensen per 65-plusser blijft ongeveer gelijk','De staven worden steeds korter. Het blijft dus niet gelijk.'],
       ['65-plussers betalen hun eigen AOW helemaal zelf','De AOW wordt vooral betaald door wie nu werkt (omslagstelsel), aangevuld met belastinggeld.','begrip']],
      `Van ${blKomma(rij[0][1])} in ${jaren[0]} naar ${blKomma(rij[rij.length-1][1])} in ${jaren[jaren.length-1]}: steeds minder mensen per 65-plusser. Bij het omslagstelsel betalen zij de AOW van nu.`,fig);
    beeldKern('verzorgingsstaat','grijs'+v) }
  else {   // andere landen: aflezen en rekenen
    const a=rij[0][1], b=rij[rij.length-1][1], d=Math.round((a-b)*10)/10, ds=blKomma(d);
    const fout=[[blKomma(Math.round((d+0.5)*10)/10),'Lees de twee staven nog eens precies af en trek ze van elkaar af.'],[blKomma(b),`Dat is het getal van ${jaren[jaren.length-1]}. De vraag is hoeveel minder dan in ${jaren[0]}.`],[blKomma(a),`Dat is het getal van ${jaren[0]}. Trek het getal van ${jaren[jaren.length-1]} ervan af.`]]
      .filter(([x])=>x!==ds).slice(0,3);
    beeldvraag('verzorgingsstaat',11,`Hoeveel mensen van 20 tot 65 per 65-plusser zijn er in ${jaren[jaren.length-1]} naar verwachting minder dan in ${jaren[0]}?`,ds,fout,
      `${blKomma(a)} - ${blKomma(b)} = ${ds}. Steeds minder mensen betalen mee voor de AOW van elke 65-plusser.`,fig);
    beeldKern('verzorgingsstaat','grijs'+v) } });
