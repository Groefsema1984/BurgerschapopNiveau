// Op Niveau © 2026. "Leer van je fouten" na de instaptoets (melding 25-12: ontbrak in Burgerschap, de andere vakken hebben het sinds 9-12).
// Na de instaptoets staat elke foute vraag in een lijst; openklikken toont de vraag, jouw antwoord, het goede antwoord en de uitleg.
// Getest op telefoon, tablet en computer, voor groep 3-4 (korte uitslag), groep 5-8 en de middelbare school.
// Start eerst een webserver in de map van de repo: python3 -m http.server 8765, draai dan: node tools/foutenlijsttest.js [poort]
const {chromium}=require('playwright');
const URL='http://127.0.0.1:'+(process.argv[2]||8765)+'/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const APPARATEN={telefoon:{width:390,height:844},tablet:{width:820,height:1180},computer:{width:1280,height:900}};
const GROEPEN=[['groep 3','?schil=1&groep=3&test=1'],['groep 6','?schil=1&groep=6&test=1'],['klas 2','?test=1']];
(async()=>{
  const b=await chromium.launch();
  for(const [app,vp] of Object.entries(APPARATEN)) for(const [naam,q] of GROEPEN){
    const c=await b.newContext({viewport:vp,hasTouch:app!=='computer',isMobile:app==='telefoon'}); await c.addInitScript(()=>{ window.TON_ENDPOINT='' });
    await c.route(/unsplash|supabase|script\.google\.com|googleapis/,r=>r.abort());
    const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto(URL+q); await p.waitForTimeout(1000);
    const r=await p.evaluate(async(naam)=>{
      if(scherm==='klasKiezen'){ S.klas=naam; bewaar() }
      if(scherm!=='instapIntro'&&typeof startInstap==='function'){} 
      startInstap(); let i=0;
      // om en om fout en goed; foute antwoorden met een echte uitleg (zoals nakijk() die geeft)
      while(scherm!=='uitslag'&&i<60){ const fout=i%2===0; instapAntwoord({goed:!fout,zeker:true,gegeven:fout?'mijn foute keuze':'goed',juist:'het goede antwoord',fb:fout?'Dit is de uitleg bij je foute keuze.':''}); i++; await new Promise(r=>setTimeout(r,3)) }
      return {scherm,fout:SES.log.filter(x=>!x.goed).length,klas:S.klas}
    },naam);
    const lijst=p.locator('.foutenlijst details.fout-open');
    const n=await lijst.count();
    ok(r.scherm==='uitslag'&&n===r.fout&&n>0,`${app}, ${naam}: na de instaptoets staan alle ${r.fout} foute vragen in de lijst (${n})`);
    if(n){ const eerste=lijst.first();
      await eerste.locator('summary').click(); await p.waitForTimeout(150);
      const t=await eerste.innerText();
      ok(await eerste.evaluate(e=>e.open)&&/Jouw antwoord/i.test(t)&&/Goed antwoord/i.test(t)&&/Zo zit het/i.test(t),`${app}, ${naam}: openklikken toont jouw antwoord, het goede antwoord en de uitleg`);
      const uitleg=await eerste.locator('.anders').innerText();
      ok(uitleg.replace(/Zo zit het/i,'').trim().length>10,`${app}, ${naam}: de uitleg is niet leeg`);
      const vraag=await eerste.locator('.vraag').innerText();
      ok(vraag.trim().length>3,`${app}, ${naam}: de vraag zelf staat erbij`);
      // alle foute vragen: uitleg aanwezig, en de pagina loopt niet breder dan het scherm
      const leeg=await p.evaluate(()=>[...document.querySelectorAll('.foutenlijst .anders')].filter(a=>a.textContent.replace('Zo zit het','').trim().length<5).length);
      ok(leeg===0,`${app}, ${naam}: elke foute vraag heeft uitleg (${leeg} zonder)`);
      const breed=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
      ok(breed<=1,`${app}, ${naam}: niets steekt buiten het scherm (${breed}px)`);
      if(process.env.FOTO) await p.screenshot({path:`/tmp/ft/${app}-${naam.replace(' ','')}.png`,fullPage:true}) }
    ok(!errs.length,`${app}, ${naam}: geen fouten in de pagina ${errs.join(' | ')}`);
    await c.close() }
  await b.close();
  console.log(fouten?`✗ ${fouten} fout(en)`:'✓ Leer van je fouten werkt op telefoon, tablet en computer'); process.exit(fouten?1:0)
})();
