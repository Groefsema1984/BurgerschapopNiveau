// ===== Trucdetector: zo werkt nepnieuws (grote ronde 22-12, top 5 punt 4) =====
// Prebunking: wie de trucs van misleiding een keer in het klein ziet, trapt er later minder snel in
// (Roozenbeek & Van der Linden, 2019, Palgrave Communications; inentingstheorie). Lateraal lezen: de site verlaten en
// elders zoeken wie erachter zit (Breakstone e.a., 2021, Harvard Kennedy School Misinformation Review).
// Drie stappen: 1 leer zes trucs (uitleg + korte opdracht), 2 herken de truc, 3 lateraal lezen.
// Er wordt NIETS bewaard: geen localStorage, geen server. De score staat alleen op het scherm.
// Alle berichten, namen, plaatsen en accounts zijn verzonnen. Leesnorm: hooguit 15 woorden per zin (groep 7-8).
// Vormen wisselen af (nooit 3 keer meerkeuze achter elkaar): kies, tik, twee (truc of nieuws) en volgorde.

const NL_TRUCS = [
  { id:'emotie', ic:'😡', naam:'Emotie', kort:'Het bericht wil je boos, bang of verdrietig maken.',
    waarom:'Als je boos of bang bent, denk je minder goed na. Dan deel je sneller.',
    herken:'Let op woorden als schandalig, schokkend en walgelijk. Vraag je af: wat zijn de feiten?',
    vb:'SCHANDALIG! Kinderen moeten straks betalen om te voetballen in het park!' },
  { id:'expert', ic:'🥼', naam:'Nepexpert', kort:'Iemand lijkt een deskundige, maar weet niets van het onderwerp.',
    waarom:'We vertrouwen mensen met een titel of een witte jas.',
    herken:'Zoek de naam op. Weet die persoon echt iets van dit onderwerp?',
    vb:'Professor Teun Wolkenveld zegt: "Wifi maakt planten ziek." Hij is professor in de muziek.' },
  { id:'wijzij', ic:'⚔️', naam:'Wij tegen zij', kort:'Het bericht zet groepen tegen elkaar op.',
    waarom:'Mensen kiezen snel de kant van hun eigen groep.',
    herken:'Let op wij en zij, of op alle ... zijn. Zijn echt alle mensen zo?',
    vb:'Fietsers denken alleen aan zichzelf. Automobilisten, laat je niet langer pesten!' },
  { id:'nepaccount', ic:'🎭', naam:'Nepaccount', kort:'Iemand doet zich voor als een bekend persoon of een bekende organisatie.',
    waarom:'Een bekende naam of een logo maakt een bericht geloofwaardig.',
    herken:'Kijk goed naar de naam. Staat er een extra letter, cijfer of streepje in?',
    vb:'@Gemeente_W0lkenburcht: "Morgen zijn alle scholen in Wolkenburcht dicht!"' },
  { id:'complot', ic:'🕵️', naam:'Complot', kort:'Het bericht zegt dat een geheime groep alles stiekem stuurt.',
    waarom:'Een geheim lijkt alles te verklaren. Dat voelt overzichtelijk.',
    herken:'Vraag je af: waar is het bewijs? Kan iets ook gewoon toeval of pech zijn?',
    vb:'Toeval? Dat denk je maar. De stroomstoring was expres. Zij willen dat we bang zijn.' },
  { id:'verband', ic:'✂️', naam:'Uit verband', kort:'Een echte foto of zin staat in een verkeerd verhaal.',
    waarom:'Het beeld is echt. Daarom geloof je het verhaal erbij ook.',
    herken:'Zoek de foto omgekeerd op. Waar en wanneer verscheen hij voor het eerst?',
    vb:'Kijk hoe druk het vandaag op het strand is! De foto is van vijf jaar geleden.' }
];
const NL_TRUC = Object.fromEntries(NL_TRUCS.map(t=>[t.id,t]));

// Stap 1: na elke truc een korte opdracht. Vorm wisselt: kies, tik, kies, tik, kies, tik. Bij elke foute keuze een eigen uitleg.
const NL_LEER = {
  emotie:{ vorm:'kies', bericht:'De gemeente sluit het speelveld een week voor onderhoud.', vraag:'Welke kop gebruikt de truc emotie?',
    keuzes:['Woede! Gemeente pakt kinderen hun speelveld af!','Speelveld een week dicht voor onderhoud','Gemeente: speelveld volgende week weer open'], goed:0,
    fout:{1:'Deze kop geeft alleen het feit. Er staan geen boze woorden in.',2:'Deze kop geeft rustig nieuws. Er staat niets in dat je boos maakt.'},
    uitleg:'Woede en afpakken maken je boos. Het feit is gewoon: een week onderhoud.' },
  expert:{ vorm:'tik', vraag:'Tik het stukje dat laat zien dat dit geen echte deskundige is.',
    delen:['Dokter Lot Zeepaard','(dierenarts)','zegt:','"Deze nieuwe pil helpt mensen tegen hoofdpijn."'], goed:1,
    fout:{0:'Een titel als dokter zegt nog niet waar iemand verstand van heeft.',2:'Dit woord zegt niets over wat zij weet.',3:'Dit is wat ze beweert. Kijk naar wie het zegt.'},
    uitleg:'Een dierenarts weet veel van dieren. Over pillen voor mensen is zij geen deskundige.' },
  wijzij:{ vorm:'kies', bericht:'De gemeente zet tien nieuwe bankjes in het park.', vraag:'Welke zin zet groepen tegen elkaar op?',
    keuzes:['Veel jongeren en ouderen willen meer bankjes in het park.','Het park krijgt tien nieuwe bankjes van de gemeente.','Ouderen pikken alle bankjes in. Jongeren tellen nooit mee!'], goed:2,
    fout:{0:'Hier willen jong en oud juist hetzelfde. Er is geen ruzie.',1:'Dit is gewoon het nieuws. Er staan geen groepen tegenover elkaar.'},
    uitleg:'Ouderen tegen jongeren: zo maakt het bericht van een bankje een ruzie tussen groepen.' },
  nepaccount:{ vorm:'tik', vraag:'Het echte account van de gemeente heet @GemeenteWolkenburcht. Tik het nepaccount.',
    delen:['@BibliotheekWolkenburcht','@GemeenteWolkenburcht','@GemeenteW0lkenburcht'], goed:2,
    fout:{0:'Dit is een ander account, van de bibliotheek. Het doet zich niet voor als de gemeente.',1:'Dit is het echte account. Vergelijk de letters goed.'},
    uitleg:'Kijk goed: in W0lkenburcht staat een nul in plaats van een o.' },
  complot:{ vorm:'kies', bericht:'Gisteren zaten 2000 huizen een uur zonder stroom.', vraag:'Welke zin is een complot?',
    keuzes:['De storing was expres, zodat een geheime groep ons kan controleren.','De storing kwam door een kapotte kabel, zegt de netbeheerder.','Monteurs hadden de stroom binnen een uur weer aan.'], goed:0,
    fout:{1:'Dit is een gewone verklaring van wie het weet. Er is geen geheime groep.',2:'Dit is gewoon nieuws over het herstel.'},
    uitleg:'Een geheime groep, zonder bewijs. Een kapotte kabel is een gewone verklaring.' },
  verband:{ vorm:'tik', vraag:'Tik het stukje dat laat zien dat de foto uit zijn verband is gehaald.',
    delen:['Geplaatst: vandaag','"Kijk hoe druk het nu op het strand is!"','Foto: zomer 2019'], goed:2,
    fout:{0:'Vandaag geplaatst is normaal. Kijk wanneer de foto is gemaakt.',1:'Dit is wat het bericht zegt. Kijk wanneer de foto is gemaakt.'},
    uitleg:'Het bericht is van vandaag, maar de foto is uit 2019. Dat klopt niet met nu.' }
};

// Stap 2: herken de truc. Vorm wisselt: kies, tik, twee, tik, kies, tik, kies.
const NL_HERKEN = [
  { vorm:'kies', bericht:'Een filmpje van een overstroming gaat rond als "nu in Wolkenburcht". Het filmpje is uit een ander land.', goed:'verband',
    uitleg:'Het filmpje is echt, maar het hoort bij een ander verhaal. Dat is uit verband.',
    fout:{emotie:'Het filmpje is eng, maar de truc is dat het uit een ander land komt.',expert:'Er komt geen deskundige in voor.',
      wijzij:'Er staan geen groepen tegenover elkaar.',nepaccount:'Niemand doet zich voor als een bekend account.',
      complot:'Er staat niets over een geheime groep.',nieuws:'Het filmpje is niet van hier. Het staat in een verkeerd verhaal.'} },
  { vorm:'tik', vraag:'Dit bericht gebruikt de truc emotie. Tik het woord dat de truc verraadt.',
    delen:['WALGELIJK!!!','Dit is een filmpje','uit de dierentuin.'], goed:0,
    uitleg:'Walgelijk met drie uitroeptekens wil je boos maken. De rest is gewoon een feit.',
    fout:{1:'Dit zegt alleen wat het is. Zoek het woord dat je boos wil maken.',2:'Dit zegt alleen waar het is. Zoek het woord dat je boos wil maken.'} },
  { vorm:'twee', bericht:'Het weerbericht verwacht morgen regen en harde wind in het hele land.', goed:'nieuws',
    uitleg:'Dit is gewoon nieuws. Er staan geen trucs in: geen boze woorden, geen groepen, geen geheim.',
    fout:{truc:'Zoek de truc: boze woorden, groepen of een geheim? Die staan er niet in.'} },
  { vorm:'tik', vraag:'Het echte account heet @Weerdienst. Tik het nepaccount.',
    delen:['@Weerdienst','@Weerdienst_NL0','@Verkeersdienst'], goed:1,
    uitleg:'Let op de naam: een extra stuk met een nul. Zo lijkt een nepaccount op het echte account.',
    fout:{0:'Dit is precies de echte naam.',2:'Dit is een andere dienst. Het doet zich niet voor als de weerdienst.'} },
  { vorm:'kies', bericht:'Voedingsexpert Rik Pillenberg: "Mijn pillen maken je nooit meer ziek. Koop ze op mijn site!"', goed:'expert',
    uitleg:'Iedereen mag zich voedingsexpert noemen. Zoek op of hij echt deskundig is. Hij verdient ook aan zijn eigen pillen.',
    fout:{emotie:'Er staan geen boze of bange woorden in. Let op wie het zegt.',wijzij:'Er staan geen groepen tegenover elkaar.',
      nepaccount:'Hij doet zich niet voor als een bekend account. Hij noemt zich expert.',complot:'Er staat niets over een geheime groep.',
      verband:'Er staat geen foto of zin in een verkeerd verhaal.',nieuws:'Hij prijst zijn eigen pillen aan. Dat is geen gewoon nieuws.'} },
  { vorm:'tik', vraag:'Dit bericht zet groepen tegen elkaar op. Tik het stukje dat de truc verraadt.',
    delen:['De sporthal gaat later open.','Alle gamers zijn lui.','Morgen is er een toernooi.'], goed:1,
    uitleg:'Alle gamers zijn lui: zo maakt het bericht van een hele groep een vijand.',
    fout:{0:'Dit is gewoon nieuws over de sporthal.',2:'Dit is gewoon nieuws over een toernooi.'} },
  { vorm:'kies', bericht:'Er is geen bewijs. En dat bewijst juist dat zij alles verbergen!', goed:'complot',
    uitleg:'Bij een complot telt zelfs geen bewijs als bewijs. Zo kun je het nooit controleren.',
    fout:{emotie:'Er staat een uitroepteken, maar de truc is: een geheim zonder bewijs.',expert:'Er komt geen deskundige in voor.',
      wijzij:'Er staat wel zij, maar het gaat om een geheime groep die alles verbergt.',nepaccount:'Niemand doet zich voor als een bekend account.',
      verband:'Er staat geen foto of zin in een verkeerd verhaal.',nieuws:'Er staat geen feit in, alleen een geheim zonder bewijs.'} }
];

// Stap 3: lateraal lezen. Vormen: volgorde, kies, twee.
const NL_LATERAAL = [
  { vorm:'volg', vraag:'Zet de stappen van lateraal lezen in de goede volgorde. Tik ze een voor een aan.',
    stappen:['Je ziet een bericht van een site die je niet kent.','Je opent een nieuw tabblad.','Je zoekt de naam van de site of de schrijver.','Je leest wat andere, betrouwbare bronnen erover zeggen.','Pas dan beslis je of je het gelooft.'],
    uitleg:'Lateraal lezen betekent: van de site af gaan en ernaast kijken. Zo zie je wie erachter zit.' },
  { vorm:'kies', bericht:'De site van Stichting Helder Water zegt dat kraanwater gevaarlijk is. Bij Over ons staat: "Wij zijn onafhankelijke experts."',
    vraag:'Wat doe je?', keuzes:['Je gelooft het, want ze schrijven dat ze onafhankelijk zijn','Je leest de hele site nog een keer heel goed door','Je kijkt of de site er mooi en netjes uitziet','Je zoekt in een nieuw tabblad wie er achter de stichting zit'], goed:3,
    fout:{0:'Wat een site over zichzelf zegt, kan iedereen schrijven.',1:'Op de site zelf vind je alleen wat zij willen laten zien.',2:'Een mooie site kan iedereen maken. Dat zegt niets over de inhoud.'},
    uitleg:'Wat een site over zichzelf zegt, is geen bewijs. Kijk wat anderen over de stichting zeggen.' },
  { vorm:'twee', bericht:'Je zoekt de stichting op. Een krant schrijft dat een bedrijf in waterfilters de stichting betaalt.',
    vraag:'Is de site dan een betrouwbare bron over kraanwater?', keuzes:['Ja','Nee'], goed:1,
    fout:{0:'De stichting krijgt geld van een filterbedrijf. Ze heeft dus belang bij angst.'},
    uitleg:'Nee. De stichting verdient aan angst voor kraanwater. Dan is ze niet onafhankelijk.' }
];

let NL = null;   // alleen in het geheugen; verdwijnt bij herladen
function nlStart(){ NL={stap:0,i:0,goed:0,tot:0,antw:null,volg:[]}; go('nepnieuwslab') }
function nlTekstVoor(sel){ const c=document.querySelector(sel||'#nlKaart'); if(!c) return '';
  const k=c.cloneNode(true); k.querySelectorAll('.voet,[aria-hidden="true"]').forEach(e=>e.remove());
  const d=document.createElement('div'); d.style.cssText='position:absolute;left:-9999px'; d.appendChild(k); document.body.appendChild(d);
  const t=k.innerText; d.remove();
  return t.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,'').replace(/\s*\n\s*/g,'. ').replace(/([.!?:])\.\s/g,'$1 ').trim() }
function nlLees(sel){ const t=nlTekstVoor(sel); if(t) spreek(t) }
const nlLeesKnop = () => `<button class="knop rand klein" onclick="nlLees()" type="button">🔊 Lees voor</button>`;
const nlOud = () => (S&&S.niv||0)>=7;

// welke opdracht hoort bij het huidige scherm
function nlOpdracht(){
  if(!NL) return null;
  if(NL.stap===1){ const t=NL_TRUCS[NL.i]; return NL.fase==='opdr'?Object.assign({truc:t.id},NL_LEER[t.id]):null }
  if(NL.stap===2) return NL_HERKEN[NL.i];
  if(NL.stap===3) return NL_LATERAAL[NL.i];
  return null;
}
function nlAntwoord(x){
  const o=nlOpdracht(); if(!o||NL.antw!=null) return;
  const ok=x===o.goed;
  NL.antw=x; NL.tot++; if(ok) NL.goed++; NL.ok=ok; go('nepnieuwslab');
}
function nlVolgTik(i){
  const o=nlOpdracht(); if(!o||NL.antw!=null||NL.volg.includes(i)) return;
  NL.volg.push(i);
  if(NL.volg.length===o.stappen.length){ const ok=NL.volg.every((x,k)=>x===k); NL.antw='volg'; NL.tot++; if(ok) NL.goed++; NL.ok=ok }
  go('nepnieuwslab');
}
function nlVolgOpnieuw(){ if(NL&&NL.antw==null){ NL.volg=[]; go('nepnieuwslab') } }
function nlVerder(){
  if(!NL) return nlStart();
  NL.antw=null; NL.ok=null; NL.volg=[];
  if(NL.stap===0){ NL.stap=1; NL.i=0; NL.fase='uitleg' }
  else if(NL.stap===1){ if(NL.fase==='uitleg') NL.fase='opdr'; else if(NL.i<NL_TRUCS.length-1){ NL.i++; NL.fase='uitleg' } else { NL.stap=2; NL.i=0 } }
  else if(NL.stap===2){ if(NL.i<NL_HERKEN.length-1) NL.i++; else { NL.stap=3; NL.i=0 } }
  else if(NL.stap===3){ if(NL.i<NL_LATERAAL.length-1) NL.i++; else NL.stap=4 }
  go('nepnieuwslab');
}
// vaste volgorde van de stappen bij volgorde-opdrachten: gehusseld met een vaste sleutel, nooit al goed
const nlHussel = n => { const a=[...Array(n).keys()]; const p=[2,0,4,1,3,5,6]; return p.filter(x=>x<n).concat(a.filter(x=>!p.includes(x))) };

function nlFoutUitleg(o){
  if(NL.ok||NL.antw==='volg') return '';
  if(o.fout&&o.fout[NL.antw]) return o.fout[NL.antw];
  const t=NL_TRUC[NL.antw];
  if(t) return 'Bij '+t.naam.toLowerCase()+' geldt: '+t.kort.charAt(0).toLowerCase()+t.kort.slice(1);
  if(NL.antw==='nieuws') return 'Er zit wel een truc in dit bericht.';
  return '';
}
function nlFeedback(o){
  if(NL.antw==null) return '';
  const f=nlFoutUitleg(o);
  return `<div class="kaart" id="nlFb" style="border-left:6px solid ${NL.ok?'var(--goed)':'var(--fout)'};margin-top:12px">${f?`<p style="margin:0 0 6px">${esc(f)}</p>`:''}<p style="margin:0"><b>${NL.ok?'Goed!':'Het goede antwoord:'}</b> ${esc(o.uitleg)}</p></div>
   <div class="voet"><button class="knop rand klein" onclick="nlLees('#nlFb')" type="button">🔊 Lees voor</button><button class="knop vol" onclick="nlVerder()">Verder</button></div>`;
}
function nlKeuzes(lijst,goed,gekozen,waarde){
  return `<div style="display:grid;gap:10px;margin-top:12px">${lijst.map((k,i)=>{ const w=waarde?waarde(i):i, kl=gekozen==null?'':w===goed?' goed':w===gekozen?' fout':'';
    return `<button class="sabstap${kl}" ${gekozen!=null?'disabled':''} onclick='nlAntwoord(${JSON.stringify(w)})'>${esc(k)}</button>` }).join('')}</div>`;
}
function nlTik(o){ return `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">${o.delen.map((d,i)=>`<button class="tikwoord${NL.antw==null?'':i===o.goed?' goed':i===NL.antw?' fout':''}" ${NL.antw!=null?'disabled':''} onclick="nlAntwoord(${i})">${esc(d)}</button>`).join('')}</div>` }
function nlStapKop(n,titel){ return `<span class="eyebrow">Stap ${n} van 3</span><h2 style="margin-top:4px">${esc(titel)}</h2>` }

SCHERMEN.nepnieuwslab=function(){
  if(!NL) NL={stap:0,i:0,goed:0,tot:0,antw:null,volg:[]};
  const kop=`<section class="foto paginakop" style="border-radius:0;min-height:180px"><div class="wrap" style="width:100%;padding-bottom:0"><button class="terug" onclick="NL=null;go('home')">← Dashboard</button>
    <h1 style="margin-top:10px">🔍 Trucdetector</h1><p class="zacht" style="margin:0">Zo probeert nepnieuws je te pakken</p></div></section>`;
  let b='';
  if(NL.stap===0){
    b=`<div class="kaart" id="nlKaart"><p style="margin-top:0">Nepnieuws gebruikt steeds dezelfde trucs. Hier zie je ze in het klein.</p>
      <p>Zo herken je ze later sneller. Dat werkt als een inenting tegen nepnieuws.</p>
      <ul class="lijst"><li>Stap 1: je leert zes trucs.</li><li>Stap 2: je herkent de trucs in berichten.</li><li>Stap 3: je leert lateraal lezen.</li></ul>
      <p class="zacht klein">Alle berichten zijn verzonnen. Er wordt niets bewaard, ook je score niet.</p>
      <div class="voet">${nlLeesKnop()}<button class="knop vol" onclick="nlVerder()">Begin</button></div></div>`;
  } else if(NL.stap===1){
    const t=NL_TRUCS[NL.i];
    if(NL.fase==='uitleg'){
      b=`<div class="kaart" id="nlKaart">${nlStapKop(1,'Truc '+(NL.i+1)+' van 6: '+t.naam)}
        <p class="groot" aria-hidden="true" style="margin:4px 0">${t.ic}</p><p><b>${esc(t.kort)}</b></p>
        <div class="kaart" style="background:var(--achter,#f4f6fa);margin:10px 0"><p class="klein zacht" style="margin:0 0 4px">Voorbeeld</p><p style="margin:0">${esc(t.vb)}</p></div>
        <p><b>Waarom werkt het?</b> ${esc(t.waarom)}</p><p><b>Zo herken je het:</b> ${esc(t.herken)}</p>
        <div class="voet">${nlLeesKnop()}<button class="knop vol" onclick="nlVerder()">Probeer het zelf</button></div></div>`;
    } else {
      const o=NL_LEER[t.id];
      const opdr=o.vorm==='kies'
        ? `<div class="kaart" style="margin:10px 0"><p class="klein zacht" style="margin:0 0 4px">Het nieuws</p><p style="margin:0">${esc(o.bericht)}</p></div><p><b>${esc(o.vraag)}</b></p>${nlKeuzes(o.keuzes,o.goed,NL.antw)}`
        : `<p><b>${esc(o.vraag)}</b></p>${nlTik(o)}`;
      b=`<div class="kaart" id="nlKaart">${nlStapKop(1,t.naam+': probeer het zelf')}${opdr}${NL.antw==null?`<div class="voet">${nlLeesKnop()}</div>`:''}</div>${nlFeedback(o)}`;
    }
  } else if(NL.stap===2){
    const o=NL_HERKEN[NL.i];
    if(o.vorm==='tik'){
      b=`<div class="kaart" id="nlKaart">${nlStapKop(2,'Herken de truc ('+(NL.i+1)+' van '+NL_HERKEN.length+')')}<p><b>${esc(o.vraag)}</b></p>${nlTik(o)}${NL.antw==null?`<div class="voet">${nlLeesKnop()}</div>`:''}</div>${nlFeedback(o)}`;
      return kop+`<div class="wrap smal">${b}</div>${VOET()}`;
    }
    const vraag=o.vorm==='kies'?'Welke truc gebruikt dit bericht?':'Is dit een truc of gewoon nieuws?';
    const keuzes=o.vorm==='kies'?nlKeuzes(NL_TRUCS.map(t=>t.naam).concat('Geen truc, gewoon nieuws'),o.goed,NL.antw,i=>i<NL_TRUCS.length?NL_TRUCS[i].id:'nieuws')
      :nlKeuzes(['Een truc','Gewoon nieuws'],o.goed,NL.antw,i=>i===0?'truc':'nieuws');
    b=`<div class="kaart" id="nlKaart">${nlStapKop(2,'Herken de truc ('+(NL.i+1)+' van '+NL_HERKEN.length+')')}
      <div class="kaart" style="margin:10px 0"><p style="margin:0">${esc(o.bericht)}</p></div><p><b>${esc(vraag)}</b></p>${keuzes}${NL.antw==null?`<div class="voet">${nlLeesKnop()}</div>`:''}</div>${nlFeedback(o)}`;
  } else if(NL.stap===3){
    const o=NL_LATERAAL[NL.i]; let opdr;
    if(o.vorm==='volg'){
      const volgorde=nlHussel(o.stappen.length), af=NL.antw!=null;
      opdr=`<p><b>${esc(o.vraag)}</b></p><div style="display:grid;gap:10px;margin-top:10px">${volgorde.map(i=>{ const plek=NL.volg.indexOf(i);
        const kl=!af?(plek>=0?' kies':''):(plek===i?' goed':' fout');
        return `<button class="sabstap${kl}" ${plek>=0||af?'disabled':''} onclick="nlVolgTik(${i})"><b style="min-width:22px">${plek>=0?plek+1:''}</b>${esc(o.stappen[i])}</button>` }).join('')}</div>
        ${!af&&NL.volg.length?`<div class="voet"><button class="knop rand klein" onclick="nlVolgOpnieuw()">Opnieuw beginnen</button></div>`:''}
        ${af&&!NL.ok?`<p class="klein" style="margin-top:10px"><b>De goede volgorde:</b> ${o.stappen.map((s,k)=>(k+1)+'. '+esc(s)).join(' ')}</p>`:''}`;
    } else {
      opdr=`<div class="kaart" style="margin:10px 0"><p style="margin:0">${esc(o.bericht)}</p></div><p><b>${esc(o.vraag)}</b></p>${nlKeuzes(o.keuzes,o.goed,NL.antw)}`;
    }
    b=`<div class="kaart" id="nlKaart">${nlStapKop(3,'Lateraal lezen ('+(NL.i+1)+' van '+NL_LATERAAL.length+')')}${opdr}${NL.antw==null?`<div class="voet">${nlLeesKnop()}</div>`:''}</div>${nlFeedback(o)}`;
  } else {
    b=`<div class="kaart" id="nlKaart"><h2 style="margin-top:0">Klaar!</h2><p>Je had <b>${NL.goed} van de ${NL.tot}</b> goed.</p>
      <p>Onthoud de zes trucs: emotie, nepexpert, wij tegen zij, nepaccount, complot en uit verband.</p>
      <p>Twijfel je bij een bericht? Ga van de site af en zoek wat anderen erover zeggen.</p>
      ${nlOud()?`<p class="klein"><b>Waarom werkt dit?</b> Onderzoekers noemen dit inenten tegen nepnieuws. Wie trucs in het klein ziet, trapt er later minder in. Dat bleek uit onderzoek met het spel Bad News (Roozenbeek en Van der Linden, 2019). Lateraal lezen helpt ook. Wie de site verlaat en elders zoekt, oordeelt beter (Breakstone en anderen, 2021).</p>`:''}
      <p class="zacht klein">Je score is niet bewaard.</p>
      <div class="voet">${nlLeesKnop()}<button class="knop rand" onclick="nlStart()">Nog een keer</button><button class="knop vol" onclick="NL=null;go('home')">Naar het dashboard</button></div></div>`;
  }
  return kop+`<div class="wrap smal">${b}</div>${VOET()}`;
};
