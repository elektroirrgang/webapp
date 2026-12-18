/* ===== App-Ebene (Max 18.12.2026) =====
   Am iPhone hat jede App auf dem Home-Bildschirm ihren eigenen Speicher, getrennt von Safari. Springt die Übersicht per Link in die
   Gebäudetechnik (/echeck/), öffnet iOS das im Safari-Fenster mit fremdem Speicher – dort fehlen Daten und Anmeldung
   (Aufkleber „UV OG“ von Birgit Richter war dort „Neuer Aufkleber“). Deshalb öffnet eine installierte App am iPhone die anderen Apps
   als Vollbild-Ebene (iframe, gleiche Adresse = gleicher Speicher, gleiche Anmeldung). Keine Neuinstallation nötig.
   Elternseite: appSprung(url) statt location.href, Links auf andere Apps werden abgefangen.
   In der Ebene (Fenstername irrgang-ebene:<oben>:<unten>): Ränder wie am Gerät, Zurück-Pfeil ganz oben führt zur App darunter. */
const EBENE_PRE="irrgang-ebene:";
const IN_EBENE=String(window.name||"").indexOf(EBENE_PRE)===0;
const EBENE_APPS=["uebersicht","echeck","evse","baustelle"];
const ebeneApp=p=>{ const m=String(p||"").match(/^\/([a-z]+)\//); return m&&EBENE_APPS.includes(m[1])?m[1]:""; };
const EBENE_HIER=ebeneApp(location.pathname);
function ebeneMoeglich(){ if(IN_EBENE||window.parent!==window) return false;
  const iphone=/iPhone/.test(navigator.userAgent||""); let app=navigator.standalone===true;
  try{ app=app||matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches; }catch(e){}
  return iphone&&app; }
/* Ziel einer Adresse: andere App derselben Seite? */
function ebeneZiel(url){ try{ const u=new URL(url,location.href); if(u.origin!==location.origin) return null; const a=ebeneApp(u.pathname); return a&&a!==EBENE_HIER?{u,a}:null; }catch(e){ return null; } }
function appSprung(url){
  if(IN_EBENE){ const z=ebeneZiel(url); if(z){ try{ parent.postMessage({irrgangEbene:"sprung",url:z.u.href},location.origin); return; }catch(e){} } location.href=url; return; }
  if(!ebeneMoeglich()||!ebeneZiel(url)){ location.href=url; return; }
  ebeneAuf(new URL(url,location.href).href); }
function ebeneRand(){ const p=document.createElement("div"); p.style.cssText="position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)";
  document.body.appendChild(p); const s=getComputedStyle(p), r=[Math.round(parseFloat(s.paddingTop)||0),Math.round(parseFloat(s.paddingBottom)||0)]; p.remove(); return r; }
function ebeneAuf(href){ let e=document.getElementById("appEbene");
  const [o,u]=ebeneRand();
  if(e){ const f=e.querySelector("iframe"); if(f){ f.src=href; return; } e.remove(); }
  e=document.createElement("div"); e.id="appEbene";
  const f=document.createElement("iframe"); f.name=EBENE_PRE+o+":"+u; f.title="App"; f.setAttribute("allow","camera; microphone; geolocation; clipboard-read; clipboard-write; screen-wake-lock; fullscreen"); f.src=href;
  e.appendChild(f); document.body.appendChild(e); document.documentElement.classList.add("ebene-offen");
  requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add("da"))); }
function ebeneZu(dann){ const e=document.getElementById("appEbene"); if(!e){ dann&&dann(); return; }
  document.documentElement.classList.remove("ebene-offen"); e.classList.remove("da");
  setTimeout(()=>{ e.remove(); dann&&dann(); },320); }
if(!IN_EBENE){
  addEventListener("message",ev=>{ if(ev.origin!==location.origin||!ev.data||!ev.data.irrgangEbene) return; const d=ev.data;
    if(d.irrgangEbene==="zu"){ ebeneZu(); return; }
    if(d.irrgangEbene==="sprung"){ let u; try{ u=new URL(d.url,location.href); }catch(e){ return; } if(u.origin!==location.origin) return;
      if(ebeneApp(u.pathname)===EBENE_HIER){ ebeneZu(()=>{ if(u.hash&&u.hash!==location.hash) location.hash=u.hash; }); return; }
      ebeneAuf(u.href); } });
  /* Links auf andere Apps (Kundenseite → Verteiler, App-Liste …) */
  document.addEventListener("click",ev=>{ if(ev.defaultPrevented||ev.button||ev.metaKey||ev.ctrlKey||ev.shiftKey) return; const a=ev.target.closest&&ev.target.closest("a[href]"); if(!a||a.hasAttribute("download")) return;
    if(!ebeneMoeglich()||!ebeneZiel(a.getAttribute("href"))) return; ev.preventDefault(); appSprung(a.href); },true);
  const st=document.createElement("style");
  st.textContent="#appEbene{position:fixed;inset:0;z-index:2147483000;background:var(--surface,#131314);transform:translateX(100%);transition:transform .32s cubic-bezier(.2,.8,.2,1);box-shadow:-8px 0 24px rgba(0,0,0,.25)}"
    +"#appEbene.da{transform:none}#appEbene iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:var(--surface,#131314)}"
    +"html.ebene-offen,html.ebene-offen body{overflow:hidden!important;overscroll-behavior:none}";
  document.head.appendChild(st);
}
/* ---- in der Ebene ---- */
if(IN_EBENE){ (function(){ const n=String(window.name).split(":"), OBEN=+n[1]||0, UNTEN=+n[2]||0, doc=document;
  doc.documentElement.classList.add("standalone","in-ebene");
  /* Ränder: im iframe liefert iOS für env(safe-area-inset-*) 0 – die Werte der App darunter einsetzen (wie emu-geraet.js) */
  const ENV=/env\(\s*safe-area-inset-(top|bottom|left|right)\s*(?:,[^()]*)?\)/g, um=t=>t.replace(ENV,(m,s)=>(s==="top"?OBEN:s==="bottom"?UNTEN:0)+"px");
  function regeln(L,el){ for(let i=L.length-1;i>=0;i--){ const r=L[i]; try{ if(r.cssRules&&r.cssRules.length) regeln(r.cssRules,r); if(r.type===1&&r.style.cssText.indexOf("safe-area-inset")>=0){ const t=um(r.cssText); el.deleteRule(i); el.insertRule(t,i); } }catch(e){} } }
  function alle(){ const S=doc.styleSheets; for(let i=0;i<S.length;i++){ try{ if(!S[i]._ebene){ S[i]._ebene=1; regeln(S[i].cssRules,S[i]); } }catch(e){} } }
  alle(); doc.addEventListener("DOMContentLoaded",()=>{ alle(); new MutationObserver(alle).observe(doc.head,{childList:true}); }); addEventListener("load",alle);
  /* Zurück-Pfeil: ganz oben in der App führt er zur App darunter */
  doc.addEventListener("DOMContentLoaded",()=>{ const b=doc.getElementById("backBtn"); if(!b) return;
    /* Die App schaltet den Pfeil über b.hidden (oben = versteckt). Hier bleibt er sichtbar; versteckt sich die App ihn, heißt Tippen: zurück zur App darunter */
    const P=Object.getOwnPropertyDescriptor(HTMLElement.prototype,"hidden"); let appWeg=b.hidden;
    const zeigen=()=>P.set.call(b,appWeg&&doc.body.classList.contains("is-login"));
    Object.defineProperty(b,"hidden",{configurable:true,get:()=>appWeg,set:v=>{ appWeg=!!v; zeigen(); }}); zeigen();
    doc.addEventListener("click",ev=>{ if(!appWeg||!ev.target.closest||!ev.target.closest("#backBtn")) return; ev.stopImmediatePropagation(); ev.preventDefault(); try{ parent.postMessage({irrgangEbene:"zu"},location.origin); }catch(e){} },true); });
  /* Links in andere Apps laufen über die App darunter */
  doc.addEventListener("click",ev=>{ if(ev.defaultPrevented||ev.button) return; const a=ev.target.closest&&ev.target.closest("a[href]"); if(!a||a.hasAttribute("download")) return;
    if(!ebeneZiel(a.getAttribute("href"))) return; ev.preventDefault(); appSprung(a.href); },true);
})(); }
