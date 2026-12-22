// Burgerschap op Niveau © 2026 Op Niveau. Rang van het goede antwoord (keuring 16, grote ronde 22-12).
// Bij de eigen vragen niveau 11-12 uit de grote ronde mag het goede antwoord in hooguit 50% van de vragen bij de twee
// langste keuzes horen. Anders werkt "kies de langste" of "streep de kortste keuzes weg". Gelijke lengte telt niet als langer.
// Oudere bestanden worden alleen gemeten (INFO), tot ze in een eigen ronde zijn nagekeken.
// Gebruik: node tools/rangcheck.js   (exitcode 1 als een bewaakt bestand boven de grens komt)
const fs=require('fs'),path=require('path');
const MAX=0.5, BEWAAKT=['b8i-bovenbouw1.js','b8j-bovenbouw2.js'], INFO=['b8b-bovenbouw.js'];
const dir=path.join(__dirname,'..','src','inhoud'); let fout=0;
function meet(f){
  const s=fs.readFileSync(path.join(dir,f),'utf8'); let n=0,top2=0; const rang=[0,0,0,0,0];
  for(const m of s.matchAll(/vragen\('\w+',\s*`([\s\S]*?)`\);/g)) for(const r of m[1].split('\n')){
    const d=r.split(' | ').map(x=>x.trim()); if(d.length<6||!/^\d+$/.test(d[0])) continue;
    const g=d[2].length, f=d.slice(3,-1).map(x=>x.split('§')[0].trim().length); if(f.length<3) continue;
    const k=f.filter(x=>x>=g).length; n++; rang[Math.min(k,4)]++; if(k<2) top2++ }
  return {n,top2,d:n?top2/n:0,rang};
}
const tot={n:0,top2:0};
for(const f of BEWAAKT.concat(INFO)){ const r=meet(f), pct=Math.round(100*r.d);
  if(BEWAAKT.includes(f)){ tot.n+=r.n; tot.top2+=r.top2 }
  console.log((INFO.includes(f)?'  info ':'  ')+f+': '+r.top2+' van '+r.n+' bij de twee langste ('+pct+'%), rang 1-4: '+r.rang.slice(0,4).join('/')) }
const d=tot.n?tot.top2/tot.n:0;
if(d>MAX){ fout++; console.log('✗ rang goed antwoord: '+Math.round(100*d)+'% bij de twee langste keuzes (max '+Math.round(100*MAX)+'%)') }
console.log('rangcheck: '+tot.top2+' van '+tot.n+' bij de twee langste ('+Math.round(100*d)+'%), grens '+Math.round(100*MAX)+'%');
process.exit(fout?1:0);
