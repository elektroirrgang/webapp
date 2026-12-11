  /* Elio-Modul Browser – Webseite neben dem Chat: echtes Fenster angedockt an den Seitenbereich, Zurück/Vor über eigene Liste. Teile: elioWebFenster, elioWebAndock, elioWebMerk, elioWebGeh.
     Wird von tools/build.py automatisch in src/elio.js eingesetzt (gleicher Gültigkeitsbereich). Stil: browser.css */
  /* Browser im Fenster (Max 10.12.2026): Fremde Seiten verbieten das Einbetten – deshalb ein echtes Chrome-Fenster,
     das genau über dem Seitenbereich sitzt und beim Verschieben der Breite mitwandert */
  function elioWebRect(){ const s=document.getElementById("elio-seite"); if(!s) return null; const r=s.getBoundingClientRect(); const kopf=Math.max(0,window.outerHeight-window.innerHeight);
    return {left:Math.round(window.screenX+r.left),top:Math.round(window.screenY+kopf+r.top),width:Math.round(r.width),height:Math.round(r.height)}; }
  function elioWebFenster(url){ const R=elioWebRect(); if(!R) return null; let w=null;
    try{ w=window.open(url||"about:blank","elio-browser",`popup=yes,left=${R.left},top=${R.top},width=${R.width},height=${R.height}`); }catch(e){}
    if(!w){ if(typeof toast==="function") toast("Der Browser hat das Fenster blockiert – bitte Pop-ups für diese Seite erlauben."); return null; }
    ELIO._webWin=w; try{ w.focus(); }catch(e){} return w; }
  function elioWebAndock(){ const w=ELIO._webWin, R=elioWebRect(); if(!w||w.closed||!R) return false; try{ w.moveTo(R.left,R.top); w.resizeTo(R.width,R.height); w.focus(); }catch(e){ return false; } return true; }
  /* Zurück/Vor im Browser-Reiter (Max 10.12.2026, Variante A): fremde Seiten lassen keinen Zugriff auf ihren Verlauf zu –
     deshalb merkt sich der Reiter die hier eingegebenen Adressen und blättert durch diese */
  function elioWebMerk(r){ const H=r.hist=r.hist||[]; let hi=r.hi==null?H.length-1:r.hi; if(H[hi]===r.url) return; H.splice(hi+1); H.push(r.url); r.hi=H.length-1; }
  function elioWebGeh(r,d){ const H=r.hist||[], hi=(r.hi==null?H.length-1:r.hi)+d; if(hi<0||hi>=H.length) return; r.hi=hi; r.url=H[hi];
    r.titel=/google\.com\/search/.test(r.url)?("Suche: "+decodeURIComponent((r.url.split("q=")[1]||"").replace(/\+/g," "))).slice(0,40):(r.url.replace(/^https?:\/\/(www\.)?/i,"").split("/")[0])||"Webseite";
    if(!r.hier) elioWebFenster(r.url); elioSeiteFill(); }
  /* ---- Anmeldung im Baukasten ---- */
  const ELIO_WEBGLYPH="M7.96 2.00L12.38 2.04L13.12 2.30L14.88 3.29L16.14 4.38L16.77 5.12L17.76 6.75L18.38 9.12L18.35 11.12L17.75 13.26L16.48 15.25L14.75 16.79L12.73 17.88L7.75 17.98L7.12 17.82L5.12 16.71L3.86 15.62L3.23 14.88L2.25 13.25L1.62 10.88L1.65 8.88L2.25 6.74L3.52 4.75L5.25 3.21L7.27 2.12L7.88 2.01ZM9.62 4.12L9.38 4.39L8.23 8.00L8.21 8.38L8.29 8.62L8.38 8.75L8.62 8.92L11.00 9.02L11.38 8.92L11.62 8.75L11.76 8.50L11.79 8.12L10.93 5.00L10.61 4.38L10.37 4.12L10.12 4.02L9.88 4.02L9.75 4.06ZM6.50 4.60L6.24 4.75L4.99 6.00L3.92 7.88L3.82 8.25L3.83 8.50L4.00 8.80L4.38 9.02L5.12 9.10L5.64 9.00L5.88 8.86L6.08 8.62L6.20 8.25L6.45 6.50L6.89 5.12L6.91 4.88L6.88 4.72L6.75 4.61L6.63 4.59ZM13.25 4.61L13.11 4.75L13.09 5.00L13.73 7.38L13.82 8.38L13.92 8.62L14.14 8.88L14.50 9.05L15.25 9.09L15.75 8.97L16.05 8.75L16.17 8.50L16.15 8.12L15.10 6.12L13.75 4.74L13.50 4.60L13.38 4.59ZM4.38 10.98L4.08 11.12L3.95 11.25L3.83 11.50L3.85 11.88L4.90 13.88L6.25 15.26L6.50 15.40L6.62 15.41L6.79 15.38L6.89 15.25L6.91 15.00L6.27 12.62L6.18 11.62L6.08 11.38L5.86 11.12L5.50 10.95L4.75 10.91L4.50 10.95ZM9.00 10.98L8.62 11.08L8.38 11.26L8.24 11.50L8.21 11.88L9.07 15.00L9.39 15.62L9.62 15.88L9.88 15.98L10.12 15.98L10.38 15.88L10.62 15.61L11.77 12.00L11.78 11.62L11.71 11.38L11.62 11.25L11.38 11.08L9.12 10.97ZM14.38 10.99L14.12 11.14L13.92 11.38L13.80 11.75L13.55 13.50L13.11 14.88L13.09 15.12L13.12 15.28L13.25 15.39L13.38 15.41L13.62 15.34L15.01 14.00L16.08 12.12L16.18 11.75L16.17 11.50L16.00 11.20L15.62 10.98L14.88 10.90L14.50 10.95Z";
  elioModul({ art:"browser", reihe:60, ausgabe:false, name:"Browser", farbe:"#475569", glyph:ELIO_WEBGLYPH, kuerzel:"Strg+Umschalt+B",
    slash:[{reihe:60,eintrag:()=>["browser","Browser","Webseite rechts neben dem Chat öffnen",()=>elioKachel("#475569",fi(ELIO_WEBGLYPH)),{elio:"webneu"},"web internet seite","Strg+Umschalt+B"]}],
    /* eigener Reitertyp „web“ statt gespeicherter Ausgabe */
    reiter:{ typ:"web", neu:"webneu", farbe:"#64748B",
      plus:()=>`<button class="elio-mi" data-elio="webneu">${sv(I_WELT)}<span>Browser öffnen</span><small>Strg+Umschalt+B</small></button>`,
      html:r=>{  const H=r.hist||[], hi=r.hi==null?H.length-1:r.hi;
      return `<div class="elio-rbar elio-wbar"><button class="elio-kb2 elio-wnav" data-elio="webzur" title="Zurück"${hi>0?"":" disabled"}>${sv('<path d="M19 12H5M11 6l-6 6 6 6"/>')}</button><button class="elio-kb2 elio-wnav" data-elio="webvor" title="Vor"${hi<H.length-1?"":" disabled"}>${sv('<path d="M5 12h14M13 6l6 6-6 6"/>')}</button><button class="elio-kb2 elio-wnav" data-elio="webneu2" title="Neu laden"${r.url?"":" disabled"}>${sv('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>')}</button>
        <label class="elio-urlw">${sv(I_WELT)}<input class="elio-url" id="elio-url" value="${esc0(r.url||"")}" placeholder="Adresse eingeben, z. B. hager.de" autocomplete="off" spellcheck="false"></label>
        <button class="elio-kb2" data-elio="webext" title="Im Browser öffnen">${sv(I_EXT)}</button></div>
      ${r.url&&r.hier?`<iframe class="elio-rweb" src="${esc0(r.url)}" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" title="Webseite"></iframe>
        <p class="elio-rhin">Bleibt die Seite leer, erlaubt sie das Einbetten nicht. <button class="elio-lnk" data-elio="webfenster">Im Browser-Fenster öffnen</button></p>`
      :r.url?`<div class="elio-sleer">${sv(I_WELT)}<b>${esc0(r.titel)}</b><p>Die Seite läuft als echtes Chrome-Fenster genau hier rechts neben dem Chat – mit allen Seiten und Anmeldungen.</p>
        <div class="elio-mbtns" style="justify-content:center"><button class="elio-mb voll" data-elio="webfenster">${sv(I_EXT)}Fenster nach vorne holen</button><button class="elio-mb" data-elio="webandock">Wieder andocken</button></div>
        <p class="elio-rhin" style="text-align:center"><button class="elio-lnk" data-elio="webhier">Stattdessen hier anzeigen</button> – klappt nur bei Seiten, die das erlauben.</p></div>`
      :`<div class="elio-sleer">${sv(I_WELT)}<p>Adresse oder Suchbegriff eingeben und Enter drücken.</p></div>`}` },
      nach:akt=>{ const u=document.getElementById("elio-url"); if(u&&!u._an){ u._an=1; u.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(r){ r.url=elioUrl(u.value); elioWebMerk(r); r.titel=/google\.com\/search/.test(r.url)?("Suche: "+u.value.trim()).slice(0,40):(r.url.replace(/^https?:\/\/(www\.)?/i,"").split("/")[0])||"Webseite"; if(!r.hier) elioWebFenster(r.url); elioSeiteFill(); } } }); if(akt&&akt.typ==="web"&&!akt.url) setTimeout(()=>u.focus(),30); } },
      aktiviert:r=>{ if(r.url&&!r.hier&&ELIO._webWin&&!ELIO._webWin.closed){ try{ ELIO._webWin.location.href=r.url; }catch(_){ elioWebFenster(r.url); } elioWebAndock(); } },
      laden:r=>({typ:"web",titel:r.titel||"Webseite",url:r.url||"",hier:!!r.hier}),
      aktionen:{
        webneu:t=>{ elioDMenuZu(); elioSeiteAuf({typ:"web",titel:"Neue Seite",url:""}); },
        webfenster:t=>{ const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(r&&r.url){ r.hier=false; if(ELIO._webWin&&!ELIO._webWin.closed&&!t.closest(".elio-rhin")){ try{ ELIO._webWin.focus(); }catch(_){} } else elioWebFenster(r.url); elioSeiteFill(); } },
        webandock:t=>{ if(!elioWebAndock()){ const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(r&&r.url) elioWebFenster(r.url); } },
        webzur:t=>{ const a="webzur"; const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(r) elioWebGeh(r,a==="webzur"?-1:1); },
        webvor:t=>{ const a="webvor"; const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(r) elioWebGeh(r,a==="webzur"?-1:1); },
        webneu2:t=>{ const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(r&&r.url){ if(r.hier){ const f=document.querySelector("#elio-seite .elio-rweb"); if(f) f.src=r.url; } else elioWebFenster(r.url); } },
        webhier:t=>{ const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(r){ r.hier=true; elioSeiteFill(); } },
        webext:t=>{ const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); const u=document.getElementById("elio-url"); const url=elioUrl((u&&u.value)||(r&&r.url)||""); if(url) try{ window.open(url,"_blank","noopener"); }catch(_){} } } } });
