// Burgerschap op Niveau © 2026 Op Niveau. Maakt DEKKING.md: alle leerdoelen per niveau en domein, de leerdoelen per
// thema en niveau, en per thema de koppeling met de kerndoelen burgerschap (SLO 2025) en de eindtermen maatschappijleer.
// Gebruik: node tools/dekking.js
const fs=require('fs'),path=require('path'),vm=require('vm'); const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.X={LDS,NIVEAUS,DOMEINEN,THEMAS};',ctx);
const {LDS,NIVEAUS,DOMEINEN,THEMAS}=ctx.X;
const vragen=THEMAS.reduce((a,t)=>a+t.vragen.length,0), begrippen=THEMAS.reduce((a,t)=>a+t.begrippen.length,0);
let o=`# Dekking: thema's, kerndoelen burgerschap en eindtermen maatschappijleer\n\nAutomatisch gemaakt met \`node tools/dekking.js\`. **${LDS.length} leerdoelen**, ${THEMAS.length} thema's, ${vragen} meerkeuzevragen, ${begrippen} begrippen (ook als koppel- en invulvraag) en ${THEMAS.reduce((a,t)=>a+t.volg.length+t.tik.length+t.sab.length,0)} volgorde-, aantik- en Saboteur-opgaven. Zie [BRONNEN.md](BRONNEN.md) voor de kerndoelen en eindtermen.\n\n`;
o+=`## Leerdoelen per niveau en domein\n\n| Niveau | Doelgroep | ${DOMEINEN.map(d=>d.naam).join(' | ')} | Totaal |\n|---|---|${DOMEINEN.map(()=>'---|').join('')}---|\n`;
for(const N of NIVEAUS) o+=`| ${N.n} | ${N.ref} | ${DOMEINEN.map(d=>LDS.filter(l=>l.niv===N.n&&l.dom===d.id).length).join(' | ')} | ${LDS.filter(l=>l.niv===N.n).length} |\n`;
const gaten=[];
o+=`\n## Thema's per niveau\n\nAantal leerdoelen per thema en niveau.\n\n| Thema | ${NIVEAUS.map(n=>n.n).join(' | ')} | Totaal |\n|---|${NIVEAUS.map(()=>'---|').join('')}---|\n`;
for(const t of THEMAS){ for(let n=t.van;n<=t.tot;n++) if(!LDS.some(l=>l.tv===t.nr&&l.niv===n)) gaten.push(t.naam+' niveau '+n);
  o+=`| ${t.ic} ${t.naam} | ${NIVEAUS.map(N=>LDS.filter(l=>l.tv===t.nr&&l.niv===N.n).length||'').join(' | ')} | ${LDS.filter(l=>l.tv===t.nr).length} |\n` }
o+=`\n## Koppeling met kerndoelen en eindtermen\n\npo = kerndoelen burgerschap primair onderwijs, vo = kerndoelen onderbouw vo (SLO, 2025), ML = eindtermen maatschappijleer.\n\n| Thema | Domein | Niveaus | Vragen | Begrippen | Volgorde | Aantikken | Saboteur | Kerndoelen en eindtermen |\n|---|---|---|---|---|---|---|---|---|\n`;
for(const t of THEMAS) o+=`| ${t.ic} ${t.naam} | ${DOMEINEN.find(d=>d.id===t.dom).naam} | ${t.van}–${t.tot} | ${t.vragen.length} | ${t.begrippen.length} | ${t.volg.length} | ${t.tik.length} | ${t.sab.length} | ${t.kd||'–'} |\n`;
o+=`\nGaten: ${gaten.length}${gaten.length?' ('+gaten.join(', ')+')':''}.\n`;
for(const N of NIVEAUS){ o+=`\n## Niveau ${N.n} · ${N.ref} · ${N.titel}\n`;
  for(const d of DOMEINEN){ const l=LDS.filter(x=>x.niv===N.n&&x.dom===d.id); if(l.length) o+=`\n**${d.naam}**\n\n${l.map(x=>`- ${x.naam}`).join('\n')}\n` } }
fs.writeFileSync(path.join(__dirname,'..','DEKKING.md'),o); console.log('DEKKING.md:',LDS.length,'leerdoelen,',gaten.length,'gaten'); if(gaten.length) console.log(gaten.join('\n'));
