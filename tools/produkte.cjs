/* ===== Produktdatenbank: Stammdaten zusammenführen (1.63.0, Max 01.12.2026) =====
   „Ein Eintrag = ein Bauteil, systemübergreifend.“ Liest die bisherigen Kataloge als Eingabe und schreibt EINE Datei:
     produkte/daten.json  – alle Bauteile, von jeder App gelesen (E-Check bekommt sie eingebaut, die anderen holen sie bei Bedarf)
   Eingaben (nur noch hier, nicht mehr in den Apps):
     src/katalog/index.json        Verteiler-Gerätekatalog: Bilder und Maße (bleibt als Bildarchiv GK_INDEX in E-Check)
     src/knx-katalog-daten.js      KNX: Busstrom, Kanäle, TE, Quellen
     src/daten/material-firma.js   Firmen-Materialliste mit Sonepar-/EFG-/Gäfgen-Nummern (+ Zusatz-Automaten aus material-daten.js)
     src/daten/netzwerk.js         Netzwerk-Katalog (Rackgeräte mit Zeichnungsangaben)
     src/wallbox-daten.js          Wallboxen
   Zusammengeführt über Hersteller + Artikelnummer. Firmen-Änderungen kommen zur Laufzeit dazu (einstellungen „pd-…“).
   Aufruf: node tools/produkte.cjs (macht tools/build.py automatisch) */
const fs=require("fs"), path=require("path"), vm=require("vm");
const root=path.resolve(__dirname,".."), lies=p=>fs.readFileSync(path.join(root,p),"utf8");
const lauf=(code,ausdruck,extra)=>vm.runInNewContext(code+"\n;("+ausdruck+")",Object.assign({console},extra||{}));
/* ---- Quellen ---- */
const KXK=lauf(lies("src/knx-katalog-daten.js"),"KXK_STAMM");
const matCode=lies("src/material-daten.js")+"\n"+lies("src/daten/material-firma.js");
const MAT=lauf(matCode,"matFirmaRoh().concat(MAT_KAT_EXTRA).map((m,i)=>({...m,ord:i,tech:matTech(m)||null,bild:matBild(m)||''}))",{esc:s=>s});
const NET=lauf(lies("src/daten/netzwerk.js"),"EC_RKKAT");
const WB=lauf(lies("src/wallbox-daten.js"),"KAT_SEED");
const GK=JSON.parse(lies("src/katalog/index.json")).assets;
/* ---- Hilfen ---- */
const PD_H={"schneider electric":"Schneider","schneider":"Schneider","merlin gerin":"Schneider","busch-jaeger":"Busch-Jaeger","abb":"ABB","jung":"Jung","weidmuller":"Weidmüller","weidmüller":"Weidmüller","obo bettermann":"OBO","te connectivity":"TE Connectivity","pollmann elektrotechnik":"Pollmann"};
const hName=h=>{ const t=String(h||"").trim(); return PD_H[t.toLowerCase()]||t; };
const keyH=h=>hName(h).toLowerCase().replace(/[^a-z0-9äöü]/g,""), keyNr=n=>String(n||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
/* Materialkategorien wie in der Baustellen-App (material.js) */
const MAT_KAT=Object.fromEntries([["leitung","Leitungen & Kabel"],["schutz","Schutzgeräte"],["verteiler","Verteiler & Zubehör"],["klemmen","Klemmen & Verbindung"],["dosen","Dosen"],  ["schalter","Schalter & Steckdosen"],["kommu","Daten, SAT & Telefon"],["rohr","Rohr & Kanal"],["befest","Befestigung & Kleinmaterial"],["erdung","Erdung & Potentialausgleich"],["licht","Leuchten & Melder"],  ["pausch","Geräte & Pauschalen"],["sonst","Sonstiges"]]);
const UML=[["Energiezaehler","Energiezähler"],["geraete","geräte"],["Schuetze","Schütze"],["Ueberspannung","Überspannung"],["Geraete","Geräte"],["Gebaeude","Gebäude"],["Binaereingaenge","Binäreingänge"],["Stromstoss","Stromstoß"],["Zaehler","Zähler"],["Zubehoer","Zubehör"],["Distanzstuecke","Distanzstücke"],["Fuer","Für"],["fuer","für"],["Saeule","Säule"],["Stoer","Stör"],["Waerme","Wärme"],["Schliesser","Schließer"],["Oeffner","Öffner"],["Groesse","Größe"],["Aussen","Außen"]];
const de=t=>UML.reduce((s,[x,y])=>s.split(x).join(y),String(t||""));
const EC_RK={patch:"Patchfeld",switch:"Switch",kabel:"Kabelführung",boden:"Auf Fachboden",router:"Router / Firewall",usv:"USV",pdu:"Steckdosenleiste",luefter:"Lüftereinschub",blind:"Blindblende",nas:"NAS / Rekorder",sonst:"Sonstiges",modem:"Modem"};
const kxkMa=e=>{ const b=e&&e.bus; if(!b) return null; if(b.ma!=null&&b.ma!=="") return +b.ma; if(b.w!=null) return Math.round(b.w/30*1000*10)/10; return null; };
const gkFakten=a=>{ const p=a.params||{}; return [p.curve&&p.amperage?`${p.curve}${p.amperage}`:p.amperage&&`${p.amperage} A`,p.poles&&`${p.poles}-polig`,p.residualCurrent&&`${p.residualCurrent} mA`,p.RCDtype&&`Typ ${p.RCDtype}`].filter(Boolean).join(" "); };   /* bleibt so: steckt in den Bauteil-Kennungen */
/* Anzeige: „1-polig“ statt „1P-polig“, „1P+N“ bleibt */
/* Teile, die schon im Modellnamen stehen („FI/LS B16 30 mA“), nicht noch einmal anhängen */
const gkFaktenSchoen=a=>{ const p=a.params||{}, pol=p.poles?(/^\d+P$/.test(p.poles)?p.poles.replace("P","")+"-polig":p.poles):"", mk=String(a.model||"").toLowerCase().replace(/\s+/g,"");
  return [p.curve&&p.amperage?`${p.curve}${p.amperage}`:p.amperage&&`${p.amperage} A`,pol,p.residualCurrent&&`${p.residualCurrent} mA`,p.RCDtype&&`Typ ${p.RCDtype}`].filter(Boolean).filter(t=>!mk.includes(t.toLowerCase().replace(/\s+/g,""))).join(" "); };
const te=w=>w?Math.round(w/18*2)/2:null;
/* ---- Zusammenführen ---- */
const M=new Map(), byKey=new Map();
const neu=(id,o)=>{ const p=Object.assign({id,h:"",nr:"",name:"",kat:"",ber:new Set()},o); M.set(id,p); if(p.h&&p.nr) byKey.set(keyH(p.h)+":"+keyNr(p.nr),p); return p; };
const finde=(h,nr)=>h&&nr?byKey.get(keyH(h)+":"+keyNr(nr))||null:null;
/* 1. KNX */
KXK.forEach(e=>{ const p=neu(e.id,{h:hName(e.h),nr:e.nr,name:e.name||e.nr,kat:e.kat,te:e.te||null,kan:e.kan||null,ma:kxkMa(e),art:e.art,knx:e});
  p.ber.add("knx"); if(e.art==="reg") p.ber.add("verteiler"); });
/* 2. Gerätekatalog: Artikelnummer (oder Modell mit Ziffern) = Bauteil; Baureihen-Bilder ohne Nummer sind nur Bildvorlagen */
const serie=new Map();
GK.forEach(a=>{ if(/^Intern/.test(a.category||"")||a.isExampleAssembly) return; const h=hName(a.manufacturer), w=a.dimension&&a.dimension.width;
  const k=keyH(h)+":"+keyNr(a.series||a.model)+":"+Math.round(w||0); if(!serie.has(k)) serie.set(k,a);
  const nr=a.article||"", f=gkFakten(a);
  /* gleiche Artikelnummer = dasselbe Bauteil; ohne Artikelnummer nur dann zusammen, wenn das Modell ein KNX-Gerät mit genau dieser Nummer ist */
  const da=finde(h,nr)||(!nr&&/\d/.test(a.model||"")?(x=>x&&x.knx?x:null)(finde(h,a.model)):null);
  if(da){ if(!da.gk){ da.gk=a.id; da.gkDatei=a.file; } da.ber.add("verteiler"); if(!da.te&&w) da.te=te(w); return; }
  const kat=de(String(a.category||"").split(" - ").pop()), knx=/^KNX/i.test(a.category||"");
  const id=nr?`${h}:${nr}`:`${h}:${a.model}${f?" "+f:""} (${Math.round(w||0)} mm)`;
  const p=neu(id.replace(/\s+/g," "),{h,nr:"",name:[a.model,gkFaktenSchoen(a)].filter(Boolean).join(" "),kat,te:te(w),art:"reg",gk:a.id,gkDatei:a.file}); if(nr){ p.nr=nr; byKey.set(keyH(h)+":"+keyNr(nr),p); }
  p.ber.add("verteiler"); if(knx) p.ber.add("knx"); if(!nr) p.ohneNr=true; });
/* KNX-Geräte ohne eigenes Bild: Bild der Baureihe mit passender Breite; die Baureihen-Vorlage taucht dann nicht als eigenes Bauteil auf */
M.forEach(p=>{ if(!p.knx||p.gk||p.art!=="reg"||!p.te) return; const s=String(p.nr).split(/[-.]/)[0], a=serie.get(keyH(p.h)+":"+keyNr(s)+":"+Math.round(p.te*18));
  if(a){ p.gk=a.id; p.gkDatei=a.file; p.gkSerie=true; M.forEach(q=>{ if(q.ohneNr&&q.gk===a.id&&!q.knx) q.weg=true; }); } });
/* 3. Material */
MAT.forEach(m=>{ const nrn=[m.sonepar&&{bei:"Sonepar",nr:m.sonepar},...(m.weitere||[]).filter(w=>w&&w.nr&&w.bei!=="Kürzel")].filter(Boolean);
  let p=finde(m.hersteller,m.herstellerNr);
  if(!p) p=neu("mat:"+m.id.replace(/^mat-/,""),{h:hName(m.hersteller),nr:m.herstellerNr||"",name:m.name,kat:de(m.gruppe)||MAT_KAT[m.kategorie]||m.kategorie||"Material",te:m.tech&&m.tech.te||null,art:m.tech?"reg":""});
  if(!p.mat) p.mat=m; p.ber.add("material"); if(m.tech) p.ber.add("verteiler"); if(m.firma) p.firma=true;
  p.nrn=p.nrn||[]; nrn.forEach(n=>{ if(!p.nrn.some(x=>x.bei===n.bei)) p.nrn.push(n); }); if(m.einheit&&m.einheit!=="Stück") p.einheit=m.einheit; if(!p.bild&&m.bild) p.bild=m.bild; });
/* Material mit Gerätedaten (LS, FI …) ohne eigenes Katalogbild: Bild der Baureihe aus dem Gerätekatalog (Serie aus der Artikelnummer,
   z. B. „MBS 110“ → MBS, Breite aus den TE). Passen Nennstrom/Charakteristik nicht genau zum Bild, gilt es als „Abbildung ähnlich“ (Max 02.12.2026) */
const serieVon=nr=>(String(nr||"").replace(/\s+/g,"").match(/^([A-Za-z]+\d?[A-Za-z]*?)(?=\d{3}[A-Z]?$)/)||[])[1]||"";
/* Schneider-Nummern ohne Serienkürzel: Nummernkreis → Baureihe im Gerätekatalog */
const NR_SERIE={A9F03:"iC60N",A9F04:"iC60N",A9Z21:"iID",A9D56:"iDPN Vigi"};
const gkModell=new Map(); GK.forEach(a=>{ if(a.isExampleAssembly) return; const k=keyH(hName(a.manufacturer))+":"+keyNr(a.model); if(!gkModell.has(k)) gkModell.set(k,a); });
M.forEach(p=>{ if(p.gk||!p.mat||!p.mat.tech||!p.nr||!p.te) return;
  const genau=gkModell.get(keyH(p.h)+":"+keyNr(p.nr)); if(genau){ p.gk=genau.id; p.gkDatei=genau.file; return; }
  const s=NR_SERIE[String(p.nr).replace(/\s+/g,"").slice(0,5)]||serieVon(p.nr); if(!s) return;
  const a=[17.5,18].map(b=>serie.get(keyH(p.h)+":"+keyNr(s)+":"+Math.round(p.te*b))).find(Boolean); if(!a) return;
  p.gk=a.id; p.gkDatei=a.file; p.serie=a.series||s.toUpperCase(); const q=a.params||{}, t=p.mat.tech;
  if(!(String(q.amperage)===String(t.in)&&(!q.curve||q.curve===t.char))) p.bildAehnlich=true; });
/* 4. Netzwerk */
NET.forEach(K=>{ const p=finde(K.hersteller,K.artnr)||neu("net:"+K.id,{h:hName(K.hersteller),nr:K.artnr||"",name:K.modell,kat:EC_RK[K.typ]||K.typ});
  p.net=K; p.he=K.he; if(K.ports) p.ports=K.ports; if(K.poe) p.poe=true; p.ber.add("netzwerk"); if(!p.bild&&K.bildUrl) p.bild=K.bildUrl; });
/* 5. Wallboxen */
const F=["hersteller","modell","version","art","leistung","phasen","lps","dc6","anschluss","artnr","quelle","notiz","bildUrl"];
WB.forEach(z=>{ const o={}; F.forEach((k,i)=>o[k]=z[i]); const nr=String(o.artnr||"").split(/[ ,(]/)[0];
  const p=finde(o.hersteller,nr)||neu("wb:"+keyNr(o.hersteller+o.modell+o.version),{h:hName(o.hersteller),nr,name:`${o.modell}${o.version?" · "+o.version:""}`,kat:o.art||"Wallbox"});
  p.wb=o; if(o.leistung) p.kw=o.leistung; if(o.phasen) p.phasen=o.phasen; p.ber.add("wallbox"); if(!p.bild&&o.bildUrl) p.bild=o.bildUrl; });
/* ---- Ordnung für die Katalog-Seite (1.65.0) ----
   Gleiche Kategorien unter einem Namen; Obergruppe je Bereich (gr): Verteiler nach Katalog-Hauptgruppe (KNX extra),
   KNX nach Aufgabe (Aktoren, Sensoren, Bedienen, System), Material nach Materialart der Baustellen-App. */
const KAT_NORM={"Schaltaktor":"Schaltaktoren","Dimmaktor":"Dimmaktoren","Jalousieaktor":"Jalousieaktoren","Jalousie und Rollladenaktoren":"Jalousieaktoren","Heizungsaktor":"Heizungsaktoren",
  "Binäreingang":"Binäreingänge","DALI Gateways":"DALI-Gateways","DALI-Gateway":"DALI-Gateways","Spannungsversorgung":"Spannungsversorgungen","Schnittstelle":"Schnittstellen","Sensor":"Sensoren","Display":"Displays","Analogmodul":"Analogmodule"};
const KNX_GR={Aktoren:["Schaltaktoren","Dimmaktoren","Jalousieaktoren","Heizungsaktoren","Analogmodule"],"Sensoren und Melder":["Präsenzmelder","Bewegungsmelder","Sensoren","Wetterstation","Binäreingänge"],
  "Bedienen und Anzeigen":["Taster","Tasterschnittstelle","Raumtemperaturregler","Displays","Anzeige","Visualisierung"],"System und Schnittstellen":["Spannungsversorgungen","Koppler","Schnittstellen","Schnittstellen und Logik","Logik","DALI-Gateways","Energiezähler","Zubehör"]};
const knxGr=k=>Object.keys(KNX_GR).find(g=>KNX_GR[g].includes(k))||"Weitere KNX-Geräte";
const GK_ID=new Map(GK.map(a=>[a.id,a])), GK_TOP={Gebaeudeautomation:"Gebäudeautomation",Zubehoer:"Zubehör","Sonstige Geraete":"Weitere Geräte"};
M.forEach(p=>{ if(KAT_NORM[p.kat]) p.kat=KAT_NORM[p.kat]; const gr={};
  if(p.ber.has("verteiler")){ const a=p.gk&&GK_ID.get(p.gk), top=a?String(a.category||"").split(" - ")[0]:""; gr.v=p.knx||/^KNX/.test(top)?"KNX":GK_TOP[top]||top||{"Schutzgeräte":"Schutz","Verteiler & Zubehör":"Zubehör"}[p.mat&&MAT_KAT[p.mat.kategorie]]||"Weitere Geräte"; }
  if(p.ber.has("knx")) gr.k=knxGr(p.kat);
  if(p.ber.has("material")&&p.mat) gr.m=MAT_KAT[p.mat.kategorie]||"Sonstiges";
  if(Object.keys(gr).length) p.gr=gr; });
/* ---- Eigenschaften für die Filter im Katalog (1.69.0): aus den Katalogangaben, deutsch benannt ---- */
const FARBE={Gray:"Grau",Blue:"Blau",PE:"Grün-Gelb",Beige:"Beige",Orange:"Orange",Red:"Rot",Black:"Schwarz",Yellow:"Gelb",Green:"Grün",White:"Weiß",Brown:"Braun",Violet:"Violett"};
M.forEach(p=>{ const a=p.gk&&GK_ID.get(p.gk); const e={};
  if(a&&p.bildAehnlich&&a.series) p.serie=a.series;
  if(a&&!p.bildAehnlich){ const q=a.params||{}; if(a.series&&!p.gkSerie) p.serie=a.series;
    if(q.curve) e.char=q.curve; if(q.amperage) e.in=+q.amperage||q.amperage; if(q.poles) e.pol=q.poles; if(q.icn) e.icn=+q.icn/1000;
    if(q.residualCurrent) e.idn=q.residualCurrent; if(q.RCDtype) e.fityp=q.RCDtype; if(q.SPDclass) e.spd=q.SPDclass; if(q.contactsType) e.kontakte=q.contactsType;
    if(q.crossSection) e.quer=+q.crossSection||q.crossSection; if(q.terminalColor) e.farbe=FARBE[q.terminalColor]||q.terminalColor; if(q.connection) e.messung=q.connection;
    if(q.protocol&&q.protocol!=="Keine") e.protokoll=q.protocol; if(q.mid===true) e.mid="MID"; }
  /* Materialliste mit Gerätedaten (z. B. „LS Hager 16 A/B 1-polig“) – vor dem Bild der Baureihe, das nur ähnlich sein kann */
  const t=p.mat&&p.mat.tech; if(t&&(p.bildAehnlich||!a)){ if(t.char) e.char=t.char; if(t.in) e.in=+t.in; if(t.pole) e.pol=/\+N/.test(t.pole)?String(t.pole).replace(/^(\d)\+N$/,"$1P+N"):t.pole+"P"; if(t.idn) e.idn=String(t.idn); if(t.typ) e.fityp=t.typ; }
  /* ohne Katalogangaben: aus der Bezeichnung (z. B. „B16 1-polig“, „16 A/B 1-polig“, „30 mA Typ A“) */
  const n=p.name||""; let m;
  if(!e.char&&(m=n.match(/\b(\d{1,3})\s?A\s?\/\s?([BCDK])\b/))){ e.char=m[2]; if(!e.in) e.in=+m[1]; }
  if(!e.char&&!e.spd&&!e.quer&&(m=n.match(/\b([BCDK])\s?([1-9]\d{0,2})\b(?!\s?-?pol)/))){ e.char=m[1]; if(!e.in) e.in=+m[2]; }
  if(!e.pol&&(m=n.match(/\b(\d)\s?-?pol/i))) e.pol=m[1]+"P";
  if(!e.idn&&(m=n.match(/\b(10|30|100|300|500)\s?mA\b/))) e.idn=m[1];
  if(Object.keys(e).length) p.eig=e; });
/* ---- Ausgabe ---- */
const L=[...M.values()].filter(p=>!p.weg).map(p=>{ const o={...p,ber:[...p.ber]}; delete o.weg; Object.keys(o).forEach(k=>{ if(o[k]==null||o[k]===""||(Array.isArray(o[k])&&!o[k].length)) delete o[k]; }); return o; });
L.sort((a,b)=>(!a.h)-(!b.h)||(a.h||"").localeCompare(b.h||"","de")||String(a.name).localeCompare(String(b.name),"de",{numeric:true}));
const ids=new Set(); L.forEach(p=>{ let id=p.id, n=2; while(ids.has(id)) id=p.id+"~"+(n++); p.id=id; ids.add(id); });
const zahl=b=>L.filter(p=>p.ber.includes(b)).length;
/* Stand = Prüfsumme des Inhalts: ändert sich nur, wenn sich Bauteile ändern (Cache, EVSE-Abgleich) */
const stand=require("crypto").createHash("sha1").update(JSON.stringify(L)).digest("hex").slice(0,10);
const out={stand,n:L.length,bereiche:{verteiler:zahl("verteiler"),knx:zahl("knx"),wallbox:zahl("wallbox"),netzwerk:zahl("netzwerk"),material:zahl("material")},produkte:L};
fs.mkdirSync(path.join(root,"produkte"),{recursive:true});
fs.writeFileSync(path.join(root,"produkte","daten.json"),JSON.stringify(out));
console.log(`produkte/daten.json: ${L.length} Bauteile`,JSON.stringify(out.bereiche),`${Math.round(fs.statSync(path.join(root,"produkte","daten.json")).size/1024)} KB`);
