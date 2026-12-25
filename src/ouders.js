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
  vraagstuk:['Kies samen een plan uit de buurt, zoals een nieuwe weg of speeltuin. Wie wil wat, en waarom?','Lees samen een nieuwsbericht over een plan. Welke waarde zit achter elk standpunt?'],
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
  recht:'Noem een verdachte niet meteen schuldig; iedereen geldt als onschuldig tot de rechter anders beslist.',
  basiswaarden:'Gebruik vrijheid niet als argument om een ander te schaden; vrijheid stopt waar die van een ander begint.',
  normen:'Zeg niet dat uw normen de enige goede zijn; leg uit waarom ze voor u belangrijk zijn.',
  dialoog:'Onderbreek niet en win de discussie niet voor uw kind; laat het zelf zoeken naar een oplossing.',
  dilemma:'Geef niet meteen het goede antwoord; bij een dilemma telt de afweging.',
  vraagstuk:'Zeg niet dat één groep egoïstisch is; ook een eigen belang telt mee in de afweging.',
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
