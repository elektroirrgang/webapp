/* ===== Verteilerlegende (E-Check › Installation) =====
   Stromkreisliste für die Hager-Tasche im Verteiler: eine Zeile pro Stromkreis, Zwischenüberschriften, RCDs fett, Reserven als Schreiblinie.
   Geht ohne angelegten Kunden (Kunde und Anschrift frei eintragen). PDF im Stil der Prüfprotokolle (pdfStil). */
const LEG_ART=[["sk","Stromkreis"],["rcd","RCD"],["res","Leer"],["gr","Überschrift"],["kl","Klemme"],["ge","Gerät"]];
const LEG_RAUM=["Küche","Bad","WC","Wohnzimmer","Schlafzimmer","Kinderzimmer","Büro","Flur","Treppenhaus","Keller","Hauswirtschaftsraum","Technikraum","Garage","Dachboden","Außen","Allgemein"];
const LEG_WAS=["Steckdosen","Licht","Herd","Backofen","Kochfeld","Spülmaschine","Kühlschrank","Waschmaschine","Trockner","Durchlauferhitzer","Heizung","Wärmepumpe","Wallbox","PV-Anlage","Rollläden","Brüstungskanal","EDV","Klingel","Außensteckdose"];
/* ===== Bezeichnung in zwei Teilen (Max 02.12.2026, Muster der hagerCAD-Pläne): Zeile 1 „Was“ (Verbraucher), Zeile 2 „Wo“ (Ort).
   Gespeichert bleibt e.bez als ganzer Text (Legende, Protokolle). e.teil = {was, wo, bez} hält die Aufteilung fest;
   ändert jemand e.bez woanders, passt e.teil.bez nicht mehr und die App teilt neu auf. Ohne Angabe: Verbraucher-Wort im Text suchen,
   sonst aus dem Symbol raten (dann „unsicher“, erscheint im Prüfbericht). */
const LEG_WAS_VOR=["Steckdosen","Allgemeinstrom","Steckdosen allg.","Licht","Beleuchtung","Herd","Kochfeld","Backofen","Mikrowelle","Dunstabzug","Spülmaschine","Kühlschrank","Gefrierschrank","Waschmaschine","Trockner","Durchlauferhitzer","UTG","Heizung","Fußbodenheizung","Wärmepumpe","Wallbox","PV-Anlage","Speicher","Rollläden","Jalousien","Brüstungskanal","EDV","Netzwerk","Server","Klingel","Sprechanlage","Alarmanlage","Klima","Lüftung","Pumpe","Garagentor","Außensteckdose","Unterverteilung","Reserve"];
const LEG_WAS_RX=new RegExp("(?<![\\p{L}\\d])("+["außensteckdosen?","allgemeinstrom","steckdosen\\s+allg\\.?","steckdosen","steckdose","dosen","sd","beleuchtung","licht","lampen?","leuchten?","spots?","kühl-\\s*und\\s*gefrierschrank","kühlschrank","gefrierschrank","gefriertruhe","herd","kochfeld","backofen","mikrowelle","dunstabzug(?:shaube)?","spülmaschine","geschirrspüler","waschmaschine","trockner","durchlauferhitzer","dlh","boiler","utg","fußbodenheizung","heizung","heizstab","wärmepumpe","wallbox","ladestation","pv-anlage","pv","wechselrichter","speicher","rollläden","rollladen","jalousien?","raffstore","markise","brüstungskanal","edv","netzwerk","server","klingel","sprechanlage","alarmanlage","rauchmelder","klima(?:anlage)?","lüftung","lüfter","pumpe","sauna","garagentor","torantrieb","unterverteilung","uv","reserve","res\\."].join("|")+")(?![\\p{L}\\d])","iu");
const LEG_SYM_WAS={sd:"Steckdosen",sd2:"Steckdosen",sd3:"CEE-Steckdose",lampe:"Licht",lband:"Licht",nl:"Notlicht",herd:"Herd",bo:"Backofen",gs:"Spülmaschine",wm:"Waschmaschine",tr:"Trockner",ks:"Kühlschrank",gefr:"Gefrierschrank",dl:"Durchlauferhitzer",ww:"Warmwasser",hz:"Heizung",wp:"Wärmepumpe",wb:"Wallbox",wr:"PV-Anlage",bat:"Speicher",roll:"Rollläden",rl:"Motor",uv:"Unterverteilung",it:"EDV",knx:"Steuerung",kl:"Klingel",lu:"Lüftung",pu:"Pumpe"};
const legTeilRand=t=>String(t||"").replace(/\s+/g," ").replace(/^[\s,\-–/·:]+|[\s,\-–/·:]+$/g,"");
/* Mehrere Sachen an einem Automaten (Max 17.12.2026, „Großer Saal + Licht Saal“): je Zeile ein „Was“ und „Wo“, im Text mit „ + “ verbunden.
   e.teil.zeilen hält die Aufteilung fest; passt sie nicht mehr zum Text, wird am Plus neu getrennt. */
function legZeilen(e){ const bez=String((e&&e.bez)||"").trim(), t=e&&e.teil; if(!bez||bez==="?") return [];
  if(t&&t.bez===bez){ if(Array.isArray(t.zeilen)&&t.zeilen.length) return t.zeilen.map(z=>({was:z.was||"",wo:z.wo||""}));
    const P=/\s\+\s/; if(!P.test(t.was||"")&&!P.test(t.wo||"")) return [{was:t.was||"",wo:t.wo||""}];
    if(t.wo&&!P.test(t.wo)) return t.was.split(/\s+\+\s+/).map(w=>({was:w,wo:t.wo})); }   /* früher alles mit „+“ in ein Feld getippt: auf Zeilen verteilen */
  return bez.split(/\s+\+\s+/).map(x=>{ const T=legTeile({bez:x},""); return {was:T.was,wo:T.wo}; }).filter(z=>z.was||z.wo); }
const legZeilenText=Z=>{ const voll=Z.filter(z=>z.was||z.wo), wo=voll.length>1&&voll.every(z=>z.was&&z.wo&&z.wo===voll[0].wo); return wo?`${voll.map(z=>z.was).join(" + ")} ${voll[0].wo}`:voll.map(z=>[z.was,z.wo].filter(Boolean).join(" ")).join(" + "); };
function legZeilenSetzen(e,Z){ Z=Z.map(z=>({was:legTeilRand(z.was),wo:legTeilRand(z.wo)})).filter(z=>z.was||z.wo); if(Z.length<2){ legTeileSetzen(e,Z[0]?Z[0].was:"",Z[0]?Z[0].wo:""); return; }
  e.bez=legZeilenText(Z); e.teil={was:Z[0].was,wo:Z[0].wo,zeilen:Z,bez:e.bez}; }
function legTeile(e,sym){ const bez=String((e&&e.bez)||"").trim();
  /* im Verteilerplan gibt es zwei Zeilen: das Erste oben, der Rest darunter */
  { const Z=/\s\+\s/.test(bez)?legZeilen(e):[]; if(Z.length>1) return {was:[Z[0].was,Z[0].wo].filter(Boolean).join(" "),wo:Z.slice(1).map(z=>[z.was,z.wo].filter(Boolean).join(" ")).join(" + "),sicher:true,mehrere:true}; }
  if(e&&e.teil&&e.teil.bez===bez) return {was:e.teil.was||"",wo:e.teil.wo||"",sicher:true};
  if(!bez||bez==="?") return {was:"",wo:"",sicher:false};
  const m=bez.match(LEG_WAS_RX); if(m) return {was:m[1].trim(),wo:legTeilRand(bez.slice(0,m.index)+" "+bez.slice(m.index+m[0].length)),sicher:true};
  /* zusammengesetzte Wörter: „Außenbeleuchtung“ → Beleuchtung / Außen, „Küchensteckdosen“ → Steckdosen / Küche */
  const W=bez.split(/\s+/); for(let i=0;i<W.length;i++){ const m2=W[i].match(/^(\p{L}{3,}?)(beleuchtung|licht|steckdosen|steckdose|heizung|lüftung)$/iu);
    if(m2){ const was=m2[2][0].toUpperCase()+m2[2].slice(1).toLowerCase(), vor=m2[1].replace(/chen$/i,"che").replace(/^./,c=>c.toUpperCase()); return {was,wo:legTeilRand([...W.slice(0,i),vor,...W.slice(i+1)].join(" ")),sicher:true}; } }
  /* sym "" = ausdrücklich kein Symbol (z. B. 3-polig ohne Treffer) – dann nicht doch „Steckdosen“ raten (Blindleistungskompensation war „Steckdosen“) */
  const s=sym===""?"":sym||(e&&e.vpSym)||(typeof vpSymAuto==="function"?vpSymAuto(bez):""), was=LEG_SYM_WAS[s]||"";
  return {was,wo:bez,sicher:false,geraten:!!was}; }
function legTeileSetzen(e,was,wo){ was=legTeilRand(was); wo=legTeilRand(wo); e.bez=[was,wo].filter(Boolean).join(" ")||"?"; if(was||wo) e.teil={was,wo,bez:e.bez}; else delete e.teil; }
const LEG_LS=["B10","B13","B16","B20","B25","B32","C16"], LEG_RCD=["40 A / 30 mA Typ A","63 A / 30 mA Typ A","40 A / 30 mA Typ B","40 A / 300 mA Typ A"];
const LEG_VT=["HV","UV EG","UV OG","UV KG","UV DG","Zählerschrank"];
const LEG_NETZ=["","TN-C-S | 230/400 V","TN-S | 230/400 V","TT | 230/400 V"];
let legDlg=null;
const legAlle=()=>live("legenden").sort((a,b)=>(b.updated||0)-(a.updated||0));
const legAkt=()=>nav.v==="legende"?DB.legenden.get(nav.id):nav.v==="vt"&&typeof vtL==="function"?vtL(nav.g,nav.id):null;
const legE=L=>Array.isArray(L.eintraege)?L.eintraege:(L.eintraege=[]);
const legSkZahl=L=>legE(L).filter(e=>e.art==="sk").length;
/* Welcher RCD versorgt welchen Automaten (Max 09.12.2026): normal die Automaten danach (rechts). Ein RCD mit speist:"links" versorgt die Automaten
   davor bis zum vorigen RCD – z. B. Hager univers mit dem FI rechts am Reihenende („Sicherungen 13–27“). FI/LS und Überschrift beenden eine Gruppe. */
function legRcdMap(E,nurLage){ const M={}; let rcd="", offen=[];
  E.forEach(e=>{ if(e.art==="gr"){ rcd=""; offen=[]; return; }
    if(e.art==="rcd"){ if(e.speist==="links"){ offen.forEach(id=>{ M[id]=e.id; }); offen=[]; rcd=""; } else { rcd=e.id; offen=[]; } return; }
    if(e.art!=="sk") return; if(legIstRcbo(e)){ M[e.id]=""; rcd=""; offen=[]; return; }
    M[e.id]=rcd; if(!rcd) offen.push(e.id); });
  /* Von Hand zugeordnet (Max 18.12.2026, „welche Sicherungen hängen an diesem RCD“): e.rcd = Id des RCD bzw. "ohne" – geht vor der Lage, z. B. FI im Zählerfeld für alle Automaten */
  if(!nurLage) E.forEach(e=>{ if(e.art!=="sk"||!e.rcd||legIstRcbo(e)) return; if(e.rcd==="ohne") M[e.id]=""; else if(E.some(x=>x.id===e.rcd&&x.art==="rcd")) M[e.id]=e.rcd; });
  return M; }
/* Zuordnen-Modus: Automat antippen = an den gewählten RCD hängen bzw. wieder lösen */
function legRzToggle(L,id){ const E=legE(L), e=E.find(x=>x.id===id), rz=LEG_WS.rz; if(!e||!rz||L.fertig) return;
  if(e.id===rz) return; if(e.art!=="sk"||legIstRcbo(e)){ toast(e.art==="rcd"?"Ein RCD lässt sich nicht zuordnen – nur Automaten":legIstRcbo(e)?"FI/LS hat seinen eigenen Fehlerstromschutz":"Nur Automaten lassen sich zuordnen"); return; }
  const M=legRcdMap(E), lage=legRcdMap(E,true)[e.id]||"";
  if(M[e.id]===rz){ if(lage===rz) e.rcd="ohne"; else delete e.rcd; } else { if(lage===rz) delete e.rcd; else e.rcd=rz; }
  legSpeichern(L); render(); }
const legSchutz=e=>[e.schutz,e.art==="sk"&&+e.pole===3?"3-polig":""].filter(Boolean).join(" ");
/* Speichern: freie Legende als eigener Datensatz, Verteiler zurück ins Gebäude */
/* ===== Betriebsmittelkennzeichen nach DIN EN IEC 81346 – automatisch (Max, 03.11.2026) =====
   Eine Nummer je GERÄT in Einbaureihenfolge (links → rechts, Reihe für Reihe), Automaten am RCD gestuft (siehe legNummern):
   -F = Schutzgeräte (RCD, LS, FI/LS, Reserve-Automat, NEOZED/SLS, Überspannungsschutz), -Q = Haupt-/Lasttrennschalter, Schütze,
   -K = Stromstoß-/Zeitrelais, Treppenlicht, -P = Zähler, -T = Trafo/Netzteil, -X = Klemmen. Leerplätze und Überschriften bekommen nichts.
   Der Einbauplatz (Reihe, TE) ist KEINE Nummer – er ergibt sich aus der Anordnung (legPlaetze).
   Umgestellt werden Verteiler ohne Kennzeichen, mit BMK oder mit dem Zwischenschema „FI 1 / 1, 2, 3“ (bis 03.11.2026);
   Verteiler mit dem alten Schema „F 1.0.1“ bleiben, wie sie sind. */
const LEG_BMK=/^-?[A-Z]{1,2}\s?\d+(?:\.\d+)?$/, LEG_NUM=/^\d+(?:-\d+)?$/, LEG_FI=/^(FI|RCD)\s*\d+$/i;
/* Schütz = Q, wie heute gelernt (DIN EN IEC 81346-2: Schütz schaltet Energie → Q) – auch wenn alte Software noch K schreibt. Vorrang: Schütz/Haupt-/Lasttrennschalter → Q,
   dann der Buchstabe aus dem Gerätekatalog (MAT_GE), dann ein von Hand gesetzter Buchstabe, dann der Name */
const legIstSicherung=e=>{ const a=e.gk&&typeof GK_MAP!=="undefined"&&GK_MAP.get(e.gk); if(a&&/^Schutz - (NEOZED|DIAZED|Sicherungen|Ueberspannung|Brand)/.test(a.category||"")) return true;
  return /neozed|diazed|\bd0[123]\b|überspannung|\büss\b/i.test(`${e.schutz||""} ${e.bez||""}`); };
const legIstZaehler=e=>{ const a=e.gk&&typeof GK_MAP!=="undefined"&&GK_MAP.get(e.gk), m=e.mat&&typeof kfAsset==="function"&&kfAsset(e.mat);
  if([a,m,e.katalog].some(x=>x&&/^Messen/.test(x.category||""))) return true; return /z(ä|ae)hler|\bkwh\b/i.test(`${e.schutz||""} ${e.bez||""}`); };
const legBmkArt=e=>{ if(e.art==="rcd"||e.art==="sk") return "F"; if(e.art==="kl") return "X"; if(e.art!=="ge") return "";
  const t=`${e.schutz||""} ${e.bez||""}`; if(/schütz|schuetz|haupt\s*schalter|hauptschalter|lasttrenn|trennschalter/i.test(t)) return "Q";
  if(legIstZaehler(e)) return "P";
  if(legIstSicherung(e)) return "F";
  { const a=e.gk&&typeof GK_MAP!=="undefined"&&GK_MAP.get(e.gk)||e.mat&&typeof kfAsset==="function"&&kfAsset(e.mat); if(a&&/^Steuern - Schuetze/.test(a.category||"")) return "Q"; if(a&&/^Steuern - /.test(a.category||"")) return "K";
    if(a&&/^Schalten - Umschalter/.test(a.category||"")) return "S"; }   /* Katalog-Schütz auch über die Artikelnummer (Hager ES …) = Q; Gruppen-/Umschalter I-0-II (Hager SF119) = S wie im Bestand „S1“ (Max 18.12.2026) */   /* Zeitschaltuhren, Relais aus dem Katalog = K (Max 18.12.2026) */   /* NEOZED, DIAZED, Sicherungen, Überspannungsschutz aus dem Katalog = Schutzgerät (Max 18.12.2026), vorher -K */   /* Zähler zeigen einen Wert an → P (Max 18.12.2026), vorher -K */
  const kb=e.mat&&typeof MAT_INFO!=="undefined"&&MAT_INFO[e.mat]&&MAT_INFO[e.mat].tech&&MAT_INFO[e.mat].tech.kb; if(kb) return kb;
  const hand=String(e.kz||"").trim().match(/^-?([A-Z])\s?\d/); if(hand&&/[FQKTXPS]/.test(hand[1])) return hand[1];
  return /stromsto|zeit|treppen|dämmer|relais|dimm|uhr/i.test(t)?"K":/trafo|transform|netzteil/i.test(t)?"T":"F"; };
/* Anzeige der Nummer: volta-Bereich mit Leerzeichen „1 - 4“ (gespeichert bleibt „1-4“) – Liste, Zeichnung, PDF, Streifen (Max 27.11.2026) */
const legKzA=k=>String(k||"").trim().replace(/^(\d+)-(\d+)$/,"$1 - $2");
function legSchemaNum(E){ const k=e=>String(e.kz||"").trim(); return E.filter(e=>legBmkArt(e)).every(e=>!k(e)||LEG_BMK.test(k(e))||LEG_NUM.test(k(e))||LEG_FI.test(k(e))); }
/* Gestuft (Max, 03.11.2026): Automaten hinter einem RCD tragen dessen Nummer – RCD -F1, dahinter -F1.1, -F1.2 …;
   FI/LS (eigener Fehlerstromschutz) und Automaten ohne RCD zählen auf der obersten Ebene weiter (-F2, -F3 …). Überschrift und FI/LS beenden die RCD-Gruppe. */
function legNummern(E){ if(!legSchemaNum(E)) return false; const z={}, M=legRcdMap(E), sub={}, kz={}; let ch=false; const setz=(e,k)=>{ if(e.kz!==k){ e.kz=k; ch=true; } };
  /* Ein RCD zählt dort, wo seine Gruppe anfängt – bei sich selbst oder beim ersten seiner Automaten, was zuerst kommt (Max 18.12.2026:
     FI im Zählerfeld sichert die Automaten im Verteilerfeld → -F1, Automaten -F1.1 …; gilt auch für den FI rechts am Reihenende) */
  const byId={}; E.forEach(e=>{ byId[e.id]=e; }); const nr=e=>{ if(e.art==="rcd"&&kz[e.id]) return; const b=legBmkArt(e); if(!b) return; z[b]=(z[b]||0)+1; setz(e,`-${b}${z[b]}`); if(e.art==="rcd") kz[e.id]=e.kz; };
  E.forEach(e=>{ if(e.art==="sk"&&M[e.id]){ const r=byId[M[e.id]]; if(r) nr(r); return; } nr(e); });
  E.forEach(e=>{ if(e.art==="sk"&&M[e.id]&&kz[M[e.id]]){ sub[M[e.id]]=(sub[M[e.id]]||0)+1; setz(e,`${kz[M[e.id]]}.${sub[M[e.id]]}`); } }); return ch; }
/* Einbauplatz je Gerät aus der Anordnung: Reihe und TE-Platz (wie in der Zeichnung) */
function legPlaetze(L){ const M={}; legReihen(L).forEach((r,ri)=>{ let t=0; r.g.forEach(([e,i,w])=>{ M[e.id]={r:ri+1,von:t+1,bis:t+w}; t+=w; }); }); return M; }
/* neben schmalen Klemmen liegen Geräte zwischen zwei Plätzen – angezeigt wird der ganze Platz */
const legPlatzText=p=>{ if(!p) return ""; const a=Math.floor(p.von+.001), b=Math.max(a,Math.floor(p.bis+.001)); const L=typeof legAkt==="function"?legAkt():null, z=L&&typeof zsReiheInfo==="function"?zsReiheInfo(L,p.r-1):null; return `${z&&z.mehr?legReiheName(L,p.r-1,true):"R"+(z?z.nr:p.r)} · ${a===b?"Platz "+a:`Platz ${a}–${b}`}`; };
/* Hager volta (27.11.2026): Die Platznummern sind auf die Abdeckung gedruckt und laufen durch (Reihe 1: 1–12, Reihe 2: 13–24 …).
   Deshalb ist die Nummer eines Geräts die aufgedruckte Zahl über seinem Platz, bei mehreren Plätzen von–bis („1-4“, Max 27.11.2026) – nichts muss überklebt werden,
   der Brother-Streifen trägt nur die Bezeichnung und kommt ins Feld unter der Reihe. Abschaltbar je Verteiler (L.nrAbdeckung=false). */
function legVoltaNr(L){ if(!L||(+L.teReihe||12)!==12) return false; if(L.art==="hv") return L.nrAbdeckung===true;   /* Zählerschrank (Hager univers mit Nummernstreifen): eingeschaltet je Verteiler, Max 09.12.2026 */
  return L.art==="uv"&&!L.typFrei&&L.nrAbdeckung!==false&&typeof uvMasse==="function"&&!!uvMasse(L).modell; }
function legNummernVolta(L){ const P=legPlaetze(L), n=+L.teReihe||12; legE(L).forEach(e=>{ if(!legBmkArt(e)) return; const p=P[e.id]; if(p){ const a=Math.round((p.r-1)*n+p.von), z=Math.max(a,Math.round((p.r-1)*n+p.bis)); e.kz=a===z?String(a):`${a}-${z}`; } else if(e.rand) e.kz=""; }); }
/* Aus HagerCAD übernommene Verteiler behalten ihre Betriebsmittelkennzeichen (-F2.0, -F2.1 …), so wie sie im Schrank beschriftet sind */
function legNummernAlle(L){ if(L&&L.bmkFest) return; if(legVoltaNr(L)) legNummernVolta(L); else legNummern(legE(L)); }
function legSave(L){ legNummernAlle(L); if(L._geb) vtSchreiben(L); else saveRec("legenden",L); }
function legSpeichern(L){ L.stand=ecHeute(); legSave(L); }

/* ---- Ablage: beim Kunden/Standort, sonst im Ablageort „Ohne Kunde“ (Seite unter Kunden) ---- */
const legOhne=()=>legAlle().filter(L=>!L.kundeId||!kundeOf(L.kundeId));
const legVon=(kind,id)=>legAlle().filter(L=>kind==="kunden"?(kundeOf(L.kundeId)||{}).id===id:(standortOf(L.standortId)||{}).id===id);
function legItem(L,mitOrt){ const n=legSkZahl(L), o=mitOrt&&L.standortId&&standortOf(L.standortId);
  return `<div class="li" role="button" tabindex="0" data-act="legAuf" data-id="${esc(L.id)}"><span class="av">${icon("notes")}</span>
    <span class="lt"><span class="h">${esc(L.titel||"Verteiler")}</span><span class="s">${esc([o?o.name:!mitOrt?"":L.kundeId?"":L.kunde,`${n} Stromkreis${n===1?"":"e"}`,L.stand&&"Stand "+ecDatum(L.stand)].filter(Boolean).join(" · "))}</span></span>${icon("chev")}</div>`; }
/* Eintrag in der Liste unter Installation (zwischen den Prüfungen) */
const legListenAlle=()=>[...legAlle().map(legListenEintrag),...(typeof vtListenEintraege==="function"?vtListenEintraege():[])];
const legListenEintrag=L=>({leg:L,id:L.id,kundeId:kundeOf(L.kundeId)?L.kundeId:"",status:L.fertig?"fertig":"",datum:L.stand||"",updated:L.updated,titel:kundeOf(L.kundeId)?ecOrt(L.ortId||"k:"+L.kundeId).titel:(L.kunde||"Ohne Kunde"),pruefer:L.ersteller||"",createdBy:L.createdBy});
/* Max 15.12.2026: Verteiler ohne Kunde liegen als Legenden-Datensatz – über den Assistenten angelegte (mit „art“) heißen beim Löschen „Verteiler“ */
const legIstVt=L=>!!(L&&(L._geb||L.art));
function legListenItem(L){ const e=legListenEintrag(L), n=legSkZahl(L);
  return `<div class="li" role="button" tabindex="0" data-act="legAuf" data-id="${esc(L.id)}"${darfLoeschen(L)?' data-wisch="leg"':""}><span class="av">${icon("notes")}</span>
    <span class="lt"><span class="h">${esc(e.titel)}</span><span class="s">${esc(["Verteilerlegende",L.titel,`${n} Stromkreis${n===1?"":"e"}`,L.stand&&ecDatum(L.stand),L.ersteller].filter(Boolean).join(" · "))}</span>
    <span class="st">${L.fertig?pill("ok","abgeschlossen"):pill("wip","in Arbeit")}${kundeOf(L.kundeId)?"":pill("open","ohne Kunde")}</span></span>${icon("chev")}</div>`; }
/* Abschnitt in der Kunden-/Standortansicht */
function legBeiKunde(kind,r){ const A=legVon(kind,r.id);
  return kdKopf("Verteilerlegenden","legNeu","Legende anlegen",` data-kind="${kind}" data-id="${esc(r.id)}"`)+(A.length?listOf(A.map(L=>legItem(L,kind==="kunden"))):`<p class="meta">Noch keine Legende – Stromkreisliste für die Hager-Tasche im Verteiler.</p>`); }
/* Eintrag „Ohne Kunde“ ganz unten in der Kundenliste – im A–Z-Register unter „*“ */
function legOhneEintrag(abc){ const n=legOhne().length;
  const li=listOf([`<div class="li" role="button" tabindex="0" data-act="nav" data-v="ohnekunde"><span class="av">${icon("folder")}</span>
    <span class="lt"><span class="h">Ohne Kunde</span><span class="s">${n?`${n} Verteilerlegende${n===1?"":"n"} ohne Kunde`:"Verteilerlegenden, die noch keinem Kunden gehören"}</span></span>${icon("chev")}</div>`]);
  return abc?`<div class="abc-gr"><div class="abc-b" aria-hidden="true">*</div><div class="abc-l">${li}</div></div>`:`<div class="leg-ohne">${li}</div>`; }
/* Ablageort „Ohne Kunde“: je Art ein Abschnitt (bisher Verteilerlegenden, später mehr) */
function legOhneView(){ const A=legOhne();
  return `<div class="narrow">${A.length?`<div class="sec-lbl">Verteilerlegenden · ${A.length}</div>${listOf(A.map(legListenItem))}`:`<div class="empty">${icon("folder")}<h2>Hier liegt nichts</h2><p>Ablage für alles, was (noch) keinem Kunden gehört – z. B. Verteilerlegenden, die vor Ort schnell angelegt wurden. Zuordnen geht jederzeit über „Kunde zuordnen“.</p></div>`}</div>`; }

/* ---- Neue Legende (kid/ort aus der Kunden- oder Standortansicht, sonst ohne Kunde) ---- */
let legNeuBei=null;
function legNeuDlg(kind,id){ const s=kind==="standorte"&&standortOf(id), k=kind==="kunden"?kundeOf(id):s?kundeOf(s.kundeId):null;
  legNeuBei=k?{kid:k.id,ort:s?s.id:null}:null;
  dialog("Neue Verteilerlegende",`<div class="fg1">${tf("legVt","Verteiler",LEG_VT[0],{form:true,ph:"z. B. HV Keller"})}</div>
    <div class="chips ec-wahl">${LEG_VT.map(v=>`<button type="button" class="chip" data-act="legSetz" data-ziel="f_legVt" data-v="${esc(v)}">${esc(v)}</button>`).join("")}</div>
    ${k&&!s?`<div class="fg1" style="margin-top:14px">${ecOrtFeld(k.id)}</div>`:""}
    ${k?"":`<p class="meta" style="margin:12px 4px 0">Wird unter Kunden › „Ohne Kunde“ abgelegt. Kunde und Anschrift trägst du in der Legende ein oder ordnest sie später einem Kunden zu.</p>`}`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="legNeuOk">Anlegen</button>`,{breit:true}); }
/* Zuordnung setzen: ortId wie bei den Prüfungen („k:<Kunde>“ oder Standort-ID) */
function legOrtSetzen(L,ortId){ const o=ortId?ecOrt(ortId):null;
  if(!o||!o.kunde){ L.kundeId=""; L.standortId=""; L.ortId=""; return; }
  L.ortId=ortId; L.kundeId=o.kunde.id; L.standortId=o.standort?o.standort.id:""; L.kunde=o.kunde.name;
  const adr=adrText(o.standort)||adrText(o.kunde); if(adr) L.anschrift=adr; }
function legNeuOk(){ const F=formVals(), B=legNeuBei;
  const L={id:uid(),titel:F.legVt||"Verteiler",kunde:"",anschrift:"",kundeId:"",standortId:"",ortId:"",netz:"",ersteller:(n=>legTeam().includes(n)?n:"")(ME.name||(META.profil&&META.profil.name)||""),stand:ecHeute(),eintraege:[]};
  if(B) legOrtSetzen(L,B.ort||F.ecOrt||"k:"+B.kid);
  saveRec("legenden",L,true); legNeuBei=null; closeOverlays(); go({v:"legende",id:L.id}); }
function legZuDlg(){ const L=legAkt(); if(!L) return; const K=live("kunden").sort((a,b)=>a.name.localeCompare(b.name,"de")), kid=(kundeOf(L.kundeId)||{}).id||"";
  dialog(kid?"Zuordnung ändern":"Kunde zuordnen",`<div class="fg1">${sf("legZuK","Kunde",kid,[["","Ohne Kunde"],...K.map(k=>[k.id,k.name+(k.kdnr?` (${k.kdnr})`:"")])],{form:true})}
    <div id="legOrtFeld">${ecOrtFeld(kid,L.ortId||"")}</div></div>
    <p class="meta" style="margin:12px 4px 0">Die Legende wird dabei zum Verteiler beim Kunden – mit allen Zeilen. Kunde und Anschrift kommen dann aus den Kundendaten.</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="legZuOk">Übernehmen</button>`,{breit:true}); }
function legZuruck(L){ const s=L&&L.standortId&&standortOf(L.standortId), k=L&&kundeOf(L.kundeId);
  return s?{v:"standort",id:s.id}:k?{v:"kunde",id:k.id}:{v:"ohnekunde"}; }

/* ---- Bearbeiten ---- */
const legFeld=(L,k,l,o={})=>`<div class="tf${L[k]||o.ph||o.type==="date"?" fl":""}"><input id="f_leg_${k}" data-leg="${k}" value="${esc(L[k]||"")}" placeholder="${esc(o.ph||" ")}" ${o.type?`type="${o.type}"`:""} autocomplete="off" ${L.fertig?"disabled":""}><label for="f_leg_${k}">${esc(l)}</label></div>`;
function legZeile(e,zu){ const t=e.art==="gr";
  return `<button type="button" class="leg-z z-${e.art}" data-act="legEdit" data-id="${esc(e.id)}" ${zu?"disabled":""}>${t?`<span class="bz">${esc(e.bez||"Überschrift")}</span>`
    :`<span class="kz">${esc(legKzA(e.kz)||"–")}</span><span class="bz">${e.art==="res"?`<i>leer</i>`:esc(e.bez||"–")}${e.art==="rcd"?` `:""}</span><span class="sc">${esc(legSchutz(e))}</span>`}</button>`; }
/* Reiter der Verteilerseite – wie die Schritte einer Prüfung in EVSE unten in der Leiste */
function legTabs(L){ const T=L&&(L.art==="hv"||L.zs)?[["zs","Zählerschrank","zsSchrank","Zähler"],["sk","Stromkreise","zsBlitz"],["mat","Material","liste"],["ab","Abschluss","done"]]:L&&L.art==="gw"?[["gw","Schrank","zsSchrank"],["sk","Stromkreise","zsBlitz"],["ab","Abschluss","done"]]:[["uv","Verteiler","zsSchrank"],["sk","Stromkreise","zsBlitz"],["ab","Abschluss","done"]];
  if(L&&L._geb&&!T.some(x=>x[0]==="mat")) T.splice(T.length-1,0,["mat","Material","liste"]);   /* Material auch beim Unterverteiler */
  return L&&L._geb&&typeof vuView==="function"?[["info","Übersicht","info"],...T]:T; }
/* Ohne gewählten Reiter: fertig aufgenommene Verteiler öffnen mit der Übersicht, neue/leere mit dem Aufbau */
const legTab=L=>{ const T=legTabs(L); if(T.some(x=>x[0]===nav.tab)) return nav.tab; const s=T[0][0]==="info"&&!legE(L).length&&!L.fertig?1:0; return T[s][0]; };
function legFab(L){ if(!L||L.fertig||legWsAktiv(L)) return null; const t=legTab(L); return t==="sk"||t==="uv"?["awStart","Gerät","add"]:null; }
function legView(L){ if(typeof gkMigrieren==="function"&&!L.fertig) gkMigrieren(L); const E=legE(L), tab=legTab(L);
  if(tab==="info") return vuView(L);
  if(tab==="zs"){ if(typeof zsWsView==="function"&&LEG_WS_MQ&&LEG_WS_MQ.matches&&L.zs&&L.zs.felder&&L.zs.felder.length) return zsWsView(L); return `<div class="narrow ec-spalte leg">${typeof zsKarte==="function"?zsKarte(L,true):""}</div>`; }
  if(tab==="gw") return `<div class="narrow ec-spalte leg">${gwKarte(L)}</div>`;
  if(tab==="uv") return `<div class="narrow ec-spalte leg">${legUvKarte(L)}${typeof hbLink==="function"?`<div class="leg-hb">${hbLink("hb-verteiler","So bauen und beschriften wir Verteiler")}</div>`:""}</div>`; /* Handbuch gehört zum Aufbauen, nicht in die Übersicht */
  if(tab==="mat") return typeof vmView==="function"?vmView(L):`<div class="narrow ec-spalte leg">${typeof zsMaterialKarte==="function"?zsMaterialKarte(L):""}</div>`;
  if(tab==="sk"){ if(legWsAktiv(L)) return legWsView(L); legWsAus(); return `<div class="narrow ec-spalte leg">${legSkKarte(L,E)}</div>`; }
  return `<div class="narrow ec-spalte leg">
    ${legAbschlussKarte(L)}
    <section class="card"><h3>${L._geb?"Angaben":"Anlage"}</h3>${(()=>{ const o=kundeOf(L.kundeId)?ecOrt(L.ortId||"k:"+L.kundeId):null;
      return `<div class="ec-hinweis leg-zu">${icon(o?"firma":"folder")}<span>${o?`Gehört zu <b>${esc(o.titel)}</b>${L.anschrift?` · ${esc(L.anschrift)}`:""}`:"Liegt unter „Ohne Kunde“"}</span>${L._geb?"":`<button type="button" class="btn-tonal" data-act="legZu">Kunde zuordnen</button>`}</div>`; })()}<div class="ec-fg">
      ${legBauart(L)?`<p class="leg-bauart">${esc(legBauart(L))}</p>`:""}
      <div class="reihe2">${legFeld(L,"titel","Verteiler",{ph:"z. B. HV Keller"})}${legFeld(L,"stand","Stand",{type:"date"})}</div>
      ${L._geb?"":`${legFeld(L,"kunde","Kunde",{ph:"Name oder Firma"})}
      ${legFeld(L,"anschrift","Anschrift",{ph:"Straße, PLZ Ort"})}`}
      <div class="reihe2"><div class="tf fl"><select id="f_leg_netz" data-leg="netz" ${L.fertig?"disabled":""}>${LEG_NETZ.map(n=>`<option value="${esc(n)}" ${n===(L.netz||"")?"selected":""}>${esc(n||"nicht angeben")}</option>`).join("")}</select><label for="f_leg_netz">Netzform</label><span class="arr">${icon("drop")}</span></div>${legWerSel(L)}</div>
    </div></section>
    ${L._geb&&typeof qrKarte==="function"?qrKarte(L):""}
    ${legEtiKarte(L)}
    ${darfLoeschen(L)?`<section class="card leg-weg-k"><h3>${legIstVt(L)?"Verteiler löschen":"Legende löschen"}</h3><p class="meta">Löscht ${L._geb?"den Verteiler mit allen RCDs und Stromkreisen":legIstVt(L)?"den Verteiler mit Geräten, Stromkreisen und Legende":"die Legende mit allen Zeilen"}. Schon erstellte PDFs bleiben in der Bibliothek.</p><button type="button" class="leg-weg-b" data-act="legDelAsk">${icon("del")}<span>${legIstVt(L)?"Verteiler löschen":"Legende löschen"}</span></button></section>`:""}
  </div>`; }
/* Abschluss-Karte (27.11.2026): oben klar, was noch fehlt und was „Abschließen“ tut – statt zweier Knöpfe ohne Erklärung */
function legPdfLetzte(L){ const id=L._v||L.id; return DB.protokolle?[...DB.protokolle.values()].filter(r=>!r.deleted&&r.app==="legende"&&r.vtId===id&&!r.archiv).sort((a,b)=>(b.created||0)-(a.created||0))[0]:null; }
/* E-CHECK-Plakette: Zeile in der Abschluss-Karte + Dialog zum Eintragen von Hand */
function legEcZeile(L){ const P=legEcheckDaten(L), hand=!!L.echeckNaechste;
  const t=P?`${LEG_MONATE[+P.naechste.slice(5,7)-1]} ${P.naechste.slice(0,4)} – ${hand?"von Hand eingetragen":"aus dem E-Check"+(P.zuletzt?` vom ${ecDatum(P.zuletzt)}`:"")}`:"Kein Termin – die Legende kommt ohne Plakette";
  return `<div class="leg-ab-s${P?" ok":""}"><span class="leg-ab-p" aria-hidden="true"></span><span class="lt"><b>E-CHECK-Plakette</b><small>${esc(t)}</small></span>${L.fertig?"":`<button type="button" class="btn-text" data-act="legEcDlg">${P?"Ändern":"Eintragen"}</button>`}</div>`; }
function legAbschlussKarte(L){ const E=legE(L), nSk=E.filter(e=>e.art==="sk").length, offen=E.filter(e=>legOffen(e)).length;
  const v=L._geb&&(vtGeb(L._geb)||{verteiler:[]}).verteiler.find(x=>x.id===L._v), qrOk=!L._geb||!!(v&&v.qr), pdf=legPdfLetzte(L);
  const schritt=(ok,t,s,act,kt,attr)=>`<div class="leg-ab-s${ok?" ok":""}"><span class="leg-ab-p" aria-hidden="true"></span><span class="lt"><b>${t}</b><small>${s}</small></span>${act&&!ok?`<button type="button" class="btn-text" data-act="${act}"${attr||""}>${kt}</button>`:""}</div>`;
  if(L.fertig) return `<section class="card leg-ab-k fertig"><h3>Legende abgeschlossen</h3>
      <p class="meta">${pdf?`Legende als PDF vom ${esc(ecDatum(pdf.datum))} liegt in der Bibliothek beim Kunden.`:"Die Legende liegt noch nicht als PDF in der Bibliothek."} Der Verteiler ist gegen versehentliches Ändern gesperrt.</p>
      <div class="leg-ab-kn">${pdf&&typeof bbOeffnen==="function"?`<button type="button" class="btn-tonal" data-act="legPdfAuf" data-id="${esc(pdf.id)}">${icon("pdf")}PDF öffnen</button>`:""}<button type="button" class="btn-tonal" data-act="legPdf">${icon("pdf")}PDF neu erstellen</button><button type="button" class="btn-text" data-act="legFertig" data-v="0">${icon("edit")}Wieder bearbeiten</button></div></section>`;
  return `<section class="card leg-ab-k"><h3>Abschließen</h3>
    <div class="leg-ab-l">
      ${schritt(nSk>0&&!offen,"Stromkreise",nSk?(offen?`${offen} ${offen===1?"Eintrag ist":"Einträge sind"} noch offen`:`${nSk} Stromkreis${nSk===1?"":"e"} eingetragen`):"Noch keine Stromkreise","legTab","Ansehen",' data-v="sk"')}
      ${L._geb?schritt(qrOk,"QR-Aufkleber",qrOk?`Anlagen-Nr. ${esc(typeof qrZeig==="function"?qrZeig(v.qr):v.qr)}`:"Pflicht – steht später auf der Legende","qrScanZu","Zuordnen"):""}
      ${schritt(!!pdf,"Legende als PDF",pdf?`Zuletzt am ${esc(ecDatum(pdf.datum))} – wird beim Abschließen neu erstellt`:"Wird beim Abschließen erstellt")}
      ${legEcZeile(L)}
    </div>
    <p class="meta">„Abschließen“ erstellt die Legende als PDF, legt sie beim Kunden in der Bibliothek ab (Pläne und Schaltpläne) und sperrt den Verteiler gegen versehentliches Ändern. Wieder öffnen geht jederzeit.</p>
    <div class="leg-ab-kn"><button type="button" class="btn-text" data-act="legPdf">${icon("pdf")}Nur PDF</button><span style="flex:1"></span><button type="button" class="btn-filled" data-act="legAbschliessen" ${nSk&&qrOk?"":"disabled"}>${icon("done")}Abschließen</button></div></section>`; }

/* Karte „Verteiler“ beim Unterverteiler: Zeichnung mit der Bestückung, darunter Reihen und Montage direkt umstellbar */
/* Unterverteiler-Karte (26.11.2026) wie beim Zählerschrank: Foto und Modell oben, Zustand als Plakette, drei Knöpfe – darunter Bild und Einstellungen */
const UV_ARB=[["zuleitung","Zuleitung erneuert"],["pe","Schutzleiter / Potentialausgleich erneuert"],["fi","FI nachgerüstet / getauscht"],["ls","LS getauscht"],["klemmen","N/PE-Klemmen erneuert"],["uss","Überspannungsschutz eingebaut"],["gehaeuse","Gehäuse / Tür erneuert"],["beschr","Beschriftung / Legende neu"]];
const uvArbListe=b=>[...UV_ARB.filter(([k])=>b&&b.arbeiten&&b.arbeiten[k]).map(x=>x[1]),...String(b&&b.arbeitenText||"").split(";").map(x=>x.trim()).filter(Boolean)];
function legUvKarte(L){ if(typeof uvZeichnung!=="function") return ""; const Z=uvZeichnung(L), n=+L.reihen||3, zu=L.fertig, bild=legBildAn();
  const chip=(act,k,v,t,an)=>`<button type="button" class="chip" data-act="${act}" data-k="${k}" data-v="${v}" aria-pressed="${an}" ${zu?"disabled":""}>${t}</button>`;
  const M=uvMasse(L), frei=!M.modell||L.typFrei, foto=frei?"":uvFotoUrl(M.modell), B=L.bst||{};
  const name=frei?"Anderer Verteilertyp":`Hager volta ${M.modell}`, kurz=[`${M.n}-reihig`,uvMontText(L.montage),frei?`${M.te} TE je Reihe`:`${M.n*M.te} TE`,L.gerHerst&&`Geräte: ${L.gerHerst}`].filter(Boolean).join(" · ");
  const zst=B.bestand?`Bestand${bjText(B.baujahr)?" · "+bjText(B.baujahr):""}`:"Neu gesetzt";
  return `<section class="card zs-karte zs-k-schrank"><h3>Verteiler</h3>
    <div class="zs-kopf">${foto?`<span class="zs-kfoto"><img src="${esc(foto)}" alt="" loading="lazy" onerror="this.parentNode.remove()"></span>`:""}<span class="zs-kt"><b>${esc(name)}</b><small>${esc(kurz)}</small><span class="zs-chip${B.bestand?" bst":""}">${esc(zst)}</span></span></div>
    <div class="qa-row zs-qa">${zu?"":`<button type="button" class="qa" data-act="uvTyp"><span class="qa-ic">${icon("vtKasten")}</span><span>Modell wechseln</span></button><button type="button" class="qa" data-act="uvBestand"><span class="qa-ic">${icon(B.bestand?"edit":"add")}</span><span>${B.bestand?"Bestand":"Neu / Bestand"}</span></button>`}<button type="button" class="qa${bild?" an":""}" data-act="legBildUm" aria-expanded="${bild}"><span class="qa-ic">${icon(bild?"close":"zsSchrank")}</span><span>${bild?"Bild ausblenden":"Verteilerbild"}</span></button></div>
    ${bild?`<div class="zs-bild zs-bildbox">${Z.svg}</div>`:""}
    ${Z.ueber?`<p class="ec-hinweis">${icon("warn")}<span>${Z.ueber===1?"Eine Reihe passt":`${Z.ueber} Reihen passen`} nicht mehr in den Verteiler – größeres Modell wählen.</span></p>`:""}
    ${frei?`<div class="leg-vopt"><span class="leg-o"><span>Reihen</span>${[1,2,3,4,5,6,7,...(n>7?[n]:[])].map(v=>chip("legOpt","reihen",v,v,n===v)).join("")}</span>
      <span class="leg-o"><span>Montage</span>${chip("legOptS","montage","up","Unterputz",(L.montage||"up")==="up")}${chip("legOptS","montage","hw","Hohlwand",L.montage==="hw")}${chip("legOptS","montage","ap","Aufputz",L.montage==="ap")}</span>
      <span class="leg-o"><span>TE je Reihe</span>${[12,18,24].map(v=>chip("legOpt","teReihe",v,v,(+L.teReihe||12)===v)).join("")}</span></div>`:""}
    ${B.bestand?`<button type="button" class="zs-zp" data-act="uvBestand" ${zu?"disabled":""}><span class="zs-zn zs-bst">${icon("zsSchrank")}</span><span class="zs-zt"><b>Bestand – was erneuert wurde</b><small>${esc(uvArbListe(B).join(" · ")||"Noch nichts als erneuert eingetragen")}</small></span>${icon("chev")}</button>`:""}
    ${legVonFeld(L)}
    ${legE(L).length?"":`<p class="meta">Noch keine Geräte. Unten rechts über „Gerät“ einsetzen – Reihen-Vorlagen wie RCD + 6 × B16 gehen in einem Rutsch.</p>`}</section>`; }
/* Karte „Stromkreise“ (Reiter Stromkreise) */
/* ⋮ im Kopf von „Stromkreise“ (Max 18.12.2026): Einstellungen zur Beschriftung – bisher unter Zählerschrank bzw. in der Verteiler-Karte */
const legNrAbdGeht=L=>(+L.teReihe||12)===12&&(L.art==="hv"||L.art==="uv"&&!L.typFrei&&typeof uvMasse==="function"&&!!uvMasse(L).modell);
const legSkMehrKnopf=L=>legNrAbdGeht(L)&&!L.fertig?`<button type="button" class="kf-rm leg-sk-mehr" data-act="legSkMehr" title="Beschriftung" aria-label="Beschriftung">${icon("more")}</button>`:"";
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act="legSkMehr"]'); if(!b) return; ev.stopPropagation(); ev.preventDefault(); const L=legAkt(); if(!L) return;
  const an=legVoltaNr(L), r=b.getBoundingClientRect(), leer='<span class="km-leer"></span>';
  kontextMenu(r.right-300,r.bottom+4,[{t:"Nummern wie auf der Abdeckung",svg:leer,fn:()=>{ const t=document.createElement("button"); t.type="button"; t.hidden=true; t.dataset.act="legNrAbd"; document.body.appendChild(t); t.click(); t.remove(); }}]);
  const m=document.getElementById("menu"); if(m){ m.style.minWidth="340px"; m.style.maxWidth="360px"; m.style.left=Math.max(8,r.right-340)+"px"; const mi=m.querySelector(".mi"); if(mi) mi.innerHTML=`<span style="flex:1">Nummern wie auf der Abdeckung</span><span class="schalter${an?" an":""}" aria-hidden="true"><i></i></span>`; m.insertAdjacentHTML("beforeend",`<div class="km-hinw" style="max-width:none;padding-top:2px">${an?"Reihe 1: 1–12, Reihe 2: 13–24 … – wie auf die Abdeckung gedruckt, FI auf 1–4 heißt „1 - 4“":"Eigenes Schema: -F1, am RCD gestuft -F1.1, -F1.2 …"}</div>`); } },true);
function legSkKarte(L,E){ return `<section class="card"><div class="card-kopf leg-kopf"><h3>Stromkreise${E.length?` <small class="leg-n">${legSkZahl(L)}</small>`:""}</h3>${E.length?seg("legAnsicht",legAnsicht()==="verteiler"?"verteiler":legListeArt(),[["reihen","Reihen"],["fi","Nach FI"],["verteiler","Verteiler"]],"leg-seg"):""}${legSkMehrKnopf(L)}</div>
      ${E.length?(legAnsicht()==="verteiler"?legVtView(L):legListeView(L)):`<p class="meta">Noch keine Geräte. Unten rechts über „Gerät“ einsetzen – Gerät aus der Materialliste antippen, die Kennzeichnung zählt mit. Oder eine ganze Liste auf einmal einfügen.</p>`}
      ${nav.v==="vt"&&!L.fertig&&!E.length?`<div class="leg-imp"><button type="button" class="kd-tel-neu" data-act="vtImpHier">${icon("vtListe")}<span>Liste einfügen</span></button></div>`:""}
    </section>
`; }
/* ===== Ansichten der Stromkreise: Liste (je RCD eine Gruppe) und Verteiler (Reihen, Breite in TE) ===== */
const legAnsicht=()=>META.legAnsicht==="verteiler"?"verteiler":"liste";
const legBauart=L=>[{hv:"Zählerschrank / HV",uv:"Unterverteiler",gw:"Gewerbe / Standverteiler"}[L.art],L.zs&&typeof zsHerstText==="function"?zsHerstText(L.zs.hersteller):"",{ap:"Aufputz",up:"Unterputz",hw:"Hohlwand"}[L.montage],L.zs&&+L.zs.hoehe?L.zs.hoehe+" mm":"",L.reihen&&`${L.reihen}-reihig · ${L.reihen*(+L.teReihe||12)} TE`].filter(Boolean).join(" · ");
/* Breite in TE. Dreipolige LS sind mindestens 3 TE breit – auch wenn aus der Aufnahme noch die Breite eines 1-poligen Artikels (1 TE) gespeichert ist */
/* Geräte belegen ganze TE (Max 28.11.2026: „5,1 TE geht nicht“) – nur schmale Klemmen aus dem Katalog bleiben in Millimetern */
const legTeRund=t=>t>=.72?Math.max(1,Math.round(t)):t;
const legTE=(e,L)=>e.katalog?gkTE(e,L):e.art==="kl"?1:e.art==="sk"&&+e.pole===3?Math.max(3,+e.te||3):legTeRund(+e.te||(e.art==="rcd"?4:1));
/* FI/LS (RCBO) hat seinen eigenen Fehlerstromschutz: gehört NIE unter den RCD davor und beendet dessen Gruppe */
const legIstRcbo=e=>!!e&&e.art==="sk"&&/FI\s*\/\s*LS|LS\s*\/\s*FI|RCBO/i.test(e.schutz||"");
const legOffen=e=>e.art==="sk"&&/^\s*\??\s*$/.test(e.bez||"");
/* Liste (Max 09.12.2026): umschaltbar „Reihen“ (wie im Schrank, je Automat der versorgende RCD) oder „Nach FI“ (RCD als Kopf, seine Automaten darunter).
   Leerplätze nebeneinander in einer Reihe als eine Zeile. */
const legListeArt=()=>META.legListe==="reihen"?"reihen":"fi";
function legListeView(L){ const E=legE(L), zu=L.fertig, PL=legPlaetze(L), M=legRcdMap(E), art=legListeArt(); const byId={}; E.forEach(e=>{ byId[e.id]=e; });
  const pl=(e,extra)=>{ const t=[PL[e.id]?legPlatzText(PL[e.id]):legRandText(e),extra||""].filter(Boolean).join(" · "); return t?`<small class="leg-pl">${esc(t)}</small>`:""; };
  const anRcd=e=>art==="reihen"&&e.art==="sk"&&M[e.id]&&byId[M[e.id]]?"an "+(legKzA(byId[M[e.id]].kz)||"RCD"):"";
  const zeile=([e],kl)=>`<button type="button" class="leg-r${kl||""}${legOffen(e)?" offen":""}${legWsAktiv(L)&&kfIstAn(e.id)?" an":""}" data-act="legEdit" data-id="${esc(e.id)}" ${zu?"disabled":""}><span class="kz">${esc(legKzA(e.kz)||"–")}</span><span class="bz">${legOffen(e)?"? – noch unbekannt":esc(e.bez)}${pl(e,anRcd(e))}</span>${legSchutz(e)?`<span class="sc">${esc(legSchutz(e))}</span>`:""}</button>`;
  const leer=(G,kl)=>{ const a=PL[G[0].id], z=PL[G[G.length-1].id], t=a&&z?`${legPlatzText(a).replace(/ · Platz.*$/,"")} · ${a.von===z.bis?"Platz "+a.von:`Platz ${a.von}–${z.bis}`}`:"";
    return `<button type="button" class="leg-r res${kl||""}" data-act="legEdit" data-id="${esc(G[0].id)}" ${zu?"disabled":""}><span class="kz">–</span><span class="bz">${G.length>1?`${G.length} Leerplätze`:"Leerplatz"}${t?`<small class="leg-pl">${esc(t)}</small>`:""}</span></button>`; };
  /* Zeilen mit zusammengefassten Leerplätzen (nur innerhalb einer Reihe) */
  const zeilen=(arr,kl)=>{ let out="", G=[]; const fl=()=>{ if(G.length){ out+=leer(G,kl); G=[]; } };
    arr.forEach(([e,i])=>{ if(e.art==="res"){ const v=G.length&&PL[G[G.length-1].id], p=PL[e.id]; if(v&&p&&v.r!==p.r) fl(); G.push(e); return; } fl(); out+=zeile([e,i],kl); }); fl(); return out; };
  const neu=zu?"":`<div class="leg-neu"><button type="button" data-act="legNeuRcd">${icon("add")}Neuer RCD mit Stromkreisen</button>${legReihen(L).length?`<button type="button" data-act="legRkDlg">${icon("copy")}Reihe kopieren</button>`:""}</div>`;
  if(art==="reihen"){ const idx={}; E.forEach((e,i)=>{ idx[e.id]=i; });
    return `<div class="leg-gl">${legReihen(L).map((r,ri)=>`${legFeldKopf(L,ri)}<div class="leg-ue leg-rh-l">${legReiheName(L,ri)}</div><div class="leg-grp solo">${zeilen(r.alle.map(([e,i])=>[e,i]))}</div>`).join("")}${neu}</div>`; }
  const B=[];
  E.forEach((e,i)=>{ if(e.art==="gr"){ B.push({gr:e}); return; }
    /* RCD-Gruppe steht dort, wo sie anfängt (beim RCD oder seinem ersten Automaten) – wie die Kennzeichnung */
    const blk=r=>{ if(B.some(x=>x.rcd===r)) return; const kids=[]; E.forEach((k,j)=>{ if(k.art==="sk"&&M[k.id]===r.id) kids.push([k,j]); }); B.push({rcd:r,i:E.indexOf(r),kids,last:kids.length?kids[kids.length-1][1]:null}); };
    if(e.art==="rcd"){ blk(e); return; }
    if(e.art==="sk"&&M[e.id]){ const r=byId[M[e.id]]; if(r) blk(r); return; }
    const v=B[B.length-1]; if(v&&v.z) v.z.push([e,i]); else B.push({z:[[e,i]]}); });
  return `<div class="leg-gl">${B.map(b=>b.gr?`<button type="button" class="leg-ue" data-act="legEdit" data-id="${esc(b.gr.id)}" ${zu?"disabled":""}>${esc(b.gr.bez||"Überschrift")}</button>`
    :b.z?`<div class="leg-grp solo">${zeilen(b.z)}</div>`
    :`<div class="leg-grp"><button type="button" class="leg-gk${legWsAktiv(L)&&LEG_WS.id===b.rcd.id?" an":""}" data-act="legEdit" data-id="${esc(b.rcd.id)}" ${zu?"disabled":""}><span class="kz">${esc(legKzA(b.rcd.kz)||"–")}</span><span class="bz">${esc(b.rcd.bez||"Fehlerstromschutzschalter")}${pl(b.rcd)}</span>${b.rcd.schutz?`<span class="sc">${esc(b.rcd.schutz)}</span>`:""}</button>
      ${b.kids.map(k=>zeile(k," kind")).join("")}${zu?"":`<button type="button" class="leg-add" data-act="legNach" data-i="${b.last!=null?b.last:(b.rcd.speist==="links"?b.i-1:b.i)}">${icon("add")}Stromkreis an ${esc(legKzA(b.rcd.kz)||"RCD")}</button>`}</div>`).join("")}
    ${neu}</div>`; }
/* Reihen bilden: Breite je Gerät in TE, „Neue Reihe ab hier“ bricht um */
/* ===== Schienenformat (Max 28.11.2026) =====
   Auf der Hutschiene gibt es keine festen Plätze: Geräte stecken ab dem linken Rastpunkt direkt aneinander, jedes mit seiner echten Breite
   (Hager 17,5 mm, Schneider 18 mm, iEM3150 90 mm). Die Öffnung der Abdeckung ist für 18-mm-Module ausgelegt – Hager univers Z seit 2005:
   216 mm Nutzbreite für 12 TE (Zählerplatzliste West 2024, S. 271). Eine Reihe ist voll, wenn die Millimeter nicht mehr passen.
   Die Kennzeichnung (Platznummern) zählt weiter in TE. */
const LEG_MM_TE=18, LEG_UEBER=32, LEG_HS_ID="asset_dbd1994461c0e19d";   /* Nutzbreite je TE; Schiene ragt links und rechts über die Öffnung hinaus (volta VZ551N: 280 mm für 12 TE) */
const legNutz=L=>(+L.teReihe||12)*LEG_MM_TE;
function legMm(e,L){ if(e.art==="gr") return 0; if(e.katalog&&+e.katalog.widthMm>0) return +e.katalog.widthMm;
  const t=legTE(e,L), a=typeof gkFuerEintrag==="function"&&gkFuerEintrag(e), w=a&&a.dimension&&+a.dimension.width;
  if(w&&e.gk&&a.id===e.gk) return w;   /* fest gewähltes Katalogbild (gk): immer die echte Breite, z. B. INNOZED 27 mm, LINOCUR 79,8 mm (Max 18.12.2026) */
  if(w&&t>=1&&w/t>=16&&w/t<=19) return w;   /* Breite aus dem Katalog, wenn sie zur TE-Zahl passt (16: NEOZED D02 3-polig 81 mm = 4,5 TE, Max 18.12.2026) */
  if(w&&t<1) return w;
  return t*(typeof gkPitch==="function"?gkPitch(L):17.5); }
/* PTU-Klemmen (Pollmann N/PE/A 14-S) dürfen neben den 12 TE auf der Schiene sitzen, unter der Abdeckung (Max 17.12.2026):
   e.rand = "l" | "r" – zählen nicht zur Reihenbreite und stehen in r.li bzw. r.re statt in r.g. r.alle = alles der Reihe, r.von/r.bis = Grenzen in der Liste */
const KL_NAME="PTU-Klemme", KL_JE_SEITE=2;
const legKlName=e=>{ const f=e.farbe||(/pe/i.test(e.bez||"")?"pe":/^\s*a\b|abzweig/i.test(e.bez||"")?"a":"n"); return `${KL_NAME} ${f==="pe"?"PE":f==="a"?"grau":"N"}`; };
/* Farbe des Kennzeichnungsfelds unter der PTU-Klemme */
const legKlFb=e=>/pe|^pe/i.test(e.farbe||"")||!e.farbe&&/pe/i.test(e.bez||"")?"pe":e.farbe==="a"||!e.farbe&&/^\s*a\b|abzweig/i.test(e.bez||"")?"a":"n";
const LEG_KL_F={n:"#0B86CC",pe:"#3E9B2E",a:"#8B9097"}, LEG_KL_T={n:"N",pe:"PE",a:"A"};
const legRandText=e=>e.rand==="l"?"links neben den 12 TE":e.rand==="r"?"rechts neben den 12 TE":"";
function legReihen(L){ const n=+L.teReihe||12, nutz=legNutz(L), R=[]; let r=null, vor=[]; const neu=()=>{ r={te:0,mm:0,g:[],li:[],re:[]}; R.push(r); };
  legE(L).forEach((e,i)=>{ if(e.art==="gr") return; if(e.rand&&e.art==="kl"){ const x=[e,i,legTE(e,L),legMm(e,L)]; if(e.rand==="l") vor.push(x); else { if(!r) neu(); r.re.push(x); } return; } const w=Math.min(legTE(e,L),n), mm=Math.min(legMm(e,L),nutz); if(!r||(e.umbruch||r.mm+mm>nutz+.5)&&r.g.length) neu(); if(vor.length){ r.li.push(...vor); vor=[]; } r.g.push([e,i,w,mm]); r.te+=w; r.mm+=mm; });
  if(vor.length){ if(!r) neu(); r.li.push(...vor); }
  R.forEach(r=>{ if(!r.g.length){ r.g=[...r.li,...r.re]; r.li=[]; r.re=[]; r.g.forEach(x=>{ r.te+=x[2]; r.mm+=x[3]; }); }   /* Reihe nur aus Randklemmen: wie eine normale Reihe behandeln */
    r.alle=[...r.li,...r.g,...r.re]; const I=r.alle.map(x=>x[1]); r.von=Math.min(...I); r.bis=Math.max(...I); });
  return R; }
/* Gezeichneter Verteiler: Geräte schlicht und herstellerneutral, feste Größe (50 px je TE), darunter Beschriftung wie im Streifen */
const LEG_P=50;
/* Gerätebild je Eintrag (Frontansichten aus dem Konfigurator von zaehlerschrank24.de, 92 × 400 px je TE): [Datei, Bild-TE] */
function legBildFuer(e){ const t=legTE(e);
  if(e.art==="rcd") return ["rcd.jpg",4];
  if(e.art==="res") return ["blind1.jpg",1];
  if(e.art==="sk"){ if(+e.pole===3) return t>=4?["fils3.jpg",4]:["ls3.jpg",3]; return t>=2?["fils1.jpg",2]:["ls1.jpg",1]; }
  return ["blind1.jpg",1]; }
const LEG_H=()=>LEG_P*400/92;
/* Hager-Geräte (eigene Bilder, 184 × 800 px je TE, ohne Nennstrom-Aufdruck) nach Artikelnummer:
   [Datei, TE im Bild, Aufdruck x-Anteil, y-Anteil, Anker, Schriftgröße als Anteil der Höhe] */
const LEG_HAGER={"mbs-1p":[1,.53,.362,"middle",.045],"mbs-3p":[3,.183,.385,"middle",.045],
  "mbn-1p":[1,.55,.355,"middle",.045],"mbn-2p":[2,.275,.355,"middle",.045],"mbn-3p":[3,.183,.355,"middle",.045],"mbn-4p":[4,.2,.355,"middle",.045],
  "cds-2p":[2,.97,.30,"end",.034],"cda-2p":[2,.97,.30,"end",.034],"cds-4p":[4,.97,.345,"end",.045],"cda-4p":[4,.97,.345,"end",.045],
  "ads-1pn":[2,.25,.335,"start",.045],"ada-1pn":[2,.22,.335,"start",.045],"adm-4p":[4,.27,.43,"start",.045],"adx-4p":[4,.27,.33,"start",.045]};
/* Oberkante der blauen Hager-Linie im Bild (Pixel von 2000) – alle Geräte werden so verschoben, dass diese Linie
   in einer Flucht liegt wie im echten Verteiler (Mitte der Front auf der Hutschiene). Ohne Linie: Oberkante der Front. */
/* Unterkante der blauen Beschriftungsklappe im Bild – Abstand Linie→Klappe ist bei Hager immer gleich; die Bilder sind aber
   unterschiedlich gestaucht, deshalb wird jedes Bild senkrecht so skaliert, dass beide Kanten bei allen Geräten in einer Flucht liegen. */
const LEG_KAPPE={"ada-1pn":1580,"adm-4p":1546,"ads-1pn":1498,"adx-4p":1443,"cda-2p":1523,"cda-4p":1551,"cds-2p":1543,"cds-4p":1544,"egn100":1505,"egn103":1447,"emn001":1618,"epn510":1728,"eps410b":1655,"erc218":1708,"esc225":1528,"esc425":1644,"esc440":1523,"evn004":1588,"mbn-1p":1445,"mbn-2p":1502,"mbn-3p":1470,"mbn-4p":1527,"mbs-1p":1420,"mbs-3p":1495,"sbn116":1543,"sbn240":1555,"sbn440":1578}, LEG_KAPPE_ABST=990;
const LEG_LINIE={"ada-1pn":532,"adm-4p":640,"ads-1pn":489,"adx-4p":511,"cda-2p":511,"cda-4p":546,"cds-2p":514,"cds-4p":503,"egn100":576,"egn103":539,"egn200":554,"ehn010":470,"emn001":539,"epn510":637,"eps410b":739,"erc218":659,"esc225":548,"esc425":615,"esc440":620,"evn004":602,"ezm100":560,"him402":545,"him404":533,"him406":596,"mbn-1p":452,"mbn-2p":540,"mbn-3p":525,"mbn-4p":550,"mbs-1p":446,"mbs-3p":556,"sbn116":515,"sbn240":575,"sbn440":580,"st303":606}, LEG_LINIE_SOLL=540;
function legHagerBild(e,w){ const m=String(e.mat||"").toUpperCase().replace(/[\s.-]/g,""); let k="";
  if(typeof MAT_GE!=="undefined"){ const g=MAT_GE.find(x=>x[0]===m); if(g) return g[2]===w?{f:"hager/"+m.toLowerCase()+".webp",c:[w,0,0,"middle",0],k:m.toLowerCase()}:null; }
  if(/^M[BC]S/.test(m)) k=w>=3?"mbs-3p":"mbs-1p";
  else if(/^M[BC]N/.test(m)) k=["mbn-1p","mbn-2p","mbn-3p","mbn-4p"][Math.min(4,w)-1];
  else if(/^CDS/.test(m)) k=w>=4?"cds-4p":"cds-2p";
  else if(/^CD/.test(m)) k=w>=4?"cda-4p":"cda-2p";
  else if(/^ADS/.test(m)) k="ads-1pn"; else if(/^ADM/.test(m)) k="adm-4p";
  else if(/^AD/.test(m)) k=w>=4?"adx-4p":"ada-1pn";
  const c=LEG_HAGER[k]; return c&&c[0]===w?{f:"hager/"+k+".webp",c,k}:null; }   /* Höhe eines Geräts im Verhältnis zur Breite */
/* Gerät zeichnen: x = linke Kante, w = Breite in TE, oben bei y0 (Mitte = Hutschiene) */
const vtiPoleSicher=e=>{ const t=`${e.schutz||""} ${e.bez||""}`; return /\b(3|drei)\s?-?\s?(p|pol|polig)\b|drehstrom/i.test(t)?3:/\b(1|ein)\s?-?\s?(p|pol|polig)\b/i.test(t)?1:(+e.te||3); };
function legGeraetBild(e,x,w,y0,P,bild){ if(e.katalog) return gkBild(e,x,y0,P);
  { const ka=typeof gkFuerEintrag==="function"&&gkFuerEintrag(e); if(ka) return gkBildAsset(ka,x,w,y0,P); }   /* Katalogbild, wenn es genau zum Artikel passt (Max 28.11.2026) */
  const H=P*400/92, B=bild||"../bilder/vt/";
  /* NEOZED-Lasttrennschalter im Verteilerfeld (Max 17.12.2026): D02-Elemente statt Blindabdeckung – je Pol ein Element über die ganze Breite */
  if(e.art==="ge"&&/neozed|\bD0[12]\b/i.test(`${e.schutz||""} ${e.bez||""}`)){ const W=w*P, n=Math.max(1,Math.min(4,vtiPoleSicher(e))), ew=W/n, hF=H*.56, y1=y0+H/2-hF/2; let t="";
    for(let i=0;i<n;i++){ const ex=x+i*ew, cx=ex+ew/2, cy=y1+hF*.42, r=Math.min(ew*.36,hF*.2);
      t+=`<rect x="${(ex+1).toFixed(1)}" y="${y1.toFixed(1)}" width="${(ew-2).toFixed(1)}" height="${hF.toFixed(1)}" rx="3" fill="#E9E9E6" stroke="#9A9A9A" stroke-width="1"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="#FAFAF8" stroke="#7A7A7A" stroke-width="1.5"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r*.33).toFixed(1)}" fill="#B9B9B9"/>`; }
    const a=String(e.schutz||e.bez||"").match(/(\d{2})\s?A\b/); return t+`<text x="${(x+W/2).toFixed(1)}" y="${(y1+hF*.86).toFixed(1)}" font-size="${(P*.3).toFixed(1)}" font-weight="800" text-anchor="middle" fill="#2A2D31">D02${a?" "+a[1]+"A":""}</text>`; }
  if(e.art==="ge"&&(e.sonder||!e.mat)){   /* Gerät ohne eigenes Bild (Klingeltrafo, Zwischenzähler …): beschriftete Fläche statt Blindabdeckung */ const W=w*P, hF=H*.62, T=legWrap(e.bez,Math.max(5,Math.round(w*7))).slice(0,4), y1=y0+H/2-hF/2;
    return `<rect x="${x+2}" y="${y1.toFixed(1)}" width="${W-4}" height="${hF.toFixed(1)}" rx="4" fill="#E9ECEE" stroke="#B8BDC2" stroke-width="1"/>${T.map((t,k)=>`<text x="${x+W/2}" y="${(y0+H/2-(T.length-1)*7+k*14+4).toFixed(1)}" font-size="11" font-weight="800" text-anchor="middle" fill="#3B4247">${esc(t)}</text>`).join("")}`; }
  if(e.art==="res"){ const hF=H*.52; return `<rect x="${x+4}" y="${(y0+H/2-hF/2).toFixed(1)}" width="${w*P-8}" height="${hF.toFixed(1)}" rx="3" fill="none" stroke="#A9AEB6" stroke-width="1.5" stroke-dasharray="5 4"/>`; }   /* Leerplatz: kein Gerätebild, keine Blindabdeckung */
  if(e.art==="kl"){ const fb=e.farbe||(/pe/i.test(e.bez||"")?"pe":/^\s*a\b|abzweig/i.test(e.bez||"")?"a":"n"), h=P*717/140; /* farbe geht beim Speichern verloren – Bezeichnung entscheidet; unverzerrt, höher als ein Automat */
    return `<image href="${B}pollmann-${fb==="pe"?"pe":fb==="a"?"a":"n"}14s.png" x="${x}" y="${(y0+H/2-h/2).toFixed(1)}" width="${w*P}" height="${h.toFixed(1)}"/>`; }
  /* Aufdruck: Nennstrom bzw. RCD-Daten */
  const sc=e.art==="rcd"?String(e.schutz||"").replace(/\s*Typ.*$/i,"").replace(/\s*\/\s*/," "):legSchutz(e).replace(/\s*3-polig$/i,"").replace(/\s*FI\/LS.*$/i,"");
  const hb=legHagerBild(e,w);
  if(hb){ const [,fx,fy,an,fs]=hb.c, W=w*P, li=LEG_LINIE[hb.k], ka=LEG_KAPPE[hb.k], sv=li!=null&&ka?LEG_KAPPE_ABST/(ka-li):1, Hs=H*sv,
      yb=li!=null?y0+LEG_LINIE_SOLL/2000*H-li/2000*Hs:y0;
    return `<image href="${B}${hb.f}" x="${x}" y="${yb.toFixed(1)}" width="${W}" height="${Hs.toFixed(1)}" preserveAspectRatio="none"/>`
      +(sc?`<text x="${(x+W*fx).toFixed(1)}" y="${(yb+Hs*fy).toFixed(1)}" font-size="${(H*fs).toFixed(1)}" font-weight="700" text-anchor="${an}" dominant-baseline="middle" fill="#333">${esc(sc.slice(0,e.art==="rcd"?16:8))}</text>`:""); }
  const [f,bt]=legBildFuer(e); let s="";
  if(f==="blind1.jpg"){ for(let k=0;k<w;k++) s+=`<image href="${B}${f}" x="${x+k*P}" y="${y0}" width="${P}" height="${H.toFixed(1)}" preserveAspectRatio="none"/>`; return s; }
  s+=`<image href="${B}${f}" x="${x}" y="${y0}" width="${w*P}" height="${H.toFixed(1)}" preserveAspectRatio="none"/>`;
  /* Aufdruck im weißen Feld */
  if(sc) s+=`<text x="${(x+w*P/2).toFixed(1)}" y="${(y0+H*.72).toFixed(1)}" font-size="${(P*(e.art==="rcd"?.3:w>1?.36:.32)).toFixed(1)}" font-weight="800" text-anchor="middle" fill="#2A2D31">${esc(sc.slice(0,e.art==="rcd"?16:8))}</text>`;
  return s; }
function legGeraet(e,x,w){ return legGeraetBild(e,x,w,0,LEG_P); }
/* Text in schmale Felder umbrechen: zusammengesetzte Wörter an der Wortfuge trennen (Kinder-zimmer), sonst hart, höchstens 3 Zeilen */
const LEG_FUGE=/(zimmer|küche|maschine|licht|steckdosen|dosen|heizung|kanal|erhitzer|pumpe|garage|keller|raum|flur|bad|wohnung|anlage|versorgung|schalter|leuchte|beleuchtung|säule|box|sicherung|steuerung)$/i;
const legWrap=(t,max)=>{ const w=[]; String(t||"").split(/\s+/).filter(Boolean).forEach(x=>{ if(x.length>max){ const m=x.match(LEG_FUGE); if(m&&x.length-m[0].length>=3&&x.length-m[0].length<max){ w.push(x.slice(0,x.length-m[0].length)+"-"); x=x.slice(x.length-m[0].length); } }
    while(x.length>max){ w.push(x.slice(0,max-1)+"-"); x=x.slice(max-1); } w.push(x); });
  const Z=[]; let z=""; w.forEach(x=>{ if((z+" "+x).trim().length>max&&z){ Z.push(z); z=x; } else z=z.endsWith("-")?z+x:(z+" "+x).trim(); }); if(z) Z.push(z);
  return Z.length>3?[...Z.slice(0,2),Z[2].slice(0,max-1)+"…"]:Z; };
function legVtView(L){ const n=+L.teReihe||12, P=LEG_P, R=legReihen(L), zu=L.fertig, K=P/LEG_MM_TE, NZ=legNutz(L), O=Math.max(LEG_UEBER,...R.flatMap(r=>[r.li,r.re].map(A=>A.reduce((s,x)=>s+x[3],0)+3)))*K, B=NZ*K, BG=B+2*O;
  /* Handy: ganze Reihe passt in die Breite (kein seitliches Wischen). Im Bild nur die Kennzeichnung, darunter die Beschriftung als Liste. */
  const mobil=matchMedia("(max-width:599px)").matches, kzF=mobil?19:10.5, kzH=mobil?30:20;
  return R.map((r,ri)=>{ const GH=LEG_H(1), ext=gkExtents({g:r.alle},L,GH), KY=Math.max(GH,ext.bottom)+10, TR=[]; let x=0, hoch=KY+(mobil?kzH+8:64); const g=r.g.map(([e,i,w,mm])=>{ const X=x, Wd=mm*K, sym=mobil?"":legSymFuer(e), z=mobil?[]:legWrap(e.art==="res"?"leer":legOffen(e)?"?":e.bez,w>1?w*8:8), fz=w>1?10.5:z.some(t=>t.length>7)?9:10.5;
        const kz=legKzA(e.kz).slice(0,w>1?16:7), eng=mobil&&kz.length*kzF*.62>Wd-8;
        const ws=legWsAktiv(L), rz=ws&&LEG_WS.rz?legRzSt(L,e):"", an=ws&&!LEG_WS.rz&&kfIstAn(e.id);
        const out=`<g class="leg-dev${an?" an":""}${rz?" rz-"+rz:""}"${ws?` data-act="legWsSel"`:!zu&&e.art==="res"?` data-act="legResRein" data-i="${i}"`:zu||e.art==="kl"?"":` data-act="legProdukt"`} data-id="${esc(e.id)}"><title>${esc([legKzA(e.kz),e.bez,legSchutz(e)].filter(Boolean).join(" · "))}</title>${e.art==="res"?`<rect x="${X}" y="0" width="${Wd}" height="${KY+kzH}" fill="transparent" class="leg-hit"/>`:""}${legGeraet(e,X,mm/LEG_MM_TE)}
          ${an||rz==="ich"||rz==="an"?`<rect x="${X}" y="${Math.min(0,ext.top)}" width="${Wd}" height="${KY-6-Math.min(0,ext.top)}" rx="4" class="${rz==="an"?"leg-rzr":"leg-anr"}"/>`:""}
          ${`<rect x="${X+2}" y="${KY}" width="${Wd-4}" height="${kzH}" rx="${mobil?6:4}" fill="${e.art==="rcd"?"#2F6FD1":e.art==="res"?"#A9AEB6":e.art==="kl"?LEG_KL_F[legKlFb(e)]:"#737A84"}"${an?` style="fill:var(--primary)"`:""}/><text x="${X+Wd/2}" y="${KY+kzH/2+kzF*.36}" font-size="${kzF}" font-weight="800" text-anchor="middle" fill="#fff"${eng?` textLength="${Wd-8}" lengthAdjust="spacingAndGlyphs"`:""}>${esc(kz)}</text>`}
          ${sym?`<g transform="translate(${X+Wd/2-11} ${KY+28})" class="leg-sym">${legSymSvg(sym,22,true)}</g>`:""}
          ${z.map((t,k)=>`<text x="${X+Wd/2}" y="${KY+(sym?66:40)+k*13}" font-size="${fz}" font-weight="600" text-anchor="middle" class="leg-st">${esc(t)}</text>`).join("")}</g>`; if(!mobil) hoch=Math.max(hoch,KY+(sym?66:40)+(z.length-1)*13+10); x+=Wd;
        /* Arbeitsfläche: Trennstelle hinter dem Gerät (Klick setzt die Marke) und die rote Marke selbst */
        const kf=ws&&!zu&&!mobil, trenn=kf?`${ri===0&&r.g[0][1]===i?`<g class="kf-hz" data-act="kfMarke" data-i="${i-1}"><rect x="${X-7}" y="0" width="14" height="${GH}" fill="transparent"/><rect class="kf-hzl" x="${X-2}" y="${GH*.06}" width="4" height="${GH*.88}" rx="2"/></g>`:""}<g class="kf-hz" data-act="kfMarke" data-i="${i}"><rect x="${x-7}" y="0" width="14" height="${GH}" fill="transparent"/><rect class="kf-hzl" x="${x-2}" y="${GH*.06}" width="4" height="${GH*.88}" rx="2"/></g>`:"";
        if(trenn) TR.push(trenn); return out; }).join("");
      const kfM=legWsAktiv(L)&&!zu&&!mobil&&LEG_WS.tab!=="sel"&&!(LEG_WS.marke&&LEG_WS.marke.neu)?(()=>{ if(LEG_WS.ersetz||LEG_WS.zu) return ""; const ST=legStelle(L,LEG_WS.marke), ziel=ST.statt?-9:LEG_WS.marke?LEG_WS.marke.nach:legE(L).length-1; let xx=0, mx=null;
          if(ziel===r.g[0][1]-1&&ri===0) mx=0; r.g.forEach(([e,i,w,mm])=>{ if(ST.statt&&i===ST.i) mx=xx; xx+=mm*K; if(i===ziel) mx=xx+(!ST.statt&&LEG_WS.marke&&LEG_WS.marke.luecke||0)*17.5*K; }); if(mx==null) return "";
          return `<g class="kf-mk"><rect x="${mx-2.5}" y="${GH*.02}" width="5" height="${GH*.96}" rx="2.5"/><rect x="${mx-46}" y="${GH*.02-2}" width="92" height="22" rx="11"/><text x="${mx}" y="${GH*.02+13}" text-anchor="middle" font-size="11.5" font-weight="800">Hier einsetzen</text></g>`; })():"";
      /* PTU-Klemmen links/rechts neben der Öffnung */
      const rand=[[r.li,-r.li.reduce((s,q)=>s+q[3]*K,0)],[r.re,B]].map(([A,x0])=>A.map(([e,i,w,mm])=>{ const X=x0, Wd=mm*K, ws=legWsAktiv(L), an=ws&&kfIstAn(e.id); x0+=Wd;
        return `<g class="leg-dev${an?" an":""}"${ws?` data-act="legWsSel"`:zu?"":` data-act="legEdit"`} data-id="${esc(e.id)}"><title>${esc(`${legKlName(e)} · ${e.bez||""} · ${legRandText(e)}`)}</title>${legGeraet(e,X,mm/LEG_MM_TE)}${an?`<rect x="${X}" y="${Math.min(0,ext.top)}" width="${Wd}" height="${KY-6-Math.min(0,ext.top)}" rx="4" class="leg-anr"/>`:""}<rect x="${X+2}" y="${KY}" width="${Wd-4}" height="${kzH}" rx="${mobil?6:4}" fill="${LEG_KL_F[legKlFb(e)]}"${an?` style="fill:var(--primary)"`:""}/><text x="${X+Wd/2}" y="${KY+kzH/2+kzF*.36}" font-size="${kzF}" font-weight="800" text-anchor="middle" fill="#fff">${LEG_KL_T[legKlFb(e)]}</text>${mobil?"":`<text x="${X+Wd/2}" y="${KY+40}" font-size="9" font-weight="600" text-anchor="middle" class="leg-st">${esc(e.bez||"")}</text>`}</g>`; }).join("")).join("");
      const freiMm=Math.max(0,NZ-r.mm), frei=Math.floor((freiMm+.6)/17.5), last=r.g[r.g.length-1][1], fw=B-x;
      /* jeder freie TE ist ein eigenes Feld: Klick auf das zweite setzt dort ein, davor bleibt eine Lücke (Max 17.12.2026) */
      const fP=17.5*K, fz=mobil?1.35:1, fr=Array.from({length:Math.max(0,frei)},(_,k)=>{ const X=x+k*fP, W=k===frei-1?B-X:fP; return `<g class="leg-frei" ${zu?"":`data-act="${legWsAktiv(L)?"kfMarke":"legNach"}" data-i="${last}" data-l="${k}"`}><title>${k?`Hier einsetzen, ${k} TE davor ${k===1?"bleibt":"bleiben"} frei`:"Hier einsetzen"}</title><rect x="${X+2}" y="${GH*.12}" width="${W-4}" height="${GH*.76}" rx="5" class="leg-fr"/><text x="${X+W/2}" y="${GH/2-18}" font-size="${10*fz}" font-weight="800" text-anchor="middle" class="leg-frt">frei</text>${zu?"":`<text x="${X+W/2}" y="${GH/2+4}" font-size="${16*fz}" font-weight="700" text-anchor="middle" class="leg-frt">+</text>`}</g>`; }).join("");
      /* Hutschiene in Originalmaßen Hager volta VZ551N (Max 28.11.2026): 280 mm lang, 35 mm hoch, Stahl verzinkt, 12 Module.
         Gezeichnet im Strichstil der Feldbilder (helle Fläche, dunkelgraue Kontur, doppelte Linie an der gebördelten Kante),
         Enden auf den Haltern verschraubt, Mittelloch, leichte Kerben an der Kante dort, wo die Öffnung der Abdeckung beginnt und endet.
         Länge = Nutzbreite (12 × 18 mm = 216 mm) + 2 × 32 mm. */
      const SH=35*K, sy=GH/2-SH/2, mm=v=>(v*K).toFixed(1), xL=-O, xR=B+O, KO="#6A6A6A", FL="#EEF0F1";
      const schraube=cx=>`<circle cx="${cx.toFixed(1)}" cy="${GH/2}" r="${mm(3.2)}" fill="#F7F8F9" stroke="${KO}" stroke-width="1"/><path d="M${(cx-1.8*K).toFixed(1)} ${GH/2}H${(cx+1.8*K).toFixed(1)}M${cx.toFixed(1)} ${(GH/2-1.8*K).toFixed(1)}V${(GH/2+1.8*K).toFixed(1)}" stroke="${KO}" stroke-width="1.2"/>`;
      const kerbe=sx=>`<path d="M${(sx-1.6*K).toFixed(1)} ${sy}L${sx} ${(sy+1.8*K).toFixed(1)}L${(sx+1.6*K).toFixed(1)} ${sy}" fill="${FL}" stroke="${KO}" stroke-width="1"/><path d="M${(sx-1.6*K).toFixed(1)} ${sy+SH}L${sx} ${(sy+SH-1.8*K).toFixed(1)}L${(sx+1.6*K).toFixed(1)} ${sy+SH}" fill="${FL}" stroke="${KO}" stroke-width="1"/>`;
      /* Hutschienen-Zeichnung von Max (Rev. 6, 280 × 35 mm, Löcher durchsichtig) liegt im SharePoint wie die Gerätebilder – solange sie dort
         nachweislich fehlt, zeichnen wir die schlichte Schiene selbst */
      const HS=typeof GK_MAP!=="undefined"&&GK_MAP.get(LEG_HS_ID), hsFehlt=!HS||(typeof BSP!=="undefined"&&BSP.liste&&!BSP.liste["/bilder/katalog/"+HS.file]);
      const schiene=!hsFehlt?`<image href="${esc(gkURL(HS))}" x="${xL}" y="${sy}" width="${BG}" height="${SH}" preserveAspectRatio="none"/>${kerbe(0)}${kerbe(B)}`:`<rect x="${xL}" y="${sy}" width="${BG}" height="${SH}" fill="${FL}" stroke="${KO}" stroke-width="1.2"/>
        ${[2.2,3.4,31.6,32.8].map(v=>`<line x1="${xL}" y1="${(sy+v*K).toFixed(1)}" x2="${xR}" y2="${(sy+v*K).toFixed(1)}" stroke="${KO}" stroke-width=".8" opacity=".75"/>`).join("")}
        ${schraube(xL+7*K)}${schraube(xR-7*K)}<circle cx="${(B/2).toFixed(1)}" cy="${(sy+10*K).toFixed(1)}" r="${mm(1.6)}" fill="#FFF" stroke="${KO}" stroke-width="1"/>
        ${kerbe(0)}${kerbe(B)}`;
      /* Beschriftung unter der Reihe (nur Handy): Kennzeichnung, Bezeichnung, Schutz – antippen bearbeitet */
      const leg=mobil?`<div class="leg-rl">${r.g.filter(([e])=>e.art!=="kl").map(([e])=>`<button type="button" class="leg-rl-z${e.art==="rcd"?" rcd":""}" data-act="legEdit" data-id="${esc(e.id)}" ${zu?"disabled":""}><span class="kz">${esc(legKzA(e.kz)||"–")}</span><span class="bz">${e.art==="res"?"leer":e.art==="rcd"?esc(e.bez||"Fehlerstromschutzschalter"):legOffen(e)?"? – noch unbekannt":esc(e.bez||"–")}</span><span class="sc">${esc(legSchutz(e))}</span></button>`).join("")}</div>`:"";
      const wsk=legWsAktiv(L)&&!mobil, M=LEG_WS.marke, pend=wsk&&!zu&&M&&M.neu&&LEG_WS.tab!=="sel"&&(M.nach===last||M.nach<r.g[0][1]&&ri===0&&M.nach===r.g[0][1]-1);
      const pendHtml=`<div class="kf-pend"><span class="kf-pm">Hier einsetzen</span>Neue Reihe – rechts ein Gerät oder eine Vorlage wählen</div>`;
      const reihe=`<div class="leg-reihe" style="width:min(100%,${Math.round(BG*1.45)+28}px)"><div class="leg-rk">${!zu&&R.length>1?`<button type="button" class="leg-rh-griff" aria-label="${legReiheName(L,ri,true)} ziehen zum Verschieben"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><g fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></g></svg></button>`:""}<b class="leg-rk-n">${legReiheName(L,ri)}</b>${typeof zsReiheOrt==="function"&&zsReiheOrt(L,ri)?`<span class="leg-rk-o">· ${esc(zsReiheOrt(L,ri))}</span>`:""}<span>${gkZahl(r.mm<=NZ+.5?Math.min(n,r.te):r.te)} von ${n} TE · ${gkZahl(Math.round(r.mm*10)/10)} von ${NZ} mm</span>${wsk?`<button type="button" class="kf-rm" data-act="kfReihe" data-r="${ri}" title="Reihe …">${icon("more")}</button>`:""}</div><div class="leg-rs"><svg viewBox="${-O} ${Math.min(ext.top,r.alle.some(([e])=>e.art==="kl")?-20:0)} ${BG} ${hoch-Math.min(ext.top,r.alle.some(([e])=>e.art==="kl")?-20:0)}" class="leg-svg" role="img" aria-label="${legReiheName(L,ri,true)}">${schiene}${g}${fr}${rand}${TR.join("")}${typeof kfM==="string"?kfM:""}</svg></div>${leg}</div>`;
      const fk=legFeldKopf(L,ri); return fk+(pend&&M.nach<r.g[0][1]?pendHtml+reihe:pend?reihe+pendHtml:reihe); }).join(""); }
/* Angezeigter Reihenname: Nummer je Feld (zsReiheInfo), lang = mit Feld, wenn der Schrank Reihen in mehreren Feldern hat */
function legReiheName(L,ri,lang){ const i=typeof zsReiheInfo==="function"?zsReiheInfo(L,ri):null; return i?`Reihe ${i.nr}${lang&&i.mehr?" · "+i.feld:""}`:`Reihe ${ri+1}`; }
function legFeldKopf(L,ri){ const i=typeof zsReiheInfo==="function"?zsReiheInfo(L,ri):null; return i&&i.mehr&&i.erste?`<div class="leg-feld">${esc(i.feld)}</div>`:""; }
/* ===== Symbole für Beschriftung (eigene, schlichte Piktogramme, 24er-Raster, Linien) ===== */
const LEG_SYM={
  steckdose:'<circle cx="12" cy="12" r="9"/><circle cx="8.6" cy="12" r="1.3" class="f"/><circle cx="15.4" cy="12" r="1.3" class="f"/>',
  licht:'<path d="M9 17h6M10 20h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  herd:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="2.4"/><circle cx="15.5" cy="8.5" r="2.4"/><circle cx="8.5" cy="15.5" r="2.4"/><circle cx="15.5" cy="15.5" r="2.4"/>',
  backofen:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18"/><rect x="6.5" y="11" width="11" height="7" rx="1"/>',
  spuelmaschine:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 7h16"/><path d="M12 11c-1.6 2-2.4 3.2-2.4 4.2a2.4 2.4 0 0 0 4.8 0c0-1-.8-2.2-2.4-4.2z"/>',
  waschmaschine:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 7h16"/><circle cx="12" cy="14" r="4.5"/>',
  trockner:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 7h16"/><circle cx="12" cy="14" r="4.5"/><path d="M10.5 12.5c1 .8 2 .8 3 0M10.5 15.5c1 .8 2 .8 3 0"/>',
  kuehl:'<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M5 9.5h14M8 5.5v2M8 12.5v3"/>',
  wasser:'<path d="M12 3c-3.5 4.5-5.5 7.5-5.5 10a5.5 5.5 0 0 0 11 0c0-2.5-2-5.5-5.5-10z"/><path d="M12.8 10l-2 3.4h2.6l-2 3.4"/>',
  heizung:'<path d="M6 5v14M10 5v14M14 5v14M18 5v14M4 19h16"/>',
  wp:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="10" cy="12" r="4.5"/><path d="M10 7.5v9M5.5 12h9M17 8v8"/>',
  wallbox:'<rect x="5" y="3" width="10" height="14" rx="2"/><path d="M8 7h4M10 17v2a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4"/><path d="M16.5 12h3v3h-3z"/>',
  pv:'<path d="M5 5h14l2 10H3z"/><path d="M4 10h16M9.7 5l-.7 10M14.3 5l.7 10M12 15v4M8 19h8"/>',
  edv:'<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
  netzwerk:'<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
  klingel:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  rollladen:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 7h16M4 10.5h16M4 14h16"/>',
  aussen:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
  motor:'<circle cx="12" cy="12" r="8.5"/><path d="M8 15.5V8.5l4 4.5 4-4.5v7"/>',
  /* 27.11.2026: weitere Symbole für Streifen und Zeichnung */
  aussenlicht:'<path d="M9.5 18h5M10.5 21h3M12 7a4.5 4.5 0 0 0-2.7 8.1c.4.3.7.8.7 1.3V18h4v-1.6c0-.5.3-1 .7-1.3A4.5 4.5 0 0 0 12 7z"/><path d="M12 2.5v2M5 5l1.4 1.4M19 5l-1.4 1.4M3 11.5h2M19 11.5h2"/>',
  boden:'<path d="M2.5 20h19"/><rect x="5" y="9" width="14" height="8" rx="1.5"/><circle cx="10" cy="13" r="1.1" class="f"/><circle cx="14" cy="13" r="1.1" class="f"/>',
  mikrowelle:'<rect x="2.5" y="5" width="19" height="14" rx="2"/><rect x="5" y="8" width="10" height="8" rx="1"/><path d="M18 8.5v1M18 12v4"/>',
  kaffee:'<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5v3M12.5 3.5v3"/>',
  tv:'<rect x="3" y="7" width="18" height="12" rx="1.5"/><path d="M8.5 3l3.5 4 3.5-4"/>',
  lueftung:'<circle cx="12" cy="12" r="1.8"/><path d="M12 10.2c0-3.2.9-6.7 3.6-6.7 2.3 0 2.6 3.4-1.6 5.6M13.8 12c3.2 0 6.7.9 6.7 3.6 0 2.3-3.4 2.6-5.6-1.6M12 13.8c0 3.2-.9 6.7-3.6 6.7-2.3 0-2.6-3.4 1.6-5.6M10.2 12c-3.2 0-6.7-.9-6.7-3.6 0-2.3 3.4-2.6 5.6 1.6"/>',
  klima:'<path d="M12 2.5v19M4 7l16 10M20 7L4 17"/><path d="M9.5 4L12 6.5 14.5 4M9.5 20L12 17.5l2.5 2.5"/>',
  garage:'<path d="M3 21V9.5L12 4l9 5.5V21"/><path d="M7 21v-8h10v8M7 16h10"/>',
  rauch:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v2.3M12 18.2v2.3"/>',
  knx:'<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/><path d="M9.5 2.5v4M14.5 2.5v4M9.5 17.5v4M14.5 17.5v4M2.5 9.5h4M2.5 14.5h4M17.5 9.5h4M17.5 14.5h4"/>',
  kamera:'<path d="M3 8.5h4l2-3h6l2 3h4V19H3z"/><circle cx="12" cy="13.3" r="3.5"/>',
  sauna:'<path d="M4 20h16M6 20V9h12v11"/><path d="M9 6c-.8-1 .8-2 0-3M12 6c-.8-1 .8-2 0-3M15 6c-.8-1 .8-2 0-3"/>',
  werkstatt:'<path d="M14.5 6.5a4 4 0 0 0-5 5L3.5 17.5l3 3 6-6a4 4 0 0 0 5-5l-2.5 2.5-2-.5-.5-2z"/>',
  /* 18.12.2026: Geräte – Relais/Schütz (Spule + Schließer) und Zeitschaltuhr */
  relais:'<rect x="2.5" y="8" width="7" height="8" rx="1"/><path d="M6 4v4M6 16v4M16 3.5V8M16 20.5V16l3.6-7.5M9.5 12h2.2M13.2 12h2.4"/>',
  uhr:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2.2"/>',
  reserve:'<circle cx="12" cy="12" r="8.5" stroke-dasharray="3.2 2.6"/><path d="M12 8.3v7.4M8.3 12h7.4"/>' };
const LEG_SYM_LISTE=[["steckdose","Steckdose"],["licht","Licht"],["herd","Herd/Kochfeld"],["backofen","Backofen"],["spuelmaschine","Spülmaschine"],["waschmaschine","Waschmaschine"],["trockner","Trockner"],["kuehl","Kühlschrank"],["wasser","Durchlauferhitzer"],["heizung","Heizung"],["wp","Wärmepumpe"],["wallbox","Wallbox"],["pv","PV-Anlage"],["edv","EDV"],["netzwerk","Netzwerk"],["klingel","Klingel"],["rollladen","Rollladen"],["aussen","Außen/Allgemein"],["motor","Motor/Pumpe"],["aussenlicht","Außenlicht"],["boden","Bodensteckdose"],["mikrowelle","Mikrowelle"],["kaffee","Kaffeemaschine"],["tv","TV/Medien"],["lueftung","Lüftung"],["klima","Klima"],["garage","Garage/Tor"],["rauch","Rauchmelder/Alarm"],["knx","KNX/Steuerung"],["relais","Relais/Schütz"],["uhr","Zeitschaltuhr"],["kamera","Kamera/Sicherheit"],["sauna","Sauna"],["werkstatt","Werkstatt"],["reserve","Reserve"]];
const LEG_SYM_WORT=[[/reserve/,"reserve"],[/au(ß|ss)en\s*-?\s*(licht|beleucht|lampe|leuchte)|hof\s*licht|garten\s*licht|wegbeleucht/,"aussenlicht"],[/boden\s*-?\s*(steckd|dose|tank)|bodentank/,"boden"],[/mikrowell/,"mikrowelle"],[/kaffee|espresso/,"kaffee"],[/\btv\b|fernseh|multimedia|medien/,"tv"],[/lüft|lueft|abluft|dunst|ventil/,"lueftung"],[/klima/,"klima"],[/garage|garagentor|torantrieb/,"garage"],[/rauch|alarm|einbruch|brandmeld/,"rauch"],[/\bknx\b|steuerung|\bsps\b|logo|gira|smart/,"knx"],[/kamera|video|überwach/,"kamera"],[/sauna|infrarot/,"sauna"],[/werkstatt|werkbank/,"werkstatt"],[/durchlauf|boiler|warmwasser/,"wasser"],[/wärmepumpe|\bwp\b/,"wp"],[/wallbox|ladest|ladesäule|ladepunkt/,"wallbox"],[/\bpv\b|photovolt|solar|wechselrichter/,"pv"],[/spül/,"spuelmaschine"],[/wasch/,"waschmaschine"],[/trockn/,"trockner"],[/kühl|gefrier/,"kuehl"],[/backofen|ofen/,"backofen"],[/herd|kochfeld/,"herd"],[/heiz/,"heizung"],[/edv|server|computer|\bpc\b/,"edv"],[/netzwerk|router|switch|knx|sat/,"netzwerk"],[/klingel|sprech/,"klingel"],[/roll|jalous|markise/,"rollladen"],[/pumpe|motor|garagentor|tor\b/,"motor"],[/licht|beleucht|lampe/,"licht"],[/relais|stromsto|schütz|schuetz|fernschalt|zeitschalter|eltako/,"relais"],[/schaltuhr|zeituhr/,"uhr"],[/steckd|dose|brüstung/,"steckdose"],[/außen|aussen|garten|allgemein|treppenhaus/,"aussen"]];
/* Geräte (18.12.2026, Max): ein Relais/Schütz/Stromstoß oder eine Uhr bekommt sein Gerätesymbol – nicht das Symbol aus dem Text
   („Relais Treppenhaus“ war vorher ein Haus). Der Automat davor bekommt seins aus „Was“ (z. B. Licht). */
const legSymGeraet=e=>{ if(e.art!=="ge"||typeof kfArtVon!=="function") return ""; const a=kfArtVon(e); return a==="uhr"?"uhr":a==="schuetz"||a==="relais"?"relais":""; };
/* ===== Symbol-Raster im Seitenbereich mit Gruppen + eigene Symbole (Max 18.12.2026) =====
   Eigene Symbole liegen auf dem Gerät (META.symEigene); ein gewähltes eigenes Symbol wandert als Zeichnung (e.symSvg) mit dem Eintrag mit,
   damit es auf jedem Gerät und im Druck erscheint. Eingefügter KI-Code wird gesäubert: nur Formen mit Koordinaten, keine Farben, kein Skript. */
const LEG_SYM_GRUPPEN=[["Allgemein",["steckdose","licht","aussenlicht","boden","aussen","reserve"]],["Küche und Haushalt",["herd","backofen","spuelmaschine","waschmaschine","trockner","kuehl","mikrowelle","kaffee"]],["Haustechnik",["wasser","heizung","wp","lueftung","klima","sauna","rollladen","garage","motor","werkstatt"]],["Energie",["wallbox","pv"]],["Kommunikation und Sicherheit",["edv","netzwerk","tv","klingel","kamera","rauch","knx"]],["Geräte im Verteiler",["relais","uhr"]]];
const legSymEigene=()=>(typeof META!=="undefined"&&Array.isArray(META.symEigene))?META.symEigene:[];
let LEG_SYM_REF=null;
function legSymSync(){ const E=legSymEigene(); if(E===LEG_SYM_REF) return; LEG_SYM_REF=E;
  for(let i=LEG_SYM_LISTE.length-1;i>=0;i--) if(/^e:/.test(LEG_SYM_LISTE[i][0])) LEG_SYM_LISTE.splice(i,1);
  E.forEach(x=>{ LEG_SYM["e:"+x.id]=x.svg; LEG_SYM_LISTE.push(["e:"+x.id,x.name]); }); }
const LEG_SYM_TAGS={path:["d"],circle:["cx","cy","r"],ellipse:["cx","cy","rx","ry"],rect:["x","y","width","height","rx","ry"],line:["x1","y1","x2","y2"],polyline:["points"],polygon:["points"],g:[]};
function legSymSauber(t){ t=String(t||"").trim(); if(!t||t.length>8000) return "";
  const src=/^<svg[\s>]/i.test(t)?t.replace(/^<svg\b/i,'<svg xmlns="http://www.w3.org/2000/svg"').replace(/(<svg[^>]*?)\sxmlns="[^"]*"([^>]*xmlns=)/i,"$1$2"):`<svg xmlns="http://www.w3.org/2000/svg">${t}</svg>`;
  let d; try{ d=new DOMParser().parseFromString(src,"image/svg+xml"); }catch(x){ return ""; } if(!d||d.querySelector("parsererror")) return "";
  const out=[], geh=n=>[...n.children].forEach(c=>{ const tag=c.localName, A=LEG_SYM_TAGS[tag]; if(!A) return; if(tag==="g"){ geh(c); return; }
    const at=A.map(a=>{ const v=c.getAttribute(a); return v!=null&&/^[\d\s.,eE+\-MmLlHhVvCcSsQqTtAaZz]+$/.test(v)?`${a}="${v}"`:""; }).filter(Boolean); if(!at.length) return;
    out.push(`<${tag} ${at.join(" ")}${/(^|\s)f(\s|$)/.test(c.getAttribute("class")||"")?' class="f"':""}/>`); });
  geh(d.documentElement); return out.join(""); }
const legSymAutoName=e=>{ const k=legSymFuer({...e,sym:""}); return k?`Automatisch · ${(LEG_SYM_LISTE.find(x=>x[0]===k)||[])[1]||k}`:"Automatisch"; };
function legSymFuer(e){ if(e.art==="rcd"||e.art==="res") return ""; if(e.sym==="keins") return ""; legSymSync(); if(e.sym&&!LEG_SYM[e.sym]&&e.symSvg){ const v=legSymSauber(e.symSvg); if(v) LEG_SYM[e.sym]=v; } if(e.sym&&LEG_SYM[e.sym]) return e.sym;
  const g=legSymGeraet(e); if(g) return g;
  const b=String(e.bez||"").toLowerCase(); const f=LEG_SYM_WORT.find(([re])=>re.test(b)); return f?f[1]:""; }
const legSymSvg=(k,px,inner)=>{ legSymSync(); const p=LEG_SYM[k]; if(!p) return ""; const g=`<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p.replace(/class="f"/g,'fill="currentColor" stroke="none"')}</g>`;
  return inner?`<svg width="${px}" height="${px}" viewBox="0 0 24 24">${g}</svg>`:`<svg class="leg-symi" width="${px}" height="${px}" viewBox="0 0 24 24" aria-hidden="true">${g}</svg>`; };

/* „Erstellt von“: Mitarbeiter aus dem Team (ohne Büro); ein früher eingetragener Name bleibt wählbar */
const legTeam=()=>team().filter(m=>m.name&&(typeof maStufe!=="function"||maStufe(m).k!=="buero")).map(m=>m.name).sort((a,b)=>a.localeCompare(b,"de"));
function legWerSel(L){ const N=legTeam(), cur=L.ersteller||""; if(cur&&!N.includes(cur)) N.push(cur);
  return `<div class="tf fl"><select id="f_leg_ersteller" data-leg="ersteller" ${L.fertig?"disabled":""}>${["",...N].map(n=>`<option value="${esc(n)}" ${n===cur?"selected":""}>${esc(n||"bitte wählen")}</option>`).join("")}</select><label for="f_leg_ersteller">Erstellt von</label><span class="arr">${icon("drop")}</span></div>`; }
/* Kennzeichnung nach eurem Schema: Reihe.RCD für den RCD, Reihe.RCD.Automat für die Stromkreise darunter
   (F 1.0 = erster RCD, F 1.0.1 / F 1.0.2 = seine Automaten, F 1.1 = zweiter RCD, F 2.0 = erster RCD der zweiten Reihe).
   Zweistellige Automaten (F 1.0.01) nur, wenn die Legende schon so zählt (alte Pläne). */
const legKzTeile=kz=>{ const m=String(kz||"").trim().match(/^(.*?)(\d+(?:\.\d+)*)$/); return m?{vor:m[1],z:m[2].split(".")}:null; };
const legZweistellig=E=>E.some(e=>e.art!=="rcd"&&/\.0\d$/.test(String(e.kz||"").trim()));
function legNaechsteKz(E,i){ for(let j=i;j>=0;j--){ const e=E[j]; if(!e||e.art==="gr"||e.art==="ge"||e.art==="kl"||!e.kz) continue;
    if(LEG_BMK.test(String(e.kz).trim())){ let m=0; E.forEach(x=>{ const t=String(x.kz||"").match(/^-?F\s?(\d+)$/); if(t) m=Math.max(m,+t[1]); }); return `-F${m+1}`; }
    if(e.art==="rcd") return /^(FI|RCD)\s*\d+$/i.test(String(e.kz).trim())?"1":String(e.kz).trim()+(legZweistellig(E)?".01":".1");   /* direkt nach dem RCD: sein erster Automat – bei „FI 2“-Beschriftung zählen die Automaten je FI ab 1 */
    const rb=String(e.kz).trim().match(/^\d+-(\d+)$/); if(rb) return String(+rb[1]+1);
    const t=legKzTeile(e.kz); if(!t) return ""; const l=t.z.length-1, w=t.z[l]; t.z[l]=String(+w+1).padStart(w.length,"0");
    return t.vor+t.z.join("."); }
  return ""; }
/* Nächster RCD in derselben Reihe (F 1.0 → F 1.1) bzw. erster RCD der nächsten Reihe (→ F 2.0) */
function legRcdKz(E,i,neueReihe){ let vor="F ", reihe=1, rcd=-1;
  for(let j=Math.min(i,E.length-1);j>=0;j--){ const e=E[j]; if(!e||e.art==="gr"||e.art==="ge"||e.art==="kl") continue; const t=legKzTeile(e.kz); if(!t) continue;
    vor=t.vor; reihe=+t.z[0]; if(e.art==="rcd"){ rcd=+(t.z[1]||0); break; } if(rcd<0&&t.z.length>=3){ rcd=+t.z[1]; break; } }
  if(neueReihe) return `${vor}${reihe+1}.0`;
  return `${vor}${reihe}.${rcd+1}`; }
function legSkDlg(id,nach,neuArt){ const L=legAkt(); if(!L) return; const E=legE(L), i=id?E.findIndex(x=>x.id===id):-1, e=i>=0?E[i]:null;
  const pos=e?i:nach!=null?nach+1:E.length, art=e?e.art:neuArt||"sk";
  const bmk=E.some(x=>LEG_BMK.test(String(x.kz||"").trim())), v=e||{art,kz:art==="rcd"&&!bmk?legRcdKz(E,pos-1,false):legNaechsteKz(E,pos-1),bez:art==="rcd"?"Fehlerstromschutzschalter":"",schutz:art==="rcd"?"40 A / 30 mA Typ A":"",pole:1};
  legDlg={id:e?e.id:null,pos,art:v.art,pole:String(v.pole||1),auto:e?null:v.kz,te:e&&e.te?String(e.te):"",umbruch:!!(e&&e.umbruch),sym:e&&e.sym||"",speist:e&&e.speist||"",rand:e&&e.rand||""};
  const rcdN=legRcdKz(E,pos-1,false), rcdR=legRcdKz(E,pos-1,true);
  const vorschl=[...new Set(live("legenden").flatMap(x=>legE(x).filter(y=>y.art==="sk"&&y.bez).map(y=>y.bez)))];
  /* Aufgeräumt (03.11.2026): Auswahlfelder statt Chip-Wänden – Art, Raum, Verbraucher, Breite und Symbol als Picker, Absicherung mit Vorschlagsliste, Selteneres unter „Mehr“ */
  const wahl=(k,l,cur,opts,kl)=>`<div class="tf fl${kl?" "+kl:""}"><select id="legW_${k}" data-legw="${k}">${opts.map(([o,t])=>`<option value="${esc(o)}"${String(o)===String(cur)?" selected":""}>${esc(t)}</option>`).join("")}</select><label for="legW_${k}">${l}</label><span class="arr">${icon("drop")}</span></div>`;
  /* 03.11.2026 abends: kein „Mehr“-Klapper mehr; Pole + Breite in einer Zeile, Symbol und „Neue Reihe“ direkt sichtbar.
     Unten nur noch Löschen | Abbrechen · Speichern; Duplizieren, nach oben/unten als eigene Zeile darüber */
  const akt=(act,ic,txt,extra)=>`<button type="button" class="leg-ak" data-act="${act}"${extra||""}>${icon(ic)}<span>${txt}</span></button>`;
  dialog(e?"Zeile bearbeiten":"Neue Zeile",`<div class="fg1 leg-dlg">
      ${wahl("art","Art",v.art,LEG_ART)}
      <div class="row2">${`<div class="leg-nur" data-nicht="gr">${tf("legKz","Kennzeichnung",v.kz||"",{form:true,ph:"z. B. -F3"})}</div>`}
        <div class="leg-nur" data-nicht="gr">${tf("legSchutz","Absicherung",v.schutz||"",{form:true,ph:v.art==="rcd"?"z. B. 40 A / 30 mA Typ A":"z. B. B16",list:v.art==="rcd"?"legRcdListe":"legLsListe"})}</div></div>
      <div class="chips ec-wahl leg-nur${E.some(x=>LEG_BMK.test(String(x.kz||"").trim()))?" leg-weg":""}" data-nur="rcd"><button type="button" class="chip" data-act="legSetz" data-ziel="f_legKz" data-v="${esc(rcdN)}">Nächster RCD: ${esc(rcdN)}</button><button type="button" class="chip" data-act="legSetz" data-ziel="f_legKz" data-v="${esc(rcdR)}">Neue Reihe: ${esc(rcdR)}</button></div>
      <div class="leg-nur" data-nicht="res sk">${tf("legBez",v.art==="gr"?"Überschrift":"Bezeichnung",v.bez||"",{form:true,ph:v.art==="gr"?"z. B. Erdgeschoss":v.art==="rcd"?"Fehlerstromschutzschalter":"z. B. Küche Steckdosen",list:"legBezListe"})}</div>
      ${(()=>{ const Z=v.art==="sk"?legZeilen(v):[], n=Math.max(1,Z.length), zeile=(i,weg)=>`<div class="row2 leg-wz2" ${weg?"hidden":""}>${tf("legWas"+(i||""),"Was",(Z[i]||{}).was||"",{form:true,ph:"z. B. Steckdosen",list:"legWasListe"})}${tf("legWo"+(i||""),"Wo",(Z[i]||{}).wo||"",{form:true,ph:"z. B. Küche rechts",list:"legWoListe"})}</div>`;
        return `<div class="leg-nur" data-nur="sk">${Array.from({length:n+2},(_,i)=>zeile(i,i>=n)).join("")}<button type="button" class="btn-text leg-zplus" data-act="legZPlus">${icon("add")}Weiteres an diesem Automaten</button></div>${datalist("legWasListe",LEG_WAS_VOR)}${datalist("legWoListe",typeof awRaeume==="function"?awRaeume(L):LEG_RAUM)}`; })()}
      <div class="row2 leg-nur" data-nicht="gr"><div class="leg-nur" data-nur="sk">${wahl("pole","Pole",legDlg.pole,[["1","1-polig"],["3","3-polig"]])}</div>${wahl("te","Breite",legDlg.te,[["","automatisch"],["1","1 TE"],["2","2 TE"],["3","3 TE"],["4","4 TE"]])}</div>
      <div class="leg-nur" data-nur="rcd">${wahl("speist","Versorgt",legDlg.speist,[["","Automaten danach (rechts davon)"],["links","Automaten davor (links davon)"]])}</div>
      <div class="leg-nur" data-nur="kl">${wahl("rand","Platz auf der Schiene",legDlg.rand,[["","in der Reihe"],["l","links neben den 12 TE"],["r","rechts neben den 12 TE"]])}</div>
      <div class="leg-nur" data-nicht="gr kl">${wahl("sym","Symbol",legDlg.sym,[["","automatisch"],...LEG_SYM_LISTE,["keins","kein Symbol"]])}</div>
      <button type="button" class="leg-schalt leg-nur" data-nicht="gr" data-act="legNr" aria-pressed="${legDlg.umbruch}"><span>Neue Reihe ab hier</span><span class="schalter${legDlg.umbruch?" an":""}"><i></i></span></button>
      ${e?`<div class="leg-aks">${e.art!=="gr"?akt("legDupl","copy","Duplizieren"):""}${e.art==="sk"&&L._geb?akt("legRech","calc","Berechnen"):""}${akt("legOrd","chev","Nach oben",` data-d="-1" ${i?"":"disabled"}`)}${akt("legOrd","chev","Nach unten",` data-d="1" ${i<E.length-1?"":"disabled"}`)}</div>
      <div class="leg-dupl" id="legDuplW" hidden><span>Wie oft darunter einfügen?</span>${[1,2,3,4,5].map(n=>`<button type="button" class="chip" data-act="legDuplN" data-n="${n}">${n}×</button>`).join("")}<small>Gleiche Absicherung und Pole, ohne Bezeichnung</small></div>`:""}
    </div>${datalist("legBezListe",vorschl)}${datalist("legLsListe",LEG_LS)}${datalist("legRcdListe",LEG_RCD)}`,
    `${e?`<button class="btn-tonal leg-dlg-weg" data-act="legSkDel">${icon("del")}Löschen</button>`:""}<span style="flex:1"></span>
      <button class="btn-text" data-act="cancel">Abbrechen</button>${e?"":`<button class="btn-text" data-act="legSkOk" data-weiter="1" title="Speichern und gleich die nächste Zeile anlegen">Noch einer</button>`}<button class="btn-filled leg-dlg-ok" data-act="legSkOk">Speichern</button>`,{breit:true});
  legArtZeigen(); }
function legArtZeigen(){ const a=legDlg&&legDlg.art; if(!a) return;
  document.querySelectorAll("#dlg .leg-nur").forEach(x=>x.hidden=(x.dataset.nur&&!x.dataset.nur.split(" ").includes(a))||(x.dataset.nicht&&x.dataset.nicht.split(" ").includes(a)));
  const lb=document.querySelector('#dlg label[for="f_legBez"]'); if(lb) lb.textContent=a==="gr"?"Überschrift":"Bezeichnung";
  const bz=document.getElementById("f_legBez"); if(bz) bz.placeholder=a==="gr"?"z. B. Erdgeschoss":a==="rcd"?"Fehlerstromschutzschalter":"z. B. Küche Steckdosen";
  const sc=document.getElementById("f_legSchutz"); if(sc){ sc.placeholder=a==="rcd"?"z. B. 40 A / 30 mA Typ A":"z. B. B16"; sc.dataset.vl=a==="rcd"?"legRcdListe":"legLsListe"; } }
function legSkOk(weiter){ const L=legAkt(); if(!L||!legDlg) return; const F=formVals(), E=legE(L), a=legDlg.art;
  if(a==="gr"&&!F.legBez){ toast("Bitte eine Überschrift eintragen"); return; }
  if(a!=="gr"&&!F.legKz&&!legSchemaNum(E)){ toast("Bitte eine Kennzeichnung eintragen"); return; }
  const r={id:legDlg.id||uid(),art:a,kz:a==="gr"?"":F.legKz,bez:a==="res"?"":a==="rcd"&&!F.legBez?"Fehlerstromschutzschalter":a==="sk"?"":F.legBez,schutz:a==="gr"?"":F.legSchutz,pole:a==="sk"?+legDlg.pole:1,...(legDlg.te&&!(a==="sk"&&+legDlg.pole===3&&+legDlg.te<3)?{te:+legDlg.te}:{}),...(legDlg.umbruch?{umbruch:true}:{}),...(legDlg.sym?{sym:legDlg.sym}:{}),...(a==="rcd"&&legDlg.speist==="links"?{speist:"links"}:{})};
  { const alt=E.find(x=>x.id===r.id); if(alt?.katalog&&(alt.art!==r.art||alt.schutz!==r.schutz||(+alt.pole||1)!==(+r.pole||1))){toast("Technische Daten bitte über Ersetzen im Gerätekatalog ändern.");return;} if(alt?.katalog&&a!=="gr"){r.katalog=gkClone(alt.katalog);if(alt.klemmenProjekt)r.klemmenProjekt=gkClone(alt.klemmenProjekt);r.te=gkTE(r,L);} if(alt&&alt.mat&&alt.schutz===r.schutz&&alt.art===r.art&&(+alt.pole||1)===(+r.pole||1)) r.mat=alt.mat;
    if(alt&&alt.art===r.art&&(alt.schutz||"")===(r.schutz||"")&&(+alt.pole||1)===(+r.pole||1)) ["gk","serie","prod","sonder"].forEach(k=>{ if(alt[k]&&r[k]==null) r[k]=alt[k]; }); }   /* Artikel aus der Materialliste bleibt, solange die Absicherung gleich ist */
  if(a==="sk") legZeilenSetzen(r,Array.from({length:12},(_,i)=>({was:F["legWas"+(i||"")]||"",wo:F["legWo"+(i||"")]||""})));   /* Was + Wo (02.12.2026) */
  let i=E.findIndex(x=>x.id===r.id); legDlg._alt=i>=0?E[i]:null; if(i>=0) E[i]=r; else { E.splice(legDlg.pos,0,r); i=legDlg.pos; }
  if(a==="kl"){ const alt=legDlg._alt; if(alt&&alt.farbe) r.farbe=alt.farbe; if(alt&&alt.rand) r.rand=alt.rand; if((r.rand||"")!==(legDlg.rand||"")&&!legRandSetzen(L,r,legDlg.rand||"")) toast("Dort ist kein Platz mehr"); i=E.indexOf(r); }
  if(weiter==="dupl") return i;
  legSpeichern(L); render();
  if(weiter) legSkDlg(null,i); else closeOverlays(); }
/* Duplizieren: erst die Änderungen im Dialog übernehmen, dann n Kopien direkt darunter – gleiche Art, Absicherung, Pole, Breite, Artikel; Bezeichnung leer */
/* Ende der Gruppe eines RCD: seine Automaten (nicht FI/LS, keine Geräte) folgen direkt – eine Kopie des RCD gehört HINTER sie, sonst würde sie ihm die Automaten wegnehmen */
function legGruppenEnde(E,i){ let j=i; while(j+1<E.length&&!["rcd","gr","ge"].includes(E[j+1].art)&&!legIstRcbo(E[j+1])) j++; return j; }
function legKopien(L,i,n){ const E=legE(L), num=legSchemaNum(E), neu=[]; const q=E[i]; if(q.art==="rcd") i=legGruppenEnde(E,i);
  for(let k=1;k<=n;k++){ const c={id:uid(),art:q.art,kz:num?"":q.art==="rcd"?legRcdKz(E,i+k-1,false):legNaechsteKz(E,i+k-1),bez:q.art==="rcd"?"Fehlerstromschutzschalter":"",schutz:q.schutz||"",pole:q.pole||1,...(q.te?{te:q.te}:{}),...(q.mat?{mat:q.mat}:{}),...(q.gk?{gk:q.gk}:{})}; if(q.katalog)c.katalog=gkClone(q.katalog);if(q.klemmenProjekt)c.klemmenProjekt=gkClone(q.klemmenProjekt);if(q.art==="kl"){ c.bez=q.bez||""; if(q.farbe) c.farbe=q.farbe; if(q.rand&&legRandFrei(L,legReiheVon(L,q.id),q.rand)>0) c.rand=q.rand; } E.splice(i+k,0,c); neu.push(c.id); }
  return neu; }
function legDuplizieren(n){ const L=legAkt(); if(!L||!legDlg) return; const i=legSkOk("dupl"); if(i==null) return; legKopien(L,i,n);
  legSpeichern(L); closeOverlays(); render(); toast(n===1?"Kopie eingefügt":`${n} Kopien eingefügt`); }

/* ---- Reihe kopieren (Max 18.11.2026): gleiche Reihen nicht Gerät für Gerät anlegen.
   Ganze Reihe (RCD, Automaten, Klemmen, Leerplätze – mit Absicherung, Polen, Breite, Artikel) als neue Reihe einsetzen, 1–3×,
   ans Ende oder hinter eine bestimmte Reihe. Nummern laufen weiter (gestuftes Schema: legNummern beim Speichern). Danach Abweichungen einzeln ändern. ---- */
let LEG_RK=null;
function legReiheText(r){ const G=new Map(); r.alle.forEach(([e])=>{ if(e.art==="kl"){ const k=legKlName(e); G.set(k,(G.get(k)||0)+1); return; }
    const k=e.art==="rcd"?`RCD ${e.schutz||""}`.trim():e.art==="res"?"Leerplatz":e.art==="ge"?(e.bez||"Gerät"):`${e.schutz||"?"}${+e.pole===3?" 3-polig":""}`; G.set(k,(G.get(k)||0)+1); });
  return [...G].map(([k,n])=>n>1?`${n} × ${k}`:k).join(" · ")+` · ${r.te} TE`; }
function legRkDlg(){ const L=legAkt(); if(!L) return; const R=legReihen(L); if(!R.length) return;
  if(!LEG_RK||LEG_RK.q>=R.length) LEG_RK={q:0,z:"ende",n:1,bez:false}; const S=LEG_RK, frei=+L.reihen?(+L.reihen-R.length):null;
  const chip=(act,v,t,an)=>`<button type="button" class="chip" data-act="${act}" data-v="${esc(v)}" aria-pressed="${an}">${esc(t)}</button>`;
  dialog("Reihe kopieren",`<div class="lbl" style="margin:0 4px 6px">Welche Reihe?</div>
    <div class="list wahl">${R.map((r,i)=>`<div class="li" role="button" tabindex="0" data-act="legRkQ" data-v="${i}"${S.q===i?' aria-current="true" style="background:var(--sc-highest)"':""}><span class="av">${icon(S.q===i?"check":"copy")}</span><span class="lt"><span class="h">${legReiheName(L,i,true)}${r.g[0]&&r.g[0][0].kz?` · ab ${esc(r.g[0][0].kz)}`:""}</span><span class="s">${esc(legReiheText(r))}</span></span></div>`).join("")}</div>
    <div class="lbl" style="margin:16px 4px 6px">Wohin?</div><div class="chips ec-wahl">${chip("legRkZ","ende","Ans Ende",S.z==="ende")}${R.map((r,i)=>chip("legRkZ",String(i),`Nach ${legReiheName(L,i,true)}`,S.z===String(i))).join("")}</div>
    <div class="lbl" style="margin:16px 4px 6px">Wie oft?</div><div class="chips ec-wahl">${[1,2,3].map(n=>chip("legRkN",String(n),n+"×",S.n===n)).join("")}</div>
    <button type="button" class="leg-schalt" data-act="legRkBez" aria-pressed="${S.bez}" style="margin-top:12px"><span>Bezeichnungen übernehmen</span><span class="schalter${S.bez?" an":""}"><i></i></span></button>
    <p class="sup" style="margin:12px 4px 0">${S.bez?"Bezeichnungen werden mitkopiert.":"Stromkreise kommen als „? – noch unbekannt“, Absicherung, Pole, Breite und Artikel bleiben."}${frei!=null&&S.n>frei?` Achtung: Der Verteiler hat ${L.reihen} Reihen – danach sind es ${R.length+S.n}.`:""}</p>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="legRkOk">${S.n>1?S.n+" Reihen einsetzen":"Reihe einsetzen"}</button>`); }
function legReiheKopieren(L,q,ziel,n,mitBez){ const E=legE(L), R=legReihen(L), src=(R[q]||{alle:[]}).alle.map(([e])=>e), ersterJ=src.findIndex(e=>!e.rand); if(!src.length) return 0; const num=legSchemaNum(E);
  let pos=ziel==="ende"||!R[+ziel]?E.length:R[+ziel].bis+1;
  const nachher=E[pos]; let zahl=0;
  for(let k=0;k<n;k++) src.forEach((e,j)=>{ const c={id:uid(),art:e.art,bez:e.art==="sk"&&!mitBez?"?":e.bez||"",schutz:e.schutz||"",pole:e.pole||1};
    ["te","mat","gk","serie","rand","sym","farbe","katalog","klemmenProjekt","prod"].forEach(f=>{ if(e[f]!=null&&e[f]!=="") c[f]=typeof e[f]==="object"?gkClone(e[f]):e[f]; });
    if(j===Math.max(0,ersterJ)) c.umbruch=true;
    c.kz=num||e.art==="kl"||e.art==="ge"?"":e.art==="rcd"?legRcdKz(E,pos-1,j===0):legNaechsteKz(E,pos-1);
    E.splice(pos,0,c); pos++; zahl++; });
  if(nachher&&nachher.art!=="gr") nachher.umbruch=true;
  return zahl; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="legRk"]'); if(!b) return; const a=b.dataset.act; if(!["legRkDlg","legRkQ","legRkZ","legRkN","legRkBez","legRkOk"].includes(a)) return;
  e.stopImmediatePropagation(); e.preventDefault(); const L=legAkt(); if(!L||L.fertig) return;
  if(a==="legRkDlg"){ LEG_RK=null; legRkDlg(); return; }
  if(a==="legRkQ"){ LEG_RK.q=+b.dataset.v; legRkDlg(); return; }
  if(a==="legRkZ"){ LEG_RK.z=b.dataset.v; legRkDlg(); return; }
  if(a==="legRkN"){ LEG_RK.n=+b.dataset.v; legRkDlg(); return; }
  if(a==="legRkBez"){ LEG_RK.bez=!LEG_RK.bez; legRkDlg(); return; }
  const S=LEG_RK, n=legReiheKopieren(L,S.q,S.z,S.n,S.bez); LEG_RK=null; if(!n) return;
  legSpeichern(L); closeOverlays(); render(); toast(S.n>1?`${S.n} Reihen eingesetzt – Abweichungen jetzt einzeln ändern`:"Reihe eingesetzt – Abweichungen jetzt einzeln ändern"); },true);

/* ---- Wischen in der Liste: nach links = löschen, nach rechts = duplizieren (beides mit „Rückgängig“) ----
   Die Zeile bleibt stehen, nur ihr Inhalt gleitet; dahinter erscheint rot (Mülleimer) bzw. hellrot (Kopie). */
(()=>{ let z=null, sperre=0; const SEL=".leg-r[data-id],.leg-gk[data-id],.leg-rl-z[data-id]";
  const ende=(ok)=>{ if(!z) return; const {el,dx}=z; z=null; el.classList.remove("zieht","sw-l","sw-r"); el.style.removeProperty("--dx");
    if(!ok) return; const L=legAkt(); if(!L||L.fertig) return; const E=legE(L), i=E.findIndex(x=>x.id===el.dataset.id); if(i<0) return; const e=E[i], name=e.kz||e.bez||"Zeile";
    if(dx<0){ E.splice(i,1); legSpeichern(L); render(); toast(`${name} gelöscht`,"Rückgängig",()=>{ const L2=legAkt(); if(!L2) return; legE(L2).splice(Math.min(i,legE(L2).length),0,e); legSpeichern(L2); render(); }); }
    else { const neu=legKopien(L,i,1); legSpeichern(L); render(); toast("Kopie eingefügt","Rückgängig",()=>{ const L2=legAkt(); if(!L2) return; L2.eintraege=legE(L2).filter(x=>!neu.includes(x.id)); legSpeichern(L2); render(); }); } };
  document.addEventListener("pointerdown",ev=>{ const el=ev.target.closest&&ev.target.closest(SEL); if(!el||el.disabled||ev.button>0) return; z={el,x:ev.clientX,y:ev.clientY,dx:0,an:false,w:el.offsetWidth,id:ev.pointerId}; },{passive:true});
  document.addEventListener("pointermove",ev=>{ if(!z||ev.pointerId!==z.id) return; const dx=ev.clientX-z.x, dy=ev.clientY-z.y;
    if(!z.an){ if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){ z=null; return; } if(Math.abs(dx)<12) return; z.an=true; z.el.classList.add("zieht"); try{ z.el.setPointerCapture(ev.pointerId); }catch(e){} }
    z.dx=Math.max(-z.w*.85,Math.min(z.w*.85,dx)); z.el.style.setProperty("--dx",z.dx+"px"); z.el.classList.toggle("sw-l",z.dx<0); z.el.classList.toggle("sw-r",z.dx>0);
    z.el.classList.toggle("bereit",Math.abs(z.dx)>Math.max(80,z.w*.3)); },{passive:true});
  const los=ev=>{ if(!z||ev.pointerId!==z.id) return; if(!z.an){ z=null; return; } sperre=Date.now(); const ok=Math.abs(z.dx)>Math.max(80,z.w*.3); z.el.classList.remove("bereit");
    if(ok&&navigator.vibrate) navigator.vibrate(15); ende(ok&&ev.type==="pointerup"); };
  document.addEventListener("pointerup",los); document.addEventListener("pointercancel",los);
  /* nach dem Wischen kein „Antippen“ hinterher */
  document.addEventListener("click",ev=>{ if(Date.now()-sperre<400&&ev.target.closest&&ev.target.closest(SEL)){ ev.stopPropagation(); ev.preventDefault(); } },true); })();

/* ---- PDF ---- */
async function legPdf(L,art){ const lib=await pdfLib(), d=new lib.jsPDF({unit:"mm",format:"a4"});
  const S=pdfStil(d,{titel:"Verteilerlegende",unter:`Stromkreisübersicht | ${L.titel||"Verteiler"}`,ehw:true,fuss:[L.kunde,L.titel,L.stand&&"Stand "+ecDatum(L.stand)].filter(Boolean).join(" | ")});
  const M=S.M, CW=S.CW, sp=[32,116,34];
  S.kopf(); S.abschnitt("Anlage");
  S.werte([["Kunde",L.kunde],["Verteiler",L.titel],["Anschrift",L.anschrift],["Stand",ecDatum(L.stand)],...(L.netz?[["Netzform",L.netz]]:[])]);   /* „Erstellt von“ bleibt intern in der App, gehört nicht auf den Aushang beim Kunden */
  /* Kontakt groß wie im alten Verteilerplan */
  const qrC=L._geb&&typeof qrMatrix==="function"&&((vtGeb(L._geb)||{verteiler:[]}).verteiler.find(x=>x.id===L._v)||{}).qr;
  S.platz(qrC?30:19); const y=S.y+3, x2=qrC?M+68:M+CW/2;
  if(qrC){ const Mx=qrMatrix(qrC), n=Mx.length, gr=21, z=gr/n, qx=M+CW-gr, qy=y-4; d.setFillColor(0,0,0); Mx.forEach((r,yy)=>r.forEach((on,xx)=>{ if(on) d.rect(qx+xx*z,qy+yy*z,z+0.02,z+0.02,"F"); }));
    d.setFont("helvetica","bold"); d.setFontSize(9); d.setTextColor(20); d.text("Anlage "+qrZeig(qrC),qx+gr/2,qy+gr+4,{align:"center"}); }
  d.setTextColor(20); d.setFont("helvetica","bold"); d.setFontSize(12); d.text("Elektro Irrgang",M,y); d.setTextColor(...[225,29,47]); d.text("Tel. 02291 4878",x2,y);
  d.setFont("helvetica","normal"); d.setFontSize(10); d.setTextColor(40); d.text(pdfT("Hahner Weg 2 | 51545 Waldbröl"),M,y+5.2); d.text(pdfT("Inh. Joachim Irrgang"),M,y+10.2); d.text(pdfT("info@elektro-irrgang.de"),x2,y+5.2); d.text(pdfT("www.elektro-irrgang.de"),x2,y+10.2);
  S.y=y+(qrC?30:20);
  /* Hinweis für den Betreiber – mit E-CHECK-Plakette rechts, wenn ein nächster Termin bekannt ist (Max 27.11.2026: getrennt vom Kontaktblock) */
  const PE=legEcheckDaten(L), pl=!!(PE&&/^\d{4}-\d{2}/.test(PE.naechste||""));
  S.abschnitt("Hinweis für den Betreiber");
  const RCD="Fehlerstromschutzschalter (RCD) alle 6 Monate über die Prüftaste „T“ auslösen. Schaltet der RCD dabei nicht ab, könnte er defekt sein. In diesem Fall bitte Elektro Irrgang informieren.";
  if(pl){ const D=31, g=2.5, tw=CW-D-8; S.platz(D+8); const y0=S.y; /* Plakette mittig zwischen den grauen Balken: Balken „Hinweis“ endet bei y0-5.5, nächster beginnt bei S.y-4.5 */
    legPlakette(d,M+CW-D/2,y0-5.5+g+D/2,PE.naechste,PE.zuletzt,D);
    d.setFont("helvetica","normal"); d.setFontSize(8.5); d.setTextColor(30); const l=d.splitTextToSize(pdfT(RCD),tw); d.text(l,M,y0); let y=y0+l.length*4+3.5;
    d.setFont("helvetica","bold"); d.setFontSize(10); d.setTextColor(...S.NAVY); d.text(pdfT(`Nächster E-Check: ${LEG_MONATE[+PE.naechste.slice(5,7)-1]} ${PE.naechste.slice(0,4)}`),M,y); y+=4.6;
    d.setFont("helvetica","normal"); d.setFontSize(8.5); d.setTextColor(30); const l2=d.splitTextToSize(pdfT(`Die Plakette rechts zeigt den Termin. Bitte rechtzeitig einen Termin mit Elektro Irrgang vereinbaren.${PE.zuletzt?` Letzte Prüfung am ${ecDatum(PE.zuletzt)}.`:""}`),tw); d.text(l2,M,y); y+=l2.length*4;
    S.y=Math.max(y+4,y0+2*g+D-1); }
  else S.text(RCD);
  legPdfStromkreise(d,S,L,art);
  return S.ende(); }
/* Prüfplakette „Nächste Prüfung“ (27.11.2026, Wunsch Chef): auf Seite 1 der Legende, Monat und Jahr digital markiert wie beim Aufkleber.
   Eigene Gestaltung im Irrgang-Stil (kein Nachbau des geschützten E-CHECK-Siegels). Datum: von Hand am Verteiler (L.echeckNaechste)
   oder aus dem letzten abgeschlossenen E-Check der Anlage (Prüfdatum + Frist). Ohne Datum keine Plakette. */
function legEcheckDaten(L){
  if(L.echeckNaechste) return {naechste:L.echeckNaechste,zuletzt:L.echeckZuletzt||""};
  if(typeof live!=="function"||!L.ortId) return null;
  const P=live("echecks").filter(p=>p.ortId===L.ortId&&p.art==="anlage"&&p.status==="fertig"&&p.datum).sort((a,b)=>String(b.datum).localeCompare(String(a.datum)));
  if(!P.length||typeof ecPlus!=="function") return null;
  return {naechste:ecPlus(P[0].datum,P[0].fristM||48),zuletzt:P[0].datum}; }
const LEG_MONATE=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
/* E-CHECK-Plakette (Vorlage von Max, 27.11.2026, Elektro Irrgang ist Innungsfachbetrieb): brand/echeck-plakette.jpg mit unseren Firmendaten,
   Jahreszahlen im unteren Ring entfernt – die setzt die App passend ein. Digital: Monat und Jahr rot hinterlegt, Termin auf der Linie.
   Maße aus der Vorlage (Pixel der 1614er-Fassung, Mitte 807): Ringmitte r=720, Monatswinkel/Jahreswinkel wie gedruckt, Linie bei y=-203. */
const LEG_ECHECK_IMG="<!--ECHECK_PLAKETTE-->";
const LEG_PL_MON=[199.6,210.5,222.5,233.5,245.5,256.5,268.5,280.5,291.5,306,321.4,337.6], LEG_PL_JAHR=[144.5,117,89.5,61.5,34.5];
function legPlakette(d,cx,cy,iso,zuletzt,D=32){ const s=D/1614, rm=720*s, mo=+iso.slice(5,7), jr=+iso.slice(0,4), rot=[225,29,47], rad=g=>g*Math.PI/180;
  try{ d.addImage(LEG_ECHECK_IMG,"JPEG",cx-D/2,cy-D/2,D,D,"echeckPlakette"); }catch(e){ return; }
  /* Schrift entlang des Rings wie im Original: jedes Zeichen einzeln auf dem Kreis, oben von außen lesbar, unten von innen */
  const bogen=(t,thc,oben,fs,farbe)=>{ d.setFont("helvetica","normal"); d.setFontSize(fs); const ch=fs*0.2533, r=oben?rm-ch/2:rm+ch/2;
    const ws=[...t].map(c=>d.getTextWidth(c)), sp=0.15*fs*0.3528/10, gesamt=ws.reduce((a,b)=>a+b,0)+sp*(t.length-1); let off=-gesamt/2; d.setTextColor(...farbe);
    [...t].forEach((c,k)=>{ const mitte=off+ws[k]/2, th=oben?thc+mitte/r*180/Math.PI:thc-mitte/r*180/Math.PI, A=oben?270-th:90-th, a=rad(A);
      const px=cx+r*Math.cos(rad(th)), py=cy+r*Math.sin(rad(th)); d.text(c,px-(ws[k]/2)*Math.cos(a),py+(ws[k]/2)*Math.sin(a),{angle:A}); off+=ws[k]+sp; });
    return gesamt; };
  /* rote Markierung als gebogenes Band mit runden Ecken (Band + vier Kreise an den Ecken) */
  const band=(thc,lang,H)=>{ const ro=rm+H, ri=rm-H, q=H*0.55, P=[], schritt=24, h=lang/rm*180/Math.PI;
    const ring=(r1,r2,t1,t2)=>{ const pts=[]; for(let k=0;k<=schritt;k++){ const t=rad(t1+(t2-t1)*k/schritt); pts.push([cx+r2*Math.cos(t),cy+r2*Math.sin(t)]); }
      for(let k=schritt;k>=0;k--){ const t=rad(t1+(t2-t1)*k/schritt); pts.push([cx+r1*Math.cos(t),cy+r1*Math.sin(t)]); }
      d.lines(pts.slice(1).map((p2,k)=>[p2[0]-pts[k][0],p2[1]-pts[k][1]]),pts[0][0],pts[0][1],[1,1],"F",true); };
    d.setFillColor(...rot);
    const dO=q/ro*180/Math.PI, dI=q/ri*180/Math.PI;
    ring(ri,ro,thc-h+Math.max(dO,dI),thc+h-Math.max(dO,dI));
    ring(ri+q,ro-q,thc-h,thc+h);
    [[ro-q,thc-h+dO],[ro-q,thc+h-dO],[ri+q,thc-h+dI],[ri+q,thc+h-dI]].forEach(([r,t])=>d.circle(cx+r*Math.cos(rad(t)),cy+r*Math.sin(rad(t)),q,"F")); };
  /* Monat: rot hinterlegen, Zahl weiß neu darüber */
  const tm=LEG_PL_MON[mo-1]; d.setFillColor(...rot); d.circle(cx+rm*Math.cos(rad(tm)),cy+rm*Math.sin(rad(tm)),(mo>9?66:52)*s,"F"); bogen(String(mo),tm,true,5.2,[255,255,255]);
  /* Jahre: fünf ab dem Prüfjahr (wie beim Aufkleber), Termin rot hinterlegt */
  const j0=Math.min(Math.max(zuletzt?+String(zuletzt).slice(0,4):jr-4,jr-4),jr);
  /* Band nur so lang, dass zu den roten Trennstrichen (halber Jahresabstand) Luft bleibt */
  const FJ=6, maxH=rm*rad(13.75)-46*s;
  LEG_PL_JAHR.forEach((th,i)=>{ const y=j0+i; if(y===jr){ d.setFont("helvetica","normal"); d.setFontSize(FJ); const w=[...String(y)].reduce((a,c)=>a+d.getTextWidth(c),0)+3*0.15*FJ*0.3528/10; band(th,Math.min(w/2+16*s,maxH),60*s); }
    bogen(String(y),th,false,FJ,[255,255,255]); });
  /* Termin auf die Linie „Nächster Prüftermin“ */
  /* höchstens so breit wie der Strich darunter (591 px der Vorlage) */
  const tt=pdfT(`${LEG_MONATE[mo-1]} ${jr}`), lw=591*s; d.setFont("helvetica","bold"); d.setFontSize(10); const fs=Math.min(10,10*lw/d.getTextWidth(tt));
  d.setFontSize(fs); d.setTextColor(48,48,48); d.text(tt,cx,cy-218*s,{align:"center"}); }
/* Stromkreis-Tabelle – auch im Anlagenpass verwendet.
   Lesbarkeit (Max 18.11.2026: „das müssen auch ältere Leute lesen können“): Darstellungen A1 (bisher), A2 (Mittelding), A3 (größer), LEG_PDF_ART legt fest, welche gilt.
   fs = Schriftgröße (pt), zh = Zeilenhöhe (mm), kh = Kopfhöhe, kf = Kopfschrift, gf = Gruppenschrift, kzF/abF = Kennzeichnung/Absicherung fett, li = Trennlinien statt Zebra */
const LEG_PDF_STILE={a1:{sp:[28,34,26],sp0:[32,34],ob:4,res:.6,fs:8,zh:6,kh:6,kf:8,gf:8.5,kzF:false,abF:false,li:false,farbe:20},
  a2:{sp:[30,38,26],sp0:[33,38],fs:9.25,zh:7,kh:6.75,kf:8.75,gf:9.75,kzF:true,abF:false,li:false,farbe:15},
  a3:{sp:[32,42,26],sp0:[34,42],fs:10.5,zh:8,kh:7.5,kf:9.5,gf:11,kzF:true,abF:false,li:false,farbe:10}};
let LEG_PDF_ART="a2";   /* Max 18.11.2026: A2 gewählt */
function legPdfStromkreise(d,S,L,art){ const T=LEG_PDF_STILE[art||LEG_PDF_ART]||LEG_PDF_STILE.a1, M=S.M, CW=S.CW, PL=legPlaetze(L), mitPl=Object.keys(PL).length>0;
  const q=mitPl?T.sp:T.sp0, sp=[q[0],0,...q.slice(1)]; sp[1]=CW-sp.reduce((x,y)=>x+y,0);
  const ob=T.ob||T.zh*.62, lh=T.fs*.42, resY=T.res!=null?T.res:-lh*.3;   /* Grundlinie in der Zeile, Zeilenabstand bei Umbruch (mm) */
  const plK=p=>p?`R${p.r} · ${p.von===p.bis?p.von:`${p.von}–${p.bis}`}`:"";   /* kurz für die Spalte: „R1 · 5–7“ */
  S.abschnitt("Stromkreise");
  const kz=()=>{ S.y+=T.kh*.66-4; d.setFillColor(...S.NAVY); d.rect(M,S.y-T.kh*.66,CW,T.kh,"F"); d.setTextColor(255); d.setFontSize(T.kf); d.setFont("helvetica","bold"); let x=M+2; ["Kennzeichnung","Bezeichnung","Absicherung",...(mitPl?["Einbauplatz"]:[])].forEach((t,i)=>{ d.text(t,x,S.y); x+=sp[i]; }); S.y+=T.kh; };
  const unten=272-(T.zh-6);
  S.platz(8+T.kh+T.zh); kz(); let zz=0;
  legE(L).forEach(e=>{ if(S.y>unten){ S.seite(); kz(); }
    if(e.art==="gr"){ if(S.y>unten-6){ S.seite(); kz(); } d.setFont("helvetica","bold"); d.setFontSize(T.gf); d.setTextColor(...S.NAVY); d.text(pdfT(e.bez),M+2,S.y+1+(T.zh-6)*.4); d.setDrawColor(...S.LINE); d.setLineWidth(T.li?.4:.2); d.line(M,S.y+2.6+(T.zh-6)*.6,M+CW,S.y+2.6+(T.zh-6)*.6); d.setLineWidth(.2); S.y+=7+(T.zh-6); zz=0; return; }
    d.setFontSize(T.fs); d.setFont("helvetica","normal");
    const B=d.splitTextToSize(pdfT(e.bez||""),sp[1]-3).slice(0,2), ex=(B.length-1)*lh; if(B.length>1&&S.y+ex>unten){ S.seite(); kz(); }
    const oben=S.y-ob;
    if(T.li){ d.setDrawColor(...S.LINE); d.setLineWidth(.3); d.line(M,oben+T.zh+ex,M+CW,oben+T.zh+ex); d.setLineWidth(.2); }
    else if(zz%2){ d.setFillColor(...S.SUNK); d.rect(M,oben,CW,T.zh+ex,"F"); } zz++;
    d.setTextColor(T.farbe); d.setFont("helvetica",T.kzF||e.art==="rcd"?"bold":"normal");
    d.text(pdfT(legKzA(e.kz)),M+2,S.y);
    d.setFont("helvetica",e.art==="rcd"?"bold":"normal");
    if(e.art==="res"){ d.setDrawColor(150); d.setLineWidth(.2); d.line(M+2+sp[0],S.y+resY,M+sp[0]+sp[1]-4,S.y+resY); }
    else d.text(B,M+2+sp[0],S.y,{lineHeightFactor:1.2});
    d.setFont("helvetica",T.abF||e.art==="rcd"?"bold":"normal"); d.text(pdfT(legSchutz(e)),M+2+sp[0]+sp[1],S.y);
    if(mitPl&&PL[e.id]){ d.setFont("helvetica","normal"); d.setTextColor(...(T.li?[60,60,60]:S.GR)); d.text(pdfT(plK(PL[e.id])),M+2+sp[0]+sp[1]+sp[2],S.y); }
    S.y+=T.zh+ex; });
}
async function legPdfMachen(){ const L=legAkt(); if(!L) return; if(!legE(L).length){ toast("Erst Stromkreise anlegen"); return; }
  /* Pflicht: erst QR-Aufkleber, dann Legende – der Code steht dann auch auf dem Ausdruck */
  if(L._geb&&typeof qrPflicht==="function"){ const g=vtGeb(L._geb), v=g&&g.verteiler.find(x=>x.id===L._v); if(v&&!v.qr){ qrPflicht([{g,x:v,art:"vt"}],"die Legende nicht erstellt werden"); return; } }
  toast("PDF wird erstellt …"); let blob; try{ blob=await legPdf(L); }catch(e){ console.error(e); toast("PDF konnte nicht erstellt werden – Internet für die PDF-Bibliothek nötig"); return; }
  /* wie das Prüfprotokoll: lokal ablegen und in den Kundenordner (Pläne und Schaltpläne) hochladen – „Öffnen“ zeigt die abgelegte Datei */
  const k=kundeOf(L.kundeId), datum=ecHeute(), name=bbFs(`${datum} Legende ${L.titel||""}`), vtId=L._v||L.id;
  const x={id:uid(),app:"legende",vtId,vtName:L.titel||"Verteiler",kundeId:k?k.id:"",standortId:L.standortId||"",name,titel:[k&&k.name,L.titel].filter(Boolean).join(" · ")||L.titel||"Verteiler",datum,art:"Verteilerlegende",created:Date.now(),von:who(),size:blob.size};
  try{ const db=await new Promise((res,rej)=>{ const q=indexedDB.open("evse_protokolle"); q.onupgradeneeded=()=>{ const z=q.result; if(!z.objectStoreNames.contains("meta")) z.createObjectStore("meta",{keyPath:"id"}); if(!z.objectStoreNames.contains("blob")) z.createObjectStore("blob"); }; q.onsuccess=()=>res(q.result); q.onerror=()=>rej(q.error); });
    if(db.objectStoreNames.contains("meta")){ const tx=db.transaction(["meta","blob"],"readwrite"); tx.objectStore("meta").put(x); tx.objectStore("blob").put(blob,x.id); await new Promise(ok=>{ tx.oncomplete=ok; tx.onerror=ok; }); } db.close(); }catch(e){}
  /* Stände von früheren Tagen wandern in „Ältere Stände“ (bleiben erhalten – Aufbewahrung wie Prüfprotokolle) */
  if(DB.protokolle) [...DB.protokolle.values()].filter(r=>!r.deleted&&r.app==="legende"&&r.vtId===vtId&&r.datum!==datum&&!r.archiv).forEach(r=>{ r.archiv=true; saveRec("protokolle",r); });
  if(typeof BB_PROT!=="undefined"){ const A=BB_PROT.filter(y=>y.app==="legende"&&y.vtId===vtId&&y.datum!==datum&&!y.archiv); A.forEach(y=>y.archiv=true);
    if(A.length) try{ const db=await new Promise((res,rej)=>{ const q=indexedDB.open("evse_protokolle"); q.onsuccess=()=>res(q.result); q.onerror=()=>rej(q.error); }); if(db.objectStoreNames.contains("meta")){ const tx=db.transaction("meta","readwrite"); A.forEach(y=>tx.objectStore("meta").put(y)); await new Promise(ok=>{ tx.oncomplete=ok; tx.onerror=ok; }); } db.close(); }catch(e){} }
  if(typeof BB_PROT!=="undefined"){ /* gleicher Verteiler, gleicher Tag: die ältere Fassung ersetzen statt doppelt listen */
    const alt=BB_PROT.filter(y=>y.app==="legende"&&y.vtId===vtId&&y.datum===datum); alt.forEach(y=>{ if(typeof bbProtWeg==="function") bbProtWeg(y.id); });
    BB_PROT=BB_PROT.filter(y=>!alt.includes(y)); BB_PROT.push(x); }
  if(typeof bbProtMelden==="function") bbProtMelden(x);
  toast(typeof bbSync==="function"&&bbSync()?"PDF in der Bibliothek abgelegt":"PDF erstellt","Öffnen",()=>bbOeffnen(x.id)); if(DB.protokolle&&!DB.protokolle.has(x.id)) try{ DB.protokolle.set(x.id,{...x}); }catch(e){} render(); return x; }

/* ---- Klicks und Eingaben ---- */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="leg"]'); if(!b||b.disabled) return; e.stopPropagation(); const a=b.dataset.act, L=legAkt();
  if((a==="legEdit"||a==="legNach"||a==="legNeuRcd")&&legWsAktiv(L)&&!b.closest(".leg-ws-r")) return;   /* Arbeitsfläche am PC: Klick wählt aus (eigener Handler weiter unten), kein Fenster */
  switch(a){
  case "legNeu": awNeuStart(b.dataset.kind,b.dataset.id); return;
  case "legZu": legZuDlg(); return;
  case "legZuOk": { if(!L||L._geb) return; const F=formVals(); if(!F.legZuK){ closeOverlays(); return; }
      const z=vtAusLegende(L,F.ecOrt||"k:"+F.legZuK); closeOverlays(); go({v:"vt",g:z.g,id:z.id}); toast("Jetzt ein Verteiler beim Kunden"); return; }
  case "legNeuOk": legNeuOk(); return;
  case "legAuf": { const X=DB.legenden.get(b.dataset.id); if(X&&kundeOf(X.kundeId)&&typeof vtAusLegende==="function"){ const z=vtAusLegende(X,X.ortId||"k:"+X.kundeId); go({v:"vt",g:z.g,id:z.id}); return; } go({v:"legende",id:b.dataset.id}); return; }
  case "legSkNeu": legSkDlg(null,null); return;
  case "legEdit": legSkDlg(b.dataset.id); return;
  case "legArt": { legDlg.art=b.dataset.v; b.parentElement.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",c===b)); legArtZeigen();
      /* neue Zeile: Vorschlag zur Art passend tauschen, solange nichts von Hand eingetragen ist */
      const f=document.getElementById("f_legKz"), Lx=legAkt(); if(f&&Lx&&legDlg.auto!=null&&f.value.trim()===legDlg.auto){ const E=legE(Lx);
        legDlg.auto=legDlg.art==="rcd"?legRcdKz(E,legDlg.pos-1,false):legNaechsteKz(E,legDlg.pos-1); f.value=legDlg.auto; f.parentElement.classList.toggle("fl",!!f.value); }
      return; }
  case "legPole": legDlg.pole=b.dataset.v; b.parentElement.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",c===b)); return;
  case "legTe": legDlg.te=b.dataset.v; b.parentElement.querySelectorAll('[data-act="legTe"]').forEach(c=>c.setAttribute("aria-pressed",c===b)); return;
  case "legZPlus": { const z=document.querySelector("#dlg .leg-wz2[hidden]"); if(z){ z.hidden=false; const i=z.querySelector("input"); if(i) i.focus(); } if(!document.querySelector("#dlg .leg-wz2[hidden]")) b.hidden=true; return; }
  case "legNr": { legDlg.umbruch=!legDlg.umbruch; b.setAttribute("aria-pressed",legDlg.umbruch); const sw=b.querySelector(".schalter"); if(sw) sw.classList.toggle("an",legDlg.umbruch); return; }
  case "legSym": legDlg.sym=b.dataset.v; b.parentElement.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",c===b)); return;
  case "legAnsicht": if(b.dataset.v==="verteiler") META.legAnsicht="verteiler"; else { META.legAnsicht="liste"; if(b.dataset.v==="reihen"||b.dataset.v==="fi") META.legListe=b.dataset.v; } metaSave(); render(); return;
  /* Katalog mit Marken und Bildern statt nur Formular (Max 18.11.2026); „Ohne Produkt eintragen“ führt im Katalog zum Formular */
  case "legNach": if(typeof awGeraetStart==="function"&&!L.fertig){ awGeraetStart({nach:+b.dataset.i,luecke:+b.dataset.l||0,tab:"ls"}); return; } legSkDlg(null,+b.dataset.i); return;
  case "legResRein": if(typeof awGeraetStart==="function"&&!L.fertig) awGeraetStart({nach:+b.dataset.i,statt:true,tab:"ls"}); return;
  case "legNeuRcd": if(typeof awGeraetStart==="function"&&!L.fertig){ awGeraetStart({tab:"rcd"}); return; } legSkDlg(null,legE(L).length-1,"rcd"); return;
  case "legEcDlg": { if(!L||L.fertig) return; const auto=legEcheckDaten({...L,echeckNaechste:""}), cur=(L.echeckNaechste||(auto?auto.naechste:"")).slice(0,7);
    dialog("Nächster E-Check",`<p class="sup" style="margin:0 0 12px">Steht als Termin auf der E-CHECK-Plakette der Legende (Monat und Jahr werden markiert).${auto?` Aus dem letzten E-Check der Anlage: ${esc(LEG_MONATE[+auto.naechste.slice(5,7)-1])} ${esc(auto.naechste.slice(0,4))}.`:""}</p>
      <div class="fg1">${tf("legEcM","Monat und Jahr",cur,{form:true,type:"month",ph:"JJJJ-MM"})}</div>`,
      `${L.echeckNaechste?`<button class="btn-text" data-act="legEcWeg">${auto?"E-Check-Termin nehmen":"Entfernen"}</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="legEcOk">Übernehmen</button>`); return; }
  case "legEcOk": { if(!L) return; const v=String(formVals().legEcM||"").trim(), m=v.match(/^(\d{4})-(\d{2})/);
    if(!m||+m[2]<1||+m[2]>12){ toast("Bitte Monat und Jahr wählen"); return; } L.echeckNaechste=`${m[1]}-${m[2]}-01`; legSave(L); closeOverlays(); render(); toast("Termin für die Plakette gespeichert"); return; }
  case "legEcWeg": { if(!L) return; L.echeckNaechste=""; legSave(L); closeOverlays(); render(); return; }
  case "legOpt": { if(!L) return; L[b.dataset.k]=+b.dataset.v; legSave(L); render(); return; }
  case "legOptS": { if(!L) return; L[b.dataset.k]=b.dataset.v; legSave(L); render(); return; }
  case "legSetz": { const f=document.getElementById(b.dataset.ziel); if(f){ f.value=b.dataset.v; f.parentElement.classList.add("fl"); } return; }
  case "legWort": { const f=document.getElementById("f_legBez"); if(!f) return; const w=b.dataset.v, t=f.value.trim();
      f.value=!t?w:t.split(/\s+/).includes(w)?t:t+" "+w; f.parentElement.classList.add("fl"); return; }
  case "legSkOk": legSkOk(!!b.dataset.weiter); return;
  case "legDupl": { const w=document.getElementById("legDuplW"); if(w){ w.hidden=!w.hidden; if(!w.hidden) w.scrollIntoView({block:"nearest",behavior:"smooth"}); } return; }
  case "legDuplN": legDuplizieren(+b.dataset.n||1); return;
  case "legSkDel": { if(!L||!legDlg) return; L.eintraege=legE(L).filter(x=>x.id!==legDlg.id); legSpeichern(L); closeOverlays(); render(); return; }
  case "legOrd": { if(!L||!legDlg) return; const E=legE(L), i=E.findIndex(x=>x.id===legDlg.id), j=i+(+b.dataset.d); if(i<0||j<0||j>=E.length) return;
      [E[i],E[j]]=[E[j],E[i]]; legSpeichern(L); render(); legSkDlg(legDlg.id); return; }
  case "legPdf": legPdfMachen(); return;
  case "legEti": LEG_ETI_AUS=new Set(); legEtiDlg(); return;
  case "legEtiReihe": { const n=+b.dataset.v; if(LEG_ETI_AUS.has(n)) LEG_ETI_AUS.delete(n); else LEG_ETI_AUS.add(n); legEtiDlg(); return; }
  case "legEtiAlle": { if(b.dataset.v==="1") LEG_ETI_AUS=new Set(); else { const L0=legAkt(); LEG_ETI_AUS=new Set(L0?legEtiStreifen(L0).map(st=>st.nr):[]); } legEtiDlg(); return; }
  case "legRech": if(legDlg&&legDlg.id) legRechDlg(legDlg.id); return;
  case "legRechQs": { if(!LR) return; LR.qs=+b.dataset.v; b.parentElement.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",c===b)); legRechZeigen(); return; }
  case "legRechOk": legRechOk(); return;
  case "legRechZur": { const id=LR&&LR.id; LR=null; if(id) legSkDlg(id); return; }
  case "legEtiW": { if(!L) return; const k=b.dataset.k, w=k==="inh"?b.dataset.v:+b.dataset.v; L.eti={...legEtiSauber(L.eti),[k]:w}; if(k!=="te"){ LEG_ETI[k]=w; legEtiMerken(); } legSave(L); if(b.closest("#dlg")) legEtiDlg(); else render(); return; }
  case "legEtiTeilen": case "legEtiLaden": if(L) legEtiAusgeben(L,a==="legEtiTeilen"); return;
  case "legAbschliessen": { if(!L) return; (async()=>{ const x=await legPdfMachen(); if(!x) return; const L2=legAkt(); if(!L2) return; L2.fertig=true; legSave(L2); render(); toast("Abgeschlossen – PDF liegt beim Kunden","Öffnen",()=>bbOeffnen(x.id)); })(); return; }
  case "legPdfAuf": if(typeof bbOeffnen==="function") bbOeffnen(b.dataset.id); return;
  case "legFertig": { if(!L) return;
    if(b.dataset.v==="1"&&L._geb&&typeof qrPflicht==="function"){ const g=vtGeb(L._geb), v=g&&g.verteiler.find(x=>x.id===L._v); if(v&&!v.qr){ qrPflicht([{g,x:v,art:"vt"}],"der Verteiler nicht abgeschlossen werden"); return; } }
    L.fertig=b.dataset.v==="1"; legSave(L); render(); toast(L.fertig?"Abgeschlossen":"Wieder in Arbeit"); return; }
  case "legTab": nav.tab=b.dataset.v; closeOverlays(); render(); scrollTo(0,0); return;
  case "legDelAsk": confirmDlg(L&&legIstVt(L)?"Verteiler löschen?":"Legende löschen?",L&&L._geb?`„${L.titel}“ mit allen RCDs und Stromkreisen löschen? Messwerte früherer Prüfungen zu diesen Stromkreisen werden dann nicht mehr zugeordnet.`:`„${L&&L.titel||"Verteiler"}“ mit allen Zeilen löschen?`,"Löschen","legDelOk"); return;
  case "legDelOk": { if(!L) return; if(L._geb){ const g=vtGeb(L._geb); if(g){ L.eintraege=[]; vtSchreiben(L); const g2=vtGeb(L._geb); g2.verteiler=g2.verteiler.filter(v=>v.id!==L._v); ecGebSpeichern(g2); } go(vtZuruck(L._geb)); toast("Verteiler gelöscht"); return; }
      L.deleted=true; saveRec("legenden",L); go(legZuruck(L)); toast(legIstVt(L)?"Verteiler gelöscht":"Legende gelöscht"); return; }
  } },true);
document.addEventListener("change",e=>{ const el=e.target; if(el.id==="f_legZuK"){ const f=document.getElementById("legOrtFeld"); if(f) f.innerHTML=ecOrtFeld(el.value); return; }
  if(!el.dataset||!el.dataset.leg) return; const L=legAkt(); if(!L) return;
  const k=el.dataset.leg, v=el.value.trim(); if((L[k]||"")===v) return; L[k]=v; if(k==="stand") legSave(L); else legSpeichern(L);
  if(k==="titel"){ const t=document.querySelector("#topTitle span"); if(t) t.textContent=v||"Verteiler"; } });

/* Picker im Fenster „Zeile bearbeiten“ */
document.addEventListener("change",ev=>{ const s=ev.target; if(!s||!s.dataset||!s.dataset.legw||!legDlg) return; const k=s.dataset.legw, v=s.value;
  if(k==="art"){ legDlg.art=v; legArtZeigen(); const f=document.getElementById("f_legKz"), Lx=legAkt();
    if(f&&Lx&&legDlg.auto!=null&&f.value.trim()===legDlg.auto){ const E=legE(Lx); legDlg.auto=v==="rcd"?legRcdKz(E,legDlg.pos-1,false):legNaechsteKz(E,legDlg.pos-1); f.value=legDlg.auto; f.parentElement.classList.toggle("fl",!!f.value); } return; }
  if(k==="raum"||k==="was"){ if(!v) return; const f=document.getElementById("f_legBez"); if(f){ const t=f.value.trim(); f.value=!t?v:t.split(/\s+/).includes(v)?t:t+" "+v; f.parentElement.classList.add("fl"); } s.value=""; return; }
  if(k==="pole"){ legDlg.pole=v; if(v==="3"&&+legDlg.te&&+legDlg.te<3){ legDlg.te=""; const t=document.getElementById("legW_te"); if(t) t.value=""; } } else if(k==="te") legDlg.te=v; else if(k==="sym") legDlg.sym=v; else if(k==="speist") legDlg.speist=v; else if(k==="rand") legDlg.rand=v; });

/* Schrankbild ein-/ausblenden (vor allem am Handy) – gilt für Zählerschrank- und Verteilerbild, je Gerät gemerkt */
const legBildAn=()=>!(META&&META.schrankBildAus);
const legBildKnopf=()=>`<button type="button" class="ab-ic zs-bild-um${legBildAn()?" offen":""}" data-act="legBildUm" aria-label="${legBildAn()?"Bild ausblenden":"Bild einblenden"}" title="${legBildAn()?"Bild ausblenden":"Bild einblenden"}">${icon("chev")}</button>`;
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="legBildUm"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  META.schrankBildAus=legBildAn(); metaSave(); render(); },true);

/* Feld „Eingespeist aus“ – im Reiter Verteiler (UV) bzw. Zählerschrank (HV) */
function legVonFeld(L){ if(!L||!L._geb) return ""; const g=vtGeb(L._geb), v=g&&g.verteiler.find(x=>x.id===L._v); if(!g||!v) return ""; const A=g.verteiler.filter(x=>x.id!==v.id);
  if(!A.length) return ""; return `<div class="tf fl leg-von"><select id="f_leg_von" ${L.fertig?"disabled":""}><option value="">– direkt (Hausanschluss / Zähler) –</option>${A.map(x=>`<option value="${esc(x.id)}" ${x.id===v.vonVId?"selected":""}>${esc(x.name||"Verteiler")}</option>`).join("")}</select><label for="f_leg_von">Eingespeist aus</label><span class="arr">${icon("drop")}</span></div>`; }
/* „Eingespeist aus“ im Verteiler: steht am Verteiler im Gebäude (vonVId), nicht in der Legende */
document.addEventListener("change",ev=>{ const s=ev.target; if(!s||s.id!=="f_leg_von") return; const L=legAkt(); if(!L||!L._geb) return; const g=vtGeb(L._geb), v=g&&g.verteiler.find(x=>x.id===L._v); if(!v) return;
  const neu=s.value||""; let x=neu&&g.verteiler.find(y=>y.id===neu), n=0; while(x&&n++<30){ if(x.id===v.id){ toast("Ein Verteiler kann nicht aus sich selbst gespeist werden"); s.value=v.vonVId||""; return; } x=x.vonVId&&g.verteiler.find(y=>y.id===x.vonVId); }
  if(neu) v.vonVId=neu; else delete v.vonVId; v.updated=Date.now(); ecGebSpeichern(g); toast(neu?`Eingespeist aus ${(g.verteiler.find(y=>y.id===neu)||{}).name||"Verteiler"}`:"Direkt eingespeist"); });

/* Verteilertyp wählen (Unterverteiler): Hager volta UP (VU…NC) / AP (VA…CN) mit 1–5 Reihen à 12 TE, sonst „anderer Typ“ */
/* Gewerbe-/Industrieschrank-Karte (26.11.2026): Foto/Modell oder freie Daten, Zustand, Einspeisung und Sammelschiene */
function gwKarte(L){ const g=L.gw||{}, m=typeof gwMod==="function"?gwMod(g):null, u=m?gwBild(m):"", zu=L.fertig, B=L.bst||{};
  const zst=B.bestand?`Bestand${bjText(B.baujahr)?" · "+bjText(B.baujahr):""}`:"Neu gesetzt";
  const zeile=(t,w)=>w?`<div class="gw-z"><span>${esc(t)}</span><b>${esc(w)}</b></div>`:"";
  return `<section class="card zs-karte zs-k-schrank"><h3>Schrank</h3>
    <div class="zs-kopf">${u?`<span class="zs-kfoto"><img src="${esc(u)}" alt="" loading="lazy" onerror="this.parentNode.remove()"></span>`:""}<span class="zs-kt"><b>${esc(gwName(g))}</b><small>${esc(gwKurz(g)||"Noch keine Maße eingetragen")}</small><span class="zs-chip${B.bestand?" bst":""}">${esc(zst)}</span></span></div>
    <div class="qa-row zs-qa">${zu?"":`<button type="button" class="qa" data-act="gwDaten"><span class="qa-ic">${icon("edit")}</span><span>Daten</span></button><button type="button" class="qa" data-act="uvBestand"><span class="qa-ic">${icon(B.bestand?"zsSchrank":"add")}</span><span>${B.bestand?"Bestand":"Neu / Bestand"}</span></button>`}</div>
    <div class="gw-daten-l">${zeile("Einspeisung",g.einsp)}${zeile("Sammelschiene",g.schiene&&g.schiene!=="keine"?g.schiene:g.schiene)}${zeile("Reihen",g.reihen||(m&&m.n)?`${g.reihen||m.n} à 12 TE`:"")}</div>
    ${B.bestand?`<button type="button" class="zs-zp" data-act="uvBestand" ${zu?"disabled":""}><span class="zs-zn zs-bst">${icon("zsSchrank")}</span><span class="zs-zt"><b>Bestand – was erneuert wurde</b><small>${esc(uvArbListe(B).join(" · ")||"Noch nichts als erneuert eingetragen")}</small></span>${icon("chev")}</button>`:""}
    ${legVonFeld(L)}</section>`; }
function gwDatenDlg(){ const L=legAkt(); if(!L) return; const g=L.gw||{}, m=gwMod(g);
  dialog("Daten zum Schrank",`<div class="fg1 gw-daten">${m?`<p class="sup" style="margin:0">${esc(gwName(g))} · ${esc(gwKurz(g))}</p>`:""}${gwDatenHtml(g)}</div>`,
    `${m?`<button class="btn-text" data-act="gwFrei">Maße frei eintragen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="gwDatenOk">Speichern</button>`,{breit:true}); }
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act="gwDaten"],[data-act="gwDatenOk"],[data-act="gwFrei"]'); if(!b||b.disabled) return; ev.stopPropagation(); ev.preventDefault();
  const L=legAkt(); if(!L) return; const a=b.dataset.act;
  if(a==="gwDaten"){ gwDatenDlg(); return; }
  if(a==="gwFrei"){ const g=L.gw||{}; L.gw={...g,typ:"frei",hnr:""}; gwDatenDlg(); return; }
  const g=gwDatenLesen({...(L.gw||{})}); ["einsp","schiene","ip","reihen"].forEach(k=>{ const an=document.querySelector(`#dlg [data-act="gwChip"][data-k="${k}"][aria-pressed="true"]`); if(!an&&document.querySelector(`#dlg [data-act="gwChip"][data-k="${k}"]`)) delete g[k]; });
  L.gw=Object.fromEntries(Object.entries(g).filter(([k,v])=>v!==""&&v!=null)); if(g.reihen) L.reihen=+g.reihen; legSave(L); closeOverlays(); render(); toast("Gespeichert"); },true);

/* Modell wechseln: Montage oben umschalten, Modell als Foto-Kachel antippen (wie „Schrank wechseln“) */
let UVT_MO=null;
function uvTypDlg(){ const L=legAkt(); if(!L) return; const M=uvMasse(L), frei=!M.modell||L.typFrei, mo=UVT_MO||L.montage||"up";
  const F=uvModellFenster(mo,frei?"frei":(mo===(L.montage||"up")?M.n:0),"uvTypOk",!!(L.bst&&L.bst.bestand));
  dialog("Modell wechseln",`<div class="knx-seg uvt-seg">${Object.entries(UV_MONT).map(([k,t])=>`<button type="button" data-act="uvTypMo" data-v="${k}" aria-pressed="${mo===k}">${t}</button>`).join("")}</div><div class="uvt-inhalt">${F.inhalt}</div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>`,{breit:true}); }
function uvBestandDlg(){ const L=legAkt(); if(!L) return; const B=L.bst||{}, A=B.arbeiten||{};
  dialog("Neu oder Bestand?",`<div class="knx-seg zs-zst">${[["neu","Neu gesetzt"],["bestand","Bestand"]].map(([v,t])=>`<button type="button" data-act="zsZstW" data-v="${v}" aria-pressed="${(B.bestand?"bestand":"neu")===v}">${t}</button>`).join("")}</div>
    <div id="zsBstTeil"${B.bestand?"":" hidden"}><p class="sup" style="margin:12px 0">Der Verteiler bleibt – Material ist nur, was ihr erneuert habt.</p>
      ${bjFeld("uvBj",B.baujahr)}
      <div class="aw-lbl" style="margin-top:14px">Was haben wir gemacht?</div><div class="zs-arb">${UV_ARB.map(([k,t])=>`<button type="button" data-act="zsArbW" data-k="${k}" aria-pressed="${!!A[k]}">${esc(t)}</button>`).join("")}</div>
      <div class="fg1" style="margin-top:12px">${tf("uvArbT","Sonstiges (mit ; trennen)",B.arbeitenText||"",{form:true,ph:"z. B. Hutschiene ergänzt"})}</div></div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="uvBestandOk">Speichern</button>`,{breit:true}); }
function uvBestandOk(){ const L=legAkt(); if(!L) return; const F=formVals(), b=document.querySelector('#dlg [data-act="zsZstW"][aria-pressed="true"]'), best=!!b&&b.dataset.v==="bestand";
  if(best){ const A={}; document.querySelectorAll('#dlg [data-act="zsArbW"][aria-pressed="true"]').forEach(x=>A[x.dataset.k]=true); L.bst={bestand:true,baujahr:bjWert("uvBj"),arbeiten:A,arbeitenText:F.uvArbT||""}; }
  else delete L.bst;
  legSave(L); closeOverlays(); render(); toast(best?"Als Bestand gespeichert":"Als neu gesetzt gespeichert"); }
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act="legNrAbd"]'); if(!b||b.disabled) return; ev.stopPropagation(); ev.preventDefault();
  const L=legAkt(); if(!L) return; const an=!legVoltaNr(L); if(L.art==="hv"){ if(an) L.nrAbdeckung=true; else delete L.nrAbdeckung; } else if(an) delete L.nrAbdeckung; else L.nrAbdeckung=false;
  if(!an) legE(L).forEach(e=>{ if(legBmkArt(e)&&LEG_NUM.test(String(e.kz||""))) e.kz=""; });
  legSave(L); render(); toast(an?"Nummern wie auf der Abdeckung":"Eigenes Nummernschema"); },true);
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act="uvTyp"],[data-act="uvTypOk"],[data-act="uvTypMo"],[data-act="uvBestand"],[data-act="uvBestandOk"]'); if(!b||b.disabled) return; ev.stopPropagation(); ev.preventDefault();
  const a=b.dataset.act; if(a==="uvTyp"){ UVT_MO=null; uvTypDlg(); return; } if(a==="uvTypMo"){ UVT_MO=b.dataset.v; uvTypDlg(); return; }
  if(a==="uvBestand"){ uvBestandDlg(); return; } if(a==="uvBestandOk"){ uvBestandOk(); return; }
  const L=legAkt(); if(!L) return;
  if(b.dataset.v==="frei"){ L.typFrei=true; if(UVT_MO) L.montage=UVT_MO; } else { L.typFrei=false; L.reihen=+b.dataset.v; L.montage=b.dataset.mo||UVT_MO||L.montage||"up"; L.teReihe=12; }
  UVT_MO=null; legSave(L); closeOverlays(); render(); toast("Modell übernommen"); },true);

/* ===== Beschriftungsstreifen für den Brother P-touch: je Reihe ein Streifen, je Gerät ein Block so breit wie das Gerät =====
   Nutzt die Vorlage „Verteiler“ der Pro Label Tool-App (wie die Patchfeld-Streifen in der Netzwerkprüfung: ecLbxs, ecEtiSvg). */
/* 27.11.2026 (Max): Band nur 12/18/24 mm, Standard 18 mm; Text entweder Bezeichnung oder Kennzeichnung (beides zusammen sah schlecht aus);
   Breite je TE folgt den Einbaugeräten: Schneider 18 mm, Hager/ABB 17,5 mm – von Hand je Anlage änderbar. */
const LEG_BAENDER=[12,18,24];
const legEtiSauber=v=>{ const o={...(v||{})}; if(o.band!=null&&!LEG_BAENDER.includes(+o.band)) delete o.band; if(o.inh&&!["bez","kz","symbez","sym"].includes(o.inh)) delete o.inh; return o; };
/* Symbole auf dem Streifen (27.11.2026): „Symbol + Text“ (ab 18 mm) oder „Nur Symbol“ – dieselben Piktogramme wie in der Zeichnung (LEG_SYM, e.sym, geraten aus der Bezeichnung).
   Ohne Symbol (z. B. FI) steht im Feld die Bezeichnung. */
const legSym=e=>legSymFuer(e);
const LEG_ETI={inh:"bez",band:18};
try{ const v=legEtiSauber(JSON.parse(localStorage.getItem("irrgang_legeti")||"null")); delete v.te; Object.assign(LEG_ETI,v); }catch(e){}
const legGerTe=L=>/schneider/i.test(String(L&&L.gerHerst||""))?18:17.5;
/* Einstellungen je Anlage (v.eti), sonst die zuletzt gewählten dieses Geräts; Breite je TE folgt dem Verteiler (teMm), wenn dort gesetzt */
let LE=LEG_ETI;
const legEtiCfg=L=>{ LE={...LEG_ETI,te:legGerTe(L),...(L&&[17.5,18].includes(+L.teMm)?{te:+L.teMm}:{}),...legEtiSauber(L&&L.eti)}; if(LE.inh==="symbez"&&+LE.band<18) LE.inh="sym"; return LE; };
const legSymModus=()=>LE.inh==="sym"||LE.inh==="symbez";
const legEtiMerken=()=>{ try{ localStorage.setItem("irrgang_legeti",JSON.stringify({inh:LEG_ETI.inh,band:LEG_ETI.band})); }catch(e){} };
/* Text eines Geräts auf dem Streifen – ohne Sonderzeichen, die nicht jede Druckerschrift hat */
function legEtiText(e){ if(e.art==="kl") return ""; if(e.art==="res") return LE.inh==="kz"?legKzA(e.kz):"leer";   /* Reserve = eingebauter Automat, leerer Platz = „leer“ (Max 17.12.2026) */
 
  const kz=legKzA(e.kz);   /* volta-Bereich auf dem Streifen mit Leerzeichen: „1 - 4“ (Max 27.11.2026) */
  const bez=e.art==="rcd"?(e.bez&&!/^fehlerstrom/i.test(e.bez)?e.bez:("FI "+String(e.schutz||"").replace(/\s*Typ.*$/i,"").replace(/\s*\/\s*/," ")).trim())
    :legOffen(e)?"":String(e.bez||"").trim();
  if(legSymModus()) return "";
  const t=LE.inh==="kz"?kz:bez;
  /* „und“ wird auf dem Streifen zu „&“ (Max 27.11.2026) – spart Platz */
  return t.replace(/\s*·\s*/g," ").replace(/[→–]/g,"-").replace(/\s+(und|u\.)\s+/gi," & ").replace(/\s*\+\s*/g," & ").replace(/\s+/g," ").trim(); }
/* Streifen je Reihe: Blöcke = Geräte (Breite in TE), freie Plätze am Ende als ein leerer Block, damit der Streifen über die ganze Reihe geht */
/* Textsatz (27.11.2026, Max): eine Schriftgröße für den ganzen Streifen, höchstens zwei Zeilen, lange Wörter an Wortfugen getrennt
   („Außen-/beleuchtung“, „Steckdose/Boden“) – nichts wird mehr einzeln zusammengestaucht. Gilt für Vorschau, Text-Felder und Symbol-Bilder gleich. */
const LEG_FUGEN=["beleuchtung","steckdosen","steckdose","maschine","heizung","anlage","pumpe","verteiler","zimmer","küche","garage","garten","terrasse","keller","schrank","raum","halle","büro","flur","leuchte","lampe","erhitzer","speicher","geräte","gerät","anschluss","versorgung","platz","einfahrt","eingang","werkstatt","technik","station","kammer","haus","wand","decke","bereich","seite","fenster","licht","boden","dose","bad","tor"];
let LEG_MESS=null;
const legBreite=(t,fs)=>{ if(!LEG_MESS){ LEG_MESS=document.createElement("canvas").getContext("2d"); LEG_MESS.font="700 100px Arial, Helvetica, sans-serif"; } return LEG_MESS.measureText(t).width/100*fs; };
function legTrennWort(w){ const l=w.toLowerCase(); let best=null; const nimm=p=>{ if(p<3||l.length-p<3) return; const d=Math.abs(p-l.length/2); if(!best||d<best.d) best={p,d}; };
  const h=w.indexOf("-"); if(h>0&&h<w.length-1) return [w.slice(0,h+1),w.slice(h+1)];
  LEG_FUGEN.forEach(f=>{ let p=l.indexOf(f,1); while(p>0){ nimm(p); nimm(p+f.length); p=l.indexOf(f,p+1); } });
  if(!best){ const V=/[aeiouäöüy]/; for(let p=3;p<=l.length-3;p++) if(V.test(l[p-1])&&!V.test(l[p])&&!V.test(l[p+1]||"")) nimm(p+1); }
  if(!best) for(let p=3;p<=l.length-3;p++) nimm(p);
  return best?[w.slice(0,best.p)+"-",w.slice(best.p)]:null; }
/* Möglichkeiten, einen Text auf 1–2 Zeilen zu setzen */
function legSatzWege(t){ const W=[[t]], w=t.split(" ").filter(Boolean);
  for(let i=1;i<w.length;i++) W.push([w.slice(0,i).join(" "),w.slice(i).join(" ")]);
  w.forEach((x,i)=>{ const z=legTrennWort(x); if(z) W.push([[...w.slice(0,i),z[0]].join(" "),[z[1],...w.slice(i+1)].join(" ")]); });
  return W; }
/* größte Schrift (mm), mit der der Text ins Feld passt, und die Zeilen dazu */
function legSatz(t,bMm,hMm,maxZ,fsMax){ let best={fs:0,z:[t]};
  legSatzWege(t).filter(z=>z.length<=maxZ).forEach(z=>{ const fsB=Math.min(...z.map(x=>bMm*.92/Math.max(.01,legBreite(x,1)))), fsH=hMm/(z.length*1.12), fs=Math.min(fsB,fsH,fsMax);
    if(fs>best.fs+.05||(Math.abs(fs-best.fs)<=.05&&z.length<best.z.length)) best={fs,z}; });
  return best; }
function legSetzZeilen(t,bMm,fs,maxZ){ const W=legSatzWege(t).filter(z=>z.length<=maxZ).filter(z=>z.every(x=>legBreite(x,fs)<=bMm*.92+.01)); return (W[0]||[t]); }
function legEtiStreifen(L){ legEtiCfg(L); const n=+L.teReihe||12, B=EC_BAND[LE.band]||EC_BAND[18], sym=legSymModus();
  const hFeld=(B.hoehe-3.4)/2.835, bFeld=w=>(LE.te*2.83428*w-2.7)/2.835;   /* druckbarer Bereich je Feld in mm (wie in der Brother-Vorlage) */
  return legReihen(L).map((r,ri)=>{ const M=[], S=[]; r.g.forEach(([e,,w])=>{ M.push(w); const k=sym?(e.art==="res"?"":legSym(e)):"";
      const text=sym?(LE.inh==="symbez"||!k?legEtiTextBez(e):""):legEtiTextRoh(e); S.push({id:e.id,sym:k,text}); });
    let frei=n-r.te; while(frei>0){ const w=Math.min(frei,9); M.push(w); S.push(null); frei-=w; }
    /* einheitliche Schrift: kleinste „passende“ Größe aller Felder */
    const nurText=s=>s&&s.text&&!s.sym, mitSym=s=>s&&s.text&&s.sym;
    const maxZ=s=>mitSym(s)?(+LE.band>=18?2:1):2, hTxt=s=>mitSym(s)?hFeld*.5:hFeld*.92, fsMax=LE.inh==="sym"?hFeld*.3:hFeld*.5;
    let fs=fsMax; S.forEach((s,i)=>{ if(s&&s.text) fs=Math.min(fs,legSatz(s.text,bFeld(M[i]),hTxt(s),maxZ(s),fsMax).fs); });
    fs=Math.max(fs,1.6); S.forEach((s,i)=>{ if(s&&s.text) s.zeilen=legSetzZeilen(s.text,bFeld(M[i]),fs,maxZ(s)); });
    const T=S.map(s=>!sym&&s&&s.text?s.zeilen.join("\n"):"");
    const p={band:LE.band,block:LE.te,anzahl:T.length,mult:M,trenn:"LINE",vertikal:false,umkehren:false,drucker:"PT-E560BT",schrift:Math.round(fs*2.835*10)/10};
    return {nr:ri+1,te:n,p,T,S,mm:n*LE.te,fs,klein:fs<2.3}; }).filter(st=>st.T.length<=50); }
function legEtiTextBez(e){ const i=LE.inh; LE.inh="bez"; const t=legEtiText(e); LE.inh=i; return t; }
function legEtiTextRoh(e){ const i=LE.inh; LE.inh=i==="kz"?"kz":"bez"; const t=legEtiText(e); LE.inh=i; return t; }
/* Ein Feld als SVG: Symbol oben + Text unten, nur Symbol oder nur Text – Maße in mm des Streifens, fs = Schrift des Streifens */
function legEtiFeldSvg(s,x,w,H,fs){ if(!s||(!s.sym&&!s.text)) return ""; const Z=s.zeilen||(s.text?[s.text]:[]), mitT=Z.length>0;
  const gr=s.sym?Math.min(mitT?H*.42:H*.56,w*.62):0, tH=Z.length*fs*1.12, cy=mitT?(H-gr-tH-H*.04)/2:(H-gr)/2;
  const sym=s.sym&&LEG_SYM[s.sym]?`<svg x="${(x+w/2-gr/2).toFixed(2)}" y="${cy.toFixed(2)}" width="${gr.toFixed(2)}" height="${gr.toFixed(2)}" viewBox="0 0 24 24"><g fill="none" stroke="#000" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${LEG_SYM[s.sym].replace(/class="f"/g,'fill="#000"')}</g></svg>`:"";
  const y0=s.sym?cy+gr+H*.04:(H-tH)/2;
  return sym+Z.map((z,k)=>`<text x="${(x+w/2).toFixed(2)}" y="${(y0+fs*(k+.86)*1.12).toFixed(2)}" font-size="${fs.toFixed(2)}" font-weight="700" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" fill="#000">${esc(z)}</text>`).join(""); }
function legEtiSymSvg(st,klein){ const p=st.p, m=p.mult, H=+p.band, W=m.reduce((a,x)=>a+x*p.block,0), B=EC_BAND[p.band]||EC_BAND[18], k=H/((B.hoehe-3.4)/2.835); let x=0, g="";
  st.S.forEach((s,i)=>{ const w=m[i]*p.block; if(i) g+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#222" stroke-width=".25"/>`; g+=legEtiFeldSvg(s,x,w,H,st.fs*k*.92); x+=w; });
  return `<svg class="ec-eti-svg" viewBox="-.5 -.5 ${W+1} ${H+1}" width="100%" style="max-width:${klein?"100%":Math.round(W*3.2)+"px"}"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff" stroke="#222" stroke-width=".35"/>${g}</svg>`; }
const legEtiVorschau=(st,klein)=>legEtiSymSvg(st,klein);
/* Druckbild je Feld: SVG → Canvas (300 dpi) → Schwarz/Weiß → BMP; Größe exakt wie das Zellenfeld der Brother-Vorlage */
function legEtiBmp(s,wPt,hPt,fsMm){ return new Promise(ok=>{ const k=300/72, W=Math.max(8,Math.round(wPt*k)), H=Math.max(8,Math.round(hPt*k));
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>${legEtiFeldSvg(s,0,W,H,fsMm/25.4*300)}</svg>`;
  const img=new Image(); img.onload=img.onerror=()=>{ const c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,W,H); try{ x.drawImage(img,0,0); }catch(e){}
    /* 1-Bit-BMP (Palette schwarz/weiß) – klein und genau das, was der Drucker kann */
    const d=x.getImageData(0,0,W,H).data, zeile=Math.ceil(W/32)*4, off=62, gr=off+zeile*H, b=new Uint8Array(gr), v=new DataView(b.buffer);
    b[0]=66; b[1]=77; v.setUint32(2,gr,true); v.setUint32(10,off,true); v.setUint32(14,40,true); v.setInt32(18,W,true); v.setInt32(22,H,true); v.setUint16(26,1,true); v.setUint16(28,1,true); v.setUint32(34,zeile*H,true); v.setInt32(38,11811,true); v.setInt32(42,11811,true); v.setUint32(46,2,true);
    b[58]=b[59]=b[60]=255; /* Farbe 0 = schwarz (54–57), Farbe 1 = weiß */
    for(let yy=0;yy<H;yy++){ const o=off+(H-1-yy)*zeile; for(let xx=0;xx<W;xx++){ const i=(yy*W+xx)*4; if((d[i]+d[i+1]+d[i+2])/3>=160) b[o+(xx>>3)]|=0x80>>(xx&7); } }
    ok(b); };
  img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg); }); }
async function legEtiBilder(st){ if(!legSymModus()||!st.S) return []; const B=[];
  for(let i=0;i<st.S.length;i++){ const s=st.S[i]; if(!s||(!s.sym&&!s.text)) continue; const M=ecLbxBildMass(st.p,i); B.push({i,datei:`Object${B.length+1}.bmp`,daten:await legEtiBmp(s,M.w,M.h,st.fs)}); } return B; }
const legEtiChip=(k,v,t)=>`<button type="button" class="chip" data-act="legEtiW" data-k="${k}" data-v="${v}" aria-pressed="${String(LE[k])===String(v)}">${t}</button>`;
const legEtiWahl=()=>`<div class="leg-eti-opt">
    <div class="leg-eti-z"><span class="lbl">Text</span><div class="chips">${legEtiChip("inh","bez","Bezeichnung")}${legEtiChip("inh","kz","Kennzeichnung")}${+LE.band<18?`<button type="button" class="chip" disabled title="Erst ab 18 mm Band">Symbol + Text</button>`:legEtiChip("inh","symbez","Symbol + Text")}${legEtiChip("inh","sym","Nur Symbol")}</div></div>
    ${legSymModus()?`<button type="button" class="leg-sym-b" data-act="legSymDlg">${icon("edit")}<span>Symbole je Stromkreis anpassen</span></button>`:""}
    <div class="leg-eti-z"><span class="lbl">Band</span><div class="chips">${LEG_BAENDER.map(b=>legEtiChip("band",b,b+" mm")).join("")}</div></div>
    <div class="leg-eti-z"><span class="lbl">Breite je TE</span><div class="chips">${legEtiChip("te",17.5,"17,5 mm · Hager / ABB")}${legEtiChip("te",18,"18 mm · Schneider")}</div></div></div>`;
function legEtiKarte(L){ if(typeof ecLbxs!=="function"||!legE(L).some(e=>e.art!=="gr")) return ""; const ST=legEtiStreifen(L); if(!ST.length) return "";
  return `<section class="card leg-eti-k"><h3>Beschriftungsstreifen</h3>
    <div class="leg-eti-v">${legEtiVorschau(ST[0],true)}</div>
    ${legEtiWahl()}
    <p class="meta">${ST.length===1?"Ein Streifen":`${ST.length} Streifen, je Reihe einer`} für den Brother P-touch · jedes Feld so breit wie das Gerät darunter. Gilt für diese Anlage.${legVoltaNr(L)?" Die Nummern stehen schon auf der volta-Abdeckung – Streifen mit Bezeichnung ins freie Feld unter der Reihe kleben.":""}</p>
    <button type="button" class="leg-eti-b" data-act="legEti">${icon("tag")}<span>Streifen drucken</span></button></section>`; }
/* Auswahl beim Drucken (Max 16.12.2026): je Reihe an-/abwählen, damit nicht immer alle Streifen kommen. Gilt nur für den offenen Dialog. */
let LEG_ETI_AUS=new Set();
const legEtiGewaehlt=ST=>ST.filter(st=>!LEG_ETI_AUS.has(st.nr));
function legEtiDlg(){ const L=legAkt(); if(!L) return; const ST=legEtiStreifen(L), nW=legEtiGewaehlt(ST).length;
  dialog("Beschriftungsstreifen",`<p class="ec-sub">Für die <b>Brother Pro Label Tool</b>-App (P-touch, z. B. PT-E560BT), Vorlage „Verteiler“.</p>
    ${legEtiWahl()}
    <div class="leg-eti-wk"><span class="lbl">Drucken · ${nW} von ${ST.length} Streifen</span>${ST.length>1?`<button type="button" class="btn-text" data-act="legEtiAlle" data-v="${nW===ST.length?0:1}">${nW===ST.length?"Keine":"Alle"}</button>`:""}</div>
    <div class="chips leg-eti-rw">${ST.map(st=>`<button type="button" class="chip" data-act="legEtiReihe" data-v="${st.nr}" aria-pressed="${!LEG_ETI_AUS.has(st.nr)}">${legReiheName(L,st.nr-1,true)}</button>`).join("")}</div>
    <div class="ec-baender leg-eti-l">${ST.map(st=>`<div class="ec-bd leg-eti-r${LEG_ETI_AUS.has(st.nr)?" aus":""}" data-act="legEtiReihe" data-v="${st.nr}" role="button" tabindex="0" aria-pressed="${!LEG_ETI_AUS.has(st.nr)}"><div class="ec-bd-k">${legReiheName(L,st.nr-1,true)} · ${st.te} TE · ${ecEtiMm(st.p,st.mm)} × ${st.p.band} mm${LEG_ETI_AUS.has(st.nr)?" · wird nicht gedruckt":""}</div><div class="leg-eti-v">${legEtiVorschau(st)}</div></div>`).join("")}</div>
    ${ST.some(st=>st.klein)?`<p class="ec-hinweis">${icon("warn")}<span>Die Schrift wird sehr klein, weil ein Text auch zweizeilig kaum ins Feld passt. Bezeichnung kürzen, breiteres Band oder „Nur Symbol“ wählen.</span></p>`:""}
    <p class="meta" style="margin:8px 4px 0">Alle Felder einer Reihe in derselben Schriftgröße, lange Bezeichnungen zweizeilig. Je Reihe kommt eine Datei.</p>
    <details class="ec-eti-hilfe"><summary>So druckst du in der App</summary><ol><li>„Teilen“ tippen und „Pro Label Tool“ wählen – oder herunterladen und in der App unter „Öffnen“ laden.</li><li>Blöcke, Breiten und Texte sind schon eingestellt, nur noch drucken.</li><li>Streifen am Anfang der Reihe ansetzen – freie Plätze am Ende bleiben leer.</li></ol></details>`,
    `${/android/i.test(navigator.userAgent)?`<button class="btn-text" data-act="ecEtiApp">App öffnen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button><button class="btn-text" data-act="legEtiLaden">Herunterladen</button><button class="btn-text" data-act="legEtiTeilen">Teilen</button>`,{breit:true}); }
async function legEtiAusgeben(L,teilen){ const alle=legEtiStreifen(L), ST=document.querySelector("#dlg:not([hidden]) .leg-eti-l")?legEtiGewaehlt(alle):alle; if(!ST.length){ toast(alle.length?"Keine Reihe ausgewählt":"Nichts zu beschriften"); return; }
  const F=await Promise.all(ST.map(async st=>{ const name=bbFs(`${L.titel||"Verteiler"} ${legReiheName(L,st.nr-1,true).replace(/ · /g," ")}`); return new File([ecLbxs(name,st.p,st.T,await legEtiBilder(st))],name+".lbxs",{type:"application/octet-stream"}); }));
  if(teilen&&navigator.canShare&&navigator.canShare({files:F})){ try{ await navigator.share({files:F,title:F.length===1?F[0].name:`Beschriftung ${L.titel||""}`.trim()}); return; }catch(e){ if(e&&e.name==="AbortError") return; } }
  F.forEach((f,i)=>setTimeout(()=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(f); a.download=f.name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500); },i*400));
  const was=F.length===1?"Brother-Datei":`${F.length} Brother-Dateien`; toast(teilen?`Teilen geht hier nicht – ${was} heruntergeladen`:`${was} heruntergeladen`); }

/* Symbole je Stromkreis: Zeile antippen klappt die Auswahl auf; „Raten“ nimmt wieder den Vorschlag aus der Bezeichnung */
let LSYM_OFFEN="";
function legSymDlg(){ const L=legAkt(); if(!L) return; legEtiCfg(L); const E=legE(L).filter(e=>e.art==="sk");
  const ic=k=>k?legSymSvg(k,26,true):`<span class="leg-sym-ic leer"></span>`;
  dialog("Symbole",`<div class="leg-sym-l">${E.map(e=>{ const k=legSym(e), auf=LSYM_OFFEN===e.id;
    return `<button type="button" class="leg-sym-z${auf?" auf":""}" data-act="legSymZ" data-id="${esc(e.id)}"><span class="leg-sym-ic">${ic(k)}</span><span class="lt"><b>${esc([legKzA(e.kz),legEtiTextBez(e)||"Stromkreis"].filter(Boolean).join(" · "))}</b><small>${esc(k?(LEG_SYM_LISTE.find(x=>x[0]===k)||[,k])[1]:"kein Symbol")}${e.sym?"":" · automatisch"}</small></span>${icon(auf?"close":"chev")}</button>
      ${auf?`<div class="leg-sym-g">${LEG_SYM_LISTE.map(([s,t])=>`<button type="button" class="leg-sym-w" data-act="legSymW" data-id="${esc(e.id)}" data-v="${s}" aria-pressed="${k===s}"><span class="leg-sym-ic">${ic(s)}</span><small>${esc(t)}</small></button>`).join("")}<button type="button" class="leg-sym-w" data-act="legSymW" data-id="${esc(e.id)}" data-v="keins" aria-pressed="${e.sym==="keins"}"><span class="leg-sym-ic">${ic("")}</span><small>Keins</small></button><button type="button" class="leg-sym-w" data-act="legSymW" data-id="${esc(e.id)}" data-v="" aria-pressed="false"><span class="leg-sym-ic">${icon("refresh")}</span><small>Automatisch</small></button></div>`:""}`; }).join("")}</div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="legSymFertig">Fertig</button>`,{breit:true}); }
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act="legSymDlg"],[data-act="legSymZ"],[data-act="legSymW"],[data-act="legSymFertig"]'); if(!b) return; ev.stopPropagation(); ev.preventDefault();
  const L=legAkt(); if(!L) return; const a=b.dataset.act;
  if(a==="legSymDlg"){ LSYM_OFFEN=""; legSymDlg(); return; }
  if(a==="legSymFertig"){ closeOverlays(); render(); return; }
  if(a==="legSymZ"){ LSYM_OFFEN=LSYM_OFFEN===b.dataset.id?"":b.dataset.id; legSymDlg(); return; }
  const e=legE(L).find(x=>x.id===b.dataset.id); if(!e) return; if(b.dataset.v) e.sym=b.dataset.v; else delete e.sym; LSYM_OFFEN=""; legSave(L); legSymDlg(); },true);

/* ===== Stromkreis-Rechner: Spannungsfall, Abschaltbedingung (Zs), max. Länge, Belastbarkeit – und Vergleich mit dem letzten Messwert =====
   Vereinfachte Rechnung wie in der Ausbildung: Kupfer κ = 56 m/(Ω·mm²) bei 20 °C, cos φ = 1, Schutzleiter gleicher Querschnitt.
   Zs max = 230 V ÷ Ia (wie in der Prüfung), Ia = 5/10/20 × In für B/C/D. Länge, Querschnitt und Vorimpedanz werden am Stromkreis bzw. Verteiler gespeichert. */
const LR_KAPPA=56, LR_QS=[1.5,2.5,4,6,10,16];
/* Strombelastbarkeit Iz, Verlegeart C (auf/in der Wand), 30 °C, ohne Häufung – DIN VDE 0298-4: [2 belastete Adern, 3 belastete Adern] */
const LR_IZ={1.5:[19.5,17.5],2.5:[27,24],4:[36,32],6:[46,41],10:[63,57],16:[85,76]};
let LR=null;
const lrZ=v=>{ const t=String(v??"").trim().replace(",","."); return t&&isFinite(+t)?+t:null; };
const lrF=(n,d=2)=>(Math.round(n*10**d)/10**d).toLocaleString("de-DE",{minimumFractionDigits:0,maximumFractionDigits:d});
const lrQsAus=t=>{ const m=String(t||"").match(/[x×]\s*(\d+(?:[.,]\d+)?)/i)||String(t||"").match(/(\d+(?:[.,]\d+)?)\s*mm/i); const q=m?+m[1].replace(",","."):0; return LR_QS.includes(q)?q:0; };
/* letzter Messwert Zs zu diesem Stromkreis (höchster Wert an Stromkreis und seinen Messpunkten) */
function lrGemessen(g,sk){ if(typeof ecZsMax!=="function") return null;
  const P=live("echecks").filter(p=>p.ortId===g.ortId&&p.art==="anlage").sort((a,b)=>String(b.datum||"").localeCompare(String(a.datum||"")));
  for(const pr of P){ const z=ecZsMax(pr,g,sk); if(z) return {n:z.n,datum:pr.datum}; } return null; }
function legRechDlg(id){ const L=legAkt(); if(!L||!L._geb) return; const g=vtGeb(L._geb), sk=g&&g.stromkreise.find(x=>x.id===id), v=g&&g.verteiler.find(x=>x.id===L._v), e=legE(L).find(x=>x.id===id); if(!sk||!e) return;
  /* Werte aus dem offenen Zeilen-Dialog übernehmen (noch nicht gespeichert) */
  const F=typeof formVals==="function"?formVals():{}, schutz=F.legSchutz!=null?F.legSchutz:e.schutz, pole=legDlg&&legDlg.pole?+legDlg.pole:+e.pole||1;
  const ls=typeof ecLs==="function"?ecLs(schutz):null;
  LR={id,schutz,pole,ls,qs:lrQsAus(sk.leitung)||(ls&&ls.In>=20?4:ls&&ls.In>=16?2.5:1.5),mess:lrGemessen(g,sk)};
  const kopf=[legKzA(e.kz),e.bez,schutz,pole===3?"3-polig":""].filter(Boolean).join(" · ");
  dialog("Stromkreis berechnen",`<p class="ec-sub">${esc(kopf)}</p>
    ${ls?"":`<p class="ec-hinweis">${icon("warn")}<span>Für die Abschaltbedingung braucht der Stromkreis eine Absicherung wie B16 oder C20.</span></p>`}
    <div class="lr-ein">${tf("lrLaenge","Leitungslänge",sk.laenge!=null?String(sk.laenge).replace(".",","):"",{form:true,ph:"z. B. 25",im:"decimal",sfx:"m"})}${tf("lrZe","Vorimpedanz",v&&v.ze!=null?String(v.ze).replace(".",","):"0,3",{form:true,im:"decimal",sfx:"Ω"})}</div>
    <div class="lbl" style="margin-top:12px">Querschnitt</div><div class="chips ec-wahl">${LR_QS.map(q=>`<button type="button" class="chip" data-act="legRechQs" data-v="${q}" aria-pressed="${q===LR.qs}">${lrF(q,1)} mm²</button>`).join("")}</div>
    <div id="lrErg" class="lr-erg"></div>
    <p class="lr-hin">Vereinfacht gerechnet: Kupfer κ = 56 m/(Ω·mm²) bei 20 °C, cos φ = 1, Schutzleiter mit gleichem Querschnitt. Vorimpedanz = Schleifenimpedanz am Verteiler; 0,3 Ω ist ein Schätzwert, solange dort nicht gemessen wurde. Ersetzt keine Messung.</p>`,
    `<button class="btn-text" data-act="legRechZur">Zurück</button><span style="flex:1"></span><button class="btn-filled" data-act="legRechOk">Speichern</button>`,{breit:true});
  legRechZeigen(); }
function legRechZeigen(){ const box=document.getElementById("lrErg"); if(!box||!LR) return;
  const l=lrZ((document.getElementById("f_lrLaenge")||{}).value), ze=lrZ((document.getElementById("f_lrZe")||{}).value)??0, A=LR.qs, ls=LR.ls, drei=LR.pole===3, I=ls?ls.In:null;
  const k=(st,t,w,s)=>`<div class="lr-k ${st}"><span class="t">${t}</span><span class="w">${w}</span><span class="s">${s}</span></div>`, B=[];
  const rS=l!=null?2*l/(LR_KAPPA*A):null;   /* Schleife L + PE */
  if(l!=null&&I){ const du=drei?Math.sqrt(3)*I*l/(LR_KAPPA*A):2*I*l/(LR_KAPPA*A), pz=du/(drei?400:230)*100;
    B.push(k(pz<=3?"ok":pz<=4?"knapp":"bad","Spannungsfall bei "+lrF(I,1)+" A",lrF(pz,1)+" %",`${lrF(du,1)} V ab diesem Verteiler · Empfehlung ≤ 3 % ab Zähler (DIN 18015-1)${pz>3&&pz<=4?", 4 % nach VDE 0100-520 noch zulässig":""}`)); }
  if(rS!=null&&ls){ const zs=ze+rS, mx=ls.zs, st=zs<=mx*2/3?"ok":zs<=mx?"knapp":"bad";
    B.push(k(st,"Schleifenimpedanz Zs",lrF(zs)+" Ω",`${lrF(ze)} Ω Vorimpedanz + ${lrF(rS)} Ω Leitung · zulässig ${ls.c}${lrF(ls.In,1)}: ≤ ${lrF(mx)} Ω${st==="knapp"?" – knapp, bei Betriebstemperatur steigt der Widerstand":""}`)); }
  if(ls&&I){ const lAb=Math.max(0,(ls.zs*2/3-ze)*LR_KAPPA*A/2), lDu=0.03*(drei?400:230)*LR_KAPPA*A/((drei?Math.sqrt(3):2)*I), lm=Math.min(lAb,lDu);
    B.push(k(l!=null&&l>lm?"bad":"","Maximale Länge",`${Math.floor(lm)} m`,`Abschaltung mit Reserve: ${Math.floor(lAb)} m · Spannungsfall 3 %: ${Math.floor(lDu)} m`)); }
  if(I){ const iz=LR_IZ[A][drei?1:0]; B.push(k(I<=iz?"ok":"bad","Belastbarkeit",I<=iz?"passt":"zu klein",`${ls.c}${lrF(I,1)} an ${lrF(A,1)} mm²: Iz = ${lrF(iz,1)} A (Verlegeart C, 30 °C, ohne Häufung)${I<=iz?"":" – größeren Querschnitt oder kleinere Absicherung"}`)); }
  if(LR.mess&&ls){ const m=LR.mess.n, st=m<=ls.zs?"ok":"bad", erw=rS!=null?ze+rS:null, viel=erw!=null&&m>erw*1.5+0.2;
    B.push(k(viel&&st==="ok"?"knapp":st,"Gemessen am "+new Date(LR.mess.datum+"T12:00").toLocaleDateString("de-DE"),lrF(m)+" Ω",st==="bad"?`über dem Grenzwert ${lrF(ls.zs)} Ω`:viel?`deutlich mehr als berechnet (${lrF(erw)} Ω) – Klemmstellen und Länge prüfen`:erw!=null?`passt zur Rechnung (${lrF(erw)} Ω)`:"unter dem Grenzwert")); }
  if(l==null) B.unshift(`<p class="meta" style="margin:0 4px">Länge eintragen – dann rechnet die App Spannungsfall und Schleifenimpedanz.</p>`);
  box.innerHTML=B.join(""); }
function legRechOk(){ const L=legAkt(); if(!L||!LR) return; const g=vtGeb(L._geb), sk=g&&g.stromkreise.find(x=>x.id===LR.id), v=g&&g.verteiler.find(x=>x.id===L._v); if(!sk) return;
  const l=lrZ((document.getElementById("f_lrLaenge")||{}).value), ze=lrZ((document.getElementById("f_lrZe")||{}).value);
  if(l!=null) sk.laenge=l; else delete sk.laenge;
  const q=lrF(LR.qs,1), alt=sk.leitung||""; if(!alt) sk.leitung=`NYM-J ${LR.pole===3?5:3}×${q}`; else if(lrQsAus(alt)&&lrQsAus(alt)!==LR.qs) sk.leitung=alt.replace(/([x×]\s*)\d+(?:[.,]\d+)?/i,"$1"+q);
  if(v&&ze!=null) v.ze=ze;
  ecGebSpeichern(g); const id=LR.id; LR=null; toast("Gespeichert"); legSkDlg(id); }
document.addEventListener("input",e=>{ if(LR&&e.target&&(e.target.id==="f_lrLaenge"||e.target.id==="f_lrZe")) legRechZeigen(); });

/* ===== Arbeitsfläche am PC (Max 28.11.2026, Variante B) =====
   Laptop und Monitor mit Maus: Stromkreise als Arbeitsfläche – links der Verteiler (bzw. die Liste), rechts eine feste Leiste mit
   „Ausgewählt“ (Gerät direkt bearbeiten), „Einsetzen“ (Geräteauswahl wie im Bestücken-Fenster, setzt hinter dem ausgewählten Gerät ein)
   und „Übersicht“ (Stückliste, RCD-Gruppen, Offenes). Oben die Zahlen auf einen Blick. Handy und iPad bleiben wie bisher. */
const LEG_WS={tab:"sel",id:null,weg:null};
const LEG_WS_MQ=typeof matchMedia==="function"?matchMedia("(min-width:1100px) and (hover:hover) and (pointer:fine)"):null;
function legWsAktiv(L){ return !!(LEG_WS_MQ&&LEG_WS_MQ.matches&&L&&(nav.v==="legende"||nav.v==="vt")&&(legTab(L)==="sk"||legTab(L)==="zs"&&typeof ZSW!=="undefined"&&ZSW.sel&&ZSW.sel.t==="e")); }   /* im Zählerschrank, solange dort ein Gerät gewählt ist (Max 18.12.2026) */
function legWsAus(){ if(typeof AW!=="undefined"&&AW&&AW.panel) AW=null; }
if(LEG_WS_MQ&&LEG_WS_MQ.addEventListener) LEG_WS_MQ.addEventListener("change",()=>{ legWsAus(); if(typeof render==="function") render(); });
function legWsZahlen(L){ const E=legE(L).filter(e=>e.art!=="gr"), te=E.filter(e=>!e.rand).reduce((s,e)=>s+legTE(e,L),0), n=+L.teReihe||12, ges=(+L.reihen||0)*n;
  return {te:Math.round(te*10)/10,ges,sk:legSkZahl(L),rcd:E.filter(e=>e.art==="rcd").length,offen:E.filter(legOffen).length}; }
/* Bild eines Eintrags für die Leiste: Katalog, angepasster Aufdruck, Herstellerfoto oder bisheriges Bild */
function legWsBild(e){ if(e.katalog&&e.katalog.data) return e.katalog.data; const ka=typeof gkFuerEintrag==="function"&&gkFuerEintrag(e); if(ka) return gkBildURL(ka);
  const m=e.mat&&typeof awGeraete==="function"&&awGeraete().find(x=>matHnr(x.herstellerNr)===e.mat); if(m&&matBild(m)) return bildLokal(matBild(m));
  if(e.art==="kl") return `../bilder/vt/pollmann-${gkKlFarbe(e)==="pe"?"pe":gkKlFarbe(e)==="a"?"a":"n"}14s.png`; return "../bilder/vt/"+legBildFuer(e)[0]; }
function legWsName(e){ if(e.art==="rcd") return "RCD "+(e.schutz||""); if(e.art==="sk") return (legIstRcbo(e)?"FI/LS ":"LS ")+legSchutz(e); if(e.art==="res") return "Leerplatz"; if(e.art==="kl") return legKlName(e); return e.bez||"Gerät"; }
function legWsArtikel(e){ if(e.katalog) return [e.katalog.manufacturer,e.katalog.model].filter(Boolean).join(" ");
  if(e.gk&&typeof GK_MAP!=="undefined"&&GK_MAP.get(e.gk)){ const a=GK_MAP.get(e.gk); return `${awHerstKurz(a.manufacturer)} ${kfDeutsch(a.model)}`; }
  if(!e.mat&&e.prod&&typeof pdVon==="function"){ const p=pdVon(e.prod); if(p) return [p.h,p.nr].filter(Boolean).join(" "); }
  const m=e.mat&&typeof awGeraete==="function"&&awGeraete().find(x=>matHnr(x.herstellerNr)===e.mat); return m?`${m.hersteller==="Schneider Electric"?"Schneider":m.hersteller} ${m.herstellerNr}`:e.mat||""; }
function legWsRcd(L,e){ if(e.art!=="sk"||legIstRcbo(e)) return null; const E=legE(L), id=legRcdMap(E)[e.id]; return id?E.find(x=>x.id===id)||null:null; }
/* Zustand im Zuordnen-Modus: ich = der RCD, an = hängt dran, frei = Automat ohne diesen RCD, aus = lässt sich nicht zuordnen */
function legRzSt(L,e){ const rz=LEG_WS.rz; if(e.id===rz) return "ich"; if(e.art!=="sk"||legIstRcbo(e)) return "aus"; if(!legRzSt.M||legRzSt.E!==legE(L)||legRzSt.k!==JSON.stringify(legE(L).map(x=>x.rcd||""))){ legRzSt.E=legE(L); legRzSt.k=JSON.stringify(legE(L).map(x=>x.rcd||"")); legRzSt.M=legRcdMap(legE(L)); } return legRzSt.M[e.id]===rz?"an":"frei"; }
/* Seitenbereich im Zuordnen-Modus */
function legRzPanel(L){ const E=legE(L), r=E.find(x=>x.id===LEG_WS.rz); if(!r) return ""; const M=legRcdMap(E), K=E.filter(e=>e.art==="sk"&&M[e.id]===r.id), hand=E.some(e=>e.art==="sk"&&e.rcd);
  return `<p class="meta leg-ws-hinw" style="margin-top:4px">Tipp die Automaten an, die <b>${esc(legKzA(r.kz)||"dieser RCD")}</b> absichert. Nochmal antippen nimmt sie wieder raus. Geht in jedem Feld und jeder Reihe.</p>
    <div class="lbl leg-ws-lbl">Sichert ab · ${K.length}</div>${K.length?`<div class="leg-ll">${K.map(e=>`<button type="button" class="leg-lz leg-lz-x" data-act="legWsSel" data-id="${esc(e.id)}" title="Wieder rausnehmen"><span>${esc(legKzA(e.kz)||"–")}</span><b>${esc(legOffen(e)?"? – noch unbekannt":e.bez||legSchutz(e))}</b>${icon("close")}</button>`).join("")}</div>`:`<p class="meta leg-ws-hinw">Noch keine Automaten.</p>`}
    ${hand?`<div class="kf-liste" style="margin-top:14px"><button type="button" class="btn-text" data-act="kfRzLage">Alle Zuordnungen von Hand zurücksetzen</button></div>`:""}`; }
function legWsView(L){ const Z=legWsZahlen(L), E=legE(L), zu=L.fertig;
  /* alte Platznummern mit Nachkommastellen (Geräte mit 5,14 TE) einmal neu zählen */
  if(!zu&&E.some(e=>/\d\.\d{3,}/.test(e.kz||""))){ legNummernAlle(L); legSave(L); } if(LEG_WS.id&&!E.some(e=>e.id===LEG_WS.id)) LEG_WS.id=null;
  const chip=(b,t,kl)=>`<span class="leg-wz${kl?" "+kl:""}"><b>${b}</b>${t}</span>`;
  return `<div class="leg-ws">
    <section class="card leg-ws-l"><div class="card-kopf leg-kopf leg-ws-kopf"><h3>Stromkreise</h3>
      <span style="flex:1"></span>${E.length?seg("legAnsicht",legAnsicht()==="verteiler"?"verteiler":legListeArt(),[["reihen","Reihen"],["fi","Nach FI"],["verteiler","Verteiler"]],"leg-seg"):""}${legSkMehrKnopf(L)}${LEG_WS.zu?`<button type="button" class="btn-tonal leg-ws-neu" data-act="${zu?"kfUeb":"kfEinAuf"}">${icon(zu?"liste":"add")}${zu?"Übersicht":"Gerät einsetzen"}</button>`:""}</div>
      <div class="leg-ws-lin">${E.length?(legAnsicht()==="verteiler"?legVtView(L):legListeView(L)):`<p class="meta">Noch keine Geräte. Rechts unter „Einsetzen“ auswählen – die Kennzeichnung zählt mit.</p>`}
      ${zu||!E.length?"":`${LEG_WS.marke&&LEG_WS.marke.neu&&LEG_WS.marke.nach>=E.length-1&&LEG_WS.tab!=="sel"&&legAnsicht()!=="verteiler"?`<div class="kf-pend"><span class="kf-pm">Hier einsetzen</span>Neue Reihe – rechts ein Gerät oder eine Vorlage wählen</div>`:""}${kfReiheVoll(L)?`<p class="kf-voll">${icon("info")}<span>Alle ${kfMaxR(L)} Reihen dieses Verteilers sind angelegt – eine weitere Reihe passt nicht.</span></p>`:`<button type="button" class="kf-neureihe" data-act="kfNeuReihe">${icon("add")}<span>Reihe hinzufügen</span>${kfMaxR(L)?`<small>${legReihen(L).length} von ${kfMaxR(L)}</small>`:""}</button>`}`}</div></section>
    ${kfPanel(L)}</div>`; }
function legWsSel(L){ const E=legE(L), e=E.find(x=>x.id===LEG_WS.id), zu=L.fertig;
  if(!e) return `<div class="leg-ws-leer">${icon("pin")}<b>Gerät anklicken</b><span>In der Zeichnung oder Liste ein Gerät anklicken – hier lässt es sich dann direkt bearbeiten. Ein Klick auf eine freie Stelle setzt dort ein.</span></div>`;
  /* Aufbau (Max 17.12.2026, Variante B): oben das Gerät, dann „Was / Wo“, darunter die Werte als Liste; Knöpfe fest unten (legWsFuss) */
  const PL=legPlaetze(L)[e.id], r=legWsRcd(L,e), art=legWsArtikel(e), i=E.indexOf(e), sk=e.art==="sk", rcd=e.art==="rcd", kl=e.art==="kl", rcbo=sk&&legIstRcbo(e);
  const fld=(k,l,v,o={})=>`<label class="leg-wf${o.kl?" "+o.kl:""}"><small>${l}</small><input data-legws="${k}" value="${esc(v||"")}" placeholder="${esc(o.ph||"")}" ${zu||o.ro?"readonly":""} autocomplete="off"></label>`;
  const S=legWsSchutz(e), ro=!!e.katalog, lz=(k,l,v,o={})=>`<button type="button" class="leg-lz" data-act="legWsPick" data-k="${k}" ${zu||o.ro?"disabled":""}><span>${l}</span><b>${esc(v||"Wählen")}</b></button>`;
  legSymSync(); const symName=e.sym==="keins"?"Kein Symbol":e.sym?((LEG_SYM_LISTE.find(x=>x[0]===e.sym)||[])[1]||e.sym):legSymAutoName(e), kzAuto=!L.bmkFest&&legVoltaNr(L);
  const werte=[(sk&&!rcbo)?lz("marke","Hersteller und Serie",kfMarkeText(e)):rcd?lz("marke","Hersteller und Artikel",art):"",
    sk?lz("char","Charakteristik",S.char,{ro})+lz("amp","Nennstrom",S.amp?S.amp+" A":"",{ro})+lz("pole","Pole",(+e.pole===3?"3":"1")+"-polig",{ro}):"",
    rcd?lz("ramp","Nennstrom",S.amp?S.amp+" A":"",{ro})+lz("idn","Fehlerstrom",S.idn?S.idn+" mA":"",{ro})+lz("typ","Typ",S.typ?"Typ "+S.typ:"",{ro}):"",
    e.art==="res"||e.art==="ge"&&!e.mat&&!e.gk&&!ro?lz("te","Breite",e.te?e.te+" TE":"Automatisch",{ro}):"",
    e.art==="gr"||kl||kzAuto||e.art==="res"?"":`<label class="leg-lz leg-lze"><span>Kennzeichnung</span><input data-legws="kz" value="${esc(e.kz||"")}" ${zu?"readonly":""} autocomplete="off"></label>`,
    sk||e.art==="ge"?lz("sym","Symbol",symName)+(LEG_WS.symAuf===e.id&&!zu?legSymRaster(e):""):""].join("");
  const platz=PL?`${legReiheName(L,PL.r-1,true)} · Platz ${legPlatzText(PL).replace(/^.*Platz /,"")}`:"", offen=sk?E.filter(x=>x!==e&&legOffen(x)):[], naechst=offen.find(x=>E.indexOf(x)>i)||offen[0];
  const Z=sk?legZeilen(e):[]; if(sk&&(!Z.length||LEG_WS.plusZ===e.id)) Z.push({was:"",wo:""});
  const chip=(act,d,an,t)=>`<button type="button" data-act="${act}" ${d} aria-pressed="${!!an}">${t}</button>`;
  return `<div class="leg-ws-g"><button type="button" class="leg-ws-b" data-act="legWsBild" title="Bild groß ansehen"><img src="${esc(legWsBild(e))}" alt="" onerror="this.style.visibility='hidden'"><span class="lz">${icon("lupe")}</span></button><span><b>${esc(legWsName(e))}</b>${[kl?"Pollmann "+(e.bez||""):art&&art!==legWsName(e)?art:"",[kl&&e.rand||!legKzA(e.kz)?"":(/^\d/.test(legKzA(e.kz))?"Nr. ":"")+legKzA(e.kz),kl&&e.rand?legRandText(e):platz].filter(Boolean).join(" · "),r?`hängt am RCD ${legKzA(r.kz)}`:""].filter(Boolean).map(t=>`<small>${esc(t)}</small>`).join("")}</span></div>
    ${sk?`<div class="lbl leg-ws-lbl">Stromkreis</div>${Z.map((z,n)=>`<div class="leg-sz"><div class="leg-wzf"><label class="leg-wf"><small>Was</small><input data-legwz="${n}" data-wf="was" value="${esc(z.was)}" placeholder="z. B. Licht" ${zu?"readonly":""} autocomplete="off"></label><label class="leg-wf"><small>Wo</small><input data-legwz="${n}" data-wf="wo" value="${esc(z.wo)}" placeholder="z. B. Saal" ${zu?"readonly":""} autocomplete="off"></label>${Z.length>1&&!zu?`<button type="button" class="leg-wzx" data-act="legWzWeg" data-i="${n}" title="Zeile entfernen" aria-label="Zeile entfernen">${icon("close")}</button>`:""}</div><div class="leg-vor"></div></div>`).join("")}
      ${Z.filter(z=>z.was||z.wo).length>1?`<p class="meta leg-ws-hinw">Auf der Legende: ${esc(e.bez)}</p>`:""}${zu?"":`<div class="leg-wzk"><button type="button" class="btn-text" data-act="legWzPlus" ${LEG_WS.plusZ===e.id||!Z.some(z=>z.was||z.wo)?"disabled":""}>${icon("add")}Weiteres</button>${naechst?`<button type="button" class="btn-text" data-act="legWzNaechst" data-id="${esc(naechst.id)}" title="Nr. ${esc(legKzA(naechst.kz))}">Nächster offener (${offen.length})${icon("chev")}</button>`:""}</div>`}`
      :kl||e.art==="res"?"":fld("bez",e.art==="gr"?"Überschrift":"Wofür",e.bez,{ph:rcd?"Fehlerstromschutzschalter":"z. B. Licht Flur",kl:"breit"})}
    ${werte?`<div class="lbl leg-ws-lbl">${sk?(rcbo?"FI/LS":"Automat"):rcd?"RCD":"Gerät"}</div><div class="leg-ll">${werte}</div>`:""}
    ${rcd&&!zu?(()=>{ const M=legRcdMap(E), n=E.filter(x=>x.art==="sk"&&M[x.id]===e.id).length; return `<div class="lbl leg-ws-lbl">Sichert ab</div><div class="leg-ll"><button type="button" class="leg-lz leg-lz-x" data-act="kfRzAuf"><span>Stromkreise zuordnen</span><b>${n?n+(n===1?" Automat":" Automaten"):"Keine"}</b>${icon("chev")}</button></div>`; })():""}
    ${ro&&(sk||rcd)?`<p class="meta leg-ws-hinw">Absicherung kommt aus dem Katalogbild – über „Ersetzen“ tauschen.</p>`:""}
    ${kl&&!zu?`<div class="lbl leg-ws-lbl">Leiter</div><div class="kf-chips">${[["n","N"],["pe","PE"],["a","Grau"]].map(([v,t])=>chip("kfKlSet",`data-k="farbe" data-v="${v}"`,legKlFb(e)===v,t)).join("")}</div><div class="lbl leg-ws-lbl">Schraube</div><div class="kf-chips">${[["","Unten"],["o","Oben"]].map(([v,t])=>chip("kfKlSet",`data-k="schraube" data-v="${v}"`,!!e.gk===!!v,t)).join("")}</div><div class="lbl leg-ws-lbl">Platz auf der Schiene</div><div class="kf-chips">${[["l","Links daneben"],["","In der Reihe"],["r","Rechts daneben"]].map(([v,t])=>chip("kfRandSetz",`data-v="${v}"`,(e.rand||"")===v,t)).join("")}</div>`:""}
    ${zu||e.rand||e.art==="gr"?"":`${kl?"":`<div class="lbl leg-ws-lbl">Platz</div>`}${legWsPlatz("legWsZug",platz,i>0,i<E.length-1||legFreiHinter(L,e))}`}`; }
const legWsPlatz=(act,t,vor,nach)=>`<div class="leg-pz"><button type="button" data-act="${act}" data-d="-1" title="Nach vorn" aria-label="Nach vorn" ${vor?"":"disabled"}>${icon("back")}</button><b>${esc(t)}</b><button type="button" data-act="${act}" data-d="1" title="Nach hinten" aria-label="Nach hinten" ${nach?"":"disabled"}>${icon("back")}</button></div>`;
/* Knöpfe fest unten im Seitenbereich: ein Gerät oder mehrere */
function legWsFuss(L,A){ if(L.fertig||!A.length) return ""; const e=A[0], n=A.length, sicher=LEG_WS.weg==="mehr"||n===1&&LEG_WS.weg===e.id, tausch=n>1||e.art!=="gr"&&e.art!=="res"&&!e.klemmenProjekt;
  return `<div class="leg-ws-fuss"><button type="button" data-act="kfDupl">${icon("copy")}<span>Duplizieren</span></button>${tausch?`<button type="button" data-act="kfErsAuf">${icon("sync")}<span>Ersetzen</span></button>`:""}<button type="button" class="weg${sicher?" sicher":""}" data-act="legWsRaus">${icon("del")}<span>${sicher?"Wirklich?":"Entfernen"}</span></button></div>`; }
function legWsRaus(L,b){ const A=kfAuswahl(L), sicher=LEG_WS.weg==="mehr"||A.length===1&&A[0]&&LEG_WS.weg===A[0].id; if(!A.length||L.fertig) return;
  if(sicher||!A.some(e=>e.art!=="res"&&e.art!=="gr"&&!e.rand)){ kfWeg(L); return; }
  const r=b.getBoundingClientRect(), leer='<span class="km-leer"></span>'; kontextMenu(r.left,r.top,[{t:"Platz leer lassen",svg:leer,fn:()=>kfLuecke(L)},{t:"Reihe zusammenrücken",svg:leer,fn:()=>{ LEG_WS.weg=A.length>1?"mehr":A[0].id; kfWeg(L); }}]);
  const m=document.getElementById("menu"); if(m){ m.classList.remove("km-lang"); m.style.minWidth="220px"; m.style.top=Math.max(8,r.top-m.offsetHeight-6)+"px"; m.style.left=Math.max(8,Math.min(r.right-m.offsetWidth,innerWidth-m.offsetWidth-8))+"px"; } }
/* Zeilen „Was / Wo“: speichern beim Verlassen, eigene Vorschläge unter dem Feld */
const legWzE=()=>{ const L=legAkt(); return L&&!L.fertig?[L,legE(L).find(x=>x.id===LEG_WS.id)]:[null,null]; };
function legWzLesen(){ const Z=[]; document.querySelectorAll(".leg-ws-r [data-legwz]").forEach(i=>{ const n=+i.dataset.legwz; (Z[n]=Z[n]||{was:"",wo:""})[i.dataset.wf]=i.value.trim(); }); return Z.filter(Boolean); }
function legWzSpeichern(){ const [L,e]=legWzE(); if(!e) return; const Z=legWzLesen(), voll=Z.filter(z=>z.was||z.wo); if(voll.length===Z.length) LEG_WS.plusZ=null; legZeilenSetzen(e,Z); legSpeichern(L); render(); }
function legWzVor(t){ document.querySelectorAll(".leg-vor").forEach(x=>{ x.innerHTML=""; }); if(!t||t.readOnly) return; const [L]=legWzE(), box=t.closest(".leg-sz").querySelector(".leg-vor"), q=t.value.trim().toLowerCase(); if(!L||!box) return;
  const eigen=[...new Set(legE(L).filter(x=>x.art==="sk").flatMap(legZeilen).map(z=>z[t.dataset.wf]).filter(Boolean))], alle=[...new Set([...eigen,...(t.dataset.wf==="was"?LEG_WAS_VOR:typeof awRaeume==="function"?awRaeume(L):LEG_RAUM)])];
  const T=alle.filter(x=>x.toLowerCase()!==q&&(!q||x.toLowerCase().includes(q))).sort((a,b)=>q?(b.toLowerCase().startsWith(q)?1:0)-(a.toLowerCase().startsWith(q)?1:0):0).slice(0,6); box.innerHTML=T.map(x=>`<button type="button" tabindex="-1" data-legvor="${esc(x)}">${esc(x)}</button>`).join(""); }
document.addEventListener("focusin",ev=>{ const t=ev.target; if(t.dataset&&t.dataset.legwz!=null) legWzVor(t); });
document.addEventListener("focusout",ev=>{ if(ev.target.dataset&&ev.target.dataset.legwz!=null) setTimeout(()=>{ const a=document.activeElement; if(!a||!a.dataset||a.dataset.legwz==null) legWzVor(null); },0); });
document.addEventListener("input",ev=>{ if(ev.target.dataset&&ev.target.dataset.legwz!=null) legWzVor(ev.target); });
document.addEventListener("change",ev=>{ if(ev.target.dataset&&ev.target.dataset.legwz!=null) legWzSpeichern(); });
document.addEventListener("pointerdown",ev=>{ const b=ev.target.closest&&ev.target.closest("[data-legvor]"); if(!b) return; ev.preventDefault(); const t=document.activeElement; if(!t||!t.dataset||t.dataset.legwz==null) return; const n=t.dataset.legwz, was=t.dataset.wf==="was"; t.value=b.dataset.legvor; legWzSpeichern();
  const z=document.querySelector(`.leg-ws-r [data-legwz="${n}"][data-wf="wo"]`); if(was&&z&&!z.value) z.focus(); else legWzVor(null); },true);
document.addEventListener("keydown",ev=>{ if(ev.key==="Enter"&&ev.target.dataset&&ev.target.dataset.legwz!=null){ ev.preventDefault(); const t=ev.target, n=t.dataset.legwz; legWzSpeichern(); const z=t.dataset.wf==="was"&&document.querySelector(`.leg-ws-r [data-legwz="${n}"][data-wf="wo"]`); if(z) z.focus(); else t.blur(); } });
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act="legWzPlus"],[data-act="legWzWeg"],[data-act="legWzNaechst"],[data-act="legWsRaus"]'); if(!b||b.disabled) return; ev.stopPropagation(); ev.preventDefault(); const [L,e]=legWzE(); if(!L) return; const a=b.dataset.act;
  if(a==="legWsRaus"){ legWsRaus(L,b); return; } if(!e) return;
  if(a==="legWzPlus"){ LEG_WS.plusZ=e.id; render(); const A=document.querySelectorAll('.leg-ws-r [data-wf="was"]'); if(A.length) A[A.length-1].focus(); return; }
  if(a==="legWzWeg"){ const Z=legWzLesen(); Z.splice(+b.dataset.i,1); LEG_WS.plusZ=null; legZeilenSetzen(e,Z); legSpeichern(L); render(); return; }
  LEG_WS.plusZ=null; kfKlick(L,b.dataset.id,null); const d=document.querySelector(`.leg-dev[data-id="${b.dataset.id}"]`); if(d) d.scrollIntoView({block:"nearest",behavior:"smooth"}); const i=document.querySelector('.leg-ws-r [data-wf="was"]'); if(i) i.focus({preventScroll:true}); },true);
/* Absicherung zerlegen/zusammensetzen: LS „B16“ (+ Rest wie „ FI/LS 30 mA Typ A“), RCD „40 A / 30 mA Typ A“ */
function legWsSchutz(e){ const s=String(e.schutz||"");
  if(e.art==="rcd"){ const m=s.match(/(\d+)\s*A\s*\/\s*(\d+)\s*mA(?:\s*Typ\s*([A-Z\-]+))?/i)||[]; return {amp:m[1]||"",idn:m[2]||"",typ:(m[3]||"").toUpperCase()}; }
  const m=s.match(/^\s*([A-Z])\s*(\d+)(.*)$/i); return m?{char:m[1].toUpperCase(),amp:m[2],rest:m[3]||""}:{char:"",amp:"",rest:s}; }
function legWsSchutzSetzen(e,S){ e.schutz=e.art==="rcd"?`${S.amp||40} A / ${S.idn||30} mA Typ ${S.typ||"A"}`:`${S.char||"B"}${S.amp||16}${S.rest||""}`; }
/* Nach Änderung der Absicherung passenden Artikel derselben Serie suchen – sonst Artikel offen lassen */
function legWsArtikelNeu(e){
  /* Katalog-Automat (z. B. Schupa NLS 6): bei geänderten Werten das passende Bild derselben Serie, sonst ohne Bild */
  if(e.art==="sk"&&e.gk&&typeof kfKatLs==="function"){ const a=GK_MAP.get(e.gk); if(a&&a.category==="Schutz - Leitungsschutzschalter"&&a.series){ const b=kfKatLs(a.manufacturer,a.series,e); if(b) e.gk=b.id; else delete e.gk; } }
  if(!e.mat||typeof awGeraete!=="function") return; const G=awGeraete(), alt=G.find(x=>matHnr(x.herstellerNr)===e.mat); if(!alt){ delete e.mat; return; }
  const se=typeof matSerie==="function"?(matSerie(alt)||[])[0]:"", S=legWsSchutz(e), pol=+e.pole===3?3:1;
  const neu=G.find(m=>{ const t=matTech(m); if(!t||m.hersteller!==alt.hersteller) return false;
    if(e.art==="rcd") return t.art==="rcd"&&+t.in===+S.amp&&+t.idn===+S.idn&&String(t.typ||"A").toUpperCase()===S.typ;
    return t.art==="ls"&&String(t.char).toUpperCase()===S.char&&+t.in===+S.amp&&+t.pole===pol&&(!se||(matSerie(m)||[])[0]===se); });
  if(neu){ e.mat=matHnr(neu.herstellerNr); delete e.serie; }
  else { const n=String(e.mat), sm=n.match(/^(M[BC][SN])/); if(e.art==="sk"){ if(sm&&alt.hersteller==="Hager") e.serie={h:"Hager",m:sm[1]}; else if(/^R9F/.test(n)) e.serie={h:"Schneider Electric",m:"Resi9"}; else if(/^A9F/.test(n)) e.serie={h:"Schneider Electric",m:"iC60N"}; } delete e.mat; } }
const LEG_WS_OPT={char:["B","C","D","K","Z"],amp:[2,4,6,10,13,16,20,25,32,40,50,63],ramp:[25,40,63,80,100,125],idn:[10,30,100,300],typ:["A","AC","F","B"]};
function legSymRaster(e){ const auto=legSymFuer({...e,sym:""}), cur=e.sym||"", N=k=>(LEG_SYM_LISTE.find(x=>x[0]===k)||[])[1]||k;
  const w=(v,ic,t)=>`<button type="button" class="leg-sym-w" data-act="legSrW" data-v="${esc(v)}" aria-pressed="${cur===v}" title="${esc(t)}"><span class="leg-sym-ic">${ic}</span><small>${esc(t)}</small></button>`;
  const G=[...LEG_SYM_GRUPPEN, ...(legSymEigene().length?[["Eigene Symbole",legSymEigene().map(x=>"e:"+x.id)]]:[])];
  return `<div class="leg-sr"><div class="leg-sr-g">${w("",auto?legSymSvg(auto,26,true):icon("refresh"),"Automatisch")}${w("keins",'<span class="leg-sym-ic leer"></span>',"Kein Symbol")}</div>
    ${G.map(([t,K])=>`<div class="leg-sr-k">${esc(t)}</div><div class="leg-sr-g">${K.filter(k=>LEG_SYM[k]).map(k=>w(k,legSymSvg(k,26,true),N(k))).join("")}</div>`).join("")}
    <button type="button" class="btn-text leg-sr-neu" data-act="legSymNeu">${icon("add")}Symbole hinzufügen</button></div>`; }
const LEG_SYM_BSP=["licht","steckdose","waschmaschine","relais"];
function legSymPrompt(wunsch){ const B=LEG_SYM_BSP.map(k=>`  ${(LEG_SYM_LISTE.find(x=>x[0]===k)||[])[1]}: ${LEG_SYM[k]}`).join("\n");
  return `Entwirf Symbole für die Beschriftung von Stromkreisen in einem Elektro-Verteiler (Legende und Beschriftungsstreifen).

Gewünscht: ${wunsch||"[hier eintragen, welche Symbole fehlen]"}

Stil – bitte genau einhalten:
- 24 × 24-Raster (viewBox 0 0 24 24), Inhalt zwischen 2 und 22.
- Nur Linien: Strichstärke 1,8, runde Enden und Ecken, keine Flächen. Kleine gefüllte Punkte nur mit class="f".
- Erlaubt sind nur <path>, <circle>, <rect>, <line>, <polyline>, <polygon> und <ellipse>. Kein fill, kein stroke, keine Farben, kein transform, kein Text.
- Schlicht und bei 14 px Größe noch erkennbar, im selben Stil wie diese vorhandenen Symbole:
${B}
- Diese Symbole gibt es schon, bitte nicht doppelt: ${LEG_SYM_LISTE.map(x=>x[1]).join(", ")}.

Antworte nur mit JSON, ohne Erklärung, ohne <svg>-Hülle:
[{"name":"Aufzug","svg":"<rect x=\\"5\\" y=\\"3\\" width=\\"14\\" height=\\"18\\" rx=\\"1.5\\"/><path d=\\"…\\"/>"}]`; }
function legSymLesen(t,name){ t=String(t||"").trim(); if(!t) return []; const j=t.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
  if(j){ try{ let o=JSON.parse(j[0]); if(!Array.isArray(o)) o=[o]; const R=o.map(x=>({name:String(x&&x.name||"").trim().slice(0,40),svg:legSymSauber(x&&x.svg)})).filter(x=>x.name&&x.svg); if(R.length) return R; }catch(x){} }
  const v=legSymSauber(t); return v?[{name:String(name||"").trim().slice(0,40)||"Eigenes Symbol",svg:v}]:[]; }
function legSymNeuDlg(){ const E=legSymEigene();
  dialog("Symbole hinzufügen",`<p class="meta" style="margin:0 4px 12px">1. Eintragen, welche Symbole fehlen, und den Prompt kopieren. 2. In Claude einfügen. 3. Die Antwort hier einfügen.</p>
    <div class="tf fl"><input id="f_symWunsch" placeholder="z. B. Aufzug, Brandschutzklappe, Hebeanlage" autocomplete="off"><label for="f_symWunsch">Welche Symbole fehlen?</label></div>
    <div style="margin:8px 0 14px"><button type="button" class="btn-tonal" data-act="legSymPrompt">${icon("copy")}Prompt kopieren</button></div>
    <div class="tf fl"><textarea id="f_symCode" rows="5" placeholder='[{"name":"…","svg":"…"}]'></textarea><label for="f_symCode">Antwort der KI</label></div>
    <div id="legSymVor" class="leg-sr-g" style="margin-top:10px"></div>
    ${E.length?`<div class="leg-sr-k">Eigene Symbole</div><div class="leg-sr-g">${E.map(x=>`<button type="button" class="leg-sym-w" data-act="legSymWeg" data-v="${esc(x.id)}" title="Löschen"><span class="leg-sym-ic">${legSymSvg("e:"+x.id,26,true)}</span><small>${esc(x.name)}</small><span class="leg-sr-x">${icon("close")}</span></button>`).join("")}</div><p class="meta" style="margin:6px 4px 0">Zum Löschen zweimal antippen. Schon verwendete Symbole bleiben im Verteiler erhalten.</p>`:""}`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="legSymAdd">Hinzufügen</button>`); }
document.addEventListener("input",ev=>{ if(ev.target&&ev.target.id==="f_symCode"){ const R=legSymLesen(ev.target.value,(document.getElementById("f_symWunsch")||{}).value), v=document.getElementById("legSymVor");
  if(v) v.innerHTML=R.length?R.map(x=>`<span class="leg-sym-w"><span class="leg-sym-ic"><svg width="26" height="26" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${x.svg.replace(/class="f"/g,'fill="currentColor" stroke="none"')}</g></svg></span><small>${esc(x.name)}</small></span>`).join(""):ev.target.value.trim()?`<p class="meta" style="margin:0 4px">Kein Symbol erkannt.</p>`:""; } });
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act="legSrW"],[data-act="legSymNeu"],[data-act="legSymPrompt"],[data-act="legSymAdd"],[data-act="legSymWeg"]'); if(!b) return; ev.stopPropagation(); ev.preventDefault();
  const a=b.dataset.act, v=b.dataset.v||"";
  if(a==="legSrW"){ const L=legAkt(); if(!L||L.fertig) return; const e=legE(L).find(x=>x.id===LEG_WS.id); if(!e) return;
    if(v) e.sym=v; else delete e.sym; if(/^e:/.test(v)) e.symSvg=LEG_SYM[v]; else delete e.symSvg; LEG_WS.symAuf=null; legSpeichern(L); render(); return; }
  if(a==="legSymNeu"){ legSymNeuDlg(); return; }
  if(a==="legSymPrompt"){ const t=legSymPrompt(((document.getElementById("f_symWunsch")||{}).value||"").trim()), ok=()=>toast("Prompt kopiert – in Claude einfügen");
    try{ navigator.clipboard.writeText(t).then(ok,()=>toast("Kopieren ging nicht")); }catch(x){ toast("Kopieren ging nicht"); } return; }
  if(a==="legSymAdd"){ const R=legSymLesen((document.getElementById("f_symCode")||{}).value,(document.getElementById("f_symWunsch")||{}).value); if(!R.length){ toast("Kein Symbol erkannt – Antwort der KI einfügen"); return; }
    META.symEigene=[...legSymEigene(),...R.map(x=>({id:uid(),name:x.name,svg:x.svg}))]; metaSave(); closeOverlays(); render(); toast(R.length===1?`Symbol „${R[0].name}“ hinzugefügt`:`${R.length} Symbole hinzugefügt`); return; }
  if(a==="legSymWeg"){ const x=legSymEigene().find(y=>y.id===v); if(!x) return; if(LEG_SYM._weg!==v){ LEG_SYM._weg=v; toast(`Nochmal tippen: „${x.name}“ löschen`); setTimeout(()=>{ if(LEG_SYM._weg===v) LEG_SYM._weg=null; },4000); return; }
    META.symEigene=legSymEigene().filter(y=>y.id!==v); metaSave(); LEG_SYM._weg=null; legSymNeuDlg(); toast("Symbol gelöscht"); }
},true);
function legWsPick(b){ const L=legAkt(); if(!L||L.fertig) return; const e=legE(L).find(x=>x.id===LEG_WS.id); if(!e) return; const k=b.dataset.k, S=legWsSchutz(e);
  if(k==="sym"){ LEG_WS.symAuf=LEG_WS.symAuf===e.id?null:e.id; render(); return; }
  let O=[], cur="";
  if(k==="was"){ O=[["","– keiner –"],...LEG_WAS.map(x=>[x,x])]; cur=String(e.bez||"").split(/\s+/).find(x=>LEG_WAS.includes(x))||""; }
  else if(k==="raum"){ const R=typeof awRaeume==="function"?awRaeume(L):LEG_RAUM; O=[["","– keiner –"],...R.map(x=>[x,x])]; cur=String(e.bez||"").split(/\s+/).find(x=>LEG_RAUM.includes(x))||""; }
  else if(k==="char"){ O=LEG_WS_OPT.char.map(x=>[x,x+"-Charakteristik"]); cur=S.char; }
  else if(k==="amp"){ O=LEG_WS_OPT.amp.map(x=>[String(x),x+" A"]); cur=S.amp; }
  else if(k==="ramp"){ O=LEG_WS_OPT.ramp.map(x=>[String(x),x+" A"]); cur=S.amp; }
  else if(k==="idn"){ O=LEG_WS_OPT.idn.map(x=>[String(x),x+" mA"]); cur=S.idn; }
  else if(k==="typ"){ O=LEG_WS_OPT.typ.map(x=>[x,"Typ "+x]); cur=S.typ; }
  else if(k==="pole"){ O=[["1","1-polig"],["3","3-polig"]]; cur=+e.pole===3?"3":"1"; }
  else if(k==="marke"){ if(e.art==="rcd"){ const G=kfRcdGleich(e); O=G.map(m=>[matHnr(m.herstellerNr),`${awHerstKurz(m.hersteller)} ${m.herstellerNr}`]); cur=e.mat||""; if(!O.length){ toast("Kein RCD mit diesen Werten in der Materialliste – über „Ersetzen“ wählen"); return; } } else { O=kfMarkenOpt([e]); cur=kfMarkeVon(e); } }
  else if(k==="te"){ O=[["","automatisch"],["1","1 TE"],["2","2 TE"],["3","3 TE"],["4","4 TE"]]; cur=e.te?String(e.te):""; }
  else if(k==="sym"){ O=[["","Automatisch"],...LEG_SYM_LISTE,["keins","Kein Symbol"]]; cur=e.sym||""; }
  const wahl=v=>{ if(k==="marke"){ if(e.art==="rcd"){ const m=awGeraete().find(x=>matHnr(x.herstellerNr)===v); if(m&&kfTausch(L,[e],()=>kfMatTeil(m))) toast(`${awHerstKurz(m.hersteller)} ${m.herstellerNr}`); render(); } else kfMarkeSetzen(L,[e],v); return; }
    if(k==="was"||k==="raum"){ if(v) legWsWort(L,e,v); else { e.bez=String(e.bez||"").split(/\s+/).filter(x=>k==="was"?!LEG_WAS.includes(x):!LEG_RAUM.includes(x)).join(" ")||"?"; legSpeichern(L); render(); } return; }
    if(k==="char"||k==="amp"||k==="ramp"||k==="idn"||k==="typ"){ const N={...S,[k==="ramp"?"amp":k]:v}; legWsSchutzSetzen(e,N); legWsArtikelNeu(e); }
    else if(k==="pole"){ e.pole=+v; if(+v===3&&+e.te<3) delete e.te; legWsArtikelNeu(e); }
    else if(k==="te"){ if(v) e.te=+v; else delete e.te; }
    else if(k==="sym"){ if(v) e.sym=v; else delete e.sym; }
    legSpeichern(L); render(); };
  const r=b.getBoundingClientRect();
  kontextMenu(r.left,r.bottom,O.map(o=>o==="-"?"-":{t:o[1],svg:'<span class="km-leer"></span>',an:String(o[0])===String(cur),fn:()=>wahl(o[0])}));
  const m=document.getElementById("menu"); if(m){ m.classList.toggle("km-lang",O.length>8); m.style.minWidth=Math.round(r.width)+"px"; const h=m.offsetHeight; if(r.bottom+4+h>innerHeight-8) m.style.top=Math.max(8,r.top-h-4)+"px"; } }
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act="legWsPick"],[data-act="legWsUmbruch"]'); if(!b||b.disabled) return; ev.stopPropagation(); ev.preventDefault();
  if(b.dataset.act==="legWsPick"){ legWsPick(b); return; }
  const L=legAkt(); if(!L||L.fertig) return; const e=legE(L).find(x=>x.id===LEG_WS.id); if(!e) return; if(e.umbruch) delete e.umbruch; else e.umbruch=true; legSpeichern(L); render(); },true);
/* Morphen statt neu schreiben: gleiche Knoten bleiben, Bilder werden nicht neu geladen (gegen Flackern, Max 28.11.2026) */
function legMorph(a,b){
  if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){ a.replaceWith(b); return; }
  if(a.nodeType===3||a.nodeType===8){ if(a.nodeValue!==b.nodeValue) a.nodeValue=b.nodeValue; return; }
  if(a.nodeType!==1) return;
  for(const at of [...a.attributes]) if(!b.hasAttribute(at.name)&&!(at.name==="class"&&a.classList.contains("hat-ind"))&&at.name!=="style") a.removeAttribute(at.name);
  for(const at of [...b.attributes]){ if(at.name==="class"&&a.classList&&a.classList.contains("hat-ind")){ const v=at.value+" hat-ind"; if(a.getAttribute("class")!==v) a.setAttribute("class",v); continue; }
    if(a.getAttribute(at.name)===at.value) continue;
    if((at.name==="href"||at.name==="src")&&a.dataset&&a.dataset.gkanp&&/^blob:|\/bilder\/katalog\/anp\//.test(a.getAttribute(at.name)||"")&&at.value.startsWith("data:image/svg+xml")) continue;   /* fertiger Aufdruck bleibt */
    a.setAttribute(at.name,at.value); }
  if((a.nodeName==="INPUT"||a.nodeName==="TEXTAREA")&&a!==document.activeElement&&a.value!==b.value) a.value=b.value;
  const fremd=n=>n.nodeType===1&&n.classList&&n.classList.contains("seg-ind");   /* von segInd eingefügt – stehen lassen */
  const A=[...a.childNodes].filter(n=>!fremd(n)), B=[...b.childNodes];
  for(let i=0;i<B.length;i++){ if(i<A.length) legMorph(A[i],B[i]); else a.appendChild(B[i]); }
  for(let i=B.length;i<A.length;i++) A[i].remove(); }
function legMorphHtml(el,html){ const t=document.createElement(el.nodeName==="svg"?"div":el.nodeName); t.innerHTML=html; const A=[...el.childNodes], B=[...t.childNodes];
  for(let i=0;i<B.length;i++){ if(i<A.length) legMorph(A[i],B[i]); else el.appendChild(B[i]); } for(let i=B.length;i<A.length;i++) A[i].remove(); }
function legWsEin(L){ if(typeof awPanelStart!=="function") return ""; if(!AW||!AW.panel) awPanelStart(L);
  const E=legE(L), nach=awEinfuegen()?E[awPos(L)]:null;
  return `<div class="aw-such"><span class="aw-lupe">${icon("search")}</span><input id="awSuch" type="search" placeholder="${AW.tab==="kat"?"Hersteller, Gerät, Artikelnummer …":"B16, RCD, Typ A …"}" value="${esc(AW.such)}" autocomplete="off"></div>
    <div class="aw-pos leg-ws-pos"><span>${nach?`Setzt ein hinter <b>${esc(legKzA(nach.kz)||legWsName(nach))}</b>`:"Setzt am Ende ein"}</span>${nach?`<button type="button" class="btn-text" data-act="legWsEnde">Ans Ende</button>`:""}</div>
    <div class="aw-tabs" role="group">${AW_TABS.map(([k,t])=>`<button type="button" data-act="awTab" data-v="${k}" aria-pressed="${AW.tab===k}">${t}</button>`).join("")}</div>
    <div id="awFilter">${awFilterHtml()}</div><div id="awGrid">${awGrid()}</div><div id="awWahl" class="aw-wahlb" hidden></div>
    ${AW.zuletzt?`<p class="meta leg-ws-zul">${esc(AW.zuletzt)}</p>`:""}`; }
function legWsUeb(L){ const E=legE(L).filter(e=>e.art!=="gr"), G=new Map();
  E.forEach(e=>{ const k=e.katalog?"k:"+e.katalog.assetId:e.gk?"g:"+e.gk:e.mat?"m:"+e.mat:e.art==="kl"?"kl:"+(e.bez||""):e.art+":"+(e.schutz||e.bez||""); const g=G.get(k)||{n:0,te:0,e}; g.n++; g.te+=legTE(e); G.set(k,g); });
  const zeilen=[...G.values()].sort((a,b)=>b.n-a.n).map(g=>`<tr><td>${g.n}×</td><td>${esc(legWsName(g.e))}${legWsArtikel(g.e)?` <small>${esc(legWsArtikel(g.e))}</small>`:""}</td><td>${gkZahl(g.te)} TE</td></tr>`).join("");
  const A=legE(L), grp=[]; let cur=null, ohne=0; A.forEach(e=>{ if(e.art==="rcd"){ cur={e,n:0}; grp.push(cur); } else if(e.art==="gr"||legIstRcbo(e)) cur=null; else if(e.art==="sk"){ if(cur) cur.n++; else ohne++; } });
  const offen=A.filter(legOffen), R=legReihen(L), n=+L.teReihe||12;
  return `<div class="lbl leg-ws-lbl">Im Verteiler</div><table class="leg-ws-t">${zeilen||`<tr><td colspan="3">Noch leer</td></tr>`}</table>
    <div class="lbl leg-ws-lbl">RCD-Gruppen</div><div class="leg-ws-chips stat">${grp.map(g=>`<button type="button" data-act="legWsSel" data-id="${esc(g.e.id)}">${esc(legKzA(g.e.kz)||"RCD")}: <b>${g.n}</b> ${g.n===1?"Automat":"Automaten"}</button>`).join("")}${ohne?`<span>ohne RCD: <b>${ohne}</b></span>`:""}${!grp.length&&!ohne?`<span>keine</span>`:""}</div>
    <div class="lbl leg-ws-lbl">Platz</div><div class="leg-ws-chips stat">${R.map((r,i)=>`<span>${legReiheName(L,i,true)}: <b>${gkZahl(Math.max(0,n-r.te))}</b> TE frei</span>`).join("")}</div>
    ${offen.length?`<div class="lbl leg-ws-lbl">Offen</div><div class="leg-ws-chips stat">${offen.map(e=>`<button type="button" data-act="legWsSel" data-id="${esc(e.id)}">${esc(legKzA(e.kz)||"?")} ohne „Wofür“</button>`).join("")}</div>`:""}`; }
/* Klicks im Arbeitsmodus – vor den anderen Handlern, damit Klick auswählt statt ein Fenster zu öffnen */
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act="legWsSel"],[data-act="legWsBild"],[data-act="legWsTab"],[data-act="legWsWort"],[data-act="legWsZug"],[data-act="legWsDupl"],[data-act="legWsWeg"],[data-act="legWsEnde"],[data-act="legEdit"],[data-act="legNach"],[data-act="legNeuRcd"]');
  if(!b||b.disabled) return; const L=legAkt(); if(!legWsAktiv(L)) return; const a=b.dataset.act;
  if(a==="legEdit"&&b.closest(".leg-ws-r")) return;   /* „Alle Felder“ öffnet das bisherige Fenster */
  ev.stopImmediatePropagation(); ev.preventDefault(); const E=legE(L), e=E.find(x=>x.id===LEG_WS.id);
  if(a==="legWsBild"){ if(e){ const im=b.querySelector("img"); legBildGross(im&&im.currentSrc||legWsBild(e),[legKzA(e.kz),legWsName(e)].filter(Boolean).join(" · "),legWsArtikel(e)); } return; }
  if((a==="legWsSel"||a==="legEdit")&&LEG_WS.rz){ legRzToggle(L,b.dataset.id); return; }
  if(a==="legWsSel"||a==="legEdit"){ kfKlick(L,b.dataset.id,ev); return; }
  if(a==="legNach"){ kfLeeren(); LEG_WS.marke={nach:+b.dataset.i,neu:false,luecke:+b.dataset.l||0}; render(); return; }
  if(a==="legNeuRcd"){ if(kfReiheVoll(L)){ toast(kfVollText(L)); return; } kfLeeren(); LEG_WS.marke={nach:E.length-1,neu:true}; LEG_WS.kat="rcd"; LEG_WS.such=""; render(); return; }
  if(a==="legWsTab"){ if(b.dataset.v==="ein") kfLeeren(); else LEG_WS.tab=b.dataset.v; render(); return; }
  if(a==="legWsEnde"){ LEG_WS.marke=null; render(); return; }
  if(!e||L.fertig) return;
  if(a==="legWsWort"){ legWsWort(L,e,b.dataset.v); return; }
  if(false){ const w=b.dataset.v, alt=legOffen(e)?"":String(e.bez||""); const T=alt.split(/\s+/).filter(Boolean); const istW=x=>LEG_WAS.includes(x), istR=x=>LEG_RAUM.includes(x);
    const was=istR(w)?(T.find(istW)||""):w, raum=istR(w)?w:(T.find(istR)||""), rest=T.filter(x=>!istW(x)&&!istR(x)).join(" ");
    e.bez=[was,raum,rest].filter(Boolean).join(" ")||"?"; legSpeichern(L); render(); return; }
  if(a==="legWsZug"){ const i=E.indexOf(e), d=+b.dataset.d; if(legSchiebLuecke(L,e,d)){ legSpeichern(L); render(); return; } let j=i+d; while(E[j]&&E[j].rand) j+=d; if(j<0||j>=E.length) return; [E[i],E[j]]=[E[j],E[i]]; legSpeichern(L); render(); return; }
  if(a==="legWsDupl"){ kfDupl(L); return; }
  if(a==="legWsWeg"){ kfWeg(L); return; }
},true);
/* Felder in der Leiste: speichern beim Verlassen bzw. Enter */
document.addEventListener("change",ev=>{ const t=ev.target; if(!t.dataset||!t.dataset.legws) return; const L=legAkt(); if(!L||L.fertig) return; const e=legE(L).find(x=>x.id===LEG_WS.id); if(!e) return;
  const k=t.dataset.legws, v=t.value.trim(); if(k==="schutz"&&e.katalog) return;
  if(k==="was"||k==="wo"){ const T=legTeile(e); legTeileSetzen(e,k==="was"?v:T.was,k==="wo"?v:T.wo); legSpeichern(L); render(); return; }
  if(k==="bez"&&!v&&e.art==="sk") e.bez="?"; else e[k]=v; legSpeichern(L); render(); });
document.addEventListener("keydown",ev=>{ const t=ev.target; if(ev.key==="Enter"&&t.dataset&&t.dataset.legws){ ev.preventDefault(); t.blur(); } });
function legWsWort(L,e,w){ const alt=legOffen(e)?"":String(e.bez||""), T=alt.split(/\s+/).filter(Boolean), istW=x=>LEG_WAS.includes(x), istR=x=>LEG_RAUM.includes(x);
  const was=istR(w)?(T.find(istW)||""):w, raum=istR(w)?w:(T.find(istR)||""), rest=T.filter(x=>!istW(x)&&!istR(x)).join(" ");
  e.bez=[was,raum,rest].filter(Boolean).join(" ")||"?"; legSpeichern(L); render(); }
document.addEventListener("change",ev=>{ const t=ev.target; if(!t.dataset||!t.dataset.legwsw) return; const L=legAkt(); if(!L||L.fertig) return; const e=legE(L).find(x=>x.id===LEG_WS.id); if(!e) return;
  const v=t.value; if(v){ legWsWort(L,e,v); return; } const T=String(e.bez||"").split(/\s+/).filter(x=>t.dataset.legwsw==="was"?!LEG_WAS.includes(x):!LEG_RAUM.includes(x)); e.bez=T.join(" ")||"?"; legSpeichern(L); render(); });

/* Große Bildansicht (Max 28.11.2026): einpassen, Mausrad/Pinch zoomt um den Zeiger, ziehen verschiebt, Doppelklick wechselt einpassen ↔ 300 %.
   Größe wird über width/height gesetzt statt transform – SVGs bleiben so in jeder Stufe scharf. */
function legBildGross(src,titel,unter){ document.querySelector(".bv")?.remove();
  const d=document.createElement("div"); d.className="bv"; d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true");
  d.innerHTML=`<div class="bv-kopf"><span class="bv-ti"><b>${esc(titel||"Gerät")}</b>${unter?`<small>${esc(unter)}</small>`:""}</span><button type="button" data-z="-" title="Verkleinern">${icon("remove")}</button><span class="bv-pz"></span><button type="button" data-z="+" title="Vergrößern">${icon("add")}</button><button type="button" data-z="0" title="Einpassen">${icon("einpassen")}</button><button type="button" data-z="x" title="Schließen">${icon("close")}</button></div><div class="bv-fl"><img alt="" draggable="false"><span class="bv-hint">Mausrad oder Doppelklick zum Zoomen · ziehen zum Verschieben</span></div>`;
  document.body.appendChild(d); const fl=d.querySelector(".bv-fl"), im=fl.querySelector("img"), pz=d.querySelector(".bv-pz");
  let w0=0,h0=0,fit=1,s=1,x=0,y=0; const P=new Map(); let pinch=null, zug=null;
  const zeigen=()=>{ im.style.width=(w0*s)+"px"; im.style.height=(h0*s)+"px"; im.style.left=x+"px"; im.style.top=y+"px"; pz.textContent=Math.round(s/fit*100)+" %"; };
  const begrenzen=()=>{ const W=fl.clientWidth,H=fl.clientHeight,iw=w0*s,ih=h0*s; x=iw<=W?(W-iw)/2:Math.min(0,Math.max(W-iw,x)); y=ih<=H?(H-ih)/2:Math.min(0,Math.max(H-ih,y)); };
  const einpassen=()=>{ const W=fl.clientWidth,H=fl.clientHeight; fit=Math.min((W-48)/w0,(H-48)/h0); s=fit; begrenzen(); zeigen(); };
  const zoom=(f,cx,cy)=>{ const r=fl.getBoundingClientRect(); if(cx==null){ cx=r.left+r.width/2; cy=r.top+r.height/2; } const ns=Math.max(fit,Math.min(fit*12,s*f)), px=cx-r.left, py=cy-r.top;
    x=px-(px-x)*ns/s; y=py-(py-y)*ns/s; s=ns; begrenzen(); zeigen(); };
  const zu=()=>{ d.remove(); document.removeEventListener("keydown",taste,true); window.removeEventListener("resize",einpassen); };
  const taste=ev=>{ if(ev.key==="Escape"){ ev.preventDefault(); ev.stopPropagation(); zu(); } else if(ev.key==="+"||ev.key==="=") zoom(1.4); else if(ev.key==="-") zoom(1/1.4); else if(ev.key==="0") einpassen(); };
  document.addEventListener("keydown",taste,true); window.addEventListener("resize",einpassen);
  im.onload=()=>{ w0=im.naturalWidth||300; h0=im.naturalHeight||600; if(w0<200){ const k=600/h0; w0*=k; h0*=k; } einpassen(); };
  im.src=src;
  d.querySelector(".bv-kopf").addEventListener("click",ev=>{ const b=ev.target.closest("button"); if(!b) return; const z=b.dataset.z; if(z==="x") zu(); else if(z==="0") einpassen(); else zoom(z==="+"?1.4:1/1.4); });
  d.addEventListener("click",ev=>{ if(ev.target===d) zu(); });
  fl.addEventListener("wheel",ev=>{ ev.preventDefault(); fl.querySelector(".bv-hint")?.remove(); zoom(Math.exp(-ev.deltaY*.0015),ev.clientX,ev.clientY); },{passive:false});
  fl.addEventListener("dblclick",ev=>{ if(s>fit*1.05) einpassen(); else zoom(3,ev.clientX,ev.clientY); });
  fl.addEventListener("pointerdown",ev=>{ fl.setPointerCapture(ev.pointerId); P.set(ev.pointerId,[ev.clientX,ev.clientY]); fl.querySelector(".bv-hint")?.remove();
    if(P.size===2){ const [a,b]=[...P.values()]; pinch={dist:Math.hypot(a[0]-b[0],a[1]-b[1]),s}; zug=null; } else { zug=[ev.clientX,ev.clientY,x,y]; fl.classList.add("zieht"); } });
  fl.addEventListener("pointermove",ev=>{ if(!P.has(ev.pointerId)) return; P.set(ev.pointerId,[ev.clientX,ev.clientY]);
    if(pinch&&P.size===2){ const [a,b]=[...P.values()], dd=Math.hypot(a[0]-b[0],a[1]-b[1]); zoom(pinch.s*dd/pinch.dist/s,(a[0]+b[0])/2,(a[1]+b[1])/2); }
    else if(zug){ x=zug[2]+ev.clientX-zug[0]; y=zug[3]+ev.clientY-zug[1]; begrenzen(); zeigen(); } });
  const los=ev=>{ P.delete(ev.pointerId); if(P.size<2) pinch=null; if(!P.size){ zug=null; fl.classList.remove("zieht"); } };
  fl.addEventListener("pointerup",los); fl.addEventListener("pointercancel",los);
  d.querySelector('[data-z="x"]').focus(); }
