/* Läuft nur im Geräterahmen des Emulators (../emulator/), geladen von vf-medien.js vor allen anderen Skripten der App.
   Macht aus dem PC-Browser so weit wie möglich ein Handy (Max 17.12.2026: „1:1 wie auf dem echten Handy“):
   1. Ränder: env(safe-area-inset-*) bekommt die Werte des Geräts – die App liegt wie am iPhone HINTER Statusleiste und Home-Balken.
   2. Finger: die Maus erzeugt Touch-Ereignisse; ziehen scrollt mit Nachlauf, Blätter lassen sich herunterziehen, Fokus erst beim Loslassen.
   3. Tastatur: legt sich darüber, nur visualViewport wird kleiner (innerHeight bleibt), wie bei iOS.
   Fenstername: emu-geraet:<typ>:<oben>:<unten> */
(function(){ "use strict"; var n=String(window.name||"").split(":"); if(n[0]!=="emu-geraet") return;
  var OBEN=+n[2]||0, UNTEN=+n[3]||0, doc=document;
  /* ---- 1. Ränder ---- */
  var ENV=/env\(\s*safe-area-inset-(top|bottom|left|right)\s*(?:,[^()]*)?\)/g;
  function um(t){ return t.replace(ENV,function(m,s){ return (s==="top"?OBEN:s==="bottom"?UNTEN:0)+"px"; }); }
  function regeln(L,eltern){ for(var i=L.length-1;i>=0;i--){ var r=L[i]; try{ if(r.cssRules&&r.cssRules.length) regeln(r.cssRules,r);
      if(r.type===1&&r.style.cssText.indexOf("safe-area-inset")>=0){ var t=um(r.cssText); eltern.deleteRule(i); eltern.insertRule(t,i); } }catch(e){} } }
  function alle(){ var S=doc.styleSheets; for(var i=0;i<S.length;i++){ try{ if(!S[i]._emu){ S[i]._emu=1; regeln(S[i].cssRules,S[i]); } }catch(e){} } }
  doc.addEventListener("DOMContentLoaded",function(){ alle(); new MutationObserver(alle).observe(doc.head,{childList:true}); var st=doc.createElement("style"); st.textContent="html,body{overscroll-behavior:none}*{-webkit-user-drag:none}"; doc.head.appendChild(st); });
  addEventListener("load",alle);
  /* ---- 3. Tastatur ---- */
  var KB=0, VV=new EventTarget(), def=function(k,f){ Object.defineProperty(VV,k,{get:f}); };
  def("height",function(){ return innerHeight-KB; }); def("width",function(){ return innerWidth; }); def("scale",function(){ return 1; }); def("offsetTop",function(){ return 0; }); def("offsetLeft",function(){ return 0; });
  def("pageTop",function(){ return scrollY; }); def("pageLeft",function(){ return scrollX; });
  try{ Object.defineProperty(window,"visualViewport",{get:function(){ return VV; },configurable:true}); }catch(e){}
  addEventListener("resize",function(){ VV.dispatchEvent(new Event("resize")); });
  function tippbar(el){ if(!el||el.readOnly||el.disabled) return false; if(el.isContentEditable) return true; var t=String(el.type||"text").toLowerCase(); return el.tagName==="TEXTAREA"||(el.tagName==="INPUT"&&/^(text|search|email|url|tel|number|password)$/.test(t)); }
  var altPad=null;
  window.__EMU={tippbar:tippbar,hoch:function(){ cancelAnimationFrame(LAUF); scrollTo({top:0,behavior:"smooth"}); },tastatur:function(h){ if(h===KB) return; KB=h; VV.dispatchEvent(new Event("resize"));
    if(!h){ if(altPad!==null){ doc.body.style.paddingBottom=altPad; altPad=null; } return; }
    /* iOS schiebt ein verdecktes Feld selbst ins Sichtbare */
    setTimeout(function(){ var a=doc.activeElement; if(!KB||!tippbar(a)) return; var d=a.getBoundingClientRect().bottom-(innerHeight-KB-14); if(d<=0) return; var s=rollbar(a,0,1), alt=s?s.scrollTop:0; if(s) s.scrollTop+=d;
      var rest=d-(s?s.scrollTop-alt:0); if(rest>1&&(!s||s===doc.scrollingElement)){ if(altPad===null) altPad=doc.body.style.paddingBottom; doc.body.style.paddingBottom="calc("+(getComputedStyle(doc.body).paddingBottom)+" + "+KB+"px)"; scrollBy(0,rest); } },420); }};
  /* ---- 2. Finger ---- */
  try{ window.ontouchstart=null; Object.defineProperty(PointerEvent.prototype,"pointerType",{get:function(){ return "touch"; },configurable:true}); }catch(e){}
  function rollbar(el,dx,dy){ /* nächstes Element, das in dieser Richtung noch scrollen kann; touch-action beachten */
    for(var x=el;x&&x.nodeType===1;x=x.parentElement){ var c=getComputedStyle(x), ta=c.touchAction; if(ta==="none"||(dy&&ta==="pan-x")||(dx&&ta==="pan-y")) return null; if(x===doc.body||x===doc.documentElement) continue;
      if(dy&&/(auto|scroll)/.test(c.overflowY)&&x.scrollHeight>x.clientHeight+1){ if(dy<0?x.scrollTop>0:x.scrollTop+x.clientHeight<x.scrollHeight-1) return x; if(/contain|none/.test(c.overscrollBehaviorY)) return null; }
      if(dx&&/(auto|scroll)/.test(c.overflowX)&&x.scrollWidth>x.clientWidth+1&&(dx<0?x.scrollLeft>0:x.scrollLeft+x.clientWidth<x.scrollWidth-1)) return x; }
    if(dy&&(getComputedStyle(doc.body).overflowY==="hidden"||getComputedStyle(doc.documentElement).overflowY==="hidden")) return null; return dy?doc.scrollingElement:null; }
  function touch(art,e,ziel){ var t=new Touch({identifier:1,target:ziel,clientX:e.clientX,clientY:e.clientY,pageX:e.clientX+scrollX,pageY:e.clientY+scrollY,screenX:e.screenX,screenY:e.screenY,radiusX:12,radiusY:12,force:.5}), an=art==="touchend"||art==="touchcancel"?[]:[t];
    return ziel.dispatchEvent(new TouchEvent(art,{bubbles:true,cancelable:art!=="touchcancel",composed:true,touches:an,targetTouches:an,changedTouches:[t]})); }
  var F=null, NICHT=false, LAUF=0, NATIV="select,input[type=date],input[type=time],input[type=datetime-local],input[type=month],input[type=range],input[type=color]";
  var el=function(e){ return e.target&&e.target.nodeType===1?e.target:e.target&&e.target.parentElement; };
  addEventListener("mousedown",function(e){ if(e.button||!e.isTrusted) return; cancelAnimationFrame(LAUF); var z=el(e); if(!z) return; NICHT=false;
    F={z:z,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,art:"",p:[],ab:!touch("touchstart",e,z)};
    if(z.closest(NATIV)){ F.nativ=true; return; } var feld=z.closest("input,textarea,[contenteditable]"); F.text=feld&&feld===doc.activeElement&&tippbar(feld); if(!F.text) e.preventDefault(); },true);
  addEventListener("mousemove",function(e){ if(!F||!e.isTrusted) return; if(!(e.buttons&1)){ ende(e,true); return; } if(F.nativ) return; var dx=e.clientX-F.lx, dy=e.clientY-F.ly; if(!dx&&!dy) return;
    var weit=Math.hypot(e.clientX-F.x,e.clientY-F.y); if(!F.art&&weit<8) return;   /* wie am Gerät: erst ab 8 pt ist es ein Zug */
    F.lx=e.clientX; F.ly=e.clientY; NICHT=true; if(!F.text) e.preventDefault();
    if(!touch("touchmove",e,F.z)) F.ab=true;
    if(!F.art){ var q=Math.abs(e.clientX-F.x)>Math.abs(e.clientY-F.y); F.art=q?"x":"y"; F.s=F.ab||F.text?null:rollbar(F.z,q?-dx:0,q?0:-dy);
      if(F.s){ F.rollt=true; F.z.dispatchEvent(new PointerEvent("pointercancel",{bubbles:true,pointerId:F.pid||1,isPrimary:true})); } }
    if(F.s&&!F.abSp){ var d=F.art==="x"?dx:dy; if(F.art==="x") F.s.scrollLeft-=d; else F.s.scrollTop-=d; F.p.push([performance.now(),d]); if(F.p.length>6) F.p.shift(); } },true);
  function ende(e,abbruch){ var f=F; F=null; if(!f) return; if(!touch(abbruch?"touchcancel":"touchend",e,f.z)) NICHT=true;
    if(f.s&&f.p.length>1){ var T=performance.now(), P=f.p.filter(function(p){ return T-p[0]<90; }), v=P.length>1?P.reduce(function(a,p){ return a+p[1]; },0)/Math.max(16,T-P[0][0]):0, t0=T;   /* Nachlauf: Abbremsung 0,998 je ms wie bei iOS */
      if(Math.abs(v)>.05) (function los(){ var t=performance.now(), dt=Math.min(40,t-t0); t0=t; if(f.art==="x") f.s.scrollLeft-=v*dt; else f.s.scrollTop-=v*dt; v*=Math.pow(.998,dt); if(Math.abs(v)>.02) LAUF=requestAnimationFrame(los); })(); } }
  addEventListener("mouseup",function(e){ if(e.isTrusted&&!e.button) ende(e,false); },true);
  addEventListener("blur",function(){ if(F) F=null; });
  /* Während gescrollt wird, sieht die App keine Zeiger-Bewegungen mehr (am Gerät: pointercancel); schweben gibt es am Handy nicht */
  ["pointerdown","pointermove","pointerup"].forEach(function(a){ addEventListener(a,function(e){ if(!e.isTrusted) return; if(a==="pointerdown"&&F===null) F0=e.pointerId; if(F) F.pid=e.pointerId; if((a==="pointermove"&&!(e.buttons&1))||(a!=="pointerdown"&&F&&F.rollt)) e.stopImmediatePropagation(); },true); }); var F0=1;
  /* Klick nur, wenn es ein Tipp war; Textfelder bekommen erst jetzt den Fokus, Tippen daneben schließt die Tastatur */
  addEventListener("click",function(e){ if(!e.isTrusted||(!e.clientX&&!e.clientY&&!e.detail)) return; if(NICHT){ NICHT=false; e.stopImmediatePropagation(); e.preventDefault(); return; }
    var z=el(e), a=doc.activeElement, f=z&&z.closest("input,textarea,[contenteditable]:not([contenteditable=false])"); if(f&&f!==a&&!f.closest(NATIV)) f.focus({preventScroll:true}); else if(!f&&tippbar(a)&&z&&!z.closest("label,button,a,[role=button],[data-act]")) a.blur(); },true);
  addEventListener("dragstart",function(e){ e.preventDefault(); },true); addEventListener("contextmenu",function(e){ e.preventDefault(); },true);
})();
