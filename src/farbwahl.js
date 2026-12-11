/* ===== Farbwähler für alle Apps (Max 11.12.2026: „systemweit solche Pop-ups, erst nur für Desktop“) =====
   Aufbau wie bei Claude: Reiter „Farben“ (Keine, Graureihe, 8 Farbtöne in 5 Stufen, eigene Farben) und „Eigene“
   (Farbfeld, Farbton-Regler, Pipette, Hex-Feld). Eigene Farben gelten für alle Apps auf dem Gerät (localStorage irrgang_farben).
   Nur am PC – Handy und iPad bekommen ein eigenes Konzept; dort bleiben die bisherigen Farbreihen.
   Aufruf: farbWahl({anker, wert:"#RRGGBB"|"", leer:"Keine"|null, ok:hex=>…})  – hex ist "" für „Keine“. */
const FW_GRAU=["#1B1B1F","#3C3D42","#5F6368","#868A91","#AEB1B7","#D3D5D9","#ECEDEF","#FFFFFF"];
/* Spalten: Rot, Orange, Gelb, Grün, Türkis, Blau, Violett, Pink – Zeilen: dunkel → hell */
const FW_STUFEN=[
  ["#991B1B","#9A3412","#92400E","#166534","#115E59","#1E40AF","#5B21B6","#9D174D"],
  ["#DC2626","#EA580C","#D97706","#16A34A","#0D9488","#2563EB","#7C3AED","#DB2777"],
  ["#EF4444","#F97316","#F59E0B","#22C55E","#14B8A6","#3B82F6","#8B5CF6","#EC4899"],
  ["#FCA5A5","#FDBA74","#FCD34D","#86EFAC","#5EEAD4","#93C5FD","#C4B5FD","#F9A8D4"],
  ["#FEE2E2","#FFEDD5","#FEF3C7","#DCFCE7","#CCFBF1","#DBEAFE","#EDE9FE","#FCE7F3"]];
const FW_NAMEN=["Rot","Orange","Gelb","Grün","Türkis","Blau","Violett","Pink"], FW_STNAMEN=["dunkel","kräftig","mittel","hell","sehr hell"];
let FW=null;
/* PC = Maus und kein Touch-Tablet (iPad meldet sich als Mac mit Touch) */
function farbWahlPC(){ try{ const ua=navigator.userAgent||""; if(/iPhone|iPad|Android|Mobile/i.test(ua)) return false; if(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1) return false;
  return matchMedia("(hover:hover) and (pointer:fine)").matches; }catch(e){ return false; } }
const fwHex=c=>{ const m=/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(c||"").trim()); if(!m) return ""; const h=m[1].length===3?m[1].replace(/./g,x=>x+x):m[1]; return "#"+h.toUpperCase(); };
function fwEigene(){ try{ const a=JSON.parse(localStorage.getItem("irrgang_farben")||"[]"); return Array.isArray(a)?a.map(fwHex).filter(Boolean).slice(-16):[]; }catch(e){ return []; } }
function fwEigeneSetzen(L){ try{ localStorage.setItem("irrgang_farben",JSON.stringify(L.slice(-16))); }catch(e){} }
function fwMerken(c){ c=fwHex(c); if(!c||FW_GRAU.includes(c)||FW_STUFEN.some(z=>z.includes(c))) return; fwEigeneSetzen([...fwEigene().filter(x=>x!==c),c]); }
/* Umrechnung Hex ↔ HSV (Farbfeld) und HSL (Dark Mode) */
function fwRgb(h){ h=fwHex(h)||"#000000"; return [1,3,5].map(i=>parseInt(h.substr(i,2),16)/255); }
const fwAusRgb=(r,g,b)=>"#"+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,"0")).join("").toUpperCase();
function fwHsv(h){ const [r,g,b]=fwRgb(h), mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn; let H=0;
  if(d){ H=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4; H*=60; if(H<0) H+=360; } return [H,mx?d/mx:0,mx]; }
function fwAusHsv(H,S,V){ const f=n=>{ const k=(n+H/60)%6; return V-V*S*Math.max(0,Math.min(k,4-k,1)); }; return fwAusRgb(f(5),f(3),f(1)); }
function fwHsl(h){ const [r,g,b]=fwRgb(h), mx=Math.max(r,g,b), mn=Math.min(r,g,b), L=(mx+mn)/2, d=mx-mn; let H=0, S=0;
  if(d){ S=d/(1-Math.abs(2*L-1)); H=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4; H*=60; if(H<0) H+=360; } return [H,S,L]; }
function fwAusHsl(H,S,L){ const a=S*Math.min(L,1-L), f=n=>{ const k=(n+H/30)%12; return L-a*Math.max(-1,Math.min(k-3,9-k,1)); }; return fwAusRgb(f(0),f(8),f(4)); }
/* Dark Mode: gespeichert bleibt die echte Farbe (auch für Excel/PDF), angezeigt wird sie im Dunkeln gespiegelt –
   dunkle Schrift wird hell, helle Füllung wird dunkel getönt, Farbton bleibt. art = "text" oder "flaeche". */
function fwDunkel(c,art){ c=fwHex(c); if(!c) return ""; const [H,S,L]=fwHsl(c);
  if(art==="text"&&L<.5) return fwAusHsl(H,S,.5+(.5-L)*.75); if(art!=="text"&&L>.5) return fwAusHsl(H,S*.85,.5-(L-.5)*.75); return c; }

function fwFeld(c,akt,eigen){ const n=FW_GRAU.indexOf(c), z=FW_STUFEN.findIndex(r=>r.includes(c)), t=n>=0?(n===0?"Schwarz":n===7?"Weiß":"Grau "+n):z>=0?FW_NAMEN[FW_STUFEN[z].indexOf(c)]+" "+FW_STNAMEN[z]:c;
  return `<button type="button" class="fw-sw${eigen?" eigen":""}" data-fw="wahl" data-v="${c}" style="--c:${c}" aria-pressed="${c===akt}" title="${t}${eigen?" (Rechtsklick entfernt)":""}" aria-label="${t}"></button>`; }
function fwFarbenHTML(){ const akt=FW.wert, E=fwEigene().slice().reverse();
  return (FW.leer?`<button type="button" class="fw-leer" data-fw="wahl" data-v="" aria-pressed="${!akt}"><i></i><span>${FW.leer}</span></button>`:"")+
    `<div class="fw-g">${FW_GRAU.map(c=>fwFeld(c,akt)).join("")}</div><div class="fw-g fw-st">${FW_STUFEN.flat().map(c=>fwFeld(c,akt)).join("")}</div>`+
    `<div class="fw-t">Eigene Farben</div><div class="fw-g">${E.map(c=>fwFeld(c,akt,1)).join("")}<button type="button" class="fw-sw fw-plus" data-fw="tab" data-t="e" title="Eigene Farbe hinzufügen" aria-label="Eigene Farbe hinzufügen"><svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg></button></div>`; }
function fwEigeneHTML(){ const pip=typeof window.EyeDropper==="function";
  return `<div class="fw-sv"><i class="fw-svk"></i></div><div class="fw-hue"><i class="fw-huek"></i></div>
    <div class="fw-zeile">${pip?`<button type="button" class="fw-pip" data-fw="pip" title="Farbe vom Bildschirm aufnehmen" aria-label="Pipette"><svg viewBox="0 0 24 24"><path d="M14.5 5.5l4 4M17 3.5a2.1 2.1 0 0 1 3 3L17.5 9 15 6.5z"/><path d="M15.5 8.5L7 17l-3 1 1-3 8.5-8.5"/></svg></button>`:""}<span class="fw-vor"></span><input class="fw-hex" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Hex-Wert"></div>
    <div class="fw-kn"><button type="button" class="fw-tx" data-fw="tab" data-t="f">Abbrechen</button><button type="button" class="fw-ok" data-fw="ok">Übernehmen</button></div>`; }
function fwMalen(){ const p=FW&&FW.el; if(!p) return; p.querySelectorAll(".fw-tabs button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.t===FW.tab)));
  const k=p.querySelector(".fw-k"); k.className="fw-k fw-"+FW.tab; k.innerHTML=FW.tab==="f"?fwFarbenHTML():fwEigeneHTML(); if(FW.tab==="e") fwEigeneZeigen(true); fwPlatz(); }
function fwEigeneZeigen(hexNeu){ const p=FW.el, [H,S,V]=FW.hsv, c=fwAusHsv(H,S,V), sv=p.querySelector(".fw-sv"); if(!sv) return;
  sv.style.setProperty("--h",`hsl(${H} 100% 50%)`); p.querySelector(".fw-svk").style.cssText=`left:${S*100}%;top:${(1-V)*100}%;background:${c}`;
  p.querySelector(".fw-huek").style.left=(H/360*100)+"%"; p.querySelector(".fw-vor").style.background=c; if(hexNeu){ const i=p.querySelector(".fw-hex"); if(i) i.value=c; } }
function fwPlatz(){ const p=FW&&FW.el; if(!p) return; const r=FW.anker&&FW.anker.isConnected?FW.anker.getBoundingClientRect():FW.r||{left:innerWidth/2,right:innerWidth/2,top:innerHeight/2,bottom:innerHeight/2};
  FW.r={left:r.left,right:r.right,top:r.top,bottom:r.bottom}; const w=p.offsetWidth, h=p.offsetHeight, rand=8;
  let left=Math.min(Math.max(rand,r.left),innerWidth-w-rand), top=r.bottom+6; if(FW.oben||top+h>innerHeight-rand) top=r.top-h-6; if(top<rand) top=Math.max(rand,Math.min(innerHeight-h-rand,r.bottom+6));
  p.style.left=left+"px"; p.style.top=top+"px"; }
function farbWahl(o){ farbWahlZu(); const wert=fwHex(o.wert);
  FW={...o,wert,tab:"f",hsv:fwHsv(wert||"#2563EB")};
  const bg=document.createElement("div"); bg.id="fwBg"; const p=document.createElement("div"); p.id="fwPop"; p.className="fw"; p.setAttribute("role","dialog"); p.setAttribute("aria-label","Farbe wählen");
  p.innerHTML=`<div class="fw-tabs"><button type="button" data-fw="tab" data-t="f">Farben</button><button type="button" data-fw="tab" data-t="e">Eigene</button></div><div class="fw-k"></div>`;
  document.body.append(bg,p); FW.el=p; FW.bg=bg;
  /* Klicks bleiben im Farbwähler – sonst schließt der Klick daneben auch Dialog oder Menü darunter */
  bg.addEventListener("pointerdown",e=>e.preventDefault()); bg.addEventListener("click",e=>{ e.stopPropagation(); farbWahlZu(); }); bg.addEventListener("contextmenu",e=>{ e.preventDefault(); farbWahlZu(); });
  p.addEventListener("mousedown",e=>{ if(!e.target.closest("input")) e.preventDefault(); });
  p.addEventListener("click",fwKlick); p.addEventListener("pointerdown",fwZieh);
  p.addEventListener("contextmenu",e=>{ const t=e.target.closest(".fw-sw.eigen"); if(!t) return; e.preventDefault(); fwEigeneSetzen(fwEigene().filter(x=>x!==t.dataset.v)); fwMalen(); });
  p.addEventListener("input",e=>{ if(!e.target.classList.contains("fw-hex")) return; const c=fwHex(e.target.value); if(c){ FW.hsv=fwHsv(c); fwEigeneZeigen(false); } });
  p.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.classList.contains("fw-hex")){ e.preventDefault(); fwOk(); } });
  fwMalen(); }
function farbWahlZu(){ if(!FW) return; const f=FW; FW=null; f.el&&f.el.remove(); f.bg&&f.bg.remove(); if(f.zu) try{ f.zu(); }catch(e){} }
function fwFertig(c){ const ok=FW&&FW.ok; farbWahlZu(); if(ok) ok(c); }
function fwOk(){ const i=FW.el.querySelector(".fw-hex"), c=fwHex(i&&i.value)||fwAusHsv(...FW.hsv); fwMerken(c); fwFertig(c); }
async function fwKlick(e){ e.stopPropagation(); const t=e.target.closest("[data-fw]"); if(!t||!FW) return; const a=t.dataset.fw;
  if(a==="tab"){ FW.tab=t.dataset.t; fwMalen(); if(FW.tab==="e"){ const i=FW.el.querySelector(".fw-hex"); if(i){ i.focus(); i.select(); } } return; }
  if(a==="wahl"){ fwFertig(fwHex(t.dataset.v)); return; }
  if(a==="ok"){ fwOk(); return; }
  if(a==="pip"){ try{ const r=await new window.EyeDropper().open(); const c=fwHex(r&&r.sRGBHex); if(c&&FW){ FW.hsv=fwHsv(c); fwEigeneZeigen(true); } }catch(_){} } }
function fwZieh(e){ const f=e.target.closest(".fw-sv,.fw-hue"); if(!f||!FW||e.button) return; e.preventDefault(); const hue=f.classList.contains("fw-hue");
  const zu=ev=>{ const r=f.getBoundingClientRect(), x=Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width)), y=Math.max(0,Math.min(1,(ev.clientY-r.top)/r.height));
    if(hue) FW.hsv=[Math.min(x*360,359.9),FW.hsv[1],FW.hsv[2]]; else FW.hsv=[FW.hsv[0],x,1-y]; fwEigeneZeigen(true); };
  zu(e); try{ f.setPointerCapture(e.pointerId); }catch(_){}
  const mv=ev=>zu(ev), up=()=>{ f.removeEventListener("pointermove",mv); f.removeEventListener("pointerup",up); f.removeEventListener("pointercancel",up); };
  f.addEventListener("pointermove",mv); f.addEventListener("pointerup",up); f.addEventListener("pointercancel",up); }
addEventListener("keydown",e=>{ if(FW&&e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); farbWahlZu(); } },true);
addEventListener("resize",()=>{ if(FW) fwPlatz(); });
