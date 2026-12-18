/* ===== Fernbedienung für die Tafel-Ansicht (Max 02.12.2026) =====
   Die Tafel (../vorfuehren/) zeigt nur die Bühne, gesteuert wird vom iPad oder Handy aus – in der normalen App, mit Firmenkonto.
   Koppeln: Tafel zeigt QR-Code und 4-stelligen Code. Beide Seiten treffen sich einmal über kleine Dateien in der Firmen-Cloud
   (…/_App-Daten/vorfuehrung/vf-<Code>…json), danach direkte Verbindung zwischen den Geräten (WebRTC, ohne fremden Server).
   Lässt das WLAN keine direkte Verbindung zu, laufen Befehle und Stand über dieselben Dateien weiter (etwa 1–2 s Verzögerung).
     vf-<Code>.json     Angebot der Tafel        vf-<Code>-a.json  Antwort der Fernbedienung
     vf-<Code>-b.json   Befehle (Ersatzweg)      vf-<Code>-z.json  Stand der Tafel (Ersatzweg)
   Nur Steuerbefehle und der Stand der Präsentation – keine Kundendaten. */
let VF_FID=null;
async function vfOrdner(){ if(typeof SYNC_ON==="undefined"||!SYNC_ON||typeof ME==="undefined"||!ME.signedIn) throw new Error("Bitte erst mit dem Firmenkonto anmelden");
  if(!VF_FID){ if(typeof syncRoot==="function") await syncRoot(); VF_FID=await folderId(`${CONFIG.dataFolder}/vorfuehrung`,(typeof BIB!=="undefined"&&BIB.einstellungen)||"Kundendaten"); } return VF_FID; }
async function vfLesen(name){ const fid=await vfOrdner(), r=await g(`/drives/${fid}:/${encodeURIComponent(name)}?t=${Date.now()}`,{cache:"no-store"}); if(r.status===404) return null; if(!r.ok) throw new Error("Lesen "+r.status);
  const it=await r.json(), c=await readItem(it); try{ return JSON.parse(await c.text()); }catch(e){ return null; } }
async function vfSchreiben(name,obj){ const fid=await vfOrdner(), r=await g(`/drives/${fid}:/${encodeURIComponent(name)}:/content`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(obj)}); if(!r.ok) throw new Error("Schreiben "+r.status); }
async function vfLoeschen(name){ try{ const fid=await vfOrdner(); await g(`/drives/${fid}:/${encodeURIComponent(name)}`,{method:"DELETE"}); }catch(e){} }
/* für die Tafel-Seite: Dateizugriff über die angemeldete App im PC-Rahmen */
window.VF=Object.assign(window.VF||{},{datei:{lesen:vfLesen,schreiben:vfSchreiben,loeschen:vfLoeschen,angemeldet:()=>typeof SYNC_ON!=="undefined"&&SYNC_ON&&typeof ME!=="undefined"&&!!ME.signedIn}});
const vfIceFertig=pc=>new Promise(r=>{ if(pc.iceGatheringState==="complete") return r(); const t=setTimeout(r,3000); pc.addEventListener("icegatheringstatechange",()=>{ if(pc.iceGatheringState==="complete"){ clearTimeout(t); r(); } }); });
const vfGeraet=()=>{ const u=navigator.userAgent; return /iPhone/.test(u)?"iPhone":/iPad/.test(u)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)?"iPad":/Android/.test(u)?"Android":"PC"; };

/* ---- Fernbedienung (läuft in der App auf iPad/Handy) ---- */
const vfD=()=>window.VF.datei;   /* über die Schnittstelle, damit Tafel und Fernbedienung denselben Weg nehmen */
const VFF={code:"",pc:null,dc:null,weg:"",z:null,n:0,liste:[],pollT:null,ersatzT:null,fehler:""};
const VFF_IC={zur:"M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z",vor:"M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",pause:"M6 19h4V5H6v14zm8-14v14h4V5h-4z",play:"M8 5v14l11-7z",zu:"M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  dreh:"M16.48 2.52c3.27 1.55 5.61 4.72 5.97 8.48h1.5C23.44 4.84 18.29 0 12 0l-.66.03 3.81 3.81 1.33-1.32zm-6.25-.77a1.49 1.49 0 0 0-2.12 0L1.75 8.11a1.49 1.49 0 0 0 0 2.12l12.02 12.02c.59.59 1.54.59 2.12 0l6.36-6.36c.59-.59.59-1.54 0-2.12L10.23 1.75zm4.6 19.44L2.81 9.17l6.36-6.36 12.02 12.02-6.36 6.36zm-7.31.29C4.25 19.94 1.91 16.76 1.55 13H.05C.56 19.16 5.71 24 12 24l.66-.03-3.81-3.81-1.33 1.32z"};
const vffSvg=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${VFF_IC[k]}"/></svg>`;
const VFF_APPS=[["uebersicht","Übersicht"],["baustelle","Baustelle"],["evse","EVSE"],["echeck","Gebäudetechnik"]];
function vfFernOeffnen(code){ document.getElementById("vfFern")?.remove(); if(typeof closeOverlays==="function") closeOverlays();
  document.body.insertAdjacentHTML("beforeend",`<div id="vfFern" class="vff" role="dialog" aria-label="Fernbedienung"><div class="vff-kopf"><div class="vff-titel"><b>Fernbedienung</b><span id="vffStatus">Nicht verbunden</span></div><span class="vff-zeit" id="vffZeit" hidden><b id="vffZeitT">0:00</b><small>gezeigt</small></span><button type="button" class="vff-zu" data-vff="zu" aria-label="Schließen">${vffSvg("zu")}</button></div><div class="vff-tabs" id="vffTabs" hidden><button type="button" data-vff="tab" data-v="schritt">Schritt</button><button type="button" data-vff="tab" data-v="tafel">Kapitel</button><button type="button" data-vff="tab" data-v="ansicht">Ansicht</button></div><div class="vff-inhalt" id="vffInhalt"></div><div class="vff-steuer" id="vffSteuer" hidden></div></div>`);
  document.body.classList.add("vff-an");
  if(code) vffVerbinden(code); else vffKoppeln(); }
function vffStatus(t){ const s=document.getElementById("vffStatus"); if(s) s.textContent=t; }
function vffKoppeln(hin){ const b=document.getElementById("vffInhalt"); if(!b) return; vffChrome(false); vffStatus("Nicht verbunden");
  b.innerHTML=`<div class="vff-koppeln"><h2>Mit der Tafel verbinden</h2><p>An der Tafel auf „iPad verbinden“ tippen. Dann den QR-Code mit dem Scanner der App scannen oder den Code eintippen.</p>
    <div class="vff-code"><input id="vffCode" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="0000" aria-label="Code der Tafel"><button type="button" class="btn-filled" data-vff="los">Verbinden</button></div>
    ${typeof scOeffnen==="function"?`<button type="button" class="btn-tonal vff-scan" data-vff="scan">QR-Code scannen</button>`:""}
    ${hin?`<p class="vff-hin">${esc(hin)}</p>`:""}</div>`;
  setTimeout(()=>document.getElementById("vffCode")?.focus(),100); }
async function vffVerbinden(code){ code=String(code||"").replace(/\D/g,"").slice(0,4); if(code.length!==4){ vffKoppeln("Der Code hat vier Ziffern."); return; }
  vffTrennen(true); VFF.code=code; VFF.n=0; VFF.liste=[]; vffStatus("Suche die Tafel …");
  const b=document.getElementById("vffInhalt"); if(b){ vffChrome(false); b.innerHTML=`<div class="vff-koppeln"><h2>Verbinde mit der Tafel …</h2><p>Code ${esc(code)}</p></div>`; }
  try{ const o=await vfD().lesen(`vf-${code}.json`); if(!o||!o.offer||Date.now()-(o.at||0)>30*60e3){ vffKoppeln("Zu diesem Code wartet keine Tafel. Code an der Tafel prüfen."); return; }
    VFF.offerAt=o.at||0; await vffAntworten(code,o);
    vffStatus("Warte auf die Tafel …");
    /* keine direkte Verbindung nach 12 s ⇒ Ersatzweg über die Firmen-Cloud */
    clearTimeout(VFF.ersatzT); VFF.ersatzT=setTimeout(()=>{ if(!VFF.weg&&VFF.code===code) vffErsatz(); },12000);
  }catch(e){ vffKoppeln(e&&e.message?e.message:"Verbinden hat nicht geklappt."); } }
/* Max 16.12.2026: Kopplung bleibt bis zu 30 Minuten, auch wenn das iPad zwischendurch schläft, die App im Hintergrund war oder neu
   geladen wurde. Bildschirm bleibt während der Kopplung an (Wake Lock). Reißt der direkte Weg ab, geht es über die Firmen-Cloud weiter
   und der direkte Weg wird neu aufgebaut („neu“ an die Tafel, die ein neues Angebot schreibt). Nur „Trennen“, „Vorführung beenden“,
   Schließen oder neues Koppeln an der Tafel lösen die Kopplung. */
const VFF_HALTEN=30*60e3, VFF_LS="irrgang_vff";
async function vffAntworten(code,o){ try{ VFF.pc&&VFF.pc.close(); }catch(e){}
  const pc=new RTCPeerConnection({iceServers:[]}); VFF.pc=pc;
  pc.ondatachannel=e=>{ const dc=e.channel; VFF.dc=dc;
    dc.onopen=()=>{ if(VFF.pc!==pc) return; if(VFF.weg){ VFF.weg="direkt"; clearInterval(VFF.pollT); vffStatus("Verbunden · direkt"); vffSende({c:"hallo",geraet:vfGeraet()}); } else vffVerbunden("direkt"); };
    dc.onmessage=m=>{ try{ vffStand(JSON.parse(m.data)); }catch(x){} };
    dc.onclose=()=>{ if(VFF.pc===pc&&VFF.weg==="direkt") vffWackelt(); }; };
  await pc.setRemoteDescription(o.offer); await pc.setLocalDescription(await pc.createAnswer()); await vfIceFertig(pc);
  await vfD().schreiben(`vf-${code}-a.json`,{v:1,answer:pc.localDescription,at:Date.now(),wer:(ME&&(ME.ruf||ME.name))||"",geraet:vfGeraet()}); }
function vffMerken(){ try{ if(VFF.code&&VFF.weg) localStorage.setItem(VFF_LS,JSON.stringify({code:VFF.code,at:Date.now(),direkt:!!VFF.warDirekt})); }catch(e){} }
function vffVergessen(){ try{ localStorage.removeItem(VFF_LS); }catch(e){} }
/* direkter Weg weg ⇒ über die Cloud weiter und neu aufbauen */
function vffWackelt(){ const alt=VFF.pc; VFF.pc=null; VFF.dc=null; try{ alt&&alt.close(); }catch(e){} vffErsatz(true); vffNeu(); }
async function vffNeu(){ if(VFF.neuLauf||VFF.weg!=="datei"||!VFF.warDirekt) return; VFF.neuLauf=true; const code=VFF.code;
  try{ try{ const o0=await vfD().lesen(`vf-${code}.json`); VFF.offerAt=Math.max(VFF.offerAt||0,(o0&&o0.at)||0); }catch(e){}
    vffSende({c:"neu"});
    for(let i=0;i<25&&VFF.code===code&&VFF.weg==="datei";i++){ await new Promise(r=>setTimeout(r,1200)); let o=null; try{ o=await vfD().lesen(`vf-${code}.json`); }catch(e){}
      if(o&&o.offer&&(o.at||0)>(VFF.offerAt||0)){ VFF.offerAt=o.at; await vffAntworten(code,o); break; } }
  }catch(e){} VFF.neuLauf=false; }
let VFF_WL=null;
function vffWach(an){ try{ if(!an){ VFF_WL&&VFF_WL.release(); VFF_WL=null; return; } if(navigator.wakeLock&&!VFF_WL) navigator.wakeLock.request("screen").then(w=>{ VFF_WL=w; w.addEventListener("release",()=>{ VFF_WL=null; }); }).catch(()=>{}); }catch(e){} }
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState!=="visible"||!VFF.weg) return; vffWach(true);
  if(VFF.weg==="direkt"&&(!VFF.dc||VFF.dc.readyState!=="open")) vffWackelt(); else if(VFF.weg==="datei") vffNeu(); });
/* nach Neuladen der App: gespeicherte Kopplung (jünger als 30 Minuten) wieder aufnehmen, sobald die App angemeldet ist */
async function vffFortsetzen(){ let m=null; try{ m=JSON.parse(localStorage.getItem(VFF_LS)||"null"); }catch(e){} if(!m||!m.code||Date.now()-(m.at||0)>VFF_HALTEN||VFF.weg) return;
  for(let i=0;i<30;i++){ try{ if(window.VF&&VF.datei&&VF.datei.angemeldet()) break; }catch(e){} await new Promise(r=>setTimeout(r,2000)); }
  try{ if(!VF.datei.angemeldet()) return; }catch(e){ return; }
  if(VFF.weg) return; vfFernOeffnen(); VFF.code=m.code; VFF.n=Date.now(); VFF.warDirekt=m.direkt!==false; VFF.offerAt=0; vffErsatz(); vffNeu(); }
addEventListener("load",()=>setTimeout(vffFortsetzen,1500));
function vffErsatz(still){ VFF.weg="datei"; if(still) vffStatus("Verbunden · über die Firmen-Cloud (1–2 s verzögert)"); else vffVerbunden("datei"); clearInterval(VFF.pollT);
  VFF.pollT=setInterval(async()=>{ if(VFF.weg!=="datei") return; try{ const z=await vfD().lesen(`vf-${VFF.code}-z.json`); if(z&&(!VFF.z||z.at!==VFF.z.at)) vffStand(z); }catch(e){} },1200); }
/* Lebenszeichen: direkt alle 3 s, über die Cloud jede Minute. Beim Verlassen der Seite NICHT abmelden (Max: bleibt 30 Minuten). */
let VFF_PINGD=0;
setInterval(()=>{ if(VFF.weg==="direkt"){ vffSende({c:"ping"}); vffMerken(); } else if(VFF.weg==="datei"&&Date.now()-VFF_PINGD>60e3){ VFF_PINGD=Date.now(); vffSende({c:"ping"}); vffMerken(); } },3000);
function vffVerbunden(weg){ VFF.weg=weg; if(weg==="direkt") VFF.warDirekt=true; vffWach(true); vffMerken(); clearTimeout(VFF.ersatzT); vffStatus(weg==="direkt"?"Verbunden · direkt":"Verbunden · über die Firmen-Cloud (1–2 s verzögert)"); vffMalen(); vffSende({c:"hallo",geraet:vfGeraet()}); }
function vffGetrennt(){ const c=VFF.code; vffTrennen(true); vffVergessen(); vffKoppeln("Die Verbindung zur Tafel ist weg."+(c?` Code war ${c}.`:"")); }
function vffTrennen(still){ clearInterval(VFF.pollT); clearTimeout(VFF.ersatzT); try{ if(VFF.dc&&!still) VFF.dc.send(JSON.stringify({c:"tschuess"})); }catch(e){} try{ VFF.pc&&VFF.pc.close(); }catch(e){}
  if(!still&&VFF.weg==="datei") vffSende({c:"tschuess"}); if(!still) vffVergessen(); vffWach(false); VFF.pc=null; VFF.dc=null; VFF.weg=""; VFF.z=null; VFF.warDirekt=false; }
function vffSende(cmd){ if(VFF.weg==="direkt"&&VFF.dc&&VFF.dc.readyState==="open"){ try{ VFF.dc.send(JSON.stringify(cmd)); }catch(e){} return; }
  if(VFF.weg==="datei"&&VFF.code){ VFF.n=Math.max(VFF.n+1,Date.now()); VFF.liste=[...VFF.liste,{...cmd,n:VFF.n}].slice(-20); vfD().schreiben(`vf-${VFF.code}-b.json`,{at:Date.now(),liste:VFF.liste}).catch(()=>{}); } }
function vffStand(z){ if(!z) return; if(z.c==="tschuess"){ vffGetrennt(); return; } VFF.z=z; vffZeitStand(z); vffMalen(); }
/* Notizzettel (Max 02.12.2026): je Schritt eigene Notizen plus ein allgemeiner Zettel. Liegt im Einstellungs-Datensatz „vorfuehrung“
   und wird abgeglichen – am PC vorbereiten, am iPad während der Vorführung lesen und ergänzen. Schlüssel je Schritt: Kapitel|Titel. */
const vfNotizRec=()=>{ try{ const r=DB.einstellungen&&DB.einstellungen.get("vorfuehrung"); return r&&!r.deleted?r:null; }catch(e){ return null; } };
const vfNotizKey=z=>z&&z.laeuft&&z.schritt?`${z.kap||""}|${z.schritt.t||""}`:"";
function vfNotiz(tab,z){ const r=vfNotizRec()||{}; return tab==="a"?(r.allgemein||""):((r.schritte||{})[vfNotizKey(z)]||""); }
function vfNotizSpeichern(tab,key,text){ if(typeof saveRec!=="function"||!DB.einstellungen) return; if(tab!=="a"&&!key) return;
  const neu=!DB.einstellungen.has("vorfuehrung"), r=DB.einstellungen.get("vorfuehrung")||{id:"vorfuehrung"}; r.deleted=false;
  if(tab==="a") r.allgemein=text; else { const S={...(r.schritte||{})}; if(text.trim()) S[key]=text; else delete S[key]; r.schritte=S; } saveRec("einstellungen",r,neu); }
let VFF_NTAB="s", VFF_NT=null, VFF_TAB="schritt", VFF_DRAG=false, VFF_SENDT=null;
function vffChrome(an){ const t=document.getElementById("vffTabs"), s=document.getElementById("vffSteuer"), z=document.getElementById("vffZeit"); if(t) t.hidden=!an; if(s) s.hidden=!an; if(z&&!an) z.hidden=true; }
/* Timer (von der Tafel: aktive Zeit seit Start) + Pausen-Vorschlag am Kapitelende ab 25 min aktiver Zeit */
let VFF_ZBASE=0, VFF_ZAT=0, VFF_ZPAUSE=false, VFF_LAEUFT=false, VFF_PBASE=0, VFF_LASTKAP=0, VFF_SUGGEST=false;
const VFF_PAUSE_MS=25*60*1000;
const vffZeitFmt=ms=>{ const s=Math.max(0,Math.floor(ms/1000)), h=Math.floor(s/3600), m=Math.floor((s%3600)/60), se=s%60, p=n=>String(n).padStart(2,"0"); return h?h+":"+p(m)+":"+p(se):m+":"+p(se); };
function vffZeitJetzt(){ return VFF_ZPAUSE?VFF_ZBASE:VFF_ZBASE+(Date.now()-VFF_ZAT); }
function vffZeitTick(){ const e=document.getElementById("vffZeit"); if(!e) return; if(!VFF_LAEUFT||!VFF.weg){ e.hidden=true; return; } e.hidden=false; const t=document.getElementById("vffZeitT"); if(t) t.textContent=vffZeitFmt(vffZeitJetzt()); }
setInterval(vffZeitTick,1000);
/* Stand auswerten für Timer und Pausen-Vorschlag */
function vffZeitStand(z){ VFF_LAEUFT=!!z.laeuft; VFF_ZPAUSE=!!z.pause; VFF_ZBASE=+z.verg||0; VFF_ZAT=Date.now();
  if(!z.laeuft){ VFF_PBASE=0; VFF_LASTKAP=0; VFF_SUGGEST=false; vffZeitTick(); return; }
  if(VFF_ZBASE<VFF_PBASE){ VFF_PBASE=0; VFF_LASTKAP=0; VFF_SUGGEST=false; }   /* neue Präsentation */
  if(z.pause){ VFF_PBASE=VFF_ZBASE; VFF_SUGGEST=false; }                       /* Freeze zählt als Pause */
  else if(z.kapNr&&z.kapNr!==VFF_LASTKAP){ VFF_LASTKAP=z.kapNr; if(VFF_ZBASE-VFF_PBASE>VFF_PAUSE_MS) VFF_SUGGEST=true; }
  vffZeitTick(); }
document.addEventListener("input",e=>{ if(!e.target||e.target.id!=="vffNotiz") return; const t=e.target, tab=t.dataset.tab, key=t.dataset.key; clearTimeout(VFF_NT); VFF_NT=setTimeout(()=>vfNotizSpeichern(tab,key,t.value),700); });
document.addEventListener("focusout",e=>{ if(!e.target||e.target.id!=="vffNotiz") return; clearTimeout(VFF_NT); vfNotizSpeichern(e.target.dataset.tab,e.target.dataset.key,e.target.value); });
function vffNotizHtml(z){ const key=vfNotizKey(z), tab=VFF_NTAB==="s"&&!key?"a":VFF_NTAB;
  return `<section class="vff-karte vff-notiz" id="vffNotizBox" data-key="${esc(tab+"|"+key)}"><div class="vff-ntabs"><button type="button" data-vff="ntab" data-v="s" aria-pressed="${tab==="s"}" ${key?"":"disabled"}>Zu diesem Schritt</button><button type="button" data-vff="ntab" data-v="a" aria-pressed="${tab==="a"}">Allgemein</button></div>
    <textarea id="vffNotiz" data-tab="${tab}" data-key="${esc(key)}" placeholder="${tab==="a"?"Ablauf, Begrüßung, Fragen aus der Runde …":"Was du bei diesem Schritt sagen oder zeigen willst …"}">${esc(vfNotiz(tab,z))}</textarea></section>`; }
/* Feste Steuerleiste unten (immer in Daumen-Reichweite, egal wie weit gescrollt wird) */
function vffSteuerHtml(z){ return `<button type="button" class="vff-t" data-vff="zurueck" aria-label="Zurück" ${z.laeuft?"":"disabled"}>${vffSvg("zur")}</button><button type="button" class="vff-t vff-p${z.pause?" an":""}" data-vff="pause" ${z.laeuft?"":"disabled"}>${vffSvg(z.pause?"play":"pause")}${z.pause?"Weiterzeigen":"Einfrieren"}</button><button type="button" class="vff-t vff-w" data-vff="weiter" ${z.laeuft?"":"disabled"}>Weiter${vffSvg("vor")}</button>`; }
/* Mini-Vorschau: zeichnet maßstäblich aus dem Stand, was gerade an der Tafel steht (Ansicht, Geräte, Größe, Apps) */
function vffVorschau(z){ const A=z.ans||"i", G=z.geraete||{}, verh=Math.max(.4,Math.min(1.3,z.verh||.7)), ZEIG={a:["pc"],h:["pc","handy"],i:["pc","ipad"],hi:["handy","ipad"],ho:["handy"],io:["ipad"]}, APP={uebersicht:"Übersicht",baustelle:"Baustelle",evse:"EVSE",echeck:"Gebäude"}, H=66, shown=ZEIG[A]||ZEIG.i;
  const box=k=>{ let w,h,lab;
    if(k==="pc"){ const s=A==="a"?1.5:1; h=H*s; w=h*1280/800; lab="Desktop"+((G.pc&&APP[G.pc.app])?" · "+APP[G.pc.app]:""); }
    else if(k==="handy"){ const t=(G.handy&&G.handy.typ)||"iphone", dh=t==="android"?915:852, aw=t==="android"?412:393; h=H*dh*verh/800; w=h*aw/dh; lab=(t==="android"?"Samsung":"iPhone")+((G.handy&&APP[G.handy.app])?" · "+APP[G.handy.app]:""); }
    else { const quer=!!(G.ipad&&G.ipad.quer), dh=quer?820:1180, aw=quer?1180:820; h=H*dh*verh/800; w=h*aw/dh; lab="iPad"+((G.ipad&&APP[G.ipad.app])?" · "+APP[G.ipad.app]:""); }
    return `<div class="vff-vg"><div class="vff-vrahmen" style="width:${Math.round(w)}px;height:${Math.round(h)}px"></div><span class="vff-vlabel">${esc(lab)}</span></div>`; };
  return `<div class="vff-vb">${shown.map(box).join("")}</div>`; }
/* Ansicht der Fernbedienung: Reiter Schritt | Tafel, feste Steuerleiste unten */
function vffMalen(){ const b=document.getElementById("vffInhalt"); if(!b||!VFF.weg||VFF_DRAG) return; vffChrome(true); const z=VFF.z||{}, s=z.schritt||{}, K=z.kapitel||[], G=z.geraete||{}, A=z.ans||"i", verh=Math.round((z.verh||.7)*100), appz=Math.round((z.appz||1)*100);
  const st=document.getElementById("vffSteuer"); if(st) st.innerHTML=vffSteuerHtml(z);
  document.querySelectorAll("#vffTabs button").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===VFF_TAB)));
  const seg=(v,t)=>`<button type="button" data-vff="ans" data-v="${v}" aria-pressed="${A===v}">${t}</button>`;
  const ger=(k,n)=>{ const x=G[k]||{}; return `<div class="vff-ger"><b>${n}</b><div class="vff-apps">${VFF_APPS.map(([a,t])=>`<button type="button" data-vff="app" data-g="${k}" data-v="${a}" aria-pressed="${x.app===a}">${t}</button>`).join("")}</div>
    <div class="vff-reihe"><button type="button" class="vff-sch" data-vff="mit" data-g="${k}" aria-pressed="${!!x.mit}"><span class="schalter${x.mit?" an":""}" aria-hidden="true"><i></i></span>Mitlaufen</button>${k==="handy"?`<span class="vff-typ" role="group" aria-label="Handy"><button type="button" data-vff="typ" data-v="iphone" aria-pressed="${(x.typ||"iphone")==="iphone"}">iPhone</button><button type="button" data-vff="typ" data-v="android" aria-pressed="${x.typ==="android"}">Samsung</button></span>`:""}${k==="ipad"?`<button type="button" class="vff-klein" data-vff="dreh" data-g="ipad">${vffSvg("dreh")}${x.quer?"Quer":"Hochkant"}</button>`:""}</div></div>`; };
  const KURS=z.kurse||[];
  const kapBtn=x=>`<button type="button" data-vff="kap" data-v="${esc(x.k)}" aria-pressed="${z.kap===x.k}"><span class="vff-nr">${K.indexOf(x)+1}</span><span>${esc(x.t)}${x.geraet?`<small class="vff-ger-m">${x.geraet==="ipad"?"iPad":"Handy"}</small>`:""}</span></button>`;
  const kapListe=KURS.length?KURS.map(c=>{ const KK=K.filter(x=>x.kurs===c.k); return KK.length?`<div class="vff-kursgr"><div class="vff-kurskopf"><b>${esc(c.t)}</b><button type="button" class="vff-kursstart" data-vff="kurs" data-v="${esc(c.k)}">Ganzer Kurs</button></div><div class="vff-kaps">${KK.map(kapBtn).join("")}</div></div>`:""; }).join(""):`<div class="vff-kaps">${K.map(kapBtn).join("")}</div>`;
  /* Wer gerade schreibt, verliert seinen Text nicht: gleicher Zettel ⇒ Feld bleibt stehen */
  const altBox=document.getElementById("vffNotizBox"), schreibt=altBox&&document.activeElement&&document.activeElement.id==="vffNotiz", nKey=(VFF_NTAB==="s"&&!vfNotizKey(z)?"a":VFF_NTAB)+"|"+vfNotizKey(z);
  b.innerHTML=`${VFF_SUGGEST?`<div class="vff-tipp" role="status"><span>Guter Moment für eine Pause – ${vffZeitFmt(vffZeitJetzt())} gezeigt.</span><div class="vff-tipp-f"><button type="button" class="vff-tipp-x" data-vff="spaeter">Später</button><button type="button" class="vff-tipp-j" data-vff="pause">Einfrieren</button></div></div>`:""}${z.pause?`<div class="vff-frost" role="status"><b>Eingefroren</b><span>Zeig frei an der Tafel – „Weiterzeigen“ bringt dich zum Schritt zurück.</span></div>`:""}<div class="vff-blatt" data-tab="schritt"${VFF_TAB==="schritt"?"":" hidden"}>
      <section class="vff-karte vff-schritt">${z.laeuft?`<div class="vff-kap"><span class="vff-nr">${z.kapNr||"–"}</span><span>${esc(s.kapT||"")}</span><span class="vff-z">${s.rolle==="handy"?"Handy · ":s.rolle==="ipad"?"iPad · ":""}${s.j?`${s.j} / ${s.n}`:""}</span></div>
        <h2>${esc(s.t||"")}</h2>${s.x?`<p>${esc(s.x)}</p>`:""}${(s.d||[]).length?`<ul>${s.d.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}${s.qr&&typeof scOeffnen==="function"?`<button type="button" class="btn-filled vff-qrscan" data-vff="scantafel">QR scannen</button>`:""}`
        :`<h2>Keine Präsentation</h2><p>Unter „Kapitel“ eines wählen – die Tafel startet dort.</p>`}</section>
      <div id="vffNotizPlatz"></div></div>
    <div class="vff-blatt" data-tab="tafel"${VFF_TAB==="tafel"?"":" hidden"}>
      <section class="vff-karte"><h3>Kapitel</h3>${kapListe}</section></div>
    <div class="vff-blatt" data-tab="ansicht"${VFF_TAB==="ansicht"?"":" hidden"}>
      <section class="vff-karte vff-vorschau"><h3>Tafel – Vorschau</h3><div id="vffVorschauBox">${vffVorschau(z)}</div></section>
      <section class="vff-karte"><h3>Ansicht</h3><div class="vff-seg">${seg("i","Desktop + iPad")}${seg("h","Desktop + Handy")}${seg("hi","Handy + iPad")}${seg("a","Nur Desktop")}${seg("ho","Nur Handy")}${seg("io","Nur iPad")}</div></section>
      <section class="vff-karte"><h3>Größe</h3>
        <div class="vff-stufe"><span>Handy/iPad neben dem Desktop</span><div class="vff-stufe-k"><button type="button" data-vff="verh" data-v="-1" aria-label="Handy und iPad kleiner">−</button><b>${verh} %</b><button type="button" data-vff="verh" data-v="1" aria-label="Handy und iPad größer">+</button></div></div>
        <div class="vff-stufe"><span>App-Größe (Inhalt des Desktops)</span><div class="vff-stufe-k"><button type="button" data-vff="appz" data-v="-1" aria-label="Inhalt des Desktops kleiner">−</button><b>${appz} %</b><button type="button" data-vff="appz" data-v="1" aria-label="Inhalt des Desktops größer">+</button></div></div>
        <div class="vff-reihe"><button type="button" class="vff-sch" data-vff="sperre" aria-pressed="${!!z.sperre}"><span class="schalter${z.sperre?" an":""}" aria-hidden="true"><i></i></span>Tafel sperren – Tippen bewirkt nichts</button></div>
</section>
      <section class="vff-karte"><h3>Geräte</h3>${ger("handy","Handy")}${ger("ipad","iPad")}</section>
      <div class="vff-unten"><button type="button" class="btn-text" data-vff="trennen">Trennen</button><button type="button" class="btn-text danger" data-vff="ende">Vorführung beenden</button></div></div>`;
  const platz=document.getElementById("vffNotizPlatz"); if(platz){ if(schreibt&&altBox.dataset.key===nKey){ platz.replaceWith(altBox); altBox.querySelector("textarea").focus(); } else platz.outerHTML=vffNotizHtml(z); } }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-vff]"); if(!b) return; e.preventDefault(); e.stopPropagation(); const a=b.dataset.vff, v=b.dataset.v, gk=b.dataset.g;
  if(a==="tab"){ VFF_TAB=v; document.querySelectorAll("#vffTabs button").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===VFF_TAB))); document.querySelectorAll(".vff-blatt").forEach(bl=>{ bl.hidden=(bl.dataset.tab!==VFF_TAB); }); return; }
  if(a==="spaeter"){ VFF_SUGGEST=false; VFF_PBASE=vffZeitJetzt(); vffMalen(); return; }
  if(a==="zu"){ vffTrennen(); document.getElementById("vfFern")?.remove(); document.body.classList.remove("vff-an"); return; }
  if(a==="los"){ vffVerbinden(document.getElementById("vffCode")?.value); return; }
  if(a==="scan"){ if(typeof scOeffnen==="function") scOeffnen(); return; }
  /* QR live (Max 18.12.2026): der nächste Scan geht nicht hier auf, sondern an die Tafel – dort öffnet das Gerät den Verteiler */
  if(a==="scantafel"){ VFF.scanTafel=Date.now(); if(typeof scOeffnen==="function") scOeffnen(); return; }
  if(a==="trennen"){ vffTrennen(); vffKoppeln(); return; }
  if(a==="ende"){ vffSende({c:"ende"}); setTimeout(()=>{ vffTrennen(true); vffVergessen(); vffKoppeln("Vorführung beendet – die Tafel räumt die Beispieldaten weg."); },400); return; }
  const z=VFF.z||(VFF.z={});
  /* sofort anzeigen, die Tafel bestätigt mit dem nächsten Stand */
  if(a==="weiter"||a==="zurueck") vffSende({c:a}); else if(a==="pause"){ z.pause=!z.pause; vffSende({c:"pause",an:z.pause}); }
  else if(a==="kap"){ z.kap=v; vffSende({c:"kap",k:v}); } else if(a==="kurs"){ vffSende({c:"kurs",k:v}); } else if(a==="ans"){ z.ans=v; vffSende({c:"ans",a:v}); }
  else if(a==="verh"){ z.verh=Math.max(.4,Math.min(1.3,Math.round(((z.verh||.7)+(+v)*.05)*100)/100)); vffSende({c:"verh",v:z.verh}); }
  else if(a==="app"){ (z.geraete=z.geraete||{})[gk]={...(z.geraete[gk]||{}),app:v}; vffSende({c:"app",g:gk,app:v}); }
  else if(a==="mit"){ const x=(z.geraete=z.geraete||{})[gk]={...(z.geraete[gk]||{})}; x.mit=!x.mit; vffSende({c:"mit",g:gk,an:x.mit}); }
  else if(a==="typ"){ (z.geraete=z.geraete||{}).handy={...(z.geraete.handy||{}),typ:v}; vffSende({c:"typ",typ:v}); }
  else if(a==="ntab"){ VFF_NTAB=v; }
  else if(a==="appz"){ z.appz=Math.max(.5,Math.min(1.6,Math.round(((z.appz||1)+(+v)*.1)*10)/10)); vffSende({c:"appz",v:z.appz}); }
  else if(a==="sperre"){ z.sperre=!z.sperre; vffSende({c:"sperre",an:z.sperre}); }
  else if(a==="dreh"){ const x=(z.geraete=z.geraete||{}).ipad={...(z.geraete.ipad||{})}; x.quer=!x.quer; vffSende({c:"dreh",quer:x.quer}); }
  vffMalen(); },true);
/* Größe als Slider: Label und Vorschau sofort, Befehl gedrosselt an die Tafel; während des Ziehens kein Neuaufbau (VFF_DRAG) */
document.addEventListener("input",e=>{ const el=e.target; if(!el||!el.dataset||!el.dataset.vffSlider) return; const which=el.dataset.vffSlider, val=+el.value, z=VFF.z||(VFF.z={}); VFF_DRAG=true;
  if(which==="appz"){ z.appz=val/100; const t=document.getElementById("vffAppzT"); if(t) t.textContent=val+" %"; }
  else if(which==="verh"){ z.verh=val/100; const t=document.getElementById("vffVerhT"); if(t) t.textContent=val+" %"; const vb=document.getElementById("vffVorschauBox"); if(vb) vb.innerHTML=vffVorschau(z); }
  clearTimeout(VFF_SENDT); VFF_SENDT=setTimeout(()=>vffSende({c:which,v:val/100}),130); },true);
document.addEventListener("change",e=>{ const el=e.target; if(!el||!el.dataset||!el.dataset.vffSlider) return; const which=el.dataset.vffSlider, val=+el.value; clearTimeout(VFF_SENDT); vffSende({c:which,v:val/100}); VFF_DRAG=false; vffMalen(); },true);
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.id==="vffCode"){ e.preventDefault(); vffVerbinden(e.target.value); } });
/* Scanner (scanner.js) fragt hier zuerst: soll dieser Scan an die Tafel? */
function vffScanTafel(t){ if(!VFF.scanTafel||Date.now()-VFF.scanTafel>120000||!VFF.weg) return false; VFF.scanTafel=0; if(typeof scZu==="function") scZu();
  vffSende({c:"scan",t:String(t||"")}); if(typeof toast==="function") toast("An die Tafel geschickt"); return true; }
/* Link aus dem QR-Code der Tafel: …/#vf=1234 (auch über den Scanner der App) */
function vfLinkPruefen(){ const m=/[#&]vf=(\d{4})\b/.exec(location.hash||""); if(!m) return false; try{ history.replaceState(null,"",location.pathname+location.search); }catch(e){} setTimeout(()=>vfFernOeffnen(m[1]),900); return true; }
function scVfLink(t){ const m=/[#&]vf=(\d{4})\b/.exec(String(t||"")); if(!m) return false; if(typeof scZu==="function") scZu(); vfFernOeffnen(m[1]); return true; }
addEventListener("hashchange",vfLinkPruefen); addEventListener("load",()=>setTimeout(vfLinkPruefen,1200));
