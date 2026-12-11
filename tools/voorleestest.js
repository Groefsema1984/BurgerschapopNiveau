// ===== Voorleestest (CI) =====
// Overgenomen uit de voorleescheck van thread Onderwijskwaliteit (ronde/voorlees.js, standaard VOORLEZEN-STANDAARD.md),
// zonder de grote woordenlijst. Faalt bij: plaatje voorgelezen, antwoord verklapt, woorden aan elkaar geplakt, verborgen tekst.
// "Woord dubbel" telt niet mee: bij koppelvragen staat soms hetzelfde woord links en rechts.
// Voorleescheck: wat leest de stem voor bij elke vraag? Zoekt (1) plaatjes (emoji) in de voorleestekst,
// (2) hetzelfde woord twee keer achter elkaar ("kip. kip"), (3) het goede antwoord dat wel wordt voorgelezen maar niet zichtbaar is,
// (4) woorden die aan elkaar geplakt worden voorgelezen (koppelvakjes, tabelcellen), (5) verborgen tekst die toch wordt voorgelezen.
// Gebruik: NODE_PATH=/opt/node-tools/node_modules node voorlees.js <url-app> [items-per-leerdoel=6]
const {chromium}=require('playwright');const fs=require('fs');const WL=[];(async()=>{const N=+(process.argv[3]||3);const b=await chromium.launch();const p=await b.newPage();
await p.route(/supabase|google|unsplash|texttospeech/,r=>r.abort());await p.goto(process.argv[2]||'http://localhost:8765/');await p.waitForTimeout(1500);
const r=await p.evaluate(([N,WL])=>{const BEST=new Set(WL);const uit={n:0,emoji:[],dubbel:[],verklapt:[],geplakt:[],verborgen:[],fout:0};const VERV=new Set('puntje euro procent keer gedeeld door min op kwadraat kubiek ongeveer plus is gelijk aan komma graden en tot'.split(' '));const vormen=[null,'mc','open','koppel','volgorde','schema'];
 const norm=s=>String(s??'').replace(/(\d)(\p{L})/gu,'$1 $2').replace(/(\p{L})(\d)/gu,'$1 $2').toLowerCase().replace(/<[^>]+>/g,' ').replace(/[^\p{L}\p{N} ]+/gu,' ').replace(/\s+/g,' ').trim();
 for(const ld of LDS){for(let i=0;i<N;i++){let it;try{it=maakItem(ld.id,{seed:31+i*7919,trede:3,vorm:vormen[i%vormen.length]})}catch(e){continue}
  if(!it)continue;let t='',zicht='';try{let d=document.getElementById('qbody');if(d)d.remove();
   document.body.insertAdjacentHTML('beforeend','<div id="qbody">'+itemHtml(it)+'</div>');window.Q=Object.assign(window.Q||{},{it});
   zicht=document.getElementById('qbody').innerText;t=voorleesTekst();document.getElementById('qbody').remove()}catch(e){uit.fout++;continue}
  uit.n++;const kort=x=>x.length>110?x.slice(0,110)+'…':x;
  if(/\p{Extended_Pictographic}/u.test(t))uit.emoji.push(ld.id+': '+kort(t));
  const m=t.match(/\b(\p{L}{2,})\b[\s.,!?:;]+\1\b/iu);if(m&&!/^(ja|nee|heel|ha|hoi|tik|klop|rij|bye|puntje|je|het|de|van|you|hij|zij|ze|we|wij|een|in|is|en|the|a|to|water|lekker)$/i.test(m[1]))uit.dubbel.push(ld.id+' ['+m[1]+']: '+kort(t));
  const V=new Set(norm(zicht).split(' ')),T=norm(t.replace(/\p{Extended_Pictographic}/gu,' ')).split(' ').filter(Boolean);const ex=T.filter(w=>!V.has(w)&&!VERV.has(w)&&!/^\d+$/.test(w));
  const gp=ex.filter(w=>{if(BEST.has(w))return false;for(let k=3;k<w.length-2;k++)if(V.has(w.slice(0,k))&&V.has(w.slice(k)))return true;return false});
  if(gp.length)uit.geplakt.push(ld.id+' ['+gp.slice(0,3).join(',')+']: '+kort(t));
  const rest=ex.filter(w=>!gp.includes(w));if(rest.length>=4)uit.verborgen.push(ld.id+' ['+rest.slice(0,5).join(',')+']: '+kort(t));
  const a=norm(Array.isArray(it.antw)?it.antw[0]:it.antw);if(a.length>=2&&!it.opties&&norm(t).includes(a)&&!norm(zicht).includes(a))uit.verklapt.push(ld.id+' [antw '+a+']: '+kort(t));
 }}return uit},[N,WL]);
const u=(a)=>[...new Set(a.map(x=>x.split(':')[0]))];
console.log(`voorleescheck: ${r.n} vragen | plaatje voorgelezen: ${r.emoji.length} (${u(r.emoji).length} LD) | woord dubbel: ${r.dubbel.length} (${u(r.dubbel).length} LD) | antwoord verklapt: ${r.verklapt.length} (${u(r.verklapt).length} LD) | woorden aan elkaar geplakt: ${r.geplakt.length} (${u(r.geplakt).length} LD) | verborgen tekst voorgelezen: ${r.verborgen.length} (${u(r.verborgen).length} LD) | fout bij tekenen: ${r.fout}`);
for(const [k,a] of [['PLAATJE',r.emoji],['DUBBEL',r.dubbel],['VERKLAPT',r.verklapt],['GEPLAKT',r.geplakt],['VERBORGEN',r.verborgen]]){const gez=new Set();for(const x of a){const id=x.split(' ')[0].replace(':','');if(gez.has(id))continue;gez.add(id);if(gez.size>6)break;console.log('  '+k+' '+x)}}
await b.close();const fout=r.emoji.length+r.verklapt.length+r.geplakt.length+r.verborgen.length+r.fout;console.log(fout?'✗ voorleestest: '+fout+' meldingen':'Voorleestest geslaagd');process.exit(fout?1:0)})();
