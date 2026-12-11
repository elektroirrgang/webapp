/* ===== Buchansicht: gemeinsame Startseite für Betriebshandbuch und Normen & Vorschriften (09.12.2026) =====
   Zwei Ansichten, umschaltbar neben der Suchleiste wie im Kalender (Max 09.12.2026); jedes Gerät merkt sich seine Wahl:
   - reihen:  je Kapitel eine Reihe Bildkarten zum Wischen (wie im Play Store)
   - inhalt:  Inhaltsverzeichnis wie im Buch, Kapitel zum Aufklappen
   Bei Suche oder aktivem Filter zeigt jede Ansicht dieselbe Trefferliste mit Vorschaubild.
   Ein Tipp auf ein Kapitel öffnet die Kapitelseite (nav.kap) – „Zurück“ führt wieder zur Startseite. */

/* Max 09.12.2026: nur zwei Ansichten, umgeschaltet wie im Kalender (zwei Symbole nebeneinander) */
const BUCH_ANSICHTEN=[["reihen","Reihen mit Bildern"],["inhalt","Inhaltsverzeichnis"]];
const BUCH_IC={
  reihen:'<rect x="3" y="5" width="8" height="6" rx="1.5"/><rect x="13" y="5" width="8" height="6" rx="1.5"/><path d="M3 15h18M3 19h12"/>',
  inhalt:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>',
  /* Kapitel Normen */
  arbeitsschutz:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',messen:'<circle cx="12" cy="13" r="7"/><path d="M12 13l4-4M9 3h6"/>',
  maschinen:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  einsatzorte:'<path d="M4 18h16M6 18c0-5 3-8 6-8s6 3 6 8M10 10V7h4v3"/>',normen:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
  grenzwerte:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M10 10v9"/>',
  /* Kapitel Handbuch */
  allgemein:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',fahrzeuge:'<path d="M3 16V9l2-4h9l3 4h4v7"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>',
  baustelle:'<path d="M4 18h16M6 18c0-5 3-8 6-8s6 3 6 8M10 10V7h4v3"/>',installation:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
  material:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',buero:'<rect x="3" y="5" width="18" height="11" rx="2"/><path d="M2 19h20"/>',
  sicherheit:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  buch:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>'};
const buchIc=(k,s=24)=>`<svg class="buch-ic" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${BUCH_IC[k]||BUCH_IC.buch}</svg>`;

const buchAnsicht=b=>{ try{ const v=localStorage.getItem("irrgang_buchansicht|"+b); if(BUCH_ANSICHTEN.some(x=>x[0]===v)) return v; }catch(e){} return "reihen"; };
function buchAnsichtSetzen(b,v){ try{ localStorage.setItem("irrgang_buchansicht|"+b,v); }catch(e){} if(typeof render==="function") render(); }
const BUCH_AUF={};   /* Inhaltsverzeichnis: aufgeklapptes Kapitel je Buch */

/* Suchleiste mit Ansicht-Umschalter daneben (Segment wie im Kalender) */
function buchSuche(b,id,wert,ph,mitUmschalter){ const v=buchAnsicht(b);
  return `<div class="buch-such"><div class="search">${icon("search")}<input id="${id}" type="search" value="${esc(wert)}" placeholder="${esc(ph)}" autocomplete="off" aria-label="${esc(ph)}"></div>
    ${mitUmschalter?`<div class="seg ans-seg buch-ans" role="group" aria-label="Ansicht">${BUCH_ANSICHTEN.map(([k,t])=>`<button type="button" data-act="buchAnsicht" data-b="${esc(b)}" data-v="${k}" aria-pressed="${v===k}" title="${esc(t)}" aria-label="${esc(t)}">${buchIc(k,22)}</button>`).join("")}</div>`:""}</div>`; }

/* Vorschaubild eines Beitrags: erstes Schaubild im Text, sonst erstes Foto, sonst Kapitel-Symbol */
function buchDaumen(a,kap,text){ const t=String(text==null?a.inhalt||"":text), m=t.match(/\[\[([a-z]+)\]\]/);
  /* Nur reine Zeichnungen als Vorschau (genau ein SVG, keine Links/Knöpfe) – Handbuch-Bausteine wie Krankmeldung oder Organigramm
     sind HTML mit Symbolen und würden zerschnitten (Max 09.12.2026: „übelst verbuggt“) */
  if(m&&typeof HB_BILD!=="undefined"&&typeof HB_BILD[m[1]]==="function"){ try{ const h=String(HB_BILD[m[1]]({})||""), n=(h.match(/<svg\b/g)||[]).length;
    if(n===1&&!/<(a|button|input)\b/.test(h)){ const s=h.match(/<svg\b[\s\S]*?<\/svg>/); if(s&&/viewBox="0 0 [3-9]\d\d /.test(s[0])) return `<div class="buch-th ${/class="hbx nrg/.test(h)?"nrg":"hbx"}">${s[0]}</div>`; } }catch(e){} }
  const sk=typeof skizzeZeile==="function"&&t.split("\n").map(skizzeZeile).find(Boolean);
  if(sk){ const h=skizze(sk,{ohneText:true}), s=h.match(/<svg\b[\s\S]*?<\/svg>/); if(s) return `<div class="buch-th nrg skz">${s[0]}</div>`; }
  if(Array.isArray(a.fotos)&&a.fotos[0]) return `<div class="buch-th buch-th-foto"><img src="${esc(a.fotos[0])}" alt="" loading="lazy"></div>`;
  return `<div class="buch-th buch-th-leer">${buchIc(kap||a.kapitel,30)}</div>`; }
/* Kurztext: „Kurz gesagt“ oder der Anfang des Textes ohne Auszeichnung */
function buchKurz(a){ const t=String(a.inhalt||""), m=t.match(/\*\*Kurz gesagt:\*\*\s*([^\n]+)/);
  let s=m?m[1]:t.split(/\n/).filter(z=>z.trim()&&!/^\s*(#|\||>|\[\[|-\s|\d+\.)/.test(z))[0]||"";
  s=s.replace(/\*\*/g,"").replace(/\[\[[a-z]+\]\]/g,"").replace(/^\[\[skizze\s.*$/,"").trim(); return s.length>120?s.slice(0,118).replace(/\s\S*$/,"")+" …":s; }

/* Bausteine */
const buchKarte=(o,a)=>`<div class="buch-karte" role="button" tabindex="0" data-act="${o.auf}" data-id="${esc(a.id)}">${buchDaumen(a,null,o.text?o.text(a):null)}
  <div class="buch-kk"><div class="buch-at">${esc(a.titel)}</div>${o.status?o.status(a):""}<div class="buch-as">${esc(buchKurz(a))}</div></div></div>`;
const buchZeile=(o,a,nr)=>`<div class="buch-zeile" role="button" tabindex="0" data-act="${o.auf}" data-id="${esc(a.id)}">${buchDaumen(a,null,o.text?o.text(a):null)}
  <div class="buch-zk"><div class="buch-at">${nr?`<span class="buch-nr2">${nr}</span> `:""}${esc(a.titel)}</div>${o.status?o.status(a):""}<div class="buch-as">${esc(buchKurz(a))}</div></div></div>`;
const buchKapKey=(o,k)=>`data-act="buchKap" data-v="${esc(o.v)}" data-k="${esc(k)}"`;

/* Startseite: o = {b, v (nav.v), kapitel:[[k,t]], A (Beiträge), auf (data-act zum Öffnen), status?(a), text?(a),
   suche (Treffermodus an), hervor:{titel, A}, leer} */
function buchStart(o){
  const K=o.kapitel.map(([k,t])=>({k,t,A:o.A.filter(a=>a.kapitel===k)})).concat([{k:"_weitere",t:"Weitere",A:o.A.filter(a=>!o.kapitel.some(([k])=>k===a.kapitel))}]).filter(x=>x.A.length);
  if(!o.A.length) return `<p class="meta" style="margin:16px 4px">${o.leer||"Hier ist gerade nichts."}</p>`;
  if(o.suche) return `<div class="buch-liste">${o.A.map(a=>buchZeile(o,a)).join("")}</div>`;
  const v=buchAnsicht(o.b);
  if(v==="inhalt"){ const auf=BUCH_AUF[o.b];
    return `<div class="buch-toc">${K.map((x,i)=>{ const an=auf===x.k; return `<div class="buch-tk${an?" auf":""}">
      <button type="button" class="buch-tkk" data-act="buchToc" data-b="${esc(o.b)}" data-k="${esc(x.k)}" aria-expanded="${an}"><span class="buch-nr">${i+1}</span><span class="buch-tt">${esc(x.t)}</span><span class="buch-tn">${x.A.length}</span>${icon("chev")}</button>
      ${an?`<div class="buch-tl">${x.A.map((a,j)=>buchZeile(o,a,`${i+1}.${j+1}`)).join("")}</div>`:""}</div>`; }).join("")}</div>`; }
  /* Max 09.12.2026: keine Kapitel-Chips zum Springen – man scrollt ohnehin durch */
  return `${K.map(x=>`<div class="buch-sec" id="buchsec-${esc(o.b+"-"+x.k)}"><span>${esc(x.t)}</span>${x.k!=="_weitere"?`<button type="button" class="btn-text buch-alle" ${buchKapKey(o,x.k)}>Alle ${x.A.length}${icon("chev")}</button>`:""}</div>
      <div class="buch-reihe">${x.A.slice(0,8).map(a=>buchKarte(o,a)).join("")}</div>`).join("")}` }

/* Kapitelseite: alle Beiträge eines Kapitels als Zeilen mit Vorschaubild */
function buchKapitel(o,k){ const i=o.kapitel.findIndex(([x])=>x===k), A=o.A.filter(a=>a.kapitel===k);
  if(!A.length) return `<p class="meta" style="margin:16px 4px">In diesem Kapitel ist gerade nichts.</p>`;
  return `<div class="buch-liste">${A.map((a,j)=>buchZeile(o,a,i>=0?`${i+1}.${j+1}`:"")).join("")}</div>`; }

document.addEventListener("click",e=>{ const el=e.target.closest&&e.target.closest("[data-act]"); if(!el) return; const a=el.dataset.act;
  if(a==="buchAnsicht"){ if(buchAnsicht(el.dataset.b)!==el.dataset.v) buchAnsichtSetzen(el.dataset.b,el.dataset.v); }
  else if(a==="buchKap"&&typeof go==="function"){ go({v:el.dataset.v,kap:el.dataset.k}); }
  else if(a==="buchToc"){ const b=el.dataset.b,k=el.dataset.k; BUCH_AUF[b]=BUCH_AUF[b]===k?null:k; if(typeof render==="function") render();
    requestAnimationFrame(()=>{ const x=document.querySelector(`.buch-tk.auf`); if(x&&x.getBoundingClientRect().top<70) x.scrollIntoView({block:"start",behavior:"smooth"}); }); }
  else if(a==="buchSprung"){ const s=document.getElementById("buchsec-"+el.dataset.k); if(s) s.scrollIntoView({block:"start",behavior:"smooth"}); } });
document.addEventListener("keydown",e=>{ if(e.key!=="Enter"&&e.key!==" ") return; const el=e.target&&e.target.closest&&e.target.closest('.buch-karte[data-act],.buch-zeile[data-act]'); if(el){ e.preventDefault(); el.click(); } });
