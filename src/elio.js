/* ===== Elio – KI-Assistent für alle Irrgang-Apps (Max 06.12.2026) =====
   Eigene schwebende Oberfläche, unabhängig vom render() der App – lebt in #elio-root am <body>,
   übersteht also jeden App-Redraw. Nutzt die vorhandene KI-Anbindung (kiFrage aus ki.js, Login über das
   Firmen-Microsoft-Konto, kein Schlüssel im Code) und das Betriebshandbuch als Wissen.
   Oberfläche im ChatGPT-Stil (Antwort = Fließtext ohne Blase, eigene Frage als Pill), in Irrgang-Rot.
   Telefonmodus ist vorerst eine Vorschau/Simulation (noch keine echte Sprachverbindung).
   Name „Elio“: EL(ektro) I(rrgang) + griech. Helios = Sonne/Licht. */
(function(){
  if(window.__elioInit) return; window.__elioInit=true;
  const NAME="Elio";
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const POP=(function(){ try{ return !!window.__elioPop; }catch(e){ return false; } })();   /* im eigenen Pop-out-Fenster? */
  const ELIO={offen:false,denkt:false,streamt:false,verlauf:[],leser:null,_rec:null,_listening:false,hoert:false,draw:false,menu:null,bilder:[],dateien:[],chatId:null,chats:[],call:null,modell:"nexilo"};
  try{ ELIO.chats=JSON.parse(localStorage.getItem("elio_chats")||"[]")||[]; }catch(e){ ELIO.chats=[]; }
  try{ ELIO.pins=JSON.parse(localStorage.getItem("elio_pins")||"[]")||[]; }catch(e){ ELIO.pins=[]; }
  try{ const mm=localStorage.getItem("elio_modell"); if(mm) ELIO.modell=mm; }catch(e){}
  /* Klassischer AI-Funke (4-Zacken-Stern) */
  const MARK='<svg class="elio-spark" viewBox="0 0 48 48" fill="currentColor"><path class="sp" d="M24 2.5C25.2 16 32 22.8 45.5 24 32 25.2 25.2 32 24 45.5 22.8 32 16 25.2 2.5 24 16 22.8 22.8 16 24 2.5Z"/></svg>';
  const ASK='<svg viewBox="0 0 48 48" fill="currentColor"><path d="M24 7C25 16 31 22 40 23 31 24 25 30 24 39 23 30 17 24 8 23 17 22 23 16 24 7Z"/></svg>';
  const CHEV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>';
  const CHEVDN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const COMPOSE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>';
  const UP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  const MIC='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 12h-2z"/></svg>';
  const MICOFF='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 12h-2z"/><path d="M3.5 3.5l17 17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>';
  const SPK='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.6a4 4 0 0 1 0 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18.6 6a7 7 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const PHONE='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.4 0 .8-.3 1l-2.2 2.2z"/></svg>';
  const ENDC='<svg viewBox="0 0 24 24" fill="currentColor"><g transform="rotate(135 12 12)"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.4 0 .8-.3 1l-2.2 2.2z"/></g></svg>';
  const MINI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const FILE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M14 2.5H7A1.5 1.5 0 0 0 5.5 4v16A1.5 1.5 0 0 0 7 21.5h10a1.5 1.5 0 0 0 1.5-1.5V7L14 2.5z"/><path d="M14 2.5V7h4.5"/></svg>';
  const BOOK=typeof icon==="function"?icon("book"):'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h12a1 1 0 0 1 1 1v17a1 1 0 0 1-1.45.9L13 18.6l-4.55 2.3A1 1 0 0 1 7 20V4H6a1 1 0 0 1 0-2z"/></svg>';
  const XICON=typeof icon==="function"?icon("close"):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const XMINI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const HAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg>';
  const SIDE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.2"/><path d="M9 4v16"/></svg>';
  const DOTS='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>';
  const PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  const SEARCH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.2-3.2"/></svg>';
  const TRASH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"/></svg>';
  const CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9a2 2 0 0 1 2-2h2l1.4-2h7.2L19 7h0a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.4"/></svg>';
  const PHOTO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.7"/><path d="M4 17l5-5 4 4 3-3 4 4"/></svg>';
  const PLUG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7V3M15 7V3M7 7h10v4a5 5 0 0 1-10 0zM12 16v5"/></svg>';
  const CHATI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8 8 0 0 1-11.5 7.2L4 20l1.3-5.5A8 8 0 1 1 21 11.5z"/></svg>';
  const WELLE='<div class="elio-wave">'+Array.from({length:40},(_,i)=>`<i style="animation-delay:${(-(i*0.05)).toFixed(2)}s"></i>`).join("")+'</div>';
  const STOP='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="6.5" width="11" height="11" rx="2.6"/></svg>';
  const KEYS='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="6" r="1.7"/><circle cx="12" cy="6" r="1.7"/><circle cx="18" cy="6" r="1.7"/><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/><circle cx="6" cy="18" r="1.7"/><circle cx="12" cy="18" r="1.7"/><circle cx="18" cy="18" r="1.7"/></svg>';
  const BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 6a1 1 0 0 0-1-1H9.6a1 1 0 0 0-.73.32L3 11.5a.7.7 0 0 0 0 .98l5.87 6.2a1 1 0 0 0 .73.32H21a1 1 0 0 0 1-1z"/><path d="M16 9.5l-5 5M11 9.5l5 5"/></svg>';
  const esc0 = s => (typeof esc==="function"?esc(s):String(s==null?"":s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])));
  const GEAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.1"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';

  /* Auswählbare KI-Modelle (Anzeige – greift erst mit der nexilo-Anbindung) */
  const MODELLE=[
    {id:"nexilo",name:"nexilo AI",sub:"Standard · Deutschland"},
    {id:"curve", name:"Curve",   sub:"schnell & sparsam"},
    {id:"bold",  name:"Bold",    sub:"für kniffligere Fragen"},
    {id:"test",  name:"Test-KI",  sub:"Demo – zum Ausprobieren der Darstellung"},
    {id:"claude",name:"Claude (Test)",sub:"echte API · dein eigener Key"}
  ];
  function elioModell(){ return MODELLE.find(m=>m.id===ELIO.modell)||MODELLE[0]; }

  /* ---- Stil (einmalig) ---- */
  function elioStil(){ if(document.getElementById("elio-style")) return; const s=document.createElement("style"); s.id="elio-style";
    s.textContent=`
    #elio-root{position:fixed;z-index:9998;font-family:var(--font,inherit);--erot:var(--fab,#E11D2F);--efl:var(--pc,#FFDAD8)}
    .elio-popout .elio-fab,.elio-popout .elio-back{display:none!important}
    .elio-popout .elio-panel{position:fixed!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;border-radius:0!important;transform:none!important;box-shadow:none!important}
    /* Elio als System-FAB: bündig rechts wie das „+" (nicht in Prozent), über dem Dock; einheitlich rot/weiß auf allen Geräten */
    .elio-fab{position:fixed;right:max(16px,calc(env(safe-area-inset-right,0px) + 16px));bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:9998;width:56px;height:56px;border:0;border-radius:18px;background:var(--fab,#E11D2F);color:var(--on-fab,#fff);box-shadow:var(--e3,0 6px 18px rgba(0,0,0,.28));cursor:pointer;display:flex;align-items:center;justify-content:center;white-space:nowrap;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;transition:transform .16s ease,box-shadow .16s ease}
    /* langer Druck aufs System-„+" darf keinen Text markieren / kein Android-Auswahlmenü auslösen */
    #fab,.fab{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}
    /* solange das Panel offen ist (auch während der Schließanimation), den Fab nie zeigen – sonst blitzt er über dem „+" auf */
    #elio-root:has(.elio-panel) .elio-fab{display:none!important}
    /* breiter „+" (mit Label) ⇒ Elio genauso breit mit ausgeschriebenem „Elio" */
    .elio-fab.breit{padding:0 20px 0 16px;gap:8px;font:700 15px var(--font,inherit)}
    .elio-fab.breit .elio-fabt{display:inline}
    .elio-fab svg{width:26px;height:26px}
    .elio-fab:active{transform:scale(.95)}
    .elio-fab.enthuellt{animation:elioPop .2s cubic-bezier(.2,.9,.3,1.3)}
    @keyframes elioPop{from{transform:scale(.4);opacity:.3}to{transform:scale(1);opacity:1}}
    @media (hover:hover) and (pointer:fine){.elio-fab:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(0,0,0,.3)}}
    /* iPad/PC ohne Dock: gleicher Platz wie der System-FAB (rechts/unten 24) */
    @media (min-width:744px){ .elio-fab{right:24px;bottom:24px} }
    @media (min-width:1024px){ .elio-fab{right:24px;bottom:24px;width:auto;height:48px;border-radius:24px;padding:0 18px 0 14px;gap:8px;font:700 14.5px var(--font)} .elio-fab .elio-fabt{display:inline} }
    .elio-fabt{display:none}
    .elio-back{position:fixed;inset:0;z-index:9999;background:rgba(10,12,16,.38);opacity:0;transition:opacity .2s}
    .elio-back.auf{opacity:1}
    /* Scroll-Sperre: solange Elio in-app offen ist, darf die Seite dahinter nicht (unsichtbar) mitscrollen */
    html.elio-locked,html.elio-locked body{overflow:hidden!important;overscroll-behavior:none}
    html.elio-locked body{position:fixed;left:0;right:0;width:100%}
    .elio-panel{position:fixed;z-index:10000;background:var(--surface,#fff);color:var(--on-surface,#1b1e24);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -8px 40px rgba(0,0,0,.28);transition:transform .24s cubic-bezier(.2,.8,.2,1)}
    .elio-panel{left:0;right:0;top:0;bottom:0;height:auto;box-sizing:border-box;border-radius:0;transform:translateY(100%)}
    .elio-panel.auf{transform:translateY(0)}
    @media (min-width:1024px){ .elio-panel{left:auto;right:18px;bottom:18px;top:18px;width:440px;height:auto;border-radius:20px;transform:translateX(130%);overflow:hidden} .elio-panel.auf{transform:translateX(0)} }
    /* ===== Seiten-Modus (mobil): Elio ist eine eigenständige Seite, kein schwebendes Popup =====
       Die gesamte App-Umgebung wird ausgeblendet, nur Elio bleibt als Body-Seite stehen.
       Zusammen mit viewport interactive-widget=resizes-content sitzt die Eingabe immer sauber
       über der Tastatur – keine Slide-Animation, kein durchblitzender Hintergrund. */
    html.elio-seite,html.elio-seite body{overflow:hidden;height:100%;position:static}
    html.elio-seite body>*:not(#elio-root){display:none!important}
    html.elio-seite #elio-root{position:static}
    html.elio-seite .elio-back{display:none!important}
    html.elio-seite .elio-panel{position:static!important;inset:auto!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;transform:none!important;height:100vh;height:100dvh;max-width:none;width:auto;border-radius:0;box-shadow:none;transition:none;animation:elioSeiteAuf .15s ease-out}
    @keyframes elioSeiteAuf{from{opacity:0}to{opacity:1}}
    /* Kopf – schlicht: Menü links, Anrufen + Schließen rechts */
    /* 3-Spalten-Grid: gleich breite Seiten, Maskottchen exakt mittig */
    .elio-kopf{position:relative;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;padding:calc(12px + env(safe-area-inset-top,0px)) 12px 8px}
    .elio-kleft{display:flex;align-items:center;gap:2px;justify-self:start}
    .elio-kright{display:flex;align-items:center;gap:8px;justify-self:end}
    .elio-kopf>.neokopf{justify-self:center}
    .elio-kbtn{width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:var(--on-surface,#1b1e24);cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-kbtn:active{background:rgba(128,128,128,.14)}
    .elio-kbtn svg{width:23px;height:23px}
    /* Kopf-Knoepfe unterlegt (wie zuvor); Icons neutral (on-surface), nicht rot */
    .elio-kopf .elio-kbtn{width:48px;height:48px;background:rgba(127,127,127,.16);box-shadow:0 2px 9px rgba(0,0,0,.14);border:.5px solid rgba(127,127,127,.14)}
    .elio-kopf .elio-kbtn svg{width:25px;height:25px}
    .elio-kopf .elio-kbtn:active{background:rgba(127,127,127,.3)}
    .elio-kopf .elio-kbtn[hidden]{display:none}
    .elio-panel.callon .elio-kopf{display:none}   /* im Anruf uebernimmt die Pille die Kopfleiste */
    /* Körper */
    .elio-body{flex:1;overflow:auto;overscroll-behavior:contain;padding:6px 16px 14px;display:flex;flex-direction:column;gap:2px}
    .elio-body.leer{padding-bottom:18px}
    .elio-body.leer .elio-hallo{margin-top:auto;margin-bottom:auto}
    .elio-hallo{text-align:center;color:var(--on-sv,#6a6f78);padding:10px 8px}
    .elio-hallo .elio-gross{width:44px;height:44px;color:var(--erot);display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px}
    .elio-hallo .elio-gross svg{width:44px;height:44px}
    .elio-hallo b{display:block;font-size:23px;color:var(--on-surface,#1b1e24);font-weight:700;letter-spacing:-.01em}
    .elio-hallo b .elio-emo{font-weight:400}
    .elio-hallo p{font-size:15px;margin:8px auto 0;line-height:1.5;max-width:300px}
    /* eigene Frage = Pill rechts; Antwort = Fließtext ohne Blase */
    .elio-b{font-size:15px;line-height:1.6;word-wrap:break-word}
    .elio-b.ich{align-self:flex-end;max-width:84%;background:var(--efl);color:var(--on-pc,var(--on-surface,#1b1e24));border-radius:20px;padding:11px 16px;margin:12px 0 4px;white-space:pre-wrap}
    .elio-b.elio{align-self:stretch;max-width:100%;color:var(--on-surface,#1b1e24);padding:4px 0 8px}
    .elio-b.elio b{font-weight:700}
    .elio-b.elio .elio-txt+.elio-txt{margin-top:8px}
    .elio-b.fehler{color:#b11722}
    .elio-denke{align-self:flex-start;color:var(--on-sv,#9aa0a8);font-size:14.5px;padding:8px 0;animation:elioPuls 1.4s ease-in-out infinite}
    @keyframes elioPuls{0%,100%{opacity:.45}50%{opacity:1}}
    .elio-caret{display:inline-block;width:2px;height:1.05em;background:currentColor;vertical-align:-2px;margin-left:2px;animation:elioBlink 1s steps(2,start) infinite}
    @keyframes elioBlink{0%,49%{opacity:1}50%,100%{opacity:0}}
    /* Kontextbox (später für optische/animierte Inhalte) */
    .elio-kbox{align-self:stretch;max-width:100%;margin:11px 0;border:1px solid var(--outline-variant,rgba(0,0,0,.1));background:var(--sc-low,#f6f7f9);border-radius:16px;overflow:hidden}
    .elio-kbox .kbh{display:flex;align-items:center;gap:8px;padding:12px 15px 3px;font-weight:700;font-size:13.5px;color:var(--on-surface,#1b1e24)}
    .elio-kbox .kbh .ki{width:16px;height:16px;color:var(--erot);flex:0 0 auto;display:flex}
    .elio-kbox .kbb{padding:5px 15px 14px;font-size:14.5px;line-height:1.55}
    /* Quellen unter der Antwort */
    .elio-q{display:flex;flex-direction:column;gap:7px;margin:2px 0 14px;align-self:stretch}
    .elio-quh{font-size:11px;font-weight:700;color:var(--on-sv,#9aa0a8);text-transform:uppercase;letter-spacing:.04em;margin-bottom:1px}
    .elio-quelle{display:flex;align-items:center;gap:11px;width:100%;box-sizing:border-box;text-align:left;border:0;background:var(--sc,#EFF0F3);border-radius:15px;padding:12px 13px;cursor:pointer;color:var(--on-surface,#1b1e24)}
    .elio-quelle:active{background:var(--sc-high,#E8E9ED)}
    .elio-quelle .elio-bk{width:32px;height:32px;border-radius:9px;background:var(--erot);color:#fff;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
    .elio-quelle .elio-bk svg{width:17px;height:17px}
    .elio-quelle .elio-qt{min-width:0;line-height:1.3}
    .elio-quelle .elio-qt b{display:block;font-size:13.5px}
    .elio-quelle .elio-qt small{display:block;font-size:11.5px;color:var(--on-sv,#9aa0a8)}
    .elio-verb{margin-left:6px;color:var(--erot);font-weight:700;cursor:pointer;text-decoration:underline}
    /* Systemzeile (Anruf beendet, Zusammenfassung …) */
    .elio-sys{align-self:center;color:var(--on-sv,#8a9098);font-size:12.5px;font-weight:600;background:var(--sc,#eef0f3);border-radius:13px;padding:6px 14px;margin:14px auto 4px;display:inline-flex;align-items:center;gap:8px;max-width:90%}
    .elio-sp3{display:inline-flex;gap:3px}
    .elio-sp3 i{width:5px;height:5px;border-radius:50%;background:currentColor;animation:elioDot 1s infinite}
    .elio-sp3 i:nth-child(2){animation-delay:.15s}
    .elio-sp3 i:nth-child(3){animation-delay:.3s}
    @keyframes elioDot{0%,100%{opacity:.3;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}
    /* Eingabe – Pill wie ChatGPT */
    .elio-fuss{padding:6px 12px calc(18px + env(safe-area-inset-bottom,0px))}
    .elio-pill{display:flex;flex-direction:column;gap:1px;background:var(--sc-low,#f3f4f6);border:1px solid var(--outline-variant,rgba(0,0,0,.08));border-radius:26px;padding:6px 8px}
    .elio-ein{width:100%;box-sizing:border-box;border:0;background:transparent;color:var(--on-surface,#1b1e24);padding:9px 8px 3px;font:400 15.5px var(--font);resize:none;min-height:26px;max-height:120px;line-height:1.4}
    .elio-ein:focus{outline:none}
    .elio-pzeile{display:flex;align-items:center;gap:2px}
    .elio-pzeile .elio-sp{flex:1}
    .elio-plusbtn{width:40px;height:40px;flex:0 0 auto;border:0;border-radius:50%;background:transparent;color:var(--on-sv,#6a6f78);cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-plusbtn svg{width:23px;height:23px}
    .elio-plusbtn:active{background:rgba(128,128,128,.14)}
    .elio-modsel{display:flex;align-items:center;gap:4px;flex:0 1 auto;min-width:0;border:0;background:transparent;color:var(--on-sv,#6a6f78);cursor:pointer;font:600 13px var(--font);padding:7px 9px;border-radius:13px}
    .elio-modsel:active{background:rgba(128,128,128,.12)}
    .elio-modsel .mname{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .elio-modsel svg{width:15px;height:15px;flex:0 0 auto}
    .elio-micbtn{width:44px;height:44px;flex:0 0 auto;border:0;border-radius:50%;background:transparent;color:var(--on-surface,#1b1e24);cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-micbtn svg{width:27px;height:27px}
    .elio-send{width:40px;height:40px;flex:0 0 auto;border:0;border-radius:50%;background:var(--erot);color:#fff;cursor:pointer;display:none;align-items:center;justify-content:center}
    .elio-send svg{width:21px;height:21px}
    .elio-pill.hat .elio-send{display:flex}
    /* Sprachaufnahme im Eingabefeld */
    .elio-rec{display:none;width:100%;box-sizing:border-box;align-items:center;gap:8px;min-height:48px;padding:3px 2px}
    .elio-pill.rec>.elio-ein,.elio-pill.rec>.elio-pzeile{display:none}
    .elio-pill.rec .elio-rec{display:flex}
    .elio-rx{width:40px;height:40px;flex:0 0 auto;border:0;border-radius:50%;background:transparent;color:var(--on-sv,#6a6f78);cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-rx svg{width:20px;height:20px}
    .elio-rstop{width:40px;height:40px;flex:0 0 auto;border:0;border-radius:50%;background:rgba(127,127,127,.2);color:var(--on-surface,#1b1e24);cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-rstop svg{width:22px;height:22px}
    .elio-rok{width:40px;height:40px;flex:0 0 auto;border:0;border-radius:50%;background:var(--erot);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-rok svg{width:21px;height:21px}
    .elio-wave{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;height:34px;overflow:hidden;padding:0 4px}
    .elio-wave i{width:3px;flex:0 0 auto;height:5px;border-radius:3px;background:var(--on-surface,#fff);opacity:.5;transition:height .09s linear,opacity .09s linear}
    @media (prefers-reduced-motion:reduce){.elio-wave i{transition:none}}
    /* Anhang-Vorschau: Fotos (Thumbs) + Dateien (Karten) */
    /* Anhänge: horizontale Kachel-Leiste IN der Eingabebox (wie ChatGPT), nach rechts scrollbar */
    .elio-anh{display:flex;flex-wrap:nowrap;gap:8px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none}
    .elio-anh::-webkit-scrollbar{display:none}
    .elio-anh:has(.elio-th),.elio-anh:has(.elio-file){padding:7px 2px 3px}
    .elio-thumbs,.elio-files{display:contents}
    .elio-th{position:relative;width:112px;height:112px;flex:0 0 auto;border-radius:16px;overflow:hidden;background:var(--sc,#eee);cursor:zoom-in}
    .elio-th img{width:100%;height:100%;object-fit:cover;display:block}
    .elio-th.durch img{object-fit:contain;padding:6px}
    .elio-th button{position:absolute;top:4px;right:4px;width:22px;height:22px;border:0;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
    .elio-th button svg{width:12px;height:12px}
    .elio-file{position:relative;width:112px;height:112px;flex:0 0 auto;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;gap:6px;background:var(--sc,#eef0f3);border:1px solid color-mix(in srgb,var(--on-surface) 7%,transparent);border-radius:16px;padding:12px 13px;overflow:hidden}
    .elio-file .fic{width:30px;height:30px;flex:0 0 auto;display:flex;align-items:center;justify-content:center}
    .elio-file .fic svg{width:30px;height:30px;display:block}
    .elio-file .fmeta{min-width:0;width:100%;line-height:1.22}
    .elio-file .fmeta b{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;font-weight:600;word-break:break-word}
    .elio-file .fx{position:absolute;top:5px;right:5px;width:22px;height:22px;border:0;border-radius:50%;background:color-mix(in srgb,var(--on-surface) 20%,transparent);color:var(--on-surface,#1b1e24);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
    .elio-file .fx svg{width:13px;height:13px}
    .elio-popout .elio-th{width:124px;height:124px}
    .elio-popout .elio-file{width:124px;height:124px}
    .elio-popout #elio-plus [data-elio="foto"][data-cap="1"]{display:none}
    /* Datei in gesendeter Nachricht: kompakte Zeile */
    .elio-bfile .fic{width:34px;height:34px;border-radius:10px;background:color-mix(in srgb,currentColor 14%,transparent);display:flex;align-items:center;justify-content:center;flex:0 0 auto}
    .elio-bfile .fic svg{width:20px;height:20px;display:block}
    .elio-bfile .fmeta{min-width:0;flex:1;line-height:1.3}
    .elio-bfile .fmeta b{display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .elio-bfile .fmeta small{color:var(--on-sv,#9aa0a8);font-size:11.5px}
    /* Drop-Zone beim Ziehen von Dateien ins Fenster */
    .elio-drop{position:absolute;inset:0;z-index:30;display:none;align-items:center;justify-content:center;padding:20px;background:color-mix(in srgb,var(--fab,#E11D2F) 12%,transparent);pointer-events:none}
    .elio-panel.dragover .elio-drop{display:flex}
    .elio-drop .elio-dropin{display:flex;flex-direction:column;align-items:center;gap:12px;border:2.5px dashed var(--fab,#E11D2F);border-radius:22px;padding:32px 44px;background:var(--surface,#fff);color:var(--on-surface,#1b1e24);box-shadow:0 18px 44px rgba(0,0,0,.22);font:700 16px var(--font);text-align:center}
    .elio-drop .elio-dropin svg{width:32px;height:32px;color:var(--fab,#E11D2F)}
    /* Bild-Lightbox (groessere Vorschau) */
    .elio-lightbox{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;padding:20px;background:#0a0b0d;opacity:0;transition:opacity .16s ease}
    .elio-lightbox.auf{opacity:1}
    .elio-lightbox img{max-width:100%;max-height:100%;border-radius:10px}
    .elio-lightbox .elio-lbx{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:12px;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
    .elio-lightbox .elio-lbx svg{width:20px;height:20px}
    /* Datei-Vorschau als saubere Vollbildseite (eigener Viewer je Typ) */
    .elio-dvoll{position:absolute;inset:0;z-index:42;display:flex;flex-direction:column;background:var(--surface,#fff);opacity:0;transition:opacity .16s ease}
    .elio-dvoll.auf{opacity:1}
    /* PDF-Viewer (pdfansicht.js) aus Elio heraus über Elios Panel (z-index 10000) legen – nur wenn Elio ihn öffnet (body.pv-elio), Prüfprotokoll-Viewer bleibt unberührt */
    body.pv-elio .pv{z-index:10050}
    body.pv-elio #scrim{z-index:10060}
    body.pv-elio #menu{z-index:10070}
    /* Kopf wie Elios App-Kopf: Knöpfe auf gleicher Höhe (Mitte 39px) und 8px Luft darunter, damit sie nicht am unteren Rand kleben */
    body.pv-elio .pv-kopf{height:calc(71px + var(--sat,0px));padding-top:calc(15px + var(--sat,0px));padding-bottom:8px}
    /* Nicht-PDF-Dateien im selben Viewer-Rahmen: Inhaltsfläche wie bisher (sc-low, scrollbar), nur mit dem PDF-Kopf darüber */
    .pv-inhalt .pv-seiten{display:flex;flex-direction:column;align-items:stretch;gap:0;padding:calc(79px + var(--sat,0px)) 6px 0!important;background:var(--sc-low,#f5f5f7);overflow:auto;touch-action:auto}
    .elio-dvk{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 12px 10px;border-bottom:1px solid var(--outline-variant,rgba(0,0,0,.08));flex:0 0 auto}
    .elio-dvk b{font-size:15px;font-weight:700;min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--on-surface,#1b1e24)}
    .elio-dvk .fic{flex:0 0 auto;display:flex;align-items:center;width:22px;height:22px}
    .elio-dvk .fic svg{width:22px;height:22px;display:block}
    .elio-dvb{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;background:var(--sc-low,#f5f5f7)}
    .elio-dpre{margin:0;padding:16px;font:13px/1.55 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;word-break:break-word;color:var(--on-surface,#1b1e24)}
    .elio-dhtml{display:block;flex:1;width:100%;border:0;background:#fff;min-height:65vh}
    .elio-dmd{padding:16px;color:var(--on-surface,#1b1e24);font-size:14px;line-height:1.6}
    .elio-dmd h4{margin:14px 0 6px;font-size:16px;font-weight:700}
    .elio-dmd ul{margin:6px 0;padding-left:20px} .elio-dmd li{margin:3px 0} .elio-dmd p{margin:8px 0}
    .elio-dmd a{color:var(--erot)}
    .elio-dsvgwrap{margin:auto;padding:20px;display:flex;align-items:center;justify-content:center;width:100%}
    .elio-dsvgwrap img{max-width:100%;max-height:72vh}
    .elio-pdfwrap{padding:12px;display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;box-sizing:border-box}
    .elio-pdfpg{max-width:100%;height:auto;border-radius:6px;box-shadow:0 2px 12px rgba(0,0,0,.18)}
    .elio-dpdf{margin:auto;display:flex;flex-direction:column;align-items:center;gap:12px;padding:30px;text-align:center;color:var(--on-surface,#1b1e24)}
    .elio-dpdf .fic{width:56px;height:56px;display:flex;align-items:center;justify-content:center}
    .elio-dpdf .fic svg{width:56px;height:56px}
    .elio-dpdf small{color:var(--on-sv,#8a9098)}
    .elio-dleer2{margin:auto;text-align:center;color:var(--on-sv,#8a9098);padding:28px 24px;font-size:14px;line-height:1.7}
    .elio-dtab{overflow:auto;padding:12px}
    .elio-dtab table{border-collapse:collapse;width:100%;font-size:13px;background:var(--surface,#fff);border-radius:10px;overflow:hidden}
    .elio-dtab th,.elio-dtab td{border:1px solid var(--outline-variant,rgba(0,0,0,.1));padding:8px 11px;text-align:left;white-space:nowrap;color:var(--on-surface,#1b1e24)}
    .elio-dtab th{background:var(--sc,#eef0f3);font-weight:700;position:sticky;top:0}
    .elio-xsheet+.elio-xsheet{margin-top:6px}
    .elio-xname{font-size:11px;font-weight:700;color:var(--on-sv,#9aa0a8);text-transform:uppercase;letter-spacing:.04em;padding:14px 14px 2px}
    /* Claude-Key-Dialog (Testmodus) */
    .elio-keyov{position:absolute;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,12,16,.55)}
    .elio-keybox{width:100%;max-width:400px;box-sizing:border-box;background:var(--surface,#fff);border-radius:22px;padding:20px;box-shadow:0 24px 60px rgba(0,0,0,.4)}
    .elio-keybox h3{margin:0 0 6px;font-size:18px;font-weight:800;color:var(--on-surface,#1b1e24)}
    .elio-keybox p{margin:0 0 6px;font-size:13px;line-height:1.5;color:var(--on-sv,#8a9098)}
    .elio-keybox label{display:block;font-size:12px;font-weight:700;color:var(--on-sv,#8a9098);margin:12px 2px 5px}
    .elio-keybox input{width:100%;box-sizing:border-box;border:0;background:var(--sc,#eef0f3);border-radius:13px;padding:12px 14px;font-size:15px;color:var(--on-surface,#1b1e24);font-family:var(--font)}
    .elio-keyrow{display:flex;gap:10px;justify-content:flex-end;margin-top:18px}
    .elio-keyb{height:44px;border:0;border-radius:22px;padding:0 20px;font-size:14.5px;font-weight:700;cursor:pointer;background:var(--sc-high,#e8e9ed);color:var(--on-surface,#1b1e24);font-family:var(--font)}
    .elio-keyb.prim{background:var(--erot);color:#fff}
    .elio-bbild{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;margin:12px 0 2px;align-self:flex-end;max-width:84%}
    .elio-bbild img{width:128px;max-width:46vw;border-radius:16px;display:block}
    .elio-bfiles{align-self:flex-end;max-width:84%;display:flex;flex-direction:column;gap:6px;margin:10px 0 2px}
    .elio-bfile{display:flex;align-items:center;gap:10px;background:var(--sc,#EFF0F3);border:0;border-radius:14px;padding:9px 11px;width:100%;box-sizing:border-box;text-align:left;cursor:pointer;color:inherit;font-family:var(--font);-webkit-tap-highlight-color:transparent;transition:background .12s}
    .elio-bfile:active{background:var(--sc-high,#e2e4e8)}
    /* Betriebshandbuch-Leser (Vollbild in Elio) */
    .elio-leser{position:absolute;inset:0;z-index:5;background:var(--surface,#fff);display:flex;flex-direction:column}
    .elio-lkopf{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 10px}
    .elio-lkopf b{font-size:16px;line-height:1.25}
    .elio-linh{flex:1;overflow:auto;padding:12px 18px calc(28px + env(safe-area-inset-bottom,0px));font-size:15px;line-height:1.65}
    .elio-linh h4{font-size:16px;margin:20px 0 7px;font-weight:700}
    .elio-linh p{margin:0 0 11px}
    .elio-linh ul{margin:0 0 12px;padding-left:20px}
    .elio-linh li{margin:4px 0}
    .elio-linh .elio-hint2{background:var(--sc-low,rgba(128,128,128,.1));border-radius:10px;padding:10px 13px;margin:0 0 11px}
    /* Schublade (Menü) links */
    .elio-drawback{position:absolute;inset:0;z-index:7;background:rgba(10,12,16,.34);opacity:0;pointer-events:none;transition:opacity .22s}
    .elio-drawback.auf{opacity:1;pointer-events:auto}
    .elio-draw{position:absolute;top:0;left:0;bottom:0;z-index:8;width:84%;max-width:324px;background:var(--surface,#fff);box-shadow:4px 0 34px rgba(0,0,0,.22);display:flex;flex-direction:column;transform:translateX(-102%);transition:transform .24s cubic-bezier(.2,.8,.2,1)}
    .elio-draw.auf{transform:translateX(0)}
    .elio-dk{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 6px}
    .elio-such{flex:1;display:flex;align-items:center;gap:9px;background:var(--sc-low,#f3f4f6);border-radius:13px;padding:10px 13px;color:var(--on-sv,#8a9098);font-size:14px}
    .elio-such svg{width:17px;height:17px;flex:0 0 auto}
    .elio-dtop{padding:4px 8px 2px}
    .elio-dsec{font-size:11px;font-weight:700;color:var(--on-sv,#9aa0a8);text-transform:uppercase;letter-spacing:.04em;padding:14px 16px 5px}
    .elio-dlist{flex:1;overflow:auto;overscroll-behavior:contain;padding:0 8px 8px}
    .elio-dleer{color:var(--on-sv,#9aa0a8);font-size:13px;padding:8px 16px}
    .elio-dfuss{padding:8px;border-top:1px solid var(--outline-variant,rgba(0,0,0,.08))}
    .elio-prof{display:flex;align-items:center;gap:11px;padding:9px 12px;margin-top:4px;border-radius:26px;cursor:default}
    .elio-pav{width:38px;height:38px;border-radius:50%;background:var(--sec-c,#eadbd9);color:var(--on-sec-c,#2c1514);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14.5px;flex:0 0 auto}
    .elio-pinfo{min-width:0;display:flex;flex-direction:column;line-height:1.22}
    .elio-pz{display:flex;align-items:center;gap:6px;min-width:0}
    .elio-pinfo b{font-size:14px;font-weight:700;color:var(--on-surface,#1b1e24);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .elio-pinfo small{font-size:12px;color:var(--on-sv,#8a9098);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    /* Profilbild (aus dem Nutzerkonto) statt Initialen, wenn vorhanden */
    .elio-pav.mit-bild{background-size:cover;background-position:center;color:transparent;font-size:0}
    /* Rollen-Badge wie in den übrigen Apps */
    .elio-prolle{flex:0 0 auto;font-size:10.5px;font-weight:800;padding:1px 7px;border-radius:9px;background:var(--sec-c,#eadbd9);color:var(--on-sec-c,#2c1514);white-space:nowrap}
    .elio-di{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;border:0;background:transparent;color:var(--on-surface,#1b1e24);padding:11px 14px;font:600 14.5px var(--font);cursor:pointer;text-align:left;border-radius:13px}
    .elio-di:active{background:rgba(128,128,128,.1)}
    .elio-di.akt{background:var(--efl)}
    .elio-di svg{width:19px;height:19px;flex:0 0 auto;color:var(--on-sv,#6a6f78)}
    .elio-di.akt svg{color:var(--erot)}
    .elio-di .elio-dt{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    /* Desktop: Kopf-Umschalter statt X; Seitenleiste angedockt und ein-/ausklappbar */
    .elio-nurdesk{display:none!important}
    .elio-popout .elio-nurdesk{display:flex!important}
    .elio-popout .elio-nurmob{display:none!important}
    .elio-popout .elio-drawback{display:none}
    .elio-popout .elio-draw{width:272px;max-width:272px;box-shadow:none;border-right:1px solid var(--outline-variant,rgba(0,0,0,.08))}
    .elio-popout .elio-panel{box-sizing:border-box;transition:padding-left .24s cubic-bezier(.2,.8,.2,1)}
    .elio-popout .elio-panel.drawon{padding-left:272px}
    /* Seitenleiste im System-Look (wie die App-Navigation): --sc-low-Flaeche, Pillen-Eintraege, aktiv als Tonflaeche */
    .elio-popout .elio-draw{background:var(--sc-low)}
    .elio-popout .elio-such{background:var(--sc)}
    .elio-popout .elio-dtop{padding:4px 10px 2px}
    .elio-popout .elio-dlist{padding:0 10px 8px}
    .elio-popout .elio-di{height:52px;border-radius:26px;padding:0 16px;gap:12px;font-size:14.5px}
    .elio-popout .elio-di svg{width:22px;height:22px}
    .elio-popout .elio-di:not(.akt):hover{background:color-mix(in srgb,var(--on-surface) 6%,transparent)}
    .elio-popout .elio-di.akt{background:var(--sec-c);color:var(--on-sec-c)}
    .elio-popout .elio-di.akt svg{color:var(--on-sec-c)}
    .elio-popout .elio-dfuss{border-top-color:color-mix(in srgb,var(--on-surface) 9%,transparent)}
    /* PC-Fenster (Max 10.12.2026 „komplett beschissen“): Fußbereich der Seitenleiste untereinander statt nebeneinander (lief über die Eingabe),
       Chat und Eingabe als mittige Spalte wie bei ChatGPT statt über die volle Fensterbreite */
    .elio-popout .elio-dfuss{flex-direction:column;align-items:stretch;gap:2px;padding:8px 10px 12px}
    .elio-popout .elio-dfuss .elio-prof{margin-top:6px}
    .elio-popout .elio-body{padding-left:max(24px,calc((100% - 760px)/2));padding-right:max(24px,calc((100% - 760px)/2))}
    .elio-popout .elio-fuss{padding:8px max(24px,calc((100% - 784px)/2)) 22px}
    /* ===== PC-Fenster als Arbeitsplatz (Max 10.12.2026) ===== */
    .elio-popout .elio-kopf{display:flex;align-items:center;gap:2px;padding:8px 12px 6px;min-height:56px}
    .elio-popout .elio-kopf>.neokopf{display:none}
    .elio-popout .elio-kleft{flex:1;min-width:0;gap:2px}
    .elio-popout .elio-kright{gap:2px}
    .elio-popout .elio-kopf .elio-kbtn{width:38px;height:38px;border-radius:12px;background:transparent;box-shadow:none;border:0;color:var(--on-sv,#4A4D55);position:relative}
    .elio-popout .elio-kopf .elio-kbtn svg{width:21px;height:21px}
    .elio-popout .elio-kopf .elio-kbtn:hover:not(:disabled){background:color-mix(in srgb,var(--on-surface) 7%,transparent);color:var(--on-surface)}
    .elio-popout .elio-kopf .elio-kbtn:disabled{opacity:.32;cursor:default}
    .elio-popout .elio-kopf .elio-kbtn.an{background:var(--sec-c);color:var(--on-sec-c)}
    .elio-popout .elio-kopf #elio-kruf{margin-left:4px}
    .elio-titel{display:inline-flex;align-items:center;gap:4px;min-width:0;max-width:min(460px,100%);height:38px;margin-left:6px;padding:0 10px 0 12px;border:0;border-radius:12px;background:transparent;color:var(--on-surface);font:700 15px var(--font);cursor:pointer}
    .elio-titel span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .elio-titel svg{width:18px;height:18px;flex:none;color:var(--on-sv)}
    .elio-titel:hover{background:color-mix(in srgb,var(--on-surface) 7%,transparent)}
    .elio-badge{position:absolute;top:3px;right:3px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:var(--erot);color:#fff;font:800 10px/16px var(--font);font-style:normal;text-align:center}
    .elio-kav{display:inline-flex;margin:0 4px}.elio-kav .elio-pav{width:30px;height:30px;font-size:12px}
    .elio-dmback{position:absolute;inset:0;z-index:30;display:none}.elio-dmback.auf{display:block}
    .elio-dmenu{position:absolute;z-index:31;width:290px;max-height:min(70vh,560px);overflow:auto;background:var(--surface,#fff);border-radius:18px;padding:8px;box-shadow:0 14px 44px rgba(0,0,0,.22);display:none;transform-origin:top;animation:elioMAuf .14s ease-out}
    .elio-dmenu.auf{display:block}.elio-dmenu.elio-dm-akt{width:340px}
    @keyframes elioMAuf{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}
    .elio-mi{display:flex;align-items:center;gap:12px;width:100%;min-height:42px;padding:6px 12px;border:0;border-radius:12px;background:transparent;color:var(--on-surface);font:600 13.5px var(--font);text-align:left;cursor:pointer}
    .elio-mi svg{width:19px;height:19px;flex:none;color:var(--on-sv)}
    .elio-mi span{flex:1;min-width:0}
    .elio-mi small{color:var(--on-sv);font-weight:600;font-size:12px;text-align:right;flex:0 1 auto;min-width:0;max-width:50%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .elio-mi:hover:not(:disabled):not(.info){background:color-mix(in srgb,var(--on-surface) 7%,transparent)}
    .elio-mi:disabled{opacity:.4;cursor:default}
    .elio-mi.info{cursor:default}
    .elio-mi.rot,.elio-mi.rot svg{color:var(--erot)}
    .elio-mtr{height:1px;background:color-mix(in srgb,var(--on-surface) 9%,transparent);margin:6px 8px}
    .elio-mkopf{font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--on-sv);padding:8px 12px 6px}
    .elio-mleer{margin:2px 12px 8px;font-size:12.5px;line-height:1.45;color:var(--on-sv)}
    .elio-mein{padding:2px 6px 8px}.elio-mein input{width:100%;box-sizing:border-box;height:42px;border:0;border-radius:12px;background:var(--sc,#EFF0F3);padding:0 14px;font:600 14px var(--font);color:var(--on-surface);outline:none}
    .elio-mbtns{display:flex;justify-content:flex-end;gap:6px;padding:0 6px 4px}
    .elio-mb{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border:0;border-radius:18px;background:var(--sc,#EFF0F3);color:var(--on-surface);font:700 13px var(--font);cursor:pointer}
    .elio-mb.voll{background:var(--erot);color:#fff}.elio-mb svg{width:17px;height:17px}
    .elio-ag{font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--on-sv);padding:10px 12px 6px}
    .elio-ak{background:var(--sc-low,#F5F5F7);border-radius:14px;padding:10px 12px;margin:0 4px 6px}
    .elio-akk{display:flex;align-items:center;gap:8px}.elio-akk b{flex:1;font-size:13px}
    .elio-ak small{display:block;margin-top:3px;font-size:12px;color:var(--on-sv)}
    .elio-tag{font-size:11px;font-weight:800;padding:2px 8px;border-radius:9px;background:var(--sc);color:var(--on-sv)}
    .elio-tag.laeuft{background:var(--pc,#FFDAD8);color:#7a0d18}.elio-tag.warten{background:#FFF0C2;color:#6b5000}.elio-tag.fertig{background:#D9F2E3;color:#1E7A46}
    /* Seitenleiste: Gruppen ein-/ausklappbar, kein X und kein „Elio schließen“ im Fenster */
    .elio-popout .elio-dk [data-elio="drawzu"],.elio-popout .elio-dfuss [data-elio="zu"]{display:none!important}
    .elio-dgrp{display:flex;align-items:center;gap:4px;width:100%;border:0;background:transparent;cursor:pointer;text-align:left;font-family:var(--font)}
    .elio-dgrp svg{width:15px;height:15px;transition:transform .15s}.elio-dgrp.zu svg{transform:rotate(-90deg)}
    /* Start: Begrüßung, Eingabe und Fähigkeiten mittig */
    .elio-hmask{display:block;width:64px;height:64px;margin:0 auto 12px}
    .elio-start{display:none}
    .elio-popout .elio-panel.leer .elio-body{flex:0 0 auto;margin-top:auto;overflow:visible}
    .elio-popout .elio-panel.leer .elio-body .elio-hallo{margin:0}
    .elio-popout .elio-panel.leer .elio-hallo b{font-size:28px}
    .elio-popout .elio-panel.leer .elio-start{display:block;margin-bottom:auto;padding:4px max(24px,calc((100% - 784px)/2)) 32px}
    .elio-popout .elio-panel.leer.seiteon .elio-start,.elio-popout .elio-panel.leer.drawon .elio-start{padding-left:max(24px,calc((100% - 784px)/2));padding-right:max(24px,calc((100% - 784px)/2))}
    .elio-slbl{font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--on-sv);margin:18px 4px 8px}
    .elio-skills{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
    .elio-sk{display:flex;gap:12px;align-items:flex-start;text-align:left;border:0;background:var(--sc-low,#F5F5F7);border-radius:18px;padding:12px 14px;cursor:pointer;color:var(--on-surface);font-family:var(--font)}
    .elio-sk:hover{background:color-mix(in srgb,var(--on-surface) 6%,var(--sc-low,#F5F5F7))}
    .elio-ski{width:36px;height:36px;border-radius:12px;background:var(--pc,#FFDAD8);color:#7a0d18;display:flex;align-items:center;justify-content:center;flex:none}.elio-ski svg{width:19px;height:19px}
    .elio-sk b{display:block;font-size:13.5px}.elio-sk small{display:block;font-size:12px;color:var(--on-sv);line-height:1.35;margin-top:2px}
    .elio-bbild img{cursor:zoom-in}
    /* Seitenbereich rechts */
    .elio-seite{display:none}
    .elio-popout .elio-panel.seiteon{padding-right:var(--elio-sw,460px)}
    .elio-popout .elio-panel.seiteon .elio-seite{display:flex}
    .elio-seite{position:absolute;top:0;right:0;bottom:0;width:var(--elio-sw,460px);z-index:7;flex-direction:column;background:var(--sc-low,#F5F5F7);box-sizing:border-box}
    .elio-sgriff{position:absolute;left:-4px;top:0;bottom:0;width:8px;cursor:col-resize;z-index:2}
    .elio-sgriff::after{content:"";position:absolute;left:3px;top:0;bottom:0;width:2px;background:transparent;transition:background .15s}
    .elio-sgriff:hover::after,.elio-panel.zieht .elio-sgriff::after{background:var(--erot)}
    .elio-panel.zieht,.elio-panel.zieht *{user-select:none;cursor:col-resize}.elio-panel.zieht iframe{pointer-events:none}
    .elio-sreiter{display:flex;align-items:center;gap:4px;padding:8px 8px 0;min-height:44px;overflow-x:auto;scrollbar-width:none}
    .elio-re{display:flex;align-items:center;gap:7px;height:36px;max-width:190px;padding:0 6px 0 12px;border-radius:12px 12px 0 0;font-size:12.5px;font-weight:700;color:var(--on-sv);cursor:pointer;flex:none}
    .elio-re>svg{width:16px;height:16px;flex:none}.elio-ret{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .elio-re.akt{background:var(--surface,#fff);color:var(--on-surface)}
    .elio-rex{width:22px;height:22px;border:0;border-radius:6px;background:transparent;color:inherit;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:.55;flex:none}.elio-rex svg{width:13px;height:13px}.elio-rex:hover{opacity:1;background:var(--sc)}
    .elio-kb2{width:34px;height:34px;border:0;border-radius:10px;background:transparent;color:var(--on-sv);display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none;text-decoration:none}
    .elio-kb2 svg{width:18px;height:18px}.elio-kb2:hover{background:color-mix(in srgb,var(--on-surface) 7%,transparent);color:var(--on-surface)}
    .elio-sinhalt{flex:1;min-height:0;margin:0 8px 8px;background:var(--surface,#fff);border-radius:0 16px 16px 16px;display:flex;flex-direction:column;overflow:hidden}
    .elio-sreiter:empty+.elio-sinhalt{border-radius:16px}
    .elio-rbar{display:flex;align-items:center;gap:8px;padding:8px 10px;flex:none}
    .elio-rt{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.elio-rbar small{color:var(--on-sv);font-size:12px;white-space:nowrap}
    .elio-url{flex:1;min-width:0;height:34px;border:0;border-radius:17px;background:var(--sc-low,#F5F5F7);padding:0 14px;font:600 13px var(--font);color:var(--on-surface);outline:none}
    .elio-rweb{flex:1;width:100%;border:0;background:#fff}
    .elio-rhin{margin:0;padding:6px 12px 8px;font-size:11.5px;color:var(--on-sv);flex:none}
    .elio-rbild{flex:1;min-height:0;margin:0 10px 10px;border-radius:12px;background:#1d1f24;display:flex;align-items:center;justify-content:center;overflow:hidden}
    .elio-rbild img{max-width:100%;max-height:100%;object-fit:contain}
    .elio-rdat{flex:1;min-height:0;overflow:auto;padding:0 12px 12px}
    .elio-sleer{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:24px;color:var(--on-sv)}
    .elio-sleer>svg{width:34px;height:34px;opacity:.6}.elio-sleer b{color:var(--on-surface);font-size:15px}.elio-sleer p{margin:0 0 6px;font-size:13px;line-height:1.45;max-width:280px}
    .elio-popout .elio-panel.seiteon .elio-body{padding-left:max(24px,calc((100% - 760px)/2));padding-right:max(24px,calc((100% - 760px)/2))}
    /* ===== Etappe 2 (Max 10.12.2026): kompakter wie Claude Desktop, Seitenbereich abgesetzt, Konto + Gerät unten links ===== */
    .elio-popout #elio-kruf{display:none!important}
    .elio-popout .elio-kopf{min-height:48px;padding:6px 10px 4px}
    .elio-popout .elio-kopf .elio-kbtn{width:34px;height:34px;border-radius:10px}.elio-popout .elio-kopf .elio-kbtn svg{width:19px;height:19px}
    .elio-popout .elio-titel{height:34px;font-size:14px;margin-left:4px}
    .elio-popout .elio-dk{padding:10px 10px 4px}
    .elio-popout .elio-such{padding:8px 12px;font-size:13.5px;border-radius:10px}
    .elio-popout .elio-di{height:36px;border-radius:10px;padding:0 10px;gap:10px;font-size:13.5px;font-weight:500}
    .elio-popout .elio-di svg{width:18px;height:18px}
    .elio-popout .elio-dsec{padding:12px 10px 4px;font-size:11.5px;text-transform:none;letter-spacing:0;font-weight:600}
    .elio-popout .elio-draw,.elio-popout .elio-panel.drawon{--elio-dw:260px}
    .elio-popout .elio-draw{width:260px;max-width:260px}
    .elio-popout .elio-panel.drawon{padding-left:260px}
    .elio-popout .elio-dfuss{border-top:0;padding:6px 8px 10px}
    .elio-popout .elio-dfuss [data-elio="verbinden2"],.elio-popout .elio-dfuss [data-elio="leeren"]{display:none!important}
    .elio-pfz{display:flex;align-items:center;gap:4px}
    .elio-pfz .elio-prof{flex:1;min-width:0;margin:0;padding:6px 8px;border:0;background:transparent;border-radius:10px;cursor:pointer;text-align:left;font-family:var(--font);color:var(--on-surface)}
    .elio-pfz .elio-prof:hover,.elio-gbtn:hover{background:color-mix(in srgb,var(--on-surface) 7%,transparent)}
    .elio-pfz .elio-pav{width:30px;height:30px;font-size:12px}
    .elio-pfz .elio-pinfo b{font-size:13px}.elio-pfz .elio-pinfo small{font-size:11.5px}
    .elio-pfz .elio-prof>svg{width:15px;height:15px;color:var(--on-sv);margin-left:auto;flex:none}
    .elio-gbtn{position:relative;width:34px;height:34px;border:0;border-radius:10px;background:transparent;color:var(--on-sv);display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}
    .elio-gbtn svg{width:19px;height:19px}
    .elio-gdot{position:absolute;right:5px;bottom:7px;width:8px;height:8px;border-radius:50%;background:#1E9E55;box-shadow:0 0 0 2px var(--sc-low,#F5F5F7)}
    .elio-gdot.off{background:#E8A400}
    .elio-gdot.inl{position:static;display:inline-block;margin-right:6px;box-shadow:none;vertical-align:1px}
    .elio-mthumb{width:24px;height:24px;border-radius:6px;object-fit:cover;flex:none}
    .elio-dmenu{width:270px;border-radius:14px;padding:6px}.elio-mi{min-height:36px;font-size:13px;border-radius:9px;padding:5px 10px;gap:10px}.elio-mi svg{width:18px;height:18px}
    /* Chat und Eingabe kompakter */
    .elio-popout .elio-b{font-size:14.5px;line-height:1.55}
    .elio-popout .elio-b.ich{padding:9px 14px;border-radius:18px}
    .elio-popout .elio-pill{border:0;border-radius:22px;padding:4px 6px}
    .elio-popout .elio-ein{font-size:14.5px;padding:8px 8px 2px}
    .elio-popout .elio-plusbtn,.elio-popout .elio-send{width:34px;height:34px}
    .elio-popout .elio-micbtn{width:36px;height:36px;color:var(--on-sv)}.elio-popout .elio-micbtn svg{width:20px;height:20px}
    .elio-popout .elio-fuss{padding-bottom:16px}
    .elio-popout .elio-panel.leer .elio-hallo b{font-size:24px}
    .elio-popout .elio-hmask{width:52px;height:52px;margin-bottom:10px}
    .elio-popout .elio-sk{padding:10px 12px;border-radius:14px}.elio-popout .elio-ski{width:32px;height:32px;border-radius:10px}.elio-popout .elio-ski svg{width:17px;height:17px}
    .elio-popout .elio-sk b{font-size:13px}.elio-popout .elio-sk small{font-size:11.5px}
    .elio-popout .elio-skills{grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}
    /* Seitenbereich optisch abgesetzt: eigene Karte mit Abstand; Griff als Linie in der Lücke */
    .elio-popout .elio-seite{top:8px;right:8px;bottom:8px;width:calc(var(--elio-sw,460px) - 14px);background:var(--sc-low,#F5F5F7);border-radius:16px;box-shadow:0 1px 3px rgba(0,0,0,.06)}
    .elio-popout .elio-sgriff{left:-10px;width:12px}
    .elio-popout .elio-sgriff::after{left:5px;width:2px;border-radius:1px}
    .elio-popout .elio-sgriff:hover::after,.elio-popout .elio-panel.zieht .elio-sgriff::after{background:var(--erot)}
    .elio-popout .elio-sinhalt{border-radius:0 12px 12px 12px;margin:0 6px 6px}
    .elio-popout .elio-sreiter{padding:6px 6px 0;min-height:40px}
    .elio-popout .elio-re{height:32px;font-size:12px;border-radius:10px 10px 0 0}
    /* Vollbild: Seitenbereich über den ganzen Chat, „Chat anzeigen“ holt ihn zurück */
    .elio-popout .elio-panel.seitevoll .elio-seite{width:auto;left:8px}
    .elio-popout .elio-panel.seitevoll.drawon .elio-seite{left:268px}
    .elio-popout .elio-panel.seitevoll .elio-sgriff{display:none}
    .elio-chatzeig{height:30px;padding:0 12px;font-size:12.5px}.elio-chatzeig svg{width:15px;height:15px}
    .elio-sreiter .elio-sp,.elio-rbar .elio-sp{flex:1}
    /* Reiterleiste wie Google Chrome (Max 10.12.2026): Leiste dunkler, aktiver Reiter verschmilzt mit dem Inhalt (Rundung nach außen),
       Trennstriche zwischen inaktiven Reitern, Hover als Pille, X je Reiter, „+“ direkt dahinter */
    .elio-popout .elio-seite{background:var(--sc,#EFF0F3)}
    .elio-popout .elio-sreiter{align-items:flex-end;gap:0;padding:6px 6px 0 6px;min-height:42px;overflow:visible}
    .elio-popout .elio-sreiter>.elio-kb2{align-self:center;margin-bottom:-2px}
    .elio-popout .elio-sreiter>.elio-kb2[data-elio="splus"]{width:28px;height:28px;border-radius:50%;margin-left:4px}
    .elio-popout .elio-re{position:relative;isolation:isolate;flex:0 1 220px;min-width:44px;max-width:220px;height:34px;padding:0 6px 0 11px;gap:8px;border-radius:9px 9px 0 0;font-size:12px;font-weight:500;color:var(--on-sv);background:transparent}
    .elio-popout .elio-re::before{content:"";position:absolute;left:0;top:9px;bottom:9px;width:1px;background:color-mix(in srgb,var(--on-surface) 22%,transparent)}
    .elio-popout .elio-re:first-child::before,.elio-popout .elio-re:hover::before,.elio-popout .elio-re:hover+.elio-re::before,.elio-popout .elio-re.akt+.elio-re::before{opacity:0}
    .elio-popout .elio-re:not(.akt)::after{content:"";position:absolute;inset:3px 2px 4px 2px;border-radius:8px;background:transparent;z-index:-1;transition:background .12s}
    .elio-popout .elio-re:not(.akt):hover::after{background:color-mix(in srgb,var(--on-surface) 7%,transparent)}
    .elio-popout .elio-re:not(.akt):hover{color:var(--on-surface)}
    .elio-popout .elio-re.akt{background:var(--surface,#fff);color:var(--on-surface);z-index:1}
    .elio-popout .elio-re.akt::before,.elio-popout .elio-re.akt::after{content:"";position:absolute;bottom:0;top:auto;width:10px;height:10px;opacity:1;border-radius:0}
    .elio-popout .elio-re.akt::before{left:-10px;background:radial-gradient(circle at 0 0,transparent 9.5px,var(--surface,#fff) 10px)}
    .elio-popout .elio-re.akt::after{right:-10px;inset:auto -10px 0 auto;background:radial-gradient(circle at 100% 0,transparent 9.5px,var(--surface,#fff) 10px)}
    .elio-popout .elio-re.akt:first-child::before{display:none}
    .elio-popout .elio-re>svg{width:16px;height:16px}
    .elio-popout .elio-ret{flex:1;min-width:0}
    .elio-popout .elio-rex{width:20px;height:20px;padding:0;border-radius:50%;opacity:.75}
    .elio-popout .elio-rex svg{flex:none}
    .elio-popout .elio-rex svg{width:14px;height:14px}
    .elio-popout .elio-rex:hover{opacity:1;background:color-mix(in srgb,var(--on-surface) 12%,transparent)}
    .elio-popout .elio-sinhalt{border-radius:0 12px 12px 12px}
    .elio-popout .elio-seite.erstakt .elio-sinhalt{border-top-left-radius:0}
    .elio-popout .elio-seite:not(.erstakt) .elio-sinhalt{border-top-left-radius:12px}
    .elio-fk{width:26px;height:26px;border-radius:7px;flex:none;display:flex;align-items:center;justify-content:center;color:var(--fk);background:color-mix(in srgb,var(--fk) 14%,transparent)}
    .elio-fk svg{width:16px;height:16px}
    .elio-mi .elio-fk{flex:none}
    .elio-fk svg,.elio-mi .elio-fk svg{color:var(--fk)!important}   /* sonst färbt .elio-mi svg die Symbole grau */
    /* Startansicht im Seitenbereich etwas größer – wie Claude Desktop (Max 10.12.2026) */
    .elio-sstart{padding:24px max(20px,calc((100% - 440px)/2))}
    .elio-sstart .elio-sslbl{font-size:13.5px;padding:18px 10px 8px}
    .elio-sstart .elio-mi{min-height:46px;font-size:15.5px;gap:14px;padding:6px 10px}
    .elio-sstart .elio-mi small{font-size:12.5px}
    .elio-sstart .elio-fk{width:32px;height:32px;border-radius:9px}.elio-sstart .elio-fk svg{width:19px;height:19px}
    .elio-sstart .elio-mthumb{width:32px;height:32px;border-radius:9px}
    .elio-sstart .elio-neuraster{gap:4px 10px}
    .elio-sstart .elio-sshin{font-size:14px;margin-top:22px}
    .elio-sstart{flex:1;overflow:auto;display:flex;flex-direction:column;justify-content:center;padding:20px max(16px,calc((100% - 380px)/2))}
    .elio-sslbl{font-size:12px;font-weight:700;color:var(--on-sv);padding:14px 10px 6px}
    .elio-sstart .elio-mi{min-height:38px}
    .elio-neuraster{display:grid;grid-template-columns:1fr 1fr;gap:2px 6px}
    .elio-sshin{margin:18px 10px 0;font-size:12.5px;line-height:1.45;color:var(--on-sv)}
    .elio-lnk{border:0;background:none;padding:0;color:var(--erot);font:700 inherit/inherit var(--font);font-size:inherit;cursor:pointer;text-decoration:underline}


    /* ===== Handy-Seitenleiste im M3-Look (wie Desktop/App) ===== */
    .elio-draw{background:var(--sc-low,#f3f4f6);border-radius:0 24px 24px 0;box-shadow:6px 0 44px rgba(0,0,0,.3)}
    .elio-popout .elio-draw{border-radius:0;box-shadow:none}
    .elio-dk{padding:calc(14px + env(safe-area-inset-top,0px)) 14px 8px}
    .elio-dmarke{flex:1;font-size:22px;font-weight:800;color:var(--on-surface,#1b1e24);padding-left:4px;letter-spacing:-.01em}
    .elio-dx{width:40px;height:40px;border:0;border-radius:50%;background:var(--sc,#e9eaee);color:var(--on-surface,#1b1e24);display:flex;align-items:center;justify-content:center;flex:0 0 auto;cursor:pointer;transition:background .12s}
    .elio-dx:active{background:rgba(128,128,128,.25)}
    .elio-dx svg{width:20px;height:20px}
    /* „Neuer Chat" als großer M3-Filled-Button */
    .elio-dtop{padding:4px 14px 6px}
    .elio-dneu{width:100%;height:50px;border:0;border-radius:25px;background:var(--fab,var(--sec-c,#eadbd9));color:var(--on-fab,var(--on-sec-c,#2c1514));font:700 15px var(--font);display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;box-shadow:var(--e1,0 2px 6px rgba(0,0,0,.18));transition:filter .12s}
    .elio-dneu:active{filter:brightness(.93)}
    .elio-dneu svg{width:21px;height:21px}
    /* Abschnitts-Überschrift */
    .elio-dsec{padding:12px 20px 5px}
    /* Listen-Pillen (wie Desktop) + Drei-Punkte-Menü am Ende */
    .elio-dlist{padding:0 10px 8px}
    .elio-di{height:50px;border-radius:25px;padding:0 6px 0 16px;gap:12px;font:600 14.5px var(--font)}
    .elio-di.akt{background:var(--sec-c,#eadbd9);color:var(--on-sec-c,#2c1514)}
    .elio-di.akt svg{color:var(--on-sec-c,#2c1514)}
    .elio-di svg{width:21px;height:21px}
    .elio-chatmenu{margin-left:auto;width:34px;height:34px;border-radius:50%;background:transparent;color:var(--on-sv,#8a9098);display:flex;align-items:center;justify-content:center;flex:0 0 auto;cursor:pointer;transition:background .12s}
    .elio-chatmenu:active{background:rgba(128,128,128,.22)}
    .elio-chatmenu svg{width:18px;height:18px}
    .elio-di.akt .elio-chatmenu{color:var(--on-sec-c,#2c1514)}
    /* Fuß mobil: eine Zeile – Avatar · Suche · Zahnrad */
    .elio-dfussm{padding:6px 12px calc(10px + env(safe-area-inset-bottom,0px))}
    .elio-dbar{display:flex;align-items:center;gap:10px}
    .elio-dbar .elio-such{flex:1;border:0;font:inherit;background:var(--sc,#e9eaee);border-radius:22px;height:44px;padding:0 16px;color:var(--on-sv,#8a9098)}
    .elio-such .elio-suchic{display:flex;flex:0 0 auto}
    .elio-such input.elio-suchein{flex:1;min-width:0;width:100%;border:0;background:transparent;outline:none;font:inherit;color:var(--on-surface,#1b1e24);padding:0}
    .elio-such input.elio-suchein::placeholder{color:var(--on-sv,#8a9098)}
    .elio-avbtn{width:44px;height:44px;border:0;border-radius:50%;background:var(--sec-c,#eadbd9);color:var(--on-sec-c,#2c1514);padding:0;flex:0 0 auto;cursor:pointer;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;overflow:hidden}
    .elio-avbtn.mit-bild{background-size:cover;background-position:center;color:transparent;font-size:0}
    .elio-dbbtn{width:44px;height:44px;border-radius:50%;background:var(--sc,#e9eaee);color:var(--on-surface,#1b1e24);border:0;display:flex;align-items:center;justify-content:center;flex:0 0 auto;cursor:pointer;transition:background .12s}
    .elio-dbbtn:active{background:rgba(128,128,128,.25)}
    .elio-dbbtn svg{width:22px;height:22px}
    /* Chat-Kontextmenü (M3) */
    .elio-cmback{position:absolute;inset:0;z-index:13;display:none}
    .elio-cmback.auf{display:block}
    .elio-cmenu{position:absolute;z-index:14;min-width:186px;background:var(--sc-high,#fff);border-radius:16px;box-shadow:0 14px 34px rgba(0,0,0,.28),0 2px 6px rgba(0,0,0,.16);padding:6px;display:none;flex-direction:column;animation:elioPop .14s cubic-bezier(.2,.8,.2,1)}
    .elio-cmenu.auf{display:flex}
    .elio-cmi{display:flex;align-items:center;gap:12px;border:0;background:transparent;color:var(--on-surface,#1b1e24);font:600 14px var(--font);text-align:left;padding:11px 14px;border-radius:12px;cursor:pointer}
    .elio-cmi:active{background:rgba(128,128,128,.14)}
    .elio-cmi svg{width:19px;height:19px;color:var(--on-sv,#6a6f78);flex:0 0 auto}
    .elio-cmi.rot,.elio-cmi.rot svg{color:var(--erot,#e11d2f)}
    /* ===== Einstellungen-Overlay ===== */
    .elio-einst{position:absolute;inset:0;z-index:12;background:var(--surface,#fff);display:flex;flex-direction:column}
    .elio-ekopf{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 10px}
    .elio-ekopf b{font-size:17px}
    .elio-einh{flex:1;overflow:auto;overscroll-behavior:contain;padding:4px 10px calc(28px + env(safe-area-inset-bottom,0px))}
    .elio-eprof{display:flex;align-items:center;gap:13px;padding:10px 12px 14px}
    .elio-eav{width:54px;height:54px;border-radius:50%;background:var(--sec-c,#eadbd9);color:var(--on-sec-c,#2c1514);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:19px;flex:0 0 auto}
    .elio-eav.mit-bild{background-size:cover;background-position:center;color:transparent;font-size:0}
    .elio-epinfo{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:3px}
    .elio-epinfo b{font-size:17px;font-weight:800;color:var(--on-surface,#1b1e24)}
    .elio-epinfo small{font-size:13px;color:var(--on-sv,#8a9098);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .elio-esec{font-size:11px;font-weight:700;color:var(--on-sv,#9aa0a8);text-transform:uppercase;letter-spacing:.04em;padding:14px 12px 4px}
    .elio-ever{font-size:13px;color:var(--on-sv,#8a9098);padding:4px 14px 10px}
    .elio-etog{margin-left:auto;width:42px;height:25px;border-radius:13px;background:rgba(128,128,128,.32);position:relative;flex:0 0 auto;transition:background .15s}
    .elio-etog::after{content:"";position:absolute;top:3px;left:3px;width:19px;height:19px;border-radius:50%;background:#fff;transition:transform .15s}
    .elio-etog.an{background:var(--erot,#e11d2f)}
    .elio-etog.an::after{transform:translateX(17px)}
    .elio-di-rot svg,.elio-di-rot .elio-dt{color:var(--erot,#e11d2f)}
    /* Popover-Menüs (Anhang / Modell / Plugins) */
    .elio-popback{position:absolute;inset:0;z-index:11;display:none}
    .elio-popback.auf{display:block}
    .elio-pop{position:absolute;z-index:12;background:var(--surface,#fff);border:1px solid var(--outline-variant,rgba(0,0,0,.08));border-radius:17px;box-shadow:0 14px 40px rgba(0,0,0,.5),0 0 0 1px rgba(127,127,127,.2);padding:6px;min-width:212px;display:none;flex-direction:column;animation:elioPop .14s ease}
    .elio-pop.auf{display:flex}
    @keyframes elioPop{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}
    .elio-pop-plus{left:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));transform-origin:bottom left}
    .elio-pop-mod{left:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));transform-origin:bottom left;min-width:236px}
    .elio-pop-plug{left:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));transform-origin:bottom left;min-width:236px}
    @media (min-width:1024px){ .elio-pop-plus,.elio-pop-mod,.elio-pop-plug{bottom:84px} }
    .elio-pi{display:flex;align-items:center;gap:12px;border:0;background:transparent;color:var(--on-surface,#1b1e24);padding:11px 13px;border-radius:12px;font:600 14.5px var(--font);cursor:pointer;text-align:left;white-space:nowrap}
    .elio-pi:active{background:rgba(128,128,128,.1)}
    .elio-pi.akt{background:var(--efl)}
    .elio-pi svg{width:19px;height:19px;flex:0 0 auto;color:var(--on-sv,#6a6f78)}
    .elio-pi.akt svg{color:var(--erot)}
    .elio-pi.rot,.elio-pi.rot svg{color:var(--erot)}
    .elio-pi .elio-mi{display:flex;flex-direction:column;gap:1px;min-width:0}
    .elio-pi .elio-mi b{font-size:14px;font-weight:700}
    .elio-pi .elio-mi small{font-size:11.5px;color:var(--on-sv,#9aa0a8)}
    .elio-pi.akt .elio-mi small{color:var(--on-pc,inherit);opacity:.75}
    .elio-plugh{display:flex;align-items:center;gap:8px;padding:9px 13px 7px;font-size:11px;font-weight:700;color:var(--on-sv,#9aa0a8);text-transform:uppercase;letter-spacing:.04em}
    .elio-plugh span{font-size:10px;color:#fff;background:var(--erot);border-radius:7px;padding:2px 7px;letter-spacing:0}
    /* Telefonmodus – Vorschau (ruhige Irrgang-Oberfläche, kein ChatGPT-Blau) */
    /* minimiert = schwebende Pille oben (wie ChatGPT) */
    .elio-callbar{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:12px;right:12px;z-index:21;display:none;align-items:center;gap:12px;padding:11px 12px 11px 14px;background:var(--sc-high,#2a2a2c);border-radius:40px;box-shadow:0 18px 44px rgba(0,0,0,.34);cursor:pointer}
    .elio-callbar.auf{display:flex}
    .elio-callbar .cbface{width:54px;height:58px;object-fit:contain;flex:0 0 auto;filter:drop-shadow(0 2px 5px rgba(0,0,0,.3))}
    .elio-callbar .cbmid{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;justify-content:center;line-height:1.16;gap:1px}
    .elio-callbar .cbt{font-weight:800;font-size:18px;color:var(--on-surface,#1b1e24);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .elio-callbar .cbtime{font-variant-numeric:tabular-nums;font-weight:600;font-size:15px;color:var(--on-sv,#8a9098)}
    .elio-callbar .cbbtn{width:52px;height:52px;border:0;border-radius:50%;background:var(--on-surface,#1b1e24);color:var(--surface,#fff);display:flex;align-items:center;justify-content:center;flex:0 0 auto;cursor:pointer;transition:transform .12s ease}
    .elio-callbar .cbbtn:active{transform:scale(.93)}
    .elio-callbar .cbbtn svg{width:23px;height:23px}
    .elio-callbar .cbend{width:52px;height:52px;border:0;border-radius:50%;background:var(--erot);color:#fff;display:flex;align-items:center;justify-content:center;flex:0 0 auto;cursor:pointer;transition:transform .12s ease}
    .elio-callbar .cbend:active{transform:scale(.93)}
    .elio-callbar .cbend svg{width:23px;height:23px}
    .elio-neo-wrap{position:relative;display:inline-block;line-height:0}
    .elio-neo-wrap .elio-ph{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transition:opacity .25s ease;pointer-events:none}
    .elio-neo-wrap.bereit .elio-ph{opacity:0}
    .elio-neo-wrap helm-neo{position:relative;display:block}
    .elio-neo-wrap.neokopf{width:50px;flex:0 0 auto;align-self:center;cursor:pointer;z-index:4;transition:transform .32s cubic-bezier(.2,.8,.2,1);transform-origin:50% 6%}
    .elio-neo-wrap.neokopf .elio-ph,.elio-neo-wrap.neokopf helm-neo{pointer-events:none}
    .elio-neo-wrap.neokopf.gross{transform:scale(2.7);z-index:6}
    .elio-neo-wrap.neocall{width:164px}
    .elio-neo{display:block;width:164px;height:auto}
    .elio-neo-kopf{width:50px;height:auto;display:block}
    .elio-call{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;background:var(--surface,#fff);color:var(--on-surface,#1b1e24);transform:translateY(100%);transition:transform .3s cubic-bezier(.2,.8,.2,1)}
    /* Warmer Schein von UNTEN hochlaufend; oben läuft es sauber in den normalen Hintergrund (keine schwarze Kante) */
    .elio-call::before{content:"";position:absolute;inset:0;background:radial-gradient(130% 70% at 50% 108%, rgba(225,29,47,.26), rgba(225,29,47,.08) 42%, transparent 72%);pointer-events:none}
    .elio-call.auf{transform:translateY(0)}
    .elio-call.min{transform:translateY(-100%);pointer-events:none}
    .elio-call.min::before{display:none} /* kein roter Schein-Rest oben, wenn eingeklappt */
    .elio-callkopf{position:relative;z-index:3;width:100%;display:flex;align-items:center;justify-content:flex-start;padding:calc(10px + env(safe-area-inset-top,0px)) 12px 2px}
    /* Einklappen: kleiner runder Knopf oben LINKS in der Ecke (Chevron nach unten) */
    .elio-callmin{width:40px;height:40px;border:0;border-radius:50%;background:rgba(127,127,127,.16);color:var(--on-surface,#e9edf2);cursor:pointer;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;transition:transform .12s ease,background .12s}
    .elio-callmin:active{transform:scale(.92);background:rgba(127,127,127,.28)}
    .elio-callmin svg{width:24px;height:24px}
    /* Maskottchen oben verankert (wie Samsung) – wandert beim Aufklappen des Tastenfeldes nicht mehr */
    .elio-callmid{position:relative;z-index:2;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;text-align:center;padding:14px 24px 0;overflow:visible}
    /* cleaner „Dot" (ohne Funke), weich leuchtend */
    .elio-orb{position:relative;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle at 42% 34%, #ff7580, var(--erot) 70%);box-shadow:0 16px 46px rgba(225,29,47,.38),inset 0 -8px 18px rgba(150,0,16,.32),inset 0 7px 16px rgba(255,255,255,.28);animation:elioOrb 4s ease-in-out infinite}
    .elio-orb::after{content:"";position:absolute;inset:-16px;border-radius:50%;background:radial-gradient(circle, rgba(225,29,47,.2), transparent 70%);z-index:-1;animation:elioGlow 4s ease-in-out infinite}
    @keyframes elioOrb{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
    @keyframes elioGlow{0%,100%{opacity:.45;transform:scale(.95)}50%{opacity:.9;transform:scale(1.1)}}
    .elio-call.spricht .elio-orb{animation:elioOrbT 1.2s ease-in-out infinite}
    @keyframes elioOrbT{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
    @media (prefers-reduced-motion:reduce){.elio-orb,.elio-orb::after,.elio-call.spricht .elio-orb{animation:none}}
    .elio-callname{font-size:24px;font-weight:700;margin-top:28px}
    .elio-callstat{font-size:15px;color:var(--on-sv,#8a9098);margin-top:5px;font-variant-numeric:tabular-nums}
    .elio-callhint{font-size:12px;color:var(--on-sv,#9aa0a8);margin-top:14px;opacity:.85}
    .elio-callunten{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;flex-direction:column;align-items:center;gap:16px;padding:0 16px calc(40px + env(safe-area-inset-bottom,0px))}
    .elio-cbtn{width:62px;height:62px;border:0;border-radius:50%;background:rgba(127,127,127,.16);color:var(--on-surface,#1b1e24);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .12s ease}
    .elio-cbtn:active{transform:scale(.93)}
    .elio-cbtn svg{width:26px;height:26px}
    .elio-cbtn.an{background:var(--on-surface,#1b1e24);color:var(--surface,#fff)}
    .elio-cbtn.end{background:var(--erot);color:#fff;width:70px;height:70px;box-shadow:0 10px 26px rgba(225,29,47,.4)}
    .elio-cbtn.end svg{width:30px;height:30px}
    /* Tastenfeld als OVERLAY über den fest verankerten Buttons – ändert deren Position nie, nichts ruckelt */
    .elio-keypad{position:absolute;left:0;right:0;bottom:calc(228px + env(safe-area-inset-bottom,0px));z-index:3;display:none;flex-direction:column;align-items:center;gap:10px;padding:0 16px}
    .elio-call.keys .elio-keypad{display:flex}
    .elio-call.min .elio-keypad{display:none}
    .elio-callrow{display:flex;align-items:flex-start;justify-content:center;gap:26px}
    .elio-cwrap{display:flex;flex-direction:column;align-items:center;gap:7px;width:78px}
    .elio-clab{font-size:12px;color:var(--on-sv,#9aa0a8);white-space:nowrap}
    /* Tastenfeld offen: Name weg, Zeit rückt nach oben, Code als eigene Zeile darunter – keine Überlappung */
    .elio-call.keys .elio-callname{display:none}
    .elio-call.keys .elio-callhint{display:none}
    .elio-call.keys .elio-callstat{margin-top:24px}
    /* Code-Anzeige: eigene Zeile unter der Zeit, feste Höhe + einzeilig → wächst beim Tippen NICHT */
    .elio-keysdisp{display:none;align-items:center;justify-content:center;height:40px;margin-top:6px;max-width:86vw;font-size:30px;font-weight:600;letter-spacing:4px;color:var(--on-surface,#e9edf2);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden}
    .elio-call.keys .elio-keysdisp{display:flex}
    /* Karte im Samsung-Look: durchscheinend/verwischt mit warmem Verlauf; Tasten ohne Kreise, Zahl + Buchstaben */
    .elio-keys{max-width:300px;width:100%;margin:0 auto;border-radius:26px;padding:14px 16px 8px;background:linear-gradient(158deg,rgba(56,58,68,.52),rgba(44,28,34,.5) 58%,rgba(84,30,40,.5));-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border:.5px solid rgba(255,255,255,.08)}
    .elio-keysgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px 4px}
    .elio-keyk{height:52px;border:0;border-radius:16px;background:transparent;color:var(--on-surface,#e9edf2);cursor:pointer;font-family:var(--font);-webkit-tap-highlight-color:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:background .1s}
    .elio-keyk b{font-size:29px;font-weight:400;line-height:1}
    .elio-keyk small{font-size:9.5px;font-weight:700;letter-spacing:1.5px;color:var(--on-sv,#aab0ba);margin-top:2px}
    .elio-keyk:active{background:rgba(255,255,255,.12)}
    .elio-keysfuss{display:flex;justify-content:flex-end;margin-top:0}
    .elio-keysback{width:56px;height:44px;border:0;border-radius:20px;background:transparent;color:var(--on-surface,#e9edf2);cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-keysback svg{width:26px;height:26px}
    .elio-keysback:active{background:rgba(255,255,255,.1)}
    /* Funke-Animation */
    .elio-spark .sp{transform-box:fill-box;transform-origin:center;animation:elioTwinkle 3.4s ease-in-out infinite}
    @keyframes elioTwinkle{0%,100%{transform:scale(.94);opacity:.9}50%{transform:scale(1.06);opacity:1}}
    .elio-kf.denkt .sp{animation:elioTwink2 1.3s ease-in-out infinite}
    @keyframes elioTwink2{0%{transform:scale(.8) rotate(0);opacity:.8}50%{transform:scale(1.14) rotate(45deg);opacity:1}100%{transform:scale(.8) rotate(90deg);opacity:.8}}
    @media (prefers-reduced-motion:reduce){.elio-spark .sp{animation:none!important}}`;
    document.head.appendChild(s); }

  /* ---- Betriebshandbuch als Wissen (gestuft, je nach App) ---- */
  function elioArtikel(){ let out=[];
    try{ if(typeof hbAlle==="function"){ out=hbAlle().filter(a=>+a.stand>0||a.vorlage).map(a=>({id:a.id,titel:a.titel,inhalt:a.inhalt||"",buch:"handbuch"})); }
      else if(typeof live==="function"){ const L=live("handbuch")||[]; out=L.filter(a=>!a.deleted).map(a=>({id:a.id,titel:a.titel||"",inhalt:a.inhalt||"",buch:"handbuch"})); } }catch(e){}
    try{ if(typeof nrAlle==="function"){ nrAlle().forEach(a=>out.push({id:a.id,titel:a.titel,inhalt:a.inhalt||"",buch:"normen",norm:a.norm||""})); } }catch(e){}
    return out;
  }
  function elioSuche(frage){ const A=elioArtikel(); if(!A.length) return [];
    const toks=(String(frage).toLowerCase().match(/[a-zäöüß0-9]{4,}/g)||[]); if(!toks.length) return [];
    return A.map(a=>{ const t=(a.titel||"").toLowerCase(), inh=(a.inhalt||"").toLowerCase(); let s=0;
        toks.forEach(w=>{ if(t.includes(w))s+=5; s+=Math.min((inh.split(w).length-1),6); }); return {a,s}; })
      .filter(x=>x.s>0).sort((x,y)=>y.s-x.s).slice(0,3).map(x=>x.a);
  }
  function elioOrtApp(){ const p=location.pathname;
    if(/\/evse\//.test(p)) return "EVSE-App (Ladeeinrichtungen / Wallbox-Prüfung)";
    if(/\/echeck\//.test(p)) return "Gebäudetechnik-App (E-Check, Verteiler, KNX, Pläne, Lichtplanung)";
    if(/\/baustelle\//.test(p)) return "Baustelle-App (Material, Aufmaß, Baustellen)";
    if(/\/uebersicht\//.test(p)||/\/start\//.test(p)) return "Übersicht (Startseite, Kalender, Kunden, Betriebshandbuch)";
    return "Irrgang-App"; }
  function elioKontext(){ const app=elioOrtApp(); let ort="",bereich="";
    try{ const t=document.getElementById("topTitle"); if(t&&t.textContent.trim()) ort=t.textContent.trim().replace(/\s+/g," ");
      if(!ort){ const h=document.querySelector("#app .sk-t h1, #app h1"); if(h&&h.textContent.trim()) ort=h.textContent.trim(); } }catch(e){}
    try{ if(typeof nav!=="undefined"&&nav&&nav.v) bereich=String(nav.v); }catch(e){}
    return {app,ort,bereich}; }
  async function elioAntwort(frage,bilder){ const tr=elioSuche(frage), k=elioKontext();
    const kontext=tr.map(a=>`### ${a.titel}\n${String(a.inhalt||"").slice(0,1400)}`).join("\n\n");
    const sys=`Du bist ${NAME}, der interne Assistent von Elektro Irrgang (Elektrohandwerk). Antworte auf Deutsch, kurz, konkret und praxisnah für Elektriker auf der Baustelle. Stütze dich vorrangig auf das Betriebshandbuch und das Nachschlagewerk „Normen & Vorschriften“ unten. Steht die Antwort dort nicht, sag das offen und gib allgemeines Elektro-Fachwissen – bei Sicherheits- und Normfragen nicht raten, lieber Rücksprache mit dem Meister empfehlen.`+
      `\n\nKontext: Der Mitarbeiter arbeitet gerade in der ${k.app}${k.ort?`, aktueller Bildschirm: „${k.ort}“`:""}. Beziehe das ein, wenn die Frage sich auf „hier / diesen Kunden / diese Prüfung“ bezieht – erfinde aber keine Daten.`+
      (kontext?`\n\nAuszüge (Betriebshandbuch und Normen & Vorschriften):\n${kontext}`:`\n\n(Keine passende Stelle im Betriebshandbuch oder Nachschlagewerk gefunden.)`);
    const hist=ELIO.verlauf.filter(m=>!m.streaming&&(m.von==="ich"||m.von==="elio")).slice(-6).map(m=>(m.von==="ich"?"Mitarbeiter":NAME)+": "+m.text).join("\n");
    const text=(hist?hist+"\n\n":"")+"Mitarbeiter: "+frage;
    const antwort=await kiFrage({system:sys,text,maxTokens:900,bilder:(bilder&&bilder.length)?bilder:undefined});
    return {text:antwort,quellen:tr.map(a=>({id:a.id,titel:a.titel,buch:a.buch}))};
  }
  /* Lokale Demo-Antwort (Modell „Test-KI") – nur zum Ausprobieren der Darstellung, keine echte KI */
  function elioDemoText(f){ const frage=String(f||"").trim();
    return `Klar – hier eine **Demo-Antwort** der Test-KI (nur zum Ausprobieren, noch keine echte KI).\n\n`+
      `Zu deiner Frage „${frage||"…"}" würde eine echte Antwort etwa so aussehen:\n\n`+
      `**Das Wichtigste**\n• Erster Punkt, kurz und praxisnah\n• Zweiter Punkt mit **Hervorhebung**\n• Dritter Punkt zum Mitnehmen\n\n`+
      `**So gehst du vor**\n1. Lage prüfen und absichern\n2. Messen bzw. nachsehen\n3. Ergebnis dokumentieren\n\n`+
      `:::box Hinweis\nBei Sicherheits- und Normfragen im Zweifel Rücksprache mit dem Meister – nicht raten.\n:::\n\n`+
      `Sobald die nexilo-KI verbunden ist, steht hier der echte Inhalt.`; }
  /* ---- Claude-Testmodus (eigener API-Key, nur im Browser, getrennt von ki.js) ---- */
  function elioClaudeKey(){ try{ return localStorage.getItem("elio_claude_key")||""; }catch(e){ return ""; } }
  function elioClaudeModel(){ try{ let m=localStorage.getItem("elio_claude_model"); if(!m||m==="claude-sonnet-4-5") m="claude-sonnet-5-5"; return m; }catch(e){ return "claude-sonnet-5-5"; } }
  async function elioClaudeAntwort(frage,bilder,dateien){ const key=elioClaudeKey(); if(!key) throw {message:"Kein Claude-Key hinterlegt."};
    const model=elioClaudeModel(), tr=elioSuche(frage), k=elioKontext();
    const kontext=tr.map(a=>`### ${a.titel}\n${String(a.inhalt||"").slice(0,1400)}`).join("\n\n");
    const sys=`Du bist ${NAME}, der interne Assistent von Elektro Irrgang (Elektrohandwerk). Antworte auf Deutsch, kurz, konkret und praxisnah für Elektriker auf der Baustelle. Stütze dich vorrangig auf das Betriebshandbuch und das Nachschlagewerk „Normen & Vorschriften“ unten. Steht die Antwort dort nicht, sag das offen und gib allgemeines Elektro-Fachwissen – bei Sicherheits- und Normfragen nicht raten, lieber Rücksprache mit dem Meister empfehlen.`+
      `\n\nKontext: Der Mitarbeiter arbeitet gerade in der ${k.app}${k.ort?`, aktueller Bildschirm: „${k.ort}“`:""}.`+
      (kontext?`\n\nAuszüge (Betriebshandbuch und Normen & Vorschriften):\n${kontext}`:`\n\n(Keine passende Stelle im Betriebshandbuch oder Nachschlagewerk gefunden.)`);
    const hist=ELIO.verlauf.filter(m=>!m.streaming&&(m.von==="ich"||m.von==="elio")).slice(-6).map(m=>(m.von==="ich"?"Mitarbeiter":NAME)+": "+m.text).join("\n");
    const content=[];
    (bilder||[]).forEach(u=>{ const mm=/^data:(.*?);base64,(.*)$/.exec(String(u||"")); if(mm) content.push({type:"image",source:{type:"base64",media_type:mm[1],data:mm[2]}}); });
    (dateien||[]).forEach(d=>{ if(d&&d.b64&&d.media==="application/pdf") content.push({type:"document",source:{type:"base64",media_type:"application/pdf",data:d.b64}}); });
    const dtexte=(dateien||[]).filter(d=>d&&d.text).map(d=>`\n\n--- Datei: ${d.name} ---\n${d.text}`).join("");
    const dnur=(dateien||[]).filter(d=>d&&!d.text&&!d.b64).map(d=>d.name);
    content.push({type:"text",text:(hist?hist+"\n\n":"")+"Mitarbeiter: "+frage+dtexte+(dnur.length?`\n\n(Angehängt, aber noch nicht auslesbar: ${dnur.join(", ")})`:"")});
    /* Werkzeuge: Verteiler per Foto aufnehmen (nur in der App, die Verteiler kennt) */
    const werkzeuge=elioVtWerkzeugeAn(), messages=[{role:"user",content}], ergebnis={aktion:null};
    const system=werkzeuge?sys+elioVtSystem():sys; let data=null, txtAlle="";
    for(let runde=0;runde<8;runde++){
      let res; try{
        res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{
          "content-type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
          body:JSON.stringify({model,max_tokens:werkzeuge?4096:2000,system,messages,...(werkzeuge?{tools:ELIO_VT_TOOLS}:{})})});
      }catch(e){ throw {message:"Netzwerkfehler zur Claude-API (Key/Verbindung prüfen)."}; }
      if(!res.ok){ let t=""; try{ const j=await res.json(); t=(j&&j.error&&j.error.message)||""; }catch(e){} throw {message:"Claude-API "+res.status+(t?": "+t:"")+(res.status===401?" – Key prüfen":res.status===404?" – Modellname prüfen":"")}; }
      data=await res.json(); const C=(data&&data.content)||[];
      txtAlle+=C.filter(b=>b.type==="text").map(b=>b.text).join("");
      if(data.stop_reason!=="tool_use") break;
      messages.push({role:"assistant",content:C});
      messages.push({role:"user",content:C.filter(b=>b.type==="tool_use").map(b=>{ let out; try{ out=elioVtWerkzeug(b.name,b.input||{},ergebnis); }catch(e){ out={fehler:String(e&&e.message||e)}; }
        return {type:"tool_result",tool_use_id:b.id,content:JSON.stringify(out)}; })});
      if(txtAlle&&!/\n$/.test(txtAlle)) txtAlle+="\n\n"; }
    const txt=txtAlle.trim();
    return {text:txt||"(leere Antwort)",quellen:ergebnis.aktion?[]:tr.map(a=>({id:a.id,titel:a.titel,buch:a.buch})),aktion:ergebnis.aktion}; }
  /* ---- Verteiler per Foto aufnehmen (09.12.2026) ----
     Elio liest Fotos von Verteiler und Beschriftung, merkt sich den Entwurf, klärt den Kunden (suchen, sonst nach Rückfrage anlegen) und legt den Verteiler an. */
  const elioVtWerkzeugeAn=()=>typeof vtAusZeilen==="function"&&typeof live==="function"&&typeof vtImpLesen==="function";
  const ELIO_VT_TOOLS=[
    {name:"verteiler_entwurf_speichern",description:"Speichert die von Fotos abgelesene Stromkreisliste als Entwurf. Sofort aufrufen, sobald Fotos eines Verteilers oder seiner Beschriftung/Legende vorliegen und der Mitarbeiter ihn aufnehmen will – die Fotos stehen später nicht mehr zur Verfügung. Erneut aufrufen ersetzt den Entwurf.",
      input_schema:{type:"object",properties:{zeilen:{type:"array",items:{type:"string"},description:"Geräte im Zeilenformat (siehe Systemanweisung), je Hutschiene links nach rechts, Reihen oben nach unten"},name:{type:"string",description:"Name des Verteilers, z. B. UV EG, HV, UV Keller – von der Beschriftung, sonst leer"},kunde_laut_foto:{type:"string",description:"Kundenname, falls auf Legende/Beschriftung erkennbar"},adresse_laut_foto:{type:"string"},hinweis:{type:"string",description:"Was unsicher oder unlesbar war"}},required:["zeilen"]}},
    {name:"kunden_suchen",description:"Sucht Kunden der Firma nach Name, Ort oder Straße. Liefert Kunden mit ihren Standorten.",input_schema:{type:"object",properties:{suchtext:{type:"string"}},required:["suchtext"]}},
    {name:"kunde_anlegen",description:"Legt einen neuen Kunden an. NUR aufrufen, wenn kunden_suchen nichts Passendes fand UND der Mitarbeiter das Anlegen mit diesen Daten ausdrücklich bestätigt hat.",
      input_schema:{type:"object",properties:{name:{type:"string"},art:{type:"string",enum:["privat","gewerbe"]},strasse:{type:"string"},plz:{type:"string"},ort:{type:"string"},tel:{type:"string"}},required:["name","art"]}},
    {name:"verteiler_anlegen",description:"Legt den gespeicherten Entwurf als Verteiler beim Kunden (optional an einem seiner Standorte) an. NUR aufrufen, nachdem der Mitarbeiter Kunde, Standort und Verteilername bestätigt hat.",
      input_schema:{type:"object",properties:{kunde_id:{type:"string"},standort_id:{type:"string",description:"leer = Adresse des Kunden"},name:{type:"string"}},required:["kunde_id"]}}];
  function elioVtSystem(){ const E=ELIO.vtEntwurf;
    return `\n\nVERTEILER AUFNEHMEN: Du kannst Verteiler in der App anlegen. Ablauf: (1) Schickt der Mitarbeiter Fotos von einem Verteiler oder seiner Beschriftung und will ihn aufnehmen, lies die Geräte ab und rufe sofort verteiler_entwurf_speichern auf. Zeilenformat:\n`+
      (typeof VTI_KI_SYSTEM==="string"?VTI_KI_SYSTEM.split("\n").slice(1,-1).join("\n"):"")+
      `\n(2) Fasse kurz zusammen, was du erkannt hast (Anzahl Reihen, FI, Stromkreise, Unsicheres). (3) Kläre den Kunden: rufe kunden_suchen mit dem Namen von der Beschriftung bzw. dem, was der Mitarbeiter sagt, auf und lass den Treffer bestätigen. Hat der Kunde mehrere Standorte, frag welcher. Gibt es ihn nicht, frag nach Name, privat/gewerblich und Anschrift und lege ihn erst nach ausdrücklichem OK mit kunde_anlegen an. (4) Frag nach dem Verteilernamen, falls unklar (z. B. „UV EG“). (5) Erst nach Bestätigung verteiler_anlegen. Stelle immer nur eine Frage auf einmal. Erfinde keine Kunden-IDs – nutze nur IDs aus den Werkzeug-Ergebnissen.`+
      (E?`\n\nAKTUELLER ENTWURF (noch nicht angelegt): ${E.name||"ohne Namen"}, ${E.zeilen.length} Zeilen${E.kunde?`, Kunde laut Foto: ${E.kunde}`:""}${E.adresse?`, Adresse laut Foto: ${E.adresse}`:""}. Zeilen:\n${E.zeilen.join("\n")}`:""); }
  function elioVtWerkzeug(name,inp,erg){
    if(name==="verteiler_entwurf_speichern"){ const Z=(inp.zeilen||[]).map(z=>String(z||"").trim()).filter(Boolean); if(!Z.length) return {fehler:"Keine Zeilen"};
      const {E}=vtImpLesen(Z.join("\n")); ELIO.vtEntwurf={zeilen:Z,name:inp.name||"",kunde:inp.kunde_laut_foto||"",adresse:inp.adresse_laut_foto||"",hinweis:inp.hinweis||""};
      const R=E.filter(e=>e.umbruch).length+1; return {ok:true,reihen:R,fi:E.filter(e=>e.art==="rcd").length,stromkreise:E.filter(e=>e.art==="sk").length,leer_reserve:E.filter(e=>e.art==="res").length}; }
    if(name==="kunden_suchen"){ const q=String(inp.suchtext||"").toLowerCase().split(/\s+/).filter(Boolean);
      const adr=k=>[k.strasse,[k.plz,k.ort].filter(Boolean).join(" ")].filter(Boolean).join(", ");
      const T=live("kunden").map(k=>{ const ss=typeof standorteVon==="function"?standorteVon(k.id):[], h=[k.name,k.kdnr,k.strasse,k.ort,...ss.map(s=>[s.name,s.strasse,s.ort].join(" "))].join(" ").toLowerCase();
        return {k,ss,p:q.filter(w=>h.includes(w)).length}; }).filter(x=>x.p>0).sort((a,b)=>b.p-a.p).slice(0,8);
      return {treffer:T.map(({k,ss})=>({kunde_id:k.id,name:k.name,adresse:adr(k),standorte:ss.map(s=>({standort_id:s.id,name:s.name,adresse:adr(s)}))}))}; }
    if(name==="kunde_anlegen"){ const n=String(inp.name||"").trim(); if(!n) return {fehler:"Name fehlt"};
      const r={id:uid(),name:n,art:inp.art==="gewerbe"?"gewerbe":"privat"}; ["strasse","plz","ort","tel"].forEach(f=>{ if(inp[f]) r[f]=String(inp[f]).trim(); });
      saveRec("kunden",r,true); return {ok:true,kunde_id:r.id,name:r.name}; }
    if(name==="verteiler_anlegen"){ const E=ELIO.vtEntwurf; if(!E) return {fehler:"Kein Entwurf – erst Fotos ablesen"};
      const x=vtAusZeilen({kundeId:inp.kunde_id,standortId:inp.standort_id||"",name:inp.name||E.name,zeilen:E.zeilen});
      ELIO.vtEntwurf=null; erg.aktion={t:"Verteiler öffnen",g:x.gid,id:x.vId}; try{ if(typeof render==="function") render(); }catch(e){}
      return {ok:true,kunde:x.titel,stromkreise:x.sk,fi:x.rcd}; }
    return {fehler:"Unbekanntes Werkzeug"}; }
  function elioKeyWeg(){ const o=document.getElementById("elio-keyov"); if(o) o.remove(); }
  function elioKeyDialog(){ const p=document.getElementById("elio-panel"); if(!p) return; elioKeyWeg();
    const ov=document.createElement("div"); ov.className="elio-keyov"; ov.id="elio-keyov";
    ov.innerHTML=`<div class="elio-keybox"><h3>Claude-Key (Test)</h3><p>Nur zum Ausprobieren. Der Key bleibt ausschließlich in diesem Browser und wird nirgends hochgeladen. Nicht auf geteilten Geräten nutzen.</p>`+
      `<label>API-Key</label><input type="password" id="elio-keyin" placeholder="sk-ant-…" autocomplete="off" spellcheck="false" value="${esc0(elioClaudeKey())}">`+
      `<label>Modell</label><input type="text" id="elio-keymod" placeholder="claude-sonnet-5-5" autocomplete="off" spellcheck="false" value="${esc0(elioClaudeModel())}">`+
      `<div class="elio-keyrow"><button class="elio-keyb" data-elio="keyab">Abbrechen</button><button class="elio-keyb prim" data-elio="keyok">Speichern</button></div></div>`;
    p.appendChild(ov); setTimeout(()=>{ const i=document.getElementById("elio-keyin"); if(i) i.focus(); },30); }
  function elioKeySave(){ const i=document.getElementById("elio-keyin"), m=document.getElementById("elio-keymod");
    try{ localStorage.setItem("elio_claude_key",((i&&i.value)||"").trim()); localStorage.setItem("elio_claude_model",(((m&&m.value)||"").trim())||"claude-sonnet-5-5"); }catch(e){}
    elioKeyWeg(); try{ if(typeof toast==="function") toast("Claude-Key gespeichert"); }catch(e){} }
  function elioFehler(e){ const m=(e&&e.message)||"Unbekannter Fehler";
    if(e&&e.zustimmung) return "Dafür brauche ich einmal deine Zustimmung fürs Firmenkonto.";
    return "Das hat gerade nicht geklappt: "+m; }

  /* ---- Nachricht senden ---- */
  function elioDenk(an){ document.querySelectorAll("#elio-root .elio-kf").forEach(e=>e.classList.toggle("denkt",an)); }
  function elioStream(m){ const worte=String(m.voll).split(/(\s+)/); let i=0;
    const schritt=()=>{ const e=document.getElementById("elio-stream");
      if(!e){ m.text=m.voll; m.streaming=false; ELIO.streamt=false; return; }
      if(i>=worte.length){ m.text=m.voll; m.streaming=false; ELIO.streamt=false; elioBody(); elioRunter(); return; }
      m.text+=worte[i++]; e.innerHTML=elioFett(m.text)+'<span class="elio-caret"></span>'; elioRunter();
      setTimeout(schritt,22+Math.random()*45); };
    schritt(); }
  function elioSenden(txt){ txt=String(txt||"").trim(); const bld=ELIO.bilder.slice(), dat=ELIO.dateien.slice();
    if((!txt&&!bld.length&&!dat.length)||ELIO.denkt||ELIO.streamt) return;
    ELIO.bilder=[]; ELIO.dateien=[]; elioThumbs(); elioFiles(); elioPop(null);
    if(!ELIO.chatId) ELIO.chatId="c"+Date.now();
    const pill=document.getElementById("elio-pill"); if(pill&&SR) pill.classList.remove("hat");
    ELIO.verlauf.push({von:"ich",text:txt,bilder:bld.length?bld:null,dateien:dat.length?dat:null}); ELIO.denkt=true; elioBody(); elioRunter(); elioDenk(true);
    elioNeoDo("elio-neo-kopf",n=>n.play("running"));   /* Elio arbeitet */
    const fertig=m=>{ ELIO.denkt=false; elioDenk(false);
      elioNeoDo("elio-neo-kopf",n=>{ if(m.fehler) n.play("failed"); else n.idea(); });   /* Antwort da → Lampe an */
      if(m.fehler){ ELIO.verlauf.push(m); elioBody(); elioRunter(); elioSichern(); return; }
      m.streaming=true; m.voll=m.text; m.text=""; ELIO.streamt=true; ELIO.verlauf.push(m); elioBody(); elioRunter(); elioStream(m); elioSichern(); };
    if(ELIO.modell==="claude"){
      if(!elioClaudeKey()){ elioKeyDialog(); fertig({von:"elio",fehler:true,text:"Bitte zuerst deinen Claude-Key hinterlegen – im Modell-Menü unter „Claude-Key …“."}); return; }
      elioClaudeAntwort(txt,bld,dat).then(r=>fertig({von:"elio",text:r.text,quellen:r.quellen,aktion:r.aktion||null}))
        .catch(e=>fertig({von:"elio",fehler:true,text:elioFehler(e)}));
    } else if(ELIO.modell==="test"){
      const tr=elioSuche(txt);
      setTimeout(()=>fertig({von:"elio",text:elioDemoText(txt),quellen:tr.slice(0,2).map(a=>({id:a.id,titel:a.titel,buch:a.buch}))}),460);
    } else if(typeof kiAn==="function"&&kiAn()){
      elioAntwort(txt,bld).then(r=>fertig({von:"elio",text:r.text,quellen:r.quellen}))
        .catch(e=>fertig({von:"elio",fehler:true,text:elioFehler(e),zustimmung:!!(e&&e.zustimmung)}));
    } else {
      const tr=elioSuche(txt);
      setTimeout(()=>fertig({von:"elio",hinweis:true,quellen:tr.map(a=>({id:a.id,titel:a.titel,buch:a.buch})),
        text:"Ich bin noch nicht mit der KI verbunden – das kommt mit der nexilo-Anbindung. Sobald sie unter **Übersicht › Einstellungen › KI** eingerichtet ist, beantworte ich dir das richtig."}),380);
    }
  }
  /* Foto/Bild anhängen (Kamera oder Galerie) */
  /* Senden-Knopf auch zeigen, wenn (noch) kein Text, aber Anhänge dran sind */
  function elioHat(){ const p=document.getElementById("elio-pill"); if(!p) return;
    if(!SR){ p.classList.add("hat"); return; }
    const ein=document.getElementById("elio-ein"); const txt=ein?ein.value.trim():"";
    p.classList.toggle("hat", !!txt||ELIO.bilder.length>0||ELIO.dateien.length>0); }
  /* Bild selbst aufnehmen/verkleinern – behält den Alphakanal (PNG), damit Transparenz erhalten bleibt */
  function elioBildAufnehmen(f){ return new Promise(res=>{
    const url=URL.createObjectURL(f), im=new Image();
    const fallback=()=>{ try{URL.revokeObjectURL(url);}catch(_){} const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>res(null); r.readAsDataURL(f); };
    im.onload=()=>{ try{
      const max=1280; let w=im.naturalWidth||1,h=im.naturalHeight||1; const sc=Math.min(1,max/Math.max(w,h));
      w=Math.max(1,Math.round(w*sc)); h=Math.max(1,Math.round(h*sc));
      const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); x.drawImage(im,0,0,w,h);
      let durch=false; try{ const d=x.getImageData(0,0,w,h).data; for(let i=3;i<d.length;i+=4){ if(d[i]<245){ durch=true; break; } } }catch(e){}
      let out; try{ out=durch?c.toDataURL("image/png"):c.toDataURL("image/jpeg",0.85); }catch(e){ out=null; }
      try{URL.revokeObjectURL(url);}catch(_){}
      if(out) res(out); else fallback();
    }catch(e){ fallback(); } };
    im.onerror=fallback; im.src=url; }); }
  function elioFoto(cap){ elioPop(null);
    const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*"; if(cap){ inp.capture="environment"; } else { inp.multiple=true; }
    inp.onchange=()=>{ const fs=Array.from(inp.files||[]); fs.forEach(f=>{ if(!/^image\//.test(f.type)) return;
        elioBildAufnehmen(f).then(url=>{ if(url){ ELIO.bilder.push(url); elioThumbs(); elioRunter(); } }); }); };
    inp.click(); }
  function elioAlpha(im){ try{ const c=document.createElement("canvas"); const w=c.width=20,h=c.height=20,x=c.getContext("2d"); x.drawImage(im,0,0,w,h); const d=x.getImageData(0,0,w,h).data; let durch=false; for(let i=3;i<d.length;i+=4){ if(d[i]<240){ durch=true; break; } } const p=im.parentNode; if(p) p.classList.toggle("durch",durch); }catch(e){} }
  function elioThumbs(){ const el=document.getElementById("elio-thumbs"); if(!el) return;
    el.innerHTML=ELIO.bilder.map((u,i)=>`<div class="elio-th" data-elio="bildvoll" data-i="${i}" role="button" title="Vorschau"><img src="${u}" alt=""><button data-elio="thumbweg" data-i="${i}" aria-label="Entfernen">${XMINI}</button></div>`).join("");
    el.querySelectorAll(".elio-th img").forEach(im=>{ if(im.complete&&im.naturalWidth) elioAlpha(im); else im.addEventListener("load",()=>elioAlpha(im),{once:true}); }); elioHat(); }
  /* Datei anhängen (beliebige Datei – schöne Karten-Darstellung) */
  function elioGroesse(b){ b=+b||0; if(b<1024) return b+" B"; if(b<1048576) return (b/1024).toFixed(0)+" KB"; return (b/1048576).toFixed(1)+" MB"; }
  /* Datei-Inhalt lesen, damit Elio ihn auswerten kann: PDF als Dokument, Text-Formate als Text */
  const ELIO_TEXT=/^(txt|text|csv|tsv|md|markdown|yaml|yml|html?|xml|json|log|ini|cfg|conf|svg|ics|css|js|ts)$/;
  function elioDateiAufnehmen(f){ return new Promise(res=>{
    const name=f.name||"Datei", size=f.size||0, typ=f.type||"", ext=(name.split(".").pop()||"").toLowerCase(), e={name,size,typ};
    if(ext==="pdf"||typ==="application/pdf"){ if(size>20*1024*1024){ res(e); return; }   /* base64 muss unter dem 32-MB-Request-Limit bleiben */
      const r=new FileReader(); r.onerror=()=>res(e);
      r.onload=()=>{ const s=String(r.result||""), k=s.indexOf(","); e.b64=k>=0?s.slice(k+1):""; e.media="application/pdf"; res(e); };
      r.readAsDataURL(f); return; }
    if(ELIO_TEXT.test(ext)||(typ&&typ.indexOf("text/")===0)){ if(size>15*1024*1024){ res(e); return; }
      const r=new FileReader(); r.onerror=()=>res(e);
      r.onload=()=>{ const s=String(r.result||""); e.text=s.length>200000?s.slice(0,200000)+"\n…(gekürzt)":s; res(e); };   /* ~50k Tokens pro Datei */
      r.readAsText(f); return; }
    if(ext==="xlsx"||ext==="xlsm"){ if(size>10*1024*1024){ res(e); return; }   /* Excel: Bytes merken, Tabelle wird beim Öffnen gelesen */
      const r=new FileReader(); r.onerror=()=>res(e);
      r.onload=()=>{ const s=String(r.result||""), k=s.indexOf(","); e.b64=k>=0?s.slice(k+1):""; e.media=typ||"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"; res(e); };
      r.readAsDataURL(f); return; }
    res(e); /* Word / knxproj / sonstige: vorerst nur Name (noch nicht auslesbar) */
  }); }
  function elioDatei(){ elioPop(null);
    const inp=document.createElement("input"); inp.type="file"; inp.multiple=true;
    inp.onchange=()=>{ Array.from(inp.files||[]).forEach(f=>{ elioDateiAufnehmen(f).then(e=>{ ELIO.dateien.push(e); elioFiles(); elioRunter(); }); }); };
    inp.click(); }
  /* Dateityp -> Kürzel + Farbe fürs Icon-Kästchen */
  /* Typ-Symbole (farbige Glyphen wie bei ChatGPT) */
  const G_DOC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 16.5h6"/></svg>';
  const G_SHEET='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 10h16M4 15h16M10.5 4v16"/></svg>';
  const G_WEB='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.4 2.3 2.4 14.7 0 17M12 3.5c-2.4 2.3-2.4 14.7 0 17"/></svg>';
  const G_CODE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/></svg>';
  const G_ZIP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M12 3v3M12 8v2M12 12v2"/><rect x="10.3" y="14" width="3.4" height="4.5" rx="1"/></svg>';
  const G_FILE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>';
  const ELIO_FMAP={ pdf:[G_DOC,"#E5484D"], doc:[G_DOC,"#2563EB"], docx:[G_DOC,"#2563EB"], rtf:[G_DOC,"#2563EB"], odt:[G_DOC,"#2563EB"],
    txt:[G_DOC,"#64748B"], md:[G_DOC,"#64748B"], markdown:[G_DOC,"#64748B"], log:[G_DOC,"#64748B"],
    xls:[G_SHEET,"#15A34A"], xlsx:[G_SHEET,"#15A34A"], csv:[G_SHEET,"#15A34A"], tsv:[G_SHEET,"#15A34A"], ods:[G_SHEET,"#15A34A"],
    ppt:[G_DOC,"#EA580C"], pptx:[G_DOC,"#EA580C"],
    html:[G_WEB,"#7C3AED"], htm:[G_WEB,"#7C3AED"], xml:[G_WEB,"#7C3AED"], svg:[G_WEB,"#7C3AED"],
    json:[G_CODE,"#0891B2"], yaml:[G_CODE,"#0891B2"], yml:[G_CODE,"#0891B2"], ini:[G_CODE,"#0891B2"], cfg:[G_CODE,"#0891B2"], conf:[G_CODE,"#0891B2"], js:[G_CODE,"#0891B2"], ts:[G_CODE,"#0891B2"],
    zip:[G_ZIP,"#CA8A04"], rar:[G_ZIP,"#CA8A04"], "7z":[G_ZIP,"#CA8A04"],
    dwg:[G_SHEET,"#0E9488"], dxf:[G_SHEET,"#0E9488"], knxproj:[G_SHEET,"#0E9488"] };
  function elioDateiTyp(name){ const e=(String(name||"").split(".").pop()||"").toLowerCase(); const m=ELIO_FMAP[e]||[G_FILE,"#64748B"]; return {svg:m[0],farbe:m[1]}; }
  function elioFiles(){ const el=document.getElementById("elio-files"); if(!el) return;
    el.innerHTML=ELIO.dateien.map((d,i)=>{ const t=elioDateiTyp(d.name);
      return `<div class="elio-file" data-elio="dateivoll" data-i="${i}" role="button" title="Vorschau"><span class="fic" style="color:${t.farbe}">${t.svg}</span><button class="fx" data-elio="dateiweg" data-i="${i}" aria-label="Entfernen">${XMINI}</button><span class="fmeta"><b>${esc0(d.name)}</b></span></div>`; }).join(""); elioHat(); }
  /* Dateien anhaengen (von Drag&Drop); Bilder -> Vorschau, Rest -> Datei-Karte */
  function elioAnhaengen(list){ const fs=Array.from(list||[]); if(!fs.length) return;
    fs.forEach(f=>{ const t=(f&&f.type)||"";
      if(t.indexOf("image/")===0){ elioBildAufnehmen(f).then(url=>{ if(url){ ELIO.bilder.push(url); elioThumbs(); elioRunter(); } }); }
      else { elioDateiAufnehmen(f).then(e=>{ ELIO.dateien.push(e); elioFiles(); elioRunter(); }); }
    }); }
  /* Drag&Drop: Dateien ins Fenster ziehen (v. a. Desktop) */
  function elioDnD(){ const p=document.getElementById("elio-panel"); if(!p||p._dnd) return; p._dnd=1; let tief=0;
    const hatDateien=e=>{ try{ return Array.from((e.dataTransfer&&e.dataTransfer.types)||[]).indexOf("Files")>=0; }catch(_){ return false; } };
    p.addEventListener("dragenter",e=>{ if(!hatDateien(e)) return; e.preventDefault(); tief++; p.classList.add("dragover"); });
    p.addEventListener("dragover",e=>{ if(!p.classList.contains("dragover")) return; e.preventDefault(); if(e.dataTransfer) e.dataTransfer.dropEffect="copy"; });
    p.addEventListener("dragleave",e=>{ if(!p.classList.contains("dragover")) return; tief--; if(tief<=0){ tief=0; p.classList.remove("dragover"); } });
    p.addEventListener("drop",e=>{ e.preventDefault(); tief=0; p.classList.remove("dragover"); const dt=e.dataTransfer; if(dt&&dt.files&&dt.files.length) elioAnhaengen(dt.files); });
    if(POP && !window._elioDropGuard){ window._elioDropGuard=1; window.addEventListener("dragover",e=>e.preventDefault()); window.addEventListener("drop",e=>e.preventDefault()); }
  }
  /* Groessere Bild-Vorschau (Lightbox) */
  function elioBildVoll(i){ const u=ELIO.bilder[+i]; if(!u) return; const p=document.getElementById("elio-panel"); if(!p) return;
    const alt=document.getElementById("elio-lightbox"); if(alt) alt.remove();
    const lb=document.createElement("div"); lb.className="elio-lightbox"; lb.id="elio-lightbox"; lb.innerHTML=`<button class="elio-lbx" aria-label="Schließen">${XICON}</button>`;
    const im=document.createElement("img"); im.src=u; im.alt=""; lb.appendChild(im);
    const zu=()=>{ lb.classList.remove("auf"); setTimeout(()=>{ try{ lb.remove(); }catch(_){ } },180); };
    lb.addEventListener("click",e=>{ if(e.target===lb||(e.target.closest&&e.target.closest(".elio-lbx"))) zu(); });
    p.appendChild(lb); requestAnimationFrame(()=>lb.classList.add("auf")); }
  /* Datei-Vorschau (Text/CSV/JSON lesbar, PDF eingebettet, sonst Hinweis) */
  function elioB64Url(b64,mime){ try{ const bin=atob(b64),n=bin.length,a=new Uint8Array(n); for(let i=0;i<n;i++) a[i]=bin.charCodeAt(i); return URL.createObjectURL(new Blob([a],{type:mime})); }catch(e){ return "data:"+mime+";base64,"+b64; } }
  function elioB64Blob(b64,mime){ const bin=atob(b64),n=bin.length,a=new Uint8Array(n); for(let i=0;i<n;i++) a[i]=bin.charCodeAt(i); return new Blob([a],{type:mime}); }
  function elioDVollZu(){ const o=document.getElementById("elio-dvoll"); if(o){ const u=o.getAttribute("data-blob"); if(u){ try{ URL.revokeObjectURL(u); }catch(_){} } o.remove(); } }
  function elioCsvHTML(text,ext){ const roh=String(text||"").replace(/\r/g,""); const z0=roh.split("\n")[0]||"";
    const sep=ext==="tsv"?"\t":((z0.split(";").length>z0.split(",").length)?";":",");
    const rows=roh.split("\n").filter(z=>z.length).slice(0,500).map(z=>z.split(sep));
    if(rows.length<2) return `<pre class="elio-dpre">${esc0(text)}</pre>`;
    const head=rows[0], body=rows.slice(1);
    return `<div class="elio-dtab"><table><thead><tr>${head.map(c=>`<th>${esc0(c)}</th>`).join("")}</tr></thead><tbody>${body.map(r=>`<tr>${r.map(c=>`<td>${esc0(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; }
  const ELIO_ESCA=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/"/g,"&quot;");
  function elioJsonPretty(s){ try{ return JSON.stringify(JSON.parse(s),null,2); }catch(e){ return s; } }
  /* XLSX = ZIP mit XML. zip.js (/vendor) bei Bedarf laden und die Blätter als Tabellen lesen – keine extra Bibliothek nötig. */
  let _elioZipP=null;
  function elioZipLib(){ if(window.zip&&window.zip.ZipReader) return Promise.resolve(window.zip);
    if(!_elioZipP) _elioZipP=new Promise((ok,no)=>{ const s=document.createElement("script"); s.src=new URL("../vendor/zip-no-worker-inflate-2.7.69.min.js",document.baseURI).href;
      s.onload=()=>{ try{ window.zip.configure({useWebWorkers:false}); }catch(e){} ok(window.zip); }; s.onerror=()=>{ _elioZipP=null; no(new Error("zip")); }; document.head.appendChild(s); });
    return _elioZipP; }
  const _elioXTags=(el,n)=>[...el.getElementsByTagNameNS("*",n)];
  async function elioXlsx(blob){
    const Z=await elioZipLib(); const rd=new Z.ZipReader(new Z.BlobReader(blob)); const E=await rd.getEntries();
    const by={}; E.forEach(e=>by[e.filename.replace(/^\//,"")]=e);
    const txt=async n=>{ const e=by[n]; return e?await e.getData(new Z.TextWriter()):""; };
    const parse=t=>new DOMParser().parseFromString(t,"application/xml");
    let shared=[]; const ss=await txt("xl/sharedStrings.xml"); if(ss){ _elioXTags(parse(ss),"si").forEach(si=>{ let s=""; _elioXTags(si,"t").forEach(t=>{ s+=t.textContent; }); shared.push(s); }); }
    const wb=await txt("xl/workbook.xml"), rel=await txt("xl/_rels/workbook.xml.rels");
    const relMap={}; if(rel){ _elioXTags(parse(rel),"Relationship").forEach(r=>{ relMap[r.getAttribute("Id")]=r.getAttribute("Target"); }); }
    let sheets=[]; if(wb){ _elioXTags(parse(wb),"sheet").forEach(sh=>{ const name=sh.getAttribute("name")||"Tabelle";
      const rid=sh.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id")||sh.getAttribute("r:id");
      let tgt=rid&&relMap[rid]; if(tgt){ tgt=tgt.replace(/^\//,""); if(!/^xl\//.test(tgt)) tgt="xl/"+tgt; } sheets.push({name,path:tgt}); }); }
    sheets.forEach((s,i)=>{ if(!s.path||!by[s.path]){ const p="xl/worksheets/sheet"+(i+1)+".xml"; if(by[p]) s.path=p; } });
    if(!sheets.length){ let i=1; while(by["xl/worksheets/sheet"+i+".xml"]){ sheets.push({name:"Tabelle"+i,path:"xl/worksheets/sheet"+i+".xml"}); i++; } }
    const col=ref=>{ const m=/^([A-Z]+)/.exec(ref||""); if(!m) return 0; let n=0; for(const c of m[1]) n=n*26+(c.charCodeAt(0)-64); return n-1; };
    const out=[];
    for(const s of sheets.slice(0,12)){ const xml=await txt(s.path); if(!xml){ out.push({name:s.name,rows:[]}); continue; }
      const doc=parse(xml), rows=[]; const rEls=_elioXTags(doc,"row").slice(0,2000);
      for(const r of rEls){ const cells=[]; let max=-1;
        for(const c of _elioXTags(r,"c")){ const ci=col(c.getAttribute("r")); if(ci<0||ci>200) continue; const t=c.getAttribute("t"); let v="";
          if(t==="inlineStr"){ const is=_elioXTags(c,"is")[0]; v=is?is.textContent:""; }
          else { const vn=_elioXTags(c,"v")[0], raw=vn?vn.textContent:""; v=(t==="s")?(shared[+raw]!=null?shared[+raw]:""):raw; }
          cells[ci]=v; if(ci>max) max=ci; }
        for(let i=0;i<=max;i++) if(cells[i]==null) cells[i]="";
        rows.push(cells); }
      out.push({name:s.name,rows}); }
    try{ await rd.close(); }catch(e){}
    return out; }
  function elioXlsxHTML(sheets){ if(!sheets||!sheets.length) return `<div class="elio-dleer2">Leere Datei.</div>`;
    const multi=sheets.length>1;
    return sheets.map(s=>{ const rows=s.rows||[];
      if(!rows.length) return `<div class="elio-xsheet">${multi?`<div class="elio-xname">${esc0(s.name)}</div>`:""}<div class="elio-dleer2">Leeres Blatt.</div></div>`;
      const head=rows[0]||[], body=rows.slice(1);
      const thead=`<tr>${head.map(c=>`<th>${esc0(c)}</th>`).join("")}</tr>`;
      const tb=body.map(r=>`<tr>${r.map(c=>`<td>${esc0(c)}</td>`).join("")}</tr>`).join("");
      return `<div class="elio-xsheet">${multi?`<div class="elio-xname">${esc0(s.name)}</div>`:""}<div class="elio-dtab"><table>${thead}${tb}</table></div></div>`;
    }).join(""); }
  /* pdf.js der App laden (im SW gecacht) und Seiten als Canvas rendern = echter In-App-PDF-Viewer */
  let _pdfjsP=null;
  function elioPdfLib(){ if(window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if(!_pdfjsP) _pdfjsP=new Promise((res,rej)=>{ const s=document.createElement("script"); s.src=new URL("pdfjs/pdf.min.js",document.baseURI).href;
      s.onload=()=>{ try{ window.pdfjsLib.GlobalWorkerOptions.workerSrc=new URL("pdfjs/pdf.worker.min.js",document.baseURI).href; res(window.pdfjsLib); }catch(e){ rej(e); } };
      s.onerror=()=>{ _pdfjsP=null; rej(new Error("pdfjs")); }; document.head.appendChild(s); });
    return _pdfjsP; }
  async function elioPdfRender(b64,wrap,d){ try{
    const lib=await elioPdfLib(); if(!document.body.contains(wrap)) return;
    const bin=atob(b64),n=bin.length,a=new Uint8Array(n); for(let i=0;i<n;i++) a[i]=bin.charCodeAt(i);
    const doc=await lib.getDocument({data:a}).promise; if(!document.body.contains(wrap)) return;
    wrap.innerHTML=""; const dpr=Math.min(2,window.devicePixelRatio||1), cw=Math.max(140,wrap.clientWidth-24), max=Math.min(doc.numPages,30);
    for(let pn=1;pn<=max;pn++){ if(!document.body.contains(wrap)) return;
      const page=await doc.getPage(pn), v1=page.getViewport({scale:1}), vp=page.getViewport({scale:(cw/v1.width)*dpr});
      const cv=document.createElement("canvas"); cv.className="elio-pdfpg"; cv.width=Math.round(vp.width); cv.height=Math.round(vp.height);
      cv.style.width=Math.round(vp.width/dpr)+"px"; cv.style.height=Math.round(vp.height/dpr)+"px";
      wrap.appendChild(cv); await page.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise; }
  }catch(e){ if(document.body.contains(wrap)){ const t=elioDateiTyp(d.name), url=elioB64Url(b64,"application/pdf"), ov=document.getElementById("elio-dvoll"); if(ov) ov.setAttribute("data-blob",url);
    wrap.innerHTML=`<div class="elio-dpdf"><span class="fic" style="color:${t.farbe}">${t.svg}</span><b>${esc0(d.name)}</b><small>${elioGroesse(d.size)}</small><button class="elio-keyb prim" data-elio="dopen" data-url="${url}">PDF öffnen</button></div>`; } } }
  /* Datei-Vorschau: ein Rahmen für alles – PDF über den Prüfprotokoll-Viewer, alle anderen Formate über denselben Rahmen (gleicher Kopf). */
  function elioDateiVoll(i){ elioOeffneDatei(ELIO.dateien[+i]); }
  function elioMsgDatei(mi,fi){ const m=ELIO.verlauf[+mi]; if(!m||!m.dateien) return; elioOeffneDatei(m.dateien[+fi]); }
  function elioOeffneDatei(d){ if(!d) return;
    if(typeof pvOeffnenBlob!=="function"&&typeof pvOeffnenInhalt!=="function") return;
    elioDVollZu();
    const ext=(String(d.name).split(".").pop()||"").toLowerCase();
    const basis=String(d.name||"Datei").replace(/\.[^.]+$/,"")||String(d.name||"Datei");
    const unter=(ext?ext.toUpperCase()+" · ":"")+elioGroesse(d.size);
    /* PDF: echter Prüfprotokoll-Viewer */
    if(d.b64&&d.media==="application/pdf"&&typeof pvOeffnenBlob==="function"){
      try{ pvOeffnenBlob({titel:basis,name:basis,dateiname:d.name,untertitel:unter},elioB64Blob(d.b64,"application/pdf")); return; }catch(e){}
    }
    /* XLSX: als Tabelle(n) im gleichen Rahmen – wird beim Öffnen gelesen */
    if(d.b64&&(ext==="xlsx"||ext==="xlsm")&&typeof pvOeffnenInhalt==="function"){
      const blob=elioB64Blob(d.b64,d.media||"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      pvOeffnenInhalt({titel:basis,name:basis,dateiname:d.name,untertitel:unter,blob},`<div class="elio-dleer2" id="elio-xlade">Tabelle wird geladen …</div>`);
      elioXlsx(blob).then(sheets=>{ const box=document.getElementById("pvSeiten"); if(box&&document.getElementById("elio-xlade")) box.innerHTML=elioXlsxHTML(sheets); })
        .catch(()=>{ const box=document.getElementById("pvSeiten"); if(box&&document.getElementById("elio-xlade")) box.innerHTML=`<div class="elio-dleer2">Tabelle konnte nicht gelesen werden.<br><small>${esc0(d.name)} · ${elioGroesse(d.size)}</small></div>`; });
      return;
    }
    /* andere Formate: Inhalt je Typ, gleicher Rahmen */
    let body;
    if(d.text){
      if(ext==="csv"||ext==="tsv") body=elioCsvHTML(d.text,ext);
      else if(ext==="html"||ext==="htm") body=`<iframe class="elio-dhtml" sandbox="allow-same-origin" srcdoc="${ELIO_ESCA(d.text)}" title="${esc0(d.name)}"></iframe>`;
      else if(ext==="svg") body=`<div class="elio-dsvgwrap"><img src="data:image/svg+xml;utf8,${encodeURIComponent(d.text)}" alt=""></div>`;
      else if(ext==="md"||ext==="markdown") body=`<div class="elio-dmd">${elioMd(d.text)}</div>`;
      else if(ext==="json") body=`<pre class="elio-dpre">${esc0(elioJsonPretty(d.text))}</pre>`;
      else body=`<pre class="elio-dpre">${esc0(d.text)}</pre>`;
    } else if((ext==="xlsx"||ext==="xlsm")&&!d.b64){
      body=`<div class="elio-dleer2">Diese Tabelle wurde vor dem letzten Update angehängt – bitte einmal neu anhängen, dann wird sie als Tabelle angezeigt.<br><small>${esc0(d.name)} · ${elioGroesse(d.size)}</small></div>`;
    } else {
      body=`<div class="elio-dleer2">Für dieses Format gibt es noch keine Vorschau.<br><small>${esc0(d.name)} · ${elioGroesse(d.size)}</small></div>`;
    }
    let blob=null; try{ if(d.text!=null) blob=new Blob([d.text],{type:d.media||"text/plain;charset=utf-8"}); else if(d.b64) blob=elioB64Blob(d.b64,d.media||"application/octet-stream"); }catch(e){}
    pvOeffnenInhalt({titel:basis,name:basis,dateiname:d.name,untertitel:unter,blob},body); }
  /* Chat-Verlauf speichern/öffnen (localStorage, appübergreifend) */
  function elioSichern(){ if(!ELIO.verlauf.length) return;
    const id=ELIO.chatId||("c"+Date.now()); ELIO.chatId=id;
    const erste=ELIO.verlauf.find(m=>m.von==="ich"); const titel=((erste&&erste.text)||"Gespräch").slice(0,48)||"Foto-Frage";
    const verlauf=ELIO.verlauf.filter(m=>!m.lade).map(m=>({von:m.von,text:(m.von==="elio")?(m.voll||m.text):m.text,quellen:m.quellen||null,aktion:m.aktion||null,bilder:m.bilder||null,dateien:m.dateien||null,fehler:!!m.fehler,zustimmung:!!m.zustimmung,vorschau:!!m.vorschau}));
    const alt=ELIO.chats.find(c=>c.id===id), ger=Array.from(new Set([...((alt&&alt.geraete)||[]),elioGeraet()]));
    const rec={id,titel:alt&&alt.eigen?alt.titel:titel,eigen:!!(alt&&alt.eigen),geraete:ger,zeit:Date.now(),verlauf};
    if(ELIO.hist&&ELIO.histI!=null&&ELIO.hist[ELIO.histI]==null) ELIO.hist[ELIO.histI]=id;
    ELIO.chats=ELIO.chats.filter(c=>c.id!==id); ELIO.chats.unshift(rec); ELIO.chats=ELIO.chats.slice(0,40);
    try{ localStorage.setItem("elio_chats",JSON.stringify(ELIO.chats)); }catch(e){}
    elioDrawFill(); elioKopfFill(); }
  function elioChatOeffnen(id){ elioSichern(); const c=ELIO.chats.find(x=>String(x.id)===String(id)); if(!c) return;
    ELIO.verlauf=(c.verlauf||[]).map(m=>({von:m.von,text:m.text,quellen:m.quellen,bilder:m.bilder,dateien:m.dateien,fehler:m.fehler,zustimmung:m.zustimmung,vorschau:m.vorschau}));
    ELIO.chatId=c.id; ELIO.denkt=false; ELIO.streamt=false; elioDenk(false);
    if(!POP) elioDraw(false); elioPop(null); elioBody(); elioRunter(); elioDrawFill(); elioHistPush(String(c.id)); elioKopfFill(); elioUiSichern(); }
  function elioLeeren(){ ELIO.chats=[]; try{ localStorage.removeItem("elio_chats"); }catch(e){}
    ELIO.verlauf=[]; ELIO.chatId=null; ELIO.bilder=[]; ELIO.dateien=[]; ELIO.denkt=false; ELIO.streamt=false; elioDenk(false);
    elioPop(null); if(!POP) elioDraw(false); elioThumbs(); elioFiles(); elioBody(); elioDrawFill(); }
  function elioDrawFill(){ const el=document.getElementById("elio-dlist"); if(!el) return;
    if(!ELIO.chats.length){ el.innerHTML=`<p class="elio-dleer">Noch keine Gespräche.</p>`; return; }
    const q=(ELIO._such||"").trim().toLowerCase();
    const pins=ELIO.pins||[]; const ist=id=>pins.indexOf(String(id))>=0;
    const m=c=>!q||String(c.titel||"").toLowerCase().includes(q);
    const ang=ELIO.chats.filter(c=>ist(c.id)&&m(c)), rest=ELIO.chats.filter(c=>!ist(c.id)&&m(c));
    const row=c=>`<button class="elio-di ${c.id===ELIO.chatId?"akt":""}" data-elio="chat" data-id="${esc0(c.id)}">${CHATI}<span class="elio-dt">${esc0(c.titel||"Gespräch")}</span><span class="elio-chatmenu" data-elio="chatmenu" data-id="${esc0(c.id)}" role="button" aria-label="Mehr" tabindex="0">${DOTS}</span></button>`;
    if(q&&!ang.length&&!rest.length){ el.innerHTML=`<p class="elio-dleer">Nichts gefunden.</p>`; return; }
    const zu=ELIO.grpZu||{}, kopf=(k,t)=>POP&&!q?`<button class="elio-dsec elio-dgrp${zu[k]?" zu":""}" data-elio="grp" data-k="${k}">${t}${CHEVDN}</button>`:`<div class="elio-dsec">${t}</div>`;
    let h=""; if(ang.length) h+=kopf("ang","Angepinnt")+(POP&&!q&&zu.ang?"":ang.map(row).join(""));
    if(rest.length) h+=kopf("rest",q?"Treffer":"Zuletzt")+(POP&&!q&&zu.rest?"":rest.map(row).join(""));
    el.innerHTML=h; }
  function elioPinsSave(){ try{ localStorage.setItem("elio_pins",JSON.stringify(ELIO.pins||[])); }catch(e){} }
  function elioChatPin(id){ id=String(id); ELIO.pins=ELIO.pins||[]; const i=ELIO.pins.indexOf(id); if(i>=0) ELIO.pins.splice(i,1); else ELIO.pins.unshift(id); elioPinsSave(); elioDrawFill(); }
  function elioChatDel(id){ id=String(id); ELIO.chats=ELIO.chats.filter(c=>String(c.id)!==id); const i=(ELIO.pins||[]).indexOf(id); if(i>=0) ELIO.pins.splice(i,1);
    try{ localStorage.setItem("elio_chats",JSON.stringify(ELIO.chats)); }catch(e){} elioPinsSave(); if(String(ELIO.chatId)===id) ELIO.chatId=null; elioDrawFill(); if(typeof toast==="function") toast("Gespräch gelöscht"); }
  function elioCMenuAuf(id,btn){ const m=document.getElementById("elio-cmenu"),bk=document.getElementById("elio-cmback"); if(!m||!bk) return; ELIO._cmenu=String(id);
    const pinned=(ELIO.pins||[]).indexOf(String(id))>=0;
    const PIN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6v2l-1.3 6 3.3 2.5v2H7v-2l3.3-2.5L9 5z"/><path d="M12 15.5v5.5"/></svg>';
    m.innerHTML=`<button class="elio-cmi" data-elio="chatpin">${PIN}<span>${pinned?"Lösen":"Anpinnen"}</span></button><button class="elio-cmi rot" data-elio="chatdel">${TRASH}<span>Löschen</span></button>`;
    bk.classList.add("auf"); m.classList.add("auf");
    try{ const panel=document.getElementById("elio-panel"); const pr=panel.getBoundingClientRect(); const r=btn.getBoundingClientRect(); const mw=m.offsetWidth||186, mh=m.offsetHeight||112;
      let left=r.right-pr.left-mw; if(left<8) left=8; let top=r.bottom-pr.top+4; if(top+mh>pr.height-8) top=r.top-pr.top-mh-4; if(top<8) top=8;
      m.style.left=left+"px"; m.style.top=top+"px"; }catch(e){} }
  function elioCMenuZu(){ const m=document.getElementById("elio-cmenu"),bk=document.getElementById("elio-cmback"); if(m)m.classList.remove("auf"); if(bk)bk.classList.remove("auf"); ELIO._cmenu=null; }
  function elioDraw(open){ ELIO.draw=!!open; if(open){ elioPop(null); ELIO._such=""; const si=document.getElementById("elio-suchein"); if(si) si.value=""; elioDrawFill(); }
    const d=document.getElementById("elio-draw"),b=document.getElementById("elio-drawback"),p=document.getElementById("elio-panel");
    if(d)d.classList.toggle("auf",!!open); if(b)b.classList.toggle("auf",!!open); if(p)p.classList.toggle("drawon",!!open);
    if(POP){ try{ localStorage.setItem("elio_side",open?"1":"0"); }catch(e){} if(ELIO.seite) elioSwAnwenden(); } }
  function elioPop(which){ ELIO.menu=which||null;
    const pb=document.getElementById("elio-popback");
    ["plus","mod","plug"].forEach(k=>{ const el=document.getElementById("elio-"+k); if(el) el.classList.toggle("auf",which===k); });
    if(pb)pb.classList.toggle("auf",!!which); }
  function elioModWahl(id){ if(!MODELLE.some(m=>m.id===id)) return; ELIO.modell=id;
    try{ localStorage.setItem("elio_modell",id); }catch(e){}
    elioPop(null);
    const lbl=document.querySelector("#elio-root .elio-modsel .mname"); if(lbl) lbl.textContent=elioModell().name;
    document.querySelectorAll("#elio-mod .elio-pi").forEach(b=>b.classList.toggle("akt",b.dataset.id===id));
    if(id==="claude"&&!elioClaudeKey()) elioKeyDialog(); }
  function elioPlugBald(){ elioPop(null); try{ if(typeof toast==="function") toast("Plugins kommen bald – wir bauen sie für Irrgang."); }catch(e){} }
  /* Spracheingabe */
  function elioMic(){ if(!SR||ELIO._listening) return;
    const ein=document.getElementById("elio-ein"); ELIO._basis0=ein?ein.value.trim():""; ELIO._basis=ELIO._basis0; ELIO._laufend="";
    ELIO._listening=true; ELIO._ab=false; ELIO._send=false; ELIO._recT0=Date.now();
    const pill=document.getElementById("elio-pill"); if(pill)pill.classList.add("rec"); ELIO.hoert=true;
    elioBandStart(); elioRecGo(); }
  function elioRecGo(){ if(!ELIO._listening||!SR) return;
    let rec; try{ rec=new SR(); }catch(e){ ELIO._listening=false; return; } ELIO._rec=rec;
    rec.lang="de-DE"; rec.interimResults=true; try{ rec.continuous=false; }catch(e){}
    const ein=document.getElementById("elio-ein");
    rec.onresult=e=>{ let t=""; for(let i=0;i<e.results.length;i++) t+=e.results[i][0].transcript; ELIO._laufend=t; elioLaut(true);
      if(ein) ein.value=(ELIO._basis?ELIO._basis+" ":"")+t; };
    rec.onspeechstart=()=>elioLaut(true); rec.onsoundstart=()=>elioLaut(true);
    rec.onspeechend=()=>elioLaut(false); rec.onsoundend=()=>elioLaut(false); rec.onaudioend=()=>elioLaut(false);
    rec.onerror=ev=>{ const er=ev&&ev.error; if(er==="not-allowed"||er==="service-not-allowed"||er==="audio-capture"){ ELIO._listening=false; } };
    rec.onend=()=>{ ELIO._rec=null; elioLaut(false);
      if(ELIO._laufend){ ELIO._basis=((ELIO._basis?ELIO._basis+" ":"")+ELIO._laufend).trim(); ELIO._laufend=""; }
      if(ELIO._listening && (Date.now()-ELIO._recT0)<120000){ setTimeout(elioRecGo,250); return; }
      elioRecEnde(); };
    try{ rec.start(); }catch(e){ ELIO._rec=null; if(ELIO._listening) setTimeout(elioRecGo,300); } }
  function elioRecEnde(){ ELIO._listening=false; ELIO._rec=null; ELIO.hoert=false; elioBandStop();
    const p=document.getElementById("elio-pill"); if(p)p.classList.remove("rec");
    const el=document.getElementById("elio-ein");
    if(el){ el.value=ELIO._ab?(ELIO._basis0||""):(ELIO._basis||el.value);
      el.style.height="auto"; el.style.height=Math.min(120,el.scrollHeight)+"px";
      const pp=document.getElementById("elio-pill"); if(pp&&SR)pp.classList.toggle("hat",!!el.value.trim()); }
    if(!ELIO._ab&&ELIO._send&&el&&el.value.trim()){ const v=el.value; el.value=""; el.style.height="auto"; elioSenden(v); }
    else if(el) el.focus();
    ELIO._ab=false; ELIO._send=false; }
  /* Durchlaufendes Band: Balken wandern von rechts nach links; Hoehe richtet sich
     nach der Sprech-Aktivitaet (hoch beim Sprechen, flach in Pausen). */
  function elioLaut(on){ ELIO._lvlT = on?0.92:0.13; }
  function elioBandStart(){ elioBandStop(); ELIO._lvl=0.1; ELIO._lvlT=0.15;
    const wave=document.querySelector("#elio-root .elio-wave"); if(!wave) return;
    const bars=Array.prototype.slice.call(wave.querySelectorAll("i")); if(!bars.length) return;
    const H=bars.map(function(){ return 0.07; });
    ELIO._band=setInterval(function(){
      ELIO._lvl += ((ELIO._lvlT||0.15)-ELIO._lvl)*0.3;
      H.shift();
      const hi=ELIO._lvl>0.3, jit=hi?(0.5+Math.random()*0.5):(0.3+Math.random()*0.55);
      H.push(Math.max(0.06, ELIO._lvl*jit));
      for(let i=0;i<bars.length;i++){ const v=H[i]; bars[i].style.height=(4+Math.round(v*26))+"px"; bars[i].style.opacity=(0.4+v*0.6).toFixed(2); }
    },70); }
  function elioBandStop(){ if(ELIO._band){ clearInterval(ELIO._band); ELIO._band=null; }
    const wave=document.querySelector("#elio-root .elio-wave"); if(wave) wave.querySelectorAll("i").forEach(function(b){ b.style.height=""; b.style.opacity=""; }); }
  function elioMicStop(ab,send){ ELIO._ab=!!ab; ELIO._send=!!send; ELIO._listening=false;
    if(ELIO._rec){ try{ ab?ELIO._rec.abort():ELIO._rec.stop(); }catch(e){ elioRecEnde(); } }
    else { elioRecEnde(); } }

  /* ---- Telefonmodus (Vorschau/Simulation) ---- */
  function elioZeit(s){ s=Math.max(0,Math.floor(s)); const m=Math.floor(s/60), r=s%60; return (m<10?"0":"")+m+":"+(r<10?"0":"")+r; }
  /* Helm-Neo (Elio-Maennchen) – Sprite-Figur als Lazy-Modul, nur bei Bedarf geladen */
  let _elioNeoLoad=null;
  function elioNeoLaden(){ if(_elioNeoLoad) return _elioNeoLoad;
    _elioNeoLoad=import(new URL("elio/helm-neo.js",document.baseURI).href).then(()=>customElements.whenDefined("helm-neo")).catch(e=>{ _elioNeoLoad=null; return null; });
    return _elioNeoLoad; }
  function elioNeoDo(id,fn){ elioNeoLaden().then(()=>{ const neo=document.getElementById(id);
    if(neo&&neo.ready){ Promise.resolve(neo.ready).then(ok=>{ if(ok&&document.getElementById(id)===neo){ try{ fn(neo); }catch(e){} } }).catch(()=>{}); } }); }
  function elioCallHTML(){ return `
    <div class="elio-callbar" id="elio-callbar" data-elio="callrestore"><img class="cbface" src="/bilder/elio/helm-neo-icon.png" alt="" draggable="false"><div class="cbmid"><span class="cbt">${NAME}</span><span class="cbtime" id="elio-cbtime">00:00</span></div><button class="cbbtn" id="elio-cbspk" data-elio="callspk" aria-label="Lautsprecher" title="Lautsprecher">${SPK}</button><button class="cbend" data-elio="callend" aria-label="Anruf beenden" title="Beenden">${ENDC}</button></div>
    <div class="elio-call" id="elio-call">
      <div class="elio-callkopf">
        <button class="elio-callmin" data-elio="callmin" aria-label="Minimieren" title="Minimieren"><svg viewBox="0 0 24 24" fill="none"><path d="M6 9.5l6 6 6-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </div>
      <div class="elio-callmid">
        <span class="elio-neo-wrap neocall"><img class="elio-ph" src="/bilder/elio/helm-neo-icon.png" alt="" draggable="false"><helm-neo id="elio-neo" class="elio-neo" style="--helm-neo-width:164px" aria-hidden="true"></helm-neo></span>
        <div class="elio-callname">${NAME}</div>
        <div class="elio-callstat" id="elio-callstat">Verbindung wird aufgebaut …</div>
        <div class="elio-keysdisp" id="elio-keysdisp"></div>
        <div class="elio-callhint">Vorschau – noch keine echte Sprachverbindung</div>
      </div>
      <div class="elio-keypad">
        <div class="elio-keys" id="elio-keys">
          <div class="elio-keysgrid">${[["1",""],["2","ABC"],["3","DEF"],["4","GHI"],["5","JKL"],["6","MNO"],["7","PQRS"],["8","TUV"],["9","WXYZ"],["*",""],["0","+"],["#",""]].map(([k,l])=>`<button class="elio-keyk" data-elio="keyk" data-k="${k}"><b>${k}</b>${l?`<small>${l}</small>`:""}</button>`).join("")}</div>
          <div class="elio-keysfuss"><button class="elio-keysback" data-elio="keyback" aria-label="Löschen">${BACK}</button></div>
        </div>
      </div>
      <div class="elio-callunten">
        <div class="elio-callrow">
          <div class="elio-cwrap"><button class="elio-cbtn an" id="elio-callspk" data-elio="callspk" aria-label="Lautsprecher" title="Lautsprecher">${SPK}</button><span class="elio-clab">Lautsprecher</span></div>
          <div class="elio-cwrap"><button class="elio-cbtn" id="elio-callkeysbtn" data-elio="callkeys" aria-label="Tastenfeld" title="Tastenfeld">${KEYS}</button><span class="elio-clab" id="elio-callkeyslab">Tasten</span></div>
          <div class="elio-cwrap"><button class="elio-cbtn" id="elio-callmute2" data-elio="callmute" aria-label="Stummschalten" title="Stummschalten">${MIC}</button><span class="elio-clab">Stumm</span></div>
        </div>
        <button class="elio-cbtn end" data-elio="callend" aria-label="Anruf beenden" title="Beenden">${ENDC}</button>
      </div>
    </div>`; }
  function elioCallStart(){ if(ELIO.call) return; const panel=document.getElementById("elio-panel"); if(!panel) return;
    elioPop(null); elioDraw(false);
    panel.classList.add("callon");   /* Kopfleiste waehrend des Anrufs ausblenden – die Pille uebernimmt oben */
    if(!document.getElementById("elio-call")) panel.insertAdjacentHTML("beforeend",elioCallHTML());
    ELIO.call={phase:"connect",secs:0,min:false,mute:false,spk:true,spk2:false,keys:false,code:"",t0:0,timer:null,sprT:null};
    requestAnimationFrame(()=>{ const c=document.getElementById("elio-call"); if(c) c.classList.add("auf"); });
    elioNeoDo("elio-neo",neo=>{ try{ neo.closest(".elio-neo-wrap").classList.add("bereit"); }catch(e){} if(ELIO.call&&ELIO.call.phase==="connect") neo.play("waiting"); });
    ELIO.call.conT=setTimeout(()=>{ if(!ELIO.call) return; ELIO.call.phase="live"; ELIO.call.t0=Date.now();
      const st=document.getElementById("elio-callstat"); if(st) st.textContent="00:00";
      elioNeoDo("elio-neo",neo=>{ if(ELIO.call) neo.setCallState("listening"); });
      ELIO.call.timer=setInterval(elioCallTick,1000);
      ELIO.call.sprT=setInterval(()=>{ if(!ELIO.call||ELIO.call.min) return; ELIO.call.spk2=!ELIO.call.spk2;
        const neo=document.getElementById("elio-neo"); if(neo&&neo.setCallState) neo.setCallState(ELIO.call.spk2?"speaking":"listening"); },2600);
    },1400); }
  function elioCallTick(){ if(!ELIO.call||ELIO.call.phase!=="live") return;
    ELIO.call.secs=Math.floor((Date.now()-ELIO.call.t0)/1000);
    const st=document.getElementById("elio-callstat"); if(st&&!ELIO.call.min) st.textContent=elioZeit(ELIO.call.secs);
    const bt=document.getElementById("elio-cbtime"); if(bt) bt.textContent=elioZeit(ELIO.call.secs); }
  function elioCallMin(on){ if(!ELIO.call) return; ELIO.call.min=!!on;
    const c=document.getElementById("elio-call"),b=document.getElementById("elio-callbar");
    if(c)c.classList.toggle("min",!!on); if(b)b.classList.toggle("auf",!!on);
    if(!on){ const st=document.getElementById("elio-callstat"); if(st&&ELIO.call.phase==="live") st.textContent=elioZeit(ELIO.call.secs); } }
  function elioCallMute(){ if(!ELIO.call) return; ELIO.call.mute=!ELIO.call.mute;
    document.querySelectorAll("#elio-callmute,#elio-callmute2").forEach(b=>{ b.innerHTML=ELIO.call.mute?MICOFF:MIC; b.classList.toggle("an",ELIO.call.mute); }); }
  function elioCallSpk(){ if(!ELIO.call) return; ELIO.call.spk=!ELIO.call.spk;
    const b=document.getElementById("elio-callspk"); if(b) b.classList.toggle("an",ELIO.call.spk); }
  /* Tastenfeld (Zahlenfeld) im Anruf – für Entwickler-Codes */
  function elioCallKeys(on){ if(!ELIO.call) return; ELIO.call.keys=(on==null)?!ELIO.call.keys:!!on;
    const c=document.getElementById("elio-call"); if(c) c.classList.toggle("keys",ELIO.call.keys);
    const btn=document.getElementById("elio-callkeysbtn"), lab=document.getElementById("elio-callkeyslab");
    if(btn) btn.classList.toggle("an",ELIO.call.keys); if(lab) lab.textContent=ELIO.call.keys?"Ausblenden":"Tasten";
    ELIO.call.code=""; elioKeyDisp(); }
  function elioKeyDisp(){ const d=document.getElementById("elio-keysdisp"); if(d) d.textContent=ELIO.call.code||""; }
  function elioKey(k){ if(!ELIO.call||!k) return; ELIO.call.code=((ELIO.call.code||"")+k).slice(-20); elioKeyDisp();
    const fn=ELIO_CODES[ELIO.call.code]; if(typeof fn==="function"){ try{ fn(); }catch(e){} ELIO.call.code=""; elioKeyDisp(); } }
  function elioKeyBack(){ if(!ELIO.call) return; ELIO.call.code=(ELIO.call.code||"").slice(0,-1); elioKeyDisp(); }
  function elioDevUm(){ let on=false; try{ on=localStorage.getItem("elio_dev")!=="1"; localStorage.setItem("elio_dev",on?"1":"0"); }catch(e){} return on; }
  /* Sprachausgabe (Browser-TTS) – Test, ob Elio auf dem Gerät sprechen kann. Später ggf. über Nexilo-Stimme ersetzen. */
  function elioSprich(text){
    try{
      if(!("speechSynthesis" in window)){ if(typeof toast==="function") toast("Sprachausgabe auf diesem Gerät nicht verfügbar"); return false; }
      const sp=window.speechSynthesis; let spoke=false;
      const go=()=>{ if(spoke) return; spoke=true; try{
        const u=new SpeechSynthesisUtterance(text); u.lang="de-DE"; u.rate=1; u.pitch=1;
        const vs=sp.getVoices()||[]; const de=vs.find(v=>/de([-_]|$)/i.test(v.lang||""));
        if(de) u.voice=de;
        sp.cancel(); sp.speak(u);
      }catch(e){ if(typeof toast==="function") toast("Sprachausgabe-Fehler"); } };
      if((sp.getVoices()||[]).length===0){ try{ sp.onvoiceschanged=()=>{ sp.onvoiceschanged=null; go(); }; }catch(e){} setTimeout(go,350); }
      else go();
      return true;
    }catch(e){ return false; }
  }
  function elioAppName(){ try{ const p=location.pathname||"";
    if(/\/evse(\/|$)/.test(p)) return "EVSE";
    if(/\/baustelle(\/|$)/.test(p)) return "Baustelle";
    if(/\/echeck(\/|$)/.test(p)) return "Gebäudetechnik";
    return "Übersicht"; }catch(e){ return "App"; } }
  function elioDiagnose(){
    const ver=(typeof APP_VERSION!=="undefined")?APP_VERSION:"?";
    const on=navigator.onLine?"online":"offline";
    let tts="nein"; try{ if("speechSynthesis" in window){ const n=(window.speechSynthesis.getVoices()||[]).length; tts=n?(n+" Stimmen"):"ja"; } }catch(e){}
    let dev="aus"; try{ dev=localStorage.getItem("elio_dev")==="1"?"an":"aus"; }catch(e){}
    const s=elioAppName()+" · v"+ver+" · "+on+" · TTS: "+tts+" · Dev: "+dev;
    if(typeof toast==="function") toast(s);
    return s;
  }
  /* ===== Entwickler-/Testcodes: Ziffernfolge im Tastenfeld -> Aktion. Hier weitere eintragen. ===== */
  const ELIO_CODES={
    "0000":()=>{ const on=elioDevUm(); if(typeof toast==="function") toast("Entwicklermodus "+(on?"an":"aus")); },
    "1111":()=>{ if(typeof toast==="function") toast("Sprachausgabe-Test läuft …"); elioSprich("Hallo Max, hier spricht Elio. Wenn du mich hörst, funktioniert die Sprachausgabe."); },
    "1212":()=>{ const d=new Date(); const z=("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2); if(typeof toast==="function") toast("Uhrzeit: "+z); elioSprich("Es ist "+d.getHours()+" Uhr "+d.getMinutes()+"."); },
    "1234":()=>{ elioDiagnose(); },
    "4357":()=>{ if(typeof toast==="function") toast("Codes: 0000 Dev · 1111 Sprachtest · 1212 Uhrzeit · 1234 Diagnose · 4357 Hilfe"); },
  };
  function elioCallEnd(){ if(!ELIO.call) return;
    const secs=ELIO.call.secs||0, phase=ELIO.call.phase;
    const neo=document.getElementById("elio-neo"); if(neo&&neo.setCallState){ try{ neo.setCallState("off"); }catch(e){} }
    clearTimeout(ELIO.call.conT); clearInterval(ELIO.call.timer); clearInterval(ELIO.call.sprT);
    ELIO.call=null;
    const panel=document.getElementById("elio-panel"); if(panel) panel.classList.remove("callon");
    const b=document.getElementById("elio-callbar"); if(b) b.classList.remove("auf");
    const c=document.getElementById("elio-call"); if(c){ c.classList.remove("min"); c.classList.remove("auf"); setTimeout(()=>{ const x=document.getElementById("elio-call"); if(x) x.remove(); },320); }
    if(phase!=="live"||secs<1) return;   /* vor dem Verbinden abgebrochen → nichts im Chat */
    if(!ELIO.chatId) ELIO.chatId="c"+Date.now();
    ELIO.verlauf.push({von:"sys",text:"Anruf beendet · "+elioZeit(secs)});
    ELIO.verlauf.push({von:"sys",text:"Zusammenfassung wird erstellt",lade:true});
    elioBody(); elioRunter();
    setTimeout(()=>{ const i=ELIO.verlauf.findIndex(m=>m.lade); if(i>=0) ELIO.verlauf.splice(i,1);
      ELIO.verlauf.push({von:"elio",vorschau:true,text:":::box Zusammenfassung des Anrufs (Vorschau)\nDas war eine Vorschau des Telefonmodus – noch ohne echte Sprachverbindung.\n:::\nIm fertigen Betrieb fasse ich hier nach dem Gespräch die wichtigsten Punkte und Aufgaben zusammen, z. B. „Wallbox-Prüfung bei Kunde Meier dokumentieren“ oder „Material für Baustelle X nachbestellen“. Du kannst dann hier im Chat direkt weiterfragen."});
      elioBody(); elioRunter(); elioSichern(); },1700); }

  /* ---- Betriebshandbuch-Leser ---- */
  function elioMd(t){ const Z=String(t||"").replace(/\r/g,"").split("\n"); let h="",liste=false;
    const inl=x=>esc0(x).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
    const zul=()=>{ if(liste){h+="</ul>";liste=false;} };
    Z.forEach(z=>{ const s=z.trim();
      if(!s){ zul(); return; }
      if(/^#{1,3}\s/.test(s)){ zul(); h+=`<h4>${inl(s.replace(/^#{1,3}\s/,""))}</h4>`; return; }
      if(/^[-*]\s/.test(s)){ if(!liste){h+="<ul>";liste=true;} h+=`<li>${inl(s.replace(/^[-*]\s/,""))}</li>`; return; }
      if(/^\d+\.\s/.test(s)){ if(!liste){h+="<ul>";liste=true;} h+=`<li>${inl(s.replace(/^\d+\.\s/,""))}</li>`; return; }
      if(s.startsWith("|")||/^\[\[/.test(s)||/^\?\?/.test(s)) return;
      if(s.startsWith(">")){ zul(); h+=`<p class="elio-hint2">${inl(s.replace(/^>\s*/,""))}</p>`; return; }
      zul(); h+=`<p>${inl(s)}</p>`; });
    zul(); return h; }
  function elioLeserHTML(a){ return `<div class="elio-leser" id="elio-leser">
      <div class="elio-lkopf"><button class="elio-kbtn" data-elio="leserzu" aria-label="Zurück">${typeof icon==="function"?icon("back"):"‹"}</button><b>${esc0(a.titel)}</b></div>
      <div class="elio-linh">${elioMd(a.inhalt)||"<p>Für diesen Artikel ist noch kein Text hinterlegt.</p>"}</div></div>`; }
  function elioLeser(id){ const a=elioArtikel().find(x=>String(x.id)===String(id)); if(!a) return; ELIO.leser=a;
    const panel=document.getElementById("elio-panel"); if(!panel) return;
    const alt=document.getElementById("elio-leser"); if(alt)alt.remove();
    panel.insertAdjacentHTML("beforeend",elioLeserHTML(a)); }
  function elioLeserZu(){ ELIO.leser=null; const l=document.getElementById("elio-leser"); if(l)l.remove(); }
  /* ---- Einstellungen (mobiles Blatt, geöffnet über das Zahnrad / Profil in der Seitenleiste) ---- */
  function elioEinstHTML(){
    const u=elioMe();
    const pav=u.bild
      ? `<span class="elio-eav mit-bild" style="background-image:url('${esc0(u.bild)}')"></span>`
      : `<span class="elio-eav"${u.farbe?` style="background:${esc0(u.farbe)};color:${esc0(u.schrift||"#fff")}"`:""}>${esc0(u.ini)}</span>`;
    const verb=(typeof kiAn==="function"&&kiAn());
    let dev=false; try{ dev=localStorage.getItem("elio_dev")==="1"; }catch(e){}
    const ver=(typeof APP_VERSION!=="undefined")?APP_VERSION:"";
    const zurueck=typeof icon==="function"?icon("back"):"‹";
    return `<div class="elio-einst" id="elio-einst">
      <div class="elio-ekopf"><button class="elio-kbtn" data-elio="einstzu" aria-label="Zurück">${zurueck}</button><b>Einstellungen</b></div>
      <div class="elio-einh">
        <div class="elio-eprof">${pav}<div class="elio-epinfo"><b>${esc0(u.ruf||"Konto")}</b>${u.rolle?`<span class="elio-prolle">${esc0(u.rolle)}</span>`:""}<small>${esc0(u.mail||"Angemeldet")}</small></div></div>
        <div class="elio-esec">KI</div>
        ${verb
          ? `<button class="elio-di" data-elio="modsel">${DOTS}<span class="elio-dt">KI-Modell wählen</span></button>`
          : `<button class="elio-di" data-elio="verbinden2">${PLUG}<span class="elio-dt">KI verbinden</span></button>`}
        <button class="elio-di" data-elio="sprechtest">${SPK}<span class="elio-dt">Sprachausgabe testen</span></button>
        <div class="elio-esec">Entwickler</div>
        <button class="elio-di" data-elio="devum">${SIDE}<span class="elio-dt">Entwicklermodus</span><span class="elio-etog${dev?" an":""}" id="elio-devtog"></span></button>
        <div class="elio-esec">Verlauf</div>
        <button class="elio-di" data-elio="leeren">${TRASH}<span class="elio-dt">Verlauf löschen</span></button>
        <div class="elio-esec">Über</div>
        <div class="elio-ever">${esc0(NAME)} · Version ${esc0(ver)}</div>
        <button class="elio-di elio-di-rot" data-elio="zu">${XICON}<span class="elio-dt">Elio schließen</span></button>
      </div></div>`;
  }
  function elioEinstAuf(){ ELIO.einst=true; const panel=document.getElementById("elio-panel"); if(!panel) return;
    const alt=document.getElementById("elio-einst"); if(alt)alt.remove(); panel.insertAdjacentHTML("beforeend",elioEinstHTML()); }
  function elioEinstZu(){ ELIO.einst=false; const l=document.getElementById("elio-einst"); if(l)l.remove(); }

  /* ---- Oberfläche ---- */
  function elioVorname(){ try{ if(typeof ME==="undefined"||!ME) return "";
    let v=String(ME.ruf||"").trim();                      /* Spitz-/Rufname aus dem Profil */
    if(!v||v.indexOf("@")>=0) v=String(ME.name||"").trim();
    if(!v||v.indexOf("@")>=0) return "";
    return v.split(/\s+/)[0]; }catch(e){ return ""; } }
  function elioGruss(){ const h=new Date().getHours();
    if(h>=5&&h<11) return {g:"Schönen guten Morgen",e:"☀️",sub:"Bereit für den Tag? Frag mich einfach."};
    if(h>=11&&h<17) return {g:"Hallo",e:"👋",sub:"Womit kann ich dir helfen?"};
    if(h>=17&&h<23) return {g:"Schönen guten Abend",e:"🌙",sub:"Noch was offen für heute? Ich bin da."};
    return {g:"Hallo",e:"🌙",sub:"Noch spät dran – womit kann ich helfen?"}; }
  function elioFett(t){ return esc0(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>"); }
  /* Fließtext + optionale Kontextboxen (:::box Titel … :::) */
  function elioReich(t){ const src=String(t==null?"":t);
    const re=/:::box[ \t]*([^\n]*)\n([\s\S]*?)\n?:::/g; let out="",last=0,m;
    const txt=s=>{ const v=s.replace(/^\n+|\n+$/g,""); return v?`<div class="elio-txt">${elioFett(v)}</div>`:""; };
    while((m=re.exec(src))){ if(m.index>last) out+=txt(src.slice(last,m.index));
      const titel=(m[1]||"").trim(), body=m[2]||"";
      out+=`<div class="elio-kbox">${titel?`<div class="kbh"><span class="ki">${MARK}</span>${esc0(titel)}</div>`:""}<div class="kbb">${elioFett(body)}</div></div>`;
      last=re.lastIndex; }
    out+=txt(src.slice(last));
    return out||`<div class="elio-txt">${elioFett(src)}</div>`; }
  function elioBlase(m,mi){
    if(m.von==="sys"){ return `<div class="elio-sys${m.lade?" lade":""}">${m.lade?`<span class="elio-sp3"><i></i><i></i><i></i></span>`:""}${esc0(m.text)}</div>`; }
    if(m.von==="ich"){ const bi=(m.bilder&&m.bilder.length)?`<div class="elio-bbild">${m.bilder.map((u,bi)=>`<img src="${esc0(u)}" alt="" data-elio="msgbild" data-mi="${mi}" data-bi="${bi}">`).join("")}</div>`:"";
      const df=(m.dateien&&m.dateien.length)?`<div class="elio-bfiles">${m.dateien.map((d,fi)=>{const t=elioDateiTyp(d.name);return `<button class="elio-bfile" data-elio="msgdatei" data-mi="${mi}" data-fi="${fi}"><span class="fic" style="color:${t.farbe}">${t.svg}</span><span class="fmeta"><b>${esc0(d.name)}</b><small>${elioGroesse(d.size)}</small></span></button>`;}).join("")}</div>`:"";
      const t=esc0(m.text);
      return bi+df+(t?`<div class="elio-b ich">${t}</div>`:""); }
    if(m.streaming) return `<div class="elio-b elio" id="elio-stream">${elioFett(m.text)}<span class="elio-caret"></span></div>`;
    const quellen=(m.quellen&&m.quellen.length)?`<div class="elio-q"><span class="elio-quh">Zum Nachlesen</span>${m.quellen.map(q=>`<button class="elio-quelle" data-elio="quelle" data-id="${esc0(q.id)}" data-buch="${esc0(q.buch||"handbuch")}"><span class="elio-bk">${BOOK}</span><span class="elio-qt"><b>${esc0(q.titel)}</b><small>${q.buch==="normen"?"Normen & Vorschriften":"Betriebshandbuch"} · zum Öffnen tippen</small></span></button>`).join("")}</div>`:"";
    const verb=m.zustimmung&&typeof kiVerbinden==="function"?`<span class="elio-verb" data-elio="verbinden">KI verbinden</span>`:"";
    const akt=m.aktion?`<div class="elio-q"><button class="elio-quelle" data-elio="vtauf" data-g="${esc0(m.aktion.g)}" data-id="${esc0(m.aktion.id)}"><span class="elio-bk">${BOOK}</span><span class="elio-qt"><b>${esc0(m.aktion.t)}</b><small>Zum Öffnen tippen</small></span></button></div>`:"";
    return `<div class="elio-b elio ${m.fehler?"fehler":""}">${m.fehler?elioFett(m.text):elioReich(m.text)}${verb}</div>${akt}${quellen}`;
  }
  function elioBody(){ const el=document.getElementById("elio-body"); if(!el) return;
    if(!ELIO.verlauf.length&&!ELIO.denkt){
      el.classList.add("leer"); const vn=elioVorname(), gr=elioGruss(); const _p=document.getElementById("elio-panel"); if(_p) _p.classList.add("leer");
      el.innerHTML=`<div class="elio-hallo">${POP?`<img class="elio-hmask" src="/bilder/elio/helm-neo-icon.png" alt="">`:""}<b>${esc0(gr.g)}${vn?", "+esc0(vn):""} <span class="elio-emo">${gr.e}</span></b>
        <p>${esc0(gr.sub)}</p></div>`;
      return;
    }
    el.classList.remove("leer"); { const _p=document.getElementById("elio-panel"); if(_p) _p.classList.remove("leer"); }
    el.innerHTML=ELIO.verlauf.map(elioBlase).join("")+(ELIO.denkt?`<div class="elio-denke">${NAME} denkt nach …</div>`:"");
  }
  function elioRunter(){ const el=document.getElementById("elio-body"); if(el) requestAnimationFrame(()=>{el.scrollTop=el.scrollHeight;}); }
  function elioVP(){ const p=document.getElementById("elio-panel"); if(!p) return;
    /* Seiten-Modus (mobil): die Tastatur wird über interactive-widget=resizes-content geregelt,
       der Viewport schrumpft selbst – kein padding-Trick, kein durchblitzender Streifen. */
    if(document.documentElement.classList.contains("elio-seite")){ p.style.height=""; p.style.paddingBottom=""; return; }
    if(window.matchMedia&&window.matchMedia("(min-width:1024px)").matches){ p.style.height=""; p.style.paddingBottom=""; return; }
    /* Panel bleibt voll bis zum unteren Rand (sein eigener Hintergrund deckt alles ab – auch beim
       Tastatur-Öffnen, kein durchblitzender PWA-Hintergrund). Nur die Eingabe wird per padding-bottom
       um die Tastaturhöhe nach oben gehoben. */
    p.style.height="";
    const vv=window.visualViewport;
    const kb=vv?Math.max(0,Math.round(window.innerHeight-vv.height-(vv.offsetTop||0))):0;
    p.style.paddingBottom=kb+"px"; }
  /* Aktueller Nutzer aus dem bestehenden Profil-/Login-System der App (Microsoft-Konto). Alles per typeof abgesichert,
     damit Elio auch in Apps läuft, die einzelne Funktionen nicht haben – dann Rückfall auf Initialen. */
  function elioMe(){
    const me=(typeof ME!=="undefined"&&ME)||{}; const mail=me.mail||"";
    let p={}; try{ if(typeof profilVon==="function") p=profilVon(mail)||{}; }catch(e){}
    const voll=[p.vorname,p.nachname].filter(Boolean).join(" ")||String(me.name||"").trim();
    const t=voll.split(/\s+/).filter(Boolean);
    const ruf=p.ruf||me.ruf||t[0]||"Konto";
    const ini=(((t[0]||ruf||"?")[0]||"?")+(t.length>1?t[t.length-1][0]:"")).toUpperCase();
    let rolle=""; try{ if(typeof team==="function"&&typeof maRolleRest==="function"){ const m=team().find(x=>String(x.mail||"").toLowerCase()===mail.toLowerCase()); if(m) rolle=maRolleRest(m)||""; } }catch(e){}
    let farbe="",schrift=""; try{ if(typeof persFarbe==="function"&&mail){ farbe=persFarbe(mail)||""; if(farbe&&typeof persSchrift==="function") schrift=persSchrift(farbe)||""; } }catch(e){}
    return {mail,voll,ruf,ini,bild:p.bild||"",rolle,farbe,schrift};
  }

  /* ===== PC-Arbeitsplatz im eigenen Fenster (Max 10.12.2026): Kopf mit Symbolen, Seitenbereich mit Reitern, Aktivität, Gerät, Verlauf vor/zurück ===== */
  const sv=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const I_PIN='<path d="M9 3h6v2l-1.3 6 3.3 2.5v2H7v-2l3.3-2.5L9 5z"/><path d="M12 15.5v5.5"/>', I_LINKS='<path d="M19 12H5M11 18l-6-6 6-6"/>', I_RECHTS='<path d="M5 12h14M13 6l6 6-6 6"/>';
  const I_AKT='<path d="M10 6h10M10 12h10M10 18h10"/><path d="M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11"/><circle cx="5" cy="18" r="1.2"/>', I_PC='<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>';
  const I_SEITE='<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M14.5 4v16"/>', I_STIFT='<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>';
  const I_KUNDE='<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', I_ORDNER='<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
  const I_TEILEN='<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>';
  const I_WELT='<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', I_EXT='<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>';
  const I_DL='<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', I_BILD='<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>', I_GROSS='<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>';
  const I_VT='<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M7 8h10M7 13h10M7 18h6"/>', I_MESS='<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-6"/>', I_PROT='<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 12l2 2 4-4"/>';
  const I_TXT='<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', I_KAL='<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>';
  function elioGeraetAuto(){ const u=navigator.userAgent||"", mac=/Macintosh/.test(u);
    const os=/iPad/.test(u)||(mac&&navigator.maxTouchPoints>1)?"iPad":/iPhone/.test(u)?"iPhone":/Android/.test(u)?"Android-Handy":/Windows/.test(u)?"Windows-PC":mac?"Mac":"Gerät";
    const br=/Edg\//.test(u)?"Edge":/Chrome\//.test(u)?"Chrome":/Firefox\//.test(u)?"Firefox":/Safari\//.test(u)?"Safari":""; return {os,br}; }
  function elioGeraet(){ let n=""; try{ n=localStorage.getItem("elio_geraet")||""; }catch(e){} return n||elioGeraetAuto().os; }
  function elioAktListe(){ try{ return JSON.parse(localStorage.getItem("elio_akt")||"[]")||[]; }catch(e){ return []; } }
  /* Aktivität: andere Teile (z. B. Verteiler mit Elio) melden hier, was Elio erledigt hat – sichtbar im Aktivitäts-Menü */
  window.elioAktivitaet=function(e){ try{ const L=elioAktListe(); const x=Object.assign({id:"a"+Date.now(),zeit:Date.now(),status:"fertig",geraet:elioGeraet()},e||{});
    const i=L.findIndex(y=>y.id===x.id); if(i>=0) L[i]=Object.assign(L[i],x); else L.unshift(x); localStorage.setItem("elio_akt",JSON.stringify(L.slice(0,60))); }catch(_){} };
  function elioAktHTML(){ const L=elioAktListe(), heute=new Date().toDateString();
    const uhr=z=>{ const d=new Date(z); return d.toDateString()===heute?d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"}):d.toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"}); };
    const k=a=>`<div class="elio-ak"><div class="elio-akk"><b>${esc0(a.t)}</b><span class="elio-tag ${esc0(a.status)}">${a.status==="laeuft"?esc0(a.schritt||"läuft"):a.status==="warten"?"wartet":"fertig"}</span></div><small>${esc0([a.sub,uhr(a.zeit),a.geraet].filter(Boolean).join(" · "))}</small></div>`;
    const sec=(t,arr)=>arr.length?`<div class="elio-ag">${t}</div>`+arr.map(k).join(""):"";
    const inh=sec("Läuft gerade",L.filter(a=>a.status==="laeuft"))+sec("Wartet auf dich",L.filter(a=>a.status==="warten"))+sec("Erledigt",L.filter(a=>a.status==="fertig").slice(0,12));
    return `<div class="elio-mkopf">Aktivität</div>`+(inh||`<p class="elio-mleer">Noch nichts. Wenn Elio etwas für dich erledigt – zum Beispiel einen Verteiler aufnimmt –, steht es hier mit Gerät und Uhrzeit.</p>`); }
  function elioChatAkt(){ return ELIO.chats.find(x=>String(x.id)===String(ELIO.chatId))||null; }
  function elioTitelMenuHTML(){ const c=elioChatAkt(), pin=c&&(ELIO.pins||[]).indexOf(String(c.id))>=0, dis=c?"":" disabled";
    const ger=(c&&c.geraete&&c.geraete.length)?c.geraete.join(", "):elioGeraet();
    return `<button class="elio-mi" data-elio="tumben"${dis}>${sv(I_STIFT)}<span>Umbenennen</span></button>
      <button class="elio-mi" data-elio="tpin"${dis}>${sv(I_PIN)}<span>${pin?"Lösen":"Anpinnen"}</span></button>
      <button class="elio-mi" data-elio="tbald" data-t="Kunden zuordnen">${sv(I_KUNDE)}<span>Kunde zuordnen</span><small>bald</small></button>
      <button class="elio-mi" data-elio="tbald" data-t="Projekte">${sv(I_ORDNER)}<span>Zu Projekt hinzufügen</span><small>bald</small></button>
      <button class="elio-mi" data-elio="tbald" data-t="Sitzungen teilen">${sv(I_TEILEN)}<span>Sitzung teilen</span><small>bald</small></button>
      <div class="elio-mtr"></div><div class="elio-mi info">${sv(I_PC)}<span>Bearbeitet auf</span><small>${esc0(ger)}</small></div><div class="elio-mtr"></div>
      <button class="elio-mi rot" data-elio="tdel"${dis}>${TRASH}<span>Löschen</span></button>`; }
  function elioGeraetMenuHTML(){ const a=elioGeraetAuto(), on=navigator.onLine!==false;
    return `<div class="elio-mkopf">Dieses Gerät</div><div class="elio-mi info">${sv(I_PC)}<span>${esc0(elioGeraet())}</span><small><i class="elio-gdot inl${on?"":" off"}"></i>${on?"verbunden":"nicht erreichbar"}</small></div>
      <div class="elio-mi info"><span style="padding-left:31px;color:var(--on-sv)">${esc0([a.os,a.br].filter(Boolean).join(" · "))}</span></div>
      <button class="elio-mi" data-elio="gname">${sv(I_STIFT)}<span>Namen festlegen</span></button><p class="elio-mleer">Der Name steht bei jedem Chat, den du hier bearbeitest – zum Beispiel „PC Büro“.</p>`; }
  function elioDMenu(key,btn){ const m=document.getElementById("elio-dmenu"), bk=document.getElementById("elio-dmback"), p=document.getElementById("elio-panel"); if(!m||!bk||!p) return;
    if(ELIO.dm===key&&m.classList.contains("auf")){ elioDMenuZu(); return; }
    ELIO.dm=key; m.className="elio-dmenu elio-dm-"+key; m.innerHTML=key==="titel"?elioTitelMenuHTML():key==="akt"?elioAktHTML():key==="konto"?elioKontoMenuHTML():key==="splus"?elioSPlusHTML():elioGeraetMenuHTML();
    bk.classList.add("auf"); m.classList.add("auf");
    const pr=p.getBoundingClientRect(), r=btn.getBoundingClientRect(), mw=m.offsetWidth||280, mh=m.offsetHeight||200;
    let left=(key==="titel"||key==="konto"||key==="splus"||key==="geraet"&&r.left-pr.left<300)?r.left-pr.left:r.right-pr.left-mw; left=Math.max(8,Math.min(left,pr.width-mw-8)); m.style.left=left+"px";
    m.style.top=(r.bottom-pr.top+mh+12>pr.height?Math.max(8,r.top-pr.top-mh-6):r.bottom-pr.top+6)+"px"; }
  function elioKontoMenuHTML(){ const verb=(typeof kiAn==="function"&&kiAn()), u=elioMe();
    return `<div class="elio-mkopf">${esc0(u.voll||u.ruf||"Konto")}</div>
      <button class="elio-mi" data-elio="einst">${GEAR}<span>Einstellungen</span></button>
      ${verb?"":`<button class="elio-mi" data-elio="verbinden2">${PLUG}<span>KI verbinden</span></button>`}
      <button class="elio-mi" data-elio="gname">${sv(I_PC)}<span>Gerät benennen</span><small>${esc0(elioGeraet())}</small></button>
      <div class="elio-mtr"></div><button class="elio-mi rot" data-elio="leeren">${TRASH}<span>Verlauf löschen</span></button>`; }
  /* Symbole für „Etwas Neues erstellen“: Max' SVG-Satz (10.12.2026, 20×20, gefüllte Konturen), nur eingefärbt */
  const fi=p=>`<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="${p}"/></svg>`;
  const ELIO_NEU=[["Dokument","#2563EB","M5.64 3.00L11.88 3.00L12.38 3.16L14.78 5.38L15.79 6.50L16.13 7.50L16.18 14.62L15.97 15.50L15.73 15.88L14.62 16.90L6.00 17.06L5.50 16.96L5.12 16.73L4.09 15.62L3.81 14.50L3.84 5.25L4.03 4.50L4.27 4.12L5.38 3.10L5.62 3.00ZM8.88 4.25L6.75 4.29L6.38 4.41L6.09 4.62L5.62 5.38L5.51 14.25L5.89 15.12L6.25 15.52L6.62 15.68L13.25 15.71L13.62 15.59L13.92 15.38L14.38 14.62L14.62 11.62L14.41 9.38L14.25 9.00L13.96 8.75L11.62 7.98L11.25 7.73L10.54 6.50L10.41 5.88L10.48 5.00L10.44 4.75L10.37 4.62L10.24 4.50L9.75 4.30L9.00 4.25ZM12.50 5.49L12.38 5.52L12.24 5.62L12.15 5.88L12.18 6.25L12.30 6.50L12.50 6.68L12.88 6.81L13.25 6.81L13.43 6.75L13.57 6.62L13.60 6.50L13.58 6.38L13.38 6.12L12.75 5.59L12.53 5.50Z"],
    ["Tabelle","#15A34A","M7.25 2.38L15.25 2.41L16.62 3.04L16.88 3.25L17.67 4.50L17.74 15.25L17.61 15.62L16.98 16.62L16.75 16.88L15.50 17.52L4.75 17.59L3.38 16.96L3.12 16.75L2.33 15.50L2.26 4.75L2.39 4.38L3.02 3.38L3.25 3.12L4.50 2.48L7.12 2.38ZM4.62 4.12L4.37 4.25L4.23 4.38L4.10 4.62L4.03 5.62L3.91 6.25L3.95 6.50L4.02 6.62L4.25 6.83L4.62 6.95L6.25 6.87L6.62 6.72L6.80 6.50L6.85 6.12L6.80 5.38L6.84 4.75L6.79 4.50L6.60 4.25L6.37 4.12L4.88 4.07L4.75 4.09ZM9.12 4.12L8.75 4.29L8.57 4.50L8.50 4.88L8.57 5.50L8.50 6.27L8.57 6.50L8.75 6.69L9.25 6.88L15.38 6.95L15.75 6.83L16.00 6.59L16.08 6.38L15.90 4.62L15.75 4.35L15.50 4.17L9.38 4.06L9.25 4.09ZM4.50 8.61L4.25 8.76L4.08 9.00L3.92 9.88L4.00 10.76L4.16 11.12L4.38 11.33L4.62 11.42L6.25 11.40L6.50 11.32L6.62 11.23L6.78 11.00L6.94 10.12L6.86 9.25L6.71 8.88L6.50 8.68L6.25 8.60L4.62 8.58ZM9.38 8.62L9.00 8.75L8.83 8.88L8.67 9.12L8.54 10.12L8.62 10.76L8.75 11.03L8.88 11.17L9.12 11.31L15.25 11.44L15.62 11.33L15.91 11.00L16.08 10.12L16.00 9.25L15.84 8.88L15.62 8.67L15.38 8.57L9.50 8.61ZM4.38 13.11L4.12 13.25L3.95 13.50L3.91 13.75L4.06 14.75L4.07 15.25L4.14 15.50L4.25 15.65L4.50 15.83L6.12 15.96L6.54 15.88L6.75 15.73L6.91 15.50L6.96 15.12L6.92 14.38L6.96 13.75L6.84 13.38L6.62 13.19L6.25 13.09L4.62 13.05L4.50 13.07ZM9.25 13.12L8.85 13.25L8.57 13.50L8.50 13.75L8.57 14.62L8.50 15.25L8.57 15.50L8.88 15.78L9.50 15.95L15.12 15.93L15.50 15.83L15.77 15.63L15.90 15.38L15.97 14.38L16.09 13.75L16.05 13.50L15.98 13.38L15.75 13.17L15.38 13.05L9.38 13.10Z"],
    ["Folien","#EA580C","M2.29 3.00L17.50 2.94L17.75 3.01L17.93 3.12L18.03 3.25L18.12 3.50L18.07 3.75L17.88 4.03L17.32 4.50L17.20 4.75L17.12 11.62L16.94 12.38L16.73 12.75L15.62 13.81L15.12 14.00L12.50 14.10L12.25 14.18L12.12 14.26L12.00 14.40L11.95 14.50L11.95 14.62L12.06 14.88L12.91 15.62L13.07 15.88L13.17 16.25L13.10 16.62L13.00 16.78L12.75 16.95L12.38 17.01L12.00 16.94L11.62 16.73L10.49 15.38L10.25 15.24L10.00 15.20L9.62 15.29L9.38 15.52L8.62 16.50L8.12 16.89L7.75 17.00L7.38 16.99L7.11 16.88L6.97 16.75L6.85 16.50L6.85 16.12L7.00 15.75L7.25 15.47L7.88 14.96L8.01 14.75L8.05 14.62L8.05 14.50L7.99 14.38L7.87 14.25L7.50 14.10L5.00 14.03L4.49 13.88L3.25 12.72L2.97 12.12L2.83 4.88L2.75 4.60L2.00 3.86L1.90 3.62L1.91 3.38L2.12 3.09L2.25 3.02ZM4.88 4.34L4.50 4.54L4.38 4.77L4.41 9.62L4.55 10.62L4.55 11.25L4.66 11.62L5.14 12.25L5.50 12.53L6.25 12.72L13.88 12.71L14.38 12.59L14.75 12.36L15.26 11.75L15.43 11.38L15.65 4.88L15.57 4.62L15.38 4.44L14.75 4.28L5.12 4.29L5.00 4.31Z"],
    ["Daten","#E5484D","M8.42 3.00L11.25 2.93L11.75 3.07L12.02 3.25L12.75 4.12L12.90 4.50L12.90 5.25L13.00 5.55L13.25 5.77L13.62 5.89L15.50 5.92L16.12 6.16L16.90 7.00L17.14 7.62L17.12 15.50L16.98 15.88L16.37 16.62L16.00 16.92L15.50 17.08L4.50 17.08L3.88 16.84L3.10 16.00L2.86 15.38L2.88 10.50L3.02 10.12L3.63 9.38L4.00 9.09L4.62 8.90L6.38 8.87L6.75 8.72L6.96 8.50L7.07 8.12L7.08 4.62L7.26 4.12L8.00 3.23L8.38 3.01ZM9.50 4.23L9.12 4.42L8.92 4.62L8.79 5.00L8.69 15.12L8.78 15.38L8.88 15.50L9.25 15.70L10.00 15.82L10.62 15.74L11.00 15.58L11.22 15.38L11.31 15.12L11.22 5.00L11.08 4.62L10.75 4.34L10.25 4.18L9.62 4.20ZM13.62 7.23L13.25 7.41L13.09 7.62L13.02 8.00L13.01 15.12L13.08 15.38L13.29 15.62L13.62 15.77L14.38 15.79L15.12 15.60L15.42 15.38L15.52 15.12L15.52 7.88L15.38 7.57L15.00 7.35L14.12 7.19L13.75 7.20ZM5.38 10.25L4.88 10.40L4.58 10.62L4.48 10.88L4.48 15.12L4.62 15.43L5.00 15.65L5.88 15.81L6.50 15.73L6.75 15.59L6.92 15.37L6.99 15.00L6.97 10.88L6.84 10.50L6.62 10.32L6.25 10.20L5.50 10.23Z"],
    ["Design","#7C3AED","M8.36 3.00L13.12 3.02L13.75 3.19L15.75 4.13L17.03 5.25L17.78 6.25L18.18 7.62L18.17 8.62L17.98 9.38L17.74 9.75L16.50 10.92L15.62 11.28L15.34 11.50L15.18 11.75L15.04 12.38L15.10 14.38L14.86 15.25L14.62 15.62L13.00 16.82L12.25 17.04L7.88 16.98L7.38 16.85L5.25 15.81L3.25 14.00L2.20 12.38L1.77 10.25L2.04 8.25L2.43 7.38L3.12 6.24L4.25 5.12L5.62 4.09L6.75 3.70L7.62 3.18L8.25 3.02ZM9.75 4.37L6.88 5.27L5.34 6.25L4.24 7.50L3.58 9.12L3.50 10.12L4.04 12.25L5.25 13.79L6.62 14.77L9.62 15.68L11.00 15.69L12.50 15.12L13.25 14.57L13.38 14.38L13.47 14.00L13.18 12.12L13.28 11.50L14.12 10.33L14.50 10.06L15.55 9.62L16.29 8.75L16.47 8.38L16.52 8.00L16.08 6.62L15.62 6.07L14.60 5.25L11.50 4.30L10.00 4.33L9.88 4.35ZM8.61 6.00L9.38 6.02L9.75 6.17L9.95 6.38L10.09 6.75L10.09 7.38L9.83 8.00L9.47 8.38L9.12 8.55L8.75 8.61L8.50 8.57L7.50 7.59L7.37 7.25L7.38 7.00L7.55 6.62L8.00 6.22L8.50 6.02ZM12.16 6.25L12.50 6.14L12.88 6.18L13.38 6.42L13.77 6.75L13.94 7.00L14.05 7.38L14.03 7.88L13.84 8.38L13.62 8.65L13.25 8.90L12.75 9.00L12.25 8.94L11.88 8.74L11.33 8.12L11.11 7.62L11.13 7.38L11.26 7.12L12.00 6.36L12.12 6.27ZM5.66 9.00L6.25 8.94L6.88 9.07L7.25 9.26L7.52 9.50L7.71 9.88L7.77 10.25L7.72 10.50L7.50 10.80L6.62 11.38L6.38 11.45L5.88 11.35L5.25 10.97L4.97 10.62L4.88 10.25L4.94 9.75L5.12 9.37L5.38 9.12L5.62 9.01Z"],
    ["Whiteboard","#DB2777","M5.99 2.00L8.88 1.97L9.50 2.13L11.25 3.29L12.02 4.12L12.90 5.62L13.09 6.38L13.08 7.25L13.16 7.50L13.25 7.62L13.50 7.80L16.50 7.95L17.00 8.15L17.90 9.12L18.09 9.62L18.11 16.25L17.97 16.75L17.25 17.65L16.88 17.92L9.62 18.06L9.00 17.85L8.09 16.88L7.91 16.38L7.82 14.62L7.91 13.88L7.88 13.61L7.75 13.37L7.50 13.20L5.75 12.95L5.25 12.69L4.63 12.25L3.75 11.71L2.98 10.88L2.11 9.38L1.84 7.38L2.05 5.75L2.27 5.25L3.12 3.97L4.00 3.12L5.01 2.50L5.62 2.10L5.88 2.02ZM7.25 3.25L6.62 3.42L5.00 4.27L4.36 4.88L3.50 6.50L3.35 7.50L3.46 8.38L4.18 9.88L4.75 10.53L6.75 11.67L7.12 11.75L7.38 11.73L7.63 11.62L7.75 11.50L7.85 11.25L7.88 9.75L8.03 9.25L8.75 8.35L9.12 8.07L9.75 7.91L11.12 7.83L11.38 7.75L11.62 7.57L11.73 7.38L11.74 7.12L11.57 6.62L10.83 5.12L10.25 4.49L8.25 3.35L7.50 3.23L7.38 3.24ZM10.50 9.23L10.00 9.41L9.75 9.62L9.56 10.00L9.50 15.75L9.66 16.25L9.88 16.50L10.25 16.70L15.38 16.78L16.00 16.59L16.25 16.38L16.44 16.00L16.50 10.25L16.34 9.75L16.12 9.50L15.75 9.30L10.62 9.21Z"]];
  const ELIO_WEBGLYPH="M7.96 2.00L12.38 2.04L13.12 2.30L14.88 3.29L16.14 4.38L16.77 5.12L17.76 6.75L18.38 9.12L18.35 11.12L17.75 13.26L16.48 15.25L14.75 16.79L12.73 17.88L7.75 17.98L7.12 17.82L5.12 16.71L3.86 15.62L3.23 14.88L2.25 13.25L1.62 10.88L1.65 8.88L2.25 6.74L3.52 4.75L5.25 3.21L7.27 2.12L7.88 2.01ZM9.62 4.12L9.38 4.39L8.23 8.00L8.21 8.38L8.29 8.62L8.38 8.75L8.62 8.92L11.00 9.02L11.38 8.92L11.62 8.75L11.76 8.50L11.79 8.12L10.93 5.00L10.61 4.38L10.37 4.12L10.12 4.02L9.88 4.02L9.75 4.06ZM6.50 4.60L6.24 4.75L4.99 6.00L3.92 7.88L3.82 8.25L3.83 8.50L4.00 8.80L4.38 9.02L5.12 9.10L5.64 9.00L5.88 8.86L6.08 8.62L6.20 8.25L6.45 6.50L6.89 5.12L6.91 4.88L6.88 4.72L6.75 4.61L6.63 4.59ZM13.25 4.61L13.11 4.75L13.09 5.00L13.73 7.38L13.82 8.38L13.92 8.62L14.14 8.88L14.50 9.05L15.25 9.09L15.75 8.97L16.05 8.75L16.17 8.50L16.15 8.12L15.10 6.12L13.75 4.74L13.50 4.60L13.38 4.59ZM4.38 10.98L4.08 11.12L3.95 11.25L3.83 11.50L3.85 11.88L4.90 13.88L6.25 15.26L6.50 15.40L6.62 15.41L6.79 15.38L6.89 15.25L6.91 15.00L6.27 12.62L6.18 11.62L6.08 11.38L5.86 11.12L5.50 10.95L4.75 10.91L4.50 10.95ZM9.00 10.98L8.62 11.08L8.38 11.26L8.24 11.50L8.21 11.88L9.07 15.00L9.39 15.62L9.62 15.88L9.88 15.98L10.12 15.98L10.38 15.88L10.62 15.61L11.77 12.00L11.78 11.62L11.71 11.38L11.62 11.25L11.38 11.08L9.12 10.97ZM14.38 10.99L14.12 11.14L13.92 11.38L13.80 11.75L13.55 13.50L13.11 14.88L13.09 15.12L13.12 15.28L13.25 15.39L13.38 15.41L13.62 15.34L15.01 14.00L16.08 12.12L16.18 11.75L16.17 11.50L16.00 11.20L15.62 10.98L14.88 10.90L14.50 10.95Z";
  const elioKachel=(farbe,svg)=>`<span class="elio-fk" style="--fk:${farbe}">${svg}</span>`;
  function elioAusgaben(){ const A=[]; ELIO.verlauf.forEach((m,mi)=>{ (m.bilder||[]).forEach((u,bi)=>A.push({h:`<button class="elio-mi" data-elio="msgbild" data-mi="${mi}" data-bi="${bi}"><img class="elio-mthumb" src="${esc0(u)}" alt=""><span>Foto ${bi+1}</span></button>`}));
      (m.dateien||[]).forEach((d,fi)=>{ const t=elioDateiTyp(d.name); A.push({h:`<button class="elio-mi" data-elio="msgdatei" data-mi="${mi}" data-fi="${fi}">${elioKachel(t.farbe,t.svg)}<span>${esc0(d.name)}</span><small>${esc0(elioGroesse(d.size))}</small></button>`}); }); });
    return A.reverse().map(x=>x.h); }
  function elioNeuHTML(raster){ return (raster?`<div class="elio-neuraster">`:"")+ELIO_NEU.map(([t,f,ic])=>`<button class="elio-mi" data-elio="tbald" data-t="${t} mit Elio erstellen" title="kommt bald">${elioKachel(f,fi(ic))}<span>${t}</span>${raster?"":`<small>bald</small>`}</button>`).join("")+(raster?`</div>`:"")
      +`<button class="elio-mi" data-elio="webneu">${elioKachel("#475569",fi(ELIO_WEBGLYPH))}<span>Browser</span><small>Strg+Umschalt+B</small></button>`; }
  /* Seitenbereich ohne Auswahl – wie Claude Desktop: Ausgaben aus diesem Chat, Etwas Neues erstellen, Hinweis */
  function elioSeiteLeerHTML(){ const A=elioAusgaben();
    return `<div class="elio-sstart">${A.length?`<div class="elio-sslbl">Ausgaben</div>${A.slice(0,8).join("")}`:""}
      <div class="elio-sslbl">Etwas Neues erstellen</div>${elioNeuHTML(true)}
      <p class="elio-sshin">Öffne eine Datei, ein Foto oder eine Seite, um sie hier zu sehen.</p></div>`; }
  function elioSPlusHTML(){ const A=elioAusgaben();
    return `<div class="elio-mkopf">Aus diesem Chat</div>${A.length?A.slice(0,8).join(""):`<p class="elio-mleer">Noch keine Fotos oder Dateien in diesem Chat.</p>`}
      <div class="elio-mtr"></div><div class="elio-mkopf">Neu</div>${elioNeuHTML(false)}`; }
  /* Gerät: grüner Punkt = verbunden (online), gelber Punkt = gerade nicht erreichbar */
  function elioGeraetStatus(){ const d=document.getElementById("elio-gdot"), b=document.getElementById("elio-gbtn"); const on=navigator.onLine!==false;
    if(d) d.classList.toggle("off",!on); if(b) b.title=`${elioGeraet()} · ${on?"verbunden":"gerade nicht erreichbar"}`; }
  addEventListener("resize",()=>{ if(POP&&ELIO.seite&&ELIO._webWin&&!ELIO._webWin.closed){ clearTimeout(ELIO._dockT); ELIO._dockT=setTimeout(elioWebAndock,250); } });
  addEventListener("online",()=>elioGeraetStatus()); addEventListener("offline",()=>elioGeraetStatus());
  function elioDMenuZu(){ const m=document.getElementById("elio-dmenu"), bk=document.getElementById("elio-dmback"); if(m) m.classList.remove("auf"); if(bk) bk.classList.remove("auf"); ELIO.dm=null; }
  /* kleines Eingabefeld im selben Menü (Umbenennen, Gerätename) – kein System-Dialog */
  function elioDMenuEingabe(titel,wert,ph,ok){ const m=document.getElementById("elio-dmenu"); if(!m) return;
    m.innerHTML=`<div class="elio-mkopf">${esc0(titel)}</div><div class="elio-mein"><input id="elio-dmein" type="text" value="${esc0(wert||"")}" placeholder="${esc0(ph||"")}" autocomplete="off"></div>
      <div class="elio-mbtns"><button class="elio-mb" data-elio="dmzu">Abbrechen</button><button class="elio-mb voll" data-elio="dmok">Speichern</button></div>`;
    ELIO._dmok=ok; const i=document.getElementById("elio-dmein"); if(i){ i.focus(); i.select(); i.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); elioDMenuOk(); } }); } }
  function elioDMenuOk(){ const i=document.getElementById("elio-dmein"); const f=ELIO._dmok; ELIO._dmok=null; elioDMenuZu(); if(f&&i) f(i.value.trim()); }
  function elioUmbenennen(t){ const c=elioChatAkt(); if(!c||!t) return; c.titel=t.slice(0,80); c.eigen=true; try{ localStorage.setItem("elio_chats",JSON.stringify(ELIO.chats)); }catch(e){} elioDrawFill(); elioKopfFill(); }
  function elioHistPush(id){ if(ELIO._histNav) return; ELIO.hist=ELIO.hist||[]; if(ELIO.histI==null) ELIO.histI=-1;
    if(ELIO.hist[ELIO.histI]===id) return; ELIO.hist=ELIO.hist.slice(0,ELIO.histI+1); ELIO.hist.push(id); ELIO.histI=ELIO.hist.length-1; elioKopfFill(); }
  function elioHistGo(d){ const H=ELIO.hist||[], i=(ELIO.histI==null?-1:ELIO.histI)+d; if(i<0||i>=H.length) return; ELIO.histI=i; ELIO._histNav=1;
    try{ const id=H[i]; if(id&&ELIO.chats.some(c=>String(c.id)===String(id))) elioChatOeffnen(id); else elioNeu(); } finally{ ELIO._histNav=0; } elioKopfFill(); }
  function elioKopfFill(){ if(!POP) return; const c=elioChatAkt(), t=document.getElementById("elio-titelt"); if(t) t.textContent=c?(c.titel||"Gespräch"):(ELIO.verlauf.length?"Neues Gespräch":"Neuer Chat");
    const H=ELIO.hist||[], i=ELIO.histI==null?-1:ELIO.histI, z=document.getElementById("elio-hzur"), v=document.getElementById("elio-hvor"); if(z) z.disabled=i<=0; if(v) v.disabled=i<0||i>=H.length-1;
    const sb=document.getElementById("elio-seitebtn"); if(sb) sb.classList.toggle("an",!!ELIO.seite);
    const n=elioAktListe().filter(a=>a.status==="laeuft"||a.status==="warten").length, bd=document.getElementById("elio-aktbadge"); if(bd){ bd.hidden=!n; bd.textContent=n; } }
  /* Seitenbereich rechts: Reiter für Fotos, Dateien und Webseiten; Breite per Griff verstellbar */
  function elioUrl(u){ u=String(u||"").trim(); if(!u) return ""; if(/^https?:\/\//i.test(u)) return u;
    if(/\s/.test(u)||!/\.[a-z]{2,}(\/|$|:|\?)/i.test(u)) return "https://www.google.com/search?q="+encodeURIComponent(u);
    return "https://"+u.replace(/^\/+/,""); }
  /* Browser im Fenster (Max 10.12.2026): Fremde Seiten verbieten das Einbetten – deshalb ein echtes Chrome-Fenster,
     das genau über dem Seitenbereich sitzt und beim Verschieben der Breite mitwandert */
  function elioWebRect(){ const s=document.getElementById("elio-seite"); if(!s) return null; const r=s.getBoundingClientRect(); const kopf=Math.max(0,window.outerHeight-window.innerHeight);
    return {left:Math.round(window.screenX+r.left),top:Math.round(window.screenY+kopf+r.top),width:Math.round(r.width),height:Math.round(r.height)}; }
  function elioWebFenster(url){ const R=elioWebRect(); if(!R) return null; let w=null;
    try{ w=window.open(url||"about:blank","elio-browser",`popup=yes,left=${R.left},top=${R.top},width=${R.width},height=${R.height}`); }catch(e){}
    if(!w){ if(typeof toast==="function") toast("Der Browser hat das Fenster blockiert – bitte Pop-ups für diese Seite erlauben."); return null; }
    ELIO._webWin=w; try{ w.focus(); }catch(e){} return w; }
  function elioWebAndock(){ const w=ELIO._webWin, R=elioWebRect(); if(!w||w.closed||!R) return false; try{ w.moveTo(R.left,R.top); w.resizeTo(R.width,R.height); w.focus(); }catch(e){ return false; } return true; }
  function elioSeiteAuf(tab){ ELIO.reiter=ELIO.reiter||[];
    if(tab){ const i=tab.key?ELIO.reiter.findIndex(r=>r.key===tab.key):-1; if(i>=0) ELIO.reiterAkt=ELIO.reiter[i].id; else { tab.id="r"+Date.now().toString(36)+Math.random().toString(36).slice(2,6); ELIO.reiter.push(tab); ELIO.reiterAkt=tab.id; } }
    ELIO.seite=true; elioSeiteFill(); }
  function elioReiterZu(id){ const R=ELIO.reiter||[], i=R.findIndex(r=>r.id===id); if(i<0) return; const r=R[i]; if(r.blob){ try{ URL.revokeObjectURL(r.blob); }catch(e){} }
    R.splice(i,1); if(ELIO.reiterAkt===id) ELIO.reiterAkt=(R[i]||R[i-1]||{}).id||null; elioSeiteFill(); }
  function elioDateiHTML(d,r){ const ext=(String(d.name).split(".").pop()||"").toLowerCase();
    if(d.b64&&d.media==="application/pdf"){ r.blob=r.blob||elioB64Url(d.b64,"application/pdf"); return `<iframe class="elio-rweb" src="${esc0(r.blob)}" title="${esc0(d.name)}"></iframe>`; }
    if(d.b64&&(ext==="xlsx"||ext==="xlsm")) return `<div class="elio-rdat" id="elio-rx"><div class="elio-dleer2">Tabelle wird geladen …</div></div>`;
    if(d.b64&&/^image\//.test(d.media||"")){ r.blob=r.blob||elioB64Url(d.b64,d.media); return `<div class="elio-rbild"><img src="${esc0(r.blob)}" alt=""></div>`; }
    if(d.text!=null){ let b;
      if(ext==="csv"||ext==="tsv") b=elioCsvHTML(d.text,ext);
      else if(ext==="html"||ext==="htm") return `<iframe class="elio-rweb" sandbox="allow-same-origin" srcdoc="${ELIO_ESCA(d.text)}" title="${esc0(d.name)}"></iframe>`;
      else if(ext==="svg") b=`<div class="elio-dsvgwrap"><img src="data:image/svg+xml;utf8,${encodeURIComponent(d.text)}" alt=""></div>`;
      else if(ext==="md"||ext==="markdown") b=`<div class="elio-dmd">${elioMd(d.text)}</div>`;
      else if(ext==="json") b=`<pre class="elio-dpre">${esc0(elioJsonPretty(d.text))}</pre>`;
      else b=`<pre class="elio-dpre">${esc0(d.text)}</pre>`;
      return `<div class="elio-rdat">${b}</div>`; }
    return `<div class="elio-sleer"><b>${esc0(d.name)}</b><p>Für dieses Format gibt es noch keine Vorschau.</p></div>`; }
  function elioReiterInhalt(r){
    if(r.typ==="web") return `<div class="elio-rbar"><input class="elio-url" id="elio-url" value="${esc0(r.url||"")}" placeholder="Adresse eingeben, z. B. hager.de" autocomplete="off" spellcheck="false">
        <button class="elio-kb2" data-elio="webext" title="Im Browser öffnen">${sv(I_EXT)}</button></div>
      ${r.url&&r.hier?`<iframe class="elio-rweb" src="${esc0(r.url)}" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" title="Webseite"></iframe>
        <p class="elio-rhin">Bleibt die Seite leer, erlaubt sie das Einbetten nicht. <button class="elio-lnk" data-elio="webfenster">Im Browser-Fenster öffnen</button></p>`
      :r.url?`<div class="elio-sleer">${sv(I_WELT)}<b>${esc0(r.titel)}</b><p>Die Seite läuft als echtes Chrome-Fenster genau hier rechts neben dem Chat – mit allen Seiten und Anmeldungen.</p>
        <div class="elio-mbtns" style="justify-content:center"><button class="elio-mb voll" data-elio="webfenster">${sv(I_EXT)}Fenster nach vorne holen</button><button class="elio-mb" data-elio="webandock">Wieder andocken</button></div>
        <p class="elio-rhin" style="text-align:center"><button class="elio-lnk" data-elio="webhier">Stattdessen hier anzeigen</button> – klappt nur bei Seiten, die das erlauben.</p></div>`
      :`<div class="elio-sleer">${sv(I_WELT)}<p>Adresse oder Suchbegriff eingeben und Enter drücken.</p></div>`}`;
    if(r.typ==="bild") return `<div class="elio-rbar"><b class="elio-rt">${esc0(r.titel)}</b><span class="elio-sp"></span><a class="elio-kb2" href="${esc0(r.url)}" download="${esc0(r.titel)}.jpg" title="Herunterladen">${sv(I_DL)}</a></div><div class="elio-rbild"><img src="${esc0(r.url)}" alt=""></div>`;
    const d=r.d||{}; const inh=elioDateiHTML(d,r);
    return `<div class="elio-rbar"><b class="elio-rt">${esc0(d.name||r.titel)}</b><small>${esc0(elioGroesse(d.size))}</small><span class="elio-sp"></span><button class="elio-kb2" data-elio="dgross" data-id="${r.id}" title="Groß öffnen">${sv(I_GROSS)}</button></div>${inh}`; }
  function elioReiterNach(r){ const d=r.d||{}, ext=(String(d.name).split(".").pop()||"").toLowerCase(); if(!(d.b64&&(ext==="xlsx"||ext==="xlsm"))) return;
    const blob=elioB64Blob(d.b64,d.media||"application/octet-stream");
    elioXlsx(blob).then(sh=>{ const b=document.getElementById("elio-rx"); if(b) b.innerHTML=elioXlsxHTML(sh); }).catch(()=>{ const b=document.getElementById("elio-rx"); if(b) b.innerHTML=`<div class="elio-dleer2">Tabelle konnte nicht gelesen werden.</div>`; }); }
  function elioSeiteFill(){ const p=document.getElementById("elio-panel"), s=document.getElementById("elio-seite"); if(!p||!s) return;
    p.classList.toggle("seiteon",!!ELIO.seite); p.classList.toggle("seitevoll",!!(ELIO.seite&&ELIO.seiteVoll)); elioSwAnwenden();
    const R=ELIO.reiter||[], akt=R.find(r=>r.id===ELIO.reiterAkt)||R[R.length-1]||null; if(akt) ELIO.reiterAkt=akt.id;
    const ico=r=>r.typ==="web"?sv(I_WELT):r.typ==="bild"?sv(I_BILD):sv(I_TXT);
    s.querySelector(".elio-sreiter").innerHTML=R.map(r=>`<span class="elio-re${akt&&r.id===akt.id?" akt":""}" data-elio="reiter" data-id="${r.id}" title="${esc0(r.titel)}">${ico(r)}<span class="elio-ret">${esc0(r.titel)}</span><button class="elio-rex" data-elio="reiterzu" data-id="${r.id}" aria-label="Reiter schließen">${XMINI}</button></span>`).join("")
      +`<button class="elio-kb2" data-elio="splus" title="Hinzufügen">${PLUS}</button><span class="elio-sp"></span>`
      +(ELIO.seiteVoll?`<button class="elio-mb elio-chatzeig" data-elio="seitevoll">${sv('<path d="M10 14L3 21M3 15v6h6M14 10l7-7M21 9V3h-6"/>')}Chat anzeigen</button>`
        :`<button class="elio-kb2" data-elio="seitevoll" title="Seitenbereich vergrößern">${sv('<path d="M14 10l7-7M15 3h6v6M10 14l-7 7M9 21H3v-6"/>')}</button><button class="elio-kb2" data-elio="seite" title="Seitenbereich schließen">${XMINI}</button>`);
    s.classList.toggle("erstakt",!!(akt&&R[0]&&R[0].id===akt.id));
    s.querySelector(".elio-sinhalt").innerHTML=akt?elioReiterInhalt(akt):elioSeiteLeerHTML();
    if(akt&&akt.typ==="datei") elioReiterNach(akt);
    const u=document.getElementById("elio-url"); if(u&&!u._an){ u._an=1; u.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(r){ r.url=elioUrl(u.value); r.titel=/google\.com\/search/.test(r.url)?("Suche: "+u.value.trim()).slice(0,40):(r.url.replace(/^https?:\/\/(www\.)?/i,"").split("/")[0])||"Webseite"; if(!r.hier) elioWebFenster(r.url); elioSeiteFill(); } } }); if(akt&&akt.typ==="web"&&!akt.url) setTimeout(()=>u.focus(),30); }
    elioGriff(); elioKopfFill(); elioUiSichern(); }
  /* Seitenbereich-Breite: gemerkte Breite, aber nie so breit, dass der Chat unter 440px fällt (Max 10.12.2026: Chat muss sichtbar bleiben) */
  function elioSwAnwenden(){ const p=document.getElementById("elio-panel"); if(!p) return; let w=460; try{ w=+localStorage.getItem("elio_sw")||460; }catch(e){}
    const frei=(p.getBoundingClientRect().width||innerWidth)-(ELIO.draw?260:0)-440; w=Math.max(300,Math.min(w,frei)); p.style.setProperty("--elio-sw",w+"px"); }
  addEventListener("resize",()=>{ if(POP&&ELIO.seite) elioSwAnwenden(); });
  /* Zustand des PC-Fensters über Neuladen (Strg+F5) hinweg merken (Max 10.12.2026): offener Chat, Seitenbereich, Reiter, Vollbild, Entwurf */
  function elioUiSichern(){ if(!POP||!ELIO._uiGeladen) return; try{
    const R=(ELIO.reiter||[]).map(r=>({typ:r.typ,titel:r.titel,url:r.typ==="web"?r.url:"",key:r.key||"",hier:!!r.hier,akt:r.id===ELIO.reiterAkt}));
    const e=document.getElementById("elio-ein");
    sessionStorage.setItem("elio_ui",JSON.stringify({chatId:ELIO.chatId||null,seite:!!ELIO.seite,voll:!!ELIO.seiteVoll,reiter:R,entwurf:e?e.value:""})); }catch(_){} }
  function elioUiLaden(){ let z=null; try{ localStorage.removeItem("elio_ui"); }catch(_){} try{ z=JSON.parse(sessionStorage.getItem("elio_ui")||"null"); }catch(_){} ELIO._uiGeladen=1; if(!z) return;
    if(z.chatId&&ELIO.chats.some(c=>String(c.id)===String(z.chatId))) elioChatOeffnen(z.chatId);
    ELIO.reiter=[]; let akt=null;
    (z.reiter||[]).forEach(r=>{ let t=null;
      if(r.typ==="web") t={typ:"web",titel:r.titel||"Webseite",url:r.url||"",hier:!!r.hier};
      else { const m=/^([bd])(\d+)-(\d+)$/.exec(r.key||""); const msg=m&&ELIO.verlauf[+m[2]];
        if(m&&msg&&m[1]==="b"&&msg.bilder&&msg.bilder[+m[3]]) t={typ:"bild",titel:r.titel,url:msg.bilder[+m[3]],key:r.key};
        if(m&&msg&&m[1]==="d"&&msg.dateien&&msg.dateien[+m[3]]) t={typ:"datei",titel:r.titel,d:msg.dateien[+m[3]],key:r.key}; }
      if(t){ t.id="r"+Date.now().toString(36)+Math.random().toString(36).slice(2,6); ELIO.reiter.push(t); if(r.akt) akt=t.id; } });
    ELIO.reiterAkt=akt||(ELIO.reiter[ELIO.reiter.length-1]||{}).id||null; ELIO.seite=!!z.seite; ELIO.seiteVoll=!!(z.seite&&z.voll);
    const e=document.getElementById("elio-ein"); if(e&&z.entwurf&&!e.value){ e.value=z.entwurf; e.dispatchEvent(new Event("input")); } }
  addEventListener("beforeunload",()=>elioUiSichern());
  function elioGriff(){ const g=document.getElementById("elio-sgriff"); if(!g||g._an) return; g._an=1;
    g.addEventListener("pointerdown",e=>{ e.preventDefault(); const p=document.getElementById("elio-panel"); if(!p) return; try{ g.setPointerCapture(e.pointerId); }catch(_){} p.classList.add("zieht"); let w0=0;
      const mv=ev=>{ const r=p.getBoundingClientRect(); const max=Math.max(320,r.width-(ELIO.draw?272:0)-440); w0=Math.max(300,Math.min(max,Math.round(r.right-ev.clientX))); p.style.setProperty("--elio-sw",w0+"px"); };
      const up=()=>{ g.removeEventListener("pointermove",mv); g.removeEventListener("pointerup",up); g.removeEventListener("pointercancel",up); p.classList.remove("zieht"); if(w0) try{ localStorage.setItem("elio_sw",w0); }catch(_){} if(ELIO._webWin&&!ELIO._webWin.closed) elioWebAndock(); };
      g.addEventListener("pointermove",mv); g.addEventListener("pointerup",up); g.addEventListener("pointercancel",up); }); }
  const ELIO_SKILLS=[[I_VT,"Verteiler aufnehmen","Fotos rein, fertiger Verteiler raus","Ich möchte einen Verteiler aufnehmen. Ich schicke dir gleich Fotos vom Schrank, vom Typenschild und von der Beschriftung."],
    [I_MESS,"Messwerte prüfen","Grenzwerte und Abschaltbedingung","Prüf bitte diesen Messwert: "],[I_PROT,"Prüfprotokoll vorbereiten","aus Verteiler und Messungen","Hilf mir, ein Prüfprotokoll vorzubereiten für "],
    ['<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',"Nachschlagen","Betriebshandbuch und Normen","Was steht in unserem Handbuch oder in den Normen zu "],[I_TXT,"Texte schreiben","Angebot, Mängelbericht, Kundenmail","Schreib mir einen kurzen Text für "],[I_KAL,"Planen","Termine, Material, wer macht was","Hilf mir zu planen: "]];
  function elioStartHTML(){ return `<div class="elio-start" id="elio-start"><div class="elio-slbl">${NAME} kann für dich</div><div class="elio-skills">${ELIO_SKILLS.map((k,i)=>`<button class="elio-sk" data-elio="skill" data-i="${i}"><span class="elio-ski">${sv(k[0])}</span><span><b>${esc0(k[1])}</b><small>${esc0(k[2])}</small></span></button>`).join("")}</div></div>`; }
  function elioSkill(i){ const k=ELIO_SKILLS[+i]; const e=document.getElementById("elio-ein"); if(!k||!e) return; e.value=k[3]; e.dispatchEvent(new Event("input")); e.focus(); try{ e.setSelectionRange(e.value.length,e.value.length); }catch(_){} }
  function elioPanelHTML(){ const verbunden=(typeof kiAn==="function"&&kiAn()); const mod=elioModell();
    const _u=elioMe(); const _psub=esc0(_u.mail||"Angemeldet"); const _pname=esc0(_u.ruf||"Konto");
    const _pav=_u.bild
      ? `<span class="elio-pav mit-bild" style="background-image:url('${esc0(_u.bild)}')"></span>`
      : `<span class="elio-pav"${_u.farbe?` style="background:${esc0(_u.farbe)};color:${esc0(_u.schrift||"#fff")}"`:""}>${esc0(_u.ini)}</span>`;
    const _prolle=_u.rolle?`<span class="elio-prolle">${esc0(_u.rolle)}</span>`:"";
    const _avbtn=_u.bild
      ? `<button class="elio-avbtn mit-bild" style="background-image:url('${esc0(_u.bild)}')" data-elio="einst" aria-label="Profil und Einstellungen"></button>`
      : `<button class="elio-avbtn"${_u.farbe?` style="background:${esc0(_u.farbe)};color:${esc0(_u.schrift||"#fff")}"`:""} data-elio="einst" aria-label="Profil und Einstellungen">${esc0(_u.ini)}</button>`;
    return `<div class="elio-back" id="elio-back"></div>
    <section class="elio-panel" id="elio-panel" role="dialog" aria-label="${NAME}">
      <div class="elio-drop" id="elio-drop" aria-hidden="true"><div class="elio-dropin">${FILE}<span>Dateien hier ablegen</span></div></div>
      <div class="elio-kopf">
        <div class="elio-kleft">
          <button class="elio-kbtn elio-nurdesk" data-elio="sidebar" aria-label="Seitenleiste ein-/ausklappen" title="Seitenleiste">${SIDE}</button>
          <button class="elio-kbtn elio-nurmob" data-elio="sidebar" aria-label="Verlauf" title="Verlauf">${SIDE}</button>
          ${POP?`<button class="elio-kbtn" id="elio-hzur" data-elio="hzur" aria-label="Zurück" title="Zurück" disabled>${sv(I_LINKS)}</button><button class="elio-kbtn" id="elio-hvor" data-elio="hvor" aria-label="Vor" title="Vor" disabled>${sv(I_RECHTS)}</button>
          <button class="elio-titel" id="elio-titel" data-elio="tmenu" title="Chat-Menü"><span id="elio-titelt">Neuer Chat</span>${CHEVDN}</button>`:""}
        </div>
        <span class="elio-neo-wrap neokopf" data-elio="neogross" role="button" title="Elio vergrößern"><img class="elio-ph" src="/bilder/elio/helm-neo-icon.png" alt="" draggable="false"><helm-neo id="elio-neo-kopf" class="elio-neo-kopf" style="--helm-neo-width:50px" aria-hidden="true"></helm-neo></span>
        <div class="elio-kright">
          ${POP?`<button class="elio-kbtn" id="elio-aktbtn" data-elio="akt" aria-label="Aktivität" title="Aktivität">${sv(I_AKT)}<i class="elio-badge" id="elio-aktbadge" hidden></i></button>
          <button class="elio-kbtn" id="elio-seitebtn" data-elio="seite" aria-label="Seitenbereich" title="Seitenbereich">${sv(I_SEITE)}</button>`:""}
          <button class="elio-kbtn" id="elio-kruf" data-elio="call" aria-label="${NAME} anrufen" title="Anrufen">${PHONE}</button>
          <button class="elio-kbtn elio-nurmob" data-elio="zu" aria-label="Elio schließen" title="Schließen">${XICON}</button>
        </div>
      </div>
      <div class="elio-body" id="elio-body"></div>
      <div class="elio-fuss">
        <div class="elio-pill${SR?"":" hat"}" id="elio-pill">
        <div class="elio-anh" id="elio-anh"><div class="elio-thumbs" id="elio-thumbs"></div><div class="elio-files" id="elio-files"></div></div>
        <textarea class="elio-ein" id="elio-ein" rows="1" placeholder="${NAME} fragen" enterkeyhint="send"></textarea>
        <div class="elio-pzeile">
          <button class="elio-plusbtn" data-elio="plus" aria-label="Anhängen" title="Anhängen">${PLUS}</button>
          <button class="elio-modsel" data-elio="modsel" aria-label="Modell wählen" title="Modell wählen"><span class="mname">${esc0(mod.name)}</span>${CHEVDN}</button>
          <span class="elio-sp"></span>
          ${SR?`<button class="elio-micbtn" data-elio="mic" aria-label="Sprechen" title="Diktieren">${MIC}</button>`:""}
          ${POP?`<button class="elio-micbtn elio-callbtn" data-elio="call" aria-label="Sprachmodus" title="Sprachmodus">${sv('<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>')}</button>`:""}
          <button class="elio-send" data-elio="senden" aria-label="Senden">${UP}</button>
        </div>
        ${SR?`<div class="elio-rec"><button class="elio-rx" data-elio="micab" aria-label="Abbrechen">${XMINI}</button>${WELLE}<button class="elio-rstop" data-elio="micstop" aria-label="Aufnahme stoppen">${STOP}</button><button class="elio-rok" data-elio="micok" aria-label="Senden">${UP}</button></div>`:""}
      </div></div>
      ${POP?elioStartHTML():""}
      ${POP?`<aside class="elio-seite" id="elio-seite" aria-label="Seitenbereich"><div class="elio-sgriff" id="elio-sgriff" title="Breite ändern"></div><div class="elio-sreiter"></div><div class="elio-sinhalt"></div></aside>`:""}
      <div class="elio-drawback" id="elio-drawback" data-elio="drawzu"></div>
      <aside class="elio-draw" id="elio-draw" aria-label="Menü">
        <div class="elio-dk">
          <span class="elio-dmarke elio-nurmob">${NAME}</span>
          <label class="elio-such elio-suchfeld elio-nurdesk"><span class="elio-suchic">${SEARCH}</span><input class="elio-suchein" type="text" placeholder="Suchen" aria-label="Chats durchsuchen" autocomplete="off"></label>
          <button class="elio-dx elio-nurmob" data-elio="drawzu" aria-label="Schließen">${XICON}</button>
          <button class="elio-kbtn elio-nurdesk" data-elio="drawzu" aria-label="Menü schließen">${XICON}</button>
        </div>
        <div class="elio-dtop">
          <button class="elio-dneu elio-nurmob" data-elio="neu">${COMPOSE}<span>Neuer Chat</span></button>
          <button class="elio-di elio-nurdesk" data-elio="neu">${COMPOSE}<span class="elio-dt">Neuer Chat</span></button>
        </div>
        <div class="elio-dlist" id="elio-dlist"></div>
        <div class="elio-dfuss elio-nurdesk">
          ${verbunden?"":`<button class="elio-di" data-elio="verbinden2">${PLUG}<span class="elio-dt">KI verbinden</span></button>`}
          <button class="elio-di" data-elio="leeren">${TRASH}<span class="elio-dt">Verlauf löschen</span></button>
          <button class="elio-di" data-elio="zu">${XICON}<span class="elio-dt">Elio schließen</span></button>
          ${POP?`<div class="elio-pfz"><button class="elio-prof" data-elio="konto" title="${_psub}">${_pav}<span class="elio-pinfo"><span class="elio-pz"><b>${_pname}</b>${_prolle}</span><small>${_psub}</small></span>${CHEVDN}</button><button class="elio-gbtn" data-elio="geraet" id="elio-gbtn" title="Dieses Gerät">${sv(I_PC)}<i class="elio-gdot" id="elio-gdot"></i></button></div>`
            :`<div class="elio-prof" title="${_psub}">${_pav}<span class="elio-pinfo"><span class="elio-pz"><b>${_pname}</b>${_prolle}</span><small>${_psub}</small></span></div>`}
        </div>
        <div class="elio-dfussm elio-nurmob">
          <div class="elio-dbar">
            ${_avbtn}
            <label class="elio-such elio-suchfeld"><span class="elio-suchic">${SEARCH}</span><input class="elio-suchein" type="text" placeholder="Suchen" aria-label="Chats durchsuchen" autocomplete="off" enterkeyhint="search"></label>
            <button class="elio-dbbtn" data-elio="einst" aria-label="Einstellungen" title="Einstellungen">${GEAR}</button>
          </div>
        </div>
      </aside>
      <div class="elio-cmback" id="elio-cmback" data-elio="cmzu"></div>
      ${POP?`<div class="elio-dmback" id="elio-dmback" data-elio="dmzu"></div><div class="elio-dmenu" id="elio-dmenu" role="menu"></div>`:""}
      <div class="elio-cmenu" id="elio-cmenu" role="menu"></div>
      <div class="elio-popback" id="elio-popback" data-elio="popzu"></div>
      <div class="elio-pop elio-pop-plus" id="elio-plus" role="menu">
        <button class="elio-pi" data-elio="foto" data-cap="1">${CAM}<span>Kamera</span></button>
        <button class="elio-pi" data-elio="foto">${PHOTO}<span>Fotos</span></button>
        <button class="elio-pi" data-elio="datei">${FILE}<span>Dateien</span></button>
        <button class="elio-pi" data-elio="plug2">${PLUG}<span>Plugins</span></button>
      </div>
      <div class="elio-pop elio-pop-mod" id="elio-mod" role="menu">
        ${MODELLE.map(mo=>`<button class="elio-pi ${mo.id===ELIO.modell?"akt":""}" data-elio="modpick" data-id="${mo.id}"><span class="elio-mi"><b>${esc0(mo.name)}</b><small>${esc0(mo.sub)}</small></span></button>`).join("")}
        <button class="elio-pi elio-modkey" data-elio="claudekey"><span class="elio-mi"><b>Claude-Key …</b><small>für „Claude (Test)" – nur in diesem Browser</small></span></button>
      </div>
      <div class="elio-pop elio-pop-plug" id="elio-plug" role="menu">
        <div class="elio-plugh">Plugins <span>bald</span></div>
        <button class="elio-pi" data-elio="plugsoon">${BOOK}<span>Betriebshandbuch</span></button>
        <button class="elio-pi" data-elio="plugsoon">${SEARCH}<span>Material finden</span></button>
        <button class="elio-pi" data-elio="plugsoon">${CHATI}<span>Kundenakte</span></button>
      </div>
      ${ELIO.leser?elioLeserHTML(ELIO.leser):""}
      ${ELIO.einst?elioEinstHTML():""}
    </section>`; }

  function elioMount(){ elioStil(); let root=document.getElementById("elio-root");
    if(!root){ root=document.createElement("div"); root.id="elio-root"; document.body.appendChild(root); }
    root.innerHTML=(POP?"":`<button class="elio-fab" data-elio="auf" aria-label="${NAME} öffnen" title="${NAME} fragen">${MARK}<span class="elio-fabt">${NAME}</span></button>`)+(ELIO.offen?elioPanelHTML():"");
    if(ELIO.offen){ elioBody(); elioThumbs(); elioFiles(); elioVP(); elioNeoLaden(); elioNeoDo("elio-neo-kopf",n=>{ try{ n.closest(".elio-neo-wrap").classList.add("bereit"); }catch(e){} }); requestAnimationFrame(()=>{ const b=document.getElementById("elio-back"),p=document.getElementById("elio-panel"); if(b)b.classList.add("auf"); if(p)p.classList.add("auf"); elioVP(); elioRunter(); });
      const ein=document.getElementById("elio-ein"), pill=document.getElementById("elio-pill");
      if(ein){ ein.addEventListener("input",()=>{ ein.style.height="auto"; ein.style.height=Math.min(120,ein.scrollHeight)+"px"; elioHat(); if(POP){ clearTimeout(ELIO._entT); ELIO._entT=setTimeout(elioUiSichern,400); } });
        ein.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); const t=ein.value; ein.value=""; ein.style.height="auto"; elioSenden(t); } }); }
    }
    if(ELIO.offen && window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches) elioBlickAn(); else elioBlickAus();
    if(ELIO.offen) elioDnD();
    if(ELIO.offen && POP){ elioGeraetStatus(); if(!ELIO._uiGeladen) elioUiLaden(); try{ ELIO.grpZu=ELIO.grpZu||JSON.parse(localStorage.getItem("elio_grp")||"{}"); }catch(_){ ELIO.grpZu={}; } elioSeiteFill(); elioKopfFill(); if(ELIO.histI==null) elioHistPush(ELIO.chatId?String(ELIO.chatId):null); }
    if(ELIO.offen && POP && !ELIO._sideInit){ ELIO._sideInit=1; let s=true; try{ s=localStorage.getItem("elio_side")!=="0"; }catch(e){} if(s) elioDraw(true); }
    /* Sichtbarkeit und Fab-Platz direkt setzen – sonst blitzt nach dem Schließen kurz der Fab über dem „+" auf */
    if(!POP){ root.style.display=(ELIO.offen||elioErlaubt())?"":"none"; elioFabPlatz(); }
  }
  /* Desktop: Elios Blick folgt dem Mauszeiger (nutzt look() des Maskottchens am Chatkopf) */
  let _blickRAF=0,_blickEv=null,_blickOn=false,_blickAktiv=false;
  const BLICK_R=170;   /* nur in kleinem Radius um Elio reagieren */
  function elioBlickZiel(){ const el=document.getElementById("elio-neo-kopf"); if(!el||typeof el.look!=="function") return null; const w=el.closest(".elio-neo-wrap"); if(w&&!w.classList.contains("bereit")) return null; return el; }
  function elioBlickMove(e){ _blickEv=e; if(_blickRAF) return; _blickRAF=requestAnimationFrame(()=>{ _blickRAF=0; const el=elioBlickZiel(),ev=_blickEv; if(!el||!ev) return; const r=el.getBoundingClientRect(); if(!r.width) return; const dx=ev.clientX-(r.left+r.width/2), dy=ev.clientY-(r.top+r.height/2); const d2=dx*dx+dy*dy;
    if(d2>BLICK_R*BLICK_R){ if(_blickAktiv){ _blickAktiv=false; try{ el.play("idle"); }catch(e){} } return; }   /* ausserhalb des Radius: zurueck in idle */
    if(d2<140) return;   /* Totzone direkt am Kopf */
    /* Konvention des Sprites: 0 oben, im Uhrzeigersinn */ const ang=Math.atan2(dx,-dy)*180/Math.PI; try{ el.look(ang); _blickAktiv=true; }catch(e){} }); }
  function elioBlickWeg(){ _blickAktiv=false; const el=elioBlickZiel(); if(el){ try{ el.play("idle"); }catch(e){} } }
  function elioBlickAn(){ if(_blickOn) return; _blickOn=true; document.addEventListener("pointermove",elioBlickMove,{passive:true}); document.addEventListener("mouseleave",elioBlickWeg); window.addEventListener("blur",elioBlickWeg); }
  function elioBlickAus(){ if(!_blickOn) return; _blickOn=false; document.removeEventListener("pointermove",elioBlickMove); document.removeEventListener("mouseleave",elioBlickWeg); window.removeEventListener("blur",elioBlickWeg); if(_blickRAF){cancelAnimationFrame(_blickRAF);_blickRAF=0;} }
  /* Seite hinter dem Panel sperren (nur in-app; Popout hat eh overflow:hidden) */
  let _elioScrollY=0;
  function elioLock(on){ if(POP) return; const h=document.documentElement, b=document.body;
    if(on){ _elioScrollY=window.scrollY||window.pageYOffset||0; h.classList.add("elio-locked"); b.style.top=(-_elioScrollY)+"px"; }
    else if(h.classList.contains("elio-locked")){ h.classList.remove("elio-locked"); b.style.top=""; try{ window.scrollTo(0,_elioScrollY); }catch(e){} } }
  /* mobil (Handy + iPad) wird Elio als eigenständige Seite geöffnet, nicht als schwebendes Popup;
     Desktop (>=1024) öffnet ein eigenes Fenster (elioFenster). */
  const elioMobil=()=>!POP && !(window.matchMedia&&window.matchMedia("(min-width:1024px)").matches);
  /* Viewport auf resizes-content umstellen, solange die Seite offen ist – damit sitzt die Eingabe
     beim Tippen immer über der Tastatur (der Layout-Viewport schrumpft mit). Danach zurücksetzen. */
  let _elioVPorig=null;
  function elioVPMeta(on){ const m=document.querySelector('meta[name="viewport"]'); if(!m) return;
    if(on){ const c=m.getAttribute("content")||""; if(_elioVPorig==null) _elioVPorig=c;
      if(!/interactive-widget/.test(c)) m.setAttribute("content",(c?c+",":"")+"interactive-widget=resizes-content"); }
    else if(_elioVPorig!=null){ m.setAttribute("content",_elioVPorig); _elioVPorig=null; } }
  function elioSeiteAn(on){ const h=document.documentElement;
    if(on){ h.classList.add("elio-seite"); elioVPMeta(true); }
    else { h.classList.remove("elio-seite"); elioVPMeta(false); } }
  function elioAuf(){ if(ELIO.offen) return; ELIO.offen=true; ELIO.enthuellt=false;
    if(elioMobil()) elioSeiteAn(true); else elioLock(true);
    elioMount(); setTimeout(()=>{const e=document.getElementById("elio-ein"); if(e&&window.matchMedia("(min-width:1024px)").matches)e.focus();},260); }
  /* Desktop: Elio als eigenes Pop-out-Fenster oeffnen (Handy/iPad bleiben in-app) */
  let _elioWin=null;
  function elioFenster(){ try{
    /* Ist das Pop-out schon offen: nur nach vorn holen, NICHT neu laden (Chat bliebe sonst weg) */
    if(_elioWin && !_elioWin.closed){ try{ _elioWin.focus(); }catch(e){} return _elioWin; }
    /* Kurze Adresse /elio/ (Max 10.12.2026); Fenster so breit, dass Seitenleiste (260) und Chat (~820) ganz drauf passen */
    const url=new URL("/elio/",location.origin).href;
    const sw=(window.screen&&screen.availWidth)||1280, sh=(window.screen&&screen.availHeight)||900;
    const w=Math.min(sw-40,1100), h=Math.min(sh-40,Math.max(760,Math.round(sh*0.9)));
    const l=Math.max(0,Math.round(((window.screen&&screen.availLeft)||0)+(sw-w)/2)), tp=Math.max(0,Math.round(((window.screen&&screen.availTop)||0)+(sh-h)/2));
    _elioWin=window.open(url,"elio-fenster","popup=yes,width="+w+",height="+h+",left="+l+",top="+tp);
    if(_elioWin){ try{ _elioWin.focus(); }catch(e){} } return _elioWin; }catch(e){ return null; } }
  function elioZu(){ if(POP){ try{ window.close(); }catch(e){} return; } if(!ELIO.offen) return; elioSichern(); const b=document.getElementById("elio-back"),p=document.getElementById("elio-panel");
    if(ELIO.call){ try{ clearTimeout(ELIO.call.conT); clearInterval(ELIO.call.timer); clearInterval(ELIO.call.sprT); }catch(e){} ELIO.call=null; }
    ELIO._listening=false; if(ELIO._rec){ try{ELIO._rec.stop();}catch(e){} } elioBandStop(); ELIO.leser=null; ELIO.einst=false; ELIO._cmenu=null; ELIO.draw=false; ELIO.menu=null;
    if(document.documentElement.classList.contains("elio-seite")){ ELIO.offen=false; elioSeiteAn(false); elioMount(); return; }
    if(p)p.classList.remove("auf"); if(b)b.classList.remove("auf"); ELIO.offen=false; elioLock(false); setTimeout(elioMount,230); }
  function elioNeu(){ elioSichern(); ELIO.verlauf=[]; ELIO.chatId=null; ELIO.bilder=[]; ELIO.dateien=[]; ELIO.denkt=false; ELIO.streamt=false; elioDenk(false);
    if(!POP) elioDraw(false); elioPop(null); elioThumbs(); elioFiles();
    const ein=document.getElementById("elio-ein"); if(ein){ ein.value=""; ein.style.height="auto"; }
    const pill=document.getElementById("elio-pill"); if(pill)pill.classList.toggle("hat",!SR);
    elioBody(); if(ein)ein.focus(); elioHistPush(null); elioKopfFill(); elioUiSichern(); }

  /* ---- Suche in der Seitenleiste (filtert die Chat-Liste live) ---- */
  document.addEventListener("input",e=>{ const t=e.target; if(t&&t.classList&&t.classList.contains("elio-suchein")){ ELIO._such=t.value||""; elioDrawFill(); } });
  /* ---- Klicks (nur innerhalb #elio-root) ---- */
  document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-elio]"); if(!t) return; const a=t.dataset.elio;
    if(a==="auf"){ if(!POP && window.matchMedia && window.matchMedia("(min-width:1024px)").matches){ if(!elioFenster()) elioAuf(); } else { elioAuf(); } return; }
    if(a==="zu"){ elioZu(); return; }
    if(a==="neogross"){ const w=t.closest(".elio-neo-wrap"); if(w){ const gr=w.classList.toggle("gross"); elioNeoDo("elio-neo-kopf",n=>{ try{ n.play(gr?"waving":"idle"); }catch(e){} }); } return; }
    if(a==="neu"){ elioNeu(); return; }
    if(a==="draw"){ elioDraw(true); return; }
    if(a==="sidebar"){ elioDraw(!ELIO.draw); return; }
    if(a==="hzur"){ elioHistGo(-1); return; }
    if(a==="hvor"){ elioHistGo(1); return; }
    if(a==="tmenu"){ elioDMenu("titel",t); return; }
    if(a==="akt"){ elioDMenu("akt",t); return; }
    if(a==="geraet"){ elioDMenu("geraet",t); return; }
    if(a==="dmzu"){ elioDMenuZu(); return; }
    if(a==="dmok"){ elioDMenuOk(); return; }
    if(a==="tumben"){ const c=elioChatAkt(); if(c) elioDMenuEingabe("Chat umbenennen",c.titel,"Name des Chats",elioUmbenennen); return; }
    if(a==="tpin"){ const c=elioChatAkt(); elioDMenuZu(); if(c) elioChatPin(c.id); return; }
    if(a==="tdel"){ const c=elioChatAkt(); elioDMenuZu(); if(c){ elioChatDel(c.id); ELIO.verlauf=[]; ELIO.chatId=null; elioNeu(); } return; }
    if(a==="tbald"){ elioDMenuZu(); if(typeof toast==="function") toast(t.dataset.t+" kommt mit der Anbindung an die Firmen-Daten."); return; }
    if(a==="gname"){ elioDMenuEingabe("Name für dieses Gerät",(()=>{ try{ return localStorage.getItem("elio_geraet")||""; }catch(e){ return ""; } })(),elioGeraetAuto().os,v=>{ try{ if(v) localStorage.setItem("elio_geraet",v.slice(0,40)); else localStorage.removeItem("elio_geraet"); }catch(e){} if(typeof toast==="function") toast("Gerät heißt jetzt „"+elioGeraet()+"“"); }); return; }
    if(a==="seite"){ if(ELIO.seite) { ELIO.seite=false; ELIO.seiteVoll=false; elioSeiteFill(); } else elioSeiteAuf(null); return; }
    if(a==="webneu"){ elioDMenuZu(); elioSeiteAuf({typ:"web",titel:"Neue Seite",url:""}); return; }
    if(a==="splus"){ elioDMenu("splus",t); return; }
    if(a==="konto"){ elioDMenu("konto",t); return; }
    if(a==="seitevoll"){ ELIO.seiteVoll=!ELIO.seiteVoll; elioSeiteFill(); return; }
    if(a==="webfenster"){ const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(r&&r.url){ r.hier=false; if(ELIO._webWin&&!ELIO._webWin.closed&&!t.closest(".elio-rhin")){ try{ ELIO._webWin.focus(); }catch(_){} } else elioWebFenster(r.url); elioSeiteFill(); } return; }
    if(a==="webandock"){ if(!elioWebAndock()){ const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(r&&r.url) elioWebFenster(r.url); } return; }
    if(a==="webhier"){ const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(r){ r.hier=true; elioSeiteFill(); } return; }
    if(a==="webext"){ const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); const u=document.getElementById("elio-url"); const url=elioUrl((u&&u.value)||(r&&r.url)||""); if(url) try{ window.open(url,"_blank","noopener"); }catch(_){} return; }
    if(a==="reiter"){ if(e.target.closest&&e.target.closest(".elio-rex")) return; ELIO.reiterAkt=t.dataset.id; const r=(ELIO.reiter||[]).find(x=>x.id===t.dataset.id); if(r&&r.typ==="web"&&r.url&&!r.hier&&ELIO._webWin&&!ELIO._webWin.closed){ try{ ELIO._webWin.location.href=r.url; }catch(_){ elioWebFenster(r.url); } elioWebAndock(); } elioSeiteFill(); return; }
    if(a==="reiterzu"){ if(e.stopPropagation) e.stopPropagation(); elioReiterZu(t.dataset.id); return; }
    if(a==="dgross"){ const r=(ELIO.reiter||[]).find(x=>x.id===t.dataset.id); if(r&&r.d) elioOeffneDatei(r.d); return; }
    if(a==="msgbild"){ elioDMenuZu(); const m=ELIO.verlauf[+t.dataset.mi], u=m&&m.bilder&&m.bilder[+t.dataset.bi]; if(!u) return; if(POP) elioSeiteAuf({typ:"bild",titel:"Foto "+(+t.dataset.bi+1),url:u,key:"b"+t.dataset.mi+"-"+t.dataset.bi}); return; }
    if(a==="grp"){ ELIO.grpZu=ELIO.grpZu||{}; ELIO.grpZu[t.dataset.k]=!ELIO.grpZu[t.dataset.k]; try{ localStorage.setItem("elio_grp",JSON.stringify(ELIO.grpZu)); }catch(_){} elioDrawFill(); return; }
    if(a==="skill"){ elioSkill(t.dataset.i); return; }
    if(a==="claudekey"){ elioPop(null); elioKeyDialog(); return; }
    if(a==="keyab"){ elioKeyWeg(); return; }
    if(a==="keyok"){ elioKeySave(); return; }
    if(a==="drawzu"){ elioDraw(false); return; }
    if(a==="einst"){ elioDMenuZu(); elioEinstAuf(); return; }
    if(a==="einstzu"){ elioEinstZu(); return; }
    if(a==="devum"){ const on=elioDevUm(); const tg=document.getElementById("elio-devtog"); if(tg) tg.classList.toggle("an",on); if(typeof toast==="function") toast("Entwicklermodus "+(on?"an":"aus")); return; }
    if(a==="sprechtest"){ if(typeof toast==="function") toast("Sprachausgabe-Test läuft …"); elioSprich("Hallo Max, hier spricht Elio. Wenn du mich hörst, funktioniert die Sprachausgabe."); return; }
    if(a==="suche"){ if(typeof toast==="function") toast("Suche kommt bald …"); return; }
    if(a==="plus"){ elioPop(ELIO.menu==="plus"?null:"plus"); return; }
    if(a==="modsel"){ elioPop(ELIO.menu==="mod"?null:"mod"); return; }
    if(a==="modpick"){ elioModWahl(t.dataset.id); return; }
    if(a==="plug2"){ elioPop(ELIO.menu==="plug"?null:"plug"); return; }
    if(a==="plugsoon"){ elioPlugBald(); return; }
    if(a==="popzu"){ elioPop(null); return; }
    if(a==="leeren"){ elioDMenuZu(); elioLeeren(); return; }
    if(a==="chat"){ elioChatOeffnen(t.dataset.id); return; }
    if(a==="chatmenu"){ if(e.stopPropagation) e.stopPropagation(); elioCMenuAuf(t.dataset.id,t); return; }
    if(a==="chatpin"){ if(ELIO._cmenu) elioChatPin(ELIO._cmenu); elioCMenuZu(); return; }
    if(a==="chatdel"){ if(ELIO._cmenu) elioChatDel(ELIO._cmenu); elioCMenuZu(); return; }
    if(a==="cmzu"){ elioCMenuZu(); return; }
    if(a==="foto"){ elioFoto(t.dataset.cap); return; }
    if(a==="datei"){ elioDatei(); return; }
    if(a==="bildvoll"){ elioBildVoll(t.dataset.i); return; }
    if(a==="dateivoll"){ elioDateiVoll(t.dataset.i); return; }
    if(a==="msgdatei"){ elioDMenuZu(); if(POP){ const m=ELIO.verlauf[+t.dataset.mi], d=m&&m.dateien&&m.dateien[+t.dataset.fi]; if(d){ elioSeiteAuf({typ:"datei",titel:d.name,d,key:"d"+t.dataset.mi+"-"+t.dataset.fi}); return; } } elioMsgDatei(t.dataset.mi,t.dataset.fi); return; }
    if(a==="dvollzu"){ elioDVollZu(); return; }
    if(a==="dopen"){ try{ window.open(t.dataset.url,"_blank","noopener"); }catch(e){} return; }
    if(a==="thumbweg"){ const i=+t.dataset.i; if(i>=0){ ELIO.bilder.splice(i,1); elioThumbs(); } return; }
    if(a==="dateiweg"){ const i=+t.dataset.i; if(i>=0){ ELIO.dateien.splice(i,1); elioFiles(); } return; }
    if(a==="senden"){ const ein=document.getElementById("elio-ein"); if(ein){ const v=ein.value; ein.value=""; ein.style.height="auto"; elioSenden(v); } return; }
    if(a==="mic"){ elioMic(); return; }
    if(a==="micab"){ elioMicStop(true,false); return; }
    if(a==="micstop"){ elioMicStop(false,false); return; }
    if(a==="micok"){ elioMicStop(false,true); return; }
    if(a==="call"){ elioCallStart(); return; }
    if(a==="callmin"){ elioCallMin(true); return; }
    if(a==="callrestore"){ elioCallMin(false); return; }
    if(a==="callmute"){ elioCallMute(); return; }
    if(a==="callspk"){ elioCallSpk(); return; }
    if(a==="callkeys"){ elioCallKeys(); return; }
    if(a==="keyk"){ elioKey(t.dataset.k); return; }
    if(a==="keyback"){ elioKeyBack(); return; }
    if(a==="callend"){ elioCallEnd(); return; }
    if(a==="vtauf"){ elioZu(); if(typeof vtOeffnen==="function") vtOeffnen(t.dataset.g,t.dataset.id); else if(typeof go==="function") go({v:"vt",g:t.dataset.g,id:t.dataset.id}); return; }
    if(a==="quelle"){ if(t.dataset.buch==="normen"){ elioZu(); if(typeof go==="function") go({v:"nr",id:t.dataset.id}); } else elioLeser(t.dataset.id); return; }
    if(a==="leserzu"){ elioLeserZu(); return; }
    if(a==="verbinden"||a==="verbinden2"){ elioDMenuZu(); elioPop(null); if(typeof kiVerbinden==="function") kiVerbinden(); return; }
  });
  /* Klick auf den Anruf-Balken (minimiert) selbst öffnet wieder gross */
  document.addEventListener("keydown",e=>{ if(POP&&ELIO.offen&&(e.ctrlKey||e.metaKey)&&e.shiftKey&&(e.key==="B"||e.key==="b")){ e.preventDefault(); elioSeiteAuf({typ:"web",titel:"Neue Seite",url:""}); } },true);
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&ELIO.dm){ elioDMenuZu(); return; } if(e.key==="Escape"){ const dv=document.getElementById("elio-dvoll"),lb=document.getElementById("elio-lightbox");
    if(ELIO.call){ if(!ELIO.call.min) elioCallMin(true); else elioCallEnd(); } else if(ELIO._rec){ elioMicStop(true,false); } else if(dv){ elioDVollZu(); } else if(lb){ try{ lb.remove(); }catch(_){} } else if(ELIO._cmenu){ elioCMenuZu(); } else if(ELIO.einst){ elioEinstZu(); } else if(ELIO.menu){ elioPop(null); } else if(ELIO.draw){ elioDraw(false); } else if(ELIO.leser){ elioLeserZu(); } else if(ELIO.offen){ elioZu(); } } });
  document.addEventListener("click",e=>{ if(ELIO.offen&&e.target&&e.target.id==="elio-back") elioZu(); });
  /* Verlauf-Schublade per Wischgeste vom linken Rand oeffnen (statt Menue-Knopf) */
  let _elioTx=0,_elioTy=0,_elioSw=false;
  document.addEventListener("touchstart",e=>{ if(!ELIO.offen||ELIO.call||ELIO.leser||ELIO.menu||ELIO.draw){ _elioSw=false; return; }
    const t=e.touches&&e.touches[0]; if(!t) return; _elioTx=t.clientX; _elioTy=t.clientY; _elioSw=(_elioTx<=30); },{passive:true});
  document.addEventListener("touchmove",e=>{ if(!_elioSw) return; const t=e.touches&&e.touches[0]; if(!t) return;
    if((t.clientX-_elioTx)>55 && Math.abs(t.clientY-_elioTy)<45){ _elioSw=false; elioDraw(true); } },{passive:true});
  document.addEventListener("touchend",()=>{ _elioSw=false; },{passive:true});
  if(window.visualViewport){ window.visualViewport.addEventListener("resize",()=>{ if(ELIO.offen) elioVP(); }); window.visualViewport.addEventListener("scroll",()=>{ if(ELIO.offen) elioVP(); }); }

  /* ---- Sichtbarkeit: dauerhaft nur auf der Übersicht-Startseite; sonst nur eingeblendet per langem Druck aufs „+" ---- */
  const elioSysFab=()=>document.querySelector("#fab, .fab");
  function elioDauernd(){ if(POP) return true; try{
    if(!/\/uebersicht(\/|$)/.test(location.pathname)) return false;   /* dauerhaft nur in der Übersicht-App */
    if(!window.__elioStart) return false;                            /* und nur auf der Start-Ansicht (von der App gesetzt) */
    if(typeof ME==="undefined"||!ME) return false; if("signedIn" in ME) return !!ME.signedIn; return !!document.getElementById("app"); }catch(e){ return false; } }
  function elioErlaubt(){ return !!ELIO.offen || elioDauernd() || !!ELIO.enthuellt; }
  /* Eingeblendeter Elio sitzt genau über dem „+" (dynamisch gemessen); dauerhafter Elio nutzt die CSS-Position */
  function elioFabPlatz(){ const el=document.querySelector("#elio-root .elio-fab"); if(!el) return;
    if(ELIO.enthuellt&&!elioDauernd()){ const f=elioSysFab(); if(f){ const r=f.getBoundingClientRect(), breit=r.width>72;
      el.classList.add("enthuellt"); el.classList.toggle("breit",breit);
      el.style.bottom=Math.round(innerHeight-r.top+10)+"px"; el.style.right=Math.max(8,Math.round(innerWidth-r.right))+"px";
      if(breit){ el.style.left=Math.round(r.left)+"px"; el.style.width="auto"; el.style.height=Math.round(r.height)+"px"; }
      else { el.style.left=""; el.style.width=""; el.style.height=""; } return; } }
    el.style.right="";el.style.bottom="";el.style.left="";el.style.width="";el.style.height=""; el.classList.remove("enthuellt","breit"); }
  function elioSync(){ if(POP){ if(!ELIO.offen) ELIO.offen=true; if(!document.getElementById("elio-root")) elioMount(); return; }
    if(ELIO.enthuellt&&!elioDauernd()){ const f=elioSysFab(); if(!f||f.hidden||getComputedStyle(f).display==="none") ELIO.enthuellt=false; }
    const root=document.getElementById("elio-root"); const an=elioErlaubt();
    if(an&&!root){ elioMount(); } else if(root){ root.style.display=an?"":"none"; }
    elioFabPlatz(); if(window.elioSnackPlatz) requestAnimationFrame(window.elioSnackPlatz); }
  window.elioSync=elioSync;
  /* Snackbar (z. B. „Update verfügbar“) darf den Elio-Knopf und das System-„+“ nicht verdecken (Max 10.12.2026): liegt sie über dem Knopf, rückt sie darüber –
     wie beim System-„+“ (has-fab). Gilt für Handy, iPad und PC; ohne sichtbaren Knopf greift wieder die normale Position. */
  function elioSnackPlatz(){ const t=document.getElementById("toast"); if(!t) return; t.style.removeProperty("bottom"); if(t.hidden) return;
    const a=t.getBoundingClientRect(); let oben=Infinity;
    document.querySelectorAll("#elio-root .elio-fab, #fab, .fab").forEach(f=>{ if(!f.getClientRects().length||getComputedStyle(f).visibility==="hidden") return; const b=f.getBoundingClientRect();
      if(a.left<b.right&&a.right>b.left&&a.bottom>b.top-8) oben=Math.min(oben,b.top); });
    if(oben<Infinity) t.style.setProperty("bottom",Math.round(innerHeight-oben+12)+"px","important"); }
  window.elioSnackPlatz=elioSnackPlatz;
  (function(){ const los=()=>{ const t=document.getElementById("toast"); if(!t) return;
      new MutationObserver(()=>requestAnimationFrame(elioSnackPlatz)).observe(t,{attributes:true,attributeFilter:["hidden","class"],childList:true}); elioSnackPlatz(); };
    if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",los); else los();
    addEventListener("resize",()=>requestAnimationFrame(elioSnackPlatz)); })();
  /* Langes Drücken aufs System-„+" blendet Elio darüber ein (alle vier Apps); daneben tippen blendet wieder aus */
  let elioLangT=null, elioLangX=0, elioLangY=0, elioWarLang=false;
  document.addEventListener("pointerdown",function(e){ if(POP) return; const f=e.target.closest&&e.target.closest("#fab, .fab"); if(f){ elioWarLang=false; elioLangX=e.clientX; elioLangY=e.clientY; clearTimeout(elioLangT);
      elioLangT=setTimeout(function(){ elioWarLang=true; ELIO.enthuellt=true; try{ if(navigator.vibrate) navigator.vibrate(8); }catch(_){} elioSync(); },500); return; }
    if(ELIO.enthuellt&&!elioDauernd()&&!(e.target.closest&&(e.target.closest("#elio-root")||e.target.closest("#fab, .fab")))){ ELIO.enthuellt=false; elioSync(); } },true);
  document.addEventListener("pointermove",function(e){ if(elioLangT&&Math.hypot(e.clientX-elioLangX,e.clientY-elioLangY)>8) clearTimeout(elioLangT); },true);
  const elioLangAus=function(){ clearTimeout(elioLangT); }; document.addEventListener("pointerup",elioLangAus,true); document.addEventListener("pointercancel",elioLangAus,true);
  document.addEventListener("click",function(e){ if(elioWarLang&&e.target.closest&&e.target.closest("#fab, .fab")){ e.preventDefault(); e.stopImmediatePropagation(); elioWarLang=false; } },true);
  /* kein Android-Kontext-/Auswahlmenü auf dem „+" */
  document.addEventListener("contextmenu",function(e){ if(e.target.closest&&e.target.closest("#fab, .fab")) e.preventDefault(); },true);
  document.addEventListener("selectstart",function(e){ if(e.target.closest&&e.target.closest("#fab, .fab")) e.preventDefault(); },true);
  addEventListener("scroll",function(){ if(ELIO.enthuellt&&!elioDauernd()) elioFabPlatz(); },{passive:true});
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>{ elioSync(); });
  else elioSync();
  setInterval(elioSync,1500);
})();
