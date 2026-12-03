/* ===== Verteilerplan auf dem iPad – Aufbau 1:1 wie der Zeichnen-Editor der Notizen (Max 03.12.2026) =====
   Oben: Zurück + Name links, Werkzeuge mittig, Mehr + Fertig rechts. Darunter schwebend die Optionen des aktiven Werkzeugs,
   links schwebend Rückgängig/Wiederholen, unten mittig das Blatt (‹ Blatt ›, antippen = alle Blätter), links unten der Zoom.
   Nur Ansehen und Anmerken – den Plan selbst ändert man am PC. Zeichnen, Radieren, Zoomen laufen über die vorhandenen Werkzeuge. */
const VPI_IC={
  auswahl:'<path d="M6.5 3.8l11.6 7.3-5.2 1.3 3.1 5.6-2.3 1.3-3.1-5.6-4.1 3.5z"/>',
  stift:'<path d="M4 20l1.2-4.4L16.4 4.4a2.1 2.1 0 0 1 3 3L8.2 18.8z"/><path d="M14.5 6.3l3.2 3.2"/>',
  marker:'<path d="M7 13.5l7.5-9 4.5 4.5-9 7.5z"/><path d="M7 13.5l-2 2 3.5 3.5 2-2"/><path d="M4 21h9"/>',
  radierer:'<path d="M8.5 19.5h11"/><path d="M5.2 15.3l9.5-9.5a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L12 18.5H8.4z"/><path d="M9.8 10.7l5 5"/>',
  text:'<path d="M5 7V5h14v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
  linie:'<path d="M5 19L19 5"/>',
  pfeil:'<path d="M5 19L19 5"/><path d="M10 5h9v9"/>',
  rechteck:'<rect x="4" y="6" width="16" height="12" rx="1"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  zurueck:'<path d="M15 5l-7 7 7 7"/>',
  zu:'<path d="M6 6l12 12M18 6L6 18"/>',
  weiter:'<path d="M9 5l7 7-7 7"/>',
  chev:'<path d="M7 10l5 5 5-5"/>',
  mehr:'<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>',
  blaetter:'<rect x="4" y="3.5" width="12" height="15" rx="1.5"/><path d="M8 21h10.5a1.5 1.5 0 0 0 1.5-1.5V7"/>',
  druck:'<path d="M7 9V4h10v5"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
  panel:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M14.5 4.5v15"/>'};
const vpiIc=k=>`<svg class="vpad-sv" viewBox="0 0 24 24" aria-hidden="true">${VPI_IC[k]||""}</svg>`;
const VPI_FORM=[["linie","Linie"],["pfeil","Pfeil"],["rechteck","Rechteck"]];
const vpiIstForm=w=>VPI_FORM.some(f=>f[0]===w);
VP.iForm="linie"; VP.iPop=null;
const vpiAnm=()=>vpDarfRecht()&&VP.ans!=="tabelle";
function vpiWerkzeuge(){ if(!vpiAnm()) return "";
  const k=(w,ic,l,an)=>`<button type="button" class="vpad-b" data-act="vpiWerk" data-v="${w}" aria-pressed="${an}" aria-label="${l}" title="${l}">${vpiIc(ic)}</button>`;
  const fw=vpiIstForm(VP.werk)?VP.werk:VP.iForm;
  return `<div class="vpad-werkz" role="toolbar" aria-label="Anmerken">${k("hand","auswahl","Auswählen – Anmerkungen antippen und verschieben",VP.werk==="hand")}${k("stift","stift","Stift",VP.werk==="stift")}${k("marker","marker","Textmarker",VP.werk==="marker")}${k("radierer","radierer","Radierer",VP.werk==="radierer")}${k("text","text","Text",VP.werk==="text")}${k("form",fw,"Formen – Linie, Pfeil, Rechteck",vpiIstForm(VP.werk))}</div>`; }
function vpiOpt(){ if(!vpiAnm()) return "";
  const w=VP.werk, tr='<i class="vpad-tr"></i>', hint=t=>`<span class="vpad-hint">${t}</span>`;
  const gr=()=>VPN_DICKE.map(([n,t],i)=>`<button type="button" class="vpad-b vpad-gr" data-act="vpnSetDicke" data-v="${n}" aria-pressed="${VP.stil.dicke===n}" aria-label="Strich ${t}" title="${t}"><span style="--d:${[6,11,17][i]}px"></span></button>`).join("");
  const fa=(L,akt)=>L.map(([f,t,c])=>`<button type="button" class="vpad-f" data-act="vpnSetFarbe" data-v="${f}" aria-pressed="${akt===f}" aria-label="${t}" title="${t}" style="--c:${c}"></button>`).join("");
  const alle=()=>fa(VPN_FARBE,VP.stil.farbe);
  let h="";
  if(w==="stift") h=gr()+tr+alle();
  else if(w==="marker"){ const akt=VP.stil.farbe==="rot"||VP.stil.farbe==="schwarz"?"gelb":VP.stil.farbe; h=fa(VPN_FARBE.filter(x=>["gelb","gruen","blau"].includes(x[0])),akt); }
  else if(w==="text") h=alle();
  else if(vpiIstForm(w)) h=VPI_FORM.map(([f,t])=>`<button type="button" class="vpad-b" data-act="vpiForm" data-v="${f}" aria-pressed="${w===f}" aria-label="${t}" title="${t}">${vpiIc(f)}</button>`).join("")+tr+gr()+tr+alle();
  else if(w==="radierer") h="";
  else if(VP.nsel&&VP.nsel.size) h=gr()+tr+alle();
  
  return h?`<div class="vpad-opt">${h}</div>`:""; }
function vpiBlaetter(S,b){ return `<div class="vpad-pop vpad-fen vpad-bl-pop" role="dialog" aria-label="Blätter"><div class="vpad-pt">Blätter <small>${S.length}</small></div><div class="vpad-bl-l">${S.map((x,i)=>`<button type="button" data-act="vpBlatt" data-v="${i}" ${i===b?'aria-current="true"':""}><b>${i+1}</b><span>${esc(x.titel||"Blatt")}${x.unter&&x.art!=="deck"?`<small>${esc(x.unter)}</small>`:""}</span></button>`).join("")}</div></div>`; }
function vpiMehr(){ const seg=(L,act,akt)=>`<div class="vpad-seg">${L.map(([v,t])=>`<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${akt===v}">${t}</button>`).join("")}</div>`;
  return `<div class="vpad-pop vpad-fen vpad-mehr-pop" role="dialog" aria-label="Ansicht und Drucken">
    <div class="vpad-pt">Druckbild</div>${seg([["f","Farbig"],["s","Schwarz-Weiß"]],"vpFarbe",VP.farbe?"f":"s")}
    <div class="vpad-pt">Ansicht</div>${seg(VP_ANS_OPT.map(([v,t])=>[v,t]),"vptAns",VP.ans)}
    <div class="vpad-zeilen"><button type="button" data-act="vpDrucken">${vpiIc("druck")}<span>Drucken oder als PDF</span></button></div>
    <div class="vpad-zeilen vpad-z2"><button type="button" data-act="vpiPlan">${vpiIc("blaetter")}<span>Planangaben – Plan-Nr., Index, Anlage …</span></button></div><p class="vpad-info">Anmerken und Abgänge einstellen. Neue Abgänge, Blätter und Umbauten am PC.</p></div>`; }
/* Eigenschaften auf dem iPad: schwebende Karte rechts, schlicht, aber zum Einstellen (Max 03.12.2026).
   Beschriftung, Absicherung, Leitung, Länge, Kabel, Phase und Hinweis lassen sich ändern; Klemmen, FI und Aktor nur lesen.
   Gespeichert wird über die vorhandenen Felder (f_vpWas …, vpLs…, vpKab…, vpPh, data-vs="hw") – freigegeben mit vpDarfAbg. */
function vpadPlanKarte(M){ const P=M.v.vplan||{}, D=M.D||{}, ed=typeof vpDarfAbg==="function"&&vpDarfAbg(), z=(t,v)=>v?`<div class="vpad-z"><span>${t}</span><b>${esc(String(v))}</b></div>`:"";
  return `<aside class="vpad-pop vpad-karte" aria-label="Planangaben"><div class="vpad-kk"><div class="vpad-kt"><b>Planangaben</b><small>Deckblatt und Schriftfeld</small></div><button type="button" class="vpad-b vpad-rund" data-act="vpiZu" aria-label="Schließen">${vpiIc("zu")}</button></div>
    <div class="vpad-zn"><fieldset class="vpad-fs" ${ed?"":"disabled"}><div class="vpad-ab">
      <div class="vp-2">${tf("vpNr","Plan-Nr.",P.nr||"",{form:true,ph:"z. B. IRR-2026-0148"})}${tf("vpIdx","Index",P.index||"",{form:true,ph:"0"})}</div>
      <div class="vp-2">${tf("vpAnl","Anlage (=)",P.anl||"",{form:true,ph:"="})}${tf("vpOrt","Ort (+)",P.ort||"",{form:true,ph:`+${M.v.name||"UV"}`})}</div>
      <div class="vp-2">${tf("vpAng","Angebot",P.angebot||"",{form:true})}${tf("vpBest","Bestätigt",P.best||"",{form:true})}</div></div></fieldset>
      <div class="vpad-ab"><div class="vpad-pt">Aus Kunde und Verteiler</div>${z("Auftraggeber",D.kunde)}${z("Anschrift",D.adr)}${z("Verteiler",M.v.name)}${z("Stand",D.datum)}${z("Erstellt",D.ers)}</div></div></aside>`; }
function vpadKarte(M){ const k=VP.sel&&M.kreise.find(x=>x.id===VP.sel); if(!k) return VP.iKarte==="plan"?vpadPlanKarte(M):"";
  const n=M.kreise.length, i=M.kreise.indexOf(k), ed=typeof vpDarfAbg==="function"&&vpDarfAbg(), dis=ed?"":"disabled";
  const z=(t,v)=>v?`<div class="vpad-z"><span>${t}</span><b>${esc(String(v))}</b></div>`:"", ab=(t,h)=>`<div class="vpad-ab"><div class="vpad-pt">${t}</div>${h}</div>`;
  const kl=k.intern?[`zur Steuerung ${k.intern.leiste||""}`.trim()]:(k.funk||[]).map((f,j)=>f.startsWith("L")?`${(k.kl&&k.kl[j])||"–"} (${f==="L"?k.ph:f})`:f);
  const segP=(L,akt)=>`<div class="vpad-seg">${L.map(([v,t])=>`<button type="button" data-act="vpPh" data-v="${v}" aria-pressed="${akt===v}" ${dis}>${t}</button>`).join("")}</div>`;
  const kopf=`<div class="vpad-kk"><div class="vpad-kt"><b>${esc(k.kz)} ${esc(k.bez||"")}</b><small>Abgang ${i+1} von ${n}</small></div>
      <button type="button" class="vpad-b" data-act="vpAbg" data-v="-1" aria-label="Vorheriger Abgang" ${i>0?"":"disabled"}>${vpiIc("zurueck")}</button><button type="button" class="vpad-b" data-act="vpAbg" data-v="1" aria-label="Nächster Abgang" ${i<n-1?"":"disabled"}>${vpiIc("weiter")}</button><button type="button" class="vpad-b vpad-rund" data-act="vpiZu" aria-label="Schließen">${vpiIc("zu")}</button></div>`;
  const inhalt=`<fieldset class="vpad-fs" ${dis}>
      ${ab("Beschriftung",`<div class="vp-2">${tf("vpWas","Was",k.was||"",{form:true,ph:"z. B. Steckdosen"})}${tf("vpWo","Wo",(k.vp&&k.vp.t2)||k.wo||"",{form:true,ph:"z. B. Küche"})}</div>`)}
      ${ab("Absicherung",vpAbsWahl(k))}
      ${k.intern?"":ab("Leitung",vpLeitungWahl(k)+`<div class="vp-2">${tf("vpM","Länge",k.m!=null?String(k.m).replace(".",","):"",{form:true,im:"decimal",sfx:"m",ph:"unbekannt"})}${tf("vpW","Kabel",(k.vp&&k.vp.w)||"",{form:true,ph:k.wAuto||""})}</div>`)}
      ${k.p3?"":ab("Phase",segP([["",`Auto ${k.phAuto||""}`.trim()],["L1","L1"],["L2","L2"],["L3","L3"]],(k.vp&&k.vp.ph)||""))}
      ${ab("Hinweis",`<div class="tf fl"><textarea data-vs="hw" placeholder="z. B. Außenuhr über dem Eingang">${esc((k.vp&&k.vp.hinweis)||"")}</textarea><label>Hinweis zum Abgang</label></div>`)}
    </fieldset>
    ${ab("Im Plan",`${z("FI davor",k.rcdKz)}${z(`Klemmen ${k.leiste||""}`.trim(),kl.join(" · "))}${z("KNX-Aktor",k.akt?`${k.akt.bmk} · Kanal ${k.akt.kanal}`:"")}${z("Spannungsfall",k.du?String(k.du).replace(".",",")+" %":"")}`)}`;
  return `<aside class="vpad-pop vpad-karte" aria-label="Abgang ${esc(k.kz)}">${kopf}<div class="vpad-zn">${inhalt}</div></aside>`; }
function vpiHuelle({M,S,b,name,inhalt}){ const tabelle=VP.ans==="tabelle", B=S[b]||{};
  const bar=`<header class="vpad-bar"><div class="vpad-li"><button type="button" class="vpad-b vpad-rund" data-act="pwZur" aria-label="${PW_PROG?"Zur Übersicht":"Zurück"}" title="${PW_PROG?"Zur Übersicht":"Zurück"}">${vpiIc("zurueck")}</button><div class="vpad-tt"><b>${esc(name)}</b><small>${esc(M.D.kunde||"Verteilerplan")}</small></div></div>
    ${vpiWerkzeuge()}
    <div class="vpad-re"><button type="button" class="vpad-b vpad-rund" data-act="vpiPop" data-v="mehr" aria-expanded="${VP.iPop==="mehr"}" aria-label="Ansicht, Druckbild und Drucken" title="Ansicht, Druckbild und Drucken">${vpiIc("mehr")}</button><button type="button" class="vpad-ok" data-act="pwZur">Fertig</button></div></header>`;
  const undo=vpiAnm()?`<div class="vpad-undo"><button type="button" class="vpad-b" data-act="vpUndo" aria-label="Rückgängig" title="Rückgängig" ${VP_H.zurueck.length?"":"disabled"}>${vpiIc("undo")}</button><button type="button" class="vpad-b" data-act="vpRedo" aria-label="Wiederholen" title="Wiederholen" ${VP_H.vor.length?"":"disabled"}>${vpiIc("redo")}</button></div>`:"";
  const unten=tabelle?"":`<button type="button" class="vpad-chip vpad-zoom" id="vpZp" data-act="vpFit" title="Ganzes Blatt zeigen">100 %</button>
    <div class="vpad-seiten"><button type="button" class="vpad-b" data-act="vpBlatt" data-v="${Math.max(0,b-1)}" aria-label="Vorheriges Blatt" ${b?"":"disabled"}>${vpiIc("zurueck")}</button><button type="button" class="vpad-chip vpad-blk" data-act="vpiPop" data-v="blaetter" aria-expanded="${VP.iPop==="blaetter"}" title="Alle Blätter"><b>${b+1}</b><span>${esc(B.titel||"Blatt")}</span><small>von ${S.length}</small>${vpiIc("chev")}</button><button type="button" class="vpad-b" data-act="vpBlatt" data-v="${Math.min(S.length-1,b+1)}" aria-label="Nächstes Blatt" ${b<S.length-1?"":"disabled"}>${vpiIc("weiter")}</button></div>`;
  const pop=VP.iPop==="blaetter"&&!tabelle?vpiBlaetter(S,b):VP.iPop==="mehr"?vpiMehr():"";
  return pwHuelle(bar,`<div class="vpad-flaeche">${inhalt}${tabelle?"":undo+vpiOpt()}${tabelle?"":vpadKarte(M)}${unten}${pop}</div>${typeof vpkFenster==="function"?vpkFenster():""}`,"pw-vplan vpa vpo vpw vpad"+(VP.ans!=="plan"?" vpt-an":"")); }
/* ---- Bedienung am iPad ----
   Max 03.12.2026: „nur einmal antippen, nicht doppelt – das hakt“. Knöpfe lösen deshalb schon beim Loslassen des Fingers aus
   (der Klick danach wird verschluckt), und Fenster/Werkzeuge wechseln ohne den ganzen Plan neu zu zeichnen. */
let VPAD_TAP=null, VPAD_TAP_T=0;
const vpadAn=()=>typeof nav!=="undefined"&&nav.v==="vplan"&&VP.geraet==="tablet";
document.addEventListener("pointerdown",e=>{ VPAD_TAP=null; if(e.pointerType==="mouse"||!vpadAn()) return; const b=e.target.closest&&e.target.closest(".vpad button[data-act]"); if(!b||b.disabled||b.closest("#vpB")) return; VPAD_TAP={b,x:e.clientX,y:e.clientY,id:e.pointerId}; },true);
document.addEventListener("pointerup",e=>{ const t=VPAD_TAP; VPAD_TAP=null; if(!t||t.id!==e.pointerId||Math.hypot(e.clientX-t.x,e.clientY-t.y)>12) return;
  const b=e.target.closest&&e.target.closest("button[data-act]"); if(b!==t.b||!b.isConnected||b.disabled) return; VPAD_TAP_T=Date.now(); e.preventDefault(); b.click(); },true);
/* auf window, damit es vor allen Klick-Handlern am Dokument greift (auch denen in der Einfangphase) */
addEventListener("click",e=>{ if(!e.isTrusted||!VPAD_TAP_T) return; if(Date.now()-VPAD_TAP_T<700){ e.preventDefault(); e.stopImmediatePropagation(); } VPAD_TAP_T=0; },true);
function vpadFenster(){ document.querySelectorAll(".vpad-fen").forEach(x=>x.remove()); const fl=document.querySelector(".vpad-flaeche");
  if(fl&&VP.iPop){ const S=VP.S||[], b=Math.max(0,Math.min(+nav.b||0,S.length-1)); fl.insertAdjacentHTML("beforeend",VP.iPop==="blaetter"?vpiBlaetter(S,b):vpiMehr()); }
  document.querySelectorAll('[data-act="vpiPop"]').forEach(x=>x.setAttribute("aria-expanded",String(x.dataset.v===VP.iPop)));
  if(VP.iPop==="blaetter"){ const c=document.querySelector('.vpad-bl-l [aria-current]'); if(c) c.scrollIntoView({block:"center"}); } }
function vpadWerkZeigen(){ const fw=vpiIstForm(VP.werk)?VP.werk:VP.iForm;
  document.querySelectorAll('.vpad-werkz [data-act="vpiWerk"]').forEach(x=>{ const v=x.dataset.v, an=v==="form"?vpiIstForm(VP.werk):VP.werk===v; x.setAttribute("aria-pressed",String(an)); if(v==="form") x.innerHTML=vpiIc(fw); });
  const alt=document.querySelector(".vpad-opt"), neu=vpiOpt(); if(alt) alt.remove(); const fl=document.querySelector(".vpad-flaeche"); if(neu&&fl) fl.insertAdjacentHTML("beforeend",neu);
  const st=document.getElementById("vpB"); if(st){ st.classList.toggle("zeichnen",VP.werk!=="hand"); st.classList.toggle("radiert",VP.werk==="radierer"); } }
/* Klicks der iPad-Leiste */
document.addEventListener("click",e=>{ if(!vpadAn()) return; const t=e.target.closest&&e.target.closest("[data-act]");
  /* Deckblatt oder Schriftfeld antippen (Auswählen): Planangaben */
  if(!t&&VP.werk==="hand"&&e.target.closest&&e.target.closest("#vpBlatt")&&!e.target.closest("[data-vpk],[data-vpp],[data-vpn],[data-vph]")&&!(VP.zog&&Date.now()-VP.zog<400)){
    const B=(VP.S||[])[+nav.b||0], p=typeof vpPunkt==="function"?vpPunkt(e):null;
    if(B&&(B.art==="deck"||(p&&p[1]>252&&p[1]<282&&p[0]>25&&p[0]<405))){ e.preventDefault(); e.stopPropagation(); VP.sel=null; VP.selP=null; VP.iKarte="plan"; render(); } return; }
  if(!t) return; const a=t.dataset.act, v=t.dataset.v;
  if(VP.iPop&&["vpBlatt","vpDrucken","vpPanelTog","pwZur"].includes(a)){ VP.iPop=null; document.querySelectorAll(".vpad-fen").forEach(x=>x.remove()); } /* danach normal weiter */
  if(!/^vpi[A-Z]/.test(a)) return; e.preventDefault(); e.stopPropagation();
  if(a==="vpiPop"){ VP.iPop=VP.iPop===v?null:v; vpadFenster(); return; }
  if(a==="vpiPlan"){ VP.iPop=null; VP.sel=null; VP.selP=null; VP.iKarte="plan"; render(); return; }
  if(a==="vpiZu"){ VP.sel=null; VP.iKarte=null; VP.panel=false; render(); return; }
  if(a==="vpiWerk"||a==="vpiForm"){ const w=a==="vpiForm"?v:v==="form"?VP.iForm:v; if(vpiIstForm(w)) VP.iForm=w; if(typeof vpnEdWeg==="function") vpnEdWeg(true); const mitSel=VP.nsel&&VP.nsel.size&&w!=="hand";
    VP.werk=w; if(w!=="hand"&&VP.nsel) VP.nsel.clear(); if(VP.iPop){ VP.iPop=null; vpadFenster(); } if(mitSel) render(); else vpadWerkZeigen(); return; } },true);
/* Tippen daneben schließt Blätter- und Mehr-Fenster, ohne den Strich zu stören */
document.addEventListener("pointerdown",e=>{ if(!VP.iPop||!e.target.closest||e.target.closest('.vpad-fen,[data-act="vpiPop"]')) return; VP.iPop=null; vpadFenster(); },true);
addEventListener("keydown",e=>{ if(e.key==="Escape"&&VP.iPop){ e.stopImmediatePropagation(); VP.iPop=null; vpadFenster(); } },true);
