/* ===== Normen & Vorschriften: Nachschlagewerk-Engine (08.12.2026) =====
   Zweites Buch neben dem Betriebshandbuch, auf derselben Mechanik.
   Inhalte aus normen-vorlage.js (NR_VORLAGE); ein gespeicherter Artikel (Datenart "normen",
   gleiche id) ersetzt den Entwurf. Rendert mit den Handbuch-Renderern (hbMd/hbTabelle).
   Read-only zum Nachschlagen; Bearbeiten/Freigabe läuft (später) wie beim Handbuch. */

/* Vorlage + gespeicherte Artikel mischen (gespeicherte gewinnen; der "normen"-Speicher muss nicht existieren) */
function nrAlle(){ let saved=[]; try{ if(typeof live==="function") saved=live("normen")||[]; }catch(e){}
  const R=new Map(saved.filter(r=>r&&!r.deleted).map(r=>[r.id,r])), out=[];
  NR_VORLAGE.forEach(v=>{ const r=R.get(v.id); out.push(r?{...v,...r,vorlage:true}:{...v,vorlage:true}); R.delete(v.id); });
  R.forEach(r=>out.push(r));
  return out; }
const nrArt=id=>nrAlle().find(a=>a.id===id)||null;
const nrKapT=k=>(NR_KAPITEL.find(([x])=>x===k)||[,""])[1];

let NR_Q="";
function nrUebersicht(kap){ const A=nrAlle(), q=NR_Q.trim().toLowerCase();
  let L=A; if(q) L=L.filter(a=>(typeof suPasst==="function"?suPasst(q,a.titel,a.inhalt,a.norm):((a.titel+" "+a.inhalt+" "+(a.norm||"")).toLowerCase().includes(q))));
  /* Hervorgehoben: Artikel im neuen Aufbau (mit Schaubild und Quellen) */
  const o={b:"nr",v:"nr",kapitel:NR_KAPITEL,A:L,auf:"nrAuf",suche:!!q,hervor:{titel:"Mit Schaubild",A:L.filter(a=>Array.isArray(a.quellen)&&/\[\[[a-z]+\]\]/.test(a.inhalt||""))},leer:q?"Nichts gefunden.":"Hier ist gerade nichts."};
  if(kap) return `<div class="narrow hb nr buch">${buchKapitel(o,kap)}</div>`;
  return `<div class="narrow hb nr buch">
    ${buchSuche("nr","nrQ",NR_Q,"In Normen suchen",true)}
    ${buchStart(o)}
    <p class="hint">Eigene Zusammenfassungen nach gängiger Praxis (DIN/VDE, DGUV) – <b>keine Normtexte im Wortlaut</b>. Maßgeblich ist immer die Original-Norm. Bei Sicherheits- und Normfragen im Zweifel Rücksprache mit dem Meister.</p></div>`; }

function nrArtikel(id){ const a=nrArt(id); if(!a) return `<div class="narrow"><p class="meta">Nicht gefunden.</p></div>`;
  const kap=nrKapT(a.kapitel);
  return `<div class="narrow hb hb-art nr-art">
    <article class="hb-text">${typeof hbMd==="function"?hbMd(a.inhalt):`<p>${esc(a.inhalt)}</p>`}</article>
    ${Array.isArray(a.quellen)&&a.quellen.length?"":`<div class="hb-info">${icon("info")}<span>${esc([kap,a.norm?"Grundlage: "+a.norm:""].filter(Boolean).join(" · "))}</span></div>`}
    ${nrStellen(a)}
    <p class="hint" style="margin-top:14px">Eigene Zusammenfassung – kein Normtext im Wortlaut. Maßgeblich ist die Original-Norm.</p></div>`; }

/* Quellen: quellen = [{t:Titel, art:Norm/Verordnung/Fachartikel…, stand:Ausgabe der Quelle, ab:Abschnitt}]
   (Max 08.12.2026: Art und Ausgabedatum der Quelle zeigen, nicht unser Datum). Ältere Artikel: stellen = [[Norm, Abschnitt]] */
function nrStellen(a){
  const Q=Array.isArray(a.quellen)?a.quellen.filter(x=>x&&x.t):[];
  if(Q.length) return `<div class="nr-stellen"><h3>Quellen</h3><ul>${Q.map(q=>`<li><b>${esc(q.t)}</b><span>${esc([q.art,q.stand?"Ausgabe "+q.stand:"",q.ab].filter(Boolean).join(" · "))}</span></li>`).join("")}</ul></div>`;
  const S=Array.isArray(a.stellen)?a.stellen.filter(x=>x&&x[0]):[]; if(!S.length) return "";
  return `<div class="nr-stellen"><h3>Im Normenbuch nachlesen</h3><ul>${S.map(([n,ab])=>`<li><b>${esc(n)}</b><span>${ab?esc(ab):""}</span></li>`).join("")}</ul></div>`; }

/* kürzlich – für ein mögliches Startseiten-Widget (hier noch leer, da read-only Vorlage) */
const nrKuerzlich=()=>{ try{ return nrAlle().filter(a=>a.frei&&String(a.frei.am||"")>=new Date(Date.now()-14*864e5).toISOString().slice(0,10)); }catch(e){ return []; } };

/* Eigene Handler (wie beim Handbuch), damit normen.js in sich geschlossen bleibt */
document.addEventListener("click",e=>{ const el=e.target.closest&&e.target.closest('[data-act="nrAuf"]'); if(el&&typeof go==="function") go(nav.v==="nr"&&nav.kap?{v:"nr",id:el.dataset.id,von:{v:"nr",kap:nav.kap}}:{v:"nr",id:el.dataset.id}); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.closest){ const el=e.target.closest('[data-act="nrAuf"]'); if(el){ e.preventDefault(); el.click(); } } });
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="nrQ"){ NR_Q=e.target.value; const pos=e.target.selectionStart; if(typeof render==="function") render(); const q=document.getElementById("nrQ"); if(q){ q.focus(); try{ q.setSelectionRange(pos,pos); }catch(x){} } } });
