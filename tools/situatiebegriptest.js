// Test van "eerst de situatie, dan het begrip" (src/inhoud/b8p-situatie-begrip.js, stap 2 minder plat, keuring 16 25-12).
// Gebruik: python3 -m http.server 8765 &  node tools/situatiebegriptest.js
// Controleert: elk woord is een begrip van dat thema tot en met niveau 4, het woord staat niet in de situatie,
// leesnorm van het beginniveau van het begrip, en bij oefenen komt de situatie de eerste 2 keer echt,
// met precies één goed antwoord en een uitleg bij elke foute keuze.
const { chromium } = require('playwright');
let fout = 0; const ok = (c, m) => { if (!c) { fout++; console.log('✗ ' + m) } else console.log('✓ ' + m) };
(async () => {
  const b = await chromium.launch(); const c = await b.newContext();
  await c.route(/supabase|script\.google/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":false}' }));
  const p = await c.newPage(); await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const mis = [], lang = [], weg = []; let tot = 0;
    const norm = v => v <= 2 ? 8 : v <= 4 ? 12 : 15;
    for (const t of THEMAS) for (const [w, tekst] of Object.entries(t.sitBegrip || {})) {
      tot++;
      const x = t.begrippen.find(y => y[0] === w);
      if (!x || x[2] > 4) { mis.push(t.id + ':' + w); continue }
      for (const z of tekst.replace(/"/g, '').split(/(?<=[.?!])\s+/)) if (z.split(/\s+/).length > norm(x[2])) lang.push(w + ': ' + z);
      const stam = w.toLowerCase().replace(/(en|e|s)$/, '');
      if (tekst.toLowerCase().includes(stam)) weg.push(w);
      for (const y of (t.sitNiet || {})[w] || []) if (!t.begrippen.some(q => q[0] === y)) mis.push(t.id + ':' + w + ' niet ' + y);
    }
    return { mis, lang, weg, tot };
  });
  ok(r.tot >= 150, `minstens 150 situaties (nu ${r.tot})`);
  ok(!r.mis.length, 'elk woord is een begrip van het thema tot en met niveau 4' + (r.mis.length ? ': ' + r.mis.join(', ') : ''));
  ok(!r.lang.length, 'leesnorm van het beginniveau' + (r.lang.length ? ': ' + r.lang.join(' | ') : ''));
  ok(!r.weg.length, 'het woord staat niet in de situatie' + (r.weg.length ? ': ' + r.weg.join(', ') : ''));
  // bij oefenen: de eerste 2 keer een situatie, daarna weer de gewone begripsvraag
  const o = await p.evaluate(() => {
    demoStart(); document.querySelector('#kKlas').value = 'groep 6'; kiesKlas();
    SES = { soort: 'oefen' }; const fouten = []; let sit = 0, tot = 0, na = 0;
    for (const ld of LDS.filter(l => /\.\d+b$/.test(l.id) && l.niv <= 4)) {
      for (let i = 0; i < 6; i++) {
        S.intro = S.intro || {}; S.intro[ld.sub + '.g' + ld.niv] = 1;   // uitleg vooraf van dit niveau gezien
        S.ld[ld.id] = Object.assign({}, S.ld[ld.id] || {}, { n: i < 3 ? 0 : 5 });
        const it = maakItem(ld.id, { seed: 31 + i * 7919, vorm: 'mc', trede: 3 }), v = it.v;
        if (i >= 3) { if (v.sit) na++; continue }
        tot++; if (!v.sit) continue; sit++;
        if (v.fout.includes(v.goed)) fouten.push(ld.id + ' goed ook fout');
        for (const f of v.fout) if (!v.ffb || !v.ffb[f]) fouten.push(ld.id + ' geen uitleg bij ' + f);
        const t = THEMAS[ld.tv - 1], niet = (t.sitNiet || {})[v.goed] || [];
        for (const f of v.fout) if (niet.includes(f)) fouten.push(ld.id + ' ' + f + ' past ook');
      }
    }
    return { sit, tot, na, fouten: fouten.slice(0, 8) };
  });
  ok(o.sit > o.tot * 0.6, `bij oefenen de eerste keren een situatie (${o.sit} van ${o.tot})`);
  // keuring 16 (25-12): elke situatie kan ook echt getoond worden (staat in de pool van een begripsvraag bij het oefenen)
  const dek = await p.evaluate(() => {
    SES = { soort: 'oefen' }; const gezien = new Set();
    for (const ld of LDS.filter(l => /\.\d+b$/.test(l.id))) for (let i = 0; i < 60; i++) {
      S.intro = S.intro || {}; S.intro[ld.sub + '.g' + ld.niv] = 1;   // uitleg vooraf van dit niveau gezien
      S.ld[ld.id] = Object.assign({}, S.ld[ld.id] || {}, { n: 0 }); const v = ld.gen(RNG(17 + i * 104729)); if (v.sit) gezien.add(ld.sub + ':' + v.goed) }
    const nooit = []; for (const t of THEMAS) for (const w of Object.keys(t.sitBegrip || {})) if (!gezien.has(t.id + ':' + w)) nooit.push(t.id + ':' + w);
    return nooit;
  });
  ok(!dek.length, 'elke situatie wordt bij het oefenen getoond' + (dek.length ? ` (${dek.length} nooit): ` + dek.slice(0, 15).join(', ') : ''));
  ok(o.na === 0, 'na 2 keer weer de gewone begripsvraag');
  ok(!o.fouten.length, 'één goed antwoord en uitleg bij elke foute keuze' + (o.fouten.length ? ': ' + o.fouten.join(', ') : ''));
  await b.close(); if (fout) { console.log(fout + ' fout(en)'); process.exit(1) } console.log('Alle situatie-begriptests geslaagd');
})();
