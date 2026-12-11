  /* Elio-Modul Berichtsheft – nur für Azubis (Max 11.12.2026). Platzhalter: der Seitenbereich steht schon,
     schreiben kann Elio die Berichte erst, wenn ERP (SCC) und nexilo angebunden sind – Plan in docs/elio.md. Stil: berichtsheft.css */
  const ELIO_BHGLYPH='<svg viewBox="0 0 20 20" fill="none"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="1.55" d="M5.2 2.85H15.75Q17.1 2.85 17.1 4.2V16Q17.1 17.2 15.9 17.2H5.2A2.3 2.3 0 0 1 2.9 14.9V5.15A2.3 2.3 0 0 1 5.2 2.85ZM6.15 3V17"/><path stroke-width="1.45" d="M9 7.2h5M9 10h5M9 12.8h3"/></g></svg>';
  /* Azubi = Stufe „Azubi“ in der Mitarbeiterliste (maStufe aus profil.js); nach Ausbildungsende automatisch nicht mehr */
  function elioIstAzubi(){ try{ const mail=String((elioMe()||{}).mail||"").toLowerCase(); if(!mail||typeof team!=="function"||typeof maStufe!=="function") return false;
      const m=team().find(x=>String(x.mail||"").toLowerCase()===mail); return !!m&&maStufe(m).k==="azubi"; }catch(e){ return false; } }
  elioModul({ art:"berichtsheft", reihe:72, ausgabe:false, name:"Berichtsheft", farbe:"#CA8A04", glyph:ELIO_BHGLYPH, sichtbar:()=>elioIstAzubi()||elioEntw(),
    reiter:{ typ:"bh", neu:"bhneu", farbe:"#CA8A04",
      html:()=>`<div class="elio-rbar"><b class="elio-rt">Berichtsheft</b><span class="elio-sp"></span></div>
        <div class="elio-sleer elio-bhleer">${fi(ELIO_BHGLYPH)}<b>Berichtsheft kommt bald</b>
          <p>Hier schreibt Elio später deine Tagesberichte und den Zusatzbericht der Woche – in deinem Stil, mit Datum, KW und Titel zum Kopieren für Ezubis.</p>
          <p>Freigeschaltet wird es, sobald die Warenwirtschaft und nexilo angebunden sind. Dann weiß Elio, wo du an welchem Tag warst.</p></div>`,
      laden:r=>({typ:"bh",titel:"Berichtsheft"}),
      aktionen:{ bhneu:()=>{ elioDMenuZu(); elioSeiteAuf({typ:"bh",titel:"Berichtsheft",key:"bh"}); } } } });
