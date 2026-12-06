/* ===== Elio – KI-Assistent für alle Irrgang-Apps (Max 06.12.2026) =====
   Eigene schwebende Oberfläche, unabhängig vom render() der App – lebt in #elio-root am <body>,
   übersteht also jeden App-Redraw. Nutzt die vorhandene KI-Anbindung (kiFrage aus ki.js, Login über das
   Firmen-Microsoft-Konto, kein Schlüssel im Code) und das Betriebshandbuch als Wissen.
   Oberfläche im ChatGPT-Stil (Antwort = Fließtext ohne Blase, eigene Frage als Pill), in Irrgang-Rot.
   Name „Elio“: EL(ektro) I(rrgang) + griech. Helios = Sonne/Licht. */
(function(){
  if(window.__elioInit) return; window.__elioInit=true;
  const NAME="Elio";
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const ELIO={offen:false,denkt:false,streamt:false,verlauf:[],leser:null,_rec:null,_listening:false,hoert:false,draw:false,menu:null,bilder:[],chatId:null,chats:[]};
  try{ ELIO.chats=JSON.parse(localStorage.getItem("elio_chats")||"[]")||[]; }catch(e){ ELIO.chats=[]; }
  /* Klassischer AI-Funke (4-Zacken-Stern) */
  const MARK='<svg class="elio-spark" viewBox="0 0 48 48" fill="currentColor"><path class="sp" d="M24 2.5C25.2 16 32 22.8 45.5 24 32 25.2 25.2 32 24 45.5 22.8 32 16 25.2 2.5 24 16 22.8 22.8 16 24 2.5Z"/></svg>';
  const ASK='<svg viewBox="0 0 48 48" fill="currentColor"><path d="M24 7C25 16 31 22 40 23 31 24 25 30 24 39 23 30 17 24 8 23 17 22 23 16 24 7Z"/></svg>';
  const CHEV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>';
  const COMPOSE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>';
  const UP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  const MIC='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 12h-2z"/></svg>';
  const BOOK=typeof icon==="function"?icon("book"):'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h12a1 1 0 0 1 1 1v17a1 1 0 0 1-1.45.9L13 18.6l-4.55 2.3A1 1 0 0 1 7 20V4H6a1 1 0 0 1 0-2z"/></svg>';
  const XICON=typeof icon==="function"?icon("close"):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const XMINI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const HAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg>';
  const DOTS='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>';
  const PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  const SEARCH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.2-3.2"/></svg>';
  const TRASH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"/></svg>';
  const CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9a2 2 0 0 1 2-2h2l1.4-2h7.2L19 7h0a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.4"/></svg>';
  const PHOTO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.7"/><path d="M4 17l5-5 4 4 3-3 4 4"/></svg>';
  const PLUG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7V3M15 7V3M7 7h10v4a5 5 0 0 1-10 0zM12 16v5"/></svg>';
  const CHATI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8 8 0 0 1-11.5 7.2L4 20l1.3-5.5A8 8 0 1 1 21 11.5z"/></svg>';
  const WAVE='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="10" width="2.2" height="4" rx="1.1"/><rect x="7.4" y="7" width="2.2" height="10" rx="1.1"/><rect x="11.9" y="4.5" width="2.2" height="15" rx="1.1"/><rect x="16.4" y="7" width="2.2" height="10" rx="1.1"/><rect x="20.8" y="10" width="2.2" height="4" rx="1.1"/></svg>';
  const WELLE='<div class="elio-wave">'+Array.from({length:24},(_,i)=>`<i style="animation-delay:${((i%10)*0.08).toFixed(2)}s"></i>`).join("")+'</div>';
  const STOP='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="6.5" width="11" height="11" rx="2.6"/></svg>';
  const esc0 = s => (typeof esc==="function"?esc(s):String(s==null?"":s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])));

  /* ---- Stil (einmalig) ---- */
  function elioStil(){ if(document.getElementById("elio-style")) return; const s=document.createElement("style"); s.id="elio-style";
    s.textContent=`
    #elio-root{position:fixed;z-index:9998;font-family:var(--font,inherit);--erot:#E20019;--efl:#FBE8E8}
    .elio-fab{position:fixed;right:18px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9998;width:54px;height:54px;border:0;border-radius:50%;background:var(--erot);color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.28),0 2px 6px rgba(0,0,0,.18);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .16s ease,box-shadow .16s ease}
    .elio-fab svg{width:26px;height:26px}
    .elio-fab:active{transform:scale(.95)}
    @media (hover:hover) and (pointer:fine){.elio-fab:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(0,0,0,.3)}}
    @media (min-width:1024px){ .elio-fab{right:24px;bottom:24px;width:auto;height:48px;border-radius:24px;padding:0 18px 0 14px;gap:8px;font:700 14.5px var(--font)} .elio-fab .elio-fabt{display:inline} }
    .elio-fabt{display:none}
    .elio-back{position:fixed;inset:0;z-index:9999;background:rgba(10,12,16,.38);opacity:0;transition:opacity .2s}
    .elio-back.auf{opacity:1}
    .elio-panel{position:fixed;z-index:10000;background:var(--surface,#fff);color:var(--on-surface,#1b1e24);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -8px 40px rgba(0,0,0,.28);transition:transform .24s cubic-bezier(.2,.8,.2,1)}
    .elio-panel{left:0;right:0;top:0;bottom:auto;height:100dvh;border-radius:0;transform:translateY(100%)}
    .elio-panel.auf{transform:translateY(0)}
    @media (min-width:1024px){ .elio-panel{left:auto;right:18px;bottom:18px;top:18px;width:440px;height:auto;border-radius:20px;transform:translateX(130%);overflow:hidden} .elio-panel.auf{transform:translateX(0)} }
    /* Kopf – schlicht */
    .elio-kopf{position:relative;display:flex;align-items:center;justify-content:space-between;gap:6px;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 10px}
    .elio-kopf .elio-kbtn{width:48px;height:48px;background:rgba(127,127,127,.16);box-shadow:0 2px 9px rgba(0,0,0,.14);border:.5px solid rgba(127,127,127,.14)}
    .elio-kopf .elio-kbtn svg{width:25px;height:25px}
    .elio-kopf .elio-kbtn:active{background:rgba(127,127,127,.3)}
    .elio-kbtn{width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:var(--on-surface,#1b1e24);cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-kbtn:active{background:rgba(128,128,128,.14)}
    .elio-kbtn svg{width:23px;height:23px}
    .elio-ktt{position:absolute;left:0;right:0;justify-content:center;pointer-events:none;white-space:nowrap;display:flex;align-items:center;gap:7px;font-size:17px;font-weight:700}
    .elio-ktt .elio-kf{width:19px;height:19px;color:var(--erot);display:flex}
    .elio-ktt .elio-off{font-size:11px;font-weight:600;color:var(--on-sv,#9aa0a8);margin-left:1px}
    /* Körper */
    .elio-body{flex:1;overflow:auto;overscroll-behavior:contain;padding:6px 16px 14px;display:flex;flex-direction:column;gap:2px}
    .elio-body.leer{padding-bottom:18px}
    .elio-body.leer .elio-hallo{margin-top:auto;margin-bottom:auto}
    .elio-hallo{text-align:center;color:var(--on-sv,#6a6f78);padding:10px 8px}
    .elio-hallo .elio-gross{width:48px;height:48px;color:var(--erot);display:inline-flex;align-items:center;justify-content:center;margin-bottom:14px}
    .elio-hallo .elio-gross svg{width:48px;height:48px}
    .elio-hallo b{display:block;font-size:22px;color:var(--on-surface,#1b1e24);font-weight:700;letter-spacing:-.01em}
    .elio-hallo p{font-size:14px;margin:9px auto 0;line-height:1.5;max-width:300px}
    .elio-vor{display:flex;flex-direction:column;gap:9px;margin:24px auto 0;max-width:360px;text-align:left}
    .elio-chip{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;border:1px solid var(--outline-variant,rgba(0,0,0,.09));background:transparent;color:var(--on-surface,#1b1e24);border-radius:15px;padding:13px 15px;font:600 14px var(--font);cursor:pointer;text-align:left}
    .elio-chip:active{background:rgba(128,128,128,.07)}
    .elio-chip .ic{width:18px;height:18px;flex:0 0 auto;color:var(--erot)}
    .elio-chip .ar{margin-left:auto;color:#c4c8ce;width:16px;height:16px;flex:0 0 auto}
    /* eigene Frage = Pill rechts; Antwort = Fließtext ohne Blase */
    .elio-b{font-size:15px;line-height:1.6;word-wrap:break-word}
    .elio-b.ich{align-self:flex-end;max-width:84%;background:var(--efl);color:var(--on-surface,#1b1e24);border-radius:20px;padding:11px 16px;margin:12px 0 4px;white-space:pre-wrap}
    .elio-b.elio{align-self:stretch;max-width:100%;color:var(--on-surface,#1b1e24);padding:4px 0 8px}
    .elio-b.elio b{font-weight:700}
    .elio-b.fehler{color:#b11722}
    .elio-denke{align-self:flex-start;color:var(--on-sv,#9aa0a8);font-size:14.5px;padding:8px 0;animation:elioPuls 1.4s ease-in-out infinite}
    @keyframes elioPuls{0%,100%{opacity:.45}50%{opacity:1}}
    .elio-caret{display:inline-block;width:2px;height:1.05em;background:currentColor;vertical-align:-2px;margin-left:2px;animation:elioBlink 1s steps(2,start) infinite}
    @keyframes elioBlink{0%,49%{opacity:1}50%,100%{opacity:0}}
    /* Quellen unter der Antwort */
    .elio-q{display:flex;flex-direction:column;gap:7px;margin:2px 0 14px;align-self:stretch}
    .elio-quh{font-size:11px;font-weight:700;color:var(--on-sv,#9aa0a8);text-transform:uppercase;letter-spacing:.04em;margin-bottom:1px}
    .elio-quelle{display:flex;align-items:center;gap:11px;width:100%;box-sizing:border-box;text-align:left;border:1px solid var(--outline-variant,rgba(0,0,0,.1));background:transparent;border-radius:13px;padding:10px 12px;cursor:pointer;color:var(--on-surface,#1b1e24)}
    .elio-quelle:active{background:rgba(128,128,128,.07)}
    .elio-quelle .elio-bk{width:30px;height:30px;border-radius:9px;background:var(--efl);color:var(--erot);display:flex;align-items:center;justify-content:center;flex:0 0 auto}
    .elio-quelle .elio-bk svg{width:17px;height:17px}
    .elio-quelle .elio-qt{min-width:0;line-height:1.3}
    .elio-quelle .elio-qt b{display:block;font-size:13.5px}
    .elio-quelle .elio-qt small{display:block;font-size:11.5px;color:var(--on-sv,#9aa0a8)}
    .elio-verb{margin-left:6px;color:var(--erot);font-weight:700;cursor:pointer;text-decoration:underline}
    /* Eingabe – Pill wie ChatGPT */
    .elio-fuss{padding:6px 12px calc(8px + env(safe-area-inset-bottom,0px))}
    .elio-pill{display:flex;flex-direction:column;gap:1px;background:var(--sc-low,#f3f4f6);border:1px solid var(--outline-variant,rgba(0,0,0,.08));border-radius:26px;padding:6px 8px}
    .elio-ein{width:100%;box-sizing:border-box;border:0;background:transparent;color:var(--on-surface,#1b1e24);padding:9px 8px 3px;font:400 15.5px var(--font);resize:none;min-height:26px;max-height:120px;line-height:1.4}
    .elio-ein:focus{outline:none}
    .elio-pzeile{display:flex;align-items:center;gap:2px}
    .elio-pzeile .elio-sp{flex:1}
    .elio-micbtn{width:40px;height:40px;flex:0 0 auto;border:0;border-radius:50%;background:transparent;color:var(--erot);cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-micbtn svg{width:23px;height:23px}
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
    .elio-wave{flex:1;display:flex;align-items:center;justify-content:center;gap:2.5px;height:36px;overflow:hidden}
    .elio-wave i{width:3px;height:6px;border-radius:3px;background:var(--erot);opacity:.9;transition:height .07s linear;animation:elioWav 1s ease-in-out infinite}
    .elio-wave.live i{animation:none}
    @keyframes elioWav{0%,100%{height:6px;opacity:.5}50%{height:24px;opacity:1}}
    @media (prefers-reduced-motion:reduce){.elio-wave i{animation:none;height:14px}}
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
    /* + -Knopf in der Eingabe */
    .elio-plusbtn{width:40px;height:40px;flex:0 0 auto;border:0;border-radius:50%;background:transparent;color:var(--on-sv,#6a6f78);cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-plusbtn svg{width:23px;height:23px}
    .elio-plusbtn:active{background:rgba(128,128,128,.14)}
    /* Anhang-Vorschau */
    .elio-thumbs{display:flex;flex-wrap:wrap;gap:8px;padding:2px 8px 8px}
    .elio-thumbs:empty{display:none}
    .elio-th{position:relative;width:56px;height:56px;border-radius:13px;overflow:hidden;background:var(--sc-low,#eee)}
    .elio-th img{width:100%;height:100%;object-fit:cover;display:block}
    .elio-th button{position:absolute;top:3px;right:3px;width:20px;height:20px;border:0;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
    .elio-th button svg{width:12px;height:12px}
    .elio-bbild{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;margin:12px 0 2px;align-self:flex-end;max-width:84%}
    .elio-bbild img{width:128px;max-width:46vw;border-radius:16px;display:block}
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
    .elio-di{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;border:0;background:transparent;color:var(--on-surface,#1b1e24);padding:11px 14px;font:600 14.5px var(--font);cursor:pointer;text-align:left;border-radius:13px}
    .elio-di:active{background:rgba(128,128,128,.1)}
    .elio-di.akt{background:var(--efl)}
    .elio-di svg{width:19px;height:19px;flex:0 0 auto;color:var(--on-sv,#6a6f78)}
    .elio-di.akt svg{color:var(--erot)}
    .elio-di .elio-dt{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    /* Popover-Menüs (Optionen ⋮ + Anhang) */
    .elio-popback{position:absolute;inset:0;z-index:11;display:none}
    .elio-popback.auf{display:block}
    .elio-pop{position:absolute;z-index:12;background:var(--surface,#fff);border:1px solid var(--outline-variant,rgba(0,0,0,.08));border-radius:17px;box-shadow:0 14px 40px rgba(0,0,0,.5),0 0 0 1px rgba(127,127,127,.2);padding:6px;min-width:212px;display:none;flex-direction:column;animation:elioPop .14s ease}
    .elio-pop.auf{display:flex}
    @keyframes elioPop{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}
    .elio-pop-opt{top:calc(54px + env(safe-area-inset-top,0px));right:10px;transform-origin:top right}
    .elio-pop-plus{left:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));transform-origin:bottom left}
    @media (min-width:1024px){ .elio-pop-plus{bottom:84px} }
    .elio-pi{display:flex;align-items:center;gap:12px;border:0;background:transparent;color:var(--on-surface,#1b1e24);padding:11px 13px;border-radius:12px;font:600 14.5px var(--font);cursor:pointer;text-align:left;white-space:nowrap}
    .elio-pi:active{background:rgba(128,128,128,.1)}
    .elio-pi svg{width:19px;height:19px;flex:0 0 auto;color:var(--on-sv,#6a6f78)}
    .elio-pi.rot,.elio-pi.rot svg{color:var(--erot)}
    /* Funke-Animation */
    .elio-spark .sp{transform-box:fill-box;transform-origin:center;animation:elioTwinkle 3.4s ease-in-out infinite}
    @keyframes elioTwinkle{0%,100%{transform:scale(.94);opacity:.9}50%{transform:scale(1.06);opacity:1}}
    .elio-kf.denkt .sp{animation:elioTwink2 1.3s ease-in-out infinite}
    @keyframes elioTwink2{0%{transform:scale(.8) rotate(0);opacity:.8}50%{transform:scale(1.14) rotate(45deg);opacity:1}100%{transform:scale(.8) rotate(90deg);opacity:.8}}
    @media (prefers-reduced-motion:reduce){.elio-spark .sp{animation:none!important}}`;
    document.head.appendChild(s); }

  /* ---- Betriebshandbuch als Wissen (gestuft, je nach App) ---- */
  function elioArtikel(){
    try{ if(typeof hbAlle==="function"){ return hbAlle().filter(a=>+a.stand>0||a.vorlage).map(a=>({id:a.id,titel:a.titel,inhalt:a.inhalt||""})); } }catch(e){}
    try{ if(typeof live==="function"){ const L=live("handbuch")||[]; if(L.length) return L.filter(a=>!a.deleted).map(a=>({id:a.id,titel:a.titel||"",inhalt:a.inhalt||""})); } }catch(e){}
    return [];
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
    const sys=`Du bist ${NAME}, der interne Assistent von Elektro Irrgang (Elektrohandwerk). Antworte auf Deutsch, kurz, konkret und praxisnah für Elektriker auf der Baustelle. Stütze dich vorrangig auf das Betriebshandbuch unten. Steht die Antwort dort nicht, sag das offen und gib allgemeines Elektro-Fachwissen – bei Sicherheits- und Normfragen nicht raten, lieber Rücksprache mit dem Meister empfehlen.`+
      `\n\nKontext: Der Mitarbeiter arbeitet gerade in der ${k.app}${k.ort?`, aktueller Bildschirm: „${k.ort}“`:""}. Beziehe das ein, wenn die Frage sich auf „hier / diesen Kunden / diese Prüfung“ bezieht – erfinde aber keine Daten.`+
      (kontext?`\n\nBetriebshandbuch-Auszüge:\n${kontext}`:`\n\n(Keine passende Betriebshandbuch-Stelle gefunden.)`);
    const hist=ELIO.verlauf.filter(m=>!m.streaming).slice(-6).map(m=>(m.von==="ich"?"Mitarbeiter":NAME)+": "+m.text).join("\n");
    const text=(hist?hist+"\n\n":"")+"Mitarbeiter: "+frage;
    const antwort=await kiFrage({system:sys,text,maxTokens:900,bilder:(bilder&&bilder.length)?bilder:undefined});
    return {text:antwort,quellen:tr.map(a=>({id:a.id,titel:a.titel}))};
  }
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
  function elioSenden(txt){ txt=String(txt||"").trim(); const bld=ELIO.bilder.slice();
    if((!txt&&!bld.length)||ELIO.denkt||ELIO.streamt) return;
    ELIO.bilder=[]; elioThumbs(); elioPop(null);
    if(!ELIO.chatId) ELIO.chatId="c"+Date.now();
    const pill=document.getElementById("elio-pill"); if(pill&&SR) pill.classList.remove("hat");
    ELIO.verlauf.push({von:"ich",text:txt,bilder:bld.length?bld:null}); ELIO.denkt=true; elioBody(); elioRunter(); elioDenk(true);
    const fertig=m=>{ ELIO.denkt=false; elioDenk(false);
      if(m.fehler){ ELIO.verlauf.push(m); elioBody(); elioRunter(); elioSichern(); return; }
      m.streaming=true; m.voll=m.text; m.text=""; ELIO.streamt=true; ELIO.verlauf.push(m); elioBody(); elioRunter(); elioStream(m); elioSichern(); };
    if(typeof kiAn==="function"&&kiAn()){
      elioAntwort(txt,bld).then(r=>fertig({von:"elio",text:r.text,quellen:r.quellen}))
        .catch(e=>fertig({von:"elio",fehler:true,text:elioFehler(e),zustimmung:!!(e&&e.zustimmung)}));
    } else {
      const tr=elioSuche(txt);
      setTimeout(()=>fertig({von:"elio",hinweis:true,quellen:tr.map(a=>({id:a.id,titel:a.titel})),
        text:"Ich bin noch nicht mit der KI verbunden – das kommt mit der nexilo-Anbindung. Sobald sie unter **Übersicht › Einstellungen › KI** eingerichtet ist, beantworte ich dir das richtig."}),380);
    }
  }
  /* Foto/Bild anhängen (Kamera oder Galerie) */
  function elioFoto(cap){ elioPop(null);
    const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*"; if(cap){ inp.capture="environment"; } else { inp.multiple=true; }
    inp.onchange=()=>{ const fs=Array.from(inp.files||[]); fs.forEach(f=>{ if(!/^image\//.test(f.type)) return;
        const fertig=url=>{ if(url){ ELIO.bilder.push(url); elioThumbs(); elioRunter(); } };
        if(typeof kiBild==="function"){ try{ Promise.resolve(kiBild(f,1280)).then(fertig).catch(()=>{}); }catch(e){} }
        else { const r=new FileReader(); r.onload=()=>fertig(r.result); r.readAsDataURL(f); } }); };
    inp.click(); }
  function elioThumbs(){ const el=document.getElementById("elio-thumbs"); if(!el) return;
    el.innerHTML=ELIO.bilder.map((u,i)=>`<div class="elio-th"><img src="${u}" alt=""><button data-elio="thumbweg" data-i="${i}" aria-label="Entfernen">${XMINI}</button></div>`).join(""); }
  /* Chat-Verlauf speichern/öffnen (localStorage, appübergreifend) */
  function elioSichern(){ if(!ELIO.verlauf.length) return;
    const id=ELIO.chatId||("c"+Date.now()); ELIO.chatId=id;
    const erste=ELIO.verlauf.find(m=>m.von==="ich"); const titel=((erste&&erste.text)||"Gespräch").slice(0,48)||"Foto-Frage";
    const verlauf=ELIO.verlauf.map(m=>({von:m.von,text:(m.von==="elio")?(m.voll||m.text):m.text,quellen:m.quellen||null,bilder:m.bilder||null,fehler:!!m.fehler,zustimmung:!!m.zustimmung}));
    const rec={id,titel,zeit:Date.now(),verlauf};
    ELIO.chats=ELIO.chats.filter(c=>c.id!==id); ELIO.chats.unshift(rec); ELIO.chats=ELIO.chats.slice(0,40);
    try{ localStorage.setItem("elio_chats",JSON.stringify(ELIO.chats)); }catch(e){}
    elioDrawFill(); }
  function elioChatOeffnen(id){ elioSichern(); const c=ELIO.chats.find(x=>String(x.id)===String(id)); if(!c) return;
    ELIO.verlauf=(c.verlauf||[]).map(m=>({von:m.von,text:m.text,quellen:m.quellen,bilder:m.bilder,fehler:m.fehler,zustimmung:m.zustimmung}));
    ELIO.chatId=c.id; ELIO.denkt=false; ELIO.streamt=false; elioDenk(false);
    elioDraw(false); elioPop(null); elioBody(); elioRunter(); elioDrawFill(); }
  function elioLeeren(){ ELIO.chats=[]; try{ localStorage.removeItem("elio_chats"); }catch(e){}
    ELIO.verlauf=[]; ELIO.chatId=null; ELIO.bilder=[]; ELIO.denkt=false; ELIO.streamt=false; elioDenk(false);
    elioPop(null); elioDraw(false); elioThumbs(); elioBody(); elioDrawFill(); }
  function elioDrawFill(){ const el=document.getElementById("elio-dlist"); if(!el) return;
    if(!ELIO.chats.length){ el.innerHTML=`<p class="elio-dleer">Noch keine Gespräche.</p>`; return; }
    el.innerHTML=ELIO.chats.map(c=>`<button class="elio-di ${c.id===ELIO.chatId?"akt":""}" data-elio="chat" data-id="${esc0(c.id)}">${CHATI}<span class="elio-dt">${esc0(c.titel)}</span></button>`).join(""); }
  function elioDraw(open){ ELIO.draw=!!open; if(open){ elioPop(null); elioDrawFill(); }
    const d=document.getElementById("elio-draw"),b=document.getElementById("elio-drawback");
    if(d)d.classList.toggle("auf",!!open); if(b)b.classList.toggle("auf",!!open); }
  function elioPop(which){ ELIO.menu=which||null;
    const pb=document.getElementById("elio-popback"),o=document.getElementById("elio-opt"),p=document.getElementById("elio-plus");
    if(o)o.classList.toggle("auf",which==="opt"); if(p)p.classList.toggle("auf",which==="plus"); if(pb)pb.classList.toggle("auf",!!which); }
  /* Spracheingabe */
  function elioMic(){ if(!SR||ELIO._listening) return;
    const ein=document.getElementById("elio-ein"); ELIO._basis0=ein?ein.value.trim():""; ELIO._basis=ELIO._basis0; ELIO._laufend="";
    ELIO._listening=true; ELIO._ab=false; ELIO._send=false; ELIO._recT0=Date.now();
    const pill=document.getElementById("elio-pill"); if(pill)pill.classList.add("rec"); ELIO.hoert=true;
    elioWelleStart(); elioRecGo(); }
  function elioRecGo(){ if(!ELIO._listening||!SR) return;
    let rec; try{ rec=new SR(); }catch(e){ return; } ELIO._rec=rec;
    rec.lang="de-DE"; rec.interimResults=true; try{ rec.continuous=true; }catch(e){}
    const ein=document.getElementById("elio-ein");
    rec.onresult=e=>{ let t=""; for(let i=0;i<e.results.length;i++) t+=e.results[i][0].transcript; ELIO._laufend=t;
      if(ein) ein.value=(ELIO._basis?ELIO._basis+" ":"")+t; };
    rec.onerror=ev=>{ const er=ev&&ev.error; if(er==="not-allowed"||er==="service-not-allowed"||er==="audio-capture"){ ELIO._listening=false; } };
    rec.onend=()=>{ ELIO._rec=null;
      if(ELIO._laufend){ ELIO._basis=((ELIO._basis?ELIO._basis+" ":"")+ELIO._laufend).trim(); ELIO._laufend=""; }
      if(ELIO._listening && (Date.now()-ELIO._recT0)<120000){ setTimeout(elioRecGo,120); return; }
      elioRecEnde(); };
    try{ rec.start(); }catch(e){ ELIO._rec=null; if(ELIO._listening) setTimeout(elioRecGo,200); } }
  function elioRecEnde(){ ELIO._listening=false; ELIO._rec=null; elioWelleStop(); ELIO.hoert=false;
    const p=document.getElementById("elio-pill"); if(p)p.classList.remove("rec");
    const el=document.getElementById("elio-ein");
    if(el){ el.value=ELIO._ab?(ELIO._basis0||""):(ELIO._basis||el.value);
      el.style.height="auto"; el.style.height=Math.min(120,el.scrollHeight)+"px";
      const pp=document.getElementById("elio-pill"); if(pp&&SR)pp.classList.toggle("hat",!!el.value.trim()); }
    if(!ELIO._ab&&ELIO._send&&el&&el.value.trim()){ const v=el.value; el.value=""; el.style.height="auto"; elioSenden(v); }
    else if(el) el.focus();
    ELIO._ab=false; ELIO._send=false; }
  function elioMicStop(ab,send){ ELIO._ab=!!ab; ELIO._send=!!send; ELIO._listening=false;
    if(ELIO._rec){ try{ ab?ELIO._rec.abort():ELIO._rec.stop(); }catch(e){ elioRecEnde(); } }
    else { elioRecEnde(); } }
  /* Live-Pegel der Wellenform übers Mikrofon */
  function elioWelleStart(){ try{
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia) return;
      const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
      navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
        if(!ELIO._listening){ try{stream.getTracks().forEach(t=>t.stop());}catch(e){} return; }
        ELIO._stream=stream; const ctx=new AC(); ELIO._actx=ctx; try{ ctx.resume(); }catch(e){}
        const src=ctx.createMediaStreamSource(stream); const an=ctx.createAnalyser(); an.fftSize=64; an.smoothingTimeConstant=0.72; src.connect(an);
        const bins=an.frequencyBinCount, data=new Uint8Array(bins);
        const wave=document.querySelector("#elio-root .elio-wave"); if(wave)wave.classList.add("live");
        const bars=wave?Array.from(wave.querySelectorAll("i")):[];
        const tick=()=>{ if(!ELIO._listening||!bars.length){ return; } an.getByteFrequencyData(data);
          for(let i=0;i<bars.length;i++){ const bi=Math.min(bins-1,Math.floor(i/bars.length*bins)); const v=data[bi]/255; bars[i].style.height=(5+Math.round(v*v*28))+"px"; }
          ELIO._raf=requestAnimationFrame(tick); };
        ELIO._raf=requestAnimationFrame(tick);
      }).catch(()=>{});
    }catch(e){} }
  function elioWelleStop(){ if(ELIO._raf){ cancelAnimationFrame(ELIO._raf); ELIO._raf=null; }
    if(ELIO._stream){ try{ ELIO._stream.getTracks().forEach(t=>t.stop()); }catch(e){} ELIO._stream=null; }
    if(ELIO._actx){ try{ ELIO._actx.close(); }catch(e){} ELIO._actx=null; }
    const wave=document.querySelector("#elio-root .elio-wave"); if(wave){ wave.classList.remove("live"); wave.querySelectorAll("i").forEach(b=>b.style.height=""); } }
  /* Betriebshandbuch-Leser */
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

  /* ---- Oberfläche ---- */
  const VORSCHLAEGE=["Welche Prüffristen gelten?","Wie läuft ein E-Check ab?","Was tun bei einem Stromunfall?"];
  function elioFett(t){ return esc0(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>"); }
  function elioBlase(m){
    if(m.von==="ich"){ const bi=(m.bilder&&m.bilder.length)?`<div class="elio-bbild">${m.bilder.map(u=>`<img src="${esc0(u)}" alt="">`).join("")}</div>`:""; const t=esc0(m.text);
      return bi+(t?`<div class="elio-b ich">${t}</div>`:""); }
    if(m.streaming) return `<div class="elio-b elio" id="elio-stream">${elioFett(m.text)}<span class="elio-caret"></span></div>`;
    const quellen=(m.quellen&&m.quellen.length)?`<div class="elio-q"><span class="elio-quh">Im Betriebshandbuch</span>${m.quellen.map(q=>`<button class="elio-quelle" data-elio="quelle" data-id="${esc0(q.id)}"><span class="elio-bk">${BOOK}</span><span class="elio-qt"><b>${esc0(q.titel)}</b><small>Zum Öffnen tippen</small></span></button>`).join("")}</div>`:"";
    const verb=m.zustimmung&&typeof kiVerbinden==="function"?`<span class="elio-verb" data-elio="verbinden">KI verbinden</span>`:"";
    return `<div class="elio-b elio ${m.fehler?"fehler":""}">${elioFett(m.text)}${verb}</div>${quellen}`;
  }
  function elioBody(){ const el=document.getElementById("elio-body"); if(!el) return;
    if(!ELIO.verlauf.length&&!ELIO.denkt){
      el.classList.add("leer");
      el.innerHTML=`<div class="elio-hallo"><span class="elio-gross">${MARK}</span><b>Wie kann ich helfen?</b>
        <p>Frag mich zum Betriebshandbuch, zu Abläufen, Normen oder Prüfungen.</p>
        <div class="elio-vor">${VORSCHLAEGE.map(v=>`<button class="elio-chip" data-elio="vor" data-t="${esc0(v)}"><span class="ic">${ASK}</span><span>${esc0(v)}</span><span class="ar">${CHEV}</span></button>`).join("")}</div></div>`;
      return;
    }
    el.classList.remove("leer");
    el.innerHTML=ELIO.verlauf.map(elioBlase).join("")+(ELIO.denkt?`<div class="elio-denke">${NAME} denkt nach …</div>`:"");
  }
  function elioRunter(){ const el=document.getElementById("elio-body"); if(el) requestAnimationFrame(()=>{el.scrollTop=el.scrollHeight;}); }
  function elioVP(){ const p=document.getElementById("elio-panel"); if(!p) return;
    if(window.matchMedia&&window.matchMedia("(min-width:1024px)").matches){ p.style.height=""; return; }
    const h=(window.visualViewport&&window.visualViewport.height)||window.innerHeight; if(h) p.style.height=Math.round(h)+"px"; }
  function elioPanelHTML(){ const verbunden=(typeof kiAn==="function"&&kiAn());
    return `<div class="elio-back" id="elio-back"></div>
    <section class="elio-panel" id="elio-panel" role="dialog" aria-label="${NAME}">
      <div class="elio-kopf">
        <button class="elio-kbtn" data-elio="draw" aria-label="Menü" title="Menü">${HAM}</button>
        <button class="elio-kbtn" data-elio="mic" aria-label="Sprechen" title="Sprechen">${WAVE}</button>
      </div>
      <div class="elio-body" id="elio-body"></div>
      <div class="elio-fuss">
        <div class="elio-thumbs" id="elio-thumbs"></div>
        <div class="elio-pill${SR?"":" hat"}" id="elio-pill">
        <textarea class="elio-ein" id="elio-ein" rows="1" placeholder="Frag ${NAME} …" enterkeyhint="send"></textarea>
        <div class="elio-pzeile">
          <button class="elio-plusbtn" data-elio="plus" aria-label="Anhängen" title="Foto anhängen">${PLUS}</button>
          <span class="elio-sp"></span>
          ${SR?`<button class="elio-micbtn" data-elio="mic" aria-label="Sprechen" title="Sprechen">${MIC}</button>`:""}
          <button class="elio-send" data-elio="senden" aria-label="Senden">${UP}</button>
        </div>
        ${SR?`<div class="elio-rec"><button class="elio-rx" data-elio="micab" aria-label="Abbrechen">${XMINI}</button>${WELLE}<button class="elio-rstop" data-elio="micstop" aria-label="Aufnahme stoppen">${STOP}</button><button class="elio-rok" data-elio="micok" aria-label="Senden">${UP}</button></div>`:""}
      </div></div>
      <div class="elio-drawback" id="elio-drawback" data-elio="drawzu"></div>
      <aside class="elio-draw" id="elio-draw" aria-label="Menü">
        <div class="elio-dk"><div class="elio-such">${SEARCH}<span>Suchen</span></div><button class="elio-kbtn" data-elio="drawzu" aria-label="Menü schließen">${XICON}</button></div>
        <div class="elio-dtop"><button class="elio-di" data-elio="neu">${COMPOSE}<span class="elio-dt">Neuer Chat</span></button></div>
        <div class="elio-dsec">Zuletzt</div>
        <div class="elio-dlist" id="elio-dlist"></div>
        <div class="elio-dfuss">
          ${verbunden?"":`<button class="elio-di" data-elio="verbinden2">${PLUG}<span class="elio-dt">KI verbinden</span></button>`}
          <button class="elio-di" data-elio="leeren">${TRASH}<span class="elio-dt">Verlauf löschen</span></button>
          <button class="elio-di" data-elio="zu">${XICON}<span class="elio-dt">Elio schließen</span></button>
        </div>
      </aside>
      <div class="elio-popback" id="elio-popback" data-elio="popzu"></div>
      <div class="elio-pop elio-pop-plus" id="elio-plus" role="menu">
        <button class="elio-pi" data-elio="foto" data-cap="1">${CAM}<span>Kamera</span></button>
        <button class="elio-pi" data-elio="foto">${PHOTO}<span>Fotos</span></button>
      </div>
      ${ELIO.leser?elioLeserHTML(ELIO.leser):""}
    </section>`; }

  function elioMount(){ elioStil(); let root=document.getElementById("elio-root");
    if(!root){ root=document.createElement("div"); root.id="elio-root"; document.body.appendChild(root); }
    root.innerHTML=`<button class="elio-fab" data-elio="auf" aria-label="${NAME} öffnen" title="${NAME} fragen">${MARK}<span class="elio-fabt">${NAME}</span></button>`+(ELIO.offen?elioPanelHTML():"");
    if(ELIO.offen){ elioBody(); elioThumbs(); elioVP(); requestAnimationFrame(()=>{ const b=document.getElementById("elio-back"),p=document.getElementById("elio-panel"); if(b)b.classList.add("auf"); if(p)p.classList.add("auf"); elioVP(); elioRunter(); });
      const ein=document.getElementById("elio-ein"), pill=document.getElementById("elio-pill");
      if(ein){ ein.addEventListener("input",()=>{ ein.style.height="auto"; ein.style.height=Math.min(120,ein.scrollHeight)+"px"; if(pill&&SR) pill.classList.toggle("hat",!!ein.value.trim()); });
        ein.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); const t=ein.value; ein.value=""; ein.style.height="auto"; elioSenden(t); } }); }
    }
  }
  function elioAuf(){ if(ELIO.offen) return; ELIO.offen=true; elioMount(); setTimeout(()=>{const e=document.getElementById("elio-ein"); if(e&&window.matchMedia("(min-width:1024px)").matches)e.focus();},260); }
  function elioZu(){ if(!ELIO.offen) return; elioSichern(); const b=document.getElementById("elio-back"),p=document.getElementById("elio-panel");
    ELIO._listening=false; if(ELIO._rec){ try{ELIO._rec.stop();}catch(e){} } elioWelleStop(); ELIO.leser=null; ELIO.draw=false; ELIO.menu=null;
    if(p)p.classList.remove("auf"); if(b)b.classList.remove("auf"); ELIO.offen=false; setTimeout(elioMount,230); }
  function elioNeu(){ elioSichern(); ELIO.verlauf=[]; ELIO.chatId=null; ELIO.bilder=[]; ELIO.denkt=false; ELIO.streamt=false; elioDenk(false);
    elioDraw(false); elioPop(null); elioThumbs();
    const ein=document.getElementById("elio-ein"); if(ein){ ein.value=""; ein.style.height="auto"; }
    const pill=document.getElementById("elio-pill"); if(pill)pill.classList.toggle("hat",!SR);
    elioBody(); if(ein)ein.focus(); }

  /* ---- Klicks (nur innerhalb #elio-root) ---- */
  document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-elio]"); if(!t) return; const a=t.dataset.elio;
    if(a==="auf"){ elioAuf(); return; }
    if(a==="zu"){ elioZu(); return; }
    if(a==="neu"){ elioNeu(); return; }
    if(a==="draw"){ elioDraw(true); return; }
    if(a==="drawzu"){ elioDraw(false); return; }
    if(a==="plus"){ elioPop(ELIO.menu==="plus"?null:"plus"); return; }
    if(a==="popzu"){ elioPop(null); return; }
    if(a==="leeren"){ elioLeeren(); return; }
    if(a==="chat"){ elioChatOeffnen(t.dataset.id); return; }
    if(a==="foto"){ elioFoto(t.dataset.cap); return; }
    if(a==="thumbweg"){ const i=+t.dataset.i; if(i>=0){ ELIO.bilder.splice(i,1); elioThumbs(); } return; }
    if(a==="vor"){ elioSenden(t.dataset.t); return; }
    if(a==="senden"){ const ein=document.getElementById("elio-ein"); if(ein){ const v=ein.value; ein.value=""; ein.style.height="auto"; elioSenden(v); } return; }
    if(a==="mic"){ elioMic(); return; }
    if(a==="micab"){ elioMicStop(true,false); return; }
    if(a==="micstop"){ elioMicStop(false,false); return; }
    if(a==="micok"){ elioMicStop(false,true); return; }
    if(a==="quelle"){ elioLeser(t.dataset.id); return; }
    if(a==="leserzu"){ elioLeserZu(); return; }
    if(a==="verbinden"||a==="verbinden2"){ elioPop(null); if(typeof kiVerbinden==="function") kiVerbinden(); return; }
  });
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ if(ELIO._rec){ elioMicStop(true,false); } else if(ELIO.menu){ elioPop(null); } else if(ELIO.draw){ elioDraw(false); } else if(ELIO.leser){ elioLeserZu(); } else if(ELIO.offen){ elioZu(); } } });
  document.addEventListener("click",e=>{ if(ELIO.offen&&e.target&&e.target.id==="elio-back") elioZu(); });
  if(window.visualViewport){ window.visualViewport.addEventListener("resize",()=>{ if(ELIO.offen) elioVP(); }); window.visualViewport.addEventListener("scroll",()=>{ if(ELIO.offen) elioVP(); }); }

  /* ---- Nur anzeigen, wenn in der App angemeldet (nicht auf der Login-Seite) ---- */
  function elioErlaubt(){ try{ if(typeof ME==="undefined"||!ME) return false; if("signedIn" in ME) return !!ME.signedIn; return !!document.getElementById("app"); }catch(e){ return false; } }
  function elioSync(){ const root=document.getElementById("elio-root"); const an=elioErlaubt();
    if(an&&!root){ elioMount(); } else if(root){ root.style.display=an?"":"none"; } }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>{ elioSync(); });
  else elioSync();
  setInterval(elioSync,1500);
})();
