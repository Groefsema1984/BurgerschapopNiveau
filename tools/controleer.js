// Burgerschap op Niveau © 2026 Op Niveau. Controleert alle leerdoelen: per leerdoel en per vraagvorm 300 opgaven maken en nagaan
// of alles klopt (geen lege of dubbele opties, precies één goed antwoord, saboteur met echte fout, enzovoort).
// Gebruik: node tools/controleer.js   (stopt met exitcode 1 bij een fout)
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{},SCHERMEN:{},DOC:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f))).concat([path.join(src,'lesbrief-inhoud.js'),path.join(src,'lokaal-inhoud.js'),path.join(src,'kerndoelen.js')]);
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;globalThis.vormen=vormen;globalThis.SUBDOMEINEN=SUBDOMEINEN;globalThis.LD=LD;globalThis.NIVEAUS=NIVEAUS;globalThis.DOMEINEN=DOMEINEN;globalThis.normTekst=normTekst;globalThis.TEKSTEN=TEKSTEN;globalThis.LESBRIEVEN=LESBRIEVEN;globalThis.TH=TH;globalThis.LESTAKEN=LESTAKEN;globalThis.VAST_OPEN=VAST_OPEN;globalThis.KALENDER=KALENDER;globalThis.LB=LB;globalThis.GEMEENTEN=GEMEENTEN;globalThis.LOKAAL_OPDRACHT=LOKAAL_OPDRACHT;globalThis.lokaleVragen=lokaleVragen;globalThis.KERNDOELEN=KERNDOELEN;globalThis.kerndoelAanbod=kerndoelAanbod;globalThis.THEMAS=THEMAS;globalThis.lokaalVul=lokaalVul;globalThis.lokaalDagenOud=lokaalDagenOud;globalThis.LOKAAL_GELDIG=LOKAAL_GELDIG;',ctx,{filename:'alles.js'});
const {LDS,maakItem,vormen,SUBDOMEINEN,LD,NIVEAUS,DOMEINEN,normTekst,TEKSTEN}=ctx; let fouten=0, waarsch=0; const meld=(ld,m)=>{ if(fouten<80) console.log('✗',ld.id,m); fouten++ };
const tekst=s=>String(s).replace(/<[^>]+>/g,'').replace(/&[a-z#0-9]+;/g,'x');
const N=+process.env.N||300;
for(const ld of LDS){
  if(!SUBDOMEINEN[ld.dom]||!SUBDOMEINEN[ld.dom].some(s=>s.id===ld.sub)) meld(ld,'onbekend subdomein '+ld.sub);
  if(!(ld.niv>=1&&ld.niv<=12)) meld(ld,'niveau '+ld.niv);
  if(!ld.opties&&!ld.antw) meld(ld,'geen meerkeuze en geen open vorm (instaptoets en toets hebben er één nodig)');
  if(typeof ld.uitleg!=='string'||!ld.uitleg) meld(ld,'geen uitleg (tekst)');
  (ld.verwar||[]).forEach(id=>{ if(!LD[id]) meld(ld,'verwar naar onbekend leerdoel '+id) });
  const vs=[...new Set(vormen(ld).concat(ld.stappen?['faded1','faded2']:[]))];
  let gezien=new Set();
  for(let s=1;s<=N;s++){
    for(const vorm of vs){
      let it; try{ it=maakItem(ld.id,{seed:s*7919+13,vorm,trede:vorm==='faded1'?1:vorm==='faded2'?2:3}) }catch(e){ meld(ld,vorm+' seed '+s+': '+e.message); break }
      const alles=[it.vraag,it.tekst,(it.opties||[]).map(o=>o.t).join(' ')].join(' ');
      if(/undefined|NaN|\[object|null|§/.test(tekst(alles))){ meld(ld,vorm+': tekst bevat undefined/null: '+tekst(it.vraag).slice(0,140)); break }
      if(vorm==='open'){ if(typeof it.antw!=='string'||!it.antw.trim()){ meld(ld,'open: geen antwoord'); break }
        const fl=(ld.fouten?ld.fouten(it.v):[]); if(fl.some(f=>normTekst(f[0],ld)===normTekst(it.antw,ld))){ meld(ld,'een "fout" antwoord is gelijk aan het goede: '+it.antw); break } }
      if(vorm==='mc'){
        if(it.opties.length<3){ meld(ld,'mc heeft maar '+it.opties.length+' opties: '+tekst(it.vraag).slice(0,100)); break }
        const t=it.opties.map(o=>tekst(o.t).trim());   // hoofdletters tellen mee (leestekenvragen)
        if(new Set(t).size!==t.length){ meld(ld,'dubbele mc-opties: '+t.join(' | ')); break }   // keuring 16 (25-12): stond achter // en draaide nooit
        if(t.some(x=>!x)){ meld(ld,'lege mc-optie'); break }
        if(t.some(x=>x.includes('§'))){ meld(ld,'§ in een optie (feedback op de verkeerde plek): '+t.join(' | ')); break }
        if(it.opties.filter(o=>o.goed).length!==1){ meld(ld,'mc niet precies 1 goed'); break }
        gezien.add(tekst(it.vraag)+'|'+t.sort().join('|')) }
      if(vorm==='faded1'||vorm==='faded2'){ if(it.stappen.some(x=>/undefined|NaN/.test(tekst(x[0])))){ meld(ld,'staptekst'); break }
        if(vorm==='faded2'&&it.leeg==null){ meld(ld,'geen lege stap'); break }
        if(vorm==='faded1'&&(!it.check||it.check.opties.length<2)){ meld(ld,'geen checkvraag'); break } }
      if(vorm==='sab'){ const sb=it.sab; if(!(sb.fout>=0&&sb.fout<sb.stappen.length)){ meld(ld,'sab zonder fout: '+sb.stappen.join(' / ')); break }
        if(!String(sb.juist).trim()){ meld(ld,'sab zonder verbetering'); break }
        if(sb.stappen.length<3||sb.stappen.length>7){ meld(ld,'sab aantal zinnen '+sb.stappen.length); break } }
      if(vorm==='tik'){ const t=it.tik; if(!t.goed.length||t.goed.some(i=>i<0||i>=t.woorden.length)){ meld(ld,'tik zonder doelwoord: '+t.woorden.join(' ')); break }
        if(t.goed.length===t.woorden.length){ meld(ld,'tik: alle woorden zijn goed'); break } }
      if(vorm==='volgorde'){ if(it.stappen.length<3){ meld(ld,'volgorde met < 3 delen'); break } }
      if(vorm==='koppel'){ const l=it.paren.map(p=>p[0]),r=it.paren.map(p=>p[1]); if(new Set(l).size!==l.length||new Set(r).size!==r.length){ meld(ld,'koppel niet uniek '+JSON.stringify(it.paren)); break } }
    }
  }
  if(ld.opties&&gezien.size<4){ console.log('⚠',ld.id,'weinig verschillende meerkeuzevragen ('+gezien.size+')'); waarsch++ }
}
// dekking: elk niveau elk domein minstens 3 leerdoelen (anders toets en instaptoets te eentonig)
const tel={}; LDS.forEach(l=>{ const k=l.niv+'.'+l.dom; tel[k]=(tel[k]||0)+1 });
for(let n=1;n<=NIVEAUS.length;n++) for(const d of DOMEINEN.map(x=>x.id)){ const k=tel[n+'.'+d]||0; if(k<1){ console.log('✗ Niveau '+n+' '+d+': geen leerdoelen'); fouten++ } else if(k<3){ console.log('⚠ Niveau '+n+' '+d+': '+k+' leerdoelen'); waarsch++ } }
const perNiv=NIVEAUS.map(x=>LDS.filter(l=>l.niv===x.n).length).join(' · ');
console.log(LDS.length+' leerdoelen ('+perNiv+'), '+TEKSTEN.length+' leesteksten gecontroleerd: '+fouten+' fouten, '+waarsch+' waarschuwingen');
// ---------- klassenopdrachten (src/lesbrief-inhoud.js): vijf per niveau, één per taak, thema past bij het niveau ----------
{ const {LESBRIEVEN,TH,LESTAKEN}=ctx; let lf=0; const lm=(l,m)=>{ console.log('✗ lesbrief',l.id,m); lf++ };
  const ids=new Set();
  for(const l of LESBRIEVEN){
    if(ids.has(l.id)) lm(l,'dubbele id'); ids.add(l.id);
    if(!LESTAKEN[l.taak]) lm(l,'onbekende taak '+l.taak);
    if(l.th){ const t=TH[l.th]; if(!t) lm(l,'onbekend thema '+l.th); else if(l.niv<t.van||l.niv>t.tot) lm(l,'thema '+l.th+' loopt van '+t.van+' tot '+t.tot); }
    else if(!DOMEINEN.some(d=>d.id===l.dom)) lm(l,'geen thema en geen domein');
    for(const k of ['titel','vorm','kd','doel','nodig','mak','moe']) if(!l[k]||String(l[k]).length<4) lm(l,'veld '+k+' ontbreekt');
    if(!(l.stap&&l.stap.length>=3)) lm(l,'minder dan 3 stappen'); if(!(l.vraag&&l.vraag.length>=2)) lm(l,'minder dan 2 doorvraagvragen'); if(!(l.kijk&&l.kijk.length>=2)) lm(l,'kijkwijzer te kort');
    if(l.niv<=2&&/[;]/.test(l.doel)) lm(l,'doel te ingewikkeld voor groep 3-4');
    if(!l.thuis||l.thuis.length<15) lm(l,'geen thuisvraag');
    if(l.thuis&&/wat stem(t|men) (je|jullie)|op wie stem/i.test(l.thuis)) lm(l,'thuisvraag vraagt naar stemgedrag'); }
  for(const l of LESBRIEVEN) if(l.niv>=7&&l.niv<=9&&!l.vmbo) lm(l,'geen vmbo-tip');
  for(const k of ctx.KALENDER){ if(!k.po||!k.vo||!k.les.length) { console.log('✗ kalender '+k.id+': onvolledig'); lf++ } k.les.forEach(id=>{ if(!ctx.LB[id]) { console.log('✗ kalender '+k.id+': onbekende lesbrief '+id); lf++ } }) }
  for(const t of Object.keys(LESTAKEN)) if(!ctx.VAST_OPEN||!ctx.VAST_OPEN[t]) { console.log('✗ geen vast/open bij taak '+t); lf++ }
  for(const N of NIVEAUS){ const t=LESBRIEVEN.filter(l=>l.niv===N.n).map(l=>l.taak).sort().join(''); if(t!=='ABCDE'){ console.log('✗ lesbrieven niveau '+N.n+': '+t+' (moet ABCDE zijn)'); lf++ } }
  console.log(LESBRIEVEN.length+' lesbrieven gecontroleerd: '+lf+' fouten'); fouten+=lf; }
// ---------- lokaal profiel (src/lokaal-inhoud.js): elke taak en leeftijd een opdracht, alles ingevuld, feiten actueel ----------
{ const {GEMEENTEN,LOKAAL_OPDRACHT,lokaleVragen,lokaalVul,lokaalDagenOud,LOKAAL_GELDIG}=ctx; let lf=0, lw=0; const lm=m=>{ console.log('✗ lokaal',m); lf++ };
  for(const t of 'ABCDE'){ const r=LOKAAL_OPDRACHT[t]; if(!r||r.length!==6) lm('taak '+t+': moet 6 leeftijdsbanden hebben'); }
  for(const [id,g] of Object.entries(GEMEENTEN)){
    for(const k of ['naam','provincie','waterschap','burgemeester','gemeentehuis','gecontroleerd','periode']) if(!g[k]) lm(id+': veld '+k+' ontbreekt');
    if(!(g.bron&&g.bron.length)) lm(id+': geen bron');
    (g.nietInRaad||[]).forEach(p=>{ if(g.zetels.some(z=>z[0]===p)) lm(id+': '+p+' zit wel in de raad') });
    const som=g.zetels.reduce((s,z)=>s+z[1],0); if(som!==g.raad) lm(id+': zetels tellen op tot '+som+', raad heeft '+g.raad);
    g.coalitie.forEach(p=>{ if(!g.zetels.some(z=>z[0]===p)) lm(id+': coalitiepartij '+p+' niet in de raad') });
    const oud=lokaalDagenOud(g); if(oud>LOKAAL_GELDIG) lm(id+': gegevens '+oud+' dagen oud, opnieuw controleren'); else if(oud>LOKAAL_GELDIG-30){ console.log('⚠ lokaal '+id+': gegevens over '+(LOKAAL_GELDIG-oud)+' dagen verlopen'); lw++ }
    for(const kern of g.kernen){
      for(const t of 'ABCDE') LOKAAL_OPDRACHT[t].forEach((x,i)=>{ const v=lokaalVul(x,g,kern); if(/[{}]/.test(v)) lm(id+' '+t+(i+1)+': niet ingevuld: '+v) });
      const qs=lokaleVragen(g,kern,12);
      for(const q of qs){ const o=q.vorm==='mc'?[q.goed].concat(q.fout):q.woorden;
        if(new Set(o).size!==o.length) lm(id+'/'+kern+': dubbele optie in "'+q.vraag+'"');
        if(q.vorm==='mc'&&(q.fout.length<3||q.fout.includes(q.goed))) lm(id+'/'+kern+': afleiders kloppen niet in "'+q.vraag+'"');
        if(q.vorm==='tik'&&!q.goed.every(x=>q.woorden.includes(x))) lm(id+'/'+kern+': goed antwoord ontbreekt in "'+q.vraag+'"');
        if(!q.uitleg) lm(id+': geen uitleg bij "'+q.vraag+'"'); }
      for(let n=1;n<=12;n++) if(lokaleVragen(g,kern,n).length<2) lm(id+'/'+kern+': te weinig vragen op niveau '+n);
    } }
  console.log(Object.keys(GEMEENTEN).length+' gemeenten (lokaal profiel) gecontroleerd: '+lf+' fouten'+(lw?', '+lw+' waarschuwingen':'')); fouten+=lf; }
// ---------- kerndoelenkaart: elk kerndoel heeft in zijn schoolsoort aanbod in de app én een klassenopdracht ----------
{ const {KERNDOELEN,kerndoelAanbod}=ctx; let kf=0;
  for(const [sec,K] of Object.entries(KERNDOELEN)) for(const [code,naam] of K.doelen){
    const r=K.niv.map(n=>kerndoelAanbod(sec,code,n)), th=r.reduce((s,a)=>s+a.th.length,0), lb=r.reduce((s,a)=>s+a.lb.length,0);
    if(!th) { console.log('✗ kerndoel '+sec+' '+code+' '+naam+': geen thema in de app'); kf++ }
    if(!lb) { console.log('✗ kerndoel '+sec+' '+code+' '+naam+': geen klassenopdracht'); kf++ }
    if(process.env.KAART) console.log('  '+sec+' '+code+' '+naam+': '+th+' thema-niveaus, '+lb+' lesbrieven'); }
  console.log('kerndoelenkaart gecontroleerd: '+kf+' fouten'); fouten+=kf; }
// Afleiders: het goede antwoord mag niet opvallen doordat het veel langer is dan de foute antwoorden (testwijsheid;
// Haladyna, Downing & Rodriguez 2002). Signaal: goed antwoord minstens 2x zo lang als het langste foute antwoord.
// Sinds verbeterronde 3 moet dit voor alle niveaus 0 zijn.
{ const AFL_MAX={po:0,vo:0}; const tel={po:[],vo:[]};
  ctx.THEMAS.forEach(t=>(t.vragen||[]).forEach(v=>{ const m=Math.max(...v.fout.map(f=>f.length)); if(v.goed.length>=2*m) tel[v.niv<=6?'po':'vo'].push(t.id+'@'+v.niv+': '+v.vraag) }));
  let af=0; for(const k of ['po','vo']){ if(tel[k].length>AFL_MAX[k]){ af++; console.log('✗ afleiders '+k+': '+tel[k].length+' vragen met een opvallend lang goed antwoord (max '+AFL_MAX[k]+')'); tel[k].slice(0,10).forEach(x=>console.log('   '+x)) } }
  console.log('afleiders gecontroleerd: po '+tel.po.length+', vo '+tel.vo.length+' met een opvallend lang goed antwoord'); fouten+=af; }
// keuring 16 (25-12): dubbele keuzes in de thema-vragen zelf (de motor haalt dubbele weg, dan blijven er minder keuzes over)
{ let n=0; for(const t of ctx.THEMAS) for(const q of (t.vragen||[])){ const o=[q.goed].concat(q.fout||[]).map(x=>String(x).trim());
    if(new Set(o).size!==o.length){ n++; if(n<=10) console.log('✗ dubbele keuze in '+t.id+' niv '+q.niv+': '+String(q.vraag).slice(0,80)+' | '+o.join(' | ')) } }
  if(n){ fouten++; console.log('✗ vragen met dubbele keuzes: '+n) } else console.log('dubbele keuzes in thema-vragen: 0') }
// Bijna-dubbele keuzes: een foute keuze mag niet het begin zijn van een andere keuze (bijv. "Werk als straf" en "Werk als straf van de rechter").
{ const bd=[]; ctx.THEMAS.forEach(t=>(t.vragen||[]).forEach(v=>{ const o=[v.goed].concat(v.fout).map(x=>x.toLowerCase().replace(/[.,;:!?]/g,'').trim());
    for(let a=0;a<o.length;a++) for(let b=0;b<o.length;b++) if(a!==b&&o[b].startsWith(o[a]+' ')) bd.push(t.id+'@'+v.niv+': '+v.vraag) }));
  if(bd.length){ fouten++; console.log('✗ bijna-dubbele keuzes: '+bd.length); bd.slice(0,10).forEach(x=>console.log('   '+x)) }
  console.log('bijna-dubbele keuzes gecontroleerd: '+bd.length); }
// Uitleg per foute keuze ('fout § uitleg § denkfout', verbeterronde 4): hooguit 20 woorden, een bekende denkfout,
// en het aantal vragen met zo'n uitleg mag alleen stijgen (ondergrens hieronder ophogen na elke ronde).
{ const MIN_FFB=1150; const ids=[...fs.readFileSync(path.join(src,'misconcepties.js'),'utf8').matchAll(/\{id:'([a-z]+)'/g)].map(m=>m[1]); let mv=0; const fl=[];
  ctx.THEMAS.forEach(t=>(t.vragen||[]).forEach(v=>{ const e=Object.entries(v.ffb||{}); if(e.length) mv++;
    e.forEach(([f,[fb,tag]])=>{ if(!v.fout.includes(f)) fl.push(t.id+': uitleg hoort bij onbekende keuze '+f);
      if(fb.split(/\s+/).length>20) fl.push(t.id+': uitleg te lang ('+fb.split(/\s+/).length+' woorden): '+fb);
      if(!ids.includes(tag)) fl.push(t.id+': onbekende denkfout "'+tag+'" bij: '+f) }) }));
  if(mv<MIN_FFB) fl.push('maar '+mv+' vragen met uitleg per foute keuze (minimaal '+MIN_FFB+')');
  if(fl.length){ fouten++; fl.slice(0,10).forEach(x=>console.log('✗ uitleg per keuze: '+x)) }
  console.log('uitleg per foute keuze gecontroleerd: '+mv+' vragen, '+fl.length+' fouten'); }
// Lengte-cue per leerdoel (vaste regel Op Niveau, thread Onderwijskwaliteit): in hoeveel meerkeuzevragen is het goede antwoord
// duidelijk het langst (uniek langst en minstens 25% langer dan de langste foute keuze)? Grens: 40% per leerdoel.
// BASIS = leerdoelen waar dit inherent is (begrippen als keuzes); die lijst mag alleen kleiner worden.
{ const GRENS=0.4, BASIS=['geld.5w']; const te=[];
  for(const ld of LDS){ let n=0,l=0; for(let i=0;i<40;i++){ let it; try{ it=maakItem(ld.id,{seed:77+i*7919,trede:3,vorm:'mc'}) }catch(e){ continue }
      if(!it||!it.opties||it.opties.length<3) continue; const L=it.opties.map(o=>tekst(o.t).replace(/\s+/g,' ').trim().length); const m=Math.max(...L); if(m<12) continue; n++;
      const g=it.opties.findIndex(o=>o.goed); if(L[g]===m&&L.filter(x=>x===m).length===1&&m>=1.25*Math.max(...L.filter((x,j)=>j!==g))) l++ }
    if(n>=10&&l/n>GRENS&&!BASIS.includes(ld.id)) te.push(ld.id+' '+Math.round(100*l/n)+'%') }
  if(te.length){ fouten++; console.log('✗ lengte-cue: bij '+te.length+' leerdoelen is het goede antwoord te vaak het langst (grens 40%): '+te.slice(0,15).join(', ')) }
  console.log('lengte-cue per leerdoel gecontroleerd: '+te.length+' boven 40% (basislijst '+BASIS.length+')'); }
// Situatievragen (verbeterronde 6): begrippen toepassen in een echte situatie. Per thema minstens 6, totaal mag alleen stijgen.
{ const MIN_SIT=168; const fl=[]; let tot=0; ctx.THEMAS.forEach(t=>{ const s=(t.vragen||[]).filter(v=>v.sit); tot+=s.length;
    if(s.length<6) fl.push(t.id+': maar '+s.length+' situatievragen');
    s.forEach(v=>{ if(v.niv<t.van||v.niv>t.tot) fl.push(t.id+': niveau '+v.niv+' valt buiten het thema'); if(Object.keys(v.ffb||{}).length<v.fout.length) fl.push(t.id+'@'+v.niv+': niet elke foute keuze heeft uitleg') }) });
  if(tot<MIN_SIT) fl.push('maar '+tot+' situatievragen (minimaal '+MIN_SIT+')');
  if(fl.length){ fouten++; fl.slice(0,10).forEach(x=>console.log('✗ situatievragen: '+x)) }
  console.log('situatievragen gecontroleerd: '+tot+', '+fl.length+' fouten'); }
// Begripsvragen (verbeterronde 8): bij elke foute keuze ziet de leerling wat het gekozen begrip wél betekent.
// Geldt voor de leerdoelen '.Nb' (kiezen) en '.Nw' (invullen, als meerkeuze bij jonge leerlingen). Hooguit 20 woorden per betekenis (zonder het begrip ervoor).
{ const fl=[]; let n=0; for(const ld of LDS.filter(l=>/\.\d+[bw]$/.test(l.id))){ for(let i=0;i<20;i++){ let it; try{ it=maakItem(ld.id,{seed:311+i*7919,trede:3,vorm:'mc'}) }catch(e){ continue }
      if(!it||!it.opties) continue; n++; it.opties.filter(o=>!o.goed).forEach(o=>{ if(!o.fb) fl.push(ld.id+': geen uitleg bij keuze '+tekst(o.t)); else if(o.fb.replace(/^[^:]*:\s*/,'').split(/\s+/).length>20) fl.push(ld.id+': uitleg te lang: '+o.fb); if(o.tag!=='begrip') fl.push(ld.id+': denkfout is niet "begrip" bij '+tekst(o.t)) }) } }
  const u=[...new Set(fl)]; if(u.length){ fouten++; u.slice(0,10).forEach(x=>console.log('✗ begripsvragen: '+x)) }
  console.log('uitleg bij foute begripskeuzes gecontroleerd: '+n+' vragen, '+u.length+' fouten'); }
// Woord-hint (verbeterronde 7, clang association): het begrip mag niet zelf in de uitleg staan, anders koppelt of raadt
// een kind op het woord in plaats van op de betekenis. Geen woord van 4+ letters uit het begrip, en geen begin (6 letters) van een lang woord.
{ const fl=[]; ctx.THEMAS.forEach(t=>(t.begrippen||[]).forEach(([b,d])=>{ const dl=d.toLowerCase();
    const ws=(b.toLowerCase().match(/[a-zà-ÿ]+/g)||[]).filter(w=>w.length>=4);
    const hit=ws.filter(w=>dl.includes(w)||(w.length>=7&&new RegExp('\\b'+w.slice(0,6)).test(dl)));
    if(hit.length) fl.push(t.id+': "'+b+'" staat zelf in de uitleg ('+hit.join(', ')+')') }));
  if(fl.length){ fouten++; fl.slice(0,10).forEach(x=>console.log('✗ woord-hint: '+x)) }
  console.log('woord-hint in begrippen gecontroleerd: '+fl.length+' fouten'); }
// Restjes uit Taal of Geschiedenis (thread Onderwijskwaliteit, 11-12): geheugenkaart, thuistips en 'doe liever niet' horen bij
// precies de thema's van Burgerschap, en in de app-teksten staan geen spelling- of grammaticaregels meer.
{ const subs=Object.values(SUBDOMEINEN).flat().map(x=>x.id); const fl=[];
  const sleutels=(f,naam)=>{ const t=fs.readFileSync(path.join(src,f),'utf8'); const a=t.indexOf('const '+naam+' = {'); const b=t.indexOf('\n};',a);
    return [...t.slice(a,b).matchAll(/^\s+([a-z]+):/gm)].map(m=>m[1]) };
  [['didactiek.js','REGELKAART'],['ouders.js','THUISTIP'],['ouders.js','NIET_DOEN']].forEach(([f,n])=>{ const k=sleutels(f,n);
    k.filter(x=>!subs.includes(x)).forEach(x=>fl.push(n+': "'+x+'" is geen thema'));
    subs.filter(x=>!k.includes(x)).forEach(x=>fl.push(n+': thema "'+x+'" ontbreekt')) });
  const VREEMD=/klankgroep|persoonsvorm|kofschip|werkwoordspelling|lijdend voorwerp|zinsdelen|tijdvakken|eeuw berekenen/i;
  ['didactiek.js','ouders.js','steun.js','docent.js'].forEach(f=>fs.readFileSync(path.join(src,f),'utf8').split('\n').forEach((r,i)=>{ if(VREEMD.test(r)) fl.push(f+':'+(i+1)+' bevat een Taal- of Geschiedenisregel') }));
  if(fl.length){ fouten++; fl.slice(0,10).forEach(x=>console.log('✗ vakteksten: '+x)) }
  console.log('vakteksten gecontroleerd (geheugenkaart, thuistips): '+fl.length+' fouten'); }
// Groep 3-5 (verbeterronde 9): genoeg leerdoelen en genoeg verschillende vragen om een jaar mee te oefenen.
// Niveau 1-3 minstens 24, 30 en 36 leerdoelen; elk themaleerdoel op niveau 1-3 heeft minstens 12 verschillende vragen.
{ const MIN={1:24,2:30,3:36}; const fl=[];
  for(const n of [1,2,3]){ const k=LDS.filter(l=>l.niv===n).length; if(k<MIN[n]) fl.push('niveau '+n+': '+k+' leerdoelen (minimaal '+MIN[n]+')');
    ctx.THEMAS.filter(t=>t.van<=n&&t.tot>=n).forEach(t=>{ const alle=t.vragen.filter(q=>q.niv<=n); let pool=alle.filter(q=>q.niv>=n-3); if(pool.length<6) pool=alle;
      const u=new Set(pool.map(q=>q.vraag)).size; if(u<12) fl.push(t.id+'.'+n+': '+u+' verschillende vragen (minimaal 12)') }) }
  if(fl.length){ fouten++; fl.slice(0,10).forEach(x=>console.log('✗ groep 3-5: '+x)) }
  console.log('groep 3-5 gecontroleerd (leerdoelen en varianten): '+fl.length+' fouten'); }
process.exit(fouten?1:0);
