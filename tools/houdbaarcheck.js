// Burgerschap op Niveau © 2026 Op Niveau. Houdbaarheidsdatums (kwaliteitsnorm A.2, grote ronde 22-12).
// Vragen over regels en actualiteit staan met een datum in tools/houdbaar.json. Deze check faalt als
//  - een datum voorbij is: kijk de vraag na (zie "nakijken" en "bron"), werk hem bij en zet een nieuwe datum;
//  - een tekst niet meer in de inhoud staat: de vraag is veranderd, pas dan houdbaar.json aan.
// Binnen 60 dagen voor een datum geeft de check alvast een waarschuwing. Draai: node tools/houdbaarcheck.js
const fs=require('fs'), path=require('path');
const map=path.join(__dirname,'..','src','inhoud');
const tekst=fs.readdirSync(map).filter(f=>/\.js$/.test(f)).map(f=>fs.readFileSync(path.join(map,f),'utf8')).join('\n');
const {items}=JSON.parse(fs.readFileSync(path.join(__dirname,'houdbaar.json'),'utf8'));
const nu=process.env.HOUDBAAR_NU?new Date(process.env.HOUDBAAR_NU):new Date(), DAG=864e5;
let fouten=0;
for(const it of items){ const dagen=Math.floor((new Date(it.tot+'T23:59:59')-nu)/DAG);
  if(!tekst.includes(it.zoek)){ fouten++; console.log(`✗ niet meer gevonden: "${it.zoek}". Pas tools/houdbaar.json aan.`); continue }
  if(dagen<0){ fouten++; console.log(`✗ verlopen sinds ${it.tot}: "${it.zoek}". Nakijken: ${it.nakijken} Bron: ${it.bron}`) }
  else if(dagen<=60) console.log(`! nog ${dagen} dagen: "${it.zoek}". Nakijken: ${it.nakijken}`);
  else console.log(`✓ houdbaar tot ${it.tot}: "${it.zoek}"`) }
console.log(fouten?`${fouten} houdbaarheidsmelding(en)`:`houdbaarheid: ${items.length} vragen met datum, alles geldig`);
process.exit(fouten?1:0);
