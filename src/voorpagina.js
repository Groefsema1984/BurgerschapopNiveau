// ===== Voorpagina en inlogpagina =====
// Burgerschap op Niveau opent met een gewone voorpagina: wat is het, voor wie, hoe ziet het eruit.
// Rechtsboven staat de knop Inloggen. Die opent de inlogpagina (#inloggen) met alle manieren om in te loggen.
// Leerlingen die al ingelogd zijn gaan meteen naar hun dashboard.
const VP = {
  app: 'Burgerschap op Niveau',
  basis: 'https://op-niveau.nl/',
  kop: 'Leren meedoen in een democratie',
  intro: 'Burgerschap op Niveau is een online oefenprogramma van groep 3 tot en met 6 vwo. Leerlingen leren over democratie, de rechtsstaat, grondrechten, samenleven, geld en media, precies op hun eigen niveau en met uitleg bij elke fout. Hun burgerschapskaart loopt zichtbaar vol.',
  usp: ['Op jouw niveau', 'Gebouwd op de conceptkerndoelen', 'Een kaart die volloopt'],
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
  ['natuur', 'Natuur & Techniek op Niveau', 'Groep 3 tot en met klas 3', 'Planten, dieren, het lichaam, techniek en proefjes om zelf te doen.', 'https://natuurentechniekopniveau.nl/uitleg/'],
  ['burgerschap', 'Burgerschap op Niveau', 'Groep 3 tot en met 6 vwo', 'Samenleven, democratie, rechten en mediawijsheid.', 'https://op-niveau.nl/burgerschap/uitleg/'],
  ['geschiedenis', 'Geschiedenis op Niveau', 'Groep 5 tot en met klas 3', 'De tien tijdvakken en de canon, met tijdlijnen en bronnen.', 'https://geschiedenisopniveau.nl/uitleg/'],
  ['verkeer', 'Verkeer op Niveau', 'Groep 3 tot en met klas 4', 'Borden, voorrang en veilig fietsen, tot verkeersexamen en brommertheorie.', 'https://verkeeropniveau.nl/uitleg/'],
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
     <li>Geen reclame, geen volgcookies en geen verkoop van gegevens.</li>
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
    `<div class="kaart"><h3 style="margin-top:0">Alleen op dit apparaat</h3><p class="zacht" style="margin:0">Er is nog geen server ingesteld. De voortgang staat alleen op dit apparaat.</p></div>`}
   <div class="kaart"><span class="eyebrow" style="color:var(--knop)">Eerste keer</span><h3 style="margin:6px 0 0">Ik ben nieuw</h3>
    <label class="label" for="wNaam">Je bijnaam (geen echte naam)</label><input type="text" id="wNaam" autocomplete="off">
    <label class="label" for="wKlas">Je groep of klas</label>${klasSelect('wKlas')}
    ${serverModus() ? `<label class="label" for="wCode">Inschrijfcode</label><input type="text" id="wCode" autocomplete="off" autocapitalize="characters">
    <p class="zacht" style="margin:6px 0 0;font-size:14px">Een nieuw account maken kan alleen met een inschrijfcode. Die krijg je van je leerkracht. Thuis oefenen? Dan maakt je ouder een <a href="${VP.basis}">ouderaccount</a>.</p>` : ''}
    <div class="voet"><button class="knop zacht vol" id="wMaak" onclick="nieuwAccount()">Account maken</button></div></div></div>
   <p class="mid zacht" style="margin-top:22px">Ben je leerkracht? <a href="#" onclick="go('docentLogin');return false">Log hier in als docent</a>.</p>`}
   ${installLink()}</div>${VOET()}`;
};
