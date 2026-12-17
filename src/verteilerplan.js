/* ===== Verteilerpläne (Max 29.11.2026) =====
   Plansatz im Muster der Irrgang-/HagerCAD-Pläne, entsteht aus der Legende eines Verteilers:
   Deckblatt · Inhaltsverzeichnis · Hauptstromlaufplan je RCD-Gruppe mit Abgangstabelle · Betriebsmittelliste · Klemmenpläne (Auflegetabelle) am Ende.
   A3 quer (420 × 297 mm), Raster 11 Spalten × Zeilen A–G, Querverweise „Blatt-Zeile,Spalte“. Druck schwarz, auf Wunsch farbig.
   Daten: Legende (BMK, Absicherung, Pole, Bezeichnung) + am Stromkreis leitung, laenge (wie Leitungsrechner) und vp:{t2,w,ph,sym,leiste};
   Planangaben am Verteiler: vplan:{nr,index,anl,ort,best,angebot}. Notizen (Stift/Text) als planeintraege mit planId "vp:<Verteiler>:<Blatt>".
   Klemmen: je RCD-Gruppe eine Leiste -X1, -X2 …, alle Klemmen fortlaufend nummeriert (L, N, PE, Zusatzadern – wie Merten 11/2026), übrige Adern der Leitung als Reserve „?“.
   ΔU bei In des LS, cos φ = 1, κ = 56: 1-phasig 2·L·I/(56·A·230), 3-phasig √3·L·I/(56·A·400). Strom Ib bleibt leer (Max). */
const VPG=(()=>{
  let F=false, PC={}; const K="#111", NAVY="#222", GR="#5D6B7B", HELL="#EEF1F5", HELL2="#F6F8FA";
  const X=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  /* Merten-Plan: Betriebsmittelkennzeichen ohne führendes Minus (Q1, F76, CU1, PE1, X1, W8, A1, D1) */
  const BMK=t=>typeof t==="string"?t.replace(/^-(?=[A-Z]{1,3}\d)/,""):t;
  const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.s||2.5}" font-weight="${o.w||400}" fill="${o.f||K}" text-anchor="${o.a||"start"}"${o.r?` transform="rotate(${o.r} ${x} ${y})"`:""}>${X(BMK(s))}</text>`;
  const L=(x1,y1,x2,y2,w=.35,c=K,e="")=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${e}/>`;   /* 02.12.2026 wie hagerCAD: runde Strichenden – Ecken schließen sauber */
  const R=(x,y,w,h,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.f||"none"}" stroke="${o.s===undefined?K:o.s}" stroke-width="${o.w||.35}" ${o.rx?`rx="${o.rx}"`:""} ${o.e||""}/>`;
  const C=(x,y,r,o={})=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${o.f||"#fff"}" stroke="${o.s||K}" stroke-width="${o.w||.3}"/>`;
  /* Anschlusspunkte (Max 02.12.2026): schwarz und immer über den Linien – rahmen() sammelt sie und zeichnet sie zuletzt */
  let SCH_ENDE={};   /* rechtes Ende der N-/PE-Schiene im aktuellen Blatt (für die Stücke an den Abgriffen) */
  /* Abgriffpunkt. N/PE wie hagerCAD: am Punkt immer durchgezogen – je 2,2 mm nach links, nach rechts (nur wenn die Schiene weitergeht) und nach unten */
  const dot=(x,y,p)=>{ const c=F&&p?(p==="PE"?"#00A500":PC[p]||K):K; let s="";
    if(false){ const r=2.2, re=p==="PE"?(Math.abs(y-YPE)<.01&&SCH_ENDE.PE!=null?SCH_ENDE.PE:x):Math.abs(y-YB.N)<.01&&SCH_ENDE.N!=null?SCH_ENDE.N:Math.abs(y-YS.N)<.01&&SCH_ENDE.NS!=null?SCH_ENDE.NS:x; s+=L(f2(x-r),y,f2(Math.min(x+r,re)),y,.37,c)+L(x,y,x,f2(y+r),.37,c); }
    return s+`<circle class="vp-pkt" cx="${x}" cy="${y}" r=".68" fill="${c}"/>`; };   /* 02.12.2026 wie hagerCAD: farbig in Aderfarbe */
  const E=(x,y,rx,ry,w=.25)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${K}" stroke-width="${w}"/>`;
  const f2=v=>+v.toFixed(2);
  const DASH='stroke-dasharray=".83 .72"';   /* Wirklinie wie hagerCAD nachgemessen: sichtbar 1,2 mm Strich, 0,35 mm Lücke bei 0,37er Linie (runde Enden zählen mit) */
  const RX=380/11, RY=267/7;
  const rf=(b,x,y)=>`${b}-${"ABCDEFG"[Math.min(6,Math.max(0,Math.floor((y-15)/RY)))]},${Math.min(11,Math.max(1,Math.floor((x-25)/RX)+1))}`;
  let D={}, NBL=1, POS={}, EIN=false;

  /* Max 02.12.2026: beim A4-Druck wurden Raster-Ziffern/-Buchstaben abgeschnitten (Drucker lässt ~4 mm frei) – Rand 8 mm auf A3 = 5,7 mm auf A4 */
  const VP_RM=[+(404/390).toFixed(6),0,0,+(281/277).toFixed(6),+(8-20*404/390).toFixed(4),+(8-10*281/277).toFixed(4)];
  /* ---- Rahmen + Schriftfeld (DIN EN ISO 7200, Aufbau wie Irrgang-HagerCAD) ---- */
  function rahmen(nr,key,titel,unter,inhalt){ if(typeof VPC_NR!=="undefined") VPC_NR[key]=nr;
    let s=R(20,10,390,277,{w:.7});
    s+=L(25,15,405,15)+L(25,282,405,282)+L(25,10,25,287)+L(405,10,405,287);
    for(let i=0;i<11;i++){ const x=25+i*RX; if(i) s+=L(x,10,x,15,.25)+L(x,282,x,287,.25); s+=T(x+RX/2,13.58,i+1,{s:3,a:"middle",f:GR})+T(x+RX/2,285.58,i+1,{s:3,a:"middle",f:GR}); }   /* Max 02.12.2026: mittig im Kästchen */
    for(let i=0;i<7;i++){ const y=15+i*RY; if(i) s+=L(20,y,25,y,.25)+L(405,y,410,y,.25); s+=T(22.5,y+RY/2+1.08,"ABCDEFG"[i],{s:3,a:"middle",f:GR})+T(407.5,y+RY/2+1.08,"ABCDEFG"[i],{s:3,a:"middle",f:GR}); }
    { const P=[]; inhalt=String(inhalt).replace(/<circle class="vp-pkt"[^>]*\/>/g,m=>{ P.push(m); return ""; }); s+=inhalt+P.join(""); }
    /* Max 02.12.2026: Logo-Feld beginnt genau auf der Rasterlinie vor Spalte 9, Kennzeichenfeld auf der vor Spalte 11 */
    const y=252, rh=6, XLG=+(25+8*RX).toFixed(2), XKZ=+(25+10*RX).toFixed(2), G=k=>+(25+k*RX).toFixed(2); s+=R(25,y,380,30,{f:"#fff",w:.5});
    /* Schriftfeld (Max 02.12.2026, Variante A): jede senkrechte Linie auf einer Spaltenlinie des Rahmens –
       Änderung / Datum / Geändert in Spalte 1, 2, 3 · Planangaben Spalte 4 (Bezeichnung) und 5 (Wert) · Projekt Spalte 6–8 · Logo 9–10 · Kennzeichen 11 */
    const AE=[[25,G(1),"Änderung"],[G(1),G(2),"Datum"],[G(2),G(3),"Geändert"]], P0=G(3), P1=G(5), XP=P1;
    const xA=AE[AE.length-1][1];
    for(let i=1;i<5;i++) s+=L(25,y+i*rh,xA,y+i*rh,.2);
    AE.slice(1).forEach(([x])=>s+=L(x,y,x,282,.2)); s+=L(P0,y,P0,282)+L(XP,y,XP,282)+L(XLG,y,XLG,282)+L(XKZ,y,XKZ,282);
    ["3","2","1"].forEach((t,i)=>s+=T(26.5,y+i*rh+4.6,t,{s:3}));
    AE.forEach(([x0,x1,t])=>s+=T((x0+x1)/2,y+3*rh+4.6,t,{s:3,a:"middle"}));
    if(D.ik3) s+=T((AE[1][0]+AE[1][1])/2,y+4*rh+4.6,`Ik3: ${String(D.ik3).replace(".",",")} kA`,{s:3,a:"middle"}); if(D.ik1) s+=T((AE[2][0]+AE[2][1])/2,y+4*rh+4.6,`Ik1: ${String(D.ik1).replace(".",",")} kA`,{s:3,a:"middle"});
    const PA=[["Plan-Nr.",D.dok],["Datum",D.datum],["Erstellt",D.ers],["Bestätigt",D.best]];
    { const xs=G(4); for(let i=1;i<5;i++) s+=L(P0,y+i*rh,P1,y+i*rh,.2); s+=L(xs,y,xs,y+4*rh,.2);
      PA.forEach(([a,b],i)=>s+=T((P0+xs)/2,y+i*rh+4.6,a,{s:2.6,a:"middle"})+T((xs+P1)/2,y+i*rh+4.6,b||"",{s:3,w:600,a:"middle"})); }
    s+=T((P0+P1)/2,y+4*rh+4.6,D.netz,{s:3.2,a:"middle",w:700});
    if(D.angebot) s+=T(XP+2,y+4.8,"Projekt:",{s:2.8})+T(XP+20,y+4.8,String(D.kunde||"").length>28?String(D.kunde).slice(0,27)+"…":D.kunde,{s:3.4,w:700})+L(XP,y+6.5,XLG,y+6.5,.2)+T(XP+2,y+11.4,"Angebot:",{s:2.8})+T(XP+20,y+11.4,D.angebot,{s:3})+L(XP,y+13,XLG,y+13,.2);
    else s+=T(XP+2,y+4.8,"Projekt",{s:2.6,f:GR})+T(XP+2,y+10.9,String(D.kunde||"").length>32?String(D.kunde).slice(0,31)+"…":D.kunde,{s:4,w:700})+L(XP,y+13,XLG,y+13,.2);   /* ohne Angebot: Projektname groß über beide Zeilen */
    s+=T((XP+XLG)/2,y+21.6,titel,{s:5.4,a:"middle",w:700})+T((XP+XLG)/2,y+27.6,String(unter||"").length>38?String(unter).slice(0,37)+"…":unter,{s:3,a:"middle",f:GR});
    if(D.logo) s+=vpLogoEl(D.logo,XLG+5,y+9,XKZ-XLG-10,12,"xMidYMid meet");
    /* Kennzeichen (Max 02.12.2026): „=“ nur mit vergebener Anlage, statt „+HV“ Klartext „Verteiler: HV“ */
    const anl=String(D.anl||"").replace(/^=/,"").trim(), xk=XKZ+1.8;
    s+=T(xk,y+4.8,"Index",{s:2.6,f:GR})+T(405-1.8,y+4.8,String(D.index||"0"),{s:3.4,w:700,a:"end"})+L(XKZ,y+6.5,405,y+6.5,.2);
    if(anl) s+=T(xk,y+11.6,"Anlage",{s:2.6,f:GR})+T(405-1.8,y+11.6,String(anl).length>12?String(anl).slice(0,11)+"…":anl,{s:3,w:700,a:"end"});   /* lange Namen liefen über „Anlage“ */
    s+=T(xk,anl?y+18.2:y+12.4,D.kzLbl||"Verteiler",{s:2.6,f:GR})+T(xk,anl?y+22.2:y+18.4,(t=>t.length>19?t.slice(0,18)+"…":t)(String(D.titel||"")),{s:String(D.titel||"").length>14?3:3.6,w:700});   /* lange Namen kleiner statt abgeschnitten */
    s+=L(XKZ,y+24,405,y+24,.2)+T(xk,y+28.8,"Blatt",{s:2.6,f:GR})+T(405-1.8,y+28.8,`${nr} / ${NBL}`,{s:3.6,a:"end",w:700});
    /* 02.12.2026 (Max: „wieso nicht die ganze Breite?“): wie hagerCAD bis 5 mm an den Papierrand – der Rahmen wird auf die volle Seite gezogen.
       Gezeichnet wird weiter im alten Raster (20…410 × 10…287), die Gruppe skaliert es auf 5…415 × 5…292. */
    return `<svg viewBox="0 0 420 297" xmlns="http://www.w3.org/2000/svg" font-family="Carlito, Calibri, Liberation Sans, Arial, Helvetica, sans-serif" data-blatt="${X(key)}"><rect x="0" y="0" width="420" height="297" fill="#fff"/><g class="vp-rm" transform="matrix(${VP_RM.join(" ")})" stroke-linecap="round" stroke-linejoin="round">${s}</g></svg>`; }

  /* ---- Schaltzeichen (DIN EN 60617), Stromrichtung von oben nach unten ---- */
  /* Farbig (Max 02.12.2026): der Kontakt trägt die Farbe seines Leiters – sonst wechselt die Linie mitten im Gerät auf Schwarz */
  /* Funktionszeichen wie hagerCAD (Max/Maxi 02.12.2026, nachgemessen an Merten UV1.5 und Rescue/Schenk):
     "ls"   Leitungsschutzschalter: Pfeil von der Schaltstück-Spitze nach außen
     "fi"   Fehlerstromschutzschalter: Kreis am Festkontakt, Auslösepfeil zum Schaltstück (mit Querstrich)
     "fils" FI/LS, Außenleiter: thermischer Auslöser („Hütchen“) plus Auslösepfeil · "fiN" FI/LS, N-Pol: nur Auslösepfeil
     "hs"   Hauptschalter / Lasttrennschalter: Querstrich und Kreis am Festkontakt · "sch" Schütz: Halbkreis */
  /* Schaltstück-Geometrie. Länge 18 (LS, FI/LS, Aktor im Stromkreis) wie hagerCAD MBS/ADS nachgemessen (Rescue -F1.1, -F0.10, Max 02.12.2026):
     Leitungsende → Knick 6,1 mm, Schaltstück 3,0 mm nach links versetzt, oberes Ende 0,85 mm unter dem Leitungsende. Sonst wie bisher (Q0, FI). */
  const KGEO=len=>len===18?{a:5.4,b:11.5,dx:3,dt:.85}:{a:len*.3,b:len*.7,dx:len*.2,dt:len*.03};
  const KSPAN=len=>{ const G=KGEO(len); return G.b-G.a-G.dt; };   /* senkrechte Länge des Schaltstücks */
  function kontakt(x,y,mark,len=20,c0=K){ const c=K;   /* Merten: Schaltgerät innen schwarz, Aderfarbe nur außerhalb */
    const G=KGEO(len), a=G.a, b=G.b, tx=x-G.dx, ty=y+a+G.dt;
    /* Schmelzsicherung (D0/Neozed, Diazed, gG) wie hagerCAD -F10.0: Rechteck im Leiter, kein Schaltstück */
    if(mark==="si"){ const m=y+len*.5; return L(x,y,x,m-2,.37,c)+R(x-1.05,m-2,2.1,4,{w:.4,s:c,f:"#fff"})+L(x,m+2,x,y+len,.37,c); }
    /* 02.12.2026 wie hagerCAD: Schaltstück und Abgang als EIN Zug mit runder Verbindung – sonst spitze Außenecke am Knick */
    let s=L(x,y,x,y+a,.37,c)+`<path d="M${tx} ${ty} L${x} ${y+b} L${x} ${y+len}" fill="none" stroke="${c}" stroke-width=".37" stroke-linejoin="round" stroke-linecap="round"/>`;
    const bl=Math.hypot(x-tx,y+b-ty), ux=(tx-x)/bl, uy=(ty-y-b)/bl, nx=uy, ny=-ux;   /* u: Schaltstück nach oben, n: senkrecht nach links unten */
    const P=t=>[tx+(x-tx)*t,ty+(y+b-ty)*t], f=v=>+v.toFixed(2);
    const spitze=(qx,qy,dx,dy)=>`<path d="M${f(qx)} ${f(qy)} L${f(qx-dx*1.1-dy*.45)} ${f(qy-dy*1.1+dx*.45)} L${f(qx-dx*1.1+dy*.45)} ${f(qy-dy*1.1-dx*.45)} Z" fill="${c}"/>`;
    /* FI-Auslösepfeil wie hagerCAD nachgemessen (Rescue -F0.10, Max 02.12.2026): Schaft 3 mm vom Schaltstück schräg nach links unten,
       Dreieck mit der breiten Seite 0,73 mm vor dem Schaltstück, Spitze (leicht stumpf) zeigt nach außen auf den Querstrich bei 1,95 mm */
    const rein=t=>{ const [hx,hy]=P(t), g=(d,e)=>`${f(hx+nx*d+ux*e)} ${f(hy+ny*d+uy*e)}`;
      return `<path d="M${g(3,0)} L${g(0,0)}" fill="none" stroke="${c}" stroke-width=".37"/>`+`<path d="M${g(.73,.6)} L${g(.73,-.6)} L${g(1.65,0)} Z" fill="${c}" stroke="${c}" stroke-width=".22" stroke-linejoin="round"/>`+`<path d="M${g(1.95,.55)} L${g(1.95,-.55)}" fill="none" stroke="${c}" stroke-width=".37"/>`; };
    /* LS-Auslösepfeil wie hagerCAD -F1.1 (MBS), bei 6-facher Vergrößerung nachgemessen (Max 02.12.2026):
       setzt 0,83 mm UNTER dem oberen Ende am Schaltstück an, läuft senkrecht zum Schaltstück nach links unten, 2,96 mm lang,
       gefüllte Spitze 1,29 mm lang und 1,25 mm breit */
    if(mark==="ls"){ const [sx,sy]=P(.83/Math.hypot(x-tx,y+b-ty)), ex=sx+nx*2.96, ey=sy+ny*2.96, qx=ux, qy=uy;
      s+=L(f(sx),f(sy),f(ex-nx*1.1),f(ey-ny*1.1),.37,c)+`<path d="M${f(ex)} ${f(ey)} L${f(ex-nx*1.29+qx*.62)} ${f(ey-ny*1.29+qy*.62)} L${f(ex-nx*1.29-qx*.62)} ${f(ey-ny*1.29-qy*.62)} Z" fill="${c}" stroke="${c}" stroke-width=".2" stroke-linejoin="round"/>`; }
    if(mark==="fi"||mark==="fiN"||mark==="fils") s+=rein((mark==="fi"?1:WDY_FILS)/KSPAN(len));   /* wie hagerCAD (Rescue -F0.10, -F1.0): jeder Auslösepfeil trifft das Schaltstück genau auf Höhe der Wirklinie (Max 02.12.2026) */   /* Lage wie hagerCAD: FI/LS-Außenleiter unter dem Hütchen, N-Pol etwas höher */
    if(mark==="fi") s+=C(x,y+a+.5,.5,{s:c,w:.37});
    if(mark==="fils"){ const [ax,ay]=P(.04), q=(n,u)=>`${f(ax+nx*n+ux*u)} ${f(ay+ny*n+uy*u)}`;
      s+=`<path d="M${q(0,0)} L${q(.95,0)} L${q(.95,.95)} L${q(1.9,.95)} L${q(1.9,0)} L${q(2.8,0)}" fill="none" stroke="${c}" stroke-width=".37" stroke-linejoin="round" stroke-linecap="round"/>`; }
    if(mark==="hs") s+=L(x-1.2,y+a,x+1.2,y+a,.37,c)+C(x,y+a+.55,.5,{s:c,w:.37});
    /* NH-Sicherungslasttrennschalter (DIN EN 60617): Sicherung im Schaltstück, Lasttrenn-Kreis und Trennstrich am Festkontakt */
    if(mark==="nh"){ const [mx,my]=P(.5), hx=ux*1.9, hy=uy*1.9, wx=nx*.9, wy=ny*.9;
      s+=`<path d="M${f(mx-hx-wx)} ${f(my-hy-wy)} L${f(mx+hx-wx)} ${f(my+hy-wy)} L${f(mx+hx+wx)} ${f(my+hy+wy)} L${f(mx-hx+wx)} ${f(my-hy+wy)} Z" fill="#fff" stroke="${c}" stroke-width=".4"/>`+L(x-1.2,y+a,x+1.2,y+a,.37,c)+C(x,y+a+.55,.5,{s:c,w:.37}); }
    /* Schütz-Hauptkontakt wie hagerCAD (-K0 Rescue): kleiner Haken am Festkontakt nach links */
    if(mark==="sch") s+=`<path d="M${x} ${y+a} A.5 .5 0 0 1 ${x-1} ${y+a}" fill="none" stroke="${c}" stroke-width=".35"/>`; return s; }
  /* Wirklinie zwischen den Schaltstücken mehrpoliger Geräte – knapp unter den Spitzen, wie hagerCAD */
  /* Wirklinie (02.12.2026, Max: „man sieht das Schwarz unter der braunen Linie“): exakt am Schnittpunkt mit jedem Schaltstück berechnet und dort
     um Linienbreite + runde Kappe unterbrochen – die Striche stoßen an die Phasen an, liegen aber nirgends darunter. Pole im 5-mm-Raster ab x1, x2 immer. */
  const WSPALT=.4, wirkSeg=(P,yy,mitte,sp=WSPALT)=>{ let s=""; for(let i=0;i<P.length-1;i++) s+=L(f2(P[i]+sp),yy,f2(P[i+1]-sp),yy,.37,K,mitte||DASH); return s; };
  /* FI/LS-Wirklinie wie hagerCAD -F0.10 nachgemessen: keine Striche, sondern durchgezogen mit Mini-Dellen alle 0,76 mm (runde Kappen, die sich gerade berühren) */
  const DELLEN='stroke-dasharray=".53 .23"';   /* Dellen nur 0,04 mm tief je Seite wie Hager */
  const WDY_FILS=1.5;   /* FI/LS: Wirklinie 1,5 mm unter dem Schaltstück-Ende (Hager 1,36 mm × Blattmaßstab) – darüber sitzt das Hütchen frei */
  const wirk=(x1,x2,y,len,pfeilEnde,stil,dy=1)=>{ const G=KGEO(len), sp=KSPAN(len), off=-G.dx*((sp-dy)/sp), yy=f2(y+G.a+G.dt+dy), P=[]; for(let x=x1;x<=x2+.01;x+=5) P.push(x+off); if(Math.abs(P[P.length-1]-(x2+off))>.01) P.push(x2+off);
    /* FI/LS (Max 02.12.2026): Linie durchgehend von Schaltstück zu Schaltstück, UNTER dem braunen Schaltstück und dem blauen Pfeil – wie bei Hager */
    return pfeilEnde?wirkSeg(P,yy,stil,0):wirkSeg(P,yy,stil); };
  /* Schutzleiterzeichen am PE-Abgang wie Merten-Plan: Stich 1,5 mm nach rechts, drei Striche 3,3 / 2,1 / 1,1 mm hoch im Abstand 0,6 mm */
  const peZeichen=(x,y)=>{ const c=F?"#00A500":K; return L(x,y,x+1.5,y,.37,c)+L(x+1.5,y-1.65,x+1.5,y+1.65,.4,c)+L(x+2.1,y-1.05,x+2.1,y+1.05,.4,c)+L(x+2.7,y-.55,x+2.7,y+.55,.4,c); };
  const klemme=(x,y,p)=>C(x,y,.9,{s:F&&p==="N"?PC.N:F&&p==="PE"?"#00A500":K,w:.37});
  const pin=(x,y,t)=>T(x+.8,y,t,{s:2.6,f:GR});   /* waagerecht (nur noch Steuerstromlauf) */
  /* Klemmennummern wie Merten-Plan: um 90° gedreht, schwarz, links neben der Leitung – oben am Anfang des Geräts, unten an seinem Ende */
  const pinO=(x,y,t)=>(F?L(x,y-2.4,x,y,.37,K):"")+(t?T(x-.55,y-1.9,t,{s:2.6,r:-90,a:"end"}):""),   /* Merten: Gerät beginnt schwarz 2,4 mm über dem Anschluss, Nummer direkt am Farbwechsel */
    pinU=(x,y,t)=>t?T(x-.55,y-.4,t,{s:2.6,r:-90}):"";
  const geraetText=(x,y,Z)=>Z.map((t,i)=>t?T(x,y+(i?1.3:0)+i*2.9,t,{s:i?2.9:3.6,a:"end"}):"").join("");   /* feste Zeilen wie hagerCAD: fehlt ein Wert, bleibt seine Zeile leer (Max 02.12.2026) */   /* 02.12.2026 (Max: „Q unfassbar dick“): wie hagerCAD nachgemessen – BMK 3,1 mm normal, Daten 2,5 mm, Zeilenabstand 2,9 mm */
  function LP(x1,y1,x2,y2,p,w=.37){   /* Linienstärke wie hagerCAD 0,38 mm auf dem Blatt (vorher 0,45 → zu fett) */
    /* Linienarten 1:1 aus hagerCAD nachgemessen (Rescue-Plan, 02.12.2026): N = langer Strich + kurzer Strich (11,5 · 1,8 · 2 · 1,8 mm),
       PE = langer Strich + Punkt (14,5 · 1,6 · Punkt · 1,6 mm). Gilt farbig und schwarz-weiß gleich – nur die Farbe wechselt. Werte ohne die runden Enden (Strich + Linienbreite = sichtbar). */
    if(p==="N") return L(x1,y1,x2,y2,w,F?PC.N:K,'stroke-dasharray="11.13 2.17 1.63 2.17"');
    if(p==="PE") return L(x1,y1,x2,y2,w,F?"#00A500":K,'stroke-dasharray="14.13 1.97 .01 1.97"');
    return L(x1,y1,x2,y2,w,PC[p]||K); }
  /* Leiterzug über Ecken als EIN Pfad (02.12.2026, Max: „Ecken sind fatal“): Strichmuster läuft um die Ecke weiter,
     und wie bei hagerCAD ist jede Ecke durchgezogen – bei N/PE ein kurzes volles Stück je Schenkel über die Ecke */
  function LZ(pts,p,w=.37){ const c=p==="N"?(F?PC.N:K):p==="PE"?(F?"#00A500":K):PC[p]||K, d="M"+pts.map(q=>q.join(" ")).join(" L"),
      st=p==="N"?'stroke-dasharray="11.13 2.17 1.63 2.17"':p==="PE"?'stroke-dasharray="14.13 1.97 .01 1.97"':"";
    let s=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${st}/>`;
    if(st) for(let k=1;k<pts.length-1;k++){ const [a,b,e]=[pts[k-1],pts[k],pts[k+1]], u=(P,Q)=>{ const l=Math.hypot(Q[0]-P[0],Q[1]-P[1])||1; return [(Q[0]-P[0])/l,(Q[1]-P[1])/l]; }, r=1.4, v1=u(b,a), v2=u(b,e);
      s+=`<path d="M${f2(b[0]+v1[0]*r)} ${f2(b[1]+v1[1]*r)} L${b[0]} ${b[1]} L${f2(b[0]+v2[0]*r)} ${f2(b[1]+v2[1]*r)}" fill="none" stroke="${c}" stroke-width="${w}"/>`; }
    return s; }
  function linienLegende(x,y,h=7.6){ const it=F?[["L1","L1 braun"],["L2","L2 schwarz"],["L3","L3 grau"],["N","N blau"],["PE","PE grün-gelb"]]:[["L1","Außenleiter L1–L3"],["N","N Strich-Strich"],["PE","PE Strich-Punkt"]];
    const W=400-x, st=(W-32)/it.length; let s=R(x,y,W,h,{s:"#C9D1DB",w:.25,f:HELL2})+T(x+4,y+h/2+.9,F?"Leiterfarben":"Linienarten",{s:2.2,w:700,f:NAVY});
    it.forEach(([p,t],i)=>{ const lx=x+30+i*st, ym=y+h/2; s+=LP(lx,ym,lx+10,ym,p,.6)+T(lx+12,ym+.8,t,{s:1.9,f:GR}); }); return s; }
  /* Betriebsmittel-Symbole (Installationsschaltzeichen) für die Abgangstabelle */
  function verbraucher(x,y,sym){ sym=VP_SYM_ZEICHEN[sym]||sym;
    const q=inner=>L(x,y,x,y+1.2)+R(x-3,y+1.2,6,6,{f:"#fff"})+inner, cy=y+4.2, pt=(a,b)=>`<circle cx="${a}" cy="${b}" r=".6" fill="${K}"/>`, tx=t=>q(T(x,cy+.8,t,{s:t.length>2?1.5:1.9,a:"middle",w:700}));
    switch(sym){
      case "lampe": return L(x,y,x,y+1.2)+C(x,y+3.4,2.2)+L(x-1.55,y+1.85,x+1.55,y+4.95,.3)+L(x+1.55,y+1.85,x-1.55,y+4.95,.3);
      /* Steckdose wie bei Irrgang: Halbkreis, Schutzkontakt-Strich auf der runden Seite, Anschluss von oben; Drehstrom zusätzlich Schrägstrich und „3“ */
      case "sd": return L(x,y,x,y+2.2)+L(x-2.7,y+2.2,x+2.7,y+2.2)+`<path d="M${x-2.5} ${y+4.7} A2.5 2.5 0 0 1 ${x+2.5} ${y+4.7}" fill="none" stroke="${K}" stroke-width=".35"/>`;
      case "sd3": return L(x,y,x,y+2.2)+L(x-.9,y+1.6,x+.9,y+.4,.3)+T(x+1.3,y+1.4,"3",{s:1.5})+L(x-2.7,y+2.2,x+2.7,y+2.2)+`<path d="M${x-2.5} ${y+4.7} A2.5 2.5 0 0 1 ${x+2.5} ${y+4.7}" fill="none" stroke="${K}" stroke-width=".35"/>`;
      case "herd": return q(pt(x-1.4,cy-1)+pt(x+1.4,cy-1)+pt(x,cy+1.3));
      case "wm": return q(C(x,cy,2,{f:"none"}));
      case "tr": return q(C(x,cy,2,{f:"none"})+pt(x,cy));
      case "gs": return q(C(x,cy,2,{f:"none"})+C(x,cy,.9,{f:"none",w:.25}));
      case "ks": return q(L(x-2,cy,x+2,cy,.3)+L(x-1,cy-1.73,x+1,cy+1.73,.3)+L(x+1,cy-1.73,x-1,cy+1.73,.3));
      case "wr": return q(L(x-3,y+7.2,x+3,y+1.2,.3)+T(x-1.5,y+3.9,"=",{s:2,a:"middle"})+T(x+1.5,y+6.6,"~",{s:2,a:"middle"}));
      case "wb": return tx("EV"); case "wp": return tx("WP"); case "dl": return tx("DE"); case "knx": return tx("BUS"); case "it": return tx("IT");
      case "rl": return L(x,y,x,y+1.2)+C(x,cy,3)+T(x,cy+1,"M",{s:2.4,a:"middle",w:700});
      /* Beleuchtung */
      case "lband": return L(x,y,x,y+3)+L(x-3,y+3,x+3,y+3,.7)+L(x-3,y+1.8,x-3,y+4.2,.35)+L(x+3,y+1.8,x+3,y+4.2,.35);
      case "nl": return L(x,y,x,y+1.2)+C(x,y+3.4,2.2)+L(x-1.55,y+1.85,x+1.55,y+4.95,.3)+L(x+1.55,y+1.85,x-1.55,y+4.95,.3)+`<circle cx="${x}" cy="${y+3.4}" r=".75" fill="${K}"/>`;
      case "bm": return q(`<path d="M${x-2.2} ${cy+1.3} A2.2 2.2 0 0 1 ${x+2.2} ${cy+1.3} Z" fill="none" stroke="${K}" stroke-width=".3"/>`+L(x-2.3,cy-1.9,x-1.6,cy-1.2,.25)+L(x,cy-2.5,x,cy-1.6,.25)+L(x+2.3,cy-1.9,x+1.6,cy-1.2,.25));
      /* Steckdosen */
      case "sd2": return L(x,y,x,y+2.2)+L(x-.9,y+1.6,x+.9,y+.4,.3)+T(x+1.3,y+1.4,"2",{s:1.5})+L(x-2.7,y+2.2,x+2.7,y+2.2)+`<path d="M${x-2.5} ${y+4.7} A2.5 2.5 0 0 1 ${x+2.5} ${y+4.7}" fill="none" stroke="${K}" stroke-width=".35"/>`;
      /* Küche */
      case "bo": return q(R(x-2.1,cy-1.7,4.2,3.4,{w:.3})+L(x-2.1,cy-.8,x+2.1,cy-.8,.25)+L(x-1,cy+.6,x+1,cy+.6,.25));
      case "da": return q(`<path d="M${x-2.4} ${cy+1.5} L${x-1} ${cy-.6} L${x-1} ${cy-2} L${x+1} ${cy-2} L${x+1} ${cy-.6} L${x+2.4} ${cy+1.5} Z" fill="none" stroke="${K}" stroke-width=".3"/>`);
      case "mw": return tx("MW");
      /* Wärme und Wasser */
      case "hz": return q(`<path d="M${x-2.4} ${cy} L${x-1.8} ${cy-1.5} L${x-.6} ${cy+1.5} L${x+.6} ${cy-1.5} L${x+1.8} ${cy+1.5} L${x+2.4} ${cy}" fill="none" stroke="${K}" stroke-width=".3"/>`);
      case "ww": return tx("WW"); case "fbh": return tx("FBH"); case "hzg": return tx("HZG"); case "kli": return tx("AC");
      /* Energie */
      case "bat": return q(L(x-2.4,cy-.7,x+2.4,cy-.7,.35)+L(x-1.3,cy+.7,x+1.3,cy+.7,.9)+T(x+2.3,cy-1.3,"+",{s:1.4,a:"middle"}));
      case "uv": return tx("UV");
      /* Antriebe */
      case "pu": return L(x,y,x,y+1.2)+C(x,cy,3)+`<path d="M${x-2.6} ${cy+1.5} L${x} ${cy-3} L${x+2.6} ${cy+1.5}" fill="none" stroke="${K}" stroke-width=".3"/>`;
      case "lu": return L(x,y,x,y+1.2)+C(x,cy,3)+`<ellipse cx="${x}" cy="${cy}" rx="2.1" ry=".75" fill="none" stroke="${K}" stroke-width=".3" transform="rotate(35 ${x} ${cy})"/><ellipse cx="${x}" cy="${cy}" rx="2.1" ry=".75" fill="none" stroke="${K}" stroke-width=".3" transform="rotate(-55 ${x} ${cy})"/>`;
      case "tor": return tx("TOR");
      /* Kommunikation und Sicherheit */
      case "kl": return L(x,y,x,y+2.2)+L(x-2.6,y+2.2,x+2.6,y+2.2)+`<path d="M${x-2.4} ${y+2.2} A2.4 2.4 0 0 0 ${x+2.4} ${y+2.2}" fill="none" stroke="${K}" stroke-width=".35"/>`;
      case "sat": return q(L(x,cy+2.2,x,cy-.4,.3)+L(x,cy-.2,x-1.9,cy-2.2,.3)+L(x,cy-.2,x+1.9,cy-2.2,.3));
      case "rm": return tx("RM"); case "ema": return tx("EMA");
      case "ht": return tx("HT"); case "sa": return tx("SA"); case "st": return tx("ST"); case "we": return tx("WE"); case "sb": return tx("SB"); case "em": return tx("EM");
      case "az": return tx("AZ"); case "rwa": return tx("RWA"); case "pc": return tx("PC"); case "rj": return tx("RJ"); case "tv": return tx("TV"); case "toe": return tx("TÖ"); case "cam": return tx("CAM");
      case "vst": return L(x,y,x,y+1.2)+`<path d="M${x-2.8} ${y+1.2} L${x+2.8} ${y+1.2} L${x} ${y+6.4} Z" fill="none" stroke="${K}" stroke-width=".35"/>`;
      case "kein": return "";
    } return q(""); }

  /* ---- Hauptstromlaufplan ---- */
  /* 02.12.2026 (Max, Vorbild hagerCAD): Sammelschienen oben eng zusammen (2,5 mm), RCD-Schiene direkt darunter, LS gleich darunter –
     der Rest des Blattes gehört den Abgängen. YLS = Oberkante LS, YK2 = Oberkante Schütz-/Aktorkontakt */
  const YB={L1:24,L2:26.5,L3:29,N:31.5}, YS={L1:62,L2:64.5,L3:67,N:69.5}, YLS=78, YK2=108; let YPE=160, YKL=168, YT=176;   /* 02.12.2026: Tabelle höher gerückt – Bezeichnung bekommt 31 mm statt 15,5 mm (wie hagerCAD) */
  /* Max 02.12.2026: Zeilen ohne Werte im ganzen Verteiler (Delta U / Kabel Länge ohne Längen, Strom Ib) fallen weg. Die Bezeichnung bleibt
     unten gleich groß, die Tabelle wird oben kürzer und PE-Schiene + Klemmen rücken um den gewonnenen Platz nach unten (mehr Luft im Stromlauf).
     Ohne eigene Unterkante: die Bezeichnung läuft bis ans Schriftfeld, keine Doppellinie mehr. */
  const ZALLE=[["w","Kabel BMK",5],["typ","Kabel Typ",5],["qs","Querschnitt",5],["du","Delta U %",5],["len","Kabel Länge",5],["nr","Abgang BMK",5],["ib","Strom Ib",5],["sym","Betriebsmittel",8]];
  let ZEILEN=ZALLE, ZY={};
  function tabSetzen(mitLen,mitIb){ ZEILEN=ZALLE.filter(([k])=>!((k==="du"||k==="len")&&!mitLen)&&!(k==="ib"&&!mitIb)); let y=0; ZY={}; ZEILEN.forEach(([k,,h])=>{ ZY[k]=y; y+=h; }); ZY.bez=y; const off=43-y; YT=176+off; YPE=160+off; YKL=168+off; }
  tabSetzen(true,true);
  const zZ=(z,k,h)=>ZY[k]==null?"":z(k==="len"?"laenge":k==="nr"?"abg":k==="typ"?"kab":k,YT+ZY[k],h);
  function tabelle(){ let s=L(25,YT,405,YT), y=YT;
    ZEILEN.forEach(([,t,h])=>{ s+=T(26.5,y+h/2+1.1,t,{s:3,f:K}); y+=h; s+=L(25,y,405,y,.15,"#9AA5B1"); });
    s+=T(26.5,y+5,"Bezeichnung",{s:3,f:GR})+T(26.5,y+9,"Abgänge",{s:3,f:GR});
    return s+L(48,YT,48,252,.25); }
  function tabWert(xm,v){ let s="", y=YT; ZEILEN.forEach(([k,,h])=>{ if(k==="sym"){ if(v.sym) s+=verbraucher(xm,y+.2,v.sym); } else if(v[k]) s+=T(xm,y+4,v[k],{s:3.2,a:"middle",w:400}); y+=h; });
    /* Bezeichnung (Bug 02.12.2026: „Küche rechts“ ragte ins Betriebsmittel-Feld): Platz von unten bis zur Feldkante sind 15,5 mm.
       Breite wird je Zeichen geschätzt (fett 0,6 × Schriftgröße); zu lang → an einem Leerzeichen auf zwei Zeilen, dann kleiner, zuletzt gekürzt */
    const H=250-YT-ZY.bez-2.5, br=(t,g,f)=>[...String(t)].reduce((w,ch)=>w+(/[iIl.,:;|!' ]/.test(ch)?.3:/[mwMWÄÖÜ]/.test(ch)?.85:.58)*(f?1.04:1),0)*g;
    /* 02.12.2026 (Max: „Steckdosen al…“ winzig): Was und Wo dürfen je auf mehrere Zeilen umbrechen – nebeneinander ist Platz.
       Erst bei mehr als vier Zeilen wird die Schrift kleiner, gekürzt wird nur noch im Notfall. Steht Wo gleich Was, entfällt Wo. */
    let a=String(v.t1||"").trim(), c=String(v.t2||"").trim(); if(c&&c.toLowerCase()===a.toLowerCase()) c="";
    const umbr=(t,g,f)=>{ if(!t) return []; const W=t.split(/\s+/), Z=[]; let z=""; W.forEach(w=>{ const n=z?z+" "+w:w; if(z&&br(n,g,f)>H){ Z.push(z); z=w; } else z=n; }); if(z) Z.push(z); return Z; };
    const MAXZ=Math.max(3,Math.min(8,Math.floor(((v.bw||22)-2)/5))); let gr=4.2, A=[], Cz=[];
    for(;;){ A=umbr(a,gr,1); Cz=umbr(c,gr,0); if((A.length+Cz.length<=MAXZ&&[...A.map(t=>br(t,gr,1)),...Cz.map(t=>br(t,gr,0))].every(w=>w<=H))||gr<=2.6) break; gr=+(gr-.1).toFixed(1); }
    const fit=(t,f)=>{ t=String(t); if(br(t,gr,f)<=H) return t; while(t.length>1&&br(t+"…",gr,f)>H) t=t.slice(0,-1); return t.trimEnd()+"…"; };
    if(A.length+Cz.length>MAXZ){ const na=Math.max(1,Math.min(A.length,MAXZ-Math.min(Cz.length,1))); if(A.length>na){ A=A.slice(0,na); A[na-1]=A[na-1]+"…"; } Cz=Cz.slice(0,MAXZ-A.length); }
    const Z=[...A.map(t=>[t,1]),...Cz.map(t=>[t,0])], sp=+(gr*1.25).toFixed(2), x0=Math.max(48.6+gr*.8,xm+gr*.4-(Z.length-1)*sp/2);
    return s+Z.map(([t,f],i)=>T(+(x0+i*sp).toFixed(2),249,fit(t,f),{s:gr,r:-90,w:f?600:400})).join(""); }
  /* Unterbrechungspfeile (Max/Maxi 02.12.2026): kleine Ordnungsziffer am Pfeil – fortlaufend über den ganzen Plan,
     der ankommende Pfeil auf dem Zielblatt trägt dieselbe Ziffer. So gehören Pfeile eindeutig zusammen, auch wenn viele nebeneinander stehen.
     id = Verbindung (gleich für abgehenden und ankommenden Pfeil); vergeben wird beim ersten Auftreten. */
  /* Ordnungsziffern: aus dem HagerCAD-Import fest übernommen (Max 02.12.2026: „übernehmen, was in der Originalzeichnung ist“), sonst fortlaufend – feste Ziffern werden dabei übersprungen */
  let ORD={}, ORDN=0, ORDFEST={}, ORDBELEGT=new Set();
  const ord=(id,fest)=>{ if(!id) return ""; if(ORD[id]) return ORD[id]; const f=+(fest||ORDFEST[id]||0); if(f) return ORD[id]=f; do ORDN++; while(ORDBELEGT.has(ORDN)); return ORD[id]=ORDN; };
  /* N/PE an Blattanfang und -ende (Max 02.12.2026, wie hagerCAD Merten): unter der Beschriftung am Pfeil durchgezogen statt Strich-Strich */
  const pfeilVoll=(xa,xb,y,t)=>t==="N"||t==="PE"?L(f2(xa),y,f2(xb),y,.37,t==="N"?(F?PC.N:K):(F?"#00A500":K)):"";
  function pfeilR(x,y,ref,t,id){ const n=ord(id); return pfeilVoll(x-(n?9:6),x,y,t)+`<path d="M${x} ${y-1.1} L${x+2.6} ${y} L${x} ${y+1.1} Z" fill="${K}"/>`+T(x+3.4,y+.9,ref,{s:2.4,f:GR})+(n?T(x-.6,y-.5,String(n),{s:2,a:"end"})+T(x-5,y-.5,t,{s:2,a:"end",f:GR}):T(x-.6,y-.5,t,{s:2,a:"end",f:GR})); }
  function pfeilL(x,y,ref,t,id){ const n=ord(id); return pfeilVoll(x,x+(n?4.6:.6)+(t.length+2+String(ref||"").length)*1.15+1,y,t)+`<path d="M${x} ${y-1.1} L${x-2.6} ${y} L${x} ${y+1.1} Z" fill="${K}"/>`+(n?T(x+.6,y-.5,String(n),{s:2})+T(x+4.6,y-.5,`${t}  ${ref}`,{s:2,f:GR}):T(x+.6,y-.5,`${t}  ${ref}`,{s:2,f:GR})); }   /* Verweis rechts vom Pfeil – links ist kein Platz bis zum Rahmen */
  function schienen(x1,x2,o){ let s=""; const xL=o.xL||x1, eMax=o.ende?Math.max(xL+6,...["L1","L2","L3","N"].map(p=>o.ende[p]).filter(v=>v!=null)):x2,
      bis=p=>o.ende&&o.ende[p]!=null?Math.max(xL+6,o.ende[p]):o.ende?eMax:x2;   /* wie Merten: Leiter ohne Abgriff enden mit den anderen, nicht am Blattrand */ SCH_ENDE={N:bis("N"),PE:bis("PE")};
    /* unter den Verweisen „N 3-B,11“ am Blattanfang durchgezogen – sonst fehlt die Linie genau unter der Schrift (Max 02.12.2026) */
 ["L1","L2","L3","N"].forEach(p=>{ s+=LP(xL,YB[p],bis(p),YB[p],p); if(o.links) s+=pfeilL(x1,YB[p],o.links,p,o.idL&&o.idL+p); else if(!o.xL) s+=T(x1-1,YB[p]+.9,p,{s:2.4,a:"end",f:GR}); if(o.rechts) s+=pfeilR(x2,YB[p],o.rechts,p,o.idR&&o.idR+p); });
    const xl=o.links?x1+18:o.xL?o.xL+3:x1+5;   /* links Fortsetzung: Verweise „L1 3-A,11“ stehen am Schienenanfang – Name dahinter */
    s+=T(xl,YB.L1-1.8,"-CU1",{s:3.6})+LP(x1,YPE,bis("PE"),YPE,"PE")+T(xl,YPE-1.6,"-PE1",{s:3.6});   /* wie Merten: PE1 */
    if(o.links) s+=pfeilL(x1,YPE,o.links,"PE",o.idL&&o.idL+"PE"); if(o.rechts) s+=pfeilR(x2,YPE,o.rechts,"PE",o.idR&&o.idR+"PE");
    if(o.einsp) s+=T((o.xL||x1)+18,YB.L1-1.6,o.einsp,{s:2.3,f:GR}); return s; }
  function rcdK(g,xr){ let s=""; const P=g.zwei?["L1","N"]:["L1","L2","L3","N"], tp=g.zwei?["1","3"]:["1","3","5","7"], bt=g.zwei?["2","4"]:["2","4","6","8"];   /* Anschlüsse wie hagerCAD: N = 7/8 bzw. 3/4 */
    P.forEach((p,i)=>{ const x=xr+i*5; s+=LP(x,YB[p],x,38,p)+dot(x,YB[p],p)+kontakt(x,38,"fi",16,PC[p]||K)+LP(x,54,x,YS[p],p)+pinO(x,38,tp[i])+pinU(x,54,bt[i]); });   /* N-Ecke am FI-Ausgang durchgezogen wie hagerCAD */
    const w=(P.length-1)*5;
    s=wirk(xr,xr+w,38,16)+s;   /* hagerCAD: kein IΔ-Kasten – die FI-Funktion zeigt der Auslösepfeil, Bemessungsfehlerstrom und Typ stehen im Text */
    return s+geraetText(xr-7,38,[g.kz,g.code,g.in&&`${g.in} A`,g.idn&&`${g.idn} mA`,g.typ]); }   /* wie hagerCAD -F1.0: CDS / 40 A / 30 mA / A */
  function kreis(k,xc,blatt,tap,o){ let s=""; const ph=k.p3?["L1","L2","L3"]:[k.ph], n=ph.length, wEnde=xc+(n+1)*5;
    /* Markierung deckt den ganzen Abgang ab: vom Abgriff an der Schiene bis unter die Bezeichnung, inklusive Gerätetexte links */
    const bY=Math.min(...ph.map(p=>tap[p]),tap.N)-2.5, bX=xc-17, bW=breite(k)-2, bH=250.5-bY;
    const hl=o.sel===k.id||(o.msel&&o.msel.has(k.id))?`<rect x="${bX}" y="${bY}" width="${bW}" height="${bH}" rx="1" fill="#FFD54F" fill-opacity=".55" stroke="#E0A800" stroke-width=".35" style="mix-blend-mode:multiply" pointer-events="none"/>`:"";
    const U=k.ueber, KT=U?[]:(k.kontakte||[]).slice(0,2);
    ph.forEach((p,i)=>{ const x=xc+i*5; s+=LP(x,tap[p],x,YLS,p)+dot(x,tap[p],p)+kontakt(x,YLS,k.rcbo?"fils":k.sich?k.sich.art:"ls",18,PC[p]||K)+pinO(x,YLS,String(1+2*i))+pinU(x,YLS+18,String(2+2*i));
      POS[`${k.kz}:${1+2*i}`]=POS[`${k.kz}:${2+2*i}`]=rf(blatt,xc,YLS+9);
      /* KNX-Aktorkanal wie hagerCAD (Plan Schenk, Maxi): einfacher Schließer ohne Funktionszeichen und ohne Anschlussnummern – Schütz behält den Halbkreis */
      if(U&&U.k[i]){ const c=U.k[i]; s+=LP(x,YLS+18,x,YK2,p)+kontakt(x,YK2,U.akt?"":"sch",16,PC[p]||K)+(U.akt?"":pinO(x,YK2,c[0])+pinU(x,YK2+16,c[1]))+LP(x,YK2+16,x,YKL-.8,p); POS[`${U.bmk}:${c[0]}`]=POS[`${U.bmk}:${c[1]}`]=POS[`${U.bmk}|${c[2]}`]=rf(blatt,x,YK2+8); }
      else if(KT.length&&!k.intern){ let y=YLS+18; KT.forEach((c,j)=>{ const yk=YK2+j*28; s+=LP(x,y,x,yk,p)+kontakt(x,yk,"",16,PC[p]||K);
          if(!i) s+=pinO(x,yk,c.pins[0]||"")+pinU(x,yk+16,c.pins[c.pins.length-1]||"");
          y=yk+16; }); s+=LP(x,y,x,YKL-.8,p); }
      else if(k.vp&&k.vp.akt&&!k.intern){ s+=LP(x,YLS+18,x,YK2,p)+kontakt(x,YK2,"",16,PC[p]||K)+LP(x,YK2+16,x,YKL-.8,p); }
      else s+=LP(x,YLS+18,x,k.intern?YPE-22.6:YKL-.8,p); });
    if(!U&&KT.length&&!k.intern) KT.forEach((c,j)=>{ const yk=YK2+j*28; if(c.pins.length>=2){ const kk=`${c.bmk}|${c.pins[0]}-${c.pins[c.pins.length-1]}`; if(!POS[kk]) POS[kk]=rf(blatt,xc,yk+8); }   /* Querverweis für den Kontaktspiegel im Steuerstromlauf (03.12.2026) */
    if(n>1) s+=L(xc-1.8,yk+8.3,xc+n*5-1.8,yk+8.3,.37,K,DASH); s+=geraetText(xc-4.4,yk+3,[c.bmk,c.bez||"",POS[c.bmk]?"/"+POS[c.bmk]:c.ref?"/"+c.ref:""]); });
    else if(!U&&k.vp&&k.vp.akt&&!k.intern){ const [ab,...kn]=String(k.vp.akt).split(" "); s+=geraetText(xc-4.4,YK2+3,[ab,kn.join(" ")]); }
    if(U){ if(n>1) s+=L(xc-1.8,YK2+8.3,xc+n*5-1.8,YK2+8.3,.37,K,DASH); s+=geraetText(xc-4.4,YK2+3,U.akt?[U.bmk,`Kanal ${U.kanal}`,U.kan?`${U.kan} fach`:""]:[U.bmk,POS[U.bmk]?"/"+POS[U.bmk]:""]); }
    /* FI/LS (hagerCAD): der N-Pol schaltet mit – eigener Kontakt mit Auslösepfeil, Wirklinie über alle Pole, kein IΔ-Kasten */
    const nPol=k.rcbo&&k.funk.includes("N");
    if((n>1&&!(k.sich&&k.sich.art==="si"))||nPol) s=wirk(xc,nPol?xc+n*5:xc+(n-1)*5,YLS,18,nPol&&k.rcbo,k.rcbo?DELLEN:"",k.rcbo?WDY_FILS:1)+s;   /* Schmelzsicherungen schalten nicht gemeinsam – keine Wirklinie */
    if(k.sich) s+=geraetText(xc-(k.sich.art==="nh"?6:4.4),YLS+.35,[k.kz,k.code,k.sich.kl,k.sich.In&&`${k.sich.In} A`,k.sich.gr]);   /* Text wie hagerCAD: gG / 63 A / D02 */
    else s+=geraetText(k.rcbo?xc-6.2:xc-6,YLS+.35,[k.kz,k.code,k.c,k.In&&`${String(k.In).replace(".",",")} A`,k.icn&&`${k.icn} kA`,...(k.rcbo?[k.idn&&`${k.idn} mA`,k.fityp]:[])]);   /* wie hagerCAD: MBS / B / 16 A / 6 kA – FI/LS dazu 30 mA / A */
    POS[k.kz]=rf(blatt,xc,YLS+9);
    /* Abgang zur Steuerung (z. B. DALI-Gateway F78 im Merten-Plan): keine Klemmen, kein Kabel – jeder Leiter endet 20 mm über -PE1 mit Pfeil nach unten,
       links daneben gedreht „Ordnungsziffer Leiter“ (10 L3), darunter der Verweis in den Steuerstromlauf (3-A,1). N läuft mit (beim FI/LS über seinen Pol). */
    if(k.intern){ const S=k.intern, YA=YPE-20, xnI=xc+n*5, nPolI=k.rcbo&&k.funk.includes("N"), L_=[...ph.map((p,i)=>[xc+i*5,p]),...(k.funk.includes("N")?[[xnI,"N"]]:[])];
      if(k.funk.includes("N")) s+=nPolI?L(xnI,tap.N,xnI,YLS,.37,F?PC.N:K)+dot(xnI,tap.N,"N")+kontakt(xnI,YLS,"fiN",18)+pinO(xnI,YLS,String(1+2*n))+pinU(xnI,YLS+18,String(2+2*n))+LP(xnI,YLS+18,xnI,YA-2.6,"N")
        :L(xnI,tap.N,xnI,YLS+18,.37,F?PC.N:K)+LP(xnI,YLS+18,xnI,YA-2.6,"N")+dot(xnI,tap.N,"N");
      L_.forEach(([x,p])=>{ const nr=ord(`st:${S.id}:${p}`), pos=POS[`st:${S.id}:${p}`]||POS["st:"+S.id]||""; POS[`stq:${S.id}:${p}`]=rf(blatt,x,YA);
        s+=`<path d="M${x-.55} ${f2(YA-2.6)} L${x+.55} ${f2(YA-2.6)} L${x} ${YA} Z" fill="${K}" stroke="${K}" stroke-width=".2" stroke-linejoin="round"/>`
          +T(x-.6,YA-3.4,[nr||"",p].filter(Boolean).join(" "),{s:2.2,r:-90})+(pos?T(x-.6,YA+11,pos,{s:2.2,r:-90}):""); });
      s+=tabWert(xc+2.5,{t1:k.t1,t2:k.t2||S.name||""});   /* wie Merten: in der Tabelle nur die Bezeichnung */
      s+=hl; if(o.hits){ const xm=xc+2.5; s+=`<rect data-vpk="${X(k.id)}" x="${bX}" y="${bY}" width="${bW}" height="${bH}" fill="#000" fill-opacity="0" style="cursor:pointer"/>`+`<rect data-vpk="${X(k.id)}" data-vpz="bez" x="${xc-6}" y="${YT+ZY.bez}" width="${xm+1.1-(xc-6)}" height="17" fill="#000" fill-opacity="0" style="cursor:text"/>`; } return s; }
    const xn=xc+n*5, xp=xn+5, tapN=tap.N;
    const hatN=k.funk.includes("N"), hatPE=k.funk.includes("PE"), dL=k.ans==="direkt"||k.ans==="l", dN=k.ans==="direkt"||k.ans==="npe", dPE=dN||k.ans==="pe";
    const nVoll=F?PC.N:K;   /* N-Abgriff wie hagerCAD: vom Abgriff bis unter das Gerät durchgezogen, erst danach Strich-Strich */
    if(hatN) s+=nPol?L(xn,tapN,xn,YLS,.37,nVoll)+dot(xn,tapN,"N")+kontakt(xn,YLS,"fiN",18,PC.N||K)+pinO(xn,YLS,String(1+2*n))+pinU(xn,YLS+18,String(2+2*n))+LP(xn,YLS+18,xn,YKL-.8,"N"):L(xn,tapN,xn,YLS+18,.37,nVoll)+LP(xn,YLS+18,xn,YKL-.8,"N")+dot(xn,tapN,"N"); if(hatPE) s+=LP(xp,YPE,xp,YKL-.8,"PE")+dot(xp,YPE,"PE");
    /* Zusatzadern (z. B. DALI DA+/DA−) rechts neben PE: eigene Farbe im Verteiler, auf Wunsch über Hilfskontakte am Schutzgerät mit getrennt */
    const Z=k.zus||[], xz0=(hatPE?xp:hatN?xn:xc+(n-1)*5)+5;
    /* DALI & Co. wie Merten-Plan (02.12.2026): Adern mit Ziel (z. B. „-D1 DA+“) werden auf dem Blatt gesammelt und gemeinsam nach oben, quer und
       rechts mit Pfeil + Ziel herausgeführt (hslpBlatt → zusFuehrung). Ohne Ziel bleibt der kurze Anschluss mit Dreieck. Linie 0,25 mm wie Merten. */
    Z.forEach((z,j)=>{ const x=xz0+j*5, c=F?vpAderHex(z.i||z.a):K, ziel=String(z.z||"").trim();
      if(ziel) ZUS.push({x,z:ziel,c,y:k.zusHk?YLS:YLS-2.8,adr:z.adr||"",nr:z.nr||""});
      else s+=`<path d="M${x-.9} ${YLS-5} L${x+.9} ${YLS-5} L${x} ${YLS-2.8} Z" fill="${c}"/>`+T(x+.7,YPE-4,z.f,{s:1.8,r:-90,f:GR});
      if(k.zusHk){ s+=(ziel?"":L(x,YLS-2.8,x,YLS,.37,c))+kontakt(x,YLS,"",18,c)+L(x,YLS+18,x,YKL-.8,.37,c); }   /* Max 02.12.2026: DALI-Adern dick – in der Verteilung 1,5 mm² flexibel, keine Busleitung */
      else s+=L(x,YLS-2.8,x,YKL-.8,.37,c); });
    if(Z.length===2&&Z.every(z=>/^DA/.test(z.f))) s+=T(xz0+2.5,YPE-4.5,"+/-",{s:2.9,a:"middle"});   /* wie Merten: „+/-“ über den DALI-Klemmen */
    /* Hilfskontakte: eigene Wirklinie 1,5 mm tiefer, lange Striche wie Merten (sichtbar 2,1 mm / 0,85 mm) */
    if(k.zusHk&&Z.length) s=wirk(nPol?xn:xc+(n-1)*5,xz0+(Z.length-1)*5,YLS,18,false,'stroke-dasharray="1.73 1.22"',(k.rcbo?WDY_FILS:1)+1.5)+s;
    const KL=[...ph.map((p,i)=>[xc+i*5,String(k.kl[i]??""),dL,p]),hatN&&[xn,String(k.klN||"N"),dN,"N"],hatPE&&[xp,String(k.klPE||"PE"),dPE,"PE"],...Z.map((z,j)=>[xz0+j*5,String((k.klZ||[])[j]||z.f),false,"Z"])].filter(Boolean);
    KL.forEach(([x,t,d,p])=>{ s+=d?LP(x,YKL-.8,x,YKL+.6,p)+`<path d="M${x-.85} ${YKL+.4} L${x+.85} ${YKL+.4} L${x} ${YKL+2} Z" fill="${K}"/>`:klemme(x,YKL,p)+T(x-.55,YKL-1.5,t,{s:2.6,r:-90}); });
    /* Merten: Außenleiter und Zusatzadern laufen das letzte Stück vor der Klemme schwarz, N und PE bleiben farbig; am PE-Abgang das Schutzleiterzeichen */
    if(F) KL.forEach(([x,t,d,p])=>{ if(p!=="N"&&p!=="PE") s+=L(x,YPE+5,x,YKL-.9,.37,K); });
    if(F) KL.forEach(([x,t,d,p])=>{ if(p==="N") s+=L(x,YPE-1,x,YKL-.9,.37,PC.N); });   /* N vor der Klemme durchgezogen wie Merten */
    if(hatPE) s+=peZeichen(xp,YPE+3.3);
    if(KL.some(q=>!q[2])) s+=T(xc+(n+1)*2.5,YKL+5.6,k.leiste,{s:3.6,a:"middle"}); if(KL.some(q=>q[2])) s+=T(xc+(n+1)*2.5,YKL+(KL.some(q=>!q[2])?7.4:5),"direkt",{s:2.4,a:"middle",f:GR});
    s+=tabWert(xc+(n+1)*2.5,{bw:breite(k)-8,w:k.w,typ:k.typ,qs:k.qsTxt,len:k.m!=null?`${String(k.m).replace(".",",")} m`:"",du:k.du,nr:k.abg,sym:k.sym,t1:k.t1,t2:k.t2});
    s+=hl; if(o.hits){ s+=`<rect data-vpk="${X(k.id)}" x="${bX}" y="${bY}" width="${bW}" height="${bH}" fill="#000" fill-opacity="0" style="cursor:pointer"/>`;
      /* Zellen der Abgangstabelle: Doppelklick ändert den Wert direkt im Plan */
      const xm=xc+(n+1)*2.5, x0=xc-6, wz=wEnde-xc+12, z=(f,y,h,x=x0,w=wz)=>`<rect data-vpk="${X(k.id)}" data-vpz="${f}" x="${x}" y="${y}" width="${w}" height="${h}" fill="#000" fill-opacity="0" style="cursor:text"/>`;
      s+=z("w",YT,5)+zZ(z,"typ",10)+zZ(z,"len",5)+zZ(z,"nr",5)+zZ(z,"sym",8)+z("bez",YT+ZY.bez,250-YT-ZY.bez,x0,xm+1.1-x0)+z("t2",YT+ZY.bez,250-YT-ZY.bez,xm+1.1,x0+wz-(xm+1.1)); }
    return s; }
  /* Breite je Abgang (Max 02.12.2026: „luftiger, intelligent entscheiden“): einfacher LS 40 mm wie hagerCAD-Rescue (Abstand F1.2→F1.3),
     3-polig 52 mm; Abgänge mit Zusatzadern (DALI über Hilfskontakte) 80 mm wie im Merten-Plan (F76→F77) – die herausgeführten Adern brauchen Luft.
     Ergebnis: einfache LS etwa 7 je Blatt, FI/LS mit DALI 3–4 je Blatt. */
  const breite=k=>EIN?26:(k.p3?52:40)+(k.zus&&k.zus.length&&!k.intern?30+k.zus.length*5:0);   /* 02.12.2026: breiter, damit die größere Schrift Platz hat (vorher 30/40, einpolig 20) */
  /* Gruppen auf Blätter verteilen: RCD-Block 56 mm, Kreise 30 mm (1-polig) bzw. 40 mm (3-polig), rechts bis x = 398 */
  function packen(G,x1){ const B=[]; let cur=null, x=0; const neu=()=>{ cur={teile:[]}; B.push(cur); x=B.length===1?(x1||84):44; };   /* Blatt 1: links Platz für die Einspeisung (mit Hauptschalter mehr) */
    G.forEach(g=>{ if(!g.kreise.length) return; const vorne=g.rcd?(EIN?34:62):14, erst=breite(g.kreise[0]), ganz=vorne+g.kreise.reduce((a,k)=>a+breite(k),0)-18;
      /* RCD-Gruppe möglichst ganz auf ein Blatt: passt sie hier nicht mehr, aber auf ein neues, beginnt ein neues Blatt */
      if(!cur||(cur.teile.length&&(x+vorne+erst-18>398||(x+ganz>398&&44+ganz<=398)))) neu();
      let t={g,xr:x,kreise:[],fort:false}; cur.teile.push(t); let xc=x+vorne;
      g.kreise.forEach(k=>{ if(xc+breite(k)-18>398){ neu(); t={g,xr:34,kreise:[],fort:true}; cur.teile.push(t); xc=g.rcd?(EIN?50:56):58; }   /* Folgeblatt ohne RCD wie neues Blatt (44 + 14): bei 46 lief die Tabelle in die Kopfspalte (Merten F79) */
        t.kreise.push({k,xc}); xc+=breite(k); });
      x=xc+4; });
    return B; }
  /* ===== Strangschema: Einspeisung und alle Verteiler des Gebäudes als Baum, der aktuelle Verteiler hervorgehoben ===== */
  function strangBlatt(nr,key,M,o){ const ST=M.strang; let s=T(40,32,"Strangschema",{s:5,w:700,f:NAVY})+T(390,32,"Verteiler im Gebäude und ihre Einspeisung",{s:3.2,a:"end",f:GR})+R(40,36,350,.8,{f:"#C9D1DB",s:"none"});
    if(!ST){ return rahmen(nr,key,"Strangschema","",s); }
    /* Breite je Teilbaum (Blätter zählen), dann von links nach rechts verteilen */
    const breit=n=>{ const K=ST.kinder(n.id); return K.length?K.reduce((a,c)=>a+breit(c),0):1; };
    const total=ST.wurzeln.reduce((a,n)=>a+breit(n),0)||1, tief=n=>{ const K=ST.kinder(n.id); return 1+(K.length?Math.max(...K.map(tief)):0); }, T0=Math.max(1,...ST.wurzeln.map(tief));
    const W=56, H=Math.min(46,(228-70)/Math.max(1,T0)), sk=Math.min(1.3,350/(total*W)), bw=46*sk, bh=19, y0=74;
    const pos=new Map(); let lauf=0;
    const lege=(n,d)=>{ const K=ST.kinder(n.id); if(!K.length){ pos.set(n.id,{x:40+(lauf+.5)*W*sk+(350-total*W*sk)/2,y:y0+d*H}); lauf++; return; } K.forEach(c=>lege(c,d+1)); const xs=K.map(c=>pos.get(c.id).x); pos.set(n.id,{x:(Math.min(...xs)+Math.max(...xs))/2,y:y0+d*H}); };
    ST.wurzeln.forEach(n=>lege(n,0));
    const box=(n)=>{ const p=pos.get(n.id), x=p.x-bw/2; return R(x,p.y,bw,bh,{f:n.akt?HELL:"#fff",w:n.akt?.8:.4})+T(p.x,p.y+7.4,n.name,{s:n.akt?3.2:2.9,a:"middle",w:700})+T(p.x,p.y+12.6,`${n.n} Abgänge${n.r?` · ${n.r} RCD`:""}`,{s:2.5,a:"middle",f:GR})+(n.akt?T(p.x,p.y+16.6,"dieser Plan",{s:2.2,a:"middle",f:GR}):""); };
    const kante=(a,b,E)=>{ const pa=pos.get(a.id), pb=pos.get(b.id), ym=pa.y+bh+(pb.y-pa.y-bh)/2; let t=L(pa.x,pa.y+bh,pa.x,ym)+L(pa.x,ym,pb.x,ym)+L(pb.x,ym,pb.x,pb.y);
      const lab=[E.vor,E.leitung,E.m&&`${String(E.m).replace(".",",")} m`].filter(Boolean); lab.forEach((z,i)=>t+=T(pb.x+1.5,pb.y-2.2-(lab.length-1-i)*2.6,z,{s:2.4,f:GR})); return t; };
    const quelle=n=>{ const p=pos.get(n.id), E=n.E||{}, q=(VP_ESPQ.find(x=>x[0]===E.q)||[])[1]||"Einspeisung", ys=p.y-34;
      let t=R(p.x-bw/2,ys,bw,13,{f:HELL2,w:.4,rx:1})+T(p.x,ys+5.4,E.q?q:"Einspeisung offen",{s:2.9,a:"middle",w:700})+T(p.x,ys+9.8,[E.netz,E.in&&`${E.in} A`].filter(Boolean).join(" · ")||"–",{s:2.4,a:"middle",f:GR});
      t+=L(p.x,ys+13,p.x,p.y)+`<path d="M${p.x-1.2} ${p.y-2.4} L${p.x+1.2} ${p.y-2.4} L${p.x} ${p.y} Z" fill="${K}"/>`;
      const lab=[E.vor&&`Vorsicherung ${E.vor}`,E.leitung,E.m&&`${String(E.m).replace(".",",")} m`].filter(Boolean); lab.forEach((z,i)=>t+=T(p.x+1.5,ys+18+i*2.6,z,{s:2.4,f:GR})); return t; };
    ST.N.forEach(n=>{ if(n.par){ const P0=ST.N.find(x=>x.id===n.par); if(P0&&pos.has(P0.id)&&pos.has(n.id)) s+=kante(P0,n,n.E); } });
    ST.wurzeln.forEach(n=>{ if(pos.has(n.id)) s+=quelle(n); });
    ST.N.forEach(n=>{ if(pos.has(n.id)) s+=box(n); });
    s+=T(40,240,"Verbindungen entstehen aus der Einspeisung je Verteiler (Plan › Einspeisung) oder aus Abgängen mit dem Betriebsmittel „Unterverteilung“.",{s:2.4,f:GR});
    return rahmen(nr,key,"Strangschema","Verteiler im Gebäude",s+(o.notiz?o.notiz(key):"")); }
  /* ===== Einpoliger Hauptstromlaufplan (Planart „einpolig“): eine Linie je Abgang, Schrägstriche zeigen die Zahl der Leiter ===== */
  function striche(x,y,n){ let s=""; for(let i=0;i<n;i++){ const yy=y-(n-1)*.7+i*1.4; s+=L(x-1.3,yy+.9,x+1.3,yy-.9,.3); } return s; }
  const YE=80;
  function schienenEin(x1,x2,o){ let s=L(x1,YB.L1,x2,YB.L1,.7)+striche(x1+30,YB.L1,4)+T(x1+33,YB.L1-1.4,"3/N/PE AC 400/230 V",{s:1.6,f:GR})+T(x1+5,YB.L1-1.6,"-CU1",{s:1.9,w:700});
    if(o.links) s+=pfeilL(x1,YB.L1,o.links,"L1–N",o.idL&&o.idL+"L"); if(o.rechts) s+=pfeilR(x2,YB.L1,o.rechts,"L1–N",o.idR&&o.idR+"L"); if(o.einsp) s+=T(x1+70,YB.L1-1.6,o.einsp,{s:1.6,f:GR}); return s; }
  function rcdEin(g,xr){ const x=xr+6, n=g.zwei?2:4; let s=L(x,YB.L1,x,50)+dot(x,YB.L1)+striche(x,42,n)+kontakt(x,50,"fi",18)+L(x,68,x,YE);
    return s+geraetText(x-7,52,[g.kz,g.in&&`${g.in} A`,g.idn&&`${g.idn} mA`,g.typ&&`Typ ${g.typ}`]); }
  function kreisEin(k,xc,blatt,ty,o){ let s=""; const x=xc, n=k.funk.length, dL=k.ans==="direkt", alleD=dL;
    const bY=ty-2.5, bX=xc-11, bW=18, bH=250.5-bY;
    const hl=o.sel===k.id||(o.msel&&o.msel.has(k.id))?`<rect x="${bX}" y="${bY}" width="${bW}" height="${bH}" rx="1" fill="#FFD54F" fill-opacity=".55" stroke="#E0A800" stroke-width=".35" style="mix-blend-mode:multiply" pointer-events="none"/>`:"";
    s+=L(x,ty,x,112)+dot(x,ty)+(k.p3?striche(x,104,3):"")+kontakt(x,112,k.rcbo?"fils":k.sich?k.sich.art:"ls",18)+pinO(x,112,"1")+pinU(x,130,"2");
    (k.p3?["L1","L2","L3"]:[k.ph]).forEach((p,i)=>{ POS[`${k.kz}:${1+2*i}`]=POS[`${k.kz}:${2+2*i}`]=rf(blatt,xc,121); });
    if(k.sich) s+=geraetText(xc-4.4,113,[k.kz,k.sich.kl,k.sich.In&&`${k.sich.In} A`,k.sich.gr]); else s+=geraetText(k.rcbo?xc-7.6:xc-4.4,113,[k.kz,k.c,k.In&&`${String(k.In).replace(".",",")} A`,k.rcbo&&(k.idn?`${k.idn} mA`:"FI/LS")]);
    POS[k.kz]=rf(blatt,xc,121);
    if(!k.p3) s+=T(x+1.6,108,k.ph,{s:1.5,f:GR});
    if(k.intern){ const S=k.intern; s+=L(x,130,x,YKL-12)+`<path d="M${x-1} ${YKL-12} L${x+1} ${YKL-12} L${x} ${YKL-9.8} Z" fill="${K}"/>`+T(x+1.4,YKL-14,`zur Steuerung ${S.leiste} /${POS["st:"+S.id]||""}`,{s:1.6,r:-90,a:"end"});
      s+=tabWert(x,{nr:k.abg,sym:"knx",t1:k.t1,t2:k.t2||"Steuerung "+(S.name||"")}); }
    else { s+=L(x,130,x,alleD?YKL+.6:YKL-.8)+striche(x,150,n);
      if(alleD) s+=`<path d="M${x-.85} ${YKL+.4} L${x+.85} ${YKL+.4} L${x} ${YKL+2} Z" fill="${K}"/>`+T(x,YKL+5.4,"direkt",{s:1.4,a:"middle",f:GR});
      else { const kl=k.kl.filter(Boolean); s+=klemme(x,YKL)+T(x-.7,YKL-2,kl.length>1?`${kl[0]}–${kl[kl.length-1]}`:(kl[0]||""),{s:1.5,r:-90})+T(x,YKL+4.4,k.leiste,{s:1.6,a:"middle"}); }
      s+=tabWert(x,{w:k.w,typ:k.typ,qs:k.qsTxt,len:k.m!=null?`${String(k.m).replace(".",",")} m`:"",du:k.du,nr:k.abg,sym:k.sym,t1:k.t1,t2:k.t2}); }
    s+=hl; if(o.hits){ s+=`<rect data-vpk="${X(k.id)}" x="${bX}" y="${bY}" width="${bW}" height="${bH}" fill="#000" fill-opacity="0" style="cursor:pointer"/>`;
      const x0=xc-9, wz=18, z=(f,y,h,xx=x0,w=wz)=>`<rect data-vpk="${X(k.id)}" data-vpz="${f}" x="${xx}" y="${y}" width="${w}" height="${h}" fill="#000" fill-opacity="0" style="cursor:text"/>`;
      if(!k.intern) s+=z("w",YT,5)+zZ(z,"typ",10)+zZ(z,"len",5)+zZ(z,"nr",5)+zZ(z,"sym",8);
      s+=z("bez",YT+ZY.bez,250-YT-ZY.bez,x0,10.1)+z("t2",YT+ZY.bez,250-YT-ZY.bez,x+1.1,x0+wz-(x+1.1)); }
    return s; }
  function hslpBlattEin(nr,key,b,o,links,rechts){ let s=schienenEin(34,392,{links,rechts,idL:`cu:${nr}:`,idR:`cu:${nr+1}:`,einsp:!links&&D.einsp?`Einspeisung: ${D.einsp}`:""})+tabelle(), unter=[];
    s+=T(392,YB.L1+5.5,"Einpolige Darstellung – Schrägstriche = Zahl der Leiter",{s:1.5,a:"end",f:GR});
    b.teile.forEach(t=>{ const g=t.g;
      if(g.rcd){ const last=t.kreise[t.kreise.length-1], xl=last.xc;
        if(!t.fort){ s+=rcdEin(g.rcd,t.xr); POS[g.rcd.kz]=rf(nr,t.xr+6,59); unter.push(`RCD ${g.rcd.kz}`); }
        else { s+=pfeilL(34,YE,g.fortVon||"","L–N",`rcd:${g.rcd.kz}:${nr}:L`); unter.push(`${g.rcd.kz} (Forts.)`); }
        s+=L(t.fort?34:t.xr+6,YE,xl,YE,.5)+T(xl+2,YE+.7,`-CU v. ${g.rcd.kz}`,{s:1.7,f:GR});
        const fortGeht=g._teile&&g._teile.indexOf(t)<g._teile.length-1; if(fortGeht) s+=pfeilR(xl+8,YE,`${nr+1}-B,1`,"L–N",`rcd:${g.rcd.kz}:${nr+1}:L`);
        t.kreise.forEach(({k,xc})=>s+=kreisEin(k,xc,nr,YE,o)); }
      else { t.kreise.forEach(({k,xc})=>s+=kreisEin(k,xc,nr,YB.L1,o)); if(!unter.includes("ohne RCD")) unter.push(g.titel||"ohne RCD"); } });
    b.unter=unter.join(" · "); return rahmen(nr,key,"Hauptstromlaufplan",b.unter,s+(o.notiz?o.notiz(key):"")); }
  /* Wo greift jeder Leiter zuletzt ab? Ohne Fortsetzung aufs nächste Blatt endet die Schiene dort (Max 02.12.2026) */
  function kreisAbgriffe(k,xc,E){ const ph=k.p3?["L1","L2","L3"]:[k.ph], n=ph.length; ph.forEach((p,i)=>E[p]=Math.max(E[p]||0,xc+i*5));
    if((k.funk||[]).includes("N")) E.N=Math.max(E.N||0,xc+n*5); if((k.funk||[]).includes("PE")) E.PE=Math.max(E.PE||0,xc+n*5+5); }
  function hslpEnden(b){ const E={}; b.teile.forEach(t=>{ const g=t.g;
      if(g.rcd&&!t.fort){ (g.zwei?["L1","N"]:["L1","L2","L3","N"]).forEach((p,i)=>E[p]=Math.max(E[p]||0,t.xr+i*5)); }
      if(!g.rcd) t.kreise.forEach(({k,xc})=>kreisAbgriffe(k,xc,E));
      else t.kreise.forEach(({k,xc})=>{ if((k.funk||[]).includes("PE")) E.PE=Math.max(E.PE||0,xc+(k.p3?3:1)*5+5); }); });
    return E; }
  /* Einspeisung (02.12.2026): Leitung kommt unten links an, geht über den Hauptschalter hoch auf -CU1 – so sieht man, woher der Strom kommt (wie Merten) */
  /* Einspeisung (02.12.2026): Leitung kommt unten links an.
     Ohne Hauptschalter geht sie gerade hoch auf -CU1. Mit Hauptschalter wie hagerCAD (Merten Q1, Rescue Q0, Max 02.12.2026 „über die Ecke“):
     links hoch, oben über die Ecke nach rechts, von oben in den Hauptschalter, unten heraus, unten nach rechts und an der Schiene wieder hoch.
     N läuft am Schalter vorbei, PE geht gerade hoch auf -PE0. Pole des Schalters 5 mm auseinander, damit die Schaltstücke frei stehen. */
  /* 02.12.2026 (Max): Zuleitung wie hagerCAD 5 mm auseinander, -PE0 beginnt links vor L1 – L1…N kreuzen sie nur, Punkt nur am PE
     (vorher fing die Schiene direkt vor N an und sah wie eine Brücke N–PE aus). */
  const EQ_FX={L1:45,L2:50,L3:55,N:60,PE:65}, EQ_QX={L1:85,L2:90,L3:95,N:100}, EQ_RX={L1:125,L2:130,L3:135,N:140}, EQ_YU={L1:142,L2:145,L3:148,N:151}, EQ_XL=121, EQ_QY=46;
  const espQ=M=>(M&&M.geraete||[]).find(g=>/^-?Q/i.test(g.kz)||/hauptschalter|lasttrenn/i.test(g.bez||""));
  function einspeisung(M){ const E=M.esp||{}, Q=espQ(M), P=["L1","L2","L3","N"]; let s="", X;
    if(Q){ X={...EQ_FX};
      P.forEach((p,i)=>{ const fx=EQ_FX[p], qx=EQ_QX[p], rx=EQ_RX[p], yt=YB[p], yu=EQ_YU[p];
        if(p==="N") s+=LZ([[fx,YKL-.8],[fx,yt],[qx,yt],[qx,yu],[rx,yu],[rx,yt]],p);   /* N am Schalter vorbei, ein Zug */
        else s+=LZ([[fx,YKL-.8],[fx,yt],[qx,yt],[qx,EQ_QY]],p)+kontakt(qx,EQ_QY,"hs",16,PC[p]||K)+pinO(qx,EQ_QY,String(1+2*i))+pinU(qx,EQ_QY+16,String(2+2*i))
          +LZ([[qx,EQ_QY+16],[qx,yu],[rx,yu],[rx,yt]],p);                       /* hoch, oben über die Ecke in den Schalter; unten raus, rüber, an der Schiene hoch */
        s+=dot(rx,yt,p); });
      /* Handbetätigung wie hagerCAD (SBN, nachgemessen 02.12.2026): T-Balken 2,2 mm hoch, Wirklinie gestrichelt bis genau an das L3-Schaltstück,
         kurz vor dem L1-Schaltstück die Raste als echte Zacke (V aus zwei schrägen Strichen, 1,1 mm breit, 1,15 mm tief).
         bx: wo das Schaltstück (kontakt "hs", Länge 16) die Wirklinie schneidet. */
      /* Handbetätigung wie Merten-Plan Q1 (HAB, hagerCAD 27.11.2026): senkrechter Balken 2,2 mm mit Fähnchen oben rechts (0,7 mm) und Fuß unten links (0,5 mm),
         daneben die Wirklinie gestrichelt bis an das L3-Schaltstück – keine Raste. Text rechtsbündig 6,1 mm vor L1: Q1 / HAB über dem Balken, 63 A darunter. */
      const hy=EQ_QY+8, bx=x=>+(x-3.2*(11.2-8)/(11.2-5.28)).toFixed(2), b3=bx(EQ_QX.L3), hx=f2(EQ_QX.L1-7.4), tx=EQ_QX.L1-6.1;
      s=(`<path d="M${f2(hx+.7)} ${f2(hy-1)} L${hx} ${f2(hy-1)} L${hx} ${f2(hy+1.2)} L${f2(hx-.5)} ${f2(hy+1.2)}" fill="none" stroke="${K}" stroke-width=".37" stroke-linejoin="round"/>`+L(f2(hx+.5),hy,b3,hy,.37,K,DASH)
        +T(tx,hy-7.1,Q.kz,{s:3.6,a:"end"})+(Q.code?T(tx,hy-2.8,Q.code,{s:2.9,a:"end"}):"")+(Q.schutz?T(tx,hy+5.2,Q.schutz,{s:2.9,a:"end"}):""))+s;
      s+=L(26.5,YPE,28,YPE,.5,K)+LP(28,YPE,34,YPE,"PE")+LP(EQ_FX.PE,YPE,EQ_FX.PE,YKL-.8,"PE")+dot(EQ_FX.PE,YPE,"PE"); }
    else { X={L1:54,L2:57,L3:60,N:63,PE:67};
      P.forEach(p=>{ const x=X[p]; s+=dot(x,YB[p],p)+LP(x,YB[p],x,YKL-.8,p); });
      s+=LP(X.PE,YPE,X.PE,YKL-.8,"PE")+dot(X.PE,YPE,"PE"); }
    ["L1","L2","L3","N","PE"].forEach(p=>{ const x=X[p]; s+=`<path d="M${x} ${YKL-.8} L${x-1} ${YKL+1.6} L${x+1} ${YKL+1.6} Z" fill="#fff" stroke="${p==="N"?PC.N:p==="PE"?(F?"#00A500":K):K}" stroke-width=".37"/>`+(F&&p!=="N"&&p!=="PE"?L(x,YPE+5,x,YKL-.8,.37,K):"")+T(x-.55,YKL-1.2,p,{s:2.9,r:-90,f:p==="N"?PC.N:p==="PE"?(F?"#00A500":K):K}); });   /* wie Merten: L schwarz, N/PE farbig */
    const kb=vpKabel(E.leitung||"");
    s+=tabWert(Q?55:60.5,{w:E.w||"",typ:kb?kb.typ:"",qs:kb?`${kb.n}×${kb.qs}`:"",len:E.m?`${String(E.m).replace(".",",")} m`:"",nr:E.abg||"",t1:"Einspeisung",t2:E.q==="vt"?(E.vonName||""):(E.vonTxt||(VP_ESPQ.find(x=>x[0]===E.q)||[])[1]||"")});
    return s; }
  /* Zusatzadern mit Ziel (DALI) auf einem Blatt gemeinsam führen – nachgebaut nach Merten-Plan UV1.5:
     je Ziel eine Ebene: von jedem Anschluss senkrecht hoch auf die Sammelhöhe, waagerecht nach rechts, an der rechten Seite hinunter
     und am Blattrand mit Pfeil (zeigt nach links), Ordnungsziffer, „x“ und Ziel („D1, DA+“) hinaus. Ebenen 5 mm (über RCD-Schienen 2,5 mm) auseinander. */
  let ZUS=[], ZREF={};
  const busKey=z=>String(z||"").trim().replace(/^-?/,"-").replace(/DA\s*[-−]/i,"DA−").replace(/DA\s*\+/i,"DA+").replace(/\s+/g," ");
  function zusFuehrung(nr,mitRcd){ if(!ZUS.length) return ""; const ziele=[...new Set(ZUS.map(z=>z.z))]; let s="";
    ziele.forEach((z,k)=>{ const A=ZUS.filter(q=>q.z===z), c=A[0].c, yt=mitRcd?YS.N+2.6+k*2.4:YB.N+8+k*5, xr=366-k*4.8, yb=YPE-22+k*4.7, xa=375;   /* Pfeil rechts neben der Senkrechten, Platz für „x  D1, 7.2.1, DA+“ */
      const xs=A.map(q=>q.x), x0=Math.min(...xs);
      A.forEach(q=>s+=L(q.x,yt,q.x,q.y,.37,c));                                     /* jeder Anschluss hoch auf die Ebene */
      s+=`<path d="M${x0} ${yt} L${xr} ${yt} L${xr} ${yb} L405 ${yb}" fill="none" stroke="${c}" stroke-width=".37" stroke-linejoin="round"/>`;
      const n=ord(`zus:${nr}:${z}`,(A.find(q=>q.nr)||{}).nr), [dev,...sig]=BMK(z).split(/\s+/), zk=busKey(z), zr=POS["bus:"+zk]||"";
      ZREF[zk]={ord:`zus:${nr}:${z}`,pos:rf(nr,xa,yb),c};
      s+=`<path d="M${xa} ${yb-1.1} L${xa-2.6} ${yb} L${xa} ${yb+1.1} Z" fill="${K}"/>`+(n?T(xa+.6,yb-.6,String(n),{s:2.2}):"")+(zr?T(xa-3.2,yb-.6,zr,{s:2,a:"end"}):"")
        +T(xa+7,yb-.6,"x",{s:2.2})+T(404.5,yb-.6,[dev,(A.find(q=>q.adr)||{}).adr,sig.join(" ")].filter(Boolean).join(", "),{s:2.2,a:"end"}); });   /* wie Merten: „D1, 7.2.1, DA+“ */
    ZUS=[]; return s; }
  function hslpBlatt(nr,key,b,o,links,rechts){ if(EIN) return hslpBlattEin(nr,key,b,o,links,rechts); ZUS=[]; let s=schienen(34,392,{links,rechts,idL:`cu:${nr}:`,idR:`cu:${nr+1}:`,xL:!links&&o.M&&espQ(o.M)?EQ_XL:0,ende:rechts?null:hslpEnden(b),einsp:!links&&D.einsp?`Einspeisung: ${D.einsp}`:""})+tabelle()+(!links&&o.M?einspeisung(o.M):""), unter=[];
    b.teile.forEach(t=>{ const g=t.g;
      if(g.rcd){ const P=g.zwei?["L1","N"]:["L1","L2","L3","N"], last=t.kreise[t.kreise.length-1], xl=last.xc+(last.k.p3?15:5);
        if(!t.fort){ s+=rcdK(g.rcd,t.xr); POS[g.rcd.kz]=rf(nr,t.xr,59); unter.push(`RCD ${g.rcd.kz}`); }
        else { P.forEach(p=>s+=pfeilL(34,YS[p],g.fortVon||"",p,`rcd:${g.rcd.kz}:${nr}:${p}`)); unter.push(`${g.rcd.kz} (Forts.)`); }
        const fortGeht=g._teile&&g._teile.indexOf(t)<g._teile.length-1, AB={}; t.kreise.forEach(({k,xc})=>kreisAbgriffe(k,xc,AB));
        P.forEach((p,i)=>{ const x0=t.fort?34:t.xr+i*5, x1=fortGeht?392:Math.max(x0,AB[p]!=null?AB[p]:x0);   /* Max 02.12.2026: mit Fortsetzung laufen alle Leiter bis zum Pfeil */ if(x1>x0) s+=LP(x0,YS[p],x1,YS[p],p); if(p==="N") SCH_ENDE.NS=x1; });
        s+=T(t.fort?52:t.xr+(g.zwei?7:17),YS.L1-1.6,g.cu||"",{s:3.6});
        if(fortGeht) P.forEach(p=>s+=pfeilR(392,YS[p],`${nr+1}-B,1`,p,`rcd:${g.rcd.kz}:${nr+1}:${p}`));   /* Max 02.12.2026: wie hagerCAD bis an den Blattrand – Blätter nebeneinander gelegt laufen die Schienen durch */
        t.kreise.forEach(({k,xc})=>s+=kreis(k,xc,nr,YS,o)); }
      else { t.kreise.forEach(({k,xc})=>s+=kreis(k,xc,nr,YB,o)); if(!unter.includes("ohne RCD")) unter.push(g.titel||"ohne RCD"); } });
    s+=zusFuehrung(nr,b.teile.some(t=>t.g.rcd));
    b.unter=unter.join(" · "); return rahmen(nr,key,"Hauptstromlaufplan",b.unter,s+(o.notiz?o.notiz(key):"")); }

  /* ===== Verdrahtung (29.11.2026): aus Abgängen und Schaltungen werden Potenziale, Klemmen, Querbrücker, Kabel und Drähte =====
     Abgänge: je Leitung L, N, PE (+ Reserve „?“); mehrere Leitungen an einem Abgang → L und N gebrückt.
     Schaltungen (Steuerung): Strompfade aus Geräteteilen. Verbindungen gleicher Leiter bilden ein Potenzial (Union-Find).
     Je Potenzial: nur innen → Draht (oder bei Quelle L/N mit mehreren Abnehmern Verteilung über gebrückte Reihenklemmen);
     innen ↔ außen → Reihenklemme (innen Draht, außen Kabelader), mehrere Klemmen eines Potenzials → Querbrücker. */
  const VS=()=>typeof VS_TYP!=="undefined"?VS_TYP:{};
  const pinT=(d,p)=>(d&&d.pins&&d.pins[p])||p;
  function teile(d,c){ const T0=VS()[d.typ]||{}; if(c==="a") return (T0.an&&T0.an.p)||["A1","A2"]; if(c==="f") return T0.p||["1","2"]; return String(c).split("-"); }
  const adFarbe=fn=>fn==="N"?"BU":fn==="PE"?"GNYE":/^S\d/.test(fn)?"GY":"BN";
  let VD=null;
  function verdrahtung(M){
    const LS={}, ord=[], drht=[], hinweise=[];
    const leiste=n=>LS[n]||(ord.push(n),LS[n]={name:n,cols:[],cabs:[],br:[],nr:0,termOf:{}});
    const add=(st,c)=>{ st.cols.push(c); return st.cols.length-1; };
    const nrNeu=st=>String(++st.nr);
    const qsVon=k=>k&&k.qsTxt?k.qsTxt.split("×").pop():"1,5";
    const steuerLeisten=new Set(M.strg.map(S=>S.leiste)), intern=new Set(M.strg.map(S=>S.ls));
    M.kreise.forEach(k=>{ k.intern=intern.has(k.id)&&k.leiste!==undefined&&!steuerLeisten.has(k.leiste)?M.strg.find(S=>S.ls===k.id):null; if(k.intern){ k.kl=[]; k.res=[]; } });
    const ktL=k=>!k.ueber&&!k.intern&&k.kontakte&&k.kontakte.length?k.kontakte.slice(0,2):null;
    const innenL=(k,i)=>k.ueber&&k.ueber.k[i]?`${k.ueber.bmk}:${k.ueber.k[i][1]}`:ktL(k)?(c=>`${c.bmk}:${c.pins[c.pins.length-1]||"?"}`)(ktL(k)[ktL(k).length-1]):`${k.kz}:${2+2*i}`;
    const nVon=k=>{ if(k&&k.rcbo) return `${k.kz}:${k.p3?8:4}`; const g=k&&M.gruppen.find(x=>x.id===k.gruppe); return g&&g.rcd?`${g.rcd.kz}:N`:"N-Schiene"; };   /* FI/LS: N kommt aus dem Gerät (Merten: F76.4), nicht von der Schiene */
    M.kreise.forEach(k=>{ const C=ktL(k); if(!C) return; (k.p3?[0,1,2]:[0]).forEach(i=>{ let von=`${k.kz}:${2+2*i}`; C.forEach(c=>{ drht.push({von,nach:`${c.bmk}:${c.pins[0]||"?"}`,qs:qsVon(k),ader:"BN",hin:`${k.t1} über ${c.bmk}`}); von=`${c.bmk}:${c.pins[c.pins.length-1]||"?"}`; }); }); });
    M.kreise.forEach(k=>{ if(k.ueber) k.ueber.k.forEach((c,i)=>drht.push({von:`${k.kz}:${2+2*i}`,nach:`${k.ueber.bmk}:${c[0]}`,qs:qsVon(k),ader:"BN",hin:`${k.t1} über ${k.ueber.bmk}`})); });
    /* Abgänge auf normalen Leisten */
    M.gruppen.forEach(g=>g.kreise.forEach(k=>{ if(steuerLeisten.has(k.leiste)||k.intern) return;
      let st0=null; const n=Math.max(1,Math.min(9,+k.vp.kabel||1)), qs=qsVon(k), nsrc=nVon(k), fL=k.funk.filter(f=>f.startsWith("L")), hatN=k.funk.includes("N"), hatPE=k.funk.includes("PE"), dL=k.ans==="direkt"||k.ans==="l", dN=k.ans==="direkt"||k.ans==="npe", dPE=dN||k.ans==="pe";
      const st=new Proxy({},{get:(o,p)=>(st0||(st0=leiste(k.leiste)))[p],set:(o,p,v)=>{ (st0||(st0=leiste(k.leiste)))[p]=v; return true; }});
      k.kl=[]; k.res=[]; k.klZ=[]; delete k.klN; delete k.klPE; const C=Array.from({length:n},()=>[]);
      /* Alle Klemmen fortlaufend nummeriert wie im Merten-Plan (02.12.2026) – die Funktion L/N/PE steht klein darüber */
      if(n===1){ if(!dL) fL.forEach((f,i)=>{ const nr=nrNeu(st); k.kl.push(nr); C[0].push(add(st,{fn:f==="L"?(k.ph||"L"):f,nr,innen:innenL(k,i),qs,hin:k.t1})); });
        if(hatN&&!dN){ const nr=nrNeu(st); k.klN=nr; C[0].push(add(st,{fn:"N",nr,innen:nsrc,qs,hin:k.t1})); } if(hatPE&&!dPE){ const nr=nrNeu(st); k.klPE=nr; C[0].push(add(st,{fn:"PE",nr,innen:"PE1",qs,hin:k.t1})); } }
      else { if(!dL) fL.forEach((f,i)=>{ const grp=[]; for(let j=0;j<n;j++){ const nr=nrNeu(st); if(!j) k.kl.push(nr); const ix=add(st,{fn:f==="L"?(k.ph||"L"):f,nr,innen:j?"Brücke":innenL(k,i),qs,hin:k.t1}); grp.push(ix); C[j].push(ix); } st.br.push(grp); });
        if(hatN&&!dN){ const grp=[]; for(let j=0;j<n;j++){ const nr=nrNeu(st); if(!j) k.klN=nr; const ix=add(st,{fn:"N",nr,innen:j?"Brücke":nsrc,qs,hin:k.t1}); grp.push(ix); C[j].push(ix); } st.br.push(grp); }
        if(hatPE&&!dPE) for(let j=0;j<n;j++){ const nr=nrNeu(st); if(!j) k.klPE=nr; C[j].push(add(st,{fn:"PE",nr,innen:j?"Tragschiene":"PE1",qs,hin:k.t1})); } }
      (k.zus||[]).forEach(z=>{ const nr=nrNeu(st); k.klZ.push(nr); C[0].push(add(st,{fn:z.f,nr,innen:z.z||"",qs,hin:`${k.t1} · ${z.f}`,ader:z.a||"",draht:z.i||"",zus:true})); });
      for(let j=0;j<n;j++) for(let r=0;r<k.reserve;r++){ const nr=nrNeu(st); if(!j) k.res.push(nr); C[j].push(add(st,{fn:"?",nr,innen:"Reserve",qs,res:true})); }
      /* Aderfarben der Leitung (NYM): Außenleiter braun/schwarz/grau, N blau, PE grün-gelb, übrige Adern für Zusatz- und Reserveadern */
      const kb=vpKabel(k.kabRoh), PAL=kb&&kb.n===3?["BN","BU","GNYE"]:kb&&kb.n===4?["BN","BK","GY","GNYE"]:kb&&kb.n===5?["BN","BK","GY","BU","GNYE"]:null;
      if(PAL) C.forEach(cols=>{ const frei=PAL.slice(), nimm=c=>{ const i=frei.indexOf(c); if(i>=0) frei.splice(i,1); return c; }, PH=["BN","BK","GY"];
        cols.forEach(ix=>{ const c=st.cols[ix]; if(c.fn==="PE") c.ader=nimm("GNYE"); else if(c.fn==="N") c.ader=nimm("BU"); else if(/^L[123]?$/.test(c.fn)) c.ader=nimm(PH.find(x=>frei.includes(x))||"BN"); });
        cols.forEach(ix=>{ const c=st.cols[ix]; if(c.zus&&c.ader) nimm(c.ader); });
        cols.forEach(ix=>{ const c=st.cols[ix]; if(!c.ader&&(c.zus||c.res)) c.ader=frei.shift()||""; }); });
      C.forEach((cols,j)=>cols.length&&st.cabs.push({cols,w:n>1?`${k.w}.${j+1}`:k.w,typ:k.kabRoh,t1:k.t1,t2:n>1?[k.t2,`Leitung ${j+1}/${n}`].filter(Boolean).join(" · "):k.t2})); }));
    /* Schaltungen */
    M.strg.forEach(S=>{ const st=leiste(S.leiste); st.steuer=S; S.st=st; S.P=[];
      const dev=id=>S.geraete.find(d=>d.id===id), T0=d=>VS()[d.typ]||{}, feld=d=>T0(d).ort==="feld";
      const lsK=M.kreise.find(k=>k.id===S.ls);
      const FK={}; /* Außen-Geräte (für Kabel) */
      const nd=(d,pin)=>{ const fe=feld(d); if(fe&&!FK[d.bmk]) FK[d.bmk]={w:d.kabel||"",typ:d.kabelTyp||T0(d).kabel||"",t1:`${d.bmk} ${d.bez||T0(d).t||""}`.trim(),t2:d.ort||"außen",d,pe:!!T0(d).pe};
        return {key:`${d.bmk}:${pinT(d,pin)}`,in:!fe,d,pin:pinT(d,pin),fk:fe?d.bmk:""}; };
      S.pfade.forEach(p=>{ const N=[]; let k=null, ok=true;
        if(p.von&&p.von.g){ const d=dev(p.von.g); if(!d) return; N.push(nd(d,p.von.pin)); k=lsK; }
        else { k=M.kreise.find(x=>x.id===((p.von&&p.von.sk)||S.ls)); if(!k){ hinweise.push(`${S.name}: Strompfad ohne Steuersicherung`); return; } N.push({key:`${k.kz}:2`,in:true,src:"L",kz:k.kz}); }
        (p.el||[]).forEach(e=>{ const d=dev(e.g); if(!d){ ok=false; return; } const [a,b]=teile(d,e.c); N.push(nd(d,a)); N.push(nd(d,b)); });
        if(!ok) return;
        if(p.nach&&p.nach.g){ const d=dev(p.nach.g); if(!d) return; N.push(nd(d,p.nach.pin)); } else N.push({key:nVon(k),in:true,src:"N"});
        S.P.push({p,N,k}); });
      /* Abgänge, die auf dieser Leiste landen (z. B. Außenbeleuchtung über das Schütz) */
      const ABG=[]; M.kreise.filter(k=>k.leiste===S.leiste).forEach(k=>{ const n=Math.max(1,Math.min(9,+k.vp.kabel||1)); k.kl=[]; k.res=[]; k.inSteuer=S.id;
        for(let j=0;j<n;j++){ const fk=n>1?`${k.w}.${j+1}`:k.w; FK[fk]={w:fk,typ:k.kabRoh,t1:k.t1,t2:n>1?[k.t2,`Leitung ${j+1}/${n}`].filter(Boolean).join(" · "):k.t2,pe:k.funk.includes("PE"),abg:k,qs:qsVon(k)};
          k.funk.filter(f=>f.startsWith("L")).forEach((f,i)=>ABG.push([{key:innenL(k,i),in:true,last:k,ph:i},{key:`${fk}:${f}`,in:false,fk,pin:f}]));
          if(k.funk.includes("N")) ABG.push([{key:nVon(k),in:true,src:"N"},{key:`${fk}:N`,in:false,fk,pin:"N"}]); } });
      /* Potenziale */
      const par={}, NO={}, reihe=[]; const f=x=>{ if(par[x]===undefined) par[x]=x; while(par[x]!==x){ par[x]=par[par[x]]; x=par[x]; } return x; };
      const reg=n=>{ if(!NO[n.key]){ NO[n.key]=n; reihe.push(n.key); } else if(n.src&&!NO[n.key].src) NO[n.key].src=n.src; f(n.key); };
      const PB={}; const ver=(a,b,h)=>{ reg(a); reg(b); par[f(a.key)]=f(b.key); if(h){ PB[a.key]=PB[a.key]||h; PB[b.key]=PB[b.key]||h; } };
      S.P.forEach(x=>{ for(let i=0;i+1<x.N.length;i+=2) ver(x.N[i],x.N[i+1],x.p.bez); });
      ABG.forEach(([a,b])=>ver(a,b));
      Object.entries(FK).forEach(([fk,v])=>{ if(v.pe) ver({key:"PE-Schiene",in:true,src:"PE"},{key:`${fk}:PE`,in:false,fk,pin:"PE"}); });
      const POT=new Map(); reihe.forEach(key=>{ const r=f(key); if(!POT.has(r)) POT.set(r,[]); POT.get(r).push(NO[key]); });
      const pots=[...POT.values()].map(E=>{ const src=(E.find(e=>e.src)||{}).src||"", I=E.filter(e=>e.in).sort((a,b)=>(b.src?1:0)-(a.src?1:0)), Fd=E.filter(e=>!e.in), last=E.find(e=>e.last);
        const fn=src==="L"?"L":src||((I.find(e=>/^S\d/.test(e.pin||""))||{}).pin)||(Fd.find(e=>/^S\d/.test(e.pin||""))||{}).pin||"L";
        return {E,I,Fd,src,fn,qs:last?qsVon(last.last):(Fd.map(e=>FK[e.fk]&&FK[e.fk].qs).find(Boolean)||"1,5")}; });
      const rang=p=>p.src==="L"?0:p.src==="N"?2:p.src==="PE"?3:1;
      pots.sort((a,b)=>rang(a)-rang(b));
      const stil=S.vert!=="direkt";
      pots.forEach(P=>{ const {I,Fd,src,fn,qs}=P, e0=I[0]||Fd[0], last=P.E.find(e=>e.last), name=src==="L"?`L Steuerung (${I[0]&&I[0].key})`:src==="N"?`N ${S.name||"Steuerung"}`:src==="PE"?"PE":last?`${last.last.t1} geschaltet`:(PB[e0.key]||e0.key);
        const kette=A=>{ for(let i=1;i<A.length;i++) drht.push({von:A[i-1].key,nach:A[i].key,qs,ader:adFarbe(fn),hin:name}); };
        if(!Fd.length){ if(src&&stil&&I.length>2){ const grp=I.map(e=>{ const ix=add(st,{fn,nr:nrNeu(st),innen:e.key,qs,hin:name}); st.termOf[e.key]=ix; return ix; }); st.br.push(grp); } else kette(I); return; }
        if(!I.length){ hinweise.push(`${Fd.map(e=>e.key).join(" – ")}: nur vor Ort verbunden`); return; }
        const verteilt=!!src&&stil&&src!=="PE", nIn=verteilt?I.length:1; if(!verteilt) kette(I);
        const t=Math.max(nIn,Fd.length), grp=[];
        for(let j=0;j<t;j++){ const pe=src==="PE", innen=j<nIn?I[j].key:pe?"Tragschiene":"Brücke";
          const ix=add(st,{fn,nr:nrNeu(st),innen,aussen:Fd[j]?Fd[j].key:"",fk:Fd[j]?Fd[j].fk:"",qs,hin:name});
          if(j<nIn) st.termOf[I[j].key]=ix; if(Fd[j]) st.termOf[Fd[j].key]=ix; grp.push(ix); }
        if(t>1&&src!=="PE") st.br.push(grp); });
      /* Kabel je Außengerät, Abgangsnummern für den Hauptstromlauf */
      let wn=70; Object.entries(FK).forEach(([fk,v])=>{ const cols=st.cols.map((c,i)=>c.fk===fk?i:-1).filter(i=>i>=0); if(!cols.length) return;
        if(!v.w){ while(M.kreise.some(k=>k.w===`-W0${wn}`)||Object.values(FK).some(x=>x.w===`-W0${wn}`)) wn++; v.w=`-W0${wn++}`; if(v.d&&!v.d.kabel) v.d._wAuto=v.w; }
        st.cabs.push({cols,w:v.w,typ:v.typ,t1:v.t1,t2:v.t2}); });
      M.kreise.filter(k=>k.inSteuer===S.id).forEach(k=>{ const fk0=Math.max(1,+k.vp.kabel||1)>1?`${k.w}.1`:k.w; k.funk.filter(x=>x.startsWith("L")).forEach(x=>{ const ix=st.termOf[`${fk0}:${x}`]; if(ix!=null) k.kl.push(st.cols[ix].nr); }); });
    });
    /* Klemmennamen und Drähte zu den Klemmen */
    ord.forEach(n=>{ const st=LS[n]; st.cols.forEach((c,i)=>{ c.pos=i+1; c.tl=/^\d+$/.test(c.nr)?`${n}:${c.nr}`:`${n}:${c.nr} (${i+1})`; });
      st.cols.forEach(c=>{ if(!c.ader&&!c.res&&!c.zus) c.ader=c.fn==="N"?"BU":c.fn==="PE"?"GNYE":""; if(c.innen&&!["Brücke","Reserve","Tragschiene"].includes(c.innen)) drht.push({von:c.innen,nach:c.tl,qs:c.zus?"1,5":c.qs,ader:c.draht||adFarbe(c.fn),hin:c.hin||""}); }); });   /* Max 02.12.2026: DALI & Co. in der Verteilung 1,5 mm² flexibel */
    VD={leisten:ord.map(n=>LS[n]),drht,hinweise}; return VD; }

  /* ---- Steuer-Schaltzeichen ---- */
  function oeffner(x,y,len=16){ const a=len*.3, b=len*.7; return L(x,y,x,y+a)+L(x,y+a,x+2.4,y+a)+L(x,y+b,x+3.2,y+a-1.2)+L(x,y+b,x,y+len); }
  function taster(x,y,len,oe){ const m=y+len*.5; return (oe?oeffner(x,y,len):kontakt(x,y,"",len))+L(x-(oe?-1.4:1.6),m,x-7,m,.37,K,DASH)+L(x-7,m-1.6,x-7,m+1.6,.3)+L(x-7,m-1.6,x-8.2,m-1.6,.3)+L(x-7,m+1.6,x-8.2,m+1.6,.3); }
  function antriebBox(x,y,s0){ const h=s0==="daemmer"?12:5; let s=R(x-5,y,10,h,{f:"#fff",w:.45});
    if(s0==="uhr"||s0==="treppe") s+=C(x-9.6,y+2.5,2.5,{f:"#fff"})+L(x-9.6,y+2.5,x-9.6,y+.9,.3)+L(x-9.6,y+2.5,x-8.4,y+2.5,.3)+L(x-7.1,y+2.5,x-5,y+2.5,.37,K,DASH);
    if(s0==="stoss") s+=L(x-3,y+3.6,x-1,y+1.4,.3)+L(x-1,y+1.4,x+1,y+3.6,.3)+L(x+1,y+3.6,x+3,y+1.4,.3);
    if(s0==="daemmer") s+=T(x,y+7.4,"lx",{s:2.4,a:"middle",w:700});
    return {s,h}; }
  function fuehlerSym(x,y){ return R(x-3,y,6,9,{f:"#fff",w:.4})+L(x-10,y-3,x-4.5,y+2.5,.3)+`<path d="M${x-4.1} ${y+2.9} L${x-6} ${y+2.3} L${x-4.7} ${y+1} Z" fill="${K}"/>`+L(x-12,y+1,x-6.5,y+6.5,.3)+`<path d="M${x-6.1} ${y+6.9} L${x-8} ${y+6.3} L${x-6.7} ${y+5} Z" fill="${K}"/>`; }
  function spiegel(x,y,bmk,rows){ let s=T(x,y,bmk,{s:1.8,w:700,a:"middle"})+L(x-10,y+1.4,x+10,y+1.4,.25);
    rows.forEach(([a,b,ref,art,haupt],i)=>{ const yy=y+3.4+i*9.5, cx=x-4;
      s+=(art==="Ö"?oeffner(cx,yy,7.2):L(cx,yy,cx,yy+1.8,.3)+L(cx,yy+5.4,cx-1.9,yy+2.1,.3)+L(cx,yy+5.4,cx,yy+7.2,.3))+(haupt?`<path d="M${cx} ${yy+1.8} A.45 .45 0 0 1 ${cx-.9} ${yy+1.8}" fill="none" stroke="${K}" stroke-width=".25"/>`:"")
        +T(cx-2.6,yy+1.6,a,{s:1.3,f:GR,a:"end"})+T(cx-2.6,yy+7.2,b,{s:1.3,f:GR,a:"end"})+T(cx+(art==="Ö"?4:2),yy+4.8,ref||"frei",{s:1.6,f:ref?K:GR}); });
    return s; }

  /* ---- Steuerstromlaufplan (aufgelöste Darstellung): Strompfade senkrecht, L oben, N unten, Antriebe auf einer Linie, Kontaktspiegel darunter ---- */
  const YL=34, YN=196, YA=152;
  /* ---- Busgeräte (Max 02.12.2026, 1:1 nach Merten-Plan UV1.5 Blatt 3, Maße dort gemessen): KNX-Spannungsversorgung und DALI-Gateways
     als Kästen. Oben L und N vom Steuerungs-LS (Pfeil, Ordnungsziffer und Querverweis wie im Hauptstrom), unten der KNX-Bus grün 0,8 mm
     mit Gabel an − und +, DALI-Ausgänge (Da−/Da+) nach unten und links aus dem Blatt mit Ziffer, „x“, Ziel und Verweis zurück. */
  function busBlatt(nr,key,S,M,o){ let s=""; const DV=S.bus||[], k=M.kreise.find(x=>x.id===S.ls), ph=k&&!k.p3?(k.ph||"L1"):"L1";
    const YL0=31.5, YN0=36.3, YB=110.9, BH=28.9, YU=YB+BH, YBUS=195.3, GR_=F?"#00A500":K, sv=d=>d.typ==="knxsv", knx=d=>d.typ==="knx", W_=d=>sv(d)?(d.hilfsAus?31.8:22.2):knx(d)?22.2:36.6;
    /* KNX-Leitung (Max 02.12.2026): Kabel grün durchgehend, am Gerät aufgetrennt – Bus Rot (+) / Schwarz (−), Hilfsspannung Gelb (+) / Weiß (−) */
    const AD={rt:F?"#E30613":K,sw:K,ge:F?"#F2C200":K,ws:F?"#FFFFFF":K};
    const ast=(x1,y1,x2,y2,c)=>(c==="#FFFFFF"?L(x1,y1,x2,y2,.5,"#555"):"")+L(x1,y1,x2,y2,c==="#FFFFFF"?.28:.37,c);   /* Gabel dünn wie Merten, Stamm 0,8 */
    const gabel=(xm,xp,cm,cp)=>{ const kc=+((xm+xp)/2).toFixed(2); return {kc,s:ast(xm,YU,kc,YU+4.9,cm)+ast(xp,YU,kc,YU+4.9,cp)+L(kc,YU+4.9,kc,YBUS,.8,GR_)}; };
    POS["st:"+S.id]=rf(nr,34,YL0);
    const nat=(a,b)=>String(a.bmk).localeCompare(String(b.bmk),"de",{numeric:true}), S1=DV.filter(sv).sort(nat), G1=DV.filter(d=>!sv(d)).sort((a,b)=>(knx(a)-knx(b))||nat(a,b)), X={}; let x=45; S1.forEach(d=>{ X[d.bmk]=x; x+=W_(d)+12; });
    const x0=S1.length?Math.max(x,177.4):60, dxg=G1.length>1?Math.min(91.5,(398-36.6-x0)/(G1.length-1)):0; G1.forEach((d,i)=>{ X[d.bmk]=+(x0+i*dxg).toFixed(1); });
    const xe=Math.max(...DV.filter(d=>!knx(d)).map(d=>X[d.bmk]+8.7),60);
    /* Versorgung */
    [[ph,YL0],["N",YN0]].forEach(([p,y])=>{ const n=ord(`st:${S.id}:${p}`), q=POS[`stq:${S.id}:${p}`]||""; POS[`st:${S.id}:${p}`]=rf(nr,34,y);
      s+=LP(32.2,y,xe,y,p)+`<path d="M29.6 ${y-1.1} L32.2 ${y} L29.6 ${y+1.1} Z" fill="${K}"/>`+(n?T(29,y-.6,String(n),{s:2.2,a:"end"}):"")+T(33.4,y-.7,[p==="N"?"N":p,q].filter(Boolean).join("  "),{s:2,f:GR}); });
    const pinT=(x,y,t,unten)=>T(x+.95,unten?y-2.6:y+2.6,t,{s:2.6,r:-90,a:unten?"start":"end"});   /* neben dem Anschlussquadrat, im Kasten */
    const busX=[]; let gi=0;
    [...S1,...G1].forEach(d=>{ const bx=X[d.bmk], w=W_(d), xl=bx+3.9, xn=bx+8.7; POS[d.bmk]=rf(nr,bx,YB);
      s+=(knx(d)?"":LP(xl,YL0,xl,YB,ph)+dot(xl,YL0,ph)+LP(xn,YN0,xn,YB,"N")+dot(xn,YN0,"N"))+R(bx,YB,w,BH,{w:.37})+R(bx,YB,.7,BH,{f:K,s:"none"});   /* linke Kante kräftig wie hagerCAD */
      /* Beschriftung links wie Merten: BMK, Typ, darunter KNX-Adresse (groß) bzw. Strom – jeweils mit „-“ als leerem Ort */
      s+=T(bx-1.5,YB+4.1,d.bmk,{s:3.6,a:"end"})+(d.art?T(bx-1.5,YB+9,d.art,{s:2.9,a:"end"}):"")
        +(sv(d)?(d.ma?T(bx-1.5,YB+12.4,d.ma,{s:2.9,a:"end"}):"")+T(bx-1.5,YB+15.6,"-",{s:2.9,a:"end"}):T(bx-1.5,YB+13.1,[d.adr,"-"].filter(Boolean).join(" "),{s:d.adr?3.6:2.9,a:"end"}));
      const sq=(xx,oben)=>R(+(xx-.96).toFixed(2),oben?YB:+(YU-1.92).toFixed(2),1.92,1.92,{w:.37});   /* Anschlussquadrate */
      if(!knx(d)) s+=sq(xl,1)+sq(xn,1);
      /* KNX-Anschluss: Gabel aus − und + in den Bus */
      const km=sv(d)?bx+13.5:xl, kp=sv(d)?bx+18.3:xn, G0=gabel(km,kp,AD.sw,AD.rt); busX.push(G0.kc); s+=G0.s+sq(km)+sq(kp);
      /* Hilfsspannung: Spannungsversorgung mit Ausgang bzw. Gerät, das darüber versorgt wird – zweites Aderpaar gelb/weiß */
      if(sv(d)?d.hilfsAus:d.hilfs){ const am=sv(d)?bx+23.1:bx+13.5, ap=am+4.8, G1=gabel(am,ap,AD.ws,AD.ge); busX.push(G1.kc); s+=G1.s+sq(am)+sq(ap)+pinT(am,YU,"−",1)+pinT(ap,YU,"+",1)+T(am-1.2,YB+12,"Hilfssp.",{s:2.2}); }
      if(knx(d)){ s+=T(bx+2.4,YB+7,d.t||"KNX-Gerät",{s:2.9})+T(bx+2.1,YB+20.6,"Bus KNX",{s:2.9})+pinT(xl,YU,"−",1)+pinT(xn,YU,"+",1); }
      else if(sv(d)){ s+=T(bx+2.8,YB+7,"L",{s:3.6})+T(bx+5.3,YB+7.4,"~",{s:5})+T(bx+8.3,YB+7,"N",{s:3.6})+T(bx+2.4,YB+14.9,d.t||"Spg.vers.",{s:3.6})
          +T(bx+11.1,YB+20.6,"Bus KNX",{s:2.9})+T(bx+11.6,YB+23.4,"30V",{s:2.9})+L(bx+16.6,YB+22,bx+19,YB+22,.25)+L(bx+16.6,YB+22.9,bx+19,YB+22.9,.25,K,'stroke-dasharray=".5 .35"')
          +pinT(xl,YB,"1")+pinT(xn,YB,"3")+pinT(km,YU,"−",1)+pinT(kp,YU,"+",1)
          +sq(xl)+pinT(xl,YU,"5",1)+L(xl,YB+20.2,xl,YB+20.7,.37)+L(xl-1.45,YB+20.7,xl+1.45,YB+20.7,.37)+L(xl-.96,YB+21.2,xl+.96,YB+21.2,.37)+L(xl-.49,YB+21.7,xl+.49,YB+21.7,.37); }   /* Erdanschluss 5 wie Merten D3 */
      else { const dm=bx+27.9, dp=bx+32.7, yd=209.7+gi*14.5; gi++;
        s+=T(bx+1.8,YB+7.4,"~",{s:5.4})+T(bx+13,YB+(d.hilfs?8:16),d.t||"Gateway",{s:2.9})+T(bx+2.1,YB+20.6,"Bus KNX",{s:2.9})+T(bx+2.1,YB+23.4,"30V",{s:2.9})
          +L(bx+7.3,YB+22,bx+9.7,YB+22,.25)+L(bx+7.3,YB+22.9,bx+9.7,YB+22.9,.25,K,'stroke-dasharray=".5 .35"')+(d.dali!==false?T(bx+27.6,YB+20.6,"DALI",{s:2.9}):"")
          +pinT(xl,YB,"L")+pinT(xn,YB,"N")+pinT(xl,YU,"−",1)+pinT(xn,YU,"+",1);
        if(d.dali!==false) [["DA−",dm,yd],["DA+",dp,yd+4.8]].forEach(([sig,xx,yy])=>{ const zk=busKey(`${d.bmk} ${sig}`), Z=ZREF[zk]||{}, c=F?(Z.c||vpAderHex(sig==="DA+"?"RD":"OG")):K, n=Z.ord?ord(Z.ord):"";
          POS["bus:"+zk]=rf(nr,xx,YU);
          s+=sq(xx)+pinT(xx,YU,sig==="DA+"?"Da+":"Da−",1)+`<path d="M${xx} ${YU} L${xx} ${yy} L36 ${yy}" fill="none" stroke="${c}" stroke-width=".37" stroke-linejoin="round"/>`
            +`<path d="M36 ${yy-1.1} L33.4 ${yy} L36 ${yy+1.1} Z" fill="${K}"/>`+(Z.pos?T(32.6,yy-.6,Z.pos,{s:2,a:"end"}):"")+(n?T(36.6,yy-.6,String(n),{s:2.2}):"")
            +T(41,yy-.6,"x",{s:2.2})+T(46,yy-.6,[BMK(d.bmk),d.adr,sig].filter(Boolean).join(", "),{s:2.2}); }); } });
    if(busX.length>1){ const a=Math.min(...busX), b=Math.max(...busX); s+=L(a,YBUS,b,YBUS,.8,GR_); busX.filter(v=>v>a&&v<b).forEach(v=>s+=`<circle cx="${v}" cy="${YBUS}" r=".85" fill="${GR_}"/>`); }
    return rahmen(nr,key,"Steuerstromlaufplan",S.name||"Busgeräte",s+(o.notiz?o.notiz(key):"")); }
  function steuerBlatt(nr,key,S,P,teil,o){ let s=""; const st=S.st, dx=36, x0=62, Tt=d=>VS()[d.typ]||{};
    const lp=P.filter(x=>x.N[0].src==="L"), np=P.filter(x=>x.N[x.N.length-1].src==="N");
    const xs=P.map((_,i)=>x0+i*dx), xMax=Math.max(...xs,x0);
    if(!teil) POS["st:"+S.id]=rf(nr,62,YL);
    if(lp.length){ const k=lp[0].k; s+=LP(40,YL,xMax+6,YL,"L1",.4)+`<path d="M40 ${YL-1} L37.6 ${YL} L40 ${YL+1} Z" fill="${K}"/>`+T(41,YL-1.6,`L v. ${k.kz}:2 /${POS[`${k.kz}:2`]||""}`,{s:1.7,f:GR}); }
    if(np.length){ const nk=np[0].N[np[0].N.length-1].key; s+=LP(40,YN,xMax+6,YN,"N",.4)+`<path d="M40 ${YN-1} L37.6 ${YN} L40 ${YN+1} Z" fill="${K}"/>`+T(41,YN-1.6,`N v. ${nk} /${POS[nk.split(":")[0]]||""}`,{s:1.7,f:GR}); }
    const spiegelX={};
    P.forEach((x,ci)=>{ const X=xs[ci], N=x.N; let y;
      if(o.selP===x.p.id) s+=`<rect x="${X-14}" y="${YL-6}" width="28" height="${YN-YL+48}" fill="#FFD54F" fill-opacity=".25" stroke="#E0A800" stroke-width=".4"/>`;
      s+=T(X,YL-5.5,String(teil+ci+1),{s:1.8,a:"middle",w:700,f:GR})+(x.p.bez?T(X,YL-9.4,x.p.bez.length>22?x.p.bez.slice(0,21)+"…":x.p.bez,{s:1.5,a:"middle",f:GR}):"");
      if(N[0].src==="L"){ s+=dot(X,YL); y=YL; } else { y=72; s+=`<path d="M${X-1} ${y-2.4} L${X+1} ${y-2.4} L${X} ${y} Z" fill="${K}"/>`+T(X+1.6,y-3.4,N[0].key,{s:1.7,w:700})+T(X+1.6,y-.8,`/${POS[N[0].key]||""}`,{s:1.5,f:GR}); }
      const klem=(a,b)=>{ if(a.in===b.in) return; const fe=a.in?b:a, ix=st.termOf[fe.key]; if(ix==null) return; const c=st.cols[ix];
        s+=LP(X,y,X,y+3,"L1")+klemme(X,y+4)+T(X+1.6,y+4.7,c.tl,{s:1.6}); if(a.in){ const w=(st.cabs.find(cb=>cb.cols.includes(ix))||{}).w; if(w) s+=T(X-1.6,y+7.4,w,{s:1.5,f:GR,a:"end"}); } y+=8; };
      for(let i=1;i<N.length-1;i+=2){ const a=N[i], b=N[i+1], e=x.p.el[(i-1)/2]; klem(N[i-1],a); const d=a.d, T0=Tt(d);
        if(e.c==="a"){ const sym=(T0.an&&T0.an.s)||"spule";
          if(!a.in){ s+=LP(X,y,X,y+3,"L1")+C(X,y+6.2,2.6)+L(X-1.85,y+4.35,X+1.85,y+8.05,.3)+L(X+1.85,y+4.35,X-1.85,y+8.05,.3)+T(X+4,y+5.6,d.bmk,{s:2.1,w:700})+T(X+4,y+8.6,d.bez||T0.t||"",{s:1.6,f:GR}); POS[a.key]=POS[b.key]=POS[d.bmk]=rf(nr,X,y+6); y+=9; }
          else { const ya=Math.max(y+3,YA); s+=LP(X,y,X,ya,"L1"); const B=antriebBox(X,ya,sym); s+=B.s+pin(X,ya-.6,a.pin)+pin(X,ya+B.h+2.4,b.pin)+geraetText(X-(sym==="uhr"||sym==="treppe"?13.6:6.5),ya+2,[d.bmk,d.art||(T0.bsp||"").replace(/^z\. B\. /,""),d.bez]);
            POS[d.bmk]=POS[a.key]=POS[b.key]=rf(nr,X,ya+2); spiegelX[d.bmk]=X; y=ya+B.h; } }
        else if(e.c==="f"){ s+=LP(X,y,X,y+2,"L1")+fuehlerSym(X,y+2)+T(X+4,y+5,d.bmk,{s:2.1,w:700})+T(X+4,y+8,d.bez||T0.t||"",{s:1.6,f:GR}); POS[a.key]=POS[b.key]=POS[d.bmk]=rf(nr,X,y+6); y+=11; }
        else { const def=(T0.k||[]).find(c=>c[0]===e.c)||[e.c,"S"], oe=def[1]==="Ö";
          s+=(!a.in&&T0.sym==="taster"?taster(X,y,16,oe):oe?oeffner(X,y,16):kontakt(X,y,"",16))+pin(X,y-.6,a.pin)+pin(X,y+18,b.pin);
          s+=a.in?geraetText(X-4.4,y+6,[d.bmk,POS[d.bmk]?"/"+POS[d.bmk]:""]):T(X+3.2,y+6,d.bmk,{s:2.1,w:700})+T(X+3.2,y+9,d.bez||T0.t||"",{s:1.6,f:GR});
          POS[a.key]=POS[b.key]=POS[`${d.bmk}|${e.c}`]=rf(nr,X,y+8); y+=16; } }
      const z=N[N.length-1]; klem(N[N.length-2],z);
      if(z.src==="N") s+=LP(X,y,X,YN,"N")+dot(X,YN); else s+=LP(X,y,X,y+4,"L1")+`<path d="M${X-1} ${y+4} L${X+1} ${y+4} L${X} ${y+6.2} Z" fill="${K}"/>`+T(X+1.6,y+8.6,z.key,{s:1.7,w:700})+T(X+1.6,y+11.2,`/${POS[z.key]||""}`,{s:1.5,f:GR});
      if(o.hits) s+=`<rect data-vpp="${X_(x.p.id)}" x="${X-14}" y="${YL-6}" width="28" height="${YN-YL+48}" fill="#000" fill-opacity="0" style="cursor:pointer"/>`; });
    /* Kontaktspiegel unter jedem Antrieb */
    Object.entries(spiegelX).forEach(([bmk,X])=>{ const d=S.geraete.find(g=>g.bmk===bmk), T0=Tt(d); if(!T0.k||!T0.k.length) return;
      s+=spiegel(X,YN+8,bmk,T0.k.map(([c,art,haupt])=>{ const [a,b]=c.split("-").map(p=>pinT(d,p)); return [a,b,POS[`${bmk}|${c}`]||"",art,haupt]; })); });
    /* Funktionsbeschreibung rechts, wenn Platz ist */
    if(P.length<=6){ const X0=xMax+34, Z=[S.name||"Schaltung",...(S.text||[]),"","Anschlüsse nach Datenblatt der eingesetzten","Geräte prüfen (Geräte → Anschlüsse anpassen)."];
      Z.forEach((t,i)=>s+=T(X0,60+i*5,t,{s:i?2:2.5,w:i?400:700,f:i?(i>=Z.length-2?GR:K):NAVY})); }
    if(VD&&VD.hinweise.length&&!teil) VD.hinweise.slice(0,3).forEach((h,i)=>s+=T(62,244+i*3.4,"Hinweis: "+h,{s:1.6,f:"#B3261E"}));
    return rahmen(nr,key,"Steuerstromlaufplan",`${S.name||"Schaltung"}${teil?" (Forts.)":""}`,s+(o.notiz?o.notiz(key):"")); }

  /* ---- Steuerstromlauf „Geräte als Ganzes“ (Max 03.12.2026: „so cool wie bei Hager“) ----
     Jedes Gerät ein Kasten mit allen seinen Anschlüssen, L und N oben, Klemmen als Kreis an der Leitung, Außengeräte gestrichelt,
     daneben in Klartext, was ein Schütz schaltet, und „So funktioniert es“. Nur für kleine Steuerungen: passt etwas nicht sauber
     aufs Blatt (Leitung durch einen Kasten, Text über Text, mehr als drei Ebenen …), bleibt es bei der aufgelösten Darstellung. */
  const KY0=62, KLV=58, KH=26, KYL=34, KYN=40;
  const twB=(t,s)=>String(t||"").length*s*.5;
  function kompaktLayout(S,M){
    const st=S.st; if(!st||!S.P||!S.P.length||S.P.length>9||(S.bus&&S.bus.length)) return null;
    const dev=id=>S.geraete.find(d=>d.id===id), Tt=d=>VS()[d.typ]||{}, main=[], anh=[];
    for(const x of S.P){ const N=x.N, p=x.p, el=p.el||[];
      if(N[0].src==="L"&&N[N.length-1].src==="N"&&el.length){ const E=el.map((e,j)=>({d:dev(e.g),c:e.c,a:N[1+2*j],b:N[2+2*j]})); if(E.some(e=>!e.d)) return null; main.push({x,E}); continue; }
      if(p.von&&p.nach&&p.von.g&&p.von.g===p.nach.g&&el.length===1&&el[0].c==="f"){ const d=dev(el[0].g), h=dev(p.von.g); if(!d||!h) return null; anh.push({x,d,h,c:"f"}); continue; }
      return null; }
    if(!main.length) return null;
    for(const A of anh) if(main.some(m=>m.E.some(e=>e.d===A.d))||anh.some(B=>B!==A&&(B.d===A.d||B.h===A.h))) return null;
    for(const m of main){ if(m.E.some((e,j)=>e.c==="a"&&j<m.E.length-1)||new Set(m.E.map(e=>e.d.id)).size<m.E.length) return null; }
    /* Ebenen: in jedem Strompfad liegt jedes Gerät tiefer als das davor */
    const lv=new Map(); main.forEach(m=>m.E.forEach(e=>lv.set(e.d,0)));
    let ch=true, n=0; while(ch&&n++<12){ ch=false; main.forEach(m=>{ let pr=-1; m.E.forEach(e=>{ if(lv.get(e.d)<pr+1){ lv.set(e.d,pr+1); ch=true; } pr=lv.get(e.d); }); }); }
    if(ch||Math.max(...lv.values())>2) return null;
    const first=new Map(); main.forEach((m,i)=>m.E.forEach(e=>{ if(!first.has(e.d)) first.set(e.d,i); }));
    const DV=[...lv.keys()].sort((a,b)=>lv.get(a)-lv.get(b)||first.get(a)-first.get(b));
    if(S.darst!=="kompakt"&&DV.length+anh.length>6) return null;
    const tief=m=>lv.get(m.E[m.E.length-1].d), ORDER=[], grp=[];
    DV.forEach(d=>{ const P=main.filter(m=>m.E[0].d===d&&!ORDER.includes(m)).sort((a,b)=>tief(a)-tief(b)||main.indexOf(a)-main.indexOf(b)); P.forEach(m=>ORDER.push(m)); if(P.length) grp.push({d,P}); });
    const anS=d=>(Tt(d).an||{}).s||"";
    const spule=d=>(anS(d)==="spule"||anS(d)==="stoss")&&!main.some(m=>m.E.some(e=>e.d===d&&e.c!=="a"))&&!anh.some(A=>A.h===d);
    const topN=m=>m.E.length===1&&m.E[0].c==="a"&&!spule(m.E[0].d)&&((Tt(m.E[0].d).an||{}).p||[])[1]==="N";
    const sym=d=>!spule(d)&&["uhr","daemmer","treppe","stoss","lampe"].includes(anS(d))?anS(d):"";
    const lab=d=>[d.bmk,d.art||(Tt(d).bsp||"").replace(/^z\. B\. /,""),d.bez||Tt(d).t||""];
    const labW=d=>Math.max(twB(lab(d)[0],3.6),twB(lab(d)[1],2.9),twB(lab(d)[2],2.9))+2;
    const padL=d=>spule(d)?5:sym(d)?18:Tt(d).sym==="taster"?11:6;
    /* Spalten */
    const X=new Map(); let cx=40;
    grp.forEach(g=>{ cx+=lv.get(g.d)?8:labW(g.d)+2+padL(g.d); g.P.forEach(m=>{ X.set(m,cx); cx+=(topN(m)?7:0)+14; }); cx+=-14+6+(anh.some(A=>A.h===g.d)?52:0)+8; });
    /* Beschriftung links vom Kasten darf nicht aus dem Blatt laufen – sonst alles nach rechts schieben */
    { const xsD=d=>main.flatMap(m=>m.E.some(e=>e.d===d)?[X.get(m)]:[]), li=Math.min(...DV.map(d=>Math.min(...xsD(d))-padL(d)-4-labW(d))); if(li<30) ORDER.forEach(m=>X.set(m,X.get(m)+30-li)); }
    /* Kästen */
    const BX=new Map(), RECT=[], SEG=[], ausN=[];
    DV.forEach(d=>{ const xs=[]; main.forEach(m=>m.E.forEach(e=>{ if(e.d===d){ xs.push(X.get(m)); if(topN(m)) xs.push(X.get(m)+7); } }));
      const t=KY0+lv.get(d)*KLV, h=spule(d)?7:KH, l=Math.min(...xs)-padL(d), r=Math.max(...xs)+(spule(d)?5:6);
      BX.set(d,{l,r,t,b:t+h,h}); RECT.push({l,r,t,b:t+h,w:"k"}); const lw=labW(d); RECT.push({l:l-2-lw,r:l-2,t,b:t+(lab(d)[2]?11:8),w:"l"}); });
    anh.forEach(A=>{ const B=BX.get(A.h); A.xa=B.r+28; A.y1=B.t+8; A.y2=B.t+18; RECT.push({l:A.xa,r:A.xa+14,t:B.t+4,b:B.t+22,w:"a"});
      const lw=Math.max(twB(A.d.bmk,3.2),twB(A.d.bez||Tt(A.d).t,2.6),twB(`${A.d.ort||"außen"} · -W000 ${A.d.kabelTyp||Tt(A.d).kabel||""}`,2.3),26); RECT.push({l:A.xa,r:A.xa+lw,t:B.t+24,b:B.t+35,w:"al"}); });
    /* Leitungen senkrecht */
    ORDER.forEach(m=>{ const x=X.get(m), E=m.E, B0=BX.get(E[0].d);
      SEG.push({x,y1:KYL,y2:B0.t,m}); if(topN(m)) SEG.push({x:x+7,y1:KYN,y2:B0.t,m});
      for(let j=0;j+1<E.length;j++){ const a=BX.get(E[j].d), b=BX.get(E[j+1].d); SEG.push({x,y1:a.b,y2:b.t,m}); }
      if(!topN(m)){ const B=BX.get(E[E.length-1].d); ausN.push({x,b:B.b,m}); } });
    const ov=(a,b,e=0)=>a.l<b.r+e&&b.l<a.r+e&&a.t<b.b+e&&b.t<a.b+e;
    for(let i=0;i<RECT.length;i++) for(let j=i+1;j<RECT.length;j++) if(ov(RECT[i],RECT[j],1.5)) return null;
    for(const s0 of SEG) for(const R0 of RECT) if(s0.x>R0.l-.5&&s0.x<R0.r+.5&&s0.y1<R0.b-.01&&s0.y2>R0.t+.01) return null;
    /* Was die Kontakte schalten (Hauptstromlauf) */
    const TAB=[]; DV.forEach(d=>{ const T0=Tt(d); if(!T0.k||!T0.k.length) return;
      const imPfad=new Set(main.flatMap(m=>m.E.filter(e=>e.d===d&&e.c!=="a").map(e=>e.c)));
      const R=T0.k.filter(c=>!imPfad.has(c[0])).map(([c,art])=>{ const [a,b]=teile(d,c).map(p=>pinT(d,p)), ab=new Set([a,b]);
        const K=M.kreise.filter(k=>(k.ueber&&k.ueber.gid===d.id&&k.ueber.k.some(q=>q[2]===c))||(k.kontakte||[]).some(q=>q.bmk===d.bmk&&q.pins.length>=2&&ab.has(q.pins[0])&&ab.has(q.pins[q.pins.length-1])));
        return {c,a,b,art,K}; });
      if(!R.length||!(spule(d)||R.some(r=>r.K.length))) return;
      const B=BX.get(d), w=Math.max(30,...R.map(r=>8.5+twB(r.K.length?`${r.K.map(k=>`${k.t1} (${k.kz})`).join(", ")} /0-A,0`:"frei",2.5))), h=7+R.length*5.4;
      const A=anh.find(x=>x.h===d), cand=[{l:(A?A.xa+30:B.r)+8,t:B.t},{l:(A?A.xa+30:B.r)+8,t:B.b+12},{l:B.l,t:B.b+6}];
      const ok=cand.find(c=>{ const T1={l:c.l,r:c.l+w,t:c.t,b:c.t+h}; return T1.r<402&&T1.b<246&&!RECT.some(R0=>ov(R0,T1,2))&&!SEG.some(s0=>s0.x>T1.l-1&&s0.x<T1.r+1&&s0.y1<T1.b&&s0.y2>T1.t)&&!ausN.some(a=>a.x>T1.l-1&&a.x<T1.r+1&&a.b<T1.b); });
      if(!ok) return; const T1={l:ok.l,r:ok.l+w,t:ok.t,b:ok.t+h,w:"t"}; RECT.push(T1); TAB.push({d,R,x:T1.l,y:T1.t}); });
    /* N-Rückleitung: unter der Spule nach unten, unter allem rechts daneben durch und am Rand hoch zur N-Schiene (wie Entwurf) */
    const xR=ausN.length?Math.max(...RECT.map(r=>r.r),...SEG.map(s0=>s0.x),...ausN.map(a=>a.x))+8:null;
    ausN.forEach(a=>{ let y=a.b+8, mehr=true, n2=0; while(mehr&&n2++<20){ mehr=false; RECT.forEach(R0=>{ if(R0.r>a.x+1&&R0.l<xR&&R0.t<y+2.5&&R0.b>y-2.5){ y=R0.b+5; mehr=true; } }); } a.y=y; SEG.push({x:a.x,y1:a.b,y2:y,m:a.m,n:1}); });
    const HN=[...new Set(ausN.map(a=>a.y))].map(y=>({y,x:Math.min(...ausN.filter(a=>a.y===y).map(a=>a.x)),xs:ausN.filter(a=>a.y===y).map(a=>a.x)}));
    for(const s0 of SEG.filter(q=>q.n)) for(const R0 of RECT) if(s0.x>R0.l-.5&&s0.x<R0.r+.5&&s0.y1<R0.b-.01&&s0.y2>R0.t+.01) return null;
    for(const H of HN){ for(const s0 of SEG) if(!(s0.n&&H.xs.includes(s0.x))&&s0.x>H.x&&s0.x<xR&&s0.y1<H.y&&s0.y2>H.y) return null;
      for(const R0 of RECT) if(R0.t<H.y+1&&R0.b>H.y-1&&R0.r>H.x&&R0.l<xR) return null; }
    if(xR!=null){ const yM=Math.max(...HN.map(H=>H.y)); for(const R0 of RECT) if(R0.l<xR+1&&R0.r>xR-1&&R0.b>KYN&&R0.t<yM) return null; }
    if(RECT.some(r=>r.r>402||r.b>246||r.l<27)||(xR!=null&&xR>402)||HN.some(H=>H.y>246)) return null;
    return {main,anh,ORDER,lv,BX,X,DV,TAB,ausN,HN,xR,RECT,SEG,topN,spule,sym,lab,k:main[0].x.k};
  }
  function kompaktText(S,KL){ const Tt=d=>VS()[d.typ]||{}, Z=[], gross=t=>t.charAt(0).toUpperCase()+t.slice(1);
    KL.anh.forEach(A=>Z.push((Tt(A.h).an||{}).s==="daemmer"?`${A.h.bmk} misst über ${A.d.bmk} die Helligkeit.`:`${A.d.bmk} ist an ${A.h.bmk} angeschlossen.`));
    KL.ORDER.forEach(m=>{ const E=m.E, z=E[E.length-1], K=z.c==="a"?E.slice(0,-1):E; if(!K.length) return;
      const bed=K.map(e=>{ const T0=Tt(e.d), def=(T0.k||[]).find(c=>c[0]===e.c)||[e.c,"S"], oe=def[1]==="Ö", s=(T0.an||{}).s, pins=teile(e.d,e.c).map(p=>pinT(e.d,p)).join("–");
        const was=s==="daemmer"?(oe?"es hell ist":"es dunkel ist"):s==="uhr"?(oe?"das Zeitprogramm aus ist":"das Zeitprogramm läuft"):s==="treppe"?"die Treppenlichtzeit läuft":T0.sym==="taster"?(oe?`${e.d.bmk} nicht gedrückt ist`:`${e.d.bmk} gedrückt wird`):(oe?`${e.d.bmk} abgefallen ist`:`${e.d.bmk} angezogen ist`);
        return `${was} (${e.d.bmk} ${pins})`; });
      const s=(Tt(z.d).an||{}).s, wer=z.c!=="a"?"der Strompfad ist geschlossen":s==="lampe"?`${z.d.bmk} leuchtet`:s==="stoss"?`${z.d.bmk} schaltet um`:`${z.d.bmk} zieht an`;
      Z.push(`${gross(wer)}, wenn ${bed.join(" und ")}.`); });
    KL.TAB.forEach(T0=>{ const K=[...new Set(T0.R.flatMap(r=>r.K.map(k=>k.t1||k.kz)))]; if(K.length) Z.push(`${T0.d.bmk} schaltet ${K.length>1?K.slice(0,-1).join(", ")+" und "+K[K.length-1]:K[0]}.`); });
    const W=[]; Z.forEach((t,i)=>{ const wo=String(t).replace(/(^|[\s(])-(?=[A-Z]{1,3}\d)/g,"$1").split(" "); let z=""; const L0=[]; wo.forEach(w=>{ if((z+" "+w).trim().length>58&&z){ L0.push(z); z=w; } else z=(z+" "+w).trim(); }); if(z) L0.push(z); L0.forEach((l,j)=>W.push([j?"":String(i+1),l])); });
    return W; }
  function steuerKompakt(nr,key,S,KL,o){ let s=""; const st=S.st, Tt=d=>VS()[d.typ]||{}, k=KL.k, ph=(k&&!k.p3&&k.ph)||"L1";
    const kl=(x,y,ix,re)=>{ if(ix==null) return ""; const c=st.cols[ix]; return klemme(x,y,"L1")+T(re?x+1.6:x-1.6,y+.85,c.tl,{s:2.2,a:re?"start":"end",f:GR}); };
    const tk=(...N)=>{ for(const n of N) if(n&&st.termOf[n.key]!=null) return st.termOf[n.key]; return null; };
    POS["st:"+S.id]=rf(nr,62,KYL);
    const xs=KL.ORDER.map(m=>KL.X.get(m)), xL=Math.max(...xs), xNr=Math.max(...KL.ORDER.map(m=>KL.X.get(m)+(KL.topN(m)?7:0)),KL.xR||0);
    /* Schienen oben: L und N vom Steuerungs-LS */
    const nEnd=KL.main[0].x.N[KL.main[0].x.N.length-1], amPfad=new Set(KL.main.flatMap(m=>m.E.flatMap(e=>[st.termOf[e.a.key],st.termOf[e.b.key]]))), iL0=k?st.termOf[`${k.kz}:2`]:null, iN0=st.termOf[nEnd.key], iL=amPfad.has(iL0)?null:iL0, iN=amPfad.has(iN0)?null:iN0;
    s+=LP(40,KYL,xL,KYL,ph)+`<path d="M40 ${KYL-1} L37.6 ${KYL} L40 ${KYL+1} Z" fill="${F?PC[ph]||K:K}"/>`+T(42,KYL-1.6,[k?`${ph} v. ${k.kz}:2 /${POS[`${k.kz}:2`]||""}`:"L",iL!=null?`über ${BMK(st.cols[iL].tl)}`:""].filter(Boolean).join("  "),{s:1.9,f:GR});
    s+=LP(40,KYN,xNr,KYN,"N")+`<path d="M40 ${KYN-1} L37.6 ${KYN} L40 ${KYN+1} Z" fill="${F?PC.N:K}"/>`+T(42,KYN+3.4,[`N v. ${nEnd.key} /${POS[String(nEnd.key).split(":")[0]]||""}`,iN!=null?`über ${BMK(st.cols[iN].tl)}`:""].join("  "),{s:1.9,f:GR});
    /* Strompfade */
    KL.ORDER.forEach(m=>{ const x=KL.X.get(m), E=m.E, B0=KL.BX.get(E[0].d), nTop=KL.topN(m), i=S.P.indexOf(m.x);
      const aN=KL.ausN.find(q=>q.m===m), yEnd=nTop?B0.b:aN.y;
      if(o.selP===m.x.p.id) s+=`<rect x="${x-6}" y="${KYL-6}" width="${nTop?19:12}" height="${yEnd-KYL+8}" fill="#FFD54F" fill-opacity=".25" stroke="#E0A800" stroke-width=".4"/>`;
      s+=LP(x,KYL,x,B0.t,ph)+dot(x,KYL,ph)+kl(x,(KYN+B0.t)/2+2,tk(E[0].a),false);
      if(nTop) s+=LP(x+7,KYN,x+7,B0.t,"N")+dot(x+7,KYN,"N")+kl(x+7,(KYN+B0.t)/2+5,tk(E[0].b),true);
      for(let j=0;j+1<E.length;j++){ const a=KL.BX.get(E[j].d), b=KL.BX.get(E[j+1].d); s+=LP(x,a.b,x,b.t,ph)+kl(x,(a.b+b.t)/2,tk(E[j].b,E[j+1].a),true); }
      if(!nTop){ const B=KL.BX.get(E[E.length-1].d); s+=LP(x,B.b,x,aN.y,"N")+kl(x,B.b+5.5,tk(E[E.length-1].b),true); }
      if(o.hits) s+=`<rect data-vpp="${X_(m.x.p.id)}" x="${x-6}" y="${KYL-6}" width="${nTop?19:12}" height="${yEnd-KYL+8}" fill="#000" fill-opacity="0" style="cursor:pointer"/>`; });
    /* N-Rückleitung */
    if(KL.xR!=null){ const yMax=Math.max(...KL.HN.map(H=>H.y)); s+=LP(KL.xR,KYN,KL.xR,yMax,"N")+dot(KL.xR,KYN,"N");
      KL.HN.forEach(H=>{ s+=LP(H.x,H.y,KL.xR,H.y,"N"); H.xs.filter(v=>v!==H.x).forEach(v=>s+=dot(v,H.y,"N")); if(H.y<yMax) s+=dot(KL.xR,H.y,"N"); }); }
    /* Geräte */
    KL.DV.forEach(d=>{ const B=KL.BX.get(d), T0=Tt(d), feld=T0.ort==="feld", sp=KL.spule(d), sy=KL.sym(d), L0=KL.lab(d);
      s+=R(B.l,B.t,B.r-B.l,B.h,{f:"#fff",w:.4,e:feld?'stroke-dasharray="1.6 .9"':""});
      s+=T(B.l-2,B.t+3.4,L0[0],{s:3.6,a:"end",w:700})+(L0[1]?T(B.l-2,B.t+7,L0[1],{s:2.6,a:"end",f:GR}):"")+(L0[2]?T(B.l-2,B.t+10.2,L0[2],{s:2.6,a:"end",f:GR}):"");
      POS[d.bmk]=rf(nr,B.l,B.t);
      const cy=B.t+B.h/2, sx=B.l+9;
      if(sy==="uhr"||sy==="treppe") s+=C(sx,cy,4.2,{w:.4})+L(sx,cy,sx,cy-2.8,.4)+L(sx,cy,sx+2.2,cy,.4);
      if(sy==="daemmer") s+=T(sx,cy+1.6,"lx",{s:4.6,a:"middle",w:700});
      if(sy==="stoss") s+=`<path d="M${sx-4} ${cy+1.5} L${sx-2} ${cy-1.5} L${sx} ${cy+1.5} L${sx+2} ${cy-1.5} L${sx+4} ${cy+1.5}" fill="none" stroke="${K}" stroke-width=".4"/>`;
      if(sy==="lampe") s+=C(sx,cy,3.2,{w:.4})+L(sx-2.26,cy-2.26,sx+2.26,cy+2.26,.4)+L(sx+2.26,cy-2.26,sx-2.26,cy+2.26,.4);
      KL.ORDER.forEach(m=>m.E.forEach(e=>{ if(e.d!==d) return; const x=KL.X.get(m), [a,b]=teile(d,e.c).map(p=>pinT(d,p));
        POS[e.a.key]=POS[e.b.key]=rf(nr,x,B.t+4);
        if(e.c==="a"){
          if(sp){ if(anS0(T0)==="stoss") s+=`<path d="M${x-3} ${B.t+5} L${x-1.5} ${B.t+2} L${x} ${B.t+5} L${x+1.5} ${B.t+2} L${x+3} ${B.t+5}" fill="none" stroke="${K}" stroke-width=".35"/>`;
            s+=T(x+6,B.t+.4,a,{s:2.4,f:GR})+T(x+6,B.b+2.6,b,{s:2.4,f:GR}); }
          else if(KL.topN(m)) s+=T(x+.8,B.t+3.4,a,{s:2.4,f:GR})+T(x+7.8,B.t+3.4,b,{s:2.4,f:GR});
          else s+=L(x,B.t,x,B.t+8,.37)+R(x-3,B.t+8,6,8,{f:"#fff",w:.37})+L(x,B.t+16,x,B.b,.37)+T(x+.8,B.t+3.4,a,{s:2.4,f:GR})+T(x+.8,B.b-1.2,b,{s:2.4,f:GR});
          return; }
        const def=(T0.k||[]).find(c=>c[0]===e.c)||[e.c,"S"], oe=def[1]==="Ö";
        s+=L(x,B.t,x,B.t+3,.37)+(T0.sym==="taster"?taster(x,B.t+3,20,oe):oe?oeffner(x,B.t+3,20):kontakt(x,B.t+3,"",20))+L(x,B.t+23,x,B.b,.37);
        s+=T(x+1,B.t+3.4,a,{s:2.4,f:GR})+T(x+1,B.b-1.2,b,{s:2.4,f:GR}); POS[`${d.bmk}|${e.c}`]=rf(nr,x,B.t+8); })); });
    /* Außengeräte am Gerät (z. B. Lichtfühler am Dämmerungsschalter) */
    KL.anh.forEach(A=>{ const B=KL.BX.get(A.h), N=A.x.N, xa=A.xa, xk=B.r+12, cxx=xa+7, cyy=B.t+13;
      if(o.selP===A.x.p.id) s+=`<rect x="${B.r}" y="${B.t+3}" width="${xa+16-B.r}" height="20" fill="#FFD54F" fill-opacity=".25" stroke="#E0A800" stroke-width=".4"/>`;
      s+=L(B.r,A.y1,xa,A.y1,.37)+L(B.r,A.y2,xa,A.y2,.37)+T(B.r-1,A.y1+.9,N[0].pin||"",{s:2.4,a:"end",f:GR})+T(B.r-1,A.y2+.9,N[N.length-1].pin||"",{s:2.4,a:"end",f:GR});
      [[A.y1,tk(N[1],N[0])],[A.y2,tk(N[2],N[3])]].forEach(([y,ix])=>{ if(ix==null) return; s+=klemme(xk,y,"")+T(xk,y-1.5,st.cols[ix].tl,{s:2.1,a:"middle",f:GR}); });
      s+=R(xa,B.t+4,14,18,{f:"#fff",w:.4,e:'stroke-dasharray="1.6 .9"'})+C(cxx,cyy,1.5,{f:K,s:K});
      for(let q=0;q<8;q++){ const w=q*Math.PI/4; s+=L(f2(cxx+Math.cos(w)*2.4),f2(cyy+Math.sin(w)*2.4),f2(cxx+Math.cos(w)*3.8),f2(cyy+Math.sin(w)*3.8),.3); }
      const ix=tk(N[1],N[2]), cb=ix!=null?st.cabs.find(c0=>c0.cols.includes(ix)):null, T0=Tt(A.d);
      s+=T(xa,B.t+27.4,A.d.bmk,{s:3.2,w:700})+T(xa,B.t+30.8,A.d.bez||T0.t||"",{s:2.6,f:GR})+T(xa,B.t+34,[A.d.ort||"außen",cb&&[BMK(cb.w),cb.typ].filter(Boolean).join(" ")].filter(Boolean).join(" · "),{s:2.3,f:GR});
      POS[A.d.bmk]=POS[N[1].key]=POS[N[2].key]=rf(nr,xa,B.t+8);
      if(o.hits) s+=`<rect data-vpp="${X_(A.x.p.id)}" x="${B.r}" y="${B.t+3}" width="${xa+16-B.r}" height="20" fill="#000" fill-opacity="0" style="cursor:pointer"/>`; });
    /* „-K0 schaltet:“ */
    KL.TAB.forEach(T1=>{ const {d,R:Rw,x,y}=T1; s+=T(x,y+3,`${d.bmk} schaltet:`,{s:2.9,w:700});
      Rw.forEach((r,i)=>{ const yy=y+9+i*5.4, cx0=x+2;
        s+=r.art==="Ö"?oeffner(cx0,yy-3.6,5):kontakt(cx0,yy-3.6,"",5);
        const ref=POS[`${d.bmk}|${r.a}-${r.b}`]||POS[`${d.bmk}|${r.c}`]||"";
        s+=T(x+5,yy,`${r.a}–${r.b}`,{s:2.5,w:700})+(r.K.length?T(x+13,yy,r.K.map(k=>`${k.t1||""} (${BMK(k.kz)})`.trim()).join(", ")+(ref?`  /${ref}`:""),{s:2.5}):T(x+13,yy,"frei",{s:2.5,f:GR})); }); });
    /* So funktioniert es */
    const W=kompaktText(S,KL); if(W.length){ const bw=96, bh=10+W.length*4.4, re=Math.max(...KL.RECT.map(r=>r.r),KL.xR||0);
      let bx=403-bw-2, by=30; if(re+8>bx){ bx=46; by=Math.max(...KL.RECT.map(r=>r.b),...KL.HN.map(H=>H.y))+8; }
      if(by+bh+6<248){ s+=R(bx,by,bw,bh,{f:HELL2,s:"#D5DAE0",w:.3,rx:2})+T(bx+4,by+6,"So funktioniert es",{s:3.2,w:700});
        W.forEach(([n0,t],i)=>s+=(n0?T(bx+4,by+11.6+i*4.4,n0,{s:2.5,w:700}):"")+T(bx+8.5,by+11.6+i*4.4,t,{s:2.5}));
        s+=T(bx,by+bh+4.4,F?"Braun = L · Blau = N · Kreis = Klemme · gestrichelter Kasten = Gerät außen":"Strich-Punkt = N · Kreis = Klemme · gestrichelter Kasten = Gerät außen",{s:2.1,f:GR}); } }
    if(VD&&VD.hinweise.length) VD.hinweise.slice(0,3).forEach((h,i)=>s+=T(46,244+i*3.4,"Hinweis: "+h,{s:1.6,f:"#B3261E"}));
    return rahmen(nr,key,"Steuerstromlaufplan",S.name||"Schaltung",s+(o.notiz?o.notiz(key):"")); }
  const anS0=T0=>(T0.an||{}).s||"";
  const X_=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  /* ---- Klemmenplan: Leiste mit Querbrückern, Kabel nach außen ---- */
  function klemmenSeiten(LS){ const T0=[];
    LS.forEach(st=>{ const MAX=58; for(let a=0;a<st.cols.length;a+=MAX){ const b=Math.min(st.cols.length,a+MAX), m=i=>i>=a&&i<b;
      T0.push({name:st.name,fort:a>0,cols:st.cols.slice(a,b),cabs:st.cabs.map(c=>({...c,cols:c.cols.filter(m).map(i=>i-a)})).filter(c=>c.cols.length),br:st.br.map(g=>g.filter(m).map(i=>i-a)).filter(g=>g.length>1)}); } });
    const S=[]; let cur=null, x=0; T0.forEach(t=>{ const w=12+t.cols.length*6; if(!cur||x+w>404){ cur=[]; S.push(cur); x=32; } cur.push(t); x+=w+18; }); return S; }
  /* Klemmenplan (Max 02.12.2026: „Kabel unten sehr lang, Schrift klein“): Leisten werden so groß gezogen, dass sie das Blatt füllen
     (Faktor k bis 1,45 – Klemmen, Schrift, Abstände wachsen gleichmäßig). Kabel sind nur so lang wie Kabeltext + Bezeichnung,
     alle Bezeichnungen enden auf einer Linie. */
  const twK=(t,g,f)=>[...String(t||"")].reduce((w,ch)=>w+(/[iIl.,:;|!' ]/.test(ch)?.3:/[mwMWÄÖÜ]/.test(ch)?.85:.58)*(f?1.04:1),0)*g;
  function klemmenMass(seite){ const n=seite.reduce((a,t)=>a+t.cols.length,0), base=seite.length*12+(seite.length-1)*18+n*6; return Math.max(1,Math.min(1.45,372/base)); }
  function leisteEnde(st,k){ const Y=v=>40+(v-40)*k, yb0=Y(129)+3.2*k; let e=0;
    st.cabs.forEach((c,ci)=>{ const yb=yb0+(ci%4)*1.7*k, Lc=twK([c.w,c.typ].filter(Boolean).join("  "),2.3*k,0), Lb=Math.max(twK(c.t1,2.6*k,1),twK(c.t2,2.3*k,0)); e=Math.max(e,yb+4*k+Lc+7*k+Lb); });
    return e; }
  function zeichneLeiste(x0,st,k=1,yEnde=248){ let s=F?`<defs><linearGradient id="vpPeGr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3FB34F"/><stop offset="1" stop-color="#E6E21F"/></linearGradient></defs>`:""; const cw=6*k, hx=12*k, KF=f=>f==="PE"?(F?"url(#vpPeGr)":"#fff"):f==="N"?(F?"#2D8BE6":"#fff"):f==="?"?(F?"#FFF4D6":"#F4F4F4"):"#fff", OR=F?"#E8700A":K;
    const Y=v=>+(40+(v-40)*k).toFixed(2), H=v=>+(v*k).toFixed(2), xm=i=>+(x0+hx+i*cw+cw/2).toFixed(2), g=v=>+(v*k).toFixed(2);
    s+=R(x0,Y(76),hx,H(34),{f:"#fff"})+T(x0+H(7.6),Y(98),st.name+(st.fort?" (Forts.)":""),{s:g(st.fort?2.2:2.8),w:700,r:-90})+R(x0,Y(110),hx,H(6),{f:"#fff"})+T(x0+hx/2,Y(114.3),"mm²",{s:g(2),a:"middle"});
    st.cols.forEach((c,i)=>{ const x=x0+hx+i*cw, m=xm(i), grau=c.res||c.innen==="Brücke"||c.innen==="Tragschiene";
      s+=T(m+H(.7),Y(46),c.ref||"",{s:g(2),r:-90,f:GR})+R(x,Y(48),cw,H(28),{w:.15,s:"#999"})+T(m+H(.7),Y(66),c.innen,{s:g(2.4),r:-90,f:grau?GR:K})+T(m+H(.6),Y(74.5),c.fn,{s:g(2),r:-90,f:GR});
      s+=R(x,Y(76),cw,H(34),{f:KF(c.fn),w:.3})+T(m+H(.8),Y(106),c.nr,{s:g(2.8),r:-90,w:700})+R(x,Y(110),cw,H(6),{f:"#fff",w:.3})+T(m,Y(114.3),c.qs,{s:g(2),a:"middle"});
      s+=R(x,Y(116),cw,H(13),{f:"#fff",w:.25})+(c.ader?T(m+H(.7),Y(128),vpAderName(c.ader),{s:g(1.9),r:-90}):""); });
    s+=R(x0,Y(116),hx,H(13),{f:"#fff",w:.25})+T(x0+hx/2,Y(123.6),"Ader",{s:g(1.9),a:"middle",f:GR});
    st.br.forEach(gr=>{ const a=Math.min(...gr), b=Math.max(...gr); s+=L(xm(a),Y(82),xm(b),Y(82),1.1,OR); gr.forEach(i=>s+=`<circle cx="${xm(i)}" cy="${Y(82)}" r="${g(.9)}" fill="${OR}"/>`); });
    const starts=st.cabs.map(c=>Math.min(...c.cols)), yb0=Y(129)+3.2*k;
    st.cabs.forEach((c,ci)=>{ const yb=+(yb0+(ci%4)*1.7*k).toFixed(2), a=Math.min(...c.cols), b=Math.max(...c.cols), eng=starts.some(x=>x>a&&x<=a+1);
      const kt=[c.w,c.typ].filter(Boolean).join("  "), Lc=twK(kt,2.3*k,0);
      c.cols.forEach(i=>s+=L(xm(i),Y(129),xm(i),yb,.25)); s+=L(xm(a),yb,xm(b),yb,.25)+L(xm(a),yb,xm(a),yEnde,.45)+T(xm(a)-H(1),+(yb+4*k+Lc).toFixed(2),kt,{s:g(2.3),r:-90})+T(xm(a)+H(2.8),yEnde,c.t1,{s:g(2.6),r:-90,w:700})+(eng||String(c.t2||"").toLowerCase()===String(c.t1||"").toLowerCase()?"":T(xm(a)+H(6),yEnde,c.t2||"",{s:g(2.3),r:-90,f:GR})); });
    return s; }
  /* WAGO TOPJOB S – Beispielartikel nach Querschnitt (vor Bestellung prüfen) */
  const WG={"1,5":"2002","2,5":"2002","4":"2004","6":"2006","10":"2010","16":"2016"};
  function stueckliste(LS){ const Z=[];
    LS.forEach(st=>{ if(!st.cols.length) return;   /* Leiste ohne Klemmen (z. B. Steuerung ohne eigene Klemmen): kein Zubehör */
      const cnt={}, inc=(k,t)=>{ cnt[k]=cnt[k]||{n:0,t}; cnt[k].n++; };
      st.cols.forEach(c=>{ const s0=WG[c.qs]||"2002", q=({"2002":"2,5","2004":"4","2006":"6","2010":"10","2016":"16"}[s0])+" mm²"; if(c.fn==="PE") inc(`${s0}-1207`,`Schutzleiterklemme ${q}, grün-gelb`); else if(c.fn==="N") inc(`${s0}-1204`,`Durchgangsklemme ${q}, blau`); else inc(`${s0}-1201`,`Durchgangsklemme ${q}, grau`); });
      st.br.forEach(g=>{ let n=g.length; const s0=WG[st.cols[g[0]].qs]||"2002"; while(n>1){ const t=Math.min(10,n); inc(`${s0}-4${String(t).padStart(2,"0")}`,`Querbrücker ${t}-polig`); n-=t-1; if(n===1) break; } });
      inc("2002-1291","Abschlussplatte"); cnt["249-116"]={n:2,t:"Endklammer"};
      Z.push([st.name,"","",true]); Object.entries(cnt).forEach(([a,v])=>Z.push([a,v.t,String(v.n)])); Z.push(["","",""]); });
    return Z; }
  /* Listen (02.12.2026): größere Schrift für A4-Ausdrucke, dafür 24 Zeilen je Blatt (vorher 32) */
  function tabelleBlatt(nr,key,titel,unter,SP,Z,o,fuss){ let s=T(30,31,titel,{s:5,w:700,f:NAVY}), y=42, x=30;
    SP.forEach(([t,w])=>{ s+=T(x,y,t,{s:3,w:700,f:GR}); x+=w; }); s+=L(30,y+2.2,398,y+2.2,.3); y+=8.6;
    Z.forEach(z=>{ x=30; const kopf=z[3]===true; z.slice(0,SP.length).forEach((t,i)=>{ const w=SP[i][1], mx=Math.floor(w/1.72); t=String(t??""); s+=T(x,y,t.length>mx?t.slice(0,mx-1)+"…":t,{s:3.2,w:i===0||kopf?700:400,f:kopf?NAVY:K}); x+=w; }); s+=L(30,y+2.6,398,y+2.6,.15,"#C9D1DB"); y+=8; });
    if(fuss) s+=T(30,246.5,fuss,{s:2.3,f:GR});
    return rahmen(nr,key,titel,unter,s+(o.notiz?o.notiz(key):"")); }

  /* ---- Deckblatt, Inhalt, Betriebsmittelliste ---- */
  /* Deckblatt: Rahmen und Schriftfeld wie bisher, Inhalt im Stil der neuen Legenden und Prüfprotokolle –
     Logo links, Titel rechts, rote Linie, Auftraggeber oben, grauer Abschnittsbalken mit rotem Rand, Wertepaare mit Trennlinien, Anschrift unten */
  const SIG="#E11D2F", SUNK="#EEF1F5", LINIE="#D3DAE3";
  const abschnitt=(x,y,w,t)=>R(x,y,w,8,{f:SUNK,s:"none"})+R(x,y,1.4,8,{f:SIG,s:"none"})+T(x+5,y+5.5,t,{s:3.2,w:700,f:NAVY});
  /* Deckblatt (02.12.2026, nach dem Vorbild der hagerCAD-Pläne): das Wichtigste groß – Auftraggeber und Verteiler in je einer Fläche,
     darunter wenige Eckdaten. Lesbar auch auf A4. Inhaltsverzeichnis steht auf Blatt 2. */
  /* Deckblatt (Max 02.12.2026: zurück zum bisherigen Aufbau, kein QR-Code) – Beschriftung in den Feldern jetzt mittig wie Name und Zusatzzeile */
  function deckblatt(o,alle){ let s="";
    if(D.logo) s+=vpLogoEl(D.logo,40,25,92,16,"xMinYMid meet");
    s+=T(40,48.5,"Inh. Joachim Irrgang",{s:3,f:GR})+T(390,36,"Elektrodokumentation",{s:8,w:700,a:"end",f:NAVY})+T(390,46,"Verteilerplan",{s:4.2,a:"end",f:GR});
    s+=R(25,+(15+RY-.7).toFixed(3),380,1.4,{f:SIG,s:"none"});   /* Max 02.12.2026: roter Strich genau auf der Rasterlinie zwischen Zeile A und B */
    const fl=(y,h,label,gross,klein,gs)=>{ const g=String(gross||"–"), max=gs>=14?30:38, t=g.length>max?g.slice(0,max-1)+"…":g;
      return R(40,y,350,h,{f:SUNK,s:"none",rx:4})+T(215,y+9,label,{s:3.2,w:700,a:"middle",f:GR})+T(215,y+h/2+gs*.36,t,{s:gs,w:700,a:"middle",f:NAVY})+(klein?T(215,y+h-6,klein,{s:4.2,a:"middle",f:K}):""); };
    s+=fl(66,46,"AUFTRAGGEBER",D.kunde||"Kunde",D.adr||"",String(D.kunde||"").length>26?10:12);
    const kz=[D.anl&&D.anl!=="="?D.anl:"",D.ort].filter(Boolean).join(" ");
    /* Max 02.12.2026: „HV“ und „+HV“ sagen dem Kunden nichts – groß der ausgeschriebene Name, darunter Kurzzeichen und Einspeisung */
    const lang=vpLangname(D.titel||"Verteiler"), kurz=String(D.titel||"").trim();
    s+=fl(120,46,"VERTEILER",lang,[lang!==kurz&&kurz?`Kurzzeichen ${kurz}`:"",D.einsp&&D.einsp!=="–"?`Einspeisung: ${D.einsp}`:""].filter(Boolean).join(" · "),lang.length>18?12:16);
    const kv=[["Netzform",D.netz||"–"],["Stand",D.datum||"–"],["Plan-Nr.",D.dok||"–"],["Erstellt",D.ers||"–"],["Umfang",`${NBL} Blätter`]];
    kv.forEach(([k,v],i)=>{ const x=40+i*70; s+=T(x+2,184,k,{s:3.2,f:GR})+T(x+2,193,String(v).length>20?String(v).slice(0,19)+"…":v,{s:4.6,w:700,f:NAVY})+L(x+2,197,x+64,197,.3,LINIE); });
    s+=L(40,236,390,236,.25,LINIE)+T(40,243,"Elektro Irrgang | Inh. Joachim Irrgang | Hahner Weg 2 | 51545 Waldbröl | Tel. 02291 4878 | info@elektro-irrgang.de",{s:3,f:GR});
    return rahmen(1,"deck","Deckblatt",vpLangname(D.titel||""),s+(o.notiz?o.notiz("deck"):"")); }   /* Untertitel: Verteiler statt noch einmal der Kunde (steht schon bei „Projekt“) */
  function inhalt(B,o){ let s=T(40,33,"Inhaltsverzeichnis",{s:6,w:700,f:NAVY})+T(390,33,`${B.length} Blätter`,{s:3.6,a:"end",f:GR})+R(40,37,350,.8,{f:SIG,s:"none"}), y=44;
    const zh=Math.min(8.4,(244-y-14)/Math.max(1,B.length)), fs=zh<7?2.8:3.3;
    s+=R(40,y,350,8,{f:NAVY,s:"none"})+T(44,y+5.6,"Blatt",{s:3,w:700,f:"#fff"})+T(66,y+5.6,"Benennung",{s:3,w:700,f:"#fff"})+T(170,y+5.6,"Inhalt",{s:3,w:700,f:"#fff"}); y+=14;
    B.forEach((b,i)=>{ s+=(i%2?R(40,y-zh*.7,350,zh,{f:"#F6F8FA",s:"none"}):"")+T(44,y,String(i+1),{s:fs,w:700})+T(66,y,b.titel,{s:fs,w:600})+T(170,y,b.unter||"",{s:fs-.3,f:GR}); y+=zh; });
    return rahmen(2,"inhalt","Inhaltsverzeichnis","",s+(o.notiz?o.notiz("inhalt"):"")); }
  const BML_SP=[["BMK",30],["Bezeichnung",100],["Absicherung / Typ",56],["Pole",12],["Leitung",42],["Länge",18],["Kabel",22],["Klemmen",34],["Blatt",24]];
  function bmlZeilen(M){ const Z=[];
    M.gruppen.forEach(g=>{ if(g.rcd) Z.push([g.rcd.kz,g.rcd.bez||"Fehlerstromschutzschalter",[g.rcd.in&&`${g.rcd.in} A`,g.rcd.idn&&`${g.rcd.idn} mA`,g.rcd.typ&&`Typ ${g.rcd.typ}`,g.rcd.gerat].filter(Boolean).join(" / "),g.zwei?"2":"4","","","","",POS[g.rcd.kz]||""]);
      g.kreise.forEach(k=>Z.push([k.kz,[k.t1,k.t2].filter(Boolean).join(" · "),[k.schutz,k.gerat].filter(Boolean).join(" · "),k.p3?"3":"1",k.kabRoh||"",k.m!=null?`${String(k.m).replace(".",",")} m`:"",k.intern?"":k.w,k.intern?"Steuerung":`${k.leiste}: ${[...(k.kl||[]),...(k.res||[])].join(", ")}`,POS[k.kz]||""])); });
    M.strg.forEach(S=>(S.bus||[]).forEach(d=>Z.push([d.bmk,[d.typ==="knxsv"?"KNX-Spannungsversorgung":d.typ==="knx"?(d.t||"KNX-Gerät"):"DALI-Gateway",d.adr?`KNX ${d.adr}`:"",S.name].filter(Boolean).join(" · "),[d.art,d.ma].filter(Boolean).join(" · "),"","","","","",POS[d.bmk]||""])));
    M.strg.forEach(S=>S.geraete.forEach(d=>{ const T0=VS()[d.typ]||{}; Z.push([d.bmk,[d.bez,T0.t].filter(Boolean).join(" · "),d.art||T0.bsp||"","",T0.ort==="feld"?(d.kabelTyp||T0.kabel||""):"","",T0.ort==="feld"?(d.kabel||d._wAuto||""):"",T0.ort==="feld"?S.leiste:"",POS[d.bmk]||""]); }));
    (M.aktoren||[]).forEach(a=>{ const n=M.kreise.filter(k=>k.akt&&k.akt.aid===a.id).length; Z.push([a.bmk,[a.bez||"KNX-Schaltaktor",`${n}/${a.kan} Kanäle belegt`].join(" · "),a.typ||"","","","","","",POS[a.bmk]||""]); });
    M.geraete.forEach(e=>Z.push([e.kz,e.bez,e.schutz,"","","","","",""]));
    return Z; }
  /* Hinweise (02.12.2026): Freitext je Abgang plus „geschaltet über“ – eigenes Blatt nur, wenn es etwas zu sagen gibt */
  const HW_SP=[["BMK",30],["Bezeichnung",100],["Hinweis",238]];
  function hinweisZeilen(M){ const Z=[], kt=k=>k.kontakte.map(c=>`${c.bmk}${c.bez?" "+c.bez:""}${c.pins.length?` (${c.pins.join("–")})`:""}`).join(" und ");
    M.kreise.forEach(k=>{ const t=[k.kontakte.length&&!k.ueber?`Geschaltet über ${kt(k)}`:"",k.hinweis].filter(Boolean); if(!t.length) return;
      const zeilen=[]; t.join(" · ").split(/\s+/).forEach(w=>{ const l=zeilen[zeilen.length-1]; if(l!=null&&(l+" "+w).length<=96) zeilen[zeilen.length-1]=l+" "+w; else zeilen.push(w); });
      zeilen.forEach((z,i)=>Z.push(i?["","",z]:[k.kz,[k.t1,k.t2].filter(Boolean).join(" · "),z])); });
    return Z; }
  const AKT_SP=[["Aktor",28],["Kanal",16],["Anschluss",22],["Abgang",26],["Bezeichnung",112],["Ort",58],["Klemme",36],["Leitung",32],["Blatt",22]];
  function aktZeilen(M){ const Z=[], BU="ABCDEFGHIJKLMNOPQRSTUVWX";
    (M.aktoren||[]).forEach(a=>{ for(let i=0;i<a.kan;i++){ const c=BU[i], K=M.kreise.filter(k=>k.akt&&k.akt.aid===a.id&&k.akt.kanal===c), pins=`${2*i+1}–${2*i+2}`;
      const kopf=i?"":a.bmk;
      if(!K.length){ Z.push([kopf,c,pins,"","Reserve","","","",""]); continue; }
      K.forEach(k=>Z.push([kopf,c,pins,k.kz,k.t1,k.t2||"",k.ans==="l"||k.ans==="direkt"?"direkt am Aktor":`${k.leiste}:${(k.kl||[])[0]||"–"}`,k.w||"",POS[k.kz]||""])); } });
    return Z; }

  /* ---- Plansatz (zwei Durchgänge: der erste legt die Querverweise fest, der zweite zeichnet mit ihnen) ---- */
  const VP_ZPS=24;   /* Zeilen je Listenblatt */
  function satz(M,o={}){ EIN=M.D.art==="ein"; const MAN=M.D.art==="man"; F=!!o.farbe; PC=F?{L1:"#804000",L2:"#000000",L3:"#646464",N:"#00AAE1"}:{L1:K,L2:K,L3:K,N:K};   /* Farben exakt aus dem Merten-Plan (hagerCAD, Irrgang 27.11.2026) */ D=M.D; POS={}; ZREF={}; ORDFEST={}; ORDBELEGT=new Set(); const RO=(M.v&&M.v.vplan&&M.v.vplan.ord)||{};
    Object.values(RO).forEach(n=>+n&&ORDBELEGT.add(+n)); M.strg.forEach(S=>Object.entries(S.ord||{}).forEach(([p,n])=>{ if(+n){ ORDFEST[`st:${S.id}:${p}`]=+n; ORDBELEGT.add(+n); } }));
    M.kreise.forEach(k=>(k.zus||[]).forEach(z=>{ if(+z.nr) ORDBELEGT.add(+z.nr); })); tabSetzen((M.gruppen||[]).some(g=>(g.kreise||[]).some(k=>k.m!=null))||!!(M.esp&&M.esp.m),false);
    verdrahtung(M);
    M.gruppen.forEach(g=>g._teile=[]); let cuN=1; M.gruppen.forEach(g=>{ g.cu=g.rcd?`-CU${++cuN}`:""; }); o={...o,M};
    const HB=MAN?[]:packen(M.gruppen,espQ(M)?157:84); HB.forEach(b=>b.teile.forEach(t=>t.g._teile.push(t)));
    const STB=[]; M.strg.forEach(S=>{ const mitBus=!!(S.bus&&S.bus.length); if(mitBus) STB.push({S,bus:true,P:[],teil:0}); if(mitBus&&!S.P.length) return; S._kl=!mitBus&&S.darst!=="aufgeloest"?kompaktLayout(S,M):null; if(S._kl){ STB.push({S,P:S.P,teil:0,kompakt:true}); return; } for(let i=0;i<Math.max(1,S.P.length);i+=9) STB.push({S,P:S.P.slice(i,i+9),teil:i}); });
    const Z0=bmlZeilen(M), nBml=Math.max(1,Math.ceil(Z0.length/VP_ZPS)), nVd=VD.drht.length?Math.ceil(VD.drht.length/VP_ZPS):0, ZA=aktZeilen(M), nAkt=ZA.length?Math.ceil(ZA.length/VP_ZPS):0, ZH=hinweisZeilen(M), nHw=ZH.length?Math.ceil(ZH.length/VP_ZPS):0;
    const KS=klemmenSeiten(VD.leisten), STK=stueckliste(VD.leisten); while(STK.length&&STK[STK.length-1].every(z=>z===""||z==null)) STK.pop(); const nStk=STK.length?Math.ceil(STK.length/VP_ZPS):0;
    const mitStrang=!!(M.strang&&M.strang.zeigen);
    const nH=Math.max(1,HB.length); NBL=2+(mitStrang?1:0)+nH+STB.length+nBml+nHw+nAkt+nVd+nStk+KS.length+(M.frei||[]).length;
    const zeichnen=()=>{ const B=[]; let nr=3; ORD={}; ORDN=0;
      if(mitStrang) B.push({key:"strang",titel:"Strangschema",unter:"Verteiler im Gebäude",svg:strangBlatt(nr++,"strang",M,o),art:"strang"});
      if(MAN){ const leer=typeof vpnAlle==="function"&&!vpnAlle("man0").length&&VP._schirm;
        B.push({key:"man0",titel:"Stromlaufplan",unter:"von Hand gezeichnet",svg:rahmen(nr++,"man0","Stromlaufplan","von Hand gezeichnet",(leer?T(215,120,"Stromlaufplan von Hand",{s:5,a:"middle",w:700,f:"#9AA5B1"})+T(215,130,"Leitung (W) und Schaltzeichen (Z) aus der Werkzeugleiste – Raster und Fang unten rechts",{s:2.6,a:"middle",f:"#9AA5B1"})+T(215,136,"Weitere Blätter über das + neben den Blattreitern",{s:2.6,a:"middle",f:"#9AA5B1"}):"")+(o.notiz?o.notiz("man0"):"")),art:"hs"}); }
      else if(!HB.length) B.push({key:"leer",titel:"Hauptstromlaufplan",unter:"noch keine Stromkreise",svg:rahmen(nr++,"leer","Hauptstromlaufplan","noch keine Stromkreise",T(210,130,"Im Verteiler sind noch keine Stromkreise angelegt.",{s:4,a:"middle",f:GR})),art:"hs"});
      if(HB.length>1) Object.entries(RO).forEach(([p,n])=>{ if(+n) ORDFEST[`cu:${nr+1}:${p}`]=+n; });   /* Schienen-Ziffern aus dem Import: erster Blattwechsel wie im Original */
      HB.forEach((b,i)=>{ b.teile.forEach(t=>{ if(t.fort) t.g.fortVon=`${nr-1}-B,11`; }); const key="hs"+i, n0=nr++; B.push({key,titel:"Hauptstromlaufplan",svg:hslpBlatt(n0,key,b,o,i?`${n0-1}-A,11`:"",i<HB.length-1?`${n0+1}-A,1`:""),unter:b.unter,art:"hs"}); });
      STB.forEach((x,i)=>{ const key=`st-${x.S.id}-${x.bus?"bus":x.teil}`; B.push({key,titel:"Steuerstromlaufplan",unter:x.S.name||"Schaltung",svg:x.bus?busBlatt(nr++,key,x.S,M,o):x.kompakt?steuerKompakt(nr++,key,x.S,x.S._kl,o):steuerBlatt(nr++,key,x.S,x.P,x.teil,o),art:"st",sid:x.S.id}); });
      const Z=bmlZeilen(M); for(let i=0;i<nBml;i++){ const key="bml"+i; B.push({key,titel:"Betriebsmittelliste",unter:nBml>1?`Teil ${i+1}`:"Geräte im Verteiler",svg:tabelleBlatt(nr++,key,"Betriebsmittelliste","Geräte im Verteiler",BML_SP,Z.slice(i*VP_ZPS,i*VP_ZPS+VP_ZPS),o),art:"bml"}); }
      for(let i=0;i<nHw;i++){ const key="hw"+i; B.push({key,titel:"Hinweise",unter:nHw>1?`Teil ${i+1}`:"zu den Abgängen",svg:tabelleBlatt(nr++,key,"Hinweise","zu den Abgängen",HW_SP,ZH.slice(i*VP_ZPS,i*VP_ZPS+VP_ZPS),o),art:"hw"}); }
      const ZA2=aktZeilen(M); for(let i=0;i<nAkt;i++){ const key="akt"+i, n0=nr++; if(!i) (M.aktoren||[]).forEach(a=>{ POS[a.bmk]=String(n0); });
        B.push({key,titel:"Aktorbelegung",unter:"KNX-Aktoren"+(nAkt>1?` · Teil ${i+1}`:""),svg:tabelleBlatt(n0,key,"Aktorbelegung","KNX-Aktoren · Kanäle und Abgänge",AKT_SP,ZA2.slice(i*VP_ZPS,i*VP_ZPS+VP_ZPS),o,"Belegung von Hand festgelegt – danach in der ETS übernehmen. Anschlüsse am Aktor: Kanal A 1–2, B 3–4 … (am Datenblatt prüfen). Reserve = Kanal frei."),art:"akt"}); }
      const VZ=VD.drht.map((d,i)=>[String(i+1),d.von,d.nach,d.qs,d.ader,d.hin]);
      for(let i=0;i<nVd;i++){ const key="vd"+i; B.push({key,titel:"Verdrahtungsliste",unter:"Innenverdrahtung"+(nVd>1?` · Teil ${i+1}`:""),svg:tabelleBlatt(nr++,key,"Verdrahtungsliste","Innenverdrahtung",[["Nr.",14],["von",70],["nach",70],["mm²",16],["Ader",22],["Hinweis",176]],VZ.slice(i*VP_ZPS,i*VP_ZPS+VP_ZPS),o,"Aderfarben: BN braun (L), BU blau (N), GNYE grün-gelb (PE), GY grau (Signal), RD rot, OG orange, BK schwarz · H07V-K mit Aderendhülse"),art:"vd"}); }
      for(let i=0;i<nStk;i++){ const key="stk"+i; B.push({key,titel:"Klemmen-Stückliste",unter:"WAGO TOPJOB S (Beispiel)",svg:tabelleBlatt(nr++,key,"Klemmen-Stückliste","WAGO TOPJOB S · Beispielartikel",[["Artikel",40],["Bezeichnung",150],["Anzahl",30]],STK.slice(i*VP_ZPS,i*VP_ZPS+VP_ZPS),o,"Artikelnummern sind Beispiele (WAGO TOPJOB S) und vor der Bestellung zu prüfen. Querbrücker im Brückenschacht."),art:"stk"}); }
      KS.forEach((seite,i)=>{ const key="kl"+i; let s="", x=32; const k=klemmenMass(seite), yE=Math.min(248,Math.max(...seite.map(st=>leisteEnde(st,k))));
        seite.forEach(st=>{ st.cols.forEach(c=>{ c.ref=POS[c.innen]||POS[String(c.innen).split(":")[0]]||""; }); s+=zeichneLeiste(x,st,k,yE); x+=(12+st.cols.length*6+18)*k; });
        s+=T(32,24,"oben: Querverweis, Ziel innen, Funktion · Mitte: Klemme, Balken = Querbrücker · unten: Querschnitt, Aderfarbe, Kabel, Ziel außen · „?“ = Reserveader",{s:2.6,f:GR});
        const unter=[...new Set(seite.map(t=>t.name))].join(", "); B.push({key,titel:"Klemmenplan",unter,svg:rahmen(nr++,key,"Klemmenplan",unter,s+(o.notiz?o.notiz(key):"")),art:"kl"}); });
      (M.frei||[]).forEach(f=>{ const key="fr-"+f.id; B.push({key,titel:f.titel||"Freies Blatt",unter:f.unter||"",svg:rahmen(nr++,key,f.titel||"Freies Blatt",f.unter||"",(typeof vpBlattHilfe==="function"?vpBlattHilfe(f.art):"")+(o.notiz?o.notiz(key):"")),art:"frei",fid:f.id}); });
      return B; };
    zeichnen(); const B=zeichnen();
    const vorne=[{key:"deck",titel:"Deckblatt",unter:D.kunde||"",art:"deck"},{key:"inhalt",titel:"Inhaltsverzeichnis",unter:"",art:"inhalt"}];
    const alle=[...vorne,...B]; NBL=alle.length;
    alle[0].svg=deckblatt(o,alle); alle[1].svg=inhalt(alle,o);
    return alle; }
  /* Rahmen und Schriftfeld für andere Werkzeuge (Hydraulischer Abgleich, Max 15.12.2026) – D und Blattzahl nur für diesen Aufruf */
  const rahmenFremd=(nr,n,key,titel,unter,inhalt,dd)=>{ const aD=D, aN=NBL; D=dd||{}; NBL=n; try{ return rahmen(nr,key,titel,unter,inhalt); } finally{ D=aD; NBL=aN; } };
  return {satz,rahmen:rahmenFremd,verbraucher,dU:(k)=>{ if(k.m==null||!k.A||!k.In) return ""; const v=k.p3?Math.sqrt(3)*k.m*k.In/(56*k.A*400)*100:2*k.m*k.In/(56*k.A*230)*100; return v.toFixed(2).replace(".",","); }};
})();

/* ---- Modell aus dem Verteiler ---- */
/* Betriebsmittel-Katalog: nach Gruppen, im Eigenschaftsbereich einklappbar, im Rechtsklickmenü als Untermenü */
/* Einträge: [Schlüssel, Name, Zeichen (falls ein vorhandenes Zeichen genutzt wird), weitere Suchwörter]. Namen orientieren sich an der Verbraucherliste in hagercad */
const VP_SYM_KAT=[
  {id:"licht",t:"Beleuchtung",s:[["lampe","Leuchte","","Beleuchtung Licht Lampe Spot"],["lband","Langfeldleuchte","","Leuchtstofflampe Lichtband"],["nl","Notbeleuchtung","","Sicherheitsleuchte Notleuchte"],["bm","Bewegungsmelder","","Präsenzmelder"]]},
  {id:"dose",t:"Steckdosen",s:[["sd","Steckdose","","Steckdosen"],["sd2","Doppelsteckdose","","Steckdosen 2P"],["sd3","Drehstrom-/CEE-Dose","","CEE Steckdose Kraftstrom"]]},
  {id:"kueche",t:"Küche",s:[["herd","Herd / Kochfeld","","Kochfeld Induktion"],["bo","Backofen","","Dampfgarer"],["mw","Mikrowelle"],["da","Dunstabzug","","Abzugshaube"],["ks","Kühlschrank","","Kühlen"],["gefr","Gefrierschrank","ks","Gefriertruhe Kühlen"],["gs","Geschirrspüler","","Spülmaschine"]]},
  {id:"wasch",t:"Waschen und Bad",s:[["wm","Waschmaschine"],["tr","Trockner","","Wäschetrockner"],["htt","Handtuchtrockner","hz","Handtuchheizkörper Bad"],["ht","Händetrockner"],["sa","Sauna"]]},
  {id:"waerme",t:"Wärme und Wasser",s:[["dl","Durchlauferhitzer","","DLH"],["ww","Warmwasserspeicher","","Boiler"],["hz","Elektroheizung","","Heizkörper Infrarot"],["konv","Elektro-Konvektor","hz","Konvektor Heizlüfter"],["fbh","Fußbodenheizung"],["hzg","Heizungsanlage","","Kessel Gaskessel Therme Brenner"],["wp","Wärmepumpe"],["ewp","Erdwärmepumpe","wp","Sole"],["st","Solarthermie","","Solartherme"],["kli","Klimaanlage","","Klimagerät"],["we","Wasserenthärter","","Enthärtung"],["sb","Schwimmbad","","Pool Poolpumpe"]]},
  {id:"energie",t:"Energie und Verteilung",s:[["wr","PV-Wechselrichter","","Photovoltaik PV-Einspeisung"],["bat","Batteriespeicher","","Energiespeicher Akku"],["em","Energiemanager","","Energiemanagement"],["wb","Wallbox","","Ladestation Elektroladestation E-Auto"],["uv","Unterverteilung","","Abgang für UV"]]},
  {id:"antrieb",t:"Antriebe",s:[["rl","Motor","","Antrieb"],["roll","Rollladen / Jalousie","rl","Markise Raffstore"],["pu","Pumpe"],["lu","Lüfter / Ventilator","","Ventilator Abluft"],["lua","Lüftungsanlage","lu","KWL Wohnraumlüftung"],["tor","Torantrieb","","Garagentor Sektionaltor elektrisches Tor"],["az","Aufzug","","Lift"],["rwa","Rauchabzug","","RWA"]]},
  {id:"komm",t:"Kommunikation und Sicherheit",s:[["knx","Bus / Steuerung","","KNX Netzteil"],["it","Netzwerk / IT","","Router Switch Server"],["pc","Computer","","PC Arbeitsplatz"],["rj","RJ45-Dose","","Netzwerkdose Datendose"],["sat","Antennendose / SAT","","Antennensteckdose Antenne"],["tv","Fernseher","","TV"],["vst","TV-Verstärker","","Verstärker Multischalter"],["kl","Klingel","","Gong"],["spr","Sprechanlage","kl","Türsprechanlage Türstation"],["toe","Türöffner"],["cam","Videoüberwachung","","Kamera"],["rm","Rauchmelder","","Brandmelder"],["ema","Alarmanlage","","Einbruchmeldeanlage EMA"]]}];
const VP_SYM=[["","automatisch"],...VP_SYM_KAT.flatMap(g=>g.s),["kein","ohne"]];
/* Einträge, die ein vorhandenes Zeichen nutzen (z. B. Gefrierschrank → Kühlen) */
const VP_SYM_ZEICHEN=Object.fromEntries(VP_SYM.filter(x=>x[2]).map(x=>[x[0],x[2]]));
const VP_KAB=["NYM-J 3×1,5","NYM-J 3×2,5","NYM-J 5×1,5","NYM-J 5×2,5","NYM-J 5×4","NYM-J 5×6","NYM-J 5×10","NYY-J 3×2,5","NYY-J 5×2,5"];
function vpSymAuto(bez,p3){ const b=String(bez||"").toLowerCase().replace(/pumpen(haus|raum|schacht|keller)/g,"");   /* „Licht Pumpenhaus“ ist keine Pumpe */
  if(/wallbox|lades|ladepunkt|e-auto/.test(b)) return "wb"; if(/wärmepumpe|\bwp\b/.test(b)) return "wp"; if(/\bpv\b|photovolt|wechselrichter/.test(b)) return "wr";
  if(/energiemanag/.test(b)) return "em"; if(/batterie|akku|stromspeicher|hausspeicher|energiespeicher/.test(b)) return "bat"; if(/unterverteil|\buv\b|unterv\./.test(b)) return "uv";
  if(/backofen|\bofen\b|dampfgar/.test(b)) return "bo"; if(/mikrowelle/.test(b)) return "mw"; if(/dunst|abzugshaube/.test(b)) return "da";
  if(/händetrock/.test(b)) return "ht"; if(/handtuch/.test(b)) return "htt"; if(/herd|koch/.test(b)) return "herd"; if(/trockner/.test(b)) return "tr"; if(/wasch/.test(b)) return "wm"; if(/spül|geschirr/.test(b)) return "gs";
  if(/gefrier/.test(b)) return "gefr"; if(/kühl/.test(b)) return "ks"; if(/sauna/.test(b)) return "sa"; if(/klima/.test(b)) return "kli"; if(/durchlauf|\bdlh\b/.test(b)) return "dl"; if(/boiler|warmwasser|speicher/.test(b)) return "ww";
  if(/pumpe/.test(b)) return "pu"; if(/solarth/.test(b)) return "st"; if(/enthärt/.test(b)) return "we"; if(/schwimmbad|\bpool/.test(b)) return "sb"; if(/konvektor/.test(b)) return "konv"; if(/erdwärme/.test(b)) return "ewp"; if(/fußboden|fussboden|\bfbh\b/.test(b)) return "fbh"; if(/therme|heizungsanlage|brenner|kessel/.test(b)) return "hzg"; if(/heizung|heizkörper|infrarot|heizlüfter/.test(b)) return "hz";
  if(/lüftungsanlage|\bkwl\b|wohnraumlüft/.test(b)) return "lua"; if(/lüft|ventilator|abluft/.test(b)) return "lu"; if(/aufzug|\blift\b/.test(b)) return "az"; if(/rauchabzug|\brwa\b/.test(b)) return "rwa"; if(/garagentor|sektionaltor|rolltor|torantrieb|\btor\b/.test(b)) return "tor"; if(/roll|jalou|markise|raffstore/.test(b)) return "roll"; if(/motor/.test(b)) return "rl";
  if(/sprechanlage|türstation|türkommunikation/.test(b)) return "spr"; if(/klingel|gong/.test(b)) return "kl"; if(/türöffner/.test(b)) return "toe"; if(/video|kamera/.test(b)) return "cam"; if(/verstärker|multischalter/.test(b)) return "vst"; if(/\bsat\b|antenne/.test(b)) return "sat"; if(/fernseh|\btv\b/.test(b)) return "tv"; if(/rj45|datendose|netzwerkdose/.test(b)) return "rj"; if(/computer|\bpc\b/.test(b)) return "pc"; if(/rauchmelder|brandmeld/.test(b)) return "rm"; if(/alarm|\bema\b|einbruch/.test(b)) return "ema";
  if(/knx|bus|steuer|netzteil|spannungsvers|gateway|\bdali\b/.test(b)) return "knx"; if(/netzwerk|router|switch|\bit\b|server|telefon/.test(b)) return "it";
  if(/bewegungsmeld|präsenz/.test(b)) return "bm"; if(/notleucht|sicherheitsbeleucht|notbeleucht/.test(b)) return "nl"; if(/langfeld|leuchtstoff|lichtband/.test(b)) return "lband";
  if(/licht|leucht|lampe|beleucht|spot/.test(b)) return "lampe"; if(/cee|drehstrom|kraftstrom|starkstrom/.test(b)||(p3&&/steckd|dose/.test(b))) return "sd3"; if(/steckd|sd\b|dose/.test(b)) return "sd"; return p3?"":"sd"; }
/* Schmelzsicherung im Schutztext: NH → Sicherungslasttrennschalter, D0/Neozed/Diazed/gG → Sicherung (Rechteck) */
function vpSicherung(t){ t=String(t||""); const nh=t.match(/\bNH\s*-?\s*(000|00|0|1|2|3|4)?\b/i), d0=t.match(/\b(D0[1-3]|D0|DII|DIII|Neozed|Diazed)\b/i), kl=(t.match(/\bgL\/gG\b/i)||t.match(/\b(gG|gL|aM|gR|aR)\b/i)||[])[0];
  if(!nh&&!d0&&!kl&&!/schmelz/i.test(t)) return null; const I=(t.match(/(\d+(?:[.,]\d+)?)\s*A\b/)||[])[1];
  return {art:nh?"nh":"si",In:I?+I.replace(",","."):0,kl:kl||"",gr:nh?("NH"+(nh[1]||"")).trim():d0?d0[1].toUpperCase().replace("NEOZED","Neozed").replace("DIAZED","Diazed"):""}; }
function vpKabel(t){ const m=String(t||"").match(/^(.*?)\s*(\d+)\s*[×xX*]\s*(\d+(?:[.,]\d+)?)/); if(!m) return null; return {typ:m[1].trim()||"",n:+m[2],qs:m[3].replace(".",","),A:+m[3].replace(",",".")}; }
/* Aderfarben nach IEC 60757 – Name, Zeichenfarbe (Max 02.12.2026: Adern lassen sich einfärben, z. B. DALI außen schwarz/grau, innen rot/orange) */
const VP_ADER=[["BN","Braun","#8B4A1C"],["BK","Schwarz","#111111"],["GY","Grau","#8E8E8E"],["BU","Blau","#1F62C4"],["GNYE","Grün-gelb","#00A500"],["RD","Rot","#E02A2A"],["OG","Orange","#F08A00"],["YE","Gelb","#E0C000"],["GN","Grün","#00A500"],["VT","Violett","#7B3FB5"],["WH","Weiß","#B9C1CA"],["PK","Rosa","#E57BA7"]];
const vpAderName=c=>(VP_ADER.find(x=>x[0]===c)||[])[1]||c||"";
const vpAderHex=c=>(VP_ADER.find(x=>x[0]===c)||[])[2]||"#111";
/* Zusatzadern je Abgang: Vorlagen */
const VP_ZUS_VORL={dali:[{f:"DA+",a:"BK",i:"RD"},{f:"DA−",a:"GY",i:"OG"}],steuer:[{f:"S1",a:"BK",i:"OG"}],bus:[{f:"+",a:"RD",i:"RD"},{f:"−",a:"BK",i:"BK"}]};
const vpKz=kz=>{ kz=String(kz||"").replace(/\s+/g,"").trim(); return !kz?"":/^[-=+]/.test(kz)?kz:/^[A-Z]/i.test(kz)?"-"+kz:"-F"+kz; };
/* Kabel-BMK wie im Irrgang-Plan: -F3.1 → -W031, -F7 → -W007, -F21-23 → -W021 */
const vpWAuto=(kz,nr)=>{ const m=String(kz).match(/(\d+(?:\.\d+)?)/); const d=m?m[1].replace(".",""):""; return "-W"+(d||String(nr)).padStart(3,"0"); };
/* Gerät aus der Produktdatenbank: Kurzzeichen wie in hagerCAD (MBS, ADS, CDS …) und Schaltvermögen */
let VP_PD=null, VP_PD_SIG="";
function vpProdukt(e){ const leer={code:"",icn:"",fityp:""}; if(!e) return leer;
  const mod=String((e.katalog&&e.katalog.model)||"").trim(), gk=(e.katalog&&e.katalog.assetId)||e.gk||"", key=x=>String(x||"").toLowerCase().replace(/[^a-z0-9]/g,"");
  let p=null; try{ if(typeof pdAlle==="function"){ const sig=typeof pdVersion==="function"?String(pdVersion()):"1";
      if(!VP_PD||VP_PD_SIG!==sig){ VP_PD={gk:new Map(),nr:new Map(),id:new Map()}; VP_PD_SIG=sig; pdAlle({mitAus:true}).forEach(x=>{ if(x.gk&&!VP_PD.gk.has(x.gk)) VP_PD.gk.set(x.gk,x); if(x.nr) VP_PD.nr.set(key(x.nr),x); VP_PD.id.set(x.id,x); }); }
      p=(gk&&VP_PD.gk.get(gk))||(mod&&VP_PD.nr.get(key(mod)))||(e.mat&&(VP_PD.id.get(e.mat)||VP_PD.id.get("mat:"+e.mat)))||null; } }catch(x){}
  const eig=(p&&p.eig)||{}, nr=(p&&p.nr)||mod;
  const code=(p&&p.serie&&p.serie.length<=8?p.serie:"")||(String(nr).match(/^([A-Z]{3})\d{3}/)||[])[1]||String(e.code||(e.vp&&e.vp.code)||"");   /* 02.12.2026: Typ aus dem HagerCAD-Import (ADS, HAB) */
  return {code,icn:eig.icn?String(eig.icn).replace(".",","):"",fityp:eig.fityp||""}; }
function vpModell(gid,vId){ const L=vtL(gid,vId), g=vtGeb(gid), v=g&&g.verteiler.find(x=>x.id===vId); if(!L||!g||!v) return null;
  const E=L.eintraege||[], P=v.vplan||{}, o=ecOrt(g.ortId)||{}, G=[], geraete=[]; let cur=null, nAbg=0, phI=0;
  /* Abgang-BMK automatisch: Nummern überspringen, die schon von Hand/aus dem Import vergeben sind */
  const abgBelegt=new Set(g.stromkreise.filter(s=>s.vId===vId&&s.vp&&s.vp.abg).map(s=>String(s.vp.abg))), abgNeu=()=>{ let a; do a="-A"+(++nAbg); while(abgBelegt.has(a)); return a; };
  const neueGruppe=rcd=>{ cur={id:rcd?rcd.id:"ohne"+G.length,rcd,kreise:[],zwei:false}; G.push(cur); return cur; };
  E.forEach(e=>{
    if(e.art==="gr"){ cur=null; return; }
    if(e.art==="rcd"){ const w=typeof vtRcdLesen==="function"?vtRcdLesen(e.schutz):{}, pd=vpProdukt(e); const r={id:e.id,kz:vpKz(e.kz)||"-F?",bez:e.bez,in:w.in,idn:w.idn,typ:w.typ||pd.fityp,code:pd.code,gerat:e.katalog?[e.katalog.manufacturer,e.katalog.model].filter(Boolean).join(" "):""}; const gr=neueGruppe(r); gr.zwei=(+(e._rcd&&e._rcd.pole)||0)===2||(+e.te||0)===2; return; }
    if(e.art==="sk"){ const s=g.stromkreise.find(x=>x.id===e.id)||{}, vp=s.vp||{}, rcbo=typeof legIstRcbo==="function"&&legIstRcbo(e);
      if(rcbo&&cur&&cur.rcd) cur=null; if(!cur) neueGruppe(null);
      const sich=rcbo?null:vpSicherung(e.schutz), pole=+e.pole||1, p3=pole>=3, ls=sich?null:typeof ecLs==="function"?ecLs(e.schutz):null, kab=vpKabel(s.leitung), kz=vpKz(e.kz)||`-F${G.length}.${cur.kreise.length+1}`;
      const raeume=typeof ecSkRaeume==="function"&&g.stellen?ecSkRaeume(g,s):[]; if(!raeume.length&&typeof ipRaeumeFuer==="function") raeume.push(...ipRaeumeFuer(e.id));
      const phAuto=cur.zwei?"L1":["L1","L2","L3"][phI%3]; if(!p3&&!cur.zwei) phI++;
      /* Leiter wie in hagercad: Phasen aus der Polzahl, N und PE an- oder abwählbar (ohne Angabe: 3-polig mit 4-adriger Leitung = ohne N) */
      const ohneN=vp.n==="0"||(vp.n==null&&p3&&!!kab&&kab.n===4), ohnePE=vp.pe==="0";
      const funk=[...(p3?["L1","L2","L3"]:["L"]),...(ohneN?[]:["N"]),...(ohnePE?[]:["PE"])], adern=kab?kab.n:(+vp.adern||funk.length);
      const zus=(Array.isArray(vp.zus)?vp.zus:[]).filter(z=>z&&z.f), pd=vpProdukt(e), TE=typeof legTeile==="function"?legTeile(e,vp.sym||vpSymAuto(e.bez,p3)):{was:e.bez||"",wo:"",sicher:true};
      const k={id:e.id,kz,bez:e.bez||"",schutz:e.schutz||"",c:ls?ls.c:"",In:ls?ls.In:sich?sich.In:0,sich,p3,pole,rcbo,zus,zusHk:vp.zusHk==="1",code:pd.code,icn:pd.icn||(String(e.schutz).match(/(\d+(?:[.,]\d+)?)\s*kA/i)||[])[1]||"",fityp:pd.fityp||(String(e.schutz).match(/Typ\s*([A-Z][\w-]*)/i)||[])[1]||"",idn:rcbo?(String(e.schutz).match(/(\d+)\s*mA/i)||[])[1]:"",
        ph:p3?"":(vp.ph||phAuto),phAuto,kabRoh:s.leitung||"",typ:kab?kab.typ:"",qsTxt:kab?`${kab.n}×${kab.qs}`:"",A:kab?kab.A:0,m:s.laenge!=null?+s.laenge:null,
        wAuto:vpWAuto(kz,nAbg+1),w:vp.w||vpWAuto(kz,nAbg+1),abg:vp.abg||abgNeu(),sym:vp.sym||vpSymAuto(e.bez,p3),symAuto:vpSymAuto(e.bez,p3),
        /* Zeile 1 = Was, Zeile 2 = Wo (eigene Angabe vp.t2 geht vor, sonst der Ort aus der Bezeichnung, sonst die Räume aus dem Gebäude) */
        t1:TE.was||e.bez||"Stromkreis",t2:vp.t2!=null&&vp.t2!==""?vp.t2:(TE.was&&TE.wo?TE.wo:TE.was?raeume.join(", "):""),t2Auto:TE.was&&TE.wo?TE.wo:raeume.join(", "),was:TE.was,wo:TE.wo,teilSicher:TE.sicher,vp,funk,ans:vp.ans||"",gerat:e.katalog?[e.katalog.manufacturer,e.katalog.model].filter(Boolean).join(" "):"",reserve:vp.ans==="direkt"?0:Math.max(0,adern-funk.length-zus.length),rcdKz:cur.rcd?cur.rcd.kz:"",gruppe:cur.id};
      k.du=VPG.dU(k); cur.kreise.push(k); return; }
    if(e.art==="ge"||e.art==="kl") geraete.push({kz:vpKz(e.kz),bez:e.bez||"",schutz:e.schutz||"",code:vpProdukt(e).code}); });
  /* Leisten: je Gruppe -X1, -X2 … (eigene Angabe am Stromkreis geht vor) */
  let gi=0; G.forEach(gr=>{ if(!gr.kreise.length) return; gi++; gr.leisteAuto=`-X${gi}`; gr.titel=gr.rcd?"":"ohne RCD"; gr.kreise.forEach(k=>{ k.leisteAuto=gr.leisteAuto; k.leiste=k.vp.leiste||gr.leisteAuto; }); });
  const STRG=(v.strg||[]).map(S=>({...S,leiste:S.leiste||"-X?",geraete:(S.geraete||[]).map(d=>({...d})),pfade:(S.pfade||[]).map(p=>({...p,el:[...(p.el||[])]}))}));
  /* Kontakte im Abgang (02.12.2026): von Hand oder aus dem HagerCAD-Import, z. B. Zeitschaltuhr -P1 und Schütz -K0 in Reihe */
  G.forEach(gr=>gr.kreise.forEach(k=>{ k.kontakte=(k.vp.kontakte||[]).filter(c=>c&&c.bmk).map(c=>({bmk:vpKz(c.bmk),bez:c.bez||"",ref:c.ref||"",pins:String(c.pins||"").split(/[\s,–\-\/]+/).filter(Boolean)})); k.hinweis=String(k.vp.hinweis||"").trim(); }));
  G.forEach(gr=>gr.kreise.forEach(k=>{ const u=k.vp.ueber; if(!u) return; const S=STRG.find(x=>x.id===u.s), d=S&&S.geraete.find(x=>x.id===u.g); if(!d) return;
    const T=(typeof VS_TYP!=="undefined"&&VS_TYP[d.typ])||{}; let KK=(T.k||[]).filter(c=>c[2]); if(!KK.length) KK=(T.k||[]).filter(c=>c[1]==="S");
    k.ueber={bmk:d.bmk,k:KK.slice(0,k.p3?3:1).map(c=>[...c[0].split("-").map(p=>vsPin(d,p)),c[0]]),sid:S.id,gid:d.id}; }));
  /* KNX-Aktoren: Abgang hängt an einem Kanal → Kontakt zwischen LS und Klemme (wie „über Schütz“) */
  const AKT=(v.aktoren||[]).map(a=>({...a,kan:Math.max(1,Math.min(24,+a.kan||8))})), BU="ABCDEFGHIJKLMNOPQRSTUVWX";
  G.forEach(gr=>gr.kreise.forEach(k=>{ const q=k.vp.ak; if(!q) return; const a=AKT.find(x=>x.id===q.a), i=BU.indexOf(q.k); if(!a||i<0||i>=a.kan){ k.aktFehlt=true; return; }
    k.akt={aid:a.id,bmk:a.bmk,kanal:q.k,typ:a.typ||"",pins:[String(2*i+1),String(2*i+2)]};
    if(!k.ueber) k.ueber={bmk:a.bmk,k:[[k.akt.pins[0],k.akt.pins[1],"K"+q.k]],akt:true,kanal:q.k,kan:a.kan,aid:a.id}; }));
  const ESP=typeof vpEspFinde==="function"?vpEspFinde(g,vId):null;
  const netz=String((ESP&&ESP.netz)||L.netz||"").match(/TN-C-S|TN-S|TN-C|TT|IT/i);
  const logo=vpLogoScharf((document.querySelector(".logo.l-hell")||{}).src||"");
  const D={kunde:L.kunde||o.titel||"",adr:L.anschrift||"",titel:v.name||"Verteiler",dok:P.nr||"",datum:ecDatum(L.stand||ecHeute()),ers:vpNameKurz(L.ersteller||""),best:vpNameKurz(P.best||""),angebot:P.angebot||"",qr:v.qr||"",
    netz:netz?netz[0].toUpperCase():"TN-S",einsp:P.einsp||(ESP?vpEspText(ESP):""),ik3:ESP&&ESP.ik3||"",ik1:ESP&&ESP.ik1||"",art:P.art||"",index:P.index||"0",anl:P.anl||"=",ort:P.ort||`+${v.name||"UV"}`,logo,firma:"Elektro Irrgang · Inh. Joachim Irrgang · Hahner Weg 2 · 51545 Waldbröl"};
  return {L,g,v,D,gruppen:G.filter(x=>x.kreise.length),kreise:G.flatMap(x=>x.kreise),geraete,strg:STRG,aktoren:AKT,frei:(v.blaetter||[]).map(f=>({...f})),esp:ESP,strang:typeof vpStrang==="function"?vpStrang(g,vId):null}; }

/* Logo im Plan (Max 02.12.2026: „wieso ist das Logo so unscharf?“): Als <image> rastert der Browser das Logo einmal in kleiner Größe –
   beim Hineinzoomen und im Druck wird es matschig, dazu verschmiert der weiche Schatten. Darum wird die Logo-Zeichnung direkt als Vektor
   in den Plan gesetzt (eingebettetes <svg>), ohne Schatten. Klappt das Lesen nicht, bleibt das Bild als Ersatz. */
let VP_LOGO_S=null;
function vpLogoScharf(src){ return src; }
function vpLogoEl(src,x,y,w,h,par){ let L=VP_LOGO_S&&VP_LOGO_S[0]===src?VP_LOGO_S[1]:null;
  if(!L){ try{ const m=String(src).match(/^data:image\/svg\+xml;base64,(.*)$/); if(m){ const t=decodeURIComponent(escape(atob(m[1]))), vb=(t.match(/viewBox="([^"]+)"/)||[])[1], inner=(t.match(/<svg[^>]*>([\s\S]*)<\/svg>/)||[])[1];
        if(vb&&inner) L={vb,inner:inner.replace(/\sfilter="url\(#sch\)"/g,"").replace(/<title>[\s\S]*?<\/title>|<desc>[\s\S]*?<\/desc>/g,"")}; } }catch(e){}
    VP_LOGO_S=[src,L||false]; }
  return L?`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${L.vb}" preserveAspectRatio="${par}" overflow="visible">${L.inner}</svg>`:`<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${par}"/>`; }
/* ---- Liste im Bereich Verteilerpläne ---- */
function vpListe(f={}){ const A=pwVtAlle().filter(e=>(!f.kunde||e.kundeId===f.kunde)&&(!f.q||suPasst(f.q,e.such||"")));
  if(!A.length) return f.q||f.kunde?`<p class="meta pw-leer">Keine Verteiler für diese Auswahl.</p>`:`<div class="empty pw-empty">${icon("pwVt")}<h2>Noch keine Verteiler</h2><p>Verteiler entstehen beim Kunden unter „Verteiler“. Sobald einer angelegt ist, steht hier sein Plansatz.</p></div>`;
  const G=new Map(); A.forEach(e=>{ const k=e.titel||""; if(!G.has(k)) G.set(k,[]); G.get(k).push(e); });
  const karte=e=>{ const {g,v}=e.vt, R=g.rcds.filter(r=>r.vId===v.id).length;
    return `<button type="button" class="pn-k vp-k" data-act="vpAuf" data-g="${esc(g.id)}" data-id="${esc(v.id)}"><span class="pn-vs vp-vs">${vpMini(e)}</span><span class="pn-kt"><b>${esc(v.name||"Verteiler")}</b><small>${esc([`${e.n} Stromkreis${e.n===1?"":"e"}`,R&&`${R} RCD`,v.stand&&"Stand "+ecDatum(v.stand)].filter(Boolean).join(" · "))}</small>${v.fertig?pill("ok","abgeschlossen"):""}</span></button>`; };
  return `<div class="pn-liste">${[...G.entries()].sort((a,b)=>a[0].localeCompare(b[0],"de")).map(([t,L])=>`<div class="sec-lbl">${esc(t)}</div><div class="pn-grid">${L.sort((a,b)=>(b.updated||0)-(a.updated||0)).map(karte).join("")}</div>`).join("")}</div>`; }
/* kleine Vorschau: Sammelschiene mit den Abgängen als Striche */
function vpMini(e){ const n=Math.min(24,e.n||0), w=200, x0=18, d=n?(w-2*x0)/Math.max(1,n):0;
  let s=`<rect x="6" y="6" width="188" height="128" fill="#fff" stroke="#9AA5B1" stroke-width="1"/><line x1="${x0}" y1="34" x2="${w-x0}" y2="34" stroke="#111" stroke-width="2"/>`;
  for(let i=0;i<n;i++){ const x=x0+d*(i+.5); s+=`<line x1="${x}" y1="34" x2="${x}" y2="96" stroke="#111" stroke-width="1"/><line x1="${x-3}" y1="58" x2="${x+3}" y2="64" stroke="#111" stroke-width="1"/><circle cx="${x}" cy="98" r="2" fill="#fff" stroke="#111"/>`; }
  return `<svg viewBox="0 0 200 140" aria-hidden="true">${s}<rect x="6" y="112" width="188" height="22" fill="#F6F8FA"/><text x="100" y="127" text-anchor="middle" font-size="11" fill="#5D6B7B">Hauptstromlaufplan</text></svg>`; }

/* ---- Arbeitsfläche ---- */
/* Verteilerkürzel ausschreiben: HV → Hauptverteiler, UV DG → Unterverteiler DG, ZS → Zählerschrank … */
function vpLangname(n){ n=String(n||"").trim(); const M=[[/^HV\b/i,"Hauptverteiler"],[/^UV\b/i,"Unterverteiler"],[/^NSHV\b/i,"Niederspannungshauptverteilung"],[/^ZS\b/i,"Zählerschrank"],[/^SV\b/i,"Stromkreisverteiler"],[/^AV\b/i,"Anschlussverteiler"]];
  for(const [re,t] of M) if(re.test(n)) return (t+n.replace(re,"")).replace(/\s+/g," ").trim(); return n; }
/* Max 02.12.2026: im Plan nur „M. Pevec“ statt vollem Namen – für alle */
function vpNameKurz(n){ n=String(n||"").trim(); if(!n) return ""; if(n.includes("@")) n=n.split("@")[0].replace(/[._]+/g," "); const W=n.split(/\s+/).filter(Boolean);
  if(W.length<2) return n; if(/^[A-ZÄÖÜ]\.$/.test(W[0])) return n; return W[0].charAt(0).toUpperCase()+". "+W[W.length-1].replace(/^./,c=>c.toUpperCase()); }
const VP={tab:"Start",sel:null,selP:null,selS:null,farbe:false,werk:"hand",z:1,S:null,M:null,cam:null,panel:typeof matchMedia==="function"?matchMedia("(min-width:1100px)").matches:true};
IC.vpPanel="M3 4h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v12h10V6H4zm12 0v12h4V6h-4z";
const vpNotizId=key=>`vp:${nav.id}:${key}`;
function vpNotizSvg(key){ return vpnSvg(key); }
/* Geräte (Max 29.11.2026): Bearbeiten nur am PC. iPad: ansehen und anmerken (Stift, Textmarker, Text, Linie, Pfeil, Rechteck, Wolke, Radierer).
   Handy: ansehen, höchstens Bemerkungen als Text. iPad mit Tastatur bleibt iPad. Zum Testen: localStorage irrgang_vp_geraet = pc | tablet | handy */
VP.geraet=(()=>{ try{ const o=localStorage.getItem("irrgang_vp_geraet"); if(o==="pc"||o==="tablet"||o==="handy") return o; }catch(e){}
  const ua=(typeof navigator!=="undefined"&&navigator.userAgent)||"", mtp=(typeof navigator!=="undefined"&&navigator.maxTouchPoints)||0;
  if(/iPhone|iPod/.test(ua)||(/Android/.test(ua)&&/Mobile/.test(ua))) return "handy";
  if(/iPad/.test(ua)||(/Macintosh/.test(ua)&&mtp>1)||/Android/.test(ua)) return "tablet";
  const mm=q=>typeof matchMedia==="function"&&matchMedia(q).matches;
  if(mm("(any-pointer:fine)")||!mtp) return "pc";
  return Math.min(screen.width,screen.height)<600?"handy":"tablet"; })();
if(VP.geraet!=="pc") VP.panel=false; /* auf iPad und Handy erst die Zeichnung, Eigenschaften über den runden Knopf */
const vpDarfRecht=()=>{ const g0=DB.gebaeude.get(nav.g); return ME.admin||!g0||typeof canEdit!=="function"||canEdit(g0); };
const vpDarf=()=>VP.geraet==="pc"&&vpDarfRecht();
/* Abgang einstellen (Beschriftung, Absicherung, Leitung, Phase, Hinweis) geht auch am iPad – Max 03.12.2026 */
const vpDarfAbg=()=>vpDarf()||(VP.geraet==="tablet"&&vpDarfRecht());
const VPN_ANM=["text","skizze","marker","linie","pfeil","rechteck","wolke"];
/* darf dieses Objekt (Typ) auf dem Gerät angelegt, verschoben oder gelöscht werden? */
const vpDarfTyp=t=>vpDarf()||(vpDarfRecht()&&(VP.geraet==="tablet"?VPN_ANM.includes(t):VP.geraet==="handy"&&t==="text"));
const VPN_WTYP={stift:"skizze",marker:"marker",text:"text",linie:"linie",pfeil:"pfeil",rechteck:"rechteck",wolke:"wolke",radierer:"skizze"};
const vpDarfWerk=w=>w==="hand"||vpDarf()||(VPN_WTYP[w]?vpDarfTyp(VPN_WTYP[w]):false);
/* ---- Arbeitsfläche wie ein Windows-Programm (Max 29.11.2026): Titelleiste, Menüleiste, Werkzeugleiste, Zeichenfläche,
   Eigenschaften als Fenster rechts, Blattreiter unten, Statusleiste mit Rasterfeld unter der Maus ---- */
IC.vpFarbe=IC.vpFarbe||"M12 3a9 9 0 0 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16a5 5 0 0 0 5-5c0-4.42-4.03-8-9-8zm-5.5 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z";
IC.vpSw=IC.vpSw||"M12 2a10 10 0 1 0 0 20V2z";
IC.vpHilfe=IC.vpHilfe||"M11 18h2v-2h-2v2zm1-16a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm0-14a4 4 0 0 0-4 4h2a2 2 0 1 1 4 0c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5a4 4 0 0 0-4-4z";
IC.vpSteuer=IC.vpSteuer||"M7 2v11h3v9l7-12h-4l4-8z";
/* ---- Menüband wie in Office: Registerkarten, Gruppen mit großen und kleinen Befehlen ---- */
IC.vpSuche=IC.vpSuche||"M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z";
IC.vpFenster=IC.vpFenster||"M19 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4v-2H5V8h14v10h-4v2h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm-7 6l-4 4h3v6h2v-6h3l-4-4z";
IC.vpVoll=IC.vpVoll||"M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z";
IC.vpKlemme=IC.vpKlemme||"M4 4h4v16H4zm6 0h4v16h-4zm6 0h4v16h-4zM5 7h2v2H5zm6 0h2v2h-2zm6 0h2v2h-2z";
IC.vpListe=IC.vpListe||"M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z";
/* ---- Arbeitsfläche, überarbeitet (Max 29.11.2026): ruhiger, ein Druckknopf, Kürzel überall, Eigenschaften als aufklappbare Abschnitte ----
   Register: Datei (Menü) · Start · Einfügen · Plan · Ansicht · Hilfe. Jeder Befehl zeigt beim Überfahren Name, Kürzel und Erklärung. */
const VP_REG=["Datei","Start","Einfügen","Plan","Ansicht","Hilfe"];
Object.assign(IC,{
  vpwAuswahl:"M7 2l12.5 11.4-5.9.5 3.4 7.5-2.3 1-3.3-7.6L7 18.6V2z",
  vpwStift:"M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  vpwText:"M5 4v3h5.5v12h3V7H19V4H5z",
  vpwMaus:"M13 1.07V9h7c0-4.08-3.05-7.44-7-7.93zM4 15c0 4.42 3.58 8 8 8s8-3.58 8-8v-4H4v4zm7-13.93C7.05 1.56 4 4.92 4 9h7V1.07z",
  vpwFit:"M17 4h3a2 2 0 0 1 2 2v2h-2V6h-3V4zM4 8V6h3V4H4a2 2 0 0 0-2 2v2h2zm16 8v2h-3v2h3a2 2 0 0 0 2-2v-2h-2zM7 18H4v-2H2v2a2 2 0 0 0 2 2h3v-2zM18 8H6v8h12V8z",
  vpwPlus:"M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zM12 10h-2v2H9v-2H7V9h2V7h1v2h2v1z",
  vpwMinus:"M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zM7 9h5v1H7V9z",
  vpw100:"M3 5v4h2V5h4V3H5a2 2 0 0 0-2 2zm2 10H3v4a2 2 0 0 0 2 2h4v-2H5v-4zm14 4h-4v2h4a2 2 0 0 0 2-2v-4h-2v4zm0-16h-4v2h4v4h2V5a2 2 0 0 0-2-2zM10.5 9H12v6h-1.5v-4.5H9.5V9h1zm3.5 2h1.5v1.5H14V11zm0 2.5h1.5V15H14v-1.5z",
  vpwBand:"M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z",
  vpwBandVoll:"M4 4h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v7h14V6H5zm1 1h3v3H6V7zm5 0h3v3h-3V7zM3 18h18v2H3v-2z",
  vpwBandKomp:"M4 6h16a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm1 2v2h2V8H5zm4 0v2h2V8H9zm4 0v2h2V8h-2zM3 16h18v2H3v-2z",
  vpwBandAus:"M4 5h16a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3 13h18v2H3v-2zm0 4h18v2H3v-2z",
  vpwRedo:"M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16a8 8 0 0 1 7.6-5.5c1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z",
  vpwHell:"M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM2 13h2a1 1 0 0 0 0-2H2a1 1 0 0 0 0 2zm18 0h2a1 1 0 0 0 0-2h-2a1 1 0 0 0 0 2zM11 2v2a1 1 0 0 0 2 0V2a1 1 0 0 0-2 0zm0 18v2a1 1 0 0 0 2 0v-2a1 1 0 0 0-2 0zM5.99 4.58a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 0 0 1.41-1.41L5.99 4.58zm12.37 12.37a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 0 0 1.41-1.41l-1.06-1.06zm1.06-10.96a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 0 0 1.41 1.41l1.06-1.06zM7.05 18.36a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 0 0 1.41 1.41l1.06-1.06z",
  vpwDunkel:"M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.39 5.39 0 0 1-4.4 2.26 5.4 5.4 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z",
  vpwAuto:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18V4a8 8 0 0 1 0 16z",
  vpwEinst:"M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.48.48 0 0 0-.59.22L2.74 8.87a.47.47 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.47.47 0 0 0-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z",
  vpwPin:"M16 9V4h1V2H7v2h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z",
  vpwWolke:"M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.99 5.99 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM19 18H6c-2.21 0-4-1.79-4-4s1.79-4 4-4h.71C7.37 7.69 9.48 6 12 6c3.04 0 5.5 2.46 5.5 5.5v.5H19c1.66 0 3 1.34 3 3s-1.34 3-3 3z",
  vpwTasten:"M20 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zm-1 2H5v-2h2v2zm0-3H5V8h2v2zm9 7H8v-2h8v2zm0-4h-2v-2h2v2zm0-3h-2V8h2v2zm3 3h-2v-2h2v2zm0-3h-2V8h2v2z",
  vpwPlan:"M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z",
  vpbDeck:"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z",
  vpbInhalt:"M3 9h14V7H3v2zm0 4h14v-2H3v2zm0 4h14v-2H3v2zm16 0h2v-2h-2v2zm0-10v2h2V7h-2zm0 6h2v-2h-2v2z",
  vpbDraht:"M20 5V4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v1h-1v4a1 1 0 0 0 1 1h1v7a2 2 0 0 1-4 0V7a4 4 0 0 0-8 0v7H4a1 1 0 0 0-1 1v4h1v1a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-1h1v-4a1 1 0 0 0-1-1H7V7a2 2 0 0 1 4 0v10a4 4 0 0 0 8 0v-7h1a1 1 0 0 0 1-1V5h-1z",
  vpbStk:"M20 2H4v4h16V2zM4 22h16V8H4v14zm5-11h6v2H9v-2z"});
const VP_BLATT=[["deck","Deckblatt","vpbDeck"],["inhalt","Inhalt","vpbInhalt"],["strang","Strang­schema","vpStrang"],["hs","Haupt­stromlauf","pwVt"],["st","Steuer­stromlauf","vpSteuer"],["bml","Betriebs­mittel","vpListe"],["vd","Verdrah­tung","vpbDraht"],["stk","Stück­liste","vpbStk"],["kl","Klemmen­plan","vpKlemme"]];
const vpOffenL=M=>M.kreise.filter(k=>!k.kabRoh&&!k.intern);
/* Menüband in drei Stufen (Max 29.11.2026): voll (große Knöpfe mit Text), kompakt (eine Zeile nur mit Symbolen), aus (nur Register – ein Klick klappt es kurz auf) */
const VP_BAND=[["voll","Voll","vpwBandVoll","Große Knöpfe mit Beschriftung"],["kompakt","Kompakt","vpwBandKomp","Eine Zeile, nur Symbole – Name beim Überfahren"],["aus","Ausgeblendet","vpwBandAus","Nur die Register – ein Klick klappt das Menüband kurz auf"]];
(()=>{ let m=""; try{ m=localStorage.getItem("irrgang_vp_band")||""; }catch(e){} VP.band=m==="zu"?"aus":["voll","kompakt","aus"].includes(m)?m:"voll"; VP.bandVor=VP.band==="aus"?"voll":VP.band; VP.bandAuf=false; })();
const vpBandMerk=()=>{ try{ localStorage.setItem("irrgang_vp_band",VP.band); }catch(e){} };
function vpBandSetz(m){ if(m!=="aus") VP.bandVor=m; VP.band=m; VP.bandAuf=false; VP.menu=null; vpBandMerk(); render(); vpFit(); }
function vpBandMenue(el){ const r=el.getBoundingClientRect(); kontextMenu(r.right-240,r.bottom,[...VP_BAND.map(([m,t,i])=>({t:`Menüband: ${t}`,ic:i,an:VP.band===m,fn:()=>vpBandSetz(m)})),"-",{t:"Eigenschaften",ic:"vpPanel",an:VP.panel,kurz:"F4",fn:()=>{ VP.panel=!VP.panel; render(); vpFit(); }}]); }
function vpBefehle(M,S,b,darf){ const x=(act,t,i,o={})=>({act,t,i,...o}), idx=a=>S.findIndex(y=>y.art===a), sep0={act:"",t:"",sep:1};
  const zu=(a,t,i)=>{ const j=idx(a); return x("vpBlatt",t,i,{v:String(Math.max(0,j)),aus:j<0,an:!!S[b]&&S[b].art===a,gross:1,tip:j<0?"Gibt es in diesem Plan nicht":""}); };
  const off=vpOffenL(M).length;
  return {
    Datei:[x("vpDrucken","Drucken / PDF","druck",{k:"Strg+P"}),sep0,...(darf?[x("vpnBlattNeu","Neues Blatt","vpwBlattNeu")]:[]),x("vpPlanAng","Planangaben","vpwPlan"),x("vpEtiketten","Etiketten für den Brother …","vpEtikett"),...(darf?[x("vpiHier","Aus HagerCAD-PDF ergänzen","pdf")]:[]),...(M.v.hagerPdf?[x("dateiOeffnen","Original-PDF öffnen","doc",{id:M.v.hagerPdf})]:[]),x("vpZumVt","Legende in der App öffnen","pwVt"),
      ...(PW_PROG?[]:[x("vpFenster","Im Pläne-Programm öffnen","vpFenster")]),sep0,x("vpHilfe","Tastenkürzel","vpwTasten",{k:"F1"}),x("pwZur",PW_PROG?"Zur Übersicht":"Schließen","back"),...(PW_PROG?[x("pwFensterZu","Programm beenden","close")]:[])],
    Start:[...(VP.palette!==false&&darf?[]:[["Werkzeuge",[x("vpwWerk","Auswählen","vpwAuswahl",{v:"hand",an:VP.werk==="hand",gross:1,k:"V",tip:"Abgänge, Strompfade und Objekte anklicken · Umschalt+Ziehen wählt mehrere · Ziehen ins Leere verschiebt das Blatt"}),
        ...(darf?[x("vpwWerk","Stift","vpwStift",{v:"stift",an:VP.werk==="stift",k:"S",tip:"Freihand zeichnen – wird mitgedruckt"}),x("vpwWerk","Text","vpwText",{v:"text",an:VP.werk==="text",k:"T",tip:"Klicken und direkt auf dem Blatt schreiben"}),x("vpwWerk","Textmarker","vpwMarker",{v:"marker",an:VP.werk==="marker",k:"M",tip:"Stellen gelb hervorheben"})]:[])]]]),
      ["Abgänge",[x("vpPruefAuf","Prüfen","vpPruef",{gross:1,an:!!VP.pruef,badge:(typeof vpPruef==="function"?vpPruef(M).filter(p=>p.lvl==="warn").length:0)||"",tip:"Prüfbericht: Leitungen, Querschnitte, Adern, Spannungsfall, Kennzeichen"}),x("vpOffen","Nächster offener","warn",{gross:1,aus:!off,badge:off||"",tip:off?`${off} Abgänge ohne Leitung – springt zum nächsten`:"Alle Abgänge haben eine Leitung"}),
        x("vpAbg","Vorheriger","chev",{v:"-1",dreh:1,aus:!M.kreise.length,k:"←"}),x("vpAbg","Nächster","chev",{v:"1",aus:!M.kreise.length,k:"→"}),x("vpSelWeg","Auswahl aufheben","close",{aus:!VP.sel&&!VP.selP,k:"Esc"})]],
      ["Plan",[x("vpPlanAng","Planangaben","vpwPlan",{gross:1,tip:"Plan-Nr., Index, Anlage, Ort und Einspeisung"}),x("vpZumVt","Legende","pwVt",{gross:1,tip:"Stromkreise und RCD in der App bearbeiten"})]]],
    "Einfügen":[...(darf?[["Abgang",[x("vpAbgNeu","Neuer Abgang","add",{gross:1,v:"nach",aus:!VP.sel,tip:VP.sel?"Neuen Abgang hinter dem gewählten einfügen":"Erst einen Abgang anklicken"}),x("vpAbgWeg","Abgang löschen","vpwLoeschen",{aus:!VP.sel}),x("vpAbgSchieb","Nach links","chev",{v:"-1",dreh:1,aus:!VP.sel}),x("vpAbgSchieb","Nach rechts","chev",{v:"1",aus:!VP.sel})]],
      ["Geräte",[x("vpkAuf","Gerätekatalog","vpkKat",{gross:1,an:!!(typeof VPK!=="undefined"&&VPK.auf),k:"G",tip:VP.sel?"Gerät für den gewählten Abgang wählen – oder auf einen Abgang ziehen":"Hersteller, Serie, Artikel – auf Abgänge ziehen oder anklicken"}),...(darf?[x("vaNeu","KNX-Aktor","vpAkt",{gross:1,tip:"Schaltaktor mit Kanälen anlegen – danach je Abgang den Kanal wählen"})]:[])]],
      ["Zeichnen",[x("vpcWerk","Leitung","vpcLeitung",{v:"leitung",an:VP.werk==="leitung",gross:1,k:"W",tip:"Rechtwinklig von Punkt zu Punkt – Doppelklick, Enter oder Rechtsklick beendet"}),x("vpcWerk","Schaltzeichen","vpcSz",{v:"sz",an:VP.werk==="sz",gross:1,k:"Z",tip:"Kontakte, Spulen, Taster, Melder, Schutzgeräte – R dreht"})]],
      ["Blatt",[x("vpnBlattNeu","Neues Blatt","vpwBlattNeu",{gross:1,tip:"Leeres Blatt zum Zeichnen an den Plan anhängen"})]]]:[]),["Steuerung",[...(darf?[x("vsNeu","Neue Steuerung","vpSteuer",{gross:1,k:"N",tip:"Schaltung mit Geräten und Strompfaden – Klemmen und Drähte rechnet das Programm"})]:[])]],
      ["Übernehmen",darf?[x("vpiHier","HagerCAD-PDF","pdf",{gross:1,tip:"Plan aus HagerCAD einlesen und mit diesem Verteiler abgleichen"})]:[]]],
    Plan:[
      ...(darf?[["Netz",[x("vpEsp","Einspeisung","vpEsp",{gross:1,tip:"Woher der Verteiler gespeist wird – Netz, Trafo oder anderer Verteiler"})]]]:[]),
      ["Planart",[x("vpArt","Allpolig","vpArtAll",{v:"",an:!M.D.art,gross:1,aus:!darf,tip:"Jeder Leiter einzeln – wie die Irrgang-Pläne aus hagercad (Standard)"}),x("vpArt","Einpolig","vpArtEin",{v:"ein",an:M.D.art==="ein",gross:1,aus:!darf,tip:"Eine Linie je Abgang, Schrägstriche zeigen die Leiter – kompakte Übersicht"}),x("vpArt","Manuell","vpcLeitung",{v:"man",an:M.D.art==="man",gross:1,aus:!darf,tip:"Stromlaufplan von Hand zeichnen – Leitungen und Schaltzeichen mit Raster und Fang; Listen und Klemmen kommen weiter aus der Legende"})]],
      ["Beschriftung",[x("vpEtiketten","Etiketten","vpEtikett",{gross:1,tip:"CSV für die Brother-App Pro Label Tool – Abgänge, RCD oder Kabel"})]],
      ["Druckbild",[x("vpFarbe","Schwarz-Weiß","vpSw",{v:"s",an:!VP.farbe,gross:1}),x("vpFarbe","Farbig","vpFarbe",{v:"f",an:VP.farbe,gross:1})]]],
    Ansicht:[["Ansicht",VP_ANS_OPT.map(([v,t,i])=>x("vptAns",t,i,{v,an:VP.ans===v,gross:1,k:"F7",tip:v==="plan"?"Nur die Zeichnung":v==="tabelle"?"Alle Abgänge als Tabelle – schnell tippen wie in Excel":"Tabelle links, Zeichnung rechts"}))],
      ["Raster",[x("vpcRaster","Raster","vpcRaster",{an:VPC.raster,gross:1,k:"F8",tip:"Punktraster 2,5 mm – nur am Bildschirm"}),x("vpcRFang","Rasterfang","vpcFang",{an:VPC.rfang,gross:1,k:"F9",tip:"Punkte rasten auf 2,5 mm ein"}),x("vpcOFang","Objektfang","vpcOFang",{an:VPC.ofang,gross:1,k:"F3",tip:"Rastet an Anschlüssen und Leitungsenden ein"})]],
      ["Einblenden",[x("vpPanelTog","Eigenschaften","vpPanel",{an:VP.panel,gross:1,k:"F4",tip:"Seitenleiste rechts"}),x("vpwPalTog","Werkzeuge","vpwStift",{an:VP.palette!==false,gross:1,tip:"Werkzeugleiste senkrecht am Blatt – für Maus, Touchpad und Stift"}),x("vpVoll","Vollbild","vpVoll",{gross:1,k:"F11"})]],
      ["Einstellungen",[x("vpAnsMenu","Mausrad","vpwMaus",{v:"rad",gross:1,dd:1,tip:({auto:"Automatisch",zoom:"Rad zoomt",schieben:"Rad verschiebt"})[VP.rad||"auto"]}),x("vpAnsMenu","Darstellung",({light:"vpwHell",dark:"vpwDunkel",auto:"vpwAuto"})[vpThemaJetzt()]||"vpwAuto",{v:"thema",gross:1,dd:1,tip:({light:"Hell",dark:"Dunkel",auto:"Wie System"})[vpThemaJetzt()]}),x("vpAnsMenu","Menüband",VP_BAND.find(y=>y[0]===VP.band)[2],{v:"band",gross:1,dd:1,tip:VP_BAND.find(y=>y[0]===VP.band)[1]})]]],
    Hilfe:[["Hilfe",[x("vpHilfe","Tastenkürzel","vpwTasten",{gross:1,k:"F1"}),...(PW_PROG_K==="vt"?[x("vpAnleitung","Anleitung","vpHilfe",{gross:1,tip:"Ausführliche Anleitung im Programm"})]:[])]]]}; }
const vpAttr=it=>`data-act="${it.act}" ${it.v!=null?`data-v="${esc(it.v)}"`:""} ${it.id?`data-id="${esc(it.id)}"`:""} ${it.aus?"disabled":""}`;
const vpTipA=it=>`title="${esc(String(it.t).replace(/­/g,"")+(it.tip?" – "+it.tip:""))}" ${it.k?`data-kurz="${esc(it.k)}"`:""}`;
function vpBand(G){ return G.map(([t,I])=>{ if(!I.length) return ""; const gross=I, klein=[], spalten=[];
    for(let i=0;i<klein.length;i+=3) spalten.push(klein.slice(i,i+3));
    const ic=it=>`<span class="vpb-i${it.dreh?" dreh":""}">${icon(it.i)}${it.badge?`<em>${esc(it.badge)}</em>`:""}${it.dot?`<i class="vpb-dot" style="background:${it.dot}"></i>`:""}</span>`;
    return `<div class="vpb-gr"><div class="vpb-gi">${gross.map(it=>`<button type="button" class="vpb-g${it.an?" an":""}" ${vpAttr(it)} ${vpTipA(it)}>${ic(it)}<span class="vpb-t">${esc(it.t)}${it.dd?`<i class="vpb-dd">${icon("chev")}</i>`:""}</span></button>`).join("")}
      ${spalten.map(sp=>`<div class="vpb-sp">${sp.map(it=>`<button type="button" class="vpb-k${it.an?" an":""}" ${vpAttr(it)} ${vpTipA(it)}>${ic(it)}<span class="vpb-t">${esc(it.t)}</span></button>`).join("")}</div>`).join("")}</div><div class="vpb-gt">${esc(t)}</div></div>`; }).join(""); }
/* Kompakt: alle Befehle in einer Zeile, nur Symbole, Gruppen durch einen Abstand getrennt */
function vpBandKompakt(G){ return G.map(([t,I])=>!I.length?"":`<div class="vpk-gr" role="group" aria-label="${esc(t)}">${I.map(it=>`<button type="button" class="vpk-b${it.an?" an":""}" ${vpAttr(it)} ${vpTipA(it)}><span class="vpb-i${it.dreh?" dreh":""}">${icon(it.i)}${it.badge?`<em>${esc(it.badge)}</em>`:""}${it.dot?`<i class="vpb-dot" style="background:${it.dot}"></i>`:""}</span></button>`).join("")}</div>`).join(""); }
function vpBefehlListe(M,S,b,darf){ const B=vpBefehle(M,S,b,darf), L=[]; const add=it=>{ if(!it.aus&&!L.some(x=>x.t===it.t&&x.act===it.act&&x.v===it.v)) L.push({...it,t:String(it.t).replace(/­/g,"")}); };
  B.Datei.filter(it=>!it.sep).forEach(add); VP_REG.slice(1).forEach(r=>(B[r]||[]).forEach(([,I])=>I.forEach(add)));
  S.forEach((y,i)=>add({act:"vpBlatt",t:`Blatt ${i+1}: ${y.titel}${y.unter?" · "+y.unter:""}`,i:"doc",v:String(i)})); return L; }
function vpView(){ VP._schirm=true; vpHStart(); VP.farbe=vpAnsicht("vpFarbe",false);
  { const g0=vtGeb(nav.g), v0=g0&&g0.verteiler.find(x=>x.id===nav.id); if(v0&&v0.hagerPdf&&!v0.art&&typeof vpiArtSetz==="function"&&vpiArtSetz(g0,v0)){ v0.updated=Date.now(); ecGebSpeichern(g0); } }   /* alte Importe nachziehen */
  const M=vpModell(nav.g,nav.id);
  if(!M) return pwHuelle(pwKopf({titel:"Verteilerplan"}),`<div class="empty pw-empty">${icon("pwVt")}<h2>Verteiler nicht gefunden</h2></div>`);
  if(VP.sel&&!M.kreise.some(k=>k.id===VP.sel)) VP.sel=null;
  VP.M=M; if(VP.msel) VP.msel.forEach(id=>{ if(!M.kreise.some(k=>k.id===id)) VP.msel.delete(id); });
  const S=VPG.satz(M,{farbe:VP.farbe,sel:VP.sel,selP:VP.selP,msel:VP.msel,hits:true,notiz:vpNotizSvg}); VP.S=S; VP._schirm=false;
  const b=Math.max(0,Math.min(+nav.b||0,S.length-1)), B=S[b], darf=vpDarf();
  if(B.art==="st") VP.selS=B.sid; else if(VP.selP){ VP.selP=null; }
  if(VP.tab==="Stromlaufplan"||VP.tab==="Klemmen") VP.tab="Plan"; if(!VP_REG.includes(VP.tab)||VP.tab==="Datei") VP.tab="Start";
  const BF=vpBefehle(M,S,b,darf), name=M.v.name||"Verteiler";
  document.title=`${name} – Verteilerplan${M.D.kunde?" · "+M.D.kunde:""}`;
  const ini=String((typeof ME!=="undefined"&&ME.name)||"").split(/\s+/).map(w=>w[0]||"").join("").slice(0,2).toUpperCase()||"IR";
  const kopf=`<header class="vpo-kopf vpw-kopf"><div class="vpo-li"><button type="button" class="vpo-q" data-act="pwZur" title="${PW_PROG?"Zur Übersicht":"Zurück"}">${icon("back")}</button>
      <span class="vpw-tr"></span><button type="button" class="vpo-q" data-act="vpDrucken" title="Drucken oder als PDF speichern – A3 quer" data-kurz="Strg+P">${icon("druck")}</button>
      ${darf||(VP.geraet==="tablet"&&vpDarfRecht())?`<span class="vpw-tr"></span><button type="button" class="vpo-q" data-act="vpUndo" title="Rückgängig${VP_H.zurueck.length?` – ${VP_H.zurueck.length} Schritt${VP_H.zurueck.length===1?"":"e"}`:""}" data-kurz="Strg+Z" ${VP_H.zurueck.length?"":"disabled"}>${icon("undo")}</button><button type="button" class="vpo-q" data-act="vpRedo" title="Wiederholen" data-kurz="Strg+Y" ${VP_H.vor.length?"":"disabled"}>${icon("vpwRedo")}</button>`:""}</div>
    <div class="vpo-mi"><b>${esc(name)}</b><span> · Verteilerplan${M.D.kunde?` — ${esc(M.D.kunde)}`:""}</span></div>
    <div class="vpo-re"><label class="vpo-such vpw-such">${icon("vpSuche")}<input id="vpSuche" type="search" placeholder="Befehle und Blätter suchen" autocomplete="off" value="${esc(VP.such||"")}"><kbd>Strg K</kbd></label><div class="vpo-treffer" id="vpTreffer"></div>${vpAvatar()}</div></header>`;
  const dd=r=>r==="Datei"&&VP.menu==="Datei"?`<div class="vpa-dd" role="menu">${BF.Datei.map(it=>it.sep?"<hr>":`<button type="button" role="menuitem" ${vpAttr(it)}><span class="vpa-di">${icon(it.i)}</span><span class="vpa-dt">${esc(it.t)}</span>${it.k?`<kbd class="vpa-dk">${esc(it.k)}</kbd>`:""}</button>`).join("")}</div>`:"";
  const reg=`<nav class="vpo-reg vpw-reg" role="tablist">${VP_REG.map(r=>`<span class="vpo-rw"><button type="button" role="tab" class="${r===VP.tab&&r!=="Datei"&&(VP.band!=="aus"||VP.bandAuf)?"an":""}${r==="Datei"?" datei":""}${VP.menu===r?" auf":""}" data-act="${r==="Datei"?"vpDatei":"vpReg"}" data-v="${r}" aria-selected="${r===VP.tab}">${r}</button>${dd(r)}</span>`).join("")}
    <span class="vpo-rsp"></span></nav>`;
  const G=BF[VP.tab]||BF.Start, zuKn=`<button type="button" class="vpw-bz" data-act="vpBandTog" title="Menüband ausblenden" data-kurz="Strg+F1">${icon("vpwBand")}</button>`;
  const band=VP.band==="kompakt"?`<div class="vpo-band vpw-band kompakt" role="toolbar">${vpBandKompakt(G)}<span class="vpo-rsp"></span>${zuKn}</div>`
    :VP.band==="aus"?(VP.bandAuf?`<div class="vpw-schwebe"><div class="vpo-band vpw-band" role="toolbar">${vpBand(G)}<span class="vpo-rsp"></span><button type="button" class="vpw-bz" data-act="vpBandModus" data-v="${VP.bandVor||"voll"}" title="Menüband anheften">${icon("vpwPin")}</button></div></div>`:"")
    :`<div class="vpo-band vpw-band" role="toolbar">${vpBand(G)}<span class="vpo-rsp"></span>${zuKn}</div>`;
  const reiter=`<div class="vpa-reiter vpw-reiter"><button type="button" class="vpa-rp dreh" data-act="vpBlatt" data-v="${Math.max(0,b-1)}" title="Vorheriges Blatt" data-kurz="Bild ↑" ${b?"":"disabled"}>${icon("chev")}</button>
    <nav class="vpa-tabs" id="vpTabs" aria-label="Blätter">${S.map((x,i)=>`<button type="button" data-act="vpBlatt" data-v="${i}" ${i===b?'aria-current="true"':""} title="${esc([x.titel,x.unter].filter(Boolean).join(" · "))}"><b>${i+1}</b>${esc(x.titel)}${x.unter&&x.art!=="deck"?`<small>${esc(x.unter)}</small>`:""}</button>`).join("")}${darf?`<button type="button" class="vpw-plus" data-act="vpnBlattNeu" title="Neues Blatt">${icon("add")}</button>`:""}</nav><button type="button" class="vpa-rp" data-act="vpBlatt" data-v="${Math.min(S.length-1,b+1)}" title="Nächstes Blatt" data-kurz="Bild ↓" ${b<S.length-1?"":"disabled"}>${icon("chev")}</button></div>`;
  const hw={hand:B.art==="hs"?"Abgang anklicken zum Bearbeiten":B.art==="st"?"Strompfad anklicken zum Bearbeiten":"Ziehen verschiebt, Mausrad zoomt",stift:"Stift – freihand zeichnen · am Ende kurz festhalten macht den Strich gerade · Esc beendet",text:"Text – klicken und schreiben, Enter übernimmt · Esc beendet",marker:"Textmarker – über Stellen ziehen · festhalten macht ihn gerade · Esc beendet",linie:"Linie – ziehen, Umschalt = 45°-Schritte · Esc beendet",pfeil:"Pfeil – ziehen, Umschalt = 45°-Schritte · Esc beendet",rechteck:"Rechteck – ziehen, Umschalt = Quadrat · Esc beendet",wolke:"Änderungswolke – um die Änderung ziehen · Esc beendet",symbol:"Betriebsmittel – auf die Stelle klicken · Esc beendet",leitung:`Leitung ${(typeof VPC!=="undefined"?VPC.ph:"")} – klicken setzt Punkte, Doppelklick/Enter/Rechtsklick beendet, Rücktaste nimmt den letzten Punkt zurück`,sz:`Schaltzeichen ${(typeof VPC!=="undefined"&&VPC_SZ[VPC.sz]?VPC_SZ[VPC.sz].t:"")} – klicken setzt, R dreht · Esc beendet`}[VP.werk]+(VP.werk==="hand"&&(VP.nsel.size||VP.msel.size)?` · ${VP.nsel.size?VP.nsel.size+" Objekt"+(VP.nsel.size===1?"":"e"):VP.msel.size+" Abgänge"} gewählt`:"");
  const vpAnsUm=()=>`<span class="vpt-ans" role="group" aria-label="Ansicht">${VP_ANS_OPT.map(([v,t,i])=>`<button type="button" class="${VP.ans===v?"an":""}" data-act="vptAns" data-v="${v}" aria-pressed="${VP.ans===v}" title="${t}" data-kurz="F7">${icon(i)}</button>`).join("")}</span>`;
  const status=`<div class="vpa-status vpw-status"><span class="vpa-sf0">Blatt ${b+1} von ${S.length}</span>${VP.werk!=="hand"?`<span class="vpa-sf" id="vpaFeld">Feld –</span>`:""}<span class="vpa-sh">${esc(VP.geraet!=="pc"&&VP.werk==="hand"?(VP.geraet==="tablet"?"Ansehen und anmerken – Stift, Textmarker, Text. Den Plan selbst ändert man am PC":"Nur ansehen – Bemerkungen mit Text. Bearbeiten am PC"):hw)}</span>
    <span class="vpc-sb">${[["vpcRaster","Raster",VPC.raster,"F8"],["vpcRFang","Fang",VPC.rfang,"F9"],["vpcOFang","Objektfang",VPC.ofang,"F3"]].map(([a,t,an,k])=>`<button type="button" class="${an?"an":""}" data-act="${a}" aria-pressed="${an}" title="${t} ${an?"aus":"ein"}schalten" data-kurz="${k}">${t}</button>`).join("")}</span>
    <button type="button" class="vpw-sb" data-act="vpFarbe" data-v="${VP.farbe?"s":"f"}" title="Druckbild umschalten">${icon(VP.farbe?"vpFarbe":"vpSw")}${VP.farbe?"Farbig":"Schwarz-Weiß"}</button>
    <span class="vpa-zr"><button type="button" class="vpa-zb" data-act="vpZoom" data-v="0.8" title="Verkleinern" data-kurz="−">−</button><input type="range" id="vpZr" min="40" max="1200" step="5" value="100" aria-label="Zoom"><button type="button" class="vpa-zb" data-act="vpZoom" data-v="1.25" title="Vergrößern" data-kurz="+">+</button><button type="button" class="vpw-zp" data-act="vpFit" title="Ganzes Blatt" data-kurz="0"><span id="vpaZoom">100 %</span></button></span>${vpAnsUm()}</div>`;
  const pane=VP.panel?`<aside class="vp-panel vpw-panel" id="vpPanel">${vpPanel(M,B,darf)}</aside>`:"";
  const pzKn=VP.panel?"":`<button type="button" class="vpw-pz" data-act="vpPanelTog" title="Eigenschaften einblenden" data-kurz="F4">${icon("vpPanel")}</button>`;
  const IPAD=VP.geraet==="tablet"&&typeof vpiHuelle==="function";
  const mitte=`<div class="vp-mitte">${!IPAD&&typeof vpPalette==="function"?vpPalette(darf):""}${IPAD?"":pzKn}<div class="vp-buehne${VP.werk!=="hand"?" zeichnen":""}${VP.werk==="radierer"?" radiert":""}" id="vpB"><div class="vp-blatt" id="vpBlatt" data-key="${esc(B.key)}">${VPC.raster&&typeof vpcRasterSvg==="function"?B.svg.replace(/(<g class="vp-rm"[^>]*>)/,"$1"+vpcRasterSvg()):B.svg}</div></div></div>`;
  const tab=VP.ans!=="plan"?vptView(M,darf):"";
  const inhalt=VP.ans==="tabelle"?`<div class="vpt-solo">${tab}</div>`:VP.ans==="beides"?`<div class="vpt-split" style="--vpt-b:${VPT.breite}%"><div class="vpt-links">${tab}</div><div class="vpt-teiler" role="separator" aria-orientation="vertical" aria-label="Breite der Tabelle – ziehen oder Pfeiltasten" aria-valuenow="${Math.round(VPT.breite)}" aria-valuemin="20" aria-valuemax="80" tabindex="0" title="Ziehen ändert die Aufteilung · Doppelklick: zurücksetzen"></div>${mitte}</div>`:mitte;
  if(typeof document!=="undefined") document.body.dataset.vpGeraet=VP.geraet;
  if(IPAD) return vpiHuelle({M,S,b,name,inhalt:`<div class="vp-rumpf">${inhalt}</div>`}); /* iPad: Aufbau wie der Zeichnen-Editor der Notizen */
  return pwHuelle(kopf+(VP.geraet==="pc"?reg+band:""),`<div class="vp-rumpf">${inhalt}${pane}</div>${VP.ans==="tabelle"?"":reiter}${VP.ans==="tabelle"?`<div class="vpa-status vpw-status"><span class="vpa-sh">Tabelle · Tab / Enter wie in Excel · F7 wechselt die Ansicht</span>${vpAnsUm()}</div>`:status}${typeof vpkFenster==="function"?vpkFenster():""}`,"pw-vplan vpa vpo vpw"+(VP.ans!=="plan"?" vpt-an":"")); }
/* Befehlssuche oben rechts wie in Office */
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="vpSuche"){ VP.such=e.target.value; vpTreffer(); } });
function vpTreffer(){ const box=document.getElementById("vpTreffer"); if(!box||!VP.M) return; const q=String(VP.such||"").trim().toLowerCase(); if(!q){ box.innerHTML=""; box.hidden=true; return; }
  const L=vpBefehlListe(VP.M,VP.S,+nav.b||0,vpDarf()).filter(it=>it.t.toLowerCase().includes(q)).slice(0,9);
  box.hidden=!L.length; box.innerHTML=L.map(it=>`<button type="button" ${vpAttr(it)}><span class="vpa-di">${icon(it.i||"doc")}</span><span class="vpa-dt">${esc(it.t)}</span></button>`).join(""); }
document.addEventListener("keydown",e=>{ if(e.target&&e.target.id==="vpSuche"){ if(e.key==="Enter"){ const f=document.querySelector("#vpTreffer button"); if(f){ e.preventDefault(); VP.such=""; f.click(); } } if(e.key==="Escape"){ VP.such=""; e.target.value=""; vpTreffer(); e.stopPropagation(); } } },true);
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("#vpTreffer button"); if(t){ VP.such=""; setTimeout(()=>{ const i=document.getElementById("vpSuche"); if(i) i.value=""; vpTreffer(); },0); } },true);
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="vpZr"&&VP.cam){ const z=VP.cam.z0*(+e.target.value/100); vpZoomUm(z/VP.cam.z); } });
/* Alte Links …#vplan=<Gebäude>.<Verteiler> öffnen jetzt das Pläne-Programm */
function vpFensterAuf(g,id){ return pwProgrammAuf({v:"vplan",g,id,b:0,zur:{v:"pw",k:"vt"}}); }
/* Änderungen zwischen App und Planfenster sofort abgleichen */
const VP_BC=typeof BroadcastChannel==="function"?new BroadcastChannel("irrgang-gt"):null;
if(VP_BC){ const _alt=saveRec; saveRec=function(kind,rec,isNew){ const r=_alt(kind,rec,isNew); try{ VP_BC.postMessage({kind,rec:JSON.parse(JSON.stringify(rec))}); }catch(x){} return r; };
  let t=0; VP_BC.onmessage=e=>{ const {kind,rec}=e.data||{}; if(!kind||!rec||!DB[kind]||typeof DB[kind].set!=="function") return; DB[kind].set(rec.id,rec);
    clearTimeout(t); t=setTimeout(()=>{ if($("#dlg").hidden&&!document.activeElement?.matches?.("input,textarea")) render(); },200); }; }
const VP_TASTEN=[["Zeichnen wie in CAD",[["W","Leitung – Klick setzt Punkte, Doppelklick/Enter beendet"],["Z","Schaltzeichen aus dem Katalog"],["R","Schaltzeichen drehen"],["Rücktaste","Letzten Leitungspunkt zurück"],["F8","Raster ein/aus"],["F9","Rasterfang 2,5 mm"],["F3","Objektfang (Anschlüsse)"]]],["Tabelle",[["F7","Zeichnung · Tabelle · Beides"],["Tab / Umschalt+Tab","Nächste / vorige Zelle"],["Enter / Umschalt+Enter","Zelle darunter / darüber"],["Strg+D","Wert von oben übernehmen"],["Strg+Enter","Neue Zeile darunter"],["Alt+↑ / ↓","Zeile verschieben"],["Esc","Eingabe verwerfen"]]],["Werkzeuge",[["V","Auswählen"],["S / M","Stift / Textmarker"],["T","Text"],["L / A","Linie / Pfeil"],["R","Rechteck"],["B","Betriebsmittel-Symbol"],["E","Radierer (auch Stift-Ende)"],["Leertaste","Halten und ziehen verschiebt das Blatt"],["Umschalt","Gerade Winkel, Quadrat"],["Esc","Auswahl aufheben, Werkzeug beenden"]]],
  ["Objekte",[["Klick / Ziehen","Auswählen / verschieben"],["Umschalt+Ziehen","Mehrere mit Rahmen wählen"],["Doppelklick","Text bearbeiten"],["Pfeiltasten","1 mm verschieben (Umschalt: 5 mm)"],["Strg+C / Strg+V","Kopieren / einfügen"],["Strg+X / Strg+D","Ausschneiden / duplizieren"],["Strg+A","Alle Objekte des Blatts"],["Entf","Löschen"],["Strg+Z / Strg+Y","Rückgängig / wiederholen"],["Rechtsklick","Menü zur Stelle"]]],
  ["Blatt und Ansicht",[["Bild ↑ / Bild ↓","Vorheriges / nächstes Blatt"],["Pos1 / Ende","Erstes / letztes Blatt"],["0","Ganzes Blatt"],["1","Originalgröße"],["+ / −","Vergrößern / verkleinern"],["Mausrad","Zoomen an der Mausposition"],["Ziehen","Blatt verschieben"],["Touchpad","Zwei Finger verschieben, spreizen zoomt"],["Stiftmonitor","Stift zeichnet, Finger verschiebt"]]],
  ["Abgänge",[["← / →","Vorheriger / nächster Abgang"],["Umschalt+Klick","Mehrere Abgänge gemeinsam bearbeiten"],["Doppelklick Tabelle","Wert direkt im Plan ändern"],["F2","Leitung direkt ändern"],["Tab","Nächster Abgang, gleiches Feld"],["Strg+C / Strg+V","Werte übertragen (Leitung, Länge, Symbol)"]]],
  ["Programm",[["Strg+K","Befehle und Blätter suchen"],["Strg+P","Drucken oder PDF"],["F4","Eigenschaften ein/aus"],["Strg+F1","Menüband ausblenden / wieder zeigen"],["N","Neue Steuerung"],["F1","Diese Übersicht"]]]];
const vpKbd=s=>s.split(" / ").map(a=>(a.length>1?a.split("+"):[a]).map(y=>`<kbd>${esc(y)}</kbd>`).join("<i>+</i>")).join("<i>/</i>");
/* ---- Rückgängig / Wiederholen für alles, was auf der Arbeitsfläche geändert wird (Max 29.11.2026) ----
   Vor jedem Speichern des Gebäudes (Abgänge, Planangaben, Steuerungen) oder einer Notiz wird der vorige Stand gemerkt.
   Alles, was ein Klick speichert, ist ein Schritt. Der Verlauf gilt für den geöffneten Verteiler. */
const VP_H={zurueck:[],vor:[],snap:new Map(),schritt:null,sperre:false,ziel:""};
const vpHKey=(kind,id)=>kind+"|"+id;
function vpHStart(){ const z=nav.g+"|"+nav.id; if(VP_H.ziel!==z){ VP_H.ziel=z; VP_H.zurueck=[]; VP_H.vor=[]; VP_H.snap.clear(); }
  const g=DB.gebaeude.get(nav.g); if(g&&!VP_H.snap.has(vpHKey("gebaeude",g.id))) VP_H.snap.set(vpHKey("gebaeude",g.id),JSON.stringify(g)); }
{ const _alt2=saveRec; saveRec=function(kind,rec,isNew){
    const mit=!!(nav&&nav.v==="vplan"&&!VP_H.sperre&&rec&&(kind==="gebaeude"&&rec.id===nav.g||kind==="planeintraege"&&String(rec.planId||"").startsWith(`vp:${nav.id}:`)));
    const k=mit?vpHKey(kind,rec.id):"", vor=!mit?null:VP_H.snap.has(k)?VP_H.snap.get(k):kind==="planeintraege"&&!isNew?JSON.stringify({...rec,deleted:false}):null;
    const r=_alt2(kind,rec,isNew);
    if(mit){ const nach=JSON.stringify(r||rec); VP_H.snap.set(k,nach);
      if(vor!==null||kind==="planeintraege"){ if(!VP_H.schritt){ VP_H.schritt=[]; VP_H.zurueck.push(VP_H.schritt); if(VP_H.zurueck.length>100) VP_H.zurueck.shift(); setTimeout(()=>{ VP_H.schritt=null; },0); }
        VP_H.schritt.push({kind,id:rec.id,vor,nach}); VP_H.vor=[]; } }
    return r; }; }
if(VP_BC) VP_BC.addEventListener("message",e=>{ const {kind,rec}=e.data||{}; if(rec&&VP_H.snap.has(vpHKey(kind,rec.id))) VP_H.snap.set(vpHKey(kind,rec.id),JSON.stringify(rec)); });
function vpHSetz(e,wert){ let rec; if(wert==null){ if(e.kind!=="planeintraege") return; rec={...JSON.parse(e.nach),deleted:true}; } else rec=JSON.parse(wert);
  const r=saveRec(e.kind,rec,false); VP_H.snap.set(vpHKey(e.kind,e.id),JSON.stringify(r||rec)); }
function vpRueckgaengig(){ const st=VP_H.zurueck.pop(); if(!st){ toast("Nichts zum Rückgängigmachen"); return; } VP_H.schritt=null; VP_H.sperre=true; try{ [...st].reverse().forEach(e=>vpHSetz(e,e.vor)); } finally{ VP_H.sperre=false; } VP_H.vor.push(st); render(); }
function vpWiederholen(){ const st=VP_H.vor.pop(); if(!st){ toast("Nichts zum Wiederholen"); return; } VP_H.schritt=null; VP_H.sperre=true; try{ st.forEach(e=>vpHSetz(e,e.nach)); } finally{ VP_H.sperre=false; } VP_H.zurueck.push(st); render(); }
/* Datei-Menü im Stil der App-Menüs */
function vpAktion(it){ const el=document.createElement("button"); el.type="button"; el.dataset.act=it.act; if(it.v!=null) el.dataset.v=it.v; if(it.id) el.dataset.id=it.id; el.hidden=true; document.body.appendChild(el); el.click(); el.remove(); }
function vpDateiMenue(b){ const M=VP.M; if(!M) return; const D=vpBefehle(M,VP.S||[],+nav.b||0,vpDarf()).Datei, r=b.getBoundingClientRect();
  kontextMenu(r.left,r.bottom,D.map(it=>it.sep?"-":{t:it.t,ic:it.i,kurz:it.k||"",fn:()=>vpAktion(it)})); }
/* Konto oben rechts: Bild und Farbe wie in der App, Menü mit Konto, Einstellungen und Darstellung */
const vpThemaJetzt=()=>{ let t=""; try{ t=localStorage.getItem(typeof TH_KEY!=="undefined"?TH_KEY:"evse_theme")||""; }catch(e){} return ["light","dark","auto"].includes(t)?t:(document.documentElement.dataset.theme||"auto"); };
function vpAvatar(){ if(typeof ME!=="undefined"&&ME&&typeof profilAnwenden==="function") profilAnwenden(); const n=(typeof ME!=="undefined"&&ME.name)||"", ini=String(n).split(/\s+/).map(w=>w[0]||"").join("").slice(0,2).toUpperCase()||"IR";
  const bild=typeof ME!=="undefined"&&ME.bild, f=!bild&&typeof persFarbe==="function"&&ME.mail?persFarbe(ME.mail):"", s=f&&typeof persSchrift==="function"?persSchrift(f):"";
  const sy=typeof SY!=="undefined"?SY.state:"";
  return `<button type="button" class="vpo-av vpw-av" data-act="vpKonto" data-sync="${esc(sy)}" title="${esc((n||"Konto")+(sy==="ok"?" · alles gespeichert und abgeglichen":sy==="läuft"?" · wird gespeichert …":sy==="offline"?" · offline – wird später abgeglichen":sy==="fehler"||sy==="anmelden"?" · Abgleich gestört":""))}" style="${bild?`background-image:url('${esc(bild)}');`:""}${f?`background-color:${f};`:""}${s?`color:${s};`:""}">${bild?"":esc(ini)}</button>`; }
function vpKontoMenue(b){ const r=b.getBoundingClientRect(), t=vpThemaJetzt(), th=x=>()=>{ if(typeof applyTheme==="function") applyTheme(x); render(); };
  kontextMenu(r.right-260,r.bottom,[{t:"Konto und Profil",ic:"person",fn:()=>pwInApp({v:"konto"})},{t:"Einstellungen",ic:"vpwEinst",fn:()=>pwInApp({v:"mehr"})},"-",
    {t:"Hell",ic:"vpwHell",an:t==="light",fn:th("light")},{t:"Dunkel",ic:"vpwDunkel",an:t==="dark",fn:th("dark")},{t:"Wie System",ic:"vpwAuto",an:t==="auto",fn:th("auto")},
    ...(PW_PROG?["-",{t:"Programm beenden",ic:"close",fn:()=>window.close()}]:[])]); }
function vpHilfe(){ dialog("Tastenkürzel",`<div class="vpw-tasten">${VP_TASTEN.map(([t,L])=>`<section><h3>${esc(t)}</h3>${L.map(([a,b])=>`<div><span>${vpKbd(a)}</span><span>${esc(b)}</span></div>`).join("")}</section>`).join("")}</div>`,
  `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>`,{breit:true}); }
/* Ausgeblendetes Menüband: klappt nach einem Befehl oder einem Klick daneben wieder zu */
document.addEventListener("pointerdown",e=>{ if(nav.v!=="vplan"||VP.band!=="aus"||!VP.bandAuf) return; if(e.target.closest&&(e.target.closest(".vpw-schwebe")||e.target.closest(".vpw-reg")||e.target.closest("#menu")||e.target.closest("#dlg"))) return; VP.bandAuf=false; render(); },true);
document.addEventListener("click",e=>{ if(nav.v!=="vplan"||VP.band!=="aus"||!VP.bandAuf) return; const b=e.target.closest&&e.target.closest(".vpw-schwebe [data-act]"); if(!b||b.dataset.act==="vpBandModus") return; VP.bandAuf=false; setTimeout(()=>{ if(!VP.bandAuf&&document.querySelector(".vpw-schwebe")) render(); },0); },true);
/* Menü: öffnen, beim Überfahren wechseln, nach einer Auswahl schließen */
document.addEventListener("pointerover",e=>{ if(nav.v!=="vplan"||!VP.menu) return; const m=e.target.closest&&e.target.closest('[data-act="vpMenu"]'); if(m&&m.dataset.v!==VP.menu){ VP.menu=m.dataset.v; render(); } });
document.addEventListener("pointerdown",e=>{ if(nav.v!=="vplan"||!VP.menu) return; if(e.target.closest&&(e.target.closest(".vpa-dd")||e.target.closest('[data-act="vpMenu"]'))) return; VP.menu=null; render(); },true);
document.addEventListener("click",e=>{ if(nav.v!=="vplan"||!VP.menu) return; const it=e.target.closest&&e.target.closest(".vpa-dd [data-act]"); if(!it) return; VP.menu=null; setTimeout(()=>{ document.querySelectorAll(".vpa-dd").forEach(x=>x.remove()); document.querySelectorAll(".vpa-m.auf").forEach(x=>x.classList.remove("auf")); },0); },true);
document.addEventListener("mousemove",e=>{ if(nav.v!=="vplan") return; const f=document.getElementById("vpaFeld"); if(!f) return; if(!e.target.closest||!e.target.closest("#vpB")){ return; }
  const p=vpPunkt(e); if(!p) return; const [x,y]=p; if(x<25||x>405||y<15||y>282){ f.textContent="Feld –"; return; }
  f.textContent=`Feld ${"ABCDEFG"[Math.min(6,Math.floor((y-15)/(267/7)))]},${Math.min(11,Math.floor((x-25)/(380/11))+1)} · ${Math.round(x)} / ${Math.round(y)} mm`; });
/* Eigenschaften: Kopf mit dem, was gewählt ist, darunter aufklappbare Abschnitte (Zustand bleibt gemerkt) */
const VP_SEK=(()=>{ try{ return JSON.parse(localStorage.getItem("irrgang_vp_sek")||"{}")||{}; }catch(e){ return {}; } })();
function vpSek(id,titel,inhalt,o={}){ const auf=id in VP_SEK?VP_SEK[id]:!o.zu;
  return `<details class="vpi-sek" data-sek="${id}"${auf?" open":""}><summary><span>${esc(titel)}</span>${o.info?`<small>${esc(o.info)}</small>`:""}${icon("chev")}</summary><div class="vpi-sb">${inhalt}</div></details>`; }
document.addEventListener("toggle",e=>{ const d=e.target; if(!d||!d.dataset||!d.dataset.sek) return; VP_SEK[d.dataset.sek]=d.open; try{ localStorage.setItem("irrgang_vp_sek",JSON.stringify(VP_SEK)); }catch(x){} },true);
const vpPKopf=(ic,titel,unter,akt="")=>`<div class="vpi-kopf"><span class="vpi-ic">${icon(ic)}</span><div class="vpi-tt"><b>${titel}</b>${unter?`<small>${esc(unter)}</small>`:""}</div>${akt}<button type="button" class="vpo-q" data-act="vpPanelTog" title="Eigenschaften schließen" data-kurz="F4">${icon("close")}</button></div>`;
const vpBlattIc=a=>(VP_BLATT.find(x=>x[0]===a)||[])[2]||"vpbDeck";
function vpPanel(M,B,darf){ const vor=typeof vpWzPanel==="function"?vpWzPanel(M,B,darf):""; if(vor) return vor; if(VP.pruef&&!VP.sel&&typeof vpPruefPanel==="function") return vpPruefPanel(M); const k=VP.sel&&M.kreise.find(x=>x.id===VP.sel), dis=darf?"":"disabled";
  const SS=!k&&B.art==="st"&&M.strg.find(x=>x.id===B.sid);
  if(SS){ const P=VP.selP&&SS.pfade.find(p=>p.id===VP.selP), i=P?SS.pfade.indexOf(P):-1;
    return vpPKopf(P?"vpbDraht":"vpSteuer",P?`Strompfad ${i+1} <span>${esc(P.bez||"")}</span>`:esc(SS.name||"Steuerung"),P?`${SS.name||"Steuerung"} · ${i+1} von ${SS.pfade.length}`:`Steuerung · Klemmleiste ${SS.leiste||"–"}`,P?`<button type="button" class="vpo-q" data-act="vsPfadZu" title="Zurück zur Steuerung">${icon("back")}</button>`:"")+`<div class="vpa-pi vpi-steuer">${P?vsPfadPanel(SS,P,darf):vsSchaltungPanel(SS,darf)}</div>`; }
  if(k){ const n=M.kreise.length, i=M.kreise.indexOf(k), kl=k.intern?[`zur Steuerung ${k.intern.leiste||""}`.trim()]:[...k.funk.map((f,j)=>f.startsWith("L")?`${(k.kl&&k.kl[j])||"–"} (${f==="L"?k.ph:f})`:f),...(k.res||[]).map(x=>`${x} (?)`)];
    const fehlt=[!k.kabRoh&&!k.intern&&"Leitung"].filter(Boolean);
    const akt=(VP.pruefZur?`<button type="button" class="vpo-q" data-act="vprZur" title="Zurück zum Prüfbericht">${icon("vpPruef")}</button>`:"")+`<button type="button" class="vpo-q" data-act="vpAbg" data-v="-1" title="Vorheriger Abgang" data-kurz="←" ${i>0?"":"disabled"}><span class="dreh">${icon("chev")}</span></button><button type="button" class="vpo-q" data-act="vpAbg" data-v="1" title="Nächster Abgang" data-kurz="→" ${i<n-1?"":"disabled"}>${icon("chev")}</button>`;
    const leitung=`${tf("vpKab","Leitung",k.kabRoh,{form:true,ph:k.p3?"NYM-J 5×2,5":"NYM-J 3×1,5"})}
      ${vpLeitungHinweis(k)}${vpLeitungWahl(k)}
      <div class="vp-2">${tf("vpM","Länge",k.m!=null?String(k.m).replace(".",","):"",{form:true,im:"decimal",sfx:"m",ph:"unbekannt"})}${tf("vpW","Kabel-BMK",k.vp.w||"",{form:true,ph:k.wAuto})}</div>
      ${k.m!=null?`<div class="vpi-wert"><span>Spannungsfall ΔU bei ${k.In?String(k.In).replace(".",",")+" A":"In"}</span><b>${k.du?String(k.du).replace(".",",")+" %":"–"}</b></div>`:""}`;
    const anschluss=`${k.p3?"":`<div class="lbl">Phase</div>${seg("vpPh",k.vp.ph||"",[["",`Auto ${k.phAuto}`],["L1","L1"],["L2","L2"],["L3","L3"]])}`}
      ${tf("vpLeiste","Klemmleiste",k.vp.leiste||"",{form:true,ph:k.leisteAuto})}
      <div class="vpi-wert"><span>Klemmen ${esc(k.leiste)}</span><b>${esc(kl.join(" · "))}</b></div>${k.reserve?`<div class="vpi-wert"><span>Reserveadern</span><b>${k.reserve}</b></div>`:""}`;
    const sym=vpSymKatalog({akt:k.vp.sym||"",auto:k.symAuto,attr:v=>`data-act="vpSym" data-v="${v}"`});
    const symT=(VP_SYM.find(x=>x[0]===(k.vp.sym||""))||[])[1]||"";
    return vpPKopf("pwVt",`${esc(k.kz)} <span>${esc(k.bez||"Stromkreis")}</span>`,`Abgang ${i+1} von ${n}`,akt)+`<div class="vpa-pi">
      <div class="vpi-chips"><span>${esc(k.schutz||"ohne Absicherung")}</span><span>${k.p3?"3-polig":"1-polig"}</span>${k.rcdKz?`<span>hinter ${esc(k.rcdKz)}</span>`:""}${k.rcbo?"<span>FI/LS</span>":""}${k.funk?`<span>${esc(k.funk.join(" "))}</span>`:""}</div>
      ${fehlt.length?`<p class="vpi-hinw">${icon("warn")}<span>Es fehlt noch: ${esc(fehlt.join(" und "))}</span></p>`:""}
      <fieldset class="vp-fs vpi-fs" ${dis}>
      ${vpSek("abg-beschr","Beschriftung",`<div class="vp-2">${tf("vpWas","Was",k.was||"",{form:true,list:"dl-vpwas",ph:"z. B. Steckdosen"})}${tf("vpWo","Wo",k.vp.t2||k.wo||"",{form:true,ph:"z. B. Küche rechts"})}</div>${typeof datalist==="function"&&typeof LEG_WAS_VOR!=="undefined"?datalist("dl-vpwas",LEG_WAS_VOR):""}${!k.teilSicher&&k.was?`<p class="vpi-klein">„${esc(k.was)}“ ist aus dem Symbol geraten – bitte prüfen.</p>`:""}<p class="vpi-klein">Im Plan steht „Was“ fett in der ersten Zeile, „Wo“ in der zweiten – wie in hagerCAD. In der Legende stehen beide hintereinander.</p>`+(typeof ipSymFuer==="function"&&ipSymFuer(k.id).length?`<div class="vpi-wert"><span>Im Installationsplan</span><b>${ipSymFuer(k.id).length} Symbol${ipSymFuer(k.id).length===1?"":"e"}</b></div>`:""),{info:k.vp.t2||k.t2Auto||""})}
      ${vpSek("abg-schutz","Absicherung",vpAbsWahl(k)+`<div class="lbl">Gerät</div><button type="button" class="vpw-akt vgk-gb" data-act="vpkAuf" data-id="${esc(k.id)}" ${dis}>${icon("vpkKat")}<span>${esc(k.gerat||"Aus dem Gerätekatalog wählen")}</span></button>`,{zu:true,info:`${k.schutz||"–"}${k.p3?" · 3-polig":""}${k.gerat?" · "+k.gerat:""}`})}
      ${vpSek("abg-leiter","Leiter",vpLeiterWahl(k),{info:vpLeiterTxt(k)})}
      ${vpSek("abg-zus","Zusatzadern",vpZusWahl(k),{zu:!(k.zus||[]).length,info:vpZusTxt(k)})}
      ${vpSek("abg-leitung","Leitung",leitung,{info:[k.kabRoh,k.m!=null&&String(k.m).replace(".",",")+" m"].filter(Boolean).join(" · ")})}
      ${vpSek("abg-anschluss","Anschluss",anschluss,{info:[k.p3?"":(k.vp.ph||k.phAuto),k.leiste].filter(Boolean).join(" · ")})}
      ${vpSek("abg-symbol","Betriebsmittel-Symbol",(k.sym==="uv"&&typeof vpUvWahl==="function"?vpUvWahl(k):"")+sym,{zu:k.sym!=="uv",info:symT})}
      </fieldset>
      ${typeof vaAbgangTeil==="function"?vpSek("abg-akt","KNX-Aktor",vaAbgangTeil(k,darf),{zu:!k.akt,info:k.akt?`${k.akt.bmk} · Kanal ${k.akt.kanal}`:k.aktFehlt?"Kanal fehlt":"keiner"}):""}
      ${vpSek("abg-steuer","Schaltung und Leitungen",vsAbgangTeil(k,darf),{zu:!k.kontakte.length,info:k.ueber&&!k.ueber.akt?`über ${k.ueber.bmk}`:k.kontakte.length?`über ${k.kontakte.map(c=>c.bmk).join(", ")}`:(+k.vp.kabel>1?`${k.vp.kabel} Leitungen`:"direkt")})}
      ${vpSek("abg-hinweis","Hinweis",`<div class="tf fl"><textarea data-vs="hw" ${dis} placeholder="z. B. Licht Uhr = Außenuhr über dem Eingang">${esc(k.vp.hinweis||"")}</textarea><label>Hinweis zum Abgang</label></div><p class="meta vs-kth">Steht im Plan auf dem Blatt „Hinweise“.</p>`,{zu:!k.hinweis,info:k.hinweis?"vorhanden":"keiner"})}
      ${darf?`<div class="vpw-aktionen"><button type="button" class="vpw-akt" data-act="vpAbgNeu" data-v="vor" title="Neuen Abgang links davon einfügen">${icon("add")}<span>Davor einfügen</span></button><button type="button" class="vpw-akt" data-act="vpAbgNeu" data-v="nach" title="Neuen Abgang rechts davon einfügen">${icon("add")}<span>Dahinter einfügen</span></button>
        <button type="button" class="vpw-akt" data-act="vpAbgSchieb" data-v="-1" ${i>0?"":"disabled"}><span class="dreh">${icon("chev")}</span><span>Nach links</span></button><button type="button" class="vpw-akt" data-act="vpAbgSchieb" data-v="1" ${i<n-1?"":"disabled"}>${icon("chev")}<span>Nach rechts</span></button>
        <button type="button" class="vpw-akt" data-act="vpZumVt">${icon("pwVt")}<span>In der Legende</span></button><button type="button" class="vpw-akt weg" data-act="vpAbgWeg">${icon("vpwLoeschen")}<span>Löschen</span></button></div>`:`<div class="vpi-fuss"><button type="button" class="btn-text vp-zumvt" data-act="vpZumVt">${icon("pwVt")}In der Legende öffnen</button></div>`}</div>`; }
  const P=M.v.vplan||{}, off=vpOffenL(M), nB=(VP.S||[]).indexOf(B)+1;
  const PR=typeof vpPruef==="function"?vpPruef(M):[], prW=PR.filter(p=>p.lvl==="warn").length;
  const status=!M.kreise.length?"":PR.length?`<button type="button" class="vpi-status${prW?" warn":""}" data-act="vpPruefAuf" title="Prüfbericht öffnen">${icon(prW?"warn":"info")}<span><b>${prW?`${prW} Warnung${prW===1?"":"en"}`:"Keine Warnungen"}${PR.length-prW?` · ${PR.length-prW} Hinweis${PR.length-prW===1?"":"e"}`:""}</b><small>Prüfbericht öffnen – Sprung zur betroffenen Stelle</small></span>${icon("chev")}</button>`:off.length?`<button type="button" class="vpi-status warn" data-act="vpOffen" title="Zum nächsten unvollständigen Abgang springen">${icon("warn")}<span><b>${off.length} von ${M.kreise.length} Abgängen ohne Leitung</b><small>Zum nächsten springen – die Länge ist freiwillig</small></span>${icon("chev")}</button>`
    :`<div class="vpi-status">${icon("info")}<span><b>Alle ${M.kreise.length} Abgänge haben eine Leitung</b><small>${M.kreise.filter(k=>k.m==null).length?`${M.kreise.filter(k=>k.m==null).length} ohne Länge – bleibt im Plan frei`:"Längen sind überall eingetragen"}</small></span></div>`;
  const ang=`<fieldset class="vp-fs" ${dis}><div class="vp-2">${tf("vpNr","Plan-Nr.",P.nr||"",{form:true,ph:"IRR-2026-0148"})}${tf("vpIdx","Index",P.index||"",{form:true,ph:"0"})}</div>
    <div class="vp-2">${tf("vpAnl","Anlage (=)",P.anl||"",{form:true,ph:"="})}${tf("vpOrt","Ort (+)",P.ort||"",{form:true,ph:`+${M.v.name||"UV"}`})}</div>
    <div class="vp-2">${tf("vpAng","Angebot",P.angebot||"",{form:true})}${tf("vpBest","Bestätigt",P.best||"",{form:true})}</div></fieldset>`;
  const vt=`<dl class="vpi-dl"><dt>Kunde</dt><dd>${esc(M.D.kunde||"–")}</dd><dt>Verteiler</dt><dd>${esc(M.v.name||"–")}</dd><dt>Netz</dt><dd>${esc(M.D.netz||"–")}</dd><dt>Stand</dt><dd>${esc(M.D.datum||"–")}</dd>
    <dt>Abgänge</dt><dd>${M.kreise.length}</dd><dt>RCD</dt><dd>${M.gruppen.filter(g=>g.rcd).length}</dd></dl>
    <div class="vpi-akt"><button type="button" class="btn-text vp-zumvt" data-act="vpZumVt">${icon("pwVt")}Legende öffnen</button>${M.v.hagerPdf?`<button type="button" class="btn-text vp-zumvt" data-act="dateiOeffnen" data-id="${esc(M.v.hagerPdf)}">${icon("doc")}HagerCAD-Original</button>`:""}</div>`;
  return vpPKopf(vpBlattIc(B.art),`Blatt ${nB} <span>${esc(B.titel)}</span>`,B.unter&&B.art!=="deck"?B.unter:"",`<span class="vpi-n">${nB} / ${(VP.S||[]).length}</span>`)+`<div class="vpa-pi">${status}
    ${vpSek("plan-esp","Einspeisung",`<p class="vpi-klein vpi-esp">${esc(M.esp&&M.esp.q?vpEspText(M.esp):"Noch nicht angegeben – woher der Verteiler gespeist wird, steht dann im Plan und im Strangschema.")}</p>${darf?`<button type="button" class="vpw-akt vpi-espk" data-act="vpEsp">${icon("vpEsp")}<span>Einspeisung festlegen</span></button>`:""}
      <fieldset class="vp-fs" ${dis}>${tf("vpEinsp","Text im Plan (statt automatisch)",P.einsp||"",{form:true,ph:"leer = aus den Angaben"})}</fieldset>`,{info:M.esp&&M.esp.q?((VP_ESPQ.find(x=>x[0]===M.esp.q)||[])[1]||""):"offen"})}
    ${vpSek("plan-ang","Planangaben",ang,{zu:true,info:[P.nr,`Index ${P.index||"0"}`].filter(Boolean).join(" · ")})}
    ${typeof vaListe==="function"?vpSek("plan-akt","KNX-Aktoren",vaListe(M,darf),{info:(M.aktoren||[]).length?String(M.aktoren.length):"keine"}):""}
    ${vpSek("plan-strg","Steuerungen",vsListe(M,darf).replace('<div class="lbl">Steuerungen</div>',""),{info:M.strg.length?String(M.strg.length):"keine"})}
    ${vpSek("plan-vt","Verteiler",vt,{zu:true,info:M.D.kunde||""})}</div>`; }
/* Abgänge der Reihe nach durchgehen: Auswahl wechseln, Blatt mit dem Abgang zeigen, Abgang in den Blick holen */
function vpAbgZeigen(id){ if(!id) return; VP.sel=id; VP.selP=null; VP.panel=true; VP.zeigen=id; const S=VP.S||[], j=S.findIndex(y=>y.art==="hs"&&y.svg.includes(`data-vpk="${id}"`)); if(j>=0) nav.b=j; render(); }
function vpAbgang(d){ const K=(VP.M&&VP.M.kreise)||[]; if(!K.length) return; const i=K.findIndex(k=>k.id===VP.sel), n=i<0?(d>0?0:K.length-1):Math.max(0,Math.min(K.length-1,i+d)); vpAbgZeigen(K[n].id); }
function vpNaechsterOffen(){ const M=VP.M; if(!M) return; const O=vpOffenL(M); if(!O.length){ toast("Alle Abgänge haben eine Leitung"); return; }
  const i=M.kreise.findIndex(k=>k.id===VP.sel), nach=O.find(k=>M.kreise.indexOf(k)>i)||O[0]; vpAbgZeigen(nach.id); }
/* ---- Kamera: Blatt verschieben (Ziehen) und zoomen (Mausrad, zwei Finger, Plus/Minus) wie in einem CAD-Programm ---- */
const VP_BW=1600, VP_BH=VP_BW*297/420;
/* Während des Ziehens/Zoomens wird nur per CSS skaliert (flüssig); kurz danach wird die Breite neu gesetzt, damit das SVG gestochen scharf neu zeichnet */
let VP_SCHARF=0;
function vpTrans(scharf){ const el=document.getElementById("vpBlatt"); if(!el||!VP.cam) return; const c=VP.cam;
  if(scharf||!c.bake) c.bake=c.z; el.style.width=Math.round(VP_BW*c.bake)+"px"; el.style.transform=`translate(${c.tx}px,${c.ty}px) scale(${c.z/c.bake})`;
  if(!scharf&&c.z!==c.bake){ clearTimeout(VP_SCHARF); VP_SCHARF=setTimeout(()=>vpTrans(true),160); }
  const pz=Math.round(c.z/c.z0*100)+" %"; ["vpZp","vpaZoom"].forEach(id=>{ const el2=document.getElementById(id); if(el2) el2.textContent=pz; }); const zr=document.getElementById("vpZr"); if(zr&&document.activeElement!==zr) zr.value=String(Math.round(c.z/c.z0*100)); }
function vpFit(){ const b=document.getElementById("vpB"); if(!b) return; const r=b.getBoundingClientRect(), pl=document.querySelector(".vpp")?76:0;
  /* iPad: schwebende Leisten oben (Optionen) und unten (Blatt) nicht über das Blatt legen */ const ob=document.querySelector(".vpad-opt,.vpad-undo")?60:0, un=document.querySelector(".vpad-seiten")?60:0;
  const z=Math.max(.05,Math.min((r.width-28-pl)/VP_BW,(r.height-28-ob-un)/VP_BH));
  VP.cam={z,z0:z,bake:z,tx:pl+(r.width-pl-VP_BW*z)/2,ty:ob+(r.height-ob-un-VP_BH*z)/2,key:(document.getElementById("vpBlatt")||{}).dataset?.key}; vpTrans(true); }
function vpZoomUm(f,cx,cy){ const b=document.getElementById("vpB"); if(!b||!VP.cam) return; const r=b.getBoundingClientRect(); if(cx==null){ cx=r.width/2; cy=r.height/2; }
  const c=VP.cam, z=Math.max(c.z0*.4,Math.min(c.z0*12,c.z*f)), k=z/c.z; c.tx=cx-(cx-c.tx)*k; c.ty=cy-(cy-c.ty)*k; c.z=z; vpTrans(); }
function vpMount(){ if(typeof vptMount==="function") vptMount(); const el=document.getElementById("vpBlatt"); if(!el) return;
  if(!VP.cam||VP.cam.key!==el.dataset.key) vpFit(); else vpTrans(true);
  /* gewählten Abgang in den Blick holen, wenn er außerhalb der sichtbaren Fläche liegt */
  if(VP.zeigen){ const id=VP.zeigen; VP.zeigen=null; const h=el.querySelector(`[data-vpk="${id}"]`), b=document.getElementById("vpB"); if(h&&b&&VP.cam){ const r=h.getBoundingClientRect(), s=b.getBoundingClientRect();
    if(r.left<s.left+20||r.right>s.right-20||r.top<s.top+20||r.bottom>s.bottom-20){ VP.cam.tx+=(s.left+s.width/2)-(r.left+r.width/2); VP.cam.ty+=(s.top+s.height/2)-(r.top+r.height/2); vpTrans(true); } } }
  const t=document.querySelector("#vpTabs [aria-current]"); if(t) t.scrollIntoView({block:"nearest",inline:"nearest"}); }
addEventListener("resize",()=>{ if(nav&&nav.v==="vplan") vpFit(); });
const VP_PTR=new Map(); let VP_ZIEH=null;
/* Mausrad zoomt (wie in CAD), Touchpad: zwei Finger verschieben, Fingerspreizen zoomt (kommt als Strg+Rad), Umschalt+Rad schiebt seitlich */
const vpTouchpad=e=>e.deltaMode===0&&(Math.abs(e.deltaX)>.5||(Math.abs(e.deltaY)<40&&Math.abs(e.deltaY)%1!==0)||(Math.abs(e.deltaY)%100!==0&&Math.abs(e.deltaY)%120!==0&&Math.abs(e.deltaY)<100));
document.addEventListener("wheel",e=>{ const mb=e.target.closest&&e.target.closest(".vpo-band, #vpTabs"); if(mb&&mb.scrollWidth>mb.clientWidth&&!e.shiftKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){ e.preventDefault(); mb.scrollLeft+=e.deltaY; return; } if(nav.v!=="vplan") return; const b=e.target.closest&&e.target.closest("#vpB"); if(!b||!VP.cam) return; e.preventDefault();
  const r=b.getBoundingClientRect(), dy=e.deltaMode===1?e.deltaY*16:e.deltaY, dx=e.deltaMode===1?e.deltaX*16:e.deltaX;
  if(e.ctrlKey){ vpZoomUm(Math.exp(-dy*.012),e.clientX-r.left,e.clientY-r.top); return; }
  const schieben=VP.rad==="schieben"||(VP.rad!=="zoom"&&vpTouchpad(e))||e.shiftKey;
  if(schieben){ VP.cam.tx-=e.shiftKey&&!dx?dy:dx; VP.cam.ty-=e.shiftKey&&!dx?0:dy; vpTrans(); return; }
  vpZoomUm(Math.exp(-dy*.0016),e.clientX-r.left,e.clientY-r.top); },{passive:false});
document.addEventListener("pointerdown",e=>{ if(nav.v!=="vplan"||!VP.cam) return; const b=e.target.closest&&e.target.closest("#vpB"); if(!b) return;
  VP_PTR.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(VP_PTR.size===2){ if(VP_ZUG){ VP_ZUG.pl.remove(); VP_ZUG=null; } const [p1,p2]=[...VP_PTR.values()]; VP_ZIEH={pinch:true,d:Math.hypot(p1.x-p2.x,p1.y-p2.y),m:[(p1.x+p2.x)/2,(p1.y+p2.y)/2],zog:true}; return; }
  if(VP.werk==="hand"&&e.button===0&&(e.shiftKey||e.target.closest("[data-vpn],[data-vph]"))) return;
  const frei=VP.werk==="hand"||VP.leertaste||(e.pointerType==="touch"&&VP.stiftDa)||e.button===1||(e.pointerType==="mouse"&&e.buttons===4); if(!frei) return;
  VP_ZIEH={x:e.clientX,y:e.clientY,tx:VP.cam.tx,ty:VP.cam.ty,zog:false,id:e.pointerId}; if(e.button===1) e.preventDefault(); },true);
document.addEventListener("pointermove",e=>{ if(!VP_ZIEH||!VP.cam) return; if(VP_PTR.has(e.pointerId)) VP_PTR.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const b=document.getElementById("vpB"); if(!b) return; const r=b.getBoundingClientRect();
  if(VP_ZIEH.pinch){ if(VP_PTR.size<2) return; const [p1,p2]=[...VP_PTR.values()], d=Math.hypot(p1.x-p2.x,p1.y-p2.y), m=[(p1.x+p2.x)/2,(p1.y+p2.y)/2];
    VP.cam.tx+=m[0]-VP_ZIEH.m[0]; VP.cam.ty+=m[1]-VP_ZIEH.m[1]; vpZoomUm(d/(VP_ZIEH.d||d),m[0]-r.left,m[1]-r.top); VP_ZIEH.d=d; VP_ZIEH.m=m; return; }
  if(e.pointerId!==VP_ZIEH.id) return; const dx=e.clientX-VP_ZIEH.x, dy=e.clientY-VP_ZIEH.y;
  if(!VP_ZIEH.zog&&Math.hypot(dx,dy)<5) return; if(!VP_ZIEH.zog){ VP_ZIEH.zog=true; b.classList.add("zieht"); }
  VP.cam.tx=VP_ZIEH.tx+dx; VP.cam.ty=VP_ZIEH.ty+dy; vpTrans(); });
const vpLos=e=>{ VP_PTR.delete(e.pointerId); if(!VP_ZIEH) return; if(VP_ZIEH.pinch&&VP_PTR.size) return; if(VP_ZIEH.zog) VP.zog=Date.now(); VP_ZIEH=null; document.getElementById("vpB")?.classList.remove("zieht"); };
document.addEventListener("pointerup",vpLos); document.addEventListener("pointercancel",vpLos);
/* Tastenkürzel der Arbeitsfläche – wie in einem CAD-Programm: Buchstaben für Werkzeuge, Pfeile für Abgänge, Bild ↑/↓ für Blätter */
const vpWerkz=w=>{ if(VP.werk===w) return; VP.werk=w; render(); };
function vpNotizZurueck(){ const E=pnEintraege(vpNotizId(vpBlattKey())).filter(x=>ME.admin||darfLoeschen(x)); const x=E[E.length-1]; if(!x){ toast("Keine Notiz auf diesem Blatt"); return; } x.deleted=true; saveRec("planeintraege",x); render(); }
addEventListener("keydown",e=>{ if(nav.v!=="vplan"||!$("#dlg").hidden||!$("#menu").hidden) return; if(e.key==="Escape"&&VP.escZu){ VP.escZu=false; return; } const k=e.key, strg=e.ctrlKey||e.metaKey, feld=document.activeElement?.matches?.("input,textarea,select");
  if(strg&&!e.shiftKey&&(k==="k"||k==="K"||k==="f"||k==="F")){ const i=document.getElementById("vpSuche"); if(i){ e.preventDefault(); i.focus(); i.select(); } return; }
  if(strg&&(k==="p"||k==="P")){ e.preventDefault(); if(!document.querySelector("#dlg:not([hidden]) [data-act=vpDruckOk]")) vpDruckDlg(); return; }
  if(strg&&k==="F1"){ e.preventDefault(); vpBandSetz(VP.band==="aus"?(VP.bandVor||"voll"):"aus"); return; }
  if(k==="F4"){ e.preventDefault(); VP.panel=!VP.panel; render(); vpFit(); return; }
  if(k==="F7"){ e.preventDefault(); const o=VP_ANS_OPT.map(x=>x[0]); vptAnsSetz(o[(o.indexOf(VP.ans)+1)%o.length]); return; }
  if(k==="F1"){ e.preventDefault(); vpHilfe(); return; }
  if(feld) return;
  if(strg&&(k==="z"||k==="Z")&&!e.shiftKey){ e.preventDefault(); if(vpDarf()) vpRueckgaengig(); return; }
  if(strg&&((k==="y"||k==="Y")||((k==="z"||k==="Z")&&e.shiftKey))){ e.preventDefault(); if(vpDarf()) vpWiederholen(); return; }
  if(strg||e.altKey) return;
  if(k==="Escape"){ e.preventDefault(); if(VP.menu){ VP.menu=null; render(); return; } if(VP.sel||VP.selP){ VP.sel=null; VP.selP=null; render(); return; } if(VP.werk!=="hand"){ VP.werk="hand"; render(); return; } return; }
  if(k==="+"||k==="=") vpZoomUm(1.25); else if(k==="-") vpZoomUm(.8); else if(k==="0") vpFit();
  else if(k==="1"){ if(VP.cam) vpZoomUm((420*96/25.4/VP_BW)/VP.cam.z); }
  else if(/^[vVhH]$/.test(k)) vpWerkz("hand"); else if(/^[sS]$/.test(k)&&vpDarf()) vpWerkz("stift"); else if(/^[tT]$/.test(k)&&vpDarf()) vpWerkz("text");
  else if(/^[nN]$/.test(k)&&vpDarf()&&typeof vsNeuDlg==="function"){ e.preventDefault(); vsNeuDlg(); }
  else if(k==="ArrowRight"||k==="ArrowLeft"){ if(VP.sel||(VP.S&&VP.S[+nav.b||0]&&VP.S[+nav.b||0].art==="hs")){ e.preventDefault(); vpAbgang(k==="ArrowRight"?1:-1); } }
  else if(k==="PageDown"||k==="PageUp"||k==="Home"||k==="End"){ e.preventDefault(); const n=(VP.S||[]).length, c=+nav.b||0, b=k==="Home"?0:k==="End"?n-1:Math.max(0,Math.min(n-1,c+(k==="PageDown"?1:-1))); if(b!==c){ nav.b=b; VP.sel=null; VP.selP=null; render(); } } });
function vpSk(id){ const g=vtGeb(nav.g), s=g&&g.stromkreise.find(x=>x.id===id); return s?{g,s}:null; }
function vpSetzSk(feld,wert){ if(!vpDarfAbg()) return; const r=vpSk(VP.sel); if(!r) return; const {g,s}=r; wert=String(wert??"").trim();
  if(feld==="leitung"){ if(wert) s.leitung=wert; else delete s.leitung; }
  else if(feld==="laenge"){ const n=parseFloat(wert.replace(",",".")); if(n>=0) s.laenge=n; else delete s.laenge; }
  else { s.vp=s.vp||{}; if(wert) s.vp[feld]=wert; else delete s.vp[feld]; if(!Object.keys(s.vp).length) delete s.vp; }
  ecGebSpeichern(g); render(); }
function vpSetzPlan(feld,wert){ if(!vpDarfAbg()) return; const g=vtGeb(nav.g), v=g&&g.verteiler.find(x=>x.id===nav.id); if(!v) return; wert=String(wert??"").trim();
  v.vplan=v.vplan||{}; if(wert) v.vplan[feld]=wert; else delete v.vplan[feld]; if(!Object.keys(v.vplan).length) delete v.vplan; v.updated=Date.now(); ecGebSpeichern(g); render(); }
const VP_FELD={f_vpBez:["lg","bez"],f_vpT2:["sk","t2"],f_vpWas:["lt","was"],f_vpWo:["lt","wo"],f_vpKab:["sk","leitung"],f_vpM:["sk","laenge"],f_vpW:["sk","w"],f_vpLeiste:["sk","leiste"],f_vpNr:["pl","nr"],f_vpIdx:["pl","index"],f_vpAnl:["pl","anl"],f_vpOrt:["pl","ort"],f_vpEinsp:["pl","einsp"],f_vpAng:["pl","angebot"],f_vpBest:["pl","best"]};
/* Was / Wo am Abgang: in die Legende schreiben; „Wo“ ersetzt eine alte zweite Zeile (vp.t2) */
function vpSetzTeil(id,feld,wert){ if(!vpDarfAbg()||typeof legTeile!=="function") return; const L=vtL(nav.g,nav.id); if(!L) return; const e=(L.eintraege||[]).find(x=>x.id===id); if(!e) return;
  const k=VP.M&&VP.M.kreise.find(x=>x.id===id), T=legTeile(e,k&&k.sym); if(T.mehrere){ toast("An diesem Automaten hängt mehreres – bitte unter „Stromkreise“ ändern"); render(); return; } const was=feld==="was"?wert:(T.was||(k&&k.was)||""), wo=feld==="wo"?wert:(k&&k.vp&&k.vp.t2)||T.wo;
  legTeileSetzen(e,was,wo); const r=vpSk(id); if(r&&r.s.vp&&r.s.vp.t2!=null){ delete r.s.vp.t2; if(!Object.keys(r.s.vp).length) delete r.s.vp; ecGebSpeichern(r.g); } vtSchreiben(L); render(); }
document.addEventListener("change",e=>{ const f=e.target&&VP_FELD[e.target.id]; if(!f||nav.v!=="vplan") return; if(f[0]==="lg"){ if(VP.sel) vpSetzBez(VP.sel,e.target.value); return; } if(f[0]==="lt"){ if(VP.sel) vpSetzTeil(VP.sel,f[1],String(e.target.value||"").trim()); return; } (f[0]==="sk"?vpSetzSk:vpSetzPlan)(f[1],e.target.value); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&VP_FELD[e.target.id]&&nav.v==="vplan"){ e.preventDefault(); e.target.blur(); } });

/* ---- Zeichnen auf dem Blatt (Stift, Text) ---- */
/* Seit 02.12.2026 liegt der Blattinhalt in einer skalierten Gruppe (Rahmen bis an den Papierrand) – Koordinaten immer in der Gruppe rechnen */
const vpCTM=svg=>((svg&&svg.querySelector("g.vp-rm"))||svg).getScreenCTM();
function vpPunkt(ev){ const svg=document.querySelector("#vpBlatt svg"); if(!svg) return null; const m=vpCTM(svg); if(!m) return null; const p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(m.inverse()); return [+p.x.toFixed(1),+p.y.toFixed(1)]; }
const vpBlattKey=()=>{ const S=VP.S||[]; const b=S[Math.max(0,Math.min(+nav.b||0,S.length-1))]; return b?b.key:"deck"; };
function vpNotiz(o){ if(!vpDarfTyp(o&&o.typ)) return; const r={id:uid(),planId:vpNotizId(vpBlattKey()),gw:"strom",...o}; saveRec("planeintraege",r,true); render(); }
let VP_ZUG=null;   /* Zeichnen: siehe vp-werkzeuge.js */
let VP_TXT=null;
function vpTextDlg(p){ VP_TXT=p; dialog("Text auf dem Blatt",`<div class="fg1">${tf("vpTx","Text","",{form:true,ph:"z. B. Leitung geändert 12/2026"})}</div>`,
  `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="vpTextOk">Einfügen</button>`); setTimeout(()=>document.getElementById("f_vpTx")?.focus(),60); }

/* ---- Drucken: alle Blätter A3 quer, ohne Auswahl ---- */
function vpDruckWeg(){ document.getElementById("vpDruck")?.remove(); document.getElementById("vpDruckSeite")?.remove(); document.body.classList.remove("vp-druckt"); }
/* 02.12.2026 (Max): Ansicht pro Person merken (Profil, also auf allen Geräten; ohne Anmeldung auf diesem Gerät)
   und vor dem Drucken fragen: farbig oder schwarz-weiß. Vorauswahl = zuletzt gedruckt, sonst wie die Ansicht. */
const VP_ANS_K="irrgang_vp_ansicht";
function vpAnsicht(k,std){ try{ const p=typeof profilVon==="function"&&typeof ME!=="undefined"?profilVon(ME.mail):null; if(p&&p.ansicht&&p.ansicht[k]!=null) return p.ansicht[k]; }catch(x){}
  try{ const o=JSON.parse(localStorage.getItem(VP_ANS_K)||"{}"); if(o[k]!=null) return o[k]; }catch(x){} return std; }
function vpAnsichtSetz(k,v){ try{ const o=JSON.parse(localStorage.getItem(VP_ANS_K)||"{}"); o[k]=v; localStorage.setItem(VP_ANS_K,JSON.stringify(o)); }catch(x){}
  try{ const id=String((typeof ME!=="undefined"&&ME.mail)||"").toLowerCase(); if(!id||!DB.profile) return; const alt=DB.profile.get(id); if(alt&&alt.ansicht&&alt.ansicht[k]===v) return;
    const r=alt||{id}; r.ansicht=Object.assign({},r.ansicht||{},{[k]:v}); saveRec("profile",r,!alt); }catch(x){ console.warn(x); } }
let VP_DRUCK=null;
function vpDruckDlg(){ const M=vpModell(nav.g,nav.id); if(!M) return; VP_DRUCK=!!vpAnsicht("vpDruckFarbe",VP.farbe); const n=(VP.S||[]).length;
  const bild=f=>`<svg viewBox="0 0 120 64" class="vpd-bild" aria-hidden="true"><rect width="120" height="64" rx="6" fill="#fff"/>${[["#8B5A2B","0"],["#1B1F24","0"],["#8A8F96","0"],[f?"#1AA0DC":"#1B1F24","11 2 2.5 2"],[f?"#2E9E44":"#1B1F24","13 2 1 2"]].map(([c,d],i)=>`<line x1="12" x2="108" y1="${12+i*10}" y2="${12+i*10}" stroke="${f?c:"#1B1F24"}" stroke-width="${i===4&&f?2.4:1.6}" stroke-dasharray="${f||i>2?d:"0"}"/>${i===4&&f?`<line x1="12" x2="108" y1="${12+i*10}" y2="${12+i*10}" stroke="#F2C500" stroke-width="2.4" stroke-dasharray="5 5"/>`:""}`).join("")}</svg>`;
  const k=(v,t,u)=>`<button type="button" class="vpd-k" data-act="vpDruckArt" data-v="${v}" aria-pressed="${VP_DRUCK===(v==="f")}">${bild(v==="f")}<b>${t}</b><small>${u}</small></button>`;
  dialog("Drucken",`<div class="vpd-wahl">${k("f","Farbig","Aderfarben wie hagerCAD – N blau, PE grün-gelb")}${k("s","Schwarz-Weiß","Für Kopierer und Schwarzweißdrucker – N Strich-Strich, PE Strich-Punkt wie hagerCAD")}</div>
    <p class="meta vpd-info">${n?`${n} Blätter · `:""}A3 quer · Im nächsten Fenster Drucker wählen oder „Als PDF speichern“.</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="vpDruckOk">${icon("druck")}Weiter zum Drucken</button>`); }
function vpDrucken(farbe){ const M=vpModell(nav.g,nav.id); if(!M) return; vpDruckWeg(); if(typeof farbe!=="boolean") farbe=VP.farbe;
  const S=VPG.satz(M,{farbe,notiz:vpNotizSvg}), box=document.createElement("div"); box.id="vpDruck";
  box.innerHTML=S.map(x=>`<div class="vp-dseite">${x.svg}</div>`).join("");
  const st=document.createElement("style"); st.id="vpDruckSeite";
  st.textContent=`@page{size:420mm 297mm;margin:0}@media print{html,body{width:420mm!important;height:auto!important;min-height:0!important;overflow:visible!important;background:#fff!important}body.vp-druckt>*:not(#vpDruck){display:none!important}body.vp-druckt #vpDruck{display:block!important}.vp-dseite{width:420mm;height:297mm;break-after:page;page-break-after:always;overflow:hidden}.vp-dseite:last-child{break-after:auto;page-break-after:auto}.vp-dseite svg{display:block;width:420mm;height:297mm}}`;
  document.head.appendChild(st); document.body.appendChild(box); document.body.classList.add("vp-druckt");
  document.title=`Verteilerplan ${M.v.name||""} ${M.D.kunde||""}`.trim();
  setTimeout(()=>{ window.print(); setTimeout(()=>addEventListener("pointerdown",()=>{ vpDruckWeg(); document.title=document.title.replace(/^Verteilerplan.*$/,"Gebäudetechnik"); },{once:true,capture:true}),1500); },80); }

document.addEventListener("click",e=>{ if(nav.v==="vplan"&&VP.zog&&Date.now()-VP.zog<400&&e.target.closest&&e.target.closest("#vpB")){ VP.zog=0; e.preventDefault(); e.stopPropagation(); return; }
  if(nav.v==="vplan"&&VP.werk!=="hand"&&e.target.closest&&e.target.closest("#vpBlatt svg")) return;
  if(nav.v==="vplan"&&VP.werk==="hand"){ const h=e.target.closest&&e.target.closest("[data-vpk]"); if(h){ e.preventDefault(); e.stopPropagation(); VP.nsel.clear(); if(e.shiftKey||e.ctrlKey||e.metaKey){ if(VP.sel) VP.msel.add(VP.sel); const id=h.dataset.vpk; if(VP.msel.has(id)) VP.msel.delete(id); else VP.msel.add(id); VP.sel=VP.msel.size===1?[...VP.msel][0]:null; if(VP.msel.size<2) VP.msel.clear(); VP.panel=true; render(); return; } VP.msel.clear(); VP.sel=VP.sel===h.dataset.vpk?null:h.dataset.vpk; if(VP.sel) VP.panel=true; render(); return; }
    const hp=e.target.closest&&e.target.closest("[data-vpp]"); if(hp){ e.preventDefault(); e.stopPropagation(); VP.sel=null; VP.selP=VP.selP===hp.dataset.vpp?null:hp.dataset.vpp; if(VP.selP) VP.panel=true; render(); return; } }
  const b=e.target.closest&&e.target.closest('[data-act^="vp"]'); if(!b) return; const a=b.dataset.act; if(!/^vp[A-Z]/.test(a)) return;
  e.stopPropagation(); e.preventDefault();
  switch(a){
    case "vpAuf": VP.sel=null; VP.selP=null; VP.selS=null; VP.werk="hand"; VP.z=1;
      if(!PW_PROG&&pwProgrammGewuenscht()&&vpFensterAuf(b.dataset.g,b.dataset.id)) return;
      go({v:"vplan",g:b.dataset.g,id:b.dataset.id,b:0,zur:nav.v==="pw"?{v:"pw",k:"vt",kunde:nav.kunde||"",s:nav.s||""}:{...nav}}); return;
    case "vpAnleitung": go({v:"pw",k:"vt",s:"anleitung"}); return;
    case "vpBlatt": nav.b=+b.dataset.v||0; VP.sel=null; VP.selP=null; render(); return;
    case "vpFit": vpFit(); return;
    case "vpMenu": case "vpDatei": vpDateiMenue(b); return;
    case "vpRedo": vpWiederholen(); return;
    case "vpThema": if(typeof applyTheme==="function") applyTheme(b.dataset.v); render(); return;
    case "vpKonto": vpKontoMenue(b); return;
    case "vpReg": if(VP.band==="aus"){ VP.bandAuf=!(VP.bandAuf&&VP.tab===b.dataset.v); VP.tab=b.dataset.v; VP.menu=null; render(); return; } VP.tab=b.dataset.v; VP.menu=null; render(); return;
    case "vpFenster": try{ localStorage.setItem("irrgang_plaene_fenster","1"); }catch(x){} if(vpFensterAuf(nav.g,nav.id)) zurueck(); return;
    case "vpVoll": { const el=document.documentElement; if(document.fullscreenElement) document.exitFullscreen?.(); else el.requestFullscreen?.(); return; }
    case "vpZoom100": if(VP.cam) vpZoomUm((420*96/25.4/VP_BW)/VP.cam.z); return;   /* Originalgröße: 1 mm auf dem Blatt = 1 mm am Bildschirm */
    case "vpHilfe": vpHilfe(); return;
    case "vpPlanAng": VP.sel=null; VP.selP=null; VP.panel=true; render(); return;
    case "vpPanelTog": VP.panel=!VP.panel; render(); vpFit(); return;
    case "vpWerk": VP.werk=b.dataset.v; render(); return;
    case "vpFarbe": VP.farbe=b.dataset.v==="f"; vpAnsichtSetz("vpFarbe",VP.farbe); render(); return;
    case "vpDruckArt": VP_DRUCK=b.dataset.v==="f"; document.querySelectorAll('#dlg [data-act="vpDruckArt"]').forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===b.dataset.v))); return;
    case "vpDruckOk": { const f=!!VP_DRUCK; vpAnsichtSetz("vpDruckFarbe",f); closeOverlays(); setTimeout(()=>vpDrucken(f),60); return; }
    case "vpZoom": vpZoomUm(+b.dataset.v||1); return;
    case "vpSelWeg": VP.sel=null; render(); return;
    case "vpKabW": vpSetzSk("leitung",b.dataset.v); return;
    case "vpPh": vpSetzSk("ph",b.dataset.v); return;
    case "vpSym": vpSetzSk("sym",b.dataset.v); return;
    case "vpLeiter": vpSetzSk(b.dataset.f,b.dataset.v); return;
    case "vpZumVt": if(PW_PROG){ pwInApp({v:"vt",g:nav.g,id:nav.id}); return; } go({v:"vt",g:nav.g,id:nav.id}); return;
    case "vpDrucken": vpDruckDlg(); return;
    case "vpUndo": vpRueckgaengig(); return;
    case "vpBandTog": vpBandSetz(VP.band==="aus"?(VP.bandVor||"voll"):"aus"); return;
    case "vpBandModus": vpBandSetz(b.dataset.v||"voll"); return;
    case "vpAnsMenu": { const r=b.getBoundingClientRect(), w=b.dataset.v; let L=[];
      if(w==="rad") L=[["auto","Automatisch","Maus zoomt, Touchpad verschiebt"],["zoom","Rad zoomt","Mausrad und Touchpad zoomen"],["schieben","Rad verschiebt","Strg+Rad zoomt"]].map(([v,t,u])=>({t,ic:"vpwMaus",an:(VP.rad||"auto")===v,fn:()=>{ VP.rad=v; try{ localStorage.setItem("irrgang_vp_rad",v); }catch(x){} render(); }}));
      else if(w==="thema") L=[["light","Hell","vpwHell"],["dark","Dunkel","vpwDunkel"],["auto","Wie System","vpwAuto"]].map(([v,t,i])=>({t,ic:i,an:vpThemaJetzt()===v,fn:()=>{ if(typeof applyTheme==="function") applyTheme(v); render(); }}));
      else L=VP_BAND.map(([m,t,i])=>({t,ic:i,an:VP.band===m,kurz:m==="aus"?"Strg+F1":"",fn:()=>vpBandSetz(m)}));
      kontextMenu(r.left,r.bottom,L); return; }
    case "vpBandOpt": vpBandMenue(b); return;
    case "vpOffen": vpNaechsterOffen(); return;
    case "vpAbg": vpAbgang(+b.dataset.v||1); return;
    case "vpTextOk": { const t=String(formVals().vpTx||"").trim(); closeOverlays(); if(t&&VP_TXT) vpNotiz({typ:"text",x:VP_TXT[0],y:VP_TXT[1],text:t.slice(0,200)}); VP_TXT=null; return; }
  } },true);

/* Raster (02.12.2026, Max: Punkte lagen auf dem Text): als erstes in die Blattgruppe – liegt unter allem und im selben Koordinatensystem wie der Fang */
/* Max 02.12.2026: Pfeile der Blattleiste gedrückt halten = schnell durchblättern.
   Kurzer Klick bleibt ein Schritt. Ab 0,4 s Halten läuft es los und wird schneller; währenddessen werden nur Reiter und Blattbild
   getauscht (leicht), beim Loslassen wird das Blatt vollständig aufgebaut. */
(()=>{ let t=null, n=0, lief=false, rich=0, sperre=false;
  const B=()=>[...document.querySelectorAll('#vpTabs [data-act="vpBlatt"]')];
  const zeige=nb=>{ const S=VP.S||[]; B().forEach((x,i)=>{ if(i===nb) x.setAttribute("aria-current","true"); else x.removeAttribute("aria-current"); });
    const a=B()[nb]; if(a) a.scrollIntoView({block:"nearest",inline:"center"});
    const sf=document.querySelector(".vpa-sf0"); if(sf) sf.textContent=`Blatt ${nb+1} von ${S.length}`;
    const bl=document.getElementById("vpBlatt"); if(bl&&S[nb]){ bl.innerHTML=S[nb].svg; bl.dataset.key=S[nb].key; }
    document.querySelectorAll(".vpa-rp").forEach(p=>{ const vor=p.classList.contains("dreh"); p.disabled=vor?nb<=0:nb>=S.length-1; }); };
  const schritt=()=>{ const S=VP.S||[], alt=+nav.b||0, nb=Math.max(0,Math.min(S.length-1,alt+rich)); if(nb===alt){ t=null; return; }
    nav.b=nb; lief=true; n++; zeige(nb); t=setTimeout(schritt,n<3?200:n<8?120:70); };
  const ende=()=>{ if(t){ clearTimeout(t); t=null; } if(lief){ lief=false; sperre=true; setTimeout(()=>sperre=false,350); VP.sel=null; VP.selP=null; render(); } rich=0; };
  document.addEventListener("pointerdown",e=>{ const p=e.target.closest&&e.target.closest(".vpa-reiter .vpa-rp"); if(!p||p.disabled||e.button>0) return;
    rich=p.classList.contains("dreh")?-1:1; n=0; lief=false; t=setTimeout(schritt,400); });
  ["pointerup","pointercancel"].forEach(ev=>addEventListener(ev,()=>{ if(rich) ende(); },true));
  addEventListener("blur",e=>{ if(e.target===window&&rich) ende(); });   /* nur Fenster-Blur – Fokuswechsel auf den Knopf zählt nicht */
  /* nach dem Halten den anschließenden Klick schlucken – sonst springt es ein Blatt zu weit */
  document.addEventListener("click",e=>{ if(sperre&&e.target.closest&&e.target.closest(".vpa-rp")){ e.stopPropagation(); e.preventDefault(); sperre=false; } },true);
  document.addEventListener("contextmenu",e=>{ if(e.target.closest&&e.target.closest(".vpa-reiter .vpa-rp")) e.preventDefault(); });
})();
