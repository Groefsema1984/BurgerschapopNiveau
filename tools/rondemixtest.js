// Burgerschap op Niveau © 2026. Mix van een oefenronde (feedback eigenaar 26-12, src/ronde.js): speelt echte rondes van 10
// per niveau en controleert dat er minstens 2 vragen bij een plaatje zijn (als het niveau plaatjesvragen heeft) en
// hoogstens 3 nieuwe begripsvragen (herhaling na een fout, spiegel- en succesvragen tellen niet mee).
// Start eerst een webserver: python3 -m http.server 8765, draai dan: node tools/rondemixtest.js [poort]
const {chromium}=require('playwright');
// Vaste normen (niet uit de app gelezen) en een vaste seed, zodat de test niet op de grens wiebelt (keuring 16, F6/F7).
const MIN_BEELD=2, MAX_BEGRIP=3, RONDES_PER_NIVEAU=10, TOLERANTIE=0.05;
(async()=>{ const b=await chromium.launch(), p=await b.newPage({viewport:{width:390,height:800}});
  await p.addInitScript(()=>{ let a=20261226; Math.random=()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296 } });
  await p.goto('http://127.0.0.1:'+(process.argv[2]||8765)+'/index.html'); await p.waitForTimeout(1500);
  const r=await p.evaluate(([MIN_BEELD,MAX_BEGRIP,RONDES])=>{ const kopie=S?JSON.parse(JSON.stringify(S)):null, mis=[]; let rondes=0, fig=0, begrip=0;
    const intro=()=>{ if(typeof INTRO_IT!=='undefined'&&INTRO_IT){ param={th:introThema(INTRO_IT).nr,niv:introNiv(INTRO_IT)}; introKlaar() } };
    for(let niv=1;niv<=12;niv++){ S=Object.assign({},kopie||{},{niv,max:niv,ld:{},fb:{},intro:{}});
      for(let ronde=0;ronde<RONDES;ronde++){ Q=null; startOefen({modus:'slim',n:10}); intro(); let stap=0, f=0, bg=0; rondes++;
        while(SES&&SES.soort==='oefen'&&Q&&Q.it&&stap<30){ stap++; const it=Q.it;
          if(it.fig) f++; if(/\.\d+[bw]$/.test(it.ld)&&['nieuw','oefen',undefined].includes(it.bron)&&!it.tussen) bg++;
          Q.klaar=true; const res={goed:Math.random()<.7,zeker:true,gegeven:'',juist:''}; try{ verwerk(it,res) }catch(e){} if(!it.tussen) SES.res.push(res.goed); SES.recent.push(it.ld);
          toonFeedback(it,res); if(document.querySelector('button[onclick="naarSpiegel()"]')) naarSpiegel(); else naVraag(); intro(); if(!Q||Q.it===it) break }
        fig+=f; begrip+=bg;
        if(beeldLds(niv).length&&f<MIN_BEELD) mis.push('niveau '+niv+' ronde '+(ronde+1)+': '+f+' plaatjes');
        if(bg>MAX_BEGRIP) mis.push('niveau '+niv+' ronde '+(ronde+1)+': '+bg+' nieuwe begripsvragen') } }
    S=kopie; return {mis,rondes,fig,begrip} },[MIN_BEELD,MAX_BEGRIP,RONDES_PER_NIVEAU]);
  await b.close();
  r.mis.slice(0,20).forEach(x=>console.log('  buiten de regel: '+x));
  // een enkele ronde kan net missen (bijv. geen plaatjesvraag zonder tweeling); meer dan 5% is een fout
  const ok=r.mis.length<=Math.floor(r.rondes*TOLERANTIE);
  console.log((ok?'✓':'✗')+` ${r.rondes} rondes: gemiddeld ${(r.fig/r.rondes).toFixed(1)} plaatjes en ${(r.begrip/r.rondes).toFixed(1)} nieuwe begripsvragen per ronde (${r.mis.length} rondes buiten de regel)`);
  process.exit(ok?0:1) })();
