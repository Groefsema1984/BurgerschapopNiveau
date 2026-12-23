// Burgerschap op Niveau © 2026 Op Niveau. Rang van het goede antwoord (keuring 16, grote ronde 22-12).
// Bij de eigen vragen niveau 11-12 (b8b, b8i, b8j) mag het goede antwoord in hooguit 50% van de vragen bij de twee
// langste keuzes horen. Anders werkt "kies de langste" of "streep de kortste keuzes weg". Gelijke lengte telt niet als langer.
// INFO: bestanden die alleen gemeten worden (nu geen; b8b is sinds 23-12 bewaakt).
// Gebruik: node tools/rangcheck.js   (exitcode 1 als een bewaakt bestand boven de grens komt)
const fs=require('fs'),path=require('path');
const MAX=0.5, BEWAAKT=['b8b-bovenbouw.js','b8i-bovenbouw1.js','b8j-bovenbouw2.js'], INFO=[];
// minimaal aantal vragen per bewaakt bestand: leest de check er minder, dan is de opmaak veranderd en faalt hij
const MIN_N={'b8b-bovenbouw.js':80,'b8i-bovenbouw1.js':70,'b8j-bovenbouw2.js':90};
const dir=path.join(__dirname,'..','src','inhoud'); let fout=0;
function meet(f){
  const s=fs.readFileSync(path.join(dir,f),'utf8'); let n=0,top2=0,kort=0,blok=0; const rang=[0,0,0,0,0];
  for(const m of s.matchAll(/vragen\('\w+',\s*`([\s\S]*?)`\s*\);/g)){ blok++; for(const r of m[1].split('\n')){
    const d=r.split(' | ').map(x=>x.trim()); if(d.length<6||!/^\d+$/.test(d[0])) continue;
    const g=d[2].length, f=d.slice(3,-1).map(x=>x.split('§')[0].trim().length); if(f.length<3) continue;
    const k=f.filter(x=>x>=g).length; n++; rang[Math.min(k,4)]++; if(k<2) top2++; if(f.every(x=>x>g)) kort++ } }
  const blokken=(s.match(/vragen\('/g)||[]).length;
  return {n,top2,kort,d:n?top2/n:0,rang,blok,blokken};
}
const tot={n:0,top2:0};
for(const f of BEWAAKT.concat(INFO)){ const r=meet(f), pct=Math.round(100*r.d);
  console.log((INFO.includes(f)?'  info ':'  ')+f+': '+r.top2+' van '+r.n+' bij de twee langste ('+pct+'%), rang 1-4: '+r.rang.slice(0,4).join('/')+', echt de kortste: '+r.kort+' ('+Math.round(100*r.kort/(r.n||1))+'%)');
  if(!BEWAAKT.includes(f)) continue;
  tot.n+=r.n; tot.top2+=r.top2;
  if(r.d>MAX){ fout++; console.log('✗ '+f+': goed antwoord in '+pct+'% bij de twee langste keuzes (max '+Math.round(100*MAX)+'%)') }
  if(r.n<MIN_N[f]||r.blok!==r.blokken){ fout++; console.log('✗ '+f+': maar '+r.n+' vragen gelezen ('+r.blok+' van '+r.blokken+' blokken, minimaal '+MIN_N[f]+' vragen). Is de opmaak veranderd?') } }
const d=tot.n?tot.top2/tot.n:0;
console.log('rangcheck: per bestand hoogstens '+Math.round(100*MAX)+'%; samen '+tot.top2+' van '+tot.n+' ('+Math.round(100*d)+'%)');
process.exit(fout?1:0);
