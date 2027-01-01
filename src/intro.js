// ===== Uitleg vooraf per thema en een gespreksvraag na een thema (verbetering B, 12-12) =====
// Uitleg vooraf: begint een leerling aan een thema op een nieuw niveau (groep 3-4, groep 5-6 of vanaf groep 7), dan ziet hij
// eerst kort waar het over gaat en de belangrijkste begrippen. Hoogstens één uitleg per oefenronde (zoals N&T, src/intro.js).
// Voor groep 3-6 staan hieronder eenvoudige teksten; vanaf groep 7 is het de kern van het thema (b0-themas.js).
// Gespreksvraag: na een oefenronde over een thema (of als een thema net beheerst is) een vraag om thuis of in de klas te
// bespreken, met een korte checklist (gedeelde zelfcheck.js, spreekmodus). Er is geen tekstvak: wat het kind vindt,
// wordt nergens getypt, bewaard of verstuurd. Alleen "deze vraag is al getoond" staat op het apparaat (localStorage).
// Raakt de gedeelde motor niet: haakt in via wrappers om toonItem, startOefen en ditKunJeNuHtml.

const INTRO_JONG = {
  inspraak:{1:['In de klas kies je soms samen. Dat doe je door te stemmen.','Wat de meeste kinderen kiezen, dat gebeurt dan.','Wint jouw keuze niet? Je hoort er toch bij. De volgende keer kies je weer mee.'],
    3:['In een democratie beslissen mensen samen.','Bij stemmen beslist meestal de meerderheid: meer dan de helft.','Bij een compromis geeft iedereen een beetje toe.','In de leerlingenraad praten kinderen mee over de school.']},
  bestuur:{1:['De gemeente zorgt voor dingen dicht bij huis.','Zoals speeltuinen, straten en het afval.','De burgemeester en wethouders zorgen daarvoor.'],
    3:['De gemeente regelt zaken dichtbij: straten, speeltuinen en afval.','De inwoners kiezen de gemeenteraad. De gemeenteraad beslist.','De burgemeester is de voorzitter van de gemeenteraad.','Boven de gemeente staan de provincie en het land.','De provincie zorgt voor natuur en wegen tussen steden.','Het waterschap zorgt voor dijken en schoon water.']},
  regels:{1:['Regels zijn afspraken. Ze zorgen dat het fijn en veilig is.','Thuis en in de klas zijn er regels.','Houdt iedereen zich aan de regels? Dan is het eerlijk.'],
    3:['Regels zorgen dat mensen fijn en veilig samen kunnen leven.','Thuis en op school maak je afspraken. In het land zijn er wetten.','Een wet geldt voor iedereen. Wie een wet overtreedt, kan een straf krijgen.','De politie let erop dat mensen zich aan de wet houden.']},
  mensenrechten:{1:['Alle kinderen hebben rechten.','Zoals recht op eten en een huis.','En recht op school en spelen.','Volwassenen moeten ervoor zorgen dat je veilig bent.'],
    3:['Kinderrechten staan in het Kinderrechtenverdrag. Bijna alle landen doen mee.','Elk kind heeft recht op onderwijs, zorg, bescherming en spelen.','Je mag ook je mening geven over dingen die over jou gaan.']},
  basiswaarden:{1:['Iedereen is evenveel waard. Niemand is meer of minder.','Je mag zelf kiezen. Maar doe niemand pijn.','We helpen elkaar als het moeilijk gaat.'],
    3:['Drie belangrijke waarden zijn vrijheid, gelijkwaardigheid en solidariteit.','Vrijheid: je mag zelf kiezen, zolang je anderen geen kwaad doet.','Gelijkwaardigheid: iedereen is evenveel waard.','Solidariteit: we zorgen voor elkaar.']},
  normen:{1:['Een waarde is iets wat je belangrijk vindt. Eerlijk zijn, bijvoorbeeld.','Een norm is hoe je dan doet. Zoals de waarheid zeggen.','Dat leer je thuis en op school.'],
    3:['Waarden zijn dingen die je belangrijk vindt, zoals eerlijkheid of vriendschap.','Normen zijn regels voor gedrag die bij die waarden passen.','Normen kunnen verschillen per gezin, groep of land.']},
  dialoog:{1:['Bij een goed gesprek luister je naar elkaar.','Je laat de ander zijn zin afmaken.','Een ik-boodschap zegt wat jij voelt.','Bij ruzie word je eerst rustig. Daarna zoek je samen een oplossing.'],
    3:['In een goed gesprek laat je de ander zijn zin afmaken.','Je mag het oneens zijn, maar je blijft vriendelijk.','Bij ruzie zoek je samen een oplossing. Soms helpt iemand anders daarbij.']},
  identiteit:{1:['Iedereen is anders. Je houdt van andere dingen. Je ziet er anders uit.','Je gezin en je klas zijn jouw groepen.','Dat maakt jou tot wie je bent.'],
    3:['Je identiteit is wie je bent en wat je belangrijk vindt.','Je hoort bij veel groepen: je gezin, je klas, een club.','Groepsdruk: de groep wil iets wat jij niet wilt.']},
  diversiteit:{1:['Mensen zijn verschillend. Ze zien er anders uit. Ze spreken een andere taal. Of ze hebben een ander geloof.','Iedereen hoort erbij.','Van elkaar kun je veel leren.'],
    3:['In Nederland wonen mensen met verschillende achtergronden, talen en geloven.','Verschillen maken het leven rijker, maar soms botsen ze ook.','Iedereen heeft recht op gelijke behandeling.']},
  meedoen:{1:['Iedereen kan helpen. Thuis, in de klas en in de buurt.','Je kunt de tafel dekken. Of een klasgenoot helpen.','Samen zorgen we voor een fijne plek.'],
    3:['Iedereen heeft taken: als kind, leerling, vriend of buurtbewoner.','Bij rechten horen plichten. Je hebt recht op onderwijs, maar je hebt ook leerplicht.','Vrijwilligers helpen anderen zonder dat ze ervoor betaald krijgen.']},
  duurzaam:{1:['De aarde is ons huis. Ook later moet het hier fijn zijn.','Daarom gooien we afval in de goede bak.','Heb je het licht niet nodig? Doe het dan uit.'],
    3:['Duurzaam leven betekent: zo leven dat mensen later ook goed kunnen leven.','Het gaat over afval, energie, water en de natuur.','Je kunt helpen: afval scheiden en zuinig zijn met energie.']},
  vraagstuk:{3:['Soms willen mensen verschillende dingen. Dat heet een vraagstuk.','Wat iemand zelf wint of verliest, is zijn belang.','Achter een standpunt zit een waarde, zoals veiligheid of natuur.','Een goede oplossing denkt aan zoveel mogelijk mensen.']},
  geld:{1:['Met geld kun je dingen kopen.','Je kunt geld maar één keer uitgeven.','Sparen is geld bewaren voor later.'],
    3:['Je kunt geld maar één keer uitgeven. Daarom is het slim om een plan te maken.','Sparen is geld bewaren voor later.','Reclame wil dat je iets koopt wat je niet nodig hebt.']},
  nieuws:{1:['Nieuws vertelt wat er in de wereld gebeurt.','Een feit is waar. Dat kun je nakijken.','Een mening is wat iemand vindt.'],
    3:['Een feit kun je controleren. Een mening is wat iemand vindt.','Betrouwbaar nieuws klopt: de journalist kijkt na of het waar is.','Er is ook nieuws speciaal voor kinderen, zoals het Jeugdjournaal.']},
  online:{1:['Online ben je op internet. Op een tablet of telefoon.','Ken je iemand niet? Vertel dan nooit je naam of adres. Ook niet je school.','Zie je iets naars? Vertel het aan een volwassene.'],
    3:['Wat je online zet, blijft vaak bestaan. Denk na voordat je iets deelt.','Deel je adres en je wachtwoord met niemand.','Online pesten is ook pesten. Vertel het aan een volwassene als je iets naars ziet.']},
  beinvloeding:{1:['Reclame wil dat je iets koopt.','Reclame laat alles mooier lijken dan het is.','Je mag zelf kiezen of je iets wilt.'],
    3:['Reclame wil je iets laten kopen. Soms zie je niet meteen dat het reclame is.','Influencers krijgen soms geld om iets aan te prijzen. Dan moeten ze dat laten zien.','Apps laten zien wat lijkt op wat je eerder bekeek.']},
  verkiezingen:{3:['Bij verkiezingen kiezen volwassenen wie er voor hen beslist.','Vanaf 18 jaar mag je stemmen. Stemmen is geheim.','Een politieke partij is een groep mensen met dezelfde ideeën.']},
  grondrechten:{3:['De Grondwet is de belangrijkste wet van Nederland.','Grondrechten beschermen iedereen, bijvoorbeeld de vrijheid om je mening te zeggen.','Artikel 1 zegt: iedereen wordt in gelijke gevallen gelijk behandeld.']},
  recht:{3:['De politie zoekt uit wat er gebeurd is.','Een rechter beslist of iemand schuldig is en welke straf er komt.','Zolang de rechter niets heeft beslist, geldt iemand als onschuldig.']},
  levensbeschouwing:{3:['Mensen geloven verschillende dingen. Sommigen hebben een geloof, anderen niet.','Bekende geloven: christendom, islam, jodendom, hindoeïsme en boeddhisme.','In Nederland mag iedereen zelf kiezen wat hij gelooft.']},
  discriminatie:{3:['Een vooroordeel is een mening over iemand voordat je die persoon kent.','Discriminatie is iemand oneerlijk behandelen, bijvoorbeeld om zijn huidskleur.','Discriminatie is in Nederland verboden.']},
  desinfo:{3:['Nepnieuws is nieuws dat niet klopt, maar wel echt lijkt.','Kijk daarom: wie maakte het? Staat het ook op een betrouwbare site?','Ook foto\'s kunnen nep zijn.']}
};

// Gespreksvragen: [groep 3-6, vanaf groep 7]. Altijd vrijwillig; het antwoord wordt nergens bewaard.
const GESPREK = {
  inspraak:['Waarover zou jij thuis samen willen stemmen? Hoe zou je het eerlijk doen?','Wanneer is het eerlijk dat de meerderheid beslist, en wanneer niet?'],
  bestuur:['Wat zou jij veranderen in jouw straat of buurt? Aan wie zou je dat vragen?','Welk besluit van de gemeente merk jij in je eigen buurt? Wat vind je ervan?'],
  rijk:[null,'Wat zou jij als eerste regelen als je minister was? Waarom?'],
  verkiezingen:['Waarom is het belangrijk dat stemmen geheim is?','Vind jij dat jongeren vanaf 16 jaar zouden moeten mogen stemmen? Waarom wel of niet?'],
  europa:[null,'Wat merk jij in je eigen leven van de Europese Unie?'],
  invloed:[null,'Stel dat je iets wilt veranderen in je gemeente. Hoe zou je dat aanpakken?'],
  regels:['Welke regel hebben jullie thuis? Waarom is die regel er?','Welke regel of wet vind jij niet eerlijk? Hoe zou je hem veranderen?'],
  grondrechten:['Welk grondrecht vind jij het belangrijkst? Waarom?','Mag je met vrijheid van meningsuiting alles zeggen? Waar ligt voor jou de grens?'],
  mensenrechten:['Welk kinderrecht merk jij elke dag?','Welk mensenrecht wordt volgens jou nu nog te weinig beschermd?'],
  machten:[null,'Waarom is het gevaarlijk als één persoon alle macht heeft?'],
  recht:['Waarom mag je niet zelf iemand straffen, maar beslist een rechter?','Wat vind jij belangrijker bij een straf: dat iemand ervan leert, of dat de dader krijgt wat hij verdient?'],
  basiswaarden:['Wanneer heb jij iemand geholpen die het moeilijk had?','Kun je een voorbeeld bedenken waarbij vrijheid en gelijkwaardigheid botsen?'],
  normen:['Wat vinden jullie thuis heel belangrijk? Hoe merk je dat?','Welke norm is bij jou thuis anders dan bij een vriend of vriendin?'],
  dialoog:['Wat doen jullie thuis als er ruzie is?','Hoe praat je goed met iemand die het helemaal niet met je eens is?'],
  dilemma:[null,'Bedenk een moeilijke keuze waarbij twee dingen allebei belangrijk zijn. Wat zou jij kiezen, en waarom?'],
  vraagstuk:['Kies een plan uit jullie buurt. Wie wil wat, en waarom?','Kies een vraagstuk uit het nieuws. Welke belangen en waarden botsen, en welke oplossing vind jij het eerlijkst?'],
  identiteit:['Bij welke groepen hoor jij? In welke groep voel je je het fijnst?','Wanneer voelde jij groepsdruk? Wat deed je toen?'],
  diversiteit:['Waarin lijk jij op iemand bij jou thuis, en waarin ben je anders?','Wat heb jij geleerd van iemand die heel anders is dan jij?'],
  levensbeschouwing:['Welke feesten vieren jullie thuis? Wat weet je erover?','Hoe kun je goed samenleven met mensen die iets anders geloven dan jij?'],
  discriminatie:['Wat kun je doen als je ziet dat iemand buitengesloten wordt?','Wanneer wordt een grap kwetsend? Wie bepaalt dat?'],
  migratie:[null,'Waarom verhuizen mensen naar een ander land? Wat zou jij het moeilijkst vinden?'],
  meedoen:['Welke taak doe jij thuis die het hele gezin helpt?','Welk vrijwilligerswerk zou jij willen doen, en waarom?'],
  duurzaam:['Wat doen jullie thuis al voor de aarde? Wat kan er nog bij?','Wat zou jij willen veranderen om duurzamer te leven? Wat maakt dat moeilijk?'],
  geld:['Waarvoor zou jij willen sparen? Hoe lang duurt dat?','Waarom vinden mensen het lastig om niet te veel uit te geven?'],
  verzorgingsstaat:[null,'Waarom betalen we samen belasting? Waar gaat dat geld naartoe?'],
  nieuws:['Welk nieuws heb jij deze week gehoord? Was het een feit of een mening?','Waar haal jij je nieuws vandaan? Hoe weet je of het klopt?'],
  online:['Wat mag je wel en niet delen als je online bent?','Wat zou je doen als iemand een nare foto van een klasgenoot deelt?'],
  beinvloeding:['Kijk samen naar een reclame. Wat wil de reclame dat je doet?','Waarom zie jij online andere berichten dan je ouders?'],
  desinfo:['Hoe kun je zien of een bericht echt of nep is?','Heb jij weleens nepnieuws gezien? Hoe kwam je erachter?']
};

// ---------- uitleg vooraf ----------
const introBand = n => n<=2?1:n<=4?3:5;
// de tekst voor dit niveau: eenvoudige tekst voor groep 3-6 (of die van groep 3-4 als er geen groep 5-6 is), anders de kern
function themaKern(t,n){
  const j=INTRO_JONG[t.id]||{}, b=introBand(n);
  if(b===1) return j[1]||j[3]||t.kern;
  if(b===3) return j[3]||j[1]||t.kern;
  return t.kern;
}
// precies de begrippen die de begrippenvraag van dit niveau vraagt (t.introPool, hooguit 8), anders de 4 nieuwste
function introBegrippen(t,n){
  const p=t.introPool&&t.introPool[n]; if(p&&p.length) return p.slice().sort((a,c)=>c[2]-a[2]);
  return t.begrippen.filter(x=>x[2]<=n&&!(x[3]<n)).sort((a,c)=>c[2]-a[2]).slice(0,4);
}
// een niveau met nieuwe begrippen krijgt een eigen uitleg vooraf (eerst leren, dan oefenen); verder één per band
// (alleen op het eigen niveau van het kind; een vraag van een niveau hoger of lager valt onder de uitleg van de band)
const introSleutel = (t,n) => n===(typeof S!=='undefined'&&S&&S.niv)&&t.begrippen.some(x=>x[2]===n&&!(x[3]<n))?t.id+'.n'+n:t.id+'.'+introBand(n);
// de uitleg vooraf gaat altijd over het eigen niveau van het kind (of het eerste niveau van het thema),
// ook als de eerste vraag een herhaalvraag van lager of een uitdaging van hoger is
const introNiv = it => { const t=introThema(it); return Math.max(t?t.van:1, S.niv||it.niv) };
function introThema(it){ const ld=it&&LD[it.ld]; return ld&&THEMAS[ld.tv-1] }
function introNodig(it){
  if(!it||typeof SES==='undefined'||!SES||SES.soort!=='oefen'||['herhaal','spiegel','onderhoud','succes'].includes(it.bron)) return false;
  if(SES.introGehad||SES.ctx&&(SES.ctx.opdracht||SES.ctx.les||['fouten','herhaal'].includes(SES.ctx.modus))) return false;   // na een lesbrief is de uitleg al geweest
  const t=introThema(it); if(!t) return false;
  return !((S.intro||{})[introSleutel(t,introNiv(it))]);
}
let INTRO_IT=null;
const _toonItemIntro=toonItem;
toonItem=function(it){
  if(introNodig(it)){ INTRO_IT=it; SES.introGehad=true; const t=introThema(it); go('intro',{th:t.nr,niv:introNiv(it)}); introVoorlezen(introNiv(it)); return }
  return _toonItemIntro(it);
};
function introVoorlezen(niv){ if(niv<=2&&typeof autoLezen==='function'&&autoLezen()) setTimeout(()=>{ try{ if(!bezigMetVoorlezen()) voorlezen() }catch(e){} },450) }
function introKlaar(){
  const p=param||{}, t=THEMAS[(+p.th||1)-1], n=+p.niv||S.niv; S.intro=S.intro||{};
  if(t){ S.intro[t.id+'.g'+n]=Date.now(); S.intro[introSleutel(t,n)]=Date.now();   // .g = de woorden van precies dit niveau zijn getoond (kiezen uit 3 bij oefenen)
    S.intro[t.id+'.'+introBand(n)]=S.intro[t.id+'.'+introBand(n)]||Date.now(); for(let m=t.van;m<n;m++){ S.intro[t.id+'.n'+m]=S.intro[t.id+'.n'+m]||Date.now(); S.intro[t.id+'.'+introBand(m)]=S.intro[t.id+'.'+introBand(m)]||Date.now() } }   // band en lagere niveaus van dit thema tellen als gezien
  bewaar(false);
  try{ stopVoorlezen() }catch(e){}
  let it=INTRO_IT; INTRO_IT=null;
  // keuring 16 (25-12, H1): een begripsvraag werd gemaakt vóór de uitleg vooraf; maak hem opnieuw, zodat de eerste vraag na de
  // uitleg ook al de situatie of 'kiezen uit 3' krijgt (dat kan pas als de uitleg getoond is)
  if(it&&/\.\d+b$/.test(it.ld)&&typeof maakItem==='function'){ try{ const nw=maakItem(it.ld,{trede:it.trede,bron:it.bron,vorm:it.vorm}); if(nw){ for(const k of ['tussen','leeropdracht','herkomst']) if(it[k]!==undefined) nw[k]=it[k];
    if(SES&&SES.tw&&SES.tw.length) SES.tw[SES.tw.length-1]=tweelingSleutels(nw);   // keuring 16 (L1-2): de nieuwe vraag in de tweelinglijst, anders komt hij meteen terug
    it=nw } }catch(e){} }
  if(it) _toonItemIntro(it); else go('thema',{th:p.th});
}
function introStop(){ try{ stopVoorlezen() }catch(e){} if(INTRO_IT){ INTRO_IT=null; stopSessie() } else go('thema',{th:(param||{}).th}) }
SCHERMEN.intro=function(p){
  const t=THEMAS[(+p.th||1)-1]; if(!t) return SCHERMEN.home();
  const n=+p.niv||S.niv, d=DOM[t.dom], bg=introBegrippen(t,n), oefenen=!!INTRO_IT;
  return `<div class="wrap smal" id="introScherm"><div class="top"><button class="terug" onclick="introStop()">← ${oefenen?'Stoppen':'Terug'}</button><h1>${esc(t.naam)}</h1></div>
   <div class="kaart introkaart" style="--k:${d.k}"><div class="qkop"><span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · uitleg vooraf</span><button class="rmknop" onclick="voorlezen()" title="Lees de uitleg voor">🔊 Lees voor</button></div>
   <div id="qbody"><h2>Waar gaat het over?</h2>${themaKern(t,n).map(x=>`<p>${esc(x)}</p>`).join('')}
   ${bg.length?`<h3>Belangrijke woorden</h3><ul class="introwoorden">${bg.map(x=>`<li><b>${esc(x[0])}</b>: ${esc(x[1])}.</li>`).join('')}</ul>`:''}</div>
   <div class="voet"><button class="knop vol" onclick="introKlaar()">${oefenen?'Begin met oefenen':'Klaar'}</button></div></div></div>`;
};

// ---------- gespreksvraag na een thema ----------
const GESPREK_SLEUTEL='bon-gesprek';   // alleen welke vragen al getoond zijn (thema.band), nooit een antwoord
function gesprekGehad(){ try{ return JSON.parse(localStorage.getItem(GESPREK_SLEUTEL)||'{}')||{} }catch(e){ return {} } }
function gesprekNoteer(k){ try{ const g=gesprekGehad(); g[k]=1; localStorage.setItem(GESPREK_SLEUTEL,JSON.stringify(g)) }catch(e){} }
function gesprekVraag(t,n){ const v=GESPREK[t.id]; if(!v) return null; return n<=4?(v[0]||null):(v[1]||null) }
const _startOefenGesprek=startOefen;
startOefen=function(ctx,vormenVan){ const r=_startOefenGesprek(ctx,vormenVan); try{ if(SES&&SES.soort==='oefen'){ const n=(ctx&&ctx.niv)||S.niv; SES.thStart=THEMAS.map(t=>thB(t.nr,n)) } }catch(e){} return r };
// Welk thema hoort bij deze ronde? Een thema-ronde, of een thema dat in deze ronde de 80% haalde.
function gesprekThema(){
  if(!SES||SES.soort!=='oefen'||!SES.ctx||SES.ctx.opdracht) return null;
  const n=SES.ctx.niv||S.niv;
  if(SES.ctx.modus==='tijdvak') return THEMAS[SES.ctx.tv-1]||null;
  if(SES.ctx.modus==='ld'&&LD[SES.ctx.ld]) return THEMAS[LD[SES.ctx.ld].tv-1]||null;
  if(SES.thStart) return THEMAS.find((t,i)=>t.van<=n&&SES.thStart[i]<DREMPEL&&thB(t.nr,n)>=DREMPEL)||null;
  return null;
}
function gesprekHtml(){
  if(!SES||!SES.res||SES.res.length<5) return '';
  const t=gesprekThema(); if(!t) return '';
  const n=SES.ctx.niv||S.niv, v=gesprekVraag(t,n), k=t.id+'.'+(n<=4?'j':'o'); if(!v||gesprekGehad()[k]) return '';
  gesprekNoteer(k);
  const zc=gesprekZc('gesprek-'+t.id,v,n);
  return `<div class="gesprek" style="text-align:left;margin:16px 0"><span class="eyebrow">💬 Praat erover · ${esc(t.naam)}</span>
    <p class="klein zacht" style="margin:6px 0 8px">Bespreek deze vraag thuis of in de klas. Er is geen goed of fout antwoord.</p>${zc}</div>`;
}
// gespreksvraag of thuisvraag met de gedeelde zelfcheck (spreekmodus: geen tekstvak, alleen een checklist)
function gesprekZc(id,vraag,n){
  const lijst=n<=4?['Ik heb verteld wat ik vind.','Ik heb gezegd waarom.','Ik heb naar de ander geluisterd.']
    :['Ik heb mijn mening gegeven.','Ik heb een argument genoemd.','Ik heb gevraagd wat de ander vindt, en waarom.'];
  return typeof zcHtml==='function'?zcHtml(id,{vraag,spreken:true,checklist:lijst}):`<p><b>${esc(vraag)}</b></p>`;
}
const _ditKunJeNuGesprek=ditKunJeNuHtml;
ditKunJeNuHtml=function(){ let h=_ditKunJeNuGesprek(); try{ h+=gesprekHtml() }catch(e){} return h };

// Kwaliteitsronde 14-12 (leesnorm per zin): de uitleg bij een thema-leerdoel in groep 3-6 is de eenvoudige tekst
// van de uitleg vooraf (INTRO_JONG), niet de kern voor de bovenbouw. Zo leest een kind in groep 3-4 korte zinnen.
(function(){ try{ for(const ld of LDS){ if(ld.niv>4||!ld.tv||/[bw]$/.test(ld.id)) continue; const t=THEMAS[ld.tv-1]; if(!t||!INTRO_JONG[t.id]) continue;
  if(ld.uitleg===t.kern.join(' ')) ld.uitleg=themaKern(t,ld.niv).join(' ') } }catch(e){} })();
