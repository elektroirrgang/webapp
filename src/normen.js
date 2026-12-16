/* ===== Normen & Vorschriften: Nachschlagewerk-Engine (08.12.2026) =====
   Zweites Buch neben dem Betriebshandbuch, auf derselben Mechanik.
   Inhalte aus normen-vorlage.js (NR_VORLAGE); ein gespeicherter Artikel (Datenart "normen",
   gleiche id) ersetzt den Entwurf. Rendert mit den Handbuch-Renderern (hbMd/hbTabelle).
   Read-only zum Nachschlagen; Bearbeiten/Freigabe läuft (später) wie beim Handbuch. */

/* Vorlage + gespeicherte Artikel mischen (gespeicherte gewinnen; der "normen"-Speicher muss nicht existieren) */
function nrAlle(){ let saved=[]; try{ if(typeof live==="function") saved=live("normen")||[]; }catch(e){}
  const R=new Map(saved.filter(r=>r&&!r.deleted).map(r=>[r.id,r])), out=[];
  NR_VORLAGE.forEach(v=>{ const r=R.get(v.id); out.push(r?{...v,...r,vorlage:true}:{...v,vorlage:true}); R.delete(v.id); });
  /* Entwürfe von Elio (Werkstatt, Max 11.12.2026) sehen nur Chef/Büro, bis sie freigegeben sind */
  const darf=typeof hbDarf==="function"&&hbDarf();
  R.forEach(r=>{ if(r.entwurf&&!(+r.stand>0)&&!darf) return; out.push(r); });
  return out; }
const nrArt=id=>nrAlle().find(a=>a.id===id)||null;
const nrKapT=k=>(NR_KAPITEL.find(([x])=>x===k)||[,""])[1];

let NR_Q="", NR_F="";
/* Filter nach Regelwerk (Max/Chef 11.12.2026): VDE, DGUV usw. – ein Beitrag kann zu mehreren gehören (z. B. „DIN EN 60204-1 (VDE 0113-1)“) */
const NR_FAM=[["vde","DIN VDE",n=>/VDE/i.test(n)],["en","DIN EN",n=>/\bEN\s?\d/i.test(n)],["dguv","DGUV",n=>/DGUV/i.test(n)],["trbs","TRBS",n=>/TRBS/i.test(n)],
  ["recht","Gesetze & Verordnungen",n=>/ArbSchG|BetrSichV|BGB|StGB|Verordnung|ArbStättV|GefStoffV/i.test(n)]];
const nrFam=a=>NR_FAM.filter(([,,t])=>t(String(a.norm||""))).map(([k])=>k);
const nrNorm=a=>a.norm?`<div class="nr-norm">${esc(a.norm)}</div>`:"";
function nrUebersicht(kap){ const A=nrAlle(), q=NR_Q.trim().toLowerCase();
  let L=A; if(q) L=L.filter(a=>(typeof suPasst==="function"?suPasst(q,a.titel,a.inhalt,a.norm):((a.titel+" "+a.inhalt+" "+(a.norm||"")).toLowerCase().includes(q))));
  if(NR_F) L=L.filter(a=>nrFam(a).includes(NR_F));
  /* Hervorgehoben: Artikel im neuen Aufbau (mit Schaubild und Quellen) */
  const o={b:"nr",v:"nr",kapitel:NR_KAPITEL,A:L,auf:"nrAuf",suche:!!q||!!NR_F,status:nrNorm,hervor:{titel:"Mit Schaubild",A:L.filter(a=>Array.isArray(a.quellen)&&/\[\[([a-z]+\]\]|skizze\s)/.test(a.inhalt||""))},leer:q?"Nichts gefunden.":"Hier ist gerade nichts."};
  if(kap) return `<div class="narrow hb nr buch">${buchKapitel(o,kap)}</div>`;
  return `<div class="narrow hb nr buch">
    ${buchSuche("nr","nrQ",NR_Q,"In Normen suchen",true)}
    <div class="chips nr-fam">${[["","Alle"],...NR_FAM.filter(([k])=>A.some(a=>nrFam(a).includes(k)))].map(([k,t])=>`<button type="button" class="chip" data-act="nrFam" data-k="${k}" aria-pressed="${NR_F===k}">${esc(t)}</button>`).join("")}</div>
    ${buchStart(o)}
    <p class="hint">Eigene Zusammenfassungen nach gängiger Praxis (DIN/VDE, DGUV) – <b>keine Normtexte im Wortlaut</b>. Maßgeblich ist immer die Original-Norm. Bei Sicherheits- und Normfragen im Zweifel Rücksprache mit dem Meister.</p></div>`; }

function nrArtikel(id){ const a=nrArt(id); if(!a) return `<div class="narrow"><p class="meta">Nicht gefunden.</p></div>`;
  const kap=nrKapT(a.kapitel);
  return `<div class="narrow hb hb-art nr-art">${a.entwurf&&!(+a.stand>0)?`<div class="hb-entwurf">${icon("warn")}<span><b>Entwurf – noch nicht freigegeben.</b> Mit Elio geschrieben von ${esc((a.entwurf&&a.entwurf.von)||"")}; bitte prüfen und in Elio freigeben.</span></div>`:""}
    <article class="hb-text">${typeof hbMd==="function"?hbMd(a.inhalt):`<p>${esc(a.inhalt)}</p>`}</article>
    ${Array.isArray(a.quellen)&&a.quellen.length?"":`<div class="hb-info">${icon("info")}<span>${esc([kap,a.norm&&!String(a.inhalt||"").includes("Grundlage: "+a.norm)?"Grundlage: "+a.norm:""].filter(Boolean).join(" · "))}</span></div>`}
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
document.addEventListener("click",e=>{ const el=e.target.closest&&e.target.closest('[data-act="nrFam"]'); if(el){ NR_F=el.dataset.k||""; if(typeof render==="function") render(); } });
document.addEventListener("click",e=>{ const el=e.target.closest&&e.target.closest('[data-act="nrAuf"]'); if(el&&typeof go==="function") go(nav.v==="nr"&&nav.kap?{v:"nr",id:el.dataset.id,von:{v:"nr",kap:nav.kap}}:{v:"nr",id:el.dataset.id}); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.closest){ const el=e.target.closest('[data-act="nrAuf"]'); if(el){ e.preventDefault(); el.click(); } } });
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="nrQ"){ NR_Q=e.target.value; const pos=e.target.selectionStart; if(typeof render==="function") render(); const q=document.getElementById("nrQ"); if(q){ q.focus(); try{ q.setSelectionRange(pos,pos); }catch(x){} } } });
