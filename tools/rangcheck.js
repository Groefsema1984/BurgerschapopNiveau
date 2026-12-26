// Burgerschap op Niveau © 2026 Op Niveau. Rang van het goede antwoord (keuring 16, grote ronde 22-12).
// Bij de eigen vragen niveau 11-12 (b8b, b8i, b8j) mag het goede antwoord in hooguit 50% van de vragen bij de twee
// langste keuzes horen. Anders werkt "kies de langste" of "streep de kortste keuzes weg". Gelijke lengte telt niet als langer.
// Sinds keuring 16 (PR 87, 23-12) ook per rang: geen rang (langste, tweede, derde, kortste) boven 40%,
// zodat ook "kies de op een na kortste" niet werkt. Een zelftest controleert vooraf dat de check zo'n ophoping vangt.
// INFO: bestanden die alleen gemeten worden (nu geen; b8b is sinds 23-12 bewaakt, b8n sinds 25-12).
// Gebruik: node tools/rangcheck.js   (exitcode 1 als een bewaakt bestand boven de grens komt)
const fs=require('fs'),path=require('path');
<<<<<<< HEAD
const MAX=0.5, MAX_RANG=0.4, BEWAAKT=['b8b-bovenbouw.js','b8i-bovenbouw1.js','b8j-bovenbouw2.js','b8m-vraagstukken.js','b8n-beeld.js','b8o-argumenten.js','b8q-beeld-extra.js'], INFO=[];
// minimaal aantal vragen per bewaakt bestand: leest de check er minder, dan is de opmaak veranderd en faalt hij
const MIN_N={'b8n-beeld.js':110,'b8q-beeld-extra.js':30,'b8b-bovenbouw.js':80,'b8i-bovenbouw1.js':70,'b8j-bovenbouw2.js':90,'b8m-vraagstukken.js':44,'b8o-argumenten.js':40};
=======
<<<<<<< HEAD
const MAX=0.5, MAX_RANG=0.4, BEWAAKT=['b8b-bovenbouw.js','b8i-bovenbouw1.js','b8j-bovenbouw2.js','b8m-vraagstukken.js','b8n-beeld.js','b8o-argumenten.js'], INFO=[];
// minimaal aantal vragen per bewaakt bestand: leest de check er minder, dan is de opmaak veranderd en faalt hij
const MIN_N={'b8n-beeld.js':110,'b8b-bovenbouw.js':80,'b8i-bovenbouw1.js':70,'b8j-bovenbouw2.js':90,'b8m-vraagstukken.js':44,'b8o-argumenten.js':40};
=======
const MAX=0.5, MAX_RANG=0.4, BEWAAKT=['b8b-bovenbouw.js','b8i-bovenbouw1.js','b8j-bovenbouw2.js','b8m-vraagstukken.js','b8n-beeld.js'], INFO=[];
// minimaal aantal vragen per bewaakt bestand: leest de check er minder, dan is de opmaak veranderd en faalt hij
const MIN_N={'b8n-beeld.js':110,'b8b-bovenbouw.js':80,'b8i-bovenbouw1.js':70,'b8j-bovenbouw2.js':90,'b8m-vraagstukken.js':44};
>>>>>>> origin/claude/project-thread-d6aq73
>>>>>>> werk-arg
const dir=path.join(__dirname,'..','src','inhoud'); let fout=0;
function meet(f){ const s=fs.readFileSync(path.join(dir,f),'utf8'); return /beeldvraag\(/.test(s)?meetBeeld(s):meetTekst(s) }
// Vragen bij een plaatje (b8n) worden in code gemaakt: draai het bestand met een nep-TH en meet de vragen die het maakt.
// Keuzes van gelijke lengte (namen, getallen) geven geen lengtecue: het goede antwoord telt dan voor een even deel mee
// in elke rang die het met die keuzes deelt (keuring 16, 25-12, H9).
function meetBeeld(s){ const vm=require('vm'), uit=[];
  const TH=new Proxy({},{get:(o,k)=>o[k]||(o[k]={vragen:{push:q=>uit.push(q)}})}), ctx={TH,console,Math};
  const box=new Proxy(ctx,{has:()=>true,get:(o,k)=>k in o?o[k]:k===Symbol.unscopables?undefined:globalThis[k]!==undefined?globalThis[k]:()=>''});
  // een aanvulling (b8q) gebruikt de helpers van b8n: die eerst draaien en alleen de vragen van het bestand zelf meten
  const basis=/function beeldvraag/.test(s)?'':fs.readFileSync(path.join(dir,'b8n-beeld.js'),'utf8')+'\n;__b.__start=__uit.length;\n';
  vm.createContext(ctx); ctx.__b=box; ctx.__uit=uit; vm.runInContext('with(__b){'+basis+s+'}',ctx); if(basis) uit.splice(0,ctx.__start);
  let n=0,top2=0,kort=0; const rang=[0,0,0,0,0];
  for(const q of uit){ const g=String(q.goed).length, f=q.fout.map(x=>String(x).length); if(f.length<3) continue; n++;
    const langer=f.filter(x=>x>g).length, gelijk=f.filter(x=>x===g).length;
    for(let j=0;j<=gelijk;j++){ rang[Math.min(langer+j,4)]+=1/(gelijk+1); if(langer+j<2) top2+=1/(gelijk+1) }
    if(langer===f.length) kort++ }
  return {n,top2:Math.round(top2),kort,d:n?top2/n:0,rang:rang.map(x=>Math.round(x)),blok:1,blokken:1} }
function meetTekst(s){
  let n=0,top2=0,kort=0,blok=0; const rang=[0,0,0,0,0];
  for(const m of s.matchAll(/(?:vragen|situaties)\('\w+',\s*`([\s\S]*?)`\s*\);/g)){ blok++; for(const r of m[1].split('\n')){
    const d=r.split(' | ').map(x=>x.trim()); if(d.length<6||!/^\d+$/.test(d[0])) continue;
    const g=d[2].length, f=d.slice(3,-1).map(x=>x.split('§')[0].trim().length); if(f.length<3) continue;
    const k=f.filter(x=>x>=g).length; n++; rang[Math.min(k,4)]++; if(k<2) top2++; if(f.every(x=>x>g)) kort++ } }
  const blokken=(s.match(/(?:vragen|situaties)\('/g)||[]).length;
  return {n,top2,kort,d:n?top2/n:0,rang,blok,blokken};
}
function rangFouten(r){ const uit=[]; for(let i=0;i<4;i++) if(r.n&&r.rang[i]/r.n>MAX_RANG) uit.push(i+1); return uit }
// zelftest: 10 vragen waarvan het goede antwoord steeds de op een na kortste keuze is -> rang 3 = 100% moet falen
{ const rij=i=>i+' | Vraag '+i+'? | goed12 | fout123456789 | fout1234567 | f | uitleg';
  const nep="vragen('x',`\n"+[1,2,3,4,5,6,7,8,9,10].map(rij).join('\n')+"\n`);";
  const r=meetTekst(nep), rf=rangFouten(r);
  if(r.n!==10||rf.join()!=='3'){ console.log('✗ zelftest rangcheck: ophoping in rang 3 niet gevangen ('+r.rang.slice(0,4).join('/')+')'); process.exit(1) } }
const tot={n:0,top2:0};
for(const f of BEWAAKT.concat(INFO)){ const r=meet(f), pct=Math.round(100*r.d);
  console.log((INFO.includes(f)?'  info ':'  ')+f+': '+r.top2+' van '+r.n+' bij de twee langste ('+pct+'%), rang 1-4: '+r.rang.slice(0,4).join('/')+', echt de kortste: '+r.kort+' ('+Math.round(100*r.kort/(r.n||1))+'%)');
  if(!BEWAAKT.includes(f)) continue;
  tot.n+=r.n; tot.top2+=r.top2;
  if(r.d>MAX){ fout++; console.log('✗ '+f+': goed antwoord in '+pct+'% bij de twee langste keuzes (max '+Math.round(100*MAX)+'%)') }
  for(const i of rangFouten(r)){ fout++; console.log('✗ '+f+': goed antwoord in '+Math.round(100*r.rang[i-1]/r.n)+'% van de vragen op lengterang '+i+' (max '+Math.round(100*MAX_RANG)+'% per rang)') }
  if(r.n<MIN_N[f]||r.blok!==r.blokken){ fout++; console.log('✗ '+f+': maar '+r.n+' vragen gelezen ('+r.blok+' van '+r.blokken+' blokken, minimaal '+MIN_N[f]+' vragen). Is de opmaak veranderd?') } }
const d=tot.n?tot.top2/tot.n:0;
console.log('rangcheck: per bestand hoogstens '+Math.round(100*MAX)+'% bij de twee langste en '+Math.round(100*MAX_RANG)+'% per rang; samen '+tot.top2+' van '+tot.n+' ('+Math.round(100*d)+'%)');
process.exit(fout?1:0);
