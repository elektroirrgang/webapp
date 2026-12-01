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
/* Liste neu zeichnen, ohne dass die Seite springt */
function pdNeuZeichnen(){ const r=document.getElementById("res"); if(!r){ render(); return; } const y=scrollY; r.innerHTML=pdListe(); scrollTo(0,y); const f=document.querySelector(".such-f"); if(f&&typeof fAktiv==="function") f.classList.toggle("an",fAktiv("pd")); }
Object.assign(IC,{pdListe1:"M19 13H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2zm0 6H5v-4h14v4zm0-16H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 6H5V5h14v4z",pdKachel1:"M3 3v8h8V3H3zm6 6H5V5h4v4zm-6 4v8h8v-8H3zm6 6H5v-4h4v4zm4-16v8h8V3h-8zm6 6h-4V5h4v4zm-6 4v8h8v-8h-8zm6 6h-4v-4h4v4z",pdTab1:"M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 20H4v-4h4v4zm0-6H4v-4h4v4zm0-6H4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4z",pdAuf1:"M7 14l5-5 5 5H7z",pdExtern:"M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z",pdAb1:"M7 10l5 5 5-5H7z"});
/* ---- Seite „Produkte“ (Bibliothek): Suche + Filter, Kacheln, Steckbrief ---- */
/* ===== Katalog-Seite (1.65.0, Max 01.12.2026): passt sich der App an, Gruppen klappbar, drei Ansichten =====
   App → Startbereich und Reihenfolge der Bereichs-Chips (E-Check Verteiler, EVSE Wallbox, Baustelle Material, Übersicht alles).
   Ansichten: Liste (eine Zeile je Bauteil), Kacheln (Bild groß), Tabelle (nur PC, Spalten je Bereich, sortierbar).
   Ansicht je Bereich und offene Gruppen merkt sich jede App (META.pdA / META.pdOffen). */
const PD_APP=(PD_INLINE&&PD_INLINE.app)||"";
const PD_APP_BER={echeck:["verteiler","knx","netzwerk","material","wallbox"],evse:["wallbox","verteiler","material","knx","netzwerk"],baustelle:["material","verteiler","knx","netzwerk","wallbox"]};
const pdBerReihe=()=>PD_APP_BER[PD_APP]?[...PD_APP_BER[PD_APP],"alle"]:["alle","verteiler","knx","netzwerk","wallbox","material"];
const PD_ANS_STD={verteiler:"kacheln",wallbox:"kacheln"};   /* Bild zählt: Kacheln; sonst Liste */
const pdPC=()=>typeof matchMedia==="function"&&matchMedia("(min-width:900px)").matches;
const pdAnsicht=b=>{ const v=((typeof META!=="undefined"&&META.pdA)||{})[b]||PD_ANS_STD[b]||"liste"; return v==="tabelle"&&!pdPC()?"liste":v; };
/* Tabellenspalten je Bereich: [Schlüssel, Kopf, Wert, Zahl?] */
const pdNr=(p,b)=>((p.nrn||[]).find(n=>n.bei===b)||{}).nr||"";
const PD_SP={
  verteiler:[["te","TE",p=>p.te?pdZ(p.te):"",1],["son","Sonepar",p=>pdNr(p,"Sonepar")]],
  knx:[["kan","Kanäle",p=>p.kan||"",1],["ma","Busstrom",p=>p.ma!=null?pdZ(p.ma)+" mA":"",1],["te","TE",p=>p.te?pdZ(p.te):"",1],["mont","Montage",p=>p.knx?(p.knx.art==="reg"?"Hutschiene":p.knx.mont||"Extern"):""]],
  wallbox:[["kw","Leistung",p=>p.kw?p.kw+" kW":"",1],["ph","Phasen",p=>p.phasen||"",1],["lp","Ladepunkte",p=>p.wb&&p.wb.lps||"",1],["dc6","DC 6 mA",p=>p.wb&&p.wb.dc6||""]],
  netzwerk:[["he","HE",p=>p.he||"",1],["ports","Ports",p=>p.ports||"",1],["poe","PoE",p=>p.poe?"ja":""]],
  material:[["einheit","Einheit",p=>p.einheit||"Stück"],["son","Sonepar",p=>pdNr(p,"Sonepar")],["efg","EFG",p=>pdNr(p,"EFG")]],
  alle:[["ber","Bereiche",p=>(p.ber||[]).map(pdBerName).join(", ")],["te","TE",p=>p.te?pdZ(p.te):"",1]]};
let PD_LIMIT={}, PD_TS={k:"name",auf:true};
function pdFdef(){ if(FDEF.pd) return; const B0=pdBerReihe()[0];
  FDEF.pd={std:{sort:"name",grp:"kat",ber:B0,h:"alle",kat:"alle",st:"an"},ohne:["ber"],sort:[["name","Bezeichnung A–Z"],["nr","Artikelnummer A–Z"],["h","Hersteller A–Z"]],
  gruppen:[{k:"grp",t:"Gruppieren",opts:[["kat","Nach Kategorie"],["h","Nach Hersteller"],["keine","Nicht gruppieren"]]},
    {k:"h",t:"Hersteller",get opts(){ const b=fW("pd","ber"), Z=new Map(); pdAlle(b!=="alle"?{bereich:b}:null).forEach(p=>{ if(p.h) Z.set(p.h,(Z.get(p.h)||0)+1); }); return [["alle","Alle"],...[...Z].sort((a,b)=>b[1]-a[1]).slice(0,24).map(([h])=>[h,h])]; }},
    {k:"kat",t:"Kategorie",get opts(){ const b=fW("pd","ber"), h=fW("pd","h"), Z=new Map(); pdAlle(b!=="alle"?{bereich:b}:null).filter(p=>h==="alle"||p.h===h).forEach(p=>{ if(p.kat) Z.set(p.kat,(Z.get(p.kat)||0)+1); }); return [["alle","Alle"],...[...Z].sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k])=>[k,k])]; }},
    {k:"st",t:"Anzeigen",opts:[["an","Alle sichtbaren"],["eigen","Von uns geändert oder angelegt"],["aus","Ausgeblendete"]]}],
  liste:()=>pdListe()};
  if(typeof SU_LISTE!=="undefined") SU_LISTE.produkte=()=>pdListe(); }
function pdGefiltert(){ pdFdef(); const q=String(query||"").trim(), b=fW("pd","ber"), h=fW("pd","h"), k=fW("pd","kat"), st=fW("pd","st");
  return pdAlle({bereich:b!=="alle"?b:null,mitAus:st==="aus"}).filter(p=>(st!=="aus"||p.aus)&&(st!=="eigen"||p.geaendert||p.eigenNeu)&&(h==="alle"||p.h===h)&&(k==="alle"||p.kat===k)&&(!q||suPasst(q,p.such))); }
function pdKachel(p){ return `<button class="ktile${p.aus?" pd-aus":""}" data-act="pdAuf" data-id="${esc(p.id)}"><span class="ktile-bild pd-bild">${pdBild(p)}</span>
  <span class="ktile-t"><b>${esc(p.name)}</b><span>${esc(pdFakten(p)||p.kat||"")}</span><small>${esc([p.h,p.nr].filter(Boolean).join(" · ")||pdBerName((p.ber||[])[0]))}</small></span></button>`; }
/* Listenzeile: Bild klein, Bezeichnung, Hersteller · Nummer, rechts der wichtigste Wert des Bereichs */
function pdZeile(p,b){ const s0=(PD_SP[b]||PD_SP.alle).filter(s=>s[3]&&s[2](p))[0], w=s0?String(s0[2](p)):"", sp=w&&/^[\d.,]+$/.test(w)?`${w} ${s0[1]==="Kanäle"&&w==="1"?"Kanal":s0[1]}`:w;
  return `<button type="button" class="pd-z${p.aus?" pd-aus":""}" data-act="pdAuf" data-id="${esc(p.id)}"><span class="pd-zb pd-bild">${pdBild(p,true)}</span><span class="pd-zt"><b>${esc(p.name)}</b><small>${esc([[p.h,p.nr].filter(Boolean).join(" · "),pdFakten(p)].filter(Boolean).join(" · ")||p.kat||"")}</small></span>${sp?`<span class="pd-zw">${esc(String(sp))}</span>`:""}${icon("chev")}</button>`; }
function pdTabelle(L,b,f1,f2){ const S=[...(f1?[["gruppe","Gruppe",f1]]:[]),...(f2?[["kat","Kategorie",f2]]:[]),...(PD_SP[b]||PD_SP.alle)], kopf=(k,t,cls)=>`<th class="${cls||""}"><button type="button" data-act="pdTs" data-k="${k}" aria-pressed="${PD_TS.k===k}">${esc(t)}${PD_TS.k===k?icon(PD_TS.auf?"pdAuf1":"pdAb1"):""}</button></th>`;
  return `<div class="pd-tw"><table class="pd-t"><thead><tr><th class="pd-tbild"></th>${kopf("name","Bezeichnung")}${kopf("h","Hersteller")}${kopf("nr","Artikelnummer")}${S.map(s=>kopf(s[0],s[1],s[3]?"zahl":"")).join("")}</tr></thead><tbody>${L.map(p=>`<tr class="${p.aus?"pd-aus":""}" data-act="pdAuf" data-id="${esc(p.id)}"><td class="pd-tbild"><span class="pd-bild">${pdBild(p,true)}</span></td><td class="pd-tn">${esc(p.name)}</td><td>${esc(p.h||"")}</td><td class="pd-tnr">${esc(p.nr||"")}</td>${S.map(s=>`<td class="${s[3]?"zahl":""}">${esc(String(s[2](p)))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; }
function pdSortiert(L,b){ const so=fW("pd","sort"), T=pdAnsicht(b)==="tabelle", [g1,g2]=pdEbenen(b,fW("pd","grp")), S=[["gruppe","Gruppe",g1],["kat","Kategorie",p=>p.kat||""],...(PD_SP[b]||PD_SP.alle)], sp=T&&S.find(s=>s[0]===PD_TS.k), r=T&&!PD_TS.auf?-1:1;
  const wert=T?(sp?p=>sp[2](p):p=>p[PD_TS.k]||""):p=>so==="nr"?p.nr||"":so==="h"?(p.h||"")+" "+p.name:p.name, zahl=T&&sp&&sp[3];
  return L.slice().sort((x,y)=>{ const a=wert(x), c=wert(y); if(a===""&&c!=="") return 1; if(c===""&&a!=="") return -1;
    return r*(zahl?(parseFloat(String(a).replace(",","."))||0)-(parseFloat(String(c).replace(",","."))||0):String(a).localeCompare(String(c),"de",{numeric:true})); }); }
/* Gruppen: Obergruppe je Bereich (aus den Grunddaten, gr), darin Kategorien. Selbst angelegte Bauteile landen über ihre Kategorie
   in derselben Obergruppe wie gleichartige; bei „nach Hersteller“: Hersteller › Kategorie. */
const PD_GR_K={verteiler:"v",knx:"k",material:"m"};
let PD_KG=null, PD_KG_V=-1;
function pdObergruppe(p,b){ const k=PD_GR_K[b]; if(p.gr&&p.gr[k]) return p.gr[k]; const v=pdVersion();
  if(!PD_KG||PD_KG_V!==v){ PD_KG={}; pdAlle({mitAus:true}).forEach(x=>{ if(x.gr) Object.entries(x.gr).forEach(([kk,g])=>{ (PD_KG[kk]=PD_KG[kk]||{})[x.kat]=g; }); }); PD_KG_V=v; }
  return (PD_KG[k]||{})[p.kat]||"Weitere"; }
function pdEbenen(b,grp){ const kat=p=>p.kat||"Ohne Kategorie";
  if(grp==="keine") return [()=>"",null];
  if(grp==="h") return [p=>p.h||"Ohne Hersteller",kat];
  if(b==="alle") return [p=>pdBerName((p.ber||[])[0]),kat];
  if(PD_GR_K[b]) return [p=>pdObergruppe(p,b),kat];
  return [kat,null]; }
const pdOffenKey=()=>fW("pd","ber")+"|"+fW("pd","grp");
const pdOffen=()=>new Set((((typeof META!=="undefined"&&META.pdOffen)||{})[pdOffenKey()])||[]);
const pdSubW=k=>(((typeof META!=="undefined"&&META.pdSub)||{})[pdOffenKey()+"|"+k])||"";
const pdOrdne=(L,f)=>{ const G=new Map(); L.forEach(p=>{ const k=f(p); if(!G.has(k)) G.set(k,[]); G.get(k).push(p); }); return G; };
/* Reihenfolge der Obergruppen wie im Verteiler gedacht: erst schützen, dann schalten …; Material wie in der Baustellen-App */
const PD_GR_ORD={verteiler:["Schutz","Schalten","Steuern","Messen","Signalisieren","Versorgen","Verdrahten","KNX","Gebäudeautomation","Kommunikation","Zubehör"],
  knx:["Aktoren","Sensoren und Melder","Bedienen und Anzeigen","System und Schnittstellen"],alle:PD_BER.map(x=>x[1])};
PD_GR_ORD.material=["Leitungen & Kabel","Schutzgeräte","Verteiler & Zubehör","Klemmen & Verbindung","Dosen","Schalter & Steckdosen","Daten, SAT & Telefon","Rohr & Kanal","Befestigung & Kleinmaterial","Erdung & Potentialausgleich","Leuchten & Melder","Geräte & Pauschalen","Sonstiges"];   /* wie MAT_KAT der Baustellen-App */
const pdGrOrd=b=>PD_GR_ORD[b]||[];
const pdKeys=(G,ord)=>[...G.keys()].sort((x,y)=>{ if(x==="") return -1; if(y==="") return 1; const w=/^(Ohne|Weitere)\b/; if(w.test(x)!==w.test(y)) return w.test(x)?1:-1;
  const i=(ord||[]).indexOf(x), j=(ord||[]).indexOf(y); if(i>=0||j>=0) return (i<0?99:i)-(j<0?99:j); return x.localeCompare(y,"de"); });
/* Gruppen für alle drei Ansichten; zu wenige Gruppen (z. B. Wallboxen) → nach Hersteller, darin Kategorie */
function pdGruppen(L,b,grp,q){ let [f1,f2]=pdEbenen(b,grp), G=pdOrdne(L,f1);
  if(grp==="kat"&&!q&&G.size<3&&L.length>20){ [f1,f2]=pdEbenen(b,"h"); G=pdOrdne(L,f1); }
  return {f1,f2,G,K:pdKeys(G,grp==="kat"?pdGrOrd(b):null)}; }
const PD_ANS=[["liste","pdListe1","Liste"],["kacheln","pdKachel1","Kacheln"],["tabelle","pdTab1","Tabelle"]];
const pdAnsKn=()=>PD_ANS.filter(x=>x[0]!=="tabelle"||pdPC());
/* Vorschaubilder der Gruppen (1.68.0): von Max mit ChatGPT gezeichnet, liegen unter produkte/gruppen/ – sonst Bild des ersten Bauteils */
const PD_GR_BILD={verteiler:{Schutz:"verteiler-schutz",Schalten:"verteiler-schalten",Steuern:"verteiler-steuern",Messen:"verteiler-messen",Signalisieren:"verteiler-signalisieren",Versorgen:"verteiler-versorgen",
    Verdrahten:"verteiler-verdrahten",KNX:"verteiler-knx","Gebäudeautomation":"verteiler-gebäudeautomation",Kommunikation:"verteiler-kommunikation","Zubehör":"verteiler-zubehör","Weitere Geräte":"verteiler-weitere",Weitere:"verteiler-weitere"},
  knx:{Aktoren:"knx-aktoren","Sensoren und Melder":"knx-sensoren","Bedienen und Anzeigen":"knx-bedienen","System und Schnittstellen":"knx-system"},
  material:{"Leitungen & Kabel":"material-leitungen","Schutzgeräte":"material-schutzgeräte","Verteiler & Zubehör":"material-verteiler","Klemmen & Verbindung":"material-klemmen",Dosen:"material-dosen","Schalter & Steckdosen":"material-schalter",
    "Daten, SAT & Telefon":"material-daten","Rohr & Kanal":"material-rohr","Befestigung & Kleinmaterial":"material-befestigung","Erdung & Potentialausgleich":"material-erdung","Leuchten & Melder":"material-leuchten","Geräte & Pauschalen":"material-geräte",Sonstiges:"verteiler-weitere",Weitere:"verteiler-weitere"},
  alle:{Verteiler:"verteiler-schutz",KNX:"knx-aktoren",Material:"material-leitungen"}};
const pdGrBild=(X,k,b)=>{ const f=k!=null&&fW("pd","grp")==="kat"&&(PD_GR_BILD[b]||{})[k];
  return f?`<img class="pd-grimg" src="../produkte/gruppen/${encodeURIComponent(f)}.webp" alt="" loading="lazy">`:pdBild(X.find(p=>p.gkDatei||p.knx||p.net||p.bild)||X[0],true); };
const pdUnter=(X,f2)=>{ const U=[...new Set(X.map(p=>f2?f2(p):p.h).filter(Boolean))]; return U.slice(0,3).join(", ")+(U.length>3?` und ${U.length-3} weitere`:""); };
/* Liste:  Gruppen als Zeilen zum Auf- und Zuklappen.
   Kacheln: Gruppen als Ordner-Kacheln – antippen öffnet die Gruppe als eigene Seite (zurück mit dem Pfeil).
   Tabelle: alles in einer Tabelle mit Spalten Gruppe und Kategorie, sortierbar (nur PC). */
function pdListe(){ pdFdef(); if(!PD_VOLL) pdLaden();
  const b=fW("pd","ber"), ans=pdAnsicht(b), grp=fW("pd","grp"), q=String(query||"").trim(), L=pdSortiert(pdGefiltert(),b);
  const {f1,f2,G,K}=pdGruppen(L,b,grp,q), g=nav.g!=null&&G.has(nav.g)?nav.g:null;
  /* beim Suchen zeigen die Chips die Treffer je Bereich */
  const anz=x=>{ const A=x==="alle"?pdAlle():pdAlle({bereich:x}); return q?A.filter(p=>suPasst(q,p.such)).length:A.length; }, AZ={}; pdBerReihe().forEach(x=>{ if(PD_VOLL||x===b) AZ[x]=anz(x); });
  const chips=nav.g!=null?"":`<div class="chips pd-chips">${pdBerReihe().map(x=>`<button type="button" class="chip${q&&AZ[x]===0?" pd-leer":""}" data-act="pdBerW" data-v="${x}" aria-pressed="${x===b}">${x==="alle"?"Alle":pdBerName(x)}${AZ[x]!=null?`<span class="chip-n">${AZ[x].toLocaleString("de-DE")}</span>`:""}</button>`).join("")}</div>`;
  const offen=pdOffen(), auto=!!q||K.length<=3||grp==="keine", alleOffen=auto||K.every(k=>offen.has(k));
  const X0=g!=null?G.get(g):L, zahl=`<div class="pd-leiste"><span class="pd-zahl">${X0.length.toLocaleString("de-DE")} ${X0.length===1?"Bauteil":"Bauteile"}${g==null&&K.length>1&&ans!=="tabelle"?` · ${K.length} Gruppen`:""}${fAktiv("pd")?` · <button type="button" class="btn-text" data-act="pdFilterWeg">Filter aus</button>`:""}</span>${g==null&&ans==="liste"&&!auto&&K.length>1?`<button type="button" class="btn-text pd-allauf" data-act="pdAlleAuf" data-v="${alleOffen?"zu":"auf"}">${alleOffen?"Alle zuklappen":"Alle aufklappen"}</button>`:""}</div>`;
  if(!L.length){ const anders=q?pdBerReihe().filter(x=>x!==b&&x!=="alle"&&AZ[x]>0):[];
    return `${chips}${zahl}<p class="meta" style="text-align:center;margin-top:24px">${!PD_VOLL&&b!==pdBerReihe()[0]?"Die Produktdatenbank wird geladen …":q?`Nichts gefunden für „${esc(q)}“ in ${b==="alle"?"allen Bereichen":pdBerName(b)}.`:"Keine Bauteile für diesen Filter."}</p>${anders.length?`<div class="pd-links" style="justify-content:center">${anders.map(x=>`<button type="button" class="btn-tonal" data-act="pdBerW" data-v="${x}">${AZ[x]} in ${pdBerName(x)}</button>`).join("")}</div>`:""}`; }
  const std=ans==="tabelle"?100:ans==="kacheln"?24:30;
  const inhalt=(key,X,lim0)=>{ const lim=PD_LIMIT[key]||lim0||std, S=X.slice(0,lim), mehr=X.length-S.length;
    return (ans==="kacheln"?`<div class="katgrid">${S.map(pdKachel).join("")}</div>`:ans==="tabelle"?pdTabelle(S,b):`<div class="list pd-l">${S.map(p=>pdZeile(p,b)).join("")}</div>`)
      +(mehr&&!(lim0&&!PD_LIMIT[key])?`<div class="pd-mehr"><button type="button" class="btn-tonal" data-act="pdMehr" data-k="${esc(key)}">Weitere ${Math.min(std,mehr)} von ${mehr} anzeigen</button></div>`:""); };
  /* Inhalt einer Gruppe: Kategorien als Chips; „Alle“ zeigt je Kategorie die ersten, dann „Alle n“ */
  const innen=(k,X)=>{ if(!f2) return inhalt(k,X); const U=pdOrdne(X,f2), UK=[...U.keys()].sort((x,y)=>U.get(y).length-U.get(x).length||x.localeCompare(y,"de"));
    if(UK.length<2) return inhalt(k,X); const s=UK.includes(pdSubW(k))?pdSubW(k):"";
    const uc=`<div class="chips pd-chips pd-uchips">${[["","Alle",X.length],...UK.map(u=>[u,u,U.get(u).length])].map(([v,tx,n])=>`<button type="button" class="chip" data-act="pdSub" data-g="${esc(k)}" data-v="${esc(v)}" aria-pressed="${s===v}">${esc(tx)}<span class="chip-n">${n}</span></button>`).join("")}</div>`;
    if(s) return uc+inhalt(k+"|"+s,U.get(s));
    const proU=ans==="tabelle"?12:ans==="kacheln"?(pdPC()?5:4):5;
    return uc+UK.map(u=>{ const Y=U.get(u); return `<div class="pd-uk"><b>${esc(u)}</b><small>${Y.length}</small>${Y.length>proU&&!PD_LIMIT[k+"|"+u]?`<button type="button" class="btn-text" data-act="pdSub" data-g="${esc(k)}" data-v="${esc(u)}">Alle ${Y.length}</button>`:""}</div>${inhalt(k+"|"+u,Y,proU)}`; }).join(""); };
  /* geöffnete Gruppe als eigene Seite */
  if(g!=null) return zahl+innen(g,G.get(g));
  if(ans==="tabelle"){ const S=L.slice(0,PD_LIMIT["*"]||100), mehr=L.length-S.length;
    return chips+zahl+pdTabelle(S,b,f1,f2)+(mehr?`<div class="pd-mehr"><button type="button" class="btn-tonal" data-act="pdMehr" data-k="*">Weitere ${Math.min(100,mehr)} von ${mehr} anzeigen</button></div>`:""); }
  if(ans==="kacheln"&&!q&&K.length>1&&grp!=="keine")
    return chips+zahl+`<div class="pd-ordner">${K.map(k=>{ const X=G.get(k); return `<button type="button" class="pd-ok" data-act="pdOrdner" data-k="${esc(k)}"><span class="pd-okb pd-bild">${pdGrBild(X,k,b)}</span><span class="pd-okt"><b>${esc(k)}</b><small>${esc(pdUnter(X,f2))}</small></span><span class="pd-okn">${X.length}</span></button>`; }).join("")}</div>`;
  const gruppen=K.map(k=>{ const X=G.get(k); if(k==="") return inhalt(k,X); const auf=auto||offen.has(k);
    return `<section class="pd-g${auf?" auf":""}"><button type="button" class="pd-gk" data-act="pdGrp" data-k="${esc(k)}" aria-expanded="${auf}"><span class="pd-gb pd-bild">${pdGrBild(X,k,b)}</span><span class="pd-gt"><b>${esc(k)}</b><small>${esc(pdUnter(X,f2))}</small></span><span class="pd-gn">${X.length}</span>${icon("chev")}</button>${auf?`<div class="pd-gi">${innen(k,X)}</div>`:""}</section>`; }).join("");
  return chips+zahl+(!PD_VOLL&&b!==pdBerReihe()[0]?`<p class="meta">Noch nicht alle Bauteile geladen …</p>`:"")+gruppen; }
/* Kopf wie Bibliothek und Aufträge: Suchfeld, rechts daneben der Ansicht-Schieber (Handy: Knopf im Suchfeld öffnet ein Menü) */
function produkteView(){ pdFdef(); if(!PD_VOLL&&fW("pd","ber")!==pdBerReihe()[0]) pdLaden(); const an=pdAnsicht(fW("pd","ber"));
  const ph=typeof WIDE!=="undefined"&&!WIDE.matches?"Bezeichnung, Artikel-Nr.":"Hersteller, Bezeichnung, Artikel- oder Sonepar-Nr.";
  return `<div class="narrow pd-seite"><div class="bib-kopf">${searchBar(ph,fKnopf("pd")).replace(/<\/div>\s*$/,`<button type="button" class="such-f such-ans" data-act="ansMenue" aria-label="Ansicht wechseln" title="Ansicht">${icon((PD_ANS.find(x=>x[0]===an)||PD_ANS[0])[1])}</button></div>`)}<div class="seg ans-seg" role="group" aria-label="Ansicht">${pdAnsKn().map(([v,ic,t])=>`<button data-act="pdAnsicht" data-v="${v}" aria-pressed="${an===v}" title="${t}">${icon(ic)}</button>`).join("")}</div></div><div id="res">${pdListe()}</div></div>`; }
const pdFab=()=>["pdNeu",pdDarf()?"Bauteil":"Material","add"];   /* Material dürfen alle anlegen */
/* ===== Steckbrief (1.67.0, Max 01.12.2026): Bild + Kennwerte oben, Links nach außen, Technische Daten, Bestellnummern,
   Varianten (gleicher Hersteller, gleiche Baureihe) und Alternativen (gleiche Kategorie, andere Hersteller), wo verbaut ===== */
/* Herstellerseiten nur mit geprüftem Adressmuster (se.com, new.abb.com); sonst Websuche */
const PD_HERST_URL={Schneider:nr=>`https://www.se.com/de/de/product/${encodeURIComponent(nr)}/`,ABB:nr=>`https://new.abb.com/products/${encodeURIComponent(nr)}`};
const pdSuche=q=>`https://www.google.com/search?q=${encodeURIComponent(q)}`;
function pdLinks(p){ const e=p.knx, w=p.wb, nr=(w&&w.artnr)||p.nr||"", ds=((w&&String(w.quelle||"").match(/https?:\/\/\S+/))||[])[0]||(e&&e.q)||"";
  const a=p.gk&&typeof GK_MAP!=="undefined"?GK_MAP.get(p.gk):null;
  return {nr,ds,dsSuche:!ds&&p.h&&nr?pdSuche(`${p.h} ${nr} Datenblatt`):"",herst:p.h&&nr&&PD_HERST_URL[p.h]?PD_HERST_URL[p.h](nr):"",web:pdSuche([p.h,nr||p.name].filter(Boolean).join(" ")),grafik:a&&a.provenance&&a.provenance.sourceUrl||""}; }
const pdSerie=p=>String(p.nr||p.name||"").toUpperCase().replace(/[^A-Z0-9]/g," ").trim().split(/\s+/)[0].replace(/\d.*$/,"")||"";
function pdVerwandte(p){ const A=pdAlle(), s=pdSerie(p), k=p.kat;
  const varianten=s.length>=2?A.filter(x=>x!==p&&x.h===p.h&&x.kat===k&&pdSerie(x)===s).slice(0,16):[];
  const alt=A.filter(x=>x!==p&&x.kat===k&&x.h!==p.h&&(p.te==null||x.te==null||x.te===p.te)).slice(0,8);
  return {varianten,alt}; }
const pdMini=p=>`<button type="button" class="pd-mini" data-act="pdAuf" data-id="${esc(p.id)}"><span class="pd-minib pd-bild">${pdBild(p,true)}</span><span class="pd-minit"><b>${esc(p.name)}</b><small>${esc([p.h,p.nr].filter(Boolean).join(" · ")||pdFakten(p))}</small></span></button>`;
function produktView(p){ const e=p.knx, w=p.wb, kx=e&&typeof kxkBusKurz==="function", L=pdLinks(p), {varianten,alt}=pdVerwandte(p);
  const z=(l,v)=>v!=null&&v!==""&&v!==false?`<div class="iz"><span>${esc(l)}</span><b>${esc(String(v))}</b></div>`:"";
  /* Kennwerte als große Felder */
  const kw=[p.te&&[`${pdZ(p.te)} TE`,`${pdZ(Math.round(p.te*18))} mm breit`],p.kan&&[String(p.kan),e&&/Binäreing|Tasterschnitt/.test(e.kat||"")?"Eingänge":p.kan===1?"Kanal":"Kanäle"],
    (p.ma!=null||kx)&&[kx?kxkBusKurz(e):`${pdZ(p.ma)} mA`,"Busstrom"],p.kw&&[`${p.kw} kW`,"Leistung"],p.phasen&&[`${p.phasen}-phasig`,"Anschluss"],w&&w.lps&&[String(w.lps),"Ladepunkte"],
    p.he&&[`${p.he} HE`,"Höhe im Schrank"],p.ports&&[String(p.ports),"Ports"],p.poe&&["PoE","Stromversorgung über LAN"],(p.ber||[]).includes("material")&&[p.einheit||"Stück","Einheit"]].filter(Boolean).slice(0,4);
  const tech=[z("Hersteller",p.h),z("Artikelnummer",L.nr),z("Bezeichnung",p.name),z("Kategorie",p.kat),z("Bereiche",(p.ber||[]).map(pdBerName).join(", ")),
    z("Montage",e?(e.art==="reg"?"Hutschiene (REG)":e.mont==="AP"?"Aufputz":e.mont==="UP"?"Unterputz":e.mont||""):p.te?"Hutschiene":""),z("Breite",p.te?`${pdZ(p.te)} TE (${pdZ(Math.round(p.te*18))} mm)`:""),
    z(e&&/Binäreing|Tasterschnitt/.test(e.kat||"")?"Eingänge":"Kanäle",p.kan),z("Busstrom",kx?kxkBusKurz(e):p.ma!=null?`${pdZ(p.ma)} mA`:""),z("Leistung",p.kw?`${p.kw} kW`:""),z("Phasen",p.phasen),
    z("Ladepunkte",w&&w.lps),z("DC-6-mA-Erkennung",w&&w.dc6),z("Anschluss",w&&w.anschluss),z("Höhe",p.he?`${p.he} HE`:""),z("Ports",p.ports),z("PoE",p.poe?"ja":""),z("Einheit",p.einheit)].join("");
  const nrn=[[`${p.h||"Hersteller"}`,L.nr],...(p.nrn||[]).map(n=>[n.bei,n.nr])].filter(x=>x[1]);
  const Q=[e&&"KNX-Katalog",p.gk&&(p.gkSerie?"Gerätekatalog (Bild der Baureihe)":"Gerätekatalog"),p.mat&&(p.mat.firma?"Firmen-Materialliste":"Materialliste"),p.net&&"Netzwerk-Katalog",w&&"Wallbox-Katalog",p.eigenNeu&&"von uns angelegt"].filter(Boolean);
  const wer=p.geaendert?`Geändert${p.geaendert.by&&p.geaendert.by.name?` von ${p.geaendert.by.name}`:""}${p.geaendert.at?` am ${new Date(p.geaendert.at).toLocaleDateString("de-DE")}`:""}`:"";
  const notiz=[e&&e.info,w&&w.notiz,p.notiz].filter(Boolean);
  const ext=(href,ic,t,sub,haupt)=>`<a class="pd-akt${haupt?" haupt":""}" href="${esc(href)}" target="_blank" rel="noopener">${icon(ic)}<span><b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:""}</span></a>`;
  const intern=(act,attr,ic,t)=>`<button type="button" class="pd-akt" data-act="${act}" ${attr}>${icon(ic)}<span><b>${esc(t)}</b></span></button>`;
  const host=u=>{ try{ return new URL(u).hostname.replace(/^www\./,""); }catch(x){ return ""; } };
  const akt=[L.ds?ext(L.ds,"doc","Datenblatt",host(L.ds),true):L.dsSuche?ext(L.dsSuche,"search","Datenblatt suchen","Websuche",true):"",
    L.herst?ext(L.herst,"pdExtern","Beim Hersteller",host(L.herst)):"",ext(L.web,"search","Im Web suchen",""),
    e&&typeof kxkVon==="function"?intern("kxkAuf",`data-id="${esc(e.id)}"`,"kxkKat","Im KNX-Katalog"):"",
    p.net&&typeof ecRkKat==="function"?intern("ecKatAuf",`data-id="${esc(p.net.id)}"`,"ecNetz","Im Netzwerk-Katalog"):"",
    pdDarfP(p)?intern("pdBearb",`data-id="${esc(p.id)}"`,"edit","Bearbeiten"):""].filter(Boolean).join("");
  return `<div class="pd-detail">
    <div class="pd-dl"><div class="pd-dbild pd-gross${p.gkDatei||p.bild||p.knx||p.net?"":" leer"}">${pdBild(p)}</div><div class="pd-akte">${akt}</div></div>
    <div class="pd-dr">
      <div class="pd-dkopf"><div class="pd-dchips">${(p.ber||[]).map(b=>`<span class="pd-tag">${esc(pdBerName(b))}</span>`).join("")}${p.kat?`<span class="pd-tag leise">${esc(p.kat)}</span>`:""}${p.aus?`<span class="pd-tag warn">Ausgeblendet</span>`:""}${p.eigenNeu?`<span class="pd-tag leise">Von uns angelegt</span>`:p.geaendert?`<span class="pd-tag leise">Von uns geändert</span>`:""}</div></div>
      ${kw.length?`<div class="pd-kw">${kw.map(([v,l])=>`<div><b>${esc(v)}</b><small>${esc(l)}</small></div>`).join("")}</div>`:""}
      ${p.aus?`<p class="pd-hinweis">${icon("info")}<span>Ausgeblendet – erscheint in keinem Bereich der Apps.</span></p>`:""}
      ${notiz.length?`<section class="pd-karte pd-text"><h3>Hinweise</h3>${notiz.map(t=>`<p>${esc(t)}</p>`).join("")}</section>`:""}
      <section class="pd-karte"><h3>Technische Daten</h3><div class="pd-tech">${tech}</div></section>
      ${nrn.length?`<section class="pd-karte"><h3>Bestellnummern</h3>${nrn.map(([bei,nr])=>`<div class="pd-nr"><span>${esc(bei)}</span><b>${esc(nr)}</b><button type="button" class="icon-btn" data-act="pdKopier" data-v="${esc(nr)}" title="Kopieren" aria-label="${esc(bei)}-Nummer kopieren">${icon("copy")}</button></div>`).join("")}</section>`:""}
      ${varianten.length?`<section class="pd-karte"><h3>Varianten <small>${esc(p.h)} · gleiche Baureihe</small></h3><div class="pd-minis">${varianten.map(pdMini).join("")}</div></section>`:""}
      ${alt.length?`<section class="pd-karte"><h3>Alternativen <small>gleiche Kategorie, andere Hersteller</small></h3><div class="pd-minis">${alt.map(pdMini).join("")}</div></section>`:""}
      <div class="pd-fund">${pdFundHtml(p)}</div>
      <p class="pd-herkunft">Daten aus: ${esc(Q.join(", ")||"–")}${L.grafik?` · <a href="${esc(L.grafik)}" target="_blank" rel="noopener">Quelle der Grafik</a>`:""}${wer?` · ${esc(wer)}`:""}</p>
    </div></div>`; }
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
function produkteEinstieg(){ const n=PD_VOLL?pdAlle().length:(PD_INLINE&&PD_INLINE.n)||0, b0=pdBerReihe()[0];
  return `<section class="card pd-ein"><button type="button" class="pd-einz" data-act="pdSeite"><span class="pd-einl">${icon("pdBauteil")}</span><span class="pd-eint"><b>Produktdatenbank</b><small>${n?n.toLocaleString("de-DE")+" Bauteile – ":""}Verteiler, KNX, Wallboxen, Netzwerk und Material</small></span>${icon("chev")}</button></section>`; }
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act^="pd"]'); if(!b) return; const a=b.dataset.act; if(!/^pd[A-Z]/.test(a)) return; ev.stopPropagation(); ev.preventDefault();
  if(a==="pdSeite"){ PD_LIMIT={}; query=""; go({v:"produkte"}); scrollTo(0,0); return; }
  if(a==="pdAuf"){ if(typeof closeOverlays==="function") closeOverlays(); go({v:"produkt",id:b.dataset.id,von:{...nav}}); scrollTo(0,0); return; }
  if(a==="pdKopier"){ const v=b.dataset.v; try{ navigator.clipboard.writeText(v).then(()=>toast(`${v} kopiert`),()=>toast(v)); }catch(x){ toast(v); } return; }
  if(a==="pdOrdner"){ go({v:"produkte",g:b.dataset.k}); scrollTo(0,0); return; }
  if(a==="pdMehr"){ const k=b.dataset.k||"", ans=pdAnsicht(fW("pd","ber")); PD_LIMIT[k]=(PD_LIMIT[k]||(ans==="tabelle"?60:24))+(ans==="tabelle"?60:48); pdNeuZeichnen(); return; }
  if(a==="pdBerW"){ META.f={...(META.f||{}),"pd.ber":b.dataset.v,"pd.kat":"alle","pd.h":"alle"}; metaSave(); PD_LIMIT={}; render(); document.querySelector(".pd-chips .chip[aria-pressed=true]")?.scrollIntoView({block:"nearest",inline:"nearest"}); return; }
  if(a==="pdAnsicht"){ if(pdAnsicht(fW("pd","ber"))===b.dataset.v) return; META.pdA={...(META.pdA||{}),[fW("pd","ber")]:b.dataset.v}; metaSave(); PD_LIMIT={}; render(); return; }
  if(a==="pdGrp"){ const k=b.dataset.k, O=pdOffen(); O.has(k)?O.delete(k):O.add(k); META.pdOffen={...(META.pdOffen||{}),[pdOffenKey()]:[...O]}; metaSave(); pdNeuZeichnen(); return; }
  if(a==="pdAlleAuf"){ const K=pdGruppen(pdGefiltert(),fW("pd","ber"),fW("pd","grp"),String(query||"").trim()).K; META.pdOffen={...(META.pdOffen||{}),[pdOffenKey()]:b.dataset.v==="auf"?K:[]}; metaSave(); pdNeuZeichnen(); return; }
  if(a==="pdSub"){ const k=b.dataset.g, v=b.dataset.v; META.pdSub={...(META.pdSub||{}),[pdOffenKey()+"|"+k]:v}; metaSave(); pdNeuZeichnen(); return; }
  if(a==="pdFilterWeg"){ fWeg("pd"); pdNeuZeichnen(); return; }
  if(a==="pdTs"){ const k=b.dataset.k; PD_TS=PD_TS.k===k?{k,auf:!PD_TS.auf}:{k,auf:true}; pdNeuZeichnen(); return; }
  if(a==="pdNeu"){ pdBearbDlg(null); return; }
  if(a==="pdBearb"){ pdBearbDlg(b.dataset.id); return; }
  if(a==="pdBer"&&PD_ED){ const v=b.dataset.v; PD_ED.ber=PD_ED.ber.includes(v)?PD_ED.ber.filter(x=>x!==v):[...PD_ED.ber,v]; b.setAttribute("aria-pressed",PD_ED.ber.includes(v)); return; }
  if(a==="pdOk"&&PD_ED){ pdOk(); return; }
  if(a==="pdAus"&&PD_ED){ const p=pdAlle({mitAus:true}).find(x=>x.id===PD_ED.id); if(!p) return; pdSpeichern(p.id,r=>{ r.aus=!p.aus; }); closeOverlays(); toast(p.aus?"Wieder eingeblendet":"Ausgeblendet – erscheint in keinem Bereich mehr"); render(); return; }
  if((a==="pdZurueck"||a==="pdWeg")&&PD_ED){ pdSpeichern(PD_ED.id,r=>{ r.weg=true; }); closeOverlays();
    if(a==="pdWeg"){ toast("Bauteil gelöscht"); go({v:"produkte"}); } else { toast("Wieder wie in den Grunddaten"); render(); } return; }
  if(a==="pdWahlW"&&PD_WAHL){ const p=pdVon(b.dataset.id), fn=PD_WAHL.fn; if(!PD_WAHL.zurueck) closeOverlays(); PD_WAHL=null; if(p&&fn) fn(p); return; }
  if(a==="pdWahlZur"&&PD_WAHL){ const z=PD_WAHL.zurueck; PD_WAHL=null; z(); return; } },true);
