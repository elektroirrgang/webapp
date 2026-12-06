/* ===== Hochformat-Sperre fuer Handys (Max 06.12.2026) =====
   Auf dem Handy (iPhone/Android) bleibt die App im Hochformat. Dreht man quer,
   erscheint ein Hinweis zum Zurueckdrehen – ausser eine Ansicht gibt Querformat
   per window.querErlaubt(true) ausdruecklich frei (z. B. Unterschrift).
   Tablets/iPad und PC sind NICHT betroffen (greift nur bei kleiner Hoehe +
   Touch im Querformat). Installierte PWAs auf Android werden zusaetzlich echt
   auf Hochformat gesperrt; auf iOS uebernimmt der Hinweis die Sperre. */
(function(){
  if(window.__hfInit) return; window.__hfInit=true;

  function stil(){ if(document.getElementById("hf-style")) return; var s=document.createElement("style"); s.id="hf-style";
    s.textContent=
      '#hf-dreh{position:fixed;inset:0;z-index:100000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;'
      +'background:var(--surface,#fff);color:var(--on-surface,#1b1e24);text-align:center;padding:24px;'
      +'padding-top:calc(24px + env(safe-area-inset-top,0px))}'
      +'#hf-dreh .hf-ic{width:58px;height:58px;color:var(--primary,#C8102E);animation:hfKipp 2s ease-in-out infinite}'
      +'#hf-dreh b{font:700 18px var(--font,system-ui);margin:0}'
      +'#hf-dreh p{font:400 14.5px var(--font,system-ui);line-height:1.5;color:var(--on-sv,#6a6f78);max-width:300px;margin:0}'
      +'@keyframes hfKipp{0%,50%{transform:rotate(-90deg)}72%,100%{transform:rotate(0)}}'
      +'@media (orientation:landscape) and (max-height:500px) and (pointer:coarse){'
      +'html:not([data-quer="ok"]) #hf-dreh{display:flex}'
      +'html:not([data-quer="ok"]) body{overflow:hidden}}'
      +'@media (prefers-reduced-motion:reduce){#hf-dreh .hf-ic{animation:none}}';
    document.head.appendChild(s); }

  function mount(){ stil(); if(document.getElementById("hf-dreh")) return;
    var d=document.createElement("div"); d.id="hf-dreh"; d.setAttribute("role","alertdialog"); d.setAttribute("aria-live","polite");
    d.innerHTML='<svg class="hf-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.6"/><line x1="10.6" y1="18.6" x2="13.4" y2="18.6"/></svg>'
      +'<b>Bitte ins Hochformat drehen</b><p>Diese App ist fürs Hochformat gemacht. Dreh dein Handy zurück.</p>';
    document.body.appendChild(d); }

  function sperren(){ try{ if(document.documentElement.getAttribute("data-quer")==="ok") return;
      if(window.screen&&screen.orientation&&screen.orientation.lock){ var p=screen.orientation.lock("portrait"); if(p&&p.catch) p.catch(function(){}); } }catch(e){} }

  /* Ausnahme-Schalter: querErlaubt(true) erlaubt der aktuellen Ansicht Querformat,
     querErlaubt(false) sperrt wieder auf Hochformat. */
  window.querErlaubt=function(an){ try{
      document.documentElement.setAttribute("data-quer", an?"ok":"nein");
      if(an){ if(window.screen&&screen.orientation&&screen.orientation.unlock){ try{ screen.orientation.unlock(); }catch(e){} } }
      else { sperren(); }
    }catch(e){} };

  if(document.body) mount(); else document.addEventListener("DOMContentLoaded",mount,{once:true});
  sperren();
  ["orientationchange","visibilitychange","pageshow"].forEach(function(ev){
    addEventListener(ev,function(){ if(document.documentElement.getAttribute("data-quer")!=="ok") sperren(); });
  });
})();
