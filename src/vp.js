/* ===== Seitenbereich (.vp, Aussehen in felder.css) – gemeinsam für Aufträge, Baustelle und die Stromkreise in Gebäudetechnik (Max 17.12.2026) ===== */
/* Seitenbereich rechts in der Breite ziehbar – wie der Seitenbereich bei Elio (Max 12.12.2026): Griff an der linken Kante,
   beim Drüberfahren/Ziehen färbt sich die Kante grau und läuft mit um die Rundung; Breite bleibt je Gerät gemerkt. */
const VP_W0=440;
function vpBreite(w){ const frei=innerWidth-(document.querySelector("#app > .narrow,.leg-ws")?300:0)-480; w=Math.max(360,Math.min(w,Math.max(360,frei),1100)); document.documentElement.style.setProperty("--vp-w",w+"px"); return w; }
(()=>{ let w=VP_W0; try{ w=+localStorage.getItem("vg_vpw")||VP_W0; }catch(e){} vpBreite(w); })();
addEventListener("resize",()=>{ let w=VP_W0; try{ w=+localStorage.getItem("vg_vpw")||VP_W0; }catch(e){} vpBreite(w); });
document.addEventListener("pointerdown",e=>{ const g=e.target.closest&&e.target.closest(".vp-griff"); if(!g||!matchMedia("(min-width:1024px)").matches) return; e.preventDefault(); const p=g.closest(".vp"); if(!p) return;
  try{ g.setPointerCapture(e.pointerId); }catch(_){} p.classList.add("zieht"); document.documentElement.classList.add("vp-zieht"); let w0=0;
  const mv=ev=>{ w0=vpBreite(Math.round(innerWidth-ev.clientX)); };
  const up=()=>{ g.removeEventListener("pointermove",mv); g.removeEventListener("pointerup",up); g.removeEventListener("pointercancel",up); p.classList.remove("zieht"); document.documentElement.classList.remove("vp-zieht"); if(w0) try{ localStorage.setItem("vg_vpw",w0); }catch(_){} };
  g.addEventListener("pointermove",mv); g.addEventListener("pointerup",up); g.addEventListener("pointercancel",up); });
/* Einblenden nur einmal: bleibt die Klasse stehen (Neuzeichnen per Morph), liefe die Animation nach dem Ziehen noch einmal */
document.addEventListener("animationend",e=>{ if(e.animationName==="vpEin"&&e.target.classList) e.target.classList.remove("ein"); });
