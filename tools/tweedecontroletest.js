// Op Niveau © 2027. Tweede kwaliteitscontrole (2-1-2027, tegen-2): goede antwoorden die fout telden, tellen nu goed,
// en andere antwoorden worden daardoor niet vals goed.
// - typvragen: de nieuwe OOK_GOED-woorden tellen goed; elk ander begrip van het vak blijft fout (minstens 200 gevallen);
// - verbetervragen: elk extra goed antwoord uit tools/aanvulling-2e-controle.tsv telt goed (met de echte nakijkregel);
//   de foute zin zelf en de goede antwoorden van andere verbetervragen tellen fout.
// Start eerst een webserver (python3 -m http.server 8765), draai dan: node tools/tweedecontroletest.js
const {chromium}=require('playwright'); const fs=require('fs'), path=require('path');
const URL='http://127.0.0.1:'+(process.env.POORT||8765)+'/index.html';
const TYP=[['nettoloon','nettosalaris'],['civiel recht','burgerlijk recht'],['civiel recht','privaatrecht'],['delen','posten'],['delen','plaatsen'],
 ['rechtshandhaving','handhaving'],['journalist','verslaggever'],['vriend','vriendin'],['vrijheid van godsdienst','vrijheid van geloof'],
 ['vrijheid van meningsuiting','vrije meningsuiting'],['vrijheid van meningsuiting','vrijheid van mening'],['machtsbron','machtsmiddel'],['straf','sanctie'],
 ['basiswaarde','kernwaarde'],['foltering','marteling'],['buurt','wijk'],['verborgen reclame','sluikreclame'],['voorrangsprincipe','primaat van EU-recht'],
 ['discussie','debat'],['opiniestuk','column'],['AVG','privacywet'],['uitlachen','iemand uitlachen'],['lenen','geld lenen'],['kopen','iets kopen'],
 ['luisteren','goed luisteren'],['liegen','een leugen'],['vervuiling','vervuilen'],['schelden','uitschelden'],['politie','politieagenten'],
 ['chambre de réflexion','kamer van heroverweging']];
const rijen=fs.readFileSync(path.join(__dirname,'aanvulling-2e-controle.tsv'),'utf8').trim().split('\n').filter(r=>!r.startsWith('#')).slice(1).map(r=>r.split('\t'))
 .filter(([th,n])=>!(th==='inspraak'&&n==='5')&&!(th==='verkiezingen'&&n==='9'));   /* inspraak 5: zin herschreven (tegen-2); verkiezingen 9: 'geen kiesdrempel' telt bewust fout (verbeterruimtest, keuring 16) */
/* echte overlap tussen twee vragen: daar is het antwoord van de ene vraag ook bij de andere goed */
const ECHT=new Set(['bestuur 5 ← door de regering benoemd','bestuur 5 ← door de Kroon benoemd','bestuur 5 ← door de koning benoemd','bestuur 5 ← benoemd door de koning','bestuur 12 ← geld van het Rijk','recht 7 ← Alleen de rechter','recht 5 ← Alleen de rechter','nieuws 10 ← geld van de overheid']);
/* keuring 16 (2-1): deze antwoorden zeggen iets anders of iets onjuists en moeten fout blijven */
const WEGFOUT=[['invloed','8','niet verbieden'],['grondrechten','10','nooit'],['migratie','7','niet altijd een vluchteling'],['migratie','12','familie'],['dilemma','6','geen'],['duurzaam','6','niet kouder']];
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext(); await c.addInitScript(()=>{ window.TON_ENDPOINT='' });
  await c.route(/unsplash|script\.google/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.goto(URL); await p.waitForTimeout(1500);
  const r=await p.evaluate(([TYP,rijen,ECHTL,WEGFOUT])=>{ const ECHT=new Set(ECHTL);
    const ldW=Object.values(LD).find(l=>/\.\d+w$/.test(l.id||'')&&typeof l.alt==='function')||{};
    const open=(g,alle)=>tekstGelijk(g,alle,ldW)||vormGelijk(g,alle,ldW)||getalGelijk(g,alle,ldW,'')||volkGelijk(g,alle,ldW)||(z=>!!z&&(tekstGelijk(z,alle,ldW)||vormGelijk(z,alle,ldW)||volkGelijk(z,alle,ldW)))(zonderInleiding(g,alle));
    const alleBeg=[...new Set(THEMAS.flatMap(t=>t.begrippen.map(x=>x[0])))];
    const uit={typNiet:[],typVals:[],typN:0,sabNiet:[],sabVals:[],sabN:0,mis:[]};
    for(const [w,g] of TYP){ if(!open(g,[w].concat(ookGoed(w)))) uit.typNiet.push(w+' ← '+g);
      for(const y of alleBeg){ if(y===w||ookGoed(w).includes(y)||botst(y,w)||ookGoed(y).includes(w)) continue; uit.typN++; if(open(y,[w].concat(ookGoed(w)))) uit.typVals.push(w+' ← '+y) } }
    const norm=z=>z.replace(/\{[^}]*\}/g,'').replace(/[\[\]]/g,'').replace(/\s+/g,' ').trim();
    const sbs=rijen.map(([th,n,zin,extra])=>{ const raw=(TH[th]&&TH[th].sab||[]).find(x=>norm(x.fw)===zin); if(!raw){ uit.mis.push(th+' '+n); return null }
      return {th,n,extra:extra.split('/').map(x=>x.trim()).filter(Boolean),sb:sabMetStuk(Object.assign({},raw))} });
    const val=(g,sb)=>tekstGelijk(g,[sb.juist].concat(sb.alt||[]),{hoofd:false})||sabZinGoed(g,sb)||sabRuim(g,sb);
    for(const x of sbs){ if(!x) continue; for(const g of x.extra) if(!val(g,x.sb)) uit.sabNiet.push(x.th+' '+x.n+': '+g);
      if(val(x.sb.fw,x.sb)) uit.sabVals.push(x.th+' '+x.n+': de foute zin zelf');
      for(const y of sbs){ if(!y||y===x) continue; for(const g of y.extra){ if(g.split(' ').length<3) continue;   /* korte woorden als 'niet' of 'geen' kunnen ook elders goed zijn */
        const k=x.th+' '+x.n+' ← '+g; if(ECHT.has(k)) continue; uit.sabN++; if(val(g,x.sb)) uit.sabVals.push(k) } } }
    uit.weg=[]; for(const [th,n,g] of WEGFOUT){ const x=sbs.find(y=>y&&y.th===th&&y.n===n); if(!x||val(g,x.sb)) uit.weg.push(th+' '+n+': '+g) }
    return uit },[TYP,rijen,[...ECHT],WEGFOUT]);
  ok(!r.mis.length,'alle verbetervragen uit de lijst gevonden'+(r.mis.length?' (mist: '+r.mis.join(', ')+')':''));
  ok(!r.typNiet.length,'typvragen: '+TYP.length+' goede antwoorden tellen goed'+(r.typNiet.length?' (fout: '+r.typNiet.slice(0,5).join(', ')+')':''));
  ok(r.typN>=200&&!r.typVals.length,'typvragen: '+r.typN+' andere begrippen tellen fout'+(r.typVals.length?' (vals goed: '+r.typVals.slice(0,5).join(', ')+')':''));
  ok(!r.sabNiet.length,'verbetervragen: elk extra goed antwoord telt goed'+(r.sabNiet.length?' ('+r.sabNiet.length+': '+r.sabNiet.slice(0,6).join(' | ')+')':''));
  ok(r.sabN>=200&&!r.sabVals.length,'verbetervragen: '+r.sabN+' antwoorden van andere vragen tellen fout, de foute zin ook'+(r.sabVals.length?' (vals goed: '+r.sabVals.slice(0,6).join(' | ')+')':''));
  ok(!r.weg.length,'verbetervragen: '+WEGFOUT.length+' te ruime antwoorden (keuring 16) tellen fout'+(r.weg.length?' ('+r.weg.join(' | ')+')':''));
  ok(!errs.length,'geen paginafouten'+(errs.length?': '+errs[0]:''));
  await b.close(); process.exit(fouten?1:0) })();
