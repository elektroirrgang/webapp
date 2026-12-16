/* ===== PDF-Ansicht – EINE Fassung für alle vier Apps (wie eine eigene App in der App, überall gleich) =====
   Wird von tools/build.py in jede App eingesetzt (Platzhalter PDFANSICHT). Die App liefert PROT, protBlob und optional PV_EXTRA (eigene Menüpunkte). */
IC.swapV=IC.swapV||"M16 17.01V10h-2v7.01h-3L15 21l4-3.99h-3zM9 3 5 6.99h3V14h2V6.99h3L9 3z";IC.swapH=IC.swapH||"M6.99 11 3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z";IC.moreH=IC.moreH||"M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z";IC.share=IC.share||"M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z";IC.mail=IC.mail||"M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z";IC.pdf=IC.pdf||"M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z";IC.close=IC.close||"M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z";IC.chev=IC.chev||"M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z";
let pdfjsP=null, PV=null;
function pdfjsLaden(){ if(window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if(!pdfjsP) pdfjsP=new Promise((res,rej)=>{ const s=document.createElement("script"); s.src="pdfjs/pdf.min.js";
    s.onload=()=>{ try{ pdfjsLib.GlobalWorkerOptions.workerSrc="pdfjs/pdf.worker.min.js"; res(pdfjsLib); }catch(e){ rej(e); } }; s.onerror=()=>{ pdfjsP=null; rej(new Error("pdfjs")); }; document.head.appendChild(s); });
  return pdfjsP; }
async function pvOeffnen(id){
  const x=PROT.find(y=>y.id===id); if(!x) return; closeOverlays(); $("#pv")?.remove();
  document.body.insertAdjacentHTML("beforeend",`<div class="pv${PV_MODUS==="seiten"?" m-seiten":""}" id="pv" role="dialog" aria-modal="true" aria-label="Vorschau"><div class="pv-kopf"><div class="pv-l"><button class="pv-rund" data-act="pvZu" aria-label="Schließen">${icon("close")}</button></div><div class="pv-t" data-act="pvKopfAuf"><b>${esc(x.titel)}</b><span>${esc([deDate(x.datum),x.art,x.fassung>1?`Fassung ${x.fassung}`:""].filter(Boolean).join(" · "))}</span></div><div class="pv-r"><button class="pv-rund" data-act="pvTeilen" aria-label="Teilen">${icon("share")}</button><button class="pv-rund" data-act="pvMenu" aria-label="Weitere Aktionen" aria-haspopup="menu">${icon("moreH")}</button></div></div><div class="pv-seiten" id="pvSeiten"><p class="pv-lade">PDF wird geladen …</p></div><span class="pv-zahl" id="pvZahl"></span><button class="pv-pfeil l" data-act="pvZurueck" aria-label="Vorherige Seite">${icon("chev")}</button><button class="pv-pfeil r" data-act="pvWeiter" aria-label="Nächste Seite">${icon("chev")}</button></div>`);
  document.body.classList.add("pv-offen"); PV={id,z:1,doc:null,x}; const P=PV; pvGesten();
  try{ const [lib,blob]=await Promise.all([pdfjsLaden(),protBlob(id)]); if(PV!==P) return; if(!blob) throw new Error("blob");
    P.blob=blob; P.doc=await lib.getDocument({data:new Uint8Array(await blob.arrayBuffer())}).promise; if(PV!==P) return; $("#pvSeiten").innerHTML=""; await pvZeichnen(); }
  catch(e){ const s=$("#pvSeiten"); if(s&&PV===P) s.innerHTML=`<p class="pv-lade">Vorschau nicht möglich${navigator.onLine?"":" – beim allerersten Öffnen wird einmal Internet gebraucht"}.<br>Über ⋯ oben rechts lässt sich das PDF trotzdem speichern oder teilen.</p>`; }
}
/* Ad-hoc-Einstieg ohne PROT (28.11.2026): dieselbe Ansicht für ein einzelnes PDF, das nur als Blob vorliegt – z. B. ein an Elio angehängtes PDF.
   meta={titel,name,datum,art,untertitel}. Rückwärtskompatibel: PROT-Weg (pvOeffnen) bleibt unberührt, blobEntry schaltet nur PROT-spezifische Menüpunkte ab. */
async function pvOeffnenBlob(meta, blob){
  if(!blob) return; closeOverlays(); $("#pv")?.remove();
  const x=Object.assign({id:"__blob__",titel:"PDF",name:"dokument",datum:"",art:""},meta||{});
  const unter=x.untertitel!=null?x.untertitel:[x.datum?deDate(x.datum):"",x.art].filter(Boolean).join(" · ");
  document.body.insertAdjacentHTML("beforeend",`<div class="pv${PV_MODUS==="seiten"?" m-seiten":""}" id="pv" role="dialog" aria-modal="true" aria-label="Vorschau"><div class="pv-kopf"><div class="pv-l"><button class="pv-rund" data-act="pvZu" aria-label="Schließen">${icon("close")}</button></div><div class="pv-t" data-act="pvKopfAuf"><b>${esc(x.titel)}</b>${unter?`<span>${esc(unter)}</span>`:""}</div><div class="pv-r"><button class="pv-rund" data-act="pvTeilen" aria-label="Teilen">${icon("share")}</button><button class="pv-rund" data-act="pvMenu" aria-label="Weitere Aktionen" aria-haspopup="menu">${icon("moreH")}</button></div></div><div class="pv-seiten" id="pvSeiten"><p class="pv-lade">PDF wird geladen …</p></div><span class="pv-zahl" id="pvZahl"></span><button class="pv-pfeil l" data-act="pvZurueck" aria-label="Vorherige Seite">${icon("chev")}</button><button class="pv-pfeil r" data-act="pvWeiter" aria-label="Nächste Seite">${icon("chev")}</button></div>`);
  document.body.classList.add("pv-offen","pv-elio"); PV={id:x.id,z:1,doc:null,x,blob,blobEntry:true}; const P=PV; pvGesten();
  try{ const lib=await pdfjsLaden(); if(PV!==P) return;
    P.doc=await lib.getDocument({data:new Uint8Array(await blob.arrayBuffer())}).promise; if(PV!==P) return; $("#pvSeiten").innerHTML=""; await pvZeichnen(); }
  catch(e){ const s=$("#pvSeiten"); if(s&&PV===P) s.innerHTML=`<p class="pv-lade">Vorschau nicht möglich${navigator.onLine?"":" – beim allerersten Öffnen wird einmal Internet gebraucht"}.<br>Über ⋯ oben rechts lässt sich das PDF trotzdem speichern oder teilen.</p>`; }
}
/* Gleicher Rahmen für Nicht-PDF-Dateien (HTML, Tabelle, Markdown, JSON, Text …): identischer Kopf wie der PDF-Viewer.
   Der fertige Inhalt kommt als HTML in bodyHTML. meta={titel,name,dateiname,untertitel,blob}. blob (optional) erlaubt Teilen/Speichern. */
function pvOeffnenInhalt(meta, bodyHTML){
  closeOverlays(); $("#pv")?.remove();
  const x=Object.assign({id:"__inhalt__",titel:"Datei",name:"datei",dateiname:"",datum:"",art:""},meta||{});
  const unter=x.untertitel!=null?x.untertitel:[x.datum?deDate(x.datum):"",x.art].filter(Boolean).join(" · ");
  /* Max 16.12.2026: Teilen und ⋯ (Drucken, Mail, Speichern) bei jeder Datei – ohne Originaldatei wird der angezeigte Inhalt als Text geteilt */
  const akt=`<button class="pv-rund" data-act="pvTeilen" aria-label="Teilen">${icon("share")}</button><button class="pv-rund" data-act="pvMenu" aria-label="Weitere Aktionen" aria-haspopup="menu">${icon("moreH")}</button>`;
  document.body.insertAdjacentHTML("beforeend",`<div class="pv pv-inhalt" id="pv" role="dialog" aria-modal="true" aria-label="Vorschau"><div class="pv-kopf"><div class="pv-l"><button class="pv-rund" data-act="pvZu" aria-label="Schließen">${icon("close")}</button></div><div class="pv-t" data-act="pvKopfAuf"><b>${esc(x.titel)}</b>${unter?`<span>${esc(unter)}</span>`:""}</div><div class="pv-r">${akt}</div></div><div class="pv-seiten" id="pvSeiten">${bodyHTML||""}</div></div>`);
  document.body.classList.add("pv-offen","pv-elio"); PV={id:x.id,z:1,doc:null,x,blob:x.blob||null,inhalt:true,blobEntry:true};
}
const PV_KEY="pv_modus"; let PV_MODUS=(()=>{ try{ return localStorage.getItem(PV_KEY)==="seiten"?"seiten":"scroll"; }catch(e){ return "scroll"; } })();
function pvSeite(){ const box=$("#pvSeiten"); if(!box) return 1; const bl=[...box.querySelectorAll(".pv-blatt")]; if(!bl.length) return 1;
  if(PV_MODUS==="seiten") return Math.min(bl.length,Math.round(box.scrollLeft/Math.max(1,box.clientWidth))+1);
  const r=box.getBoundingClientRect(); let n=1; bl.forEach((b,i)=>{ if(b.getBoundingClientRect().top<r.top+r.height/2) n=i+1; }); return n; }
function pvGehe(n,glatt){ const box=$("#pvSeiten"); if(!box||!PV||!PV.doc) return; n=Math.max(1,Math.min(PV.doc.numPages,n)); const bl=box.querySelector(`.pv-blatt[data-s="${n}"]`); if(!bl) return;
  if(PV_MODUS==="seiten") box.scrollTo({left:(n-1)*box.clientWidth,behavior:glatt?"smooth":"auto"}); else box.scrollTo({top:bl.offsetTop-16,behavior:glatt?"smooth":"auto"}); }
function pvZahl(fest){ const P=PV, z=$("#pvZahl"); if(!P||!P.doc||!z) return; const n=pvSeite(); z.textContent=`${n} von ${P.doc.numPages}`;
  const l=$("#pv .pv-pfeil.l"), r=$("#pv .pv-pfeil.r"); if(l) l.disabled=n<=1; if(r) r.disabled=n>=P.doc.numPages;
  z.classList.add("an"); clearTimeout(P.st); P.st=setTimeout(()=>z.classList.remove("an"),1500); }
async function pvZeichnen(){ const P=PV, box=$("#pvSeiten"); if(!P||!P.doc||!box) return; const tok=P.tok=(P.tok||0)+1;
  const seiten=PV_MODUS==="seiten", bw=box.clientWidth, bh=box.clientHeight, dpr=Math.min(window.devicePixelRatio||1,2.5);
  for(let i=1;i<=P.doc.numPages;i++){ if(P.tok!==tok||PV!==P) return;
    const pg=await P.doc.getPage(i), v1=pg.getViewport({scale:1});
    const breite=Math.min(bw-24,1200)*P.z, hoehe=breite*v1.height/v1.width;
    let bl=box.querySelector(`.pv-blatt[data-s="${i}"]`); if(!bl){ bl=document.createElement("div"); bl.className="pv-blatt"; bl.dataset.s=i; bl.innerHTML=`<canvas class="pv-seite"></canvas>`; box.appendChild(bl); }
    const c=bl.firstChild; c.style.width=Math.floor(breite)+"px"; c.style.height=Math.floor(hoehe)+"px";
    const vp=pg.getViewport({scale:breite/v1.width*dpr}), off=document.createElement("canvas"); off.width=Math.floor(vp.width); off.height=Math.floor(vp.height);
    await pg.render({canvasContext:off.getContext("2d"),viewport:vp}).promise; if(P.tok!==tok||PV!==P) return;
    c.width=off.width; c.height=off.height; c.getContext("2d").drawImage(off,0,0); if(i===1) pvZahl(); }
}
function pvNeuAufbau(){ if(!PV) return; const n=pvSeite(), box=$("#pvSeiten"); if(!box) return; box.querySelectorAll(".pv-blatt").forEach(b=>b.remove()); PV.z=1;
  pvZeichnen().then(()=>{}); requestAnimationFrame(()=>requestAnimationFrame(()=>{ pvGehe(n); pvZahl(); })); }
function pvModus(m){ PV_MODUS=m; try{ localStorage.setItem(PV_KEY,m); }catch(e){} const pv=$("#pv"); if(!pv) return; pv.classList.toggle("m-seiten",m==="seiten"); pvNeuAufbau(); }
function pvZoom(z,cx,cy){ const P=PV, box=$("#pvSeiten"); if(!P||!box) return; z=Math.max(.5,Math.min(4,z)); const f=z/P.z; if(Math.abs(f-1)<.01) return;
  const el=PV_MODUS==="seiten"?box.querySelector(`.pv-blatt[data-s="${pvSeite()}"]`)||box:box;
  const r=el.getBoundingClientRect(), x=cx-r.left, y=cy-r.top, sl=el.scrollLeft, st=el.scrollTop;
  box.querySelectorAll(".pv-seite").forEach(c=>{ c.style.width=parseFloat(c.style.width)*f+"px"; c.style.height=parseFloat(c.style.height)*f+"px"; });
  P.z=z; P.zoomBis=Date.now()+200; el.scrollLeft=(sl+x)*f-x; el.scrollTop=(st+y)*f-y; }
function pvGesten(){ const box=$("#pvSeiten"); let pinch=null, tap=0, letzte=1, raf=0, ziel=null;
  const d=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  box.addEventListener("touchstart",e=>{ if(e.touches.length===2&&PV){ pinch={d:d(e.touches),z:PV.z}; PV.pinch=true; e.preventDefault(); }
    else if(e.touches.length===1){ const n=Date.now(); if(n-tap<300&&PV){ pvZoom(Math.abs(PV.z-1)>.05?1:2,e.touches[0].clientX,e.touches[0].clientY); pvScharf(); tap=0; e.preventDefault(); } else tap=n; } },{passive:false});
  box.addEventListener("touchmove",e=>{ if(pinch&&e.touches.length===2){ e.preventDefault();
    ziel=[pinch.z*d(e.touches)/pinch.d,(e.touches[0].clientX+e.touches[1].clientX)/2,(e.touches[0].clientY+e.touches[1].clientY)/2];
    if(!raf) raf=requestAnimationFrame(()=>{ raf=0; if(ziel) pvZoom(...ziel); }); } },{passive:false});
  const ende=e=>{ if(pinch&&e.touches.length<2){ pinch=null; if(PV){ PV.pinch=false; if(PV.z<1&&PV.z>.92) pvZoom(1,innerWidth/2,innerHeight/2); pvScharf(); } } };
  box.addEventListener("touchend",ende); box.addEventListener("touchcancel",ende);
  box.addEventListener("dblclick",e=>{ if(PV){ pvZoom(Math.abs(PV.z-1)>.05?1:2,e.clientX,e.clientY); pvScharf(); } });
  box.addEventListener("wheel",e=>{ if(e.ctrlKey&&PV){ e.preventDefault(); pvZoom(PV.z*(e.deltaY<0?1.1:1/1.1),e.clientX,e.clientY); pvScharf(); } },{passive:false});
  box.addEventListener("scroll",e=>{ if(!PV) return; const el=e.target; if(el===box){ pvZahl(); const n=pvSeite(); if(PV_MODUS==="seiten"&&n!==letzte){ letzte=n; if(PV.z>1){ PV.z=1; pvScharf(); } } }
    if(PV_MODUS==="seiten"&&el===box) return; if(!(el instanceof Element)) return;
    const t=el.scrollTop, alt=el._lt||0; el._lt=t; if(PV.pinch||Date.now()<(PV.zoomBis||0)) return; const pv=$("#pv"); if(!pv) return;
    if(t<24) pv.classList.remove("kompakt"); else if(t-alt>6) pv.classList.add("kompakt"); else if(alt-t>10) pv.classList.remove("kompakt"); },{passive:true,capture:true});
}
function pvScharf(){ if(!PV) return; clearTimeout(PV.zt); PV.zt=setTimeout(pvZeichnen,PV.pinch?400:120); }
function pvZu(){ PV=null; pvDruckWeg(); $("#pv")?.remove(); document.body.classList.remove("pv-offen","pv-elio"); closeOverlays(); }
function pvMenu(){ const x=PV&&(PV.x||PROT.find(y=>y.id===PV.id)); if(!x) return;
  let it;
  if(PV.inhalt){ it=[["pvDrucken","Drucken","druck"],"-",["pvMail","Per Mail senden","mail"],["pvSpeichern","Auf dem Gerät speichern","pdf"]]; }
  else it=[["pvDrucken","Drucken","druck"],"-",PV_MODUS==="seiten"?["pvModus","Durchgehend scrollen","swapV"]:["pvModus","Seitenweise blättern","swapH"],"-",["pvMail","Per Mail senden","mail"],["pvSpeichern","Auf dem Gerät speichern","pdf"]].concat(!PV.blobEntry&&typeof PV_EXTRA==="function"?PV_EXTRA(x):[]); if(!PV.inhalt&&!PV.blobEntry&&typeof bbPvExtra==="function") it.push(...bbPvExtra(x,it));
  $("#menu").innerHTML=it.map(m=>m==="-"?"<hr>":`<button class="mi ${m[3]||""}" role="menuitem" data-act="${m[0]}">${icon(m[2])}<span>${m[1]}</span></button>`).join("");
  $("#menu").hidden=false; $("#scrim").hidden=false; }
/* Direkt drucken (27.11.2026): Seiten mit pdf.js als Bilder (200 dpi) in einen Druckbereich legen und den Druckdialog des Geräts öffnen –
   ohne die PDF vorher zu speichern. Klappt am PC, auf dem iPhone/iPad (AirPrint) und unter Android gleich, weil nicht die PDF, sondern die Seitenbilder gedruckt werden. */
IC.druck=IC.druck||"M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z";
/* Android: window.print() kehrt sofort zurück und meldet „afterprint“, bevor die Vorschau gebaut ist – deshalb bleibt der Druckbereich
   stehen, bis die Vorschau geschlossen wird (am Bildschirm ist er unsichtbar). Seitengröße fest in mm, nicht 100vh. */
function pvDruckWeg(){ const b=document.getElementById("pvDruck"); if(b){ (b._urls||[]).forEach(u=>URL.revokeObjectURL(u)); b.remove(); } document.getElementById("pvDruckSeite")?.remove(); document.body.classList.remove("pv-druckt"); }
/* Nicht-PDF-Inhalt drucken: die angezeigte Ansicht als A4 mit Rand in den Druckbereich legen */
async function pvDruckenInhalt(){ const P=PV, src=$("#pvSeiten"); if(!P||!src) return; pvDruckWeg();
  const box=document.createElement("div"); box.id="pvDruck"; box.className="pv-druckinhalt"; box.innerHTML=src.innerHTML; box._urls=[];
  const st=document.createElement("style"); st.id="pvDruckSeite";
  st.textContent=`@page{size:A4 portrait;margin:14mm}@media print{html,body{height:auto!important;min-height:0!important;overflow:visible!important;background:#fff!important}body.pv-druckt>*:not(#pvDruck){display:none!important}body.pv-druckt #pvDruck{display:block!important;color:#000;font:11pt/1.45 var(--font,system-ui,sans-serif)}#pvDruck *{max-height:none!important;overflow:visible!important}#pvDruck table{border-collapse:collapse;width:100%}#pvDruck th,#pvDruck td{border:1px solid #ccc;padding:3pt 5pt}}`;
  document.head.appendChild(st); document.body.appendChild(box); document.body.classList.add("pv-druckt");
  await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))); window.print();
  const weg=()=>{ removeEventListener("afterprint",weg); setTimeout(pvDruckWeg,300); }; addEventListener("afterprint",weg); }
async function pvDrucken(){ const P=PV; if(P&&P.inhalt){ return pvDruckenInhalt(); } if(!P||!P.doc){ toast("PDF lädt noch …"); return; } if(P.druckt) return; P.druckt=true;
  try{ let box=document.getElementById("pvDruck");
    if(!box||box.dataset.id!==String(P.id)){ pvDruckWeg(); const n0=P.doc.numPages; if(n0>2) toast("Druck wird vorbereitet …");
      box=document.createElement("div"); box.id="pvDruck"; box.dataset.id=String(P.id); box._urls=[]; let quer=false;
      for(let n=1;n<=n0;n++){ const s=await P.doc.getPage(n), v=s.getViewport({scale:200/72}); if(n===1) quer=v.width>v.height;
        const c=document.createElement("canvas"); c.width=Math.round(v.width); c.height=Math.round(v.height); const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height);
        await s.render({canvasContext:x,viewport:v}).promise; const b=await new Promise(ok=>c.toBlob(ok,"image/png")); const u=URL.createObjectURL(b); box._urls.push(u);
        const seite=document.createElement("div"); seite.className="pv-dseite"; const img=new Image(); img.src=u; img.alt=""; seite.appendChild(img); box.appendChild(seite); }
      const w=quer?297:210, h=quer?210:297, st=document.createElement("style"); st.id="pvDruckSeite";
      st.textContent=`@page{size:A4 ${quer?"landscape":"portrait"};margin:0}@media print{html,body{width:${w}mm!important;height:auto!important;min-height:0!important;overflow:visible!important;background:#fff!important}body.pv-druckt>*:not(#pvDruck){display:none!important}body.pv-druckt #pvDruck{display:block!important;position:static!important}body.pv-druckt .pv-dseite{width:${w}mm!important;height:${h-1}mm!important}}`;
      document.head.appendChild(st); document.body.appendChild(box);
      await Promise.all([...box.querySelectorAll("img")].map(i=>i.decode?i.decode().catch(()=>{}):Promise.resolve())); }
    document.body.classList.add("pv-druckt"); document.querySelectorAll(".toast,#toast").forEach(t=>t.classList.remove("show","on"));
    await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))); window.print();
  }catch(e){ console.error(e); pvDruckWeg(); toast("Drucken ging nicht – bitte über „Teilen“ drucken"); }
  finally{ P.druckt=false; } }
async function pvAktion(a){ const x=PV&&(PV.x||PROT.find(y=>y.id===PV.id)); if(!x) return;
  const alsText=PV.inhalt&&!PV.blob, blob=PV.blob||(alsText?new Blob([($("#pvSeiten")||{}).innerText||""],{type:"text/plain;charset=utf-8"}):await protBlob(x.id)); if(!blob){ toast("Datei nicht gefunden"); return; }
  const adhoc=PV.inhalt||PV.blobEntry, nameExt=alsText?((x.name||"Datei")+".txt"):adhoc?(x.dateiname||x.name):(x.name+".pdf"), typ=adhoc?((blob&&blob.type)||"application/octet-stream"):"application/pdf";
  const f=new File([blob],nameExt,{type:typ});
  if(a==="pvSpeichern"){ saveFile(blob,nameExt); return; }
  if(a==="pvTeilen"){ if(navigator.canShare&&navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f],title:x.titel||nameExt}); }catch(e){} } else saveFile(blob,nameExt); return; }
  const an=mailAn(); try{ navigator.clipboard&&navigator.clipboard.writeText(an); }catch(e){}
  const text=adhoc?`Hallo,\n\nanbei die Datei ${nameExt}.\n\nViele Grüße\n${who().name||""}${who().mail?"\n"+who().mail:""}`:`Hallo,\n\nanbei ${/legende/i.test(x.art||"")?"die Verteilerlegende":"das Prüfprotokoll"} ${x.titel}${x.auftragsnr?`, Auftrag ${x.auftragsnr}`:""} vom ${deDate(x.datum)}.\n\nViele Grüße\n${who().name||x.pruefer||""}${who().mail?"\n"+who().mail:""}`;
  if(navigator.canShare&&navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f],title:x.titel||nameExt,text}); toast(`Adresse ${an} liegt in der Zwischenablage`); }catch(e){} return; }
  saveFile(blob,nameExt); location.href=`mailto:${an}?subject=${encodeURIComponent(x.titel||nameExt)}&body=${encodeURIComponent(text+"\n\n(Datei bitte anhängen)")}`; toast("Datei gespeichert – bitte in der Mail anhängen"); }
addEventListener("keydown",e=>{ if(!PV||!$("#menu").hidden||!$("#dlg").hidden) return; if(e.key==="Escape") pvZu(); else if(e.key==="ArrowRight"||e.key==="PageDown"){ e.preventDefault(); pvGehe(pvSeite()+1,true); } else if(e.key==="ArrowLeft"||e.key==="PageUp"){ e.preventDefault(); pvGehe(pvSeite()-1,true); } });
addEventListener("resize",()=>{ if(PV){ clearTimeout(PV.rt); PV.rt=setTimeout(pvNeuAufbau,200); } });
/* Knöpfe der Ansicht – nur die eigenen, App-eigene Menüpunkte (z. B. pvPruefung, pvLoesch) laufen weiter über die App */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="pv"]'); if(!b) return; const a=b.dataset.act;
  const F={pvZu:()=>pvZu(),pvKopfAuf:()=>$("#pv")?.classList.remove("kompakt"),pvModus:()=>{ closeOverlays(); pvModus(PV_MODUS==="seiten"?"scroll":"seiten"); },
    pvZurueck:()=>pvGehe(pvSeite()-1,true),pvWeiter:()=>pvGehe(pvSeite()+1,true),pvMenu:()=>pvMenu(),pvDrucken:()=>{ closeOverlays(); pvDrucken(); },pvMail:()=>{ closeOverlays(); pvAktion(a); },pvTeilen:()=>{ closeOverlays(); pvAktion(a); },pvSpeichern:()=>{ closeOverlays(); pvAktion(a); }};
  if(!F[a]) return; e.stopPropagation(); F[a](); },true);
