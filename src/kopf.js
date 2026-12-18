/* Herstellerbilder liegen auf unserem eigenen Server (bilder/, geholt von tools/bilder.py per GitHub Action) – so geht keine IP-Adresse an Hersteller.
   build.py setzt die Zuordnung Original-Adresse → Datei ein; fehlt ein Bild dort noch, bleibt die Original-Adresse. */
const BILDER_LOKAL=/*BILDER*/{};
const bildLokal=u=>u&&BILDER_LOKAL[u]?"../bilder/"+BILDER_LOKAL[u]:u;
/* iPad/PC: Der Seitenkopf (Zurück, Titel, Knöpfe rechts) sitzt in der festen Kopfleiste statt als zweiter Kopf im Inhalt.
   PC mit Seitenleiste: in derselben Zeile wie Glocke und Profilbild. iPad (Tab-Leiste oben): als zweite Zeile direkt darunter,
   ohne Lücke – beides ist ein Element, scrollender Inhalt kann nicht mehr dazwischen durchscheinen. */
const KOPF_PC=matchMedia("(min-width:1024px) and (hover:hover) and (pointer:fine)"), KOPF_BREIT=matchMedia("(min-width:744px)");
/* iPad/iPhone (Safari): beim Seitenwechsel blieben Teile der alten Seite stehen (z. B. Bibliothek-Ordner über den Notizen).
   Nach jedem Wechsel des Bereichs die Inhaltsfläche einmal neu zeichnen lassen. */
const KOPF_IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let kopfLetzteSeite="";
function kopfNeuZeichnen(){ const a=document.getElementById("app"); if(!a) return; const s=typeof nav!=="undefined"?nav.v+"|"+(nav.id||""):""; if(s===kopfLetzteSeite) return; kopfLetzteSeite=s;
  if(!KOPF_IOS) return; a.style.opacity=".999"; requestAnimationFrame(()=>requestAnimationFrame(()=>{ a.style.opacity=""; })); }
function kopfEinhaengen(){
  kopfNeuZeichnen(); seitenFuss();
  const tb=document.getElementById("topbar"), row=tb&&tb.querySelector(".tb-row"); if(!row) return;
  let slot=document.getElementById("tbKopf");
  if(!slot){ slot=document.createElement("div"); slot.id="tbKopf"; slot.className="tb-kopf"; }
  if(typeof demoNachfuellen==="function"){ demoMarke(); if(demoNachfuellen()){ setTimeout(()=>render(),0); } }
  kuerzelMarken(); const sk=document.querySelector("#app > .sk, #app > .edk");
  slot.textContent="";
  if(!KOPF_BREIT.matches||!sk){ slot.hidden=true; document.body.classList.remove("kopf-oben"); return; }
  /* iPad (Reiter oben): Seitentitel, der nur den gewählten Reiter wiederholt („Baustellen“ unter dem Reiter „Baustellen“), weglassen.
     Bleiben rechts Knöpfe oder ein Untertitel, bleibt der Kopf ohne Titel stehen; sonst entfällt er ganz. */
  if(!KOPF_PC.matches&&sk.classList.contains("sk")&&!sk.querySelector(".sk-zt")){ const h=sk.querySelector(".sk-t h1"), a=document.querySelector('#navbar [aria-current="page"]');
    const gleich=h&&a&&h.textContent.trim().toLowerCase()===a.textContent.trim().toLowerCase();
    if(gleich){ const rest=sk.querySelector(".sk-t p")||[...sk.children].some(c=>!c.classList.contains("sk-t")&&c.children.length+c.textContent.trim().length>0);
      if(!rest){ sk.remove(); slot.hidden=true; document.body.classList.remove("kopf-oben"); document.body.classList.add("kopf-weg"); return; }
      h.remove(); } }
  document.body.classList.remove("kopf-weg");
  slot.appendChild(sk); slot.hidden=false; document.body.classList.add("kopf-oben");
  if(KOPF_PC.matches){ slot.classList.add("pc"); if(slot.parentNode!==row) row.insertBefore(slot,row.firstChild); }
  else { slot.classList.remove("pc"); if(slot.parentNode!==tb||slot.previousElementSibling!==row) row.after(slot); }
  kopfAusrichten();
}
/* ===== PC: unten in der Seitenleiste wie bei Home Assistant – Einstellungen, Benachrichtigungen, ich =====
   „Einstellungen“ ist die bisherige Seite „Mehr“, „Benachrichtigungen“ öffnet das Fenster der Glocke, die eigene Zeile (Profilbild + Name)
   öffnet das Konto. Das Profilbild (#avBtn) wird nur umgehängt – sein Abgleich-Punkt bleibt; die Glocke oben wird am PC ausgeblendet. */
const SF_IC={einst:"M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
  glocke:"M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"};
const sfSvg=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${SF_IC[k]}"/></svg>`;
function seitenFuss(){
  const av=document.getElementById("avBtn"), gl=document.getElementById("glBtn"), row=document.querySelector("#topbar .tb-row"); if(!av||!row) return;
  let f=document.getElementById("seitenFuss");
  if(!f){ f=document.createElement("div"); f.id="seitenFuss"; f.className="sf"; f.hidden=true;
    f.innerHTML=`<div class="sf-z sf-einst" data-act="nav" data-v="mehr" role="button" tabindex="0"><span class="sf-ic">${sfSvg("einst")}</span><span class="sf-l">Einstellungen</span><span class="sf-n" hidden></span></div>
      <div class="sf-z sf-gl" data-act="mlAuf" role="button" tabindex="0" hidden><span class="sf-ic">${sfSvg("glocke")}<span class="sf-n" hidden></span></span><span class="sf-l">Benachrichtigungen</span></div>
      <div class="sf-z sf-ich" data-act="nav" data-v="konto" role="button" tabindex="0"><span class="sf-av"></span><span class="sf-l"></span></div>`;
    document.body.appendChild(f); }
  const pc=KOPF_PC.matches&&!av.hidden;
  if(pc){ const slot=f.querySelector(".sf-av"); if(av.parentNode!==slot) slot.appendChild(av); av.dataset.v="konto"; av.setAttribute("aria-label","Konto");
    f.hidden=false; document.body.classList.add("sf-an"); seitenFussText(); }
  else { f.hidden=true; document.body.classList.remove("sf-an"); av.dataset.v="mehr"; av.setAttribute("aria-label","Konto und Einstellungen");
    const m=document.getElementById("menuBtn"); if(av.parentNode!==row) row.insertBefore(av,m&&m.parentNode===row?m:null); } }
function seitenFussText(){ const f=document.getElementById("seitenFuss"); if(!f||f.hidden) return;
  const v=typeof nav!=="undefined"?nav.v:"", unter=typeof MEHR_SUB!=="undefined"&&!!MEHR_SUB[v];
  f.querySelector(".sf-einst").classList.toggle("an",v==="mehr"||(unter&&v!=="konto"));
  f.querySelector(".sf-ich").classList.toggle("an",v==="konto");
  const n=f.querySelector(".sf-ich .sf-l"); if(n){ n.textContent=(typeof ME!=="undefined"&&(ME.ruf||ME.name))||"Konto"; f.querySelector(".sf-ich").title=typeof ME!=="undefined"&&ME.name?`${ME.name} – Konto`:"Konto"; }
  /* Benachrichtigungen: Zeile nur, wo die App eine Glocke hat; Zahl wie an der Glocke */
  const gl=document.getElementById("glBtn"), z=document.getElementById("glN"), r=f.querySelector(".sf-gl"), rn=r&&r.querySelector(".sf-n");
  if(r){ r.hidden=!gl||!(typeof ME!=="undefined"&&ME.mail); if(rn){ rn.hidden=!z||z.hidden; rn.textContent=z?z.textContent:""; } r.classList.toggle("an",v==="meldungen"); } }
/* Kopf bündig mit der Inhaltsspalte */
function kopfAusrichten(){
  const slot=document.getElementById("tbKopf"), sk=slot&&slot.querySelector(".sk, .edk"); if(!sk||slot.hidden) return;
  const n=document.querySelector("#app > .narrow, #app > .wrap, #app > div:not(.edk-platz)"); sk.style.removeProperty("margin-left"); sk.style.removeProperty("width");
  if(!n) return; const a=n.getBoundingClientRect(), s=slot.getBoundingClientRect(); if(!a.width) return;
  /* am PC sitzt der Zurück-Pfeil am linken Rand der Inhaltsfläche – Titel hält Abstand dazu */
  const zp=KOPF_PC.matches&&sk.querySelector(".sk-zt"), min=zp?Math.max(0,zp.getBoundingClientRect().right-s.left+12):0, links=Math.max(min,a.left-s.left); sk.style.setProperty("margin-left",links+"px","important"); sk.style.setProperty("width",Math.max(0,Math.min(a.width,s.width-links))+"px","important");
}
addEventListener("resize",()=>{ clearTimeout(kopfAusrichten._t); kopfAusrichten._t=setTimeout(()=>{ if(KOPF_BREIT.matches&&!document.getElementById("tbKopf")?.hidden) kopfAusrichten(); },80); });
[KOPF_PC,KOPF_BREIT].forEach(m=>m.addEventListener&&m.addEventListener("change",()=>setTimeout(()=>{ kopfEinhaengen(); seitenFuss(); },0)));

/* ===== PC: Hinweis-Blasen im App-Stil statt der grauen Browser-Tooltips =====
   Jedes title="…" wird beim Drüberfahren in data-tip umgewandelt und als eigene Blase gezeigt (nach kurzer Pause).
   data-kurz="N" zeigt dazu das Tastenkürzel. */
const TIP_PC=matchMedia("(hover:hover) and (pointer:fine)");
let tipEl=null, tipT=null, tipZiel=null;
function tipWeg(){ clearTimeout(tipT); tipT=null; tipZiel=null; if(tipEl) tipEl.classList.remove("an"); }
function tipZeigen(t){
  /* der rote Knopf wechselt je Seite – Text erst beim Zeigen aus seiner aktuellen Beschriftung bilden */
  if(t.dataset.tipFab){ const l=(t.getAttribute("aria-label")||"").trim(); t.dataset.tip=!l?"Neu anlegen":/\s/.test(l)||/anlegen|erstellen/i.test(l)?l:`${l} anlegen`; }
  if(!t.isConnected||!t.dataset.tip) return;
  if(!tipEl){ tipEl=document.createElement("div"); tipEl.className="tip"; tipEl.setAttribute("role","tooltip"); document.body.appendChild(tipEl); }
  tipEl.innerHTML=`<span>${esc(t.dataset.tip)}</span>${t.dataset.kurz?`<kbd>${esc(t.dataset.kurz)}</kbd>`:""}`;
  tipEl.style.left="0px"; tipEl.style.top="0px"; tipEl.classList.add("an");
  const r=t.getBoundingClientRect(), w=tipEl.offsetWidth, h=tipEl.offsetHeight;
  const x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2)), unten=r.bottom+8+h<innerHeight-8;
  tipEl.style.left=Math.round(x)+"px"; tipEl.style.top=Math.round(unten?r.bottom+8:r.top-h-8)+"px";
}
document.addEventListener("mouseover",e=>{
  if(!TIP_PC.matches) return; const t=e.target.closest&&e.target.closest("[title]:not(iframe):not(svg *),[data-tip],[data-tip-fab]");
  if(!t||t===tipZiel) return;
  if(t.hasAttribute("title")){ const v=t.getAttribute("title"); t.removeAttribute("title"); if(v){ t.dataset.tip=v; if(!t.getAttribute("aria-label")) t.setAttribute("aria-label",v); } }
  if(!t.dataset.tip&&!t.dataset.tipFab) return; tipWeg(); tipZiel=t; tipT=setTimeout(()=>tipZeigen(t),420);
});
document.addEventListener("mouseout",e=>{ if(tipZiel&&!(e.relatedTarget&&tipZiel.contains(e.relatedTarget))) tipWeg(); });
["mousedown","keydown","wheel"].forEach(t=>document.addEventListener(t,tipWeg,true)); addEventListener("scroll",tipWeg,true);

/* ===== Rechtsklick-Menü (gemeinsam): kontextMenu(x,y,[{t,ic,fn,gefahr,kurz},"-",…]) ===== */
let KM=[];
/* Handy (Übersicht): Ansicht-Umschalter steckt als Knopf im Suchfeld – tippen öffnet die Ansichten als Menü */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="ansMenue"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  const seg=b.closest(".bib-kopf")&&b.closest(".bib-kopf").querySelector(".ans-seg"); if(!seg) return; const r=b.getBoundingClientRect();
  kontextMenu(r.right-200,r.bottom,[...seg.querySelectorAll("button")].map(x=>({t:x.title||x.dataset.v,svg:x.innerHTML,an:x.getAttribute("aria-pressed")==="true",fn:()=>x.click()}))); },true);
function kontextMenu(x,y,items){
  const m=document.getElementById("menu"), sc=document.getElementById("scrim"); if(!m||!sc) return;
  items=items.filter(Boolean); if(!items.length) return; KM=items.filter(i=>i!=="-"); let n=0;
  m.innerHTML=items.map(i=>i==="-"?"<hr>":`<button class="mi${i.gefahr?" danger":""}${i.an?" an":""}" role="menuitem" data-km="${n++}"${i.an?' aria-current="true"':""}>${i.svg||icon(i.ic)}<span>${esc(i.t)}</span>${i.kurz?`<kbd>${esc(i.kurz)}</kbd>`:""}</button>`).join("");
  m.style.right="auto"; m.hidden=false; sc.hidden=false; const w=m.offsetWidth, h=m.offsetHeight;
  m.style.left=Math.max(8,Math.min(innerWidth-w-8,x))+"px"; m.style.top=(y+4+h<innerHeight-8?y+4:Math.max(8,y-h-4))+"px";
  const f=m.querySelector(".mi"); if(f&&kontextMenu.tastatur) f.focus(); kontextMenu.tastatur=false;
}
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-km]"); if(!b) return; e.stopPropagation(); e.preventDefault();
  const it=KM[+b.dataset.km]; closeOverlays(); if(it&&it.fn) it.fn(); },true);

/* ===== Tastenkürzel (PC) ===== */
const KUERZEL=[["N","Neu anlegen (wie der rote Knopf unten rechts)"],["/ oder Strg K","Suche"],["↑ ↓","In Listen von Eintrag zu Eintrag"],["Enter","Eintrag öffnen"],
  ["Entf","Menü zum Eintrag (z. B. Löschen)"],["Alt ←","Zurück"],["Alt 1 … 9","Bereich in der Seitenleiste"],["Strg Enter oder Strg S","Im Fenster speichern"],["Esc","Fenster oder Menü schließen"],["?","Diese Übersicht"]];
const kzImFeld=t=>!!(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
const kzSichtbar=el=>!!(el&&!el.hidden&&el.getClientRects().length);
const LISTE_SEL="#app .li[role=button],#app a.li,#app button.li,#app .vg-k,#app .kt-haupt:not(:disabled),#app .wg.klick,#app .vk,#app .vr";
function kuerzelHilfe(){ dialog("Tastenkürzel",`<div class="kz-liste">${KUERZEL.map(([k,t])=>`<div class="kz-z"><span>${esc(t)}</span><span class="kz-k">${k.split(" oder ").map(x=>`<kbd>${esc(x)}</kbd>`).join(" ")}</span></div>`).join("")}</div>
  <p class="sup" style="margin:14px 4px 0">Rechtsklick auf Einträge öffnet das gleiche Menü wie Gedrückthalten am iPad.</p>`,`<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>`); }
document.addEventListener("keydown",e=>{
  if(typeof ZG!=="undefined"&&ZG) return; /* Zeichnen hat eigene Kürzel */
  const dlg=document.getElementById("dlg"), menu=document.getElementById("menu"), dlgOffen=dlg&&!dlg.hidden, menuOffen=menu&&!menu.hidden, cmd=e.ctrlKey||e.metaKey, k=e.key;
  /* im Fenster: Strg+Enter / Strg+S speichert */
  if(dlgOffen&&cmd&&(k==="Enter"||k.toLowerCase()==="s")){ const bs=[...dlg.querySelectorAll(".da button")].filter(b=>b.dataset.act!=="cancel"&&!b.classList.contains("danger")&&!b.disabled);
    if(bs.length){ e.preventDefault(); bs[bs.length-1].click(); } return; }
  /* im Menü: Pfeile */
  if(menuOffen&&(k==="ArrowDown"||k==="ArrowUp")){ const L=[...menu.querySelectorAll(".mi")]; if(!L.length) return; e.preventDefault(); const i=L.indexOf(document.activeElement);
    L[(i<0?(k==="ArrowDown"?0:L.length-1):(i+(k==="ArrowDown"?1:-1)+L.length)%L.length)].focus(); return; }
  if(dlgOffen||menuOffen||kzImFeld(e.target)) return;
  if(cmd&&k.toLowerCase()==="k"){ const q=document.getElementById("q"); if(q){ e.preventDefault(); q.focus(); q.select&&q.select(); } return; }
  if(e.altKey&&k==="ArrowLeft"){ const b=document.querySelector(".sk-zt,.sk-zur"); if(b&&kzSichtbar(b)){ e.preventDefault(); b.click(); } return; }
  if(e.altKey&&/^[1-9]$/.test(e.code.replace("Digit",""))&&e.code.startsWith("Digit")){ const L=[...document.querySelectorAll("#navbar .nav-item")].filter(kzSichtbar), it=L[+e.code.slice(5)-1]; if(it){ e.preventDefault(); it.click(); } return; }
  if(cmd||e.altKey) return;
  if(k==="?"){ e.preventDefault(); kuerzelHilfe(); return; }
  if(k==="Enter"&&document.activeElement&&document.activeElement.matches&&document.activeElement.matches("#app .wg.klick,#app .vk")){ e.preventDefault(); document.activeElement.click(); return; }
  if(k==="/"){ const q=document.getElementById("q"); if(q){ e.preventDefault(); q.focus(); } return; }
  if(k==="n"||k==="N"){ const f=document.getElementById("fab"); if(f&&!f.hidden&&kzSichtbar(f)){ e.preventDefault(); f.click(); } return; }
  if(k==="ArrowDown"||k==="ArrowUp"){ const L=[...document.querySelectorAll(LISTE_SEL)].filter(kzSichtbar); if(!L.length) return; e.preventDefault();
    const i=L.indexOf(document.activeElement), n=i<0?(k==="ArrowDown"?0:L.length-1):Math.max(0,Math.min(L.length-1,i+(k==="ArrowDown"?1:-1)));
    L[n].focus(); L[n].scrollIntoView({block:"nearest"}); return; }
  if((k==="Delete"||k==="Backspace")&&document.activeElement&&document.activeElement.matches&&document.activeElement.matches(LISTE_SEL)){
    e.preventDefault(); const el=document.activeElement, r=el.getBoundingClientRect(); kontextMenu.tastatur=true;
    el.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:Math.round(r.left+40),clientY:Math.round(r.top+r.height/2)})); return; }
});
/* Kürzel auch in den Hinweis-Blasen zeigen */
function kuerzelMarken(){ const f=document.getElementById("fab"); if(f){ f.dataset.kurz="N"; f.dataset.tipFab="1"; } document.querySelectorAll(".sk-zt").forEach(b=>b.dataset.kurz="Alt ←"); const q=document.getElementById("q"); if(q){ q.dataset.kurz="/"; } }

/* ===== Selbst aktualisieren =====
   Neue Version da (Service Worker hat übernommen) ⇒ die App lädt sich von allein neu, sobald gerade nichts bearbeitet wird:
   kein Fenster offen, kein Eingabefeld aktiv, kein Editor (Prüfung, Übergabe, Notiz, Zeichnen), 8 Sekunden ohne Eingabe.
   Nach dem Neuladen erscheint kurz „Auf Version … aktualisiert“. */
let updWartet=false, updLetzteEingabe=Date.now();
["pointerdown","keydown","input"].forEach(t=>document.addEventListener(t,()=>{ updLetzteEingabe=Date.now(); },true));
function updSicher(){
  const dlg=document.getElementById("dlg"); if(dlg&&!dlg.hidden) return false;
  if(document.getElementById("pv")||document.getElementById("mlPop")||document.getElementById("fpop")) return false;
  const m=document.getElementById("menu"); if(m&&!m.hidden) return false;
  const a=document.activeElement; if(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return false;
  if(typeof ZG!=="undefined"&&ZG) return false;
  if(document.querySelector(".ma-seite")) return false;       /* Übersicht: Mitarbeiter wird bearbeitet */
  if(typeof cur!=="undefined"&&cur) return false;              /* EVSE: Prüfung offen */
  if(typeof entw!=="undefined"&&entw) return false;            /* Baustelle: Übergabe im Editor */
  if(typeof nEntw!=="undefined"&&nEntw&&typeof nav!=="undefined"&&nav.v==="notiz") return false;
  return document.visibilityState!=="visible"||Date.now()-updLetzteEingabe>8000;
}
function updVersuch(){ if(!updWartet) return; if(!updSicher()){ setTimeout(updVersuch,4000); return; }
  try{ if(typeof saveNow==="function") saveNow(); }catch(e){}
  try{ sessionStorage.setItem("irrgang_upd","1"); }catch(e){} location.reload(); }
/* Update-Verhalten (Max 06.12.2026): nicht mehr automatisch neu laden, sondern "Update verfügbar" anbieten.
   Geladen wird erst, wenn der Nutzer auf "Aktualisieren" tippt (oder die App sowieso neu startet). */
function updAnbieten(){ const el=document.getElementById("toast"); if(!el) return;
  el.classList.add("snack-upd"); el.innerHTML='<span>Update verfügbar</span><button type="button">Aktualisieren</button>'; el.hidden=false;
  try{ clearTimeout(toast._t); }catch(e){}
  const b=el.querySelector("button"); if(b) b.onclick=()=>{ try{ if(typeof saveNow==="function") saveNow(); }catch(e){} try{ sessionStorage.setItem("irrgang_upd","1"); }catch(e){} location.reload(); }; }
/* Elio auf dem Handy/iPad (Max 16.12.2026): dort sieht man das „Update verfügbar“ nicht (Elio ist eine eigene Seite) – deshalb von selbst
   neu laden, sobald gerade nichts läuft (keine Antwort, kein Text im Feld, kein Anruf), und Elio im selben Chat wieder öffnen. */
function updElio(){ if(!updWartet) return true; const E=window.__elioUpd; if(!E||!E.offen()) return false;
  if(E.frei()){ try{ if(typeof saveNow==="function") saveNow(); }catch(e){} E.merken(); location.reload(); return true; }
  setTimeout(()=>{ if(!updElio()) updAnbieten(); },1500); return true; }
function updNeu(){ if(updWartet) return; updWartet=true; if(!updElio()) updAnbieten(); }
/* Update kam, während Elio zu war, und Elio wird danach geöffnet: beim nächsten ruhigen Moment ebenfalls von selbst */
setInterval(()=>{ if(updWartet&&window.__elioUpd&&window.__elioUpd.offen()&&window.__elioUpd.frei()) updElio(); },3000);
document.addEventListener("visibilitychange",()=>{ if(updWartet&&document.visibilityState==="visible") updAnbieten(); });
addEventListener("load",()=>{ try{ if(sessionStorage.getItem("irrgang_upd")){ sessionStorage.removeItem("irrgang_upd"); const v=typeof APP_VERSION!=="undefined"?String(APP_VERSION).split(" ")[0]:""; setTimeout(()=>toast(`Auf Version ${v} aktualisiert`),900); } }catch(e){} });
window.__updTest=updNeu; /* nur für automatische Tests */
/* Elio am PC (/elio/) liegt außerhalb des Service-Workers der Übersicht und merkte neue Versionen nie (Max 17.12.2026: „erst die ganze Seite neu laden“).
   Darum selbst nachsehen: ist eine neuere Version live, lädt Elio im nächsten ruhigen Moment von selbst neu und öffnet denselben Chat wieder. */
setTimeout(()=>{ if(/^\/elio\//.test(location.pathname)&&typeof APP_VERSION!=="undefined"){ const vPruef=()=>{ if(updWartet||!navigator.onLine) return;
    fetch("/VERSION?x="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.text():"").then(t=>{ t=String(t||"").trim(); const ich=String(APP_VERSION).split(" ")[0]; if(/^\d+\.\d+\.\d+$/.test(t)&&t!==ich) updNeu(); }).catch(()=>{}); };
  setInterval(vPruef,60*1000); addEventListener("focus",vPruef); document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible") vPruef(); }); setTimeout(vPruef,15000); } },0);

/* ===== Anmeldeseite – gemeinsam für alle Apps =====
   PC: eine Anmeldekarte mittig auf dem Markenhintergrund, darüber das Logo, darunter die vier Apps klein. Handy/iPad: nur die Anmeldung wie bisher.
   Die Apps geben ihren bisherigen loginView() hinein: body=loginSeite("EVSE",loginView()). */
const LOGIN_APPS=[["Übersicht","<!--ICON_START-->"],["EVSE","<!--ICON_EVSE-->"],["Baustelle","<!--ICON_BAU-->"],["Gebäudetechnik","<!--ICON_ECHECK-->"]];
function loginSeite(app,inhalt){
  const ld=(document.querySelector(".logo.l-dunkel")||{}).src||"", F=typeof FIRMA!=="undefined"?FIRMA:null, V=typeof APP_VERSION!=="undefined"?String(APP_VERSION).split(" ")[0]:"";
  const apps=LOGIN_APPS.map(([n,ic])=>`<span class="ls-app${n===app?" hier":""}"><img src="${ic}" alt=""><small>${n}</small></span>`).join("");
  const karte=inhalt.replace("<h2>",`<img class="login-ic" src="<!--ICON-->" alt=""><h2>`).replace("Microsoft-Mitarbeiterkonto",`<span class="nw">Microsoft-Mitarbeiterkonto</span>`);
  return `<div class="login-seite"><div class="ls-mitte"><img class="ls-logo" src="${ld}" alt="${F?F.name:"Elektro Irrgang"}">
    <div class="login-karte">${karte}${/login-ver/.test(inhalt)?"":`<p class="login-ver lv-pc">Version ${V}</p>`}</div>
    <div class="ls-apps" aria-hidden="true"><p>Ein Mitarbeiterkonto für alle Apps</p><div>${apps}</div></div></div>
    ${F?`<p class="ls-fuss">${F.name} · ${F.strasse} · ${F.ort}</p>`:""}</div>`; }

/* Bedienart merken (Max 13.11.2026): nach Fingertipp kein „hängendes“ :hover (z. B. Kreis unter dem Zurück-Pfeil auf der nächsten Seite).
   tools/build.py schreibt alle :hover-Regeln als „:where(html:not(.per-finger)) …“ – mit der Maus ist die Klasse weg und Hover wirkt wie gewohnt.
   Klasse heißt „per-finger“ (bis 27.11.2026 „tipp“ – die gab es auch als Hinweis-Baustein, dessen „.tipp b{display:flex}“
   am Handy jedes fette Wort in eine eigene Zeile gesetzt hat, z. B. „**38 Stunden**“ und der Punkt darunter). */
(()=>{ const h=document.documentElement; addEventListener("pointerdown",e=>h.classList.toggle("per-finger",e.pointerType!=="mouse"),{capture:true,passive:true});
  try{ if(matchMedia("(pointer:coarse)").matches) h.classList.add("per-finger"); }catch(e){} })();

/* Max 03.12.2026: Seite auf dem Handy nicht zoombar wie eine App. Safari ignoriert user-scalable=no – deshalb die iOS-Gesten abfangen.
   Plan-, PDF- und Fotoansichten zoomen mit eigenen touch-Events und sind davon nicht betroffen. */
["gesturestart","gesturechange","gestureend"].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
/* Android (u. a. Samsung Internet): Zwei-Finger-Bewegung der Seite selbst abbrechen. Die eigenen Zooms (Plan, PDF, Foto)
   bekommen die touch-Events trotzdem und zoomen weiter – hier wird nur das Zoomen durch den Browser verhindert. */
document.addEventListener("touchmove",e=>{ if(e.touches&&e.touches.length>1&&e.cancelable) e.preventDefault(); },{passive:false});

/* Knöpfe über dem Dock („+“, Elio, PDF …) stehen an fester Stelle: mittig über dem 5. Platz des Docks (Max 16.12./18.12.2026).
   Gemessen an der echten Position – je nach App und Rolle hat das Dock 4 oder 5 Einträge. CSS: --dock-mitte-r = Abstand zur rechten Kante. */
(function(){ let nbBeob=null;
  const setz=()=>{ const nb=document.getElementById("navbar"); if(!nb) return;
    if(!nbBeob&&window.ResizeObserver){ nbBeob=new ResizeObserver(setz); nbBeob.observe(nb); try{ new MutationObserver(setz).observe(nb,{subtree:true,attributes:true,attributeFilter:["hidden","style","class"],childList:true}); }catch(e){} }
    const its=[...nb.querySelectorAll(".nav-item")].filter(x=>x.offsetWidth), l=its[its.length-1]; if(!l) return;
    /* Max 18.12.2026: feste Stelle, egal ob 3, 4 oder 5 Einträge – immer dort, wo bei 5 Einträgen der letzte sitzt */
    const a=its[0].getBoundingClientRect(), b=l.getBoundingClientRect(), mitte=b.right-(b.right-a.left)/10, v=(Math.round((window.innerWidth-mitte)*10)/10)+"px";
    if(document.documentElement.style.getPropertyValue("--dock-mitte-r")!==v) document.documentElement.style.setProperty("--dock-mitte-r",v); };
  addEventListener("resize",setz); addEventListener("orientationchange",setz); addEventListener("load",setz);
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",setz); else setz();
  setTimeout(setz,500); setTimeout(setz,2000); })();

/* Streifen hinter der Statusleiste als echtes Element statt html::after (Max 16.12.2026, iPhone vom Chef, iOS 27):
   iOS legt sonst seinen weichen Verwisch-Übergang über Logo und Avatar. Ein festes, volle Breite, oben anliegendes Element
   nimmt Safari als Kante und färbt den Rand damit ein, statt zu verwischen. */
(function(){ const leg=()=>{ if(document.getElementById("sbleiste")||!document.body) return; const d=document.createElement("div"); d.id="sbleiste"; d.setAttribute("aria-hidden","true"); document.body.prepend(d); document.documentElement.classList.add("hat-sbleiste"); };
  if(document.body) leg(); else document.addEventListener("DOMContentLoaded",leg); })();
