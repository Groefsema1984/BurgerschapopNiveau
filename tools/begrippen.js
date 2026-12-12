// Maakt begrippen/begrippen.json uit de begrippen per thema (gedeelde vorm, afgesproken met thread 16):
// {versie:"2026", vak:"burgerschap", schaal, begrippen:{ woord:{uitleg (hoogstens 20 woorden), niv, dom, ook:[vakken]} }}
// Gebruik: python3 -m http.server 8765 &  node tools/begrippen.js            (schrijft het bestand)
//          node tools/begrippen.js --check   (CI: faalt als het bestand niet klopt met de app)
//          node tools/begrippen.js --ook a.json:natuur b.json:taal   (vult "ook" met vakken die hetzelfde woord hebben)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BESTAND = path.join(__dirname, '../begrippen/begrippen.json');
const check = process.argv.includes('--check');
const ookIdx = process.argv.indexOf('--ook'), ookBron = ookIdx > 0 ? process.argv.slice(ookIdx + 1) : [];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(500);
  const lijst = await p.evaluate(() => THEMAS.flatMap(t => t.begrippen.map(x => ({ w: x[0], u: x[1], niv: x[2], dom: t.dom }))));
  await b.close();
  const oud = fs.existsSync(BESTAND) ? JSON.parse(fs.readFileSync(BESTAND, 'utf8')) : { begrippen: {} };
  const zin = u => { const t = u.trim(); return t[0].toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.') };
  const uit = {};
  // per woord de uitleg van het laagste niveau (dat is de eerste keer dat een kind het woord tegenkomt)
  for (const x of lijst.sort((a, c) => a.niv - c.niv)) { const k = x.w.toLowerCase(); if (!uit[k]) uit[k] = { uitleg: zin(x.u), niv: x.niv, dom: x.dom, ook: (oud.begrippen[k] || {}).ook || [] } }
  for (const a of ookBron) { const [f, vak] = a.split(':'); const j = JSON.parse(fs.readFileSync(f, 'utf8')); for (const k of Object.keys(j.begrippen || {})) if (uit[k.toLowerCase()] && !uit[k.toLowerCase()].ook.includes(vak)) uit[k.toLowerCase()].ook.push(vak) }
  const json = { versie: '2026', vak: 'burgerschap', schaal: 'po-vo',
    toelichting: 'niv op de gedeelde schaal: 1-6 = groep 3 t/m 8, 7-12 = klas 1 t/m 6. dom = domein in de app (D democratie, R rechtsstaat, W waarden en dilemma\'s, S samenleven en diversiteit, M meedoen en geld, N nieuws en media). Komt een woord op meer niveaus voor, dan staat hier de uitleg van het laagste niveau.',
    begrippen: Object.fromEntries(Object.keys(uit).sort((a, c) => a.localeCompare(c, 'nl')).map(k => [k, uit[k]])) };
  const lang = Object.entries(json.begrippen).filter(([, v]) => v.uitleg.split(/\s+/).length > 20).map(([k]) => k);
  if (lang.length) { console.log('✗ uitleg langer dan 20 woorden: ' + lang.join(', ')); process.exit(1) }
  if (check) {
    const n = Object.keys(json.begrippen), o = oud.begrippen || {};
    const mis = n.filter(k => !o[k] || o[k].uitleg !== json.begrippen[k].uitleg || o[k].niv !== json.begrippen[k].niv);
    const weg = Object.keys(o).filter(k => !json.begrippen[k]);
    if (mis.length || weg.length) { console.log(`✗ begrippen.json loopt niet gelijk met de app (${mis.length} anders, ${weg.length} weg): ${mis.concat(weg).slice(0, 8).join(', ')}. Draai node tools/begrippen.js`); process.exit(1) }
    console.log(`✓ begrippen.json klopt met de app (${n.length} begrippen)`); return;
  }
  fs.writeFileSync(BESTAND, JSON.stringify(json, null, 1) + '\n');
  console.log(`begrippen.json: ${Object.keys(json.begrippen).length} begrippen, ${Object.values(json.begrippen).filter(v => v.ook.length).length} ook in een ander vak`);
})();
