/* ===== Hochformat-Lock (Max 06.12.2026) =====
   Sperrt die Anzeige auf Hochformat und erzwingt das bei jeder Drehung erneut.
   Ohne display-mode-Bedingung (die erkannte Samsungs PWA-Modus nicht). In der
   installierten App greift screen.orientation.lock; in einem normalen Browser-
   Tab lehnt der Browser es ab (dann ist es technisch nicht sperrbar) – der
   fehlgeschlagene Versuch wird still verworfen, kein Overlay, kein Flackern.
   Ausnahme: window.__querOK===true (die Unterschrift dreht bewusst quer). */
(function(){
  if(window.__hfInit) return; window.__hfInit=true;
  function lock(){ try{
      if(window.__querOK) return;
      if(window.screen && screen.orientation && screen.orientation.lock){
        var p=screen.orientation.lock("portrait"); if(p&&p.catch) p.catch(function(){});
      }
    }catch(e){} }
  window.__hfLock=lock;
  lock();
  addEventListener("orientationchange", lock);
  addEventListener("pageshow", lock);
  addEventListener("focus", lock);
  document.addEventListener("visibilitychange", function(){ if(!document.hidden) lock(); });
})();
