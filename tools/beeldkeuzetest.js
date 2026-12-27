// Keuzes die tekeningen zijn (b8r-figuren.js) moeten op een smalle telefoon binnen het scherm blijven.
// Gebruik: node tools/beeldkeuzetest.js [poort]   (keuring 27-12: op 360-420 px stak kolom B/D eruit)
const {chromium}=require('playwright');
const poort=process.argv[2]||8765;
(async()=>{ const b=await chromium.launch(); let fout=0, getest=0;
  for(const breed of [320,360,390,420,768]){
    const p=await b.newPage({viewport:{width:breed,height:800}});
    await p.goto(`http://127.0.0.1:${poort}/index.html`); await p.waitForTimeout(1200);
    const r=await p.evaluate(()=>{ S=Object.assign(nieuweStaat(),{naam:'Testkind',niv:6,max:6});
      const lijst=THEMAS.flatMap(t=>t.vragen.filter(q=>q.optBeeld).map(q=>[t.id+'.'+q.niv,q.vraag])), uit=[];
      for(const [ld,vraag] of lijst){ let it=null;
        for(let s=0;s<300&&!it;s++){ const x=maakItem(ld,{trede:3,vorm:'mc',bron:'oefen'}); if(x&&x.vorm==='mc'&&String(x.vraag).includes(vraag.slice(0,25))) it=x }
        if(!it){ uit.push({ld,vraag,mis:'niet gemaakt'}); continue }
        startOefen({modus:'slim',n:10}); toonItem(it);
        const vw=document.documentElement.clientWidth, sw=document.documentElement.scrollWidth;
        const opt=[...document.querySelectorAll('.optie')].map(o=>o.getBoundingClientRect());
        const te=opt.filter(o=>o.right>vw+1||o.left<-1).length, svg=document.querySelectorAll('.optie svg.optbeeld').length;
        uit.push({ld,vraag,sw,vw,te,svg}) }
      return uit });
    for(const x of r){ getest++;
      if(x.mis){ console.log(`✗ ${breed}px ${x.ld}: ${x.mis}`); fout++; continue }
      if(x.sw>x.vw+1||x.te||x.svg<2){ console.log(`✗ ${breed}px ${x.ld} "${x.vraag}": pagina ${x.sw}px op scherm ${x.vw}px, ${x.te} keuzes buiten beeld, ${x.svg} tekeningen`); fout++ } }
    await p.close() }
  await b.close();
  console.log(fout?`✗ ${fout} van ${getest} keer past een plaatjeskeuze niet op het scherm`:`✓ plaatjeskeuzes passen op 320-768 px (${getest} keer getest)`);
  process.exit(fout?1:0) })();
