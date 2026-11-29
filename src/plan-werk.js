/* ===== Pläne: Start und eigene Oberfläche (Max 29.11.2026) =====
   „Pläne“ zeigt drei Bereiche: Verteilerpläne, Gebäudepläne, Infrastrukturpläne. Ein Bereich öffnet eine eigene Vollbild-Oberfläche
   (eigener Kopf mit Zurück, Umschalter, Suche, Neuer Plan; links Kunden, rechts die Pläne). Ein Plan öffnet darin seine Bearbeitungsfläche:
   Gebäude- und Infrastrukturpläne den Planeditor (plaene.js), Verteilerpläne die Plansatz-Fläche (verteilerplan.js).
   nav: {v:"plaene"} Start · {v:"pw",k:"vt"|"geb"|"infra",kunde} Bereich · {v:"plan",id,zur} · {v:"vplan",g,id,b,zur} */
Object.assign(IC,{
  pwInfra:"M14 6l-3.75 5 2.85 3.8-1.6 1.2C9.81 13.75 7 10 7 10l-6 8h22L14 6z",
  pwVt:"M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1 3v4h14V5H5zm0 6v4h14v-4H5zm0 6v2h14v-2H5zm2-11h2v2H7zm4 0h2v2h-2zm-4 6h2v2H7zm4 0h2v2h-2z"});
const PW_KAT=[
  ["vt","Verteilerpläne","pwVt","Stromlaufpläne mit Abgangstabelle und Klemmenplänen – entstehen automatisch aus jedem Verteiler der App"],
  ["geb","Gebäudepläne","plan","Grundrisse und Raumansichten: Räume, Wände, Steckdosen, Leitungen und Änderungen von der Baustelle"],
  ["infra","Infrastrukturpläne","pwInfra","Lagepläne und Außenanlagen: Hausanschluss, Erdkabel, Leerrohre, Schächte, Glasfaser, Außenleuchten"]];
const pwVoll=()=>nav&&(nav.v==="pw"||nav.v==="plan"||nav.v==="vplan");
let PW_Q="";
const pwVtAlle=()=>typeof vtListenEintraege==="function"?vtListenEintraege():[];
const pwPlaeneK=k=>pnAlle().filter(p=>pnKat(p)===k&&(p.art!=="raum"||!p.eltern));
const pwZahl=k=>k==="vt"?pwVtAlle().length:pwPlaeneK(k).length;

/* ---- Start: drei Bereiche ---- */
function plaeneStartView(){
  return `<div class="pw-start">${PW_KAT.map(([k,t,i,b])=>{ const n=pwZahl(k);
    return `<button type="button" class="pw-kachel" data-act="pwAuf" data-v="${k}"><span class="pw-ki">${icon(i)}</span><span class="pw-kt"><b>${t}</b><small>${esc(b)}</small></span><span class="pw-kn"><b>${n}</b><small>${n===1?"Plan":"Pläne"}</small></span>${icon("chev")}</button>`; }).join("")}</div>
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
function pwView(){ const k=PW_KAT.some(x=>x[0]===nav.k)?nav.k:"geb", K=PW_KAT.find(x=>x[0]===k), KD=pwKunden(k), alle=pwZahl(k);
  if(nav.kunde&&!KD.some(x=>x.id===nav.kunde)) nav.kunde="";
  const tabs=`<div class="pw-tabs" role="tablist">${PW_KAT.map(([kk,t,i])=>`<button type="button" role="tab" data-act="pwAuf" data-v="${kk}" aria-selected="${kk===k}">${icon(i)}<span>${t}</span></button>`).join("")}</div>`;
  const neu=k==="vt"?`<button type="button" class="btn-filled sm pw-neu" data-act="vpiNeu">${icon("pdf")}<span>HagerCAD-PDF übernehmen</span></button>`:`<button type="button" class="btn-filled sm pw-neu" data-act="pnNeu">${icon("add")}<span>Neuer Plan</span></button>`;
  const seite=`<aside class="pw-kd"><label class="pw-such">${icon("search")}<input id="pwQ" type="search" placeholder="Suchen …" value="${esc(PW_Q)}" autocomplete="off"></label>
    <div class="pw-kdl"><button type="button" class="pw-kdi" data-act="pwKunde" data-id="" ${!nav.kunde?'aria-current="true"':""}><span>Alle Kunden</span><small>${alle}</small></button>
    ${KD.map(x=>`<button type="button" class="pw-kdi" data-act="pwKunde" data-id="${esc(x.id)}" ${nav.kunde===x.id?'aria-current="true"':""}><span>${esc(x.name)}</span><small>${x.n}</small></button>`).join("")}</div></aside>`;
  return pwHuelle(pwKopf({titel:K[1],sub:"Pläne",mitte:tabs,rechts:neu}),`${seite}<section class="pw-haupt"><p class="meta pw-info">${esc(K[3])}</p><div id="pwRes">${pwListe()}</div></section>`,"pw-bereich"); }
/* Planeditor (Gebäude, Infrastruktur) in der eigenen Oberfläche */
function pwPlanView(p){ const k=pnKat(p), K=PW_KAT.find(x=>x[0]===k);
  return pwHuelle(pwKopf({titel:p.titel||"Plan",sub:[K[1],ecOrt(p.ortId).titel].filter(Boolean).join(" · ")}),`<div class="pw-planleib">${planView(p)}</div>`,"pw-editor"); }

document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="pw"]'); if(!b) return; const a=b.dataset.act; if(!/^pw[A-Z]/.test(a)) return;
  e.stopPropagation(); e.preventDefault();
  switch(a){
    case "pwAuf": go({v:"pw",k:b.dataset.v}); return;
    case "pwKunde": nav.kunde=b.dataset.id||""; render(); return;
    case "pwZur": pwSchliessen(); return;
  } },true);
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="pwQ"){ PW_Q=e.target.value; const r=document.getElementById("pwRes"); if(r) r.innerHTML=pwListe(); } });
/* Im eigenen Planfenster schließt Zurück/Esc das Fenster */
function pwSchliessen(){ if(nav.v==="vplan"&&typeof VP_FENSTER!=="undefined"&&VP_FENSTER){ window.close(); return; } zurueck(); }
addEventListener("keydown",e=>{ if(e.key==="Escape"&&!(typeof VP!=="undefined"&&VP.menu)&&pwVoll()&&$("#dlg").hidden&&$("#menu").hidden&&!document.activeElement?.matches?.("input,textarea")) pwSchliessen(); });
