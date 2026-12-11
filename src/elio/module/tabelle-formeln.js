  /* ---- Formel-Hilfe der Tabelle (Max 11.12.2026: „Hilfeblock, wo man die Formeln und Funktionen versteht“) ----
     1. Beim Tippen einer Formel (oben im fx-Feld oder direkt in der Zelle): passende Funktionen mit kurzer Erklärung,
        in der Klammer die Schreibweise mit der gerade gefragten Angabe fett.
     2. Klick auf „fx“: Hilfe-Fenster mit Grundlagen, Beispiel Preisliste, allen Funktionen zum Einfügen und „Elio erklären lassen“.
     Nur deutsche Funktionsnamen mit ; – so rechnet der Rechenkern (IronCalc, Sprache de) und so kennt man es aus Excel. */
  const ELIO_FX=[
    ["Rechnen","SUMME","Zahl1; Zahl2; …","Addiert Zahlen – meist einen ganzen Bereich.","=SUMME(D2:D10)"],
    ["Rechnen","SUMMENPRODUKT","Bereich1; Bereich2","Rechnet Zeile für Zeile Bereich1 × Bereich2 und addiert alles, z. B. Menge × Einzelpreis.","=SUMMENPRODUKT(B2:B10;C2:C10)"],
    ["Rechnen","PRODUKT","Zahl1; Zahl2; …","Multipliziert alle Zahlen.","=PRODUKT(B2;C2)"],
    ["Rechnen","MITTELWERT","Zahl1; Zahl2; …","Durchschnitt der Zahlen.","=MITTELWERT(D2:D10)"],
    ["Rechnen","MIN","Zahl1; Zahl2; …","Kleinste Zahl.","=MIN(D2:D10)"],
    ["Rechnen","MAX","Zahl1; Zahl2; …","Größte Zahl.","=MAX(D2:D10)"],
    ["Rechnen","RUNDEN","Zahl; Stellen","Rundet kaufmännisch auf die Anzahl Nachkommastellen.","=RUNDEN(D2*1,19;2)"],
    ["Rechnen","AUFRUNDEN","Zahl; Stellen","Rundet immer auf.","=AUFRUNDEN(B2;0)"],
    ["Rechnen","ABRUNDEN","Zahl; Stellen","Rundet immer ab.","=ABRUNDEN(B2;0)"],
    ["Rechnen","ABS","Zahl","Betrag ohne Vorzeichen.","=ABS(D2-C2)"],
    ["Rechnen","WURZEL","Zahl","Quadratwurzel.","=WURZEL(B2)"],
    ["Rechnen","POTENZ","Zahl; Hochzahl","Zahl hoch Hochzahl (wie Zahl^Hochzahl).","=POTENZ(B2;2)"],
    ["Zählen","ANZAHL","Wert1; Wert2; …","Zählt die Zellen mit Zahlen.","=ANZAHL(D2:D10)"],
    ["Zählen","ANZAHL2","Wert1; Wert2; …","Zählt alle Zellen, die nicht leer sind.","=ANZAHL2(A2:A10)"],
    ["Zählen","ZÄHLENWENN","Bereich; Suchkriterium","Zählt die Zellen, die zum Kriterium passen.","=ZÄHLENWENN(E2:E20;\"Mangel\")"],
    ["Zählen","SUMMEWENN","Bereich; Suchkriterium; Summe_Bereich","Addiert nur die Zeilen, die zum Kriterium passen.","=SUMMEWENN(A2:A20;\"Material\";D2:D20)"],
    ["Prüfen","WENN","Prüfung; Dann_Wert; Sonst_Wert","Wenn die Prüfung stimmt, kommt Dann_Wert, sonst Sonst_Wert.","=WENN(D2<1;\"zu niedrig\";\"i. O.\")"],
    ["Prüfen","UND","Prüfung1; Prüfung2; …","WAHR, wenn alle Prüfungen stimmen.","=UND(D2>=1;E2=\"Geprüft\")"],
    ["Prüfen","ODER","Prüfung1; Prüfung2; …","WAHR, wenn mindestens eine Prüfung stimmt.","=ODER(D2<1;E2=\"Mangel\")"],
    ["Prüfen","WENNFEHLER","Wert; Wert_bei_Fehler","Zeigt statt eines Fehlers (z. B. #DIV/0!) den Ersatzwert.","=WENNFEHLER(D2/C2;0)"],
    ["Suchen","SVERWEIS","Suchwert; Tabelle; Spalte; FALSCH","Sucht den Wert in der ersten Spalte der Tabelle und gibt die Zelle aus Spalte Nr. … zurück. FALSCH = genau suchen.","=SVERWEIS(A2;Preise!A:B;2;FALSCH)"],
    ["Suchen","XVERWEIS","Suchwert; Suchbereich; Ergebnisbereich","Wie SVERWEIS, nur einfacher: sucht im einen Bereich, gibt aus dem anderen zurück.","=XVERWEIS(A2;Preise!A:A;Preise!B:B)"],
    ["Datum","HEUTE","","Das heutige Datum.","=HEUTE()"],
    ["Datum","JETZT","","Datum und Uhrzeit jetzt.","=JETZT()"],
    ["Datum","NETTOARBEITSTAGE","Anfang; Ende","Arbeitstage (Mo–Fr) zwischen zwei Daten.","=NETTOARBEITSTAGE(B2;C2)"],
    ["Text","VERKETTEN","Text1; Text2; …","Hängt Texte aneinander (geht auch mit &).","=VERKETTEN(A2;\" \";B2)"],
    ["Text","LÄNGE","Text","Anzahl Zeichen.","=LÄNGE(A2)"],
    ["Text","GROSS","Text","Alles in Großbuchstaben.","=GROSS(A2)"]];
  const elioFxFn=n=>ELIO_FX.find(f=>f[1]===String(n||"").toUpperCase());
  /* Wo steht der Cursor? → angefangener Funktionsname (für Vorschläge) oder offene Funktion mit Nr. der Angabe (für den Hinweis) */
  function elioFxStelle(t,pos){ const s=String(t).slice(0,pos); if(s.trim()[0]!=="=") return null;
    const m=/(?:^\s*=|[=+\-*/^&;(<>:\s])([A-Za-zÄÖÜäöü][A-Za-zÄÖÜäöü0-9.]*)$/.exec(s);
    if(m&&!/\d/.test(m[1])){ const q=m[1].toUpperCase(), L=ELIO_FX.filter(f=>f[1].startsWith(q)&&f[1]!==q).slice(0,7); if(L.length) return {vor:L,wort:m[1]}; }
    const st=[]; let inS=false, i=0;
    for(;i<s.length;i++){ const c=s[i]; if(c==='"'){ inS=!inS; continue; } if(inS) continue;
      if(c==="("){ const n=/([A-Za-zÄÖÜäöü][A-Za-zÄÖÜäöü0-9.]*)\s*$/.exec(s.slice(0,i)); st.push({n:n?n[1].toUpperCase():"",a:0}); }
      else if(c===")") st.pop(); else if(c===";"&&st.length) st[st.length-1].a++; }
    for(let k=st.length-1;k>=0;k--){ const f=elioFxFn(st[k].n); if(f) return {fn:f,arg:st[k].a}; } return null; }
  function elioFxSyntax(f,arg){ const A=f[2]?f[2].split("; "):[];
    return `<b>${f[1]}</b>(${A.map((a,i)=>i===arg||(a==="…"&&arg>=i)?`<u>${esc0(a)}</u>`:esc0(a)).join("; ")})`; }
  /* schwebende Liste unter dem Eingabefeld */
  function elioFxBox(){ let b=document.getElementById("elio-tbfh"); if(!b){ b=document.createElement("div"); b.id="elio-tbfh"; b.className="elio-tbfh"; (document.getElementById("elio-root")||document.body).appendChild(b);
      b.addEventListener("mousedown",e=>{ e.preventDefault(); const t=e.target.closest("[data-fxw]"); if(t&&b._inp) elioFxEinsetzen(b._inp,t.dataset.fxw); }); } return b; }
  function elioFxZu(){ const b=document.getElementById("elio-tbfh"); if(b){ b.classList.remove("an"); b._L=null; } }
  function elioFxZeigen(inp){ const b=elioFxBox(), S=elioFxStelle(inp.value,inp.selectionStart==null?inp.value.length:inp.selectionStart); b._inp=inp;
    if(!S||document.activeElement!==inp){ elioFxZu(); return; }
    if(S.vor){ b._L=S.vor; b._i=Math.min(b._i||0,S.vor.length-1); if(b._wort!==S.wort){ b._i=0; b._wort=S.wort; }
      b.innerHTML=S.vor.map((f,i)=>`<button type="button" class="elio-tbfhz${i===b._i?" akt":""}" data-fxw="${f[1]}"><b>${f[1]}</b><span>${esc0(f[3])}</span></button>`).join("")+`<div class="elio-tbfhf">Tab übernimmt · Klick auf fx zeigt alle Funktionen</div>`; }
    else { b._L=null; b.innerHTML=`<div class="elio-tbfhs">${elioFxSyntax(S.fn,S.arg)}</div><div class="elio-tbfhe">${esc0(S.fn[3])}</div><div class="elio-tbfhb">Beispiel: <code>${esc0(S.fn[4])}</code></div>`; }
    const r=inp.getBoundingClientRect(); b.style.left=Math.max(8,Math.min(r.left,innerWidth-340))+"px"; b.style.top=(r.bottom+4)+"px"; b.classList.add("an");
    const h=b.offsetHeight; if(r.bottom+4+h>innerHeight-8) b.style.top=Math.max(8,r.top-4-h)+"px"; }
  function elioFxEinsetzen(inp,n){ const p=inp.selectionStart==null?inp.value.length:inp.selectionStart, s=inp.value.slice(0,p), m=/([A-Za-zÄÖÜäöü][A-Za-zÄÖÜäöü0-9.]*)$/.exec(s);
    const vor=m?s.slice(0,-m[1].length):s, f=elioFxFn(n), neu=vor+n+"("+(f&&!f[2]?")":""); inp.value=neu+inp.value.slice(p); inp.setSelectionRange(neu.length,neu.length); inp.focus(); elioFxZeigen(inp); }
  /* an fx-Feld und Zellen-Eingabe hängen; die Pfeil-/Tab-Tasten gehören der Liste, solange sie offen ist */
  function elioFxAn(inp){ if(!inp||inp._fx) return; inp._fx=1; const neu=()=>elioFxZeigen(inp);
    inp.addEventListener("input",neu); inp.addEventListener("click",neu); inp.addEventListener("keyup",e=>{ if(/^Arrow(Left|Right)$|^Home$|^End$/.test(e.key)) neu(); });
    inp.addEventListener("blur",()=>setTimeout(elioFxZu,80));
    inp.addEventListener("keydown",e=>{ const b=document.getElementById("elio-tbfh"); if(!b||!b.classList.contains("an")) return;
      if(e.key==="Escape"){ e.preventDefault(); e.stopImmediatePropagation(); elioFxZu(); return; }
      if(!b._L) return;
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); e.stopImmediatePropagation(); b._i=(b._i+(e.key==="ArrowDown"?1:b._L.length-1))%b._L.length; elioFxZeigen(inp); return; }
      if(e.key==="Tab"||e.key==="Enter"){ e.preventDefault(); e.stopImmediatePropagation(); elioFxEinsetzen(inp,b._L[b._i][1]); } },true); }
  /* Hilfe-Fenster am „fx“ */
  function elioFxHilfeHTML(x){ const S=ELIO.tbSel||{r:0,c:0}, roh=String((elioTbZ(x)[S.r]||[])[S.c]||""), ref=elioSpalte(S.c)+(S.r+1), G=[...new Set(ELIO_FX.map(f=>f[0]))];
    const bsp=[["A","B","C","D"],["Artikel","Menge","Einzelpreis","Gesamt"],["Kabel NYM 3×1,5","50","0,82 €","=B2*C2"],["Steckdose","12","4,90 €","=B3*C3"],["","","Netto","=SUMME(D2:D3)"],["","","MwSt 19 %","=D4*19%"],["","","Brutto","=D4+D5"]];
    return `<div class="elio-mkopf">Formeln</div><div class="elio-tbfxs">${(window.__appIcon||(()=>""))("search")}<input id="elio-tbfxq" type="search" placeholder="Funktion suchen, z. B. runden" autocomplete="off"></div>
      ${roh.trim()[0]==="="?`<button class="elio-mi elio-tbfxel" data-p="fxerkl" data-v="">${sv('<path d="M21 12a8.5 8.5 0 0 1-12.3 7.6L4 21l1.4-4.5A8.5 8.5 0 1 1 21 12z"/>')}<span>Formel in ${ref} von Elio erklären lassen</span></button>`:""}
      <div class="elio-tbfxg" id="elio-tbfxg">
      <div class="elio-tbfxk">So geht's</div>
      <ul class="elio-tbfxl"><li>Eine Formel beginnt immer mit <code>=</code>.</li><li><code>B2</code> ist eine Zelle, <code>B2:B10</code> ein Bereich von B2 bis B10.</li>
        <li>Rechnen mit <code>+ - * /</code>, Prozent mit <code>%</code>: <code>=B2*19%</code>.</li><li>Angaben in der Klammer trennt <code>;</code>, Kommazahlen schreibt man mit <code>,</code>.</li>
        <li><code>$</code> hält einen Bezug fest, wenn man die Formel kopiert: <code>=B2*$F$1</code>.</li><li>Anderes Blatt: <code>Preise!B2</code>.</li></ul>
      <div class="elio-tbfxk">Beispiel Preisliste</div>
      <table class="elio-tbfxt">${bsp.map((z,i)=>`<tr>${i?`<th>${i}</th>`:"<th></th>"}${z.map(v=>i?`<td${/^=/.test(v)?' class="f"':""}>${esc0(v)}</td>`:`<th>${v}</th>`).join("")}</tr>`).join("")}</table>
      <p class="elio-tbfxp">Gesamt = Menge × Einzelpreis, darunter Summe, MwSt und Brutto. Ohne Spalte D geht es in einer Zelle: <code>=SUMMENPRODUKT(B2:B3;C2:C3)</code>. Auf Cent runden: <code>=RUNDEN(D4*1,19;2)</code>.</p>
      ${G.map(g=>`<div class="elio-tbfxk">${g}</div>`+ELIO_FX.filter(f=>f[0]===g).map(f=>`<button class="elio-mi elio-tbfxf" data-p="fxfn" data-v="${f[1]}" data-such="${esc0((f[1]+" "+f[3]).toLowerCase())}"><span><em><b>${f[1]}</b>(${esc0(f[2])})</em><small>${esc0(f[3])}</small><code>${esc0(f[4])}</code></span></button>`).join("")).join("")}
      </div>`; }
  function elioFxHilfe(x){ const a=document.getElementById("elio-tbfxb"); if(!a) return; ELIO._frei={key:"tbfxh",html:elioFxHilfeHTML(x)}; elioDMenu("tbfxh",a);
    const q=document.getElementById("elio-tbfxq"); if(!q) return; q.addEventListener("input",()=>{ const s=q.value.trim().toLowerCase(), g=document.getElementById("elio-tbfxg"); if(!g) return;
      g.classList.toggle("sucht",!!s); g.querySelectorAll(".elio-tbfxf").forEach(b=>{ b.hidden=!!s&&!b.dataset.such.includes(s); }); }); }
  /* Funktion aus der Hilfe in die markierte Zelle: oben ins fx-Feld */
  function elioFxNimm(x,n){ const fx=document.getElementById("elio-tbfx"); if(!fx) return; const f=elioFxFn(n);
    /* leer, kein Formel oder fertige Formel → neu anfangen; endet sie auf ein Rechenzeichen, ( oder ; → anhängen */
    const v=fx.value.trim(); if(v[0]!=="="||!/[=+\-*/(;&<>^]$/.test(v)) fx.value="="; fx.focus();
    const neu=fx.value+n+"("+(f&&!f[2]?")":""); fx.value=neu; fx.setSelectionRange(neu.length,neu.length); elioFxZeigen(fx); }
  function elioFxErklaeren(x){ const b=elioTbBereich(x); elioTbFragen(x,"Erklär mir bitte Schritt für Schritt, was diese Formel rechnet – einfach, ohne Fachwörter.",{r0:b.r0,c0:b.c0,r1:b.r0,c1:b.c0}); }
