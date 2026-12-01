/* Materialdaten, die mehrere Apps brauchen: Firmen-Materialliste, Herstellerfotos und technische Daten.
   Baustelle (Materialliste) und Gebäudetechnik (Verteiler bestücken) bauen beide darauf auf. */
const matSlug=t=>"mat-"+String(t).toLowerCase().replace(/×/g,"x").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/²/g,"2").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const matNorm=t=>String(t||"").trim().toLowerCase().replace(/\s+/g," ").replace(/x(?=\d)/g,"×");
/* Herstellerfotos und technische Daten je Hersteller-Artikelnummer. Die Fotos holt der Bilder-Bot auf unseren Server (tools/bilder.py).
   tech: art ls|rcd|rcbo, char B/C, in (A), pole, te (Teilungseinheiten), typ (RCD-Typ), idn (mA) – daraus rechnet später der Verteiler. */
const matHnr=n=>String(n||"").replace(/\s+/g,"").toUpperCase();
const MAT_INFO={
  /* SLS für die Sammelschiene im Zählerplatz (NAR) und Überspannungsschutz Typ 1+2 – Auswahl im Zählerschrank */
  HTS335E:{bild:"https://assets.hager.com/step-content/P/HA_16230307/11/std.lang.all/HTS335E.webp",tech:{art:"sls",char:"E",in:35,pole:3}},
  HTS340E:{bild:"https://assets.hager.com/step-content/P/HA_16230309/11/std.lang.all/HTS340E.webp",tech:{art:"sls",char:"E",in:40,pole:3}},
  HTS350E:{bild:"https://www.zaehlerschrank24.de/pub/media/catalog/product/cache/e5e5f169cf45d7fe32369499586660c4/h/a/hager-hts350e-sls-schalter-50a-mit-adapter_2nd.jpg",tech:{art:"sls",char:"E",in:50,pole:3}},
  HTS363E:{bild:"https://assets.hager.com/step-content/P/HA_16230325/11/std.lang.all/HTS363E.webp",tech:{art:"sls",char:"E",in:63,pole:3}},
  "2CDS781001R4352":{bild:"https://www.zaehlerschrank24.de/pub/media/catalog/product/cache/e5e5f169cf45d7fe32369499586660c4/a/b/abb-sls-schalter-3x1-polig-35a-s751-3-e35-2cds781001r4352_1_3nd.jpg",tech:{art:"sls",char:"E",in:35,pole:3}},
  SPA700Z:{bild:"https://assets.hager.com/step-content/P/HA_107204/11/std.lang.all/SPA700Z.webp",tech:{art:"uess"}},
  SPA701Z:{bild:"https://assets.hager.com/step-content/P/HA_107203/11/std.lang.all/SPA701Z.webp",tech:{art:"uess"}},
  "2CTB815799R2800":{bild:"https://www.zaehlerschrank24.de/pub/media/catalog/product/cache/e5e5f169cf45d7fe32369499586660c4/a/b/abb-ueberspannungsableiter-ovr-zp-3n-75-255-6a-sicherung-vorn.jpg",tech:{art:"uess"}},
  "2CTB815799R1100":{bild:"https://www.zaehlerschrank24.de/pub/media/catalog/product/cache/e5e5f169cf45d7fe32369499586660c4/a/b/abb-_berspannungsableiter-ovr-zp-t1-t2-3n-7.5-255-2ctb815799r1100_1_1.jpg",tech:{art:"uess"}},
  "5096961":{bild:"../bilder/zs/uss-obo-mcf30-nar-tt.png",tech:{art:"uess"}},
  "1168940":{bild:"../bilder/zs/uss-phoenix-flt-sec-zp2.png",tech:{art:"uess"}},
  "7P.04.8.255.Z007":{bild:"../bilder/zs/uss-finder-7p04.png",tech:{art:"uess"}},
  "7P.94.8.255.Z007C08":{bild:"../bilder/zs/uss-finder-7p94-v2.png",tech:{art:"uess"}},   /* Foto aus dem Finder-Katalog S7P (Seite 10) */
  /* RJ45-Patchleitung für WAN, liegt Hager-Zählerschränken bei (Max 18.11.2026) – Bild wie bei Hager üblich aus dem Hager-Katalog */
  /* Hauptschalter je Zähler (Max 18.11.2026) */
  SH363S:{bild:"https://assets.hager.com/step-content/P/HA_93618334/11/std.lang.all/SH363S.webp",tech:{art:"hs"}},
  SH463N:{bild:"https://assets.hager.com/step-content/P/HA_93759111/11/std.lang.all/SH463N.webp",tech:{art:"hs"}},
  /* Hauptleitungsabzweigklemme Pollmann (Max 18.11.2026): eingebaut wird immer ein Satz aus 5 Steinen – L1 braun, L2 schwarz, L3 grau, N blau, PE grün.
     Satzbild selbst zusammengesetzt aus den Produktfotos von zaehlerschrank24.de (Freigabe für die interne App; braun/schwarz/grau aus dem blauen Stein umgefärbt).
     Für 35-1/2 noch kein passendes Foto. */
  "HLAK35-1/4":{bild:"../bilder/zs/hlak-35-1-4-satz.png",tech:{art:"zubehoer"}},
  L73M:{bild:"https://assets.hager.com/step-content/P/HA_81838078/11/std.lang.all/L73M.webp",tech:{art:"hs"}},   /* Lasttrennschalter D02 als Hauptschalter (Max 25.11.2026) */
  ZZ45WAN150:{bild:"https://assets.hager.com/step-content/P/HA_16347736/11/std.lang.all/ZZ45WAN040.webp",tech:{art:"zubehoer"}},
  A9L16482:{bild:"https://eshop-ae.se.com/media/catalog/product/cache/1e79a9177ab77655b8cab8582c25a9a3/a/9/a9l16482_2.jpg",tech:{art:"uess"}},
  MBS110:{bild:"https://assets.hager.com/step-content/P/HA_16255176/11/std.lang.all/MBS110.webp",tech:{art:"ls",char:"B",in:10,pole:1,te:1}},
  MBS116:{bild:"https://assets.hager.com/step-content/P/HA_16255195/11/std.lang.all/MBS116.webp",tech:{art:"ls",char:"B",in:16,pole:1,te:1}},
  MBS120:{bild:"https://assets.hager.com/step-content/P/HA_16255196/11/std.lang.all/MBS120.webp",tech:{art:"ls",char:"B",in:20,pole:1,te:1}},
  MBS125:{bild:"https://assets.hager.com/step-content/P/HA_16255197/11/std.lang.all/MBS125.webp",tech:{art:"ls",char:"B",in:25,pole:1,te:1}},
  MBS132:{bild:"https://assets.hager.com/step-content/P/HA_16255198/11/std.lang.all/MBS132.webp",tech:{art:"ls",char:"B",in:32,pole:1,te:1}},
  MCS116:{bild:"https://assets.hager.com/step-content/P/HA_16256279/11/std.lang.all/MCS116.webp",tech:{art:"ls",char:"C",in:16,pole:1,te:1}},
  MBS316:{bild:"https://assets.hager.com/step-content/P/HA_16255234/11/std.lang.all/MBS316.webp",tech:{art:"ls",char:"B",in:16,pole:3,te:3}},
  MCS316:{bild:"https://assets.hager.com/step-content/P/HA_16256337/11/std.lang.all/MCS316.webp",tech:{art:"ls",char:"C",in:16,pole:3,te:3}},
  CDS440D:{bild:"https://assets.hager.com/step-content/P/HA_16197936/11/std.lang.all/CDS440D.webp",tech:{art:"rcd",in:40,idn:30,typ:"A",pole:4,te:4}},
  CDS463D:{bild:"https://assets.hager.com/step-content/P/HA_16197955/11/std.lang.all/CDS463D.webp",tech:{art:"rcd",in:63,idn:30,typ:"A",pole:4,te:4}},
  ADS916D:{bild:"https://assets.hager.com/step-content/P/HA_16371443/11/std.lang.all/ADS916D.webp",tech:{art:"rcbo",char:"B",in:16,idn:30,typ:"A",pole:"1+N",te:2}},
  A9F03116:{bild:"https://www.elektrikshop.de/images/product_images/original_images/2736_0.jpg",tech:{art:"ls",char:"B",in:16,pole:1,te:1}},
  A9F04116:{bild:"https://www.elektrikshop.de/images/product_images/original_images/2748_0.jpg",tech:{art:"ls",char:"C",in:16,pole:1,te:1}},
  A9F03132:{bild:"https://www.elektrikshop.de/images/product_images/original_images/2739_0.jpg",tech:{art:"ls",char:"B",in:32,pole:1,te:1}},
  A9F03316:{bild:"https://www.elektrikshop.de/images/product_images/original_images/2742_0.jpg",tech:{art:"ls",char:"B",in:16,pole:3,te:3}},
  A9F04316:{bild:"https://www.elektrikshop.de/images/product_images/original_images/2754_0.jpg",tech:{art:"ls",char:"C",in:16,pole:3,te:3}},
  A9F03332:{bild:"https://www.elektrikshop.de/images/product_images/original_images/2745_0.jpg",tech:{art:"ls",char:"B",in:32,pole:3,te:3}},
  A9Z21440:{bild:"https://www.elektrikshop.de/images/product_images/original_images/2763_0.jpg",tech:{art:"rcd",in:40,idn:30,typ:"A",pole:4,te:4}},
  A9Z21463:{bild:"https://www.elektrikshop.de/images/product_images/original_images/2764_0.jpg",tech:{art:"rcd",in:63,idn:30,typ:"A",pole:4,te:4}},
  A9D56616:{bild:"https://www.elektrikshop.de/images/product_images/original_images/2770_0.jpg",tech:{art:"rcbo",char:"B",in:16,idn:30,typ:"A",pole:"1+N",te:2}}};
/* Hager-Sondergeräte für die Hutschiene – [Artikelnummer, Bezeichnung, TE, Kennbuchstabe]. Bilder: bilder/vt/hager/<nr>.webp (184 × 800 px je TE).
   Bezeichnungen aus den Ordnernamen von Max – Daten (Nennstrom, Kontakte) noch prüfen. */
const MAT_GE=[["EPS410B","Stromstoßschalter QuickConnect",1,"K"],["EPN510","Stromstoßschalter",1,"K"],["ERC218","Installationsrelais",1,"K"],
  ["SBN116","Ausschalter 1-polig 16 A",1,"Q"],["SBN240","Ausschalter 2-polig 40 A",2,"Q"],["SBN440","Ausschalter 4-polig 40 A",4,"Q"],
  ["HIM402","Lastumschalter mit Drehgriff",8,"Q"],["HIM404","Lastumschalter mit Drehgriff",8,"Q"],["HIM406","Lastumschalter mit Drehgriff",8,"Q"],
  ["ESC225","Installationsschütz 25 A",1,"Q"],["ESC425","Installationsschütz 25 A 4-polig",2,"Q"],["ESC440","Installationsschütz 40 A 4-polig",3,"Q"],
  ["EMN001","Treppenlichtzeitschalter",1,"K"],["EZM100","Zeitrelais",1,"K"],["EVN004","Universaldimmer",2,"K"],["ST303","Klingeltransformator",2,"T"],
  ["EHN010","Zeitschaltuhr analog",1,"K"],["EGN100","Zeitschaltuhr digital",1,"K"],["EGN103","Zeitschaltuhr digital",2,"K"],["EGN200","Zeitschaltuhr digital 2 Kanäle",2,"K"]];
MAT_GE.forEach(([nr,name,te,kb])=>{ MAT_INFO[nr]=Object.assign(MAT_INFO[nr]||{},{bild:`../bilder/vt/hager/${nr.toLowerCase()}.webp`,tech:{art:"ge",name,te,kb}}); });
const matInfo=m=>m?MAT_INFO[matHnr(m.herstellerNr)]||null:null;
const matBild=m=>m&&(m.bild||(matInfo(m)||{}).bild)||"";
const matTech=m=>m&&(m.tech||(matInfo(m)||{}).tech)||null;
/* Kurzbeschreibung der technischen Daten: „B 16 A · 1-polig · 1 TE“, „RCD 40 A / 30 mA Typ A · 4-polig · 4 TE“ */
function matTechText(t){ if(!t) return ""; const p=t.pole?`${t.pole}-polig`:"", te=t.te?`${t.te} TE`:"";
  if(t.art==="rcd") return [`RCD ${t.in} A / ${t.idn} mA Typ ${t.typ||"A"}`,p,te].filter(Boolean).join(" · ");
  if(t.art==="rcbo") return [`FI/LS ${t.char||""}${t.in} · ${t.idn} mA Typ ${t.typ||"A"}`,p,te].filter(Boolean).join(" · ");
  return [t.in?`${t.char||""} ${t.in} A`.trim():"",p,te].filter(Boolean).join(" · "); }
const matFoto=(m,cls)=>{ const u=matBild(m); return u?`<span class="mat-foto${cls?" "+cls:""}"><img src="${esc(typeof bildLokal==="function"?bildLokal(u):u)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('weg')"></span>`:""; };
/* Firmen-Materialliste (MAT_FIRMA, unten) ist fest eingebaut und wird NICHT als Datensätze gespeichert – sonst müsste jedes
   Gerät ~400 Dateien hochladen. Gespeichert wird nur, was jemand ändert oder löscht (gleiche ID überschreibt das Firmen-Teil). */
/* Zusätzliche Automaten für den Verteiler-Katalog, die (noch) nicht in der Firmenliste stehen.
   Serien: Hager QuickConnect (MBS/MCS), Hager Schraubklemme (MBN/MCN), Schneider Acti9 iC60N (A9F03/A9F04), Schneider Resi9 (R9F23/R9F24).
   Artikelnummern aus dem Herstellerschema abgeleitet – vor der Bestellung prüfen. */
const MAT_KAT_EXTRA=(()=>{ const L=[], ls=(h,nr,ch,i,p)=>L.push({id:matSlug("kat-"+nr),name:`LS ${h==="Hager"?"Hager":"Schneider"} ${i} A/${ch} ${p}-polig`,kategorie:"schutz",einheit:"Stück",hersteller:h,herstellerNr:nr,sonepar:"",weitere:[],notiz:"Nicht in der Firmenliste – Artikelnummer prüfen",gruppe:"",firma:false,tech:{art:"ls",char:ch,in:i,pole:p,te:p}});
  [6,10,13,20,25].forEach(i=>ls("Hager",`MBS1${String(i).padStart(2,"0")}`,"B",i,1)); [20,25,32].forEach(i=>ls("Hager",`MBS3${i}`,"B",i,3));
  [6,10,13,16,20,25,32].forEach(i=>ls("Hager",`MBN1${String(i).padStart(2,"0")}`,"B",i,1)); ls("Hager","MCN116","C",16,1); [16,20,25,32].forEach(i=>ls("Hager",`MBN3${i}`,"B",i,3)); ls("Hager","MCN316","C",16,3);
  [6,10,13,20,25].forEach(i=>ls("Schneider Electric",`A9F031${String(i).padStart(2,"0")}`,"B",i,1)); [20,25].forEach(i=>ls("Schneider Electric",`A9F033${i}`,"B",i,3));
  [6,10,13,16,20,25,32].forEach(i=>ls("Schneider Electric",`R9F231${String(i).padStart(2,"0")}`,"B",i,1)); ls("Schneider Electric","R9F24116","C",16,1); [16,20,32].forEach(i=>ls("Schneider Electric",`R9F233${i}`,"B",i,3)); ls("Schneider Electric","R9F24316","C",16,3);
  /* Hager-Sondergeräte (fehlen sie in der Firmenliste, stehen sie hier) */
  MAT_GE.forEach(([nr,name,te])=>L.push({id:matSlug("kat-"+nr),name:`${name} Hager`,kategorie:"verteiler",einheit:"Stück",hersteller:"Hager",herstellerNr:nr,sonepar:"",weitere:[],notiz:"Nicht in der Firmenliste – Bezeichnung und Artikelnummer prüfen",gruppe:"",firma:false}));
  /* Hager RCD mit Schraubklemmen (Gegenstück zum QuickConnect CDS440D) */
  L.push({id:matSlug("kat-CDA440D"),name:"FI Hager 40/0,03 4-polig Schraube",kategorie:"schutz",einheit:"Stück",hersteller:"Hager",herstellerNr:"CDA440D",sonepar:"",weitere:[],notiz:"Nicht in der Firmenliste – Artikelnummer prüfen",gruppe:"",firma:false,tech:{art:"rcd",in:40,idn:30,typ:"A",pole:4,te:4}});
  return L; })();
/* Serie eines Automaten aus der Herstellernummer */
const MAT_SERIEN=[["hqc","Hager QuickConnect",/^M[BC]S/],["hsch","Hager Schraube",/^M[BC]N/],["ic60","Schneider iC60",/^A9F0[34]/],["resi","Schneider Resi9",/^R9F2[34]/]];
const matSerie=m=>{ const n=matHnr(m&&m.herstellerNr); return MAT_SERIEN.find(x=>x[2].test(n))||null; };
/* Firmen-Material aus der Produktdatenbank (1.63.0): ein Eintrag = ein Bauteil, Änderungen dort gelten auch hier */
let matFirmaObj=null, matFirmaV=-1;
function matFirma(){ const v=typeof pdVersion==="function"?pdVersion():0; if(matFirmaObj&&matFirmaV===v) return matFirmaObj;
  const L=typeof pdAlle==="function"?pdAlle({bereich:"material"}).filter(p=>p.mat&&p.mat.firma).sort((a,b)=>(a.mat.ord||0)-(b.mat.ord||0)):[];   /* Reihenfolge wie in der Firmenliste */
  matFirmaObj=L.map(p=>({...p.mat,produktId:p.id,...(p.eigen&&p.eigen.name?{name:p.eigen.name}:{}),...(p.nrn?{sonepar:(p.nrn.find(n=>n.bei==="Sonepar")||{}).nr||p.mat.sonepar||""}:{})})); matFirmaV=v;
  return matFirmaObj; }
/* Die Nummer, mit der der Artikel gesucht wird: Spalte „EDV-Nummer Sonepar“ der Firmenliste – dort stehen auch die Kürzel der Pauschalen */
function matNr(m){ if(!m) return ""; return m.sonepar||((m.weitere||[]).find(w=>w&&w.bei==="Kürzel"&&w.nr)||{}).nr||""; }
/* Firmen-Materialliste (Stand unten): Die Zeilen liegen seit 1.63.0 in src/daten/material-firma.js und kommen über die Produktdatenbank. */
const MAT_FIRMA_STAND="03.09.2025";
