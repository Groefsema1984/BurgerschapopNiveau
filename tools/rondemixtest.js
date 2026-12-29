// Burgerschap op Niveau © 2026. Mix van een oefenronde (feedback eigenaar 26-12, src/ronde.js): speelt echte rondes van 10
// per niveau en controleert dat er minstens 2 vragen bij een plaatje zijn (als het niveau plaatjesvragen heeft) en
// hoogstens 3 nieuwe begripsvragen (herhaling na een fout, spiegel- en succesvragen tellen niet mee) en (ronde 28-12)
// minstens 2 redeneervragen: waarom, argument, belang, wat doe je, wie wil wat.
// Start eerst een webserver: python3 -m http.server 8765, draai dan: node tools/rondemixtest.js [poort]
const {chromium}=require('playwright');
// Vaste normen (niet uit de app gelezen) en een vaste seed, zodat de test niet op de grens wiebelt (keuring 16, F6/F7).
const MIN_BEELD=2, MIN_REDENEER=2, MAX_BEGRIP=3, RONDES_PER_NIVEAU=10, TOLERANTIE=0.05;
// Drie seeds en een vaste datum: de uitslag hangt dan alleen van de code af (keuring 16, M3-10).
const SEEDS=[20261226,42,7];
async function draai(b,seed){ const p=await b.newPage({viewport:{width:390,height:800}});
  await p.clock.install({time:new Date('2026-12-26T08:00:00')});
  await p.addInitScript(seed=>{ let a=seed; Math.random=()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296 } },seed);
  await p.goto('http://127.0.0.1:'+(process.argv[2]||8765)+'/index.html'); await p.clock.runFor(1500);
  const r=await p.evaluate(([MIN_BEELD,MAX_BEGRIP,RONDES,MIN_RED])=>{ const kopie=S?JSON.parse(JSON.stringify(S)):null, mis=[]; let rondes=0, fig=0, begrip=0, red=0, vragen=0, mc=0;
    const RED=/(\bwaarom\b|\bargument|\breden\b|\bbelang\b|\bwelke waarden?\b|\bwat doe je\b|\bwat kun je\b|\bwat is hier\b|\bwat klopt (er )?niet\b|\bwie wil wat\b|\bwat is eerlijk\b)/i;
    // niveaus met weinig verschillende plaatjes (minder dan 16) hoeven er maar 1 per ronde (keuring 16, r3); de telling
    // gebeurt hier zelf, de norm staat vast in de test
    const sleutels=n=>{ const ks=new Set(); THEMAS.forEach(t=>t.vragen.filter(q=>(q.fig||q.optBeeld)&&q.niv<=n&&q.niv>=n-1).forEach(q=>ks.add(q.kern||q.vraag+'|'+q.goed))); return ks.size };
    const minBeeld=n=>sleutels(n)>=16?MIN_BEELD:1;
    const intro=()=>{ if(typeof INTRO_IT!=='undefined'&&INTRO_IT){ param={th:introThema(INTRO_IT).nr,niv:introNiv(INTRO_IT)}; introKlaar() } };
    for(let niv=1;niv<=12;niv++){ S=Object.assign(nieuweStaat(),{naam:'Testkind',niv,max:niv,plaatsing:{niv}});   // volledige staat, zoals een nieuw kind
      for(let ronde=0;ronde<RONDES;ronde++){ Q=null; startOefen({modus:'slim',n:10}); intro(); let stap=0, f=0, bg=0, rd=0, sc=0; rondes++;
        while(SES&&SES.soort==='oefen'&&Q&&Q.it&&stap<30){ stap++; const it=Q.it;
          if(it.fig||(it.vorm==='mc'&&it.v&&it.v.optBeeld)) f++; vragen++; if(it.vorm==='mc') mc++; if(it.bron==='succes') sc++;
          if(it.v&&!it.fig&&((it.vorm==='mc'&&RED.test(String(it.v.vraag||'')))||(it.vorm==='koppel'&&it.v.kp))) rd++; if(/\.\d+[bw]$/.test(it.ld)&&['nieuw','oefen',undefined].includes(it.bron)&&!it.tussen) bg++;
          Q.klaar=true; const res={goed:Math.random()<.7,zeker:true,gegeven:'',juist:''}; try{ verwerk(it,res) }catch(e){} if(!it.tussen) SES.res.push(res.goed); SES.recent.push(it.ld);
          toonFeedback(it,res); if(document.querySelector('button[onclick="naarSpiegel()"]')) naarSpiegel(); else naVraag(); intro(); if(!Q||Q.it===it) break }
        fig+=f; begrip+=bg; red+=rd;
        // een ronde met de noodrem (2 of meer succesvragen na fouten, ui.js) slaat de mix over: daar gaat succes voor
        if(redeneerLds(niv).length&&rd<MIN_RED&&sc<2) mis.push('niveau '+niv+' ronde '+(ronde+1)+': '+rd+' redeneervragen');
        if(beeldLds(niv).length&&f<minBeeld(niv)) mis.push('niveau '+niv+' ronde '+(ronde+1)+': '+f+' plaatjes');
        if(bg>MAX_BEGRIP) mis.push('niveau '+niv+' ronde '+(ronde+1)+': '+bg+' nieuwe begripsvragen') } }
    S=kopie; return {mis,rondes,fig,begrip,red,vragen,mc} },[MIN_BEELD,MAX_BEGRIP,RONDES_PER_NIVEAU,MIN_REDENEER]);
  await p.close(); return r }
(async()=>{ const b=await chromium.launch(); let alles=true;
  for(const seed of SEEDS){ const r=await draai(b,seed);
    r.mis.slice(0,5).forEach(x=>console.log('  seed '+seed+', buiten de regel: '+x));
    // een enkele ronde kan net missen (bijv. geen plaatjesvraag zonder tweeling); meer dan 5% is een fout
    // per regel apart: hoogstens 5% van de rondes buiten die regel (plaatjes, begrippen, redeneren)
    const perRegel=['plaatjes','begripsvragen','redeneervragen'].map(w=>r.mis.filter(x=>x.endsWith(' '+w)).length);
    const ok=perRegel.every(n=>n<=Math.floor(r.rondes*TOLERANTIE))&&r.red/r.vragen>=0.25; if(!ok) alles=false;   // en gemiddeld minstens 25% redeneren (panel 28-12)
    console.log((ok?'✓':'✗')+` seed ${seed}: ${r.rondes} rondes, gemiddeld ${(r.fig/r.rondes).toFixed(1)} plaatjes en ${(r.begrip/r.rondes).toFixed(1)} nieuwe begripsvragen per ronde, redeneren ${Math.round(100*r.red/r.vragen)}%, meerkeuze ${Math.round(100*r.mc/r.vragen)}% (buiten de regel: plaatjes ${perRegel[0]}, begrippen ${perRegel[1]}, redeneren ${perRegel[2]} rondes)`) }
  await b.close(); console.log(alles?'✓ rondemix: alle seeds binnen de regel':'✗ rondemix: niet alle seeds binnen de regel'); process.exit(alles?0:1) })();
