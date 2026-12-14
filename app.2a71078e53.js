// ===== Op Niveau-app (App Store en Google Play) · © 2026 Op Niveau =====
// De winkel-app zet "OpNiveauApp" in de user-agent. Dan: geen uitleg over het beginscherm, geen betaalknoppen (inStoreApp),
// een knop terug naar alle vakken, en na het koppelen terug naar op-niveau.nl (zo koppelt één link alle vakken achter elkaar).
// Ook vanaf het startscherm op op-niveau.nl/app in de browser (?schil=1): knop terug, voortgang mee terug, Slimme Start.
// Zelfde bestand in Rekenen, Taal, Topo en Typen. Wat per vak anders is, staat in OPN_VAK (src/opnvak.js).
const OPN_APP = /OpNiveauApp/.test((typeof navigator !== 'undefined' && navigator.userAgent) || '');
const OPN_START = 'https://op-niveau.nl/app/?winkel=1';
const OPN_SCHIL = OPN_APP || (() => { try {
  if (/[?&]schil=0/.test(location.search)) { ['opn-schil', 'opn-test', 'opn-terug', 'opn-slim-tot', 'opn-slim-start', 'opn-slim-deel', 'opn-slim-volgend'].forEach(k => sessionStorage.removeItem(k)); return false; }   // ?schil=0: gewone site (bv. 'Meer over' na de instaptoets)
  if (/[?&]schil=1/.test(location.search)) sessionStorage.setItem('opn-schil', '1');
  return sessionStorage.getItem('opn-schil') === '1';
} catch (e) { return false; } })();
const OPN_TERUG = (() => { try {
  const t = new URLSearchParams(location.search).get('terug') || '';
  if (/^https:\/\/op-niveau\.nl\/[^\s<>"']*$/.test(t)) sessionStorage.setItem('opn-terug', t);
  return sessionStorage.getItem('opn-terug') || '';
} catch (e) { return ''; } })();
// ?koppelen=1: de app opent dit vak om een koppelcode in te typen (knop op het startscherm van de app)
let OPN_KOPPELEN = OPN_APP && (() => { try { return /[?&]koppelen=1/.test(location.search); } catch (e) { return false; } })();
// Slimme Start (?slim=15): meteen oefenen, een kwartier lang. Daarna terug naar alle vakken.
// Slimme Start voor alle vakken bestaat uit twee delen van 10 minuten: ?slim=10&deel=herhaal&volgend=Taal (eerst herhalen in dit vak),
// daarna via het startscherm ?slim=10&deel=nieuw in een ander vak (nieuwe stof).
(() => { try {
  const q = new URLSearchParams(location.search), m = /^\d+$/.exec(q.get('slim') || '');
  if (m) {
    sessionStorage.setItem('opn-slim-tot', String(Date.now() + Math.min(30, Math.max(5, +m[0])) * 60000)); sessionStorage.setItem('opn-slim-start', '1');
    const deel = q.get('deel'), volgend = q.get('volgend') || '';
    if (deel === 'herhaal' || deel === 'nieuw') sessionStorage.setItem('opn-slim-deel', deel); else sessionStorage.removeItem('opn-slim-deel');
    if (deel === 'herhaal' && /^[A-Za-z &]{2,30}$/.test(volgend)) sessionStorage.setItem('opn-slim-volgend', volgend); else sessionStorage.removeItem('opn-slim-volgend');
  }
} catch (e) { } })();
const opnSlimDeel = () => { try { return sessionStorage.getItem('opn-slim-deel') || ''; } catch (e) { return ''; } };
const opnSlimVolgend = () => { try { return sessionStorage.getItem('opn-slim-volgend') || ''; } catch (e) { return ''; } };
const opnSlimTot = () => { try { return +sessionStorage.getItem('opn-slim-tot') || 0; } catch (e) { return 0; } };
// Gratis instaptoets (?test=1, vanaf het startscherm bij een vak dat nog niet open is): zonder account één keer per vak
// per apparaat de instaptoets (Typen: de proefles). Daarna gaat het vak dicht: uitslag en "vraag je ouder om te koppelen".
// Er gaat niets naar de server; de uitslag (alleen getallen) staat in localStorage 'opn-test-<vak>'. Zie OPN_VAK.test.
let OPN_TEST = OPN_SCHIL && (() => { try {
  if (/[?&]test=1/.test(location.search)) sessionStorage.setItem('opn-test', '1');
  return sessionStorage.getItem('opn-test') === '1';
} catch (e) { return false; } })();
const opnTestSleutel = () => 'opn-test-' + (typeof OPN_VAK !== 'undefined' ? OPN_VAK.id : '');
function opnTestUitslag() { try { return JSON.parse(localStorage.getItem(opnTestSleutel()) || 'null'); } catch (e) { return null; } }
// true: dit scherm is overgenomen door de instaptoets (beginnen of het dichte vak)
function opnTestStap(scherm) {
  const T = typeof OPN_VAK !== 'undefined' && OPN_VAK.test;
  if (!T || typeof document === 'undefined' || !document.body) return false;
  if (T.heeftAccount()) { if (OPN_TEST) { OPN_TEST = false; try { sessionStorage.removeItem('opn-test'); } catch (e) { } } return false; }
  if (scherm === 'gezinKoppel') return false;   // koppelen mag altijd: dan vervangt het account de test
  // gewone browser zonder startscherm: de voorpagina en inloggen blijven gewoon bereikbaar (bijvoorbeeld voor de ouder)
  if (!OPN_SCHIL && ['voorpagina', 'welkom', 'inloggen', 'installeren', 'kopen'].includes(scherm)) return false;
  if (!T.isTest()) {
    if (!OPN_TEST) return false;
    if (!opnTestUitslag()) { setTimeout(() => T.start(), 0); return true; }
    opnTestDicht(); return true;                  // de test is op dit apparaat al gedaan
  }
  if (T.klaar() && !opnTestUitslag()) {
    const u = T.uitslag(); u.t = Date.now();
    try { localStorage.setItem(opnTestSleutel(), JSON.stringify(u)); } catch (e) { }
    if (scherm === T.uitslagScherm) return false;   // eerst de gewone uitslag van de toets laten zien
  }
  if (opnTestUitslag()) { opnTestDicht(); return true; }
  if (!T.mag(scherm)) { setTimeout(() => T.start(), 0); return true; }
  return false;
}
function opnTestDicht() {
  const u = opnTestUitslag() || {}, naam = OPN_VAK.naam || '', wat = OPN_VAK.test.wat || 'instaptoets', el = document.getElementById('app') || document.body;
  const esc2 = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const delen = (u.delen || []).map(([d, n]) => '<li style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:6px 0;border-bottom:1px solid rgba(12,29,72,.1)"><span>' + esc2(d) + '</span><b>' + (typeof n === 'number' ? 'niveau ' + n : esc2(n || '–')) + '</b></li>').join('');
  el.innerHTML = '<div style="max-width:560px;margin:28px auto 90px;padding:0 16px"><div style="background:#fff;border:1px solid rgba(12,29,72,.12);border-radius:18px;padding:24px 20px;text-align:center;box-shadow:0 6px 24px rgba(12,29,72,.08);color:#0C1D48">' +
    '<div style="font:700 12px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#C8651A">Gratis ' + wat + '</div>' +
    '<h2 style="margin:10px 0 14px">' + (u.t ? 'Je ' + wat + ' voor ' + esc2(naam) + ' is klaar!' : 'Je hebt de ' + wat + ' voor ' + esc2(naam) + ' al gedaan') + '</h2>' +
    (u.n ? '<div style="display:inline-grid;place-items:center;width:110px;height:110px;border-radius:50%;border:10px solid #F28C28;font:800 40px/1 system-ui,sans-serif">' + u.n + '</div><p style="margin:8px 0 0"><b>Jij zit op niveau ' + u.n + '</b> van de 12 niveaus.</p>' : '') +
    (delen ? '<ul style="list-style:none;padding:0;margin:16px auto;max-width:340px;text-align:left">' + delen + '</ul>' : '') +
    '<p style="margin:16px 0 6px">Wil je verder oefenen op jouw niveau? Vraag je ouder of verzorger om ' + esc2(naam) + ' te koppelen.</p>' +
    (OPN_APP ? '' : '<p style="margin:0 0 6px;font-size:15px;color:#4A5578">Voor ouders: op <a href="https://op-niveau.nl/" style="color:#0C1D48;font-weight:700">op-niveau.nl</a> kunt u alle vakken 7 dagen gratis proberen.</p>') +
    '<div style="display:flex;flex-direction:column;gap:10px;margin-top:16px"><button type="button" id="opnTestKoppel" style="font:700 16px system-ui,sans-serif;min-height:48px;border-radius:12px;border:0;background:#F28C28;color:#0C1D48;cursor:pointer">Ik heb een koppelcode</button>' +
    '<a id="opnTestTerug" href="' + esc2(opnStartUrl()) + '" style="font:700 16px/48px system-ui,sans-serif;min-height:48px;border-radius:12px;border:2px solid #0C1D48;color:#0C1D48;text-decoration:none">← Alle vakken</a></div>' +
    '<p style="margin:14px 0 0;font-size:14px;color:#4A5578">De gratis ' + wat + ' kun je één keer per vak doen.</p></div></div>';
  const k = document.getElementById('opnTestKoppel'); if (k) k.onclick = () => { if (typeof go === 'function') go('gezinKoppel'); };
  const a = document.getElementById('opnAlle'); if (a) a.hidden = true;
  window.scrollTo(0, 0);
}
// Het adres van het startscherm, met de voortgang van dit vak erbij (alleen getallen: niveau, procent, per onderdeel).
function opnStartUrl() {
  let u = OPN_APP ? OPN_START : 'https://op-niveau.nl/app/';
  try {
    const v = typeof OPN_VAK !== 'undefined' && OPN_VAK.voortgang && OPN_VAK.voortgang();
    if (v && v.d) u += (u.indexOf('?') > -1 ? '&' : '?') + 'vg=' + [OPN_VAK.id, v.n || 0, Math.round(v.p || 0), v.d.map(x => Math.max(0, Math.min(100, Math.round(x || 0)))).join('.'), Math.max(0, Math.min(999, Math.round(v.h || 0)))].join('~');
  } catch (e) { }
  return u;
}
// na het koppelen (of als dit apparaat al gekoppeld was): terug naar de koppelpagina op op-niveau.nl voor het volgende vak
function opnNaKoppelen() { if (!OPN_TERUG) return false; try { sessionStorage.removeItem('opn-terug'); } catch (e) { } location.href = OPN_TERUG; return true; }
// knop "Alle vakken" (in de winkel-app en vanaf het startscherm, alleen op het beginscherm van het vak).
// reclame: dit scherm is de voorpagina of het koopscherm van het vak (standaard: schermnaam 'voorpagina' of 'kopen').
function opnKnop(scherm, reclame) {
  if (opnTestStap(scherm)) return;
  if (!OPN_SCHIL || typeof document === 'undefined' || !document.body) return;
  if (OPN_KOPPELEN && scherm !== 'gezinKoppel') {
    OPN_KOPPELEN = false;
    const al = typeof S !== 'undefined' && S && S.gezin;
    if (al && opnNaKoppelen()) return;   // al gekoppeld: meteen terug
    if (!al && typeof go === 'function') { setTimeout(() => go('gezinKoppel'), 0); return; }
  }
  if (OPN_APP) {
    // de voorpagina en het koopscherm van een vak (met prijzen en aanmelden) horen niet in de winkel-app: terug naar alle vakken
    if (reclame === undefined ? (scherm === 'voorpagina' || scherm === 'kopen') : reclame) { location.replace(OPN_START); return; }
    // winkelregels: geen links naar prijzen, het ouderportaal of aanmelden, ook niet in het menu of de voettekst
    document.querySelectorAll('a[href]').forEach(l => { if (/prijzen|account\.html|aanmelden|kopen/.test(l.getAttribute('href') || '')) l.style.display = 'none'; });
  }
  // Slimme Start: zodra het kind op het beginscherm van het vak is (ingelogd), meteen beginnen (herhalen of slim oefenen)
  try {
    if (scherm === 'home' && sessionStorage.getItem('opn-slim-start') && typeof OPN_VAK !== 'undefined' && OPN_VAK.slim) {
      sessionStorage.removeItem('opn-slim-start');
      const herhaal = opnSlimDeel() === 'herhaal' && OPN_VAK.herhaal;
      setTimeout(() => herhaal ? OPN_VAK.herhaal() : OPN_VAK.slim(), 0);
    }
  } catch (e) { }
  let a = document.getElementById('opnAlle');
  if (!a) {
    a = document.createElement('a'); a.id = 'opnAlle'; a.textContent = '← Alle vakken';
    a.style.cssText = 'position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:60;background:#0C1D48;color:#fff;font:700 15px/1 system-ui,sans-serif;padding:12px 16px;border-radius:999px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    a.onclick = () => { a.href = opnStartUrl(); };
    document.body.appendChild(a);
  }
  a.href = opnStartUrl();
  a.hidden = !['home', 'welkom', 'voorpagina', 'instapIntro'].includes(scherm);
  opnSlimBalk();
}
// Knopje rechtsboven tijdens Slimme Start: hoeveel minuten nog, daarna terug naar alle vakken (of door naar deel 2).
function opnSlimBalk() {
  const tot = opnSlimTot(); let b = document.getElementById('opnSlim');
  if (!tot) { if (b) b.hidden = true; return; }
  const deel = opnSlimDeel(), volgend = opnSlimVolgend();
  const klaarUrl = () => { const u = opnStartUrl(); return volgend ? u + (u.indexOf('?') > -1 ? '&' : '?') + 'verder=1' : u; };
  if (!b) {
    b = document.createElement('a'); b.id = 'opnSlim'; b.setAttribute('role', 'status');
    b.style.cssText = 'position:fixed;right:12px;top:calc(10px + env(safe-area-inset-top));z-index:61;background:#F28C28;color:#0C1D48;font:700 15px/1.2 system-ui,sans-serif;padding:12px 16px;border-radius:999px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25);max-width:70vw';
    b.onclick = e => { if (Date.now() < opnSlimTot()) { e.preventDefault(); return; } b.href = klaarUrl(); try { ['opn-slim-tot', 'opn-slim-deel', 'opn-slim-volgend'].forEach(k => sessionStorage.removeItem(k)); } catch (x) { } };
    document.body.appendChild(b);
    setInterval(opnSlimBalk, 20000);
  }
  b.hidden = false;
  const rest = Math.ceil((tot - Date.now()) / 60000);
  const wat = deel === 'herhaal' ? 'Deel 1 · herhalen' : deel === 'nieuw' ? 'Deel 2 · nieuwe stof' : 'Slimme Start';
  if (rest > 0) { b.textContent = '⏱ ' + wat + ' · nog ' + rest + ' min'; b.removeAttribute('href'); b.style.pointerEvents = 'none'; b.style.opacity = '.92'; }
  else {
    b.textContent = volgend ? '✓ Deel 1 klaar! Door naar deel 2: ' + volgend : deel === 'nieuw' ? '✓ Klaar voor vandaag! Terug naar alle vakken' : '✓ Kwartier geoefend! Terug naar alle vakken';
    b.href = klaarUrl(); b.style.pointerEvents = 'auto'; b.style.opacity = '1';
  }
}

// ===== Kop voor bezoekers van een vaksite: hetzelfde menu als op op-niveau.nl (gedeeld bestand, in elk vak gelijk) =====
// Nodig in shell.html: <nav class="opmenu" id="opmenu" aria-label="Hoofdmenu"></nav> in .topnav .rij1, na de logoknop.
// Roep opnMenuVul() aan bij elke render (bijvoorbeeld in ui.js naast het vullen van #menu).
const OPN_SITE = 'https://op-niveau.nl/';
function opnMenuHtml() {
  return '<a href="' + OPN_SITE + '#vakken">De vakken</a>'
    + '<a href="' + OPN_SITE + '#zo-werkt-het" onclick="return opnZoWerktHet()">Zo werkt het</a>'
    + '<a href="' + OPN_SITE + 'prijzen.html">Prijzen</a>'
    + '<a href="' + OPN_SITE + 'scholen.html">Voor scholen</a>';
}
// "Zo werkt het": naar het blok op de eigen voorpagina als dat er is, anders naar op-niveau.nl
function opnZoWerktHet() {
  if (typeof vpNaar === 'function') { vpNaar('zo-werkt-het'); if (document.getElementById('zo-werkt-het')) return false; }
  return true;
}
// alleen voor bezoekers: niet als een kind is ingelogd en niet op een schoolaccount
function opnMenuVul() {
  const om = document.getElementById('opmenu'); if (!om) return;
  const kind = typeof S !== 'undefined' && S && S.naam, school = typeof SCHOOL !== 'undefined' && SCHOOL;
  om.innerHTML = !kind && !school ? opnMenuHtml() : '';
}

// ===== Master-ontwikkelaarsinlog van Op Niveau (in alle apps precies hetzelfde bestand) =====
// Eén persoonlijke code die in elke app alles opent: alle niveaus en levels, alles bekijken, het docentscherm.
// - In de app staat alleen een PBKDF2-hash van de code (SHA-256, 310.000 rondes, eigen zout). De code zelf staat nergens.
// - Intypen kan in elk docent-inlogveld. Daarna blijft dit apparaat ontgrendeld (localStorage 'gs-master').
//   Alle apps op groefsema1984.github.io delen die opslag: één keer inloggen opent ze allemaal.
// - Leerlinggegevens blijven op de server beveiligd: daar staat dezelfde code als scripteigenschap MASTER_CODE.
// - Nieuwe code? node tools/masterhash.js "nieuwe code" en vervang GS_MASTER hieronder in elke app.
const GS_MASTER = { zout:'53f9cf2edac16f4de9305d71fdc2f092', rondes:310000, hash:'41f70387e1bb11cb9e56b02b26b86c39e4dff6f9023a4f742132232142dabbea' };
const GS_MASTER_KEY = 'gs-master';
const gsMasterNorm = c => String(c||'').trim().toLowerCase();
async function gsMasterCheck(code){
  try{
    const c=gsMasterNorm(code); if(!c||!(window.crypto&&crypto.subtle)) return false;
    const zout=new Uint8Array(GS_MASTER.zout.match(/../g).map(h=>parseInt(h,16)));
    const sleutel=await crypto.subtle.importKey('raw',new TextEncoder().encode(c),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:zout,iterations:GS_MASTER.rondes},sleutel,256);
    return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('')===GS_MASTER.hash;
  }catch(e){ return false }
}
// code op dit apparaat (alleen gezet na een geslaagde controle)
const gsMasterCode = () => { try{ return localStorage.getItem(GS_MASTER_KEY)||'' }catch(e){ return '' } };
const gsMaster = () => !!gsMasterCode();
// controleert de code; klopt hij, dan wordt dit apparaat ontgrendeld en geeft hij true
async function gsMasterIn(code){
  if(!await gsMasterCheck(code)) return false;
  try{ localStorage.setItem(GS_MASTER_KEY,gsMasterNorm(code)) }catch(e){}
  return true;
}
// vergrendelt dit apparaat weer (in alle apps tegelijk)
function gsMasterUit(){ try{ localStorage.removeItem(GS_MASTER_KEY) }catch(e){} }
// Makerstoegang vanaf het startscherm van de Op Niveau-app: het startscherm opent het vak met #gsm=<code>.
// De code gaat meteen uit het adres. Is hij nieuw op dit apparaat, dan stopt de app even (de rest van dit script
// draait niet, zodat het vak niet doorstuurt), wordt de code gecontroleerd tegen GS_MASTER en laadt de pagina opnieuw.
if(/^#gsm=/.test(location.hash)){
  const c=gsMasterNorm(decodeURIComponent(location.hash.slice(5)));
  history.replaceState(null,'',location.pathname+location.search);
  if(c!==gsMasterCode()){ gsMasterIn(c).then(()=>location.reload()); throw new Error('De code wordt gecontroleerd'); }
}

// Burgerschap op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Burgerschap op Niveau · kern: instellingen, hulpfuncties, staat, opslag en synchronisatie =====
// Zusje van Rekenen, Taal en Geschiedenis op Niveau: dezelfde opbouw (12 niveaus, domeinen, instaptoets, adaptief oefenen, niveautoets),
// maar met eigen opslag-sleutels, zodat de apps naast elkaar op hetzelfde apparaat (en dezelfde website) werken.
const TON_SERVER = "";   // geen eigen Google-server: Burgerschap op Niveau werkt via de ouderomgeving (gezin.js); leeg = testmodus
const DATA_ENDPOINT_URL = (typeof window!=="undefined"&&"TON_ENDPOINT" in window)?String(window.TON_ENDPOINT||""):TON_SERVER;   // window.TON_ENDPOINT='' geeft testmodus (alleen op dit apparaat)
const BOUW = '2a71078e53';
const APP_NAAM = 'Burgerschap op Niveau';
// Groepen en klassen. Burgerschap is één doorlopende leerlijn van groep 3 tot en met 6 vwo, met dezelfde niveau-indeling als Rekenen:
// Niveau 1-6 = groep 3-8 (eindniveau basisschool = alle kerndoelen po), Niveau 7-8 = klas 1-2 (kerndoelen onderbouw vo),
// Niveau 9 = klas 3 (vmbo maatschappijleer), Niveau 10-12 = klas 4-6 (maatschappijleer en vraagstukken havo/vwo).
const GROEPEN = ['groep 3','groep 4','groep 5','groep 6','groep 7','groep 8'];
const SCHOOLTYPEN = [{id:'vmbo',jaren:4,start:6,doel:9},{id:'havo',jaren:5,start:6,doel:11},{id:'vwo',jaren:6,start:6,doel:12}];
const KLASSEN = GROEPEN.concat(...SCHOOLTYPEN.map(t=>Array.from({length:t.jaren},(_,i)=>`klas ${i+1} ${t.id}`)));
const VER = 3;                            // versie van de opgeslagen staat (zelfde nummering als de andere apps)
// Ontwikkelaarsmodus (ontgrendeld met de docentcode): eigen opslag, niets naar de server, telt niet mee in statistieken.
const DEV_VLAG='burgniveau-dev', DEV = (()=>{ try{ const v=localStorage.getItem(DEV_VLAG); return v==='1'||(v===null&&gsMaster()) }catch(e){ return false } })();   // master-inlog (master.js): standaard aan
const KEY = DEV ? 'burgniveau-dev-staat' : 'burgniveau-v1';
const OUTBOX = 'burgniveau-outbox';
const IDLE_MS = 90*1000;

// De niveaus volgen de opbouw van de kerndoelen: in het po ervaren, verkennen en beschrijven (Niveau 1-6), in de onderbouw
// inzicht tonen en reflecteren (Niveau 7-8), daarna maatschappijleer en maatschappelijke vraagstukken (Niveau 9-12).
// ref = groep of klas waar het niveau bij hoort.
const NIVEAUS = [
  {n:1,ref:'Groep 3',titel:'Samen in de klas',              sub:'Om de beurt, eerlijk delen, regels in de klas en iedereen is anders'},
  {n:2,ref:'Groep 4',titel:'Wat mag ik en wat moet ik?',    sub:'Kinderrechten, afspraken, stemmen in de klas en ruzie oplossen'},
  {n:3,ref:'Groep 5',titel:'Meepraten en meedoen',          sub:'Regels en wetten, meepraten, verschillen tussen mensen en geld'},
  {n:4,ref:'Groep 6',titel:'Welke rechten heeft iedereen?', sub:'Gemeente, Grondwet, vooroordelen, geloven, nieuws en online veilig'},
  {n:5,ref:'Groep 7',titel:'Nederland is een democratie',   sub:'Regering, parlement, verkiezingen, politie, rechter en dilemma\'s'},
  {n:6,ref:'Groep 8',titel:'Klaar als burger',              sub:'Eindniveau basisschool: machtenscheiding, Europa, invloed, migratie en nepnieuws'},
  {n:7,ref:'Klas 1',titel:'De democratische rechtsstaat',   sub:'Basiswaarden, grondrechten, bestuurslagen en invloed uitoefenen'},
  {n:8,ref:'Klas 2',titel:'Macht en meedoen',               sub:'Eind onderbouw: trias politica, partijen, rechtspraak, identiteit en discriminatie'},
  {n:9,ref:'Klas 3 · vmbo maatschappijleer',titel:'Politiek en samenleving', sub:'Wetgeving, verzorgingsstaat, sociale cohesie en media'},
  {n:10,ref:'Klas 4 havo/vwo',titel:'Maatschappijleer',     sub:'Rechtsstaat, parlementaire democratie, verzorgingsstaat, pluriforme samenleving'},
  {n:11,ref:'Klas 5 havo/vwo',titel:'Vraagstukken van meer kanten', sub:'Een vraagstuk ontleden: belangen, waarden, macht en oplossingen'},
  {n:12,ref:'Klas 6 vwo',titel:'Een eigen oordeel',         sub:'Rechtvaardigheid, democratie onder druk en een onderbouwd oordeel'}
];
// Subdomeinen (onderdelen) = de thema's. Het wiel op de domeinpagina heeft per thema een ring per niveau.
// De thema's zelf (met kernpunten en begrippen) staan in src/inhoud/b0-themas.js.
const SUBDOMEINEN = {
  D:[{id:'inspraak',naam:'Meebeslissen en stemmen'},{id:'bestuur',naam:'Gemeente, provincie en waterschap'},{id:'rijk',naam:'Regering en parlement'},{id:'verkiezingen',naam:'Verkiezingen en partijen'},{id:'europa',naam:'Europa en de wereld'},{id:'invloed',naam:'Invloed uitoefenen'}],
  R:[{id:'regels',naam:'Regels en wetten'},{id:'grondrechten',naam:'Grondwet en grondrechten'},{id:'mensenrechten',naam:'Kinder- en mensenrechten'},{id:'machten',naam:'Scheiding der machten'},{id:'recht',naam:'Politie en rechtspraak'}],
  W:[{id:'basiswaarden',naam:'Vrijheid, gelijkwaardigheid, solidariteit'},{id:'normen',naam:'Normen en waarden'},{id:'dialoog',naam:'Praten, luisteren en conflicten'},{id:'dilemma',naam:'Dilemma\'s en botsende waarden'}],
  S:[{id:'identiteit',naam:'Identiteit en groepen'},{id:'diversiteit',naam:'Verschillen tussen mensen'},{id:'levensbeschouwing',naam:'Geloof en levensbeschouwing'},{id:'discriminatie',naam:'Vooroordelen en discriminatie'},{id:'migratie',naam:'Migratie en samenleven'}],
  M:[{id:'meedoen',naam:'Bijdragen aan de samenleving'},{id:'duurzaam',naam:'Duurzaamheid en de wereld'},{id:'geld',naam:'Omgaan met geld'},{id:'verzorgingsstaat',naam:'Werk, belasting en verzorgingsstaat'}],
  N:[{id:'nieuws',naam:'Nieuws, feit en mening'},{id:'online',naam:'Online veilig en respectvol'},{id:'beinvloeding',naam:'Reclame en algoritmes'},{id:'desinfo',naam:'Nepnieuws en betrouwbaarheid'}]
};
// Startniveau van de instaptoets: groep 3 = Niveau 1 ... groep 8 = 6; klas 1 = 7, klas 2 = 8, klas 3 = 9, klas 4 = 10, klas 5 = 11, klas 6 = 12.
// Het doelniveau: vmbo Niveau 9, havo Niveau 11, vwo Niveau 12.
function startNiveau(klas){ const k=String(klas||''); const g=k.match(/^groep (\d)/); if(g) return Math.max(1,Math.min(6,+g[1]-2));
  const m=k.match(/^klas (\d) (\w+)/); if(m){ const t=SCHOOLTYPEN.find(x=>x.id===m[2])||SCHOOLTYPEN[2]; return Math.min(t.doel,t.start+ +m[1]) } return 5 }
function doelNiveau(klas){ const m=String(klas||'').match(/^klas \d (\w+)/); return m?(SCHOOLTYPEN.find(x=>x.id===m[1])||{doel:12}).doel:6 }
const STARTNIVEAU_KLAS = Object.fromEntries(KLASSEN.map(k=>[k,startNiveau(k)]));
// Versie 3 (10-12-2026): nieuwe niveau-indeling (groep 3 t/m 6 vwo). Een oude staat krijgt het overeenkomstige niveau;
// voortgang per leerdoel en diploma's horen bij de oude indeling en beginnen opnieuw.
const NIV_OUD_NAAR_NIEUW = {1:2,2:3,3:4,4:4,5:5,6:5,7:6,8:6,9:7,10:8,11:9,12:10};
function migreer(st){ if(!st||typeof st!=='object') return st; if(!st.ver) st.ver=VER;
  if(st.ver<3){ const m=n=>NIV_OUD_NAAR_NIEUW[n]||n; if(st.niv) st.niv=m(st.niv); if(st.max) st.max=m(st.max);
    if(st.plaatsing&&st.plaatsing.niv) st.plaatsing.niv=m(st.plaatsing.niv); st.ld={}; st.diplomas={}; st.ver=3 }
  return st }
// Zes domeinen, afgeleid van de kerndoelen burgerschap (SLO, 2025), digitale geletterdheid (mediawijsheid) en maatschappijleer.
const DOMEINEN = [
  {id:'D',naam:'Democratie',kort:'Democratie',k:'#2F6FB3',ic:'🗳️'},
  {id:'R',naam:'Rechtsstaat',kort:'Rechtsstaat',k:'#B03A48',ic:'⚖️'},
  {id:'W',naam:'Waarden en dilemma\'s',kort:'Waarden',k:'#7B55D6',ic:'🤝'},
  {id:'S',naam:'Samenleven en diversiteit',kort:'Samenleven',k:'#127F76',ic:'🌍'},
  {id:'M',naam:'Meedoen en geld',kort:'Meedoen',k:'#C8651A',ic:'💶'},
  {id:'N',naam:'Nieuws en media',kort:'Media',k:'#596278',ic:'📱'}
];
const DOM = Object.fromEntries(DOMEINEN.map(d=>[d.id,d]));
const DREMPEL = 80;                       // beheersing waarbij een domein "Klaar voor de check" is
const MEDAILLES = [{n:'brons',e:'🥉',min:50},{n:'zilver',e:'🥈',min:80},{n:'goud',e:'🥇',min:95}];

// ---------- hulpfuncties ----------
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
// Maakt alle teksten in een serverantwoord onschadelijk: tekens waarmee HTML of script te maken is, worden gelijkende leestekens.
// Zo kan een leerling via zijn naam, antwoord of opgeslagen voortgang nooit code laten draaien in het docentenscherm.
const ONTSMET={'<':'‹','>':'›','"':'”',"'":'’','`':'ˋ','&':'＆','\\':'∖'};
const ontsmet = x => typeof x==='string'?x.replace(/[<>"'`&\\]/g,c=>ONTSMET[c]):Array.isArray(x)?x.map(ontsmet)
  :x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[ontsmet(k),ontsmet(v)])):x;
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rondaf = (x,d=2)=>{ const f=Math.pow(10,d); return Math.round((x+Number.EPSILON*Math.sign(x||1))*f)/f };
const duiz = s => s.replace(/\B(?=(\d{3})+(?!\d))/g,'.');
// getal in Nederlandse notatie: max d decimalen, geen overbodige nullen; duizendtallen met punt (vanaf 10.000)
function nl(x,d=4){
  if(typeof x!=='number'||!isFinite(x)) return String(x);
  const neg=x<0; let s=String(rondaf(Math.abs(x),d));
  if(/e/.test(s)) s=Math.abs(x).toFixed(d).replace(/0+$/,'').replace(/\.$/,'');
  let [h,dd]=s.split('.'); if(h.length>4) h=duiz(h);
  return (neg?'−':'')+h+(dd?','+dd:'');
}
const eur = (x,altijdCent=false) => { const c=Math.abs(rondaf(x,2)%1)>1e-9||altijdCent; const [h,d]=Math.abs(x).toFixed(2).split('.'); return '€ '+(x<0?'−':'')+(h.length>3?duiz(h):h)+(c?','+d:',-') };
const pct = x => nl(x,2)+'%';
function parseGetal(s){
  if(s==null) return NaN;
  s=String(s).trim().replace(/[−–]/g,'-');
  const gem=s.replace(/[€%]/g,'').trim().match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)\s*[a-zA-Z]*$/); // gemengd getal: 1 1/6
  if(gem) return (gem[1]?-1:1)*(Number(gem[2])+Number(gem[3])/Number(gem[4]));
  s=s.replace(/[€%\s]/g,'').replace(/[a-zA-Z²³\/]+$/,'');
  if(/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)) s=s.replace(/\./g,'');
  s=s.replace(',','.');
  if(/^-?\d+\/\d+$/.test(s)){ const [a,b]=s.split('/'); return Number(a)/Number(b) }
  return s===''||!/^-?(\d+\.?\d*|\.\d+)$/.test(s)?NaN:Number(s);
}
const vandaag = ()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function weekId(d=new Date()){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const dn=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dn);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return t.getUTCFullYear()+'-W'+String(Math.ceil(((t-y)/864e5+1)/7)).padStart(2,'0')}
const datumKort = t => t?new Date(t).toLocaleDateString('nl-NL',{day:'numeric',month:'short'}):'–';
const eid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function shuffle(a,r=Math.random){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

// ---------- seeded random (spiegelvragen = zelfde generator, andere seed) ----------
function RNG(seed){
  let a=seed>>>0||1;
  const f=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const r={ f,
    int:(lo,hi)=>lo+Math.floor(f()*(hi-lo+1)),
    pick:arr=>arr[Math.floor(f()*arr.length)],
    stap:(lo,hi,s)=>lo+s*Math.floor(f()*(Math.floor((hi-lo)/s)+1)),
    shuffle:arr=>shuffle(arr,f),
    naam:()=>r.pick(NAMEN), naam2:()=>{const a=r.pick(NAMEN);let b;do{b=r.pick(NAMEN)}while(b===a);return [a,b]},
    ja:(p=.5)=>f()<p
  };
  return r;
}
const NAMEN=['Sem','Noor','Daan','Aya','Milan','Sara','Mohammed','Lotte','Finn','Yara','Luuk','Emma','Bram','Fenna','Jayden','Zoë','Ravi','Lina','Thijs','Iris','Ilias','Julia','Mees','Nora','Jesse','Hanna','Ayoub','Sophie','Tim','Elif'];
const nieuweSeed = () => (Math.random()*2**31)>>>0;

// ---------- staat ----------
function nieuweStaat(){
  return { id:'', code:'', naam:'', klas:'', upd:0, aangemaakt:Date.now(),
    niv:0, max:0, plaatsing:null,            // niv 0 = nog geen instaptoets gemaakt
    ld:{}, dom:{}, fb:{}, toetsen:[], diplomas:{}, rec:[], recNiv:0,
    tijd:0, week:{}, dag:{}, aantal:0, goed:0, badges:[], th:'', ver:VER };
}
let S = null;

function laad(){
  const lees=k=>{ const r=localStorage.getItem(k); if(!r) return null; const o=JSON.parse(r); if(!o.ver) o.ver=1; return Object.assign(nieuweStaat(),o) };
  try{ S=lees(KEY) }catch(e){ S=null }
  if(!S){ try{ S=lees(KEY+'-reserve') }catch(e){} }
  if(S&&(S.ver||1)<VER){ try{ localStorage.setItem(KEY+'-v1-kopie',JSON.stringify(S)) }catch(e){} S=migreer(S); bewaar(false) }
}
function bewaar(sync=true){
  if(!S) return; S.upd=Date.now();
  try{ const oud=localStorage.getItem(KEY); if(oud) localStorage.setItem(KEY+'-reserve',oud); localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){}
  if(sync) planSync();
}

// ---------- samenvoegen (zelfde regels als server/Code.gs) ----------
const MAX_VELDEN = new Set(['tijd','aantal','goed','max']);
function merge(a,b,pad=''){
  if(a===undefined||a===null) return b; if(b===undefined||b===null) return a;
  if(Array.isArray(a)&&Array.isArray(b)){
    const ab=a.concat(b);
    if(ab.length&&ab.every(x=>x&&typeof x==='object'&&x.eid)){ const s=new Set(),u=[]; ab.forEach(x=>{if(!s.has(x.eid)){s.add(x.eid);u.push(x)}}); return u.sort((x,y)=>(x.tijd||0)-(y.tijd||0)) }
    if(ab.length&&ab.every(x=>typeof x==='string')){ const u=a.slice(); b.forEach(x=>{if(!u.includes(x))u.push(x)}); return u }
    return b;
  }
  if(typeof a==='object'&&typeof b==='object'){
    if('u' in a||'u' in b) return (a.u||0)>(b.u||0)?a:b;
    const o={}; for(const k of Object.keys(a).concat(Object.keys(b))) if(!(k in o)) o[k]=merge(a[k],b[k],pad+'.'+k); return o;
  }
  if(typeof a==='number'&&typeof b==='number'){ const v=pad.split('.').pop(); if(MAX_VELDEN.has(v)||pad.startsWith('.week.')||pad.startsWith('.dag.')) return Math.max(a,b) }
  return b;
}
function mergeStaat(p,q){ const [o,n]=(p.upd||0)<=(q.upd||0)?[p,q]:[q,p]; const m=merge(o,n); m.upd=Math.max(o.upd||0,n.upd||0); return m }

// ---------- events (fouten, toetsen) voor de Sheet ----------
function outbox(){ try{ return JSON.parse(localStorage.getItem(OUTBOX)||'[]') }catch(e){ return [] } }
function zetOutbox(l){ try{ localStorage.setItem(OUTBOX,JSON.stringify(l.slice(-800))) }catch(e){} }
function event(ev){ if(!S||demoModus||S.demo) return; ev.eid=ev.eid||eid(); ev.tijd=ev.tijd||Date.now(); const l=outbox(); l.push(ev); zetOutbox(l); planSync(4000,ev.t==='toets') }

// ---------- server ----------
const serverModus = ()=>!!DATA_ENDPOINT_URL||!!(S&&S.srv);   // S.srv: thuis met ouderaccount (gezin.js)
let syncStatus='lokaal', syncTimer=null, bezig=false, syncTijd=0, syncFout='', demoModus=DEV, syncPoging=0, syncMislukt=0, serverVersie=0;
// De app vraagt om deze versie van server/Code.gs. Is de server ouder, dan ziet de docent een melding in het docentenscherm.
const SERVER_MIN = 3;
// welke server: docentacties altijd naar de eigen server, leerlingacties naar die van het ouderaccount als dat gekoppeld is
function serverUrl(data){ if(data&&data.docentcode!==undefined) return DATA_ENDPOINT_URL; return (S&&S.srv)||DATA_ENDPOINT_URL }
async function api(actie,data,url){
  let r; try{ r=await fetch(url||serverUrl(data),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({actie},data))}) }
  catch(e){ throw new Error('Geen verbinding met de server ('+(e.message||e)+')') }
  const t=await r.text(); let j;
  try{ j=JSON.parse(t) }catch(e){ throw new Error('De server gaf geen geldig antwoord (HTTP '+r.status+'). Controleer de implementatie van Code.gs: '+t.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,140)) }
  serverVersie=j.sv||1; if(!j.ok){ const f=new Error(j.fout||'Serverfout'); f.status=r.status; throw f }
  // docentenscherm: gegevens die (deels) door leerlingen zijn ingevuld, kunnen nooit HTML of script worden
  return data&&data.docentcode!==undefined?ontsmet(j):j;
}
// Opslaan naar de server: hooguit eens per 45 seconden tijdens het oefenen (een hele klas tegelijk blijft zo binnen wat de
// server aankan), direct bij een toets, aan het eind van een ronde, als de app naar de achtergrond gaat of weer online komt.
// Een kleine willekeurige wachttijd voorkomt dat 30 iPads op exact hetzelfde moment versturen.
const SYNC_MIN_MS = 45000;
const SYNC_KEY = KEY+'-sync';
let syncGepland=0, syncNietVoor=0;
function planSync(ms=4000,dringend=false){
  if(!serverModus()||!S||!S.id||demoModus||S.demo) return;
  const nu=Date.now(); let wacht=ms; if(!dringend) wacht=Math.max(ms,SYNC_MIN_MS-(nu-syncPoging));
  wacht=Math.max(wacht,syncNietVoor-nu)+Math.floor(Math.random()*(dringend?800:3000));   // na een fout: eerst even wachten
  if(syncTimer&&syncGepland>nu&&syncGepland<=nu+wacht) return;                           // er staat al een eerdere opslag gepland
  clearTimeout(syncTimer); syncGepland=nu+wacht; syncTimer=setTimeout(()=>{ syncTimer=null; sync() },wacht);
}
function laatstVerstuurd(){ try{ return +localStorage.getItem(SYNC_KEY)||0 }catch(e){ return 0 } }
async function sync(){
  if(!serverModus()||!S||!S.id||bezig||demoModus||S.demo) return;
  if(typeof navigator!=='undefined'&&navigator.onLine===false){ syncStatus='offline'; toonSync(); return }
  bezig=true; syncStatus='bezig'; syncPoging=Date.now(); toonSync();
  const alle=outbox(), evs=alle.slice(0,300); evs.forEach(e=>{ e.n=(e.n||0)+1 }); zetOutbox(alle);   // n > 1: al eens verstuurd
  const upd=S.upd, metStaat=upd!==laatstVerstuurd();
  try{
    // gezin: naam en groep beheert de ouder in het portaal; de stand van het abonnement hoort niet in de staat
    // school: de voornaam die de leerling zelf koos blijft op dit apparaat (de server kent alleen het nummer)
    const uit=()=>S.gezin?Object.assign({},S,{naam:'',toegang:undefined}):S.school?Object.assign({},S,{naam:'',eigenNaam:undefined}):S;
    let j=await api('sync2',Object.assign({id:S.id,code:S.code,events:evs},metStaat?{staat:uit()}:{},typeof opnDossierVak==='function'&&opnDossierVak()?{vak:opnDossierVak()}:{}));
    if(j.vraagStaat) j=await api('sync2',{id:S.id,code:S.code,staat:uit(),events:[]});
    if(j.staat){ const bew={code:S.code,naam:S.naam,srv:S.srv,gezin:S.gezin,toegang:S.toegang}, sch=S.school?{naam:S.naam,eigenNaam:S.eigenNaam,school:S.school,srv:S.srv,klasinst:S.klasinst}:null; S=mergeStaat(S,migreer(j.staat)); S.code=bew.code; if(bew.gezin) Object.assign(S,bew); if(sch) Object.assign(S,sch) }
    if(j.toegang&&typeof gezinStand==='function') gezinStand(j.toegang);
    const nietBewaard=j.toegang&&j.toegang.ok===false;   // gezin zonder lopend abonnement: de server bewaarde niets
    if(j.klasinst) S.klasinst=j.klasinst;
    const klaar=new Set(j.verwerkt||[]); zetOutbox(outbox().filter(e=>!klaar.has(e.eid)));
    // onthouden welke versie van de staat de server heeft; dan hoeft die de volgende keer niet opnieuw mee
    try{ localStorage.setItem(KEY,JSON.stringify(S)); if(!j.staat&&!nietBewaard&&S.upd===upd) localStorage.setItem(SYNC_KEY,String(upd)) }catch(e){}
    syncStatus='ok'; syncTijd=Date.now(); syncFout=''; syncMislukt=0; syncNietVoor=0;
    if(evs.length>=300&&outbox().length) setTimeout(()=>planSync(2000,true),0);   // er staat nog meer klaar
  }catch(e){
    if(e.status===401&&S&&S.gezin&&typeof gezinOntkoppeld==='function'){ bezig=false; gezinOntkoppeld(); toonSync(); return }
    syncStatus=navigator.onLine===false?'offline':'fout'; syncFout=String(e.message||e); syncMislukt++;
    const terug=Math.min(300000,30000*Math.pow(2,Math.min(4,syncMislukt-1)));   // 30 s, 1, 2, 4, 5 minuten
    syncNietVoor=Date.now()+terug; setTimeout(()=>planSync(terug,true),0);
  }
  bezig=false; toonSync();
}
function toonSync(){ const el=$('#syncStatus'); if(el) el.innerHTML=syncLabel() }
// oudste antwoord dat nog niet verstuurd is (voor de waarschuwing na een dag)
function oudsteNietVerstuurd(){ const l=outbox(); return l.length?Math.min(...l.map(e=>e.tijd||Date.now())):0 }
function syncLabel(){
  if(!serverModus()) return '<span class="sync">Testmodus: alleen op dit apparaat</span>';
  const n=outbox().length, oud=oudsteNietVerstuurd(), dag=oud&&Date.now()-oud>864e5;
  if(dag) return `<span class="sync fout" title="Maak verbinding met internet zodat je docent je werk ziet.">⚠ Werk sinds ${datumKort(oud)} nog niet verstuurd</span>`;
  if(syncStatus==='offline'||(typeof navigator!=='undefined'&&navigator.onLine===false)) return `<span class="sync offline" title="Alles wordt op deze iPad bewaard en verstuurd zodra er weer internet is.">Offline · je werk is veilig${n?` (${n} wacht)`:''}</span>`;
  if(syncStatus==='ok') return `<span class="sync ok">✓ Opgeslagen ${new Date(syncTijd).toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'})}</span>`;
  if(syncStatus==='fout') return `<span class="sync fout" title="${esc(syncFout)}">Niet verstuurd, probeert het straks opnieuw</span>`;
  if(syncStatus==='bezig') return '<span class="sync">Opslaan…</span>';
  return '<span class="sync">Op dit apparaat opgeslagen</span>';
}
window.addEventListener('offline',()=>{ syncStatus='offline'; toonSync(); try{ melding('Je bent offline. Je kunt gewoon doorwerken: alles wordt bewaard en later verstuurd.',5000) }catch(e){} });
window.addEventListener('online',()=>{ syncStatus='lokaal'; syncNietVoor=0; toonSync(); planSync(500,true) });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'&&S&&S.id){ bewaar(false); clearTimeout(syncTimer); sync() } });

// ---------- oefentijd ----------
let laatsteTik=Date.now(), oefenActief=false;
['pointerdown','keydown'].forEach(e=>document.addEventListener(e,()=>{laatsteTik=Date.now()},{passive:true}));
setInterval(()=>{
  if(!S||!S.id||!oefenActief||document.visibilityState!=='visible'||Date.now()-laatsteTik>IDLE_MS) return;
  S.tijd=(S.tijd||0)+15; const w=weekId(); S.week[w]=(S.week[w]||0)+15; const d=vandaag(); S.dag[d]=(S.dag[d]||0)+15;
  if(S.tijd%120===0) bewaar(); else { try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){} }
},15000);

/* Socialemediaknoppen Op Niveau: in de voettekst van elke site en app, in deze vaste volgorde.
   DIT IS DE ENIGE PLEK MET DE PROFIELLINKS. Dit bestand is in elke Op Niveau-repo precies hetzelfde:
   pas je een link aan, kopieer het bestand dan naar alle repo's (zie de README van op-niveau.nl).
   - TikTok: de gebruikersnaam kan pas na 31-12-2026 worden gewijzigd; pas daarna de link hieronder aan.
   - LinkedIn: bedrijfspagina Op Niveau.
   - YouTube: kanaal Op Niveau (@opniveau). LEEG = GEEN KNOP. Pas invullen (https://www.youtube.com/@opniveau) als het kanaal
     openbare filmpjes heeft en Sander akkoord gaf; zie YOUTUBE.md. Alleen een gewone link, nooit een ingebed filmpje (cookies).
   Iconen: Simple Icons (CC0). Ze nemen de tekstkleur over (currentColor), dus de rustige kleur van de voettekst.
   - Winkels: adressen van de Op Niveau-app in de App Store en Google Play (OP_NIVEAU_WINKELS hieronder).
     LEEG = GEEN KNOPPEN. Vul een adres pas in als de app in Nederland echt te downloaden is. */
var OP_NIVEAU_SOCIAAL = [
  { naam: 'Instagram', url: 'https://www.instagram.com/op_niveau.nl/',
    pad: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077' },
  { naam: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61597145458784',
    pad: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
  { naam: 'TikTok', url: 'https://www.tiktok.com/@taalenrekenenopniveau',
    pad: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' },
  { naam: 'LinkedIn', url: 'https://www.linkedin.com/company/op-niveau/',
    pad: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
  { naam: 'YouTube', url: 'https://www.youtube.com/@opniveau',
    pad: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z' }
];

var OP_NIVEAU_WINKELS = {
  ios: '',       // https://apps.apple.com/nl/app/id6844096679 (in de EU zichtbaar na de controle van de handelaarsgegevens door Apple)
  android: ''    // https://play.google.com/store/apps/details?id=nl.opniveau.app (na goedkeuring door Google)
};

/* De knoppen als HTML, met de winkelknoppen erachter (als die er zijn). Elke link opent in een nieuw tabblad; de naam staat in aria-label en title. */
function sociaalKnoppen() {
  var a = OP_NIVEAU_SOCIAAL.filter(function (s) { return s.url; }).map(function (s) {
    return '<a href="' + s.url + '" target="_blank" rel="noopener noreferrer" aria-label="Op Niveau op ' + s.naam + ' (opent in een nieuw tabblad)" title="' + s.naam + '">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="' + s.pad + '"/></svg></a>';
  }).join('');
  return (a ? '<nav class="on-sociaal" aria-label="Op Niveau op sociale media">' + a + '</nav>' : '') + winkelKnoppen();
}

/* Kleine rij socials bovenin de banner (element met data-sociaal-kop). Niet in de app zelf. */
function sociaalKop() {
  var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  if (/OpNiveauApp/.test(ua)) return '';
  return OP_NIVEAU_SOCIAAL.filter(function (s) { return s.url; }).map(function (s) {
    return '<a href="' + s.url + '" target="_blank" rel="noopener noreferrer" aria-label="Op Niveau op ' + s.naam + ' (opent in een nieuw tabblad)" title="' + s.naam + '">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="' + s.pad + '"/></svg></a>';
  }).join('');
}

/* Winkelknoppen (App Store, Google Play). Leeg als er nog geen adres is, of als we al in de app zitten
   (de winkels staan in de app geen verwijzing naar een winkel of de site toe). Op een Apple-apparaat de App Store eerst. */
function winkelKnoppen() {
  var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  if (/OpNiveauApp/.test(ua)) return '';
  var w = typeof OP_NIVEAU_WINKELS === 'object' ? OP_NIVEAU_WINKELS : {};
  var k = [];
  if (w.ios) k.push('<a class="on-winkel" href="' + w.ios + '" target="_blank" rel="noopener" aria-label="Download Op Niveau in de App Store (opent in een nieuw tabblad)"><small>Download in de</small><b>App Store</b></a>');
  if (w.android) k.push('<a class="on-winkel" href="' + w.android + '" target="_blank" rel="noopener" aria-label="Download Op Niveau in Google Play (opent in een nieuw tabblad)"><small>Ontdek het op</small><b>Google Play</b></a>');
  if (k.length > 1 && /Android/.test(ua)) k.reverse();
  return k.length ? '<span class="on-winkels">' + k.join('') + '</span>' : '';
}

/* Statische pagina's: zet de knoppen in elk leeg element met data-sociaal (socials, met de winkelknoppen erbij)
   en data-winkels (alleen winkelknoppen). Een blok met data-winkels-blok staat verborgen (hidden) en
   verschijnt pas als er een winkeladres is; een blok met data-zonder-winkels verdwijnt dan. */
(function () {
  if (typeof document === 'undefined') return;
  function vul() {
    var winkels = winkelKnoppen(), el = document.querySelectorAll('[data-sociaal]'), i;
    for (i = 0; i < el.length; i++) if (!el[i].firstChild) el[i].outerHTML = sociaalKnoppen();
    el = document.querySelectorAll('[data-sociaal-kop]');
    for (i = 0; i < el.length; i++) if (!el[i].firstChild) { el[i].innerHTML = sociaalKop(); el[i].classList.add('on-sociaal', 'on-sociaal-kop'); }
    el = document.querySelectorAll('[data-winkels]');
    for (i = 0; i < el.length; i++) if (!el[i].firstChild) el[i].innerHTML = winkels;
    if (!winkels) return;
    el = document.querySelectorAll('[data-winkels-blok]');
    for (i = 0; i < el.length; i++) el[i].hidden = false;
    el = document.querySelectorAll('[data-zonder-winkels]');
    for (i = 0; i < el.length; i++) el[i].hidden = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vul); else vul();
})();

// ===== Leerdoelen, opgaven maken, tonen en nakijken =====
// Een leerdoel heeft een generator gen(r) die met een seed een opgave kiest uit een vragenbank (woordenlijst,
// zinnen, teksten) of hem opbouwt met een regel (werkwoordspelling). Elke opgave, spiegelvraag en toetsvraag
// wordt daaruit gemaakt; tools/controleer.js maakt elk leerdoel honderden keren en controleert het resultaat.
//
// Velden van een leerdoel (alle optioneel behalve id, niv, dom, sub, naam, uitleg, gen, vraag):
//   opties(v)  → [[tekst, goed, feedback, denkfout]]       meerkeuze
//   antw(v)    → 'tekst'  (+ alt(v) → andere goede antwoorden, hoofd:true = hoofdletters tellen mee,
//                leesteken:true = leestekens tellen mee) open vraag; fouten(v) → [[fout antwoord, feedback, denkfout]]
//   stappen(v) → [[tekst met {?}, invulwaarde of null]]  uitgewerkt voorbeeld (fase 1) en invulstap (fase 2)
//   waarom     → {vraag, opties:[goed, fout, fout]}       checkvraag bij het uitgewerkte voorbeeld
//   sab(v)     → {intro, stappen:[zinnen], fout, juist, vraag, uitleg}   De Saboteur: zoek de foute zin en verbeter
//   volg(v)    → {vraag, delen:[in goede volgorde], ook:[[andere goede volgorde als indexen]]}
//   tik(v)     → {vraag, woorden:[...], goed:[indexen]}   tik de goede woorden in een zin
//   koppel(v,r)→ {vraag, paren:[[links, rechts]]}
//   v3(v)      → {vraag, goed, bijna, fout, kijkwijzer:[...]}   drie antwoorden vergelijken (schrijven)
//   tekst(v)   → leestekst (html) die boven de vraag staat
//   dictee(v)  → woord of zin die de app voorleest (dictee); de leerling schrijft het op
const LD = {}; const LDS = [];
function L(def){
  def.rm = false;
  def.verwar = def.verwar||[];
  if(LD[def.id]) throw new Error('Dubbel leerdoel '+def.id);
  LD[def.id]=def; LDS.push(def); return def;
}
const ldsVan = (niv,dom,sub) => LDS.filter(l=>l.niv===niv&&(!dom||l.dom===dom)&&(!sub||l.sub===sub));
// in de instaptoets en de niveautoets: geen leerdoelen die alleen voor oefenen zijn (luisteren: niet elke klas heeft koptelefoons)
const toetsLds = (niv,dom) => { const l=ldsVan(niv,dom).filter(x=>!x.oefen); return l.length?l:ldsVan(niv,dom) };
const subVan = (dom,id) => (SUBDOMEINEN[dom]||[]).find(s=>s.id===id)||{id,naam:id};
const eenheidVan = () => '';
const antwTekst = (ld,v,x=ld.antw?ld.antw(v):'') => String(x);
// stap in een uitwerking: [tekst, invulwaarde]
const st = (t,x=null) => [t,x];

// welke vraagvormen kan dit leerdoel op trede 3 (zelf doen)?
function vormen(ld){
  const v=[];
  if(ld.opties){ v.push('mc'); if(!ld.antw) v.push('mc') }
  if(ld.antw) v.push('open','open');
  if(ld.sab) v.push('sab'); if(ld.volg) v.push('volgorde'); if(ld.tik) v.push('tik','tik');
  if(ld.koppel) v.push('koppel'); if(ld.v3) v.push('v3');
  return v;
}

// ---------- tekst vergelijken ----------
const NORM_QUOTES = s => String(s==null?'':s).replace(/[’‘`´]/g,"'").replace(/[“”„]/g,'"');
function normTekst(s,ld={}){
  let t=NORM_QUOTES(s).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  if(!ld.hoofd) t=t.toLowerCase();
  if(!ld.leesteken) t=t.replace(/[.!?;:,]+$/,'').trim();
  return t;
}
function tekstGelijk(x,goed,ld){ const a=normTekst(x,ld); return [].concat(goed).some(g=>a===normTekst(g,ld)) }
const zonderHtml = s => String(s==null?'':s).replace(/<[^>]+>/g,'');

// ---------- opgave maken ----------
// opt: {vorm, trede, seed, bron:'oefen'|'spiegel'|'herhaal'|'toets'|'instap'}
function maakItem(ldId,opt={}){
  const ld=LD[ldId]; const seed=opt.seed||nieuweSeed(); const r=RNG(seed); const v=ld.gen(r);
  const trede=opt.trede||3;
  let vorm=opt.vorm;
  if(!vorm){
    const blok=k=>typeof sjGeblokkeerd==='function'&&sjGeblokkeerd(ldId+'|'+k);
    if(trede===1&&ld.stappen&&!blok('faded1')) vorm='faded1';
    else if(trede<=2&&ld.stappen&&heeftInvulstap(ld,v)&&!blok('faded2')) vorm='faded2';
    else if(typeof invoerStap==='function'&&invoerStap(ld)==='tik'&&ld.opties&&!blok('mc')) vorm='mc';   // jonge leerlingen: eerst tikken, later typen
    else { let vs=vormen(ld); if(typeof sjabloonFilter==='function') vs=sjabloonFilter(ld,vs); vorm=vs[Math.floor(RNG(seed+7).f()*vs.length)] }
  }
  if(vorm==='faded2'&&!heeftInvulstap(ld,v)) vorm=ld.antw?'open':'mc';
  const it={ key:ldId+'#'+seed, ld:ldId, niv:ld.niv, dom:ld.dom, sub:ld.sub, seed, v, vorm, trede, bron:opt.bron||'oefen', rm:false, r:RNG(seed+99) };
  it.vraag = ld.vraag?ld.vraag(v):'';
  it.tekst = ld.tekst?ld.tekst(v):'';
  it.fig = ld.fig?ld.fig(v):'';
  it.dictee = ld.dictee?ld.dictee(v):'';
  if(ld.antw) it.antw = ld.antw(v);
  it.eenheid = '';
  if(vorm==='mc'){
    if(ld.opties) it.opties=it.r.shuffle(ld.opties(v).map(o=>({t:o[0],goed:!!o[1],fb:o[2]||'',tag:o[3]||''})));
    else { // meerkeuze uit het goede antwoord en de bekende fouten
      const f=(ld.fouten?ld.fouten(v):[]).filter(x=>!tekstGelijk(x[0],it.antw,ld));
      const uniek=[]; f.forEach(x=>{ if(!uniek.some(u=>normTekst(u[0],ld)===normTekst(x[0],ld))) uniek.push(x) });
      it.opties=it.r.shuffle([{t:esc(it.antw),goed:true}].concat(uniek.slice(0,3).map(x=>({t:esc(x[0]),goed:false,fb:x[1]||'',tag:x[2]||''}))));
    }
  }
  if(vorm==='faded1'||vorm==='faded2'){ it.stappen=ld.stappen(v) }
  if(vorm==='faded1'){ const w=ld.waarom?(typeof ld.waarom==='function'?ld.waarom(v):ld.waarom):foutAnalyseVraag(ld,v,it.r);
    it.check={vraag:w.vraag,opties:it.r.shuffle(w.opties.map((t,i)=>({t,goed:i===0})))} }
  if(vorm==='faded2'){ const kand=it.stappen.map((s,i)=>i).filter(i=>typeof it.stappen[i][1]==='string'&&it.stappen[i][1]!=='');
    const midden=kand.filter(i=>i<it.stappen.length-1);
    it.leeg=(midden.length&&it.r.f()<.6)?it.r.pick(midden):kand[kand.length-1] }
  if(vorm==='volgorde'){ const g=ld.volg(v); it.vvraag=g.vraag; it.stappen=g.delen.map(d=>[d]); it.ook=g.ook||[];
    it.volg=it.r.shuffle(it.stappen.map((s,i)=>i)); if(it.volg.every((x,i)=>x===i)) it.volg.reverse() }
  if(vorm==='sab') it.sab=ld.sab(v);
  if(vorm==='tik') it.tik=ld.tik(v);
  if(vorm==='koppel'){ const k=ld.koppel(v,it.r); it.kvraag=k.vraag; it.paren=k.paren; it.rechts=it.r.shuffle(k.paren.map((p,i)=>i)) }
  if(vorm==='v3'){ const k=ld.v3(v); it.v3=k; it.v3volg=it.r.shuffle([0,1,2]) }
  return it;
}
function heeftInvulstap(ld,v){ try{ return !!ld.stappen&&ld.stappen(v).some(s=>typeof s[1]==='string'&&s[1]!=='') }catch(e){ return false } }
const spiegelVan = (it,bron='spiegel') => maakItem(it.ld,{trede:3,vorm:LD[it.ld].antw?'open':(LD[it.ld].opties?'mc':null),bron});

// ---------- tonen ----------
const TREDE_LABEL={faded1:'Voorbeeld',faded2:'Invuloefening',open:'Zelf doen',mc:'Kies het goede antwoord',sab:'De Saboteur',volgorde:'Zet in de goede volgorde',koppel:'Koppel',v3:'Drie antwoorden vergelijken',tik:'Tik de goede woorden aan'};
// Contrast bij het uitgewerkte voorbeeld: naast de goede vorm ook de meest gemaakte fout laten zien.
function contrastHtml(it){
  try{ const ld=LD[it.ld]; if(!ld.fouten||it.antw==null) return ''; const f=ld.fouten(it.v).find(x=>x&&x[1]&&!tekstGelijk(x[0],it.antw,ld)); if(!f) return '';
    return `<div class="contrast"><span class="eyebrow">Zo gaat het vaak mis</span><p>Iemand anders schrijft <b>${esc(f[0])}</b>. ${f[1]}</p></div>` }catch(e){ return '' }
}
function invoerVak(id,extra=''){
  return `<div class="reken taalin"><input type="text" id="${id}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Jouw antwoord" ${extra}></div>`;
}
const tekstBlok = it => it.tekst?`<div class="leestekst" tabindex="0">${it.tekst}</div>`:'';
const dicteeKnop = it => it.dictee?`<button type="button" class="knop zacht dicteeknop" onclick="spreekDictee()">🔊 ${it.dom==='L'?'Luister (nog een keer)':'Luister nog een keer'}</button>`:'';
function itemHtml(it){
  const ld=LD[it.ld]; let h='';
  const vraag=`${tekstBlok(it)}<div class="vraag">${it.vraag}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}${dicteeKnop(it)}`;
  switch(it.vorm){
    case 'open': h=vraag+invoerVak('antw'); break;
    case 'mc':
      h=vraag+`<div class="opties">${it.opties.map((o,i)=>`<button class="optie" data-i="${i}" onclick="kiesOptie(${i})"><span class="l">${'ABCDEF'[i]}</span><span>${o.t}</span></button>`).join('')}</div>`;
      break;
    case 'faded1':
      h=`<div class="uitlegblok"><span class="eyebrow">Zo werkt het</span><p>${ld.uitleg}</p></div>`+vraag+
        `<ol class="stappen">${it.stappen.map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>`+contrastHtml(it)+
        `<div class="checkvraag"><b>Checkvraag:</b> ${esc(it.check.vraag)}</div><div class="opties">${it.check.opties.map((o,i)=>`<button class="optie" data-i="${i}" onclick="kiesOptie(${i})"><span class="l">${'ABC'[i]}</span><span>${esc(o.t)}</span></button>`).join('')}</div>`;
      break;
    case 'faded2':
      h=vraag+`<ol class="stappen">${it.stappen.map((s,i)=>i===it.leeg?`<li class="leegstap">${s[0].replace(/\{\?\}/,'<b>…</b>')}<div style="margin-top:8px">${invoerVak('antw')}</div></li>`:`<li>${vulIn(s)}</li>`).join('')}</ol><p class="zacht klein">Vul de lege stap in.</p>`;
      break;
    case 'sab':
      h=`${tekstBlok(it)}<div class="vraag">${it.sab.intro||it.vraag}</div><p class="zacht">In één zin zit een fout. Tik op die zin en schrijf het goede woord of de goede woordgroep op.</p>`+
        `<div class="sabstappen">${it.sab.stappen.map((s,i)=>`<button class="sabstap" data-i="${i}" onclick="kiesSab(${i})"><span class="nr">${i+1}</span><span>${s}</span></button>`).join('')}</div>`+
        `<div id="sabverb" hidden><label class="label">${esc(it.sab.vraag||'Hoe moet het wel?')}</label>${invoerVak('antw')}</div>`;
      break;
    case 'volgorde':
      h=`${tekstBlok(it)}<div class="vraag">${it.vvraag||it.vraag}</div><p class="zacht">Tik de delen aan in de goede volgorde.</p><div class="volgorde" id="volgBron">${it.volg.map(i=>`<button class="vstap" data-i="${i}" onclick="tikVolg(${i})">${it.stappen[i][0]}</button>`).join('')}</div><ol class="stappen" id="volgDoel"></ol><button class="knop zacht klein" onclick="wisVolg()">Opnieuw</button>`;
      break;
    case 'tik':
      h=`${tekstBlok(it)}<div class="vraag">${it.tik.vraag}</div><div class="tikzin">${it.tik.woorden.map((w,i)=>`<button type="button" class="tikwoord" data-i="${i}" onclick="tikWoord(${i})">${esc(w)}</button>`).join(' ')}</div><p class="zacht klein">${it.tik.goed.length>1?'Tik alle woorden aan die erbij horen. Nog een keer tikken = weghalen.':'Tik het woord aan. Nog een keer tikken = weghalen.'}</p>`;
      break;
    case 'koppel':
      h=`${tekstBlok(it)}<div class="vraag">${it.kvraag}</div><p class="zacht">Tik links, dan rechts om een paar te maken.</p><div class="koppelgrid"><div>${it.paren.map((p,i)=>`<button class="kp links" data-i="${i}" onclick="tikKop('l',${i})">${p[0]}</button>`).join('')}</div><div>${it.rechts.map(i=>`<button class="kp rechts" data-i="${i}" onclick="tikKop('r',${i})">${it.paren[i][1]}</button>`).join('')}</div></div>`;
      break;
    case 'v3':
      h=`${tekstBlok(it)}<div class="vraag">${it.v3.vraag}</div><label class="label">Stap 1 · Schrijf eerst zelf je antwoord</label><textarea id="eigen" rows="3" placeholder="Mijn antwoord…" autocapitalize="sentences"></textarea><div id="v3deel2" hidden></div>`;
      break;
  }
  return h;
}
const vulIn = s => String(s[0]).replace(/\{\?\}/,s[1]!=null?`<b>${esc(s[1])}</b>`:'');

// ---------- interactie per vorm (houdt de keuze bij in Q) ----------
let Q=null;
function kiesOptie(i){ if(Q.klaar) return; Q.keuze=i; $$('.optie').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)) }
function kiesSab(i){ if(Q.klaar) return; Q.sabStap=i; $$('.sabstap').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)); const v=$('#sabverb'); v.hidden=false; setTimeout(()=>$('#antw').focus(),50) }
function tikVolg(i){ if(Q.klaar) return; Q.volg=Q.volg||[]; if(Q.volg.includes(i)) return; Q.volg.push(i); $(`.vstap[data-i="${i}"]`).disabled=true; $('#volgDoel').insertAdjacentHTML('beforeend',`<li>${Q.it.stappen[i][0]}</li>`) }
function wisVolg(){ if(Q.klaar) return; Q.volg=[]; $$('.vstap').forEach(b=>b.disabled=false); $('#volgDoel').innerHTML='' }
function tikWoord(i){ if(Q.klaar) return; Q.tik=Q.tik||[]; const j=Q.tik.indexOf(i);
  if(j>=0) Q.tik.splice(j,1); else { if(Q.it.tik.goed.length===1) Q.tik=[]; Q.tik.push(i) }
  $$('.tikwoord').forEach(b=>b.classList.toggle('kies',Q.tik.includes(+b.dataset.i))) }
function tikKop(kant,i){
  if(Q.klaar) return; Q.paar=Q.paar||{};
  if(kant==='l'){ Q.links=i; $$('.kp.links').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)); return }
  if(Q.links==null) return;
  for(const k in Q.paar) if(Q.paar[k]===i) delete Q.paar[k];
  Q.paar[Q.links]=i; Q.links=null; tekenKoppel();
}
function tekenKoppel(){
  const kl=['#f08a09','#1b8fb0','#3f8f3a','#7a5bd6','#d6453d','#c49a00'];
  $$('.kp').forEach(b=>{b.style.borderColor='';b.classList.remove('kies');b.querySelector('.kb')?.remove()});
  Object.entries(Q.paar).forEach(([l,r])=>{ const c=kl[+l%kl.length]; const bl=$(`.kp.links[data-i="${l}"]`), br=$(`.kp.rechts[data-i="${r}"]`); [bl,br].forEach(b=>{b.style.borderColor=c;b.insertAdjacentHTML('afterbegin',`<i class="kb" style="background:${c}"></i>`)}) });
}

// is er iets ingevuld? (voordat Zeker/Gok werkt)
function heeftAntwoord(){
  const it=Q.it;
  switch(it.vorm){
    case 'mc': case 'faded1': return Q.keuze!=null;
    case 'open': case 'faded2': return $('#antw').value.trim()!=='';
    case 'sab': return Q.sabStap!=null && $('#antw').value.trim()!=='';
    case 'volgorde': return (Q.volg||[]).length===it.stappen.length;
    case 'tik': return (Q.tik||[]).length>0;
    case 'koppel': return Object.keys(Q.paar||{}).length===it.paren.length;
    case 'v3': return true;
  }
  return true;
}
const zelfde = (a,b) => a===b;

// nakijken → {goed, gegeven, juist, fb (html), mis (denkfout)}
function nakijk(){
  const it=Q.it, ld=LD[it.ld]; let goed=false, gegeven='', fb='', mis='', juist='';
  switch(it.vorm){
    case 'open': {
      gegeven=$('#antw').value.trim(); const alle=[it.antw].concat(ld.alt?ld.alt(it.v):[]);
      goed=tekstGelijk(gegeven,alle,ld); juist=it.antw;
      if(!goed&&ld.fouten){ const m=ld.fouten(it.v).find(f=>tekstGelijk(gegeven,f[0],ld)); if(m){ fb=m[1]; mis=m[2]||'misconceptie' } }
      if(!goed&&!fb&&normTekst(gegeven,Object.assign({},ld,{hoofd:false}))===normTekst(it.antw,Object.assign({},ld,{hoofd:false}))) fb='Bijna: let op de hoofdletter.';
      if(!goed&&!fb&&bijnaGoed(gegeven,it.antw)) fb='Je zit er dichtbij. Kijk letter voor letter.';
      break; }
    case 'mc': case 'faded1': {
      const l=it.vorm==='mc'?it.opties:it.check.opties; const o=l[Q.keuze]; goed=o.goed; gegeven=zonderHtml(o.t);
      if(!goed){ fb=o.fb||''; mis=o.tag||(o.fb?'misconceptie':'') }
      $$('.optie').forEach((b,i)=>{ if(l[i].goed) b.classList.add('goed'); else if(i===Q.keuze) b.classList.add('fout') });
      juist=zonderHtml(l.find(o=>o.goed).t);
      break; }
    case 'faded2': {
      const s=it.stappen[it.leeg]; gegeven=$('#antw').value.trim(); goed=tekstGelijk(gegeven,s[1],ld); juist=s[1];
      if(!goed) fb=`In deze stap hoort <b>${esc(s[1])}</b>.`;
      break; }
    case 'sab': {
      const sb=it.sab; gegeven='zin '+(Q.sabStap+1)+': '+$('#antw').value.trim(); const stapGoed=Q.sabStap===sb.fout;
      const getypt=$('#antw').value, valGoed=tekstGelijk(getypt,[sb.juist].concat(sb.alt||[]),Object.assign({},ld,{hoofd:false}))||(sb.vrij&&getypt.trim().length>2&&normTekst(getypt,{})!==normTekst(sb.fw,{})&&!normTekst(sb.fw,{}).includes(normTekst(getypt,{})));
      goed=stapGoed&&valGoed; juist=sb.juist;
      $$('.sabstap').forEach((b,i)=>{ if(i===sb.fout) b.classList.add('goed'); else if(i===Q.sabStap) b.classList.add('fout') });
      if(!stapGoed) fb=`De fout zit in zin ${sb.fout+1}. ${sb.uitleg}`;
      else if(!valGoed) fb=`Goed gezien: zin ${sb.fout+1} is fout. ${sb.uitleg} Maar je verbetering klopt nog niet.`;
      else fb=sb.uitleg+(sb.vrij?` Een mogelijke verbetering: <b>${esc(sb.juist)}</b>.`:'');
      if(!goed) mis=sb.tag||'';
      break; }
    case 'volgorde': {
      const ok=[it.stappen.map((s,i)=>i)].concat(it.ook||[]); goed=ok.some(o=>o.length===Q.volg.length&&o.every((x,i)=>x===Q.volg[i]));
      gegeven=Q.volg.map(x=>zonderHtml(it.stappen[x][0])).join(' / '); juist=it.stappen.map(s=>zonderHtml(s[0])).join(' / ');
      if(!goed) fb='De goede volgorde staat hieronder.';
      break; }
    case 'tik': {
      const g=it.tik.goed.slice().sort((a,b)=>a-b), k=(Q.tik||[]).slice().sort((a,b)=>a-b);
      goed=g.length===k.length&&g.every((x,i)=>x===k[i]);
      const sep=it.tik.woorden.some(w=>/\s/.test(w))?', ':' ';   // losse woordgroepen met komma's
      gegeven=k.map(i=>it.tik.woorden[i]).join(sep); juist=g.map(i=>it.tik.woorden[i]).join(sep);
      $$('.tikwoord').forEach(b=>{ const i=+b.dataset.i; if(g.includes(i)) b.classList.add('goed'); else if(k.includes(i)) b.classList.add('fout') });
      if(!goed) fb=it.tik.uitleg||'';
      if(!goed) mis=it.tik.tag||'';
      break; }
    case 'koppel': {
      goed=it.paren.every((p,i)=>Q.paar[i]===i); gegeven=Object.entries(Q.paar).map(([l,r])=>zonderHtml(it.paren[l][0])+' = '+zonderHtml(it.paren[r][1])).join('; ');
      $$('.kp.links').forEach(b=>{ const i=+b.dataset.i; b.classList.add(Q.paar[i]===i?'goed':'fout') });
      juist=it.paren.map(p=>zonderHtml(p[0])+' = '+zonderHtml(p[1])).join('; ');
      if(!goed) fb='Goede paren: '+it.paren.map(p=>`${p[0]} ↔ ${p[1]}`).join(' · ');
      break; }
  }
  return {goed,gegeven,juist:zonderHtml(juist),fb,mis};
}
// één letter anders, erbij of eraf (tikfout of klein spellingprobleem)
function bijnaGoed(a,b){ a=normTekst(a); b=normTekst(b); if(!a||!b||Math.abs(a.length-b.length)>1||a===b) return false;
  let i=0; while(i<a.length&&a[i]===b[i]) i++; return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i) }

// uitwerking van een opgave en andere uitleg
function uitwerkingHtml(it){
  const ld=LD[it.ld];
  if(it.vorm==='sab') return it.sab.goed?`<ol class="stappen klein">${it.sab.goed.map(s=>`<li>${s}</li>`).join('')}</ol>`:'';
  if(it.vorm==='volgorde') return `<ol class="stappen klein">${it.stappen.map(s=>`<li>${s[0]}</li>`).join('')}</ol>`;
  if(!ld.stappen) return '';
  return `<ol class="stappen klein">${ld.stappen(it.v).map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>`;
}
function vormModel(){ return '' }
function modelHtml(){ return '' }
function andersHtml(it){
  const ld=LD[it.ld]; if(!ld.anders) return `<p>${ld.uitleg}</p>`;
  const a=ld.anders(it.v); return `<p>${typeof a==='string'?a:a.tekst}</p>`;
}
// Zelfuitleg bij het uitgewerkte voorbeeld: "Iemand schrijft X. Welke fout is dat?" (uit fouten(v) van het leerdoel)
function foutAnalyseVraag(ld,v,r){
  let f=[]; try{ f=(ld.fouten?ld.fouten(v):[]).filter(x=>x&&zonderHtml(x[1]).trim()) }catch(e){}
  const juist=ld.antw?ld.antw(v):null;
  f=f.filter((x,i)=>!tekstGelijk(x[0],juist,ld)&&f.findIndex(y=>zonderHtml(y[1])===zonderHtml(x[1]))===i);
  if(!f.length) return {vraag:'Wat is het belangrijkste om te onthouden?',opties:[zonderHtml(ld.uitleg).split('. ')[0].slice(0,140)+'.','Je kiest het woord dat het mooist klinkt.','Je schrijft het op zoals je het hoort.']};
  const k=r.pick(f); const andere=f.filter(x=>x!==k).map(x=>zonderHtml(x[1]));
  const vul=['Er gaat niets mis: zo mag het ook.','Het is alleen een tikfout, de regel klopt wel.','Het woord is te lang, daarom is het fout.'];
  return {vraag:`Stel: iemand schrijft "${zonderHtml(k[0])}". Wat gaat er dan mis?`,opties:[zonderHtml(k[1])].concat(andere.slice(0,2)).concat(vul).slice(0,3)};
}
// dictee: het woord of de zin laten horen (zonder het in beeld te zetten)
function spreekDictee(){ try{ if(Q&&Q.it&&Q.it.dictee) spreek(Q.it.dictee) }catch(e){} }

// ===== Adaptieve engine: beheersing, treden, foutenbank (spaced repetition), vraagkeuze en niveau omhoog/omlaag =====
// Gewichten van de beheersing (lopend gemiddelde). Een fout weegt iets minder zwaar dan vroeger (.40/.30), zodat één
// misser een beheerst leerdoel niet meteen van 80% naar 48% gooit (nu 56%). Een goed antwoord bij meerkeuze telt
// voor 60%: daar zit 25% gokkans in. Een goed antwoord na een hint telt als een invulsom.
const GEWICHT = { t3zg:.30, t3zf:.30, t3gg:.20, t3gf:.25, t2g:.15, t2f:.15, t1g:.05, t1f:.08, spg:.15, spf:.25, hint:.10 };
const MC_FACTOR = .6;
// Een goed antwoord bij meerkeuze telt voor 60% als het leerdoel ook een open vorm heeft (zelf schrijven is het doel).
// Leesvragen zijn altijd meerkeuze (zoals in de doorstroomtoets): die tellen volledig.
const AUTO_SEC = 5;                      // binnen 5 seconden goed (incl. tikken of typen op de iPad) = geautomatiseerd
// Leerdoelen met een open vorm gelden pas als beheerst (80%) na minstens één goed open antwoord. Alleen voor
// leerdoelen die na deze versie voor het eerst geoefend worden (og===0), zodat bestaande voortgang niet zakt.
const heeftOpen = ld => !!(ld&&ld.antw&&!ld.opties);
const ldS = id => S.ld[id] || {b:0,n:0,tr:0,rij:0,frij:0,l:0,u:0};
const domKey = (n,d) => n+'.'+d;

// beheersing van een domein op een niveau = gemiddelde van de leerdoelen (niet geoefend = 0)
const telMee = x => !x.sinds || (S&&S.aangemaakt&&S.aangemaakt>=x.sinds) || ldS(x.id).n>0;   // uitbreiding: ongeoefende nieuwe leerdoelen tellen bij oudere accounts nog niet mee
function domB(n,d){ const l=ldsVan(n,d).filter(telMee); if(!l.length) return 0; return Math.round(l.reduce((s,x)=>s+ldS(x.id).b,0)/l.length) }
function subB(n,d,sub){ const l=ldsVan(n,d,sub).filter(telMee); if(!l.length) return null; return Math.round(l.reduce((s,x)=>s+ldS(x.id).b,0)/l.length) }
function nivB(n){ return Math.round(DOMEINEN.reduce((s,d)=>s+domB(n,d.id),0)/DOMEINEN.length) }
const medaille = b => [...MEDAILLES].reverse().find(m=>b>=m.min)||null;
function domStatus(n,d){
  if(S.diplomas[n]) return 'beheerst';
  const b=domB(n,d); const x=S.dom[domKey(n,d)]||{};
  if(x.herk&&b<DREMPEL) return 'herkansing';
  return b>=DREMPEL?'check':'oefenen';
}
const toetsOpen = n => DOMEINEN.every(d=>domB(n,d.id)>=DREMPEL) && !S.diplomas[n] && (!S.klasinst||S.klasinst.toetsVrij!==false);
// aandachtspunten: zwakste onderdelen van een domein op het huidige niveau
function aandachtspunten(n,d,max=3){
  return (SUBDOMEINEN[d]||[]).map(s=>({s,b:subB(n,d,s.id)})).filter(x=>x.b!==null&&x.b<DREMPEL).sort((a,b)=>a.b-b.b).slice(0,max);
}

// ---------- verwerken van een antwoord ----------
// res: {goed, zeker(bool|null), gegeven, juist, mis, fouttype}
function verwerk(it,res){
  const ld=LD[it.ld]; const x=Object.assign({},ldS(it.ld)); const nu=Date.now();
  const zelfstandig = it.trede===3 && it.bron!=='instap-oefen';
  // 1. beheersing
  let w;
  if(it.bron==='spiegel') w=res.goed?GEWICHT.spg:GEWICHT.spf;
  else if(it.trede===1) w=res.goed?GEWICHT.t1g:GEWICHT.t1f;
  else if(it.trede===2) w=res.goed?GEWICHT.t2g:GEWICHT.t2f;
  else if(res.metHint) w=res.goed?GEWICHT.hint:GEWICHT.t3gf;
  else if(res.zeker===false) w=res.goed?GEWICHT.t3gg:GEWICHT.t3gf;
  else w=res.goed?GEWICHT.t3zg:GEWICHT.t3zf;
  if(it.trede===1&&!res.goed) w=0;                 // checkvraag fout: geen straf, wel extra uitleg
  if(res.goed&&it.vorm==='mc'&&it.trede===3&&ld.antw) w*=MC_FACTOR;   // er bestaat ook een open vorm: meerkeuze telt minder   // gokkans
  if(x.n===0&&x.og===undefined) x.og=0;
  if(res.goed&&!res.metHint&&it.trede===3&&['open','sab','tik','volgorde'].includes(it.vorm)) x.og=(x.og||0)+1;
  x.b = rondaf(x.b + w*((res.goed?100:0)-x.b),1);
  if(x.og===0&&heeftOpen(ld)&&x.b>=DREMPEL) x.b=DREMPEL-1;
  // tempo bij automatiseren (tafels, sommen tot 20): lopend gemiddelde van de tijd bij goede antwoorden, los van de beheersing
  if(ld.auto&&res.goed&&!res.metHint&&it.trede===3&&Q&&Q.t0){ const sec=Math.min(60,(Date.now()-Q.t0)/1000); x.tempo=x.tempo?rondaf(.7*x.tempo+.3*sec,1):rondaf(sec,1); x.snel=(x.snel||0)+(sec<=AUTO_SEC?1:0) }
  if(zelfstandig||it.bron==='spiegel') x.n++;
  // itemanalyse: eerste zelfstandige pogingen (geen herhaling/spiegel) → p-waarde per leerdoel voor de docent
  if(it.trede===3&&!['spiegel','herhaal','instap','onderhoud','succes'].includes(it.bron)){ x.p3=(x.p3||0)+1; if(res.goed) x.g3=(x.g3||0)+1; else if(res.zeker===true) x.zf3=(x.zf3||0)+1 }
  // 2. treden (faded examples)
  if(it.bron==='spiegel'){ if(!res.goed) x.tr=Math.min(x.tr||3,2) }
  else if(x.tr===0){ x.tr = res.goed ? (res.zeker!==false?3:2) : 1 }      // instapvraag van een nieuw leerdoel
  else if(it.trede===1){ x.tr=2 }
  else if(it.trede===2){ if(res.goed){ x.tr=3; x.frij=0 } else { x.frij=(x.frij||0)+1; if(x.frij>=2){ x.tr=1; x.frij=0 } } }
  else if(res.metHint){ x.rij=0; if(!res.goed){ x.frij=(x.frij||0)+1; if(x.frij>=2){ x.tr=2; x.frij=0 } } }
  else { if(res.goed){ x.rij=(x.rij||0)+1; x.frij=0 } else { x.rij=0; x.frij=(x.frij||0)+1; if(x.frij>=2){ x.tr=2; x.frij=0 } } }
  // signaal 'snel klikken': 5 van de laatste 10 zelfstandige antwoorden binnen 3 seconden én fout = waarschijnlijk niet gelezen
  if(it.trede===3&&Q&&Q.t0&&!res.metHint){ const sec=(Date.now()-Q.t0)/1000; S.klik=(S.klik||[]).concat([sec<3&&!res.goed?1:0]).slice(-10);
    if(S.klik.length>=10&&S.klik.reduce((a,b)=>a+b,0)>=5&&S.klikSignaal!==vandaag()){ S.klikSignaal=vandaag(); S.klik=[]; event({t:'signaal',soort:'snel klikken',niveau:S.niv}) } }
  onderhoudBij(it,res,x);
  x.l=nu; x.u=nu; S.ld[it.ld]=x;
  // 3. foutenbank
  if(it.trede===3||it.bron==='spiegel') foutenbank(it,res.metHint&&res.goed?Object.assign({},res,{goed:false,zeker:res.zeker1}):res);
  // 4. tellers, recente resultaten (voor niveau omlaag), domeinstatus
  S.aantal=(S.aantal||0)+1; if(res.goed) S.goed=(S.goed||0)+1;
  if(it.niv===S.niv&&it.trede===3&&it.bron!=='spiegel'){ if(S.recNiv!==S.niv){S.rec=[];S.recNiv=S.niv} S.rec=S.rec.concat([res.goed?1:0]).slice(-24) }
  werkDomBij(it.niv,it.dom);
  // 5. log voor de Sheet
  if(!res.goed&&it.trede!==1) event({t:'fout',niveau:it.niv,domein:it.dom,leerdoel:it.ld,opgave:it.key,type:TREDE_LABEL[it.vorm]||it.vorm,trede:it.trede,
    gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,fouttype:res.fouttype||(res.mis?'Misconceptie: '+res.mis:''),misc:misTag(res.fb,res.mis),regelkaart:!!it.rkGebruikt});
  if(it.bron==='spiegel'&&Q&&Q.vorigeFout) event({t:'fout',eid:Q.vorigeFout+'-sp',niveau:it.niv,domein:it.dom,leerdoel:it.ld,opgave:it.key,type:'Spiegelvraag',trede:3,gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,spiegelGoed:res.goed});
  badgesBijwerken();
  bewaar();
}
function werkDomBij(n,d){
  const k=domKey(n,d); const oud=S.dom[k]||{}; const b=domB(n,d);
  const nieuw=Object.assign({},oud,{b,n:(oud.n||0)+1,l:Date.now(),u:Date.now()});
  if(oud.herk&&b>=DREMPEL) nieuw.herk=false;
  nieuw.st=domStatus(n,d); S.dom[k]=nieuw;
}

// ---------- foutenbank ----------
// één item per leerdoel; komt terug in dezelfde sessie (na 6-10 vragen) en daarna na 1 en 3 dagen.
// opgelost na 2 keer achter elkaar zelfstandig goed (3 keer bij "Zeker én fout").
function foutenbank(it,res){
  const k=it.ld; const f=S.fb[k]; const nu=Date.now();
  if(it.bron==='herhaal'&&f&&!f.opgelost){
    const g=Object.assign({},f,{u:nu});
    if(res.goed){ g.rij=(g.rij||0)+1; if(g.rij>=g.nodig){ g.opgelost=true; g.opgelostOp=nu } else { g.dueN=1e12; g.dueT=nu+[1,1,3][g.rij]*864e5 } }
    else { g.rij=0; g.dueN=S.aantal+6; g.dueT=0; if(res.zeker!==false){ g.zf=true; g.nodig=3 } g.gegeven=res.gegeven; g.juist=res.juist; g.keer=(g.keer||1)+1 }
    g.geparkeerd=false; S.fb[k]=g; return;
  }
  // Frustratie-noodrem: is na hint en uitleg ook de spiegelvraag fout, dan komt dit leerdoel niet nog eens in deze
  // ronde terug. We parkeren het voor 2 dagen; de leerling krijgt eerst een opgave die hij al beheerst (succesItem).
  if(it.bron==='spiegel'&&!res.goed&&f&&!f.opgelost){ S.fb[k]=Object.assign({},f,{dueN:1e12,dueT:nu+NOODREM_DAGEN*864e5,geparkeerd:true,u:nu}); return }
  if(res.goed||it.bron==='spiegel') return;
  const zf=res.zeker!==false;
  const basis=f&&!f.opgelost?f:{keer:0,t0:nu};
  S.fb[k]=Object.assign({},basis,{ld:it.ld,niv:it.niv,dom:it.dom,sub:it.sub,vorm:it.vorm,gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,
    zf:!!(basis.zf||zf), nodig:(basis.zf||zf)?3:2, rij:0, keer:(basis.keer||0)+1, dueN:S.aantal+6+Math.floor(Math.random()*5), dueT:0, opgelost:false, t:nu, u:nu});
}
const NOODREM_DAGEN = 2;
// Na de noodrem: een opgave uit een leerdoel dat de leerling al beheerst (liefst hetzelfde domein), zodat de ronde
// verdergaat met een succeservaring. Geen beheerst leerdoel? Dan een leerdoel van het niveau eronder. Anders null.
function succesItem(ctx,nietLd){
  const niv=ctx.niv||S.niv, dom=LD[nietLd]?LD[nietLd].dom:ctx.dom;
  const vrij=l=>l.id!==nietLd&&!(S.fb[l.id]&&!S.fb[l.id].opgelost)&&!l.oefen;
  const kan=l=>vrij(l)&&ldS(l.id).b>=DREMPEL&&ldS(l.id).tr===3;
  const lijsten=[LDS.filter(l=>l.niv<=niv&&l.dom===dom&&kan(l)), LDS.filter(l=>l.niv<=niv&&kan(l)), LDS.filter(l=>l.niv===niv-1&&l.dom===dom&&vrij(l))];
  const kand=lijsten.find(x=>x.length); if(!kand) return null;
  kand.sort((a,b)=>ldS(b.id).b-ldS(a.id).b);
  const it=itemVoor(kand[Math.floor(Math.random()*Math.min(3,kand.length))].id); if(!it) return null; it.bron='succes'; return it;
}
const fbOpen = () => Object.entries(S.fb).filter(([k,f])=>!f.opgelost&&LD[k]);
const fbDue = () => fbOpen().filter(([k,f])=>(f.dueN<=S.aantal)||(f.dueT&&f.dueT<=Date.now()));

// ---------- welke vraag komt nu? ----------
// ctx: {modus:'slim'|'domein'|'sub'|'ld'|'tijdvak'|'fouten', niv, tv, dom, sub, ld, recent:[ldIds]}
function volgende(ctx){
  const niv=ctx.niv||S.niv; const recent=ctx.recent||[];
  const inScope = id => { const l=LD[id]; if(!l) return false;
    if(ctx.modus==='fouten'||ctx.modus==='herhaal') return true;
    if(ctx.modus==='ld') return id===ctx.ld;
    if(ctx.modus==='tijdvak') return l.tv===ctx.tv&&l.niv<=niv;
    if(l.niv!==niv && !(ctx.modus==='slim'&&l.niv<niv)) return false;
    if(ctx.dom&&l.dom!==ctx.dom) return false; if(ctx.sub&&l.sub!==ctx.sub) return false; return true };
  // 1. foutenbank (Zeker én fout eerst)
  const due=fbDue().filter(([k])=>inScope(k)).sort((a,b)=>(b[1].zf-a[1].zf)||(a[1].t-b[1].t));
  const kans = ctx.modus==='fouten'||ctx.modus==='herhaal'?1 : due.length&&due[0][1].zf?.6:.35;
  if(due.length&&Math.random()<kans) return maakItem(due[0][0],{trede:3,vorm:LD[due[0][0]].antw?'open':'mc',bron:'herhaal'});
  if(ctx.modus==='fouten'){ const open=fbOpen().sort((a,b)=>(b[1].zf-a[1].zf)||(a[1].t-b[1].t)); if(open.length) return maakItem(open[0][0],{trede:3,vorm:LD[open[0][0]].antw?'open':'mc',bron:'herhaal'}); return null }
  // 1b. herhaalmomenten (gespreide herhaling van beheerste leerdoelen)
  if(['slim','domein','herhaal'].includes(ctx.modus)){ const od=onderhoudDue().filter(([k])=>ctx.modus==='herhaal'||(LD[k].niv<=niv&&(!ctx.dom||LD[k].dom===ctx.dom)&&!recent.includes(k)));
    if(od.length&&(ctx.modus==='herhaal'||Math.random()<.3)) return maakItem(od[0][0],{trede:3,bron:'onderhoud'}); }
  if(ctx.modus==='herhaal') return null;
  if(ctx.modus==='ld') return itemVoor(ctx.ld);
  // oefenen per thema (vanuit de burgerschapskaart; intern heet de modus nog 'tijdvak'): alle leerdoelen van dat thema tot en met het eigen niveau, zwakste eerst
  if(ctx.modus==='tijdvak'){ const tk=LDS.filter(l=>l.tv===ctx.tv&&l.niv<=niv); if(tk.length){
    const sc=l=>{ const x=ldS(l.id); return (100-x.b)+(x.tr===0?12:0)+Math.random()*25-(recent.slice(-2).includes(l.id)?40:0)-(x.b>=95?30:0) };
    tk.sort((a,b)=>sc(b)-sc(a)); return itemVoor(tk[0].id) } }
  // 2. interleaving: na 3 keer hetzelfde leerdoel een verwarbaar leerdoel
  const laatste=recent.slice(-3);
  if(laatste.length===3&&laatste.every(x=>x===laatste[0])){
    const opties=(LD[laatste[0]].verwar||[]).filter(id=>LD[id]&&LD[id].niv<=niv);
    if(opties.length) return itemVoor(opties[Math.floor(Math.random()*opties.length)]);
  }
  // 3. domein kiezen (slim: zwakste domein krijgt voorrang) en daarbinnen het zwakste leerdoel
  let doms=ctx.dom?[ctx.dom]:DOMEINEN.map(d=>d.id);
  if(doms.length>1){
    const g=doms.map(d=>Math.max(5,105-domB(niv,d))+(recent.length&&LD[recent[recent.length-1]]?.dom===d?-20:0));
    let t=Math.random()*g.reduce((a,b)=>a+Math.max(1,b),0); let i=0; for(;i<g.length;i++){ t-=Math.max(1,g[i]); if(t<=0) break } doms=[doms[Math.min(i,doms.length-1)]];
  }
  let kand=LDS.filter(l=>l.niv===niv&&l.dom===doms[0]&&(!ctx.sub||l.sub===ctx.sub));
  // af en toe onderhoud van lagere niveaus; vaker (35%) in een domein waar de instaptoets een lager niveau aangaf, tot dat lagere niveau op 80% staat
  const prof=S.plaatsing&&S.plaatsing.profiel&&S.plaatsing.profiel[doms[0]]; const zwakDom=ctx.modus==='slim'&&prof&&prof<niv&&domB(prof,doms[0])<DREMPEL;
  if(ctx.modus==='slim'&&Math.random()<(zwakDom?.35:.12)){ const lager=LDS.filter(l=>l.niv<niv&&l.niv>=(zwakDom?prof:niv-2)&&l.dom===doms[0]); if(lager.length) kand=lager }
  if(!kand.length) kand=LDS.filter(l=>l.niv===niv);
  const score=l=>{ const x=ldS(l.id); return (100-x.b) + (x.tr===0?12:0) + Math.random()*25 - (recent.slice(-2).includes(l.id)?40:0) - (x.b>=95?30:0) };
  kand.sort((a,b)=>score(b)-score(a));
  return itemVoor(kand[0].id);
}
// Afwisselregel (standaardroutine vraagvormen): nooit meer dan twee keer achter elkaar meerkeuze als het leerdoel ook een andere vorm heeft.
function itemVoor(id){ const x=ldS(id), opt={trede:x.tr===0?3:x.tr,bron:x.tr===0?'nieuw':'oefen'};
  let it=maakItem(id,opt);
  const h=(typeof SES!=='undefined'&&SES&&SES.soort==='oefen')?(SES.vormen=SES.vormen||[]):null;
  if(h&&it.vorm==='mc'&&h.length>=2&&h.slice(-2).every(v=>v==='mc')){
    const ld=LD[id]; let vs=[...new Set(vormen(ld))].filter(v=>v!=='mc');
    if(typeof sjabloonFilter==='function'&&vs.length) vs=[...new Set(sjabloonFilter(ld,vs))];
    if(typeof invoerStap==='function'&&invoerStap(ld)==='tik') vs=vs.filter(v=>['koppel','volgorde','tik','twee'].includes(v));
    zoek: for(const vorm of shuffle(vs)) for(let k=0;k<30;k++){   // sommige opgaven kunnen een vorm niet (dan wordt het meerkeuze): andere seed proberen (5 was soms te weinig)
      try{ const n=maakItem(id,Object.assign({},opt,{vorm})); if(n.vorm!=='mc'){ it=n; break zoek } }catch(e){} } }
  if(h){ h.push(it.vorm); if(h.length>10) h.shift() }
  return it }

// ---------- niveau omlaag ----------
// als op het huidige niveau 24 zelfstandige vragen gemaakt zijn en minder dan 40% goed is, gaat de leerling een niveau terug
// Eerder ingrijpen: na 10 zelfstandige vragen onder 40% komen bij de zwakste leerdoelen de uitgewerkte voorbeelden
// terug en krijgt de docent een signaal "vastgelopen" (één keer per niveau).
function checkVastgelopen(){
  if(!S.niv||S.recNiv!==S.niv||S.rec.length<10) return false;
  const laatste=S.rec.slice(-10); if(laatste.reduce((a,b)=>a+b,0)/10>=.4) return false;
  S.vast=S.vast||{}; if(S.vast[S.niv]) return false; S.vast=Object.assign({},S.vast,{[S.niv]:Date.now()});
  const zwak=LDS.filter(l=>l.niv===S.niv&&ldS(l.id).n>0&&l.stappen).sort((a,b)=>ldS(a.id).b-ldS(b.id).b).slice(0,4);
  zwak.forEach(l=>{ const x=ldS(l.id); if(x.tr===3) S.ld[l.id]=Object.assign({},x,{tr:2,frij:0,u:Date.now()}) });
  event({t:'signaal',soort:'vastgelopen',niveau:S.niv,leerdoelen:zwak.map(l=>l.id).join(' '),pGoed:Math.round(100*laatste.reduce((a,b)=>a+b,0)/10)});
  bewaar(); return true;
}
function checkNiveauOmlaag(){
  if(!S.niv||S.niv<=nivMin()||S.recNiv!==S.niv||S.rec.length<24) return false;
  const p=S.rec.reduce((a,b)=>a+b,0)/S.rec.length;
  if(p>=.4) return false;
  const van=S.niv; S.niv=van-1; S.rec=[]; S.recNiv=S.niv;
  event({t:'niveau',van,naar:S.niv,reden:'beheersing te laag'});
  bewaar(); return true;
}

// ---------- badges ----------
const BADGES = [
  {id:'start',e:'🚀',naam:'Gestart',uit:'Instaptoets gemaakt',test:()=>!!S.plaatsing},
  {id:'o100',e:'💯',naam:'100 opgaven',uit:'100 opgaven gemaakt',test:()=>S.aantal>=100},
  {id:'o500',e:'🏋️',naam:'500 opgaven',uit:'500 opgaven gemaakt',test:()=>S.aantal>=500},
  {id:'sab',e:'🕵️',naam:'Saboteur-jager',uit:'10 Saboteurs ontmaskerd (fout in een tekst gevonden en verbeterd)',test:()=>(S.sabGoed||0)>=10},
  {id:'fb10',e:'🧹',naam:'Opruimer',uit:'10 fouten uit je foutenbank opgelost',test:()=>Object.values(S.fb).filter(f=>f.opgelost).length>=10},
  {id:'zilver4',e:'🎯',naam:'Klaar voor de check',uit:'Alle zes domeinen op zilver',test:()=>S.niv&&DOMEINEN.every(d=>domB(S.niv,d.id)>=80)},
  {id:'dip1',e:'🎓',naam:'Eerste diploma',uit:'Een niveautoets gehaald',test:()=>Object.keys(S.diplomas).length>=1},
  {id:'po',e:'🏅',naam:'Klaar voor de brugklas',uit:'Niveautoets van Niveau 8 gehaald: alles van de basisschool',test:()=>!!S.diplomas[8]},
  {id:'k3',e:'🏅',naam:'Politiek en samenleving',uit:'Niveautoets van Niveau 11 gehaald',test:()=>!!S.diplomas[11]},
  {id:'alle',e:'🏆',naam:'Maatschappijleer',uit:'Niveautoets van Niveau 12 gehaald',test:()=>!!S.diplomas[12]}
];
function badgesBijwerken(){ BADGES.forEach(b=>{ if(!S.badges.includes(b.id)&&b.test()){ S.badges=S.badges.concat([b.id]); setTimeout(()=>melding(`${b.e} Badge: ${b.naam}`),600) } }) }

// ===== Voortgangsgrafieken (huisstijlkleuren): ringen, donuts en het onderdelenwiel =====
function boog(cx,cy,r,a0,a1){ // a in graden, 0 = boven, met de klok mee
  const p=a=>[cx+r*Math.sin(a*Math.PI/180), cy-r*Math.cos(a*Math.PI/180)];
  const [x0,y0]=p(a0),[x1,y1]=p(a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}
// concentrische ringen (totaaloverzicht): vals [{b,k,label}]
function ringenSvg(vals,midden){
  const S0=230,c=S0/2; let o='';
  vals.forEach((v,i)=>{ const r=c-14-i*19;
    o+=`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--ring)" stroke-width="13"/>`;
    if(v.b>0) o+=`<path d="${boog(c,c,r,0,Math.min(359.9,3.6*v.b))}" fill="none" stroke="${v.k}" stroke-width="13" stroke-linecap="round"/>`;
  });
  o+=`<text x="${c}" y="${c+4}" text-anchor="middle" class="ringgetal">${esc(midden)}</text>`;
  return `<svg class="ringen" viewBox="0 0 ${S0} ${S0}" role="img" aria-label="Totaaloverzicht">${o}</svg>`;
}
function donutSvg(b,k,klein=false){
  const S0=klein?90:130,c=S0/2,r=c-12,sw=klein?11:15;
  return `<svg class="donut" viewBox="0 0 ${S0} ${S0}" role="img" aria-label="${b}%"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--ring)" stroke-width="${sw}"/>${b>0?`<path d="${boog(c,c,r,0,Math.min(359.9,3.6*b))}" fill="none" stroke="${k}" stroke-width="${sw}" stroke-linecap="round"/>`:''}<text x="${c}" y="${c+(klein?6:8)}" text-anchor="middle" class="donutgetal" style="font-size:${klein?19:26}px">${b}%</text></svg>`;
}
// onderdelenwiel: taartpunten = onderdelen, ringen = niveau 1 (binnen) t/m 12 (buiten)
function wielSvg(dom,huidig){
  const subs=SUBDOMEINEN[dom]; const k=DOM[dom].k; const m=subs.length; const W=520,c=W/2, r0=48, dr=Math.floor(196/NIVEAUS.length), gap=3;
  let o='';
  subs.forEach((s,i)=>{
    const a0=i*360/m+gap/2, a1=(i+1)*360/m-gap/2;
    for(let n=1;n<=NIVEAUS.length;n++){
      const ri=r0+(n-1)*dr, ro=ri+dr-2; const b=subB(n,dom,s.id);
      const p=a=>[c+Math.sin(a*Math.PI/180),-Math.cos(a*Math.PI/180)];
      const [sx,sy]=p(a0),[ex,ey]=p(a1); const gr=a1-a0>180?1:0;
      const d=`M${(c+ (sx-c)*ri).toFixed(1)} ${(c+sy*ri).toFixed(1)} A${ri} ${ri} 0 ${gr} 1 ${(c+(ex-c)*ri).toFixed(1)} ${(c+ey*ri).toFixed(1)} L${(c+(ex-c)*ro).toFixed(1)} ${(c+ey*ro).toFixed(1)} A${ro} ${ro} 0 ${gr} 0 ${(c+(sx-c)*ro).toFixed(1)} ${(c+sy*ro).toFixed(1)} Z`;
      const op = b===null?0: b>=DREMPEL?1: b>=50?.62: b>0?.32:.1;
      const fill = b===null?'var(--ring-leeg)':k;
      o+=`<path d="${d}" fill="${fill}" fill-opacity="${b===null?1:Math.max(op,.1)}" stroke="${n===huidig?'var(--ink)':'none'}" stroke-width="${n===huidig?1.5:0}" class="wielcel" data-sub="${s.id}" data-n="${n}" onclick="go('domein',{dom:'${dom}',niv:${n},sub:'${s.id}'})"><title>${esc(s.naam)} · Niveau ${n}${b===null?' (geen opgaven)':': '+b+'%'}</title></path>`;
    }
    const am=(a0+a1)/2, rl=r0+NIVEAUS.length*dr+18, lx=c+rl*Math.sin(am*Math.PI/180), ly=c-rl*Math.cos(am*Math.PI/180);
    const anchor=Math.abs(lx-c)<20?'middle':lx>c?'start':'end';
    o+=`<text x="${lx.toFixed(1)}" y="${(ly+5).toFixed(1)}" text-anchor="${anchor}" class="wiellabel">${esc(s.naam)}</text>`;
  });
  o+=`<circle cx="${c}" cy="${c}" r="${r0-6}" fill="var(--kaart)" stroke="var(--lijn)"/><text x="${c}" y="${c-4}" text-anchor="middle" class="wielmidden">Niveau</text><text x="${c}" y="${c+22}" text-anchor="middle" class="wielmidden groot">${huidig||'–'}</text>`;
  return `<svg class="wiel" viewBox="-130 -10 ${W+260} ${W+20}" role="img" aria-label="Voortgang per onderdeel en niveau">${o}</svg>`;
}

// ===== Burgerschap op Niveau · de thema's en de vragenbank-motor =====
// Bronnen: SLO, Definitieve conceptkerndoelen burgerschap en digitale geletterdheid (juli 2025): po kerndoel 19–21,
// onderbouw vo kerndoel 18–20, digitale geletterdheid po 24 en vo 23; examenprogramma's maatschappijleer havo/vwo (2007)
// en de conceptexamenprogramma's maatschappijleer vmbo-kb (2024) en havo (2026). Zie BRONNEN.md.
// Elk thema hoort bij één domein (D, R, W, S, M, N) en loopt over een reeks niveaus (van–tot). Per niveau maakt de motor
// twee leerdoelen: kennis en begrippen. Een vraag heeft een eigen niveau en komt aan bod vanaf dat niveau.
const TEKSTEN = [];   // (taal-app: leesteksten) hier niet gebruikt, wel verwacht door de controlescripts
const ODD = (a,n,r,uit=[]) => { const s=new Set(uit.map(x=>String(x).toLowerCase())); const o=[]; for(const x of r.shuffle(a)){ const k=String(x).toLowerCase(); if(!s.has(k)){ s.add(k); o.push(x) } if(o.length>=n) break } return o };
const Cap = s => s.charAt(0).toUpperCase()+s.slice(1);
// uitleg bij een foute begripskeuze: wat het gekozen begrip wél betekent (hooguit 20 woorden, zie controleer.js)
const begripBetekent = x => `${Cap(x[0])}: ${x[1]}.`;
// meerkeuze-leerdoel: maak(r) geeft {vraag, goed, fout:[...], uitleg}
function MC(def){
  const d=Object.assign({
    gen:r=>{ const v=def.maak(r); v.fout=ODD(v.fout,3,r,[v.goed]); return v },
    vraag:v=>v.vraag,
    opties:v=>[[v.goed,true]].concat(v.fout.map(f=>{ const e=v.ffb&&v.ffb[f]; return [f,false,e?e[0]:(v.fb||''),e&&e[1]?e[1]:(def.tag||'')] })),
    goedUitleg:v=>v.uitleg||''
  },def);
  return L(d);
}
// één regel uit een vragenlijst: 'niveau | vraag | goed | fout | fout | fout | uitleg'
// Een foute keuze mag een eigen uitleg en denkfout hebben, net als bij Taal: 'fout § uitleg bij deze keuze § denkfout'.
function leesRegel(regel){ const d=regel.split('|').map(x=>x.trim()); const niv=+d[0]; const uitleg=d.pop(); const [vraag,goed,...fr]=d.slice(1);
  const ffb={}; const fout=fr.map(x=>{ const [t,fb,tag]=x.split('§').map(y=>(y||'').trim()); if(fb) ffb[t]=[fb,tag||'']; return t });
  return {niv,vraag,goed,fout,uitleg,ffb} }
const leesLijst = t => String(t||'').split('\n').map(x=>x.trim()).filter(x=>x&&!x.startsWith('//')).map(leesRegel);

// De thema's. kern = wat je moet weten (staat op het themascherm), begrippen = [begrip, betekenis, vanaf niveau].
// kd = de kerndoelen en eindtermen waar het thema bij hoort.
const THEMAS = [];
const TH = {};
function thema(t){ t.nr=THEMAS.length+1; t.vragen=[]; t.volg=[]; t.tik=[]; t.sab=[]; t.begrippen=t.begrippen||[]; THEMAS.push(t); TH[t.id]=t; return t }
function vragen(id,lijst){ TH[id].vragen.push(...leesLijst(lijst)) }
// andere vraagvormen (b7-vormen.js): volgorde, aantikken en De Saboteur
const regels = t => String(t||'').split('\n').map(x=>x.trim()).filter(x=>x&&!x.startsWith('//')).map(x=>x.split('|').map(y=>y.trim()));
function volgordes(id,lijst){ for(const [n,vraag,delen,uitleg] of regels(lijst)) TH[id].volg.push({niv:+n,vraag,delen:delen.split('>').map(x=>x.trim()),uitleg}) }
function tikken(id,lijst){ for(const [n,vraag,w,uitleg] of regels(lijst)){ const ws=w.split(';').map(x=>x.trim());
  TH[id].tik.push({niv:+n,vraag,woorden:ws.map(x=>x.replace(/^\*/,'')),goed:ws.map((x,i)=>x.startsWith('*')?i:-1).filter(i=>i>=0),uitleg}) } }
function saboteurs(id,lijst){ for(const [n,intro,z,verb,uitleg] of regels(lijst)){ const zs=z.split(';').map(x=>x.trim()), fout=zs.findIndex(x=>x.startsWith('*'));
  const vrij=verb.startsWith('~'), opts=verb.replace(/^~/,'').split('/').map(x=>x.trim()).filter(Boolean);
  TH[id].sab.push({niv:+n,intro,stappen:zs.map(x=>x.replace(/^\*/,'')),fout,juist:opts[0],alt:opts.slice(1),vrij,fw:zs[fout].replace(/^\*/,''),uitleg,vraag:'Hoe moet het wel? Schrijf het goede woord of de goede woordgroep op.'}) } }
// begrippen die je goed kunt intypen: hooguit drie woorden, alleen letters
const typbaar = b => /^[\p{L}][\p{L} '\-]*$/u.test(b[0]) && b[0].split(' ').length<=3;

// Maakt de leerdoelen van alle thema's (na het inlezen van alle vragen, in b9-leerdoelen.js).
function themaLeerdoelen(t){
  for(let n=t.van;n<=t.tot;n++){
    const alle=t.vragen.filter(q=>q.niv<=n);
    let pool=alle.filter(q=>q.niv>=n-3); if(pool.length<6) pool=alle;
    // nieuw op dit niveau telt dubbel, zodat de leerling vooral oefent wat bij zijn niveau hoort
    const gewogen=pool.concat(pool.filter(q=>q.niv===n));
    // andere vormen vanaf hun eigen niveau; nieuw op dit niveau telt dubbel
    const kies=l=>{ const a=l.filter(x=>x.niv<=n); return a.concat(a.filter(x=>x.niv===n)) };
    const vo=kies(t.volg), ti=kies(t.tik), sa=kies(t.sab);
    if(pool.length) MC(Object.assign({id:`${t.id}.${n}`,niv:n,dom:t.dom,sub:t.id,tv:t.nr,naam:t.naam,
      uitleg:t.kern.join(' '),
      maak:r=>{ const q=r.pick(gewogen); const v={vraag:q.vraag,goed:q.goed,fout:q.fout.slice(),uitleg:q.uitleg,ffb:q.ffb};
        if(vo.length) v.vo=r.pick(vo); if(ti.length) v.ti=r.pick(ti); if(sa.length) v.sa=r.pick(sa); return v },
      // na het antwoord: de uitleg bij de vorm die de leerling kreeg
      goedUitleg:(v,it)=>{ const vorm=it&&it.vorm;
        if(vorm==='volgorde') return v.vo.uitleg;   // de goede volgorde zelf toont de app al (uitwerking)
        if(vorm==='tik') return v.ti.uitleg;
        return v.uitleg||'' }},
      vo.length?{volg:v=>({vraag:v.vo.vraag,delen:v.vo.delen})}:{},
      ti.length?{tik:v=>({vraag:v.ti.vraag,woorden:v.ti.woorden,goed:v.ti.goed})}:{},
      sa.length?{sab:v=>v.sa}:{}));
    const bg=t.begrippen.filter(b=>b[2]<=n);
    if(bg.length>=4) MC({id:`${t.id}.${n}b`,niv:n,dom:t.dom,sub:t.id,tv:t.nr,naam:'Begrippen: '+(/^(Europa|Nederland|Grondwet)\b/.test(t.naam)?t.naam:t.naam.charAt(0).toLowerCase()+t.naam.slice(1)),flits:true,
      uitleg:'Begrippen bij dit thema: '+bg.map(b=>b[0]).join(', ')+'.',
      maak:r=>{ const b=r.pick(bg), ander=bg.filter(x=>x!==b);
        // uitleg per foute keuze (verbeterronde 8): laat zien wat het verkeerd gekozen begrip wél betekent
        return r.ja() ? {vraag:`Wat betekent <b>${b[0]}</b>?`,goed:Cap(b[1]),fout:ander.map(x=>Cap(x[1])),uitleg:`${Cap(b[0])}: ${b[1]}.`,
              ffb:Object.fromEntries(ander.map(x=>[Cap(x[1]),[`Dat is de uitleg bij ${x[0]}. Je zoekt ${b[0]}.`,'begrip']]))}
          : {vraag:`Welk begrip past bij deze uitleg?<br><i>${Cap(b[1])}.</i>`,goed:b[0],fout:ander.map(x=>x[0]),uitleg:`${Cap(b[0])}: ${b[1]}.`,
              ffb:Object.fromEntries(ander.map(x=>[x[0],[begripBetekent(x),'begrip']]))} },
      koppel:(v,r)=>{ const ks=r.shuffle(bg).slice(0,4); return {vraag:'Koppel elk begrip aan de goede uitleg.',paren:ks.map(x=>[x[0],Cap(x[1])])} }});
    // zelf het begrip intypen (vanaf niveau 4): met de eerste letter als hulp; jonge leerlingen kiezen uit vier
    const tb=bg.filter(typbaar);
    if(n>=4&&tb.length>=4) L({id:`${t.id}.${n}w`,niv:n,dom:t.dom,sub:t.id,tv:t.nr,naam:'Begrippen invullen: '+(/^(Europa|Nederland|Grondwet)\b/.test(t.naam)?t.naam:t.naam.charAt(0).toLowerCase()+t.naam.slice(1)),
      uitleg:'Begrippen bij dit thema: '+tb.map(b=>b[0]).join(', ')+'.',
      gen:r=>{ const b=r.pick(tb); return {b,fout:ODD(bg.filter(x=>x!==b).map(x=>x[0]),3,r,[b[0]])} },
      vraag:v=>`Welk begrip past bij deze uitleg?<br><i>${Cap(v.b[1])}.</i><br><span class="zacht klein">Het begint met de letter <b>${v.b[0].charAt(0).toUpperCase()}</b>.</span>`,
      antw:v=>v.b[0],
      opties:v=>[[v.b[0],true]].concat(v.fout.map(f=>{ const x=bg.find(y=>y[0]===f); return [f,false,x?begripBetekent(x):'',x?'begrip':''] })),
      goedUitleg:v=>`${Cap(v.b[0])}: ${v.b[1]}.`});
  }
}

// ---------------- Democratie (D) ----------------
thema({id:'inspraak',dom:'D',naam:'Meebeslissen en stemmen',ic:'✋',van:1,tot:6,kd:'po 21A',
  kern:['In een democratie beslissen mensen samen. Iedereen mag zijn mening geven.','Bij stemmen beslist meestal de meerderheid. De minderheid wordt wel gehoord.','Een compromis is een oplossing waarin iedereen een beetje zijn zin krijgt.','In de leerlingenraad of klassenraad praten leerlingen mee over de school.'],
  begrippen:[['democratie','iedereen mag meepraten en meebeslissen, vaak door te stemmen',2],['meerderheid','de grootste groep, meer dan de helft',2],['minderheid','de kleinere groep die niet won bij het stemmen',2],['compromis','een oplossing waarbij iedereen een beetje toegeeft',3],['leerlingenraad','groep kinderen die namens alle kinderen meepraat over de school',2],['inspraak','het recht om je mening te geven voordat er een besluit valt',4],['vertegenwoordiger','iemand die namens een groep spreekt of beslist',4],['stemronde','het moment waarop iedereen zijn stem uitbrengt',2],['argument','een reden waarom je iets vindt',3],['geheime stemming','stemmen zonder dat anderen zien wat je kiest',4]]});
thema({id:'bestuur',dom:'D',naam:'Gemeente, provincie en waterschap',ic:'🏛️',van:4,tot:12,kd:'po 21A · vo 20A · ML D3',
  kern:['De gemeente regelt zaken dichtbij: straten, speeltuinen, afval, paspoorten en bijstand.','De gemeenteraad wordt gekozen en bepaalt de hoofdlijnen. Het college van burgemeester en wethouders voert uit.','De provincie regelt onder meer natuur, wegen tussen steden en openbaar vervoer in de streek. Provinciale Staten worden gekozen.','Het waterschap zorgt voor dijken, schoon water en de waterstand.'],
  begrippen:[['gemeente','het bestuur van een stad of dorp met de omgeving',4],['gemeenteraad','de gekozen volksvertegenwoordiging van een stad of dorp',4],['burgemeester','voorzitter van de gemeenteraad en het college, verantwoordelijk voor de openbare orde',4],['wethouder','bestuurder van de gemeente die een onderwerp beheert, zoals onderwijs of verkeer',4],['college van B en W','het dagelijks bestuur van de gemeente: burgemeester en wethouders',5],['provincie','bestuurslaag tussen gemeente en Rijk; Nederland heeft er twaalf',4],['Provinciale Staten','de gekozen volksvertegenwoordiging van een gebied als Noord-Holland',5],['Gedeputeerde Staten','het dagelijks bestuur van de provincie',6],['commissaris van de Koning','voorzitter van Provinciale Staten en Gedeputeerde Staten',6],['waterschap','bestuur dat zorgt voor dijken, waterpeil en schoon water',4],['dijkgraaf','voorzitter van het waterschap',6],['gemeentehuis','gebouw waar het bestuur van je woonplaats werkt en vergadert',4],['decentralisatie','taken van het Rijk overdragen aan gemeenten of provincies',9],['dualisme','gescheiden rollen: de raad controleert, het college bestuurt',9]]});
thema({id:'rijk',dom:'D',naam:'Regering en parlement',ic:'👑',van:5,tot:12,kd:'po 21A · vo 20A · ML C (havo/vwo), D3',
  kern:['Nederland is een constitutionele monarchie: er is een koning, maar de ministers zijn verantwoordelijk.','De regering bestaat uit de koning en de ministers. De ministers en staatssecretarissen samen heten het kabinet.','Het parlement (de Staten-Generaal) bestaat uit de Tweede Kamer (150 leden) en de Eerste Kamer (75 leden).','Het parlement maakt samen met de regering de wetten en controleert de regering.'],
  begrippen:[['kabinet','alle ministers en staatssecretarissen samen',5],['minister','bewindspersoon die de baas is over een departement, zoals Onderwijs',5],['minister-president','de leider van het kabinet, ook premier genoemd',5],['Tweede Kamer','het gekozen deel van het parlement met 150 leden; maakt wetten en controleert de regering',5],['Eerste Kamer','deel van het parlement met 75 leden dat wetsvoorstellen nog eens controleert',5],['Staten-Generaal','het parlement: Eerste en Tweede Kamer samen',6],['Prinsjesdag','derde dinsdag van september: de koning leest de troonrede voor',5],['troonrede','toespraak waarin de regering haar plannen voor het nieuwe jaar vertelt',5],['Miljoenennota','de begroting: wat het Rijk het komende jaar uitgeeft en ontvangt',6],['ministeriële verantwoordelijkheid','de bewindspersoon moet het parlement uitleg geven en kan worden weggestuurd, ook voor wat de koning doet',7],['motie','voorstel van Kamerleden om de regering iets te vragen of te laten weten',7],['amendement','voorstel om een wetsvoorstel te veranderen',7],['recht van enquête','bevoegdheid van het parlement om een groot onderzoek te doen, met getuigen onder ede',9],['budgetrecht','het parlement beslist over de begroting van de regering',9],['Raad van State','adviseert de regering over nieuwe wetten',7],['constitutionele monarchie','land met een koning of koningin waarin de macht door de grondwet is beperkt',6]]});
thema({id:'verkiezingen',dom:'D',naam:'Verkiezingen en partijen',ic:'🗳️',van:5,tot:12,kd:'po 21A · vo 20A · ML D2, D3',
  kern:['Bij verkiezingen kiezen burgers hun vertegenwoordigers. Vanaf 18 jaar mag je stemmen als je de Nederlandse nationaliteit hebt.','Stemmen is vrij en geheim: niemand mag zien of bepalen wat je stemt.','Een politieke partij is een groep mensen met dezelfde ideeën over hoe het land bestuurd moet worden.','Na de Tweede Kamerverkiezingen vormen partijen samen een coalitie. Partijen die niet meedoen, vormen de oppositie.'],
  begrippen:[['kiesrecht','het recht om te stemmen (actief) en gekozen te worden (passief)',5],['politieke partij','groep mensen met dezelfde ideeën die mee wil besturen',5],['verkiezingsprogramma','plan van een partij met wat ze wil bereiken',5],['lijsttrekker','de nummer één van de kandidatenlijst van een partij',5],['stembureau','plek waar je je stem uitbrengt',5],['coalitie','partijen die samen een meerderheid vormen en samen regeren',6],['oppositie','partijen die niet in de coalitie zitten en de regering kritisch volgen',6],['formatie','de periode na de verkiezingen waarin een nieuw kabinet wordt gevormd',6],['zetel','een plek in de Kamer of de raad',5],['evenredige vertegenwoordiging','een partij krijgt ongeveer evenveel zetels als ze procent stemmen kreeg',7],['kiesdrempel','het aantal stemmen dat een partij minstens nodig heeft voor één zetel',9],['ideologie','logisch geheel van ideeën over hoe de samenleving eruit moet zien',8],['links en rechts','indeling van partijen naar hoeveel de overheid moet doen voor gelijkheid tegenover hoeveel vrijheid de markt krijgt',8],['progressief en conservatief','vernieuwing willen tegenover vasthouden aan wat er is',8],['opkomst','het percentage kiesgerechtigden dat echt gaat stemmen',7]]});
thema({id:'europa',dom:'D',naam:'Europa en de wereld',ic:'🇪🇺',van:6,tot:12,kd:'vo 19A · ML C3, E3',
  kern:['Nederland is lid van de Europese Unie (EU). De lidstaten werken samen en maken samen regels.','Burgers van de EU kiezen elke vijf jaar het Europees Parlement.','De Verenigde Naties (VN) zijn een organisatie van bijna alle landen van de wereld, voor vrede en mensenrechten.','EU-burgers mogen vrij reizen, wonen en werken in andere EU-landen.'],
  begrippen:[['Europese Unie','samenwerkingsverband van 27 landen in ons werelddeel',6],['lidstaat','land dat lid is van de Europese Unie',6],['Europees Parlement','door EU-burgers gekozen volksvertegenwoordiging die meebeslist over EU-wetten',6],['Europese Commissie','het dagelijks bestuur van de EU dat wetsvoorstellen maakt',7],['Raad van de Europese Unie','ministers van de lidstaten die samen met het parlement beslissen',9],['euro','de munt die in veel EU-landen wordt gebruikt',6],['Verenigde Naties','wereldorganisatie voor vrede, veiligheid en mensenrechten',6],['NAVO','militair bondgenootschap van landen in Europa en Noord-Amerika',7],['soevereiniteit','het recht van een staat om zelf te beslissen',9],['vrij verkeer','EU-burgers, goederen, diensten en geld mogen zonder controle over de grenzen',7]]});
thema({id:'invloed',dom:'D',naam:'Invloed uitoefenen',ic:'📣',van:6,tot:12,kd:'po 21A · vo 20A · ML D2, D4',
  kern:['Burgers hebben meer invloed dan alleen stemmen: ze kunnen inspreken, een petitie starten, demonstreren of lid worden van een partij.','Belangengroepen en actiegroepen komen op voor een bepaalde groep of een bepaald doel.','Media kunnen een onderwerp op de politieke agenda zetten.','Macht is het vermogen om anderen iets te laten doen. Gezag is macht die als terecht wordt aanvaard.'],
  begrippen:[['petitie','verzoek aan een bestuur, ondertekend door veel mensen',6],['demonstratie','groep mensen die in het openbaar laat zien wat ze vinden',6],['inspreken','in een vergadering van de raad je mening geven over een besluit',6],['belangengroep','organisatie die opkomt voor wat een bepaald deel van de bevolking wil',7],['actiegroep','groep die met acties iets wil bereiken of tegenhouden',7],['lobby','proberen politici te overtuigen, vaak achter de schermen',9],['burgerinitiatief','voorstel van inwoners dat de Kamer moet bespreken als genoeg mensen tekenen',9],['referendum','volksraadpleging: burgers stemmen over één voorstel',8],['macht','het vermogen om het gedrag van anderen te beïnvloeden',8],['gezag','macht die mensen als terecht aanvaarden',9],['agendavorming','het proces waardoor een probleem aandacht krijgt van de politiek',10],['pressiegroep','groep die druk uitoefent op de politiek',10]]});

// ---------------- Rechtsstaat (R) ----------------
thema({id:'regels',dom:'R',naam:'Regels en wetten',ic:'📏',van:1,tot:6,kd:'po 20A, 21B',
  kern:['Regels zorgen ervoor dat mensen fijn en veilig samen kunnen leven.','Thuis en op school zijn er afspraken. In het land zijn er wetten die voor iedereen gelden.','Wie een wet overtreedt, kan een straf krijgen, zoals een boete.','De politie let erop dat mensen zich aan de wet houden.'],
  begrippen:[['regel','wat in een groep wel en niet mag',2],['wet','regel die voor iedereen in het land geldt',3],['straf','gevolg voor iemand die een regel of wet overtreedt',2],['boete','geldbedrag dat je moet betalen als straf',3],['overtreding','het niet houden aan een regel of lichte wet',4],['misdrijf','ernstige strafbare daad, zoals diefstal of geweld',5],['politie','zorgt voor veiligheid en dat mensen zich aan de wet houden',2],['leerplicht','kinderen moeten naar school, van 5 tot 16 jaar',4],['afspraak','iets wat mensen samen hebben besloten',2],['huisregel','regel die alleen in een bepaald gebouw of huis geldt',3]]});
thema({id:'grondrechten',dom:'R',naam:'Grondwet en grondrechten',ic:'📜',van:4,tot:12,kd:'po 20A · vo 19A · ML B1',
  kern:['De Grondwet is de belangrijkste wet van Nederland. Alle andere wetten moeten ermee kloppen.','Grondrechten beschermen burgers, ook tegen de overheid: zoals vrijheid van meningsuiting en godsdienst.','Artikel 1: iedereen die in Nederland is, wordt in gelijke gevallen gelijk behandeld. Discriminatie is verboden.','Klassieke grondrechten zijn vrijheden. Sociale grondrechten zijn zorgplichten van de overheid, zoals onderwijs en werkgelegenheid.'],
  begrippen:[['Grondwet','de belangrijkste wet van Nederland met de grondrechten en de regels voor het bestuur',4],['grondrecht','basisrecht van iedereen dat in de Grondwet staat',4],['vrijheid van meningsuiting','je mag zeggen en schrijven wat je denkt, binnen de wet',4],['vrijheid van godsdienst','je mag zelf kiezen wat je gelooft, of niet gelooft',4],['gelijkheidsbeginsel','dezelfde gevallen worden op dezelfde manier behandeld (artikel 1)',5],['discriminatieverbod','het verbod om mensen ongelijk te behandelen om wie ze zijn',4],['klassiek grondrecht','vrijheidsrecht dat burgers beschermt tegen de overheid',7],['sociaal grondrecht','plicht van de overheid om voor burgers te zorgen, zoals onderwijs en zorg',7],['vrijheid van onderwijs','je mag een school stichten op grond van een geloof of visie',6],['recht op privacy','je persoonlijke leven en gegevens worden beschermd',5],['vrijheid van vereniging','je mag een club, partij of vakbond oprichten of lid worden',6],['vrijheid van vergadering en betoging','je mag samenkomen en demonstreren',6],['briefgeheim','niemand mag zomaar jouw post of berichten lezen',6],['Grondwetswijziging','verandering van de belangrijkste wet van het land; daarvoor zijn twee lezingen nodig',9]]});
thema({id:'mensenrechten',dom:'R',naam:'Kinder- en mensenrechten',ic:'🧒',van:1,tot:12,kd:'po 20A · vo 19A · ML B1, B3',
  kern:['Kinderrechten staan in het Kinderrechtenverdrag van de Verenigde Naties (1989). Nederland doet sinds 1995 mee.','Elk kind heeft recht op onderwijs, zorg, bescherming, spelen en een eigen mening.','Mensenrechten gelden voor alle mensen. Ze staan in de Universele Verklaring van de Rechten van de Mens (1948).','In Europa beschermt het Europees Verdrag voor de Rechten van de Mens (EVRM) burgers. Je kunt naar het Europees Hof in Straatsburg.'],
  begrippen:[['kinderrecht','recht dat elk kind heeft, zoals onderwijs en bescherming',2],['mensenrecht','recht dat elk mens heeft, waar ook ter wereld',4],['Kinderrechtenverdrag','afspraken van de Verenigde Naties over wat elk kind tot 18 jaar mag en krijgt',4],['Kinderombudsman','komt op voor jongeren onder de 18 en onderzoekt klachten over hoe zij behandeld worden',5],['UVRM','Universele Verklaring van de Rechten van de Mens uit 1948',6],['EVRM','Europees Verdrag voor de Rechten van de Mens',7],['Europees Hof voor de Rechten van de Mens','gerecht in Straatsburg waar je kunt klagen als een land je basisvrijheden schendt',7],['verdrag','afspraak tussen landen die op papier is vastgelegd',5],['Amnesty International','organisatie die opkomt voor mensen van wie de mensenrechten worden geschonden',6],['universeel','geldt voor iedereen, overal',6]]});
thema({id:'machten',dom:'R',naam:'Scheiding der machten',ic:'⚖️',van:6,tot:12,kd:'vo 20A · ML B1, D2',
  kern:['In een rechtsstaat is de macht verdeeld over drie machten, zodat niemand alle macht heeft (trias politica, bedacht door Montesquieu).','De wetgevende macht maakt de wetten: regering en Staten-Generaal samen.','De uitvoerende macht voert de wetten uit en bestuurt: de regering.','De rechterlijke macht spreekt recht: onafhankelijke rechters.'],
  begrippen:[['trias politica','verdeling van de macht in wetgevende, uitvoerende en rechterlijke macht',6],['wetgevende macht','maakt de wetten: regering en parlement samen',6],['uitvoerende macht','voert de wetten uit: de regering met de ministeries',6],['rechterlijke macht','beoordeelt of wetten zijn overtreden en spreekt recht',6],['Montesquieu','Franse denker die de verdeling van de macht in drie delen bedacht (1748)',7],['rechtsstaat','staat waarin de overheid zich ook aan de wet moet houden en burgers beschermd zijn tegen willekeur',6],['legaliteitsbeginsel','de overheid mag alleen optreden als een wet dat toestaat',8],['willekeur','zomaar beslissen, zonder regels of goede reden',7],['dictatuur','staat waarin één persoon of groep alle macht heeft',6],['machtsmisbruik','macht gebruiken voor iets wat niet mag of niet eerlijk is',7],['checks and balances','de machten controleren elkaar en houden elkaar in evenwicht',9]]});
thema({id:'recht',dom:'R',naam:'Politie en rechtspraak',ic:'👩‍⚖️',van:5,tot:12,kd:'vo 20A · ML B2, E2',
  kern:['De politie spoort verdachten op. De officier van justitie (Openbaar Ministerie) beslist of iemand voor de rechter moet komen.','Een verdachte is onschuldig tot de rechter anders beslist. Hij heeft recht op een advocaat.','Rechters zijn onafhankelijk: de regering mag hen niet vertellen wat ze moeten beslissen.','Jongeren van 12 tot 18 jaar vallen onder het jeugdstrafrecht. Bij lichte overtredingen kan een Halt-straf volgen.'],
  begrippen:[['verdachte','iemand van wie men denkt dat hij een strafbaar feit heeft gepleegd',5],['officier van justitie','vervolgt verdachten namens het Openbaar Ministerie en eist een straf',5],['advocaat','juridisch helper die opkomt voor de verdachte of een partij',5],['rechter','beslist of iemand schuldig is en welke straf hij krijgt',5],['rechtbank','gebouw en instantie waar rechters zaken behandelen',5],['Halt','alternatieve straf voor jongeren bij lichte vergrijpen',5],['taakstraf','straf waarbij je onbetaald werk doet of een cursus volgt',5],['jeugdstrafrecht','strafrecht voor jongeren van 12 tot 18 jaar',5],['hoger beroep','een zaak nog een keer laten beoordelen door het gerechtshof',7],['Hoge Raad','de hoogste rechter van Nederland',7],['onschuldpresumptie','een verdachte geldt als niet schuldig tot het tegendeel is bewezen',7],['strafrecht','recht over misdrijven en straffen, de staat vervolgt',7],['civiel recht','regels voor ruzies tussen burgers of bedrijven, zoals over een koop of schade',8],['bestuursrecht','recht over ruzies tussen burgers en de overheid',9],['resocialisatie','een veroordeelde helpen om weer gewoon mee te doen in de samenleving',9],['vergelding','straffen als terechte reactie op wat iemand heeft gedaan',9],['rechtsbescherming','burgers worden beschermd tegen de overheid en tegen elkaar',10],['rechtshandhaving','de overheid zorgt dat de wet wordt nageleefd',10]]});

// ---------------- Waarden en dilemma's (W) ----------------
thema({id:'basiswaarden',dom:'W',naam:'Vrijheid, gelijkwaardigheid en solidariteit',ic:'🤝',van:1,tot:12,kd:'po 20A · vo 19A · ML B1 (eindterm 6–7)',
  kern:['De democratische rechtsstaat rust op drie basiswaarden: vrijheid, gelijkwaardigheid en solidariteit.','Vrijheid: je mag zelf keuzes maken, zolang je anderen niet schaadt.','Gelijkwaardigheid: iedereen is evenveel waard en wordt gelijk behandeld.','Solidariteit: we zorgen voor elkaar, ook voor mensen die het moeilijk hebben.'],
  begrippen:[['vrijheid','zelf kunnen kiezen wat je denkt, zegt en doet, zonder anderen te schaden',2],['gelijkwaardigheid','iedereen is evenveel waard',2],['solidariteit','opkomen voor en zorgen voor elkaar',3],['basiswaarde','belangrijk uitgangspunt waarop de samenleving rust',5],['respect','een ander serieus nemen, ook als je het niet met hem eens bent',2],['tolerantie','andere meningen en levenswijzen verdragen, ook als je ze niet deelt',5],['verantwoordelijkheid','zorgen voor iets of iemand en de gevolgen van je keuzes dragen',4],['rechtvaardigheid','dat mensen krijgen wat eerlijk is',5],['gelijke behandeling','in dezelfde situatie krijgt iedereen dezelfde kansen en regels',4]]});
thema({id:'normen',dom:'W',naam:'Normen en waarden',ic:'🧭',van:1,tot:9,kd:'po 19A, 20A · ML C2',
  kern:['Waarden zijn dingen die je belangrijk vindt, zoals eerlijkheid of vriendschap.','Normen zijn regels voor gedrag die uit waarden voortkomen. Bijvoorbeeld: je spreekt de waarheid (uit de waarde eerlijkheid).','Normen kunnen per groep, land en tijd verschillen.','Je leert normen en waarden van je ouders, school, vrienden en media. Dat heet socialisatie.'],
  begrippen:[['waarde','iets wat je heel belangrijk vindt, zoals eerlijkheid',2],['norm','regel voor hoe je je hoort te gedragen',3],['beleefdheid','vriendelijk en netjes omgaan met anderen',2],['eerlijkheid','de waarheid vertellen en niet valsspelen',2],['socialisatie','het aanleren van normen, waarden en gewoonten van de groep waarin je opgroeit',7],['socialisator','persoon of groep van wie je normen en waarden leert, zoals ouders of vrienden',8],['cultuur','alles wat een groep mensen aanleert en deelt: taal, normen, waarden, gewoonten',6],['subcultuur','groep binnen een samenleving met eigen gewoonten en normen',8],['sociale controle','mensen letten op elkaar en spreken elkaar aan op gedrag',7],['sanctie','beloning of straf voor gedrag',8]]});
thema({id:'dialoog',dom:'W',naam:'Praten, luisteren en conflicten',ic:'💬',van:1,tot:8,kd:'po 19A, 20A, 21A · vo 18A, 19A',
  kern:['Bij een goed gesprek luister je echt naar elkaar en laat je de ander uitpraten.','Je mag het oneens zijn, maar je blijft respectvol: je valt de mening aan, niet de persoon.','Bij een ruzie kun je samen een oplossing zoeken. Soms helpt een bemiddelaar, zoals een mediator.','Een dialoog is een gesprek om elkaar te begrijpen. Een discussie is een gesprek om te overtuigen.'],
  begrippen:[['luisteren','echt aandacht hebben voor wat de ander zegt',2],['ik-boodschap','vertellen wat jij voelt, zonder de ander te beschuldigen',3],['conflict','ruzie of botsing van belangen of meningen',3],['bemiddelaar','iemand die helpt een ruzie op te lossen, zonder partij te kiezen',4],['mediator','getrainde bemiddelaar die helpt bij een conflict',5],['dialoog','gesprek om elkaar beter te begrijpen',5],['discussie','gesprek waarin je met argumenten probeert te overtuigen',4],['standpunt','wat je vindt over een onderwerp',4],['oordeel uitstellen','eerst luisteren en begrijpen, pas daarna een mening vormen',6],['perspectief','de manier waarop iemand vanuit zijn eigen situatie naar iets kijkt',6]]});
thema({id:'dilemma',dom:'W',naam:'Dilemma\'s en botsende waarden',ic:'🔀',van:5,tot:12,kd:'po 20A · vo 19A · ML B1, E (rechtvaardigheid)',
  kern:['Een dilemma is een keuze tussen twee dingen die allebei belangrijk zijn.','Basiswaarden kunnen botsen. Vrijheid van meningsuiting kan botsen met het verbod op discriminatie.','Grondrechten zijn niet onbeperkt: soms beperkt de wet ze om anderen te beschermen.','Bij een ethische afweging kijk je naar de gevolgen, naar regels en plichten en naar wat een goed mens zou doen.'],
  begrippen:[['dilemma','lastige keuze tussen twee dingen die allebei belangrijk zijn',5],['afweging','voor- en nadelen naast elkaar zetten om te kiezen',5],['belang','wat goed is voor iemand of een groep',5],['algemeen belang','wat goed is voor de hele samenleving',6],['eigenbelang','wat goed is voor jezelf',6],['ethiek','nadenken over wat goed en slecht handelen is',7],['moreel','te maken met goed en kwaad',7],['botsende grondrechten','twee basisrechten uit de Grondwet die in een situatie tegen elkaar ingaan',7],['gevolgenethiek','een keuze is goed als die het meeste geluk oplevert voor de meeste mensen',10],['plichtethiek','een keuze is goed als je je aan de regel houdt, wat er ook van komt',10],['deugdethiek','handelen zoals een goed en wijs mens zou doen',10]]});

// ---------------- Samenleven en diversiteit (S) ----------------
thema({id:'identiteit',dom:'S',naam:'Identiteit en groepen',ic:'🪞',van:1,tot:9,kd:'po 20B · vo 19B · ML C2',
  kern:['Je identiteit is wie je bent: je karakter, wat je belangrijk vindt en bij welke groepen je hoort.','Iedereen hoort bij meerdere groepen tegelijk: gezin, klas, club, geloof, land.','Je identiteit verandert als je ouder wordt en nieuwe dingen meemaakt.','Groepsdruk is de druk om je te gedragen zoals de groep wil.'],
  begrippen:[['identiteit','wie je bent en hoe je jezelf ziet',2],['groep','mensen die iets met elkaar delen of samen iets doen',2],['groepsdruk','druk van de groep om mee te doen',4],['rolmodel','iemand naar wie je opkijkt en die je na wilt doen',4],['rol','gedrag dat bij een positie hoort, zoals leerling, zus of keeper',5],['rolpatroon','verwachting over hoe iemand zich gedraagt, bijvoorbeeld als jongen of meisje',7],['zelfbeeld','hoe je zelf over jezelf denkt',5],['wij-zij-denken','de eigen groep beter vinden en de andere groep als vreemd zien',7],['referentiekader','alles wat je hebt meegemaakt en geleerd en waarmee je naar de wereld kijkt',8],['sociale cohesie','de mate waarin mensen in een samenleving met elkaar verbonden zijn',9]]});
thema({id:'diversiteit',dom:'S',naam:'Verschillen tussen mensen',ic:'🌈',van:1,tot:12,kd:'po 20B · vo 19B · ML E (pluriforme samenleving), C3',
  kern:['Nederland is een diverse samenleving: mensen verschillen in afkomst, geloof, levensovertuiging, politieke mening, geslacht, handicap en seksuele gerichtheid.','Verschillen maken de samenleving rijker, maar kunnen ook botsen.','Iedereen heeft recht op gelijke behandeling, hoe verschillend ook.','Een pluriforme samenleving is een samenleving met veel verschillende groepen en culturen naast elkaar.'],
  begrippen:[['diversiteit','verscheidenheid: er zijn veel verschillende mensen',2],['afkomst','uit welk land of welke familie je komt',2],['handicap','beperking in lichaam of geest waardoor sommige dingen lastiger gaan',3],['seksuele gerichtheid','op wie je verliefd wordt of tot wie je je aangetrokken voelt',5],['levensovertuiging','overtuiging over het leven, met of zonder geloof',4],['politieke gezindheid','wat iemand vindt over hoe het land bestuurd moet worden',6],['pluriforme samenleving','land met veel verschillende groepen, meningen en culturen',7],['multiculturele samenleving','land waarin mensen met verschillende achtergronden en gewoonten samen wonen',6],['inclusie','iedereen hoort erbij en kan meedoen',6],['sociale ongelijkheid','verschillen in kansen, geld, kennis of netwerk tussen groepen',9],['emancipatie','een achtergestelde groep krijgt gelijke rechten en kansen',7],['minderheid','kleinere groep in een samenleving, bijvoorbeeld door afkomst of geloof',6]]});
thema({id:'levensbeschouwing',dom:'S',naam:'Geloof en levensbeschouwing',ic:'🕊️',van:4,tot:12,kd:'po 20B · vo 19B (godsdienst en levensovertuiging)',
  kern:['In Nederland leven mensen met verschillende godsdiensten en levensovertuigingen, en veel mensen zonder geloof.','De grote wereldgodsdiensten zijn onder meer het christendom, de islam, het jodendom, het hindoeïsme en het boeddhisme.','Humanisten geloven niet in een god, maar vinden dat mensen samen verantwoordelijk zijn voor een goed leven.','Kerk en staat zijn gescheiden: de overheid kiest geen geloof en het geloof bestuurt het land niet.'],
  begrippen:[['christendom','godsdienst die Jezus volgt; het heilige boek is de Bijbel',4],['islam','godsdienst die de profeet Mohammed volgt; het heilige boek is de Koran',4],['jodendom','godsdienst van het joodse volk; het heilige boek is de Tenach (Thora)',4],['hindoeïsme','godsdienst uit India met veel goden en het geloof in reïncarnatie',4],['boeddhisme','levensbeschouwing uit India, gericht op innerlijke rust en minder lijden',4],['humanisme','levensovertuiging zonder god, met de mens en zijn verantwoordelijkheid centraal',5],['kerk','gebedshuis van christenen',4],['moskee','gebedshuis van moslims',4],['synagoge','gebedshuis van joden',4],['mandir','tempel van hindoes',5],['scheiding van kerk en staat','de overheid en godsdiensten bemoeien zich niet met elkaars zaken',6],['atheïst','iemand die niet gelooft dat er een god bestaat',6],['secularisatie','godsdienst wordt minder belangrijk in de samenleving',8]]});
thema({id:'discriminatie',dom:'S',naam:'Vooroordelen en discriminatie',ic:'🚫',van:4,tot:12,kd:'po 20B · vo 19B · ML E2, C2',
  kern:['Een vooroordeel is een mening over iemand die je hebt voordat je hem kent.','Een stereotype is een vast beeld over een hele groep, alsof iedereen in die groep hetzelfde is.','Discriminatie is mensen ongelijk behandelen om wie ze zijn, zoals afkomst, geloof of geslacht. Dat is verboden.','Bij uitsluiting hoort iemand er niet bij. Je kunt discriminatie melden bij een antidiscriminatievoorziening of de politie.'],
  begrippen:[['vooroordeel','mening over iemand voordat je hem echt kent',4],['stereotype','vast beeld over een hele groep mensen',5],['discriminatie','mensen ongelijk behandelen om wie ze zijn',4],['uitsluiting','iemand bewust buiten de groep houden',4],['pesten','iemand steeds opnieuw pijn doen, uitlachen of buitensluiten',4],['racisme','mensen minder waard vinden of anders behandelen vanwege afkomst of huidskleur',5],['antisemitisme','haat of discriminatie tegen joden',6],['moslimdiscriminatie','mensen ongelijk behandelen omdat ze islamitisch zijn',7],['homofobie','angst voor of afkeer van homoseksuele mensen',6],['generaliseren','iets wat voor een paar mensen geldt, op een hele groep plakken',6],['zondebok','groep of persoon die onterecht de schuld krijgt van problemen',7],['College voor de Rechten van de Mens','beoordeelt of er sprake is van verboden onderscheid',9]]});
thema({id:'migratie',dom:'S',naam:'Migratie en samenleven',ic:'🧳',van:6,tot:12,kd:'vo 19B · ML E1, E3 (pluriforme samenleving)',
  kern:['Migratie is verhuizen naar een ander land. Mensen migreren om werk, studie, liefde of familie, of omdat ze moeten vluchten.','Een vluchteling is iemand die vlucht voor oorlog of vervolging. Een asielzoeker vraagt bescherming aan in een ander land.','Na 1945 kwamen er onder meer mensen uit Indonesië, Suriname en de Antillen, en arbeidsmigranten uit Turkije en Marokko.','Integratie betekent meedoen in de samenleving: de taal leren, werk of school, en contact met anderen.'],
  begrippen:[['migratie','verhuizen van het ene land naar het andere',6],['immigrant','iemand die een land binnenkomt om er te gaan wonen',6],['emigrant','iemand die zijn land verlaat om ergens anders te gaan wonen',6],['vluchteling','iemand die zijn land ontvlucht voor oorlog of vervolging',6],['asielzoeker','iemand die in een ander land bescherming vraagt als vluchteling',6],['arbeidsmigrant','iemand die naar een ander land gaat om er te werken',6],['gezinshereniging','familie laten overkomen naar het land waar je woont',7],['integratie','meedoen in de samenleving met behoud van eigen achtergrond',6],['inburgering','de taal en de samenleving leren kennen; in Nederland een verplichte cursus en examen',7],['assimilatie','helemaal opgaan in de nieuwe cultuur en de eigen cultuur loslaten',8],['segregatie','groepen leven gescheiden van elkaar, bijvoorbeeld in wijken of scholen',9],['Vluchtelingenverdrag','VN-afspraak uit 1951 over wie bescherming krijgt als hij in zijn land vervolgd wordt',9]]});

// ---------------- Meedoen en geld (M) ----------------
thema({id:'meedoen',dom:'M',naam:'Bijdragen aan de samenleving',ic:'🙋',van:1,tot:9,kd:'po 21B · vo 20B',
  kern:['Iedereen heeft taken en rollen: als leerling, kind, vriend, buurtbewoner of vrijwilliger.','Bij rechten horen plichten. Je hebt recht op onderwijs, maar ook leerplicht.','Vrijwilligers doen onbetaald werk voor anderen, zoals bij de voedselbank of de sportclub.','Maatschappelijke organisaties, zoals goede doelen en verenigingen, zetten zich in voor een betere samenleving.'],
  begrippen:[['vrijwilliger','iemand die onbetaald werk doet voor anderen',2],['vereniging','club van mensen met hetzelfde doel of dezelfde hobby',3],['goed doel','organisatie die geld en hulp inzamelt voor anderen',2],['plicht','iets wat je moet doen',2],['recht','iets waar je aanspraak op kunt maken',2],['buurt','de mensen en straten om je huis heen',2],['mantelzorg','onbetaald zorgen voor een ziek familielid of iemand in je omgeving',5],['voedselbank','organisatie die gratis eten geeft aan mensen met weinig geld',4],['maatschappelijke stage','een periode waarin je als leerling vrijwilligerswerk doet',7],['maatschappelijk middenveld','organisaties tussen overheid en burger, zoals verenigingen, vakbonden en goede doelen',9],['burgerschap','meedoen en bijdragen aan de democratische samenleving',5]]});
thema({id:'duurzaam',dom:'M',naam:'Duurzaamheid en de wereld',ic:'🌱',van:4,tot:12,kd:'po 21B · vo 20B (duurzaamheidsvraagstukken)',
  kern:['Duurzaam leven betekent zo leven dat mensen later ook nog goed kunnen leven op aarde.','Duurzaamheidsvraagstukken gaan bijvoorbeeld over klimaat, energie, biodiversiteit, voeding en afval.','Bij zulke vraagstukken botsen belangen: van mensen nu en later, hier en elders.','Je kunt zelf bijdragen, bijvoorbeeld door minder te verspillen en te recyclen, en door mee te praten.'],
  begrippen:[['duurzaam','zo gemaakt of gebruikt dat het lang meegaat en de aarde niet uitput',4],['recyclen','afval opnieuw gebruiken als grondstof',4],['klimaatverandering','de aarde warmt op en het weer wordt extremer, vooral door broeikasgassen',5],['broeikasgas','gas zoals CO2 dat warmte vasthoudt in de atmosfeer',6],['biodiversiteit','de verscheidenheid aan planten en dieren',6],['fossiele brandstof','olie, gas of steenkool uit de grond, die je verbrandt voor energie',5],['duurzame energie','stroom of warmte die niet opraakt, zoals uit zon en wind',5],['ecologische voetafdruk','hoeveel ruimte en grondstoffen jouw manier van leven gebruikt',6],['Klimaatakkoord van Parijs','afspraak van bijna alle landen (2015) om de opwarming van de aarde te beperken',7],['eerlijke handel','kopen en verkopen waarbij de makers een redelijke prijs krijgen',6],['duurzame ontwikkelingsdoelen','17 doelen van de Verenigde Naties voor een betere wereld in 2030',8],['circulaire economie','manier van produceren zonder afval: grondstoffen worden steeds opnieuw gebruikt',8]]});
thema({id:'geld',dom:'M',naam:'Omgaan met geld',ic:'💶',van:1,tot:9,kd:'po 21B · financiële vaardigheden (Wijzer in geldzaken) · ML D/E',
  kern:['Je kunt geld maar één keer uitgeven. Maak een plan: wat komt erin (inkomsten) en wat gaat eruit (uitgaven)?','Sparen is geld bewaren voor later. Lenen kost geld: je betaalt rente terug.','Reclame en aanbiedingen proberen je iets te laten kopen dat je misschien niet nodig hebt.','Pas op met achteraf betalen en abonnementen: kleine bedragen kunnen samen een schuld worden.'],
  begrippen:[['inkomsten','het geld dat je krijgt, zoals zakgeld of loon',2],['uitgaven','het geld dat je uitgeeft',2],['sparen','geld bewaren voor later',2],['budget','het bedrag dat je voor iets kunt uitgeven',4],['lenen','geld krijgen dat je later terug moet betalen',3],['rente','extra geld dat je betaalt als je leent, of krijgt als je spaart',4],['schuld','geld dat je nog moet terugbetalen',3],['pinnen','betalen met je bankpas',3],['abonnement','vaste betaling elke maand of elk jaar voor een dienst',4],['impulsaankoop','iets kopen zonder erover na te denken',5],['bruto loon','wat je verdient voordat er belasting en premies af gaan',6],['netto loon','wat je na aftrek van belasting echt op je rekening krijgt',6],['achteraf betalen','nu iets kopen en het geld pas later overmaken; een vorm van lenen',6],['phishing','oplichting via een nepbericht of nepsite om je bankgegevens te stelen',6],['geldezel','iemand die zijn bankrekening uitleent aan criminelen; dat is strafbaar',7],['BKR-registratie','lijst bij een bureau met je leningen en achterstanden',8]]});
thema({id:'verzorgingsstaat',dom:'M',naam:'Werk, belasting en verzorgingsstaat',ic:'🏥',van:6,tot:12,kd:'vo 20B · ML D (verzorgingsstaat, havo/vwo), E3',
  kern:['Burgers betalen belasting. Daarmee betaalt de overheid onder meer scholen, wegen, politie en zorg.','Nederland is een verzorgingsstaat: de overheid zorgt voor bestaanszekerheid, bijvoorbeeld bij ziekte, werkloosheid en ouderdom.','Er zijn volksverzekeringen (voor iedereen, zoals de AOW) en werknemersverzekeringen (voor werknemers, zoals de WW).','Over de verzorgingsstaat verschillen partijen van mening: hoeveel moet de overheid doen en hoeveel de burger zelf?'],
  begrippen:[['belasting','verplichte betaling aan de overheid voor gemeenschappelijke voorzieningen',6],['btw','belasting die je betaalt bij het kopen van spullen en diensten',6],['inkomstenbelasting','belasting over het geld dat je verdient',6],['verzorgingsstaat','staat waarin de overheid zorgt voor de bestaanszekerheid van burgers',7],['AOW','pensioen van de overheid voor iedereen vanaf ongeveer 67 jaar',6],['WW','uitkering voor werknemers die hun baan zijn kwijtgeraakt',7],['bijstand','uitkering voor wie geen ander inkomen heeft (Participatiewet)',7],['kinderbijslag','geld van de overheid voor ouders, voor de kosten van hun zoon of dochter',6],['toeslag','bijdrage van de overheid voor bijvoorbeeld huur of zorg',7],['zorgverzekering','verplichte verzekering vanaf 18 jaar voor de kosten van zorg',6],['minimumloon','het laagste loon dat een werkgever mag betalen',6],['vakbond','organisatie die opkomt voor de belangen van werknemers',7],['cao','afspraken tussen werkgevers en vakbonden over loon en werktijden',8],['volksverzekering','verzekering voor alle inwoners, zoals de AOW',9],['werknemersverzekering','regeling voor mensen in loondienst, zoals de WW en de WIA',9],['bestaanszekerheid','genoeg inkomen hebben om van te leven',9],['participatiesamenleving','iedereen wordt gevraagd zelf verantwoordelijkheid te nemen en mee te doen',10],['herverdeling','geld van rijk naar arm verschuiven via belastingen en uitkeringen',10]]});

// ---------------- Nieuws en media (N) ----------------
thema({id:'nieuws',dom:'N',naam:'Nieuws, feit en mening',ic:'📰',van:4,tot:12,kd:'po 19A, digitale geletterdheid 22B · vo 21B · ML C3, D3',
  kern:['Een feit kun je controleren. Een mening is wat iemand vindt.','Goed nieuws is betrouwbaar: de journalist checkt bronnen en laat meerdere kanten zien.','Persvrijheid hoort bij een democratie: journalisten mogen schrijven wat ze willen zonder dat de overheid dat vooraf controleert.','Media kiezen welk nieuws ze brengen en hoe. Dat heet selectie en framing.'],
  begrippen:[['feit','iets wat waar is en wat je kunt controleren',4],['mening','wat iemand vindt',4],['bron','waar informatie vandaan komt',4],['journalist','iemand die nieuws verzamelt, checkt en brengt',4],['persvrijheid','journalisten mogen vrij berichten zonder censuur',5],['censuur','controle of verbod op wat er gepubliceerd mag worden',6],['objectief','zonder eigen mening, alle kanten laten zien',6],['subjectief','gekleurd door een eigen mening',6],['framing','een onderwerp in een bepaalde richting brengen door woordkeuze of beeld',8],['nieuwswaarde','hoe belangrijk of interessant een gebeurtenis is voor de krant of het journaal',7],['publieke omroep','zender die met belastinggeld programma\'s maakt voor iedereen',7],['hoor en wederhoor','een journalist laat beide partijen aan het woord',7],['medialogica','media kiezen wat spannend, nieuw en goed in beeld te brengen is',10]]});
thema({id:'online',dom:'N',naam:'Online veilig en respectvol',ic:'🔒',van:1,tot:12,kd:'po 19A, 24A, 24B · vo 18A, 23A, 23B',
  kern:['Wat je online zet, blijft vaak bestaan. Denk na voordat je iets deelt, ook over anderen.','Persoonsgegevens zijn gegevens over jou, zoals je adres. Deel ze niet zomaar.','Gebruik sterke wachtwoorden en deel ze met niemand.','Online pesten is ook pesten. Vertel het aan een volwassene als je iets naars ziet of meemaakt.'],
  begrippen:[['privacy','het recht dat je persoonlijke dingen van jou blijven',2],['wachtwoord','geheim woord waarmee je je account beschermt',2],['account','eigen plek op een website of app waarmee je inlogt',2],['delen','iets online zetten of doorsturen zodat anderen het zien',2],['persoonsgegevens','gegevens die over jou gaan, zoals naam, adres en foto',4],['cyberpesten','pesten via internet, apps of sociale media',4],['online-identiteit','het beeld dat anderen van jou krijgen op internet',6],['digitale voetafdruk','alle sporen die je online achterlaat',6],['tweestapsverificatie','extra controle bij inloggen, bijvoorbeeld met een code op je telefoon',7],['AVG','Europese privacywet die je persoonsgegevens beschermt',7],['sexting','het versturen van seksueel getinte berichten of beelden',7],['sextortion','afpersing met naaktbeelden; dat is strafbaar',9],['malware','schadelijke software, zoals een virus',7],['schermtijd','hoeveel uur je per dag naar een telefoon, tablet of tv kijkt',4]]});
thema({id:'beinvloeding',dom:'N',naam:'Reclame en algoritmes',ic:'🎯',van:4,tot:12,kd:'digitale geletterdheid po 22B, 24B, 24C · vo 21B, 23C · ML C3, D3',
  kern:['Reclame wil je iets laten kopen. Influencers moeten laten zien wanneer ze betaald worden (#ad, #reclame).','Sociale media verdienen geld aan jouw aandacht en je gegevens.','Een algoritme kiest welke berichten je te zien krijgt, op basis van wat je eerder bekeek.','Daardoor kun je in een filterbubbel komen: je ziet vooral wat je al vindt.'],
  begrippen:[['reclame','boodschap die je wil overhalen iets te kopen of te doen',4],['influencer','iemand met veel volgers die anderen beïnvloedt',4],['sponsoring','geld of spullen geven in ruil voor reclame',5],['algoritme','reeks stappen waarmee een computer iets beslist, zoals welke video je ziet',5],['filterbubbel','je ziet online vooral informatie die past bij wat je al denkt',6],['echokamer','groep online waarin iedereen hetzelfde denkt en elkaar gelijk geeft',7],['verdienmodel','de manier waarop een bedrijf aan zijn inkomsten komt',7],['cookies','bestandjes waarmee websites bijhouden wat je doet',6],['doelgroep','de groep mensen voor wie een boodschap bedoeld is',5],['kunstmatige intelligentie','computers die taken doen waarvoor normaal menselijk denken nodig is',6],['propaganda','eenzijdige informatie om mensen een bepaalde mening op te dringen',7],['techbedrijf','groot bedrijf dat digitale diensten maakt, zoals sociale media en zoekmachines',8]]});
thema({id:'desinfo',dom:'N',naam:'Nepnieuws en betrouwbaarheid',ic:'🔎',van:5,tot:12,kd:'digitale geletterdheid po 22B · vo 21B · ML C3, D3, E2',
  kern:['Nepnieuws is onjuist nieuws dat eruitziet als echt nieuws.','Desinformatie wordt expres verspreid om mensen te misleiden. Misinformatie is onjuist, maar niet expres.','Check: wie is de maker, wat is de bron, staat het ook op andere betrouwbare sites, en hoe oud is het?','Met AI kun je nepfoto\'s en nepvideo\'s maken (deepfakes). Wees daarom kritisch op beelden.'],
  begrippen:[['nepnieuws','onjuist nieuws dat eruitziet als echt nieuws',5],['clickbait','pakkende kop om je te laten klikken',5],['desinformatie','onjuiste informatie die expres wordt verspreid om te misleiden',6],['misinformatie','onjuiste informatie die zonder kwade bedoeling wordt gedeeld',7],['deepfake','nepvideo of nepfoto gemaakt met kunstmatige intelligentie',6],['factchecker','iemand die nagaat of beweringen kloppen',6],['complottheorie','verklaring dat een geheime groep achter gebeurtenissen zit, zonder bewijs',7],['betrouwbaarheid','hoeveel je op een bron kunt vertrouwen',5],['satire','grappige overdrijving om ergens kritiek op te geven',6],['omgekeerd zoeken op afbeelding','een foto in een zoekmachine stoppen om te zien waar hij echt vandaan komt',6],['bot','nepaccount dat automatisch berichten plaatst',8],['trol','iemand die online expres ruzie of verwarring zaait',8]]});

// ===== Domein Democratie (D): vragen per thema =====
// Regel: niveau | vraag | goed antwoord | fout | fout | fout | uitleg
vragen('inspraak',`
2 | Wie mag stemmen als de klas iets kiest? | Ieder kind in de klas | Alleen de oudste kinderen | Alleen de kinderen van de juf | Alleen wie het hardst roept | Bij een stemming in de klas telt de stem van ieder kind even zwaar.
2 | Hoeveel stemmen heeft elk kind bij een stemming in de klas? | Eén stem | Twee stemmen | Zoveel als hij wil | Geen stem | Iedereen heeft één stem. Zo is het eerlijk.
2 | Je steekt je vinger op om te stemmen. Waarom tellen we de vingers? | Om te zien wat de meeste kinderen willen | Om te zien wie de langste arm heeft | Om de les te rekken | Om te zien wie er ziek is | Door te tellen zie je welke keuze de meeste stemmen krijgt.
3 | Bij een geheime stemming schrijf je je keuze op een briefje. Waarom is dat handig? | Niemand ziet wat jij kiest, dus je kiest echt zelf | Dan weet de juf meteen wie wat heeft gekozen | Dan wint altijd de juf | Dan mag je twee keer stemmen als je wilt | Bij een geheime stemming kan niemand je onder druk zetten.
3 | Wat doet een vertegenwoordiger in de leerlingenraad? | Hij vertelt wat de klas vindt | Hij beslist alles alleen voor zichzelf | Hij deelt straf uit | Hij maakt het huiswerk | Een vertegenwoordiger praat mee namens de hele klas.
2 | De klas mag kiezen: buitenspelen of een film kijken. Hoe beslis je dat eerlijk? | Iedereen stemt en de meeste stemmen winnen | De juf kiest wat zij zelf het leukst vindt | Wie het hardst roept, mag kiezen | De kinderen die vooraan zitten kiezen | Bij stemmen telt ieders stem even zwaar. De keuze met de meeste stemmen wint. Zo beslis je eerlijk met z'n allen.
2 | In de klas stemmen 18 kinderen voor voetbal en 9 voor trefbal. Wat wint er? | Voetbal | Trefbal | Allebei evenveel | Niemand, want het is niet gelijk § Veel kinderen denken dat het precies gelijk moet zijn, maar de meeste stemmen winnen. § meerderheid | 18 is meer dan 9. De meerderheid koos voetbal, dus voetbal wint.
2 | Wat is een meerderheid? | Meer dan de helft van de stemmen | Precies de helft van de stemmen § Bij precies de helft is er nog geen meerderheid. Je hebt meer dan de helft nodig. § meerderheid | De stem van de leraar § De leraar heeft één stem. Een meerderheid is de grootste groep stemmen. § begrip | De kleinste groep § De kleinste groep is juist de minderheid. § begrip | Een meerderheid is de grootste groep: meer dan de helft. Bij stemmen beslist meestal de meerderheid.
2 | Wat doe je als jouw keuze niet wint bij een stemming in de klas? | Je accepteert de uitslag, ook al ben je het er niet mee eens | Je stopt met meedoen, want het heeft toch geen zin | Je laat de stemming opnieuw doen tot jouw keuze wint | Je doet gewoon wat jij zelf het leukst vindt | In een democratie aanvaard je de uitslag. De volgende keer kun je opnieuw je mening geven en proberen anderen te overtuigen.
2 | Wat is een leerlingenraad? | Leerlingen die namens alle leerlingen meepraten over de school | Ouders die samen het schoolreisje en de feesten regelen § Dat doet een ouderraad of feestcommissie. In een leerlingenraad zitten leerlingen. § begrip | Leraren die samen de rapporten van alle leerlingen maken § Rapporten maken leraren, maar dat is geen leerlingenraad. § begrip | Een club van leerlingen die alleen sport § Een sportclub is geen raad. Een leerlingenraad praat mee over de school. § begrip | In de leerlingenraad zitten leerlingen die gekozen zijn door de andere leerlingen. Ze praten mee over de school, bijvoorbeeld over het schoolplein.
2 | Waarom is het goed dat iedereen in de klas zijn mening mag geven? | Dan wordt er beter nagedacht en voelt iedereen zich gehoord | Dan duurt het lang en hoeft niemand nog echt te werken | Dan krijgt iedereen altijd zijn eigen zin, wat er ook gebeurt § Iedereen mag meepraten, maar dat betekent niet dat iedereen altijd zijn zin krijgt. § meerderheid | Dan hoeft de juf zelf niets meer uit te leggen of te beslissen | Als iedereen meepraat, hoor je meer ideeën. En als je gehoord wordt, kun je een besluit beter accepteren, ook als je het er niet mee eens bent.
3 | Sem wil naar de dierentuin, Aya naar het zwembad. Ze spreken af: 's ochtends dierentuin, 's middags zwembad. Hoe heet zo'n oplossing? | Een compromis | Een meerderheid | Een ruzie | Een regel | Bij een compromis geeft iedereen een beetje toe. Zo krijgen allebei een deel van wat ze wilden.
3 | Wat is een argument? | Een reden waarom je iets vindt | Een ruzie met schreeuwen § Schreeuwen is geen argument. Een argument is een reden voor je mening. § begrip | Een stem bij de verkiezingen § Een stem is je keuze. Een argument is de reden waarom je iets vindt. § begrip | Een regel van de school § Een schoolregel is een afspraak, geen reden voor je mening. § begrip | Met een argument leg je uit waarom je iets vindt. Bijvoorbeeld: 'We moeten een bankje op het plein, want dan kunnen kinderen uitrusten.'
3 | In de klassenraad wordt gepraat over het nieuwe schoolplein. Wat is een goede manier om mee te praten? | Je mening geven en luisteren naar de ideeën van anderen | Steeds je eigen idee herhalen tot de rest het goed vindt | Iedereen onderbreken die een ander idee heeft | Niets zeggen en na afloop boos worden | Meepraten betekent: je eigen mening geven én luisteren naar anderen. Dan kom je samen tot een goed besluit.
3 | De klas kiest twee kinderen voor de leerlingenraad. Waarom stemmen ze? | Zodat de klas zelf kiest wie hen vertegenwoordigt | Omdat de directeur dat leuk vindt | Zodat de slimste kinderen gekozen worden § Bij stemmen kiest de klas wie haar vertegenwoordigt, niet wie het slimst is. § begrip | Omdat er geen andere manier bestaat | Wie in de leerlingenraad zit, spreekt namens de klas. Daarom kiest de klas zelf wie dat mag doen.
4 | Wat doet een vertegenwoordiger? | Hij spreekt en beslist namens een groep | Hij verkoopt spullen aan de groep | Hij bepaalt alles alleen | Hij let op of iedereen op tijd is | Een vertegenwoordiger spreekt namens anderen, zoals een kind in de leerlingenraad namens de klas of een Kamerlid namens de kiezers.
4 | Wat betekent inspraak? | Je mag je mening geven voordat er een besluit wordt genomen | Je mag zelf het besluit nemen, zonder de anderen § Bij inspraak geef je je mening, maar beslissen anderen. § meerderheid | Je moet doen wat er is besloten, zonder vragen § Bij inspraak wordt juist eerst naar je geluisterd. § begrip | Je mag een besluit later zelf ongedaan maken § Een besluit zelf ongedaan maken is geen inspraak. § begrip | Bij inspraak wordt naar jouw mening gevraagd. Het besluit nemen anderen, maar zij luisteren eerst naar wat jij vindt.
4 | De klas stemt over een uitje. 14 kinderen kiezen het museum, 13 de bioscoop. Wat is eerlijk om met de 13 kinderen te doen? | Hun mening serieus nemen, bijvoorbeeld de volgende keer | Hen uitleggen dat de meeste stemmen altijd gelijk hebben | Ze voortaan niet meer laten meestemmen over uitjes | Ze zelf naar de bioscoop laten gaan zonder de klas | In een democratie beslist de meerderheid, maar de minderheid telt ook mee. Je houdt rekening met elkaar.
4 | Waarom stemmen mensen soms geheim? | Zodat niemand onder druk wordt gezet en iedereen vrij kan kiezen | Omdat stemmen eigenlijk niet mag in Nederland, dus stiekem moet | Zodat de uitslag veel sneller bekend is na de stemming | Omdat niemand mag weten wie er gewonnen heeft § De uitslag is wel openbaar. Alleen wat jij stemde blijft geheim. § begrip | Bij een geheime stemming kan niemand zien wat je kiest. Zo kun je kiezen wat je echt vindt, zonder dat anderen boos worden.
4 | Op school wordt afgesproken dat de leerlingenraad meebeslist over het geld voor het schoolplein. Wat leren leerlingen daarvan? | Hoe je samen beslist en verantwoordelijkheid neemt | Hoe je zelf geld verdient voor een schoolplein | Dat volwassenen op school nooit iets beslissen | Dat je altijd je zin krijgt als je het vraagt | De school is een oefenplaats voor democratie. Door mee te beslissen leer je hoe het in het echt werkt.
4 | Wat is het verschil tussen meepraten en meebeslissen? | Bij meepraten geef je je mening, bij meebeslissen stem je mee over het besluit | Bij meepraten stem je mee, bij meebeslissen geef je alleen je mening § Het is andersom: meebeslissen is meestemmen. § begrip | Meepraten doe je op school, meebeslissen alleen in de gemeente § Meepraten en meebeslissen kan op school én in de gemeente. § begrip | Er is geen verschil: allebei betekenen dat je mag stemmen § Meepraten is je mening geven; dat is nog geen stem. § begrip | Meepraten (inspraak) betekent dat er naar je geluisterd wordt. Meebeslissen betekent dat jouw stem ook meetelt bij het besluit.
5 | In een gemeente is een kinderraad. Wat doet die? | Kinderen geven de gemeente advies over zaken die kinderen aangaan | Kinderen maken samen met de ministers de wetten van Nederland | Kinderen kiezen in de raad wie de nieuwe burgemeester wordt | Kinderen bepalen hoeveel belasting iedereen betaalt | Sommige gemeenten hebben een kinderraad of kindergemeenteraad. Kinderen geven daar advies, bijvoorbeeld over speelplekken.
5 | Je bent het niet eens met een besluit van de leerlingenraad. Wat is een democratische manier om dat te laten weten? | Met argumenten je mening geven aan de leerlingenraad | De spullen van de leerlingenraad kapotmaken | Iedereen overhalen om niet meer naar school te gaan | Stil zijn en het nooit meer zeggen | In een democratie mag je het oneens zijn. Je laat het weten met argumenten, op een respectvolle manier.
5 | Waarom is het belangrijk om ook naar de minderheid te luisteren? | Ook zij horen bij de groep en hebben soms goede argumenten | Omdat de minderheid altijd gelijk heeft | Omdat je anders moet betalen | Dat is niet belangrijk, de meerderheid beslist toch | Democratie is meer dan de meerderheid laten winnen. Je beschermt ook de rechten en ideeën van de minderheid.
6 | Een klas moet kiezen tussen drie plannen. Plan A krijgt 12 stemmen, plan B 10 en plan C 8. Heeft plan A een meerderheid? | Nee, 12 is minder dan de helft van 30 | Ja, want A heeft de meeste stemmen | Ja, want 12 is meer dan 8 | Nee, want B en A zijn bijna gelijk | Er zijn 30 stemmen. Een meerderheid is meer dan de helft: 16 of meer. Plan A heeft de meeste stemmen, maar geen meerderheid.
6 | Wat is het voordeel van een compromis boven een besluit waarbij de meerderheid alles krijgt? | Meer mensen kunnen het besluit steunen | Het besluit is dan altijd sneller genomen § Een compromis kost vaak juist méér tijd, door het overleg. § begrip | Niemand hoeft meer te stemmen § Ook bij een compromis wordt vaak nog gestemd. § begrip | De minderheid krijgt dan alles § Bij een compromis geeft iedereen iets toe; niemand krijgt alles. § meerderheid | Bij een compromis geven beide kanten iets toe. Daardoor steunen meer mensen het besluit: er is meer draagvlak.
`);

vragen('bestuur',`
4 | Wie zorgt voor de speeltuin in jouw straat? | De gemeente | De koning | Het waterschap § Het waterschap zorgt voor dijken en schoon water, niet voor speeltuinen. § lagen | De Europese Unie § De EU maakt afspraken tussen landen. Een speeltuin regelt de gemeente. § lagen | De gemeente zorgt voor zaken dichtbij huis, zoals speeltuinen, straten, parken en het ophalen van afval.
4 | Waar haal je een paspoort of identiteitskaart? | Bij de gemeente | Bij de provincie | Bij de politie | Bij het waterschap | Paspoorten en identiteitskaarten haal je bij de gemeente, meestal op het gemeentehuis.
4 | Wie is de baas van de politie in de gemeente als het gaat om de openbare orde? | De burgemeester | De wethouder van sport | De commissaris van de Koning | De dijkgraaf | De burgemeester is verantwoordelijk voor de openbare orde en veiligheid in de gemeente.
4 | Wie zorgt ervoor dat de dijken sterk genoeg zijn? | Het waterschap | De gemeenteraad | De school | De Tweede Kamer | Het waterschap zorgt voor dijken, de waterstand en schoon water. Het waterschap is een van de oudste bestuursvormen van Nederland.
4 | Hoeveel provincies heeft Nederland? | 12 | 10 | 15 | 7 | Nederland heeft twaalf provincies. Flevoland is de jongste: die bestaat sinds 1986.
4 | Hoe wordt de gemeenteraad gekozen? | De inwoners van de gemeente stemmen | De burgemeester wijst de raad aan | De koning kiest de raadsleden | De leden worden geloot | Om de vier jaar zijn er gemeenteraadsverkiezingen. De inwoners kiezen dan de gemeenteraad.
4 | Wat doet een wethouder? | Hij bestuurt een deel van de gemeente, zoals onderwijs of verkeer | Hij spreekt recht als rechter bij ruzies tussen inwoners | Hij maakt samen met de minister de wetten voor het land | Hij is de baas van alle scholen in de gemeente | Een wethouder is lid van het dagelijks bestuur van de gemeente. Elke wethouder heeft eigen onderwerpen, zoals sport, verkeer of zorg.
4 | Welke taak is van de gemeente? | Afval ophalen | Een leger hebben | Grondwet veranderen | Dijken langs de zee bewaken | Afval ophalen regelt de gemeente. Het leger en de Grondwet horen bij het Rijk, dijken bij het waterschap.
4 | Welke taak hoort bij de provincie? | Natuurgebieden beschermen en wegen tussen steden aanleggen | Paspoorten en rijbewijzen maken voor alle inwoners § Paspoorten en rijbewijzen haal je bij de gemeente, niet bij de provincie. § lagen | De rapporten van alle scholen in de provincie controleren | Rechtspreken bij ruzies tussen buren § Een rechter beslist over ruzies. De provincie bestuurt, maar spreekt geen recht. § machten | De provincie zorgt onder meer voor natuur, ruimtelijke ordening, provinciale wegen en het streekvervoer.
5 | Wie vormen samen het college van burgemeester en wethouders? | De burgemeester en de wethouders | De gemeenteraad en de burgemeester | Alle inwoners van de gemeente | De koning en de ministers | Het college van B en W is het dagelijks bestuur van de gemeente. Het voert de besluiten van de gemeenteraad uit.
5 | Hoe wordt een burgemeester in Nederland benoemd? | Door de regering (de Kroon), na een voorstel van de raad | Door de inwoners bij de gemeenteraadsverkiezingen | Door de wethouders, uit hun eigen groep | Door de Tweede Kamer, na een stemming | De burgemeester wordt niet gekozen maar benoemd door de Kroon (de regering), meestal voor zes jaar. De gemeenteraad mag eerst een voorkeur geven.
5 | Hoe heet de gekozen vertegenwoordiging van de provincie? | Provinciale Staten | De Tweede Kamer § De Tweede Kamer hoort bij het Rijk, niet bij de provincie. § lagen | De gemeenteraad § De gemeenteraad hoort bij de gemeente. § lagen | Het college van B en W § Het college van B en W bestuurt de gemeente. § lagen | Provinciale Staten worden om de vier jaar door de inwoners van de provincie gekozen.
5 | Hoe vaak zijn er gewoonlijk gemeenteraadsverkiezingen? | Elke vier jaar | Elk jaar | Elke tien jaar | Alleen als de burgemeester dat wil | De gemeenteraad wordt elke vier jaar gekozen, in heel Nederland op dezelfde dag.
5 | De gemeente wil een nieuwe sporthal bouwen. Wie neemt het besluit? | De gemeenteraad | De koning | Het waterschap | De sportclub | De gemeenteraad is het hoogste orgaan van de gemeente. De raad neemt de belangrijke besluiten; het college voert ze uit.
5 | Welk bestuur gaat over het waterpeil in de sloten? | Het waterschap | De gemeente | De provincie | De Europese Unie | Het waterschap regelt het waterpeil, zuivert afvalwater en onderhoudt de dijken.
6 | Wat doen Gedeputeerde Staten? | Ze vormen het dagelijks bestuur van de provincie | Ze kiezen elke vier jaar de Commissaris van de Koning | Ze zijn de rechters van de provincie bij ruzies | Ze maken de wetten voor heel Nederland | Gedeputeerde Staten zijn het dagelijks bestuur van de provincie, zoals het college van B en W bij de gemeente.
6 | Wie is de voorzitter van Provinciale Staten? | De commissaris van de Koning | De burgemeester van de hoofdstad § De burgemeester is voorzitter van de gemeenteraad, niet van Provinciale Staten. § lagen | De minister-president | De dijkgraaf § De dijkgraaf leidt het waterschap, niet de provincie. § lagen | De commissaris van de Koning is voorzitter van Provinciale Staten en van Gedeputeerde Staten. Hij wordt benoemd door de regering.
6 | Bij de verkiezingen voor Provinciale Staten kiezen inwoners ook indirect de Eerste Kamer. Hoe gaat dat? | De Statenleden kiezen daarna de leden van de Eerste Kamer | De koning kiest de Eerste Kamer na de verkiezingen | De gemeenteraden kiezen samen de Eerste Kamer | De Tweede Kamer kiest de leden van de Eerste Kamer | De leden van Provinciale Staten (en van de kiescolleges) kiezen de Eerste Kamer. Zo heeft de provinciale verkiezing ook landelijk invloed.
6 | Wat is de taak van de gemeenteraad tegenover het college van B en W? | De raad controleert het college | Het college controleert de raad § Het is andersom: de raad controleert het college. § machten | De raad voert alles zelf uit § De raad bestuurt niet zelf; het college voert uit. § machten | De raad benoemt de burgemeester § De burgemeester wordt door de Kroon benoemd, niet door de raad. § begrip | De gemeenteraad stelt de hoofdlijnen vast en controleert of het college zijn werk goed doet.
7 | Welk orgaan van de gemeente kun je het beste vergelijken met de Tweede Kamer? | De gemeenteraad | Het college van B en W | De burgemeester | De ambtenaren | De gemeenteraad is net als de Tweede Kamer gekozen door de burgers, maakt regels en controleert het dagelijks bestuur.
7 | Een wethouder voert een besluit slecht uit. Wat kan de gemeenteraad doen? | Een motie van wantrouwen aannemen, zodat hij moet vertrekken | De wethouder laten vervolgen door de officier van justitie | De burgemeester ontslaan omdat die de wethouder koos | Niets, want wethouders worden door de Kroon benoemd § Wethouders worden door de gemeenteraad gekozen, en de raad kan ze ook wegsturen. § lagen | De gemeenteraad kan het vertrouwen in een wethouder opzeggen. Die moet dan aftreden.
7 | Welke bestuurslaag heeft de meeste taken gekregen in de jeugdzorg en de zorg voor ouderen thuis? | De gemeente | De provincie | Het waterschap | De Europese Unie | Sinds 2015 zijn gemeenten verantwoordelijk voor jeugdzorg, hulp bij werk en ondersteuning thuis. Dat heet decentralisatie.
8 | Hoe wordt het algemeen bestuur van het waterschap gekozen? | Door de inwoners bij waterschapsverkiezingen, plus een deel door boeren en bedrijven | Door de Provinciale Staten, die de leden uit hun eigen raad aanwijzen | Door de minister van Infrastructuur en Waterstaat, op voordracht van de provincie | Door de gemeenteraden van alle gemeenten in het gebied samen | Bij de waterschapsverkiezingen kiezen inwoners het algemeen bestuur. Een paar zetels zijn voor geborgde belangen: landbouw, bedrijven en natuur.
8 | Wat betekent decentralisatie? | Taken van het Rijk worden overgedragen aan gemeenten of provincies | Alle macht gaat van de gemeenten naar de hoofdstad § Dat is centralisatie: macht gaat dan naar het midden. § begrip | Kleine gemeenten worden opgeheven en samengevoegd § Gemeenten samenvoegen heet een herindeling. § begrip | Burgers betalen hun belasting voortaan aan de gemeente § De meeste belasting gaat nog steeds naar het Rijk. § lagen | Bij decentralisatie gaan taken naar een lager bestuur dat dichter bij de burger staat, zoals de gemeente.
9 | Waarom heet het Nederlandse gemeentebestuur sinds 2002 dualistisch? | De raad controleert en stelt kaders, het college bestuurt: de rollen zijn gescheiden | De gemeente heeft sindsdien twee besturen: een voor de stad en een voor de dorpen | Wethouders moeten sindsdien ook lid van de gemeenteraad blijven | De burgemeester wordt sindsdien gekozen door de raad en door de inwoners | Sinds de dualisering zijn wethouders geen raadslid meer. De raad stelt kaders en controleert; het college bestuurt.
9 | Wat is het verschil tussen een gemeentelijke verordening en een wet? | Een verordening maakt de gemeenteraad en geldt alleen in die gemeente | Een verordening geldt in heel Europa en gaat voor de wet § Een verordening geldt alleen in de eigen gemeente. § lagen | Een verordening is strenger dan de Grondwet en de wet § Een verordening mag nooit tegen een wet of de Grondwet ingaan. § lagen | Er is geen verschil: allebei maakt de Tweede Kamer § Een verordening maakt de gemeenteraad, niet de Tweede Kamer. § lagen | Een verordening is een regel van de gemeente, zoals de Algemene Plaatselijke Verordening (APV). Een wet maken regering en parlement en geldt in heel Nederland.
10 | Een gemeente wil windmolens plaatsen; de provincie heeft andere plannen voor dat gebied. Waarom ontstaan zulke conflicten? | Bestuurslagen hebben eigen taken en belangen die elkaar raken | Omdat gemeenten de wetten van de provincie niet kennen | Omdat de provincie geen gekozen bestuur heeft | Omdat het waterschap altijd het laatste woord heeft | Gemeente, provincie en Rijk hebben elk eigen bevoegdheden. Bij ruimte, energie en natuur overlappen die en moeten ze samen een afweging maken.
`);

vragen('rijk',`
5 | Wie is het staatshoofd van Nederland? | De koning | De minister-president | De voorzitter van de Tweede Kamer | De burgemeester van Amsterdam | Nederland is een koninkrijk. De koning is het staatshoofd, maar de ministers zijn verantwoordelijk voor het beleid.
5 | Wie is de leider van het kabinet? | De minister-president | De koning § De koning is staatshoofd, maar de minister-president leidt het kabinet. § machten | De voorzitter van de Eerste Kamer | De commissaris van de Koning | De minister-president (de premier) leidt het kabinet en zit de ministerraad voor.
5 | Hoeveel leden heeft de Tweede Kamer? | 150 | 75 | 100 | 225 | De Tweede Kamer heeft 150 leden. Zij worden om de vier jaar door de kiezers gekozen.
5 | Hoeveel leden heeft de Eerste Kamer? | 75 | 150 | 50 | 12 | De Eerste Kamer heeft 75 leden. Zij worden gekozen door de leden van Provinciale Staten en de kiescolleges.
5 | Wat gebeurt er op Prinsjesdag? | De koning leest de troonrede voor met de plannen van de regering | De koning opent de nieuwe Tweede Kamer na de verkiezingen | De minister-president stelt de nieuwe ministers voor | Het parlement kiest wie de nieuwe minister-president wordt | Op Prinsjesdag, de derde dinsdag van september, leest de koning de troonrede voor. Daarin staan de plannen van de regering voor het komende jaar.
5 | In welke stad zitten de regering en het parlement? | Den Haag | Amsterdam § Amsterdam is de hoofdstad, maar regering en parlement zitten in Den Haag. § begrip | Rotterdam | Utrecht | Amsterdam is de hoofdstad, maar de regering en het parlement zitten in Den Haag, bij het Binnenhof.
5 | Wat doet een minister? | Hij leidt een ministerie, zoals Onderwijs of Defensie | Hij leidt een gemeente, samen met de wethouders | Hij controleert de regering namens de kiezers | Hij beslist als rechter over ruzies tussen mensen | Een minister is verantwoordelijk voor een deel van het beleid en leidt een ministerie.
5 | Wat is de belangrijkste taak van de Tweede Kamer? | Wetten maken en de regering controleren | De ministers benoemen en ontslaan § Ministers worden benoemd door de koning na de formatie. § machten | Rechtspreken als er een wet is overtreden § Rechtspreken doet de rechter, niet de Kamer. § machten | De nieuwe wetten uitvoeren in de gemeenten § Wetten uitvoeren doen de regering en gemeenten. § machten | De Tweede Kamer maakt samen met de regering de wetten en controleert of de regering haar werk goed doet.
5 | Wie vormen samen het kabinet? | De ministers en staatssecretarissen | De koning en de Tweede Kamer samen | Alle burgemeesters van Nederland | De Eerste en de Tweede Kamer | Het kabinet bestaat uit alle ministers en staatssecretarissen.
5 | Wie vormen samen de regering? | De koning en de ministers | De ministers en de Tweede Kamer § De Tweede Kamer controleert de regering en hoort er dus niet bij. § machten | De Eerste en Tweede Kamer § De Eerste en Tweede Kamer vormen samen het parlement, niet de regering. § machten | De koning en de rechters | Volgens de Grondwet bestaat de regering uit de koning en de ministers. Het kabinet zijn de ministers en staatssecretarissen.
6 | Hoe heet het Nederlandse parlement? | De Staten-Generaal | Provinciale Staten § Provinciale Staten horen bij de provincie. § lagen | De Raad van State § De Raad van State adviseert, maar is geen parlement. § begrip | De ministerraad § In de ministerraad zitten de ministers, dat is de regering. § machten | Het parlement heet de Staten-Generaal: de Eerste en de Tweede Kamer samen.
6 | Wat is de Miljoenennota? | De begroting: wat de regering volgend jaar wil uitgeven en ontvangen | Een overzicht van alle wetten die er dit jaar bij komen § Een overzicht van wetten is geen begroting. § begrip | De toespraak van de koning op Prinsjesdag § De toespraak van de koning heet de troonrede. § begrip | Het verkiezingsprogramma van de grootste partij § Een verkiezingsprogramma is van een partij, niet van de regering. § begrip | Op Prinsjesdag biedt de minister van Financiën de Miljoenennota aan: de plannen voor de uitgaven en inkomsten van het Rijk.
6 | Waarom heet Nederland een constitutionele monarchie? | Er is een koning, maar zijn macht is beperkt door de Grondwet | De koning maakt alle wetten en kiest de ministers | Er is geen koning, alleen een minister-president | Het volk kiest elke vier jaar een nieuwe koning | In een constitutionele monarchie heeft de koning geen politieke macht van zichzelf. De Grondwet bepaalt wat hij mag.
6 | Wat doet de Eerste Kamer met een wetsvoorstel? | Ze controleert het en stemt er voor of tegen | Ze schrijft het wetsvoorstel § Wetsvoorstellen komen meestal van de regering. De Eerste Kamer controleert en stemt. § machten | Ze voert de wet uit | Ze verandert het voorstel naar eigen wens § De Eerste Kamer mag een voorstel niet veranderen, alleen aannemen of verwerpen. § machten | De Eerste Kamer kijkt of een wet goed in elkaar zit en uitvoerbaar is. Ze kan het voorstel alleen aannemen of verwerpen.
6 | Een minister doet iets wat de Tweede Kamer helemaal niet goed vindt. Wat kan de Kamer doen? | Een motie van wantrouwen aannemen, zodat de minister aftreedt | De minister laten arresteren door de politie en laten berechten | De koning vragen de minister een straf of boete te geven | Niets, want ministers zijn de baas van de Kamer | Als een meerderheid van de Kamer het vertrouwen in een minister opzegt, moet die aftreden. Zo controleert de Kamer de regering.
6 | Wie ondertekent wetten, naast de verantwoordelijke minister? | De koning | De voorzitter van de rechtbank | De burgemeester | De voorzitter van de Eerste Kamer | Een wet wordt ondertekend door de koning en de verantwoordelijke minister. Daarna wordt hij gepubliceerd.
7 | Wat betekent ministeriële verantwoordelijkheid? | Ministers zijn verantwoordelijk voor wat de regering en de koning doen | De koning is verantwoordelijk voor wat de ministers doen § Andersom: de koning is onschendbaar, de minister verantwoordelijk. § machten | Ministers hoeven aan de Kamer niets uit te leggen § Ministers moeten juist alles uitleggen aan de Kamer. § machten | Ministers zijn verantwoordelijk voor de uitspraken van rechters § Rechters zijn onafhankelijk; ministers gaan niet over hun uitspraken. § machten | De koning is onschendbaar. De ministers zijn verantwoordelijk en moeten zich tegenover het parlement verantwoorden.
7 | Wat is een amendement? | Een voorstel van Kamerleden om een wetsvoorstel te veranderen | Een verzoek van de Kamer aan de regering om iets te doen § Dat is een motie. Met een amendement verandert de Kamer het wetsvoorstel zelf. § begrip | Een stemming waarmee de Kamer een minister wegstuurt | Een vraag van een Kamerlid die de minister schriftelijk beantwoordt | Met het recht van amendement kan de Tweede Kamer een wetsvoorstel wijzigen. De Eerste Kamer heeft dat recht niet.
7 | Wat is een motie? | Een uitspraak van de Kamer waarin ze de regering iets vraagt | Een voorstel van een Kamerlid om een wetsvoorstel te wijzigen § Een wetsvoorstel wijzigen doe je met een amendement. § begrip | Een wetsvoorstel dat een Kamerlid zelf indient § Een eigen wetsvoorstel heet een initiatiefwet. § begrip | Een vraag van een Kamerlid tijdens het vragenuur § Een vraag in het vragenuur is geen uitspraak van de Kamer. § begrip | Met een motie geeft de Kamer haar mening of verzoekt ze de regering iets te doen. Een aangenomen motie is een sterk signaal.
7 | Welk orgaan geeft de regering advies over nieuwe wetsvoorstellen? | De Raad van State | De Hoge Raad | Het Europees Parlement | De Algemene Rekenkamer | De Raad van State geeft advies over elk wetsvoorstel voordat het naar de Tweede Kamer gaat.
7 | Wat is de juiste volgorde bij het maken van een wet? | Ministerie schrijft voorstel, Raad van State adviseert, Tweede Kamer stemt, Eerste Kamer stemt | Eerste Kamer stemt, Raad van State adviseert, Tweede Kamer stemt, koning schrijft § De Raad van State adviseert vóór de Kamers stemmen. § machten | Koning schrijft, Tweede Kamer leest, rechter beslist § De koning schrijft geen wetten en de rechter stemt niet. § machten | Tweede Kamer stemt, ministerie schrijft, Eerste Kamer adviseert § Eerst schrijft het ministerie, en de Eerste Kamer adviseert niet. § machten | Een wetsvoorstel wordt meestal op een ministerie geschreven. Na advies van de Raad van State stemmen eerst de Tweede en dan de Eerste Kamer. Daarna tekenen de koning en de minister.
8 | Wat is het recht van interpellatie? | Een Kamerlid mag een minister op korte termijn in een debat ter verantwoording roepen | Een Kamerlid mag een wetsvoorstel wijzigen voordat erover gestemd wordt | Een Kamerlid mag een onderzoek laten doen met verhoren onder ede § Dat is het recht van enquête. Interpellatie is een debat met de minister. § begrip | Een Kamerlid mag de minister schriftelijke vragen stellen over een kwestie | Met interpellatie dwingt een Kamerlid (met steun van 30 leden) een minister om in een debat uitleg te geven.
8 | Wat is het verschil tussen een minister en een staatssecretaris? | Een staatssecretaris doet een deel van het werk van een minister | Een staatssecretaris is altijd lid van de ministerraad en stemt daar mee § Een staatssecretaris zit niet in de ministerraad. § begrip | Een staatssecretaris wordt rechtstreeks door de Tweede Kamer gekozen § Staatssecretarissen worden benoemd, niet gekozen door de Kamer. § begrip | Een staatssecretaris leidt een eigen ministerie, net als een minister § Een staatssecretaris werkt op het ministerie van een minister. § begrip | Een staatssecretaris is een bewindspersoon die een deel van het werk van een minister doet. Hij is zelf verantwoordelijk tegenover het parlement.
9 | Wat is het recht van enquête? | Het parlement doet een groot onderzoek en mag getuigen onder ede verhoren | Burgers mogen een referendum over een wet aanvragen § Een referendum is iets anders; de enquête is een onderzoek van het parlement. § begrip | De regering mag het parlement ontbinden en verkiezingen uitschrijven § Ontbinden en verkiezingen uitschrijven is geen enquête. § begrip | Een rechter mag een minister in de rechtszaal verhoren § Bij een enquête verhoort het parlement, niet de rechter. § machten | Met een parlementaire enquête onderzoekt de Kamer een zaak grondig, bijvoorbeeld de toeslagenaffaire. Getuigen moeten verschijnen en de waarheid spreken.
9 | Wat betekent het budgetrecht van het parlement? | De regering mag alleen geld uitgeven als het parlement de begroting goedkeurt | Het parlement bepaalt zelf hoeveel belasting elke burger betaalt § De belasting per burger staat in wetten, niet in het budgetrecht. § begrip | Het parlement verdeelt zelf al het geld zonder de regering § De regering maakt de begroting; het parlement keurt goed. § machten | De regering hoeft geen begroting te maken als de Kamer akkoord is § De regering moet altijd een begroting maken. § machten | Het budgetrecht is een van de belangrijkste rechten van het parlement: zonder goedgekeurde begroting geen uitgaven.
9 | Wie controleert of de regering het geld rechtmatig en doelmatig heeft uitgegeven? | De Algemene Rekenkamer | De Raad van State § De Raad van State adviseert over wetten. De Rekenkamer controleert de uitgaven. § begrip | De Hoge Raad | De Nationale ombudsman | De Algemene Rekenkamer onderzoekt of het Rijk het geld goed besteedt en rapporteert daarover aan het parlement.
10 | Nederland heeft een parlementair stelsel. Wat is daarvan een kenmerk? | De regering moet het vertrouwen hebben van het parlement | De president wordt rechtstreeks gekozen en heeft veel macht | Het parlement kan de regering niet wegsturen | De koning bepaalt het beleid | In een parlementair stelsel is de regering afhankelijk van het vertrouwen van het parlement. In een presidentieel stelsel, zoals in de Verenigde Staten, wordt de president los van het parlement gekozen.
10 | Waarom kan een Grondwetswijziging niet snel worden doorgevoerd? | Er zijn twee lezingen nodig met verkiezingen ertussen, en dan tweederdemeerderheid | De koning moet een wijziging eerst laten goedkeuren in een referendum | Alleen de Hoge Raad kan de Grondwet wijzigen, en dat gebeurt zelden | De Grondwet kan nooit veranderd worden, alleen worden uitgelegd | Een Grondwetswijziging wordt twee keer behandeld. Na de eerste lezing komen er verkiezingen; in de tweede lezing is een tweederdemeerderheid nodig. Zo blijft de Grondwet stabiel.
10 | Wat is het verschil tussen dualisme en monisme in de Tweede Kamer? | Bij dualisme houden coalitiefracties meer afstand tot het kabinet en controleren ze kritischer | Bij dualisme steunen de coalitiefracties het kabinet zonder kritische vragen § Dat past bij monisme, niet bij dualisme. § begrip | Bij monisme heeft de oppositie meer macht dan de coalitiepartijen § Bij monisme werken coalitie en kabinet juist nauw samen. § begrip | Bij monisme vormen Tweede en Eerste Kamer samen één parlement § Monisme gaat niet over de twee Kamers samen. § begrip | Bij monisme worden belangrijke besluiten vooraf afgesproken tussen kabinet en coalitiefracties. Bij dualisme controleert de hele Kamer zelfstandig. In de praktijk zit het er vaak tussenin.
`);

vragen('verkiezingen',`
5 | Vanaf welke leeftijd mag je in Nederland stemmen voor de Tweede Kamer? | 18 jaar | 16 jaar § Veel mensen denken dat 16 jaar genoeg is, maar in Nederland stem je vanaf 18. § begrip | 21 jaar | 12 jaar | Vanaf 18 jaar heb je kiesrecht, als je de Nederlandse nationaliteit hebt.
5 | Wat is een politieke partij? | Een groep mensen met dezelfde ideeën die mee wil besturen | Een groep ministers die samen de regering vormt § Ministers samen vormen de regering, geen partij. § begrip | Een club die mensen helpt om te gaan stemmen § Een partij doet zelf mee aan verkiezingen. § begrip | Een groep ambtenaren die de wetten uitvoert § Ambtenaren voeren uit; een partij wil meebesturen. § machten | Een politieke partij doet mee aan verkiezingen om haar ideeën in het bestuur uit te voeren.
5 | Waarom is stemmen geheim? | Zodat niemand je kan dwingen of straffen om wat je stemt | Omdat stemmen eigenlijk niet mag | Zodat de partijen niet weten dat er verkiezingen zijn | Zodat je later kunt zeggen dat je iets anders stemde | Stemmen is vrij en geheim. Dan kan iedereen kiezen wat hij echt vindt.
5 | Wat is een lijsttrekker? | De nummer één op de kandidatenlijst van een partij | De persoon die na de verkiezingen de stemmen telt § Stemmen tellen doet het stembureau. § begrip | De burgemeester die de verkiezingen organiseert § De burgemeester organiseert verkiezingen, maar is geen lijsttrekker. § begrip | De jongste kandidaat op de lijst van een partij § De lijsttrekker staat bovenaan, niet onderaan. § begrip | De lijsttrekker staat bovenaan de lijst en is het gezicht van de partij in de campagne.
5 | Waar staan de plannen van een partij in? | In het verkiezingsprogramma | In de Grondwet | In de troonrede § In de troonrede staan de plannen van de regering, niet van één partij. § begrip | In het wetboek van strafrecht | In het verkiezingsprogramma beschrijft een partij wat ze wil bereiken als ze gekozen wordt.
5 | Hoe vaak zijn er normaal gesproken Tweede Kamerverkiezingen? | Elke vier jaar | Elk jaar | Elke tien jaar | Wanneer de koning dat wil | De Tweede Kamer wordt in principe elke vier jaar gekozen. Als een kabinet eerder valt, kunnen er eerder verkiezingen zijn.
5 | Wat neem je mee naar het stembureau? | Je stempas en een geldig identiteitsbewijs | Je bankpas en je schoolpas met foto | Alleen je stempas, verder heb je niets nodig | Je rijbewijs of je zwemdiploma | Met je stempas en een geldig identiteitsbewijs mag je stemmen. Je kleurt in het stemhokje het vakje van je kandidaat rood.
5 | Wat is een zetel? | Een plek in het parlement of de gemeenteraad | Een stoel in het stemhokje waar je stemt § Een zetel is figuurlijk: een plek in het parlement. § begrip | De stem van één kiezer bij de verkiezingen § Eén stem is geen zetel; daarvoor zijn veel stemmen nodig. § begrip | Een partij die veel leden heeft gekregen § Een zetel is een plek, geen partij. § begrip | Het aantal zetels dat een partij krijgt, is afhankelijk van het aantal stemmen. Elke zetel is een plek voor een volksvertegenwoordiger.
5 | Wat is het verschil tussen actief en passief kiesrecht? | Actief is mogen stemmen, passief is gekozen mogen worden | Actief is stemmen op een sportclub, passief op een partij § Het gaat niet over sportclubs, maar over stemmen en gekozen worden. § begrip | Actief is voor volwassenen, passief voor kinderen § Beide zijn voor volwassenen vanaf 18 jaar. § begrip | Er is geen verschil § Er is wel verschil: stemmen of gekozen worden. § begrip | Met actief kiesrecht mag je stemmen. Met passief kiesrecht mag je je verkiesbaar stellen. Voor beide moet je 18 zijn.
6 | Wat is een coalitie? | Partijen die samen een meerderheid vormen en samen een kabinet vormen | Alle partijen in de Tweede Kamer die tegen de regering zijn § Partijen tegen de regering vormen de oppositie. § begrip | De grootste partij die na de verkiezingen alleen regeert § Eén partij heeft bijna nooit alleen een meerderheid. § meerderheid | Partijen die samen de Eerste Kamer vormen, naast de Tweede § De Eerste Kamer wordt niet door een coalitie gevormd. § begrip | Meestal heeft geen enkele partij een meerderheid. Daarom gaan partijen samenwerken in een coalitie die ten minste 76 van de 150 zetels heeft.
6 | Welke partijen vormen de oppositie? | De partijen die niet in de coalitie zitten | De partijen met de meeste zetels in de Kamer | De partijen waaruit de ministers komen | De partijen die alleen in de Eerste Kamer zitten | De oppositie zit niet in de regering. Ze controleert de regering kritisch en komt met eigen voorstellen.
6 | Hoe heet de periode na de verkiezingen waarin partijen onderhandelen over een nieuw kabinet? | De formatie | De campagne § De campagne is vóór de verkiezingen. § begrip | Prinsjesdag § Prinsjesdag is in september, met de troonrede. § begrip | De ministerraad § De ministerraad is het overleg van ministers. § begrip | Tijdens de formatie zoeken partijen een meerderheid en maken ze een coalitieakkoord. Dat kan weken of maanden duren.
6 | Hoeveel zetels heeft een coalitie minstens nodig voor een meerderheid in de Tweede Kamer? | 76 | 75 § De Kamer heeft 150 zetels. De helft is 75, dus voor een meerderheid heb je 76 nodig. § meerderheid | 100 | 150 | De Tweede Kamer heeft 150 zetels. Meer dan de helft is 76 of meer.
6 | Waarom regeert in Nederland bijna nooit één partij alleen? | Geen enkele partij krijgt een meerderheid van de zetels | Omdat de koning het verbiedt dat één partij regeert | Omdat één partij maximaal 50 zetels mag hebben | Omdat grote partijen liever in de oppositie zitten | Doordat er veel partijen zijn en de zetels evenredig verdeeld worden, haalt geen partij alleen 76 zetels. Daarom zijn coalities nodig.
7 | Wat betekent evenredige vertegenwoordiging? | Een partij krijgt ongeveer evenveel procent zetels als procent stemmen | Elke provincie krijgt evenveel zetels, ongeacht het aantal inwoners § Provincies krijgen geen vast aantal zetels in de Tweede Kamer. § begrip | Elke partij die meedoet, krijgt evenveel zetels in de Kamer § Partijen krijgen zetels naar hun aantal stemmen, niet evenveel. § meerderheid | Per district krijgt de partij met de meeste stemmen de zetel § Dat is een districtenstelsel, niet evenredig. § begrip | Nederland heeft evenredige vertegenwoordiging. Met 10% van de stemmen krijg je ongeveer 10% van de zetels: 15 zetels.
7 | Een partij krijgt 20% van de stemmen bij de Tweede Kamerverkiezingen. Ongeveer hoeveel zetels krijgt ze? | 30 | 20 | 15 | 40 | 20% van 150 zetels is 30 zetels. Dat komt door de evenredige vertegenwoordiging.
7 | Wat is de opkomst bij verkiezingen? | Het percentage kiesgerechtigden dat echt gaat stemmen | Het aantal partijen dat aan de verkiezingen meedoet | Het aantal zetels dat de grootste partij krijgt § Opkomst gaat over hoeveel kiezers echt gaan stemmen, niet over de uitslag. § begrip | Het aantal kiezers dat op de lijsttrekker stemt | Hoe hoger de opkomst, hoe beter de gekozen vertegenwoordigers de hele bevolking vertegenwoordigen.
7 | Wat is een voorkeurstem? | Een stem op een kandidaat die niet bovenaan de lijst staat | Een stem die twee keer telt omdat je hem vooraf geeft § Elke stem telt één keer. § begrip | Een stem op de lijsttrekker van de grootste partij § Een stem op de lijsttrekker is geen voorkeurstem. § begrip | Een stem die je per post uitbrengt vanuit het buitenland § Per post stemmen is een andere manier van stemmen. § begrip | Met een voorkeurstem kies je een bepaalde kandidaat. Met genoeg voorkeurstemmen kan iemand lager op de lijst toch gekozen worden.
8 | Wat is een politieke ideologie? | Een logisch geheel van ideeën over hoe de samenleving eruit moet zien | Het programma waarmee een partij één verkiezing ingaat § Een programma is voor één verkiezing; een ideologie is breder. § begrip | Een stemadvies dat een website op basis van stellingen geeft § Een stemadvies is een hulpmiddel, geen ideologie. § begrip | Een wet die regelt hoe politieke partijen werken § Een ideologie is een geheel van ideeën, geen wet. § begrip | Ideologieën zoals liberalisme, socialisme en christendemocratie geven een visie op mens en samenleving. Partijen baseren zich er vaak op.
8 | Welke stroming legt de nadruk op de vrijheid van het individu en een kleine rol voor de overheid in de economie? | Liberalisme | Socialisme | Christendemocratie | Groene politiek | Liberalen vinden de vrijheid van het individu het belangrijkst. De overheid moet zich niet te veel met de economie bemoeien.
8 | Welke stroming legt de nadruk op gelijkheid en een sterke rol van de overheid om verschillen tussen arm en rijk te verkleinen? | Sociaaldemocratie | Liberalisme § Liberalen willen juist een kleine overheid en veel vrijheid voor ieder. § begrip | Conservatisme | Christendemocratie | Sociaaldemocraten willen dat de overheid zorgt voor meer gelijkheid, bijvoorbeeld via belastingen en sociale voorzieningen.
8 | Welke stroming baseert zich op christelijke waarden en gespreide verantwoordelijkheid: gezin, kerk en verenigingen hebben een eigen rol? | Christendemocratie | Liberalisme | Sociaaldemocratie | Conservatisme | Christendemocraten vinden dat niet alleen de overheid of de markt, maar ook de samenleving zelf (gezin, verenigingen) verantwoordelijkheid draagt.
8 | Wat betekent 'economisch links' in de politiek? | De overheid moet meer doen om inkomensverschillen te verkleinen | De overheid moet zich zo min mogelijk met de economie bemoeien § Dat past bij economisch rechts. § begrip | Alle bedrijven moeten groot worden § Links gaat over verschillen verkleinen, niet over grote bedrijven. § begrip | Er moeten minder regels voor het milieu komen § Minder milieuregels is geen kern van economisch links. § begrip | Economisch links: meer overheid en herverdeling. Economisch rechts: meer vrije markt en eigen verantwoordelijkheid. Dat zegt niets over goed of fout.
9 | Wat is een kiesdrempel? | Het minimale aantal stemmen dat een partij nodig heeft voor één zetel | De minimumleeftijd waarop je mag stemmen bij verkiezingen § De leeftijd om te stemmen is geen kiesdrempel. § begrip | Het maximale aantal partijen dat mag meedoen § Er is geen maximum aantal partijen. § begrip | Het aantal handtekeningen dat een nieuwe partij nodig heeft § Handtekeningen zijn nodig om mee te doen, niet om een zetel te halen. § begrip | In Nederland is de kiesdrempel één volle zetel: 1/150 deel van alle geldige stemmen, ongeveer 0,67%.
9 | Een partij wil vooral dat dingen blijven zoals ze zijn en is voorzichtig met grote veranderingen. Hoe noem je die houding? | Conservatief | Progressief § Progressief is juist voor veranderen. Conservatief wil behouden wat er is. § begrip | Revolutionair | Anarchistisch | Conservatief betekent behoudend. Progressief betekent: vernieuwing en verandering zoeken. Beide houdingen zijn legitiem in een democratie.
9 | Waarom zeggen politicologen dat een hoge opkomst goed is voor de democratie? | De gekozen vertegenwoordigers weerspiegelen dan beter de hele bevolking | Er komen dan minder partijen in de Kamer, wat besturen makkelijker maakt | Er hoeft dan geen coalitie te worden gevormd na de verkiezingen | De uitslag is dan sneller bekend, omdat er meer stembureaus zijn | Als sommige groepen veel minder stemmen, worden hun belangen minder vertegenwoordigd. Een hoge opkomst vergroot de legitimiteit.
10 | Wat is het verschil tussen een meerderheidsstelsel en evenredige vertegenwoordiging? | Meerderheidsstelsel: per district wint de kandidaat met de meeste stemmen; evenredig: elke stem telt landelijk | Evenredig: alleen de grootste partij krijgt zetels; meerderheidsstelsel: alle partijen krijgen er evenveel § Bij evenredig krijgen juist ook kleine partijen zetels. § meerderheid | Meerderheidsstelsel: de koning kiest; evenredig: het volk kiest de Kamerleden § In beide stelsels kiest het volk, niet de koning. § begrip | Er is geen verschil, beide stelsels verdelen de zetels naar het aantal stemmen § Een meerderheidsstelsel verdeelt zetels per district. § begrip | In een districtenstelsel (zoals in het Verenigd Koninkrijk) gaan stemmen op verliezende kandidaten verloren. Dat bevoordeelt grote partijen. Nederland kent evenredige vertegenwoordiging.
10 | Wat is het verschil tussen representatie en representativiteit? | Representatie: gekozenen vertegenwoordigen kiezers. Representativiteit: het parlement lijkt op de bevolking | Representatie: het parlement lijkt op de bevolking. Representativiteit: gekozenen vertegenwoordigen kiezers § De begrippen zijn hier omgedraaid. § begrip | Representatie gaat over de koning; representativiteit over de ministers § Beide gaan over de volksvertegenwoordiging. § begrip | Representativiteit betekent dat iedere burger verplicht moet stemmen § In Nederland is stemmen niet verplicht. § begrip | Een parlement kan de kiezers goed vertegenwoordigen, maar toch niet representatief zijn, bijvoorbeeld als er weinig jongeren of praktisch opgeleiden in zitten.
10 | Welke functies van een politieke partij horen bij elkaar? | Ideeën bundelen, kandidaten selecteren en kiezers informeren | Rechtspreken, wetten uitvoeren en belasting innen | Politie aansturen, scholen bouwen en paspoorten maken | Alleen geld inzamelen | Partijen bundelen wensen van burgers tot een programma (articulatie en aggregatie), selecteren kandidaten (rekrutering) en informeren en mobiliseren kiezers.
`);

vragen('europa',`
6 | Hoeveel landen zijn lid van de Europese Unie? | 27 | 12 | 50 | 15 | De Europese Unie heeft 27 lidstaten. Het Verenigd Koninkrijk is in 2020 uit de EU gestapt (de brexit).
6 | Welke munt gebruiken Nederland en veel andere EU-landen? | De euro | De gulden | De dollar | Het pond | Sinds 2002 betaal je in Nederland met de euro. De gulden bestaat niet meer.
6 | Hoe vaak wordt het Europees Parlement gekozen? | Elke vijf jaar | Elke vier jaar | Elk jaar | Elke tien jaar | Burgers van de EU kiezen elke vijf jaar het Europees Parlement.
6 | Wat is een voordeel van de Europese Unie voor Nederlandse burgers? | Je mag vrij reizen, wonen, werken en studeren in andere EU-landen | Je hoeft in een ander EU-land nooit belasting te betalen | Je mag in elk EU-land stemmen voor de regering § Stemmen voor de regering mag je alleen in je eigen land. In de EU wel voor gemeente en Europees Parlement. § lagen | Je krijgt in elk EU-land automatisch een baan | Vrij verkeer van personen is een van de grote voordelen van de EU.
6 | Wat is het doel van de Verenigde Naties? | Vrede en veiligheid in de wereld bevorderen en mensenrechten beschermen | Eén wereldregering vormen die alle landen bestuurt § De VN is geen wereldregering; landen blijven zelf baas. § lagen | De handel tussen Europese landen regelen en de euro beheren § Handel en de euro regelt de EU. § lagen | Wetten maken die in alle landen van de wereld gelden § De VN maakt geen wetten die overal gelden. § lagen | In de Verenigde Naties werken bijna alle landen van de wereld samen voor vrede, veiligheid, ontwikkeling en mensenrechten.
6 | Waarom werken Europese landen samen in de EU? | Samen staan ze sterker in handel, vrede en grote problemen zoals klimaat | Omdat de Verenigde Staten hen dat na de oorlog verplichtten | Omdat ze allemaal dezelfde taal en dezelfde munt hebben | Omdat ze samen één koning hebben die over Europa regeert | De Europese samenwerking begon na de Tweede Wereldoorlog om oorlog te voorkomen en de handel te bevorderen.
6 | Waar zit het Internationaal Gerechtshof van de Verenigde Naties? | In Den Haag | In New York | In Brussel | In Parijs | Den Haag noemt zich de stad van vrede en recht. Daar zitten onder andere het Internationaal Gerechtshof en het Internationaal Strafhof.
6 | Hoe noem je een land dat lid is van de EU? | Een lidstaat | Een provincie | Een kolonie | Een deelstaat § Een deelstaat hoort bij één land, zoals in Duitsland. EU-landen heten lidstaten. § begrip | Elk land van de EU is een lidstaat.
7 | Wat doet de Europese Commissie? | Ze doet voorstellen voor Europese wetten en voert het beleid uit | Ze kiest de leden van het Europees Parlement | Ze spreekt recht in zaken tussen burgers en bedrijven | Ze bepaalt hoeveel belasting gemeenten mogen heffen | De Europese Commissie is het dagelijks bestuur van de EU. Elk land levert één commissaris.
7 | Wat is de NAVO? | Een militair bondgenootschap van landen in Europa en Noord-Amerika | Een handelsorganisatie van landen in Azië en Afrika § De NAVO is militair, niet voor handel. § lagen | Een onderdeel van de Europese Commissie voor defensie § De NAVO is geen onderdeel van de EU. § lagen | Een organisatie van de VN die kinderrechten beschermt § Voor kinderrechten is er UNICEF, een organisatie van de VN. § lagen | In de NAVO beloven landen elkaar te verdedigen als een van hen wordt aangevallen (artikel 5).
7 | Wat betekent vrij verkeer van goederen in de EU? | Producten kunnen zonder invoerrechten over de grenzen binnen de EU | Je mag alles invoeren uit de hele wereld zonder controle § Het geldt binnen de EU, niet voor de hele wereld. § lagen | Iedereen in de EU krijgt dezelfde spullen voor dezelfde prijs § Prijzen kunnen per land verschillen. § begrip | Vrachtwagens mogen overal in de EU even hard rijden § Snelheidsregels zijn per land; vrij verkeer gaat over handel. § begrip | Binnen de interne markt van de EU zijn er geen douanerechten tussen lidstaten.
8 | Wie beslissen er samen over de meeste Europese wetten? | Het Europees Parlement en de Raad van de EU (ministers van de lidstaten) | De Europese Commissie alleen, zonder het Europees Parlement § De Commissie doet voorstellen, maar Parlement en Raad beslissen er samen over. § machten | De Europese Raad van regeringsleiders en het Hof van Justitie | De parlementen van alle lidstaten, ieder voor zich | Bij de gewone wetgevingsprocedure moeten het Europees Parlement en de Raad allebei instemmen met een voorstel van de Commissie.
8 | Een Europese richtlijn moet nog in de Nederlandse wet worden omgezet. Wat is een Europese verordening? | Een Europese regel die direct in alle lidstaten geldt | Een advies van de EU dat landen mogen negeren | Een Nederlandse wet die over Europa gaat | Een uitspraak van het Europees Parlement over een land | Een verordening geldt meteen in alle lidstaten. Een richtlijn geeft een doel; elk land maakt zelf de wet om dat doel te halen.
9 | Wat betekent soevereiniteit? | Het recht van een staat om zelf over zijn eigen zaken te beslissen | Het recht van een land om lid te worden van de Verenigde Naties § Lid worden van de VN is iets anders dan soevereiniteit. § begrip | Het recht van een koning om het land alleen te besturen § Soevereiniteit is van de staat, niet van één koning. § begrip | Het recht van burgers om zelf hun regering af te zetten § Een regering afzetten is geen soevereiniteit. § begrip | Door lid te zijn van de EU geven landen een deel van hun soevereiniteit op: sommige beslissingen nemen ze samen.
9 | Wat is een gevolg van het EU-lidmaatschap voor de politieke rechten van een Nederlandse burger? | Hij stemt voor het Europees Parlement, en in een ander EU-land voor de gemeenteraad daar | Hij mag stemmen voor de regering van elk EU-land waar hij woont § Je stemt niet voor de regering van een ander land. § lagen | Hij verliest zijn stemrecht in Nederland als hij in een ander EU-land woont § Je stemrecht voor de Tweede Kamer blijft bestaan. § lagen | Hij mag alleen nog stemmen voor de Europese Commissie in Brussel § De Europese Commissie wordt niet direct gekozen. § lagen | EU-burgers hebben Europees kiesrecht en mogen bij lokale verkiezingen stemmen in het EU-land waar ze wonen.
10 | Waarom kan Europese samenwerking leiden tot discussie over identiteit? | Sommigen vinden dat beslissingen te ver weg vallen en de eigen cultuur minder ruimte krijgt | Omdat de EU alle lidstaten verplicht om voortaan dezelfde taal te spreken | Omdat de EU de nationale feestdagen van alle lidstaten zelf vastlegt | Omdat alle lidstaten de euro moeten invoeren, ook als ze dat niet willen | Voorstanders wijzen op samenwerking en welvaart, tegenstanders op verlies van zeggenschap en nationale identiteit. Dit is een terugkerend politiek debat.
10 | Welke drie organisaties worden in het examenprogramma genoemd bij internationale verhoudingen? | EU, NAVO en VN | EU, FIFA en IOC | NAVO, OPEC en IMF | VN, WHO en UEFA | De EU (Europese samenwerking), de NAVO (veiligheid) en de VN (vrede en mensenrechten) zijn de belangrijkste internationale organisaties voor Nederland.
`);

vragen('invloed',`
6 | De gemeente wil het speelveld bij jou in de buurt bebouwen. Hoe kun je als burger invloed uitoefenen? | Inspreken bij de gemeenteraad of een petitie starten | Het speelveld 's nachts afsluiten met hekken | De bouwvakkers vragen om weg te gaan | Niets, want alleen gekozen mensen hebben invloed | Burgers kunnen inspreken bij een raadsvergadering, een petitie starten of contact zoeken met raadsleden of de media.
6 | Wat is een petitie? | Een verzoek aan een bestuur, ondertekend door veel mensen | Een voorstel voor een wet, gemaakt door een minister § Een wetsvoorstel komt van een minister of Kamerlid. § begrip | Een uitspraak van de rechter over een ruzie § Een uitspraak over een ruzie doet de rechter. § machten | Een stemming waarbij alle inwoners moeten stemmen § Een stemming voor alle inwoners is een referendum. § begrip | Met een petitie laat je zien dat veel mensen hetzelfde willen. Bestuurders kunnen dat moeilijk negeren.
6 | Wat mag je volgens de Grondwet doen als je het niet eens bent met de regering? | Demonstreren op een vreedzame manier | Geweld gebruiken | Ministers bedreigen | Gebouwen bezetten zonder toestemming | Het recht op vergadering en betoging staat in de Grondwet. De gemeente mag regels stellen, maar demonstreren is een grondrecht.
7 | Wat is een belangengroep? | Een organisatie die opkomt voor een groep, zoals een vakbond of de ANWB | Een politieke partij die met zetels in de Tweede Kamer zit § Een partij doet mee aan verkiezingen; een belangengroep niet. § begrip | Een afdeling van een ministerie die regels uitvoert § Een belangengroep staat los van de overheid. § begrip | Een groep mensen die samen dezelfde hobby uitoefent § Een hobbyclub komt niet op voor belangen bij de politiek. § begrip | Belangengroepen behartigen de belangen van hun leden, zoals werknemers, automobilisten of boeren.
7 | Wat is het verschil tussen een actiegroep en een politieke partij? | Een actiegroep zet zich in voor één onderwerp en doet niet mee aan verkiezingen | Een actiegroep zit altijd in de regering, een politieke partij niet § Een actiegroep zit nooit in de regering. § begrip | Een politieke partij mag niet demonstreren, een actiegroep wel § Ook partijen mogen demonstreren. § vrijheid | Er is geen verschil: beide doen mee aan de verkiezingen § Een actiegroep doet niet mee aan verkiezingen. § begrip | Een actiegroep wil iets bereiken of tegenhouden, vaak rond één onderwerp. Een partij doet mee aan verkiezingen en heeft een breed programma.
7 | Welke manier van invloed uitoefenen hoort NIET bij een democratie? | Een politicus bedreigen | Een brief schrijven aan de krant | Lid worden van een partij | Meedoen aan een demonstratie | Bedreigen en geweld zijn strafbaar en tasten de democratie aan. Vreedzame manieren van invloed zijn juist een kenmerk van democratie.
8 | Wat is een referendum? | Burgers stemmen over één voorstel | Burgers kiezen een nieuwe koning | De Kamer stemt over een minister § Bij een referendum stemmen burgers zelf, niet de Kamer. § begrip | Een rechter beslist over een wet | Bij een referendum beslissen of adviseren burgers over één onderwerp. Nederland heeft op dit moment geen landelijk referendum.
8 | Wat is macht? | Het vermogen om het gedrag van anderen te beïnvloeden | Het recht om te stemmen bij verkiezingen § Stemrecht is een recht, geen macht over anderen. § begrip | Het hebben van veel vrienden en volgers § Veel volgers kan invloed geven, maar dat is niet wat macht is. § online | Een functie in de regering of de Tweede Kamer § Een functie kan macht geven, maar macht is breder. § begrip | Macht kun je hebben door geld, kennis, positie, aantal leden of de dreiging van straf: dat zijn machtsmiddelen.
8 | Waarom hebben media invloed op de politiek? | Ze brengen onderwerpen onder de aandacht, waarna politici erop reageren | Ze maken samen met de regering de wetten die de Kamer goedkeurt | Ze kiezen welke ministers er in het nieuwe kabinet komen | Ze hebben geen invloed: politici lezen alleen hun eigen rapporten | Door berichtgeving kan een probleem op de politieke agenda komen. Politici gebruiken media ook om burgers te bereiken.
9 | Wat is een burgerinitiatief op landelijk niveau? | Een voorstel dat de Kamer moet bespreken als minstens 40.000 mensen tekenen | Een wet die burgers zelf invoeren als genoeg mensen tekenen § Burgers voeren zelf geen wetten in. § machten | Een referendum dat burgers kunnen aanvragen over elke nieuwe wet § Nederland heeft geen referendum over elke wet. § begrip | Een voorstel dat de Kamer bespreekt als 1.000 mensen tekenen § Er zijn 40.000 handtekeningen nodig, niet 1.000. § begrip | Met een burgerinitiatief zet je een onderwerp op de agenda van de Kamer. De Kamer beslist zelf wat ermee gebeurt.
9 | Wat is het verschil tussen macht en gezag? | Gezag is macht die mensen als terecht aanvaarden | Gezag is macht met geweld § Gezag gaat juist om macht die mensen als terecht zien, zonder geweld. § begrip | Macht heb je alleen als je gekozen bent | Er is geen verschil | Een agent heeft gezag omdat mensen aanvaarden dat hij mag optreden. Een overvaller heeft macht, maar geen gezag.
9 | Wat is lobbyen? | Politici en ambtenaren overtuigen van je standpunt, vaak buiten de openbaarheid | Met een grote groep op straat laten zien dat je het ergens niet mee eens bent § Dat is demonstreren. § begrip | Een voorstel met handtekeningen bij de Tweede Kamer indienen § Dat is een burgerinitiatief of petitie. § begrip | Een rechtszaak beginnen tegen de overheid over een besluit § Dat is naar de rechter stappen. § machten | Bedrijven en organisaties lobbyen om hun belangen in beleid terug te zien. Daarover zijn regels nodig, want niet iedereen heeft evenveel toegang.
9 | Welk machtsmiddel gebruikt een vakbond als ze een staking organiseert? | Het werk neerleggen, zodat de werkgever schade lijdt | Een rechtszaak beginnen tegen de werkgever | Een voorstel doen aan de Tweede Kamer | Een advertentie plaatsen in de krant | Staken is een machtsmiddel van werknemers. Het recht op collectieve actie is in Nederland erkend.
10 | Wat is agendavorming? | Het proces waarbij een maatschappelijk probleem een politiek probleem wordt | Het opstellen van de vergaderagenda van de ministerraad § De vergaderagenda maken is iets anders dan agendavorming. § begrip | Het kiezen van de lijsttrekker en de kandidaten van een partij § Kandidaten kiezen hoort bij de partij, niet bij agendavorming. § begrip | Het uitvoeren van een wet door ambtenaren en gemeenten § Uitvoeren komt na de besluitvorming. § begrip | Niet elk probleem komt in de politiek. Media, belangengroepen, burgers en partijen proberen onderwerpen op de agenda te krijgen.
10 | Wat is een nadeel van invloed via lobby voor de democratie? | Groepen met veel geld en contacten kunnen meer invloed krijgen dan andere burgers | Lobby is in Nederland verboden, dus het gebeurt in het geheim § Lobby is in Nederland gewoon toegestaan. Het nadeel is ongelijke invloed. § begrip | Door lobby gaan steeds minder mensen stemmen bij verkiezingen | Lobbyisten worden niet gehoord, dus burgers zijn hun moeite kwijt | Ongelijke toegang tot politici kan leiden tot ongelijke invloed. Daarom pleiten sommigen voor een lobbyregister en meer openheid.
10 | Burgers protesteren tegen een besluit, maar de regering zet het toch door. Waarom kan dat democratisch zijn? | Gekozen vertegenwoordigers besloten volgens de regels; kiezers kunnen later anders kiezen | Omdat de regering in een democratie altijd gelijk heeft, wat burgers ook vinden | Omdat protesteren tegen de regering in Nederland niet is toegestaan | Omdat burgers alleen via de rechter invloed mogen hebben | In een representatieve democratie beslissen gekozen vertegenwoordigers. Burgers oefenen invloed uit, maar hebben niet altijd het laatste woord.
`);
vragen('invloed',`
6 | Welke manier om invloed uit te oefenen past bij een kind van groep 8? | Een brief schrijven aan de gemeenteraad of de kinderburgemeester | Zelf een nieuwe wet maken en die naar de gemeente sturen | Meestemmen bij de verkiezingen voor de Tweede Kamer | De burgemeester vragen om af te treden | Ook kinderen kunnen invloed uitoefenen, bijvoorbeeld met een brief, een petitie of via een kinderraad.
`);

// ===== Domein Rechtsstaat (R): vragen per thema =====
// Regel: niveau | vraag | goed antwoord | fout | fout | fout | uitleg
vragen('regels',`
2 | Waarom steek je je vinger op in de klas? | Zodat niet iedereen door elkaar praat | Omdat je arm moe is | Om de juf te groeten | Om te laten zien dat je klaar bent met eten | Met je vinger opsteken krijgt iedereen een beurt en blijft het rustig.
2 | Welke regel geldt bij het oversteken? | Eerst goed kijken of het veilig is | Zo snel mogelijk rennen | Met je ogen dicht oversteken | Op je telefoon kijken | Goed kijken voor je oversteekt, houdt je veilig.
2 | Wat is een regel? | Een afspraak over wat wel en niet mag | Een spel dat je samen met de klas speelt § Een spel heeft regels, maar is zelf geen regel. § begrip | Een liedje dat je samen in de kring zingt § Een liedje is geen afspraak. § begrip | Een cadeau voor je verjaardag § Een cadeau is geen afspraak over wat mag. § begrip | Regels zeggen wat wel en niet mag. Dan weet iedereen waar hij aan toe is.
3 | Waarom gelden regels voor iedereen, ook voor de juf? | Dan is het eerlijk | Omdat de juf het niet weet | Omdat regels saai zijn | Dat is niet zo, regels zijn alleen voor kinderen | Regels zijn eerlijk als ze voor iedereen gelden.
3 | Wat is een wet? | Een regel die voor iedereen in het land geldt | Een regel die alleen bij jou thuis geldt § Een regel thuis is geen wet. § lagen | Een spelregel van een bordspel § Een spelregel geldt alleen voor het spel. § begrip | Een afspraak tussen twee vrienden § Een afspraak tussen vrienden is geen wet. § begrip | Wetten worden gemaakt door de overheid en gelden voor iedereen.
2 | Waarom zijn er regels in de klas? | Zodat iedereen fijn en veilig kan werken en spelen | Zodat de juf of meester de baas kan spelen | Zodat kinderen minder buiten mogen spelen | Omdat de koning het voor elke klas bepaalt | Regels helpen om goed met elkaar om te gaan. Iedereen weet wat wel en niet mag.
2 | Wat gebeurt er als je een regel in de klas overtreedt? | Er volgt een gevolg, zoals een gesprek of iets goedmaken | Er gebeurt nooit iets, want het is maar een klassenregel | Je moet een boete betalen aan de politie § De politie geeft boetes bij wetten, niet bij een klassenregel. § begrip | Je mag een week niet meer naar school | Bij een overtreding hoort een gevolg. Zo leer je dat regels serieus zijn.
2 | Welke regel past bij 'We gaan respectvol met elkaar om'? | Je laat anderen uitpraten | Je mag iemand uitlachen als hij iets fout zegt | Je mag duwen bij de rij | Je hoeft niet te luisteren | Uitpraten laten is een manier om de ander te respecteren.
2 | Wie zorgt op straat dat mensen zich aan de wet houden? | De politie | De bakker | De buschauffeur | De schoolmeester | De politie zorgt voor veiligheid en treedt op als mensen de wet overtreden.
2 | Wat is een afspraak? | Iets wat mensen samen besluiten en waar ze zich aan houden | Iets wat de juf alleen bepaalt en wat je moet doen § Bij een afspraak beslis je samen, niet één persoon. § begrip | Een wet die de koning heeft gemaakt voor iedereen § Wetten maakt de regering met het parlement. § machten | Iets wat je zegt, maar later niet hoeft te doen § Een afspraak moet je juist nakomen. § begrip | Bij een afspraak spreken mensen samen iets af. Thuis en op school zijn er veel afspraken.
2 | Waarom mag je niet door rood licht fietsen? | Dan kun je een ongeluk veroorzaken | Omdat rood een lelijke kleur is | Omdat fietsen verboden is | Omdat de lamp dan kapot gaat | Verkeersregels zorgen voor veiligheid. Bij rood licht moet je stoppen, zodat ander verkeer veilig kan rijden.
3 | Wat is het verschil tussen een regel op school en een wet? | Een wet geldt voor iedereen in het land | Een wet geldt alleen op school § Een wet geldt in het hele land, niet alleen op school. § lagen | Een schoolregel is altijd strenger § Een schoolregel is niet vanzelf strenger. § begrip | Een wet maakt de directeur § Een wet maken de regering en het parlement. § machten | Schoolregels gelden op school. Wetten gelden voor iedereen in Nederland en worden gemaakt door de regering en het parlement.
3 | Wat is een boete? | Geld dat je moet betalen als straf | Een cadeau van de politie § De politie geeft geen cadeaus als straf. § begrip | Een soort zakgeld § Zakgeld krijg je; een boete moet je betalen. § geld | Een rekening van de supermarkt § Een rekening is voor iets wat je koopt. § geld | Bij een overtreding, zoals fietsen zonder licht, kun je een boete krijgen.
3 | De klas maakt samen nieuwe klassenregels. Waarom is dat slim? | Kinderen houden zich beter aan regels die ze zelf bedenken | Dan zijn er daarna helemaal geen regels meer nodig | Dan hoeft niemand zich nog aan de regels te houden | Dan bepaalt de leraar voortaan niets meer in de klas | Als je meepraat over regels, begrijp je waarom ze er zijn. Dan houd je je er makkelijker aan.
3 | Wat is een huisregel? | Een regel die alleen in een bepaald huis of gebouw geldt | Een regel die in het hele land voor iedereen geldt § Een regel voor het hele land is een wet. Een huisregel geldt in één gebouw. § begrip | Een regel die alleen in het verkeer geldt | Een regel die de Europese Unie heeft gemaakt | Een zwembad, een winkel of een familie kan eigen huisregels hebben, bijvoorbeeld 'niet rennen'.
4 | Tot welke leeftijd moet je in elk geval naar school (leerplicht)? | Tot je 16 bent | Tot je 12 bent | Tot je 21 bent | Tot je 10 bent | De leerplicht geldt van 5 tot 16 jaar. Daarna geldt tot 18 jaar de kwalificatieplicht: je moet doorleren tot je een startkwalificatie hebt.
4 | Wat is een overtreding? | Een lichte strafbare daad, zoals fietsen zonder licht | Een heel zware misdaad, zoals een overval § Een zware misdaad is een misdrijf. § begrip | Een regel die de gemeenteraad heeft gemaakt § Een regel maken is geen overtreding. § begrip | Een ruzie tussen twee buren over de schutting § Een burenruzie is een conflict, geen overtreding. § begrip | Overtredingen zijn lichte strafbare feiten. Misdrijven zijn ernstiger, zoals diefstal.
4 | Waarom heeft een land wetten nodig? | Zodat mensen weten wat mag en ruzies eerlijk worden opgelost | Zodat de politie zelf kan bepalen wie straf krijgt | Zodat de regering kan doen wat ze zelf het beste vindt | Zodat alleen de rechter weet wat wel en niet mag | Wetten beschermen mensen en hun spullen en zorgen dat iedereen weet waar hij aan toe is.
4 | Wie maken in Nederland de wetten? | De regering en het parlement | De politie en de rechters § De politie en rechters houden zich aan wetten, maar ze maken ze niet. § machten | De burgemeesters en de wethouders | De koning en de rechters § De koning tekent wetten wel, maar rechters maken geen wetten. § machten | Wetten worden gemaakt door de regering en de Staten-Generaal (de Tweede en de Eerste Kamer) samen.
4 | Een regel is er voor iedereen. Wat betekent dat? | Ook volwassenen, de politie en de regering moeten zich eraan houden | Alleen kinderen moeten zich eraan houden, volwassenen niet | Rijke mensen en bekende mensen zijn uitgezonderd | Alleen mensen die het met de regel eens zijn | In een rechtsstaat staat niemand boven de wet. Ook de overheid moet zich aan de wet houden.
5 | Wat is het verschil tussen een overtreding en een misdrijf? | Een misdrijf is ernstiger, zoals diefstal of geweld | Een overtreding is ernstiger, zoals fietsen zonder licht § Het is andersom: een misdrijf is ernstiger. § begrip | Een misdrijf gebeurt altijd per ongeluk § Een misdrijf kan ook met opzet gebeuren. § begrip | Er is geen verschil: allebei zijn ze even erg § Een misdrijf is ernstiger dan een overtreding. § begrip | Overtredingen zijn lichte strafbare feiten (zoals door rood rijden). Misdrijven zijn zware, zoals inbraak, mishandeling of oplichting.
5 | Waar staan de meeste misdrijven en straffen? | In het Wetboek van Strafrecht | In de Grondwet | In het verkiezingsprogramma | In de troonrede | In het Wetboek van Strafrecht staat wat strafbaar is en welke straf maximaal mogelijk is.
5 | Waarom mag je volgens de wet geen eigen rechter spelen? | Ruzies kunnen dan uit de hand lopen en niemand oordeelt eerlijk | Omdat alleen de politie mag beslissen wie gelijk heeft | Omdat je dan zelf ook naar de rechter moet | Het mag wel, als je zeker weet dat je gelijk hebt § Ook als je zeker weet dat je gelijk hebt, beslist een rechter en niet jij. § vrijheid | In een rechtsstaat lost een onafhankelijke rechter conflicten op. Eigenrichting is verboden, want dan heerst het recht van de sterkste.
6 | Waarom moeten wetten openbaar zijn? | Iedereen moet kunnen weten wat de regels zijn | Zodat journalisten iets te schrijven hebben | Dat hoeft niet | Zodat ze sneller veranderd kunnen worden | Je kunt alleen gestraft worden voor iets wat vooraf in een wet stond. Wetten worden gepubliceerd in het Staatsblad.
6 | Wat is het verschil tussen een norm en een wet? | Een wet is vastgelegd door de overheid en afdwingbaar; een norm is een ongeschreven gedragsregel | Een norm is vastgelegd door de overheid; een wet is een ongeschreven gedragsregel § De begrippen zijn hier omgedraaid. § begrip | Een norm geldt in het hele land; een wet alleen in je eigen gemeente § Een wet geldt in het hele land; een norm per groep. § lagen | Een wet is een gewoonte in een groep; een norm is een regel van de rechter § Een wet maakt de overheid, niet een groep of rechter. § machten | 'Je zegt goedendag' is een norm. 'Je mag niet stelen' is ook een wet: de overheid kan straffen als je hem overtreedt.
`);

vragen('grondrechten',`
4 | Wat is de Grondwet? | De belangrijkste wet van Nederland | Een wet over grond en landbouw § Grond in de naam betekent basis, niet landbouw. § begrip | Een regel van de school § Schoolregels maakt de school; de Grondwet is van het land. § lagen | Een boek over de koning § De Grondwet gaat over iedereen, niet alleen de koning. § begrip | In de Grondwet staan de grondrechten van burgers en de regels voor het bestuur van het land.
4 | Welk grondrecht zorgt ervoor dat je mag zeggen wat je denkt? | Vrijheid van meningsuiting | Recht op onderwijs | Vrijheid van godsdienst | Recht op privacy § Privacy beschermt jouw persoonlijke dingen. Zeggen wat je denkt is meningsuiting. § begrip | Je mag je mening uiten, in woorden, op papier of online. Wel zijn er grenzen: bijvoorbeeld bedreigen en discrimineren is verboden.
4 | Welk grondrecht zorgt ervoor dat je zelf mag kiezen wat je gelooft? | Vrijheid van godsdienst | Vrijheid van meningsuiting | Kiesrecht | Recht op onderwijs | Je mag zelf kiezen of en wat je gelooft. Je mag ook van geloof veranderen.
4 | Wat staat er in artikel 1 van de Grondwet? | Iedereen wordt in gelijke gevallen gelijk behandeld | Nederland is een koninkrijk met een koning als staatshoofd | Iedereen heeft het recht om zijn mening te zeggen | Elk kind moet naar school tot het zestien jaar is | Artikel 1 is het gelijkheidsbeginsel en het discriminatieverbod.
4 | Een school laat een kind niet toe omdat het een rolstoel heeft, terwijl er wel plek is. Welk grondrecht speelt hier? | Gelijke behandeling (artikel 1) | Vrijheid van meningsuiting | Briefgeheim | Kiesrecht | Mensen mogen niet anders behandeld worden vanwege een handicap. Dat staat sinds 2023 ook letterlijk in artikel 1.
4 | Op grond waarvan mag niet worden gediscrimineerd volgens artikel 1? | Onder andere godsdienst, ras, geslacht, handicap en seksuele gerichtheid | Alleen afkomst en huidskleur, andere gronden staan er niet in § Artikel 1 noemt veel meer gronden, zoals godsdienst, geslacht en handicap. § groep | Alleen godsdienst, omdat Nederland vrijheid van godsdienst heeft | Leeftijd en inkomen, maar niet godsdienst of geslacht | Artikel 1 noemt een aantal gronden en eindigt met 'of op welke grond dan ook'.
5 | Waarom heet de Grondwet de belangrijkste wet? | Andere wetten mogen niet in strijd zijn met de Grondwet | Hij is het oudste boek dat in Nederland bestaat | Hij geldt alleen voor de koning en de ministers | Hij is het dikste wetboek met de meeste regels | De Grondwet staat boven gewone wetten. Daarom is het ook moeilijker om de Grondwet te veranderen.
5 | Welk grondrecht beschermt je persoonlijke leven? | Recht op privacy | Vrijheid van vereniging | Kiesrecht | Recht op werk | Het recht op eerbiediging van je persoonlijke levenssfeer beschermt je privéleven en je gegevens.
5 | Wanneer kreeg Nederland zijn eerste Grondwet als koninkrijk? | In 1814/1815 | In 1945/1946 | In 1848/1849 | In 1581/1588 | De eerste Grondwet is van 1814 (en 1815 voor het Verenigd Koninkrijk der Nederlanden). In 1848 schreef Thorbecke een belangrijke herziening met meer macht voor het parlement.
5 | Een groep wil een vereniging oprichten om op te komen voor dierenrechten. Welk grondrecht maakt dat mogelijk? | Vrijheid van vereniging | Briefgeheim | Recht op onderwijs | Vrijheid van godsdienst | Je mag een vereniging, vakbond of partij oprichten en lid worden. Alleen verenigingen die in strijd zijn met de openbare orde kan de rechter verbieden.
5 | Welk grondrecht beschermt dat iemand niet zomaar jouw brieven of berichten mag lezen? | Het brief- en telecommunicatiegeheim | De vrijheid van meningsuiting | Het gelijkheidsbeginsel van artikel 1 | Het recht op onderwijs en scholing | Het brief- en telecommunicatiegeheim beschermt je post en (sinds 2022) ook je digitale berichten.
5 | Wat zijn grenzen aan de vrijheid van meningsuiting? | Je mag niet bedreigen, beledigen of oproepen tot haat | Je mag nooit kritiek hebben op de regering § Kritiek op de regering mag juist wel. § vrijheid | Je mag alleen positieve dingen over anderen zeggen § Je mag ook negatieve dingen zeggen, zolang het binnen de wet blijft. § vrijheid | Er zijn geen grenzen: je mag alles zeggen § Er zijn wel grenzen, zoals bedreigen. § vrijheid | Je mag veel zeggen, ook kritiek op de regering. Maar bedreigen, smaad, haatzaaien en discriminatie zijn strafbaar.
6 | Welk grondrecht zorgt ervoor dat er openbare, christelijke, islamitische en andere bijzondere scholen bestaan? | Vrijheid van onderwijs (artikel 23) | Vrijheid van godsdienst (artikel 6) | Recht op privacy (artikel 10) | Gelijkheidsbeginsel (artikel 1) | Artikel 23 geeft de vrijheid om scholen te stichten op grond van een geloof of visie. Openbare en bijzondere scholen worden allebei door de overheid betaald.
6 | Welk grondrecht gebruik je als je meeloopt in een demonstratie? | Vrijheid van vergadering en betoging | Het briefgeheim en het telefoongeheim | Het recht op onderwijs voor iedereen | Het gelijkheidsbeginsel | Het recht op betoging staat in artikel 9. De burgemeester mag regels stellen om de openbare orde te bewaren, maar mag de inhoud niet verbieden.
6 | Sinds 2023 begint de Grondwet met een nieuwe zin. Waarover gaat die? | De Grondwet waarborgt de grondrechten en de democratische rechtsstaat | Nederland is een koninkrijk en de koning is het staatshoofd | Iedereen die in Nederland woont, moet zich aan de wet houden | De Tweede Kamer is het belangrijkste orgaan van het land | De algemene bepaling sinds 2023 zegt dat de Grondwet de grondrechten en de democratische rechtsstaat waarborgt.
6 | Kan de overheid een grondrecht beperken? | Ja, maar alleen als een wet dat toestaat en het nodig is | Nee, een grondrecht mag de overheid nooit beperken | Ja, de burgemeester mag dat altijd als hij dat wil | Ja, maar alleen als de koning het goedvindt | Grondrechten zijn niet onbeperkt. Beperken mag alleen op basis van een wet en volgens de regels die de Grondwet zelf noemt.
7 | Wat is een klassiek grondrecht? | Een vrijheidsrecht dat burgers beschermt tegen de overheid | Een recht dat de overheid verplicht om te zorgen voor werk en woning § Dat is een sociaal grondrecht. § begrip | Een recht dat al in de Middeleeuwen gold en nu is afgeschaft § Klassieke grondrechten gelden nog steeds. § begrip | Een recht dat alleen de koning en de ministers hebben § Grondrechten gelden voor iedereen. § begrip | Klassieke grondrechten zijn vrijheden. De overheid moet zich er juist níét mee bemoeien.
7 | Wat is een sociaal grondrecht? | Een zorgplicht van de overheid, zoals voor onderwijs en werk | Een vrijheidsrecht dat burgers beschermt tegen de overheid § Een vrijheidsrecht is een klassiek grondrecht. Een sociaal grondrecht vraagt zorg van de overheid. § begrip | Het recht om samen met anderen te demonstreren | Het recht om een vereniging of partij op te richten | Bij sociale grondrechten moet de overheid iets dóen. Je kunt ze meestal niet bij de rechter afdwingen, zoals het 'recht op een woning'.
7 | Welk grondrecht is een sociaal grondrecht? | De overheid zorgt voor voldoende werkgelegenheid | Iedereen mag zijn eigen mening zeggen en opschrijven | Niemand mag zonder toestemming je brieven lezen | Je mag met anderen demonstreren | Werkgelegenheid, bestaanszekerheid, volksgezondheid en huisvesting zijn sociale grondrechten in de Grondwet.
8 | Welke waarde ligt vooral ten grondslag aan de klassieke grondrechten? | Vrijheid | Solidariteit | Gehoorzaamheid | Rijkdom | Klassieke grondrechten beschermen de vrijheid van het individu.
8 | Welke waarde ligt vooral ten grondslag aan de sociale grondrechten? | Solidariteit en gelijkwaardigheid | Vrijheid van het individu alleen | Gehoorzaamheid | Eigenbelang | Sociale grondrechten zorgen dat iedereen een bestaansminimum en gelijke kansen heeft: solidariteit.
9 | Mag een Nederlandse rechter een wet toetsen aan de Grondwet? | Nee, dat verbiedt artikel 120; wel mag hij toetsen aan verdragen zoals het EVRM | Ja, elke rechter mag een wet buiten werking stellen als die in strijd is met de Grondwet § Veel mensen denken dat de rechter dat mag, maar artikel 120 verbiedt het. § machten | Alleen de Hoge Raad mag toetsen aan de Grondwet, andere rechters niet | Nee, en ook toetsen aan internationale verdragen is niet toegestaan | Nederland kent een toetsingsverbod: de rechter toetst wetten niet aan de Grondwet. Wel aan verdragen, zoals het EVRM. Er wordt gediscussieerd over een constitutioneel hof.
9 | Hoe kan de Grondwet worden gewijzigd? | In twee lezingen met verkiezingen ertussen, en in de tweede lezing tweederdemeerderheid | In één stemming in de Tweede Kamer met een gewone meerderheid | Via een bindend referendum waarin de meerderheid van de kiezers beslist | Door een besluit van de regering, als de Raad van State akkoord is | Door deze zware procedure verandert de Grondwet niet snel. Zo zijn de grondrechten beter beschermd.
10 | Wat is het verschil tussen een recht en een morele plicht? | Een recht is vastgelegd en afdwingbaar; een morele plicht staat niet in de wet | Een morele plicht is vastgelegd in de wet; een recht is wat je zelf vindt § Andersom: een recht staat vast, een morele plicht niet. § begrip | Een recht geldt alleen voor de overheid, een plicht alleen voor burgers § Rechten en plichten gelden voor burgers én overheid. § begrip | Er is geen verschil: alles wat moreel goed is, staat ook in de wet § Niet alles wat moreel goed is, staat in de wet. § begrip | Een buurman helpen is een morele plicht; belasting betalen is een wettelijke plicht.
`);

vragen('mensenrechten',`
2 | Heeft elk kind recht op eten en een veilig huis? | Ja, elk kind | Nee, alleen kinderen met rijke ouders | Alleen kinderen in Nederland | Alleen kinderen die goed leren | Elk kind heeft recht op eten, drinken en een veilige plek om te wonen.
2 | Elk kind heeft een eigen naam. Is dat een kinderrecht? | Ja, elk kind heeft recht op een naam | Nee, dat is een regel van school | Nee, alleen volwassenen hebben een naam | Alleen als je ouders dat willen | Elk kind heeft recht op een naam en hoort bij een land.
2 | Wat is een recht? | Iets wat je mag of krijgt, omdat het eerlijk is | Iets wat je moet doen, ook als je dat niet wilt § Wat je moet doen, is een plicht. § begrip | Iets wat je alleen krijgt als je je goed gedraagt § Een recht hoef je niet te verdienen met goed gedrag. § begrip | Iets wat alleen grote mensen hebben § Ook kinderen hebben rechten. § begrip | Een recht is iets waar je recht op hebt, zoals onderwijs of spelen.
3 | Voor wie gelden kinderrechten? | Voor alle kinderen in de wereld | Alleen voor kinderen in Nederland | Alleen voor jongens | Alleen voor kinderen die braaf zijn | Kinderrechten gelden voor ieder kind, waar het ook woont.
3 | Een kind wordt thuis geslagen. Welk recht wordt dan geschonden? | Het recht op bescherming tegen geweld | Het recht om elke dag buiten te spelen | Het recht op een eigen naam en nationaliteit | Het recht op eigen zakgeld | Kinderen moeten beschermd worden tegen geweld. Je kunt hulp vragen, bijvoorbeeld bij de Kindertelefoon.
2 | Welk recht heeft elk kind? | Het recht om naar school te gaan | Het recht om nooit huiswerk te maken | Het recht op een eigen telefoon | Het recht om alles te kopen | Elk kind heeft recht op onderwijs. Dat staat in het Kinderrechtenverdrag.
2 | Welk recht heeft elk kind volgens het Kinderrechtenverdrag? | Het recht om te spelen | Het recht om de baas te zijn over volwassenen | Het recht om nooit naar bed te gaan | Het recht op snoep | Kinderen hebben recht op spel en vrije tijd. Spelen is belangrijk voor je ontwikkeling.
2 | Mag een kind zeggen wat het vindt over dingen die over hem gaan? | Ja, kinderen hebben recht op een eigen mening | Nee, alleen volwassenen mogen hun mening geven | Alleen als ze ouder zijn dan zestien jaar | Alleen als de ouders het goedvinden | Kinderen mogen hun mening geven. Volwassenen moeten daar serieus naar luisteren.
2 | Welk recht hoort bij ieder kind? | Het recht om beschermd te worden tegen geweld | Het recht om andere kinderen te pesten | Het recht om nooit te helpen | Het recht om alleen te wonen | Kinderen moeten beschermd worden tegen geweld, verwaarlozing en uitbuiting.
3 | Wat is een kinderrecht? | Een recht dat elk kind heeft, waar het ook woont | Een regel die alleen voor goede leerlingen geldt § Kinderrechten gelden voor alle kinderen. § groep | Een regel die je zelf bedenkt § Rechten bedenk je niet zelf; ze staan in een verdrag. § begrip | Een recht dat je moet kopen § Je hoeft een recht niet te kopen. § geld | Kinderrechten gelden voor alle kinderen ter wereld, ongeacht waar ze vandaan komen.
3 | Welk recht heeft elk kind als het ziek is? | Het recht op goede zorg | Het recht om nooit naar de dokter te gaan | Het recht op een cadeau | Het recht om de hele dag tv te kijken | Elk kind heeft recht op gezondheidszorg.
3 | Bij rechten horen ook plichten. Welke plicht hoort bij het recht op onderwijs? | Leerplicht: je moet naar school gaan | Je moet je leraar betalen | Je moet huiswerk maken voor anderen | Er hoort geen plicht bij | Je hebt recht op onderwijs, maar je moet ook naar school (leerplicht).
4 | Wie hebben het Kinderrechtenverdrag gemaakt? | De Verenigde Naties | De Nederlandse koning | De Europese Unie | Een groep scholen | Het Kinderrechtenverdrag is in 1989 aangenomen door de Verenigde Naties. Nederland doet sinds 1995 mee.
4 | Wat zijn mensenrechten? | Rechten die alle mensen hebben, overal ter wereld | Rechten die alleen volwassenen boven de 18 hebben § Mensenrechten gelden voor iedereen, ook voor kinderen. § begrip | Rechten die alleen in Nederland en België gelden | Rechten die alleen gelden voor mensen met veel geld | Mensenrechten zijn universeel: ze gelden voor iedereen, alleen omdat je mens bent.
4 | In veel landen moeten kinderen werken in plaats van naar school gaan. Welk kinderrecht wordt dan geschonden? | Het recht op onderwijs en bescherming tegen kinderarbeid | Het recht om zelf te kiezen of je gaat werken | Het recht om te stemmen als je werkt | Er wordt geen recht geschonden, werken is goed | Kinderen hebben recht op onderwijs en mogen niet worden uitgebuit.
4 | Een kind wordt thuis mishandeld. Waar kan het kind terecht? | Bij de Kindertelefoon, een leraar of Veilig Thuis | Nergens, het moet er thuis stil over blijven | Bij een klasgenoot, die het dan voor hem oplost | Alleen bij de koning in zijn paleis in Den Haag | Kinderen hebben recht op bescherming. De Kindertelefoon en Veilig Thuis helpen.
4 | Wat betekent het als een land een verdrag ondertekent? | Het land belooft zich aan de afspraken te houden | Het land wordt daarmee lid van de EU § Een verdrag tekenen maakt je geen EU-lid. § lagen | Het land krijgt geld van de andere landen § Een verdrag gaat om afspraken, niet om geld krijgen. § geld | Het land mag de afspraken zelf veranderen § Een land kan afspraken niet alleen veranderen. § begrip | Een verdrag is een afspraak tussen landen. Door te tekenen en te bekrachtigen belooft een land zich eraan te houden.
5 | Wat doet de Kinderombudsman? | Hij komt op voor de rechten van kinderen in Nederland en onderzoekt klachten | Hij beslist als rechter in rechtszaken waarin kinderen meedoen § De Kinderombudsman is geen rechter. Hij onderzoekt klachten en geeft advies. § machten | Hij maakt de wetten over school en jeugdzorg | Hij controleert of kinderen hun huiswerk maken | De Kinderombudsman let erop dat de overheid en organisaties de kinderrechten respecteren.
5 | Een vluchtelingenkind komt in Nederland wonen. Heeft het kind recht op onderwijs? | Ja, alle kinderen in Nederland hebben recht op onderwijs | Nee, alleen kinderen met een Nederlands paspoort | Alleen als de ouders betalen | Alleen na drie jaar | Kinderrechten gelden voor alle kinderen in Nederland, ook voor kinderen die hier pas kort zijn.
5 | Wat is het verschil tussen kinderrechten en mensenrechten? | Kinderrechten zijn extra rechten voor kinderen, bovenop de mensenrechten die iedereen heeft | Kinderrechten gelden voor kinderen, mensenrechten alleen voor volwassenen § Mensenrechten gelden ook voor kinderen. § begrip | Mensenrechten gelden overal, kinderrechten alleen in Nederland § Kinderrechten gelden in bijna alle landen. § lagen | Kinderrechten zijn regels die kinderen thuis moeten volgen § Kinderrechten zijn geen huisregels. § begrip | Kinderen hebben alle mensenrechten, en daarnaast extra bescherming omdat ze kwetsbaar zijn.
6 | Wanneer werd de Universele Verklaring van de Rechten van de Mens aangenomen? | In 1948 | In 1814 | In 1989 | In 1918 | Na de verschrikkingen van de Tweede Wereldoorlog legden de Verenigde Naties in 1948 de mensenrechten vast.
6 | Wat doet Amnesty International? | Het komt op voor mensen van wie de mensenrechten worden geschonden | Het maakt de wetten over mensenrechten voor alle landen § Amnesty is geen overheid en maakt geen wetten. Het voert actie en doet onderzoek. § begrip | Het is een rechtbank die oordeelt over oorlogsmisdaden | Het is de organisatie die vluchtelingen in Nederland opvangt | Amnesty International is een maatschappelijke organisatie die mensenrechtenschendingen onderzoekt en aan de kaak stelt.
6 | Waarom zijn mensenrechten universeel? | Ze gelden voor ieder mens, ongeacht land, geloof of afkomst | Ze gelden alleen in Europa en Noord-Amerika, niet daarbuiten | Ze gelden alleen voor mensen met een geldig paspoort | Ze gelden alleen in vredestijd, niet in oorlog | Universeel betekent: voor iedereen, overal.
6 | Welk mensenrecht wordt geschonden als iemand gevangen wordt gezet zonder eerlijk proces? | Het recht op een eerlijk proces | Het recht op onderwijs voor iedereen | Het recht op vrije tijd en vakantie | Het recht op privacy | Iedereen heeft recht op een eerlijk proces voor een onafhankelijke rechter.
7 | Wat is het EVRM? | Het Europees Verdrag voor de Rechten van de Mens | De Europese Vereniging voor Rechters en Ministers § Het gaat over mensenrechten, niet over rechters en ministers. § begrip | Het Europees Verdrag over Regels voor Markten § Het gaat over rechten van de mens, niet over markten. § begrip | Een Nederlandse wet over rechten van migranten § Het is een Europees verdrag, geen Nederlandse wet. § lagen | Het EVRM is in 1950 gesloten door de landen van de Raad van Europa. Het beschermt onder meer het recht op leven, een eerlijk proces en vrijheid van meningsuiting.
7 | Waar kun je naartoe als je vindt dat Nederland je rechten uit het EVRM schendt en de Nederlandse rechter je geen gelijk gaf? | Het Europees Hof voor de Rechten van de Mens in Straatsburg | Het Europees Parlement in Brussel en Straatsburg § Het Europees Parlement maakt wetten, maar spreekt geen recht. § machten | Het Internationaal Strafhof in Den Haag § Het Strafhof berecht oorlogsmisdadigers, geen klachten van burgers over hun land. § begrip | De Verenigde Naties in New York | Na de hoogste nationale rechter kun je klagen bij het Europees Hof in Straatsburg.
8 | Wat is het verschil tussen de Raad van Europa en de Europese Unie? | Raad van Europa (46): mensenrechten en EVRM; EU (27): ook economische en politieke unie | De Raad van Europa is het parlement van de EU en maakt Europese wetten § Het parlement van de EU is het Europees Parlement. § lagen | De EU gaat alleen over mensenrechten; de Raad van Europa over handel § Het is andersom: de EU doet ook handel. § lagen | Er is geen verschil: het zijn twee namen voor dezelfde organisatie § Het zijn twee verschillende organisaties. § lagen | Ze worden vaak verward. Het Hof in Straatsburg hoort bij de Raad van Europa, niet bij de EU.
9 | Waarom vragen sommige mensen zich af of mensenrechten 'westers' zijn? | Ze zijn na 1945 vooral door westerse landen opgesteld, maar gelden wereldwijd | Omdat ze alleen gelden in landen die in Europa of Noord-Amerika liggen | Omdat ze in Nederland zijn bedacht, tijdens de Vrede van Den Haag | Omdat landen buiten het Westen het verdrag nooit hebben ondertekend | Dit is een debat. Verdedigers wijzen erop dat vrijwel alle landen de verklaringen hebben ondertekend en dat de rechten bescherming bieden aan ieder mens.
10 | Hoe beïnvloeden internationale verdragen de Nederlandse rechtsstaat? | De rechter mag wetten toetsen aan verdragen en ze buiten toepassing laten | Verdragen gelden pas als de rechter ze in een vonnis heeft genoemd | Verdragen zijn alleen adviezen waar de regering niets mee hoeft | Alleen de regering moet zich aan verdragen houden, burgers niet | Een ieder verbindende verdragsbepalingen gaan in Nederland boven de wet (artikel 94 Grondwet). Zo beïnvloeden het EVRM en EU-recht het Nederlandse recht.
`);

vragen('machten',`
6 | Waarom is de macht in een rechtsstaat verdeeld over drie machten? | Zodat niemand alle macht krijgt en machtsmisbruik wordt voorkomen | Zodat het werk sneller gaat, omdat drie groepen meer kunnen doen § Het gaat niet om snelheid. De machten verdelen is bedoeld om misbruik te voorkomen. § machten | Zodat iedere provincie een eigen deel van de macht krijgt | Zodat de koning de drie machten kan leiden | Als één persoon wetten maakt, uitvoert en ook rechter is, kan hij doen wat hij wil. Machtenscheiding beschermt burgers.
6 | Welke macht maakt de wetten? | De wetgevende macht | De uitvoerende macht | De rechterlijke macht | De gemeentelijke macht | De wetgevende macht bestaat in Nederland uit de regering en de Staten-Generaal samen.
6 | Welke macht voert de wetten uit en bestuurt het land? | De uitvoerende macht (de regering) | De wetgevende macht (het parlement) | De rechterlijke macht (de rechters) | De controlerende macht (de Kamer) | De regering met de ministeries voert de wetten uit.
6 | Welke macht beoordeelt of iemand de wet heeft overtreden? | De rechterlijke macht | De wetgevende macht | De uitvoerende macht | De Tweede Kamer | Rechters spreken recht. Ze zijn onafhankelijk van de regering en het parlement.
6 | Wat is een rechtsstaat? | Een staat waarin ook de overheid zich aan de wet moet houden | Een staat waarin rechters de wetten maken en ook uitvoeren | Een staat waarin de regering zelf beslist welke wetten voor haar gelden | Een staat waarin de meerderheid altijd mag beslissen wat ze wil § Dat is een misverstand: in een rechtsstaat beschermt de wet ook de minderheid. § meerderheid | In een rechtsstaat zijn de grondrechten beschermd, is de macht verdeeld en staat niemand boven de wet.
6 | Wat is een dictatuur? | Een staat waarin één persoon of groep alle macht heeft | Een land met een koning of koningin als staatshoofd § Nederland heeft een koning en is toch een democratie. § begrip | Een land met heel veel partijen in het parlement § Veel partijen past bij een democratie. § begrip | Een land waar burgers alles zelf beslissen § Burgers die alles beslissen is directe democratie. § begrip | In een dictatuur is er geen machtenscheiding, geen vrije verkiezingen en worden de grondrechten vaak niet gerespecteerd.
6 | Hoe heet de verdeling van de macht in drie delen? | Trias politica | Democratie § Democratie is bestuur door het volk. § begrip | Monarchie § Een monarchie heeft een koning. § begrip | Parlementair stelsel § Een parlementair stelsel gaat over regering en parlement. § begrip | Trias politica betekent 'driedeling van de politiek'. Het idee komt van de Franse denker Montesquieu.
6 | Een rechter moet een zaak beoordelen tegen de minister. Waarom is het belangrijk dat de rechter onafhankelijk is? | Dan kan hij eerlijk oordelen, ook als de overheid zelf partij is | Dan verdient hij meer geld en werkt hij harder | Dan hoeft hij niet meer naar de wet te kijken | Dan kan de minister met hem overleggen | Onafhankelijke rechtspraak betekent dat de regering geen invloed heeft op de uitspraak. Zo zijn burgers beschermd.
7 | Welke Franse denker bedacht de trias politica? | Montesquieu | Napoleon | Lodewijk XIV | Voltaire | Montesquieu beschreef in 1748 in 'De l'esprit des lois' dat de macht verdeeld moet worden om de vrijheid te beschermen.
7 | In Nederland is de machtenscheiding niet helemaal strikt. Waarom niet? | De regering hoort bij de uitvoerende én de wetgevende macht | Rechters maken in Nederland samen met de Kamer ook de wetten | De Tweede Kamer voert de wetten zelf uit, zonder regering | Er bestaat in Nederland helemaal geen rechterlijke macht | De regering maakt samen met het parlement de wetten én voert ze uit. Daarom spreek je in Nederland eerder van machtenspreiding.
7 | Wat is willekeur? | Zomaar beslissen, zonder regels of goede reden | Een vrije keuze die je maakt bij verkiezingen § Een vrije keuze bij verkiezingen is geen willekeur. § begrip | Een wet die voor iedereen hetzelfde geldt § Een wet voor iedereen is juist het tegendeel van willekeur. § begrip | Een straf die de rechter heeft opgelegd § Een straf van de rechter volgt de wet. § machten | In een rechtsstaat mag de overheid niet willekeurig handelen. Ze moet zich houden aan de wet en aan behoorlijk bestuur.
7 | Welke macht hoort bij de koning en de ministers? | De uitvoerende macht, en samen met het parlement de wetgevende macht | Alleen de rechterlijke macht, omdat de koning de rechters benoemt | Alleen de wetgevende macht, zonder de uitvoering | De controlerende macht, omdat zij de Kamer controleren | De regering voert uit en maakt samen met het parlement wetten.
8 | Wat betekent het legaliteitsbeginsel? | De overheid mag alleen optreden als een wet haar die bevoegdheid geeft | Alles wat volgens de wet is toegestaan, is ook moreel goed | Iedereen moet altijd een geldig identiteitsbewijs bij zich hebben | Rechters mogen zelf wetten maken als er geen wet is § Rechters maken geen wetten. Het legaliteitsbeginsel gaat over de bevoegdheid van de overheid. § machten | Ook: niemand kan gestraft worden voor een daad die niet vooraf strafbaar was gesteld in de wet.
8 | Welk kenmerk hoort NIET bij een democratische rechtsstaat? | De regering mag rechters ontslaan als ze haar niet bevallen | Vrije en geheime verkiezingen voor het parlement | Rechters die onafhankelijk van de regering oordelen | Grondrechten die ook de overheid moet respecteren | Als de regering rechters kan wegsturen, is de rechtspraak niet meer onafhankelijk. Dat tast de rechtsstaat aan.
8 | Wat is machtsmisbruik? | Macht gebruiken voor iets wat niet mag of niet eerlijk is | Macht gebruiken op de manier die de wet voorschrijft § Macht volgens de wet gebruiken is geen misbruik. § machten | Een wet aannemen met een meerderheid in de Kamer § Een wet met een meerderheid aannemen hoort bij democratie. § meerderheid | Een verkiezing winnen en daarna gaan regeren § Na een verkiezing regeren is normaal. § begrip | Machtenscheiding, controle door het parlement, vrije pers en onafhankelijke rechters moeten machtsmisbruik voorkomen.
9 | Wat betekent 'checks and balances'? | De machten controleren elkaar en houden elkaar in evenwicht | Het parlement heeft altijd het laatste woord over alles § Geen enkele macht heeft het laatste woord over alles. § machten | De koning controleert alle drie de machten tegelijk § De koning controleert de machten niet. § machten | De rechter controleert alleen de begroting van het Rijk § De rechter controleert niet alleen de begroting. § machten | Elke macht kan de andere afremmen. Zo krijgt geen enkele macht de overhand.
9 | Welke instelling kan een burger helpen bij een klacht over hoe hij door de overheid is behandeld? | De Nationale ombudsman | De Hoge Raad § De Hoge Raad is de hoogste rechter, maar behandelt geen klachten over behandeling. § machten | De Tweede Kamervoorzitter | De Raad van State als adviseur | De Nationale ombudsman onderzoekt klachten over de overheid en geeft een oordeel en aanbevelingen.
9 | Wat is een autoritair regime? | Een bestuur waarin een kleine groep de macht heeft en oppositie onderdrukt | Een democratie met een koning als staatshoofd en een gekozen parlement § Een democratie met een koning is niet autoritair. § begrip | Een democratie waarin burgers vaak via referenda meebeslissen § Referenda passen bij een democratie. § begrip | Een land waarin de regering veel regels maakt voor bedrijven § Veel regels maken het nog niet autoritair. § begrip | In een autoritair regime zijn er geen of geen eerlijke verkiezingen en worden pers en oppositie beperkt.
10 | Een regering wil dat de rechters voortaan door de partijen in de regering worden benoemd. Waarom zien critici dat als een bedreiging voor de rechtsstaat? | De onafhankelijkheid van de rechterlijke macht komt in gevaar | Rechters worden dan beter betaald door de regering | Er komen dan te veel rechters bij de rechtbanken | Het parlement mag dan niet meer over wetten stemmen | Als de uitvoerende macht bepaalt wie rechter wordt, kan ze de rechtspraak beïnvloeden. Dit speelt in sommige landen in Europa.
10 | Wat is een weerbare democratie? | Een democratie die zich kan beschermen tegen wie haar wil afschaffen | Een democratie met een groot leger om zich tegen andere landen te verdedigen § Het gaat om bescherming van binnenuit, niet tegen een leger. § begrip | Een democratie waarin de regering zonder parlement noodwetten mag maken § Noodwetten zonder parlement passen niet bij een democratie. § machten | Een democratie waarin alle partijen verplicht samen regeren § Partijen hoeven niet samen te regeren. § begrip | Een democratie moet tolerant zijn, maar mag zich wel verdedigen. Daarbij botst de vrijheid van vereniging soms met de bescherming van de rechtsstaat.
`);

vragen('recht',`
5 | Wat doet een rechter? | Hij beslist of iemand schuldig is en welke straf hij krijgt | Hij arresteert verdachten op straat en brengt ze naar het bureau § Verdachten arresteren doet de politie. De rechter beslist over schuld en straf. § machten | Hij maakt de wetten samen met de Tweede Kamer | Hij verdedigt de verdachte in de rechtszaal § De advocaat verdedigt de verdachte. De rechter is neutraal. § machten | De rechter luistert naar beide kanten en beslist dan volgens de wet.
5 | Wie verdedigt een verdachte in de rechtszaal? | De advocaat | De officier van justitie | De rechter | De griffier | De advocaat komt op voor de verdachte. Iedere verdachte heeft recht op een advocaat.
5 | Wie vraagt in de rechtszaal een straf voor de verdachte? | De officier van justitie | De advocaat van de verdachte | De getuige van het misdrijf | De griffier van de rechtbank | De officier van justitie vertegenwoordigt het Openbaar Ministerie en eist een straf.
5 | Wat is een verdachte? | Iemand van wie men vermoedt dat hij een strafbaar feit pleegde | Iemand die door de rechter schuldig is verklaard en straf kreeg § Wie schuldig is verklaard, is een veroordeelde. § begrip | Iemand die heeft gezien wat er is gebeurd en dat vertelt § Iemand die iets zag, is een getuige. § begrip | Iemand die aangifte heeft gedaan bij de politie § Wie aangifte doet, is de aangever. § begrip | Een verdachte is nog niet schuldig. Pas als de rechter dat beslist, is iemand veroordeeld.
5 | Wat is de taak van de politie? | Zorgen voor veiligheid, hulp bieden en verdachten opsporen | Straffen uitdelen in de rechtszaal na een proces § Straffen deelt de rechter uit. De politie spoort op en zorgt voor veiligheid. § machten | Wetten maken samen met de regering en de Kamer | Belasting ophalen bij de burgers | De politie handhaaft de openbare orde, helpt mensen en spoort strafbare feiten op. De rechter bepaalt de straf.
5 | Vanaf welke leeftijd kan een kind in Nederland worden vervolgd voor een strafbaar feit? | 12 jaar | 8 jaar | 16 jaar | 18 jaar | Vanaf 12 jaar ben je strafrechtelijk verantwoordelijk. Tot je 18e geldt het jeugdstrafrecht.
5 | Een jongen van 14 bekladt een muur. Wat kan hij krijgen bij een eerste lichte overtreding? | Een Halt-straf, bijvoorbeeld de schade herstellen | Tien jaar gevangenisstraf | Niets, want jongeren zijn nooit strafbaar | Een boete die de school bepaalt | Halt is een alternatieve straf voor jongeren tussen 12 en 18. Je praat over wat je deed en maakt het goed.
5 | Wat is een taakstraf? | Onbetaald werk of een leerstraf in plaats van de cel | Een straf waarbij je een tijdje in de gevangenis zit § In de gevangenis zitten is een celstraf. § begrip | Een bedrag dat je aan de staat moet betalen § Geld betalen is een boete. § geld | Een straf die je ouders van de rechter krijgen § Ouders krijgen geen straf voor wat hun kind doet. § begrip | Een taakstraf kan bestaan uit werken voor de samenleving of het volgen van een cursus.
5 | Wat zijn mogelijke straffen in het strafrecht? | Boete, taakstraf en gevangenisstraf | Alleen strafregels schrijven § Strafregels schrijven is een schoolstraf. § begrip | Een slechter rapport § Een rapport hoort bij school, niet bij de rechter. § begrip | Uit het land gezet worden voor elke overtreding § Uit het land zetten gebeurt niet bij elke overtreding. § begrip | De rechter kan onder meer een geldboete, een taakstraf of vrijheidsstraf opleggen.
6 | Waarom mag de regering niet bepalen wat de rechter beslist? | Rechters zijn onafhankelijk: zo worden burgers eerlijk beoordeeld | Omdat de regering het te druk heeft met andere dingen | Dat mag wel, als de minister het goed uitlegt | Omdat rechters meer verstand hebben van politiek | De onafhankelijke rechter is een kernpunt van de rechtsstaat.
6 | Wat betekent 'iemand is onschuldig tot het tegendeel bewezen is'? | Een verdachte wordt als onschuldig behandeld tot de rechter anders beslist | Iedereen blijft altijd onschuldig, ook na een veroordeling § Na een veroordeling ben je wel schuldig. § begrip | De politie beslist wie schuldig is, de rechter controleert alleen § De rechter beslist over schuld, niet de politie. § machten | Verdachten moeten zelf bewijzen dat ze onschuldig zijn § Het OM moet bewijzen, niet de verdachte. § machten | Dit heet de onschuldpresumptie. Het Openbaar Ministerie moet de schuld bewijzen, niet de verdachte zijn onschuld.
6 | Welk recht heeft een verdachte bij het verhoor door de politie? | Hij hoeft geen antwoord te geven (zwijgrecht) en mag een advocaat spreken | Hij moet alle vragen beantwoorden, anders krijgt hij straf | Hij mag pas een advocaat spreken als de rechter dat toestaat | Hij mag zelf kiezen welke agent hem verhoort | De verdachte heeft zwijgrecht en recht op een advocaat. Dat beschermt tegen dwang.
7 | Je bent het niet eens met de uitspraak van de rechtbank. Wat kun je doen? | In hoger beroep gaan bij het gerechtshof | Naar de Tweede Kamer stappen | Een nieuwe rechter kiezen in dezelfde rechtbank | Niets, een uitspraak is altijd definitief § Veel mensen denken dat het dan klaar is, maar je kunt in hoger beroep. § machten | Bij het gerechtshof kijken andere rechters opnieuw naar de zaak. Daarna is nog cassatie bij de Hoge Raad mogelijk.
7 | Wat is de hoogste rechter van Nederland? | De Hoge Raad | De Raad van State als adviseur § De Raad van State is wel hoogste bestuursrechter, maar niet de hoogste rechter. § machten | Het gerechtshof § Het gerechtshof is hoger beroep, niet de hoogste. § machten | De rechtbank § De rechtbank is de eerste rechter. § machten | De Hoge Raad in Den Haag zorgt dat het recht in heel Nederland op dezelfde manier wordt toegepast (cassatie).
7 | Wat is het verschil tussen strafrecht en civiel recht? | Strafrecht: de staat vervolgt een verdachte; civiel recht: burgers of bedrijven hebben onderling een conflict | Strafrecht: burgers hebben onderling een conflict; civiel recht: de staat vervolgt een verdachte § De begrippen zijn hier omgedraaid. § begrip | Strafrecht gaat over kinderen en jongeren, civiel recht over volwassenen § Beide gelden voor iedereen; voor jongeren is er jeugdstrafrecht. § begrip | Civiel recht gaat over misdaden, strafrecht over contracten en schulden § Andersom: misdaden zijn strafrecht. § begrip | Een diefstal is strafrecht. Een ruzie over een kapotte fiets die je kocht, of een huurconflict, is civiel recht (privaatrecht).
7 | Twee buren hebben ruzie over een schutting. Bij welke rechter komen ze? | Bij de civiele rechter, bijvoorbeeld de kantonrechter | Bij de strafrechter, omdat het om een conflict gaat | Bij de bestuursrechter, omdat de gemeente de schutting toestaat | Bij de officier van justitie, die de straf bepaalt | Dit is een conflict tussen burgers. Kleinere zaken gaan naar de kantonrechter.
8 | Wat is het Openbaar Ministerie? | De organisatie die beslist over vervolging en de straf eist | Het ministerie dat de wetten over strafrecht maakt | De organisatie die de verdachte in de rechtszaal verdedigt § Dat doet de advocaat. Het OM vervolgt en eist de straf. § machten | De rechters die beslissen of een verdachte schuldig is § De rechter beslist. Het OM is de aanklager. § machten | Het OM, met de officieren van justitie, leidt het opsporingsonderzoek en brengt zaken voor de rechter.
8 | Waarom krijgen jongeren vaak een andere straf dan volwassenen? | Bij jongeren staat opvoeding en een nieuwe kans centraal | Jongeren zijn nooit schuldig aan wat ze doen | Volwassenen krijgen alleen boetes, jongeren de cel | Jongeren mogen zelf kiezen welke straf ze krijgen | Het jeugdstrafrecht is gericht op heropvoeding. Jongeren zijn nog in ontwikkeling.
9 | Wat is het verschil tussen een misdrijf en een overtreding in de wet? | Misdrijven zijn ernstiger en kunnen zwaarder worden bestraft | Overtredingen zijn ernstiger en worden altijd met cel bestraft § Andersom: misdrijven zijn ernstiger. § begrip | Misdrijven worden door de bestuursrechter behandeld § Misdrijven gaan naar de strafrechter. § machten | Overtredingen staan in het Wetboek van Strafrecht, misdrijven niet § Beide staan in het Wetboek van Strafrecht. § begrip | Diefstal en mishandeling zijn misdrijven. Fietsen zonder licht is een overtreding.
9 | Welke doelen van straffen zijn er? | Vergelding, afschrikking, de samenleving beschermen en resocialisatie | Alleen geld verdienen voor de staat met hoge boetes | Alleen wraak nemen namens het slachtoffer en de familie | Alleen zorgen dat de rechter tevreden is | Een straf kan verschillende doelen hebben. Welke het zwaarst weegt, verschilt per zaak en is een politieke keuze.
9 | Wat betekent resocialisatie? | Een veroordeelde helpen om na de straf weer goed mee te doen in de samenleving | Een veroordeelde langer opsluiten zodat de samenleving veilig is § Langer opsluiten is beveiliging. Resocialisatie helpt juist bij terugkeer. § begrip | Een veroordeelde een hogere boete geven als hij opnieuw iets doet | Een slachtoffer helpen om schadevergoeding te krijgen | Door hulp bij werk, wonen en gedrag wil men voorkomen dat iemand opnieuw de fout in gaat (recidive).
9 | Wat is bestuursrecht? | Recht over conflicten tussen burgers en de overheid, zoals over een vergunning | Recht over strafbare feiten die de officier van justitie vervolgt § Dat is strafrecht. § begrip | Recht over conflicten tussen burgers onderling, zoals een burenruzie § Dat is civiel recht. § begrip | Recht over de regels voor het bestuur van verenigingen § Verenigingen vallen onder civiel recht. § begrip | Ben je het niet eens met een besluit van de overheid, dan kun je bezwaar maken en daarna naar de bestuursrechter.
10 | Wat is het dilemma tussen rechtsbescherming en rechtshandhaving? | Meer bevoegdheden voor politie en justitie, minder bescherming van burgers | Meer bescherming van burgers betekent dat de politie meer bevoegdheden krijgt § Het is andersom: meer bescherming betekent minder bevoegdheden. § begrip | Rechtshandhaving betekent dat de rechter de wetten zelf mag maken § Rechters maken geen wetten. § machten | Er is geen dilemma: beide worden groter als er meer wetten komen § Er is wel een dilemma: het een gaat ten koste van het ander. § begrip | Bijvoorbeeld cameratoezicht of preventief fouilleren: goed voor de veiligheid, maar het beperkt de privacy. Dit moet steeds worden afgewogen.
10 | De overheid wil telefoons van verdachten makkelijker kunnen hacken. Welke twee waarden botsen hier? | Veiligheid (rechtshandhaving) en privacy (rechtsbescherming) | Solidariteit en gelijkheid tussen alle burgers | Vrijheid van onderwijs en vrijheid van godsdienst | Er botsen geen waarden, alleen belangen | Bij nieuwe opsporingsbevoegdheden weegt het parlement af hoeveel inbreuk op de privacy aanvaardbaar is voor meer veiligheid.
10 | Welk doel van straffen past bij 'iemand die anderen schade deed, moet daarvoor boeten'? | Vergelding | Resocialisatie § Resocialisatie gaat over terugkeer in de samenleving, niet over boeten. § begrip | Speciale preventie | Bescherming | Vergelding gaat ervan uit dat een straf een rechtvaardige reactie is op het kwaad dat is gedaan.
`);

// ===== Domein Waarden en dilemma's (W): vragen per thema =====
// Regel: niveau | vraag | goed antwoord | fout | fout | fout | uitleg
vragen('basiswaarden',`
2 | Wat betekent eerlijk delen? | Iedereen krijgt een goed deel | De sterkste krijgt alles § De sterkste mag niet alles pakken. § groep | Jij krijgt het meest § Jij krijgt niet vanzelf het meest. § begrip | Niemand krijgt iets § Bij delen krijgt iedereen juist iets. § begrip | Eerlijk delen laat zien dat iedereen evenveel waard is.
2 | Een nieuw kind in de klas staat alleen op het plein. Wat doe je? | Vragen of het mee wil spelen | Wachten tot de juf het oplost | Doorspelen met je eigen vrienden | Zeggen dat het zelf vrienden moet zoeken | Door iemand te helpen die erbij wil horen, laat je zien dat je om anderen geeft.
2 | Mag je zelf kiezen met wie je speelt? | Ja, maar je sluit niemand expres buiten | Nee, de juf kiest met wie je speelt | Ja, en je mag kinderen expres weglaten | Alleen als je ouders het goedvinden | Vrijheid betekent dat je zelf mag kiezen, maar zonder anderen pijn te doen.
3 | Wat betekent solidariteit? | Opkomen voor elkaar en elkaar helpen | Alleen aan jezelf denken en voor jezelf zorgen § Alleen aan jezelf denken is het tegenovergestelde. § begrip | Altijd willen winnen, ook van je vrienden § Altijd willen winnen is iets anders dan solidariteit. § begrip | Alles alleen doen zonder hulp te vragen § Solidariteit is juist samen helpen. § begrip | Solidair ben je als je anderen helpt, ook als jij er zelf niets aan hebt.
3 | Iedereen in Nederland mag zeggen wat hij denkt. Welke waarde is dat? | Vrijheid | Solidariteit | Gehoorzaamheid | Spaarzaamheid | Vrijheid van meningsuiting is een belangrijke vrijheid in Nederland.
2 | Noor helpt een klasgenoot die is gevallen. Welke waarde laat Noor zien? | Solidariteit: zorgen voor elkaar | Vrijheid: doen wat je zelf wilt | Gehoorzaamheid: doen wat de juf zegt | Eerlijkheid: de waarheid zeggen | Solidariteit betekent dat je opkomt voor anderen en helpt als iemand het moeilijk heeft.
2 | In de klas mag iedereen meedoen, of je nu jongen of meisje bent. Welke waarde hoort hierbij? | Gelijkwaardigheid | Vrijheid § Vrijheid is zelf kiezen. Iedereen evenveel waard vinden is gelijkwaardigheid. § begrip | Gehoorzaamheid | Eerlijk delen | Gelijkwaardigheid betekent dat iedereen evenveel waard is en gelijk behandeld wordt.
2 | Je mag zelf kiezen welk boek je leest bij het vrij lezen. Welke waarde is dat? | Vrijheid | Solidariteit | Gelijkwaardigheid | Gehoorzaamheid | Vrijheid betekent dat je zelf mag kiezen, zolang je anderen niet schaadt.
2 | Wat betekent respect? | De ander serieus nemen, ook als je het niet met hem eens bent | Doen wat de sterkste in de groep zegt, ook als je het niet wilt § Doen wat de sterkste zegt, is geen respect. § groep | Altijd zorgen dat jij gelijk krijgt in een discussie § Respect gaat niet over gelijk krijgen. § begrip | Zorgen dat iedereen hetzelfde denkt als jij § Respect betekent dat een ander anders mag denken. § mening | Respect betekent dat je de ander waardeert als mens, ook als jullie verschillen.
2 | Wat betekent gelijkwaardig? | Iedereen is evenveel waard | Iedereen is precies hetzelfde § Gelijkwaardig is niet hetzelfde zijn. § begrip | Iedereen is even groot § Lengte heeft niets met waarde te maken. § begrip | Iedereen heeft hetzelfde geld § Geld bepaalt niet hoeveel iemand waard is. § geld | Mensen verschillen, maar zijn even veel waard. Dat is gelijkwaardigheid.
3 | De klas zamelt geld in voor een school in een arm land. Welke waarde past hierbij? | Solidariteit | Vrijheid | Eigenbelang § Eigenbelang is aan jezelf denken. Anderen helpen heet solidariteit. § begrip | Gehoorzaamheid | Met solidariteit zorg je ook voor mensen die je niet kent en het moeilijker hebben.
3 | Welke zin past bij vrijheid? | Ik mag zeggen wat ik denk, zonder anderen te kwetsen | Ik mag alles doen wat ik wil, ook als ik anderen pijn doe | Ik moet altijd doen wat anderen zeggen | Ik mag nooit iets kiezen | Vrijheid heeft grenzen: je vrijheid houdt op waar je een ander schaadt.
3 | Bij gym worden altijd dezelfde kinderen als laatste gekozen. Welke waarde komt in het gedrang? | Gelijkwaardigheid | Vrijheid van godsdienst | Persvrijheid | Spaarzaamheid | Als sommige kinderen steeds buitengesloten worden, worden ze niet gelijkwaardig behandeld.
4 | Wat is verantwoordelijkheid? | Zorgen voor iets of iemand en de gevolgen van je keuzes dragen | Doen wat anderen zeggen, zodat jij niet de schuld krijgt § Je verstoppen achter anderen is geen verantwoordelijkheid. § begrip | Alles zelf doen, zonder hulp van anderen te vragen § Hulp vragen mag; dat is ook verantwoordelijk. § begrip | Zorgen dat je nooit een fout maakt § Iedereen maakt fouten; je draagt dan de gevolgen. § begrip | Als je verantwoordelijkheid neemt, kom je je afspraken na en los je problemen op die je veroorzaakt.
4 | Mensen betalen belasting zodat ook mensen die ziek zijn of geen werk hebben kunnen rondkomen. Welke waarde zie je hier? | Solidariteit | Vrijheid | Eigenbelang | Concurrentie | Door belasting en sociale voorzieningen zorgen we samen voor elkaar: solidariteit.
4 | Welke drie basiswaarden horen bij de democratische rechtsstaat? | Vrijheid, gelijkwaardigheid en solidariteit | Rijkdom, macht en roem | Gehoorzaamheid, orde en tucht | Veiligheid, welvaart en economische groei | Deze drie basiswaarden vormen samen het fundament van de democratische rechtsstaat.
4 | Wat is gelijke behandeling? | Mensen in gelijke situaties op dezelfde manier behandelen | Iedereen precies hetzelfde cadeau of hetzelfde cijfer geven § Gelijk behandelen is niet iedereen hetzelfde geven. § begrip | Iedereen hetzelfde laten denken, kiezen en doen § Mensen mogen verschillend denken. § vrijheid | Alleen je eigen vrienden helpen § Alleen je vrienden helpen is ongelijke behandeling. § groep | Gelijke behandeling betekent dat je niemand voortrekt of achterstelt om wie hij is.
5 | Wat is tolerantie? | Andere meningen en levenswijzen verdragen, ook als je ze zelf niet deelt | Alles goedvinden wat anderen doen, ook als het verboden is § Tolerantie betekent niet dat alles mag. § vrijheid | Zorgen dat iedereen in de groep hetzelfde gaat denken § Tolerantie laat juist verschillen bestaan. § groep | Je eigen mening nooit laten horen, om ruzie te voorkomen § Je mag je mening wel geven, met respect. § vrijheid | Tolerant zijn betekent: je hoeft het niet eens te zijn, maar je accepteert dat de ander anders leeft of denkt.
5 | Hoe maakt de Grondwet de basiswaarde gelijkwaardigheid mogelijk? | Artikel 1 verbiedt discriminatie en eist gelijke behandeling | De Grondwet bepaalt dat iedereen even rijk is § Gelijkwaardig betekent evenveel waard, niet even rijk. § begrip | De Grondwet zegt dat iedereen hetzelfde moet geloven | Dat staat niet in de Grondwet | Artikel 1 vertaalt gelijkwaardigheid naar een recht: gelijke gevallen worden gelijk behandeld.
5 | Welk grondrecht hoort vooral bij de waarde vrijheid? | Vrijheid van meningsuiting | Recht op bijstand | Recht op gezondheidszorg | Recht op huisvesting | Vrijheidsrechten (klassieke grondrechten) beschermen de vrijheid van de burger.
5 | Welk voorbeeld past bij solidariteit in de Nederlandse samenleving? | De AOW: werkenden betalen mee aan het pensioen van ouderen | Iedereen houdt zijn eigen geld en zorgt voor zichzelf | Alleen mensen die zelf betalen, krijgen zorg | Je mag stemmen als je 18 jaar bent geworden | Solidariteit zit in veel voorzieningen: wie het kan, draagt bij voor wie het nodig heeft.
6 | Wat is rechtvaardigheid? | Dat mensen krijgen wat eerlijk is | Dat de sterkste wint § Winnen door kracht is niet rechtvaardig. § groep | Dat iedereen altijd hetzelfde krijgt § Eerlijk is niet altijd hetzelfde. § begrip | Dat de regels nooit veranderen § Regels mogen veranderen als ze oneerlijk zijn. § begrip | Wat eerlijk is, daarover kunnen mensen verschillen: gelijk delen, naar behoefte, of naar prestatie.
6 | Een ouder kind krijgt meer zakgeld dan zijn jongere zusje. Kan dat toch rechtvaardig zijn? | Ja, als het verschil een goede reden heeft, zoals hogere kosten | Nee, alles moet in een gezin altijd precies gelijk zijn § Gelijk behandelen betekent niet altijd precies hetzelfde. Een goede reden kan verschil rechtvaardigen. § begrip | Nee, elk verschil tussen kinderen is een vorm van discriminatie | Alleen als het jongere zusje het zelf goedvindt | Gelijkwaardig is niet altijd gelijk. Ongelijke behandeling kan eerlijk zijn als de situaties verschillen.
7 | Waarom heten vrijheid, gelijkwaardigheid en solidariteit basiswaarden? | Ze vormen historisch het fundament onder de democratische rechtsstaat | Ze staan als woorden op de Nederlandse vlag en het wapen | Ze zijn in 2020 bedacht door de regering voor de scholen | Ze gelden alleen op scholen, niet daarbuiten | Deze waarden komen terug in de Franse Revolutie (vrijheid, gelijkheid, broederschap) en in de grondrechten en de verzorgingsstaat.
7 | Hoe zijn de drie basiswaarden te herkennen in de Nederlandse rechtsstaat? | Vrijheid in klassieke grondrechten, gelijkwaardigheid in artikel 1, solidariteit in sociale grondrechten | Vrijheid in artikel 1, gelijkwaardigheid in sociale grondrechten, solidariteit in het strafrecht | Alle drie staan alleen in de troonrede en niet in de Grondwet | Alleen vrijheid is te herkennen; de andere twee staan nergens | De basiswaarden zijn vertaald in rechten: vrijheidsrechten, gelijke behandeling en sociale rechten.
8 | Hoe kunnen vrijheid en gelijkwaardigheid met elkaar op gespannen voet staan? | Als iemand zijn vrijheid gebruikt om een groep te beledigen | Ze kunnen nooit botsen, want ze betekenen hetzelfde | Als iedereen precies evenveel geld verdient | Als iemand gebruikmaakt van zijn stemrecht | Wat de één als vrije mening ziet, ervaart de ander als discriminatie. Dan moet je afwegen.
8 | Hoe kunnen vrijheid en solidariteit met elkaar botsen? | Hogere belasting voor betere zorg beperkt je vrijheid om je geld te besteden | Ze botsen nooit: wie vrij is, helpt vanzelf anderen § Ze kunnen wel botsen: belasting voor anderen kost jou een deel van je keuzevrijheid. § vrijheid | Vrijheid betekent dat je verplicht bent anderen te helpen | Solidariteit betekent dat niemand nog belasting hoeft te betalen | Hoeveel solidariteit en hoeveel individuele vrijheid: daarover verschillen politieke partijen van mening.
9 | Hoe verschillen politieke stromingen in hun nadruk op de basiswaarden? | Liberalen benadrukken vrijheid, sociaaldemocraten gelijkheid en solidariteit | Liberalen benadrukken solidariteit, sociaaldemocraten vooral vrijheid | Alle partijen vinden precies dezelfde basiswaarde het belangrijkst | Christendemocraten wijzen alle drie de basiswaarden af | Alle democratische partijen onderschrijven de drie waarden, maar ze leggen andere accenten.
10 | Wat bedoelt men met de interpretatie van vrijheid als 'positieve vrijheid'? | De mogelijkheid om je eigen doelen echt te bereiken | Vrijheid van bemoeienis door de overheid en door anderen § Dat is negatieve vrijheid. § vrijheid | Vrijheid om zonder regels alles te zeggen wat je denkt § Vrijheid zonder regels is geen positieve vrijheid. § vrijheid | Vrijheid die je krijgt als je positief denkt over anderen § Positief denken heeft hier niets mee te maken. § begrip | Negatieve vrijheid is vrij zijn van dwang. Positieve vrijheid is in staat zijn je leven vorm te geven. Daar is soms juist overheidshulp voor nodig.
10 | Waarom is gelijkwaardigheid iets anders dan gelijkheid? | Gelijkwaardigheid: gelijke waarde en rechten; gelijkheid kan ook betekenen dat iedereen hetzelfde krijgt | Gelijkheid: gelijke waarde en rechten; gelijkwaardigheid betekent dat iedereen hetzelfde krijgt | Gelijkheid gaat alleen over inkomen, gelijkwaardigheid alleen over afkomst | Ze betekenen hetzelfde; het ene woord is alleen ouder dan het andere | Het nieuwe examenprogramma spreekt bewust van gelijkwaardigheid: mensen verschillen, maar zijn evenveel waard.
`);

vragen('normen',`
2 | Welke norm hoort bij aan tafel eten? | Je wacht tot iedereen eten heeft | Je pakt zelf alles wat je wilt als eerste | Je eet stiekem van het bord van een ander | Je staat op en loopt rond met je bord | Normen zijn gewoontes over hoe je je gedraagt, ook aan tafel.
2 | Je botst per ongeluk tegen iemand aan. Wat is de norm? | Sorry zeggen | Hard weglopen | Lachen | Niets zeggen en doorlopen | Sorry zeggen laat zien dat je rekening houdt met de ander.
2 | Welke norm past bij de waarde 'behulpzaam zijn'? | Je helpt iemand die iets laat vallen | Je kijkt de andere kant op en loopt door | Je lacht om iemand die iets laat vallen | Je wacht tot iemand anders het opraapt | Behulpzaam zijn betekent anderen helpen als dat nodig is.
3 | Je vindt het belangrijk dat de natuur schoon blijft. Welke norm past daarbij? | Je gooit je afval in de prullenbak | Je laat je afval in het park liggen | Je trapt bloemen kapot | Je gooit papiertjes in de sloot | Een schone natuur is een waarde; afval opruimen is de norm die erbij hoort.
3 | Waarom hebben mensen normen? | Zodat ze prettig met elkaar kunnen omgaan | Zodat de sterkste altijd zijn zin krijgt | Omdat de koning het voor iedereen bepaalt | Zodat niemand meer zelf hoeft na te denken | Normen helpen om samen te leven zonder ruzie.
2 | Wat is een waarde? | Iets wat je heel belangrijk vindt | Een cijfer dat je krijgt op je rapport § Een cijfer is geen waarde in deze betekenis. § begrip | Een regel die je van de juf moet volgen § Een regel is een norm, geen waarde. § begrip | Iets wat veel geld kost in de winkel § Hoeveel iets kost, is een prijs. § geld | Waarden zijn dingen die je belangrijk vindt, zoals vriendschap, eerlijkheid of respect.
2 | Wat is een norm? | Een regel voor hoe je je hoort te gedragen | Iets wat je heel belangrijk vindt, zoals vriendschap § Wat je belangrijk vindt, is een waarde. § begrip | Een wet die de regering heeft gemaakt § Een wet maakt de overheid; een norm is vaak ongeschreven. § begrip | Een cijfer voor gedrag op je rapport § Een cijfer voor gedrag is geen norm. § begrip | Een norm is een gedragsregel, zoals 'je zegt sorry als je iemand pijn doet'.
2 | Je vindt eerlijkheid belangrijk. Welke norm past daarbij? | Je spreekt de waarheid | Je bent altijd als eerste klaar | Je deelt nooit iets | Je zegt nooit iets | Normen komen voort uit waarden. Uit de waarde eerlijkheid volgt de norm: niet liegen.
2 | Welke norm past bij de waarde 'beleefdheid'? | Je zegt dank je wel als je iets krijgt | Je duwt voor in de rij | Je roept door de klas | Je pakt spullen zonder te vragen | Beleefd zijn betekent rekening houden met anderen, bijvoorbeeld door te bedanken.
3 | Thuis doe je je schoenen uit bij de deur, bij je vriend niet. Wat zegt dat over normen? | Normen kunnen per gezin verschillen | Een van beide gezinnen doet het fout | Normen zijn overal hetzelfde | Schoenen hebben niets met normen te maken | Elk gezin, elke groep en elk land kan eigen normen hebben.
3 | Je vindt vriendschap belangrijk. Welke norm past daarbij? | Je laat een vriend niet in de steek | Je speelt alleen | Je vertelt geheimen van vrienden door | Je kiest altijd voor jezelf | Uit de waarde vriendschap volgt bijvoorbeeld: je bent trouw aan je vrienden.
4 | Waar leer je normen en waarden van? | Van je ouders, school, vrienden en de media | Alleen uit een boek over goed gedrag | Je wordt ermee geboren, je leert ze niet | Alleen van de politie en de rechter | Je leert normen en waarden door op te groeien in je gezin, op school, van vrienden en via media.
4 | Vroeger was het heel gewoon dat leraren kinderen sloegen. Nu is dat verboden. Wat laat dit zien? | Normen veranderen in de loop van de tijd | Normen veranderen nooit, alleen wetten § Normen veranderen juist vaak, en wetten volgen daarna soms. § begrip | Vroeger hadden mensen helemaal geen normen | Leraren hebben andere normen dan ouders | Normen veranderen mee met de samenleving.
5 | In sommige landen is het beleefd om tijdens het eten te slurpen, in Nederland niet. Wat laat dit zien? | Normen verschillen per cultuur | Slurpen is overal onbeleefd | Mensen in andere landen hebben geen normen | Er is één juiste manier van eten | Wat normaal is, is afhankelijk van de cultuur waarin je opgroeit.
6 | Wat is cultuur? | Alles wat een groep aanleert en deelt: taal, normen en gewoonten | Alleen kunst en muziek, zoals schilderijen en concerten § Cultuur is breder dan alleen kunst. § begrip | Alles wat in een land in de wet staat § Wetten zijn maar een klein deel van cultuur. § begrip | De gewoonten waarmee je geboren wordt § Cultuur leer je, je wordt er niet mee geboren. § groep | Cultuur is aangeleerd, niet aangeboren. Je groeit erin op.
6 | Wat is het verschil tussen een norm en een wet? | Een wet is vastgelegd door de overheid; een norm is vaak ongeschreven | Een norm is vastgelegd door de overheid; een wet is ongeschreven § De begrippen zijn hier omgedraaid. § begrip | Een norm geldt in het hele land, een wet alleen in de stad § Een wet geldt in het hele land. § lagen | Een wet geldt voor volwassenen, een norm voor kinderen § Wetten en normen gelden voor iedereen. § begrip | Sommige normen zijn ook wet geworden (niet stelen), andere niet (opstaan voor ouderen in de bus).
7 | Wat is socialisatie? | Het aanleren van de normen, waarden en gewoonten van je omgeving | Lid worden van een club om veel nieuwe mensen te leren kennen | Het steunen van een socialistische partij bij de verkiezingen § Socialisatie heeft niets met het socialisme te maken. Het gaat om leren hoe je omgeving werkt. § begrip | Het bijhouden van contacten met vrienden via sociale media | Door socialisatie word je een lid van de samenleving. Het begint in het gezin en gaat je hele leven door.
7 | Wat is sociale controle? | Mensen letten op elkaars gedrag en spreken elkaar erop aan | Camera's van de politie op straat en in winkels § Camera's zijn controle door de overheid, niet sociaal. § begrip | De overheid die controleert of je belasting betaalt § Belastingcontrole doet de overheid. § begrip | Een leraar die toetsen nakijkt en cijfers geeft § Toetsen nakijken is geen sociale controle. § begrip | Een boze blik of een compliment zijn vormen van sociale controle. Zo houden groepen hun normen in stand.
8 | Wie zijn socialisatoren? | Personen en groepen van wie je normen en waarden leert, zoals ouders en school | Alleen leraren, omdat de school normen en waarden verplicht onderwijst | Mensen die lid zijn van een socialistische partij of vakbond | Politieagenten en rechters die zorgen dat regels worden nageleefd | Primaire socialisatie gebeurt in het gezin, secundaire op school, bij vrienden, op het werk en via media.
8 | Wat is een sanctie? | Een beloning of straf voor gedrag | Een regel die in de Grondwet staat § Een regel in de Grondwet is geen sanctie. § begrip | Een afspraak tussen twee mensen § Een afspraak is geen beloning of straf. § begrip | Een waarde die je belangrijk vindt § Wat je belangrijk vindt, is een waarde. § begrip | Positieve sancties (een compliment) en negatieve sancties (een straf) zorgen dat mensen zich aan normen houden.
8 | Wat is een subcultuur? | Een groep in de samenleving met eigen normen en gewoonten | De cultuur van een ander land dan Nederland | De cultuur van de grootste groep in de samenleving § Dat is de dominante cultuur. Een subcultuur is een kleinere groep met eigen gewoonten. § begrip | Een groep die geen normen en waarden heeft | Voorbeelden zijn een groep gamers, skaters of een geloofsgemeenschap. Ze delen veel met de grotere cultuur, maar hebben eigen kenmerken.
9 | Wat is een dominante cultuur? | De cultuur van de groep met de meeste invloed in een samenleving | De oudste cultuur die in een land voorkomt § Dominant gaat over invloed, niet over leeftijd. § begrip | De cultuur van de groep met de meeste jongeren § Het aantal jongeren bepaalt het niet. § begrip | Een cultuur die andere culturen met geweld verdrijft § Dominant betekent niet met geweld. § groep | De dominante cultuur bepaalt vaak wat als normaal wordt gezien. Subculturen wijken daar deels van af.
9 | Welke functie heeft cultuur voor een samenleving? | Ze regelt gedrag, geeft houvast en identiteit | Ze zorgt dat iedereen hetzelfde verdient | Ze vervangt de wet | Ze heeft geen functie | Cultuur maakt het samenleven voorspelbaar: je weet wat je van anderen kunt verwachten.
`);

vragen('dialoog',`
2 | Hoe laat je zien dat je goed luistert? | Je kijkt de ander aan en laat hem uitpraten | Je bedenkt alvast wat jij straks gaat zeggen | Je zegt steeds ja en kijkt ondertussen rond | Je vertelt meteen hoe jij het zou doen | Goed luisteren zie je aan je ogen, je houding en geduld.
2 | Je bent boos op een klasgenoot. Wat is slim? | Eerst rustig worden en dan praten | Meteen naar hem toe gaan en duwen | Heel hard gaan schreeuwen | Stiekem iets van hem pakken | Als je eerst rustig wordt, kun je beter praten over het probleem.
2 | Welke zin is een ik-boodschap? | Ik word verdrietig als je mij niet laat meedoen | Jij laat mij nooit meedoen met het spel | Jij doet altijd gemeen tegen mij | Iedereen vindt dat jij niet eerlijk speelt | Bij een ik-boodschap vertel je wat jij voelt, zonder de ander uit te schelden.
3 | Twee kinderen hebben ruzie. Een ander kind helpt ze om samen een oplossing te vinden. Hoe heet dat? | Bemiddelen | Pesten | Stemmen | Straffen | Bij bemiddelen helpt iemand anders om de ruzie op te lossen, zonder partij te kiezen.
3 | Je bent het niet eens met een vriend. Wat is een goede reactie? | Zeggen wat jij denkt en vragen waarom hij het anders ziet | Hem uitlachen om wat hij denkt, zodat hij stopt | Hem dwingen het met jou eens te zijn, anders ben je geen vriend | Niet meer met hem praten of spelen, ook niet morgen | Je mag het oneens zijn. Vraag naar de mening van de ander en leg die van jou uit.
2 | Wat doe je als iemand anders aan het woord is? | Je luistert en laat hem uitpraten | Je praat er alvast doorheen | Je gaat iets anders doen | Je kijkt alleen naar buiten | Goed luisteren laat zien dat je de ander respecteert.
2 | Je hebt ruzie met een vriend over een spel. Wat is een goede eerste stap? | Rustig vertellen wat jij voelt en luisteren naar de ander | Tegen de juf zeggen dat het zijn schuld is | Een ander spel gaan spelen met andere kinderen | Zeggen dat hij gelijk heeft, ook al vind je dat niet | Een ruzie los je op door te praten en te luisteren, niet door te schreeuwen.
2 | Wat is een ik-boodschap? | Je vertelt wat jij voelt, zonder de ander iets te verwijten | Je begint elke zin die je zegt met het woord ik § Het gaat om wat je voelt, niet om het woord ik. § begrip | Je vertelt de ander wat hij allemaal fout doet en waarom § Zo verwijt je de ander iets; dat maakt het erger. § begrip | Je praat de hele tijd alleen over jezelf en je eigen dingen § Een ik-boodschap gaat over een probleem, niet over alles van jou. § begrip | Bijvoorbeeld: 'Ik vind het vervelend als je mijn gum pakt zonder te vragen' in plaats van 'Jij bent altijd zo irritant'.
2 | Welke zin is respectvol als je het niet eens bent? | Ik zie het anders, omdat ... | Wat ben jij dom | Hou je mond | Daar heb jij geen verstand van | Je mag het oneens zijn. Je valt de mening aan, niet de persoon.
3 | Wat is een conflict? | Een ruzie of botsing van meningen of belangen | Een spel met regels en twee teams § Een spel met teams is geen ruzie. § begrip | Een gesprek over het weer van vandaag § Over het weer praten is geen conflict. § begrip | Een feestje met de hele klas § Een feestje is geen conflict. § begrip | Conflicten horen bij het leven. Het gaat erom hoe je ze oplost.
3 | Twee kinderen willen allebei op de schommel. Wat is een goede oplossing? | Om de beurt schommelen | Wie het sterkst is, mag | De schommel weghalen | Allebei boos weglopen | Samen een eerlijke oplossing vinden voorkomt ruzie.
4 | Wat doet een bemiddelaar bij een ruzie? | Hij helpt beide kanten zelf een oplossing te vinden | Hij beslist wie gelijk heeft en wie sorry moet zeggen | Hij vertelt de juf wie er begonnen is | Hij zorgt dat beide kinderen een straf krijgen | Op veel scholen zijn leerlingbemiddelaars die helpen bij ruzies.
4 | Wat is een standpunt? | Wat je vindt over een onderwerp | De plek waar je staat in de klas § Het gaat om wat je vindt, niet om waar je staat. § begrip | Een regel van de school over gedrag § Een schoolregel is geen mening. § begrip | Een feit dat je kunt nakijken § Een feit kun je nakijken; een standpunt is een mening. § mening | Bij een standpunt hoort een argument: waarom vind je dat?
4 | Wat is het doel van een discussie? | Met argumenten de ander proberen te overtuigen | Zo hard mogelijk praten tot je wint § Hard praten maakt je niet gelijk. § begrip | Zorgen dat niemand anders aan het woord komt § In een discussie mag iedereen aan het woord. § vrijheid | Elkaar uitschelden tot iemand stopt § Schelden hoort niet bij een discussie. § groep | In een discussie wissel je argumenten uit. Je mag van mening veranderen als de ander goede argumenten heeft.
4 | Waarom is het goed om te luisteren naar iemand met een andere mening? | Je leert er iets van en begrijpt de ander beter | Zodat je hem daarna kunt uitlachen | Dat is niet nodig, je mening staat al vast | Omdat het moet van de juf of meester | Als je luistert, leer je andere kanten kennen. Misschien verander je zelf ook van mening.
5 | Wat is het verschil tussen een dialoog en een discussie? | In een dialoog wil je elkaar begrijpen, in een discussie overtuigen | In een dialoog probeer je te overtuigen, in een discussie te begrijpen § De begrippen zijn hier omgedraaid. § begrip | In een dialoog praat je met twee mensen, in een discussie met meer § Het aantal mensen maakt het verschil niet. § begrip | Een dialoog is op papier, een discussie doe je hardop § Beide kun je hardop of op papier doen. § begrip | Bij een dialoog stel je vragen en luister je. Bij een discussie verdedig je je standpunt.
5 | Wat doet een mediator? | Hij helpt als neutrale derde een conflict op te lossen | Hij beslist als rechter wie er gelijk heeft | Hij verdedigt één partij, net als een advocaat | Hij schrijft de afspraken op in een wet | Mediation wordt ook gebruikt bij burenruzies, scheidingen en conflicten op het werk.
5 | In de klas wordt gepraat over een gevoelig onderwerp. Welke afspraak helpt om het gesprek veilig te houden? | We luisteren naar elkaar en lachen niemand uit | Wie het hardst praat, heeft gelijk | Je mag iedereen onderbreken als je iets weet | Alleen de leraar mag iets zeggen | Met gespreksregels kan iedereen zijn mening veilig geven.
6 | Wat betekent oordeel uitstellen? | Eerst luisteren en begrijpen, pas daarna een mening vormen | Je mening voor je houden, zodat niemand boos wordt § Je mening houd je niet voor altijd voor je. § begrip | Pas iets vinden als de meeste anderen iets vinden § Je mening hoeft niet te volgen wat anderen vinden. § meerderheid | Een beslissing uitstellen tot een volgende keer § Het gaat om je oordeel, niet om een beslissing uitstellen. § begrip | Door je oordeel uit te stellen, voorkom je dat je iemand verkeerd beoordeelt.
6 | Wat is een perspectief? | Hoe iemand vanuit zijn eigen situatie naar iets kijkt | Een tekening waarop je diepte en afstand ziet § In tekenen betekent het iets anders. § begrip | Een plan voor wat je later wilt worden en hoe § Een plan voor later is een toekomstbeeld. § begrip | Een feit waar iedereen het over eens is § Een perspectief verschilt juist per persoon. § mening | Iemand die naast een snelweg woont, kijkt anders naar een nieuwe weg dan iemand die elke dag in de file staat.
6 | Iemand zegt in een discussie: 'Jij bent te jong om daar iets van te weten.' Wat is daaraan mis? | Hij valt de persoon aan in plaats van het argument | Niets, leeftijd is altijd een sterk argument in een discussie | Hij geeft een feit dat je gewoon kunt nakijken | Hij laat zien dat hij goed luistert | Dit heet op de man spelen. Een goed argument gaat over de inhoud.
7 | Wat is een drogreden? | Een argument dat overtuigend lijkt, maar niet klopt | Een argument dat met bewijs wordt onderbouwd | Een feit dat in de krant heeft gestaan | Een mening waar de meeste mensen het mee eens zijn § Dat veel mensen het ergens mee eens zijn, maakt een argument nog niet sterk of zwak. § mening | Voorbeelden zijn op de man spelen, overhaaste generalisatie ('één keer, dus altijd') en de stroman.
7 | Wat is een manier om een conflict vreedzaam op te lossen? | Onderhandelen en een compromis zoeken | Wraak nemen § Wraak maakt het conflict groter. § groep | De ander bedreigen § Bedreigen is niet vreedzaam. § groep | Het conflict negeren tot het vanzelf weggaat § Negeren lost het meestal niet op. § begrip | Vreedzaam oplossen betekent: praten, luisteren, onderhandelen of hulp van een bemiddelaar.
8 | In een onderhandeling geven twee partijen allebei iets toe. Wat is het voordeel? | Allebei kunnen ze leven met de uitkomst, dus de oplossing houdt langer | Eén partij krijgt alles en de andere hoeft niets meer te doen | Het duurt altijd korter dan als een rechter beslist | Niemand krijgt iets, dus er kan ook geen ruzie meer komen | Een compromis met draagvlak houdt meestal beter stand dan een opgelegde oplossing.
`);

vragen('dilemma',`
5 | Wat is een dilemma? | Een lastige keuze tussen twee dingen die allebei belangrijk zijn | Een makkelijke keuze tussen iets leuks en iets saais § Bij een dilemma is de keuze juist moeilijk. § begrip | Een raadsel waarop maar één goed antwoord is § Bij een dilemma is er niet één goed antwoord. § begrip | Een ruzie tussen twee mensen over een keuze § Een dilemma is een keuze, geen ruzie. § begrip | Bij een dilemma moet je kiezen, terwijl allebei de mogelijkheden iets goeds hebben.
5 | Je vriend heeft iets gestolen en vraagt je niets te zeggen. Waarom is dit een dilemma? | Vriendschap en eerlijkheid botsen | Er is maar één antwoord mogelijk | Het is niet belangrijk | Het gaat alleen over geld | Je wilt trouw zijn aan je vriend, maar ook eerlijk. Die waarden botsen.
5 | Wat doe je bij een afweging? | Je zet de voor- en nadelen naast elkaar | Je kiest het eerste wat in je opkomt | Je laat een ander kiezen | Je gooit een muntje | Een goede afweging maak je door de gevolgen en de belangen van iedereen te bekijken.
5 | De gemeente wil een skatepark, maar de buren zijn bang voor lawaai. Wat is hier aan de hand? | Verschillende belangen botsen | Er is geen probleem | De buren hebben altijd gelijk | De skaters hebben altijd gelijk | Bij veel besluiten spelen verschillende belangen. Bestuurders moeten die afwegen.
6 | Wat is het algemeen belang? | Wat goed is voor de hele samenleving | Wat goed is voor jezelf § Wat goed is voor jezelf, is je eigen belang. § begrip | Wat goed is voor de rijkste mensen § Algemeen betekent voor iedereen, niet alleen de rijken. § geld | Wat de koning wil § De koning bepaalt het algemeen belang niet. § machten | Soms gaat het algemeen belang in tegen het eigenbelang van een groep, bijvoorbeeld bij de aanleg van een weg.
6 | Iemand wil een spotprent publiceren die gelovigen kwetsend vinden. Welke rechten botsen hier? | Vrijheid van meningsuiting en de gelijkwaardige behandeling van gelovigen | Vrijheid van godsdienst en het recht op privacy van de tekenaar | Kiesrecht en de vrijheid van onderwijs | Er botsen geen rechten, want een spotprent is altijd verboden § Een spotprent is in Nederland niet verboden. Daarom moeten de rechten worden afgewogen. § vrijheid | Vrijheid van meningsuiting is breed, maar mensen voelen zich soms gekwetst. Waar de grens ligt, bepaalt uiteindelijk de rechter.
6 | Een bakker weigert een taart te maken voor een bruiloft van twee mannen, vanwege zijn geloof. Welke grondrechten botsen hier? | Vrijheid van godsdienst en het verbod op discriminatie | Kiesrecht en het briefgeheim van de bakker | Recht op onderwijs en recht op vrije keuze van werk | Vrijheid van vereniging en kiesrecht | In Nederland geldt dat een bedrijf klanten niet mag weigeren op grond van seksuele gerichtheid. Het discriminatieverbod weegt hier zwaar.
6 | Waarom is de vrijheid van meningsuiting niet onbeperkt? | Zodat anderen beschermd worden tegen bedreiging, smaad en haatzaaien | Omdat de regering bepaalt welke meningen verstandig zijn | Omdat je alleen een mening mag hebben als je volwassen bent | Hij is wel onbeperkt: je mag altijd alles zeggen | Grondrechten van verschillende mensen moeten naast elkaar kunnen bestaan.
7 | Wat is ethiek? | Nadenken over wat goed en slecht handelen is | Leren hoe de natuur en het menselijk lichaam werken § Dat is biologie. § begrip | Het geheel van wetten dat in een land geldt § Dat is het recht. § begrip | Kennis van de geschiedenis van godsdiensten § Dat is godsdienstgeschiedenis. § begrip | Ethiek helpt om bij dilemma's een beredeneerd oordeel te vormen.
7 | Een school verbiedt petjes in de klas. Een leerling wil een hoofddoek dragen. Mag de school die verbieden met hetzelfde argument? | Nee, een hoofddoek valt onder vrijheid van godsdienst; een verbod vraagt een zwaarwegende reden | Ja, want een hoofddoek is hetzelfde als een petje en valt onder dezelfde regel § Een hoofddoek valt onder godsdienstvrijheid, een petje niet. Dat verschil telt. § vrijheid | Ja, een school mag alle kleding verbieden zonder dat te motiveren | Nee, want ook petjes vallen onder de vrijheid van godsdienst | Een religieus kledingstuk is beschermd. Alleen met een goede reden, zoals veiligheid bij gym of scheikunde, mag het beperkt worden.
7 | De overheid verplicht een vaccinatie niet, maar raadt hem sterk aan. Welke waarden worden hier afgewogen? | Vrijheid over je eigen lichaam en de volksgezondheid | De persvrijheid en het kiesrecht van burgers | De vrijheid van onderwijs en de vrijheid van godsdienst | Het recht op privacy en het briefgeheim | Bij volksgezondheid weegt de overheid de vrijheid van het individu af tegen de bescherming van anderen.
8 | Wat is een moreel oordeel? | Een oordeel over of iets goed of slecht is | Een uitspraak van een rechter over straf § Een rechter oordeelt over de wet. § machten | Een cijfer dat je krijgt voor een toets § Een toetscijfer is geen moreel oordeel. § begrip | Een feit dat je kunt meten of tellen § Een feit kun je meten; een moreel oordeel niet. § mening | Morele oordelen gaan over goed en kwaad. Ze zijn niet waar of onwaar zoals feiten, maar je kunt ze wel goed onderbouwen.
8 | Bij een dilemma kies je de oplossing die voor de meeste mensen het beste uitpakt. Welke manier van redeneren is dat? | Kijken naar de gevolgen | Kijken naar je plicht, wat er ook gebeurt | Doen wat je vrienden doen | Doen wat het snelst is | Redeneren vanuit de gevolgen heet gevolgenethiek of utilisme.
9 | De politie wil een demonstratie verbieden omdat er rellen dreigen. Welk dilemma speelt hier? | Het recht op betoging tegenover de openbare orde en veiligheid | Het recht op onderwijs tegenover de leerplicht | Het kiesrecht tegenover het briefgeheim | Er is geen dilemma, de veiligheid gaat altijd voor § Veiligheid gaat niet automatisch voor. De overheid moet beide belangen afwegen. § vrijheid | De burgemeester mag een demonstratie alleen beperken voor de openbare orde, gezondheid of verkeer, niet vanwege de inhoud.
10 | Volgens de plichtethiek moet je nooit liegen, ook niet om iemand te beschermen. Wat is daarop een kritiek vanuit de gevolgenethiek? | Soms zijn de gevolgen van de waarheid veel schadelijker dan een leugen | Je moet altijd liegen als dat voor jezelf het meeste oplevert | Een plicht geldt alleen als de wet hem ook voorschrijft | De bedoeling telt, dus de gevolgen van liegen zijn niet belangrijk | Ethische theorieën kunnen tot verschillende oordelen leiden. Daarom weeg je bij een dilemma meerdere invalshoeken.
10 | Wat is deugdethiek? | Handelen zoals een goed en wijs mens zou doen | Altijd de regels volgen, wat de gevolgen ook zijn § Dat is plichtethiek. § begrip | Altijd kiezen wat voor de meeste mensen het beste is § Dat is gevolgenethiek, het utilisme. § begrip | Doen wat op dat moment goed voelt § Een gevoel is geen deugd. § begrip | De deugdethiek (Aristoteles) vraagt: wat voor mens wil ik zijn? Moed, rechtvaardigheid en matigheid zijn voorbeelden van deugden.
10 | Bij een besluit over een nieuwe windmolen moet een gemeenteraad kiezen tussen schone energie en de belangen van omwonenden. Hoe heet zo'n afweging tussen individueel en collectief belang? | Een maatschappelijk dilemma | Een rechterlijke uitspraak | Een referendum | Een coalitieakkoord | Bij maatschappelijke dilemma's staan algemeen belang en eigenbelang tegenover elkaar. Het examenprogramma vraagt je die af te wegen en een oordeel te onderbouwen.
`);
vragen('dilemma',`
5 | Je hebt beloofd naar het feestje van je vriendin te gaan, maar je oma is jarig op dezelfde dag. Wat maakt dit een dilemma? | Je wilt allebei je belofte en je familie niet teleurstellen | Er is maar één goede keuze, dus het is makkelijk | Het maakt niet uit wat je doet, niemand merkt het | Je kunt makkelijk eerst naar oma en dan naar het feest | Bij een dilemma botsen twee dingen die je allebei belangrijk vindt. Praten en een oplossing zoeken helpt.
`);

// ===== Domein Samenleven en diversiteit (S): vragen per thema =====
// Regel: niveau | vraag | goed antwoord | fout | fout | fout | uitleg
vragen('identiteit',`
2 | Wat maakt jou bijzonder? | Wat je leuk vindt, wat je kunt en hoe je bent | Alleen hoe je eruitziet, zoals je haar | Alleen hoe goed je bent op school | Alleen wat je ouders voor werk doen | Iedereen is bijzonder door een eigen mix van hobby's, karakter en talenten.
2 | Bij welke groep hoor je als je op voetbal zit? | Bij je voetbalteam | Bij de brandweer | Bij de regering | Bij een orkest | Een sportclub is een van de groepen waar je bij hoort.
2 | Wat is een talent? | Iets waar je goed in bent | Iets wat je vaak moet doen § Iets wat je vaak moet doen, is een taak. § begrip | Iets wat je van de juf krijgt § Een talent krijg je niet van de juf. § begrip | Iets wat je nog niet kunt § Een talent is juist iets wat je goed kunt. § begrip | Ieder kind heeft talenten, zoals tekenen, rekenen of goed luisteren.
3 | Kun je bij een groep horen en toch anders zijn dan de rest? | Ja, in een groep mag iedereen zichzelf zijn | Nee, in een groep moet iedereen hetzelfde zijn | Nee, dan moet je weg | Alleen als je de baas bent | Je hoort bij een groep en blijft toch jezelf.
3 | Hoe kan je identiteit veranderen als je ouder wordt? | Je krijgt nieuwe hobby's, vrienden en ideeën | Je krijgt een andere naam en een ander paspoort | Dat kan nooit, je blijft altijd precies hetzelfde | Je ouders bepalen elk jaar opnieuw wie je bent | Je identiteit groeit mee met wat je meemaakt.
2 | Wat betekent identiteit? | Wie je bent en hoe je jezelf ziet | De naam die op je paspoort staat § Je naam is maar een klein deel van wie je bent. § begrip | Het adres en huisnummer van je huis § Je adres zegt niet wie je bent. § begrip | Het cijfer dat je krijgt voor rekenen § Een cijfer zegt niet wie je bent. § begrip | Je identiteit is wie je bent: wat je leuk vindt, wat je belangrijk vindt en bij welke groepen je hoort.
2 | Bij welke groepen kun je tegelijk horen? | Je gezin, je klas en je sportclub | Maar bij één groep tegelijk § Je kunt bij veel groepen tegelijk horen, zoals je gezin, klas en club. § groep | Alleen bij je gezin | Bij geen enkele groep | Iedereen hoort bij meerdere groepen. Samen maken ze deel uit van wie je bent.
2 | Wat hoort bij jouw identiteit? | Je hobby's, je karakter en wat je belangrijk vindt | Alleen hoe je eruitziet en wat je aanhebt | Alleen de cijfers op je rapport | Alleen de naam van je school | Je identiteit bestaat uit veel dingen tegelijk.
3 | Iedereen in de klas heeft andere hobby's. Wat zegt dat? | Iedereen is uniek | Sommige hobby's zijn fout | Iedereen moet dezelfde hobby nemen | Hobby's zijn niet belangrijk | Verschillen maken iedereen uniek. Dat maakt de klas juist interessant.
4 | Wat is groepsdruk? | Druk van de groep om mee te doen, ook als je dat zelf niet wilt | Druk van de juf om je werk op tijd af te maken § Dat is druk van een volwassene, niet van de groep. § groep | Een groep die samen een wedstrijd wil winnen § Samen willen winnen is geen druk. § groep | Druk die je voelt als je een spreekbeurt moet houden § Zenuwen voor een spreekbeurt zijn geen groepsdruk. § groep | Bij groepsdruk doe je iets omdat de groep het verwacht. Het is sterk om 'nee' te zeggen als je iets niet wilt.
4 | Je vrienden willen een ander kind uitlachen. Jij wilt dat niet. Wat is een goede reactie? | Zeggen dat je niet meedoet en het kind helpen | Toch meedoen om erbij te blijven horen § Meedoen om erbij te horen is groepsdruk. Je kunt ook zelf kiezen. § groep | Wegkijken en doen alsof je niets ziet | Weglopen en er later niets over zeggen | Opkomen voor een ander vraagt moed, maar maakt de groep beter.
4 | Wat is een rolmodel? | Iemand naar wie je opkijkt en van wie je dingen leert | Iemand die de hoofdrol speelt in een film § Een hoofdrol in een film maakt je geen rolmodel. § begrip | Een pop of beeld dat je kunt nabouwen § Een rolmodel is een persoon, geen pop. § begrip | Een regel van de school over hoe je je gedraagt § Een rolmodel is een persoon, geen regel. § begrip | Rolmodellen kunnen ouders, leraren, sporters of influencers zijn. Ze hebben invloed op wie je wordt.
5 | Wat is een rol? | Het gedrag dat bij een positie hoort, zoals leerling of keeper | Een regel die in een groep voor iedereen hetzelfde geldt § Een regel voor iedereen is een norm. § begrip | Een eigenschap waarmee je geboren bent, zoals je oogkleur § Een eigenschap bij je geboorte is geen rol. § begrip | Een taak die je van de juf krijgt voor één dag § Een rol hoort bij een positie, niet bij één dag. § begrip | Iedereen speelt meerdere rollen. Bij elke rol horen verwachtingen.
5 | Wat is je zelfbeeld? | Hoe je zelf over jezelf denkt | Een foto van jezelf § Een foto laat zien hoe je eruitziet. § begrip | Wat anderen van je vinden § Wat anderen van je vinden, is je imago. § begrip | Je spiegelbeeld § Je spiegelbeeld is wat je ziet, niet wat je denkt. § begrip | Je zelfbeeld wordt beïnvloed door ervaringen, door wat anderen zeggen en door sociale media.
5 | Waarom kan je identiteit veranderen als je ouder wordt? | Je maakt nieuwe dingen mee en ontdekt wat je belangrijk vindt | Omdat je identiteit vastligt in je paspoort en dat verandert | Omdat school bepaalt wie je bent en dat elk jaar verandert | Je identiteit kan niet veranderen; die heb je vanaf je geboorte § Je identiteit groeit mee met wat je meemaakt. Die ligt niet vast. § groep | Identiteit groeit mee met je ervaringen.
6 | Op sociale media laat je vaak alleen je mooiste momenten zien. Wat kan dat doen met andermans zelfbeeld? | Ze kunnen denken dat hun eigen leven minder leuk is | Niets, iedereen weet dat het niet echt is | Ze worden er altijd blijer en vrolijker van | Ze gaan daardoor minder op hun telefoon | Vergelijken met een bewerkt beeld kan je zelfbeeld negatief beïnvloeden.
7 | Wat is een rolpatroon? | Een verwachting over hoe iemand zich gedraagt, zoals als man of vrouw | Een rooster waarin staat wie in het gezin welke taak heeft § Een rooster met taken is geen verwachting. § begrip | Een rol die je speelt in een toneelstuk of film § Een toneelrol is iets anders. § begrip | Een regel die in de wet staat over gezinnen § Rolpatronen staan niet in de wet. § begrip | 'Mannen werken, vrouwen zorgen' is een traditioneel rolpatroon. Rolpatronen veranderen in de loop van de tijd.
7 | Wat is wij-zij-denken? | De eigen groep beter vinden en de andere groep vijandig zien | Samenwerken met een andere groep aan een gezamenlijk doel § Samenwerken is juist het tegenovergestelde. § groep | Een wedstrijd waarin twee teams eerlijk tegen elkaar spelen § Eerlijk tegen elkaar spelen is geen wij-zij-denken. § groep | Een eigen mening hebben over een andere groep § Een mening hebben is nog geen wij-zij-denken. § groep | Wij-zij-denken kan leiden tot vooroordelen en uitsluiting.
8 | Wat is een referentiekader? | Alles wat je meemaakte en leerde, waarmee je naar de wereld kijkt | Een lijst met alle bronnen achterin een werkstuk of verslag § Dat is een literatuurlijst. Een referentiekader zit in je hoofd. § begrip | Het boek met alle regels en afspraken van de school | Een kader met de hoofdpunten van een tekst | Mensen met een ander referentiekader kunnen hetzelfde anders zien. Daarom is het goed om andere perspectieven te leren kennen.
8 | Wat zijn persoonlijke kenmerken die invloed hebben op je identiteit? | Bijvoorbeeld je karakter, je talenten en je leeftijd | Bijvoorbeeld je adres en je postcode § Een adres zegt weinig over wie je bent. § begrip | Bijvoorbeeld je telefoonnummer en e-mail § Een telefoonnummer is geen kenmerk van jou. § begrip | Bijvoorbeeld je rapportcijfers van dit jaar § Cijfers veranderen; ze bepalen niet wie je bent. § begrip | Identiteit ontstaat in samenspel tussen persoonlijke kenmerken en je omgeving (socialisatie).
9 | Wat is sociale cohesie? | De mate waarin mensen in een samenleving verbonden zijn | Een sociaal netwerk op internet met veel leden § Een netwerk online is iets anders. § online | Een vereniging waarin buren samenwerken § Een vereniging kan helpen, maar is geen cohesie. § begrip | Een wet die samenwerking tussen gemeenten regelt § Cohesie is geen wet. § begrip | Bij veel sociale cohesie vertrouwen mensen elkaar en voelen ze zich betrokken. Gebrek eraan kan leiden tot eenzaamheid en conflicten.
9 | Waardoor kan sterke cohesie binnen een groep tot minder cohesie tussen groepen leiden? | Mensen richten zich dan vooral op de eigen groep en sluiten anderen uit | Dat kan nooit: sterke groepen werken altijd goed samen | Omdat groepen dan zo groot worden dat ze uit elkaar vallen | Omdat iedereen dan hetzelfde gaat denken als de anderen | Sterke banden binnen een groep (bonding) kunnen samengaan met weinig contact met anderen (bridging).
9 | Welke soorten bindingen houden mensen in een samenleving bij elkaar? | Affectieve, cognitieve, economische en politieke bindingen | Alleen familiebanden en vriendschappen § Familie en vrienden horen erbij, maar ook werk, kennis en politiek binden mensen. § begrip | Alleen economische bindingen zoals werk en geld | Alleen culturele bindingen zoals taal en sport | Gevoel (affectief), gedeelde kennis en ideeën (cognitief), afhankelijkheid door werk en handel (economisch) en gedeelde regels en instituties (politiek).
`);

vragen('diversiteit',`
2 | Kinderen in de klas vieren verschillende feesten. Wat is daaraan leuk? | Je leert over elkaars feesten | Er mag maar één feest bestaan | Je moet elkaar uitlachen | Het is niet leuk | Door verschillen leer je veel over elkaar.
2 | Een klasgenoot praat thuis een andere taal. Wat vind jij daarvan? | Mooi, hij kan twee talen spreken | Dat mag niet in de klas | Dan hoort hij er niet echt bij | Dat is raar, iedereen moet hetzelfde praten | Veel kinderen spreken thuis een andere taal. Dat is juist knap.
2 | Mogen jongens en meisjes allebei voetballen en dansen? | Ja, iedereen mag kiezen wat hij leuk vindt | Nee, voetbal is alleen voor jongens | Nee, dansen is alleen voor meisjes | Alleen met toestemming van de koning | Jongens en meisjes zijn gelijkwaardig en mogen allebei doen wat ze leuk vinden.
3 | Wat is discriminatie? | Iemand slechter behandelen omdat hij anders is | Iemand de waarheid zeggen, ook als het pijn doet | Ruzie maken over wie mag beginnen § Ruzie is iets anders. Discriminatie is iemand slechter behandelen om wie hij is. § groep | Iemand niet als beste vriend kiezen | Discriminatie is niet eerlijk en is in Nederland verboden.
3 | Een kind mag niet meedoen omdat het een bril heeft. Wat vind je daarvan? | Dat is niet eerlijk, iedereen mag meedoen | Dat mag, als de meeste kinderen dat willen | Dat is goed, want het is hun eigen spel | Dat is niet erg, het kind kan iets anders doen | Niemand mag buitengesloten worden omdat hij er anders uitziet.
2 | Wat betekent diversiteit? | Dat er veel verschillende mensen zijn | Dat iedereen precies hetzelfde is § Dat is juist het tegenovergestelde. § groep | Dat er veel boeken in de klas zijn § Diversiteit gaat over mensen, niet over boeken. § begrip | Dat iedereen hetzelfde eten lekker vindt § Diversiteit betekent dat mensen verschillen. § groep | Diversiteit betekent verscheidenheid. Mensen verschillen in afkomst, geloof, uiterlijk en nog veel meer.
2 | In de klas zitten kinderen met ouders uit verschillende landen. Wat is daaraan fijn? | Je kunt van elkaar leren en verschillende gewoonten leren kennen | Dan spreekt iedereen dezelfde taal en zijn er geen verschillen | Dan hoeven kinderen niet meer samen te werken | Dan zijn er meer vakantiedagen voor iedereen | Verschillen maken de klas rijker. Je leert over andere talen, gerechten en feesten.
2 | Een klasgenoot zit in een rolstoel. Hoe zorg je dat hij mee kan doen met een spel? | Een spel kiezen of aanpassen zodat hij meedoet | Hem laten toekijken vanaf de kant | Zeggen dat dit spel niet voor hem is | Hem vragen een ander spel alleen te doen | Meedoen moet voor iedereen mogelijk zijn. Soms is daar een kleine aanpassing voor nodig.
2 | Wat is afkomst? | Uit welk land of welke familie je komt | Waar je naartoe gaat op vakantie § Waar je naartoe gaat, is geen afkomst. § begrip | Hoe laat je thuiskomt § Tijd heeft niets met afkomst te maken. § begrip | Wat je later wilt worden § Wat je later wordt, is je toekomst. § begrip | Iemands afkomst is één van de dingen waarin mensen verschillen.
3 | Wat is een handicap? | Een beperking waardoor sommige dingen lastiger gaan | Een ziekte die je van iemand kunt krijgen § Een handicap is niet besmettelijk. § groep | Een sport die je in een rolstoel doet § Een sport is geen handicap. § begrip | Een slechte eigenschap van iemand § Een handicap is geen slechte eigenschap. § groep | Mensen met een handicap hebben dezelfde rechten als iedereen. Soms hebben ze een aanpassing nodig om mee te kunnen doen.
3 | Welke uitspraak past bij gelijkwaardigheid? | Iedereen hoort erbij, wie je ook bent | Alleen kinderen die op mij lijken zijn leuk | Kinderen uit andere landen tellen minder | Meisjes kunnen niet voetballen | Mensen verschillen, maar iedereen is evenveel waard.
4 | Wat is een levensovertuiging? | Wat iemand gelooft over het leven, met of zonder geloof in een god | Een regel van de school over hoe je je gedraagt | Een plan van een partij voor de verkiezingen | Een mening over je favoriete sport of muziek § Een levensovertuiging gaat over grote vragen over het leven, niet over je smaak. § begrip | Humanisme is een voorbeeld van een levensovertuiging zonder god.
4 | In welke zaken kunnen mensen van elkaar verschillen volgens de kerndoelen burgerschap? | Onder andere godsdienst, afkomst, geslacht en seksuele gerichtheid | Alleen afkomst en huidskleur, de rest telt niet mee | Alleen godsdienst, want daarover gaan de meeste verschillen | Lengte, haarkleur en de school waar je op zit | De kerndoelen noemen deze zeven aspecten van diversiteit. Op al deze gronden mag niet gediscrimineerd worden.
5 | Wat betekent seksuele gerichtheid? | Op wie je verliefd wordt of tot wie je je aangetrokken voelt | Of je je een jongen, een meisje of allebei voelt § Dat is genderidentiteit. § begrip | Welke sport of hobby je het allerliefst doet § Een hobby is geen seksuele gerichtheid. § begrip | De kant waarop je kijkt als je praat § Kijken heeft er niets mee te maken. § begrip | Sommige mensen worden verliefd op iemand van een ander geslacht, anderen op iemand van hetzelfde geslacht of op allebei.
5 | Wat is inclusie? | Iedereen hoort erbij en kan meedoen | Alleen de beste kinderen mogen meedoen § Alleen de beste kinderen laten meedoen is uitsluiting. § groep | Een soort toets § Inclusie is geen toets. § begrip | Een aparte klas voor iedereen § Aparte klassen zijn het tegenovergestelde. § groep | Een inclusieve school of samenleving zorgt dat niemand buiten de boot valt.
5 | Waarom kan diversiteit soms tot spanning leiden? | Mensen hebben andere gewoonten en begrijpen elkaar niet altijd | Omdat verschillen tussen mensen in Nederland verboden zijn | Omdat de wet zegt dat iedereen hetzelfde moet denken | Diversiteit leidt nooit tot spanning, alleen tot plezier § Verschillen zijn mooi, maar kunnen ook botsen als mensen elkaar niet begrijpen. § groep | Verschillen vragen om gesprek en respect. Dan kun je spanningen oplossen.
6 | Wat is een multiculturele samenleving? | Een samenleving waarin mensen met verschillende culturen samenleven | Een samenleving waarin iedereen dezelfde cultuur en taal heeft § Dat is een eenvormige samenleving. § groep | Een land zonder grenzen waar iedereen zomaar mag komen wonen § Multicultureel zegt niets over grenzen. § begrip | Een feest met eten uit veel verschillende landen § Een feest is geen samenleving. § begrip | Nederland is een multiculturele samenleving: er wonen mensen met wortels in meer dan 200 landen.
6 | Wat is een minderheid in de samenleving? | Een kleinere groep die verschilt van de meerderheid | Een groep mensen die jonger is dan achttien jaar § Leeftijd maakt je geen minderheid. § begrip | Mensen die minder geld verdienen dan anderen § Weinig geld verdienen maakt je geen minderheid. § geld | Een partij die bij de verkiezingen weinig zetels kreeg § Een kleine partij is een politieke minderheid. § begrip | Minderheden hebben dezelfde rechten als iedereen. De rechtsstaat beschermt ze tegen de macht van de meerderheid.
6 | Wat is politieke gezindheid? | Wat iemand vindt over hoe het land bestuurd moet worden | Of iemand het leuk vindt om over politiek te praten § Het gaat om wat je vindt, niet of je het leuk vindt. § begrip | Hoe vaak iemand gaat stemmen bij verkiezingen § Hoe vaak je stemt, is geen gezindheid. § begrip | Het beroep van iemand die in de politiek werkt § Een beroep is geen gezindheid. § begrip | Ook vanwege je politieke opvattingen mag je niet gediscrimineerd worden.
7 | Wat is een pluriforme samenleving? | Een samenleving met veel verschillende groepen en opvattingen naast elkaar | Een samenleving waarin iedereen hetzelfde geloof heeft | Een samenleving zonder regels, waar iedereen zijn eigen gang gaat | Een samenleving met veel partijen in het parlement, verder niets § Pluriform gaat over de hele samenleving, niet alleen over partijen. § begrip | In een pluriforme samenleving leven veel groepen naast en met elkaar. Grondrechten zorgen dat dat vreedzaam kan.
7 | Wat is emancipatie? | Een achtergestelde groep krijgt gelijke rechten en kansen | Een groep die rijker en machtiger wordt dan de rest § Rijker en machtiger worden is geen gelijkheid. § groep | Een feest op 5 mei voor de bevrijding van Nederland § Op 5 mei vieren we de bevrijding. § begrip | Een nieuwe wet over belasting en toeslagen § Emancipatie is geen belastingwet. § begrip | Voorbeelden zijn de emancipatie van vrouwen (kiesrecht 1919), van arbeiders en van lhbtiq+-personen.
7 | In 2001 was Nederland het eerste land ter wereld waar iets mogelijk werd voor paren van hetzelfde geslacht. Wat? | Trouwen | Stemmen | Een huis kopen | Naar school gaan | Op 1 april 2001 trouwden in Amsterdam de eerste paren van hetzelfde geslacht.
8 | Wanneer kregen vrouwen in Nederland actief kiesrecht? | In 1919 | In 1848 | In 1945 | In 1970 | Vrouwen mochten vanaf 1917 gekozen worden en kregen in 1919 ook actief kiesrecht.
9 | Wat is sociale ongelijkheid? | Verschillen tussen groepen in kansen, inkomen of opleiding | Verschillen in hobby's en interesses tussen mensen § Verschil in hobby is geen ongelijkheid. Het gaat om ongelijke kansen. § begrip | Verschillen in mening tussen politieke partijen | Verschillen in lengte en uiterlijk tussen mensen | Sociale ongelijkheid gaat over verschillen die het leven van mensen sterk beïnvloeden.
9 | Welke drie vormen van kapitaal bepalen volgens sociologen mede je kansen in de samenleving? | Economisch kapitaal (geld), cultureel kapitaal (opleiding) en sociaal kapitaal (netwerk) | Politiek kapitaal (macht), religieus kapitaal (geloof) en fysiek kapitaal (gezondheid) | Spaargeld, een eigen huis en een vaste baan | Talent, doorzettingsvermogen en geluk | Wie meer van deze kapitalen heeft, heeft vaak meer kansen. Het onderwijs probeert die verschillen te verkleinen.
9 | Wat is het verschil tussen positietoewijzing en positieverwerving? | Toewijzing: positie door geboorte; verwerving: positie zelf verdienen, zoals met een diploma | Toewijzing: positie zelf verdienen; verwerving: positie krijg je door geboorte § De begrippen zijn hier omgedraaid. § begrip | Toewijzing doet de overheid, verwerving de werkgever § Het gaat niet om wie toewijst, maar hoe. § begrip | Er is geen verschil; beide gaan over het kiezen van een beroep § Er is wel verschil: geboorte of eigen inzet. § begrip | In moderne samenlevingen telt positieverwerving zwaarder, maar afkomst blijft invloed hebben op kansen.
10 | Wat zijn verklaringen voor verschillen in leefomstandigheden tussen groepen in Nederland? | Verschillen in opleiding, inkomen, taal, netwerk en discriminatie | Alleen verschillen in hoe hard mensen persoonlijk werken § Hard werken is maar één factor. § groep | Alleen verschillen in het weer en de plek waar mensen wonen § Het weer verklaart deze verschillen niet. § begrip | Er zijn in Nederland geen verschillen in leefomstandigheden § Er zijn wel verschillen tussen groepen. § groep | Het examenprogramma vraagt verschillen te verklaren met meerdere oorzaken, en met bronnen.
10 | Hoe kan de overheid sociale ongelijkheid verkleinen? | Met onderwijs, belasting, toeslagen en het tegengaan van discriminatie | Door scholen te sluiten, zodat iedereen even weinig leert | Door het minimumloon af te schaffen, zodat er meer banen komen | De overheid heeft er geen invloed op, het is een kwestie van geluk § De overheid kan wel invloed hebben, bijvoorbeeld met onderwijs en belasting. § begrip | Over de vraag hoeveel de overheid hierin moet doen, verschillen partijen van mening.
`);

vragen('levensbeschouwing',`
4 | Hoe heet het gebedshuis van christenen? | Een kerk | Een moskee § Een moskee is voor moslims. § begrip | Een synagoge § Een synagoge is voor joden. § begrip | Een tempel § Een tempel is voor bijvoorbeeld hindoes of boeddhisten. § begrip | Christenen komen samen in een kerk.
4 | Hoe heet het gebedshuis van moslims? | Een moskee | Een kerk § Een kerk is voor christenen. § begrip | Een synagoge § Een synagoge is voor joden. § begrip | Een mandir § Een mandir is voor hindoes. § begrip | Moslims bidden in een moskee. Vanaf de minaret wordt soms opgeroepen tot het gebed.
4 | Hoe heet het gebedshuis van joden? | Een synagoge | Een moskee § Een moskee is voor moslims. § begrip | Een kerk § Een kerk is voor christenen. § begrip | Een pagode § Een pagode is voor boeddhisten. § begrip | In de synagoge lezen joden uit de Thora.
4 | Wat is het heilige boek van het christendom? | De Bijbel | De Koran § De Koran is het heilige boek van de islam. Christenen lezen de Bijbel. § begrip | De Thora | De Veda's | De Bijbel bestaat uit het Oude en het Nieuwe Testament.
4 | Wat is het heilige boek van de islam? | De Koran | De Bijbel § De Bijbel is van christenen. § begrip | De Tenach § De Tenach is van joden. § begrip | De Bhagavad Gita § De Bhagavad Gita is van hindoes. § begrip | Volgens moslims is de Koran het woord van God, geopenbaard aan de profeet Mohammed.
4 | Welk feest vieren christenen met Kerstmis? | De geboorte van Jezus | Het einde van de ramadan | Het nieuwe jaar van de joden | Het feest van het licht van de hindoes | Met Kerstmis vieren christenen de geboorte van Jezus.
4 | Welk feest vieren moslims aan het einde van de vastenmaand ramadan? | Het Suikerfeest (Eid al-Fitr) | Pasen, het feest van de opstanding | Chanoeka, het lichtjesfeest | Divali, het lichtfeest | Na een maand vasten vieren moslims het Suikerfeest.
4 | Welk feest vieren joden met kaarsen, acht dagen lang? | Chanoeka | Pinksteren | Divali § Divali is het lichtjesfeest van hindoes. Joden vieren Chanoeka. § begrip | Het Offerfeest | Met Chanoeka steken joden elke dag een kaars meer aan op de chanoekia.
4 | Welk feest vieren hindoes als feest van het licht? | Divali | Kerstmis | Het Suikerfeest | Pesach | Met Divali vieren hindoes de overwinning van het licht op de duisternis.
4 | Wat is een belangrijk idee in het boeddhisme? | Innerlijke rust vinden en lijden verminderen, bijvoorbeeld met meditatie | Elke week op vrijdag naar de moskee gaan om te bidden § Vrijdaggebed in de moskee hoort bij de islam. § begrip | Geloven in één god die de wereld schiep in zes dagen § Schepping in zes dagen staat in de Bijbel. § begrip | Elke dag vasten tot de zon ondergaat, een maand lang § Een maand vasten is de ramadan van de islam. § begrip | Boeddhisten volgen de leer van Boeddha. Meditatie en mededogen zijn belangrijk.
5 | Wat geloven humanisten? | Dat mensen zelf verantwoordelijk zijn voor een goed leven, zonder een god | Dat er veel goden zijn die het leven van alle mensen sturen | Dat je het leven helemaal aan het lot moet overlaten | Dat de Koran het woord van God is en richting geeft aan het leven | Het humanisme is een levensovertuiging. Vrijheid, verantwoordelijkheid en menselijke waardigheid staan centraal.
5 | Wat hebben christendom, jodendom en islam met elkaar gemeen? | Ze geloven in één God en zien Abraham als stamvader | Ze hebben samen hetzelfde heilige boek § Ze hebben elk een eigen heilig boek, maar delen wel Abraham als stamvader. § begrip | Ze vieren allemaal dezelfde feesten | Ze komen alle drie oorspronkelijk uit India | Deze drie heten de abrahamitische godsdiensten.
5 | Wat is de hindoe tempel? | Een mandir | Een synagoge § Een synagoge is voor joden. § begrip | Een kerk § Een kerk is voor christenen. § begrip | Een moskee § Een moskee is voor moslims. § begrip | Hindoes vereren hun goden in een mandir, en vaak ook thuis.
5 | Mag je in Nederland van geloof veranderen of stoppen met geloven? | Ja, dat valt onder de vrijheid van godsdienst | Nee, dat is verboden | Alleen als je ouders het goedvinden en je 21 bent | Alleen met toestemming van de gemeente | Godsdienstvrijheid betekent ook de vrijheid om niet (meer) te geloven.
6 | Wat betekent scheiding van kerk en staat? | De overheid kiest geen godsdienst en godsdiensten besturen niet | Kerken mogen niet meedoen aan het onderwijs en de zorg § Kerken mogen wel scholen en zorg hebben. § vrijheid | Gelovigen mogen geen lid zijn van de regering of de Kamer § Gelovigen mogen gewoon in de regering. § vrijheid | De overheid bepaalt welke godsdienst de beste is § De overheid kiest juist geen godsdienst. § begrip | De overheid is neutraal. Godsdiensten regelen hun eigen zaken.
6 | Wat is een atheïst? | Iemand die niet gelooft dat er een god bestaat | Iemand die in veel goden gelooft § Geloven in veel goden is polytheïsme. Een atheïst gelooft in geen god. § begrip | Iemand die elke week naar de kerk gaat | Een priester | Een agnost weet het niet zeker; een atheïst gelooft niet in een god.
6 | Hoeveel procent van de Nederlanders rekende zich in de laatste jaren niet tot een kerkelijke gezindte of godsdienst? | Ruim de helft | Ongeveer 5% | Iedereen | Ongeveer 10% | Volgens het CBS rekent ruim de helft van de Nederlanders zich niet tot een religieuze groep. Nederland is sterk geseculariseerd.
7 | Wat is secularisatie? | Godsdienst wordt minder belangrijk in de samenleving | Mensen gaan vaker naar de kerk en worden religieuzer § Dat is het tegenovergestelde. § begrip | Er ontstaan nieuwe godsdiensten die oude vervangen § Nieuwe godsdiensten is geen secularisatie. § begrip | Kerk en staat gaan meer samenwerken § Secularisatie gaat niet over samenwerken. § begrip | In Nederland nam de kerkgang sinds de jaren 60 sterk af.
7 | Wat was de verzuiling in Nederland (ongeveer 1900-1965)? | Een verdeling in zuilen (katholiek, protestants, socialistisch, liberaal) | Een periode waarin alle Nederlanders hetzelfde geloof moesten aannemen | Een verdeling in provincies met elk een eigen godsdienst en regering | Een periode waarin kerken en geloofsscholen verboden waren | Binnen je zuil leefde je je hele leven. Bovenaan werkten de leiders van de zuilen samen.
8 | Wat is het verband tussen de vrijheid van onderwijs en levensbeschouwing? | Ouders kunnen kiezen voor een school die past bij hun geloof | Alle scholen moeten een christelijke grondslag hebben | Op school mag niet over geloof gesproken worden | Alleen openbare scholen krijgen geld van de overheid § Ook bijzondere scholen krijgen geld van de overheid, net als openbare scholen. § begrip | Sinds de schoolstrijd en de Pacificatie van 1917 worden openbare en bijzondere scholen gelijk betaald.
9 | Wat is het verschil tussen godsdienst en levensbeschouwing? | Levensbeschouwing is breder: ook overtuigingen zonder geloof in een god | Godsdienst is breder: het omvat ook overtuigingen zonder god § Andersom: levensbeschouwing is het bredere begrip. § begrip | Levensbeschouwing gaat alleen over oosterse godsdiensten § Levensbeschouwing gaat over alle overtuigingen. § begrip | Er is geen verschil: het zijn twee woorden voor hetzelfde § Er is wel verschil: levensbeschouwing is breder. § begrip | Iedereen heeft een levensbeschouwing: een kijk op wat belangrijk is in het leven.
10 | Waarom is godsdienstvrijheid ook een recht van minderheden? | Zonder bescherming kan een meerderheid bepalen wat mensen mogen geloven | Minderheden mogen volgens de wet niet zomaar een geloof hebben | Het geldt alleen voor de grootste kerk van het land, niet voor anderen | Het is alleen een recht van de koning en zijn familie | Godsdienstvrijheid beschermt iedereen tegen dwang van de staat en van de meerderheid.
`);

vragen('discriminatie',`
4 | Wat is discriminatie? | Mensen ongelijk behandelen om wie ze zijn, zoals om hun afkomst | Iemand een mening geven die hij niet leuk vindt om te horen § Een mening geven is geen discriminatie. § mening | Mensen in een spel in verschillende teams zetten om te winnen § Teams maken voor een spel is geen discriminatie. § begrip | Iemand niet uitnodigen voor je verjaardag § Niet uitnodigen is jammer, maar geen ongelijke behandeling om wie iemand is. § begrip | Discriminatie is verboden. Artikel 1 van de Grondwet zegt dat iedereen in gelijke gevallen gelijk behandeld moet worden.
4 | Wat is een vooroordeel? | Een mening over iemand voordat je hem echt kent | Een oordeel dat de rechter uitspreekt | Een feit dat je hebt nagekeken § Een feit kun je controleren. Een vooroordeel is een oordeel zonder dat je iemand kent. § mening | Een compliment voor iemand die je kent | Vooroordelen kloppen vaak niet. Als je iemand leert kennen, kijk je er anders tegenaan.
4 | Een kind mag niet meespelen omdat het een andere taal spreekt. Hoe heet dat? | Uitsluiting | Samenwerking | Een compromis | Een afspraak | Bij uitsluiting wordt iemand bewust buiten de groep gehouden. Dat doet pijn.
4 | Wat is pesten? | Iemand steeds opnieuw pijn doen, uitlachen of buitensluiten | Een keer een grapje maken met elkaar waar je allebei om lacht | Een ruzie die je samen weer goed oplost | Een spel met regels waarbij je kunt verliezen | Bij pesten is er een verschil in macht en gebeurt het vaker. Vertel het altijd aan een volwassene.
4 | Wat kun je doen als je ziet dat iemand gediscrimineerd wordt? | Het slachtoffer steunen en het melden bij een volwassene | Het filmpje bewaren, zodat je later kunt laten zien wat er gebeurde | Doorlopen, want het is niet jouw ruzie | Zelf terugschelden naar degene die discrimineert | Als omstander kun je veel doen: steun geven, er iets van zeggen of hulp halen.
4 | Is 'Alle jongens zijn slecht in tekenen' een feit of een vooroordeel? | Een vooroordeel | Een feit § Je kunt dit niet voor alle jongens controleren. Daarom is het een vooroordeel. § mening | Een wet | Een compliment | Je plakt een eigenschap op een hele groep. Dat klopt niet: er zijn genoeg jongens die goed kunnen tekenen.
5 | Wat is een stereotype? | Een vast beeld over een hele groep, alsof iedereen hetzelfde is | Een feit over één persoon dat je zelf kunt controleren | Een regel die in de wet staat over groepen mensen | Een mening die je zelf hebt bedacht na onderzoek | Stereotypen zijn simpele beelden. Ze kunnen leiden tot vooroordelen en discriminatie.
5 | Wat is racisme? | Mensen minder waard vinden vanwege hun afkomst of huidskleur | Trots zijn op het land waar je bent geboren en opgegroeid | Vinden dat iedereen in een land dezelfde taal moet spreken | Een mening hebben over een ander land | Racisme is een vorm van discriminatie en is in strijd met de gelijkwaardigheid van ieder mens.
5 | Een sollicitant met een buitenlands klinkende naam wordt niet uitgenodigd, terwijl hij dezelfde diploma's heeft. Wat is hier aan de hand? | Discriminatie op de arbeidsmarkt | Een eerlijke keuze op basis van ervaring | Groepsdruk binnen het bedrijf | Een compromis tussen twee kandidaten | Onderzoek laat zien dat dit in Nederland voorkomt. Het is verboden.
5 | Waar kun je discriminatie melden? | Bij een antidiscriminatievoorziening (discriminatie.nl) of bij de politie | Bij de winkel of het bedrijf waar het gebeurde, verder nergens | Alleen bij de juf, verder kun je er niets mee | Nergens, want discriminatie is niet strafbaar § Discriminatie is wel strafbaar en je kunt het altijd melden. § groep | Elke gemeente heeft een antidiscriminatievoorziening. Strafbare discriminatie kun je aangeven bij de politie.
6 | Wat is generaliseren? | Iets wat voor een paar mensen geldt, op een hele groep plakken | Een lijst maken van wat een groep mensen allemaal kan | Iets onderzoeken en dan een conclusie trekken | Een algemene mening vragen aan een hele klas | 'Ik ben één keer opgelicht door iemand uit die stad, dus iedereen daar is oneerlijk' is generaliseren.
6 | Wat is antisemitisme? | Haat of discriminatie tegen joden | Kritiek op de regering van een land | Een mening over godsdienst in het algemeen | Discriminatie van moslims | Antisemitisme heeft een lange geschiedenis en leidde tot de Holocaust. Het komt helaas nog steeds voor.
6 | Wat is homofobie? | Angst voor of afkeer van homoseksuele mensen | Angst voor mensen uit een ander land | Angst voor spinnen en andere kleine dieren | Een mening over hoe gezinnen eruit moeten zien | Homofobie kan leiden tot uitsluiting, pesten en geweld. Discriminatie op grond van seksuele gerichtheid is verboden.
6 | Hoe kan een vooroordeel leiden tot discriminatie? | Als je naar het vooroordeel gaat handelen, bijvoorbeeld iemand niet aanneemt | Een vooroordeel leidt nooit tot iets, het blijft een gedachte § Zodra je naar een vooroordeel handelt, kan het discriminatie worden. § groep | Alleen als je het vooroordeel hardop tegen iemand zegt | Alleen als de politie het vooroordeel heeft vastgelegd | Vooroordeel is denken, discriminatie is doen. Het een kan tot het ander leiden.
7 | Wat is een zondebok? | Een groep of persoon die onterecht de schuld krijgt van problemen | Iemand die de schuld op zich neemt om een ander te helpen | Iemand die de schuldige van een misdrijf aanwijst | Een groep die als eerste een probleem ontdekt | In tijden van crisis worden groepen soms tot zondebok gemaakt. Dat kan leiden tot haat.
7 | Wat is moslimdiscriminatie? | Moslims uitsluiten of anders behandelen om hun geloof | Kritiek op een idee of een religieuze regel | Een vak op school over de islam | Een feestdag die moslims vieren | Discriminatie op grond van godsdienst is verboden. Kritiek op ideeën mag wel, maar mensen uitsluiten niet.
8 | Wat is het verschil tussen kritiek op een geloof en discriminatie van gelovigen? | Kritiek gaat over ideeën en mag; discriminatie behandelt mensen ongelijk en is verboden | Kritiek op een geloof is altijd verboden, omdat het kwetsend is | Discriminatie mag, als je het netjes en beleefd zegt | Er is geen verschil: beide zijn toegestaan onder de vrijheid van meningsuiting | In een democratie mag je ideeën bekritiseren. Mensen ongelijk behandelen om hun geloof mag niet.
8 | Welke processen leiden vaak tot discriminatie? | Stereotypering, vooroordelen en wij-zij-denken | Samenwerking, dialoog en contact § Contact en dialoog verminderen juist discriminatie. § groep | Respect, luisteren en meedenken | Gelijke behandeling en gelijke kansen | Het examenprogramma vraagt deze processen te herkennen en te benoemen.
9 | Wat doet het College voor de Rechten van de Mens? | Het beoordeelt of er verboden onderscheid is gemaakt | Het legt boetes op aan bedrijven die discrimineren | Het maakt de wetten over gelijke behandeling | Het benoemt de rechters van de rechtbanken | Het College geeft oordelen over klachten van discriminatie. Die oordelen zijn niet bindend, maar worden meestal opgevolgd.
9 | Wat is institutioneel racisme? | Ongelijke behandeling die in regels of werkwijzen zit | Racisme van één persoon die anderen uitscheldt | Een wet die racisme in organisaties verbiedt | Een studie aan de universiteit over racisme | Bij de toeslagenaffaire bleek dat de manier van werken bij de Belastingdienst leidde tot discriminatie, onder meer op grond van nationaliteit.
10 | Hoe kan een algoritme discrimineren? | Als het getraind is op gegevens met vooroordelen of kenmerken als nationaliteit gebruikt | Algoritmes kunnen nooit discrimineren, omdat computers geen mening hebben | Alleen als een programmeur bewust een racistische regel schrijft | Alleen als het algoritme door de overheid wordt gebruikt | Digitale systemen zijn niet neutraal. Daarom zijn er regels nodig, zoals in de Europese AI-verordening.
10 | Welke maatregel past bij het tegengaan van discriminatie bij sollicitaties? | Anoniem solliciteren, zodat naam en foto eerst niet zichtbaar zijn | Alleen mensen uit de eigen buurt aannemen, die kent men al | Sollicitaties afschaffen en mensen laten loten | Bij twijfel iemand kiezen die op het team lijkt § Kiezen wie op het team lijkt, kan juist leiden tot discriminatie. § groep | Door anoniem te solliciteren tellen eerst alleen kennis en ervaring. Wel is er discussie over hoe goed dit werkt.
`);

vragen('migratie',`
6 | Wat is migratie? | Verhuizen naar een ander land om daar te gaan wonen | Op vakantie gaan naar een ander land in de zomer | Verhuizen naar een andere straat in je eigen dorp | Een reis maken met de hele school | Migratie is het verplaatsen van mensen over landsgrenzen, voor langere tijd.
6 | Wat is een vluchteling? | Iemand die zijn land ontvlucht voor oorlog of vervolging | Iemand die naar een ander land gaat om te werken | Iemand die in een ander land gaat studeren | Iemand die verhuist omdat het daar warmer is | Vluchtelingen hebben volgens het Vluchtelingenverdrag recht op bescherming.
6 | Wat is een asielzoeker? | Iemand die in een ander land bescherming vraagt | Iemand met een vaste baan in het buitenland | Een toerist die een paar weken blijft | Een student die een jaar in het buitenland leert | Een asielzoeker wacht op het besluit of hij als vluchteling wordt erkend.
6 | Waarom migreren mensen? | Bijvoorbeeld voor werk, studie, liefde, familie of vluchten | Alleen omdat het weer in een ander land beter is | Alleen omdat er in Nederland meer geld te verdienen is | Mensen migreren bijna nooit, de meesten blijven thuis § Migratie is heel gewoon. Mensen verhuizen voor werk, studie, liefde of veiligheid. § begrip | Er zijn pushfactoren (zoals oorlog of armoede) en pullfactoren (zoals werk en veiligheid).
6 | Wat is een immigrant? | Iemand die een land binnenkomt om er te gaan wonen | Iemand die een land verlaat om elders te wonen | Iemand die nooit is verhuisd | Een toerist die een land bezoekt | Immigratie is binnenkomen, emigratie is vertrekken.
6 | Waarom kwamen in de jaren 60 en 70 veel mensen uit Turkije en Marokko naar Nederland? | Ze werden geworven als arbeidsmigranten voor de fabrieken | Ze vluchtten voor een oorlog in hun eigen land | Ze kwamen als studenten naar de universiteit | Ze moesten van de Verenigde Naties naar Nederland | Nederland had veel werk en weinig arbeiders. Velen bleven en lieten later hun gezin overkomen.
6 | Uit welke landen kwamen na de Tweede Wereldoorlog veel migranten door de dekolonisatie? | Indonesië, Suriname en de Antillen | Duitsland, België en Luxemburg | China, Japan en Korea | Marokko, Turkije en Italië | Na de onafhankelijkheid van Indonesië (1949) en Suriname (1975) kwamen veel mensen naar Nederland.
6 | Wat betekent integratie? | Meedoen in de samenleving: taal leren, werk of school, contact | Je eigen taal en cultuur helemaal opgeven en vergeten § Dat is assimilatie. Bij integratie doe je mee en houd je je eigen achtergrond. § begrip | Apart wonen met alleen mensen uit je eigen land | Na een paar jaar teruggaan naar je eigen land | Integratie gaat van twee kanten: nieuwkomers doen mee en de samenleving laat ze meedoen.
7 | Wat is inburgering? | Nieuwkomers leren Nederlands en hoe de samenleving werkt, met een examen | Nieuwkomers krijgen meteen een Nederlands paspoort bij aankomst | Een feest waarbij de gemeente nieuwe inwoners welkom heet | Nieuwkomers mogen pas na tien jaar meedoen in de samenleving | Veel nieuwkomers moeten inburgeren. Gemeenten begeleiden hen daarbij.
7 | Wat is gezinshereniging? | Familieleden laten overkomen naar het land waar je woont | Een familiefeest waarbij iedereen samenkomt | Een verhuizing van het hele gezin binnen Nederland | Een reis om familie in het buitenland te bezoeken | Na de arbeidsmigratie kwamen veel vrouwen en kinderen via gezinshereniging naar Nederland.
7 | Wat is het verschil tussen een vluchteling en een economische migrant? | Een vluchteling vlucht voor gevaar; een economische migrant zoekt werk | Er is geen verschil | Een vluchteling zoekt werk; een migrant vlucht voor gevaar | Een migrant heeft altijd meer rechten dan een vluchteling | Alleen wie vervolgd wordt of gevaar loopt, heeft recht op asiel.
7 | Mogen EU-burgers zomaar in Nederland komen werken? | Ja, door het vrije verkeer van personen in de EU | Nee, ze hebben altijd een werkvisum nodig § Voor EU-burgers geldt vrij verkeer van personen, dus geen werkvisum. § lagen | Alleen in de zomer voor seizoenswerk | Alleen als ze een Nederlandse taaltoets halen | Veel arbeidsmigranten komen tegenwoordig uit EU-landen zoals Polen, Roemenië en Bulgarije.
8 | Wat is assimilatie? | Helemaal opgaan in de nieuwe cultuur en de eigen loslaten | Je eigen cultuur behouden en apart blijven wonen | Een vorm van asiel voor mensen zonder papieren | Een taaltoets die nieuwkomers moeten halen | Integratie laat ruimte voor de eigen achtergrond; assimilatie niet. Nederland streeft naar integratie.
8 | Wat bepaalt het Vluchtelingenverdrag? | Wie een vluchteling is, en dat je hem niet mag terugsturen naar gevaar | Dat iedereen vrij naar elk land mag verhuizen om te werken | Dat landen nooit verplicht zijn om asiel te geven | Dat vluchtelingen in het eerste veilige land moeten blijven wonen | Het verdrag van 1951 is de basis van het asielrecht. Niet-terugsturen heet non-refoulement.
9 | Wat is segregatie? | Groepen leven gescheiden, zoals in aparte wijken of scholen | Groepen werken samen in gemengde wijken en scholen | Nieuwkomers passen zich volledig aan de meerderheid aan | Een wet die regelt waar migranten mogen wonen | Segregatie kan sociale cohesie verminderen. Daarom proberen gemeenten wijken en scholen te mengen.
9 | Waarom verschillen partijen van mening over migratie? | Ze wegen waarden als solidariteit, veiligheid, economie en cultuur anders af | Omdat de Grondwet partijen verplicht om het oneens te zijn | Omdat sommige partijen niet weten hoeveel migranten er zijn | Alle partijen vinden hetzelfde, maar gebruiken andere woorden § Partijen verschillen echt van mening, omdat ze waarden anders afwegen. § mening | Het examenprogramma vraagt standpunten van partijen te vergelijken en te beoordelen.
10 | Welke factoren hebben de huidige pluriforme samenleving in Nederland gevormd? | Dekolonisatie, arbeidsmigratie, gezinshereniging en asiel | Alleen toerisme en studenten uit andere landen | Alleen de handel in de Gouden Eeuw | Alleen de verzuiling en de secularisatie | Eindterm 13 (havo) vraagt deze factoren en actoren uit te leggen.
10 | Wat is een voorbeeld van een (inter)nationaal document waar het Nederlandse asielbeleid op is gebaseerd? | Het VN-Vluchtelingenverdrag en het EVRM | Het verkiezingsprogramma van een partij | De troonrede | De Miljoenennota | Nederland is gebonden aan internationale verdragen. Daarbinnen maakt de politiek eigen keuzes.
`);
vragen('identiteit',`
2 | Sara houdt van tekenen, Milan van voetbal. Wat zegt dat? | Ieder kind is anders en dat is prima | Een van de twee doet het fout | Ze moeten hetzelfde gaan doen | Ze kunnen geen vrienden zijn | Verschillen horen bij wie je bent. Je kunt ook vrienden zijn met iemand die andere dingen leuk vindt.
`);

// ===== Domein Meedoen en geld (M): vragen per thema =====
// Regel: niveau | vraag | goed antwoord | fout | fout | fout | uitleg
vragen('meedoen',`
2 | Hoe kun je helpen in de klas? | De tafels opruimen na het knutselen | Spullen van anderen verstoppen | Door de klas rennen | Je jas op de grond laten liggen | Als iedereen een beetje helpt, is de klas fijn voor iedereen.
2 | Waarom haal je zwerfafval op? | Zo blijft de buurt schoon voor iedereen | Omdat de juf je er een beloning voor geeft | Omdat het een wedstrijd is wie het meeste vindt | Om het daarna in de sloot te gooien | Als jij helpt opruimen, help je de hele buurt.
2 | Wat is een recht? | Iets wat je mag of krijgt | Iets wat je moet doen § Iets wat je moet doen is een plicht. Een recht is iets wat je mag of krijgt. § begrip | Een straf | Een spel | Rechten en plichten horen bij elkaar: je mag iets, en je moet iets.
3 | Je oma kan niet goed lopen. Hoe kun je helpen? | Samen met haar boodschappen doen | Haar vertellen dat ze beter thuis kan blijven | Wachten tot iemand anders haar helpt | Haar zeggen dat ze harder moet oefenen | Helpen in je omgeving is ook meedoen in de samenleving.
3 | Wat doet een collectant? | Geld ophalen voor een goed doel | Brieven en pakjes bezorgen | De straten in de wijk vegen | Kaartjes controleren in de bus | Een collectant gaat langs de deuren om geld op te halen voor een goed doel.
2 | Wat doet een vrijwilliger? | Onbetaald werk voor anderen, zoals bij de sportclub | Werk waarvoor je elke maand heel veel geld krijgt | Werk dat je moet doen als straf van de rechter | Werk dat je alleen voor jezelf doet, thuis | Vrijwilligers zijn belangrijk voor de samenleving. Zonder hen zouden veel clubs en organisaties niet bestaan.
2 | Hoe kun je als kind bijdragen in je buurt? | Zwerfafval opruimen of een buurvrouw helpen | Afval op straat laten liggen voor de gemeente | Alleen binnen spelen en niemand storen | Niets, want kinderen kunnen niets doen § Ook kinderen kunnen helpen, bijvoorbeeld met afval opruimen. § begrip | Ook kleine dingen helpen om de buurt fijn en schoon te houden.
2 | Wat is een plicht? | Iets wat je moet doen | Iets wat je mag doen | Iets wat je wint | Een cadeau | Rechten en plichten horen bij elkaar.
2 | Welke taak heb je als leerling in de klas? | Je eigen werk doen en zorgen voor de spullen | Het rooster en de toetsen voor de klas maken | De juf vertellen wat ze die dag moet doen | De nieuwe boeken voor de klas kopen | Iedereen heeft taken in de klas. Zo zorgen we samen voor een fijne klas.
2 | Wat is een goed doel? | Een organisatie die helpt, zoals bij ziekte of dieren | Een doelpunt dat eerlijk is gemaakt bij voetbal | Een winkel waar je spullen voor school koopt | Een plan van de gemeente voor nieuwe huizen | Goede doelen zamelen geld in om anderen te helpen.
3 | Wat is een vereniging? | Een club van mensen met hetzelfde doel of dezelfde hobby | Een gebouw van de gemeente waar je je paspoort haalt | Een winkel waar veel mensen samen boodschappen doen | Een bedrijf dat geld verdient met sport | Sportclubs, muziekverenigingen en scouting zijn voorbeelden. Leden besturen de vereniging samen.
3 | Bij welk recht hoort de plicht om op tijd op school te komen? | Het recht op onderwijs | Het recht om te stemmen | Het recht op privacy | Het recht op vrije tijd | Je hebt recht op onderwijs. Daarbij hoort de plicht om naar school te gaan en mee te doen.
4 | Welke rol heb je allemaal tegelijk? | Kind, leerling, vriend en buurtbewoner | Maar één rol tegelijk, nooit meer | Alleen de rol van leerling op school | Geen enkele rol, rollen zijn voor volwassenen | Elke rol brengt eigen taken, rechten en plichten mee.
4 | Wat doet de voedselbank? | Gratis eten geven aan mensen die weinig geld hebben | Eten verkopen aan restaurants en hotels | Boeren betalen voor de groente die ze maken | Kijken of supermarkten genoeg eten hebben | De voedselbank werkt met vrijwilligers en voedsel dat bedrijven en mensen geven.
4 | Een klas organiseert een sponsorloop voor een goed doel. Welke waarde laten ze zien? | Solidariteit | Eigenbelang § Eigenbelang is aan jezelf denken. Geld ophalen voor anderen is solidariteit. § begrip | Gehoorzaamheid | Concurrentie | Met acties voor anderen dragen kinderen bij aan de samenleving.
5 | Wat is mantelzorg? | Onbetaald zorgen voor een ziek familielid of een naaste | Betaald werk in een ziekenhuis of verpleeghuis | Een verzekering die betaalt als je ziek bent | Zorgen voor je eigen gezondheid door goed te eten | Ook kinderen en jongeren zijn soms mantelzorger, bijvoorbeeld voor een zieke ouder.
5 | Wat is burgerschap? | Meedoen en bijdragen aan de democratische samenleving | Een Nederlands paspoort hebben en verder niets | Werken bij de gemeente of de overheid | Wonen in een stad in plaats van in een dorp | Burgerschap betekent dat je als burger betrokken bent: je doet mee, je praat mee en je draagt bij.
5 | Een groep jongeren wil een pannaveldje in de wijk. Hoe kunnen ze dat het beste aanpakken? | Een plan maken, handtekeningen verzamelen en naar de gemeente gaan | Zelf een veldje aanleggen in het park, zonder te vragen | Een boze brief aan de buren sturen omdat er niets is | Wachten tot de gemeente er zelf aan denkt | Zo oefenen ze met maatschappelijke betrokkenheid: een idee, steun zoeken en invloed uitoefenen.
6 | Wat is een maatschappelijke organisatie? | Een organisatie die zich inzet voor een doel, zoals het Rode Kruis | Een bedrijf dat producten maakt en verkoopt om winst te maken § Een bedrijf wil winst maken. Een maatschappelijke organisatie zet zich in voor een doel. § begrip | Een ministerie dat het beleid van de regering uitvoert | Een politieke partij die met zetels in de Tweede Kamer zit | Maatschappelijke organisaties werken vaak met vrijwilligers en donaties.
6 | Welke middelen gebruiken maatschappelijke organisaties om iets te veranderen? | Campagnes, acties, lobby, voorlichting en hulp | Ze maken zelf wetten waar iedereen zich aan moet houden | Ze spreken recht als iemand zich niet aan de regels houdt | Ze kiezen de ministers die het beleid maken | Organisaties zetten verschillende middelen in om de samenleving te beïnvloeden.
6 | Welke plicht heb je als volwassen burger in Nederland? | Belasting betalen | Lid worden van een partij | Elke week vrijwilligerswerk doen | Naar de kerk gaan | Belasting betalen is een plicht. Stemmen is in Nederland een recht, geen plicht.
7 | Wat is een maatschappelijke stage? | Een stage waarin je als scholier vrijwilligerswerk doet | Een betaalde bijbaan naast school | Een uitwisseling met een school in het buitenland | Een stage bij een ministerie in Den Haag | Veel scholen hebben een maatschappelijke stage of diensttijd om leerlingen kennis te laten maken met vrijwilligerswerk.
7 | Wat is een maatschappelijke beweging? | Een grote groep die samen opkomt voor verandering | Een politieke partij die met zetels in de regering zit § Een partij met zetels is iets anders. Een beweging is een brede groep burgers. § begrip | Een organisatie van de overheid die beleid uitvoert | Een bedrijf dat winst maakt met duurzame producten | Maatschappelijke bewegingen hebben in de geschiedenis veel veranderd, zoals het vrouwenkiesrecht.
8 | Wat bedoelt men met actief burgerschap? | Zelf bijdragen aan de samenleving, zoals met vrijwilligerswerk | Alleen stemmen bij verkiezingen en verder niets doen | Alleen belasting betalen en je aan de wet houden | Een Nederlands paspoort aanvragen als je achttien wordt | Actief burgerschap gaat verder dan de plichten die de wet oplegt.
9 | Wat is het maatschappelijk middenveld? | Organisaties tussen overheid en burger, zoals verenigingen | De partijen in het midden van het politieke spectrum | De middenklasse met een gemiddeld inkomen | De ambtenaren die tussen minister en burger werken | Het middenveld speelt een grote rol in de Nederlandse samenleving en het overleg met de overheid.
9 | Waarom is vrijwilligerswerk belangrijk voor sociale cohesie? | Mensen ontmoeten elkaar en voelen zich verbonden met de buurt of club | Omdat vrijwilligers betaald worden door de overheid | Omdat vrijwilligerswerk in Nederland verplicht is | Het heeft geen invloed: cohesie is alleen afhankelijk van geld | Vrijwilligerswerk brengt mensen samen die elkaar anders misschien niet zouden ontmoeten.
`);

vragen('duurzaam',`
4 | Wat betekent duurzaam? | Zo leven dat de aarde later ook nog goed is voor iedereen | Iets wat veel geld kost, omdat het van goede kwaliteit is § Duur is niet hetzelfde als duurzaam. Duurzaam gaat over de aarde later. § begrip | Alles zo snel mogelijk gebruiken en daarna nieuw kopen | Alleen spullen kopen die in Nederland zijn gemaakt | Duurzaam betekent ook dat iets lang meegaat.
4 | Wat is recyclen? | Afval opnieuw gebruiken als grondstof voor iets nieuws | Afval verbranden zodat het helemaal weg is en niet meer stinkt | Kapotte spullen weggooien en meteen nieuwe kopen | Afval begraven op een grote vuilnisbelt buiten de stad | Door afval te scheiden (papier, glas, plastic) kan het gerecycled worden.
4 | Hoe kun je zelf energie besparen? | Het licht uitdoen als je een kamer verlaat | De verwarming aanzetten met het raam open | Lang douchen | Alle opladers in het stopcontact laten | Kleine dingen helpen: licht uit, korter douchen, de fiets nemen.
4 | Waarom is het goed om minder voedsel te verspillen? | Voor eten zijn water, energie en land nodig | Omdat weggegooid eten slecht is voor de vuilnisbak | Omdat het verboden is om eten weg te gooien | Het maakt niet uit, eten is overal goedkoop | Veel voedsel wordt weggegooid. Bewust kopen en restjes gebruiken helpt.
5 | Wat is klimaatverandering? | Het klimaat op aarde verandert, vooral door uitstoot van mensen | Het weer dat morgen anders is dan het weer van vandaag § Weer is van dag tot dag. Klimaat gaat over het weer over veel jaren. § begrip | Het verschil in temperatuur tussen de zomer en de winter | Warme en koude jaren die elkaar vanzelf afwisselen | Door het verbranden van olie, gas en kolen komt er meer CO2 in de lucht. De aarde warmt daardoor op.
5 | Wat is duurzame energie? | Energie die niet opraakt, zoals zon, wind en water | Energie uit olie, gas en steenkool uit de grond | Energie die heel duur en moeilijk is om te maken | Energie die je opslaat in een batterij of accu | Duurzame energie raakt niet op en geeft weinig uitstoot.
5 | Wat zijn fossiele brandstoffen? | Olie, gas en steenkool uit de grond | Zon, wind en water | Hout uit het bos en stro | Elektriciteit uit het stopcontact | Fossiele brandstoffen zijn miljoenen jaren geleden ontstaan. Ze raken op en geven CO2-uitstoot.
5 | Waarom is klimaatverandering extra belangrijk voor Nederland? | Een groot deel ligt onder zeeniveau en de zeespiegel stijgt | Nederland heeft veel bergen waar sneeuw smelt | Het wordt in Nederland juist kouder dan in andere landen | Nederland maakt de meeste CO2 van alle landen | Door de stijgende zeespiegel en meer neerslag moeten dijken en waterbeheer worden aangepast.
6 | Wat is biodiversiteit? | De verscheidenheid aan planten en dieren | Een soort bloem die overal groeit § Biodiversiteit gaat over alle soorten planten en dieren, niet over één bloem. § begrip | Een winkel met biologisch eten | Het aantal mensen op de aarde | Biodiversiteit neemt af door verlies van leefgebied, vervuiling en klimaatverandering.
6 | Wat is een ecologische voetafdruk? | Hoeveel ruimte en grondstoffen jouw manier van leven gebruikt | Een afdruk van je schoen op een modderig wandelpad | Het spoor dat een dier achterlaat in het zand of de sneeuw | Een wandelroute door de natuur met borden | Als iedereen leefde zoals de gemiddelde Nederlander, zou er meer dan één aarde nodig zijn.
6 | Waarom is duurzaamheid een maatschappelijk vraagstuk? | Er botsen belangen van mensen nu en later, hier en elders | Omdat het alleen gaat over de natuur en dieren | Omdat iedereen het eens is over wat er moet gebeuren | Omdat alleen bedrijven er iets aan kunnen doen | Bij duurzaamheidsvraagstukken spelen economie, gezondheid, natuur en rechtvaardigheid tegelijk.
6 | Wat is eerlijke handel (fairtrade)? | Handel waarbij boeren een eerlijke prijs en goed werk krijgen | Handel waarbij producten alleen in Nederland worden gemaakt | Handel waarbij de winkel de laagste prijs vraagt | Handel waarbij je geen belasting hoeft te betalen | Een keurmerk laat zien dat een product eerlijk is gemaakt.
6 | Je wilt een nieuwe broek. Wat is de meest duurzame keuze? | Tweedehands kopen of de oude laten repareren | Elke maand een nieuwe goedkope broek kopen | Een broek die maar één keer gedragen kan worden | De oude weggooien | Hoe langer spullen meegaan, hoe minder grondstoffen en energie er nodig zijn.
7 | Wat is het Klimaatakkoord van Parijs (2015)? | Bijna alle landen spraken af de opwarming ruim onder 2 graden te houden | Een wet die benzineauto's in de hele wereld vanaf 2030 verbiedt | Een akkoord tussen Nederland en Frankrijk over landbouw en vis | Een afspraak tussen Europese landen over de zomertijd | In Parijs spraken landen af hun uitstoot te verminderen. Elk land maakt zelf plannen.
7 | Waarom is het moeilijk om afspraken over het klimaat te maken? | Landen hebben andere belangen en kosten en voordelen zijn ongelijk verdeeld | Omdat wetenschappers het niet eens zijn over of het klimaat verandert | Omdat landen nooit samenwerken in internationale verdragen | Het is niet moeilijk: alle landen willen precies hetzelfde | Rijke en arme landen, nu en later, boeren en stedelingen: belangen verschillen. Daarom is klimaatbeleid een politiek vraagstuk.
8 | Wat is een circulaire economie? | Een economie waarin grondstoffen steeds opnieuw worden gebruikt | Een economie waarin alleen in de eigen regio gehandeld wordt | Een economie waarin de overheid alle bedrijven bezit | Een economie die steeds blijft groeien zonder grenzen | In plaats van maken-gebruiken-weggooien worden spullen gerepareerd, hergebruikt en gerecycled.
8 | Wat zijn de duurzame ontwikkelingsdoelen (SDG's)? | 17 doelen van de VN voor 2030, zoals geen armoede en schoon water | Een klimaatverdrag van de EU met regels voor CO2-uitstoot § De SDG's zijn afspraken van de VN, niet van de EU. § lagen | Een lijst van energiebedrijven die duurzaam produceren | Doelen die Nederland alleen voor zichzelf heeft vastgesteld | De SDG's gaan over mens, planeet en welvaart. Ook bedrijven en scholen gebruiken ze.
9 | Wat is klimaatrechtvaardigheid? | Wie het meest bijdraagt aan klimaatverandering, moet ook het meest doen | Iedereen moet precies evenveel betalen, rijk of arm | Een rechtszaak die burgers tegen het weer kunnen beginnen | Alleen landen die het hardst worden getroffen, moeten iets doen | Arme landen stoten vaak weinig uit, maar hebben veel last van de gevolgen. Daarover wordt internationaal onderhandeld.
9 | De rechter bepaalde in de Urgenda-zaak (2019) dat de Nederlandse staat meer moest doen tegen klimaatverandering. Waarom is dat bijzonder? | Een rechter verplichtte de overheid tot beleid, op basis van mensenrechten | Rechters mogen nooit iets zeggen over wat de overheid doet of beslist | Het was een uitspraak van de koning in de troonrede op Prinsjesdag | De zaak ging over een bedrijf, niet over de staat | De Hoge Raad oordeelde dat de staat burgers moet beschermen tegen gevaarlijke klimaatverandering (EVRM). Dit raakt aan de machtenscheiding.
10 | Bij duurzaamheidsvraagstukken spelen 'mensen, planeet en welvaart' (people, planet, prosperity). Wat bedoelt men daarmee? | Een goede oplossing houdt rekening met mensen, milieu en economie | Een oplossing is goed als die de meeste winst oplevert | Een oplossing is goed als die alleen de natuur beschermt | Een oplossing is goed als die vooral Nederland helpt | Duurzaamheidsvraagstukken vragen een afweging tussen verschillende waarden en belangen.
10 | Wie is volgens verschillende politieke opvattingen verantwoordelijk voor een duurzame samenleving? | Daarover verschillen ze: de overheid, bedrijven via de markt of burgers zelf | Iedereen is het eens dat alleen de overheid verantwoordelijk is § Daar zijn ze het juist niet over eens. Stromingen verschillen hierin. § mening | Alleen wetenschappers, omdat zij weten wat er moet gebeuren | Niemand: duurzaamheid regelt zich vanzelf via de natuur | Het examenprogramma vraagt je verschillende opvattingen over individuele en collectieve verantwoordelijkheid te vergelijken.
`);

vragen('geld',`
2 | Waarmee betaal je in Nederland? | Met euro's | Met dollars | Met knikkers | Met plaatjes | In Nederland betaal je met de euro.
2 | Je hebt 10 euro en een boek kost 7 euro. Hoeveel houd je over? | 3 euro | 7 euro | 17 euro | 4 euro | 10 − 7 = 3. Je houdt 3 euro over.
2 | Wat is zakgeld? | Geld dat je van je ouders krijgt om zelf te besteden | Geld dat je op straat of in de winkel vindt | Geld dat je aan de juf geeft voor een uitje | Geld dat je later aan je ouders terug moet geven | Met zakgeld leer je zelf kiezen wat je ermee doet.
3 | Je wilt iets kopen, maar je hebt niet genoeg geld. Wat is slim? | Eerst sparen tot je genoeg hebt | Het pakken zonder te betalen | Het geld van een ander nemen | Huilen in de winkel | Sparen is wachten tot je genoeg geld hebt. Dan hoef je niet te lenen.
3 | Wat is het verschil tussen iets nodig hebben en iets willen? | Wat je nodig hebt, heb je echt nodig om te leven, zoals eten | Er is geen verschil: allebei wil je graag hebben | Iets willen is altijd belangrijker dan iets nodig hebben | Iets nodig hebben is altijd duurder dan iets willen | Eerst betaal je wat je nodig hebt, daarna kijk je wat je nog wilt.
2 | Je hebt 5 euro en wilt iets van 3 euro kopen. Hoeveel houd je over? | 2 euro | 3 euro | 8 euro | 1 euro | 5 − 3 = 2. Je kunt geld maar één keer uitgeven.
2 | Wat is sparen? | Geld bewaren voor later | Geld uitgeven aan snoep | Geld lenen van een vriend | Geld weggeven | Als je spaart, kun je later iets kopen wat duurder is.
2 | Wat zijn inkomsten? | Geld dat je krijgt, zoals zakgeld | Geld dat je uitgeeft § Geld dat je uitgeeft zijn uitgaven. Inkomsten krijg je. § geld | Geld dat je kwijtraakt | Geld dat je nog moet betalen | Inkomsten komen binnen, uitgaven gaan eruit.
2 | Wat zijn uitgaven? | Geld dat je uitgeeft | Geld dat je krijgt | Geld dat je spaart | Geld dat je vindt | Uitgaven zijn alle dingen waar je geld aan besteedt.
2 | Je wilt een spel van 30 euro en krijgt 5 euro zakgeld per week. Wat kun je doen? | Zes weken sparen | Het spel meteen kopen met geleend geld | Het spel pakken zonder te betalen | Niets, het kan nooit | Als je elke week 5 euro opzijzet, heb je na zes weken 30 euro.
3 | Wat is lenen? | Geld krijgen dat je later terug moet betalen | Geld krijgen dat je altijd mag houden | Geld weggeven aan een goed doel | Geld opzijzetten voor later | Wie leent, heeft een schuld tot alles is terugbetaald.
3 | Wat is een schuld? | Geld dat je nog moet terugbetalen | Geld op je eigen spaarrekening § Spaargeld is van jou. Een schuld moet je nog terugbetalen. § geld | Geld dat je cadeau hebt gekregen | Geld dat je in de winkel hebt betaald | Schulden kunnen problemen geven als je ze niet kunt terugbetalen.
3 | Wat is pinnen? | Betalen met je bankpas | Betalen met munten | Geld lenen van de bank | Geld sparen in een spaarpot | Bij pinnen gaat het geld direct van je bankrekening af.
4 | Wat is een budget? | Het bedrag dat je voor iets kunt uitgeven | Een spaarpot waar je geld in stopt | Een rekening die je van de winkel krijgt | Een cadeaubon die je kunt uitgeven | Met een budget weet je hoeveel je mag uitgeven, zodat je niet tekortkomt.
4 | Waarom zijn er in de supermarkt vaak snoep en speelgoed bij de kassa? | Zodat je ze zonder nadenken meeneemt | Omdat het daar het koudst is in de winkel | Omdat de wet zegt dat het daar moet staan | Omdat het bij de kassa goedkoper is | Winkels weten dat je bij de kassa wacht. Daar liggen dingen die je snel even meepakt.
4 | Een game is gratis, maar je kunt in de game dingen kopen. Waar moet je op letten? | Kleine aankopen in de game kunnen samen veel geld kosten | Gratis games kosten nooit geld § Gratis games verdienen vaak geld met kleine aankopen in het spel. § geld | Je mag altijd de bankpas van je ouders gebruiken | Op niets | In-game aankopen (zoals skins of lootboxes) zijn bedoeld om je te laten betalen.
4 | Wat is rente? | Extra geld dat je betaalt als je leent of krijgt als je spaart | Geld dat je elke maand van de overheid krijgt als je spaart | Een boete van de bank als je meer uitgeeft dan je hebt | De prijs die je in de winkel voor iets betaalt | Lenen kost geld door de rente. Sparen levert (een beetje) rente op.
4 | Wat is een abonnement? | Een vaste betaling elke maand of elk jaar voor een dienst | Een product dat je één keer koopt en dan van jou is | Een cadeau dat je elke maand gratis krijgt | Geld dat je leent en later terugbetaalt | Bij abonnementen (bijvoorbeeld voor muziek of een telefoon) betaal je steeds. Ze lopen door tot je opzegt.
4 | Wat is het verschil tussen iets nodig hebben en iets willen? | Nodig heb je om te leven, zoals eten; willen zijn extra wensen | Wat je wilt, is altijd belangrijker dan wat je nodig hebt | Nodig heb je speelgoed; willen is eten en drinken | Er is geen verschil, allebei wil je hebben | Eerst geld uitgeven aan wat je nodig hebt, dan pas aan wat je wilt.
5 | Wat is een impulsaankoop? | Iets kopen zonder erover na te denken | Iets kopen omdat het korting heeft § Korting kan een reden zijn, maar een impulsaankoop doe je zonder na te denken. § geld | Iets kopen dat je echt nodig hebt | Geld opzijzetten voor iets duurs | Tip: wacht een dag. Wil je het dan nog steeds, dan is het geen impulsaankoop.
5 | Een jas kost eerst 60 euro, nu met 25% korting. Wat is de nieuwe prijs? | 45 euro | 35 euro | 50 euro | 15 euro | 25% van 60 is 15. 60 − 15 = 45 euro.
5 | Je krijgt een bericht: 'Je bankrekening wordt geblokkeerd, klik hier en vul je pincode in.' Wat doe je? | Niet klikken en het aan je ouders laten zien: dit is phishing | Snel je pincode invullen, zodat je rekening niet dicht gaat | De link openen om te kijken of het echt van de bank is | Het bericht doorsturen naar je vrienden als waarschuwing | Een bank vraagt nooit om je pincode via een bericht of link.
6 | Wat is het verschil tussen bruto en netto loon? | Bruto is voor de belasting en premies, netto is wat je op je rekening krijgt | Netto is voor de belasting, bruto is wat je op je rekening krijgt | Bruto is je loon per uur, netto is je loon per maand | Bruto is wat je zelf aan de baas moet betalen | Van je brutoloon gaan loonheffing en premies af. Wat overblijft is je nettoloon.
6 | Waarom is achteraf betalen een vorm van lenen? | Je hebt het product al, maar betaalt later: tijdelijk een schuld | Omdat de winkel jou geld leent om meer te kopen | Het is geen lenen, want je betaalt uiteindelijk zelf § Je betaalt wel zelf, maar later. Tot dan heb je een schuld. § geld | Omdat je dan rente krijgt over het bedrag | Als je niet op tijd betaalt, komen er kosten bij. Veel jongeren krijgen zo schulden.
6 | Wat is phishing? | Oplichting met nepberichten of nepsites om gegevens te stelen | Reclame die je te zien krijgt in een gratis app of spel | Een virus dat je computer langzamer maakt en laat vastlopen | Een spel waarin je punten verzamelt | Check altijd de afzender en het webadres. Klik niet op links in verdachte berichten.
6 | Vanaf welke leeftijd mag je in Nederland een bijbaantje hebben, zoals kranten bezorgen? | Vanaf 13 jaar | Vanaf 8 jaar | Vanaf 16 jaar | Vanaf 18 jaar | Vanaf 13 mag je licht werk doen, met regels voor de werktijden. Vanaf 16 mag er meer.
6 | Wat is een loonstrook? | Een overzicht van je loon en wat ervan afgaat | Een papier met een cadeaubon van je werk | Een rekening die je van de winkel krijgt | Het contract dat je tekent met je werkgever | Op je loonstrook zie je je brutoloon, de inhoudingen en je nettoloon.
7 | Wat is een geldezel? | Iemand die zijn bankrekening uitleent aan criminelen | Iemand die heel zuinig is en veel geld spaart | Een medewerker van de bank die geld telt | Iemand die online spullen koopt en niet betaalt § Een geldezel leent zijn bankrekening uit aan criminelen. Dat is strafbaar. § geld | Criminelen vragen jongeren soms hun pas 'even te lenen' voor snel geld. Dat is strafbaar en je kunt een schuld en een registratie krijgen.
7 | Waarom is een lening met een hoge rente duur? | Je betaalt veel meer terug dan je hebt geleend | Je betaalt juist minder terug dan je leende | Je krijgt er elke maand geld bij van de bank | De rente betaalt de bank voor jou terug | Bij een hoge rente wordt lenen snel duur, vooral als je lang over terugbetalen doet.
7 | Wat doe je als je merkt dat je je rekeningen niet meer kunt betalen? | Zo snel mogelijk hulp zoeken, bijvoorbeeld bij schuldhulpverlening | Nog een lening afsluiten om de rekeningen te betalen | Brieven van schuldeisers niet openmaken tot het beter gaat | Eerst wachten tot er een deurwaarder langskomt | Gemeenten bieden gratis schuldhulpverlening. Hoe eerder je hulp zoekt, hoe makkelijker het op te lossen is.
8 | Wat is een BKR-registratie? | Een registratie van leningen en achterstanden | Een registratie van je diploma's bij de overheid | Een spaarrekening die je ouders voor je openen | Een verzekering die betaalt als je schulden hebt | Banken controleren deze registratie voordat ze je geld lenen.
8 | Je verdient 400 euro per maand en geeft 450 uit. Wat is er aan de hand? | Je hebt een tekort van 50 euro per maand | Je houdt elke maand 50 euro over § Je geeft 50 euro meer uit dan je verdient. Dat is een tekort. § geld | Er is niets aan de hand, dat is normaal | Je spaart elke maand 450 euro | Als je uitgaven hoger zijn dan je inkomsten, ontstaat er een tekort. Dan moet je bezuinigen of meer verdienen.
9 | Waarom is financiële zelfredzaamheid belangrijk voor de samenleving? | Mensen met schulden hebben vaker stress, gezondheidsproblemen en hulp nodig | Het is alleen belangrijk voor banken die geld uitlenen | Omdat iedereen in Nederland rijk moet kunnen worden | Het is niet belangrijk: de overheid betaalt schulden altijd terug | Schulden raken niet alleen de persoon zelf, maar ook gezin, werk en de samenleving.
`);

vragen('verzorgingsstaat',`
6 | Wat doet de overheid met belastinggeld? | Ze betaalt er onder meer scholen, wegen, politie en zorg van | Ze geeft het aan de koning en het koninklijk huis | Ze bewaart het voor als er later een crisis komt | Ze geeft het terug aan de mensen die het betaalden | Belastingen zijn de belangrijkste inkomsten van de overheid. Daarmee worden gemeenschappelijke voorzieningen betaald.
6 | Wat is btw? | Belasting die je betaalt als je iets koopt | Een bonus van je werkgever aan het eind van het jaar | Rente die je krijgt op je spaarrekening | Een boete als je te laat betaalt | Btw zit in de prijs van bijna alles wat je koopt. Het algemene tarief is 21%, voor sommige producten 9%.
6 | Wat is kinderbijslag? | Geld van de overheid aan ouders voor hun kinderen | Zakgeld dat je van je ouders krijgt § Kinderbijslag komt van de overheid en gaat naar je ouders. § geld | Een prijs voor kinderen met goede cijfers | Een lening voor jongeren die gaan studeren | Ouders krijgen kinderbijslag voor kinderen tot 18 jaar, ongeacht hun inkomen.
6 | Waarom betalen mensen met een hoger inkomen meer inkomstenbelasting? | De sterkste schouders dragen de zwaarste lasten | Omdat ze bij verkiezingen meer stemmen hebben | Omdat dat in alle landen van de wereld zo is | Dat is niet zo: iedereen betaalt hetzelfde bedrag | Nederland heeft een progressief belastingstelsel: wie meer verdient, betaalt een hoger percentage.
6 | Wat is de AOW? | Pensioen van de overheid voor iedereen vanaf ongeveer 67 jaar | Een uitkering voor jongeren die gaan studeren | Een verzekering die betaalt als je auto kapot is | Een belasting die je betaalt als je een huis koopt | De AOW (Algemene Ouderdomswet, 1957) is een volksverzekering. Werkenden betalen mee aan de AOW van ouderen.
6 | Wat is het minimumloon? | Het laagste loon dat een werkgever mag betalen | Het loon dat een minister verdient | Het zakgeld dat kinderen krijgen | Het hoogste loon dat een baas mag geven | Voor jongeren onder 21 geldt een lager minimumjeugdloon.
6 | Vanaf welke leeftijd moet je in Nederland een zorgverzekering afsluiten? | 18 jaar | 12 jaar § Veel mensen denken dat het eerder moet, maar het geldt vanaf 18 jaar. § geld | 16 jaar | 21 jaar | Tot je 18e ben je gratis meeverzekerd. Daarna moet je zelf een basisverzekering hebben. Met een laag inkomen kun je zorgtoeslag krijgen.
6 | Wat is inkomstenbelasting? | Belasting over het geld dat je verdient | Belasting op spullen die je koopt | Belasting op honden | Een boete van de politie | Werkgevers houden de loonbelasting meestal direct in op je loon.
7 | Wat is een verzorgingsstaat? | Een staat waarin de overheid zorgt voor bestaanszekerheid | Een staat waarin burgers geen belasting betalen omdat alles gratis is | Een staat waarin de overheid alle bedrijven en banen bezit | Een staat waarin families verplicht voor elkaar moeten zorgen | Na de Tweede Wereldoorlog bouwde Nederland de verzorgingsstaat op met wetten als de AOW, de bijstand en de WW.
7 | Wat is de WW? | Een uitkering voor werknemers die hun baan kwijtraken | Een uitkering voor mensen vanaf de AOW-leeftijd | Een uitkering voor mensen die geen enkel inkomen hebben | Een toeslag voor ouders met jonge kinderen | De Werkloosheidswet is een werknemersverzekering: je krijgt tijdelijk een deel van je loon.
7 | Wat is de bijstand? | Een uitkering als je geen ander inkomen of vermogen hebt | Een uitkering voor werknemers die hun baan verliezen § Dat is de WW. Bijstand krijg je als je geen ander inkomen hebt. § begrip | Een lening van de overheid voor studenten | Een pensioen dat je via je werkgever opbouwt | De bijstand (Participatiewet) is het vangnet. De gemeente voert die uit.
7 | Wat is een vakbond? | Een organisatie die opkomt voor de belangen van werknemers | Een organisatie van werkgevers en bedrijven | Een organisatie van de overheid voor werkzoekenden | Een politieke partij die opkomt voor arbeiders | Vakbonden onderhandelen met werkgevers over loon en arbeidsvoorwaarden.
7 | Wat is een toeslag? | Een bijdrage voor huur of zorg bij een laag inkomen | Een extra belasting voor mensen met een hoog inkomen | Een uitkering voor mensen die werkloos zijn geworden | Een boete als je je belasting te laat betaalt | Er zijn onder meer huurtoeslag, zorgtoeslag en kinderopvangtoeslag.
8 | Wat is een cao? | Afspraken tussen werkgevers en vakbonden over loon | Een wet van de regering over het minimumloon | Een uitkering voor werknemers die ziek worden | Een contract tussen één werknemer en zijn baas | Een collectieve arbeidsovereenkomst geldt voor alle werknemers in een bedrijf of sector.
8 | Waarom ontstond na de Tweede Wereldoorlog de verzorgingsstaat? | Na crisis en oorlog wilde men armoede voorkomen en bestaanszekerheid bieden | Omdat de koning na de oorlog meer macht wilde over de burgers | Omdat er na de oorlog geen werk meer was in Nederland | Omdat de Verenigde Staten het verplicht stelden voor hulp | Factoren: de crisis van de jaren 30, de oorlog, economische groei en samenwerking tussen partijen, vakbonden en werkgevers.
9 | Wat is het verschil tussen een volksverzekering en een werknemersverzekering? | Volksverzekering: voor alle inwoners (AOW); werknemersverzekering: alleen voor werknemers (WW) | Volksverzekering: alleen voor werknemers (WW); werknemersverzekering: voor alle inwoners (AOW) | Een volksverzekering sluit je zelf af, een werknemersverzekering regelt de staat | Er is geen verschil; beide betaalt de werkgever volledig | Daarnaast zijn er sociale voorzieningen, zoals de bijstand, die uit belastinggeld worden betaald.
9 | Welk sociaal grondrecht ligt ten grondslag aan de verzorgingsstaat? | Bestaanszekerheid en spreiding van welvaart (artikel 20) | De vrijheid van meningsuiting (artikel 7) | Het brief- en telecommunicatiegeheim (artikel 13) | Het actief en passief kiesrecht (artikel 4) | Sociale grondrechten zijn de juridische basis van de verzorgingsstaat.
9 | Welke waarde ligt vooral ten grondslag aan de verzorgingsstaat? | Solidariteit | Vrijheid van godsdienst | Concurrentie | Gehoorzaamheid | Sterke schouders dragen de zwaarste lasten: wie het kan, betaalt mee voor wie het nodig heeft.
10 | Wat is de participatiesamenleving? | Burgers nemen meer zelf verantwoordelijkheid en leunen minder op de overheid | De overheid neemt meer taken over en regelt alle zorg § Het is juist andersom: burgers doen meer zelf en de overheid minder. § begrip | Burgers moeten verplicht meedoen aan verkiezingen en referenda | Bedrijven betalen alle zorg en uitkeringen in plaats van de overheid | De term werd bekend in de troonrede van 2013. Voorstanders zien meer eigen kracht, critici zien een terugtredende overheid.
10 | Waarom staat de verzorgingsstaat onder druk? | Door vergrijzing, stijgende zorgkosten en discussie over wat de overheid betaalt | Omdat er steeds minder mensen ziek worden en uitkeringen overbodig zijn | Omdat de Grondwet sinds kort een verzorgingsstaat verbiedt | Omdat de EU de lidstaten verbiedt om uitkeringen te geven | Meer ouderen en hogere zorgkosten maken de verzorgingsstaat duurder. Partijen verschillen in hun oplossingen.
10 | Wat is herverdeling van inkomen? | Via belasting en uitkeringen geld van hoge naar lage inkomens verschuiven | Zorgen dat iedereen in het land precies hetzelfde salaris krijgt | Geld van arme naar rijke mensen verschuiven via subsidies | Het eerlijk verdelen van een erfenis tussen familieleden | Hoeveel herverdeling wenselijk is, is een kernvraag in de politiek: links wil meer, rechts minder.
10 | Een partij wil uitkeringen verlagen om werken aantrekkelijker te maken. Welke opvatting over de verzorgingsstaat past daarbij? | Meer nadruk op eigen verantwoordelijkheid en prikkels om te werken | Meer nadruk op solidariteit en juist hogere uitkeringen | Alle belastingen afschaffen zodat iedereen meer overhoudt | Geen enkele opvatting, het is alleen een rekensom | Het examenprogramma vraagt politieke discussies over de verzorgingsstaat te herkennen en te vergelijken.
`);
vragen('duurzaam',`
4 | Welke manier van naar school gaan is het meest duurzaam? | Lopen of fietsen | Met de auto, ook als het dichtbij is | Met een taxi | Met een scooter | Lopen en fietsen kosten geen brandstof en zijn ook nog gezond.
`);

// ===== Domein Nieuws en media (N): vragen per thema =====
// Regel: niveau | vraag | goed antwoord | fout | fout | fout | uitleg
vragen('nieuws',`
4 | Wat is een feit? | Iets wat waar is en wat je kunt controleren | Iets wat veel mensen vinden en zeggen | Iets wat in een spannend filmpje staat | Iets wat je zelf heel zeker denkt | 'Amsterdam is de hoofdstad van Nederland' is een feit. Dat kun je nakijken.
4 | Wat is een mening? | Wat iemand vindt | Iets wat je kunt meten | Een feit uit de krant | Een wet | 'Amsterdam is de mooiste stad' is een mening. Een ander kan dat anders vinden.
4 | Is 'Voetbal is de leukste sport' een feit of een mening? | Een mening | Een feit § Niet iedereen vindt voetbal het leukst. Daarom is het een mening. § mening | Een wet | Een regel | Of iets leuk is, vindt ieder voor zich. Dat is een mening.
4 | Is 'De Tweede Kamer heeft 150 leden' een feit of een mening? | Een feit | Een mening | Een gevoel | Een gerucht | Dit kun je controleren, bijvoorbeeld op de website van de Tweede Kamer.
4 | Wat doet een journalist? | Nieuws verzamelen, controleren en vertellen | Reclame maken voor producten | Berichten delen die veel likes hebben | Zijn eigen mening vertellen | Een goede journalist controleert zijn bronnen en laat verschillende kanten zien.
4 | Wat is een bron? | De plek waar informatie vandaan komt | Een mening over een bericht in de krant | Een plaatje dat bij het nieuws hoort | De kop die boven een bericht staat | Een bron kan een persoon, boek, website of krant zijn. Hoe betrouwbaar is de bron?
4 | Waar vind je nieuws dat speciaal voor kinderen gemaakt is? | Bijvoorbeeld het Jeugdjournaal | In reclamefolders van winkels | Op een site met spelletjes | In een stripboek uit de bieb | Het Jeugdjournaal legt het nieuws uit op een manier die kinderen begrijpen.
4 | Waarom is het goed om nieuws uit meerdere bronnen te halen? | Dan kun je vergelijken en zie je meer kanten | Omdat één bron altijd liegt en de andere niet | Dan krijg je sneller het nieuws van vandaag | Omdat je dan niet zelf hoeft na te denken | Door te vergelijken zie je beter wat klopt en wat iemands mening is.
5 | Wat is persvrijheid? | Journalisten mogen vrij berichten, zonder dat de overheid vooraf iets bepaalt | Journalisten mogen alles verzinnen wat ze willen, ook over echte mensen | De overheid betaalt alle kranten, zodat ze voor iedereen gratis zijn | Journalisten schrijven wat de regering vooraf goedkeurt | Persvrijheid is een kenmerk van een democratie. Ze valt onder de vrijheid van meningsuiting.
5 | In een nieuwsbericht staat: 'De burgemeester heeft gisteren een nieuw zwembad geopend. Het is het mooiste zwembad van het land.' Welk deel is een mening? | Het is het mooiste zwembad van het land | De burgemeester heeft gisteren een zwembad geopend | Het zwembad is nieuw | Er is een burgemeester | 'Het mooiste' is een oordeel. In een goed nieuwsbericht staan feiten; meningen staan in een column of commentaar.
5 | Waarom is een vrije pers belangrijk in een democratie? | Burgers kunnen goed geïnformeerd kiezen en de macht wordt gecontroleerd | Zodat kranten en omroepen genoeg geld verdienen met reclame en abonnementen | Zodat de regering via de pers kan uitleggen wat iedereen moet denken § De pers controleert de regering juist, en laat haar niet vertellen wat je moet denken. § mening | Dat is niet belangrijk, de overheid informeert zelf | Journalisten worden wel de 'waakhond van de democratie' genoemd.
6 | Wat is censuur? | De overheid bepaalt wat wel en niet gepubliceerd mag worden | Een journalist schrijft een kritisch stuk over een film | Een krant kiest zelf welk nieuws op de voorpagina komt | Een website haalt een bericht met een fout weg | In Nederland is censuur vooraf verboden (artikel 7 Grondwet). In sommige landen is het gewoon.
6 | Wat betekent objectief? | Zonder eigen mening, met alle kanten | Met een duidelijke eigen mening erbij | Alleen de goede kanten van het verhaal | Zo kort en snel mogelijk vertellen | Volledig objectief is moeilijk. Daarom is het belangrijk om bronnen te vergelijken.
6 | Wat is het verschil tussen een nieuwsbericht en een column? | Een nieuwsbericht brengt feiten; in een column geeft iemand zijn mening | Een column brengt feiten; in een nieuwsbericht geeft iemand zijn mening | Een column is altijd nepnieuws dat de krant verzint | Er is geen verschil: beide staan in de krant | Kranten scheiden nieuws en opinie, zodat de lezer weet wat hij leest.
6 | Een krant zet een nieuwsbericht op de voorpagina met een grote foto. Wat zegt dat? | De krant vindt dit nieuws belangrijk of interessant | Het nieuws is zeker waar, want het staat vooraan § Vooraan staan betekent belangrijk vinden, niet dat het zeker waar is. § mening | Het is reclame, want het is groot gedrukt | De journalist is het met het nieuws eens | Media maken keuzes: wat komt op de voorpagina, wat niet? Dat heet selectie.
7 | Wat is nieuwswaarde? | Hoe belangrijk of interessant iets is om nieuws te zijn | Hoeveel geld een krant verdient aan een bericht | Hoeveel lezers een nieuwssite elke dag heeft | Hoe snel een bericht na het gebeuren verschijnt | Dichtbij, nieuw, belangrijk, verrassend en met bekende personen: dat verhoogt de nieuwswaarde.
7 | Wat is hoor en wederhoor? | Een journalist laat beide partijen aan het woord | Een journalist luistert alleen naar de politie | Een interview met de koning | Een radioprogramma | Bij hoor en wederhoor krijgt iemand over wie iets beweerd wordt de kans om te reageren.
7 | Wat is de publieke omroep? | Omroepen die met overheidsgeld programma's maken voor iedereen | Commerciële zenders die hun geld met reclame verdienen | Een zender die door één politieke partij wordt betaald | Een website waarop iedereen zelf filmpjes zet | De publieke omroep moet onafhankelijk en veelzijdig zijn.
8 | Wat is framing? | Een onderwerp in een richting sturen door woordkeuze of beeld | Een nepfoto maken met een computerprogramma | Een bericht volledig verzinnen om mensen te misleiden § Volledig verzinnen is nepnieuws. Framing kleurt echte informatie door woordkeuze. § mening | Bepalen welk nieuws vandaag op de voorpagina komt | Spreek je van 'gelukszoekers' of 'nieuwkomers'? Woorden sturen hoe je over iets denkt.
8 | Welk woordpaar laat framing zien bij hetzelfde onderwerp? | 'Belastingverhoging' tegenover 'een eerlijke bijdrage' | 'Maandag' tegenover 'de dag na zondag' | 'Wet' tegenover 'regel die de overheid maakt' | 'Kabinet' tegenover 'regering' | Dezelfde maatregel kan negatief of positief worden geframed.
9 | Waarom zijn pluriforme media belangrijk voor een democratie? | Met veel verschillende media komen veel meningen en kanten aan bod | Met meer media is er meer reclame en dus meer geld voor de overheid | Met veel media kan één partij makkelijker zijn boodschap verspreiden | Het maakt niet uit, zolang er één publieke omroep is | Pluriformiteit voorkomt dat één bron bepaalt wat iedereen weet en denkt.
9 | Hoe beïnvloeden media de politieke agenda? | Door aandacht te geven aan een probleem, waarop politici reageren | Media stemmen mee over wetten in de Tweede Kamer | Media benoemen ministers via peilingen | Media hebben geen invloed, politici volgen hun programma | Media, publiek en politiek beïnvloeden elkaar. Politici gebruiken media ook om burgers te bereiken.
10 | Wat is medialogica? | Media kiezen vooral wat nieuw, spannend, persoonlijk en goed in beeld te brengen is | Media kiezen het nieuws dat de regering het belangrijkst vindt | Media brengen alle onderwerpen in volgorde van maatschappelijk belang § Media kiezen niet op belang alleen. Spanning en beeld tellen zwaar mee. § mening | Media volgen een wettelijke regel die bepaalt wat nieuws is | Door medialogica gaan politici zich ook aanpassen: korte, pakkende uitspraken en conflicten krijgen meer aandacht.
10 | Wat is het verband tussen het verdienmodel van media en de nieuwskeuze? | Media die van kliks leven, kiezen vaker voor opvallend nieuws | Er is geen verband: elke krant kiest hetzelfde nieuws | Media krijgen geld van de regering voor elk artikel | Alleen de publieke omroep verdient geld aan nieuws | Het examenprogramma noemt verdienmodellen van media als factor in de berichtgeving.
`);

vragen('online',`
2 | Wat doe je als je op internet iets ziet waar je van schrikt? | Het meteen aan een volwassene vertellen | Het geheimhouden voor iedereen, ook voor je ouders | Het doorsturen naar je vrienden om te laten zien | Er nog wat langer naar kijken | Een volwassene kan je helpen als je iets naars ziet.
2 | Mag je zomaar je adres op internet zetten? | Nee, dat houd je voor jezelf | Ja, dat is handig | Ja, als je het mooi opschrijft | Ja, voor iedereen | Je adres is persoonlijk. Dat deel je niet online.
2 | Je speelt een spel en een onbekende wil afspreken. Wat doe je? | Niet doen en het tegen je ouders zeggen | Afspreken op een plek met veel mensen § Ook op een drukke plek is afspreken met een onbekende niet veilig. § online | Eerst een foto van hem vragen | Je adres geven, zodat hij je kan vinden | Spreek nooit af met iemand die je alleen van internet kent.
3 | Iemand plaatst een gemene opmerking over een klasgenoot in de groepsapp. Wat doe je? | Niet meedoen en het tegen een volwassene zeggen | Er een lachende smiley onder zetten zodat het een grap lijkt | Het doorsturen naar een andere groep | Er nog iets gemeners bij zetten | Online pesten is net zo erg als pesten op het plein.
3 | Waarom maken veel gezinnen een afspraak over schermtijd? | Zodat er tijd overblijft voor buiten spelen en slapen | Omdat schermen in Nederland voor kinderen verboden zijn | Zodat je juist meer tijd hebt om te gamen | Omdat de tv anders kapotgaat | Een afspraak over schermtijd helpt om ook tijd te houden voor andere dingen.
2 | Wat doe je met je wachtwoord? | Geheimhouden, ook voor vrienden | Aan je vrienden vertellen | Op je schrift schrijven | Online zetten | Een wachtwoord is geheim. Alleen jij (en eventueel je ouders) mogen het weten.
2 | Iemand die je niet kent, vraagt online om je adres. Wat doe je? | Het niet geven en het tegen je ouders zeggen | Je adres sturen, want hij lijkt aardig § Aardig lijken zegt niets. Geef je adres nooit aan onbekenden. § online | Een foto van je huis en je straat sturen | Afspreken om bij jou thuis te spelen | Persoonlijke gegevens geef je nooit aan onbekenden.
2 | Iemand stuurt je online een naar bericht. Wat is slim? | Het aan een volwassene laten zien | Een nog naarder bericht terugsturen | Het geheim houden | Het doorsturen naar de hele klas | Vertel het altijd aan iemand die je vertrouwt.
2 | Wat is privacy? | Het recht dat persoonlijke dingen van jou blijven | Een zwembad waar alleen jij in mag | Een club waar verder niemand bij mag | Een spel dat je alleen op je telefoon speelt | Je hebt recht op privacy, ook online.
3 | Mag je zomaar een foto van een klasgenoot online zetten? | Nee, eerst vragen of het mag | Ja, altijd | Ja, als het een grappige foto is | Ja, als je hem leuk vindt | Iedereen heeft recht op privacy. Vraag altijd toestemming.
3 | Wat is een sterk wachtwoord? | Een lang wachtwoord met letters, cijfers en tekens | Je eigen naam met je geboortejaar erachter § Je naam en geboortejaar zijn makkelijk te raden. Kies een lang wachtwoord dat moeilijk te raden is. § online | Een kort woord dat je makkelijk onthoudt | Hetzelfde wachtwoord dat je overal gebruikt § Gebruik je overal hetzelfde wachtwoord, dan zijn bij één lek al je accounts in gevaar. § online | Een lange zin van losse woorden is ook een sterk wachtwoord.
4 | Wat is cyberpesten? | Pesten via internet, apps of sociale media | Een computerspel waarin je moet vechten | Een virus dat je telefoon kapotmaakt | Een grap die je samen met vrienden maakt | Cyberpesten is net zo erg als pesten op het plein. Bewaar bewijs (screenshots) en vertel het.
4 | Wat zijn persoonsgegevens? | Gegevens over jou, zoals je naam, adres en foto | Gegevens over het weer van vandaag | Gegevens over de spelletjes in een app | Gegevens over beroemde personen | Persoonsgegevens zijn waardevol. Bedrijven en criminelen willen ze graag hebben.
4 | Wat is schermtijd? | De tijd die je achter een scherm doorbrengt | De tijd dat de tv aan staat in de winkel | Een computerles | Een filmavond | Te veel schermtijd kan slecht zijn voor je slaap, je ogen en je bewegen.
4 | Waarom moet je nadenken voordat je iets online zet? | Wat online staat, kan blijven en door anderen worden gedeeld | Wat je online zet, verdwijnt altijd vanzelf na een uur § Veel mensen denken dat het verdwijnt, maar anderen kunnen het al bewaard hebben. § online | Je kunt alles later altijd helemaal en overal wissen | Alleen je beste vrienden kunnen het ooit zien | Ook een berichtje dat verdwijnt, kan gescreenshot worden.
4 | Je ziet dat een klasgenoot online wordt uitgescholden in de groepsapp. Wat kun je doen? | Steun geven en het melden bij een volwassene | Niets zeggen, want het is niet jouw ruzie | Een duimpje geven, zodat het snel klaar is | De groepsapp verlaten en het vergeten | Als omstander kun je het verschil maken.
5 | Iemand die je online hebt leren kennen wil afspreken. Wat doe je? | Het eerst met je ouders bespreken en nooit alleen gaan | Meteen afspreken op een stille plek waar niemand komt | Het geheimhouden voor je ouders, want het is jouw vriend | Hem eerst je adres sturen | Online kan iemand zich anders voordoen dan hij is.
5 | Waarom willen apps vaak toegang tot je locatie, contacten en foto's? | Ze verzamelen gegevens, onder meer voor reclame | Omdat het verplicht is van de overheid | Omdat ze je anders niet herkennen | Daar is geen reden voor | Kijk bij de instellingen welke toegang een app echt nodig heeft.
6 | Wat is je online-identiteit? | Het beeld dat anderen online van jou krijgen | De naam waarmee je inlogt op een app § Je inlognaam is maar een klein deel. Het gaat om het beeld dat anderen krijgen. § online | Het nummer op je paspoort | Het wachtwoord van je account | Wat je deelt, liket en reageert, bepaalt hoe anderen je online zien.
6 | Wat is een digitale voetafdruk? | Alle sporen die je online achterlaat | Een afdruk van je voet op een tablet | Een virus | Een stappenteller | Ook latere werkgevers of scholen kunnen zien wat je online hebt gezet.
6 | Iemand zet een gemene nepfoto van een klasgenoot online. Is dat strafbaar? | Ja, het kan smaad of belediging zijn | Nee, op internet mag alles | Alleen als het een volwassene is | Alleen als het lang online staat | De wet geldt ook online. Wie anderen beschadigt, kan worden vervolgd.
7 | Wat is tweestapsverificatie? | Extra controle bij inloggen, zoals een code op je telefoon | Twee keer je wachtwoord intypen bij het inloggen | Inloggen met twee accounts tegelijk | Een wachtwoord dat uit twee woorden bestaat | Ook als iemand je wachtwoord heeft, kan hij zonder de tweede stap niet inloggen.
7 | Wat regelt de AVG? | Hoe organisaties met persoonsgegevens moeten omgaan | Hoe je in het verkeer een auto bestuurt | Hoeveel belasting bedrijven moeten betalen | Hoe de verkiezingen in Nederland gaan § De AVG is een privacywet. Verkiezingen staan in de Kieswet. § begrip | De Algemene verordening gegevensbescherming is een Europese wet. Je hebt bijvoorbeeld het recht je gegevens in te zien en te laten verwijderen.
7 | Wat is sexting? | Seksueel getinte berichten of beelden versturen | Sms'en tijdens de les met je klasgenoten | Een filmpje van een sportwedstrijd delen | Berichten versturen die snel verdwijnen | Een naaktfoto van iemand onder de 18 delen of bezitten is strafbaar, ook als het van een klasgenoot is.
7 | Wat is malware? | Schadelijke software, zoals een virus of ransomware | Een spel dat slecht is gemaakt en vaak vastloopt | Een oude computer die heel traag is geworden | Een programma om mee te tekenen | Malware kan je bestanden stelen of versleutelen. Update je apparaten en klik niet op onbekende bijlagen.
8 | Welke rechten heb je volgens de AVG? | Je mag je gegevens inzien, laten verbeteren en laten verwijderen | Je mag de gegevens van anderen gebruiken als je ze vindt | Je mag elk account bekijken als je denkt dat het over jou gaat | Je hebt geen rechten, alleen bedrijven hebben plichten | Organisaties moeten uitleggen waarom ze je gegevens verzamelen en mogen er niet zomaar alles mee doen.
9 | Wat is sextortion? | Iemand afpersen met naaktbeelden | Een spel op internet met punten | Een soort reclame op sociale media | Een manier om je privacy te beschermen | Sextortion is strafbaar. Ga nooit in op eisen, bewaar bewijs en zoek hulp (bijvoorbeeld bij Helpwanted of de politie).
9 | Hoe kan je gebruik van sociale media je mentale gezondheid beïnvloeden? | Door vergelijken, druk om te reageren en minder slaap | Het heeft nooit invloed op hoe je je voelt of slaapt | Je wordt er altijd gelukkiger en rustiger van | Alleen volwassenen merken er iets van | Bewust omgaan met schermtijd en meldingen helpt.
10 | Hoe gaan bedrijven en overheden om met de veiligheid van de gegevens die ze over burgers verzamelen? | Ze moeten ze volgens de AVG beveiligen en datalekken melden | Ze mogen alle gegevens delen met andere bedrijven | Ze hoeven niets te doen zolang er niets misgaat | Alleen de politie mag gegevens van burgers hebben | De Autoriteit Persoonsgegevens houdt toezicht en kan boetes opleggen.
10 | Wat is het dilemma rond cameratoezicht en gezichtsherkenning? | Meer veiligheid tegenover minder privacy | Meer reclame tegenover minder winkels | Meer sport tegenover minder vrije tijd | Er is geen dilemma | Technologie kan helpen misdaad op te sporen, maar maakt het ook makkelijker om burgers te volgen.
`);

vragen('beinvloeding',`
4 | Wat is reclame? | Een boodschap die je wil overhalen iets te kopen of te doen | Een bericht dat laat zien wat er echt gebeurd is | Een les op school over geld | Een regel van de overheid | Reclame zie je op tv, online, op straat en in apps.
4 | Wat is een influencer? | Iemand met veel volgers die anderen beïnvloedt | Een journalist die nieuws controleert | Een virus dat je telefoon besmet | Een agent die online meekijkt | Influencers krijgen vaak geld of spullen om producten te laten zien.
4 | Een vlogger laat een nieuwe sneaker zien en zet er #ad bij. Wat betekent dat? | Het is reclame: de vlogger wordt ervoor betaald | De sneaker is gratis | De vlogger heeft de sneaker zelf ontworpen | Het is nieuws | Influencers moeten duidelijk maken wanneer iets reclame is.
4 | Waarom maken reclamemakers vaak gebruik van bekende mensen? | Mensen kopen sneller iets als iemand die ze leuk vinden het gebruikt | Omdat bekende mensen de producten meestal zelf hebben bedacht en gemaakt | Omdat de wet zegt dat reclame op tv met bekende mensen gemaakt moet worden | Omdat bekende mensen goedkoper zijn dan gewone acteurs | Dat heet beïnvloeding: je koppelt het product aan iemand die je bewondert.
5 | Wat is een algoritme? | Een reeks stappen waarmee een computer iets beslist | Een robot die zelf kan nadenken en voelen § Een algoritme denkt en voelt niet. Het volgt stappen die mensen bedachten. § online | Een programma waarmee je sommen kunt uitrekenen | Een virus dat je computer langzamer maakt | Algoritmes bepalen bijvoorbeeld welke berichten bovenaan je tijdlijn staan.
5 | Wat is sponsoring? | Geld of spullen geven in ruil voor reclame | Een gift zonder enige voorwaarde | Een sportwedstrijd voor een goed doel | Een soort belasting voor bedrijven | Op shirts van sportclubs staat vaak de naam van een sponsor.
5 | Wat is een doelgroep? | De groep mensen voor wie een boodschap bedoeld is | Een groep mensen die een doel heeft gehaald | Alle mensen die iets kopen | De mensen die de reclame maken | Reclame voor speelgoed is gericht op kinderen, de doelgroep.
5 | Hoe verdienen gratis apps vaak geld? | Met reclame en het verzamelen van gegevens | Ze verdienen geen geld, ze zijn echt gratis | De overheid betaalt ze voor elke gebruiker | Leraren en scholen betalen voor alle kinderen | Als iets gratis is, betaal je vaak met je aandacht en je gegevens.
6 | Wat is een filterbubbel? | Je ziet online vooral wat past bij wat je al denkt | Een filter waarmee je foto mooier maakt | Een website die gevaarlijke berichten tegenhoudt § Een filterbubbel houdt niets tegen. Je ziet vooral wat al bij je past. § online | Een groepsapp met alleen je beste vrienden | Door algoritmes zie je minder andere meningen. Zoek daarom bewust andere bronnen op.
6 | Wat zijn cookies op een website? | Bestandjes waarmee websites bijhouden wat je doet | Koekjes die je online kunt bestellen en laten bezorgen | Een virus dat stiekem je wachtwoorden en gegevens steelt | Een spel dat in je browser draait | Met tracking cookies kunnen bedrijven je surfgedrag volgen voor gerichte reclame. Je mag ze weigeren.
6 | Wat is kunstmatige intelligentie (AI)? | Computers die taken doen waarvoor normaal menselijk denken nodig is | Een robot met een lichaam die altijd gelijk heeft | Een computer die alles weet wat op internet staat | Een programma dat precies doet wat je typt, zonder fouten | AI kan veel, maar maakt ook fouten en kan vooroordelen overnemen uit de gegevens waarmee het is getraind.
6 | Waarom laten sociale media je eindeloos scrollen? | Hoe langer je kijkt, hoe meer reclame ze laten zien | Omdat er geen einde zit aan het internet, dus ook niet aan de pagina | Om je te helpen elke dag meer te leren over de wereld | Dat is toeval, zo werkt een telefoon | Ontwerpers gebruiken trucs zoals meldingen en autoplay om je aandacht vast te houden.
7 | Wat is een echokamer? | Een online groep waarin iedereen hetzelfde denkt | Een radiostudio waar je je stem hoort terugkomen | Een app waarmee je muziek kunt opnemen | Een groep waarin mensen verschillende meningen bespreken § In een echokamer bespreek je juist geen verschillende meningen. § online | In een echokamer worden meningen steeds sterker, omdat je geen tegengeluid hoort.
7 | Wat is propaganda? | Eenzijdige informatie om mensen een mening op te dringen | Een nieuwsbericht dat alle kanten van een zaak eerlijk laat zien | Een reclamefolder van de supermarkt met aanbiedingen | Een wetenschappelijk artikel met bronnen | Propaganda wordt vaak gebruikt door regeringen in oorlogstijd of in dictaturen.
7 | Wat is een verdienmodel? | De manier waarop een bedrijf geld verdient | Een model dat kleding laat zien | Een rekening waarop je spaart | Een rekenmodel dat je op school leert | Bij veel sociale media is het verdienmodel: aandacht en gegevens van gebruikers verkopen aan adverteerders.
8 | Waarom maken sommige mensen zich zorgen over de macht van grote techbedrijven? | Ze bepalen wat miljarden mensen zien en verzamelen veel gegevens | Ze verdienen te weinig en kunnen daardoor failliet gaan | Ze hebben geen invloed op wat mensen online zien | Ze worden door de overheid bestuurd en gecontroleerd | Daarom maakt de EU regels, zoals de Digital Services Act en de AI-verordening.
8 | Hoe kan een algoritme de verhouding tussen media, publiek en politiek veranderen? | Het laat vooral berichten zien die veel reacties oproepen, ook eenzijdige | Het laat altijd alle kanten van een onderwerp evenveel zien | Het bepaalt rechtstreeks de uitslag van verkiezingen | Het heeft geen invloed, omdat mensen zelf kiezen wat ze zien § Je kiest zelf, maar het algoritme bepaalt wat je te zien krijgt. § online | Opvallende en boze berichten worden vaak meer gedeeld. Dat kan de polarisatie vergroten.
9 | Wat is polarisatie? | Groepen komen steeds scherper tegenover elkaar te staan | Het smelten van het ijs op de Noord- en Zuidpool | Groepen die steeds meer met elkaar gaan samenwerken | Een wet die regelt hoe media verslag doen | Sociale media kunnen polarisatie versterken, maar ook helpen om verbinding te maken.
10 | Hoe probeert de Europese Unie de macht van grote online platforms te beperken? | Met wetten als de Digital Services Act, met regels voor platforms | Door alle sociale media in de Europese Unie te verbieden | Door de grote platforms op te kopen en zelf te besturen | Door elke lidstaat zelf te laten bepalen of platforms mogen bestaan | De regulering van digitale technologie is een voorbeeld van hoe democratische waarden beschermd kunnen worden.
10 | Waarom zijn algoritmes niet neutraal? | Mensen kiezen wat het algoritme belangrijk vindt, en gegevens kunnen scheef zijn | Computers hebben een eigen politieke mening die ze aan gebruikers doorgeven | Ze worden altijd door de overheid gemaakt en volgen daarom haar beleid | Algoritmes zijn altijd neutraal, omdat ze alleen maar rekenen | Het examenprogramma noemt de invloed van AI en algoritmes op sociale cohesie en ongelijkheid.
`);

vragen('desinfo',`
5 | Wat is nepnieuws? | Onjuist nieuws dat eruitziet als echt nieuws | Nieuws van gisteren of eergisteren dat al oud is | Nieuws dat je zelf niet leuk of niet eerlijk vindt § Nieuws dat je niet leuk vindt, kan toch waar zijn. Nepnieuws is onjuist. § mening | Nieuws dat je op de radio hoort | Nepnieuws wordt vaak gemaakt om aandacht of geld te krijgen, of om mensen te misleiden.
5 | Wat is clickbait? | Een pakkende kop om je te laten klikken | Een spelletje waarin je zo snel mogelijk klikt | Reclame die je alleen in de krant ziet | Een virus dat je laat klikken | 'Je gelooft nooit wat er daarna gebeurde!' is clickbait. Vaak valt het tegen.
5 | Hoe controleer je of een bericht klopt? | Kijken wie de maker en de bron is en nagaan of anderen het ook melden | Kijken hoeveel likes en reacties het heeft gekregen | Kijken of het spannend klinkt en veel gedeeld is | Het doorsturen en vragen wat anderen ervan vinden | Veel likes zeggen niets over of iets waar is.
5 | Je ziet een spannend bericht dat je vrienden boos maakt. Wat doe je eerst? | Controleren of het klopt voordat je het deelt | Meteen doorsturen naar je vrienden zodat ze het ook weten | Een boze reactie eronder plaatsen om te laten zien wat je vindt | Het delen met de hele klas | Door eerst te checken, voorkom je dat je nepnieuws verspreidt.
6 | Wat is een deepfake? | Een nepvideo of nepfoto gemaakt met kunstmatige intelligentie | Een diepe duik in zee met een onderwatercamera om te filmen | Een oude film met speciale effecten, zoals uit Hollywood | Een echte foto die bewerkt is met een filter § Een filter verandert een echte foto. Een deepfake maakt nep met AI. § online | Met AI kan iemand iets laten zeggen wat hij nooit heeft gezegd. Wees kritisch op opvallende beelden.
6 | Wat doet een factchecker? | Nagaan of beweringen kloppen | Feiten verzinnen voor een spannend bericht | Reclame maken voor een product | Een website bouwen voor een krant | Factcheckers zijn vaak journalisten. Ze leggen uit wat wel en niet klopt.
6 | Waaraan kun je een onbetrouwbare website herkennen? | Geen maker of datum, veel taalfouten en schreeuwerige koppen | Hij heeft een mooie kleur, veel plaatjes en een bekend logo | Hij staat bovenaan als je iets zoekt in een zoekmachine | Hij heeft een lange tekst met veel informatie en uitleg | Kijk ook naar het 'over ons' en vergelijk met andere bronnen.
6 | Wat is desinformatie? | Onjuiste informatie die expres wordt verspreid | Informatie die per ongeluk fout is opgeschreven | Een mening waar jij het niet mee eens bent | Nieuws dat je liever niet wilt horen | Desinformatie kan bijvoorbeeld bedoeld zijn om verkiezingen te beïnvloeden of onrust te zaaien.
6 | Wat is satire? | Grappige overdrijving om ergens kritiek op te geven | Nepnieuws dat expres mensen wil misleiden § Satire wil je laten lachen en nadenken, niet misleiden zoals nepnieuws. § mening | Een saai nieuwsbericht zonder plaatjes | Een documentaire over echte gebeurtenissen | Satire is bedoeld als grap. Als mensen het niet herkennen, kan het toch verwarring geven.
6 | Hoe kun je controleren waar een foto vandaan komt? | Omgekeerd zoeken op afbeelding | De foto vergroten om te zien of hij scherp is | De foto doorsturen naar je vrienden | Op de foto klikken om hem te openen | Met omgekeerd zoeken zie je of de foto eerder ergens anders, met een ander verhaal, is gebruikt.
7 | Wat is het verschil tussen desinformatie en misinformatie? | Desinformatie: expres verspreid; misinformatie: gedeeld zonder kwade bedoeling | Misinformatie: expres verspreid; desinformatie: gedeeld zonder kwade bedoeling | Misinformatie is altijd waar, desinformatie altijd gelogen | Desinformatie is een mening, misinformatie is een feit | Als jij per ongeluk een nepbericht doorstuurt, verspreid je misinformatie.
7 | Wat is een complottheorie? | Een verklaring dat een geheime groep erachter zit, zonder bewijs | Een theorie die door veel onderzoek van wetenschappers is bevestigd | Een spannende film over een geheime organisatie van spionnen | Een nieuwsbericht over een rechtszaak | Complottheorieën kunnen wantrouwen in de democratie en de wetenschap vergroten.
8 | Wat is een bot op sociale media? | Een nepaccount dat automatisch berichten plaatst | Een journalist die berichten op echtheid controleert | Een robot die in een fabriek producten maakt | Een echt account met heel veel volgers § Veel volgers maakt een account nog geen bot. Een bot plaatst automatisch berichten. § online | Bots kunnen een bericht populairder laten lijken dan het is.
8 | Wat is een trol? | Iemand die online expres ruzie of verwarring zaait | Een figuur uit een sprookje die onder een brug woont | Iemand die een forum beheert en de regels bepaalt | Iemand die berichten controleert | Je kunt trollen het beste niet voeden: niet reageren en melden.
8 | Waarom is desinformatie gevaarlijk voor de democratie? | Burgers kunnen dan geen goed geïnformeerde keuzes maken | Omdat er dan minder nieuws is om te lezen | Omdat het stemmen dan verboden wordt | Het is niet gevaarlijk, mensen herkennen het altijd | Een democratie heeft goed geïnformeerde burgers nodig.
9 | Een bericht noemt geen bron en zegt: 'Wetenschappers zijn het erover eens dat...'. Wat is je beste reactie? | Nagaan welke wetenschappers en welk onderzoek het zijn | Het meteen geloven, wetenschappers hebben altijd gelijk | Het meteen delen, zodat anderen het ook weten | Het negeren, want wetenschap klopt toch nooit | Vage verwijzingen zonder bron zijn een waarschuwingssignaal.
9 | Hoe kunnen je eigen opvattingen bepalen hoe je informatie beoordeelt? | Je gelooft sneller wat past bij wat je al vindt (bevestigingsvooroordeel) | Je gelooft vooral wat ingaat tegen je eigen mening | Opvattingen hebben geen invloed op hoe je informatie beoordeelt | Alleen volwassenen hebben last van eigen opvattingen § Iedereen heeft er last van: je gelooft sneller wat bij je mening past. § mening | Wees extra kritisch op berichten die je heel graag wilt geloven.
10 | Welke middelen heeft een democratie tegen buitenlandse desinformatie bij verkiezingen? | Onafhankelijke journalistiek, factchecking en mediawijze burgers | Alle sociale media in de verkiezingsperiode verbieden | Verkiezingen uitstellen tot de desinformatie verdwenen is | Er zijn geen middelen, een democratie moet het accepteren | Het examenprogramma vraagt bedreigingen van de democratische rechtsstaat te herkennen en mogelijke reacties af te wegen.
10 | Waarom is het verbieden van desinformatie lastig in een rechtsstaat? | Het kan botsen met de vrijheid van meningsuiting | Omdat er in Nederland nog geen enkele wet over media bestaat | Omdat desinformatie in Nederland niet voorkomt | Het is niet lastig: de rechter kan elk bericht snel beoordelen | Een overheid die bepaalt wat waar is, krijgt veel macht. Daarom kiezen democratieën vaak voor transparantie en weerbaarheid in plaats van verbieden.
`);
vragen('online',`
2 | Je wilt een nieuw spelletje downloaden. Wat doe je eerst? | Het aan je ouders vragen | Het meteen downloaden | Je wachtwoord invullen op een onbekende site | Een vriend je account laten gebruiken | Sommige apps kosten geld of verzamelen gegevens. Overleg eerst thuis.
3 | Wat is een account? | Een eigen plek op een site of app waarmee je inlogt | Een rekening bij de bank voor je spaargeld | Een spel dat je online met anderen speelt | Een computer om op te werken | Bescherm je account met een sterk wachtwoord.
3 | Iemand vraagt je wachtwoord om 'gratis munten' in een spel te geven. Wat is dit waarschijnlijk? | Oplichting | Een cadeau | Een bericht van school | Een fout van het spel | Niemand heeft je wachtwoord nodig om je iets te geven. Deel het nooit.
`);

// ===== Burgerschap op Niveau · andere vraagvormen dan meerkeuze =====
// Zodat oefenen niet eentonig wordt: naast meerkeuze en koppelen ook
//   volgorde  'niveau | vraag | deel > deel > deel | uitleg'           zet de stappen in de goede volgorde
//   tik       'niveau | vraag | woord ; *goed ; woord | uitleg'          tik alles aan wat erbij hoort (* = goed)
//   saboteur  'niveau | intro | zin ; *foute zin ; zin | verbetering / ook goed | uitleg'
//             (in één zin zit een fout: de leerling tikt die zin aan en typt het goede woord)
// De motor (b0-themas.js) koppelt ze aan het kennisleerdoel van elk thema vanaf het niveau van de opgave.
// Open invulvragen bij begrippen maakt de motor zelf uit de begrippenlijst (leerdoel ".w").

volgordes('inspraak', `
2 | Zo kiest de klas samen een uitje. Zet de stappen in de goede volgorde. | Iedereen mag een idee noemen > De ideeën komen op het bord > Iedereen stemt > Het idee met de meeste stemmen wint | Eerst ideeën verzamelen, dan stemmen. De meerderheid beslist.
4 | Zo werkt een leerlingenraad. Zet de stappen in de goede volgorde. | De klas kiest een vertegenwoordiger > De leerlingenraad vergadert met de directeur > De vertegenwoordiger vertelt in de klas wat er besloten is | De vertegenwoordiger spreekt namens de klas en vertelt daarna wat er is besproken.
`);
tikken('inspraak', `
3 | Tik alle manieren aan waarop je op school kunt meepraten. | *stemmen in de klas ; *een idee geven in de klassenraad ; *in de leerlingenraad gaan ; de juf alles laten beslissen ; *je mening zeggen in de kring | In een democratie op school mag iedereen meepraten: in de klassenraad, de leerlingenraad of de kring.
`);
saboteurs('inspraak', `
3 | Lees wat Sem vertelt over stemmen in de klas. | We wilden samen een klassenuitje kiezen. ; Iedereen mocht één stem geven. ; *Het idee met de minste stemmen won. ; Daarna gingen we naar de kinderboerderij. | meeste | Bij stemmen wint meestal het idee met de meeste stemmen: de meerderheid beslist.
`);

volgordes('bestuur', `
5 | Zo komt een nieuw speeltuintje in de wijk. Zet de stappen in de goede volgorde. | Bewoners vragen de gemeente om een speeltuin > De wethouder maakt een voorstel > De gemeenteraad stemt over het voorstel > De gemeente laat de speeltuin bouwen | Het college (burgemeester en wethouders) maakt voorstellen. De gemeenteraad beslist.
7 | Iemand is het niet eens met een besluit van de gemeente. Zet de stappen in de goede volgorde. | De gemeente neemt een besluit > Je maakt bezwaar bij de gemeente > De gemeente kijkt opnieuw naar het besluit > Ben je het nog niet eens, dan ga je in beroep bij de rechter | Eerst bezwaar bij de gemeente zelf, daarna pas beroep bij de rechter.
`);
tikken('bestuur', `
4 | Tik alles aan wat de gemeente regelt. | *de vuilnisophaal ; het leger ; *speeltuinen in de wijk ; *het paspoort dat je aanvraagt ; de euro | De gemeente regelt zaken dicht bij huis, zoals afval, speeltuinen en paspoorten. Het leger en de euro horen bij het Rijk en Europa.
6 | Tik alles aan wat het waterschap doet. | *dijken onderhouden ; *het water schoonmaken ; scholen bouwen ; *het waterpeil regelen ; belasting op inkomen innen | Het waterschap zorgt voor droge voeten en schoon water: dijken, waterpeil en waterzuivering.
`);
saboteurs('bestuur', `
5 | Lees de uitleg over de gemeente. | Elke gemeente heeft een gemeenteraad. ; De inwoners kiezen de gemeenteraad. ; *De burgemeester wordt door de inwoners gekozen. ; De wethouders voeren samen met de burgemeester het beleid uit. | benoemd / door de regering benoemd / door de koning benoemd | De burgemeester wordt niet gekozen maar benoemd door de regering (de Kroon), na een voorkeur van de gemeenteraad.
7 | Lees de uitleg over de provincie. | Nederland heeft twaalf provincies. ; De inwoners kiezen Provinciale Staten. ; *De provincie wordt geleid door de burgemeester. ; Provinciale Staten kiezen ook de Eerste Kamer. | Commissaris van de Koning / commissaris van de koning / Gedeputeerde Staten | De commissaris van de Koning is voorzitter van de provincie, samen met Gedeputeerde Staten.
`);

volgordes('rijk', `
6 | Zo komt een nieuwe wet tot stand. Zet de stappen in de goede volgorde. | De regering schrijft een wetsvoorstel > De Tweede Kamer bespreekt en stemt > De Eerste Kamer stemt > De koning en de minister ondertekenen de wet | Een wetsvoorstel gaat eerst naar de Tweede Kamer en daarna naar de Eerste Kamer. Pas na ondertekening is het een wet.
7 | Zet deze stappen van een wetsvoorstel in de goede volgorde. | De minister maakt een wetsvoorstel > De Raad van State geeft advies > De Tweede Kamer kan amendementen indienen en stemt > De Eerste Kamer stemt alleen voor of tegen > De wet wordt ondertekend en gepubliceerd | De Raad van State adviseert vooraf. De Tweede Kamer mag het voorstel wijzigen, de Eerste Kamer niet.
5 | Zo gaat Prinsjesdag. Zet de stappen in de goede volgorde. | De koning rijdt in de koets naar de Ridderzaal > De koning leest de troonrede voor > De minister van Financiën biedt de Miljoenennota aan de Tweede Kamer aan | Op Prinsjesdag (derde dinsdag van september) presenteert de regering haar plannen en de begroting.
`);
tikken('rijk', `
5 | Tik alle delen van het parlement aan. | *de Tweede Kamer ; de gemeenteraad ; *de Eerste Kamer ; het kabinet ; de rechter | Het parlement (de Staten-Generaal) bestaat uit de Tweede en de Eerste Kamer.
7 | Tik alle rechten van de Tweede Kamer aan. | *recht van amendement ; *recht van enquête ; recht om rechters te ontslaan ; *recht van initiatief ; recht om de koning te kiezen | De Tweede Kamer mag wetsvoorstellen wijzigen (amendement), zelf wetten voorstellen (initiatief) en groot onderzoek doen (enquête).
`);
saboteurs('rijk', `
5 | Lees de uitleg over het parlement. | Nederland heeft een parlement. ; *De Tweede Kamer heeft 75 leden. ; De Eerste Kamer heeft 75 leden. ; Samen heten ze de Staten-Generaal. | 150 | De Tweede Kamer heeft 150 leden, de Eerste Kamer 75.
8 | Lees de uitleg over ministeriële verantwoordelijkheid. | De koning is onschendbaar. ; *De koning legt zelf verantwoording af aan het parlement. ; De ministers zijn verantwoordelijk voor wat de regering doet. ; Een minister die het vertrouwen kwijt is, treedt meestal af. | de ministers / ministers / de minister | De koning is onschendbaar: de ministers zijn verantwoordelijk en leggen verantwoording af aan het parlement.
`);

volgordes('verkiezingen', `
5 | Van verkiezingen tot nieuw kabinet. Zet de stappen in de goede volgorde. | Partijen maken een verkiezingsprogramma > Kiezers stemmen > De zetels worden verdeeld > Partijen onderhandelen over een coalitie > Het nieuwe kabinet wordt beëdigd | Na de verkiezingen volgt de formatie: partijen zoeken samen een meerderheid en vormen een kabinet.
6 | Zo stem je bij de Tweede Kamerverkiezing. Zet de stappen in de goede volgorde. | Je krijgt een stempas thuis > Je gaat met je stempas en identiteitsbewijs naar het stembureau > Je kleurt in het stemhokje één vakje rood > Je stopt het stembiljet in de stembus | Stemmen is geheim: je kleurt in het stemhokje één kandidaat aan.
`);
tikken('verkiezingen', `
6 | Partij A, B, C en D zitten in de Tweede Kamer. A en B vormen samen de coalitie. Tik alle partijen aan die in de oppositie zitten. | A ; B ; *C ; *D | Partijen die niet in de coalitie zitten, vormen de oppositie. Zij volgen de regering kritisch.
7 | Tik de voorwaarden aan om bij de Tweede Kamerverkiezing te mogen stemmen. | *Nederlander zijn ; *18 jaar of ouder ; een baan hebben ; *niet uitgesloten door de rechter ; in de Randstad wonen | Actief kiesrecht voor de Tweede Kamer: Nederlander, 18 jaar of ouder en niet door de rechter uitgesloten.
`);
saboteurs('verkiezingen', `
6 | Lees wat Noor schrijft over de verkiezingen. | Elke vier jaar zijn er Tweede Kamerverkiezingen. ; Je mag stemmen vanaf 18 jaar. ; *De partij met de meeste stemmen bepaalt alleen wie de minister-president wordt. ; Meestal moeten partijen samenwerken in een coalitie. | coalitie / de coalitie / meerdere partijen samen | Geen partij heeft alleen een meerderheid. De coalitiepartijen spreken samen af wie minister-president wordt.
9 | Lees de uitleg over het kiesstelsel. | Nederland heeft evenredige vertegenwoordiging. ; Een partij krijgt ongeveer evenveel zetels als ze procent stemmen kreeg. ; *Er is een kiesdrempel van vijf procent. ; Daardoor komen er veel partijen in de Kamer. | één zetel / 1 zetel / een volle zetel | In Nederland is de kiesdrempel één volle zetel (ongeveer 0,67 procent), daarom zitten er veel partijen in de Kamer.
`);

volgordes('europa', `
8 | Zo komt een Europese wet tot stand. Zet de stappen in de goede volgorde. | De Europese Commissie doet een voorstel > Het Europees Parlement en de Raad van de EU beslissen samen > De lidstaten voeren de regel uit | De Commissie stelt voor, het Parlement en de Raad (ministers van de lidstaten) beslissen samen.
`);
tikken('europa', `
6 | Tik alles aan wat EU-burgers mogen. | *vrij reizen in andere EU-landen ; *in een ander EU-land gaan werken ; stemmen voor de Tweede Kamer van een ander land ; *stemmen voor het Europees Parlement | EU-burgers mogen vrij reizen, wonen en werken in de EU en kiezen het Europees Parlement.
`);
saboteurs('europa', `
7 | Lees de uitleg over de Europese Unie. | Nederland is lid van de Europese Unie. ; *Het Europees Parlement wordt elke vier jaar gekozen. ; De Europese Commissie doet voorstellen voor wetten. ; Veel EU-landen betalen met de euro. | vijf / 5 / vijf jaar / 5 jaar / elke vijf jaar | Het Europees Parlement wordt elke vijf jaar gekozen.
`);

volgordes('invloed', `
7 | Zo werkt een burgerinitiatief. Zet de stappen in de goede volgorde. | Burgers bedenken een voorstel > Ze verzamelen minstens 40.000 handtekeningen > De Tweede Kamer bespreekt het voorstel | Met 40.000 handtekeningen kun je een onderwerp op de agenda van de Tweede Kamer zetten.
`);
tikken('invloed', `
6 | Tik alle legale manieren aan om invloed uit te oefenen. | *een petitie starten ; *demonstreren met toestemming ; *een brief aan de gemeenteraad schrijven ; een bushokje vernielen ; *lid worden van een politieke partij | Er zijn veel legale manieren: petities, demonstreren, inspreken, lid worden van een partij of belangengroep. Geweld en vernielingen horen daar niet bij.
`);
saboteurs('invloed', `
8 | Lees de uitleg over demonstreren. | Demonstreren is een grondrecht. ; Je meldt een demonstratie vooraf bij de gemeente. ; *De burgemeester mag een demonstratie verbieden omdat hij het niet eens is met de mening. ; De burgemeester mag wel maatregelen nemen om de openbare orde te bewaren. | ~vanwege de veiligheid of de openbare orde | De burgemeester mag nooit verbieden vanwege de mening, alleen ingrijpen voor veiligheid en openbare orde.
`);

volgordes('regels', `
4 | Er is ruzie op het plein. Zet de stappen in de goede volgorde. | Je stopt en haalt rustig adem > Je vertelt wat er gebeurde > Je luistert naar de ander > Samen bedenk je een oplossing | Bij een ruzie eerst rustig worden, dan vertellen en luisteren, en samen een oplossing zoeken.
`);
tikken('regels', `
2 | Tik alle regels aan die in de klas gelden. | *je vinger opsteken ; *op je beurt wachten ; door de klas rennen ; *netjes met spullen omgaan | Klassenregels zorgen ervoor dat iedereen fijn kan werken.
5 | Tik alles aan wat een wet is (en dus voor iedereen in Nederland geldt). | *de leerplicht ; de huisregel dat je om 8 uur naar bed moet ; *de verkeersregels ; *het verbod op stelen ; de regel dat je in de klas je pet afzet | Wetten gelden voor iedereen in het land. Huisregels en schoolregels gelden alleen thuis of op school.
`);
saboteurs('regels', `
4 | Lees wat Daan vertelt over regels. | Regels zorgen ervoor dat we prettig samenleven. ; Op school gelden schoolregels. ; *Wetten gelden alleen voor volwassenen. ; Wie een wet overtreedt, kan een straf krijgen. | iedereen / voor iedereen | Wetten gelden voor iedereen, ook voor kinderen. De straf houdt wel rekening met de leeftijd.
`);

tikken('grondrechten', `
5 | Tik alle grondrechten aan. | *vrijheid van meningsuiting ; *vrijheid van godsdienst ; recht op een gratis telefoon ; *gelijke behandeling ; recht op vakantie in het buitenland | Grondrechten staan in hoofdstuk 1 van de Grondwet, zoals vrijheid van meningsuiting, godsdienst en gelijke behandeling.
6 | Tik de sociale grondrechten aan: de overheid moet daarvoor zorgen. | *onderwijs ; *gezondheidszorg ; vrijheid van vereniging ; *werkgelegenheid ; vrijheid van meningsuiting | Sociale grondrechten vragen iets van de overheid. Klassieke grondrechten (zoals meningsuiting en vereniging) beschermen je juist tegen de overheid.
`);
saboteurs('grondrechten', `
5 | Lees de uitleg over de Grondwet. | De Grondwet is de belangrijkste wet van Nederland. ; In hoofdstuk 1 staan de grondrechten. ; *Artikel 1 gaat over vrijheid van meningsuiting. ; Artikel 1 verbiedt discriminatie. | gelijke behandeling / gelijkheid / discriminatieverbod | Artikel 1 gaat over gelijke behandeling: discriminatie is verboden. Vrijheid van meningsuiting staat in artikel 7.
8 | Lees de uitleg over grenzen aan de vrijheid van meningsuiting. | Je mag je mening zeggen zonder vooraf toestemming te vragen. ; Je bent wel verantwoordelijk voor wat je zegt. ; *Beledigen en aanzetten tot haat zijn altijd toegestaan. ; Daarvoor kun je achteraf door de rechter gestraft worden. | verboden / strafbaar / niet toegestaan | Vrijheid van meningsuiting heeft grenzen: wie een groep beledigt of aanzet tot haat of geweld is strafbaar.
`);

tikken('mensenrechten', `
3 | Tik alle kinderrechten aan. | *naar school gaan ; *spelen ; een eigen telefoon ; *veilig opgroeien ; elke dag snoep | In het Kinderrechtenverdrag staan onder andere het recht op onderwijs, spelen en een veilig thuis.
`);
saboteurs('mensenrechten', `
4 | Lees de uitleg over kinderrechten. | Kinderrechten staan in het Kinderrechtenverdrag van de Verenigde Naties. ; *Kinderrechten gelden alleen voor kinderen in Nederland. ; Elk kind heeft recht op onderwijs. ; Kinderen mogen hun mening geven over dingen die hen aangaan. | alle kinderen / elk kind / overal | Kinderrechten gelden voor alle kinderen in de wereld.
7 | Lees de uitleg over mensenrechten. | In 1948 maakten de Verenigde Naties de Universele Verklaring van de Rechten van de Mens. ; Het Europees Verdrag voor de Rechten van de Mens (EVRM) geldt in Europa. ; *Klachten over het EVRM gaan naar het Internationaal Strafhof. ; Dat hof zit in Straatsburg. | Europees Hof voor de Rechten van de Mens / EHRM / het Europees Hof | Klachten over het EVRM gaan naar het Europees Hof voor de Rechten van de Mens in Straatsburg.
`);

volgordes('machten', `
7 | Wie doet wat bij een wet? Zet de stappen in de goede volgorde. | De wetgevende macht maakt de wet > De uitvoerende macht voert de wet uit > De rechterlijke macht beslist bij een conflict over de wet | Trias politica: wetgeving (regering en parlement), uitvoering (regering) en rechtspraak (rechters).
`);
tikken('machten', `
6 | Tik alles aan wat bij de rechterlijke macht hoort. | *de rechtbank ; de Tweede Kamer ; *de Hoge Raad ; de minister ; *het gerechtshof | Rechtbank, gerechtshof en Hoge Raad horen bij de rechterlijke macht.
`);
saboteurs('machten', `
7 | Lees de uitleg over de scheiding der machten. | De macht is verdeeld over drie machten. ; De Franse denker Montesquieu bedacht dit idee. ; *De rechters krijgen hun opdrachten van de minister. ; Zo kan niemand alle macht krijgen. | onafhankelijk / zijn onafhankelijk / niemand | Rechters zijn onafhankelijk: de regering mag hen niet vertellen wat ze moeten beslissen.
`);

volgordes('recht', `
6 | Iemand wordt verdacht van diefstal. Zet de stappen in de goede volgorde. | De politie houdt de verdachte aan > De officier van justitie besluit om te vervolgen > De rechter behandelt de zaak op de zitting > De rechter doet uitspraak | De politie spoort op, de officier van justitie (OM) vervolgt, de rechter beslist.
8 | Zet de rechters in de goede volgorde: van eerste zaak tot hoogste rechter. | Rechtbank > Gerechtshof (hoger beroep) > Hoge Raad (cassatie) | Ben je het niet eens met de rechtbank, dan kun je in hoger beroep bij het gerechtshof. Daarna kan cassatie bij de Hoge Raad.
`);
tikken('recht', `
6 | Tik alle rechten aan die een verdachte heeft. | *zwijgrecht ; *recht op een advocaat ; recht om de rechter zelf te kiezen ; *onschuldig tot het tegendeel bewezen is | Een verdachte hoeft niet mee te werken aan zijn eigen veroordeling, heeft recht op een advocaat en is onschuldig tot de rechter anders beslist.
`);
saboteurs('recht', `
7 | Lees de uitleg over het strafrecht. | De politie zoekt uit wat er is gebeurd. ; *De politie bepaalt welke straf de verdachte krijgt. ; De officier van justitie vraagt een straf. ; De rechter beslist of iemand schuldig is. | de rechter / rechter | Alleen de rechter legt een straf op. De officier van justitie eist een straf, de politie spoort op.
`);

tikken('basiswaarden', `
4 | Tik alles aan waaruit blijkt dat iedereen gelijkwaardig is. | *iedereen mag meedoen met het spel ; alleen jongens mogen voetballen ; *iedereen krijgt een beurt ; *iedereen wordt eerlijk behandeld | Gelijkwaardig betekent: iedereen telt even zwaar mee, hoe je ook bent.
5 | Tik alle voorbeelden van solidariteit aan. | *geld inzamelen voor mensen na een overstroming ; *boodschappen doen voor een zieke buurvrouw ; alleen voor jezelf zorgen ; *meebetalen aan zorg voor anderen via belasting | Solidariteit is opkomen voor elkaar en elkaar helpen, ook als je de ander niet kent.
`);
saboteurs('basiswaarden', `
5 | Lees de uitleg over de basiswaarden. | De democratische rechtsstaat heeft drie basiswaarden. ; *Die zijn vrijheid, gelijkwaardigheid en rijkdom. ; Vrijheid betekent dat je zelf keuzes mag maken. ; Gelijkwaardig betekent dat iedereen evenveel telt. | solidariteit | De drie basiswaarden zijn vrijheid, gelijkwaardigheid en solidariteit.
`);

tikken('normen', `
3 | Tik alle normen aan: afspraken over hoe je je gedraagt. | *je zegt dankjewel ; eerlijkheid ; *je wacht op je beurt ; *je ruimt je spullen op ; vriendschap | Een norm is een regel voor gedrag (wat je doet). Eerlijkheid en vriendschap zijn waarden: wat je belangrijk vindt.
`);
saboteurs('normen', `
5 | Lees wat Lisa schrijft over waarden en normen. | Een waarde is iets wat je belangrijk vindt. ; Eerlijkheid is een waarde. ; *Een norm is iets wat je belangrijk vindt. ; Normen verschillen soms per land of per gezin. | regel / gedragsregel / een regel voor gedrag | Een norm is een regel voor gedrag die bij een waarde hoort. Bij eerlijkheid hoort de norm: je liegt niet.
`);

volgordes('dialoog', `
4 | Zo voer je een goed klassengesprek. Zet de stappen in de goede volgorde. | Je luistert naar wat de ander zegt > Je vraagt door als je iets niet snapt > Je vertelt je eigen mening met een argument > Je zoekt samen naar wat jullie allebei vinden | In een dialoog luister je eerst, vraag je door en geef je daarna je mening met argumenten.
`);
tikken('dialoog', `
5 | Tik alle zinnen aan die een argument geven. | *Ik vind dat, omdat ; Jij snapt er niks van ; *Een reden daarvoor is ; Dat is gewoon zo ; *Uit het onderzoek blijkt dat | Een argument is een reden waarom je iets vindt. "Jij snapt er niks van" valt de persoon aan, niet de mening.
`);

saboteurs('dilemma', `
6 | Lees de uitleg over een dilemma. | Bij een dilemma moet je kiezen tussen twee dingen. ; Beide keuzes hebben voor- en nadelen. ; *Bij een dilemma is er altijd één antwoord dat goed is. ; Je weegt de waarden tegen elkaar af. | geen / niet / nooit | Bij een dilemma is er geen antwoord dat voor iedereen goed is. Je weegt waarden af en legt uit waarom je kiest.
`);
tikken('dilemma', `
7 | De gemeente wil camera's in het centrum. Tik alle argumenten aan die vóór camera's zijn. | *Het wordt veiliger op straat ; Je privacy wordt minder ; *Daders worden sneller gepakt ; Het kost veel geld ; *Mensen voelen zich veiliger | Bij dit dilemma botsen veiligheid en privacy. De andere argumenten zijn tegenargumenten.
`);

tikken('identiteit', `
3 | Tik alle groepen aan waar een kind bij kan horen. | *een gezin ; *een sportclub ; *een klas ; een land op de maan | Je hoort bij veel groepen tegelijk: je gezin, je klas, je club.
`);
saboteurs('identiteit', `
5 | Lees de uitleg over identiteit. | Je identiteit is wie je bent. ; Groepen waar je bij hoort, horen bij je identiteit. ; *Je identiteit blijft je hele leven precies hetzelfde. ; Je kunt meerdere identiteiten tegelijk hebben. | ~verandert | Je identiteit ontwikkelt zich: wat je belangrijk vindt en bij welke groepen je hoort, kan veranderen.
`);

tikken('diversiteit', `
4 | Tik alles aan waarin mensen van elkaar kunnen verschillen. | *de taal die ze thuis spreken ; *hun geloof ; *of ze een beperking hebben ; *hoe hun gezin eruitziet ; of ze mensenrechten hebben | Mensen verschillen in veel dingen, maar iedereen heeft dezelfde mensenrechten.
`);
saboteurs('diversiteit', `
6 | Lees de uitleg over diversiteit. | In Nederland wonen mensen met veel verschillende achtergronden. ; Dat noemen we diversiteit. ; *Volgens de Grondwet mogen mensen met een andere achtergrond anders behandeld worden. ; Iedereen in Nederland heeft dezelfde rechten. | gelijk / gelijk behandeld / niet anders | Artikel 1 van de Grondwet zegt: iedereen wordt in gelijke gevallen gelijk behandeld.
`);

tikken('levensbeschouwing', `
5 | Tik alle levensbeschouwingen aan. | *christendom ; *islam ; *humanisme ; *jodendom ; voetbal | Christendom, islam, jodendom en humanisme zijn levensbeschouwingen. Een levensbeschouwing kan religieus zijn of niet.
`);
volgordes('levensbeschouwing', `
5 | Zet deze godsdiensten in de volgorde waarin ze ontstonden. Begin bij de oudste. | jodendom > christendom > islam | Het jodendom is het oudst, daarna kwam het christendom en in de zevende eeuw de islam.
`);
saboteurs('levensbeschouwing', `
6 | Lees de uitleg over vrijheid van godsdienst. | In Nederland geldt vrijheid van godsdienst. ; Je mag zelf kiezen wat je gelooft. ; *De overheid bepaalt welk geloof het beste is. ; Je mag ook niet geloven. | geen / niet / niemand | De overheid is neutraal: ze kiest geen geloof en beschermt de vrijheid van iedereen.
`);

tikken('discriminatie', `
5 | Tik alle voorbeelden van discriminatie aan. | *Een sollicitant krijgt geen baan vanwege zijn achternaam ; Een leerling krijgt een onvoldoende omdat hij niet geleerd heeft ; *Een meisje mag niet meedoen omdat ze een hoofddoek draagt ; *Een man in een rolstoel wordt geweigerd bij de club | Discriminatie is mensen ongelijk behandelen om wie ze zijn (afkomst, geloof, beperking...), niet om wat ze doen.
`);
saboteurs('discriminatie', `
6 | Lees de uitleg over vooroordelen. | Een vooroordeel is een mening over een groep zonder dat je de mensen kent. ; *Een vooroordeel is hetzelfde als discriminatie. ; Bij discriminatie behandel je iemand echt anders. ; Bij discriminatie kun je een melding doen bij een meldpunt. | ~geen discriminatie | Een vooroordeel zit in je hoofd. Discriminatie is wat je doet: iemand ongelijk behandelen.
`);

volgordes('migratie', `
8 | Zo gaat een asielaanvraag. Zet de stappen in de goede volgorde. | Iemand vlucht en komt in Nederland aan > Hij vraagt asiel aan > De IND onderzoekt het verhaal > De IND beslist of hij mag blijven | De IND (Immigratie- en Naturalisatiedienst) beslist over asiel. Daarbij kijkt ze of iemand echt gevaar loopt.
`);
tikken('migratie', `
6 | Tik alle redenen aan waarom mensen migreren. | *werk ; *oorlog in hun land ; *studie ; *bij familie gaan wonen ; omdat het in Nederland vaak regent | Mensen migreren om werk, studie, familie of omdat ze vluchten voor oorlog of vervolging.
`);
saboteurs('migratie', `
7 | Lees de uitleg over vluchtelingen. | Een vluchteling is iemand die zijn land moet ontvluchten. ; Dat komt door oorlog of vervolging. ; *Een arbeidsmigrant is ook een vluchteling. ; Het Vluchtelingenverdrag beschermt vluchtelingen. | ~geen vluchteling | Een arbeidsmigrant komt vrijwillig voor werk en is geen vluchteling.
`);

tikken('meedoen', `
4 | Tik alles aan waarmee je iets doet voor anderen. | *helpen bij de buurtschoonmaak ; *een oudere buurvrouw helpen ; *vrijwilliger zijn bij de sportclub ; de hele dag gamen | Vrijwilligerswerk en burenhulp maken de samenleving sterker.
`);
saboteurs('meedoen', `
5 | Lees wat Ahmed vertelt over vrijwilligerswerk. | Mijn moeder is trainer bij mijn voetbalclub. ; Ze krijgt daar geen loon voor. ; *Daarom is het geen vrijwilligerswerk. ; Veel clubs bestaan dankzij vrijwilligers. | wel vrijwilligerswerk / wel / vrijwilligerswerk | Vrijwilligerswerk doe je juist zonder loon, voor anderen of de samenleving.
`);

volgordes('duurzaam', `
4 | Wat gebeurt er met plastic dat je goed weggooit? Zet de stappen in de goede volgorde. | Je doet plastic in de plasticbak > De vuilniswagen haalt het op > Het plastic wordt gesorteerd > Er worden nieuwe spullen van gemaakt | Door afval te scheiden kan het opnieuw gebruikt worden: recyclen.
`);
tikken('duurzaam', `
4 | Tik alles aan wat goed is voor het milieu. | *de fiets nemen in plaats van de auto ; *het licht uitdoen ; elke dag lang douchen ; *spullen repareren ; *tweedehands kopen | Minder energie en grondstoffen gebruiken is goed voor het milieu.
`);
saboteurs('duurzaam', `
6 | Lees de uitleg over het klimaat. | Bij het verbranden van olie, gas en kolen komt CO2 vrij. ; *CO2 maakt de aarde kouder. ; Daardoor verandert het klimaat. ; Landen maakten in het Klimaatakkoord van Parijs afspraken. | warmer | CO2 is een broeikasgas: het houdt warmte vast en de aarde wordt warmer.
`);

volgordes('geld', `
4 | Je wilt een fiets kopen. Zet de stappen in de goede volgorde. | Je kijkt hoeveel de fiets kost > Je spaart elke week een deel van je zakgeld > Je hebt genoeg gespaard > Je koopt de fiets | Sparen is geld opzij zetten voor later. Zo kun je iets duurs kopen zonder te lenen.
6 | Zo maak je een begroting. Zet de stappen in de goede volgorde. | Je schrijft op hoeveel geld je krijgt > Je schrijft je vaste uitgaven op > Je kijkt wat er overblijft > Je besluit hoeveel je spaart en uitgeeft | Een begroting begint met inkomsten, dan vaste lasten. Wat overblijft kun je sparen of uitgeven.
`);
tikken('geld', `
3 | Tik alle manieren aan om te betalen. | *met munten en briefjes ; *met een pinpas ; *met je telefoon ; met een knuffel | Je kunt contant betalen, pinnen of met je telefoon betalen.
5 | Tik alle vaste lasten aan. | *huur ; *energie ; een bioscoopkaartje ; *zorgverzekering ; een nieuwe game | Vaste lasten betaal je elke maand, zoals huur, energie en verzekering.
`);
saboteurs('geld', `
5 | Lees wat Tim vertelt over lenen. | Ik wilde een nieuwe telefoon van 300 euro. ; Ik kocht hem met achteraf betalen. ; *Achteraf betalen is gratis, je hoeft het nooit terug te betalen. ; Nu moet ik elke maand een deel terugbetalen. | wel / altijd / moet je terugbetalen | Achteraf betalen is een vorm van lenen: je moet het altijd terugbetalen, soms met extra kosten.
`);

volgordes('verzorgingsstaat', `
8 | Zo werkt de WW. Zet de stappen in de goede volgorde. | Je werkt en je werkgever betaalt premie > Je raakt je baan kwijt > Je vraagt een uitkering aan bij het UWV > Je krijgt een tijdje een uitkering en zoekt nieuw werk | De WW is een werknemersverzekering: werkgevers betalen premie, en wie werkloos wordt krijgt tijdelijk een uitkering.
`);
tikken('verzorgingsstaat', `
6 | Tik alle voorzieningen van de verzorgingsstaat aan. | *AOW voor ouderen ; *kinderbijslag ; *bijstand ; een gratis auto ; *WW bij werkloosheid | De verzorgingsstaat zorgt voor bestaanszekerheid: AOW, kinderbijslag, bijstand, WW en meer.
`);
saboteurs('verzorgingsstaat', `
9 | Lees de uitleg over de verzorgingsstaat. | De AOW is een volksverzekering voor ouderen. ; De bijstand is een vangnet als je geen ander inkomen hebt. ; *De verzorgingsstaat wordt betaald uit de winst van de koning. ; Werkenden betalen belasting en premies. | belasting en premies / belastingen / premies | De verzorgingsstaat wordt betaald uit belastingen en premies.
`);

volgordes('nieuws', `
5 | Zo maakt een journalist een nieuwsbericht. Zet de stappen in de goede volgorde. | De journalist hoort over een gebeurtenis > Hij zoekt uit wat er echt gebeurd is > Hij checkt het bij minstens twee bronnen > Hij schrijft het bericht en de redactie controleert het | Goede journalisten controleren hun informatie bij meerdere bronnen voordat ze iets publiceren.
`);
tikken('nieuws', `
4 | Tik alle woorden aan die laten zien dat het een mening is. | Het museum gaat morgen open. ; *Ik vind ; *het mooiste ; *volgens mij ; Er kwamen 500 bezoekers. | Een mening herken je aan woorden als "ik vind", "volgens mij" en "het mooiste". Een feit kun je controleren.
`);
saboteurs('nieuws', `
5 | Lees wat Mila vertelt over feiten en meningen. | Een feit kun je controleren. ; "Amsterdam is de hoofdstad van Nederland" is een feit. ; *"Voetbal is de leukste sport" is een feit. ; Een mening is wat iemand vindt. | mening / een mening | "De leukste sport" is wat iemand vindt: een mening.
`);

volgordes('online', `
5 | Je wordt online gepest. Zet de stappen in de goede volgorde. | Je reageert niet terug > Je maakt een schermafbeelding als bewijs > Je blokkeert of meldt degene die pest > Je vertelt het aan een volwassene die je vertrouwt | Niet terugpesten, bewijs bewaren, blokkeren en melden, en praten met iemand die je vertrouwt.
`);
tikken('online', `
3 | Tik alles aan wat je beter niet online deelt. | *je adres ; *je wachtwoord ; een tekening van een kat ; *je telefoonnummer ; je lievelingskleur | Persoonlijke gegevens zoals je adres, telefoonnummer en wachtwoord deel je niet online.
`);
saboteurs('online', `
4 | Lees de tips voor een sterk wachtwoord. | Gebruik een lang wachtwoord. ; *Gebruik je naam en geboortedatum, dan onthoud je het goed. ; Gebruik niet overal hetzelfde wachtwoord. ; Vertel je wachtwoord aan niemand. | ~een lange zin die niemand kan raden | Je naam en geboortedatum zijn makkelijk te raden. Een lange zin of willekeurige woorden is veel sterker.
`);

tikken('beinvloeding', `
5 | Tik alle trucs aan die reclame gebruikt. | *een bekende influencer ; *"Nu met 50% korting!" ; *"Op = op" ; de echte prijs eerlijk vergelijken | Reclame maakt het aantrekkelijk met bekende mensen, kortingen en haast ("op = op").
`);
saboteurs('beinvloeding', `
7 | Lees de uitleg over algoritmes. | Sociale media gebruiken algoritmes. ; Een algoritme kiest welke berichten jij ziet. ; *Het algoritme laat iedereen precies dezelfde berichten zien. ; Zo kun je in een filterbubbel komen. | andere / verschillende / wat bij jou past | Het algoritme toont elke gebruiker andere berichten, passend bij wat je eerder bekeek.
`);

volgordes('desinfo', `
6 | Zo check je of een bericht klopt. Zet de stappen in de goede volgorde. | Je stopt even voordat je het deelt > Je kijkt wie het bericht maakte > Je zoekt of betrouwbare bronnen hetzelfde melden > Pas dan beslis je of je het deelt | Eerst stoppen, dan de bron checken en vergelijken met betrouwbare bronnen.
`);
tikken('desinfo', `
6 | Tik alle signalen aan dat een bericht nepnieuws kan zijn. | *alles in HOOFDLETTERS ; *geen bron vermeld ; *"Deel dit voordat het wordt verwijderd!" ; een bekende krant als bron ; *een vreemd webadres | Nepnieuws herken je aan schreeuwerige koppen, geen bron, haast om te delen en vreemde webadressen.
`);
saboteurs('desinfo', `
6 | Lees de uitleg over deepfakes. | Een deepfake is een nepvideo die met AI is gemaakt. ; Iemand lijkt dan iets te zeggen wat hij nooit zei. ; *Een deepfake herken je altijd meteen. ; Kijk daarom goed naar de bron. | ~niet altijd | Deepfakes zijn vaak heel echt. Je herkent ze niet altijd, daarom is de bron zo belangrijk.
`);

// ---------- tweede reeks: meer keuze, zodat dezelfde opgave minder vaak terugkomt ----------
volgordes('inspraak', `
5 | Zo maak je samen een compromis. Zet de stappen in de goede volgorde. | Iedereen vertelt wat hij wil > Je zoekt wat jullie allebei belangrijk vinden > Iedereen geeft een beetje toe > Jullie spreken samen een oplossing af | Bij een compromis geeft iedereen een beetje toe, zodat er een oplossing komt waar iedereen mee kan leven.
`);
saboteurs('inspraak', `
5 | Lees de uitleg over meerderheid en minderheid. | Bij stemmen beslist meestal de meerderheid. ; De meerderheid is meer dan de helft. ; *In een democratie hoeft niemand naar de minderheid te luisteren. ; Een goede democratie beschermt ook de minderheid. | wel / moet / luistert ook | In een democratie beslist de meerderheid, maar de minderheid wordt gehoord en beschermd.
`);
saboteurs('bestuur', `
4 | Lees wat Emma vertelt over haar gemeente. | In mijn gemeente is een gemeentehuis. ; Daar kun je een paspoort aanvragen. ; *De gemeenteraad wordt gekozen door de koning. ; De gemeenteraad beslist over plannen voor de stad. | inwoners / de inwoners / de mensen | De inwoners kiezen de gemeenteraad, elke vier jaar.
`);
volgordes('bestuur', `
4 | Zet deze bestuurslagen in de goede volgorde: van klein naar groot. | gemeente > provincie > Rijk > Europese Unie | De gemeente is het dichtst bij je, daarna de provincie, het Rijk (heel Nederland) en de EU.
`);
saboteurs('rijk', `
6 | Lees de uitleg over de regering. | De regering bestaat uit de koning en de ministers. ; De minister-president is de leider van het kabinet. ; *De Tweede Kamer voert de wetten uit. ; De Tweede Kamer controleert de regering. | regering / de regering / ministers | De regering voert de wetten uit. De Tweede Kamer maakt mee de wetten en controleert de regering.
`);
saboteurs('verkiezingen', `
5 | Lees wat Bram vertelt over stemmen. | Mijn vader ging stemmen in een school. ; Hij nam zijn stempas en zijn identiteitsbewijs mee. ; *In het stemhokje mocht ik meekijken wat hij koos. ; Stemmen is geheim. | niemand / niet / alleen | Stemmen is geheim: in het stemhokje mag niemand meekijken.
`);
volgordes('verkiezingen', `
8 | Zet de stappen van de formatie in de goede volgorde. | De Tweede Kamer wijst een verkenner aan > Een informateur onderzoekt welke partijen kunnen samenwerken > Een formateur zoekt ministers en sluit het akkoord > De koning beëdigt het kabinet | Na de verkiezingen zoeken verkenner, informateur en formateur een coalitie en een nieuw kabinet.
`);
saboteurs('europa', `
9 | Lees de uitleg over de instellingen van de EU. | De Europese Commissie bestaat uit één commissaris per lidstaat. ; *Het Europees Parlement wordt benoemd door de regeringen. ; In de Raad van de EU zitten ministers van de lidstaten. ; De Europese Raad bestaat uit de regeringsleiders. | gekozen / door de burgers gekozen / burgers | Het Europees Parlement wordt gekozen door de burgers van de EU.
`);
volgordes('regels', `
2 | Zo ga je in de klas naar de wc. Zet de stappen in de goede volgorde. | Je steekt je vinger op > De juf zegt dat het mag > Je pakt het wc-kaartje > Je gaat rustig naar de wc | Regels in de klas zorgen dat het rustig blijft.
`);
saboteurs('regels', `
3 | Lees wat Fleur vertelt over de regels in de klas. | In onze klas hebben we samen regels gemaakt. ; We steken onze vinger op als we iets willen zeggen. ; *Als iemand praat, praten we er doorheen. ; We ruimen samen de klas op. | luisteren / luisteren we / zijn we stil | Als iemand praat, luister je. Dan kan iedereen zijn beurt krijgen.
`);
volgordes('grondrechten', `
4 | Zet deze wetten in de goede volgorde: van belangrijkst naar minder belangrijk. | de Grondwet > een gewone wet van het Rijk > een regel van de gemeente | De Grondwet is het belangrijkst. Andere wetten en regels moeten ermee kloppen.
`);
saboteurs('mensenrechten', `
5 | Lees de uitleg over de rechten van het kind. | Het Kinderrechtenverdrag geldt voor iedereen onder de 18. ; Kinderen hebben recht op onderwijs. ; Kinderen hebben recht op bescherming tegen geweld. ; *Kinderen mogen nooit hun mening geven. | wel / mogen / hun mening geven | Kinderen hebben het recht hun mening te geven over zaken die hen aangaan.
`);
tikken('machten', `
8 | Tik alles aan wat bij de wetgevende macht hoort. | *de regering ; *de Staten-Generaal ; de rechtbank ; de politie | De wetgevende macht bestaat in Nederland uit de regering en het parlement (Staten-Generaal) samen.
`);
saboteurs('recht', `
5 | Lees wat Lucas vertelt over de politie. | De politie zorgt voor veiligheid op straat. ; De politie helpt bij ongelukken. ; *De politie bepaalt of iemand naar de gevangenis gaat. ; De politie houdt verdachten aan. | de rechter / rechter | De rechter beslist over straffen. De politie houdt verdachten aan en zoekt uit wat er gebeurde.
`);
volgordes('recht', `
6 | Zo werkt HALT bij een jongere die iets vernielde. Zet de stappen in de goede volgorde. | De politie betrapt de jongere > De jongere wordt naar HALT gestuurd > De jongere doet een leerstraf en praat met de benadeelde > Er komt geen strafblad | HALT is een kans om een fout goed te maken zonder strafblad, voor jongeren vanaf 12 jaar.
`);
saboteurs('basiswaarden', `
3 | Lees wat Yara vertelt. | In onze klas zitten kinderen uit veel landen. ; We zijn allemaal anders. ; *Daarom tellen sommige kinderen meer mee dan anderen. ; Iedereen is evenveel waard. | evenveel / even zwaar / iedereen telt mee | Iedereen is gelijkwaardig: iedereen telt evenveel mee, ook als je anders bent.
`);
volgordes('dialoog', `
3 | Je bent het niet eens met een vriend. Zet de stappen in de goede volgorde. | Je laat je vriend uitpraten > Je zegt rustig wat jij vindt > Jullie zoeken samen een oplossing | Uitpraten, rustig vertellen en samen een oplossing zoeken.
`);
saboteurs('dialoog', `
5 | Lees de tips voor een goede discussie. | Laat de ander uitpraten. ; Geef argumenten voor je mening. ; *Val de persoon aan als je het niet eens bent. ; Je mag van mening veranderen. | de mening / het argument / niet de persoon | In een goede discussie bespreek je de mening en de argumenten, niet de persoon.
`);
volgordes('dilemma', `
6 | Zo denk je na over een dilemma. Zet de stappen in de goede volgorde. | Je zegt wat het dilemma is > Je zoekt argumenten voor beide keuzes > Je weegt af welke waarde jij belangrijker vindt > Je kiest en legt uit waarom | Bij een dilemma weeg je argumenten en waarden af. Je legt uit waarom je kiest.
`);
tikken('identiteit', `
5 | Tik alles aan wat bij je identiteit kan horen. | *je hobby's ; *je taal ; *je geloof of levensovertuiging ; *de groepen waar je bij hoort ; het weer van vandaag | Je identiteit bestaat uit veel dingen: wat je doet, waar je bij hoort en wat je belangrijk vindt.
`);
saboteurs('diversiteit', `
4 | Lees wat Zoë vertelt over gezinnen. | Gezinnen zien er verschillend uit. ; Sommige kinderen hebben twee moeders. ; *Een gezin bestaat altijd uit een vader, een moeder en kinderen. ; Ook een opa die voor zijn kleinkind zorgt, kan een gezin zijn. | niet altijd / soms / verschillend | Gezinnen zijn er in allerlei vormen. Er is niet één goede vorm.
`);
saboteurs('levensbeschouwing', `
5 | Lees de uitleg over feestdagen. | Christenen vieren Kerstmis. ; Moslims vieren het Suikerfeest. ; *Joden vieren Divali. ; Hindoes vieren Divali, het lichtjesfeest. | Chanoeka / Pesach / Jom Kipoer | Joden vieren onder meer Chanoeka en Pesach. Divali is een hindoeïstisch feest.
`);
volgordes('discriminatie', `
6 | Je ziet dat iemand gediscrimineerd wordt. Zet de stappen in de goede volgorde. | Je zorgt dat je zelf veilig bent > Je steunt degene die het overkomt > Je vertelt het aan een volwassene of docent > Je meldt het bij een meldpunt discriminatie | Veilig blijven, steunen, vertellen en melden.
`);
saboteurs('meedoen', `
4 | Lees wat Jesse vertelt over de buurt. | In onze straat hielden we een opruimdag. ; Iedereen hielp mee. ; *Daarna lag er nog meer afval op straat. ; De buurt zag er weer mooi uit. | minder / geen | Door samen op te ruimen lag er minder afval op straat.
`);
saboteurs('duurzaam', `
4 | Lees de uitleg over afval scheiden. | Plastic gaat in de plasticbak. ; Papier gaat in de papierbak. ; *Batterijen gooi je bij het gewone afval. ; Groente- en fruitafval gaat in de groene bak. | inleveren / in de batterijenbak / klein chemisch afval | Batterijen zijn gevaarlijk afval: je levert ze in bij een inzamelpunt.
`);
volgordes('duurzaam', `
7 | Zet de afvalladder in de goede volgorde: van beste naar slechtste keuze. | afval voorkomen > hergebruiken > recyclen > verbranden > storten | Afval voorkomen is het best. Storten is het slechtst. Dat heet de ladder van Lansink.
`);
saboteurs('geld', `
3 | Lees wat Sophie vertelt over haar spaarpot. | Ik krijg elke week 2 euro zakgeld. ; Ik stop 1 euro in mijn spaarpot. ; *Na vier weken heb ik 8 euro gespaard. ; Ik spaar voor een boek. | 4 euro / vier euro / 4 | Ze spaart 1 euro per week, dus na vier weken 4 euro.
`);
saboteurs('verzorgingsstaat', `
7 | Lees de uitleg over belasting. | De overheid heft belasting. ; Met dat geld betaalt ze bijvoorbeeld wegen en onderwijs. ; *Wie meer verdient, betaalt in Nederland minder belasting. ; Dat heet een progressief belastingstelsel. | meer / juist meer | Bij een progressief stelsel betaal je over een hoger inkomen een hoger percentage belasting.
`);
volgordes('online', `
2 | Je ziet iets geks of naars op de tablet. Zet de stappen in de goede volgorde. | Je stopt met kijken > Je vertelt het aan een volwassene > Samen kijken jullie wat je moet doen | Zie je iets naars? Stop en vertel het aan een volwassene.
`);
saboteurs('online', `
3 | Lees de tips voor veilig internetten. | Je deelt je wachtwoord met niemand. ; *Je klikt op elke link die je krijgt. ; Je vraagt hulp als je iets naars ziet. ; Je bent online net zo aardig als in het echt. | niet / niet zomaar / niet op elke link | Klik niet zomaar op links: ze kunnen naar nep-websites of virussen leiden.
`);
volgordes('beinvloeding', `
6 | Zo verdient een gratis app geld. Zet de stappen in de goede volgorde. | Je gebruikt de app gratis > De app verzamelt gegevens over wat je doet > Adverteerders betalen om jou reclame te tonen > Je ziet reclame die bij jou past | Bij gratis apps betaal je vaak met je gegevens: jij bent het product.
`);
saboteurs('nieuws', `
6 | Lees de uitleg over de pers. | In Nederland is er persvrijheid. ; Journalisten mogen kritisch schrijven over de regering. ; *De regering bepaalt wat er in de krant staat. ; Een vrije pers helpt de macht te controleren. | niet / de redactie / journalisten | Door persvrijheid bepaalt de redactie wat er in de krant staat, niet de regering.
`);

// ===== Burgerschap op Niveau · Niveau 1 (groep 3): de eerste stappen =====
// Leesniveau groep 3 (KWALITEIT.md): korte zinnen, alledaagse woorden, geen bijzinnen in de vraag. De opdracht wordt
// vanzelf voorgelezen (jong.js). Eerst tikken (meerkeuze, aantikken, volgorde), geen "Wat klopt er niet?" (Saboteur).
// Didactiek: dicht bij het kind (klas, plein, thuis), eerst ervaren en herkennen; de klassenopdrachten van niveau 1
// (src/lesbrieven.js) laten de kinderen het daarna zelf doen. Kerndoelen po 19A, 20A, 20B, 21A, 21B en 24.
// Regel: niveau | vraag | goed antwoord | fout | fout | fout | uitleg

vragen('inspraak',`
1 | Hoe kiest de klas samen een spel? | We stemmen allemaal | De juf kiest alleen | Wie het hardst roept | Wie het eerst is | Bij stemmen telt ieder kind mee. Zo kies je samen.
1 | Hoeveel stemmen heb jij in de klas? | Eén | Twee | Drie | Geen | Ieder kind heeft één stem. Dat is eerlijk.
1 | Tien kinderen willen tekenen. Vier willen zingen. Wat wint? | Tekenen | Zingen | Niets | Allebei tegelijk § Tien is meer dan vier. Dus tekenen wint. § meerderheid | Tien is meer dan vier. De meeste kinderen kozen tekenen.
1 | Jouw keuze wint niet. Wat doe je? | Je doet toch gewoon mee | Je gaat boos weg | Je gaat heel hard roepen | Je zegt dat het niet telt | Je keuze won niet. Toch doe je mee. Volgende keer mag je weer kiezen.
1 | Hoe laat je zien dat je wilt praten? | Je steekt je vinger op | Je roept door de klas | Je loopt naar de deur | Je trekt aan een jas | Met je vinger omhoog wacht je op je beurt. Dan kan iedereen praten.
1 | Wie mag stemmen in de klas? | Alle kinderen | Alleen de jongens | Alleen de meisjes | Alleen de grote kinderen | Alle kinderen mogen stemmen. Niemand wordt overgeslagen.
1 | Waarom mag iedereen in de kring praten? | Iedereen telt mee | Dan duurt het lang | Dan is het lekker druk | Alleen de juf telt | In de kring telt ieder kind. Iedereen mag zeggen wat hij vindt.
`);
vragen('regels',`
1 | Waarom zijn er regels in de klas? | Dan is het fijn en veilig | Dan kan de juf slapen | Dan wordt het saai | Dan mag niemand spelen | Regels helpen. Dan is het rustig en veilig voor iedereen.
1 | Welke regel past in de klas? | We luisteren naar elkaar | We rennen door de klas | We gooien met spullen | We pakken elkaars spullen | Naar elkaar luisteren is een goede regel. Dan hoort iedereen elkaar.
1 | Daan wil de pen van Mila. Wat doet hij? | Hij vraagt het eerst | Hij pakt hem gewoon | Hij verstopt hem | Hij gooit hem weg | Je vraagt eerst of je iets mag lenen. Dat is een regel.
1 | Kun je samen klassenregels maken? | Ja, met de hele klas | Nee, dat kan nooit | Alleen in de vakantie | Alleen als het regent | Veel klassen maken samen regels. Dan snapt iedereen ze goed.
1 | Wat doe je bij een rood stoplicht? | Je wacht | Je rent snel over | Je fietst door | Je gaat dansen | Rood betekent stoppen. Die regel geldt voor iedereen.
1 | Iemand houdt zich niet aan een regel. Wie helpt? | De juf of meester | Niemand | Een vreemde op straat | De poes | De juf of meester praat erover. Zo leer je ervan.
`);
vragen('mensenrechten',`
1 | Wat heeft elk kind nodig? | Eten, een huis en zorg | Een eigen auto | Een groot zwembad | Een eigen telefoon | Elk kind heeft recht op eten, een huis en zorg.
1 | Mogen alle kinderen naar school? | Ja, elk kind | Nee, alleen jongens | Nee, alleen meisjes | Nee, alleen grote kinderen | Elk kind heeft recht op school. Dat is een kinderrecht.
1 | Elk kind mag spelen. Hoe heet dat? | Een kinderrecht | Een straf | Een huisregel | Een cadeautje | Spelen is een recht van elk kind. Dat heet een kinderrecht.
1 | Iemand doet een kind pijn. Wat is goed? | Hulp vragen aan een volwassene | Niets zeggen tegen iemand | Zelf hard terugslaan | Het snel vergeten | Niemand mag een kind pijn doen. Vraag hulp aan een volwassene die je vertrouwt.
1 | Voor wie zijn kinderrechten? | Voor alle kinderen | Alleen voor kinderen hier | Alleen voor meisjes | Alleen voor jongens | Kinderrechten gelden voor alle kinderen op de hele wereld.
`);
vragen('basiswaarden',`
1 | Er zijn vier koekjes voor twee kinderen. Wat is eerlijk? | Ieder twee | Eén kind krijgt er drie | Eén kind krijgt alles | Niemand krijgt iets | Vier koekjes en twee kinderen: ieder twee. Zo is het eerlijk.
1 | Noor valt op het plein. Wat doe je? | Je helpt haar | Je lacht haar uit | Je loopt door | Je duwt haar | Helpen als iemand pijn heeft, is goed. Zo zorg je voor elkaar.
1 | Yusuf is nieuw. Mag hij meedoen met tikkertje? | Ja, iedereen mag meedoen | Nee, hij is nieuw | Nee, hij is te klein | Alleen als hij snoep geeft | Iedereen mag meedoen. Niemand is minder waard.
1 | Wat mag jij zelf kiezen? | Met welk speelgoed je speelt | Hoe laat de school begint | Wat de juf vandaag eet | Of het morgen gaat regenen | Sommige dingen kies je zelf. Dat heet vrijheid.
1 | Is een meisje evenveel waard als een jongen? | Ja, precies evenveel | Nee, een jongen is meer waard | Nee, een meisje is meer waard | Alleen als ze heel lief is § Iedereen is evenveel waard, of je nu lief bent of niet. § groep | Iedereen is evenveel waard. Jongens en meisjes ook.
`);
vragen('normen',`
1 | Wat zeg je als je iets krijgt? | Dank je wel | Ga weg | Niets | Nog meer | Je zegt dank je wel. Dat is beleefd.
1 | Je duwt iemand per ongeluk. Wat zeg je? | Sorry | Jammer dan | Ha ha | Niets | Sorry zeggen laat zien dat je het niet expres deed.
1 | Wat is eerlijk bij een spelletje? | Je speelt niet vals | Je kijkt stiekem § Stiekem kijken is valsspelen. § begrip | Je pakt extra kaarten § Extra kaarten pakken is valsspelen. § begrip | Je verandert de regels § De regels veranderen doe je samen, niet stiekem. § begrip | Eerlijk spelen is niet valsspelen. Dan is het leuk voor iedereen.
1 | Daan zegt iets wat niet waar is. Hoe heet dat? | Liegen | Lachen | Lezen | Luisteren | Iets zeggen wat niet waar is, heet liegen. Eerlijk zijn is beter.
1 | Iemand is aan het praten. Wat doe jij? | Je luistert en wacht | Je praat er doorheen | Je loopt weg | Je gaat zingen | Laat iemand uitpraten. Daarna ben jij aan de beurt.
`);
vragen('dialoog',`
1 | Twee kinderen willen dezelfde bal. Wat is slim? | Om de beurt spelen | Ruziemaken | De bal weggooien | Huilen tot je hem krijgt | Om de beurt is eerlijk. Zo kunnen allebei spelen.
1 | Je bent boos. Wat kun je doen? | Zeggen wat je voelt | Iemand een duw geven | Met spullen gooien | Hard gaan schreeuwen | Je mag boos zijn. Zeg wat je voelt. Dan kan de ander je helpen.
1 | Mila kijkt verdrietig. Wat vraag je? | Wat is er? | Doe niet zo raar | Ga weg | Ben je gek? | Vraag wat er is. Zo laat je zien dat je om haar geeft.
1 | Jullie hebben ruzie. Wie kan helpen? | De juf of meester | Niemand | Een vreemde op straat | De poes | Kom je er samen niet uit? Vraag de juf of meester om hulp.
1 | Je praat met iemand. Wat doe je? | Je kijkt de ander aan | Je draait je om | Je doet je ogen dicht | Je praat tegen de muur | Aankijken laat zien dat je luistert.
`);
vragen('identiteit',`
1 | Bij welke groepen hoor jij? | Bij je gezin en je klas | Bij niemand, je bent alleen | Alleen bij de juf en de meester | Alleen bij je beste vriend | Je hoort bij groepen: je gezin, je klas, je club.
1 | Wat zegt iets over wie jij bent? | Wat je leuk vindt | De kleur van de lucht | Het weer van vandaag | Het getal tien | Wat je leuk vindt, hoort bij wie jij bent.
1 | Sem houdt van voetbal. Aya houdt van dansen. Mag dat? | Ja, iedereen mag iets anders leuk vinden | Nee, ze moeten allebei hetzelfde kiezen | Nee, voetbal is beter dan dansen | Nee, dansen is beter dan voetbal | Ieder kind is anders. Dat is prima.
1 | Kinderen die samen leren, zijn een ... | klas | stoel | taart | fiets | Een klas is een groep kinderen die samen leren.
`);
vragen('diversiteit',`
1 | Zijn alle kinderen hetzelfde? | Nee, iedereen is anders | Ja, precies hetzelfde | Alleen jongens zijn anders | Alleen meisjes zijn anders | Iedereen is anders. Dat maakt de klas mooi.
1 | Liam zit in een rolstoel. Mag hij meedoen? | Ja, natuurlijk | Nee, nooit | Hij mag alleen kijken § Kijken is niet meedoen. Pas het spel aan, dan kan Liam ook meedoen. § groep | Alleen in de pauze | Liam hoort erbij. Samen zoek je een manier waarop hij kan meedoen.
1 | Fatima praat thuis Arabisch. Mag dat? | Ja, dat mag | Nee, dat mag niet | Alleen op zondag | Alleen in de vakantie | Veel kinderen praten thuis een andere taal. Dat mag gewoon.
1 | Is een kind met een andere huidskleur anders waard? | Nee, iedereen is evenveel waard | Ja, dat kind is minder waard | Ja, dat kind is meer waard | Alleen als het kind lief is | Huidskleur zegt niets over wat je waard bent.
`);
vragen('meedoen',`
1 | Hoe help je in de klas? | De tafels opruimen | Rommel maken | Spullen verstoppen | Alles laten liggen | Opruimen helpt de hele klas.
1 | Opa kan niet goed lopen. Hoe help je? | Zijn tas dragen | Hard weglopen | Zijn stok afpakken | Hem uitlachen | Een klein beetje helpen is ook helpen.
1 | Er ligt afval op het plein. Wat doe je? | Je gooit het in de prullenbak | Je laat het gewoon liggen | Je gooit er nog meer bij | Je schopt het naar een hoek | Afval in de prullenbak houdt het plein schoon voor iedereen.
1 | Wat is een taakje in de klas? | De plantjes water geven | De school schoonmaken | Het werk van de juf doen | Les geven aan de klas | In de klas heeft iedereen een taak. Samen houd je de klas fijn.
`);
vragen('geld',`
1 | Waarmee betaal je in de winkel? | Met geld | Met stenen | Met bladeren | Met knikkers | In de winkel betaal je met geld of met een pasje.
1 | Je wilt een bal. Je hebt te weinig geld. Wat doe je? | Sparen | De bal stiekem pakken | Huilen | De bal stukmaken | Als je spaart, heb je later genoeg geld. Stelen mag niet.
1 | Waar bewaar je je spaargeld? | In een spaarpot | In de vuilnisbak | Op straat | In de zandbak | In een spaarpot bewaar je je geld veilig.
1 | Wat kost het meeste geld? | Een fiets | Een snoepje | Een gum | Een potlood | Een fiets kost veel meer geld dan een snoepje.
`);
vragen('online',`
1 | Deel je zomaar een foto van een ander? | Nee, ik vraag het eerst | Ja, altijd | Ja, als hij grappig is | Ja, met iedereen | Vraag het eerst. Op een foto van iemand anders mag die ander ook iets zeggen.
1 | Een vreemde online vraagt waar je woont. Wat doe je? | Niets zeggen en het een ouder vertellen | Je adres en je huisnummer geven | Een foto van je huis en je straat sturen | Vragen waar hij zelf woont § Ook een vraag terug is niet veilig. Vertel het meteen aan een ouder. § online | Je adres geef je nooit aan een vreemde. Vertel het aan je ouder.
1 | Je ziet iets engs op de tablet. Wat doe je? | Je vertelt het meteen aan een volwassene | Je houdt het geheim voor iedereen | Je kijkt nog even verder | Je stuurt het door naar een vriend | Zie je iets engs? Vertel het aan een volwassene. Die kan je helpen.
1 | Wat is aardig in een appje? | Een lief berichtje | Een gemeen berichtje | Iemand uitschelden | Iemand buitensluiten | Ook online ben je aardig voor elkaar.
1 | Je wachtwoord is geheim. Wie mag het weten? | Alleen je ouders | De hele klas | Een vreemde | Iedereen online | Je wachtwoord deel je alleen met je ouders of verzorgers.
1 | Je speelt al heel lang op de tablet. Wat is slim? | Stoppen en iets anders doen | Nog een uur doorspelen | De tablet mee naar bed nemen | Niet meer eten of drinken | Na een tijdje op een scherm is het goed om te bewegen of buiten te spelen.
1 | Een spelletje vraagt om geld. Wat doe je? | Eerst je ouder vragen | Zelf op kopen drukken | De pas van mama pakken | Snel op ja drukken | Kopen in een spel kost echt geld. Vraag het altijd eerst aan je ouder.
1 | Iemand stuurt je een gemeen bericht. Wat doe je? | Het laten zien aan een volwassene | Iets gemeens terugsturen | Het doorsturen naar de klas | Het stiekem voor jezelf houden | Vertel het aan een volwassene. Die kan je helpen.
`);

// andere vormen op niveau 1 (groep 3): aantikken en volgorde, zodat het nooit drie keer meerkeuze achter elkaar is
tikken('inspraak', `
1 | Tik alles aan wat eerlijk is bij stemmen. | *iedereen heeft één stem ; *iedereen mag kiezen ; de juf telt dubbel ; wie het hardst roept, wint | Bij eerlijk stemmen heeft iedereen één stem en mag iedereen kiezen.
`);
tikken('mensenrechten', `
1 | Tik aan wat elk kind nodig heeft. | *eten ; *een huis ; *naar school gaan ; een eigen telefoon ; *spelen | Eten, een huis, school en spelen zijn kinderrechten. Een eigen telefoon is geen recht.
`);
tikken('normen', `
1 | Tik alle beleefde woorden aan. | *dank je wel ; *alsjeblieft ; *sorry ; ga weg ; jammer dan | Dank je wel, alsjeblieft en sorry zijn beleefde woorden.
`);
tikken('meedoen', `
1 | Tik alles aan waarmee je een ander helpt. | *opruimen ; *iets uitlenen ; *de deur openhouden ; iemand uitlachen ; voordringen | Opruimen, uitlenen en de deur openhouden helpen een ander.
`);
tikken('diversiteit', `
1 | Tik aan waarin kinderen anders kunnen zijn. | *haarkleur ; *de taal thuis ; *wat ze leuk vinden ; *lengte ; hoeveel ze waard zijn | Kinderen verschillen in veel dingen. Maar iedereen is evenveel waard.
`);
tikken('online', `
1 | Tik aan wat je geheimhoudt voor vreemden. | *je wachtwoord ; *je adres ; *je telefoonnummer ; je lievelingskleur | Je wachtwoord, adres en telefoonnummer houd je geheim voor vreemden.
`);
volgordes('dialoog', `
1 | Je hebt ruzie. Zet de stappen in de goede volgorde. | Stoppen en rustig worden > Zeggen wat je voelt > Luisteren naar de ander > Samen een oplossing kiezen | Eerst rustig worden, dan praten en luisteren. Daarna kies je samen een oplossing.
`);
volgordes('geld', `
1 | Zo koop je een bal. Zet de stappen in de goede volgorde. | Je spaart geld > Je gaat naar de winkel > Je betaalt bij de kassa > Je neemt de bal mee | Eerst sparen, dan naar de winkel. Na het betalen is de bal van jou.
`);
volgordes('regels', `
1 | Zo maakt de klas een regel. Zet de stappen in de goede volgorde. | Iedereen noemt een idee > De juf schrijft de ideeën op > De klas stemt > De regel komt op de muur | Eerst ideeën, dan stemmen. De regel komt aan de muur, zodat iedereen hem kent.
`);
volgordes('basiswaarden', `
1 | Er is één bal voor de hele klas. Zet de stappen in de goede volgorde. | Iedereen wil de bal > Jullie maken een beurtenlijst > Iedereen speelt om de beurt | Met een beurtenlijst komt iedereen aan de beurt. Zo deel je eerlijk.
`);

// ===== Burgerschap op Niveau · eigen vragen voor niveau 11 (klas 5) en 12 (klas 6 vwo) =====
// Niveau 11: vraagstukken van meer kanten bekijken (conceptexamenprogramma maatschappijleer havo 2026, domein D politiek en
// macht en E dilemma's en rechtvaardigheid). Niveau 12: een eigen, onderbouwd oordeel (politieke filosofie, kernconcepten
// maatschappijwetenschappen: vorming, verhouding, binding, verandering). Vraagsoorten: bronfragment met begrip toepassen,
// argumenten wegen, theorieën vergelijken. Feiten nagekeken in primaire bronnen (Grondwet, wetten.nl, EU-verdragen) en
// standaardliteratuur; jaartallen alleen als ze vaststaan.

// ---------------- Democratie ----------------
vragen('bestuur', `
11 | Sinds 2015 zorgen gemeenten voor jeugdhulp, hulp in het huishouden en begeleiding naar werk. Hoe heet het overdragen van taken van het Rijk naar gemeenten? | Decentralisatie | Centralisatie | Privatisering | Deregulering | In 2015 kregen gemeenten taken uit de Jeugdwet, de Wmo 2015 en de Participatiewet. Het idee: besluiten dichter bij de burger.
11 | Gemeenten klagen dat ze steeds meer taken krijgen zonder genoeg geld. Wat is de kern van hun kritiek? | Ze krijgen verantwoordelijkheid zonder de middelen om die waar te maken | Ze krijgen te veel macht ten opzichte van de provincie en het Rijk | Ze mogen volgens de wet geen enkele eigen belasting heffen | Ze worden voortaan rechtstreeks door de EU bestuurd | Gemeenten krijgen het grootste deel van hun geld van het Rijk, via het gemeentefonds. Groeien de taken sneller dan het geld, dan ontstaan tekorten.
12 | Wat is het verschil tussen autonomie en medebewind van een gemeente? | Autonomie: de gemeente regelt zelf wat het Rijk niet regelt; medebewind: ze voert rijkswetten uit | Medebewind: de gemeente regelt zelf wat het Rijk niet regelt; autonomie: ze voert rijkswetten uit § De begrippen zijn hier omgedraaid. § begrip | Medebewind betekent dat de provincie de gemeente tijdelijk bestuurt § Medebewind is rijkswetten uitvoeren, niet tijdelijk bestuur door de provincie. § lagen | Autonomie betekent dat de gemeente zich niet aan rijkswetten hoeft te houden § Ook bij autonomie moet een gemeente zich aan rijkswetten houden. § lagen | Een eigen APV is autonomie. Het uitvoeren van de bijstand is medebewind.
12 | Sinds 2018 staat de manier van aanstellen van de burgemeester niet meer in de Grondwet. Welke afweging speelt in de discussie over een gekozen burgemeester? | Meer democratische legitimiteit tegenover een burgemeester die partijpoliticus wordt | Lagere kosten van verkiezingen tegenover meer macht voor de gemeenteraad | Meer invloed van de koning tegenover minder invloed van de provincie | Een snellere benoeming tegenover minder controle door de rechter | Voorstanders willen dat inwoners zelf kiezen. Tegenstanders vrezen dat de burgemeester minder boven de partijen staat. De burgemeester wordt nog steeds benoemd.
`);
vragen('rijk', `
11 | Bron: "De Kamer neemt een motie van wantrouwen aan tegen de minister van Financiën." Wat volgt daaruit volgens de vertrouwensregel? | De minister treedt af | De minister mag blijven tot de verkiezingen | De Eerste Kamer beslist of de minister blijft | De koning stuurt de Kamer naar huis | De vertrouwensregel is ongeschreven staatsrecht: een minister die het vertrouwen van de Kamer kwijt is, stapt op.
11 | Welk recht van de Tweede Kamer is het zwaarste controlemiddel, waarbij de Kamer getuigen onder ede kan verhoren? | Het recht van enquête | Het vragenrecht | Het recht van amendement | Het budgetrecht | Bij een parlementaire enquête moeten getuigen verschijnen en onder ede de waarheid spreken, zoals bij de enquête Fraudebeleid en Dienstverlening.
12 | Wat regelt artikel 42 van de Grondwet over de koning en de ministers? | De koning is onschendbaar; de ministers zijn verantwoordelijk | De koning is verantwoordelijk tegenover de Kamer | De ministers zijn onschendbaar | De koning en de ministers zijn samen onschendbaar | Door de ministeriële verantwoordelijkheid kan het parlement de regering controleren zonder de koning aan te spreken.
12 | Coalitiepartijen leggen alles vooraf vast in een gedetailleerd regeerakkoord en hun fracties stemmen daarna steeds mee. Waarom noemen politicologen dat een vorm van monisme? | Kabinet en coalitiefracties werken als één blok, waardoor de Kamer minder controleert | De Kamer controleert het kabinet dan juist scherper, omdat alles vastligt § Het is juist andersom: als alles vastligt, controleert de Kamer minder scherp. § machten | De oppositie mag dan niet meer meestemmen over wetsvoorstellen | De Eerste Kamer krijgt dan meer macht dan de Tweede Kamer | Dualisme betekent dat de Kamer los van het kabinet staat en het controleert. Een dichtgetimmerd akkoord maakt de verhouding monistischer.
`);
vragen('verkiezingen', `
11 | Nederland heeft evenredige vertegenwoordiging met één landelijke uitslag. Wat is daarvan een gevolg? | Er komen veel partijen in de Kamer en er is bijna altijd een coalitie nodig | Er blijven maar twee grote partijen over die om de beurt regeren | De grootste partij krijgt alle zetels en regeert alleen | Kleine partijen krijgen nooit een zetel door de hoge drempel | Voor één zetel is ongeveer 1/150 van de stemmen nodig (de kiesdeler, ongeveer 0,67 procent).
11 | Wat is het verschil tussen een districtenstelsel en evenredige vertegenwoordiging? | Districtenstelsel: per district wint de kandidaat met de meeste stemmen; evenredig: zetels naar verhouding van de stemmen | Districtenstelsel: zetels naar verhouding van de stemmen; evenredig: per district wint de grootste § De stelsels zijn hier omgedraaid. § begrip | Districtenstelsel: partijen krijgen evenveel zetels; evenredig: de grootste partij krijgt alle zetels § Geen van beide stelsels geeft alle partijen evenveel zetels. § meerderheid | Er is geen verschil; beide stelsels gebruiken in Nederland dezelfde kiesdeler § Nederland heeft geen districtenstelsel voor de Tweede Kamer. § begrip | Het Verenigd Koninkrijk heeft een districtenstelsel. Daar winnen grote partijen vaker een meerderheid.
12 | Steeds meer kiezers beslissen pas in de laatste week en wisselen vaak van partij. Hoe heet dit verschijnsel? | Electorale volatiliteit | Verzuiling van de kiezers | Politieke polarisatie | Dualisme in de Kamer | Zwevende kiezers zorgen voor grote verschuivingen. De ontzuiling sinds de jaren zestig is een van de oorzaken.
12 | Wat is een argument tegen het invoeren van een kiesdrempel van bijvoorbeeld 3 procent? | Kiezers van kleine partijen zijn dan niet meer vertegenwoordigd | Er komen dan juist veel meer kleine partijen in de Kamer § Een kiesdrempel houdt kleine partijen juist buiten de Kamer. § meerderheid | Een coalitie vormen wordt dan veel moeilijker dan nu | De opkomst bij verkiezingen stijgt dan altijd | Een kiesdrempel maakt het parlement minder versplinterd, maar gaat ten koste van de evenredigheid.
`);
vragen('europa', `
11 | Welke instelling van de Europese Unie doet voorstellen voor nieuwe Europese wetten (het recht van initiatief)? | De Europese Commissie | Het Europees Parlement | De Europese Raad | Het Hof van Justitie | Het Europees Parlement en de Raad van de EU beslissen samen over de voorstellen van de Commissie.
11 | Bron: "Een Nederlandse wet botst met een Europese verordening." Wat geldt dan? | De Europese verordening gaat voor | De Nederlandse wet gaat altijd voor | De rechter mag niets doen | De koning beslist welke regel geldt | Het Unierecht heeft voorrang boven nationaal recht. Dat stelde het Hof van Justitie al in 1964 vast.
12 | Waarom spreken critici van een democratisch tekort in de Europese Unie? | Belangrijke besluiten vallen bij instellingen die burgers niet rechtstreeks kiezen | Het Europees Parlement heeft meer macht dan de nationale parlementen samen | In de EU beslissen burgers te vaak zelf via referenda over wetten | De Europese Commissie wordt elke vier jaar door alle burgers gekozen | Voorstanders wijzen erop dat het Europees Parlement direct gekozen is en steeds meer macht heeft gekregen.
12 | Een lidstaat zet de onafhankelijkheid van rechters onder druk. Welke procedure kan de EU dan starten? | De procedure van artikel 7, die kan leiden tot het schorsen van stemrecht | Het land automatisch uit de EU zetten na een uitspraak van het Hof § Een lidstaat kan niet automatisch uit de EU worden gezet. Artikel 7 kan stemrecht schorsen. § lagen | Het land een boete opleggen via de Europese Centrale Bank | Niets, want de EU gaat niet over de rechtsstaat in lidstaten | De procedure van artikel 7 van het EU-Verdrag is gestart tegen Polen (2017) en Hongarije (2018).
`);
vragen('invloed', `
11 | Wat is lobbyen? | Beleidsmakers beïnvloeden namens een groep, vaak buiten de openbaarheid | Met een grote groep demonstreren om publieke aandacht te krijgen § Dat is demonstreren, in het openbaar. § begrip | Een burgerinitiatief indienen met 40.000 handtekeningen § Dat is een burgerinitiatief. § begrip | Een rechtszaak beginnen om een besluit ongedaan te maken § Dat is een rechtszaak. § machten | Lobby is een normale manier van invloed, maar roept vragen op over gelijke toegang: grote organisaties hebben meer middelen.
11 | Wat is een burgerinitiatief bij de Tweede Kamer? | Een voorstel van burgers dat de Kamer bespreekt als 40.000 mensen het steunen | Een wet die burgers zelf invoeren als de meerderheid het steunt § Burgers voeren zelf geen wetten in. § machten | Een raadgevend referendum over een wet die al is aangenomen § Een raadgevend referendum bestaat landelijk niet meer. § begrip | Een klacht van burgers bij de Nationale ombudsman over de overheid § Een klacht bij de ombudsman is iets anders. § begrip | De Kamer is niet verplicht het voorstel over te nemen, wel om het te bespreken.
12 | Wat zegt het pluralisme over macht in een democratie? | Macht is verdeeld over veel groepen die om invloed concurreren | Een kleine elite heeft in werkelijkheid alle macht | Alleen de regering heeft echt macht, de rest volgt | Macht ligt bij de kiezers, die alles zelf beslissen | Tegenover het pluralisme staat de elitetheorie: een kleine groep bepaalt in feite de besluiten.
12 | Actievoerders blokkeren een snelweg om aandacht te vragen voor het klimaat en nemen de straf voor lief. Welk begrip past daarbij, en welke waarden botsen? | Burgerlijke ongehoorzaamheid; demonstratierecht botst met de openbare orde | Lobbyen; vrijheid van meningsuiting botst met privacy § Lobbyen gebeurt binnen de regels. Hier overtreden actievoerders bewust de wet. § vrijheid | Een referendum; kiesrecht botst met de vrijheid van onderwijs | Een petitie; het petitierecht botst met de persvrijheid | Bij burgerlijke ongehoorzaamheid overtreden mensen bewust een regel om een moreel doel. De burgemeester weegt het demonstratierecht af tegen de veiligheid.
`);
// ---------------- Rechtsstaat ----------------
vragen('grondrechten', `
11 | Wat is het verschil tussen klassieke en sociale grondrechten? | Klassieke grondrechten beschermen tegen de overheid; sociale grondrechten vragen de overheid om iets te doen | Klassieke grondrechten vragen de overheid om iets te doen; sociale beschermen tegen de overheid § De begrippen zijn hier omgedraaid. § begrip | Sociale grondrechten zijn ouder en staan daarom eerder in de Grondwet § Klassieke grondrechten zijn juist ouder. § begrip | Sociale grondrechten gelden alleen voor werknemers, klassieke voor iedereen § Sociale grondrechten gelden voor iedereen. § begrip | Vrijheid van meningsuiting is een klassiek grondrecht. Het recht op onderwijs en de zorg voor de volksgezondheid zijn sociale grondrechten.
11 | Waarom mag de Nederlandse rechter een wet niet toetsen aan de Grondwet? | Artikel 120 van de Grondwet verbiedt dat | De Grondwet bevat geen afdwingbare rechten | Alleen de Raad van State mag dat doen | Rechters toetsen alleen aan Europees recht | De rechter mag een wet wel toetsen aan verdragen, zoals het EVRM (artikel 94). Over een constitutioneel hof wordt al lang gediscussieerd.
12 | Wat betekent horizontale werking van grondrechten? | Grondrechten spelen ook een rol tussen burgers en bedrijven onderling | Grondrechten gelden alleen tussen de burger en de overheid § Dat is verticale werking: burger tegenover overheid. § begrip | Grondrechten gelden alleen voor burgers die in het buitenland wonen § Grondrechten gelden niet alleen in het buitenland. § begrip | Alle grondrechten wegen precies even zwaar tegen elkaar § Grondrechten moeten soms juist tegen elkaar worden afgewogen. § vrijheid | Een voorbeeld is een werkgever die een sollicitant weigert om zijn geloof. Dan speelt artikel 1 ook tussen burgers.
12 | Een grondrecht mag alleen worden beperkt als een wet daar de basis voor geeft. Welk beginsel ligt daaraan ten grondslag? | Het legaliteitsbeginsel | Het gelijkheidsbeginsel § Het gelijkheidsbeginsel gaat over gelijke behandeling, niet over een wettelijke basis. § begrip | Het vertrouwensbeginsel | Het subsidiariteitsbeginsel | De overheid mag alleen ingrijpen op basis van een wet die het parlement heeft goedgekeurd. Zo beschermt de rechtsstaat burgers tegen willekeur.
`);
vragen('mensenrechten', `
11 | Op welk verdrag kan een Nederlandse burger zich beroepen bij het Europees Hof voor de Rechten van de Mens in Straatsburg? | Het Europees Verdrag voor de Rechten van de Mens (EVRM) | Het Verdrag van Maastricht over de EU | Het Handvest van de Verenigde Naties | Het Internationaal Verdrag inzake de Rechten van het Kind | Het EVRM hoort bij de Raad van Europa, niet bij de EU. Je kunt pas naar Straatsburg als je de Nederlandse rechtsgang hebt doorlopen.
11 | Wat is het verschil tussen het Europees Hof voor de Rechten van de Mens en het Hof van Justitie van de EU? | EHRM (Straatsburg) toetst aan het EVRM; het Hof van Justitie (Luxemburg) legt EU-recht uit | EHRM (Luxemburg) legt EU-recht uit; het Hof van Justitie (Straatsburg) toetst aan het EVRM § De steden zijn hier omgedraaid. § lagen | Beide hoven zijn onderdeel van de Verenigde Naties in Genève § Geen van beide hoven hoort bij de VN. § lagen | Het EHRM is de hoogste rechter van Nederland voor mensenrechtenzaken § De hoogste rechter van Nederland is de Hoge Raad. § lagen | De Raad van Europa heeft 46 lidstaten, de EU 27.
12 | Mensenrechten heten universeel. Wat is de kritiek van het cultuurrelativisme? | Opvattingen over rechten verschillen per cultuur, dus westerse opvattingen gelden niet overal | Mensenrechten zijn te zwak en moeten in alle landen strenger worden gehandhaafd | Alle culturen hebben dezelfde opvattingen, dus aparte verdragen zijn overbodig | Mensenrechten gelden alleen voor landen die lid zijn van de Raad van Europa | Voorstanders van universaliteit wijzen erop dat bijna alle landen de mensenrechtenverdragen hebben ondertekend.
12 | Een staat houdt verdachten jarenlang vast zonder dat een rechter naar hun zaak kijkt, met terrorismebestrijding als reden. Welk recht wordt dan geschonden? | Het recht op een eerlijk proces | Het recht op onderwijs | De vrijheid van godsdienst | Het kiesrecht | Het EVRM (artikel 5 en 6) beschermt ook in tijden van dreiging tegen vasthouden zonder rechter.
`);
vragen('machten', `
11 | Montesquieu bedacht de trias politica. Waarom is er in Nederland geen strikte scheiding der machten? | Regering en parlement maken samen de wetten | De rechter maakt in Nederland de wetten en voert ze ook zelf uit | De koning heeft nog steeds alle drie de machten in handen | De Tweede Kamer benoemt en ontslaat alle rechters | Nederland kent eerder machtenspreiding met wederzijdse controle (checks and balances).
11 | Welke instelling adviseert de regering over elk wetsvoorstel voordat het naar de Tweede Kamer gaat? | De Raad van State | De Algemene Rekenkamer | De Nationale ombudsman | De Hoge Raad | De Raad van State is ook de hoogste algemene bestuursrechter.
12 | Welk Hoog College van Staat controleert of het Rijk het geld rechtmatig en doelmatig uitgeeft? | De Algemene Rekenkamer | De Raad van State | De Nationale ombudsman | De Hoge Raad | De Algemene Rekenkamer onderzoekt elk jaar de rekeningen van de ministeries en rapporteert aan het parlement.
12 | Wat is het verschil tussen een parlementair en een presidentieel stelsel? | Parlementair: de regering heeft het vertrouwen van het parlement nodig; presidentieel: de president wordt apart gekozen | Parlementair: de president wordt apart gekozen; presidentieel: de regering heeft het vertrouwen van het parlement nodig § De omschrijvingen zijn omgedraaid. In een parlementair stelsel draait het om vertrouwen. § machten | Een presidentieel stelsel heeft geen parlement, alleen een president | In een parlementair stelsel kiest de koning de regering zonder het parlement | Nederland heeft een parlementair stelsel, de Verenigde Staten een presidentieel stelsel.
`);
vragen('recht', `
11 | Wat is het verschil tussen strafrecht en civiel recht? | Strafrecht: strafbare feiten die de staat vervolgt; civiel recht: geschillen tussen burgers of bedrijven | Strafrecht: geschillen tussen burgers; civiel recht: strafbare feiten die de staat vervolgt § De begrippen zijn hier omgedraaid. § begrip | Civiel recht gaat alleen over geweld, strafrecht over geld en contracten § Civiel recht gaat over geschillen, niet over geweld. § begrip | Strafrecht gaat over conflicten tussen burgers en de overheid § Conflicten met de overheid zijn bestuursrecht. § begrip | In het strafrecht vervolgt het Openbaar Ministerie. Bij een huurgeschil stap je zelf naar de civiele rechter.
11 | Wat betekent het opportuniteitsbeginsel? | Het OM mag zelf beslissen of het een zaak vervolgt | Het OM moet elk strafbaar feit altijd vervolgen § Het OM hoeft niet alles te vervolgen. § begrip | De rechter kiest de straf door middel van loting § Straf wordt nooit geloot. § machten | Alleen de rechter beslist of iemand wordt vervolgd § Het OM beslist over vervolgen, niet de rechter. § machten | Het OM kan een zaak seponeren (niet vervolgen) als vervolgen niet nodig of zinvol is.
12 | Onderzoek laat zien dat de kans om gepakt te worden beter afschrikt dan een zwaardere straf. Wat betekent dat voor beleid dat vooral straffen wil verhogen? | Hogere straffen voorkomen minder misdaad dan meer kans op pakken | Hogere straffen schrikken altijd het beste af, dus het beleid klopt | Straffen hebben geen enkel effect op het gedrag van mensen | Pakkans en strafhoogte werken precies even sterk | Criminologen spreken van generale preventie. Zekerheid van straf weegt zwaarder dan de hoogte ervan.
12 | Wat is het verschil tussen de klassieke en de moderne richting in het strafrecht? | Klassiek: kijkt naar de daad en vergelding; modern: kijkt naar de dader en wat de straf oplevert | Klassiek: kijkt naar de dader en heropvoeding; modern: kijkt naar de daad en vergelding § Omgedraaid: de klassieke richting kijkt naar de daad, de moderne naar de dader. § begrip | De moderne richting wil gevangenisstraffen helemaal afschaffen | De klassieke richting is pas na 2000 ontstaan, de moderne in de 18e eeuw | Een taakstraf met begeleiding past bij de moderne richting, een vaste straf per delict bij de klassieke.
`);
// ---------------- Waarden en dilemma's ----------------
vragen('basiswaarden', `
11 | Bron: "Gelijke gevallen moeten gelijk worden behandeld, ongelijke gevallen naar de mate van hun ongelijkheid." Welk beginsel wordt hier beschreven? | Het gelijkheidsbeginsel | Het vrijheidsbeginsel | Solidariteit | Het legaliteitsbeginsel | Zo uitgelegd kan een ongelijke behandeling soms juist gelijkwaardig zijn, bijvoorbeeld extra hulp voor wie een beperking heeft.
11 | Je betaalt premie voor de zorgverzekering en betaalt zo mee aan de zorg voor zieke mensen die je niet kent. Welke vorm van solidariteit is dat? | Georganiseerde solidariteit | Spontane solidariteit | Persoonlijke solidariteit | Liefdadigheid | Bij georganiseerde solidariteit is het geregeld via wetten en premies. Spontane solidariteit is dat je zelf iemand helpt.
12 | Wat zegt het schadebeginsel van John Stuart Mill? | De overheid mag je vrijheid alleen beperken om schade aan anderen te voorkomen | Je mag niets doen zonder vooraf toestemming van de overheid te vragen | Vrijheid geldt alleen voor wat de meerderheid goed vindt | Schade aan jezelf moet de overheid altijd verbieden | Mill schreef dit in On Liberty (1859). Het is een kerngedachte van het liberalisme.
12 | Waarom zien veel denkers een spanning tussen vrijheid en gelijkheid? | Meer gelijkheid vraagt vaak herverdeling, en dat beperkt de vrijheid van sommigen | Meer vrijheid leidt vanzelf tot meer gelijkheid, dus er is geen spanning § Meer vrijheid leidt niet vanzelf tot gelijkheid. Herverdelen kan vrijheid beperken. § vrijheid | Gelijkheid vergroot altijd de vrijheid van iedereen in dezelfde mate | Vrijheid en gelijkheid gaan over verschillende dingen en raken elkaar nooit | Hoe je deze waarden weegt, verschilt per politieke stroming. Dat is een open vraag in een democratie.
`);
vragen('dilemma', `
11 | De programmeur van een zelfrijdende auto laat de auto bij een onvermijdelijk ongeluk kiezen voor de minste slachtoffers. Welke ethische theorie volgt hij? | Het utilisme | De plichtethiek | De deugdethiek | Het cultuurrelativisme | Het utilisme (gevolgenethiek) zoekt het grootste geluk voor het grootste aantal mensen.
11 | Welk argument gaat uit van een recht in plaats van van de gevolgen? | Iedereen heeft recht op privacy, dus de overheid mag mijn berichten niet lezen | Als de overheid berichten leest, levert dat de meeste mensen veiligheid op | De meerderheid van de kiezers wil dat de overheid berichten kan lezen | Berichten laten lezen is goedkoper dan meer politie op straat | Argumenten vanuit rechten en plichten en argumenten vanuit gevolgen kunnen tot een andere keuze leiden.
12 | Volgens John Rawls kies je de regels voor een rechtvaardige samenleving achter een sluier van onwetendheid. Wat betekent dat? | Je kiest de regels zonder te weten welke plek je zelf krijgt, rijk of arm | Je kiest de regels zo dat je eigen groep er het meeste aan heeft | De overheid kiest de regels in het geheim, zonder de burgers | Je mag niets weten over hoe een samenleving werkt | Rawls (A Theory of Justice, 1971) vindt ongelijkheid alleen rechtvaardig als die de zwaksten ten goede komt.
12 | Robert Nozick vindt herverdeling via belasting onrechtvaardig als bezit eerlijk is verkregen. Bij welke stroming hoort dat? | Het libertarisme | Het socialisme § Socialisten willen juist meer herverdeling. Nozick is libertariër. § begrip | Het utilisme | Het communitarisme | Nozick schreef Anarchy, State, and Utopia (1974) als reactie op Rawls.
12 | Communitaristen hebben kritiek op het liberalisme. Wat is de kern daarvan? | Mensen worden gevormd door hun gemeenschap en gedeelde waarden | Mensen moeten zo vrij mogelijk zijn van gemeenschap en traditie | De markt moet zo veel mogelijk regelen in plaats van de overheid | Gemeenschappen beperken de vrijheid en moeten daarom kleiner worden | Bekende communitaristen zijn Michael Sandel en Amitai Etzioni.
`);
// ---------------- Samenleven en diversiteit ----------------
vragen('diversiteit', `
11 | Wat is intersectionaliteit? | Het idee dat gender, afkomst en klasse samen bepalen hoe iemand wordt behandeld | Het idee dat iedereen in een samenleving precies gelijk wordt behandeld § Juist niet: kenmerken samen leiden tot ongelijke behandeling. § groep | Het idee dat discriminatie maar op één kenmerk tegelijk gebaseerd is § Het gaat juist om meerdere kenmerken tegelijk. § groep | Het idee dat groepen apart moeten leven om conflicten te voorkomen § Apart leven is segregatie. § groep | Het begrip komt van de Amerikaanse juriste Kimberlé Crenshaw (1989).
11 | Wat bedoelen sociologen met sociale cohesie? | De mate waarin mensen zich met elkaar verbonden voelen en elkaar vertrouwen | De mate waarin een land economisch groeit en welvaart verdeelt § Economische groei is iets anders. § geld | Het aantal verenigingen en clubs in een gemeente § Het aantal clubs zegt niet alles over verbondenheid. § begrip | De mate waarin de overheid burgers controleert § Controle door de overheid is geen cohesie. § begrip | Sociale cohesie is een kernbegrip in het nieuwe examenprogramma maatschappijleer.
12 | Een onderzoeker meet hoeveel contact mensen met een andere achtergrond met elkaar hebben in hun buurt. Welk begrip van Robert Putnam past daarbij? | Overbruggend sociaal kapitaal | Bindend sociaal kapitaal § Bindend kapitaal gaat over je eigen groep. Contact met anderen is overbruggend. § begrip | Cultureel kapitaal | Economisch kapitaal | Putnam onderscheidt bindend kapitaal (binnen de eigen groep) en overbruggend kapitaal (tussen groepen).
12 | Wat zegt de contacthypothese van Gordon Allport? | Onder goede voorwaarden vermindert contact tussen groepen vooroordelen | Contact tussen groepen leidt altijd tot meer conflict en vooroordelen | Vooroordelen verdwijnen vanzelf, ook zonder contact tussen groepen | Alleen strengere wetten kunnen vooroordelen tussen groepen verminderen | Allport beschreef dit in 1954. Een grote meta-analyse van Pettigrew en Tropp (2006) bevestigde het effect.
`);
vragen('levensbeschouwing', `
11 | Wat betekent de scheiding van kerk en staat in Nederland? | De overheid bemoeit zich niet met geloofsinhoud en kerken niet met de staat | Geloof mag niet in het openbaar worden geuit, alleen thuis of in de kerk § Geloof mag juist ook in het openbaar. § vrijheid | De koning is het hoofd van de kerk en benoemt alle dominees en priesters § De koning is geen hoofd van een kerk in Nederland. § machten | Bijzondere scholen krijgen geen geld van de overheid § Bijzondere scholen krijgen wel geld (artikel 23). § begrip | Gelovigen mogen wel meedoen aan de politiek. Er bestaan ook partijen met een religieuze grondslag.
11 | Artikel 23 van de Grondwet regelt de vrijheid van onderwijs. Wat betekent dat? | Je mag een school op basis van een geloof stichten, en die wordt bekostigd | Alle scholen moeten openbaar zijn en neutraal over geloof | Op scholen mag niet over geloof of overtuiging gesproken worden | Alleen de overheid mag scholen stichten en bekostigen | Dit is het resultaat van de schoolstrijd, beslecht met de pacificatie van 1917.
12 | Wat bedoelt men met secularisering? | Godsdienst krijgt minder invloed en minder mensen horen bij een kerk | Er ontstaan nieuwe religies die de oude kerken vervangen § Secularisering betekent dat geloof minder invloed krijgt, niet dat er nieuwe religies komen. § begrip | De overheid verbiedt religie in het openbare leven | Kerk en staat gaan weer samen het land besturen | Volgens het CBS rekent sinds ongeveer 2017 meer dan de helft van de Nederlanders zich niet tot een religieuze groepering.
12 | Een school wil een leraar weigeren omdat hij homoseksueel is, met een beroep op de vrijheid van onderwijs. Welke grondrechten botsen hier? | De vrijheid van onderwijs en het verbod op discriminatie | Het kiesrecht en de privacy | De vrijheid van meningsuiting en het briefgeheim | Er botsen geen grondrechten | Sinds 2015 mag een school een leraar niet meer weigeren alleen omdat hij homoseksueel is.
`);
vragen('discriminatie', `
11 | Wat is institutioneel racisme? | Discriminatie in regels en werkwijzen, ook zonder bewuste opzet | Discriminatie door één persoon die een ander uitscheldt | Een wet die discriminatie door organisaties verbiedt | Discriminatie die alleen bij de overheid voorkomt | In 2022 erkende de regering dat er sprake was van institutioneel racisme bij de Belastingdienst, onder meer in de toeslagenaffaire.
11 | Waar kun je in Nederland gratis een oordeel vragen als je denkt dat je bij een sollicitatie bent gediscrimineerd? | Bij het College voor de Rechten van de Mens | Bij de Nationale ombudsman in Den Haag | Bij de Algemene Rekenkamer van het Rijk | Bij de kantonrechter | Het oordeel van het College is niet bindend, maar organisaties volgen het meestal wel op.
12 | Een werkgever kiest altijd sollicitanten die goed in het team passen, en dat blijken steeds mensen met dezelfde achtergrond als het team. Hoe heet dit? | Indirecte discriminatie via een neutraal lijkend criterium | Directe discriminatie op grond van afkomst § Afkomst wordt niet genoemd. Het criterium lijkt neutraal, dus het is indirect. § groep | Positieve actie om meer diversiteit te krijgen | Een eerlijke selectie op basis van competenties | Bij indirecte discriminatie benadeelt een regel die neutraal lijkt in feite een groep. Ook dat is verboden, tenzij er een goede reden is.
12 | Wat kun je met een praktijktest (correspondentietest) aantonen? | Of werkgevers sollicitanten met een andere naam anders behandelen | Of werkgevers hun personeel eerlijk betalen voor hetzelfde werk | Of sollicitanten met een hoger diploma vaker worden aangenomen | Hoeveel mensen in een sector werkloos zijn geraakt | Uit zulke tests blijkt herhaaldelijk dat sollicitanten met een niet-westerse naam minder vaak worden uitgenodigd.
`);
vragen('migratie', `
11 | Wat is het verschil tussen een vluchteling en een arbeidsmigrant? | Een vluchteling vlucht voor vervolging of oorlog; een arbeidsmigrant komt voor werk | Arbeidsmigrant: vlucht voor vervolging; vluchteling: komt voor werk | Een arbeidsmigrant krijgt altijd asiel, een vluchteling niet | Er is geen verschil: beiden vallen onder het Vluchtelingenverdrag | Wie een vluchteling is, staat in het Vluchtelingenverdrag van 1951.
11 | Wat zijn push- en pullfactoren bij migratie? | Push: redenen om weg te gaan, zoals oorlog; pull: redenen om te komen, zoals werk | Push: redenen om te komen, zoals werk; pull: redenen om weg te gaan, zoals oorlog | Push: wetten die migratie verbieden; pull: grenscontroles die migratie tegenhouden | Ze betekenen hetzelfde: allebei zijn het redenen om te migreren | Migratie heeft bijna altijd meer dan één oorzaak.
12 | Wat is het verschil tussen assimilatie en integratie? | Assimilatie: volledig aanpassen, eigen cultuur verdwijnt; integratie: volwaardig meedoen met eigen kenmerken | Integratie: volledig aanpassen, eigen cultuur verdwijnt; assimilatie: meedoen met eigen kenmerken § Omgedraaid: bij assimilatie verdwijnt de eigen cultuur, bij integratie niet. § begrip | Bij assimilatie past de samenleving zich volledig aan de nieuwkomer aan | Bij integratie leven groepen gescheiden in eigen wijken | Multiculturalisme gaat verder: groepen houden hun eigen cultuur en de overheid erkent dat.
12 | Een land wil minder asielzoekers toelaten. Welk beginsel uit het Vluchtelingenverdrag beperkt hoe ver het daarin mag gaan? | Het verbod op terugsturen naar vervolging (non-refoulement) | Het subsidiariteitsbeginsel uit de verdragen van de EU | Het opportuniteitsbeginsel van het Openbaar Ministerie | Het legaliteitsbeginsel van het strafrecht | Het non-refoulementbeginsel volgt ook uit artikel 3 van het EVRM.
`);
// ---------------- Meedoen en geld ----------------
vragen('duurzaam', `
11 | Wat is de tragedie van de meent? | Een vrij gedeelde bron raakt uitgeput, omdat ieder zijn eigen belang zoekt | Gedeelde bronnen blijven goed, omdat mensen vanzelf samenwerken | De overheid moet alle bronnen bezitten om ze eerlijk te verdelen | Een klimaatverdrag waarin landen hun uitstoot verdelen | Overbevissing is een voorbeeld. Elinor Ostrom liet zien dat gemeenschappen gedeelde bronnen ook zelf goed kunnen beheren.
11 | Welk beleidsinstrument maakt vervuilen duurder, zodat bedrijven zelf minder gaan uitstoten? | Een CO2-heffing of handel in uitstootrechten | Een subsidie voor bedrijven die vervuilen | Een voorlichtingscampagne voor burgers | Een vrijwillige afspraak met de industrie | Het principe heet "de vervuiler betaalt". Normen en subsidies voor schone technieken zijn andere instrumenten.
12 | Wat bedoelt men met klimaatrechtvaardigheid? | Wie de lasten draagt, terwijl rijke landen meer uitstootten dan arme | Dat het klimaat in alle landen even warm moet worden | Dat alleen arme landen moeten betalen, omdat zij het meest groeien § Klimaatrechtvaardigheid vraagt juist dat rijke landen met hoge uitstoot meer bijdragen. § begrip | Dat rechters bepalen hoeveel CO2 elk land mag uitstoten | Bij klimaatrechtvaardigheid gaat het ook om de verdeling tussen generaties.
12 | In de Urgenda-zaak (2019) besliste de Hoge Raad dat de Staat de uitstoot sneller moest verminderen. Waarom vonden critici dat een probleem voor de machtenscheiding? | De rechter bepaalde volgens hen beleid dat aan regering en parlement is | De rechter verbood volgens hen alle auto's met benzine | De Hoge Raad schafte daarmee de Tweede Kamer af | Er was geen kritiek, iedereen vond het een goede uitspraak | Voorstanders zeggen dat de rechter alleen toetste aan bestaande mensenrechten uit het EVRM (artikel 2 en 8).
`);
vragen('verzorgingsstaat', `
11 | Wat is het verschil tussen een volksverzekering en een werknemersverzekering? | Volksverzekering: voor iedereen (AOW); werknemersverzekering: alleen werknemers (WW) | Volksverzekering: alleen werknemers (WW); werknemersverzekering: voor iedereen (AOW) | Een volksverzekering geldt alleen voor kinderen en studenten | Een werknemersverzekering is vrijwillig, een volksverzekering niet | De volksverzekeringen zijn onder meer de AOW, de Anw en de Wlz.
11 | Waarom staat de AOW onder druk door de vergrijzing? | Er komen meer ouderen en relatief minder werkenden die de premie betalen | Ouderen willen liever geen AOW meer, omdat ze een pensioen hebben | De AOW wordt betaald door de EU, die minder geld heeft | Jongeren betalen geen premie meer sinds de nieuwe pensioenwet | De AOW werkt met een omslagstelsel: wie nu werkt, betaalt de uitkeringen van nu. Daarom stijgt de AOW-leeftijd mee met de levensverwachting.
12 | Wat is volgens Esping-Andersen het verschil tussen een liberale en een sociaaldemocratische verzorgingsstaat? | Liberaal: lage, vaak inkomensafhankelijke uitkeringen; sociaaldemocratisch: brede voorzieningen voor iedereen | Liberaal: brede voorzieningen voor iedereen; sociaaldemocratisch: lage, inkomensafhankelijke uitkeringen § Omgedraaid: liberaal is beperkt en gericht, sociaaldemocratisch is breed. § begrip | Een liberale verzorgingsstaat heft helemaal geen belasting | Een sociaaldemocratische verzorgingsstaat laat zorg over aan de kerken | Esping-Andersen (1990) noemt ook het corporatistische model. Nederland heeft kenmerken van meerdere modellen.
12 | Wat is het Matteüseffect in de verzorgingsstaat? | Voorzieningen komen vooral bij mensen die het al goed hebben | Ouderen krijgen meer voorzieningen dan jongeren | Iedereen krijgt precies evenveel, ongeacht zijn situatie | Arme mensen betalen relatief de meeste belasting | Een subsidie voor zonnepanelen bereikt bijvoorbeeld vaker huiseigenaren met een hoger inkomen.
`);
// ---------------- Nieuws en media ----------------
vragen('nieuws', `
11 | Wat is agendasetting? | Media bepalen niet wat je denkt, maar wel waarover je nadenkt | Media schrijven voor wat je bij verkiezingen moet stemmen | De Tweede Kamer bepaalt welke onderwerpen in de krant komen | Media bepalen welke maatstaven we gebruiken om politici te beoordelen | De theorie komt van McCombs en Shaw (1972).
11 | Wat is de waakhondfunctie van de media? | Journalisten controleren de macht en brengen misstanden aan het licht | Media bewaken de gebouwen van de overheid en het parlement | Media maken reclame voor het beleid van de regering en de ministers | Media bepalen welk nieuws verboden is | Onderzoeksjournalisten brachten bijvoorbeeld de toeslagenaffaire mede aan het licht.
12 | Wat is het verschil tussen framing en priming? | Framing: hoe een onderwerp wordt neergezet; priming: met welke maatstaven we politici beoordelen | Framing: met welke maatstaven we politici beoordelen; priming: hoe een onderwerp wordt neergezet § Omgedraaid: framing gaat over het neerzetten, priming over de maatstaf. § begrip | Framing is liegen in het nieuws, priming is de waarheid vertellen | Priming gaat alleen over reclame, framing alleen over politiek | Wie migratie steeds als veiligheidsprobleem brengt, framet het. Wie vooral over economie bericht, zorgt dat kiezers politici daarop beoordelen.
12 | Welk argument noemen voorstanders van een publieke omroep voor de democratie? | Hij informeert onafhankelijk en voor iedereen, ook over minder winstgevende onderwerpen | Hij maakt meer winst dan commerciële zenders en kost de belastingbetaler dus niets | Hij bepaalt wat politieke partijen in de campagne wel en niet mogen zeggen | Hij steunt de regering, zodat burgers het beleid beter begrijpen | Tegenstanders vinden dat de overheid geen omroep hoort te betalen. Over deze afweging verschillen partijen van mening.
`);
vragen('online', `
11 | Welke Europese wet geeft je het recht om te zien welke persoonsgegevens een organisatie van je heeft? | De Algemene verordening gegevensbescherming (AVG) | Het Europees Verdrag voor de Rechten van de Mens | Artikel 23 van de Grondwet | Het Verdrag van Maastricht over de EU | De AVG geldt sinds 2018 en geeft je onder meer recht op inzage en verwijdering.
11 | Wat is doxing? | Iemands gegevens online verspreiden, zoals een adres, om hem bang te maken | Een reservekopie maken van je eigen gegevens in de cloud, zodat je niets kwijtraakt | Een computervirus dat je gegevens versleutelt en dan losgeld vraagt | Een manier om na te gaan of een bericht klopt | Doxing is in Nederland sinds 1 januari 2024 strafbaar.
12 | Waarom vinden sommigen dat grote techplatforms een vorm van politieke macht hebben? | Met regels en algoritmes bepalen ze wat miljoenen mensen zien | Ze hebben zetels in de Tweede Kamer via eigen politieke partijen § Techplatforms hebben geen zetels. Hun macht zit in wat ze laten zien. § online | Ze schrijven samen met de EU de wetten voor internet | Ze benoemen de rechters die over online zaken beslissen | De Digital Services Act van de EU verplicht zeer grote platforms om risico's voor de democratie aan te pakken.
`);
vragen('beinvloeding', `
11 | Wat is microtargeting in de politiek? | Partijen sturen met data verschillende boodschappen naar kleine groepen kiezers | Een politicus praat op straat met één kiezer tegelijk over zijn plannen | Een peiling onder een kleine groep kiezers om de uitslag te voorspellen | Een verbod op alle politieke reclame op internet | Bij microtargeting zien kiezers niet wat anderen te zien krijgen. Dat maakt het publieke debat lastiger.
11 | Wat is een filterbubbel? | Algoritmes tonen je vooral informatie die past bij wat je al vindt | Een virus dat bepaalde websites met politiek nieuws voor je blokkeert | Een groep journalisten die samen nieuws controleert voordat het online komt | Een wet die reclame op sociale media beperkt | De term komt van Eli Pariser (2011). Onderzoek laat zien dat het effect per persoon en platform verschilt.
12 | Berichten die boosheid oproepen, worden vaker gedeeld. Wat betekent dat voor een platform dat aan aandacht verdient? | Het algoritme kan boze en polariserende berichten belonen, omdat ze aandacht trekken | Boze berichten worden automatisch verwijderd, dus het maakt niets uit | Het platform verdient er niets aan, want boze berichten leveren geen reclame op | Het algoritme laat dan vooral rustige berichten zien om gebruikers te houden | Dit verdienmodel heet de aandachtseconomie.
12 | Wat regelt de Europese verordening over politieke reclame, die sinds oktober 2025 geldt? | Dat duidelijk is wie een politieke advertentie betaalt, met regels voor gerichte reclame | Een verbod op alle verkiezingsposters en tv-spotjes in de hele Europese Unie | Dat alleen de regering nog politieke reclame mag maken, partijen niet meer | Dat partijen geen eigen websites of sociale media meer mogen hebben | Doel is eerlijke verkiezingen en minder heimelijke beïnvloeding.
`);
vragen('desinfo', `
11 | Wat is het verschil tussen misinformatie en desinformatie? | Desinformatie: bewust verspreid om te misleiden; misinformatie: onjuist zonder opzet | Misinformatie: bewust verspreid om te misleiden; desinformatie: onjuist zonder opzet | Misinformatie is altijd waar, alleen slecht uitgelegd | Desinformatie gaat alleen over buitenlandse verkiezingen | Wie een fout bericht doorstuurt omdat hij het gelooft, verspreidt misinformatie.
11 | Wat doe je bij lateraal lezen? | Je verlaat de site en zoekt wat andere bronnen over die site en bewering zeggen | Je leest de hele tekst van de website heel zorgvuldig van begin tot eind | Je kijkt alleen naar de kop en de foto boven het bericht | Je kijkt of het bericht veel likes en reacties heeft gekregen | Onderzoekers van Stanford (Wineburg en McGrew) zagen dat professionele factcheckers zo werken.
12 | Wat is een deepfake, en waarom is die een risico vlak voor verkiezingen? | Een AI-nepvideo van een echt persoon, die kiezers kan misleiden | Een echte video van slechte kwaliteit die mensen voor nep aanzien | Een nepaccount zonder foto dat berichten van politici deelt | Een wet die het gebruik van AI tijdens verkiezingen verbiedt | Hoe korter voor de verkiezingen, hoe minder tijd er is om een nepbericht te weerleggen.
12 | Wat bedoelt men met het leugenaarsdividend? | Omdat deepfakes bestaan, kunnen mensen ook echte opnames afdoen als nep | Geld dat mensen verdienen met het verspreiden van nepnieuws § Het is geen geld. Het voordeel is dat echte opnames als nep kunnen worden weggezet. § online | Een belasting die platforms betalen voor desinformatie | Een prijs voor journalisten die leugens ontmaskeren | Chesney en Citron (2019) waarschuwden dat zo ook het vertrouwen in echt bewijs afneemt.
`);

// ---------------- andere vormen op niveau 11 en 12 ----------------
volgordes('rijk', `
11 | Zo komt een wet tot stand. Zet de stappen in de goede volgorde. | Het kabinet maakt een wetsvoorstel > De Raad van State geeft advies > De Tweede Kamer behandelt en stemt, en kan het voorstel wijzigen > De Eerste Kamer stemt > De koning en de minister ondertekenen de wet | De Tweede Kamer kan wijzigen met amendementen. De Eerste Kamer kan alleen ja of nee zeggen.
`);
volgordes('verkiezingen', `
12 | Zo verloopt een kabinetsformatie. Zet de stappen in de goede volgorde. | De Tweede Kamer stelt een verkenner aan > Een informateur zoekt uit welke coalitie mogelijk is > De partijen sluiten een coalitieakkoord > Een formateur zoekt de ministers > De koning beëdigt het nieuwe kabinet | Sinds 2012 heeft de Tweede Kamer zelf de regie over de formatie, niet meer de koning.
`);
volgordes('recht', `
11 | Zo verloopt een strafzaak. Zet de stappen in de goede volgorde. | De politie houdt een verdachte aan > Het Openbaar Ministerie besluit te vervolgen > De rechtbank behandelt de zaak op een zitting > De rechtbank doet uitspraak > Hoger beroep bij het gerechtshof > Cassatie bij de Hoge Raad | Bij cassatie kijkt de Hoge Raad alleen of het recht goed is toegepast, niet opnieuw naar de feiten.
`);
volgordes('europa', `
12 | Zo komt een Europese richtlijn tot stand. Zet de stappen in de goede volgorde. | De Europese Commissie doet een voorstel > Het Europees Parlement en de Raad van de EU bespreken en wijzigen het voorstel > Parlement en Raad nemen het voorstel allebei aan > De lidstaten zetten de richtlijn om in hun eigen wetten | Een richtlijn moet worden omgezet in nationale wetten. Een verordening geldt meteen in alle lidstaten.
`);
tikken('verzorgingsstaat', `
11 | Tik de volksverzekeringen aan. | *AOW ; *Anw ; WW ; *Wlz ; WIA | AOW, Anw en Wlz gelden voor iedereen. WW en WIA zijn werknemersverzekeringen.
`);
tikken('grondrechten', `
11 | Tik de sociale grondrechten aan. | *recht op onderwijs ; vrijheid van meningsuiting ; *zorg voor de volksgezondheid ; kiesrecht ; *zorg voor werkgelegenheid | Sociale grondrechten vragen de overheid om iets te doen. Vrijheid van meningsuiting en kiesrecht zijn klassieke grondrechten.
`);
tikken('dilemma', `
12 | Tik de argumenten aan die uitgaan van de gevolgen (utilisme). | *Het levert het meeste geluk op voor de meeste mensen ; Iedereen heeft recht op privacy ; *Zo vallen er minder slachtoffers ; Liegen is altijd verkeerd ; *De baten zijn groter dan de kosten | Het utilisme weegt gevolgen. Argumenten over rechten en plichten horen bij de plichtethiek.
`);
tikken('desinfo', `
11 | Tik de signalen aan die wijzen op een mogelijk onbetrouwbaar bericht. | *Er staat geen bron of auteur bij ; *De kop roept heel sterke emoties op ; Andere grote nieuwsmedia melden hetzelfde ; *De foto blijkt bij een andere gebeurtenis te horen ; De auteur is een bekende deskundige op dit gebied | Controleer de bron, de afzender en het beeld. Lees lateraal: wat zeggen anderen erover?
`);
saboteurs('machten', `
12 | Lees de uitleg over de Hoge Colleges van Staat. | De Raad van State adviseert over wetsvoorstellen. ; De Algemene Rekenkamer controleert de uitgaven van het Rijk. ; *De Nationale ombudsman doet uitspraak in strafzaken. ; Ook de Staten-Generaal zijn een Hoog College van Staat. | klachten over de overheid / klachten / klachten van burgers over de overheid | De Nationale ombudsman behandelt klachten van burgers over de overheid. Strafzaken zijn voor de rechter.
`);
saboteurs('verkiezingen', `
11 | Lees de uitleg over het kiesstelsel. | Nederland heeft evenredige vertegenwoordiging. ; De Tweede Kamer heeft 150 zetels. ; *Een partij krijgt pas een zetel met minstens 5 procent van de stemmen. ; Daarom zitten er veel partijen in de Kamer. | 0,67 procent / 0,67% / ongeveer 0,67 procent | Voor één zetel is ongeveer 1/150 deel van de stemmen nodig, ongeveer 0,67 procent. Een aparte kiesdrempel kent Nederland niet.
`);

// ---------------- begrippen voor niveau 11 en 12 ----------------
[['bestuur','decentralisatie','het overdragen van taken van het Rijk naar gemeenten of provincies',11],['bestuur','medebewind','het uitvoeren van wetten van het Rijk door een gemeente of provincie',12],
 ['rijk','vertrouwensregel','de ongeschreven afspraak dat een minister opstapt als de Kamer hem niet meer steunt',11],['rijk','recht van enquête','het recht van de Kamer om zelf onderzoek te doen en getuigen onder ede te horen',11],
 ['verkiezingen','kiesdeler','het aantal stemmen dat nodig is voor één zetel',11],['verkiezingen','volatiliteit','de mate waarin kiezers van partij wisselen',12],
 ['invloed','lobby','proberen beleidsmakers te beïnvloeden namens een groep',11],['invloed','pluralisme','de opvatting dat macht verdeeld is over veel concurrerende groepen',12],
 ['grondrechten','horizontale werking','grondrechten spelen ook een rol tussen burgers en bedrijven onderling',12],['recht','opportuniteitsbeginsel','het recht van het OM om zelf te beslissen of het vervolgt',11],
 ['diversiteit','sociale cohesie','de mate waarin mensen zich met elkaar verbonden voelen',11],['diversiteit','intersectionaliteit','het samengaan van kenmerken als gender, afkomst en klasse',11],
 ['levensbeschouwing','secularisering','het proces waarin godsdienst minder invloed heeft in de samenleving',12],['discriminatie','indirecte discriminatie','benadeling door een regel die neutraal lijkt',12],
 ['verzorgingsstaat','omslagstelsel','werkenden betalen met hun premie de uitkeringen van nu',11],['nieuws','agendasetting','media bepalen waarover we nadenken door aandacht te geven',11],
 ['nieuws','framing','de manier waarop een onderwerp wordt neergezet',12],['desinfo','desinformatie','onjuiste informatie die bewust wordt verspreid om te misleiden',11],
 ['desinfo','deepfake','een met AI gemaakte nepvideo of nepopname van een echt persoon',12],['beinvloeding','microtargeting','met data verschillende boodschappen naar kleine groepen sturen',11]
].forEach(([th,b,u,n])=>{ if(!THEMAS.some(t=>t.begrippen.some(x=>x[0].toLowerCase()===b))) TH[th].begrippen.push([b,u,n]) });

// ===== Burgerschap op Niveau · situatievragen (verbeterronde 6) =====
// Begrippen toepassen in een echte situatie: "welk recht speelt hier?", "bij wie moet je zijn?". Zes per thema,
// verdeeld over de niveaus van het thema. Elke foute keuze heeft een eigen uitleg en denkfout (fout § uitleg § denkfout).
// Bron voor de keuze: ICCS 2022 en Peil.Burgerschap 2023 (kennen gaat beter dan toepassen); zie KWALITEITSCONTROLE.md.
// controleer.js telt situatievragen (sit:true) en dat aantal mag alleen stijgen.
function situaties(id,lijst){ const l=leesLijst(lijst); l.forEach(v=>v.sit=true); TH[id].vragen.push(...l) }

situaties('inspraak',`
1 | De klas mag kiezen: buiten spelen of een spel in de klas. Hoe kiezen jullie eerlijk? | Iedereen steekt zijn hand op en we tellen | De juf kiest wat zij zelf het leukst vindt § Dan kiest maar één persoon. Bij stemmen mag iedereen meekiezen. § meerderheid | Wie het hardst roept, mag kiezen § Hard roepen is niet eerlijk. Bij stemmen telt iedereen even zwaar. § meerderheid | Alleen de jongens mogen kiezen § Dan doet niet iedereen mee. In een democratie mag iedereen stemmen. § groep | Bij stemmen mag iedereen kiezen. Daarna tellen we welke keuze de meeste stemmen heeft.
2 | Zeven kinderen willen voetballen, drie willen tikkertje. Wat is eerlijk na de stemming? | Voetballen, en morgen mag tikkertje een keer | Tikkertje, want die groep is het kleinst § De kleinste groep wint een stemming niet. Wel krijgt zij een andere keer een kans. § meerderheid | Niemand speelt, want niet iedereen is het eens § Dan beslist niemand iets. De meerderheid kiest, maar luistert ook naar de rest. § meerderheid | Voetballen, en tikkertje mag nooit meer § De meerderheid beslist, maar de minderheid telt ook mee. Een andere keer mag zij kiezen. § meerderheid | De meerderheid wint de stemming. Het is eerlijk om de minderheid een andere keer een kans te geven.
3 | Twee groepen ruziën over waar het klassenuitje naartoe gaat. Wat is een compromis? | De ochtend in het bos en de middag in het zwembad | Alleen naar het bos, want de juf houdt van wandelen § Dan krijgt maar één groep haar zin. Dat is geen compromis. § begrip | We gaan nergens heen, dan is er geen ruzie meer § Dan krijgt niemand iets. Bij een compromis krijgt iedereen een beetje zijn zin. § begrip | De grootste groep kiest en de rest blijft op school § Dat is geen compromis: de kleine groep krijgt dan helemaal niets. § meerderheid | Bij een compromis geven beide groepen iets toe. Iedereen krijgt een deel van wat hij wil.
4 | Jouw school wil het schoolplein opnieuw inrichten. Hoe krijgen de leerlingen inspraak? | De leerlingenraad vraagt in alle klassen wat leerlingen willen | De directeur beslist en vertelt het daarna aan de klassen § Dan wordt niets gevraagd vóór het besluit. Dat is geen inspraak. § begrip | Alleen de groepen 8 mogen een tekening van het plein maken § Dan praten alleen de oudste leerlingen mee. Inspraak is voor alle leerlingen. § groep | De ouders kiezen samen een nieuw plein uit een folder § Dan praten de ouders mee, maar de leerlingen niet. § begrip | Inspraak betekent dat leerlingen hun mening mogen geven voordat er een besluit valt. De leerlingenraad verzamelt die meningen.
5 | Bij een stemming in de klas wil Ilse niet dat anderen zien wat zij kiest. Wat helpt? | Een geheime stemming met briefjes in een doos | Hardop om de beurt zeggen wat je kiest § Dan hoort iedereen wat Ilse kiest. Een geheime stemming lost dat op. § begrip | Handen opsteken, maar Ilse mag als laatste § Dan ziet iedereen nog steeds wat zij kiest. Een geheime stemming lost dat op. § begrip | Ilse mag niet meestemmen als ze het geheim wil houden § Iedereen mag stemmen. Je mag ook geheim houden wat je kiest. § vrijheid | Bij een geheime stemming ziet niemand wat jij kiest. Zo kun je kiezen zonder dat anderen je onder druk zetten.
6 | De klas kiest Noor als vertegenwoordiger in de leerlingenraad. Wat is haar taak? | Vertellen wat de klas vindt, ook als zij het zelf anders ziet | Alleen haar eigen mening geven in de vergadering § Noor spreekt namens de klas, dus ze brengt de mening van de klas in. § begrip | Beslissen wat de klas moet doen, zonder het te vragen § Een vertegenwoordiger spreekt namens de groep en beslist niet alleen voor iedereen. § meerderheid | Alleen luisteren in de vergadering en niets zeggen § Een vertegenwoordiger brengt juist de mening van de klas in. § begrip | Een vertegenwoordiger spreekt namens een groep. Noor brengt dus de mening van haar klas in, niet alleen die van zichzelf.
`);

situaties('bestuur',`
4 | Bij jou in de straat is de stoep kapot. Wie moet dat maken? | De gemeente | De provincie § De provincie zorgt voor wegen tussen steden, niet voor de stoep in jouw straat. § lagen | Het waterschap § Het waterschap zorgt voor dijken en water, niet voor stoepen. § lagen | De koning § De koning maakt geen stoepen. Zaken dichtbij regelt de gemeente. § lagen | De gemeente zorgt voor alles wat dichtbij is: stoepen, speeltuinen, straatlantaarns en het ophalen van afval.
5 | Na veel regen staat het water in de sloten erg hoog. Wie let daarop? | Het waterschap | De gemeenteraad § De gemeenteraad gaat over de gemeente, niet over het waterpeil. § lagen | De Tweede Kamer § De Tweede Kamer maakt wetten voor het land, maar regelt geen sloten. § lagen | De politie § De politie zorgt voor veiligheid op straat, niet voor het water. § lagen | Het waterschap zorgt voor dijken, het waterpeil en schoon water. Ook in jouw buurt.
7 | De bus tussen twee dorpen in jouw regio rijdt minder vaak. Wie gaat over dit streekvervoer? | De provincie | De gemeente § Eén gemeente gaat niet over een busverbinding door de hele regio. Dat doet de provincie. § lagen | Het waterschap § Het waterschap gaat over water, niet over bussen. § lagen | De Europese Unie § De EU maakt brede afspraken, maar kiest niet hoe vaak jouw streekbus rijdt. § lagen | De provincie regelt het openbaar vervoer in de streek. Zij kiest welk bedrijf de bussen laat rijden.
8 | Na een voetbalwedstrijd dreigt er onrust in de stad. Wie is verantwoordelijk voor de openbare orde? | De burgemeester | De wethouder van sport § De wethouder gaat over sportbeleid. De openbare orde is de taak van de burgemeester. § begrip | De gemeenteraad § De raad controleert en stelt regels vast, maar handelt niet bij onrust. § machten | De commissaris van de Koning § Die is voorzitter in de provincie, niet de baas over de orde in de stad. § lagen | De burgemeester is verantwoordelijk voor de openbare orde en veiligheid. Hij of zij kan bijvoorbeeld een noodbevel geven.
10 | Het college wil een sporthal sluiten. Raadsleden zijn het er niet mee eens. Wat kunnen zij doen? | Een motie indienen en het college vragen het besluit te heroverwegen | De sporthal zelf openhouden met de sleutel van de gemeente § Raadsleden besturen niet zelf. Zij controleren het college en kunnen moties indienen. § machten | Naar de rechter stappen, want alleen de rechter mag dit beslissen § De raad heeft eigen middelen om het college te controleren, zoals een motie. § machten | Niets, want het college beslist alles alleen § De gemeenteraad controleert het college. Het college moet verantwoording afleggen. § machten | De gemeenteraad controleert het college van B en W. Met een motie vraagt de raad het college iets te doen of te laten.
12 | Het Rijk geeft gemeenten de zorg voor jongeren, maar minder geld dan eerst. Hoe heet het overdragen van taken? | Decentralisatie | Centralisatie § Centralisatie is juist het omgekeerde: taken gaan naar het Rijk. § begrip | Privatisering § Bij privatisering gaat een taak naar een bedrijf, niet naar de gemeente. § begrip | Bezuiniging § Minder geld is een bezuiniging, maar het overdragen van de taak heet decentralisatie. § begrip | Bij decentralisatie gaan taken van het Rijk naar lagere overheden, zoals gemeenten. Sinds 2015 doen gemeenten de jeugdzorg.
`);

situaties('rijk',`
5 | De minister wil een nieuwe wet over schooltijden. Wie mag die wet goedkeuren? | De Tweede Kamer en de Eerste Kamer | De burgemeester van Den Haag § De burgemeester gaat over de gemeente, niet over landelijke wetten. § lagen | De rechter in Den Haag § Een rechter maakt geen wetten. Het parlement stemt over een wet. § machten | Alleen de minister zelf § De minister doet een voorstel, maar het parlement moet het goedkeuren. § machten | Een wet moet eerst door de Tweede Kamer en daarna door de Eerste Kamer worden aangenomen.
6 | Een Kamerlid vindt dat de minister iets fout heeft gedaan. Wat kan het Kamerlid doen? | De minister vragen stellen in de Tweede Kamer | De minister ontslaan als werknemer § Een Kamerlid kan een minister niet zomaar ontslaan. Wel kan de Kamer het vertrouwen opzeggen. § machten | De minister laten arresteren door de politie § Fouten in beleid zijn geen misdaad. De Kamer controleert met vragen en debat. § machten | Een nieuwe minister kiezen op straat § Ministers worden niet op straat gekozen. Ze worden benoemd na de formatie. § begrip | De Tweede Kamer controleert de regering. Kamerleden stellen vragen en kunnen de minister in een debat ter verantwoording roepen.
7 | De Tweede Kamer wil een wetsvoorstel van de minister een beetje aanpassen. Wat gebruikt zij? | Een amendement | Een motie van wantrouwen § Daarmee zegt de Kamer het vertrouwen in een minister op. Een wet aanpassen doe je met een amendement. § begrip | Een referendum § Bij een referendum stemmen de kiezers zelf. Dat past een wet niet aan. § begrip | Een troonrede § De troonrede wordt op Prinsjesdag voorgelezen en past geen wet aan. § begrip | Met een amendement verandert de Tweede Kamer een wetsvoorstel. De Eerste Kamer heeft dit recht niet.
9 | Een meerderheid van de Tweede Kamer neemt een motie van wantrouwen aan tegen een minister. Wat volgt meestal? | De minister treedt af | De minister moet naar de rechter § Een motie van wantrouwen is politiek, geen rechtszaak. De minister stapt op. § machten | De Tweede Kamer wordt ontbonden § Bij een motie tegen één minister gaat meestal alleen die minister weg. § begrip | Er komt meteen een referendum § Een motie van wantrouwen leidt niet tot een referendum. § begrip | Een minister heeft het vertrouwen van de Kamer nodig. Na een motie van wantrouwen stapt de minister meestal op.
10 | De Eerste Kamer is het niet eens met een wet die de Tweede Kamer heeft aangenomen. Wat kan zij doen? | De wet verwerpen | De wet aanpassen met een amendement § De Eerste Kamer heeft geen recht van amendement. Zij kan alleen aannemen of verwerpen. § begrip | Een nieuwe Tweede Kamer kiezen § De Eerste Kamer kiest de Tweede Kamer niet. Dat doen de kiezers. § begrip | De minister ontslaan § Ook de Eerste Kamer kan een minister niet ontslaan als werkgever. § machten | De Eerste Kamer kan een wet alleen aannemen of verwerpen. Veranderen kan alleen de Tweede Kamer.
12 | Een minister zegt: "De koning is het met mij eens, dus de Kamer mag mij niet bekritiseren." Wat klopt hier niet? | De minister is verantwoordelijk, de koning is onschendbaar | De koning beslist over het beleid, dus de minister heeft gelijk § De koning heeft geen eigen beleid. De minister is verantwoordelijk tegenover de Kamer. § machten | De Kamer mag alleen de koning bekritiseren § Juist niet: de koning is onschendbaar. De Kamer controleert de minister. § machten | Kritiek mag alleen in de Eerste Kamer § Beide Kamers controleren de regering. Kritiek mag in allebei. § begrip | De ministeriële verantwoordelijkheid: de koning is onschendbaar en de minister legt verantwoording af aan het parlement.
`);

situaties('verkiezingen',`
5 | Tim is 16 jaar. Mag hij stemmen voor de Tweede Kamer? | Nee, daarvoor moet je 18 jaar zijn | Ja, vanaf 16 jaar mag je stemmen § In Nederland mag je pas vanaf 18 jaar stemmen voor de Tweede Kamer. § begrip | Ja, als zijn ouders het goedvinden § Toestemming van ouders telt niet. De leeftijdsgrens is 18 jaar. § begrip | Alleen als hij lid is van een partij § Lidmaatschap is niet nodig om te stemmen. De leeftijd telt. § begrip | Actief kiesrecht voor de Tweede Kamer heb je als Nederlander van 18 jaar of ouder.
6 | Je wilt weten welke partij het best bij jou past. Wat helpt het meest? | De partijprogramma's vergelijken of een stemhulp doen | Kiezen voor de partij met het mooiste logo § Een mooi logo zegt niets over wat een partij wil. Lees wat partijen van plan zijn. § mening | Stemmen op de partij die je vrienden kiezen § Je vrienden kunnen iets anders belangrijk vinden. Kijk zelf wat partijen willen. § groep | Kiezen voor de grootste partij, die wint toch § De grootste partij is niet vanzelf de partij die bij jou past. § meerderheid | In het partijprogramma staat wat een partij wil. Een stemhulp zet die standpunten naast jouw mening.
7 | Na de verkiezingen heeft geen enkele partij meer dan de helft van de zetels. Wat gebeurt er? | Partijen onderhandelen over een coalitie | De grootste partij regeert alleen § Zonder meerderheid kan een partij niet alleen regeren. Partijen moeten samenwerken. § meerderheid | Er komen meteen nieuwe verkiezingen § Nieuwe verkiezingen zijn niet nodig. Partijen gaan eerst onderhandelen. § begrip | De koning kiest zelf de ministers § De koning kiest de ministers niet zelf. De coalitiepartijen bepalen de ploeg. § machten | In de formatie zoeken partijen samen een meerderheid van minstens 76 zetels. Zij maken een regeerakkoord.
9 | Een partij krijgt 10% van de stemmen. Hoeveel zetels krijgt zij ongeveer in de Tweede Kamer? | 15 zetels | 10 zetels § 10% van 150 zetels is 15, niet 10. § begrip | 75 zetels § 75 zetels is de helft van de Kamer, niet 10%. § meerderheid | 1 zetel § Met 10% van de stemmen krijg je veel meer dan één zetel. § begrip | Nederland heeft evenredige vertegenwoordiging: 10% van de stemmen is ongeveer 10% van 150 zetels, dus 15.
10 | Een partij zit niet in de coalitie, maar steunt soms wel voorstellen van het kabinet. Hoe heet die partij? | Een oppositiepartij | Een regeringspartij § Een regeringspartij zit in de coalitie. Deze partij zit er niet in. § begrip | Een gedoogpartner, want elke steun maakt dat § Een gedoogpartner maakt vaste afspraken. Soms steunen maakt je nog geen gedoogpartner. § begrip | Een splinterpartij § Een splinterpartij is een heel kleine partij. Dat zegt niets over steun. § begrip | Elke partij buiten de coalitie hoort bij de oppositie. Ook de oppositie mag voorstellen van het kabinet steunen.
12 | In het ene land kiest elk district één winnaar, in Nederland telt elke stem landelijk mee. Wat is een gevolg van het Nederlandse stelsel? | Veel partijen in het parlement en bijna altijd een coalitie | Altijd twee grote partijen die om de beurt regeren § Dat past bij een districtenstelsel. Bij evenredige vertegenwoordiging zijn er juist veel partijen. § begrip | Stemmen op een kleine partij telt niet mee § Juist in het Nederlandse stelsel telt ook een stem op een kleine partij. § meerderheid | De grootste partij krijgt altijd de meerderheid § Bij evenredige vertegenwoordiging haalt bijna nooit één partij de meerderheid. § meerderheid | Evenredige vertegenwoordiging geeft kleine partijen een kans. Daardoor zijn er veel partijen en is een coalitie bijna altijd nodig.
`);

situaties('europa',`
6 | Je gaat met je ouders naar Spanje en betaalt daar met euro's. Waarom kan dat? | Spanje en Nederland gebruiken allebei de euro | Iedereen in de wereld betaalt met euro's § Niet overal: in veel landen gebruik je een andere munt. § lagen | De Verenigde Naties hebben de euro ingevoerd § De euro is een munt van een deel van de EU-landen, niet van de VN. § lagen | Spanje hoort bij Nederland § Spanje is een eigen land. Het gebruikt wel dezelfde munt. § begrip | Spanje en Nederland horen bij de eurozone: EU-landen die de euro als munt gebruiken.
7 | Je belt in Frankrijk met je telefoon en betaalt niets extra. Waar komt die regel vandaan? | Van de Europese Unie | Van jouw gemeente § Een gemeente gaat niet over bellen in het buitenland. § lagen | Van de provincie § De provincie maakt geen regels over telefoonkosten in Europa. § lagen | Van de telefoonwinkel § Het bedrijf moet zich houden aan een EU-regel. Het bedacht die regel niet zelf. § lagen | De EU besloot dat bellen en internetten in andere EU-landen niet duurder mag zijn dan thuis.
8 | Inwoners van alle EU-landen kiezen elke vijf jaar politici voor Europa. Welk orgaan kiezen zij? | Het Europees Parlement | De Europese Commissie § De Commissie wordt niet direct door de inwoners gekozen. § begrip | De Raad van de EU § In de Raad zitten ministers van de lidstaten. Die worden niet Europees gekozen. § begrip | De Verenigde Naties § De VN is een organisatie van landen, zonder verkiezingen door inwoners. § lagen | Het Europees Parlement is het enige EU-orgaan dat direct door de inwoners wordt gekozen.
9 | Een Nederlandse vrouw vindt dat Nederland haar mensenrechten schendt. De Nederlandse rechter geeft haar geen gelijk. Waar kan zij nog heen? | Het Europees Hof voor de Rechten van de Mens | De Europese Commissie § De Commissie doet geen uitspraken in zaken van burgers over mensenrechten. § begrip | De Tweede Kamer § De Kamer is geen rechter. Na de hoogste Nederlandse rechter kun je naar Straatsburg. § machten | De Veiligheidsraad van de VN § Die raad gaat over oorlog en vrede, niet over één burger. § lagen | Het Europees Hof voor de Rechten van de Mens in Straatsburg hoort bij de Raad van Europa, niet bij de EU.
10 | Een Pools bedrijf mag zonder extra invoerrechten tomaten verkopen in Nederland. Welke afspraak maakt dat mogelijk? | De interne markt van de EU | Het Kinderrechtenverdrag § Dat verdrag gaat over kinderen, niet over handel. § begrip | De NAVO § De NAVO is een verdrag over militaire samenwerking, niet over handel. § lagen | De Nederlandse Grondwet § De Grondwet regelt geen handel tussen EU-landen. § lagen | Op de interne markt van de EU bewegen goederen, diensten, geld en mensen vrij tussen de lidstaten.
12 | De EU wil een regel over plastic. De Commissie heeft een voorstel gedaan. Wie moeten er daarna mee instemmen? | Het Europees Parlement en de Raad van de EU | Alleen de Europese Commissie zelf § De Commissie doet het voorstel. Parlement en Raad beslissen samen. § machten | Alleen de Nederlandse Tweede Kamer § Eén nationaal parlement beslist niet over een EU-regel. § lagen | Het Europees Hof van Justitie § Het Hof oordeelt over de uitleg van EU-recht, maar keurt geen nieuwe regels goed. § machten | In de gewone wetgevingsprocedure doet de Commissie een voorstel. Het Parlement en de Raad moeten allebei instemmen.
`);

situaties('invloed',`
6 | De gemeente wil het voetbalveldje in jouw buurt bebouwen. Wat kun je doen om je stem te laten horen? | Inspreken bij de gemeenteraad of een petitie starten | Het hek van het veldje op slot doen § Iets afsluiten van de gemeente mag niet. Je kunt je mening wel laten horen. § vrijheid | Wachten tot je 18 bent en dan pas iets zeggen § Ook als je jonger bent, mag je je mening geven en inspreken. § begrip | Een boze reactie onder een filmpje van de burgemeester zetten § Een boze reactie online verandert het besluit meestal niet. Inspreken of een petitie wel. § online | Je mag inspreken bij de gemeenteraad of handtekeningen verzamelen in een petitie. Dat kan op elke leeftijd.
7 | Een groep jongeren wil demonstreren tegen klimaatbeleid. Wat is waar? | Demonstreren is een grondrecht, en je meldt het vooraf bij de gemeente | Demonstreren mag alleen met toestemming van de minister § De minister hoeft geen toestemming te geven. Meestal meld je het bij de gemeente. § lagen | Demonstreren mag alleen als je 18 jaar bent § Ook jongeren onder de 18 mogen demonstreren. § begrip | Bij een demonstratie mag je alles doen wat je wilt § Geweld en vernielingen vallen niet onder het recht op betoging. § vrijheid | Het recht op betoging staat in de Grondwet. Je meldt een demonstratie meestal vooraf, en zij moet vreedzaam blijven.
8 | Een milieuorganisatie praat vaak met Kamerleden om hen te overtuigen. Hoe heet dit? | Lobbyen | Stemmen § Stemmen doe je bij verkiezingen. Met politici praten om ze te overtuigen heet lobbyen. § begrip | Demonstreren § Demonstreren doe je op straat. Gesprekken met politici voeren heet lobbyen. § begrip | Rechtspreken § Een organisatie spreekt geen recht. Dat doet de rechter. § machten | Een pressiegroep of lobbyist probeert politici te overtuigen. Dat heet lobbyen.
9 | Je wilt dat de gemeente een zebrapad bij school aanlegt. Welke route is het meest direct? | Een raadslid mailen of inspreken bij de gemeenteraad | Een brief sturen naar de koning § De koning gaat niet over een zebrapad. Dat regelt de gemeente. § lagen | Een bericht sturen naar de Europese Commissie § De EU gaat niet over een zebrapad bij jouw school. § lagen | Een melding doen bij het waterschap § Het waterschap gaat over water, niet over zebrapaden. § lagen | Een zebrapad is een zaak van de gemeente. Raadsleden en de gemeenteraad zijn dan de juiste route.
10 | Een burgerinitiatief verzamelt 40.000 handtekeningen. Wat bereikt het daarmee? | De Tweede Kamer moet het voorstel bespreken | Het voorstel wordt meteen een wet § Handtekeningen maken nog geen wet. De Kamer bespreekt het voorstel wel. § meerderheid | De regering moet aftreden § Een burgerinitiatief kan de regering niet laten aftreden. § machten | Er komt een bindend referendum § Nederland heeft geen bindend landelijk referendum. § begrip | Met 40.000 handtekeningen zet je een onderwerp op de agenda van de Tweede Kamer. De Kamer beslist daarna zelf.
12 | Een actiegroep bezet een snelweg. Sommigen zeggen: dat is gewoon demonstreren. Welke afweging is juist? | Het recht op betoging botst met veiligheid en de rechten van anderen | Een bezetting is altijd een grondrecht, dus er is niets af te wegen § Ook grondrechten hebben grenzen. De overheid moet hier afwegen. § vrijheid | Demonstreren is altijd verboden als het verkeer hindert § Hinder hoort soms bij demonstreren. Het gaat om de grens bij gevaar. § vrijheid | Alleen de meerderheid mag bepalen of een demonstratie mag § Grondrechten beschermen juist ook minderheden. § meerderheid | Het recht op betoging is niet onbeperkt. De burgemeester mag ingrijpen voor veiligheid, gezondheid of tegen wanorde.
`);

situaties('regels',`
1 | In de klas is de regel: niet rennen. Waarom is die regel er? | Zodat niemand valt of zich bezeert | Omdat de juf graag stilte wil § Dat is niet de reden. De regel is er voor de veiligheid. § begrip | Omdat rennen saai is § Rennen is niet saai. Binnen is het gevaarlijk. § begrip | Zodat de kinderen moe worden § Een regel is er niet om moe te worden. Hij beschermt je. § begrip | Een goede regel heeft een reden. Niet rennen in de klas zorgt ervoor dat niemand valt.
2 | Bij het spel tikkertje roept Sem: "Ik doe niet meer mee als ik af ben!" Wat helpt? | Vooraf samen de regels afspreken | Sem mag altijd zelf de regels maken § Dan is het niet eerlijk voor de andere kinderen. § vrijheid | Er zijn geen regels nodig bij een spel § Zonder regels weet niemand hoe het spel gaat. § begrip | Wie het snelst is, mag de regels bepalen § De snelste mag niet alles bepalen. Regels gelden voor iedereen. § meerderheid | Regels maak je samen. Dan weet iedereen wat er mag, en geldt het voor iedereen.
3 | Je fietst door rood terwijl er geen auto is. Wat is waar? | Je overtreedt een wet, ook als er niemand is | Het mag, want er is toch geen gevaar § De verkeersregels gelden altijd, ook als het rustig is. § vrijheid | Het mag alleen als je haast hebt § Haast is geen reden om een wet te overtreden. § vrijheid | Verkeersregels gelden alleen voor auto's § Ook fietsers moeten zich aan de verkeersregels houden. § begrip | Verkeersregels zijn wetten. Ze gelden voor iedereen, ook als er niemand kijkt.
4 | Op school mag je geen telefoon gebruiken in de klas. Thuis mag het wel. Wat is het verschil? | De school heeft een eigen regel, thuis maken je ouders de regels | Thuis is het een wet en op school niet § Dit zijn allebei geen wetten. Het zijn afspraken van school en van thuis. § begrip | De school mag geen regels maken § Een school mag wel eigen regels maken voor in de klas. § begrip | Op school geldt de wet van de gemeente § De gemeente bepaalt niet of je in de klas je telefoon gebruikt. § lagen | Een regel geldt in een groep, zoals een school of gezin. Een wet geldt voor iedereen in het land.
5 | De klas wil een nieuwe regel: "Wie te laat is, mag nooit meer naar buiten." Wat is het probleem? | De straf is te zwaar voor de overtreding | De regel is te kort § De lengte van een regel maakt niet uit. Een straf moet passen bij wat je deed. § begrip | Regels mogen nooit over te laat komen gaan § Een regel over op tijd komen kan prima. Het gaat om de straf. § begrip | Een klas mag nooit samen regels maken § Een klas mag samen afspraken maken. Ze moeten wel eerlijk zijn. § meerderheid | Een goede regel is eerlijk. Een straf hoort in verhouding te staan tot wat iemand deed.
6 | Iemand gooit afval op straat. Een agent geeft hem een boete. Waarom mag dat? | Er is een regel van de gemeente die afval op straat verbiedt | De agent mag zelf verzinnen wat verboden is § Een agent handhaaft bestaande regels. Hij verzint ze niet zelf. § machten | Omdat de buren het vervelend vinden § Ergernis is niet genoeg voor een boete. Er moet een regel zijn. § begrip | Omdat afval gooien in de Grondwet staat § Afval gooien staat niet in de Grondwet. Gemeenten regelen dit zelf. § lagen | De gemeente maakt regels over afval. Een agent of handhaver mag een boete geven als iemand zo'n regel overtreedt.
`);

situaties('grondrechten',`
4 | Lina mag niet meedoen met voetbal, omdat ze een meisje is. Welk grondrecht wordt geschonden? | Gelijke behandeling | Vrijheid van godsdienst § Het gaat hier niet om geloof, maar om ongelijke behandeling. § begrip | Recht op onderwijs § Het gaat niet om school, maar om ongelijke behandeling. § begrip | Vrijheid van meningsuiting § Lina mag niet meedoen. Dat gaat over gelijke behandeling. § begrip | Artikel 1 van de Grondwet: gelijke gevallen worden gelijk behandeld. Uitsluiten omdat iemand een meisje is, is discriminatie.
5 | Een schrijver zet in de krant dat hij het oneens is met de regering. Mag dat? | Ja, dat is vrijheid van meningsuiting | Nee, je mag de regering niet bekritiseren § In een democratie mag je kritiek geven op de regering. § vrijheid | Alleen als de minister het goedkeurt § Een minister hoeft niet vooraf mee te lezen. Dat is censuur. § vrijheid | Alleen als de koning het goedkeurt § Ook de koning keurt geen krantenstukken goed. § machten | Vrijheid van meningsuiting en persvrijheid: je mag je mening geven, zonder dat de overheid vooraf controleert.
7 | Een school wil de kluisjes van leerlingen openen zonder reden. Welk grondrecht speelt hier? | Het recht op privacy | Het recht op vereniging § Vereniging gaat over samen een club oprichten, niet over kluisjes. § begrip | Het kiesrecht § Kiesrecht gaat over stemmen, niet over je spullen. § begrip | Vrijheid van onderwijs § Vrijheid van onderwijs gaat over het stichten van scholen, niet over kluisjes. § begrip | Het recht op privacy beschermt je persoonlijke spullen en gegevens. Een school heeft een goede reden en regels nodig.
8 | Ouders willen een school stichten met een eigen geloofsrichting. Welk grondrecht maakt dit mogelijk? | Vrijheid van onderwijs | Gelijke behandeling § Gelijke behandeling verbiedt discriminatie. Een school stichten valt onder vrijheid van onderwijs. § begrip | Recht op privacy § Privacy gaat over je persoonlijke leven, niet over het stichten van een school. § begrip | Vrijheid van meningsuiting § Je mening geven is iets anders dan een school stichten. § begrip | Artikel 23 van de Grondwet: vrijheid van onderwijs. Ook bijzondere scholen worden door de overheid betaald.
10 | De overheid moet zorgen dat er genoeg huizen zijn. Wat voor grondrecht is dat? | Een sociaal grondrecht | Een klassiek grondrecht § Een klassiek grondrecht beschermt je tegen de overheid. Hier moet de overheid iets doen. § begrip | Een mensenrecht van de EU § Het gaat hier om de Nederlandse Grondwet, niet om een EU-regel. § lagen | Een kiesrecht § Kiesrecht gaat over stemmen, niet over huizen. § begrip | Sociale grondrechten vragen de overheid om te zorgen, zoals voor woningen, werk en gezondheidszorg.
12 | Een rapper zingt teksten die oproepen tot geweld tegen een groep. Hij zegt: "Vrijheid van meningsuiting!" Wat klopt? | Die vrijheid heeft grenzen: aanzetten tot geweld en haat is strafbaar | Vrijheid van meningsuiting is onbeperkt, dus alles mag § Ook deze vrijheid heeft grenzen in de wet. § vrijheid | Muziek valt nooit onder de wet § Ook in een liedje kan een tekst strafbaar zijn. § vrijheid | Alleen de meerderheid bepaalt wat je mag zeggen § Grondrechten beschermen ook minderheden. De wet bepaalt de grens. § meerderheid | Vrijheid van meningsuiting geldt "behoudens ieders verantwoordelijkheid volgens de wet". Aanzetten tot haat of geweld is strafbaar.
`);

situaties('mensenrechten',`
2 | In een land mogen meisjes niet naar school. Welk kinderrecht wordt geschonden? | Het recht op onderwijs | Het recht op spelen § Spelen is ook een recht, maar hier gaat het om naar school gaan. § begrip | Het recht op een naam § Een naam krijgen is een ander recht. Hier gaat het om school. § begrip | Het recht om te stemmen § Kinderen stemmen niet. Hier gaat het om onderwijs. § begrip | Alle kinderen hebben recht op onderwijs, jongens en meisjes. Dat staat in het Kinderrechtenverdrag.
4 | Een kind moet elke dag in een fabriek werken in plaats van naar school gaan. Wat is dit? | Kinderarbeid, en dat is in strijd met kinderrechten | Gewoon een bijbaantje § Een bijbaantje naast school is iets anders dan elke dag werken in plaats van school. § begrip | Iets wat alleen ouders mogen bepalen § Ouders mogen hun kind niet laten werken in plaats van naar school te gaan. § vrijheid | Toegestaan als het kind het zelf wil § Ook als het kind het wil, beschermen kinderrechten het tegen zwaar werk. § vrijheid | Het Kinderrechtenverdrag beschermt kinderen tegen werk dat schadelijk is of hen van school houdt.
6 | De gemeente wil het jeugdhonk sluiten. Niemand vraagt de jongeren wat zij ervan vinden. Welk kinderrecht speelt hier? | Het recht om gehoord te worden | Het recht op een eigen kamer § Dat recht bestaat niet zo. Het gaat om meepraten over besluiten. § begrip | Het recht op vrije tijd zonder regels § Kinderen hebben recht op vrije tijd, maar niet zonder regels. Hier gaat het om gehoord worden. § vrijheid | Het recht om te stemmen voor de gemeenteraad § Kinderen stemmen niet. Ze hebben wel recht om gehoord te worden. § begrip | Kinderen hebben het recht hun mening te geven over zaken die hen raken. Daar moet serieus naar geluisterd worden.
8 | Een journalist wordt zonder proces gevangengezet omdat hij de regering bekritiseerde. Welke rechten worden geschonden? | Vrijheid van meningsuiting en recht op een eerlijk proces | Alleen het recht op onderwijs § Het gaat niet om school, maar om meningsuiting en een eerlijk proces. § begrip | Geen, want een regering mag dat bepalen § Ook een regering moet zich aan mensenrechten houden. § machten | Alleen het recht op privacy § Privacy speelt minder. Vooral meningsuiting en een eerlijk proces worden geschonden. § begrip | Volgens de Universele Verklaring mag niemand willekeurig worden opgesloten, en mag iedereen zijn mening uiten.
10 | Een land zegt: "Mensenrechten zijn een westers idee, die gelden hier niet." Wat is het tegenargument? | De Universele Verklaring is door de VN aangenomen en geldt voor iedereen | Mensenrechten gelden alleen in Europa § Dat is juist het idee dat je weerlegt. Ze gelden overal. § groep | Elk land mag zelf kiezen welke rechten mensen hebben § Mensenrechten zijn universeel: niet afhankelijk van het land waar je woont. § vrijheid | Alleen de meerderheid van een land bepaalt welke rechten gelden § Mensenrechten beschermen juist ook minderheden tegen de meerderheid. § meerderheid | Mensenrechten zijn universeel. De Universele Verklaring (1948) is door de VN aangenomen voor alle mensen, overal.
12 | Een staat wil terrorismeverdachten zonder rechter maandenlang vasthouden. Welke afweging maakt een rechtsstaat? | Veiligheid is belangrijk, maar het recht op een eerlijk proces blijft gelden | Bij terrorisme gelden mensenrechten niet meer § Mensenrechten gelden ook voor verdachten. Daar zit juist hun kracht. § vrijheid | De meerderheid wil het, dus het mag § Grondrechten beschermen ook verdachten tegen de wil van de meerderheid. § meerderheid | Verdachten zijn schuldig, dus een rechter is niet nodig § Iedereen is onschuldig tot een rechter anders beslist. § machten | Ook bij ernstige dreiging blijft het recht op een eerlijk proces gelden. Een rechter toetst of iemand vast mag blijven zitten.
`);

situaties('machten',`
6 | Een rechter zegt dat een regel van de regering niet klopt met de wet. Mag dat? | Ja, de rechter is onafhankelijk en controleert | Nee, de regering is de baas van de rechter § De regering is niet de baas van de rechter. Rechters zijn onafhankelijk. § machten | Alleen als de koning het goedvindt § De koning heeft geen rol in een uitspraak van de rechter. § machten | Alleen als de Tweede Kamer het eerst zegt § Een rechter heeft geen toestemming van de Kamer nodig. § machten | Bij scheiding der machten controleert de onafhankelijke rechter ook de overheid.
7 | Wie in Nederland maakt de wetten? | De regering en het parlement samen | Alleen de rechters § Rechters passen wetten toe. Zij maken ze niet. § machten | Alleen de politie § De politie handhaaft wetten. Zij maakt ze niet. § machten | Alleen de koning § De koning tekent wetten, maar maakt ze niet alleen. § machten | De wetgevende macht bestaat uit de regering en het parlement samen.
8 | Een minister belt een rechter om te zeggen hoe die moet oordelen in een rechtszaak. Wat is het probleem? | De rechter moet onafhankelijk kunnen oordelen | De minister belde op het verkeerde moment § Het tijdstip is niet het probleem. Een minister mag een rechter niet sturen. § machten | Alleen de premier mag rechters bellen § Ook de premier mag een rechter niet vertellen hoe hij moet oordelen. § machten | Rechters moeten doen wat de regering zegt § Juist niet: rechters zijn onafhankelijk van de regering. § machten | Bij de trias politica moeten de machten gescheiden blijven. De uitvoerende macht mag de rechter niet beïnvloeden.
9 | De politie zet een snelheidscontrole neer. Tot welke macht hoort dat? | De uitvoerende macht | De wetgevende macht § De wetgevende macht maakt de wet over snelheid. De politie voert die uit. § machten | De rechterlijke macht § De rechter beslist pas later, als iemand bezwaar maakt of vervolgd wordt. § machten | De vierde macht: de pers § De pers controleert, maar zet geen snelheidscontroles neer. § begrip | De politie valt onder de uitvoerende macht: zij zorgt ervoor dat wetten worden nageleefd.
10 | Een president stuurt rechters weg die het niet met hem eens zijn. Waarom is dat gevaarlijk? | Dan controleert niemand meer of de president zich aan de wet houdt | Rechters mogen nooit ontslagen worden, ook niet bij fraude § Bij fraude kan een rechter wel weg, via vaste regels. Het gaat om politieke invloed. § machten | Omdat er dan te weinig rechters zijn § Het probleem is niet het aantal, maar dat de controle verdwijnt. § machten | Het is niet gevaarlijk: de president is door het volk gekozen § Ook een gekozen leider moet gecontroleerd worden door onafhankelijke rechters. § meerderheid | Machtenscheiding voorkomt machtsmisbruik. Zonder onafhankelijke rechters kan een leider zich boven de wet zetten.
12 | In Nederland zijn ministers geen lid van de Tweede Kamer. Waarom is dat belangrijk voor de controle? | Wie controleert, is zo niet dezelfde als wie gecontroleerd wordt | Zo hebben ministers meer vrije tijd § Het gaat niet om tijd, maar om de scheiding tussen controleren en besturen. § machten | Zo kan de Kamer de ministers kiezen § De Kamer kiest de ministers niet zelf. Het gaat om de controle. § machten | Omdat de koning dat zo wil § Het is een regel uit de Grondwet, geen wens van de koning. § machten | Een minister mag geen Kamerlid zijn (dualisme). Zo houdt de Kamer de regering beter onafhankelijk in de gaten.
`);

situaties('recht',`
5 | Iemand steelt een fiets. De politie pakt hem op. Wie beslist of hij schuldig is? | De rechter | De agent die hem oppakte § De agent zoekt uit wat er gebeurd is. Schuldig of niet beslist de rechter. § machten | De eigenaar van de fiets § De eigenaar mag aangifte doen, maar beslist niet over schuld. § machten | De burgemeester § De burgemeester gaat niet over schuld in een strafzaak. § machten | De politie spoort op, de officier van justitie vervolgt en de rechter beslist of iemand schuldig is.
6 | Jouw fiets is gestolen. Wat doe je als eerste? | Aangifte doen bij de politie | Zelf de dief straffen als je hem vindt § Zelf straffen mag niet. Dat is eigenrichting. Ga naar de politie. § vrijheid | Naar de rechter gaan § Eerst doe je aangifte. De rechter komt pas later. § machten | Een bericht met de naam van de dief online zetten § Online iemand beschuldigen kan schadelijk zijn en is soms strafbaar. § online | Met een aangifte meld je een strafbaar feit bij de politie. Zij kan dan gaan zoeken.
7 | Een verdachte heeft geen geld voor een advocaat. Wat gebeurt er? | Hij krijgt een advocaat toegewezen | Hij moet zichzelf verdedigen § In Nederland heb je recht op een advocaat, ook zonder geld. § begrip | De rechtszaak gaat dan niet door § De zaak gaat wel door. De verdachte krijgt hulp van een advocaat. § begrip | De officier van justitie verdedigt hem § De officier klaagt juist aan. Hij kan niet ook verdedigen. § machten | Iedereen heeft recht op een advocaat. Wie weinig geld heeft, krijgt gesubsidieerde rechtsbijstand.
9 | Twee buren hebben ruzie over een schutting. Wat voor rechtszaak is dat als het voor de rechter komt? | Een civiele zaak | Een strafzaak § Een strafzaak is de overheid tegen een verdachte. Hier hebben twee burgers ruzie. § begrip | Een bestuursrechtelijke zaak § Bij bestuursrecht gaat het om een burger tegen de overheid. § begrip | Een zaak voor het Europees Hof § Een schutting tussen buren gaat niet naar een Europees hof. § lagen | Bij een ruzie tussen burgers of bedrijven gaat het om civiel recht (privaatrecht).
10 | De gemeente weigert je een vergunning voor een dakkapel. Je bent het er niet mee eens. Wat doe je eerst? | Bezwaar maken bij de gemeente | Meteen naar de strafrechter § Dit is geen strafzaak. Eerst maak je bezwaar bij de gemeente. § begrip | De dakkapel toch bouwen § Bouwen zonder vergunning mag niet en kan een boete opleveren. § vrijheid | Een klacht indienen bij de Tweede Kamer § De Kamer behandelt geen losse vergunningen. Je maakt bezwaar bij de gemeente. § lagen | Tegen een besluit van de overheid maak je eerst bezwaar. Daarna kun je naar de bestuursrechter.
12 | Een 15-jarige pleegt een misdrijf. Welk recht geldt meestal? | Het jeugdstrafrecht, gericht op opvoeding en straf | Het volwassenenstrafrecht, net als iedereen § Voor jongeren tot 18 geldt meestal het jeugdstrafrecht. § begrip | Geen, want jongeren kunnen niet gestraft worden § Vanaf 12 jaar kun je in Nederland een straf krijgen. § begrip | Het civiel recht, omdat hij minderjarig is § Een misdrijf valt onder strafrecht, ook bij jongeren. § begrip | Voor jongeren van 12 tot 18 geldt het jeugdstrafrecht. Daarin staan opvoeding en het voorkomen van herhaling voorop.
`);

situaties('basiswaarden',`
2 | Tom heeft drie koekjes, Nina geen. Wat is solidair? | Tom geeft Nina er een | Tom eet ze snel alle drie op § Dan denkt Tom alleen aan zichzelf. Solidair is ook aan Nina denken. § begrip | Nina pakt er stiekem twee § Stiekem pakken is niet eerlijk. Solidair is samen delen. § begrip | Tom gooit er een weg § Weggooien helpt niemand. Delen helpt Nina wel. § begrip | Solidair zijn betekent dat je ook voor anderen zorgt. Delen met iemand die niets heeft, is solidair.
4 | Sara wil haar muziek keihard aanzetten om 3 uur 's nachts. Ze zegt: "Ik ben vrij!" Wat klopt? | Je vrijheid stopt waar je anderen schaadt | Vrijheid betekent dat alles altijd mag § Vrijheid is niet grenzeloos. Je mag anderen er geen last mee bezorgen. § vrijheid | Alleen de buren zijn vrij, Sara niet § Sara is ook vrij, maar niet ten koste van de nachtrust van anderen. § vrijheid | Vrijheid geldt alleen overdag § Het gaat niet om de tijd, maar om de grens: anderen niet schaden. § vrijheid | Vrijheid is zelf kiezen, zolang je een ander niet schaadt. 's Nachts lawaai maken schaadt de buren.
6 | Iedereen in Nederland betaalt mee aan de zorg, ook wie nooit ziek is. Welke waarde zit hierachter? | Solidariteit | Vrijheid § Vrijheid gaat over zelf kiezen. Samen betalen voor wie ziek is, is solidariteit. § begrip | Gelijkwaardigheid § Gelijkwaardigheid zegt dat iedereen evenveel waard is. Samen dragen heet solidariteit. § begrip | Privacy § Privacy gaat over je persoonlijke leven, niet over samen betalen. § begrip | Solidariteit: samen dragen we de kosten, zodat iedereen hulp krijgt die het nodig heeft.
8 | Een bedrijf betaalt mannen en vrouwen voor hetzelfde werk een ander loon. Welke waarde komt in het gedrang? | Gelijkwaardigheid | Vrijheid van meningsuiting § Het gaat hier niet om je mening geven, maar om gelijke beloning. § begrip | Solidariteit § Solidariteit gaat over zorgen voor anderen. Hier gaat het om gelijk behandelen. § begrip | Duurzaamheid § Duurzaamheid gaat over de toekomst van de aarde, niet over loon. § begrip | Gelijkwaardigheid: in gelijke gevallen gelijk behandelen. Gelijk werk verdient gelijk loon.
10 | De overheid wil dat iedereen een coronaprik haalt. Sommigen zeggen: "Mijn lichaam, mijn keuze." Welke waarden botsen? | Vrijheid en solidariteit | Gelijkwaardigheid en privacy § Privacy speelt een kleine rol. De kern is eigen keuze tegenover zorg voor anderen. § begrip | Solidariteit en duurzaamheid § Duurzaamheid speelt hier geen rol. Het gaat om eigen keuze en zorg voor anderen. § begrip | Er botsen geen waarden § Er is een duidelijke spanning tussen vrijheid en solidariteit. § vrijheid | Vrijheid (zelf beslissen over je lichaam) botst met solidariteit (anderen beschermen). Die afweging is lastig.
12 | Een filosoof zegt: "Echte gelijkheid betekent dat iedereen precies hetzelfde krijgt." Wat is een tegenwerping? | Wie meer nodig heeft, krijgt soms meer | Gelijkheid is altijd slecht en leidt tot onrecht § Dat is te kort door de bocht. De vraag is wat eerlijk is. § begrip | De meerderheid bepaalt wie wat krijgt § De meerderheid bepaalt niet vanzelf wat rechtvaardig is. § meerderheid | Alleen vrijheid telt in een samenleving, gelijkheid niet § In een democratie tellen vrijheid en gelijkwaardigheid allebei. § vrijheid | Gelijke kansen vragen soms ongelijke steun. Rechtvaardigheid gaat over wat iemand nodig heeft, niet alleen over gelijke delen.
`);

situaties('normen',`
1 | Je krijgt een cadeautje. Wat is de norm in Nederland? | Dank je wel zeggen | Het cadeautje meteen weggeven § Dat is niet wat je meestal doet. Je zegt dank je wel. § begrip | Niets zeggen § Niets zeggen vinden veel mensen onbeleefd. § begrip | Om nog een cadeautje vragen § Dat is niet beleefd. De norm is bedanken. § begrip | Een norm is een regel over hoe je je gedraagt. Bedanken voor een cadeautje is zo'n norm.
3 | Je vriend vertelt een geheim. Je mag het niet doorvertellen. Welke waarde zit daarachter? | Vertrouwen | Snelheid § Snelheid heeft niets met een geheim te maken. Het gaat om vertrouwen. § begrip | Geld § Een geheim bewaren heeft niets met geld te maken. § begrip | Winnen § Het gaat niet om winnen, maar om de ander kunnen vertrouwen. § begrip | Achter de norm "geheimen niet doorvertellen" zit de waarde vertrouwen.
5 | In de bus staat iemand op voor een oudere vrouw. Welke norm is dat? | Je laat oudere of zwakkere mensen zitten | Jongeren mogen nooit zitten in de bus § Jongeren mogen best zitten. Je staat op als iemand het nodig heeft. § begrip | Wie het eerst instapt, mag altijd blijven zitten § Dat is geen norm. Hier gaat het om rekening houden met anderen. § begrip | Alleen de buschauffeur mag kiezen wie zit § De chauffeur bepaalt dat niet. Het is een norm van beleefdheid. § begrip | Opstaan voor iemand die het nodig heeft, is een norm. De waarde erachter is respect en zorg voor anderen.
6 | Vroeger vonden veel mensen dat vrouwen na hun huwelijk moesten stoppen met werken. Nu niet meer. Wat laat dit zien? | Normen kunnen veranderen in de tijd | Normen veranderen nooit § Dit voorbeeld laat juist zien dat normen wel veranderen. § begrip | Vroeger waren er geen normen § Er waren wel normen, alleen andere dan nu. § begrip | Alleen wetten veranderen, normen niet § Ook normen veranderen, vaak eerder dan wetten. § begrip | Normen zijn afspraken in een samenleving. Als waarden veranderen, veranderen ook de normen.
7 | In het ene gezin eet je met mes en vork, in het andere met je handen. Wat zegt dat over normen? | Normen kunnen per groep verschillen | Eén van de twee gezinnen doet het fout § Er is hier geen fout. Normen verschillen per groep. § groep | Alleen de norm van de meerderheid telt § Een norm is niet beter omdat meer mensen hem volgen. § meerderheid | Eten met de handen is verboden in Nederland § Dat is niet verboden. Het is een verschil in gewoonte. § begrip | Normen verschillen per groep, land en tijd. Dat de ander iets anders doet, maakt het niet fout.
9 | Iemand zegt: "Liegen is altijd fout." Toch liegt een vrouw in de Tweede Wereldoorlog om Joodse onderduikers te beschermen. Wat laat dit zien? | Normen kunnen botsen met belangrijkere waarden | De vrouw deed iets fout, want liegen is altijd fout § Hier botst eerlijkheid met mensenlevens redden. Dan kun je anders afwegen. § begrip | Normen bestonden toen nog niet § Die normen bestonden wel. Ze botsten hier met elkaar. § begrip | Waarden doen er in een oorlog niet toe § Juist in een oorlog spelen waarden een grote rol. § begrip | Soms botst een norm (niet liegen) met een waarde die zwaarder weegt (een mensenleven beschermen).
`);

situaties('dialoog',`
1 | Jij en je vriendin willen allebei de rode stift. Wat is een goede oplossing? | Om de beurt de stift gebruiken | De stift afpakken en wegrennen § Afpakken maakt de ruzie groter. Om de beurt is eerlijker. § groep | Hard gaan huilen § Huilen lost het niet op. Praat samen over een oplossing. § begrip | De stift kapotmaken § Dan heeft niemand de stift. Dat is geen oplossing. § begrip | Samen een oplossing zoeken werkt het best, bijvoorbeeld om de beurt.
2 | Joep zegt iets en jij bent het er niet mee eens. Wat doe je? | Eerst luisteren, dan zeggen wat jij vindt | Hem meteen onderbreken § Onderbreken is niet fijn. Laat hem eerst uitpraten. § begrip | Weglopen zonder iets te zeggen § Dan weet Joep niet wat jij vindt. Praat erover. § begrip | Hem uitlachen § Uitlachen is gemeen. Je mag het oneens zijn en toch respect hebben. § groep | Bij een goed gesprek luister je eerst naar de ander. Daarna vertel je rustig wat jij vindt.
4 | Mila is boos op haar broer. Welke zin is een ik-boodschap? | "Ik vind het vervelend als je mijn spullen pakt." | "Jij pakt altijd alles van mij!" § Zo beschuldig je de ander. Daar wordt hij vaak boos van. § begrip | "Jij bent echt stom." § Dit is een scheldwoord, geen ik-boodschap. § begrip | "Iedereen vindt jou vervelend." § Je praat voor anderen. Een ik-boodschap zegt wat jij voelt. § groep | Een ik-boodschap zegt wat jij voelt. Dat werkt beter dan iemand beschuldigen met "jij doet altijd ...".
5 | Twee leerlingen hebben ruzie op het plein. Een getrainde leerling helpt hen praten zonder partij te kiezen. Hoe heet die rol? | Leerlingbemiddelaar | Scheidsrechter die een winnaar aanwijst § Een bemiddelaar wijst geen winnaar aan. Hij helpt samen een oplossing te vinden. § begrip | Advocaat van een van de twee § Een advocaat kiest partij. Een bemiddelaar juist niet. § begrip | Toeschouwer § Een toeschouwer kijkt alleen. Een bemiddelaar helpt actief. § begrip | Een bemiddelaar is neutraal. Hij helpt beide kanten luisteren en samen een oplossing te vinden.
7 | In een klassengesprek over een lastig onderwerp lopen de emoties hoog op. Wat helpt? | Afspreken dat iedereen laat uitpraten en op de inhoud reageert | Het onderwerp verbieden § Een moeilijk onderwerp verbieden helpt niet. Goede gespreksregels wel. § vrijheid | Alleen de leraar laten praten § Dan leren leerlingen niet met elkaar in gesprek te gaan. § begrip | Wie het hardst praat, heeft gelijk § Hard praten maakt je niet gelijk. Goede argumenten tellen. § meerderheid | Vaste gespreksregels helpen: laten uitpraten, vragen stellen en reageren op wat iemand zegt, niet op wie het zegt.
8 | Iemand zegt in een discussie: "Jouw mening telt niet, jij bent nog maar een kind." Wat is hier mis? | Hij valt de persoon aan in plaats van het argument | Niets, want kinderen hebben geen mening § Kinderen hebben wel een mening, en die mag je geven. § begrip | Hij geeft een goed argument § Wie iets zegt, is geen argument. Het gaat om wat er gezegd wordt. § mening | Hij praat te zacht § De toon is niet het probleem. Het probleem is dat hij de persoon aanvalt. § begrip | Dit is een persoonsaanval (drogreden). Reageer op het argument, niet op wie het zegt.
`);

situaties('dilemma',`
5 | Je ziet dat je beste vriend steelt in de winkel. Wat maakt dit een dilemma? | Vriendschap botst met eerlijkheid | Er is geen dilemma: stelen mag als je vriend het doet § Stelen mag niet, ook niet van een vriend. Daarom is het lastig. § vrijheid | Het is alleen een probleem van de winkel § Het is ook jouw keuze: verraad je je vriend of niet? § begrip | De meeste vrienden zouden niets zeggen, dus het is makkelijk § Wat de meesten doen, maakt een keuze niet vanzelf juist. § meerderheid | Bij een dilemma botsen twee dingen die je allebei belangrijk vindt, zoals trouw aan een vriend en eerlijkheid.
6 | De gemeente wil camera's in het park voor meer veiligheid. Sommigen vinden dat een inbreuk. Welke waarden botsen? | Veiligheid en privacy | Duurzaamheid en geld § Daar gaat dit niet over. De camera's raken veiligheid en privacy. § begrip | Vrijheid en solidariteit § Privacy is wel een vorm van vrijheid, maar het tegenover staat hier veiligheid. § begrip | Er botsen geen waarden § Er is een echte afweging tussen veiligheid en privacy. § begrip | Camera's maken het misschien veiliger, maar je wordt ook bekeken. Dat is een botsing tussen veiligheid en privacy.
7 | Een arts weet dat een patiënt een besmettelijke ziekte heeft. Mag hij dat aan de werkgever vertellen? | Meestal niet: het beroepsgeheim beschermt de patiënt | Ja, want de werkgever betaalt § De werkgever betaalt niet voor medische informatie. Het beroepsgeheim geldt. § vrijheid | Ja, als de meerderheid van de collega's het wil § Een meerderheid kan het beroepsgeheim niet opheffen. § meerderheid | Nee, een arts mag nooit iets zeggen, ook niet bij groot gevaar § Bij groot gevaar voor anderen kan een arts soms toch iets melden. § begrip | Het beroepsgeheim beschermt de privacy van de patiënt. Alleen bij groot gevaar mag een arts dat afwegen.
9 | Een land kan veel geld verdienen met een kolenmijn, maar de natuur raakt beschadigd. Hoe weeg je dit dilemma af? | Je zet de gevolgen voor mensen, natuur en toekomst naast elkaar | Geld gaat altijd voor § Dat is geen afweging. Bij een dilemma kijk je naar alle gevolgen. § geld | De natuur gaat altijd voor, dus het is geen dilemma § Als er geen nadeel is aan één kant, is het geen dilemma. Hier wel. § begrip | De meerderheid in de regio beslist, dan is het opgelost § Een stemming beslist, maar lost de botsende waarden niet op. § meerderheid | Bij een dilemma weeg je de gevolgen voor iedereen. Je onderbouwt je keuze, ook als er een nadeel blijft.
10 | Een journalist heeft geheime documenten die laten zien dat een minister loog. Publiceren kan een bron in gevaar brengen. Welke afweging maakt hij? | Het belang van de waarheid tegen de veiligheid van de bron | Of het stuk genoeg lezers trekt § Lezers zijn niet de kern. Het gaat om waarheid tegenover veiligheid. § geld | Of de minister toestemming geeft § Een minister hoeft geen toestemming te geven. Dat zou censuur zijn. § vrijheid | Of het verhaal leuk is om te schrijven § Plezier is geen afweging bij een dilemma over waarheid en veiligheid. § begrip | De journalist weegt het publieke belang van de waarheid af tegen het risico voor zijn bron.
12 | Een filosoof zegt: "Doe wat het meeste geluk geeft voor de meeste mensen." Wat is een kritiek op dit idee? | De rechten van een minderheid kunnen dan worden opgeofferd | Geluk bestaat niet § Dat is geen sterke kritiek. De zwakte zit in wat er met minderheden gebeurt. § begrip | Het idee houdt te veel rekening met minderheden § Juist niet: het idee kijkt vooral naar de meerderheid. § meerderheid | Het is alleen bruikbaar voor kleine groepen § De kritiek gaat niet over de grootte, maar over de rechten van minderheden. § begrip | Het utilisme telt het totale geluk. Een kritiek is dat individuele rechten dan kunnen sneuvelen voor het belang van velen.
`);

situaties('identiteit',`
1 | Wat zegt iets over wie jij bent? | Wat je leuk vindt en waar je goed in bent | De kleur van je jas vandaag § Een jas wisselt elke dag. Dat zegt weinig over wie je bent. § begrip | Het weer van vandaag § Het weer zegt niets over jou. § begrip | Het nummer van je huis § Je huisnummer zegt niet wie jij bent. § begrip | Wat je leuk vindt, waar je goed in bent en wat je belangrijk vindt, horen bij jouw identiteit.
3 | Noah zit op voetbal, op scouting en in groep 5. Wat laat dit zien? | Je kunt bij meerdere groepen tegelijk horen | Je mag maar bij één groep horen § Iedereen hoort bij meerdere groepen tegelijk. § groep | Noah moet kiezen tussen voetbal en scouting § Dat hoeft niet. Hij kan bij allebei horen. § groep | Alleen school is een echte groep § Een sportclub en scouting zijn ook groepen. § begrip | Iedereen hoort bij meerdere groepen: gezin, klas, club. Samen vormen ze een deel van je identiteit.
5 | Je klasgenoten willen dat je meedoet met het pesten van een ander kind. Je wilt dat niet. Hoe heet dit? | Groepsdruk | Solidariteit § Solidariteit is zorgen voor anderen. Dit is druk om iets te doen wat je niet wilt. § begrip | Vriendschap § Echte vriendschap dwingt je niet tot pesten. § groep | Een compromis § Bij een compromis geven beide kanten iets toe. Hier is het druk van de groep. § begrip | Groepsdruk: je voelt je gedwongen iets te doen omdat de groep het wil. Nee zeggen is moedig.
6 | Een meisje voelt zich zowel Nederlands als Marokkaans. Wat is waar? | Je kunt je bij meerdere culturen thuis voelen | Je moet kiezen: Nederlands of Marokkaans § Je hoeft niet te kiezen. Een identiteit kan meerdere delen hebben. § groep | Alleen je paspoort bepaalt wie je bent § Een paspoort zegt iets over nationaliteit, niet over je hele identiteit. § begrip | Zij hoort dan bij geen van beide groepen § Ze hoort juist bij allebei. Dat is een rijkdom. § groep | Identiteit kan meerdere culturen tegelijk bevatten. Dat heet een meervoudige identiteit.
7 | Online doet Jesse zich stoerder voor dan hij in het echt is. Wat zegt dit over identiteit? | Mensen laten online soms een ander beeld van zichzelf zien | Online laat je altijd precies zien wie je bent § Online laten mensen vaak een mooier beeld zien dan in het echt. § online | Online heeft niemand een identiteit § Ook online laat je een deel van jezelf zien. § online | Stoer doen is verboden op internet § Het is niet verboden. Het laat zien dat een online beeld kan verschillen. § online | Online laat je vaak een gekozen beeld van jezelf zien. Dat is niet altijd hoe je echt bent.
9 | Een socioloog zegt: "Identiteit is niet vast, maar verandert door ervaringen." Welk voorbeeld past daarbij? | Iemand gaat na een jaar in het buitenland anders over dingen denken | Je identiteit ligt vast bij je geboorte § Dat is precies het idee dat de socioloog bestrijdt. § begrip | Alleen je naam bepaalt je identiteit § Een naam is een klein deel. Ervaringen vormen je ook. § begrip | Identiteit verandert alleen als de regering dat beslist § De regering bepaalt jouw identiteit niet. § machten | Ervaringen, mensen en groepen veranderen hoe je over jezelf denkt. Identiteit groeit mee.
`);

situaties('diversiteit',`
2 | In jouw klas vieren kinderen verschillende feesten. Wat is daar mooi aan? | Je leert van elkaar hoe anderen het vieren | Iedereen moet hetzelfde feest vieren § Iedereen mag zijn eigen feesten vieren. Verschil is normaal. § groep | Alleen het grootste feest telt § Een feest is niet belangrijker omdat meer mensen het vieren. § meerderheid | Over feesten mag je niet praten in de klas § Je mag wel over feesten praten. Zo leer je elkaar kennen. § vrijheid | Verschillen in de klas zijn normaal. Je kunt van elkaar leren.
4 | Een nieuwe leerling zit in een rolstoel. Het schoolreisje gaat naar een plek met veel trappen. Wat is gelijkwaardig? | Een plek kiezen waar iedereen mee kan | De leerling blijft op school § Dan wordt hij buitengesloten. Gelijkwaardig is dat iedereen mee kan. § groep | Hij mag mee, maar moet zelf maar zien hoe § Dat is geen eerlijke kans. Je zorgt dat hij echt mee kan. § begrip | De meerderheid wil die plek, dus het blijft zo § De meerderheid mag niet zomaar iemand uitsluiten. § meerderheid | Gelijkwaardig betekent dat iedereen kan meedoen. Soms vraagt dat een aanpassing.
6 | Nederland wordt een pluriforme samenleving genoemd. Wat betekent dat? | Er leven veel groepen met verschillende achtergronden en ideeën samen | Iedereen denkt en leeft hetzelfde § Dat is juist het tegenovergestelde van pluriform. § begrip | Er is maar één cultuur toegestaan § In een pluriforme samenleving bestaan meerdere culturen naast elkaar. § groep | Alleen mensen uit de randstad tellen mee § Pluriform gaat over verschillende groepen, niet over waar je woont. § begrip | In een pluriforme samenleving leven verschillende groepen, culturen en levensovertuigingen naast en met elkaar.
8 | Een werkgever kiest alleen sollicitanten die op hem lijken. Wat is het risico? | Mensen met een andere achtergrond krijgen geen eerlijke kans | Er is geen risico, hij mag kiezen wie hij wil § Een werkgever mag kiezen, maar niet discrimineren. § vrijheid | Het bedrijf wordt dan te groot § Het gaat niet om grootte, maar om eerlijke kansen. § begrip | Het risico is alleen dat het saai wordt § Het grootste risico is ongelijke behandeling. § groep | Onbewuste voorkeur kan leiden tot uitsluiting. Gelijke kansen vragen een eerlijke selectie.
10 | Een school wil diversiteit in het team. Welk argument past bij gelijkwaardigheid? | Leerlingen zien dat iedereen een plek kan krijgen, ongeacht achtergrond | Een divers team is altijd beter in alles § Dat is te sterk gesteld. Het gaat om gelijke kansen en voorbeelden. § begrip | Diversiteit is alleen goed voor de cijfers § Het gaat om gelijke kansen, niet alleen om cijfers. § begrip | Een divers team betekent dat niemand mag lijken op een ander § Diversiteit gaat over verschillen toelaten, niet over verbieden. § groep | Een divers team laat zien dat iedereen gelijke kansen heeft. Leerlingen herkennen zich in hun docenten.
12 | Een politicus zegt: "Wie hier komt, moet zich volledig aanpassen." Een ander zegt: "Iedereen mag zijn eigen cultuur houden." Welk begrip zoekt de balans? | Integratie: meedoen met behoud van eigen achtergrond | Assimilatie: de eigen cultuur helemaal loslaten § Dat sluit aan bij de eerste uitspraak, niet bij een balans. § begrip | Segregatie: groepen leven gescheiden § Bij segregatie leven groepen apart. Dat is geen balans. § groep | Discriminatie: groepen anders behandelen § Discriminatie is ongelijke behandeling, geen balans tussen aanpassen en behouden. § begrip | Integratie zoekt een balans: meedoen in de samenleving en tegelijk je eigen achtergrond mogen houden.
`);

situaties('levensbeschouwing',`
4 | Fatima doet mee aan de ramadan. Wat betekent dat? | Zij eet en drinkt overdag niet | Zij viert haar verjaardag § De ramadan is geen verjaardag, maar een maand van vasten. § begrip | Zij gaat op vakantie § De ramadan is een vastenmaand, geen vakantie. § begrip | Zij gaat elke dag naar school § Naar school gaat ze toch. De ramadan gaat over vasten. § begrip | Tijdens de ramadan vasten moslims van zonsopgang tot zonsondergang. Na zonsondergang eten ze samen.
5 | Een klasgenoot gelooft niet in een god. Hoe heet een levensbeschouwing zonder god die mensen centraal zet? | Humanisme | Boeddhisme § Het boeddhisme is een andere levensbeschouwing, met eigen leer. § begrip | Christendom § Het christendom gaat uit van een god. § begrip | Hindoeïsme § Het hindoeïsme kent goden. § begrip | Het humanisme gaat uit van de mens: zelf nadenken, verantwoordelijkheid nemen en respect voor anderen, zonder god.
7 | Een school stelt: "Iedereen mag zijn geloof hebben, maar een gebedsruimte is er niet." Welk grondrecht speelt hier? | Vrijheid van godsdienst | Vrijheid van onderwijs § Dat gaat over het stichten van scholen, niet over geloof uiten. § begrip | Kiesrecht § Kiesrecht gaat over stemmen. Hier gaat het om geloof. § begrip | Recht op privacy § Privacy gaat over persoonlijke gegevens, niet over geloof uiten. § begrip | Vrijheid van godsdienst betekent dat je je geloof mag hebben en uiten. Een school hoeft niet alles te faciliteren.
8 | Een minister wil dat alle scholen hetzelfde geloof onderwijzen. Wat is daarmee in strijd? | De scheiding van kerk en staat | De machtenscheiding § Machtenscheiding gaat over wetgeving, uitvoering en rechtspraak. Hier gaat het om kerk en staat. § machten | Het kiesrecht § Het gaat niet om stemmen, maar om de rol van de overheid bij geloof. § begrip | Het Kinderrechtenverdrag alleen § Ook de scheiding van kerk en staat in Nederland verbiedt dit. § begrip | Scheiding van kerk en staat: de overheid kiest geen geloof en bemoeit zich niet met wat kerken leren.
10 | Een winkel weigert een vrouw met een hoofddoek als verkoper. Is dat toegestaan? | Meestal niet: dat is discriminatie op grond van godsdienst | Ja, een winkel mag altijd weigeren wie hij wil § Een winkel mag niet discrimineren op grond van geloof. § vrijheid | Ja, want de meeste klanten dragen geen hoofddoek § Wat de meerderheid doet, maakt discriminatie niet goed. § meerderheid | Alleen als de vrouw nog geen 18 is § Leeftijd verandert niets aan het verbod op discriminatie. § begrip | Volgens de Algemene wet gelijke behandeling mag je iemand niet weigeren vanwege zijn of haar geloof.
12 | In het debat over religie in het openbaar zeggen sommigen: "Geloof hoort achter de voordeur." Wat is daar een tegenargument tegen? | Vrijheid van godsdienst geldt ook in de openbare ruimte | Religie is verboden buiten de kerk § Dat is onjuist. Je mag je geloof ook buiten uiten. § vrijheid | Alleen de meerderheid mag haar geloof tonen § Grondrechten gelden voor iedereen, ook voor minderheden. § meerderheid | Religie is privé, dus er is geen debat § Er is wel een debat: de grens tussen privé en publiek is niet scherp. § begrip | Vrijheid van godsdienst omvat ook het uiten van je geloof in het openbaar, binnen de grenzen van de wet.
`);

situaties('discriminatie',`
4 | Een kind zegt: "Meisjes kunnen niet voetballen." Wat is dit? | Een vooroordeel | Een feit § Dat is geen feit. Veel meisjes voetballen heel goed. § mening | Een regel van de voetbalclub § Dit is geen regel, maar een oordeel over een hele groep. § begrip | Een compliment § Het is geen compliment, maar een vooroordeel over meisjes. § groep | Een vooroordeel is een oordeel over een hele groep, zonder dat je de mensen kent.
5 | Je ziet dat een klasgenoot uitgelachen wordt om zijn huidskleur. Wat kun je doen? | Er iets van zeggen en de klasgenoot steunen | Meelachen, dan hoor je erbij § Meelachen maakt het erger. Steun de klasgenoot. § groep | Niets, het is niet jouw probleem § Je kunt helpen door iets te zeggen of hulp te halen. § groep | Het filmen en online zetten § Filmen en delen maakt het erger en kan strafbaar zijn. § online | Discriminatie is verboden. Je kunt iets zeggen, de klasgenoot steunen of hulp vragen bij een volwassene.
7 | Een verhuurder zegt tegen iemand met een buitenlandse naam: "Het huis is al weg." Even later krijgt iemand met een Nederlandse naam het wel. Wat is dit? | Discriminatie bij het verhuren van een woning | Gewoon pech § Als het huis wel aan een ander gaat, is het geen pech maar ongelijke behandeling. § groep | Een vrije keuze van de verhuurder die altijd mag § Een verhuurder mag niet discrimineren op afkomst. § vrijheid | Een misverstand over de prijs § Het gaat niet om de prijs. Het gaat om de naam. § begrip | Iemand anders behandelen om afkomst is discriminatie. Dat is verboden, ook bij het verhuren van een huis.
8 | Een groep wordt in films steeds als crimineel neergezet. Hoe heet zo'n vast beeld? | Een stereotype | Een feit § Een beeld in films is geen feit over een hele groep. § mening | Een mensenrecht § Een vast beeld van een groep is geen recht. § begrip | Een compromis § Een compromis is een oplossing waarbij beide kanten toegeven. § begrip | Een stereotype is een vast, vaak te simpel beeld van een groep. Het kan vooroordelen versterken.
10 | Je wordt gediscrimineerd bij een sollicitatie. Waar kun je terecht? | Bij een antidiscriminatievoorziening of het College voor de Rechten van de Mens | Bij de Tweede Kamer § De Kamer behandelt geen losse klachten. Er zijn speciale meldpunten. § lagen | Bij het waterschap § Het waterschap gaat over water, niet over discriminatie. § lagen | Nergens, discriminatie op werk is toegestaan § Discriminatie op werk is verboden. Je kunt het melden. § begrip | Elke gemeente heeft een antidiscriminatievoorziening. Het College voor de Rechten van de Mens geeft een oordeel.
12 | Een algoritme van de overheid controleerde vooral mensen met een dubbele nationaliteit op fraude. Wat ging er mis? | Een groep werd door het systeem ongelijk behandeld | Niets, computers kunnen niet discrimineren § Een algoritme kan wel discrimineren als de gegevens of regels oneerlijk zijn. § online | Er ging alleen iets mis met de prijs van de computer § Het probleem was niet de prijs, maar ongelijke behandeling. § begrip | Het was alleen een fout van de burgers zelf § Het systeem selecteerde op afkomst. Dat lag niet aan de burgers. § groep | Bij de toeslagenaffaire selecteerde een algoritme ook op nationaliteit. Dat leidde tot discriminatie van een groep.
`);

situaties('migratie',`
6 | Een Poolse vrouw komt in Nederland werken in de kassen. Hoe heet zij? | Een arbeidsmigrant | Een vluchteling § Een vluchteling vlucht voor oorlog of vervolging. Zij komt voor werk. § begrip | Een asielzoeker § Een asielzoeker vraagt bescherming. Zij komt voor werk. § begrip | Een toerist § Een toerist komt op vakantie, niet om te werken. § begrip | Een arbeidsmigrant verhuist naar een ander land om daar te werken.
7 | Een gezin vlucht uit een land in oorlog en vraagt in Nederland bescherming. Hoe heten zij nu? | Asielzoekers | Arbeidsmigranten § Arbeidsmigranten komen voor werk. Dit gezin vlucht voor oorlog. § begrip | Statushouders § Statushouder word je pas als je een verblijfsvergunning hebt. § begrip | Toeristen § Toeristen komen op vakantie, niet voor bescherming. § begrip | Asielzoekers vragen bescherming. Als zij een verblijfsvergunning krijgen, heten zij statushouders.
8 | Een statushouder leert Nederlands en zoekt werk. Wat is dit? | Integratie | Assimilatie § Bij assimilatie laat je je eigen cultuur helemaal los. Taal leren en werken is integratie. § begrip | Segregatie § Segregatie is juist apart leven. § groep | Emigratie § Emigratie is vertrekken uit je land. Hij is al hier. § begrip | Integratie betekent meedoen in de samenleving: de taal leren, werken, naar school en contact maken.
9 | Iemand zegt: "Alle migranten komen hier voor geld." Wat is daar mis mee? | Mensen migreren om veel verschillende redenen | Dat klopt, er is voor niemand een andere reden § Er zijn veel verschillende redenen. Dit is een vooroordeel. § groep | Migranten krijgen nooit geld § Dat is ook niet waar. Het punt is dat de uitspraak alle mensen over één kam scheert. § groep | Alleen hoogopgeleide mensen migreren naar Nederland § Migratie komt voor bij alle opleidingsniveaus. § groep | Dit is een generalisatie. Migranten verschillen sterk in redenen, opleiding en achtergrond.
10 | Een asielzoeker zou in zijn land vervolgd worden. Nederland stuurt hem toch terug. Welk principe wordt geschonden? | Het verbod op terugsturen naar gevaar | Het kiesrecht van alle Nederlanders § Kiesrecht gaat over stemmen. Hier gaat het om bescherming tegen terugsturen. § begrip | De vrijheid van onderwijs uit de Grondwet § Vrijheid van onderwijs heeft hier niets mee te maken. § begrip | Het recht op privacy van de asielzoeker § Privacy speelt hier geen rol. Het gaat om veiligheid. § begrip | Het Vluchtelingenverdrag verbiedt dat een land iemand terugstuurt naar een land waar hij vervolgd wordt.
12 | Een econoom zegt: "Arbeidsmigratie is goed voor de economie." Een ander zegt: "Het zet de woningmarkt onder druk." Hoe beoordeel je deze uitspraken? | Allebei kunnen waar zijn: je weegt voor- en nadelen met gegevens | Eén van de twee moet altijd liegen § Twee effecten kunnen tegelijk waar zijn. Je weegt ze af. § mening | De mening van de grootste partij is de waarheid § Wat de grootste partij vindt, is niet vanzelf waar. § meerderheid | Economie telt niet als het over mensen gaat § Economische gevolgen zijn een deel van de afweging. § geld | Migratie heeft vaak voor- en nadelen tegelijk. Je beoordeelt ze met cijfers en bronnen, niet met één uitspraak.
`);

situaties('meedoen',`
1 | Op het schoolplein ligt veel afval. Wat kun je doen? | Samen met je klas het afval opruimen | Er nog meer afval bij gooien § Dat maakt het erger. Opruimen helpt iedereen. § begrip | Wachten tot iemand anders het doet § Als iedereen wacht, gebeurt er niets. Jij kunt helpen. § groep | Op het afval springen § Dat helpt niet. Opruimen wel. § begrip | Meedoen kan klein: zelf helpen opruimen maakt de school mooier voor iedereen.
3 | Je oude buurvrouw kan niet goed lopen. Hoe kun je helpen? | Vragen of je een boodschap voor haar kunt doen | Haar uitlachen § Uitlachen is gemeen. Je kunt haar juist helpen. § groep | Niets doen, zij is niet jouw familie § Je kunt ook mensen helpen die geen familie zijn. § begrip | Haar fiets lenen zonder te vragen § Lenen zonder te vragen is niet goed. Vraag of je kunt helpen. § begrip | Iets doen voor een ander, zoals een boodschap, is een manier om mee te doen in je buurt.
5 | Esra helpt elke zaterdag bij de voedselbank zonder geld te krijgen. Hoe heet dit? | Vrijwilligerswerk | Een bijbaantje § Bij een bijbaantje krijg je geld. Esra krijgt niets. § geld | Een straf § Vrijwilligerswerk is geen straf, maar een eigen keuze. § begrip | Huiswerk § Huiswerk doe je voor school. Dit is helpen in de samenleving. § begrip | Vrijwilligerswerk is werk dat je doet zonder ervoor betaald te worden.
6 | De gemeente vraagt kinderen mee te denken over een nieuwe speeltuin. Waarom is dat slim? | Kinderen weten zelf het best wat ze leuk en veilig vinden | Dan hoeft de gemeente niets meer te betalen § De gemeente betaalt nog steeds. Meedenken gaat over goede ideeën. § geld | Kinderen beslissen dan alles alleen § Kinderen denken mee, maar de gemeente beslist. § meerderheid | Omdat volwassenen geen speeltuinen mogen ontwerpen § Volwassenen mogen dat wel. Kinderen helpen met goede ideeën. § begrip | Als de mensen voor wie iets bedoeld is meedenken, past het beter bij wat zij nodig hebben.
7 | Op de middelbare school doe je een maatschappelijke stage. Wat is het doel? | Ervaren hoe je kunt bijdragen aan de samenleving | Geld verdienen voor de school § De stage gaat niet om geld. Het gaat om bijdragen en leren. § geld | Een extra vak met een toets § Een stage is iets anders dan een vak met een toets. § begrip | Alleen leren werken in een fabriek § Een stage kan ook bij een zorginstelling, sportclub of buurthuis. § begrip | Een maatschappelijke stage laat je ervaren hoe je iets kunt betekenen voor anderen.
9 | In een dorp verdwijnt de bibliotheek. Bewoners richten samen een eigen leesplek op. Hoe heet dit? | Burgerinitiatief | Privatisering § Bij privatisering neemt een bedrijf een taak over. Hier doen bewoners het samen. § begrip | Lobby § Een lobby probeert politici te overtuigen. Hier doen bewoners het zelf. § begrip | Decentralisatie § Decentralisatie gaat over taken van de overheid naar lagere overheden. § lagen | Bij een burgerinitiatief nemen inwoners zelf het initiatief om iets te regelen voor hun omgeving.
`);

situaties('duurzaam',`
4 | Je hebt een lege plastic fles. Wat is het meest duurzaam? | Hem bij het plastic afval doen of opnieuw vullen | Hem in de sloot gooien § Dan komt plastic in de natuur. Dat is slecht voor dieren. § begrip | Hem bij het restafval gooien § Zo wordt het plastic niet hergebruikt. § begrip | Hem verbranden in de tuin § Verbranden geeft vieze rook en is verboden. § begrip | Hergebruiken of apart inleveren zorgt dat plastic een nieuw leven krijgt.
5 | Elke dag laat je ouders je met de auto naar school brengen, terwijl het maar een kilometer is. Wat is duurzamer? | Lopen of fietsen | Een grotere auto nemen § Een grotere auto gebruikt meer brandstof. § begrip | De auto laten draaien als je uitstapt § Dan verbruik je nog meer brandstof. § begrip | Twee keer per dag heen en weer rijden § Meer rijden is juist minder duurzaam. § begrip | Lopen of fietsen gebruikt geen brandstof en stoot geen CO₂ uit.
7 | Waardoor stijgt de temperatuur op aarde vooral? | Door broeikasgassen van olie, gas en kolen | Doordat de zon elk jaar groter wordt § De zon groeit niet elk jaar. Het komt vooral door broeikasgassen. § begrip | Door te veel bomen § Bomen nemen juist CO₂ op. § begrip | Door het ozongat alleen § Het ozongat is een ander probleem. De opwarming komt vooral door broeikasgassen. § begrip | Bij het verbranden van fossiele brandstoffen komt CO₂ vrij. Dat houdt warmte vast in de dampkring.
8 | Een T-shirt kost maar 3 euro. Wat zegt dat mogelijk over hoe het gemaakt is? | Dat de makers weinig betaald krijgen of de natuur schade lijdt | Dat het shirt van de beste kwaliteit is § Een heel lage prijs zegt meestal niets goeds over de kwaliteit. § geld | Dat de winkel geen winst maakt § Winkels maken ook bij lage prijzen winst. De kosten liggen vaak elders. § geld | Dat de overheid het shirt betaalt § De overheid betaalt geen T-shirts in winkels. § geld | Een heel lage prijs kan betekenen dat de echte kosten ergens anders betaald worden: door de makers of de natuur.
10 | Nederland heeft in het Klimaatakkoord van Parijs afspraken gemaakt. Wat is het doel? | De opwarming van de aarde beperken tot ruim onder 2 graden | Alle auto's in Nederland verbieden § Het akkoord verbiedt geen auto's. Het gaat om de totale uitstoot. § begrip | Alleen Nederland moet minder uitstoten § Bijna alle landen deden mee. Het is een wereldwijd akkoord. § lagen | Meer olie oppompen § Juist minder fossiele brandstoffen is het doel. § begrip | Het Akkoord van Parijs (2015): landen beperken samen de opwarming tot ruim onder 2 graden, en streven naar 1,5 graad.
12 | Een econoom wil een hoge CO₂-belasting. Een ander zegt dat arme gezinnen dan te veel betalen. Welke afweging speelt? | Effectief klimaatbeleid tegen een eerlijke verdeling van de lasten | Alleen de prijs van benzine telt § Het gaat niet alleen om benzine. Het gaat om wie de lasten draagt. § geld | Klimaatbeleid heeft geen gevolgen voor geld § Het heeft juist grote gevolgen voor de portemonnee. § geld | De meerderheid wil het niet, dus het is opgelost § Een stemming lost de afweging niet op. § meerderheid | Een CO₂-belasting kan effectief zijn, maar treft arme gezinnen relatief zwaar. Teruggave of compensatie kan dat oplossen.
`);

situaties('geld',`
1 | Je wilt een speelgoedauto van 5 euro. Je hebt 3 euro. Wat kun je doen? | Sparen tot je genoeg hebt | Hem uit de winkel meenemen zonder te betalen § Dat is stelen. Dat mag niet. § geld | Huilen tot iemand hem koopt § Huilen helpt niet om geld te krijgen. Sparen wel. § geld | Zeggen dat je al betaald hebt § Dat is liegen. Je moet echt betalen. § geld | Als je niet genoeg geld hebt, kun je sparen tot je het bedrag bij elkaar hebt.
3 | Je krijgt elke week 2 euro zakgeld. Je wilt een boek van 10 euro. Hoeveel weken moet je sparen? | 5 weken | 2 weken § Na 2 weken heb je 4 euro. Dat is te weinig. § geld | 10 weken § Na 10 weken heb je 20 euro. Je hebt het al eerder. § geld | 20 weken § Dat is veel te lang. 5 keer 2 euro is al 10 euro. § geld | 5 keer 2 euro is 10 euro. Na 5 weken heb je genoeg.
5 | In een reclame staat: "Nu kopen, later betalen!" Wat moet je weten? | Je moet het geld later toch betalen, soms met extra kosten | Het is dan gratis § Het is niet gratis. Je betaalt later. § geld | Je hoeft nooit te betalen § Je moet altijd betalen. Soms zelfs meer. § geld | Het is altijd goedkoper dan meteen betalen § Later betalen is vaak duurder, door rente of boetes. § geld | Achteraf betalen is lenen. Als je te laat betaalt, kunnen er extra kosten bij komen.
6 | Je hebt een abonnement van 10 euro per maand dat je bijna nooit gebruikt. Wat is slim? | Het abonnement opzeggen | Er nog een abonnement bij nemen § Dan geef je nog meer uit aan iets wat je niet gebruikt. § geld | Het laten lopen, het is maar 10 euro § 10 euro per maand is 120 euro per jaar. § geld | Een lening nemen om het te betalen § Lenen voor iets wat je niet gebruikt, maakt het erger. § geld | Vaste lasten lopen elke maand door. Wat je niet gebruikt, kun je beter opzeggen.
7 | Je leent 100 euro tegen 10% rente per jaar. Hoeveel betaal je na een jaar ongeveer terug? | 110 euro | 100 euro § Je betaalt ook rente. Dat is 10 euro extra. § geld | 90 euro § Rente komt erbij, niet eraf. § geld | 200 euro § 10% van 100 is 10 euro, niet 100 euro. § geld | Rente is de prijs van lenen. 10% van 100 euro is 10 euro, dus je betaalt 110 euro terug.
9 | Lisa verdient 900 euro per maand en geeft 1000 euro uit. Wat gebeurt er als dit zo doorgaat? | Ze krijgt schulden | Ze wordt rijker § Ze geeft meer uit dan er binnenkomt. Dan word je armer. § geld | Er gebeurt niets bijzonders § Elke maand komt ze 100 euro tekort. Dat loopt op. § geld | De bank betaalt het verschil voor haar § Een bank leent geld, maar dat moet ze terugbetalen. § geld | Als je uitgaven hoger zijn dan je inkomen, ontstaat er een tekort. Dat loopt elke maand verder op.
`);

situaties('verzorgingsstaat',`
6 | Jans opa is 70 jaar en werkt niet meer. Hij krijgt elke maand geld van de overheid. Hoe heet dat? | AOW | Zakgeld § Zakgeld krijgen kinderen van hun ouders. Dit geld komt van de overheid. § begrip | Studiefinanciering § Studiefinanciering is voor studenten, niet voor ouderen. § begrip | Kinderbijslag § Kinderbijslag krijgen ouders voor hun kinderen. § begrip | De AOW is een pensioen van de overheid voor iedereen die de AOW-leeftijd heeft bereikt.
7 | Iemand verliest zijn baan. Wat kan hij een tijdje krijgen? | Een WW-uitkering | AOW § De AOW is voor ouderen, niet voor wie zijn baan verliest. § begrip | Kinderbijslag § Kinderbijslag is voor ouders met kinderen. § begrip | Studiefinanciering § Studiefinanciering is voor studenten. § begrip | De WW (Werkloosheidswet) geeft tijdelijk een uitkering aan werknemers die hun baan verliezen.
8 | Waarom betaalt iemand met een hoog inkomen een groter deel aan belasting dan iemand met een laag inkomen? | Omdat Nederland een progressief belastingstelsel heeft | Omdat rijke mensen meer zorg gebruiken § Dat is niet de reden. Het gaat om draagkracht. § geld | Omdat iedereen precies hetzelfde bedrag betaalt § Dat is juist niet zo: hogere inkomens betalen meer. § geld | Omdat de meerderheid dat zo wil, zonder reden § Er is een reden: de sterkste schouders dragen de zwaarste lasten. § meerderheid | In een progressief stelsel stijgt het percentage belasting met het inkomen. De sterkste schouders dragen het meest.
9 | Iemand heeft geen werk, geen uitkering en geen spaargeld. Waar kan hij terecht? | Bij de gemeente voor bijstand | Bij de werkgever van zijn buurman § Een werkgever van een ander is niet verantwoordelijk. De gemeente regelt bijstand. § lagen | Bij het waterschap § Het waterschap regelt water, geen bijstand. § lagen | Nergens, dan heb je pech § De bijstand is juist het laatste vangnet. § begrip | De bijstand is het laatste vangnet van de verzorgingsstaat. De gemeente voert die uit.
10 | De kosten van de zorg stijgen snel doordat er meer ouderen zijn. Welke keuze moet de politiek maken? | Meer betalen, minder vergoeden of de zorg anders organiseren | Niets doen, de kosten dalen vanzelf § Als er meer ouderen komen, stijgen de kosten verder. § geld | Ouderen geen zorg meer geven § Zorg is een sociaal grondrecht. Dat kan niet zomaar. § begrip | Alleen de rijkste mensen laten betalen § Dat is één optie, maar niet de enige keuze. § geld | Vergrijzing maakt de zorg duurder. De politiek kiest tussen meer premie, minder vergoeden of slimmer organiseren.
12 | Een liberaal zegt: "Een te ruime verzorgingsstaat maakt mensen afhankelijk." Een sociaaldemocraat zegt: "Een vangnet geeft mensen kansen." Wat is de kern van dit verschil? | Hoeveel de overheid moet zorgen en hoeveel mensen zelf moeten doen | Of belasting wel of niet bestaat § Allebei accepteren belasting. Het verschil zit in hoeveel. § geld | Of mensen in Nederland geld nodig hebben § Daar zijn ze het over eens. De vraag is wie zorgt. § begrip | Of de rechter of de regering beslist § Het gaat niet om rechters, maar om de rol van de overheid. § machten | Het debat over de verzorgingsstaat gaat over eigen verantwoordelijkheid tegenover zorg van de overheid.
`);

situaties('nieuws',`
4 | In het nieuws staat: "Gisteren regende het 30 millimeter in Utrecht." Wat is dit? | Een feit | Een mening § Een mening is wat iemand vindt. Regen kun je meten, dus dit is een feit. § mening | Een advertentie § Er wordt niets verkocht. Het is een feit. § begrip | Een gerucht § Een gerucht is niet gecontroleerd. Regen wordt gemeten. § mening | Een feit kun je controleren. Hoeveel regen er viel, is gemeten.
5 | Een journalist schrijft: "Dit is de beste film van het jaar." Wat is dit? | Een mening | Een feit § Wat "de beste" is, vindt iemand. Dat is een mening. § mening | Een nieuwsbericht § In een nieuwsbericht staan vooral feiten. Dit is een mening. § mening | Een wet § Een journalist maakt geen wetten. § begrip | Woorden als "beste", "mooi" en "slecht" laten zien dat het om een mening gaat.
7 | Je leest een stuk met de kop "Column" boven aan de pagina. Wat kun je verwachten? | De mening van de schrijver | Alleen feiten zonder mening § Een column geeft juist de mening van de schrijver. § mening | Een reclame § Een column is geen reclame. Het is een mening. § begrip | Een wetsvoorstel § Een column is geen voorstel voor een wet. § begrip | In een column geeft de schrijver zijn eigen mening over een onderwerp.
8 | Een journalist wil een artikel schrijven over de gemeente. Mag de burgemeester eisen dat hij het eerst leest? | Nee, dat zou censuur zijn | Ja, de burgemeester bepaalt wat in de krant komt § De burgemeester heeft geen zeggenschap over de krant. Er is persvrijheid. § vrijheid | Ja, als het over de gemeente gaat § Ook over de gemeente mag een journalist vrij schrijven. § vrijheid | Alleen de koning mag artikelen goedkeuren § Niemand van de overheid mag artikelen vooraf goedkeuren. § machten | Persvrijheid: de overheid mag niet vooraf bepalen wat een journalist schrijft.
10 | Twee kranten schrijven over dezelfde demonstratie. De ene spreekt van "duizenden", de andere van "een paar honderd". Wat doe je? | Een derde bron zoeken, zoals de politie of een persbureau | De krant geloven die jij het leukst vindt § Wat je leuk vindt, maakt iets niet waar. Vergelijk bronnen. § mening | Aannemen dat ze allebei liegen § Dat hoeft niet. Ze kunnen verschillend tellen. Zoek meer bronnen. § mening | Het gemiddelde nemen en klaar § Een gemiddelde zegt niets als één bron fout zit. § mening | Bij tegenstrijdige berichten zoek je meer bronnen. Zo zie je welk getal het best onderbouwd is.
12 | Een nieuwsmedium kiest vooral verhalen die passen bij de mening van zijn lezers. Hoe heet dit? | Selectieve berichtgeving | Persvrijheid § Persvrijheid is het recht om te schrijven. Het gaat hier om een eenzijdige keuze. § begrip | Objectieve berichtgeving § Juist niet: dit is eenzijdig. § mening | Censuur § Censuur komt van de overheid. Hier kiest het medium zelf. § vrijheid | Bij selectieve berichtgeving kiest een medium wat het brengt. Lezers krijgen dan een eenzijdig beeld.
`);

situaties('online',`
2 | Iemand in een spel vraagt om je wachtwoord. Wat doe je? | Je geeft het niet en vertelt het aan een volwassene | Je geeft het, want hij is aardig § Ook als iemand aardig doet, geef je nooit je wachtwoord. § online | Je geeft de helft van je wachtwoord § Ook een deel van je wachtwoord geef je niet. § online | Je verandert je naam in het spel § Je naam veranderen helpt niet. Geef nooit je wachtwoord. § online | Je wachtwoord is geheim. Geef het nooit aan iemand online, ook niet als hij aardig lijkt.
4 | Je wilt een grappige foto van je vriendin online zetten. Wat doe je eerst? | Haar vragen of het mag | Gewoon plaatsen, het is maar een grap § Ook een grappige foto kan iemand pijn doen. Vraag eerst. § online | Plaatsen en later vragen § Als het online staat, is het moeilijk weg te halen. Vraag eerst. § online | Plaatsen met een andere naam erbij § Ook met een andere naam is het haar foto. Vraag eerst. § online | Vraag altijd toestemming voordat je een foto van iemand anders deelt.
6 | Je krijgt een bericht: "Je hebt een gratis telefoon gewonnen! Klik hier." Wat doe je? | Niet klikken, het is waarschijnlijk oplichting | Meteen klikken, je hebt gewonnen § Gratis prijzen die je niet verwacht, zijn vaak nep. § online | Je adres terugsturen § Geef je adres nooit aan onbekenden. § online | Doorsturen naar al je vrienden § Dan krijgen zij ook een nepbericht. § online | Berichten met prijzen die je niet verwacht, zijn vaak phishing. Klik niet op de link.
8 | In een groepsapp wordt een klasgenoot steeds belachelijk gemaakt. Wat is dit? | Online pesten | Gewoon grappen maken § Als iemand steeds wordt uitgelachen, is het pesten. § groep | Vrijheid van meningsuiting § Vrijheid betekent niet dat je anderen mag pesten. § vrijheid | Alleen erg als de leraar het ziet § Het is erg, ook als de leraar het niet ziet. § online | Online pesten is net zo erg als pesten op het plein. Maak screenshots en vertel het aan een volwassene.
10 | Iemand verspreidt zonder toestemming een naaktfoto van een klasgenoot. Wat is waar? | Dat is strafbaar, ook als je de foto alleen doorstuurt | Het mag als de foto al rondgaat § Doorsturen is ook strafbaar. Het maakt de schade groter. § online | Alleen de maker is strafbaar § Ook wie de foto doorstuurt, kan strafbaar zijn. § online | Het is pas strafbaar als je volwassen bent § Ook jongeren kunnen hiervoor gestraft worden. § begrip | Het verspreiden van seksueel beeldmateriaal zonder toestemming is strafbaar, ook voor wie het doorstuurt.
12 | Een app verzamelt je locatie, contacten en zoekgeschiedenis. Welke wet beschermt je in de EU? | De AVG | De Grondwet, en verder geen enkele wet § De Grondwet noemt privacy, maar de AVG regelt het precies. § lagen | Er is in de EU geen wet voor apps § De AVG geldt ook voor apps. § online | De Wegenverkeerswet van Nederland § Die wet gaat over verkeer, niet over gegevens. § begrip | De AVG (Algemene verordening gegevensbescherming) regelt dat bedrijven alleen gegevens mogen verzamelen met een goede reden, en dat je kunt vragen wat ze bewaren.
`);

situaties('beinvloeding',`
4 | Een youtuber laat een nieuw speelgoed zien en zegt: "Dit moet je hebben!" Wat moet je weten? | Hij krijgt er misschien geld voor | Hij vindt het altijd echt het beste § Hij kan betaald worden om het te laten zien. § online | Alles wat youtubers zeggen is waar § Youtubers kunnen ook reclame maken. § online | Het speelgoed is gratis § Hij laat het zien, maar jij moet het kopen. § geld | Veel youtubers en influencers krijgen geld om iets te laten zien. Dan is het eigenlijk reclame.
5 | Onder een filmpje staat "#ad". Wat betekent dat? | Het is reclame | Het filmpje is nieuw § #ad betekent advertentie, niet nieuw. § begrip | Het is gemaakt door een kind § #ad zegt niets over de maker. Het betekent reclame. § begrip | Het is een feit § #ad zegt dat het reclame is, niet dat het waar is. § mening | Met #ad of #reclame laat een maker zien dat hij betaald wordt voor het filmpje.
7 | Je kijkt veel voetbalfilmpjes. Nu zie je bijna alleen nog voetbal. Waardoor komt dat? | Een algoritme kiest wat bij jouw kijkgedrag past | Er bestaan geen andere filmpjes § Er zijn genoeg andere filmpjes. Het algoritme laat ze minder zien. § online | Je vrienden kiezen wat jij ziet § Je vrienden bepalen niet wat jij ziet. Een algoritme doet dat. § online | Het is toeval § Het is geen toeval. Het systeem leert van jouw klikken. § online | Een algoritme leert van wat je bekijkt en laat je daarna meer van hetzelfde zien.
8 | Een app is zo gemaakt dat je steeds wilt blijven scrollen. Waarom doen makers dat? | Hoe langer je kijkt, hoe meer reclame ze laten zien | Zodat je beter slaapt § Lang scrollen helpt juist niet bij slapen. § online | Omdat het verplicht is van de overheid § De overheid verplicht dat niet. Het gaat om geld. § geld | Zodat je minder tijd online doorbrengt § Het doel is juist dat je langer blijft. § online | Veel apps verdienen aan reclame. Hoe langer je kijkt, hoe meer zij verdienen.
10 | Jouw tijdlijn laat bijna alleen meningen zien die passen bij wat jij al vindt. Hoe heet dit? | Een filterbubbel | Persvrijheid § Persvrijheid gaat over journalisten. Dit gaat over wat jij te zien krijgt. § begrip | Een compromis § Een compromis is een oplossing tussen twee partijen. § begrip | Objectieve informatie § Juist niet: je ziet maar één kant. § mening | In een filterbubbel zie je vooral wat bij jou past. Daardoor mis je andere meningen.
12 | Een partij gebruikt gegevens om per kiezer een andere boodschap te tonen. Waarom is dat een risico voor de democratie? | Kiezers krijgen geen gedeeld beeld en kunnen gemanipuleerd worden | Het is geen risico, het is gewone reclame § Gerichte politieke reclame gaat verder dan gewone reclame. § online | Alleen omdat het veel geld kost § Het gaat niet om de kosten, maar om manipulatie. § geld | Omdat de meerderheid het niet wil § Het risico bestaat ook als de meerderheid het niet erg vindt. § meerderheid | Microtargeting kan kiezers manipuleren. Iedereen ziet een ander verhaal, waardoor een open debat lastiger wordt.
`);

situaties('desinfo',`
5 | Je ziet een filmpje: "Morgen is school dicht voor altijd!" Wat doe je? | Checken op de website van school of bij de juf | Het meteen geloven en doorsturen § Eerst checken. Zo voorkom je dat je nepnieuws verspreidt. § online | Je schooltas alvast thuis in de kast opruimen § Eerst checken of het klopt. § mening | Het aan je jongere broertje laten zien en vragen of het klopt § Je kat weet het niet. Check een betrouwbare bron. § begrip | Check opvallend nieuws altijd bij een betrouwbare bron voordat je het gelooft of deelt.
6 | Een bericht maakt je heel boos. Wat is slim? | Eerst checken voor je het deelt | Meteen delen, dan weten anderen het ook § Juist als je boos bent, moet je eerst checken. Nepnieuws speelt in op emoties. § online | Een boze reactie eronder zetten voor iedereen § Schelden maakt het niet waarder. Check eerst. § online | Het geloven, want het staat er echt geschreven § Wat er staat, hoeft niet waar te zijn. § mening | Nepnieuws wil je boos of bang maken. Hoe sterker je reageert, hoe beter je moet checken.
7 | Je ziet een foto van een haai op een snelweg na een storm. Hoe check je of hij echt is? | Met een omgekeerde zoekopdracht kijken waar de foto vandaan komt | Kijken of veel mensen hem liken § Veel likes betekenen niet dat iets waar is. § meerderheid | Het aan de persoon vragen die hem deelde § Die persoon weet het misschien zelf ook niet. Zoek de bron. § mening | Hem inzoomen tot je pixels ziet § Pixels zeggen weinig. Zoek waar de foto eerder verscheen. § begrip | Met een omgekeerde zoekopdracht vind je waar een foto eerder stond. Zo zie je of hij bewerkt of oud is.
9 | Een website ziet eruit als die van de NOS, maar het adres is nos-nieuws.info. Wat is er aan de hand? | Het is waarschijnlijk een nepsite | Het is een officiële NOS-site § De NOS gebruikt nos.nl. Een ander adres is verdacht. § online | Het maakt niet uit wat het adres is § Juist het adres helpt je nepsites te herkennen. § online | Het is betrouwbaar omdat het er professioneel uitziet § Ook nepsites kunnen er professioneel uitzien. § mening | Nepsites lijken soms op echte. Kijk altijd goed naar het webadres.
10 | Een filmpje toont een politicus die iets schokkends zegt. Hij ontkent het. Wat kan er aan de hand zijn? | Het kan een deepfake zijn, gemaakt met AI | Een politicus liegt altijd, dus het is echt § Niet alle politici liegen. En filmpjes kunnen nep zijn. § groep | Filmpjes kunnen niet nep zijn § Met AI kun je echte gezichten en stemmen nabootsen. § online | Als veel mensen het delen, is het echt § Hoe vaak iets gedeeld wordt, zegt niets over of het echt is. § meerderheid | Met AI kun je deepfakes maken: nepfilmpjes die echt lijken. Check de bron en zoek bevestiging.
12 | Een land verspreidt via nepaccounts berichten om verkiezingen in een ander land te beïnvloeden. Wat is dit? | Een desinformatiecampagne | Gewone politieke reclame § Bij politieke reclame is duidelijk wie de afzender is. Hier niet. § online | Persvrijheid § Persvrijheid beschermt journalisten, niet nepaccounts van een staat. § vrijheid | Een referendum § Een referendum is een stemming, geen campagne met nepaccounts. § begrip | Bij een desinformatiecampagne verspreidt iemand met opzet onjuiste berichten, vaak via nepaccounts.
`);


// ===== Burgerschap op Niveau · alle leerdoelen maken (na het inlezen van alle thema's en vragen) =====
THEMAS.forEach(themaLeerdoelen);

// ===== Didactiek: uitleg terug bij een fout, geheugenkaart als hulpmiddel, extra informatie voor de docent =====
// Bij rekenen zakt een leerling na een fout terug naar het model (strook, getallenlijn). Bij burgerschap is dat de uitleg
// van het begrip of de vaste stappen (bron checken, dilemma afwegen): na een fout op trede 3 staat bij de volgende opgave
// van dat leerdoel de uitleg er meteen bij (expliciete instructie + direct toepassen). Alleen bij oefenen, niet in toetsen.
function modelSteun(it){
  try{
    if(!SES||SES.soort!=='oefen'||it.trede!==3||it.bron==='spiegel') return '';
    const x=ldS(it.ld); if(!(x.frij>=1)) return '';
    return `<div class="uitlegblok modelsteun"><span class="eyebrow">Vorige keer ging het mis · denk aan de regel</span><p>${LD[it.ld].uitleg}</p></div>`;
  }catch(e){ return '' }
}
// Leerdoelen waarbij snelheid ertoe doet (automatiseren). Bij burgerschap geen: begrip en afwegen gaan hier vóór snelheid.
const AUTOMATISEREN = [];
function didactiekLabels(){ LDS.forEach(ld=>{ if(AUTOMATISEREN.includes(ld.id)||ld.auto) ld.auto=true }) }
// ----- geheugenkaart: de kern van elk thema in een paar regels (zoals de regelkaart bij Taal). Aan te zetten bij Account. -----
// Alleen bij oefenen; in toetsen niet. Gebruik wordt bij de opgave bewaard. Eén kaart per thema (sub = thema-id).
const REGELKAART = {
  inspraak:['Democratie: de mensen beslissen samen mee. Bij een stemming telt elke stem even zwaar.','De meerderheid beslist, maar de minderheid houdt haar rechten en mag haar mening blijven zeggen.','In de klas of op school: een klassenvergadering of leerlingenraad. Je kiest iemand die namens jou praat.'],
  bestuur:['Gemeente: burgemeester en wethouders (het college) besturen, de gemeenteraad controleert en beslist. Zij regelen dingen in de buurt: afval, speeltuinen, paspoort.','Provincie: Gedeputeerde Staten besturen, Provinciale Staten controleren; de commissaris van de Koning is voorzitter. Zij regelen natuur, wegen en streekvervoer.','Waterschap: dijken, waterpeil en schoon water. Ook het waterschap heeft een gekozen bestuur.'],
  rijk:['Regering = de koning en de ministers. Het kabinet = de ministers en staatssecretarissen, geleid door de minister-president.','Parlement = Staten-Generaal: de Tweede Kamer (150 leden, door ons gekozen) en de Eerste Kamer (75 leden, gekozen door de leden van Provinciale Staten).','De Tweede Kamer controleert de regering en mag wetten veranderen. De Eerste Kamer kan een wet alleen aannemen of verwerpen.'],
  verkiezingen:['Actief kiesrecht: je mag stemmen (Tweede Kamer: Nederlander en 18 jaar of ouder). Passief kiesrecht: je mag gekozen worden.','Een partijprogramma zegt wat een partij wil. Coalitie = de partijen die samen de regering steunen. Oppositie = de andere partijen.','Na de verkiezingen volgt de formatie: partijen onderhandelen over een coalitie en maken een regeerakkoord.'],
  europa:['De Europese Unie (27 landen) maakt afspraken over handel, vrij reizen, klimaat en de euro. Nederland is er vanaf het begin bij.','Europees Parlement: gekozen door de inwoners van de EU. Europese Commissie: doet voorstellen en voert uit. Raad van de EU: de ministers van de lidstaten.','Verenigde Naties (VN): bijna alle landen van de wereld, voor vrede en mensenrechten. De Raad van Europa is geen EU: daar hoort het Europees Hof voor de Rechten van de Mens bij.'],
  invloed:['Invloed uitoefenen kan op veel manieren: stemmen, inspreken bij de gemeenteraad, een petitie, demonstreren, een politicus mailen, lid worden van een partij.','Demonstreren mag (grondrecht). Meestal meld je het vooraf bij de gemeente. Geweld hoort er niet bij.','Pressiegroepen en lobbyisten proberen politici te overtuigen van hun standpunt.'],
  regels:['Regel = afspraak in een groep (thuis, klas, sportclub). Wet = regel van de overheid die voor iedereen in het land geldt.','Een goede regel is duidelijk, eerlijk voor iedereen en heeft een reden.','Overtreed je een wet, dan kun je een straf krijgen. Overtreed je een afspraak in de klas, dan volgt een gevolg dat de school afspreekt.'],
  grondrechten:['De Grondwet is de belangrijkste wet van Nederland. Hoofdstuk 1 bevat de grondrechten.','Artikel 1: gelijke gevallen gelijk behandelen, discriminatie is verboden. Andere grondrechten: vrijheid van meningsuiting, godsdienst, onderwijs, vergadering en betoging, en privacy.','Klassieke grondrechten beschermen je tegen de overheid. Sociale grondrechten vragen de overheid om te zorgen (werk, onderwijs, gezondheid).'],
  mensenrechten:['Mensenrechten gelden voor iedereen, overal. De Universele Verklaring van de Rechten van de Mens is van 1948 (VN).','Het Kinderrechtenverdrag (1989) geeft kinderen tot 18 jaar extra rechten: onderwijs, bescherming, spelen en gehoord worden.','Rechten en plichten horen bij elkaar: jij hebt rechten en je respecteert de rechten van anderen.'],
  machten:['Trias politica (Montesquieu): drie machten. Wetgevend: regering en parlement samen. Uitvoerend: de regering. Rechtsprekend: de rechters.','De machten controleren elkaar, zodat niemand alle macht heeft.','De rechter is onafhankelijk: de regering mag niet zeggen hoe een rechter moet oordelen.'],
  recht:['Politie: opsporen en handhaven. Officier van justitie (Openbaar Ministerie): besluit of iemand vervolgd wordt. Rechter: beslist of iemand schuldig is en welke straf hij krijgt.','Iedereen is onschuldig tot het tegendeel bewezen is. Een verdachte heeft recht op een advocaat.','Strafrecht: de overheid tegen een verdachte. Civiel recht: een ruzie tussen burgers of bedrijven. Bestuursrecht: een burger tegen de overheid.'],
  basiswaarden:['Vrijheid: je mag zelf kiezen, zolang je een ander niet schaadt.','Gelijkwaardigheid: iedereen is evenveel waard en wordt in gelijke gevallen gelijk behandeld.','Solidariteit: je zorgt ook voor anderen, bijvoorbeeld voor wie ziek is of weinig heeft.'],
  normen:['Waarde = wat je belangrijk vindt (eerlijkheid, respect). Norm = een regel voor gedrag die uit een waarde volgt (niet liegen).','Normen kunnen per groep, land of tijd verschillen. Vraag bij een norm: welke waarde zit erachter?'],
  dialoog:['Luister eerst, vat samen wat de ander zei en vraag door.','Gebruik een ik-boodschap: "Ik vind het vervelend als ..." in plaats van "Jij doet altijd ...".','Bij een conflict: zoek wat jullie allebei willen en bedenk samen een oplossing. Lukt het niet, vraag dan een bemiddelaar.'],
  dilemma:['Dilemma = een keuze tussen twee dingen die allebei belangrijk zijn. Elke keuze heeft een nadeel.','Noem de waarden die botsen (bijvoorbeeld vrijheid tegen veiligheid) en weeg de gevolgen voor iedereen.','Geef je keuze met een argument. Een ander mag met goede argumenten anders kiezen.'],
  identiteit:['Identiteit = wie je bent: wat je belangrijk vindt, waar je bij hoort, wat je goed kunt.','Je hoort bij meerdere groepen tegelijk (gezin, klas, sport, geloof). Groepsdruk: je doet iets omdat de groep het wil, niet omdat jij het wilt.'],
  diversiteit:['Mensen verschillen in afkomst, geloof, leeftijd, gender, beperking en meer. Nederland is een pluriforme samenleving.','Gelijkwaardig betekent niet dat iedereen hetzelfde is: verschillen zijn normaal, en iedereen telt mee.'],
  levensbeschouwing:['Levensbeschouwing = hoe je naar het leven kijkt. Dat kan een godsdienst zijn (zoals christendom, islam, jodendom, hindoeïsme of boeddhisme) of een overtuiging zonder geloof in een god, zoals het humanisme.','Vrijheid van godsdienst: iedereen mag een geloof kiezen en uiten, en ook geen geloof hebben.','Scheiding van kerk en staat: de overheid kiest geen geloof, en een geloof maakt geen wetten.'],
  discriminatie:['Vooroordeel = een oordeel over een groep zonder dat je de mensen kent. Stereotype = een vast beeld van een groep.','Discriminatie = iemand anders behandelen om afkomst, geloof, gender, seksuele oriëntatie, beperking of iets anders wat er niet toe doet. Dat is verboden (Grondwet artikel 1).','Zie of hoor je het? Zeg er iets van, steun degene die het overkomt, of meld het.'],
  migratie:['Migrant = iemand die naar een ander land verhuist (voor werk, studie of liefde). Vluchteling = iemand die moet vluchten voor oorlog of vervolging.','Asielzoeker = iemand die in een ander land bescherming vraagt. Krijgt hij een verblijfsvergunning, dan heet hij statushouder.','Integratie = meedoen in de samenleving: taal, school, werk en contact met anderen.'],
  meedoen:['Meedoen kan klein: iemand helpen, opruimen in de buurt, je mening geven op school.','Vrijwilliger = iemand die werk doet zonder er geld voor te krijgen.'],
  duurzaam:['Duurzaam = zo leven dat mensen later ook nog goed kunnen leven: minder verspillen, minder CO₂, spullen hergebruiken.','Klimaatverandering komt vooral door broeikasgassen uit fossiele brandstoffen (olie, gas en kolen).','Zelf: minder weggooien, afval scheiden, fietsen, tweedehands kopen. Overheid en bedrijven hebben ook een taak.'],
  geld:['Inkomen = geld dat binnenkomt. Uitgaven = geld dat je uitgeeft. Geef je minder uit dan er binnenkomt, dan kun je sparen.','Vaste lasten (huur, abonnementen) komen elke maand terug. Een begroting laat zien wat je overhoudt.','Lenen kost geld (rente). Koop je iets op afbetaling, dan betaal je meestal meer dan de prijs.'],
  verzorgingsstaat:['Verzorgingsstaat: de overheid zorgt voor een vangnet bij ziekte, werkloosheid en ouderdom (AOW).','Dat betalen we samen met belastingen en premies. Wie meer verdient, betaalt een groter deel (progressief).','Werknemersverzekeringen (zoals de WW) gelden voor wie werkt, volksverzekeringen (zoals de AOW) voor iedereen. Bijstand is het laatste vangnet.'],
  nieuws:['Feit = te controleren. Mening = wat iemand vindt.','Een nieuwsbericht vertelt wie, wat, waar, wanneer, waarom en hoe. Een column of opiniestuk geeft een mening.','Persvrijheid: journalisten mogen schrijven zonder dat de overheid het vooraf controleert.'],
  online:['Denk na voor je iets plaatst: wat online staat, krijg je moeilijk weer weg.','Deel geen wachtwoord of adres, en geen foto van een ander zonder toestemming.','Een gemeen bericht of iets engs gezien? Scheld niet terug, maar maak een screenshot, blokkeer en vertel het aan een volwassene.'],
  beinvloeding:['Reclame wil dat je iets koopt of doet. Influencers krijgen vaak betaald: let op #ad of #reclame.','Een algoritme kiest wat je te zien krijgt, op basis van wat je eerder bekeek. Zo zie je vooral meer van hetzelfde (filterbubbel).'],
  desinfo:['Check de bron: wie maakte het, wanneer, en zeggen andere betrouwbare bronnen hetzelfde?','Nepnieuws speelt vaak in op emotie (boos of bang). Hoe sterker je reageert, hoe beter je moet checken.','Foto\'s en filmpjes kunnen bewerkt of met AI gemaakt zijn. Zoek een foto terug met een omgekeerde zoekopdracht.'],
};
function regelkaartKnop(it){
  if(!S.regelkaart||!SES||SES.soort!=='oefen'||!REGELKAART[it.sub]) return '';
  return `<button class="rmknop" onclick="toonRegelkaart()" title="Geheugenkaart">📋 Geheugenkaart</button>`;
}
function toonRegelkaart(){
  const el=$('#rekenmachine'); if(!el) return; if(!el.hidden&&el.dataset.soort==='rk'){ el.hidden=true; return }
  const it=Q&&Q.it; if(!it) return; it.rkGebruikt=true;
  el.dataset.soort='rk'; el.hidden=false;
  el.innerHTML=`<div class="kaart tafelkaart regelkaart"><div class="mkop"><b>Geheugenkaart · ${esc(subVan(it.dom,it.sub).naam)}</b><button class="mdicht" onclick="$('#rekenmachine').hidden=true" aria-label="Sluiten">✕</button></div><ul>${REGELKAART[it.sub].map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div>`;
}
function zetRegelkaart(aan){ S.regelkaart=aan; bewaar(); melding(aan?'De geheugenkaart staat aan bij het oefenen.':'De geheugenkaart staat uit.'); if(scherm==='account') go('account') }
// ----- docent: vastgelopen, opdrachten, hulpmiddelen -----
function docentExtraHtml(){
  const op=Object.entries(S.opdr||{}); const opd=op.length?`<p class="klein"><b>Opdrachten:</b> ${op.map(([k,v])=>`${v.g} van ${v.n} goed (${datumKort(v.u)})`).join(' · ')}</p>`:'';
  const vast=S.vast&&Object.keys(S.vast).length?`<p class="klein"><b>Vastgelopen op:</b> ${Object.entries(S.vast).map(([n,t])=>`Niveau ${n} (${datumKort(t)})`).join(', ')}</p>`:'';
  const hulp=(S.regelkaart||S.rustig)?`<p class="klein"><b>Hulpmiddelen aan:</b> ${[S.regelkaart?'geheugenkaart':'',S.rustig?'rustige modus (50% extra tijd bij oefentoetsen)':''].filter(x=>x).join(', ')}</p>`:'';
  const zwak=LDS.filter(l=>l.niv===S.niv&&ldS(l.id).n>0&&ldS(l.id).b<50);
  const per={}; zwak.forEach(l=>{ per[l.dom]=(per[l.dom]||0)+1 });
  const tip=zwak.length?`<p class="klein"><b>Lastige leerdoelen op dit niveau:</b> ${Object.entries(per).map(([k,v])=>`${DOM[k].kort} ${v}`).join(' · ')}.${(per.D||0)+(per.R||0)>=2?' Tip: maak het concreet met de eigen gemeente (lokaal profiel) of een nieuwsbericht van deze week.':''}${(per.W||0)+(per.S||0)>=2?' Tip: bespreek samen één dilemma met vaste gespreksregels (luisteren, samenvatten, argument geven).':''}${(per.N||0)>=2?' Tip: check samen hardop één bericht: wie maakte het, wanneer, en wat zeggen andere bronnen?':''}</p>`:'';
  return tip+opd+vast+hulp;
}
didactiekLabels();

// ===== Opdracht van de docent: een leerdoel, domein of niveau klaarzetten voor de klas, met einddatum =====
// De opdracht komt via de klasinstelling van de server mee (S.klasinst.opdracht). De leerling ziet hem bovenaan
// het dashboard tot en met de einddatum; de voortgang staat in S.opdr (zichtbaar in het leerlingdetail van de docent).
function opdrachtNu(){
  const o=S&&S.klasinst&&S.klasinst.opdracht; if(!o||!o.niv) return null;
  if(o.tot&&vandaag()>o.tot) return null;
  if(o.ld&&!LD[o.ld]) return null;
  return o;
}
const opdrachtSleutel = o => String(o.gemaakt||o.titel);
function opdrachtVoortgang(o){ return (S.opdr||{})[opdrachtSleutel(o)]||{n:0,g:0} }
function opdrachtKaart(){
  const o=opdrachtNu(); if(!o) return '';
  const v=opdrachtVoortgang(o); const klaar=v.n>=o.n;
  return `<div class="kaart opdracht"><span class="eyebrow" style="color:var(--knop)">Opdracht van je docent${o.tot?' · tot en met '+new Date(o.tot+'T12:00').toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'}):''}</span>
    <h3 style="margin:6px 0">${esc(o.titel)}</h3><p class="zacht klein">${klaar?`Klaar: ${v.g} van de ${v.n} goed.`:`${Math.min(v.n,o.n)} van de ${o.n} opgaven gemaakt.`}</p>
    <button class="knop ${klaar?'zacht':''}" onclick="startOpdracht()">${klaar?'Nog een keer oefenen':v.n?'Verder met de opdracht':'Start de opdracht'}</button></div>`;
}
function startOpdracht(){
  const o=opdrachtNu(); if(!o) return go('home');
  const modus=o.ld?'ld':o.tv&&THEMAS[o.tv-1]?'tijdvak':o.dom?'domein':'slim';
  startOefen({modus,niv:o.niv,dom:o.dom,ld:o.ld,tv:o.tv,opdracht:opdrachtSleutel(o),n:o.n});
}
// na elke oefensessie: telt de sessie mee voor de opdracht?
function opdrachtBijwerken(){
  if(!SES||!SES.ctx||!SES.ctx.opdracht) return;
  const k=SES.ctx.opdracht; const oud=(S.opdr||{})[k]||{n:0,g:0};
  S.opdr=Object.assign({},S.opdr||{},{[k]:{n:oud.n+SES.res.length,g:oud.g+SES.res.filter(x=>x).length,u:Date.now()}});
  bewaar();
}

// ===== Schermen voor de leerling =====
// Paginakoppen: geen foto's meer (huisstijl Op Niveau: nachtblauwe banner, geen externe verbinding met een fotodienst).
// foto(k) bestaat nog zodat oude aanroepen blijven werken; de kleur komt uit .foto in huisstijl-app.css.
const foto=()=>'';
const VOET=()=>`<footer class="voettekst"><div class="in"><b>Burgerschap op <span class="o">Niveau</span></b><span>Democratie, rechtsstaat en samenleven, adaptief geoefend van groep 3 tot en met 6 vwo.</span><a href="#" onclick="go('contact');return false">Contact</a><span style="margin-left:auto">© 2026 Op Niveau · Alle rechten voorbehouden${typeof STEM!=='undefined'&&STEM.actief?' · Voorleesstem: ElevenLabs':''}</span>${voetSociaal()}</div></footer>`;
// socialemediaknoppen (src/sociaal.js), niet in de schoolomgeving: daar alleen de app zelf
const voetSociaal=()=>((typeof SCHOOL!=='undefined'&&SCHOOL)||(typeof S!=='undefined'&&S&&S.pilot)||(typeof schoolthema==='function'&&schoolthema()))?'':sociaalKnoppen();

let scherm='welkom', param={};
function go(naam,p={}){
  if(typeof gezinBlok==='function') naam=gezinBlok(naam);   // ouderabonnement verlopen: alleen het pauzescherm
  if(typeof metingEerst==='function') naam=metingEerst(naam);   // klas met meting: eerst de startmeting of de eindmeting (meting.js)
  if(naam!=='quiz') oefenActief=false;
  try{ if(typeof stopVoorlezen==='function') stopVoorlezen() }catch(e){}
  scherm=naam; param=p; document.body.dataset.scherm=naam;
  { const n=(naam==='quiz'&&typeof Q!=='undefined'&&Q&&Q.it)?Q.it.niv:(S&&S.niv)||0; document.body.dataset.fase=!n?'':n<=2?'jong':n<=4?'midden':n<=6?'po':'vo' }   // vormgeving past zich aan het niveau aan
  const f=SCHERMEN[naam]||SCHERMEN.home; $('#app').innerHTML=f(p); menu(); profiel(); window.scrollTo(0,0);
  if(naam==='quiz') naRender();
  try{ toegankelijk($('#app')) }catch(e){}
  if(typeof opnKnop==='function') opnKnop(naam, naam==='welkom');   // winkel-app (opnapp.js)
}
// Toegankelijkheid na elke render: figuren krijgen een tekstalternatief (de teksten en getallen uit de figuur),
// feedback wordt voorgelezen door schermlezers (aria-live), invoervakken en icoonknoppen krijgen een naam.
function figuurLabel(svg){
  if(svg.getAttribute('aria-label')||svg.getAttribute('aria-hidden')==='true') return;
  const t=[...svg.querySelectorAll('text')].map(x=>x.textContent.trim()).filter(Boolean);
  svg.setAttribute('role','img'); svg.setAttribute('aria-label',t.length?'Figuur met de teksten: '+t.slice(0,30).join(', '):'Figuur bij de opgave');
}
function toegankelijk(root){
  if(!root) return;
  $$('.figuur svg, .model svg',root).forEach(figuurLabel);
  const fb=$('#qfb',root); if(fb){ fb.setAttribute('aria-live','polite'); fb.setAttribute('role','status') }
  $$('input:not([aria-label]):not([id^="r"]), select:not([aria-label]), textarea:not([aria-label])',root).forEach(x=>{ if(!x.labels||!x.labels.length) x.setAttribute('aria-label',x.id==='antw'?'Jouw antwoord':x.id==='eenh'?'Eenheid':x.placeholder||'Invulvak') });
  $$('button',root).forEach(b=>{ if(!b.getAttribute('aria-label')&&b.title&&!/[A-Za-z]{3}/.test(b.textContent)) b.setAttribute('aria-label',b.title) });
}
function menu(){
  opnMenuVul();
  const m=$('#menu'); if(!m) return;
  if(!S||!S.naam||!S.niv){ m.innerHTML=''; return }
  const items=[['home','Dashboard'],['niveaus','Niveaus'],['planning','Planning'],['fouten','Foutenbank'],['oefentoets','Oefentoets'],['ouders','Ouders'],['account','Account']];
  if(DEV) items.push(['dev','🛠 Ontwikkelaar']);
  m.innerHTML=items.map(([k,t])=>`<button class="${scherm===k||(k==='home'&&scherm==='domein')?'aan':''}" onclick="go('${k}')">${t}</button>`).join('')+
    `<button onclick="go('docentLogin')" style="margin-left:auto">Docent</button>`;
}
function profiel(){
  const p=$('#profiel'); if(!p) return;
  if(!S||!S.naam){ p.innerHTML=`<a class="vpnavlink" href="https://op-niveau.nl/">Voor ouders</a>${['inloggen','docentLogin','gezinKoppel'].includes(scherm)?'':`<a class="knop klein vpinlogknop" href="#inloggen" onclick="vpNaarInloggen();return false">Inloggen</a>`}`; return }
  p.innerHTML=`<span id="syncStatus">${syncLabel()}</span><button class="profiel" onclick="go('account')"><span class="avatar">${esc(S.naam.trim()[0]||'?').toUpperCase()}</span><span>${esc(S.naam.split(' ')[0])}${S.niv?' · Niveau '+S.niv:''}</span></button>`;
}
function melding(t,ms=3500){ const d=document.createElement('div'); d.className='melding'; d.innerHTML=t; document.body.appendChild(d); setTimeout(()=>d.remove(),ms) }
const balk=(b,k)=>`<div class="balk"><i style="width:${Math.max(0,Math.min(100,b))}%;${k?`background:${k}`:''}"></i></div>`;

// ---------- account ----------
function klasSelect(id,gekozen=''){ const opt=k=>`<option ${k===gekozen?'selected':''}>${esc(k)}</option>`;
  return `<select id="${id}"><option value="" disabled ${gekozen?'':'selected'}>Kies…</option><optgroup label="Basisschool">${GROEPEN.map(opt).join('')}</optgroup>${SCHOOLTYPEN.map(t=>`<optgroup label="${t.id}">${KLASSEN.filter(k=>k.endsWith(' '+t.id)).map(opt).join('')}</optgroup>`).join('')}</select>` }
async function nieuwAccount(){
  const naam=$('#wNaam').value.trim().replace(/\s+/g,' '), klas=$('#wKlas').value;
  if(!KLASSEN.includes(klas)){ melding('Kies je groep of klas.'); return }
  if(naam.length<3||!naam.includes(' ')){ melding('Vul je voor- én achternaam in.'); return }
  const inschrijfcode=($('#wCode')&&$('#wCode').value||'').trim();
  if(serverModus()&&inschrijfcode.length<6){ melding('Vul de inschrijfcode in. Die krijg je van je leerkracht of via Contact onderaan de pagina.'); return }
  const btn=$('#wMaak'); btn.disabled=true; btn.textContent='Bezig…';
  S=nieuweStaat(); S.naam=naam; S.klas=klas;
  if(serverModus()){
    try{ const j=await api('nieuw2',{naam,klas,inschrijfcode}); S.id=j.id; S.code=j.code; S.klasinst=j.klasinst; bewaar(false); go('code'); return }
    catch(e){ btn.disabled=false; btn.textContent='Account maken'; melding('Account maken lukte niet: '+esc(e.message)+'. Controleer je internet.'); S=null; return }
  }
  S.id='LOKAAL-'+Math.random().toString(36).slice(2,6).toUpperCase(); bewaar(false); go('instapIntro');
}
// demo: proberen zonder account, er gaat niets naar de server
// eerst de groep of klas kiezen; daarna meteen oefenen op het niveau van die groep (de instaptoets is ?test=1)
function demoStart(){ S=nieuweStaat(); Object.assign(S,{id:'DEMO-'+Math.random().toString(36).slice(2,6).toUpperCase(),code:'DEMO',naam:'Demo',demo:true}); bewaar(false); melding('Demo: er gaat niets naar de server. Log als docent in met de code DEMO voor een voorbeeld van het docentendashboard.',7000); go('klasKiezen');
}
async function herstelAccount(){
  const id=$('#hId').value.trim().toUpperCase(), code=$('#hCode').value.trim();
  if(!id||code.length!==6){ melding('Vul je leerling-ID en je herstelcode van 6 cijfers in.'); return }
  try{ const j=await api('herstel2',{id,code}); S=Object.assign(nieuweStaat(),migreer(j.staat)); S.id=id; S.code=code; S.klasinst=j.klasinst; bewaar(false); melding('Welkom terug, '+esc(S.naam.split(' ')[0])+'!'); go(S.niv?'home':'instapIntro') }
  catch(e){ melding(esc(e.message)) }
}
function kiesKlas(){ const k=$('#kKlas').value; if(!KLASSEN.includes(k)){ melding('Kies je groep of klas.'); return } S.klas=k; S.klasU=Date.now();
  if(S.demo&&!S.opnTest&&!S.niv){ const n=startNiveau(k); S.niv=n; S.max=n; S.rec=[]; S.recNiv=n; DOMEINEN.forEach(d=>werkDomBij(n,d.id)) }
  bewaar(); go(S.niv?'home':'instapIntro') }
function uitloggen(){ if(!confirm(S&&S.school?'Weet je zeker dat je wilt uitloggen? Met de inlogcode van je kaartje kom je later weer binnen.':S&&S.gezin?'Weet je zeker dat je dit apparaat wilt ontkoppelen? Je voortgang blijft bewaard; met een nieuwe koppelcode van je ouder ga je verder.':'Weet je zeker dat je wilt uitloggen? Schrijf eerst je leerling-ID en herstelcode op.')) return; sync().finally(()=>{ try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'-reserve');localStorage.removeItem(OUTBOX);localStorage.removeItem(SYNC_KEY)}catch(e){} S=null; go('welkom') }) }

const SCHERMEN = {
// welkom (voorpagina) en inloggen staan in voorpagina.js
code(){
  return `<div class="wrap" style="max-width:560px"><div class="kaart mid"><div class="groot">🔐</div>
   <h2 style="margin-top:0">Bewaar deze gegevens goed</h2><p>Hiermee haal je je voortgang terug op een andere iPad of als de app gewist is. <b>Maak nu een screenshot.</b></p>
   <p class="zacht" style="margin-bottom:2px">Leerling-ID</p><div class="code">${esc(S.id)}</div>
   <p class="zacht" style="margin-bottom:2px">Herstelcode</p><div class="code">${esc(S.code)}</div>
   <p class="zacht" style="font-size:14px">Je vindt ze later ook onder Account. Je docent kan ze ook opzoeken.</p>
   <div class="voet" style="justify-content:center"><button class="knop" onclick="go(S.niv?'home':'instapIntro')">Ik heb een screenshot gemaakt</button></div></div></div>`;
},
instapIntro(){
  const opnieuw=!!S.plaatsing;
  return `<section class="foto paginakop" style="${foto('instap')};border-radius:0;min-height:260px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Instaptoets</span><h1>${opnieuw?'Instaptoets opnieuw maken':'Eerst kijken wat je al kunt'}</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>Deze toets bepaalt op welk niveau je begint. Je krijgt ${INSTAP_N} opgaven uit de zes domeinen: <b>Democratie</b>, <b>Rechtsstaat</b>, <b>Waarden</b>, <b>Samenleven</b>, <b>Meedoen en geld</b> en <b>Nieuws en media</b>. Je begint op het niveau van je klas. Na elke fout krijg je een opgave van een niveau lager, na twee goede antwoorden achter elkaar een niveau hoger. Zo vinden we precies jouw niveau.</p>
   <ul class="lijst"><li>Het duurt ongeveer 20 minuten.</li><li>Je krijgt tijdens de toets nog geen uitleg. Dat komt daarna, bij het oefenen.</li><li>Kies bij elk antwoord <b>Zeker (!)</b> of <b>Gok (?)</b>. Wees eerlijk: een goed gegokt antwoord telt maar half, zo kom je niet te hoog uit.</li><li>Lees elke vraag en elke tekst rustig. Bij een dictee hoor je het woord met 🔊.</li></ul>
   ${opnieuw?'<p class="zacht">Je huidige niveau wordt vervangen door de uitslag van deze toets. Je oefenvoortgang blijft bewaard.</p>':''}
   <div class="voet"><button class="knop groot" onclick="startInstap()">Start de instaptoets</button></div></div></div>`;
},
home(){
  if(!S.niv) return SCHERMEN.instapIntro();
  const n=S.niv, N=NIVEAUS[n-1]; const totaal=nivB(n);
  const due=fbDue().length, open=fbOpen().length, zf=fbOpen().filter(([k,f])=>f.zf).length;
  const omlaagNu = S.omlaagMelding; if(omlaagNu){ S.omlaagMelding=false; bewaar(false) }
  const domKaart=d=>{ const b=domB(n,d.id), st=domStatus(n,d.id), med=medaille(b), ap=aandachtspunten(n,d.id);
    return `<div class="domkaart" style="--k:${d.k}"><div class="dkkop"><h3>${esc(d.naam)} <span>${b}%</span></h3>${med?`<span class="med" title="${med.n}">${med.e}</span>`:''}</div>
      <div class="dkbody">${donutSvg(b,d.k)}<div><small class="ap">Aandachtspunten</small>${ap.length?`<ul class="aplijst">${ap.map(x=>`<li><button onclick="startOefen({modus:'sub',dom:'${d.id}',sub:'${x.s.id}'})">${esc(x.s.naam)}</button></li>`).join('')}</ul>`:`<p class="zacht klein">${st==='beheerst'?'Dit domein is beheerst.':'Geen: alles staat op zilver.'}</p>`}
      ${st==='check'?'<span class="status check">Klaar voor de check</span>':st==='herkansing'?'<span class="status herk">Terug naar oefenen</span>':''}</div></div>
      <div class="dkvoet"><button class="knop klein" style="background:color-mix(in srgb,${d.k} 70%,#000)" onclick="go('domein',{dom:'${d.id}'})">Bekijk je voortgang</button><button class="knop zacht klein" onclick="startOefen({modus:'domein',dom:'${d.id}'})">Oefen</button></div></div>` };
  const toets = S.diplomas[n] ? `<p>Je hebt de niveautoets van Niveau ${n} gehaald. 🎓</p>` :
    toetsOpen(n) ? `<p>Alle domeinen staan op 80% of hoger. Je mag de niveautoets van Niveau ${n} maken.</p><button class="knop vol" onclick="go('toetsIntro',{niv:${n}})">Start de niveautoets</button>` :
    `<p class="zacht klein">De niveautoets van Niveau ${n} gaat open als alle zes domeinen op 80% staan.</p>${DOMEINEN.map(d=>`<div class="minirij"><span>${d.kort}</span>${balk(domB(n,d.id),d.k)}<b>${domB(n,d.id)}%</b></div>`).join('')}`;
  return `<section class="foto niveaukop" style="${foto('start',1800)}"><div class="in">
     <div><span class="eyebrow">Niveau ${n} · ${esc(N.ref)}</span><h1>${esc(N.titel)}</h1><p>${esc(N.sub)}</p>
     <div class="ladder">${NIVEAUS.map(x=>`<span class="${x.n<n||S.diplomas[x.n]?'af':x.n===n?'nu':''}" title="Niveau ${x.n}">${S.diplomas[x.n]?'✓':x.n}</span>`).join('')}</div></div>
     <button class="knop groot" onclick="startOefen({modus:'slim'})">Verder oefenen</button></div></section>
   <div class="wrap">
   ${omlaagNu?`<div class="kaart melden"><b>We zijn een niveau teruggegaan.</b> De laatste opgaven op Niveau ${n+1} gingen nog lastig. Op Niveau ${n} maak je de basis eerst sterker. Haal de niveautoets van Niveau ${n} en je gaat weer omhoog.</div>`:''}
   ${opdrachtKaart()}
   ${themaKaart()}
   <div class="gotdash">
    <aside class="kaart totaal"><h3 class="kaartkop">Totaaloverzicht</h3>
      ${ringenSvg(DOMEINEN.map(d=>({b:domB(n,d.id),k:d.k})),totaal+'%')}
      <div class="legenda">${DOMEINEN.map(d=>`<span><i style="background:${d.k}"></i>${d.kort} ${domB(n,d.id)}%</span>`).join('')}</div>
      <div class="cijfers"><div><span class="getal">${S.aantal||0}</span><small>opgaven</small></div><div><span class="getal">${Object.keys(S.diplomas).length}</span><small>toetsen gehaald</small></div><div><span class="getal">${Math.round((S.tijd||0)/60)}</span><small>minuten</small></div></div>
    </aside>
    <div class="domgrid">${DOMEINEN.map(domKaart).join('')}</div>
    <aside class="rechterkol">
      ${weekKaart()}
      <div class="kaart"><h3 class="kaartkop">Verder werken</h3>
        <button class="verder" onclick="startOefen({modus:'slim'})"><b>Slim oefenen</b><small>10 opgaven, precies op wat je nodig hebt</small><span>›</span></button>
        <button class="verder" onclick="lokaalKeuze()?lokaalStart():go('lokaal')"><b>Mijn gemeente</b><small>Wie beslist er in jouw dorp of stad?${lokaalKeuze()?' · '+esc(lokaalKeuze().kern):''}</small><span>›</span></button>
        <button class="verder" onclick="startFit()"><b>Begrippenflits · 2 minuten</b><small>Begrippen vlot en foutloos herkennen${S.fit?` · record ${S.fit.best}`:''}</small><span>›</span></button>
        ${due?`<button class="verder rood" onclick="startOefen({modus:'fouten'})"><b>Herhaal je fouten (${due})</b><small>${zf?zf+' keer "Zeker én fout": die eerst':'Ze komen terug tot je ze 2× goed hebt'}</small><span>›</span></button>`:''}
      </div>
      ${planningKaart()}
      <div class="kaart"><h3 class="kaartkop">Jouw niveautoets</h3>${toets}</div>
      <div class="kaart"><h3 class="kaartkop">Foutenbank</h3><p class="klein" style="margin:0 0 10px">${open?`${open} onderdelen staan nog open${zf?`, waarvan ${zf} "Zeker én fout"`:''}.`:'Je foutenbank is leeg. Netjes!'}</p><button class="knop zacht klein vol" onclick="go('fouten')">Bekijk foutenbank</button></div>
      <div class="kaart"><h3 class="kaartkop">Badges</h3><div class="badges">${BADGES.map(b=>`<span class="${S.badges.includes(b.id)?'':'nee'}" title="${esc(b.naam+': '+b.uit)}">${b.e}</span>`).join('')}</div></div>
    </aside></div></div>${VOET()}`;
},
domein(p){
  const d=DOM[p.dom]; const n=p.niv||S.niv; const subs=SUBDOMEINEN[p.dom]; const b=domB(n,p.dom);
  const todo=subs.map(s=>{ const lds=ldsVan(n,p.dom,s.id); if(!lds.length) return '';
    return `<div class="todo ${p.sub===s.id?'uit':''}"><h4>${esc(s.naam)} <span>${subB(n,p.dom,s.id)}%</span></h4>${lds.map(l=>{ const x=ldS(l.id); const fase=x.tr===0?'Nog niet gestart':x.b>=DREMPEL?'Beheerst':['','Fase 1 · voorbeeld','Fase 2 · invulsom','Fase 3 · zelf doen'][x.tr];
      return `<button class="todoitem" onclick="startOefen({modus:'ld',ld:'${l.id}',niv:${n}})"><span class="vink ${x.b>=DREMPEL?'ja':x.n?'half':''}">${x.b>=DREMPEL?'✓':''}</span><span><b>${esc(l.naam)}</b><small>${fase}${x.n?` · ${Math.round(x.b)}%`:''}${x.hd?` · 📅 herhalen ${wanneerTekst(x.hd)}`:''}</small></span>${S.fb[l.id]&&!S.fb[l.id].opgelost?'<em title="In je foutenbank">!</em>':''}</button>` }).join('')}</div>` }).join('');
  const nivKeuze=`<div class="nivkeuze">${NIVEAUS.map(x=>`<button class="${x.n===n?'aan':''}" ${x.n>S.niv?'disabled':''} onclick="go('domein',{dom:'${p.dom}',niv:${x.n}})">${x.n}</button>`).join('')}</div>`;
  return `<section class="foto paginakop" style="${foto(p.dom)};border-radius:0;min-height:230px"><div class="wrap" style="width:100%;padding-bottom:0"><button class="terug" onclick="go('home')">← Dashboard</button><span class="eyebrow" style="color:${d.k};display:block;margin-top:10px">Niveau ${n} · ${b}%</span><h1>${esc(d.naam)}</h1></div></section>
   <div class="wrap"><div class="domlayout">
    <div class="kaart wielkaart"><div class="wielkop"><h3 class="kaartkop">Jouw voortgang per onderdeel</h3>${nivKeuze}</div>${wielSvg(p.dom,n)}
      <div class="wiellegenda"><span><i style="background:${d.k}"></i>beheerst (80%+)</span><span><i style="background:${d.k};opacity:.62"></i>op weg (50%+)</span><span><i style="background:${d.k};opacity:.32"></i>gestart</span><span><i style="background:var(--ring-leeg)"></i>nog niet gestart</span></div>
      <p class="zacht klein mid">Binnen is Niveau 1, buiten Niveau 12. Tik op een vakje om dat onderdeel en niveau te bekijken.</p>
      <div class="voet" style="justify-content:center"><button class="knop" style="background:color-mix(in srgb,${d.k} 70%,#000)" onclick="startOefen({modus:'domein',dom:'${p.dom}',niv:${n}})">Oefen ${esc(d.naam.toLowerCase())}${n!==S.niv?' (Niveau '+n+')':''}</button></div></div>
    <aside class="kaart todokaart"><h3 class="kaartkop">To do · Niveau ${n}</h3>${todo||'<p class="zacht">Geen onderdelen op dit niveau.</p>'}</aside>
   </div></div>${VOET()}`;
},
niveaus(){
  return `<section class="foto paginakop" style="${foto('niveaus')};border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Jouw route</span><h1>Niveau 1 tot en met 12</h1></div></section>
   <div class="wrap"><div class="levels">${NIVEAUS.map(x=>{ const dicht=x.n>S.niv; const b=dicht?0:nivB(x.n); const dip=S.diplomas[x.n];
    return `<div class="levelkaart ${dicht?'dicht':''}"><div class="boven"><span>Niveau ${x.n} · ${esc(x.ref)}</span><span>${dip?'🎓':x.n===S.niv?'📍':dicht?'🔒':''}</span></div><h3>${esc(x.titel)}</h3><p>${esc(x.sub)}</p>
     ${dicht?'':`${DOMEINEN.map(d=>`<div class="minirij"><span>${d.kort}</span>${balk(domB(x.n,d.id),d.k)}<b>${domB(x.n,d.id)}%</b></div>`).join('')}`}
     <div class="onder">${dicht?'<span class="zacht">Haal eerst de toets van het niveau ervoor</span>':`<button class="knop zacht klein" onclick="startOefen({modus:'slim',niv:${x.n}})">Oefen dit niveau</button>`}${dip?`<span class="zacht">${dip.score}%</span>`:''}</div></div>` }).join('')}</div>
   <p class="zacht" style="margin-top:20px">Niveau 1 tot en met 6 horen bij groep 3 tot en met 8: de basis van democratie, rechtsstaat en samenleven. Niveau 6 is het eindniveau van de basisschool. Niveau 7 en 8 horen bij klas 1 en 2 (de democratische rechtsstaat), Niveau 9 bij maatschappijleer in klas 3 en Niveau 10 tot en met 12 bij de bovenbouw van havo en vwo. Jouw doel: Niveau ${doelNiveau(S.klas)}.</p></div>${VOET()}`;
},
fouten(){
  const open=fbOpen().sort((a,b)=>(b[1].zf-a[1].zf)||(b[1].t-a[1].t));
  const opgelost=Object.entries(S.fb).filter(([k,f])=>f.opgelost&&LD[k]).length;
  return `<section class="foto paginakop" style="${foto('fouten')};border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Foutenbank</span><h1>Fouten zijn er om van te leren</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>Elke fout komt hier terug, met een andere opgave van dezelfde soort. Na <b>2 keer achter elkaar goed</b> is hij opgelost. Bij <b>Zeker én fout</b> (je dacht dat je het wist) moet het 3 keer goed. ${opgelost?`Je hebt al ${opgelost} fouten opgelost.`:''}</p>
   ${open.length?`<div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startOefen({modus:'fouten'})">Herhaal nu (${Math.min(10,open.length)})</button></div>`:''}
   ${open.map(([k,f])=>{ const l=LD[k]; return `<div class="rij"><span class="fbicoon ${f.zf?'zf':''}">${f.zf?'!':'?'}</span><div style="flex:1"><b>${esc(l.naam)}</b><br><small class="zacht">Niveau ${l.niv} · ${DOM[l.dom].naam} · jouw antwoord: ${esc(f.gegeven||'–')} · goed: ${esc(f.juist||'–')} · ${f.rij||0}/${f.nodig} keer goed · terug ${wanneerTekst(f.dueT||Date.now())}</small></div><button class="knop zacht klein" onclick="startOefen({modus:'ld',ld:'${k}',niv:${l.niv}})">Oefen</button></div>` }).join('')||'<p class="zacht">Er staan geen open fouten in je foutenbank.</p>'}
   </div></div>${VOET()}`;
},
klasKiezen(){
  return `<div class="wrap" style="max-width:560px"><div class="kaart"><span class="eyebrow" style="color:var(--knop)">${S.opnTest?'Gratis instaptoets':S.demo?'Demo':'Nieuw in Burgerschap op Niveau'}</span><h2 style="margin-top:6px">In welke groep of klas zit je?</h2>
   <p>${S.demo?'Dan begin je op het niveau dat bij je groep of klas past.':'Burgerschap op Niveau loopt van groep 3 tot en met 6 vwo. Kies je groep of klas. Je voortgang blijft gewoon bewaard.'}</p>${klasSelect('kKlas',S.klas)}
   <div class="voet"><button class="knop vol" onclick="kiesKlas()">Opslaan</button></div></div></div>`;
},
account(){
  return `<div class="wrap smal"><h1>Account</h1>${typeof schoolAccountHtml==='function'?schoolAccountHtml():''}<div class="kaart">
   ${S.gezin?`<p><b>${esc(S.naam)}</b> · ${esc(S.klas)} · thuis met ouderaccount</p>
   <p class="klein zacht">Naam en groep past je ouder aan in <a href="${esc(GEZIN.portaal)}" target="_blank" rel="noopener">het ouderportaal</a>.${S.toegang&&S.toegang.tot?' Abonnement loopt tot '+datumKort(S.toegang.tot)+'.':''}</p>`:
   `<p><b>${esc(S.naam)}</b> · ${esc(S.klas)} · <a href="#" onclick="go('klasKiezen');return false">groep of klas wijzigen</a></p>
   <p class="zacht" style="margin-bottom:2px">Leerling-ID</p><div class="code">${esc(S.id||'–')}</div>
   <p class="zacht" style="margin-bottom:2px">Herstelcode</p><div class="code">${esc(S.code||'–')}</div>`}
   <p>${syncLabel()}</p>${syncStatus==='fout'&&syncFout?`<p class="klein zacht">Reden: ${esc(syncFout)}</p>`:''}
   <div class="voet" style="justify-content:flex-start"><button class="knop zacht" onclick="sync().then(()=>{ go('account'); if(syncStatus==='fout') melding('Opslaan lukte niet: '+esc(syncFout),9000) })">Nu opslaan</button><button class="knop zacht" onclick="zetRustig(!S.rustig)">${S.rustig?'Rustige modus uitzetten':'Rustige modus aanzetten'}</button><button class="knop zacht" onclick="zetRegelkaart(!S.regelkaart)">${S.regelkaart?'Geheugenkaart uitzetten':'Geheugenkaart als hulpmiddel'}</button><button class="knop zacht" onclick="go('instapIntro')">Instaptoets opnieuw</button><button class="knop zacht" onclick="document.body.classList.toggle('th-nacht');S.th=document.body.classList.contains('th-nacht')?'nacht':'';bewaar(false)">Donker thema</button><button class="knop rand" onclick="uitloggen()">Uitloggen</button></div></div>${installLink()}</div>`;
},
quiz(){ return quizHtml() },
uitslag(p){ return p.html },
};

// ===================================================================
// Oefensessies, instaptoets en taaltoets (één quizscherm)
// ===================================================================
let SES=null;
function startOefen(ctx){
  ctx=Object.assign({niv:ctx.niv||S.niv},ctx);
  const titel = ctx.opdracht?'Opdracht van je docent': ctx.modus==='fouten'?'Herhaal je fouten': ctx.modus==='herhaal'?'Herhaalmomenten': ctx.modus==='ld'?LD[ctx.ld].naam : ctx.modus==='tijdvak'?'Thema: '+THEMAS[ctx.tv-1].naam : ctx.modus==='sub'?subVan(ctx.dom,ctx.sub).naam : ctx.modus==='domein'?DOM[ctx.dom].naam : 'Slim oefenen';
  SES={soort:'oefen',ctx,titel,n:ctx.modus==='fouten'?Math.min(10,Math.max(1,fbOpen().length)):ctx.modus==='herhaal'?Math.min(10,Math.max(1,herhaalNu())):ctx.n||10,i:0,res:[],recent:[],start:{b:DOMEINEN.map(d=>domB(ctx.niv,d.id)),ld:{}}};
  volgendeItem();
}
function volgendeItem(){
  if(SES.i>=SES.n) return eindeSessie();
  let it;
  if(SES.soort==='oefen'){ if(SES.noodrem){ const ld=SES.noodrem; SES.noodrem=null; it=succesItem(SES.ctx,ld) }
    if(!it) it=volgende(Object.assign({},SES.ctx,{recent:SES.recent})); if(!it) return eindeSessie() }
  else if(SES.soort==='instap') it=SES.blok[SES.bi];
  else it=SES.items[SES.i];
  toonItem(it);
}
function toonItem(it){ Q={it,keuze:null,klaar:false,start:Date.now()}; oefenActief=true; go('quiz') }
function quizHtml(){
  const it=Q.it, ld=LD[it.ld], d=DOM[it.dom];
  const dots = `<div class="voortgang">${Array.from({length:SES.n},(_,i)=>`<i class="${i<SES.res.length?(SES.res[i]?'g':'f'):i===SES.i?'nu':''}"></i>`).join('')}</div>`;
  const label = it.bron==='spiegel'?'Spiegelvraag · zelfde regel, andere opgave':it.bron==='succes'?'Even iets wat je al goed kunt':it.bron==='herhaal'?'Uit je foutenbank':it.bron==='onderhoud'?'Herhaalmoment · haal op wat je al kon':TREDE_LABEL[it.vorm];
  const fase = SES.soort==='oefen'&&it.bron!=='spiegel'&&it.bron!=='succes'&&it.bron!=='herhaal'&&it.bron!=='onderhoud'?(it.trede===1?'Fase 1':it.trede===2?'Fase 2':'Fase 3'):'';
  const tk = regelkaartKnop(it);
  const knoppen = (it.vorm==='faded1'||it.vorm==='v3') ? `<button class="knop" id="kCheck" onclick="indienen(null)">Controleer</button>`
     : `<button class="knop zekerknop" onclick="indienen(true)" title="Ik weet het zeker"><b>!</b> Zeker</button><button class="knop gokknop" onclick="indienen(false)" title="Ik gok"><b>?</b> Gok</button>`;
  return `<div class="wrap" id="qz"><div class="top"><button class="terug" onclick="stopSessie()">← Stoppen</button><h1>${esc(SES.titel)}</h1>${SES.soort==='instap'?`<span class="chip">Niveau ${it.niv}</span>`:''}${SES.soort==='toets'?`<span class="chip">Vraag ${SES.i+1} van ${SES.n}</span>`:''}</div>${dots}
   <div class="kaart" style="--k:${d.k}"><div class="qkop"><span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · ${esc(subVan(it.dom,it.sub).naam)}</span><span class="zacht klein">${esc(label)}${fase?' · '+fase:''}</span><button class="rmknop" onclick="voorlezen()" title="Lees de opgave voor">🔊 Lees voor</button>${tk}</div>
   <div id="qbody">${modelSteun(it)}${itemHtml(it)}</div>
   <div id="modelpaneel" class="modelpaneel" hidden></div>
   <div id="qfb"></div>
   <div class="voet" id="qknoppen">${knoppen}</div></div></div><div id="rekenmachine" hidden></div>`;
}
function naRender(){
  if(Q&&!Q.t0) Q.t0=Date.now();
  if(Q.it.dictee&&!Q.dicteeGehad){ Q.dicteeGehad=true; setTimeout(spreekDictee,400) }
  const a=$('#antw'); if(a&&!('ontouchstart' in window)) a.focus();
  $$('#qbody input').forEach(x=>x.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); enterGedrukt() } }));
  if(Q.it.vorm==='v3') $('#kCheck').textContent='Verder';
  if(!rendertGoed()) return opgaveOverslaan(); _overslaan=0;
}
// Vangnet: rendert een opgave niet goed (lege kolom, onzichtbare knoppen, NaN in de tekst),
// dan krijgt de leerling een vervangende opgave in plaats van vast te lopen.
let _overslaan=0;
function rendertGoed(){
  try{ const it=Q.it, b=$('#qbody'); if(!b) return false;
    const zicht=e=>!!e&&e.getClientRects().length>0&&e.offsetWidth>0&&e.offsetHeight>0;
    if(/undefined|NaN|\[object Object\]/.test(b.textContent)) return false;
    if(it.vorm==='tik'){ const k=$$('#qbody .tikwoord'); return k.length===it.tik.woorden.length&&k.every(zicht) }
    if(it.vorm==='koppel'){ const k=$$('#qbody .kp'); return k.length===2*it.paren.length&&k.every(zicht) }
    if(it.vorm==='mc'||it.vorm==='faded1'){ const o=$$('#qbody .optie'); return o.length>=2&&o.every(zicht) }
    if(it.vorm==='open'||it.vorm==='faded2'){ const i=$$('#qbody input'); return !i.length||i.some(zicht) }
    return true }catch(e){ return true }
}
function opgaveOverslaan(){
  const it=Q.it; _overslaan++;
  try{ if(typeof SJ!=='undefined'&&SJ.blok&&!SJ.blok.includes(it.ld+'|'+it.vorm)) SJ.blok.push(it.ld+'|'+it.vorm) }catch(e){}
  try{ event({t:'item',sj:it.ld+'|'+it.vorm,ld:it.ld,vorm:it.vorm,niv:it.niv,skip:true,render:false}) }catch(e){}
  if(_overslaan>5){ _overslaan=0; melding('Deze opgave kon niet worden getoond. Probeer het zo nog eens.'); return go('home') }
  if(SES.soort==='oefen') return setTimeout(volgendeItem,0);
  // instap of toets: vervang door een opgave van hetzelfde niveau (liefst hetzelfde domein), open of meerkeuze
  const zelfde=LDS.filter(l=>l.niv===it.niv&&l.id!==it.ld&&l.dom===it.dom), kand=zelfde.length?zelfde:LDS.filter(l=>l.niv===it.niv&&l.id!==it.ld);
  let nieuw=null; for(const l of shuffle(kand)){ try{ nieuw=maakItem(l.id,{trede:3,vorm:l.antw?'open':'mc',bron:it.bron}); break }catch(e){} }
  if(!nieuw){ melding('Deze opgave kon niet worden getoond.'); return go('home') }
  if(SES.soort==='instap') SES.blok[SES.bi]=nieuw; else if(SES.items) SES.items[SES.i]=nieuw;
  setTimeout(()=>toonItem(nieuw),0);
}
// Enter is geen keuze: de leerling kiest zelf Zeker of Gok (anders klopt "Zeker én fout" niet)
function enterGedrukt(){
  if(!Q||Q.klaar) return; if(Q.it.vorm==='faded1'||Q.it.vorm==='v3') return indienen(null);
  const k=$$('.zekerknop,.gokknop'); k.forEach(b=>{ b.classList.toggle('pols',false); void b.offsetWidth; b.classList.add('pols') }); if(k[0]) k[0].focus();
  melding('Kies <b>! Zeker</b> of <b>? Gok</b>.',2500);
}
function stopSessie(){
  if(SES&&SES.soort==='toets'&&!confirm('Wil je stoppen met de toets? Je antwoorden tellen dan niet.')) return;
  if(SES&&SES.soort==='instap'&&!confirm('Wil je stoppen met de instaptoets? Je kunt hem later opnieuw starten.')) return;
  try{ if(Q&&!Q.klaar&&Q.it&&Q.t0&&Date.now()-Q.t0>15000) itemEvent(Q.it,{},true) }catch(e){}   // gestopt midden in een opgave = overgeslagen
  bewaar(); go(S.niv?'home':'instapIntro');
}

function indienen(zeker){
  if(!Q||Q.klaar) return;
  const it=Q.it;
  if(it.vorm==='v3') return v3Stap();
  if(!heeftAntwoord()){ melding('Vul eerst je antwoord in.'); return }
  Q.klaar=true; const res=nakijk(); res.zeker=zeker; Q.res=res;
  if(Q.hint){ res.metHint=true; res.zeker1=Q.hint.zeker }
  // Hintladder (oefenen, open vraag): bij de eerste fout eerst een hint en nog één poging, pas daarna de uitwerking.
  if(!res.goed&&!Q.hint&&hintMogelijk(it)) return toonHint(it,res);
  $$('#qbody input,#qbody select,#qbody textarea').forEach(x=>x.disabled=true);
  if(it.vorm==='sab'&&res.goed) S.sabGoed=(S.sabGoed||0)+1;
  if(!Q.hint) try{ itemEvent(it,res) }catch(e){}
  if(SES.soort==='instap') return instapAntwoord(res);
  if(SES.soort==='toets'){ SES.res.push(res.goed); SES.antw.push({it,res}); SES.i++; return volgendeItem() }
  // oefenen: verwerken + feedback
  onthoudBegin(it); verwerk(it,res);
  if(it.bron!=='spiegel'){ SES.res.push(res.goed); SES.recent.push(it.ld) }
  toonFeedback(it,res);
}
// ---------- hintladder ----------
// Stap 1: een hint (de denkfout die bij het antwoord past, of de eerste stap van de uitwerking zonder uitkomst) en nog één
// poging. Stap 2 (weer fout): de gewone feedback met model en uitwerking. Goed na een hint telt als invulsom en de
// opgave komt terug in de foutenbank. De itemanalyse gebruikt alleen de eerste poging.
function hintMogelijk(it){ const ld=LD[it.ld]; return SES&&SES.soort==='oefen'&&it.vorm==='open'&&it.trede===3&&it.bron!=='spiegel'&&!!ld.stappen }
function hintTekst(it,res){
  const ld=LD[it.ld];
  if(res.fb&&res.mis&&res.mis!=='eenheid') return `<p><b>Je antwoord past bij een bekende denkfout.</b> ${res.fb}</p>`;
  if(res.fb) return `<p>${res.fb}</p>`;
  let st=[]; try{ st=ld.stappen(it.v) }catch(e){}
  const eerste=st.find(x=>x&&x[0]); if(!eerste) return '';
  return `<p><b>Hint · begin zo:</b> ${String(eerste[0]).replace(/\{\?\}/,'…')}</p>`;
}
function toonHint(it,res){
  try{ itemEvent(it,res) }catch(e){}
  Q.hint={zeker:res.zeker,gegeven:res.gegeven}; Q.klaar=false;
  const h=hintTekst(it,res)||'<p>Lees de vraag nog eens rustig. Welke regel hoort hierbij?</p>';
  $('#qfb').innerHTML=`<div class="fb hint" role="status"><b>Nog niet goed. Probeer het nog één keer.</b>${h}</div>`;
  const a=$('#antw'); if(a){ a.value=''; a.focus() }
  try{ woordenMarkeren($('#qfb')) }catch(e){}
}
function toonFeedback(it,res){
  const fb=$('#qfb'), kn=$('#qknoppen');
  if(res.goed){
    const extra = res.metHint?'Goed! Met de hint lukte het. Deze opgave komt later nog eens terug, dan zonder hint.': it.bron==='spiegel'?'Het kwartje is gevallen. 👍': it.vorm==='faded1'?'Precies. Nu ga je het zelf proberen.': res.zeker===false?'Goed! Je gokte, maar het klopte. Volgende keer durf je vast "Zeker".':it.niv<=4?['Goed zo! ⭐','Knap gedaan! 🌟','Top, helemaal goed! ⭐'][Math.floor(Math.random()*3)]:'Goed!';
    fb.innerHTML=`<div class="fb goed"><b>${extra}</b>${res.fb&&it.vorm==='sab'?`<p>${res.fb}</p>`:''}${LD[it.ld].goedUitleg&&it.vorm!=='sab'?`<p class="klein">${LD[it.ld].goedUitleg(it.v,it)}</p>`:''}${herhaalInfo(it,res)}${uitwerkingHtml(it)?`<details><summary>Bekijk de uitwerking</summary>${uitwerkingHtml(it)}</details>`:''}</div>`;
    kn.innerHTML=`<button class="knop" onclick="naVraag()">Volgende →</button>`;
  } else {
    const zf=res.zeker===true&&it.bron!=='spiegel'?`<p class="zf">Je was zeker, maar het was fout. Juist deze vraag komt extra vaak terug.</p>`:'';
    fb.innerHTML=`<div class="fb fout"><b>Nog niet goed.</b>${res.fb?`<p>${res.fb}</p>`:''}${!['sab','faded1','koppel','volgorde'].includes(it.vorm)&&res.juist?`<p>Het goede antwoord is <b>${esc(res.juist)}</b>.</p>`:''}${LD[it.ld].goedUitleg&&it.vorm!=='sab'?`<p>${LD[it.ld].goedUitleg(it.v,it)}</p>`:''}${zf}${herhaalInfo(it,res)}</div>
      <div class="anders"><span class="eyebrow" style="color:var(--knop)">Andere uitleg</span>${andersHtml(it)}${uitwerkingHtml(it)?`<details ${it.vorm==='faded1'?'':'open'}><summary>Uitwerking stap voor stap</summary>${uitwerkingHtml(it)}</details>`:''}</div>`;
    const spiegel = it.bron!=='spiegel' && it.vorm!=='faded1';
    kn.innerHTML = spiegel?`<button class="knop" onclick="naarSpiegel()">Probeer een spiegelvraag →</button>`:`<button class="knop" onclick="naVraag()">Volgende →</button>`;
    if(it.bron==='spiegel'){   // frustratie-noodrem: niet nog een keer dezelfde stap, eerst weer succes
      const f=S.fb[it.ld]; if(SES.soort==='oefen') SES.noodrem=it.ld;
      fb.insertAdjacentHTML('beforeend',`<p class="noodrem">Deze is nog even lastig, en dat is helemaal normaal. ${f&&f.geparkeerd?'We parkeren hem: over 2 dagen komt hij terug in je foutenbank.':'Je oefent dit onderdeel later nog eens.'} Nu eerst iets wat je al goed kunt.</p>`) }
  }
  try{ meldKnop(it,res) }catch(e){}
  try{ woordenMarkeren(fb) }catch(e){}
  fb.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function naarSpiegel(){ const vorig=Q.it; const sp=spiegelVan(vorig); Q={it:sp,keuze:null,klaar:false,vorigeFout:vorig.key}; go('quiz') }
function naVraag(){
  SES.i=SES.res.length;
  if(checkVastgelopen()) melding('Dit gaat nog lastig. Bij een paar onderdelen krijg je weer eerst een uitgewerkt voorbeeld.',5000);
  if(checkNiveauOmlaag()){ S.omlaagMelding=true; bewaar(); melding('We gaan een niveau terug om de basis sterker te maken.',5000); return go('home') }
  volgendeItem();
}
function eindeSessie(){
  oefenActief=false; planSync(800,true); try{ opdrachtBijwerken() }catch(e){} const g=SES.res.filter(x=>x).length, n=SES.res.length; const niv=SES.ctx.niv;
  const nu=DOMEINEN.map(d=>domB(niv,d.id));
  const rijen=DOMEINEN.map((d,i)=>{ const v=SES.start.b[i], w=nu[i]; return w!==v?`<div class="minirij"><span>${d.kort}</span>${balk(w,d.k)}<b>${w}%</b><small class="${w>v?'plus':'min'}">${w>v?'+':''}${w-v}</small></div>`:'' }).join('');
  const open=toetsOpen(S.niv);
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><div class="groot">${g/n>=.8?'🚀':g/n>=.5?'💪':'🧠'}</div><h2 style="margin-top:0">${g} van de ${n} goed</h2>
    <p class="zacht">${g/n>=.8?'Sterk gewerkt!':g/n>=.5?'Goed bezig. De fouten komen later terug in je foutenbank.':'Lastige ronde. Juist hiervan leer je het meest: je fouten komen terug met uitleg.'}</p>
    ${rijen?`<div style="text-align:left;margin:18px 0">${rijen}</div>`:''}
    ${ditKunJeNuHtml()}
    ${SES.ctx.les?lesNaOefenHtml(SES.ctx.les):''}
    ${open?`<div class="kaart melden"><b>Alle domeinen staan op 80% of meer.</b> Je mag de niveautoets van Niveau ${S.niv} maken.</div>`:''}
    <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('home')">Naar dashboard</button>${open?`<button class="knop" onclick="go('toetsIntro',{niv:${S.niv}})">Naar de niveautoets</button>`:`<button class="knop" onclick="startOefen(SES.ctx)">Nog een ronde</button>`}</div></div></div>`});
}

// ---------- drie antwoorden vergelijken ----------
function v3Stap(){
  const it=Q.it; Q.v3fase=(Q.v3fase||0)+1;
  if(Q.v3fase===1){
    if(($('#eigen').value||'').trim().length<5){ Q.v3fase=0; melding('Schrijf eerst kort je eigen aanpak op.'); return }
    $('#eigen').disabled=true; const a=[it.v3.goed,it.v3.bijna,it.v3.fout];
    $('#v3deel2').hidden=false; $('#v3deel2').innerHTML=`<label class="label">Stap 2 · Beoordeel deze drie antwoorden</label>${it.v3volg.map((k,j)=>`<div class="v3ant"><p>${a[k]}</p><div class="segment" data-j="${j}">${['Goed','Bijna goed','Fout'].map((t,x)=>`<button onclick="kiesV3(${j},${x})" data-x="${x}">${t}</button>`).join('')}</div></div>`).join('')}`;
    $('#kCheck').textContent='Controleer'; return;
  }
  if(Q.v3fase===2){
    Q.v3k=Q.v3k||{}; if(Object.keys(Q.v3k).length<3){ Q.v3fase=1; melding('Beoordeel alle drie de antwoorden.'); return }
    const goed=it.v3volg.every((k,j)=>Q.v3k[j]===k);
    $$('.segment').forEach(s=>{ const j=+s.dataset.j; $$('button',s).forEach(b=>{ const x=+b.dataset.x; if(x===it.v3volg[j]) b.classList.add('goed'); else if(x===Q.v3k[j]) b.classList.add('fout'); b.disabled=true }) });
    Q.v3goed=goed;
    $('#qfb').innerHTML=`<div class="fb ${goed?'goed':'fout'}"><b>${goed?'Je hebt alle drie goed beoordeeld.':'Niet alle beoordelingen kloppen. Kijk naar de groene vakjes.'}</b><p><b>Kijkwijzer</b></p><ul>${it.v3.kijkwijzer.map(k=>`<li>${k}</li>`).join('')}</ul></div>
      <label class="label">Stap 3 · Vergelijk met jouw aanpak. Hoe was die?</label><div class="segment" id="zelf">${['Goed','Bijna goed','Nog niet goed'].map((t,x)=>`<button onclick="Q.zelf=${x};$$('#zelf button').forEach((b,i)=>b.classList.toggle('kies',i===${x}))">${t}</button>`).join('')}</div>`;
    $('#kCheck').textContent='Afronden'; return;
  }
  if(Q.zelf==null){ Q.v3fase=2; melding('Kies hoe jouw eigen aanpak was.'); return }
  Q.klaar=true; const res={goed:Q.v3goed,zeker:null,gegeven:'Eigen aanpak: '+['goed','bijna','nog niet'][Q.zelf]+' · '+($('#eigen').value||'').slice(0,120),juist:'',mis:''};
  try{ itemEvent(it,res) }catch(e){}
  if(SES.soort==='toets'){ SES.res.push(res.goed); SES.antw.push({it,res}); SES.i++; return volgendeItem() }
  onthoudBegin(it); verwerk(it,res); SES.res.push(res.goed); SES.recent.push(it.ld);
  $('#qknoppen').innerHTML=`<button class="knop" onclick="naVraag()">Volgende →</button>`;
}
function kiesV3(j,x){ Q.v3k=Q.v3k||{}; Q.v3k[j]=x; $$(`.segment[data-j="${j}"] button`).forEach(b=>b.classList.toggle('kies',+b.dataset.x===x)) }

// ---------- opstart ----------
function start(){
  laad();
  if(S&&S.th==='nacht') document.body.classList.add('th-nacht');
  if(S&&S.rustig) document.body.classList.add('rustig');
  if(location.hash==='#docent') return go('docentLogin');
  // klassenopdrachten: bibliotheek, één lesbrief, de oefenset van een lesbrief (#les=…) en de terugblik (#terugblik=…)
  if(location.hash==='#lokaal') return go('lokaal');
  if(location.hash==='#kalender') return go('kalender');
  { const h=location.hash.match(/^#(lesbrieven|lesbrief|les|terugblik)(?:=([0-9]{1,2}[a-e]))?(?:&g=([a-z]+\.[a-z-]+))?$/);
    if(h){ const id=h[2]; if(h[3]&&GEMEENTEN[h[3].split('.')[0]]) lokaalZet(h[3]); if(h[1]==='lesbrieven'||!LB[id]) return go('lesbrieven');
      if(h[1]==='lesbrief') return go('lesbrief',{id}); if(h[1]==='terugblik') return go('terugblik',{id});
      if(S&&S.naam&&S.niv&&KLASSEN.includes(S.klas)) return lesStart(id);
      melding('Log eerst in. Open daarna de link van je leerkracht opnieuw.',6000); return go(S&&S.naam?'home':'inloggen') } }
  if(gezinOpstart()) return;
  if(location.hash==='#installeren') return go('installeren');
  // gewone browser zonder account: ?test=1 = gratis instaptoets (eerst groep kiezen); zonder ?test=1 na een demo of
  // instaptoets weer de uitlegpagina. Het startscherm van de app (OPN_SCHIL) regelt dit zelf in opnapp.js.
  // ook in het startscherm: een Gast van de gratis instaptoets neemt zonder ?test=1 de site niet meer over (zoals N&T)
  if(S&&S.opnTest&&!/[?&]test=1/.test(location.search)){ OPN_TEST=false; try{ sessionStorage.removeItem('opn-test') }catch(e){} S=null; return go('welkom') }
  if(!OPN_SCHIL&&!(S&&S.naam&&!S.demo)){
    if(/[?&]test=1/.test(location.search)) return OPN_VAK.test.start();
    if(S&&S.demo&&!location.hash) return go('welkom');
  }
  if(!S||!S.naam) return go(location.hash==='#inloggen'?'inloggen':'welkom');
  if(!KLASSEN.includes(S.klas)) return go('klasKiezen');
  if(!S.niv) return go('instapIntro');
  go('home'); planSync(1500); setTimeout(()=>{ try{ haalSjablonen() }catch(e){} },2500);
}

// Rustige modus (dyslexie, prikkelgevoelig): meer ruimte, rustiger beeld, geen bewegingen, 50% extra tijd bij oefentoetsen.
function zetRustig(aan){ S.rustig=aan; bewaar(false); document.body.classList.toggle('rustig',aan); melding(aan?'Rustige modus staat aan.':'Rustige modus staat uit.'); if(scherm==='account') go('account') }

// ===== Thuis met ouderaccount (ouderabonnement) =====
// De ouder maakt op op-niveau.nl (account) een koppelcode. Op het apparaat van het kind vult het kind (of de ouder) die code in,
// of opent de link …/?koppel=ABCD-EFGH. Daarna slaat de app de voortgang op in de ouderomgeving (Supabase, EU) in plaats
// van in de Google Sheet. Het kind heeft geen e-mailadres of wachtwoord nodig.
// GEZIN.url = de ouderomgeving (Supabase-project Op Niveau, EU). Leeg maken = in de app niets meer van te zien.
const GEZIN = { url:(typeof window!=='undefined'&&window.GEZIN_URL)||'https://pgdnappzbdlukhtjpkhk.supabase.co', portaal:'https://op-niveau.nl/account.html' };
const GEZIN_APP = 'burgerschap';   // product in het ouderplatform (Supabase)
// Codevelden (data-code="aantal groepen van 4"): hoofdletters vanzelf, het streepje komt vanzelf, plakken van een hele code werkt ook.
if (typeof document !== "undefined") document.addEventListener('input', e => {
  const el = e.target, n = el && el.dataset ? +el.dataset.code : 0; if (!n) return;
  const max = n * 4, schoon = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  let ruw = el.value;
  // geplakt met tekst eromheen (bijvoorbeeld "Accountcode: ABCD-EFGH-…")? Pak dan alleen de code.
  if (schoon(ruw).length > max) { const m = ruw.toUpperCase().match(new RegExp('[A-Z0-9]{4}(?:[-\\s]?[A-Z0-9]{4}){' + (n - 1) + '}')); if (m) ruw = m[0]; }
  const pos = el.selectionStart == null ? ruw.length : el.selectionStart, aanEind = pos >= el.value.length;
  const s = schoon(ruw).slice(0, max), voor = Math.min(schoon(el.value.slice(0, pos)).length, s.length);
  let v = (s.match(/.{1,4}/g) || []).join('-');
  if (s.length && s.length % 4 === 0 && s.length < max && !String(e.inputType || '').startsWith('delete')) v += '-';
  if (v === el.value) return;
  el.value = v;
  const p = aanEind ? v.length : voor + Math.floor(Math.max(voor - 1, 0) / 4);
  try { el.setSelectionRange(p, p); } catch (_) {}
});
const gezinUrl = ()=>GEZIN.url?GEZIN.url.replace(/\/$/,'')+'/functions/v1/app?app='+GEZIN_APP:'';
const GEZIN_SCHOON = c=>String(c||'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,12);
// iPad/iPhone in Safari (niet vanaf het beginscherm)
const GEZIN_IOS_SAFARI = (()=>{ try{ const ua=navigator.userAgent||'', ios=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  return ios&&!OPN_APP&&!(navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)) }catch(e){ return false } })();
const GEZIN_KOPPEL = (()=>{ try{
  const uitLink=GEZIN_SCHOON(new URLSearchParams(location.search).get('koppel'));
  if(uitLink&&GEZIN_IOS_SAFARI){
    // Koppellink geopend in Safari op de iPad: zonder manifest neemt iOS bij "Zet op beginscherm" dit adres (met de code) als startadres.
    // Zo koppelt de app op het beginscherm zichzelf bij de eerste keer openen. Als reserve bewaren we de code ook 7 dagen in een cookie.
    document.querySelectorAll('link[rel="manifest"]').forEach(l=>l.remove());
    document.cookie='opn-koppel='+uitLink+';max-age=604800;path=/;SameSite=Lax;Secure';
  }
  if(uitLink) return uitLink;
  const m=GEZIN_IOS_SAFARI?null:document.cookie.match(/(?:^|;\s*)opn-koppel=([A-Z0-9-]{8,12})/);
  return m?GEZIN_SCHOON(m[1]):'';
}catch(e){ return '' } })();
function gezinKoekjeWeg(){ try{ document.cookie='opn-koppel=;max-age=0;path=/;SameSite=Lax;Secure' }catch(e){} }
// opstart met een koppelcode (uit de link of het cookie): al gekoppeld → negeren; anders koppelen (op de iPad in Safari eerst naar het beginscherm)
function gezinOpstart(){
  if(!GEZIN_KOPPEL||!GEZIN.url) return false;
  if(S&&S.gezin&&S.id&&!gezinIsOntkoppeld()){ gezinKoekjeWeg(); if(opnNaKoppelen()) return true; try{ if(location.search) history.replaceState(null,'',location.pathname) }catch(e){} return false }
  go('gezinKoppel');
  if(!gezinEerstBeginscherm()) setTimeout(()=>{ if(scherm==='gezinKoppel'&&$('#gzCode')) gezinStart() },60);
  return true;
}
// Mag dit kind nu oefenen? De server stuurt bij elke opslag mee tot wanneer het abonnement loopt (inclusief coulance).
function gezinToegang(){ if(!S||!S.gezin) return true; const t=S.toegang; if(!t) return true; return t.ok!==false&&(!t.tot||Date.now()<t.tot) }
function gezinBlok(naam){ return S&&S.gezin&&!gezinToegang()&&!['gezinGesloten','account','welkom','inloggen','gezinKoppel','docentLogin'].includes(naam)?'gezinGesloten':naam }
// na elke opslag: de server meldt de stand van het abonnement
// de server kent dit apparaat niet meer: ontkoppeld door de ouder, of het account is verwijderd
function gezinIsOntkoppeld(){ return !!(S&&S.gezin&&S.toegang&&S.toegang.status==='ontkoppeld') }
function gezinOntkoppeld(){ if(!S||!S.gezin) return; S.toegang={ok:false,tot:0,status:'ontkoppeld'}; try{ localStorage.setItem(KEY,JSON.stringify(S)); localStorage.removeItem(OUTBOX) }catch(e){} syncStatus='ok'; syncFout=''; if(scherm!=='quiz') go('gezinGesloten') }
function gezinStand(t){ if(!S||!S.gezin||!t) return; const was=gezinToegang(); S.toegang={ok:!!t.ok,tot:t.tot||0,status:t.status||''}; try{ localStorage.setItem(KEY,JSON.stringify(S)) }catch(e){}
  if(was&&!gezinToegang()&&scherm!=='quiz') go('gezinGesloten'); else if(!was&&gezinToegang()&&scherm==='gezinGesloten') go(S.niv?'home':'instapIntro') }
// iPad/iPhone in de browser: de app op het beginscherm heeft een eigen geheugen, los van Safari.
// Daarom eerst op het beginscherm zetten en dan in die app koppelen, anders moet het twee keer.
function gezinEerstBeginscherm(){ try{ const a=apparaat(); return (a==='ios'||a==='ios-ander')&&!alsApp() }catch(e){ return false } }
function gezinBeginschermUitleg(){
  return `<div class="kaart" id="gzIos" style="border:2px solid var(--knop)"><h3 style="margin-top:0">📲 Zet ${esc(INST_APP)} op je beginscherm</h3>
   <ol class="inststappen"><li>Tik op het deel-icoon ${INST_DEEL} en kies <b>Zet op beginscherm</b> ${INST_PLUS}, daarna <b>Voeg toe</b>.</li>
   <li>Open ${esc(INST_APP)} vanaf het beginscherm. De app koppelt dan vanzelf. Je hoeft niets te typen.</li></ol>
   ${GEZIN_KOPPEL?`<p class="klein zacht">Vraagt de app toch om een code? Typ dan <b style="letter-spacing:1px">${esc(GEZIN_KOPPEL)}</b>. De code werkt 7 dagen, één keer.</p>`:''}</div>`;
}
async function gezinStart(){
  const code=$('#gzCode').value.trim();
  if(code.replace(/[^A-Za-z0-9]/g,'').length!==8){ melding('Een koppelcode heeft 8 tekens, bijvoorbeeld ABCD-EFGH.'); return }
  if(S&&S.id&&!S.gezin&&!S.demo&&!confirm('Op dit apparaat staat al een account van '+S.naam+'. Dat wordt vervangen door het account van je ouder. Doorgaan?')) return;
  const btn=$('#gzStart'); btn.disabled=true; btn.textContent='Bezig…';
  try{ const url=gezinUrl(), j=await api('koppel',{code},url);
    S=j.staat?Object.assign(nieuweStaat(),migreer(j.staat)):nieuweStaat();
    Object.assign(S,{id:j.id,code:j.code,naam:j.naam,klas:j.klas,srv:url,gezin:true,toegang:j.toegang?{ok:!!j.toegang.ok,tot:j.toegang.tot||0}:null});
    try{ localStorage.removeItem(SYNC_KEY); localStorage.removeItem(OUTBOX) }catch(e){}
    if(j.steun&&typeof steunVanServer==='function') steunVanServer(j.steun);
    bewaar(false); if(typeof hulpstandToepassen==='function') hulpstandToepassen(); gezinKoekjeWeg(); try{ history.replaceState(null,'',location.pathname) }catch(e){}
    if(opnNaKoppelen()) return;
    melding((j.staat?'Welkom terug, ':'Welkom, ')+esc(j.naam)+'!'); go(S.niv?'home':'instapIntro'); planSync(1500,true);
  }catch(e){ btn.disabled=false; btn.textContent='Koppelen'; if(navigator.onLine!==false) gezinKoekjeWeg(); melding(esc(e.message),6000)
    // de melding verdwijnt na een paar seconden; de uitleg op het scherm blijft staan (geen "Even geduld" meer)
    const u=$('#gzUitleg'); if(u){ u.className='melden'; u.innerHTML='<b>Koppelen lukte niet.</b> '+esc(e.message)+' Vraag je ouder om een nieuwe koppellink, of typ hieronder een nieuwe code.' } }
}
Object.assign(SCHERMEN,{
gezinKoppel(){
  return `<div class="wrap" style="max-width:600px"><div class="kaart">
   <span class="eyebrow" style="color:var(--knop)">Thuis met ouderaccount</span><h2 style="margin-top:6px">Koppel dit apparaat</h2>
   ${gezinEerstBeginscherm()?gezinBeginschermUitleg():''}
   <p id="gzUitleg">${gezinEerstBeginscherm()?'Liever gewoon hier in de browser oefenen? Dat kan ook: koppel dan hieronder.':GEZIN_KOPPEL?'Even geduld, we koppelen dit apparaat…':'Je ouder of verzorger maakt op op-niveau.nl een koppelcode voor jou. Vul die hier in.'}</p>
   <label class="label">Koppelcode</label><input type="text" id="gzCode" data-code="2" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABCD-EFGH" maxlength="30" style="font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase" onkeydown="if(event.key==='Enter')gezinStart()" value="${esc(GEZIN_KOPPEL)}">
   <div class="voet"><button class="knop vol${gezinEerstBeginscherm()?' zacht':''}" id="gzStart" onclick="gezinStart()">${gezinEerstBeginscherm()?'Toch hier in de browser koppelen':'Koppelen'}</button></div>
   <p class="klein zacht">Nog geen code? Je ouder maakt die op ${OPN_APP?'op-niveau.nl':`<a href="${esc(GEZIN.portaal)}" target="_blank" rel="noopener">op-niveau.nl</a>`}. Een code werkt één keer en 7 dagen lang.</p></div>
   <p class="mid"><a href="#" onclick="go('inloggen');return false">Terug</a></p></div>${VOET()}`;
},
gezinGesloten(){
  const st=(S&&S.toegang&&S.toegang.status)||'';
  if(st==='ontkoppeld') return `<div class="wrap" style="max-width:600px"><div class="kaart mid"><div class="groot">🔌</div>
   <h2 style="margin-top:0">Dit apparaat is niet meer gekoppeld</h2>
   <p>Je ouder of verzorger heeft dit apparaat losgekoppeld of het account gestopt. Wil je weer oefenen? Vraag je ouder om een nieuwe koppellink van op-niveau.nl en open die op dit apparaat.</p>
   <div class="voet" style="justify-content:center"><button class="knop" onclick="go('gezinKoppel')">Ik heb een nieuwe code</button></div></div></div>${VOET()}`;
  return `<div class="wrap" style="max-width:600px"><div class="kaart mid"><div class="groot">⏸️</div>
   <h2 style="margin-top:0">Even pauze</h2>
   <p>${st==='opgezegd'||st==='beeindigd'?'Het abonnement is gestopt.':'Het abonnement loopt op dit moment niet.'} Je voortgang is veilig bewaard. Vraag je ouder of verzorger om in te loggen op op-niveau.nl.</p>
   <div class="voet" style="justify-content:center"><button class="knop" onclick="sync().then(()=>{ if(gezinToegang()) go(S.niv?'home':'instapIntro'); else melding('Het abonnement loopt nog niet weer.') })">Opnieuw proberen</button>
   <a class="knop zacht" href="${esc(GEZIN.portaal)}" target="_blank" rel="noopener">Inloggen op op-niveau.nl</a></div></div></div>${VOET()}`;
},
});

// ===== Op school: leerlingen loggen in met de inlogcode van hun kaartje (scholenplatform van Op Niveau) =====
// Zelfde kaartje als bij Rekenen op Niveau: één code per leerling, voor elk vak dat de school gebruikt.
// Op de server staat van een leerling alleen een nummer in de groep; een voornaam die de leerling hier intypt, blijft op dit apparaat.
// Wat de leerkracht ziet (niveau, procent, oefendagen per vak) komt in het docentendashboard van Rekenen, bij "Alle vakken".
// Aan zodra het adres een school noemt (?school=KU). De server weigert netjes als de school Burgerschap (nog) niet gebruikt.
const SCHOOL = (()=>{ try{ const s=new URLSearchParams(location.search).get('school')||(/\/dekerkuil\//.test(location.pathname)?'KU':''); return /^[A-Za-z]{2}$/.test(s||'')?s.toUpperCase():'' }catch(e){ return '' } })();
const PILOTS = { KU: { school:'Kindcentrum De Kerkuil' } };
const SCHOOL_AAN = !!SCHOOL || ((typeof window!=='undefined'&&'SCHOOL_AAN' in window)?!!window.SCHOOL_AAN:false);
const schoolUrl = ()=>SCHOOL_AAN&&GEZIN.url?GEZIN.url.replace(/\/$/,'')+'/functions/v1/school?app='+GEZIN_APP:'';

async function schoolInloggen(){
  const code=$('#sCode').value.trim();
  if(code.replace(/[^A-Za-z0-9]/g,'').length<10){ melding('Een inlogcode heeft 10 tekens, bijvoorbeeld ABCDE-FGHJK.'); return }
  if(S&&S.id&&!S.school&&!S.demo&&!confirm('Op dit apparaat staat al een account van '+S.naam+'. Dat wordt vervangen door je schoolaccount. Doorgaan?')) return;
  const btn=$('#sStart'); btn.disabled=true; btn.textContent='Bezig…';
  try{ const url=schoolUrl(), j=await api('activeer',{code},url);
    const eigenNaam=S&&S.school&&S.id===j.id&&S.eigenNaam?S.eigenNaam:'';
    S=j.staat?Object.assign(nieuweStaat(),migreer(j.staat)):nieuweStaat();
    Object.assign(S,{id:j.id,code:j.code,naam:eigenNaam||j.naam,eigenNaam,klas:j.klas,srv:url,klasinst:j.klasinst,school:{naam:String(j.school||''),klas:String(j.klasnaam||''),nr:String(j.naam||'')}});
    try{ localStorage.removeItem(SYNC_KEY); localStorage.removeItem(OUTBOX) }catch(e){}
    bewaar(false); melding('Welkom, '+esc(S.naam)+'!'); go(S.niv?'home':'instapIntro'); planSync(1500,true);
  }catch(e){ btn.disabled=false; btn.textContent='Inloggen'; melding(esc(e.message),6000) }
}
function schoolKaartHtml(){
  return `<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Op school</span><h3 style="margin:6px 0 0">Ik heb een kaartje van school</h3>
   <p class="zacht" style="margin:6px 0 0;font-size:15px">Gebruik dezelfde inlogcode als bij Rekenen op Niveau. Daarmee kom je op elk apparaat terug bij je eigen voortgang.</p>
   <label class="label" for="sCode">Inlogcode</label><input type="text" id="sCode" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABCDE-FGHJK" maxlength="15" onkeydown="if(event.key==='Enter')schoolInloggen()">
   <div class="voet"><button class="knop vol" id="sStart" onclick="schoolInloggen()">Inloggen</button></div></div>`;
}
SCHERMEN.pilotWelkom=function(){
  const p=PILOTS[SCHOOL]||{};
  return `<div class="wrap smal"><h1>${esc(p.school||'Op school')}</h1><p class="zacht">Log in met de code op je kaartje.</p>${schoolKaartHtml()}</div>`;
};
// de leerling mag een voornaam kiezen; die blijft op dit apparaat en gaat nooit naar de server
function schoolEigenNaam(){
  const n=($('#sNaam')?$('#sNaam').value:'').trim().replace(/[<>"&'`\\]/g,'').replace(/\s+/g,' ').slice(0,20);
  S.eigenNaam=n; S.naam=n||S.school.nr; bewaar(false); melding(n?'Opgeslagen op dit apparaat.':'Je naam staat weer op je nummer.'); go('account');
}
function schoolAccountHtml(){
  if(!S||!S.school) return '';
  return `<div class="kaart" style="margin-bottom:16px"><span class="eyebrow" style="color:var(--knop)">Schoolaccount</span>
   <p style="margin:6px 0">${esc(S.school.naam)} · ${esc(S.school.klas)} · ${esc(S.school.nr)}</p>
   <label class="label" for="sNaam">Hoe wil je heten in de app? (blijft op dit apparaat)</label><input type="text" id="sNaam" maxlength="20" value="${esc(S.eigenNaam||'')}" placeholder="${esc(S.school.nr)}">
   <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="schoolEigenNaam()">Opslaan</button></div>
   <p class="klein zacht">Inloggen op een ander apparaat? Gebruik de inlogcode van je kaartje. Kwijt? Vraag je leerkracht om een nieuwe.</p></div>`;
}

// © 2026 Op Niveau · De app installeren: op de iPad (Safari: Zet op beginscherm), Chromebook, Android en computer.
// Zelfde bestand in Rekenen op Niveau en Taal op Niveau. Geen tracking: alleen een vlag op het apparaat.
const INST={prompt:null,klaar:false};
const INST_APP=(document.querySelector('meta[name="apple-mobile-web-app-title"]')||{}).content||document.title;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); INST.prompt=e; if(typeof scherm!=='undefined'&&scherm==='installeren') go('installeren') });
window.addEventListener('appinstalled',()=>{ INST.prompt=null; INST.klaar=true; if(typeof scherm!=='undefined'&&scherm==='installeren') go('installeren') });
// Geopend vanuit de Google Play-app (Trusted Web Activity start met ?bron=play): onthouden op dit apparaat,
// zodat de app daar geen betaalscherm toont (Google Play staat betalen buiten Play om niet toe).
(function(){ try{ const b=new URLSearchParams(location.search).get('bron'); if(b==='play') localStorage.setItem('opniveau-bron','play'); if(b==='web') localStorage.removeItem('opniveau-bron') }catch(e){} })();
function inStoreApp(){ try{ return OPN_APP||localStorage.getItem('opniveau-bron')==='play'||/^android-app:\/\//.test(document.referrer) }catch(e){ return false } }
function alsApp(){ return OPN_APP||INST.klaar||inStoreApp()||navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches) }
function apparaat(){
  const ua=navigator.userAgent||'';
  const ios=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);   // iPadOS doet zich voor als Mac
  if(ios) return /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)?'ios-ander':'ios';
  if(/CrOS/.test(ua)) return 'chromebook';
  if(/Android/.test(ua)) return 'android';
  return 'computer';
}
async function installeerNu(){
  if(!INST.prompt) return go('installeren');
  INST.prompt.prompt(); const k=await INST.prompt.userChoice.catch(()=>({})); INST.prompt=null;
  if(k&&k.outcome==='accepted'){ INST.klaar=true; melding(INST_APP+' staat nu bij je apps.') }
  go('installeren');
}
// korte link voor het welkomstscherm, het pilotscherm en Account (niet tonen als de app al geïnstalleerd is)
function installLink(){
  if(alsApp()) return '';
  const a=apparaat(), w=a==='ios'||a==='ios-ander'?'op je iPad of iPhone':a==='chromebook'?'op je Chromebook':a==='android'?'op je tablet of telefoon':'op je apparaat';
  return `<p class="zacht mid klein" style="margin-top:22px">📲 <a href="#" onclick="go('installeren');return false">Zet ${esc(INST_APP)} als app ${w}</a></p>`;
}
const INST_DEEL=`<svg viewBox="0 0 24 24" width="22" height="22" aria-label="deel-icoon" style="vertical-align:-5px"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11H6v9h12v-9h-2" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linejoin="round"/></svg>`;
const INST_PLUS=`<svg viewBox="0 0 24 24" width="22" height="22" aria-label="plus-icoon" style="vertical-align:-5px"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const INST_STAPPEN={
  ios:['iPad of iPhone (Safari)',[
    `Open deze pagina in <b>Safari</b>.`,
    `Tik op het deel-icoon ${INST_DEEL} (op de iPad rechtsboven, op de iPhone onderin). Zie je het niet? Tik dan eerst op de drie puntjes ⋯ naast het adres.`,
    `Scroll omlaag en kies <b>Zet op beginscherm</b> ${INST_PLUS}.`,
    `Laat de naam staan en tik op <b>Voeg toe</b>. Het icoon van ${'{APP}'} staat nu tussen je apps en opent zonder adresbalk.`]],
  'ios-ander':['iPad of iPhone (Chrome, Edge of Firefox)',[
    `Tik op het deel-icoon ${INST_DEEL} in de adresbalk of in het menu.`,
    `Kies <b>Zet op beginscherm</b> ${INST_PLUS}. Staat het er niet tussen? Open de pagina dan in <b>Safari</b> en volg de stappen voor Safari.`,
    `Tik op <b>Voeg toe</b>.`]],
  chromebook:['Chromebook',[
    `Klik rechts in de adresbalk op het installeer-icoon (een scherm met een pijltje), of open het menu ⋮ en kies <b>Casten, opslaan en delen › Pagina installeren</b> (soms heet het <b>App installeren</b>).`,
    `Klik op <b>Installeren</b>. ${'{APP}'} staat nu in je lijst met apps en kun je vastzetten op de plank.`,
    `Lukt het niet? Op een Chromebook van school kan de beheerder installeren hebben uitgezet. Je kunt de app gewoon in Chrome gebruiken.`]],
  android:['Android-tablet of telefoon',[
    `Open deze pagina in <b>Chrome</b>.`,
    `Tik op het menu ⋮ rechtsboven en kies <b>App installeren</b> of <b>Toevoegen aan startscherm</b>.`,
    `Tik op <b>Installeren</b>. ${'{APP}'} staat nu tussen je apps.`]],
  computer:['Computer (Chrome of Edge)',[
    `Klik rechts in de adresbalk op het installeer-icoon, of open het menu en kies <b>App installeren</b> (Edge: <b>Apps › Deze site als app installeren</b>).`,
    `Klik op <b>Installeren</b>. Op een Mac met Safari: kies <b>Archief › Voeg toe aan Dock</b>.`]],
};
function instKaart(k,open){
  const [titel,stappen]=INST_STAPPEN[k];
  const lijst=`<ol class="inststappen">${stappen.map(s=>`<li>${s.split('{APP}').join(esc(INST_APP))}</li>`).join('')}</ol>`;
  return open?`<div class="kaart"><h2 style="margin-top:0">${titel}</h2>${lijst}</div>`:`<details class="kaart"><summary><b>${titel}</b></summary>${lijst}</details>`;
}
SCHERMEN.installeren=function(){
  const a=apparaat(), terug=S&&S.naam?'account':(typeof SCHOOL!=='undefined'&&SCHOOL?'pilotWelkom':'welkom');
  const kop=alsApp()?`<div class="kaart"><h2 style="margin-top:0">✓ ${esc(INST_APP)} staat als app op dit apparaat</h2><p style="margin:0">Je kunt hem openen via het icoon tussen je apps. Je voortgang blijft gewoon bewaard.</p></div>`
    :INST.prompt?`<div class="kaart mid"><h2 style="margin-top:0">Installeren met één klik</h2><p>Dit apparaat kan ${esc(INST_APP)} direct installeren.</p><div class="voet" style="justify-content:center"><button class="knop" onclick="installeerNu()">Installeer ${esc(INST_APP)}</button></div></div>`
    :instKaart(a,true);
  const rest=Object.keys(INST_STAPPEN).filter(k=>k!==a||alsApp()||INST.prompt);
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('${terug}')">← Terug</button><h1>Als app gebruiken</h1></div>
   <p class="zacht">Je hebt geen App Store of Play Store nodig. Zet ${esc(INST_APP)} op je beginscherm: dan opent hij met één tik, zonder adresbalk, en werkt hij ook als het internet even weg is.</p>
   ${kop}<h3 style="margin:22px 0 8px">Ander apparaat?</h3>${rest.map(k=>instKaart(k,false)).join('')}
   <p class="zacht klein" style="margin-top:18px"><b>Let op bij de iPad:</b> de app op je beginscherm heeft een eigen geheugen, los van Safari. Open de app na het installeren en log één keer in met je inlogcode van school, of met je leerling-ID en herstelcode. Je voortgang staat op de server en komt dan terug.</p></div>${VOET()}`;
};

// ===== Groep 3 t/m 6 (niveau 1–4): eerst tikken, dan zelf schrijven; voorlezen op niveau 1–2 =====
// Opbouw per leerdoel:  'tik'   – de eerste opgaven zijn meerkeuze (grote tegels om op te tikken), als het leerdoel dat heeft
//                       'typen' – daarna zelf schrijven (open vraag)
// Op niveau 1–2 wordt de opdracht vanzelf voorgelezen (uit te zetten). Bij leesopgaven (domein Lezen) niet: daar is het lezen
// zelf de oefening. Bij een dictee hoort de leerling het woord, en ziet hij het niet.
function invoerStap(ld){
  if(!ld||ld.niv>4||typeof S==='undefined'||!S||!S.ld) return 'typen';
  const x=S.ld[ld.id]||{n:0,b:0};
  if(x.n<3) return 'tik';
  return 'typen';
}
const autoLezen = () => !!(S&&S.autoLees!==false);
function zetAutoLezen(aan){ S.autoLees=aan; bewaar(false); const b=$('#autoLeesKnop'); if(b){ b.textContent=aan?'🔊 Voorlezen: aan':'🔈 Voorlezen: uit'; b.classList.toggle('aan',aan) } if(!aan) try{ stopVoorlezen() }catch(e){} }

const _naRenderJong=naRender;
naRender=function(){
  _naRenderJong();
  try{
    const it=Q&&Q.it; if(!it||it.niv>4) return;
    { const k=$('.qkop'); if(k&&!$('#tempoKnop')) k.insertAdjacentHTML('beforeend',`<button class="rmknop ${leesLangzaam()?'aan':''}" id="tempoKnop" onclick="zetLeesLangzaam(!leesLangzaam())" title="Voorlezen nog langzamer of gewoon">${leesLangzaam()?'🐢 Langzaam':'🐇 Gewoon tempo'}</button>`); }
    const kop=$('.qkop'); if(kop&&!$('#autoLeesKnop')&&it.niv<=2) kop.insertAdjacentHTML('beforeend',`<button class="rmknop ${autoLezen()?'aan':''}" id="autoLeesKnop" onclick="zetAutoLezen(!autoLezen())">${autoLezen()?'🔊 Voorlezen: aan':'🔈 Voorlezen: uit'}</button>`);
    // niveau 1–2: de opdracht wordt vanzelf voorgelezen, behalve bij lezen (dan leest het kind zelf) en bij een dictee
    if(it.niv<=2&&autoLezen()&&it.dom!=='L'&&!it.dictee){ stopVoorlezen(); setTimeout(()=>{ try{ if(!bezigMetVoorlezen()) voorlezen() }catch(e){} },350) }
  }catch(e){ console.warn(e) }
};

// ===== Automatische kwaliteitscontrole van opgaven (itemanalyse per opgavesjabloon) =====
// Een opgavesjabloon = leerdoel + vraagvorm (bv. "V4.terugrekenen|mc"). Na elke opgave stuurt de app
// een klein event naar de Sheet: goed/fout, Zeker/Gok, tijd, overgeslagen, en of de leerling sterk is.
// Code.gs telt alles op en zet sjablonen die slecht werken op "Geblokkeerd" (bv. bijna iedereen fout,
// vaak overgeslagen, of sterke leerlingen maken hem vaker fout dan zwakke). De app haalt die lijst op
// en biedt geblokkeerde sjablonen niet meer aan; sjablonen die goed werken krijgen vaker een beurt.
const SJ_KEY='burgniveau-sjablonen';
let SJ=(()=>{ try{ const x=JSON.parse(localStorage.getItem(SJ_KEY)||'null'); if(x&&x.blok) return x }catch(e){} return {blok:[],sterk:[],t:0} })();
const sjKey = (ld,vorm) => ld+'|'+vorm;
const sjGeblokkeerd = k => (SJ.blok.includes(k)&&!VRIJGEGEVEN.includes(k))||UITGEZET.includes(k);
// welke vormen mag maakItem kiezen? geblokkeerde eruit (behalve als er dan niets overblijft), sterke dubbel
function sjabloonFilter(ld,vs){
  const ok=vs.filter(v=>!sjGeblokkeerd(sjKey(ld.id,v))); const l=ok.length?ok:vs;
  return l.concat(l.filter(v=>SJ.sterk.includes(sjKey(ld.id,v))));
}
async function haalSjablonen(){
  if(!serverModus()||demoModus) return;
  if(Date.now()-(SJ.t||0)<6*36e5) return;          // hooguit eens per 6 uur
  try{ const j=await api('sjablonen',S&&S.gezin?{id:S.id,code:S.code}:{}); SJ={blok:j.blok||[],sterk:j.sterk||[],t:Date.now()}; localStorage.setItem(SJ_KEY,JSON.stringify(SJ)) }catch(e){ /* offline: laatste lijst blijft gelden */ }
}
// is de leerling sterk op dit onderdeel? (voor de discriminatie: maken sterke leerlingen hem vaker goed?)
const leerlingSterk = it => !!S&&(it.niv<(S.niv||1)||domB(it.niv,it.dom)>=DREMPEL);
function itemEvent(it,res,skip=false){
  if(!it||!S||['spiegel','herhaal','succes'].includes(it.bron)) return;   // gekozen op zwakte of sterkte: geen eerlijke meting
  const sec=Math.round((Date.now()-(Q&&Q.t0||Date.now()))/1000);
  event({t:'item',sj:sjKey(it.ld,it.vorm),ld:it.ld,vorm:it.vorm,niv:it.niv,soort:SES?SES.soort:'',goed:skip?null:!!res.goed,zeker:skip?null:res.zeker,skip:!!skip,sec:Math.min(sec,1800),sterk:leerlingSterk(it),...itemExtra(it,res,skip)});
}
// Per losse vraag (sinds 11-12-2026): vraagcode, korte vraagtekst en bij een fout meerkeuze-antwoord de gekozen keuze.
// Zo ziet de maandcontrole welke losse vraag of afleider niet werkt. Alleen tekst uit de app zelf: wat een kind intypt gaat nooit mee.
function itemExtra(it,res,skip){
  const kaal=t=>String(t==null?'':t).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  const x={vc:vraagCode(it)}, vt=kaal(it.vraag); if(vt) x.vt=vt.slice(0,120);
  if(!skip&&res&&!res.goed&&Array.isArray(it.opties)&&it.opties.some(o=>kaal(o.t)===kaal(res.gegeven))) x.kz=kaal(res.gegeven).slice(0,80);
  return x;
}

// ===== Twijfelvragen: melden, uitzetten en vervangen (zie KWALITEIT.md, punt 5) =====
// 1. Onder de feedback staat "Klopt deze vraag niet?". Een melding gaat als event mee met de gewone opslag.
// 2. De server zet een vraag automatisch uit als twee of meer kinderen hem melden, en een opgavesjabloon als de
//    cijfers slecht zijn (bijna iedereen fout, vaak overgeslagen, sterke leerlingen fout). De app haalt die lijst op.
// 3. Elke maand komt er een rapport (kwaliteit/rapporten/ in de repo rekentrainer). Claude kijkt elke twijfelvraag na,
//    vervangt hem door een betere en zet hem tot die tijd hieronder vast uit.
// Sleutels: 'leerdoel|vorm' (een hele opgavesjabloon) of 'vq:…' (één vraag, zie vraagCode).
const UITGEZET = [
];
// door de maandcontrole nagekeken en in orde bevonden: niet meer automatisch uitzetten
const VRIJGEGEVEN = [
];
// vaste code per vraag: vraagtekst + goed antwoord (de vraagtekst alleen is vaak gelijk, bv. "Welke zin is goed?")
function vraagCode(it){
  const goed=it&&it.opties?((it.opties.find(o=>o.goed)||{}).t||''):(it&&it.antw!=null?it.antw:'');
  const t=String((it&&it.vraag||'')+'|'+goed).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
  let h=2166136261; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619) }
  return 'vq:'+(h>>>0).toString(36);
}
const GEMELD_KEY=SJ_KEY+'-gemeld';
let GEMELD=(()=>{ try{ return JSON.parse(localStorage.getItem(GEMELD_KEY)||'[]') }catch(e){ return [] } })();
function vraagUit(it){ const c=vraagCode(it); return !VRIJGEGEVEN.includes(c)&&(UITGEZET.includes(c)||SJ.blok.includes(c)||GEMELD.includes(c)) }
// maakItem: een uitgezette vraag niet tonen, maar een andere uit hetzelfde leerdoel
if(typeof maakItem==='function'){
  const maakItemOrigineel=maakItem;
  maakItem=function(ldId,opt={}){
    let it=maakItemOrigineel(ldId,opt);
    for(let i=1;i<=12&&vraagUit(it);i++) it=maakItemOrigineel(ldId,Object.assign({},opt,{seed:(opt.seed||it.seed||1)+i*7919}));
    return it;
  };
}
let MELD=null;
const MELD_REDENEN=[['antwoord','Het goede antwoord klopt niet'],['meer','Er zijn meer goede antwoorden'],['onduidelijk','De vraag is onduidelijk'],['taal','Er staat een taalfout in']];
function meldKnop(it,res){
  MELD=null; const fb=$('#qfb');
  if(!fb||!it||!S||!S.id||S.demo||demoModus||!serverModus()) return;
  MELD={it,res};
  fb.insertAdjacentHTML('beforeend',`<div id="meldVak" style="margin-top:10px"><button type="button" class="knop zacht klein" onclick="meldOpen()">Klopt deze vraag niet?</button></div>`);
}
function meldOpen(){
  const vak=$('#meldVak'); if(!vak||!MELD) return;
  vak.innerHTML=`<div class="kaart" style="padding:14px"><b>Wat klopt er niet?</b>
    ${MELD_REDENEN.map(([k,t],i)=>`<label style="display:block;margin-top:8px"><input type="radio" name="meldReden" value="${k}"${i?'':' checked'}> ${t}</label>`).join('')}
    <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="knop klein" onclick="meldStuur()">Versturen</button><button type="button" class="knop zacht klein" onclick="meldDicht()">Annuleren</button></div></div>`;
}
function meldDicht(){ const vak=$('#meldVak'); if(vak) vak.innerHTML=`<button type="button" class="knop zacht klein" onclick="meldOpen()">Klopt deze vraag niet?</button>` }
const meldTekst=(s,n)=>String(s==null?'':s).replace(/<svg[\s\S]*?<\/svg>/g,'[figuur]').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
function meldStuur(){
  if(!MELD) return; const {it,res}=MELD; const r=document.querySelector('input[name="meldReden"]:checked');
  const vc=vraagCode(it);
  event({t:'melding',vc,sj:sjKey(it.ld,it.vorm),ld:it.ld,vorm:it.vorm,niv:it.niv,reden:r?r.value:'antwoord',
    vraag:meldTekst(it.vraag,400),opties:it.opties?it.opties.map(o=>meldTekst(o.t,80)).join(' | ').slice(0,400):'',
    juist:meldTekst(res&&res.juist,120),gegeven:meldTekst(res&&res.gegeven,120),goed:!!(res&&res.goed)});
  if(!GEMELD.includes(vc)){ GEMELD.push(vc); try{ localStorage.setItem(GEMELD_KEY,JSON.stringify(GEMELD.slice(-200))) }catch(e){} }
  MELD=null; const vak=$('#meldVak'); if(vak) vak.innerHTML=`<p class="zacht klein">Dank je! We kijken deze vraag na. Jij krijgt hem niet meer.</p>`;
}

// ===== Gespreide herhaling, zichtbaar voor de leerling =====
// Een beheerst leerdoel komt terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden (uitbreidende intervallen).
// Goed bij een herhaalmoment: de volgende herhaling schuift verder op. Fout: terug naar 2 dagen (en de foutenbank in).
// De leerling ziet in een planning wat er vandaag, morgen en later terugkomt, en waarom.
const HERHAAL_DAGEN = [2,7,14,30,60];
const DAG = 864e5;
function onderhoudBij(it,res,x){
  if(it.trede!==3||it.bron==='spiegel'||it.bron==='instap') return;
  const nu=Date.now();
  if(it.bron==='onderhoud'){ x.h=res.goed?Math.min((x.h||0)+1,HERHAAL_DAGEN.length-1):0; x.hd=nu+HERHAAL_DAGEN[x.h]*DAG; x.hk=(x.hk||0)+1; return }
  if(x.b>=DREMPEL&&!x.hd){ x.h=0; x.hd=nu+HERHAAL_DAGEN[0]*DAG }
}
const onderhoudDue = () => Object.entries(S.ld).filter(([k,x])=>LD[k]&&x.hd&&x.hd<=Date.now()&&!(S.fb[k]&&!S.fb[k].opgelost)).sort((a,b)=>a[1].hd-b[1].hd);
const herhaalNu = () => fbDue().length+onderhoudDue().length;
// alle geplande herhalingen: foutenbank + onderhoud
function herhaalPlanning(){
  const nu=Date.now(), p=[];
  fbOpen().forEach(([k,f])=>p.push({k,soort:'fout',t:f.dueT||nu,f}));
  Object.entries(S.ld).forEach(([k,x])=>{ if(LD[k]&&x.hd&&!(S.fb[k]&&!S.fb[k].opgelost)) p.push({k,soort:'onderhoud',t:x.hd,x}) });
  return p.sort((a,b)=>a.t-b.t);
}
const dagStart = t => { const d=new Date(t); d.setHours(0,0,0,0); return d.getTime() };
const dagenTot = t => Math.round((dagStart(t)-dagStart(Date.now()))/DAG);
function wanneerTekst(t){
  const d=dagenTot(t);
  if(d<=0) return 'vandaag'; if(d===1) return 'morgen';
  if(d<7) return 'op '+new Date(t).toLocaleDateString('nl-NL',{weekday:'long'});
  return 'over '+d+' dagen ('+new Date(t).toLocaleDateString('nl-NL',{day:'numeric',month:'short'})+')';
}
function intervalLadder(h){ return `<span class="hladder" title="Herhaalstap ${h+1} van ${HERHAAL_DAGEN.length}">${HERHAAL_DAGEN.map((d,i)=>`<i class="${i<h?'af':i===h?'nu':''}">${d<7?d+'d':d<30?(d/7)+'w':(d/30)+'m'}</i>`).join('')}</span>` }
// regel onder de feedback: wanneer komt dit terug?
function herhaalInfo(it,res){
  if(SES&&SES.soort!=='oefen') return '';
  if(it.bron==='onderhoud'){ const x=ldS(it.ld);
    return `<p class="hinfo">📅 ${res.goed?`Goed onthouden! Volgende herhaling ${wanneerTekst(x.hd)}.`:`Weggezakt. Dat is normaal. Hij staat in je foutenbank en komt ${wanneerTekst(x.hd)} weer als herhaalmoment.`} ${intervalLadder(x.h||0)}</p>` }
  const f=S.fb[it.ld]; if(!f) return '';
  if(it.bron==='herhaal'&&f.opgelost) return `<p class="hinfo">🎉 Opgelost uit je foutenbank. ${ldS(it.ld).hd?`Hij komt ${wanneerTekst(ldS(it.ld).hd)} nog terug als herhaalmoment.`:''}</p>`;
  if(!f.opgelost&&!res.goed&&f.geparkeerd&&it.bron==='spiegel') return '';   // de noodremtekst staat al in de feedback
  if(!f.opgelost&&!res.goed) return `<p class="hinfo">📅 Deze komt terug in je foutenbank: nog in deze of de volgende ronde, daarna na 1 en 3 dagen.</p>`;
  if(it.bron==='herhaal'&&res.goed) return `<p class="hinfo">📅 ${f.rij}/${f.nodig} keer goed. Volgende keer: ${wanneerTekst(f.dueT)}.</p>`;
  return '';
}
function planningKaart(){
  const p=herhaalPlanning(); const v=p.filter(x=>dagenTot(x.t)<=0).length, m=p.filter(x=>dagenTot(x.t)===1).length, w=p.filter(x=>dagenTot(x.t)>1&&dagenTot(x.t)<7).length;
  return `<div class="kaart"><h3 class="kaartkop">Herhaalplanning</h3>
    <div class="hteller"><div><b>${v}</b><small>vandaag</small></div><div><b>${m}</b><small>morgen</small></div><div><b>${w}</b><small>deze week</small></div></div>
    ${p.length?'':'<p class="klein zacht">Nog niets gepland. Beheers je een onderdeel (80%), dan komt het na 2 dagen terug.</p>'}
    <div class="voet" style="margin-top:8px">${v?`<button class="knop klein" onclick="startOefen({modus:'herhaal'})">Herhaal nu (${Math.min(10,v)})</button>`:''}<button class="knop zacht klein" onclick="go('planning')">Bekijk planning</button></div></div>`;
}
SCHERMEN.planning=()=>{
  const p=herhaalPlanning(); const v=p.filter(x=>dagenTot(x.t)<=0).length;
  const dagen=Array.from({length:14},(_,i)=>{ const t=dagStart(Date.now())+i*DAG; const n=p.filter(x=>Math.max(0,dagenTot(x.t))===i).length;
    return `<div class="hdag ${i===0?'nu':''}"><small>${i===0?'vandaag':new Date(t).toLocaleDateString('nl-NL',{weekday:'short'})}</small><b>${new Date(t).getDate()}</b><span style="height:${n?Math.min(48,10+n*7):0}px" title="${n} herhalingen">${n||''}</span></div>` }).join('');
  const groep=(titel,f)=>{ const l=p.filter(x=>f(dagenTot(x.t))); if(!l.length) return '';
    return `<h3 class="kaartkop" style="margin-top:18px">${titel} <span class="zacht">(${l.length})</span></h3>${l.map(x=>{ const ld=LD[x.k];
      const info=x.soort==='fout'?`<span class="hsoort fout">Foutenbank</span> nog ${x.f.nodig-(x.f.rij||0)}× goed nodig`:`<span class="hsoort">Onderhoud</span> ${intervalLadder(x.x.h||0)}`;
      return `<div class="rij"><span class="hbol" style="background:${DOM[ld.dom].k}"></span><div style="flex:1"><b>${esc(ld.naam)}</b><br><small class="zacht">Niveau ${ld.niv} · ${esc(DOM[ld.dom].naam)} · ${wanneerTekst(x.t)}</small><div class="klein">${info}</div></div></div>` }).join('')}` };
  return `<section class="foto paginakop" style="${foto('fouten')};border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Herhaalplanning</span><h1>Op tijd herhalen = langer onthouden</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>Wat je net geleerd hebt, zakt na een paar dagen weer weg. Daarom komt elk onderdeel dat je beheerst <b>op vaste momenten terug</b>. Heb je het goed, dan duurt het steeds langer tot de volgende keer:</p>
   <p class="mid">${intervalLadder(-1).replace('hladder','hladder groot')}</p>
   <p class="klein zacht">2 dagen → 1 week → 2 weken → 1 maand → 2 maanden. Is het weggezakt, dan begin je weer bij 2 dagen. Fouten uit je foutenbank komen sneller terug: dezelfde of volgende ronde, dan na 1 en 3 dagen.</p>
   <div class="hstrip">${dagen}</div>
   ${v?`<div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startOefen({modus:'herhaal'})">Herhaal nu (${Math.min(10,v)})</button></div>`:''}
   ${groep('Vandaag',d=>d<=0)}${groep('Morgen',d=>d===1)}${groep('Deze week',d=>d>1&&d<7)}${groep('Later',d=>d>=7)}
   ${p.length?'':'<p class="zacht">Er staat nog niets gepland. Oefen een onderdeel tot je het beheerst: dan verschijnt het hier.</p>'}
   </div></div>${VOET()}`;
};

// ===== Motivatie: progressiemeter "niveau omhoog", dagenteller en "dit kun je nu" na een ronde =====
// Geen weekdoel meer (keuze Sander): niets om te missen en niets dat terugvalt naar nul. Wel laten zien dat oefenen werkt.
// Rustig en volwassen: geen vlammetjes of puntenregen.
const OEFENDAG_SEC = 300;                  // een dag telt als oefendag vanaf 5 minuten oefenen
const dagSleutel = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const oefendag = d => ((S.dag||{})[dagSleutel(d)]||0)>=OEFENDAG_SEC;
// Dagenteller: alle dagen waarop je 5 minuten of meer oefende. Telt alleen op en gaat nooit terug naar nul.
const oefendagen = () => Object.values(S.dag||{}).filter(s=>s>=OEFENDAG_SEC).length;
// Progressiemeter: hoe ver je op weg bent in je niveau (gemiddelde van de domeinen, zelfde getal als op het startscherm).
function opWeg(n=S.niv){ if(!n) return 0; const l=DOMEINEN.map(d=>domB(n,d.id)); return Math.round(l.reduce((a,b)=>a+b,0)/l.length) }
const klaarVoorToets = (n=S.niv) => !!n && DOMEINEN.every(d=>domB(n,d.id)>=DREMPEL);
// Groei deze week: de stand bij het eerste bezoek van de week onthouden. Alleen vooruitgang wordt getoond, nooit een min.
function groeiWeek(){
  const w=weekId(), p=opWeg();
  if(!S.groei||S.groei.w!==w||S.groei.n!==S.niv) S.groei={w,n:S.niv,p};
  return Math.max(0,p-S.groei.p);
}
function groeiTekst(n,p,g){
  if(S.diplomas&&S.diplomas[n]&&n>=12) return 'Je hebt het hoogste niveau gehaald. Knap gedaan!';
  if(klaarVoorToets(n)) return `<b>Klaar voor de toets van Niveau ${n}.</b> Haal je hem, dan ga je naar Niveau ${n+1}.`;
  if(g>0) return `Deze week ben je <b>${g}% verder</b> gekomen.`;
  return 'Elke ronde brengt je een stukje verder.';
}
function weekKaart(){
  const n=S.niv, p=opWeg(n), g=groeiWeek(), od=oefendagen(), top=n>=12;
  const ma=new Date(); ma.setDate(ma.getDate()-((ma.getDay()+6)%7));
  const dagen=['ma','di','wo','do','vr','za','zo'].map((t,i)=>{ const d=new Date(ma); d.setDate(ma.getDate()+i); const vandaagIs=dagSleutel(d)===dagSleutel(new Date());
    return `<span class="wdag ${oefendag(d)?'ja':''} ${vandaagIs?'nu':''}" title="${oefendag(d)?'Geoefend':'Nog niet (of minder dan 5 minuten)'}">${t}</span>` }).join('');
  return `<div class="kaart weekkaart groeikaart"><h3 class="kaartkop">Jouw groei</h3>
    <p class="klein" style="margin:0 0 6px">${top?`Niveau ${n}`:`Op weg naar <b>Niveau ${n+1}</b>`}</p>
    <div class="groeimeter">${balk(p,klaarVoorToets(n)?'var(--goed)':'')}<b>${p}%</b></div>
    <p class="klein" style="margin:8px 0 0">${groeiTekst(n,p,g)}</p>
    <div class="wdagen">${dagen}</div>
    <p class="klein" style="margin:10px 0 0">${od?`Je hebt al <b>${od} oefendag${od===1?'':'en'}</b>.`:'Oefen 5 minuten en je eerste oefendag staat erop.'} Elke dag dat je 5 minuten oefent, telt erbij.</p></div>`;
}
// Na een ronde: welke leerdoelen kun je nu (net boven de 80%), en welke gingen flink vooruit.
function onthoudBegin(it){ if(SES&&SES.start&&SES.start.ld&&it&&it.ld&&!(it.ld in SES.start.ld)) SES.start.ld[it.ld]=Math.round(ldS(it.ld).b||0) }
function ditKunJeNuHtml(){
  if(!SES||!SES.start||!SES.start.ld) return '';
  const l=Object.entries(SES.start.ld).map(([k,v])=>({k,v,w:Math.round(ldS(k).b||0)})).filter(x=>LD[x.k]);
  const nu=l.filter(x=>x.v<DREMPEL&&x.w>=DREMPEL), beter=l.filter(x=>x.w<DREMPEL&&x.w-x.v>=10);
  const n=S.niv, p=opWeg(n), g=groeiWeek(), od=oefendagen();
  const regels=[];
  if(nu.length) regels.push(`<div class="ditkan"><span class="eyebrow">Dit kun je nu</span><ul>${nu.map(x=>`<li><b>${esc(LD[x.k].naam)}</b> <span class="zacht">${x.w}%</span></li>`).join('')}</ul></div>`);
  if(beter.length) regels.push(`<div class="ditkan"><span class="eyebrow">Flink vooruit</span><ul>${beter.slice(0,3).map(x=>`<li>${esc(LD[x.k].naam)} <span class="zacht">${x.v}% → ${x.w}%</span></li>`).join('')}</ul></div>`);
  regels.push(`<p class="klein zacht" style="margin:12px 0 0">${n<12?`Op weg naar Niveau ${n+1}: ${p}%`:`Niveau ${n}: ${p}%`}${g>0?` (deze week +${g}%)`:''} · ${od} oefendag${od===1?'':'en'}.</p>`);
  return `<div style="text-align:left;margin:16px 0">${regels.join('')}</div>`;
}

// ===== Instaptoets (plaatsing) en formatieve niveautoets =====
const VAST = it => { const l=LD[it.ld]; if(!l.antw) return 'mc'; return !l.opties||Math.random()<.65?'open':'mc' };

// Vaste regel: nooit twee keer dezelfde vraag in één toets of meting. Een begrip kan als kennisvraag én als begripsvraag
// (b-leerdoel, een niveau hoger) bestaan; dan trekt de toets bij een herhaling een andere vraag (hooguit 60 pogingen).
const itemSleutel = it => [it.vraag,it.tekst,it.sab&&it.sab.intro,it.vo&&it.vo.vraag].map(x=>String(x||'').replace(/<[^>]+>/g,' ')).join(' ').toLowerCase().replace(/[^a-zà-ÿ0-9]+/g,' ').trim();
function uniekItem(maak,gezien){ let it; for(let i=0;i<60;i++){ it=maak(); if(!gezien.has(itemSleutel(it))) break } gezien.add(itemSleutel(it)); return it }

const nivMax=()=>Math.max(...LDS.map(l=>l.niv));
const nivMin=()=>Math.min(...LDS.map(l=>l.niv));
// ---------- instaptoets: blokken van 6 (één per domein), trapsgewijs omhoog of omlaag ----------
function instapBlok(k){
  return DOMEINEN.map(d=>{ const l=toetsLds(k,d.id); const ld=l[Math.floor(Math.random()*l.length)]; const it=maakItem(ld.id,{trede:3,bron:'instap'}); if(!['open','mc'].includes(it.vorm)) return maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'instap'}); return it });
}
// Per vraag adaptief (trap): start op het niveau van de klas. Fout → volgende vraag één niveau lager.
// Twee keer achter elkaar goed op hetzelfde niveau → één niveau hoger. Zo komt de leerling uit op het
// niveau waar hij ongeveer 70% goed heeft. Domeinen wisselen elke vraag (T, P, C, B, R, V), 20 vragen (3 à 4 per domein).
// Plaatsing is voorzichtig: een niveau telt pas met minstens 3 vragen op dat niveau en 60% goed; een goed
// antwoord met "Gok" telt half (de gokkans bij meerkeuze is 25%). Bij twijfel het lagere niveau: omhoog gaat vanzelf.
const INSTAP_N = 20;
// open vraag waar het kan (geen gokkans); jonge leerlingen (tikken) en leerdoelen zonder open vorm: meerkeuze
function instapVorm(ld){ if(!ld.antw) return 'mc'; if(ld.opties&&typeof invoerStap==='function'&&invoerStap(ld)==='tik') return 'mc'; return 'open' }
function instapVraag(){
  const d=DOMEINEN[SES.log.length%DOMEINEN.length].id; let l=toetsLds(SES.k,d).filter(x=>!SES.gebruikt.includes(x.id)); if(!l.length) l=toetsLds(SES.k,d);
  const ld=l[Math.floor(Math.random()*l.length)]; SES.gebruikt.push(ld.id);
  const vorm=instapVorm(ld); SES.gezien=SES.gezien||new Set();
  const it=uniekItem(()=>{ let it=maakItem(ld.id,{trede:3,bron:'instap',vorm:vorm||undefined}); if(!['open','mc'].includes(it.vorm)) it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'instap'}); return it },SES.gezien);
  SES.blok=[it]; SES.bi=0;
}
function startInstap(){
  const k=Math.max(nivMin(),Math.min(STARTNIVEAU_KLAS[S.klas]||5,nivMax()));
  SES={soort:'instap',titel:'Instaptoets',k,startK:k,reeks:0,gebruikt:[],log:[],res:[],i:0,n:INSTAP_N,start:Date.now()};
  instapVraag(); volgendeItem();
}
const instapPunt = x => x.goed ? (x.zeker===false?.5:1) : 0;
function instapNiveau(log){
  const st={}; log.forEach(x=>{ st[x.niv]=st[x.niv]||[0,0]; st[x.niv][1]++; st[x.niv][0]+=instapPunt(x) });
  const ok=Object.keys(st).map(Number).filter(n=>st[n][1]>=3&&st[n][0]/st[n][1]>=.6);
  if(ok.length) return Math.max(...ok);
  // geen niveau met genoeg bewijs: het laagste niveau van de laatste 6 vragen (daar kwam de trap op uit)
  return Math.max(nivMin(),Math.min(...log.slice(-6).map(x=>x.niv)));
}
// Profiel per domein: op welk niveau zit de leerling in dit domein ongeveer? Hoogste niveau waarop dit domein
// een (zeker) goed antwoord had, maar nooit hoger dan het plaatsingsniveau; een fout op of onder het plaatsingsniveau
// zonder goed antwoord daarboven = één niveau lager. Met 3 à 4 vragen per domein is dit een indicatie, geen oordeel.
function instapProfiel(log,niv){
  const p={}; DOMEINEN.forEach(d=>{ const l=log.filter(x=>x.dom===d.id); if(!l.length){ p[d.id]=niv; return }
    const goedOp=l.filter(x=>x.goed&&x.zeker!==false).map(x=>x.niv); const foutOnder=l.filter(x=>!x.goed&&x.niv<=niv).map(x=>x.niv);
    let e=goedOp.length?Math.min(niv,Math.max(...goedOp)):niv-1;
    if(foutOnder.length&&!goedOp.some(g=>g>=Math.min(...foutOnder))) e=Math.min(e,Math.min(...foutOnder)-1);
    p[d.id]=Math.max(nivMin(),Math.min(niv,e)) });
  return p;
}
function instapAntwoord(res){
  const it=Q.it; SES.log.push({niv:it.niv,dom:it.dom,ld:it.ld,goed:res.goed,zeker:res.zeker}); SES.res.push(res.goed); SES.i++;
  if(res.goed){ SES.reeks++; if(SES.reeks>=2&&SES.k<nivMax()){ SES.k++; SES.reeks=0 } }
  else { SES.reeks=0; if(SES.k>nivMin()) SES.k--; }
  if(SES.log.length>=INSTAP_N) return instapKlaar(instapNiveau(SES.log));
  instapVraag(); volgendeItem();
}
function instapKlaar(niv){
  oefenActief=false;
  // goed beantwoorde leerdoelen hoeven niet met het uitgewerkte voorbeeld te beginnen
  SES.log.forEach(x=>{ const s=ldS(x.ld); if(x.goed&&s.tr===0) S.ld[x.ld]=Object.assign({},s,{b:Math.max(s.b,x.zeker===false?20:35),n:1,tr:x.zeker===false?2:3,l:Date.now(),u:Date.now()}) });
  const vorige=S.niv;
  S.niv=niv; S.max=Math.max(S.max||0,niv); S.rec=[]; S.recNiv=niv;
  S.plaatsing={niv,tijd:Date.now(),vragen:SES.log.length,goed:SES.log.filter(x=>x.goed).length,profiel:instapProfiel(SES.log,niv)};
  DOMEINEN.forEach(d=>werkDomBij(niv,d.id));
  const perNiv={}; SES.log.forEach(x=>{ perNiv[x.niv]=perNiv[x.niv]||[0,0]; perNiv[x.niv][1]++; if(x.goed) perNiv[x.niv][0]++ });
  const perDom={}; DOMEINEN.forEach(d=>{ const l=SES.log.filter(x=>x.dom===d.id); perDom[d.id]=l.length?Math.round(100*l.filter(x=>x.goed).length/l.length):'' });
  event({t:'toets',soort:'Instaptoets',niveau:niv,profiel:S.plaatsing.profiel,poging:1,totaal:Math.round(100*S.plaatsing.goed/S.plaatsing.vragen),perDomein:perDom,geslaagd:true,duurMin:Math.round((Date.now()-SES.start)/60000)});
  badgesBijwerken(); bewaar();
  const N=NIVEAUS[niv-1];
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Uitslag instaptoets</span><div class="nivbadge">${niv}</div>
   <h2 style="margin:6px 0">Je start op Niveau ${niv}</h2><p class="zacht">${esc(N.titel)} · ${esc(N.ref)}</p>
   <p>Je maakte ${S.plaatsing.vragen} opgaven en had er ${S.plaatsing.goed} goed. ${vorige&&vorige!==niv?`Je stond eerst op Niveau ${vorige}.`:''}</p>
   <div style="text-align:left;margin:16px auto;max-width:380px">${Object.keys(perNiv).sort().map(n=>`<div class="minirij"><span>Niveau ${n}</span>${balk(100*perNiv[n][0]/perNiv[n][1])}<b>${perNiv[n][0]}/${perNiv[n][1]}</b></div>`).join('')}</div>
   ${DOMEINEN.some(d=>S.plaatsing.profiel[d.id]<niv)?`<div class="kaart melden" style="text-align:left"><b>Extra aandacht:</b> in ${DOMEINEN.filter(d=>S.plaatsing.profiel[d.id]<niv).map(d=>`${d.naam} (rond Niveau ${S.plaatsing.profiel[d.id]})`).join(', ')} ging het nog wat lastiger. Daar krijg je in het begin vaker opgaven van een lager niveau om de basis stevig te maken.</div>`:''}
   <p>Vanaf nu oefen je op jouw niveau. Elk onderdeel begint met een uitgelegd voorbeeld, daarna doe je het steeds meer zelf. Staan alle zes domeinen op 80%, dan maak je de niveautoets en ga je naar het volgende niveau.</p>
   <div class="voet" style="justify-content:center"><button class="knop groot" onclick="go('home')">Naar mijn dashboard</button></div></div></div>`});
}

// ---------- niveautoets ----------
function toetsHerkDoms(n){ // domeinen die na een niet-gehaalde toets nog moeten
  const laatste=[...S.toetsen].reverse().find(t=>t.niveau===n&&t.soort==='Niveautoets'); if(!laatste||laatste.geslaagd) return null;
  return laatste.terug&&laatste.terug.length?laatste.terug:null;
}
SCHERMEN.toetsIntro=function(p){
  const n=p.niv, herk=toetsHerkDoms(n); const doms=herk||DOMEINEN.map(d=>d.id); const per=herk?8:6;
  return `<section class="foto paginakop" style="${foto('toets')};border-radius:0;min-height:240px"><div class="wrap" style="width:100%;padding-bottom:0"><button class="terug" onclick="go('home')">← Dashboard</button><span class="eyebrow" style="color:var(--acc);display:block;margin-top:10px">Niveautoets</span><h1>${herk?'Herkansing ':''}Niveau ${n}</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>${herk?`Je maakt alleen opgaven uit de domeinen die de vorige keer onder 80% bleven: <b>${doms.map(d=>DOM[d].naam).join(', ')}</b>.`:'Een gemengde toets over alle zes domeinen: democratie, rechtsstaat, waarden, samenleven, meedoen en geld, en nieuws en media.'}</p>
   <ul class="lijst"><li>${doms.length*per} opgaven. Je krijgt pas na de toets te zien wat goed en fout was.</li><li>Gehaald als je per domein minstens 80% goed hebt. Zit je in een domein net onder die grens, dan krijg je daar 4 extra vragen. Met 70% van alle vragen in dat domein goed haal je het dan alsnog.${n<nivMax()?` Dan ga je door naar Niveau ${n+1}.`:''}</li><li>Lees rustig. Bij leesvragen mag je de tekst zo vaak teruglezen als je wilt.</li></ul>
   <div class="voet"><button class="knop groot" onclick="startToets(${n})">Start de toets</button></div></div></div>`;
};
function startToets(n){
  const herk=toetsHerkDoms(n); const doms=herk||DOMEINEN.map(d=>d.id); const per=herk?8:6; const items=[]; const gezien=new Set();
  doms.forEach(d=>{ const lds=shuffle(toetsLds(n,d)); for(let i=0;i<per;i++){ const ld=lds[i%lds.length]; items.push(uniekItem(()=>{ let it=maakItem(ld.id,{trede:3,bron:'toets'}); if(it.vorm==='volgorde'||it.vorm==='v3') it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'toets'}); return it },gezien)) } });
  // minstens 3 toetsopgaven in de stijl van de doorstroomtoets (als het niveau ze heeft)
  const ctxLds=shuffle(LDS.filter(l=>l.niv===n&&l.ctx&&doms.includes(l.dom)));
  for(const ld of ctxLds){ if(items.filter(x=>LD[x.ld].ctx).length>=3) break; if(items.some(x=>x.ld===ld.id)) continue; const j=items.findIndex(x=>x.dom===ld.dom&&!LD[x.ld].ctx); if(j>=0){ items[j]=uniekItem(()=>{ let it=maakItem(ld.id,{trede:3,bron:'toets'}); if(!['open','mc'].includes(it.vorm)) it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'toets'}); return it },gezien) } }
  if(!items.some(x=>x.vorm==='sab')){ const kan=items.map((x,i)=>i).filter(i=>LD[items[i].ld].sab); if(kan.length){ const i=kan[Math.floor(Math.random()*kan.length)]; items[i]=uniekItem(()=>maakItem(items[i].ld,{trede:3,vorm:'sab',bron:'toets'}),gezien) } }
  SES={soort:'toets',titel:'Niveautoets Niveau '+n,niv:n,herk,gezien,items:shuffle(items),antw:[],res:[],i:0,n:items.length,start:Date.now()};
  volgendeItem();
}
// Slaagregel met doortoetsen. Met 6 vragen per domein en 80% in álle domeinen zakte een leerling die 85% echt
// beheerst in ongeveer 2 van de 3 keer, puur door toeval. Nu: per domein 80% of meer = gehaald; tussen 60% en 80%
// (bij 6 vragen: 4 goed) = twijfel, dan 4 extra vragen in dat domein en gehaald bij 70% over alle vragen van dat domein.
// Kans om te slagen (alle 4 domeinen): echte beheersing 70% ≈ 16%, 85% ≈ 76%, 90% ≈ 92% (was 36% en 62%).
const TOETS_EXTRA = 4, TOETS_TWIJFEL = .6, TOETS_NA_EXTRA = .7;
function toetsDomeinUitslag(d){
  const l=SES.antw.filter(a=>a.it.dom===d); const g=l.filter(a=>a.res.goed).length; const p=g/Math.max(1,l.length);
  const verlengd=(SES.verlengd||[]).includes(d);
  return {n:l.length,g,p,verlengd,gehaald: verlengd ? p>=TOETS_NA_EXTRA-1e-9 : p>=DREMPEL/100-1e-9, twijfel:!verlengd&&p<DREMPEL/100-1e-9&&p>=TOETS_TWIJFEL-1e-9};
}
function toetsVerlengen(){
  const doms=SES.herk||DOMEINEN.map(d=>d.id); if(SES.verlengd) return false;
  const twijfel=doms.filter(d=>toetsDomeinUitslag(d).twijfel); SES.verlengd=twijfel; if(!twijfel.length) return false;
  const extra=[]; twijfel.forEach(d=>{ const gehad=SES.antw.filter(a=>a.it.dom===d).map(a=>a.it.ld); const lds=shuffle(toetsLds(SES.niv,d)).sort((a,b)=>gehad.filter(x=>x===a.id).length-gehad.filter(x=>x===b.id).length);
    const gezien=SES.gezien||new Set(SES.items.map(itemSleutel));
    for(let i=0;i<TOETS_EXTRA;i++){ const ld=lds[i%lds.length]; extra.push(uniekItem(()=>{ let it=maakItem(ld.id,{trede:3,bron:'toets'}); if(!['open','mc','sab','tabel'].includes(it.vorm)) it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'toets'}); return it },gezien)) } });
  SES.items=SES.items.concat(shuffle(extra)); SES.n=SES.items.length;
  melding(`Bijna! In ${twijfel.map(d=>DOM[d].naam).join(' en ')} zit je net onder de grens. Je krijgt nog ${extra.length} vragen om het zeker te weten.`,6000);
  return true;
}
function eindeToets(){
  if(toetsVerlengen()) return _volgendeItem();
  oefenActief=false; const n=SES.niv; const per={}; const doms=SES.herk||DOMEINEN.map(d=>d.id);
  const uit={}; doms.forEach(d=>{ uit[d]=toetsDomeinUitslag(d); per[d]=Math.round(100*uit[d].p) });
  const totaal=Math.round(100*SES.antw.filter(a=>a.res.goed).length/SES.antw.length);
  const terug=doms.filter(d=>!uit[d].gehaald); const geslaagd=!terug.length;
  const poging=S.toetsen.filter(t=>t.niveau===n&&t.soort==='Niveautoets').length+1;
  const t={eid:eid(),tijd:Date.now(),soort:'Niveautoets',niveau:n,poging,totaal,perDomein:per,verlengd:SES.verlengd||[],geslaagd,terug:geslaagd?[]:(terug.length?terug:doms),duurMin:Math.round((Date.now()-SES.start)/60000)};
  S.toetsen=S.toetsen.concat([t]);
  // foute toetsvragen gaan de foutenbank in; ook de leerdoelen worden bijgewerkt
  SES.antw.forEach(a=>verwerkStil(a.it,a.res));
  if(geslaagd){
    S.diplomas[n]={tijd:Date.now(),score:totaal,poging};
    doms.forEach(d=>{ const k=domKey(n,d); S.dom[k]=Object.assign({},S.dom[k]||{},{herk:false,st:'beheerst',u:Date.now()}) });
    if(S.niv===n&&n<nivMax()){ S.niv=n+1; S.max=Math.max(S.max||0,n+1); S.rec=[]; S.recNiv=n+1 }
  } else {
    t.terug.forEach(d=>{ ldsVan(n,d).forEach(l=>{ const x=ldS(l.id); if(x.b>75) S.ld[l.id]=Object.assign({},x,{b:75,u:Date.now()}) }); const k=domKey(n,d); S.dom[k]=Object.assign({},S.dom[k]||{},{herk:true,u:Date.now()}); werkDomBij(n,d) });
  }
  event(Object.assign({t:'toets'},t));
  badgesBijwerken(); bewaar();
  SES.uitslag=t; toonToetsUitslag();
}
function verwerkStil(it,res){ // toetsvraag: beheersing en foutenbank bijwerken zonder feedbackscherm
  const x=Object.assign({},ldS(it.ld)); x.b=rondaf(x.b+(res.goed?.15:.25)*((res.goed?100:0)-x.b),1); x.n++; x.u=Date.now(); if(x.tr===0) x.tr=res.goed?3:1; S.ld[it.ld]=x;
  if(!res.goed){ foutenbank(it,res); event({t:'fout',niveau:it.niv,domein:it.dom,leerdoel:it.ld,opgave:it.key,type:'Toets: '+(TREDE_LABEL[it.vorm]||it.vorm),trede:3,gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,misc:misTag(res.fb,res.mis)}) }
  S.aantal=(S.aantal||0)+1; if(res.goed) S.goed=(S.goed||0)+1;
}
function toonToetsUitslag(){
  const t=SES.uitslag, n=t.niveau; const fout=SES.antw.filter(a=>!a.res.goed).length;
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Niveautoets Niveau ${n}</span>
   <div class="cijfer ${t.geslaagd?'vold':''}">${t.totaal}%</div>
   <h2>${t.geslaagd?(n<nivMax()?`Gehaald! Je gaat door naar Niveau ${n+1}.`:'Gehaald! Je hebt het hoogste niveau van de app gehaald (4F-niveau).'):'Nog niet gehaald'}</h2>
   <div style="text-align:left;margin:16px auto;max-width:420px">${Object.keys(t.perDomein).map(d=>`<div class="minirij"><span>${DOM[d].kort}</span>${balk(t.perDomein[d],DOM[d].k)}<b>${t.perDomein[d]}%</b></div>`).join('')}</div>
   ${(t.verlengd||[]).length?`<p class="zacht klein">Extra vragen gehad in ${t.verlengd.map(d=>DOM[d].naam).join(', ')}. Daar telde 70% over alle vragen van dat domein.</p>`:''}
   ${t.geslaagd?'':`<p>Je gaat terug naar <b>${t.terug.map(d=>DOM[d].naam).join(', ')}</b>. Staat dat weer op 80%, dan maak je een herkansing met alleen die domeinen.</p>`}
   ${fout?`<p>Je had ${fout} vragen fout. Bekijk ze nu: per vraag zie je de uitwerking en kies je zelf wat er misging.</p>`:''}
   <div class="voet" style="justify-content:center">${fout?`<button class="knop" onclick="SES.ri=0;toonReview()">Bekijk je fouten</button>`:`<button class="knop" onclick="go('home')">Naar dashboard</button>`}</div></div></div>`});
}
// na de toets: per foute vraag de uitwerking, zelf het fouttype kiezen, daarna 2 spiegelopgaven uit het zwakste onderdeel
function toonReview(){
  const fout=SES.antw.filter(a=>!a.res.goed); const a=fout[SES.ri]; if(!a) return naReview();
  const it=a.it; const d=DOM[it.dom];
  go('uitslag',{html:`<div class="wrap" id="qz"><div class="top"><h1>Fout ${SES.ri+1} van ${fout.length}</h1></div><div class="kaart" style="--k:${d.k}">
   <span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · ${esc(LD[it.ld].naam)}</span>
   ${it.tekst?`<details><summary>Bekijk de tekst</summary><div class="leestekst">${it.tekst}</div></details>`:''}<div class="vraag">${it.vorm==='sab'?it.sab.intro:it.vorm==='koppel'?it.kvraag:it.vorm==='tik'?it.tik.vraag:it.vorm==='volgorde'?it.vvraag:it.vraag}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}
   <div class="fb fout"><p>Jouw antwoord: <b>${esc(a.res.gegeven)}</b>${a.res.zeker===true?' (zeker)':a.res.zeker===false?' (gok)':''}</p>${a.res.juist?`<p>Goed antwoord: <b>${esc(a.res.juist)}</b></p>`:''}${a.res.fb?`<p>${a.res.fb}</p>`:''}</div>
   <div class="anders"><span class="eyebrow" style="color:var(--knop)">Uitwerking (kijkwijzer)</span>${uitwerkingHtml(it)||andersHtml(it)}</div>
   <label class="label">Wat ging er mis? Kies zelf.</label><div class="segment breed">${['Niet geweten','Begrippen door elkaar','Niet goed gelezen','Te snel gewerkt'].map(f=>`<button onclick="kiesFouttype('${f}')">${f}</button>`).join('')}</div></div></div>`});
}
function kiesFouttype(f){
  const fout=SES.antw.filter(a=>!a.res.goed); const a=fout[SES.ri]; a.fouttype=f;
  event({t:'fout',eid:a.it.key+'-ft',niveau:a.it.niv,domein:a.it.dom,leerdoel:a.it.ld,opgave:a.it.key,type:'Fouttypering na toets',trede:3,gegeven:a.res.gegeven,juist:a.res.juist,zeker:a.res.zeker,fouttype:f});
  SES.ri++; toonReview();
}
function naReview(){
  // zwakste onderdeel: domein met laagste toetsscore, daarbinnen leerdoel met laagste beheersing
  const t=SES.uitslag; const d=Object.keys(t.perDomein).sort((a,b)=>t.perDomein[a]-t.perDomein[b])[0];
  const ld=ldsVan(t.niveau,d).sort((a,b)=>ldS(a.id).b-ldS(b.id).b)[0];
  const ctx={modus:'ld',ld:ld.id,niv:t.niveau};
  SES={soort:'oefen',ctx,titel:'Gericht oefenen: '+ld.naam,n:2,i:0,res:[],recent:[],start:{b:DOMEINEN.map(x=>domB(t.niveau,x.id))}};
  melding('Nu 2 gerichte opgaven uit je zwakste onderdeel.');
  toonItem(maakItem(ld.id,{trede:3,vorm:LD[ld.id].antw?'open':'mc',bron:'oefen'}));
}
// toets: na de laatste vraag naar de uitslag
const _volgendeItem=volgendeItem;
volgendeItem=function(){ if(SES&&SES.soort==='toets'&&SES.i>=SES.n) return eindeToets(); return _volgendeItem() };

// ===== Begrippenflits: ronde van 2 minuten (begrippen van burgerschap: snel en foutloos) =====
// Wie de begrippen vlot kent, begrijpt het nieuws en de uitleg in de klas beter.
// De flits gebruikt korte leerdoelen (vlag flits:true) van het eigen niveau en de twee niveaus eronder.
const FIT_TIJD = 120;
let FIT=null;
function flitsLeerdoelen(niv){ const l=LDS.filter(x=>x.flits&&x.opties&&x.niv<=niv&&x.niv>=niv-2); return l.length?l:LDS.filter(x=>x.flits&&x.opties&&x.niv<=Math.max(niv,3)) }
function startFit(){
  const niv=Math.max(1,S.niv||1);
  FIT={lds:flitsLeerdoelen(niv),start:Date.now(),goed:0,fout:[],n:0,it:null}; oefenActief=true;
  go('fit'); fitVolgende(); FIT.tik=setInterval(fitTik,250);
}
function fitVolgende(){
  const ld=FIT.lds[Math.floor(Math.random()*FIT.lds.length)]; let it; try{ it=maakItem(ld.id,{trede:3,vorm:'mc',bron:'flits'}) }catch(e){ return fitVolgende() }
  FIT.it=it; $('#fitSom').innerHTML=it.vraag;
  $('#fitOpties').innerHTML=it.opties.map((o,i)=>`<button class="optie" onclick="fitAntw(${i})"><span class="l">${'ABCD'[i]}</span><span>${o.t}</span></button>`).join('');
}
function fitTik(){ const over=Math.max(0,FIT_TIJD-(Date.now()-FIT.start)/1000); const b=$('#fitBalk'); if(!b){ clearInterval(FIT.tik); return } b.style.width=(100*over/FIT_TIJD)+'%'; $('#fitTijd').textContent=Math.ceil(over)+' s'; if(over<=0) fitKlaar() }
function fitAntw(i){
  const it=FIT.it; if(!it) return; FIT.n++; laatsteTik=Date.now(); const o=it.opties[i]; const ok=o.goed; const juist=it.opties.find(x=>x.goed).t;
  if(ok) FIT.goed++; else FIT.fout.push({vraag:zonderHtml(it.vraag),juist:zonderHtml(juist),type:LD[it.ld].naam});
  const f=$('#fitFb'); f.className='fitfb '+(ok?'g':'f'); f.innerHTML=ok?'Goed!':`Net niet: <b>${juist}</b>`;
  $('#fitScore').textContent=FIT.goed; fitVolgende();
}
function fitKlaar(){
  clearInterval(FIT.tik); oefenActief=false;
  const f=S.fit||{best:0,keer:0,hist:[]}; const nieuwRecord=FIT.goed>f.best;
  S.fit={best:Math.max(f.best,FIT.goed),keer:(f.keer||0)+1,hist:(f.hist||[]).concat([{t:Date.now(),g:FIT.goed,n:FIT.n}]).slice(-30),u:Date.now()};
  bewaar();
  const pct=FIT.n?Math.round(100*FIT.goed/FIT.n):0; const types={}; FIT.fout.forEach(x=>types[x.type]=(types[x.type]||0)+1);
  $('#app').innerHTML=`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Begrippenflits</span>
    <div class="nivbadge">${FIT.goed}</div><h2 style="margin:6px 0">${nieuwRecord?'Nieuw record!':'goed in 2 minuten'}</h2>
    <p class="zacht">${FIT.n} geprobeerd · ${pct}% goed · jouw record: ${S.fit.best}</p>
    ${FIT.fout.length?`<div style="text-align:left;max-width:460px;margin:14px auto"><b>Kijk hier nog even naar:</b><ul class="lijst">${FIT.fout.slice(0,8).map(x=>`<li>${esc(x.vraag)} <b>${esc(x.juist)}</b></li>`).join('')}</ul>${Object.keys(types).length?`<p class="klein zacht">Meeste fouten bij: ${esc(Object.entries(types).sort((a,b)=>b[1]-a[1])[0][0])}</p>`:''}</div>`:'<p>Geen enkele fout. Knap!</p>'}
    <p class="klein">Tip: doe de Begrippenflits aan het begin van de les. Wie de begrippen kent, begrijpt het nieuws beter.</p>
    <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('home')">Naar dashboard</button><button class="knop" onclick="startFit()">Nog een ronde</button></div></div></div>`;
}
SCHERMEN.fit=()=>`<div class="wrap smal" id="fitScherm"><div class="top"><button class="terug" onclick="clearInterval(FIT&&FIT.tik);go('home')">← Stoppen</button><h1>Begrippenflits</h1><span class="chip">Goed: <b id="fitScore">0</b></span><span class="chip" id="fitTijd">120 s</span></div>
  <div class="fitbalk"><i id="fitBalk"></i></div>
  <div class="kaart mid fitkaart"><div class="fitsom fitvraag" id="fitSom"></div>
  <div class="opties" id="fitOpties"></div>
  <div id="fitFb" class="fitfb"></div></div>
  <p class="klein zacht mid">Kies zo snel mogelijk het goede antwoord. Een fout kost geen punten, maar je ziet hem wel terug aan het eind.</p></div>`;

// ===== Denkfouten: elke fout krijgt een categorie (over leerdoelen heen) =====
// Een vraag kan de categorie zelf meegeven (derde deel van een foute keuze: 'fout § uitleg § machten').
// Anders wordt de feedbacktekst herkend. De docent ziet per klas welke denkfouten het vaakst voorkomen, met een tip
// voor een korte instructie aan de instructietafel.
const MISCONCEPTIES = [
  {id:'machten',naam:'Machten verwisseld (wetten maken, uitvoeren, rechtspreken)',re:/rechter|politie|regering|kamer|minister|advocaat|openbaar ministerie|\bom\b|wetten? maakt|machten/,
   tip:'Teken de trias politica op het bord en laat leerlingen bij elk ambt (Kamerlid, minister, rechter, agent, officier van justitie) aanwijzen bij welke macht het hoort en wat het wel en niet mag.'},
  {id:'lagen',naam:'Bestuurslagen verwisseld (gemeente, provincie, waterschap, Rijk, EU)',re:/gemeente|provincie|waterschap|burgemeester|commissaris|europe|\beu\b|lidsta/,
   tip:'Maak een kaart van de bestuurslagen van klein naar groot. Laat leerlingen voorbeelden uit hun eigen omgeving (speeltuin, dijk, snelweg, paspoort) bij de juiste laag plakken.'},
  {id:'meerderheid',naam:'Democratie gezien als: de meerderheid beslist alles',re:/meerderheid|minderheid|meeste stemmen|helft|zin krijgt/,
   tip:'Bespreek een voorbeeld waarin de meerderheid iets wil wat een minderheid raakt. Laat zien dat grondrechten en de rechter ook de minderheid beschermen.'},
  {id:'vrijheid',naam:'Vrijheid zonder grenzen of zonder afweging',re:/vrijheid|afweg|botsen|grens|eigen rechter/,
   tip:'Werk met een dilemma: twee rechten botsen. Laat leerlingen per recht een argument geven en daarna samen afwegen wat zwaarder weegt, en waarom.'},
  {id:'mening',naam:'Feit en mening verward',re:/feit|mening|controleren|waar|nepnieuws|vooroordeel/,
   tip:'Vraag bij elke bewering: kun je dit nakijken? Zo ja, hoe? Laat leerlingen een bewering herschrijven van mening naar feit en andersom.'},
  {id:'online',naam:'Online risico of werking van algoritmes onderschat',re:/online|internet|adres|wachtwoord|algoritme|account|deepfake|bot\b|filter/,
   tip:'Laat leerlingen hun eigen tijdlijn bekijken en bespreken waarom ze juist deze berichten zien. Oefen de stappen: stoppen, nadenken, een volwassene vertellen.'},
  {id:'geld',naam:'Geld, lenen en schulden',re:/geld|lenen|schuld|rente|sparen|betalen|tekort|uitgaven|inkomsten/,
   tip:'Reken samen een maandbudget door met inkomsten en uitgaven. Laat zien hoe achteraf betalen en kleine aankopen in games optellen.'},
  {id:'groep',naam:'Wij-zij-denken, vooroordelen en uitsluiting',re:/discrimin|vooroordeel|groepsdruk|uitlach|meedoen|evenveel waard/,
   tip:'Laat leerlingen een vooroordeel ombuigen naar een vraag ("Klopt dit voor iedereen?") en bespreek wat ze kunnen doen als ze uitsluiting zien.'},
  {id:'begrip',naam:'Begrippen verwisseld',re:/betekent|heet|is iets anders|omgedraaid|dat is een|begrip/,
   tip:'Zet de verwarde begrippen naast elkaar in een tabel met een kenmerk en een voorbeeld. Laat leerlingen zelf een voorbeeld bij elk begrip bedenken.'},
];
function misTag(fb,tag){
  if(tag){ const m=MISCONCEPTIES.find(x=>x.id===tag); if(m) return m.naam }
  const t=String(fb||'').replace(/<[^>]+>/g,' ').toLowerCase(); if(!t.trim()) return '';
  const m=MISCONCEPTIES.find(x=>x.re.test(t)); return m?m.naam:'Overige denkfout';
}
const misTip = naam => (MISCONCEPTIES.find(m=>m.naam===naam||ontsmet(m.naam)===naam)||{}).tip||'';

// Op Niveau · voorleesstem Aoede (Google Chirp 3 HD). Zelfde bestand in alle vakken: bij een wijziging overal bijwerken.
// De app stuurt alleen de tekst van een zin en de taal naar de server van Op Niveau (functie "stem"), nooit iets over het kind.
// De server neemt elke zin één keer op en geeft een vast geluidsbestand terug. Lukt dat niet (geen internet, dagrem vol, oude browser),
// dan leest de app die zin voor met de stem van het apparaat, zoals vroeger.
const AOEDE = { url: 'https://pgdnappzbdlukhtjpkhk.supabase.co/functions/v1/stem', uit: false, vol: false, urls: new Map(), el: null, beurt: 0, klaar: null, bezig: false };
function aoedeOntgrendel() {   // iPhone/iPad: geluid mag pas na een tik; tijdens de tik het audio-element even stil laten spelen
  try { if (AOEDE.el || typeof Audio === 'undefined') return; const a = new Audio(); AOEDE.el = a;
    a.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA'; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { }
}
function aoedeUrl(t, taal) {
  t = String(t).replace(/\s+/g, ' ').trim(); const k = taal + '|' + t;
  if (AOEDE.urls.has(k)) return AOEDE.urls.get(k);
  if (AOEDE.uit || AOEDE.vol || !t || t.length > 300 || !/[A-Za-zÀ-ÿ0-9]/.test(t) || typeof fetch !== 'function') return Promise.resolve(null);
  const p = new Promise(ok => {
    const stop = typeof AbortController === 'function' ? new AbortController() : null; const tijd = setTimeout(() => { try { stop && stop.abort(); } catch (e) { } AOEDE.urls.delete(k); ok(null); }, 12000);
    fetch(AOEDE.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ t, taal }), signal: stop ? stop.signal : undefined })
      .then(r => r.json()).then(j => { clearTimeout(tijd); if (j && j.ok && j.url) return ok(j.url); if (j && j.fout === 'vol') AOEDE.vol = true; AOEDE.urls.delete(k); ok(null); })
      .catch(() => { clearTimeout(tijd); AOEDE.urls.delete(k); ok(null); });
  });
  AOEDE.urls.set(k, p); return p;
}
function aoedeSpeel(url, tempo) {
  return new Promise(klaar => {
    let af = false; const k = x => { if (af) return; af = true; AOEDE.klaar = null; klaar(x); }; AOEDE.klaar = k;
    try { const a = AOEDE.el || (AOEDE.el = new Audio()); a.onended = () => k(true); a.onerror = () => k(false); a.src = url;
      try { a.preservesPitch = true; a.defaultPlaybackRate = tempo; a.playbackRate = tempo; } catch (e) { }
      const p = a.play(); if (p && p.catch) p.catch(() => k(false)); } catch (e) { k(false); }
  });
}
function aoedeApparaat(z, taal, tempo, stem) {   // één zin met de stem van het apparaat, wacht tot hij klaar is
  return new Promise(klaar => {
    if (typeof speechSynthesis === 'undefined') return klaar(false);
    let af = false; const k = x => { if (af) return; af = true; clearTimeout(t); AOEDE.klaar = null; klaar(x); }; AOEDE.klaar = k;
    const t = setTimeout(() => k(true), 4000 + z.length * 150);
    try { const u = new SpeechSynthesisUtterance(z); u.lang = stem ? stem.lang : (taal === 'en' ? 'en-GB' : 'nl-NL'); if (stem) u.voice = stem; u.rate = tempo; u.pitch = 1;
      u.onend = () => k(true); u.onerror = () => k(false); speechSynthesis.speak(u); } catch (e) { k(false); }
  });
}
// ----- meeloopbalk: loopt mee met de stem, zodat je ziet hoe ver het voorlezen is (Sander 10-12, zoals bij Engels) -----
// Staat er een .luisterbalk op het scherm, dan loopt die mee; anders verschijnt bovenaan het scherm een dun balkje.
// Voortgang = voorgelezen tekens / alle tekens; binnen een zin met de opname (currentTime/duration) of een schatting.
const ABALK = { aan: false, tot: 1, klaar: 0, zin: 0, frac: 0, start: 0, duur: 1, audio: false, raf: 0 };
function aoedeBalkEls() {
  if (typeof document === 'undefined' || !document.body) return [];
  let els = Array.from(document.querySelectorAll('.luisterbalk'));
  if (!els.length) { const b = document.createElement('div'); b.className = 'luisterbalk vast'; b.setAttribute('role', 'progressbar'); b.setAttribute('aria-label', 'Voorlezen');
    b.setAttribute('aria-valuemin', '0'); b.setAttribute('aria-valuemax', '100'); b.appendChild(document.createElement('span')); document.body.appendChild(b); els = [b]; }
  return els;
}
function aoedeBalkZet(p) { const w = Math.max(0, Math.min(1, p)); aoedeBalkEls().forEach(b => { b.classList.toggle('aan', ABALK.aan); const s = b.firstElementChild; if (s) s.style.width = (w * 100).toFixed(1) + '%'; b.setAttribute('aria-valuenow', String(Math.round(w * 100))); }); }
function aoedeBalkTik() {
  try { cancelAnimationFrame(ABALK.raf); } catch (e) { } if (!ABALK.aan) return;
  let f = ABALK.frac; const a = AOEDE.el;
  if (ABALK.audio && a && a.duration > 0 && isFinite(a.duration)) f = Math.min(1, a.currentTime / a.duration);
  else if (!ABALK.audio && ABALK.start) f = Math.min(.97, (Date.now() - ABALK.start) / ABALK.duur);
  ABALK.frac = f; aoedeBalkZet((ABALK.klaar + ABALK.zin * f) / ABALK.tot);
  try { ABALK.raf = requestAnimationFrame(aoedeBalkTik); } catch (e) { }
}
function aoedeBalkStart(tot) { Object.assign(ABALK, { aan: true, tot: Math.max(1, tot), klaar: 0, zin: 0, frac: 0, start: 0, audio: false }); aoedeBalkZet(0); aoedeBalkTik(); }
function aoedeBalkZin(len, audio, tempo) { Object.assign(ABALK, { zin: len, frac: 0, audio: !!audio, start: audio ? 0 : Date.now(), duur: Math.max(600, len * 75 / (tempo || 1)) }); }
function aoedeBalkZinKlaar() { ABALK.klaar += ABALK.zin; Object.assign(ABALK, { zin: 0, frac: 0, start: 0 }); }
function aoedeBalkStop(af) { try { cancelAnimationFrame(ABALK.raf); } catch (e) { } if (!ABALK.aan) return; if (af) aoedeBalkZet(1); ABALK.aan = false; setTimeout(() => { if (!ABALK.aan) aoedeBalkZet(af ? 1 : 0); }, af ? 600 : 0); }
const aoedeZinnen = t => String(t).replace(/([.!?])\s+/g, '$1\n').split('\n').map(z => z.trim()).filter(Boolean);
function aoedeStop() { AOEDE.beurt++; AOEDE.bezig = false; aoedeBalkStop(false); try { if (AOEDE.el) AOEDE.el.pause(); } catch (e) { } try { if (AOEDE.klaar) AOEDE.klaar(false); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } }
// stukken: [{taal:'nl'|'en', t:'tekst'}]. o.tempo: tempo voor de apparaatstem; o.aoedeTempo: afspeeltempo van de opname; o.stem(taal): stem van het apparaat
async function aoedeLees(stukken, o = {}) {
  aoedeStop(); aoedeOntgrendel(); const beurt = AOEDE.beurt; AOEDE.bezig = true;
  const rij = []; stukken.forEach(x => aoedeZinnen(x.t).forEach(z => rij.push({ z, taal: x.taal || 'nl' })));
  rij.slice(0, 3).forEach(x => aoedeUrl(x.z, x.taal));   // alvast ophalen
  aoedeBalkStart(rij.reduce((n, x) => n + x.z.length, 0));
  for (let i = 0; i < rij.length; i++) {
    if (beurt !== AOEDE.beurt) return;
    if (rij[i + 3]) aoedeUrl(rij[i + 3].z, rij[i + 3].taal);
    const { z, taal } = rij[i]; let url = await aoedeUrl(z, taal);
    if (!url && !AOEDE.vol && beurt === AOEDE.beurt) url = await aoedeUrl(z, taal);   // een nieuwe zin opnemen duurt soms even: nog één keer proberen
    if (beurt !== AOEDE.beurt) return;
    aoedeBalkZin(z.length, !!url);
    if (url && await aoedeSpeel(url, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; }
    if (url && beurt === AOEDE.beurt && await aoedeSpeel(url, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; }   // afspelen geweigerd (bijv. nog geen tik gehad): nog één keer
    if (beurt !== AOEDE.beurt) return;
    aoedeBalkZin(z.length, false, o.tempo || 1);
    await aoedeApparaat(z, taal, o.tempo || 1, o.stem ? o.stem(taal) : null);
    aoedeBalkZinKlaar();
  }
  if (beurt === AOEDE.beurt) { AOEDE.bezig = false; aoedeBalkStop(true); }
}
// iPhone/iPad: geluid mag pas na een tik. Ontgrendel het audio-element bij de eerste tik op de pagina,
// zodat ook het vanzelf voorlezen bij de volgende vraag met Aoede gaat (en niet met de stem van het apparaat).
try { if (typeof document !== 'undefined') ['pointerdown', 'touchend', 'keydown'].forEach(e => document.addEventListener(e, aoedeOntgrendel, { capture: true, passive: true })); } catch (e) { }

// ===== Steun: voorlezen en een woordenlijst met burgerschapsbegrippen =====
// Voorlezen (stem Aoede via de server van Op Niveau, of de Nederlandse stem van het apparaat) helpt leerlingen met dyslexie en NT2-leerlingen.
// Begrippen (gemeenteraad, rechtsstaat, ...) zijn in de feedback aan te tikken voor een korte uitleg. Niet in de vraag zelf:
// veel leerdoelen vragen juist naar de betekenis van een begrip, dan zou de uitleg het antwoord verraden.
const WOORDEN = {
  'democratie':'Een bestuursvorm waarin de inwoners meebeslissen, vooral door te stemmen.',
  'rechtsstaat':'Een land waar de overheid zich ook aan de wet moet houden en waar rechters onafhankelijk zijn.',
  'grondwet':'De belangrijkste wet van Nederland, met onder andere de grondrechten.',
  'grondrecht':'Een recht uit de Grondwet, zoals vrijheid van meningsuiting of gelijke behandeling.',
  'gemeenteraad':'De gekozen vertegenwoordigers van de inwoners van een gemeente. De raad beslist en controleert het college.',
  'wethouder':'Een bestuurder van de gemeente, met een eigen onderwerp zoals onderwijs of verkeer.',
  'burgemeester':'De voorzitter van de gemeenteraad en van het college. Hij of zij zorgt onder meer voor de openbare orde.',
  'provincie':'De bestuurslaag tussen gemeente en Rijk. Nederland heeft 12 provincies.',
  'waterschap':'Het bestuur dat zorgt voor dijken, het waterpeil en schoon water.',
  'tweede kamer':'Het deel van het parlement met 150 gekozen leden. Controleert de regering en maakt wetten mee.',
  'eerste kamer':'Het deel van het parlement met 75 leden. Kan een wet aannemen of verwerpen.',
  'kabinet':'De ministers en staatssecretarissen samen.',
  'coalitie':'De partijen die samen de regering (of het college) steunen.',
  'oppositie':'De partijen die niet in de coalitie zitten.',
  'trias politica':'De machtenscheiding: wetgevende, uitvoerende en rechtsprekende macht.',
  'officier van justitie':'Werkt bij het Openbaar Ministerie en beslist of een verdachte voor de rechter komt.',
  'vooroordeel':'Een oordeel over een groep mensen zonder dat je ze kent.',
  'discriminatie':'Iemand anders behandelen om iets wat er niet toe doet, zoals afkomst of geloof. Dat is verboden.',
  'solidariteit':'Opkomen en zorgen voor anderen, ook als je ze niet kent.',
  'gelijkwaardigheid':'Iedereen is evenveel waard.',
  'dilemma':'Een keuze tussen twee dingen die allebei belangrijk zijn.',
  'levensbeschouwing':'Hoe je naar het leven kijkt, met of zonder geloof in een god.',
  'integratie':'Meedoen in de samenleving: taal, school, werk en contact.',
  'asielzoeker':'Iemand die in een ander land bescherming vraagt.',
  'verzorgingsstaat':'Een land waar de overheid een vangnet biedt bij ziekte, werkloosheid en ouderdom.',
  'algoritme':'Een rekenregel van een app die kiest wat jij te zien krijgt.',
  'filterbubbel':'Je ziet online vooral berichten die passen bij wat je al vindt.',
  'desinformatie':'Onjuiste informatie die met opzet wordt verspreid.',
  'petitie':'Een verzoek aan de overheid, ondertekend door veel mensen.',
  'pressiegroep':'Een organisatie die politici probeert te overtuigen.',
};
const WOORD_RE = new RegExp('\\b('+Object.keys(WOORDEN).sort((a,b)=>b.length-a.length).map(w=>w.replace(/ /g,'\\s')).join('|')+')\\b','i');
function woordenMarkeren(root){
  if(!root) return; const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&!n.parentElement.closest('button,abbr,.term,svg,input,select,textarea,script')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
  const gehad=new Set();
  nodes.forEach(n=>{ const m=n.nodeValue.match(WOORD_RE); if(!m) return; const k=m[1].toLowerCase().replace(/\s+/g,' '); if(gehad.has(k)||!WOORDEN[k]) return; gehad.add(k);
    const r=document.createRange(); r.setStart(n,m.index); r.setEnd(n,m.index+m[1].length);
    const s=document.createElement('button'); s.type='button'; s.className='term'; s.textContent=m[1]; s.title=WOORDEN[k]; s.onclick=e=>{ e.preventDefault(); toonWoord(k) }; r.deleteContents(); r.insertNode(s) });
}
function toonWoord(k){ melding(`<b>${esc(k)}</b>: ${esc(WOORDEN[k])}`) }
// voorlezen: met de stem Aoede (Google, via de stemserver van Op Niveau, zie aoede.js), anders met de Nederlandse stem van het apparaat.
// Alleen de opgavetekst gaat naar de server, nooit gegevens van de leerling. Elke zin wordt op het apparaat bewaard, zodat hij maar één keer tekens kost.
let STEM={uit:false,audio:null,bezig:false,actief:(()=>{ try{ return localStorage.getItem('bon-stem-actief')==='1' }catch(e){ return false } })()};
function voorleesTekst(){
  // Standaard voorleestekst (alle vakken, thread Onderwijskwaliteit): wat het kind ziet, één keer, in losse stukjes.
  const el=document.querySelector('#qbody'); if(!el) return '';
  const kloon=el.cloneNode(true); kloon.querySelectorAll('svg,input,select,.dicteeknop,#padTerug,.l,[hidden],[aria-hidden="true"],.verborgen').forEach(x=>x.remove());
  kloon.querySelectorAll('br').forEach(b=>b.replaceWith(' '));
  kloon.querySelectorAll('.optie,.sabstap,.kp,li,td,th,button').forEach(o=>{ const t=o.textContent.trim().replace(/^(\d+)(?=\p{Lu})/u,'$1. '); o.textContent=t?' '+t.replace(/[.?!:]?$/,'. '):' ' });
  kloon.querySelectorAll('p,div,h2,h3').forEach(e=>e.append(' '));
  return kloon.textContent.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu,' ').replace(/…+|_{2,}/g,' puntje puntje puntje ').replace(/\s+/g,' ').trim();
}
function stopVoorlezen(){ try{ aoedeStop() }catch(e){} try{ if(STEM.audio){ STEM.audio.pause(); STEM.audio=null } }catch(e){} try{ speechSynthesis.cancel() }catch(e){} STEM.bezig=false }
const bezigMetVoorlezen=()=>STEM.bezig||AOEDE.bezig||!!(window.speechSynthesis&&speechSynthesis.speaking);
// dictee: één woord of zin uitspreken (rustig tempo)
// stem Aoede (aoede.js), anders de stem van het apparaat; met een meeloopbalk
function spreek(t){ stopVoorlezen(); const r=Math.min(t.length>120?.9:.8,leesTempo()); aoedeLees([{taal:'nl',t}],{tempo:r,aoedeTempo:Math.max(.75,Math.min(1,r+.05)),stem:()=>_stem||besteStem()}) }
function voorlezen(){
  if(bezigMetVoorlezen()){ stopVoorlezen(); return }
  const t=voorleesTekst(); if(!t) return;
  // stem Aoede (aoede.js), met een meeloopbalk; zinnen die niet lukken leest het apparaat voor
  aoedeLees([{taal:'nl',t}],{tempo:leesTempo(),aoedeTempo:roosTempo(),stem:()=>_stem||besteStem()});
}
const STEM_SLEUTEL='bon-stem';
// ----- stem van het apparaat: altijd een Nederlandse (nl-NL) stem, rustig tempo -----
// Veel apparaten hebben ook een Vlaamse stem (nl-BE, bv. "Ellen" op iPad/Mac, "Arnaud"/"Dena" in Edge). Die kwam vaak als eerste
// uit de lijst. We geven daarom elke stem punten en kiezen de beste uit Nederland. Chrome laadt de stemmen pas na een moment in.
const STEM_VL=/belg|vlaams|flemish|ellen|arnaud|dena\b/i;
const STEM_GEK=/\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
function stemScore(v){
  const lang=String(v.lang||'').replace('_','-').toLowerCase(), naam=String(v.name||'');
  if(!/^nl/.test(lang)&&!/dutch|nederlands/i.test(naam)) return -1;
  if(STEM_GEK.test(naam)) return -1;   // zing- en grapstemmen van de Mac: nooit kiezen
  let p=10;
  if(lang==='nl-nl') p+=100; else if(lang!=='nl-be') p+=40;
  if(lang==='nl-be'||STEM_VL.test(naam)) p-=8;     // Vlaams: alleen als er niets anders is
  if(/natural|online|neural|premium|enhanced|verbeterd/i.test(naam)) p+=25;     // Edge/Safari: de mooiere stemmen
  if(/google/i.test(naam)) p+=20;                                               // Chrome en Chromebook: "Google Nederlands"
  if(/xander|claire|fenna|colette|maarten|laura|frank|hanna|ruben/i.test(naam)) p+=8;
  return p;
}
let _stem=null, _stemGezocht=false;
function besteStem(){
  if(!('speechSynthesis' in window)) return null;
  const lijst=speechSynthesis.getVoices()||[]; if(!lijst.length) return null;
  let beste=null, top=-1; lijst.forEach(v=>{ const p=stemScore(v); if(p>top){ top=p; beste=v } });
  _stemGezocht=true; _stem=top>=0?beste:null; return _stem;
}
function stemmenKlaar(){
  return new Promise(ok=>{
    if(!('speechSynthesis' in window)) return ok(null);
    if(speechSynthesis.getVoices().length) return ok(besteStem());
    let klaar=false; const af=()=>{ if(klaar) return; klaar=true; ok(besteStem()) };
    try{ speechSynthesis.addEventListener('voiceschanged',af,{once:true}) }catch(e){}
    setTimeout(af,1200);
  });
}
try{ if('speechSynthesis' in window){ speechSynthesis.getVoices(); speechSynthesis.addEventListener('voiceschanged',()=>{ _stem=null; besteStem() }) } }catch(e){}
// tempo: groep 3–4 (niveau 1–2) het rustigst, daarna iets sneller. Met de knop 🐢 kan het nog langzamer.
const leesLangzaam=()=>{ try{ if(typeof S!=='undefined'&&S&&S.leesLangzaam!==undefined) return !!S.leesLangzaam; return localStorage.getItem(STEM_SLEUTEL+'-langzaam')==='1' }catch(e){ return false } };
function zetLeesLangzaam(aan){
  try{ if(typeof S!=='undefined'&&S){ S.leesLangzaam=aan; bewaar(false) } }catch(e){}
  try{ localStorage.setItem(STEM_SLEUTEL+'-langzaam',aan?'1':'0') }catch(e){}
  const b=document.getElementById('tempoKnop'); if(b){ b.textContent=aan?'🐢 Langzaam':'🐇 Gewoon tempo'; b.classList.toggle('aan',aan) }
  if(bezigMetVoorlezen()){ stopVoorlezen(); setTimeout(()=>{ try{ voorlezen() }catch(e){} },150) }
}
function leesNiveau(){ try{ if(typeof Q!=='undefined'&&Q&&Q.it&&Q.it.niv) return Q.it.niv; if(typeof S!=='undefined'&&S&&S.niv) return S.niv }catch(e){} return 6 }
function leesTempo(){ const n=leesNiveau(); const t=n<=2?.75:n<=4?.85:.95; return leesLangzaam()?Math.round(t*.8*100)/100:t }
// ElevenLabs-stem: dezelfde verhouding, maar die stem praat van zichzelf al rustiger
const roosTempo=()=>Math.max(.7,Math.min(1,leesTempo()+.1));
function zinnen(t){ return String(t).replace(/([.!?])\s+/g,'$1\n').split('\n').map(z=>z.trim()).filter(Boolean) }   // alleen bij punt + spatie: 1.000 blijft heel
function apparaatStem(t,tempo){
  if(!('speechSynthesis' in window)){ melding('Voorlezen werkt niet in deze browser.'); return }
  const s=window.speechSynthesis; s.cancel();
  const r=tempo||leesTempo();
  STEM.bezig=true;
  stemmenKlaar().then(stem=>{
    if(!STEM.bezig) return;   // intussen gestopt
    STEM.bezig=false;
    // zin voor zin: geeft een korte rustpauze en voorkomt dat Chrome lange teksten halverwege afbreekt
    zinnen(t).forEach(z=>{ const u=new SpeechSynthesisUtterance(z); u.lang=stem?stem.lang:'nl-NL'; if(stem) try{ u.voice=stem }catch(e){} u.rate=r; u.pitch=1; s.speak(u) });
  });
}
async function stemSleutel(t){ const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('roos|'+t)); return [...new Uint8Array(b)].slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('') }
async function stemRoos(t){
  if(STEM.uit||!serverModus()||t.length>400||!window.crypto||!crypto.subtle) return false;
  try{
    const k=await stemSleutel(t), url='https://stem.burgerschapopniveau.local/'+k; let blob=null, cache=null;
    try{ cache=await caches.open('bon-stem'); const hit=await cache.match(url); if(hit) blob=await hit.blob() }catch(e){}
    if(!blob){
      const j=await fetch(DATA_ENDPOINT_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({actie:'tts',tekst:t})}).then(r=>r.json());
      if(!j.ok||!j.audio){ if(j.uit||j.op||/Onbekende actie/i.test(j.fout||'')){ STEM.uit=true; if(j.uit){ STEM.actief=false; try{ localStorage.removeItem('bon-stem-actief') }catch(e){} } } return false }
      const bin=atob(j.audio), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
      blob=new Blob([u8],{type:j.mime||'audio/mpeg'});
      try{ if(cache) await cache.put(url,new Response(blob.slice(0),{headers:{'Content-Type':blob.type}})) }catch(e){}
    }
    if(!STEM.bezig) return true;   // intussen gestopt
    const a=new Audio(URL.createObjectURL(blob)); STEM.audio=a; try{ a.preservesPitch=true; a.playbackRate=roosTempo() }catch(e){} a.onended=()=>{ STEM.bezig=false; STEM.audio=null };
    await a.play(); if(!STEM.actief){ STEM.actief=true; try{ localStorage.setItem('bon-stem-actief','1') }catch(e){} } return true;
  }catch(e){ return false }
}
// ----- docent: voorleesstem aan/uit en verbruik -----
async function docStem(aan){
  if(DOC.data&&DOC.data.lokaal){ melding('Dit werkt alleen met de server.'); return }
  try{ DOC.stem=await api('steminstelling',Object.assign({docentcode:DOC.code},aan===undefined?{}:{aan})); if(aan!==undefined){ STEM.uit=!aan } go('docentStem') }
  catch(e){ melding(/Onbekende actie/i.test(e.message)?'Implementeer eerst de nieuwe versie van Code.gs.':esc(e.message)) }
}
SCHERMEN.docentStem=function(){
  const s=DOC.stem||{}; const pct=s.max?Math.round(100*s.gebruikt/s.max):0;
  return `<div class="wrap smal"><div class="top"><h1>Voorleesstem</h1><button class="knop zacht klein" onclick="go('docent')">← Terug</button></div><div class="kaart">
   <p style="margin-top:0">Status: <b>${!s.ingesteld?'nog niet ingesteld':s.aan?'aan (stem van ElevenLabs)':'uit (stem van het apparaat)'}</b></p>
   ${s.ingesteld?`<p>Verbruik deze maand: <b>${s.gebruikt} van ${s.max}</b> tekens (${pct}%).</p>${balk(pct,'var(--knop)')}<p class="zacht klein">Is het maximum bereikt, dan leest de app voor met de stem van het apparaat. Een zin die al eens is voorgelezen, kost op hetzelfde apparaat geen tekens meer.</p>`:
   `<p class="zacht">Vul in Apps Script bij Projectinstellingen › Scripteigenschappen <b>ELEVENLABS_KEY</b> en <b>ELEVENLABS_VOICE</b> in en implementeer opnieuw.</p>`}
   ${s.fout?`<p class="zacht klein">Laatste melding van ElevenLabs: ${esc(s.fout)}</p>`:''}
   <div class="voet" style="justify-content:flex-start">${s.ingesteld?(s.aan?`<button class="knop zacht" onclick="docStem(false)">Stem uitzetten</button>`:`<button class="knop" onclick="docStem(true)">Stem aanzetten</button>`):''}<button class="knop zacht" onclick="docStem()">Vernieuwen</button></div></div></div>`;
};

// ===== Docentendashboard: klassenoverzicht, leerlingdetail, hardnekkige fouten, klasinstellingen en export =====
let DOC={code:'',data:null,klas:''};
function metStaat(st,f){ const oud=S; S=Object.assign(nieuweStaat(),st); try{ return f() } finally { S=oud } }

SCHERMEN.docentLogin=function(){
  if(gsMaster()&&serverModus()&&!DOC.data&&!DOC.masterBezig){ DOC.masterBezig=true; setTimeout(()=>masterIn(gsMasterCode(),true),0) }
  return `<div class="wrap" style="max-width:520px"><div class="kaart"><span class="eyebrow" style="color:var(--knop)">Docent</span><h2 style="margin:6px 0 10px">Docentendashboard</h2>
   ${serverModus()?`<label class="label">Docentcode</label><input type="password" id="dCode" autocomplete="off" autocapitalize="off" onkeydown="if(event.key==='Enter')docentIn()"><div class="voet"><button class="knop vol" onclick="docentIn()">Inloggen</button></div>`:
   `<p class="zacht">Testmodus: er is nog geen server ingesteld. Je ziet alleen de leerling op dit apparaat.</p><div class="voet"><button class="knop vol" onclick="docentLokaal()">Bekijk leerling op dit apparaat</button></div>
   <label class="label">Ontwikkelaarscode</label><input type="password" id="dCode" autocomplete="off" autocapitalize="off" onkeydown="if(event.key==='Enter')docentIn()"><div class="voet"><button class="knop zacht" onclick="docentIn()">Ontgrendel</button></div>`}
   <div class="voet" style="justify-content:flex-start"><button class="terug" onclick="go(S&&S.naam?'home':'inloggen')">← Terug</button></div></div>
   <div class="kaart" style="margin-top:16px"><span class="eyebrow" style="color:var(--knop)">Voor de klas</span><h3 style="margin:6px 0 8px">Klassenopdrachten</h3><p class="zacht klein">Zestig lesbrieven, vijf per niveau van groep 3 tot en met 6 vwo. Vrij te gebruiken, ook zonder inloggen.</p><div class="voet" style="justify-content:flex-start"><button class="knop" onclick="go('lesbrieven')">📋 Naar de lesbrieven</button></div></div></div>`;
};
async function docentIn(){
  const code=$('#dCode')?$('#dCode').value.trim():''; if(!code) return;
  if(/^demo$/i.test(code)) return docentDemo();
  if(await gsMasterIn(code)) return masterIn(gsMasterCode(),false);
  try{ const j=await api('overzicht',{docentcode:code}); DOC.code=code; DOC.data=j; go('docent') }catch(e){ melding(esc(e.message)) }
}
// master-ontwikkelaarscode (master.js): ontwikkelaarsmodus aan en, als de server de code kent, het docentendashboard
// auto = vanzelf ingelogd met de opgeslagen code: dan de ontwikkelaarsmodus niet opnieuw aanzetten
async function masterIn(code,auto){
  if(!DEV&&!auto){ if(!devZetAan()){ melding('Opslaan lukt niet op dit apparaat.'); return } location.hash=serverModus()?'#docent':''; location.reload(); return }
  if(!serverModus()) return go(DEV?'dev':'docentLogin');
  try{ const j=await api('overzicht',{docentcode:code}); DOC.code=code; DOC.data=j; go('docent') }
  catch(e){ go(DEV?'dev':'docentLogin'); melding((DEV?'Ontwikkelaarsmodus staat aan. ':'')+'Docentendashboard: '+esc(e.message)+' (zet MASTER_CODE in de scripteigenschappen van de server).') }
}
// demo voor een presentatie: verzonnen leerlingen (alleen nummers), niets naar een server
function docentDemo(){
  let z=17; const rnd=()=>(z=(z*9301+49297)%233280)/233280; const kl=['groep 6','groep 7']; const L=[];
  kl.forEach(k=>{ const g=+k.split(' ')[1]; for(let i=1;i<=26;i++){ const nr=String(i).padStart(2,'0'), niv=Math.max(1,Math.min(8,g-2+Math.round((rnd()-.45)*3))), pc=()=>Math.round(25+rnd()*72);
    const r={'Leerling-ID':`G${g}-${nr}`,'Naam':`Groep ${g} nr ${nr}`,'Klas':k,'Herstelcode':'demo','Laatst gezien':Date.now()-Math.floor(rnd()*6)*864e5,'Huidig niveau':niv,'Hoogst ontgrendeld':niv,
      'Oefentijd totaal (min)':Math.round(60+rnd()*400),'Oefentijd deze week (min)':Math.round(rnd()*75),'Opgaven gemaakt':Math.round(40+rnd()*600),'Open fouten':Math.round(rnd()*12),'Zeker én fout (open)':Math.round(rnd()*4),'Toetsen geslaagd':Math.round(rnd()*2),Signalen:[]};
    KOLOM.forEach(c=>r[c]=pc()); L.push(r) } });
  DOC.code='DEMO'; DOC.klas=''; DOC.data={klassen:kl,leerlingen:L,topfouten:[],klasinst:{},lokaal:true,demo:true}; go('docent');
}
function docentLokaal(){
  if(!S||!S.naam){ melding('Er staat geen leerling op dit apparaat.'); return }
  const r={'Leerling-ID':S.id,'Naam':S.naam,'Klas':S.klas,'Herstelcode':S.code,'Laatst gezien':S.upd,'Huidig niveau':S.niv,'Hoogst ontgrendeld':S.max,'Oefentijd totaal (min)':Math.round(S.tijd/60),'Oefentijd deze week (min)':Math.round((S.week[weekId()]||0)/60),'Opgaven gemaakt':S.aantal,
    ...Object.fromEntries(DOMEINEN.map(d=>[d.naam+' %',domB(S.niv,d.id)])),'Open fouten':fbOpen().length,'Zeker én fout (open)':fbOpen().filter(([k,f])=>f.zf).length,'Toetsen geslaagd':Object.keys(S.diplomas).length};
  DOC.data={klassen:KLASSEN,leerlingen:[r],topfouten:[],klasinst:{},lokaal:true}; go('docent');
}
async function docentVernieuw(){ if(DOC.data&&DOC.data.lokaal) return docentLokaal(); try{ DOC.data=await api('overzicht',{docentcode:DOC.code}); go('docent') }catch(e){ melding(esc(e.message)) } }

// Eén kolom per domein; de server (Code.gs) gebruikt dezelfde namen.
const KOLOM=DOMEINEN.map(d=>d.naam+' %');
SCHERMEN.docent=function(){
  if(!DOC.data) return SCHERMEN.docentLogin();
  const d=DOC.data; const ll=d.leerlingen.filter(l=>!DOC.klas||l.Klas===DOC.klas).sort((a,b)=>String(a.Klas).localeCompare(String(b.Klas))||String(a.Naam).localeCompare(String(b.Naam)));
  const pc=v=>v===''||v==null?'<td class="zacht">–</td>':`<td><span class="pctcel ${v>=80?'hoog':v<50?'laag':''}">${v}%</span></td>`;
  const perNiv={}; ll.forEach(l=>{ const n=l['Huidig niveau']||0; perNiv[n]=(perNiv[n]||0)+1 });
  const inst=DOC.klas&&d.klasinst?d.klasinst[DOC.klas]:null;
  return `<div class="wrap"><div class="top"><h1>Docentendashboard</h1><button class="knop zacht klein" onclick="docentVernieuw()">↻ Vernieuwen</button><button class="knop zacht klein" onclick="go('lesbrieven')">📋 Klassenopdrachten</button><button class="knop zacht klein" onclick="docAnalyse()">Analyse van de vragen</button><button class="knop zacht klein" onclick="docEffect()">Effectmeting</button><button class="knop zacht klein" onclick="docStem()">Voorleesstem</button><button class="knop zacht klein" onclick="exportCsv()">CSV</button><button class="knop zacht klein" onclick="exportJson()">JSON</button>${d.lokaal?'':(DEV?'<button class="knop zacht klein" onclick="go(\'dev\')">🛠 Ontwikkelaar</button>':'<button class="knop zacht klein" onclick="devAan()">🛠 Ontwikkelaarsmodus</button>')}</div>
   <div class="nivkeuze klassen"><button class="${!DOC.klas?'aan':''}" onclick="DOC.klas='';go('docent')">Alle klassen</button>${d.klassen.map(k=>`<button class="${DOC.klas===k?'aan':''}" onclick="DOC.klas='${esc(k)}';go('docent')">${esc(k)}</button>`).join('')}</div>
   <div class="statstrook" style="margin:16px 0 22px"><div><small>Leerlingen</small><span class="getal">${ll.length}</span></div><div><small>Gemiddeld niveau</small><span class="getal">${ll.length?nl(ll.reduce((s,l)=>s+(+l['Huidig niveau']||0),0)/ll.length,1):'–'}</span></div><div><small>Opgaven deze selectie</small><span class="getal">${ll.reduce((s,l)=>s+(+l['Opgaven gemaakt']||0),0)}</span></div><div><small>Verdeling niveaus</small><span class="klein">${Object.keys(perNiv).sort().map(n=>`N${n}: ${perNiv[n]}`).join(' · ')||'–'}</span></div></div>
   ${inst?`<div class="kaart" style="margin-bottom:18px"><b>Instellingen ${esc(DOC.klas)}</b> <label style="margin-left:16px"><input type="checkbox" ${inst.toetsVrij?'checked':''} onchange="klasInst('${esc(DOC.klas)}',this.checked)"> Niveautoets mag automatisch open</label><label style="margin-left:16px"><input type="checkbox" ${inst.meting?'checked':''} onchange="klasInstZet('${esc(DOC.klas)}','meting',this.checked)"> Start- en eindmeting</label>${inst.meting?`<label style="margin-left:16px"><input type="checkbox" ${inst.nameting?'checked':''} onchange="klasInstZet('${esc(DOC.klas)}','nameting',this.checked)"> Eindmeting open</label>`:''}${opdrachtDocentHtml(DOC.klas,inst)}</div>`:''}
   ${serverMeldingHtml()}
   ${terugblikHtml(d)}
   ${signaalSamenvatting(ll)}
   <div class="kaart tabelwrap"><table><thead><tr><th>Naam</th><th>Klas</th><th>Niveau</th>${DOMEINEN.map(d=>`<th>${esc(d.kort)}</th>`).join('')}<th>Open fouten</th><th>Zeker&nbsp;én&nbsp;fout</th><th>Toetsen</th><th>Min. week</th><th>Laatst</th><th>Signalen</th><th>ID / code</th></tr></thead><tbody>
   ${ll.map(l=>`<tr class="klik" onclick="docentLeerling('${esc(l['Leerling-ID'])}')"><td><b>${esc(l.Naam)}</b></td><td>${esc(l.Klas)}</td><td><b>${l['Huidig niveau']||'–'}</b></td>${KOLOM.map(k=>pc(l[k])).join('')}<td>${l['Open fouten']||0}</td><td>${l['Zeker én fout (open)']?`<b style="color:var(--fout)">${l['Zeker én fout (open)']}</b>`:0}</td><td>${l['Toetsen geslaagd']||0}</td><td>${l['Oefentijd deze week (min)']||0}</td><td>${datumKort(l['Laatst gezien'])}</td><td class="klein">${signalenHtml(l)}</td><td class="zacht klein">${esc(l['Leerling-ID'])}<br>${esc(l.Herstelcode||'')}</td></tr>`).join('')||'<tr><td colspan="13" class="zacht">Nog geen leerlingen.</td></tr>'}
   </tbody></table></div>
   ${d.topmisc&&d.topmisc.length?`<h2 class="sectie">Denkfouten${DOC.klas?' in '+esc(DOC.klas):''}</h2><p class="zacht klein">Fouten gegroepeerd per misconceptie, over alle leerdoelen heen. Begin bij de bovenste: die komt bij de meeste leerlingen voor.</p><div class="kaart tabelwrap"><table><thead><tr><th>Denkfout</th><th>Leerlingen</th><th>Keer</th><th>Waarvan zeker</th><th>Komt voor bij</th><th>Tip voor een mini-instructie</th></tr></thead><tbody>${d.topmisc.map(t=>`<tr><td><b>${esc(t.naam)}</b></td><td>${t.leerlingen}</td><td>${t.keer}</td><td>${t.zeker}</td><td class="klein">${t.leerdoelen.map(x=>esc(LD[x]?LD[x].naam:x)).join('<br>')}</td><td class="klein">${esc(misTip(t.naam))}</td></tr>`).join('')}</tbody></table></div>`:''}
   ${instructieGroepjesHtml(d)}
   ${d.topfouten&&d.topfouten.length?`<h2 class="sectie">Hardnekkigste fouten${DOC.klas?' in '+esc(DOC.klas):''}</h2><div class="kaart tabelwrap"><table><thead><tr><th>Leerdoel</th><th>Niveau</th><th>Domein</th><th>Keer fout</th><th>Waarvan zeker</th><th>Leerlingen</th></tr></thead><tbody>${d.topfouten.map(t=>`<tr><td>${esc(LD[t.leerdoel]?LD[t.leerdoel].naam:t.leerdoel)}</td><td>${t.niveau}</td><td>${esc(t.domein)}</td><td>${t.keer}</td><td>${t.zeker}</td><td>${t.leerlingen}</td></tr>`).join('')}</tbody></table></div>`:''}
   </div>`;
};
// ---------- signalen: wie oefent niet, wie zit vast, wie klikt zonder te lezen ----------
function signalenVan(l){ const s=[]; const laatst=+l['Laatst gezien']||0;
  if(laatst&&Date.now()-laatst>7*DAG) s.push({k:'stil',t:`${Math.floor((Date.now()-laatst)/DAG)} dagen niet geoefend`});
  (l.Signalen||[]).forEach(x=>{ const t=String(x.tekst||''); s.push({k:/^vastgelopen/.test(t)?'vast':/^snel/.test(t)?'snel':'overig',t:(/^vastgelopen/.test(t)?'Vastgelopen':/^snel/.test(t)?'Klikt snel zonder te lezen':t.split(' · ')[0])+' ('+datumKort(x.tijd)+')'}) });
  return s }
function signalenHtml(l){ const s=signalenVan(l); return s.length?s.map(x=>`<span class="chip ${x.k==='stil'?'zacht':'rood'}" title="${esc(x.t)}">${esc(x.t)}</span>`).join(' '):'' }
function signaalSamenvatting(ll){ const tel=k=>ll.filter(l=>signalenVan(l).some(x=>x.k===k)).length; const a=tel('stil'),b=tel('vast'),c=tel('snel'); if(!a&&!b&&!c) return '';
  return `<div class="kaart melden" style="margin-bottom:18px"><b>Signalen:</b> ${[b?`${b} leerling(en) vastgelopen (minder dan 40% goed in de laatste 10 opgaven)`:'',c?`${c} leerling(en) klikken snel zonder te lezen`:'',a?`${a} leerling(en) al een week niet geoefend`:''].filter(x=>x).join(' · ')}. Zie de kolom Signalen.</div>` }

// ---------- opdracht klaarzetten voor een klas ----------
function opdrachtDocentHtml(klas,inst){ const o=inst.opdracht; const nivs=NIVEAUS.map(x=>`<option value="${x.n}">Niveau ${x.n} · ${esc(x.ref)}</option>`).join('');
  return `<div style="margin-top:12px"><b>Opdracht voor de klas</b> ${o?`<span class="chip">${esc(o.titel)}${o.tot?' · tot '+esc(o.tot):''}</span> <button class="knop zacht klein" onclick="opdrachtOpslaan('${esc(klas)}',null)">Opdracht weghalen</button>`:'<span class="zacht klein">geen</span>'}
   <div class="opdrachtform" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><select id="oNiv" onchange="opdrachtLeerdoelen()" aria-label="Niveau">${nivs}</select><select id="oDom" onchange="opdrachtLeerdoelen()" aria-label="Domein"><option value="">Alle domeinen</option>${DOMEINEN.map(d=>`<option value="${d.id}">${d.naam}</option>`).join('')}</select><select id="oLd" aria-label="Leerdoel"><option value="">Alle leerdoelen</option></select><input type="number" id="oN" value="10" min="5" max="40" style="width:80px" aria-label="Aantal opgaven"><input type="date" id="oTot" aria-label="Tot en met"><button class="knop klein" onclick="opdrachtOpslaan('${esc(klas)}')">Klaarzetten</button></div>
   <p class="zacht klein">Leerlingen zien de opdracht bovenaan hun dashboard tot en met de datum. Tip: zet een opdracht klaar bij het blok dat de klas nu in de methode heeft.</p></div>` }
function opdrachtLeerdoelen(){ const n=+$('#oNiv').value, d=$('#oDom').value; $('#oLd').innerHTML='<option value="">Alle leerdoelen</option>'+LDS.filter(l=>l.niv===n&&(!d||l.dom===d)).map(l=>`<option value="${l.id}">${esc(l.naam)}</option>`).join('') }
async function opdrachtOpslaan(klas,leeg){
  let opdracht=null;
  if(leeg!==null){ const niv=+$('#oNiv').value, dom=$('#oDom').value, ld=$('#oLd').value; const titel=ld?LD[ld].naam:dom?`${DOM[dom].naam} · Niveau ${niv}`:`Niveau ${niv} gemengd`;
    opdracht={titel,niv,dom:ld?LD[ld].dom:dom||undefined,ld:ld||undefined,n:+$('#oN').value||10,tot:$('#oTot').value||undefined} }
  try{ const j=await api('klasinstelling',{docentcode:DOC.code,klas,opdracht}); DOC.data.klasinst[klas]=j.klasinst; melding(opdracht?'Opdracht klaargezet.':'Opdracht weggehaald.'); go('docent') }catch(e){ melding(esc(e.message)) }
}
async function klasInstZet(klas,veld,waarde){ try{ const j=await api('klasinstelling',{docentcode:DOC.code,klas,[veld]:waarde}); DOC.data.klasinst[klas]=j.klasinst; melding(veld==='nameting'?(waarde?'De eindmeting staat open: leerlingen krijgen hem bij de volgende keer inloggen.':'De eindmeting staat weer dicht.'):veld==='meting'?(waarde?'Leerlingen van deze klas maken eerst één keer de startmeting.':'De meting staat uit voor deze klas.'):'Opgeslagen'); go('docent') }catch(e){ melding(esc(e.message)) } }
async function klasInst(klas,vrij){ try{ const j=await api('klasinstelling',{docentcode:DOC.code,klas,toetsVrij:vrij}); DOC.data.klasinst[klas]=j.klasinst; melding('Opgeslagen') }catch(e){ melding(esc(e.message)) } }
async function docentLeerling(id){
  let j;
  if(DOC.data.demo&&(!S||!S.naam)){ melding('In de demo zijn de leerlingen verzonnen. Kies op de startpagina "Bekijk de demo" om als leerling rond te kijken.',7000); return }
  if(DOC.data.lokaal) j={leerling:{id:S.id,naam:S.naam,klas:S.klas,code:S.code},staat:S,fouten:[],toetsen:S.toetsen.map(t=>({'Datum/tijd':t.tijd,'Niveau':t.niveau,'Poging':t.poging,'Totaal %':t.totaal,'Geslaagd':t.geslaagd?'ja':'nee','Terug naar domeinen':(t.terug||[]).map(d=>DOM[d].naam).join(', ')}))};
  else try{ j=await api('leerling',{docentcode:DOC.code,id}) }catch(e){ melding(esc(e.message)); return }
  DOC.detail=j; go('docentLeerling');
}
SCHERMEN.docentLeerling=function(){
  const j=DOC.detail; const st=j.staat||{};
  return metStaat(st,()=>{
    const n=S.niv||1; const open=fbOpen().sort((a,b)=>(b[1].zf-a[1].zf)||(b[1].keer-a[1].keer));
    return `<div class="wrap"><div class="top"><button class="terug" onclick="go('docent')">← Klassenoverzicht</button><h1>${esc(j.leerling.naam)}</h1><span class="chip">${esc(j.leerling.klas)}</span><span class="chip">Niveau ${S.niv||'–'}</span><button class="knop zacht klein" onclick="exportLeerling()">JSON</button></div>
    <p class="zacht">ID ${esc(j.leerling.id)} · herstelcode ${esc(j.leerling.code)} · ${S.aantal||0} opgaven · ${Math.round((S.tijd||0)/60)} minuten · instaptoets: ${S.plaatsing?`Niveau ${S.plaatsing.niv} (${datumKort(S.plaatsing.tijd)})${S.plaatsing.profiel?' · per domein: '+DOMEINEN.map(d=>d.kort+' '+S.plaatsing.profiel[d.id]).join(', '):''}`:'nog niet gemaakt'}</p>
    ${docentExtraHtml()}
    <div class="gotdash docent"><aside class="kaart totaal"><h3 class="kaartkop">Niveau ${n}</h3>${ringenSvg(DOMEINEN.map(d=>({b:domB(n,d.id),k:d.k})),nivB(n)+'%')}
      <div class="legenda">${DOMEINEN.map(d=>`<span><i style="background:${d.k}"></i>${d.kort} ${domB(n,d.id)}%</span>`).join('')}</div></aside>
     <div class="kaart"><h3 class="kaartkop">Voortgang per niveau</h3><div class="tabelwrap"><table><thead><tr><th>Niveau</th>${DOMEINEN.map(d=>`<th>${d.kort}</th>`).join('')}<th>Toets</th></tr></thead><tbody>${NIVEAUS.filter(x=>x.n<=Math.max(n,S.max||0)).map(x=>`<tr><td><b>${x.n}</b> <small class="zacht">${x.ref}</small></td>${DOMEINEN.map(d=>`<td>${domB(x.n,d.id)}%</td>`).join('')}<td>${S.diplomas[x.n]?'🎓 '+S.diplomas[x.n].score+'%':''}</td></tr>`).join('')}</tbody></table></div>
      <h3 class="kaartkop" style="margin-top:18px">Onderdelen op Niveau ${n}</h3>${DOMEINEN.map(d=>`<p class="klein" style="margin:4px 0"><b style="color:${d.k}">${d.kort}:</b> ${SUBDOMEINEN[d.id].map(s=>{const b=subB(n,d.id,s.id);return b===null?'':`${esc(s.naam)} ${b}%`}).filter(x=>x).join(' · ')}</p>`).join('')}</div></div>
    <h2 class="sectie">Foutenbank (open)</h2><div class="kaart tabelwrap"><table><thead><tr><th></th><th>Leerdoel</th><th>Niveau</th><th>Domein</th><th>Keer fout</th><th>Laatste antwoord</th><th>Goed</th><th>Herhaald goed</th></tr></thead><tbody>${open.map(([k,f])=>`<tr><td>${f.zf?'<b style="color:var(--fout)" title="Zeker én fout">!</b>':''}</td><td>${esc(LD[k].naam)}</td><td>${LD[k].niv}</td><td>${DOM[LD[k].dom].kort}</td><td>${f.keer||1}</td><td>${esc(f.gegeven||'')}</td><td>${esc(f.juist||'')}</td><td>${f.rij||0}/${f.nodig}</td></tr>`).join('')||'<tr><td colspan="8" class="zacht">Geen open fouten.</td></tr>'}</tbody></table></div>
    <h2 class="sectie">Toetsen</h2><div class="kaart tabelwrap"><table><thead><tr><th>Datum</th><th>Soort</th><th>Niveau</th><th>Poging</th><th>Totaal</th><th>Geslaagd</th><th>Terug naar</th></tr></thead><tbody>${(j.toetsen||[]).slice().reverse().map(t=>`<tr><td>${datumKort(t['Datum/tijd'])}</td><td>${esc(t.Soort||'Niveautoets')}</td><td>${t.Niveau}</td><td>${t.Poging||''}</td><td>${t['Totaal %']}%</td><td>${t.Geslaagd}</td><td>${esc(t['Terug naar domeinen']||'')}</td></tr>`).join('')||'<tr><td colspan="7" class="zacht">Nog geen toetsen.</td></tr>'}</tbody></table></div>
    ${(j.fouten||[]).length?`<h2 class="sectie">Laatste fouten</h2><div class="kaart tabelwrap"><table><thead><tr><th>Datum</th><th>Niveau</th><th>Leerdoel</th><th>Vraagtype</th><th>Antwoord</th><th>Goed</th><th>Zeker/gok</th><th>Fouttype</th></tr></thead><tbody>${j.fouten.slice(-40).reverse().map(f=>`<tr><td>${datumKort(f['Datum/tijd'])}</td><td>${f.Niveau}</td><td>${esc(LD[f.Leerdoel]?LD[f.Leerdoel].naam:f.Leerdoel)}</td><td>${esc(f.Vraagtype)}</td><td>${esc(f['Gegeven antwoord'])}</td><td>${esc(f['Juiste antwoord'])}</td><td>${esc(f['Zeker/gok'])}</td><td>${esc(f.Fouttype)}</td></tr>`).join('')}</tbody></table></div>`:''}
    </div>`;
  });
};
function download(naam,tekst,type){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([tekst],{type})); a.download=naam; document.body.appendChild(a); a.click(); setTimeout(()=>a.remove(),100) }
function exportCsv(){
  const ll=DOC.data.leerlingen.filter(l=>!DOC.klas||l.Klas===DOC.klas); if(!ll.length) return;
  const kop=Object.keys(ll[0]); const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  download('burgniveau-'+(DOC.klas||'alle')+'-'+vandaag()+'.csv','﻿'+[kop.map(q).join(';')].concat(ll.map(l=>kop.map(k=>q(l[k])).join(';'))).join('\n'),'text/csv');
}
function exportJson(){ download('burgniveau-'+vandaag()+'.json',JSON.stringify(DOC.data,null,1),'application/json') }
function exportLeerling(){ download('burgniveau-'+DOC.detail.leerling.id+'.json',JSON.stringify(DOC.detail,null,1),'application/json') }

// ---------- itemanalyse: welke leerdoelen zijn te makkelijk of te moeilijk? ----------
async function docAnalyse(){
  let items;
  if(DOC.data.lokaal){ items=Object.keys(S.ld).filter(k=>S.ld[k].p3).map(k=>({ld:k,pogingen:S.ld[k].p3,goed:S.ld[k].g3||0,zekerFout:S.ld[k].zf3||0,leerlingen:1})) }
  else try{ items=(await api('analyse',{docentcode:DOC.code,klas:DOC.klas})).items }catch(e){ melding(esc(e.message)); return }
  DOC.sj=null; if(!DOC.data.lokaal) try{ const j=await api('itemanalyse',{docentcode:DOC.code}); DOC.sj=j.sjablonen||[]; DOC.sjMin=j.min||30 }catch(e){ DOC.sj=null }
  DOC.analyse=items.filter(x=>LD[x.ld]).map(x=>Object.assign(x,{p:Math.round(100*x.goed/x.pogingen),zf:Math.round(100*x.zekerFout/x.pogingen)})); go('docentAnalyse');
}
const signaal = x => x.pogingen<10?['te weinig data','zacht']:x.p>=90?['erg makkelijk: eerder overslaan of naar een lager niveau','groen']:x.p<40?['erg moeilijk: extra instructie of later aanbieden','rood']:x.zf>=25?['veel zeker-fout: hardnekkige misconceptie','rood']:['passend','groen'];
SCHERMEN.docentAnalyse=function(){
  const a=(DOC.analyse||[]).slice().sort((x,y)=>LD[x.ld].niv-LD[y.ld].niv||x.p-y.p);
  return `<div class="wrap"><div class="top"><button class="terug" onclick="go('docent')">← Dashboard</button><h1>Analyse van de vragen${DOC.klas?' · '+esc(DOC.klas):''}</h1><button class="knop zacht klein" onclick="analyseCsv()">CSV</button></div>
   <p class="zacht">Per leerdoel: het percentage goed bij de <b>eerste zelfstandige poging</b> (p-waarde). Tussen 40% en 90% is een opgave goed op niveau. Gebruik dit om instructie te plannen en om de indeling van leerdoelen over niveaus bij te stellen.</p>
   ${a.length?`<div class="kaart tabelwrap"><table><thead><tr><th>Leerdoel</th><th>Niveau</th><th>Pogingen</th><th>Leerlingen</th><th>% goed</th><th>% zeker-fout</th><th>Signaal</th></tr></thead><tbody>${a.map(x=>{ const [t,k]=signaal(x); return `<tr><td>${esc(LD[x.ld].naam)}</td><td>${LD[x.ld].niv}</td><td>${x.pogingen}</td><td>${x.leerlingen}</td><td>${balk(x.p)} ${x.p}%</td><td>${x.zf}%</td><td><span class="chip ${k}">${t}</span></td></tr>` }).join('')}</tbody></table></div>`:'<div class="kaart"><p>Nog geen gegevens. Zodra leerlingen oefenen, verschijnt hier per leerdoel hoe moeilijk het is.</p></div>'}${sjabloonHtml()}</div>${VOET()}`;
};
function analyseCsv(){ download('itemanalyse-'+vandaag()+'.csv',['leerdoel;niveau;domein;pogingen;leerlingen;% goed;% zeker-fout'].concat((DOC.analyse||[]).map(x=>[x.ld,LD[x.ld].niv,LD[x.ld].dom,x.pogingen,x.leerlingen,x.p,x.zf].join(';'))).join('\n'),'text/csv') }

// ---------- automatische kwaliteitscontrole per opgavesjabloon (leerdoel + vraagvorm) ----------
const VORMNAAM={open:'Zelf schrijven',mc:'Meerkeuze',sab:'Saboteur',tik:'Woorden aantikken',volgorde:'Volgorde',koppel:'Koppel',v3:'Drie antwoorden',faded1:'Voorbeeld (fase 1)',faded2:'Invuloefening (fase 2)'};
function sjabloonHtml(){
  if(DOC.data&&DOC.data.lokaal) return '<div class="kaart"><p class="zacht">De automatische kwaliteitscontrole werkt met de gegevens van alle leerlingen in de Sheet. In de lokale test is die niet beschikbaar.</p></div>';
  if(!DOC.sj) return '<div class="kaart"><p class="zacht">De kwaliteitscontrole kon niet worden geladen. Staat de nieuwste Code.gs in Apps Script (Implementeren › Nieuwe versie)?</p></div>';
  const rang={Verdacht:0,Geblokkeerd:1,'Werkt goed':3,Actief:2,'Te weinig gegevens':4};
  const l=DOC.sj.filter(x=>x.Sjabloon).sort((a,b)=>(rang[a.Status]??4)-(rang[b.Status]??4)||(b.Pogingen||0)-(a.Pogingen||0));
  const tel=st=>l.filter(x=>x.Status===st).length;
  const knop=x=>{ const sj=esc(x.Sjabloon); return x.Docent?`<button class="knop zacht klein" onclick="zetSjabloon('${sj}','')">Automatisch</button>`:x.Status==='Geblokkeerd'?`<button class="knop klein" onclick="zetSjabloon('${sj}','vrijgegeven')">Herstel</button>`:`<button class="knop zacht klein" onclick="zetSjabloon('${sj}','geblokkeerd')">Blokkeer</button>` };
  const chip={Verdacht:'rood',Geblokkeerd:'rood','Werkt goed':'groen',Actief:'groen','Te weinig gegevens':'zacht'};
  return `<h2 style="margin-top:28px">Automatische kwaliteitscontrole</h2>
   <p class="zacht">Per opgavesjabloon (leerdoel + vraagvorm) houdt het systeem bij hoe vaak hij goed gaat, hoe lang het duurt, hoe vaak leerlingen afhaken, en of <b>sterke leerlingen</b> hem vaker goed hebben dan zwakke (discriminatie). Vanaf ${DOC.sjMin} pogingen krijgt een sjabloon dat slecht lijkt te werken de status <b>verdacht</b>. Hij wordt dan nog wel aangeboden: bekijk hem zelf (of laat een vakgenoot kijken) en kies <b>Blokkeer</b> als hij echt niet deugt. Automatisch blokkeren staat uit, omdat de aantallen in een pilot klein zijn. Sjablonen die goed onderscheiden krijgen vaker een beurt. Met <b>Herstel</b> zet je een sjabloon terug.</p>
   <div class="hteller" style="max-width:520px"><div><b>${tel('Verdacht')}</b><small>verdacht</small></div><div><b>${tel('Geblokkeerd')}</b><small>geblokkeerd</small></div><div><b>${tel('Werkt goed')}</b><small>werkt goed</small></div><div><b>${tel('Te weinig gegevens')}</b><small>te weinig gegevens</small></div></div>
   ${l.length?`<div class="kaart tabelwrap"><table><thead><tr><th>Leerdoel</th><th>Vorm</th><th>Pogingen</th><th>% goed</th><th>Discr.</th><th>Afgehaakt</th><th>Tijd</th><th>Status</th><th></th></tr></thead><tbody>${l.map(x=>{ const ld=LD[x.Leerdoel]; const n=+x.Pogingen||0, sk=+x.Overgeslagen||0;
     return `<tr><td>${esc(ld?ld.naam:x.Leerdoel)}<br><small class="zacht">Niveau ${ld?ld.niv:x.Niveau} · ${esc(x.Leerdoel)}</small></td><td>${esc(VORMNAAM[x.Vorm]||x.Vorm)}</td><td>${n}</td><td>${n?Math.round(100*(+x.Goed||0)/n)+'%':'–'}</td><td>${x.Discriminatie===''||x.Discriminatie==null?'–':nl(+x.Discriminatie,2)}</td><td>${n+sk?Math.round(100*sk/(n+sk))+'%':'–'}</td><td>${x['Gem. tijd (s)']?x['Gem. tijd (s)']+' s':'–'}</td><td><span class="chip ${chip[x.Status]||'zacht'}">${esc(x.Status||'')}</span>${x.Reden?`<br><small class="zacht">${esc(x.Reden)}</small>`:''}</td><td>${knop(x)}</td></tr>` }).join('')}</tbody></table></div>`:'<div class="kaart"><p class="zacht">Nog geen gegevens. Na elke gemaakte opgave komt er een regel bij in het tabblad Sjablonen van de Sheet.</p></div>'}`;
}
async function zetSjabloon(sj,status){
  try{ await api('sjabloonstatus',{docentcode:DOC.code,sj,status}); const j=await api('itemanalyse',{docentcode:DOC.code}); DOC.sj=j.sjablonen||[]; SJ.t=0; melding(status==='vrijgegeven'?'Sjabloon hersteld: hij wordt weer aangeboden.':status==='geblokkeerd'?'Sjabloon geblokkeerd.':'Sjabloon staat weer op automatisch.'); go('docentAnalyse') }catch(e){ melding(esc(e.message)) }
}

// Instructiegroepjes: leerlingen met dezelfde denkfout samen, plus per leerling de eigen denkfouten.
function instructieGroepjesHtml(d){
  const m=(d.topmisc||[]).filter(t=>t.wie&&t.wie.length);
  if(!m.length) return d.topmisc&&d.topmisc.length?'<p class="zacht klein">Instructiegroepjes verschijnen zodra Code.gs is bijgewerkt (nieuwe versie implementeren).</p>':'';
  const groepen=m.filter(t=>t.wie.length>=2).slice(0,6);
  const perLl={}; m.forEach(t=>t.wie.forEach(w=>{ (perLl[w.id]=perLl[w.id]||{naam:w.naam,mis:[]}).mis.push({naam:t.naam,keer:w.keer}) }));
  const ll=Object.values(perLl).sort((a,b)=>String(a.naam).localeCompare(String(b.naam)));
  return `<h2 class="sectie">Voorstel instructiegroepjes${DOC.klas?' in '+esc(DOC.klas):''}</h2><p class="zacht klein">Leerlingen met dezelfde denkfout bij elkaar. Een groepje van 3 tot 6 leerlingen, tien minuten aan de instructietafel, werkt het best. Leerlingen kunnen in meer groepjes staan: begin bij de bovenste.</p>
   <div class="groepjes">${groepen.length?groepen.map((t,i)=>`<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Groepje ${i+1} · ${t.wie.length} leerlingen</span><h3 style="margin:6px 0">${esc(t.naam)}</h3><p class="klein">${t.wie.slice(0,8).map(w=>esc(w.naam)+` <span class="zacht">(${w.keer}×)</span>`).join(', ')}${t.wie.length>8?` en nog ${t.wie.length-8}`:''}</p><p class="zacht klein">${esc(misTip(t.naam))}</p></div>`).join(''):'<p class="zacht">Nog geen denkfout die bij twee of meer leerlingen voorkomt.</p>'}</div>
   <details style="margin-top:10px"><summary><b>Denkfouten per leerling</b></summary><div class="kaart tabelwrap"><table><thead><tr><th>Leerling</th><th>Denkfouten (meest voorkomend eerst)</th></tr></thead><tbody>${ll.map(l=>`<tr><td>${esc(l.naam)}</td><td class="klein">${l.mis.sort((a,b)=>b.keer-a.keer).slice(0,4).map(x=>esc(x.naam)+` (${x.keer}×)`).join(' · ')}</td></tr>`).join('')}</tbody></table></div></details>`;
}

// ---------- terugblik van vandaag: de drie meest gemaakte denkfouten, met een uitlegopgave voor op het bord ----------
function serverMeldingHtml(){
  if(!serverModus()||!serverVersie||serverVersie>=SERVER_MIN) return '';
  return `<div class="kaart servermelding"><b>De server is ouder dan de app.</b> Plak de nieuwe <code>server/Code.gs</code> in Apps Script en kies Implementeren › Implementaties beheren › bewerken › Nieuwe versie. Zet daarna bij Projectinstellingen › Scripteigenschappen je docentcode als <code>DOCENT_CODE</code>, dan blijft die bij volgende updates staan. <span class="zacht">(server ${serverVersie}, app vraagt ${SERVER_MIN})</span></div>`;
}
function terugblikHtml(d){
  if(!d.topmiscVandaag) return '';   // oude server
  const t=d.topmiscVandaag.slice(0,3); const waar=DOC.klas?' in '+esc(DOC.klas):'';
  if(!t.length) return `<div class="kaart" style="margin-bottom:18px"><h3 class="kaartkop">Terugblik van vandaag</h3><p class="klein zacht" style="margin:0">Vandaag nog geen denkfouten${waar}. Vernieuw aan het eind van de les.</p></div>`;
  DOC.terug=t;
  return `<div class="kaart" style="margin-bottom:18px"><h3 class="kaartkop">Terugblik van vandaag${waar}</h3>
    <p class="klein zacht" style="margin:0 0 8px">De denkfouten die vandaag het vaakst voorkwamen. Bespreek de bovenste klassikaal: zet een uitlegopgave op het bord, laat leerlingen eerst zelf antwoorden en toon dan de uitleg met de denkfout ernaast.</p>
    ${t.map((x,i)=>{ const ld=(x.leerdoelen||[]).find(k=>LD[k]);
      return `<div class="rij" style="align-items:flex-start;gap:12px"><div style="flex:1"><b>${i+1}. ${esc(x.naam)}</b> <span class="zacht klein">· ${x.leerlingen} leerling${x.leerlingen===1?'':'en'}, ${x.keer} keer${x.zeker?`, ${x.zeker} keer zeker`:''}${ld?` · vooral bij ${esc(LD[ld].naam)}`:''}</span><div class="klein">${esc(misTip(x.naam))}</div></div>${ld?`<button class="knop klein" onclick="bordOpgave('${ld}',${i})">Op het bord</button>`:''}</div>` }).join('')}</div>`;
}
function bordOpgave(ldId,i){
  const ld=LD[ldId]; if(!ld) return;
  const it=maakItem(ldId,{trede:3,vorm:ld.opties?'mc':'open',bron:'bord'});
  const juist=it.vorm==='mc'?((it.opties||[]).find(o=>o.goed)||{}).t:(ld.antw?antwTekst(ld,it.v):'');
  const naam=DOC.terug&&DOC.terug[i]?DOC.terug[i].naam:'';
  const oud=$('#bord'); if(oud) oud.remove();
  const el=document.createElement('div'); el.id='bord'; el.className='bord';
  el.innerHTML=`<div class="wrap"><span class="eyebrow">${esc(naam||'Uitlegopgave')} · Niveau ${ld.niv} · ${esc(ld.naam)}</span>
    ${it.tekst?`<div class="leestekst">${it.tekst}</div>`:''}<div class="vraag" style="margin-top:12px">${it.vraag}${it.dictee?` <span class="zacht">(dictee: ${esc(it.dictee)})</span>`:''}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}
    ${it.vorm==='mc'?`<ol type="A" class="vraag" style="font-size:clamp(18px,2vw,26px)">${it.opties.map(o=>`<li>${o.t}</li>`).join('')}</ol>`:''}
    <div id="bordUit" hidden style="margin-top:18px"><div class="fb goed"><b>Antwoord: ${juist||'zie de uitwerking'}</b></div>${uitwerkingHtml(it)||`<p>${ld.uitleg}</p>`}${contrastHtml(it)}</div>
    <div class="bordvoet"><button class="knop" onclick="const u=$('#bordUit');u.hidden=!u.hidden;this.textContent=u.hidden?'Toon de uitwerking':'Verberg de uitwerking'">Toon de uitwerking</button><button class="knop zacht" onclick="bordOpgave('${ldId}',${i})">Andere opgave</button><button class="knop zacht" onclick="$('#bord').remove()">Sluiten</button></div></div>`;
  document.body.appendChild(el); try{ toegankelijk(el) }catch(e){}
}

// ===== Burgerschap op Niveau · lokaal profiel: de eigen gemeente in vragen en klassenopdrachten =====
// De school (of de ouder) kiest de plaats. Dat is een gegeven over de school, niet over een kind: het blijft op het
// apparaat en gaat nooit naar de server (anoniem door ontwerp).
// Elk feit heeft een controledatum. Feiten die ouder zijn dan LOKAAL_GELDIG dagen worden niet meer gevraagd, zodat er
// nooit een verouderd antwoord in een oefening of toets komt. tools/controleer.js waarschuwt ruim van tevoren.
// Bronnen per gemeente staan in het veld bron. Kerndoelen: po 21A (gemeente, verkiezingen) en 21B, vo 20A.
const LOKAAL_GELDIG = 183;
const GEMEENTEN = {
  castricum:{naam:'Castricum',kernen:['Castricum','Limmen','Akersloot','Bakkum'],provincie:'Noord-Holland',
    waterschap:'Hoogheemraadschap Hollands Noorderkwartier',gemeentehuis:'aan het Raadhuisplein 1 in Castricum',
    burgemeester:'Ben Tap',wethouders:['Roel Beems','Judith Schram','Andries de Rooij','Ivor Balke'],
    raad:25,zetels:[['Lokaal Vitaal',7],['PRO',4],['VVD',4],['D66',3],['Forza! Castricum',3],['CDA',2],['Partij voor de Dieren',1],['De VrijeLijst',1]],
    coalitie:['Lokaal Vitaal','VVD','D66'],periode:'2026-2030',
    buren:['Heiloo','Uitgeest','Bergen','Heemskerk','Alkmaar'],nietInRaad:['PVV','SP','BBB'],
    gecontroleerd:'2026-12-10',
    bron:['https://organisaties.overheid.nl/35518/Gemeente_Castricum','https://www.rodi.nl/castricum/gemeentenieuws/499346/nieuwe-college-castricum-bekend-dit-zijn-de-wethouders-en-hun-taken']},
  heiloo:{naam:'Heiloo',kernen:['Heiloo'],provincie:'Noord-Holland',
    waterschap:'Hoogheemraadschap Hollands Noorderkwartier',gemeentehuis:'in Heiloo',
    burgemeester:'Mascha ten Bruggencate',wethouders:['Linda Veerbeek','Greet Burkels','Peter van Dorsten'],
    raad:19,zetels:[['Heiloo-2000',5],['PRO Heiloo',4],['VVD',3],['D66',3],['CDA',2],['Gemeentebelangen Heiloo',2]],
    coalitie:['Heiloo-2000','PRO Heiloo','CDA'],periode:'2026-2030',
    buren:['Alkmaar','Castricum','Bergen'],nietInRaad:['PVV','SP','BBB'],
    gecontroleerd:'2026-12-11',
    bron:['https://organisaties.overheid.nl/27630/Gemeente_Heiloo','https://www.rodi.nl/heiloo/politiek/487524/uitslag-gemeenteraadsverkiezingen-heiloo-2026','https://www.rodi.nl/heiloo/gemeentenieuws/495287/nieuw-college-in-heiloo-officieel-van-start-met-drie-nieuwe-wethouders','https://www.heiloo.nl/fileadmin/Heiloo/nieuws/Collegeakkoord-Samen-Werken-voor-Heiloo-2026-2030.pdf']},
  uitgeest:{naam:'Uitgeest',kernen:['Uitgeest'],provincie:'Noord-Holland',
    waterschap:'Hoogheemraadschap Hollands Noorderkwartier',gemeentehuis:'aan de Middelweg 28 in Uitgeest',
    burgemeester:'Sebastiaan Nieuwland',wethouders:['Simon Twaalfhoven Bakkum','René Oud','Judie Kloosterman'],
    raad:15,zetels:[['Onafhankelijk Uitgeest',3],['Progressief Uitgeest',3],['D66',3],['CDA',2],['VVD',2],['Uitgeest Lokaal',1],['GroenLinks-PvdA',1]],
    coalitie:['Progressief Uitgeest','D66','CDA'],periode:'2026-2030',
    buren:['Castricum','Heemskerk','Zaanstad'],nietInRaad:['PVV','SP','BBB'],
    gecontroleerd:'2026-12-11',
    bron:['https://organisaties.overheid.nl/26536/Gemeente_Uitgeest','https://www.uitgeester.nl/nieuws/nieuws/58420/definitieve-uitslag-en-vervolg-gemeenteraadsverkiezingen-geme','https://www.uitgeest.nl/raad-en-college/burgemeester-en-wethouders']},
  alkmaar:{naam:'Alkmaar',kernen:['Alkmaar','Oudorp','Koedijk','De Rijp','Graft','Stompetoren','Schermerhorn'],provincie:'Noord-Holland',
    waterschap:'Hoogheemraadschap Hollands Noorderkwartier',gemeentehuis:'in Alkmaar',
    burgemeester:'Anja Schouten',wethouders:['Robert te Beest','Odile Rasch','Marius Wiegman','Tineke Bouchier','Gijsbert van Iterson Scholten','Marco Wiesehahn-Vrijman'],
    raad:39,zetels:[['PRO (GroenLinks-PvdA)',9],['D66',5],['Belangen Alkmaarse Samenleving',5],['Onafhankelijke Partij Alkmaar',4],['VVD',4],['CDA',3],['Forum voor Democratie',3],['Leefbaar Alkmaar',2],['Partij voor de Dieren',1],['SeniorenPartij Alkmaar',1],['SP',1],['Status Quo',1]],
    coalitie:['PRO (GroenLinks-PvdA)','D66','VVD','CDA'],periode:'2026-2030',
    buren:['Heiloo','Bergen','Dijk en Waard','Castricum'],nietInRaad:['PVV','BBB','JA21'],
    gecontroleerd:'2026-12-11',
    bron:['https://organisaties.overheid.nl/38624/Gemeente_Alkmaar/','https://www.rodi.nl/alkmaar/politiek/487489/uitslag-gemeenteraadsverkiezingen-alkmaar-2026','https://hetwaagstukalkmaar.nl/alkmaar-heeft-een-nieuw-akkoord-dit-zijn-de-wethouders/']}
};
// Ter vergelijking (afleiders): bestaande provincies en waterschappen.
const PROVINCIES = ['Noord-Holland','Zuid-Holland','Utrecht','Flevoland','Friesland','Gelderland'];
const WATERSCHAPPEN = ['Hoogheemraadschap Hollands Noorderkwartier','Hoogheemraadschap van Rijnland','Waterschap Amstel, Gooi en Vecht','Waterschap Zuiderzeeland'];

// De lokale klassenopdracht hoort bij de taak van de lesbrief (A-E) en de leeftijd (band 1-6: niveau 1-2, 3-4 ... 11-12).
// {gemeente} {kern} {burgemeester} {provincie} {waterschap} {raad} {huis} worden ingevuld.
const LOKAAL_OPDRACHT = {
  A:['Wandel met de klas een rondje om de school. Kijk wat van iedereen is: de speeltuin, een bankje, de stoep. Vraag: wie zorgt daarvoor? Vertel dat de gemeente {gemeente} dat regelt en dat de burgemeester {burgemeester} heet.',
     'Kies met de klas één ding dat beter kan in {kern}, zoals een zebrapad of een speelplek. Stem in de klas en maak samen een tekening-brief voor burgemeester {burgemeester} van de gemeente {gemeente}.',
     'Speel een raadsvergadering na. De gemeenteraad van {gemeente} heeft {raad} leden. Verdeel de klas in groepjes die elk een partij zijn, bespreek één voorstel voor {kern} en stem af. Wie heeft de meerderheid?',
     'Bekijk met de klas een stukje van een raadsvergadering van {gemeente} (live of terugkijken). Noteer welk onderwerp besproken werd, welke partijen iets zeiden en wat er besloten werd.',
     'Kies een onderwerp dat in {gemeente} speelt. Zoek op welke partijen in de raad zitten en wat zij erover zeggen. Schrijf een brief aan de gemeenteraad of vraag of je mag inspreken.',
     'Kies een lokaal vraagstuk uit het coalitieakkoord van {gemeente}. Bekijk het vanuit de bestuurskunde: wie beslist, welke belangen spelen, welke invloed hebben inwoners? Geef een advies aan de raad.'],
  B:['Wie wonen er in {kern}? Laat kinderen vertellen wie ze kennen in hun straat: jong, oud, met een hond, met een winkel. Iedereen hoort erbij.',
     'Maak een klassenkaart van {kern}. Iedereen zet een stip bij een plek waar hij graag komt. Bespreek: welke plekken zijn voor iedereen, en voor wie is een plek lastig te bereiken?',
     'Onderzoek of {kern} goed te gebruiken is voor iemand in een rolstoel of met een kinderwagen. Loop een route rond school en noteer wat goed gaat en wat niet. Stuur de tips naar de gemeente {gemeente}.',
     'Interview iemand uit {kern} die anders leeft dan jij (een oudere, een nieuwkomer, een ondernemer). Wat vindt die persoon belangrijk in het dorp of de stad? Vergelijk de antwoorden in de klas.',
     'Zoek uit welke groepen in {gemeente} minder goed vertegenwoordigd zijn in de gemeenteraad (jongeren, ouderen, nieuwkomers). Bedenk hoe de gemeente hen beter kan laten meepraten.',
     'Analyseer de samenstelling van de gemeenteraad van {gemeente} ({raad} zetels). Wie stemt er en wie niet? Vergelijk met de opkomst landelijk en bespreek wat dat betekent voor de legitimiteit.'],
  C:['Op het plein of in de straat is er weleens ruzie over wie ergens mag spelen. Speel na hoe je dat oplost met stop, praat, kies. Wie in {kern} kan helpen als het niet lukt?',
     'In {kern} willen sommige mensen meer parkeerplekken en anderen meer groen. Laat twee groepen elk hun kant uitleggen. Kan de klas een oplossing vinden waar beide groepen mee kunnen leven?',
     'Kies een echt dilemma uit {gemeente}, zoals nieuwe huizen bouwen op een weiland. Verdeel rollen (bewoner, boer, gezin dat een huis zoekt, wethouder) en voer het gesprek.',
     'De gemeenteraad van {gemeente} moet kiezen. Zoek een besluit waar inwoners het niet over eens waren. Zet de argumenten voor en tegen op een rij en bespreek welke waarden botsen.',
     'Ga na hoe een inwoner van {gemeente} bezwaar kan maken tegen een besluit van de gemeente. Speel de stappen na: besluit, bezwaar, bezwaarcommissie, beroep bij de rechter.',
     'Kies een lokaal conflict in {gemeente} en beoordeel het met twee rechtvaardigheidstheorieën. Welke uitkomst kiest elke theorie, en welke vind jij het sterkst?'],
  D:['Wat kan de klas doen voor {kern}? Raap samen zwerfafval rond school (met handschoenen) en tel wat je vindt. Vertel wie normaal de straat schoonhoudt.',
     'Bedenk met de klas een kleine actie voor de buurt in {kern}: een tekening voor een verzorgingshuis, een opruimactie of een kaart voor de buren. Voer hem uit en vertel wat het opleverde.',
     'Het waterschap ({waterschap}) zorgt voor droge voeten in {kern}. Zoek uit wat het waterschap doet en bedenk wat inwoners zelf kunnen doen tegen wateroverlast.',
     'Zoek een vrijwilligersorganisatie in {gemeente}. Wat doen ze, en wat zou er gebeuren als niemand dat werk deed? Presenteer het aan de klas.',
     'Kies een duurzaamheidsdoel van de gemeente {gemeente} of van de provincie {provincie}. Maak een plan voor een actie op school die bij dat doel past en meet het effect.',
     'Bedenk een burgerinitiatief voor {gemeente}. Werk het uit tot een voorstel met een doel, een begroting en steun van inwoners, en presenteer het alsof je inspreekt bij de raad.'],
  E:['Laat een foto zien van een plek in {kern}. Wie zou de foto gemaakt hebben? Waar zou je de foto kunnen tegenkomen?',
     'Zoek met de klas een bericht over {kern} of {gemeente} in de lokale krant of op de website van de gemeente. Is het een feit of een mening? Hoe weet je dat?',
     'Vergelijk twee berichten over hetzelfde onderwerp in {gemeente}: één van de gemeente en één uit de lokale krant. Wat is hetzelfde, wat is anders, en waarom?',
     'Bekijk wat raadsleden of partijen uit {gemeente} op sociale media zeggen over een onderwerp. Zoek de feiten erbij op. Klopt wat ze zeggen?',
     'Lokale nieuwsmedia verdwijnen op veel plaatsen. Zoek uit welke nieuwsbronnen er over {gemeente} berichten. Wie controleert de gemeente als er geen lokale journalist meer is?',
     'Analyseer hoe er online gesproken wordt over een lokaal besluit in {gemeente}. Welke rol spelen algoritmes en polarisatie? Schrijf een advies aan de gemeente over goede online informatie.']
};
const lokaalBand = niv => Math.min(6,Math.max(1,Math.ceil(niv/2)));
function lokaalVul(t,g,kern){
  return t.replace(/\{gemeente\}/g,g.naam).replace(/\{kern\}/g,kern||g.naam).replace(/\{burgemeester\}/g,g.burgemeester)
    .replace(/\{provincie\}/g,g.provincie).replace(/\{waterschap\}/g,g.waterschap).replace(/\{raad\}/g,g.raad).replace(/\{huis\}/g,g.gemeentehuis);
}
const lokaalDagenOud = g => Math.floor((Date.now()-new Date(g.gecontroleerd).getTime())/864e5);
const lokaalActueel = g => lokaalDagenOud(g)<=LOKAAL_GELDIG;

// Lokale vragen. vorm 'mc' (kies één) of 'tik' (tik alle goede). Vragen met actuele feiten (act:true) vervallen na
// LOKAAL_GELDIG dagen. Afleiders zijn echte namen van andere functies, buurgemeenten, provincies en waterschappen.
function lokaleVragen(g,kern,niv){
  const k=kern||g.kernen[0], grootste=g.zetels[0], meer=Math.floor(g.raad/2)+1, coal=g.coalitie.reduce((s,p)=>s+(g.zetels.find(z=>z[0]===p)||[0,0])[1],0);
  const andereKern=g.kernen.find(x=>x!==k)||k;
  const v=[
    {niv:1,vorm:'mc',act:true,vraag:`Wie is de burgemeester van de gemeente ${g.naam}?`,goed:g.burgemeester,fout:g.wethouders.slice(0,3),uitleg:`${g.burgemeester} is de burgemeester. De anderen zijn wethouder: zij besturen samen met de burgemeester de gemeente.`},
    {niv:1,vorm:'mc',vraag:`${k} hoort bij een gemeente. Welke?`,goed:g.naam,fout:g.buren.slice(0,3),uitleg:`${k} hoort bij de gemeente ${g.naam}. ${g.buren.slice(0,3).join(', ')} zijn buurgemeenten.`},
    {niv:2,vorm:'mc',vraag:`Wie zorgt in ${k} voor de speeltuinen, de stoep en het ophalen van het afval?`,goed:'De gemeente',fout:['De koning','De school','De politie'],uitleg:`Dat regelt de gemeente ${g.naam}. Daar betaal je samen voor met belasting.`},
    {niv:1,vorm:'tik',vraag:`Tik alles wat de gemeente ${g.naam} regelt.`,woorden:shuffle(['Afval ophalen','Speeltuinen','Stoepen en fietspaden','Het leger','De Tweede Kamer','Het geld (de euro)']),goed:['Afval ophalen','Speeltuinen','Stoepen en fietspaden'],uitleg:'De gemeente zorgt voor dingen dicht bij huis, zoals afval, speeltuinen en stoepen. Het leger en het geld regelt het Rijk.'},
    {niv:2,vorm:'tik',vraag:`Tik wie er meebeslissen in de gemeente ${g.naam}.`,woorden:shuffle(['De burgemeester','De wethouders','De gemeenteraad','De koning','De minister-president']),goed:['De burgemeester','De wethouders','De gemeenteraad'],uitleg:'In de gemeente beslissen de gemeenteraad, de burgemeester en de wethouders. De koning en de minister-president werken voor heel Nederland.'},
    {niv:4,vorm:'tik',act:true,vraag:`Tik de partijen die in de gemeenteraad van ${g.naam} zitten.`,woorden:shuffle(g.zetels.slice(0,3).map(z=>z[0]).concat(g.nietInRaad)),goed:g.zetels.slice(0,3).map(z=>z[0]),uitleg:`In de raad van ${g.naam} zitten onder meer ${g.zetels.slice(0,3).map(z=>z[0]).join(', ')}. ${g.nietInRaad.join(', ')} hebben daar geen zetels.`},
    {niv:3,vorm:'tik',vraag:`Tik alle plaatsen die bij de gemeente ${g.naam} horen.`,woorden:shuffle(g.kernen.concat(g.buren.slice(0,3))),goed:g.kernen,uitleg:`De gemeente ${g.naam} bestaat uit ${g.kernen.join(', ')}.`},
    {niv:3,vorm:'mc',vraag:`In welke provincie ligt ${k}?`,goed:g.provincie,fout:PROVINCIES.filter(p=>p!==g.provincie).slice(0,3),uitleg:`${k} ligt in de provincie ${g.provincie}.`},
    {niv:4,vorm:'mc',vraag:`Waar vergadert de gemeenteraad van ${g.naam}?`,goed:'In het gemeentehuis',fout:['In het provinciehuis','In de Tweede Kamer','In de rechtbank'],uitleg:`De gemeenteraad vergadert in het gemeentehuis ${g.gemeentehuis}.`},
    {niv:4,vorm:'mc',act:true,vraag:`Hoeveel leden heeft de gemeenteraad van ${g.naam}?`,goed:String(g.raad),fout:[String(g.raad-10),String(g.raad+14),'150'],uitleg:`De gemeenteraad van ${g.naam} heeft ${g.raad} leden. Hoe meer inwoners een gemeente heeft, hoe groter de raad. De Tweede Kamer heeft 150 leden.`},
    {niv:5,vorm:'mc',vraag:`Welk waterschap zorgt in ${k} voor de dijken en schoon water?`,goed:g.waterschap,fout:WATERSCHAPPEN.filter(w=>w!==g.waterschap).slice(0,3),uitleg:`In ${k} is dat het ${g.waterschap}. Ook voor het waterschap zijn er verkiezingen.`},
    {niv:5,vorm:'mc',act:true,vraag:`${g.wethouders[0]} is in ${g.naam}...`,goed:'wethouder',fout:['burgemeester','Tweede Kamerlid','commissaris van de Koning'],uitleg:`${g.wethouders[0]} is wethouder. Burgemeester en wethouders vormen samen het college; zij voeren uit wat de raad besluit.`},
    (g.zetels[1][1]<grootste[1])&&{niv:6,vorm:'mc',act:true,vraag:`Welke partij heeft de meeste zetels in de gemeenteraad van ${g.naam}?`,goed:grootste[0],fout:g.zetels.slice(1,4).map(z=>z[0]),uitleg:`${grootste[0]} heeft ${grootste[1]} van de ${g.raad} zetels.`},
    {niv:6,vorm:'mc',vraag:`Hoeveel zetels heb je in de gemeenteraad van ${g.naam} nodig voor een meerderheid?`,goed:String(meer),fout:[String(meer-1),String(g.raad),String(Math.ceil(g.raad/3))],uitleg:`De raad heeft ${g.raad} zetels. Meer dan de helft is ${meer}.`},
    {niv:7,vorm:'tik',act:true,vraag:`Tik de partijen die samen de coalitie vormen in ${g.naam} (${g.periode}).`,woorden:shuffle(g.zetels.slice(0,6).map(z=>z[0])),goed:g.coalitie,uitleg:`De coalitie bestaat uit ${g.coalitie.join(', ')}. Samen hebben ze ${coal} van de ${g.raad} zetels.`},
    {niv:8,vorm:'mc',act:true,vraag:`De coalitie in ${g.naam} heeft ${coal} van de ${g.raad} zetels. Wat betekent dat?`,goed:coal>=meer?'Ze hebben een meerderheid in de raad':'Ze hebben geen meerderheid en hebben steun van andere partijen nodig',fout:coal>=meer?['Ze hebben geen meerderheid','Ze mogen zonder de raad besluiten','De burgemeester beslist als het gelijk staat']:['Ze hebben een meerderheid','Ze mogen zonder de raad besluiten','De burgemeester beslist als het gelijk staat'],uitleg:`Voor een meerderheid zijn ${meer} zetels nodig.`},
    {niv:9,vorm:'mc',vraag:`Hoe wordt de burgemeester van ${g.naam} benoemd?`,goed:'Door de regering (de Kroon), op aanbeveling van de gemeenteraad',fout:['Door de inwoners bij verkiezingen','Door de wethouders','Door de commissaris van de Koning alleen'],uitleg:'In Nederland kies je de burgemeester niet zelf. De gemeenteraad doet een aanbeveling en de regering benoemt de burgemeester voor zes jaar.'},
    {niv:10,vorm:'mc',vraag:`Een inwoner van ${andereKern} is het niet eens met een besluit van de gemeente ${g.naam}. Wat is de eerste formele stap?`,goed:'Bezwaar maken bij de gemeente',fout:['Meteen naar de Hoge Raad','Een brief aan de koning','Een referendum aanvragen bij de provincie'],uitleg:'Eerst maak je bezwaar bij de gemeente zelf. Daarna kun je in beroep bij de bestuursrechter.'},
    {niv:11,vorm:'mc',vraag:`Wie controleert het college van burgemeester en wethouders in ${g.naam}?`,goed:'De gemeenteraad',fout:['De provincie '+g.provincie,'De Tweede Kamer','Het waterschap'],uitleg:'De gemeenteraad is het hoogste orgaan van de gemeente en controleert het college. Dat is het dualisme op lokaal niveau.'}
  ];
  const ok=lokaalActueel(g);
  return v.filter(q=>q&&q.niv<=niv&&(ok||!q.act));
}

// ===== Lokaal profiel: plaats kiezen, oefenen met vragen over de eigen gemeente en lokale klassenopdrachten =====
// De gekozen plaats staat alleen in localStorage op dit apparaat (sleutel bon_gemeente), nooit bij een leerling of op de
// server. Een leerkracht kan de plaats meegeven in de link van een lesbrief (&g=castricum.limmen); het apparaat van de
// leerling onthoudt hem dan.
const LOK_SLEUTEL='bon_gemeente';
const kernCode = k => String(k).toLowerCase().replace(/[^a-z]+/g,'-');   // 'De Rijp' -> 'de-rijp' (ook bruikbaar in een link)
function lokaalKeuze(){ try{ const [g,k]=String(localStorage.getItem(LOK_SLEUTEL)||'').split('.'); if(GEMEENTEN[g]) return {id:g,g:GEMEENTEN[g],kern:GEMEENTEN[g].kernen.find(x=>kernCode(x)===k)||GEMEENTEN[g].kernen[0]} }catch(e){} return null }
function lokaalZet(waarde){ try{ if(waarde) localStorage.setItem(LOK_SLEUTEL,waarde); else localStorage.removeItem(LOK_SLEUTEL) }catch(e){} }
const lokaalCode = k => k?k.id+'.'+kernCode(k.kern):'';
function lokaalKiesHtml(na){
  const k=lokaalKeuze();
  const opties=Object.entries(GEMEENTEN).flatMap(([id,g])=>g.kernen.map(kern=>[id+'.'+kernCode(kern),`${kern} (gemeente ${g.naam})`]));
  return `<label class="lokkies"><span>📍 Plaats van de school</span><select aria-label="Plaats van de school" onchange="lokaalZet(this.value);${na}">
    <option value="">Geen plaats gekozen</option>${opties.map(([v,t])=>`<option value="${v}" ${lokaalCode(k)===v?'selected':''}>${esc(t)}</option>`).join('')}</select></label>
    <p class="zacht klein" style="margin:4px 0 0">Staat uw plaats er niet bij? Laat het weten via <a href="#" onclick="go('contact');return false">Contact</a>, dan voegen we hem toe. De keuze blijft op dit apparaat.</p>`;
}
// De lokale versie bij een lesbrief (in het lesbriefscherm, onder "Doen in de klas").
function lokaalLesHtml(l){
  const k=lokaalKeuze();
  if(!k) return `<div class="kaart lokaal geenprint"><b>📍 Lokale versie</b><p class="klein" style="margin:6px 0">Kies de plaats van uw school, dan krijgt deze opdracht een versie over uw eigen gemeente.</p>${lokaalKiesHtml(`go('lesbrief',{id:'${l.id}'})`)}</div>`;
  const t=lokaalVul(LOKAAL_OPDRACHT[l.taak][lokaalBand(l.niv)-1],k.g,k.kern);
  return `<div class="kaart lokaal"><b>📍 Lokale versie: ${esc(k.kern)} (gemeente ${esc(k.g.naam)})</b><p style="margin:6px 0 0">${esc(t)}</p>
    <p class="zacht klein geenprint" style="margin:8px 0 0">Feiten over de gemeente gecontroleerd op ${esc(new Date(k.g.gecontroleerd).toLocaleDateString('nl-NL'))}. <a href="#" onclick="lokaalZet('');go('lesbrief',{id:'${l.id}'});return false">Andere plaats kiezen</a></p></div>`;
}

// ---------- oefenen: Mijn gemeente ----------
let LQ=null;
function lokaalStart(){
  const k=lokaalKeuze(); if(!k){ go('lokaal'); return }
  const niv=(S&&S.niv)||6, alle=lokaleVragen(k.g,k.kern,niv);
  // afwisselen: nooit meer dan twee keer achter elkaar dezelfde vorm (KWALITEIT.md)
  const mc=shuffle(alle.filter(q=>q.vorm==='mc')), tik=shuffle(alle.filter(q=>q.vorm==='tik')), rij=[];
  while(rij.length<8&&(mc.length||tik.length)){ const laatste2=rij.slice(-2).map(q=>q.vorm).join(); rij.push(laatste2==='mc,mc'&&tik.length?tik.shift():mc.length?mc.shift():tik.shift()) }
  LQ={k,rij:rij.map(q=>Object.assign({},q,{opts:q.vorm==='mc'?shuffle([q.goed].concat(q.fout)):q.woorden})),i:0,goed:0,keuze:[],klaar:false};
  go('lokaalQuiz');
}
SCHERMEN.lokaal=function(){
  const k=lokaalKeuze();
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go(S&&S.naam?'home':'lesbrieven')">← Terug</button><h1>Mijn gemeente</h1></div>
   <div class="kaart"><p style="margin-top:0">Wie beslist er in jouw dorp of stad? Oefen met vragen over je eigen gemeente: de burgemeester, de gemeenteraad, de provincie en het waterschap.</p>
   ${lokaalKiesHtml("go('lokaal')")}
   ${k?`<div class="voet" style="justify-content:flex-start"><button class="knop" onclick="lokaalStart()">Oefen met ${esc(k.kern)}</button></div>${lokaalActueel(k.g)?'':'<p class="zacht klein">Sommige vragen staan even uit, omdat de gegevens over de gemeente opnieuw gecontroleerd moeten worden.</p>'}`:''}</div></div>${VOET()}`;
};
SCHERMEN.lokaalQuiz=function(){
  if(!LQ||!LQ.rij.length) return SCHERMEN.lokaal();
  if(LQ.i>=LQ.rij.length) return `<div class="wrap smal"><div class="kaart mid"><div class="groot">📍</div><h2 style="margin-top:0">${LQ.goed} van de ${LQ.rij.length} goed</h2><p class="zacht">Je weet nu meer over wie er beslist in ${esc(LQ.k.kern)}.</p><div class="voet" style="justify-content:center"><button class="knop" onclick="lokaalStart()">Nog een keer</button><button class="knop zacht" onclick="go(S&&S.naam?'home':'lokaal')">Klaar</button></div></div></div>`;
  const q=LQ.rij[LQ.i], tik=q.vorm==='tik';
  const cls=(o,j)=>{ if(!LQ.klaar) return LQ.keuze.includes(j)?'kies':''; const g=tik?q.goed.includes(o):o===q.goed; return g?'goed':LQ.keuze.includes(j)?'fout':'' };
  return `<div class="wrap smal"><div class="kaart"><span class="eyebrow" style="color:var(--knop)">Mijn gemeente · vraag ${LQ.i+1} van ${LQ.rij.length}</span>
   <h2 style="margin:8px 0 14px">${esc(q.vraag)}</h2>${tik?'<p class="zacht klein" style="margin-top:-6px">Tik alles wat klopt en kies dan Controleer.</p>':''}
   <div class="opties">${q.opts.map((o,j)=>`<button class="optie ${cls(o,j)}" ${LQ.klaar?'disabled':''} onclick="lokaalKies(${j})"><span>${esc(o)}</span></button>`).join('')}</div>
   ${LQ.klaar?`<p class="lokfb ${LQ.ok?'goed':'fout'}"><b>${LQ.ok?'Goed!':'Niet helemaal.'}</b> ${esc(q.uitleg)}</p>`:''}
   <div class="voet">${LQ.klaar?`<button class="knop" onclick="LQ.i++;LQ.klaar=false;LQ.keuze=[];go('lokaalQuiz')">Volgende →</button>`:tik?`<button class="knop" ${LQ.keuze.length?'':'disabled'} onclick="lokaalControleer()">Controleer</button>`:''}</div></div></div>`;
};
function lokaalKies(j){ const q=LQ.rij[LQ.i]; if(LQ.klaar) return;
  if(q.vorm==='tik'){ LQ.keuze=LQ.keuze.includes(j)?LQ.keuze.filter(x=>x!==j):LQ.keuze.concat(j); go('lokaalQuiz'); return }
  LQ.keuze=[j]; lokaalControleer() }
function lokaalControleer(){ const q=LQ.rij[LQ.i];
  const ok=q.vorm==='tik'?(LQ.keuze.length===q.goed.length&&LQ.keuze.every(j=>q.goed.includes(q.opts[j]))):q.opts[LQ.keuze[0]]===q.goed;
  LQ.ok=ok; if(ok) LQ.goed++; LQ.klaar=true; go('lokaalQuiz') }

// ===== Burgerschap op Niveau · klassenopdrachten (lesbrieven) =====
// Vijf per niveau, één per burgerschapstaak, zodat de leerkracht kan kiezen welke hij aanbiedt. Elke lesbrief volgt dezelfde
// cyclus (zie DIDACTIEK.md): 1) oefenen in de app (kennis ophalen), 2) doen in de klas (ervaren), 3) bespreken in een open
// gesprek, 4) terugblikken in de app (reflectie). De app voegt stap 1 en 4 zelf toe; hier staan de stappen in de klas.
// De vijf taken volgen de burgerschapstaken van Ten Dam e.a. (2011), aangevuld met digitaal burgerschap (kerndoel 24/23):
//   A democratisch handelen · B omgaan met verschillen · C omgaan met conflicten en dilemma's
//   D maatschappelijk verantwoord handelen · E media en informatie
// Velden: id, niv, taak, th (thema voor de oefenset; of dom = heel domein), titel, vorm (werkvorm), duur (minuten),
// kd (kerndoelen), doel (succescriterium voor de leerling), nodig, stap (stappen in de klas), vraag (doorvraagvragen),
// kijk (kijkwijzer: wat zie je als het lukt), mak (makkelijker), moe (moeilijker), gevoelig (gespreksaanpak erbij).
const LESTAKEN = {
  A:{naam:'Democratisch handelen',ic:'🗳️',uitleg:'samen beslissen, meepraten en de uitslag accepteren'},
  B:{naam:'Omgaan met verschillen',ic:'🌈',uitleg:'identiteit, diversiteit en gelijkwaardigheid'},
  C:{naam:'Omgaan met conflicten en dilemma\'s',ic:'⚖️',uitleg:'ruzie oplossen, recht en botsende waarden'},
  D:{naam:'Verantwoordelijkheid nemen',ic:'🙋',uitleg:'bijdragen aan de klas, de buurt en de samenleving'},
  E:{naam:'Media en informatie',ic:'📱',uitleg:'nieuws, online gedrag en betrouwbaarheid'}
};
// Gespreksregels voor elk klassengesprek (open klasklimaat, Campbell 2008; Hess & McAvoy 2015).
const GESPREKSREGELS = {
  jong:['Eén persoon praat, de rest luistert.','Je mag zeggen wat je vindt.','We lachen niemand uit.','Je mag van mening veranderen.'],
  oud:['Eén persoon praat tegelijk; we laten elkaar uitpraten.','Je reageert op wat iemand zegt, niet op wie iemand is.','Je onderbouwt je mening met een argument.','Je mag van mening veranderen; dat is geen zwakte.','Wat persoonlijk is, blijft in de klas.']
};
// Bij gevoelige onderwerpen (geloof, afkomst, discriminatie, seksuele diversiteit, conflicten in de wereld).
const GEVOELIG = 'Gevoelig onderwerp. Spreek vooraf de gespreksregels af. Niemand hoeft iets persoonlijks te vertellen. Bij open vragen (waarover redelijke mensen verschillen) blijf je als leerkracht neutraal; bij de basiswaarden van de rechtsstaat (gelijkwaardigheid, geen geweld, geen discriminatie) niet. Merk je dat het gesprek schuurt, benoem dat, vat samen wat je hoort en kom er later op terug.';
const LESBRIEVEN = [];
const LB = {};
function lesbrief(l){ l.duur=l.duur||25; LESBRIEVEN.push(l); LB[l.id]=l; return l }

// ---------------- Niveau 1 · groep 3 ----------------
lesbrief({id:'1a',niv:1,taak:'A',th:'regels',titel:'Onze klassenregels',vorm:'Kringgesprek en stemmen met stickers',duur:30,kd:'po 19A, 21A',
  doel:'Ik kan een regel voor de klas bedenken en meestemmen.',
  nodig:'Groot vel papier, stiften, drie stickers per kind.',
  stap:['Start: vraag in de kring wanneer het fijn is in de klas en wanneer niet. Schrijf of teken de antwoorden op het bord.',
    'Doen: elk tweetal bedenkt één regel die helpt. Teken de regels op het vel.',
    'Stemmen: elk kind plakt drie stickers bij de regels die het belangrijk vindt. Tel samen.',
    'Afspreken: de vijf regels met de meeste stickers worden de klassenregels. Zet ze op een poster in de klas.'],
  vraag:['Waarom helpt deze regel?','Wat doen we als iemand de regel vergeet?','Jouw regel won niet. Hoe voelt dat, en doe je toch mee?'],
  kijk:['Kinderen noemen een regel en zeggen waarom die helpt.','Kinderen tellen mee en accepteren de uitslag.'],
  mak:'Kies samen uit vier regels die de leerkracht al getekend heeft.',
  moe:'Laat kinderen bij elke regel een plaatje maken van wat je dan doet.'});
lesbrief({id:'1b',niv:1,taak:'B',th:'diversiteit',titel:'Ik ook!',vorm:'Bewegend kringspel',duur:20,kd:'po 20B',
  doel:'Ik kan vertellen waarin ik anders ben en waarin ik hetzelfde ben.',
  nodig:'Een kring met stoelen, één stoel minder dan kinderen.',
  stap:['Start: de leerkracht staat in het midden en zegt iets over zichzelf, zoals: ik hou van pannenkoeken.',
    'Doen: wie dat ook heeft, staat op en zoekt een nieuwe stoel. Wie overblijft, staat in het midden en zegt iets nieuws.',
    'Bespreken: wat had bijna iedereen hetzelfde? Wat had maar een paar kinderen?',
    'Afsluiten: iedereen is anders en toch horen we bij elkaar. Noem samen drie dingen die de hele klas deelt.'],
  vraag:['Was er iets wat alleen jij had? Hoe voelde dat?','Waarom is het fijn dat niet iedereen hetzelfde is?'],
  kijk:['Kinderen noemen iets over zichzelf.','Kinderen reageren vriendelijk op verschillen.'],
  mak:'Werk met plaatjes: kinderen staan op bij een plaatje dat bij hen past.',
  moe:'Laat kinderen na afloop een tekening maken: dit heb ik met de klas gemeen, en dit is van mij.',
  gevoelig:true});
lesbrief({id:'1c',niv:1,taak:'C',th:'dialoog',titel:'Stop, praat, kies',vorm:'Rollenspel met handpoppen',duur:25,kd:'po 19A, 20A',
  doel:'Ik kan een ruzie oplossen in drie stappen: stop, praat, kies.',
  nodig:'Twee handpoppen of knuffels, een groot stoplicht (rood, oranje, groen) op het bord.',
  stap:['Start: speel met de poppen een ruzie over een bal. Vraag: wat gaat hier mis?',
    'Uitleg: rood is stop en rustig worden, oranje is praten en luisteren, groen is samen een oplossing kiezen.',
    'Doen: tweetallen spelen een ruzie na (de bal, de schommel, de beste stoel) en lopen de drie kleuren af.',
    'Laten zien: twee of drie tweetallen spelen het voor. De klas zegt bij welke kleur ze zijn.'],
  vraag:['Wat helpt jou om rustig te worden?','Welke oplossing was eerlijk voor allebei?'],
  kijk:['Kinderen noemen de drie stappen.','Kinderen luisteren naar de ander voordat ze een oplossing kiezen.'],
  mak:'De leerkracht speelt mee als derde pop die helpt.',
  moe:'Kinderen bedenken zelf twee verschillende oplossingen en kiezen de beste.'});
lesbrief({id:'1d',niv:1,taak:'D',th:'meedoen',titel:'Helpers in de klas',vorm:'Takenbord en weekafsluiting',duur:20,kd:'po 21B',
  doel:'Ik kan een taak doen die de hele klas helpt.',
  nodig:'Takenbord met plaatjes (planten, bord, deur, lijnen, opruimen), knijpers met namen.',
  stap:['Start: vraag welke klusjes er in de klas zijn. Maak samen een lijst met plaatjes.',
    'Doen: elk kind krijgt een week lang een taak op het takenbord.',
    'Bespreken (na een week): wat ging goed? Wat merkte de klas van jouw taak?',
    'Wisselen: de taken schuiven door. Zo doet iedereen alles een keer.'],
  vraag:['Wat gebeurt er als niemand de planten water geeft?','Wie heeft jou deze week geholpen?'],
  kijk:['Kinderen doen hun taak zonder dat het gevraagd wordt.','Kinderen kunnen zeggen voor wie hun taak goed is.'],
  mak:'Doe de taken eerst in tweetallen.',
  moe:'Laat de klas zelf een nieuwe taak bedenken die nog ontbreekt.'});
lesbrief({id:'1e',niv:1,taak:'E',th:'online',titel:'Wat deel je wel en niet?',vorm:'Sorteren in twee hoepels',duur:20,kd:'po 24',
  doel:'Ik weet wat ik geheimhoud als ik online ben.',
  nodig:'Twee hoepels of twee vakken op de vloer, plaatjeskaarten (huis, sleutel, telefoon, tekening, lievelingsdier, foto van een vriend).',
  stap:['Start: vraag wie weleens op een tablet of telefoon speelt. Wat doe je dan?',
    'Doen: kinderen leggen de kaarten in de hoepel Mag je delen of Houd je geheim.',
    'Bespreken: waarom houd je je adres en je wachtwoord geheim? En een foto van een vriend: wie moet je dat eerst vragen?',
    'Afspreken: maak samen de regel: twijfel je, vraag het een volwassene.'],
  vraag:['Iemand die je niet kent vraagt waar je woont. Wat doe je?','Waarom vraag je eerst of je een foto van een ander mag delen?'],
  kijk:['Kinderen leggen adres, wachtwoord en telefoonnummer bij Houd je geheim.','Kinderen noemen een volwassene die ze om hulp kunnen vragen.'],
  mak:'Werk met vier kaarten en doe het klassikaal.',
  moe:'Kinderen bedenken zelf een kaart voor elke hoepel.'});

// ---------------- Niveau 2 · groep 4 ----------------
lesbrief({id:'2a',niv:2,taak:'A',th:'inspraak',titel:'De klassenvergadering',vorm:'Vergadering met agenda en stemming',duur:30,kd:'po 19A, 21A',
  doel:'Ik kan een voorstel doen, luisteren naar anderen en de uitslag accepteren.',
  nodig:'Ideeënbus of briefjes, bord met een agenda (drie punten), voorzittershamer of klokje.',
  stap:['Voorbereiden: kinderen stoppen een week lang ideeën in de ideeënbus. De leerkracht kiest er drie voor de agenda.',
    'Doen: de leerkracht is voorzitter. Per punt vertelt de indiener het idee, twee kinderen reageren, daarna stemmen met handopsteken.',
    'Uitslag: schrijf de besluiten op het bord. Wie gaat wat doen?',
    'Volgende keer: een kind is voorzitter met hulp van de leerkracht.'],
  vraag:['Wat is het verschil tussen meepraten en meebeslissen?','Hoe zorg je dat ook stille kinderen iets kunnen zeggen?','Wat doe je als jouw idee niet gekozen is?'],
  kijk:['Kinderen wachten op hun beurt en reageren op elkaar.','Kinderen accepteren de uitslag, ook als hun idee niet won.'],
  mak:'Eén agendapunt en een keuze uit twee.',
  moe:'Een kind is voorzitter en een ander kind schrijft de besluiten op.'});
lesbrief({id:'2b',niv:2,taak:'B',th:'identiteit',titel:'Mijn rugzak',vorm:'Tekenen en kringgesprek',duur:30,kd:'po 20B',
  doel:'Ik kan vertellen wat ik van thuis meeneem, en ik luister naar wat anderen meenemen.',
  nodig:'Werkblad met een grote rugzak, kleurpotloden.',
  stap:['Start: de leerkracht laat een eigen rugzak zien met drie dingen die bij hem of haar horen (een foto van een feest, een lievelingseten, een woord uit een andere taal).',
    'Doen: kinderen tekenen in hun rugzak drie dingen van thuis: een feest, een eten, een woord of een gewoonte.',
    'Delen: in groepjes van vier vertelt ieder over één ding. De anderen stellen één vraag.',
    'Bespreken: wat was hetzelfde in jullie groepje, en wat was anders?'],
  vraag:['Wat heb je geleerd over een klasgenoot?','Waarom vieren mensen verschillende feesten?'],
  kijk:['Kinderen vertellen over zichzelf zonder zich te schamen.','Kinderen stellen een nieuwsgierige vraag aan een ander.'],
  mak:'Teken één ding in plaats van drie.',
  moe:'Maak met de klas een overzicht: welke feesten en talen zijn er in onze klas?',
  gevoelig:true});
lesbrief({id:'2c',niv:2,taak:'C',th:'basiswaarden',titel:'Eerlijk delen',vorm:'Verdeelspel in groepjes',duur:25,kd:'po 20A',
  doel:'Ik kan uitleggen waarom eerlijk delen niet altijd betekent dat iedereen evenveel krijgt.',
  nodig:'Per groepje twaalf fiches of knikkers en drie situatiekaarten.',
  stap:['Start: verdeel twaalf fiches over vier kinderen. Iedereen krijgt er drie. Is dat eerlijk?',
    'Doen: elk groepje krijgt een situatiekaart, bijvoorbeeld: één kind heeft vandaag geen lunch bij zich, of: één kind heeft het meeste werk gedaan. Hoe verdelen jullie nu?',
    'Laten zien: elk groepje vertelt welke verdeling ze kozen en waarom.',
    'Bespreken: soms is gelijk eerlijk, soms krijgt wie meer nodig heeft meer. Dat heet solidariteit.'],
  vraag:['Wanneer is gelijk verdelen eerlijk?','Wanneer is het eerlijk dat iemand meer krijgt?'],
  kijk:['Kinderen geven een reden voor hun verdeling.','Kinderen luisteren naar een andere verdeling en zeggen wat ze daarvan vinden.'],
  mak:'Werk met één situatiekaart, klassikaal.',
  moe:'Laat groepjes zelf een situatie bedenken waarin gelijk verdelen niet eerlijk is.'});
lesbrief({id:'2d',niv:2,taak:'D',th:'mensenrechten',titel:'Kinderrechten-detective',vorm:'Platenspeurtocht in tweetallen',duur:25,kd:'po 20A, 21B',
  doel:'Ik kan op een plaat een kinderrecht herkennen.',
  nodig:'Acht platen of foto\'s (school, dokter, spelen, eten, een eigen naam, een huis, veilig zijn, je mening zeggen), kaartjes met de rechten.',
  stap:['Start: vertel dat elk kind op de wereld rechten heeft. Die staan in het Kinderrechtenverdrag.',
    'Doen: tweetallen lopen langs de platen en leggen bij elke plaat het goede kaartje.',
    'Bespreken: welk recht vind jij het belangrijkst? Waar op de wereld hebben kinderen dit recht nog niet?',
    'Afsluiten: wie zorgt ervoor dat kinderen hun rechten krijgen? Ouders, school en de overheid.'],
  vraag:['Welk recht zie je in onze klas?','Wat kun jij doen als een kind een recht niet krijgt?'],
  kijk:['Kinderen koppelen een plaat aan het goede recht.','Kinderen noemen wie voor dat recht zorgt.'],
  mak:'Werk met vier platen.',
  moe:'Tweetallen maken zelf een plaat bij een recht dat nog niet hing.'});
lesbrief({id:'2e',niv:2,taak:'E',th:'geld',titel:'Wat wil de reclame?',vorm:'Verpakkingen onderzoeken',duur:25,kd:'po 21B, 24',
  doel:'Ik kan herkennen dat reclame wil dat ik iets koop.',
  nodig:'Lege verpakkingen (ontbijtgranen, snoep, speelgoed), of foto\'s ervan.',
  stap:['Start: laat een verpakking zien. Wat valt je op? Kleuren, een figuurtje, een cadeautje erbij?',
    'Doen: groepjes onderzoeken twee verpakkingen. Wat wil de maker dat jij denkt? Wat staat er echt in?',
    'Delen: elk groepje vertelt één truc van de reclame.',
    'Bespreken: reclame is niet verboden. Maar je mag zelf kiezen. Sparen, kopen of niet kopen.'],
  vraag:['Waarom staat er een stripfiguur op de doos?','Wil je het nog steeds hebben als het cadeautje er niet bij zit?'],
  kijk:['Kinderen noemen een truc van reclame.','Kinderen kunnen zeggen dat ze zelf mogen kiezen.'],
  mak:'Bekijk één verpakking samen.',
  moe:'Groepjes ontwerpen een eerlijke verpakking zonder trucjes.'});

// ---------------- Niveau 3 · groep 5 ----------------
lesbrief({id:'3a',niv:3,taak:'A',th:'inspraak',titel:'Een brief aan de gemeente',vorm:'Buurtonderzoek en brief schrijven',duur:45,kd:'po 21A, 21B',
  doel:'Ik kan een voorstel voor de buurt opschrijven met een goede reden.',
  nodig:'Foto\'s van de buurt rond school (of een korte wandeling), schrijfkader voor een brief.',
  stap:['Start: bekijk foto\'s van de buurt. Wat is fijn? Wat kan beter? Denk aan spelen, oversteken, afval.',
    'Kiezen: elk groepje kiest één punt en stemt in de klas welk punt de klasbrief wordt.',
    'Doen: schrijf samen een brief met het schrijfkader: wat is het probleem, wat is ons idee, waarom helpt het.',
    'Versturen: de leerkracht stuurt de brief naar de gemeente of nodigt een raadslid uit voor een antwoord.'],
  vraag:['Waarom schrijf je aan de gemeente en niet aan de koning?','Wat is een goede reden die de gemeente overtuigt?'],
  kijk:['De brief heeft een probleem, een voorstel en een reden.','Kinderen leggen uit dat de gemeente over de buurt beslist.'],
  mak:'De leerkracht schrijft de brief op het bord en de klas vult aan.',
  moe:'Groepjes schrijven elk een eigen brief en kiezen samen de sterkste.'});
lesbrief({id:'3b',niv:3,taak:'B',th:'diversiteit',titel:'Weet je het zeker?',vorm:'Stellingen sorteren in drie stapels',duur:30,kd:'po 20B',
  doel:'Ik kan het verschil uitleggen tussen een feit, een mening en een vooroordeel.',
  nodig:'Kaartjes met zinnen, zoals: in onze klas zitten 26 kinderen; voetbal is leuk; alle meisjes zijn slecht in voetbal.',
  stap:['Start: lees twee zinnen voor. Welke is waar voor iedereen, en welke is iets wat iemand vindt?',
    'Doen: groepjes sorteren de kaartjes op drie stapels: feit, mening, vooroordeel over een hele groep.',
    'Bespreken: wat maakt een vooroordeel? Het zegt iets over een hele groep, terwijl je de mensen niet kent.',
    'Ombouwen: maak van een vooroordeel een eerlijke zin, bijvoorbeeld: sommige meisjes voetballen heel goed.'],
  vraag:['Hoe voelt het als iemand een vooroordeel over jou heeft?','Hoe kun je checken of iets een feit is?'],
  kijk:['Kinderen leggen de kaartjes goed en geven een reden.','Kinderen kunnen een vooroordeel ombouwen tot een eerlijke zin.'],
  mak:'Begin met twee stapels: feit of mening.',
  moe:'Groepjes schrijven zelf een feit, een mening en een vooroordeel voor een ander groepje.',
  gevoelig:true});
lesbrief({id:'3c',niv:3,taak:'C',th:'regels',titel:'Regel of wet?',vorm:'Sorteren en kringgesprek',duur:30,kd:'po 20A',
  doel:'Ik kan uitleggen wie regels en wetten maakt en wat er gebeurt als je je er niet aan houdt.',
  nodig:'Kaartjes met regels (handen wassen voor het eten, niet door rood fietsen, telefoon in je tas, niet stelen, op tijd naar bed).',
  stap:['Start: vraag welke regels er thuis gelden. Zijn die bij iedereen hetzelfde?',
    'Doen: tweetallen leggen elk kaartje bij thuis, school of wet (voor iedereen in Nederland).',
    'Bespreken: wie maakt de wet? Wat gebeurt er als je een wet overtreedt? En een thuisregel?',
    'Toepassen: bedenk een nieuwe schoolregel en zeg wie die mag maken.'],
  vraag:['Waarom geldt een wet voor iedereen, ook voor de burgemeester?','Is een regel altijd eerlijk?'],
  kijk:['Kinderen sorteren de kaartjes goed.','Kinderen noemen dat de politiek wetten maakt en dat iedereen zich eraan moet houden.'],
  mak:'Sorteer klassikaal met vijf kaartjes.',
  moe:'Bedenk een regel die je zou willen veranderen en zeg hoe je dat zou aanpakken.'});
lesbrief({id:'3d',niv:3,taak:'D',th:'geld',titel:'Mijn zakgeldplan',vorm:'Rekenen en kiezen in tweetallen',duur:30,kd:'po 21B',
  doel:'Ik kan een plan maken voor mijn geld: uitgeven, sparen en geven.',
  nodig:'Werkblad met drie potjes (uitgeven, sparen, geven), speelgeld of fiches.',
  stap:['Start: stel dat je vijf euro per week krijgt. Wat doe je ermee?',
    'Doen: tweetallen verdelen het geld over drie potjes en schrijven op waarvoor.',
    'Rekenen: hoeveel weken moet je sparen voor iets van twintig euro?',
    'Bespreken: waarom geven sommige mensen geld aan een goed doel? Wat is een goed doel voor jullie?'],
  vraag:['Wat gebeurt er als je alles meteen uitgeeft?','Waarom is sparen soms moeilijk?'],
  kijk:['Het plan klopt: de potjes samen zijn vijf euro.','Kinderen leggen een keuze uit.'],
  mak:'Werk met twee potjes: uitgeven en sparen.',
  moe:'Voeg een onverwachte uitgave toe (je fiets is kapot) en pas het plan aan.'});
lesbrief({id:'3e',niv:3,taak:'E',dom:'N',titel:'Feit of mening in het nieuws',vorm:'Koppen onderzoeken in groepjes',duur:30,kd:'po 24',
  doel:'Ik kan in een nieuwsbericht een feit en een mening aanwijzen.',
  nodig:'Vijf korte berichten uit een kinderkrant of kindernieuwssite, markeerstiften in twee kleuren.',
  stap:['Start: lees een kort bericht voor. Wat is er echt gebeurd? Wat vindt iemand ervan?',
    'Doen: groepjes kleuren in hun bericht feiten geel en meningen groen.',
    'Delen: elk groepje leest één feit en één mening voor. Klopt het?',
    'Bespreken: een goed nieuwsbericht vertelt vooral feiten. Meningen staan erbij met wie het zegt.'],
  vraag:['Hoe weet je dat iets een feit is?','Waarom zet een journalist erbij wie een mening heeft?'],
  kijk:['Kinderen kleuren de meeste feiten en meningen goed.','Kinderen noemen wie de mening heeft.'],
  mak:'Gebruik één bericht en doe het klassikaal op het digibord.',
  moe:'Groepjes schrijven zelf een bericht met drie feiten en één mening.'});

// ---------------- Niveau 4 · groep 6 ----------------
lesbrief({id:'4a',niv:4,taak:'A',th:'bestuur',titel:'De gemeenteraad beslist',vorm:'Rollenspel gemeenteraad',duur:45,kd:'po 21A',
  doel:'Ik kan uitleggen hoe de gemeenteraad een besluit neemt.',
  nodig:'Rolkaarten: burgemeester (voorzitter), wethouder, raadsleden van drie partijen, insprekers (buurtbewoners, ondernemer, kinderen).',
  stap:['Start: de gemeente heeft één stuk grond. Komt er een speeltuin of een parkeerplaats?',
    'Voorbereiden: groepjes lezen hun rolkaart en bedenken twee argumenten.',
    'Raadsvergadering: de wethouder doet een voorstel, de insprekers spreken in, de raadsleden debatteren en stemmen.',
    'Bespreken: wie had de meeste invloed? Waarom luisteren raadsleden naar insprekers?'],
  vraag:['Wat is het verschil tussen de gemeenteraad en de burgemeester?','Hoe kunnen kinderen in het echt invloed hebben op de gemeente?'],
  kijk:['Leerlingen spelen hun rol met argumenten.','Leerlingen leggen uit dat de raad beslist en het college uitvoert.'],
  mak:'De leerkracht leidt de vergadering en geeft de argumenten op kaartjes.',
  moe:'Laat leerlingen een compromis zoeken: kan het allebei?'});
lesbrief({id:'4b',niv:4,taak:'B',th:'grondrechten',titel:'Artikel 1 in de klas',vorm:'Situaties beoordelen op een lijn',duur:30,kd:'po 20A, 20B',
  doel:'Ik kan uitleggen wat artikel 1 van de Grondwet betekent en het herkennen in een situatie.',
  nodig:'Artikel 1 groot op het bord, zes situatiekaarten, een lijn op de vloer (eerlijk – niet eerlijk).',
  stap:['Start: lees artikel 1 samen in gewone woorden: iedereen in Nederland wordt in gelijke gevallen gelijk behandeld.',
    'Doen: lees een situatie voor (bijvoorbeeld: een kind mag niet meedoen met de voetbalclub vanwege zijn geloof). Leerlingen gaan op de lijn staan.',
    'Bespreken: vraag een paar leerlingen waarom ze daar staan. Mag je van plek wisselen na een goed argument?',
    'Afsluiten: wanneer is iets ongelijk behandelen en wanneer is het een eerlijk verschil (zoals een kinderprijs bij de bioscoop)?'],
  vraag:['Wat betekent in gelijke gevallen?','Waar kun je naartoe als je ongelijk behandeld wordt?'],
  kijk:['Leerlingen gebruiken artikel 1 als argument.','Leerlingen zien het verschil tussen discriminatie en een eerlijk verschil.'],
  mak:'Drie duidelijke situaties en een lijn met twee kanten: mag wel, mag niet.',
  moe:'Leerlingen bedenken zelf een situatie waarbij de klas het oneens is.',
  gevoelig:true});
lesbrief({id:'4c',niv:4,taak:'C',th:'discriminatie',titel:'Plagen of pesten?',vorm:'Situatiekaarten en de rol van omstanders',duur:30,kd:'po 19A, 20B',
  doel:'Ik kan het verschil tussen plagen en pesten uitleggen en weet wat ik als omstander kan doen.',
  nodig:'Situatiekaarten, poster met vier rollen (pester, gepeste, meeloper, helper).',
  stap:['Start: plagen is voor de lol en kan over en weer. Pesten gebeurt steeds weer en doet pijn. Vraag om voorbeelden zonder namen.',
    'Doen: groepjes lezen een situatie en beslissen: plagen of pesten? Wie zijn de omstanders?',
    'Oefenen: speel de situatie opnieuw, nu met een helper. Wat zegt of doet die?',
    'Afspreken: maak een klassenlijst: zo help je als je pesten ziet.'],
  vraag:['Waarom doen omstanders soms niets?','Wat kun je doen als je het eng vindt om in te grijpen?'],
  kijk:['Leerlingen gebruiken de kenmerken van pesten (steeds weer, macht, pijn).','Leerlingen noemen minstens twee manieren om te helpen.'],
  mak:'Werk met twee duidelijke situaties klassikaal.',
  moe:'Groepjes schrijven een situatie waarin pesten online gebeurt.',
  gevoelig:true});
lesbrief({id:'4d',niv:4,taak:'D',th:'duurzaam',titel:'Het afvalonderzoek',vorm:'Onderzoek en voorstel',duur:45,kd:'po 21B',
  doel:'Ik kan met gegevens laten zien hoeveel afval we maken en een voorstel doen.',
  nodig:'Afval van één schooldag (schoon), handschoenen, weegschaal, turflijst.',
  stap:['Start: hoeveel afval maakt onze klas op een dag? Laat leerlingen schatten.',
    'Doen: groepjes sorteren het afval (plastic, papier, gft, rest), wegen en turven.',
    'Verwerken: maak samen een staafdiagram op het bord.',
    'Voorstel: elk groepje bedenkt één maatregel. De klas stemt en probeert de winnende maatregel twee weken uit.'],
  vraag:['Welk afval kun je het makkelijkst voorkomen?','Wie moet iets doen: de kinderen, de school of de gemeente?'],
  kijk:['De gegevens kloppen met de turflijst.','Het voorstel past bij wat de klas heeft gemeten.'],
  mak:'Tel alleen het plastic.',
  moe:'Meet na twee weken opnieuw en vergelijk.'});
lesbrief({id:'4e',niv:4,taak:'E',th:'nieuws',titel:'Wij maken het nieuws',vorm:'Nieuwsbericht schrijven in redacties',duur:45,kd:'po 24',
  doel:'Ik kan een nieuwsbericht schrijven met de vijf w-vragen, en feiten en meningen gescheiden houden.',
  nodig:'Een gebeurtenis op school (sportdag, nieuwe leerling, plein), schrijfkader met wie, wat, waar, wanneer en waarom.',
  stap:['Start: bekijk een kort kindernieuwsbericht. Welke w-vragen worden beantwoord?',
    'Doen: redacties van vier leerlingen kiezen een schoolgebeurtenis en verzamelen feiten (interview een juf, conciërge of klasgenoot).',
    'Schrijven: het bericht beantwoordt de vijf w-vragen. Een mening staat erbij als citaat met wie het zegt.',
    'Nakijken: een andere redactie controleert met het schrijfkader.'],
  vraag:['Waarom is het belangrijk dat nieuws klopt?','Wat doe je als twee mensen iets anders vertellen?'],
  kijk:['Het bericht beantwoordt de vijf w-vragen.','Meningen staan erbij met de naam of rol van wie het zegt.'],
  mak:'Gebruik een bericht met open plekken die de leerlingen invullen.',
  moe:'Maak er een filmpje van één minuut van.'});

// ---------------- Niveau 5 · groep 7 ----------------
lesbrief({id:'5a',niv:5,taak:'A',th:'verkiezingen',titel:'De schoolverkiezing',vorm:'Verkiezingssimulatie met partijen',duur:60,kd:'po 21A',
  doel:'Ik kan uitleggen hoe verkiezingen werken: partijen, programma, debat, geheim stemmen en een coalitie.',
  nodig:'Vier partijen (groepjes), stembiljetten, een stemhokje (kartonnen scherm), een stembus.',
  stap:['Start: elke partij kiest een naam en drie plannen voor de school (bijvoorbeeld het plein, de pauze, de schoolreis).',
    'Campagne: elke partij maakt een poster en houdt een toespraak van één minuut.',
    'Debat en stemmen: twee stellingen, elke partij reageert. Daarna stemt iedereen geheim in het stemhokje.',
    'Uitslag en coalitie: tel de stemmen en verdeel tien zetels. Geen meerderheid? Partijen onderhandelen over een coalitie.'],
  vraag:['Waarom is stemmen geheim?','Waarom moeten partijen soms samenwerken na de verkiezingen?','Wat doet de partij die niet in de coalitie zit?'],
  kijk:['Partijen onderbouwen hun plannen met argumenten.','Leerlingen leggen uit wat een coalitie en de oppositie zijn.'],
  mak:'Twee partijen, geen coalitie.',
  moe:'Leerlingen rekenen de zetelverdeling zelf uit en schrijven een coalitieakkoord van vijf zinnen.'});
lesbrief({id:'5b',niv:5,taak:'B',th:'levensbeschouwing',titel:'Feesten en tradities',vorm:'Jaarkalender maken en interviewen',duur:45,kd:'po 20B',
  doel:'Ik kan vertellen wat verschillende feesten betekenen en wat ze met elkaar gemeen hebben.',
  nodig:'Grote jaarkalender, informatiekaarten over feesten (Kerstmis, Suikerfeest, Chanoeka, Divali, Pasen, Keti Koti, Koningsdag, verjaardag).',
  stap:['Start: welke feesten kennen jullie? Zet ze op de jaarkalender.',
    'Doen: groepjes lezen een informatiekaart en zoeken antwoord op: wat wordt er gevierd, hoe, en waarom is het belangrijk?',
    'Interview (vrijwillig): wie wil, vertelt over een feest dat thuis gevierd wordt. De anderen stellen open vragen.',
    'Bespreken: wat hebben de feesten gemeen? Samen eten, familie, herdenken, licht.'],
  vraag:['Waarom vieren mensen feesten?','Wat is het verschil tussen geloof en levensbeschouwing?'],
  kijk:['Leerlingen beschrijven een feest met feiten, zonder oordeel.','Leerlingen stellen open vragen aan elkaar.'],
  mak:'Werk met vier feesten.',
  moe:'Leerlingen vergelijken twee feesten in een tabel: overeenkomsten en verschillen.',
  gevoelig:true});
lesbrief({id:'5c',niv:5,taak:'C',th:'dilemma',titel:'Het dilemmalijntje',vorm:'Stellingenlijn met argumenten',duur:30,kd:'po 20A',
  doel:'Ik kan bij een dilemma argumenten van twee kanten noemen en een keuze uitleggen.',
  nodig:'Een lijn op de vloer met eens en oneens aan de uiteinden, drie dilemmakaarten.',
  stap:['Start: een dilemma is een lastige keuze tussen twee dingen die allebei belangrijk zijn. Geef een voorbeeld: je beste vriend spiekt bij de toets. Zeg je het tegen de juf?',
    'Doen: leerlingen kiezen een plek op de lijn. Twee leerlingen van elke kant geven een argument.',
    'Wisselen: wie door een argument twijfelt, mag een stap verschuiven. Vraag wat het zetje gaf.',
    'Bespreken: welke waarden botsen hier? Bijvoorbeeld vriendschap en eerlijkheid.'],
  vraag:['Welk argument van de andere kant vond je sterk?','Is er een oplossing waarbij je beide waarden een beetje recht doet?'],
  kijk:['Leerlingen noemen een argument van de andere kant.','Leerlingen benoemen welke twee waarden botsen.'],
  mak:'Eén dilemma en de leerkracht geeft voorbeeldargumenten.',
  moe:'Leerlingen bedenken zelf een dilemma uit hun eigen leven (zonder namen).'});
lesbrief({id:'5d',niv:5,taak:'D',th:'geld',titel:'Wat doet de overheid met ons geld?',vorm:'Begroting verdelen in groepjes',duur:45,kd:'po 21B',
  doel:'Ik kan uitleggen waarom we belasting betalen en dat de overheid moet kiezen waaraan ze het uitgeeft.',
  nodig:'Per groepje 100 fiches, een bord met vakken: onderwijs, zorg, uitkeringen en pensioenen, veiligheid en defensie, wegen en water, natuur en klimaat.',
  stap:['Start: wie betaalt de school, de dijken en de politie? Belasting: geld dat iedereen samen betaalt.',
    'Doen: elk groepje is een kabinet en verdeelt 100 fiches over de vakken. Schrijf bij elk vak één reden.',
    'Vergelijken: leg de verdelingen naast elkaar. Bekijk daarna samen de echte verdeling op rijksfinancien.nl.',
    'Bespreken: wat valt op? Waarom kiest de echte overheid zo?'],
  vraag:['Waarom moet een regering keuzes maken?','Wat gebeurt er als niemand belasting betaalt?'],
  kijk:['De keuzes zijn met redenen onderbouwd.','Leerlingen leggen uit wat belasting is en waarvoor die gebruikt wordt.'],
  mak:'Werk met vier vakken en tien fiches.',
  moe:'Halveer daarna het budget voor één vak: waar haal je het weg of hoe verhoog je de inkomsten?'});
lesbrief({id:'5e',niv:5,taak:'E',th:'desinfo',titel:'Nepnieuwsjagers',vorm:'Checklist toepassen in tweetallen',duur:40,kd:'po 24',
  doel:'Ik kan met een checklist nagaan of een bericht betrouwbaar is.',
  nodig:'Drie berichten (één echt, één misleidend, één satire), checklist: wie maakte het, wanneer, welke bron, kan ik het ergens anders vinden, klopt de foto?',
  stap:['Start: laat een opvallend bericht zien. Zou je het doorsturen?',
    'Doen: tweetallen lopen de checklist af voor elk bericht en geven het een stoplichtkleur.',
    'Laten zien: de leerkracht doet voor hoe je een foto omgekeerd opzoekt.',
    'Bespreken: waarom maken mensen nepnieuws? Om geld (klikken), om aandacht of om mensen te beïnvloeden.'],
  vraag:['Wat doe je als je twijfelt of iets klopt?','Waarom is het erg als nepnieuws snel gedeeld wordt?'],
  kijk:['Leerlingen gebruiken minstens drie vragen van de checklist.','Leerlingen herkennen het misleidende bericht en zeggen waarom.'],
  mak:'Werk klassikaal met één bericht.',
  moe:'Leerlingen zoeken zelf een twijfelachtig bericht en presenteren hun check.'});

// ---------------- Niveau 6 · groep 8 (eindniveau basisschool) ----------------
lesbrief({id:'6a',niv:6,taak:'A',th:'invloed',titel:'Invloed op de gemeente',vorm:'Actieplan in groepjes',duur:60,kd:'po 21A, 21B',
  doel:'Ik kan kiezen welke manier van invloed uitoefenen past bij een probleem, en die uitvoeren.',
  nodig:'Kaartjes met manieren: brief, petitie, inspreken bij de raad, demonstratie, media benaderen, kinderraad.',
  stap:['Start: kies samen een echt punt in de buurt of op school dat beter kan.',
    'Vergelijken: groepjes zetten de manieren op volgorde van snel tot sterk. Wat past bij ons punt, en wat mag wel en niet?',
    'Plan: maak een actieplan: doel, middel, wie benaderen we, wanneer.',
    'Uitvoeren: voer het plan uit (bijvoorbeeld een petitie op school of een brief aan de raad) en evalueer na een paar weken.'],
  vraag:['Welke grondrechten gebruik je als je een petitie start of demonstreert?','Wanneer is een actie niet meer in orde?'],
  kijk:['Leerlingen kiezen een middel dat past bij het doel.','Leerlingen noemen de grens: geen geweld en geen schade aan anderen.'],
  mak:'De klas kiest samen één middel en de leerkracht begeleidt.',
  moe:'Leerlingen vergelijken hun actie met een echte jongerenactie uit het nieuws.'});
lesbrief({id:'6b',niv:6,taak:'B',th:'migratie',titel:'Waarom mensen verhuizen',vorm:'Bronnenonderzoek en tijdlijn',duur:45,kd:'po 20B',
  doel:'Ik kan redenen voor migratie noemen en uitleggen hoe Nederland daardoor veranderd is.',
  nodig:'Bronkaarten met migratieverhalen uit verschillende tijden (Hugenoten, Indische Nederlanders, gastarbeiders, Surinamers, vluchtelingen uit Syrië en Oekraïne, Poolse arbeidsmigranten), een tijdlijn.',
  stap:['Start: vraag of iemand weleens verhuisd is. Waarom? Mensen verhuizen ook naar een ander land.',
    'Doen: groepjes lezen een bronkaart en vullen in: wanneer, waarvandaan, waarom (werk, vlucht, familie, studie).',
    'Tijdlijn: elk groepje plakt zijn kaart op de tijdlijn en vertelt kort.',
    'Bespreken: wat brachten deze groepen mee? Wat was moeilijk bij aankomst?'],
  vraag:['Wat is het verschil tussen een vluchteling en een arbeidsmigrant?','Wat helpt iemand om zich thuis te voelen in een nieuw land?'],
  kijk:['Leerlingen onderscheiden redenen voor migratie.','Leerlingen beschrijven het met feiten, zonder groepen te veroordelen.'],
  mak:'Werk met drie bronkaarten.',
  moe:'Leerlingen vergelijken twee migratiegroepen in een tabel.',
  gevoelig:true});
lesbrief({id:'6c',niv:6,taak:'C',th:'recht',titel:'Het rechtbankspel',vorm:'Rollenspel rechtszaak',duur:60,kd:'po 20A, 21A',
  doel:'Ik kan uitleggen wat de rechter, de officier van justitie en de advocaat doen, en waarom de rechter onafhankelijk is.',
  nodig:'Een eenvoudige zaak (een fiets is gestolen van het schoolplein, een verdachte zegt dat hij hem leende), rolkaarten, bewijskaarten.',
  stap:['Start: wie bepaalt of iemand schuldig is? Niet de politie en niet de buren, maar de rechter.',
    'Voorbereiden: groepjes zijn officier van justitie, advocaat, getuigen of rechter. Ze lezen hun kaart.',
    'Zitting: de officier vertelt wat er gebeurd zou zijn, de advocaat verdedigt, getuigen worden gehoord. De rechter overlegt en doet uitspraak.',
    'Bespreken: waarom heeft iedere verdachte recht op een advocaat? Waarom mag de minister de rechter niet vertellen wat hij moet beslissen?'],
  vraag:['Wat betekent onschuldig tot het tegendeel bewezen is?','Wat zou er gebeuren als de politie ook de rechter was?'],
  kijk:['Leerlingen spelen hun rol en gebruiken het bewijs.','Leerlingen leggen uit waarom de rechter onafhankelijk moet zijn.'],
  mak:'De leerkracht is rechter en leidt de zitting.',
  moe:'De rechter schrijft een uitspraak met overwegingen: wat is bewezen en waarom.'});
lesbrief({id:'6d',niv:6,taak:'D',th:'meedoen',titel:'Ons burgerschapsproject',vorm:'Project in vier stappen (meerdere lessen)',duur:120,kd:'po 21B',
  doel:'Ik kan samen met anderen een echt probleem aanpakken en laten zien wat we bereikt hebben.',
  nodig:'Projectkaart met vier stappen, contact met een organisatie in de buurt (buurthuis, voedselbank, zorgcentrum, natuurgroep).',
  stap:['Kiezen: groepjes kiezen een probleem dicht bij huis en zoeken uit wie er al aan werkt.',
    'Plan: wat willen we bereiken, wat gaan we doen, wie hebben we nodig, wanneer is het klaar?',
    'Doen: voer het plan uit, bijvoorbeeld een inzamelactie, een bezoek of een opruimactie.',
    'Presenteren: elk groepje laat zien wat ze deden, wat het opleverde en wat ze ervan leerden.'],
  vraag:['Wat leerde je over de mensen voor wie je het deed?','Wat zou je de volgende keer anders doen?'],
  kijk:['Het plan heeft een doel en een concrete actie.','Leerlingen reflecteren op hun eigen bijdrage.'],
  mak:'De klas doet één gezamenlijk project.',
  moe:'Leerlingen meten het effect: hoeveel is ingezameld, hoeveel mensen zijn bereikt?'});
lesbrief({id:'6e',niv:6,taak:'E',th:'desinfo',titel:'Echt of gemaakt met AI?',vorm:'Beeldonderzoek en afspraken maken',duur:40,kd:'po 24',
  doel:'Ik kan aanwijzingen noemen dat een beeld nep of met AI gemaakt kan zijn, en ik weet wat ik dan doe.',
  nodig:'Zes beelden (echte foto\'s, bewerkte foto\'s en AI-beelden), tips: kijk naar handen, tekst, schaduwen en de bron.',
  stap:['Start: laat twee beelden zien. Welke is echt? Hoe weet je dat?',
    'Doen: tweetallen beoordelen zes beelden en schrijven bij elk beeld hun aanwijzing.',
    'Uitkomst: de leerkracht vertelt welke echt zijn. Welke aanwijzingen werkten, welke niet?',
    'Afspreken: wat doe je met een nepbeeld van een klasgenoot of van een bekend persoon? Niet delen, melden, er met een volwassene over praten.'],
  vraag:['Waarom is een deepfake van een echt persoon schadelijk?','Waarom kun je niet altijd aan een beeld zien of het nep is?'],
  kijk:['Leerlingen noemen minstens twee aanwijzingen.','Leerlingen zeggen dat de bron checken het betrouwbaarst is.'],
  mak:'Werk met drie beelden klassikaal.',
  moe:'Leerlingen maken een poster met tips voor groep 5.'});

// ---------------- Niveau 7 · klas 1 ----------------
lesbrief({id:'7a',niv:7,taak:'A',th:'machten',titel:'Drie machten in balans',vorm:'Simulatie in drie groepen',duur:50,kd:'vo 20A',
  doel:'Ik kan met een voorbeeld uitleggen hoe de wetgevende, uitvoerende en rechterlijke macht elkaar controleren.',
  nodig:'Drie groepskaarten (wetgevend: regering en parlement, uitvoerend: regering en ministeries, rechterlijk: rechters), een wetsvoorstel (bijvoorbeeld: telefoonverbod op alle scholen).',
  stap:['Start: stel je voor dat één persoon de wetten maakt, uitvoert en ook rechter is. Wat kan er misgaan?',
    'Doen: groep 1 maakt de wet en stemt. Groep 2 bedenkt hoe de wet wordt uitgevoerd. Groep 3 krijgt een zaak van een leerling die vindt dat de wet te ver gaat.',
    'Botsing: de rechters beoordelen of de uitvoering binnen de wet en de Grondwet blijft. Wat gebeurt er als de regering het oneens is met de rechter?',
    'Bespreken: zet op het bord wie wie controleert.'],
  vraag:['Een Nederlandse rechter mag een wet van het parlement niet aan de Grondwet toetsen (artikel 120). Wat vind je daarvan?','Welke rol hebben de media en burgers als extra controle?'],
  kijk:['Leerlingen beschrijven de drie machten met hun taak.','Leerlingen geven een voorbeeld van controle tussen de machten.'],
  mak:'Werk met een schema dat half is ingevuld.',
  moe:'Vergelijk met een land waar de machten niet gescheiden zijn, aan de hand van een kort nieuwsbericht.'});
lesbrief({id:'7b',niv:7,taak:'B',th:'identiteit',titel:'Wie ben ik, en wie bepaalt dat?',vorm:'Identiteitscirkels en socialisatie',duur:45,kd:'vo 19B',
  doel:'Ik kan beschrijven uit welke delen mijn identiteit bestaat en wie daar invloed op heeft.',
  nodig:'Werkblad met cirkels (ik, gezin, vrienden, school, online, samenleving).',
  stap:['Start: noem vijf woorden die jou beschrijven. Welke daarvan heb je zelf gekozen?',
    'Doen: vul de cirkels in: wat leerde je van wie (socialisatoren)? Je hoeft niets in te vullen wat je niet wilt delen.',
    'In tweetallen: vergelijk je cirkels. Waar lijkt het op elkaar, waar niet?',
    'Bespreken: groepsdruk en rolmodellen. Wanneer pas je je aan en wanneer blijf je jezelf?'],
  vraag:['Hoe beïnvloeden sociale media wat je normaal vindt?','Wanneer is aanpassen aan de groep goed en wanneer niet?'],
  kijk:['Leerlingen noemen socialisatoren en hun invloed.','Leerlingen reflecteren op een eigen keuze.'],
  mak:'Drie cirkels in plaats van zes.',
  moe:'Leerlingen beschrijven hoe hun identiteit over vijf jaar anders kan zijn, en waardoor.',
  gevoelig:true});
lesbrief({id:'7c',niv:7,taak:'C',th:'grondrechten',titel:'Als grondrechten botsen',vorm:'Placemat met casussen',duur:45,kd:'vo 19A',
  doel:'Ik kan uitleggen hoe twee grondrechten kunnen botsen en hoe een rechter afweegt.',
  nodig:'Placemats, vier casussen (bijvoorbeeld: een demonstratie bij een moskee of kerk, een grap op sociale media die mensen beledigt, een school die geen hoofddoek wil, een privéfoto in de krant).',
  stap:['Start: noem drie grondrechten. Kunnen ze tegelijk gelden voor twee mensen die het oneens zijn?',
    'Doen: in groepjes van vier schrijft ieder op de placemat welke rechten botsen en wat hij zou beslissen.',
    'Samen: het groepje komt tot één afweging in het midden van de placemat, met argumenten.',
    'Vergelijken: de leerkracht vertelt hoe in vergelijkbare echte zaken is beslist. Waar verschilden jullie?'],
  vraag:['Waar ligt de grens van de vrijheid van meningsuiting?','Waarom zijn grondrechten niet onbeperkt?'],
  kijk:['Leerlingen noemen de botsende grondrechten bij naam.','De afweging noemt beide kanten.'],
  mak:'Werk met twee casussen en een woordenlijst.',
  moe:'Leerlingen zoeken het artikel uit de Grondwet erbij en citeren het.',
  gevoelig:true});
lesbrief({id:'7d',niv:7,taak:'D',th:'bestuur',titel:'De jongerenbegroting',vorm:'Burgerbegroting simuleren',duur:50,kd:'vo 20A, 20B',
  doel:'Ik kan voorstellen afwegen en met argumenten een keuze maken voor de gemeente.',
  nodig:'Fictief budget van € 100.000 voor jongeren, zes voorstellen met kosten (sportveld, jongerenwerker, gratis sporten, verlichting op het fietspad, skatebaan, huiswerkhulp).',
  stap:['Start: sommige gemeenten laten inwoners meebeslissen over een deel van het geld. Dat heet een burgerbegroting.',
    'Doen: groepjes kiezen voorstellen binnen het budget en schrijven waarom.',
    'Pitch: elk groepje verdedigt zijn keuze in één minuut.',
    'Besluit: de klas stemt. Bespreek wie profiteert en wie niet.'],
  vraag:['Hoe zorg je dat ook jongeren die niet meedoen gehoord worden?','Wat is het verschil tussen het algemeen belang en eigenbelang?'],
  kijk:['De keuzes passen binnen het budget.','Leerlingen wegen af wie er baat bij heeft.'],
  mak:'Drie voorstellen en een budget dat voor twee genoeg is.',
  moe:'Leerlingen sturen het winnende voorstel echt naar de jongerenraad of de gemeente.'});
lesbrief({id:'7e',niv:7,taak:'E',th:'beinvloeding',titel:'Het algoritme-experiment',vorm:'Vergelijken en verklaren',duur:45,kd:'vo 21, 23',
  doel:'Ik kan uitleggen hoe een algoritme bepaalt wat ik zie, en wat dat betekent voor mijn beeld van de wereld.',
  nodig:'Twee voorbereide tijdlijnen of zoekresultaten van fictieve gebruikers (schermafbeeldingen, geen eigen accounts), werkblad.',
  stap:['Start: waarom ziet iedereen een andere tijdlijn? Laat leerlingen raden.',
    'Doen: vergelijk de twee tijdlijnen. Wat weet het algoritme over deze gebruikers? Hoe verdient het platform eraan?',
    'Verklaren: maak een schema: kijkgedrag, gegevens, voorspelling, nieuwe video, meer kijken.',
    'Bespreken: wat zijn voordelen en nadelen? Wat kun je zelf doen (instellingen, andere bronnen, bewust volgen)?'],
  vraag:['Waarom is een filterbubbel een probleem voor een democratie?','Wie zou regels moeten maken voor algoritmes?'],
  kijk:['Het schema klopt.','Leerlingen noemen een eigen maatregel.'],
  mak:'Gebruik één tijdlijn en een ingevuld schema met gaten.',
  moe:'Leerlingen lezen een kort bericht over Europese regels voor grote platforms en vatten het samen.'});

// ---------------- Niveau 8 · klas 2 (eind onderbouw) ----------------
lesbrief({id:'8a',niv:8,taak:'A',th:'rijk',titel:'Lagerhuisdebat',vorm:'Debat met wisselende rollen',duur:50,kd:'vo 18A, 20A',
  doel:'Ik kan een standpunt verdedigen met argumenten en reageren op het argument van een ander.',
  nodig:'Een actuele stelling (bijvoorbeeld: stemrecht vanaf 16 jaar), opstelling met twee kanten, voorzitter.',
  stap:['Start: iedereen stemt vooraf met een handopsteken of een anonieme digitale peiling.',
    'Voorbereiden: de klas wordt verdeeld in voor en tegen, los van de eigen mening. Elke kant bereidt drie argumenten voor.',
    'Debat: de voorzitter geeft om beurten het woord. Na tien minuten wisselen de kanten.',
    'Afsluiten: iedereen stemt opnieuw. Bespreek wie van mening veranderde en door welk argument.'],
  vraag:['Was het lastig om een standpunt te verdedigen dat niet het jouwe is? Wat leerde je daarvan?','Wat is het verschil tussen een argument en een mening?'],
  kijk:['Leerlingen reageren op elkaars argumenten in plaats van eigen punten te herhalen.','De gespreksregels worden gevolgd.'],
  mak:'Geef kaartjes met argumenten die leerlingen kunnen gebruiken.',
  moe:'Leerlingen gebruiken een bron (cijfers of een onderzoek) bij elk argument.'});
lesbrief({id:'8b',niv:8,taak:'B',th:'discriminatie',titel:'Hoe een stereotype ontstaat',vorm:'Beeldanalyse en processchema',duur:45,kd:'vo 19B',
  doel:'Ik kan het proces van stereotype naar vooroordeel naar discriminatie beschrijven en doorbreken.',
  nodig:'Afbeeldingen uit reclame, films en nieuws waarin groepen worden afgebeeld, processchema (generaliseren, stereotype, vooroordeel, discriminatie, uitsluiting).',
  stap:['Start: hoe ziet een wetenschapper eruit? Laat leerlingen snel tekenen en vergelijk.',
    'Doen: groepjes analyseren twee afbeeldingen: welke groep, welk beeld, wat wordt weggelaten?',
    'Schema: plaats een voorbeeld in het processchema. Waar kun je het proces stoppen?',
    'Bespreken: wat doet het met mensen als ze steeds op één manier worden afgebeeld?'],
  vraag:['Waarom maken mensen stereotypen?','Wat kun je doen als je een stereotype hoort in je eigen groep?'],
  kijk:['Leerlingen beschrijven de stappen van het proces.','Leerlingen noemen een manier om het te doorbreken.'],
  mak:'Werk met één afbeelding en een ingevuld schema.',
  moe:'Leerlingen zoeken een tegenvoorbeeld dat het stereotype doorbreekt.',
  gevoelig:true});
lesbrief({id:'8c',niv:8,taak:'C',th:'dialoog',titel:'Bemiddelen bij een conflict',vorm:'Rollenspel in drietallen (mediation)',duur:45,kd:'vo 18A',
  doel:'Ik kan als bemiddelaar twee mensen helpen om zelf een oplossing te vinden.',
  nodig:'Stappenkaart mediation (regels afspreken, verhaal van allebei, gevoelens, oplossingen bedenken, afspraak maken), conflictkaarten.',
  stap:['Start: wat is het verschil tussen een scheidsrechter en een bemiddelaar?',
    'Uitleg: loop de stappenkaart door. De bemiddelaar kiest geen kant en geeft geen oplossing.',
    'Doen: in drietallen speelt ieder één keer bemiddelaar met een conflictkaart.',
    'Nabespreken: wat werkte? Welke vraag van de bemiddelaar hielp het meest?'],
  vraag:['Waarom werkt een oplossing beter als je die zelf bedenkt?','Wanneer heb je wel een scheidsrechter nodig?'],
  kijk:['De bemiddelaar blijft neutraal en stelt open vragen.','Het conflict eindigt met een afspraak waar beide partijen mee kunnen leven.'],
  mak:'De leerkracht doet het eerst voor met twee vrijwilligers.',
  moe:'Leerlingen bemiddelen een conflict uit het nieuws (bijvoorbeeld tussen buren of in de gemeente).'});
lesbrief({id:'8d',niv:8,taak:'D',th:'invloed',titel:'Organisaties die iets veranderen',vorm:'Onderzoek en presentatie',duur:60,kd:'vo 20B',
  doel:'Ik kan beschrijven hoe een maatschappelijke organisatie verandering probeert te bereiken en hoe succesvol dat is.',
  nodig:'Lijst met organisaties (bijvoorbeeld een mensenrechtenorganisatie, de voedselbank, een natuurorganisatie, een vakbond, een jongerenorganisatie), onderzoeksvragen.',
  stap:['Start: hoe kun je de samenleving veranderen zonder politicus te worden?',
    'Doen: groepjes onderzoeken één organisatie: doel, middelen (lobby, actie, hulp, rechtszaak), leden en één resultaat.',
    'Presenteren: elk groepje presenteert in drie minuten met één bewijs van impact.',
    'Bespreken: welke middelen werken het best, en hoe weet je dat?'],
  vraag:['Wat is het verschil tussen hulp bieden en de oorzaak aanpakken?','Zou jij lid willen worden of vrijwilliger? Waarom?'],
  kijk:['Leerlingen noemen doel, middelen en een resultaat.','Leerlingen beoordelen de bron van hun informatie.'],
  mak:'Een werkblad met gerichte vragen en één website per organisatie.',
  moe:'Leerlingen vergelijken twee organisaties met hetzelfde doel en verschillende middelen.'});
lesbrief({id:'8e',niv:8,taak:'E',th:'beinvloeding',titel:'Uit je bubbel',vorm:'Bronnen vergelijken',duur:45,kd:'vo 21, 23',
  doel:'Ik kan laten zien hoe twee bronnen hetzelfde nieuws anders brengen, en waarom.',
  nodig:'Eén nieuwsonderwerp in twee of drie verschillende bronnen (krant, nieuwssite, video van een influencer).',
  stap:['Start: laat twee koppen over hetzelfde nieuws zien. Wat is het verschil?',
    'Doen: groepjes vergelijken de bronnen op koppen, woordkeuze, beeld, wie aan het woord komt en wat ontbreekt.',
    'Verklaren: waarom kiest een bron voor deze invalshoek? Denk aan publiek, verdienmodel en mening.',
    'Opdracht: zoek bij een onderwerp waarover je een mening hebt een goede bron met de andere kant.'],
  vraag:['Wat is framing?','Hoe zorg je dat je niet alleen informatie ziet die je al gelooft?'],
  kijk:['Leerlingen noemen minstens drie verschillen tussen de bronnen.','Leerlingen verklaren een verschil.'],
  mak:'Twee bronnen en een vergelijkingstabel.',
  moe:'Leerlingen herschrijven een bericht zo neutraal mogelijk.'});

// ---------------- Niveau 9 · klas 3 (vmbo maatschappijleer) ----------------
lesbrief({id:'9a',niv:9,taak:'A',th:'rijk',titel:'Een wet in de maak',vorm:'Tijdlijn van een echt wetsvoorstel',duur:50,kd:'maatschappijleer vmbo',
  doel:'Ik kan de weg van een wetsvoorstel beschrijven en aanwijzen waar burgers en organisaties invloed hebben.',
  nodig:'Een actueel wetsvoorstel (via tweedekamer.nl of nieuwsberichten), lege tijdlijn met stappen (voorstel, Raad van State, Tweede Kamer, amendementen, Eerste Kamer, ondertekening, publicatie).',
  stap:['Start: kies samen een wetsvoorstel dat jongeren raakt.',
    'Doen: groepjes zoeken op waar het voorstel nu is en vullen de tijdlijn in.',
    'Invloed: zet bij elke stap wie er invloed kan uitoefenen (belangengroepen, media, burgers, Kamerleden).',
    'Bespreken: hoe lang duurt het om een wet te maken? Is dat te lang of juist goed?'],
  vraag:['Wat is het verschil tussen de Tweede en de Eerste Kamer?','Wat is een amendement?'],
  kijk:['De tijdlijn heeft de goede volgorde.','Leerlingen noemen bij minstens twee stappen een manier van invloed.'],
  mak:'Een tijdlijn met de stappen al ingevuld, leerlingen plaatsen de gebeurtenissen.',
  moe:'Leerlingen schrijven een korte brief aan een Kamercommissie met hun standpunt.'});
lesbrief({id:'9b',niv:9,taak:'B',th:'diversiteit',titel:'Samen in de wijk',vorm:'Wijkonderzoek met enquête',duur:60,kd:'maatschappijleer vmbo',
  doel:'Ik kan met een klein onderzoek iets zeggen over hoe verbonden mensen zich voelen in een wijk.',
  nodig:'Korte anonieme enquête (vijf vragen over contact met buren, vertrouwen, meedoen), plattegrond van de wijk.',
  stap:['Start: wat is sociale cohesie? Wat merk je ervan in jouw straat?',
    'Doen: leerlingen nemen de enquête af bij tien mensen (familie, buren, op straat met toestemming) zonder namen op te schrijven.',
    'Verwerken: voeg de resultaten samen en maak twee grafieken.',
    'Bespreken: wat versterkt de cohesie in een wijk? Wat verzwakt die? Wat kan de gemeente doen en wat de bewoners zelf?'],
  vraag:['Waarom is het belangrijk dat mensen met verschillende achtergronden elkaar ontmoeten?','Hoe betrouwbaar is ons onderzoek? Wat zou je anders doen?'],
  kijk:['De gegevens zijn anoniem en kloppen.','Leerlingen verbinden de uitkomsten aan het begrip sociale cohesie.'],
  mak:'De klas neemt de enquête af op school bij leerlingen en personeel.',
  moe:'Leerlingen vergelijken hun uitkomsten met cijfers van CBS of de gemeente.',
  gevoelig:true});
lesbrief({id:'9c',niv:9,taak:'C',th:'recht',titel:'Wat is een goede straf?',vorm:'Casus en doelen van straffen',duur:45,kd:'maatschappijleer vmbo',
  doel:'Ik kan de doelen van straffen noemen en ze toepassen op een zaak met een jongere.',
  nodig:'Een fictieve zaak (een jongere van 15 bekladt een bushokje), kaart met doelen van straffen (vergelding, afschrikking, beveiliging, heropvoeding, herstel), informatie over Halt.',
  stap:['Start: wat vind je dat er moet gebeuren met de jongere? Schrijf het op.',
    'Doen: groepjes kiezen een straf en zeggen welk doel van straffen die het best dient.',
    'Vergelijken: lees hoe het jeugdstrafrecht en Halt werken. Waarom wordt een jongere anders behandeld dan een volwassene?',
    'Bespreken: is je eerste antwoord veranderd? Waardoor?'],
  vraag:['Wat is het doel van een Halt-straf?','Moet een slachtoffer meebeslissen over de straf?'],
  kijk:['Leerlingen koppelen een straf aan een doel van straffen.','Leerlingen leggen uit waarom er een apart jeugdstrafrecht is.'],
  mak:'Kies uit drie straffen en drie doelen.',
  moe:'Leerlingen vergelijken met een zaak uit het nieuws en beoordelen de uitspraak.'});
lesbrief({id:'9d',niv:9,taak:'D',th:'verzorgingsstaat',titel:'Wie vangt je op?',vorm:'Levensloopspel',duur:50,kd:'maatschappijleer vmbo',
  doel:'Ik kan uitleggen welke voorzieningen de verzorgingsstaat heeft en wie ervoor betaalt.',
  nodig:'Levensloopkaarten van fictieve personen (ziek worden, werkloos, kind krijgen, met pensioen), overzicht van voorzieningen (zorgverzekering, WW, bijstand, kinderbijslag, AOW, toeslagen).',
  stap:['Start: wat gebeurt er als je ziek wordt en niet meer kunt werken? Wie helpt je dan?',
    'Doen: groepjes volgen een persoon door zijn leven en zoeken bij elke gebeurtenis de voorziening.',
    'Betalen: wie betaalt al deze voorzieningen? Belasting en premies van werkenden.',
    'Bespreken: is het eerlijk dat werkenden betalen voor wie niet werkt? Wat zijn argumenten voor en tegen?'],
  vraag:['Wat is het verschil tussen een uitkering en een toeslag?','Wat betekent solidariteit in de verzorgingsstaat?'],
  kijk:['Leerlingen koppelen gebeurtenissen aan de goede voorziening.','Leerlingen geven argumenten van twee kanten.'],
  mak:'Werk met één persoon en vier voorzieningen.',
  moe:'Leerlingen zoeken uit hoe hoog de bijstand of AOW nu is en rekenen een maandbudget door.'});
lesbrief({id:'9e',niv:9,taak:'E',th:'nieuws',titel:'De actualiteitenkring',vorm:'Wekelijkse nieuwsanalyse',duur:30,kd:'maatschappijleer vmbo',
  doel:'Ik kan een nieuwsbericht samenvatten en uitleggen wat het met de samenleving te maken heeft.',
  nodig:'Vaste analysekaart: wat is er gebeurd, wie zijn betrokken, welke belangen spelen, welke bron, wat vind jij en waarom.',
  stap:['Voorbereiden: elke week brengen twee leerlingen een nieuwsbericht mee.',
    'Presenteren: ze vatten het samen met de analysekaart in drie minuten.',
    'Bespreken: de klas stelt vragen en noemt een begrip uit de les dat erbij past.',
    'Bijhouden: plak de berichten op een nieuwsmuur, gesorteerd per thema.'],
  vraag:['Welke belangen botsen in dit bericht?','Hoe betrouwbaar is de bron?'],
  kijk:['De samenvatting is feitelijk en kort.','Leerlingen verbinden het bericht aan een begrip uit de les.'],
  mak:'De leerkracht kiest het bericht en de klas vult de kaart samen in.',
  moe:'Leerlingen vergelijken het bericht in twee bronnen.'});

// ---------------- Niveau 10 · klas 4 havo/vwo (maatschappijleer) ----------------
lesbrief({id:'10a',niv:10,taak:'A',th:'verkiezingen',titel:'De formatie',vorm:'Onderhandelingssimulatie',duur:90,kd:'maatschappijleer havo/vwo C',
  doel:'Ik kan uitleggen hoe een coalitie wordt gevormd en welke afwegingen partijen daarbij maken.',
  nodig:'Fictieve verkiezingsuitslag met zes partijen en 150 zetels, partijprofielen met drie speerpunten en harde eisen, één leerling als informateur.',
  stap:['Start: de uitslag. Welke combinaties halen 76 zetels?',
    'Verkennen: de informateur spreekt elke partij en adviseert over een combinatie.',
    'Onderhandelen: de gekozen partijen schrijven een coalitieakkoord van vijf punten. Elke partij moet iets inleveren.',
    'Bespreken: wie gaf het meest toe? Wat betekent dit voor kiezers van die partij? Wat doet de oppositie nu?'],
  vraag:['Waarom is een minderheidskabinet lastig?','Wanneer is een compromis verraad aan je kiezers, en wanneer niet?'],
  kijk:['Het akkoord haalt een meerderheid en elke partij herkent er iets van zichzelf in.','Leerlingen gebruiken begrippen als formatie, informateur en coalitieakkoord.'],
  mak:'Vier partijen en een vaste combinatie.',
  moe:'Leerlingen vergelijken hun akkoord met een echt coalitieakkoord op hoofdlijnen.'});
lesbrief({id:'10b',niv:10,taak:'B',th:'migratie',titel:'Hoe gaan we samenleven?',vorm:'Standpunten vergelijken met modellen',duur:50,kd:'maatschappijleer havo/vwo E',
  doel:'Ik kan standpunten over de pluriforme samenleving indelen in assimilatie, integratie en multiculturalisme, en ze beoordelen.',
  nodig:'Citaten van politici, opiniemakers en burgers (geanonimiseerd), uitleg van de drie modellen.',
  stap:['Start: wat betekent meedoen in de samenleving? Laat leerlingen anoniem één zin opschrijven.',
    'Doen: groepjes delen de citaten in bij een model en onderbouwen dat.',
    'Analyseren: welke waarden staan centraal in elk model (vrijheid, gelijkheid, gemeenschap)?',
    'Bespreken: welk model zie je in het Nederlandse beleid terug, bijvoorbeeld in de inburgering?'],
  vraag:['Wat zijn voor- en nadelen van elk model?','Waar ligt de grens tussen eigen cultuur behouden en meedoen?'],
  kijk:['Leerlingen delen de citaten met argumenten in.','Leerlingen koppelen de modellen aan waarden.'],
  mak:'Werk met zes duidelijke citaten.',
  moe:'Leerlingen schrijven een kort betoog voor een model en weerleggen een tegenargument.',
  gevoelig:true});
lesbrief({id:'10c',niv:10,taak:'C',th:'machten',titel:'Als de rechtsstaat faalt',vorm:'Casusanalyse met bronnen',duur:60,kd:'maatschappijleer havo/vwo B',
  doel:'Ik kan met kenmerken van de rechtsstaat analyseren wat er misging in een echte zaak en hoe het hersteld kan worden.',
  nodig:'Bronnen over de kinderopvangtoeslagaffaire (samenvatting van het rapport Ongekend onrecht, 2020, en nieuwsberichten), lijst met kenmerken van de rechtsstaat.',
  stap:['Start: wat beschermt een burger tegen de overheid? Noem kenmerken van de rechtsstaat.',
    'Doen: groepjes lezen de bronnen en zoeken bij welke kenmerken het misging (legaliteit, rechtsgelijkheid, controle, onafhankelijke rechter).',
    'Analyseren: welke machten hadden moeten ingrijpen en waarom gebeurde dat niet?',
    'Bespreken: wat is er sindsdien veranderd en is dat genoeg?'],
  vraag:['Wat is het verschil tussen een rechtsstaat en een staat met regels?','Wie controleert de controleurs?'],
  kijk:['Leerlingen koppelen gebeurtenissen aan kenmerken van de rechtsstaat.','Leerlingen gebruiken de bronnen correct.'],
  mak:'Gebruik één samenvattende bron en een tabel.',
  moe:'Leerlingen vergelijken met een andere zaak waarin de rechter de overheid corrigeerde.'});
lesbrief({id:'10d',niv:10,taak:'D',th:'verzorgingsstaat',titel:'De rekening van morgen',vorm:'Beleidsadvies in teams',duur:60,kd:'maatschappijleer havo/vwo D',
  doel:'Ik kan een vraagstuk van de verzorgingsstaat analyseren en een onderbouwd advies geven.',
  nodig:'Cijfers over vergrijzing en zorgkosten (CBS, CPB), drie beleidsopties (langer doorwerken, hogere premies, minder voorzieningen).',
  stap:['Start: hoeveel werkenden zijn er nu per gepensioneerde, en hoeveel straks? Laat leerlingen de cijfers opzoeken.',
    'Doen: teams kiezen een optie en zoeken de gevolgen voor jongeren, ouderen, werkgevers en de overheid.',
    'Advies: elk team schrijft een advies van één pagina aan de minister.',
    'Bespreken: welke waarden wegen jullie zwaarder: solidariteit, eigen verantwoordelijkheid of betaalbaarheid?'],
  vraag:['Wat is het verschil tussen een links en een rechts antwoord op dit vraagstuk?','Wie heeft het meeste belang bij welke oplossing?'],
  kijk:['Het advies gebruikt cijfers met bron.','De gevolgen voor meerdere groepen zijn benoemd.'],
  mak:'Geef de cijfers en een opzet voor het advies.',
  moe:'Leerlingen rekenen een optie door met de cijfers en noemen de onzekerheden.'});
lesbrief({id:'10e',niv:10,taak:'E',th:'nieuws',titel:'Wie bepaalt de agenda?',vorm:'Media-analyse van één week',duur:50,kd:'maatschappijleer havo/vwo C',
  doel:'Ik kan uitleggen hoe media de politieke agenda beïnvloeden met agendasetting en framing.',
  nodig:'Voorpagina\'s of homepages van drie media uit dezelfde week, een overzicht van Kamervragen uit die week.',
  stap:['Start: welk onderwerp was deze week groot in het nieuws? Waarom juist dat?',
    'Doen: groepjes vergelijken welke onderwerpen bovenaan stonden en hoe ze werden gebracht.',
    'Verband: zoek of er over die onderwerpen Kamervragen zijn gesteld. Wat kwam eerst?',
    'Bespreken: hebben media te veel macht? Wat is de rol van sociale media hierbij?'],
  vraag:['Wat is het verschil tussen agendasetting en framing?','Waarom heet de pers wel de vierde macht?'],
  kijk:['Leerlingen gebruiken de begrippen agendasetting en framing goed.','Leerlingen onderbouwen het verband met bronnen.'],
  mak:'Eén onderwerp in twee media.',
  moe:'Leerlingen onderzoeken hoe een onderwerp van sociale media in de Tweede Kamer belandde.'});

// ---------------- Niveau 11 · klas 5 havo/vwo ----------------
lesbrief({id:'11a',niv:11,taak:'A',th:'invloed',titel:'Het burgerberaad',vorm:'Deliberatie in een gelote groep',duur:100,kd:'maatschappijleer havo/vwo, concept havo 2026 D',
  doel:'Ik kan samen met anderen na overleg een onderbouwd advies geven over een lastig vraagstuk.',
  nodig:'Een vraagstuk van de gemeente (bijvoorbeeld windmolens in de buurt), bronnenpakket met verschillende belangen, loting voor rollen.',
  stap:['Start: wat is een burgerberaad en waarom loot je de deelnemers?',
    'Informatie: groepjes lezen bronnen van verschillende belanghebbenden en experts.',
    'Beraadslagen: in kleine groepen wegen deelnemers argumenten af. De gespreksleider zorgt dat iedereen gehoord wordt.',
    'Advies: het beraad stemt over drie aanbevelingen en schrijft een advies met meerderheids- en minderheidsstandpunt.'],
  vraag:['Wat is de waarde van een burgerberaad naast de gekozen raad?','Wanneer is een besluit legitiem?'],
  kijk:['Deelnemers veranderen hun standpunt op grond van argumenten of leggen uit waarom niet.','Het advies benoemt de afweging en de minderheid.'],
  mak:'Een kleiner bronnenpakket en vaste rollen.',
  moe:'Leerlingen vergelijken met een echt burgerberaad in Nederland of daarbuiten.'});
lesbrief({id:'11b',niv:11,taak:'B',th:'diversiteit',titel:'Ongelijke kansen',vorm:'Data-analyse en verklaren',duur:60,kd:'maatschappijleer havo/vwo, concept havo 2026 C',
  doel:'Ik kan met cijfers laten zien hoe kansen ongelijk verdeeld zijn, en dat verklaren met sociologische begrippen.',
  nodig:'Cijfers over schooladvies, opleiding van ouders en inkomen (CBS, Inspectie van het Onderwijs), begrippen: sociaal, economisch en cultureel kapitaal.',
  stap:['Start: is jouw schoolniveau afhankelijk van je talent, van je inzet of ook van je ouders?',
    'Doen: groepjes analyseren een tabel of grafiek en beschrijven het verband.',
    'Verklaren: welke vormen van kapitaal verklaren het verband? Welke andere verklaringen zijn er?',
    'Bespreken: wat zou de overheid, de school of jijzelf kunnen doen? Welke waarden spelen mee?'],
  vraag:['Wat is het verschil tussen een verband en een oorzaak?','Is gelijke kansen hetzelfde als gelijke uitkomsten?'],
  kijk:['De beschrijving van de data is correct.','De verklaring gebruikt begrippen en noemt een alternatief.'],
  mak:'Eén grafiek met hulpvragen.',
  moe:'Leerlingen beoordelen een maatregel met onderzoek naar het effect.',
  gevoelig:true});
lesbrief({id:'11c',niv:11,taak:'C',th:'dilemma',titel:'Eén vraagstuk, vier brillen',vorm:'Vraagstukanalyse met benaderingswijzen',duur:60,kd:'maatschappijleer havo/vwo',
  doel:'Ik kan een maatschappelijk vraagstuk analyseren vanuit verhouding, vorming, binding en verandering.',
  nodig:'Een actueel vraagstuk (bijvoorbeeld een smartphoneverbod, jongerenoverlast of polarisatie), kaart met de vier benaderingswijzen en kernvragen.',
  stap:['Start: kies een vraagstuk. Waarom is het een maatschappelijk probleem en niet alleen een persoonlijk probleem?',
    'Doen: vier groepjes nemen elk één benaderingswijze en beantwoorden de kernvragen.',
    'Samenvoegen: in nieuwe groepjes met van elke bril één leerling maken ze samen een analyse.',
    'Bespreken: welke bril gaf het meeste inzicht? Welke oplossing past bij welke analyse?'],
  vraag:['Wat zie je met de bril van verhouding dat je met binding mist?','Welke waarden botsen in dit vraagstuk?'],
  kijk:['Elke benaderingswijze is goed toegepast.','De analyse leidt tot een onderbouwde oplossing.'],
  mak:'Werk met twee benaderingswijzen.',
  moe:'Leerlingen schrijven een analyse van 400 woorden met bronnen.'});
lesbrief({id:'11d',niv:11,taak:'D',th:'duurzaam',titel:'Klimaatbeleid: markt of overheid?',vorm:'Beleidsinstrumenten vergelijken',duur:60,kd:'maatschappijleer, economie',
  doel:'Ik kan beleidsinstrumenten voor een duurzaamheidsprobleem vergelijken op effect, kosten en rechtvaardigheid.',
  nodig:'Informatie over vier instrumenten (heffing of belasting, subsidie, verbod of norm, voorlichting), een casus (bijvoorbeeld vliegen of autorijden).',
  stap:['Start: waarom lost de markt het klimaatprobleem niet vanzelf op? Introduceer het begrip externe effecten.',
    'Doen: groepjes beoordelen elk instrument in een tabel: effect, kosten, wie betaalt, draagvlak.',
    'Wegen: kies een combinatie van instrumenten en onderbouw de keuze.',
    'Bespreken: is het rechtvaardig als mensen met weinig geld relatief meer betalen? Hoe los je dat op?'],
  vraag:['Wat is een extern effect?','Waarom kiezen politieke partijen voor verschillende instrumenten?'],
  kijk:['De tabel is volledig en klopt.','De keuze weegt effect en rechtvaardigheid af.'],
  mak:'Werk met twee instrumenten.',
  moe:'Leerlingen zoeken een evaluatie van een echt instrument en beoordelen het resultaat.'});
lesbrief({id:'11e',niv:11,taak:'E',th:'desinfo',titel:'Desinformatie en verkiezingen',vorm:'Campagneonderzoek',duur:60,kd:'maatschappijleer, digitale geletterdheid',
  doel:'Ik kan uitleggen hoe desinformatie verkiezingen kan beïnvloeden en welke maatregelen daartegen bestaan.',
  nodig:'Voorbeelden van misleidende politieke berichten (geanonimiseerd), factchecks, informatie over Europese regels voor grote online platforms.',
  stap:['Start: welke berichten over politiek zag jij online? Hoe wist je of ze klopten?',
    'Doen: groepjes analyseren een misleidend bericht: wat is de techniek (uit context, nepbeeld, bot, AI), wie heeft er belang bij?',
    'Maatregelen: vergelijk maatregelen van platforms, overheid en burgers. Wat werkt en wat botst met de vrijheid van meningsuiting?',
    'Bespreken: hoe weerbaar is onze democratie hiertegen?'],
  vraag:['Waar ligt de grens tussen desinformatie verbieden en censuur?','Wat is jouw eigen rol?'],
  kijk:['Leerlingen benoemen de techniek en het belang.','Leerlingen wegen een maatregel af tegen grondrechten.'],
  mak:'Eén voorbeeld met een bijbehorende factcheck.',
  moe:'Leerlingen schrijven een advies aan de Kiesraad of een fractie.'});

// ---------------- Niveau 12 · klas 6 vwo ----------------
lesbrief({id:'12a',niv:12,taak:'A',th:'machten',titel:'Democratie onder druk',vorm:'Landenvergelijking met indicatoren',duur:90,kd:'maatschappijleer vwo, eindniveau',
  doel:'Ik kan met indicatoren beoordelen hoe democratisch een land is en uitleggen hoe democratieën achteruit kunnen gaan.',
  nodig:'Landenprofielen uit democratie-indexen (bijvoorbeeld V-Dem of Freedom House), lijst met indicatoren (vrije verkiezingen, persvrijheid, onafhankelijke rechtspraak, rechten van minderheden).',
  stap:['Start: is Nederland een volledige democratie? Waaraan meet je dat?',
    'Doen: groepjes vergelijken twee landen op de indicatoren en zoeken wat er de laatste tien jaar veranderde.',
    'Verklaren: hoe gaat een democratie stap voor stap achteruit? Zet de stappen in een schema.',
    'Bespreken: welke waarborgen heeft Nederland, en welke zijn kwetsbaar?'],
  vraag:['Kan een democratie zichzelf afschaffen?','Welke rol hebben rechters, media en burgers als waakhond?'],
  kijk:['De vergelijking gebruikt indicatoren met bronnen.','Leerlingen beschrijven het proces van achteruitgang.'],
  mak:'Eén land naast Nederland.',
  moe:'Leerlingen beoordelen de betrouwbaarheid van de indexen zelf.'});
lesbrief({id:'12b',niv:12,taak:'B',th:'basiswaarden',titel:'De grenzen van tolerantie',vorm:'Socratisch gesprek',duur:60,kd:'maatschappijleer vwo, eindniveau',
  doel:'Ik kan redeneren over de vraag of een democratie onverdraagzaamheid moet verdragen.',
  nodig:'Korte tekst over de tolerantieparadox (Popper, 1945), twee casussen (verbod op een politieke partij, vrijheid van meningsuiting en haatzaaien).',
  stap:['Start: lees de tekst. Wat bedoelt Popper?',
    'Socratisch gesprek: de leerkracht stelt alleen vragen. Leerlingen bouwen voort op elkaars antwoorden.',
    'Toepassen: groepjes passen de redenering toe op de twee casussen.',
    'Afsluiten: iedereen schrijft in vijf zinnen een eigen standpunt met één tegenargument.'],
  vraag:['Wie bepaalt wat onverdraagzaam is?','Wat zegt de Nederlandse wet hierover (artikel 1 en 7 van de Grondwet, het Wetboek van Strafrecht)?'],
  kijk:['Leerlingen bouwen voort op elkaars redeneringen.','Het eigen standpunt bevat een eerlijk weergegeven tegenargument.'],
  mak:'Begin met de casussen en voeg de tekst daarna toe.',
  moe:'Leerlingen vergelijken met Mill (On Liberty) en het schadebeginsel.',
  gevoelig:true});
lesbrief({id:'12c',niv:12,taak:'C',th:'dilemma',titel:'Achter de sluier van onwetendheid',vorm:'Gedachte-experiment en debat',duur:60,kd:'maatschappijleer vwo, filosofie',
  doel:'Ik kan theorieën over rechtvaardigheid toepassen op een verdelingsvraagstuk.',
  nodig:'Korte uitleg van Rawls, Nozick en het utilisme, rollenkaarten met onbekende posities in de samenleving.',
  stap:['Start: je ontwerpt de regels van een samenleving, maar weet niet wie je daarin zult zijn. Welke regels kies je?',
    'Doen: groepjes ontwerpen een belastingstelsel achter de sluier. Daarna trekken ze een rollenkaart.',
    'Vergelijken: hoe zou een utilist en hoe zou Nozick dit stelsel beoordelen?',
    'Bespreken: welke theorie zie je terug in Nederlandse partijprogramma\'s?'],
  vraag:['Is het eerlijk dat wie meer verdient meer belasting betaalt?','Wat is het verschil tussen gelijkheid en rechtvaardigheid?'],
  kijk:['Leerlingen passen de theorieën juist toe.','Leerlingen herkennen de theorieën in echte standpunten.'],
  mak:'Werk met twee theorieën.',
  moe:'Leerlingen schrijven een essay van 600 woorden met een eigen standpunt.'});
lesbrief({id:'12d',niv:12,taak:'D',th:'europa',titel:'Europa: samen of zelf?',vorm:'Simulatie Raad van de Europese Unie',duur:90,kd:'maatschappijleer vwo, eindniveau',
  doel:'Ik kan de afweging tussen nationale zeggenschap en Europese samenwerking uitleggen aan de hand van een concreet besluit.',
  nodig:'Een EU-dossier (bijvoorbeeld migratie, klimaat of digitale regels), landenkaarten met belangen, uitleg over besluitvorming (gekwalificeerde meerderheid).',
  stap:['Start: wat regelt de EU en wat Nederland zelf? Waarom geven landen zeggenschap af?',
    'Voorbereiden: elk groepje vertegenwoordigt een lidstaat en bepaalt zijn standpunt.',
    'Onderhandelen: de lidstaten zoeken een gekwalificeerde meerderheid voor een compromis.',
    'Bespreken: wie won en wie verloor? Is het besluit democratisch genoeg?'],
  vraag:['Wat is het democratisch tekort van de EU?','Waarom werken landen samen als ze daardoor zeggenschap verliezen?'],
  kijk:['Leerlingen gebruiken de regels voor besluitvorming juist.','Leerlingen wegen soevereiniteit en samenwerking af.'],
  mak:'Vijf lidstaten met eenvoudige belangen.',
  moe:'Leerlingen vergelijken met hoe het echte dossier verliep.'});
lesbrief({id:'12e',niv:12,taak:'E',th:'beinvloeding',titel:'AI en de rechtsstaat',vorm:'Casusanalyse en wetgeving toetsen',duur:90,kd:'maatschappijleer vwo, digitale geletterdheid',
  doel:'Ik kan beoordelen welke risico\'s het gebruik van algoritmes en AI door de overheid heeft voor grondrechten.',
  nodig:'Een casus van een risicoalgoritme bij de overheid (bijvoorbeeld SyRI, door de rechter verboden in 2020), samenvatting van de Europese AI-verordening.',
  stap:['Start: mag de overheid met een algoritme voorspellen wie fraude pleegt?',
    'Doen: groepjes analyseren de casus: welke grondrechten waren in het geding, wat zei de rechter?',
    'Toetsen: zou dit systeem onder de Europese AI-regels nog mogen? Onder welke voorwaarden?',
    'Advies: schrijf drie regels voor het gebruik van AI door de overheid.'],
  vraag:['Hoe kan een algoritme discrimineren zonder dat iemand dat wil?','Wie is verantwoordelijk als een algoritme een fout maakt?'],
  kijk:['Leerlingen noemen de betrokken grondrechten.','Het advies is concreet en toetsbaar.'],
  mak:'Werk met een samenvatting van de uitspraak.',
  moe:'Leerlingen vergelijken met het gebruik van AI in een ander land.'});

// ---------------- Thuisvraag bij elke lesbrief ----------------
// Een korte vraag om thuis te bespreken (Kids Voting-bewijs: thuis praten over democratie vergroot later meedoen;
// Donbavand en Hoskins, 2021). Altijd vrijwillig: een leerling hoeft niets te vertellen over thuis of over wat
// ouders stemmen, en de leerkracht vraagt er niet naar.
const THUISVRAGEN = {
  '1a':'Welke regel hebben jullie thuis? Waarom is die regel er?',
  '1b':'Waarin lijk jij op iemand bij jou thuis, en waarin ben je anders?',
  '1c':'Vertel thuis over stop, praat, kies. Wat doen jullie thuis als er ruzie is?',
  '1d':'Welke taak doe jij thuis die het hele gezin helpt?',
  '1e':'Vraag thuis: wat mag ik wel en niet delen als ik online ben?',
  '2a':'Wie beslist er bij jullie thuis over het eten in het weekend? Kun je dat ook samen beslissen?',
  '2b':'Wat zit er in jouw rugzak van thuis: een feest, een gerecht of een gewoonte?',
  '2c':'Hoe verdelen jullie thuis de taken? Is dat eerlijk, en waarom?',
  '2d':'Zoek thuis samen een kinderrecht dat jij elke dag merkt.',
  '2e':'Kijk samen naar een reclame. Wat wil de reclame dat je doet?',
  '3a':'Wat zou jij veranderen in je buurt? Vraag thuis wat zij zouden veranderen.',
  '3b':'Zoek samen een zin die een mening is, en een zin die een feit is.',
  '3c':'Bedenk samen een regel thuis en een wet die voor iedereen geldt. Wat is het verschil?',
  '3d':'Vraag thuis hoe zij vroeger met zakgeld omgingen.',
  '3e':'Bekijk samen een nieuwsbericht. Wijs een feit en een mening aan.',
  '4a':'Vraag thuis: weet jij hoe de burgemeester van onze gemeente heet?',
  '4b':'Lees thuis artikel 1 van de Grondwet voor. Wat betekent het volgens jullie?',
  '4c':'Praat thuis over het verschil tussen plagen en pesten. Wat kun je doen als je het ziet?',
  '4d':'Tel een dag lang hoeveel afval jullie thuis weggooien. Wat kan er minder?',
  '4e':'Vertel thuis een nieuwsbericht na met de vijf w-vragen: wie, wat, waar, wanneer, waarom.',
  '5a':'Vraag thuis wat zij belangrijk vinden als ze stemmen. Wat ze stemmen, hoeven ze niet te vertellen.',
  '5b':'Welk feest of welke traditie is bij jullie thuis belangrijk, en waarom?',
  '5c':'Leg thuis het dilemma uit de klas voor. Kiezen jullie hetzelfde als jij?',
  '5d':'Vraag thuis waaraan de overheid volgens hen het meeste geld moet uitgeven.',
  '5e':'Laat thuis de checklist voor nepnieuws zien en test samen een bericht.',
  '6a':'Zoek samen op hoe je in onze gemeente een probleem kunt melden.',
  '6b':'Vraag thuis: zijn er in onze familie mensen verhuisd naar een andere stad of een ander land? Waarom?',
  '6c':'Vertel thuis wat de rechter, de officier van justitie en de advocaat doen.',
  '6d':'Vertel thuis over jullie burgerschapsproject. Wat vinden zij ervan?',
  '6e':'Zoek samen een plaatje online. Hoe weet je of het echt is?',
  '7a':'Zoek samen een nieuwsbericht waarin de rechter of de Kamer de regering controleert.',
  '7b':'Wat vind jij een belangrijk deel van wie je bent? Vraag hetzelfde aan iemand thuis.',
  '7c':'Bespreek thuis: mag je alles zeggen, ook als het een ander kwetst?',
  '7d':'Als jullie 1000 euro voor de buurt mochten uitgeven, waaraan zou dat zijn?',
  '7e':'Vergelijk thuis wat jij en iemand anders te zien krijgen op dezelfde app.',
  '8a':'Kies thuis een stelling en zoek elk een argument voor de andere kant.',
  '8b':'Bespreek thuis een vooroordeel dat je weleens hoort. Klopt het?',
  '8c':'Vraag thuis hoe zij een ruzie oplossen tussen twee mensen die ze allebei kennen.',
  '8d':'Kennen jullie thuis een organisatie die iets probeert te veranderen? Wat doen ze?',
  '8e':'Lees thuis hetzelfde nieuws bij twee verschillende bronnen. Wat valt op?',
  '9a':'Zoek samen een wet die onlangs is veranderd. Merken jullie daar iets van?',
  '9b':'Vraag thuis: hoe goed kennen jullie de buren, en waardoor komt dat?',
  '9c':'Bespreek thuis: waarvoor is een straf bedoeld, voor de dader, het slachtoffer of de samenleving?',
  '9d':'Vraag thuis welke voorziening (zorg, uitkering, kinderopvang) zij belangrijk vinden, en waarom.',
  '9e':'Kies samen een nieuwsbericht van deze week en bespreek wat het met jullie te maken heeft.',
  '10a':'Bespreek thuis: is het goed dat partijen moeten samenwerken in een coalitie?',
  '10b':'Vraag thuis hoe zij samenleven met mensen die anders denken of leven.',
  '10c':'Bespreek thuis een zaak waarin de overheid fouten maakte. Hoe kun je dat herstellen?',
  '10d':'Vraag thuis hoe zij denken over de zorg en de AOW als jij later volwassen bent.',
  '10e':'Kijk samen naar een talkshow of nieuwsitem. Welk frame wordt er gebruikt?',
  '11a':'Leg thuis het vraagstuk van het burgerberaad voor. Komen jullie samen tot een advies?',
  '11b':'Bespreek thuis: welke kansen had jij die anderen misschien niet hadden?',
  '11c':'Kies thuis een nieuwsonderwerp en bekijk het met één van de vier brillen.',
  '11d':'Bespreek thuis: wie moet het meeste betalen voor klimaatmaatregelen?',
  '11e':'Bespreek thuis hoe je kunt nagaan of een bericht over de verkiezingen klopt.',
  '12a':'Bespreek thuis: hoe merk je dat een democratie gezond is?',
  '12b':'Moet een democratie ook partijen toelaten die de democratie willen afschaffen? Bespreek het thuis.',
  '12c':'Bedenk thuis samen een eerlijke verdeling als je niet weet welke plek je zelf krijgt.',
  '12d':'Bespreek thuis een besluit dat Europa nam. Was het beter geweest als Nederland het zelf besliste?',
  '12e':'Bespreek thuis: zou jij het goed vinden als de overheid AI gebruikt om over jou te beslissen?'
};
for(const l of LESBRIEVEN) l.thuis=THUISVRAGEN[l.id];
// Vast of open? Bij elke taak wat vaststaat (de basiswaarden van de rechtsstaat) en wat een open vraag is, waarover
// redelijke mensen verschillen (Hess en McAvoy, 2015). Bij open vragen blijft de leerkracht neutraal.
const VAST_OPEN = {
  A:{vast:'Iedereen mag meepraten en meestemmen; de uitslag geldt ook voor wie verloor; minderheden houden hun rechten.',open:'Welk voorstel het beste is en welke partij of keuze je steunt.'},
  B:{vast:'Iedereen is gelijkwaardig; discriminatie is verboden (artikel 1 van de Grondwet).',open:'Hoe je je eigen identiteit invult en hoe je samenleven het best regelt.'},
  C:{vast:'Geen geweld; ieder heeft recht op een eerlijk proces; de rechter is onafhankelijk.',open:'Welke afweging het best is bij een dilemma waar waarden botsen.'},
  D:{vast:'Iedereen kan iets bijdragen; de overheid moet kiezen en verantwoorden waaraan ze geld uitgeeft.',open:'Wat de belangrijkste problemen zijn en wie wat moet betalen.'},
  E:{vast:'Feiten kun je controleren; je beschermt je eigen gegevens en die van anderen; je kwetst niemand online.',open:'Welke bronnen je het meest vertrouwt en hoe je over het nieuws denkt.'}
};

// ---------------- vmbo-spoor (niveau 7 tot en met 9) ----------------
// Extra aanwijzingen voor vmbo basis en kader: minder lezen, meer doen, korte stappen en een succeservaring, met aandacht
// voor politiek zelfvertrouwen (brief staatssecretaris 29-6-2026: extra inzet vmbo; ICCS 2022: vmbo-leerlingen voelen zich
// minder bekwaam om mee te praten). Zie ook ProDemos, Handboek burgerschapsonderwijs vo.
const VMBO_TIPS = {
  '7a':'Speel de drie machten letterlijk na met drie tafels en naambordjes. Laat de "rechter" echt een uitspraak voorlezen. Bespreek pas daarna het begrip trias politica.',
  '7b':'Werk met plaatjes en woordkaartjes in plaats van zelf schrijven. Laat leerlingen drie kaartjes kiezen die bij hen passen en één uitleggen.',
  '7c':'Gebruik één casus uit het dagelijks leven, zoals een filmpje van een klasgenoot online zetten. Laat leerlingen eerst kiezen met een kaart (mag wel / mag niet) en dan pas uitleggen.',
  '7d':'Geef echt speelgeld of fiches. Groepjes kiezen uit vier plaatjes met voorstellen voor de buurt. De keuze uitleggen mag in één zin: "Wij kiezen ... omdat ...".',
  '7e':'Laat leerlingen op hun eigen telefoon kijken (zonder te delen) welke drie filmpjes ze als eerste zien. Bespreek alleen klassikaal: waarom denk je dat je dit ziet?',
  '8a':'Begin met een stelling over school (mobiel in de klas). Geef kaartjes met het begin van een zin ("Ik vind ... omdat ...", "Ik ben het niet eens, want ..."). Iedereen zegt minstens één zin.',
  '8b':'Gebruik een herkenbaar voorbeeld uit sport of muziek. Werk het schema samen uit op het bord in plaats van in groepjes.',
  '8c':'Laat de bemiddelaar een stappenkaart vasthouden met vier vragen. Oefen eerst met een luchtig conflict (wie mag de bal) voordat je een echter conflict kiest.',
  '8d':'Laat leerlingen een organisatie kiezen die ze kennen (dierenasiel, voedselbank, sportclub). Een poster met drie vakken is genoeg: doel, wat ze doen, één resultaat.',
  '8e':'Vergelijk twee korte filmpjes in plaats van twee teksten. Werk met een kijklijst van vier vragen die leerlingen kunnen afvinken.',
  '9a':'Kies een wet die leerlingen raakt, zoals de leeftijd voor een scooter of vuurwerk. Gebruik een tijdlijn met plaatjes. Laat zien dat jongeren invloed hebben door een echte reactie van een Kamerlid of jongerenorganisatie te bekijken.',
  '9b':'Neem de enquête af op school of in de eigen straat met vijf vragen met smileys. Maak samen één grafiek op het bord.',
  '9c':'Werk met een herkenbare casus over een jongere. Laat leerlingen eerst kiezen uit drie straffen en daarna uitleggen. Een bezoek aan of van Halt maakt het concreet.',
  '9d':'Speel het levensloopspel met een bord en pionnen. Bij elk vak trekken leerlingen een kaart met een gebeurtenis en zoeken ze de voorziening op een overzichtskaart.',
  '9e':'Kies een nieuwsbericht van een jongerennieuwsbron of een kort filmpje. De analysekaart heeft drie vragen: wat gebeurde er, wie heeft er last of voordeel van, wat vind jij?'
};
for(const l of LESBRIEVEN) if(VMBO_TIPS[l.id]) l.vmbo=VMBO_TIPS[l.id];

// ---------------- Jaarkalender: burgerschap aan echte momenten koppelen ----------------
// van en tot: [maand, dag]. Zo verschijnt een moment een paar weken vooraf in de bibliotheek.
const KALENDER = [
  {id:'prinsjesdag',naam:'Prinsjesdag',wanneer:'derde dinsdag van september',van:[8,25],tot:[9,25],les:['5d','10d'],
    po:'Kijk samen naar de koets en de troonrede (of een kinderversie). Wat gaat de regering volgend jaar doen met ons geld?',
    vo:'Zoek drie maatregelen uit de miljoenennota. Wie gaat erop vooruit en wie erop achteruit? Bespreek wat een coalitie daarbij moet afwegen.'},
  {id:'democratie',naam:'Internationale Dag van de Democratie',wanneer:'15 september',van:[9,1],tot:[9,16],les:['2a','8a'],
    po:'Houd een klassenvergadering over een echte keuze in de klas en laat iedereen stemmen.',
    vo:'Houd een lagerhuisdebat over een stelling uit het nieuws en vergelijk de stemming vooraf en achteraf.'},
  {id:'kinderrechten',naam:'Dag van de Rechten van het Kind',wanneer:'20 november',van:[11,1],tot:[11,21],les:['2d','4b'],
    po:'Speur als detective door de school naar kinderrechten: waar zie je een kinderrecht in de praktijk?',
    vo:'Zoek een land waar een kinderrecht onder druk staat en vergelijk met Nederland. Wie houdt toezicht op het Kinderrechtenverdrag?'},
  {id:'mensenrechten',naam:'Dag van de Rechten van de Mens',wanneer:'10 december',van:[11,25],tot:[12,11],les:['4b','7c'],
    po:'Lees artikel 1 van de Grondwet samen en bedenk een voorbeeld uit de klas.',
    vo:'Kies twee grondrechten die kunnen botsen en speel een korte rechtszaak na.'},
  {id:'racisme',naam:'Internationale Dag tegen Racisme en Discriminatie',wanneer:'21 maart',van:[3,7],tot:[3,22],les:['3b','8b'],
    po:'Bespreek het verschil tussen een feit, een mening en een vooroordeel met voorbeelden uit de klas.',
    vo:'Laat zien hoe een stereotype via een vooroordeel tot discriminatie kan leiden, en hoe je dat proces doorbreekt.'},
  {id:'herdenking',naam:'Nationale Herdenking en Bevrijdingsdag',wanneer:'4 en 5 mei',van:[4,18],tot:[5,6],les:['1b','12b'],
    po:'Wat betekent vrijheid voor jou? Maak samen een vrijheidsmuur met tekeningen en zinnen.',
    vo:'Bespreek: welke vrijheden kregen we terug in 1945, en wat hoort een democratie te doen tegen wie die vrijheid wil afschaffen?'},
  {id:'ketikoti',naam:'Keti Koti, herdenking van de afschaffing van de slavernij',wanneer:'1 juli',van:[6,15],tot:[7,2],les:['5b','10b'],
    po:'Vertel wat Keti Koti betekent (de ketenen zijn gebroken) en bespreek wat gelijkwaardigheid is.',
    vo:'Waarom herdenken we de slavernij nog steeds? Bespreek hoe het verleden doorwerkt in ongelijkheid nu, met bronnen.'},
  {id:'verkiezingen2027',naam:'Verkiezingen Provinciale Staten en waterschappen',wanneer:'maart 2027',van:[2,1],tot:[3,20],jaar:2027,les:['5a','10a'],
    po:'Organiseer een klassenverkiezing over iets in de buurt. Wat doen de provincie en het waterschap?',
    vo:'Doe mee aan scholierenverkiezingen of houd er zelf een. Vergelijk daarna de uitslag in de klas met de echte uitslag.'}
];

// ===== Klassenopdrachten: bibliotheek met lesbrieven, oefenset delen en terugblik =====
// De inhoud staat in src/lesbrief-inhoud.js (vijf lesbrieven per niveau, één per burgerschapstaak). De cyclus per
// lesbrief (zie DIDACTIEK.md): 1) oefenen in de app, 2) doen in de klas, 3) bespreken, 4) terugblikken in de app.
// Anoniem door ontwerp: de oefenset en de terugblik gaan via een link (#les=…, #terugblik=…); de terugblik bestaat uit
// keuzeknoppen zonder open tekst en blijft op het apparaat van de leerling (in S.terug).
const lesThema = l => l.th?TH[l.th]:null;
const lesOefenNaam = l => { const t=lesThema(l); return t?`${t.ic} ${t.naam}`:DOM[l.dom].naam };
const lesLink = (soort,l) => { const k=lokaalKeuze(); return location.origin+location.pathname+'#'+soort+'='+l.id+(k&&soort==='les'?'&g='+lokaalCode(k):'') };
function lesOefenCtx(l){ const t=lesThema(l); return t?{modus:'tijdvak',tv:t.nr,niv:l.niv,les:l.id,n:10}:{modus:'domein',dom:l.dom,niv:l.niv,les:l.id,n:10} }
const lesTaakChip = l => `<span class="chip lestaak lestaak-${l.taak}">${LESTAKEN[l.taak].ic} ${esc(LESTAKEN[l.taak].naam)}</span>`;

// ---------- de bibliotheek ----------
SCHERMEN.lesbrieven=function(p){
  const niv=+(p&&p.niv)||(S&&S.niv)||(DOC.lesNiv)||1; DOC.lesNiv=niv; const N=NIVEAUS[niv-1];
  const lijst=LESBRIEVEN.filter(l=>l.niv===niv);
  return `<div class="wrap"><div class="top"><button class="terug" onclick="go(DOC.data?'docent':S&&S.naam?'home':'docentLogin')">← Terug</button><h1>Klassenopdrachten</h1></div>
   <p class="zacht">Vijf lesbrieven per niveau, één per burgerschapstaak. Kies wat bij uw groep past. Elke lesbrief heeft dezelfde opbouw: eerst oefenen in de app, dan doen en bespreken in de klas, en tot slot een korte terugblik in de app.</p>
   <div class="kaart lokaal geenprint" style="margin-bottom:14px">${lokaalKiesHtml("go('lesbrieven',{niv:"+niv+"})")}</div>
   <div class="nivkeuze lesniv" role="group" aria-label="Niveau">${NIVEAUS.map(x=>`<button class="${x.n===niv?'aan':''}" onclick="go('lesbrieven',{niv:${x.n}})" title="${esc(x.ref)}">${x.n}</button>`).join('')}</div>
   ${kalenderNuHtml(niv)}
   <h2 class="sectie">Niveau ${niv} · ${esc(N.ref)} · ${esc(N.titel)}</h2>
   <div class="lesraster">${lijst.map(l=>`<button class="kaart lescel" onclick="go('lesbrief',{id:'${l.id}'})">
     ${lesTaakChip(l)}<h3>${esc(l.titel)}</h3><p class="zacht klein">${esc(l.vorm)} · ${l.duur} minuten</p><p class="klein">${esc(l.doel)}</p>${lesGegeven()[l.id]?`<span class="chip">✓ gegeven op ${esc(new Date(lesGegeven()[l.id]).toLocaleDateString('nl-NL'))}</span>`:''}</button>`).join('')}</div>
   <div class="voet geenprint" style="justify-content:flex-start;margin-top:14px"><button class="knop zacht" onclick="go('kerndoelen',{sec:${niv}<=6?'po':${niv}<=8?'vo':'ml'})">🗺 Kerndoelenkaart</button></div>
   <p class="zacht klein" style="margin-top:18px">De lesbrieven sluiten aan op de kerndoelen burgerschap (SLO, 2025) en de eindtermen maatschappijleer. De didactische keuzes en de onderbouwing uit onderzoek staan op de pagina <a href="#" onclick="go('lesDidactiek');return false">Zo zijn de lesbrieven opgebouwd</a>.</p>
  </div>${VOET()}`;
};

// ---------- één lesbrief (ook om te printen) ----------
SCHERMEN.lesbrief=function(p){
  const l=LB[p&&p.id]||LESBRIEVEN[0], N=NIVEAUS[l.niv-1], regels=l.niv<=6?GESPREKSREGELS.jong:GESPREKSREGELS.oud;
  const lijst=a=>`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
  const klaarzet=serverModus()&&DOC.code&&DOC.data&&!DOC.data.lokaal&&(DOC.data.klassen||[]).length?`<div class="lesklaar"><select id="lesKlas" aria-label="Klas">${DOC.data.klassen.map(k=>`<option>${esc(k)}</option>`).join('')}</select><button class="knop zacht klein" onclick="lesKlaarzetten('${l.id}')">Zet de oefenset klaar voor deze klas</button></div>`:'';
  return `<div class="wrap smal lesbrief"><div class="top geenprint"><button class="terug" onclick="go('lesbrieven',{niv:${l.niv}})">← Alle lesbrieven van niveau ${l.niv}</button><button class="knop zacht klein" onclick="window.print()">🖨 Printen</button></div>
   <span class="eyebrow">Klassenopdracht · Niveau ${l.niv} · ${esc(N.ref)}</span>
   <h1 style="margin:6px 0 10px">${esc(l.titel)}</h1>
   <p>${lesTaakChip(l)} <span class="chip">⏱ ${l.duur} minuten</span> <span class="chip">${esc(l.vorm)}</span></p>
   <div class="kaart lesdoel"><b>Doel voor de leerling:</b> ${esc(l.doel)}<br><span class="zacht klein">Kerndoelen: ${esc(l.kd)} · Nodig: ${esc(l.nodig)}</span></div>
   <h2 class="sectie">1 · Oefenen in de app (10 minuten, vooraf)</h2>
   <div class="kaart"><p style="margin-top:0">De leerlingen oefenen tien opgaven over <b>${esc(lesOefenNaam(l))}</b> op niveau ${l.niv}. Zo hebben ze de begrippen paraat voordat het gesprek begint.</p>
    <p class="klein">Link voor de leerlingen:</p><div class="leslink"><code>${esc(lesLink('les',l))}</code><button class="knop zacht klein geenprint" onclick="lesKopieer('${esc(lesLink('les',l))}')">Kopieer</button></div>
    ${klaarzet}</div>
   <h2 class="sectie">2 · Doen in de klas</h2>
   <div class="kaart"><ol class="lesstappen">${l.stap.map(x=>{ const m=x.match(/^([^:]{2,24}): (.*)$/); return `<li>${m?`<b>${esc(m[1])}:</b> ${esc(m[2])}`:esc(x)}</li>` }).join('')}</ol></div>
   ${lokaalLesHtml(l)}
   <h2 class="sectie">3 · Bespreken</h2>
   <div class="kaart"><p style="margin-top:0"><b>Gespreksregels</b></p>${lijst(regels)}<p><b>Doorvragen</b></p>${lijst(l.vraag)}
    <p><b>Vast of open?</b> <span class="klein">Dit staat vast: ${esc(VAST_OPEN[l.taak].vast)} Dit is een open vraag, waarover redelijke mensen verschillen (blijf hier neutraal): ${esc(VAST_OPEN[l.taak].open)}</span></p>
    ${l.gevoelig?`<p class="lesgevoelig">${esc(GEVOELIG)}</p>`:''}</div>
   <h2 class="sectie">Thuisvraag</h2>
   <div class="kaart lesthuis"><p style="margin-top:0">🏠 <b>${esc(l.thuis)}</b></p><p class="zacht klein" style="margin-bottom:0">Geef de vraag mee naar huis. Praten over democratie thuis maakt de kans groter dat kinderen later meedoen. De vraag is vrijwillig: niemand hoeft in de klas te vertellen wat er thuis gezegd is of wat ouders stemmen.</p></div>
   <h2 class="sectie">4 · Terugblik in de app (3 minuten, na de les)</h2>
   <div class="kaart"><p style="margin-top:0">Drie korte vragen met knoppen, zonder namen en zonder open tekst. De leerling kijkt terug op het doel, op het gesprek en op wat hij of zij meeneemt.</p>
    <div class="leslink"><code>${esc(lesLink('terugblik',l))}</code><button class="knop zacht klein geenprint" onclick="lesKopieer('${esc(lesLink('terugblik',l))}')">Kopieer</button></div></div>
   <div class="kaart geenprint lesgegeven"><label><input type="checkbox" ${lesGegeven()[l.id]?'checked':''} onchange="lesZetGegeven('${l.id}',this.checked);melding(this.checked?'Op de kerndoelenkaart gezet.':'Van de kerndoelenkaart gehaald.')"> Deze lesbrief heb ik gegeven <span class="zacht klein">(telt mee op de kerndoelenkaart, blijft op dit apparaat)</span></label></div>
   <h2 class="sectie">Kijkwijzer: zo ziet u dat het lukt</h2>
   <div class="kaart">${lijst(l.kijk)}</div>
   <h2 class="sectie">Differentiëren</h2>
   <div class="kaart"><p style="margin-top:0"><b>Makkelijker:</b> ${esc(l.mak)}</p><p style="margin-bottom:0"><b>Moeilijker:</b> ${esc(l.moe)}</p>${l.vmbo?`<p style="margin-bottom:0"><b>Voor vmbo-basis en vmbo-kader:</b> ${esc(l.vmbo)}</p>`:''}</div>
   ${kkHtml(l)}
  </div>${VOET()}`;
};
function lesKopieer(t){ try{ navigator.clipboard.writeText(t).then(()=>melding('Link gekopieerd.'),()=>melding('Kopiëren lukte niet. Selecteer de link en kopieer hem zelf.')) }catch(e){ melding('Kopiëren lukte niet. Selecteer de link en kopieer hem zelf.') } }
async function lesKlaarzetten(id){
  const l=LB[id], t=lesThema(l), klas=$('#lesKlas').value;
  const opdracht={titel:'Klassenopdracht: '+l.titel,niv:l.niv,dom:t?t.dom:l.dom,tv:t?t.nr:undefined,n:10};
  try{ const j=await api('klasinstelling',{docentcode:DOC.code,klas,opdracht}); DOC.data.klasinst[klas]=j.klasinst; melding('De oefenset staat klaar voor '+esc(klas)+'.') }catch(e){ melding(esc(e.message)) }
}

// ---------- de leerling: oefenset via de link, daarna de terugblik ----------
function lesStart(id){
  const l=LB[id]; if(!l) return go('home');
  if(!S||!S.naam||!S.niv) return go('lesbrief',{id});
  startOefen(lesOefenCtx(l)); SES.titel='Klassenopdracht: '+l.titel;
}
function lesNaOefenHtml(id){ const l=LB[id]; if(!l) return '';
  return `<div class="kaart melden" style="text-align:left"><b>Straks in de klas: ${esc(l.titel)}.</b><br>${esc(l.doel)}</div>` }
function lesThuisHtml(id){ const l=LB[id]; return l&&l.thuis?`<div class="kaart lesthuis" style="text-align:left">🏠 <b>Thuisvraag:</b> ${esc(l.thuis)}</div>`:'' }
const TERUGVRAGEN = [
  {v:'Hoe goed lukte het doel van de les?',o:['Nog niet','Een beetje','Goed','Heel goed']},
  {v:'Wat deed jij in het gesprek?',o:['Ik zei wat ik vond','Ik luisterde vooral','Ik vond het lastig om mee te doen']},
  {v:'Wat neem je mee?',o:['Ik weet er nu meer over','Ik kijk er nu anders naar','Ik wil er meer over weten','Ik denk er nog steeds anders over, en dat mag']}
];
SCHERMEN.terugblik=function(p){
  const l=LB[p&&p.id]; if(!l) return SCHERMEN.lesbrieven({});
  DOC.terug=DOC.terug||{}; const a=DOC.terug[l.id]||[];
  const klaar=TERUGVRAGEN.every((_,i)=>a[i]!=null);
  return `<div class="wrap smal"><div class="kaart"><span class="eyebrow" style="color:var(--knop)">Terugblik · ${esc(l.titel)}</span>
   <p class="klein zacht" style="margin:8px 0 0">Het doel was: ${esc(l.doel)}</p>
   ${TERUGVRAGEN.map((q,i)=>`<h3 style="margin:18px 0 8px">${esc(q.v)}</h3><div class="terugknoppen">${q.o.map((o,j)=>`<button class="knop ${a[i]===j?'':'zacht'}" onclick="terugKies('${l.id}',${i},${j})">${esc(o)}</button>`).join('')}</div>`).join('')}
   <div class="voet"><button class="knop vol" ${klaar?'':'disabled'} onclick="terugKlaar('${l.id}')">Klaar</button></div>
   <p class="zacht klein">Je antwoorden blijven op dit apparaat. Er staat geen naam bij.</p></div></div>${VOET()}`;
};
function terugKies(id,i,j){ DOC.terug=DOC.terug||{}; const a=(DOC.terug[id]=DOC.terug[id]||[]); a[i]=j; go('terugblik',{id}) }
function terugKlaar(id){
  const a=(DOC.terug||{})[id]; if(!a) return;
  if(S&&S.naam){ S.terug=Object.assign({},S.terug||{},{[id]:{t:Date.now(),a:a.slice()}}); bewaar() }
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><div class="groot">🙌</div><h2 style="margin-top:0">Dank je wel!</h2><p class="zacht">Terugkijken helpt je om te onthouden wat je geleerd hebt.</p>${lesThuisHtml(id)}<div class="voet" style="justify-content:center"><button class="knop" onclick="go(S&&S.naam?'home':'welkom')">Verder</button></div></div></div>`});
}

// ---------- uitleg over de opbouw ----------
SCHERMEN.lesDidactiek=function(){
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('lesbrieven')">← Lesbrieven</button><h1>Zo zijn de lesbrieven opgebouwd</h1></div>
   <div class="kaart"><p style="margin-top:0">Elke lesbrief volgt dezelfde vier stappen. Die keuze is gebaseerd op onderzoek naar burgerschapsonderwijs.</p>
   <ol>
    <li><b>Oefenen in de app.</b> Kennis van de democratische rechtsstaat is een voorwaarde om mee te kunnen praten. Oefenen door jezelf te overhoren werkt beter dan herlezen (Adesope e.a., 2017).</li>
    <li><b>Doen in de klas.</b> Leerlingen leren burgerschap door het te ervaren: stemmen, debatteren, een conflict oplossen, iets doen voor een ander. Coöperatieve werkvormen met een eigen taak voor iedereen werken (Johnson en Johnson, 2009).</li>
    <li><b>Bespreken in een open klasklimaat.</b> Waar leerlingen veilig hun mening kunnen geven en verschillende standpunten horen, groeien kennis en betrokkenheid, juist ook bij leerlingen met minder kansen (Campbell, 2008). Bij open vragen blijft de leerkracht neutraal, bij de basiswaarden niet (Hess en McAvoy, 2015).</li>
    <li><b>Terugblikken.</b> Reflectie maakt maatschappelijke projecten effectiever (Celio, Durlak en Dymnicki, 2011).</li>
   </ol>
   <p>De vijf lesbrieven per niveau volgen de burgerschapstaken van Ten Dam en collega's (2011): democratisch handelen, omgaan met verschillen, omgaan met conflicten, verantwoordelijkheid nemen, aangevuld met media en informatie (digitale geletterdheid).</p>
   <p class="zacht klein" style="margin-bottom:0">Meer uitleg en de volledige bronnen staan in DIDACTIEK.md in de broncode van de app.</p></div></div>${VOET()}`;
};

// ---------- jaarkalender: momenten die nu of binnenkort spelen ----------
function kalenderNu(d=new Date()){
  const md=d.getMonth()+1, dag=d.getDate(), x=md*100+dag;
  return KALENDER.filter(k=>{ if(k.jaar&&k.jaar!==d.getFullYear()) return false; const v=k.van[0]*100+k.van[1], t=k.tot[0]*100+k.tot[1]; return v<=t?(x>=v&&x<=t):(x>=v||x<=t) });
}
function kalenderNuHtml(niv){
  const nu=kalenderNu(); if(!nu.length) return `<p class="klein geenprint" style="margin:0 0 10px"><a href="#" onclick="go('kalender');return false">📅 Jaarkalender: burgerschap bij echte momenten</a></p>`;
  return nu.map(k=>`<div class="kaart lokaal" style="margin:0 0 12px"><b>📅 Binnenkort: ${esc(k.naam)} (${esc(k.wanneer)})</b><p style="margin:6px 0">${esc(niv<=6?k.po:k.vo)}</p><p class="klein" style="margin:0">Past bij: ${k.les.map(id=>`<a href="#" onclick="go('lesbrief',{id:'${id}'});return false">${esc(LB[id].titel)}</a>`).join(' · ')} · <a href="#" onclick="go('kalender');return false">Hele jaarkalender</a></p></div>`).join('');
}
SCHERMEN.kalender=function(){
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('lesbrieven')">← Klassenopdrachten</button><h1>Jaarkalender</h1><button class="knop zacht klein geenprint" onclick="window.print()">🖨 Printen</button></div>
   <p class="zacht">Burgerschap wordt herkenbaarder als het aansluit bij wat er in het land gebeurt. Bij elk moment staat een korte opdracht voor de basisschool en voor het voortgezet onderwijs, met de lesbrieven die erbij passen.</p>
   ${KALENDER.map(k=>`<div class="kaart" style="margin-top:12px"><span class="eyebrow" style="color:var(--knop)">${esc(k.wanneer)}</span><h3 style="margin:6px 0">${esc(k.naam)}</h3>
     <p style="margin:0 0 6px"><b>Basisschool:</b> ${esc(k.po)}</p><p style="margin:0 0 6px"><b>Voortgezet onderwijs:</b> ${esc(k.vo)}</p>
     <p class="klein" style="margin:0">Lesbrieven: ${k.les.map(id=>`<a href="#" onclick="go('lesbrief',{id:'${id}'});return false">${esc(LB[id].titel)} (niveau ${LB[id].niv})</a>`).join(' · ')}</p></div>`).join('')}
  </div>${VOET()}`;
};

// ===== Vaardighedenkaart: na de klassenopdracht legt de leerkracht in een paar tikken vast hoe het in de klas ging =====
// Op klasniveau, nooit per kind (anoniem door ontwerp). Per kijkwijzerpunt: nog niet, deels of goed. Plus de terugblik
// van de klas in één tik. Zo ontstaat zicht op vaardigheden zonder zelfrapportage van kinderen (Nieuwelink, 2026), en de
// app stelt de volgende lesbrief voor. Alles staat alleen op dit apparaat (sleutel bon_klaskaart).
const KK_SCHAAL=['Nog niet','Deels','Goed'];
const KK_TERUG=['Minder dan de helft','Ongeveer de helft','Meer dan de helft'];
const klasKaart = () => { try{ return JSON.parse(localStorage.getItem('bon_klaskaart')||'{}') }catch(e){ return {} } };
function kkZet(id,i,x){ const k=klasKaart(); const r=k[id]||{t:Date.now(),s:[]}; r.s[i]=x; r.t=Date.now(); k[id]=r; try{ localStorage.setItem('bon_klaskaart',JSON.stringify(k)) }catch(e){} lesZetGegeven(id,true); go('lesbrief',{id}) }
// score 0-100 voor één lesbrief (alleen ingevulde punten tellen)
function kkScore(id){ const r=klasKaart()[id]; if(!r) return null; const s=r.s.filter(x=>x!=null); return s.length?Math.round(s.reduce((a,b)=>a+b,0)/(s.length*2)*100):null }
// advies voor de volgende les
function kkAdvies(l){
  const sc=kkScore(l.id); if(sc==null) return '';
  const geg=lesGegeven(), zelfde=LESBRIEVEN.filter(x=>x.niv===l.niv&&!geg[x.id]&&x.id!==l.id);
  if(sc<50){ const lager=LESBRIEVEN.find(x=>x.niv===l.niv-1&&x.taak===l.taak);
    return `Deze vaardigheid heeft nog oefening nodig. Herhaal de opdracht met de makkelijkere variant (${esc(l.mak)})${lager?`, of neem eerst <a href="#" onclick="go('lesbrief',{id:'${lager.id}'});return false">${esc(lager.titel)}</a> van niveau ${lager.niv}`:''}.` }
  if(sc<80) return `Dit gaat de goede kant op. Kies een volgende lesbrief en let opnieuw op ${esc(LESTAKEN[l.taak].uitleg)}.${zelfde.length?` Op dit niveau staat nog open: <a href="#" onclick="go('lesbrief',{id:'${zelfde[0].id}'});return false">${esc(zelfde[0].titel)}</a>.`:''}`;
  const hoger=LESBRIEVEN.find(x=>x.niv===l.niv+1&&x.taak===l.taak);
  return `Dit beheerst de klas goed.${zelfde.length?` Kies een andere taak op dit niveau, bijvoorbeeld <a href="#" onclick="go('lesbrief',{id:'${zelfde[0].id}'});return false">${esc(zelfde[0].titel)}</a>`:''}${hoger?`${zelfde.length?', of':' Ga door met'} <a href="#" onclick="go('lesbrief',{id:'${hoger.id}'});return false">${esc(hoger.titel)}</a> van niveau ${hoger.niv}`:''}. Probeer ook de moeilijkere variant: ${esc(l.moe)}`;
}
function kkHtml(l){
  const r=klasKaart()[l.id]||{s:[]};
  const rij=(tekst,i,schaal)=>`<div class="kkrij"><span>${esc(tekst)}</span><div class="kkknop" role="group" aria-label="${esc(tekst)}">${schaal.map((o,x)=>`<button class="knop klein ${r.s[i]===x?'':'zacht'}" onclick="kkZet('${l.id}',${i},${x})">${esc(o)}</button>`).join('')}</div></div>`;
  const ad=kkAdvies(l);
  return `<h2 class="sectie geenprint">Na de les: hoe ging het in de klas?</h2>
   <div class="kaart geenprint kk"><p style="margin-top:0" class="klein">Kijk naar de klas als geheel, niet naar één kind. Tik per punt uit de kijkwijzer. Het blijft op dit apparaat en vult de vaardighedenkaart.</p>
   ${l.kijk.map((k,i)=>rij(k,i,KK_SCHAAL)).join('')}
   ${rij('Terugblik: hoeveel leerlingen kozen bij het doel "Goed" of "Heel goed"?',l.kijk.length,KK_TERUG)}
   ${ad?`<p class="kkadvies"><b>Advies voor de volgende les:</b> ${ad}</p>`:''}</div>`;
}
// overzicht per burgerschapstaak: gemiddelde van de laatste drie lesbrieven met die taak
function kkPerTaak(){
  const k=klasKaart(); return Object.keys(LESTAKEN).map(t=>{ const ids=Object.keys(k).filter(id=>LB[id]&&LB[id].taak===t).sort((a,b)=>k[b].t-k[a].t).slice(0,3);
    const sc=ids.map(kkScore).filter(x=>x!=null); return {t,n:sc.length,sc:sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length):null} });
}
function kkOverzichtHtml(){
  const r=kkPerTaak(); if(!r.some(x=>x.n)) return `<div class="kaart"><h3 class="kaartkop">Vaardighedenkaart van de klas</h3><p class="zacht klein" style="margin:0">Nog leeg. Vul na een klassenopdracht in hoe het ging; dan verschijnt hier per burgerschapstaak hoe ver de klas is.</p></div>`;
  return `<div class="kaart"><h3 class="kaartkop">Vaardighedenkaart van de klas</h3><p class="zacht klein">Gemiddelde van de laatste drie klassenopdrachten per taak, zoals u ze na de les beoordeelde.</p>
   ${r.map(x=>`<div class="minirij"><span>${LESTAKEN[x.t].ic} ${esc(LESTAKEN[x.t].naam)}</span>${x.sc==null?'<span class="zacht klein">nog niet beoordeeld</span>':balk(x.sc,'var(--knop)')+`<b>${x.sc}%</b>`}</div>`).join('')}</div>`;
}

// ===== Kerndoelenkaart: welke kerndoelen burgerschap komen aan bod, per niveau, in de app en in de klas =====
// Voor de leerkracht, de intern begeleider en het gesprek met de inspectie (standaard OP0: doelgericht, met een logische opbouw,
// herkenbaar). De kaart leest de kerndoelen uit de thema's (veld kd) en uit de lesbrieven (veld kd). Welke lesbrieven
// gegeven zijn, vinkt de leerkracht zelf aan; dat staat alleen op dit apparaat (sleutel bon_gegeven), zonder namen.
const KERNDOELEN = {
  po:{naam:'Basisschool',niv:[1,2,3,4,5,6],doelen:[
    ['19A','School als oefenplaats','oefenen met democratisch handelen in de klas en op school'],
    ['20A','Basiswaarden en rechten','vrijheid, gelijkwaardigheid, solidariteit, grondrechten en kinderrechten'],
    ['20B','Omgaan met verschillen','achtergrond, cultuur, levensbeschouwing, gender, beperking'],
    ['21A','Democratie en bestuur','samen besluiten, gemeente, provincie, Rijk en verkiezingen'],
    ['21B','Bijdragen aan de samenleving','meedoen, duurzaamheid en omgaan met geld'],
    ['dig','Digitale geletterdheid','nieuws, informatie beoordelen, veilig en respectvol online']]},
  vo:{naam:'Onderbouw voortgezet onderwijs',niv:[7,8],doelen:[
    ['18A','School als oefenplaats','dialoog, meningsvorming en democratische besluitvorming'],
    ['19A','Basiswaarden en rechtsstaat','grondrechten, machtenscheiding, rechtspraak en verdragen'],
    ['19B','Omgaan met verschillen','diversiteit, discriminatie en levensbeschouwing'],
    ['20A','Democratie','bestuurslagen, parlement, verkiezingen en de Europese Unie'],
    ['20B','Maatschappelijke vraagstukken','duurzaamheid, werk, zorg en solidariteit'],
    ['dig','Digitale geletterdheid','mediawijsheid, algoritmes en desinformatie']]},
  ml:{naam:'Maatschappijleer (bovenbouw)',niv:[9,10,11,12],doelen:[
    ['B','Rechtsstaat en waarden','grondrechten, rechtspraak (programma 2007 en concepten)'],
    ['C','Democratie en sociale cohesie','parlementaire democratie, binding en media'],
    ['D','Politiek, macht en verzorgingsstaat','besluitvorming, partijen, sociale zekerheid'],
    ['E','Samenleving, dilemma\'s en rechtvaardigheid','pluriforme samenleving, migratie, rechtvaardigheid']]}
};
// kd-tekst naar codes, bijvoorbeeld 'po 19A, digitale geletterdheid 22B · vo 21B · ML C3' -> po:19A, po:dig, vo:dig, ml:C
function kdCodes(kd){
  const uit=new Set();
  String(kd||'').split('·').forEach(seg=>{
    const s=seg.trim();
    const ml=s.match(/^(?:ML|maatschappijleer)\b/i);
    if(ml){ (s.match(/\b([B-E])\d*\b/g)||[]).forEach(x=>uit.add('ml:'+x[0])); if(/maatschappijleer/i.test(s)&&!/\b[B-E]\d*\b/.test(s)) uit.add('ml:alg'); return }
    const sec=(s.match(/\b(po|vo)\b/)||[])[1]; if(!sec) return;
    (s.match(/\b(1[89]|2[0-4])([A-C])?\b/g)||[]).forEach(c=>{ const n=parseInt(c), l=c.replace(/\d+/,'');
      const dig=sec==='po'?n>=22:n>=21; uit.add(sec+':'+(dig?'dig':n+(l||'A'))) });
  });
  return [...uit];
}
const lesGegeven = () => { try{ return JSON.parse(localStorage.getItem('bon_gegeven')||'{}') }catch(e){ return {} } };
function lesZetGegeven(id,aan){ const g=lesGegeven(); if(aan) g[id]=Date.now(); else delete g[id]; try{ localStorage.setItem('bon_gegeven',JSON.stringify(g)) }catch(e){} }
// het aanbod per kerndoel en niveau: thema's in de app en lesbrieven
function kerndoelAanbod(sec,code,niv){
  const key=sec+':'+code;
  const th=THEMAS.filter(t=>niv>=t.van&&niv<=t.tot&&kdCodes(t.kd).includes(key));
  const lb=LESBRIEVEN.filter(l=>l.niv===niv&&(kdCodes(l.kd).includes(key)||(sec==='ml'&&kdCodes(l.kd).includes('ml:alg')&&(l.th&&kdCodes((TH[l.th]||{}).kd).includes(key)))));
  return {th,lb};
}
SCHERMEN.kerndoelen=function(p){
  const sec=(p&&p.sec)||(DOC.kdSec)||'po'; DOC.kdSec=sec; const K=KERNDOELEN[sec], geg=lesGegeven();
  const cel=(code,n)=>{ const a=kerndoelAanbod(sec,code,n); const gg=a.lb.filter(l=>geg[l.id]);
    if(!a.th.length&&!a.lb.length) return '<td class="kdcel leeg">–</td>';
    return `<td class="kdcel"><span title="${esc(a.th.map(t=>t.naam).join(', '))}">${a.th.length?'📱 '+a.th.length:''}</span>${a.lb.length?` <span title="${esc(a.lb.map(l=>l.titel).join(', '))}">📋 ${gg.length}/${a.lb.length}</span>`:''}</td>` };
  const totaal=code=>{ const r=K.niv.map(n=>kerndoelAanbod(sec,code,n)); const th=r.some(a=>a.th.length), lb=r.flatMap(a=>a.lb), gg=lb.filter(l=>geg[l.id]);
    return `<td class="kdcel">${th?'✓ app':'<span class="zacht">geen app</span>'} · ${gg.length?`<b>✓ ${gg.length} gegeven</b>`:lb.length?'<span class="zacht">nog niet gegeven</span>':'<span class="zacht">geen lesbrief</span>'}</td>` };
  return `<div class="wrap"><div class="top geenprint"><button class="terug" onclick="go('lesbrieven')">← Klassenopdrachten</button><h1>Kerndoelenkaart</h1><button class="knop zacht klein" onclick="window.print()">🖨 Printen</button></div>
   <h1 class="alleenprint">Kerndoelenkaart burgerschap · ${esc(K.naam)}</h1>
   <p class="zacht">Per kerndoel en per niveau ziet u wat er in het aanbod zit: 📱 het aantal thema's waarmee leerlingen in de app oefenen, 📋 het aantal klassenopdrachten (gegeven/beschikbaar). Vink in een lesbrief aan dat u hem gegeven hebt; dat blijft op dit apparaat. Zo laat u zien dat het burgerschapsonderwijs doelgericht, met een logische opbouw en herkenbaar is.</p>
   <div class="nivkeuze geenprint" role="group" aria-label="Schoolsoort">${Object.entries(KERNDOELEN).map(([k,x])=>`<button class="${k===sec?'aan':''}" onclick="go('kerndoelen',{sec:'${k}'})">${esc(x.naam)}</button>`).join('')}</div>
   <div class="kaart tabelwrap" style="margin-top:12px"><table class="kdtabel"><thead><tr><th>Kerndoel</th>${K.niv.map(n=>`<th title="${esc(NIVEAUS[n-1].ref)}">Niv. ${n}<br><span class="zacht klein">${esc(NIVEAUS[n-1].ref)}</span></th>`).join('')}<th>Samen</th></tr></thead>
   <tbody>${K.doelen.map(([code,naam,uit])=>`<tr><th scope="row">${sec==='ml'?'Domein':''} ${code==='dig'?'':esc(code)} ${esc(naam)}<br><span class="zacht klein">${esc(uit)}</span></th>${K.niv.map(n=>cel(code,n)).join('')}${totaal(code)}</tr>`).join('')}</tbody></table></div>
   <div style="margin-top:14px">${kkOverzichtHtml()}</div>
   <p class="zacht klein">Bronnen: SLO, definitieve conceptkerndoelen burgerschap en digitale geletterdheid (juli 2025), van kracht vanaf 1 augustus 2027; examenprogramma maatschappijleer. Afgedrukt op ${new Date().toLocaleDateString('nl-NL')}.</p>
  </div>${VOET()}`;
};

// ===== Ouderoverzicht: wekelijks rapportje (sterk, moeite, tip voor thuis), te printen of te delen =====
// Gebruikt alleen wat al op het apparaat staat; er worden geen nieuwe persoonsgegevens verzameld.
// Tips: samen praten over nieuws, regels en keuzes thuis is het krachtigst (gesprek aan tafel, voorbeelden uit de buurt).
const THUISTIP = {
  inspraak:['Laat uw kind thuis eens meebeslissen: wat eten we zaterdag, waar gaan we heen? Stem erover en praat na: was het eerlijk voor iedereen?','Praat over een stemming op school of in een club: wie mocht meestemmen, en wat gebeurde er met de minderheid?'],
  bestuur:['Wijs tijdens een wandeling aan wat de gemeente regelt: de stoep, de speeltuin, de vuilnisbak.','Zoek samen op wie de burgemeester en de wethouders van uw gemeente zijn en wat er deze maand in de gemeenteraad besproken wordt.'],
  rijk:['Kijk samen het Jeugdjournaal als het over de regering gaat en vraag: wie beslist hierover?','Kijk samen een stukje van een debat in de Tweede Kamer en praat over wat de Kamer controleert.'],
  verkiezingen:['Neem uw kind mee naar het stembureau en laat zien hoe stemmen werkt (zonder te zeggen wat u stemt, als u dat niet wilt).','Doe samen een stemhulp en praat over de verschillen tussen partijen, niet over wie gelijk heeft.'],
  europa:['Zoek op een kaart de landen van de Europese Unie en kijk welke munt ze gebruiken.','Praat over een EU-regel die u merkt: roamen zonder extra kosten, de oplader die overal past, vrij reizen.'],
  invloed:['Bedenk samen wat uw kind zou willen veranderen in de buurt en aan wie je dat kunt vragen.','Bekijk samen een petitie of een inspraakavond van de gemeente: hoe probeer je invloed te hebben?'],
  regels:['Maak samen een huisregel en bespreek waarom die er is. Is hij eerlijk voor iedereen?','Praat over een wet uit het nieuws: waarom bestaat deze wet, en wat gebeurt er als iemand hem overtreedt?'],
  grondrechten:['Praat over een recht dat iedereen heeft, zoals zeggen wat je vindt, en waar de grens ligt.','Lees samen artikel 1 van de Grondwet en zoek een voorbeeld uit het nieuws.'],
  mensenrechten:['Kies samen een kinderrecht (spelen, naar school gaan) en bedenk waar dat niet vanzelfsprekend is.','Praat over een nieuwsbericht over mensenrechten in een ander land: welk recht staat onder druk?'],
  machten:['Leg uit dat niemand alle macht mag hebben, ook de koning niet. Wie controleert wie?','Zoek samen een voorbeeld waarin een rechter de regering terugfloot, en praat over waarom dat belangrijk is.'],
  recht:['Praat over wat de politie doet en waarom je de politie kunt vertrouwen en om hulp kunt vragen.','Volg samen een rechtszaak in het nieuws: wie is de verdachte, wie de officier van justitie, wie de rechter?'],
  basiswaarden:['Praat aan tafel over eerlijk delen: krijgt iedereen hetzelfde, of krijgt wie meer nodig heeft meer?','Bespreek een nieuwsbericht waarin vrijheid en solidariteit botsen. Wat vindt uw kind, en waarom?'],
  normen:['Vraag bij een huisregel: welke waarde zit erachter? (Niet liegen: eerlijkheid.)','Vergelijk normen van vroeger en nu, of van verschillende families. Wat is veranderd, en waarom?'],
  dialoog:['Oefen bij een ruzie: eerst laten uitpraten, dan samenvatten wat de ander zei.','Voer samen een kleine discussie aan tafel en laat ieder eerst het argument van de ander herhalen.'],
  dilemma:['Stel een dilemma: je vriend spiekt, vertel je het? Praat over wat er allemaal meespeelt.','Bespreek een dilemma uit het nieuws: welke waarden botsen, en wat zijn de gevolgen van elke keuze?'],
  identiteit:['Maak samen een tekening of lijstje: bij welke groepen hoor jij?','Praat over groepsdruk: wanneer deed je iets omdat de groep het wilde?'],
  diversiteit:['Lees een boek met een hoofdpersoon die anders leeft dan u. Wat is hetzelfde, wat is anders?','Praat over verschillen in de klas of op het werk: wat leer je van iemand die anders is?'],
  levensbeschouwing:['Praat over feesten uit verschillende geloven: Kerst, Suikerfeest, Chanoeka, Divali. Wat vieren mensen?','Bezoek samen een kerk, moskee of synagoge op een open dag, of kijk een documentaire.'],
  discriminatie:['Vraag: wat zou je doen als iemand in de klas wordt uitgelachen om hoe hij eruitziet?','Praat over een nieuwsbericht over discriminatie: wat is er gebeurd, en wat kun je ertegen doen?'],
  migratie:['Vraag aan opa of oma of er in de familie mensen verhuisd zijn naar een ander land.','Zoek samen het verschil op tussen een migrant, een vluchteling en een asielzoeker, en praat over een nieuwsbericht.'],
  meedoen:['Doe samen iets voor een ander: boodschappen voor een buur, zwerfafval opruimen.','Zoek samen vrijwilligerswerk dat past bij uw kind, of een maatschappelijke stage.'],
  duurzaam:['Kijk samen in de vuilnisbak: wat had niet weg gehoeven, wat kan apart?','Reken samen uit hoeveel energie of water uw gezin gebruikt, en kies één ding om te verbeteren.'],
  geld:['Geef zakgeld en laat uw kind zelf sparen voor iets wat het graag wil.','Maak samen een begroting voor een maand: wat komt binnen, wat gaat eruit?'],
  verzorgingsstaat:['Praat over wie zorgt voor mensen die ziek of oud zijn, en wie dat betaalt.','Bekijk samen een loonstrook (zonder bedragen als u dat liever niet laat zien): welke belastingen en premies gaan eraf?'],
  nieuws:['Kijk samen het Jeugdjournaal en vraag: is dit een feit of een mening?','Vergelijk samen hoe twee kranten over hetzelfde nieuws schrijven.'],
  online:['Maak samen afspraken over schermtijd en over wat je wel en niet deelt.','Praat over wat uw kind online meemaakt, zonder meteen de telefoon af te pakken.'],
  beinvloeding:['Kijk samen een reclame of een filmpje van een influencer: wat wil de maker dat je doet?','Vergelijk de tijdlijnen van twee gezinsleden: waarom zie je iets anders? Praat over algoritmes.'],
  desinfo:['Zoek samen uit of een opvallend bericht echt is: wie maakte het, en zeggen anderen hetzelfde?','Doe samen een omgekeerde zoekopdracht met een foto uit het nieuws en bekijk waar hij vandaan komt.'],
};
// Wat ouders beter niet doen: één zin per thema.
const NIET_DOEN = {
  inspraak:'Beslis niet alles zelf als u zegt dat er samen gekozen wordt; dan leert uw kind dat meepraten niets uitmaakt.',
  bestuur:'Zeg niet dat "de politiek" alles regelt; benoem welke laag (gemeente, provincie, waterschap of Den Haag) erover gaat.',
  rijk:'Haal regering en parlement niet door elkaar; de Tweede Kamer controleert juist de regering.',
  verkiezingen:'Vertel uw kind niet wat het moet vinden; laat het eigen argumenten zoeken.',
  europa:'Maak er geen voor- of tegenkamp van; laat eerst zien wat de EU doet en wat niet.',
  invloed:'Zeg niet dat "je toch niets kunt veranderen"; laat zien welke wegen er zijn.',
  regels:'Leg regels niet op zonder reden; uitleggen waarom helpt uw kind om regels te begrijpen.',
  grondrechten:'Gebruik "dat is mijn recht" niet om een ander te kwetsen; grondrechten gelden voor iedereen.',
  mensenrechten:'Maak het niet te eng; begin bij rechten die uw kind zelf herkent.',
  machten:'Zeg niet dat rechters "partij kiezen"; leg uit dat ze onafhankelijk zijn en de wet volgen.',
  recht:'Noem een verdachte niet meteen schuldig; iedereen is onschuldig tot de rechter anders beslist.',
  basiswaarden:'Gebruik vrijheid niet als argument om een ander te schaden; vrijheid stopt waar die van een ander begint.',
  normen:'Zeg niet dat uw normen de enige goede zijn; leg uit waarom ze voor u belangrijk zijn.',
  dialoog:'Onderbreek niet en win de discussie niet voor uw kind; laat het zelf zoeken naar een oplossing.',
  dilemma:'Geef niet meteen het goede antwoord; bij een dilemma telt de afweging.',
  identiteit:'Plak uw kind geen etiket op; identiteit verandert en mag groeien.',
  diversiteit:'Maak geen grapjes over groepen; kinderen nemen dat over.',
  levensbeschouwing:'Zeg niet dat één geloof (of geen geloof) dom is; respect voor elkaars overtuiging is een basisregel.',
  discriminatie:'Doe een vooroordeel niet af als "maar een grapje"; benoem het en leg uit waarom het pijn doet.',
  migratie:'Gebruik woorden als vluchteling en migrant niet door elkaar; ze betekenen iets anders.',
  meedoen:'Maak helpen niet tot een straf; laat zien dat het fijn is om iets te betekenen.',
  duurzaam:'Maak uw kind niet bang met het klimaat; laat zien wat wél werkt.',
  geld:'Los geldtekorten van uw kind niet steeds op; van een lege portemonnee leer je ook.',
  verzorgingsstaat:'Zeg niet dat belasting "weggegooid geld" is; laat zien waar het naartoe gaat.',
  nieuws:'Zeg niet dat "de media altijd liegen"; leer uw kind bronnen te vergelijken.',
  online:'Straf niet meteen als uw kind iets vervelends vertelt; dan vertelt het de volgende keer niets.',
  beinvloeding:'Verbied sociale media niet zonder uitleg; leer uw kind kijken hoe het beïnvloed wordt.',
  desinfo:'Deel zelf geen bericht dat u niet gecheckt hebt; uw kind kijkt mee.',
};
// In woorden in plaats van percentages: ouders zien inzet en groei, geen cijfer dat zorgen geeft.
const stand = b => b>=80?'stevig':b>=50?'op weg':b>0?'in opbouw':'nog niet geoefend';
function weekBegin(d=new Date()){ const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()); const dn=t.getDay()||7; t.setDate(t.getDate()-dn+1); return t.getTime() }
function ouderData(){
  const wb=weekBegin(); const n=S.niv;
  const geoefend=Object.entries(S.ld).filter(([id,x])=>LD[id]&&(x.u||x.l||0)>=wb).map(([id,x])=>({ld:LD[id],x}));
  const subs={}; geoefend.forEach(({ld,x})=>{ const k=ld.dom+'|'+ld.sub; (subs[k]=subs[k]||{dom:ld.dom,sub:ld.sub,b:[],n:0}).b.push(x.b); subs[k].n+=x.n||0 });
  const lijst=Object.values(subs).map(s=>Object.assign(s,{gem:Math.round(s.b.reduce((a,b)=>a+b,0)/s.b.length)}));
  const sterk=lijst.filter(s=>s.gem>=70).sort((a,b)=>b.gem-a.gem).slice(0,3);
  let moeite=lijst.filter(s=>s.gem<55).sort((a,b)=>a.gem-b.gem).slice(0,3);
  const fbNieuw=fbOpen().filter(([k,f])=>(f.t||0)>=wb);
  if(!moeite.length){ const m={}; fbOpen().forEach(([k])=>{ const l=LD[k]; const key=l.dom+'|'+l.sub; m[key]=m[key]||{dom:l.dom,sub:l.sub,gem:ldS(k).b,b:[],n:0} }); moeite=Object.values(m).slice(0,2) }
  const min=Math.round((S.week&&S.week[weekId()]||0)/60);
  return {n,min,geoefend:geoefend.length,sterk,moeite,fbNieuw:fbNieuw.length,dom:DOMEINEN.map(d=>({d,b:domB(n,d.id)}))};
}
function ouderTekst(o){
  const naam=S.naam.split(' ')[0];
  const r=[`Burgerschap op Niveau · weekoverzicht van ${naam} (${S.klas}), week van ${new Date(weekBegin()).toLocaleDateString('nl-NL',{day:'numeric',month:'long'})}`,'',
    `Niveau ${o.n}${NIVEAUS[o.n-1]&&NIVEAUS[o.n-1].ref?' ('+NIVEAUS[o.n-1].ref+')':''}. Deze week ${o.min} minuten geoefend aan ${o.geoefend} onderwerpen.`,
    'Per domein: '+o.dom.map(x=>`${x.d.naam}: ${stand(x.b)}`).join(', ')+'.',''];
  r.push('Gaat goed: '+(o.sterk.length?o.sterk.map(s=>subVan(s.dom,s.sub).naam).join(', '):'nog niets duidelijk sterk deze week; meer oefenen helpt.'));
  r.push('Kost nog moeite: '+(o.moeite.length?o.moeite.map(s=>subVan(s.dom,s.sub).naam).join(', '):'niets opvallends.'));
  const tip=o.moeite[0]?THUISTIP[o.moeite[0].sub]:null; if(tip) r.push('','Tip voor thuis: '+tip[S.niv<=6?0:1]);
  const niet=o.moeite[0]?NIET_DOEN[o.moeite[0].sub]:null; if(niet) r.push('Doe liever niet: '+niet);
  return r.join('\n');
}
SCHERMEN.ouders=function(){
  const o=ouderData(), naam=esc(S.naam.split(' ')[0]);
  const tip=o.moeite[0]?THUISTIP[o.moeite[0].sub]:null;
  const chip=s=>`<li><b style="color:${DOM[s.dom].k}">${esc(subVan(s.dom,s.sub).naam)}</b> <span class="zacht">${esc(DOM[s.dom].naam)}</span></li>`;
  const niet=o.moeite[0]?NIET_DOEN[o.moeite[0].sub]:null;
  return `<div class="wrap smal ouders"><div class="top"><h1>Voor ouders</h1><span class="chip">Week van ${new Date(weekBegin()).toLocaleDateString('nl-NL',{day:'numeric',month:'long'})}</span></div>
   <div class="kaart"><p style="margin-top:0">Dit is het weekoverzicht van <b>${naam}</b> (${esc(S.klas)}), nu op <b>niveau ${o.n}</b>${NIVEAUS[o.n-1]&&NIVEAUS[o.n-1].ref?' · '+esc(NIVEAUS[o.n-1].ref):''}.</p>
    <div class="statstrook"><div><b>${o.min}</b><span>minuten deze week</span></div><div><b>${o.geoefend}</b><span>onderwerpen geoefend</span></div><div><b>${o.fbNieuw}</b><span>nieuwe fouten om te herhalen</span></div></div>
    <div style="margin-top:14px">${o.dom.map(x=>`<div class="minirij"><span>${esc(x.d.kort||x.d.naam)}</span>${balk(x.b,x.d.k)}<b>${stand(x.b)}</b></div>`).join('')}</div></div>
   <div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--goed)">Gaat goed</span>${o.sterk.length?`<ul class="ouderlijst">${o.sterk.map(chip).join('')}</ul>`:`<p class="zacht">Deze week nog niets duidelijk sterk. Een paar korte oefenmomenten helpen al.</p>`}
    <span class="eyebrow" style="color:var(--fout);display:block;margin-top:14px">Kost nog moeite</span>${o.moeite.length?`<ul class="ouderlijst">${o.moeite.map(chip).join('')}</ul>`:`<p class="zacht">Niets opvallends.</p>`}</div>
   ${tip?`<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">Tip voor thuis</span><p>${esc(tip[S.niv<=6?0:1])}</p>${niet?`<p><b>Doe liever niet:</b> ${esc(niet)}</p>`:''}<p class="zacht klein">Kort en vaak werkt beter dan lang: tien minuten per dag is genoeg. Samen praten over het nieuws en over keuzes helpt het meest. Vraag vooral: "Waarom vind je dat?" en "Hoe weet je dat?" Uw eigen mening hoeft uw kind niet over te nemen.</p></div>`:''}
   <p class="zacht klein" style="margin-top:14px">Wat de woorden betekenen: <b>stevig</b> = gaat meestal goed, <b>op weg</b> = gaat steeds beter, <b>in opbouw</b> = net begonnen of nog lastig. Het niveau in de app is een indicatie, geen schooloordeel. Wie ziet wat: de docent ziet de voortgang en fouten van de klas; ouders zien alleen dit overzicht op het apparaat van hun kind.</p>
   <div class="voet" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button><button class="knop zacht" onclick="ouderKopieer()">Tekst kopiëren</button><button class="knop zacht" onclick="go('home')">Terug</button></div></div>`;
};
function ouderKopieer(){ const t=ouderTekst(ouderData()); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>melding('Gekopieerd. Plak het in een mail of app.')).catch(()=>{ prompt('Kopieer deze tekst:',t) }) }

// ===== Oefentoetsen onder toetsomstandigheden: eindtoets basisschool en toetsen per leerjaar in de onderbouw =====
// Vaste tijd met klok, geen uitleg of hulp tijdens de toets. De verdeling over de domeinen volgt de nadruk van de
// kerndoelen (po en onderbouw) en van het examenprogramma maatschappijleer (bovenbouw).
// Een oefentoets verandert het niveau niet en levert geen diploma op; fouten gaan wel naar de foutenbank.
const EXAMENS=[
  {id:'po',naam:'Eindtoets basisschool · burgerschap',ref:'groep 8',niveaus:[6,7,8],n:30,min:40,voor:'Voor groep 7 en 8',info:'Democratie, rechtsstaat, waarden, samenleven, geld en media door elkaar, op het niveau van groep 7 en 8. Zo zie je of je klaar bent voor de brugklas.',
    verdeling:{D:.2,R:.2,W:.15,S:.15,M:.15,N:.15}},
  {id:'ob',naam:'Toets onderbouw · de democratische rechtsstaat',ref:'klas 1-2',niveaus:[9,10],n:30,min:45,voor:'Voor klas 1 en 2',info:'Basiswaarden, grondrechten, bestuurslagen, trias politica, rechtspraak, diversiteit en mediawijsheid volgens de kerndoelen voor de onderbouw.',verdeling:{D:.2,R:.2,W:.15,S:.15,M:.15,N:.15}},
  {id:'ml',naam:'Toets maatschappijleer',ref:'klas 3-4',niveaus:[11,12],n:30,min:50,voor:'Voor vmbo klas 3-4 en havo/vwo klas 4',info:'Rechtsstaat, parlementaire democratie, verzorgingsstaat en pluriforme samenleving: een goede voorbereiding op het schoolexamen maatschappijleer.',verdeling:{D:.25,R:.2,W:.1,S:.2,M:.15,N:.1}},
];
SCHERMEN.oefentoets=function(){
  const laatste=id=>(S.toetsen||[]).filter(t=>t.soort==='Oefentoets'&&t.examen===id).slice(-1)[0];
  return `<div class="wrap smal"><div class="top"><h1>Oefentoets</h1></div><p class="zacht">Oefen onder toetsomstandigheden: met een vaste tijd en zonder uitleg tussendoor. De klok is verborgen tot je hem zelf aanzet; in de laatste 5 minuten zie je hem altijd. Na afloop zie je je score per domein en bekijk je je fouten.</p>
   ${EXAMENS.map(e=>{ const l=laatste(e.id); return `<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">${esc(e.voor)} · ${e.ref}</span><h2 style="margin:6px 0">${esc(e.naam)}</h2><p>${esc(e.info)}</p><p class="zacht klein">${e.n} opgaven · ${Math.round(e.min*(S.rustig?1.5:1))} minuten${S.rustig?' (met extra tijd)':''}${l?` · vorige keer ${l.totaal}% (${datumKort(l.tijd)})`:''}</p><div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startOefentoets('${e.id}')">Start oefentoets</button></div></div>` }).join('')}</div>`;
};
// toets volgens de verdeling over de domeinen, met de niveaus door elkaar; liefst toetsopgaven (ld.ctx) en elk leerdoel hooguit één keer
function maakToetsVolgensWijzer(e,bron){
  const per={}; let rest=e.n; DOMEINEN.forEach(d=>{ per[d.id]=Math.round(e.n*e.verdeling[d.id]); rest-=per[d.id] }); per[DOMEINEN[0].id]+=rest;
  const slots=[]; DOMEINEN.forEach(d=>{ for(let i=0;i<per[d.id];i++) slots.push({dom:d.id,niv:e.niveaus[i%e.niveaus.length]}) });
  const items=[];
  const gezien=new Set();   // nooit twee keer dezelfde vraag (zie uniekItem in toets.js)
  const maak=id=>uniekItem(()=>{ let it=maakItem(id,{trede:3,bron}); if(!['open','mc','tik','sab'].includes(it.vorm)) it=maakItem(id,{trede:3,vorm:VAST(it),bron}); return it },gezien);
  slots.forEach(x=>{ const lds=shuffle(LDS.filter(l=>l.niv===x.niv&&l.dom===x.dom&&!l.oefen)).sort((a,b)=>(b.ctx?1:0)-(a.ctx?1:0)); let gekozen=null;
    const vrij=lds.filter(l=>!items.some(y=>y.ld===l.id)); for(const ld of (vrij.length?vrij:lds)){ try{ gekozen=maak(ld.id); break }catch(err){} }
    if(gekozen) items.push(gekozen) });
  return shuffle(items);
}
const maakToetsItems=(niveaus,n,bron)=>maakToetsVolgensWijzer({n,niveaus,verdeling:Object.fromEntries(DOMEINEN.map(d=>[d.id,1/DOMEINEN.length]))},bron);
function startOefentoets(id){
  const e=EXAMENS.find(x=>x.id===id); const items=maakToetsVolgensWijzer(e,'toets');
  SES={soort:'toets',oefentoets:e,titel:'Oefentoets '+e.naam,niv:Math.max(...e.niveaus),herk:null,items,antw:[],res:[],i:0,n:items.length,start:Date.now(),eind:Date.now()+e.min*60000*(S.rustig?1.5:1)};
  toetsKlokStart(); volgendeItem();
}
const REF_GRENS=70;   // eigen indicatiegrens per referentieniveau (geen officiële cesuur)
let toetsKlokTimer=null;
function toetsKlokStart(){ clearInterval(toetsKlokTimer); toetsKlokTimer=setInterval(toetsKlokTik,1000) }
function toetsKlokTik(){
  if(!SES||!SES.eind){ clearInterval(toetsKlokTimer); return }
  const rest=Math.max(0,SES.eind-Date.now()); const el=$('#toetsKlok');
  // De klok staat standaard verborgen (tijdsdruk kan toetsangst versterken); de leerling kan hem zelf tonen.
  // In de laatste 5 minuten is hij altijd zichtbaar.
  if(el){ const m=Math.floor(rest/60000), s=Math.floor(rest/1000)%60; const zien=S.klokZien||rest<5*60000; el.textContent=zien?`⏱ ${m}:${String(s).padStart(2,'0')}`:'⏱ Toon tijd'; el.title=zien?'Tik om de klok te verbergen':'Tik om de resterende tijd te zien'; el.classList.toggle('bijna',rest<5*60000) }
  if(rest<=0&&SES.soort==='toets'){ clearInterval(toetsKlokTimer); melding('De tijd is om.');
    // niet-gemaakte opgaven tellen als fout
    for(let i=SES.antw.length;i<SES.items.length;i++){ SES.antw.push({it:SES.items[i],res:{goed:false,gegeven:'(niet gemaakt)',juist:'',zeker:null}}); SES.res.push(false) }
    SES.i=SES.n; eindeToets() }
}
const _naRenderToets=naRender;
naRender=function(){ _naRenderToets(); try{ if(SES&&SES.eind&&SES.soort==='toets'){ const top=$('#qz .top'); if(top&&!$('#toetsKlok')) top.insertAdjacentHTML('beforeend','<button type="button" class="chip toetsklok" id="toetsKlok" onclick="S.klokZien=!S.klokZien;bewaar(false);toetsKlokTik()"></button>'); toetsKlokTik() } }catch(e){} };
const _eindeToetsGewoon=eindeToets;
eindeToets=function(){
  if(!SES||!SES.oefentoets&&!SES.meting) return _eindeToetsGewoon();
  clearInterval(toetsKlokTimer); oefenActief=false;
  const e=SES.oefentoets||SES.meting, per={};
  DOMEINEN.forEach(d=>{ const l=SES.antw.filter(a=>a.it.dom===d.id); if(l.length) per[d.id]=Math.round(100*l.filter(a=>a.res.goed).length/l.length) });
  const totaal=Math.round(100*SES.antw.filter(a=>a.res.goed).length/Math.max(1,SES.antw.length));
  const perRef={}; if(e.refNiv) Object.entries(e.refNiv).forEach(([n,ref])=>{ const l=SES.antw.filter(a=>a.it.niv===+n); if(l.length) perRef[ref]=Math.round(100*l.filter(a=>a.res.goed).length/l.length) });
  const soort=SES.meting?SES.meting.soort:'Oefentoets';
  const t={eid:eid(),tijd:Date.now(),soort,examen:e.id,niveau:SES.niv,totaal,perDomein:per,geslaagd:totaal>=DREMPEL,duurMin:Math.round((Date.now()-SES.start)/60000),terug:[]}; if(Object.keys(perRef).length) t.perRef=perRef;
  S.toetsen=S.toetsen.concat([t]); SES.antw.forEach(a=>{ if(a.it&&a.res.gegeven!=='(niet gemaakt)') verwerkStil(a.it,a.res) });
  event(Object.assign({t:'toets'},t)); bewaar();
  SES.uitslag=Object.assign({},t,{perDomein:per});
  const fout=SES.antw.filter(a=>!a.res.goed).length;
  if(SES.meting) return metingKlaar(t);
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Oefentoets ${esc(e.naam)}</span>
   <div class="cijfer ${totaal>=DREMPEL?'vold':''}">${totaal}%</div>
   <h2>${totaal>=80?'Sterk! Op dit niveau ben je klaar voor de echte toets.':totaal>=60?'Bijna. Oefen nog gericht op je zwakste domein.':'Hier valt nog veel te winnen. Begin bij je zwakste domein.'}</h2>
   <div style="text-align:left;margin:16px auto;max-width:420px">${Object.keys(per).map(d=>`<div class="minirij"><span>${DOM[d].kort}</span>${balk(per[d],DOM[d].k)}<b>${per[d]}%</b></div>`).join('')}</div>
   ${Object.keys(perRef).length?`<div style="text-align:left;margin:16px auto;max-width:420px"><span class="eyebrow">Per niveau</span>${Object.entries(perRef).map(([r,x])=>`<div class="minirij"><span>${r}</span>${balk(x,'var(--knop)')}<b>${x}%</b></div>`).join('')}<p class="zacht klein">${perRef['2F']>=REF_GRENS?'Je beheerst 1F en zit op 2F-niveau.':perRef['1F']>=REF_GRENS?'Je beheerst 1F. Voor 2F valt nog wat te winnen.':'Oefen eerst verder op 1F-niveau.'} Dit is een indicatie: de echte doorstroomtoets maakt geen grens bekend, wij rekenen met ${REF_GRENS}% goed.</p></div>`:''}
   <p class="zacht">${SES.antw.length} opgaven in ${t.duurMin} minuten.</p>
   <div class="voet" style="justify-content:center">${fout?`<button class="knop" onclick="SES.ri=0;toonReview()">Bekijk je fouten</button>`:''}<button class="knop zacht" onclick="go('oefentoets')">Naar oefentoetsen</button></div></div></div>`});
};

// ===== Effectmeting: voormeting en nameting (zelfde opgavesoorten, andere opgaven) met rapportage =====
// De voormeting legt vast welke leerdoelen en welk niveau gemeten zijn; de nameting gebruikt precies dezelfde leerdoelen,
// met nieuwe opgaven. Zo zijn de twee metingen vergelijkbaar. Geen feedback tijdens de meting, wel een tijdslimiet.
const METING = {n:24, min:30, minDagen:28};   // 4 vragen per domein (6 domeinen)
const metingStaat = () => S.meting||{};
function startMeting(soort){
  const m=metingStaat(); let niv, lds;
  if(soort==='Voormeting'){ niv=S.niv; lds=[]; DOMEINEN.forEach(d=>{ const l=shuffle(LDS.filter(x=>x.niv===niv&&x.dom===d.id&&!x.oefen&&(x.antw||x.opties))); for(let i=0;i<METING.n/DOMEINEN.length&&l.length;i++) lds.push(l[i%l.length].id) }) }
  else { if(!m.voor){ melding('Maak eerst de voormeting.'); return } niv=m.voor.niv; lds=m.voor.lds }
  const gezien=new Set(); const items=lds.map(id=>uniekItem(()=>{ let it=maakItem(id,{trede:3,bron:'toets'}); if(!['open','mc'].includes(it.vorm)) it=maakItem(id,{trede:3,vorm:VAST(it),bron:'toets'}); return it },gezien));
  SES={soort:'toets',meting:{id:soort.toLowerCase(),naam:soort,soort,lds},titel:soort+' · niveau '+niv,niv,herk:null,items:shuffle(items),antw:[],res:[],i:0,n:items.length,start:Date.now(),eind:Date.now()+METING.min*60000*(S.rustig?1.5:1)};
  toetsKlokStart(); volgendeItem();
}
function metingKlaar(t){
  const m=Object.assign({},metingStaat()); const reg={tijd:t.tijd,niv:t.niveau,totaal:t.totaal,per:t.perDomein,lds:SES.meting.lds};
  if(t.soort==='Voormeting') m.voor=reg; else m.na=reg; S.meting=m; bewaar();
  go('meting');
}
SCHERMEN.meting=function(){
  const m=metingStaat(), dagen=m.voor?Math.floor((Date.now()-m.voor.tijd)/864e5):0;
  const rij=(x,l)=>x?`<div class="minirij"><span>${l}</span>${balk(x.totaal,'var(--knop)')}<b>${x.totaal}%</b></div>`:'';
  return `<div class="wrap smal"><div class="top"><h1>Voor- en nameting</h1></div>
   <div class="kaart"><p style="margin-top:0">Met een voormeting en later een nameting zie je hoeveel je vooruit bent gegaan. Beide metingen hebben ${METING.n} opgaven van dezelfde soort (met andere opgaven) en duren maximaal ${Math.round(METING.min*(S.rustig?1.5:1))} minuten. Tijdens de meting krijg je geen uitleg.</p>
    ${rij(m.voor,'Voormeting')}${rij(m.na,'Nameting')}
    ${m.voor&&m.na?`<p><b>${m.na.totaal-m.voor.totaal>=0?'+':''}${m.na.totaal-m.voor.totaal} procentpunt</b> ${m.na.totaal>m.voor.totaal?'vooruit. Goed gedaan!':m.na.totaal===m.voor.totaal?'gelijk gebleven.':'achteruit. Bespreek dit met je docent.'}</p>`:''}
    <div class="voet" style="justify-content:flex-start">
     ${(S.pilot||(S.klasinst&&S.klasinst.meting))?(m.na?'':`<p class="zacht klein" style="margin:0 12px 0 0">${m.voor?'De eindmeting komt vanzelf als je leerkracht hem openzet.':'De startmeting komt vanzelf als je naar je startscherm gaat.'}</p>`):!m.voor?`<button class="knop" onclick="startMeting('Voormeting')">Start voormeting (niveau ${S.niv})</button>`:
       `<button class="knop ${dagen<METING.minDagen?'zacht':''}" onclick="${dagen<METING.minDagen?`if(confirm('De voormeting is pas ${dagen} dagen geleden. Een nameting zegt meer na minstens ${METING.minDagen} dagen. Toch starten?'))`:''}startMeting('Nameting')">Start nameting (niveau ${m.voor.niv})</button>`}
     <button class="knop zacht" onclick="go('oefentoets')">Terug</button></div>
    ${m.voor?`<p class="zacht klein">Voormeting gemaakt op ${datumKort(m.voor.tijd)} (${dagen} dagen geleden).</p>`:''}</div></div>`;
};
// link vanaf het oefentoetsscherm
const _oefentoetsScherm=SCHERMEN.oefentoets;
SCHERMEN.oefentoets=function(){ return _oefentoetsScherm().replace(/<\/div>$/,`<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">Effectmeting</span><h2 style="margin:6px 0">Voor- en nameting</h2><p>Meet waar je nu staat, en kijk na een paar weken oefenen hoeveel je vooruit bent gegaan.</p><div class="voet" style="justify-content:flex-start"><button class="knop zacht" onclick="go('meting')">Naar de voor- en nameting</button></div></div></div>`) };

// ----- docent: rapportage -----
async function docEffect(){
  if(DOC.data&&DOC.data.lokaal){ melding('De rapportage werkt alleen met de server.'); return }
  try{ DOC.effect=await api('effect',{docentcode:DOC.code,klas:DOC.klas}); go('docentEffect') }catch(e){ melding(/Onbekende actie/i.test(e.message)?'Implementeer eerst de nieuwe versie van Code.gs.':esc(e.message)) }
}
SCHERMEN.docentEffect=function(){
  const e=DOC.effect||{leerlingen:[]}, s=e.stat; const f=x=>x==null?"–":nl(Math.round(x*10)/10);
  const oordeel=d=>d==null?'':d>=.8?'groot effect':d>=.5?'middelgroot effect':d>=.2?'klein effect':'geen aantoonbaar effect';
  return `<div class="wrap"><div class="top"><h1>Effectmeting${DOC.klas?' · '+esc(DOC.klas):''}</h1><button class="knop zacht klein" onclick="go('docent')">← Terug</button><button class="knop zacht klein" onclick="exportEffect()">CSV</button></div>
   <div class="kaart">${s?`<div class="statstrook"><div><span>Leerlingen met voor- én nameting</span><b>${s.n}</b></div><div><span>Gemiddeld bij voormeting</span><b>${f(s.voor)}%</b></div><div><span>Gemiddelde winst</span><b>${s.winst>=0?'+':''}${f(s.winst)} pp</b></div><div><span>Effectgrootte (d)</span><b>${s.d==null?'–':nl(Math.round(s.d*100)/100)}</b></div></div>
    <p>${s.beter} van de ${s.n} leerlingen gingen vooruit. ${s.d!=null?`Effectgrootte d = ${nl(Math.round(s.d*100)/100)}: <b>${oordeel(s.d)}</b> (gemiddelde winst gedeeld door de spreiding van de voormeting; vanaf 0,2 klein, 0,5 middelgroot, 0,8 groot). Ter vergelijking: een jaar gewoon onderwijs levert vaak al een effect van rond de 0,4 op, dus een groei is pas bijzonder als hij daar duidelijk boven ligt.`:''}</p>
    <p class="zacht klein">Anoniem: het rapport toont geen namen, alleen de klas en de scores. Gemeten worden kennis en begrip, nooit een mening of wat iemand stemt.</p>
    <p class="zacht klein">Let op: zonder vergelijkingsgroep laat dit de groei zien, niet alleen het effect van de app. Ook het opnieuw maken van dezelfde soort opgaven geeft al wat winst. Voor een pilot: laat een andere klas dezelfde metingen maken zonder de app, of vergelijk met de groei van vorig jaar.</p>`:'<p class="zacht">Nog geen leerlingen met zowel een voor- als een nameting.</p>'}</div>
   <div class="kaart tabelwrap" style="margin-top:14px"><table><thead><tr><th>Leerling</th><th>Klas</th><th>Niveau</th><th>Voormeting</th><th>Nameting</th><th>Verschil</th></tr></thead><tbody>${e.leerlingen.map((l,i)=>`<tr><td>${i+1}</td><td>${esc(l.klas)}</td><td>${l.voor?l.voor.niveau:'–'}</td><td>${l.voor?l.voor.totaal+'% <span class="zacht klein">'+datumKort(l.voor.tijd)+'</span>':'–'}</td><td>${l.na?l.na.totaal+'% <span class="zacht klein">'+datumKort(l.na.tijd)+'</span>':'–'}</td><td>${l.voor&&l.na?`<b>${l.na.totaal-l.voor.totaal>=0?'+':''}${l.na.totaal-l.voor.totaal}</b>`:'–'}</td></tr>`).join('')||'<tr><td colspan="6" class="zacht">Nog geen metingen.</td></tr>'}</tbody></table></div></div>`;
};
function exportEffect(){
  const e=DOC.effect||{leerlingen:[]}; const r=[['Leerling','Klas','Niveau','Voormeting %','Datum voor','Nameting %','Datum na','Verschil']].concat(e.leerlingen.map((l,i)=>[i+1,l.klas,l.voor?l.voor.niveau:'',l.voor?l.voor.totaal:'',l.voor?new Date(l.voor.tijd).toLocaleDateString('nl-NL'):'',l.na?l.na.totaal:'',l.na?new Date(l.na.tijd).toLocaleDateString('nl-NL'):'',l.voor&&l.na?l.na.totaal-l.voor.totaal:'']));
  const csv=r.map(x=>x.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(';')).join('\n'); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'})); a.download='effectmeting.csv'; a.click();
}
// ===== Klas met meting: start- en eindmeting, anoniem per klas (zelfde werkwijze als de schoolpilot van Rekenen) =====
// Zet de leerkracht bij de klasinstellingen "Start- en eindmeting" aan, dan maakt elke leerling van die klas bij de volgende
// keer openen één keer de startmeting (= voormeting). De eindmeting (= nameting, dezelfde leerdoelen met andere opgaven) gaat
// open als de leerkracht "Eindmeting open" aanzet, en ten vroegste na METING.minDagen dagen. Er wordt alleen kennis en
// begrip gemeten, nooit een mening of houding. Het rapport voor de leerkracht toont geen namen.
const PILOT_EIND_DAGEN = 14;
function pilotMetingNodig(){
  if(!S||!S.niv||S.metingBezig) return null;
  const k=S.klasinst||{};
  if(!S.pilot&&k.meting!==true) return null;
  const m=metingStaat();
  if(!m.voor) return 'Voormeting';
  if(m.na) return null;
  const dagen=Math.floor((Date.now()-m.voor.tijd)/864e5);
  if(dagen<METING.minDagen) return null;
  const eind=S.pilotEind?Math.floor((new Date(S.pilotEind+'T23:59:59')-Date.now())/864e5):null;
  return (k.nameting===true||(eind!==null&&eind<=PILOT_EIND_DAGEN))?'Nameting':null;
}
function metingEerst(naam){ return (naam==='home'&&pilotMetingNodig())?'pilotMeting':naam }
SCHERMEN.pilotMeting=function(){
  const soort=pilotMetingNodig()||'Voormeting', start=soort==='Voormeting';
  return `<div class="wrap smal"><div class="top"><h1>${start?'Startmeting':'Eindmeting'}</h1></div>
   <div class="kaart"><p style="margin-top:0">${start
     ?'Voordat je gaat oefenen, maak je één keer de startmeting. Zo kunnen we later zien hoeveel je groeit.'
     :'Je hebt een tijd geoefend. Maak nu de eindmeting. Dan zie je hoeveel je vooruit bent gegaan.'}</p>
    <ul><li>${METING.n} vragen, maximaal ${Math.round(METING.min*(S.rustig?1.5:1))} minuten.</li><li>Je krijgt geen uitleg tussendoor. Doe gewoon je best.</li><li>Weet je iets niet? Dat is niet erg. Kies dan wat je denkt.</li><li>Er zijn geen vragen over wat jij vindt of wat je stemt. Het gaat alleen om wat je weet.</li></ul>
    <div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startPilotMeting('${soort}')">Start de ${start?'startmeting':'eindmeting'}</button></div></div></div>`;
};
function startPilotMeting(soort){ startMeting(soort) }

// ===== Ontwikkelaarsmodus: alle niveaus open, elke opgave en elk vraagtype direct bekijken =====
// Ontgrendelen: Docent › inloggen met de docentcode (de server controleert die) › Ontwikkelaarsmodus,
// of met de master-ontwikkelaarscode (master.js): dan staat deze modus op dit apparaat meteen aan.
// Het ontwikkelaarsprofiel staat apart opgeslagen; het gewone leerlingaccount op dit apparaat blijft onaangeroerd.
// In deze modus gaat er niets naar de server: geen synchronisatie, geen foutenlog, niet in de vraagcontrole.
function devStaat(niv){ return Object.assign(nieuweStaat(),{naam:'Ontwikkelaar',klas:'klas 6 vwo',niv:niv||12,max:NIVEAUS.length,plaatsing:{niv:niv||12},ver:VER,dev:true}) }
function devAan(){
  if(!gsMaster()&&(!DOC.data||DOC.data.lokaal||!DOC.code)){ melding('Log eerst in met de docentcode.'); return }
  if(!devZetAan()){ melding('Opslaan lukt niet op dit apparaat.'); return }
  location.hash=''; location.reload();
}
function devZetAan(){ try{ localStorage.setItem(DEV_VLAG,'1'); if(!localStorage.getItem(DEV_VLAG+'-staat')) localStorage.setItem(DEV_VLAG+'-staat',JSON.stringify(devStaat(12))); return true }catch(e){ return false } }
// '0' = bewust uit; met de master-inlog gaat de modus dan niet vanzelf weer aan
function devUit(){ try{ localStorage.setItem(DEV_VLAG,'0') }catch(e){} location.hash=''; location.reload() }
function devVergrendel(){ if(!confirm('Master-inlog op dit apparaat uitzetten? Dat geldt voor al je apps op dit apparaat.')) return; gsMasterUit(); try{ localStorage.removeItem(DEV_VLAG) }catch(e){} location.hash=''; location.reload() }
// via de master-inlog aan, maar nog geen ontwikkelaarsprofiel: maak het aan
if(DEV){ try{ if(!localStorage.getItem(DEV_VLAG+'-staat')) devZetAan() }catch(e){} }
function devReset(){ if(!confirm('Voortgang van het ontwikkelaarsprofiel wissen?')) return; S=devStaat(S.niv||12); bewaar(false); melding('Voortgang gewist.'); go('dev') }
function devNiveau(n){ S.niv=n; S.max=NIVEAUS.length; bewaar(false); go('dev') }
function devKlas(k){ S.klas=k; bewaar(false); go('dev') }
const devVormen=ld=>[...new Set(vormen(ld).concat(ld.stappen?['faded1','faded2']:[]))];
function devItem(id,vorm){
  const ld=LD[id];
  SES={soort:'oefen',ctx:{modus:'ld',ld:id,niv:ld.niv},titel:'Ontwikkelaar · '+ld.naam,n:1,i:0,res:[],recent:[],start:{b:DOMEINEN.map(d=>domB(ld.niv,d.id))}};
  try{ toonItem(maakItem(id,{vorm,trede:vorm==='faded1'?1:vorm==='faded2'?2:3,bron:'oefen'})) }catch(e){ melding('Fout bij maken van '+id+'|'+vorm+': '+esc(e.message)) }
}
function devToets(){ startToets(S.niv) }
function devInstap(){ go('instapIntro'); startInstap() }
SCHERMEN.dev=function(){
  if(!DEV) return SCHERMEN.home();
  const n=S.niv, N=NIVEAUS[n-1];
  const lds=d=>LDS.filter(l=>l.niv===n&&l.dom===d.id);
  return `<div class="wrap"><div class="top"><h1>🛠 Ontwikkelaar</h1><span class="chip">Niets gaat naar de server</span></div>
   <div class="kaart"><span class="eyebrow" style="color:var(--knop)">Niveau kiezen</span>
    <div class="devniv">${NIVEAUS.map((x,i)=>`<button class="${i+1===n?'aan':''}" onclick="devNiveau(${i+1})">${i+1}</button>`).join('')}</div>
    <p class="zacht" style="margin:8px 0 0">Niveau ${n}${N&&N.ref?' · '+esc(N.ref):''}${N&&N.titel?' · '+esc(N.titel):''}</p>
    <div class="voet" style="justify-content:flex-start;flex-wrap:wrap">
     <button class="knop" onclick="go('home')">Dashboard van niveau ${n}</button>
     <button class="knop zacht" onclick="devToets()">Niveautoets niveau ${n} starten</button>
     <button class="knop zacht" onclick="devInstap()">Instaptoets starten</button>
     <button class="knop zacht" onclick="startFit()">Begrippenflits</button>
    </div>
    <label class="label">Groep of klas (bepaalt waar de instaptoets begint)</label>${klasSelect('devKlasSel',S.klas)}
    <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="devKlas($('#devKlasSel').value)">Klas opslaan</button><button class="knop zacht klein" onclick="devReset()">Voortgang wissen</button><button class="knop zacht klein" onclick="devUit()">Ontwikkelaarsmodus verlaten</button>${gsMaster()?'<button class="knop zacht klein" onclick="devVergrendel()">Master-inlog uitzetten op dit apparaat</button>':''}</div></div>
   ${DOMEINEN.map(d=>`<div class="kaart" style="--k:${d.k};margin-top:14px"><span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · niveau ${n} · ${lds(d).length} leerdoelen</span>
    <table class="devtab">${lds(d).map(l=>`<tr><td><b>${esc(l.naam)}</b><br><small class="zacht">${esc(l.id)} · ${esc(subVan(l.dom,l.sub).naam)}</small></td><td>${devVormen(l).map(v=>`<button class="knop zacht klein" onclick="devItem('${l.id}','${v}')">${esc(TREDE_LABEL[v]||v)}</button>`).join(' ')}</td></tr>`).join('')}</table></div>`).join('')}
  </div>`;
};
// zichtbaar label en waarschuwing bij het vangnet
if(DEV){
  document.body.classList.add('devmodus');
  const _profiel=profiel; profiel=function(){ _profiel(); const p=$('#profiel'); if(p&&!p.querySelector('.devlabel')) p.insertAdjacentHTML('afterbegin','<button class="devlabel" onclick="go(\'dev\')">🛠 Ontwikkelaar</button>') };
  const _over=opgaveOverslaan; opgaveOverslaan=function(){ try{ melding('Vangnet: '+Q.it.ld+'|'+Q.it.vorm+' rendert niet goed en is overgeslagen.') }catch(e){} return _over() };
}

// Burgerschap op Niveau © 2026 Op Niveau. Contactformulier en demofilmpje.
// Contact: het bericht gaat naar de eigen server (Code.gs, actie 'contact', tabblad Contact). Geen server of een oude
// server: dan opent het mailprogramma met het bericht al ingevuld (CONTACT_MAIL).
// Demofilm: een kort filmpje (demo/demo.mp4) in een venster boven de pagina, met ondertiteling (demo/ondertitels.vtt).
const CONTACT_APP = 'burgerschap';
const CONTACT_MAIL = 'info@rekenenopniveau.nl';
const DEMOFILM = null;   // nog geen demofilmpje voor Burgerschap op Niveau: zet hier {src,poster,vtt,duur} zoals in Rekenen op Niveau
let contactStart = 0;

SCHERMEN.contact = function(){
  contactStart = Date.now();
  const rol = (S&&S.naam)?'leerling':'';
  const opt = (w,t)=>`<option value="${w}" ${w===rol?'selected':''}>${t}</option>`;
  return `<section class="foto held klein"><div class="in"><div><span class="eyebrow">Contact</span><h1>Stel je vraag</h1>
     <p>Een vraag over de app, een idee, of wilt u met uw school meedoen? Laat een bericht achter. U krijgt binnen een paar werkdagen antwoord per e-mail.</p></div></div></section>
   <div class="wrap" style="max-width:680px"><div class="kaart" id="contactKaart">
    <form id="contactForm" onsubmit="contactVerstuur(event)" novalidate>
     <label class="label" for="cRol">Ik ben</label>
     <select id="cRol">${opt('','Kies…')}${opt('ouder','Ouder of verzorger')}${opt('leerkracht','Leerkracht of docent')}${opt('schoolleiding','Schoolleiding of bestuur')}${opt('leerling','Leerling')}${opt('anders','Iets anders')}</select>
     <label class="label" for="cNaam">Naam</label><input type="text" id="cNaam" autocomplete="name" maxlength="60" value="${S&&S.naam?esc(S.naam):''}">
     <label class="label" for="cMail">E-mailadres <span class="zacht">(om u te antwoorden)</span></label><input type="email" id="cMail" autocomplete="email" maxlength="120" inputmode="email">
     <label class="label" for="cOnderwerp">Onderwerp</label><input type="text" id="cOnderwerp" maxlength="120">
     <label class="label" for="cBericht">Bericht</label><textarea id="cBericht" rows="6" maxlength="3000"></textarea>
     <div aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden"><label>Laat dit leeg <input type="text" id="cWebsite" tabindex="-1" autocomplete="off"></label></div>
     <p class="zacht klein" style="margin:12px 0 0">We gebruiken uw naam en e-mailadres alleen om dit bericht te beantwoorden. Na afhandeling worden ze binnen twaalf maanden gewist. Leerlingen: vraag het eerst aan je ouder of leerkracht.</p>
     <div class="voet"><button class="knop vol" id="cKnop" type="submit">Verstuur bericht</button></div>
    </form></div>
    <p class="mid zacht klein" style="margin-top:16px">Liever mailen? <a href="mailto:${CONTACT_MAIL}">${CONTACT_MAIL}</a></p>
    <p class="mid"><a href="#" onclick="go(S&&S.niv?'home':'welkom');return false">← Terug</a></p></div>${VOET()}`;
};

function contactMailto(v){
  const tekst = `${v.bericht}\n\n${v.naam}${v.rol?' ('+v.rol+')':''}`;
  return `mailto:${CONTACT_MAIL}?subject=${encodeURIComponent(v.onderwerp||'Vraag over Burgerschap op Niveau')}&body=${encodeURIComponent(tekst)}`;
}
async function contactVerstuur(e){
  if(e) e.preventDefault();
  const v = { rol:$('#cRol').value, naam:$('#cNaam').value.trim(), email:$('#cMail').value.trim(), onderwerp:$('#cOnderwerp').value.trim(), bericht:$('#cBericht').value.trim() };
  if(!v.rol){ melding('Kies wie u bent.'); return }
  if(v.naam.length<2){ melding('Vul uw naam in.'); return }
  if(!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(v.email)){ melding('Vul een geldig e-mailadres in, dan kunnen we u antwoorden.'); return }
  if(v.bericht.length<5){ melding('Vul uw bericht in.'); return }
  const knop=$('#cKnop'); knop.disabled=true; knop.textContent='Bezig met versturen…';
  try{
    if(!DATA_ENDPOINT_URL) throw new Error('geen server');
    await api('contact', Object.assign({app:CONTACT_APP, website:$('#cWebsite').value, ms:Date.now()-contactStart}, v), DATA_ENDPOINT_URL);
    $('#contactKaart').innerHTML=`<div class="mid"><div class="groot">✉️</div><h2 style="margin-top:0">Bedankt voor uw bericht</h2>
      <p>We hebben het goed ontvangen en antwoorden zo snel mogelijk op <b>${esc(v.email)}</b>.</p>
      <div class="voet" style="justify-content:center"><button class="knop" onclick="go(S&&S.niv?'home':'welkom')">Terug naar de app</button></div></div>`;
  }catch(err){
    knop.disabled=false; knop.textContent='Verstuur bericht';
    if(/te veel/i.test(err.message||'')){ melding(esc(err.message),6000); return }
    if(/naam|e-mail|bericht/i.test(err.message||'')&&!/server|verbinding/i.test(err.message)){ melding(esc(err.message)); return }
    // geen verbinding of de server kent het contactformulier nog niet: via het mailprogramma
    $('#contactKaart').insertAdjacentHTML('beforeend',`<div class="fb hint" style="margin-top:16px"><b>Versturen lukte nu niet.</b><p>Stuur uw bericht dan per e-mail. Uw tekst staat er al in: <a href="${esc(contactMailto(v))}">open uw mailprogramma</a>, of mail naar ${CONTACT_MAIL}.</p></div>`);
  }
}

// ---------- demofilmpje ----------
function demoFilm(){
  if(!DEMOFILM||document.getElementById('filmVenster')) return;
  const d=document.createElement('div'); d.id='filmVenster'; d.className='filmvenster'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','Demofilmpje: zo werkt het');
  d.innerHTML=`<div class="filmkader"><button class="filmsluit" onclick="demoFilmSluit()" aria-label="Sluiten">✕</button>
    <video id="demoVideo" controls playsinline preload="metadata" poster="${DEMOFILM.poster}"><source src="${DEMOFILM.src}" type="video/mp4"><track kind="captions" srclang="nl" label="Nederlands" src="${DEMOFILM.vtt}" default></video>
    <p class="filmonder">Noor uit groep 6 laat zien hoe ze oefent. Ondertiteling staat aan; zet hem uit met de knop in de speler.</p></div>`;
  d.addEventListener('click',e=>{ if(e.target===d) demoFilmSluit() });
  document.body.appendChild(d); document.addEventListener('keydown',demoFilmToets);
  const v=$('#demoVideo'); try{ v.play().catch(()=>{}) }catch(e){} v.focus();
}
function demoFilmToets(e){ if(e.key==='Escape') demoFilmSluit() }
function demoFilmSluit(){ const d=document.getElementById('filmVenster'); if(!d) return; try{ $('#demoVideo').pause() }catch(e){} d.remove(); document.removeEventListener('keydown',demoFilmToets) }
const demoFilmKnop=(licht)=>!DEMOFILM?'':`<button class="knop groot ${licht?'':'filmknop'}" onclick="demoFilm()" type="button">▶ Bekijk hoe het werkt <span style="opacity:.75;font-weight:600">(${DEMOFILM.duur})</span></button>`;

// ===== De burgerschapskaart die volloopt (dashboard) =====
// Zoals de tijdlijn bij Geschiedenis op Niveau en de kaart bij Topo: per domein de thema's, met een balk die volloopt
// met wat de leerling beheerst en per thema een bolletje voor elk niveau waarop het thema terugkomt. Een bolletje kleurt
// vol als dat niveau van het thema beheerst is (80% of meer), half als er al aan gewerkt is, en is gestippeld als het
// niveau nog komt. Een thema is "beheerst" bij 80% (gemiddelde van alle leerdoelen tot en met het eigen niveau).
const thLds = (nr,niv=S.niv) => LDS.filter(l=>l.tv===nr&&l.niv<=niv);
function thB(nr,niv=S.niv){ const l=thLds(nr,niv); if(!l.length) return 0; return Math.round(l.reduce((a,x)=>a+ldS(x.id).b,0)/l.length) }
function thNivStand(t,n){ if(n>S.niv) return 'later'; const l=LDS.filter(x=>x.tv===t.nr&&x.niv===n); if(!l.length) return 'nog';
  const b=l.reduce((a,x)=>a+ldS(x.id).b,0)/l.length; return b>=DREMPEL?'af':l.some(x=>ldS(x.id).n)?'bezig':'nog' }
const thRef = n => (NIVEAUS[n-1]||{}).ref||'';
function themaKaart(){
  const n=S.niv, open=THEMAS.filter(t=>t.van<=n), af=open.filter(t=>thB(t.nr)>=DREMPEL).length;
  const rij=t=>{ const later=t.van>n, b=later?0:thB(t.nr), nu=!later&&t.van>=n-1;
    return `<button class="tlrij${b>=DREMPEL?' af':''}${nu?' focus':''}${later?' later':''}" onclick="go('thema',{th:${t.nr}})" title="${esc(t.naam)}">
      <span class="tlnr">${t.ic||''}</span><span class="tlnaam"><b>${esc(t.naam)}</b><small>${later?'vanaf '+esc(thRef(t.van).toLowerCase()):nu?'nieuw op jouw niveau':esc(thRef(t.van))+' t/m '+esc(thRef(t.tot).toLowerCase())}</small></span>
      <span class="tlbalk"><i style="width:${b}%"></i></span><span class="tlpct">${later?'🔒':b>=DREMPEL?'✓':b+'%'}</span>
      <span class="tlvensters">${Array.from({length:t.tot-t.van+1},(_,i)=>t.van+i).map(k=>`<i class="${thNivStand(t,k)}" title="Niveau ${k}"></i>`).join('')}</span></button>` };
  return `<div class="kaart tijdlijn"><div class="tlkop"><h3 class="kaartkop">Jouw burgerschapskaart</h3><span class="zacht klein">${af} van ${open.length} thema's beheerst</span></div>
    ${DOMEINEN.map(d=>`<div class="tldomein" style="--k:${d.k}"><h4>${d.ic} ${esc(d.naam)} <span>${domB(n,d.id)}%</span></h4><div class="tlrijen">${THEMAS.filter(t=>t.dom===d.id).map(rij).join('')}</div></div>`).join('')}
    <p class="tllegenda zacht klein"><span><i class="af"></i>niveau beheerst</span><span><i class="bezig"></i>mee bezig</span><span><i class="nog"></i>nog niet geoefend</span><span><i class="later"></i>komt op een hoger niveau</span></p></div>`;
}
SCHERMEN.thema=function(p){
  const t=THEMAS[(+p.th||1)-1]||THEMAS[0], n=S.niv, later=t.van>n, b=later?0:thB(t.nr), d=DOM[t.dom];
  const bg=t.begrippen.filter(x=>x[2]<=Math.max(n,t.van)).sort((a,c)=>a[0].localeCompare(c[0],'nl'));
  const buren=THEMAS.filter(x=>x.dom===t.dom), i=buren.indexOf(t);
  return `<section class="foto paginakop tvkop" style="border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><button class="terug" onclick="go('home')">← Dashboard</button>
     <span class="eyebrow" style="display:block;margin-top:10px">${esc(d.naam)} · ${esc(thRef(t.van))} t/m ${esc(thRef(t.tot).toLowerCase())}${later?'':' · '+b+'%'}</span><h1>${t.ic||''} ${esc(t.naam)}</h1></div></section>
   <div class="wrap smal">
    <div class="kaart"><div class="tlbalk groot"><i style="width:${b}%"></i></div>
     <p class="klein zacht" style="margin:10px 0 14px">${later?`Dit thema komt vanaf Niveau ${t.van} (${esc(thRef(t.van).toLowerCase())}). Je kunt de uitleg al lezen.`:b>=DREMPEL?'Dit thema heb je beheerst. Herhaal af en toe, dan blijft het zitten.':'Bij 80% heb je dit thema beheerst.'}</p>
     ${later?'':`<button class="knop vol" onclick="startOefen({modus:'tijdvak',tv:${t.nr}})">Oefen dit thema</button>`}</div>
    <h2 class="sectie">Wat je moet weten</h2>
    <div class="kaart"><ul class="tlkenmerk">${t.kern.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
    ${bg.length?`<h2 class="sectie">Begrippen (${bg.length})</h2><div class="kaart"><dl class="begrippen">${bg.map(x=>`<dt>${esc(x[0])}</dt><dd>${esc(Cap(x[1]))}.</dd>`).join('')}</dl></div>`:''}
    <p class="zacht klein" style="margin-top:14px">Hoort bij: kerndoelen burgerschap en maatschappijleer (${esc(t.kd||'')}).</p>
    <div class="voet" style="justify-content:center;margin-top:24px">${i>0?`<button class="knop rand" onclick="go('thema',{th:${buren[i-1].nr}})">← ${esc(buren[i-1].naam)}</button>`:''}${i<buren.length-1?`<button class="knop rand" onclick="go('thema',{th:${buren[i+1].nr}})">${esc(buren[i+1].naam)} →</button>`:''}</div>
   </div>${VOET()}`;
};

// ===== Voorpagina en inlogpagina =====
// Burgerschap op Niveau opent met een gewone voorpagina: wat is het, voor wie, hoe ziet het eruit.
// Rechtsboven staat de knop Inloggen. Die opent de inlogpagina (#inloggen) met alle manieren om in te loggen.
// Leerlingen die al ingelogd zijn gaan meteen naar hun dashboard.
const VP = {
  app: 'Burgerschap op Niveau',
  basis: 'https://op-niveau.nl/',
  kop: 'Leren meedoen in een democratie',
  intro: 'Burgerschap op Niveau is een online oefenprogramma van groep 3 tot en met 6 vwo. Leerlingen leren over democratie, de rechtsstaat, grondrechten, samenleven, geld en media, precies op hun eigen niveau en met uitleg bij elke fout. Hun burgerschapskaart loopt zichtbaar vol.',
  usp: ['Op jouw niveau', 'Gebouwd op de kerndoelen burgerschap', 'Een kaart die volloopt'],
  domeinen: 'Democratie · Rechtsstaat · Waarden · Samenleven · Meedoen en geld · Nieuws en media',
  niveaus: 'Twaalf niveaus: in groep 3 tot en met 8 de basis van democratie en samenleven (niveau 6 is het eindniveau van de basisschool), in klas 1 en 2 de democratische rechtsstaat, en daarna maatschappijleer en maatschappelijke vraagstukken.',
  kenmerken: [
    ['🎯', 'Op het eigen niveau', 'Een korte instaptoets bepaalt waar je begint. Gaat het goed, dan worden de vragen moeilijker. Gaat het mis, dan makkelijker. Zo oefen je niet te makkelijk en niet te moeilijk.'],
    ['🗺️', 'Een kaart die volloopt', 'Achtentwintig thema\'s in zes domeinen. Elk thema kleurt in zodra je het beheerst. Zo zie je je kennis groeien, van de leerlingenraad tot de Tweede Kamer.'],
    ['💡', 'Uitleg bij elke fout', 'Bij een fout lees je waarom. De vraag komt later in een andere vorm terug, tot je het echt weet.'],
    ['⚖️', 'Neutraal en volgens de kerndoelen', 'Gebaseerd op de kerndoelen burgerschap en digitale geletterdheid van SLO en de eindtermen maatschappijleer. Feiten en verschillende standpunten, geen politieke kleur.']
  ],
  schermen: [
    ['dashboard', 'Je eigen burgerschapskaart', 'Zes domeinen met hun thema\'s, die inkleuren als je ze beheerst.'],
    ['vraag', 'Vragen één voor één', 'Kennisvragen, situaties uit het dagelijks leven en begrippen koppelen. Elke vraag kan worden voorgelezen.'],
    ['uitleg', 'Uitleg bij een fout', 'Je ziet waarom het fout was. De fout komt later terug.'],
    ['domein', 'Elk thema apart', 'Wat je van het thema moet weten, de begrippen erbij en oefenen per thema.']
  ],
  scholenKop: 'Burgerschap op Niveau in de klas',
  startKop: 'Al een account?',
  scholen: 'Scholen kunnen Burgerschap op Niveau gebruiken naast hun eigen burgerschapsonderwijs. Het sluit aan op de wettelijke burgerschapsopdracht en de nieuwe kerndoelen. Bij elk niveau horen vijf klassenopdrachten: de leerlingen oefenen eerst in de app, doen en bespreken het daarna in de klas en blikken terug in de app.'
};

// De andere vakken, met dezelfde tekst als op op-niveau.nl (zelfde lijst als in Engels op Niveau, plus Engels)
const VP_VAKKEN = [
  ['rekenen', 'Rekenen op Niveau', 'Groep 3 tot en met 6 vwo', 'Getallen, verhoudingen, meten en meetkunde, verbanden.', 'https://rekenenopniveau.nl/'],
  ['taal', 'Taal op Niveau', 'Groep 3 tot en met 6 vwo', 'Lezen, woordenschat, spelling en grammatica, met voorleesknop.', 'https://taal-op-niveau.nl/'],
  ['topo', 'Topo op Niveau', 'Groep 4 tot en met de brugklas', 'Nederland, Europa en de wereld op een echte kaart.', 'https://topoopniveau.nl/'],
  ['engels', 'Engels op Niveau', 'Groep 3 tot en met 6 vwo', 'Woorden, grammatica, lezen en luisteren, met een Britse voorleesstem.', 'https://engelsopniveau.nl/'],
  ['lezen', 'Begrijpend Lezen op Niveau', 'Groep 3 tot en met 6 vwo', 'Teksten begrijpen met vaste leesstrategieën, stap voor stap.', 'https://op-niveau.nl/begrijpend-lezen/uitleg/'],
  ['natuur', 'Natuur & Techniek op Niveau', 'Groep 3 tot en met klas 3', 'Planten, dieren, het lichaam, techniek en proefjes om zelf te doen.', 'https://natuurentechniekopniveau.nl/'],
  ['burgerschap', 'Burgerschap op Niveau', 'Groep 3 tot en met 6 vwo', 'Samenleven, democratie, rechten en mediawijsheid.', 'https://burgerschapopniveau.nl/'],
  ['geschiedenis', 'Geschiedenis op Niveau', 'Groep 5 tot en met klas 3', 'De tien tijdvakken en de canon, met tijdlijnen en bronnen.', 'https://geschiedenisopniveau.nl/'],
  ['verkeer', 'Verkeer op Niveau', 'Groep 3 tot en met klas 4', 'Borden, voorrang en veilig fietsen, tot verkeersexamen en brommertheorie.', 'https://verkeeropniveau.nl/'],
  ['typen', 'Typen op Niveau', 'Groep 5 tot volwassen', 'Blind typen met tien vingers, tot het typdiploma.', 'https://typenopniveau.nl/']
];
// Slimme Start: een kwartier oefenen dat de app zelf kiest, op het startscherm van Op Niveau (zelfde tekst als de andere vakken)
function vpSlim() {
  return `<div class="kaart vpslim"><div class="vpslimkop"><span class="vpslimic" aria-hidden="true"><svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="22" r="14" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M20 22V14M20 22l6 4M15 4h10" stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg></span>
     <div><span class="eyebrow vpslimey">Nieuw</span><h3>Slimme Start: de app kiest wat uw kind oefent</h3></div></div>
     <p>Met Slimme Start kiest de app zelf wat uw kind het beste kan oefenen: vragen die het bijna kan, en vragen die het eerder fout had. Een klokje laat zien hoeveel minuten er nog over zijn.</p>
     <ul><li><b>Slimme Start bij Burgerschap:</b> 15 minuten oefenen in dit vak.</li>
      <li><b>Slimme Start voor alle vakken:</b> 20 minuten. Eerst 10 minuten herhalen in het vak waar het meeste klaarstaat om te herhalen, daarna 10 minuten nieuwe stof in een ander vak.</li>
      <li><b>Niveau en voortgang:</b> op het startscherm ziet uw kind per vak het niveau (van 1 tot 12), hoeveel procent het al op weg is naar het volgende niveau, en per onderdeel een cirkel die zich vult.</li></ul>
     <p class="klein zacht">U vindt Slimme Start op het startscherm van Op Niveau: <a href="https://op-niveau.nl/app/">op-niveau.nl/app</a>.</p></div>`;
}

const vpSchool = () => typeof SCHOOL !== 'undefined' && !!SCHOOL;
const vpNaarInloggen = () => { try { if (location.hash !== '#inloggen') history.pushState(null, '', '#inloggen') } catch (e) {} go('inloggen') };
const vpNaarVoorpagina = () => { try { if (location.hash) history.replaceState(null, '', location.pathname + location.search) } catch (e) {} go('welkom') };
// terugknop van de browser: van de inlogpagina terug naar de voorpagina (en weer vooruit)
window.addEventListener('popstate', () => {
  if (S && S.naam) return;
  if (location.hash === '#inloggen' && scherm !== 'inloggen') go('inloggen');
  else if (location.hash !== '#inloggen' && scherm === 'inloggen') go('welkom');
});

SCHERMEN.welkom = function () {
  if (vpSchool() && !(S && S.naam)) return SCHERMEN.pilotWelkom();
  const ladder = NIVEAUS.map(x => `<li><b>${x.n}</b><span>${esc(x.ref)}</span></li>`).join('');
  return `<section class="foto held vpheld" style="${foto('start', 1800)}"><div class="in"><div>
    <span class="eyebrow">${esc(VP.app)} · groep 3 tot en met 6 vwo</span>
    <h1>${esc(VP.kop)}</h1>
    <p>${esc(VP.intro)}</p>
    <div class="heldknoppen"><a class="knop groot vpactie" href="${VP.basis}account.html?aanmelden=1">Probeer 7 dagen gratis</a><button class="knop groot zacht" onclick="vpNaarInloggen()">Inloggen</button>${typeof DEMOFILM !== 'undefined' && DEMOFILM ? demoFilmKnop() : typeof demoStart === 'function' ? '<button class="knop groot filmknop" type="button" onclick="demoStart()">Probeer de demo</button>' : ''}</div>
    <ul class="usp">${VP.usp.map(u => `<li>${esc(u)}</li>`).join('')}</ul></div></div></section>
   <main class="vp">
   <section class="vpblok"><div class="vpin">
    <span class="eyebrow vpey">Wat is ${esc(VP.app)}?</span>
    <h2>Eén leerlijn zonder klasgrenzen</h2>
    <p class="vplead">Niet het niveau van de klas telt, maar dat van de leerling. Wie verder is, gaat door. Wie iets nog lastig vindt, krijgt extra oefening en uitleg. Het werkt in de browser op Chromebook, iPad, laptop en telefoon.</p>
    <div class="vpkenmerken">${VP.kenmerken.map(([i, t, x]) => `<div class="kaart vpkenmerk"><span class="vpicoon" aria-hidden="true">${i}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></div>`).join('')}</div>
    ${vpSlim()}
   </div></section>
   <section class="vpblok vpgrijs"><div class="vpin">
    <span class="eyebrow vpey">Voor wie?</span>
    <h2>Van groep 3 tot en met 6 vwo</h2>
    <p class="vplead">${esc(VP.niveaus)} Iedere leerling begint op het niveau dat bij hem of haar past. Onderdelen: ${esc(VP.domeinen)}.</p>
    <ol class="vpladder" aria-label="De twaalf niveaus">${ladder}</ol>
   </div></section>
   <section class="vpblok" id="zo-ziet-het-eruit"><div class="vpin">
    <span class="eyebrow vpey">Zo ziet het eruit</span>
    <h2>Een kijkje in de app</h2>
    <div class="vpschermen">${VP.schermen.map(([f, t, x]) => `<figure class="kaart"><img src="voorpagina/${f}.jpg" alt="${esc(t)}" loading="lazy" width="960" height="640"><figcaption><b>${esc(t)}</b>${esc(x)}</figcaption></figure>`).join('')}</div>
    ${typeof DEMOFILM !== 'undefined' && DEMOFILM ? `<div class="kaart vpfilm"><div><h3>Liever een filmpje?</h3><p class="zacht">${esc(VP.film||'')}</p></div><button class="knop" onclick="demoFilm()" type="button">▶ Speel het filmpje af</button></div>` : ''}
   </div></section>
   <section class="vpblok vpgrijs"><div class="vpin"><div class="vptwee">
    <div class="kaart vpdoel"><span class="eyebrow vpey">Voor ouders</span><h3>Thuis oefenen</h3>
     <p>U regelt alles op op-niveau.nl: een ouderaccount maken, Burgerschap of Compleet kiezen en uw kind toevoegen. De eerste 7 dagen zijn gratis. Uw kind heeft geen e-mailadres of wachtwoord nodig: u koppelt het apparaat met een QR-code of link.</p>
     <div class="vprij"><a class="knop vpactie" href="${VP.basis}account.html?aanmelden=1">Probeer 7 dagen gratis</a><a class="knop zacht" href="${VP.basis}prijzen.html">Prijzen</a><a class="vplink" href="${VP.basis}">Meer voor ouders →</a></div></div>
    <div class="kaart vpdoel"><span class="eyebrow vpey">Voor scholen</span><h3>${esc(VP.scholenKop)}</h3>
     <p>${esc(VP.scholen)}</p>
     <div class="vprij"><button class="knop" onclick="go('lesbrieven')">Bekijk de klassenopdrachten</button><button class="knop zacht" onclick="go('contact')">Neem contact op</button></div></div>
   </div></div></section>
   <section class="vpblok"><div class="vpin">
    <div class="kaart vpprivacy"><h3>Veilig en zonder reclame</h3><ul>
     <li>Geen reclame, geen tracking-cookies en geen verkoop van gegevens.</li>
     <li>Van een leerling bewaren we zo weinig mogelijk: geen foto's, geen adres, geen geboortedatum.</li>
     ${VP.privacy ? `<li>${esc(VP.privacy)}</li>` : ''}</ul></div>
    <div class="kaart vpstart"><div><h3>${esc(VP.startKop)}</h3><p class="zacht">Log in en ga verder waar je gebleven was.</p></div><button class="knop" onclick="vpNaarInloggen()">Inloggen</button></div>
    <span class="eyebrow vpey">Ook Op Niveau</span>
    <h2>Combineer met een andere app</h2>
    <div class="vpzussen">${VP_VAKKEN.filter(v => v[0] !== 'burgerschap').map(([k, n, g, x, u]) => `<a class="kaart vpzuskaart" data-vak="${k}" href="${u}"><span class="eyebrow">${esc(g)}</span><h3>${esc(n)}</h3><p>${esc(x)}</p><b>Meer over ${esc(n.replace(' op Niveau', ''))} →</b></a>`).join('')}</div>
    ${installLink()}
   </div></section></main>${VOET()}`;
};

// Inlogpagina: alle manieren om binnen te komen op één plek.
SCHERMEN.inloggen = function () {
  if (vpSchool() && !(S && S.naam)) return SCHERMEN.pilotWelkom();
  if (location.hash === '#school') window.VP_SCHOOLINLOG = true;
  if (!window.VP_SCHOOLINLOG && typeof GEZIN !== 'undefined' && GEZIN.url) return `<div class="wrap vpinlog" style="max-width:640px">
   <p class="vpterug"><a href="#" onclick="vpNaarVoorpagina();return false">← Terug naar de voorpagina</a></p>
   <h1>Inloggen</h1>
   <div class="kaart"><h3 style="margin-top:0">Met een ouderaccount</h3>
    <p>Uw ouderaccount regelt u op op-niveau.nl. Daar koppelt u ook dit apparaat: scan de QR-code of open de koppellink op dit apparaat. Dan gaat ${esc(typeof INST_APP !== 'undefined' ? INST_APP : 'de app')} vanzelf open.</p>
    <div class="vprij"><a class="knop" href="${VP.basis}account.html">Inloggen op op-niveau.nl</a><a class="knop zacht" href="${VP.basis}account.html?aanmelden=1">Aanmelden</a></div>
    <p class="klein zacht" style="margin-bottom:0">Heb je een koppelcode gekregen? <a href="#" onclick="go('gezinKoppel');return false">Typ hem hier in</a>. Op school? <a href="#school" onclick="window.VP_SCHOOLINLOG=true;go('inloggen');return false">Inloggen met een kaartje of als leerkracht</a>.</p></div>
   ${installLink()}</div>${VOET()}`;
  const tegel = (ey, t, x, knop, actie) => `<div class="kaart vptegel"><span class="eyebrow vpey">${ey}</span><h3>${t}</h3><p class="zacht">${x}</p><button class="knop vol" onclick="${actie}">${knop}</button></div>`;
  const tegels = [
    typeof PILOTS !== 'undefined' ? tegel('School', 'Ik heb een kaartje van school', 'Log in met de code op je kaartje.', 'Inloggen met kaartje', "go('pilotWelkom')") : '',
    typeof GEZIN !== 'undefined' && GEZIN.url ? tegel('Thuis', 'Thuis met een ouderaccount', 'Je ouder stuurt je een koppellink van op-niveau.nl. Open die op dit apparaat, of typ hier de code.', 'Koppel dit apparaat', "go('gezinKoppel')") : '',
    typeof demoStart === 'function' ? tegel('Demo', 'Eerst rondkijken', 'Probeer de app zonder account. Er wordt niets bewaard.', 'Bekijk de demo', 'demoStart()') : ''
  ].filter(Boolean);
  return `<div class="wrap vpinlog" style="max-width:1000px">
   <p class="vpterug"><a href="#" onclick="vpNaarVoorpagina();return false">← Terug naar de voorpagina</a></p>
   <h1>Inloggen</h1><p class="zacht vplead">Kies hoe je wilt inloggen.</p>
   ${tegels.length ? `<div class="vptegels">${tegels.join('')}</div>` : ''}
   ${!serverModus() ? `<div class="kaart" id="aanmelden" style="margin-top:22px"><h3 style="margin-top:0">Geen kaartje of code?</h3><p class="zacht" style="margin:0">Burgerschap op Niveau oefen je thuis met een ouderaccount: je ouder of verzorger meldt je aan op <a href="${VP.basis}">de site van Op Niveau</a> en maakt daar een koppelcode. Ben je leerkracht en wil je het in de klas gebruiken? <a href="#" onclick="go('contact');return false">Neem contact op</a>.</p></div>` : `
   <div class="welkom-grid" id="aanmelden" style="margin-top:22px">
   ${serverModus() ? `<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Terugkomen</span><h3 style="margin:6px 0 0">Ik heb al een account</h3>
    <p class="zacht" style="margin:6px 0 0;font-size:15px">Nieuw apparaat, of de app opnieuw geopend? Vul je leerling-ID en herstelcode in. Je voortgang komt terug.</p>
    <label class="label" for="hId">Leerling-ID</label><input type="text" id="hId" autocapitalize="characters" placeholder="bijv. K1-K7QM">
    <label class="label" for="hCode">Herstelcode (6 cijfers)</label><input type="text" id="hCode" inputmode="numeric" maxlength="6" onkeydown="if(event.key==='Enter')herstelAccount()">
    <div class="voet"><button class="knop vol" onclick="herstelAccount()">Herstel mijn voortgang</button></div></div>` :
    `<div class="kaart"><h3 style="margin-top:0">Testmodus</h3><p class="zacht" style="margin:0">Er is nog geen server ingesteld. De voortgang staat alleen op dit apparaat.</p></div>`}
   <div class="kaart"><span class="eyebrow" style="color:var(--knop)">Eerste keer</span><h3 style="margin:6px 0 0">Ik ben nieuw</h3>
    <label class="label" for="wNaam">Je voor- en achternaam</label><input type="text" id="wNaam" autocomplete="name">
    <label class="label" for="wKlas">Je groep of klas</label>${klasSelect('wKlas')}
    ${serverModus() ? `<label class="label" for="wCode">Inschrijfcode</label><input type="text" id="wCode" autocomplete="off" autocapitalize="characters">
    <p class="zacht" style="margin:6px 0 0;font-size:14px">Een nieuw account maken kan alleen met een inschrijfcode. Die krijg je van je leerkracht. Thuis oefenen? Dan maakt je ouder een <a href="${VP.basis}">ouderaccount</a>.</p>` : ''}
    <div class="voet"><button class="knop zacht vol" id="wMaak" onclick="nieuwAccount()">Account maken</button></div></div></div>
   <p class="mid zacht" style="margin-top:22px">Ben je leerkracht? <a href="#" onclick="go('docentLogin');return false">Log hier in als docent</a>.</p>`}
   ${installLink()}</div>${VOET()}`;
};

// ===== Op Niveau-app: dit vak op het startscherm · © 2026 Op Niveau =====
// Voortgang die mee teruggaat naar het startscherm (alleen getallen) en hoe Slimme Start begint. Zie opnapp.js.
// n = niveau (1 t/m 12), p = hoe ver op weg in dat niveau (gemiddelde van de domeinen), d = procent per domein.
// Zelfde opbouw als Engels op Niveau; Burgerschap heeft zes domeinen (D, R, W, S, M, N) die op elk niveau meedoen.
const OPN_VAK = {
  id: 'burgerschap', naam: 'Burgerschap',
  voortgang() {
    if (typeof S === 'undefined' || !S || !S.niv) return null;
    const d = DOMEINEN.map(x => domB(S.niv, x.id));
    return { n: S.niv, p: d.reduce((a, b) => a + b, 0) / (d.length || 1), d, h: this.teHerhalen() };
  },
  // h = hoeveel er klaarstaat om te herhalen: herhalingen die op tijd terug moeten komen + fouten uit de foutenbank
  teHerhalen() { return onderhoudDue().length + fbDue().length; },
  slim() { if (S && S.niv) startOefen({ modus: 'slim' }); },
  // Slimme Start deel 1 (herhalen): eerst wat op tijd terug moet komen, dan de foutenbank; is er niets, dan gewoon slim oefenen
  herhaal() { if (!S || !S.niv) return; startOefen({ modus: onderhoudDue().length ? 'herhaal' : fbDue().length ? 'fouten' : 'slim' }); },
  // Gratis instaptoets in de app (zie opnapp.js): een anonieme toestand op dit apparaat ('Gast', demo: er gaat niets naar
  // de server), groep of klas kiezen, de instaptoets, daarna dicht. Uitslag: niveau en per domein het niveau van de plaatsing.
  test: {
    uitslagScherm: 'uitslag',
    heeftAccount() { return !!(S && !S.opnTest && (S.gezin || S.pilot || S.code || (S.id && S.naam))); },
    isTest() { return !!(S && S.opnTest); },
    start() { S = nieuweStaat(); Object.assign(S, { id: 'TEST-' + Math.random().toString(36).slice(2, 6).toUpperCase(), naam: 'Gast', demo: true, opnTest: true }); bewaar(false); go('klasKiezen'); },
    klaar() { return !!(S && S.opnTest && S.niv); },
    mag(scherm) { return ['klasKiezen', 'instapIntro', 'quiz', 'uitslag'].includes(scherm) || (scherm === 'home' && !S.niv && !!S.klas); },
    uitslag() { const pr = (S.plaatsing && S.plaatsing.profiel) || {}; return { n: S.niv, delen: DOMEINEN.map(d => [d.naam, pr[d.id] || S.niv]) }; }
  }
};

// Leerlingdossier: dezelfde getallen gaan bij het opslaan mee naar de server (alleen getallen, geen naam), zodat het
// startscherm, het ouderportaal en de leerkracht alle vakken samen kunnen laten zien. od = aantal oefendagen (5 min of meer).
function opnDossierVak() {
  try {
    const v = OPN_VAK.voortgang(); if (!v || !v.n) return null;
    const dag = (typeof S !== 'undefined' && S && S.dag) || {};
    return { n: v.n, p: Math.round(v.p || 0), d: (v.d || []).map(x => Math.round(x || 0)), h: v.h || 0, od: Object.values(dag).filter(s => s >= 300).length };
  } catch (e) { return null; }
}
