// Burgerschap op Niveau © 2026 Op Niveau. Browsertest start- en eindmeting per klas (zelfde werkwijze als de pilot van Rekenen):
// de leerkracht zet de meting aan, de leerling maakt eerst de startmeting, de eindmeting komt pas als de leerkracht hem openzet.
// Start eerst python3 -m http.server 8765, draai dan: node tools/metingtest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const errs=[];
  const c=await b.newContext({viewport:{width:900,height:900}});
  await c.addInitScript(()=>{ window.TON_ENDPOINT=''; if(!localStorage.getItem('burgniveau-v1')) localStorage.setItem('burgniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'klas 1 vwo',niv:7,max:7,ver:3,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await c.route(/unsplash|script\.google/,r=>r.abort());
  const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  ok(await p.evaluate(()=>{ go('home'); return scherm!=='pilotMeting' }),'zonder meting voor de klas: gewoon het startscherm');
  ok(await p.evaluate(()=>{ S.klasinst={meting:true}; go('home'); return scherm==='pilotMeting'&&/Startmeting/.test(document.body.innerText)&&/geen vragen over wat jij vindt/.test(document.body.innerText) }),'meting aan: eerst de startmeting, met de uitleg dat er geen meningen gevraagd worden');
  await p.click('text=Start de startmeting'); await p.waitForTimeout(400);
  ok(await p.evaluate(()=>SES&&SES.meting&&SES.meting.soort==='Voormeting'&&SES.items.length>=12&&SES.items.length<=24),'startmeting begint met hooguit 24 vragen');
  ok(await p.evaluate(()=>SES.meting.lds.every(id=>{ const l=LDS.find(x=>x.id===id); return l&&(l.antw||l.opties)&&!l.oefen })),'startmeting meet alleen leerdoelen met een goed antwoord (kennis, geen mening)');
  ok(await p.evaluate(()=>new Set(SES.meting.lds.map(id=>LDS.find(x=>x.id===id).dom)).size>=4),'startmeting verdeeld over de domeinen');
  // meting afgerond: 30 dagen geleden
  ok(await p.evaluate(()=>{ SES=null; S.meting={voor:{tijd:Date.now()-30*864e5,niv:7,totaal:50,per:{},lds:[]}}; S.klasinst={meting:true,nameting:false}; go('home'); return scherm!=='pilotMeting' }),'na de startmeting: eindmeting dicht tot de leerkracht hem openzet');
  ok(await p.evaluate(()=>{ go('meting'); return /komt vanzelf als je leerkracht hem openzet/.test(document.body.innerText)&&!/Start nameting/.test(document.body.innerText) }),'leerling kan de eindmeting niet zelf te vroeg starten');
  ok(await p.evaluate(()=>{ S.klasinst={meting:true,nameting:true}; go('home'); return scherm==='pilotMeting'&&/Eindmeting/.test(document.body.innerText) }),'eindmeting open: leerling krijgt de eindmeting');
  ok(await p.evaluate(()=>{ S.meting.voor.tijd=Date.now()-5*864e5; go('home'); return scherm!=='pilotMeting' }),'eindmeting pas na minstens 28 dagen');
  ok(await p.evaluate(()=>{ S.meting.voor.tijd=Date.now()-30*864e5; S.meting.na={tijd:Date.now(),niv:7,totaal:70,per:{},lds:[]}; go('home'); return scherm!=='pilotMeting' }),'na de eindmeting geen meting meer');
  // rapport voor de leerkracht is anoniem
  ok(await p.evaluate(()=>{ DOC.effect={leerlingen:[{klas:'klas 1 vwo',voor:{niveau:7,totaal:50,tijd:Date.now()},na:{niveau:7,totaal:70,tijd:Date.now()}}],stat:{n:1,voor:50,winst:20,sd:0,d:null,beter:1}}; go('docentEffect'); const t=document.body.innerText; return /Leerling/.test(t)&&!/Naam/.test(t)&&/geen namen/.test(t) }),'effectrapport zonder namen');
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close(); console.log(fouten?`\n${fouten} test(s) mislukt`:'\nAlle metingtests geslaagd'); process.exit(fouten?1:0);
})();
