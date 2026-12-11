  /* Elio-Modul Daten – Diagramme (Balken, Linie, Kreis) aus Werten oder einer Tabelle. Teile: elioDtSvg (Zeichnen), elioDtHTML/elioDtNach, PNG-Export, elioDtZuTabelle.
     Wird von tools/build.py an seinem Platzhalter in src/elio.js eingesetzt (gleicher Gültigkeitsbereich). Stil: daten.css */
  /* ---------- Daten (Diagramm) ---------- */
  const ELIO_DFARBEN=["#2563EB","#E5484D","#15A34A","#EA580C","#7C3AED","#0891B2","#DB2777","#CA8A04"];
  function elioDtSvg(d,breite,hoehe){ const B=d.beschriftungen||[], R=(d.reihen||[]).filter(x=>x&&Array.isArray(x.werte)), typ=d.typ||"balken", E=d.einheit?` ${d.einheit}`:"";
    const W=breite||640, H=hoehe||360, tx=(x,y,s,o)=>`<text x="${x}" y="${y}" ${o||""}>${esc0(s)}</text>`;
    if(!R.length||!R.some(x=>x.werte.length)) return `<svg viewBox="0 0 ${W} ${H}" class="elio-dsvg"><text x="${W/2}" y="${H/2}" text-anchor="middle" class="leer">Noch keine Daten – Elio bitten oder aus einer Tabelle erzeugen</text></svg>`;
    if(typ==="kreis"){ const v=R[0].werte.map(x=>Math.max(0,+x||0)), sum=v.reduce((a,b)=>a+b,0)||1, cx=Math.min(W*0.32,H/2+20), cy=H/2, ra=Math.min(H/2-16,W*0.28); let a=-Math.PI/2, s="";
      v.forEach((x,i)=>{ const w=x/sum*Math.PI*2, a2=a+w, gr=w>Math.PI?1:0, f=ELIO_DFARBEN[i%ELIO_DFARBEN.length];
        s+=v.length===1||w>=Math.PI*2-1e-6?`<circle cx="${cx}" cy="${cy}" r="${ra}" fill="${f}"><title>${esc0(B[i]||"")}: ${elioZahlText(x)}${esc0(E)}</title></circle>`
          :`<path d="M${cx} ${cy}L${cx+ra*Math.cos(a)} ${cy+ra*Math.sin(a)}A${ra} ${ra} 0 ${gr} 1 ${cx+ra*Math.cos(a2)} ${cy+ra*Math.sin(a2)}Z" fill="${f}" stroke="var(--dsvg-bg,#fff)" stroke-width="2"><title>${esc0(B[i]||"")}: ${elioZahlText(x)}${esc0(E)}</title></path>`; a=a2; });
      const lx=cx+ra+28; v.slice(0,14).forEach((x,i)=>{ const y=cy-Math.min(v.length,14)*11+i*22+8; s+=`<rect x="${lx}" y="${y-9}" width="12" height="12" rx="3" fill="${ELIO_DFARBEN[i%ELIO_DFARBEN.length]}"/>`+tx(lx+18,y+1,`${B[i]||"–"}  ${elioZahlText(x)}${E} (${elioZahlText(Math.round(x/sum*1000)/10)} %)`,'class="lg"'); });
      return `<svg viewBox="0 0 ${W} ${H}" class="elio-dsvg">${s}</svg>`; }
    const alle=R.flatMap(x=>x.werte.map(v=>+v||0)); let mn=Math.min(0,...alle), mx=Math.max(0,...alle); if(mx===mn) mx=mn+1;
    const roh=(mx-mn)/5, p=Math.pow(10,Math.floor(Math.log10(roh))), st=[1,2,2.5,5,10].map(k=>k*p).find(k=>k>=roh)||roh; mn=Math.floor(mn/st)*st; mx=Math.ceil(mx/st)*st;
    const leg=R.length>1?24:0, L=58, T=14+leg, Rr=16, U=40, pw=W-L-Rr, ph=H-T-U, y=v=>T+ph-(v-mn)/(mx-mn)*ph, n=Math.max(...R.map(x=>x.werte.length),B.length), sx=pw/Math.max(1,n);
    let s=""; for(let v=mn;v<=mx+st/2;v+=st){ const yy=y(v); s+=`<line x1="${L}" x2="${W-Rr}" y1="${yy}" y2="${yy}" class="gl${Math.abs(v)<st/1e6?" null":""}"/>`+tx(L-8,yy+4,elioZahlText(Math.round(v*1e9)/1e9),'text-anchor="end" class="ax"'); }
    const jede=Math.max(1,Math.ceil(n/Math.max(1,Math.floor(pw/64))));
    for(let i=0;i<n;i+=jede){ const lb=String(B[i]==null?"":B[i]); s+=tx(L+sx*i+sx/2,T+ph+18,lb.length>12?lb.slice(0,11)+"…":lb,'text-anchor="middle" class="ax"'); }
    if(typ==="linie") R.forEach((r,k)=>{ const f=ELIO_DFARBEN[k%ELIO_DFARBEN.length], P=r.werte.map((v,i)=>[L+sx*i+sx/2,y(+v||0)]);
      s+=`<polyline points="${P.map(q=>q.join(",")).join(" ")}" fill="none" stroke="${f}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`+P.map((q,i)=>`<circle cx="${q[0]}" cy="${q[1]}" r="3.5" fill="${f}"><title>${esc0(r.name||"")} · ${esc0(B[i]||"")}: ${elioZahlText(+r.werte[i]||0)}${esc0(E)}</title></circle>`).join(""); });
    else { const gw=sx*0.72, bw=gw/R.length; R.forEach((r,k)=>{ const f=ELIO_DFARBEN[k%ELIO_DFARBEN.length]; r.werte.forEach((v,i)=>{ const x0=L+sx*i+(sx-gw)/2+k*bw, a=y(Math.max(0,+v||0)), b=y(Math.min(0,+v||0));
        s+=`<rect x="${x0+1}" y="${a}" width="${Math.max(1,bw-2)}" height="${Math.max(0.5,b-a)}" rx="${Math.min(4,bw/4)}" fill="${f}"><title>${esc0(r.name||"")} · ${esc0(B[i]||"")}: ${elioZahlText(+v||0)}${esc0(E)}</title></rect>`; }); }); }
    if(leg){ let lx=L; R.forEach((r,k)=>{ s+=`<rect x="${lx}" y="6" width="12" height="12" rx="3" fill="${ELIO_DFARBEN[k%ELIO_DFARBEN.length]}"/>`+tx(lx+17,16,r.name||("Reihe "+(k+1)),'class="lg"'); lx+=34+String(r.name||"Reihe 0").length*7; }); }
    if(d.einheit) s+=tx(8,T-4,d.einheit,'class="ax"');
    return `<svg viewBox="0 0 ${W} ${H}" class="elio-dsvg">${s}</svg>`; }
  /* Diagramm mit Tabelle als Quelle: Werte immer frisch aus der Tabelle */
  function elioDtDaten(r){ const d=r.inhalt||{}, q=d.quelle&&elioAusGet(d.quelle); if(!q||q.art!=="tabelle") return d; return Object.assign({},d,elioTbDiagrammDaten(q)||{beschriftungen:[],reihen:[]}); }
  function elioAusNeuZeichnen(id){ const s=document.querySelector("#elio-seite .elio-sinhalt"); if(s&&ELIO._ausAkt===id){ s.dataset.mount=""; elioSeiteFill(); } }
  function elioDtHTML(r){ const d=elioDtDaten(r), t=d.typ||"balken", q=d.quelle&&elioAusGet(d.quelle), B=d.beschriftungen||[], R=d.reihen||[], hat=R.some(x=>x.werte&&x.werte.length), n=elioArtNeu("daten");
    const tab=R.length?`<div class="elio-dtab"><table><thead><tr><th></th>${R.map(x=>`<th>${esc0(x.name||"")}</th>`).join("")}</tr></thead><tbody>${Array.from({length:Math.max(B.length,...R.map(x=>x.werte.length))},(_,i)=>`<tr><td>${esc0(B[i]==null?"":B[i])}</td>${R.map(x=>`<td class="z">${x.werte[i]==null?"":elioZahlText(+x.werte[i])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:"";
    const inh=hat?`<div class="elio-dtc" id="elio-dtc">${elioDtSvg(d)}</div>${q?`<p class="elio-dthin">Die Werte kommen aus der Tabelle „${esc0(q.titel)}“ – Änderungen dort erscheinen hier automatisch.</p>`:tab}`
      :`<div class="elio-dtleer">${elioKachel(n[1],fi(n[2]))}<b>${q?"In der Tabelle stehen noch keine Zahlen":"Noch keine Daten"}</b><p>${q?`Trag in „${esc0(q.titel)}“ links die Bezeichnungen und daneben die Zahlen ein – das Diagramm zeichnet sich dann selbst.`:"Wähle eine Tabelle als Datenquelle, trag die Werte in eine neue Tabelle ein oder bitte Elio, ein Diagramm zu machen."}</p>
        <div class="elio-dtlk">${q?`<button class="elio-akn" data-elio="dttab">${sv(I_TAB)}<span>Tabelle öffnen</span></button>`:`<button class="elio-akn" data-elio="pmenu" data-m="dtq">${sv(I_TAB)}<span>Tabelle wählen</span></button><button class="elio-akn" data-p="dtwerte">${PLUS}<span>Werte eingeben</span></button>`}</div></div>`;
    return elioAusKopf(r,(q?elioAKn("dttab","Verknüpfte Tabelle öffnen",I_TAB,"Tabelle"):hat?elioAKn("dttab","Werte als Tabelle bearbeiten",I_TAB,"Tabelle"):"")+(hat?elioAKn("dtsvg","Als Bild herunterladen",I_DL,"Bild"):""))+
      `<div class="elio-dtw">${inh}</div>`+elioPille(elioPk("typ","balken","","Balkendiagramm","Balken",t==="balken"?"akt":"")+elioPk("typ","linie","","Liniendiagramm","Linie",t==="linie"?"akt":"")+elioPk("typ","kreis","","Kreisdiagramm","Kreis",t==="kreis"?"akt":"")+ELIO_PTR+elioPm("dtq",I_TAB,"Datenquelle")); }
  function elioDtNach(){}
  function elioDtPng(r){ const svg=elioDtSvg(elioDtDaten(r),1280,720).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" ')
      .replace(/<svg([^>]*)>/,'<svg$1><style>text{font:22px Arial,sans-serif;fill:#4A4D55}.lg{fill:#1b1b1f}.gl{stroke:#E3E5EA}.gl.null{stroke:#9AA0AA}</style><rect width="1280" height="720" fill="#fff"/>');
    const im=new Image(); im.onload=()=>{ const c=document.createElement("canvas"); c.width=1280; c.height=720; c.getContext("2d").drawImage(im,0,0); c.toBlob(b=>b&&elioDownload(b,elioDateiname(r.titel)+".png"),"image/png"); };
    im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg); }
  function elioDtZuTabelle(r){ const d=r.inhalt||{}; if(d.quelle&&elioAusGet(d.quelle)){ elioAusOeffnen(d.quelle); return; }
    const B=d.beschriftungen||[], R=d.reihen||[], n=Math.max(B.length,...R.map(x=>x.werte.length),0);
    const t=elioAusNeu("tabelle",r.titel.replace(/^Diagramm: /,"")+" – Werte",{zeilen:[["",...R.map(x=>x.name||"")],...Array.from({length:n},(_,i)=>[String(B[i]==null?"":B[i]),...R.map(x=>x.werte[i]==null?"":elioZahlText(+x.werte[i]))])]},false);
    r.inhalt=Object.assign({},d,{quelle:t.id}); elioAusSpeichern(r); elioAusOeffnen(t.id); }
  /* ---- Anmeldung im Baukasten ---- */
  elioModul({ art:"daten", reihe:30, ausgabe:true, name:"Daten", mehrzahl:"Daten", farbe:"#E5484D",
    glyph:"M8.42 3.00L11.25 2.93L11.75 3.07L12.02 3.25L12.75 4.12L12.90 4.50L12.90 5.25L13.00 5.55L13.25 5.77L13.62 5.89L15.50 5.92L16.12 6.16L16.90 7.00L17.14 7.62L17.12 15.50L16.98 15.88L16.37 16.62L16.00 16.92L15.50 17.08L4.50 17.08L3.88 16.84L3.10 16.00L2.86 15.38L2.88 10.50L3.02 10.12L3.63 9.38L4.00 9.09L4.62 8.90L6.38 8.87L6.75 8.72L6.96 8.50L7.07 8.12L7.08 4.62L7.26 4.12L8.00 3.23L8.38 3.01ZM9.50 4.23L9.12 4.42L8.92 4.62L8.79 5.00L8.69 15.12L8.78 15.38L8.88 15.50L9.25 15.70L10.00 15.82L10.62 15.74L11.00 15.58L11.22 15.38L11.31 15.12L11.22 5.00L11.08 4.62L10.75 4.34L10.25 4.18L9.62 4.20ZM13.62 7.23L13.25 7.41L13.09 7.62L13.02 8.00L13.01 15.12L13.08 15.38L13.29 15.62L13.62 15.77L14.38 15.79L15.12 15.60L15.42 15.38L15.52 15.12L15.52 7.88L15.38 7.57L15.00 7.35L14.12 7.19L13.75 7.20ZM5.38 10.25L4.88 10.40L4.58 10.62L4.48 10.88L4.48 15.12L4.62 15.43L5.00 15.65L5.88 15.81L6.50 15.73L6.75 15.59L6.92 15.37L6.99 15.00L6.97 10.88L6.84 10.50L6.62 10.32L6.25 10.20L5.50 10.23Z",
    slash:[{reihe:30,eintrag:()=>["daten","Daten","Diagramm oder Dashboard aus Zahlen oder einer Tabelle",()=>elioKachel(elioArtNeu("daten")[1],fi(elioArtNeu("daten")[2])),{elio:"ausneu",art:"daten"},"diagramm dashboard chart grafik"]}],
    leer:()=>({typ:"balken",beschriftungen:[],reihen:[],einheit:""}),
    html:elioDtHTML, nach:elioDtNach,
    menues:{
      dtq:()=>{ const T=Object.values(elioAusAlle()).filter(x=>x.art==="tabelle").sort((a,b)=>(b.chatId===ELIO.chatId)-(a.chatId===ELIO.chatId)||(b.zeit||0)-(a.zeit||0)).slice(0,12), n=elioArtNeu("tabelle");
      return `<div class="elio-mkopf">Daten aus Tabelle</div>`+(T.length?T.map(x=>`<button class="elio-mi" data-p="quelle" data-v="${esc0(x.id)}">${elioKachel(n[1],fi(n[2]))}<span>${esc0(x.titel)}</span></button>`).join(""):`<div class="elio-mleer">Noch keine Tabelle vorhanden</div>`)
        +`<div class="elio-mtr"></div>`+elioMenuPunkt("dtwerte","","Neue Tabelle für die Werte",PLUS.replace(/<svg[^>]*>|<\/svg>/g,"")); } },
    befehl:(r,p,v)=>{ if(p==="typ"||p==="quelle"){ r.inhalt=Object.assign({},r.inhalt,{[p]:v}); elioAusSpeichern(r); elioAusNeuZeichnen(r.id); }
      else if(p==="dtwerte"){ const t=elioAusNeu("tabelle",r.titel==="Unbenannt"?"Werte":r.titel.replace(/^Diagramm: /,"")+" – Werte",{zeilen:[["Bezeichnung","Wert"]]},false); r.inhalt=Object.assign({},r.inhalt,{quelle:t.id}); elioAusSpeichern(r); elioAusOeffnen(t.id); } },
    aktionen:{ dtsvg:elioDtPng, dttab:elioDtZuTabelle },
    elio:{ wofuer:"daten (Diagramm aus Zahlen)", liste:"Diagramme (daten)",
      felder:{ diagramm:{type:"object",description:"nur daten",properties:{typ:{type:"string",enum:["balken","linie","kreis"]},beschriftungen:{type:"array",items:{type:"string"}},reihen:{type:"array",items:{type:"object",properties:{name:{type:"string"},werte:{type:"array",items:{type:"number"}}},required:["werte"]}},einheit:{type:"string"}},required:["reihen"]} },
      aus:inp=>{ const d=inp.diagramm||{}; return {typ:["balken","linie","kreis"].includes(d.typ)?d.typ:"balken",beschriftungen:(d.beschriftungen||[]).map(String),reihen:(d.reihen||[]).map(x=>({name:String(x.name||""),werte:(x.werte||[]).map(v=>+v||0)})),einheit:String(d.einheit||"")}; },
      hat:inp=>!!inp.diagramm,
      kurz:x=>{ const i=x.inhalt||{}, d=elioDtDaten(x); return (i.quelle&&elioAusGet(i.quelle)?`(Werte kommen live aus Tabelle id=${i.quelle} – Werte dort ändern)\n`:"")+JSON.stringify({typ:d.typ,beschriftungen:d.beschriftungen,reihen:d.reihen,einheit:d.einheit}).slice(0,4000); } } });
