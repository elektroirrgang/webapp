/* ===== Elio – KI-Assistent für alle Irrgang-Apps (Max 06.12.2026) =====
   Eigene schwebende Oberfläche, unabhängig vom render() der App – lebt in #elio-root am <body>,
   übersteht also jeden App-Redraw. Nutzt die vorhandene KI-Anbindung (kiFrage aus ki.js, Login über das
   Firmen-Microsoft-Konto, kein Schlüssel im Code) und das Betriebshandbuch als Wissen.
   Solange keine KI eingerichtet ist (kiAn()==false), läuft Elio im Hinweis-Modus: er zeigt die passenden
   Handbuch-Stellen, sagt aber, dass die KI-Verbindung (nexilo) noch nicht steht.
   Name „Elio“: EL(ektro) I(rrgang) + griech. Helios = Sonne/Licht. */
(function(){
  if(window.__elioInit) return; window.__elioInit=true;
  const NAME="Elio";
  const ELIO={offen:false,denkt:false,verlauf:[]};
  const MARK='<svg class="elio-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
    +'<circle class="elio-halo" cx="12" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="1.6" opacity="0"/>'
    +'<g class="elio-rays"><path d="M12 1.8v2.2M12 20v2.2M4.4 4.4l1.6 1.6M18 18l1.6 1.6M1.8 12h2.2M20 12h2.2M4.4 19.6 6 18M18 6l1.6-1.6"/></g>'
    +'<circle class="elio-core" cx="12" cy="12" r="4" fill="currentColor" stroke="none"/></svg>';
  const esc0 = s => (typeof esc==="function"?esc(s):String(s==null?"":s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])));

  /* ---- Stil (einmalig) ---- */
  function elioStil(){ if(document.getElementById("elio-style")) return; const s=document.createElement("style"); s.id="elio-style";
    s.textContent=`
    #elio-root{position:fixed;z-index:9998;font-family:var(--font,inherit)}
    .elio-fab{position:fixed;right:18px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9998;width:54px;height:54px;border:0;border-radius:50%;background:var(--primary,#e2001a);color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.28),0 2px 6px rgba(0,0,0,.18);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .16s ease,box-shadow .16s ease}
    .elio-fab svg{width:26px;height:26px}
    .elio-fab:active{transform:scale(.95)}
    @media (hover:hover) and (pointer:fine){.elio-fab:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(0,0,0,.3)}}
    @media (min-width:1024px){ .elio-fab{right:24px;bottom:24px;width:auto;height:48px;border-radius:24px;padding:0 18px 0 14px;gap:8px;font:700 14.5px var(--font)} .elio-fab .elio-fabt{display:inline} }
    .elio-fabt{display:none}
    .elio-back{position:fixed;inset:0;z-index:9999;background:rgba(10,12,16,.38);opacity:0;transition:opacity .2s;backdrop-filter:blur(1px)}
    .elio-back.auf{opacity:1}
    .elio-panel{position:fixed;z-index:10000;background:var(--surface,#fff);color:var(--on-surface,#1b1e24);display:flex;flex-direction:column;box-shadow:0 -8px 40px rgba(0,0,0,.28);transition:transform .24s cubic-bezier(.2,.8,.2,1)}
    /* Handy/iPad: Blatt von unten */
    .elio-panel{left:0;right:0;bottom:0;height:88vh;max-height:88vh;border-radius:22px 22px 0 0;transform:translateY(102%)}
    .elio-panel.auf{transform:translateY(0)}
    @media (min-width:1024px){ .elio-panel{left:auto;right:18px;bottom:18px;top:18px;width:440px;height:auto;max-height:none;border-radius:20px;transform:translateX(130%)} .elio-panel.auf{transform:translateX(0)} }
    .elio-kopf{display:flex;align-items:center;gap:12px;padding:14px 14px 12px 18px;border-bottom:1px solid var(--outline-variant,rgba(0,0,0,.08))}
    .elio-av{width:38px;height:38px;border-radius:50%;background:var(--primary,#e2001a);color:#fff;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
    .elio-av svg{width:22px;height:22px}
    .elio-tt{flex:1;min-width:0;line-height:1.25}
    .elio-tt b{font-size:16px;display:block}
    .elio-tt small{font-size:12px;color:var(--on-sv,#60656e)}
    .elio-x{width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:var(--on-sv,#60656e);cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-x:active{background:rgba(128,128,128,.15)}
    .elio-x svg{width:22px;height:22px}
    .elio-body{flex:1;overflow:auto;overscroll-behavior:contain;padding:16px;display:flex;flex-direction:column;gap:12px}
    .elio-hallo{text-align:center;color:var(--on-sv,#60656e);padding:14px 6px 4px}
    .elio-hallo .elio-gross{width:52px;height:52px;border-radius:50%;background:var(--primary,#e2001a);color:#fff;display:inline-flex;align-items:center;justify-content:center;margin-bottom:10px}
    .elio-hallo .elio-gross svg{width:30px;height:30px}
    .elio-hallo b{display:block;font-size:17px;color:var(--on-surface,#1b1e24)}
    .elio-hallo p{font-size:13.5px;margin:6px 0 0;line-height:1.5}
    .elio-vor{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px}
    .elio-chip{border:1px solid var(--outline-variant,rgba(0,0,0,.14));background:var(--sc-low,rgba(128,128,128,.06));color:var(--on-surface,#1b1e24);border-radius:16px;padding:8px 13px;font:600 12.5px var(--font);cursor:pointer;text-align:left}
    .elio-chip:active{background:rgba(128,128,128,.16)}
    .elio-b{max-width:84%;padding:10px 13px;border-radius:16px;font-size:14px;line-height:1.5;white-space:pre-wrap;word-wrap:break-word}
    .elio-b.ich{align-self:flex-end;background:var(--primary,#e2001a);color:#fff;border-bottom-right-radius:5px}
    .elio-b.elio{align-self:flex-start;background:var(--sc-low,rgba(128,128,128,.1));color:var(--on-surface,#1b1e24);border-bottom-left-radius:5px}
    .elio-b.fehler{background:rgba(217,48,37,.12);color:var(--on-surface,#1b1e24)}
    .elio-b b{font-weight:700}
    .elio-q{display:flex;flex-direction:column;gap:6px;margin-top:8px}
    .elio-q .hb-link{margin:0}
    .elio-quh{font-size:11.5px;font-weight:700;color:var(--on-sv,#60656e);text-transform:uppercase;letter-spacing:.03em}
    .elio-tipp{display:flex;gap:5px;align-items:center}
    .elio-tipp i{width:7px;height:7px;border-radius:50%;background:var(--on-sv,#8a8f98);display:inline-block;animation:elioP 1s infinite}
    .elio-tipp i:nth-child(2){animation-delay:.15s}.elio-tipp i:nth-child(3){animation-delay:.3s}
    @keyframes elioP{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}
    .elio-fuss{border-top:1px solid var(--outline-variant,rgba(0,0,0,.08));padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));display:flex;gap:8px;align-items:flex-end}
    .elio-ein{flex:1;border:1px solid var(--outline-variant,rgba(0,0,0,.18));border-radius:18px;background:var(--sc-low,rgba(128,128,128,.06));color:var(--on-surface,#1b1e24);padding:10px 14px;font:400 14px var(--font);resize:none;max-height:120px;line-height:1.4;box-sizing:border-box}
    .elio-ein:focus{outline:none;border-color:var(--primary,#e2001a)}
    .elio-send{width:42px;height:42px;flex:0 0 auto;border:0;border-radius:50%;background:var(--primary,#e2001a);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}
    .elio-send:disabled{opacity:.4;cursor:default}
    .elio-send svg{width:22px;height:22px}
    .elio-note{font-size:11.5px;color:var(--on-sv,#60656e);text-align:center;padding:0 12px 8px}
    .elio-verb{margin-left:6px;color:var(--primary,#e2001a);font-weight:700;cursor:pointer;text-decoration:underline}
    /* Animiertes Sonnen-Logo: Strahlen drehen langsam, Kern atmet */
    .elio-sun .elio-rays,.elio-sun .elio-core,.elio-sun .elio-halo{transform-box:fill-box;transform-origin:center}
    .elio-sun .elio-rays{animation:elioSpin 20s linear infinite}
    .elio-sun .elio-core{animation:elioBreath 3.4s ease-in-out infinite}
    @keyframes elioSpin{to{transform:rotate(360deg)}}
    @keyframes elioBreath{0%,100%{transform:scale(1)}50%{transform:scale(1.09)}}
    /* Nachdenken: schneller drehen, Kern pulsiert, Halo-Welle */
    .elio-av.denkt .elio-sun .elio-rays{animation-duration:3.2s}
    .elio-av.denkt .elio-sun .elio-core{animation:elioPulse 1s ease-in-out infinite}
    .elio-av.denkt .elio-sun .elio-halo{animation:elioWelle 1.4s ease-out infinite}
    @keyframes elioPulse{0%,100%{transform:scale(.9)}50%{transform:scale(1.16)}}
    @keyframes elioWelle{0%{transform:scale(.6);opacity:.55}100%{transform:scale(2);opacity:0}}
    @media (prefers-reduced-motion:reduce){.elio-sun .elio-rays,.elio-sun .elio-core,.elio-sun .elio-halo{animation:none!important}}`;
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
  async function elioAntwort(frage){ const tr=elioSuche(frage);
    const kontext=tr.map(a=>`### ${a.titel}\n${String(a.inhalt||"").slice(0,1400)}`).join("\n\n");
    const sys=`Du bist ${NAME}, der interne Assistent von Elektro Irrgang (Elektrohandwerk). Antworte auf Deutsch, kurz, konkret und praxisnah für Elektriker auf der Baustelle. Stütze dich vorrangig auf das Betriebshandbuch unten. Steht die Antwort dort nicht, sag das offen und gib allgemeines Elektro-Fachwissen – bei Sicherheits- und Normfragen nicht raten, lieber Rücksprache mit dem Meister empfehlen.`+
      (kontext?`\n\nBetriebshandbuch-Auszüge:\n${kontext}`:`\n\n(Keine passende Betriebshandbuch-Stelle gefunden.)`);
    const hist=ELIO.verlauf.slice(-6).map(m=>(m.von==="ich"?"Mitarbeiter":NAME)+": "+m.text).join("\n");
    const text=(hist?hist+"\n\n":"")+"Mitarbeiter: "+frage;
    const antwort=await kiFrage({system:sys,text,maxTokens:900});
    return {text:antwort,quellen:tr.map(a=>({id:a.id,titel:a.titel}))};
  }
  function elioFehler(e){ const m=(e&&e.message)||"Unbekannter Fehler";
    if(e&&e.zustimmung) return "Dafür brauche ich einmal deine Zustimmung fürs Firmenkonto.";
    return "Das hat gerade nicht geklappt: "+m; }

  /* ---- Nachricht senden ---- */
  function elioDenk(an){ document.querySelectorAll("#elio-root .elio-av").forEach(e=>e.classList.toggle("denkt",an)); }
  function elioSenden(txt){ txt=String(txt||"").trim(); if(!txt||ELIO.denkt) return;
    ELIO.verlauf.push({von:"ich",text:txt}); ELIO.denkt=true; elioBody(); elioRunter(); elioDenk(true);
    const fertig=m=>{ ELIO.denkt=false; ELIO.verlauf.push(m); elioBody(); elioRunter(); elioDenk(false); };
    if(typeof kiAn==="function"&&kiAn()){
      elioAntwort(txt).then(r=>fertig({von:"elio",text:r.text,quellen:r.quellen}))
        .catch(e=>fertig({von:"elio",fehler:true,text:elioFehler(e),zustimmung:!!(e&&e.zustimmung)}));
    } else {
      const tr=elioSuche(txt);
      setTimeout(()=>fertig({von:"elio",hinweis:true,quellen:tr.map(a=>({id:a.id,titel:a.titel})),
        text:"Ich bin noch nicht mit der KI verbunden – das kommt mit der nexilo-Anbindung. Sobald sie unter **Übersicht › Einstellungen › KI** eingerichtet ist, beantworte ich dir das richtig."}),400);
    }
  }

  /* ---- Oberfläche ---- */
  const VORSCHLAEGE=["Welche Prüffristen gelten?","Wie läuft ein E-Check ab?","Was tun bei einem Stromunfall?","Aderfarben nach Baujahr?"];
  function elioBlase(m){
    if(m.von==="ich") return `<div class="elio-b ich">${esc0(m.text)}</div>`;
    const quellen=(m.quellen&&m.quellen.length)?`<div class="elio-q"><span class="elio-quh">Im Betriebshandbuch</span>${m.quellen.map(q=>typeof hbLink==="function"?hbLink(q.id,q.titel):`<a class="hb-link" href="../uebersicht/#hb=${encodeURIComponent(q.id)}">${esc0(q.titel)}</a>`).join("")}</div>`:"";
    const verb=m.zustimmung&&typeof kiVerbinden==="function"?`<span class="elio-verb" data-elio="verbinden">KI verbinden</span>`:"";
    return `<div class="elio-b elio ${m.fehler?"fehler":""}">${elioFett(m.text)}${verb}</div>${quellen}`;
  }
  function elioFett(t){ return esc0(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>"); }
  function elioBody(){ const el=document.getElementById("elio-body"); if(!el) return;
    if(!ELIO.verlauf.length&&!ELIO.denkt){
      el.innerHTML=`<div class="elio-hallo"><span class="elio-gross">${MARK}</span><b>Hallo, ich bin ${NAME}</b>
        <p>Dein Assistent für die Baustelle. Frag mich zum Betriebshandbuch, zu Abläufen, Normen oder Prüfungen.</p>
        <div class="elio-vor">${VORSCHLAEGE.map(v=>`<button class="elio-chip" data-elio="vor" data-t="${esc0(v)}">${esc0(v)}</button>`).join("")}</div></div>`;
      return;
    }
    el.innerHTML=ELIO.verlauf.map(elioBlase).join("")+(ELIO.denkt?`<div class="elio-b elio"><span class="elio-tipp"><i></i><i></i><i></i></span></div>`:"");
  }
  function elioRunter(){ const el=document.getElementById("elio-body"); if(el) requestAnimationFrame(()=>{el.scrollTop=el.scrollHeight;}); }
  function elioPanelHTML(){ return `<div class="elio-back" id="elio-back"></div>
    <section class="elio-panel" id="elio-panel" role="dialog" aria-label="${NAME}">
      <div class="elio-kopf"><span class="elio-av">${MARK}</span>
        <div class="elio-tt"><b>${NAME}</b><small>${(typeof kiAn==="function"&&kiAn())?"Assistent · Betriebshandbuch":"Assistent · noch nicht verbunden"}</small></div>
        <button class="elio-x" data-elio="zu" aria-label="Schließen">${typeof icon==="function"?icon("close"):"✕"}</button></div>
      <div class="elio-body" id="elio-body"></div>
      <div class="elio-fuss">
        <textarea class="elio-ein" id="elio-ein" rows="1" placeholder="Frag ${NAME} …" enterkeyhint="send"></textarea>
        <button class="elio-send" id="elio-send" data-elio="senden" aria-label="Senden"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6 3 10l12 2-12 2 .4 6.4z"/></svg></button>
      </div>
      <div class="elio-note">Elio kann sich irren – bei Sicherheit und Normen im Zweifel den Meister fragen.</div>
    </section>`; }

  function elioMount(){ elioStil(); let root=document.getElementById("elio-root");
    if(!root){ root=document.createElement("div"); root.id="elio-root"; document.body.appendChild(root); }
    root.innerHTML=`<button class="elio-fab" data-elio="auf" aria-label="${NAME} öffnen" title="${NAME} fragen">${MARK}<span class="elio-fabt">${NAME}</span></button>`+(ELIO.offen?elioPanelHTML():"");
    if(ELIO.offen){ elioBody(); requestAnimationFrame(()=>{ const b=document.getElementById("elio-back"),p=document.getElementById("elio-panel"); if(b)b.classList.add("auf"); if(p)p.classList.add("auf"); elioRunter(); });
      const ein=document.getElementById("elio-ein"); if(ein){ ein.addEventListener("input",()=>{ein.style.height="auto";ein.style.height=Math.min(120,ein.scrollHeight)+"px";});
        ein.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); const t=ein.value; ein.value=""; ein.style.height="auto"; elioSenden(t); } }); }
    }
  }
  function elioAuf(){ if(ELIO.offen) return; ELIO.offen=true; elioMount(); setTimeout(()=>{const e=document.getElementById("elio-ein"); if(e&&window.matchMedia("(min-width:1024px)").matches)e.focus();},260); }
  function elioZu(){ if(!ELIO.offen) return; const b=document.getElementById("elio-back"),p=document.getElementById("elio-panel");
    if(p)p.classList.remove("auf"); if(b)b.classList.remove("auf"); ELIO.offen=false; setTimeout(elioMount,230); }

  /* ---- Klicks (nur innerhalb #elio-root) ---- */
  document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-elio]"); if(!t) return; const a=t.dataset.elio;
    if(a==="auf"){ elioAuf(); return; }
    if(a==="zu"){ elioZu(); return; }
    if(a==="vor"){ elioSenden(t.dataset.t); return; }
    if(a==="senden"){ const ein=document.getElementById("elio-ein"); if(ein){ const v=ein.value; ein.value=""; ein.style.height="auto"; elioSenden(v); } return; }
    if(a==="verbinden"){ if(typeof kiVerbinden==="function") kiVerbinden(); return; }
  });
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&ELIO.offen) elioZu(); });
  document.addEventListener("click",e=>{ if(ELIO.offen&&e.target&&e.target.id==="elio-back") elioZu(); });

  /* ---- Nur anzeigen, wenn in der App angemeldet (nicht auf der Login-Seite) ---- */
  function elioErlaubt(){ try{ if(typeof ME==="undefined"||!ME) return false; if("signedIn" in ME) return !!ME.signedIn; return !!document.getElementById("app"); }catch(e){ return false; } }
  function elioSync(){ const root=document.getElementById("elio-root"); const an=elioErlaubt();
    if(an&&!root){ elioMount(); } else if(root){ root.style.display=an?"":"none"; } }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>{ elioSync(); });
  else elioSync();
  setInterval(elioSync,1500);
})();
