/* ===== Datumswähler für alle Apps (Max 16.12.2026: „wie der Farbwähler, der ist top“, Bugtest U17) =====
   Nur am PC (farbWahlPC) – iPhone und iPad behalten das Rad des Systems. Ersetzt das Pop-up des Browsers bei
   <input type="date|time|datetime-local|month">: Klick ins Feld öffnet unseren Wähler, ein Klick auf Tag/Monat/Minute übernimmt.
   Das Feld bleibt ein normales Eingabefeld (Wert ISO wie bisher, Tippen geht weiter) – kein Aufrufer muss etwas ändern.
   Nach der Auswahl: input + change am Feld, wie beim Browser. */
let DW=null;
const DW_MON=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const DW_WT=["Mo","Di","Mi","Do","Fr","Sa","So"];
const dwZ=n=>String(n).padStart(2,"0");
const dwIso=d=>`${d.getFullYear()}-${dwZ(d.getMonth()+1)}-${dwZ(d.getDate())}`;
const dwAus=s=>{ const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s||""); return m?new Date(+m[1],+m[2]-1,+m[3]):null; };
const dwGleich=(a,b)=>a&&b&&a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
const dwPc=()=>typeof farbWahlPC==="function"&&farbWahlPC();
/* Eingetipptes lesen: „18.12.2026“, „18.12.“, „18.12.26“, „morgen“ … bzw. „8“, „830“, „8:30“ */
function dwTextDatum(t){ t=String(t||"").trim().toLowerCase(); const h=new Date(); h.setHours(0,0,0,0);
  if(t==="heute") return h; if(t==="morgen"){ h.setDate(h.getDate()+1); return h; } if(t==="übermorgen"){ h.setDate(h.getDate()+2); return h; }
  const m=/^(\d{1,2})\.(\d{1,2})\.?(\d{2,4})?$/.exec(t); if(m){ let j=m[3]?+m[3]:h.getFullYear(); if(j<100) j+=2000; const d=new Date(j,+m[2]-1,+m[1]); return d.getMonth()===+m[2]-1?d:null; }
  return dwAus(t); }
function dwTextZeit(t){ t=String(t||"").trim().replace(/\s*uhr$/i,""); let m=/^(\d{1,2})[:.](\d{2})$/.exec(t)||/^(\d{1,2})(\d{2})$/.exec(t); if(!m&&/^\d{1,2}$/.test(t)) m=[0,t,"0"];
  if(!m) return ""; const h=+m[1], mi=+m[2]; return h<24&&mi<60?`${dwZ(h)}:${dwZ(mi)}`:""; }

function dwKalHTML(){ const a=DW.zeige, akt=DW.datum, heute=new Date(), min=dwAus(DW.feld.min), max=dwAus(DW.feld.max);
  const erst=new Date(a.getFullYear(),a.getMonth(),1), ab=new Date(erst); ab.setDate(1-((erst.getDay()+6)%7));
  const ende=new Date(a.getFullYear(),a.getMonth()+1,1), n=Math.ceil(Math.round((ende-ab)/864e5)/7)*7;
  let t=""; for(let i=0;i<n;i++){ const d=new Date(ab); d.setDate(ab.getDate()+i); const aus=(min&&d<min)||(max&&d>max);
    t+=`<button type="button" class="dw-t${d.getMonth()!==a.getMonth()?" fremd":""}${i%7>4?" we":""}${dwGleich(d,heute)?" heute":""}${dwGleich(d,akt)?" an":""}" data-dw="tag" data-v="${dwIso(d)}"${aus?" disabled":""} aria-label="${d.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}">${d.getDate()}</button>`; }
  const plus=(n,e)=>{ const d=new Date(); d.setHours(0,0,0,0); if(e==="j") d.setFullYear(d.getFullYear()+n); else d.setDate(d.getDate()+n); return dwIso(d); };
  return `<div class="dw-kopf"><b>${DW_MON[a.getMonth()]} ${a.getFullYear()}</b><button type="button" class="dw-pf" data-dw="mon" data-v="-1" aria-label="Voriger Monat" title="Voriger Monat"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" class="dw-pf" data-dw="mon" data-v="1" aria-label="Nächster Monat" title="Nächster Monat"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div>
    <div class="dw-g">${DW_WT.map(x=>`<div class="dw-wt">${x}</div>`).join("")}${t}</div>
    <div class="dw-chips"><button type="button" data-dw="tag" data-v="${plus(0)}">Heute</button><button type="button" data-dw="tag" data-v="${plus(1)}">Morgen</button><button type="button" data-dw="tag" data-v="${plus(7)}">In 1 Woche</button><button type="button" data-dw="tag" data-v="${plus(1,"j")}">In 1 Jahr</button></div>
    <input class="dw-in" data-dw-in="datum" placeholder="TT.MM.JJJJ" spellcheck="false" autocomplete="off" value="${akt?akt.toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric"}):""}" aria-label="Datum eintippen">`; }
function dwMonHTML(){ const j=DW.zeige.getFullYear(), m=/^(\d{4})-(\d{2})$/.exec(DW.feld.value||""), jetzt=new Date();
  return `<div class="dw-kopf"><b>${j}</b><button type="button" class="dw-pf" data-dw="jahr" data-v="-1" aria-label="Voriges Jahr" title="Voriges Jahr"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" class="dw-pf" data-dw="jahr" data-v="1" aria-label="Nächstes Jahr" title="Nächstes Jahr"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div>
    <div class="dw-mg">${DW_MON.map((n,i)=>`<button type="button" class="dw-t${m&&+m[1]===j&&+m[2]===i+1?" an":""}${jetzt.getFullYear()===j&&jetzt.getMonth()===i?" heute":""}" data-dw="monat" data-v="${j}-${dwZ(i+1)}">${n.slice(0,3)}</button>`).join("")}</div>`; }
/* Uhrzeit als Zifferblatt wie bei Google/Android (Max 16.12.2026: Variante B): oben große Stunde : Minute (Klick wechselt),
   außen 1–12, innen 13–00; Stunde tippen oder ziehen → Minuten (5er-Schritte, beim Ziehen minutengenau) → übernimmt. Eintippen geht weiter. */
const DW_R=96, DW_RI=62, DW_M=116;
function dwUhrHTML(){ const [h,m]=(DW.zeit||"08:00").split(":").map(Number), std=DW.modus!=="min";
  let z=""; const pos=(i,r)=>{ const w=i/12*2*Math.PI-Math.PI/2; return `left:${DW_M+r*Math.cos(w)}px;top:${DW_M+r*Math.sin(w)}px`; };
  if(std) for(let i=0;i<12;i++){ const a=i||12, b=i?i+12:0; z+=`<span style="${pos(i,DW_R)}" class="${h===a?"an":""}">${a}</span><span style="${pos(i,DW_RI)}" class="in${h===b?" an":""}">${dwZ(b)}</span>`; }
  else for(let i=0;i<12;i++) z+=`<span style="${pos(i,DW_R)}" class="${m===i*5?"an":""}">${dwZ(i*5)}</span>`;
  const w=std?(h%12)/12*360:m/60*360, r=std&&(h===0||h>12)?DW_RI:DW_R;
  return `<div class="dw-big"><button type="button" class="dw-z${std?" an":""}" data-dw="modus" data-v="std" aria-label="Stunde">${dwZ(h)}</button><span class="dw-dp">:</span><button type="button" class="dw-z${std?"":" an"}" data-dw="modus" data-v="min" aria-label="Minute">${dwZ(m)}</button></div>
    <div class="dw-dial" data-dial="1"><i style="width:${r-16}px;transform:rotate(${w-90}deg)"></i><b></b>${z}</div>
    <input class="dw-in" data-dw-in="zeit" placeholder="HH:MM eintippen" spellcheck="false" autocomplete="off" value="${DW.zeit?DW.zeit+" Uhr":""}" aria-label="Uhrzeit eintippen">`; }
/* Stelle auf dem Zifferblatt → Stunde bzw. Minute */
function dwDialWert(el,ev,fein){ const r=el.getBoundingClientRect(), x=ev.clientX-r.left-DW_M, y=ev.clientY-r.top-DW_M, d=Math.hypot(x,y);
  let w=Math.atan2(y,x)*180/Math.PI+90; if(w<0) w+=360;
  if(DW.modus!=="min"){ let i=Math.round(w/30)%12; const innen=d<(DW_R+DW_RI)/2; return innen?(i?i+12:0):(i||12); }
  return fein?Math.round(w/6)%60:(Math.round(w/30)%12)*5; }
function dwDialZieh(e){ const el=e.target.closest("[data-dial]"); if(!el||!DW||e.button) return; e.preventDefault();
  const [h0,m0]=(DW.zeit||"08:00").split(":"), setz=(ev,fein)=>{ const v=dwDialWert((DW.el&&DW.el.querySelector("[data-dial]"))||el,ev,fein), [h,m]=(DW.zeit||`${h0}:${m0}`).split(":");
    DW.zeit=DW.modus!=="min"?`${dwZ(v)}:${m}`:`${h}:${dwZ(v)}`; dwMalen(); };
  let bewegt=false; setz(e,false);
  const mv=ev=>{ bewegt=true; setz(ev,true); }, up=ev=>{ removeEventListener("pointermove",mv); removeEventListener("pointerup",up);
    if(!DW) return; if(DW.modus!=="min"){ DW.modus="min"; if(DW.art==="datetime-local"&&!DW.datum){ DW.datum=new Date(); DW.datum.setHours(0,0,0,0); } dwSetzen(dwWert(),false); }
    else { if(DW.art==="datetime-local"&&!DW.datum){ DW.datum=new Date(); DW.datum.setHours(0,0,0,0); } dwSetzen(dwWert(),true); } };
  addEventListener("pointermove",mv); addEventListener("pointerup",up); }
function dwMalen(){ const p=DW&&DW.el; if(!p) return; const a=DW.art;
  p.innerHTML=a==="month"?dwMonHTML():a==="time"?dwUhrHTML():a==="datetime-local"?`<div class="dw-zwei"><div>${dwKalHTML()}</div><div>${dwUhrHTML()}</div></div>`:dwKalHTML();
  dwPlatz(); }
function dwPlatz(){ const p=DW&&DW.el; if(!p) return; const r=DW.feld.isConnected?DW.feld.getBoundingClientRect():DW.r; DW.r=r; const w=p.offsetWidth, h=p.offsetHeight, rand=8;
  const left=Math.min(Math.max(rand,r.left),innerWidth-w-rand); let top=r.bottom+6; if(top+h>innerHeight-rand) top=r.top-h-6; if(top<rand) top=Math.max(rand,innerHeight-h-rand);
  p.style.left=left+"px"; p.style.top=top+"px"; }
/* Wert ins Feld schreiben und die App wie beim Browser-Wähler benachrichtigen */
function dwSetzen(v,zu){ const f=DW&&DW.feld; if(!f) return; f.value=v; f.dispatchEvent(new Event("input",{bubbles:true})); f.dispatchEvent(new Event("change",{bubbles:true})); if(zu) datumWahlZu(true); else dwMalen(); }
function dwWert(){ const a=DW.art, d=DW.datum?dwIso(DW.datum):"";
  return a==="time"?DW.zeit:a==="datetime-local"?(d&&DW.zeit?`${d}T${DW.zeit}`:""):d; }
function datumWahl(feld){ datumWahlZu(); const art=feld.type, v=feld.value||"";
  const datum=art==="time"?null:dwAus(v), zeit=art==="time"?v.slice(0,5):art==="datetime-local"?(v.split("T")[1]||"").slice(0,5):"";
  const zeige=datum?new Date(datum):/^\d{4}-\d{2}$/.test(v)?new Date(+v.slice(0,4),+v.slice(5,7)-1,1):new Date();
  DW={feld,art,datum,zeit,zeige};
  const bg=document.createElement("div"); bg.id="dwBg"; const p=document.createElement("div"); p.className="dw"+(art==="datetime-local"?" breit":""); p.setAttribute("role","dialog");
  p.setAttribute("aria-label",art==="time"?"Uhrzeit wählen":art==="month"?"Monat wählen":"Datum wählen");
  document.body.append(bg,p); DW.el=p; DW.bg=bg;
  bg.addEventListener("pointerdown",e=>e.preventDefault()); bg.addEventListener("click",e=>{ e.stopPropagation(); datumWahlZu(); }); bg.addEventListener("contextmenu",e=>{ e.preventDefault(); datumWahlZu(); });
  p.addEventListener("mousedown",e=>{ if(!e.target.closest("input")) e.preventDefault(); });
  p.addEventListener("click",dwKlick); p.addEventListener("pointerdown",dwDialZieh);
  p.addEventListener("keydown",e=>{ if(e.key!=="Enter"||!e.target.dataset.dwIn) return; e.preventDefault(); const t=e.target.value;
    if(e.target.dataset.dwIn==="datum"){ const d=dwTextDatum(t); if(!d){ e.target.select(); return; } DW.datum=d; DW.zeige=new Date(d); if(DW.art==="datetime-local"&&!DW.zeit){ dwMalen(); return; } dwSetzen(dwWert(),true); }
    else { const z=dwTextZeit(t); if(!z){ e.target.select(); return; } DW.zeit=z; if(DW.art==="datetime-local"&&!DW.datum){ dwMalen(); return; } dwSetzen(dwWert(),true); } });
  dwMalen(); }
function datumWahlZu(zurueck){ if(!DW) return; const d=DW; DW=null; d.el&&d.el.remove(); d.bg&&d.bg.remove(); if(zurueck&&d.feld.isConnected) try{ d.feld.focus({preventScroll:true}); }catch(e){} }
function dwKlick(e){ e.stopPropagation(); const t=e.target.closest("[data-dw]"); if(!t||!DW||t.disabled) return; const a=t.dataset.dw, dt=DW.art==="datetime-local";
  if(a==="mon"){ DW.zeige=new Date(DW.zeige.getFullYear(),DW.zeige.getMonth()+ +t.dataset.v,1); dwMalen(); return; }
  if(a==="jahr"){ DW.zeige=new Date(DW.zeige.getFullYear()+ +t.dataset.v,0,1); dwMalen(); return; }
  if(a==="monat"){ dwSetzen(t.dataset.v,true); return; }
  if(a==="tag"){ DW.datum=dwAus(t.dataset.v); DW.zeige=new Date(DW.datum); if(dt){ if(!DW.zeit) DW.zeit="08:00"; dwSetzen(dwWert(),false); } else dwSetzen(dwWert(),true); return; }
  const fertig=()=>{ if(dt&&!DW.datum){ DW.datum=new Date(); DW.datum.setHours(0,0,0,0); } dwSetzen(dwWert(),true); };
  if(a==="zeit"){ DW.zeit=t.dataset.v; fertig(); return; }
  if(a==="modus"){ DW.modus=t.dataset.v; dwMalen(); return; }
 }
/* Browser-Wähler am PC abfangen: Klick ins Feld und Alt+↓/Leertaste öffnen unseren */
const DW_SEL='input[type="date"],input[type="time"],input[type="datetime-local"],input[type="month"]';
if(dwPc()) document.documentElement.classList.add("dw-pc");
document.addEventListener("click",e=>{ const f=e.target.closest&&e.target.closest(DW_SEL); if(!f||f.disabled||f.readOnly||!dwPc()) return; e.preventDefault(); if(DW&&DW.feld===f) return; datumWahl(f); },true);
document.addEventListener("keydown",e=>{ if(DW&&e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); datumWahlZu(true); return; }
  const f=e.target.closest&&e.target.closest(DW_SEL); if(!f||!dwPc()) return;
  if((e.altKey&&e.key==="ArrowDown")||e.key===" "){ e.preventDefault(); datumWahl(f); } },true);
addEventListener("resize",()=>{ if(DW) dwPlatz(); });
document.addEventListener("scroll",e=>{ if(DW&&!(DW.el&&DW.el.contains(e.target))) dwPlatz(); },true);
