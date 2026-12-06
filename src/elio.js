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
  const ELIO={offen:false,denkt:false,streamt:false,verlauf:[],leser:null,_rec:null};
  /* Klassischer AI-Funke (4-Zacken-Stern) */
  const MARK='<svg class="elio-spark" viewBox="0 0 48 48" fill="currentColor"><path class="sp" d="M24 2.5C25.2 16 32 22.8 45.5 24 32 25.2 25.2 32 24 45.5 22.8 32 16 25.2 2.5 24 16 22.8 22.8 16 24 2.5Z"/></svg>';
  const ASK='<svg viewBox="0 0 48 48" fill="currentColor"><path d="M24 7C25 16 31 22 40 23 31 24 25 30 24 39 23 30 17 24 8 23 17 22 23 16 24 7Z"/></svg>';
  const CHEV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>';
  const COMPOSE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>';
  const UP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  const MIC='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 12h-2z"/></svg>';
  const BOOK=typeof icon==="function"?icon("book"):'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h12a1 1 0 0 1 1 1v17a1 1 0 0 1-1.45.9L13 18.6l-4.55 2.3A1 1 0 0 1 7 20V4H6a1 1 0 0 1 0-2z"/></svg>';
  const XICON=typeof icon==="function"?icon("close"):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const esc0 = s => (typeof esc==="function"?esc(s):String(s==null?"":s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])));

  /* ---- Stil (einmalig) ---- */
  function elioStil(){ if(document.getElementById("elio-style")) return; const s=document.createElement("style"); s.id="elio-style";
    s.textContent=`
    #elio-root{position:fixed;z-index:9998;font-family:var(--font,inherit);--erot:var(--primary,#C8102E);--efl:#FBE8E8}
    .elio-fab{position:fixed;right:18px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9998;width:54px;height:54px;border:0;border-radius:50%;background:var(--erot);color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.28),0 2px 6px rgba(0,0,0,.18);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .16s ease,box-shadow .16s ease}
    .elio-fab svg{width:26px;height:26px}
    .elio-fab:active{transform:scale(.95)}
    @media (hover:hover) and (pointer:fine){.elio-fab:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(0,0,0,.3)}}
    @media (min-width:1024px){ .elio-fab{right:24px;bottom:24px;width:auto;height:48px;border-radius:24px;padding:0 18px 0 14px;gap:8px;font:700 14.5px var(--font)} .elio-fab .elio-fabt{display:inline} }
    .elio-fabt{display:none}
    .elio-back{position:fixed;inset:0;z-index:9999;background:rgba(10,12,16,.38);opacity:0;transition:opacity .2s}
    .elio-back.auf{opacity:1}
    .elio-panel{position:fixed;z-index:10000;background:var(--surface,#fff);color:var(--on-surface,#1b1e24);display:flex;flex-direction:column;box-shadow:0 -8px 40px rgba(0,0,0,.28);transition:transform .24s cubic-bezier(.2,.8,.2,1)}
    .elio-panel{left:0;right:0;top:0;bottom:0;height:100%;border-radius:0;transform:translateY(100%)}
    .elio-panel.auf{transform:translateY(0)}
    @media (min-width:1024px){ .elio-panel{left:auto;right:18px;bottom:18px;top:18px;width:440px;height:auto;border-radius:20px;transform:translateX(130%);overflow:hidden} .elio-panel.auf{transform:translateX(0)} }
    /* Kopf – schlicht */
    .elio-kopf{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:calc(9px + env(safe-area-inset-top,0px)) 8px 9px}
    .elio-kbtn{width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:var(--on-surface,#1b1e24);cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-kbtn:active{background:rgba(128,128,128,.14)}
    .elio-kbtn svg{width:23px;height:23px}
    .elio-ktt{display:flex;align-items:center;gap:7px;font-size:17px;font-weight:700}
    .elio-ktt .elio-kf{width:19px;height:19px;color:var(--erot);display:flex}
    .elio-ktt .elio-off{font-size:11px;font-weight:600;color:var(--on-sv,#9aa0a8);margin-left:1px}
    /* Körper */
    .elio-body{flex:1;overflow:auto;overscroll-behavior:contain;padding:6px 16px 14px;display:flex;flex-direction:column;gap:2px}
    .elio-body.leer{justify-content:center;padding-bottom:44px}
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
    .elio-pill{display:flex;align-items:flex-end;gap:4px;background:var(--sc-low,#f3f4f6);border:1px solid var(--outline-variant,rgba(0,0,0,.08));border-radius:24px;padding:5px 6px 5px 16px}
    .elio-ein{flex:1;border:0;background:transparent;color:var(--on-surface,#1b1e24);padding:9px 0;font:400 15px var(--font);resize:none;max-height:120px;line-height:1.4;box-sizing:border-box}
    .elio-ein:focus{outline:none}
    .elio-micbtn{width:40px;height:40px;flex:0 0 auto;border:0;border-radius:50%;background:transparent;color:var(--on-sv,#6a6f78);cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-micbtn svg{width:22px;height:22px}
    .elio-micbtn.hoert{background:var(--erot);color:#fff;animation:elioMicP 1.1s ease-in-out infinite}
    @keyframes elioMicP{0%,100%{box-shadow:0 0 0 0 rgba(200,16,46,.45)}50%{box-shadow:0 0 0 9px rgba(200,16,46,0)}}
    .elio-send{width:40px;height:40px;flex:0 0 auto;border:0;border-radius:50%;background:var(--erot);color:#fff;cursor:pointer;display:none;align-items:center;justify-content:center}
    .elio-send svg{width:21px;height:21px}
    .elio-pill.hat .elio-micbtn{display:none}
    .elio-pill.hat .elio-send{display:flex}
    .elio-note{font-size:11px;color:var(--on-sv,#9aa0a8);text-align:center;padding:7px 12px 2px}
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
  async function elioAntwort(frage){ const tr=elioSuche(frage), k=elioKontext();
    const kontext=tr.map(a=>`### ${a.titel}\n${String(a.inhalt||"").slice(0,1400)}`).join("\n\n");
    const sys=`Du bist ${NAME}, der interne Assistent von Elektro Irrgang (Elektrohandwerk). Antworte auf Deutsch, kurz, konkret und praxisnah für Elektriker auf der Baustelle. Stütze dich vorrangig auf das Betriebshandbuch unten. Steht die Antwort dort nicht, sag das offen und gib allgemeines Elektro-Fachwissen – bei Sicherheits- und Normfragen nicht raten, lieber Rücksprache mit dem Meister empfehlen.`+
      `\n\nKontext: Der Mitarbeiter arbeitet gerade in der ${k.app}${k.ort?`, aktueller Bildschirm: „${k.ort}“`:""}. Beziehe das ein, wenn die Frage sich auf „hier / diesen Kunden / diese Prüfung“ bezieht – erfinde aber keine Daten.`+
      (kontext?`\n\nBetriebshandbuch-Auszüge:\n${kontext}`:`\n\n(Keine passende Betriebshandbuch-Stelle gefunden.)`);
    const hist=ELIO.verlauf.filter(m=>!m.streaming).slice(-6).map(m=>(m.von==="ich"?"Mitarbeiter":NAME)+": "+m.text).join("\n");
    const text=(hist?hist+"\n\n":"")+"Mitarbeiter: "+frage;
    const antwort=await kiFrage({system:sys,text,maxTokens:900});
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
  function elioSenden(txt){ txt=String(txt||"").trim(); if(!txt||ELIO.denkt||ELIO.streamt) return;
    const pill=document.getElementById("elio-pill"); if(pill&&SR) pill.classList.remove("hat");
    ELIO.verlauf.push({von:"ich",text:txt}); ELIO.denkt=true; elioBody(); elioRunter(); elioDenk(true);
    const fertig=m=>{ ELIO.denkt=false; elioDenk(false);
      if(m.fehler){ ELIO.verlauf.push(m); elioBody(); elioRunter(); return; }
      m.streaming=true; m.voll=m.text; m.text=""; ELIO.streamt=true; ELIO.verlauf.push(m); elioBody(); elioRunter(); elioStream(m); };
    if(typeof kiAn==="function"&&kiAn()){
      elioAntwort(txt).then(r=>fertig({von:"elio",text:r.text,quellen:r.quellen}))
        .catch(e=>fertig({von:"elio",fehler:true,text:elioFehler(e),zustimmung:!!(e&&e.zustimmung)}));
    } else {
      const tr=elioSuche(txt);
      setTimeout(()=>fertig({von:"elio",hinweis:true,quellen:tr.map(a=>({id:a.id,titel:a.titel})),
        text:"Ich bin noch nicht mit der KI verbunden – das kommt mit der nexilo-Anbindung. Sobald sie unter **Übersicht › Einstellungen › KI** eingerichtet ist, beantworte ich dir das richtig."}),380);
    }
  }
  /* Spracheingabe */
  function elioMic(){ if(!SR) return; const btn=document.querySelector("#elio-root .elio-micbtn");
    if(ELIO._rec){ try{ELIO._rec.stop();}catch(e){} return; }
    const rec=new SR(); ELIO._rec=rec; rec.lang="de-DE"; rec.interimResults=true; rec.continuous=false;
    const ein=document.getElementById("elio-ein"), basis=ein?ein.value.trim():"";
    if(btn)btn.classList.add("hoert");
    rec.onresult=e=>{ let t=""; for(let i=0;i<e.results.length;i++) t+=e.results[i][0].transcript; if(ein){ ein.value=(basis?basis+" ":"")+t; ein.style.height="auto"; ein.style.height=Math.min(120,ein.scrollHeight)+"px"; const p=document.getElementById("elio-pill"); if(p)p.classList.toggle("hat",!!ein.value.trim()); } };
    rec.onerror=()=>{};
    rec.onend=()=>{ ELIO._rec=null; const b=document.querySelector("#elio-root .elio-micbtn"); if(b)b.classList.remove("hoert"); if(ein)ein.focus(); };
    try{ rec.start(); }catch(e){ ELIO._rec=null; if(btn)btn.classList.remove("hoert"); } }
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
    if(m.von==="ich") return `<div class="elio-b ich">${esc0(m.text)}</div>`;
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
  function elioPanelHTML(){ const verbunden=(typeof kiAn==="function"&&kiAn());
    return `<div class="elio-back" id="elio-back"></div>
    <section class="elio-panel" id="elio-panel" role="dialog" aria-label="${NAME}">
      <div class="elio-kopf">
        <button class="elio-kbtn" data-elio="zu" aria-label="Schließen">${XICON}</button>
        <div class="elio-ktt"><span class="elio-kf">${MARK}</span>${NAME}${verbunden?"":`<span class="elio-off">· offline</span>`}</div>
        <button class="elio-kbtn" data-elio="neu" aria-label="Neuer Chat" title="Neuer Chat">${COMPOSE}</button>
      </div>
      <div class="elio-body" id="elio-body"></div>
      <div class="elio-fuss"><div class="elio-pill${SR?"":" hat"}" id="elio-pill">
        <textarea class="elio-ein" id="elio-ein" rows="1" placeholder="Frag ${NAME} …" enterkeyhint="send"></textarea>
        ${SR?`<button class="elio-micbtn" data-elio="mic" aria-label="Sprechen" title="Sprechen">${MIC}</button>`:""}
        <button class="elio-send" data-elio="senden" aria-label="Senden">${UP}</button>
      </div><div class="elio-note">Elio kann sich irren – bei Sicherheit und Normen im Zweifel den Meister fragen.</div></div>
      ${ELIO.leser?elioLeserHTML(ELIO.leser):""}
    </section>`; }

  function elioMount(){ elioStil(); let root=document.getElementById("elio-root");
    if(!root){ root=document.createElement("div"); root.id="elio-root"; document.body.appendChild(root); }
    root.innerHTML=`<button class="elio-fab" data-elio="auf" aria-label="${NAME} öffnen" title="${NAME} fragen">${MARK}<span class="elio-fabt">${NAME}</span></button>`+(ELIO.offen?elioPanelHTML():"");
    if(ELIO.offen){ elioBody(); requestAnimationFrame(()=>{ const b=document.getElementById("elio-back"),p=document.getElementById("elio-panel"); if(b)b.classList.add("auf"); if(p)p.classList.add("auf"); elioRunter(); });
      const ein=document.getElementById("elio-ein"), pill=document.getElementById("elio-pill");
      if(ein){ ein.addEventListener("input",()=>{ ein.style.height="auto"; ein.style.height=Math.min(120,ein.scrollHeight)+"px"; if(pill&&SR) pill.classList.toggle("hat",!!ein.value.trim()); });
        ein.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); const t=ein.value; ein.value=""; ein.style.height="auto"; elioSenden(t); } }); }
    }
  }
  function elioAuf(){ if(ELIO.offen) return; ELIO.offen=true; elioMount(); setTimeout(()=>{const e=document.getElementById("elio-ein"); if(e&&window.matchMedia("(min-width:1024px)").matches)e.focus();},260); }
  function elioZu(){ if(!ELIO.offen) return; const b=document.getElementById("elio-back"),p=document.getElementById("elio-panel");
    if(ELIO._rec){ try{ELIO._rec.stop();}catch(e){} } ELIO.leser=null;
    if(p)p.classList.remove("auf"); if(b)b.classList.remove("auf"); ELIO.offen=false; setTimeout(elioMount,230); }
  function elioNeu(){ ELIO.verlauf=[]; ELIO.denkt=false; ELIO.streamt=false; elioDenk(false);
    const ein=document.getElementById("elio-ein"); if(ein){ ein.value=""; ein.style.height="auto"; }
    const pill=document.getElementById("elio-pill"); if(pill)pill.classList.toggle("hat",!SR);
    elioBody(); if(ein)ein.focus(); }

  /* ---- Klicks (nur innerhalb #elio-root) ---- */
  document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-elio]"); if(!t) return; const a=t.dataset.elio;
    if(a==="auf"){ elioAuf(); return; }
    if(a==="zu"){ elioZu(); return; }
    if(a==="neu"){ elioNeu(); return; }
    if(a==="vor"){ elioSenden(t.dataset.t); return; }
    if(a==="senden"){ const ein=document.getElementById("elio-ein"); if(ein){ const v=ein.value; ein.value=""; ein.style.height="auto"; elioSenden(v); } return; }
    if(a==="mic"){ elioMic(); return; }
    if(a==="quelle"){ elioLeser(t.dataset.id); return; }
    if(a==="leserzu"){ elioLeserZu(); return; }
    if(a==="verbinden"){ if(typeof kiVerbinden==="function") kiVerbinden(); return; }
  });
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ if(ELIO.leser){ elioLeserZu(); } else if(ELIO.offen){ elioZu(); } } });
  document.addEventListener("click",e=>{ if(ELIO.offen&&e.target&&e.target.id==="elio-back") elioZu(); });

  /* ---- Nur anzeigen, wenn in der App angemeldet (nicht auf der Login-Seite) ---- */
  function elioErlaubt(){ try{ if(typeof ME==="undefined"||!ME) return false; if("signedIn" in ME) return !!ME.signedIn; return !!document.getElementById("app"); }catch(e){ return false; } }
  function elioSync(){ const root=document.getElementById("elio-root"); const an=elioErlaubt();
    if(an&&!root){ elioMount(); } else if(root){ root.style.display=an?"":"none"; } }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>{ elioSync(); });
  else elioSync();
  setInterval(elioSync,1500);
})();
