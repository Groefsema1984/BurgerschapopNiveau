// Test van de uitlegpagina (burgerschapopniveau.nl/uitleg/): laadt zonder fouten, alle schermafbeeldingen bestaan,
// knop naar de instaptoets, in de sitemap, en de service worker bewaart de pagina nooit als index.html.
// Gebruik: python3 -m http.server 8765 &  node tools/uitlegtest.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const root = path.join(__dirname, '..'); let fout = 0; const ok = (c, m) => { if (!c) { fout++; console.log('✗ ' + m) } else console.log('✓ ' + m) };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const f = [];
  p.on('console', m => { if (m.type() === 'error') f.push(m.text()) }); p.on('pageerror', e => f.push(e.message)); p.on('requestfailed', r => f.push('mislukt ' + r.url()));
  const r = await p.goto('http://127.0.0.1:8765/uitleg/'); ok(r.status() === 200, 'pagina laadt');
  await p.evaluate(() => document.querySelectorAll('img').forEach(i => i.loading = 'eager')); await p.waitForTimeout(1000);
  ok((await p.$$eval('img', l => l.filter(i => !i.naturalWidth).length)) === 0, 'alle plaatjes zichtbaar');
  ok(await p.$('a[href="https://op-niveau.nl/demo/?vak=burgerschap"]') && await p.$('a.on-knop-actie[href*="aanmelden=1"]'), 'knoppen: Probeer een paar vragen (demo) en Probeer 7 dagen gratis (Sander 15-12)');
  ok((await p.$$('figure img')).length >= 6, 'minstens 6 schermafbeeldingen');
  ok(!f.length, 'geen fouten in de console ' + f.join(' | '));
  ok(await p.evaluate(() => document.documentElement.dataset.thema === 'licht'), 'altijd licht');
  const html = fs.readFileSync(path.join(root, 'uitleg/index.html'), 'utf8');
  ok(!/hang/i.test(html), 'geen "hangen"'); ok(!/€\s?\d/.test(html), 'geen prijzen');
  ok(/op-niveau\.nl\/burgerschap\/uitleg\//.test(fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8')), 'in de sitemap');
  ok(/BASIS \+ 'index\.html'/.test(fs.readFileSync(path.join(root, 'sw.js'), 'utf8')), 'service worker laat losse pagina\'s met rust');
  await b.close(); if (fout) { console.log(fout + ' fout(en)'); process.exit(1) } console.log('Alle uitlegtests geslaagd');
})();
