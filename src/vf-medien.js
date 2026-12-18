/* Tafel-Ansicht (../vorfuehren/): der Rahmen sagt über den Fensternamen, welches Gerät die App spielt –
   „vf-geraet“ = Handy/iPad (Finger), „vf-pc“ = PC (Maus). Die Apps wählen ihr Layout nicht nur nach der Breite, sondern auch nach
   Zeiger und Hover (z. B. PC-Seitenleiste erst ab 1024 px UND Maus). Ohne Umstellung zeigt der iPad-Rahmen am PC die PC-Ansicht und die
   große App am Touch-Fernseher die iPad-Ansicht. Darum hier – vor allen anderen Skripten – matchMedia und die @media-Regeln umschreiben.
   Läuft nur in diesen Rahmen; sonst passiert nichts. (Max 02.12.2026) */
/* Gerätetyp steht hinter dem Doppelpunkt („vf-geraet:iphone“, „vf-geraet:android“, „vf-geraet:ipad“): dann meldet sich die App auch
   mit dessen Kennung (userAgent, platform, Touchpunkte) – Stellen, die iOS und Android unterscheiden, verhalten sich wie am echten Gerät. */
(function(){ var n=window.name||"", pc=n==="vf-pc"; if(n.indexOf("vf-geraet")!==0&&n.indexOf("emu-geraet")!==0&&!pc) return;   /* emu-geraet = Emulator (../emulator/), ohne Präsentation */
  if(n.indexOf("emu-geraet")===0&&document.readyState==="loading") document.write('<script src="../emulator/geraet.js?'+Date.now()+'"><\/script>');   /* Ränder, Finger, Tastatur: src/emu-geraet.js */
  var UA={iphone:["Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1","iPhone",5],
    ipad:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15","MacIntel",5],
    android:["Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36","Linux armv8l",5]}[n.split(":")[1]];
  if(UA) try{ Object.defineProperty(navigator,"userAgent",{get:function(){ return UA[0]; },configurable:true}); Object.defineProperty(navigator,"platform",{get:function(){ return UA[1]; },configurable:true});
    Object.defineProperty(navigator,"maxTouchPoints",{get:function(){ return UA[2]; },configurable:true}); }catch(e){}
  var WAHR="(min-width: 0px)", FALSCH="(max-width: 0px)", typ=n.split(":")[1]||"", ios=typ==="iphone"||typ==="ipad";
  /* Handy/iPad laufen bei uns als App vom Home-Bildschirm (standalone) – im Rahmen genauso */
  function um(q){ q=String(q); if(!pc) q=q.replace(/\(\s*display-mode\s*:\s*standalone\s*\)/gi,WAHR); return q.replace(/\(\s*(?:any-)?(hover|pointer)\s*:\s*(hover|none|fine|coarse)\s*\)/gi,function(m,f,v){ f=f.toLowerCase(); v=v.toLowerCase();
    var ja=pc?(v==="hover"||v==="fine"):(f==="hover"?v==="none":v==="coarse"); return ja?WAHR:FALSCH; }).replace(pc?/\(\s*(min|max)-width\s*:\s*([\d.]+)px\s*\)/gi:/$^/,function(m,a,w){
      /* PC bleibt Desktop (Max 16.12.2026): bei großer App-Größe ist der Rahmen schmaler als 1024 px – Breiten-Abfragen bis 1024 px gelten trotzdem als Desktop */
      w=+w; if(w>1024) return m; return a.toLowerCase()==="min"?WAHR:(w<1024?FALSCH:m); }); }
  /* dasselbe für Abfragen im Code (innerWidth < 744 …): der PC meldet mindestens 1024 px */
  if(pc) try{ var iwD=Object.getOwnPropertyDescriptor(window,"innerWidth"); if(iwD&&iwD.get) Object.defineProperty(window,"innerWidth",{get:function(){ return Math.max(1024,iwD.get.call(window)); },configurable:true}); }catch(e){}
  try{ var mm=window.matchMedia.bind(window); window.matchMedia=function(q){ return mm(um(q)); }; }catch(e){}
  if(!pc) try{ Object.defineProperty(navigator,"standalone",{get:function(){ return ios; },configurable:true}); }catch(e){}
  /* iOS-Regeln der Apps stehen in @supports (-webkit-touch-callout:none) – das kennt nur Safari. Im iPhone/iPad-Rahmen werden sie
     deshalb als @media all eingesetzt (schwebendes Dock, Kapsel-Knöpfe, Statusleistenfarbe …); CSS.supports sagt dazu ebenfalls ja. */
  var IOS_Q=/-webkit-touch-callout/;
  if(ios) try{ var cs=CSS.supports.bind(CSS); CSS.supports=function(a,b){ if(IOS_Q.test(String(a))) return true; return b===undefined?cs(a):cs(a,b); }; }catch(e){}
  function regeln(L,eltern){ if(!L) return; for(var i=L.length-1;i>=0;i--){ var r=L[i];
    try{ if(ios&&typeof CSSSupportsRule!=="undefined"&&r instanceof CSSSupportsRule&&IOS_Q.test(r.conditionText)&&eltern){ var txt=r.cssText.replace(/^@supports[^{]*\{/,"@media all {"); eltern.deleteRule(i); eltern.insertRule(txt,i); r=L[i]; }
      if(r.media&&r.media.mediaText!==undefined&&r.cssRules){ var t=r.media.mediaText, u=um(t); if(u!==t) r.media.mediaText=u; } if(r.cssRules) regeln(r.cssRules,r); }catch(e){} } }
  function alle(){ var S=document.styleSheets; for(var i=0;i<S.length;i++){ try{ if(!S[i]._vf){ S[i]._vf=1; regeln(S[i].cssRules,S[i]); } }catch(e){} } }
  /* Benachrichtigungen der App im Handy-/iPad-Rahmen nicht an den Fernseher, sondern als Systemmitteilung ins nachgebildete Gerät (Max 16.12.2026).
     Antippen dort öffnet den Eintrag wie am echten Gerät (Service-Worker-Weg über mlOeffnenId, direkter Weg über onclick). */
  if(!pc) try{ var NL={}, NN=0, schick=function(t,o){ o=o||{}; var id=++NN; try{ parent.postMessage({irrSys:{mitteilung:{t:t,x:o.body||"",ml:o.data&&o.data.ml!=null?o.data.ml:"n"+id}}},location.origin); }catch(e){} return id; };
    var VN=function(t,o){ this.title=t; this.body=o&&o.body||""; this.onclick=null; this.close=function(){}; NL["n"+schick(t,o)]=this; };
    VN.permission="granted"; VN.requestPermission=function(cb){ if(typeof cb==="function") cb("granted"); return Promise.resolve("granted"); };
    window.Notification=VN;
    if(window.ServiceWorkerRegistration) ServiceWorkerRegistration.prototype.showNotification=function(t,o){ schick(t,o); return Promise.resolve(); };
    addEventListener("message",function(e){ if(e.origin!==location.origin||!e.data||!e.data.irrSysKlick) return; var ml=e.data.irrSysKlick.ml, n=NL[ml];
      if(n){ if(typeof n.onclick==="function") n.onclick({target:n}); return; } if(typeof mlOeffnenId==="function") mlOeffnenId(ml); });
  }catch(e){}
  document.documentElement.classList.add(pc?"vf-pc":"vf-touch");
  /* Handy/iPad: Scrollleisten wie am Gerät unsichtbar – sonst springt die Leiste unten, wenn eine Seite scrollt und die nächste nicht (Max 16.12.2026) */
  /* PC-Rahmen (Max 18.12.2026): der Seitenbalken der ganzen Seite stand als weißer Streifen am rechten Rand des Desktops – nur den ausblenden, Listen behalten ihren */
  if(pc) try{ var sbPc=document.createElement("style"); sbPc.textContent="html,body{scrollbar-width:none!important}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none!important;width:0!important}"; (document.head||document.documentElement).appendChild(sbPc); }catch(e){}
  if(!pc) try{ var sbSt=document.createElement("style"); sbSt.textContent="*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}"; (document.head||document.documentElement).appendChild(sbSt); }catch(e){}
  document.addEventListener("DOMContentLoaded",function(){
    /* iPhone: der Abstand des Docks über dem Home-Balken kommt am Gerät aus safe-area-inset-bottom (34 pt) – im Rahmen gibt es den nicht */
    if(typ==="iphone"){ var st=document.createElement("style"); st.textContent="html{--dock-u:22px!important}"; document.head.appendChild(st); }
    if(!pc) document.documentElement.classList.add("standalone");
    alle(); try{ new MutationObserver(alle).observe(document.head,{childList:true}); }catch(e){} });
  addEventListener("load",alle);
})();
