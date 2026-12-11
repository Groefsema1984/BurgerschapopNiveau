// Burgerschap op Niveau © 2026 Op Niveau. Browsertest lokaal profiel: plaats kiezen, lokale versie van een lesbrief,
// oefenlink met plaats en oefenen met Mijn gemeente. Start eerst python3 -m http.server 8765, draai dan: node tools/lokaaltest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const errs=[];
  const c=await b.newContext({viewport:{width:1100,height:900}}); await c.addInitScript(()=>{ window.TON_ENDPOINT='' }); await c.route(/unsplash|script\.google/,r=>r.abort());
  const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL+'#lesbrief=5a'); await p.waitForTimeout(600);
  ok(await p.evaluate(()=>/Kies de plaats van uw school/.test(document.body.innerText)),'lesbrief zonder plaats: uitnodiging om een plaats te kiezen');
  await p.selectOption('.kaart.lokaal select','castricum.limmen'); await p.waitForTimeout(200);
  ok(await p.evaluate(()=>/Lokale versie: Limmen \(gemeente Castricum\)/.test(document.body.innerText)&&/25 leden/.test(document.body.innerText)&&!/[{}]/.test(document.querySelector('.kaart.lokaal').innerText)),'lokale versie ingevuld met Limmen en de raad van Castricum');
  ok(await p.evaluate(()=>/#les=5a&g=castricum\.limmen/.test(document.body.innerText)),'oefenlink geeft de plaats mee');
  ok(await p.evaluate(()=>!/naam|leerling/i.test(localStorage.getItem('bon_gemeente'))&&localStorage.getItem('bon_gemeente')==='castricum.limmen'),'alleen de plaats staat op het apparaat');
  // plaats met een spatie (De Rijp, gemeente Alkmaar) werkt ook in de link
  await p.goto(URL+'#lesbrief=5a&g=alkmaar.de-rijp'); await p.reload(); await p.waitForTimeout(600);
  ok(await p.evaluate(()=>/Lokale versie: De Rijp \(gemeente Alkmaar\)/.test(document.body.innerText)&&/#les=5a&g=alkmaar\.de-rijp/.test(document.body.innerText)),'De Rijp (Alkmaar) werkt, ook in de oefenlink');
  await p.goto(URL+'#lesbrief=5a&g=uitgeest.uitgeest'); await p.reload(); await p.waitForTimeout(600);
  ok(await p.evaluate(()=>/Lokale versie: Uitgeest \(gemeente Uitgeest\)/.test(document.body.innerText)),'link met plaats Uitgeest zet de plaats');
  await p.goto(URL+'#lesbrief=5a&g=castricum.limmen'); await p.reload(); await p.waitForTimeout(600);
  // leerling: link met plaats, daarna Mijn gemeente
  const c2=await b.newContext({viewport:{width:900,height:900}});
  await c2.addInitScript(()=>{ window.TON_ENDPOINT=''; if(!localStorage.getItem('burgniveau-v1')) localStorage.setItem('burgniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 7',niv:6,max:6,ver:3,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await c2.route(/unsplash|script\.google/,r=>r.abort());
  const q=await c2.newPage(); q.on('pageerror',e=>errs.push(e.message));
  await q.goto(URL+'#les=5a&g=castricum.akersloot'); await q.waitForTimeout(800);
  ok(await q.evaluate(()=>scherm==='quiz'&&lokaalKeuze()&&lokaalKeuze().kern==='Akersloot'),'oefenlink met plaats: oefenset start en plaats is onthouden');
  await q.goto(URL+'#lokaal'); await q.reload(); await q.waitForTimeout(500);
  ok(await q.evaluate(()=>scherm==='lokaal'&&/Oefen met Akersloot/.test(document.body.innerText)),'Mijn gemeente: plaats staat klaar');
  await q.click('text=Oefen met Akersloot'); await q.waitForTimeout(200);
  const vormen=await q.evaluate(()=>LQ.rij.map(x=>x.vorm).join(','));
  ok(!/mc,mc,mc/.test(vormen)&&/tik/.test(vormen),'afwisseling in vraagvormen: '+vormen);
  for(let i=0;i<8;i++){
    const tik=await q.evaluate(()=>LQ.rij[LQ.i]&&LQ.rij[LQ.i].vorm==='tik'); if(await q.evaluate(()=>LQ.i>=LQ.rij.length)) break;
    if(tik){ const idx=await q.evaluate(()=>LQ.rij[LQ.i].opts.map((o,j)=>LQ.rij[LQ.i].goed.includes(o)?j:-1).filter(j=>j>=0)); for(const j of idx){ await q.click(`.opties .optie >> nth=${j}`) } await q.click('.voet .knop') }
    else { const j=await q.evaluate(()=>LQ.rij[LQ.i].opts.indexOf(LQ.rij[LQ.i].goed)); await q.click(`.opties .optie >> nth=${j}`) }
    await q.waitForTimeout(80); ok(await q.evaluate(()=>LQ.ok===true),'vraag '+(i+1)+' goed beantwoord wordt goed gerekend'); await q.click('.voet .knop');
  }
  ok(await q.evaluate(()=>/8 van de 8 goed/.test(document.body.innerText)),'eindscherm: 8 van de 8 goed');
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close(); console.log(fouten?`\n${fouten} test(s) mislukt`:'\nAlle lokaaltests geslaagd'); process.exit(fouten?1:0);
})();
