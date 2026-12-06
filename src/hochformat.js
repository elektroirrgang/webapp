/* ===== Hochformat-Lock fuer die installierte App (Max 06.12.2026) =====
   Nur in der installierten App (PWA, display-mode standalone/fullscreen) wird
   die Anzeige EINMAL beim Start auf Hochformat gesperrt – kein "Bitte drehen"-
   Overlay, keine wiederholten Versuche (das war das Flackern). In einem normalen
   Browser-Tab kann eine Webseite das Drehen technisch nicht verbieten. */
(function(){
  if(window.__hfInit) return; window.__hfInit=true;
  try{
    var mm=window.matchMedia;
    var standalone=(mm&&(mm("(display-mode: standalone)").matches||mm("(display-mode: fullscreen)").matches))
      || window.navigator.standalone===true;
    if(standalone && window.screen && screen.orientation && screen.orientation.lock){
      var p=screen.orientation.lock("portrait"); if(p&&p.catch) p.catch(function(){});
    }
  }catch(e){}
})();
