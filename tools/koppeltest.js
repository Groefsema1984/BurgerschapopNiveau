// Burgerschap op Niveau © 2026 Op Niveau. Lanceertest koppelen (zelfde flow als Engels op Niveau):
// 1) een koppellink ?koppel=CODE koppelt dit apparaat bij de ouderomgeving (app=burgerschap) en haalt de code uit het adres;
// 2) bij opslaan gaat het leerlingdossier mee (alleen getallen: niveau, procent, zes domeinen);
// 3) kent de server het apparaat niet meer (401), dan het scherm "niet meer gekoppeld";
// 4) in de schil van op-niveau.nl (?schil=1) staat de knop "← Alle vakken" met de voortgang ?vg=burgerschap~n~p~d1..d6;
// 5) stem Aoede: het voorlezen vraagt de stemserver om de zin.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/koppeltest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext(); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  const req=[]; let mode='ok';
  await p.route(/pgdnappzbdlukhtjpkhk\.supabase\.co/,async r=>{ const u=r.request().url(); const d=JSON.parse(r.request().postData()||'{}'); req.push({u,d});
    if(/\/stem/.test(u)) return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,url:'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA'})});
    if(d.actie==='koppel') return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,id:'G-TEST',code:'K1',naam:'Kind',klas:'groep 7',toegang:{ok:true,tot:Date.now()+9e9}})});
    if(mode==='401') return r.fulfill({status:401,contentType:'application/json',body:'{"ok":false,"fout":"Onbekend apparaat"}'});
    return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,verwerkt:[],toegang:{ok:true,tot:Date.now()+9e9}})}) });
  await p.goto(URL+'?koppel=ABCD-EFGH'); await p.waitForTimeout(1500);
  const k=req.find(x=>x.d.actie==='koppel');
  ok(k&&/app=burgerschap/.test(k.u)&&String(k.d.code).replace(/-/g,'')==='ABCDEFGH','koppellink koppelt bij de ouderomgeving met app=burgerschap');
  const s=await p.evaluate(()=>({scherm,gezin:S&&S.gezin,url:location.href}));
  ok(s.gezin&&s.scherm==='instapIntro'&&!/koppel=/.test(s.url),'na koppelen: gekoppeld, instaptoets, code uit het adres ('+s.scherm+')');
  await p.evaluate(()=>{ S.niv=5; bewaar(); sync() }); await p.waitForTimeout(1200);
  const sy=req.filter(x=>x.d.actie==='sync2').pop();
  ok(sy&&sy.d.vak&&sy.d.vak.n===5&&sy.d.vak.d.length===6&&!JSON.stringify(sy.d.vak).match(/Kind/),'dossier gaat mee bij opslaan (alleen getallen, zes domeinen)');
  mode='401'; await p.evaluate(()=>{ S.upd=Date.now(); sync() }); await p.waitForTimeout(1200);
  ok(await p.evaluate(()=>scherm==='gezinGesloten'&&S.toegang&&S.toegang.status==='ontkoppeld'),'server kent het apparaat niet meer: scherm "niet meer gekoppeld"');
  // ongeldige of verlopen koppellink: de fout blijft op het scherm staan
  const p4=await c.newPage(); p4.on('pageerror',e=>errs.push(e.message));
  await p4.addInitScript(()=>{ try{ localStorage.clear() }catch(e){} });
  await p4.route(/pgdnappzbdlukhtjpkhk\.supabase\.co/,r=>r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({ok:false,fout:'Deze koppelcode klopt niet of is verlopen.'})}));
  await p4.goto(URL+'?koppel=ZZZZ-ZZZZ'); await p4.waitForTimeout(7500);
  const ui=await p4.evaluate(()=>{ const u=document.getElementById('gzUitleg'); return u?u.textContent:'' });
  ok(/Koppelen lukte niet/.test(ui)&&/klopt niet/.test(ui)&&!/Even geduld/.test(ui),'verlopen koppellink: fout blijft op het scherm staan');
  await p4.close();
  // schil van op-niveau.nl
  const p2=await c.newPage(); p2.on('pageerror',e=>errs.push(e.message));
  await p2.route(/supabase\.co/,r=>r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'}));
  // ?test=1: de voorpagina zelf gaat in de app terug naar alle vakken; via de instaptoets blijft het vak open
  await p2.goto(URL+'?schil=1&test=1'); await p2.waitForTimeout(800);
  await p2.evaluate(()=>{ S=nieuweStaat(); Object.assign(S,{id:'P-1',naam:'Proef',klas:'groep 7',niv:4,demo:true}); bewaar(false); go('home') }); await p2.waitForTimeout(300);
  const h=await p2.evaluate(()=>{ const a=document.getElementById('opnAlle'); return a&&!a.hidden?a.href:'' });
  ok(/vg=burgerschap~4~\d+~\d+\.\d+\.\d+\.\d+\.\d+\.\d+/.test(decodeURIComponent(h)),'knop "Alle vakken" met voortgang terug: '+decodeURIComponent(h).replace(/^.*\?/,'?').slice(0,80));
  // stem Aoede
  req.length=0; await p.evaluate(()=>{ go('home'); spreek('Wat is een gemeenteraad?') }); await p.waitForTimeout(1000);
  ok(req.some(x=>/\/stem/.test(x.u)&&x.d.t==='Wat is een gemeenteraad?'),'voorlezen gebruikt de stem Aoede');
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close(); console.log(fouten?`\n${fouten} test(s) mislukt`:'\nAlle koppeltests geslaagd'); process.exit(fouten?1:0);
})();
