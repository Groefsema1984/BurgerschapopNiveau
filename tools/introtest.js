// Test van uitleg vooraf per thema en de gespreksvraag na een thema (src/intro.js).
// Gebruik: python3 -m http.server 8765 &  node tools/introtest.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
let fout = 0; const ok = (c, m) => { if (!c) { fout++; console.log('✗ ' + m) } else console.log('✓ ' + m) };
(async () => {
  const b = await chromium.launch(); const c = await b.newContext();
  await c.route(/supabase|script\.google/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":false}' }));
  const p = await c.newPage(); const f = []; p.on('pageerror', e => f.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(500);
  // inhoud: elk thema dat in groep 3-6 begint heeft een eenvoudige tekst; elk thema een gespreksvraag voor zijn niveaus
  const inh = await p.evaluate(() => THEMAS.map(t => ({ id: t.id, van: t.van, j: INTRO_JONG[t.id] || {}, g: GESPREK[t.id] || [] })));
  ok(inh.every(t => t.van > 4 || (t.van <= 2 ? t.j[1] && t.j[3] : t.j[3])), 'uitleg vooraf in eenvoudige taal voor elk thema in groep 3-6');
  ok(inh.every(t => (t.van > 4 || t.g[0]) && t.g[1]), 'gespreksvraag per thema (groep 3-6 en vanaf groep 7)');
  ok(inh.every(t => Object.values(t.j).flat().every(z => z.split(/\s+/).length <= 20)), 'zinnen in de uitleg vooraf hoogstens 20 woorden');
  await p.evaluate(() => { demoStart(); document.querySelector('#kKlas').value = 'groep 4'; kiesKlas(); });
  const ronde = id => p.evaluate(id => { const t = THEMAS.find(t => t.id === id); startOefen({ modus: 'tijdvak', tv: t.nr }); return scherm }, id);
  ok(await ronde('regels') === 'intro', 'eerste ronde van een thema begint met uitleg vooraf');
  ok(/Regels zijn afspraken/.test(await p.evaluate(() => document.querySelector('#qbody').innerText)), 'groep 4 krijgt de eenvoudige tekst');
  ok(await p.evaluate(() => document.querySelectorAll('.introwoorden li').length) >= 2, 'met belangrijke woorden');
  await p.evaluate(() => introKlaar()); ok(await p.evaluate(() => scherm) === 'quiz', 'na de uitleg begint het oefenen');
  await p.evaluate(() => { SES.introGehad = false; }); await p.evaluate(() => { SES.res = Array(10).fill(true); SES.i = SES.n; eindeSessie(); });
  ok(await p.evaluate(() => !!document.querySelector('.gesprek .zelfcheck')), 'na de ronde een gespreksvraag met zelfcheck');
  ok(await p.evaluate(() => !document.querySelector('.gesprek textarea, .gesprek input[type=text]')), 'gespreksvraag heeft geen tekstvak');
  await p.evaluate(() => { document.querySelectorAll('.gesprek input[type=checkbox]').forEach(x => x.checked = true); document.querySelector('.gesprek [data-zc-na]').click(); });
  ok(await p.evaluate(() => !JSON.stringify(S).includes('Welke regel hebben jullie thuis')), 'gespreksvraag staat niet in de leerlingstaat');
  ok(await p.evaluate(() => localStorage.getItem('bon-gesprek')) === '{"regels.j":1}', 'op het apparaat alleen welke vraag getoond is');
  ok(await ronde('regels') === 'quiz', 'tweede ronde: geen uitleg vooraf meer');
  await p.evaluate(() => { SES.res = Array(10).fill(true); SES.i = SES.n; eindeSessie(); });
  ok(await p.evaluate(() => !document.querySelector('.gesprek')), 'dezelfde gespreksvraag komt niet nog eens');
  ok(await p.evaluate(() => { startOefen({ modus: 'herhaal' }); return scherm !== 'intro' }), 'herhaalronde zonder uitleg vooraf');
  await p.evaluate(() => go('thema', { th: THEMAS.find(t => t.id === 'regels').nr }));
  ok(/Regels zijn afspraken/.test(await p.evaluate(() => document.body.innerText)), 'themapagina groep 4 met de eenvoudige tekst');
  await p.evaluate(() => { S.niv = 7; go('thema', { th: THEMAS.find(t => t.id === 'regels').nr }); });
  ok(!/Regels zijn afspraken/.test(await p.evaluate(() => document.body.innerText)), 'themapagina klas 1 met de kern');
  // thuisvraag bij een lesbrief ook met zelfcheck, zonder tekstvak
  ok(await p.evaluate(() => { const h = lesThuisHtml(Object.keys(LB)[0]); return h.includes('zelfcheck') && !h.includes('textarea') }), 'thuisvraag met zelfcheck, zonder tekstvak');
  const src = fs.readFileSync(path.join(__dirname, '../src/intro.js'), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  ok(!/fetch\(|XMLHttpRequest|sendBeacon|api\(|outbox|event\(/.test(src), 'intro.js verstuurt niets');
  ok(!f.length, 'geen fouten ' + f.join(' | '));
  await b.close(); if (fout) { console.log(fout + ' fout(en)'); process.exit(1) } console.log('Alle introtests geslaagd');
})();
