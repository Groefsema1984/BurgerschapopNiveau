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
    // keuring 16 (25-12): kiezen uit 3 alleen met woorden van de uitleg die echt getoond is (eigen niveau); een buurniveau krijgt 4 keuzes
    // en nooit twee keuzes met dezelfde stam (gelijk behandelen / gelijke behandeling)
    const st=w=>String(w).toLowerCase().split(/\s+/).map(x=>{ x=x.replace(/[^a-z]/g,''); const m=/^(.{4,}?)(heid|ing|en|er|e|s)$/.exec(x); return m?m[1]:x }).join(' '), zelfdeStam=(a,b)=>a!==b&&st(a).length>=4&&st(a)===st(b);   // eigen kopie: de test controleert botst()
    const oudS=S; S={}; const oudSES=typeof SES!=='undefined'?SES:undefined; SES={soort:'oefen'};
    for(const ld of LDS){ const m=ld.id.match(/^([a-z]+)\.(\d+)([bw])$/); if(!m) continue; const t=TH[m[1]], niv=+m[2];
      for(const eigen of [niv-1,niv,niv+1]){ if(eigen<t.van) continue;
        S.intro={}; S.intro[t.id+'.g'+eigen]=1; S.ld={}; S.niv=eigen;
        const getoond=new Set(introBegrippen(t,eigen).flatMap(x=>[x[0].toLowerCase(),Cap(x[1]).toLowerCase()]));
        for(let i=0;i<20;i++){ const v=ld.gen(RNG(300+i*31)); n++;
          if(m[3]==='w'){ (v.fout||[]).forEach(f=>{ if(zelfdeStam(v.b[0],f)) mis.push(ld.id+' goed en fout met dezelfde stam: '+v.b[0]+' / '+f) }); continue }
          const opt=[v.goed].concat(v.fout).map(x=>String(x));
          if(eigen!==niv){ SES={soort:'toets'}; const w=ld.gen(RNG(300+i*31)); SES={soort:'oefen'}; if(w.fout.length!==v.fout.length) mis.push(ld.id+' buurniveau (eigen niveau '+eigen+') krijgt kiezen uit '+opt.length+' zonder getoonde uitleg') }
          if(eigen===niv&&opt.length<4&&opt.some(x=>!getoond.has(x.toLowerCase()))) mis.push(ld.id+' kiezen uit '+opt.length+' (eigen niveau '+eigen+') met woord buiten de getoonde uitleg: '+opt.find(x=>!getoond.has(x.toLowerCase())));
          if(/^Welk begrip/.test(v.vraag)) for(let c=1;c<opt.length;c++) if(zelfdeStam(opt[0],opt[c])) mis.push(ld.id+' goed en fout met dezelfde stam: '+opt[0]+' / '+opt[c]) } } }
    S=oudS; SES=oudSES;
    return {n,mis:[...new Set(mis)]} });
  // keuring 16 (H1, 25-12): in de echte volgorde (vraag gemaakt -> uitleg vooraf -> introKlaar) krijgt de eerste begripsvraag
  // al kiezen uit 3; de vraag wordt na de uitleg opnieuw gemaakt
  const echt=await p.evaluate(()=>{ const mis=[]; const oudS=S, oudSES=typeof SES!=='undefined'?SES:undefined, oudP=param;
    for(const ld of LDS){ const m=ld.id.match(/^([a-z]+)\.(\d+)b$/); if(!m||+m[2]>6) continue; const t=TH[m[1]], niv=+m[2];
      S=Object.assign({},oudS||{},{intro:{},ld:{},niv}); SES={soort:'oefen',n:10,i:0,res:[],ctx:{}};
      INTRO_IT=maakItem(ld.id,{}); param={th:t.nr,niv}; introKlaar();
      if(1+(Q.it.v.fout||[]).length>=4) mis.push(ld.id+' eerste vraag na de uitleg vooraf heeft '+(1+Q.it.v.fout.length)+' keuzes') }
    S=oudS; SES=oudSES; param=oudP; return mis });
  r.mis=r.mis.concat(echt);
  // keuring 16 (L1-2, 26-12): echte sessie (startOefen -> uitleg vooraf -> introKlaar): de getoonde eerste vraag staat in de tweelinglijst
  const tw=await p.evaluate(()=>{ const mis=[]; const oudS=S, oudP=param;
    for(const ld of LDS){ const m=ld.id.match(/^([a-z]+)\.(\d+)b$/); if(!m||+m[2]>6) continue; const niv=+m[2];
      S=Object.assign({},oudS||{},{intro:{},ld:{},niv,max:niv,fb:{}}); Q=null; startOefen({modus:'ld',ld:ld.id,niv});
      if(typeof INTRO_IT==='undefined'||!INTRO_IT) continue; param={th:introThema(INTRO_IT).nr,niv:introNiv(INTRO_IT)}; introKlaar();
      const k=tweelingSleutels(Q.it), laatste=(SES.tw||[]).slice(-1)[0]||[]; if(!k.every(x=>laatste.includes(x))) mis.push(ld.id+' eerste vraag na de uitleg staat niet in de tweelinglijst') }
    S=oudS; param=oudP; SES=null; return mis });
  r.mis=r.mis.concat(tw);
  await b.close();
  r.mis.slice(0,process.env.ALLES?999:15).forEach(x=>console.log('✗ '+x));
  console.log(r.mis.length?`✗ ${r.mis.length} fouten bij de uitleg vooraf (zie hierboven)`:`✓ uitleg vooraf dekt alle begrippenvragen (${r.n} vragen)`); process.exit(r.mis.length?1:0) })();
