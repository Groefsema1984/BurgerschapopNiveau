// Burgerschap op Niveau © 2026 Op Niveau. Browsertest inloggen met het schoolkaartje (scholenplatform):
// ?school=KU toont het kaartjesscherm, de code gaat naar de functie school (app=burgerschap), daarna slaat de app daar op.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/schoolkaartjetest.js
const {chromium}=require('playwright');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:900}});
  await c.addInitScript(()=>{ localStorage.setItem('burgniveau-dev','0') });
  const verzoeken=[];
  await c.route(/functions\/v1\/school/,async r=>{ const u=r.request().url(), d=JSON.parse(r.request().postData()||'{}'); verzoeken.push({u,d});
    if(d.actie==='activeer') return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(d.code.replace(/[^A-Z0-9]/gi,'').length===10&&d.code!=='FOUTE-CODE0'?{ok:true,id:'L-1',code:'tok',naam:'Nr 7',klas:'groep 6',klasnaam:'6A',school:'Testschool',staat:null}:{ok:false,fout:'Deze inlogcode kennen we niet.'})});
    // de server stuurt een opgeschoonde staat terug: zonder school, eigenNaam, naam en klasinst
    const st=d.staat?Object.assign({},d.staat,{upd:(d.staat.upd||0)+1000}):null; if(st){ delete st.school; delete st.eigenNaam; delete st.naam; delete st.klasinst; delete st.srv }
    return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,verwerkt:(d.events||[]).map(e=>e.eid),sv:1,staat:st})}) });
  await c.route(/unsplash|script\.google/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?school=KU'); await p.waitForTimeout(700);
  ok(await p.locator('#sCode').count()===1,'?school=KU toont het inlogscherm met het kaartje');
  await p.fill('#sCode','ABCDE-FGHJK'); await p.click('#sStart'); await p.waitForTimeout(800);
  const act=verzoeken.find(v=>v.d.actie==='activeer');
  ok(act&&/app=burgerschap/.test(act.u),'inlogcode gaat naar de functie school met app=burgerschap');
  const s=await p.evaluate(()=>({id:S.id,naam:S.naam,school:S.school,srv:S.srv}));
  ok(s.id==='L-1'&&s.naam==='Nr 7'&&s.school&&s.school.naam==='Testschool'&&/functions\/v1\/school/.test(s.srv),'ingelogd als leerlingnummer, geen naam van de server');
  await p.evaluate(()=>{ go('account') }); await p.waitForTimeout(200);
  const acc=await p.locator('#app').innerText(); ok(/Schoolaccount/i.test(acc)&&/Testschool/.test(acc),'account toont het schoolaccount: '+acc.slice(0,80).replace(/\n/g,' '));
  await p.fill('#sNaam','Sam'); await p.evaluate(()=>schoolEigenNaam()); await p.waitForTimeout(200);
  ok(await p.evaluate(()=>S.naam==='Sam'&&S.eigenNaam==='Sam'),'eigen voornaam blijft op dit apparaat');
  await p.evaluate(async()=>{ S.klasinst={toetsVrij:false}; S.upd=Date.now(); await sync() }); await p.waitForTimeout(300);
  const sy=verzoeken.filter(v=>v.d.actie==='sync2').pop();
  ok(sy&&/app=burgerschap/.test(sy.u),'opslaan gaat naar de functie school');
  ok(sy&&sy.d.staat&&!JSON.stringify(sy.d).includes('"Sam"'),'de eigen voornaam gaat niet naar de server');
  const na=await p.evaluate(()=>({naam:S.naam,eigen:S.eigenNaam,school:S.school&&S.school.naam,srv:S.srv,ki:S.klasinst&&S.klasinst.toetsVrij}));
  ok(na.naam==='Sam'&&na.eigen==='Sam'&&na.school==='Testschool'&&/functions\/v1\/school/.test(na.srv)&&na.ki===false,'na een opgeschoonde staat van de server blijven school, voornaam en klasinstellingen staan: '+JSON.stringify(na));
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close();
  console.log(fouten?`\n${fouten} schoolkaartjetest(s) mislukt`:'\nInloggen met het schoolkaartje werkt'); process.exit(fouten?1:0);
})();
