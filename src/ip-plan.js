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
  const gwIc={strom:"pnSym",licht:"vpwHell",daten:"vpLeitung",bus:"vpAkt",sonst:"plan",infra:"plan"};
  return {
    Start:[["Werkzeuge",[w("hand","Auswählen","vpwAuswahl",{tip:"Symbol, Leitung oder Raum anklicken – rechts stehen die Eigenschaften"}),...(darf?[w("stift","Skizze","pnStift"),w("text","Text","pnText")]:[])]],
      ["Darstellung",[x("pnAns","Fachplan","plan",{v:"fach",an:pnAnsicht(p)==="fach",gross:1,tip:"Alle Einträge mit Kennzeichen"}),x("pnAns","Baustelle","pnHand",{v:"bau",an:pnAnsicht(p)==="bau",gross:1,tip:"Raumnamen groß, Änderungen von der Baustelle markiert"})]],
      ["Änderungen",[x("ipAend","Von der Baustelle","warn",{gross:1,badge:off?String(off):"",tip:off?`${off} Änderungen noch nicht übernommen`:"Keine offenen Änderungen"})]]],
    Einfügen:darf?[["Symbole",gk.map(g=>x("ipSymGw",({strom:"Steckdosen",licht:"Licht",daten:"Daten",bus:"KNX",infra:"Außen",sonst:"Sonstiges"})[g]||PN_GW[g][0],gwIc[g]||"pnSym",{v:g,gross:1,dd:1,dot:PN_GW[g][1],an:PN.werk==="sym"&&pnSymDef(PN.sym)[2]===g}))],
      ["Zeichnen",[w("leitung","Leitung","pnLeitung",{tip:"Punkte nacheinander setzen, Fertig unten beendet"}),w("wand","Wand","pnWand"),w("text","Text","pnText")]],
      ["Raum",[w("raum","Raum","pnRaum",{tip:"In den Raum klicken – er wird erkannt"})]]]:[],
    Plan:[["Maßstab",[...(darf?[x("pnMassStart","Maßstab festlegen","pnMass",{gross:1,tip:"Zwei Punkte einer bemaßten Strecke anklicken"})]:[])]],
      ["Räume",[...(darf?[w("raum","Raum erkennen","pnRaum"),x("pnTrenn","Trennlinie","pnLeitung",{gross:1,an:!!PN.trenn,tip:"Breite Öffnung abtrennen, damit Räume nicht ineinanderlaufen"})]:[])]],
      ["Pläne",[...(darf?[x("ipNeu","Neuer Plan","add",{gross:1,tip:"Weiteres Geschoss oder Raumplan für diesen Kunden"})]:[]),x("pnMenue","Plan","doc",{gross:1,tip:"Bezeichnung, Seite des PDF, Originaldatei"})]],
      ["Verteiler",[x("ipVerteiler","Verteilerplan","ipVert",{gross:1,tip:"Verteilerplan dieses Gebäudes öffnen"})]]],
    Ansicht:[["Zoom",[x("pnFit","Ganzer Plan","pnFit",{gross:1,k:"0"})]],
      ["Einblenden",[x("ipPanel","Eigenschaften","vpPanel",{gross:1,an:IP.panel,k:"F4"}),x("ipZeigen","Einträge","pnHand",{gross:1,an:PN.zeigen!==false,tip:"Aus: nur der Plan, z. B. zum Vergleichen"})]]]}; }

/* ---- Werkzeugleiste links ---- */
function ipPalette(p,darf){ if(!darf) return "";
  const b=(v,t,i)=>`<button type="button" class="vpp-b${PN.werk===v?" an":""}" data-act="pnWerk" data-v="${v}" title="${t}" aria-pressed="${PN.werk===v}">${icon(i)}</button>`;
  const sd=pnSymDef(PN.sym);
  return `<div class="vpp ip-pal" role="toolbar" aria-label="Werkzeuge">${b("hand","Auswählen","vpwAuswahl")}<span class="vpp-tr"></span>
    <button type="button" class="vpp-b${PN.werk==="sym"?" an":""}" data-act="ipSymMenue" title="Symbol: ${esc(sd[1])} – klicken zum Wählen">${pnSymSvg(sd[0],PN_GW[sd[2]][1],24)}</button>
    ${b("leitung","Leitung","pnLeitung")}${b("wand","Wand","pnWand")}${b("raum","Raum","pnRaum")}<span class="vpp-tr"></span>${b("stift","Skizze","pnStift")}${b("text","Text","pnText")}
    <span class="vpp-tr"></span><button type="button" class="vpp-b" data-act="pnUndo" title="Rückgängig">${icon("undo")}</button></div>`; }
function ipSymMenue(x,y,gw){ const p=pnVon(PN.id); if(!p) return; const S=pnSymFuer(p).filter(s=>!gw||s[2]===gw), L=[]; let g0=null;
  S.forEach(s=>{ if(g0&&g0!==s[2]) L.push("-"); g0=s[2]; L.push({t:s[1]+(s[3]?` · ${s[3]} cm`:""),svg:pnSymSvg(s[0],PN_GW[s[2]][1],20),an:PN.werk==="sym"&&PN.sym===s[0],fn:()=>{ PN.werk="sym"; PN.sym=s[0]; PN.h=s[3]; PN.sel=null; render(); }}); });
  kontextMenu(x,y,L); }

/* ---- Eigenschaften rechts ---- */
function ipPanel(p,darf){ const dis=darf?"":"disabled";
  const e=PN.sel&&DB.planeintraege.get(PN.sel); if(e&&!e.deleted) return ipPanelE(p,e,darf);
  const r=PN.raumSel&&(p.raeume||[]).find(x=>x.id===PN.raumSel); if(r) return ipPanelR(p,r,darf);
  if(IP.aend) return ipPanelAend(p);
  const E=pnEintraege(p.id), syms=E.filter(x=>x.typ==="sym"), K=ipKreise(p), mitSk=syms.filter(x=>x.sk).length, off=pnOffen(p.id);
  const proK={}; syms.forEach(x=>{ if(x.sk) proK[x.sk]=(proK[x.sk]||0)+1; });
  const mst=p.mass?(p.mass.auto?`Maßstab ${p.mass.auto}${p.dateiId?" aus dem Plan":""}`:"Maßstab gemessen"):"noch nicht festgelegt";
  const status=off.length?`<button type="button" class="vpi-status warn" data-act="ipAend">${icon("warn")}<span><b>${off.length} Änderung${off.length===1?"":"en"} von der Baustelle</b><small>Ansehen und übernehmen</small></span>${icon("chev")}</button>`
    :syms.length&&mitSk<syms.length?`<div class="vpi-status">${icon("info")}<span><b>${syms.length-mitSk} von ${syms.length} Symbolen ohne Stromkreis</b><small>Symbol anklicken und rechts den Stromkreis wählen</small></span></div>`:"";
  return vpPKopf("plan",esc(p.titel||"Plan"),[pnKat(p)==="infra"?"Infrastrukturplan":"Installationsplan",ecOrt(p.ortId).titel].filter(Boolean).join(" · "))+`<div class="vpa-pi">${status}
    ${vpSek("ip-mass","Maßstab",`<p class="vpi-klein">${p.mass?"Längen und Flächen werden aus dem Maßstab berechnet.":"Ohne Maßstab kennt die App keine Längen und Flächen – eine bemaßte Wand reicht."}</p>${darf?`<button type="button" class="vpw-akt" data-act="pnMassStart">${icon("pnMass")}<span>${p.mass?"Neu festlegen":"Maßstab festlegen"}</span></button>`:""}`,{info:mst,zu:!!p.mass})}
    ${vpSek("ip-raeume","Räume",(p.raeume||[]).length?`<div class="vs-pf">${p.raeume.map(r=>{ const n=syms.filter(x=>pnIn([x.x,x.y],r.poly)).length, qm=pnQm(p,r.poly);
        return `<button type="button" data-act="ipRaumW" data-id="${esc(r.id)}"><span class="vp-bn">${n}</span><span><b>${esc(r.name||"Raum")}</b><small>${[qm&&`ca. ${qm.toLocaleString("de-DE",{maximumFractionDigits:1})} m²`,`${n} Symbol${n===1?"":"e"}`].filter(Boolean).join(" · ")}</small></span>${icon("chev")}</button>`; }).join("")}</div>`
      :`<p class="vpi-klein">Noch keine Räume. Plan → Raum erkennen, dann in den Raum klicken.</p>`,{info:String((p.raeume||[]).length)})}
    ${vpSek("ip-kreise","Stromkreise im Plan",!K.length?`<p class="vpi-klein">Beim Kunden gibt es noch keinen Verteiler mit Stromkreisen. Sobald einer angelegt ist, lassen sich die Symbole zuordnen.</p>`
      :Object.keys(proK).length?`<div class="vs-pf">${K.filter(k=>proK[k.id]).map(k=>`<button type="button" data-act="ipKreisZeig" data-id="${esc(k.id)}"><span class="vp-bn">${proK[k.id]}</span><span><b>${esc(k.kz)} ${esc(k.bez)}</b><small>${esc([k.schutz,k.vName].filter(Boolean).join(" · "))}</small></span>${icon("chev")}</button>`).join("")}</div>`
      :`<p class="vpi-klein">Noch kein Symbol einem Stromkreis zugeordnet.</p>`,{info:`${Object.keys(proK).length} von ${K.length}`})}
    ${vpSek("ip-plan","Plan",`<fieldset class="vp-fs" ${dis}>${tf("ipTitel","Bezeichnung",p.titel||"",{form:true})}</fieldset>${p.dateiId?`<button type="button" class="vpw-akt" data-act="dateiOeffnen" data-id="${esc(p.dateiId)}">${icon("doc")}<span>Originaldatei</span></button>`:""}${p.seiten>1&&darf?`<button type="button" class="vpw-akt" data-act="pnSeite">${icon("doc")}<span>Seite ${p.seite||1} von ${p.seiten}</span></button>`:""}`,{zu:true,info:`${syms.length} Symbole`})}</div>`; }

function ipPanelE(p,e,darf){ const dis=pnDarfE(e)&&darf?"":"disabled", r=e.x!=null?pnRaumVon(p,[e.x,e.y]):e.pts&&e.pts.length?pnRaumVon(p,e.pts[0]):null, k=ipKreis(p,e.sk);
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
function ipView(p){ const darf=pnDarf(p)&&ipAn(), K0=PW_KAT.find(x=>x[0]===pnKat(p))||[];
  if(!IP_INIT){ IP_INIT=true; IP.panel=!(typeof matchMedia==="function"&&matchMedia("(max-width:1100px)").matches); }
  if(!darf&&PN.werk!=="hand") PN.werk="hand";
  if(!["Start","Einfügen","Plan","Ansicht"].includes(IP.tab)) IP.tab="Start"; if(IP.tab==="Einfügen"&&!darf) IP.tab="Start";
  const BF=ipBefehle(p,darf), G=BF[IP.tab]||BF.Start;
  const kopf=`<header class="vpo-kopf vpw-kopf"><div class="vpo-li"><button type="button" class="vpo-q" data-act="pwZur" title="Zurück">${icon("back")}</button>
      ${darf?`<span class="vpw-tr"></span><button type="button" class="vpo-q" data-act="pnUndo" title="Rückgängig" data-kurz="Strg+Z">${icon("undo")}</button>`:""}</div>
    <div class="vpo-mi"><b>${esc(p.titel||"Plan")}</b><span> · ${esc(K0[1]==="Gebäudepläne"?"Installationsplan":K0[1]||"Plan")}${ecOrt(p.ortId).titel?` — ${esc(ecOrt(p.ortId).titel)}`:""}</span></div>
    <div class="vpo-re">${typeof vpAvatar==="function"?vpAvatar():""}</div></header>`;
  const reg=`<nav class="vpo-reg vpw-reg" role="tablist">${["Start",...(darf?["Einfügen"]:[]),"Plan","Ansicht"].map(r=>`<span class="vpo-rw"><button type="button" role="tab" class="${r===IP.tab?"an":""}" data-act="ipReg" data-v="${r}" aria-selected="${r===IP.tab}">${r}</button></span>`).join("")}<span class="vpo-rsp"></span></nav>`;
  const band=typeof VP!=="undefined"&&VP.band==="kompakt"?`<div class="vpo-band vpw-band kompakt" role="toolbar">${vpBandKompakt(G)}<span class="vpo-rsp"></span></div>`:`<div class="vpo-band vpw-band" role="toolbar">${vpBand(G)}<span class="vpo-rsp"></span></div>`;
  const P=pnAlle().filter(x=>x.ortId===p.ortId&&pnKat(x)===pnKat(p)).sort((a,b)=>(a.created||0)-(b.created||0)), i=P.findIndex(x=>x.id===p.id);
  const reiter=`<div class="vpa-reiter vpw-reiter"><button type="button" class="vpa-rp dreh" data-act="pnAuf" data-id="${esc((P[i-1]||{}).id||"")}" title="Vorheriger Plan" ${i>0?"":"disabled"}>${icon("chev")}</button>
    <nav class="vpa-tabs" id="vpTabs" aria-label="Pläne">${P.map((x,j)=>`<button type="button" data-act="pnAuf" data-id="${esc(x.id)}" ${x.id===p.id?'aria-current="true"':""}><b>${j+1}</b>${esc(x.titel||"Plan")}${x.eltern?`<small>Raumplan</small>`:""}</button>`).join("")}${darf?`<button type="button" class="vpw-plus" data-act="ipNeu" title="Neuer Plan">${icon("add")}</button>`:""}</nav>
    <button type="button" class="vpa-rp" data-act="pnAuf" data-id="${esc((P[i+1]||{}).id||"")}" title="Nächster Plan" ${i<P.length-1?"":"disabled"}>${icon("chev")}</button></div>`;
  const hw=PN.trenn?(PN.trenn.length?"Zweiten Punkt auf der anderen Seite der Öffnung anklicken":"Breite Öffnung abtrennen: ersten Punkt an einer Wandkante anklicken")
    :PN.mass?(PN.mass.length<2?"Maßstab: ersten Punkt einer bemaßten Strecke anklicken":"Zweiten Punkt anklicken")
    :{hand:"Symbol, Leitung oder Raum anklicken · Mausrad zoomt, Ziehen verschiebt",sym:`${pnSymDef(PN.sym)[1]} – an die Stelle im Plan klicken`,leitung:"Leitung – Punkte nacheinander setzen, dann „Fertig“",wand:"Wand – Ecken nacheinander setzen, dann „Fertig“",raum:"Raum – hineinklicken, er wird erkannt. Klappt es nicht, Ecken nacheinander setzen",stift:"Skizze – frei zeichnen",text:"Text – an die Stelle klicken"}[PN.werk]||"";
  const zeichnen=PN.pts&&PN.pts.length&&["leitung","wand","raum"].includes(PN.werk);
  const status=`<div class="vpa-status vpw-status"><span class="vpa-sf0">${esc(p.mass?(p.mass.auto?`M ${p.mass.auto}`:"Maßstab gemessen"):"ohne Maßstab")}</span><span class="vpa-sh">${esc(hw)}</span>
    ${zeichnen?`<button type="button" class="vpw-sb" data-act="pnPtsWeg">Verwerfen</button><button type="button" class="vpw-sb an" data-act="pnPtsOk">Fertig</button>`:""}
    <span class="vpa-zr"><button type="button" class="vpa-zb" data-act="pnZoom" data-v="0.8" title="Verkleinern">−</button><button type="button" class="vpa-zb" data-act="pnFit" title="Ganzer Plan">${icon("pnFit")}</button><button type="button" class="vpa-zb" data-act="pnZoom" data-v="1.25" title="Vergrößern">+</button></span></div>`;
  const pane=IP.panel?`<aside class="vp-panel vpw-panel" id="vpPanel">${ipPanel(p,darf).replace(/data-act="vpPanelTog"/g,'data-act="ipPanel"')}</aside>`:"";
  const pz=IP.panel?"":`<button type="button" class="vpw-pz" data-act="ipPanel" title="Eigenschaften einblenden" data-kurz="F4">${icon("vpPanel")}</button>`;
  const mitte=`<div class="vp-mitte">${ipPalette(p,darf)}${pz}<div class="pn-buehne ip-buehne${pnAnsicht(p)==="bau"?" bau":""}" id="pnWrap"><div class="pn-laden">${PN.fehler?esc(PN.fehler):"Plan wird geladen …"}</div></div></div>`;
  if(typeof document!=="undefined") document.body.dataset.vpGeraet=VP.geraet;
  return pwHuelle(kopf+reg+band,`<div class="vp-rumpf">${mitte}${pane}</div>${reiter}${status}`,"pw-vplan vpa vpo vpw ip"); }
let IP_INIT=false;

/* ---- Klicks ---- */
document.addEventListener("click",e=>{ if(nav.v!=="plan"&&!e.target.closest?.("#dlg")) return; const b=e.target.closest&&e.target.closest('[data-act^="ip"]'); if(!b) return; const a=b.dataset.act; if(!/^ip[A-Z]/.test(a)) return;
  e.stopPropagation(); e.preventDefault(); const p=pnVon(PN.id), id=b.dataset.id, v=b.dataset.v; if(!p) return; const r=b.getBoundingClientRect();
  if(a==="ipReg"){ IP.tab=v; render(); return; }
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
  const x=id&&DB.planeintraege.get(id); if(!x||!pnDarfE(x)||!ipAn()) return;
  if(a==="ipSk"){ if(v){ const k=ipKreis(p,v); x.sk=v; x.vId=k?k.vId:""; } else { delete x.sk; delete x.vId; } saveRec("planeintraege",x); closeOverlays(); pnSvg(); render(); toast(v?`${ipKTxt(ipKreis(p,v))} zugeordnet`:"Zuordnung gelöst"); return; }
  if(a==="ipESym"){ x.sym=v; saveRec("planeintraege",x); pnSvg(); render(); return; }
  if(a==="ipEGw"){ x.gw=v; saveRec("planeintraege",x); pnSvg(); render(); return; } },true);
document.addEventListener("change",e=>{ if(nav.v!=="plan"||!ipAn()) return; const el=e.target, p=pnVon(PN.id); if(!el||!p||!el.id) return; const w=String(el.value||"").trim();
  if(el.id==="f_ipTitel"&&pnDarf(p)&&w&&w!==p.titel){ p.titel=w; saveRec("plaene",p); render(); return; }
  if(el.id==="f_ipEText"){ const x=DB.planeintraege.get(PN.sel||""); if(x&&pnDarfE(x)&&w!==x.text){ x.text=w.slice(0,200); saveRec("planeintraege",x); pnSvg(); } return; }
  if((el.id==="f_ipRName"||el.id==="f_ipRNotiz")&&pnDarf(p)){ const r=(p.raeume||[]).find(x=>x.id===PN.raumSel); if(!r) return; if(el.id==="f_ipRName"){ if(w) r.name=w; } else r.notiz=w; saveRec("plaene",p); pnSvg(); render(); } });
addEventListener("keydown",e=>{ if(nav.v!=="plan"||!ipAn()||e.target.closest?.("input,textarea")) return; const frei=$("#dlg").hidden&&$("#menu").hidden; if(!frei) return;
  if(e.key==="F4"){ e.preventDefault(); IP.panel=!IP.panel; render(); return; }
  /* Esc verlässt den Plan nicht (wie beim Verteilerplan) – bricht nur ab: Punkte, Werkzeug, Auswahl */
  if(e.key==="Escape"){ e.preventDefault(); e.stopImmediatePropagation(); if(PN.mass||PN.trenn){ PN.mass=null; PN.trenn=null; } else if(PN.pts){ PN.pts=null; } else if(PN.werk!=="hand"){ PN.werk="hand"; } else if(IP.aend){ IP.aend=false; } else { PN.sel=null; PN.raumSel=null; } pnSvg(); render(); return; }
  if((e.key==="Delete"||e.key==="Backspace")&&PN.sel){ const x=DB.planeintraege.get(PN.sel); if(x&&pnDarfE(x)){ e.preventDefault(); x.deleted=true; saveRec("planeintraege",x); PN.sel=null; render(); toast("Eintrag gelöscht"); } return; }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){ e.preventDefault(); document.querySelector('[data-act="pnUndo"]')?.click(); return; }
  if(e.key==="0"){ pnEinpassen(); pnTransform(); } },true);
