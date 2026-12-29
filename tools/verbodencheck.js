// © 2026 Op Niveau. Vaste regel van Sander (7-12): het woord "hangen" en zijn familie (hangt, hing, opgehangen,
// afhangen, samenhangen, aanhangers ...) komt nergens voor. Toegestaan: het taalbegrip "samenhang" en
// "samenhangend" (keuze Sander 14-12). Draai: node tools/verbodencheck.js  (exit 1 bij een melding)
const fs=require('fs'), path=require('path');
const ROOT=path.join(__dirname,'..');
const MAPPEN=['src','begrippen','kerndoelen'];
const TOEGESTAAN=/^(on)?samenhang(end|ende)?$|change|whanganui|^shanghai$/;
const VERBODEN=/hang|^hing(en)?$|^gehongen$/;
let n=0;
function loop(d){ for(const f of fs.readdirSync(d,{withFileTypes:true})){ const p=path.join(d,f.name);
  if(f.isDirectory()){ loop(p); continue }
  if(!/\.(js|json|html|css|md|txt)$/.test(f.name)||/^app\.[0-9a-f]+\.js$/.test(f.name)) continue;
  fs.readFileSync(p,'utf8').split('\n').forEach((r,i)=>{ for(const w of r.toLowerCase().match(/\p{L}+/gu)||[]){
    if(VERBODEN.test(w)&&!TOEGESTAAN.test(w)){ n++; console.log(`✗ ${path.relative(ROOT,p)}:${i+1}: "${w}"`) } } }) } }
for(const m of MAPPEN){ const d=path.join(ROOT,m); if(fs.existsSync(d)) loop(d) }
const nHang=n;
// Vaste regel (keuring 16, 25-12): geen voornaam bij geloof, afkomst, huidskleur of taal; daar staat "een kind" of "iemand".
// Een melding als een voornaam en zo'n woord in dezelfde zin van een vraag staan (src/inhoud).
const NAMEN=new Set(('sem tom sara noor lina daan tim mila lisa jesse bram liam ilse ayla yusuf yara sophie omar milan lucas jamal fleur finn fenna esra emma ali ahmed '+
  'fatima amira aisha youssef noah luuk julia eva anna sanne lotte nina jan piet kees bas thijs ruben max sam mees zoë zoe levi adam ibrahim hamza '+
  'mehmet elif zeynep priya ravi chen mei kofi amara juan maria lucía lucia ivan olga dimitri sven lars').split(/\s+/));
const GEVOELIG=/\b(geloo\w*|gelovig\w*|god|allah|bidt|bidden|bid|kerk\w*|moskee\w*|synagoge\w*|tempel\w*|ramadan|suikerfeest|offerfeest|pasen|kerstmis|chanoeka|pesach|divali|varkensvlees|halal|koosjer|hoofddoek\w*|keppel\w*|tulband\w*|moslim\w*|christe\w*|jood\w*|joods\w*|hindoe\w*|boeddh\w*|islam\w*|afkomst|huidskleur|kleur van|land van herkomst|uit (turkije|marokko|syri\w*|suriname|polen|china|afrika|india)|migrant\w*|vluchteling\w*|arabisch|turks|marokkaans|pools|fries|engels|chinees|tamazight|papiaments|thuistaal|andere taal)\b/i;
function loopNamen(d){ for(const f of fs.readdirSync(d)){ const p=path.join(d,f); if(!/\.js$/.test(f)) continue;
  fs.readFileSync(p,'utf8').split('\n').forEach((r,i)=>{ if(r.trim().startsWith('//')) return;
    for(const zin of r.split(/\s*[|§;]\s*|(?<=[.?!])\s+/)){ if(!GEVOELIG.test(zin)) continue;
      const naam=(zin.match(/\p{Lu}\p{Ll}+/gu)||[]).find(w=>NAMEN.has(w.toLowerCase()));
      if(naam){ n++; console.log(`✗ ${path.relative(ROOT,p)}:${i+1}: naam "${naam}" bij "${zin.match(GEVOELIG)[0]}": ${zin.slice(0,90)}`) } } }) } }
loopNamen(path.join(ROOT,'src','inhoud'));
if(n>nHang) console.log(`verbodencheck: ${n-nHang} naam/namen bij geloof, afkomst, huidskleur of taal. Gebruik "een kind" of "iemand".`);
console.log(nHang?`verbodencheck: ${nHang} melding(en). Vervang "hangen" door bijvoorbeeld onthouden, zitten, plakken of afhankelijk zijn.`:'verbodencheck: 0 meldingen "hangen"');
process.exit(n?1:0);
