// Voormeting en nameting (volgorde) (keuring 16, 1-1-2027): nooit 3x meerkeuze op rij, de voormeting bewaart de leerdoelen van de echte rij,
// en de nameting meet precies dezelfde leerdoelen in dezelfde vormen.
const {chromium}=require('playwright'); const poort=process.argv[2]||'8765';
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); await p.goto(`http://127.0.0.1:${poort}/index.html`); await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{ const out=[]; let fout=0; toetsKlokStart=()=>{}; volgendeItem=()=>{};
    const drie=v=>v.some((x,i)=>i>=2&&x.vorm==='mc'&&v[i-1].vorm==='mc'&&v[i-2].vorm==='mc');
    for(const niv of [1,3,6,9,12]){ let d=0, a=0, f=0; for(let t=0;t<10;t++){
      S=Object.assign(nieuweStaat(),{naam:'Testkind',niv,max:niv,plaatsing:{niv}}); S.meting={}; startMeting('Voormeting');
      const v=SES.items, lds=SES.meting.lds, vormen=SES.meting.vormen; if(drie(v)) d++; if(v.map(x=>x.ld).join()!==lds.join()) a++;
      S.meting={voor:{niv,lds,vormen}}; startMeting('Nameting'); const w=SES.items; if(drie(w)) d++;
      if(w.map(x=>x.ld).sort().join()!==lds.slice().sort().join()) a++; if(w.map(x=>x.vorm).join()!==vormen.join()) f++ }
      if(d||a) fout++; out.push(`${d||a?'✗':'✓'} niveau ${niv}: 3x meerkeuze op rij ${d}/20, andere leerdoelen ${a}/20, andere vorm in nameting ${f}/10`) }
    return {out,fout} });
  console.log(r.out.join('\n')); console.log(r.fout?'✗ meting: niet in orde':'✓ meting: geen 3x meerkeuze op rij, zelfde leerdoelen'); await b.close(); process.exit(r.fout?1:0) })();
