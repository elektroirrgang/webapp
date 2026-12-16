  /* Elio-Modul Daten – Dashboard wie bei Claude: Karten mit Kennzahlen, Diagrammen (Balken, quer, Linie, Fläche, Ring), Tabellen und Text.
     Jede Zahl zeigt ihre Quelle, Klick auf einen Balken/ein Stück filtert alle Karten, Tooltip überall, schmal (ca. 400 px) und breit.
     Alte Ausgaben (ein einzelnes Diagramm: typ/beschriftungen/reihen/quelle) werden beim Anzeigen als Dashboard mit einer Karte gelesen.
     Teile: Daten-Modell (elioDtNorm/elioDtKNorm), Zeichnen (elioDtSvg, elioDtSpark), Karten-HTML, Werkzeugleiste, Export (PNG je Karte, CSV), Elio-Felder.
     Wird von tools/build.py automatisch in src/elio.js eingesetzt (gleicher Gültigkeitsbereich). Stil: daten.css */
  /* Farben: geprüfte Diagramm-Palette (8 Farben in fester Reihenfolge, farbenblind-sicher), hell und dunkel je eigene Stufen – in daten.css als --dv1 … --dv8 */
  const ELIO_DV=[["#257de0","#338ced"],["#f47230","#e76624"],["#00b894","#00a888"],["#f2a600","#d28e05"],["#ee7fac","#e24d8b"],["#008a17","#0aac23"],["#6a4ce2","#9887ef"],["#ec4647","#eb6263"]];
  const ELIO_DFARBEN=ELIO_DV.map(x=>x[0]);
  const ELIO_DTYP=[["balken","Säulen",'<path d="M5 20V11M10 20V5M15 20v-6M20 20V8"/>'],["quer","Balken quer",'<path d="M4 5h9M4 10h15M4 15h6M4 20h12"/>'],["linie","Linie",'<path d="M3 17l5-6 4 3 8-9"/>'],["flaeche","Fläche",'<path d="M3 19V15l5-6 4 3 8-8v15z"/>'],["ring","Ring",'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 4v4.5"/>']];
  const ELIO_DFN={summe:"Summe",mittel:"Mittelwert",anzahl:"Anzahl",max:"Größter Wert",min:"Kleinster Wert"};
  const I_DTBREIT='<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>', I_DTWERTE='<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
    I_DTHOCH='<path d="M12 19V5M6 11l6-6 6 6"/>', I_DTRUNTER='<path d="M12 5v14M6 13l6 6 6-6"/>', I_DTQ='<path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>';
  const elioDtTxt=v=>v==null?"":String(v);
  const elioDtZahl=v=>{ if(typeof v==="number") return isFinite(v)?v:null; const s=String(v==null?"":v).trim().replace(/\s|€|%/g,""); if(!s) return null; const n=+(/,\d{1,2}$/.test(s)||/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)?s.replace(/\./g,"").replace(",","."):s.replace(",",".")); return isFinite(n)?n:null; };
  const elioDtWert=(v,E)=>elioZahlText(Math.round((+v||0)*1e6)/1e6)+(E?` ${E}`:"");
  function elioDtKurzZahl(v){ const a=Math.abs(v); if(a>=1e6) return elioZahlText(Math.round(v/1e5)/10)+" Mio."; if(a>=1e4) return elioZahlText(Math.round(v/100)/10)+" Tsd."; return elioZahlText(Math.round(v*1e9)/1e9); }

  /* ---------- Daten-Modell ---------- */
  /* Inhalt immer als {karten:[…], stand}; ein altes Einzel-Diagramm wird zu einer breiten Diagramm-Karte */
  function elioDtNorm(inh){ inh=inh||{}; if(Array.isArray(inh.karten)) return {stand:elioDtTxt(inh.stand),karten:inh.karten};
    const hat=(inh.reihen||[]).some(x=>x&&x.werte&&x.werte.length)||inh.quelle;
    return {stand:"",karten:hat?[{id:"k1",art:"diagramm",titel:"",typ:inh.typ==="kreis"?"ring":(inh.typ||"balken"),beschriftungen:inh.beschriftungen||[],reihen:inh.reihen||[],einheit:inh.einheit||"",tabelle:inh.quelle||"",breit:true}]:[]}; }
  function elioDtFreieId(K){ let n=K.reduce((m,k)=>Math.max(m,+(/^k(\d+)$/.exec(k.id)||[0,0])[1]),0)+1; const s=new Set(K.map(k=>k.id)); while(s.has("k"+n)) n++; return "k"+n; }
  /* eine Karte bereinigen (von Elio oder aus alten Ständen) – nur bekannte Felder, richtige Typen */
  function elioDtKNorm(a,K){ a=a||{}; const art=["zahl","diagramm","tabelle","text","rechner"].includes(a.art)?a.art:"diagramm", id=a.id&&!K.some(k=>k.id===a.id)?String(a.id):elioDtFreieId(K);
    const k={id,art,titel:elioDtTxt(a.titel).slice(0,120)}; if(a.breit) k.breit=true;
    if(a.farben&&typeof a.farben==='object'){ const f={}; Object.entries(a.farben).slice(0,40).forEach(([n,c])=>{ if(/^#[0-9a-f]{6}$/i.test(String(c))) f[String(n)]=String(c); }); if(Object.keys(f).length) k.farben=f; } if(a.quelle) k.quelle=elioDtTxt(a.quelle).slice(0,200); if(a.tabelle) k.tabelle=elioDtTxt(a.tabelle);
    if(art==="zahl"){ const z=elioDtZahl(a.wert); k.wert=z==null?elioDtTxt(a.wert):z; k.einheit=elioDtTxt(a.einheit); if(a.vergleich) k.vergleich=elioDtTxt(a.vergleich).slice(0,80);
      if(["hoch","runter"].includes(a.trend)) k.trend=a.trend; if(a.gut==="niedrig") k.gut="niedrig"; if(Array.isArray(a.verlauf)) k.verlauf=a.verlauf.map(v=>+v||0).slice(0,60);
      if(a.rechnung) k.rechnung=elioDtTxt(a.rechnung).slice(0,200); if(a.spalte) k.spalte=elioDtTxt(a.spalte); if(ELIO_DFN[a.funktion]) k.funktion=a.funktion; }
    else if(art==="diagramm"){ const t=a.typ==="kreis"?"ring":a.typ; k.typ=ELIO_DTYP.some(x=>x[0]===t)?t:"balken"; k.beschriftungen=(a.beschriftungen||[]).map(elioDtTxt);
      k.reihen=(a.reihen||[]).filter(x=>x&&Array.isArray(x.werte)).map(x=>({name:elioDtTxt(x.name),werte:x.werte.map(v=>{ const z=elioDtZahl(v); return z==null?0:z; })})); k.einheit=elioDtTxt(a.einheit); }
    else if(art==="tabelle"){ k.spalten=(a.spalten||[]).map(elioDtTxt); k.zeilen=(a.zeilen||[]).filter(Array.isArray).map(z=>z.map(elioDtTxt)).slice(0,500); if(a.breit!==false) k.breit=true; }
    else if(art==="rechner") elioReNorm(a,k);
    else k.text=elioDtTxt(a.text).slice(0,4000);
    return k; }
  const elioDtTab=k=>{ const q=k&&k.tabelle&&elioAusGet(k.tabelle); return q&&q.art==="tabelle"?q:null; };
  /* Diagramm-Werte: aus der verknüpften Tabelle immer frisch, sonst aus der Karte */
  function elioDtKDaten(k){ const q=elioDtTab(k); if(!q) return k; return Object.assign({},k,elioTbDiagrammDaten(q)||{beschriftungen:[],reihen:[]}); }
  /* Tabelle als angezeigte Texte (offenes Blatt) – für Tabellen-Karten mit Verknüpfung */
  function elioDtTbZeilen(q){ const Z=elioTbZ(q), H=elioTbRechner(q), bi=elioTbAi(q), C=Z.reduce((m,z)=>Math.max(m,z.length),0);
    const W=(i,c)=>((Z[i]||[])[c]==null||(Z[i]||[])[c]==="")?"":elioTbAnzeige(H.wert(bi,i,c));
    const A=Z.map((_,i)=>Array.from({length:C},(_,c)=>String(W(i,c)))).filter(z=>z.some(x=>x!==""));
    return {spalten:A[0]||[],zeilen:A.slice(1)}; }
  /* Kennzahl: fester Wert oder live aus einer Tabellenspalte gerechnet – mit der Rechnung im Klartext */
  function elioDtKWert(k){ const q=elioDtTab(k); if(!q||!k.spalte) return {wert:k.wert,rechnung:k.rechnung||""};
    const d=elioTbDiagrammDaten(q)||{reihen:[]}, s=String(k.spalte).toLowerCase(), rh=d.reihen.find(x=>String(x.name).toLowerCase()===s)||null;
    if(!rh) return {wert:"–",rechnung:`Spalte „${k.spalte}“ gibt es in Tabelle „${q.titel}“ nicht (mehr)`,fehlt:true};
    const v=rh.werte, fn=k.funktion||"summe", w=fn==="anzahl"?v.length:fn==="mittel"?(v.length?v.reduce((a,b)=>a+b,0)/v.length:0):fn==="max"?Math.max(...v):fn==="min"?Math.min(...v):v.reduce((a,b)=>a+b,0);
    return {wert:Math.round(w*100)/100,rechnung:`${ELIO_DFN[fn]} der Spalte „${rh.name}“ (${v.length} Werte) aus Tabelle „${q.titel}“`}; }
  function elioDtQuelle(k){ const q=elioDtTab(k); if(q) return {txt:`Tabelle „${q.titel}“`,id:q.id}; if(k.quelle) return {txt:k.quelle}; return null; }

  /* ---------- Zeichnen ---------- */
  const elioDtTT=(t,z)=>` data-tt="${esc0(JSON.stringify({t,z}))}"`;
  const elioDtTx=(x,y,s,o)=>`<text x="${x}" y="${y}" ${o||""}>${esc0(s)}</text>`;
  const elioDtKuerzen=(s,px)=>{ s=String(s); const n=Math.max(2,Math.floor(px/6.6)); return s.length>n?s.slice(0,n-1)+"…":s; };
  function elioDtSkala(mn,mx,n){ if(mx===mn) mx=mn+1; const roh=(mx-mn)/n, p=Math.pow(10,Math.floor(Math.log10(roh))), st=[1,2,2.5,5,10].map(k=>k*p).find(k=>k>=roh)||roh;
    return {mn:Math.floor(mn/st+1e-9)*st,mx:Math.ceil(mx/st-1e-9)*st,st}; }
  /* Balken mit abgerundetem Datenende (4 px), am Nullpunkt gerade */
  function elioDtBalken(x,y,w,h,r,neg){ r=Math.max(0,Math.min(r,w/2,h)); return !neg?`M${x} ${y+h}V${y+r}Q${x} ${y} ${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h}Z`:`M${x} ${y}V${y+h-r}Q${x} ${y+h} ${x+r} ${y+h}H${x+w-r}Q${x+w} ${y+h} ${x+w} ${y+h-r}V${y}Z`; }
  function elioDtQBalken(x,y,w,h,r,neg){ r=Math.max(0,Math.min(r,h/2,w)); return !neg?`M${x} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h-r}Q${x+w} ${y+h} ${x+w-r} ${y+h}H${x}Z`:`M${x+w} ${y}H${x+r}Q${x} ${y} ${x} ${y+r}V${y+h-r}Q${x} ${y+h} ${x+r} ${y+h}H${x+w}Z`; }
  /* Legende oben (ab 2 Reihen), bricht um; liefert [svg, Höhe] */
  function elioDtLegende(R,W,F){ let x=0, y=0, s=""; R.forEach((r,k)=>{ const t=r.name||`Reihe ${k+1}`, b=22+Math.min(t.length,24)*6.6; if(x&&x+b>W){ x=0; y+=20; }
      s+=`<rect x="${x}" y="${y+3}" width="10" height="10" rx="3" style="fill:${F(k,r.name)}"/>`+elioDtTx(x+15,y+12,elioDtKuerzen(t,160),'class="lg"'); x+=b+12; }); return [s,y+24]; }
  /* Höhe je Diagramm: quer wächst mit der Zahl der Zeilen, sonst nach Breite */
  function elioDtHoehe(d,W){ const n=Math.max((d.beschriftungen||[]).length,...(d.reihen||[]).map(x=>(x.werte||[]).length),1), R=Math.max(1,(d.reihen||[]).length);
    if(d.typ==="quer") return Math.min(900,24+(R>1?24:0)+n*(R*14+12)); if(d.typ==="ring") return Math.max(170,Math.min(260,W*0.5)); return Math.round(Math.max(190,Math.min(300,W*0.52))); }
  function elioDtSvg(d,W,H,o){ o=o||{}; W=W||640; H=H||elioDtHoehe(d,W); const cust={}, F0=o.farbe||(i=>`var(--dv${i%8+1})`), FB=o.farben||{}, F=(i,nm)=>{ const c=nm!=null&&FB[nm]; if(c){ if(o.farbe) return c; cust[i%8]=c; return `var(--dkc${i%8})`; } return F0(i); }, typ=d.typ==="kreis"?"ring":(d.typ||"balken"), E=d.einheit||"", fl=o.filter;
    const B=(d.beschriftungen||[]).map(x=>x==null?"":String(x)), R=(d.reihen||[]).filter(x=>x&&Array.isArray(x.werte)).slice(0,8), svg=s=>`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="elio-dsvg"${Object.keys(cust).length?` style="${Object.entries(cust).map(([i,c])=>`--dkl${i}:${c};--dkd${i}:${typeof fwDunkel==="function"&&fwDunkel(c,"flaeche")||c}`).join(";")}"`:""}>${s}</svg>`;
    if(!R.length||!R.some(x=>x.werte.length)) return svg(`<text x="${W/2}" y="${H/2}" text-anchor="middle" class="leer">Noch keine Zahlen</text>`);
    const n=Math.max(B.length,...R.map(x=>x.werte.length)), lab=i=>B[i]!=null&&B[i]!==""?B[i]:String(i+1), fAkt=fl!=null&&fl!==""&&B.includes(fl), aus=i=>fAkt&&lab(i)!==fl?" aus":fAkt?" an":"";
    const tt=i=>elioDtTT(lab(i),R.map((r,k)=>[F(k,r.name),r.name||(R.length>1?`Reihe ${k+1}`:""),r.werte[i]==null?"–":elioDtWert(r.werte[i],E)]));
    if(typ==="ring"){ let v=R[0].werte.map((x,i)=>({i,l:lab(i),v:Math.max(0,+x||0)})).filter(x=>x.v>0);
      if(v.length>8){ const rest=v.slice(7); v=v.slice(0,7).concat({i:-1,l:"Sonstige",v:rest.reduce((a,b)=>a+b.v,0),teile:rest.length}); }
      const sum=v.reduce((a,b)=>a+b.v,0)||1, ra=Math.max(40,Math.min(H/2-8,W*0.24)), ri=ra*0.62, cx=ra+6, cy=H/2, P=(r,a)=>`${cx+r*Math.cos(a)} ${cy+r*Math.sin(a)}`;
      const bogen=(a0,a1)=>{ const g=a1-a0>Math.PI?1:0; return `M${P(ra,a0)}A${ra} ${ra} 0 ${g} 1 ${P(ra,a1)}L${P(ri,a1)}A${ri} ${ri} 0 ${g} 0 ${P(ri,a0)}Z`; };
      let a=-Math.PI/2, s=""; v.forEach((x,j)=>{ const w=x.v/sum*Math.PI*2, z=elioDtTT(x.l,[[F(j,x.l),"",`${elioDtWert(x.v,E)} · ${elioZahlText(Math.round(x.v/sum*1000)/10)} %`]]), kl=fAkt&&x.l!==fl?" aus":"";
        const dd=w>=Math.PI*2-1e-6?bogen(a,a+Math.PI)+bogen(a+Math.PI,a+Math.PI*2-1e-4):bogen(a,a+w);
        s+=`<path d="${dd}" class="seg${kl}" style="fill:${F(j,x.l)}"${x.i>=0?` data-p="dtfilter" data-v="${esc0(x.l)}"`:""}${z}/>`; a+=w; });
      s+=elioDtTx(cx,cy+2,elioDtKurzZahl(sum),'text-anchor="middle" class="rs"')+elioDtTx(cx,cy+18,E?`${E} gesamt`:"gesamt",'text-anchor="middle" class="ax"');
      const lx=cx+ra+20, lw=W-lx, zh=Math.min(24,(H-8)/Math.max(1,v.length)), y0=cy-zh*v.length/2;
      v.forEach((x,j)=>{ const y=y0+j*zh+zh/2, pz=`${elioZahlText(Math.round(x.v/sum*1000)/10)} %`, kl=fAkt&&x.l!==fl?" aus":"";
        s+=`<g class="lz${kl}"${x.i>=0?` data-p="dtfilter" data-v="${esc0(x.l)}"`:""}${elioDtTT(x.l,[[F(j,x.l),"",`${elioDtWert(x.v,E)} · ${pz}`]])}><rect x="${lx}" y="${y-zh/2}" width="${Math.max(0,lw)}" height="${zh}" class="hit"/><rect x="${lx}" y="${y-5}" width="10" height="10" rx="3" style="fill:${F(j,x.l)}"/>`+
          elioDtTx(lx+16,y+4,elioDtKuerzen(x.l,lw-70),'class="lg"')+elioDtTx(W-2,y+4,pz,'text-anchor="end" class="ax"')+`</g>`; });
      return svg(s); }
    const alle=R.flatMap(x=>x.werte.map(v=>+v||0)); const S=elioDtSkala(Math.min(0,...alle),Math.max(0,...alle),typ==="quer"?4:5);
    const [lg,lh]=R.length>1?elioDtLegende(R,W,F):["",0]; let s=lg?`<g class="leg">${lg}</g>`:"";
    if(typ==="quer"){ const lbw=Math.min(W*0.36,Math.max(...Array.from({length:n},(_,i)=>lab(i).length))*6.6+18), L=lbw, T=lh+4, U=22, pw=W-L-48, ph=H-T-U, zh=ph/n, xx=v=>L+(v-S.mn)/(S.mx-S.mn)*pw;
      for(let v=S.mn;v<=S.mx+S.st/2;v+=S.st){ const x=xx(v); s+=`<line x1="${x}" x2="${x}" y1="${T}" y2="${T+ph}" class="gl${Math.abs(v)<S.st/1e6?" null":""}"/>`+elioDtTx(x,H-6,elioDtKurzZahl(v),'text-anchor="middle" class="ax"'); }
      const bh=Math.min(22,(zh-8)/R.length);
      for(let i=0;i<n;i++){ const y0=T+i*zh; let g=`<rect x="0" y="${y0}" width="${W}" height="${zh}" class="hit"/>`+elioDtTx(L-8,y0+zh/2+4,elioDtKuerzen(lab(i),L-12),'text-anchor="end" class="ax lb"');
        R.forEach((r,k)=>{ const v=+r.werte[i]||0, a=xx(Math.min(0,v)), b=xx(Math.max(0,v)), y=y0+(zh-bh*R.length)/2+k*bh;
          g+=`<path d="${elioDtQBalken(a,y+1,Math.max(0.5,b-a),Math.max(1,bh-2),4,v<0)}" class="mk" style="fill:${F(k,r.name)}"/>`;
          if(R.length===1) g+=elioDtTx(b+6,y+bh/2+4,elioDtKurzZahl(v),'class="wl"'); });
        s+=`<g class="sp${aus(i)}" data-p="dtfilter" data-v="${esc0(lab(i))}"${tt(i)}>${g}</g>`; }
      return svg(s); }
    const tw=Math.max(...[S.mn,S.mx].map(v=>elioDtKurzZahl(v).length))*6.6, L=Math.max(30,tw+12), T=lh+8, Rr=8, U=24, pw=W-L-Rr, ph=H-T-U, yy=v=>T+ph-(v-S.mn)/(S.mx-S.mn)*ph, sx=pw/Math.max(1,n);
    for(let v=S.mn;v<=S.mx+S.st/2;v+=S.st){ const y=yy(v); s+=`<line x1="${L}" x2="${W-Rr}" y1="${y}" y2="${y}" class="gl${Math.abs(v)<S.st/1e6?" null":""}"/>`+elioDtTx(L-8,y+4,elioDtKurzZahl(v),'text-anchor="end" class="ax"'); }
    const jede=Math.max(1,Math.ceil(n/Math.max(1,Math.floor(pw/56))));
    for(let i=0;i<n;i+=jede) s+=elioDtTx(L+sx*i+sx/2,T+ph+17,elioDtKuerzen(lab(i),Math.max(40,sx*jede-6)),'text-anchor="middle" class="ax"');
    const px=i=>L+sx*i+sx/2;
    if(typ==="linie"||typ==="flaeche"){ R.forEach((r,k)=>{ const P=r.werte.map((v,i)=>[px(i),yy(+v||0)]); if(!P.length) return; const pts=P.map(q=>q.map(z=>Math.round(z*10)/10).join(",")).join(" ");
        if(typ==="flaeche") s+=`<path d="M${P[0][0]} ${yy(Math.max(S.mn,0))}L${pts.replace(/ /g,"L")}L${P[P.length-1][0]} ${yy(Math.max(S.mn,0))}Z" class="fl" style="fill:${F(k,r.name)}"/>`;
        s+=`<polyline points="${pts}" class="ln" style="stroke:${F(k,r.name)}"/>`; });
      const immer=n<=24;
      for(let i=0;i<n;i++){ let g=`<rect x="${L+sx*i}" y="${T}" width="${sx}" height="${ph}" class="hit"/><line x1="${px(i)}" x2="${px(i)}" y1="${T}" y2="${T+ph}" class="gd"/>`;
        R.forEach((r,k)=>{ if(r.werte[i]!=null) g+=`<circle cx="${px(i)}" cy="${yy(+r.werte[i]||0)}" r="4" class="mk pt${immer?"":" nur"}" style="fill:${F(k,r.name)}"/>`; });
        s+=`<g class="sp${aus(i)}" data-p="dtfilter" data-v="${esc0(lab(i))}"${tt(i)}>${g}</g>`; }
      return svg(s); }
    const gw=Math.min(sx*0.74,R.length*48), bw=gw/R.length;
    for(let i=0;i<n;i++){ let g=`<rect x="${L+sx*i}" y="${T}" width="${sx}" height="${ph}" class="hit"/>`;
      R.forEach((r,k)=>{ const v=+r.werte[i]||0, x0=L+sx*i+(sx-gw)/2+k*bw, a=yy(Math.max(0,v)), b=yy(Math.min(0,v));
        g+=`<path d="${elioDtBalken(x0+1,a,Math.max(1,bw-2),Math.max(0.5,b-a),4,v<0)}" class="mk" style="fill:${F(k,r.name)}"/>`; });
      s+=`<g class="sp${aus(i)}" data-p="dtfilter" data-v="${esc0(lab(i))}"${tt(i)}>${g}</g>`; }
    return svg(s); }
  /* kleiner Verlauf in der Kennzahl-Kachel */
  function elioDtSpark(w,W,H){ if(!Array.isArray(w)||w.length<2) return ""; const mn=Math.min(...w), mx=Math.max(...w), d=mx-mn||1, P=w.map((v,i)=>[2+i*(W-6)/(w.length-1),H-3-(v-mn)/d*(H-6)]);
    return `<svg class="elio-dspark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><polyline points="${P.map(q=>q.map(z=>Math.round(z*10)/10).join(",")).join(" ")}"/><circle cx="${P[P.length-1][0]}" cy="${P[P.length-1][1]}" r="3"/></svg>`; }

  /* ---------- Karten ---------- */
  const elioDtSel=r=>ELIO._dtSel&&ELIO._dtSel.r===r.id?ELIO._dtSel.k:"";
  const elioDtFilter=r=>ELIO._dtFilter&&ELIO._dtFilter.r===r.id?ELIO._dtFilter.v:"";
  function elioDtQuelleHTML(k,bitte){ const Q=elioDtQuelle(k); if(!Q) return bitte?`<span class="elio-dqq ohne">Quelle fehlt</span>`:"";
    return Q.id?`<button class="elio-dqq" data-p="dtqauf" data-v="${esc0(Q.id)}" title="Tabelle öffnen">${sv(I_DTQ)}<span>${esc0(Q.txt)}</span></button>`:`<span class="elio-dqq" title="${esc0(Q.txt)}">${sv(I_DTQ)}<span>${esc0(Q.txt)}</span></span>`; }
  const elioDtTitel=(k,ph)=>`<div class="elio-dqt" contenteditable="plaintext-only" spellcheck="false" data-p="" data-dtk="${esc0(k.id)}" data-ph="${esc0(ph)}">${esc0(k.titel||"")}</div>`;
  function elioDtTabelleHTML(sp,zl,fl,E){ const an=fl&&zl.some(z=>z.includes(fl)), Z=an?zl.filter(z=>z.includes(fl)):zl, zeig=Z.slice(0,60), num=c=>Z.length&&Z.every(z=>z[c]==null||z[c]===""||elioDtZahl(z[c])!=null);
    const C=Math.max(sp.length,...Z.map(z=>z.length),0), nm=Array.from({length:C},(_,c)=>num(c)&&c>0);
    return `<div class="elio-dqtab"><table><thead><tr>${Array.from({length:C},(_,c)=>`<th${nm[c]?' class="z"':""}>${esc0(sp[c]||"")}</th>`).join("")}</tr></thead><tbody>${zeig.map(z=>`<tr${an?' class="an"':""}>${Array.from({length:C},(_,c)=>c===0?`<td data-p="dtfilter" data-v="${esc0(z[0]||"")}" class="f">${esc0(z[0]||"")}</td>`:`<td${nm[c]?' class="z"':""}>${esc0(z[c]==null?"":z[c])}${nm[c]&&E&&z[c]!==""?` ${esc0(E)}`:""}</td>`).join("")}</tr>`).join("")}</tbody></table>${Z.length>zeig.length?`<p class="elio-dthin">… und ${Z.length-zeig.length} weitere Zeilen</p>`:""}${an?`<p class="elio-dthin">Gefiltert auf „${esc0(fl)}“</p>`:""}</div>`; }
  function elioDtKarteHTML(r,k){ const sel=elioDtSel(r)===k.id?" sel":"", fl=elioDtFilter(r), kopf=(ph,rechts)=>`<div class="elio-dqk">${elioDtTitel(k,ph)}${rechts||""}</div>`;
    if(k.art==="zahl"){ const W=elioDtKWert(k), wt=typeof W.wert==="number"?elioZahlText(W.wert):elioDtTxt(W.wert)||"–", gut=k.trend&&((k.trend==="hoch")===(k.gut!=="niedrig"));
      return `<div class="elio-dq elio-dqz${sel}" data-p="dtsel" data-v="${esc0(k.id)}">${kopf("Kennzahl")}<div class="elio-dqw${W.fehlt?" fehlt":""}">${esc0(wt)}${k.einheit?`<small>${esc0(k.einheit)}</small>`:""}</div>`+
        (k.vergleich||k.trend?`<div class="elio-dqv">${k.trend?`<span class="elio-dtr ${gut?"gut":"schlecht"}" title="${gut?"Entwicklung gut":"Entwicklung schlecht"}">${sv(k.trend==="hoch"?I_DTHOCH:I_DTRUNTER)}</span>`:""}<span>${esc0(k.vergleich||"")}</span></div>`:"")+
        elioDtSpark(k.verlauf,120,28)+`<div class="elio-dqf">${elioDtQuelleHTML(k,true)}${W.rechnung?`<span class="elio-dqr" title="So gerechnet"${elioDtTT("So gerechnet",[[-1,"",W.rechnung]])}>=</span>`:""}</div></div>`; }
    if(k.art==="rechner") return elioReKarteHTML(r,k,sel);
    if(k.art==="text") return `<div class="elio-dq elio-dqx${k.breit?" breit":""}${sel}" data-p="dtsel" data-v="${esc0(k.id)}">${kopf("Überschrift")}<div class="elio-dqtx" contenteditable="plaintext-only" spellcheck="true" data-p="" data-dtx="${esc0(k.id)}" data-ph="Text schreiben …">${esc0(k.text||"")}</div></div>`;
    if(k.art==="tabelle"){ const q=elioDtTab(k), T=q?elioDtTbZeilen(q):{spalten:k.spalten||[],zeilen:k.zeilen||[]};
      return `<div class="elio-dq elio-dqt2${k.breit?" breit":""}${sel}" data-p="dtsel" data-v="${esc0(k.id)}">${kopf("Tabelle")}${T.zeilen.length||T.spalten.length?elioDtTabelleHTML(T.spalten,T.zeilen,fl,""):`<p class="elio-dthin">Noch keine Zeilen</p>`}<div class="elio-dqf">${elioDtQuelleHTML(k,true)}</div></div>`; }
    const d=elioDtKDaten(k), werte=(ELIO._dtWerte||{})[r.id+"/"+k.id], hat=(d.reihen||[]).some(x=>x.werte&&x.werte.length);
    const tab=()=>{ const B=d.beschriftungen||[], R=d.reihen||[], n=Math.max(B.length,...R.map(x=>x.werte.length)); return elioDtTabelleHTML(["",...R.map((x,i)=>x.name||(R.length>1?`Reihe ${i+1}`:"Wert"))],Array.from({length:n},(_,i)=>[String(B[i]==null?"":B[i]),...R.map(x=>x.werte[i]==null?"":elioZahlText(+x.werte[i]))]),fl,d.einheit||""); };
    return `<div class="elio-dq elio-dqd${k.breit?" breit":""}${sel}" data-p="dtsel" data-v="${esc0(k.id)}">${kopf("Diagramm",hat?`<button class="elio-dqb${werte?" akt":""}" data-p="dtwerte" data-v="${esc0(k.id)}" title="${werte?"Wieder als Diagramm":"Werte als Tabelle zeigen"}">${sv(werte?I_DIAG:I_DTWERTE)}</button>`:"")}`+
      (!hat?`<p class="elio-dthin">${elioDtTab(k)?"In der Tabelle stehen noch keine Zahlen":"Noch keine Zahlen"}</p>`:werte?tab():`<div class="elio-dchart" data-k="${esc0(k.id)}"></div>`)+
      `<div class="elio-dqf">${elioDtQuelleHTML(k,true)}${d.einheit&&hat?`<span class="elio-dqe">in ${esc0(d.einheit)}</span>`:""}</div></div>`; }
  function elioDtHTML(r){ const D=elioDtNorm(r.inhalt), K=D.karten, fl=elioDtFilter(r), n=elioArtNeu("daten"), sel=K.find(k=>k.id===elioDtSel(r));
    const Q=[...new Set(K.map(k=>{ const q=elioDtQuelle(k); return q&&q.txt; }).filter(Boolean))];
    let inh;
    if(!K.length) inh=`<div class="elio-dtleer">${elioKachel(n[1],fi(n[2]))}<b>Noch keine Daten</b><p>Ein Dashboard aus Kennzahlen, Diagrammen und Tabellen – jede Zahl mit ihrer Quelle. Wähle eine Tabelle, trag Werte ein oder bitte Elio darum.</p>
        <div class="elio-dtlk"><button class="elio-dchip gross" data-elio="pmenu" data-m="dtplus">${sv(I_TAB)}<span>Tabelle wählen</span></button><button class="elio-dchip gross" data-p="dtwerteneu">${PLUS}<span>Werte eingeben</span></button><button class="elio-dchip gross" data-p="dtbeispiel">${sv(I_DIAG)}<span>Beispiel ansehen</span></button></div></div>`;
    else { let h="", kp=""; const zu=()=>{ if(kp){ h+=`<div class="elio-dkpis">${kp}</div>`; kp=""; } };
      K.forEach(k=>{ if(k.art==="zahl") kp+=elioDtKarteHTML(r,k); else { zu(); h+=elioDtKarteHTML(r,k); } }); zu();
      const st=D.stand||`Stand ${new Date(r.standZeit||r.erstellt||Date.now()).toLocaleDateString("de-DE")}`;
      inh=`<div class="elio-dinfo"><span>${esc0(st)}</span><button class="elio-dchip" data-elio="pmenu" data-m="dtquellen" title="Woher die Zahlen kommen">${sv(I_DTQ)}<span>Quellen ${Q.length}</span></button>`+
        (fl?`<button class="elio-dchip filter" data-p="dtfilter" data-v="" title="Filter aufheben (Esc) – Kennzahlen bleiben Gesamtwerte"><span>Filter: ${esc0(fl)}</span>${sv('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`:`<span class="elio-dtipp">Klick auf einen Balken filtert alles</span>`)+
        `</div><div class="elio-dash" id="elio-dash" data-p="dtsel" data-v="">${h}</div>`; }
    let pille;
    if(sel){ const typ=sel.art==="diagramm"?ELIO_DTYP.map(t=>elioPk("dttyp",t[0],t[2],t[1],"",sel.typ===t[0]?"akt":"")).join("")+ELIO_PTR:"";
      const re=sel.art==="zahl"&&elioDtTab(sel)?elioPm("dtrech","",`Rechnung: ${ELIO_DFN[sel.funktion||"summe"]}`,ELIO_DFN[sel.funktion||"summe"].split(" ")[0])+ELIO_PTR:"";
      pille=typ+re+(sel.art==="diagramm"||sel.art==="rechner"?elioPm("dtfarben",I_FILL,"Farben"):"")+(sel.art!=="zahl"&&sel.art!=="rechner"?elioPk("dtbreit","",I_DTBREIT,sel.breit?"Halbe Breite":"Ganze Breite","",sel.breit?"akt":""):"")+elioPm("dtkm",I_MEHR,"Mehr zu dieser Karte"); }
    else pille=elioPm("dtplus",PLUS.replace(/<svg[^>]*>|<\/svg>/g,""),"Karte hinzufügen")+(K.length?elioPm("dtq",I_TAB,"Daten aus Tabelle"):"");
    return elioAusKopf(r,K.length?elioAKn("dtcsv","Alle Werte als CSV herunterladen (Excel)",I_DL,"CSV"):"")+`<div class="elio-dtw" id="elio-dtw">${inh}<div class="elio-dttip" id="elio-dttip"></div></div>`+elioPille(pille); }

  /* nach dem Einsetzen: Diagramme in echter Breite zeichnen, bei Größenänderung neu; Tooltip; Titel/Text direkt bearbeiten */
  function elioDtZeichnen(r){ const fl=elioDtFilter(r), K=elioDtNorm(r.inhalt).karten;
    document.querySelectorAll("#elio-dash .elio-dchart[data-k]").forEach(el=>{ const k=K.find(x=>x.id===el.dataset.k); if(!k) return; const W=Math.floor(el.clientWidth); if(!W||el._w===W&&el._f===fl) return;
      el._w=W; el._f=fl; const d=elioDtKDaten(k); el.innerHTML=elioDtSvg(d,W,elioDtHoehe(d,W),{filter:fl,farben:k.farben}); });
    const C={}; document.querySelectorAll("#elio-dash .elio-dchart[data-rk]").forEach(el=>{ const k=K.find(x=>x.id===el.dataset.rk); if(!k) return; const W=Math.floor(el.clientWidth); if(!W||el._w===W&&el._f===fl) return;
      el._w=W; el._f=fl; const E=C[k.id]||(C[k.id]=elioReRechne(k)), d=E&&E.charts[+el.dataset.ri]; if(d) el.innerHTML=elioDtSvg(d,W,elioDtHoehe(d,W),{filter:fl,farben:k.farben}); }); }
  function elioDtNach(r){ const w=document.getElementById("elio-dtw"); if(!w) return;
    if(ELIO._dtScroll&&ELIO._dtScroll.r===r.id){ w.scrollTop=ELIO._dtScroll.y; ELIO._dtScroll=null; }
    elioDtZeichnen(r); const da=document.getElementById("elio-dash");
    if(da&&window.ResizeObserver){ let f=0; da._ro=new ResizeObserver(()=>{ cancelAnimationFrame(f); f=requestAnimationFrame(()=>{ const x=elioAusGet(r.id); if(x&&document.getElementById("elio-dash")===da) elioDtZeichnen(x); }); }); da._ro.observe(da); }
    const tip=document.getElementById("elio-dttip");
    w.addEventListener("mousemove",e=>{ const t=e.target.closest&&e.target.closest("[data-tt]"); if(!t||!tip){ if(tip) tip.classList.remove("an"); return; }
      if(tip._q!==t){ tip._q=t; let o; try{ o=JSON.parse(t.getAttribute("data-tt")); }catch(_){ return; }
        tip.innerHTML=`<b>${esc0(o.t)}</b>`+(o.z||[]).map(z=>`<div class="tz">${z[0]!==-1?`<i style="background:${esc0(elioDtTipFarbe(z[0],t))}"></i>`:""}${z[1]?`<span>${esc0(z[1])}</span>`:""}<em>${esc0(z[2])}</em></div>`).join(""); }
      const b=w.getBoundingClientRect(), tw=tip.offsetWidth, th=tip.offsetHeight; let x=e.clientX-b.left+14, y=e.clientY-b.top+w.scrollTop+14;
      if(x+tw>w.clientWidth-6) x=e.clientX-b.left-tw-14; if(e.clientY+14+th>b.bottom-70) y=e.clientY-b.top+w.scrollTop-th-12;
      tip.style.left=Math.max(4,x)+"px"; tip.style.top=y+"px"; tip.classList.add("an"); });
    w.addEventListener("mouseleave",()=>{ if(tip) tip.classList.remove("an"); });
    w.addEventListener("focusout",e=>{ const t=e.target, x=elioAusGet(r.id); if(!x||!t.dataset||(!t.dataset.dtk&&!t.dataset.dtx)) return;
      const D=elioDtNorm(x.inhalt), k=D.karten.find(q=>q.id===(t.dataset.dtk||t.dataset.dtx)); if(!k) return; const v=t.innerText.replace(/ /g," ").trim();
      if(t.dataset.dtk){ if(v===(k.titel||"")) return; k.titel=v.slice(0,120); } else { if(v===(k.text||"")) return; k.text=v.slice(0,4000); }
      x.inhalt=D; elioAusSpeichern(x); });
    w.addEventListener("keydown",e=>{ if(e.target.dataset&&(e.target.dataset.dtk||e.target.dataset.rk)&&e.key==="Enter"){ e.preventDefault(); e.target.blur(); } });
    w.addEventListener("input",e=>{ const t=e.target; if(!t.dataset||!t.dataset.rk) return; const x=elioAusGet(r.id); if(x) elioReEingabe(x,t); });
    if(!ELIO._dtEsc){ ELIO._dtEsc=1; document.addEventListener("keydown",e=>{ if(e.key!=="Escape"||ELIO.dm||!document.getElementById("elio-dash")) return; const x=elioAusGet(ELIO._ausAkt); if(!x||x.art!=="daten") return;
      if(e.target.isContentEditable){ e.target.blur(); return; } if(elioDtSel(x)) elioPBefehl(x,"dtsel",""); else if(elioDtFilter(x)) elioPBefehl(x,"dtfilter",""); }); } }
  /* Farbe für das Tooltip-Kästchen: eigene Farben (--dkc…) aus dem Diagramm auflösen */
  function elioDtTipFarbe(c,t){ if(typeof c==="number") return `var(--dv${c%8+1})`; const m=/var\((--dkc\d)\)/.exec(c||""), sv=t&&t.closest&&t.closest("svg"); return m&&sv?getComputedStyle(sv).getPropertyValue(m[1]).trim()||c:c; }
  function elioDtNeu(r){ const w=document.getElementById("elio-dtw"); ELIO._dtScroll={r:r.id,y:w?w.scrollTop:0}; elioAusNeuZeichnen(r.id); }
  function elioAusNeuZeichnen(id){ const s=document.querySelector("#elio-seite .elio-sinhalt"); if(s&&ELIO._ausAkt===id){ s.dataset.mount=""; elioSeiteFill(); } }
  /* Änderung an einer Karte speichern (alte Einzel-Diagramme werden dabei ins Dashboard-Format überführt) */
  function elioDtAendern(r,fn){ const D=elioDtNorm(r.inhalt); const f=fn(D); if(f===false) return; r.inhalt=D; elioAusSpeichern(r); elioDtNeu(r); }

  /* ---------- Export ---------- */
  function elioDtPng(r,k){ k=k||elioDtNorm(r.inhalt).karten.find(x=>x.art==="diagramm"); if(!k) return; const d=elioDtKDaten(k), W=1280, Hc=600, Q=elioDtQuelle(k);
    let svg=elioDtSvg(d,(W-96)/2,(Hc-40)/2,{farbe:i=>ELIO_DV[i%8][0],farben:k.farben}).replace(/<svg[^>]*>|<\/svg>/g,"");
    svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="720" viewBox="0 0 ${W} 720"><style>text{font:11.5px Arial,sans-serif;fill:#666}.lg{fill:#191919}.rs{font:bold 20px Arial,sans-serif;fill:#191919}.wl{fill:#191919}.gl{stroke:#e7e7e7}.gl.null{stroke:#c2c2c2}.hit,.gd{fill:none;stroke:none}.ln{fill:none;stroke-width:2.5;stroke-linejoin:round}.fl{opacity:.16}.seg{stroke:#fff;stroke-width:2}.nur{display:none}.t{font:bold 30px Arial,sans-serif;fill:#191919}.q{font:20px Arial,sans-serif}</style><rect width="${W}" height="720" fill="#fff"/>`+
      elioDtTx(48,56,k.titel||r.titel,'class="t"')+`<g transform="translate(48,84) scale(2)">${svg}</g>`+(Q?elioDtTx(48,700,"Quelle: "+Q.txt,'class="q"'):"")+`</svg>`;
    const im=new Image(); im.onload=()=>{ const c=document.createElement("canvas"); c.width=W; c.height=720; c.getContext("2d").drawImage(im,0,0); c.toBlob(b=>b&&elioDownload(b,elioDateiname(k.titel||r.titel)+".png"),"image/png"); };
    im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg); }
  function elioDtCsv(r){ const K=elioDtNorm(r.inhalt).karten, z=[], c=v=>{ const s=String(v==null?"":v); return /[;"\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s; }, zahl=v=>typeof v==="number"?String(v).replace(".",","):v;
    const kz=K.filter(k=>k.art==="zahl"); if(kz.length){ z.push(["Kennzahl","Wert","Einheit","Vergleich","Quelle","Rechnung"]); kz.forEach(k=>{ const W=elioDtKWert(k), Q=elioDtQuelle(k); z.push([k.titel,zahl(W.wert),k.einheit||"",k.vergleich||"",Q?Q.txt:"",W.rechnung]); }); z.push([]); }
    K.forEach(k=>{ const Q=elioDtQuelle(k);
      if(k.art==="diagramm"){ const d=elioDtKDaten(k), B=d.beschriftungen||[], R=d.reihen||[], n=Math.max(B.length,...R.map(x=>x.werte.length),0); if(!n) return;
        z.push([k.titel||"Diagramm",...(d.einheit?["in "+d.einheit]:[])]); z.push(["",...R.map((x,i)=>x.name||`Reihe ${i+1}`)]); for(let i=0;i<n;i++) z.push([B[i]==null?"":B[i],...R.map(x=>x.werte[i]==null?"":zahl(+x.werte[i]))]); }
      else if(k.art==="tabelle"){ const q=elioDtTab(k), T=q?elioDtTbZeilen(q):{spalten:k.spalten||[],zeilen:k.zeilen||[]}; z.push([k.titel||"Tabelle"]); z.push(T.spalten); T.zeilen.forEach(x=>z.push(x)); }
      else if(k.art==="rechner") elioReCsv(k).forEach(x=>z.push(x));
      else return; if(Q) z.push(["Quelle: "+Q.txt]); z.push([]); });
    elioDownload(new Blob(["﻿"+z.map(x=>x.map(c).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"}),elioDateiname(r.titel)+".csv"); }
  function elioDtZuTabelle(r){ const D=elioDtNorm(r.inhalt), k=D.karten.find(x=>x.id===elioDtSel(r))||D.karten.find(x=>x.art==="diagramm"); if(!k) return;
    const q=elioDtTab(k); if(q){ elioAusOeffnen(q.id); return; } if(k.art!=="diagramm") return;
    const B=k.beschriftungen||[], R=k.reihen||[], n=Math.max(B.length,...R.map(x=>x.werte.length),0);
    const t=elioAusNeu("tabelle",(k.titel||r.titel).replace(/^Diagramm: /,"")+" – Werte",{zeilen:[["",...R.map(x=>x.name||"")],...Array.from({length:n},(_,i)=>[String(B[i]==null?"":B[i]),...R.map(x=>x.werte[i]==null?"":elioZahlText(+x.werte[i]))])]},false);
    k.tabelle=t.id; r.inhalt=D; elioAusSpeichern(r); elioAusOeffnen(t.id); }
  /* Beispiel – klar als erfundene Zahlen gekennzeichnet, damit man sieht, was geht */
  function elioDtBeispiel(){ const M=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"], Q="Beispieldaten (erfunden)";
    const a25=[18,21,26,24,27,25,22,19,28,30,26,20], a26=[22,24,31,27,29,28,24,21,30,34,29,23];
    return {stand:"Beispiel mit erfundenen Zahlen",karten:[
      {id:"k1",art:"zahl",titel:"Aufträge 2026",wert:a26.reduce((x,y)=>x+y,0),vergleich:"+11 % zum Vorjahr",trend:"hoch",verlauf:a26,quelle:Q,rechnung:"Summe der Monate Jan–Dez"},
      {id:"k2",art:"zahl",titel:"Prüfungen EVSE",wert:58,vergleich:"+9 zum Vorjahr",trend:"hoch",verlauf:[3,4,6,5,4,5,6,4,5,7,5,4],quelle:Q},
      {id:"k3",art:"zahl",titel:"Offene Mängel",wert:14,vergleich:"−5 seit Oktober",trend:"runter",gut:"niedrig",verlauf:[22,21,19,20,18,17,19,18,17,19,16,14],quelle:Q},
      {id:"k4",art:"zahl",titel:"Ø Tage bis Abschluss",wert:"6,4",einheit:"Tage",vergleich:"+0,8 zum Vorjahr",trend:"hoch",gut:"niedrig",quelle:Q},
      {id:"k5",art:"diagramm",titel:"Aufträge pro Monat",typ:"balken",beschriftungen:M,reihen:[{name:"2025",werte:a25},{name:"2026",werte:a26}],einheit:"",quelle:Q,breit:true},
      {id:"k6",art:"diagramm",titel:"Aufträge nach Bereich",typ:"ring",beschriftungen:["Elektroinstallation","Wallbox","Gebäudetechnik","Kundendienst","Photovoltaik"],reihen:[{name:"Aufträge",werte:[121,58,44,79,40]}],einheit:"",quelle:Q},
      {id:"k7",art:"diagramm",titel:"Prüfungen pro Monat",typ:"linie",beschriftungen:M,reihen:[{name:"EVSE",werte:[3,4,6,5,4,5,6,4,5,7,5,4]},{name:"E-Check",werte:[6,5,7,8,6,4,3,5,8,9,7,5]}],einheit:"",quelle:Q},
      {id:"k8",art:"tabelle",titel:"Offene Aufträge nach Bereich",spalten:["Bereich","Offen","Davon dringend","Ø Tage offen"],zeilen:[["Elektroinstallation","9","2","7"],["Wallbox","4","1","5"],["Gebäudetechnik","6","0","11"],["Kundendienst","3","3","2"],["Photovoltaik","2","0","14"]],quelle:Q,breit:true},
      {id:"k9",art:"text",titel:"So funktioniert's",text:"Klick auf einen Balken, ein Stück im Ring oder eine Zeile – dann werden alle passenden Werte im ganzen Dashboard hervorgehoben. Fahr mit der Maus über ein Diagramm für die genauen Zahlen. Unter jeder Karte steht, woher die Zahlen kommen. Echte Dashboards baut Elio aus deinen Tabellen.",breit:true}]}; }

  /* ---- Anmeldung im Baukasten ---- */
  const elioDtTabListe=(p,art)=>{ const T=Object.values(elioAusAlle()).filter(x=>x.art==="tabelle").sort((a,b)=>(b.chatId===ELIO.chatId)-(a.chatId===ELIO.chatId)||(b.zeit||0)-(a.zeit||0)).slice(0,6), n=elioArtNeu("tabelle");
    return T.length?T.map(x=>`<button class="elio-mi" data-p="${p}" data-v="${esc0(art+"|"+x.id)}">${elioKachel(n[1],fi(n[2]))}<span>${esc0(x.titel)}</span></button>`).join(""):`<div class="elio-mleer">Noch keine Tabelle vorhanden</div>`; };
  /* Was eine Farbe hat: Reihen (Säulen, Linien) bzw. die Stücke eines Rings; bei Rechnern alle Diagramme */
  function elioDtFarbNamen(k){ const L=[]; const nimm=d=>{ if(!d) return; if((d.typ==="ring"||d.typ==="kreis")){ const R=(d.reihen||[])[0]; (d.beschriftungen||[]).forEach((b,i)=>{ if(R&&+R.werte[i]>0) L.push(String(b)); }); } else (d.reihen||[]).forEach((r,i)=>L.push(r.name||`Reihe ${i+1}`)); };
    if(k.art==="rechner"){ const E=elioReRechne(k); (E?E.charts:[]).forEach(nimm); } else if(k.art==="diagramm") nimm(elioDtKDaten(k)); return [...new Set(L)].slice(0,16); }
  function elioDtStdFarbe(k,n){ let j=-1; const such=d=>{ if(j>=0||!d) return; if(d.typ==="ring"||d.typ==="kreis"){ const R=(d.reihen||[])[0]; let x=0; (d.beschriftungen||[]).forEach((b,i)=>{ if(R&&+R.werte[i]>0){ if(String(b)===n&&j<0) j=x; x++; } }); } else (d.reihen||[]).forEach((r,i)=>{ if(j<0&&(r.name||`Reihe ${i+1}`)===n) j=i; }); };
    if(k.art==="rechner"){ const E=elioReRechne(k); (E?E.charts:[]).forEach(such); } else such(elioDtKDaten(k)); return ELIO_DV[Math.max(0,j)%8][0]; }
  const elioDtSpalten=q=>((elioTbDiagrammDaten(q)||{reihen:[]}).reihen).map(x=>x.name);
  /* Zielmodus „Elio fragen“: Diagrammpunkt, Kennzahl, Rechner-Feld/-Ergebnis, Tabellenzeile oder ganze Karte – als lesbarer Kontext */
  function elioDtZiel(r,t){ const K=t.closest&&t.closest("#elio-dash .elio-dq[data-v]"); if(!K) return null; const k=(elioDtNorm(r.inhalt).karten||[]).find(x=>x.id===K.dataset.v);
    const T=el=>(el.innerText||el.textContent||"").replace(/\s+/g," ").trim(), kt=`Karte „${(k&&k.titel)||T(K.querySelector(".elio-dqk")||K).slice(0,60)}“${k?` (id ${k.id}, ${k.art})`:""}`;
    const sp=t.closest("[data-tt]"); if(sp){ try{ const d=JSON.parse(sp.dataset.tt), w=(d.z||[]).map(z=>`${z[1]}: ${z[2]}`).join(", "); return {el:sp,label:`${d.t}${w?` · ${w}`:""}`,kontext:`${kt}, Diagrammpunkt „${d.t}“ (${w})`}; }catch(_){} }
    const el=t.closest(".elio-rzk,.elio-rzi,.elio-rzweg li,tr,.elio-dqw,.elio-dqtx")||K; let v=T(el); const i=el.querySelector&&el.querySelector("input"); if(i) v+=` = ${i.value||i.placeholder||"leer"}`;
    if(el===K) return {el:K,label:kt.replace(/ \(id.*$/,""),kontext:`${kt} – die ganze Karte`};
    return {el,label:v.length>70?v.slice(0,70)+" …":v,kontext:`${kt}: „${v.slice(0,500)}“`}; }
  elioModul({ art:"daten", reihe:30, ausgabe:true, name:"Daten", mehrzahl:"Daten", farbe:"#E5484D",
    ziel:elioDtZiel,
    glyph:"M8.42 3.00L11.25 2.93L11.75 3.07L12.02 3.25L12.75 4.12L12.90 4.50L12.90 5.25L13.00 5.55L13.25 5.77L13.62 5.89L15.50 5.92L16.12 6.16L16.90 7.00L17.14 7.62L17.12 15.50L16.98 15.88L16.37 16.62L16.00 16.92L15.50 17.08L4.50 17.08L3.88 16.84L3.10 16.00L2.86 15.38L2.88 10.50L3.02 10.12L3.63 9.38L4.00 9.09L4.62 8.90L6.38 8.87L6.75 8.72L6.96 8.50L7.07 8.12L7.08 4.62L7.26 4.12L8.00 3.23L8.38 3.01ZM9.50 4.23L9.12 4.42L8.92 4.62L8.79 5.00L8.69 15.12L8.78 15.38L8.88 15.50L9.25 15.70L10.00 15.82L10.62 15.74L11.00 15.58L11.22 15.38L11.31 15.12L11.22 5.00L11.08 4.62L10.75 4.34L10.25 4.18L9.62 4.20ZM13.62 7.23L13.25 7.41L13.09 7.62L13.02 8.00L13.01 15.12L13.08 15.38L13.29 15.62L13.62 15.77L14.38 15.79L15.12 15.60L15.42 15.38L15.52 15.12L15.52 7.88L15.38 7.57L15.00 7.35L14.12 7.19L13.75 7.20ZM5.38 10.25L4.88 10.40L4.58 10.62L4.48 10.88L4.48 15.12L4.62 15.43L5.00 15.65L5.88 15.81L6.50 15.73L6.75 15.59L6.92 15.37L6.99 15.00L6.97 10.88L6.84 10.50L6.62 10.32L6.25 10.20L5.50 10.23Z",
    slash:[{reihe:30,eintrag:()=>["daten","Daten","Dashboard mit Kennzahlen, Diagrammen und Tabellen",()=>elioKachel(elioArtNeu("daten")[1],fi(elioArtNeu("daten")[2])),{elio:"ausneu",art:"daten"},"diagramm dashboard chart grafik kennzahl statistik"]}],
    leer:()=>({stand:"",karten:[]}),
    html:elioDtHTML, nach:elioDtNach,
    menues:{
      dtplus:()=>`<div class="elio-mkopf">Diagramm aus Tabelle</div>`+elioDtTabListe("dtneu","diagramm")+`<div class="elio-mtr"></div><div class="elio-mkopf">Kennzahl aus Tabelle</div>`+elioDtTabListe("dtneu","zahl")+
        `<div class="elio-mtr"></div>`+elioMenuPunkt("dtwerteneu","","Diagramm mit neuer Wertetabelle",PLUS.replace(/<svg[^>]*>|<\/svg>/g,""))+elioMenuPunkt("dtneu","text|","Textkarte",I_AL)+
        `<div class="elio-mtr"></div><div class="elio-mkopf">Rechner</div>`+elioMenuPunkt("dtneu","rechner|pv","PV-Anlage mit Speicher",'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>')+
        elioMenuPunkt("dtneu","rechner|wallbox","Wallbox und E-Auto",'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
      dtq:()=>`<div class="elio-mkopf">Tabelle als ganze Karte zeigen</div>`+elioDtTabListe("dtneu","tabelle"),
      dtkm:()=>{ const r=elioAusGet(ELIO._ausAkt), k=r&&elioDtNorm(r.inhalt).karten.find(x=>x.id===elioDtSel(r)); if(!k) return ""; const q=elioDtTab(k);
        return `<div class="elio-mkopf">${esc0(k.titel||"Karte")}</div>`+(k.art==="diagramm"?elioMenuPunkt("dtpng","","Als Bild herunterladen",I_DL)+(q?elioMenuPunkt("dtqauf",q.id,`Tabelle „${esc0(q.titel)}“ öffnen`,I_TAB):elioMenuPunkt("dttabk","","Werte als Tabelle bearbeiten",I_TAB)):"")+
          (k.art==="rechner"?(q?elioMenuPunkt("dtqauf",q.id,`Werte-Tabelle „${esc0(q.titel)}“ öffnen`,I_TAB)+elioMenuPunkt("dtrelos","","Tabelle lösen (Werte bleiben in der Karte)",I_DTQ):elioMenuPunkt("dtretab","","Werte als Tabelle (auch für Excel)",I_TAB)+`<div class="elio-mkopf">Werte aus Tabelle holen</div>`+elioDtTabListe("dtretabw","t"))+elioMenuPunkt("dtrereset","","Auf Standardwerte zurücksetzen",I_UNDO):"")+
          (k.art==="zahl"&&q?`<div class="elio-mkopf">Spalte</div>`+elioDtSpalten(q).map(s=>`<button class="elio-mi${s===k.spalte?" akt":""}" data-p="dtspalte" data-v="${esc0(s)}"><span>${esc0(s)}</span></button>`).join(""):"")+
          `<div class="elio-mtr"></div>`+elioMenuPunkt("dtschieb","-1","Nach vorne",'<path d="M12 19V5M6 11l6-6 6 6"/>')+elioMenuPunkt("dtschieb","1","Nach hinten",'<path d="M12 5v14M6 13l6 6 6-6"/>')+
          `<div class="elio-mtr"></div>`+elioMenuPunkt("dtweg","","Karte entfernen",'<path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"/>'); },
      dtfarben:()=>{ const r=elioAusGet(ELIO._ausAkt), k=r&&elioDtNorm(r.inhalt).karten.find(x=>x.id===elioDtSel(r)); if(!k) return ""; const F=k.farben||{};
        return `<div class="elio-mkopf">Farben</div>`+elioDtFarbNamen(k).map(n=>`<button class="elio-mi" data-p="dtfarbe" data-v="${esc0(n)}"><i class="elio-dfsw" style="background:${esc0(F[n]||elioDtStdFarbe(k,n))}"></i><span>${esc0(n)}</span></button>`).join("")+
          (Object.keys(F).length?`<div class="elio-mtr"></div>`+elioMenuPunkt("dtfarbenweg","","Standardfarben",I_UNDO):""); },
      dtrech:()=>`<div class="elio-mkopf">So rechnen</div>`+Object.entries(ELIO_DFN).map(([f,t])=>elioMenuPunkt("dtfn",f,t,"")).join(""),
      dtquellen:()=>{ const r=elioAusGet(ELIO._ausAkt); if(!r) return ""; const K=elioDtNorm(r.inhalt).karten, M=new Map(), ohne=[];
        K.forEach(k=>{ if(k.art==="text"||k.art==="rechner"&&!elioDtTab(k)) return; const q=elioDtQuelle(k); if(!q){ ohne.push(k.titel||"Ohne Titel"); return; } const e=M.get(q.txt)||{q,karten:[]}; e.karten.push(k.titel||"Ohne Titel"); M.set(q.txt,e); });
        return `<div class="elio-mkopf">Woher die Zahlen kommen</div>`+[...M.values()].map(e=>`<button class="elio-mi elio-dqmi"${e.q.id?` data-p="dtqauf" data-v="${esc0(e.q.id)}"`:""}>${sv(e.q.id?I_TAB:I_DTQ)}<span><b>${esc0(e.q.txt)}</b><small>${esc0(e.karten.join(", "))}</small></span></button>`).join("")+
          (ohne.length?`<div class="elio-mi elio-dqmi ohne">${sv('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/>')}<span><b>Ohne Quelle</b><small>${esc0(ohne.join(", "))}</small></span></div>`:"")+(!M.size&&!ohne.length?`<div class="elio-mleer">Noch keine Zahlen</div>`:""); } },
    befehl:(r,p,v)=>{
      if(p==="dtsel"){ if(elioDtSel(r)===v) return; ELIO._dtSel=v?{r:r.id,k:v}:null; elioDtNeu(r); return; }
      if(p==="dtfilter"){ ELIO._dtFilter=v&&elioDtFilter(r)!==v?{r:r.id,v}:null; elioDtNeu(r); return; }
      if(p==="dtqauf"){ if(elioAusGet(v)) elioAusOeffnen(v); return; }
      if(p==="dtwerte"){ const s=r.id+"/"+v; ELIO._dtWerte=ELIO._dtWerte||{}; ELIO._dtWerte[s]=!ELIO._dtWerte[s]; elioDtNeu(r); return; }
      if(p==="dtbeispiel"){ elioDtAendern(r,D=>{ Object.assign(D,elioDtBeispiel()); }); if(r.titel==="Unbenannt"||r.autoTitel){ delete r.autoTitel; r.titel="Beispiel-Dashboard"; elioAusSpeichern(r); elioAusKartenNeu(r); elioDtNeu(r); } return; }
      if(p==="dtrewahl"){ const [kid,f,val]=v.split("|"); elioDtAendern(r,D=>{ const k=D.karten.find(x=>x.id===kid); if(!k) return false; k.werte=Object.assign({},k.werte,{[f]:+val}); }); return; }
      if(p==="dtneu"&&v.startsWith("rechner|")){ elioDtAendern(r,D=>{ const k=elioDtKNorm({art:"rechner",rechner:v.split("|")[1],titel:""},D.karten); D.karten.push(k); ELIO._dtSel={r:r.id,k:k.id}; }); return; }
      if(p==="dtneu"){ const [art,id]=v.split("|"); elioDtAendern(r,D=>{ const q=id&&elioAusGet(id), k=elioDtKNorm({art,titel:art==="text"?"Notiz":q?(art==="zahl"?"":q.titel):"",tabelle:id||"",breit:art!=="zahl"},D.karten);
          if(art==="zahl"&&q){ const S=elioDtSpalten(q); k.spalte=S[0]||""; k.funktion="summe"; k.titel=S[0]?`Summe ${S[0]}`:"Kennzahl"; }
          D.karten.push(k); ELIO._dtSel={r:r.id,k:k.id}; }); return; }
      if(p==="dtwerteneu"){ const t=elioAusNeu("tabelle",r.titel==="Unbenannt"||r.autoTitel?"Werte":r.titel+" – Werte",{zeilen:[["Bezeichnung","Wert"]]},false);
        const D=elioDtNorm(r.inhalt); D.karten.push(elioDtKNorm({art:"diagramm",titel:"",tabelle:t.id,breit:true},D.karten)); r.inhalt=D; elioAusSpeichern(r); elioAusOeffnen(t.id); return; }
      const sk=elioDtSel(r); if(!sk) return;
      if(p==="dtfarbe"){ const k0=elioDtNorm(r.inhalt).karten.find(x=>x.id===sk); if(!k0||typeof farbWahl!=="function") return; const an=document.querySelector('.elio-pille [data-m="dtfarben"]');
        farbWahl({anker:an,oben:true,wert:(k0.farben||{})[v]||elioDtStdFarbe(k0,v),leer:false,ok:c=>{ const x=elioAusGet(r.id); if(!x||!/^#[0-9a-f]{6}$/i.test(c||"")) return; elioDtAendern(x,D=>{ const k=D.karten.find(q=>q.id===sk); if(!k) return false; k.farben=Object.assign({},k.farben,{[v]:c}); }); }}); return; }
      if(p==="dtpng"){ const k=elioDtNorm(r.inhalt).karten.find(x=>x.id===sk); if(k) elioDtPng(r,k); return; }
      if(p==="dttabk"){ elioDtZuTabelle(r); return; }
      if(p==="dtretab"){ const D=elioDtNorm(r.inhalt), k=D.karten.find(x=>x.id===sk); if(!k) return; const t=elioReZuTabelle(r,k); k.tabelle=t.id; r.inhalt=D; elioAusSpeichern(r); elioAusOeffnen(t.id); return; }
      elioDtAendern(r,D=>{ const i=D.karten.findIndex(x=>x.id===sk), k=D.karten[i]; if(!k) return false;
        if(p==="dttyp") k.typ=v; else if(p==="dtbreit") k.breit=!k.breit; else if(p==="dtfn") k.funktion=v; else if(p==="dtspalte"){ const alt=`${ELIO_DFN[k.funktion||"summe"].split(" ")[0]} ${k.spalte||""}`.trim(); if(!k.titel||k.titel===alt||k.titel===`Summe ${k.spalte}`) k.titel=`${ELIO_DFN[k.funktion||"summe"].split(" ")[0]} ${v}`; k.spalte=v; }
        else if(p==="dtschieb"){ const j=i+(+v); if(j<0||j>=D.karten.length) return false; D.karten.splice(i,1); D.karten.splice(j,0,k); }
        else if(p==="dtweg"){ D.karten.splice(i,1); ELIO._dtSel=null; }
        else if(p==="dtfarbenweg") delete k.farben;
        else if(p==="dtrereset") k.werte={}; else if(p==="dtrelos"){ k.werte=Object.assign({},k.werte,elioReWerte(k).w); delete k.tabelle; } else if(p==="dtretabw") k.tabelle=v.split("|")[1]; else return false; }); },
    aktionen:{ dtcsv:elioDtCsv, dtsvg:r=>elioDtPng(r), dttab:elioDtZuTabelle },
    elio:{ wofuer:"daten (Dashboard: Kennzahlen, Diagramme, Tabellen – jede Zahl mit Quelle)", liste:"Dashboards und Diagramme (daten)",
      felder:{ dashboard:{type:"object",description:"nur daten: Dashboard wie bei Claude – Karten nebeneinander. Für PV- oder Wallbox-Berechnungen eine Karte art rechner nehmen (rechnet selbst, nichts selbst ausrechnen). Oben 2–4 Kennzahlen (art zahl), darunter Diagramme, ggf. eine Tabelle und ein kurzer Text mit der wichtigsten Erkenntnis. JEDE Karte mit Zahlen braucht quelle (woher, z. B. „vom Mitarbeiter genannt“, „Rechnung aus Tabelle X“, Datei-Name). Keine Zahlen erfinden. Sind die Zahlen in einer Tabelle dieses Chats: tabelle=id angeben – dann bleiben sie live (Diagramm: Werte kommen aus der Tabelle; Kennzahl: zusätzlich spalte + funktion). Gleiche Beschriftungen (z. B. Monate „Jan“, „Feb“) in allen Karten, damit Klick-Filter überall greift. Titel sagen, was die Karte zeigt.",
        properties:{stand:{type:"string",description:"z. B. „Stand 11.12.2026“ oder Zeitraum"},karten:{type:"array",items:{type:"object",properties:{
          art:{type:"string",enum:["zahl","diagramm","tabelle","text","rechner"]},titel:{type:"string"},
          farben:{type:"object",description:"diagramm/rechner, nur wenn der Mitarbeiter Farben will: Name der Reihe (bzw. des Ring-Stücks) → Farbe #RRGGBB",additionalProperties:{type:"string"}},
          rechner:{type:"string",enum:["pv","wallbox"],description:"rechner: Energieberechnung, rechnet selbst (Ergebnisse, Diagramme, Rechenweg). pv = PV mit Speicher/Wärmepumpe/E-Auto (Ertrag, Autarkie, Ersparnis, Amortisation); wallbox = Ladeleistung, Absicherung, Ladezeit, Spannungsfall, Kosten"},
          werte:{type:"object",description:"rechner: nur bekannte Eingaben, fehlende = Standardwert. pv: kwp, ertrag (kWh/kWp, Süd), ausrichtung (1 Süd, 0.95 SO/SW, 0.8 Ost-West), speicher (kWh), haushalt, wp (kWh/Jahr), ekm (km/Jahr), everb (kWh/100 km), zuhause (% Tage Auto tagsüber zu Hause), strompreis (ct/kWh), verguetung (ct/kWh, leer = EEG), kosten_pv (€/kWp), kosten_sp (€/kWh), steigerung (%/Jahr), betrieb (€/Jahr). wallbox: leistung (3.7/7.4/11/22 kW), akku (kWh), von, bis (%), verlust (%), km, verbrauch (kWh/100 km), strompreis, pvanteil (%), verguetung, benzin (l/100 km), benzinpreis (€/l), laenge (m), quer (mm²), hak (A), last (kW)"},quelle:{type:"string"},breit:{type:"boolean",description:"ganze Breite (sonst halbe; Kennzahlen stehen immer als Kacheln in einer Reihe)"},
          wert:{type:"number",description:"zahl: die Kennzahl"},einheit:{type:"string"},vergleich:{type:"string",description:"zahl: z. B. „+12 % zum Vorjahr“"},trend:{type:"string",enum:["hoch","runter"]},gut:{type:"string",enum:["hoch","niedrig"],description:"zahl: ist ein steigender Wert gut (hoch) oder schlecht (niedrig, z. B. Mängel)"},
          verlauf:{type:"array",items:{type:"number"},description:"zahl: kleiner Verlauf (z. B. Monate)"},rechnung:{type:"string",description:"zahl: wie gerechnet, z. B. „Summe Jan–Dez“"},
          typ:{type:"string",enum:["balken","quer","linie","flaeche","ring"],description:"diagramm: balken=Säulen (Vergleich, Monate), quer=Balken quer (lange Namen, Rangliste), linie/flaeche=Verlauf über Zeit, ring=Anteile (eine Reihe, max. 8 Teile)"},
          beschriftungen:{type:"array",items:{type:"string"}},reihen:{type:"array",items:{type:"object",properties:{name:{type:"string"},werte:{type:"array",items:{type:"number"}}},required:["werte"]}},
          tabelle:{type:"string",description:"id einer Tabelle dieses Chats als Live-Quelle"},spalte:{type:"string"},funktion:{type:"string",enum:["summe","mittel","anzahl","max","min"]},
          spalten:{type:"array",items:{type:"string"},description:"tabelle: Spaltenköpfe"},zeilen:{type:"array",items:{type:"array",items:{type:"string"}}},text:{type:"string",description:"text: 1–3 Sätze"}},required:["art","titel"]}}},required:["karten"]},
        diagramm:{type:"object",description:"nur daten, veraltet – lieber dashboard nehmen (ein einzelnes Diagramm)",properties:{typ:{type:"string",enum:["balken","linie","kreis"]},beschriftungen:{type:"array",items:{type:"string"}},reihen:{type:"array",items:{type:"object",properties:{name:{type:"string"},werte:{type:"array",items:{type:"number"}}},required:["werte"]}},einheit:{type:"string"}},required:["reihen"]} },
      felderAendern:{ karten_hinzufuegen:{type:"array",description:"nur daten: Teiländerung – diese Karten dazu (Felder wie bei dashboard.karten; optional nach=id: dahinter einfügen)",items:{type:"object"}},
        karten_aendern:{type:"array",description:"nur daten: Teiländerung – je Karte id plus NUR die Felder, die sich ändern",items:{type:"object",properties:{id:{type:"string"}},required:["id"]}},
        karten_entfernen:{type:"array",description:"nur daten: ids der Karten, die weg sollen",items:{type:"string"}} },
      teil:"Daten mit karten_hinzufuegen, karten_aendern (id + nur geänderte Felder) oder karten_entfernen",
      aus:inp=>{ if(inp.dashboard){ const K=[]; (inp.dashboard.karten||[]).forEach(a=>K.push(elioDtKNorm(a,K))); return {stand:elioDtTxt(inp.dashboard.stand),karten:K}; }
        const d=inp.diagramm||{}; return {stand:"",karten:[elioDtKNorm({art:"diagramm",titel:"",typ:d.typ,beschriftungen:d.beschriftungen,reihen:d.reihen,einheit:d.einheit,breit:true},[])]}; },
      hat:inp=>!!(inp.dashboard||inp.diagramm),
      nachtrag:(x,inp)=>{ if(!["karten_hinzufuegen","karten_aendern","karten_entfernen"].some(k=>Array.isArray(inp[k]))) return; const D=elioDtNorm(x.inhalt); let K=D.karten.slice();
        if(Array.isArray(inp.karten_entfernen)){ const s=new Set(inp.karten_entfernen.map(String)); K=K.filter(k=>!s.has(k.id)); }
        for(const a of inp.karten_aendern||[]){ const i=K.findIndex(k=>k.id===String(a&&a.id)); if(i<0) return {fehler:`Karte ${a&&a.id} gibt es nicht`}; const rest=K.filter((_,j)=>j!==i); K[i]=elioDtKNorm({...K[i],...a,id:K[i].id},rest); }
        for(const a of inp.karten_hinzufuegen||[]){ const k=elioDtKNorm({...a,id:""},K), j=a&&a.nach?K.findIndex(q=>q.id===String(a.nach)):-1; if(j>=0) K.splice(j+1,0,k); else K.push(k); }
        x.inhalt={stand:D.stand,karten:K}; },
      kurz:x=>{ const D=elioDtNorm(x.inhalt), sel=elioDtSel(x);
        return (D.stand?`Stand: ${D.stand}\n`:"")+D.karten.map(k=>{ const o={...k}; if(k.art==="diagramm"&&elioDtTab(k)){ const d=elioDtKDaten(k); o.beschriftungen=d.beschriftungen; o.reihen=d.reihen; o.hinweis="Werte live aus Tabelle – dort ändern"; }
          if(k.art==="zahl"&&elioDtTab(k)){ const W=elioDtKWert(k); o.wert=W.wert; o.rechnung=W.rechnung; }
          if(k.art==="rechner") Object.assign(o,elioReKurz(k));
          return (k.id===sel?"[VOM MITARBEITER AUSGEWÄHLT] ":"")+JSON.stringify(o); }).join("\n").slice(0,6000); } } });
