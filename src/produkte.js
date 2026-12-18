/* ===== Produktdatenbank (1.63.0, Max 01.12.2026): ein Eintrag = ein Bauteil, systemübergreifend =====
   Grunddaten: produkte/daten.json (tools/produkte.cjs führt die Eingaben zusammen). E-Check hat sie eingebaut,
   die übrigen Apps nur ihren Ausschnitt (EVSE: Wallboxen, Baustelle: Material) und holen den Rest, wenn die Seite aufgeht.
   Firmen-Änderungen und eigene Bauteile: Datensätze „pd-…“ in den gemeinsamen Einstellungen (alle Apps teilen sie).
   Ändern dürfen Admin und Entwickler. Die Bereiche lesen nur ihren Teil: Verteiler, KNX, Wallbox, Netzwerk, Material. */
const PD_INLINE=/*PD_DATEN*/null;
let PD_ROH=PD_INLINE&&PD_INLINE.produkte||[], PD_VOLL=!!(PD_INLINE&&PD_INLINE.voll), PD_LAEDT=null, PD_V=0;
const PD_BER=[["verteiler","Verteiler"],["knx","KNX"],["wallbox","Ladesäule"],["netzwerk","Netzwerk"],["material","Material"]];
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
/* 02.12.2026: Bauteile dürfen alle Angemeldeten ändern – wer was geändert hat, steht im Verlauf */
const pdDarf=()=>{ try{ return typeof canEdit==="function"&&canEdit({}); }catch(e){ return false; } };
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
  L.forEach(p=>{ p.such=[p.h,p.nr,p.name,p.kat,p.serie||"",...(p.nrn||[]).map(n=>n.nr),p.notiz||""].join(" ").replace(/×/g,"x"); });   /* „3x1,5“ findet „3×1,5“ */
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
/* Liste neu zeichnen, ohne dass die Seite springt */
function pdNeuZeichnen(){ const r=document.getElementById("res"); if(!r){ render(); return; } const y=scrollY; r.innerHTML=pdListe(); scrollTo(0,y); }
Object.assign(IC,{pdListe1:"M19 13H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2zm0 6H5v-4h14v4zm0-16H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 6H5V5h14v4z",pdKachel1:"M3 3v8h8V3H3zm6 6H5V5h4v4zm-6 4v8h8v-8H3zm6 6H5v-4h4v4zm4-16v8h8V3h-8zm6 6h-4V5h4v4zm-6 4v8h8v-8h-8zm6 6h-4v-4h4v4z",pdTab1:"M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 20H4v-4h4v4zm0-6H4v-4h4v4zm0-6H4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4z",pdAuf1:"M7 14l5-5 5 5H7z",pdKarton:"M20 2H4c-1 0-2 .9-2 2v3.01c0 .72.43 1.34 1 1.69V20c0 1.1 1.1 2 2 2h14c.9 0 2-.9 2-2V8.7c.57-.35 1-.97 1-1.69V4c0-1.1-1-2-2-2zm-1 18H5V9h14v11zm1-13H4V4h16v3zM9 12h6v2H9v-2z",close:IC.close||"M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",filter_list:IC.filter_list||"M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z",vgSort:IC.vgSort||"M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z",pdExtern:"M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z",pdAb1:"M7 10l5 5 5-5H7z"});
/* ---- Seite „Produkte“ (Bibliothek): Suche + Filter, Kacheln, Steckbrief ---- */
/* ===== Produktkatalog (1.69.0, Max 01.12.2026): aufgebaut wie ein Großhändler-Shop =====
   Startseite: Sortimente als Kacheln (Reihenfolge je App), „Bei uns oft verbaut“, „Zuletzt angesehen“.
   Sortiment › Gruppe: Ergebnisliste mit Filterspalte (PC) bzw. Filterblatt (Handy): Kategorie, Hersteller und die Eigenschaften,
   die in der aktuellen Auswahl wirklich vorkommen (Charakteristik, Nennstrom, Polzahl, Fehlerstrom, Kanäle …), mit Anzahl.
   Sortieren über das App-Menü; Ansicht Liste / Kacheln / Tabelle (Tabelle zeigt die Eigenschaften als Spalten).
   Ort im Katalog steht in nav: {v:"produkte", ber, g}. Filter gelten bis zum Wechsel des Sortiments (PD_FX). */
const PD_APP=(PD_INLINE&&PD_INLINE.app)||"";
const PD_APP_BER={echeck:["verteiler","knx","netzwerk","material","wallbox"],evse:["wallbox","verteiler","material","knx","netzwerk"],baustelle:["material","verteiler","knx","netzwerk","wallbox"]};
const pdBerReihe=()=>PD_APP_BER[PD_APP]||["verteiler","knx","netzwerk","material","wallbox"];
const PD_SORTIMENT={verteiler:"Verteilerbau",knx:"KNX",netzwerk:"Netzwerk",material:"Material",wallbox:"Ladesäulen"};   /* Max 18.12.2026: heißt Ladesäulen, nicht Wallboxen */
const PD_SORT_TXT={verteiler:"Schutz-, Schalt- und Reiheneinbaugeräte, Klemmen, Zubehör",knx:"Aktoren, Sensoren, Taster, Systemgeräte",netzwerk:"Patchfelder, Switches, Router, USV",material:"Leitungen, Dosen, Klemmen, Befestigung",wallbox:"Wallboxen und Ladesäulen"};
const PD_SORT_BILD={verteiler:"verteiler-schutz",knx:"knx-aktoren",netzwerk:"material-daten",material:"material-leitungen",wallbox:"wallbox"};   /* Wallbox-Bild von Max (17.12.2026) */
const PD_ANS_STD={verteiler:"kacheln",wallbox:"kacheln"};
const pdPC=()=>typeof matchMedia==="function"&&matchMedia("(min-width:900px)").matches;
const pdBreit=()=>typeof matchMedia==="function"&&matchMedia("(min-width:1100px)").matches;
const pdAnsicht=b=>{ const v=((typeof META!=="undefined"&&META.pdA)||{})[b||"*"]||PD_ANS_STD[b]||"liste"; return v==="tabelle"&&!pdPC()?"liste":v; };
const pdNr=(p,b)=>((p.nrn||[]).find(n=>n.bei===b)||{}).nr||"";
/* Filter-Eigenschaften: [Schlüssel, Name, Wert(p), Anzeige(v), Zahl?] – erscheinen nur, wenn sie in der Auswahl vorkommen */
const pdPol=v=>/^\d+P$/.test(v)?v.replace("P","")+"-polig":v, pdE=k=>p=>p.eig&&p.eig[k]!=null?p.eig[k]:null;
const PD_FAC=[
  ["ber","Sortiment",p=>p.ber||[],v=>PD_SORTIMENT[v]||v],
  ["kat","Kategorie",p=>p.kat||null],
  ["h","Hersteller",p=>p.h||null],
  ["char","Charakteristik",pdE("char")],
  ["in","Nennstrom",pdE("in"),v=>pdZ(v)+" A",1],
  ["pol","Polzahl",pdE("pol"),pdPol],
  ["idn","Fehlerstrom",pdE("idn"),v=>v+" mA",1],
  ["fityp","FI-Typ",pdE("fityp"),v=>"Typ "+v],
  ["icn","Schaltvermögen",pdE("icn"),v=>pdZ(v)+" kA",1],
  ["spd","Überspannungsschutz",pdE("spd"),v=>"Typ "+v],
  ["kontakte","Kontakte",pdE("kontakte")],
  ["quer","Querschnitt",pdE("quer"),v=>pdZ(v)+" mm²",1],
  ["farbe","Farbe",pdE("farbe")],
  ["messung","Messung",pdE("messung")],["protokoll","Schnittstelle",pdE("protokoll")],["mid","Eichung",pdE("mid")],
  ["te","Breite",p=>p.te||null,v=>pdZ(v)+" TE",1],
  ["kan","Kanäle",p=>p.kan||null,v=>String(v),1],
  ["mont","Montage",p=>p.knx?(p.knx.art==="reg"?"Hutschiene":({UP:"Unterputz",AP:"Aufputz"})[p.knx.mont]||p.knx.mont||"Sonstige"):null],
  ["ma","Busstrom",p=>p.knx&&p.ma!=null?p.ma:null,v=>pdZ(v)+" mA",1],
  ["kw","Leistung",p=>p.kw?+p.kw||p.kw:null,v=>pdZ(v)+" kW",1],["phasen","Phasen",p=>p.phasen||null,v=>v+"-phasig"],
  ["he","Höhe",p=>p.he||null,v=>v+" HE",1],["ports","Ports",p=>p.ports||null,v=>String(v),1],["poe","PoE",p=>p.poe?"mit PoE":null],
  ["einheit","Einheit",p=>(p.ber||[]).includes("material")?p.einheit||"Stück":null],
  ["st","Status",p=>[p.aus&&"Ausgeblendet",(p.geaendert||p.eigenNeu)&&"Von uns geändert"].filter(Boolean)]];
const pdFacW=(f,p)=>{ const v=f[2](p); return v==null||v===""?[]:Array.isArray(v)?v:[v]; };
const pdFacT=(f,v)=>f[3]?f[3](v):String(v);
let PD_FX={}, PD_FX_ORT="", PD_FX_MEHR=new Set(), PD_LIMIT={}, PD_TS={k:"rel",auf:true};
function pdFdef(){ if(typeof SU_LISTE!=="undefined"&&!SU_LISTE.produkte) SU_LISTE.produkte=()=>pdListe(); if(typeof FDEF!=="undefined"&&!FDEF.pd) FDEF.pd={std:{},gruppen:[],liste:()=>pdListe()}; }
/* Obergruppe je Bereich (aus den Grunddaten, gr) – selbst angelegte Bauteile über ihre Kategorie */
const PD_GR_K={verteiler:"v",knx:"k",material:"m"};
let PD_KG=null, PD_KG_V=-1;
function pdObergruppe(p,b){ const k=PD_GR_K[b]; if(!k) return null; if(p.gr&&p.gr[k]) return p.gr[k]; const v=pdVersion();
  if(!PD_KG||PD_KG_V!==v){ PD_KG={}; pdAlle({mitAus:true}).forEach(x=>{ if(x.gr) Object.entries(x.gr).forEach(([kk,g])=>{ (PD_KG[kk]=PD_KG[kk]||{})[x.kat]=g; }); }); PD_KG_V=v; }
  return (PD_KG[k]||{})[p.kat]||"Weitere"; }
const PD_GR_ORD={verteiler:["Schutz","Schalten","Steuern","Messen","Signalisieren","Versorgen","Verdrahten","KNX","Gebäudeautomation","Kommunikation","Zubehör"],
  knx:["Aktoren","Sensoren und Melder","Bedienen und Anzeigen","System und Schnittstellen"],
  material:["Leitungen & Kabel","Schutzgeräte","Verteiler & Zubehör","Klemmen & Verbindung","Dosen","Schalter & Steckdosen","Daten, SAT & Telefon","Rohr & Kanal","Befestigung & Kleinmaterial","Erdung & Potentialausgleich","Leuchten & Melder","Geräte & Pauschalen","Sonstiges"]};
const pdOrdKeys=(keys,ord)=>keys.sort((x,y)=>{ const w=/^(Ohne|Weitere)\b/; if(w.test(x)!==w.test(y)) return w.test(x)?1:-1; const i=(ord||[]).indexOf(x), j=(ord||[]).indexOf(y); if(i>=0||j>=0) return (i<0?99:i)-(j<0?99:j); return x.localeCompare(y,"de"); });
/* Vorschaubilder der Gruppen: von Max mit ChatGPT gezeichnet (produkte/gruppen/) */
const PD_GR_BILD={verteiler:{Schutz:"verteiler-schutz",Schalten:"verteiler-schalten",Steuern:"verteiler-steuern",Messen:"verteiler-messen",Signalisieren:"verteiler-signalisieren",Versorgen:"verteiler-versorgen",
    Verdrahten:"verteiler-verdrahten",KNX:"verteiler-knx","Gebäudeautomation":"verteiler-gebäudeautomation",Kommunikation:"verteiler-kommunikation","Zubehör":"verteiler-zubehör","Weitere Geräte":"verteiler-weitere",Weitere:"verteiler-weitere"},
  knx:{Aktoren:"knx-aktoren","Sensoren und Melder":"knx-sensoren","Bedienen und Anzeigen":"knx-bedienen","System und Schnittstellen":"knx-system"},
  material:{"Leitungen & Kabel":"material-leitungen","Schutzgeräte":"material-schutzgeräte","Verteiler & Zubehör":"material-verteiler","Klemmen & Verbindung":"material-klemmen",Dosen:"material-dosen","Schalter & Steckdosen":"material-schalter",
    "Daten, SAT & Telefon":"material-daten","Rohr & Kanal":"material-rohr","Befestigung & Kleinmaterial":"material-befestigung","Erdung & Potentialausgleich":"material-erdung","Leuchten & Melder":"material-leuchten","Geräte & Pauschalen":"material-geräte",Sonstiges:"verteiler-weitere",Weitere:"verteiler-weitere"}};
const pdGrImg=f=>`<img class="pd-grimg" src="../produkte/gruppen/${encodeURIComponent(f)}.webp" alt="" loading="lazy">`;
const pdGrBild=(X,k,b)=>{ const f=(PD_GR_BILD[b]||{})[k]; return f?pdGrImg(f):pdBild(X.find(p=>p.gkDatei||p.knx||p.net||p.bild)||X[0],true); };
const PD_ANS=[["liste","pdListe1","Liste"],["kacheln","pdKachel1","Kacheln"],["tabelle","pdTab1","Tabelle"]];
const pdAnsKn=()=>PD_ANS.filter(x=>x[0]!=="tabelle"||pdPC());
function pdKachel(p){ return `<button class="ktile${p.aus?" pd-aus":""}" data-act="pdAuf" data-id="${esc(p.id)}"><span class="ktile-bild pd-bild">${pdBild(p)}</span>
  <span class="ktile-t"><b>${esc(p.name)}</b><span>${esc(pdFakten(p)||p.kat||"")}</span><small>${esc([p.h,p.nr].filter(Boolean).join(" · ")||pdBerName((p.ber||[])[0]))}</small></span></button>`; }
/* Listenzeile: Bild klein, Bezeichnung, Hersteller · Nummer · Kennwerte, rechts der wichtigste Wert */
function pdZeile(p,F){ const s0=(F||[]).find(f=>f[4]&&pdFacW(f,p).length), sp=s0?pdFacT(s0,pdFacW(s0,p)[0]):"";
  return `<button type="button" class="pd-z${p.aus?" pd-aus":""}" data-act="pdAuf" data-id="${esc(p.id)}"><span class="pd-zb pd-bild">${pdBild(p,true)}</span><span class="pd-zt"><b>${esc(p.name)}</b><small>${esc([[p.h,p.nr].filter(Boolean).join(" · "),pdFakten(p)].filter(Boolean).join(" · ")||p.kat||"")}</small></span>${sp?`<span class="pd-zw">${esc(sp)}</span>`:""}${icon("chev")}</button>`; }
function pdTabelle(L,F){ const S=(F||[]).filter(f=>!["ber","h","st"].includes(f[0])).slice(0,6), kopf=(k,t,cls)=>`<th class="${cls||""}"><button type="button" data-act="pdTs" data-k="${k}" aria-pressed="${PD_TS.k===k}">${esc(t)}${PD_TS.k===k?icon(PD_TS.auf?"pdAuf1":"pdAb1"):""}</button></th>`;
  return `<div class="pd-tw"><table class="pd-t"><thead><tr><th class="pd-tbild"></th>${kopf("name","Bezeichnung")}${kopf("h","Hersteller")}${kopf("nr","Artikelnummer")}${S.map(f=>kopf(f[0],f[1],f[4]?"zahl":"")).join("")}</tr></thead><tbody>${L.map(p=>`<tr class="${p.aus?"pd-aus":""}" data-act="pdAuf" data-id="${esc(p.id)}"><td class="pd-tbild"><span class="pd-bild">${pdBild(p,true)}</span></td><td class="pd-tn">${esc(p.name)}</td><td>${esc(p.h||"")}</td><td class="pd-tnr">${esc(p.nr||"")}</td>${S.map(f=>`<td class="${f[4]?"zahl":""}">${esc(pdFacW(f,p).map(v=>pdFacT(f,v)).join(", "))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; }
/* Sortieren: Bezeichnung, Hersteller, Artikelnummer oder eine Zahl-Eigenschaft */
function pdSortiere(L){ const q=String(query||"").trim();
  if(PD_TS.k==="rel"){ if(!q) return L.slice().sort((x,y)=>String(x.name||"").localeCompare(String(y.name||""),"de",{numeric:true}));
    const P=pdSuchPlan(q), R=new Map(L.map(p=>[p,pdRang(p,q,P)])); return L.slice().sort((x,y)=>R.get(y)-R.get(x)||String(x.name||"").localeCompare(String(y.name||""),"de",{numeric:true})); }
  const k=PD_TS.k, f=PD_FAC.find(x=>x[0]===k), r=PD_TS.auf?1:-1, wert=f?p=>{ const w=pdFacW(f,p); return w.length?w[0]:""; }:p=>k==="h"?(p.h||"")+" "+p.name:k==="nr"?p.nr||"":p.name||"";
  return L.slice().sort((x,y)=>{ const a=wert(x), c=wert(y); if(a===""&&c!=="") return 1; if(c===""&&a!=="") return -1;
    return r*((f&&f[4])?(parseFloat(a)||0)-(parseFloat(c)||0):String(a).localeCompare(String(c),"de",{numeric:true})); }); }
/* ===== Intelligente Suche (1.70.0, Max 02.12.2026) =====
   Die Eingabe wird zerlegt: Hersteller („hager“, „schneider“, auch angefangen ab 4 Buchstaben), Kennwerte („b16“, „16 a“, „16a/b“,
   „3-polig“, „1p+n“, „30ma“, „typ a“, „2te“) und Gerätearten („ls“, „fi“, „fi-ls“, „spd“, „aktor“ …) werden zu echten Bedingungen,
   der Rest sucht wie bisher im Text. Findet der Plan nichts, gilt die einfache Textsuche. Sortiert wird nach Relevanz:
   passende Artikelnummer, unsere Firmenliste, bei uns verbaut, unsere Hauptmarken. */
const PD_TOP_H=["Hager","Schneider","MDT","Mennekes"];   /* Hager/Schneider bei Einbaugeräten, MDT bei KNX, Mennekes bei Wallboxen */
const PD_SYN=[[/^(ls|lss|automat|automaten|sicherungsautomat|sicherungsautomaten|leitungsschutzschalter)$/,/leitungsschutz|sicherungsautomat/,"Leitungsschutzschalter"],
  [/^(fils|rcbo|filsschalter)$/,/fi-?ls|fi\/ls|rcbo/,"FI/LS"],
  [/^(fi|rcd|fehlerstromschutzschalter|fischalter)$/,/fehlerstrom|(^|\s)fi(\s|$)|rcd/,"FI-Schutzschalter"],
  [/^(spd|uberspannungsschutz|uberspannung|ableiter|kombiableiter)$/,/uberspannung|ableiter/,"Überspannungsschutz"],
  [/^(aktor|aktoren|schaltaktor|schaltaktoren)$/,/aktor/,"Aktoren"],
  [/^(netzteil|netzteile|spannungsversorgung)$/,/versorgung|netzteil/,"Spannungsversorgung"],
  [/^(reihenklemme|reihenklemmen)$/,/klemme/,"Klemmen"],
  [/^(zahler|stromzahler|energiezahler)$/,/zahler/,"Zähler"],
  [/^(hauptschalter|lasttrennschalter|trennschalter)$/,/trenn|hauptschalter|lastschalter/,"Lasttrennschalter"]];
let PD_HN=null, PD_HN_V=-1, PD_PLAN=null, PD_ZC=null, PD_ZC_T=0;
function pdHerstNamen(){ const v=pdVersion(); if(!PD_HN||PD_HN_V!==v){ const Z=new Map(); pdAlle().forEach(p=>{ if(p.h) Z.set(p.h,(Z.get(p.h)||0)+1); });
  PD_HN=[...Z].map(([h,n])=>({h,n,k:suNorm(h).replace(/[^a-z0-9]/g,""),w:suNorm(h).split(/[^a-z0-9]+/).filter(Boolean)})).sort((a,b)=>b.n-a.n); PD_HN_V=v; } return PD_HN; }
/* Wörter trennen an Leerzeichen, Komma und Semikolon – nicht am Komma zwischen Ziffern („3x1,5“) */
const pdWorte=q=>String(q||"").replace(/(\d),(?=\d)/g,"$1\u2063").split(/[\s,;]+/).filter(Boolean).map(w=>w.replace(/\u2063/g,","));
/* Baureihen (MBS, MBN, iC60N, Resi9 …) ab 3 Produkten */
let PD_SER=null, PD_SER_V=-1;
function pdSerien(){ const v=pdVersion(); if(!PD_SER||PD_SER_V!==v){ const Z=new Map(); pdAlle().forEach(p=>{ if(!p.serie) return; const k=suNorm(p.serie).replace(/[^a-z0-9]/g,""); if(k.length<2) return; const z=Z.get(k)||{name:p.serie,k,n:0}; z.n++; Z.set(k,z); });
  PD_SER=new Map([...Z].filter(([k,z])=>z.n>=3)); PD_SER_V=v; } return PD_SER; }
function pdSuchPlan(q){ const W=pdWorte(suNorm(q)).map(w=>SU_ZAHL[w]||w), P={h:[],e:{},kat:[],serie:[],rest:[],restI:[],txt:[],teile:[]}, H=pdHerstNamen(), SR=pdSerien();
  for(let i=0;i<W.length;i++){ const w=W[i], wk=w.replace(/[^a-z0-9]/g,""), n=(W[i+1]||"").replace(/[^a-z0-9+]/g,""); let m; if(!wk) continue; const i0=i, fund=(t,art)=>{ P.txt.push(t); P.teile.push({t,art:art||"e",von:i0,bis:i}); };
    /* Hersteller: ganzer Name, zweiteilig („schneider electric“) oder eindeutiger Anfang ab 4 Buchstaben */
    let h=H.find(x=>x.k===wk||x.w[0]===wk);
    if(!h&&n){ const h2=H.find(x=>x.w.length>1&&x.k===wk+n); if(h2){ h=h2; i++; } }
    if(!h&&wk.length>=4&&!/\d/.test(wk)){ const C=H.filter(x=>x.k.startsWith(wk)); if(C.length===1) h=C[0]; }
    if(h){ if(!P.h.includes(h.h)){ P.h.push(h.h); fund(h.h,"h"); } continue; }
    if((m=w.match(/^(\d{1,3})\s?a\/([bcdk])$/))){ P.e.char=m[2].toUpperCase(); P.e.in=+m[1]; fund(P.e.char+m[1]); continue; }
    if((m=wk.match(/^([bcdk])(\d{1,3})$/))){ P.e.char=m[1].toUpperCase(); P.e.in=+m[2]; fund(P.e.char+m[2]); continue; }
    if(/^[bcdk]$/.test(wk)&&/^\d{1,3}$/.test(n)){ P.e.char=wk.toUpperCase(); P.e.in=+n; i++; fund(P.e.char+n); continue; }
    if((m=wk.match(/^(\d{1,3})a$/))){ P.e.in=+m[1]; fund(m[1]+" A"); continue; }
    if(/^\d{1,3}$/.test(wk)&&n==="a"){ P.e.in=+wk; i++; fund(wk+" A"); continue; }
    if((m=w.match(/^(\d)\s?p\+n$/))){ P.e.pol=m[1]+"P+N"; fund(P.e.pol); continue; }
    if((m=wk.match(/^(\d)(p|pol|polig)$/))){ P.e.pol=m[1]+"P"; fund(m[1]+"-polig"); continue; }
    if(/^\d$/.test(wk)&&/^(p|pol|polig)$/.test(n)){ P.e.pol=wk+"P"; i++; fund(wk+"-polig"); continue; }
    if((m=wk.match(/^(\d{2,3})ma$/))){ P.e.idn=m[1]; fund(m[1]+" mA"); continue; }
    if(/^\d{2,3}$/.test(wk)&&n==="ma"){ P.e.idn=wk; i++; fund(wk+" mA"); continue; }
    if(wk==="typ"&&/^(a|b|f|ac|b\+|ev)$/.test(n)){ P.e.fityp=n.toUpperCase(); i++; fund("Typ "+P.e.fityp); continue; }
    if((m=wk.match(/^(\d{1,2})te$/))){ P.e.te=+m[1]; fund(m[1]+" TE"); continue; }
    const sy=PD_SYN.find(x=>x[0].test(wk)); if(sy){ if(!P.kat.includes(sy)){ P.kat.push(sy); fund(sy[2],"k"); } continue; }
    const se=SR.get(wk); if(se){ if(!P.serie.includes(se.k)){ P.serie.push(se.k); fund(se.name,"s"); } continue; }
    P.rest.push(W[i]); P.restI.push(i); }
  return P; }
function pdPlanPasst(P,p){ if(P.h.length&&!P.h.includes(p.h)) return false; const e=p.eig||{};
  for(const [k,v] of Object.entries(P.e)){ if(k==="te"){ if(+p.te!==v) return false; continue; } const x=e[k]; if(x==null) return false;
    if(k==="in"?+x!==v:String(x).toUpperCase()!==String(v).toUpperCase()) return false; }
  if(P.kat.length){ const t=suNorm([p.kat,...Object.values(p.gr||{}),p.name].join(" ")); if(!P.kat.every(s=>s[1].test(t))) return false; }
  if(P.serie.length&&!P.serie.every(k=>suNorm(p.serie||"").replace(/[^a-z0-9]/g,"")===k||suPasst(k,p.such))) return false;
  return !P.rest.length||suPasst(P.rest.join(" "),p.such); }
/* „bei uns verbaut“ für die Relevanz – höchstens alle 15 s neu zählen */
function pdZaehlCache(){ if(!PD_ZC||Date.now()-PD_ZC_T>15e3){ PD_ZC=new Map(); PD_ZAEHL.forEach(f=>{ try{ f().forEach((n,id)=>PD_ZC.set(id,(PD_ZC.get(id)||0)+n)); }catch(e){} }); PD_ZC_T=Date.now(); } return PD_ZC; }
function pdRang(p,q,P){ let s=0; const nk=suNorm(p.nr||"").replace(/[^a-z0-9]/g,""), qk=suNorm(q).replace(/[^a-z0-9]/g,""), rk=suNorm(P.rest.join("")).replace(/[^a-z0-9]/g,"");
  if(nk&&(nk===qk||nk===rk)) s+=100; else if(nk&&rk.length>=3&&nk.startsWith(rk)) s+=40;
  if((p.nrn||[]).some(n=>String(n.nr).replace(/\D/g,"")===qk)) s+=100;
  if(P.rest.length&&suNorm(p.name).startsWith(suNorm(P.rest[0]))) s+=15;
  if(P.serie.length&&P.serie.includes(suNorm(p.serie||"").replace(/[^a-z0-9]/g,""))) s+=20;
  if(p.firma) s+=25; const u=pdZaehlCache().get(p.id)||0; if(u) s+=10+Math.min(30,u*3);
  if(PD_TOP_H.includes(p.h)) s+=8; if(p.gkDatei||p.knx||p.bild||p.net) s+=3; if(p.eigenNeu) s+=5; if(p.bildAehnlich) s-=1;
  return s; }
/* Treffer nach Bereich gruppiert (Suche ohne gewählte Gruppe): je Gruppe die besten, „Alle … in Schutz“ grenzt ein */
function pdGruppiert(L,ans,F){ const b=nav.ber||null, R=pdBerReihe(), G=new Map();
  L.forEach(p=>{ const be=b||R.find(x=>(p.ber||[]).includes(x))||(p.ber||[])[0]||""; const g=PD_GR_K[be]?pdObergruppe(p,be):""; const k=be+"|"+g;
    if(!G.has(k)) G.set(k,{be,g,L:[]}); G.get(k).L.push(p); });
  if(G.size<2) return null; const n=ans==="kacheln"?4:5;
  return [...G.values()].map(({be,g,L:X})=>{ const t=b?g||PD_SORTIMENT[be]:[PD_SORTIMENT[be]||be,g].filter(Boolean).join(" › ");
    return `<section class="pd-gr"><h3 class="pd-gh"><span>${esc(t)}</span><small>${X.length.toLocaleString("de-DE")}</small></h3>
      ${ans==="kacheln"?`<div class="katgrid">${X.slice(0,n).map(pdKachel).join("")}</div>`:`<div class="list pd-l">${X.slice(0,n).map(p=>pdZeile(p,F)).join("")}</div>`}
      ${X.length>n?`<button type="button" class="btn-text pd-galle" data-act="pdOrt" data-ber="${esc(be)}"${g?` data-g="${esc(g)}"`:""}>Alle ${X.length.toLocaleString("de-DE")} in ${esc(g||PD_SORTIMENT[be]||be)}${icon("chev")}</button>`:""}</section>`; }).join(""); }
/* ===== Such-Pillen (1.71.0, Max 02.12.2026) =====
   „hager, b16, 3-polig“: erkannte Begriffe (Hersteller, Kennwerte, Gerätearten) werden nach Komma, Leertaste oder Enter zu Pillen
   im Suchfeld, mit × wieder weg; Rücktaste im leeren Feld nimmt die letzte. Unbekanntes (z. B. „mbs“, Artikelnummern) bleibt Text.
   Die Suche selbst läuft weiter über „query“ = Pillen + Text. */
let PD_PILLEN=[], PD_TEXT="";
const pdQZus=()=>[...PD_PILLEN.map(x=>x.roh),PD_TEXT].join(" ").replace(/\s+/g," ").trim();
/* Ein Abschnitt: erkannte Begriffe werden Pillen; mitRest: der unerkannte Rest wird eine Text-Pille (Komma), sonst bleibt er Text */
function pdAbschnitt(seg,mitRest){ const W=pdWorte(seg); if(!W.length) return []; const P=pdSuchPlan(W.join(" ")), neu=[];
  P.teile.forEach(t=>neu.push({t:t.t,art:t.art,roh:W.slice(t.von,t.bis+1).join(" ")}));
  const rest=P.restI.map(i=>W[i]).join(" "); if(rest) neu.push(mitRest?{t:rest,art:"t",roh:rest}:{rest}); return neu; }
function pdPillenAus(text,alles){ text=String(text||""); let halt="";
  if(!alles&&/\d,$/.test(text)){ halt=","; text=text.slice(0,-1); }   /* „3x1,“ – vielleicht kommt noch „5“ */
  const segs=text.replace(/(\d),(?=\d)/g,"$1\u2063").split(/[,;]/).map(x=>x.replace(/\u2063/g,",")), offen=segs.pop();
  const vorher=JSON.stringify([PD_PILLEN,PD_TEXT]), dazu=x=>{ if(!PD_PILLEN.some(y=>y.t.toLowerCase()===x.t.toLowerCase())) PD_PILLEN.push(x); };
  segs.forEach(sg=>pdAbschnitt(sg,true).forEach(dazu));
  /* letzter Abschnitt: bei Enter/Spracheingabe alles, nach Leertaste die fertigen Wörter, sonst ohne das angefangene Wort */
  const W=pdWorte(offen), leer=/\s$/.test(offen), fertig=alles||leer?W:W.slice(0,-1), anfang=alles||leer?"":W[W.length-1]||"";
  const rest=[]; pdAbschnitt(fertig.join(" "),false).forEach(x=>x.rest!=null?rest.push(x.rest):dazu(x)); if(anfang) rest.push(anfang);
  PD_TEXT=rest.join(" ")+(rest.length&&leer&&!alles&&!anfang?" ":"")+halt;
  return JSON.stringify([PD_PILLEN,PD_TEXT])!==vorher; }
/* Suchbegriff von außen geändert (Hersteller angetippt, Ort gewechselt): Pillen neu bilden */
function pdQSync(){ const q=String(query||""); if(q.trim()===pdQZus()) return; PD_PILLEN=[]; PD_TEXT=""; if(q.trim()&&!pdPillenAus(q,true)) PD_TEXT=q.trim(); query=pdQZus(); }
const pdPillenHtml=()=>PD_PILLEN.map((x,i)=>`<button type="button" class="pd-pille ${x.art}" data-act="pdPilleWeg" data-i="${i}" aria-label="${esc(x.t)} entfernen"><span>${esc(x.t)}</span>${icon("close")}</button>`).join("");
function pdPillenNeu(){ const w=document.querySelector(".pd-such"); if(!w) return; const s=w.querySelector(".pd-pillen"); if(s){ s.innerHTML=pdPillenHtml(); s.scrollLeft=typeof WIDE!=="undefined"&&!WIDE.matches?0:s.scrollWidth; s.classList.toggle("ueber",s.scrollWidth>s.clientWidth+1); }
  w.classList.toggle("mit-pillen",PD_PILLEN.length>0); }
function pdResNeu(){ const r=document.getElementById("res"); if(r) r.innerHTML=pdListe(); }
document.addEventListener("input",ev=>{ const t=ev.target; if(!t||t.id!=="pdq") return; if(!t.value.trim()&&t.value) t.value=""; PD_TEXT=t.value;
  const alles=!ev.inputType;   /* ohne Tastatur gesetzt (Spracheingabe): alles gleich umwandeln */
  if((alles||/[\s,;]$/.test(t.value))&&pdPillenAus(t.value,alles)){ if(t.value!==PD_TEXT) t.value=PD_TEXT; pdPillenNeu(); }
  query=pdQZus(); PD_LIMIT={}; pdResNeu(); });
document.addEventListener("keydown",ev=>{ const t=ev.target; if(!t||t.id!=="pdq") return;
  if(ev.key==="Enter"){ ev.preventDefault(); if(pdPillenAus(t.value,true)){ t.value=PD_TEXT; pdPillenNeu(); query=pdQZus(); pdResNeu(); } if(typeof WIDE!=="undefined"&&!WIDE.matches) t.blur(); return; }
  if(ev.key==="Backspace"&&!t.value&&PD_PILLEN.length){ ev.preventDefault(); PD_PILLEN.pop(); query=pdQZus(); PD_LIMIT={}; pdPillenNeu(); pdResNeu(); } });
/* „Suche leeren“ nimmt auch die Pillen weg */
document.addEventListener("click",ev=>{ const x=ev.target.closest&&ev.target.closest(".pd-such .su-x"); if(!x) return; PD_PILLEN=[]; PD_TEXT=""; query=""; pdPillenNeu(); setTimeout(pdResNeu,0); },true);
/* ---- Auswahl: Ort (Sortiment, Gruppe) + Suche + Filter ---- */
function pdBasis(){ const q=String(query||"").trim(), b=nav.ber||null, g=nav.g||null;
  let L=pdAlle({bereich:b,mitAus:true}); if(g&&g!=="*") L=L.filter(p=>pdObergruppe(p,b)===g);
  PD_PLAN=null; if(q){ const P=pdSuchPlan(q), X=L.filter(p=>pdPlanPasst(P,p)); if(X.length||!P.txt.length){ L=X; PD_PLAN=P; } else L=L.filter(p=>suPasst(q,p.such)); }
  if(!(PD_FX.st||[]).includes("Ausgeblendet")) L=L.filter(p=>!p.aus); return L; }
function pdFxOrt(){ const o=[nav.ber||"",nav.g||""].join("|"); if(o!==PD_FX_ORT){ PD_FX={}; PD_FX_ORT=o; PD_LIMIT={}; PD_FX_MEHR=new Set(); } }
const pdPasst=(p,ohne)=>Object.entries(PD_FX).every(([k,V])=>k===ohne||!V.length||(f=>!f||pdFacW(f,p).some(v=>V.includes(String(v))))(PD_FAC.find(x=>x[0]===k)));
/* Filter, die in der Auswahl vorkommen – mit Anzahl (gezählt ohne den eigenen Filter, wie im Shop) */
function pdFacetten(B){ const R=[]; PD_FAC.forEach(f=>{ if(f[0]==="st"&&!pdDarf()) return; if(f[0]==="ber"&&nav.ber) return; if(f[0]==="kat"&&!nav.ber&&!String(query||"").trim()) return;
    const X=B.filter(p=>pdPasst(p,f[0])), Z=new Map(); let mit=0; X.forEach(p=>{ const W=pdFacW(f,p); if(W.length) mit++; W.forEach(v=>Z.set(String(v),(Z.get(String(v))||0)+1)); });
    const sel=PD_FX[f[0]]||[]; if(!sel.length&&(Z.size<2||mit<X.length*0.2)) return;
    const V=[...Z].sort((a,b)=>f[4]?(parseFloat(a[0])||0)-(parseFloat(b[0])||0):b[1]-a[1]||a[0].localeCompare(b[0],"de",{numeric:true}));
    sel.forEach(s=>{ if(!Z.has(s)) V.push([s,0]); }); R.push({f,V,sel}); }); return R; }
const pdFxAnz=()=>Object.values(PD_FX).reduce((s,V)=>s+V.length,0);
function pdFacHtml(Fc){ if(!Fc.length) return `<p class="meta">Keine weiteren Filter für diese Auswahl.</p>`;
  return Fc.map(({f,V,sel})=>{ const mehr=PD_FX_MEHR.has(f[0]), S=mehr?V:V.slice(0,f[0]==="h"||f[0]==="kat"?8:6);
    return `<section class="pd-fs"><h4>${esc(f[1])}${sel.length?`<button type="button" class="btn-text" data-act="pdFxWeg" data-k="${f[0]}">Zurücksetzen</button>`:""}</h4>${S.map(([v,n])=>`<button type="button" class="pd-fv" data-act="pdFx" data-k="${f[0]}" data-v="${esc(v)}" aria-pressed="${sel.includes(v)}"${!n&&!sel.includes(v)?" disabled":""}><span>${esc(pdFacT(f,v))}</span><small>${n}</small></button>`).join("")}${V.length>S.length||mehr&&V.length>8?`<button type="button" class="btn-text pd-fmehr" data-act="pdFxMehr" data-k="${f[0]}">${mehr?"Weniger":`Alle ${V.length} anzeigen`}</button>`:""}</section>`; }).join(""); }
/* ---- Startseite ---- */
const PD_ZAEHL=[];   /* jede App meldet: () => Map(Bauteil-Kennung → Anzahl verbaut) */
function pdOftVerbaut(){ const Z=new Map(); PD_ZAEHL.forEach(f=>{ try{ f().forEach((n,id)=>Z.set(id,(Z.get(id)||0)+n)); }catch(e){ console.warn("oft verbaut",e); } });
  return [...Z].sort((a,b)=>b[1]-a[1]).map(([id,n])=>[pdVon(id),n]).filter(x=>x[0]&&!x[0].aus).slice(0,8); }
function pdStart(){ const R=pdBerReihe();
  const kach=R.map(b=>{ const L=pdAlle({bereich:b}), f=PD_SORT_BILD[b], bsp=!f&&L.find(p=>p.bild||p.gkDatei);
    return `<button type="button" class="pd-ok pd-sort" data-act="pdOrt" data-ber="${b}"><span class="pd-okb pd-bild">${f?pdGrImg(f):bsp?pdBild(bsp):`<span class="pd-ph">${icon("ev")}</span>`}</span><span class="pd-okt"><b>${esc(PD_SORTIMENT[b])}</b><small>${esc(PD_SORT_TXT[b])}</small></span><span class="pd-okn">${(PD_VOLL||b===R[0]?L.length:"…").toLocaleString("de-DE")}</span></button>`; }).join("");
  const oft=pdOftVerbaut(), zul=(((typeof META!=="undefined"&&META.pdZul)||[]).map(id=>pdVon(id)).filter(p=>p&&!p.aus)).slice(0,8);
  const H=pdHerstNamen().slice(0,12);
  return `<h2 class="pd-h">Sortimente</h2><div class="pd-ordner pd-sorte">${kach}</div>
    ${H.length>1?`<h2 class="pd-h">Hersteller</h2><div class="pd-hers">${H.map(x=>`<button type="button" class="pd-her" data-act="pdHerst" data-h="${esc(x.h)}"><b>${esc(x.h)}</b><small>${x.n.toLocaleString("de-DE")}</small></button>`).join("")}</div>`:""}
    ${oft.length?`<h2 class="pd-h">Bei uns oft verbaut</h2><div class="pd-minis">${oft.map(([p,n])=>pdMini(p,`${n}× verbaut`)).join("")}</div>`:""}
    ${zul.length?`<h2 class="pd-h">Zuletzt angesehen</h2><div class="pd-minis">${zul.map(p=>pdMini(p)).join("")}</div>`:""}`; }
/* Pfad: Produkte › Sortiment › Gruppe */
function pdPfad(){ const T=[["Produkte",""]]; if(nav.ber) T.push([PD_SORTIMENT[nav.ber]||nav.ber,`data-ber="${nav.ber}"`]); if(nav.g) T.push([nav.g==="*"?"Alle Produkte":nav.g,`data-ber="${nav.ber}" data-g="${esc(nav.g)}"`]);
  return `<nav class="pd-pfad" aria-label="Pfad">${T.map(([t,a],i)=>i<T.length-1?`<button type="button" data-act="pdOrt" ${a}>${esc(t)}</button>${icon("chev")}`:`<b>${esc(t)}</b>`).join("")}</nav>`; }
/* ---- Seite ---- */
/* Ansicht-Umschalter nur, wenn wirklich Produkte gelistet werden – Startseite und Gruppen-Kacheln haben keine Ansichten (Max 02.12.2026) */
function pdMitProdukten(){ const q=String(query||"").trim(), b=nav.ber||null, g=nav.g||null;
  return !(!b&&!q) && !(b&&!g&&!q&&PD_GR_K[b]&&!pdFxAnz()); }
function pdAnsZeigen(){ const z=pdMitProdukten(); queueMicrotask(()=>{ const s=document.querySelector(".pd-seite"); if(s) s.classList.toggle("ohne-ans",!z); }); }
function pdListe(){ pdFdef(); if(!PD_VOLL) pdLaden(); pdFxOrt(); pdAnsZeigen();
  const q=String(query||"").trim(), b=nav.ber||null, g=nav.g||null;
  if(!b&&!q) return pdStart();
  if(!PD_VOLL&&b!==pdBerReihe()[0]) return `${pdPfad()}<p class="meta" style="text-align:center;margin-top:32px">Die Produktdatenbank wird geladen …</p>`;
  /* Sortiment mit Gruppen, noch keine Gruppe gewählt und keine Suche: Gruppen als Kacheln */
  if(b&&!g&&!q&&PD_GR_K[b]&&!pdFxAnz()){ const L=pdAlle({bereich:b}), G=new Map(); L.forEach(p=>{ const k=pdObergruppe(p,b); if(!G.has(k)) G.set(k,[]); G.get(k).push(p); });
    return `${pdPfad()}<div class="pd-ordner">${pdOrdKeys([...G.keys()],PD_GR_ORD[b]).map(k=>{ const X=G.get(k), U=[...new Set(X.map(p=>p.kat).filter(Boolean))];
      return `<button type="button" class="pd-ok" data-act="pdOrt" data-ber="${b}" data-g="${esc(k)}"><span class="pd-okb pd-bild">${pdGrBild(X,k,b)}</span><span class="pd-okt"><b>${esc(k)}</b><small>${esc(U.slice(0,3).join(", ")+(U.length>3?` und ${U.length-3} weitere`:""))}</small></span><span class="pd-okn">${X.length}</span></button>`; }).join("")}</div>
      <div class="pd-mehr"><button type="button" class="btn-tonal" data-act="pdOrt" data-ber="${b}" data-g="*">Alle ${L.length.toLocaleString("de-DE")} Produkte mit Filtern</button></div>`; }
  /* Ergebnisse mit Filtern */
  const B=pdBasis(), Fc=pdFacetten(B), L=pdSortiere(B.filter(p=>pdPasst(p))), ans=pdAnsicht(b), F=Fc.map(x=>x.f).concat(PD_FAC.filter(f=>f[4]&&!Fc.some(x=>x.f===f)&&L.some(p=>pdFacW(f,p).length)));
  const std=ans==="tabelle"?100:ans==="kacheln"?48:60, lim=PD_LIMIT["*"]||std, S=L.slice(0,lim), mehr=L.length-S.length;
  const aktiv=Object.entries(PD_FX).flatMap(([k,V])=>{ const f=PD_FAC.find(x=>x[0]===k); return f?V.map(v=>`<button type="button" class="chip pd-fchip" data-act="pdFx" data-k="${k}" data-v="${esc(v)}" aria-pressed="true">${esc(pdFacT(f,v))}${icon("close")}</button>`):[]; }).join("");
  const sortT=PD_TS.k==="rel"?(q?"Relevanz":"Bezeichnung"):PD_TS.k==="name"?"Bezeichnung":PD_TS.k==="h"?"Hersteller":PD_TS.k==="nr"?"Artikelnummer":(PD_FAC.find(f=>f[0]===PD_TS.k)||[,"Bezeichnung"])[1];
  const leiste=`<div class="pd-leiste"><span class="pd-zahl">${L.length.toLocaleString("de-DE")} ${L.length===1?"Produkt":"Produkte"}${(t=>t?` für „${esc(t)}“`:"")(PD_PILLEN.length?PD_TEXT.trim():q)}${q&&b?` in ${esc(g&&g!=="*"?g:PD_SORTIMENT[b])} · <button type="button" class="btn-text" data-act="pdOrt" data-q="1">überall suchen</button>`:""}</span>
    <button type="button" class="btn-text pd-sortk" data-act="pdSortMenue">${icon("vgSort")}<span>${esc(sortT)}</span></button>${!pdBreit()?`<button type="button" class="btn-tonal pd-filterk" data-act="pdFilterDlg">${icon("filter_list")}<span>Filter${pdFxAnz()?` (${pdFxAnz()})`:""}</span></button>`:""}</div>
    ${aktiv?`<div class="pd-aktiv">${aktiv}<button type="button" class="btn-text" data-act="pdFxAlleWeg">Alle Filter löschen</button></div>`:""}`;
  const grp=q&&(!g||g==="*")&&PD_TS.k==="rel"&&ans!=="tabelle"&&!(PD_FX.kat||[]).length&&L.length>12?pdGruppiert(L,ans,F):null;
  const inhalt=grp?grp:!L.length?`<p class="meta" style="text-align:center;margin-top:24px">${q?`Nichts gefunden für „${esc(q)}“.`:"Keine Produkte für diese Filter."}</p>`
    :(ans==="kacheln"?`<div class="katgrid">${S.map(pdKachel).join("")}</div>`:ans==="tabelle"?pdTabelle(S,F):`<div class="list pd-l">${S.map(p=>pdZeile(p,F)).join("")}</div>`)
     +(mehr?`<div class="pd-mehr"><button type="button" class="btn-tonal" data-act="pdMehr">Weitere ${Math.min(std,mehr)} von ${mehr} anzeigen</button></div>`:"");
  return `${pdPfad()}<div class="pd-shop${pdBreit()?" mit-spalte":""}">${pdBreit()?`<aside class="pd-spalte" id="pdSpalte">${pdFacHtml(Fc)}</aside>`:""}<div class="pd-erg">${leiste}${inhalt}</div></div>`; }
/* Kopf wie Bibliothek und Aufträge: Suchfeld, rechts daneben der Ansicht-Schieber (Handy: Knopf im Suchfeld öffnet ein Menü) */
function produkteView(){ pdFdef(); pdFxOrt(); const b=nav.ber||null, an=pdAnsicht(b);
  if(!PD_VOLL&&b&&b!==pdBerReihe()[0]) pdLaden();
  const ph=typeof WIDE!=="undefined"&&!WIDE.matches?"Produkt, Hersteller, Artikel-Nr.":`${b?`In ${nav.g&&nav.g!=="*"?nav.g:PD_SORTIMENT[b]} suchen – `:""}Bezeichnung, Hersteller, Artikel- oder Sonepar-Nr.`;
  let sb=searchBar(ph,""); pdQSync(); if(PD_PILLEN.length) setTimeout(pdPillenNeu,0);
  sb=sb.replace('<div class="search','<div class="search pd-such'+(PD_PILLEN.length?" mit-pillen":"")).replace(/<input id="q"([^>]*?)value="[^"]*"/,(x,m)=>`<span class="pd-pillen">${pdPillenHtml()}</span><input id="pdq"${m}value="${esc(PD_TEXT)}"`);
  sb=sb.replace(/<\/div>\s*$/,`<button type="button" class="such-f such-ans" data-act="ansMenue" aria-label="Ansicht wechseln" title="Ansicht">${icon((PD_ANS.find(x=>x[0]===an)||PD_ANS[0])[1])}</button></div>`);
  return `<div class="narrow pd-seite${pdMitProdukten()?"":" ohne-ans"}"><div class="bib-kopf">${sb}<div class="seg ans-seg" role="group" aria-label="Ansicht">${pdAnsKn().map(([v,ic,t])=>`<button data-act="pdAnsicht" data-v="${v}" aria-pressed="${an===v}" title="${t}">${icon(ic)}</button>`).join("")}</div></div><div id="res">${pdListe()}</div></div>`; }
/* Filter am Handy/Tablet: eigenes Blatt, wirkt sofort */
function pdFilterDlg(){ const B=pdBasis(); dialog("Filter",`<div id="pdFxDlg" class="pd-fdlg">${pdFacHtml(pdFacetten(B))}</div>`,`<button class="btn-text" data-act="pdFxAlleWeg">Alle löschen</button><span style="flex:1"></span><button class="btn-tonal" data-act="cancel" id="pdFxZu">${B.filter(p=>pdPasst(p)).length} Produkte anzeigen</button>`,{breit:true}); }
function pdFxNeu(){ const d=document.getElementById("pdFxDlg"); if(d){ const B=pdBasis(); d.innerHTML=pdFacHtml(pdFacetten(B)); const z=document.getElementById("pdFxZu"); if(z) z.textContent=`${B.filter(p=>pdPasst(p)).length} Produkte anzeigen`; } pdNeuZeichnen(); }
const pdFab=()=>["pdNeu","Produkt","add"];   /* Material dürfen alle anlegen */
/* ===== Steckbrief (1.67.0, Max 01.12.2026): Bild + Kennwerte oben, Links nach außen, Technische Daten, Bestellnummern,
   Varianten (gleicher Hersteller, gleiche Baureihe) und Alternativen (gleiche Kategorie, andere Hersteller), wo verbaut ===== */
/* Herstellerseiten nur mit geprüftem Adressmuster (se.com, new.abb.com); sonst Websuche */
const PD_HERST_URL={Schneider:nr=>`https://www.se.com/de/de/product/${encodeURIComponent(nr)}/`,ABB:nr=>`https://new.abb.com/products/${encodeURIComponent(nr)}`};
const pdSuche=q=>`https://www.google.com/search?q=${encodeURIComponent(q)}`;
function pdLinks(p){ const e=p.knx, w=p.wb, nr=(w&&w.artnr)||p.nr||"", ds=((w&&String(w.quelle||"").match(/https?:\/\/\S+/))||[])[0]||(e&&e.q)||"";
  const a=p.gk&&typeof GK_MAP!=="undefined"?GK_MAP.get(p.gk):null;
  return {nr,ds,dsSuche:!ds&&p.h&&nr?pdSuche(`${p.h} ${nr} Datenblatt`):"",herst:p.h&&nr&&PD_HERST_URL[p.h]?PD_HERST_URL[p.h](nr):"",web:pdSuche([p.h,nr||p.name].filter(Boolean).join(" ")),grafik:a&&a.provenance&&a.provenance.sourceUrl||""}; }
/* Baureihe: aus dem Gerätekatalog (serie), sonst erster Teil der Bezeichnung */
const pdSerie=p=>p.serie||String(p.name||"").split(/\s+/)[0]||"";
function pdVerwandte(p){ const A=pdAlle(), s=pdSerie(p);
  const varianten=s?A.filter(x=>x!==p&&x.h===p.h&&pdSerie(x)===s&&x.kat===p.kat).slice(0,24):[];
  const alt=A.filter(x=>x!==p&&x.kat===p.kat&&x.h!==p.h&&(p.te==null||x.te==null||x.te===p.te)&&(!p.eig||!x.eig||((!p.eig.in||x.eig.in===p.eig.in)&&(!p.eig.pol||x.eig.pol===p.eig.pol)))).slice(0,8);
  return {varianten,alt}; }
const pdMini=(p,extra)=>`<button type="button" class="pd-mini" data-act="pdAuf" data-id="${esc(p.id)}"><span class="pd-minib pd-bild">${pdBild(p,true)}</span><span class="pd-minit"><b>${esc(p.name)}</b><small>${esc([extra,[p.h,p.nr].filter(Boolean).join(" · ")||pdFakten(p)].filter(Boolean).join(" · "))}</small></span></button>`;
/* Eigenschaften eines Bauteils als [Name, Wert] (für Kennwerte und Technische Daten) */
function pdEigenschaften(p){ return PD_FAC.filter(f=>!["ber","kat","h","st","einheit"].includes(f[0])).map(f=>{ const W=pdFacW(f,p); return W.length?[f[1],W.map(v=>pdFacT(f,v)).join(", ")]:null; }).filter(Boolean); }
/* ===== Produktseite (1.69.0): aufgebaut wie im Großhändler-Shop =====
   oben Pfad; links großes Bild, rechts Hersteller, Bezeichnung, Artikelnummer, Kennwerte, Aktionen;
   darunter Technische Daten | Bestellnummern + wo verbaut; dann Varianten der Baureihe und Alternativen */
function pdZulMerken(id){ try{ if((META.pdZul||[])[0]===id) return; META.pdZul=[id,...(META.pdZul||[]).filter(x=>x!==id)].slice(0,12); metaSave(); }catch(e){} }
function produktView(p){ pdZulMerken(p.id); const e=p.knx, w=p.wb, L=pdLinks(p), {varianten,alt}=pdVerwandte(p), E=pdEigenschaften(p), kx=e&&typeof kxkBusKurz==="function";
  const B=(p.ber||[])[0], b0=pdBerReihe().find(x=>(p.ber||[]).includes(x))||B, g0=b0&&PD_GR_K[b0]?pdObergruppe(p,b0):null;
  const pfad=`<nav class="pd-pfad" aria-label="Pfad"><button type="button" data-act="pdOrt">Produkte</button>${icon("chev")}${b0?`<button type="button" data-act="pdOrt" data-ber="${b0}">${esc(PD_SORTIMENT[b0]||b0)}</button>${icon("chev")}`:""}${g0?`<button type="button" data-act="pdOrt" data-ber="${b0}" data-g="${esc(g0)}">${esc(g0)}</button>${icon("chev")}`:""}<b>${esc(p.kat||p.name)}</b></nav>`;
  const z=(l,v)=>v!=null&&v!==""&&v!==false?`<div class="iz"><span>${esc(l)}</span><b>${esc(String(v))}</b></div>`:"";
  const tech=[z("Hersteller",p.h),z("Artikelnummer",L.nr),z("Bezeichnung",p.name),z("Kategorie",p.kat),z("Baureihe",p.serie),
    ...E.map(([l,v])=>z(l,v)),z("Montage",!e&&p.te?"Hutschiene":""),z("Breite (mm)",p.te?`${pdZ(Math.round(p.te*18))} mm`:""),
    z("Busstrom (Datenblatt)",kx?kxkBusKurz(e):""),z("Ladepunkte",w&&w.lps),z("DC-6-mA-Erkennung",w&&w.dc6),z("Anschluss",w&&w.anschluss),z("Einheit",(p.ber||[]).includes("material")?p.einheit||"Stück":""),
    z("Sortimente",(p.ber||[]).map(x=>PD_SORTIMENT[x]||x).join(", "))].join("");
  const kurz=E.slice(0,6);
  const nrn=[[`${p.h||"Hersteller"}`,L.nr],...(p.nrn||[]).map(n=>[n.bei,n.nr])].filter(x=>x[1]);
  const Q=[e&&"KNX-Katalog",p.gk&&(p.gkSerie?"Gerätekatalog (Bild der Baureihe)":"Gerätekatalog"),p.mat&&(p.mat.firma?"Firmen-Materialliste":"Materialliste"),p.net&&"Netzwerk-Katalog",w&&"Wallbox-Katalog",p.eigenNeu&&"von uns angelegt"].filter(Boolean);
  const wer=p.geaendert?`Geändert${p.geaendert.by&&p.geaendert.by.name?` von ${p.geaendert.by.name}`:""}${p.geaendert.at?` am ${new Date(p.geaendert.at).toLocaleDateString("de-DE")}`:""}`:"";
  const notiz=[e&&e.info,w&&w.notiz,p.notiz].filter(Boolean);
  const host=u=>{ try{ return new URL(u).hostname.replace(/^www\./,""); }catch(x){ return ""; } };
  const qa=(href,ic,t,act,attr)=>href?`<a class="qa" href="${esc(href)}" target="_blank" rel="noopener"><span class="qa-ic">${icon(ic)}</span><span>${esc(t)}</span></a>`:`<button type="button" class="qa" data-act="${act}" ${attr||""}><span class="qa-ic">${icon(ic)}</span><span>${esc(t)}</span></button>`;
  /* Schnellknöpfe wie beim Kunden (Anrufen, E-Mail, Route): rund, rot, je ein eigenes Symbol (Max 02.12.2026) */
  const akt=[L.ds||L.dsSuche?qa(L.ds||L.dsSuche,"doc","Datenblatt"):"",L.herst?qa(L.herst,"globe","Hersteller"):"",qa(L.web,"search","Websuche"),
    e&&typeof kxkVon==="function"?qa("","kxkKat","KNX-Katalog","kxkAuf",`data-id="${esc(e.id)}"`):"",
    p.net&&typeof ecRkKat==="function"?qa("","ecNetz","Netzwerk","ecKatAuf",`data-id="${esc(p.net.id)}"`):"",
    pdDarfP(p)?qa("","edit","Bearbeiten","pdBearb",`data-id="${esc(p.id)}"`):""].filter(Boolean).join("");
  const unter=v=>{ const d=pdEigenschaften(v).filter(([l,x])=>!E.some(([l2,x2])=>l2===l&&x2===x)).map(x=>x[1]); return d.slice(0,3).join(" · "); };
  return `<div class="pd-seite2">${pfad}
    <div class="pd-held">
      <div class="pd-hbild pd-gross${p.gkDatei||p.bild||p.knx||p.net?"":" leer"}">${pdBild(p)}${p.bildAehnlich?`<span class="pd-aehnlich">Abbildung ähnlich</span>`:""}</div>
      <div class="pd-hinfo">
        <div class="pd-hmarke">${esc(p.h||"Ohne Hersteller")}</div>
        <h1 class="pd-hname">${esc(p.name)}</h1>
        ${L.nr?`<div class="pd-hnr"><span>Art.-Nr. <b>${esc(L.nr)}</b></span><button type="button" class="icon-btn" data-act="pdKopier" data-v="${esc(L.nr)}" title="Kopieren" aria-label="Artikelnummer kopieren">${icon("copy")}</button></div>`:""}
        <div class="pd-dchips">${p.kat?`<span class="pd-tag">${esc(p.kat)}</span>`:""}${(p.ber||[]).map(x=>`<span class="pd-tag leise">${esc(PD_SORTIMENT[x]||x)}</span>`).join("")}${p.aus?`<span class="pd-tag warn">Ausgeblendet</span>`:""}${p.eigenNeu?`<span class="pd-tag leise">Von uns angelegt</span>`:p.geaendert?`<span class="pd-tag leise">Von uns geändert</span>`:""}</div>
        ${kurz.length?`<dl class="pd-hfakten">${kurz.map(([l,v])=>`<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`:""}
        <div class="qa-row pd-qa">${akt}</div>
      </div>
    </div>
    ${p.aus?`<p class="pd-hinweis">${icon("info")}<span>Ausgeblendet – erscheint in keinem Bereich der Apps.</span></p>`:""}
    <div class="pd-unten">
      <div>${notiz.length?`<section class="pd-karte pd-text"><h3>Hinweise</h3>${notiz.map(t=>`<p>${esc(t)}</p>`).join("")}</section>`:""}
        <section class="pd-karte"><h3>Technische Daten</h3><div class="pd-tech">${tech}</div></section></div>
      <div>${nrn.length?`<section class="pd-karte"><h3>Bestellnummern</h3>${nrn.map(([bei,nr])=>`<div class="pd-nr"><span>${esc(bei)}</span><b>${esc(nr)}</b><button type="button" class="icon-btn" data-act="pdKopier" data-v="${esc(nr)}" title="Kopieren" aria-label="${esc(bei)}-Nummer kopieren">${icon("copy")}</button></div>`).join("")}</section>`:""}
        <section class="pd-karte pd-fund">${pdFundHtml(p)}</section></div>
    </div>
    ${varianten.length?`<section class="pd-karte"><h3>Varianten <small>${esc(p.h)} ${esc(pdSerie(p))} · ${varianten.length+1} in dieser Baureihe</small></h3><div class="pd-minis">${varianten.map(v=>pdMini(v,unter(v))).join("")}</div></section>`:""}
    ${alt.length?`<section class="pd-karte"><h3>Alternativen <small>gleiche Kategorie und Kennwerte, andere Hersteller</small></h3><div class="pd-minis">${alt.map(v=>pdMini(v)).join("")}</div></section>`:""}
    <p class="pd-herkunft">Daten aus: ${esc(Q.join(", ")||"–")}${L.grafik?` · <a href="${esc(L.grafik)}" target="_blank" rel="noopener">Quelle der Grafik</a>`:""}${wer?` · ${esc(wer)}`:""}</p>
  </div>`; }
/* ---- Wo verbaut (1.64.0): jede App meldet ihre Fundstellen an (Verteiler, KNX, Netzwerk, Prüfungen, Baustellen) ----
   PD_FUND.push(p => {titel, ic, n, zeilen:[html]} | null) – n = Anzahl verbauter Teile */
const PD_FUND=[];
const pdFundZeile=(ic,kopf,text,act,attr)=>`<div class="li" role="button" tabindex="0" data-act="${esc(act)}" ${attr||""}><span class="av">${icon(ic)}</span><span class="lt"><span class="h">${esc(kopf)}</span><span class="s">${esc(text)}</span></span>${icon("chev")}</div>`;
function pdFundstellen(p){ const G=[]; PD_FUND.forEach(f=>{ try{ const g=f(p); if(g&&g.zeilen&&g.zeilen.length) G.push(g); }catch(e){ console.warn("Fundstellen",e); } }); return G; }
/* Wo verbaut (1.72.0, Max 02.12.2026): statt der Kundenliste ein kleines Balkendiagramm – wie oft wir es je Monat eingebaut haben
   (letzte 12 Monate, Datum = Anlage des Verteilers/Projekts bzw. Übergabe/Prüfung). Die einzelnen Stellen gibt es aufklappbar darunter. */
const PD_MON=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
function pdFundHtml(p){ const G=pdFundstellen(p), n=G.reduce((s,g)=>s+(g.n||g.zeilen.length),0);
  if(!G.length) return `<div class="sec-lbl">Wo verbaut</div><p class="meta pd-nirgends">${PD_FUND.length?"In dieser App noch nirgends verbaut.":"In dieser App wird nichts verbaut."}</p>`;
  const jetzt=new Date(), M=[]; for(let i=11;i>=0;i--){ const d=new Date(jetzt.getFullYear(),jetzt.getMonth()-i,1); M.push({j:d.getFullYear(),m:d.getMonth(),n:0}); }
  let vorher=0; G.forEach(g=>(g.zeit||[]).forEach(([t,k])=>{ const d=new Date(t||0); const x=M.find(z=>z.j===d.getFullYear()&&z.m===d.getMonth()); if(x) x.n+=+k||0; else vorher+=+k||0; }));
  const max=Math.max(1,...M.map(x=>x.n)), mitZeit=M.some(x=>x.n);
  const balken=mitZeit?`<div class="pd-chart" role="img" aria-label="Eingebaut je Monat">${M.map(x=>`<div class="pd-bar${x.n?"":" null"}" title="${PD_MON[x.m]} ${x.j}: ${x.n}×"><span class="pd-barw">${x.n||""}</span><i style="height:${x.n?Math.max(6,Math.round(x.n/max*100)):0}%"></i><small>${PD_MON[x.m].slice(0,x.m===0?3:1)}${x.m===0?` ${String(x.j).slice(2)}`:""}</small></div>`).join("")}</div>`:"";
  const teile=G.map(g=>`${esc(g.titel)} ${g.n||g.zeilen.length}×`).join(" · ");
  return `<div class="sec-lbl">Wo verbaut</div>
    <div class="pd-vb"><div class="pd-vbz"><b>${n}×</b><span>bei uns eingebaut</span><small>${teile}${vorher?` · ${vorher}× früher`:""}</small></div>${balken}</div>
    <div class="pd-fliste">${G.map(g=>`<div class="pd-fg"><div class="pd-fk">${icon(g.ic)}<span>${esc(g.titel)}</span><small>${g.n||g.zeilen.length}×</small></div>${listOf(g.zeilen.slice(0,40))}${g.zeilen.length>40?`<p class="meta">… und ${g.zeilen.length-40} weitere</p>`:""}</div>`).join("")}</div>
    <button type="button" class="btn-text pd-fauf" data-act="pdFundAuf">${icon("chev")}<span>Wo genau? ${G.reduce((s,g)=>s+g.zeilen.length,0)} Stellen anzeigen</span></button>`; }
/* ---- Bearbeiten (Admin und Entwickler) ---- */
let PD_ED=null;
function pdBearbDlg(id){ const p=id?pdAlle({mitAus:true}).find(x=>x.id===id):null, voll=pdDarf();
  if(p&&!pdDarfP(p)){ toast("Zum Ändern bitte anmelden"); return; }
  PD_ED={id:p?p.id:null,ber:voll?[...((p&&p.ber)||[])]:["material"]}; const v=k=>p&&p[k]!=null?String(p[k]).replace(/^(\d+)\.(\d+)$/,"$1,$2"):"", nr=b=>{ const n=p&&(p.nrn||[]).find(x=>x.bei===b); return n?n.nr:""; };
  dialog(p?"Produkt bearbeiten":"Neues Produkt",`<div class="fg1 pd-ed">
    <div class="pd-2">${tf("pdH","Hersteller",v("h"),{form:true,ph:"z. B. Hager"})}${tf("pdNr","Artikelnummer",v("nr"),{form:true,ph:"z. B. MBN116"})}</div>
    ${tf("pdName","Bezeichnung",v("name"),{form:true,ph:"z. B. LS-Schalter B16 1-polig"})}${tf("pdKat","Kategorie",v("kat"),{form:true,ph:"z. B. Leitungsschutzschalter"})}
    <div class="lbl">Bereiche – wo das Produkt erscheint</div><div class="kxk-f pd-ber">${PD_BER.filter(([b])=>voll||b==="material").map(([b,t])=>`<button type="button" class="kxk-c chip" data-act="pdBer" data-v="${b}" aria-pressed="${PD_ED.ber.includes(b)}">${t}</button>`).join("")}</div>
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
  if(!p){ const id=h&&nr?`${h}:${nr}`:`eigen:${uid()}`; if(pdAlle({mitAus:true}).some(x=>x.id===id||(h&&nr&&x.h===h&&pdKeyNr(x.nr)===pdKeyNr(nr)))){ toast("Dieses Produkt gibt es schon – bitte dort bearbeiten"); return; }
    pdSpeichern(id,r=>{ r.neu=true; r.p={...w}; Object.keys(r.p).forEach(k=>{ if(r.p[k]===""||(Array.isArray(r.p[k])&&!r.p[k].length)) delete r.p[k]; }); });
    closeOverlays(); toast("Produkt angelegt – gilt in allen Apps"); if(pdIos()) pdBlatt(id); else go({v:"produkt",id}); return; }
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
function produkteEinstieg(){ const n=PD_VOLL?pdAlle().length:(PD_INLINE&&PD_INLINE.n)||0, b0=pdBerReihe()[0];
  return `<section class="card pd-ein"><button type="button" class="pd-einz" data-act="pdSeite"><span class="pd-einl">${icon("pdBauteil")}</span><span class="pd-eint"><b>Produktdatenbank</b><small>${n?n.toLocaleString("de-DE")+" Bauteile – ":""}Verteiler, KNX, Wallboxen, Netzwerk und Material</small></span>${icon("chev")}</button></section>`; }
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act^="pd"]'); if(!b) return; const a=b.dataset.act; if(!/^pd[A-Z]/.test(a)) return; ev.stopPropagation(); ev.preventDefault();
  if(a==="pdSeite"){ PD_LIMIT={}; query=""; go({v:"produkte"}); scrollTo(0,0); return; }
  if(a==="pdAuf"&&typeof blattStapelAn==="function"&&blattStapelAn()){ const p=pdVon(b.dataset.id); if(p) blattSeite(p.name,()=>`<div class="pd-blatt">${produktView(p)}</div>`); return; }   /* im Produkte-Blatt weiter im Blatt */
  if(a==="pdBlSort"){ pdBlSort(b.dataset.ber); return; }
  if(a==="pdBlGr"){ const be=b.dataset.ber, g=b.dataset.g; PD_BL_H=""; blattSeite(g,()=>`<div class="pdbl" data-ber="${esc(be)}" data-g="${esc(g)}"><div class="pdbl-res">${pdBlKacheln(pdAlle({bereich:be}).filter(p=>pdObergruppe(p,be)===g))}</div></div>`); return; }
  if(a==="pdBlH"){ PD_BL_H=b.dataset.h||""; const w=b.closest(".pdbl"), r=w&&w.querySelector(".pdbl-res"); if(r){ const be=w.dataset.ber, g=w.dataset.g, q=w.querySelector(".pdbl-q"); r.innerHTML=pdBlKacheln(pdBlFilter(be,g,q?q.value:"")); } return; }
  if(a==="pdAuf"&&pdIos()){ pdBlatt(b.dataset.id); return; }   /* iPhone: Produkt als Irrgang-Blatt (Max 17.12.2026) */
  if(a==="pdAuf"){ if(typeof closeOverlays==="function") closeOverlays(); go({v:"produkt",id:b.dataset.id,von:{...nav}}); scrollTo(0,0); return; }
  if(a==="pdKopier"){ const v=b.dataset.v; try{ navigator.clipboard.writeText(v).then(()=>toast(`${v} kopiert`),()=>toast(v)); }catch(x){ toast(v); } return; }
  if(a==="pdOrt"){ const ber=b.dataset.ber||undefined, g=b.dataset.g||undefined; if(!ber&&!b.dataset.q) query="";
    if(nav.v!=="produkte"||nav.ber!==ber||nav.g!==g) go({v:"produkte",...(ber?{ber}:{}),...(g?{g}:{})}); else render(); scrollTo(0,0); return; }
  if(a==="pdPilleWeg"){ PD_PILLEN.splice(+b.dataset.i,1); query=pdQZus(); PD_LIMIT={}; pdPillenNeu(); pdResNeu(); const i=document.getElementById("pdq"); if(i) i.focus(); return; }
  if(a==="pdFundAuf"){ const w=b.parentElement; const auf=w.classList.toggle("pd-f-offen"); b.querySelector("span").textContent=auf?"Weniger anzeigen":`Wo genau? ${w.querySelectorAll(".pd-fliste .li").length} Stellen anzeigen`; return; }
  if(a==="pdHerst"){ query=b.dataset.h; PD_TS={k:"rel",auf:true}; PD_LIMIT={}; render(); scrollTo(0,0); return; }
  if(a==="pdMehr"){ const ans=pdAnsicht(nav.ber), std=ans==="tabelle"?100:ans==="kacheln"?48:60; PD_LIMIT["*"]=(PD_LIMIT["*"]||std)+std; pdNeuZeichnen(); return; }
  if(a==="pdAnsicht"){ const k=nav.ber||"*"; if(pdAnsicht(nav.ber)===b.dataset.v) return; META.pdA={...(META.pdA||{}),[k]:b.dataset.v}; metaSave(); PD_LIMIT={}; render(); return; }
  if(a==="pdFx"){ const k=b.dataset.k, v=b.dataset.v, V=PD_FX[k]||[]; PD_FX={...PD_FX,[k]:V.includes(v)?V.filter(x=>x!==v):[...V,v]}; if(!PD_FX[k].length) delete PD_FX[k]; PD_LIMIT={}; pdFxNeu(); return; }
  if(a==="pdFxWeg"){ delete PD_FX[b.dataset.k]; PD_LIMIT={}; pdFxNeu(); return; }
  if(a==="pdFxAlleWeg"){ PD_FX={}; PD_LIMIT={}; pdFxNeu(); return; }
  if(a==="pdFxMehr"){ const k=b.dataset.k; PD_FX_MEHR.has(k)?PD_FX_MEHR.delete(k):PD_FX_MEHR.add(k); pdFxNeu(); return; }
  if(a==="pdFilterDlg"){ pdFilterDlg(); return; }
  if(a==="pdSortMenue"){ const L=pdBasis(), Z=PD_FAC.filter(f=>f[4]&&L.some(p=>pdFacW(f,p).length)), r=b.getBoundingClientRect();
    (pdIos()?(x,y,I)=>iosMenu(r,I.map(i=>({t:i.t,an:i.an,fn:i.fn}))):kontextMenu)(r.left,r.bottom,[...(String(query||"").trim()?[["rel","Relevanz"]]:[]),["name","Bezeichnung"],["h","Hersteller"],["nr","Artikelnummer"],...Z.map(f=>[f[0],f[1]])].map(([k,t])=>({t:`${t}${PD_TS.k===k?(PD_TS.auf?" (aufsteigend)":" (absteigend)"):""}`,ic:"vgSort",an:PD_TS.k===k,fn:()=>{ PD_TS=PD_TS.k===k&&k!=="rel"?{k,auf:!PD_TS.auf}:{k,auf:true}; pdNeuZeichnen(); }}))); return; }
  if(a==="pdNeu"){ pdBearbDlg(null); return; }
  if(a==="pdBearb"){ pdBearbDlg(b.dataset.id); return; }
  if(a==="pdBer"&&PD_ED){ const v=b.dataset.v; PD_ED.ber=PD_ED.ber.includes(v)?PD_ED.ber.filter(x=>x!==v):[...PD_ED.ber,v]; b.setAttribute("aria-pressed",PD_ED.ber.includes(v)); return; }
  if(a==="pdOk"&&PD_ED){ pdOk(); return; }
  if(a==="pdAus"&&PD_ED){ const p=pdAlle({mitAus:true}).find(x=>x.id===PD_ED.id); if(!p) return; pdSpeichern(p.id,r=>{ r.aus=!p.aus; }); closeOverlays(); toast(p.aus?"Wieder eingeblendet":"Ausgeblendet – erscheint in keinem Bereich mehr"); render(); return; }
  if((a==="pdZurueck"||a==="pdWeg")&&PD_ED){ pdSpeichern(PD_ED.id,r=>{ r.weg=true; }); closeOverlays();
    if(a==="pdWeg"){ toast("Produkt gelöscht"); go({v:"produkte"}); } else { toast("Wieder wie in den Grunddaten"); render(); } return; }
  if(a==="pdWahlW"&&PD_WAHL){ const p=pdVon(b.dataset.id), fn=PD_WAHL.fn; if(!PD_WAHL.zurueck) closeOverlays(); PD_WAHL=null; if(p&&fn) fn(p); return; }
  if(a==="pdWahlZur"&&PD_WAHL){ const z=PD_WAHL.zurueck; PD_WAHL=null; z(); return; } },true);

/* ===== Produkte am iPhone (Max 17.12.2026): Produkt öffnet als Irrgang-Blatt; tippt man darin auf eine Variante/Alternative, wechselt nur der Inhalt ===== */
const pdIos=()=>(typeof kdListeIos==="function"&&kdListeIos())||(typeof IOS_BLATT!=="undefined"&&IOS_BLATT&&innerWidth<744&&typeof dialog==="function");   /* Übersicht und Baustelle (beide haben das Irrgang-Blatt) */
function pdBlatt(id){ const p=pdVon(id); if(!p) return; const d=document.getElementById("dlg"), da=d&&!d.hidden&&d.querySelector(".pd-blatt");
  if(da){ da.innerHTML=produktView(p); const t=d.querySelector(".bl-kopf b"); if(t) t.textContent=p.name; const sc=d.querySelector(".db"); if(sc) sc.scrollTop=0; return; }
  dialog(p.name,`<div class="pd-blatt">${produktView(p)}</div>`,"",{blatt:true}); }

/* ===== Produkte als Blatt mit Unterseiten (Max 18.12.2026: „das soll in den Blättern weitergehen“) =====
   Sortimente → (Gruppen) → Produkte → Produkt, alles im selben Irrgang-Blatt (blattSeite aus blatt.js), Zurück-Pfeil oben links. */
const PD_BL_ANS={v:"kacheln"};   /* Sortimente als große Kacheln, zwei pro Reihe (Max 18.12.2026: Variante B) */
function pdBlattStart(){ blattStart("Produkte",pdBlS0); }
function pdBlS0(){ const R=pdBerReihe();
  const z=b=>{ const f=PD_SORT_BILD[b], n=pdAlle({bereich:b}).length, bild=f?pdGrImg(f):icon("pdKarton");
    if(PD_BL_ANS.v==="kacheln") return `<button type="button" class="pdbl-k" data-act="pdBlSort" data-ber="${esc(b)}"><span class="pdbl-kb">${bild}</span><span class="pdbl-kt"><b>${esc(PD_SORTIMENT[b]||b)}</b><small>${n.toLocaleString("de-DE")} Produkte</small></span></button>`;
    if(PD_BL_ANS.v==="banner") return `<button type="button" class="pdbl-bn" data-act="pdBlSort" data-ber="${esc(b)}"><span class="pdbl-bnb">${bild}</span><span class="pdbl-bnt"><b>${esc(PD_SORTIMENT[b]||b)}</b><small>${esc(PD_SORT_TXT[b]||"")}</small></span><span class="pdbl-bnn">${n.toLocaleString("de-DE")}</span>${icon("chev")}</button>`;
    return `<div class="vh-r pdbl-r" data-act="pdBlSort" data-ber="${esc(b)}" role="button" tabindex="0"><span class="pdbl-rb">${bild}</span><span class="vh-t"><b>${esc(PD_SORTIMENT[b]||b)}</b><span>${esc(PD_SORT_TXT[b]||"")}</span></span><span class="vh-z">${n.toLocaleString("de-DE")}</span>${icon("chev")}</div>`; };
  const inhalt=PD_BL_ANS.v==="kacheln"?`<div class="pdbl-kgrid">${R.map(z).join("")}</div>`:PD_BL_ANS.v==="banner"?`<div class="pdbl-bns">${R.map(z).join("")}</div>`:`<div class="ev-gr">${R.map(z).join("")}</div>`;
  return `<div class="fg1 ios-form pdbl"><p class="sup ios-k">Sortimente</p>${inhalt}</div>`; }
function pdBlSort(b){ blattSeite(PD_SORTIMENT[b]||b,()=>{ const L=pdAlle({bereich:b});
  const such=`<div class="search pdbl-such">${icon("search")}<input type="search" class="pdbl-q" data-ber="${esc(b)}" placeholder="In ${esc(PD_SORTIMENT[b]||b)} suchen" autocomplete="off"></div>`;
  if(!PD_GR_K[b]){ PD_BL_H=""; return `<div class="pdbl" data-ber="${esc(b)}">${such}<div class="pdbl-res">${pdBlKacheln(L)}</div></div>`; }
  const G=new Map(); L.forEach(p=>{ const g=pdObergruppe(p,b)||"Sonstiges"; if(!G.has(g)) G.set(g,[]); G.get(g).push(p); });   /* Gruppen als Kacheln mit Beispielbild (Max 18.12.2026: wie bei den Wallboxen) */
  return `<div class="pdbl">${such}<div class="pdbl-res"><p class="sup ios-k pdbl-hk">Gruppen</p><div class="pdbl-kgrid">${[...G].sort((x,y)=>y[1].length-x[1].length).map(([g,X])=>{ const bsp=X.find(p=>p.bild||p.gkDatei)||X[0];
    return `<button type="button" class="pdbl-k" data-act="pdBlGr" data-ber="${esc(b)}" data-g="${esc(g)}"><span class="pdbl-kb pd-bild">${pdBild(bsp)}</span><span class="pdbl-kt"><b>${esc(g)}</b><small>${X.length.toLocaleString("de-DE")} Produkte</small></span></button>`; }).join("")}</div></div></div>`;}); }
function pdBlListe(L,ohneHuelle){ const h=L.length?`<div class="list pd-l pdbl-l">${L.slice(0,200).map(p=>pdZeile(p)).join("")}</div>${L.length>200?`<p class="meta">Die ersten 200 von ${L.length.toLocaleString("de-DE")} – mit der Suche eingrenzen.</p>`:""}`:`<p class="meta">Nichts gefunden.</p>`;
  return ohneHuelle?h:`<div class="pdbl">${h}</div>`; }
/* Produkte eines Sortiments im Blatt (Max 18.12.2026: „nicht nach Hersteller sortierbar, Bilder katastrophal“):
   Hersteller als wischbare Pillen zum Eingrenzen, darunter je Hersteller ein Abschnitt mit großen Kacheln (Bild oben) wie auf der Produkte-Seite */
let PD_BL_H="";
function pdBlFilter(b,g,qq){ const q=suNorm(String(qq||"").trim()), W=q?q.split(/\s+/):[];
  return pdAlle({bereich:b}).filter(p=>(!g||pdObergruppe(p,b)===g)&&(!W.length||(t=>W.every(w=>t.includes(w)))(suNorm([p.name,p.h,p.nr,p.serie].filter(Boolean).join(" "))))); }
function pdBlKacheln(L){ const H=new Map(); L.forEach(p=>{ const h=p.h||"Ohne Hersteller"; if(!H.has(h)) H.set(h,[]); H.get(h).push(p); });
  const hs=[...H.keys()].sort((a,b)=>a.localeCompare(b,"de")); if(PD_BL_H&&!H.has(PD_BL_H)) PD_BL_H="";
  const chips=hs.length>1?`<div class="chips pdbl-chips"><button type="button" class="chip" data-act="pdBlH" data-h="" aria-pressed="${!PD_BL_H}">Alle ${L.length}</button>${hs.map(h=>`<button type="button" class="chip" data-act="pdBlH" data-h="${esc(h)}" aria-pressed="${PD_BL_H===h}">${esc(h)} ${H.get(h).length}</button>`).join("")}</div>`:"";
  if(!L.length) return `<p class="meta">Nichts gefunden.</p>`;
  const nm=(a,b)=>a.name.localeCompare(b.name,"de",{numeric:true});
  return chips+(PD_BL_H?[PD_BL_H]:hs).map(h=>`<p class="sup ios-k pdbl-hk">${esc(h)} · ${H.get(h).length}</p><div class="katgrid pdbl-grid">${H.get(h).sort(nm).map(pdKachel).join("")}</div>`).join(""); }
document.addEventListener("input",e=>{ const i=e.target.closest&&e.target.closest(".pdbl-q"); if(!i) return; const b=i.dataset.ber, q=suNorm(i.value.trim()), r=i.closest(".pdbl").querySelector(".pdbl-res"); if(!r) return;
  if(!q){ const S=BL_ST[BL_ST.length-1]; const tmp=document.createElement("div"); tmp.innerHTML=S.f(); const nr=tmp.querySelector(".pdbl-res"); if(nr) r.innerHTML=nr.innerHTML; return; }
  r.innerHTML=pdBlKacheln(pdBlFilter(b,"",i.value)); });
