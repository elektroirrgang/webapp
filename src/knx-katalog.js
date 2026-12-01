/* ===== KNX-Gerätekatalog (1.55.0, Max 30.11.2026) =====
   Eigener Katalog nur für KNX, getrennt nach Hutschiene (REG) und Extern (Unterputz, Aufputz, Decke).
   Stammdaten: aus der Produktdatenbank (pdKnxStamm, Eingabe tools/produkte.cjs ← knx-katalog-daten.js) – aus den Datenblättern, mit Quelle je Gerät.
   Eigene Geräte und Änderungen der Firma: je Gerät ein Datensatz in „einstellungen“ (wird abgeglichen):
     {id:"kxk-…", kxk:true, gid, basis?:Stamm-ID, d:{Felder}, aus?:true}
     gid = Stamm-ID (Änderung/Ausblenden eines Stammgeräts) oder "F:<uid>" (eigenes Gerät).
   Busstrom: bus.ma (mA laut Datenblatt) oder bus.w (Leistungsaufnahme in W) – umgerechnet mit 30 V Busspannung, das steht dann auch dabei. */
const KXK_ART=[["reg","Hutschiene"],["ext","Extern"]];
const KXK_MONT=[["UP","Unterputz"],["AP","Aufputz"],["Decke","Decke"]];
const KXK_KAT=["Schaltaktor","Jalousieaktor","Dimmaktor","Heizungsaktor","Binäreingang","Analogmodul","DALI-Gateway","Spannungsversorgung","Koppler","Schnittstelle","Logik","Visualisierung","Energiezähler",
  "Taster","Tasterschnittstelle","Präsenzmelder","Bewegungsmelder","Raumtemperaturregler","Display","Anzeige","Sensor","Wetterstation","Zubehör","Sonstiges"];
const KXK_KURZ={Schaltaktor:"SA",Jalousieaktor:"JA",Dimmaktor:"DA",Heizungsaktor:"HA",Binäreingang:"BE",Analogmodul:"AN","DALI-Gateway":"DG",Spannungsversorgung:"NT",Koppler:"LK",Schnittstelle:"IP",Logik:"LG",Visualisierung:"VS",
  Energiezähler:"EZ",Taster:"TA",Tasterschnittstelle:"TS",Präsenzmelder:"PM",Bewegungsmelder:"BM",Raumtemperaturregler:"RT",Display:"DS",Anzeige:"LE",Sensor:"SE",Wetterstation:"WS",Zubehör:"ZB",Sonstiges:"··"};
const KXK_U=30;   /* Busspannung für die Umrechnung W → mA */
const kxkZ=(x,n=2)=>{ const v=+x; if(!isFinite(v)) return ""; return (Math.round(v*10**n)/10**n).toLocaleString("de-DE",{maximumFractionDigits:n}); };
/* ---- Daten ---- */
const kxkSaetze=()=>(typeof live==="function"&&DB.einstellungen?live("einstellungen"):[]).filter(r=>r.kxk&&r.gid);
/* Stammdaten kommen seit 1.63.0 aus der Produktdatenbank (produkte.js) – dort Ausgeblendetes ist auch hier ausgeblendet */
function kxkAlle(mitAus){ const S=new Map(), R=kxkSaetze();
  (typeof pdKnxStamm==="function"?pdKnxStamm():[]).forEach(x=>{ if(x.pdAus&&!mitAus) return; S.set(x.id,x.pdAus?{...x,stamm:true,aus:true}:{...x,stamm:true}); });
  R.forEach(r=>{ const b=S.get(r.gid); if(r.aus){ if(b){ if(mitAus) S.set(r.gid,{...b,aus:true,rid:r.id}); else S.delete(r.gid); } return; }
    S.set(r.gid,{...(b||{}),...(r.d||{}),id:r.gid,stamm:!!b,eigen:!b,geaendert:!!b,rid:r.id}); });
  return [...S.values()]; }
const kxkVon=id=>kxkAlle(true).find(x=>x.id===id);
/* Busstrom in mA (aus mA oder aus W bei 30 V) */
function kxkMa(e){ const b=e&&e.bus; if(!b) return null; if(b.ma!=null&&b.ma!=="") return +b.ma; if(b.w!=null) return b.w/KXK_U*1000; return null; }
function kxkBusKurz(e){ const b=e&&e.bus; if(!b) return "–"; if(b.ma!=null&&b.ma!=="") return `${b.typ&&b.typ!=="max."?b.typ+" ":b.typ==="max."?"≤ ":""}${kxkZ(b.ma,1)} mA`; return `≈ ${kxkZ(kxkMa(e),1)} mA`; }
function kxkWText(b){ const w=+b.w, i=w/KXK_U, i21=w/21;
  return `Leistungsaufnahme am Bus ${b.lt?"< ":""}${kxkZ(w,3)} W${b.reihe?" (größter Wert der Baureihe – das Datenblatt nennt mehrere)":b.sp?` (Spalte ${b.sp} der Tabelle im Datenblatt)`:""}. Umgerechnet mit ${KXK_U} V Busspannung: ${kxkZ(w,3)} W ÷ ${KXK_U} V = ${kxkZ(i,5)} A = ${kxkZ(i*1000,2)} mA. Bei 21 V am Leitungsende wären es ${kxkZ(w,3)} W ÷ 21 V = ${kxkZ(i21*1000,2)} mA.`; }
function kxkBusLang(e){ const b=e&&e.bus; if(!b) return "In den Unterlagen des Herstellers, die ausgewertet wurden, steht keine Stromaufnahme am Bus – bitte aus dem Datenblatt eintragen (Bearbeiten).";
  if(b.db) return `${kxkZ(b.ma,2)} mA laut Produktdatenbank des Herstellers (knxprod) – derselbe Wert, mit dem die ETS rechnet.${e.busDs&&e.busDs.w!=null?` Zum Vergleich das Datenblatt: ${kxkWText(e.busDs)}`:""}`;
  if(b.ma!=null&&b.ma!=="") return `${b.typ?b.typ+" ":""}${kxkZ(b.ma,2)} mA${b.hand?" (von Hand eingetragen)":""}`;
  return kxkWText(b); }
/* ---- Ansicht ---- */
const KXK={art:"reg",h:"",kat:"",mont:"",q:"",aus:false};
const kxkChip=(act,v,t,an,n)=>`<button type="button" class="kxk-c" data-act="${act}" data-v="${esc(v)}" aria-pressed="${!!an}">${esc(t)}${n!=null?`<small>${n}</small>`:""}</button>`;
function kxkGefiltert(A){ const q=KXK.q.trim();
  return A.filter(e=>e.art===KXK.art&&(!KXK.h||e.h===KXK.h)&&(!KXK.kat||e.kat===KXK.kat)&&(!KXK.mont||(e.mont||"")===KXK.mont)&&(!q||suPasst(q,e.h,e.nr,e.nr2||"",e.name,e.kat,e.info||"",e.notiz||"")))
    .sort((a,b)=>a.h.localeCompare(b.h,"de")||KXK_KAT.indexOf(a.kat)-KXK_KAT.indexOf(b.kat)||String(a.nr).localeCompare(String(b.nr),"de",{numeric:true})); }
function kxkZeile(e){ const m=e.art==="reg"?[e.te&&`${kxkZ(e.te,1)} TE`,e.kan&&`${e.kan} ${e.kat==="Binäreingang"||e.kat==="Tasterschnittstelle"?"Eingänge":"Kanäle"}`,e.a,e.nt&&`${e.nt} mA Ausgang`]:[(KXK_MONT.find(x=>x[0]===e.mont)||[])[1],e.kan&&`${e.kan}-fach`];
  return `<button type="button" class="kxk-z" data-act="kxkAuf" data-id="${esc(e.id)}"><span class="kxk-si">${kxkSymbolKlein(e)}</span>
    <span class="kxk-n"><b>${esc(e.name||e.nr)}</b><small>${esc([e.h,e.nr].filter(Boolean).join(" · "))}</small></span>
    <span class="kxk-m">${esc(m.filter(Boolean).join(" · ")||e.kat)}</span><span class="kxk-b${e.bus?"":" leer"}">${esc(kxkBusKurz(e))}</span>
    <span class="kxk-s">${e.sec?`<i class="kxk-p">Secure</i>`:""}${e.eigen?`<i class="kxk-p e">eigen</i>`:e.geaendert?`<i class="kxk-p e">geändert</i>`:""}</span></button>`; }
function kxkListe(){ const A=kxkAlle(), F=kxkGefiltert(A), aus=kxkAlle(true).filter(e=>e.aus);
  return `<p class="kxk-zahl">${F.length} ${F.length===1?"Gerät":"Geräte"}${KXK.q||KXK.h||KXK.kat||KXK.mont?" gefunden":""}</p>
    ${F.length?`<div class="kxk-l">${F.map(kxkZeile).join("")}</div>`:`<p class="kxk-leer">Kein Gerät für diese Auswahl.</p>`}
    ${aus.length?`<div class="kxk-aus"><button type="button" class="kxt-bt" data-act="kxkAusL">${KXK.aus?"Ausgeblendete verbergen":`${aus.length} ausgeblendete Stammgeräte zeigen`}</button>
      ${KXK.aus?`<div class="kxk-l">${aus.map(e=>`<div class="kxk-z aus"><span class="kxk-i">${esc(KXK_KURZ[e.kat]||"··")}</span><span class="kxk-n"><b>${esc(e.name)}</b><small>${esc(e.h+" · "+e.nr)}</small></span><span></span><span></span><button type="button" class="kxt-bt" data-act="kxkEin" data-id="${esc(e.id)}">Wieder einblenden</button></div>`).join("")}</div>`:""}</div>`:""}`; }
function kxkFilter(){ const A=kxkAlle(), T=A.filter(e=>e.art===KXK.art), H=[...new Set(T.map(e=>e.h))].sort((a,b)=>a.localeCompare(b,"de"));
  if(KXK.h&&!H.includes(KXK.h)) KXK.h=""; const K=KXK_KAT.filter(k=>T.some(e=>e.kat===k&&(!KXK.h||e.h===KXK.h))); if(KXK.kat&&!K.includes(KXK.kat)) KXK.kat="";
  const z=f=>T.filter(f).length;
  return `<div class="kxk-tabs" role="tablist">${KXK_ART.map(([v,t])=>`<button type="button" role="tab" data-act="kxkArt" data-v="${v}" aria-selected="${KXK.art===v}"><b>${t}</b><small>${A.filter(e=>e.art===v).length}</small></button>`).join("")}</div>
    <label class="vpo-such kxk-such">${icon("vpSuche")}<input id="kxkQ" type="search" placeholder="Bestellnummer, Bezeichnung, Hersteller" value="${esc(KXK.q)}" autocomplete="off"></label>
    <div class="kxk-f"><span class="kxk-fl">Hersteller</span>${kxkChip("kxkH","","Alle",!KXK.h)}${H.map(h=>kxkChip("kxkH",h,h,KXK.h===h,z(e=>e.h===h))).join("")}</div>
    ${KXK.art==="ext"?`<div class="kxk-f"><span class="kxk-fl">Montage</span>${kxkChip("kxkM","","Alle",!KXK.mont)}${KXK_MONT.map(([v,t])=>kxkChip("kxkM",v,t,KXK.mont===v,z(e=>(e.mont||"")===v&&(!KXK.h||e.h===KXK.h)))).join("")}</div>`:""}
    <div class="kxk-f"><span class="kxk-fl">Geräteart</span>${kxkChip("kxkK","","Alle",!KXK.kat)}${K.map(k=>kxkChip("kxkK",k,k,KXK.kat===k,z(e=>e.kat===k&&(!KXK.h||e.h===KXK.h)))).join("")}</div>`; }
function kxkInhalt(){ return `<div class="kxk"><div class="kxk-kopf">${kxkFilter()}</div><div id="kxkRes">${kxkListe()}</div>
  <p class="meta kxk-fuss">Busstrom bei MDT aus der Produktdatenbank des Herstellers (knxprod) – derselbe Wert wie in der ETS; Merten/Schneider aus den Gebrauchsanleitungen (se.com). Steht nur eine Leistung in W im Datenblatt, rechnet die App mit ${KXK_U} V in mA um. Quelle steht bei jedem Gerät. Eigene Geräte und Änderungen gelten für die ganze Firma.</p></div>`; }
/* ---- iPad/Handy: wie der Netzwerk-Katalog – Suche mit Filterknopf, Kacheln, Steckbrief-Seite; nur ansehen ---- */
const kxkFakten=e=>(e.art==="reg"?[e.kan&&`${e.kan} ${e.kat==="Binäreingang"||e.kat==="Tasterschnittstelle"?"Eingänge":"Kanäle"}`,e.te&&`${kxkZ(e.te,1)} TE`,e.nt&&`${e.nt} mA Ausgang`,e.bus&&kxkBusKurz(e)]
  :[(KXK_MONT.find(x=>x[0]===e.mont)||[])[1],e.kan&&`${e.kan}-fach`,e.bus&&kxkBusKurz(e)]).filter(Boolean).join(" · ")||e.kat;
FDEF.kxk={std:{sort:"kat",art:"alle",h:"alle",kat:"alle",mont:"alle"},sort:[["kat","Nach Geräteart"],["h","Nach Hersteller"],["nr","Bestellnummer A–Z"]],
  gruppen:[{k:"art",t:"Bereich",opts:[["alle","Alle"],...KXK_ART]},
    {k:"h",t:"Hersteller",get opts(){ return [["alle","Alle"],...[...new Set(kxkAlle().map(e=>e.h))].sort((a,b)=>a.localeCompare(b,"de")).map(h=>[h,h])]; }},
    {k:"kat",t:"Geräteart",get opts(){ const A=kxkAlle(), a=fW("kxk","art"); return [["alle","Alle"],...KXK_KAT.filter(k=>A.some(e=>e.kat===k&&(a==="alle"||e.art===a))).map(k=>[k,k])]; }},
    {k:"mont",t:"Montage (extern)",opts:[["alle","Alle"],...KXK_MONT]}],
  liste:()=>kxkMobListe()};
if(typeof SU_LISTE!=="undefined") SU_LISTE.kxk=()=>kxkMobListe();
function kxkKachel(e,so){ return `<button class="ktile" data-act="kxkAuf" data-id="${esc(e.id)}"><span class="ktile-bild"><span class="kxk-tb">${kxkSymbol(e)}</span></span>
  <span class="ktile-t"><b>${esc(e.name||e.nr)}</b><span>${esc(kxkFakten(e))}</span><small>${esc(so==="h"?e.nr:`${e.h} · ${e.nr}`)}</small></span></button>`; }
function kxkMobListe(){ const n="kxk", q=String(query||"").trim(), so=fW(n,"sort"), art=fW(n,"art"), h=fW(n,"h"), kat=fW(n,"kat"), mont=fW(n,"mont");
  const L=kxkAlle().filter(e=>(art==="alle"||e.art===art)&&(h==="alle"||e.h===h)&&(kat==="alle"||e.kat===kat)&&(mont==="alle"||e.art==="ext"&&(e.mont||"")===mont)&&(!q||suPasst(q,e.h,e.nr,e.nr2||"",e.name,e.kat,e.info||"",e.notiz||"")))
    .sort((a,b)=>String(a.nr).localeCompare(String(b.nr),"de",{numeric:true}));
  const info=fInfo(n,L.length,"Gerät","Geräte");
  if(!L.length) return `${info}<p class="meta" style="text-align:center;margin-top:24px">${q?`Nichts gefunden für „${esc(query)}“.`:"Keine Geräte für diesen Filter."}</p>`;
  if(so==="nr") return info+`<div class="katgrid">${L.map(e=>kxkKachel(e,so)).join("")}</div>`;
  const grp=new Map(); (so==="kat"?KXK_KAT.flatMap(k=>L.filter(e=>e.kat===k)).concat(L.filter(e=>!KXK_KAT.includes(e.kat))):[...L].sort((a,b)=>a.h.localeCompare(b.h,"de"))).forEach(e=>{ const k=so==="kat"?e.kat||"Sonstiges":e.h; if(!grp.has(k)) grp.set(k,[]); grp.get(k).push(e); });
  return info+[...grp].map(([k,G])=>`<div class="sec-lbl">${esc(k)} · ${G.length}</div><div class="katgrid">${G.map(e=>kxkKachel(e,so)).join("")}</div>`).join(""); }
/* Steckbrief-Seite (wie im Netzwerk-Katalog) */
function kxkSteckbrief(e){ const z=(l,v)=>v!=null&&v!==""&&v!==false?`<div class="iz"><span>${esc(l)}</span><b>${esc(String(v))}</b></div>`:"", M=(KXK_MONT.find(x=>x[0]===e.mont)||[])[1];
  const stb=[z("Hersteller",e.h),z("Bestellnummer",e.nr),z("Zweite Nummer",e.nr2),z("Geräteart",e.kat),z("Bereich",(KXK_ART.find(x=>x[0]===e.art)||[])[1]),z("Montage",M),
    z("Busstrom",e.bus?kxkBusKurz(e):"unbekannt"),z(e.kat==="Binäreingang"||e.kat==="Tasterschnittstelle"?"Eingänge":"Kanäle",e.kan),z("Breite",e.te?`${kxkZ(e.te,1)} TE (${kxkZ(e.te*18,0)} mm)`:""),
    z("Schaltstrom je Kanal",e.a),z("Ausgangsstrom",e.nt?`${e.nt} mA`:""),z("Hilfsspannung",e.hs),z("KNX Secure",e.sec?"ja":"")].join("");
  const quelle=e.q?`<a href="${esc(e.q)}" target="_blank" rel="noopener">${esc(e.q.replace(/^https?:\/\/(www\.)?/,"").split("/")[0])} – ${e.q.endsWith(".pdf")?"Datenblatt":"Produktseite"}</a>`:"";
  const V=typeof kxProjekte==="function"?kxProjekte().map(g=>({g,n:(g.knx.geraete||[]).filter(d=>d.prod===e.id).length})).filter(x=>x.n):[];
  return `<div class="narrow"><div class="sec-row"><div class="sec-lbl">Steckbrief</div></div>
    <div class="infok kat-kopf"><div class="kat-bild"><span class="kxk-tb gross">${kxkSymbol(e)}</span></div>
      <div class="kat-daten">${stb}<div class="by">${e.eigen?"Eigenes Gerät der Firma. ":e.geaendert?"Von euch geändert. ":""}${quelle?`Quelle: ${quelle}`:""}</div></div></div>
    <section class="card kxk-st"><h3>Busstrom</h3><p>${esc(kxkBusLang(e))}</p>${(e.bus&&e.bus.z)||(e.busDs&&e.busDs.z)?`<p class="meta">Im Datenblatt: „${esc((e.busDs&&e.busDs.z)||e.bus.z)}“</p>`:""}
      ${e.info?`<p>${esc(e.info)}</p>`:""}${e.notiz?`<p>${esc(e.notiz)}</p>`:""}</section>
    ${V.length?`<div class="sec-lbl">In Projekten</div>${ecListe(V.map(({g,n})=>ecLi({lead:icon("knx"),kopf:esc(ecOrt(g.ortId).titel),text:`${n}× verbaut`,act:"kxAuf",extra:` data-g="${esc(g.id)}"`})))}`:""}
    <p class="meta" style="margin:16px 4px">Geräte ändern, ausblenden oder neu anlegen geht am PC in der KNX-Planung.</p></div>`; }
/* in der App: PC ohne Programmfenster wie bisher, iPad/Handy wie die Haupt-Apps */
function kxkView(){ if(typeof kxPC==="function"&&!kxPC()){ if(nav.id){ const e=kxkVon(nav.id); if(e) return kxkSteckbrief(e); }
    return `<div class="narrow">${searchBar("Bestellnummer, Bezeichnung, Hersteller",fKnopf("kxk"))}<div id="res">${kxkMobListe()}</div></div>`; }
  return `<div class="narrow kxk-app">${kxkInhalt()}</div>`; }
/* im Programmfenster KNX-Planung */
function kxoKatalog(){ document.title="Gerätekatalog · KNX-Planung · Elektro Irrgang";
  const rail=kxoRail(`<button type="button" class="vpo-nb" data-act="kxkNeu">${icon("add")}<span>Neues Gerät</span></button>
    <button type="button" class="vpo-ni" data-act="kxoSeite" data-v=""><span class="vpo-ind">${icon("home")}</span><span>Projekte</span></button>
    <button type="button" class="vpo-ni" aria-current="page"><span class="vpo-ind">${icon("kxkKat")}</span><span>Gerätekatalog</span></button>
    <button type="button" class="vpo-ni" data-act="kxTypen"><span class="vpo-ind">${icon("kxListe")}</span><span>Gerätearten</span></button>
    <button type="button" class="vpo-ni" data-act="kxVorlAuf"><span class="vpo-ind">${icon("kxRaum")}</span><span>Raumvorlagen</span></button>
    <button type="button" class="vpo-ni" data-act="knxEti"><span class="vpo-ind">${icon("tag")}</span><span>Etiketten</span></button>`);
  return kxoHuelle(rail,kxoKopf("KNX-Gerätekatalog",`${kxkAlle().length} Geräte`),`<div class="vpo-breit">${kxkInhalt()}</div>`); }
Object.assign(IC,{kxkKat:"M4 6h18V4H4c-1.1 0-2 .9-2 2v11H0v3h14v-3H4V6zm19 2h-6c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V9c0-.55-.45-1-1-1zm-1 9h-4v-7h4v7z"});
/* ---- Detail ---- */
function kxkDlg(id){ const e=kxkVon(id); if(!e) return; const M=(KXK_MONT.find(x=>x[0]===e.mont)||[])[1];
  const z=(k,v,wichtig)=>v!=null&&v!==""&&v!==false?`<div class="kxk-dz${wichtig?" w":""}"><span>${esc(k)}</span><b>${v}</b></div>`:"";
  const quelle=e.q?`<a href="${esc(e.q)}" target="_blank" rel="noopener">${esc(e.q.replace(/^https?:\/\/(www\.)?/,"").split("/")[0])} – ${e.q.endsWith(".pdf")?"Datenblatt":"Produktseite"}</a>`:"";
  const gk=e.gk&&typeof GK_MAP!=="undefined"&&GK_MAP.get(e.gk);
  dialog(e.name||e.nr,`<div class="kxk-d">
    <div class="kxk-dk"><span class="kxk-dsym">${kxkSymbol(e)}</span><span><b>${esc(e.h)} · ${esc(e.nr)}</b><small>${esc([e.kat,(KXK_ART.find(x=>x[0]===e.art)||[])[1],M].filter(Boolean).join(" · "))}</small></span>
      ${e.sec?`<i class="kxk-p">KNX Secure</i>`:""}${e.eigen?`<i class="kxk-p e">eigenes Gerät</i>`:e.geaendert?`<i class="kxk-p e">von euch geändert</i>`:""}</div>
    <div class="kxk-dg">${z("Busstrom",esc(kxkBusKurz(e)),true)}${z("Kanäle / Eingänge",e.kan)}${z("Breite",e.te?esc(kxkZ(e.te,1))+" TE ("+esc(kxkZ(e.te*18,0))+" mm)"+(e.teq?"<small>Maß aus der Katalog-Grafik</small>":""):"")}${z("Schaltstrom je Kanal",esc(e.a||""))}
      ${z("Ausgangsstrom",e.nt?esc(e.nt)+" mA":"")}${z("Hilfsspannung",esc(e.hs||""))}${z("Zweite Bestellnummer",esc(e.nr2||""))}${z("Grafik im Verteilerplan",gk?"vorhanden":"")}</div>
    <p class="kxk-dt">${esc(kxkBusLang(e))}</p>
    ${(e.bus&&e.bus.z)||(e.busDs&&e.busDs.z)?`<p class="kxk-dt q">Im Datenblatt: „${esc((e.busDs&&e.busDs.z)||e.bus.z)}“</p>`:""}
    ${e.info?`<p class="kxk-dt">${esc(e.info)}</p>`:""}${e.notiz?`<p class="kxk-dt n">${esc(e.notiz)}</p>`:""}
    ${quelle?`<p class="kxk-dq">Quelle: ${quelle}</p>`:""}</div>`,
    `${e.stamm?`<button class="btn-text" data-act="kxkAus" data-id="${esc(e.id)}" style="color:var(--err)">Ausblenden</button>`:`<button class="btn-text" data-act="kxkWeg" data-id="${esc(e.id)}" style="color:var(--err)">Löschen</button>`}
    ${e.geaendert?`<button class="btn-text" data-act="kxkZurueck" data-id="${esc(e.id)}">Original</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button><button class="btn-text" data-act="kxkBearb" data-id="${esc(e.id)}">Bearbeiten</button>`,{breit:true}); }
/* ---- Bearbeiten / Neu ---- */
let KXK_E=null;
const KXK_FELD=[["h","Hersteller"],["nr","Bestellnummer"],["name","Bezeichnung"],["kan","Kanäle / Eingänge","numeric"],["te","Breite in TE","decimal"],["a","Schaltstrom je Kanal"],["ma","Busstrom (mA)","decimal"],["nt","Ausgangsstrom (mA)","numeric"],["hs","Hilfsspannung"],["info","Beschreibung"],["notiz","Notiz"],["q","Quelle (Link zum Datenblatt)"]];
function kxkBearb(id){ const e=id?kxkVon(id):null;
  KXK_E=e?{id:e.id,stamm:!!e.stamm,h:e.h||"",nr:e.nr||"",name:e.name||"",art:e.art||"reg",mont:e.mont||"",kat:e.kat||"Sonstiges",kan:e.kan?String(e.kan):"",te:e.te?String(e.te).replace(".",","):"",a:e.a||"",
      ma:e.bus&&e.bus.ma!=null&&e.bus.ma!==""?String(e.bus.ma).replace(".",","):"",maAus:e.bus&&e.bus.w!=null&&!(e.bus.ma!=null&&e.bus.ma!=="")?kxkMa(e):null,nt:e.nt?String(e.nt):"",hs:e.hs||"",sec:!!e.sec,info:e.info||"",notiz:e.notiz||"",q:e.q||"",bus:e.bus||null}
    :{id:"",stamm:false,h:KXK.h||"",nr:"",name:"",art:KXK.art,mont:KXK.art==="ext"?(KXK.mont||"UP"):"",kat:KXK.kat||"",kan:"",te:"",a:"",ma:"",nt:"",hs:"",sec:false,info:"",notiz:"",q:"",bus:null};
  kxkBearbDlg(); }
function kxkMerk(){ if(!KXK_E) return; KXK_FELD.forEach(([k])=>{ const f=document.getElementById("f_kxk_"+k); if(f) KXK_E[k]=f.value; }); }
function kxkBearbDlg(){ const S=KXK_E, f=(k,o={})=>{ const d=KXK_FELD.find(x=>x[0]===k); return tf("kxk_"+k,d[1],S[k],{form:true,...(d[2]?{im:d[2]}:{}),...o}); };
  const reg=S.art==="reg";
  dialog(S.id?"Gerät bearbeiten":"Neues KNX-Gerät",`<div class="kxk-e">
    <div class="lbl">Bereich</div><div class="kxk-f">${KXK_ART.map(([v,t])=>kxkChip("kxkEArt",v,t,S.art===v)).join("")}</div>
    ${reg?"":`<div class="lbl">Montage</div><div class="kxk-f">${[...KXK_MONT,["","nicht angegeben"]].map(([v,t])=>kxkChip("kxkEMont",v,t,S.mont===v)).join("")}</div>`}
    <div class="lbl">Geräteart</div><div class="kxk-f">${KXK_KAT.map(k=>kxkChip("kxkEKat",k,k,S.kat===k)).join("")}</div>
    <div class="knx-felder kxk-eg">${f("h")}${f("nr")}${f("name",{full:true})}${f("kan")}${reg?f("te"):""}${["Schaltaktor","Jalousieaktor","Heizungsaktor","Dimmaktor"].includes(S.kat)?f("a",{ph:"z. B. 16 A"}):""}
      ${f("ma",{ph:S.maAus!=null?`≈ ${kxkZ(S.maAus,1)} aus dem Datenblatt`:"laut Datenblatt"})}${S.kat==="Spannungsversorgung"?f("nt",{ph:"z. B. 640"}):""}${f("hs",{ph:"z. B. AC 230 V"})}</div>
    <div class="lbl">KNX Secure</div><div class="kxk-f">${kxkChip("kxkESec","1","ja",S.sec)}${kxkChip("kxkESec","","nein",!S.sec)}</div>
    <div class="knx-felder kxk-eg">${f("info",{full:true})}${f("notiz",{full:true})}${f("q",{full:true,ph:"https://…"})}</div>
    ${S.stamm?`<p class="meta" style="margin:8px 4px 0">Änderungen an einem Stammgerät gelten für die ganze Firma. Unter „Original“ kommt der Stand aus dem Datenblatt zurück.</p>`:""}</div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="kxkEAbbr">Abbrechen</button><button class="btn-text" data-act="kxkEOk">Speichern</button>`,{breit:true}); }
function kxkSatz(gid){ return kxkSaetze().find(r=>r.gid===gid); }
function kxkEOk(){ kxkMerk(); const S=KXK_E; if(!S) return;
  const h=S.h.trim(), nr=S.nr.trim(), name=S.name.trim(); if(!h||!nr){ toast("Hersteller und Bestellnummer fehlen"); return; }
  if(!S.kat){ toast("Bitte eine Geräteart wählen"); return; }
  const n=v=>{ const x=+String(v).replace(",",".").replace(/[^\d.]/g,""); return String(v).trim()!==""&&isFinite(x)?x:null; };
  if(!S.id&&kxkAlle(true).some(e=>e.h.toLowerCase()===h.toLowerCase()&&String(e.nr).toLowerCase()===nr.toLowerCase())){ toast("Das Gerät gibt es schon im Katalog"); return; }
  const d={h,nr,name:name||nr,art:S.art,kat:S.kat,mont:S.art==="ext"?S.mont:"",kan:n(S.kan),te:S.art==="reg"?n(S.te):null,a:S.a.trim(),nt:n(S.nt),hs:S.hs.trim(),sec:S.sec,info:S.info.trim(),notiz:S.notiz.trim(),q:S.q.trim()};
  const ma=n(S.ma); d.bus=ma!=null?(S.bus&&+S.bus.ma===ma?S.bus:{ma,hand:1}):(S.bus&&S.bus.w!=null&&!(S.bus.ma!=null&&S.bus.ma!=="")?S.bus:null);
  Object.keys(d).forEach(k=>{ if(d[k]===null||d[k]==="") delete d[k]; }); if(!d.sec) delete d.sec;
  if(S.stamm){ const st=((typeof pdKnxStamm==="function"?pdKnxStamm():[]).find(x=>x.id===S.id)||{}), lz=v=>v==null||v===""||v===false?"":JSON.stringify(v);   /* nur die Abweichungen vom Datenblatt speichern */
    ["h","nr","name","art","kat","mont","kan","te","a","nt","hs","sec","info","notiz","q","bus"].forEach(k=>{ if(lz(d[k])===lz(st[k])) delete d[k]; else if(d[k]==null) d[k]=""; }); }
  const gid=S.id||"F:"+uid(), alt=kxkSatz(gid), r=alt||{id:"kxk-"+uid(),kxk:true,gid};
  if(S.stamm) r.basis=gid; r.d=d; delete r.aus; r.deleted=false; saveRec("einstellungen",r,!alt);
  KXK_E=null; closeOverlays(); render(); toast(S.id?"Gerät gespeichert":"Gerät angelegt"); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="kxk"]'); if(!b) return; const a=b.dataset.act; if(!/^kxk[A-Z]/.test(a)) return; e.stopPropagation(); e.preventDefault();
  const neu=()=>{ const r=document.getElementById("kxkRes"); if(r) r.innerHTML=kxkListe(); };
  const filt=()=>{ const k=document.querySelector(".kxk-kopf"); if(k){ const f=document.activeElement&&document.activeElement.id==="kxkQ"; k.innerHTML=kxkFilter(); if(f){ const q=document.getElementById("kxkQ"); if(q){ q.focus(); q.setSelectionRange(q.value.length,q.value.length); } } } neu(); };
  if(a==="kxkArt"){ KXK.art=b.dataset.v; KXK.kat=""; KXK.mont=""; filt(); return; }
  if(a==="kxkH"){ KXK.h=b.dataset.v; filt(); return; }
  if(a==="kxkK"){ KXK.kat=b.dataset.v; filt(); return; }
  if(a==="kxkM"){ KXK.mont=b.dataset.v; filt(); return; }
  if(a==="kxkAusL"){ KXK.aus=!KXK.aus; neu(); return; }
  if(a==="kxkAuf"){ if(typeof kxPC==="function"&&!kxPC()){ closeOverlays(); go({v:"kxk",id:b.dataset.id,...(nav.v==="kx"?{von:{v:"kx",g:nav.g,tab:nav.tab}}:nav.v==="kxk"?{}:{von:{...nav}})}); scrollTo(0,0); return; } kxkDlg(b.dataset.id); return; }
  if(a==="kxkZuKat"){ go({v:"kxk"}); return; }
  if(a==="kxkNeu"){ kxkBearb(""); return; }
  if(a==="kxkBearb"){ kxkBearb(b.dataset.id); return; }
  if(a==="kxkEAbbr"){ KXK_E=null; closeOverlays(); return; }
  if(a==="kxkEOk"){ kxkEOk(); return; }
  if(a==="kxkEArt"||a==="kxkEMont"||a==="kxkEKat"||a==="kxkESec"){ if(!KXK_E) return; kxkMerk(); const v=b.dataset.v;
    if(a==="kxkEArt"){ KXK_E.art=v; if(v==="ext"&&!KXK_E.mont) KXK_E.mont="UP"; } if(a==="kxkEMont") KXK_E.mont=v; if(a==="kxkEKat") KXK_E.kat=v; if(a==="kxkESec") KXK_E.sec=!!v; kxkBearbDlg(); return; }
  if(a==="kxkAus"||a==="kxkEin"||a==="kxkWeg"||a==="kxkZurueck"){ const id=b.dataset.id, r=kxkSatz(id);
    if(a==="kxkAus"){ const x=r||{id:"kxk-"+uid(),kxk:true,gid:id,basis:id}; x.aus=true; delete x.d; x.deleted=false; saveRec("einstellungen",x,!r); toast("Ausgeblendet – unten in der Liste wieder einblendbar"); }
    else if(r){ r.deleted=true; saveRec("einstellungen",r,false); toast(a==="kxkEin"?"Wieder eingeblendet":a==="kxkZurueck"?"Stand aus dem Datenblatt":"Gerät gelöscht"); }
    closeOverlays(); render(); return; } },true);
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="kxkQ"){ KXK.q=e.target.value; const r=document.getElementById("kxkRes"); if(r) r.innerHTML=kxkListe(); } });
