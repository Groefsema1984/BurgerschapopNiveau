// Keuzes die tekeningen zijn (b8r-figuren.js) moeten op een smalle telefoon binnen het scherm blijven.
// Gebruik: node tools/beeldkeuzetest.js [poort]   (keuring 27-12: op 360-420 px stak kolom B/D eruit)
const {chromium}=require('playwright');
const poort=process.argv[2]||8765;
(async()=>{ const b=await chromium.launch(); let fout=0, getest=0; const kleinst={};
  for(const breed of [320,360,390,420,768]){
    const p=await b.newPage({viewport:{width:breed,height:800}});
    await p.goto(`http://127.0.0.1:${poort}/index.html`); await p.waitForTimeout(1200);
    const r=await p.evaluate(()=>{ S=Object.assign(nieuweStaat(),{naam:'Testkind',niv:6,max:6});
      const lijst=THEMAS.flatMap(t=>t.vragen.filter(q=>q.optBeeld).map(q=>[t.id+'.'+q.niv,q.vraag])), uit=[];   // hele vraagtekst: de eerste 25 tekens zijn bij alle kiesvragen gelijk
      for(const [ld,vraag] of lijst){ let it=null;
        for(let s=0;s<300&&!it;s++){ const x=maakItem(ld,{trede:3,vorm:'mc',bron:'oefen'}); if(x&&x.vorm==='mc'&&String(x.vraag)===vraag) it=x }
        if(!it){ uit.push({ld,vraag,mis:'niet gemaakt'}); continue }
        startOefen({modus:'slim',n:10}); toonItem(it);
        const vw=document.documentElement.clientWidth, sw=document.documentElement.scrollWidth;
        const opt=[...document.querySelectorAll('.optie')].map(o=>o.getBoundingClientRect());
        const te=opt.filter(o=>o.right>vw+1||o.left<-1).length, svgs=[...document.querySelectorAll('.optie svg.optbeeld')], svg=svgs.length, smal=Math.min(...svgs.map(e=>e.getBoundingClientRect().width));
        uit.push({ld,vraag,sw,vw,te,svg,smal:Math.round(smal)}) }
      return uit });
    for(const x of r){ getest++; if(!x.mis) kleinst[breed]=Math.min(kleinst[breed]??999,x.smal);
      if(x.mis){ console.log(`✗ ${breed}px ${x.ld}: ${x.mis}`); fout++; continue }
      const min=breed<=320?75:breed<=360?90:100;   // tekening moet groot genoeg zijn om bef en ambtsketen te zien
      if(x.sw>x.vw+1||x.te||x.svg<2||x.smal<min){ console.log(`✗ ${breed}px ${x.ld} "${x.vraag}": pagina ${x.sw}px op scherm ${x.vw}px, ${x.te} keuzes buiten beeld, ${x.svg} tekeningen, smalste tekening ${x.smal}px (min ${min})`); fout++ } }
    await p.close() }
  await b.close();
  console.log('smalste tekening per schermbreedte: '+Object.entries(kleinst).map(([b,w])=>b+'px: '+w+'px').join(', '));
  console.log(fout?`✗ ${fout} van ${getest} keer past een plaatjeskeuze niet op het scherm`:`✓ plaatjeskeuzes passen op 320-768 px (${getest} keer getest)`);
  process.exit(fout?1:0) })();
