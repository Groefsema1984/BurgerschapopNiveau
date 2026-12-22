// Burgerschap op Niveau © 2026 Op Niveau. Browsertest Trucdetector (prebunking, grote ronde 22-12).
// Controleert: knop op het dashboard vanaf niveau 5 (niet op niveau 4), de hele route met goede antwoorden,
// precies één goed antwoord per opdracht, de leesnorm (hooguit 15 woorden per zin), de vorm-afwisseling
// (nooit 3 keer meerkeuze achter elkaar) en dat de module NIETS bewaart.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/trucdetectortest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const profiel=n=>`localStorage.setItem('burgniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 7',niv:${n},max:${n},ver:3,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()}))`;
(async()=>{
  const b=await chromium.launch(); const errs=[];
  const maak=async n=>{ const c=await b.newContext({viewport:{width:1000,height:900}});
    await c.addInitScript(`window.TON_ENDPOINT=''; if(!localStorage.getItem('burgniveau-v1')) ${profiel(n)}`);
    await c.route(/unsplash|script\.google|supabase/,r=>r.abort()); const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); return p };
  // niveau 4: geen knop
  const p4=await maak(4); await p4.goto(URL); await p4.waitForTimeout(700);
  ok(!(await p4.evaluate(()=>/Trucdetector/.test(document.body.innerHTML))),'niveau 4: geen Trucdetector op het dashboard');
  // niveau 5: knop en de hele route
  const p=await maak(5); await p.goto(URL); await p.waitForTimeout(700);
  ok(await p.evaluate(()=>/Trucdetector/.test(document.body.innerHTML)),'niveau 5: Trucdetector op het dashboard');
  // inhoud: leesnorm, één goed antwoord, vormen
  const r=await p.evaluate(()=>{
    const zinnen=[], wc=z=>z.split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w)).length;
    const neem=t=>String(t||'').replace(/([.!?])\s+(?=[A-Z"'(@])/g,'$1\n').split('\n').forEach(z=>{ z=z.trim(); if(z) zinnen.push(z) });
    NL_TRUCS.forEach(t=>[t.naam,t.kort,t.waarom,t.herken,t.vb].forEach(neem));
    const alle=[...Object.values(NL_LEER),...NL_HERKEN,...NL_LATERAAL];
    alle.forEach(o=>[o.bericht,o.vraag,o.uitleg,...(o.keuzes||[]),...(o.delen||[]),...(o.stappen||[]),...Object.values(o.fout||{})].forEach(neem));
    const lang=zinnen.filter(z=>wc(z)>15);
    const eenGoed=alle.every(o=>o.stappen||(o.keuzes&&o.keuzes[o.goed]!=null)||(o.delen&&o.delen[o.goed]!=null)||(['kies','twee'].includes(o.vorm)&&(NL_TRUC[o.goed]||['nieuws','truc'].includes(o.goed))));
    const dubbelKeuze=alle.some(o=>o.keuzes&&new Set(o.keuzes).size!==o.keuzes.length);
    // vormen in de volgorde waarin het kind ze krijgt
    const vormen=[...NL_TRUCS.map(t=>NL_LEER[t.id].vorm),...NL_HERKEN.map(o=>o.vorm),...NL_LATERAAL.map(o=>o.vorm)];
    let mc=0, max=0; vormen.forEach(v=>{ mc=(v==='kies'||v==='twee')?mc+1:0; max=Math.max(max,mc) });
    // elke foute keuze krijgt een eigen uitleg
    const zonder=[]; const bewaar=NL;
    alle.forEach(o=>{ let fout=[];
      if(o.keuzes) fout=o.keuzes.map((_,i)=>i).filter(i=>i!==o.goed);
      else if(o.delen) fout=o.delen.map((_,i)=>i).filter(i=>i!==o.goed);
      else if(o.vorm==='kies') fout=NL_TRUCS.map(t=>t.id).concat('nieuws').filter(x=>x!==o.goed);
      else if(o.vorm==='twee') fout=['truc','nieuws'].filter(x=>x!==o.goed);
      fout.forEach(x=>{ if(!(o.fout&&o.fout[x])) zonder.push((o.vraag||o.bericht).slice(0,30)+' → '+x) }) });  // eigen uitleg, niet de reserve
    NL=bewaar;
    // ook de reserve-uitleg bij een verkeerde truc moet binnen de leesnorm blijven
    NL_TRUCS.forEach(t=>neem('Bij '+t.naam.toLowerCase()+' geldt: '+t.kort));
    const lang2=zinnen.filter(z=>wc(z)>15);
    return {lang:lang2,eenGoed,dubbelKeuze,max,n:alle.length,zonder};
  });
  ok(!r.lang.length,'leesnorm: geen zin langer dan 15 woorden'+(r.lang.length?' ('+r.lang.join(' | ')+')':''));
  ok(r.eenGoed,'elke opdracht heeft een goed antwoord dat bestaat');
  ok(!r.dubbelKeuze,'geen dubbele keuzes');
  ok(!r.zonder.length,'elke foute keuze heeft een eigen uitleg'+(r.zonder.length?' ('+r.zonder.join(' | ')+')':''));
  ok(r.max<=2,'nooit 3 keer meerkeuze achter elkaar (max '+r.max+')');
  // route: alles goed beantwoorden, en meten of er iets bewaard wordt
  const res=await p.evaluate(async()=>{
    const voor=JSON.stringify(Object.entries(localStorage).filter(([k])=>!/^burgniveau-v1$/.test(k)).sort());
    const gezet=[]; const orig=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){ gezet.push(k); return orig.call(this,k,v) };
    const wacht=()=>new Promise(r=>setTimeout(r,20));
    nlStart(); await wacht(); let stappen=0;
    while(NL.stap<4&&stappen<80){ stappen++;
      const o=nlOpdracht();
      if(!o||NL.antw!=null){ nlVerder(); await wacht(); continue }
      if(o.vorm==='volg'){ for(let i=0;i<o.stappen.length;i++){ nlVolgTik(i); await wacht() } }
      else nlAntwoord(o.goed);
      await wacht();
      if(!NL.ok) return {fout:'goed antwoord telde als fout: '+JSON.stringify(o).slice(0,80)};
    }
    const eind=document.body.innerText;
    Storage.prototype.setItem=orig;
    const na=JSON.stringify(Object.entries(localStorage).filter(([k])=>!/^burgniveau-v1$/.test(k)).sort());
    return {stap:NL.stap,goed:NL.goed,tot:NL.tot,eind:/Je had \d+ van de \d+ goed/.test(eind),gezet:[...new Set(gezet)],zelfde:voor===na};
  });
  ok(!res.fout,res.fout||'alle goede antwoorden tellen als goed');
  ok(res.stap===4&&res.goed===res.tot&&res.tot===16,'hele route doorlopen: '+res.goed+' van '+res.tot+' goed');
  ok(res.eind,'eindscherm toont de score');
  ok(res.zelfde&&!res.gezet.some(k=>!/^burgniveau-v1$/.test(k)),'niets bewaard door de Trucdetector'+(res.gezet.length?' (sleutels: '+res.gezet.join(', ')+')':''));
  // fout antwoord geeft rode uitleg
  const f=await p.evaluate(async()=>{ nlStart(); nlVerder(); nlVerder(); nlAntwoord(1); const t=document.body.innerText;
    return {ok:NL.ok,uitleg:/Het goede antwoord:/.test(t)&&/alleen het feit/.test(t),lees:nlTekstVoor('#nlFb'),kaart:nlTekstVoor()} });
  ok(f.ok===false&&f.uitleg,'fout antwoord: eigen uitleg bij die keuze en het goede antwoord');
  ok(f.lees&&!/Lees voor|Verder/.test(f.lees),'voorlezen feedback zonder knoppen');
  ok(f.kaart&&!/Lees voor/.test(f.kaart)&&/Welke kop/.test(f.kaart),'voorlezen opdracht zonder knoppen, met de vraag');
  // thema Nepnieuws heeft de knop
  ok(await p.evaluate(()=>{ go('thema',{th:TH.desinfo.nr}); return /Trucdetector/.test(document.body.innerText) }),'thema nepnieuws: knop Trucdetector');
  // hash-link
  await p.goto(URL+'#trucdetector'); await p.reload(); await p.waitForTimeout(600);
  ok(await p.evaluate(()=>scherm==='nepnieuwslab'),'link #trucdetector opent de Trucdetector');
  ok(!errs.length,'geen JavaScript-fouten'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
  await b.close();
  if(fouten){ console.log(fouten+' fout(en)'); process.exit(1) } console.log('Alle Trucdetector-tests geslaagd');
})();
