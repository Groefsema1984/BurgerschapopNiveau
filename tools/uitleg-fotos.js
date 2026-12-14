// Maakt de schermafbeeldingen voor de uitlegpagina (uitleg/*.jpg). Gebruik: node tools/uitleg-fotos.js
// Werkt met een demo-leerling: er gaat niets naar de server.
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
const POORT = 8792, root = path.join(__dirname, '..'), UIT = path.join(root, 'uitleg');
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT)], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 900));
  const b = await chromium.launch();
  const nieuw = async () => { const c = await b.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
    await c.route(/supabase|script\.google/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":false}' }));
    const p = await c.newPage(); p.on('pageerror', e => console.log('FOUT', e.message)); return p; };
  const foto = async (p, n) => { await p.waitForTimeout(500); await p.screenshot({ path: path.join(UIT, n + '.jpg'), type: 'jpeg', quality: 82 }); console.log('✓ ' + n); };
  // 1. Instaptoets: eerst groep of klas kiezen
  let p = await nieuw(); await p.goto(`http://localhost:${POORT}/index.html?test=1`); await p.waitForTimeout(800);
  await p.evaluate(() => scrollTo(0, 0)); await foto(p, 'instaptoets');
  // Demo-leerling in groep 7 met wat voortgang
  p = await nieuw(); await p.goto(`http://localhost:${POORT}/index.html`); await p.waitForTimeout(600);
  await p.evaluate(() => { demoStart(); document.querySelector('#kKlas').value = 'groep 7'; kiesKlas(); });
  await p.evaluate(() => { document.querySelectorAll('.melding').forEach(m => m.remove()); S.ld = S.ld || {}; let k = 0;
    for (const l of LDS.filter(l => l.niv <= 5)) { k++; const b = l.niv <= 3 ? 90 : l.niv === 4 ? (k % 3 ? 85 : 55) : (k % 4 === 0 ? 40 : 0); if (b) S.ld[l.id] = { b, n: 6, tr: 3, rij: 0, frij: 0, l: Date.now(), u: 0 }; }
    bewaar(false); go('home'); scrollTo(0, 0); });
  await p.addStyleTag({ content: '.melding{display:none!important}' });
  await foto(p, 'start');
  // 2. Thema: wat je moet weten en begrippen
  await p.evaluate(() => { const t = THEMAS.find(t => t.id === 'inspraak') || THEMAS[0]; go('thema', { th: t.nr }); scrollTo(0, 0); }); await foto(p, 'thema');
  // 3. Een meerkeuzevraag, daarna een fout antwoord met uitleg bij die keuze
  const mc = async (ldId, naam, fout) => {
    for (let s = 1; s < 40; s++) {
      const ok = await p.evaluate(([ldId, s]) => { const it = maakItem(ldId, { seed: s, trede: 3 }); if (!it || it.vorm !== 'mc' || !it.opties.some(o => o.fb)) return false;
        SES = { soort: 'oefen', ctx: { modus: 'ld', ld: ldId, niv: S.niv }, titel: LD[ldId].naam, n: 10, i: 3, res: [true, true, false], recent: [], start: { b: [], ld: {} } }; toonItem(it); scrollTo(0, 0); return true; }, [ldId, s]);
      if (ok) break; }
    await foto(p, naam);
    if (fout) { await p.evaluate(() => { const i = Q.it.opties.findIndex(o => !o.goed && o.fb); kiesOptie(i); indienen(true); });
      await p.waitForTimeout(400); await p.evaluate(() => { const f = document.querySelector('#qfb,.feedback'); if (f) { f.scrollIntoView({ block: 'start' }); scrollBy(0, -260); } }); await foto(p, fout); }
  };
  await mc('verkiezingen.5', 'vraag', 'uitleg-na-fout');
  await mc('inspraak.5b', 'begrip', null);
  // 4. Mijn gemeente (lokaal) en kerndoelen
  await p.evaluate(() => { const [id, g] = Object.entries(GEMEENTEN).find(([id, g]) => /Castricum/.test(g.naam)) || Object.entries(GEMEENTEN)[0];
    lokaalZet(id + '.' + kernCode(g.kernen[0])); lokaalStart(); scrollTo(0, 0); }); await foto(p, 'lokaal');
  await b.close(); srv.kill();
})();
