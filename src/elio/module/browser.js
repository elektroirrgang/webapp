  /* Elio-Modul Browser – Webseite neben dem Chat: echtes Fenster angedockt an den Seitenbereich, Zurück/Vor über eigene Liste. Teile: elioWebFenster, elioWebAndock, elioWebMerk, elioWebGeh.
     Wird von tools/build.py an seinem Platzhalter in src/elio.js eingesetzt (gleicher Gültigkeitsbereich). Stil: browser.css */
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
