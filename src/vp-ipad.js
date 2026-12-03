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
  weiter:'<path d="M9 5l7 7-7 7"/>',
  chev:'<path d="M7 10l5 5 5-5"/>',
  mehr:'<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>',
  blaetter:'<rect x="4" y="3.5" width="12" height="15" rx="1.5"/><path d="M8 21h10.5a1.5 1.5 0 0 0 1.5-1.5V7"/>',
  druck:'<path d="M7 9V4h10v5"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
  panel:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M14.5 4.5v15"/>'};
const vpiIc=k=>`<svg class="vpi-sv" viewBox="0 0 24 24" aria-hidden="true">${VPI_IC[k]||""}</svg>`;
const VPI_FORM=[["linie","Linie"],["pfeil","Pfeil"],["rechteck","Rechteck"]];
const vpiIstForm=w=>VPI_FORM.some(f=>f[0]===w);
VP.iForm="linie"; VP.iPop=null;
const vpiAnm=()=>vpDarfRecht()&&VP.ans!=="tabelle";
function vpiWerkzeuge(){ if(!vpiAnm()) return "";
  const k=(w,ic,l,an)=>`<button type="button" class="vpi-b" data-act="vpiWerk" data-v="${w}" aria-pressed="${an}" aria-label="${l}" title="${l}">${vpiIc(ic)}</button>`;
  const fw=vpiIstForm(VP.werk)?VP.werk:VP.iForm;
  return `<div class="vpi-werkz" role="toolbar" aria-label="Anmerken">${k("hand","auswahl","Auswählen – Anmerkungen antippen und verschieben",VP.werk==="hand")}${k("stift","stift","Stift",VP.werk==="stift")}${k("marker","marker","Textmarker",VP.werk==="marker")}${k("radierer","radierer","Radierer",VP.werk==="radierer")}${k("text","text","Text",VP.werk==="text")}${k("form",fw,"Formen – Linie, Pfeil, Rechteck",vpiIstForm(VP.werk))}</div>`; }
function vpiOpt(){ if(!vpiAnm()) return "";
  const w=VP.werk, tr='<i class="vpi-tr"></i>', hint=t=>`<span class="vpi-hint">${t}</span>`;
  const gr=()=>VPN_DICKE.map(([n,t],i)=>`<button type="button" class="vpi-b vpi-gr" data-act="vpnSetDicke" data-v="${n}" aria-pressed="${VP.stil.dicke===n}" aria-label="Strich ${t}" title="${t}"><span style="--d:${[6,11,17][i]}px"></span></button>`).join("");
  const fa=(L,akt)=>L.map(([f,t,c])=>`<button type="button" class="vpi-f" data-act="vpnSetFarbe" data-v="${f}" aria-pressed="${akt===f}" aria-label="${t}" title="${t}" style="--c:${c}"></button>`).join("");
  const alle=()=>fa(VPN_FARBE,VP.stil.farbe);
  let h="";
  if(w==="stift") h=gr()+tr+alle();
  else if(w==="marker"){ const akt=VP.stil.farbe==="rot"||VP.stil.farbe==="schwarz"?"gelb":VP.stil.farbe; h=fa(VPN_FARBE.filter(x=>["gelb","gruen","blau"].includes(x[0])),akt)+tr+hint("Festhalten macht den Strich gerade"); }
  else if(w==="text") h=alle()+tr+hint("Antippen und schreiben");
  else if(vpiIstForm(w)) h=VPI_FORM.map(([f,t])=>`<button type="button" class="vpi-b" data-act="vpiForm" data-v="${f}" aria-pressed="${w===f}" aria-label="${t}" title="${t}">${vpiIc(f)}</button>`).join("")+tr+gr()+tr+alle();
  else if(w==="radierer") h=hint("Über Anmerkungen wischen – sie werden gelöscht");
  else if(VP.nsel&&VP.nsel.size) h=gr()+tr+alle();
  else h=hint("Anmerkung antippen zum Verschieben · mit zwei Fingern zoomen");
  return `<div class="vpi-opt">${h}</div>`; }
function vpiBlaetter(S,b){ return `<div class="vpi-pop vpi-bl-pop" role="dialog" aria-label="Blätter"><div class="vpi-pt">Blätter <small>${S.length}</small></div><div class="vpi-bl-l">${S.map((x,i)=>`<button type="button" data-act="vpBlatt" data-v="${i}" ${i===b?'aria-current="true"':""}><b>${i+1}</b><span>${esc(x.titel||"Blatt")}${x.unter&&x.art!=="deck"?`<small>${esc(x.unter)}</small>`:""}</span></button>`).join("")}</div></div>`; }
function vpiMehr(){ const seg=(L,act,akt)=>`<div class="vpi-seg">${L.map(([v,t])=>`<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${akt===v}">${t}</button>`).join("")}</div>`;
  return `<div class="vpi-pop vpi-mehr-pop" role="dialog" aria-label="Ansicht und Drucken">
    <div class="vpi-pt">Druckbild</div>${seg([["f","Farbig"],["s","Schwarz-Weiß"]],"vpFarbe",VP.farbe?"f":"s")}
    <div class="vpi-pt">Ansicht</div>${seg(VP_ANS_OPT.map(([v,t])=>[v,t]),"vptAns",VP.ans)}
    <div class="vpi-zeilen"><button type="button" data-act="vpPanelTog">${vpiIc("panel")}<span>Eigenschaften ${VP.panel?"ausblenden":"einblenden"}</span></button><button type="button" data-act="vpDrucken">${vpiIc("druck")}<span>Drucken oder als PDF</span></button></div>
    <p class="vpi-info">Ansehen und anmerken. Den Plan selbst ändert man am PC.</p></div>`; }
function vpiHuelle({M,S,b,name,inhalt}){ const tabelle=VP.ans==="tabelle", B=S[b]||{};
  const bar=`<header class="vpi-bar"><div class="vpi-li"><button type="button" class="vpi-b vpi-rund" data-act="pwZur" aria-label="${PW_PROG?"Zur Übersicht":"Zurück"}" title="${PW_PROG?"Zur Übersicht":"Zurück"}">${vpiIc("zurueck")}</button><div class="vpi-tt"><b>${esc(name)}</b><small>${esc(M.D.kunde||"Verteilerplan")}</small></div></div>
    ${vpiWerkzeuge()}
    <div class="vpi-re"><button type="button" class="vpi-b vpi-rund" data-act="vpiPop" data-v="mehr" aria-expanded="${VP.iPop==="mehr"}" aria-label="Ansicht, Druckbild und Drucken" title="Ansicht, Druckbild und Drucken">${vpiIc("mehr")}</button><button type="button" class="vpi-ok" data-act="pwZur">Fertig</button></div></header>`;
  const undo=vpiAnm()?`<div class="vpi-undo"><button type="button" class="vpi-b" data-act="vpUndo" aria-label="Rückgängig" title="Rückgängig" ${VP_H.zurueck.length?"":"disabled"}>${vpiIc("undo")}</button><button type="button" class="vpi-b" data-act="vpRedo" aria-label="Wiederholen" title="Wiederholen" ${VP_H.vor.length?"":"disabled"}>${vpiIc("redo")}</button></div>`:"";
  const unten=tabelle?"":`<button type="button" class="vpi-chip vpi-zoom" id="vpZp" data-act="vpFit" title="Ganzes Blatt zeigen">100 %</button>
    <div class="vpi-seiten"><button type="button" class="vpi-b" data-act="vpBlatt" data-v="${Math.max(0,b-1)}" aria-label="Vorheriges Blatt" ${b?"":"disabled"}>${vpiIc("zurueck")}</button><button type="button" class="vpi-chip vpi-blk" data-act="vpiPop" data-v="blaetter" aria-expanded="${VP.iPop==="blaetter"}" title="Alle Blätter"><b>${b+1}</b><span>${esc(B.titel||"Blatt")}</span><small>von ${S.length}</small>${vpiIc("chev")}</button><button type="button" class="vpi-b" data-act="vpBlatt" data-v="${Math.min(S.length-1,b+1)}" aria-label="Nächstes Blatt" ${b<S.length-1?"":"disabled"}>${vpiIc("weiter")}</button></div>`;
  const pop=VP.iPop==="blaetter"&&!tabelle?vpiBlaetter(S,b):VP.iPop==="mehr"?vpiMehr():"";
  return pwHuelle(bar,`<div class="vpi-flaeche">${inhalt}${tabelle?"":undo+vpiOpt()}${unten}${pop}</div>${typeof vpkFenster==="function"?vpkFenster():""}`,"pw-vplan vpa vpo vpw vpi"+(VP.ans!=="plan"?" vpt-an":"")); }
/* Klicks der iPad-Leiste */
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-act]"); if(!t||typeof nav==="undefined"||nav.v!=="vplan"||VP.geraet!=="tablet") return; const a=t.dataset.act, v=t.dataset.v;
  if(VP.iPop&&["vpBlatt","vpDrucken","vpPanelTog","pwZur"].includes(a)) VP.iPop=null; /* danach normal weiter */
  if(!/^vpi[A-Z]/.test(a)) return; e.preventDefault(); e.stopPropagation();
  if(a==="vpiPop"){ VP.iPop=VP.iPop===v?null:v; render(); if(VP.iPop==="blaetter") requestAnimationFrame(()=>{ const c=document.querySelector('.vpi-bl-l [aria-current]'); if(c) c.scrollIntoView({block:"center"}); }); return; }
  if(a==="vpiWerk"||a==="vpiForm"){ const w=a==="vpiForm"?v:v==="form"?VP.iForm:v; if(vpiIstForm(w)) VP.iForm=w; if(typeof vpnEdWeg==="function") vpnEdWeg(true); VP.werk=w; if(w!=="hand"&&VP.nsel) VP.nsel.clear(); VP.iPop=null; render(); return; } },true);
/* Tippen daneben schließt Blätter- und Mehr-Fenster, ohne den Strich zu stören */
document.addEventListener("pointerdown",e=>{ if(!VP.iPop||!e.target.closest||e.target.closest('.vpi-pop,[data-act="vpiPop"]')) return; VP.iPop=null; document.querySelectorAll(".vpi-pop").forEach(x=>x.remove()); document.querySelectorAll('[data-act="vpiPop"]').forEach(x=>x.setAttribute("aria-expanded","false")); },true);
addEventListener("keydown",e=>{ if(e.key==="Escape"&&VP.iPop){ e.stopImmediatePropagation(); VP.iPop=null; render(); } },true);
