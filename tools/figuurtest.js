// Figuur in beeld (melding Digitaal 28-12): stelt een typ-, tik- of verbetervraag dezelfde vraag over een grafiek, tabel of
// bonnetje, dan staat die figuur er ook bij. Gebruik: POORT=8765 node tools/figuurtest.js
const { chromium } = require('playwright');
const POORT = process.env.POORT || 8765;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto(`http://127.0.0.1:${POORT}/index.html`, { waitUntil: 'load' }); await p.waitForTimeout(1500);
  let fout = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) fout++ };
  const r = await p.evaluate(() => { const uit = { n: 0, weg: [] };
    for (const l of LDS) for (const vorm of [undefined, 'open', 'tik', 'sab', 'mc']) for (let s = 1; s <= 6; s++) {
      let it; try { it = maakItem(l.id, { trede: 3, vorm, seed: s }) } catch (e) { continue }
      if (!it || !it.v || !it.v.fig || !['open', 'tik', 'sab', 'mc'].includes(it.vorm)) continue;
      uit.n++; if (!it.fig) uit.weg.push(l.id + ' ' + it.vorm) }
    return uit });
  ok(r.n > 50, `vragen met een figuur bekeken: ${r.n}`);
  ok(!r.weg.length, 'elke vraag over een figuur toont die' + (r.weg.length ? ': ' + [...new Set(r.weg)].slice(0, 12).join(', ') : ''));
  await b.close(); console.log(fout ? fout + ' fout(en)' : 'Figuur klopt'); process.exit(fout ? 1 : 0);
})();
