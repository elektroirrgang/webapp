/* Tafel-Ansicht (../vorfuehren/): der Rahmen sagt über den Fensternamen, welches Gerät die App spielt –
   „vf-geraet“ = Handy/iPad (Finger), „vf-pc“ = PC (Maus). Die Apps wählen ihr Layout nicht nur nach der Breite, sondern auch nach
   Zeiger und Hover (z. B. PC-Seitenleiste erst ab 1024 px UND Maus). Ohne Umstellung zeigt der iPad-Rahmen am PC die PC-Ansicht und die
   große App am Touch-Fernseher die iPad-Ansicht. Darum hier – vor allen anderen Skripten – matchMedia und die @media-Regeln umschreiben.
   Läuft nur in diesen Rahmen; sonst passiert nichts. (Max 02.12.2026) */
(function(){ var n=window.name, pc=n==="vf-pc"; if(n!=="vf-geraet"&&!pc) return;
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
