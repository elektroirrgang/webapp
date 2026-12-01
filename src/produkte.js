/* ===== Produktdatenbank (1.62.0, Max 01.12.2026) =====
   „Das Ganze soll später eine Datenbank voller Produkte sein – in den Bereichen sieht man nur, was gerade passt.“
   Ein Eintrag je Produkt, zusammengeführt über Hersteller + Artikelnummer aus den bisherigen Katalogen:
   · Verteiler-Gerätekatalog (GK_INDEX): Bild und Maße          · KNX-Katalog (kxkAlle): Busstrom, Kanäle, TE
   · Firmen-Materialliste (matFirma): Sonepar-/EFG-/Gäfgen-Nr.   · Netzwerk-Katalog (EC_RKKAT): HE, Ports
   · Wallbox-Katalog (KAT_SEED): Leistung, Phasen, Schutz
   Jeder Bereich fragt mit pdAlle({bereich}) nur seinen Ausschnitt ab. Die Quellen bleiben, wo sie sind – die Datenbank liest sie. */
const PD_BER=[["verteiler","Verteiler"],["knx","KNX"],["wallbox","Wallbox"],["netzwerk","Netzwerk"],["material","Material"]];
const pdBerName=b=>(PD_BER.find(x=>x[0]===b)||[,b])[1];
const PD_H={"schneider electric":"Schneider","schneider":"Schneider","merlin gerin":"Schneider","busch-jaeger":"Busch-Jaeger","abb":"ABB","jung":"Jung","weidmuller":"Weidmüller","weidmüller":"Weidmüller","obo bettermann":"OBO","te connectivity":"TE Connectivity"};
const pdHName=h=>{ const t=String(h||"").trim(); return PD_H[t.toLowerCase()]||t; };
const pdKeyH=h=>pdHName(h).toLowerCase().replace(/[^a-z0-9äöü]/g,"");
const pdKeyNr=n=>String(n||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const PD_UML=[["Schuetze","Schütze"],["Ueberspannung","Überspannung"],["Geraete","Geräte"],["Gebaeude","Gebäude"],["Binaereingaenge","Binäreingänge"],["Stromstoss","Stromstoß"],["Zaehler","Zähler"],["Zubehoer","Zubehör"],["Distanzstuecke","Distanzstücke"],["Schalter und Trenner","Schalter und Trenner"],["Fuer","Für"],["fuer","für"],["Saeule","Säule"],["Stoer","Stör"],["Waerme","Wärme"],["Uhr ","Uhr "]];
const pdDe=t=>PD_UML.reduce((s,[x,y])=>s.split(x).join(y),String(t||""));
let PD=null, PD_T=0;
function pdBauen(){ const M=new Map(), byKey=new Map();
  const neu=(id,o)=>{ const p=Object.assign({id,h:"",nr:"",name:"",kat:"",ber:new Set(),q:{},nrn:[]},o); M.set(id,p); if(p.h&&p.nr) byKey.set(pdKeyH(p.h)+":"+pdKeyNr(p.nr),p); return p; };
  const finde=(h,nr)=>h&&nr?byKey.get(pdKeyH(h)+":"+pdKeyNr(nr))||null:null;
  /* 1. KNX-Katalog (mit den Änderungen der Firma) */
  if(typeof kxkAlle==="function") kxkAlle().forEach(e=>{ const p=neu("knx:"+e.id,{h:pdHName(e.h),nr:e.nr,name:e.name||e.nr,kat:e.kat,te:e.te||null,kan:e.kan||null,ma:typeof kxkMa==="function"?kxkMa(e):null,art:e.art});
    p.ber.add("knx"); if(e.art==="reg") p.ber.add("verteiler"); p.q.kxk=e.id; });
  /* 2. Verteiler-Gerätekatalog: Varianten mit Artikelnummer, sonst Serie + Breite (MDT/Merten-Bilder je Baureihe) */
  const serie=new Map();
  if(typeof GK_INDEX!=="undefined") GK_INDEX.forEach(a=>{ if(/^Intern/.test(a.category||"")) return; const h=pdHName(a.manufacturer), w=a.dimension&&a.dimension.width;
    const k=(pdKeyH(h)+":"+pdKeyNr(a.series||a.model)+":"+Math.round(w||0)); if(!serie.has(k)) serie.set(k,a);
    const da=finde(h,a.article)||(!a.article&&/\d/.test(a.model||"")?finde(h,a.model):null); if(da){ da.q.gk=da.q.gk||a.id; da.ber.add("verteiler"); if(!da.te&&w) da.te=Math.round(w/18*2)/2; return; }
    const kat=pdDe(String(a.category||"").split(" - ").pop()), knx=/^KNX/i.test(a.category||"")||/Gebaeudeautomation/.test(a.category||"")&&/^(MDT|Merten|ABB|Gira|Jung|Theben)/.test(h);
    const p=neu("gk:"+a.id,{h,nr:a.article||"",name:[a.model,pdGkFakten(a)].filter(Boolean).join(" "),kat,te:w?Math.round(w/18*2)/2:null,art:"reg"}); p.q.gk=a.id; p.ber.add("verteiler"); if(knx) p.ber.add("knx"); if(!a.article) p.serie=true; });
  /* KNX-Geräte ohne eigene Artikelnummer im Gerätekatalog: Bild der Baureihe mit passender Breite übernehmen, Baureihen-Eintrag ausblenden */
  M.forEach(p=>{ if(!p.q.kxk||p.q.gk||p.art!=="reg"||!p.te) return; const s=String(p.nr).split(/[-.]/)[0], a=serie.get(pdKeyH(p.h)+":"+pdKeyNr(s)+":"+Math.round(p.te*18));
    if(a){ p.q.gk=a.id; p.bildSerie=true; const g=M.get("gk:"+a.id); if(g&&g.serie) g.weg=true; } });
  /* 3. Firmen-Materialliste: Bestellnummern an vorhandene Produkte hängen, sonst eigenes Produkt im Bereich Material */
  const ML=typeof matFirma==="function"?matFirma().concat(typeof MAT_KAT_EXTRA!=="undefined"?MAT_KAT_EXTRA:[]):[];
  ML.forEach(m=>{ const nrn=[m.sonepar&&{bei:"Sonepar",nr:m.sonepar},...(m.weitere||[]).filter(w=>w&&w.nr&&w.bei!=="Kürzel")].filter(Boolean), t=typeof matTech==="function"?matTech(m):null;
    let p=finde(m.hersteller,m.herstellerNr);
    if(!p) p=neu("mat:"+m.id,{h:pdHName(m.hersteller),nr:m.herstellerNr||"",name:m.name,kat:m.gruppe||m.kategorie||"Material",te:t&&t.te||null,art:t?"reg":""});
    p.q.mat=p.q.mat||m.id; p.ber.add("material"); if(t) p.ber.add("verteiler"); if(m.firma) p.firma=true; nrn.forEach(n=>{ if(!p.nrn.some(x=>x.bei===n.bei)) p.nrn.push(n); }); if(m.einheit) p.einheit=m.einheit; });
  /* 4. Netzwerk-Katalog */
  if(typeof EC_RKKAT!=="undefined") EC_RKKAT.forEach(K=>{ const p=finde(K.hersteller,K.artnr)||neu("net:"+K.id,{h:pdHName(K.hersteller),nr:K.artnr||"",name:K.modell,kat:typeof ecKatArt==="function"?ecKatArt(K):K.typ});
    p.q.net=K.id; p.he=K.he; p.ports=K.ports||null; p.poe=!!K.poe; p.ber.add("netzwerk"); });
  /* 5. Wallbox-Katalog */
  if(typeof KAT_SEED!=="undefined") KAT_SEED.forEach(z=>{ const [h,mod,ver,art,kw,ph,lp,dc6,ansch,artnr,quelle,notiz,bild]=z, nr=String(artnr||"").split(/[ ,(]/)[0];
    const id="wb:"+pdKeyNr(h+mod+ver), p=finde(h,nr)||neu(id,{h:pdHName(h),nr,name:`${mod}${ver?" · "+ver:""}`,kat:art||"Wallbox"});
    Object.assign(p,{kw,phasen:ph,lp,dc6,anschluss:ansch,quelle,notiz,bildUrl:bild,nrAlle:artnr}); p.ber.add("wallbox"); p.q.wb=id; });
  const L=[...M.values()].filter(p=>!p.weg); L.forEach(p=>{ p.ber=[...p.ber]; p.such=[p.h,p.nr,p.name,p.kat,...p.nrn.map(n=>n.nr),p.nrAlle||""].join(" "); });
  L.sort((a,b)=>(!a.h)-(!b.h)||a.h.localeCompare(b.h,"de")||a.name.localeCompare(b.name,"de",{numeric:true}));   /* ohne Hersteller (Kleinmaterial) ans Ende */
  return L; }
function pdGkFakten(a){ const p=a.params||{}; return [p.curve&&p.amperage?`${p.curve}${p.amperage}`:p.amperage&&`${p.amperage} A`,p.poles&&`${p.poles}-polig`,p.residualCurrent&&`${p.residualCurrent} mA`,p.RCDtype&&`Typ ${p.RCDtype}`].filter(Boolean).join(" "); }
/* alle Produkte, optional nur ein Bereich; nach Änderungen im KNX-Katalog wird neu zusammengeführt */
function pdAlle(f){ f=f||{}; const st=typeof DB!=="undefined"&&DB.einstellungen?DB.einstellungen.size:0;
  if(!PD||PD_T!==st){ PD=pdBauen(); PD_T=st; } return f.bereich?PD.filter(p=>p.ber.includes(f.bereich)):PD; }
const pdVon=id=>pdAlle().find(p=>p.id===id)||null;
const pdVonKxk=kid=>pdAlle().find(p=>p.q.kxk===kid)||null;
/* ---- Bild: Gerätekatalog-Bild > Foto/Bild-Link > eigene Zeichnung ---- */
function pdBild(p,klein){ const gk=p.q.gk&&typeof GK_MAP!=="undefined"&&GK_MAP.get(p.q.gk), e=p.q.kxk&&typeof kxkVon==="function"?kxkVon(p.q.kxk):null;
  /* unten immer die eigene Zeichnung bzw. ein Platzhalter – lädt das Bild (Gerätekatalog im SharePoint, Foto, Bild-Link) nicht, bleibt sie sichtbar */
  const unten=e?(klein&&typeof kxkSymbolKlein==="function"?kxkSymbolKlein(e):kxkSymbol(e)):`<span class="pd-ph">${icon(p.ber.includes("wallbox")?"ev":p.ber.includes("material")&&!p.ber.includes("verteiler")?"kxListe":"kxkKat")}</span>`;
  /* Gerätekatalog-Bilder liegen im SharePoint: der erste Abruf scheitert, dann holt bilder-sp.js das Bild und setzt es ein – darum hier NICHT bei Fehler entfernen (1.62.1) */
  const img=(src,cls,rp)=>`<img class="pd-img${cls?" "+cls:""}" loading="lazy" src="${esc(src)}" alt=""${rp?' referrerpolicy="no-referrer" onerror="this.remove()"':""} onload="this.classList.add('da')">`;
  if(p.q.net&&typeof ecRkKat==="function"&&typeof ecKatBildHtml==="function"){ const K=ecRkKat(p.q.net); if(K) return `<span class="pd-net">${ecKatBildHtml(K)}</span>`; }
  if(gk&&typeof gkURL==="function") return unten+img(gkURL(gk));
  if(p.bildUrl) return unten+img(typeof bildLokal==="function"?bildLokal(p.bildUrl):p.bildUrl,"foto",true);
  return unten; }
const pdFakten=p=>[p.te&&`${String(p.te).replace(".",",")} TE`,p.kan&&`${p.kan} Kanäle`,p.ma!=null&&`${String(p.ma).replace(".",",")} mA`,p.kw&&`${p.kw} kW`,p.phasen&&`${p.phasen}-phasig`,p.he&&`${p.he} HE`,p.ports&&`${p.ports} Ports`].filter(Boolean).slice(0,3).join(" · ");
/* ---- Seite „Produktdatenbank“ (Bibliothek): Suche + Filter, Kacheln, Steckbrief ---- */
FDEF.pd={std:{sort:"h",ber:"alle",h:"alle",kat:"alle"},sort:[["h","Nach Hersteller"],["kat","Nach Kategorie"],["nr","Artikelnummer A–Z"]],
  gruppen:[{k:"ber",t:"Bereich",opts:[["alle","Alle"],...PD_BER]},
    {k:"h",t:"Hersteller",get opts(){ const b=fW("pd","ber"), Z=new Map(); pdAlle(b!=="alle"?{bereich:b}:null).forEach(p=>{ if(p.h) Z.set(p.h,(Z.get(p.h)||0)+1); }); return [["alle","Alle"],...[...Z].sort((a,b)=>b[1]-a[1]).slice(0,24).map(([h])=>[h,h])]; }},
    {k:"kat",t:"Kategorie",get opts(){ const b=fW("pd","ber"), h=fW("pd","h"), Z=new Map(); pdAlle(b!=="alle"?{bereich:b}:null).filter(p=>h==="alle"||p.h===h).forEach(p=>{ if(p.kat) Z.set(p.kat,(Z.get(p.kat)||0)+1); }); return [["alle","Alle"],...[...Z].sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k])=>[k,k])]; }}],
  liste:()=>pdListe()};
if(typeof SU_LISTE!=="undefined") SU_LISTE.produkte=()=>pdListe();
let PD_LIMIT=90;
function pdGefiltert(){ const q=String(query||"").trim(), b=fW("pd","ber"), h=fW("pd","h"), k=fW("pd","kat");
  return pdAlle(b!=="alle"?{bereich:b}:null).filter(p=>(h==="alle"||p.h===h)&&(k==="alle"||p.kat===k)&&(!q||suPasst(q,p.such))); }
function pdKachel(p){ return `<button class="ktile" data-act="pdAuf" data-id="${esc(p.id)}"><span class="ktile-bild pd-bild">${pdBild(p)}</span>
  <span class="ktile-t"><b>${esc(p.name)}</b><span>${esc(pdFakten(p)||p.kat||"")}</span><small>${esc([p.h,p.nr].filter(Boolean).join(" · ")||pdBerName(p.ber[0]))}</small></span></button>`; }
function pdListe(){ const L=pdGefiltert(), so=fW("pd","sort"), info=fInfo("pd",L.length,"Produkt","Produkte");
  if(!L.length) return `${info}<p class="meta" style="text-align:center;margin-top:24px">${query?`Nichts gefunden für „${esc(query)}“.`:"Keine Produkte für diesen Filter."}</p>`;
  const S=(so==="nr"?L.slice().sort((a,b)=>String(a.nr).localeCompare(String(b.nr),"de",{numeric:true})):so==="kat"?L.slice().sort((a,b)=>String(a.kat).localeCompare(String(b.kat),"de")||a.h.localeCompare(b.h,"de")):L).slice(0,PD_LIMIT);
  const grp=new Map(); S.forEach(p=>{ const k=so==="nr"?"":so==="kat"?p.kat||"Ohne Kategorie":p.h||"Ohne Hersteller"; if(!grp.has(k)) grp.set(k,[]); grp.get(k).push(p); });
  return info+[...grp].map(([k,G])=>`${k?`<div class="sec-lbl">${esc(k)}</div>`:""}<div class="katgrid">${G.map(pdKachel).join("")}</div>`).join("")
    +(L.length>S.length?`<div class="pd-mehr"><button type="button" class="btn-tonal" data-act="pdMehr">Weitere ${Math.min(90,L.length-S.length)} von ${L.length-S.length} anzeigen</button></div>`:""); }
function produkteView(){ return `<div class="narrow">${searchBar("Hersteller, Bezeichnung, Artikel- oder Sonepar-Nr.",fKnopf("pd"))}<div id="res">${pdListe()}</div></div>`; }
function produktView(p){ const z=(l,v)=>v!=null&&v!==""&&v!==false?`<div class="iz"><span>${esc(l)}</span><b>${esc(String(v))}</b></div>`:"", e=p.q.kxk&&typeof kxkVon==="function"?kxkVon(p.q.kxk):null, gk=p.q.gk&&typeof GK_MAP!=="undefined"?GK_MAP.get(p.q.gk):null;
  const stb=[z("Hersteller",p.h),z("Artikelnummer",p.nrAlle||p.nr),z("Kategorie",p.kat),z("Bereiche",p.ber.map(pdBerName).join(", ")),z("Breite",p.te?`${String(p.te).replace(".",",")} TE (${String(Math.round(p.te*18)).replace(".",",")} mm)`:""),
    z(e&&(e.kat==="Binäreingang"||e.kat==="Tasterschnittstelle")?"Eingänge":"Kanäle",p.kan),z("Busstrom",e&&typeof kxkBusKurz==="function"?kxkBusKurz(e):""),z("Leistung",p.kw?`${p.kw} kW`:""),z("Phasen",p.phasen),z("Ladepunkte",p.lp),z("DC-6-mA-Erkennung",p.dc6),z("Anschluss",p.anschluss),
    z("Höhe",p.he?`${p.he} HE`:""),z("Ports",p.ports),z("PoE",p.poe?"ja":""),z("Einheit",p.einheit&&p.einheit!=="Stück"?p.einheit:""),...p.nrn.map(n=>z(`Nr. ${n.bei}`,n.nr))].join("");
  const Q=[p.q.kxk&&"KNX-Katalog",gk&&(p.bildSerie?"Gerätekatalog (Bild der Baureihe)":"Gerätekatalog"),p.q.mat&&(p.firma?"Firmen-Materialliste":"Materialliste"),p.q.net&&"Netzwerk-Katalog",p.q.wb&&"Wallbox-Katalog"].filter(Boolean);
  const links=[p.q.kxk&&`<button type="button" class="btn-tonal" data-act="kxkAuf" data-id="${esc(p.q.kxk)}">${icon("kxkKat")}<span>Im KNX-Katalog</span></button>`,p.q.net&&`<button type="button" class="btn-tonal" data-act="ecKatAuf" data-id="${esc(p.q.net)}">${icon("ecNetz")}<span>Im Netzwerk-Katalog</span></button>`].filter(Boolean).join("");
  return `<div class="narrow"><div class="sec-row"><div class="sec-lbl">Steckbrief</div></div>
    <div class="infok kat-kopf"><div class="kat-bild"><span class="pd-gross">${pdBild(p)}</span></div><div class="kat-daten">${stb}<div class="by">Aus: ${esc(Q.join(", "))}${p.quelle?` · <a href="${esc(String(p.quelle).replace(/^.*?(https?:\/\/\S+).*$/,"$1"))}" target="_blank" rel="noopener">Datenblatt</a>`:""}</div></div></div>
    ${e&&e.info||p.notiz?`<section class="card kxk-st">${e&&e.info?`<p>${esc(e.info)}</p>`:""}${p.notiz?`<p>${esc(p.notiz)}</p>`:""}</section>`:""}
    ${links?`<div class="pd-links">${links}</div>`:""}</div>`; }
/* Einstieg in der Bibliothek (nur in der App, die die Kataloge kennt) */
function produkteEinstieg(){ const n=pdAlle().length; return `<section class="card pd-ein">${ecListe([ecLi({lead:icon("kxkKat"),kopf:"Produktdatenbank",text:esc(`${n.toLocaleString("de-DE")} Produkte – Verteiler, KNX, Wallboxen, Netzwerk und Material`),act:"pdSeite"})])}</section>`; }
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act^="pd"]'); if(!b) return; const a=b.dataset.act; if(!/^pd[A-Z]/.test(a)) return; ev.stopPropagation(); ev.preventDefault();
  if(a==="pdSeite"){ PD_LIMIT=90; go({v:"produkte"}); scrollTo(0,0); return; }
  if(a==="pdAuf"){ go({v:"produkt",id:b.dataset.id,...(nav.v==="produkte"?{}:{von:{...nav}})}); scrollTo(0,0); return; }
  if(a==="pdMehr"){ PD_LIMIT+=90; const r=document.getElementById("res"); if(r) r.innerHTML=pdListe(); return; } },true);
