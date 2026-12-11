  /* Elio-Modul Nachschlagen – Betriebshandbuch und Normen & Vorschriften als Reiter im Seitenbereich (Max 11.12.2026:
     Quellen unter einer Antwort öffnen sich hier statt im Vollbild; „wie Dokumente, direkt in Elio“).
     Nur lesen. Ohne Artikel: Liste mit Suche, Klick öffnet den Artikel im selben Reiter. Stil: handbuch.css */
  const ELIO_HBGLYPH='<svg viewBox="0 0 20 20" fill="none"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path fill="none" stroke-width="1.55" d="M5.2 2.85H15.75Q17.1 2.85 17.1 4.2V16Q17.1 17.2 15.9 17.2H5.2A2.3 2.3 0 0 1 2.9 14.9V5.15A2.3 2.3 0 0 1 5.2 2.85ZM6.15 3V17"/><path fill="currentColor" stroke-width=".58" d="M14.39 7.72A2.05 2.05 0 0 1 11.55 10.1L9.31 12.63A.89.89 0 0 1 8 11.42L10.51 9.02A2.05 2.05 0 0 1 12.55 6.29L11.6 7.53L12.85 8.67Z"/></g></svg>', ELIO_NRGLYPH='<svg viewBox="0 0 20 20" fill="none"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path fill="none" stroke-width="1.55" d="M9.3 2.8Q10 2.35 10.7 2.8C12.2 3.8 13.95 4.35 15.75 4.55Q16.70 4.65 16.70 5.65V9.05C16.70 12.7 14.45 15.35 10.62 17.28Q10 17.62 9.38 17.28C5.55 15.35 3.30 12.7 3.30 9.05V5.65Q3.30 4.65 4.25 4.55C6.05 4.35 7.8 3.8 9.3 2.8Z"/><path fill="currentColor" stroke-width=".58" d="M10.45 6.05L7.18 10.22H9.55L9.14 13.69L12.83 8.96H10.4Z"/></g></svg>';
  const elioHbBuch=b=>b==="normen"?"Normen & Vorschriften":"Betriebshandbuch";
  function elioHbListe(q,buch){ q=String(q||"").trim().toLowerCase(); const A=elioArtikel().filter(a=>(!buch||a.buch===buch)&&(!q||(a.titel+" "+(a.norm||"")+" "+a.inhalt).toLowerCase().includes(q)));
    if(!A.length) return `<p class="elio-hbleer">${q?"Nichts gefunden.":"Noch keine Artikel geladen – die kommen mit dem Abgleich der Übersicht."}</p>`;
    return ["handbuch","normen"].map(b=>{ const L=A.filter(a=>a.buch===b).sort((x,y)=>String(x.titel).localeCompare(String(y.titel),"de")); if(!L.length) return "";
      return (buch?"":`<div class="elio-hbsek">${elioHbBuch(b)}</div>`)+L.map(a=>`<button class="elio-hbz" data-elio="hbart" data-id="${esc0(a.id)}"><span>${esc0(a.titel)}</span>${a.norm?`<small>${esc0(a.norm)}</small>`:""}</button>`).join(""); }).join(""); }
  /* Inhalt 1:1 wie in der Übersicht (Max 11.12.2026: „mit den Grafiken, 1:1 übertragen“): deren eigene Darstellung samt Schaubildern.
     Bearbeiten/Vorschläge bleiben in der App. Fenster ohne Handbuch-Code (aus EVSE usw. geöffnet): einfache Darstellung. */
  function elioHbInhalt(a){ try{ const f=a.buch==="normen"?(typeof nrArtikel==="function"?nrArtikel:null):(typeof hbArtikel==="function"?hbArtikel:null);
      if(f) return `<div class="elio-hbapp">${f(a.id)}</div>`; }catch(e){}
    return (a.norm?`<p class="elio-hbnorm">${esc0(a.norm)}</p>`:"")+(elioMd(a.inhalt)||"<p>Für diesen Artikel ist noch kein Text hinterlegt.</p>"); }
  /* Zwei getrennte Bücher (Max 11.12.2026): Betriebshandbuch (Reiter „hb“) und Normen & Vorschriften (Reiter „nr“) */
  const elioHbTyp=b=>b==="normen"?"nr":"hb";
  /* Artikel finden – auch Entwürfe, die man in den Kacheln sieht (elioArtikel kennt nur freigegebene) */
  function elioHbFind(id,buch){ id=String(id);
    try{ if(buch!=="normen"&&typeof hbAlle==="function"){ const a=hbAlle().find(x=>String(x.id)===id); if(a) return {id:a.id,titel:a.titel,inhalt:a.inhalt||"",buch:"handbuch"}; } }catch(e){}
    try{ if(buch!=="handbuch"&&typeof nrAlle==="function"){ const a=nrAlle().find(x=>String(x.id)===id); if(a) return {id:a.id,titel:a.titel,inhalt:a.inhalt||"",buch:"normen",norm:a.norm||""}; } }catch(e){}
    return elioArtikel().find(x=>String(x.id)===id&&(!buch||x.buch===buch))||null; }
  const elioHbAkt=()=>(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt&&(x.typ==="hb"||x.typ==="nr"));
  function elioHbBuchModul(buch,reihe,farbe,glyph){ const typ=elioHbTyp(buch), name=elioHbBuch(buch);
    elioModul({ art:buch, reihe, ausgabe:false, name, farbe, glyph,
      reiter:{ typ, neu:typ+"neu", farbe,
        html:r=>{ if(r.werk&&typeof elioWkHTML==="function") return elioWkHTML(r); const a=r.aid&&elioHbFind(r.aid,buch), zur=`<button class="elio-kb2" data-elio="hbliste" title="Zurück">${sv('<path d="M19 12H5M11 6l-6 6 6 6"/>')}</button>`;
          if(a) return `<div class="elio-rbar">${zur}<b class="elio-rt">${esc0(r.kap?elioHbKapT(buch,r.kap):name)}</b><span class="elio-sp"></span><button class="elio-kb2 elio-wkkb" data-elio="wkueber" title="Mit Elio überarbeiten">${sv(ELIO_WK_FUNKE)}</button></div>
            <div class="elio-linh elio-hb"><h2 class="elio-hbt">${esc0(a.titel)}</h2>${elioHbInhalt(a)}</div>`;
          /* Übersicht 1:1 aus der App (Kacheln, Kapitel, Suche, Filter) – Max 11.12.2026: „auch diese Kacheln“ */
          const f=buch==="normen"?(typeof nrUebersicht==="function"?nrUebersicht:null):(typeof hbUebersicht==="function"?hbUebersicht:null);
          if(f){ let h=""; try{ h=f(r.kap||undefined); }catch(e){ h=""; }
            if(h) return (r.kap?`<div class="elio-rbar">${zur}<b class="elio-rt">${esc0(elioHbKapT(buch,r.kap))}</b><span class="elio-sp"></span></div>`:elioHbKopf(buch))
              +`<div class="elio-linh elio-hb elio-hbapp elio-hbbuch" data-buch="${buch}">${h}</div>`; }
          return `<div class="elio-rbar"><label class="elio-urlw elio-hbsuch">${sv('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>')}<input class="elio-url" id="elio-hbq" value="${esc0(r.q||"")}" placeholder="${esc0(name)} durchsuchen" autocomplete="off" spellcheck="false"></label></div>
            <div class="elio-linh elio-hb" id="elio-hbl">${r.aid?`<p class="elio-hbleer">Dieser Artikel ist hier nicht mehr vorhanden.</p>`:""}${elioHbListe(r.q,buch)}</div>`; },
        nach:()=>{ document.querySelectorAll(".elio-hbapp .hb-fuss,.elio-hbapp .hb-vor,.elio-hbapp .hb-entwurf,.elio-hbbuch .hb-aktionen").forEach(x=>x.remove()); elioHbBuchBinden();
          document.querySelectorAll(".elio-hbapp").forEach(w=>{ if(w._an) return; w._an=1; w.addEventListener("click",e=>{ if(e.target.closest&&e.target.closest('[data-act="hbCk"],[data-act="hbCkNeu"]')) setTimeout(()=>{ try{ elioSeiteFill(); }catch(_){} },60); }); });
          const i=document.getElementById("elio-hbq"); if(i&&!i._an){ i._an=1; i.addEventListener("input",()=>{ const r=elioHbAkt(); if(r) r.q=i.value; const l=document.getElementById("elio-hbl"); if(l) l.innerHTML=elioHbListe(i.value,r&&r.typ==="nr"?"normen":"handbuch"); }); } },
        laden:r=>({typ,titel:r.titel||name,aid:r.aid||"",key:r.key||""}),
        aktionen:Object.assign(typeof elioWkAktionen==="function"?elioWkAktionen(buch):{},{[typ+"neu"]:()=>{ elioDMenuZu(); elioSeiteAuf({typ,titel:name,aid:""}); }},
          buch==="handbuch"?{
            hbart:t=>{ const r=elioHbAkt(), a=elioArtikel().find(x=>String(x.id)===String(t.dataset.id)); if(!r||!a) return; r.aid=a.id; r.titel=a.titel; r.key=elioHbTyp(a.buch)+"-"+a.id; elioSeiteFill(); },
            hbliste:()=>{ const r=elioHbAkt(); if(!r) return; if(r.aid) r.aid=""; else r.kap=""; r.titel=elioHbBuch(r.typ==="nr"?"normen":"handbuch"); r.key=""; elioSeiteFill(); } }:{}) } }); }
  /* Kopf im Stil der Module (Max 11.12.2026: Suche und Umschalter der App sind im Seitenbereich „zu fett“) – Inhalt bleibt wie in der Übersicht */
  function elioHbKopf(buch){ const b=buch==="normen"?"nr":"hb", id=b+"Q"; let q="", v="reihen"; try{ q=buch==="normen"?NR_Q:HB_Q; }catch(e){} try{ v=localStorage.getItem("irrgang_buchansicht|"+b)||"reihen"; }catch(e){}
    const ic=k=>typeof buchIc==="function"?buchIc(k,18):"";
    const wk=`<button class="elio-kb2 elio-wkkb" data-elio="wkneu" title="Neuer Beitrag mit Elio">${sv(ELIO_WK_FUNKE)}</button>`;
    return `<div class="elio-rbar elio-hbkopf"><label class="elio-urlw elio-hbsuch">${sv('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>')}<input class="elio-url" id="${id}" value="${esc0(q)}" placeholder="${buch==="normen"?"In Normen suchen":"Im Handbuch suchen"}" autocomplete="off" spellcheck="false"></label>
      <button class="elio-kb2${v!=="inhalt"?" an":""}" data-act="buchAnsicht" data-b="${b}" data-v="reihen" title="Kacheln" aria-pressed="${v!=="inhalt"}">${ic("reihen")}</button><button class="elio-kb2${v==="inhalt"?" an":""}" data-act="buchAnsicht" data-b="${b}" data-v="inhalt" title="Inhaltsverzeichnis" aria-pressed="${v==="inhalt"}">${ic("inhalt")}</button>${wk}</div>`; }
  const elioHbKapT=(buch,k)=>{ try{ const K=buch==="normen"?NR_KAPITEL:HB_KAPITEL; return (K.find(([x])=>x===k)||[,""])[1]||"Kapitel"; }catch(e){ return "Kapitel"; } };
  /* Klicks in der App-Ansicht selbst erledigen (Max 11.12.2026): Die Übersicht lässt Klicks im Elio-Bereich nicht bis zu ihren
     eigenen Handlern durch – deshalb fängt Elio sie ganz vorne (window, Capture) ab: Artikel und Kapitel öffnen sich im Reiter,
     Filter, Ansicht und Inhaltsverzeichnis setzt Elio im Zustand der App und zeichnet neu. Suche schreibt direkt in HB_Q/NR_Q. */
  function elioHbNeu(w){ const b0=document.querySelector(".elio-hbbuch"), sc=b0?b0.scrollTop:0; elioSeiteFill(); const n=document.querySelector(".elio-hbbuch"); if(n) n.scrollTop=sc; }
  function elioHbBuchBinden(){ if(ELIO._hbWin) return; ELIO._hbWin=1;
    addEventListener("click",e=>{ const w=e.target.closest&&e.target.closest(".elio-hbbuch,.elio-hbkopf"); if(!w) return; const el=e.target.closest("[data-act]"); if(!el||!w.contains(el)) return;
      const act=el.dataset.act, r=elioHbAkt(); if(!r) return; e.stopPropagation(); e.preventDefault();
      try{
        if(act==="hbAuf"||act==="nrAuf"){ const a=elioHbFind(el.dataset.id,act==="nrAuf"?"normen":"handbuch"); if(!a) return; r.aid=a.id; r.titel=a.titel; r.key=elioHbTyp(a.buch)+"-"+a.id; elioSeiteFill(); return; }
        if(act==="buchKap"){ r.kap=el.dataset.k; elioSeiteFill(); return; }
        if(act==="hbFilter") HB_F=el.dataset.v;
        else if(act==="nrFam") NR_F=el.dataset.k||"";
        else if(act==="buchAnsicht"){ try{ localStorage.setItem("irrgang_buchansicht|"+el.dataset.b,el.dataset.v); }catch(_){} }
        else if(act==="buchToc"){ const b=el.dataset.b,k=el.dataset.k; BUCH_AUF[b]=BUCH_AUF[b]===k?null:k; }
        else if(act==="buchSprung"){ const x=document.querySelector(".elio-hbbuch #buchsec-"+el.dataset.k); if(x) x.scrollIntoView({block:"start",behavior:"smooth"}); return; }
        else return;
      }catch(_){ return; }
      elioHbNeu(w); },true);
    addEventListener("input",e=>{ const i=e.target; if(!i||(i.id!=="hbQ"&&i.id!=="nrQ")||!i.closest||!i.closest(".elio-hbbuch,.elio-hbkopf")) return; e.stopPropagation();
      try{ if(i.id==="hbQ") HB_Q=i.value; else NR_Q=i.value; }catch(_){}
      const pos=i.selectionStart; elioSeiteFill(); const n=document.querySelector(".elio-hbkopf #"+i.id); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(_){} } },true);
    addEventListener("keydown",e=>{ if(e.key!=="Enter"||!e.target.closest) return; const el=e.target.closest('.elio-hbbuch [data-act="hbAuf"],.elio-hbbuch [data-act="nrAuf"]'); if(el){ e.preventDefault(); e.stopPropagation(); el.click(); } },true); }
  elioHbBuchModul("handbuch",71,"#E11D2F",ELIO_HBGLYPH);
  elioHbBuchModul("normen",70,"#0891B2",ELIO_NRGLYPH);
  /* Quelle unter einer Antwort im Seitenbereich öffnen (PC-Fenster); mobil bleibt der Leser */
  function elioHbOeffnen(id,buch){ const a=elioArtikel().find(x=>String(x.id)===String(id)); if(!a) return false;
    const typ=elioHbTyp(a.buch); elioSeiteAuf({typ,titel:a.titel,aid:a.id,key:typ+"-"+a.id}); return true; }
