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
