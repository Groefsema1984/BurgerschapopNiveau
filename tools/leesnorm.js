// leesnorm per zin (kwaliteitsronde 14-12): groep 3-4 max 8 woorden, groep 5-6 max 12, groep 7-8 max 15
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const url=process.argv[2];const b=await chromium.launch();const p=await b.newPage();
await p.route(/supabase|google|op-niveau\.nl/,r=>r.abort());await p.goto(url);await p.waitForTimeout(1500);
const N=+(process.env.LEESNORM_N||30);const r=await p.evaluate((N)=>{const txt=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 const NORM=n=>n<=2?8:n<=4?12:n<=6?15:20;  /* ronde 28-12: ook vo (niveau 7-12) max 20 woorden */const uit={};
 const zinnen=s=>txt(s).replace(/\[([^\]]*)\]\{[^}]*\}/g,'$1').split(/(?<=[.?!]["”']?)\s+(?=[A-Z0-9'"“])/u).map(z=>z.trim()).filter(Boolean);
 const wc=z=>z.split(/\s+/).filter(w=>/[\p{L}\d]/u.test(w)).length;
 for(const ld of LDS){const norm=NORM(ld.niv);if(!norm)continue;
  const add=(z,soort)=>{if(/^[^:]{1,40}:\s*([^,.]{1,40},\s*){2,}/.test(z))return; // woordenlijst, geen zin
   const w=wc(z);if(w>norm){const k=ld.niv+'|'+z;uit[k]=uit[k]||{niv:ld.niv,ld:ld.id,soort,w,z};}};
  zinnen(ld.uitleg).forEach(z=>add(z,'uitleg LD'));
  for(let i=0;i<N;i++){let it;try{it=maakItem(ld.id,{seed:900+i*7919,trede:i%5})}catch(e){continue}
   zinnen(typeof vraagTekstVan==='function'?vraagTekstVan(it):it.vraag).forEach(z=>add(z,'vraag'));
   (it.opties||[]).forEach(o=>{zinnen(o.t).forEach(z=>add(z,'keuze'));zinnen(o.fb||o.uitleg).forEach(z=>add(z,'uitleg fout'))});
   zinnen(it.uitleg||it.goedUitleg).forEach(z=>add(z,'uitleg'));}}
 if(typeof THEMAS!=='undefined') for(const t of THEMAS) for(const q of [].concat(t.vragen||[],t.tik||[],t.volg||[],t.sab||[])){ const norm=NORM(q.niv); if(!norm)continue;   // ronde 28-12: alle themavragen, tik, volgorde en Saboteur altijd meten (de steekproef miste er 213)
  const add=(z,soort)=>{const w=wc(z);if(w>norm){const k=q.niv+'|'+z;uit[k]=uit[k]||{niv:q.niv,ld:t.id,soort,w,z};}};
  zinnen(q.vraag).forEach(z=>add(z,'vraag'));zinnen(q.intro).forEach(z=>add(z,'vraag'));(q.stappen||[]).forEach(x=>zinnen(x).forEach(z=>add(z,'vraag')));zinnen(q.uitleg).forEach(z=>add(z,'uitleg'));Object.values(q.ffb||{}).forEach(f=>zinnen(f[0]).forEach(z=>add(z,'uitleg fout'))); }
 return Object.values(uit)},N);
const per={};for(const x of r){per[x.niv]=per[x.niv]||{};per[x.niv][x.soort]=(per[x.niv][x.soort]||0)+1}
console.log('leesnorm: '+r.length+' unieke zinnen boven de norm');for(const [n,s] of Object.entries(per))console.log(' niveau '+n+': '+Object.entries(s).map(([k,v])=>k+' '+v).join(', '));
if(process.argv[3]&&!process.argv[3].startsWith('--'))fs.writeFileSync(process.argv[3],r.sort((a,b)=>a.niv-b.niv||a.ld.localeCompare(b.ld)).map(x=>`${x.niv}\t${x.ld}\t${x.soort}\t${x.w}\t${x.z}`).join('\n'));
const mi=process.argv.indexOf('--max');const max=mi>0?+process.argv[mi+1]:null;
await b.close();if(max!==null&&r.length>max){console.log('✗ meer dan '+max+' zinnen boven de leesnorm');process.exit(1)}})();
