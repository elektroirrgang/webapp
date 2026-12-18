/* Kundenansicht – gemeinsam für Übersicht, EVSE, Baustelle und E-Check (tools/build.py setzt es ein).
   Eckdaten mit Schnellknöpfen, kleine Karte mit Anhaltspunkten, Ansprechpartner mit Rolle.
   kdOben(r,kind,ss) = Eckdaten + Karte; kontakteView(kind,r); Ablage kommt aus dateien.js. */
function infoKarte(r,kind){
  const T=kind==="kunden"?telefoneVon(r):(r.tel?[{art:"Telefon vor Ort",nr:r.tel}]:[]);
  const adr=adrText(r), tel=T.length&&T[0].nr.replace(/[^\d+]/g,""), vorschlag=kind==="kunden"&&!r.web?webVorschlag(r):"";
  const qa=(href,ic,t,act)=>`<${href?`a href="${href}"${/^https/.test(href)?' target="_blank" rel="noopener"':""}`:`button type="button" data-act="${act}"`} class="qa"><span class="qa-ic">${icon(ic)}</span><span>${t}</span></${href?"a":"button"}>`;
  const nT=T.length+(kind==="kunden"?kontakteVon(r).reduce((n,x)=>n+telefoneVon(x).length,0):0);
  const aktionen=[tel&&(nT>1?`<button type="button" class="qa" data-act="kdAnruf" data-kind="${kind}" data-r="${esc(r.id)}"><span class="qa-ic">${icon("phone")}</span><span>Anrufen</span></button>`:qa("tel:"+tel,"phone","Anrufen")),r.mail&&qa("mailto:"+r.mail,"mail","E-Mail"),(r.park_lat&&typeof parkRouteHref==="function"?qa(parkRouteHref(r),"route","Route"):adr&&qa(mapsHref(adr),"route","Route")),
    kind==="kunden"&&(r.web?qa(webHref(r.web),"globe","Webseite"):kdArt(r)==="privat"?"":vorschlag?qa(webHref(vorschlag),"globe","Webseite"):canEdit(r)?qa("","search","Webseite suchen","webSuchen"):""),
    typeof nav!=="undefined"&&nav.id===r.id&&kdDarf(r)&&qa("","edit","Bearbeiten","editLoc")].filter(Boolean);
  /* Eckdaten nur zum Lesen – Anrufen, E-Mail, Route und Webseite gibt es oben als Knöpfe */
  const z=(ic,l,v)=>v?`<div class="dz"><span class="dz-ic">${icon(ic)}</span><span class="dz-t"><small>${l}</small><span>${esc(v)}</span></span></div>`:"";
  const art=kind==="kunden"?`${KD_ART_LANG[kdArt(r)]}${r.art?"":" (vorgeschlagen)"}${kdArt(r)==="privat"&&kdAnrede(r)?` · ${kdAnrede(r)} ${r.nachname||""}`.trimEnd():""}`:"";
  const zeilen=[z("firma","Kundenart",art),z("tag","Kundennummer",r.kdnr),z("ort","Adresse",adr),
    T.map(x=>`<a class="dz dz-tel" href="tel:${esc(x.nr.replace(/[^\d+]/g,""))}"><span class="dz-ic">${icon("phone")}</span><span class="dz-t"><small>${esc(T.length>1||kind!=="kunden"?x.art:"Telefon · "+x.art)}</small><span>${esc(x.nr)}</span></span></a>`).join(""),z("mail","E-Mail",r.mail),
    z("globe",r.web?"Webseite":"Webseite (aus der E-Mail-Adresse)",r.web?webText(r.web):vorschlag),z("notes","Notiz",r.notiz),typeof parkZeile==="function"?parkZeile(r,kind):""].join("");
  if(!aktionen.length&&!zeilen) return "";
  return `<div class="infok2">${aktionen.length?`<div class="qa-row">${aktionen.join("")}</div>`:""}${zeilen?`<div class="dz-list">${zeilen}</div>`:""}</div>`;
}
/* Kunden und Standorte pflegen: Chef/Admin und Büro */
const kdDarf=r=>!!(ME.admin||ME.buero||canEdit(r||{}));

/* ===== Ansprechpartner: mehrere Personen je Kunde/Standort, jeweils mit Rolle =====
   r.kontakte=[{id,rolle,name,tel,mail,notiz}]. Das alte Feld „ansprech“ bleibt als erster Name gefüllt, damit EVSE & Co. es weiter anzeigen. */
const KT_ROLLEN=["Inhaber","Geschäftsführung","Ansprechpartner","Hausmeister","Pförtner","Bauleitung","Buchhaltung","Mieter"];
function kontakteVon(r){ const L=(r.kontakte||[]).filter(x=>x&&(x.name||x.tel||x.mail)); return L.length||!r.ansprech?L:[{id:"alt",rolle:"Ansprechpartner",name:r.ansprech}]; }
function kontakteView(kind,r){
  const L=kontakteVon(r), darf=kdDarf(r);
  if(!L.length&&!darf) return "";
  const zeile=x=>{ const T=telefoneVon(x), tel=T.length&&T[0].nr.replace(/[^\d+]/g,"");
    return `<div class="kt-z"><button class="kt-haupt" ${darf?`data-act="ktEdit" data-kind="${kind}" data-k="${esc(x.id)}"`:"disabled"}><span class="kt-av">${esc(initials(x.name||x.rolle||"?"))}</span>
      <span class="kt-t"><b>${esc(x.name||"Ohne Namen")}</b><small>${esc([x.rolle,...T.map(t=>T.length>1?`${t.art} ${t.nr}`:t.nr),x.mail].filter(Boolean).join(" · "))}</small></span></button>
      ${T.length>1?`<button class="kt-b" data-act="ktAnruf" data-kind="${kind}" data-r="${esc(r.id)}" data-k="${esc(x.id)}" aria-label="${esc(x.name||"")} anrufen" title="Anrufen">${icon("phone")}</button>`:tel?`<a class="kt-b" href="tel:${tel}" aria-label="${esc(x.name||"")} anrufen" title="Anrufen">${icon("phone")}</a>`:""}${x.mail?`<a class="kt-b" href="mailto:${esc(x.mail)}" aria-label="E-Mail an ${esc(x.name||"")}" title="E-Mail">${icon("mail")}</a>`:""}</div>`; };
  return `<div class="kt-box"><div class="sec-row"><div class="sec-lbl">Ansprechpartner</div>${darf?`<span class="ab-btns"><button class="ab-ic" data-act="ktNeu" data-kind="${kind}" aria-label="Ansprechpartner hinzufügen" title="Ansprechpartner hinzufügen">${icon("add")}</button></span>`:""}</div>
    ${L.length?`<div class="kt-liste">${L.map(zeile).join("")}</div>`:`<p class="meta">Noch keine Ansprechpartner.</p>`}</div>`;
}
let ktForm=null;
function ktDialog(kind,r,x){
  ktForm={kind,rid:r.id,id:x&&x.id};
  const v=x||{rolle:kontakteVon(r).length?"":"Ansprechpartner"};
  dialog(x?"Ansprechpartner bearbeiten":"Ansprechpartner hinzufügen",`<div class="fg1">
    <div class="reihe2">${tf("ktName","Name",v.name,{form:true,ph:"z. B. Frau Schulte"})}${tf("ktRolle","Rolle",v.rolle,{form:true,list:"dl-ktr",ph:"z. B. Inhaber, Pförtner"})}</div>${datalist("dl-ktr",KT_ROLLEN)}
    <div class="kt-chips">${KT_ROLLEN.map(t=>`<button type="button" class="chip" data-act="ktRolleWahl" data-v="${esc(t)}">${esc(t)}</button>`).join("")}</div>
    <div class="reihe2">${tf("ktTel","Telefon",v.tel,{form:true,type:"tel"})}${tf("ktMail","E-Mail",v.mail,{form:true,type:"email"})}</div>
    ${tf("ktNotiz","Notiz",v.notiz,{form:true,ph:"z. B. erreichbar Mo–Fr vormittags"})}</div>`,
    `${x?`<button class="btn-text danger" data-act="ktDel">Entfernen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="ktSave">Speichern</button>`,{breit:true});
  telFelder(document.getElementById("dlg"),v,"ktTel","ktTelefone");
}
function ktSpeichern(del){
  const P=ktForm; if(!P) return; const r=DB[P.kind].get(P.rid); if(!r) return;
  let L=(r.kontakte||[]).slice(); if(!L.length&&r.ansprech) L=[{id:uid(),rolle:"Ansprechpartner",name:r.ansprech}];
  const id=P.id==="alt"?(L[0]&&L[0].id):P.id;
  if(del) L=L.filter(x=>x.id!==id);
  else { telSammeln(document.getElementById("dlg")); const F=formVals(); let T=[]; try{ T=F.ktTelefone?JSON.parse(F.ktTelefone):[]; }catch(e){}
    const x={id:id||uid(),name:F.ktName,rolle:F.ktRolle,tel:F.ktTel,telefone:T,mail:F.ktMail,notiz:F.ktNotiz};
    if(!x.name&&!x.tel&&!x.mail){ toast("Bitte mindestens Name, Telefon oder E-Mail eintragen"); return; }
    const i=L.findIndex(y=>y.id===x.id); if(i>=0) L[i]=x; else L.push(x); }
  r.kontakte=L; const h=L.find(x=>/ansprech/i.test(x.rolle||""))||L[0]; r.ansprech=h?h.name||"":"";
  saveRec(P.kind,r); ktForm=null; closeOverlays(); render(); toast(del?"Ansprechpartner entfernt":"Ansprechpartner gespeichert");
}

/* ===== Kleine Karte =====
   Moderne Vektorkarte (MapLibre + OpenFreeMap, kostenlos, ohne Schlüssel), hell/dunkel passend zum Design.
   Nur zum Anschauen: kein Zoomen/Verschieben, damit Scrollen über der Karte die Seite scrollt.
   Adresse → Koordinaten über Nominatim (OpenStreetMap); jedes Gerät merkt sich das Ergebnis (META.geo).
   Die Karte bleibt beim Neuzeichnen der Seite erhalten (kein Flackern), Ortswechsel schwenkt nur um. */
let karteWahl={};
const KARTE={el:null,map:null,mk:null,stil:"",lib:null};
const kDunkel=()=>{ const t=document.documentElement.dataset.theme; return t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches; };
/* Hauptsitz heißt bei Privatkunden „Wohnsitz“ (Max 25.11.2026) – gleiches Geschlecht, die Sätze bleiben gleich */
const hsW=k=>k&&k.art==="privat"?"Wohnsitz":"Hauptsitz";
const hsWk=kid=>hsW(kid&&(typeof kundeOf==="function"?kundeOf(kid):DB.kunden&&DB.kunden.get(kid)));
const hsWo=sid=>hsWk(typeof sid==="string"&&sid.startsWith("k:")?sid.slice(2):"");
function karteOrte(r,ss){ const o=[]; const a=adrText(r); if(a) o.push({id:r.id,t:ss.length?hsW(r):"Adresse",a});
  ss.forEach(x=>{ const b=adrText(x); if(b&&!o.some(y=>y.a===b)) o.push({id:x.id,t:x.name||"Standort",a:b}); }); return o; }
function karteView(r,ss){
  const O=karteOrte(r,ss); if(!O.length) return `<div class="kd-karte leer"><span class="kd-lade">${icon("ort")}<span>Keine Adresse hinterlegt</span></span></div>`;
  const w=O.find(x=>x.id===karteWahl[r.id])||O[0]; KARTE.orte=KARTE.orte||{}; KARTE.orte[r.id]=O;
  setTimeout(()=>karteLaden(w.a),0);
  return `<div class="kd-karte" id="kdKarte" data-a="${esc(w.a)}" data-id="${esc(w.id)}"><div class="kd-slot"></div><span class="kd-lade">${icon("ort")}</span><button class="kd-zentr" data-act="karteZentr" hidden title="Zurück zum Ort" aria-label="Zurück zum Ort"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3c-.46-4.17-3.77-7.48-7.94-7.94V1h-2v2.06C6.83 3.52 3.52 6.83 3.06 11H1v2h2.06c.46 4.17 3.77 7.48 7.94 7.94V23h2v-2.06c4.17-.46 7.48-3.77 7.94-7.94H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/></svg></button>
    ${O.length>2?`<div class="kd-orte"><button class="kd-ort kd-ortwahl" data-act="karteOrtMenu" data-r="${esc(r.id)}" aria-pressed="true" aria-haspopup="menu" title="Standort wählen"><span>${esc(w.t)}</span><em>${O.indexOf(w)+1}/${O.length}</em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg></button></div>`
      :O.length>1?`<div class="kd-orte">${O.map(x=>`<button class="kd-ort" data-act="karteOrt" data-r="${esc(r.id)}" data-id="${esc(x.id)}" aria-pressed="${x===w}">${esc(x.t)}</button>`).join("")}</div>`:""}</div>`;
}
function karteLib(){
  if(window.maplibregl) return Promise.resolve();
  if(KARTE.lib) return KARTE.lib;
  KARTE.lib=new Promise((ok,no)=>{ const c=document.createElement("link"); c.rel="stylesheet"; c.href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css"; document.head.appendChild(c);
    const j=document.createElement("script"); j.src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"; j.onload=ok; j.onerror=()=>{ KARTE.lib=null; no(); }; document.head.appendChild(j); });
  return KARTE.lib;
}
/* Adresse → Koordinaten (OpenStreetMap/Nominatim), mehrstufig (Max 18.11.2026):
   OSM kennt Orte oft unter anderem Namen („Forst (Sieg)“ statt „Forst“, Ortsteil statt Gemeinde) – dann scheitert die Suche mit dem ganzen Text.
   1. ganzer Text  2. Straße + PLZ (strukturiert)  3. Straße + Ort  4. nur PLZ (ungefähr, Hinweis auf der Karte).
   „Nicht gefunden“ wird nur 7 Tage gemerkt, damit spätere OSM-Ergänzungen greifen. */
const GEO_V=2;
async function geoFrage(par){ const r=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&accept-language=de&"+par); if(!r.ok) throw new Error("geo "+r.status); const j=await r.json(); return j&&j[0]?{lat:+j[0].lat,lon:+j[0].lon}:null; }
/* gleiche Adresse nicht doppelt gleichzeitig fragen (OSM blockt sonst gern) */
const GEO_LAUF=new Map();
function karteGeo(a){ if(GEO_LAUF.has(a)) return GEO_LAUF.get(a); const p=karteGeo0(a).finally(()=>GEO_LAUF.delete(a)); GEO_LAUF.set(a,p); return p; }
async function karteGeo0(a){
  META.geo=META.geo||{}; const alt=META.geo[a];
  if(alt&&!alt.nix&&(alt.v===GEO_V||!alt.ungenau)) return alt;
  if(alt&&alt.nix&&alt.v===GEO_V&&Date.now()-(alt.t||0)<7*864e5) return alt;
  const q=encodeURIComponent, m=String(a).match(/^\s*(.*?)\s*,\s*(\d{5})\s*(.*?)\s*$/), str=m?m[1]:"", plz=m?m[2]:"", ort=m?m[3].replace(/\s*\(.*\)$/,""):"";
  const stufen=[["q="+q(a),0]];
  if(str&&plz) stufen.push(["street="+q(str)+"&postalcode="+plz+"&country=de",0],["q="+q(str+", "+plz),0]);
  if(str&&ort) stufen.push(["street="+q(str)+"&city="+q(ort)+"&country=de",0]);
  if(plz) stufen.push(["postalcode="+plz+"&country=de",1]);
  let g=null;
  for(const [par,ungenau] of stufen){ const t=await geoFrage(par); if(t){ g=Object.assign(t,{v:GEO_V},ungenau?{ungenau:1}:{}); break; } }
  if(!g) g={nix:1,v:GEO_V,t:Date.now()};
  META.geo[a]=g; metaSave(); return g;
}
const karteFehler=(el,t)=>{ const l=el.querySelector(".kd-lade"); if(l){ l.innerHTML=`${icon("ort")}<span>${esc(t)}</span>`; l.hidden=false; } };
/* Kartenstile: hell = farbige Karte (OpenFreeMap „Liberty“), dunkel = Luftbild (Esri World Imagery) */
const karteStil=st=>st==="satellit"?{version:8,sources:{sat:{type:"raster",tileSize:256,maxzoom:19,tiles:["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
  attribution:"Luftbild © Esri, Maxar, Earthstar Geographics"}},layers:[{id:"sat",type:"raster",source:"sat",paint:{"raster-brightness-max":.92}}]}:"https://tiles.openfreemap.org/styles/"+st;
/* Anhaltspunkte aus OpenStreetMap (Overpass): Supermärkte, Kirchen, Tankstellen, Schulen, Apotheken, Rathaus, Bank, Krankenhaus, Feuerwehr, Bahnhof.
   Je Adresse 30 Tage im Gerät gemerkt; max. 12 Stück, nahe beieinander liegende werden ausgedünnt. Die eigenen Punkte der Kartenvorlage werden ausgeblendet. */
const POI_ART={supermarket:["Supermarkt","#2E7D32","M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"],
  place_of_worship:["Kirche","#6D4C41","M18 12.22V9l-5-2.5V5h2V3h-2V1h-2v2H9v2h2v1.5L6 9v3.22L2 14v8h8v-4c0-1.1.9-2 2-2s2 .9 2 2v4h8v-8l-4-1.78zM12 13.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"],
  fuel:["Tankstelle","#E65100","M19.77 7.23l.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33 0 1.38 1.12 2.5 2.5 2.5.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v16h10v-7.5h1.5v5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V9c0-.69-.28-1.32-.73-1.77zM12 10H6V5h6v5zm6 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"],
  school:["Schule","#1565C0","M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"],
  pharmacy:["Apotheke","#C62828","M21 5h-2.64l1.14-3.14L17.15 1l-1.46 4H3v2l2 6-2 6v2h18v-2l-2-6 2-6V5zm-5 9h-3v3h-2v-3H8v-2h3V9h2v3h3v2z"],
  hospital:["Krankenhaus","#C62828","M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"],
  townhall:["Rathaus","#455A64","M4 10v7h3v-7H4zm6 0v7h3v-7h-3zM2 22h19v-3H2v3zm14-12v7h3v-7h-3zm-4.5-9L2 6v2h19V6l-9.5-5z"],
  bank:["Bank","#455A64","M4 10v7h3v-7H4zm6 0v7h3v-7h-3zM2 22h19v-3H2v3zm14-12v7h3v-7h-3zm-4.5-9L2 6v2h19V6l-9.5-5z"],
  fire_station:["Feuerwehr","#D84315","M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"],
  station:["Bahnhof","#37474F","M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h2.23l2-2H14l2 2h2v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-3.58-4-8-4zM7.5 17c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm3.5-7H6V6h5v4zm2 0V6h5v4h-5zm3.5 7c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"]};
/* 05.11.2026: E-Ladesäule, Baumarkt, Parkplatz dazu (Parkplatz anfangs aus) */
Object.assign(POI_ART,{charging_station:["E-Ladesäule","#00838F","m19.77 7.23.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33a2.5 2.5 0 0 0 2.5 2.5c.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v16h10v-7.5h1.5v5a2.5 2.5 0 0 0 5 0V9c0-.69-.28-1.32-.73-1.77zM18 10c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zM8 18v-4.5H6L10 6v5h2l-4 7z"],doityourself:["Baumarkt","#F9A825","m18 3-3 3V3H9C6.24 3 4 5.24 4 8h5v3h6V8l3 3h2V3h-2zM9 13v7c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-7H9z"],parking:["Parkplatz","#1565C0","M13 3H6v18h4v-6h3c3.31 0 6-2.69 6-6s-2.69-6-6-6zm.2 8H10V7h3.2c1.1 0 2 .9 2 2s-.9 2-2 2z"]});
const POI_RANG_STD=["supermarket","place_of_worship","fuel","charging_station","station","townhall","doityourself","school","pharmacy","hospital","fire_station","bank","parking"];
const KA_AUS_STD=["parking"];
/* Symbole zum Auswählen (Material Icons, Apache 2.0) */
const KA_ICONS={local_grocery_store:"M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1.003 1.003 0 0 0 20 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z",shopping_cart:"M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1.003 1.003 0 0 0 20 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z",store:"M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z",storefront:"m21.9 8.89-1.05-4.37c-.22-.9-1-1.52-1.91-1.52H5.05c-.9 0-1.69.63-1.9 1.52L2.1 8.89c-.24 1.02-.02 2.06.62 2.88.08.11.19.19.28.29V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-6.94c.09-.09.2-.18.28-.28.64-.82.87-1.87.62-2.89zm-2.99-3.9 1.05 4.37c.1.42.01.84-.25 1.17-.14.18-.44.47-.94.47-.61 0-1.14-.49-1.21-1.14L16.98 5l1.93-.01zM13 5h1.96l.54 4.52c.05.39-.07.78-.33 1.07-.22.26-.54.41-.95.41-.67 0-1.22-.59-1.22-1.31V5zM8.49 9.52 9.04 5H11v4.69c0 .72-.55 1.31-1.29 1.31-.34 0-.65-.15-.89-.41a1.42 1.42 0 0 1-.33-1.07zm-4.45-.16L5.05 5h1.97l-.58 4.86c-.08.65-.6 1.14-1.21 1.14-.49 0-.8-.29-.93-.47-.27-.32-.36-.75-.26-1.17zM5 19v-6.03c.08.01.15.03.23.03.87 0 1.66-.36 2.24-.95.6.6 1.4.95 2.31.95.87 0 1.65-.36 2.23-.93.59.57 1.39.93 2.29.93.84 0 1.64-.35 2.24-.95.58.59 1.37.95 2.24.95.08 0 .15-.02.23-.03V19H5z",church:"M18 12.22V9l-5-2.5V5h2V3h-2V1h-2v2H9v2h2v1.5L6 9v3.22L2 14v8h8v-3c0-1.1.9-2 2-2s2 .9 2 2v3h8v-8l-4-1.78zm-6 1.28c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z",local_gas_station:"m19.77 7.23.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33a2.5 2.5 0 0 0 2.5 2.5c.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v16h10v-7.5h1.5v5a2.5 2.5 0 0 0 5 0V9c0-.69-.28-1.32-.73-1.77zM12 10H6V5h6v5zm6 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z",ev_station:"m19.77 7.23.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33a2.5 2.5 0 0 0 2.5 2.5c.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v16h10v-7.5h1.5v5a2.5 2.5 0 0 0 5 0V9c0-.69-.28-1.32-.73-1.77zM18 10c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zM8 18v-4.5H6L10 6v5h2l-4 7z",electric_car:"M18.92 2.01C18.72 1.42 18.16 1 17.5 1h-11c-.66 0-1.21.42-1.42 1.01L3 8v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1V8l-2.08-5.99zM6.5 12c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm11 0c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 7l1.5-4.5h11L19 7H5zm2 13h4v-2l6 3h-4v2z",electrical_services:"M21 14c0-.55-.45-1-1-1h-2v2h2c.55 0 1-.45 1-1zm-1 3h-2v2h2c.55 0 1-.45 1-1s-.45-1-1-1zm-8-3h-2v4h2c0 1.1.9 2 2 2h3v-8h-3c-1.1 0-2 .9-2 2zM5 13c0-1.1.9-2 2-2h1.5c1.93 0 3.5-1.57 3.5-3.5S10.43 4 8.5 4H5c-.55 0-1 .45-1 1s.45 1 1 1h3.5c.83 0 1.5.67 1.5 1.5S9.33 9 8.5 9H7c-2.21 0-4 1.79-4 4s1.79 4 4 4h2v-2H7c-1.1 0-2-.9-2-2z",school:"M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3 1 9l11 6 9-4.91V17h2V9L12 3z",local_pharmacy:"M21 5h-2.64l1.14-3.14L17.15 1l-1.46 4H3v2l2 6-2 6v2h18v-2l-2-6 2-6V5zm-5 9h-3v3h-2v-3H8v-2h3V9h2v3h3v2z",medication:"M6 3h12v2H6zm11 3H7c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-1 9h-2.5v2.5h-3V15H8v-3h2.5V9.5h3V12H16v3z",healing:"m17.73 12.02 3.98-3.98a.996.996 0 0 0 0-1.41l-4.34-4.34a.996.996 0 0 0-1.41 0l-3.98 3.98L8 2.29a1.001 1.001 0 0 0-1.41 0L2.25 6.63a.996.996 0 0 0 0 1.41l3.98 3.98L2.25 16a.996.996 0 0 0 0 1.41l4.34 4.34c.39.39 1.02.39 1.41 0l3.98-3.98 3.98 3.98c.2.2.45.29.71.29.26 0 .51-.1.71-.29l4.34-4.34a.996.996 0 0 0 0-1.41l-3.99-3.98zM12 9c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-4.71 1.96L3.66 7.34l3.63-3.63 3.62 3.62-3.62 3.63zM10 13c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2 2c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2-4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2.66 9.34-3.63-3.62 3.63-3.63 3.62 3.62-3.62 3.63z",medical_services:"M20 6h-4V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zM10 4h4v2h-4V4zm6 11h-3v3h-2v-3H8v-2h3v-3h2v3h3v2z",local_hospital:"M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z",emergency:"m20.79 9.23-2-3.46L14 8.54V3h-4v5.54L5.21 5.77l-2 3.46L8 12l-4.79 2.77 2 3.46L10 15.46V21h4v-5.54l4.79 2.77 2-3.46L16 12z",account_balance:"M4 10h3v7H4zm6.5 0h3v7h-3zM2 19h20v3H2zm15-9h3v7h-3zm-5-9L2 6v2h20V6z",euro:"M15 18.5A6.48 6.48 0 0 1 9.24 15H15l1-2H8.58c-.05-.33-.08-.66-.08-1s.03-.67.08-1H15l1-2H9.24A6.491 6.491 0 0 1 15 5.5c1.61 0 3.09.59 4.23 1.57L21 5.3A8.955 8.955 0 0 0 15 3c-3.92 0-7.24 2.51-8.48 6H3l-1 2h4.06a8.262 8.262 0 0 0 0 2H3l-1 2h4.52c1.24 3.49 4.56 6 8.48 6 2.31 0 4.41-.87 6-2.3l-1.78-1.77c-1.13.98-2.6 1.57-4.22 1.57z",local_fire_department:"m12 12.9-2.13 2.09c-.56.56-.87 1.29-.87 2.07C9 18.68 10.35 20 12 20s3-1.32 3-2.94c0-.78-.31-1.52-.87-2.07L12 12.9zm16 6-.44.55C14.38 8.02 12 7.19 12 5.3V2S4 6 4 13c0 2.92 1.56 5.47 3.89 6.86-.56-.79-.89-1.76-.89-2.8 0-1.32.52-2.56 1.47-3.5L12 10.1l3.53 3.47c.95.93 1.47 2.17 1.47 3.5 0 1.02-.31 1.96-.85 2.75 1.89-1.15 3.29-3.06 3.71-5.3.66-3.55-1.07-6.9-3.86-8.52z",fire_extinguisher:"M7 19h10v1c0 1.1-.9 2-2 2H9c-1.1 0-2-.9-2-2v-1zm0-1h10v-5H7v5zM17 3v6l-3.15-.66c-.01 0-.01.01-.02.02 1.55.62 2.72 1.98 3.07 3.64H7.1c.34-1.66 1.52-3.02 3.07-3.64-.33-.26-.6-.58-.8-.95L5 6.5v-1l4.37-.91C9.87 3.65 10.86 3 12 3c.7 0 1.34.25 1.85.66L17 3zm-4 3c-.03-.59-.45-1-1-1s-1 .45-1 1 .45 1 1 1 1-.45 1-1z",train:"M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h2.23l2-2H14l2 2h2v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-3.58-4-8-4zM7.5 17c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm3.5-7H6V6h5v4zm2 0V6h5v4h-5zm3.5 7c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z",directions_bus:"M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z",subway:"M7.01 9h10v5h-10zM17.8 2.8C16 2.09 13.86 2 12 2c-1.86 0-4 .09-5.8.8C3.53 3.84 2 6.05 2 8.86V22h20V8.86c0-2.81-1.53-5.02-4.2-6.06zm.2 13.08c0 1.45-1.18 2.62-2.63 2.62l1.13 1.12V20H15l-1.5-1.5h-2.83L9.17 20H7.5v-.38l1.12-1.12C7.18 18.5 6 17.32 6 15.88V9c0-2.63 3-3 6-3 3.32 0 6 .38 6 3v6.88z",local_parking:"M13 3H6v18h4v-6h3c3.31 0 6-2.69 6-6s-2.69-6-6-6zm.2 8H10V7h3.2c1.1 0 2 .9 2 2s-.9 2-2 2z",hardware:"m18 3-3 3V3H9C6.24 3 4 5.24 4 8h5v3h6V8l3 3h2V3h-2zM9 13v7c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-7H9z",handyman:"m21.67 18.17-5.3-5.3h-.99l-2.54 2.54v.99l5.3 5.3c.39.39 1.02.39 1.41 0l2.12-2.12a.996.996 0 0 0 0-1.41zm17.34 10.19 1.41-1.41 2.12 2.12a3 3 0 0 0 0-4.24l-3.54-3.54-1.41 1.41V1.71l-.7-.71-3.54 3.54.71.71h2.83l-1.41 1.41 1.06 1.06-2.89 2.89-4.13-4.13V5.06L4.83 2.04 2 4.87 5.03 7.9h1.41l4.13 4.13-.85.85H7.6l-5.3 5.3a.996.996 0 0 0 0 1.41l2.12 2.12c.39.39 1.02.39 1.41 0l5.3-5.3v-2.12l5.15-5.15 1.06 1.05z",home_repair_service:"M18 16h-2v-1H8v1H6v-1H2v5h20v-5h-4zm2-8h-3V6c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v4h4v-2h2v2h8v-2h2v2h4v-4c0-1.1-.9-2-2-2zm-5 0H9V6h6v2z",construction:"m13.783 15.172 2.121-2.121 5.996 5.996-2.121 2.121zM17.5 10c1.93 0 3.5-1.57 3.5-3.5 0-.58-.16-1.12-.41-1.6l-2.7 2.7-1.49-1.49 2.7-2.7c-.48-.25-1.02-.41-1.6-.41C15.57 3 14 4.57 14 6.5c0 .41.08.8.21 1.16l-1.85 1.85-1.78-1.78.71-.71-1.41-1.41L12 3.49a3 3 0 0 0-4.24 0L4.22 7.03l1.41 1.41H2.81l-.71.71 3.54 3.54.71-.71V9.15l1.41 1.41.71-.71 1.78 1.78-7.41 7.41 2.12 2.12L16.34 9.79c.36.13.75.21 1.16.21z",warehouse:"M22 21V7L12 3 2 7v14h5v-9h10v9h5zm-11-2H9v2h2v-2zm2-3h-2v2h2v-2zm2 3h-2v2h2v-2z",local_cafe:"M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2a2 2 0 0 0 2-2V5c0-1.11-.89-2-2-2zm0 5h-2V5h2v3zM4 19h16v2H4z",restaurant:"M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z",bakery_dining:"M19.28 16.34 17.46 15s.32-.59.96-1.78a.944.944 0 0 1 1.6 0l.81 1.26c.19.3.21.68.06 1l-.22.47a.94.94 0 0 1-1.39.39zm-14.56 0a.946.946 0 0 1-1.39-.38l-.23-.47c-.15-.32-.13-.7.06-1l.81-1.26a.944.944 0 0 1 1.6 0c.65 1.18.97 1.77.97 1.77l-1.82 1.34zm10.64-6.97c.09-.68.73-1.06 1.27-.75l1.59.9c.46.26.63.91.36 1.41L16.5 15h-1.8l.66-5.63zm-6.73 0L9.3 15H7.5l-2.09-4.08c-.27-.5-.1-1.15.36-1.41l1.59-.9c.53-.3 1.18.08 1.27.76zM13.8 15h-3.6l-.74-6.88c-.07-.59.35-1.12.88-1.12h3.3c.53 0 .94.53.88 1.12L13.8 15z",place:"M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z",push_pin:"M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z",star:"M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",flag:"M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z"};
/* Einstellungen der Karte (Entwickler, Übersicht › Einstellungen › „Karte beim Kunden“): firmenweit in einstellungen/karte
   {radius, max, abstand, pin, arten:{art:{an,farbe}}, rang:[…]} – fehlt etwas, gilt der Standard */
const KA_STD={radius:800,max:12,abstand:90,pin:""};
function kaCfg(){ const r=DB.einstellungen&&DB.einstellungen.get("karte"), o=r&&!r.deleted?r:{}, A=o.arten||{};
  const rang=(Array.isArray(o.rang)?o.rang.filter(k=>POI_ART[k]):[]).concat(POI_RANG_STD.filter(k=>!(o.rang||[]).includes(k)));
  return {radius:+o.radius||KA_STD.radius,max:+o.max||KA_STD.max,abstand:o.abstand!=null?+o.abstand:KA_STD.abstand,pin:o.pin||"",rang,
    weit:o.weit!=null?+o.weit:10000,off:o.off!==false,offR:+o.offR||1000,
    an:k=>A[k]&&A[k].an!=null?A[k].an!==false:!KA_AUS_STD.includes(k),farbe:k=>(A[k]&&A[k].farbe)||POI_ART[k][1],
    icon:k=>(A[k]&&A[k].icon&&KA_ICONS[A[k].icon])||POI_ART[k][2]}; }
const POI_RANG=POI_RANG_STD;
/* Zwischenspeicher je Ort: Treffer 30 Tage, „nichts gefunden“ nur 1 Tag (sonst bleibt ein ausgelasteter Server einen Monat lang hängen).
   META.poi aus älteren Fassungen kann solche leeren Antworten enthalten → einmalig verworfen (poi2). */
async function kartePoiHolen(g){ const C=kaCfg(), key=g.lat.toFixed(4)+","+g.lon.toFixed(4)+"|"+C.radius+"|3"+(C.an("parking")?"p":""); if(META.poi) delete META.poi; META.poi2=META.poi2||{}; const alt=META.poi2[key];
  /* Overpass-Treffer 30 Tage; Ersatzquellen (vollständig nicht sicher) nur 1 Tag; nichts gefunden 1 Stunde */
  if(alt&&Date.now()-alt.t<(!alt.L.length?1/24:alt.q==="ov"?30:1)*864e5){ KARTE.alle=alt.L; KARTE.alleT=alt.t; return kaFiltern(alt.L,g,C); }
  const um=`(around:${C.radius},${g.lat},${g.lon})`, q=`[out:json][timeout:15];(nwr${um}["shop"~"^(supermarket|doityourself)$"];nwr${um}["amenity"~"^(place_of_worship|fuel|charging_station|school|pharmacy|townhall|hospital|bank|fire_station${C.an("parking")?"|parking":""})$"];nwr${um}["railway"="station"];);out center 80;`;
  /* Overpass-Server sind oft ausgelastet (Okt. 2026: alle vier zeitweise ohne Antwort): alle gleichzeitig fragen, die erste brauchbare Antwort zählt (max. 10 s).
     Klappt keiner, ersatzweise Nominatim (je Art eine Suche im Kartenausschnitt, eine pro Sekunde laut Nutzungsregeln). */
  const ov=srv=>new Promise((ok,no)=>{ const ab=new AbortController(), t=setTimeout(()=>ab.abort(),10000);
    fetch(srv,{method:"POST",body:"data="+encodeURIComponent(q),headers:{"Content-Type":"application/x-www-form-urlencoded"},signal:ab.signal}).then(r=>r.ok?r.json():Promise.reject(r.status))
      .then(j=>{ /* ausgelastet: Overpass antwortet trotzdem mit 200, leerer Liste und „remark: runtime error …“ */ if(j&&Array.isArray(j.elements)&&!(j.remark&&/error|timeout|busy|out of memory/i.test(j.remark))) ok(j); else no(0); }).catch(no).finally(()=>clearTimeout(t)); });
  const SRV=["https://overpass-api.de/api/interpreter","https://overpass.private.coffee/api/interpreter","https://maps.mail.ru/osm/tools/overpass/api/interpreter","https://overpass.kumi.systems/api/interpreter"];
  const phP=kartePoiPhoton(g,C);   /* Ersatz gleich mitstarten – fällt Overpass aus, ist er schon da */
  let j=await new Promise(ok=>{ let offen=SRV.length; SRV.forEach(u=>ov(u).then(ok,()=>{ if(!--offen) ok(null); })); });
  let quelle="ov"; if(!j){ quelle="ph"; j=await phP; }
  if(!j){ quelle="nom"; j=await kartePoiNominatim(g,C.radius); }
  if(!j) throw new Error("Anhaltspunkte nicht erreichbar");
  const d=(a,b)=>Math.hypot((a.lat-b.lat)*111000,(a.lon-b.lon)*111000*Math.cos(a.lat*Math.PI/180));
  let L=(j.elements||[]).map(e=>{ const t=e.tags||{}, art=t.shop==="supermarket"?"supermarket":t.shop==="doityourself"?"doityourself":t.railway==="station"?"station":t.amenity, lat=e.lat||(e.center&&e.center.lat), lon=e.lon||(e.center&&e.center.lon);
    return POI_ART[art]&&lat?{art,lat,lon,n:String(t.name||t.brand||POI_ART[art][0]).slice(0,28)}:null; }).filter(Boolean);
  /* gemerkt werden alle Treffer (bis 80) – Auswahl, Reihenfolge, Höchstzahl und Abstand erst beim Anzeigen, damit Einstellungen sofort wirken */
  L=L.filter(x=>d(x,g)>25).slice(0,80).map(x=>({art:x.art,lat:x.lat,lon:x.lon,n:x.n})); const W=L;
  META.poi2[key]={t:Date.now(),L:W,q:quelle}; KARTE.poiQ=quelle; KARTE.alle=W; KARTE.alleT=Date.now(); const ks=Object.keys(META.poi2); if(ks.length>60) delete META.poi2[ks[0]]; metaSave(); return kaFiltern(W,g,C); }
function kaFiltern(L,g,C){ const d=(a,b)=>Math.hypot((a.lat-b.lat)*111000,(a.lon-b.lon)*111000*Math.cos(a.lat*Math.PI/180));
  const S=L.filter(x=>POI_ART[x.art]&&C.an(x.art)).map(x=>Object.assign({},x,{d:d(x,g)})).sort((a,b)=>C.rang.indexOf(a.art)-C.rang.indexOf(b.art)||a.d-b.d);
  const W=[]; for(const x of S){ if(W.length>=C.max) break; if(C.abstand&&W.some(y=>d(x,y)<C.abstand)) continue; W.push(x); } return W; }
/* Ersatz über Nominatim: Suchbegriffe, die Nominatim als Kategorie versteht; Ergebnis im Overpass-Format */
const POI_NOM=[["supermarket","Supermarkt","shop/supermarket"],["place_of_worship","place of worship","amenity/place_of_worship"],["fuel","Tankstelle","amenity/fuel"],["station","railway station","railway/station"],
  ["charging_station","charging station","amenity/charging_station"],["doityourself","Baumarkt","shop/doityourself"],
  ["townhall","Rathaus","amenity/townhall"],["school","Schule","amenity/school"],["pharmacy","Apotheke","amenity/pharmacy"],["hospital","Krankenhaus","amenity/hospital"],["fire_station","Feuerwehr","amenity/fire_station"],["bank","Banken","amenity/bank"]];
/* Ersatz 1 (05.11.2026): Photon (komoot) – eine einzige Abfrage im Umkreis für alle Arten, schnell und ohne 1-pro-Sekunde-Grenze.
   Vorher ging die Ersatzsuche Art für Art über Nominatim (über 10 s) und blieb bei Abbruch oder Sperre unvollständig – z. B. bei Merten nur Kirchen, obwohl die Feuerwehr 80 m entfernt ist. */
const PH_TAG={supermarket:"shop:supermarket",doityourself:"shop:doityourself",station:"railway:station"};
async function kartePoiPhoton(g,C){ try{ const A=Object.keys(POI_ART).filter(k=>C.an(k)), tags=A.map(k=>"&osm_tag="+encodeURIComponent(PH_TAG[k]||"amenity:"+k)).join("");
    const ab=new AbortController(), t=setTimeout(()=>ab.abort(),12000);
    const r=await fetch(`https://photon.komoot.io/reverse?lon=${g.lon}&lat=${g.lat}&radius=${(C.radius/1000).toFixed(2)}&limit=50&lang=de${tags}`,{signal:ab.signal}); clearTimeout(t); if(!r.ok) return null;
    const F=(await r.json()).features||[]; return {elements:F.map(f=>{ const p=f.properties||{}, c=(f.geometry||{}).coordinates||[]; return {lat:c[1],lon:c[0],tags:{[p.osm_key]:p.osm_value,name:p.name||""}}; })}; }catch(e){ return null; } }
async function kartePoiNominatim(g,rad){ const f=(rad||800)/800, dx=.011*f, dy=.0072*f, vb=[g.lon-dx,g.lat+dy,g.lon+dx,g.lat-dy].join(","), E=[]; let ok=0;
  for(const [art,q,typ] of POI_NOM){
    try{ const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&bounded=1&accept-language=de&viewbox=${vb}&q=${encodeURIComponent(q)}`); if(r.ok){ ok++;
        (await r.json()).filter(x=>`${x.category}/${x.type}`===typ).forEach(x=>{ const [k,v]=typ.split("/"); E.push({lat:+x.lat,lon:+x.lon,tags:{[k]:v,name:x.name||""}}); }); } }catch(e){}
    await new Promise(r=>setTimeout(r,1100)); }
  return ok?{elements:E}:null; }
async function kartePoi(g,a){ (KARTE.poi||[]).forEach(m=>m.remove()); KARTE.poi=[];
  let L=[]; try{ L=await kartePoiHolen(g); }catch(e){ console.warn("Anhaltspunkte:",e.message); KARTE.poiA=null; return; }
  const el=document.getElementById("kdKarte"); if(!el||el.dataset.a!==a||!KARTE.map) return;
  const C=kaCfg(); KARTE.poi=L.map(x=>{ const [t]=POI_ART[x.art], pfad=C.icon(x.art), f=C.farbe(x.art), d=document.createElement("div"); d.className="kd-poi"; d.title=`${t}: ${x.n}`;
    d.addEventListener("click",e=>{ e.stopPropagation(); const an=!d.classList.contains("zeig"); document.querySelectorAll(".kd-poi.zeig").forEach(x=>x.classList.remove("zeig")); d.classList.toggle("zeig",an); });
    d.innerHTML=`<i style="--poi:${f}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${pfad}"/></svg></i><span>${esc(x.n)}</span>`;
    return new maplibregl.Marker({element:d,anchor:"left",offset:[-13,0]}).setLngLat([x.lon,x.lat]).addTo(KARTE.map); });
  if(KARTE.mk){ const p=KARTE.mk.getElement(); p.parentNode&&p.parentNode.appendChild(p); }
  if(typeof nahFuellen==="function") nahFuellen(g,a); if(typeof karteOffline==="function") setTimeout(()=>karteOffline(g),2500); }
function karteVorlagePoiAus(){ try{ const st=KARTE.map.getStyle(); (st&&st.layers||[]).forEach(l=>{ if(/^poi/.test(l.id)) KARTE.map.setLayoutProperty(l.id,"visibility","none"); }); }catch(e){} }
const karteGrenze=c=>{ const f=Math.max(1,kaCfg().radius/800); return [[c[0]-.022*f,c[1]-.014*f],[c[0]+.022*f,c[1]+.014*f]]; };
async function karteLaden(a){
  const el=document.getElementById("kdKarte"); if(!el||el.dataset.a!==a) return;
  let g; try{ g=await karteGeo(a); }catch(e){ return karteFehler(el,"Karte gerade nicht erreichbar"); }
  if(g.nix) return karteFehler(el,"Adresse auf der Karte nicht gefunden");
  if(g.ungenau){ const h=el.querySelector(".kd-ungenau")||el.appendChild(Object.assign(document.createElement("div"),{className:"kd-ungenau"})); h.textContent="Straße nicht gefunden – Karte zeigt die Postleitzahl"; }
  try{ await karteLib(); }catch(e){ return karteFehler(el,"Karte gerade nicht erreichbar"); }
  const el2=document.getElementById("kdKarte"); if(!el2||el2.dataset.a!==a) return;
  const slot=el2.querySelector(".kd-slot"), stil=kDunkel()?"satellit":"liberty", c=[g.lon,g.lat];
  if(!KARTE.map){
    KARTE.el=document.createElement("div"); KARTE.el.className="kd-map"; slot.appendChild(KARTE.el); KARTE.stil=stil;
    /* Umschauen erlaubt, aber nur in der Nähe: Zoom 13,5–18,5 und ca. 1,5 km um den Ort. Finger: mit zwei Fingern, PC: Strg/⌘ + Mausrad oder +/− */
    KARTE.map=new maplibregl.Map({container:KARTE.el,style:karteStil(stil),center:c,zoom:15.2,minZoom:13.5,maxZoom:18.5,maxBounds:karteGrenze(c),
      dragRotate:false,pitchWithRotate:false,touchPitch:false,keyboard:false,cooperativeGestures:false,scrollZoom:false,attributionControl:false,fadeDuration:0,
      locale:{"CooperativeGesturesHandler.WindowsHelpText":"Zum Zoomen Strg + Mausrad – oder + und −","CooperativeGesturesHandler.MacHelpText":"Zum Zoomen ⌘ + Mausrad – oder + und −","CooperativeGesturesHandler.MobileHelpText":"Mit zwei Fingern verschieben und zoomen",
        "NavigationControl.ZoomIn":"Vergrößern","NavigationControl.ZoomOut":"Verkleinern"}});
    KARTE.map.touchZoomRotate.disableRotation();
    /* 05.11.2026 (Max): mit einem Finger verschieben, mit zwei Fingern zoomen. Mausrad scrollt weiter die Seite – zoomen am PC mit Strg/⌘ + Mausrad, Doppelklick oder + und − */
    KARTE.el.addEventListener("wheel",e=>{ if(!(e.ctrlKey||e.metaKey)||!KARTE.map) return; e.preventDefault(); KARTE.map.easeTo({zoom:KARTE.map.getZoom()-Math.max(-1,Math.min(1,e.deltaY/100))*.6,duration:120,around:KARTE.map.unproject([e.offsetX,e.offsetY])}); },{passive:false});
    KARTE.map.on("styledata",karteVorlagePoiAus);
    KARTE.map.on("zoom",()=>{ const k=document.getElementById("kdKarte"); if(k) k.classList.toggle("fern",KARTE.map.getZoom()<14.6); });
    karteKnoepfe(KARTE.map,KARTE.el);
    KARTE.map.on("moveend",()=>{ const z=document.querySelector("#kdKarte .kd-zentr"); if(!z||!KARTE.mk) return; const m=KARTE.map.project(KARTE.mk.getLngLat()), cc=KARTE.map.project(KARTE.map.getCenter());
      z.hidden=Math.hypot(m.x-cc.x,m.y-cc.y)<30&&Math.abs(KARTE.map.getZoom()-15.2)<.3; });
    /* falls der dunkle Kartenstil nicht lädt: hellen nehmen */
    KARTE.map.on("error",ev=>{ if(KARTE.stil==="liberty"&&!KARTE.map.isStyleLoaded()&&!KARTE.ersatz){ KARTE.ersatz=1; KARTE.stil="positron"; KARTE.map.setStyle(karteStil("positron")); } });
    if(window.ResizeObserver) new ResizeObserver(()=>{ if(KARTE.map&&KARTE.el.isConnected) KARTE.map.resize(); }).observe(KARTE.el);
    const m=document.createElement("div"); m.className="kd-pin"; if(kaCfg().pin) m.style.setProperty("--pin",kaCfg().pin); KARTE.mk=new maplibregl.Marker({element:m,anchor:"bottom"}).setLngLat(c).addTo(KARTE.map);
  } else {
    slot.appendChild(KARTE.el); KARTE.map.resize();
    if(KARTE.stil!==stil){ KARTE.stil=stil; KARTE.map.setStyle(karteStil(stil)); }
    const alt=KARTE.mk.getLngLat(); KARTE.mk.setLngLat(c); KARTE.map.setMaxBounds(karteGrenze(c));
    if(Math.abs(alt.lng-c[0])+Math.abs(alt.lat-c[1])>1e-6) KARTE.map.easeTo({center:c,duration:500}); else KARTE.map.jumpTo({center:c});
  }
  const l=el2.querySelector(".kd-lade"); if(l) l.hidden=true;
  if(typeof parkKartePin==="function") parkKartePin();
  if(KARTE.poiA!==a||!(KARTE.poi||[]).length){ KARTE.poiA=a; kartePoi(g,a); }
}
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",()=>{ const el=document.getElementById("kdKarte"); if(el) karteLaden(el.dataset.a); });

/* Seitenkopf der Kundenansicht: Eckdaten und Karte nebeneinander (ab 900 px), darunter einspaltig */
const kdOben=(r,kind,ss)=>`<div class="kd-oben">${infoKarte(r,kind)}${typeof parkKarte==="function"?parkKarte(r,kind):""}${karteView(r,ss||[])}<div class="kd-nah kd-nah-k" id="kdNah" hidden></div></div>`;
/* Abschnittskopf mit rundem Plus rechts – wie in der Übersicht */
/* Kunde/Standort: kein ⋮ – Bearbeiten steht als Schnellaktion in der Kontaktkarte, Löschen im Bearbeiten-Fenster */
function kdKopfKnopf(){ const b=document.getElementById("menuBtn"); if(b&&typeof VIEW_KIND!=="undefined"&&VIEW_KIND[nav.v]) b.hidden=true; }
const kdLoeschKnopf=(rec,darf)=>rec&&darf&&typeof nav!=="undefined"&&nav.id===rec.id?`<button class="btn-text danger" data-act="locDelAsk">Löschen</button>`:"";
const karteKopf=(t,act,label,extra)=>`<div class="card-kopf"><h3>${t}</h3>${act?`<span class="ab-btns"><button class="ab-ic" data-act="${act}"${extra||""} aria-label="${esc(label)}" title="${esc(label)}">${icon("add")}</button></span>`:""}</div>`;
const kdKopf=(t,act,label,extra)=>`<div class="sec-row"><div class="sec-lbl">${t}</div>${act?`<span class="ab-btns"><button class="ab-ic" data-act="${act}"${extra||""} aria-label="${esc(label)}" title="${esc(label)}">${icon("add")}</button></span>`:""}</div>`;

/* Klicks der Kundenansicht – eigene Abfangung, die Apps brauchen dafür nichts im eigenen switch */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="ktNeu"],[data-act="ktEdit"],[data-act="ktRolleWahl"],[data-act="ktSave"],[data-act="ktDel"],[data-act="karteZentr"],[data-act="karteOrt"],[data-act="karteOrtMenu"]'); if(!b) return;
  e.stopPropagation(); e.preventDefault(); const a=b.dataset.act;
  if(a==="ktNeu"||a==="ktEdit"){ const kind=b.dataset.kind, r=DB[kind]&&DB[kind].get(nav.id); if(!r||!kdDarf(r)) return; ktDialog(kind,r,b.dataset.k?kontakteVon(r).find(x=>x.id===b.dataset.k):null); }
  else if(a==="ktRolleWahl"){ const i=document.getElementById("f_ktRolle"); if(i){ i.value=b.dataset.v; i.dispatchEvent(new Event("input",{bubbles:true})); i.parentElement.classList.add("fl"); } }
  else if(a==="ktSave") ktSpeichern(false);
  else if(a==="ktDel") ktSpeichern(true);
  else if(a==="karteZentr"){ if(KARTE.map&&KARTE.mk) KARTE.map.easeTo({center:KARTE.mk.getLngLat(),zoom:15.2,duration:500}); }
  else if(a==="karteOrt"){ karteWahl[b.dataset.r]=b.dataset.id; render(); }
  /* ab 3 Standorten: Menü mit allen Orten (Name · Ort), aktueller markiert */
  else if(a==="karteOrtMenu"&&typeof kontextMenu==="function"){ const rid=b.dataset.r, O=(KARTE.orte||{})[rid]; if(!O||!O.length) return;
    const akt=O.find(x=>x.id===karteWahl[rid])||O[0], q=b.getBoundingClientRect();
    const stadt=a=>{ const t=String(a).split(",").pop().trim().replace(/^\d{5}\s*/,""); return t; };
    kontextMenu(q.left,q.bottom,O.map(x=>({t:x.t+(stadt(x.a)?" · "+stadt(x.a):""),ic:"ort",an:x===akt,fn:()=>{ karteWahl[rid]=x.id; render(); }}))); }
},true);

/* ===== Kundenart: Privat · Gewerbe · Industrie =====
   Wie in Handwerker-/Wartungssoftware: Kunde → Standort/Objekt → Gebäude/Bauteil → Ebene → Raum.
   Die Art steuert nur, was vorgeschlagen und eingeblendet wird – sie sperrt nichts (ein wachsender Gewerbekunde
   bekommt Bauteile oder einen Rahmenauftrag, ohne umgestellt werden zu müssen).
   Gespeichert am Kunden: art, bei Privat anrede/vorname/nachname (name = „Vorname Nachname“ für Suche und Ordner).
   Bauteile/Ebenen als Text („A, B, C“) am Kunden (ein Werk) oder am Standort (mehrere Liegenschaften).
   Ohne gesetzte Art wird sie aus dem Namen vorgeschlagen (GmbH, AG, KG … ⇒ Gewerbe, sonst Privat). */
Object.assign(IC,{ebene:"M11.99 18.54l-7.37-5.73L3 14.07l9 7 9-7-1.63-1.27-7.38 5.74zM12 16l7.36-5.73L21 9l-9-7-9 7 1.63 1.27L12 16z",kdGeb:IC.kdGeb||"M15 11V5l-3-3-3 3v2H3v14h18V11h-6zm-8 8H5v-2h2v2zm0-4H5v-2h2v2zm0-4H5V9h2v2zm6 8h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V9h2v2zm0-4h-2V5h2v2zm6 12h-2v-2h2v2zm0-4h-2v-2h2v2z"});
const KD_ARTEN=[["privat","Privat"],["gewerbe","Gewerbe"],["industrie","Industrie"]];
const KD_ART_LANG={privat:"Privatkunde",gewerbe:"Gewerbekunde",industrie:"Industriekunde",kontakt:"Kontakt"};
const KD_FIRMA_RE=/(\bgmbh|\bag\b|\bkg\b|\bohg\b|\bug\b|\bgbr\b|mbh\b|\be\.\s?k\b|\be\.\s?v\b|\bco\.|\bltd\b|\binc\b|\bse\b|kgaa|stiftung|apotheke|praxis|gemeinde|stadt |schule|kirche|klinik|hotel|gaststätte|autohaus|bäckerei|metzgerei|verwaltung|werk\b|werke\b|\bgruppe\b)/i;
const kdArt=k=>k&&k.art==="kontakt"?"kontakt":k&&KD_ARTEN.some(x=>x[0]===k.art)?k.art:(KD_FIRMA_RE.test(String(k&&k.name||""))?"gewerbe":"privat");
/* Symbol je Kundenart (26.11.2026): Privat = Haus, Gewerbe = Laden, Industrie = Fabrik – überall, wo ein Kunde als Zeile/Kachel steht */
Object.assign(IC,{kdPriv:"M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",kdGew:"M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z",kdInd:"M2 22V10l7-3v2l5-2v3h3.3l.9-8h2.6l.9 8H22v12H2zm5-4h2v-4H7v4zm4 0h2v-4h-2v4zm4 0h2v-4h-2v4z"});
/* Verteiler-Symbol (26.11.2026): Kasten mit Hutschienen und Automaten – statt des Messgeräts */
IC.vtKasten="M5 2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 2v16h14V4zM6 6h12v1H6zm0 7h12v1H6zM7 7.5h2.5v4H7zm3.75 0h2.5v4h-2.5zm3.75 0H17v4h-2.5zM7 14.5h2.5v4H7zm3.75 0h2.5v4h-2.5z";
const kdIc=k=>k?({privat:"kdPriv",gewerbe:"kdGew",industrie:"kdInd",kontakt:"person"})[kdArt(k)]||"firma":"firma";
/* Kundenbild überall (Max 17.12.2026): Logo, wenn eines hinterlegt ist, sonst das Symbol der Kundenart */
const kdSym=k=>k&&k.logo?`<img class="kd-logo" src="${esc(k.logo)}" alt="">`:icon(kdIc(k));
const kdListe=t=>Array.isArray(t)?t:String(t||"").split(/\s*[,;\n]\s*/).map(x=>x.trim()).filter(Boolean);
const kdOrteTitel=k=>kdArt(k)==="privat"?"Weitere Objekte":"Standorte";
const kdKeinOrt=k=>kdArt(k)==="privat"?"Das Objekt ist die Adresse des Kunden. Ein weiteres nur, wenn er z. B. ein zweites Haus hat.":"";
/* ===== Kundenseite – EIN Aufbau für alle Apps (Entscheidung Max 04.11.2026) =====
   Kopf + Karte · Ansprechpartner · [Block der App] · Weitere Objekte/Standorte · Dokumente und Fotos.
   Der Block zeigt nur, was die App kann (EVSE: Prüfverlauf, Baustelle: Baustellen, Gebäudetechnik: Prüfungen + Verteiler);
   die Übersicht zeigt alle Blöcke. Kein schwebender Knopf – Neues über das Plus im jeweiligen Abschnitt. */
function kdOrteBlock(k,ss){ return kdKopf(kdOrteTitel(k),kdDarf(k)&&"newStandort",kdArt(k)==="privat"?"Objekt hinzufügen":"Standort hinzufügen")
  +((typeof hsZeile==="function"?hsZeile(k):"")||ss.length?`<div class="list">${typeof hsZeile==="function"?hsZeile(k):""}${ss.map(s=>locItem("standorte",s)).join("")}</div>`:`<p class="meta">${esc(kdKeinOrt(k)||"Nur nötig, wenn der Kunde mehrere Adressen hat (z. B. Werk und Lager).")}</p>`); }
function kdSeite(r,kind,block){ const ss=kind==="kunden"?standorteVon(r.id):[];
  if(kdIos()&&(kind==="kunden"||kind==="standorte")) return kdSeiteIOS(r,kind,block,ss);
  const kv=kind==="kunden"&&typeof kvAbschnitt==="function";   /* Erinnerungen oben, Verlauf ganz unten (CRM, Max 17.12.2026) */
  return `<div class="narrow kd-seite">${kdOben(r,kind,ss)}${kv?kvErinKarte(r):""}${kontakteView(kind,r)}${block||""}${kind==="kunden"?kdOrteBlock(r,ss):""}${ablageView(kind,r)}${kv?kvAbschnitt(r,false):""}</div>`; }
/* Eheleute (Max 16.12.2026): beide Vornamen, zweiter Nachname nur, wenn er anders ist (vorname2, nachname2) */
const KD_ANREDE=[["herr","Herr"],["frau","Frau"],["eheleute","Eheleute"],["","Ohne"]];
const kdAnrede=k=>({herr:"Herr",frau:"Frau",eheleute:"Eheleute"})[k&&k.anrede]||"";
const kdEheName=(v,n,v2,n2)=>{ v=(v||"").trim(); n=(n||"").trim(); v2=(v2||"").trim(); n2=(n2||"").trim();
  if(!v2&&!n2) return [v,n].filter(Boolean).join(" ");
  return n2&&n2!==n?`${[v,n].filter(Boolean).join(" ")} und ${[v2,n2].filter(Boolean).join(" ")}`:`${[v,v2].filter(Boolean).join(" und ")} ${n}`.trim(); };
/* Bearbeiten-Fenster (in allen Apps) nach dem Öffnen ergänzen: Kundenart, Privat-Felder, Bauteile/Ebenen */
let KD_NEU_KONTAKT=false;
function kdDlgErweitern(kind,rec){ const d=document.getElementById("dlg"), fg=d&&d.querySelector(".fg1"); if(!fg||!["kunden","standorte"].includes(kind)) return; const r=rec||{};
  const hid=(f,v)=>`<input type="hidden" data-f="${f}" value="${esc(v||"")}">`;
  const struktur=(zeigen)=>`<div class="kd-strukt"${zeigen?"":" hidden"}><div class="lbl" style="margin:12px 4px 6px">Gebäude und Ebenen (für Meldungen und Prüfungen)</div>
    ${tf("bauteile","Gebäude / Bauteile (mit Komma trennen)",kdListe(r.bauteile).join(", "),{form:true,ph:"z. B. A, B, C, D, E"})}${tf("ebenen","Ebenen (mit Komma trennen)",kdListe(r.ebenen).join(", "),{form:true,ph:"z. B. UG, EG, Level 1, Level 2"})}</div>`;
  if(kind==="kunden"&&((rec&&rec.art==="kontakt")||(!rec&&KD_NEU_KONTAKT))){ fg.insertAdjacentHTML("afterbegin",hid("art","kontakt")); const kn=fg.querySelector('[data-f="kdnr"]'); if(kn) kn.closest(".tf").hidden=true; const nf=fg.querySelector('[data-f="name"]'); if(nf) nf.placeholder="z. B. EDV Achenbach, Mennekes Support"; telFelder(d,r); adrHelfer(d); return; }
  if(kind==="kunden"){ const art=rec?kdArt(r):"privat", t=nameTeile(r.name||"");
    fg.insertAdjacentHTML("afterbegin",`<div class="kd-artw">${hid("art",art)}<div class="lbl" style="margin:0 4px 6px">Kundenart</div>${seg("kdArtW",art,KD_ARTEN)}</div>
      <div class="kd-priv"${art==="privat"?"":" hidden"}>${hid("anrede",r.anrede||"")}<div class="lbl" style="margin:8px 4px 6px">Anrede</div>${seg("kdAnrW",r.anrede||"",KD_ANREDE)}
        <div class="row2" style="margin-top:12px">${tf("vorname","Vorname",r.vorname||(r.art?"":t.vor)||"",{form:true})}${tf("nachname","Nachname",r.nachname||(r.art?"":t.nach)||"",{form:true})}</div>
        <div class="row2 kd-ehe" style="margin-top:12px"${r.anrede==="eheleute"?"":" hidden"}>${tf("vorname2","Vorname Ehepartner",r.vorname2||"",{form:true})}${tf("nachname2","Nachname Ehepartner",r.nachname2||"",{form:true,ph:"nur, wenn anders"})}</div></div>`);
    kdArtAnwenden(art); }
  /* Gebäude, Ebenen, Verteiler und Maschinen pflegt jetzt die Seite „Anlagen“ (Übersicht) – ein Modell für alle Apps */
  if(kind==="kunden") telFelder(d,r);
  /* Kunde bearbeiten: „Mit Kunde zusammenführen“ (Chef und Büro) */
  if(kind==="kunden"&&rec&&rec.id&&(ME.admin||ME.buero)) fg.insertAdjacentHTML("beforeend",`<div class="list" style="margin-top:16px"><div class="li" role="button" tabindex="0" data-act="kdmAsk" data-id="${esc(rec.id)}"><span class="av">${icon("move")}</span><span class="lt"><span class="h">Mit Kunde zusammenführen</span><span class="s">Doppelt angelegt? Beide werden zu einem – Standorte, Prüfungen und alle Daten bleiben</span></span>${icon("chev")}</div></div>`);
  /* Standort bearbeiten: „Zum Hauptsitz machen“ (Chef und Büro) */
  if(kind==="standorte"&&rec&&rec.id&&(ME.admin||ME.buero)) fg.insertAdjacentHTML("beforeend",`<div class="list" style="margin-top:16px"><div class="li" role="button" tabindex="0" data-act="ortMergeAsk" data-id="${esc(rec.id)}"><span class="av">${icon("move")}</span><span class="lt"><span class="h">Zusammenführen</span><span class="s">Doppelt angelegt? In den ${hsWk(rec.kundeId)} oder einen anderen Standort übernehmen – alle Daten bleiben</span></span>${icon("chev")}</div><div class="li" role="button" tabindex="0" data-act="hsTauschAsk" data-id="${esc(rec.id)}"><span class="av">${icon("firma")}</span><span class="lt"><span class="h">Zum ${hsWk(rec.kundeId)} machen</span><span class="s">${hsWk(rec.kundeId)==="Wohnsitz"?"Wenn der Kunde hierher umzieht – der bisherige Wohnsitz wird ein Standort":"Wenn die Firma ihre Zentrale hierher verlegt – der bisherige Hauptsitz wird ein Standort"}</span></span>${icon("chev")}</div></div>`);
  if(typeof parkDlgFelder==="function") parkDlgFelder(d,rec);
  adrHelfer(d);
}
function kdArtAnwenden(art){ const d=document.getElementById("dlg"); if(!d) return; const priv=art==="privat";
  const pv=d.querySelector(".kd-priv"); if(pv) pv.hidden=!priv;
  const nf=d.querySelector('[data-f="name"]'), tfN=nf&&nf.closest(".tf"); if(tfN) tfN.hidden=priv;
  if(nf) nf.placeholder=art==="industrie"?"z. B. Merten GmbH":"z. B. Musterfirma GmbH";
  const wf=d.querySelector('[data-f="web"]'), tfW=wf&&wf.closest(".tf"); if(tfW&&!wf.value) tfW.hidden=priv; /* Privatleute haben selten eine Webseite */
  const st=d.querySelector(".kd-strukt"); if(st&&art==="industrie") st.hidden=false;
  if(priv) kdNameAusTeilen(); }
function kdNameAusTeilen(){ const d=document.getElementById("dlg"); if(!d) return; const v=d.querySelector('[data-f="vorname"]'), n=d.querySelector('[data-f="nachname"]'), nf=d.querySelector('[data-f="name"]');
  const an=d.querySelector('input[type=hidden][data-f="anrede"]'), ehe=an&&an.value==="eheleute", v2=d.querySelector('[data-f="vorname2"]'), n2=d.querySelector('[data-f="nachname2"]');
  if(v&&n&&nf&&(v.value.trim()||n.value.trim())) nf.value=ehe?kdEheName(v.value,n.value,v2&&v2.value,n2&&n2.value):[v.value.trim(),n.value.trim()].filter(Boolean).join(" "); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="kdArtW"],[data-act="kdAnrW"]'); if(!b) return; e.stopImmediatePropagation(); e.preventDefault();
  b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); if(typeof segInd==="function") segInd();
  const d=document.getElementById("dlg"), f=b.dataset.act==="kdArtW"?"art":"anrede", h=d&&d.querySelector(`input[type=hidden][data-f="${f}"]`); if(h) h.value=b.dataset.v;
  if(f==="art") kdArtAnwenden(b.dataset.v);
  if(f==="anrede"){ const eh=d&&d.querySelector(".kd-ehe"); if(eh){ eh.hidden=b.dataset.v!=="eheleute"; if(eh.hidden) eh.querySelectorAll("input").forEach(x=>x.value=""); } kdNameAusTeilen(); } },true);
document.addEventListener("input",e=>{ const f=e.target&&e.target.dataset&&e.target.dataset.f; if(["vorname","nachname","vorname2","nachname2"].includes(f)&&e.target.closest("#dlg")) kdNameAusTeilen(); });

/* ===== Mehrere Telefonnummern je Kunde =====
   r.telefone=[{art,nr}] – als JSON-Text gespeichert, weil die Apps das Bearbeiten-Fenster flach speichern (formVals → Object.assign).
   r.tel bleibt die erste Nummer, damit EVSE, Meldungen, Aufnahme und Protokolle sie weiter zeigen. */
const TEL_ARTEN=["Mobil","Festnetz","Privat","Geschäftlich","Zentrale","Vertrieb","Support","Infoline","Notdienst","Fax","Sonstige"];   /* Vertrieb/Support/Infoline … und eigene Bezeichnungen (Max 17.12.2026) */
/* alle Arten: feste plus selbst geschriebene, die irgendwo schon benutzt werden – so tauchen eigene Bezeichnungen systemweit wieder im Menü auf */
function telArtenAlle(){ const E=new Set(); try{ ["kunden","kontakte"].forEach(k=>{ (typeof live==="function"?live(k):[]).forEach(r=>{ telefoneVon(r).forEach(t=>E.add(t.art)); (r.kontakte||[]).forEach(x=>telefoneVon(x).forEach(t=>E.add(t.art))); }); }); }catch(e){}
  return [...TEL_ARTEN,...[...E].filter(a=>a&&!TEL_ARTEN.includes(a)).sort((a,b)=>a.localeCompare(b,"de"))]; }
const telArtRaten=n=>/^(\+49|0049|0)1[5-7]/.test(String(n||"").replace(/[\s\/().-]/g,""))?"Mobil":"Festnetz";
function telefoneVon(r){ if(!r) return []; let L=r.telefone; if(typeof L==="string"){ try{ L=JSON.parse(L); }catch(e){ L=null; } }
  L=(Array.isArray(L)?L:[]).filter(x=>x&&String(x.nr||"").trim()).map(x=>({art:x.art||telArtRaten(x.nr),nr:String(x.nr).trim()}));
  return L.length||!r.tel?L:[{art:telArtRaten(r.tel),nr:String(r.tel).trim()}]; }
let telN=0;
const telZeile=x=>{ const i=++telN; return `<div class="kd-tel"><div class="tf fl kd-tel-art"><input id="telA${i}" data-tel="art" readonly class="kd-tel-artw" data-act="telArt" placeholder=" " value="${esc(x.art||"Mobil")}" autocomplete="off"><label for="telA${i}">Art</label><span class="arr">${icon("drop")}</span></div>
  <div class="tf"><input id="telN${i}" data-tel="nr" type="tel" inputmode="tel" autocomplete="off" placeholder=" " value="${esc(x.nr||"")}"><label for="telN${i}">Nummer</label></div>
  <button type="button" class="kd-tel-weg" data-act="telWeg" aria-label="Nummer entfernen" title="Nummer entfernen">${icon("close")}</button></div>`; };
function telFelder(d,r,feld="tel",feldL="telefone"){ const tin=d.querySelector(`[data-f="${feld}"]`); if(!tin||d.querySelector(".kd-tels")) return;
  const tfT=tin.closest(".tf"), reihe=tfT.parentElement; const L=telefoneVon(r);
  const block=document.createElement("div"); block.className="kd-tels"; block.dataset.telf=feld; block.dataset.telfl=feldL;
  block.innerHTML=`<input type="hidden" data-f="${feld}" value=""><input type="hidden" data-f="${feldL}" value=""><div class="kd-tel-liste">${(L.length?L:[{art:"Mobil",nr:""}]).map(telZeile).join("")}</div>
    <button type="button" class="kd-tel-neu" data-act="telNeu">${icon("add")}<span>Weitere Nummer</span></button>`;
  if(reihe.classList.contains("fg1")) tfT.replaceWith(block);
  else { tfT.remove(); if(reihe.classList.contains("reihe3")){ reihe.classList.remove("reihe3"); reihe.classList.add("reihe2"); } reihe.before(block); } }
function telSammeln(d){ const b=d&&d.querySelector(".kd-tels"); if(!b) return;
  const L=[...b.querySelectorAll(".kd-tel")].map(z=>({art:z.querySelector('[data-tel="art"]').value.trim()||"Sonstige",nr:z.querySelector('[data-tel="nr"]').value.replace(/\s+/g," ").trim()})).filter(x=>x.nr);
  b.querySelector(`[data-f="${b.dataset.telf||"tel"}"]`).value=L.length?L[0].nr:""; b.querySelector(`[data-f="${b.dataset.telfl||"telefone"}"]`).value=L.length?JSON.stringify(L):""; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('#dlg [data-act="telNeu"],#dlg [data-act="telWeg"],#dlg [data-act="saveLoc"],#dlg [data-act="ktSave"]'); if(!b) return; const d=document.getElementById("dlg");
  if(b.dataset.act==="saveLoc"){ telSammeln(d); adrFertig(d); return; } /* weiter zum Speichern der App */
  if(b.dataset.act==="ktSave"){ telSammeln(d); return; } /* Ansprechpartner: Nummern einsammeln, dann speichert ktSpeichern */
  e.stopPropagation(); e.preventDefault(); const liste=d.querySelector(".kd-tel-liste");
  if(b.dataset.act==="telNeu"){ const da=[...liste.querySelectorAll('[data-tel="art"]')].map(x=>x.value); liste.insertAdjacentHTML("beforeend",telZeile({art:TEL_ARTEN.find(a=>!da.includes(a))||"Sonstige",nr:""})); liste.lastElementChild.querySelector("input").focus(); }
  else { const z=b.closest(".kd-tel"); if(liste.children.length>1) z.remove(); else { const i=z.querySelector("input"); i.value=""; i.focus(); } } },true);
/* Art der Nummer: App-Menü statt Systemauswahl, mit „Eigene Bezeichnung …“ zum Selbst-Eintippen (Max 17.12.2026) */
document.addEventListener("click",e=>{ const c=e.target.closest&&e.target.closest('#dlg .kd-tel-art'), i=c&&c.querySelector('input[data-act="telArt"]'); if(!i||!i.readOnly) return; e.stopPropagation(); e.preventDefault();
  const r=i.getBoundingClientRect(), setz=a=>{ i.value=a; i.dataset.selbst="1"; },
    eigen=()=>{ i.readOnly=false; i.dataset.selbst="1"; i.value=""; i.placeholder="z. B. Werkstatt"; const pf=i.parentElement.querySelector(".arr"); if(pf) pf.hidden=true; i.focus(); };
  const L=telArtenAlle().map(a=>({t:a,an:a===i.value,fn:()=>setz(a)})).concat([{t:"Eigene Bezeichnung …",fn:eigen}]);
  if(typeof iosMenu==="function"){ iosMenu(r,L); return; }
  if(typeof kontextMenu!=="function") return; kontextMenu(r.left,r.bottom,L.map(x=>Object.assign({ic:x.fn===eigen?"edit":"phone"},x)));
  /* aus einem Fenster heraus: Menü und Abdunklung über das Fenster legen, danach zurück */
  const m=document.getElementById("menu"), sc=document.getElementById("scrim"); if(m) m.style.zIndex="60"; if(sc) sc.style.zIndex="59";
  const zur=()=>{ if(m&&!m.hidden) return setTimeout(zur,200); if(m) m.style.zIndex=""; if(sc) sc.style.zIndex=""; }; setTimeout(zur,300); },true);
/* Art vorschlagen, sobald eine Mobilnummer erkennbar ist (nur solange man die Art nicht selbst angefasst hat) */
document.addEventListener("input",e=>{ const i=e.target; if(!(i&&i.dataset&&i.dataset.tel==="nr")) return; const s=i.closest(".kd-tel").querySelector('[data-tel="art"]');
  if(!s.dataset.selbst&&["Mobil","Festnetz"].includes(s.value)&&i.value.replace(/\D/g,"").length>=4) s.value=telArtRaten(i.value); });
document.addEventListener("change",e=>{ const s=e.target; if(s&&s.dataset&&s.dataset.tel==="art") s.dataset.selbst="1"; });

/* ===== Adresse: Vorschläge beim Tippen und saubere Schreibweise =====
   Vorschläge von Photon (OpenStreetMap-Daten, Server von Komoot in Deutschland, ohne Schlüssel). Es geht nur der getippte
   Adresstext hinaus – kein Name, keine Kundendaten. Ein Tipp füllt Straße + Hausnummer, PLZ und Ort.
   Schreibweise beim Verlassen des Feldes: „Hauptstr. 5 A“ → „Hauptstraße 5a“, „Kölner Str.“ → „Kölner Straße“. */
function strasseSchoen(v){ let t=String(v||"").replace(/\s+/g," ").trim(); if(!t) return t;
  t=t.replace(/(\p{Ll})str(?:\.|asse(?!\p{L})|(?=[\s\d]|$))/gu,"$1straße")
     .replace(/(^|[\s-])Str(?:\.|asse(?!\p{L})|(?=[\s\d]|$))/giu,"$1Straße")
     .replace(/(\p{L}\.?)(\d)/u,"$1 $2")
     .replace(/(\d)\s*-\s*(\d)/g,"$1-$2")
     .replace(/(\d)\s?([a-zA-Z])(?![\p{L}])/gu,(m,n,b)=>n+b.toLowerCase())
     .replace(/\.(?=\S)/g,". ").replace(/\s+/g," ");
  return t.charAt(0).toUpperCase()+t.slice(1); }
const ortSchoen=v=>{ const t=String(v||"").replace(/\s+/g," ").trim(); return t.charAt(0).toUpperCase()+t.slice(1); };
const ADR={t:0,ab:null,L:[],i:-1,el:null};
function adrHelfer(d){ const s=d.querySelector('[data-f="strasse"]'); if(!s||s.dataset.helfer) return; s.dataset.helfer="1"; s.setAttribute("autocomplete","off");
  const tf=s.closest(".tf"); tf.classList.add("adr-tf"); const box=document.createElement("div"); box.className="adr-vor"; box.hidden=true; box.setAttribute("role","listbox"); tf.appendChild(box);
  s.addEventListener("input",()=>{ clearTimeout(ADR.t); const q=s.value.trim(); if(q.length<3||!navigator.onLine){ adrZu(box); return; } ADR.t=setTimeout(()=>adrSuchen(s,box,q),280); });
  s.addEventListener("keydown",e=>{ if(box.hidden) return; const n=ADR.L.length;
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); ADR.i=(ADR.i+(e.key==="ArrowDown"?1:-1)+n)%n; adrMalen(box); }
    else if(e.key==="Enter"&&ADR.i>=0){ e.preventDefault(); adrNehmen(d,ADR.L[ADR.i]); adrZu(box); }
    else if(e.key==="Escape"){ e.stopPropagation(); adrZu(box); } });
  s.addEventListener("blur",()=>setTimeout(()=>{ adrZu(box); s.value=strasseSchoen(s.value); },150));
  const o=d.querySelector('[data-f="ort"]'); if(o) o.addEventListener("blur",()=>{ o.value=ortSchoen(o.value); });
  const p=d.querySelector('[data-f="plz"]'); if(p) p.addEventListener("blur",()=>{ const z=p.value.replace(/\D/g,""); if(z.length===5) p.value=z; }); }
function adrFertig(d){ const s=d&&d.querySelector('[data-f="strasse"]'), o=d&&d.querySelector('[data-f="ort"]'); if(s) s.value=strasseSchoen(s.value); if(o) o.value=ortSchoen(o.value); }
const adrZu=box=>{ box.hidden=true; ADR.L=[]; ADR.i=-1; };
async function adrSuchen(s,box,q){ if(ADR.ab) ADR.ab.abort(); const ab=ADR.ab=new AbortController();
  /* Nähe Waldbröl bevorzugen, nur Deutschland */
  const u=`https://photon.komoot.io/api/?q=${encodeURIComponent(strasseSchoen(q))}&lang=de&limit=8&lat=50.877&lon=7.616&bbox=5.86,47.27,15.04,55.06&layer=house&layer=street`;
  let j; try{ const r=await fetch(u,{signal:ab.signal}); if(!r.ok) return; j=await r.json(); }catch(e){ return; }
  if(s.value.trim()!==q) return;
  const nr=(q.match(/\s(\d+\s?[a-zA-Z]?(?:\s?-\s?\d+\s?[a-zA-Z]?)?)\s*$/)||[])[1]||"", gesehen=new Set();
  ADR.L=(j.features||[]).map(f=>{ const p=f.properties||{}, haus=p.type==="house", str=haus?p.street:(p.type==="street"?p.name:p.street);
    if(!str||p.countrycode&&p.countrycode!=="DE") return null; const hn=haus?p.housenumber||"":nr.replace(/\s+/g,"");
    return {strasse:strasseSchoen([str,hn].filter(Boolean).join(" ")),plz:p.postcode||"",ort:p.city||p.town||p.village||p.locality||p.district||"",teil:p.district&&p.district!==(p.city||"")?p.district:""}; })
    .filter(x=>x&&x.plz&&!gesehen.has(x.strasse+x.plz)&&gesehen.add(x.strasse+x.plz)).slice(0,6);
  ADR.i=-1; if(!ADR.L.length){ adrZu(box); return; } adrMalen(box);
  box.onmousedown=e=>e.preventDefault();
  box.onclick=e=>{ const b=e.target.closest("[data-i]"); if(!b) return; adrNehmen(s.closest("#dlg"),ADR.L[+b.dataset.i]); adrZu(box); }; }
function adrMalen(box){ box.innerHTML=ADR.L.map((x,i)=>`<button type="button" class="adr-v${i===ADR.i?" an":""}" data-i="${i}" role="option"><span class="adr-ic">${icon("ort")}</span><span class="adr-t"><b>${esc(x.strasse)}</b><small>${esc([x.plz,x.ort].filter(Boolean).join(" ")+(x.teil?` · ${x.teil}`:""))}</small></span></button>`).join("")
  +`<p class="adr-q">Vorschläge: OpenStreetMap</p>`; box.hidden=false; }
function adrNehmen(d,x){ if(!d||!x) return; const setz=(f,v)=>{ const i=d.querySelector(`[data-f="${f}"]`); if(i&&v){ i.value=v; i.dispatchEvent(new Event("input",{bubbles:true})); } };
  setz("strasse",x.strasse); setz("plz",x.plz); setz("ort",x.ort); clearTimeout(ADR.t);
  const s=d.querySelector('[data-f="strasse"]'); if(s&&!/\d/.test(x.strasse)){ s.focus(); s.setSelectionRange(s.value.length,s.value.length); } }

/* Mehrere Nummern: Antippen von „Anrufen“ fragt, welche (Max 17.12.2026) – am iPhone als Irrgang-Blatt:
   oben die Nummern des Kunden bzw. Ansprechpartners, darunter die der Ansprechpartner. Bei nur einer Nummer wird direkt gewählt. */
function anrufWahl(titel,gruppen){ gruppen=gruppen.filter(g=>g.T.length); const nr=t=>esc(String(t.nr).replace(/[^\d+]/g,""));
  if(typeof IOS_BLATT!=="undefined"&&IOS_BLATT&&typeof istHandy==="function"&&istHandy()){
    dialog(titel,`<div class="fg1 ios-form an-wahl">${gruppen.map(g=>`${g.k?`<p class="sup ios-k">${esc(g.k)}</p>`:""}<div class="ios-grp">${g.T.map(t=>`<a class="ios-r an-r" href="tel:${nr(t)}"><span class="ios-pn"><small>${esc(t.art||"Telefon")}</small><b>${esc(t.nr)}</b></span><span class="an-ic">${icon("phone")}</span></a>`).join("")}</div>`).join("")}</div>`,`<button class="btn-text" data-act="cancel">Schließen</button>`,{blatt:true}); return; }
  dialog(titel,gruppen.map(g=>`${g.k?`<div class="sec-lbl">${esc(g.k)}</div>`:""}${listOf(g.T.map(t=>`<a class="li" href="tel:${nr(t)}" style="text-decoration:none;color:inherit"><span class="av">${icon("phone")}</span><span class="lt"><span class="h">${esc(t.nr)}</span><span class="s">${esc(t.art||"Telefon")}</span></span>${icon("chev")}</a>`))}`).join(""),`<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>`); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="ktAnruf"],[data-act="kdAnruf"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  const r=DB[b.dataset.kind]&&DB[b.dataset.kind].get(b.dataset.r); if(!r) return;
  if(b.dataset.act==="kdAnruf"){ const T=b.dataset.kind==="kunden"?telefoneVon(r):(r.tel?[{art:"Telefon vor Ort",nr:r.tel}]:[]);
    const K=b.dataset.kind==="kunden"?kontakteVon(r).map(x=>({k:[x.name,x.rolle].filter(Boolean).join(" · ")||"Ansprechpartner",T:telefoneVon(x)})):[];
    anrufWahl(r.name||"Anrufen",[{k:"",T},...K]); return; }
  const x=(r.kontakte||[]).find(y=>y.id===b.dataset.k); if(x) anrufWahl(x.name||"Anrufen",[{k:x.rolle||"",T:telefoneVon(x)}]); },true);

/* ===== Handy: höchstens 5 Reiter (04.11.2026) =====
   Wo Kunden UND Bibliothek Reiter sind und die Leiste sonst zu voll wird (Gebäudetechnik, Baustelle), gibt es auf dem Handy
   nur „Kunden“ – oben umschalten zwischen Kunden und Bibliothek. iPad und PC behalten beide Reiter. Die App merkt sich die letzte Wahl. */
/* Kompakte Leiste (Handy UND iPad, Max 02.12.2026): höchstens 5 Reiter – Bibliothek und Produkte liegen dann unter „Kunden“ (Umschalter oben).
   Nur am PC (Seitenleiste) stehen sie als eigene Einträge. */
const kbHandy=()=>typeof DESK!=="undefined"?!DESK.matches:typeof WIDE!=="undefined"&&!WIDE.matches;
function kbLetzt(v){ try{ if(v) localStorage.setItem("irrgang_kb",v); return localStorage.getItem("irrgang_kb")||"kunden"; }catch(e){ return "kunden"; } }
/* 1.66.0: „Produkte“ ist ein eigener Reiter – auf dem Handy als drittes Feld oben (Apps ohne Kunden-Reiter: Bibliothek | Produkte) */
/* Seit 18.12.2026 (Max: „Kontakte, Bibliothek, Produkte in einem Ding ist Arsch“): Apps mit KB_START ziehen Kontakte, Bibliothek und Produkte
   wieder auseinander – kein Umschalter oben. Was dann nicht mehr in die Leiste passt (KB_START), steht als Kachel auf der Startseite (KB_START_ZIEL). */
const kbStartL=()=>kbHandy()&&typeof KB_START!=="undefined"?KB_START:null;
function kbStartKacheln(){ const L=kbStartL(); if(!L) return ""; const T=Object.fromEntries(TOPDEST.map(d=>[d[0],d]));
  return `<div class="kb-kacheln">${L.filter(k=>T[k]).map(k=>{ const n=typeof KB_START_INFO==="function"?KB_START_INFO(k):""; return `<button type="button" class="kb-k" data-act="nav" data-v="${k}"><span class="kb-ic">${icon(T[k][2])}</span><span class="kb-t"><b>${esc(T[k][1])}</b>${n?`<small>${esc(n)}</small>`:""}</span></button>`; }).join("")}</div>`; }
const kbIstStart=v=>{ const L=kbStartL(); return !!L&&L.includes(v); };
function kbSeg(v,ohneKunden){ if(!kbHandy()||kbStartL()) return ""; kbLetzt(v);
  return `<div class="kb-seg" role="group" aria-label="Anzeigen">${[...(ohneKunden?[]:[["kunden","Kontakte"]]),["bibliothek","Bibliothek"],...(typeof produkteView==="function"?[["produkte","Produkte"]]:[])].map(([k,t])=>`<button type="button" data-act="nav" data-v="${k}" aria-pressed="${k===v}">${t}</button>`).join("")}</div>`; }
/* Leiste: Bibliothek raus, „Kunden“ führt dorthin, wo man zuletzt war, und bleibt markiert */
const kbLeiste=L=>(L=typeof leisteOrdnen==="function"?leisteOrdnen(L):L,kbStartL()?L.filter(d=>!kbStartL().includes(d[0])):kbHandy()?L.filter(d=>d[0]!=="bibliothek"&&d[0]!=="produkte").map(d=>d[0]==="kunden"?[["bibliothek","produkte"].includes(kbLetzt())?kbLetzt():"kunden",d[1],d[2],"kunden"]:d):L);
const kbAktiv=a=>kbStartL()?(kbStartL().includes(a)?KB_START_ZIEL:a):kbHandy()&&(a==="bibliothek"||a==="produkte")?"kunden":a;

/* ===== Einstellungen „Karte beim Kunden“ (Entwickler) – 05.11.2026 ===== */
const KA_FARBEN=["#C8102E","#C62828","#D84315","#E65100","#F9A825","#2E7D32","#00838F","#1565C0","#3949AB","#7B1FA2","#6D4C41","#455A64","#37474F","#000000"];
function kaSpeichern(f){ const neu=!DB.einstellungen.has("karte"), r=DB.einstellungen.get("karte")||{id:"karte"}; f(r); r.deleted=false; saveRec("einstellungen",r,neu); }
function karteEinstView(){ const C=kaCfg(), r=DB.einstellungen.get("karte")||{}; setTimeout(kaOffInfo,0);
  const seg3=(act,v,L,fmt)=>`<div class="knx-seg">${L.map(x=>`<button type="button" data-act="${act}" data-v="${x}" aria-pressed="${+v===x}">${fmt(x)}</button>`).join("")}</div>`;
  return `<div class="narrow ka-einst">
    <p class="meta" style="margin:0 4px 16px">Gilt für die Karte auf jeder Kunden- und Standortseite, in allen Apps und für alle Mitarbeiter.</p>
    <div class="sec-lbl">Suche</div>
    <div class="lbl">Umkreis</div>${seg3("kaRad",C.radius,[400,800,1500,3000],x=>x<1000?`${x} m`:`${String(x/1000).replace(".",",")} km`)}
    <div class="lbl" style="margin-top:12px">Höchstens so viele Punkte</div>${seg3("kaMax",C.max,[6,12,20,30],x=>String(x))}
    <div class="lbl" style="margin-top:12px">Mindestabstand zwischen Punkten</div>${seg3("kaAbst",C.abstand,[0,50,90,150],x=>x?`${x} m`:"aus")}
    <p class="meta" style="margin:8px 4px 0">Größerer Umkreis findet mehr, die Karte zoomt dafür weiter heraus. Der Mindestabstand verhindert, dass Punkte übereinanderliegen.</p>
    <div class="lbl" style="margin-top:16px">Weite Suche für Wichtiges</div>${seg3("kaWeit",C.weit,[0,5000,10000,20000],x=>x?`${x/1000} km`:"aus")}
    <p class="meta" style="margin:8px 4px 0">Krankenhaus, E-Ladesäule, Tankstelle und Baumarkt werden zusätzlich bis so weit gesucht – je Art das Nächste. Steht unter „In der Nähe“.</p>
    <div class="sec-lbl" style="margin-top:22px">Offline</div>
    <div class="lbl">Kartenbilder rund um den Kunden speichern</div><div class="knx-seg">${[["1","an"],["0","aus"]].map(([v,x])=>`<button type="button" data-act="kaOff" data-v="${v}" aria-pressed="${(C.off?"1":"0")===v}">${x}</button>`).join("")}</div>
    ${C.off?`<div class="lbl" style="margin-top:12px">Umkreis offline</div>${seg3("kaOffR",C.offR,[500,1000,2000],x=>x<1000?`${x} m`:`${x/1000} km`)}`:""}
    <p class="meta" style="margin:8px 4px 0" id="kaOffInfo">Beim Öffnen eines Kunden werden Straßenkarte und Luftbild im Umkreis still im Hintergrund gespeichert (rund 1–3 MB je Kunde bei 1 km). Die Anhaltspunkte selbst sind immer gespeichert.</p>
    <div class="kx-knoepfe" style="margin-top:10px"><button type="button" class="btn-tonal" data-act="kaOffWeg">Offline-Karten löschen</button></div>
    <div class="sec-row" style="margin-top:22px"><div class="sec-lbl">Anhaltspunkte</div></div>
    <p class="meta" style="margin:0 4px 8px">Reihenfolge = was zuerst gezeigt wird, wenn es mehr Treffer als erlaubt gibt. Antippen für Farbe, Symbol und an/aus.</p>
    <div class="ka-liste">${C.rang.map((k,i)=>{ const [t]=POI_ART[k], pfad=C.icon(k), an=C.an(k);
      return `<div class="ka-z${an?"":" aus"}"><button type="button" class="ka-k" data-act="kaArt" data-v="${k}"><i style="background:${C.farbe(k)}"><svg viewBox="0 0 24 24"><path d="${pfad}"/></svg></i><b>${esc(t)}</b><small>${an?"wird gezeigt":"ausgeblendet"}</small></button>
        <button type="button" class="kx-tk" data-act="kaAuf" data-i="${i}" ${i?"":"disabled"} aria-label="${esc(t)} nach oben">↑</button><button type="button" class="kx-tk" data-act="kaAb" data-i="${i}" ${i<C.rang.length-1?"":"disabled"} aria-label="${esc(t)} nach unten">↓</button></div>`; }).join("")}</div>
    <div class="sec-lbl" style="margin-top:22px">Markierung des Kunden</div>
    <div class="ka-farben">${["",...KA_FARBEN,...(r.pin&&!KA_FARBEN.includes(r.pin)?[r.pin]:[])].map(f=>`<button type="button" class="ka-f${f?"":" std"}" data-act="kaPin" data-v="${f}" aria-pressed="${(r.pin||"")===f}" style="${f?`background:${f}`:""}" aria-label="${f||"Standard"}">${f?"":"Std"}</button>`).join("")}${kaPlus("kaPinNeu","")}</div>
    <div class="kx-knoepfe" style="margin-top:24px"><button type="button" class="btn-tonal" data-act="kaStd">Alles auf Standard</button><button type="button" class="btn-tonal" data-act="kaNeu">Gemerkte Punkte neu suchen</button></div></div>`; }
/* eigene Farbe über den gemeinsamen Farbwähler (src/farbwahl.js) – nur am PC (Max 11.12.2026) */
const kaPlus=(act,k)=>typeof farbWahlPC==="function"&&farbWahlPC()?`<button type="button" class="ka-f ka-plus" data-act="${act}" data-k="${k}" aria-label="Eigene Farbe" title="Eigene Farbe"><svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg></button>`:"";
function kaArtDlg(k){ const C=kaCfg(), [t]=POI_ART[k], pfad=C.icon(k), akt=((DB.einstellungen.get("karte")||{}).arten||{})[k]||{};
  dialog(t,`<div class="knx-seg">${[["1","zeigen"],["0","ausblenden"]].map(([v,x])=>`<button type="button" data-act="kaAn" data-k="${k}" data-v="${v}" aria-pressed="${(C.an(k)?"1":"0")===v}">${x}</button>`).join("")}</div>
    <div class="lbl" style="margin-top:14px">Farbe</div><div class="ka-farben">${[...KA_FARBEN,...(akt.farbe&&!KA_FARBEN.some(f=>f.toLowerCase()===akt.farbe.toLowerCase())?[akt.farbe]:[])].map(f=>`<button type="button" class="ka-f" data-act="kaFarbe" data-k="${k}" data-v="${f}" aria-pressed="${C.farbe(k).toLowerCase()===f.toLowerCase()}" style="background:${f}" aria-label="${f}"></button>`).join("")}${kaPlus("kaFarbeNeu",k)}</div>
    <div class="lbl" style="margin-top:14px">Symbol</div><div class="ka-icons">${Object.entries(KA_ICONS).map(([n,pf])=>`<button type="button" class="ka-ic" data-act="kaIcon" data-k="${k}" data-v="${n}" aria-pressed="${pfad===pf}" aria-label="${n}"><svg viewBox="0 0 24 24"><path d="${pf}"/></svg></button>`).join("")}</div>
    <div class="ka-vorschau"><span class="kd-poi zeig"><i style="--poi:${C.farbe(k)}"><svg viewBox="0 0 24 24"><path d="${pfad}"/></svg></i><span>${esc(t)}</span></span></div>`,
    `<button class="btn-text" data-act="kaArtStd" data-k="${k}">Standard</button><span style="flex:1"></span><button class="btn-text" data-act="cancel">Fertig</button>`); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="ka"]'); if(!b||!["kaWeit","kaOff","kaOffR","kaOffWeg","kaRad","kaMax","kaAbst","kaArt","kaAuf","kaAb","kaPin","kaStd","kaNeu","kaAn","kaFarbe","kaArtStd","kaIcon","kaPinNeu","kaFarbeNeu"].includes(b.dataset.act)) return; e.stopPropagation();
  const a=b.dataset.act, v=b.dataset.v, k=b.dataset.k, y=scrollY, neu=()=>{ render(); scrollTo(0,y); };
  if(a==="kaWeit"){ kaSpeichern(r=>r.weit=+v); META.poiW={}; metaSave(); neu(); return; }
  if(a==="kaOff"){ kaSpeichern(r=>r.off=v==="1"); neu(); return; }
  if(a==="kaOffR"){ kaSpeichern(r=>r.offR=+v); neu(); return; }
  if(a==="kaOffWeg"){ (window.caches?caches.delete(KOFF_CACHE):Promise.resolve()).then(()=>{ META.kOff={}; metaSave(); toast("Offline-Karten gelöscht"); kaOffInfo(); }); return; }
  if(a==="kaRad"){ kaSpeichern(r=>r.radius=+v); neu(); return; }
  if(a==="kaMax"){ kaSpeichern(r=>r.max=+v); neu(); return; }
  if(a==="kaAbst"){ kaSpeichern(r=>r.abstand=+v); neu(); return; }
  if(a==="kaArt"){ kaArtDlg(v); return; }
  if(a==="kaAuf"||a==="kaAb"){ const R=kaCfg().rang.slice(), i=+b.dataset.i, j=a==="kaAuf"?i-1:i+1; if(j<0||j>=R.length) return; [R[i],R[j]]=[R[j],R[i]]; kaSpeichern(r=>r.rang=R); neu(); return; }
  if(a==="kaPin"){ kaSpeichern(r=>{ if(v) r.pin=v; else delete r.pin; }); neu(); return; }
  if(a==="kaPinNeu"){ farbWahl({anker:b,wert:(DB.einstellungen.get("karte")||{}).pin||"",leer:"Standard",ok:c=>{ kaSpeichern(r=>{ if(c) r.pin=c; else delete r.pin; }); neu(); }}); return; }
  if(a==="kaFarbeNeu"){ farbWahl({anker:b,wert:kaCfg().farbe(k),leer:null,ok:c=>{ if(!c) return; kaSpeichern(r=>{ r.arten=r.arten||{}; (r.arten[k]=r.arten[k]||{}).farbe=c; }); kaArtDlg(k); neu(); }}); return; }
  if(a==="kaStd"){ kaSpeichern(r=>{ ["radius","max","abstand","pin","arten","rang"].forEach(x=>delete r[x]); }); neu(); toast("Karte auf Standard"); return; }
  if(a==="kaNeu"){ if(META.poi2){ META.poi2={}; metaSave(); } toast("Wird beim nächsten Öffnen einer Kundenkarte neu gesucht"); return; }
  if(a==="kaAn"||a==="kaFarbe"||a==="kaArtStd"||a==="kaIcon"){ kaSpeichern(r=>{ r.arten=r.arten||{}; const o=r.arten[k]=r.arten[k]||{}; if(a==="kaAn") o.an=v==="1"; if(a==="kaFarbe") o.farbe=v; if(a==="kaIcon") o.icon=v; if(a==="kaArtStd"){ delete o.farbe; delete o.icon; } }); kaArtDlg(k); neu(); return; } },true);

/* ===== Standort zum Hauptsitz machen (Max 13.11.2026) =====
   Beispiel: Sarstedt verlegt die Zentrale von Rommelsdorf (Adresse des Kunden) nach Rheinbach (Standort).
   1. Neuer Standort für den alten Hauptsitz (Name frei, z. B. „Rommelsdorf“) – bekommt Adresse, Geräte, Parken, Gebäude des Kunden.
   2. Der Kunde bekommt Adresse, Geräte, Parken, Gebäude von Rheinbach; Ansprechpartner von Rheinbach kommen zum Kunden dazu.
   3. Rheinbach als Standort wird gelöscht – alles, was dort hing (Prüfungen, Ladeparks, Baustellen, Aufträge, E-Checks, Anlagen …), hängt jetzt am Hauptsitz;
      alles vom alten Hauptsitz hängt am neuen Standort.
   Punkt 3 läuft über einen Umzugsauftrag in „einstellungen“ (typ "hsTausch"): jede App setzt ihn für ihre Daten um, auf jedem Gerät, auch später nach dem Abgleich.
   Jeder umgestellte Datensatz merkt sich den Auftrag (hsT), damit nichts doppelt umgestellt wird. Dokumente im Kundenordner (SharePoint) bleiben, wo sie liegen. */
const HST_ORT=["strasse","plz","ort","adresse","geraete","park","bauteile","ebenen","lat","lon","geo"];
const HST_K=["pruefungen","ladeparks"]; /* EVSE: Adresse des Kunden = „k:<Kunde>“; sonst leer */
function hsTauschAsk(sid){ const s=DB.standorte&&DB.standorte.get(sid), k=s&&DB.kunden.get(s.kundeId); if(!s||!k) return;
  if(!(ME.admin||ME.buero)){ toast("Das dürfen Chef und Büro"); return; }
  const alt=typeof adrText==="function"?adrText(k):"", neu=typeof adrText==="function"?adrText(s):"";
  if(!neu){ toast("Keine Adresse hinterlegt – doppelt angelegt? Dann „Zusammenführen“ nehmen"); return; }
  dialog(`Zum ${hsW(k)} machen?`,`<p style="margin:0 0 12px"><b>${esc(s.name)}</b> wird der neue ${hsW(k)} von ${esc(k.name)}.</p>
    <ul style="margin:0 0 12px;padding-left:20px;line-height:1.55"><li>Neue Adresse beim Kunden: ${esc(neu)}</li><li>Der bisherige ${hsW(k)}${alt?` (${esc(alt)})`:""} wird ein normaler Standort.</li><li>Prüfungen, Ladeparks, Geräte, Baustellen und Aufträge ziehen mit ihrem Ort mit – es geht nichts verloren.</li></ul>
    <div class="fg1">${tf("hstName",`Name für den bisherigen ${hsW(k)}`,k.ort||"",{form:true,ph:"z. B. Rommelsdorf"})}</div>
    <p class="sup" style="margin:12px 0 0">Dokumente und Fotos im Kundenordner bleiben, wo sie liegen.</p>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="hsTauschOk" data-id="${esc(sid)}">${hsW(k)} wechseln</button>`); }
function hsTauschAusfuehren(sid,name){ const s=DB.standorte.get(sid), k=s&&DB.kunden.get(s.kundeId); if(!s||!k) return;
  const K=k.id, n={id:uid(),kundeId:K,name:name||"Bisheriger "+hsW(k),notiz:""};
  HST_ORT.forEach(f=>{ if(k[f]!==undefined&&k[f]!=="") n[f]=JSON.parse(JSON.stringify(k[f])); });
  saveRec("standorte",n,true);
  HST_ORT.forEach(f=>{ if(s[f]!==undefined&&s[f]!=="") k[f]=JSON.parse(JSON.stringify(s[f])); else delete k[f]; });
  const kt=(s.kontakte||[]).filter(x=>x&&(x.name||x.tel||x.mail)); if(kt.length) k.kontakte=[...(k.kontakte||[]),...kt.map(x=>Object.assign({},x,{id:uid()}))];
  const vo=[!kt.length&&s.ansprech,s.tel,s.notiz].filter(Boolean).join(" · "); if(vo) k.notiz=[k.notiz,`Vor Ort (früher Standort ${s.name}): ${vo}`].filter(Boolean).join("\n");
  saveRec("kunden",k,false);
  s.deleted=true; s.hsNach=K; saveRec("standorte",s,false);
  saveRec("einstellungen",{id:"hst-"+uid(),typ:"hsTausch",kundeId:K,alt:sid,neu:n.id,ts:Date.now()},true);
  hsTauschLauf(); return n; }
/* Umzugsaufträge für die Daten dieser App umsetzen */
function hsTauschLauf(){ if(typeof DB==="undefined"||!DB.einstellungen||typeof KINDS==="undefined") return 0;
  const T=live("einstellungen").filter(r=>(r.typ==="hsTausch"&&r.kundeId&&r.alt&&r.neu)||(r.typ==="ortMerge"&&r.kundeId&&r.von&&r.nach)||(r.typ==="kdMerge"&&r.kundeId&&r.von&&r.hq)||(r.typ==="kdLoeschen"&&r.kundeId)||(r.typ==="ortLoeschen"&&r.orte)).sort((a,b)=>(a.ts||0)-(b.ts||0)); if(!T.length) return 0; let n=0;
  for(const t of T){ const HQ="k:"+t.kundeId;
    if(t.typ==="ortMerge"){ n+=ortMergeEin(t); continue; }
    if(t.typ==="kdMerge"){ n+=kdMergeEin(t); continue; }
    if(t.typ==="kdLoeschen"){ n+=kdLoeschenEin(t); continue; }
    if(t.typ==="ortLoeschen"){ n+=kdLoeschenEin({orte:t.orte,kundeId:"\u0000"}); continue; }   /* Standort mit allem löschen: nur über die Orte, nie über die Kunden-ID */
    /* Gebäude/Verteiler: feste ID je Ort („g-<ortId>“) – Datensätze tauschen statt nur ortId ändern */
    if(DB.gebaeude){ const gid=o=>"g-"+String(o).replace(/[^A-Za-z0-9_-]/g,"_"), gHQ=DB.gebaeude.get(gid(HQ)), gS=DB.gebaeude.get(gid(t.alt));
      const offen=g=>g&&!g.deleted&&!(g.hsT||[]).includes(t.id)&&((g.created||0)<t.ts||g.ortId===t.alt);
      const kopie=(g,o)=>Object.assign(JSON.parse(JSON.stringify(g)),{id:gid(o),ortId:o,hsT:[...(g.hsT||[]),t.id]});
      const aHQ=offen(gHQ)?kopie(gHQ,t.neu):null, aS=offen(gS)?kopie(gS,HQ):null;
      if(aHQ){ delete aHQ._etag; delete aHQ._itemId; saveRec("gebaeude",aHQ,true); n++; }
      if(aS){ const ziel=DB.gebaeude.get(aS.id); delete aS._etag; delete aS._itemId; if(ziel){ if(ziel._etag) aS._etag=ziel._etag; if(ziel._itemId) aS._itemId=ziel._itemId; } saveRec("gebaeude",aS,false); gS.deleted=true; gS.hsT=[...(gS.hsT||[]),t.id]; saveRec("gebaeude",gS,false); n++; }
      else if(aHQ){ gHQ.deleted=true; gHQ.hsT=[...(gHQ.hsT||[]),t.id]; saveRec("gebaeude",gHQ,false); } }
    for(const kind of KINDS){ if(["kunden","standorte","einstellungen","gebaeude"].includes(kind)||!DB[kind]) continue;
      for(const r of DB[kind].values()){ if(!r||r.deleted||r.demo||(r.hsT||[]).includes(t.id)) continue;
        const bezS=kind==="dateien"&&r.bezugKind==="standorte"&&r.bezugId===t.alt;
        if(r.kundeId!==t.kundeId&&!(kind==="ladeparks"&&(r.standortId===t.alt||r.standortId===HQ))&&!bezS) continue;
        const nutztAlt=r.standortId===t.alt||r.ortId===t.alt||bezS;
        if((r.created||0)>=t.ts&&!nutztAlt) continue; /* nach dem Wechsel angelegt – gilt schon für den neuen Hauptsitz */
        let ch=false; const set=(f,v)=>{ if(r[f]!==v){ r[f]=v; ch=true; } };
        if("standortId" in r){ const v=r.standortId;
          if(v===HQ) set("standortId",t.neu);
          else if(v===t.alt) set("standortId",HST_K.includes(kind)?HQ:"");
          else if(!v&&!HST_K.includes(kind)&&r.kundeId===t.kundeId&&!(r.ortId&&r.ortId!==HQ)) set("standortId",t.neu); }
        if("ortId" in r){ if(r.ortId===HQ) set("ortId",t.neu); else if(r.ortId===t.alt) set("ortId",HQ); }
        if(bezS){ r.bezugKind="kunden"; r.bezugId=t.kundeId; ch=true; }
        if(ch){ r.hsT=[...(r.hsT||[]),t.id]; saveRec(kind,r,false); n++; } } } }
  return n; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="hsTauschAsk"],[data-act="hsTauschOk"]'); if(!b) return; e.stopImmediatePropagation(); e.preventDefault();
  if(b.dataset.act==="hsTauschAsk"){ closeOverlays(); hsTauschAsk(b.dataset.id); return; }
  const nm=(document.querySelector('#dlg [data-f="hstName"]')||{}).value||""; if(!nm.trim()){ toast(`Bitte einen Namen für den bisherigen ${hsWk((DB.standorte.get(b.dataset.id)||{}).kundeId)} eingeben`); return; }
  const s=DB.standorte.get(b.dataset.id), K=s&&s.kundeId; closeOverlays(); const n=hsTauschAusfuehren(b.dataset.id,nm.trim()); if(!n) return;
  toast(`${s.name} ist jetzt der ${hsWk(K)} – „${n.name}“ ist ein Standort`);
  if(typeof go==="function") go({v:"kunde",id:K}); else if(typeof render==="function") render(); },true);
addEventListener("load",()=>setTimeout(()=>{ try{ if(hsTauschLauf()&&typeof render==="function") render(); }catch(e){} },4000));
setInterval(()=>{ try{ if(hsTauschLauf()&&typeof softRender==="function") softRender(); }catch(e){} },30000);

/* ===== Standort zusammenführen (Max 13.11.2026) =====
   Doppelt angelegte Orte zusammenlegen, z. B. Standort „Hauptsitz Rommelsdorf“ in den Hauptsitz (Adresse des Kunden) oder zwei „Werk Rheinbach“.
   Ziel behält Name und Adresse (fehlt dort etwas, kommt es vom zusammengeführten Standort); Geräte, Ansprechpartner und Notizen kommen dazu.
   Alles, was am Standort hing, hängt danach am Ziel – über einen Auftrag in „einstellungen“ (typ "ortMerge"), den jede App für ihre Daten umsetzt. */
function ortMergeAsk(sid){ const s=DB.standorte&&DB.standorte.get(sid), k=s&&DB.kunden.get(s.kundeId); if(!s||!k) return;
  if(!(ME.admin||ME.buero)){ toast("Das dürfen Chef und Büro"); return; }
  const Z=[["k:"+k.id,hsW(k),adrText(k)||"Adresse des Kunden"],...live("standorte").filter(x=>x.kundeId===k.id&&x.id!==sid).sort((a,b)=>String(a.name).localeCompare(String(b.name),"de")).map(x=>[x.id,x.name||"Standort",adrText(x)||""])];
  dialog("Zusammenführen",`<p style="margin:0 0 12px"><b>${esc(s.name)}</b> wird übernommen von …</p>
    <div class="list wahl">${Z.map(([id,n,a])=>`<div class="li" role="button" tabindex="0" data-act="ortMergeOk" data-von="${esc(sid)}" data-nach="${esc(id)}"><span class="av">${icon(id.startsWith("k:")?"firma":"ort")}</span><span class="lt"><span class="h">${esc(n)}</span>${a?`<span class="s">${esc(a)}</span>`:""}</span></div>`).join("")}</div>
    <p class="sup" style="margin:12px 0 0">Prüfungen, Ladeparks, Geräte, Ansprechpartner, Baustellen, Aufträge, E-Checks und Anlagen kommen mit. „${esc(s.name)}“ verschwindet danach aus der Liste. Dokumente im Kundenordner bleiben, wo sie liegen.</p>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button>`); }
function ortMergeAusfuehren(von,nach){ const s=DB.standorte.get(von), K=s&&s.kundeId, k=K&&DB.kunden.get(K); if(!s||!k) return null;
  const hq=nach==="k:"+K, z=hq?k:DB.standorte.get(nach); if(!z) return null;
  ["strasse","plz","ort","adresse","park","bauteile","ebenen","lat","lon","geo"].forEach(f=>{ const leer=z[f]===undefined||z[f]===""||(Array.isArray(z[f])&&!z[f].length); if(leer&&s[f]!==undefined&&s[f]!=="") z[f]=JSON.parse(JSON.stringify(s[f])); });
  if(Array.isArray(s.geraete)&&s.geraete.length){ const G=Array.isArray(z.geraete)?z.geraete:[], sch=g=>String(g.sn||g.gid||JSON.stringify(g)).toLowerCase();
    s.geraete.forEach(g=>{ if(!G.some(x=>sch(x)===sch(g))) G.push(JSON.parse(JSON.stringify(g))); }); z.geraete=G; }
  const kt=(s.kontakte||[]).filter(x=>x&&(x.name||x.tel||x.mail)); if(kt.length) z.kontakte=[...(z.kontakte||[]),...kt.map(x=>Object.assign({},x,{id:uid()}))];
  const vo=[!kt.length&&s.ansprech,s.tel,s.notiz].filter(Boolean).join(" · "); if(vo) z.notiz=[z.notiz,`Aus „${s.name}“: ${vo}`].filter(Boolean).join("\n");
  saveRec(hq?"kunden":"standorte",z,false);
  s.deleted=true; s.mergedInto=nach; saveRec("standorte",s,false);
  saveRec("einstellungen",{id:"stm-"+uid(),typ:"ortMerge",kundeId:K,von,nach,ts:Date.now()},true);
  hsTauschLauf(); return z; }
/* einen Zusammenführ-Auftrag für die Daten dieser App umsetzen (wiederholbar: was noch auf den alten Standort zeigt, wird umgehängt) */
function ortMergeEin(t){ const HQ="k:"+t.kundeId, hq=t.nach===HQ; let n=0;
  n+=gebZusammen(t.von,t.nach);
  if(false){ const gid=o=>"g-"+String(o).replace(/[^A-Za-z0-9_-]/g,"_"), q=DB.gebaeude.get(gid(t.von));
    if(q&&!q.deleted){ const z=DB.gebaeude.get(gid(t.nach));
      if(!z||z.deleted){ const c=Object.assign(JSON.parse(JSON.stringify(q)),{id:gid(t.nach),ortId:t.nach}); delete c.deleted; delete c._etag; delete c._itemId; if(z){ if(z._etag) c._etag=z._etag; if(z._itemId) c._itemId=z._itemId; } saveRec("gebaeude",c,!z); }
      else { for(const f of Object.keys(q)) if(Array.isArray(q[f])&&f!=="hsT"){ const A=Array.isArray(z[f])?z[f]:(z[f]=[]); q[f].forEach(x=>{ if(!(x&&x.id&&A.some(y=>y&&y.id===x.id))) A.push(x); }); } saveRec("gebaeude",z,false); }
      q.deleted=true; saveRec("gebaeude",q,false); n++; } }
  for(const kind of KINDS){ if(["kunden","standorte","einstellungen","gebaeude"].includes(kind)||!DB[kind]) continue;
    for(const r of DB[kind].values()){ if(!r||r.deleted||r.demo) continue; let ch=false;
      if(r.standortId===t.von){ r.standortId=hq?(HST_K.includes(kind)?HQ:""):t.nach; ch=true; }
      if(r.ortId===t.von){ r.ortId=t.nach; ch=true; }
      if(kind==="dateien"&&r.bezugKind==="standorte"&&r.bezugId===t.von){ if(hq){ r.bezugKind="kunden"; r.bezugId=t.kundeId; } else r.bezugId=t.nach; ch=true; }
      if(ch){ saveRec(kind,r,false); n++; } } }
  return n; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="ortMergeAsk"],[data-act="ortMergeOk"]'); if(!b) return; e.stopImmediatePropagation(); e.preventDefault();
  if(b.dataset.act==="ortMergeAsk"){ closeOverlays(); ortMergeAsk(b.dataset.id); return; }
  const s=DB.standorte.get(b.dataset.von), K=s&&s.kundeId, nach=b.dataset.nach; closeOverlays(); const z=ortMergeAusfuehren(b.dataset.von,nach); if(!z) return;
  toast(`„${s.name}“ ist jetzt Teil von ${nach.startsWith("k:")?hsWk(K):"„"+(z.name||"Standort")+"“"}`);
  if(typeof go==="function") go({v:"kunde",id:K}); else if(typeof render==="function") render(); },true);

/* Gebäude/Verteiler eines Orts in einen anderen übernehmen (feste ID „g-<ortId>“): fehlt das Ziel, wird verschoben, sonst Listen zusammengelegt */
function gebZusammen(von,nach){ if(!DB.gebaeude||von===nach) return 0; const gid=o=>"g-"+String(o).replace(/[^A-Za-z0-9_-]/g,"_"), q=DB.gebaeude.get(gid(von)); if(!q||q.deleted) return 0;
  const z=DB.gebaeude.get(gid(nach));
  if(!z||z.deleted){ const c=Object.assign(JSON.parse(JSON.stringify(q)),{id:gid(nach),ortId:nach}); delete c.deleted; delete c._etag; delete c._itemId; if(z){ if(z._etag) c._etag=z._etag; if(z._itemId) c._itemId=z._itemId; } saveRec("gebaeude",c,!z); }
  else { for(const f of Object.keys(q)) if(Array.isArray(q[f])&&f!=="hsT"){ const A=Array.isArray(z[f])?z[f]:(z[f]=[]); q[f].forEach(x=>{ if(!(x&&x.id&&A.some(y=>y&&y.id===x.id))) A.push(x); }); } saveRec("gebaeude",z,false); }
  q.deleted=true; saveRec("gebaeude",q,false); return 1; }

/* ===== Kunden zusammenführen – ohne Datenverlust (Max 13.11.2026) =====
   Ein Kunde bleibt (Name bleibt), der andere geht in ihm auf:
   · Angaben: leere Felder werden gefüllt; Telefonnummern, Ansprechpartner und Geräte zusammengelegt (ohne Doppelte); Notizen angehängt.
   · Hauptsitz: gleiche Adresse (oder eine fehlt) → ein Hauptsitz. Verschiedene Adressen → der Sitz des anderen wird ein Standort, nichts landet am falschen Ort.
   · Standorte des anderen kommen dazu; gleich benannte (gleiche oder fehlende Adresse) werden zusammengelegt,
     ein Standort „Hauptsitz …“ mit der Adresse des Kunden geht im Hauptsitz auf.
   · Alles, was am anderen Kunden hängt (Prüfungen, Ladeparks, Baustellen, Aufträge, E-Checks, Anlagen, Gebäude, Dateien, Termine …),
     zieht um – über einen Auftrag in „einstellungen“ (typ "kdMerge"), den jede App für ihre Daten umsetzt. */
const kdNorm=s=>String(s||"").toLowerCase().replace(/&/g," ").replace(/\b(familie|fam|firma|fa|herrn?|frau|gmbh|ug|kg|ag|ohg|gbr|ek|e\.k|co|und)\b\.?/g,"").replace(/[^a-z0-9äöüß]/g,"");
const adrNorm=r=>{ if(!r) return ""; const st=String(r.strasse||"").toLowerCase().replace(/stra(ss|ß)e\b|str\b\.?/g,"str").replace(/[^a-z0-9äöüß]/g,""), plz=String(r.plz||"").replace(/\D/g,"");
  if(st) return st+"|"+plz; return String(r.adresse||"").toLowerCase().replace(/stra(ss|ß)e\b|str\b\.?/g,"str").replace(/[^a-z0-9äöüß]/g,""); };
const kdRefZahl=id=>["pruefungen","baustellen","vorgaenge","echecks","anlagen"].reduce((a,k)=>a+(DB[k]?live(k).filter(r=>r.kundeId===id).length:0),0)+live("standorte").filter(x=>x.kundeId===id).length;
function kdMergeAsk(kid){ const k=DB.kunden.get(kid); if(!k) return; if(!(ME.admin||ME.buero)){ toast("Das dürfen Chef und Büro"); return; }
  const n=kdNorm(k.name), alle=live("kunden").filter(x=>x.id!==kid&&!x.mergedInto), aehnl=alle.filter(x=>{ const m=kdNorm(x.name); return m&&n&&(m===n||m.startsWith(n.slice(0,6))||n.startsWith(m.slice(0,6))); });
  const rest=alle.filter(x=>!aehnl.includes(x)).sort((a,b)=>String(a.name).localeCompare(String(b.name),"de"));
  const z=x=>`<div class="li" role="button" tabindex="0" data-act="kdmWahl" data-a="${esc(kid)}" data-b="${esc(x.id)}"><span class="av">${kdSym(x)}</span><span class="lt"><span class="h">${esc(x.name)}</span><span class="s">${esc([x.kdnr&&`Kd.-Nr. ${x.kdnr}`,adrText(x)||x.ort].filter(Boolean).join(" · ")||"ohne Adresse")}</span></span></div>`;
  dialog("Mit Kunde zusammenführen",`<p style="margin:0 0 12px"><b>${esc(k.name)}</b> zusammenführen mit …</p>
    ${aehnl.length?`<div class="lbl" style="margin:0 4px 6px">Ähnlicher Name</div><div class="list wahl">${aehnl.map(z).join("")}</div>`:""}
    ${rest.length?`<div class="lbl" style="margin:${aehnl.length?16:0}px 4px 6px">Alle Kunden</div><div class="list wahl" style="max-height:40vh;overflow:auto">${rest.map(z).join("")}</div>`:""}`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button>`); }
function kdMergeBestaetigen(a,b,bleibt){ const A=DB.kunden.get(a), B=DB.kunden.get(b); if(!A||!B) return;
  if(!bleibt){ const w=x=>(x.kdnr?1000:0)+kdRefZahl(x.id)*10+(adrNorm(x)?5:0)+(kontakteVon(x).length); bleibt=w(B)>w(A)?b:a; }
  const Z=bleibt===a?A:B, W=bleibt===a?B:A, gleich=!adrNorm(W)||!adrNorm(Z)||adrNorm(W)===adrNorm(Z);
  const info=x=>esc([x.kdnr&&`Kd.-Nr. ${x.kdnr}`,adrText(x)||"ohne Adresse",`${live("standorte").filter(s=>s.kundeId===x.id).length} Standorte`,`${kdRefZahl(x.id)} Einträge`].filter(Boolean).join(" · "));
  dialog("Kunden zusammenführen",`<div class="lbl" style="margin:0 4px 6px">Welcher Eintrag bleibt (Name)?</div>
    <div class="list wahl">${[A,B].map(x=>`<div class="li" role="button" tabindex="0" data-act="kdmBleibt" data-a="${esc(a)}" data-b="${esc(b)}" data-bleibt="${esc(x.id)}"${x===Z?' aria-current="true" style="background:var(--sc-highest)"':""}><span class="av">${icon(x===Z?"check":kdIc(x))}</span><span class="lt"><span class="h">${esc(x.name)}${x===Z?" · bleibt":""}</span><span class="s">${info(x)}</span></span></div>`).join("")}</div>
    <ul style="margin:12px 0 0;padding-left:20px;line-height:1.55;font-size:14px"><li>Fehlende Angaben werden ergänzt, Telefonnummern, Ansprechpartner und Geräte zusammengelegt.</li>
      <li>${gleich?`Gleicher ${hsW(Z)} – wird zu einem.`:`Verschiedene Adressen – der Sitz von „${esc(W.name)}“ (${esc(adrText(W))}) wird ein Standort.`}</li>
      <li>Standorte, Prüfungen, Ladeparks, Baustellen, Aufträge, E-Checks, Anlagen und Dateien ziehen alle mit. Gleich benannte Standorte werden zusammengelegt.</li></ul>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="kdmOk" data-z="${esc(Z.id)}" data-w="${esc(W.id)}">Zusammenführen</button>`); }
function kdMergeAusfuehren(zid,wid){ const z=DB.kunden.get(zid), w=DB.kunden.get(wid); if(!z||!w||zid===wid||w.deleted) return null;
  if(!adrNorm(z)&&adrNorm(w)) ["strasse","plz","ort","adresse","park","lat","lon","geo"].forEach(f=>{ if(w[f]!==undefined&&w[f]!=="") z[f]=JSON.parse(JSON.stringify(w[f])); });
  const gleich=!adrNorm(w)||adrNorm(w)===adrNorm(z); let hq="k:"+zid;
  if(gleich){ ["park","bauteile","ebenen"].forEach(f=>{ const leer=z[f]===undefined||z[f]===""||(Array.isArray(z[f])&&!z[f].length); if(leer&&w[f]!==undefined&&w[f]!=="") z[f]=JSON.parse(JSON.stringify(w[f])); });
    if(Array.isArray(w.geraete)&&w.geraete.length){ const G=Array.isArray(z.geraete)?z.geraete:[], sch=g=>String(g.sn||g.gid||JSON.stringify(g)).toLowerCase(); w.geraete.forEach(g=>{ if(!G.some(x=>sch(x)===sch(g))) G.push(JSON.parse(JSON.stringify(g))); }); z.geraete=G; } }
  else { const n={id:uid(),kundeId:zid,name:w.ort?`${w.ort} (bisher ${w.name})`:`Sitz ${w.name}`,notiz:""};
    ["strasse","plz","ort","adresse","geraete","park","bauteile","ebenen","lat","lon","geo"].forEach(f=>{ if(w[f]!==undefined&&w[f]!=="") n[f]=JSON.parse(JSON.stringify(w[f])); });
    const wk=(w.kontakte||[]).filter(x=>x&&(x.name||x.tel||x.mail)); if(wk.length) n.kontakte=wk.map(x=>Object.assign({},x,{id:uid()}));
    saveRec("standorte",n,true); hq=n.id; }
  ["kdnr","ansprech","mail","web","art","anrede","vorname","nachname","vorname2","nachname2"].forEach(f=>{ if(!kdiS0(z[f])&&kdiS0(w[f])) z[f]=w[f]; });
  const T=[...telefoneVon(z)], nr=x=>String(x).replace(/[^\d+]/g,"");
  telefoneVon(w).forEach(t=>{ if(!T.some(x=>nr(x.nr)===nr(t.nr))) T.push(t); }); if(T.length){ z.telefone=JSON.stringify(T); z.tel=T[0].nr; }
  if(gleich){ const L=[...(z.kontakte||[])], kn=x=>kdNorm(x.name)||nr(x.tel)||String(x.mail||"").toLowerCase();
    kontakteVon(w).forEach(x=>{ if(x.id==="alt"&&!x.name) return; if(!L.some(y=>kn(y)&&kn(y)===kn(x))) L.push(Object.assign({},x,{id:uid()})); }); if(L.length){ z.kontakte=L; if(!z.ansprech){ const h=L.find(x=>/ansprech/i.test(x.rolle||""))||L[0]; z.ansprech=h.name||""; } } }
  if(w.notiz&&!String(z.notiz||"").includes(w.notiz)) z.notiz=[z.notiz,w.notiz].filter(Boolean).join("\n");
  saveRec("kunden",z,false);
  for(const s of live("standorte").filter(x=>x.kundeId===wid)){ s.kundeId=zid; saveRec("standorte",s,false); }
  w.deleted=true; w.mergedInto=zid; saveRec("kunden",w,false);
  saveRec("einstellungen",{id:"kdm-"+uid(),typ:"kdMerge",kundeId:zid,von:wid,hq,ts:Date.now()},true);
  hsTauschLauf();
  /* doppelte Standorte zusammenlegen; „Hauptsitz …“-Standort mit der Kundenadresse geht im Hauptsitz auf */
  const S=()=>live("standorte").filter(x=>x.kundeId===zid&&x.id!==hq), haupt=x=>/haupt|zentrale/i.test(x.name||""), za=adrNorm(z);
  for(const s of S()) if(haupt(s)&&(adrNorm(s)?adrNorm(s)===za:true)) ortMergeAusfuehren(s.id,"k:"+zid);
  const refs=x=>["pruefungen","baustellen","echecks","anlagen","ladeparks"].reduce((a,k)=>a+(DB[k]?live(k).filter(r=>r.standortId===x.id||r.ortId===x.id).length:0),0);
  let lauf=true; while(lauf){ lauf=false; const L=S();
    for(let i=0;i<L.length&&!lauf;i++) for(let j=i+1;j<L.length&&!lauf;j++){ const a=L[i], b=L[j]; if(!kdNorm(a.name)||kdNorm(a.name)!==kdNorm(b.name)) continue; if(adrNorm(a)&&adrNorm(b)&&adrNorm(a)!==adrNorm(b)) continue;
      const [bl,weg]=(adrNorm(b)&&!adrNorm(a))||refs(b)>refs(a)?[b,a]:[a,b]; ortMergeAusfuehren(weg.id,bl.id); lauf=true; } }
  return z; }
const kdiS0=v=>v===undefined||v===null?"":String(v).trim();
/* Auftrag umsetzen: alles vom alten Kunden auf den bleibenden; Hauptsitz-Bezüge auf hq ("k:<bleibt>" oder neuer Standort) */
function kdMergeEin(t){ const V="k:"+t.von, HQ="k:"+t.kundeId, neuSt=t.hq!==HQ; let n=gebZusammen(V,t.hq);
  for(const kind of KINDS){ if(["kunden","standorte","einstellungen","gebaeude"].includes(kind)||!DB[kind]) continue;
    for(const r of DB[kind].values()){ if(!r||r.demo) continue; let ch=false;
      if(r.standortId===V){ r.standortId=t.hq; ch=true; }
      else if(neuSt&&r.kundeId===t.von&&"standortId" in r&&!r.standortId&&!HST_K.includes(kind)&&!(r.ortId&&r.ortId!==V)){ r.standortId=t.hq; ch=true; }
      if(r.ortId===V){ r.ortId=t.hq; ch=true; }
      if(r.kundeId===t.von){ r.kundeId=t.kundeId; ch=true; }
      if(kind==="dateien"&&r.bezugKind==="kunden"&&r.bezugId===t.von){ r.bezugId=t.kundeId; ch=true; }
      if(ch){ saveRec(kind,r,false); n++; } } }
  return n; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="kdmAsk"],[data-act="kdmWahl"],[data-act="kdmBleibt"],[data-act="kdmOk"]'); if(!b) return; e.stopImmediatePropagation(); e.preventDefault();
  const a=b.dataset.act; if(!(ME.admin||ME.buero)) return;
  if(a==="kdmAsk"){ closeOverlays(); kdMergeAsk(b.dataset.id); return; }
  if(a==="kdmWahl"){ closeOverlays(); kdMergeBestaetigen(b.dataset.a,b.dataset.b); return; }
  if(a==="kdmBleibt"){ closeOverlays(); kdMergeBestaetigen(b.dataset.a,b.dataset.b,b.dataset.bleibt); return; }
  const w=DB.kunden.get(b.dataset.w); closeOverlays(); const z=kdMergeAusfuehren(b.dataset.z,b.dataset.w); if(!z) return;
  toast(`„${w?w.name:""}“ ist jetzt Teil von „${z.name}“`); if(typeof go==="function") go({v:"kunde",id:z.id}); else if(typeof render==="function") render(); },true);

/* ===== Lebt der Ort noch? (Max 13.11.2026) – „k:<Kunde>“ oder Standort-ID; gelöschter Kunde/Standort = tot (zusammengeführte folgen dem Ziel) ===== */
function ortLebt(ortId){ ortId=String(ortId||""); if(!ortId) return false;
  if(ortId.startsWith("k:")){ const k=typeof kundeOf==="function"?kundeOf(ortId.slice(2)):DB.kunden.get(ortId.slice(2)); return !!k&&!k.deleted; }
  const st=typeof standortOf==="function"?standortOf(ortId):DB.standorte.get(ortId); if(!st||st.deleted) return false;
  const k=typeof kundeOf==="function"?kundeOf(st.kundeId):DB.kunden.get(st.kundeId); return !!k&&!k.deleted; }
function ortTotSicher(ortId){ ortId=String(ortId||""); if(ortId.startsWith("k:")){ const k=DB.kunden.get(ortId.slice(2)); return !!k&&k.deleted&&!k.mergedInto; }
  const st=DB.standorte.get(ortId); if(st&&st.deleted&&!st.mergedInto&&!st.hsNach) return true; const k=st&&DB.kunden.get(st.kundeId); return !!k&&k.deleted&&!k.mergedInto; }

/* ===== Testdaten aufräumen (einmalig, nur Entwickler) – Max 13.11.2026 =====
   Findet Testkunden (Name beginnt mit/enthält „Test“, Kd.-Nr. 000000/TEST-…, Notiz „Testdaten“) und verwaiste Daten gelöschter Kunden/Standorte.
   Löschen läuft über einen Auftrag in „einstellungen“ (typ "kdLoeschen"): jede App löscht ihre Daten dazu, auf jedem Gerät. Beispieldaten (Demo) bleiben unberührt. */
const testKunde=k=>/(^|\s|-)test/i.test(k.name||"")||/^(test|0+$)/i.test(String(k.kdnr||"").trim())||/testdaten/i.test(k.notiz||"");
let TA_WAHL=null;
function taVerwaist(){ const L=[]; const tot=o=>o&&ortTotSicher(o);
  if(DB.gebaeude) live("gebaeude").forEach(g=>{ if(tot(g.ortId)) L.push(["gebaeude",g.id]); });
  ["echecks","anlagen","betriebsmittel","legenden"].forEach(k=>{ if(DB[k]) live(k).forEach(r=>{ if(r.ortId&&tot(r.ortId)) L.push([k,r.id]); }); });
  if(DB.ladeparks) live("ladeparks").forEach(l=>{ if(tot(l.standortId)) L.push(["ladeparks",l.id]); });
  ["pruefungen","baustellen","vorgaenge"].forEach(k=>{ if(DB[k]) live(k).forEach(r=>{ const kk=r.kundeId&&DB.kunden.get(r.kundeId); if(kk&&kk.deleted&&!kk.mergedInto) L.push([k,r.id]); }); });
  return L; }
function taZaehl(K){ const O=new Set(["k:"+K,...live("standorte").filter(s=>s.kundeId===K).map(s=>s.id)]); let n=0;
  for(const kind of KINDS){ if(["kunden","einstellungen"].includes(kind)||!DB[kind]) continue; for(const r of live(kind)) if(!r.demo&&(r.kundeId===K||O.has(r.standortId)||O.has(r.ortId)||(kind==="gebaeude"&&O.has(r.ortId)))) n++; } return n; }
function taDialog(){ const K=live("kunden").filter(k=>!k.demo&&testKunde(k)).sort((a,b)=>String(a.name).localeCompare(String(b.name),"de")), V=taVerwaist();
  if(!TA_WAHL) TA_WAHL=new Set([...K.map(k=>k.id),...(V.length?["__verwaist"]:[])]);
  const zeile=(id,t,sub)=>{ const an=TA_WAHL.has(id); return `<div class="li" role="button" tabindex="0" data-act="taWahl" data-id="${esc(id)}"><span class="av">${icon(an?"del":"firma")}</span><span class="lt"><span class="h">${esc(t)}</span><span class="s">${esc(sub)}</span></span><span class="st">${typeof pill==="function"?pill(an?"bad":"open",an?"wird gelöscht":"bleibt"):""}</span></div>`; };
  const z=[...K.map(k=>zeile(k.id,k.name,[k.kdnr&&`Kd.-Nr. ${k.kdnr}`,`${live("standorte").filter(s=>s.kundeId===k.id).length} Standorte`,`${taZaehl(k.id)} Einträge`].filter(Boolean).join(" · "))),
    ...(V.length?[zeile("__verwaist","Verwaiste Daten",`${V.length} Einträge von bereits gelöschten Kunden/Standorten (z. B. Schränke mit Aufkleber)`)]:[])];
  const n=TA_WAHL.size;
  dialog("Testdaten aufräumen",z.length?`<p class="sup" style="margin:0 0 12px">Antippen schaltet zwischen „wird gelöscht“ und „bleibt“. Gelöscht werden Kunde, Standorte, Ladeparks, Prüfungen, Baustellen, Aufträge, E-Checks, Anlagen, Gebäude und Schränke – auch in den anderen Apps. Beispieldaten bleiben.</p><div class="list">${z.join("")}</div>`:`<p>Keine Testkunden und keine verwaisten Daten gefunden.</p>`,
    `<button class="btn-text" data-act="cancel">${z.length?"Abbrechen":"Schließen"}</button>${n?`<button class="btn-text danger" data-act="taOk">${n===1?"1 Eintrag":n+" Einträge"} löschen</button>`:""}`); }
function taAusfuehren(){ const W=TA_WAHL; TA_WAHL=null; if(!W||!W.size) return; let n=0;
  for(const id of W){ if(id==="__verwaist"){ for(const [k,rid] of taVerwaist()){ const r=DB[k].get(rid); if(r&&!r.deleted){ r.deleted=true; saveRec(k,r,false); n++; } } continue; }
    const k=DB.kunden.get(id); if(!k) continue; const S=live("standorte").filter(s=>s.kundeId===id).map(s=>s.id);
    saveRec("einstellungen",{id:"kdl-"+uid(),typ:"kdLoeschen",kundeId:id,orte:["k:"+id,...S],ts:Date.now()},true);
    S.forEach(sid=>{ const s=DB.standorte.get(sid); s.deleted=true; saveRec("standorte",s,false); }); k.deleted=true; saveRec("kunden",k,false); n++; }
  n+=hsTauschLauf(); closeOverlays(); toast(`Aufgeräumt – ${n} Einträge gelöscht`); if(typeof go==="function") go({v:typeof einTop==="function"&&einTop()[0]?einTop()[0][0]:"start"}); else render(); }
/* ===== Kunde/Standort mit allem löschen (Max 15.12.2026: „Kunden löschen geht nicht“ – vorher blockiert, sobald etwas daran hing) =====
   Gleicher Weg wie „Testdaten aufräumen“: Lösch-Auftrag in „einstellungen“, jede App löscht ihre Daten dazu. Beispieldaten bleiben. */
function kdLoeschUmfang(kind,id){ const S=kind==="kunden"?live("standorte").filter(x=>x.kundeId===id):[], O=new Set(kind==="kunden"?["k:"+id,...S.map(x=>x.id)]:[id]);
  const gid=o=>"g-"+String(o).replace(/[^A-Za-z0-9_-]/g,"_"), G=new Set([...O].map(gid)); let n=0;
  for(const k of KINDS){ if(["kunden","standorte","einstellungen"].includes(k)||!DB[k]) continue;
    for(const r of live(k)) if(!r.demo&&((kind==="kunden"&&r.kundeId===id)||O.has(r.standortId)||O.has(r.ortId)||(k==="gebaeude"&&G.has(r.id))||(k==="dateien"&&O.has(r.bezugKind==="kunden"?"k:"+r.bezugId:r.bezugId)))) n++; }
  return {S,n}; }
function kdLoeschFragen(kind,id){ const r=DB[kind]&&DB[kind].get(id); if(!r) return;
  if(!ME.admin){ toast(`${kind==="kunden"?"Kunden":"Standorte"} löschen darf nur ein Admin`); return; }
  const {S,n}=kdLoeschUmfang(kind,id), teile=[S.length&&`${S.length} Standort${S.length>1?"en":""}`,n&&`${n} ${n>1?"Einträgen":"Eintrag"} (Prüfungen, Verteiler, Dateien …)`].filter(Boolean);
  confirmDlg(`${kind==="kunden"?"Kunde":"Standort"} löschen?`,`„${r.name}“${teile.length?" mit "+teile.join(" und "):""} wird in allen Apps gelöscht. Bereits abgelegte PDFs in der Share bleiben erhalten.`,teile.length?"Mit allem löschen":"Löschen","locDel"); }
function kdLoeschenAus(kind,id){ const r=DB[kind]&&DB[kind].get(id); if(!r||!ME.admin) return 0;
  if(kind==="kunden"){ const S=live("standorte").filter(x=>x.kundeId===id).map(x=>x.id);
    saveRec("einstellungen",{id:"kdl-"+uid(),typ:"kdLoeschen",kundeId:id,orte:["k:"+id,...S],ts:Date.now()},true);
    S.forEach(sid=>{ const x=DB.standorte.get(sid); if(x){ x.deleted=true; saveRec("standorte",x,false); } }); }
  else saveRec("einstellungen",{id:"orl-"+uid(),typ:"ortLoeschen",standortId:id,orte:[id],ts:Date.now()},true);
  r.deleted=true; saveRec(kind,r); return hsTauschLauf(); }
/* Lösch-Auftrag in dieser App umsetzen */
function kdLoeschenEin(t){ const O=new Set(t.orte||[]), gid=o=>"g-"+String(o).replace(/[^A-Za-z0-9_-]/g,"_"), G=new Set([...O].map(gid)); let n=0;
  for(const kind of KINDS){ if(["einstellungen","kunden","standorte"].includes(kind)||!DB[kind]) continue;
    for(const r of DB[kind].values()){ if(!r||r.deleted||r.demo) continue;
      if(r.kundeId===t.kundeId||O.has(r.standortId)||O.has(r.ortId)||(kind==="gebaeude"&&G.has(r.id))||(kind==="dateien"&&((r.bezugKind==="kunden"&&r.bezugId===t.kundeId)||(r.bezugKind==="standorte"&&O.has(r.bezugId))))){ r.deleted=true; saveRec(kind,r,false); n++; } } }
  return n; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="taDlg"],[data-act="taWahl"],[data-act="taOk"]'); if(!b) return; e.stopImmediatePropagation(); e.preventDefault();
  if(!(typeof istEntwickler==="function"&&istEntwickler())) return; const a=b.dataset.act;
  if(a==="taDlg"){ TA_WAHL=null; closeOverlays(); taDialog(); return; }
  if(a==="taWahl"){ const id=b.dataset.id; TA_WAHL.has(id)?TA_WAHL.delete(id):TA_WAHL.add(id); taDialog(); return; }
  taAusfuehren(); },true);
function taZeile(){ return `<div class="li" role="button" tabindex="0" data-act="taDlg"><span class="av">${icon("del")}</span><span class="lt"><span class="h">Testdaten aufräumen</span><span class="s">Testkunden und verwaiste Daten finden und mit allem Zubehör löschen – vorher siehst du die Liste</span></span>${icon("chev")}</div>`; }

/* ===== Kundenliste: Rechtsklick (PC) bzw. lange drücken (iPad/Handy) – Öffnen, Anrufen, E-Mail, Route, Bearbeiten, Löschen (Max 16.12.2026) ===== */
let KD_LDEL=null;
function kdListeMenue(id,x,y){ const r=DB.kunden&&DB.kunden.get(id); if(!r||r.deleted) return;
  const T=typeof telefoneVon==="function"?telefoneVon(r):[], tel=T.length&&String(T[0].nr||"").replace(/[^\d+]/g,""), adr=typeof adrText==="function"?adrText(r):"";
  const route=r.park_lat&&typeof parkRouteHref==="function"?parkRouteHref(r):adr&&typeof mapsHref==="function"?mapsHref(adr):"";
  const darf=typeof canEdit==="function"&&canEdit(r);
  kontextMenu(x,y,[{t:"Öffnen",ic:"chev",kurz:"Enter",fn:()=>go({v:"kunde",id})},
    tel&&{t:"Anrufen",ic:"phone",fn:()=>{ location.href="tel:"+tel; }},
    r.mail&&{t:"E-Mail",ic:"mail",fn:()=>{ location.href="mailto:"+r.mail; }},
    route&&{t:"Route",ic:"route",fn:()=>window.open(route,"_blank","noopener")},
    darf&&typeof locDialog==="function"&&{t:"Bearbeiten",ic:"edit",fn:()=>locDialog("kunden",r)},
    ...(ME.admin&&!r.demo?["-",{t:"Löschen",ic:"del",gefahr:true,fn:()=>kdListeLoeschFragen(id)}]:[])]); }
function kdListeLoeschFragen(id){ const r=DB.kunden.get(id); if(!r) return; KD_LDEL=id;
  const {S,n}=kdLoeschUmfang("kunden",id), teile=[S.length&&`${S.length} Standort${S.length>1?"en":""}`,n&&`${n} ${n>1?"Einträgen":"Eintrag"} (Prüfungen, Verteiler, Dateien …)`].filter(Boolean);
  confirmDlg("Kunde löschen?",`„${r.name}“${teile.length?" mit "+teile.join(" und "):""} wird in allen Apps gelöscht. Bereits abgelegte PDFs in der Share bleiben erhalten.`,teile.length?"Mit allem löschen":"Löschen","kdListeDel"); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="kdListeDel"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  const id=KD_LDEL, r=id&&DB.kunden.get(id); KD_LDEL=null; closeOverlays(); if(!r) return; if(!ME.admin){ toast("Löschen darf nur ein Admin"); return; }
  const name=r.name; kdLoeschenAus("kunden",id); render(); toast(`„${name}“ gelöscht`); },true);
const KD_LSEL='#res .li[data-act="nav"][data-v="kunde"][data-id]';
let kdLp=null, kdLpZeit=0;
document.addEventListener("contextmenu",e=>{ if(typeof nav==="undefined"||nav.v!=="kunden") return; const z=e.target.closest&&e.target.closest(KD_LSEL); if(!z) return; e.preventDefault(); if(Date.now()-kdLpZeit<1000) return; kdListeMenue(z.dataset.id,e.clientX,e.clientY); });
document.addEventListener("pointerdown",e=>{ if(e.pointerType==="mouse"||typeof nav==="undefined"||nav.v!=="kunden") return; const z=e.target.closest&&e.target.closest(KD_LSEL); if(!z) return;
  const x=e.clientX, y=e.clientY; clearTimeout(kdLp&&kdLp.t); kdLp={x,y,t:setTimeout(()=>{ kdLp=null; kdLpZeit=Date.now(); if(navigator.vibrate) try{ navigator.vibrate(10); }catch(_){} kdListeMenue(z.dataset.id,x,y); },480)}; });
document.addEventListener("pointermove",e=>{ if(kdLp&&Math.hypot(e.clientX-kdLp.x,e.clientY-kdLp.y)>10){ clearTimeout(kdLp.t); kdLp=null; } });
["pointerup","pointercancel"].forEach(t=>document.addEventListener(t,()=>{ if(kdLp){ clearTimeout(kdLp.t); kdLp=null; } }));
document.addEventListener("click",e=>{ if(Date.now()-kdLpZeit<500&&e.target.closest&&e.target.closest(KD_LSEL)){ e.stopPropagation(); e.preventDefault(); } },true);

/* ===== Kundenseite am iPhone wie Apple-Kontakte (Max 17.12.2026, Variante A) =====
   Kopf mit Symbol und Name, vier Aktionen, Gruppen Kontakt · Adresse (mit Karte) · Ansprechpartner · Bereiche · Notiz.
   Bereiche (Anlagen, Baustellen, Standorte, Dokumente, Verteiler) öffnen eine eigene Seite (nav.teil). */
/* Neue Kundenseite am Handy: iPhone UND Samsung (Max 17.12.2026). Bereiche öffnen am iPhone als Blatt, am Samsung als eigene Seite (Variante A) */
const kdBlattIOS=()=>typeof IOS_BLATT!=="undefined"&&IOS_BLATT;
const kdIos=()=>(kdBlattIOS()||/Android/i.test(navigator.userAgent||""))&&typeof istHandy==="function"&&istHandy()&&typeof go==="function";
const KD_TEILE={anlagen:"Anlagen",baustellen:"Baustellen und Prüfungen",standorte:"Standorte",dokumente:"Dokumente und Fotos",verteiler:"Verteiler","anl-masch":"Maschinen","anl-vt":"Verteiler","anl-geb":"Gebäude",verlauf:"Verlauf"};
function kdSeiteIOS(r,kind,block,ss){ const T=kind==="kunden"?telefoneVon(r):(r.tel?[{art:"Telefon vor Ort",nr:r.tel}]:[]), adr=adrText(r), id=esc(r.id), chev=icon("chev");
  const teil=nav.teil&&KD_TEILE[nav.teil]?nav.teil:"";
  if(teil){ /* Samsung: Bereich als eigene Seite mit demselben Inhalt wie das iPhone-Blatt */
    if(teil==="verlauf"&&typeof kvAlleInhalt==="function") return `<div class="narrow kd-seite kdi kdi-teil"><div class="fg1 ios-form kvb" data-id="${id}">${kvAlleInhalt(r)}</div>${typeof kvDarf==="function"&&kvDarf(r)?`<div class="ios-grp" style="margin-top:16px"><button type="button" class="ios-r kv-neu" data-act="kvNeu" data-id="${id}" style="padding:0 16px">${icon("add")}<span>Eintrag hinzufügen</span></button></div>`:""}</div>`;
    if(teil.startsWith("anl-")) return `<div class="narrow kd-seite kdi kdi-teil"><div class="fg1 ios-form kdb">${kdAnlInhalt(r,kind,teil.slice(4))}</div></div>`;
    if(["baustellen","standorte","dokumente","verteiler"].includes(teil)){ const B=kdBlattInhalt(r,kind,teil); setTimeout(()=>{ if(typeof bilderFuellen==="function") bilderFuellen(); },0); return `<div class="narrow kd-seite kdi kdi-teil"><div class="fg1 ios-form kdb">${B||`<p class="sup kdb-leer">Noch nichts erfasst.</p>`}</div></div>`; }
    const B=kdTeilHtml(r,kind,ss,teil); return `<div class="narrow kd-seite kdi kdi-teil">${B||`<p class="meta">Noch nichts erfasst.</p>`}</div>`; }
  const tel=T.length&&T[0].nr.replace(/[^\d+]/g,""), nT=T.length+(kind==="kunden"?kontakteVon(r).reduce((n,x)=>n+telefoneVon(x).length,0):0), vor=kind==="kunden"&&!r.web?webVorschlag(r):"";
  const ak=(attr,ic,t,aus)=>`<${attr.startsWith("href")?"a":"button type=\"button\""} class="kdi-a${aus?" aus":""}" ${attr}>${icon(ic)}<span>${t}</span></${attr.startsWith("href")?"a":"button"}>`;
  const route=r.park_lat&&typeof parkRouteHref==="function"?parkRouteHref(r):adr?mapsHref(adr):"";
  const akt=[tel?(nT>1?ak(`data-act="kdAnruf" data-kind="${kind}" data-r="${id}"`,"phone","Anrufen"):ak(`href="tel:${esc(tel)}"`,"phone","Anrufen")):ak(`data-act="x" disabled`,"phone","Anrufen",1),
    r.mail?ak(`href="mailto:${esc(r.mail)}"`,"mail","E-Mail"):ak(`data-act="x" disabled`,"mail","E-Mail",1),
    route?ak(`href="${esc(route)}" target="_blank" rel="noopener"`,"route","Route"):ak(`data-act="x" disabled`,"route","Route",1),
    kind==="kunden"?(r.web||vor?ak(`href="${esc(webHref(r.web||vor))}" target="_blank" rel="noopener"`,"globe","Webseite"):ak(`data-act="x" disabled`,"globe","Webseite",1)):""].join("");
  const art=kind==="kunden"?[KD_ART_LANG[kdArt(r)],r.kdnr].filter(Boolean).join(" · "):[(kundeOf(r.kundeId)||{}).name,"Standort"].filter(Boolean).join(" · ");
  const kontakt=[...T.map(x=>`<a class="ios-r kdi-z" href="tel:${esc(x.nr.replace(/[^\d+]/g,""))}"><span class="ios-pn"><small>${esc(x.art||"Telefon")}</small><b>${esc(x.nr)}</b></span></a>`),
    r.mail?`<a class="ios-r kdi-z" href="mailto:${esc(r.mail)}"><span class="ios-pn"><small>E-Mail</small><b>${esc(r.mail)}</b></span></a>`:"",
    kind==="kunden"&&(r.web||vor)?`<a class="ios-r kdi-z" href="${esc(webHref(r.web||vor))}" target="_blank" rel="noopener"><span class="ios-pn"><small>${r.web?"Webseite":"Webseite (aus der E-Mail-Adresse)"}</small><b>${esc(r.web?webText(r.web):vor)}</b></span></a>`:""].join("");
  const park=typeof parkZeile==="function"?parkZeile(r,kind):"";
  const zahl=n=>n?`<span class="kdi-n">${n}</span>`:`<span class="kdi-n leer">Noch nichts</span>`;
  const bs=live("baustellen").filter(b=>kind==="kunden"?b.kundeId===r.id:b.standortId===r.id).length+live("pruefungen").filter(p=>kind==="kunden"?p.kundeId===r.id:p.standortId===r.id).length;
  const doks=typeof dateienVon==="function"?dateienVon(kind,r.id).length:0, vt=kdTeilHtml(r,kind,ss,"verteiler"), anl=kdTeilHtml(r,kind,ss,"anlagen");
  const anId=(String(anl||"").match(/data-act="anAuf" data-id="([^"]*)"/)||[])[1];   /* Anlagen öffnen direkt die Anlagen-Seite (Max 17.12.2026) */
  const zeile=(t,ic,farbe,n)=>`<button type="button" class="ios-r kdi-b" ${t==="anlagen"&&anId?`data-act="anAuf" data-id="${anId}"`:`data-act="kdTeil" data-t="${t}" data-kind="${kind}" data-id="${id}"`}><span class="kdi-bs">${icon(ic)}</span><span>${esc(KD_TEILE[t])}</span>${n}${chev}</button>`;
  /* Anlagen als drei Zeilen (Max 17.12.2026): Maschinen · Verteiler · Gebäude – öffnen die Anlagen-Seite direkt im passenden Reiter */
  let anZ="";
  if(anl&&typeof anGeb==="function"){ const O=kind==="kunden"?anOrte(r.id).map(o=>o.id):[r.id]; let mz=0,f=0,vtn=0,bt=0,best=-1,ziel=O[0];
    O.forEach(o=>{ const g=anGeb(o), M=anMaschinen(o); mz+=M.length; f+=M.map(anFaellig).filter(x=>x&&x.kl!=="ok").length; vtn+=g.verteiler.length; bt+=g.bauteile.length; const w=M.length*10+g.verteiler.length+g.bauteile.length; if(w>best&&w>0){ best=w; ziel=o; } });
    const az=(tab,ic,t,n)=>`<button type="button" class="ios-r kdi-b" data-act="kdAnlB" data-kind="${kind}" data-r="${id}" data-tab="${tab}"><span class="kdi-bs">${icon(ic)}</span><span>${t}</span>${n}${chev}</button>`;
    anZ=az("masch","anMasch","Maschinen",mz?`<span class="kdi-n">${mz}${f?` · <em class="kdi-f">${f} fällig</em>`:""}</span>`:zahl(0))+az("vt","vtKasten","Verteiler",zahl(vtn))+az("geb","firma","Gebäude",zahl(bt)); }
  const ber=kdArt(r)==="kontakt"?zeile("dokumente","doc","",zahl(doks)):[anZ,zeile("baustellen","baustelle","#E08A00",zahl(bs)),kind==="kunden"?zeile("standorte","ort","#2E7D32",zahl(ss.length)):"",zeile("dokumente","doc","#C8102E",zahl(doks)),!anZ&&vt&&zeile("verteiler","vtKasten","#1565C0","")].filter(Boolean).join("");
  setTimeout(kdBlattNeu,0);
  return `<div class="narrow kd-seite kdi">
    <div class="kdi-kopf">${kdDarf(r)?`<button type="button" class="kdi-sym${r.logo?" logo":""}" data-act="kdLogo" data-kind="${kind}" data-id="${id}" aria-label="Logo">`:`<span class="kdi-sym${r.logo?" logo":""}">`}${r.logo?`<img src="${esc(r.logo)}" alt="">`:(kind==="kunden"?kdSym(r):icon("firma"))}${kdDarf(r)?`<span class="pf-cam">${icon("cam")}</span></button>`:"</span>"}<h2>${esc(r.name||"Ohne Namen")}</h2>${art?`<p>${esc(art)}</p>`:""}${kdDarf(r)?`<button type="button" class="kdi-mehr" data-act="editLoc" aria-label="Bearbeiten" title="Bearbeiten">${icon("edit")}</button>`:""}</div>
    <div class="kdi-akt">${akt}</div>
    ${kind==="kunden"&&typeof kvErinKarte==="function"?kvErinKarte(r):""}
    ${kontakt?`<p class="sup ios-k">Kontakt</p><div class="ios-grp">${kontakt}</div>`:""}
    ${!adr&&kdArt(r)==="kontakt"?"":`<p class="sup ios-k">Adresse</p><div class="ios-grp kdi-adr">${adr?`<div class="kdi-map">${karteView(r,ss)}</div>`:""}${adr?`<a class="ios-r kdi-z" href="${esc(mapsHref(adr))}" target="_blank" rel="noopener"><span class="ios-pn"><b>${esc(adr)}</b></span>${chev}</a>`:`<div class="ios-r"><span class="ios-pn"><b class="leer">Keine Adresse hinterlegt</b></span></div>`}${adr?`<div class="kd-nah" id="kdNah" hidden></div>`:""}${park?`<div class="kdi-park">${park}</div>`:""}</div>`}
    ${kdKontakteIOS(kind,r)}
    <p class="sup ios-k">Bereiche</p><div class="ios-grp">${ber}</div>
    ${r.notiz||kdDarf(r)?`<p class="sup ios-k">Notiz</p><div class="ios-grp kdi-notiz"${kdDarf(r)?` role="button" tabindex="0" data-act="kdNotiz" data-kind="${kind}" data-id="${id}"`:""}>${r.notiz?`<p>${esc(r.notiz)}</p>`:`<p class="leer">Notiz hinzufügen – z. B. Schlüssel, Zufahrt, Besonderheiten</p>`}</div>${r.notiz&&(r.notizVon||r.updatedBy)?`<p class="sup ios-fuss">${esc(persKurz((r.notizVon||r.updatedBy).mail,(r.notizVon||r.updatedBy).name))} · ${esc(wann(r.notizAt||r.updated))}</p>`:""}`:""}
    ${kind==="kunden"&&typeof kvAbschnitt==="function"?kvAbschnitt(r,true):""}
  </div>`; }
function kdTeilHtml(r,kind,ss,t){
  if(t==="anlagen") return kind==="kunden"?(typeof anKarteKunde==="function"&&(kdArt(r)!=="privat"||(typeof anMaschinen==="function"&&anMaschinen("k:"+r.id).length))?anKarteKunde(r):""):(typeof anKarte==="function"?anKarte(r.id):"");
  if(t==="baustellen") return typeof bezugListen==="function"?bezugListen(kind,r.id,{bauPlus:canEdit(r)}):"";
  if(t==="standorte") return kind==="kunden"?kdOrteBlock(r,ss):"";
  if(t==="dokumente") return ablageView(kind,r);
  if(t==="verteiler") return typeof vtUebersicht==="function"?vtUebersicht(kind,r):"";
  return ""; }
/* Bereiche öffnen als Irrgang-Blatt (Max 17.12.2026: „Sheets für die unteren Punkte, schön clean“) */
function kdBlattInhalt(r,kind,t){ const chev=icon("chev"), id=esc(r.id), ss=kind==="kunden"?standorteVon(r.id):[];
  const zr=(attr,ic,titel,sub,rechts)=>`<${/^href/.test(attr)?"a":"button type=\"button\""} class="ios-r kdb-r" ${attr}><span class="kdi-bs">${icon(ic)}</span><span class="ios-pn"><b>${esc(titel)}</b>${sub?`<small>${esc(sub)}</small>`:""}</span>${rechts||""}${chev}</${/^href/.test(attr)?"a":"button"}>`;
  const neu=(attr,t)=>`<div class="ios-grp"><button type="button" class="ios-r kdb-neu" ${attr}>${icon("add")}<span>${esc(t)}</span></button></div>`;
  const grp=(k,inhalt)=>inhalt?`${k?`<p class="sup ios-k">${esc(k)}</p>`:""}<div class="ios-grp">${inhalt}</div>`:"";
  const leer=t=>`<p class="sup kdb-leer">${esc(t)}</p>`;
  if(t==="baustellen"){ const bs=live("baustellen").filter(b=>kind==="kunden"?b.kundeId===r.id:b.standortId===r.id).sort((a,b)=>bAktiv(b)-bAktiv(a));
    const ps=live("pruefungen").filter(p=>kind==="kunden"?p.kundeId===r.id:p.standortId===r.id).sort(byDate);
    const st=b=>B_TXT[b.status||"aktiv"]||b.status;
    return (bs.length?grp("Baustellen",bs.map(b=>zr(`href="../baustelle/"`,"baustelle",b.name,[st(b),kind==="kunden"&&(standortOf(b.standortId)||{}).name,b.auftragsnr&&`Auftrag ${b.auftragsnr}`].filter(Boolean).join(" · "))).join("")):leer("Noch keine Baustelle."))
      +(canEdit(r)?neu(`data-act="bauNeu" data-kind="${kind}" data-id="${id}"`,"Baustelle anlegen"):"")
      +grp("Prüfungen",ps.slice(0,20).map(p=>zr(`href="../evse/"`,"ev",`${p.p.art||"Prüfung"} · ${deDate(p.p.datum)}`,[(ladeparkOf(p.ladeparkId)||{}).name,`${lpZahl(p)} Ladepunkt${lpZahl(p)===1?"":"e"}`,pStand(p)==="ok"?"Fertig":"In Arbeit"].filter(Boolean).join(" · "))).join("")); }
  if(t==="standorte") return (ss.length?grp("",ss.map(x=>zr(`data-act="kdbOrt" data-id="${esc(x.id)}"`,"firma",x.name||"Standort",adrText(x))).join("")):leer("Nur nötig, wenn der Kunde mehrere Adressen hat (z. B. Werk und Lager)."))
      +(kdDarf(r)?neu(`data-act="newStandort"`,kdArt(r)==="privat"?"Objekt hinzufügen":"Standort hinzufügen"):"");
  if(t==="dokumente"){ const L=dateienVon(kind,r.id), B=L.filter(istBild), D=L.filter(d=>!istBild(d));
    return `<div class="kdb-akt"><button type="button" data-act="ablageFoto" data-kind="${kind}" data-id="${id}">${icon("cam")}<span>Foto</span></button><button type="button" data-act="ablageDatei" data-kind="${kind}" data-id="${id}">${icon("attach")}<span>Datei</span></button>${kind==="kunden"&&typeof bibliothekView==="function"?`<button type="button" data-act="ablageOrdner" data-id="${id}">${icon("folder")}<span>Ordner</span></button>`:""}</div>`
      +(B.length?`<p class="sup ios-k">Fotos</p><div class="ab-grid kdb-fotos">${B.map(d=>`<button class="ab-k" data-act="dateiOeffnen" data-id="${d.id}" aria-label="${esc(d.name)}"><img data-datei="${d.id}" alt=""><span class="ab-leer">${icon("cam")}</span></button>`).join("")}</div>`:"")
      +grp(B.length?"Dokumente":"",D.map(d=>zr(`data-act="dateiOeffnen" data-id="${d.id}"`,"doc",d.name,[groesse(d.groesse||0),vonText(d),wann(d.created)].filter(Boolean).join(" · "))).join(""))
      +(L.length?"":leer("Noch nichts abgelegt. Hier landen Angebote, Pläne oder schnelle Fotos vom Kunden.")); }
  if(t==="verteiler"){ const orte=kind==="kunden"?["k:"+r.id,...ss.map(s=>s.id)]:[r.id], V=[];
    live("gebaeude").filter(g=>orte.includes(String(g.ortId))).forEach(g=>(g.verteiler||[]).forEach(v=>V.push({g,v})));
    return grp("",V.map(({g,v})=>zr(`href="../echeck/${v.qr?"#qr="+esc(v.qr):"#vt="+encodeURIComponent(g.id)+"~"+encodeURIComponent(v.id)}"`,"vtKasten",v.name||"Verteiler",[(g.stromkreise||[]).filter(s=>s.vId===v.id).length+" Stromkreise",v.stand&&"Stand "+deDate(v.stand)].filter(Boolean).join(" · "))).join(""))||leer("Noch kein Verteiler."); }
  return ""; }
function kdBlattAuf(kind,rid,t){ const r=DB[kind]&&DB[kind].get(rid); if(!r) return;
  dialog(KD_TEILE[t]||"",`<div class="fg1 ios-form kdb" data-t="${t}" data-kind="${kind}" data-id="${esc(rid)}">${kdBlattInhalt(r,kind,t)}</div>`,`<button class="btn-text" data-act="cancel">Fertig</button>`,{blatt:true});
  if(typeof bilderFuellen==="function") bilderFuellen(); }
/* nach Änderungen (Foto hinzugefügt, Baustelle angelegt …) nur den Inhalt des offenen Blatts neu bauen */
function kdBlattNeu(){ const w=document.querySelector("#dlg:not([hidden]) .kdb"); if(!w) return; const r=DB[w.dataset.kind]&&DB[w.dataset.kind].get(w.dataset.id); if(!r) return;
  w.innerHTML=kdBlattInhalt(r,w.dataset.kind,w.dataset.t); if(typeof bilderFuellen==="function") bilderFuellen(); }
/* Maschinen, Verteiler, Gebäude als Blatt (Max 17.12.2026) – je Standort eine Gruppe; Antippen öffnet die Anlagen-Seite bzw. die Maschine */
const KD_ANL_T={masch:"Maschinen",vt:"Verteiler",geb:"Gebäude"};
function kdAnlInhalt(r,kind,tab){ const chev=icon("chev"), O=kind==="kunden"?anOrte(r.id):[{id:r.id,name:r.name}], mehr=O.length>1;
  const zr=(attr,ic,t,sub,unten)=>`<button type="button" class="ios-r kdb-r" ${attr}><span class="kdi-bs">${icon(ic)}</span><span class="ios-pn"><b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:""}${unten||""}</span>${chev}</button>`;
  let n=0; const G=O.map(o=>{ const g=anGeb(o.id); let Z=[];
    if(tab==="masch") Z=anMaschinen(o.id).map(m=>{ const f=anFaellig(m), w=anWegText(g,m.vId,m.abgang); return zr(`data-act="anMAuf" data-id="${esc(m.id)}"`,"anMasch",anMName(m),[anOrtText(g,m.bauteilId,m.etageId,m.raum),w&&`aus ${w}`].filter(Boolean).join(" · "),f&&f.kl!=="ok"?`<span class="kdb-f ${f.kl}">${esc(f.txt)}</span>`:""); });
    if(tab==="vt"){ const M=anMaschinen(o.id); Z=g.verteiler.map(v=>{ const mz=M.filter(m=>m.vId===v.id).length, von=v.vonVId&&anVtB(g,v.vonVId); return zr(`data-act="kdAnl" data-id="${esc(o.id)}" data-tab="vt"`,"vtKasten",v.name||"Verteiler",[von?`aus ${von.name}${v.vonAbgang?` / ${v.vonAbgang}`:""}`:"Einspeisung",mz&&`${mz} Maschine${mz===1?"":"n"}`].filter(Boolean).join(" · ")); }); }
    if(tab==="geb"){ const E=anEtagen(g); const M=anMaschinen(o.id); Z=g.bauteile.map(b=>{ const nm=String(b.name||"").trim(), kz=String(b.kurz||"").trim()||(nm.length<=3?nm:""), mz=M.filter(m=>m.bauteilId===b.id).length, vz=g.verteiler.filter(v=>v.bauteilId===b.id).length;
      /* „Bauteil A“; hat das Bauteil einen eigenen Namen, steht er darunter: „Bauteil H“ / „Hochregallager · 5 Maschinen“ (Max 17.12.2026) */
      return zr(`data-act="kdAnl" data-id="${esc(o.id)}" data-tab="geb"`,"firma",kz?`Bauteil ${kz}`:nm,[kz&&nm&&nm!==kz?nm:"",mz&&`${mz} Maschine${mz===1?"":"n"}`,vz&&`${vz} Verteiler`].filter(Boolean).join(" · ")||"Noch nichts zugeordnet"); }); if(!Z.length&&E.length) Z=[zr(`data-act="kdAnl" data-id="${esc(o.id)}" data-tab="geb"`,"firma","Ebenen",E.map(e=>e.name).join(", "))]; }
    n+=Z.length; return Z.length?`${mehr?`<p class="sup ios-k">${esc(o.name||"Standort")}</p>`:""}<div class="ios-grp">${Z.join("")}</div>`:""; }).join("");
  const ziel=(O.find(o=>anMaschinen(o.id).length||anGeb(o.id).verteiler.length)||O[0]||{}).id||"";
  return (n?G:`<p class="sup kdb-leer">${tab==="masch"?"Noch keine Maschine erfasst.":tab==="vt"?"Noch kein Verteiler erfasst.":"Keine Bauteile – nur nötig bei mehreren Gebäuden."}</p>`)
    +`<div class="ios-grp"><button type="button" class="ios-r kdb-neu" data-act="kdAnl" data-id="${esc(ziel)}" data-tab="${tab}">${n?"":icon("add")}<span>${n?"In den Anlagen öffnen":tab==="masch"?"Maschine anlegen":tab==="vt"?"Verteiler anlegen":"Bauteil anlegen"}</span></button></div>`; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="kdAnlB"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  const r=DB[b.dataset.kind]&&DB[b.dataset.kind].get(b.dataset.r); if(!r) return;
  if(!kdBlattIOS()){ go({v:b.dataset.kind==="kunden"?"kunde":"standort",id:r.id,teil:"anl-"+b.dataset.tab,von:Object.assign({},nav)}); return; }   /* Samsung: eigene Seite */
  dialog(KD_ANL_T[b.dataset.tab],`<div class="fg1 ios-form kdb">${kdAnlInhalt(r,b.dataset.kind,b.dataset.tab)}</div>`,`<button class="btn-text" data-act="cancel">Fertig</button>`,{blatt:true}); },true);
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="kdAnl"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  closeOverlays(); META.anTab=b.dataset.tab; metaSave(); if(typeof AN_Q!=="undefined"){ AN_Q=""; AN_BT=""; } go({v:"anl",id:b.dataset.id}); },true);
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="kdTeil"],[data-act="kdbOrt"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  if(b.dataset.act==="kdbOrt"){ closeOverlays(); go({v:"standort",id:b.dataset.id}); return; }
  if(kdBlattIOS()&&kdIos()){ kdBlattAuf(b.dataset.kind,b.dataset.id,b.dataset.t); return; }
  go({v:b.dataset.kind==="kunden"?"kunde":"standort",id:b.dataset.id,teil:b.dataset.t,von:Object.assign({},nav)}); },true);

/* Ansprechpartner am iPhone: Überschrift klein, „+ Ansprechpartner hinzufügen“ als letzte Zeile in der Gruppe – Hörer stehen in einer Flucht (Max 17.12.2026) */
function kdKontakteIOS(kind,r){ const L=kontakteVon(r), darf=kdDarf(r); if(!L.length&&!darf) return "";
  let kv=kontakteView(kind,r).replace(/<div class="sec-row">[\s\S]*?<\/div>(\s*<span class="ab-btns">[\s\S]*?<\/span>)?<\/div>/,"");
  const neu=darf?`<button type="button" class="ios-r kdi-ktneu" data-act="ktNeu" data-kind="${kind}"><span class="kdi-ktplus">${icon("add")}</span><span>Ansprechpartner hinzufügen</span></button>`:"";
  kv=L.length?kv.replace(/<\/div><\/div>\s*$/,neu+"</div></div>"):`<div class="kt-box"><div class="kt-liste">${neu}</div></div>`;
  return `<p class="sup ios-k">Ansprechpartner</p><div class="kdi-kt">${kv}</div>`; }

/* Logo als Kundenbild (Max 17.12.2026): Antippen des runden Bilds oben – Foto/Datei wählen, wird quadratisch auf 256 px verkleinert und am Kunden gespeichert */
function kdLogoWahl(kind,id){ document.getElementById("kdLogoIn")?.remove(); const f=document.createElement("input"); f.type="file"; f.accept="image/*"; f.id="kdLogoIn"; f.hidden=true; document.body.appendChild(f);   /* iOS: Feld muss im Dokument hängen, sonst kommt kein „change“ */
  f.onchange=async()=>{ const d=f.files&&f.files[0]; f.remove(); if(!d) return;
    try{ const url=URL.createObjectURL(d), img=new Image(); await new Promise((ok,no)=>{ img.onload=ok; img.onerror=no; img.src=url; });
      /* zuschneiden wie das Profilbild: Größe und Ausschnitt im Kreis einstellen, erst dann speichern (Max 17.12.2026) */
      pzOeffnen(img,url,{titel:"Logo zuschneiden",vt:"So erscheint das Logo beim Kunden",logo:true,fertig:u=>{ const r=DB[kind].get(id); if(!r) return; r.logo=u; saveRec(kind,r); render(); toast("Logo gespeichert"); }});
    }catch(e){ toast("Das Bild konnte nicht gelesen werden"); } }; f.click(); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="kdLogo"],[data-act="kdNotiz"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  const kind=b.dataset.kind, r=DB[kind]&&DB[kind].get(b.dataset.id); if(!r) return;
  if(b.dataset.act==="kdLogo"){ if(!r.logo){ kdLogoWahl(kind,r.id); return; } iosMenu(b.getBoundingClientRect(),[{t:"Logo ändern",fn:()=>kdLogoWahl(kind,r.id)},{t:"Logo entfernen",fn:()=>{ delete r.logo; saveRec(kind,r); render(); }}]); return; }
  dialog("Notiz",`<div class="fg1">${ta("kdNotizT","Notiz",r.notiz||"",{form:true,ph:"z. B. Schlüssel beim Nachbarn, Zufahrt über den Hof"})}</div><p class="sup" style="margin:8px 6px 0">Sehen alle im Betrieb.</p>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="kdNotizOk" data-kind="${kind}" data-id="${esc(r.id)}">Speichern</button>`); },true);
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="kdNotizOk"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  const r=DB[b.dataset.kind]&&DB[b.dataset.kind].get(b.dataset.id); if(!r) return; const t=(formVals().kdNotizT||"").trim();
  r.notiz=t; r.notizVon=who(); r.notizAt=Date.now(); saveRec(b.dataset.kind,r); closeOverlays(); render(); },true);

/* Kontaktliste am iPhone (Max 17.12.2026, Variante B) – gemeinsam für Übersicht und Baustelle */
function kdListeIosHtml(ks,abc){ const G=[]; ks.forEach(k=>{ const b=abc?abcB(k.name):""; let g=G[G.length-1]; if(!g||g.b!==b){ g={b,L:[]}; G.push(g); } g.L.push(k); });
  const zeile=k=>{ const T=telefoneVon(k), tel=T[0]&&String(T[0].nr).replace(/[^\d+]/g,""), nT=T.length+kontakteVon(k).reduce((n,x)=>n+telefoneVon(x).length,0), kt=k.art==="kontakt";
    /* eine Einheit (Max 18.12.2026): jede Zeile Name + EINE Zeile „Ort · Kd.-Nr.“ – Kontakte haben statt der Kd.-Nr. ihre Nummer, keine Notiz, keine Plaketten */
    const sub=[k.ort,k.eigen?"Eigene Firma":k.kdnr?`Kd.-Nr. ${k.kdnr}`:kt&&T[0]&&T[0].nr].filter(Boolean).join(" · ");
    const rechts=kt&&tel?(nT>1?`<button type="button" class="kdl-tel" data-act="kdAnruf" data-kind="kunden" data-r="${esc(k.id)}" aria-label="Anrufen">${icon("phone")}</button>`:`<a class="kdl-tel" href="tel:${esc(tel)}" aria-label="Anrufen">${icon("phone")}</a>`):`<span class="kdl-ch">${icon("chev")}</span>`;
    return `<div class="kdl-z" role="button" tabindex="0" data-act="nav" data-v="kunde" data-id="${esc(k.id)}"><span class="av">${kdSym(k)}</span><span class="kdl-t"><b>${esc(k.name)}</b>${sub?`<small>${esc(sub)}</small>`:""}</span>${rechts}</div>`; };
  return `<div class="kdl">${G.map(g=>`${g.b?`<p class="sup ios-k">${esc(g.b)}</p>`:""}<div class="ios-grp kdl-g">${g.L.map(zeile).join("")}</div>`).join("")}</div>`; }

/* Eigene Firma als Kunde (Max 17.12.2026): Elektro Irrgang selbst auswählbar – für E-Checks und Arbeiten im eigenen Betrieb und zum Testen.
   Feste ID, ohne Kundennummer; einmal angelegt (wie die Firmengeräte), beim Abgleich gewinnt die Fassung in SharePoint. */
const KD_FIRMA_ID="kd-eigene-firma";
function kdFirmaSeed(){ try{ if(typeof DB==="undefined"||!DB.kunden||DB.kunden.has(KD_FIRMA_ID)||(typeof META!=="undefined"&&META.kdFirma)||typeof saveRec!=="function") return;
  const r=saveRec("kunden",{id:KD_FIRMA_ID,name:"Elektro Irrgang",art:"gewerbe",eigen:true,strasse:"Hahner Weg 2",plz:"51545",ort:"Waldbröl",tel:"+49 2291 4878",
    telefone:[{art:"Zentrale",nr:"+49 2291 4878"},{art:"Fax",nr:"+49 2291 800718"}],mail:"info@elektro-irrgang.de",web:"elektro-irrgang.de",logo:"../brand/firma-avatar.png",
    notiz:"Unsere eigene Firma – für Prüfungen und Arbeiten im eigenen Betrieb und zum Testen. Hat keine Kundennummer."},true);
  r.created=r.updated=1; if(typeof dbPut==="function") dbPut("kunden",r); META.kdFirma=1; if(typeof metaSave==="function") metaSave(); }catch(e){ console.warn("Eigene Firma",e); } }

/* ===== Umgebung beim Kunden (Max 18.12.2026) =====
   „In der Nähe“: alle gemerkten Anhaltspunkte nach Gruppen mit Entfernung – zugeklappt unter der Karte; am iPhone als Blatt mit großer Karte.
   Wichtiges (Krankenhaus, E-Ladesäule, Baumarkt, Tankstelle) wird zusätzlich weiter weg gesucht (Einstellung „Weite Suche“), je Art das Nächste.
   Alles liegt im Gerät (META.poi2 / META.poiW) und geht damit auch ohne Netz. */
const NAH_GRUPPEN=[["Tanken und Laden",["fuel","charging_station"]],["Einkaufen",["supermarket","doityourself"]],["Notfall",["pharmacy","hospital","fire_station"]],["Sonstiges",["station","townhall","bank","school","place_of_worship","parking"]]];
const NAH_WEIT=["hospital","charging_station","doityourself","fuel"];
const nahDist=(a,b)=>Math.hypot((a.lat-b.lat)*111000,(a.lon-b.lon)*111000*Math.cos(a.lat*Math.PI/180));
const nahM=d=>d<1000?`${Math.max(10,Math.round(d/10)*10)} m`:`${(d/1000).toFixed(d<10000?1:0).replace(".",",")} km`;
async function kartePoiWeit(g){ const C=kaCfg(); if(!C.weit) return []; const key=g.lat.toFixed(3)+","+g.lon.toFixed(3)+"|"+C.weit; META.poiW=META.poiW||{}; const alt=META.poiW[key];
  if(alt&&Date.now()-alt.t<(alt.L.length?30:1/24)*864e5) return alt.L;
  if(!navigator.onLine) return alt?alt.L:[];
  const um=`(around:${C.weit},${g.lat},${g.lon})`, q=`[out:json][timeout:20];(nwr${um}["amenity"~"^(hospital|charging_station|fuel)$"];nwr${um}["shop"="doityourself"];);out center 400;`;
  const SRV=["https://overpass-api.de/api/interpreter","https://overpass.private.coffee/api/interpreter","https://maps.mail.ru/osm/tools/overpass/api/interpreter"];
  const j=await new Promise(ok=>{ let offen=SRV.length; SRV.forEach(u=>{ const ab=new AbortController(), t=setTimeout(()=>ab.abort(),15000);
    fetch(u,{method:"POST",body:"data="+encodeURIComponent(q),headers:{"Content-Type":"application/x-www-form-urlencoded"},signal:ab.signal}).then(r=>r.ok?r.json():null)
      .then(x=>{ clearTimeout(t); if(x&&Array.isArray(x.elements)&&!(x.remark&&/error|timeout/i.test(x.remark))) ok(x); else if(!--offen) ok(null); }).catch(()=>{ if(!--offen) ok(null); }); }); });
  if(!j) return alt?alt.L:[];
  const L=[]; NAH_WEIT.forEach(art=>{ (j.elements||[]).map(e=>{ const t=e.tags||{}, a=t.shop==="doityourself"?"doityourself":t.amenity, lat=e.lat||(e.center&&e.center.lat), lon=e.lon||(e.center&&e.center.lon);
      if(a!==art||!lat) return null; if(art==="hospital"&&t.emergency==="no") return null;
      return {art,lat,lon,n:String(t.name||t.brand||t.operator||POI_ART[art][0]).slice(0,40),x:art==="hospital"&&t.emergency==="yes"?"Notaufnahme":art==="charging_station"&&t["socket:type2_combo"]?"Schnelllader":""}; }).filter(Boolean)
    .sort((a,b)=>nahDist(a,g)-nahDist(b,g)).slice(0,art==="hospital"?2:1).forEach(x=>L.push(x)); });
  META.poiW[key]={t:Date.now(),L}; const ks=Object.keys(META.poiW); if(ks.length>60) delete META.poiW[ks[0]]; metaSave(); return L; }
function nahListe(g){ const C=kaCfg(), alle=(KARTE.alle||[]).filter(x=>POI_ART[x.art]&&C.an(x.art)), W=(KARTE.weitL||[]).filter(x=>POI_ART[x.art]&&C.an(x.art));
  const L=alle.map(x=>Object.assign({},x,{d:nahDist(x,g)}));
  W.forEach(x=>{ const d=nahDist(x,g); if(!L.some(y=>y.art===x.art&&nahDist(x,y)<60)) L.push(Object.assign({},x,{d,weit:d>C.radius})); });
  /* je Art höchstens 3, nach Entfernung; Namen doppelt (z. B. Kirche als Gebäude und Gelände) nur einmal */
  const R=[]; L.sort((a,b)=>a.d-b.d).forEach(x=>{ if(R.filter(y=>y.art===x.art).length>=3) return; if(R.some(y=>y.art===x.art&&y.n===x.n)) return; R.push(x); }); return R; }
const nahIc=(x,C)=>`<span class="nah-ic" style="background:${C.farbe(x.art)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${C.icon(x.art)}"/></svg></span>`;
const nahRoute=x=>/iPad|iPhone|Macintosh/.test(navigator.userAgent)?`https://maps.apple.com/?daddr=${x.lat},${x.lon}`:`https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lon}`;
function nahListeHtml(L){ const C=kaCfg(); return NAH_GRUPPEN.map(([t,A])=>{ const G=L.filter(x=>A.includes(x.art)); if(!G.length) return "";
  return `<p class="sup ios-k nah-k">${t}</p><div class="ios-grp nah-g">${G.map(x=>`<div class="nah-z" role="button" tabindex="0" data-act="nahZeig" data-i="${L.indexOf(x)}">${nahIc(x,C)}<span class="nah-t"><b>${esc(x.n)}</b>${(s=>s?`<small>${esc(s)}</small>`:"")([x.n===POI_ART[x.art][0]?"":POI_ART[x.art][0],x.x,x.weit?"weiter weg":""].filter(Boolean).join(" · "))}</span><span class="nah-d">${nahM(x.d)}</span><a class="nah-route" href="${nahRoute(x)}" target="_blank" rel="noopener" aria-label="Route zu ${esc(x.n)}" title="Route">${icon("route")}</a></div>`).join("")}</div>`; }).join(""); }
const NAH={g:null,L:[],a:""};
async function nahFuellen(g,a){ NAH.g=g; NAH.a=a; if(!KARTE.weitA||KARTE.weitA!==a){ KARTE.weitA=a; KARTE.weitL=[]; kartePoiWeit(g).then(W=>{ if(NAH.a!==a) return; KARTE.weitL=W; nahZeichnen(); }).catch(()=>{}); } nahZeichnen(); }
function nahZeichnen(){ const el=document.getElementById("kdNah"); if(!el||!NAH.g) return; const L=nahListe(NAH.g); NAH.L=L; if(!L.length){ el.hidden=true; return; }
  const wichtig=["fuel","pharmacy","hospital","supermarket"].map(k=>L.find(x=>x.art===k)).filter(Boolean).slice(0,2).map(x=>`${POI_ART[x.art][0]} ${nahM(x.d)}`).join(" · ");
  const offen=el.classList.contains("offen"), ios=kdBlattIOS();
  el.hidden=false; el.innerHTML=`<button type="button" class="nah-kopf" data-act="nahAuf" aria-expanded="${offen}"><span class="nah-kic">${icon("ort")}</span><span class="nah-t"><b>In der Nähe</b><small>${esc(L.length+" Orte"+(wichtig?" · "+wichtig:""))}</small></span><span class="nah-ch${ios?"":" auf"}">${icon("chev")}</span></button>${ios?"":`<div class="nah-l"${offen?"":" hidden"}>${nahListeHtml(L)}<p class="sup nah-fuss">${nahStand()}</p></div>`}`; }
const nahStand=()=>KARTE.alleT?`Gespeichert am ${new Date(KARTE.alleT).toLocaleDateString("de-DE")} – geht auch ohne Netz`:"";
/* iPhone: Blatt mit großer Karte (alle Punkte, auch die weiter weg) und der Liste darunter */
const NAHB={map:null,mk:[]};
function nahBlatt(){ if(!NAH.g) return; const L=NAH.L.length?NAH.L:nahListe(NAH.g);
  dialog("In der Nähe",`<div class="nah-b"><div class="nah-map kd-karte bl-kein-zug" id="nahMap"></div><div class="nah-bl">${nahListeHtml(L)}<p class="sup nah-fuss">${nahStand()}</p></div></div>`,"",{blatt:true});
  const d=document.getElementById("dlg"); if(d) d.classList.add("bl-voll");
  karteLib().then(()=>{ const el=document.getElementById("nahMap"); if(!el) return; if(NAHB.map){ try{ NAHB.map.remove(); }catch(e){} NAHB.map=null; }
    const g=NAH.g, c=[g.lon,g.lat], C=kaCfg();
    const m=NAHB.map=new maplibregl.Map({container:el,style:karteStil(kDunkel()?"satellit":"liberty"),center:c,zoom:14.6,minZoom:9,maxZoom:18.5,dragRotate:false,pitchWithRotate:false,touchPitch:false,attributionControl:false,fadeDuration:0});
    m.touchZoomRotate.disableRotation(); karteKnoepfe(m,el); m.on("styledata",()=>{ try{ (m.getStyle().layers||[]).forEach(l=>{ if(/^poi/.test(l.id)) m.setLayoutProperty(l.id,"visibility","none"); }); }catch(e){} });
    NAHB.mk=L.map((x,i)=>{ const p=document.createElement("div"); p.className="kd-poi"; p.dataset.i=i; p.innerHTML=`<i style="--poi:${C.farbe(x.art)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${C.icon(x.art)}"/></svg></i><span>${esc(x.n)}</span>`;
      p.addEventListener("click",e=>{ e.stopPropagation(); nahMarkieren(i,false); }); return new maplibregl.Marker({element:p,anchor:"left",offset:[-13,0]}).setLngLat([x.lon,x.lat]).addTo(m); });
    const pin=document.createElement("div"); pin.className="kd-pin"; if(C.pin) pin.style.setProperty("--pin",C.pin); new maplibregl.Marker({element:pin,anchor:"bottom"}).setLngLat(c).addTo(m);
    /* alles Nahe im Blick; die weit entfernten erst beim Antippen */
    const N=L.filter(x=>!x.weit&&x.d<=700); if(N.length){ const b=new maplibregl.LngLatBounds(c,c); N.forEach(x=>b.extend([x.lon,x.lat])); m.fitBounds(b,{padding:{top:50,bottom:40,left:40,right:70},maxZoom:16.2,duration:0}); if(m.getZoom()<14.6) m.jumpTo({center:c,zoom:14.6}); }
    new MutationObserver((_,o)=>{ if(!document.getElementById("nahMap")){ o.disconnect(); try{ m.remove(); }catch(e){} if(NAHB.map===m) NAHB.map=null; } }).observe(document.body,{childList:true,subtree:true});
  }).catch(()=>{ const el=document.getElementById("nahMap"); if(el) el.innerHTML=`<span class="kd-lade">${icon("ort")}<span>Karte gerade nicht erreichbar</span></span>`; }); }
function nahMarkieren(i,fliegen){ const x=NAH.L[i]; if(!x) return;
  document.querySelectorAll(".kd-poi.zeig").forEach(p=>p.classList.remove("zeig")); document.querySelectorAll(".nah-z.an").forEach(z=>z.classList.remove("an"));
  const mk=NAHB.mk[i]; if(mk){ mk.getElement().classList.add("zeig"); if(fliegen&&NAHB.map){ const g=NAH.g, b=new maplibregl.LngLatBounds([g.lon,g.lat],[g.lon,g.lat]); b.extend([x.lon,x.lat]); NAHB.map.fitBounds(b,{padding:{top:50,bottom:40,left:40,right:130},maxZoom:16.5,duration:600}); } }
  const z=document.querySelector(`#dlg .nah-z[data-i="${i}"]`); if(z){ z.classList.add("an"); if(!fliegen) z.scrollIntoView({block:"nearest",behavior:"smooth"}); } }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="nahAuf"],[data-act="nahZeig"]'); if(!b||e.target.closest(".nah-route")) return; e.stopPropagation(); e.preventDefault();
  if(b.dataset.act==="nahAuf"){ if(kdBlattIOS()){ nahBlatt(); return; } const el=document.getElementById("kdNah"); if(!el) return; const an=!el.classList.contains("offen"); el.classList.toggle("offen",an); nahZeichnen(); return; }
  const i=+b.dataset.i, x=NAH.L[i]; if(!x) return;
  if(b.closest("#dlg")){ nahMarkieren(i,true); document.getElementById("nahMap")?.scrollIntoView({block:"nearest",behavior:"smooth"}); return; }
  /* aufgeklappt unter der Karte: auf der kleinen Karte zeigen (nur Nahes – Weites liegt außerhalb der Karte, dann gleich die Route) */
  if(x.weit||!KARTE.map){ window.open(nahRoute(x),"_blank","noopener"); return; }
  const p=(KARTE.poi||[]).find(m=>{ const ll=m.getLngLat(); return Math.abs(ll.lat-x.lat)<1e-6&&Math.abs(ll.lng-x.lon)<1e-6; });
  document.querySelectorAll(".kd-poi.zeig").forEach(q=>q.classList.remove("zeig")); if(p) p.getElement().classList.add("zeig");
  KARTE.map.easeTo({center:[x.lon,x.lat],duration:500}); document.getElementById("kdKarte")?.scrollIntoView({block:"nearest",behavior:"smooth"}); },true);

/* ===== Karte offline (Max 18.12.2026): Kartenbilder rund um den Kunden vorladen ===== 
   Die App legt die Kacheln (Straßenkarte und Luftbild, Zoom 14–17) im Zwischenspeicher „irrgang-karte“ ab; der Service Worker liefert sie von dort,
   auch ohne Netz. Je Ort einmal in 60 Tagen, nur mit Netz, still im Hintergrund. Umkreis: Einstellungen › Karte beim Kunden. */
const KOFF_CACHE="irrgang-karte";
const koTile=(lat,lon,z)=>{ const n=2**z, x=Math.floor((lon+180)/360*n), r=lat*Math.PI/180, y=Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n); return [x,y]; };
async function koVorlagen(){ if(KARTE.koT) return KARTE.koT; const T=["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"];
  try{ const st=await (await fetch("https://tiles.openfreemap.org/styles/liberty")).json(); for(const s of Object.values(st.sources||{})){ if(s.type!=="vector") continue;
      if(s.tiles) T.push(...s.tiles); else if(s.url){ const tj=await (await fetch(s.url)).json(); if(tj.tiles) T.push(...tj.tiles); } } }catch(e){}
  return KARTE.koT=T; }
async function karteOffline(g){ try{ const C=kaCfg(); if(!C.off||!navigator.onLine||!window.caches||!g) return;
  if(KARTE.koLauf) return; KARTE.koLauf=1; const T=await koVorlagen();
  /* Kartenstand gehört zum Schlüssel: erscheint eine neue Kartenfassung, wird neu geladen */
  const key=g.lat.toFixed(3)+","+g.lon.toFixed(3)+"|"+C.offR+"|"+((T[1]||"").split("/")[4]||""); META.kOff=META.kOff||{}; if(META.kOff[key]&&Date.now()-META.kOff[key].t<60*864e5) return;
  const dy=C.offR/111000, dx=C.offR/(111000*Math.cos(g.lat*Math.PI/180)), U=[];
  for(let z=14;z<=17;z++){ const [x0,y0]=koTile(g.lat+dy,g.lon-dx,z), [x1,y1]=koTile(g.lat-dy,g.lon+dx,z);
    for(let x=x0;x<=x1;x++) for(let y=y0;y<=y1;y++) T.forEach(t=>U.push(t.replace("{z}",z).replace("{x}",x).replace("{y}",y))); }
  const c=await caches.open(KOFF_CACHE); let i=0, n=0, bytes=0;
  const lauf=async()=>{ while(i<U.length){ const u=U[i++]; try{ if(await c.match(u)){ n++; continue; } const r=await fetch(u,{mode:"cors"}); if(r.ok){ const b=await r.clone().arrayBuffer(); bytes+=b.byteLength; await c.put(u,r); n++; } }catch(e){} } };
  await Promise.all([lauf(),lauf(),lauf(),lauf()]);
  META.kOff[key]={t:Date.now(),n,b:bytes}; const ks=Object.keys(META.kOff); if(ks.length>150) delete META.kOff[ks[0]]; metaSave();
  }catch(e){ console.warn("Karte offline:",e); } finally{ KARTE.koLauf=0; } }
async function karteOfflineGroesse(){ try{ const c=await caches.open(KOFF_CACHE), K=await c.keys(); return {n:K.length,orte:Object.keys(META.kOff||{}).length,mb:Object.values(META.kOff||{}).reduce((s,x)=>s+(x.b||0),0)/1048576}; }catch(e){ return {n:0,orte:0,mb:0}; } }

function kaOffInfo(){ const el=document.getElementById("kaOffInfo"); if(!el) return; karteOfflineGroesse().then(s=>{ if(!document.getElementById("kaOffInfo")) return;
  el.textContent=(s.orte?`Auf diesem Gerät gespeichert: ${s.orte} ${s.orte===1?"Ort":"Orte"}, ${s.mb.toFixed(1).replace(".",",")} MB. `:"Auf diesem Gerät noch nichts gespeichert. ")+"Beim Öffnen eines Kunden werden Straßenkarte und Luftbild im Umkreis still im Hintergrund gespeichert. Die Anhaltspunkte selbst sind immer gespeichert."; }); }

/* + / − und eingeklappte Quellenangabe (ⓘ) – gleich auf der kleinen Karte und im Blatt „In der Nähe“ */
function karteKnoepfe(map,el){ map.addControl(new maplibregl.AttributionControl({compact:true}),"bottom-right");
  /* Quellenangabe immer eingeklappt (nur das ⓘ); MapLibre klappt sie beim ersten Laden von selbst auf – das wird sofort zurückgenommen, außer man hat selbst aufs ⓘ getippt */
  const at=el.querySelector(".maplibregl-ctrl-attrib"); let tipp=0;
  if(at){ at.addEventListener("pointerdown",e=>{ if(e.target.closest(".maplibregl-ctrl-attrib-button")) tipp=Date.now(); },true);
    const zu=()=>{ if(at.classList.contains("maplibregl-compact-show")&&Date.now()-tipp>800) at.classList.remove("maplibregl-compact-show"); };
    new MutationObserver(zu).observe(at,{attributes:true,attributeFilter:["class"]}); zu(); }
  map.addControl(new maplibregl.NavigationControl({showCompass:false}),"top-right"); }

/* Kontakt-Zeile in der Kontakte-Liste (PC/iPad) – gemeinsam für alle Apps (Max 18.12.2026: Kontakte 1:1 wie in der Übersicht) */
function kontaktZeile(k){ const T=telefoneVon(k), tel=T[0]&&String(T[0].nr).replace(/[^\d+]/g,""), nT=T.length+kontakteVon(k).reduce((n,x)=>n+telefoneVon(x).length,0);
  const sub=[T[0]&&T[0].nr,String(k.notiz||"").split("\n")[0]].filter(Boolean).join(" · ");
  return `<div class="li kdk-z" role="button" tabindex="0" data-act="nav" data-v="kunde" data-id="${esc(k.id)}"><span class="av">${kdSym(k)}</span><span class="lt"><span class="h">${esc(k.name)}</span>${sub?`<span class="s">${esc(sub)}</span>`:""}</span>
    ${tel?(nT>1?`<button type="button" class="sh-rk kdk-tel" data-act="kdAnruf" data-kind="kunden" data-r="${esc(k.id)}" aria-label="Anrufen">${icon("phone")}</button>`:`<a class="sh-rk kdk-tel" href="tel:${esc(tel)}" aria-label="Anrufen">${icon("phone")}</a>`):icon("chev")}</div>`; }
/* „+ Neu“ in Kontakte: Neuer Kunde oder Neuer Kontakt (alle Apps) */
function kdNeuWahl(b){ const L=[{t:"Neuer Kunde",fn:()=>locDialog("kunden")},{t:"Neuer Kontakt",fn:()=>{ KD_NEU_KONTAKT=true; try{ locDialog("kunden"); }finally{ KD_NEU_KONTAKT=false; } }}];
  if(typeof iosMenu==="function") iosMenu(b.getBoundingClientRect(),L); else locDialog("kunden"); }
