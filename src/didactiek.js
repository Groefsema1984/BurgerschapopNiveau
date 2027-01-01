// ===== Didactiek: uitleg terug bij een fout, geheugenkaart als hulpmiddel, extra informatie voor de docent =====
// Bij rekenen zakt een leerling na een fout terug naar het model (strook, getallenlijn). Bij burgerschap is dat de uitleg
// van het begrip of de vaste stappen (bron checken, dilemma afwegen): na een fout op trede 3 staat bij de volgende opgave
// van dat leerdoel de uitleg er meteen bij (expliciete instructie + direct toepassen). Alleen bij oefenen, niet in toetsen.
function modelSteun(it){
  try{
    if(!SES||SES.soort!=='oefen'||it.trede!==3||it.bron==='spiegel') return '';
    const x=ldS(it.ld); if(!(x.frij>=1)) return '';
    if(/^Begrippen bij dit thema/.test(LD[it.ld].uitleg||'')) return '';   // kwaliteitscontrole 1-1-2027: een rij woorden is geen regel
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
  recht:['Politie: opsporen en handhaven. Officier van justitie (Openbaar Ministerie): besluit of iemand vervolgd wordt. Rechter: beslist of iemand schuldig is en welke straf hij krijgt.','Iedereen geldt als onschuldig tot het tegendeel bewezen is. Een verdachte heeft recht op een advocaat.','Strafrecht: de overheid tegen een verdachte. Civiel recht: een ruzie tussen burgers of bedrijven. Bestuursrecht: een burger tegen de overheid.'],
  basiswaarden:['Vrijheid: je mag zelf kiezen, zolang je een ander niet schaadt.','Gelijkwaardigheid: iedereen is evenveel waard en wordt in gelijke gevallen gelijk behandeld.','Solidariteit: je zorgt ook voor anderen, bijvoorbeeld voor wie ziek is of weinig heeft.'],
  normen:['Waarde = wat je belangrijk vindt (eerlijkheid, respect). Norm = een regel voor gedrag die uit een waarde volgt (niet liegen).','Normen kunnen per groep, land of tijd verschillen. Vraag bij een norm: welke waarde zit erachter?'],
  dialoog:['Luister eerst, vat samen wat de ander zei en vraag door.','Gebruik een ik-boodschap: "Ik vind het vervelend als ..." in plaats van "Jij doet altijd ...".','Bij een conflict: zoek wat jullie allebei willen en bedenk samen een oplossing. Lukt het niet, vraag dan een bemiddelaar.'],
  dilemma:['Dilemma = een keuze tussen twee dingen die allebei belangrijk zijn. Elke keuze heeft een nadeel.','Noem de waarden die botsen (bijvoorbeeld vrijheid tegen veiligheid) en weeg de gevolgen voor iedereen.','Geef je keuze met een argument. Een ander mag met goede argumenten anders kiezen.'],
  vraagstuk:['Vraagstuk = een probleem dat veel mensen raakt. Mensen willen er verschillende dingen.','Zoek eerst wie wat wil (belangen) en welke waarde achter elk standpunt zit.','Kijk dan of een oplossing werkt, haalbaar is, steun heeft en eerlijk is.'],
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

// kwaliteitscontrole 1-1-2027: geen blok 'Andere uitleg' als het leerdoel geen tweede uitleg heeft (anders() geeft leeg).
// Wrapper, zodat de gedeelde motor (vraag.js) gelijk blijft.
const _andersHtmlBurg=andersHtml;
andersHtml=function(it){ const h=_andersHtmlBurg(it); return /^<p>\s*<\/p>$/.test(h)?'':h };
