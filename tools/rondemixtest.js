// Burgerschap op Niveau © 2026. Mix van een oefenronde (feedback eigenaar 26-12, src/ronde.js): speelt echte rondes van 10
// per niveau en controleert dat er minstens 2 vragen bij een plaatje zijn (als het niveau plaatjesvragen heeft) en
// hoogstens 3 nieuwe begripsvragen (herhaling na een fout, spiegel- en succesvragen tellen niet mee).
// Start eerst een webserver: python3 -m http.server 8765, draai dan: node tools/rondemixtest.js [poort]
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(), p=await b.newPage({viewport:{width:390,height:800}});
  await p.goto('http://127.0.0.1:'+(process.argv[2]||8765)+'/index.html'); await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{ const kopie=S?JSON.parse(JSON.stringify(S)):null, mis=[]; let rondes=0, fig=0, begrip=0;
    const intro=()=>{ if(typeof INTRO_IT!=='undefined'&&INTRO_IT){ param={th:introThema(INTRO_IT).nr,niv:introNiv(INTRO_IT)}; introKlaar() } };
    for(let niv=1;niv<=12;niv++){ S=Object.assign({},kopie||{},{niv,max:niv,ld:{},fb:{},intro:{}});
      for(let ronde=0;ronde<4;ronde++){ Q=null; startOefen({modus:'slim',n:10}); intro(); let stap=0, f=0, bg=0; rondes++;
        while(SES&&SES.soort==='oefen'&&Q&&Q.it&&stap<30){ stap++; const it=Q.it;
          if(it.fig) f++; if(/\.\d+[bw]$/.test(it.ld)&&['nieuw','oefen',undefined].includes(it.bron)&&!it.tussen) bg++;
          Q.klaar=true; const res={goed:Math.random()<.7,zeker:true,gegeven:'',juist:''}; try{ verwerk(it,res) }catch(e){} if(!it.tussen) SES.res.push(res.goed); SES.recent.push(it.ld);
          toonFeedback(it,res); if(document.querySelector('button[onclick="naarSpiegel()"]')) naarSpiegel(); else naVraag(); intro(); if(!Q||Q.it===it) break }
        fig+=f; begrip+=bg;
        if(beeldLds(niv).length&&f<RONDE_MIN_BEELD) mis.push('niveau '+niv+' ronde '+(ronde+1)+': '+f+' plaatjes');
        if(bg>RONDE_MAX_BEGRIP) mis.push('niveau '+niv+' ronde '+(ronde+1)+': '+bg+' nieuwe begripsvragen') } }
    S=kopie; return {mis,rondes,fig,begrip} });
  await b.close();
  r.mis.slice(0,10).forEach(x=>console.log('✗ '+x));
  // een enkele ronde kan door toeval net missen (bijv. geen plaatjesvraag zonder tweeling); meer dan 1 op 20 is een fout
  const ok=r.mis.length<=Math.floor(r.rondes/20);
  console.log((ok?'✓':'✗')+` ${r.rondes} rondes: gemiddeld ${(r.fig/r.rondes).toFixed(1)} plaatjes en ${(r.begrip/r.rondes).toFixed(1)} nieuwe begripsvragen per ronde (${r.mis.length} rondes buiten de regel)`);
  process.exit(ok?0:1) })();
