/* ===== Pläne: Start und eigene Oberfläche (Max 29.11.2026) =====
   „Pläne“ zeigt drei Bereiche: Verteilerpläne, Gebäudepläne, Infrastrukturpläne. Ein Bereich öffnet eine eigene Vollbild-Oberfläche
   (eigener Kopf mit Zurück, Umschalter, Suche, Neuer Plan; links Kunden, rechts die Pläne). Ein Plan öffnet darin seine Bearbeitungsfläche:
   Gebäude- und Infrastrukturpläne den Planeditor (plaene.js), Verteilerpläne die Plansatz-Fläche (verteilerplan.js).
   nav: {v:"plaene"} Start · {v:"pw",k:"vt"|"geb"|"infra",kunde} Bereich · {v:"plan",id,zur} · {v:"vplan",g,id,b,zur} */
Object.assign(IC,{
  pwInfra:"M14 6l-3.75 5 2.85 3.8-1.6 1.2C9.81 13.75 7 10 7 10l-6 8h22L14 6z",
  pwVt:"M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1 3v4h14V5H5zm0 6v4h14v-4H5zm0 6v2h14v-2H5zm2-11h2v2H7zm4 0h2v2h-2zm-4 6h2v2H7zm4 0h2v2h-2z"});
const PW_KAT_ALLE=[
  ["vt","Verteilerpläne","pwVt","Stromlaufpläne mit Abgangstabelle und Klemmenplänen – entstehen automatisch aus jedem Verteiler der App"],
  ["geb","Gebäudepläne","plan","Grundrisse, Raumansichten und Lagepläne: Räume, Steckdosen, Leitungen, Erdkabel und Außenanlagen – samt Änderungen von der Baustelle"],
  ["infra","Infrastrukturpläne","pwInfra","Lagepläne und Außenanlagen: Hausanschluss, Erdkabel, Leerrohre, Schächte, Glasfaser, Außenleuchten"],
  ["knx","KNX-Planung","knx","Topologie mit Linien, Kopplern und Netzteilen, physikalische Adressen, Etiketten – und Programmieren zu zweit"]];   /* 1.54.0: ersetzt den Reiter „KNX“ der Seitenleiste */
/* 1.74.0 (Max 02.12.2026): Infrastrukturpläne sind kein eigener Bereich mehr – Lagepläne sind eine Planart der Gebäudepläne.
   Intern bleibt kat:"infra" (eigene Symbole, Maßstab 1:200, Erdkabel-Linien); angezeigt und aufgelistet wird alles unter „Gebäudepläne“. */
const PW_KAT=PW_KAT_ALLE.filter(x=>x[0]!=="infra");
const pwKatVon=k=>k==="infra"?"geb":k;
/* Handy (Max 02.12.2026): die Bereiche laufen in der normalen App-Oberfläche wie die KNX-Planung – Kopf mit Zurück, Suche, Liste, Dock */
/* Max 03.12.2026: auch auf dem iPad laufen die Pläne-Übersichten im normalen App-Rahmen (Leiste oben, Suche, Zeilen, „+“) wie überall sonst –
   die eigene Vollbild-Oberfläche mit Seitenleiste bleibt dem PC vorbehalten. Plan-Editoren bleiben überall Vollbild. */
const pwHandy=()=>!PW_PROG&&(typeof DESK!=="undefined"?!DESK.matches:typeof WIDE!=="undefined"&&!WIDE.matches);
const pwVoll=()=>nav&&((nav.v==="pw"&&!pwHandy())||nav.v==="plan"||nav.v==="vplan"||nav.v==="licht"||(PW_PROG_K==="knx"&&nav.v==="kx")||(typeof haVoll==="function"&&haVoll()));
/* ---- Pläne-Programm (Max 29.11.2026): Am PC öffnet ein Klick auf Verteiler-, Gebäude- oder Infrastrukturpläne ein eigenes Fenster.
   Darin liegt die Übersicht; jeder Plan öffnet im selben Fenster. Ist das Fenster schon offen, wird es nur nach vorn geholt und umgeschaltet.
   Adresse: …#programm=plaene&ziel=<JSON von nav> · Abgleich über BroadcastChannel „irrgang-plaene“ */
/* Erkennung über den Fensternamen – die Adresse kann beim Anmelden verloren gehen (Max 29.11.2026) */
/* Jeder Bereich ist ein eigenes Programm mit eigenem Fenster: irrgang-plaene-vt | -geb | -infra (Max 29.11.2026) */
const PW_VF=/^vf-/.test(window.name||"");
const PW_PROG_K=(()=>{ const m=/^irrgang-plaene-(vt|geb|infra|knx|licht|ha)$/.exec(window.name||"")||/[#&]programm=plaene-(vt|geb|infra|knx|licht|ha)/.exec(location.hash||""); return m?(m[1]==="infra"?"geb":m[1]):""; })();
const PW_PROG=!!PW_PROG_K;
if(PW_PROG){ if(!PW_VF) window.name="irrgang-plaene-"+PW_PROG_K; window.PW_PROG_AKTIV=true; }
const pwZielKat=z=>z&&z.v==="ha"?"ha":z&&z.v==="licht"?"licht":z&&(z.v==="kx"||z.v==="knx")?"knx":z&&z.v==="pw"?pwKatVon(z.k||"vt"):z&&z.v==="vplan"?"vt":z&&z.v==="plan"&&typeof pnVon==="function"&&pnVon(z.id)?"geb":"vt";
const PW_BC=typeof BroadcastChannel==="function"?new BroadcastChannel("irrgang-plaene"):null;
/* Tafel-Ansicht (Rahmen „vf-…“): nie ein eigenes Fenster – das ginge über die Bühne. Das Programm läuft dann im selben Rahmen
   (Rahmen lädt sich mit #programm=… neu), „Zur App“ lädt ihn wieder als App. So sieht man an der Tafel das echte Programm. */
const pwVfLaden=hash=>location.replace(location.pathname+"?vf=pc&p="+Date.now()+(hash||""));
const pwProgrammGewuenscht=()=>{ let an=true; try{ an=localStorage.getItem("irrgang_plaene_fenster")!=="0"; }catch(e){} return an&&matchMedia("(min-width:1100px) and (pointer:fine)").matches; };
function pwProgrammAuf(ziel){ const kat=pwZielKat(ziel), url=location.pathname+location.search+`#programm=plaene-${kat}&ziel=`+encodeURIComponent(JSON.stringify(ziel));
  if(PW_VF){ pwVfLaden(`#programm=plaene-${kat}&ziel=`+encodeURIComponent(JSON.stringify(ziel))); return true; }
  let w=null; try{ w=window.open("","irrgang-plaene-"+kat,`popup=yes,width=${Math.min(screen.availWidth||1600,1680)},height=${Math.min(screen.availHeight||1000,1050)},left=40,top=30`); }catch(e){}
  if(!w){ toast("Das Pläne-Fenster wurde vom Browser blockiert – bitte Pop-ups für die App erlauben"); return false; }
  try{ localStorage.setItem("irrgang_plaene_ziel_"+kat,JSON.stringify({ziel,at:Date.now()})); }catch(e){}
  let laeuft=false; try{ laeuft=w.PW_PROG_AKTIV===true; }catch(e){ laeuft=false; }
  if(laeuft){ PW_BC&&PW_BC.postMessage({ziel,kat}); try{ w.VP_ZIEL_SETZEN&&w.VP_ZIEL_SETZEN(ziel); }catch(e){} } else w.location.href=url;
  try{ w.focus(); }catch(e){} return true; }
/* Aus dem Programm etwas in der App öffnen (z. B. die Legende) */
function pwInApp(ziel){ if(PW_VF){ try{ sessionStorage.setItem("irrgang_vf_ziel",JSON.stringify(ziel)); }catch(e){} pwVfLaden(); return; } PW_BC&&PW_BC.postMessage({app:ziel}); try{ window.opener&&window.opener.focus(); }catch(e){} toast("In der App geöffnet"); }
if(PW_BC) PW_BC.onmessage=e=>{ const d=e.data||{};
  if(PW_PROG&&d.ziel&&(d.kat||pwZielKat(d.ziel))===PW_PROG_K){ VP_ZIEL_SETZEN(d.ziel); }
  if(!PW_PROG&&d.app&&typeof go==="function"){ go(d.app); } };
window.VP_ZIEL_SETZEN=VP_ZIEL_SETZEN;
/* Ziel beim Start: aus der Adresse oder dem gespeicherten Ziel, sonst Verteilerpläne */
let PW_START=null;
function pwZielFallback(){ if(PW_START) return PW_START; let z=PW_PROG_K==="ha"?{v:"ha"}:PW_PROG_K==="licht"?{v:"licht"}:{v:"pw",k:PW_PROG_K||"vt"};
  try{ const m=/[#&]ziel=([^&]+)/.exec(location.hash||""); if(m) z=JSON.parse(decodeURIComponent(m[1]));
    else { const g=JSON.parse(localStorage.getItem("irrgang_plaene_ziel_"+PW_PROG_K)||"null"); if(g&&g.ziel&&Date.now()-g.at<120000) z=g.ziel; } }catch(e){}
  if(z.v==="pw") z.k=PW_PROG_K; PW_START=PW_PROG_K==="ha"?{v:"ha"}:PW_PROG_K==="licht"?{v:"licht"}:{v:"pw",k:PW_PROG_K}; return z; }
function VP_ZIEL_SETZEN(z){ if(!z||!z.v) return; if(typeof VP!=="undefined"){ VP.sel=null; VP.selP=null; VP.werk="hand"; } go(z); }
/* Start im Programmfenster: nach der Anmeldung das Ziel öffnen; andere Bereiche der App gibt es hier nicht */
function pwProgStart(n){ if(!PW_PROG) return; if(typeof nav==="undefined"||nav.v==="login"||!DB.gebaeude){ if((n||0)<80) setTimeout(()=>pwProgStart((n||0)+1),300); return; }
  const z=pwZielFallback(); try{ localStorage.removeItem("irrgang_plaene_ziel_"+PW_PROG_K); }catch(e){}
  try{ history.replaceState(null,"",location.pathname+location.search+"#programm=plaene-"+PW_PROG_K); }catch(e){}
  VP_ZIEL_SETZEN(z); }
if(PW_PROG){ setTimeout(()=>pwProgStart(),200); document.documentElement.classList.add("pw-programm"); }
/* Tafel-Ansicht: aus dem Programm zurück in die App – gewünschtes Ziel öffnen, sobald die App steht */
if(PW_VF&&!PW_PROG){ const vfZiel=n=>{ let z=null; try{ z=JSON.parse(sessionStorage.getItem("irrgang_vf_ziel")||"null"); }catch(e){} if(!z) return;
  if(typeof nav==="undefined"||nav.v==="login"||typeof DB==="undefined"||!DB.gebaeude){ if((n||0)<40) setTimeout(()=>vfZiel((n||0)+1),300); return; }
  try{ sessionStorage.removeItem("irrgang_vf_ziel"); }catch(e){} go(z); }; setTimeout(vfZiel,600); }
let PW_Q="";
const pwVtAlle=()=>typeof vtListenEintraege==="function"?vtListenEintraege():[];
const pwPlaeneK=k=>pnAlle().filter(p=>pwKatVon(pnKat(p))===k&&(p.art!=="raum"||!p.eltern));
const pwZahl=k=>k==="vt"?pwVtAlle().length:k==="knx"?(typeof kxProjekte==="function"?kxProjekte().length:0):pwPlaeneK(k).length;

/* ---- Start: drei Bereiche ---- */
function plaeneStartView(){
  return `<div class="pw-start">${PW_KAT.map(([k,t,i,b])=>{ const n=pwZahl(k);
    return `<button type="button" class="pw-kachel" data-act="pwAuf" data-v="${k}"><span class="pw-ki">${icon(i)}</span><span class="pw-kt"><b>${t}</b><small>${esc(b)}</small></span><span class="pw-kn"><b>${n}</b><small>${k==="knx"?(n===1?"Projekt":"Projekte"):n===1?"Plan":"Pläne"}</small></span>${icon("chev")}</button>`; }).join("")}${typeof lichtKachel==="function"?lichtKachel():""}${typeof haKachel==="function"?haKachel():""}</div>
    <p class="meta pw-fuss">Jeder Bereich öffnet eine eigene Arbeitsfläche. Verteilerpläne brauchen nichts Neues – sie entstehen aus der Legende des Verteilers und werden dort ergänzt (Leitung, Länge, Klemmen).</p>`; }

/* ---- Rahmen der eigenen Oberfläche ---- */
function pwKopf(o){ return `<header class="pw-kopf"><button type="button" class="icon-btn" data-act="pwZur" aria-label="Zurück" title="Zurück">${icon("back")}</button>
  <div class="pw-tt"><b>${esc(o.titel||"")}</b>${o.sub?`<small>${esc(o.sub)}</small>`:""}</div>${o.mitte||""}<span class="pw-sp"></span>${o.rechts||""}</header>`; }
const pwHuelle=(kopf,leib,cls="")=>`<div class="pw ${cls}">${kopf}<div class="pw-leib">${leib}</div></div>`;

/* ---- Bereich: Liste mit Kunden links ---- */
function pwKunden(k){ const Z=new Map();
  if(k==="vt") pwVtAlle().forEach(e=>{ if(e.kundeId) Z.set(e.kundeId,(Z.get(e.kundeId)||0)+1); });
  else pwPlaeneK(k).forEach(p=>{ const id=pnKundeId(p); if(id) Z.set(id,(Z.get(id)||0)+1); });
  return [...Z.entries()].map(([id,n])=>({id,n,name:(kundeOf(id)||{}).name||"Kunde"})).sort((a,b)=>a.name.localeCompare(b.name,"de")); }
function pwListe(){ const k=nav.k||"geb"; return k==="vt"?vpListe({kunde:nav.kunde,q:PW_Q}):plaeneView({kat:k,kunde:nav.kunde,q:PW_Q}); }
let PW_Q_K="";
function pwHandyView(){ const k=PW_KAT.some(x=>x[0]===nav.k)?nav.k:"geb"; if(PW_Q_K!==k){ PW_Q_K=k; PW_Q=""; }   /* Suche gehört zum Bereich */
  const sb=searchBar(k==="vt"?"Verteiler, Kunde, Ort":"Plan, Kunde, Ort",null).replace(/<input id="q"([^>]*?)value="[^"]*"/,(x,m)=>`<input id="pwQ"${m}value="${esc(PW_Q)}"`);
  return `<div class="narrow pw-handy">${sb}<div id="pwRes">${pwListe()}</div></div>`; }
function pwView(){ if(PW_PROG) return pwProgView(); if(pwHandy()) return pwHandyView(); const k=PW_KAT.some(x=>x[0]===nav.k)?nav.k:"geb", K=PW_KAT.find(x=>x[0]===k), KD=pwKunden(k), alle=pwZahl(k);
  if(nav.kunde&&!KD.some(x=>x.id===nav.kunde)) nav.kunde="";
  const tabs=`<div class="pw-tabs" role="tablist">${PW_KAT.map(([kk,t,i])=>`<button type="button" role="tab" data-act="pwAuf" data-v="${kk}" aria-selected="${kk===k}">${icon(i)}<span>${t}</span></button>`).join("")}${PW_PROG?"":(typeof lichtIco==="function"?`<button type="button" role="tab" data-act="lichtAuf" aria-selected="false">${lichtIco("bulb")}<span>Lichtplanung</span></button>`:"")+(typeof haKachel==="function"?`<button type="button" role="tab" data-act="haStart" aria-selected="false">${icon("haHk")}<span>Hydraulischer Abgleich</span></button>`:"")}</div>`;   /* G9: alle Werkzeuge in der Reiterzeile */
  const neu=k==="vt"?`<button type="button" class="btn-filled sm pw-neu" data-act="vpiNeu">${icon("pdf")}<span>HagerCAD-PDF übernehmen</span></button>`:`<button type="button" class="btn-filled sm pw-neu" data-act="pnNeu">${icon("add")}<span>Neuer Plan</span></button>`;
  const seite=`<aside class="pw-kd"><label class="pw-such">${icon("search")}<input id="pwQ" type="search" placeholder="Suchen …" value="${esc(PW_Q)}" autocomplete="off"></label>
    <div class="pw-kdl"><button type="button" class="pw-kdi" data-act="pwKunde" data-id="" ${!nav.kunde?'aria-current="true"':""}><span>Alle Kunden</span><small>${alle}</small></button>
    ${KD.map(x=>`<button type="button" class="pw-kdi" data-act="pwKunde" data-id="${esc(x.id)}" ${nav.kunde===x.id?'aria-current="true"':""}><span>${esc(x.name)}</span><small>${x.n}</small></button>`).join("")}</div></aside>`;
  return pwHuelle(pwKopf({titel:K[1],sub:"Werkzeuge",mitte:tabs,rechts:neu}),`${seite}<section class="pw-haupt"><p class="meta pw-info">${esc(K[3])}</p><div id="pwRes">${pwListe()}</div></section>`,"pw-bereich"); }
/* Übersicht im Pläne-Programm: Kopfzeile mit Titel in der Mitte und Suche, links Neu/Bereiche/Kunden, rechts die Pläne, unten Statusleiste */
function pwProgView(){ if(PW_PROG_K==="knx"&&typeof kxoView==="function") return kxoView(); if(PW_PROG_K==="vt"&&typeof vpoView==="function") return vpoView(); if(PW_PROG_K==="geb"&&typeof ipoView==="function") return ipoView(); const k=PW_PROG_K, K=PW_KAT.find(x=>x[0]===k), KD=pwKunden(k), alle=pwZahl(k); nav.k=k;
  if(nav.kunde&&!KD.some(x=>x.id===nav.kunde)) nav.kunde="";
  document.title=`${K[1]} · Elektro Irrgang`;
  const ini=String((typeof ME!=="undefined"&&ME.name)||"").split(/\s+/).map(w=>w[0]||"").join("").slice(0,2).toUpperCase()||"IR";
  const kn=nav.kunde?(kundeOf(nav.kunde)||{}).name||"":"", n=nav.kunde?(KD.find(x=>x.id===nav.kunde)||{}).n||0:alle;
  const kopf=`<header class="vpo-kopf"><div class="vpo-li"><button type="button" class="vpo-q" data-act="pwFensterZu" title="${esc(K[1])} beenden">${icon("close")}</button><span class="vpo-app">${icon(K[2])}</span><span class="vpo-gesp">Elektro Irrgang</span></div>
    <div class="vpo-mi"><b>${esc(K[1])}</b>${kn?`<span> — ${esc(kn)}</span>`:""}</div>
    <div class="vpo-re"><label class="vpo-such">${icon("vpSuche")}<input id="pwQ" type="search" placeholder="${k==="vt"?"Verteiler und Kunden suchen":"Pläne und Kunden suchen"}" value="${esc(PW_Q)}" autocomplete="off"></label>${vpAvatar()}</div></header>`;
  const knopf=(act,v,t,i)=>`<button type="button" class="pwr-i" data-act="${act}" ${v!=null?`data-v="${esc(v)}"`:""}>${icon(i)}<span>${esc(t)}</span></button>`;
  const neu=k==="vt"?knopf("vpiNeu",null,"HagerCAD-PDF übernehmen","pdf"):k==="geb"?knopf("pwNeu","geb","Neuer Gebäudeplan","add"):knopf("pwNeu","infra","Neuer Infrastrukturplan","add");
  const leiste=`<aside class="pwr"><div class="pwr-t">Neu</div>${neu}
    <div class="pwr-t">Kunden</div><button type="button" class="pwr-i${!nav.kunde?" an":""}" data-act="pwKunde" data-id=""><span>Alle Kunden</span><small>${alle}</small></button>${KD.map(x=>`<button type="button" class="pwr-i${nav.kunde===x.id?" an":""}" data-act="pwKunde" data-id="${esc(x.id)}"><span>${esc(x.name)}</span><small>${x.n}</small></button>`).join("")}</aside>`;
  const was=k==="vt"?["Verteiler","Verteiler"]:["Plan","Pläne"];
  const status=`<div class="vpa-status"><span class="vpa-sf0">${n} ${n===1?was[0]:was[1]}</span><span class="vpa-sf">${kn?esc(kn):"Alle Kunden"}</span>${PW_Q?`<span class="vpa-sf">Suche: ${esc(PW_Q)}</span>`:""}</div>`;
  return pwHuelle(kopf,`<div class="pwr-rumpf">${leiste}<section class="pw-haupt pwr-haupt"><h1 class="pwr-h">${esc(kn||K[1])}</h1><div id="pwRes">${pwListe()}</div></section></div>${status}`,"pw-bereich vpo pw-prog"); }
/* Planeditor (Gebäude, Infrastruktur) in der eigenen Oberfläche */
function pwPlanView(p){ if(typeof ipView==="function"&&ipAn()) return ipView(p); const k=pnKat(p), K=PW_KAT_ALLE.find(x=>x[0]===k);
  return pwHuelle(pwKopf({titel:p.titel||"Plan",sub:[K[1],ecOrt(p.ortId).titel].filter(Boolean).join(" · ")}),`<div class="pw-planleib">${planView(p)}</div>`,"pw-editor"); }

document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="pw"]'); if(!b) return; const a=b.dataset.act; if(!/^pw[A-Z]/.test(a)) return;
  e.stopPropagation(); e.preventDefault();
  switch(a){
    case "pwAuf": { const z={v:"pw",k:pwKatVon(b.dataset.v)}; if(PW_PROG){ if(b.dataset.v!==PW_PROG_K) return; go(z); return; } if(nav.v==="plaene"&&pwProgrammGewuenscht()&&pwProgrammAuf(z)) return; go(z.k==="knx"?{v:"knx"}:z); return; }
    case "pwNeu": nav.k=b.dataset.v; render(); pnNeuDlg({kat:b.dataset.v}); return;
    case "pwFensterZu": window.close(); return;
    case "pwInApp": try{ localStorage.setItem("irrgang_plaene_fenster","0"); }catch(x){} toast("Pläne öffnen künftig in der App"); return;
    case "pwProgramm": try{ localStorage.setItem("irrgang_plaene_fenster","1"); }catch(x){} pwProgrammAuf({v:"pw",k:nav.k||"vt"}); return;
    case "pwKunde": nav.kunde=b.dataset.id||""; render(); return;
    case "pwZur": pwSchliessen(); return;
  } },true);
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="pwQ"){ PW_Q=e.target.value; const r=document.getElementById("pwRes"); if(r) r.innerHTML=pwListe(); } });
/* Im Pläne-Programm führt Zurück/Esc aus einem Plan zur Übersicht; in der Übersicht schließt es das Fenster */
function pwSchliessen(){ if(nav.v==="ha"&&typeof haZur==="function"){ haZur(); return; } if(nav.v==="licht"&&!PW_PROG){ go({v:"plaene"}); return; }   /* G9: Esc in der Lichtplanung führt zu den Werkzeugen */ if(PW_PROG){ if(PW_PROG_K==="licht"){ window.close(); return; } if(nav.v==="kx"){ if(nav.raum){ nav.raum=null; render(); return; } go({v:"pw",k:"knx"}); return; } if(nav.v==="pw"&&nav.k==="vt"&&nav.s&&nav.s!=="start"){ nav.s="start"; render(); return; } if(nav.v==="pw"){ window.close(); return; } go(nav.zur&&nav.zur.v==="pw"?nav.zur:{v:"pw",k:nav.v==="vplan"?"vt":(typeof pnVon==="function"&&pnVon(nav.id)?pwKatVon(pnKat(pnVon(nav.id))):"geb")}); return; } zurueck(); }
addEventListener("keydown",e=>{ if(e.key==="Escape"&&nav.v!=="vplan"&&PW_PROG_K!=="licht"&&!(nav.v==="plan"&&typeof ipAn==="function"&&ipAn())&&!(typeof VP!=="undefined"&&VP.menu)&&pwVoll()&&$("#dlg").hidden&&$("#menu").hidden&&!document.activeElement?.matches?.("input,textarea")) pwSchliessen(); });
