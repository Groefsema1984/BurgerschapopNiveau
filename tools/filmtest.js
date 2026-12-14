// Test uitlegfilmpjes (src/films.js, overgenomen van Rekenen PR 179). De lijst en koppeling van op-niveau.nl/uitleg/films worden nagebootst.
// Na 2 fouten op hetzelfde leerdoel een kaartje (1x per dag per leerdoel), het filmpje opent in een venster, bekeken blijft lokaal.
// Gebruik: python3 -m http.server 8765 &  node tools/filmtest.js
const { chromium } = require('playwright');
let fout = 0; const ok = (c, m) => { if (!c) { fout++; console.log('✗ ' + m) } else console.log('✓ ' + m) };
(async () => {
  const b = await chromium.launch(); const c = await b.newContext();
  await c.route(/supabase|script\.google|unsplash/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":false}' }));
  let ld = 'grondwet.7';
  await c.route(/op-niveau\.nl\/uitleg\/films\//, r => { const u = r.request().url(), h = { 'access-control-allow-origin': '*' };
    if (/films\.json$/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', headers: h, body: JSON.stringify([
      { id: 'bs7-test', vak: 'burgerschap', groep: 9, titel: 'Testfilm klas 1' }, { id: 'bs3-test', vak: 'burgerschap', groep: 3, titel: 'Testfilm groep 3' }, { id: 'r-test', vak: 'rekenen', groep: 6, titel: 'Rekenfilm' }]) });
    if (/koppeling\.json$/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', headers: h, body: JSON.stringify({ burgerschap: { 'bs7-test': [ld, 'BESTAAT.NIET'], 'bs3-test': [ld] } }) });
    return r.fulfill({ status: 404, body: '' }) });
  const p = await c.newPage(); const f = []; p.on('pageerror', e => f.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(400);
  ld = await p.evaluate(() => Object.keys(LD).find(k => LD[k].niv === 7 && !/[bw]$/.test(k)));
  await p.reload(); await p.waitForTimeout(400);
  await p.evaluate(() => { demoStart(); document.querySelector('#kKlas').value = 'klas 1 vwo'; kiesKlas(); });
  await p.waitForTimeout(1600);
  ok(await p.evaluate(() => FILMS && FILMS.lijst.length) === 2, 'alleen filmpjes van Burgerschap, niet van Rekenen');
  await p.evaluate(() => go('home'));
  ok(/Uitlegfilmpjes/.test(await p.evaluate(() => (document.getElementById('filmKaart') || {}).textContent || '')), 'beginscherm: kaart uitlegfilmpjes');
  const r = await p.evaluate(ld => { startOefen({ modus: 'slim' }); introNodig = () => false;
    const res = { goed: false, gegeven: 'x', juist: 'y' }, een = () => { const it = maakItem(ld, { bron: 'oefen' }); Q = { it, keuze: null, klaar: false }; go('quiz'); toonFeedback(it, res); return !!document.querySelector('#qfb .filmkaart') };
    const na1 = een(), na2 = een(), tekst = (document.querySelector('#qfb .filmkaart') || {}).textContent || '', na3 = een();
    return { na1, na2, tekst, na3, gekozen: filmVoorLd(ld).id } }, ld);
  ok(!r.na1, 'na 1 fout nog geen filmkaartje');
  ok(r.na2 && /Bekijk de uitleg/.test(r.tekst), 'na 2 fouten op hetzelfde leerdoel: kaartje met "Bekijk de uitleg"');
  ok(!r.na3, 'hoogstens 1x per dag per leerdoel');
  ok(r.gekozen === 'bs7-test', 'bij meer films: de groep die het dichtst bij het niveau ligt');
  await p.evaluate(() => filmOpen('bs7-test')); await p.waitForTimeout(200);
  const v = await p.evaluate(() => { const l = document.getElementById('filmLaag'), vid = l && l.querySelector('video'); return { open: !!l, src: vid && vid.querySelector('source').src, track: vid && (vid.querySelector('track') || {}).src } });
  ok(v.open && /op-niveau\.nl\/uitleg\/films\/burgerschap\/bs7-test\.mp4$/.test(v.src || '') && /bs7-test\.vtt$/.test(v.track || ''), 'filmpje met ondertitels van op-niveau.nl in een venster');
  await p.evaluate(() => { document.querySelector('#filmLaag video').dispatchEvent(new Event('play')); filmSluit() });
  const lok = await p.evaluate(() => ({ l: JSON.parse(localStorage.getItem('opn-films-burgerschap') || '{}'), s: JSON.stringify(S) }));
  ok(lok.l.b && lok.l.b['bs7-test'] === 1, 'bekeken staat alleen op dit apparaat');
  ok(!/bs7-test|opn-films/.test(lok.s), 'niets over filmpjes in de leerlingstaat');
  await p.evaluate(() => go('films')); await p.waitForTimeout(200);
  ok(/Testfilm klas 1/.test(await p.evaluate(() => document.getElementById('app').textContent)), 'uitlegbibliotheek toont de filmpjes');
  ok(f.length === 0, 'geen fouten in de pagina' + (f.length ? ': ' + f[0] : ''));
  await b.close(); console.log(fout ? fout + ' fout(en)' : 'Alle filmtests geslaagd'); process.exit(fout ? 1 : 0);
})();
