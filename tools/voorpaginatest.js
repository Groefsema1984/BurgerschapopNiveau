// Voorpagina en inlogpagina: burgerschapopniveau.nl opent met uitleg; Inloggen rechtsboven opent de inlogpagina (#inloggen).
// Start eerst: python3 -m http.server 8765
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/';
let fouten=0; const ok=(c,t)=>{ console.log((c?'✓ ':'✗ ')+t); if(!c) fouten++ };
(async()=>{
  const b=await chromium.launch(); const errs=[];
  const c=await b.newContext({viewport:{width:1280,height:800}}); await c.addInitScript(()=>{ window.TON_ENDPOINT='https://script.google.com/macros/s/test/exec' }); await c.route(/unsplash|script\.google\.com|supabase/,r=>r.abort());
  const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(600);
  const t=await p.locator('#app').innerText();
  ok(/Wat is Burgerschap op Niveau/i.test(t)&&/Van groep 3 tot en met 6 vwo/.test(t),'voorpagina vertelt wat het is en voor wie');
  ok(await p.locator('#hId').count()===0&&await p.locator('#wNaam').count()===0,'voorpagina toont geen inlogvelden');
  ok(await p.locator('.vpladder li').count()===12,'twaalf niveaus in beeld');
  const imgs=await p.evaluate(async()=>{ const r=[]; for(const i of document.querySelectorAll('.vpschermen img')) r.push((await fetch(i.src,{method:'HEAD'})).ok); return r });
  ok(imgs.length===4&&imgs.every(Boolean),'vier schermafbeeldingen aanwezig');
  ok(await p.locator('.vp a[href*="op-niveau.nl/"]').count()>=2&&await p.locator('.vpzuskaart').count()===9&&await p.locator('.vpslim').count()===1,'ouders gaan voor prijzen en aanmelden naar op-niveau.nl');
  ok(!/€/.test(t),'geen prijzen op de voorpagina');
  ok(await p.locator('.topnav .vpinlogknop').isVisible(),'knop Inloggen rechtsboven');
  await p.click('.topnav .vpinlogknop'); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>location.hash==='#inloggen'&&scherm==='inloggen'),'Inloggen opent de inlogpagina (#inloggen)');
  ok(await p.locator('.vpinlog a[href="https://op-niveau.nl/account.html"]').count()===1&&await p.locator('text=Typ hem hier in').count()===1,'inlogpagina: ouderaccount via op-niveau.nl en koppelcode intypen');
  await p.click('text=Inloggen met een kaartje of als leerkracht'); await p.waitForTimeout(300);
  ok(await p.locator('#hId').count()===1&&await p.locator('#wNaam').count()===1,'op school: herstellen en nieuw account');
  await p.click('text=Bekijk de demo'); await p.waitForTimeout(400);
  ok(await p.evaluate(()=>S&&S.demo&&scherm==='klasKiezen'),'demo begint met groep of klas kiezen');
  await p.selectOption('#kKlas','groep 5'); await p.click('text=Opslaan'); await p.waitForTimeout(400);
  ok(await p.evaluate(()=>scherm==='home'&&S.niv===3),'demo: daarna meteen oefenen op het niveau van de groep (geen instaptoets)');
  { const pd=await c.newPage(); await pd.goto(URL); await pd.waitForTimeout(500);
    ok(await pd.evaluate(()=>scherm==='welkom'),'na een demo opent de gewone link weer de uitlegpagina'); await pd.close(); }
  { const cu=await b.newContext(); await cu.route(/unsplash|script\.google\.com|supabase/,r=>r.abort()); const pu=await cu.newPage(); pu.on('pageerror',e=>errs.push(e.message));
    await pu.goto(URL+'?test=1'); await pu.waitForTimeout(500);
    ok(await pu.evaluate(()=>scherm==='klasKiezen'&&S.opnTest&&!S.niv),'?test=1: instaptoets begint met groep of klas kiezen');
    ok(/Gratis instaptoets/i.test(await pu.locator('#app').innerText()),'?test=1: scherm zegt gratis instaptoets');
    await pu.selectOption('#kKlas','groep 7'); await pu.click('text=Opslaan'); await pu.waitForTimeout(400);
    ok(await pu.evaluate(()=>scherm==='instapIntro'),'?test=1: na de groepkeuze de instaptoets');
    await pu.goto(URL); await pu.waitForTimeout(500);
    ok(await pu.evaluate(()=>scherm==='welkom'),'na de instaptoets opent de gewone link de uitlegpagina');
    await cu.close(); }
  { const cs=await b.newContext(); await cs.route(/unsplash|script\.google\.com|supabase/,r=>r.abort()); const ps=await cs.newPage(); ps.on('pageerror',e=>errs.push(e.message));
    await ps.goto(URL+'?schil=1&test=1'); await ps.waitForTimeout(600);
    ok(await ps.evaluate(()=>OPN_SCHIL&&scherm==='klasKiezen'&&S&&S.opnTest),'startscherm: ?test=1 begint met groep kiezen');
    await ps.goto(URL).catch(()=>{}); await ps.waitForTimeout(600);
    const vs=await ps.evaluate(()=>typeof scherm!=='undefined'?{s:scherm,t:OPN_TEST}:{s:'',t:false}).catch(()=>({s:'',t:false}));
    ok(vs.s!=='welkom'&&vs.s!=='instapIntro'&&!vs.t,'startscherm: zonder ?test=1 geen voorpagina met prijzen en geen Gast, terug naar alle vakken');
    await cs.close(); }
  // terugknop browser
  const p2=await c.newPage(); await p2.goto(URL+'#inloggen'); await p2.waitForTimeout(400);
  ok(await p2.evaluate(()=>S&&S.naam&&scherm!=='inloggen'),'met een ingelogde leerling slaat #inloggen over');
  const c2=await b.newContext(); await c2.addInitScript(()=>{ window.TON_ENDPOINT='https://script.google.com/macros/s/test/exec' }); await c2.route(/unsplash|script\.google\.com|supabase/,r=>r.abort()); const p3=await c2.newPage(); p3.on('pageerror',e=>errs.push(e.message));
  await p3.goto(URL+'#inloggen'); await p3.waitForTimeout(400); ok(await p3.evaluate(()=>scherm==='inloggen'),'direct link #inloggen');
  await p3.goto(URL); await p3.waitForTimeout(300); await p3.click('.topnav .vpinlogknop'); await p3.waitForTimeout(200); await p3.goBack(); await p3.waitForTimeout(300);
  ok(await p3.evaluate(()=>scherm==='welkom'),'terugknop van de browser gaat naar de voorpagina');
  const m=await b.newContext({viewport:{width:390,height:844}}); await m.addInitScript(()=>{ window.TON_ENDPOINT='https://script.google.com/macros/s/test/exec' }); const pm=await m.newPage(); await m.route(/unsplash|script\.google\.com|supabase/,r=>r.abort());
  await pm.goto(URL); await pm.waitForTimeout(400);
  ok(await pm.evaluate(()=>document.documentElement.scrollWidth<=390),'telefoon: geen horizontale scroll');
  ok(await pm.locator('.topnav .vpinlogknop').isVisible(),'telefoon: Inloggen rechtsboven zichtbaar');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close(); console.log(fouten?`\n${fouten} test(s) mislukt`:'\nAlle voorpaginatests geslaagd'); process.exit(fouten?1:0);
})();
