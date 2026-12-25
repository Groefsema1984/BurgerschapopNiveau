// Op Niveau © 2026. Uitleg vooraf dekt de begrippenvragen (feedback 25-12, keuring 16): elk begrip dat een begrippenvraag
// (kiezen, koppelen of invullen) vraagt, staat in de uitleg vooraf van dat thema en niveau. Eerst leren, dan oefenen.
// Start eerst een webserver: python3 -m http.server 8765, draai dan: node tools/introdekkingtest.js [poort]
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(), p=await b.newPage();
  await p.goto('http://127.0.0.1:'+(process.argv[2]||8765)+'/index.html'); await p.waitForTimeout(1200);
  const r=await p.evaluate(()=>{ const mis=[]; let n=0;
    for(const ld of LDS){ const m=ld.id.match(/^([a-z]+)\.(\d+)([bw])$/); if(!m) continue;
      const t=TH[m[1]], niv=+m[2], uit=introBegrippen(t,niv), namen=new Set(uit.map(x=>x[0].toLowerCase())), bet=new Set(uit.map(x=>Cap(x[1]).toLowerCase()));
      for(let i=0;i<40;i++){ const r=RNG(1000+i*7919), v=ld.gen(r); n++;
        if(m[3]==='w'){ if(!namen.has(v.b[0].toLowerCase())) mis.push(ld.id+' invullen: '+v.b[0]) }
        else { const g=String(v.goed).toLowerCase(); if(!namen.has(g)&&!bet.has(g)) mis.push(ld.id+' kiezen: '+v.goed);
          if(ld.koppel){ const k=ld.koppel(v,RNG(5000+i)); k.paren.forEach(([w])=>{ if(!namen.has(w.toLowerCase())) mis.push(ld.id+' koppelen: '+w) }) } } } }
    return {n,mis:[...new Set(mis)]} });
  await b.close();
  r.mis.slice(0,process.env.ALLES?999:15).forEach(x=>console.log('✗ '+x));
  console.log(r.mis.length?`✗ ${r.mis.length} begrippen gevraagd die niet in de uitleg vooraf staan`:`✓ uitleg vooraf dekt alle begrippenvragen (${r.n} vragen)`); process.exit(r.mis.length?1:0) })();
