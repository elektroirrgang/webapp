/* ===== Produktdatenbank (1.63.0, Max 01.12.2026): ein Eintrag = ein Bauteil, systemübergreifend =====
   Grunddaten: produkte/daten.json (tools/produkte.cjs führt die Eingaben zusammen). E-Check hat sie eingebaut,
   die übrigen Apps nur ihren Ausschnitt (EVSE: Wallboxen, Baustelle: Material) und holen den Rest, wenn die Seite aufgeht.
   Firmen-Änderungen und eigene Bauteile: Datensätze „pd-…“ in den gemeinsamen Einstellungen (alle Apps teilen sie).
   Ändern dürfen Admin und Entwickler. Die Bereiche lesen nur ihren Teil: Verteiler, KNX, Wallbox, Netzwerk, Material. */
const PD_INLINE=/*PD_DATEN*/null;
let PD_ROH=PD_INLINE&&PD_INLINE.produkte||[], PD_VOLL=!!(PD_INLINE&&PD_INLINE.voll), PD_LAEDT=null, PD_V=0;
const PD_BER=[["verteiler","Verteiler"],["knx","KNX"],["wallbox","Wallbox"],["netzwerk","Netzwerk"],["material","Material"]];
const pdBerName=b=>(PD_BER.find(x=>x[0]===b)||[,b])[1];
const pdKeyNr=n=>String(n||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const PD_H={"schneider electric":"Schneider"}; const pdHName=h=>PD_H[String(h||"").toLowerCase()]||String(h||"");
/* ganze Datenbank nachladen (Apps ohne eingebaute Grunddaten); offline aus dem Zwischenspeicher */
function pdLaden(){ if(PD_VOLL) return Promise.resolve(); if(PD_LAEDT) return PD_LAEDT;
  const url="../produkte/daten.json?v="+encodeURIComponent((PD_INLINE&&PD_INLINE.stand)||"");
  const fertig=d=>{ if(d&&Array.isArray(d.produkte)){ PD_ROH=d.produkte; PD_VOLL=true; PD_V++; if(["produkte","produkt"].includes(nav.v)) render(); } };
  PD_LAEDT=fetch(url).then(r=>{ if(!r.ok) throw 0; const k=r.clone(); if(typeof caches!=="undefined") caches.open("irrgang-produkte").then(c=>c.put("daten",k)).catch(()=>{}); return r.json(); }).then(fertig)
    .catch(()=>typeof caches!=="undefined"?caches.open("irrgang-produkte").then(c=>c.match("daten")).then(r=>r?r.json().then(fertig):null):null).catch(()=>{}).finally(()=>{ if(!PD_VOLL) PD_LAEDT=null; });
  return PD_LAEDT; }
/* ---- Firmen-Änderungen ---- */
const pdRecId=id=>"pd-"+String(id).replace(/[^A-Za-z0-9]+/g,"_").slice(0,80)+"-"+[...String(id)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7).toString(36);
const pdSaetze=()=>typeof DB!=="undefined"&&DB.einstellungen?[...DB.einstellungen.values()].filter(r=>r&&r.pd&&!r.deleted):[];
/* KNX-Katalog-Änderungen in alter Form (bis 1.63: „kxk-…“, {gid,d,aus}) – gelten weiter, bis das Bauteil neu gespeichert wird */
const pdKxkAlt=()=>typeof DB!=="undefined"&&DB.einstellungen?[...DB.einstellungen.values()].filter(r=>r&&r.kxk&&r.gid&&!r.deleted):[];
function pdVersion(){ let s=PD_V*1e6; pdSaetze().forEach(r=>{ s+=1+(r.at||0)%997; }); pdKxkAlt().forEach(r=>{ s+=3+(r.updated||0)%991; }); return s; }
/* Darf ändern: Admin und Entwickler alles; Material (nur Bereich Material) alle (Max 01.12.2026) */
const pdNurMaterial=p=>!!p&&(p.ber||[]).length>0&&(p.ber||[]).every(b=>b==="material");
const pdDarfP=p=>pdDarf()||pdNurMaterial(p);
/* Grundangaben eines selbst angelegten KNX-Geräts (aus dem KNX-Katalog) */
const pdKnxNeuP=(gid,d)=>({h:d.h||"",nr:d.nr||"",name:d.name||d.nr||"",kat:d.kat||"Sonstiges",art:d.art||"reg",ber:["knx",...((d.art||"reg")==="reg"?["verteiler"]:[])],...(d.te?{te:d.te}:{}),...(d.kan?{kan:d.kan}:{}),...(d.bus&&d.bus.ma!=null&&d.bus.ma!==""?{ma:+d.bus.ma}:{}),knx:{...d,id:gid}});
const pdDarf=()=>{ try{ const R=typeof meineRollen==="function"?meineRollen():[]; return R.includes("Admin")||R.includes("Entwickler"); }catch(e){ return false; } };
let PD=null, PD_SIG=-1;
/* Datensatz je Bauteil „pd-…“: d = Änderungen der Grundangaben, dk = KNX-Datenblatt (KNX-Katalog), dm = Materialliste (Baustelle),
   aus = ausgeblendet, neu + p = selbst angelegtes Bauteil, matAlt = übernommener alter Material-Datensatz */
function pdBauen(){ const R=pdSaetze(), M=new Map(), byId=new Map(R.map(r=>[r.pid,r])), knxId=new Map();
  PD_ROH.forEach(b=>{ M.set(b.id,b); if(b.knx) knxId.set(b.knx.id,b.id); });
  pdKxkAlt().forEach(a=>{ const pid=knxId.get(a.gid)||a.gid; if(byId.has(pid)) return;
    if(knxId.has(a.gid)) byId.set(pid,{pid,...(a.aus?{aus:true}:a.d?{dk:a.d}:{}),by:a.updatedBy,at:a.updated,alt:true});
    else if(!a.aus&&a.d) byId.set(pid,{pid,neu:true,p:pdKnxNeuP(a.gid,a.d),by:a.updatedBy,at:a.updated,alt:true}); });
  [...byId.values()].filter(r=>r.neu&&r.p).forEach(r=>{ const p={...r.p,id:r.pid,eigenNeu:true};
    if(p.knx) p.knx={...p.knx,id:p.knx.id||r.pid,h:p.h,nr:p.nr,name:p.name,...(p.te?{te:p.te}:{}),...(p.kan?{kan:p.kan}:{})};
    M.set(r.pid,p); });
  const L=[...M.values()].map(b=>{ const r=byId.get(b.id); if(!r) return b; const p={...b}, d=r.neu?{}:r.d||{}, dk=r.dk, dm=r.dm;
    Object.keys(d).forEach(k=>{ if(d[k]!=null&&d[k]!=="") p[k]=d[k]; }); if(r.aus) p.aus=true; p.eigen=r.neu?{}:d;
    if(r.neu||Object.keys(d).length||dk||(dm&&Object.keys(dm).length)||r.aus) p.geaendert={by:r.by,at:r.at};
    /* Änderungen auch in die Bereichsdaten übernehmen, damit KNX, Netzwerk usw. dasselbe zeigen */
    if(p.knx&&!r.neu){ p.knx={...p.knx,...(d.name?{name:d.name}:{}),...(d.te?{te:d.te}:{}),...(d.kan?{kan:d.kan}:{}),...(d.ma!=null&&d.ma!==""?{bus:{ma:+d.ma}}:{})}; }
    /* KNX-Katalog: Abweichungen vom Datenblatt („“ = Angabe entfernt) */
    if(p.knx&&dk){ const k={...p.knx}; Object.keys(dk).forEach(x=>{ if(dk[x]===""||dk[x]==null) delete k[x]; else k[x]=dk[x]; }); p.knx=k; p.knxGeaendert=true;
      ["h","nr","name","te","kan","kat"].forEach(x=>{ if(dk[x]) p[x]=dk[x]; }); if(dk.bus&&dk.bus.ma!=null&&dk.bus.ma!=="") p.ma=+dk.bus.ma; }
    /* Materialliste der Baustelle: eigene Angaben (Name in der Liste, Einheit, Nummern …) */
    if(dm&&Object.keys(dm).length){ const m0=p.mat||{id:p.id}; p.mat={...m0,...dm}; if(dm.name&&m0.name&&dm.name!==m0.name) p.mat.listeName=m0.name; p.dmName=!!dm.name; p.matGeaendert=true;
      if(!(p.ber||[]).includes("material")) p.ber=[...(p.ber||[]),"material"]; }
    if(p.net&&d.name) p.net={...p.net,modell:d.name};
    if(p.wb&&d.kw) p.wb={...p.wb,leistung:d.kw};
    return p; });
  L.forEach(p=>{ p.such=[p.h,p.nr,p.name,p.kat,...(p.nrn||[]).map(n=>n.nr),p.notiz||""].join(" "); });
  return L; }
function pdAlle(f){ f=f||{}; const v=pdVersion(); if(!PD||PD_SIG!==v){ PD=pdBauen(); PD_SIG=v; pdBereicheFuellen(); }
  return PD.filter(p=>(f.mitAus||!p.aus)&&(!f.bereich||(p.ber||[]).includes(f.bereich))); }
const pdVon=id=>{ pdAlle(); return PD.find(p=>p.id===id)||null; };
const pdVonKxk=kid=>{ pdAlle(); return PD.find(p=>p.knx&&p.knx.id===kid)||null; };
/* ---- Bereiche lesen aus der Datenbank (statt eigener Listen) ---- */
function pdBereicheFuellen(){
  try{ if(typeof EC_RKKAT!=="undefined") EC_RKKAT=PD.filter(p=>p.net&&!p.aus).map(p=>p.net); }catch(e){} }
/* KNX-Katalog: Datenblatt-Angaben der KNX-Bauteile; selbst angelegte KNX-Bauteile bekommen die Grundangaben */
let PD_KNX=null, PD_KNX_V=-1;
function pdKnxStamm(){ const v=pdVersion(); if(PD_KNX&&PD_KNX_V===v) return PD_KNX;
  const KAT=typeof KXK_KAT!=="undefined"?KXK_KAT:[];
  PD_KNX=pdAlle({mitAus:true}).filter(p=>p.knx||(p.eigenNeu&&(p.ber||[]).includes("knx"))).map(p=>{
    const e=p.knx||{id:p.id,h:p.h,nr:p.nr||"",name:p.name,kat:KAT.includes(p.kat)?p.kat:"Sonstiges",art:p.te?"reg":"ext",...(p.te?{te:p.te}:{mont:"UP"}),...(p.kan?{kan:p.kan}:{}),...(p.ma!=null&&p.ma!==""?{bus:{ma:+p.ma,hand:1}}:{}),...(p.notiz?{info:p.notiz}:{})};
    return {...e,produktId:p.id,stamm:!p.eigenNeu,eigen:!!p.eigenNeu,geaendert:!p.eigenNeu&&!!p.knxGeaendert,...(p.aus?{pdAus:true,aus:true}:{})}; });
  PD_KNX_V=v; return PD_KNX; }
/* Datenblatt-Stand eines KNX-Geräts (ohne Änderungen der Firma) – für „nur Abweichungen speichern“ */
const pdKnxBasis=kid=>{ const b=PD_ROH.find(x=>x.knx&&x.knx.id===kid); return b?b.knx:null; };
/* Gerätekatalog-Bild ↔ Bauteil (Verteilerplan, Legende, Bestücken): über die Bild-Kennung, sonst über die Artikelnummer.
   Ein ausgeblendetes Bauteil verschwindet damit auch aus allen Katalog-Fenstern. */
let PD_GK=null, PD_GK_V=-1;
function pdZuGk(a){ if(!a) return null; const v=pdVersion();
  if(!PD_GK||PD_GK_V!==v){ PD_GK={id:new Map(),nr:new Map()}; pdAlle({mitAus:true}).forEach(p=>{ if(p.gk&&!p.gkSerie) PD_GK.id.set(p.gk,p); if(p.nr&&!PD_GK.nr.has(pdKeyNr(p.nr))) PD_GK.nr.set(pdKeyNr(p.nr),p); }); PD_GK_V=v; }
  return PD_GK.id.get(a.id)||(a.article?PD_GK.nr.get(pdKeyNr(a.article)):null)||null; }
const pdGkSichtbar=a=>{ const p=pdZuGk(a); return !p||!p.aus; };
/* Wallboxen im Zeilenformat der EVSE-App (katSeed) – mit Bauteil-Kennung */
const pdWallboxZeilen=()=>pdAlle({bereich:"wallbox"}).filter(p=>p.wb).map(p=>{ const o=p.wb; return [o.hersteller,o.modell,o.version,o.art,o.leistung,o.phasen,o.lps,o.dc6,o.anschluss,o.artnr,o.quelle,o.notiz,p.bild||o.bildUrl,p.id]; });
/* ---- Darstellung ---- */
function pdBild(p,klein){ const e=p.knx&&typeof kxkSymbol==="function"?p.knx:null, B=p.ber||[];
  const unten=e?(klein&&typeof kxkSymbolKlein==="function"?kxkSymbolKlein(e):kxkSymbol(e)):`<span class="pd-ph">${icon(B.includes("wallbox")?"ev":B.includes("material")&&!B.includes("verteiler")?"pdKiste":"pdBauteil")}</span>`;
  /* Gerätekatalog-Bilder liegen im SharePoint: der erste Abruf scheitert, bilder-sp.js holt sie dann – darum nicht beim Fehler entfernen */
  const img=(src,cls,fremd)=>`<img class="pd-img${cls?" "+cls:""}" loading="lazy" src="${esc(src)}" alt=""${fremd?' referrerpolicy="no-referrer" onerror="this.remove()"':""} onload="this.classList.add('da')">`;
  if(p.net&&typeof ecKatBildHtml==="function") return `<span class="pd-net">${ecKatBildHtml(p.net)}</span>`;
  if(p.bild&&p.eigen&&p.eigen.bild) return unten+img(p.bild,"foto",true);
  if(p.gkDatei){ const u=new URL("../bilder/katalog/"+p.gkDatei,location.href).href; return unten+img(typeof bspSrc==="function"?bspSrc(u):u); }
  if(p.bild) return unten+img(typeof bildLokal==="function"?bildLokal(p.bild):p.bild,"foto",true);
  return unten; }
const pdZ=n=>String(n).replace(".",",");
const pdFakten=p=>[p.te&&`${pdZ(p.te)} TE`,p.kan&&`${p.kan} Kanäle`,p.ma!=null&&`${pdZ(p.ma)} mA`,p.kw&&`${p.kw} kW`,p.phasen&&`${p.phasen}-phasig`,p.he&&`${p.he} HE`,p.ports&&`${p.ports} Ports`].filter(Boolean).slice(0,3).join(" · ");
Object.assign(IC,{pdBauteil:IC.pdBauteil||"M4 4h16v16H4V4zm2 2v12h12V6H6zm2 2h3v8H8V8zm5 0h3v8h-3V8z",pdKiste:IC.pdKiste||"M20 7l-8-4-8 4v10l8 4 8-4V7zm-8-1.8L17.6 8 12 10.8 6.4 8 12 5.2zM6 9.6l5 2.5v6.3l-5-2.5V9.6zm7 8.8v-6.3l5-2.5v6.3l-5 2.5z"});
/* ---- Seite „Produkte“ (Bibliothek): Suche + Filter, Kacheln, Steckbrief ---- */
let PD_LIMIT=90;
function pdFdef(){ if(FDEF.pd) return; FDEF.pd={std:{sort:"h",ber:"alle",h:"alle",kat:"alle",st:"an"},sort:[["h","Nach Hersteller"],["kat","Nach Kategorie"],["nr","Artikelnummer A–Z"]],
  gruppen:[{k:"ber",t:"Bereich",opts:[["alle","Alle"],...PD_BER]},
    {k:"h",t:"Hersteller",get opts(){ const b=fW("pd","ber"), Z=new Map(); pdAlle(b!=="alle"?{bereich:b}:null).forEach(p=>{ if(p.h) Z.set(p.h,(Z.get(p.h)||0)+1); }); return [["alle","Alle"],...[...Z].sort((a,b)=>b[1]-a[1]).slice(0,24).map(([h])=>[h,h])]; }},
    {k:"kat",t:"Kategorie",get opts(){ const b=fW("pd","ber"), h=fW("pd","h"), Z=new Map(); pdAlle(b!=="alle"?{bereich:b}:null).filter(p=>h==="alle"||p.h===h).forEach(p=>{ if(p.kat) Z.set(p.kat,(Z.get(p.kat)||0)+1); }); return [["alle","Alle"],...[...Z].sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k])=>[k,k])]; }},
    {k:"st",t:"Anzeigen",opts:[["an","Alle sichtbaren"],["eigen","Von uns geändert oder angelegt"],["aus","Ausgeblendete"]]}],
  liste:()=>pdListe()};
  if(typeof SU_LISTE!=="undefined") SU_LISTE.produkte=()=>pdListe(); }
function pdGefiltert(){ pdFdef(); const q=String(query||"").trim(), b=fW("pd","ber"), h=fW("pd","h"), k=fW("pd","kat"), st=fW("pd","st");
  return pdAlle({bereich:b!=="alle"?b:null,mitAus:st==="aus"}).filter(p=>(st!=="aus"||p.aus)&&(st!=="eigen"||p.geaendert||p.eigenNeu)&&(h==="alle"||p.h===h)&&(k==="alle"||p.kat===k)&&(!q||suPasst(q,p.such))); }
function pdKachel(p){ return `<button class="ktile${p.aus?" pd-aus":""}" data-act="pdAuf" data-id="${esc(p.id)}"><span class="ktile-bild pd-bild">${pdBild(p)}</span>
  <span class="ktile-t"><b>${esc(p.name)}</b><span>${esc(pdFakten(p)||p.kat||"")}</span><small>${esc([p.h,p.nr].filter(Boolean).join(" · ")||pdBerName((p.ber||[])[0]))}</small></span></button>`; }
function pdListe(){ pdFdef(); if(!PD_VOLL) pdLaden();
  const L=pdGefiltert(), so=fW("pd","sort"), info=fInfo("pd",L.length,"Bauteil","Bauteile");
  if(!L.length) return `${info}<p class="meta" style="text-align:center;margin-top:24px">${!PD_VOLL?"Die Produktdatenbank wird geladen …":query?`Nichts gefunden für „${esc(query)}“.`:"Keine Bauteile für diesen Filter."}</p>`;
  const S=(so==="nr"?L.slice().sort((a,b)=>String(a.nr||"").localeCompare(String(b.nr||""),"de",{numeric:true})):so==="kat"?L.slice().sort((a,b)=>String(a.kat||"").localeCompare(String(b.kat||""),"de")||String(a.h||"").localeCompare(String(b.h||""),"de")):L).slice(0,PD_LIMIT);
  const grp=new Map(); S.forEach(p=>{ const k=so==="nr"?"":so==="kat"?p.kat||"Ohne Kategorie":p.h||"Ohne Hersteller"; if(!grp.has(k)) grp.set(k,[]); grp.get(k).push(p); });
  return info+(!PD_VOLL?`<p class="meta">Noch nicht alle Bauteile geladen …</p>`:"")+[...grp].map(([k,G])=>`${k?`<div class="sec-lbl">${esc(k)}</div>`:""}<div class="katgrid">${G.map(pdKachel).join("")}</div>`).join("")
    +(L.length>S.length?`<div class="pd-mehr"><button type="button" class="btn-tonal" data-act="pdMehr">Weitere ${Math.min(90,L.length-S.length)} von ${L.length-S.length} anzeigen</button></div>`:""); }
function produkteView(){ pdFdef(); if(!PD_VOLL) pdLaden(); return `<div class="narrow">${searchBar("Hersteller, Bezeichnung, Artikel- oder Sonepar-Nr.",fKnopf("pd"))}<div id="res">${pdListe()}</div></div>`; }
const pdFab=()=>["pdNeu",pdDarf()?"Bauteil":"Material","add"];   /* Material dürfen alle anlegen */
function produktView(p){ const z=(l,v)=>v!=null&&v!==""&&v!==false?`<div class="iz"><span>${esc(l)}</span><b>${esc(String(v))}</b></div>`:"", e=p.knx, w=p.wb, kx=e&&typeof kxkBusKurz==="function";
  const stb=[z("Hersteller",p.h),z("Artikelnummer",w&&w.artnr||p.nr),z("Kategorie",p.kat),z("Bereiche",(p.ber||[]).map(pdBerName).join(", ")),z("Breite",p.te?`${pdZ(p.te)} TE (${pdZ(Math.round(p.te*18))} mm)`:""),
    z(e&&(e.kat==="Binäreingang"||e.kat==="Tasterschnittstelle")?"Eingänge":"Kanäle",p.kan),z("Busstrom",kx?kxkBusKurz(e):p.ma!=null?`${pdZ(p.ma)} mA`:""),z("Leistung",p.kw?`${p.kw} kW`:""),z("Phasen",p.phasen),z("Ladepunkte",w&&w.lps),z("DC-6-mA-Erkennung",w&&w.dc6),z("Anschluss",w&&w.anschluss),
    z("Höhe",p.he?`${p.he} HE`:""),z("Ports",p.ports),z("PoE",p.poe?"ja":""),z("Einheit",p.einheit),...(p.nrn||[]).map(n=>z(`Nr. ${n.bei}`,n.nr))].join("");
  const Q=[e&&"KNX-Katalog",p.gk&&(p.gkSerie?"Gerätekatalog (Bild der Baureihe)":"Gerätekatalog"),p.mat&&(p.mat.firma?"Firmen-Materialliste":"Materialliste"),p.net&&"Netzwerk-Katalog",w&&"Wallbox-Katalog",p.eigenNeu&&"von uns angelegt"].filter(Boolean);
  const wer=p.geaendert?`Geändert${p.geaendert.by&&p.geaendert.by.name?` von ${p.geaendert.by.name}`:""}${p.geaendert.at?` am ${new Date(p.geaendert.at).toLocaleDateString("de-DE")}`:""}.`:"";
  const quelle=w&&w.quelle?String(w.quelle).replace(/^.*?(https?:\/\/\S+).*$/,"$1"):e&&e.q||"";
  const notiz=[e&&e.info,w&&w.notiz,p.notiz].filter(Boolean);
  const links=[e&&typeof kxkVon==="function"&&`<button type="button" class="btn-tonal" data-act="kxkAuf" data-id="${esc(e.id)}">${icon("kxkKat")}<span>Im KNX-Katalog</span></button>`,
    p.net&&typeof ecRkKat==="function"&&`<button type="button" class="btn-tonal" data-act="ecKatAuf" data-id="${esc(p.net.id)}">${icon("ecNetz")}<span>Im Netzwerk-Katalog</span></button>`].filter(Boolean).join("");
  return `<div class="narrow"><div class="sec-row"><div class="sec-lbl">Steckbrief</div>${pdDarfP(p)?`<button type="button" class="btn-text" data-act="pdBearb" data-id="${esc(p.id)}">Bearbeiten</button>`:""}</div>
    ${p.aus?`<p class="pd-hinweis">${icon("info")}<span>Ausgeblendet – erscheint in keinem Bereich der Apps.</span></p>`:""}
    <div class="infok kat-kopf"><div class="kat-bild"><span class="pd-gross">${pdBild(p)}</span></div><div class="kat-daten">${stb}<div class="by">Aus: ${esc(Q.join(", "))}${quelle?` · <a href="${esc(quelle)}" target="_blank" rel="noopener">Datenblatt</a>`:""}${wer?` · ${esc(wer)}`:""}</div></div></div>
    ${notiz.length?`<section class="card pd-text">${notiz.map(t=>`<p>${esc(t)}</p>`).join("")}</section>`:""}
    ${links?`<div class="pd-links">${links}</div>`:""}${pdFundHtml(p)}</div>`; }
/* ---- Wo verbaut (1.64.0): jede App meldet ihre Fundstellen an (Verteiler, KNX, Netzwerk, Prüfungen, Baustellen) ----
   PD_FUND.push(p => {titel, ic, n, zeilen:[html]} | null) – n = Anzahl verbauter Teile */
const PD_FUND=[];
const pdFundZeile=(ic,kopf,text,act,attr)=>`<div class="li" role="button" tabindex="0" data-act="${esc(act)}" ${attr||""}><span class="av">${icon(ic)}</span><span class="lt"><span class="h">${esc(kopf)}</span><span class="s">${esc(text)}</span></span>${icon("chev")}</div>`;
function pdFundstellen(p){ const G=[]; PD_FUND.forEach(f=>{ try{ const g=f(p); if(g&&g.zeilen&&g.zeilen.length) G.push(g); }catch(e){ console.warn("Fundstellen",e); } }); return G; }
function pdFundHtml(p){ const G=pdFundstellen(p), n=G.reduce((s,g)=>s+(g.n||g.zeilen.length),0);
  if(!G.length) return `<div class="sec-lbl">Wo verbaut</div><p class="meta pd-nirgends">${PD_FUND.length?"In dieser App noch nirgends verbaut.":"In dieser App wird nichts verbaut."}</p>`;
  return `<div class="sec-lbl">Wo verbaut · ${n}×</div>${G.map(g=>`<div class="pd-fg"><div class="pd-fk">${icon(g.ic)}<span>${esc(g.titel)}</span><small>${g.n||g.zeilen.length}×</small></div>${listOf(g.zeilen.slice(0,40))}${g.zeilen.length>40?`<p class="meta">… und ${g.zeilen.length-40} weitere</p>`:""}</div>`).join("")}`; }
/* ---- Bearbeiten (Admin und Entwickler) ---- */
let PD_ED=null;
function pdBearbDlg(id){ const p=id?pdAlle({mitAus:true}).find(x=>x.id===id):null, voll=pdDarf();
  if(p&&!pdDarfP(p)){ toast("Dieses Bauteil ändern Admin und Entwickler – Material dürfen alle"); return; }
  PD_ED={id:p?p.id:null,ber:voll?[...((p&&p.ber)||[])]:["material"]}; const v=k=>p&&p[k]!=null?String(p[k]).replace(/^(\d+)\.(\d+)$/,"$1,$2"):"", nr=b=>{ const n=p&&(p.nrn||[]).find(x=>x.bei===b); return n?n.nr:""; };
  dialog(p?"Bauteil bearbeiten":"Neues Bauteil",`<div class="fg1 pd-ed">
    <div class="pd-2">${tf("pdH","Hersteller",v("h"),{form:true,ph:"z. B. Hager"})}${tf("pdNr","Artikelnummer",v("nr"),{form:true,ph:"z. B. MBN116"})}</div>
    ${tf("pdName","Bezeichnung",v("name"),{form:true,ph:"z. B. LS-Schalter B16 1-polig"})}${tf("pdKat","Kategorie",v("kat"),{form:true,ph:"z. B. Leitungsschutzschalter"})}
    <div class="lbl">Bereiche – wo das Bauteil erscheint</div><div class="kxk-f pd-ber">${PD_BER.filter(([b])=>voll||b==="material").map(([b,t])=>`<button type="button" class="kxk-c chip" data-act="pdBer" data-v="${b}" aria-pressed="${PD_ED.ber.includes(b)}">${t}</button>`).join("")}</div>
    <div class="pd-3">${tf("pdTe","Breite (TE)",v("te"),{form:true,im:"decimal"})}${tf("pdKan","Kanäle",v("kan"),{form:true,im:"numeric"})}${tf("pdMa","Busstrom (mA)",v("ma"),{form:true,im:"decimal"})}</div>
    <div class="pd-3">${tf("pdKw","Leistung (kW)",v("kw"),{form:true,im:"decimal"})}${tf("pdEinheit","Einheit",v("einheit"),{form:true,ph:"Stück"})}${tf("pdSon","Sonepar-Nr.",nr("Sonepar"),{form:true})}</div>
    <div class="pd-2">${tf("pdEfg","EFG-Nr.",nr("EFG"),{form:true})}${tf("pdGae","Gäfgen-Nr.",nr("Gäfgen"),{form:true})}</div>
    ${tf("pdBild","Bild-Link",p&&p.eigen&&p.eigen.bild||"",{form:true,ph:"https://… (optional, ersetzt das Bild)"})}${tf("pdNotiz","Notiz",v("notiz"),{form:true,ph:"z. B. nur noch Restbestand"})}
    <p class="meta">Gilt in allen Apps.${p&&!p.eigenNeu?" Die Grunddaten bleiben erhalten – gespeichert wird nur, was ihr ändert.":""}${voll?"":" Material dürfen alle anlegen und ändern; Geräte für Verteiler, KNX, Wallbox und Netzwerk pflegen Admin und Entwickler."}</p></div>`,
    `${p?(p.eigenNeu?`<button class="btn-text danger" data-act="pdWeg">Löschen</button>`:`<button class="btn-text" data-act="pdAus">${p.aus?"Einblenden":"Ausblenden"}</button>`):""}${p&&p.geaendert&&!p.eigenNeu?`<button class="btn-text" data-act="pdZurueck">Zurücksetzen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="pdOk">Speichern</button>`,{breit:true}); }
const PD_FELDER=["d","dk","dm","aus","neu","p","matAlt"];
/* Speichern: ein Datensatz je Bauteil. Gelöschter Datensatz fängt leer an; alte KNX-Katalog-Änderung wird übernommen und abgelöst.
   fn(r) ändert; r.weg = Datensatz löschen; bleibt nichts übrig, wird er ebenfalls gelöscht. */
function pdSpeichern(pid,fn){ const key=pdRecId(pid), neu=!DB.einstellungen.has(key), r=DB.einstellungen.get(key)||{id:key};
  if(r.deleted) PD_FELDER.forEach(k=>delete r[k]); r.pd=true; r.pid=pid;
  const p=pdVon(pid), kid=p&&p.knx?p.knx.id:pid, alt=pdKxkAlt().find(x=>x.gid===kid);
  if(alt&&!r.dk&&!r.neu){ if(alt.aus) r.aus=true; else if(alt.d&&p&&!p.eigenNeu) r.dk=alt.d; else if(alt.d){ r.neu=true; r.p=pdKnxNeuP(kid,alt.d); } }
  fn(r,p);
  const leer=!r.neu&&!r.aus&&!(r.d&&Object.keys(r.d).length)&&!(r.dk&&Object.keys(r.dk).length)&&!(r.dm&&Object.keys(r.dm).length)&&!r.matAlt;
  r.deleted=!!r.weg||leer; delete r.weg; r.at=Date.now(); r.by=typeof who==="function"?who():null;
  if(!(neu&&r.deleted)) saveRec("einstellungen",r,neu);
  if(alt){ alt.deleted=true; saveRec("einstellungen",alt); }
  PD_SIG=-1; PD_KNX=null; return r; }
function pdOk(){ const F=formVals(), z=k=>String(F[k]||"").trim(), num=k=>{ const t=z(k).replace(",","."); return t===""||isNaN(+t)?"":+t; };
  const p=PD_ED.id?pdAlle({mitAus:true}).find(x=>x.id===PD_ED.id):null, h=z("pdH"), nr=z("pdNr"), name=z("pdName");
  if(!name){ toast("Bitte eine Bezeichnung eingeben"); return; } if(!pdDarf()) PD_ED.ber=["material"]; if(!PD_ED.ber.length){ toast("Bitte mindestens einen Bereich wählen"); return; }
  const nrn=[["Sonepar","pdSon"],["EFG","pdEfg"],["Gäfgen","pdGae"]].map(([bei,k])=>({bei,nr:z(k)})).filter(n=>n.nr);
  const w={h,nr,name,kat:z("pdKat"),ber:PD_ED.ber,te:num("pdTe"),kan:num("pdKan"),ma:num("pdMa"),kw:num("pdKw"),einheit:z("pdEinheit"),bild:z("pdBild"),notiz:z("pdNotiz"),nrn};
  if(!p){ const id=h&&nr?`${h}:${nr}`:`eigen:${uid()}`; if(pdAlle({mitAus:true}).some(x=>x.id===id||(h&&nr&&x.h===h&&pdKeyNr(x.nr)===pdKeyNr(nr)))){ toast("Dieses Bauteil gibt es schon – bitte dort bearbeiten"); return; }
    pdSpeichern(id,r=>{ r.neu=true; r.p={...w}; Object.keys(r.p).forEach(k=>{ if(r.p[k]===""||(Array.isArray(r.p[k])&&!r.p[k].length)) delete r.p[k]; }); });
    closeOverlays(); toast("Bauteil angelegt – gilt in allen Apps"); go({v:"produkt",id}); return; }
  if(p.eigenNeu){ pdSpeichern(p.id,r=>{ r.p={...(r.p||{}),...w}; if(r.p.mat) r.p.mat={...r.p.mat,name:w.name}; }); }
  else { const b=PD_ROH.find(x=>x.id===p.id)||{}, d={}; Object.keys(w).forEach(k=>{ const alt=k==="bild"?(p.eigen&&p.eigen.bild)||"":b[k]==null?"":b[k], neuW=w[k]; if(JSON.stringify(alt)!==JSON.stringify(neuW)&&!(neuW===""&&alt==="")) d[k]=neuW; });
    if(JSON.stringify(b.nrn||[])===JSON.stringify(nrn)) delete d.nrn; pdSpeichern(p.id,r=>{ r.d=d; }); }
  closeOverlays(); toast("Gespeichert – gilt in allen Apps"); render(); }
/* Auswahl im eigenen Fenster (für Bereiche, die ein Bauteil zuordnen): pdWahl({bereich,filter,titel,zurueck},fn) */
let PD_WAHL=null;
function pdWahl(o,fn){ PD_WAHL={...o,fn}; pdWahlDlg(""); }
const pdWahlZeilen=q=>{ const W=PD_WAHL; if(!W) return ""; const L=pdAlle({bereich:W.bereich}).filter(p=>(!W.filter||W.filter(p))&&(!q||suPasst(q,p.such)));
  return L.length?L.slice(0,80).map(p=>`<button type="button" class="va-pdz" data-act="pdWahlW" data-id="${esc(p.id)}"><span class="va-pdb pd-bild">${pdBild(p,true)}</span><span><b>${esc(p.name)}</b><small>${esc([[p.h,p.nr].filter(Boolean).join(" "),pdFakten(p)].filter(Boolean).join(" · "))}</small></span></button>`).join("")+(L.length>80?`<p class="meta">… ${L.length-80} weitere – Suche eingrenzen</p>`:""):`<p class="meta">Nichts gefunden.</p>`; };
function pdWahlDlg(q){ dialog(PD_WAHL.titel||"Bauteil wählen",`<div class="search va-pds">${icon("search")}<input id="pdWahlQ" type="search" placeholder="Hersteller, Bezeichnung, Artikelnummer" value="${esc(q||"")}" autocomplete="off"></div><div class="va-pdl" id="pdWahlL">${pdWahlZeilen(q)}</div>`,
  `<span style="flex:1"></span><button class="btn-text" data-act="${PD_WAHL.zurueck?"pdWahlZur":"cancel"}">${PD_WAHL.zurueck?"Zurück":"Abbrechen"}</button>`,{breit:true}); setTimeout(()=>document.getElementById("pdWahlQ")?.focus(),30); }
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="pdWahlQ"){ const l=document.getElementById("pdWahlL"); if(l) l.innerHTML=pdWahlZeilen(e.target.value.trim()); } });
/* Einstieg in der Bibliothek – in jeder App */
function produkteEinstieg(){ const n=PD_VOLL?pdAlle().length:(PD_INLINE&&PD_INLINE.n)||0;
  return `<section class="card pd-ein"><button type="button" class="pd-einz" data-act="pdSeite"><span class="pd-einl">${icon("pdBauteil")}</span><span class="pd-eint"><b>Produktdatenbank</b><small>${n?n.toLocaleString("de-DE")+" Bauteile – ":""}Verteiler, KNX, Wallboxen, Netzwerk und Material</small></span>${icon("chev")}</button></section>`; }
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act^="pd"]'); if(!b) return; const a=b.dataset.act; if(!/^pd[A-Z]/.test(a)) return; ev.stopPropagation(); ev.preventDefault();
  if(a==="pdSeite"){ PD_LIMIT=90; query=""; go({v:"produkte"}); scrollTo(0,0); return; }
  if(a==="pdAuf"){ if(typeof closeOverlays==="function") closeOverlays(); go({v:"produkt",id:b.dataset.id,...(nav.v==="produkte"?{}:{von:{...nav}})}); scrollTo(0,0); return; }
  if(a==="pdMehr"){ PD_LIMIT+=90; const r=document.getElementById("res"); if(r) r.innerHTML=pdListe(); return; }
  if(a==="pdNeu"){ pdBearbDlg(null); return; }
  if(a==="pdBearb"){ pdBearbDlg(b.dataset.id); return; }
  if(a==="pdBer"&&PD_ED){ const v=b.dataset.v; PD_ED.ber=PD_ED.ber.includes(v)?PD_ED.ber.filter(x=>x!==v):[...PD_ED.ber,v]; b.setAttribute("aria-pressed",PD_ED.ber.includes(v)); return; }
  if(a==="pdOk"&&PD_ED){ pdOk(); return; }
  if(a==="pdAus"&&PD_ED){ const p=pdAlle({mitAus:true}).find(x=>x.id===PD_ED.id); if(!p) return; pdSpeichern(p.id,r=>{ r.aus=!p.aus; }); closeOverlays(); toast(p.aus?"Wieder eingeblendet":"Ausgeblendet – erscheint in keinem Bereich mehr"); render(); return; }
  if((a==="pdZurueck"||a==="pdWeg")&&PD_ED){ pdSpeichern(PD_ED.id,r=>{ r.weg=true; }); closeOverlays();
    if(a==="pdWeg"){ toast("Bauteil gelöscht"); go({v:"produkte"}); } else { toast("Wieder wie in den Grunddaten"); render(); } return; }
  if(a==="pdWahlW"&&PD_WAHL){ const p=pdVon(b.dataset.id), fn=PD_WAHL.fn; if(!PD_WAHL.zurueck) closeOverlays(); PD_WAHL=null; if(p&&fn) fn(p); return; }
  if(a==="pdWahlZur"&&PD_WAHL){ const z=PD_WAHL.zurueck; PD_WAHL=null; z(); return; } },true);
