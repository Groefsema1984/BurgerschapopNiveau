# Burgerschap op Niveau

Eén doorlopende, adaptieve leerlijn burgerschap van groep 3 tot en met 6 vwo, gebouwd op de
**conceptkerndoelen burgerschap en digitale geletterdheid** (SLO, juli 2025) voor po en onderbouw vo, en de **eindtermen
maatschappijleer** (vmbo, havo, vwo). Een losse app van Op Niveau, het zusje van Rekenen, Taal en Topo op Niveau: dezelfde motor
(adaptief oefenen, foutenbank, herhaalplanning, instaptoets, niveautoets, docentenscherm, ouders, offline wachtrij) en de huisstijl Op Niveau.

**Staat nergens live.** Geen domein, geen GitHub Pages, `noindex` in de pagina en `Disallow: /` in robots.txt.

Dezelfde niveau-indeling als Rekenen op Niveau: **niveau 6 is het eindniveau van de basisschool** (alle kerndoelen burgerschap po),
**niveau 8 het eind van de onderbouw** (kerndoelen onderbouw vo).

| Niveau | Doelgroep | Inhoud |
|---|---|---|
| 1 | groep 3 | om de beurt, eerlijk delen, regels in de klas, iedereen is anders, veilig online |
| 2 | groep 4 | kinderrechten, afspraken, stemmen in de klas, ruzie oplossen, geld en reclame |
| 3 | groep 5 | regels en wetten, meepraten, verschillen tussen mensen, zakgeld |
| 4 | groep 6 | gemeente en provincie, Grondwet, vooroordelen, geloven, duurzaamheid, nieuws |
| 5 | groep 7 | regering en parlement, verkiezingen, politie en rechtspraak, dilemma's, nepnieuws |
| 6 | groep 8 | eindniveau po: machtenscheiding, Europa, invloed uitoefenen, migratie, verzorgingsstaat |
| 7–8 | klas 1–2 | de democratische rechtsstaat (kerndoelen onderbouw vo) |
| 9 | klas 3 · vmbo | maatschappijleer vmbo |
| 10 | klas 4 havo/vwo | maatschappijleer: rechtsstaat, parlementaire democratie, verzorgingsstaat, pluriforme samenleving |
| 11–12 | klas 5 havo/vwo, 6 vwo | vraagstukken en een eigen oordeel (oefenstof herhaalt nu niveau 10; nieuwe vragen volgen) |

**Klassenopdrachten:** 60 lesbrieven, vijf per niveau (één per burgerschapstaak), in `src/lesbrief-inhoud.js`, met de schermen in
`src/lesbrieven.js` (bibliotheek `#lesbrieven`, lesbrief `#lesbrief=6c`, oefenset voor de klas `#les=6c`, terugblik `#terugblik=6c`).
De opbouw en de onderbouwing uit onderzoek staan in [DIDACTIEK.md](DIDACTIEK.md).

Zes domeinen met samen 28 thema's: **Democratie**, **Rechtsstaat**, **Waarden en dilemma's**, **Samenleven en diversiteit**,
**Meedoen en geld** en **Nieuws en media**. Het dashboard toont **de burgerschapskaart die volloopt**: per thema een balk en een
bolletje per niveau. Elk thema opent een eigen scherm met de kernpunten, de begrippen en de kerndoelen, en je kunt per thema oefenen.
De inhoud is neutraal en evenwichtig: geen partijkeuze, bij dilemma's worden argumenten van meerdere kanten gewogen.

- **App:** `index.html` met de app-code in `app.<bouwcode>.js`, allebei gebouwd uit `src/` met `python3 src/build.py` (commit ze samen; de bouw ruimt oude app-bestanden op)
- **Vragenbank:** `src/inhoud/` (`b0-themas.js` thema's, kernpunten en begrippen; `b1`–`b6` vragen per domein; `b9-leerdoelen.js`; `b7-vormen.js` volgorde, aantikken en De Saboteur), 696 leerdoelen
- **Burgerschapskaart:** `src/themakaart.js`
- **Klassenopdrachten:** `src/lesbrief-inhoud.js` (inhoud) en `src/lesbrieven.js` (schermen); test: `node tools/lesbrieventest.js`
- **Huisstijl:** `huisstijl/` (Op Niveau v1) en `src/huisstijl-app.css` (koppelt de app aan de huisstijl)
- **Server:** geen eigen Google-server. Ouders en betalen lopen via de ouderomgeving van Op Niveau (Supabase + Mollie, `src/gezin.js`). `server/Code.gs` is er alleen voor de tests.
- **Controle van alle opgaven:** `node tools/controleer.js`
- **Dekking van thema's, kerndoelen en eindtermen:** `node tools/dekking.js` maakt [DEKKING.md](DEKKING.md)
- **Test van de server zonder Google:** `node tools/servertest.js` en `node tools/beveiligingstest.js`
- **Test van de app in de browser:** `python3 -m http.server 8765` (in de map van de repo) en dan `node tools/apptest.js` (en installtest, xsstest, contacttest, voorpaginatest)
- **Automatisch:** deze controles draaien bij elke wijziging op GitHub (`.github/workflows/controle.yml`)

Zonder koppeling met de ouderomgeving draait de app in testmodus (alles blijft op het apparaat).

Burgerschap op Niveau gebruikt eigen opslagsleutels (`burgniveau-…`) en een eigen service worker met eigen caches (`bon-…`), zodat
het naast de andere apps op hetzelfde domein kan draaien zonder dat de apps elkaars gegevens raken.

## Bronnen

Zie [BRONNEN.md](BRONNEN.md): welke kerndoelen en eindtermen waar in de app terugkomen.

## Eigendom
© 2026 Op Niveau. Alle rechten voorbehouden. Zie [LICENSE](LICENSE).
