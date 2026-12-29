// Op Niveau © 2026. "Leer van je fouten" na de instaptoets (melding 25-12: ontbrak in Burgerschap, de andere vakken hebben het sinds 9-12).
// Na de instaptoets staat elke foute vraag in een lijst; openklikken toont de vraag, jouw antwoord, het goede antwoord en de uitleg.
// De test maakt de instaptoets met de echte nakijk(): elke vraag fout (keuze, typen, tikken, koppelen, ordenen). Daarna per foute vraag:
// de vraag, een niet-leeg "Jouw antwoord", een niet-leeg "Goed antwoord" en een niet-lege uitleg; en evenveel items als fouten.
// Op telefoon, tablet en computer, voor groep 3 en 4 (korte uitslag, lijst boven de knop Verder), groep 6 en de middelbare school.
// Start eerst een webserver in de map van de repo: python3 -m http.server 8765, draai dan: node tools/foutenlijsttest.js [poort]
const {chromium}=require('playwright');
const URL='http://127.0.0.1:'+(process.argv[2]||8765)+'/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const APPARATEN={telefoon:{width:390,height:844},tablet:{width:820,height:1180},computer:{width:1280,height:900}};
const GROEPEN=[['groep 3','?schil=1&groep=3&test=1'],['groep 4','?schil=1&groep=4&test=1'],['groep 6','?schil=1&groep=6&test=1'],['klas 2','?test=1']];
const vormenGezien=new Set();
(async()=>{
  const b=await chromium.launch();
  for(const [app,vp] of Object.entries(APPARATEN)) for(const [naam,q] of GROEPEN){
    const c=await b.newContext({viewport:vp,hasTouch:app!=='computer',isMobile:app==='telefoon'}); await c.addInitScript(()=>{ window.TON_ENDPOINT='' });
    await c.route(/unsplash|supabase|script\.google\.com|googleapis/,r=>r.abort());
    const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto(URL+q); await p.waitForTimeout(1000);
    const r=await p.evaluate(async(naam)=>{
      if(scherm==='klasKiezen'){ S.klas=naam; bewaar() }
      startInstap(); const vormen=[]; let i=0, stuk='';
      while(scherm!=='uitslag'&&i<60){
        const it=Q.it; vormen.push(it.vorm);
        try{
          // een fout antwoord, zoals een kind het in de app geeft
          if(it.vorm==='mc'||it.vorm==='faded1'){ const l=it.vorm==='mc'?it.opties:it.check.opties; Q.keuze=l.findIndex(o=>!o.goed) }
          else if(it.vorm==='tik'){ const w=it.tik.woorden.map((x,j)=>j); Q.tik=w.filter(j=>!it.tik.goed.includes(j)).slice(0,1) }
          else if(it.vorm==='volgorde'){ Q.volg=it.stappen.map((s,j)=>j).reverse() }
          else if(it.vorm==='koppel'){ const n=it.paren.length; Q.paar={}; for(let j=0;j<n;j++) Q.paar[j]=(j+1)%n }
          else if(it.vorm==='sab'){ Q.sabStap=(it.sab.fout+1)%it.sab.stappen.length; $('#antw').value='qqq' }
          else { $('#antw').value='qqq' }
          const res=nakijk(); instapAntwoord(res);
        }catch(e){ stuk=it.vorm+': '+e.message; break }
        i++; await new Promise(r=>setTimeout(r,3)) }
      const items=[...document.querySelectorAll('.foutenlijst details.fout-open')].map(d=>{
        const fb=d.querySelector('.fb'), bs=[...fb.querySelectorAll('p')];
        const waarde=label=>{ const pp=bs.find(x=>x.textContent.startsWith(label)); return pp?pp.querySelector('b').textContent.trim():'' };
        return {vraag:d.querySelector('.vraag').textContent.trim(),jouw:waarde('Jouw antwoord'),goed:waarde('Goed antwoord'),
          uitleg:d.querySelector('.anders').textContent.replace('Zo zit het','').trim()} });
      const knop=[...document.querySelectorAll('button')].find(x=>/Verder/.test(x.textContent)), lijst=document.querySelector('.foutenlijst');
      const lijstVoorKnop=!!(knop&&lijst&&(lijst.compareDocumentPosition(knop)&Node.DOCUMENT_POSITION_FOLLOWING));
      return {scherm,stuk,vormen,fout:SES.log.filter(x=>!x.goed).length,items,lijstVoorKnop,jong:!!SES.jong}
    },naam);
    r.vormen.forEach(v=>vormenGezien.add(v));
    const tag=`${app}, ${naam}`;
    ok(!r.stuk,`${tag}: nakijken werkt voor elke vorm ${r.stuk}`);
    ok(r.scherm==='uitslag'&&r.fout>0&&r.items.length===r.fout,`${tag}: evenveel items in de lijst als foute vragen (${r.items.length} van ${r.fout})`);
    const zonder=k=>r.items.filter(x=>x[k].length<(k==='uitleg'?10:1)).length;
    ok(zonder('vraag')===0,`${tag}: elke foute vraag toont de vraag (${zonder('vraag')} zonder)`);
    ok(zonder('jouw')===0,`${tag}: elke foute vraag toont jouw antwoord (${zonder('jouw')} zonder)`);
    ok(zonder('goed')===0,`${tag}: elke foute vraag toont het goede antwoord (${zonder('goed')} zonder)`);
    ok(zonder('uitleg')===0,`${tag}: elke foute vraag heeft uitleg (${zonder('uitleg')} zonder)`);
    if(r.jong) ok(r.lijstVoorKnop,`${tag}: "Kijk nog eens" staat boven de knop Verder`);
    if(r.items.length){
      const eerste=p.locator('.foutenlijst details.fout-open').first();
      await eerste.locator('summary').click(); await p.waitForTimeout(150);
      ok(await eerste.evaluate(e=>e.open&&e.querySelector('.anders').getBoundingClientRect().height>0),`${tag}: openklikken laat de uitleg zien`);
      const breed=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
      ok(breed<=1,`${tag}: niets steekt buiten het scherm (${breed}px)`); if(breed>1) console.log("  te breed: ", await p.evaluate(()=>[...document.querySelectorAll("body *")].filter(e=>e.getBoundingClientRect().right>document.documentElement.clientWidth+1).slice(-3).map(e=>e.tagName+"."+e.className+" "+Math.round(e.getBoundingClientRect().width)+" "+(e.textContent||"").slice(0,80)).join(" || ")));
      if(process.env.FOTO) await p.screenshot({path:`${process.env.FOTO}/${app}-${naam.replace(' ','')}.png`,fullPage:true}) }
    ok(!errs.length,`${tag}: geen fouten in de pagina ${errs.join(' | ')}`);
    await c.close() }
  await b.close();
  ok(['mc','tik','volgorde'].every(v=>vormenGezien.has(v)),`vormen in de test: ${[...vormenGezien].join(', ')}`);
  console.log(fouten?`✗ ${fouten} fout(en)`:'✓ Leer van je fouten werkt op telefoon, tablet en computer'); process.exit(fouten?1:0)
})();
