/* ===== Verteilerpläne (Max 29.11.2026) =====
   Plansatz im Muster der Irrgang-/HagerCAD-Pläne (Vorbild: Plan Schenk), entsteht aus der Legende eines Verteilers:
   Deckblatt · Inhaltsverzeichnis · Hauptstromlaufplan je RCD-Gruppe mit Abgangstabelle · Betriebsmittelliste · Klemmenpläne (Auflegetabelle) am Ende.
   A3 quer (420 × 297 mm), Raster 11 Spalten × Zeilen A–G, Querverweise „Blatt-Zeile,Spalte“. Druck schwarz, auf Wunsch farbig.
   Daten: Legende (BMK, Absicherung, Pole, Bezeichnung) + am Stromkreis leitung, laenge (wie Leitungsrechner) und vp:{t2,w,ph,sym,leiste};
   Planangaben am Verteiler: vplan:{nr,index,anl,ort,best,angebot}. Notizen (Stift/Text) als planeintraege mit planId "vp:<Verteiler>:<Blatt>".
   Klemmen: je RCD-Gruppe eine Leiste -X1, -X2 …, L fortlaufend nummeriert, N und PE benannt, übrige Adern der Leitung als Reserve „?“.
   ΔU bei In des LS, cos φ = 1, κ = 56: 1-phasig 2·L·I/(56·A·230), 3-phasig √3·L·I/(56·A·400). Strom Ib bleibt leer (Max). */
const VPG=(()=>{
  let F=false, PC={}; const K="#111", NAVY="#222", GR="#5D6B7B", HELL="#EEF1F5", HELL2="#F6F8FA";
  const X=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.s||2.5}" font-weight="${o.w||400}" fill="${o.f||K}" text-anchor="${o.a||"start"}"${o.r?` transform="rotate(${o.r} ${x} ${y})"`:""}>${X(s)}</text>`;
  const L=(x1,y1,x2,y2,w=.35,c=K,e="")=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${e}/>`;
  const R=(x,y,w,h,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.f||"none"}" stroke="${o.s===undefined?K:o.s}" stroke-width="${o.w||.35}" ${o.rx?`rx="${o.rx}"`:""} ${o.e||""}/>`;
  const C=(x,y,r,o={})=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${o.f||"#fff"}" stroke="${o.s||K}" stroke-width="${o.w||.3}"/>`;
  const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r=".62" fill="${K}"/>`;
  const E=(x,y,rx,ry,w=.25)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${K}" stroke-width="${w}"/>`;
  const DASH='stroke-dasharray="1.1 .8"';
  const RX=380/11, RY=267/7;
  const rf=(b,x,y)=>`${b}-${"ABCDEFG"[Math.min(6,Math.max(0,Math.floor((y-15)/RY)))]},${Math.min(11,Math.max(1,Math.floor((x-25)/RX)+1))}`;
  let D={}, NBL=1, POS={};

  /* ---- Rahmen + Schriftfeld (DIN EN ISO 7200, Aufbau wie Irrgang-HagerCAD) ---- */
  function rahmen(nr,key,titel,unter,inhalt){
    let s=`<rect x="0" y="0" width="420" height="297" fill="#fff"/>`+R(20,10,390,277,{w:.7});
    s+=L(25,15,405,15)+L(25,282,405,282)+L(25,10,25,287)+L(405,10,405,287);
    for(let i=0;i<11;i++){ const x=25+i*RX; if(i) s+=L(x,10,x,15,.25)+L(x,282,x,287,.25); s+=T(x+RX/2,13.6,i+1,{s:2.4,a:"middle",f:GR})+T(x+RX/2,286.2,i+1,{s:2.4,a:"middle",f:GR}); }
    for(let i=0;i<7;i++){ const y=15+i*RY; if(i) s+=L(20,y,25,y,.25)+L(405,y,410,y,.25); s+=T(22.5,y+RY/2+.8,"ABCDEFG"[i],{s:2.4,a:"middle",f:GR})+T(407.5,y+RY/2+.8,"ABCDEFG"[i],{s:2.4,a:"middle",f:GR}); }
    s+=inhalt;
    const y=252, rh=6; s+=R(25,y,380,30,{f:"#fff",w:.5});
    for(let i=1;i<5;i++) s+=L(25,y+i*rh,190,y+i*rh,.2);
    s+=L(85,y,85,282,.2)+L(115,y,115,282,.2)+L(140,y,140,282)+L(158,y,158,y+4*rh,.2)+L(190,y,190,282)+L(300,y,300,282)+L(355,y,355,282);
    ["3","2","1"].forEach((t,i)=>s+=T(26.5,y+i*rh+4.3,t,{s:1.9}));
    s+=T(26.5,y+3*rh+4.3,"Änderung",{s:1.9})+T(86.5,y+3*rh+4.3,"Änderungsdatum",{s:1.8})+T(116.5,y+3*rh+4.3,"Geändert",{s:1.9});
    s+=T(26.5,y+4*rh+4.3,"Maßstab:  1",{s:1.9})+T(86.5,y+4*rh+4.3,"Ik3:",{s:1.9})+T(116.5,y+4*rh+4.3,"Ik1:",{s:1.9});
    [["Plan-Nr.",D.dok],["Datum",D.datum],["Erstellt",D.ers],["Bestätigt",D.best]].forEach(([a,b],i)=>s+=T(141.5,y+i*rh+4.3,a,{s:1.9})+T(159.5,y+i*rh+4.3,b||"",{s:1.9}));
    s+=T(165,y+4*rh+4.3,D.netz,{s:1.9,a:"middle"});
    s+=T(192,y+4.4,"Projektname:",{s:1.9})+T(213,y+4.4,D.kunde,{s:2.1})+L(190,y+6.5,300,y+6.5,.2)+T(192,y+11,"Angebotsnr.:",{s:1.9})+T(213,y+11,D.angebot||"",{s:1.9})+L(190,y+13,300,y+13,.2);
    s+=T(245,y+20.6,titel,{s:3.2,a:"middle",w:700})+T(245,y+26.2,unter,{s:1.8,a:"middle",f:GR});
    if(D.logo) s+=`<image href="${D.logo}" x="304" y="${y+11}" width="47" height="8.2" preserveAspectRatio="xMidYMid meet"/>`;
    s+=T(357,y+4.4,`Index:  ${D.index||"0"}`,{s:1.9})+L(355,y+6.5,405,y+6.5,.2)+T(357,y+11.8,D.anl,{s:1.9})+T(357,y+17.6,D.ort,{s:1.9})+L(355,y+24,405,y+24,.2)+T(357,y+28.4,"Blatt:",{s:1.9})+T(385,y+28.4,`${nr} / ${NBL}`,{s:2,a:"middle",w:700});
    return `<svg viewBox="0 0 420 297" xmlns="http://www.w3.org/2000/svg" font-family="Liberation Sans, Arial, Helvetica, sans-serif" data-blatt="${X(key)}">${s}</svg>`; }

  /* ---- Schaltzeichen (DIN EN 60617), Stromrichtung von oben nach unten ---- */
  function kontakt(x,y,mark,len=20){ const a=len*.3, b=len*.7; let s=L(x,y,x,y+a)+L(x,y+b,x-len*.2,y+a+len*.03)+L(x,y+b,x,y+len);
    if(mark==="ls") s+=L(x-.95,y+a-.95,x+.95,y+a+.95,.3)+L(x+.95,y+a-.95,x-.95,y+a+.95,.3); return s; }
  const klemme=(x,y)=>C(x,y,.8);
  const pin=(x,y,t)=>T(x+.8,y,t,{s:1.3,f:GR});
  const geraetText=(x,y,Z)=>Z.filter(Boolean).map((t,i)=>T(x,y+i*3.2,t,{s:i?1.75:2.3,w:i?400:700,a:"end"})).join("");
  function LP(x1,y1,x2,y2,p,w=.35){
    if(p==="N") return L(x1,y1,x2,y2,w,PC.N,'stroke-dasharray="2 1.1"');
    if(p==="PE") return F?L(x1,y1,x2,y2,w+.1,"#2E9E3E")+L(x1,y1,x2,y2,w+.1,"#F2C500",'stroke-dasharray="1.5 1.5"'):L(x1,y1,x2,y2,w,K,'stroke-dasharray="3 .8 .6 .8"');
    return L(x1,y1,x2,y2,w,PC[p]||K); }
  function linienLegende(x,y,h=7.6){ const it=F?[["L1","L1 braun"],["L2","L2 schwarz"],["L3","L3 grau"],["N","N blau"],["PE","PE grün-gelb"]]:[["L1","Außenleiter L1–L3"],["N","N gestrichelt"],["PE","PE strichpunktiert"]];
    const W=400-x, st=(W-32)/it.length; let s=R(x,y,W,h,{s:"#C9D1DB",w:.25,f:HELL2})+T(x+4,y+h/2+.9,F?"Leiterfarben":"Linienarten",{s:2.2,w:700,f:NAVY});
    it.forEach(([p,t],i)=>{ const lx=x+30+i*st, ym=y+h/2; s+=LP(lx,ym,lx+10,ym,p,.6)+T(lx+12,ym+.8,t,{s:1.9,f:GR}); }); return s; }
  /* Installationsschaltzeichen für die Zeile Piktogramm */
  function verbraucher(x,y,sym){
    const q=inner=>L(x,y,x,y+1.2)+R(x-3,y+1.2,6,6,{f:"#fff"})+inner, cy=y+4.2, pt=(a,b)=>`<circle cx="${a}" cy="${b}" r=".6" fill="${K}"/>`, tx=t=>q(T(x,cy+.8,t,{s:t.length>2?1.5:1.9,a:"middle",w:700}));
    switch(sym){
      case "lampe": return L(x,y,x,y+1.2)+C(x,y+3.4,2.2)+L(x-1.55,y+1.85,x+1.55,y+4.95,.3)+L(x+1.55,y+1.85,x-1.55,y+4.95,.3);
      case "sd": return L(x,y,x,y+1.8)+`<path d="M${x-2.6} ${y+4.4} A2.6 2.6 0 0 1 ${x+2.6} ${y+4.4}" fill="none" stroke="${K}" stroke-width=".35"/>`+L(x-2.6,y+5.4,x+2.6,y+5.4);
      case "herd": return q(pt(x-1.4,cy-1)+pt(x+1.4,cy-1)+pt(x,cy+1.3));
      case "wm": return q(C(x,cy,2,{f:"none"}));
      case "tr": return q(C(x,cy,2,{f:"none"})+pt(x,cy));
      case "gs": return q(C(x,cy,2,{f:"none"})+C(x,cy,.9,{f:"none",w:.25}));
      case "ks": return q(L(x-2,cy,x+2,cy,.3)+L(x-1,cy-1.73,x+1,cy+1.73,.3)+L(x+1,cy-1.73,x-1,cy+1.73,.3));
      case "wr": return q(L(x-3,y+7.2,x+3,y+1.2,.3)+T(x-1.5,y+3.9,"=",{s:2,a:"middle"})+T(x+1.5,y+6.6,"~",{s:2,a:"middle"}));
      case "wb": return tx("EV"); case "wp": return tx("WP"); case "dl": return tx("DE"); case "knx": return tx("BUS"); case "it": return tx("IT");
      case "rl": return L(x,y,x,y+1.2)+C(x,cy,3)+T(x,cy+1,"M",{s:2.4,a:"middle",w:700});
      case "kein": return "";
    } return q(""); }

  /* ---- Hauptstromlaufplan ---- */
  const YB={L1:26,L2:31,L3:36,N:41}, YS={L1:80,L2:85,L3:90,N:95}, YPE=172, YKL=182, YT=190;
  const TROWS=[["Kabel BMK",5],["Kabel Typ",5],["Querschnitt",5],["Delta U %",5],["Kabel Länge",5],["Abgang BMK",5],["Strom Ib",5],["Piktogramm",8],["Bezeichnung Abgänge",17]];
  function tabelle(){ let s=L(25,YT,405,YT), y=YT;
    TROWS.forEach(([t,h],i)=>{ s+=T(26.5,i<8?y+h/2+.75:y+4.2,t,{s:1.75,f:i<8?K:GR}); y+=h; s+=L(25,y,405,y,i===8?.35:.15,i===8?K:"#9AA5B1"); });
    return s+L(48,YT,48,250,.25)+T(26.5,249,"ΔU bei In, cos φ = 1, Cu",{s:1.3,f:GR}); }
  function tabWert(xm,v){ let s="", y=YT; [v.w,v.typ,v.qs,v.du,v.len,v.nr,""].forEach(t=>{ if(t) s+=T(xm,y+3.6,t,{s:1.7,a:"middle"}); y+=5; });
    if(v.sym) s+=verbraucher(xm,y+.2,v.sym); y+=8;
    return s+T(xm-.6,249,v.t1||"",{s:2,r:-90})+T(xm+2.8,249,v.t2||"",{s:2,r:-90}); }
  function pfeilR(x,y,ref,t){ return `<path d="M${x} ${y-1} L${x+2.4} ${y} L${x} ${y+1} Z" fill="${K}"/>`+T(x+3.2,y+.6,ref,{s:1.4,f:GR})+T(x-.6,y-.5,t,{s:1.3,a:"end",f:GR}); }
  function pfeilL(x,y,ref,t){ return `<path d="M${x} ${y-1} L${x-2.4} ${y} L${x} ${y+1} Z" fill="${K}"/>`+T(x-3.2,y+.6,ref,{s:1.4,f:GR,a:"end"})+T(x+.6,y-.5,t,{s:1.3,f:GR}); }
  function schienen(x1,x2,o){ let s=""; ["L1","L2","L3","N"].forEach(p=>{ s+=LP(x1,YB[p],x2,YB[p],p); if(o.links) s+=pfeilL(x1,YB[p],o.links,p); else s+=T(x1-1,YB[p]+.7,p,{s:1.6,a:"end",f:GR}); if(o.rechts) s+=pfeilR(x2,YB[p],o.rechts,p); });
    s+=T(x1+5,YB.L1-1.6,"-CU1",{s:1.9,w:700})+LP(x1,YPE,x2,YPE,"PE")+T(x1+5,YPE-1.3,"-PE0",{s:1.9,w:700});
    if(o.links) s+=pfeilL(x1,YPE,o.links,"PE"); if(o.rechts) s+=pfeilR(x2,YPE,o.rechts,"PE");
    if(o.einsp) s+=T(x1+14,YB.L1-1.6,o.einsp,{s:1.6,f:GR}); return s; }
  function rcdK(g,xr){ let s=""; const P=g.zwei?["L1","N"]:["L1","L2","L3","N"], tp=g.zwei?["1","N"]:["1","3","5","N"], bt=g.zwei?["2","N"]:["2","4","6","N"];
    P.forEach((p,i)=>{ const x=xr+i*5; s+=LP(x,YB[p],x,50,p)+dot(x,YB[p])+kontakt(x,50,"",18)+LP(x,68,x,YS[p],p)+pin(x,49.4,tp[i])+pin(x,70.4,bt[i]); });
    const w=(P.length-1)*5;
    s+=L(xr-1.8,59.3,xr+w+4.2,59.3,.25,K,DASH)+R(xr+w+4.2,56.3,7,6,{f:"#fff"})+T(xr+w+7.7,60.4,"IΔ",{s:2.1,a:"middle"});
    s+=E(xr+w/2,74,w/2+2.9,2)+L(xr+w+2.9,74,xr+w+7.7,74,.25)+L(xr+w+7.7,74,xr+w+7.7,62.3,.25);
    return s+geraetText(xr-3.5,52,[g.kz,g.in&&`${g.in} A`,g.idn&&`${g.idn} mA`,g.typ&&`Typ ${g.typ}`]); }
  function kreis(k,xc,blatt,tap,o){ let s=""; const ph=k.p3?["L1","L2","L3"]:[k.ph], n=ph.length, wEnde=xc+(n+1)*5;
    if(o.sel===k.id) s+=`<rect x="${xc-7}" y="98" width="${wEnde-xc+14}" height="152" fill="#FFD54F" fill-opacity=".28" stroke="#E0A800" stroke-width=".4"/>`;
    ph.forEach((p,i)=>{ const x=xc+i*5; s+=LP(x,tap[p],x,112,p)+dot(x,tap[p])+kontakt(x,112,"ls",18)+pin(x,111.4,String(1+2*i))+pin(x,132.4,String(2+2*i))+LP(x,130,x,YKL-.8,p); });
    if(n>1) s+=L(xc-1.8,121.3,xc+n*5-1.8,121.3,.25,K,DASH);
    if(k.rcbo){ s+=L(xc-1.8,124.3,xc+n*5+1,124.3,.25,K,DASH)+R(xc+n*5+1,121.6,5.4,5,{f:"#fff"})+T(xc+n*5+3.7,125.1,"IΔ",{s:1.7,a:"middle"}); }
    s+=geraetText(xc-4.4,113,[k.kz,k.c,k.In&&`${String(k.In).replace(".",",")} A`,k.rcbo&&(k.idn?`${k.idn} mA`:"FI/LS")]);
    POS[k.kz]=rf(blatt,xc,121);
    const xn=xc+n*5, xp=xn+5, tapN=tap.N;
    s+=LP(xn,tapN,xn,YKL-.8,"N")+dot(xn,tapN)+LP(xp,YPE,xp,YKL-.8,"PE")+dot(xp,YPE);
    [...k.kl.map(String),"N","PE"].forEach((t,i)=>{ const x=xc+i*5; s+=klemme(x,YKL)+T(x-.7,YKL-2,t,{s:1.6,r:-90}); });
    s+=T(xc+(n+1)*2.5,YKL+4.4,k.leiste,{s:1.8,a:"middle"});
    s+=tabWert(xc+(n+1)*2.5,{w:k.w,typ:k.typ,qs:k.qsTxt,len:k.m!=null?`${String(k.m).replace(".",",")} m`:"",du:k.du,nr:k.abg,sym:k.sym,t1:k.t1,t2:k.t2});
    if(o.hits) s+=`<rect data-vpk="${X(k.id)}" x="${xc-7}" y="98" width="${wEnde-xc+14}" height="152" fill="#000" fill-opacity="0" style="cursor:pointer"/>`;
    return s; }
  const breite=k=>k.p3?40:30;
  /* Gruppen auf Blätter verteilen: RCD-Block 56 mm, Kreise 30 mm (1-polig) bzw. 40 mm (3-polig), rechts bis x = 398 */
  function packen(G){ const B=[]; let cur=null, x=0; const neu=()=>{ cur={teile:[]}; B.push(cur); x=44; };
    G.forEach(g=>{ if(!g.kreise.length) return; const vorne=g.rcd?56:12, erst=breite(g.kreise[0]), ganz=vorne+g.kreise.reduce((a,k)=>a+breite(k),0)-18;
      /* RCD-Gruppe möglichst ganz auf ein Blatt: passt sie hier nicht mehr, aber auf ein neues, beginnt ein neues Blatt */
      if(!cur||(cur.teile.length&&(x+vorne+erst-18>398||(x+ganz>398&&44+ganz<=398)))) neu();
      let t={g,xr:x,kreise:[],fort:false}; cur.teile.push(t); let xc=x+vorne;
      g.kreise.forEach(k=>{ if(xc+breite(k)-18>398){ neu(); t={g,xr:34,kreise:[],fort:true}; cur.teile.push(t); xc=g.rcd?50:44; }
        t.kreise.push({k,xc}); xc+=breite(k); });
      x=xc+4; });
    return B; }
  function hslpBlatt(nr,key,b,o,links,rechts){ let s=linienLegende(110,15.8)+schienen(34,392,{links,rechts,einsp:!links&&D.einsp?`Einspeisung: ${D.einsp}`:""})+tabelle(), unter=[];
    b.teile.forEach(t=>{ const g=t.g;
      if(g.rcd){ const P=g.zwei?["L1","N"]:["L1","L2","L3","N"], last=t.kreise[t.kreise.length-1], xl=last.xc+(last.k.p3?15:5);
        if(!t.fort){ s+=rcdK(g.rcd,t.xr); POS[g.rcd.kz]=rf(nr,t.xr,59); unter.push(`RCD ${g.rcd.kz}`); }
        else { P.forEach(p=>s+=pfeilL(34,YS[p],g.fortVon||"",p)); unter.push(`${g.rcd.kz} (Forts.)`); }
        P.forEach((p,i)=>{ const x0=t.fort?34:t.xr+i*5; s+=LP(x0,YS[p],p==="N"?xl:xl-5,YS[p],p); });
        s+=T(xl+2,YS.L2+.7,`-CU v. ${g.rcd.kz}`,{s:1.7,f:GR});
        const fortGeht=g._teile&&g._teile.indexOf(t)<g._teile.length-1;
        if(fortGeht) P.forEach(p=>s+=pfeilR(xl+(p==="N"?2:7),YS[p],`${nr+1}-B,1`,p));
        t.kreise.forEach(({k,xc})=>s+=kreis(k,xc,nr,YS,o)); }
      else { t.kreise.forEach(({k,xc})=>s+=kreis(k,xc,nr,YB,o)); if(!unter.includes("ohne RCD")) unter.push(g.titel||"ohne RCD"); } });
    b.unter=unter.join(" · "); return rahmen(nr,key,"Hauptstromlaufplan",b.unter,s+(o.notiz?o.notiz(key):"")); }

  /* ---- Klemmen: Nummern vergeben (vor dem Zeichnen), Leisten bauen ---- */
  function nummern(M){ const N={}; M.gruppen.forEach(g=>g.kreise.forEach(k=>{ N[k.leiste]=N[k.leiste]||1; const nL=k.p3?3:1; k.kl=[]; for(let i=0;i<nL;i++) k.kl.push(N[k.leiste]++); k.res=[]; for(let i=0;i<k.reserve;i++) k.res.push(N[k.leiste]++); })); }
  function leisten(M){ const S={}, O=[];
    M.gruppen.forEach(g=>g.kreise.forEach(k=>{ const st=S[k.leiste]||(S[k.leiste]={name:k.leiste,cols:[],cabs:[]}); if(!O.includes(k.leiste)) O.push(k.leiste);
      const a=st.cols.length, ref=POS[k.kz]||"", qs=k.qsTxt?k.qsTxt.split("×").pop():"";
      k.funk.forEach((f,i)=>{ const L3=f.startsWith("L"); st.cols.push({fn:f,nr:L3?String(k.kl[i]):f,innen:f==="PE"?"PE-Schiene":f==="N"?(g.rcd?`${g.rcd.kz}:N`:"N-Schiene"):`${k.kz}:${2+2*i}`,ref,qs}); });
      k.res.forEach(n=>st.cols.push({fn:"?",nr:String(n),innen:"Reserve",ref:"",qs,res:true}));
      st.cabs.push({a,b:st.cols.length-1,w:k.w,t1:k.t1,t2:k.t2,typ:k.kabRoh}); }));
    return O.map(n=>S[n]); }
  /* zu breite Leisten an Kabelgrenzen teilen, dann auf Blätter verteilen (Platz 372 mm) */
  function klemmenSeiten(LS){ const T0=[]; LS.forEach(st=>{ let teil=null;
      st.cabs.forEach(c=>{ const n=c.b-c.a+1; if(!teil||12+(teil.cols.length+n)*6>372){ teil={name:st.name,fort:!!teil,cols:[],cabs:[]}; T0.push(teil); }
        const a=teil.cols.length; teil.cols.push(...st.cols.slice(c.a,c.b+1)); teil.cabs.push({...c,a,b:teil.cols.length-1}); }); });
    const S=[]; let cur=null, x=0; T0.forEach(t=>{ const w=12+t.cols.length*6; if(!cur||x+w>404){ cur=[]; S.push(cur); x=32; } cur.push(t); x+=w+18; }); return S; }
  function zeichneLeiste(x0,st){ let s=""; const cw=6, hx=12, KF=f=>f==="PE"?(F?"#E3F2E5":"#fff"):f==="N"?(F?"#E3ECFA":"#fff"):f==="?"?(F?"#FFF4D6":"#F4F4F4"):"#fff";
    s+=R(x0,76,hx,34,{f:"#fff"})+T(x0+7.6,98,st.name+(st.fort?" (Forts.)":""),{s:st.fort?2.2:2.8,w:700,r:-90})+R(x0,110,hx,6,{f:"#fff"})+T(x0+6,114.3,"mm²",{s:1.6,a:"middle"});
    st.cols.forEach((c,i)=>{ const x=x0+hx+i*cw, xm=x+cw/2;
      s+=T(xm+.7,46,c.ref||"",{s:1.5,r:-90,f:GR})+R(x,48,cw,28,{w:.15,s:"#999"})+T(xm+.7,66,c.innen,{s:1.8,r:-90,f:c.res?GR:K})+T(xm+.6,74.5,c.fn,{s:1.45,r:-90,f:GR});
      s+=R(x,76,cw,34,{f:KF(c.fn),w:.3})+T(xm+.8,106,c.nr,{s:2.2,r:-90,w:700})+R(x,110,cw,6,{f:"#fff",w:.3})+T(xm,114.3,c.qs,{s:1.5,a:"middle"}); });
    st.cabs.forEach(c=>{ const xa=x0+hx+c.a*cw+cw/2, xb=x0+hx+c.b*cw+cw/2;
      for(let i=c.a;i<=c.b;i++){ const xm=x0+hx+i*cw+cw/2; s+=L(xm,116,xm,124,.25); }
      s+=L(xa,124,xb,124,.25)+L(xa,124,xa,248,.45)+T(xa-1,180,[c.w,c.typ].filter(Boolean).join("  "),{s:1.7,r:-90})+T(xa+2.6,248,c.t1,{s:2.1,r:-90,w:700})+T(xa+5.6,248,c.t2,{s:1.9,r:-90,f:GR}); });
    return s; }

  /* ---- Deckblatt, Inhalt, Betriebsmittelliste ---- */
  function deckblatt(o){ const bx=(y,t,w)=>R(110,y,200,22,{f:"#fff",w:.5,rx:3})+T(210,y+14.2,t,{s:t.length>38?4.4:6,a:"middle",w:w||400,f:NAVY});
    let s=(D.logo?`<image href="${D.logo}" x="153" y="40" width="114" height="20" preserveAspectRatio="xMidYMid meet"/>`:"")+T(210,68,D.firma||"",{s:2.6,a:"middle",f:GR});
    s+=bx(92,D.kunde||"Kunde",700)+bx(122,D.adr||" ")+bx(152,D.titel||"Verteiler");
    s+=T(210,196,`Elektrodokumentation · ${NBL} Blätter · Stand ${D.datum}`,{s:2.8,a:"middle",f:GR});
    return rahmen(1,"deck","Deckblatt","",s+(o.notiz?o.notiz("deck"):"")); }
  function inhalt(B,o){ let s=T(40,32,"Inhaltsverzeichnis",{s:4,w:700,f:NAVY}), y=44;
    s+=T(40,y,"Blatt",{s:2.2,w:700,f:GR})+T(62,y,"Benennung",{s:2.2,w:700,f:GR})+T(150,y,"Inhalt",{s:2.2,w:700,f:GR})+L(40,y+2,380,y+2,.25); y+=8;
    B.forEach((b,i)=>{ s+=T(40,y,String(i+1),{s:2.4})+T(62,y,b.titel,{s:2.4,w:600})+T(150,y,b.unter||"",{s:2.2,f:GR})+L(40,y+2.2,380,y+2.2,.12,"#C9D1DB"); y+=6.4; });
    return rahmen(2,"inhalt","Inhaltsverzeichnis","",s+(o.notiz?o.notiz("inhalt"):"")); }
  const BML_SP=[["BMK",30],["Bezeichnung",104],["Absicherung / Typ",48],["Pole",14],["Leitung",42],["Länge",18],["Kabel",22],["Klemmen",34],["Blatt",26]];
  function bmlZeilen(M){ const Z=[];
    M.gruppen.forEach(g=>{ if(g.rcd) Z.push([g.rcd.kz,g.rcd.bez||"Fehlerstromschutzschalter",[g.rcd.in&&`${g.rcd.in} A`,g.rcd.idn&&`${g.rcd.idn} mA`,g.rcd.typ&&`Typ ${g.rcd.typ}`].filter(Boolean).join(" / "),g.zwei?"2":"4","","","","",POS[g.rcd.kz]||""]);
      g.kreise.forEach(k=>Z.push([k.kz,[k.t1,k.t2].filter(Boolean).join(" · "),k.schutz,k.p3?"3":"1",k.kabRoh||"",k.m!=null?`${String(k.m).replace(".",",")} m`:"",k.w,`${k.leiste}: ${[...k.kl,...k.res].join(", ")}`,POS[k.kz]||""])); });
    M.geraete.forEach(e=>Z.push([e.kz,e.bez,e.schutz,"","","","","",""]));
    return Z; }
  function bmlBlatt(nr,key,Z,o){ let s=T(30,30,"Betriebsmittelliste",{s:3.4,w:700,f:NAVY}), y=40, x=30;
    BML_SP.forEach(([t,w])=>{ s+=T(x,y,t,{s:2,w:700,f:GR}); x+=w; }); s+=L(30,y+2,368+30,y+2,.25); y+=7.4;
    Z.forEach(z=>{ x=30; z.forEach((t,i)=>{ const w=BML_SP[i][1], mx=Math.floor(w/1.15); s+=T(x,y,String(t||"").length>mx?String(t).slice(0,mx-1)+"…":t,{s:2.1,w:i?400:700}); x+=w; }); s+=L(30,y+2.2,398,y+2.2,.12,"#C9D1DB"); y+=6.2; });
    return rahmen(nr,key,"Betriebsmittelliste","Geräte im Verteiler",s+(o.notiz?o.notiz(key):"")); }

  /* ---- Plansatz ---- */
  function satz(M,o={}){ F=!!o.farbe; PC=F?{L1:"#8B4A1C",L2:"#111111",L3:"#8E8E8E",N:"#1F62C4"}:{L1:K,L2:K,L3:K,N:K}; D=M.D; POS={};
    nummern(M);
    M.gruppen.forEach(g=>g._teile=[]);
    const HB=packen(M.gruppen); HB.forEach(b=>b.teile.forEach(t=>t.g._teile.push(t)));
    const Z=bmlZeilen(M), nBml=Math.max(1,Math.ceil(Z.length/32));
    /* Klemmen-Seiten hängen nur von den Leisten ab (Spaltenzahl), die Querverweise kommen nach dem Zeichnen der Stromlaufpläne */
    const KS0=klemmenSeiten(leisten(M));
    const nH=Math.max(1,HB.length); NBL=2+nH+nBml+KS0.length;
    const B=[]; const n0=3;
    if(!HB.length) B.push({key:"leer",titel:"Hauptstromlaufplan",unter:"noch keine Stromkreise",svg:rahmen(3,"leer","Hauptstromlaufplan","noch keine Stromkreise",T(210,130,"Im Verteiler sind noch keine Stromkreise angelegt.",{s:4,a:"middle",f:GR})),art:"hs"});
    HB.forEach((b,i)=>{ b.teile.forEach(t=>{ if(t.fort) t.g.fortVon=`${n0+i-1}-B,11`; }); });
    HB.forEach((b,i)=>{ const nr=n0+i, key="hs"+i; const svg=hslpBlatt(nr,key,b,o,i?`${nr-1}-A,11`:"",i<HB.length-1?`${nr+1}-A,1`:""); B.push({key,titel:"Hauptstromlaufplan",unter:b.unter,svg,art:"hs"}); });
    const Z2=bmlZeilen(M);
    for(let i=0;i<nBml;i++){ const nr=n0+nH+i, key="bml"+i; B.push({key,titel:"Betriebsmittelliste",unter:nBml>1?`Teil ${i+1}`:"Geräte im Verteiler",svg:bmlBlatt(nr,key,Z2.slice(i*32,i*32+32),o),art:"bml"}); }
    const KS=klemmenSeiten(leisten(M));
    KS.forEach((seite,i)=>{ const nr=n0+nH+nBml+i, key="kl"+i; let s="", x=32;
      seite.forEach(st=>{ s+=zeichneLeiste(x,st); x+=12+st.cols.length*6+18; });
      s+=T(32,30,"Klemmenplan · Spalten: Querverweis, Ziel innen, Funktion · Klemme mit Nummer und Querschnitt · darunter Kabel und Ziel außen · „?“ = Reserveader",{s:1.8,f:GR});
      const unter=[...new Set(seite.map(t=>t.name))].join(", "); B.push({key,titel:"Klemmenplan",unter,svg:rahmen(nr,key,"Klemmenplan",unter,s+(o.notiz?o.notiz(key):"")),art:"kl"}); });
    const vorne=[{key:"deck",titel:"Deckblatt",unter:D.kunde||"",art:"deck"},{key:"inhalt",titel:"Inhaltsverzeichnis",unter:"",art:"inhalt"}];
    const alle=[...vorne,...B]; NBL=alle.length;
    alle[0].svg=deckblatt(o); alle[1].svg=inhalt(alle,o);
    return alle; }
  return {satz,verbraucher,dU:(k)=>{ if(k.m==null||!k.A||!k.In) return ""; const v=k.p3?Math.sqrt(3)*k.m*k.In/(56*k.A*400)*100:2*k.m*k.In/(56*k.A*230)*100; return v.toFixed(2).replace(".",","); }};
})();

/* ---- Modell aus dem Verteiler ---- */
const VP_SYM=[["","automatisch"],["lampe","Licht"],["sd","Steckdose"],["herd","Herd"],["wm","Waschmaschine"],["tr","Trockner"],["gs","Geschirrspüler"],["ks","Kühlen"],["dl","Durchlauferhitzer"],["wb","Wallbox"],["wp","Wärmepumpe"],["wr","PV-Wechselrichter"],["rl","Motor / Rollladen"],["knx","Bus / Steuerung"],["it","Netzwerk / IT"],["kein","ohne"]];
const VP_KAB=["NYM-J 3×1,5","NYM-J 3×2,5","NYM-J 5×1,5","NYM-J 5×2,5","NYM-J 5×4","NYM-J 5×6","NYM-J 5×10","NYY-J 3×2,5","NYY-J 5×2,5"];
function vpSymAuto(bez,p3){ const b=String(bez||"").toLowerCase();
  if(/wallbox|lades|ladepunkt|e-auto/.test(b)) return "wb"; if(/wärmepumpe|\bwp\b/.test(b)) return "wp"; if(/\bpv\b|photovolt|wechselrichter/.test(b)) return "wr";
  if(/herd|koch|backofen|ofen/.test(b)) return "herd"; if(/trockner/.test(b)) return "tr"; if(/wasch/.test(b)) return "wm"; if(/spül|geschirr/.test(b)) return "gs";
  if(/kühl|gefrier/.test(b)) return "ks"; if(/durchlauf|\bdlh\b|boiler/.test(b)) return "dl"; if(/roll|jalou|markise|motor|tor\b/.test(b)) return "rl";
  if(/knx|bus|steuer|netzteil|spannungsvers/.test(b)) return "knx"; if(/netzwerk|router|switch|\bit\b|server|telefon/.test(b)) return "it";
  if(/licht|leucht|lampe|beleucht|spot/.test(b)) return "lampe"; if(/steckd|sd\b|dose/.test(b)) return "sd"; return p3?"":"sd"; }
function vpKabel(t){ const m=String(t||"").match(/^(.*?)\s*(\d+)\s*[×xX*]\s*(\d+(?:[.,]\d+)?)/); if(!m) return null; return {typ:m[1].trim()||"",n:+m[2],qs:m[3].replace(".",","),A:+m[3].replace(",",".")}; }
const vpKz=kz=>{ kz=String(kz||"").replace(/\s+/g,"").trim(); return !kz?"":/^[-=+]/.test(kz)?kz:/^[A-Z]/i.test(kz)?"-"+kz:"-F"+kz; };
/* Kabel-BMK wie im Irrgang-Plan: -F3.1 → -W031, -F7 → -W007, -F21-23 → -W021 */
const vpWAuto=(kz,nr)=>{ const m=String(kz).match(/(\d+(?:\.\d+)?)/); const d=m?m[1].replace(".",""):""; return "-W"+(d||String(nr)).padStart(3,"0"); };
function vpModell(gid,vId){ const L=vtL(gid,vId), g=vtGeb(gid), v=g&&g.verteiler.find(x=>x.id===vId); if(!L||!g||!v) return null;
  const E=L.eintraege||[], P=v.vplan||{}, o=ecOrt(g.ortId)||{}, G=[], geraete=[]; let cur=null, nAbg=0, phI=0;
  const neueGruppe=rcd=>{ cur={id:rcd?rcd.id:"ohne"+G.length,rcd,kreise:[],zwei:false}; G.push(cur); return cur; };
  E.forEach(e=>{
    if(e.art==="gr"){ cur=null; return; }
    if(e.art==="rcd"){ const w=typeof vtRcdLesen==="function"?vtRcdLesen(e.schutz):{}; const r={id:e.id,kz:vpKz(e.kz)||"-F?",bez:e.bez,in:w.in,idn:w.idn,typ:w.typ}; const gr=neueGruppe(r); gr.zwei=(+(e._rcd&&e._rcd.pole)||0)===2||(+e.te||0)===2; return; }
    if(e.art==="sk"){ const s=g.stromkreise.find(x=>x.id===e.id)||{}, vp=s.vp||{}, rcbo=typeof legIstRcbo==="function"&&legIstRcbo(e);
      if(rcbo&&cur&&cur.rcd) cur=null; if(!cur) neueGruppe(null);
      const pole=+e.pole||1, p3=pole>=3, ls=typeof ecLs==="function"?ecLs(e.schutz):null, kab=vpKabel(s.leitung), kz=vpKz(e.kz)||`-F${G.length}.${cur.kreise.length+1}`;
      const raeume=typeof ecSkRaeume==="function"&&g.stellen?ecSkRaeume(g,s):[];
      const phAuto=cur.zwei?"L1":["L1","L2","L3"][phI%3]; if(!p3&&!cur.zwei) phI++;
      const funk=p3?(kab&&kab.n===4?["L1","L2","L3","PE"]:["L1","L2","L3","N","PE"]):["L","N","PE"], adern=kab?kab.n:funk.length;
      const k={id:e.id,kz,bez:e.bez||"",schutz:e.schutz||"",c:ls?ls.c:"",In:ls?ls.In:0,p3,pole,rcbo,idn:rcbo?(String(e.schutz).match(/(\d+)\s*mA/i)||[])[1]:"",
        ph:p3?"":(vp.ph||phAuto),phAuto,kabRoh:s.leitung||"",typ:kab?kab.typ:"",qsTxt:kab?`${kab.n}×${kab.qs}`:"",A:kab?kab.A:0,m:s.laenge!=null?+s.laenge:null,
        wAuto:vpWAuto(kz,nAbg+1),w:vp.w||vpWAuto(kz,nAbg+1),abg:"-A"+(++nAbg),sym:vp.sym||vpSymAuto(e.bez,p3),symAuto:vpSymAuto(e.bez,p3),
        t1:e.bez||"Stromkreis",t2:vp.t2!=null&&vp.t2!==""?vp.t2:raeume.join(", "),t2Auto:raeume.join(", "),vp,funk,reserve:Math.max(0,adern-funk.length),rcdKz:cur.rcd?cur.rcd.kz:"",gruppe:cur.id};
      k.du=VPG.dU(k); cur.kreise.push(k); return; }
    if(e.art==="ge"||e.art==="kl") geraete.push({kz:vpKz(e.kz),bez:e.bez||"",schutz:e.schutz||""}); });
  /* Leisten: je Gruppe -X1, -X2 … (eigene Angabe am Stromkreis geht vor) */
  let gi=0; G.forEach(gr=>{ if(!gr.kreise.length) return; gi++; gr.leisteAuto=`-X${gi}`; gr.titel=gr.rcd?"":"ohne RCD"; gr.kreise.forEach(k=>{ k.leisteAuto=gr.leisteAuto; k.leiste=k.vp.leiste||gr.leisteAuto; }); });
  const netz=String(L.netz||"").match(/TN-C-S|TN-S|TN-C|TT|IT/i);
  const logo=(document.querySelector(".logo.l-hell")||{}).src||"";
  const D={kunde:L.kunde||o.titel||"",adr:L.anschrift||"",titel:v.name||"Verteiler",dok:P.nr||"",datum:ecDatum(L.stand||ecHeute()),ers:L.ersteller||"",best:P.best||"",angebot:P.angebot||"",
    netz:netz?netz[0].toUpperCase():"TN-S",einsp:P.einsp||"",index:P.index||"0",anl:P.anl||"=",ort:P.ort||`+${v.name||"UV"}`,logo,firma:"Elektro Irrgang · Inh. Joachim Irrgang · Hahner Weg 2 · 51545 Waldbröl"};
  return {L,g,v,D,gruppen:G.filter(x=>x.kreise.length),kreise:G.flatMap(x=>x.kreise),geraete}; }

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
const VP={sel:null,farbe:false,werk:"hand",z:1,S:null,M:null};
const vpNotizId=key=>`vp:${nav.id}:${key}`;
function vpNotizSvg(key){ const E=pnEintraege(vpNotizId(key)); if(!E.length) return ""; const c=VP.farbe||VP._schirm?"#D7262E":"#111";
  return `<g class="vp-notiz">${E.map(e=>e.typ==="text"?`<text x="${e.x}" y="${e.y}" font-size="3.2" font-weight="700" fill="${c}">${esc(e.text||"")}</text>`:`<polyline points="${(e.pts||[]).map(q=>q.join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width=".5" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</g>`; }
const vpDarf=()=>{ const g0=DB.gebaeude.get(nav.g); return ME.admin||!g0||typeof canEdit!=="function"||canEdit(g0); };
function vpView(){ VP._schirm=true; const M=vpModell(nav.g,nav.id);
  if(!M) return pwHuelle(pwKopf({titel:"Verteilerplan"}),`<div class="empty pw-empty">${icon("pwVt")}<h2>Verteiler nicht gefunden</h2></div>`);
  if(VP.sel&&!M.kreise.some(k=>k.id===VP.sel)) VP.sel=null;
  const S=VPG.satz(M,{farbe:VP.farbe,sel:VP.sel,hits:true,notiz:vpNotizSvg}); VP.S=S; VP.M=M; VP._schirm=false;
  const b=Math.max(0,Math.min(+nav.b||0,S.length-1)), B=S[b], darf=vpDarf();
  const werk=`<div class="pw-tabs vp-werk" role="group" aria-label="Werkzeug">${[["hand","Auswählen","pnHand"],["stift","Stift","pnStift"],["text","Text","pnText"]].filter(x=>darf||x[0]==="hand").map(([k,t,i])=>`<button type="button" data-act="vpWerk" data-v="${k}" aria-selected="${VP.werk===k}">${icon(i)}<span>${t}</span></button>`).join("")}</div>`;
  const rechts=`<div class="pw-tabs vp-farbe" role="group" aria-label="Druckfarbe">${[["s","Schwarz"],["f","Farbig"]].map(([v,t])=>`<button type="button" data-act="vpFarbe" data-v="${v}" aria-selected="${(VP.farbe?"f":"s")===v}"><span>${t}</span></button>`).join("")}</div>
    <button type="button" class="icon-btn" data-act="vpZoom" data-v="0.8" aria-label="Verkleinern" title="Verkleinern">${icon("pnMinus")}</button><button type="button" class="icon-btn" data-act="vpZoom" data-v="1.25" aria-label="Vergrößern" title="Vergrößern">${icon("pnPlus")}</button>
    <button type="button" class="btn-tonal sm vp-dr" data-act="vpDrucken">${icon("druck")}<span>Drucken / PDF</span></button><i class="pw-br" aria-hidden="true"></i>`;
  const blaetter=`<nav class="vp-bl" aria-label="Blätter">${S.map((x,i)=>`<button type="button" data-act="vpBlatt" data-v="${i}" ${i===b?'aria-current="true"':""}><span class="vp-bn">${i+1}</span><span class="vp-bt"><b>${esc(x.titel)}</b><small>${esc(x.unter||"")}</small></span></button>`).join("")}</nav>`;
  const hw={hand:B.art==="hs"?"Abgang antippen – rechts Leitung, Länge, Klemmen ergänzen.":"Blatt links wählen. Im Hauptstromlaufplan lassen sich die Abgänge antippen.",stift:"Auf dem Blatt zeichnen – z. B. Änderungen markieren.",text:"Auf das Blatt tippen, an die der Text soll."}[VP.werk];
  return pwHuelle(pwKopf({titel:M.v.name||"Verteiler",sub:["Verteilerplan",M.D.kunde].filter(Boolean).join(" · "),mitte:werk,rechts}),
    `${blaetter}<div class="vp-mitte"><div class="vp-buehne${VP.werk!=="hand"?" zeichnen":""}" id="vpB"><div class="vp-blatt" id="vpBlatt">${B.svg}</div></div><p class="vp-hw">${esc(hw)}${VP.werk!=="hand"&&pnEintraege(vpNotizId(B.key)).length?` <button type="button" class="btn-text" data-act="vpUndo">${icon("pnUndo")}Rückgängig</button>`:""}</p></div>
    <aside class="vp-panel" id="vpPanel">${vpPanel(M,B,darf)}</aside>`,"pw-vplan"); }
function vpPanel(M,B,darf){ const k=VP.sel&&M.kreise.find(x=>x.id===VP.sel), dis=darf?"":"disabled";
  if(k){ const kl=[...k.funk.map((f,i)=>f.startsWith("L")?`${k.kl[i]} (${f==="L"?k.ph:f})`:f),...k.res.map(n=>`${n} (?)`)];
    return `<div class="vp-pk"><div class="vp-ph"><span><b>${esc(k.kz)}</b> ${esc(k.bez||"Stromkreis")}</span><button type="button" class="icon-btn" data-act="vpSelWeg" aria-label="Auswahl aufheben">${icon("close")}</button></div>
      <p class="meta">${esc([k.schutz,k.p3?"3-polig":"1-polig",k.rcdKz&&`hinter ${k.rcdKz}`,k.rcbo&&"FI/LS"].filter(Boolean).join(" · "))}</p>
      <fieldset class="vp-fs" ${dis}>
      ${tf("vpT2","Ort / zweite Zeile",k.vp.t2||"",{form:true,ph:k.t2Auto||"z. B. Küche"})}
      ${tf("vpKab","Leitung",k.kabRoh,{form:true,ph:k.p3?"NYM-J 5×2,5":"NYM-J 3×1,5"})}
      <div class="chips vp-chips">${VP_KAB.map(x=>`<button type="button" class="chip" data-act="vpKabW" data-v="${esc(x)}" aria-pressed="${x===k.kabRoh}">${esc(x)}</button>`).join("")}</div>
      <div class="vp-2">${tf("vpM","Länge",k.m!=null?String(k.m).replace(".",","):"",{form:true,im:"decimal",sfx:"m"})}${tf("vpW","Kabel-BMK",k.vp.w||"",{form:true,ph:k.wAuto})}</div>
      ${k.p3?"":`<div class="lbl">Phase</div>${seg("vpPh",k.vp.ph||"",[["",`Auto · ${k.phAuto}`],["L1","L1"],["L2","L2"],["L3","L3"]])}`}
      <div class="lbl">Piktogramm</div><div class="vp-pik">${VP_SYM.map(([s,t])=>`<button type="button" data-act="vpSym" data-v="${s}" aria-pressed="${(k.vp.sym||"")===s}" title="${esc(t)}"><svg viewBox="-5 -1 10 10" aria-hidden="true">${VPG.verbraucher(0,0,s||k.symAuto)}</svg><span>${esc(t)}</span></button>`).join("")}</div>
      ${tf("vpLeiste","Klemmleiste",k.vp.leiste||"",{form:true,ph:k.leisteAuto})}
      </fieldset>
      <div class="vp-erg"><div><span>ΔU bei ${k.In?String(k.In).replace(".",",")+" A":"In"}</span><b>${k.du?k.du+" %":"–"}</b></div><div><span>Klemmen ${esc(k.leiste)}</span><b>${esc(kl.join(" · "))}</b></div>${k.reserve?`<div><span>Reserveadern</span><b>${k.reserve}</b></div>`:""}</div>
      ${k.du===""?`<p class="meta">Für ΔU braucht der Abgang Leitung mit Querschnitt, Länge und eine Absicherung wie B16.</p>`:""}
      <button type="button" class="btn-text vp-zumvt" data-act="vpZumVt">${icon("pwVt")}Im Verteiler öffnen</button></div>`; }
  const P=M.v.vplan||{}, offen=M.kreise.filter(k=>!k.kabRoh||k.m==null).length;
  return `<div class="vp-pk"><div class="vp-ph"><span><b>Blatt ${(VP.S||[]).indexOf(B)+1}</b> ${esc(B.titel)}</span></div>
    ${offen?`<p class="vp-off">${icon("warn")}<span>${offen} von ${M.kreise.length} Abgängen ohne Leitung oder Länge – im Hauptstromlaufplan antippen und ergänzen.</span></p>`:M.kreise.length?`<p class="meta">Alle Abgänge haben Leitung und Länge.</p>`:""}
    <div class="lbl">Planangaben</div><fieldset class="vp-fs" ${dis}>
    <div class="vp-2">${tf("vpNr","Plan-Nr.",P.nr||"",{form:true,ph:"z. B. IRR-2026-0148"})}${tf("vpIdx","Index",P.index||"",{form:true,ph:"0"})}</div>
    <div class="vp-2">${tf("vpAnl","Anlage (=)",P.anl||"",{form:true,ph:"="})}${tf("vpOrt","Ort (+)",P.ort||"",{form:true,ph:`+${M.v.name||"UV"}`})}</div>
    ${tf("vpEinsp","Einspeisung",P.einsp||"",{form:true,ph:"z. B. von -Q1 Hauptschalter, NYM-J 5×10"})}
    <div class="vp-2">${tf("vpAng","Angebotsnr.",P.angebot||"",{form:true})}${tf("vpBest","Bestätigt",P.best||"",{form:true})}</div></fieldset>
    <p class="meta">Kunde, Anschrift, Datum und Ersteller kommen aus dem Verteiler. Klemmleisten: je RCD-Gruppe -X1, -X2 …, Reserveadern aus der Leitung.</p>
    <button type="button" class="btn-text vp-zumvt" data-act="vpZumVt">${icon("pwVt")}Im Verteiler öffnen</button></div>`; }

/* Größe des Blatts: ganz sichtbar (Zoom 1), Plus/Minus vergrößert, Bühne scrollt */
function vpMount(){ const b=document.getElementById("vpB"), el=document.getElementById("vpBlatt"); if(!b||!el) return; const r=b.getBoundingClientRect();
  const w0=Math.max(280,Math.min(r.width-24,(r.height-24)*420/297)); el.style.width=Math.round(w0*VP.z)+"px"; }
addEventListener("resize",()=>{ if(nav&&nav.v==="vplan") vpMount(); });
function vpSk(id){ const g=vtGeb(nav.g), s=g&&g.stromkreise.find(x=>x.id===id); return s?{g,s}:null; }
function vpSetzSk(feld,wert){ if(!vpDarf()) return; const r=vpSk(VP.sel); if(!r) return; const {g,s}=r; wert=String(wert??"").trim();
  if(feld==="leitung"){ if(wert) s.leitung=wert; else delete s.leitung; }
  else if(feld==="laenge"){ const n=parseFloat(wert.replace(",",".")); if(n>=0) s.laenge=n; else delete s.laenge; }
  else { s.vp=s.vp||{}; if(wert) s.vp[feld]=wert; else delete s.vp[feld]; if(!Object.keys(s.vp).length) delete s.vp; }
  ecGebSpeichern(g); render(); }
function vpSetzPlan(feld,wert){ if(!vpDarf()) return; const g=vtGeb(nav.g), v=g&&g.verteiler.find(x=>x.id===nav.id); if(!v) return; wert=String(wert??"").trim();
  v.vplan=v.vplan||{}; if(wert) v.vplan[feld]=wert; else delete v.vplan[feld]; if(!Object.keys(v.vplan).length) delete v.vplan; v.updated=Date.now(); ecGebSpeichern(g); render(); }
const VP_FELD={f_vpT2:["sk","t2"],f_vpKab:["sk","leitung"],f_vpM:["sk","laenge"],f_vpW:["sk","w"],f_vpLeiste:["sk","leiste"],f_vpNr:["pl","nr"],f_vpIdx:["pl","index"],f_vpAnl:["pl","anl"],f_vpOrt:["pl","ort"],f_vpEinsp:["pl","einsp"],f_vpAng:["pl","angebot"],f_vpBest:["pl","best"]};
document.addEventListener("change",e=>{ const f=e.target&&VP_FELD[e.target.id]; if(!f||nav.v!=="vplan") return; (f[0]==="sk"?vpSetzSk:vpSetzPlan)(f[1],e.target.value); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&VP_FELD[e.target.id]&&nav.v==="vplan"){ e.preventDefault(); e.target.blur(); } });

/* ---- Zeichnen auf dem Blatt (Stift, Text) ---- */
function vpPunkt(ev){ const svg=document.querySelector("#vpBlatt svg"); if(!svg) return null; const m=svg.getScreenCTM(); if(!m) return null; const p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(m.inverse()); return [+p.x.toFixed(1),+p.y.toFixed(1)]; }
const vpBlattKey=()=>{ const S=VP.S||[]; const b=S[Math.max(0,Math.min(+nav.b||0,S.length-1))]; return b?b.key:"deck"; };
function vpNotiz(o){ if(!vpDarf()) return; const r={id:uid(),planId:vpNotizId(vpBlattKey()),gw:"strom",...o}; saveRec("planeintraege",r,true); render(); }
let VP_ZUG=null;
document.addEventListener("pointerdown",e=>{ if(nav.v!=="vplan"||VP.werk!=="stift"||!e.target.closest||!e.target.closest("#vpBlatt svg")) return; const p=vpPunkt(e); if(!p) return;
  e.preventDefault(); const svg=document.querySelector("#vpBlatt svg"); const pl=document.createElementNS("http://www.w3.org/2000/svg","polyline");
  pl.setAttribute("fill","none"); pl.setAttribute("stroke","#D7262E"); pl.setAttribute("stroke-width",".5"); pl.setAttribute("stroke-linecap","round"); svg.appendChild(pl);
  VP_ZUG={pts:[p],pl}; pl.setAttribute("points",p.join(",")); try{ e.target.setPointerCapture(e.pointerId); }catch(x){} });
document.addEventListener("pointermove",e=>{ if(!VP_ZUG) return; const p=vpPunkt(e); if(!p) return; const l=VP_ZUG.pts[VP_ZUG.pts.length-1]; if(Math.hypot(p[0]-l[0],p[1]-l[1])<.6) return; VP_ZUG.pts.push(p); VP_ZUG.pl.setAttribute("points",VP_ZUG.pts.map(q=>q.join(",")).join(" ")); });
document.addEventListener("pointerup",()=>{ if(!VP_ZUG) return; const z=VP_ZUG; VP_ZUG=null; if(z.pts.length>1) vpNotiz({typ:"skizze",pts:z.pts}); else z.pl.remove(); });
let VP_TXT=null;
function vpTextDlg(p){ VP_TXT=p; dialog("Text auf dem Blatt",`<div class="fg1">${tf("vpTx","Text","",{form:true,ph:"z. B. Leitung geändert 12/2026"})}</div>`,
  `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="vpTextOk">Einfügen</button>`); setTimeout(()=>document.getElementById("f_vpTx")?.focus(),60); }

/* ---- Drucken: alle Blätter A3 quer, ohne Auswahl ---- */
function vpDruckWeg(){ document.getElementById("vpDruck")?.remove(); document.getElementById("vpDruckSeite")?.remove(); document.body.classList.remove("vp-druckt"); }
function vpDrucken(){ const M=vpModell(nav.g,nav.id); if(!M) return; vpDruckWeg();
  const S=VPG.satz(M,{farbe:VP.farbe,notiz:vpNotizSvg}), box=document.createElement("div"); box.id="vpDruck";
  box.innerHTML=S.map(x=>`<div class="vp-dseite">${x.svg}</div>`).join("");
  const st=document.createElement("style"); st.id="vpDruckSeite";
  st.textContent=`@page{size:420mm 297mm;margin:0}@media print{html,body{width:420mm!important;height:auto!important;min-height:0!important;overflow:visible!important;background:#fff!important}body.vp-druckt>*:not(#vpDruck){display:none!important}body.vp-druckt #vpDruck{display:block!important}.vp-dseite{width:420mm;height:297mm;break-after:page;page-break-after:always;overflow:hidden}.vp-dseite:last-child{break-after:auto;page-break-after:auto}.vp-dseite svg{display:block;width:420mm;height:297mm}}`;
  document.head.appendChild(st); document.body.appendChild(box); document.body.classList.add("vp-druckt");
  document.title=`Verteilerplan ${M.v.name||""} ${M.D.kunde||""}`.trim();
  setTimeout(()=>{ window.print(); setTimeout(()=>addEventListener("pointerdown",()=>{ vpDruckWeg(); document.title=document.title.replace(/^Verteilerplan.*$/,"Gebäudetechnik"); },{once:true,capture:true}),1500); },80); }

document.addEventListener("click",e=>{ if(nav.v==="vplan"&&VP.werk==="text"){ const sv=e.target.closest&&e.target.closest("#vpBlatt svg"); if(sv){ const p=vpPunkt(e); if(p&&vpDarf()){ e.preventDefault(); e.stopPropagation(); vpTextDlg(p); } return; } }
  if(nav.v==="vplan"&&VP.werk==="hand"){ const h=e.target.closest&&e.target.closest("[data-vpk]"); if(h){ e.preventDefault(); e.stopPropagation(); VP.sel=VP.sel===h.dataset.vpk?null:h.dataset.vpk; render(); return; } }
  const b=e.target.closest&&e.target.closest('[data-act^="vp"]'); if(!b) return; const a=b.dataset.act; if(!/^vp[A-Z]/.test(a)) return;
  e.stopPropagation(); e.preventDefault();
  switch(a){
    case "vpAuf": VP.sel=null; VP.werk="hand"; VP.z=1; go({v:"vplan",g:b.dataset.g,id:b.dataset.id,b:0,zur:nav.v==="pw"?{v:"pw",k:"vt",kunde:nav.kunde||""}:{...nav}}); return;
    case "vpBlatt": nav.b=+b.dataset.v||0; VP.sel=null; render(); document.getElementById("vpB")?.scrollTo(0,0); return;
    case "vpWerk": VP.werk=b.dataset.v; render(); return;
    case "vpFarbe": VP.farbe=b.dataset.v==="f"; render(); return;
    case "vpZoom": VP.z=Math.max(.5,Math.min(4,VP.z*(+b.dataset.v||1))); vpMount(); return;
    case "vpSelWeg": VP.sel=null; render(); return;
    case "vpKabW": vpSetzSk("leitung",b.dataset.v); return;
    case "vpPh": vpSetzSk("ph",b.dataset.v); return;
    case "vpSym": vpSetzSk("sym",b.dataset.v); return;
    case "vpZumVt": go({v:"vt",g:nav.g,id:nav.id}); return;
    case "vpDrucken": vpDrucken(); return;
    case "vpUndo": { const E=pnEintraege(vpNotizId(vpBlattKey())).filter(x=>pnDarfE(x)); const x=E[E.length-1]; if(!x) return; x.deleted=true; saveRec("planeintraege",x); render(); return; }
    case "vpTextOk": { const t=String(formVals().vpTx||"").trim(); closeOverlays(); if(t&&VP_TXT) vpNotiz({typ:"text",x:VP_TXT[0],y:VP_TXT[1],text:t.slice(0,200)}); VP_TXT=null; return; }
  } },true);
