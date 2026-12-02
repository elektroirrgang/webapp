/* Tafel-Ansicht (../vorfuehren/): der Rahmen sagt über den Fensternamen, welches Gerät die App spielt –
   „vf-geraet“ = Handy/iPad (Finger), „vf-pc“ = PC (Maus). Die Apps wählen ihr Layout nicht nur nach der Breite, sondern auch nach
   Zeiger und Hover (z. B. PC-Seitenleiste erst ab 1024 px UND Maus). Ohne Umstellung zeigt der iPad-Rahmen am PC die PC-Ansicht und die
   große App am Touch-Fernseher die iPad-Ansicht. Darum hier – vor allen anderen Skripten – matchMedia und die @media-Regeln umschreiben.
   Läuft nur in diesen Rahmen; sonst passiert nichts. (Max 02.12.2026) */
/* Gerätetyp steht hinter dem Doppelpunkt („vf-geraet:iphone“, „vf-geraet:android“, „vf-geraet:ipad“): dann meldet sich die App auch
   mit dessen Kennung (userAgent, platform, Touchpunkte) – Stellen, die iOS und Android unterscheiden, verhalten sich wie am echten Gerät. */
(function(){ var n=window.name||"", pc=n==="vf-pc"; if(n.indexOf("vf-geraet")!==0&&!pc) return;
  var UA={iphone:["Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1","iPhone",5],
    ipad:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15","MacIntel",5],
    android:["Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36","Linux armv8l",5]}[n.split(":")[1]];
  if(UA) try{ Object.defineProperty(navigator,"userAgent",{get:function(){ return UA[0]; },configurable:true}); Object.defineProperty(navigator,"platform",{get:function(){ return UA[1]; },configurable:true});
    Object.defineProperty(navigator,"maxTouchPoints",{get:function(){ return UA[2]; },configurable:true}); }catch(e){}
  var WAHR="(min-width: 0px)", FALSCH="(max-width: 0px)";
  function um(q){ return String(q).replace(/\(\s*(?:any-)?(hover|pointer)\s*:\s*(hover|none|fine|coarse)\s*\)/gi,function(m,f,v){ f=f.toLowerCase(); v=v.toLowerCase();
    var ja=pc?(v==="hover"||v==="fine"):(f==="hover"?v==="none":v==="coarse"); return ja?WAHR:FALSCH; }); }
  try{ var mm=window.matchMedia.bind(window); window.matchMedia=function(q){ return mm(um(q)); }; }catch(e){}
  function regeln(L){ if(!L) return; for(var i=0;i<L.length;i++){ var r=L[i];
    try{ if(r.media&&r.media.mediaText!==undefined&&r.cssRules){ var t=r.media.mediaText, u=um(t); if(u!==t) r.media.mediaText=u; } if(r.cssRules) regeln(r.cssRules); }catch(e){} } }
  function alle(){ var S=document.styleSheets; for(var i=0;i<S.length;i++){ try{ if(!S[i]._vf){ regeln(S[i].cssRules); S[i]._vf=1; } }catch(e){} } }
  document.documentElement.classList.add(pc?"vf-pc":"vf-touch");
  document.addEventListener("DOMContentLoaded",function(){ alle(); try{ new MutationObserver(alle).observe(document.head,{childList:true}); }catch(e){} });
  addEventListener("load",alle);
})();
