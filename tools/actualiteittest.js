// Burgerschap op Niveau © 2026 Op Niveau. Browsertest actualiteitenkaart (grote ronde 22-12): het kaartje staat er
// rond een vaste dag, verdwijnt daarna vanzelf, past bij het niveau en bewaart niets.
// Start eerst python3 -m http.server 8765, draai dan: node tools/actualiteittest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const errs=[];
  const pagina=async(nu,niv)=>{ const c=await b.newContext({viewport:{width:1000,height:900}});
    await c.addInitScript(([nu,niv])=>{ window.TON_ENDPOINT=''; window.ACT_NU=nu; localStorage.setItem('burgniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 7',niv,max:niv,ver:3,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) },[nu,niv]);
    await c.route(/unsplash|script\.google/,r=>r.abort()); const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
    await p.goto(URL); await p.waitForTimeout(700); await p.evaluate(()=>go('home')); await p.waitForTimeout(200); return p };
  const kaart=p=>p.evaluate(()=>{ const k=document.querySelector('.actkaart'); return k?k.innerText:'' });
  // Prinsjesdag 2027 = dinsdag 21 september (derde dinsdag)
  ok(await (await pagina('2027-01-01',5)).evaluate(()=>actDerdeDinsdagSept(2027).getDate()===21&&actDerdeDinsdagSept(2026).getDate()===15),'Prinsjesdag valt op de derde dinsdag van september');
  let t=await kaart(await pagina('2027-09-17T10:00',6)); ok(/Prinsjesdag/.test(t)&&/Oefen met Regering en parlement/.test(t),'een paar dagen voor Prinsjesdag: kaartje met knop naar het thema');
  t=await kaart(await pagina('2027-09-21T10:00',6)); ok(/Vandaag is het Prinsjesdag/.test(t),'op de dag zelf: "Vandaag is het"');
  t=await kaart(await pagina('2027-09-24T10:00',6)); ok(t==='','drie dagen later is het kaartje vanzelf weg');
  t=await kaart(await pagina('2027-09-17T10:00',3)); ok(t==='','groep 5 (niveau 3) ziet geen Prinsjesdag: dat thema begint op niveau 5');
  t=await kaart(await pagina('2027-11-18T10:00',1)); ok(/Rechten van het Kind/.test(t),'groep 3 ziet de Dag van de Rechten van het Kind');
  t=await kaart(await pagina('2027-05-08T10:00',7)); ok(/Europadag/.test(t),'Europadag in mei');
  t=await kaart(await pagina('2027-07-01T10:00',7)); ok(t==='','in de zomer geen kaartje');
  const p=await pagina('2027-12-09T10:00',4); t=await kaart(p); ok(/Mensenrechten/.test(t),'Dag van de Mensenrechten in december');
  // de zinnen blijven kort (leesnorm groep 3-4: hooguit 8 woorden)
  ok(await p.evaluate(()=>ACTUALITEIT.every(a=>a.tekst.every(z=>z.split(/\s+/).length<=8))),'elke zin hooguit 8 woorden');
  await p.click('.actkaart button'); await p.waitForTimeout(200);
  ok(await p.evaluate(()=>scherm==='thema'),'de knop opent het thema');
  ok(await p.evaluate(()=>!Object.keys(localStorage).some(k=>/actu/i.test(k))),'het kaartje bewaart niets');
  ok(!errs.length,'geen JS-fouten'+(errs.length?': '+errs.join(' | '):''));
  await b.close(); console.log(fouten?`${fouten} fout(en)`:'Actualiteitenkaart OK'); process.exit(fouten?1:0);
})();
