/* Irrgang-Blatt (iPhone): gemeinsam für Übersicht und Baustelle – tools/build.py setzt es am Platzhalter BLATT ein. */
const blHandy=()=>typeof istHandy==="function"?istHandy():innerWidth<744;
/* iPhone: Eingabefenster als Blatt von unten wie bei Elio (Max 17.12.2026) – Griff, rundes X links, Titel mittig, Hauptaktion rechts.
   Kurze Rückfragen ohne Eingabefelder bleiben kleine Fenster in der Mitte. Der Knopf oben rechts löst den echten Knopf in .da aus. */
const IOS_BLATT=/iPhone/.test(navigator.userAgent||"");
/* iPhone im Hochformat (Handy): hier gelten die iPhone-Ansichten aus der Übersicht – gemeinsam für Übersicht und Baustelle */
const kdListeIos=()=>IOS_BLATT&&typeof istHandy==="function"&&istHandy();
function dlgHaupt(){ if($("#dlg").classList.contains("bl-nur")) return null; const B=[...document.querySelectorAll("#dlg>.da button")].filter(b=>b.dataset.act!=="cancel"&&!b.hidden&&b.style.display!=="none"); return B.filter(b=>!b.classList.contains("danger")).pop()||null; }
function dlgBlatt(opt){ const d=$("#dlg"); if(!d) return; d.classList.remove("tast"); ["top","bottom","height","max-height","transform"].forEach(k=>d.style.removeProperty(k)); const db0=d.querySelector(":scope>.db"), nurText=!db0||![...db0.querySelectorAll("*")].some(e=>!e.matches("p,b,i,em,strong,small,br,span,a,code,q"));   /* Rückfrage = nur Text */
  const ja=IOS_BLATT&&blHandy()&&!(opt&&opt.blatt===false)&&(!!(opt&&opt.blatt)||!!d.querySelector(".db input:not([type=hidden]):not([type=checkbox]),.db textarea")||!nurText);
  d.classList.remove("bl-voll","bl-waechst"); d.style.removeProperty("height");
  d.classList.toggle("blatt",ja); d.classList.toggle("bl-nur",ja&&!(opt&&opt.blatt)&&!d.querySelector(".db input:not([type=hidden]):not([type=checkbox]):not([type=range]),.db textarea")); d.classList.toggle("bl-fit",ja&&!d.querySelector(".db input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]),.db textarea"));   /* ohne Eingabefeld: nur so hoch wie der Inhalt (Max 17.12.2026) */
  blattSperre(ja); if(!ja){ d.classList.remove("ios-auto"); return; } const h=d.querySelector(":scope>h2"); if(!h||d.querySelector(":scope>.bl-kopf")) return;
  const haupt=dlgHaupt();
  h.insertAdjacentHTML("beforebegin",`<div class="bl-kopf"><span class="bl-griff"></span><button type="button" class="bl-x" data-act="cancel" aria-label="Schließen">${icon("close")}</button><b>${esc(h.textContent)}</b>${haupt?`<button type="button" class="bl-ok" data-act="dlgHaupt" aria-label="${esc(haupt.textContent.trim())}" title="${esc(haupt.textContent.trim())}">${icon("check")}</button>`:"<span></span>"}</div>`);
  dlgBlattDa(); dlgBereit(); blattZiehen(d,()=>closeOverlays()); blattAuto(d); if(window.elioSnackPlatz) requestAnimationFrame(window.elioSnackPlatz); const da=d.querySelector(":scope>.da"); if(da&&!da._blBeob){ da._blBeob=new MutationObserver(()=>dlgBlattDa()); da._blBeob.observe(da,{childList:true}); } }
/* Alte Formulare im Blatt automatisch als Irrgang-Blatt (Max 17.12.2026: „1–7 alle“): aufeinanderfolgende Felder werden zu einer Gruppe
   (Dock-Fläche, Kontur, Trennlinien), Beschriftung klein oben, Listen als Gruppe, 22 pt zwischen Gruppen. Eigene iOS-Formulare (.ios-form/.ios-grp) bleiben unberührt.
   Felder, die später dazukommen (z. B. „Weitere Nummer“, Kundenart umschalten), werden über einen Beobachter nachgezogen. */
const BA_FELDIG=el=>el.nodeType===1&&(el.matches(".tf,.kd-tels")||(el.tagName==="DIV"&&!el.matches(".ios-agrp,.list,.seg,.lbl")&&el.children.length>0&&[...el.children].every(c=>c.matches(".tf,input[type=hidden]"))&&el.querySelector(".tf")));
function blattAuto(d){ const db=d.querySelector(":scope>.db"); if(!db) return; if(db.querySelector(".ios-form,.ios-grp:not(.ios-agrp),.ios-haupt")){ d.classList.remove("ios-auto"); return; }
  d.classList.add("ios-auto"); const lauf=()=>{ if(!d.classList.contains("ios-auto")||!d.classList.contains("blatt")) return; if(db._baBeob) db._baBeob.disconnect();
    db.querySelectorAll(".ios-agrp").forEach(g=>{ if([...g.children].some(c=>!BA_FELDIG(c)&&!c.matches("input[type=hidden]"))) g.replaceWith(...g.children); });
    const eltern=new Set([db,...db.querySelectorAll("div")].filter(e=>!e.closest(".ios-agrp,.kd-tels")&&!BA_FELDIG(e)&&[...e.children].some(BA_FELDIG)));
    eltern.forEach(e=>{ let run=[]; const zu=()=>{ if(run.length){ const g=document.createElement("div"); g.className="ios-agrp"; run[0].before(g); run.forEach(x=>g.appendChild(x)); } run=[]; };
      [...e.children].forEach(c=>{ if(BA_FELDIG(c)) run.push(c); else if(!(c.matches("input[type=hidden]")&&run.length)) zu(); }); zu(); e.classList.add("ios-stapel"); });
    if(db._baBeob) db._baBeob.observe(db,{childList:true,subtree:true}); };
  lauf(); if(!db._baBeob){ let t=0; db._baBeob=new MutationObserver(()=>{ clearTimeout(t); t=setTimeout(lauf,0); }); db._baBeob.observe(db,{childList:true,subtree:true}); } }
function dlgBereit(){ const d=$("#dlg"), k=d&&d.querySelector(".bl-ok:not(.bl-rechts)"); if(!k) return; const f=d.querySelector('.db input[type=text]:not([readonly]),.db input:not([type]),.db textarea'); k.classList.toggle("bereit",!f||!!String(f.value||"").trim()); }
document.addEventListener("input",e=>{ if(e.target.closest&&e.target.closest("#dlg.blatt")) dlgBereit(); });
/* Wischen zum Schließen (iPhone): Blatt folgt dem Finger am Kopf, federt zurück oder geht zu */
function blattZiehen(el,zu){ if(el._zieh) return; el._zieh=1; let y0=0,dy=0,an=false,ausInhalt=false,ent=false,spur=[],tm=0;
  /* Blatt nur so hoch wie der Inhalt (bl-fit): am Griff/Kopf nach oben ziehen lässt es mitwachsen, Loslassen rastet ganz oben ein (Max 17.12.2026, wie Apple) */
  let wachs=false,h0=0,hMax=0;
  /* wie Apple (Max 17.12.2026): Kopf bleibt fest; gezogen wird am Kopf oder im Inhalt, wenn der ganz oben steht. Entscheidend ist der Schwung beim Loslassen
     (letzte ~100 ms), nicht der Mittelwert über den ganzen Zug – sonst federte ein kurzer, schneller Wisch wieder hoch („ploppt wieder auf“) */
  const sc=()=>el.querySelector(":scope>.db,:scope>.b2-in"), aufraeumen=()=>{ clearTimeout(tm); el.style.removeProperty("transform"); el.style.removeProperty("transition"); };
  el.addEventListener("touchstart",e=>{ if(e.touches.length!==1||!(el.classList.contains("blatt")||el.classList.contains("blatt2"))||el.hidden) return;
    const imKopf=!!e.target.closest(".bl-kopf"); if(imKopf&&e.target.closest("button")) return;
    const s=sc(), ta=e.target.closest("textarea"); ausInhalt=!imKopf; if(ausInhalt&&(!s||s.scrollTop>0||e.target.closest(".ios-menu-w,.bl-kein-zug")||(ta&&ta.scrollHeight>ta.clientHeight+2))) return;
    aufraeumen(); an=true; ent=!ausInhalt; y0=e.touches[0].clientY; dy=0; spur=[[Date.now(),y0]];
    wachs=imKopf&&el.classList.contains("bl-fit")&&!el.classList.contains("bl-voll"); if(wachs){ h0=el.offsetHeight; hMax=parseFloat(getComputedStyle(el).maxHeight)||innerHeight; if(hMax-h0<8) wachs=false; } },{passive:true});
  el.addEventListener("touchmove",e=>{ if(!an) return; const y=e.touches[0].clientY; dy=y-y0;
    if(!ent){ if(Math.abs(dy)<6) return; const s=sc(); if(dy<0||(s&&s.scrollTop>0)){ an=false; return; } ent=true; y0=y; dy=0; }
    spur.push([Date.now(),y]); if(spur.length>8) spur.shift();
    if(wachs&&dy<0){ const roh=h0-dy, h=roh<=hMax?roh:hMax+(roh-hMax)/6; el.style.setProperty("transition","none","important"); el.style.removeProperty("transform"); el.classList.add("bl-waechst"); el.style.setProperty("height",h+"px","important"); e.preventDefault(); return; }
    if(wachs&&el.style.height){ el.style.removeProperty("height"); el.classList.remove("bl-waechst"); }
        const v=dy>0?dy:dy/6; el.style.setProperty("transition","none","important"); el.style.setProperty("transform",`translate3d(0,${v}px,0)`,"important"); e.preventDefault(); },{passive:false});
  const ende=()=>{ if(!an) return; an=false; if(!ent) return; const jetzt=Date.now(), neu=spur[spur.length-1]; let alt=spur.find(p=>neu[0]-p[0]<=120)||spur[0]; if(alt===neu&&spur.length>1) alt=spur[spur.length-2];
    const v=jetzt-neu[0]>150?0:(neu[1]-alt[1])/Math.max(16,neu[0]-alt[0]);   /* vor dem Loslassen angehalten ⇒ kein Schwung */   /* px/ms beim Loslassen */
    if(wachs&&dy<0){ const hoch=-dy>40||v<-.3; el.style.setProperty("transition","height .32s cubic-bezier(.32,.72,0,1)","important"); el.style.setProperty("height",(hoch?hMax:h0)+"px","important");
      tm=setTimeout(()=>{ if(hoch) el.classList.add("bl-voll"); el.classList.remove("bl-waechst"); el.style.removeProperty("height"); el.style.removeProperty("transition"); },330); return; }
    el.style.setProperty("transition","transform .3s cubic-bezier(.32,.72,0,1)","important");
    if(dy>Math.min(100,el.offsetHeight*.2)||(v>.3&&dy>12)){ el.style.setProperty("transform","translate3d(0,110%,0)","important"); tm=setTimeout(()=>{ zu(); aufraeumen(); },280); }
    else { el.style.setProperty("transform","translate3d(0,0,0)","important"); tm=setTimeout(aufraeumen,320); } };
  el.addEventListener("touchend",ende); el.addEventListener("touchcancel",ende); }
function dlgBlattDa(){ const d=$("#dlg"), haupt=dlgHaupt(), k=d.querySelector(".bl-ok"); if(k&&haupt){ const t=haupt.textContent.trim(); k.setAttribute("aria-label",t); k.title=t; }
  const da=d.querySelector(":scope>.da"); if(da){ const rest=[...da.querySelectorAll("button")].filter(b=>b!==haupt&&b.dataset.act!=="cancel"); da.classList.toggle("bl-leer",!rest.length); if(haupt) haupt.classList.add("bl-weg"); da.querySelectorAll('[data-act="cancel"]').forEach(b=>b.classList.add("bl-weg")); } }
/* Kleines Menü direkt an einer Formularzeile (iPhone, wie Apples ⌃⌄-Menüs) – eigene Ebene über dem Blatt, Tippen daneben schließt nur das Menü */
function iosMenu(r,items){ document.querySelector(".ios-menu-w")?.remove(); const w=document.createElement("div"); w.className="ios-menu-w";
  w.innerHTML=`<div class="ios-menu menu" role="menu">${items.map((i,n)=>`<button type="button" class="mi${i.an?" an":""}" role="menuitemradio" aria-checked="${!!i.an}" data-n="${n}">${i.farbe?`<i class="kal-wd" style="background:${i.farbe}"></i>`:""}<span>${esc(i.t)}</span></button>`).join("")}</div>`;
  document.body.appendChild(w); const m=w.firstElementChild, h=m.offsetHeight, bw=m.offsetWidth;
  m.style.left=Math.max(8,Math.min(innerWidth-bw-8,r.right-bw))+"px"; m.style.top=(r.bottom+6+h<innerHeight-8?r.bottom+6:Math.max(8,r.top-h-6))+"px";
  w.addEventListener("click",e=>{ e.stopPropagation(); const b=e.target.closest("[data-n]"); w.remove(); if(b){ const it=items[+b.dataset.n]; if(it&&it.fn) it.fn(); } }); }
/* Zweites Blatt über einem Blatt (iPhone, wie Apple: „Eingeladene hinzufügen“ über „Neu“) – das untere rutscht leicht nach hinten */
function blatt2Auf(titel,html,okText,ok,abbr){ blatt2Zu(); const d=$("#dlg"); if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); d.classList.add("hinten");
  const b=document.createElement("div"); b.className="blatt2"; b.setAttribute("role","dialog"); b.setAttribute("aria-label",titel);
  b.innerHTML=`<div class="bl-kopf"><span class="bl-griff"></span><button type="button" class="bl-x" data-b2="x" aria-label="Abbrechen">${icon("close")}</button><b>${esc(titel)}</b><button type="button" class="bl-ok" data-b2="ok" aria-label="${esc(okText||"Fertig")}" title="${esc(okText||"Fertig")}">${icon("check")}</button></div><div class="b2-in">${html}</div>`;
  const hg=document.createElement("div"); hg.className="blatt2-hg"; document.body.appendChild(hg);
  document.body.appendChild(b); b._ok=ok; b._abbr=abbr; blattZiehen(b,()=>{ blatt2Zu(); if(abbr) abbr(); });
  b.addEventListener("click",e=>{ const k=e.target.closest("[data-b2]"); if(!k) return; e.stopPropagation(); const f=k.dataset.b2==="ok"?b._ok:b._abbr; blatt2Zu(); if(f) f(); }); }
let BL_SPERRE=null;
function blattSperre(an){ const b=document.body; if(an&&!BL_SPERRE){ BL_SPERRE={y:scrollY}; Object.assign(b.style,{position:"fixed",top:`-${BL_SPERRE.y}px`,left:"0",right:"0",width:"100%"}); }
  else if(!an&&BL_SPERRE){ const y=BL_SPERRE.y; BL_SPERRE=null; ["position","top","left","right","width"].forEach(k=>b.style.removeProperty(k)); scrollTo(0,y); } }
function blatt2Zu(){ document.querySelectorAll(".blatt2,.blatt2-hg").forEach(x=>x.remove()); $("#dlg")?.classList.remove("hinten"); }
/* Tastatur auf dem iPhone (Max 17.12.2026: Blatt rutschte unter die Tastatur, Seite schob sich unter die Statusleiste):
   wie bei Elio den sichtbaren Bereich nehmen – Blatt füllt dann genau die Fläche zwischen Statusleiste und Tastatur, per transform verschoben */
/* Ruhige Tastatur (Max 17.12.2026: „es wackelt alles“): das Blatt bewegt sich NICHT mehr. Es ist immer volle Höhe;
   die Tastatur legt sich darüber, unten kommt nur Platz zum Weiterscrollen dazu (--tast). Damit iOS beim Antippen
   eines Feldes nicht die ganze Seite verschiebt, wird das Feld im Moment des Fokussierens kurz nach oben gesetzt
   (bewährter Kniff aus react-aria) und danach selbst im Blatt sichtbar gescrollt. */
const BL_SEL="#dlg.blatt:not([hidden]),.blatt2", BL_FELD="input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=date]):not([type=time]):not([type=datetime-local]):not([type=month]),textarea";
function blFokus(t){ if(!t) return; t.style.transform="translateY(-2000px)"; t.focus({preventScroll:true}); requestAnimationFrame(()=>{ t.style.transform=""; }); setTimeout(blSicht,380); }
function blSicht(){ const ae=document.activeElement, d=ae&&ae.closest&&ae.closest(BL_SEL); if(!d) return; const vv=window.visualViewport, unten=(vv?vv.height+(vv.offsetTop||0):innerHeight)-16;
  const r=ae.getBoundingClientRect(), kopf=d.querySelector(".bl-kopf"), oben=(kopf?kopf.getBoundingClientRect().bottom:0)+8;
  const s=d.querySelector(":scope>.db,:scope>.b2-in")||d;
  if(r.bottom>unten) s.scrollBy({top:r.bottom-unten,behavior:"smooth"}); else if(r.top<oben) s.scrollBy({top:r.top-oben,behavior:"smooth"}); }
function dlgVP(){ const vv=window.visualViewport; if(!vv) return; const k=Math.max(0,Math.round(innerHeight-vv.height));
  document.querySelectorAll(BL_SEL).forEach(d=>d.style.setProperty("--tast",k+"px")); if(k) setTimeout(blSicht,30);
  if((vv.offsetTop||0)>0&&document.querySelector(BL_SEL)&&scrollY) scrollTo(0,0); }
if(window.visualViewport) visualViewport.addEventListener("resize",dlgVP);
let BL_T0=null; document.addEventListener("touchstart",e=>{ const p=e.touches[0]; BL_T0=p?{x:p.clientX,y:p.clientY}:null; },{capture:true,passive:true});
document.addEventListener("touchend",e=>{ const t=e.target, p=e.changedTouches&&e.changedTouches[0]; if(p&&BL_T0&&Math.hypot(p.clientX-BL_T0.x,p.clientY-BL_T0.y)>10) return;   /* gezogen statt getippt: kein Fokus */
  if(!IOS_BLATT||!t||!t.matches||!t.matches(BL_FELD)||!t.closest(BL_SEL)||document.activeElement===t||t.readOnly||t.disabled) return;
  e.preventDefault(); blFokus(t); },{capture:true,passive:false});
/* Seite dahinter: nichts darf mitscrollen, nur das Blatt selbst */
let BL_LY=0; document.addEventListener("touchstart",e=>{ if(e.touches[0]) BL_LY=e.touches[0].clientY; },{capture:true,passive:true});
document.addEventListener("touchmove",e=>{ if(!IOS_BLATT||!document.querySelector(BL_SEL)||!e.touches[0]) return; const y=e.touches[0].clientY, dy=y-BL_LY; BL_LY=y;
  const t=e.target; if(!t.closest||!t.closest(BL_SEL+",.ios-menu-w")){ e.preventDefault(); return; }
  /* im Blatt: nur scrollen lassen, wenn das nächste scrollbare Element in diese Richtung noch Platz hat – sonst gibt iOS den Zug an die Seite dahinter weiter (Max 17.12.2026) */
  let n=t; while(n&&n!==document.body&&!(n.matches&&n.matches(BL_SEL))){ if(n.scrollHeight>n.clientHeight+1&&/(auto|scroll)/.test(getComputedStyle(n).overflowY)) break; n=n.parentElement; }
  if(!n||n===document.body||(n.matches&&n.matches(BL_SEL))){ e.preventDefault(); return; }
  if((dy>0&&n.scrollTop<=0)||(dy<0&&n.scrollTop+n.clientHeight>=n.scrollHeight-1)) e.preventDefault(); },{passive:false});
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('#dlg [data-act="dlgHaupt"]'); if(!b) return; e.stopPropagation(); e.preventDefault(); const h=dlgHaupt(); if(h) h.click(); },true);
/* ===== Blatt-Stapel (Max 18.12.2026: „das soll in den Blättern weitergehen“) =====
   Unterseiten öffnen IM selben Blatt: Inhalt schiebt sich von rechts hinein, oben links wird das X zum Zurück-Pfeil,
   ganz oben schließt das X wieder. Jede Seite ist eine Funktion, die ihren Inhalt neu baut (frischer Stand beim Zurückgehen).
   blattStart(titel,f) öffnet das Blatt mit der ersten Seite, blattSeite(titel,f) legt eine Seite oben drauf. */
let BL_ST=[];
function blattStapelAn(){ const d=document.getElementById("dlg"); return !!(d&&!d.hidden&&d.dataset.stapel==="1"); }
function blattStart(titel,f,rechts){ BL_ST=[{titel,f,rechts}]; dialog(titel,`<div class="bl-seite">${f()}</div>`,"",{blatt:true}); const d=document.getElementById("dlg"); if(d) d.dataset.stapel="1"; blattKopfSetzen(); }
function blattSeite(titel,f){ if(!blattStapelAn()){ blattStart(titel,f); return; } const sc=document.querySelector("#dlg .db"); if(BL_ST.length) BL_ST[BL_ST.length-1].scroll=sc?sc.scrollTop:0;
  BL_ST.push({titel,f}); blattZeigen(1); }
function blattZurueck(){ if(BL_ST.length<2){ closeOverlays(); return; } BL_ST.pop(); blattZeigen(-1); }
function blattErsetzen(titel,f,rechts){ if(!blattStapelAn()){ blattStart(titel,f,rechts); return; } BL_ST[BL_ST.length-1]={titel,f,rechts}; blattZeigen(0); }
function blattZeigen(r){ const d=document.getElementById("dlg"), sc=d&&d.querySelector(".db"); if(!sc) return; const S=BL_ST[BL_ST.length-1];
  sc.innerHTML=`<div class="bl-seite${r>0?" bl-rein":r<0?" bl-zurueck":""}">${S.f()}</div>`; if(sc.querySelector(".evi")) taWachsen(sc); sc.scrollTop=r<0?(S.scroll||0):0; blattKopfSetzen(); }
function blattKopfSetzen(){ const d=document.getElementById("dlg"); if(!d) return; const S=BL_ST[BL_ST.length-1]; if(!S) return; const tief=BL_ST.length>1;
  const t=d.querySelector(".bl-kopf b")||d.querySelector(":scope>h2"); if(t) t.textContent=S.titel;
  /* optionaler Knopf oben rechts (S.rechts={act,n,icon,t}), z. B. Pfeil „Weiter“ zum nächsten Abschnitt */
  const kopf=d.querySelector(".bl-kopf"); if(kopf){ const alt=kopf.querySelector(".bl-rechts"), r=S.rechts;
    if(r){ const h=`<button type="button" class="bl-ok bereit bl-rechts" data-act="${r.act}"${r.n!=null?` data-n="${r.n}"`:""} aria-label="${esc(r.t)}" title="${esc(r.t)}">${icon(r.icon||"check")}</button>`;
      if(alt) alt.outerHTML=h; else { const l=kopf.lastElementChild; if(l&&l.tagName==="SPAN"&&!l.classList.contains("bl-griff")) l.outerHTML=h; else kopf.insertAdjacentHTML("beforeend",h); } }
    else if(alt) alt.outerHTML="<span></span>"; }
  const x=d.querySelector(".bl-kopf .bl-x"); if(x){ x.dataset.act=tief?"blZurueck":"cancel"; x.setAttribute("aria-label",tief?"Zurück":"Schließen"); x.innerHTML=icon(tief?"back":"close"); x.classList.toggle("bl-zur",tief); }
  else { let z=d.querySelector(":scope>.bl-zurk"); if(tief&&!z){ d.querySelector(".db").insertAdjacentHTML("beforebegin",`<button type="button" class="btn-text bl-zurk" data-act="blZurueck">${icon("back")}<span>Zurück</span></button>`); } else if(!tief&&z) z.remove(); } }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="blZurueck"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); blattZurueck(); },true);
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&blattStapelAn()&&BL_ST.length>1){ e.preventDefault(); e.stopImmediatePropagation(); blattZurueck(); } },true);
/* Inhalt der obersten Seite neu bauen, ohne Animation, Scrollstand bleibt (z. B. nach einer Änderung, die die Seite dahinter neu zeichnet) */
function blattAuffrischen(){ const d=document.getElementById("dlg"), sc=d&&d.querySelector(".db"); const S=BL_ST[BL_ST.length-1]; if(!sc||!S) return; const y=sc.scrollTop, a=document.activeElement, id=a&&sc.contains(a)&&a.id;
  sc.innerHTML=`<div class="bl-seite">${S.f()}</div>`; if(sc.querySelector(".evi")) taWachsen(sc); sc.scrollTop=y; blattKopfSetzen(); if(id){ const e=document.getElementById(id); if(e) try{ e.focus({preventScroll:true}); }catch(x){} } }
/* System-Auswahlfelder am iPhone durch App-Menü ersetzen (Max: keine nativen select, keine doppelten Picker).
   Das <select> bleibt (für Speichern/Ereignisse) unsichtbar, davor steht ein Knopf mit dem gewählten Text. */
function selAlsMenue(root){ if(!root) return; root.querySelectorAll("select").forEach(s=>{ if(s.classList.contains("sel-weg")||s.closest(".kat-wahl")||s.closest(".ios-menu")) return;
  s.classList.add("sel-weg"); s.tabIndex=-1; const b=document.createElement("button"); b.type="button"; b.className="sel-feld"; b.innerHTML=`<span></span>${icon("chev")}`; s.insertAdjacentElement("afterend",b); selText(s,b); }); }
function selText(s,b){ const o=s.options[s.selectedIndex]; b.querySelector("span").textContent=o?(o.textContent||"").trim():""; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest(".sel-feld"); if(!b) return; const s=b.previousElementSibling; if(!s||s.tagName!=="SELECT"||s.disabled) return;
  e.preventDefault(); e.stopPropagation();
  iosMenu(b.getBoundingClientRect(),[...s.options].filter(o=>!o.disabled&&!o.dataset.ph).map(o=>({t:(o.textContent||"").trim()||"–",an:o.selected,fn:()=>{ s.value=o.value; selText(s,b); s.dispatchEvent(new Event("input",{bubbles:true})); s.dispatchEvent(new Event("change",{bubbles:true})); }}))); },true);
/* Textfelder wachsen mit dem Text, statt in sich zu scrollen (sonst rutscht Text unter die Beschriftung) */
function taWachsen(root){ if(!root) return; root.querySelectorAll("textarea").forEach(t=>{ t.style.height="auto"; t.style.height=Math.max(72,t.scrollHeight)+"px"; }); }
document.addEventListener("input",e=>{ const t=e.target; if(t&&t.tagName==="TEXTAREA"&&t.closest(".evi")){ t.style.height="auto"; t.style.height=Math.max(72,t.scrollHeight)+"px"; } });
