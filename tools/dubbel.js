// Kopie van onderwijskwaliteit/ronde/dubbel.js (thread 16), met --max voor de CI: faalt bij meer bijna-dubbele paren dan de grens.
// Bijna-dubbele vragen per vak (thread 8, ronde 8). Leest LDS + maakItem in de browser, net als scr.js.
// Gebruik: node dubbel.js <url-van-de-app> [aantal-items-per-leerdoel=40] [max-regels=60]
// Vergelijkt unieke vraagteksten van VERSCHILLENDE leerdoelen in hetzelfde domein, op niveau gelijk of één verschil.
// Zelfde vorm (meerkeuze/meerkeuze, open/open): verdacht als de vragen veel dezelfde woorden hebben (Jaccard ≥ 0,75), of
// als het antwoord gelijk is en de woorden half overlappen (≥ 0,4). Meerkeuze tegen open: verdacht bij gelijk antwoord en
// ≥ 0,5 overlap (dan vraagt de open vraag hetzelfde feit met dezelfde aanwijzing; vraag het vanuit een andere kant).
// Sjabloonvragen die alleen in getallen verschillen (rekenen) en precies dezelfde vraag in een buurleerdoel (gedeelde
// pool) tellen niet mee, en ook geen paren rekensommen met een getal als antwoord. Tegenstellingen (slagader/ader,
// wel/NIET) komen ook boven: die keur je met de hand goed. Uitkomst: aantal paren + de eerste regels.
const {chromium}=require('playwright');
(async()=>{const url=process.argv[2], N=+(process.argv[3]||40), MAX=+(process.argv[4]||60);
if(!url){console.log('gebruik: node dubbel.js <url> [items-per-leerdoel] [max-regels]');process.exit(1)}
const b=await chromium.launch();const p=await b.newPage();
await p.route(/supabase|google|unsplash|githack|op-niveau\.nl\/api/,r=>r.abort());
await p.goto(url);await p.waitForTimeout(1500);
const r=await p.evaluate((N)=>{
 const txt=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/\{[^}]*\}/g,' ').replace(/\s+/g,' ').trim();
 const STOP=new Set('welke welk wat hoe heet heten waarom waar wanneer zijn het een de van in op met door voor naar als bij dat die dit deze is wordt worden je jij jouw ze zij hij er ook niet maar wel en of om uit aan tot dan nog meer veel kan kun moet zo the and you your what which how why who are is'.split(' '));
 const woorden=t=>new Set(t.toLowerCase().replace(/[^a-zà-ÿ ]/g,' ').split(/\s+/).filter(x=>x.length>=3&&!STOP.has(x)));
 const norm=t=>txt(t).toLowerCase().replace(/^(de|het|een|the|a|an) /,'').replace(/[.!]$/,'').trim();
 const alle=[], gezien=new Set();
 for(const ld of LDS){ if(ld.oefen&&ld.vorm==='opdracht')continue;
  const dom=ld.dom||ld.domein||String(ld.id).split(/[-_.]/)[0];
  for(let i=0;i<N;i++){let it;try{it=maakItem(ld.id,{seed:900+i*7919,trede:i%5})}catch(e){continue}
   const q=txt(typeof vraagTekstVan==='function'?vraagTekstVan(it):it.vraag); if(!q)continue;
   const goed=it.opties?(it.opties.find(o=>o.goed)||{}).t:(Array.isArray(it.antw)?it.antw[0]:it.antw);
   const v=it.opties?'mc':'open', k=ld.id+'|'+v+'|'+q; if(gezien.has(k))continue; gezien.add(k);
   alle.push({ld:ld.id,dom,niv:+ld.niv||0,v,q,a:norm(goed),w:woorden(q),sj:q.replace(/\d+([.,]\d+)?/g,'#')});}}
 // omgekeerde index per woord, zodat we niet alle paren hoeven te vergelijken
 const idx=new Map(); alle.forEach((x,i)=>{for(const w of x.w){if(!idx.has(w))idx.set(w,[]);idx.get(w).push(i)}});
 const uit=[], paar=new Set();
 alle.forEach((a,i)=>{const tel=new Map();
  for(const w of a.w)for(const j of idx.get(w)){if(j<=i)continue;tel.set(j,(tel.get(j)||0)+1)}
  for(const [j,s] of tel){const c=alle[j];
   if(a.ld===c.ld||a.dom!==c.dom||Math.abs(a.niv-c.niv)>1)continue;
   // Burgerschap: begrippen-leerdoelen (.Nb kiezen/koppelen, .Nw zelf invullen) van hetzelfde thema oefenen bewust dezelfde begrippen in een andere vorm
   if(/\.\d+[bw]$/.test(a.ld)&&/\.\d+[bw]$/.test(c.ld)&&a.ld.split('.')[0]===c.ld.split('.')[0])continue;
   const kruis=a.v!==c.v; // meerkeuze tegen open: alleen bij gelijk antwoord en ≥ 0,5 overlap
   if(a.q===c.q||a.sj===c.sj)continue; // gedeelde pool (zelfde vraag in buurleerdoel) of sjabloon met andere getallen
   if(/\d/.test(a.q)&&/\d/.test(c.q)&&s===a.w.size&&s===c.w.size)continue; // zelfde rekensjabloon, andere getallen
   const jac=s/Math.max(1,a.w.size+c.w.size-s);
   const zelf=a.a&&c.a&&(a.a===c.a||(a.a.includes(c.a)&&c.a.length>3)||(c.a.includes(a.a)&&a.a.length>3));
   if(kruis?!(zelf&&jac>=.5):!((zelf&&jac>=.4)||jac>=.75))continue;
   if(/^[\d.,\s]+\S{0,6}$/.test(a.a)&&/^[\d.,\s]+\S{0,6}$/.test(c.a))continue; // twee rekensommen met een getal als antwoord
   const k=[a.sj,c.sj].sort().join('⇔'); if(paar.has(k))continue; paar.add(k);
   uit.push({jac,t:`${a.v}${kruis?'/'+c.v:''} ${a.dom} niv ${a.niv}/${c.niv} (${jac.toFixed(2)}) ${a.ld}: "${a.q.slice(0,90)}" → ${a.a.slice(0,40)}  |  ${c.ld}: "${c.q.slice(0,90)}" → ${c.a.slice(0,40)}`});}});
 uit.sort((x,y)=>y.jac-x.jac);
 return {n:alle.length,lds:LDS.length,paren:uit.length,regels:uit.map(x=>x.t)}},N);
console.log(`dubbel: ${r.lds} leerdoelen, ${r.n} unieke vragen bekeken, ${r.paren} bijna-dubbele paren (zelfde domein, niveau ±1, ander leerdoel)`);
r.regels.slice(0,MAX).forEach(x=>console.log('  '+x));if(r.paren>MAX)console.log(`  ... en nog ${r.paren-MAX}`);
await b.close(); const mi=process.argv.indexOf('--max'); if(mi>0&&r.paren>+process.argv[mi+1]){console.log(`✗ meer dan ${process.argv[mi+1]} bijna-dubbele paren`);process.exit(1)} })();
