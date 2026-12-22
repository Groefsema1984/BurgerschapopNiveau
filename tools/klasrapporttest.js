// Burgerschap op Niveau © 2026 Op Niveau. Browsertest klasrapport per kerndoel (grote ronde 22-12, top 5 punt 5):
// knop op het docentendashboard, per schoolsoort alle kerndoelen, cijfers kloppen met de demo, en het rapport is
// anoniem (geen naam of leerling-ID in de pagina). Start eerst python3 -m http.server 8765, draai dan: node tools/klasrapporttest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const errs=[];
  const c=await b.newContext({viewport:{width:1100,height:900}}); await c.addInitScript(()=>{ window.TON_ENDPOINT='' }); await c.route(/unsplash|script\.google/,r=>r.abort());
  const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(600);
  await p.evaluate(()=>docentDemo()); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>/Klasrapport per kerndoel/.test(document.body.innerHTML)),'docentendashboard heeft de knop Klasrapport per kerndoel');
  await p.evaluate(()=>{ DOC.klas='groep 7'; klasRapport() }); await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{ const t=document.body.innerText, h=document.body.innerHTML;
    const ll=DOC.data.leerlingen.filter(l=>l.Klas==='groep 7');
    return {scherm, sec:DOC.krSec, rijen:document.querySelectorAll('.kdtabel tbody tr').length, doelen:KERNDOELEN[DOC.krSec].doelen.length,
      naam:ll.some(l=>h.includes(l.Naam)||h.includes(l['Leerling-ID'])), klas:/groep 7/.test(t), aantal:new RegExp(ll.length+' van '+ll.length).test(t)||/\d+ van 26/.test(t),
      anoniem:/anoniem/i.test(t), pct:document.querySelectorAll('.kdtabel .pctcel').length } });
  ok(r.scherm==='klasrapport','klasrapport opent');
  ok(r.sec==='po','groep 7 krijgt vanzelf de kerndoelen van de basisschool');
  ok(r.rijen===r.doelen&&r.rijen>0,'één rij per kerndoel ('+r.rijen+')');
  ok(!r.naam,'geen naam of leerling-ID in het rapport');
  ok(r.klas&&r.aantal,'klas en aantal leerlingen dat oefende staan erin');
  ok(r.pct>0,'gemiddelde beheersing per kerndoel staat erin');
  ok(r.anoniem,'het rapport zegt dat het anoniem is');
  for(const sec of ['vo','ml']){ await p.evaluate(s=>go('klasrapport',{sec:s}),sec); await p.waitForTimeout(200);
    ok(await p.evaluate(s=>document.querySelectorAll('.kdtabel tbody tr').length===KERNDOELEN[s].doelen.length,sec),'schoolsoort '+sec+': alle kerndoelen'); }
  // een gegeven klassenopdracht telt mee
  await p.evaluate(()=>{ const lb=LESBRIEVEN.find(l=>l.niv===5&&kdCodes(l.kd).some(k=>k.startsWith('po:'))); lesZetGegeven(lb.id,true); window._lb=lb; go('klasrapport',{sec:'po'}) }); await p.waitForTimeout(200);
  ok(await p.evaluate(()=>/[1-9]\d* van \d+/.test([...document.querySelectorAll('.kdtabel tbody td:nth-child(5)')].map(x=>x.innerText).join(' '))),'een gegeven klassenopdracht telt mee');
  ok(await p.evaluate(()=>{ const k=Object.keys(localStorage); return !k.some(x=>/rapport/i.test(x)) }),'het rapport bewaart zelf niets');
  // anonimiteit: minimum 5 leerlingen, en 'x van n' alleen als x en n-x allebei 0 of minstens 5 zijn
  const klein=await p.evaluate(()=>{ const L=DOC.data.leerlingen.filter(l=>l.Klas==='groep 7');
    const vier=L.slice(0,4); DOC.data={...DOC.data,leerlingen:vier}; DOC.klas='groep 7'; go('klasrapport',{sec:'po'}); const t1=document.body.innerText;
    const acht=L.slice(0,8).map((l,i)=>i<6?l:Object.assign({},l,Object.fromEntries(KOLOM.map(k=>[k,0])))); DOC.data={...DOC.data,leerlingen:acht}; go('klasrapport',{sec:'po'}); const t2=document.body.innerText;
    return {t1,t2,tabel1:!!document.querySelector('.kdtabel')} });
  ok(/Te weinig leerlingen/.test(klein.t1)&&!/\d+%/.test(klein.t1),'bij 4 leerlingen geen rapport en geen cijfers');
  ok(/niet getoond/.test(klein.t2)&&!/6 van 8/.test(klein.t2),'6 van 8 oefenden: aantal niet getoond (2 niet-oefenaars zijn te herleiden)');
  ok(/\(n = 6\)/.test(klein.t2),'gemiddelde alleen over de 6 die oefenden');
  ok(!errs.length,'geen JS-fouten'+(errs.length?': '+errs.join(' | '):''));
  await b.close(); console.log(fouten?`${fouten} fout(en)`:'Klasrapport OK'); process.exit(fouten?1:0);
})();
