/* ===== Installationsplan (Max 29.11.2026, Stufe 1) =====
   Gebäudepläne am PC in derselben Oberfläche wie der Verteilerplan: Titelzeile, Register mit Menüband,
   schwebende Werkzeugleiste links, Eigenschaften rechts, Pläne des Kunden als Reiter unten, Statusleiste.
   Die Bühne (PDF als Canvas, Einträge als SVG), Gesten und Werkzeuge kommen aus plaene.js (PN).
   Neu: ein Symbol oder eine Leitung gehört zu einem Stromkreis aus dem Verteilerplan (planeintraege.sk / .vId).
   iPad und Handy behalten die bisherige Planansicht (ansehen, auf der Baustelle Änderungen eintragen). */
const IP={tab:"Start",panel:true};
const ipAn=()=>typeof VP!=="undefined"&&VP.geraet==="pc";
IC.ipVert=IC.ipVert||"M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v14h14V5H5zm2 2h2v4H7V7zm4 0h2v4h-2V7zm4 0h2v4h-2V7zM7 14h10v2H7v-2z";

/* ---- Stromkreise aus den Verteilern des Gebäudes ---- */
function ipKreise(p){ const g=typeof ecGeb==="function"?ecGeb(p.ortId):null; if(!g||!g.id) return [];
  const R=[]; (g.verteiler||[]).forEach(v=>{ const L=typeof vtL==="function"?vtL(g.id,v.id):null; if(!L) return;
    (L.eintraege||[]).forEach(e=>{ if(e.art!=="sk") return; const s=(g.stromkreise||[]).find(x=>x.id===e.id)||{};
      R.push({id:e.id,vId:v.id,gid:g.id,kz:(typeof vpKz==="function"?vpKz(e.kz):e.kz)||"",bez:e.bez||"",schutz:e.schutz||"",ort:(s.vp&&s.vp.t2)||"",vName:v.name||"Verteiler"}); }); });
  return R; }
const ipKreis=(p,id)=>id?ipKreise(p).find(k=>k.id===id)||null:null;
const ipKTxt=k=>k?`${k.kz} ${k.bez}`.trim():"";
/* für den Verteilerplan: Räume und Anzahl Symbole eines Stromkreises aus allen Installationsplänen */
function ipRaeumeFuer(skId){ const N=new Set(); live("planeintraege").forEach(e=>{ if(e.sk!==skId||e.deleted||e.x==null) return; const p=pnVon(e.planId); const r=p&&pnRaumVon(p,[e.x,e.y]); if(r&&r.name) N.add(r.name); }); return [...N]; }
const ipSymFuer=skId=>live("planeintraege").filter(e=>e.sk===skId&&!e.deleted);
/* Beschriftung am Symbol im Plan (nur Fachplan): Kennzeichen des Stromkreises */
function ipSymLabel(p,e,S,fs,c){ if(!ipAn()||!e.sk) return ""; const k=ipKreis(p,e.sk); if(!k) return "";
  return `<text x="${e.x}" y="${e.y-S*.68}" text-anchor="middle" font-size="${fs*.8}" font-weight="700" fill="${c}" paint-order="stroke" stroke="#fff" stroke-width="${fs*.25}">${esc(k.kz.replace(/^-/,""))}</text>`; }

/* ---- Menüband ---- */
function ipBefehle(p,darf){ const x=(act,t,i,o={})=>({act,t,i,...o}), w=(v,t,i,o={})=>x("pnWerk",t,i,{v,an:PN.werk===v,gross:1,...o});
  const off=pnOffen(p.id).length, gk=Object.keys(PN_GW).filter(g=>pnSymFuer(p).some(s=>s[2]===g));
  const gwIc={strom:"pnSym",licht:"vpwHell",daten:"pnLeitung",bus:"vpAkt",sonst:"plan",infra:"plan"};
  return {
    Datei:[x("ipDrucken","Drucken / PDF","druck",{k:"Strg+P"}),{sep:1},...(darf?[x("ipNeu","Neuer Plan","add")]:[]),x("pnMenue","Plan: Bezeichnung, Seite, Datei","doc"),...(darf?[x("pnMassStart","Maßstab festlegen","pnMass")]:[]),...(p.dateiId?[x("dateiOeffnen","Original-PDF öffnen","pdf",{id:p.dateiId})]:[]),x("ipVerteiler","Verteilerplan öffnen","ipVert"),
      {sep:1},x("ipHilfe","Tastenkürzel","vpwTasten",{k:"F1"}),x("pwZur",PW_PROG?"Zur Übersicht":"Schließen","back"),...(PW_PROG?[x("pwFensterZu","Programm beenden","close")]:[])],
    Start:[["Werkzeuge",[w("hand","Auswählen","vpwAuswahl",{tip:"Wand, Symbol, Leitung oder Raum anklicken – rechts stehen die Eigenschaften. Doppelklick auf eine Wand öffnet die Wandansicht"}),...(darf?[w("stift","Skizze","pnStift"),w("text","Text","pnText")]:[])]],
      ...(darf?[["Bauteile",[w("wand","Wand","pnWand",{tip:"Ecken nacheinander klicken · Länge eintippen + Enter · Doppelklick beendet"}),w("tuer","Tür","ipTuer"),w("fenster","Fenster","ipFenster"),w("raum","Raum","pnRaum")]]]:[]),
      ["Darstellung",[x("pnAns","Fachplan","plan",{v:"fach",an:pnAnsicht(p)==="fach",gross:1,tip:"Alle Einträge mit Kennzeichen"}),x("pnAns","Baustelle","pnHand",{v:"bau",an:pnAnsicht(p)==="bau",gross:1,tip:"Raumnamen groß, Änderungen von der Baustelle markiert"})]],
      ["Änderungen",[x("ipAend","Von der Baustelle","warn",{gross:1,badge:off?String(off):"",tip:off?`${off} Änderungen noch nicht übernommen`:"Keine offenen Änderungen"})]]],
    Einfügen:darf?[["Symbole",gk.map(g=>x("ipSymGw",({strom:"Steckdosen",licht:"Licht",daten:"Daten",bus:"KNX",infra:"Außen",sonst:"Sonstiges"})[g]||PN_GW[g][0],gwIc[g]||"pnSym",{v:g,gross:1,dd:1,dot:PN_GW[g][1],an:PN.werk==="sym"&&pnSymDef(PN.sym)[2]===g}))],
      ["Bauteile",[w("wand","Wand","pnWand",{tip:"Ecken nacheinander klicken · Länge eintippen + Enter · Doppelklick beendet"}),w("tuer","Tür","ipTuer",{tip:"Auf eine Wand klicken"}),w("durch","Durchgang","ipDurch",{tip:"Öffnung ohne Tür – auf eine Wand klicken"}),w("fenster","Fenster","ipFenster",{tip:"Auf eine Wand klicken"})]],
      ["Zeichnen",[w("leitung","Leitung","pnLeitung",{tip:"Punkte nacheinander setzen, Doppelklick beendet"}),w("text","Text","pnText")]],
      ["Grundriss",[x("ipAusPdf","Aus dem PDF","plan",{gross:1,tip:"Wände, Türen und Fenster aus dem Architekten-PDF übernehmen – danach nur noch prüfen"})]],
      ["Raum",[w("raum","Raum","pnRaum",{tip:"In den Raum klicken – er wird aus den Wänden erkannt"}),x("ipAlleR","Alle Räume","ipAlleR",{gross:1,tip:"Alle Räume auf einmal erkennen – aus den gezeichneten Wänden oder dem Architektenplan, Namen aus dem Plan"})]]]:[],
    Plan:[["Maßstab",[...(darf?[x("pnMassStart","Maßstab festlegen","pnMass",{gross:1,tip:"Zwei Punkte einer bemaßten Strecke anklicken"})]:[])]],["Standard",[x("ipStd","Höhen und Abstände","ipWandAns",{gross:1,tip:"Firmenstandard: Höhe von Steckdosen, Schaltern und Kombinationen, Abstand zur Tür"})]],
      ["Räume",[...(darf?[w("raum","Raum erkennen","pnRaum"),x("ipAlleR","Alle Räume","ipAlleR",{gross:1,tip:"Alle Räume auf einmal erkennen – aus den gezeichneten Wänden oder dem Architektenplan, Namen aus dem Plan"}),x("pnTrenn","Trennlinie","pnLeitung",{gross:1,an:!!PN.trenn,tip:"Breite Öffnung abtrennen, damit Räume nicht ineinanderlaufen"})]:[])]],
      ["Pläne",[...(darf?[x("ipNeu","Neuer Plan","add",{gross:1,tip:"Weiteres Geschoss oder Raumplan für diesen Kunden"})]:[]),x("pnMenue","Plan","doc",{gross:1,tip:"Bezeichnung, Seite des PDF, Originaldatei"})]],
      ["Verteiler",[x("ipVerteiler","Verteilerplan","ipVert",{gross:1,tip:"Verteilerplan dieses Gebäudes öffnen"})]]],
    Ansicht:[["Zoom",[x("pnFit","Ganzer Plan","pnFit",{gross:1,k:"0"}),x("ipZoom100","Originalgröße","vpwOrig",{gross:1,k:"1",tip:"Plan in Papiergröße – 1 cm auf dem Bildschirm ist 1 cm auf dem Papier"}),x("pnZoom","Vergrößern","add",{v:"1.25",gross:1,k:"+"}),x("pnZoom","Verkleinern","ipMinus",{v:"0.8",gross:1,k:"−"})]],
      ["Plan",[x("ipZeigen","Einträge","pnHand",{gross:1,an:PN.zeigen!==false,tip:"Aus: nur der Plan, z. B. zum Vergleichen"}),...(p.dateiId?[x("ipBlass","PDF blass","ipBlass",{gross:1,an:ipBlassAn(p),tip:"Architekten-PDF blass im Hintergrund – zum Nachzeichnen der Wände"})]:[])]],
      ["Einblenden",[x("ipPanel","Eigenschaften","vpPanel",{gross:1,an:IP.panel,k:"F4",tip:"Seitenleiste rechts"}),...(darf?[x("ipPalTog","Werkzeuge","vpwStift",{gross:1,an:IP.palette!==false,tip:"Werkzeugleiste senkrecht am Plan"})]:[]),x("vpVoll","Vollbild","vpVoll",{gross:1,k:"F11"})]],
      ["Einstellungen",[x("vpAnsMenu","Mausrad","vpwMaus",{v:"rad",gross:1,dd:1,tip:({auto:"Automatisch",zoom:"Rad zoomt",schieben:"Rad verschiebt"})[VP.rad||"auto"]}),x("vpAnsMenu","Darstellung",({light:"vpwHell",dark:"vpwDunkel",auto:"vpwAuto"})[vpThemaJetzt()]||"vpwAuto",{v:"thema",gross:1,dd:1,tip:({light:"Hell",dark:"Dunkel",auto:"Wie System"})[vpThemaJetzt()]}),x("ipBandMenue","Menüband",(VP_BAND.find(y=>y[0]===VP.band)||VP_BAND[0])[2],{gross:1,dd:1,tip:(VP_BAND.find(y=>y[0]===VP.band)||VP_BAND[0])[1]})]]],
    Hilfe:[["Hilfe",[x("ipHilfe","Tastenkürzel","vpwTasten",{gross:1,k:"F1"})]]]}; }
const ipBlassAn=p=>p.blass!=null?!!p.blass:ipWaende(p).length>0;

/* ---- Werkzeugleiste links ---- */
function ipPalette(p,darf){ if(!darf||IP.palette===false) return "";
  const b=(v,t,i)=>`<button type="button" class="vpp-b${PN.werk===v?" an":""}" data-act="pnWerk" data-v="${v}" title="${t}" aria-pressed="${PN.werk===v}">${icon(i)}</button>`;
  const sd=pnSymDef(PN.sym);
  return `<div class="vpp ip-pal" role="toolbar" aria-label="Werkzeuge">${b("hand","Auswählen","vpwAuswahl")}<span class="vpp-tr"></span>
    <button type="button" class="vpp-b${PN.werk==="sym"?" an":""}" data-act="ipSymMenue" title="Symbol: ${esc(sd[1])} – klicken zum Wählen">${pnSymSvg(sd[0],PN_GW[sd[2]][1],24)}</button>
    ${b("wand","Wand","pnWand")}${b("tuer","Tür","ipTuer")}${b("durch","Durchgang","ipDurch")}${b("fenster","Fenster","ipFenster")}${b("raum","Raum","pnRaum")}<span class="vpp-tr"></span>${b("leitung","Leitung","pnLeitung")}${b("stift","Skizze","pnStift")}${b("text","Text","pnText")}
    <span class="vpp-tr"></span><button type="button" class="vpp-b" data-act="ipUndo" title="Rückgängig" data-kurz="Strg+Z" ${IP_H.zurueck.length?"":"disabled"}>${icon("undo")}</button><button type="button" class="vpp-b" data-act="ipRedo" title="Wiederholen" data-kurz="Strg+Y" ${IP_H.vor.length?"":"disabled"}>${icon("vpwRedo")}</button></div>`; }
function ipSymMenue(x,y,gw){ const p=pnVon(PN.id); if(!p) return; const S=pnSymFuer(p).filter(s=>!gw||s[2]===gw), L=[]; let g0=null;
  S.forEach(s=>{ if(g0&&g0!==s[2]) L.push("-"); g0=s[2]; const hs=pnStdH(s[0]); L.push({t:s[1]+(hs?` · ${hs} cm`:""),svg:pnSymSvg(s[0],PN_GW[s[2]][1],20),an:PN.werk==="sym"&&PN.sym===s[0],fn:()=>{ PN.werk="sym"; PN.sym=s[0]; PN.h=hs; PN.sel=null; render(); }}); });
  kontextMenu(x,y,L); }

/* ---- Eigenschaften rechts ---- */
function ipPanel(p,darf){ const dis=darf?"":"disabled";
  const e=PN.sel&&DB.planeintraege.get(PN.sel); if(e&&!e.deleted) return ipPanelE(p,e,darf);
  const r=PN.raumSel&&(p.raeume||[]).find(x=>x.id===PN.raumSel); if(r) return ipPanelR(p,r,darf);
  if(IP.aend) return ipPanelAend(p);
  const E=pnEintraege(p.id), syms=E.filter(x=>x.typ==="sym"), K=ipKreise(p), mitSk=syms.filter(x=>x.sk).length, off=pnOffen(p.id);
  const proK={}; syms.forEach(x=>{ if(x.sk) proK[x.sk]=(proK[x.sk]||0)+1; });
  const mst=p.mass?(p.mass.auto?`Maßstab ${p.mass.auto}${p.mass.hand?" eingestellt":p.dateiId?" aus dem Plan":""}`:"Maßstab gemessen"):"noch nicht festgelegt";
  const status=off.length?`<button type="button" class="vpi-status warn" data-act="ipAend">${icon("warn")}<span><b>${off.length} Änderung${off.length===1?"":"en"} von der Baustelle</b><small>Ansehen und übernehmen</small></span>${icon("chev")}</button>`
    :syms.length&&mitSk<syms.length?`<div class="vpi-status">${icon("info")}<span><b>${syms.length-mitSk} von ${syms.length} Symbolen ohne Stromkreis</b><small>Symbol anklicken und rechts den Stromkreis wählen</small></span></div>`:"";
  return vpPKopf("plan",esc(p.titel||"Plan"),[pnKat(p)==="infra"?"Lageplan":"Installationsplan",ecOrt(p.ortId).titel].filter(Boolean).join(" · "))+`<div class="vpa-pi">${status}
    ${vpSek("ip-mass","Maßstab",`<p class="vpi-klein">${p.mass?"Längen und Flächen werden aus dem Maßstab berechnet.":"Ohne Maßstab kennt die App keine Längen und Flächen – eine bemaßte Wand reicht."}</p>${darf?`<button type="button" class="vpw-akt" data-act="pnMassStart">${icon("pnMass")}<span>${p.mass?"Neu festlegen":"Maßstab festlegen"}</span></button>`:""}`,{info:mst,zu:!!p.mass})}
    ${vpSek("ip-raeume","Räume",(p.raeume||[]).length?`<div class="vs-pf">${p.raeume.map(r=>{ const n=syms.filter(x=>pnIn([x.x,x.y],r.poly)).length, qm=pnQm(p,r.poly);
        return `<button type="button" data-act="ipRaumW" data-id="${esc(r.id)}"><span class="vp-bn">${n}</span><span><b>${esc(r.name||"Raum")}</b><small>${[qm&&`ca. ${qm.toLocaleString("de-DE",{maximumFractionDigits:1})} m²`,`${n} Symbol${n===1?"":"e"}`].filter(Boolean).join(" · ")}</small></span>${icon("chev")}</button>`; }).join("")}</div>`
      :`<p class="vpi-klein">Noch keine Räume. Erst die Wände zeichnen, dann Einfügen → Alle Räume – oder mit „Raum“ in einen Raum klicken.</p>`,{info:String((p.raeume||[]).length)})}
    ${vpSek("ip-kreise","Stromkreise im Plan",!K.length?`<p class="vpi-klein">Beim Kunden gibt es noch keinen Verteiler mit Stromkreisen. Sobald einer angelegt ist, lassen sich die Symbole zuordnen.</p>`
      :Object.keys(proK).length?`<div class="vs-pf">${K.filter(k=>proK[k.id]).map(k=>`<button type="button" data-act="ipKreisZeig" data-id="${esc(k.id)}"><span class="vp-bn">${proK[k.id]}</span><span><b>${esc(k.kz)} ${esc(k.bez)}</b><small>${esc([k.schutz,k.vName].filter(Boolean).join(" · "))}</small></span>${icon("chev")}</button>`).join("")}</div>`
      :`<p class="vpi-klein">Noch kein Symbol einem Stromkreis zugeordnet.</p>`,{info:`${Object.keys(proK).length} von ${K.length}`})}
    ${vpSek("ip-plan","Plan",`<fieldset class="vp-fs" ${dis}>${tf("ipTitel","Bezeichnung",p.titel||"",{form:true})}</fieldset>${p.dateiId?`<button type="button" class="vpw-akt" data-act="dateiOeffnen" data-id="${esc(p.dateiId)}">${icon("doc")}<span>Originaldatei</span></button>`:""}${p.seiten>1&&darf?`<button type="button" class="vpw-akt" data-act="pnSeite">${icon("doc")}<span>Seite ${p.seite||1} von ${p.seiten}</span></button>`:""}`,{zu:true,info:`${syms.length} Symbole`})}</div>`; }

function ipPanelE(p,e,darf){ if(e.typ==="wand") return ipPanelW(p,e,darf); if(e.typ==="oeff") return ipPanelO(p,e,darf); const dis=pnDarfE(e)&&darf?"":"disabled", r=e.x!=null?pnRaumVon(p,[e.x,e.y]):e.pts&&e.pts.length?pnRaumVon(p,e.pts[0]):null, k=ipKreis(p,e.sk);
  const sd=e.typ==="sym"?pnSymDef(e.sym):null, c=sd?PN_GW[sd[2]][1]:(PN_GW[e.gw]||PN_GW.sonst)[1];
  const titel=sd?sd[1]:{leitung:"Leitung",wand:"Wand",skizze:"Skizze",text:"Text"}[e.typ]||"Eintrag";
  const kopfAkt="";
  const kreis=e.typ==="sym"||e.typ==="leitung"?vpSek("ip-e-kreis","Stromkreis",`<button type="button" class="vpw-akt vgk-gb ip-skk" data-act="ipSkWahl" data-id="${esc(e.id)}" ${dis}>${icon("ipVert")}<span>${k?`<b>${esc(k.kz)}</b> ${esc(k.bez)}`:"Stromkreis wählen"}</span></button>
      ${k?`<div class="vpi-wert"><span>${esc(k.vName)}</span><b>${esc(k.schutz||"–")}</b></div><button type="button" class="vpw-akt" data-act="ipVerteiler" data-v="${esc(k.vId)}" data-id="${esc(k.id)}">${icon("pwVt")}<span>Im Verteilerplan zeigen</span></button>`:`<p class="vpi-klein">Gehört das Symbol zu einem Abgang im Verteiler, hier auswählen – dann stehen Raum und Symbol auch dort.</p>`}`,{info:k?k.kz:"keiner"}):"";
  const sym=sd?vpSek("ip-e-sym","Symbol",`<fieldset class="vp-fs" ${dis}><div class="ip-symg">${pnSymFuer(p).filter(s=>s[2]===sd[2]).map(s=>`<button type="button" class="ip-sy${s[0]===e.sym?" an":""}" data-act="ipESym" data-id="${esc(e.id)}" data-v="${s[0]}" title="${esc(s[1])}">${pnSymSvg(s[0],PN_GW[s[2]][1],26)}<span>${esc(s[1])}</span></button>`).join("")}</div></fieldset>`,{info:PN_GW[sd[2]][0]}):"";
  const hoehe=sd?vpSek("ip-e-h","Höhe",`<fieldset class="vp-fs" ${dis}><div class="chips vp-chips">${PN_HOEHEN.map(([v,t])=>`<button type="button" class="chip" data-act="pnEHoehe" data-id="${esc(e.id)}" data-v="${v===null?"":v}" aria-pressed="${String(e.h??"")===String(v??"")}">${esc(t)}</button>`).join("")}</div></fieldset><p class="vpi-klein">Über Fertigfußboden (OKFF).</p>`,{info:e.h==null?"ohne":e.h==="decke"?"Decke":e.h+" cm"}):"";
  const gw=(e.typ==="leitung"||e.typ==="skizze"||e.typ==="text")?vpSek("ip-e-gw","Gewerk",`<fieldset class="vp-fs" ${dis}><div class="chips vp-chips">${Object.entries(PN_GW).filter(([g])=>g!=="wand").map(([g,[t,cc]])=>`<button type="button" class="chip" data-act="ipEGw" data-id="${esc(e.id)}" data-v="${g}" aria-pressed="${e.gw===g}"><i class="pn-fp" style="background:${cc}"></i>${esc(t)}</button>`).join("")}</div></fieldset>`,{info:(PN_GW[e.gw]||PN_GW.sonst)[0],zu:true}):"";
  const txt=e.typ==="text"?`<fieldset class="vp-fs" ${dis}>${tf("ipEText","Text",e.text||"",{form:true})}</fieldset>`:"";
  const lang=e.pts&&e.pts.length>1?pnM(p,pnLaenge(e.pts)):0;
  const info=`<div class="vpi-wert"><span>Raum</span><b>${esc(r?r.name||"Raum":"–")}</b></div>${lang?`<div class="vpi-wert"><span>Länge</span><b>${pnMText(lang)}</b></div>`:""}
    ${e.aend?`<div class="vpi-wert"><span>Von der Baustelle</span><b>${e.erledigt?"übernommen":"offen"}</b></div>${!e.erledigt&&ME.admin?`<button type="button" class="vpw-akt" data-act="pnUebernehmen" data-id="${esc(e.id)}">${icon("check")}<span>Übernehmen</span></button>`:""}`:""}`;
  return vpPKopf(sd?"pnSym":e.typ==="leitung"?"pnLeitung":e.typ==="wand"?"pnWand":e.typ==="text"?"pnText":"pnStift",esc(titel),[r&&r.name,sd&&e.h!=null&&(e.h==="decke"?"Decke":e.h+" cm")].filter(Boolean).join(" · "),kopfAkt)+`<div class="vpa-pi">
    <div class="vpi-chips"><span style="--c:${c}">${esc(sd?PN_GW[sd[2]][0]:(PN_GW[e.gw]||PN_GW.sonst)[0])}</span>${k?`<span>${esc(k.kz)}</span>`:""}</div>
    ${e.wid&&DB.planeintraege.get(e.wid)?`<button type="button" class="vpw-akt" data-act="ipWandAns" data-id="${esc(e.wid)}" data-v="${e.seg||0}" data-s="${e.seite||1}">${icon("ipWandAns")}<span>In der Wandansicht${e.sm!=null?` · ${Math.round(e.sm*100)} cm von links`:""}</span></button>`:""}
    ${txt}${kreis}${sym}${hoehe}${gw}${info}
    ${pnDarfE(e)&&darf?`<div class="vpw-aktionen"><button type="button" class="vpw-akt weg" data-act="pnEWeg" data-id="${esc(e.id)}">${icon("vpwLoeschen")}<span>Löschen</span></button></div>`:""}</div>`; }

function ipPanelR(p,r,darf){ const dis=darf?"":"disabled", E=pnEintraege(p.id), S=E.filter(x=>x.typ==="sym"&&pnIn([x.x,x.y],r.poly)), Z={}, KK={};
  S.forEach(x=>{ const t=pnSymDef(x.sym)[1]; Z[t]=(Z[t]||0)+1; if(x.sk) KK[x.sk]=(KK[x.sk]||0)+1; });
  const lm=E.filter(x=>x.typ==="leitung"&&(x.pts||[]).some(q=>pnIn(q,r.poly))).reduce((s,x)=>s+pnM(p,pnLaenge(x.pts||[])),0), qm=pnQm(p,r.poly), K=ipKreise(p);
  return vpPKopf("pnRaum",esc(r.name||"Raum"),[qm&&`ca. ${qm.toLocaleString("de-DE",{maximumFractionDigits:1})} m²`,`${S.length} Symbol${S.length===1?"":"e"}`].filter(Boolean).join(" · "))+`<div class="vpa-pi">
    ${vpSek("ip-r-inhalt","Im Raum",Object.keys(Z).length||lm?`<div class="pn-zahl">${Object.entries(Z).map(([t,n])=>`<span><b>${n}</b>${esc(t)}</span>`).join("")}${lm?`<span><b>${pnMText(lm)}</b>Leitung</span>`:""}</div>`:`<p class="vpi-klein">Noch nichts eingetragen.</p>`,{info:String(S.length)})}
    ${vpSek("ip-r-kreise","Stromkreise",Object.keys(KK).length?`<div class="vs-pf">${Object.entries(KK).map(([id,n])=>{ const k=K.find(x=>x.id===id); return k?`<button type="button" data-act="ipKreisZeig" data-id="${esc(id)}"><span class="vp-bn">${n}</span><span><b>${esc(k.kz)} ${esc(k.bez)}</b><small>${esc([k.schutz,k.vName].filter(Boolean).join(" · "))}</small></span>${icon("chev")}</button>`:""; }).join("")}</div>`:`<p class="vpi-klein">Keinem Symbol im Raum ist ein Stromkreis zugeordnet.</p>`,{info:String(Object.keys(KK).length)})}
    ${vpSek("ip-r-name","Raum",`<fieldset class="vp-fs" ${dis}>${tf("ipRName","Name",r.name||"",{form:true})}${ta("ipRNotiz","Notiz",r.notiz||"",{form:true,ph:"z. B. Arbeitsplatte 90 cm, Herd links"})}</fieldset>`,{info:r.name||""})}
    ${darf?`<div class="vpw-aktionen"><button type="button" class="vpw-akt" data-act="pnFoto" data-id="${esc(r.id)}">${icon("cam")}<span>Foto ablegen</span></button><button type="button" class="vpw-akt weg" data-act="pnRaumWeg" data-id="${esc(r.id)}">${icon("vpwLoeschen")}<span>Raum löschen</span></button></div>`:""}</div>`; }

function ipPanelAend(p){ const O=pnOffen(p.id);
  return vpPKopf("warn","Von der Baustelle",`${O.length} offen`,`<button type="button" class="vpo-q" data-act="ipAendZu" title="Zurück">${icon("back")}</button>`)+`<div class="vpa-pi vpr">${O.length?O.map(e=>{ const r=e.x!=null?pnRaumVon(p,[e.x,e.y]):null;
    return `<button type="button" class="vpr-z warn" data-act="ipEZeig" data-id="${esc(e.id)}"><span class="vpr-i">${icon("warn")}</span><span class="vpr-t">${r?`<em>${esc(r.name||"Raum")}</em>`:""}<b>${esc(pnETitel(p,e))}</b><small>${esc([e.createdBy&&e.createdBy.name,wann(e.created)].filter(Boolean).join(" · "))}</small></span>${icon("chev")}</button>`; }).join("")
    :`<div class="vpr-leer">${icon("info")}<b>Keine offenen Änderungen</b><small>Was auf der Baustelle am iPad eingetragen wird, erscheint hier zum Übernehmen.</small></div>`}</div>`; }

function ipPanelW(p,w,darf){ const dis=pnDarfE(w)&&darf?"":"disabled", d=ipDickeVon(w), m=ipMpp(p), N=IP.selPt?ipWandNah(p,IP.selPt,1e9):null, segI=N&&N.w.id===w.id?N.i:0, seite=N&&N.w.id===w.id?N.seite:1;
  const L=[]; for(let i=0;i<w.pts.length-1;i++){ const S=ipSeg(w,i); L.push(S?ipLen(p,S.L):0); }
  const O=ipOeffs(p).filter(o=>o.wid===w.id), SY=pnEintraege(p.id).filter(e=>e.typ==="sym"&&e.wid===w.id);
  const segs=L.length>1?`<div class="vs-pf">${L.map((l,i)=>`<button type="button" data-act="ipWandAns" data-id="${esc(w.id)}" data-v="${i}" data-s="${i===segI?seite:1}"><span class="vp-bn">${i+1}</span><span><b>${m?ipNum(l)+" m":"Wand "+(i+1)}</b><small>${SY.filter(e=>(e.seg||0)===i).length} Symbole · ${O.filter(o=>(o.seg||0)===i).length} Öffnungen</small></span>${icon("chev")}</button>`).join("")}</div>`:"";
  return vpPKopf("pnWand","Wand",[m&&ipNum(L.reduce((a,b)=>a+b,0))+" m",ipNum(d*100,1).replace(",0","")+" cm"].filter(Boolean).join(" · "))+`<div class="vpa-pi">
    <button type="button" class="vpw-akt vgk-gb ip-skk" data-act="ipWandAns" data-id="${esc(w.id)}" data-v="${segI}" data-s="${seite}">${icon("ipWandAns")}<span><b>Wandansicht öffnen</b> – Steckdosen und Schalter mit Maß setzen</span></button>
    ${vpSek("ip-w-d","Dicke",`<fieldset class="vp-fs" ${dis}><div class="chips vp-chips">${IP_DICKE.map(([v,t])=>`<button type="button" class="chip" data-act="ipWd" data-id="${esc(w.id)}" data-v="${v}" aria-pressed="${Math.abs(v-d)<.001}">${t} cm</button>`).join("")}</div>${tf("ipWdcm","Eigene Dicke in cm",ipNum(d*100,1).replace(",0",""),{form:true})}</fieldset>`,{info:ipNum(d*100,1).replace(",0","")+" cm"})}
    ${vpSek("ip-w-seg","Abschnitte",segs||`<div class="vpi-wert"><span>Länge</span><b>${m?ipNum(L[0])+" m":"ohne Maßstab"}</b></div>`,{info:String(L.length)})}
    <div class="vpi-wert"><span>Öffnungen</span><b>${O.length}</b></div><div class="vpi-wert"><span>Symbole an der Wand</span><b>${SY.length}</b></div>
    ${pnDarfE(w)&&darf?`<div class="vpw-aktionen"><button type="button" class="vpw-akt weg" data-act="pnEWeg" data-id="${esc(w.id)}">${icon("vpwLoeschen")}<span>Wand löschen</span></button></div>`:""}</div>`; }
function ipPanelO(p,o,darf){ const dis=pnDarfE(o)&&darf?"":"disabled", D=IP_OEFF[o.art]||IP_OEFF.tuer, w=DB.planeintraege.get(o.wid), S=w&&ipSeg(w,o.seg||0), m=ipMpp(p);
  const ab=S&&m?ipLen(p,o.s)-(+o.b)/2:0;
  return vpPKopf(o.art==="fenster"?"ipFenster":o.art==="durch"?"ipDurch":"ipTuer",esc(D.t),`${ipNum(o.b*100,1).replace(",0","")} cm breit`)+`<div class="vpa-pi">
    ${vpSek("ip-o-art","Art",`<fieldset class="vp-fs" ${dis}><div class="chips vp-chips">${Object.entries(IP_OEFF).map(([k,x])=>`<button type="button" class="chip" data-act="ipOArt" data-id="${esc(o.id)}" data-v="${k}" aria-pressed="${o.art===k}">${esc(x.t)}</button>`).join("")}</div></fieldset>`,{info:D.t})}
    ${vpSek("ip-o-b","Breite (Rohbau)",`<fieldset class="vp-fs" ${dis}><div class="chips vp-chips">${D.b.map(v=>`<button type="button" class="chip" data-act="ipOB" data-id="${esc(o.id)}" data-v="${v}" aria-pressed="${Math.abs(v-o.b)<.001}">${ipNum(v*100,1).replace(",0","")}</button>`).join("")}</div>${tf("ipOBcm","Breite in cm",ipNum(o.b*100,1).replace(",0",""),{form:true})}${tf("ipOHcm",o.art==="fenster"?"Fensterhöhe in cm":"Höhe in cm",String(o.h||D.h),{form:true})}${o.art==="fenster"?tf("ipOBrcm","Brüstung in cm",String(o.br??90),{form:true}):""}</fieldset>`,{info:ipNum(o.b*100,1).replace(",0","")+" cm"})}
    ${o.art==="tuer"?vpSek("ip-o-dreh","Aufschlag",`<fieldset class="vp-fs" ${dis}><div class="chips vp-chips"><button type="button" class="chip" data-act="ipOLinks" data-id="${esc(o.id)}">Anschlag tauschen</button><button type="button" class="chip" data-act="ipOAussen" data-id="${esc(o.id)}">Aufschlag tauschen</button></div></fieldset>`,{info:o.links?"links":"rechts"}):""}
    ${S&&m?`<div class="vpi-wert"><span>Abstand vom Wandanfang</span><b>${ipNum(ab)} m</b></div>`:""}
    ${pnDarfE(o)&&darf?`<div class="vpw-aktionen"><button type="button" class="vpw-akt" data-act="ipWandAns" data-id="${esc(o.wid)}" data-v="${o.seg||0}" data-s="1">${icon("ipWandAns")}<span>Wandansicht</span></button><button type="button" class="vpw-akt weg" data-act="pnEWeg" data-id="${esc(o.id)}">${icon("vpwLoeschen")}<span>Löschen</span></button></div>`:""}</div>`; }

/* ---- Stromkreis wählen ---- */
function ipSkDlg(eid){ const p=pnVon(PN.id), e=DB.planeintraege.get(eid); if(!p||!e) return; const K=ipKreise(p);
  if(!K.length){ toast("Beim Kunden ist noch kein Verteiler mit Stromkreisen angelegt"); return; }
  const r=e.x!=null?pnRaumVon(p,[e.x,e.y]):null, rn=String(r&&r.name||"").toLowerCase();
  const pass=k=>rn&&(`${k.bez} ${k.ort}`.toLowerCase().includes(rn));
  const zeile=k=>`<button type="button" class="vsn-z" data-act="ipSk" data-id="${esc(eid)}" data-v="${esc(k.id)}" aria-pressed="${e.sk===k.id}"><b>${esc(k.kz)}</b><span>${esc(k.bez||"Stromkreis")}${k.ort?` · ${esc(k.ort)}`:""}</span><small>${esc(k.schutz||"")}</small></button>`;
  const V=[...new Set(K.map(k=>k.vId))], vor=K.filter(pass);
  dialog("Stromkreis wählen",`<div class="vsn ip-skd">${vor.length?`<div class="vsn-t">Passt zu ${esc(r.name)}</div><div class="vsn-liste">${vor.map(zeile).join("")}</div>`:""}
    ${V.map(v=>{ const L=K.filter(k=>k.vId===v); return `<div class="vsn-t">${esc(L[0].vName)}<small>${L.length} Stromkreise</small></div><div class="vsn-liste">${L.map(zeile).join("")}</div>`; }).join("")}</div>`,
    `${e.sk?`<button class="btn-text" data-act="ipSk" data-id="${esc(eid)}" data-v="">Zuordnung lösen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button>`,{breit:true}); }

/* ---- Oberfläche ---- */
function ipView(p){ const darf=pnDarf(p)&&ipAn(), K0=PW_KAT_ALLE.find(x=>x[0]===pwKatVon(pnKat(p)))||[];
  if(!IP_INIT){ IP_INIT=true; IP.panel=!(typeof matchMedia==="function"&&matchMedia("(max-width:1100px)").matches); }
  if(!darf&&PN.werk!=="hand") PN.werk="hand";
  if(!IP_REG.includes(IP.tab)||IP.tab==="Datei") IP.tab="Start"; if(IP.tab==="Einfügen"&&!darf) IP.tab="Start";
  ipHStart(p); const BF=ipBefehle(p,darf), G=BF[IP.tab]||BF.Start; IP.BF=BF;
  const kopf=`<header class="vpo-kopf vpw-kopf"><div class="vpo-li"><button type="button" class="vpo-q" data-act="pwZur" title="Zurück">${icon("back")}</button>
      <span class="vpw-tr"></span><button type="button" class="vpo-q" data-act="ipDrucken" title="Drucken oder als PDF speichern – in Originalgröße, Maßstab bleibt" data-kurz="Strg+P">${icon("druck")}</button>
      ${darf?`<span class="vpw-tr"></span><button type="button" class="vpo-q" data-act="ipUndo" title="Rückgängig${IP_H.zurueck.length?` – ${IP_H.zurueck.length} Schritt${IP_H.zurueck.length===1?"":"e"}`:""}" data-kurz="Strg+Z" ${IP_H.zurueck.length?"":"disabled"}>${icon("undo")}</button><button type="button" class="vpo-q" data-act="ipRedo" title="Wiederholen" data-kurz="Strg+Y" ${IP_H.vor.length?"":"disabled"}>${icon("vpwRedo")}</button>`:""}</div>
    <div class="vpo-mi"><b>${esc(p.titel||"Plan")}</b><span> · ${esc(K0[1]==="Gebäudepläne"?"Installationsplan":K0[1]||"Plan")}${ecOrt(p.ortId).titel?` — ${esc(ecOrt(p.ortId).titel)}`:""}</span></div>
    <div class="vpo-re"><label class="vpo-such vpw-such">${icon("vpSuche")}<input id="ipSuche" type="search" placeholder="Befehle und Pläne suchen" autocomplete="off" value="${esc(IP.such||"")}"><kbd>Strg K</kbd></label><div class="vpo-treffer" id="ipTreffer" hidden></div>${typeof vpAvatar==="function"?vpAvatar():""}</div></header>`;
  const bandAn=VP.band!=="aus"||IP.bandAuf;
  const reg=`<nav class="vpo-reg vpw-reg" role="tablist">${IP_REG.filter(r=>r!=="Einfügen"||darf).map(r=>`<span class="vpo-rw"><button type="button" role="tab" class="${r===IP.tab&&r!=="Datei"&&bandAn?"an":""}${r==="Datei"?" datei":""}" data-act="${r==="Datei"?"ipDatei":"ipReg"}" data-v="${r}" aria-selected="${r===IP.tab}">${r}</button></span>`).join("")}<span class="vpo-rsp"></span></nav>`;
  const zuKn=`<button type="button" class="vpw-bz" data-act="ipBandTog" title="Menüband ausblenden" data-kurz="Strg+F1">${icon("vpwBand")}</button>`;
  const band=VP.band==="kompakt"?`<div class="vpo-band vpw-band kompakt" role="toolbar">${vpBandKompakt(G)}<span class="vpo-rsp"></span>${zuKn}</div>`
    :VP.band==="aus"?(IP.bandAuf?`<div class="vpw-schwebe"><div class="vpo-band vpw-band" role="toolbar">${vpBand(G)}<span class="vpo-rsp"></span><button type="button" class="vpw-bz" data-act="ipBandModus" data-v="${VP.bandVor||"voll"}" title="Menüband anheften">${icon("vpwPin")}</button></div></div>`:"")
    :`<div class="vpo-band vpw-band" role="toolbar">${vpBand(G)}<span class="vpo-rsp"></span>${zuKn}</div>`;
  const P=pnAlle().filter(x=>x.ortId===p.ortId&&pwKatVon(pnKat(x))===pwKatVon(pnKat(p))).sort((a,b)=>(a.created||0)-(b.created||0)), i=P.findIndex(x=>x.id===p.id);
  const reiter=`<div class="vpa-reiter vpw-reiter"><button type="button" class="vpa-rp dreh" data-act="pnAuf" data-id="${esc((P[i-1]||{}).id||"")}" title="Vorheriger Plan" ${i>0?"":"disabled"}>${icon("chev")}</button>
    <nav class="vpa-tabs" id="vpTabs" aria-label="Pläne">${P.map((x,j)=>`<button type="button" data-act="pnAuf" data-id="${esc(x.id)}" ${x.id===p.id?'aria-current="true"':""}><b>${j+1}</b>${esc(x.titel||"Plan")}${x.eltern?`<small>Raumplan</small>`:""}</button>`).join("")}${darf?`<button type="button" class="vpw-plus" data-act="ipNeu" title="Neuer Plan">${icon("add")}</button>`:""}</nav>
    <button type="button" class="vpa-rp" data-act="pnAuf" data-id="${esc((P[i+1]||{}).id||"")}" title="Nächster Plan" ${i<P.length-1?"":"disabled"}>${icon("chev")}</button></div>`;
  const hw=PN.trenn?(PN.trenn.length?"Zweiten Punkt auf der anderen Seite der Öffnung anklicken":"Breite Öffnung abtrennen: ersten Punkt an einer Wandkante anklicken")
    :PN.mass?(PN.mass.length<2?"Maßstab: ersten Punkt einer bemaßten Strecke anklicken":"Zweiten Punkt anklicken")
    :{hand:"Symbol, Leitung oder Raum anklicken · Mausrad zoomt, Ziehen verschiebt",sym:`${pnSymDef(PN.sym)[1]} – an die Stelle im Plan klicken`,leitung:"Leitung – Punkte nacheinander setzen, dann „Fertig“",wand:(PN.pts&&PN.pts.length?"Nächste Ecke klicken oder Länge tippen + Enter · Doppelklick/Enter beendet · Shift = frei":"Wand – erste Ecke klicken. Rastet an Wandenden und auf 45°"),tuer:"Tür – auf die Wand klicken, wo die Tür sitzt",durch:"Durchgang – auf die Wand klicken",fenster:"Fenster – auf die Wand klicken",raum:ipWaende(p).length?"Raum – in einen von Wänden umschlossenen Raum klicken":"Raum – hineinklicken, er wird erkannt. Klappt es nicht, Ecken nacheinander setzen",stift:"Skizze – frei zeichnen",text:"Text – an die Stelle klicken"}[PN.werk]||"";
  const zeichnen=PN.pts&&PN.pts.length&&["leitung","wand","raum"].includes(PN.werk);
  const status=`<div class="vpa-status vpw-status"><span class="vpa-sf0">${esc(p.mass?(p.mass.auto?`M ${p.mass.auto}`:"Maßstab gemessen"):"ohne Maßstab")}</span><span class="vpa-sh">${esc(hw)}</span>
    ${PN.werk==="wand"&&darf?`<span class="ip-dk">${IP_DICKE.map(([v,t])=>`<button type="button" class="vpw-sb${Math.abs(PN.wd-v)<.001?" an":""}" data-act="ipWdW" data-v="${v}" title="Wanddicke ${t} cm">${t}</button>`).join("")}</span>`:""}
    ${IP_OEFF[PN.werk]&&darf?`<span class="ip-dk">${IP_OEFF[PN.werk].b.map(v=>`<button type="button" class="vpw-sb${Math.abs(((PN.ob||{})[PN.werk]||IP_OEFF[PN.werk].b0)-v)<.001?" an":""}" data-act="ipObW" data-v="${v}" title="Breite ${v*100} cm">${ipNum(v*100,1).replace(",0","")}</button>`).join("")}</span>`:""}
    ${zeichnen?`<button type="button" class="vpw-sb" data-act="pnPtsWeg">Verwerfen</button><button type="button" class="vpw-sb an" data-act="pnPtsOk">Fertig</button>`:""}
    <span class="vpa-zr"><button type="button" class="vpa-zb" data-act="pnZoom" data-v="0.8" title="Verkleinern" data-kurz="−">−</button><input type="range" id="ipZr" min="0" max="600" step="1" value="200" aria-label="Zoom"><button type="button" class="vpa-zb" data-act="pnZoom" data-v="1.25" title="Vergrößern" data-kurz="+">+</button><button type="button" class="vpw-zp" data-act="ipZoomMenue" title="Zoom – Ganzer Plan, Originalgröße …" data-kurz="0"><span id="ipZoomP">100 %</span></button></span></div>`;
  const pane=IP.panel?`<aside class="vp-panel vpw-panel" id="vpPanel">${ipPanel(p,darf).replace(/data-act="vpPanelTog"/g,'data-act="ipPanel"')}</aside>`:"";
  const pz=IP.panel?"":`<button type="button" class="vpw-pz" data-act="ipPanel" title="Eigenschaften einblenden" data-kurz="F4">${icon("vpPanel")}</button>`;
  const mitte=`<div class="vp-mitte">${ipPalette(p,darf)}${pz}<div class="pn-buehne ip-buehne${pnAnsicht(p)==="bau"?" bau":""}${ipBlassAn(p)?" blass":""}" id="pnWrap" data-w="${esc(PN.werk)}"><div class="pn-laden">${PN.fehler?esc(PN.fehler):"Plan wird geladen …"}</div></div>${IP.wa?ipWa(p):""}</div>`;
  if(typeof document!=="undefined") document.body.dataset.vpGeraet=VP.geraet;
  return pwHuelle(kopf+reg+band,`<div class="vp-rumpf">${mitte}${pane}</div>${reiter}${status}`,"pw-vplan vpa vpo vpw ip"); }
let IP_INIT=false;

/* ---- Klicks ---- */
document.addEventListener("click",e=>{ if(nav.v!=="plan"&&!e.target.closest?.("#dlg")) return; const b=e.target.closest&&e.target.closest('[data-act^="ip"]'); if(!b) return; const a=b.dataset.act; if(!/^ip[A-Z]/.test(a)) return;
  e.stopPropagation(); e.preventDefault(); const p=pnVon(PN.id), id=b.dataset.id, v=b.dataset.v; if(!p) return; const r=b.getBoundingClientRect();
  if(a==="ipReg"){ if(VP.band==="aus") IP.bandAuf=!(IP.bandAuf&&IP.tab===v); IP.tab=v; render(); return; }
  if(a==="ipDatei") return kontextMenu(r.left,r.bottom,(IP.BF||ipBefehle(p,pnDarf(p)&&ipAn())).Datei.map(it=>it.sep?"-":{t:it.t,ic:it.i,kurz:it.k||"",fn:()=>vpAktion(it)}));
  if(a==="ipUndo") return ipRueckgaengig();
  if(a==="ipRedo") return ipWiederholen();
  if(a==="ipDrucken") return ipDrucken();
  if(a==="ipHilfe") return ipHilfe();
  if(a==="ipPalTog"){ IP.palette=IP.palette===false; ipMerk(); render(); return; }
  if(a==="ipBandTog"){ ipBandSetz(VP.band==="aus"?(VP.bandVor||"voll"):"aus"); return; }
  if(a==="ipBandModus"){ ipBandSetz(v||"voll"); return; }
  if(a==="ipBandMenue") return kontextMenu(r.left,r.bottom,VP_BAND.map(([m,t,i])=>({t,ic:i,an:VP.band===m,kurz:m==="aus"?"Strg+F1":"",fn:()=>ipBandSetz(m)})));
  if(a==="ipZoom100"){ ipZoomAuf(1); return; }
  if(a==="ipZoomMenue") return kontextMenu(r.left,r.top-8-6*44,[{t:"Ganzer Plan",ic:"pnFit",kurz:"0",fn:()=>{ pnEinpassen(); pnTransform(); }},{t:"Originalgröße",ic:"vpwOrig",kurz:"1",fn:()=>ipZoomAuf(1)},"-",...[.5,1,2,4].map(z=>({t:`${Math.round(z*100)} % Papiergröße`,ic:"vpSuche",fn:()=>ipZoomAuf(z)}))]);
  if(a==="ipPanel"){ IP.panel=!IP.panel; render(); setTimeout(()=>{ pnEinpassen(); pnTransform(); },30); return; }
  if(a==="ipZeigen"){ PN.zeigen=PN.zeigen===false; PN.el?.classList.toggle("ohne",!PN.zeigen); render(); return; }
  if(a==="ipSymMenue") return ipSymMenue(r.right+8,r.top);
  if(a==="ipSymGw") return ipSymMenue(r.left,r.bottom,v);
  if(a==="ipNeu"){ pnNeuDlg({kat:pnKat(p),kundeId:pnKundeId(p)}); return; }
  if(a==="ipAend"){ IP.aend=true; PN.sel=null; PN.raumSel=null; IP.panel=true; render(); return; }
  if(a==="ipAendZu"){ IP.aend=false; render(); return; }
  if(a==="ipAuswahlWeg"){ PN.sel=null; PN.raumSel=null; pnSvg(); render(); return; }
  if(a==="ipRaumW"){ PN.raumSel=id; PN.sel=null; IP.panel=true; pnSvg(); render(); return; }
  if(a==="ipEZeig"){ const x=DB.planeintraege.get(id); if(!x) return; PN.sel=id; PN.raumSel=null; IP.aend=false; if(x.x!=null){ const w=document.getElementById("pnWrap").getBoundingClientRect(); PN.z=Math.max(PN.z,3*w.width/(p.W||1000)); PN.tx=w.width/2-x.x*PN.z; PN.ty=w.height/2-x.y*PN.z; pnTransform(); } pnSvg(); render(); return; }
  if(a==="ipKreisZeig"){ const S=pnEintraege(p.id).filter(x=>x.sk===id); IP.zeigK=id; PN.sel=S[0]?S[0].id:null; PN.raumSel=null; pnSvg(); render(); return; }
  if(a==="ipVerteiler"){ const g=ecGeb(p.ortId), vId=v||(g&&g.verteiler&&g.verteiler[0]&&g.verteiler[0].id); if(!g||!g.id||!vId){ toast("Beim Kunden ist noch kein Verteiler angelegt"); return; }
    if(typeof VP!=="undefined"&&id){ VP.sel=id; VP.panel=true; VP.zeigen=id; } go({v:"vplan",g:g.id,id:vId,b:2,zur:{v:"plan",id:p.id}}); return; }
  if(a==="ipSkWahl") return ipSkDlg(id);
  if(a==="ipAlleR") return ipAlleRaeume();
  if(a==="ipAusPdf") return ipAusPdf();
  if(a==="ipStd") return ipStdDlg();
  if(a==="ipStdNorm"){ IP_STD_L.forEach(([k])=>{ const f=document.getElementById("f_ipStd_"+k); if(f) f.value=PN_STD0.h[k]; }); const f=document.getElementById("f_ipStd_tuer"); if(f) f.value=PN_STD0.tuer; return; }
  if(a==="ipStdOk"){ if(!ipStdDarf()) return; ipStdSpeichern(ipStdLesen()); closeOverlays(); render(); toast("Installationsstandard gespeichert – gilt für neue Symbole"); return; }
  if(a==="ipStdPlan"){ if(!ipStdDarf()||!pnDarf(p)) return; ipStdSpeichern(ipStdLesen()); const n=ipStdPlan(p); closeOverlays(); pnSvg(); render(); toast(n?`${n} Symbol${n===1?"":"e"} auf Standardhöhe gesetzt`:"Alle Symbole stehen schon auf Standardhöhe"); return; }
  if(a==="ipBlass"){ p.blass=!ipBlassAn(p); saveRec("plaene",p); render(); return; }
  if(a==="ipWdW"){ PN.wd=+v; render(); return; }
  if(a==="ipObW"){ PN.ob={...(PN.ob||{}),[PN.werk]:+v}; render(); return; }
  if(a==="ipWandAns"){ IP.wa={wid:id,seg:+v||0,seite:+b.dataset.s||1}; IP.waSym=IP.waSym||"steckdose"; PN.werk="hand"; render(); return; }
  if(a==="ipWaZu"){ IP.wa=null; render(); setTimeout(()=>{ pnSvg(); },0); return; }
  if(a==="ipWaSym"){ IP.waSym=IP.waSym===v?null:v; render(); return; }
  if(a==="ipWaSeite"){ if(IP.wa){ IP.wa.seite=-IP.wa.seite; PN.sel=null; } render(); return; }
  if(a==="ipWaH"){ dialog("Raumhöhe",`<div class="fg1">${tf("ipRh","Lichte Raumhöhe in m",ipNum(+p.rh||2.5),{form:true})}</div>`,`<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="ipRhOk">Übernehmen</button>`); return; }
  if(a==="ipRhOk"){ const f=document.getElementById("f_ipRh"), z=parseFloat(String(f&&f.value||"").replace(",",".")); if(z>1.5&&z<8){ p.rh=+z.toFixed(2); saveRec("plaene",p); } closeOverlays(); render(); return; }
  const x=id&&DB.planeintraege.get(id); if(!x||!pnDarfE(x)||!ipAn()) return;
  if(a==="ipSk"){ if(v){ const k=ipKreis(p,v); x.sk=v; x.vId=k?k.vId:""; } else { delete x.sk; delete x.vId; } saveRec("planeintraege",x); closeOverlays(); pnSvg(); render(); toast(v?`${ipKTxt(ipKreis(p,v))} zugeordnet`:"Zuordnung gelöst"); return; }
  if(a==="ipESym"){ x.sym=v; saveRec("planeintraege",x); pnSvg(); render(); return; }
  if(a==="ipEGw"){ x.gw=v; saveRec("planeintraege",x); pnSvg(); render(); return; }
  if(a==="ipWd"){ x.d=+v; PN.wd=+v; saveRec("planeintraege",x); ipSymNeu(p,x.id); pnSvg(); render(); return; }
  if(a==="ipOArt"){ x.art=v; const D=IP_OEFF[v]; if(!D.b.some(q=>Math.abs(q-x.b)<.001)) x.b=D.b0; x.h=D.h; if(v==="fenster") x.br=x.br??D.br; saveRec("planeintraege",x); pnSvg(); render(); return; }
  if(a==="ipOB"){ x.b=+v; saveRec("planeintraege",x); pnSvg(); render(); return; }
  if(a==="ipOLinks"){ x.links=!x.links; saveRec("planeintraege",x); pnSvg(); render(); return; }
  if(a==="ipOAussen"){ x.aussen=!x.aussen; x.fest=true; saveRec("planeintraege",x); pnSvg(); render(); return; } },true);
/* Symbole an einer Wand neu ausrichten, wenn sich die Wand ändert */
function ipSymNeu(p,wid){ pnEintraege(p.id).filter(e=>e.typ==="sym"&&e.wid===wid).forEach(e=>{ const q=ipSymPos(p,e); if(q){ e.x=q[0]; e.y=q[1]; saveRec("planeintraege",e); } }); }
document.addEventListener("change",e=>{ if(nav.v!=="plan"||!ipAn()) return; const el=e.target, p=pnVon(PN.id); if(!el||!p||!el.id) return; const w=String(el.value||"").trim();
  if(el.id==="f_ipTitel"&&pnDarf(p)&&w&&w!==p.titel){ p.titel=w; saveRec("plaene",p); render(); return; }
  if(el.id==="f_ipEText"){ const x=DB.planeintraege.get(PN.sel||""); if(x&&pnDarfE(x)&&w!==x.text){ x.text=w.slice(0,200); saveRec("planeintraege",x); pnSvg(); } return; }
  if(["f_ipWdcm","f_ipOBcm","f_ipOHcm","f_ipOBrcm"].includes(el.id)){ const x=DB.planeintraege.get(PN.sel||""), z=parseFloat(w.replace(",",".")); if(!x||!pnDarfE(x)||!(z>0)) return;
    if(el.id==="f_ipWdcm"&&z<=100){ x.d=+(z/100).toFixed(4); saveRec("planeintraege",x); ipSymNeu(p,x.id); }
    if(el.id==="f_ipOBcm"&&z<=1000) x.b=+(z/100).toFixed(4); if(el.id==="f_ipOHcm"&&z<=600) x.h=Math.round(z); if(el.id==="f_ipOBrcm"&&z<=400) x.br=Math.round(z);
    saveRec("planeintraege",x); pnSvg(); render(); return; }
  if((el.id==="f_ipRName"||el.id==="f_ipRNotiz")&&pnDarf(p)){ const r=(p.raeume||[]).find(x=>x.id===PN.raumSel); if(!r) return; if(el.id==="f_ipRName"){ if(w) r.name=w; } else r.notiz=w; saveRec("plaene",p); pnSvg(); render(); } });
addEventListener("keydown",e=>{ if(nav.v!=="plan"||!ipAn()||e.target.closest?.("input,textarea")) return; const frei=$("#dlg").hidden&&$("#menu").hidden; if(!frei) return;
  if(e.key==="F4"){ e.preventDefault(); IP.panel=!IP.panel; render(); return; }
  /* Esc verlässt den Plan nicht (wie beim Verteilerplan) – bricht nur ab: Punkte, Werkzeug, Auswahl */
  if(e.key==="Escape"&&IP.wa){ e.preventDefault(); e.stopImmediatePropagation(); if(IP.waSym) IP.waSym=null; else { IP.wa=null; PN.sel=null; } render(); setTimeout(pnSvg,0); return; }
  if((PN.werk==="wand"||PN.werk==="leitung")&&PN.pts&&PN.pts.length){
    if(/^[0-9]$/.test(e.key)||((e.key===","||e.key===".")&&!String(IP.len||"").includes(","))){ e.preventDefault(); IP.len=String(IP.len||"")+(e.key==="."?",":e.key); ipVorNeu(); return; }
    if(e.key==="Backspace"){ e.preventDefault(); if(IP.len) IP.len=IP.len.slice(0,-1); else { PN.pts=PN.pts.slice(0,-1); if(!PN.pts.length) PN.pts=null; pnSvg(); render(); } ipVorNeu(); return; }
    if(e.key==="Enter"){ e.preventDefault(); const p=pnVon(PN.id), z=parseFloat(String(IP.len||"").replace(",",".")), m=p&&ipMpp(p);
      if(z>0&&m&&IP.cur){ const a=PN.pts[PN.pts.length-1], dx=IP.cur[0]-a[0], dy=IP.cur[1]-a[1], L=Math.hypot(dx,dy)||1, l=z/m, q=[+(a[0]+dx/L*l).toFixed(2),+(a[1]+dy/L*l).toFixed(2)]; PN.pts=[...PN.pts,q]; IP.len=""; IP.cur=q; pnSvg(); render(); return; }
      if(z>0&&!m){ toast("Für Längen braucht der Plan einen Maßstab"); IP.len=""; ipVorNeu(); return; }
      ipFertig(); return; } }
  if(e.key==="Escape"){ e.preventDefault(); e.stopImmediatePropagation(); if(PN.mass||PN.trenn){ PN.mass=null; PN.trenn=null; } else if(PN.pts){ PN.pts=null; IP.len=""; IP.cur=null; } else if(PN.werk!=="hand"){ PN.werk="hand"; } else if(IP.aend){ IP.aend=false; } else { PN.sel=null; PN.raumSel=null; } pnSvg(); render(); return; }
  if((e.key==="Delete"||e.key==="Backspace")&&PN.sel){ const x=DB.planeintraege.get(PN.sel); if(x&&pnDarfE(x)){ e.preventDefault(); x.deleted=true; saveRec("planeintraege",x); PN.sel=null; render(); toast("Eintrag gelöscht"); } return; }
  if(e.key==="0"){ pnEinpassen(); pnTransform(); } },true);

/* =====================================================================================================
   Bauteile (Max 29.11.2026): Wände mit Dicke, Türen/Durchgänge/Fenster in der Wand, Räume aus den Wänden,
   Wandansicht zum Platzieren von Steckdosen und Schaltern. Das Architekten-PDF bleibt blass zum Nachzeichnen.
   planeintraege: wand {pts:[[x,y]…], d:Dicke m} · oeff {wid, seg, s:Abstand Mitte ab Segmentanfang (Planpunkte), b:Breite m, art:"tuer"|"durch"|"fenster", links, aussen, h:Höhe cm, br:Brüstung cm}
   Symbol an der Wand: sym {…, wid, seg, seite:+1|-1, sm:Abstand ab linker Wandkante in m (von der Seite gesehen), h:cm} – x/y wird daraus berechnet.
   ===================================================================================================== */
Object.assign(IC,{ipTuer:"M4 20h16v1.5H4zM5.5 20V4H7v16zM7 4.6A15.4 15.4 0 0 1 20 17.8h-1.7A13.7 13.7 0 0 0 7 6.3z",ipFenster:"M2 9h20v6H2zm2 1.6v2.8h16v-2.8zM11.2 9h1.6v6h-1.6z",ipDurch:"M2 9h7v6H2zm13 0h7v6h-7zM9 11.3h6v1.4H9z",ipWandAns:"M3 4h18v16H3zm2 2v12h14V6zm2 7h3v3H7zm6-5h4v8h-4z",ipAlleR:"M3 3h8v8H3zm2 2v4h4V5zm8-2h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4zm8-2h8v8h-8zm2 2v4h4v-4z",ipBlass:"M12 4C7 4 2.7 7.1 1 12c1.7 4.9 6 8 11 8s9.3-3.1 11-8c-1.7-4.9-6-8-11-8zm0 13a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"});
const IP_DICKE=[[.115,"11,5"],[.175,"17,5"],[.24,"24"],[.365,"36,5"]];
const IP_OEFF={tuer:{t:"Tür",b:[.76,.885,1.01,1.135],b0:.885,h:201},durch:{t:"Durchgang",b:[.885,1.01,1.26,1.51,2.01],b0:1.01,h:201},fenster:{t:"Fenster",b:[.635,.885,1.01,1.26,1.51,2.01],b0:1.26,h:126,br:90}};
Object.assign(PN,{wd:PN.wd||.175});
const ipMpp=p=>pnMpp(p);
const ipDpx=(p,d)=>{ const m=ipMpp(p); return m?d/m:pnStrich(p)*5; };          /* Meter → Planpunkte */
const ipLen=(p,len)=>{ const m=ipMpp(p); return m?len*m:0; };                     /* Planpunkte → Meter */
const ipCm=m=>ipNum(m*100,1).replace(",0","");
const ipNum=(v,n=2)=>(+v).toLocaleString("de-DE",{minimumFractionDigits:n,maximumFractionDigits:n});
const ipWaende=p=>pnEintraege(p.id).filter(e=>e.typ==="wand"&&(e.pts||[]).length>1);
const ipOeffs=p=>pnEintraege(p.id).filter(e=>e.typ==="oeff");
function ipSeg(w,i){ const A=w.pts[i], B=w.pts[i+1]; if(!A||!B) return null; const L=Math.hypot(B[0]-A[0],B[1]-A[1])||1, u=[(B[0]-A[0])/L,(B[1]-A[1])/L], n=[-u[1],u[0]]; return {A,B,L,u,n}; }
const ipDickeVon=e=>+e.d||.12;
/* nächstes Wandsegment zu einem Punkt */
function ipWandNah(p,pt,max){ let best=null; ipWaende(p).forEach(w=>{ for(let i=0;i<w.pts.length-1;i++){ const S=ipSeg(w,i); if(!S) continue;
  const t=Math.max(0,Math.min(S.L,(pt[0]-S.A[0])*S.u[0]+(pt[1]-S.A[1])*S.u[1])), q=[S.A[0]+S.u[0]*t,S.A[1]+S.u[1]*t], d=Math.hypot(pt[0]-q[0],pt[1]-q[1]);
  if(d<=max&&(!best||d<best.d)) best={w,i,S,t,d,seite:((pt[0]-S.A[0])*S.n[0]+(pt[1]-S.A[1])*S.n[1])>=0?1:-1}; } }); return best; }

/* ---- Zeichnen der Wände und Öffnungen ---- */
function ipWandSvg(p,E,sw,fs,bau){ const W=E.filter(e=>e.typ==="wand"&&(e.pts||[]).length>1), O=E.filter(e=>e.typ==="oeff");
  const wand=W.map(w=>{ const d=ipDpx(p,ipDickeVon(w)), sel=PN.sel===w.id, P=w.pts.map(q=>q.join(",")).join(" ");
    return `<g data-e="${esc(w.id)}" class="pn-e ip-w${sel?" sel":""}"><polyline points="${P}" fill="none" stroke="${sel?"#C8102E":"#3d4148"}" stroke-width="${d}" stroke-linecap="square" stroke-linejoin="miter" stroke-miterlimit="6"/><polyline points="${P}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="${Math.max(0,d-sw*2.2)}" stroke-linecap="square" stroke-linejoin="miter" stroke-miterlimit="6" pointer-events="none"/></g>`; }).join("");
  const oe=O.map(o=>{ const w=W.find(x=>x.id===o.wid), S=w&&ipSeg(w,o.seg||0); if(!S) return ""; const d=ipDpx(p,ipDickeVon(w)), L=ipDpx(p,+o.b||.885), sel=PN.sel===o.id;
    const c=[S.A[0]+S.u[0]*o.s,S.A[1]+S.u[1]*o.s], ang=Math.atan2(S.u[1],S.u[0])*180/Math.PI, h=L/2, t=d/2+sw*1.2, col=sel?"#C8102E":"#3d4148";
    let in_=`<rect x="${-h}" y="${-t}" width="${L}" height="${2*t}" fill="#fff"/><line x1="${-h}" y1="${-t}" x2="${-h}" y2="${t}" stroke="${col}" stroke-width="${sw*1.4}"/><line x1="${h}" y1="${-t}" x2="${h}" y2="${t}" stroke="${col}" stroke-width="${sw*1.4}"/>`;
    if(o.art==="fenster") in_+=`<rect x="${-h}" y="${-d/2}" width="${L}" height="${d}" fill="none" stroke="${col}" stroke-width="${sw}"/><line x1="${-h}" y1="0" x2="${h}" y2="0" stroke="${col}" stroke-width="${sw*1.6}"/>`;
    else if(o.art==="tuer"){ const sx=o.links?-1:1, sy=o.aussen?-1:1, hx=-sx*h, y0=sy*d/2; /* Band an hx, Blatt schlägt zur Seite sy auf */
      in_+=`<line x1="${hx}" y1="${y0}" x2="${hx}" y2="${y0+sy*L}" stroke="${col}" stroke-width="${sw*1.8}"/><path d="M${hx} ${y0+sy*L} A${L} ${L} 0 0 ${sx*sy>0?0:1} ${hx+sx*L} ${y0}" fill="none" stroke="${col}" stroke-width="${sw*.9}" stroke-dasharray="${sw*3} ${sw*2}"/>`; }
    else in_+=`<line x1="${-h}" y1="0" x2="${h}" y2="0" stroke="${col}" stroke-width="${sw*.8}" stroke-dasharray="${sw*3} ${sw*2}"/>`;
    const kopf=Math.abs(((ang%360)+360)%360-180)<90, lab=!bau&&ipMpp(p)?`<text x="0" y="${kopf?t+sw*3+fs*.7:-t-sw*3}" text-anchor="middle" font-size="${fs*.7}" font-weight="700" fill="#5b5e63"${kopf?` transform="rotate(180 0 ${t+sw*3+fs*.35})"`:""}>${ipCm(o.b)}</text>`:"";
    return `<g data-e="${esc(o.id)}" class="pn-e ip-o${sel?" sel":""}" transform="translate(${c[0]} ${c[1]}) rotate(${ang})">${in_}<rect x="${-h}" y="${-t*1.6}" width="${L}" height="${t*3.2}" fill="#000" fill-opacity="0"/>${lab}</g>`; }).join("");
  return `<g class="ip-bau">${wand}${oe}</g>`; }
/* Vorschau beim Zeichnen (eigene Ebene, wird bei Mausbewegung ohne Neuaufbau aktualisiert) */
function ipVorSvg(){ return `<g id="ipVor">${ipVorInhalt()}</g>`; }
function ipVorInhalt(){ const p=pnVon(PN.id); if(!p||!IP.cur) return ""; const sw=pnStrich(p), fs=13/(PN.z||1), c=IP.cur;
  if(PN.werk==="wand"||PN.werk==="leitung"){ const P=PN.pts||[]; if(!P.length) return `<circle cx="${c[0]}" cy="${c[1]}" r="${sw*3}" fill="none" stroke="#C8102E" stroke-width="${sw}"/>`;
    const a=P[P.length-1], L=Math.hypot(c[0]-a[0],c[1]-a[1]), m=ipLen(p,L), d=PN.werk==="wand"?ipDpx(p,PN.wd):sw*2.2, mx=(a[0]+c[0])/2, my=(a[1]+c[1])/2;
    const txt=IP.len?`${IP.len} m ↵`:m?`${ipNum(m)} m`:"";
    return `<line x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}" stroke="${PN.werk==="wand"?"#3d4148":"#C8102E"}" stroke-opacity=".55" stroke-width="${d}" stroke-linecap="square"/>
      <circle cx="${c[0]}" cy="${c[1]}" r="${sw*3}" fill="#fff" stroke="#C8102E" stroke-width="${sw}"/>${IP.fang?`<rect x="${c[0]-sw*5}" y="${c[1]-sw*5}" width="${sw*10}" height="${sw*10}" fill="none" stroke="#1F6FEB" stroke-width="${sw}"/>`:""}
      ${txt?`<g transform="translate(${mx} ${my})"><rect x="${-fs*2.4}" y="${-fs*2.1}" width="${fs*4.8}" height="${fs*1.5}" rx="${fs*.4}" fill="${IP.len?"#C8102E":"#1d1d1f"}" opacity=".88"/><text y="${-fs*1.0}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#fff">${esc(txt)}</text></g>`:""}`; }
  if(IP_OEFF[PN.werk]){ const N=ipWandNah(p,c,ipDpx(p,.6)); if(!N) return ""; const L=ipDpx(p,PN.ob&&PN.ob[PN.werk]||IP_OEFF[PN.werk].b0), d=ipDpx(p,ipDickeVon(N.w)), q=[N.S.A[0]+N.S.u[0]*N.t,N.S.A[1]+N.S.u[1]*N.t], ang=Math.atan2(N.S.u[1],N.S.u[0])*180/Math.PI;
    return `<g transform="translate(${q[0]} ${q[1]}) rotate(${ang})"><rect x="${-L/2}" y="${-d/2-sw}" width="${L}" height="${d+2*sw}" fill="#C8102E" fill-opacity=".35" stroke="#C8102E" stroke-width="${sw}"/></g>`; }
  return ""; }
function ipVorNeu(){ const g=document.getElementById("ipVor"); if(g) g.innerHTML=ipVorInhalt(); }
/* Fang: Wandenden und -ecken, dann 0/45/90°, dann 1 cm */
function ipFang(p,pt,frei){ const z=PN.z||1, tol=12/z; let best=null; IP.fang=false;
  ipWaende(p).forEach(w=>w.pts.forEach(q=>{ const d=Math.hypot(pt[0]-q[0],pt[1]-q[1]); if(d<tol&&(!best||d<best.d)) best={q,d}; }));
  if(PN.pts&&PN.pts.length>2){ const q=PN.pts[0], d=Math.hypot(pt[0]-q[0],pt[1]-q[1]); if(d<tol&&(!best||d<best.d)) best={q,d}; }
  if(best){ IP.fang=true; return [...best.q]; }
  const P=PN.pts||[]; if(!P.length||frei) return pt; const a=P[P.length-1], dx=pt[0]-a[0], dy=pt[1]-a[1]; let L=Math.hypot(dx,dy); if(L<1e-6) return pt;
  let ang=Math.atan2(dy,dx); const k=Math.round(ang/(Math.PI/4))*(Math.PI/4); if(Math.abs(ang-k)<7*Math.PI/180) ang=k;
  const m=ipMpp(p); if(m){ L=Math.round(L*m*100)/100/m; }
  return [+(a[0]+Math.cos(ang)*L).toFixed(2),+(a[1]+Math.sin(ang)*L).toFixed(2)]; }

/* ---- Antippen im Plan (vor der Logik aus plaene.js) ---- */
function ipTipp(p,pt,ev){ if(!ipAn()) return false;
  if(PN.werk==="hand"){ IP.selPt=pt; return false; }
  if(PN.werk==="wand"||PN.werk==="leitung"){ const q=ipFang(p,pt,ev&&ev.shiftKey), P=PN.pts||[];
    if(P.length){ const l=P[P.length-1], f=P[0], zu=12/(PN.z||1);
      if(Math.hypot(q[0]-l[0],q[1]-l[1])<zu*.5){ ipFertig(); return true; }                               /* Doppelklick: fertig */
      if(P.length>2&&PN.werk==="wand"&&Math.hypot(q[0]-f[0],q[1]-f[1])<zu*.5){ PN.pts=[...P,[...f]]; ipFertig(); return true; } } /* geschlossen */
    PN.pts=[...P,q]; IP.len=""; pnSvg(); if(PN.pts.length<=2) render(); return true; }
  if(IP_OEFF[PN.werk]){ const N=ipWandNah(p,pt,ipDpx(p,.6)); if(!N){ toast("Tür und Fenster gehören in eine Wand – auf eine Wand klicken"); return true; }
    const sl=ipLen(p,N.S.L)-.1; if(sl<.4){ toast("Das Wandstück ist zu kurz für eine Öffnung"); return true; }
    let b=(PN.ob&&PN.ob[PN.werk])||IP_OEFF[PN.werk].b0; if(b>sl){ const k=IP_OEFF[PN.werk].b.filter(x=>x<=sl); b=k.length?k[k.length-1]:+sl.toFixed(2); toast(`Öffnung auf ${ipCm(b)} cm verkleinert – das Wandstück ist nur ${ipCm(sl+.1)} cm lang`); }
    const L=ipDpx(p,b), s=Math.max(L/2,Math.min(N.S.L-L/2,N.t));
    const klar=N.d>ipDpx(p,(+N.w.d||.175)/4), g=PN.werk==="tuer"&&!klar?ipTuerSeite(p,N.w,N.i,s):0;
    const o={typ:"oeff",wid:N.w.id,seg:N.i,s:+s.toFixed(2),b,art:PN.werk,h:IP_OEFF[PN.werk].h,...(PN.werk==="fenster"?{br:IP_OEFF.fenster.br}:{}),aussen:g?g<0:N.seite<0,...(klar&&PN.werk==="tuer"?{fest:true}:{}),gw:"wand"};
    pnEintrag(o); return true; }
  if(PN.werk==="raum"&&ipWaende(p).length&&!(PN.pts&&PN.pts.length)&&!pnRaumVon(p,pt)){ const poly=ipRaumWand(p,pt); if(poly){ PN.pts=null; pnRaumName(p,poly).then(nm=>pnRaumNeu(poly,nm)); } else toast("Hier ist kein geschlossener Raum – Wände schließen oder Ecken mit der Hand setzen"); return true; }
  return false; }
function ipFertig(){ const p=pnVon(PN.id); if(!p) return; let P=(PN.pts||[]).filter((q,i,a)=>!i||Math.hypot(q[0]-a[i-1][0],q[1]-a[i-1][1])>.5);
  if(P.length>1) pnEintrag(PN.werk==="wand"?{typ:"wand",pts:P,d:PN.wd,gw:"wand"}:{typ:"leitung",pts:P,gw:PN.gw});
  PN.pts=null; IP.len=""; IP.cur=null; pnSvg(); render(); }

/* ---- Räume aus den Wänden: Wände als Maske malen (Öffnungen zählen als Wand), Fläche fluten, Rand verfolgen ---- */
function ipMaske(p){ const k=Math.min(1600/Math.max(p.W,p.H),4), w=Math.round(p.W*k), h=Math.round(p.H*k), cv=document.createElement("canvas"); cv.width=w; cv.height=h;
  const x=cv.getContext("2d",{willReadFrequently:true}); x.fillStyle="#fff"; x.fillRect(0,0,w,h); x.strokeStyle="#000"; x.lineJoin="miter"; x.lineCap="square"; x.miterLimit=6;
  ipWaende(p).forEach(e=>{ x.lineWidth=Math.max(2,ipDpx(p,ipDickeVon(e))*k); x.beginPath(); e.pts.forEach((q,i)=>i?x.lineTo(q[0]*k,q[1]*k):x.moveTo(q[0]*k,q[1]*k)); x.stroke(); });
  (p.trenn||[]).forEach(([a,b])=>{ x.lineWidth=2; x.beginPath(); x.moveTo(a[0]*k,a[1]*k); x.lineTo(b[0]*k,b[1]*k); x.stroke(); });
  const d=x.getImageData(0,0,w,h).data, ink=new Uint8Array(w*h); for(let i=0;i<w*h;i++) ink[i]=d[i*4]<128?1:0; return {ink,w,h,k}; }
/* gezeichnete Wände als Maske im Format der PDF-Erkennung – dann gelten dieselben Regeln (Teilen nach Raumnamen, rechtwinklig) */
function ipMaskeM(p){ const M=ipMaske(p), m=ipMpp(p); return {W:M.ink,ink:M.ink,w:M.w,h:M.h,s:M.k,exakt:true,pxm:m?M.k/m:M.k*20,TX:PN_TXT.get(p.dateiId+":"+(p.seite||1))||null}; }
/* Mischmaske (1.53.0): Plan-PDF + gezeichnete/übernommene Wände. Wo eine Wand fehlt, schließt der Strich im PDF den Raum; wo sie da ist, gilt ihre genaue Lage. */
function ipMaskeHyb(p){ if(!p.dateiId||!PN.cv||!pnMpp(p)) return ipMaskeM(p); const M=pnWandMaske(p,PN.cv); if(!M) return ipMaskeM(p);
  const cv=document.createElement("canvas"); cv.width=M.w; cv.height=M.h; const x=cv.getContext("2d",{willReadFrequently:true}), k=M.s; x.strokeStyle="#000"; x.lineJoin="miter"; x.lineCap="square"; x.miterLimit=6;
  ipWaende(p).forEach(e=>{ x.lineWidth=Math.max(1,ipDpx(p,ipDickeVon(e))*k); x.beginPath(); e.pts.forEach((q,i)=>i?x.lineTo(q[0]*k,q[1]*k):x.moveTo(q[0]*k,q[1]*k)); x.stroke(); });
  const d=x.getImageData(0,0,M.w,M.h).data, W=Uint8Array.from(M.W); for(let i=0;i<M.w*M.h;i++) if(d[i*4+3]>100) W[i]=1;
  return Object.assign({},M,{W,lab:null,kpx:null}); }
function ipRaumWand(p,pt){ return pnRaumFlut(p.dateiId&&PN.cv?ipMaskeHyb(p):ipMaskeM(p),pt,p); }
/* Grundriss aus dem PDF übernehmen (1.53.0): Wände, Türen, Fenster aus den Vektorlinien; danach Räume aus den Wänden.
   Früher übernommene Wände (quelle "pdf") werden ersetzt, selbst gezeichnete bleiben. */
async function ipAusPdf(){ const p=pnVon(PN.id); if(!p||!pnDarf(p)) return; const mpp=pnMpp(p);
  if(!p.dateiId){ toast("Dafür braucht der Plan ein Architekten-PDF"); return; } if(!mpp){ toast("Erst den Maßstab festlegen"); pnMassWahl(); return; }
  let o; try{ o=await pnDok(p); }catch(e){ o=null; } if(!o||o.art!=="pdf"){ toast("Das geht nur bei PDF-Plänen – bei Fotos und Bildern stecken keine Linien drin"); return; }
  toast("Grundriss wird aus dem PDF gelesen …");
  let R; try{ const pg=await o.pdf.getPage(p.seite||1), s0=pg.getViewport({scale:1}).width; R=ipVekBau(await ipVekLesen(pg,p.W/s0),mpp); }catch(e){ console.warn(e); toast("Das PDF konnte nicht gelesen werden"); return; }
  if(!R.waende.length){ toast("Im PDF wurden keine Wände gefunden – vermutlich ein eingescanntes Bild. Wände dann von Hand zeichnen."); return; }
  const alt=pnEintraege(p.id).filter(e=>e.quelle==="pdf"&&(e.typ==="wand"||e.typ==="oeff")), altW=new Set(alt.filter(e=>e.typ==="wand").map(e=>e.id));
  alt.forEach(e=>{ e.deleted=true; saveRec("planeintraege",e); }); pnEintraege(p.id).filter(e=>e.typ==="oeff"&&altW.has(e.wid)).forEach(e=>{ e.deleted=true; saveRec("planeintraege",e); });
  const id=new Map(); let nW=0, nT=0, nF=0, nD=0;
  for(const w of R.waende){ const e={id:uid(),planId:p.id,typ:"wand",pts:[[+w.p1[0].toFixed(2),+w.p1[1].toFixed(2)],[+w.p2[0].toFixed(2),+w.p2[1].toFixed(2)]],d:w.d,quelle:"pdf",created:Date.now(),by:who()}; saveRec("planeintraege",e,true); id.set(w.w,e.id); nW++; }
  for(const q of R.oeff){ const wid=id.get(q.w); if(!wid) continue; const art=q.art, D0=IP_OEFF[art]||IP_OEFF.tuer;
    const e={id:uid(),planId:p.id,typ:"oeff",wid,seg:0,s:+q.s.toFixed(2),b:+q.b.toFixed(3),art,h:D0.h,...(art==="fenster"?{br:D0.br}:{}),aussen:!!q.aussen,links:!!q.links,...(art==="tuer"&&q.aussen!=null?{fest:true}:{}),quelle:"pdf",gw:"wand",created:Date.now(),by:who()};
    saveRec("planeintraege",e,true); if(art==="tuer") nT++; else if(art==="fenster") nF++; else nD++; }
  if(typeof pnWmLeeren==="function") pnWmLeeren(); p.blass=true; saveRec("plaene",p); PN.werk="hand"; render();
  toast(`${nW} Wände, ${nT} Türen, ${nF} Fenster${nD?`, ${nD} Durchgänge`:""} aus dem PDF – bitte kurz prüfen: falsche Wand anklicken und löschen, fehlende mit „Wand“ ergänzen`);
  if(!(p.raeume||[]).length) setTimeout(()=>ipAlleRaeume(),300); }
function ipAlleRaeume(){ const p=pnVon(PN.id); if(!p||!pnDarf(p)) return;
  if(!ipWaende(p).length){ if(!p.dateiId){ toast("Erst Wände zeichnen – Räume entstehen aus den Wänden"); return; } if(!pnMpp(p)){ toast("Erst den Maßstab festlegen – sonst weiß die App nicht, wie breit eine Tür ist"); return; } if(!PN.cv){ toast("Plan wird noch geladen …"); return; }
    pnTexte(p).then(()=>ipAlleAus(p,pnWandMaske(p,PN.cv))); return; }
  /* nur die Wände, oder Wände + PDF-Striche (falls Wände fehlen) – genommen wird, was mehr Räume ergibt, bei Gleichstand nur die Wände (genauer) */
  pnTexte(p).then(()=>{ const M1=ipMaskeM(p); if(!(p.dateiId&&PN.cv)) return ipAlleAus(p,M1); const M2=ipMaskeHyb(p), n1=pnRaeumeAlle(M1).length, n2=pnRaeumeAlle(M2).length; ipAlleAus(p,n2>n1?M2:M1); }); }
function ipAlleAus(p,M){ if(!M) return; let neu=0, nr=(p.raeume||[]).length, zwei=0;
  for(const {poly,name,mehr} of pnRaeumeAlle(M)){ const c=poly.reduce((a,q)=>[a[0]+q[0]/poly.length,a[1]+q[1]/poly.length],[0,0]); if((p.raeume||[]).some(r=>pnIn(c,r.poly))) continue;
    p.raeume=[...(p.raeume||[]),{id:uid(),name:name||`Raum ${++nr}`,poly}]; neu++; if(mehr) zwei++; }
  const td=ipTuerenAusrichten(p); if(!neu&&td){ render(); toast(`${td} ${td===1?"Tür":"Türen"} zum Raum hin gedreht`); return; }
  if(neu){ saveRec("plaene",p); ipTuerenAusrichten(p); render(); toast(zwei?`${neu} ${neu===1?"Raum":"Räume"} erkannt – ${zwei===1?"einer hat":zwei+" haben"} zwei Raumnamen: dort fehlt eine Wand oder Trennlinie`:`${neu} ${neu===1?"Raum":"Räume"} erkannt – anklicken zum Prüfen und Benennen`); } else toast("Keine neuen geschlossenen Räume gefunden"); }

/* ---- Wandansicht: die Wand von vorne, Steckdosen und Schalter mit Maß ---- */
const IP_WSYM=["steckdose","steckdose2","arbeit","herd","schalter","kombi","wechsel","taster","knx","daten","tv","wandleuchte"];
function ipSymPos(p,e){ const w=DB.planeintraege.get(e.wid), S=w&&!w.deleted&&ipSeg(w,e.seg||0); if(!S) return null;
  const sl=e.seite>0?(+e.sm||0):ipLen(p,S.L)-(+e.sm||0), t=ipDpx(p,sl)||0, off=ipDpx(p,ipDickeVon(w))/2+pnSymGr(p)*.62;
  return [+(S.A[0]+S.u[0]*t+S.n[0]*off*e.seite).toFixed(1),+(S.A[1]+S.u[1]*t+S.n[1]*off*e.seite).toFixed(1)]; }
/* Türaufschlag (1.50.0): Türen gehen in den Raum auf, nicht in den Flur; Außentüren nach innen.
   +1/-1 = Seite der Wand (Normale), 0 = keine Entscheidung möglich */
const IP_FLUR=/flur|diele|gang|treppe|eingang|windfang|halle|vorraum|podest/i;
function ipTuerSeite(p,w,seg,s){ const S=ipSeg(w,seg); if(!S) return 0; const c=[S.A[0]+S.u[0]*s,S.A[1]+S.u[1]*s], k=ipDpx(p,(+w.d||.175)/2+.4);
  const R=[1,-1].map(g=>pnRaumVon(p,[c[0]+S.n[0]*g*k,c[1]+S.n[1]*g*k]));
  if(R[0]&&!R[1]) return 1; if(R[1]&&!R[0]) return -1; if(!R[0]) return 0;
  const f=R.map(r=>IP_FLUR.test(r.name||"")); if(f[0]&&!f[1]) return -1; if(f[1]&&!f[0]) return 1; return 0; }
function ipTuerenAusrichten(p){ let n=0; ipOeffs(p).forEach(o=>{ if(o.art!=="tuer"||o.fest) return; const w=DB.planeintraege.get(o.wid); if(!w||w.deleted) return; const g=ipTuerSeite(p,w,o.seg||0,+o.s||0); if(!g) return; const au=g<0; if(!!o.aussen!==au){ o.aussen=au; saveRec("planeintraege",o); n++; } }); return n; }
/* Symbol im Grundriss in Wandnähe (bis 60 cm vor der Wand): an die Wand hängen – steht dann an der Wand und in der Wandansicht (1.51.0). Deckensymbole bleiben frei. */
function ipSymAnWand(p,pt,h){ if(!ipAn()||h==null||h==="decke"||!ipMpp(p)) return null; const N=ipWandNah(p,pt,ipDpx(p,.6+.25)); if(!N) return null;
  if(N.d>ipDpx(p,ipDickeVon(N.w)/2+.6)) return null; const L=ipLen(p,N.S.L), tm=ipLen(p,N.t), e={wid:N.w.id,seg:N.i,seite:N.seite,sm:+(N.seite>0?tm:L-tm).toFixed(2)};
  const q=ipSymPos(p,e); if(q){ e.x=q[0]; e.y=q[1]; } return e; }
/* ---- Installationsstandard (1.52.0) ---- */
const IP_STD_L=[["steckdose","Steckdose"],["steckdose2","Doppelsteckdose"],["arbeit","Steckdose über Arbeitsplatte"],["herd","Herdanschluss"],["schalter","Schalter, Wechsel, Taster"],["kombi","Schalter + Steckdose (Kombi)"],["knx","KNX-Taster"],["daten","Daten / TV"],["wandleuchte","Wandleuchte"]];
const ipStdDarf=()=>typeof meineRollen==="function"&&meineRollen().some(r=>["Chef","Büro","Entwickler"].includes(r));
function ipStdDlg(){ const S=pnStd(), d=ipStdDarf(), dis=d?"":" disabled";
  dialog("Installationsstandard",`<p class="sup" style="margin:0 0 12px">Gilt für alle Pläne der Firma. Höhe = Mitte der Dose über Fertigfußboden (OKFF). Neue Symbole bekommen diese Höhe, in der Wandansicht rasten sie darauf ein.${d?"":" Ändern dürfen Chef und Büro."}</p>
    <div class="ip-std">${IP_STD_L.map(([k,t])=>`<label class="ip-std-z"><span>${pnSymSvg(k,PN_GW[pnSymDef(k)[2]][1],22)}${esc(t)}</span><span class="ip-std-f"><input id="f_ipStd_${k}" type="number" inputmode="numeric" min="0" max="300" value="${S.h[k]}"${dis}><small>cm</small></span></label>`).join("")}
    <label class="ip-std-z"><span>${icon("ipTuer")}Schalter und Kombi neben der Tür – Abstand Leibung bis Dosenmitte</span><span class="ip-std-f"><input id="f_ipStd_tuer" type="number" inputmode="numeric" min="5" max="60" value="${S.tuer}"${dis}><small>cm</small></span></label></div>
    <p class="meta" style="margin:12px 4px 0">Schalter und Kombi kommen auf die Griffseite der Tür, in den Raum, in den die Tür aufgeht (Rechtsklick auf eine Tür › „Schalter an die Tür“). Vorgabe nach DIN 18015-3: Steckdosen 30 cm, Schalter 105 cm, Arbeitsplatte 115 cm, 15 cm neben der Leibung.</p>`,
    `${d?`<button class="btn-text" data-act="ipStdNorm">Vorgabe</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">${d?"Abbrechen":"Schließen"}</button>${d?`<button class="btn-text" data-act="ipStdPlan" title="Alle Wandsymbole in diesem Plan auf den Standard setzen">Auf diesen Plan anwenden</button><button class="btn-filled" data-act="ipStdOk">Speichern</button>`:""}`,{breit:true}); }
function ipStdLesen(){ const h={}; IP_STD_L.forEach(([k])=>{ const v=parseFloat(String((document.getElementById("f_ipStd_"+k)||{}).value||"").replace(",",".")); if(v>=0&&v<=300) h[k]=Math.round(v); });
  if(h.schalter!=null){ h.wechsel=h.schalter; h.taster=h.schalter; } if(h.steckdose!=null&&h.cee==null) h.cee=pnStd().h.cee; if(h.daten!=null) h.tv=h.daten;
  const t=parseFloat(String((document.getElementById("f_ipStd_tuer")||{}).value||"").replace(",",".")); return {h,tuer:t>=5&&t<=60?Math.round(t):PN_STD0.tuer}; }
function ipStdSpeichern(o){ const neu=!DB.einstellungen.has("installation"), r=DB.einstellungen.get("installation")||{id:"installation"}; r.h=o.h; r.tuer=o.tuer; r.deleted=false; r.geaendertVon=who(); saveRec("einstellungen",r,neu); }
function ipStdPlan(p){ let n=0; pnEintraege(p.id).forEach(e=>{ if(e.typ!=="sym"||!e.wid) return; const h=pnStdH(e.sym); if(h==null||h==="decke"||e.h===h) return; e.h=h; saveRec("planeintraege",e); n++; }); return n; }
/* Schalter/Kombi an eine Tür: Griffseite, Seite in die die Tür aufgeht, Standardabstand und -höhe */
function ipTuerSchalter(p,o,sym){ const w=DB.planeintraege.get(o.wid), S=w&&ipSeg(w,o.seg||0); if(!S) return false; const sx=o.links?-1:1, sy=o.aussen?-1:1, h=ipDpx(p,(+o.b||.885)/2), a=ipDpx(p,pnStd().tuer/100);
  const t=(+o.s||0)+sx*(h+a); if(t<ipDpx(p,.05)||t>S.L-ipDpx(p,.05)){ toast("Neben der Tür ist kein Platz in dieser Wand – Schalter in der Wandansicht von Hand setzen"); return false; }
  const L=ipLen(p,S.L), tm=ipLen(p,t), e={typ:"sym",sym,wid:w.id,seg:o.seg||0,seite:sy,sm:+(sy>0?tm:L-tm).toFixed(2),h:pnStdH(sym)};
  const da=pnEintraege(p.id).find(x=>x.typ==="sym"&&x.wid===w.id&&(x.seg||0)===(o.seg||0)&&x.seite===sy&&Math.abs((+x.sm||0)-e.sm)<.12&&["schalter","kombi","wechsel","taster","knx"].includes(x.sym));
  if(da){ toast(`Dort sitzt schon ${pnSymDef(da.sym)[1]==="Schalter"?"ein Schalter":"„"+pnSymDef(da.sym)[1]+"“"}`); return false; } const q=ipSymPos(p,e); if(q){ e.x=q[0]; e.y=q[1]; }
  pnEintrag(e); toast(`${pnSymDef(sym)[1]} gesetzt – ${e.h} cm hoch, ${pnStd().tuer} cm neben der Tür`); return true; }
/* Doppelklick im Grundriss (Auswählen): Wand → Wandansicht */
function ipDoppel(pt,ev){ if(!ipAn()||PN.werk!=="hand"||PN.mass||PN.trenn) return false; const p=pnVon(PN.id); if(!p) return false;
  const N=ipWandNah(p,pt,ipDpx(p,.25)+8/(PN.z||1)); if(!N) return false;
  IP.wa={wid:N.w.id,seg:N.i,seite:N.seite||1}; IP.waSym=IP.waSym||"steckdose"; PN.sel=null; render(); return true; }
/* Wandansicht 1.50.0: anschließende Wände auf dieser Seite (zeigen, wo ein Raum anfängt und aufhört) und Öffnungen in cm */
function ipWaAnschl(p,w,A,S){ const d=ipDpx(p,+w.d||.175)/2, tol=ipDpx(p,.06), se=A.seite, aus=[];
  ipWaende(p).forEach(w2=>{ for(let i=0;i<w2.pts.length-1;i++){ if(w2.id===w.id&&i===A.seg) continue; const P=w2.pts[i], Q=w2.pts[i+1];
      for(const [E,F] of [[P,Q],[Q,P]]){ const t=(E[0]-S.A[0])*S.u[0]+(E[1]-S.A[1])*S.u[1], sE=(E[0]-S.A[0])*S.n[0]+(E[1]-S.A[1])*S.n[1], sF=(F[0]-S.A[0])*S.n[0]+(F[1]-S.A[1])*S.n[1];
        if(t<-tol||t>S.L+tol||Math.abs(sE)>d+tol||se*sF<=d) continue; const c=Math.abs((F[0]-E[0])*S.u[0]+(F[1]-E[1])*S.u[1])/(Math.hypot(F[0]-E[0],F[1]-E[1])||1);
        if(c>.97) continue; /* läuft in derselben Richtung weiter – keine Querwand */ const b=(+w2.d||.175)/Math.sqrt(1-c*c); aus.push({t:ipLen(p,t),b}); } } });
  return aus; }
function ipWaOeffCm(p,w,A){ const S=ipSeg(w,A.seg), L=ipLen(p,S.L), se=A.seite, links=x=>se>0?x:L-x;
  return ipOeffs(p).filter(o=>o.wid===w.id&&(o.seg||0)===A.seg).map(o=>{ const c=ipLen(p,o.s), b=+o.b||.885, x0=(links(c)-b/2)*100, y0=o.art==="fenster"?(+o.br||90):0; return {x0,x1:x0+b*100,y0,y1:y0+(+o.h||201)}; }); }
function ipWa(p){ const A=IP.wa; if(!A) return ""; const w=DB.planeintraege.get(A.wid); if(!w||w.deleted){ IP.wa=null; return ""; } const S=ipSeg(w,A.seg); if(!S) return "";
  const m=ipMpp(p); if(!m) return `<div class="ip-wa"><div class="ip-wak"><b>Wandansicht</b><span class="vpo-rsp"></span><button type="button" class="vpo-q" data-act="ipWaZu">${icon("close")}</button></div><p class="ip-wal">Für die Wandansicht braucht der Plan einen Maßstab – Plan → Maßstab festlegen.</p></div>`;
  const L=ipLen(p,S.L), H=+p.rh||2.5, se=A.seite, links=x=>se>0?x:L-x; /* x ab linker Kante (von der Seite aus gesehen) */
  const O=ipOeffs(p).filter(o=>o.wid===w.id&&(o.seg||0)===A.seg).map(o=>{ const c=ipLen(p,o.s), b=+o.b||.885, x0=links(c)-b/2; return {o,x0,x1:x0+b,y0:o.art==="fenster"?(+o.br||90)/100:0,y1:((o.art==="fenster"?(+o.br||90):0)+(+o.h||201))/100}; });
  const SY=pnEintraege(p.id).filter(e=>e.typ==="sym"&&e.wid===w.id&&(e.seg||0)===A.seg&&e.seite===se);
  const r=(()=>{ const q=[S.A[0]+S.u[0]*S.L/2+S.n[0]*se*ipDpx(p,.5),S.A[1]+S.u[1]*S.L/2+S.n[1]*se*ipDpx(p,.5)]; return pnRaumVon(p,q); })();
  /* Zeichnung in cm, SVG-Einheit = 1 cm */
  const W=L*100, Hc=H*100, pad=60, z=[];
  [[Hc-45,Hc-15,"ZW-o"],[15,45,"ZW-u"]].forEach(([a,b])=>z.push(`<rect x="0" y="${Hc-b}" width="${W}" height="${b-a}" fill="#2F74D0" fill-opacity=".09"/>`));
  const vz=(x)=>z.push(`<rect x="${x}" y="0" width="20" height="${Hc}" fill="#2F74D0" fill-opacity=".09"/>`);
  vz(10); vz(W-30); O.forEach(q=>{ vz(q.x0*100-30); vz(q.x1*100+10); });
  const qw=ipWaAnschl(p,w,A,S).map(j=>{ const x=links(j.t)*100-j.b*50; return `<rect x="${Math.max(0,x)}" y="0" width="${Math.min(W,x+j.b*100)-Math.max(0,x)}" height="${Hc}" fill="#9aa0a6" fill-opacity=".55" stroke="#3d4148" stroke-width="1.2"/>`; }).join("");
  const oe=O.map(q=>`<rect x="${q.x0*100}" y="${Hc-q.y1*100}" width="${(q.x1-q.x0)*100}" height="${(q.y1-q.y0)*100}" fill="${q.o.art==="fenster"?"#DCEBFA":"#fff"}" stroke="#3d4148" stroke-width="1.6"/>${q.o.art==="tuer"?`<path d="M${q.o.links^(se<0)?q.x0*100:q.x1*100} ${Hc} L${(q.x0+q.x1)*50} ${Hc-q.y1*100} L${q.o.links^(se<0)?q.x1*100:q.x0*100} ${Hc}" fill="none" stroke="#9aa0a6" stroke-width="1" stroke-dasharray="6 4"/>`:""}<text x="${(q.x0+q.x1)*50}" y="${Hc-q.y1*100-6}" text-anchor="middle" font-size="11" fill="#5b5e63">${IP_OEFF[q.o.art]?IP_OEFF[q.o.art].t:""} ${ipCm(q.x1-q.x0)}${q.o.art==="fenster"?` · Brüstung ${Math.round(q.y0*100)}`:""}</text>`).join("");
  const sy=SY.map(e=>{ const sd=pnSymDef(e.sym), c=PN_GW[sd[2]][1], x=(+e.sm||0)*100, y=Hc-(e.h==null||e.h==="decke"?Hc-20:+e.h), sel=PN.sel===e.id;
    return `<g class="ip-wsy${sel?" sel":""}" data-wsy="${esc(e.id)}" transform="translate(${x} ${y})">${sel?`<line x1="${-x}" y1="0" x2="0" y2="0" stroke="#C8102E" stroke-width="1" stroke-dasharray="4 3"/><line x1="0" y1="0" x2="0" y2="${Hc-y}" stroke="#C8102E" stroke-width="1" stroke-dasharray="4 3"/>
      <text x="${-x/2}" y="-6" text-anchor="middle" font-size="12" font-weight="700" fill="#C8102E">${Math.round(x)}</text><text x="6" y="${(Hc-y)/2}" font-size="12" font-weight="700" fill="#C8102E">${e.h==null?"":Math.round(+e.h)}</text>`:""}
      <g transform="scale(26)">${pnSymForm(e.sym,c)}</g>${e.sk?`<text y="-17" text-anchor="middle" font-size="10" font-weight="700" fill="${c}">${esc((ipKreis(p,e.sk)||{}).kz||"")}</text>`:""}</g>`; }).join("");
  const mass=`<line x1="0" y1="${Hc+24}" x2="${W}" y2="${Hc+24}" stroke="#5b5e63" stroke-width="1"/><line x1="0" y1="${Hc+18}" x2="0" y2="${Hc+30}" stroke="#5b5e63"/><line x1="${W}" y1="${Hc+18}" x2="${W}" y2="${Hc+30}" stroke="#5b5e63"/><text x="${W/2}" y="${Hc+42}" text-anchor="middle" font-size="13" font-weight="700" fill="#1d1d1f">${ipNum(L)} m</text>
    <line x1="${-24}" y1="0" x2="${-24}" y2="${Hc}" stroke="#5b5e63"/><text x="${-30}" y="${Hc/2}" text-anchor="middle" font-size="13" font-weight="700" fill="#1d1d1f" transform="rotate(-90 ${-30} ${Hc/2})">${ipNum(H)} m</text>`;
  const svg=`<svg id="ipWaSvg" viewBox="${-pad} ${-pad} ${W+2*pad} ${Hc+2*pad}" preserveAspectRatio="xMidYMid meet"><rect x="0" y="0" width="${W}" height="${Hc}" fill="#F3F1EC" stroke="#3d4148" stroke-width="2.4"/>${z.join("")}${qw}${oe}<line x1="-40" y1="${Hc}" x2="${W+40}" y2="${Hc}" stroke="#3d4148" stroke-width="3"/>${sy}${mass}</svg>`;
  return `<div class="ip-wa"><div class="ip-wak"><span class="vpi-ic">${icon("ipWandAns")}</span><div class="vpi-tt"><b>Wandansicht${r?` · ${esc(r.name||"Raum")}`:""}</b><small>${ipNum(L)} m × ${ipNum(H)} m · Wand ${A.seg+1}${w.pts.length>2?` von ${w.pts.length-1}`:""}</small></div>
      <div class="ip-wasy">${IP_WSYM.filter(k=>pnSymFuer(p).some(s=>s[0]===k)).map(k=>{ const sd=pnSymDef(k); return `<button type="button" class="vpp-b${IP.waSym===k?" an":""}" data-act="ipWaSym" data-v="${k}" title="${esc(sd[1])} – dann in die Wand klicken">${pnSymSvg(k,PN_GW[sd[2]][1],22)}</button>`; }).join("")}</div>
      <span class="vpo-rsp"></span><button type="button" class="vpw-sb" data-act="ipWaSeite" title="Die andere Seite der Wand ansehen">Andere Seite</button><button type="button" class="vpw-sb" data-act="ipWaH">Raumhöhe ${ipNum(H)} m</button><button type="button" class="vpo-q" data-act="ipWaZu" title="Zurück zum Grundriss (Esc)">${icon("close")}</button></div>
    <div class="ip-wab" id="ipWaB">${svg}</div>
    <p class="ip-wal">${IP.waSym?`${esc(pnSymDef(IP.waSym)[1])}: in die Wand klicken – Höhe und Abstand stehen dann am Symbol. `:"Symbol oben wählen und in die Wand klicken. "}Symbole ziehen zum Verschieben (rastet auf 5 cm). Blau: Installationszonen nach DIN 18015-3.</p></div>`; }
function ipWaPunkt(ev){ const svg=document.getElementById("ipWaSvg"); if(!svg) return null; const m=svg.getScreenCTM(); if(!m) return null; const q=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(m.inverse()); return [q.x,q.y]; }
function ipWaSymSetz(p,e,xcm,ycm){ const A=IP.wa, w=DB.planeintraege.get(A.wid), S=ipSeg(w,A.seg), L=ipLen(p,S.L)*100, Hc=(+p.rh||2.5)*100;
  e.sm=Math.max(0,Math.min(L,Math.round(xcm/5)*5))/100; e.h=Math.max(0,Math.min(Hc,Math.round((Hc-ycm)/5)*5));
  { const hs=pnStdH(e.sym); if(typeof hs==="number"&&Math.abs(e.h-hs)<=12) e.h=hs; }
  if(["schalter","kombi","wechsel","taster","knx"].includes(e.sym)){ const ab=pnStd().tuer, x=e.sm*100; for(const o of ipWaOeffCm(p,w,A)){ if(o.y0>0) continue; /* nur Türen/Durchgänge */
      if(x>=o.x1-8&&x<=o.x1+ab+20){ e.sm=Math.min(L,o.x1+ab)/100; break; } if(x<=o.x0+8&&x>=o.x0-ab-20){ e.sm=Math.max(0,o.x0-ab)/100; break; } } }
  /* nicht in eine Tür oder ein Fenster: neben die Öffnung schieben (10 cm Abstand zur Leibung) */
  for(const o of ipWaOeffCm(p,w,A)){ const x=e.sm*100; if(x>o.x0-8&&x<o.x1+8&&e.h>o.y0-8&&e.h<o.y1+8){ const l=o.x0-10, r=o.x1+10; e.sm=Math.max(0,Math.min(L,Math.round((x-l<r-x&&l>=0?l:r>L?l:r)/5)*5))/100; } }
  const q=ipSymPos(p,e); if(q){ e.x=q[0]; e.y=q[1]; } }
let IP_WZ=null;
document.addEventListener("pointerdown",ev=>{ if(nav.v!=="plan"||!IP.wa) return; const b=ev.target.closest&&ev.target.closest("#ipWaB"); if(!b) return; const p=pnVon(PN.id); if(!p) return; const pt=ipWaPunkt(ev); if(!pt) return;
  const g=ev.target.closest("[data-wsy]"); if(g){ const e=DB.planeintraege.get(g.dataset.wsy); if(!e) return; PN.sel=e.id; IP_WZ={e,ok:pnDarfE(e)&&pnDarf(p),zog:false}; ev.preventDefault(); return; }
  if(IP.waSym&&pnDarf(p)){ const A=IP.wa, e={typ:"sym",sym:IP.waSym,wid:A.wid,seg:A.seg,seite:A.seite,sm:0,h:0}; ipWaSymSetz(p,e,pt[0],pt[1]); pnEintrag(e); const neu=pnEintraege(p.id).slice(-1)[0]; if(neu) PN.sel=neu.id; render(); return; }
  PN.sel=null; render(); });
document.addEventListener("pointermove",ev=>{ if(IP_WZ&&IP.wa){ const p=pnVon(PN.id), pt=ipWaPunkt(ev); if(!p||!pt||!IP_WZ.ok) return; IP_WZ.zog=true; ipWaSymSetz(p,IP_WZ.e,pt[0],pt[1]); const g=document.getElementById("ipWaB"); if(g) { const h=ipWa(p), i=h.indexOf('<svg id="ipWaSvg"'), j=h.indexOf("</svg></div>",i); if(i>=0&&j>i) g.innerHTML=h.slice(i,j+6); } return; }
  if(nav.v!=="plan"||!ipAn()||!(PN.werk==="wand"||PN.werk==="leitung"||IP_OEFF[PN.werk])) return; const w=document.getElementById("pnWrap"); if(!w||!ev.target.closest||!ev.target.closest("#pnWrap")) return;
  const p=pnVon(PN.id); if(!p) return; const pt=pnPunkt(ev); IP.cur=PN.werk==="wand"||PN.werk==="leitung"?ipFang(p,pt,ev.shiftKey):pt; ipVorNeu(); });
document.addEventListener("pointerup",()=>{ if(!IP_WZ) return; const z=IP_WZ; IP_WZ=null; if(z.zog&&z.ok){ saveRec("planeintraege",z.e); pnSvg(); } render(); });

/* ---- Startseite der Gebäudepläne (wie die Verteilerpläne) ---- */
const IPO_SEITEN=[["start","Start","home"],["plaene","Gebäudepläne","plan"],["kunden","Kunden","firma"]];
function ipoView(){ const s=IPO_SEITEN.some(x=>x[0]===nav.s)?nav.s:"start"; nav.s=s; const k=PW_PROG_K||"geb", K=PW_KAT.find(x=>x[0]===k)||[], A=pnAlle().filter(p=>pwKatVon(pnKat(p))===k&&!(p.art==="raum"&&p.eltern));
  document.title=`${s==="start"?"":(IPO_SEITEN.find(x=>x[0]===s)||[])[1]+" · "}${K[1]} · Elektro Irrgang`;
  const lg=c=>(document.querySelector(".logo."+c)||{}).src||"", ini=String((typeof ME!=="undefined"&&ME.name)||"").split(/\s+/).map(w=>w[0]||"").join("").slice(0,2).toUpperCase()||"IR";
  const rail=`<nav class="vpo-rail" aria-label="${esc(K[1])}"><div class="vpo-rkopf">${lg("l-hell")?`<img class="vpo-logo hell" src="${esc(lg("l-hell"))}" alt="Elektro Irrgang"><img class="vpo-logo dunkel" src="${esc(lg("l-dunkel")||lg("l-hell"))}" alt="">`:`<b>Elektro Irrgang</b>`}</div>
    <button type="button" class="vpo-nb" data-act="ipoNeu">${icon("add")}<span>Neuer Plan</span></button>
    ${IPO_SEITEN.map(([kk,t,i])=>`<button type="button" class="vpo-ni" data-act="ipoSeite" data-v="${kk}" ${kk===s?'aria-current="page"':""}><span class="vpo-ind">${icon(i)}</span><span>${esc(kk==="plaene"?K[1]:t)}</span></button>`).join("")}
    <span class="vpo-rlue"></span><button type="button" class="vpo-ni" data-act="vpoZurApp"><span class="vpo-ind">${icon("vpoApp")}</span><span>Zur App</span></button></nav>`;
  const kopf=`<header class="vpo-kopf vpo-pk"><div class="vpo-li"></div><div class="vpo-mi"><b>${esc(K[1])}</b><span> — ${A.length} ${A.length===1?"Plan":"Pläne"}</span></div>
    <div class="vpo-re"><label class="vpo-such">${icon("vpSuche")}<input id="ipoQ" type="search" placeholder="Pläne und Kunden suchen" value="${esc(PW_Q)}" autocomplete="off"></label>${vpAvatar()}</div></header>`;
  return `<div class="pw pw-bereich vpo pw-prog vpo-prog">${rail}<div class="vpo-rechts">${kopf}<div class="vpo-seite" id="ipoSeite" role="main">${ipoInhalt(s,A,k)}</div></div></div>`; }
function ipoInhalt(s,A,k){ const q=String(PW_Q||"").trim(), F=A.filter(p=>!q||suPasst(q,[p.titel,ecOrt(p.ortId).titel].join(" ")));
  if(s==="plaene") return `<div class="vpo-breit"><div class="vpo-abs"><h2>${nav.kunde?esc((kundeOf(nav.kunde)||{}).name||"Kunde"):"Alle Pläne"}</h2>${nav.kunde?`<button type="button" class="vpo-mehr" data-act="ipoKunde" data-id="">Alle Kunden${icon("chev")}</button>`:""}</div>${plaeneView({kat:k,kunde:nav.kunde,q})}</div>`;
  if(s==="kunden"){ const Z=new Map(); A.forEach(p=>{ const id=pnKundeId(p); if(!id) return; const z=Z.get(id)||{n:0,r:0,t:0}; z.n++; z.r+=(p.raeume||[]).length; z.t=Math.max(z.t,p.updated||p.created||0); Z.set(id,z); });
    const L=[...Z.entries()].map(([id,z])=>({id,...z,name:(kundeOf(id)||{}).name||"Kunde",ort:(kundeOf(id)||{}).ort||""})).filter(x=>!q||suPasst(q,x.name)).sort((a,b)=>a.name.localeCompare(b.name,"de"));
    return `<div class="vpo-breit"><div class="vpo-abs"><h2>Kunden</h2></div>${L.length?`<div class="vpo-tab"><div class="vpo-tk"><span></span><span>Kunde</span><span>Ort</span><span>Pläne</span><span>Bearbeitet</span><span></span></div>${L.map(x=>`<button type="button" class="vpo-z" data-act="ipoKunde" data-id="${esc(x.id)}"><span class="vpo-zi">${icon("firma")}</span><span class="vpo-zn"><b>${esc(x.name)}</b></span><span class="vpo-zk">${esc(x.ort)}</span><span class="vpo-zz">${x.n} Plan${x.n===1?"":"e"}${x.r?` · ${x.r} Räume`:""}</span><span class="vpo-zd">${esc(vpoWann(x.t))}</span><span class="vpo-zs"></span></button>`).join("")}</div>`:`<p class="vpo-leer">Noch keine Kunden mit Plänen.</p>`}</div>`; }
  const h=new Date().getHours(), gruss=h<11?"Guten Morgen":h<18?"Guten Tag":"Guten Abend", vn=typeof vpoVname==="function"?vpoVname():"";
  const Z=[...F].sort((a,b)=>(b.updated||b.created||0)-(a.updated||a.created||0)), E=live("planeintraege").filter(e=>!e.deleted&&A.some(p=>p.id===e.planId)), kd=new Set(A.map(pnKundeId).filter(Boolean)).size;
  const zeile=p=>{ const n=E.filter(e=>e.planId===p.id&&e.typ==="sym").length, w=E.filter(e=>e.planId===p.id&&e.typ==="wand").length, off=pnOffen(p.id).length;
    return `<button type="button" class="vpo-z" data-act="pnAuf" data-id="${esc(p.id)}"><span class="vpo-zi">${icon("plan")}</span><span class="vpo-zn"><b>${esc(p.titel||"Plan")}</b><small>${esc(ecOrt(p.ortId).titel)}</small></span><span class="vpo-zk">${esc(ecOrt(p.ortId).titel)}</span><span class="vpo-zz">${[(p.raeume||[]).length&&`${p.raeume.length} Räume`,n&&`${n} Symbole`,!w&&p.dateiId&&"PDF"].filter(Boolean).join(" · ")||"leer"}</span><span class="vpo-zd">${esc(vpoWann(p.updated||p.created))}</span><span class="vpo-zs">${off?pill("wip",`${off} von der Baustelle`):""}</span></button>`; };
  const neu=`<div class="vpo-neu-r"><button type="button" class="vpo-nk" data-act="ipoNeu" data-v="pdf"><span class="vpo-nki">${icon("pdf")}</span><b>Architekten-PDF</b><small>Grundriss einlesen, Wände darüber nachzeichnen, Symbole setzen</small></button>
    <button type="button" class="vpo-nk" data-act="ipoNeu" data-v="leer"><span class="vpo-nki">${icon("pnWand")}</span><b>Leerer Grundriss</b><small>Wände selbst zeichnen – mit Dicke, Türen und Fenstern</small></button>
    <button type="button" class="vpo-nk" data-act="ipoNeu" data-v="foto"><span class="vpo-nki">${icon("cam")}</span><b>Foto oder Skizze</b><small>Handskizze von der Baustelle abfotografieren und nachzeichnen</small></button></div>`;
  const schritte=[["Plan anlegen","Architekten-PDF, leeres Blatt oder Foto"],["Wände nachzeichnen","Klick für Klick, Länge eintippen, Dicke wählen"],["Türen und Fenster","in die Wand setzen – Räume entstehen aus den Wänden"],["Wand anklicken","in der Wandansicht Steckdosen und Schalter mit Maß setzen"]];
  return `<div class="vpo-breit"><section class="vpo-hero"><h1>${esc(gruss)}${vn?`, ${esc(vn)}`:""}</h1><p>Installationspläne auf dem Grundriss – Wände, Räume, Steckdosen und Schalter, verbunden mit dem Verteilerplan.</p></section>
    <div class="vpo-abs"><h2>Neu</h2></div>${neu}
    <div class="vpo-zwei"><section><div class="vpo-abs"><h2>Zuletzt bearbeitet</h2>${Z.length>8?`<button type="button" class="vpo-mehr" data-act="ipoSeite" data-v="plaene">Alle ${Z.length} anzeigen${icon("chev")}</button>`:""}</div>
      ${Z.length?`<div class="vpo-tab"><div class="vpo-tk"><span></span><span>Plan</span><span>Kunde</span><span>Inhalt</span><span>Bearbeitet</span><span>Status</span></div>${Z.slice(0,8).map(zeile).join("")}</div>`:`<p class="vpo-leer">Noch keine Gebäudepläne. Leg oben einen neuen an.</p>`}</section>
      <aside class="vpo-seitl"><div class="vpo-box"><h3>Überblick</h3><div class="vpo-zahl"><span><b>${A.length}</b>Pläne</span><span><b>${kd}</b>Kunden</span><span><b>${A.reduce((s,p)=>s+(p.raeume||[]).length,0)}</b>Räume</span><span><b>${E.filter(e=>e.typ==="sym").length}</b>Symbole</span></div></div>
        <div class="vpo-box"><h3>So geht’s</h3><ol class="vpo-schritte">${schritte.map(([a,b])=>`<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}</ol></div></aside></div></div>`; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="ipo"]'); if(!b||nav.v!=="pw") return; const a=b.dataset.act; if(!/^ipo[A-Z]/.test(a)) return; e.preventDefault(); e.stopPropagation();
  if(a==="ipoSeite"){ nav.s=b.dataset.v; render(); return; }
  if(a==="ipoKunde"){ nav.kunde=b.dataset.id||""; nav.s="plaene"; render(); return; }
  if(a==="ipoNeu"){ pnNeuDlg({kat:PW_PROG_K||"geb",kundeId:nav.kunde||""}); return; } },true);
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="ipoQ"){ PW_Q=e.target.value; const m=document.getElementById("ipoSeite"); if(m){ const k=PW_PROG_K||"geb"; m.innerHTML=ipoInhalt(nav.s,pnAlle().filter(p=>pnKat(p)===k&&!(p.art==="raum"&&p.eltern)),k); } } });

/* Doppelklick auf eine Wand öffnet die Wandansicht */
document.addEventListener("dblclick",ev=>{ if(nav.v!=="plan"||!ipAn()||PN.werk!=="hand"||!(ev.target.closest&&ev.target.closest("#pnWrap"))) return; const p=pnVon(PN.id); if(!p) return;
  /* Die Bühne hält den Zeiger fest (Ziehen/Zoomen) – das Ziel des Doppelklicks ist dann die Bühne, nicht die Wand. Darum unter dem Zeiger bzw. nach der nächsten Wand suchen (1.50.0) */
  const t=[ev.target,...(document.elementsFromPoint?document.elementsFromPoint(ev.clientX,ev.clientY):[])].map(e=>e&&e.closest&&e.closest("#pnWrap [data-e]")).find(Boolean);
  let x=t&&DB.planeintraege.get(t.dataset.e); if(!x||(x.typ!=="wand"&&x.typ!=="oeff")){ const N=ipWandNah(p,pnPunkt(ev),ipDpx(p,.25)+8/(PN.z||1)); x=N&&N.w; } if(!x) return;
  if(x.typ!=="wand"&&x.typ!=="oeff") return; ev.stopPropagation(); ev.preventDefault(); const w=x.typ==="wand"?x:DB.planeintraege.get(x.wid); if(!w) return; const N=ipWandNah(p,pnPunkt(ev),1e9);
  IP.wa={wid:w.id,seg:N&&N.w.id===w.id?N.i:(x.seg||0),seite:N&&N.w.id===w.id?N.seite:1}; IP.waSym=IP.waSym||"steckdose"; PN.sel=null; render(); },true);

/* =====================================================================================================
   Oberfläche wie im Verteilerplan (Max 30.11.2026): Drucken, Rückgängig/Wiederholen, Datei-Menü, Menüband voll/kompakt/aus,
   Befehlssuche, Zoom mit Regler und Prozent, Rechtsklick-Menü, Mausrad, Hell/Dunkel, Tastenkürzel. Verteiler-Werkzeuge bleiben draußen.
   ===================================================================================================== */
Object.assign(IC,{vpwOrig:"M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 16H5V5h14v14zM7 9h2v8h2V7H7v2zm6 0h2v8h2V7h-4v2z",ipMinus:"M5 11h14v2H5z"});
const IP_REG=["Datei","Start","Einfügen","Plan","Ansicht","Hilfe"];
(()=>{ try{ const o=JSON.parse(localStorage.getItem("irrgang_ip")||"{}"); if(o.palette===false) IP.palette=false; }catch(e){} })();
function ipMerk(){ try{ localStorage.setItem("irrgang_ip",JSON.stringify({palette:IP.palette!==false})); }catch(e){} }
function ipBandSetz(m){ if(m!=="aus") VP.bandVor=m; VP.band=m; IP.bandAuf=false; try{ typeof vpBandMerk==="function"&&vpBandMerk(); }catch(e){} render(); setTimeout(()=>{ pnEinpassen(); pnTransform(); },30); }

/* ---- Verlauf: jeder Klick, der speichert, ist ein Schritt – Einträge (Symbole, Wände, Leitungen …) und der Plan selbst (Räume, Maßstab) ---- */
const IP_H={zurueck:[],vor:[],snap:new Map(),schritt:null,sperre:false,ziel:""};
function ipHStart(p){ if(IP_H.ziel!==p.id){ IP_H.ziel=p.id; IP_H.zurueck=[]; IP_H.vor=[]; IP_H.snap.clear(); }
  if(!IP_H.snap.has("plaene|"+p.id)) IP_H.snap.set("plaene|"+p.id,JSON.stringify(p));
  pnEintraege(p.id).forEach(e=>{ const k="planeintraege|"+e.id; if(!IP_H.snap.has(k)) IP_H.snap.set(k,JSON.stringify(e)); }); }
{ const _alt3=saveRec; saveRec=function(kind,rec,isNew){
    const mit=!!(typeof nav!=="undefined"&&nav.v==="plan"&&IP_H.ziel&&!IP_H.sperre&&rec&&(kind==="plaene"&&rec.id===IP_H.ziel||kind==="planeintraege"&&rec.planId===IP_H.ziel));
    const k=mit?kind+"|"+rec.id:"", vor=mit&&IP_H.snap.has(k)?IP_H.snap.get(k):null;
    const r=_alt3(kind,rec,isNew);
    if(mit){ const nach=JSON.stringify(r||rec); if(nach!==vor){ IP_H.snap.set(k,nach);
        if(!IP_H.schritt){ IP_H.schritt=[]; IP_H.zurueck.push(IP_H.schritt); if(IP_H.zurueck.length>150) IP_H.zurueck.shift(); setTimeout(()=>{ IP_H.schritt=null; },0); }
        IP_H.schritt.push({kind,id:rec.id,vor,nach}); IP_H.vor=[]; } }
    return r; }; }
function ipHSetz(e,wert){ let neu; if(wert==null){ if(e.kind!=="planeintraege") return; neu={...JSON.parse(e.nach),deleted:true}; } else neu=JSON.parse(wert);
  const cur=DB[e.kind]&&DB[e.kind].get(e.id); let rec=neu; if(cur){ Object.keys(cur).forEach(k=>{ if(!(k in neu)) delete cur[k]; }); Object.assign(cur,neu); rec=cur; }
  const r=saveRec(e.kind,rec,false); IP_H.snap.set(e.kind+"|"+e.id,JSON.stringify(r||rec)); }
function ipHFertig(){ PN.sel=null; PN.raumSel=null; PN.pts=null; if(typeof PN_WM!=="undefined") PN_WM.clear(); pnSvg(); render(); }
function ipRueckgaengig(){ const st=IP_H.zurueck.pop(); if(!st){ toast("Nichts zum Rückgängigmachen"); return; } IP_H.schritt=null; IP_H.sperre=true; try{ [...st].reverse().forEach(e=>ipHSetz(e,e.vor)); } finally{ IP_H.sperre=false; } IP_H.vor.push(st); ipHFertig(); }
function ipWiederholen(){ const st=IP_H.vor.pop(); if(!st){ toast("Nichts zum Wiederholen"); return; } IP_H.schritt=null; IP_H.sperre=true; try{ st.forEach(e=>ipHSetz(e,e.nach)); } finally{ IP_H.sperre=false; } IP_H.zurueck.push(st); ipHFertig(); }

/* ---- Drucken: Plan in Originalgröße (der Maßstab bleibt), mit allen Einträgen, ohne Auswahl ---- */
function ipDruckWeg(){ document.getElementById("ipDruck")?.remove(); document.getElementById("ipDruckSeite")?.remove(); document.body.classList.remove("vp-druckt"); }
function ipDrucken(){ const p=pnVon(PN.id); if(!p) return; if(!PN.cv||PN.cvId!==p.id){ toast("Plan wird noch geladen …"); return; } ipDruckWeg(); if(typeof vpDruckWeg==="function") vpDruckWeg();
  const s0=PN.sel, r0=PN.raumSel, w0=IP.cur; PN.sel=null; PN.raumSel=null; IP.cur=null; pnSvg(); const sv=PN.el&&PN.el.querySelector(".pn-svg"); let svg=sv?sv.outerHTML:""; PN.sel=s0; PN.raumSel=r0; IP.cur=w0; pnSvg();
  svg=svg.replace(/<svg([^>]*?)\swidth="[^"]*"/,"<svg$1").replace(/<svg([^>]*?)\sheight="[^"]*"/,"<svg$1").replace(/^<svg/,'<svg class="ip-dsvg"');
  const mm=v=>(v*25.4/72).toFixed(1), Wm=mm(p.W), Hm=mm(p.H), bild=PN.cv.toDataURL("image/png"), blass=ipBlassAn(p)&&ipWaende(p).length;
  const box=document.createElement("div"); box.id="ipDruck"; box.innerHTML=`<div class="ip-dseite"><img src="${bild}" alt="" style="${blass?"opacity:.35;filter:grayscale(1)":""}">${svg}</div>`;
  const st=document.createElement("style"); st.id="ipDruckSeite";
  st.textContent=`@page{size:${Wm}mm ${Hm}mm;margin:0}@media print{html,body{width:${Wm}mm!important;height:auto!important;min-height:0!important;overflow:visible!important;background:#fff!important}body.vp-druckt>*:not(#ipDruck){display:none!important}body.vp-druckt #ipDruck{display:block!important}.ip-dseite{position:relative;width:${Wm}mm;height:${Hm}mm;overflow:hidden}.ip-dseite img,.ip-dseite .ip-dsvg{position:absolute;inset:0;width:100%;height:100%}}#ipDruck{display:none}`;
  document.head.appendChild(st); document.body.appendChild(box); document.body.classList.add("vp-druckt");
  const t0=document.title; document.title=`${p.titel||"Plan"} ${ecOrt(p.ortId).titel||""}`.trim();
  setTimeout(()=>{ window.print(); setTimeout(()=>addEventListener("pointerdown",()=>{ ipDruckWeg(); document.title=t0; },{once:true,capture:true}),1500); },120); }

/* ---- Tastenkürzel ---- */
const IP_TASTEN=[["Werkzeuge",[["V","Auswählen"],["W","Wand"],["D","Tür"],["F","Fenster"],["R","Raum"],["L","Leitung"],["S","Skizze"],["T","Text"],["Esc","Abbrechen – Punkte, Werkzeug, Auswahl"]]],
  ["Wände zeichnen",[["Klick","Nächste Ecke"],["Zahl + Enter","Länge in Metern, z. B. 4,25"],["Rücktaste","Letzte Ecke zurück"],["Doppelklick / Enter","Wand beenden"],["Rechtsklick","Wand beenden"],["Umschalt","Frei zeichnen ohne 45°-Fang"]]],
  ["Plan und Ansicht",[["0","Ganzer Plan"],["1","Originalgröße (Papier)"],["+ / −","Vergrößern / verkleinern"],["Mausrad","Zoomen an der Mausposition"],["Ziehen","Plan verschieben"],["Doppelklick Wand","Wandansicht öffnen"],["F4","Eigenschaften ein/aus"],["F11","Vollbild"]]],
  ["Bearbeiten",[["Strg+Z / Strg+Y","Rückgängig / wiederholen"],["Entf","Gewähltes löschen"],["Rechtsklick","Menü zur Stelle"]]],
  ["Programm",[["Strg+K","Befehle und Pläne suchen"],["Strg+P","Drucken oder PDF"],["Strg+F1","Menüband ausblenden / wieder zeigen"],["F1","Diese Übersicht"]]]];
function ipHilfe(){ dialog("Tastenkürzel",`<div class="vpw-tasten">${IP_TASTEN.map(([t,L])=>`<section><h3>${esc(t)}</h3>${L.map(([a,b])=>`<div><span>${vpKbd(a)}</span><span>${esc(b)}</span></div>`).join("")}</section>`).join("")}</div>`,
  `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>`,{breit:true}); }

/* ---- Zoom: Prozent bezogen auf die Papiergröße (100 % = Plan so groß wie gedruckt) ---- */
const ipPapierZ=()=>96/72; /* CSS-Pixel je Planpunkt bei Originalgröße */
function ipZoomAuf(z){ const w=document.getElementById("pnWrap"); if(!w) return; const b=w.getBoundingClientRect(); pnZoomUm(z*ipPapierZ()/PN.z,b.width/2,b.height/2); }
function ipZoomAnz(){ if(nav.v!=="plan"||!ipAn()) return; const pz=Math.round(PN.z/ipPapierZ()*100), t=document.getElementById("ipZoomP"), r=document.getElementById("ipZr");
  if(t) t.textContent=pz+" %"; if(r&&document.activeElement!==r) r.value=String(Math.round(Math.log2(Math.max(25,Math.min(1600,pz))/25)*100)); }
{ const _pnT=pnTransform; pnTransform=function(){ _pnT(); ipZoomAnz(); }; }
/* Regler logarithmisch: 25 % … 1600 % */
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="ipZr"){ ipZoomAuf(25*Math.pow(2,+e.target.value/100)/100); const t=document.getElementById("ipZoomP"); if(t) t.textContent=Math.round(PN.z/ipPapierZ()*100)+" %"; } });

/* ---- Befehlssuche oben rechts (Strg+K) ---- */
function ipBefehlListe(){ const p=pnVon(PN.id); if(!p) return []; const B=IP.BF||ipBefehle(p,pnDarf(p)&&ipAn()), L=[], add=it=>{ if(it&&!it.sep&&!it.aus&&it.act&&!L.some(x=>x.t===it.t&&x.act===it.act&&x.v===it.v)) L.push(it); };
  B.Datei.forEach(add); IP_REG.slice(1).forEach(r=>(B[r]||[]).forEach(([,I])=>I.forEach(add)));
  pnAlle().filter(x=>x.ortId===p.ortId&&pwKatVon(pnKat(x))===pwKatVon(pnKat(p))).forEach(x=>add({act:"pnAuf",t:`Plan: ${x.titel||"Plan"}`,i:"plan",id:x.id}));
  (p.raeume||[]).forEach(r=>add({act:"ipRaumZeig",t:`Raum: ${r.name||"Raum"}`,i:"pnRaum",id:r.id})); return L; }
function ipTreffer(){ const box=document.getElementById("ipTreffer"); if(!box) return; const q=String(IP.such||"").trim().toLowerCase(); if(!q){ box.innerHTML=""; box.hidden=true; return; }
  const L=ipBefehlListe().filter(it=>String(it.t).toLowerCase().includes(q)).slice(0,9);
  box.hidden=!L.length; box.innerHTML=L.map(it=>`<button type="button" ${vpAttr(it)}><span class="vpa-di">${icon(it.i||"doc")}</span><span class="vpa-dt">${esc(it.t)}</span></button>`).join(""); }
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="ipSuche"){ IP.such=e.target.value; ipTreffer(); } });
document.addEventListener("keydown",e=>{ if(e.target&&e.target.id==="ipSuche"){ if(e.key==="Enter"){ const f=document.querySelector("#ipTreffer button"); if(f){ e.preventDefault(); IP.such=""; f.click(); } } if(e.key==="Escape"){ IP.such=""; e.target.value=""; ipTreffer(); e.target.blur(); e.stopPropagation(); } } },true);
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("#ipTreffer button"); if(t){ IP.such=""; setTimeout(()=>{ const i=document.getElementById("ipSuche"); if(i) i.value=""; ipTreffer(); },0); } },true);
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="ipRaumZeig"]'); if(!b||nav.v!=="plan") return; e.stopPropagation(); PN.raumSel=b.dataset.id; PN.sel=null; IP.panel=true; render(); },true);

/* ---- Ausgeblendetes Menüband klappt nach einem Befehl oder einem Klick daneben wieder zu ---- */
document.addEventListener("pointerdown",e=>{ if(nav.v!=="plan"||!ipAn()||VP.band!=="aus"||!IP.bandAuf) return; if(e.target.closest&&(e.target.closest(".vpw-schwebe")||e.target.closest(".vpw-reg")||e.target.closest("#menu")||e.target.closest("#dlg"))) return; IP.bandAuf=false; render(); },true);
document.addEventListener("click",e=>{ if(nav.v!=="plan"||!ipAn()||VP.band!=="aus"||!IP.bandAuf) return; const b=e.target.closest&&e.target.closest(".vpw-schwebe [data-act]"); if(!b||b.dataset.act==="ipBandModus"||b.dataset.dd!=null) return; setTimeout(()=>{ IP.bandAuf=false; render(); },0); },true);

/* ---- Rechtsklick: Menü zur Stelle. Beim Zeichnen beendet Rechtsklick die Wand/Leitung (wie in CAD) ---- */
document.addEventListener("contextmenu",e=>{ if(nav.v!=="plan"||!ipAn()) return; const wrap=e.target.closest&&e.target.closest("#pnWrap"); if(!wrap) return; e.preventDefault(); if(PN.mass||PN.trenn) return; /* Stift lange gedrückt beim Messen: kein Menü */
  const p=pnVon(PN.id); if(!p) return; const darf=pnDarf(p), pt=pnPunkt(e), x0=e.clientX, y0=e.clientY;
  if((PN.werk==="wand"||PN.werk==="leitung")&&PN.pts&&PN.pts.length){ if(PN.pts.length>1) ipFertig(); else { PN.pts=null; pnSvg(); render(); } return; }
  if(PN.werk==="raum"&&PN.pts&&PN.pts.length>2){ pnRaumNeu(PN.pts); return; }
  if(PN.werk!=="hand"){ PN.werk="hand"; PN.pts=null; pnSvg(); render(); return; }
  const t=e.target.closest("[data-e]"), x=t&&DB.planeintraege.get(t.dataset.e), r=!x&&pnRaumVon(p,pt), L=[];
  const wahl=()=>{ if(x){ PN.sel=x.id; PN.raumSel=null; } else if(r){ PN.raumSel=r.id; PN.sel=null; } IP.panel=true; pnSvg(); render(); };
  if(x){ const ok=darf&&pnDarfE(x);
    L.push({t:"Eigenschaften",ic:"vpPanel",kurz:"F4",fn:wahl});
    if(x.typ==="wand"){ const N=ipWandNah(p,pt,1e9); L.push({t:"Wandansicht öffnen",ic:"ipWandAns",fn:()=>{ IP.wa={wid:x.id,seg:N&&N.w.id===x.id?N.i:0,seite:N&&N.w.id===x.id?N.seite:1}; IP.waSym=IP.waSym||"steckdose"; PN.sel=null; render(); }});
      if(ok){ L.push("-",...IP_DICKE.map(([v,tt])=>({t:`Dicke ${tt} cm`,ic:"pnWand",an:Math.abs(ipDickeVon(x)-v)<.001,fn:()=>{ x.d=v; saveRec("planeintraege",x); ipSymNeu(p,x.id); pnSvg(); render(); }})),"-",...["tuer","durch","fenster"].map(k=>({t:`${IP_OEFF[k].t} hier einsetzen`,ic:k==="tuer"?"ipTuer":k==="durch"?"ipDurch":"ipFenster",fn:()=>{ const w0=PN.werk; PN.werk=k; ipTipp(p,pt,e); PN.werk=w0; }}))); } }
    else if(x.typ==="oeff"&&ok){ L.push("-",...Object.entries(IP_OEFF).map(([k,o])=>({t:o.t,ic:k==="tuer"?"ipTuer":k==="durch"?"ipDurch":"ipFenster",an:x.art===k,fn:()=>{ x.art=k; if(!o.b.some(q=>Math.abs(q-x.b)<.001)) x.b=o.b0; x.h=o.h; if(k==="fenster") x.br=x.br??o.br; saveRec("planeintraege",x); pnSvg(); render(); }})));
      if(x.art==="tuer") L.push({t:"Anschlag tauschen",ic:"ipTuer",fn:()=>{ x.links=!x.links; saveRec("planeintraege",x); pnSvg(); }},{t:"Aufschlag tauschen",ic:"ipTuer",fn:()=>{ x.aussen=!x.aussen; x.fest=true; saveRec("planeintraege",x); pnSvg(); }},"-",{t:`Schalter an die Tür (${pnStdH("schalter")} cm)`,svg:pnSymSvg("schalter",PN_GW.licht[1],20),fn:()=>{ ipTuerSchalter(p,x,"schalter"); render(); }},{t:`Kombi an die Tür (${pnStdH("kombi")} cm)`,svg:pnSymSvg("kombi",PN_GW.licht[1],20),fn:()=>{ ipTuerSchalter(p,x,"kombi"); render(); }}); }
    else if(x.typ==="sym"&&ok){ L.push({t:"Stromkreis wählen …",ic:"ipVert",fn:()=>ipSkDlg(x.id)});
      if(x.wid&&DB.planeintraege.get(x.wid)) L.push({t:"In der Wandansicht",ic:"ipWandAns",fn:()=>{ IP.wa={wid:x.wid,seg:x.seg||0,seite:x.seite||1}; PN.sel=x.id; render(); }});
      L.push("-",...PN_HOEHEN.map(([h,tt])=>({t:h==null?"ohne Höhe":`Höhe ${tt}`,ic:"vpcRaster",an:(x.h??null)===h,fn:()=>{ x.h=h; saveRec("planeintraege",x); pnSvg(); render(); }}))); }
    if(ok) L.push("-",{t:"Löschen",ic:"vpwLoeschen",kurz:"Entf",fn:()=>{ x.deleted=true; saveRec("planeintraege",x); if(x.typ==="wand") live("planeintraege").filter(o=>o.typ==="oeff"&&o.wid===x.id).forEach(o=>{ o.deleted=true; saveRec("planeintraege",o); }); PN.sel=null; pnSvg(); render(); }}); }
  else if(r){ L.push({t:`Raum „${r.name||"Raum"}“`,ic:"pnRaum",fn:wahl});
    if(darf) L.push({t:"Symbol hier einsetzen …",ic:"pnSym",fn:()=>ipSymMenue(x0,y0)},"-",{t:"Raum löschen",ic:"vpwLoeschen",fn:()=>{ p.raeume=(p.raeume||[]).filter(q=>q.id!==r.id); PN.raumSel=null; saveRec("plaene",p); pnSvg(); render(); }}); }
  else if(darf){ L.push({t:"Symbol hier einsetzen …",ic:"pnSym",fn:()=>ipSymMenue(x0,y0)},{t:"Raum hier erkennen",ic:"pnRaum",fn:()=>{ PN.werk="raum"; pnTipp(pt,e); setTimeout(()=>{ if(PN.werk==="raum"&&!(PN.pts&&PN.pts.length)){ PN.werk="hand"; render(); } },50); }},{t:"Wand zeichnen",ic:"pnWand",kurz:"W",fn:()=>{ PN.werk="wand"; render(); }},"-",{t:"Alle Räume erkennen",ic:"ipAlleR",fn:ipAlleRaeume}); }
  L.push("-",{t:"Ganzer Plan",ic:"pnFit",kurz:"0",fn:()=>{ pnEinpassen(); pnTransform(); }},{t:"Originalgröße",ic:"vpwOrig",kurz:"1",fn:()=>ipZoomAuf(1)});
  if(IP_H.zurueck.length||IP_H.vor.length) L.push("-",{t:"Rückgängig",ic:"undo",kurz:"Strg+Z",fn:ipRueckgaengig},{t:"Wiederholen",ic:"vpwRedo",kurz:"Strg+Y",fn:ipWiederholen});
  while(L[0]==="-") L.shift(); kontextMenu(x0,y0,L); },true);

/* ---- Tasten: Programm-Kürzel (vor den Zeichen-Tasten) ---- */
addEventListener("keydown",e=>{ if(nav.v!=="plan"||!ipAn()) return; const strg=e.ctrlKey||e.metaKey, k=e.key;
  if(strg&&(k==="k"||k==="K")){ e.preventDefault(); const i=document.getElementById("ipSuche"); if(i){ i.focus(); i.select(); } return; }
  if(e.target.closest?.("input,textarea")) return; if(!($("#dlg").hidden&&$("#menu").hidden)) return;
  if(strg&&(k==="p"||k==="P")){ e.preventDefault(); e.stopImmediatePropagation(); ipDrucken(); return; }
  if(strg&&(k==="y"||k==="Y"||((k==="z"||k==="Z")&&e.shiftKey))){ e.preventDefault(); e.stopImmediatePropagation(); ipWiederholen(); return; }
  if(strg&&(k==="z"||k==="Z")){ e.preventDefault(); e.stopImmediatePropagation(); ipRueckgaengig(); return; }
  if(strg&&k==="F1"){ e.preventDefault(); ipBandSetz(VP.band==="aus"?(VP.bandVor||"voll"):"aus"); return; }
  if(k==="F1"){ e.preventDefault(); ipHilfe(); return; }
  if(k==="F11"){ e.preventDefault(); const el=document.documentElement; if(document.fullscreenElement) document.exitFullscreen?.(); else el.requestFullscreen?.(); return; }
  if(strg||e.altKey) return; const p=pnVon(PN.id); if(!p) return;
  const zeichnet=(PN.werk==="wand"||PN.werk==="leitung")&&PN.pts&&PN.pts.length; if(zeichnet) return; /* Zahlen sind dann Längen */
  if(k==="+"||k==="="){ e.preventDefault(); pnZoomUm(1.25); return; } if(k==="-"){ e.preventDefault(); pnZoomUm(.8); return; }
  if(k==="1"){ e.preventDefault(); ipZoomAuf(1); return; }
  if(!pnDarf(p)) return; const W={v:"hand",w:"wand",d:"tuer",f:"fenster",r:"raum",l:"leitung",s:"stift",t:"text"}[k.toLowerCase()];
  if(W&&!e.shiftKey){ e.preventDefault(); PN.werk=W; PN.pts=null; IP.wa=null; pnSvg(); render(); } },true);
