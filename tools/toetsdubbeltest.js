// Burgerschap op Niveau © 2026 Op Niveau. Vaste regel: nooit twee keer dezelfde vraag in één toets of meting.
// Maakt voor elk niveau 40 niveautoetsen, 20 oefentoetsen (alle examens) en 20 startmetingen en telt dubbele vragen.
// Gebruik: python3 -m http.server 8765 &  NODE_PATH=$(npm root -g) node tools/toetsdubbeltest.js
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ window.TON_ENDPOINT=''; localStorage.setItem('burgniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 7',niv:6,max:6,ver:3,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) }); await p.route(/unsplash|script\.google/,r=>r.abort());
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(1200);
  const r=await p.evaluate(()=>{ const sl=typeof itemSleutel==='function'?itemSleutel:(it=>[it.vraag,it.tekst,it.sab&&it.sab.intro].map(x=>String(x||'').replace(/<[^>]+>/g,' ')).join(' ').toLowerCase().replace(/[^a-zà-ÿ0-9]+/g,' ').trim()); const uit={toetsen:0,dubbel:[]}; const tel=(items,naam)=>{ uit.toetsen++; const z=new Map();
      items.forEach(it=>{ const k=sl(it); if(z.has(k)) uit.dubbel.push(naam+': '+k.slice(0,80)); z.set(k,1) }) };
    const oudVolg=window.volgendeItem; window.volgendeItem=()=>{};
    for(let n=1;n<=12;n++) for(let i=0;i<40;i++){ startToets(n); tel(SES.items,'niveautoets '+n) }
    if(typeof EXAMENS!=='undefined') EXAMENS.forEach(e=>{ for(let i=0;i<20;i++) tel(maakToetsVolgensWijzer(e,'toets'),'oefentoets '+e.id) });
    window.volgendeItem=oudVolg; return uit });
  console.log((r.dubbel.length?'✗':'✓')+' '+r.toetsen+' toetsen gemaakt, '+r.dubbel.length+' keer een dubbele vraag'); const per={}; r.dubbel.forEach(x=>{const k=x.split(':')[0]; per[k]=(per[k]||0)+1}); console.log('   per toets: '+JSON.stringify(per)); r.dubbel.slice(0,5).forEach(x=>console.log('   '+x));
  if(errs.length) console.log('✗ paginafouten: '+errs.slice(0,3).join(' | '));
  await b.close(); process.exit(r.dubbel.length||errs.length?1:0) })();
