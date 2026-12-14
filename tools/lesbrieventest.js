// Burgerschap op Niveau © 2026 Op Niveau. Browsertest klassenopdrachten: bibliotheek, lesbrief, oefenlink en terugblik.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/lesbrieventest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const errs=[];
  // 1. docent zonder inloggen: bibliotheek en lesbrief
  const c=await b.newContext({viewport:{width:1100,height:900}}); await c.addInitScript(()=>{ window.TON_ENDPOINT='' }); await c.route(/unsplash|script\.google/,r=>r.abort());
  const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL+'#lesbrieven'); await p.waitForTimeout(600);
  ok(await p.evaluate(()=>scherm==='lesbrieven'&&document.querySelectorAll('.lescel').length===5),'bibliotheek: vijf lesbrieven op niveau 1');
  await p.click('.lesniv button:nth-child(12)'); await p.waitForTimeout(200);
  ok(await p.evaluate(()=>[...document.querySelectorAll('.lescel h3')].map(x=>x.textContent).includes('AI en de rechtsstaat')),'bibliotheek: niveau 12 kiezen werkt');
  await p.click('.lescel >> nth=0'); await p.waitForTimeout(200);
  ok(await p.evaluate(()=>scherm==='lesbrief'&&/Oefenen in de app/.test(document.body.innerText)&&/Kijkwijzer/.test(document.body.innerText)&&/#les=12a/.test(document.body.innerText)),'lesbrief: vier stappen, kijkwijzer en oefenlink');
  ok(await p.evaluate(()=>/Thuisvraag/.test(document.body.innerText)&&/Vast of open\?/.test(document.body.innerText)),'lesbrief: thuisvraag en vast of open');
  await p.goto(URL+'#lesbrief=4c'); await p.reload(); await p.waitForTimeout(500);
  ok(await p.evaluate(()=>/Plagen of pesten/.test(document.body.innerText)&&/Gevoelig onderwerp/.test(document.body.innerText)),'lesbrief via link, met aanpak voor een gevoelig onderwerp');
  // 2. leerling: oefenlink en terugblik
  const c2=await b.newContext({viewport:{width:900,height:900}});
  await c2.addInitScript(()=>{ window.TON_ENDPOINT=''; if(!localStorage.getItem('burgniveau-v1')) localStorage.setItem('burgniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 7',niv:5,max:5,ver:3,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await c2.route(/unsplash|script\.google/,r=>r.abort());
  const q=await c2.newPage(); q.on('pageerror',e=>errs.push(e.message));
  await q.goto(URL+'#les=5a'); await q.waitForTimeout(800);
  ok(await q.evaluate(()=>scherm==='quiz'&&SES&&SES.ctx.les==='5a'&&SES.ctx.modus==='tijdvak'&&LDS.filter(l=>l.tv===SES.ctx.tv).length>0),'oefenlink start de oefenset van het thema');
  ok(await q.evaluate(()=>{ SES.i=SES.n; eindeSessie(); return /Straks in de klas: De schoolverkiezing/.test(document.body.innerText) }),'na het oefenen: vooruitblik op de klassenopdracht');
  await q.goto(URL+'#terugblik=5a'); await q.reload(); await q.waitForTimeout(600);
  ok(await q.evaluate(()=>scherm==='terugblik'&&document.querySelector('.voet .knop').disabled),'terugblik: Klaar pas na drie antwoorden');
  for(const i of [0,1,2]){ await q.click(`.terugknoppen >> nth=${i} >> button >> nth=1`); await q.waitForTimeout(100) }
  await q.click('.voet .knop.vol'); await q.waitForTimeout(200);
  ok(await q.evaluate(()=>S.terug&&S.terug['5a']&&S.terug['5a'].a.join()==='1,1,1'&&!JSON.stringify(S.terug).match(/[a-z]{12}/i)),'terugblik bewaard als keuzes, zonder tekst');
  ok(await q.evaluate(()=>/Thuisvraag/i.test(document.body.innerText)&&!!document.querySelector('.lesthuis .zelfcheck')),'na de terugblik: thuisvraag voor de leerling');
  // 3. kerndoelenkaart: lesbrief aanvinken telt mee
  await p.goto(URL+'#lesbrief=3a'); await p.reload(); await p.waitForTimeout(500);
  await p.check('.lesgegeven input'); await p.waitForTimeout(100);
  // vaardighedenkaart: twee keer 'Nog niet' geeft advies om te herhalen
  await p.click('.kk .kkrij >> nth=0 >> button >> nth=0'); await p.waitForTimeout(100); await p.click('.kk .kkrij >> nth=1 >> button >> nth=0'); await p.waitForTimeout(100);
  ok(await p.evaluate(()=>/oefening nodig/.test(document.querySelector('.kkadvies').innerText)&&!/[A-Z][a-z]+ [A-Z][a-z]+/.test(localStorage.getItem('bon_klaskaart'))),'vaardighedenkaart: lage score geeft herhaaladvies, alleen scores op het apparaat');
  await p.click('.kk .kkrij >> nth=0 >> button >> nth=2'); await p.click('.kk .kkrij >> nth=1 >> button >> nth=2'); await p.waitForTimeout(100);
  ok(await p.evaluate(()=>/beheerst de klas goed/.test(document.querySelector('.kkadvies').innerText)),'vaardighedenkaart: hoge score geeft advies om door te gaan');
  await p.evaluate(()=>go('kerndoelen',{sec:'po'})); await p.waitForTimeout(200);
  ok(await p.evaluate(()=>document.querySelectorAll('.kdtabel tbody tr').length===6&&/✓ 1 gegeven/.test(document.querySelector('.kdtabel').innerText)&&!/[a-z]{3,}@|leerling/i.test(localStorage.getItem('bon_gegeven'))),'kerndoelenkaart: zes kerndoelen po, gegeven lesbrief telt mee, alleen ids op het apparaat');
  ok(await p.evaluate(()=>/Democratisch handelen\s*100%/.test(document.body.innerText)),'vaardighedenkaart van de klas per taak op de kerndoelenkaart');
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  // stap 6: jaarkalender en vmbo-spoor
  await p.goto(URL+'#kalender'); await p.reload(); await p.waitForTimeout(500);
  ok(await p.evaluate(()=>/Jaarkalender/.test(document.body.innerText)&&/Prinsjesdag/.test(document.body.innerText)&&/Keti Koti/i.test(document.body.innerText)),'jaarkalender toont de vaste momenten');
  ok(await p.evaluate(()=>{ const d=new Date(2026,11,8); return kalenderNu(d).some(k=>k.id==='mensenrechten') && kalenderNu(new Date(2026,7,1)).length===0 }),'kalender kiest het juiste moment bij de datum');
  ok(await p.evaluate(()=>kalenderNu(new Date(2026,2,10)).every(k=>k.id!=='verkiezingen2027') && kalenderNu(new Date(2027,2,10)).some(k=>k.id==='verkiezingen2027')),'verkiezingsmoment alleen in het verkiezingsjaar');
  await p.goto(URL+'#lesbrief=8a'); await p.reload(); await p.waitForTimeout(500);
  ok(await p.evaluate(()=>/Voor vmbo-basis en vmbo-kader/.test(document.body.innerText)),'vmbo-tip zichtbaar bij lesbrief klas 2');
  await p.goto(URL+'#lesbrief=11a'); await p.reload(); await p.waitForTimeout(500);
  ok(await p.evaluate(()=>!/Voor vmbo-basis/.test(document.body.innerText)),'geen vmbo-tip bij havo/vwo-lesbrief');
  await b.close(); console.log(fouten?`\n${fouten} test(s) mislukt`:'\nAlle lesbrieftests geslaagd'); process.exit(fouten?1:0);
})();
