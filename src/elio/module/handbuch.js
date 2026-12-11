  /* Elio-Modul Nachschlagen – Betriebshandbuch und Normen & Vorschriften als Reiter im Seitenbereich (Max 11.12.2026:
     Quellen unter einer Antwort öffnen sich hier statt im Vollbild; „wie Dokumente, direkt in Elio“).
     Nur lesen. Ohne Artikel: Liste mit Suche, Klick öffnet den Artikel im selben Reiter. Stil: handbuch.css */
  const ELIO_HBGLYPH="M5 2h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM7 5v1.5h6V5zM7 8.5V10h6V8.5z";
  const elioHbBuch=b=>b==="normen"?"Normen und Vorschriften":"Betriebshandbuch";
  function elioHbListe(q){ q=String(q||"").trim().toLowerCase(); const A=elioArtikel().filter(a=>!q||(a.titel+" "+(a.norm||"")+" "+a.inhalt).toLowerCase().includes(q));
    if(!A.length) return `<p class="elio-hbleer">${q?"Nichts gefunden.":"Noch keine Artikel geladen – die kommen mit dem Abgleich der Übersicht."}</p>`;
    return ["handbuch","normen"].map(b=>{ const L=A.filter(a=>a.buch===b).sort((x,y)=>String(x.titel).localeCompare(String(y.titel),"de")); if(!L.length) return "";
      return `<div class="elio-hbsek">${elioHbBuch(b)}</div>`+L.map(a=>`<button class="elio-hbz" data-elio="hbart" data-id="${esc0(a.id)}"><span>${esc0(a.titel)}</span>${a.norm?`<small>${esc0(a.norm)}</small>`:""}</button>`).join(""); }).join(""); }
  /* Inhalt 1:1 wie in der Übersicht (Max 11.12.2026: „mit den Grafiken, 1:1 übertragen“): deren eigene Darstellung samt Schaubildern.
     Bearbeiten/Vorschläge bleiben in der App. Fenster ohne Handbuch-Code (aus EVSE usw. geöffnet): einfache Darstellung. */
  function elioHbInhalt(a){ try{ const f=a.buch==="normen"?(typeof nrArtikel==="function"?nrArtikel:null):(typeof hbArtikel==="function"?hbArtikel:null);
      if(f) return `<div class="elio-hbapp">${f(a.id)}</div>`; }catch(e){}
    return (a.norm?`<p class="elio-hbnorm">${esc0(a.norm)}</p>`:"")+(elioMd(a.inhalt)||"<p>Für diesen Artikel ist noch kein Text hinterlegt.</p>"); }
  const elioHbAkt=()=>(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt&&x.typ==="hb");
  elioModul({ art:"handbuch", reihe:70, ausgabe:false, name:"Nachschlagen", farbe:"#B45309", glyph:ELIO_HBGLYPH,
    reiter:{ typ:"hb", neu:"hbneu", farbe:"#B45309",
      html:r=>{ const a=r.aid&&elioArtikel().find(x=>String(x.id)===String(r.aid));
        if(a) return `<div class="elio-rbar"><button class="elio-kb2" data-elio="hbliste" title="Alle Artikel">${sv('<path d="M19 12H5M11 6l-6 6 6 6"/>')}</button><b class="elio-rt">${esc0(elioHbBuch(a.buch))}</b><span class="elio-sp"></span></div>
          <div class="elio-linh elio-hb"><h2 class="elio-hbt">${esc0(a.titel)}</h2>${elioHbInhalt(a)}</div>`;
        return `<div class="elio-rbar"><label class="elio-urlw elio-hbsuch">${sv('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>')}<input class="elio-url" id="elio-hbq" value="${esc0(r.q||"")}" placeholder="Handbuch und Normen durchsuchen" autocomplete="off" spellcheck="false"></label></div>
          <div class="elio-linh elio-hb" id="elio-hbl">${r.aid?`<p class="elio-hbleer">Dieser Artikel ist hier nicht mehr vorhanden.</p>`:""}${elioHbListe(r.q)}</div>`; },
      nach:()=>{ document.querySelectorAll(".elio-hbapp .hb-fuss,.elio-hbapp .hb-vor,.elio-hbapp .hb-entwurf").forEach(x=>x.remove());
        document.querySelectorAll(".elio-hbapp").forEach(w=>{ if(w._an) return; w._an=1; w.addEventListener("click",e=>{ if(e.target.closest&&e.target.closest('[data-act="hbCk"],[data-act="hbCkNeu"]')) setTimeout(()=>{ try{ elioSeiteFill(); }catch(_){} },60); }); });
        const i=document.getElementById("elio-hbq"); if(i&&!i._an){ i._an=1; i.addEventListener("input",()=>{ const r=elioHbAkt(); if(r) r.q=i.value; const l=document.getElementById("elio-hbl"); if(l) l.innerHTML=elioHbListe(i.value); }); } },
      laden:r=>({typ:"hb",titel:r.titel||"Nachschlagen",aid:r.aid||"",key:r.key||""}),
      aktionen:{
        hbneu:()=>{ elioDMenuZu(); elioSeiteAuf({typ:"hb",titel:"Nachschlagen",aid:""}); },
        hbart:t=>{ const r=elioHbAkt(), a=elioArtikel().find(x=>String(x.id)===String(t.dataset.id)); if(!r||!a) return; r.aid=a.id; r.titel=a.titel; r.key="hb-"+a.id; elioSeiteFill(); },
        hbliste:()=>{ const r=elioHbAkt(); if(!r) return; r.aid=""; r.titel="Nachschlagen"; r.key=""; elioSeiteFill(); } } } });
  /* Quelle unter einer Antwort im Seitenbereich öffnen (PC-Fenster); mobil bleibt der Leser */
  function elioHbOeffnen(id,buch){ const a=elioArtikel().find(x=>String(x.id)===String(id)); if(!a) return false;
    elioSeiteAuf({typ:"hb",titel:a.titel,aid:a.id,key:"hb-"+a.id}); return true; }
