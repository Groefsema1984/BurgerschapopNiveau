// ===== Burgerschap op Niveau · vragen bij een afbeelding (stap 4 "minder plat", feedback 25-12, advies thread 16) =====
// Functionele afbeeldingen: het antwoord staat in het plaatje, je moet er iets mee doen (Mayer: woord + beeld, geen versiering).
// Alles is eigen SVG (werkt ook op oude iPads). Partijen, namen en cijfers zijn verzonnen; de regels en de opbouw kloppen.
// Elke afbeelding krijgt een paar varianten, zodat je het antwoord echt uit het plaatje moet halen.
// De afbeelding verschijnt alleen bij de meerkeuzevorm (zie letterhint.js), niet bij een tik- of volgordevraag van hetzelfde leerdoel.

const BL_KLEUR={Rood:'#c8323c',Blauw:'#2a5db0',Groen:'#2e8b4e',Geel:'#d9a521',Paars:'#7b4bb0',Oranje:'#e07b16'};
const blSvg=(w,h,inh,label)=>`<svg class="beeld" viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px" role="img" aria-label="${label}" font-family="system-ui,-apple-system,Segoe UI,Arial,sans-serif">${inh}</svg>`;
const blTekst=(x,y,t,o={})=>`<text x="${x}" y="${y}" font-size="${o.s||13}" ${o.b?'font-weight="700"':''} fill="${o.k||'#171c24'}" text-anchor="${o.a||'start'}">${t}</text>`;
const blVak=(x,y,w,h,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r==null?8:o.r}" fill="${o.f||'#fff'}" stroke="${o.st||'#626873'}" stroke-width="${o.sw||1.5}"/>`;
const blPijl=(x1,y1,x2,y2)=>{ const a=Math.atan2(y2-y1,x2-x1), p=(d,s)=>`${(x2-9*Math.cos(a+s*0.45)).toFixed(1)},${(y2-9*Math.sin(a+s*0.45)).toFixed(1)}`;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#626873" stroke-width="2"/><polygon points="${x2},${y2} ${p(0,1)} ${p(0,-1)}" fill="#626873"/>` };
// een vraag bij een afbeelding: zelfde vorm als een regel uit vragen(), plus fig
// denkfout per foute keuze: [tekst, uitleg, denkfout]; zonder denkfout is het 'aflezen' (niet goed gekeken in het plaatje)
function beeldvraag(id,niv,vraag,goed,fout,uitleg,fig,dtag){ const ffb={}, f=fout.map(([t,fb,tag])=>{ ffb[t]=[fb,tag||dtag||'aflezen']; return t });
  blLaatste={niv,vraag,goed,fout:f,uitleg,ffb,fig}; TH[id].vragen.push(blLaatste) }
let blLaatste=null;   // de laatst gemaakte plaatjesvraag (b8q zet er een kern op)

// ---------- 1. Stembiljet (verkiezingen, inspraak) ----------
// Je stemt op één kandidaat door één wit vakje rood te maken. Twee vakjes rood = ongeldig.
const BL_LIJST=[['Partij Groen',['A. Bakker','S. Jansen','M. Visser']],['Partij Blauw',['L. Smit','R. Mulder','F. de Wit']],['Partij Oranje',['N. Bos','T. Peters','E. Kok']]];
function stembiljet(rood){   // rood: lijst van [lijst, kandidaat]
  let o=blVak(1,1,338,198,{r:4,st:'#171c24'})+blTekst(170,22,'Stembiljet',{a:'middle',b:true,s:14});
  BL_LIJST.forEach(([p,ks],i)=>{ const x=12+i*110;
    o+=blVak(x,34,104,154,{r:4,f:'#f4f4f2',st:'#999'})+blTekst(x+52,52,`Lijst ${i+1}`,{a:'middle',s:11,k:'#626873'})+blTekst(x+52,68,p,{a:'middle',b:true,s:12});
    ks.forEach((k,j)=>{ const y=88+j*32, aan=rood.some(([a,b])=>a===i&&b===j);
      o+=`<rect x="${x+8}" y="${y-12}" width="16" height="16" fill="${aan?'#d6453d':'#fff'}" stroke="#171c24" stroke-width="1.2"/>`+blTekst(x+30,y+1,`${j+1}. ${k}`,{s:11.5}) }) });
  const w=rood.map(([a,b])=>`${BL_LIJST[a][1][b]} (${BL_LIJST[a][0]})`).join(' en ');
  return blSvg(340,200,o,rood.length?`Stembiljet met een rood vakje bij ${w}`:'Leeg stembiljet') }
[[0,1],[1,2],[2,0],[1,0],[0,2],[2,1]].forEach(([a,b],v)=>{
  const k=BL_LIJST[a][1][b], p=BL_LIJST[a][0];
  // twee andere kandidaten als afleider: één van dezelfde partij, één van een andere partij, en de lijsttrekker van de gekozen partij
  const zelfde=BL_LIJST[a][1][b===1?2:1], ander=BL_LIJST[(a+1)%3][1][b], trek=b===0?BL_LIJST[(a+2)%3][1][0]:BL_LIJST[a][1][0];
  const id=v<3?'verkiezingen':'inspraak', niv=v<3?5:4;
  beeldvraag(id,niv,'Iemand heeft dit stembiljet ingevuld. Op wie is gestemd?',k,
    [[zelfde,`Het vakje bij ${zelfde} is wit gebleven. Kijk welk vakje rood is.`],
     [ander,`${ander} staat op een andere lijst. Dat vakje is wit.`],
     [trek,`${trek} is wit gebleven. Je stemt op wie je rood maakt, niet op wie bovenaan staat.`]],
    `Je stemt door één vakje rood te maken. Hier is dat het vakje bij ${k} van ${p}.`,stembiljet([[a,b]])) });
// geldig of ongeldig
[[[0,0],[1,1]],[[2,2],[2,0]],[[1,2],[0,1]]].forEach((twee,v)=>beeldvraag(v<2?'verkiezingen':'inspraak',v<2?6:4,'Telt dit stembiljet mee als geldige stem?',
  'Nee, er zijn twee vakjes rood gemaakt',
  [['Ja, want beide vakjes zijn netjes rood','Netjes is niet genoeg. Je mag maar op één kandidaat stemmen.'],
   ['Ja, de stem gaat naar de eerste kandidaat','Bij twee rode vakjes telt geen van beide. De stem is ongeldig.'],
   ['Nee, je moet ook je naam erop zetten','Je naam zet je er nooit op. Stemmen is geheim.']],
  'Je stemt op één kandidaat. Maak je twee vakjes rood? Dan is de stem ongeldig.',stembiljet(twee),'begrip'));
[[1,1],[2,0],[0,2]].forEach(([a,b],v)=>beeldvraag(v<2?'verkiezingen':'inspraak',v<2?6:4,'Telt dit stembiljet mee als geldige stem?',
  'Ja, precies één vakje is rood',
  [['Nee, omcirkel ook de partij','Omcirkelen hoeft niet. Eén rood vakje bij een kandidaat is genoeg.'],
   ['Nee, je naam moet erop','Je naam zet je er nooit op. Stemmen is geheim.'],
   ['Nee, maak twee vakjes rood','Bij twee rode vakjes is je stem juist ongeldig.']],
  'Eén rood vakje bij één kandidaat is een geldige stem. Je naam zet je er niet op: stemmen is geheim.',stembiljet([[a,b]]),'begrip'));

// ---------- 2. Zetels in de Tweede Kamer (verkiezingen, rijk) ----------
// 150 zetels; een meerderheid is 76 of meer.
function zetelgrafiek(z){   // z: [[partij, zetels]] van groot naar klein
  const max=Math.max(...z.map(x=>x[1])); let o=blTekst(4,16,'Zetels in de Tweede Kamer (150 zetels)',{b:true,s:13});
  z.forEach(([p,n],i)=>{ const y=30+i*26, w=Math.round(230*n/max);
    o+=blTekst(4,y+14,'Partij '+p,{s:12})+`<rect x="96" y="${y}" width="${w}" height="18" rx="3" fill="${BL_KLEUR[p]}"/>`+blTekst(96+w+6,y+14,String(n),{s:12,b:true}) });
  return blSvg(370,34+z.length*26,o,'Staafgrafiek zetels: '+z.map(([p,n])=>`partij ${p} ${n}`).join(', ')) }
const BL_ZETELS=[
  [['Rood',48],['Blauw',34],['Groen',27],['Geel',20],['Paars',13],['Oranje',8]],
  [['Blauw',41],['Groen',37],['Rood',30],['Oranje',22],['Paars',12],['Geel',8]],
  [['Groen',45],['Paars',31],['Oranje',29],['Blauw',24],['Rood',14],['Geel',7]],
  [['Geel',39],['Rood',36],['Blauw',33],['Groen',21],['Oranje',15],['Paars',6]]];
const blZ=(z,p)=>z.find(x=>x[0]===p)[1];
// keuring 16 (25-12): de som staat niet in de keuzes, anders hoef je de grafiek niet te lezen
const BL_JA='Ja, samen hebben ze 76 zetels of meer', BL_NEE='Nee, samen hebben ze minder dan 76';
function blMeerderheid(ja,n1,n2,s){ return [ja?BL_JA:BL_NEE,
  [[ja?BL_NEE:BL_JA,`Tel de zetels op: ${n1} + ${n2} = ${s}. Dat is ${ja?'76 of meer':'minder dan 76'}.`],
   [ja?'Nee, daarvoor hebben ze alle 150 zetels nodig':'Ja, de grootste partijen winnen altijd',ja?'Voor een meerderheid heb je de helft plus één nodig: 76, niet alle 150.':'Groot zijn is niet genoeg. Tel de zetels op: je hebt er 76 nodig.'],
   ['Dat kun je niet zien in de grafiek',`Je kunt het optellen: ${n1} + ${n2} = ${s}. Een meerderheid is 76.`]]] }
BL_ZETELS.forEach((z,v)=>{
  // vraag A: hebben de twee grootste partijen samen een meerderheid?
  const [p1,n1]=z[0], [p2,n2]=z[1], s=n1+n2, ja=s>=76;
  beeldvraag(v<2?'verkiezingen':'rijk',v<2?7:6,`Hebben partij ${p1} en partij ${p2} samen een meerderheid?`,
    ...blMeerderheid(ja,n1,n2,s),
    `${n1} + ${n2} = ${s} zetels. Een meerderheid in de Tweede Kamer is 76 van de 150 zetels.`,zetelgrafiek(z),'meerderheid');
  // vraag B: welke drie partijen samen? Precies één drietal haalt 76.
  const drie=[[0,3,5],[1,2,4],[0,4,5],[2,3,4],[1,3,5],[0,1,2],[0,2,3],[1,2,3]].map(t=>t.map(i=>z[i]));
  const som=t=>t.reduce((a,x)=>a+x[1],0), naam=t=>t.map(x=>x[0]).join(', ');
  const goed=drie.find(t=>som(t)>=76&&som(t)<=95), fout=drie.filter(t=>som(t)<76).slice(0,3);
  if(goed&&fout.length===3) beeldvraag(v<2?'verkiezingen':'rijk',v<2?8:7,'Welke drie partijen hebben samen een meerderheid?',naam(goed),
    fout.map(t=>[naam(t),`Samen ${som(t)} zetels. Dat is minder dan 76, dus geen meerderheid.`]),
    `${goed.map(x=>x[1]).join(' + ')} = ${som(goed)} zetels. Dat is 76 of meer: een meerderheid.`,zetelgrafiek(z),'meerderheid');
});

// ---------- 3. Trias politica (machten) ----------
const BL_MACHT=[['wetgevende macht','maakt de wetten','regering en parlement'],['uitvoerende macht','voert de wetten uit','regering en ministeries'],['rechterlijke macht','oordeelt over wie de wet overtreedt','rechters']];
function triasSchema(volg){   // volg: welke macht op plek A, B, C
  let o=blTekst(200,18,'De drie machten',{a:'middle',b:true,s:14});
  volg.forEach((m,i)=>{ const x=8+i*132, [,taak,wie]=BL_MACHT[m];
    o+=blVak(x,32,124,124,{f:'#fff7ec',st:'#a85400'})+blTekst(x+62,56,String.fromCharCode(65+i),{a:'middle',b:true,s:20,k:'#a85400'});
    const t=taak.split(' '), r1=t.slice(0,Math.ceil(t.length/2)).join(' '), r2=t.slice(Math.ceil(t.length/2)).join(' ');
    o+=blTekst(x+62,86,r1,{a:'middle',s:12})+blTekst(x+62,102,r2,{a:'middle',s:12})+blTekst(x+62,136,wie,{a:'middle',s:11,k:'#626873'}) });
  return blSvg(404,164,o,'Drie vakken A, B en C: '+volg.map((m,i)=>`${String.fromCharCode(65+i)} ${BL_MACHT[m][1]}`).join('; ')) }
[[0,1,2],[2,0,1],[1,2,0]].forEach((volg,v)=>{
  const fig=triasSchema(volg), L=['A','B','C'];
  // vraag naar de naam van de macht op een plek
  const m=v, plek=volg.indexOf(m), naamGoed=BL_MACHT[m][0];
  const andere=[0,1,2].filter(x=>x!==m).map(x=>[BL_MACHT[x][0],`De ${BL_MACHT[x][0]} ${BL_MACHT[x][1]}. Dat staat bij letter ${L[volg.indexOf(x)]}.`]);
  beeldvraag('machten',6+v,`Welke macht staat bij letter ${L[plek]}?`,naamGoed,
    andere.concat([['controlerende macht','Die macht bestaat niet als aparte macht. Lees wat er in het vak staat.']]),
    `Bij letter ${L[plek]} staat: ${BL_MACHT[m][1]}. Dat is de ${naamGoed}.`,fig,'machten');
  // vraag: welke letter hoort bij de rechters?
  const r=volg.indexOf(2);
  beeldvraag('machten',7+v%2,'Bij welke letter horen de rechters?',`Letter ${L[r]}`,
    L.filter((x,i)=>i!==r).map(x=>[`Letter ${x}`,`Bij letter ${x} staat: ${BL_MACHT[volg[L.indexOf(x)]][1]}. Dat doen de rechters niet.`]).concat([['Bij geen enkele letter','De rechters horen bij de rechterlijke macht. Die staat er wel bij.']]),
    `Rechters oordelen over wie de wet overtreedt. Dat is de rechterlijke macht, bij letter ${L[r]}.`,fig,'machten');
});

// ---------- 4. De weg van een wet (rijk) ----------
const BL_WET=['De regering schrijft een wetsvoorstel','De Raad van State geeft advies','De Tweede Kamer stemt','De Eerste Kamer stemt','Koning en minister ondertekenen','De wet staat in het Staatsblad'];
function wetSchema(leeg){
  let o=blTekst(4,16,'Zo komt een wet tot stand',{b:true,s:14});
  BL_WET.forEach((s,i)=>{ const y=28+i*40;
    o+=blVak(30,y,300,30,{f:i===leeg?'#fff7ec':'#fff',st:i===leeg?'#a85400':'#626873'})+blTekst(14,y+20,String(i+1),{b:true,s:13,k:'#a85400'})+blTekst(180,y+20,i===leeg?'?':s,{a:'middle',s:13,b:i===leeg});
    if(i<BL_WET.length-1) o+=blPijl(180,y+30,180,y+40) });
  return blSvg(340,30+BL_WET.length*40,o,'Stappen van een wet, stap '+(leeg+1)+' is een vraagteken') }
const BL_WET_FOUT=[['De burgemeester ondertekent de wet','De burgemeester gaat over de gemeente, niet over landelijke wetten.'],
  ['De rechter keurt de wet goed','De rechter past wetten toe, maar keurt ze niet goed voordat ze er zijn.'],
  ['Alle inwoners stemmen in een referendum','Nederland heeft geen referendum over wetten. Het parlement stemt namens ons.'],
  ['De koning schrijft het wetsvoorstel','De koning schrijft geen wetten. De regering, dus de ministers, doet dat.']];
[1,2,3,4].forEach((leeg,v)=>{ const goed=BL_WET[leeg];
  // keuring 16 (25-12): afleiders zijn echte stappen van een andere plek, dan moet je de volgorde in het schema lezen
  const fout=[leeg-1,leeg+1,leeg+2<BL_WET.length?leeg+2:leeg-2].map(i=>[BL_WET[i],`Die stap is er wel, maar staat op plek ${i+1}${i===leeg-1?', vlak boven het vraagteken':''}. Kijk wat ervoor en erna komt.`]);
  beeldvraag('rijk',v<2?7:8,'Welke stap hoort op de plek van het vraagteken?',goed,fout,
    `Na "${BL_WET[leeg-1]}" komt: ${goed.charAt(0).toLowerCase()+goed.slice(1)}.`,wetSchema(leeg),'machten') });

// ---------- 5. Wie bestuurt de gemeente? (bestuur) ----------
const BL_GEM={inw:'De inwoners',raad:'De gemeenteraad',weth:'De wethouders',burg:'De burgemeester'};
function gemeenteSchema(leeg){
  const tk=(k)=>k===leeg?'?':BL_GEM[k], vk=(k,x,y,w)=>blVak(x,y,w,34,{f:k===leeg?'#fff7ec':'#fff',st:k===leeg?'#a85400':'#626873'})+blTekst(x+w/2,y+22,tk(k),{a:'middle',s:13,b:k===leeg});
  let o=blTekst(4,16,'Wie bestuurt de gemeente?',{b:true,s:14});
  o+=vk('inw',20,28,140)+blPijl(90,62,90,96)+blTekst(98,84,'kiezen',{s:11,k:'#626873'});
  o+=vk('raad',20,98,140)+blPijl(90,132,90,166)+blTekst(98,154,'kiest en controleert het college',{s:11,k:'#626873'});
  o+=blVak(10,168,330,62,{f:'#f4f4f2',st:'#999'})+blTekst(175,224,'samen: college van burgemeester en wethouders',{a:'middle',s:11,k:'#626873'});
  o+=vk('weth',20,174,140)+vk('burg',190,174,140);
  o+=blVak(190,98,140,34,{f:'#fff'})+blTekst(260,120,'De regering',{a:'middle',s:13})+blPijl(260,132,260,172)+blTekst(266,154,'benoemt',{s:11,k:'#626873'});
  return blSvg(350,236,o,'Schema gemeentebestuur. Bovenaan: '+tk('inw')+'. Zij kiezen: '+tk('raad')+'. Die kiest en controleert het college: '+tk('weth')+' en '+tk('burg')+'. '+tk('burg')+' wordt benoemd door de regering. Het vraagteken staat bij een van de vakken.') }
const BL_GEM_FOUT={
  inw:[['De burgemeester','De burgemeester wordt benoemd, niet gekozen. De burgemeester kiest de gemeenteraad ook niet.'],['De Tweede Kamer','De Tweede Kamer kiezen we voor het hele land.'],['De wethouders','De wethouders worden gekozen door de gemeenteraad. Kijk naar de pijl.']],
  raad:[['De Tweede Kamer','De Tweede Kamer gaat over het hele land, niet over de gemeente.'],['De provincie','De provincie staat boven de gemeente en kiest de wethouders niet.'],['De rechter','Een rechter oordeelt over ruzies en misdaden. Een rechter bestuurt de gemeente niet.']],
  weth:[['De ministers','Ministers horen bij de regering van het land, niet bij de gemeente.'],['De inwoners','De inwoners staan bovenaan: zij kiezen de gemeenteraad.'],['De politie','De politie zorgt voor veiligheid. Ze hoort niet bij het college.']],
  burg:[['De koning','De koning doet dat niet alleen. De Kroon (koning en minister) benoemt de burgemeester, na een advies van de gemeenteraad.'],['De wethouder','Wethouders worden door de raad gekozen. Kijk naar de pijl van de regering.'],['De minister-president','De minister-president leidt het land, niet de gemeente.']]};
['inw','raad','weth','burg'].forEach((k,v)=>{
  beeldvraag('bestuur',v<2?4:5,'Wie staat op de plek van het vraagteken?',BL_GEM[k],BL_GEM_FOUT[k],
    {inw:'De inwoners kiezen elke vier jaar de gemeenteraad.',raad:'De gemeenteraad wordt gekozen door de inwoners. De raad kiest en controleert de wethouders.',
     weth:'De gemeenteraad kiest de wethouders. Samen met de burgemeester vormen zij het college.',burg:'De Kroon (koning en minister) benoemt de burgemeester, na een advies van de gemeenteraad. De burgemeester leidt samen met de wethouders de gemeente.'}[k],gemeenteSchema(k),'lagen') });

// ---------- 6. Het Koninkrijk der Nederlanden (rijk) ----------
const BL_LAND=['Nederland','Aruba','Curaçao','Sint Maarten'];
function koninkrijkSchema(leeg){
  let o=blVak(80,6,220,32,{f:'#fff7ec',st:'#a85400'})+blTekst(190,27,'Koninkrijk der Nederlanden',{a:'middle',b:true,s:13});
  BL_LAND.forEach((l,i)=>{ const x=6+i*94; o+=blPijl(190,38,x+43,62)+blVak(x,64,86,32,{f:l===BL_LAND[leeg]?'#fff7ec':'#fff',st:l===BL_LAND[leeg]?'#a85400':'#626873'})+blTekst(x+43,85,i===leeg?'?':l,{a:'middle',s:12,b:i===leeg}) });
  o+=blTekst(190,120,'4 landen',{a:'middle',s:11,k:'#626873'});
  if(leeg!==0) o+=blVak(6,130,180,48,{f:'#f4f4f2',st:'#999'})+blTekst(14,148,'Bijzondere gemeenten',{s:11,b:true})+blTekst(14,166,'Bonaire, Sint-Eustatius, Saba',{s:11})+blPijl(49,96,49,128);
  return blSvg(384,leeg!==0?184:126,o,'Schema Koninkrijk der Nederlanden met vier landen: '+BL_LAND.map((l,i)=>i===leeg?'vraagteken':l).join(', ')+'.'+(leeg!==0?' Onder Nederland: bijzondere gemeenten Bonaire, Sint-Eustatius en Saba.':'')) }
[1,2,3].forEach((leeg,v)=>{ const goed=BL_LAND[leeg];
  beeldvraag('rijk',v<2?5:6,'Welk land hoort op de plek van het vraagteken?',goed,
    // keuring 16 (25-12): afleiders die ook in het schema staan, dan moet je kijken welk land nog ontbreekt
    BL_LAND.filter((l,i)=>i!==leeg).map(l=>[l,`${l} staat al in het schema. Kijk welk land nog ontbreekt.`]).slice(0,2)
      .concat([['Bonaire','Bonaire staat in het schema bij de bijzondere gemeenten. Het is geen land.']]),
    `Het Koninkrijk bestaat uit vier landen: Nederland, Aruba, Curaçao en Sint Maarten.`,koninkrijkSchema(leeg),'lagen') });

// ---------- 7. Zakgeld in een grafiek (geld) ----------
function zakgeldGrafiek(wie,d){
  const max=Math.max(...d.map(x=>x[1])); let o=blTekst(4,16,`Zo gebruikte ${wie} haar zakgeld`,{b:true,s:13});
  d.forEach(([w,n],i)=>{ const x=20+i*80, h=Math.round(96*n/max); o+=`<rect x="${x}" y="${140-h}" width="50" height="${h}" rx="3" fill="#2a5db0"/>`+blTekst(x+25,134-h,'€ '+n,{a:'middle',s:12,b:true})+blTekst(x+25,158,w,{a:'middle',s:12}) });
  o+=`<line x1="10" y1="140" x2="330" y2="140" stroke="#626873"/>`;
  return blSvg(340,166,o,`Grafiek zakgeld van ${wie}: `+d.map(([w,n])=>`${w} ${n} euro`).join(', ')) }
const BL_ZAK=[['Noor',[['snoep',3],['sparen',6],['cadeau',4],['spel',2]]],['Sara',[['snoep',2],['sparen',3],['cadeau',7],['spel',5]]],['Fenna',[['snoep',5],['sparen',8],['cadeau',2],['spel',4]]]];
BL_ZAK.forEach(([wie,d],v)=>{ const s=d.slice().sort((a,b)=>b[1]-a[1]), meest=s[0][0], spaar=d.find(x=>x[0]==='sparen')[1];
  beeldvraag('geld',3+v%2,`Waar gebruikte ${wie} het meeste geld voor?`,meest,
    d.filter(x=>x[0]!==meest).map(([w,n])=>[w,`Voor ${w} is het € ${n}. De hoogste staaf is ${meest}.`]),
    `De hoogste staaf is ${meest}: € ${s[0][1]}.`,zakgeldGrafiek(wie,d));
  const opties=[spaar,spaar+2,spaar-1,spaar*2].map(n=>'€ '+n);
  beeldvraag('geld',3+(v+1)%2,`Hoeveel geld heeft ${wie} gespaard?`,opties[0],
    [[opties[1],`Kijk boven de staaf van sparen. Daar staat € ${spaar}.`],[opties[2],`Dat is een euro te weinig. Bij sparen staat € ${spaar}.`],[opties[3],`Dat is het dubbele. Bij sparen staat € ${spaar}.`]],
    `Boven de staaf van sparen staat € ${spaar}.`,zakgeldGrafiek(wie,d)) });


// ---------- 8. Stemmen in de klas (inspraak, groep 3-5) ----------
// Elk rondje is één kind. De rondjes staan in groepjes van vijf, zodat tellen makkelijker is.
function klasStemming(titel,rij){   // rij: [[keuze, aantal]]
  let o=blTekst(4,18,titel,{b:true,s:15});
  rij.forEach(([k,n],i)=>{ const y=34+i*36;
    o+=blTekst(4,y+18,k,{s:14,b:true});
    for(let j=0;j<n;j++){ const x=110+j*17+Math.floor(j/5)*8; o+=`<circle cx="${x}" cy="${y+13}" r="7" fill="${['#2a5db0','#2e8b4e','#e07b16','#7b4bb0'][i]}"/>` } });
  return blSvg(Math.max(330,130+Math.max(...rij.map(x=>x[1]))*17+40),40+rij.length*36,o,titel+': '+rij.map(([k,n])=>`${k} ${n} rondjes`).join(', ')) }
const BL_KLAS=[
  ['Waar gaat de klas heen?',[['bos',12],['zwembad',7],['dierentuin',5]]],
  ['Welk spel doen we?',[['voetbal',6],['tikkertje',13],['verstoppen',4]]],
  ['Wat eten we bij het feest?',[['fruit',5],['pannenkoek',9],['soep',11]]],
  ['Welk boek lezen we voor?',[['dieren',14],['ridders',6],['heksen',6]]],
  ['Welk lied zingen we?',[['lied 1',8],['lied 2',4],['lied 3',12]]],
  ['Welke kleur krijgt de deur?',[['groen',7],['blauw',15],['geel',3]]]];
BL_KLAS.forEach(([titel,rij],v)=>{
  const fig=klasStemming(titel,rij), som=rij.reduce((a,x)=>a+x[1],0);
  const srt=rij.slice().sort((a,b)=>b[1]-a[1]), [win,nw]=srt[0], [twee,n2]=srt[1];
  // groep 3: welke keuze wint?
  beeldvraag('inspraak',1,'Wat kiest de klas?',win,
    srt.slice(1).map(([k])=>[k,`Bij ${k} staan minder rondjes.`]).concat([['dat weet je niet','Tel de rondjes. Dan weet je het.']]),
    `Bij ${win} staan de meeste rondjes.`,fig,'meerderheid');
  // groep 4: tellen
  const tel=[n2+1,n2-1,srt[2][1]===n2?nw:srt[2][1]].filter(x=>x!==n2);
  beeldvraag('inspraak',2,`Hoeveel kinderen kiezen ${twee}?`,String(n2),
    [[String(tel[0]),'Dat is één te veel. Tel nog eens.'],[String(tel[1]),'Dat is één te weinig. Tel nog eens.'],
     [String(tel[2]),'Dat zijn de rondjes van een andere rij.']],
    `Bij ${twee} staan ${n2} rondjes. Dat zijn ${n2} kinderen.`,fig);
  // groep 5: meer dan de helft?
  // keuring 16 (25-12): geen getallen in de vraag of de keuzes; je moet zelf alle rondjes tellen
  const half=som/2, hs=String(half).replace('.',','), uitk=nw>half?0:nw===half?1:2, OPT=['Ja, meer dan de helft','Nee, precies de helft','Nee, minder dan de helft'];
  beeldvraag('inspraak',3,`Kiest meer dan de helft van de klas voor ${win}?`,OPT[uitk],
    OPT.filter((x,i)=>i!==uitk).map(x=>[x,`Tel alle rondjes: de klas heeft ${som} kinderen. De helft is ${hs}. ${Cap(win)} heeft ${nw} stemmen.`])
      .concat([[uitk===0?'Nee, dan moet iedereen het kiezen':'Ja, want het zijn de meeste rondjes',uitk===0?'Meer dan de helft is genoeg. Iedereen hoeft niet.':'De meeste is niet altijd meer dan de helft.']]),
    `De klas heeft ${som} kinderen. De helft is ${hs}. ${Cap(win)} heeft ${nw} stemmen.`,fig,'meerderheid');
});

// ---------- 9. Afval in de klas (duurzaam, groep 5-6) ----------
function staafjes(titel,eenheid,rij,kl){   // liggende staven met getal erachter
  const max=Math.max(...rij.map(x=>x[1])); let o=blTekst(4,18,titel,{b:true,s:14});
  rij.forEach(([k,n],i)=>{ const y=32+i*30, w=Math.round(190*n/max);
    o+=blTekst(4,y+15,k,{s:13})+`<rect x="128" y="${y}" width="${w}" height="20" rx="3" fill="${kl||'#2e8b4e'}"/>`+blTekst(128+w+6,y+15,`${n}${eenheid==='%'?'':' '}${eenheid}`,{s:12,b:true}) });
  return blSvg(400,38+rij.length*30,o,titel+': '+rij.map(([k,n])=>`${k} ${n} ${eenheid}`).join(', ')) }
const BL_AFVAL=[[['papier',6],['plastic',3],['groente en fruit',4],['restafval',2]],[['papier',4],['plastic',5],['groente en fruit',2],['restafval',3]],
  [['papier',3],['plastic',2],['groente en fruit',6],['restafval',4]],[['papier',7],['plastic',4],['groente en fruit',3],['restafval',5]],
  [['papier',2],['plastic',6],['groente en fruit',5],['restafval',3]],[['papier',5],['plastic',3],['groente en fruit',2],['restafval',6]]];
// keuring 16 (25-12): per grafiek één vraag, gekoppeld aan een afspraak van de klas (niet alleen aflezen)
const BL_AFSPRAAK={papier:'Papier aan twee kanten gebruiken',plastic:'Een eigen drinkbeker meenemen','groente en fruit':'Alleen fruit meenemen dat je opeet',restafval:'Afval beter scheiden in de juiste bak'};
BL_AFVAL.forEach((rij,v)=>{ const fig=staafjes('Afval in onze klas in één week','zakken',rij);
  const srt=rij.slice().sort((a,b)=>b[1]-a[1]), [hoog,nh]=srt[0];
  beeldvraag('duurzaam',3+v%2,'De klas wil minder afval. Welke afspraak helpt bij de grootste stapel?',BL_AFSPRAAK[hoog],
    srt.slice(1).map(([k,n])=>[BL_AFSPRAAK[k],`Die afspraak helpt bij ${k}. Daarvan zijn maar ${n} zakken.`]),
    `De langste staaf is ${hoog}: ${nh} zakken. Daar helpt deze afspraak het meest.`,fig,'aflezen');
});

// ---------- 10. Een kassabon (geld, groep 4-6) ----------
function kassabon(reg){   // reg: [[ding, euro]]
  const tot=reg.reduce((a,x)=>a+x[1],0); let o=blVak(1,1,238,52+reg.length*26,{r:2,st:'#999'})+blTekst(120,22,'Winkel De Hoek',{a:'middle',b:true,s:14});
  reg.forEach(([d,e],i)=>{ const y=46+i*26; o+=blTekst(14,y,d,{s:13})+blTekst(224,y,`€ ${e}`,{s:13,a:'end'}) });
  return blSvg(240,54+reg.length*26,o,'Kassabon: '+reg.map(([d,e])=>`${d} ${e} euro`).join(', ')) }
const BL_BON=[[['brood',3],['appels',4],['melk',2]],[['schrift',2],['pen',1],['stiften',5]],[['kaas',6],['brood',3],['eieren',2]],
  [['stickers',2],['boek',7],['pen',1]],[['bananen',2],['yoghurt',3],['koekjes',4]],[['bal',8],['fluitje',2],['pet',5]]];
BL_BON.forEach((reg,v)=>{ const fig=kassabon(reg), tot=reg.reduce((a,x)=>a+x[1],0);
  const srt=reg.slice().sort((a,b)=>b[1]-a[1]);
  beeldvraag('geld',2,'Wat is het duurst?',srt[0][0],
    srt.slice(1).map(([d,e])=>[d,`${d} kost € ${e}. Dat is minder.`]).concat([['alles kost evenveel','Kijk naar de prijzen. Die zijn niet gelijk.']]),
    `${Cap(srt[0][0])} kost € ${srt[0][1]}. Dat is het meest.`,fig,'geld');
  beeldvraag('geld',3,'Hoeveel kost alles samen?',`€ ${tot}`,
    [[srt[0][1],'Dat is alleen het duurste ding.'],[tot-1,'Dat is één euro te weinig. Tel nog eens.'],[tot+2,'Dat is te veel. Tel alleen de prijzen op.'],[tot+1,'Dat is één euro te veel. Tel nog eens.']]
      .filter((x,i,a)=>x[0]!==tot&&a.findIndex(y=>y[0]===x[0])===i).slice(0,3).map(([n,u])=>[`€ ${n}`,u]),
    `${reg.map(x=>x[1]).join(' + ')} = ${tot} euro.`,fig,'geld');
  const t=20-tot;
  beeldvraag('geld',4,'Je betaalt alles met € 20. Hoeveel krijg je terug?',`€ ${t}`,
    // keuring 16 (25-12): afleiders nooit gelijk aan het goede antwoord of aan elkaar
    [[tot,'Dat is wat je betaalt. Je krijgt terug wat over is.'],[t+1,`Dat is te veel. 20 - ${tot} = ${t}.`],[t-1,`Dat is te weinig. 20 - ${tot} = ${t}.`],[t+2,`Dat is te veel. 20 - ${tot} = ${t}.`],[t-2,`Dat is te weinig. 20 - ${tot} = ${t}.`]]
      .filter((x,i,a)=>x[0]!==t&&x[0]>0&&a.findIndex(y=>y[0]===x[0])===i).slice(0,3).map(([n,u])=>[`€ ${n}`,u]),
    `Alles kost € ${tot}. 20 - ${tot} = ${t} euro terug.`,fig,'geld');
});

// ---------- 11. Waar geeft de gemeente geld aan? (bestuur, verzorgingsstaat) ----------
const BL_BEGR=[[['Zorg en jeugd',38],['Onderwijs',22],['Wegen en groen',17],['Afval',9],['Sport en cultuur',12]],
  [['Zorg en jeugd',31],['Onderwijs',26],['Wegen en groen',24],['Afval',8],['Sport en cultuur',11]],
  [['Zorg en jeugd',42],['Onderwijs',18],['Wegen en groen',14],['Afval',10],['Sport en cultuur',16]],
  [['Zorg en jeugd',35],['Onderwijs',21],['Wegen en groen',19],['Afval',12],['Sport en cultuur',7]],
  [['Zorg en jeugd',29],['Onderwijs',24],['Wegen en groen',20],['Afval',11],['Sport en cultuur',16]],
  [['Zorg en jeugd',40],['Onderwijs',17],['Wegen en groen',15],['Afval',13],['Sport en cultuur',9]]];
BL_BEGR.forEach((rij,v)=>{ const fig=staafjes('Uitgaven van de verzonnen gemeente Lindewijk','miljoen',rij,'#2a5db0');
  const srt=rij.slice().sort((a,b)=>b[1]-a[1]), id=v<3?'bestuur':'verzorgingsstaat', niv=v<3?6:7;
  // welke post is kleiner dan sport en cultuur, of groter?
  const sp=rij[4][1], kl=rij.filter(x=>x[1]<sp&&x[0]!=='Sport en cultuur'), gr=rij.filter(x=>x[1]>sp);
  if(kl.length===1) beeldvraag(id,niv,'Aan welke post geeft Lindewijk minder uit dan aan sport en cultuur?',kl[0][0],
    gr.slice(-3).map(([k,n])=>[k,`Aan ${k.toLowerCase()} gaat ${n} miljoen. Dat is meer dan ${sp} miljoen.`]),
    `${kl[0][0]} krijgt ${kl[0][1]} miljoen. Sport en cultuur krijgt ${sp} miljoen.`,fig);
  else beeldvraag(id,niv,'Aan welke post geeft Lindewijk het meest uit, na zorg en jeugd?',srt[1][0],
    srt.slice(2,5).map(([k,n])=>[k,`Aan ${k.toLowerCase()} gaat ${n} miljoen. Dat is minder dan ${srt[1][1]} miljoen.`]),
    `Na zorg en jeugd is de langste staaf ${srt[1][0].toLowerCase()}: ${srt[1][1]} miljoen.`,fig);
  const s=rij[0][1]+rij[1][1];
  beeldvraag(id,niv+1,'Hoeveel geeft Lindewijk samen uit aan zorg en jeugd en onderwijs?',`${s} miljoen euro`,
    [[`${rij[0][1]} miljoen euro`,'Dat is alleen zorg en jeugd. Tel onderwijs erbij.'],[`${s+rij[2][1]} miljoen euro`,'Je telde wegen en groen ook mee.'],
     [`${s-10} miljoen euro`,`Reken nog eens: ${rij[0][1]} + ${rij[1][1]} = ${s}.`]],
    `${rij[0][1]} + ${rij[1][1]} = ${s} miljoen euro.`,fig);
});

// ---------- 12. Opkomst bij verkiezingen (verkiezingen, klas 1-3) ----------
// opkomst = welk deel van de mensen die mogen stemmen, ook echt gaat stemmen
const BL_OPK=[[['Lindewijk',62],['Bergdam',47],['Oosterveen',55],['Hofstede',71]],[['Lindewijk',58],['Bergdam',66],['Oosterveen',44],['Hofstede',52]],
  [['Lindewijk',41],['Bergdam',57],['Oosterveen',63],['Hofstede',54]],[['Lindewijk',69],['Bergdam',53],['Oosterveen',59],['Hofstede',48]],
  [['Lindewijk',56],['Bergdam',49],['Oosterveen',72],['Hofstede',61]],[['Lindewijk',51],['Bergdam',64],['Oosterveen',68],['Hofstede',46]]];
BL_OPK.forEach((rij,v)=>{ const fig=staafjes('Opkomst bij de gemeenteraadsverkiezingen','%',rij,'#7b4bb0');
  const laag=rij.find(x=>x[1]<50);
  beeldvraag('verkiezingen',7+v%2,'In welke gemeente ging minder dan de helft van de kiezers stemmen?',laag[0],
    rij.filter(x=>x!==laag).map(([g,n])=>[g,`In ${g} was de opkomst ${n}%. Dat is meer dan de helft.`]),
    `In ${laag[0]} was de opkomst ${laag[1]}%. De helft is 50%.`,fig);
  const [g,n]=rij[(v+2)%4];
  // keuring 16 (25-12): het getal staat niet in de vraag; je leest de opkomst af en rekent 100 min de opkomst
  const ander=rij[(v+3)%4][1];
  beeldvraag('verkiezingen',8+v%2,`Hoeveel van elke 100 kiezers in ${g} stemden niet?`,`${100-n}`,
    [[n,`Dat is de opkomst: zoveel gingen wel stemmen. Niet gestemd: 100 - ${n} = ${100-n}.`],
     [100-ander,`Dat hoort bij een andere gemeente. In ${g} was de opkomst ${n}%.`],
     [100-n+10,`Reken nog eens: 100 - ${n} = ${100-n}.`],[100-n-10,`Reken nog eens: 100 - ${n} = ${100-n}.`]]
      .filter((x,i,a)=>x[0]!==100-n&&a.findIndex(y=>y[0]===x[0])===i).slice(0,3).map(([k,u])=>[String(k),u]),
    `In ${g} was de opkomst ${n}%. Dus ${n} van elke 100 kiezers stemden, en 100 - ${n} = ${100-n} niet.`,fig,'aflezen');
});

// ---------- 13. Meer zetelverdelingen: de oppositie (rijk, klas 3-4) ----------
BL_ZETELS.push(
  [['Paars',44],['Oranje',38],['Rood',26],['Geel',19],['Blauw',15],['Groen',8]],
  [['Rood',52],['Geel',29],['Groen',25],['Paars',21],['Blauw',14],['Oranje',9]],
  [['Oranje',40],['Blauw',35],['Paars',30],['Rood',23],['Groen',13],['Geel',9]],
  [['Blauw',46],['Geel',33],['Oranje',28],['Rood',22],['Paars',12],['Groen',9]]);
BL_ZETELS.forEach((z,v)=>{
  const co=[z[0],z[2],z[3]], s=co.reduce((a,x)=>a+x[1],0), op=150-s, groot=z[1];
  beeldvraag('rijk',9+v%2,`De partijen ${co.map(x=>x[0]).join(', ')} vormen samen de regering. Hoeveel zetels heeft de oppositie?`,`${op} zetels`,
    [[`${s} zetels`,'Dat zijn de zetels van de regeringspartijen. De oppositie is de rest.'],
     [`${groot[1]} zetels`,`Dat is alleen partij ${groot[0]}. Tel alle partijen buiten de regering.`],
     [`${op===74?75:74} zetels`,`Reken nog eens: 150 - ${s} = ${op}.`]],
    `De regering heeft ${co.map(x=>x[1]).join(' + ')} = ${s} zetels. De oppositie heeft 150 - ${s} = ${op} zetels.`,zetelgrafiek(z),'meerderheid');
  // keuring 16 (25-12): de extra zetelverdelingen krijgen geen eigen meerderheidsvraag meer (bijna-dubbel met de eerste vier)
});
