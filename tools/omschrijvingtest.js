// Tweede omschrijving per begrip (src/inhoud/b8s-omschrijving2.js): klopt elke omschrijving met de regels?
// - het begrip bestaat; - het begrip of zijn stam staat niet in de omschrijving; - anders dan de eerste uitleg;
// - binnen de leesnorm van het laagste niveau waarop het begrip gevraagd wordt (groep 3-4: 8, 5-6: 12, 7-8: 15 woorden)
// - de vraag verschijnt echt: in 40 trekkingen van een begrip-invulvraag komen beide omschrijvingen voor
const {chromium}=require('playwright');
const poort=process.argv[2]||8765;
(async()=>{ const b=await chromium.launch(), p=await b.newPage();
  await p.goto(`http://127.0.0.1:${poort}/index.html`); await p.waitForTimeout(1200);
  const r=await p.evaluate(()=>{ const fout=[], alle=THEMAS.flatMap(t=>t.begrippen.map(x=>[t,x]));
    const NORM=n=>n<=2?8:n<=4?12:15, wc=z=>z.split(/\s+/).filter(w=>/[\p{L}\d]/u.test(w)).length;
    for(const [w,o] of Object.entries(OMSCHR2)){ const hit=alle.filter(([t,x])=>x[0]===w);
      if(!hit.length){ fout.push(`${w}: geen begrip met deze naam`); continue }
      const niv=Math.min(...hit.map(([t,x])=>x[2])), os=o.toLowerCase();
      for(const deel of w.toLowerCase().split(/[\s-]+/)) { const st=stam(deel); if(st.length>=4&&os.split(/[^\p{L}]+/u).some(z=>z.startsWith(st))) fout.push(`${w}: het woord "${deel}" staat (bijna) in de omschrijving`) }
      if(hit.some(([t,x])=>x[1].toLowerCase()===os)) fout.push(`${w}: gelijk aan de eerste uitleg`);
      if(wc(o)>NORM(Math.max(niv,4))) fout.push(`${w}: ${wc(o)} woorden, norm ${NORM(Math.max(niv,4))} (niveau ${niv})`) }
    // verschijnt de tweede omschrijving in de invulvraag?
    let gezien=0, getest=0;
    for(const ld of LDS.filter(l=>/\.\d+w$/.test(l.id))){ const s=new Set(), bs=new Set();
      for(let i=0;i<40;i++){ let it; try{ it=maakItem(ld.id,{seed:500+i*7919,trede:3}) }catch(e){continue} if(!it||!it.v||!it.v.b) continue; bs.add(it.v.b[0]); if(it.v.oms&&it.v.oms!==it.v.b[1]) s.add(it.v.b[0]) }
      if([...bs].some(x=>OMSCHR2[x])){ getest++; if(s.size) gezien++ } }
    return {fout,gezien,getest,n:Object.keys(OMSCHR2).length} });
  await b.close();
  r.fout.forEach(x=>console.log('✗ '+x));
  if(r.gezien<r.getest) console.log(`✗ de tweede omschrijving verscheen maar in ${r.gezien} van ${r.getest} invul-leerdoelen`);
  const ok=!r.fout.length&&r.gezien===r.getest;
  console.log(ok?`✓ ${r.n} tweede omschrijvingen in orde, ze verschijnen in ${r.gezien} invul-leerdoelen`:`✗ tweede omschrijvingen: ${r.fout.length} fouten`);
  process.exit(ok?0:1) })();
