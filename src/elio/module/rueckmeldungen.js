  /* Elio-Modul „Rückmeldungen“ – nur für Entwickler (Max 11.12.2026). Zeigt die Daumen-Rückmeldungen aller Mitarbeiter aus
     <dataFolder>/elio/_rueckmeldungen zur Auswertung: Frage, Antwort, Gründe, Modell, Version, ID. Export als JSON. Stil: rueckmeldungen.css */
  const ELIO_RMGLYPH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v9H4v-9z"/><path d="M7 11l4-7.5a2 2 0 0 1 2.9 1.9L13.3 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7"/></svg>';
  const ELIO_RM_RUNTER='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 13V4H4v9z"/><path d="M7 13l4 7.5a2 2 0 0 0 2.9-1.9L13.3 14H19a2 2 0 0 0 2-2.3l-1.2-6A2 2 0 0 0 17.8 4H7"/></svg>';
  const ELIO_RM_HOCH='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 11v9H4v-9z"/><path d="M7 11l4-7.5a2 2 0 0 1 2.9 1.9L13.3 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7"/></svg>';
  async function elioRmLaden(){ ELIO._rmLaedt=1; ELIO._rmFehler=""; elioSeiteFill();
    try{ await elioRmFlush(); let A=elioAblage(); if(!A&&POP) A=await elioBcFinden(); if(!A||!A.rmListe) throw new Error("Keine Verbindung zur Ablage – bitte in der Übersicht anmelden.");
      ELIO._rmDaten=JSON.parse(await A.rmListe()).sort((a,b)=>(b.zeit||0)-(a.zeit||0)); }
    catch(e){ ELIO._rmFehler="Rückmeldungen konnten nicht geladen werden ("+((e&&e.message)||"unbekannt")+"). Bitte in der Übersicht mit Microsoft angemeldet sein."; }
    ELIO._rmLaedt=0; elioSeiteFill(); }
  function elioRmHTML(r){ const D=ELIO._rmDaten, f=r.f||"alle";
    if(!D&&!ELIO._rmLaedt&&!ELIO._rmFehler) setTimeout(elioRmLaden,0);
    const L=(D||[]).filter(x=>f==="alle"||x.bew===f), gut=(D||[]).filter(x=>x.bew==="hoch").length, sch=(D||[]).filter(x=>x.bew==="runter").length;
    const dat=z=>z?new Date(z).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):"";
    const karte=x=>`<div class="elio-rmk"><div class="elio-rmkk"><span class="elio-rmd ${x.bew==="hoch"?"gut":"sch"}">${x.bew==="hoch"?ELIO_RM_HOCH:ELIO_RM_RUNTER}</span><b>${esc0(x.name||x.nutzer||"Unbekannt")}</b><span>${esc0(dat(x.zeit))}</span></div>
      ${(x.gruende||[]).length||x.text?`<div class="elio-rmg">${(x.gruende||[]).map(g=>`<span>${esc0(g)}</span>`).join("")}</div>${x.text?`<p class="elio-rmt">${esc0(x.text)}</p>`:""}`:""}
      <div class="elio-rmf"><small>Frage</small><p>${esc0(x.frage||"–")}</p></div>
      <details class="elio-rma"><summary>Antwort ansehen</summary><p>${esc0(x.antwort||"")}</p></details>
      <div class="elio-rmm">${esc0([x.rolle,x.modell,x.version?"Version "+x.version:"",x.schritte&&x.schritte.length?x.schritte.length+" Schritte":"",x.dauer?x.dauer+" Sek.":""].filter(Boolean).join(" · "))}<br>ID ${esc0(x.id)}</div></div>`;
    return `<div class="elio-rbar"><b class="elio-rt">Rückmeldungen</b><span class="elio-sp"></span><button class="elio-kb2" data-elio="rmneu2" title="Neu laden">${sv('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>')}</button><button class="elio-kb2" data-elio="rmexport" title="Als JSON exportieren">${sv(I_DL)}</button></div>
      <div class="elio-rm">
        <div class="elio-rmsum">${D?`${D.length} Rückmeldungen · ${gut} gut · ${sch} schlecht`:ELIO._rmLaedt?"Lädt …":""}</div>
        <div class="elio-rmfil">${[["alle","Alle"],["hoch","Gut"],["runter","Schlecht"]].map(([k,t])=>`<button class="${f===k?"an":""}" data-elio="rmfilter" data-f="${k}">${t}</button>`).join("")}</div>
        ${ELIO._rmFehler?`<div class="elio-rmfehler">${esc0(ELIO._rmFehler)}</div>`:""}
        ${D&&!L.length?`<div class="elio-sleer"><p>Noch keine Rückmeldungen${f!=="alle"?" in diesem Filter":""}.</p></div>`:L.map(karte).join("")}
        <p class="elio-rmhin">Die Rückmeldungen dienen der Auswertung: Was oft schlecht bewertet wird, verbessern wir im Betriebshandbuch, in den Normen oder in Elios Anweisungen. Claude selbst lernt daraus nicht automatisch.</p>
      </div>`; }
  elioModul({ art:"rueckmeldungen", reihe:95, ausgabe:false, name:"Rückmeldungen", farbe:"#64748B", glyph:ELIO_RMGLYPH, sichtbar:()=>elioEntw(),
    reiter:{ typ:"rm", neu:"rmneu", farbe:"#64748B",
      html:r=>elioRmHTML(r),
      laden:r=>({typ:"rm",titel:"Rückmeldungen",key:"rm",f:r&&r.f}),
      aktionen:{
        rmneu:()=>{ elioDMenuZu(); ELIO._rmDaten=null; elioSeiteAuf({typ:"rm",titel:"Rückmeldungen",key:"rm"}); },
        rmneu2:()=>{ ELIO._rmDaten=null; elioRmLaden(); },
        rmfilter:t=>{ const r=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt&&x.typ==="rm"); if(!r) return; r.f=t.dataset.f; elioSeiteFill(); },
        rmexport:()=>{ const D=ELIO._rmDaten||[]; const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify(D,null,2)],{type:"application/json"}));
          a.download="Elio-Rückmeldungen "+new Date().toISOString().slice(0,10)+".json"; document.body.appendChild(a); a.click(); a.remove(); } } } });
