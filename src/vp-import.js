/* ===== HagerCAD-PDF übernehmen (Max 29.11.2026) =====
   Ein mit hagercad erzeugtes PDF enthält echten Text mit Lage. Aus den Seiten „Hauptstromlaufplan“ liest die App:
   Geräte (-F1.0 RCD mit mA, -F1.1 LS mit Charakteristik/Nennstrom, Polzahl aus den Anschlüssen 1/3/5/7), Aktoren (-D02 Kanal J),
   die Abgangstabelle (Kabel BMK, Typ, Querschnitt, Länge, Abgang BMK, Bezeichnung) und die Klemmen unter jedem Abgang (Leiste, L, N, PE, Reserve).
   Gruppen nach Hager-Konvention: -Fn.0 ist der RCD, -Fn.1 … die LS dahinter. Danach Abgleich mit dem Verteiler: neu, vorhanden, abweichend –
   übernommen wird nur, was angehakt ist. Das Original-PDF kommt in den Kundenordner unter „Pläne und Schaltpläne“. */
async function vpHagerLesen(buf){ const lib=await pdfjsLaden(), doc=await lib.getDocument({data:new Uint8Array(buf)}).promise, R={geraete:[],abgaenge:[],seiten:0,hs:0,hinweise:[],titel:""};
  for(let pn=1;pn<=doc.numPages;pn++){ const pg=await doc.getPage(pn), H=pg.getViewport({scale:1}).height, tc=await pg.getTextContent(); R.seiten++;
    /* Wörter mit Lage (y von oben), gedrehte Texte (Bezeichnungen) erkennen */
    const W=[]; tc.items.forEach(it=>{ const s=String(it.str||""); if(!s.trim()) return; const [a,b,,,e,f]=it.transform, rot=Math.abs(b)>Math.abs(a), sz=Math.hypot(a,b)||8;
      const teile=s.split(/(\s+)/); let off=0; const len=s.length||1, w=it.width||sz*len*.5;
      teile.forEach(t=>{ if(t.trim()){ const d=off/len*w; W.push({s:t,x:rot?e:e+d,y:rot?H-f-d:H-f,rot,sz}); } off+=t.length; }); });
    const txt=W.map(w=>w.s).join(" ");
    if(pn===1&&!R.titel){ const p=W.filter(w=>/Projektname/i.test(w.s))[0]; if(p) R.titel=W.filter(w=>Math.abs(w.y-p.y)<3&&w.x>p.x&&w.x<p.x+260).sort((a,b)=>a.x-b.x).map(w=>w.s).join(" "); }
    /* 02.12.2026 (Merten): Phase je Gerät aus dem Klemmenplan – über der Funktion „L3“ steht die Quelle „F81:2“ (beide gedreht, gleiche Spalte) */
    W.filter(w=>w.rot&&/^-?[A-Z]{1,3}[\d.]+?[:.]\d+$/.test(w.s)).forEach(w=>{ const l=W.find(v=>v.rot&&/^L[123]$/.test(v.s)&&Math.abs(v.x-w.x)<4&&v.y>w.y&&v.y-w.y<120); if(!l) return;
      const kz=w.s.replace(/^-/,"").match(/^([A-Z]{1,3}[\d.]+?)[:.]\d+$/)[1]; R.ph=R.ph||{}; if(!R.ph[kz]) R.ph[kz]=l.s; });
    /* 02.12.2026 (Merten Blatt 3): Busgeräte im Steuerstromlaufplan – BMK „D1“, darunter Typ „TYFS671D“ und KNX-Adresse „7.2.1“ bzw. „320 mA“,
       rechts im Kasten „Gateway“ (DALI-Gateway) oder „Spg.vers.“ (KNX-Spannungsversorgung) */
    if(/Steuerstromlaufplan/.test(txt)){ R.bus=R.bus||[];
      W.filter(w=>!w.rot&&/^-?[A-Z]{1,2}\d+$/.test(w.s)&&w.y>40&&w.y<H-90).forEach(b=>{ const kz=b.s.startsWith("-")?b.s:"-"+b.s; if(R.bus.some(d=>d.bmk===kz)) return;
        const U=W.filter(w=>!w.rot&&w.y>b.y+1&&w.y<b.y+30&&w.x>b.x-35&&w.x<b.x+6).sort((p,q)=>p.y-q.y), art=(U.find(w=>/^[A-Z]{2,6}\d{2,5}[A-Z]?$/.test(w.s))||{}).s;
        if(!art) return; const adr=(U.find(w=>/^\d+\.\d+\.\d+$/.test(w.s))||{}).s||"", mi=U.findIndex(w=>/^mA$/i.test(w.s)), ma=mi>0&&/^\d+$/.test(U[mi-1].s)?`${U[mi-1].s} mA`:"";
        const K=W.filter(w=>w.x>b.x+5&&w.x<b.x+130&&w.y>b.y-6&&w.y<b.y+45), ist=re=>K.some(w=>re.test(w.s));
        const typ=ist(/^Gateway$/i)||ist(/^DALI$/)?"daligw":ist(/^Spg\.?/i)||ist(/^Spannungsvers/i)?"knxsv":""; if(!typ) return;
        R.bus.push({bmk:kz,art,adr,ma,typ,t:typ==="knxsv"?"Spg.vers.":"Gateway"}); }); }
    /* 03.12.2026 (Rescue Service Blatt 8): Steuerung aus dem Steuerstromlaufplan – Zeitschaltuhr -P1, Dämmerungsschalter -P0 mit Fühler, Schütz -K0.
       Welcher Kontakt die Spule schaltet: die Kontaktnummern stehen in derselben Spalte wie „A1“. Klemmennummern (direkt unter „-X3.1“) zählen nicht. */
    if(/Steuerstromlaufplan/.test(txt)){ const DV=W.filter(w=>!w.rot&&/^-[PKQS]\d+$/.test(w.s)&&w.y>40&&w.y<H-90).sort((a,b)=>a.y-b.y||a.x-b.x);
      const XL=W.filter(w=>w.rot&&/^-X\d+(\.\d+)?$/.test(w.s)), istKl=n=>XL.some(x=>Math.abs(x.x-n.x)<10&&n.y>x.y-2&&n.y-x.y<30);
      const st=R.st=R.st||{geraete:[],pfade:[],leiste:""};
      if(XL.length&&!st.leiste){ const c={}; XL.forEach(x=>c[x.s]=(c[x.s]||0)+1); st.leiste=Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0]; }
      const neuG=[]; DV.forEach(d=>{ if(st.geraete.some(x=>x.bmk===d.s)||neuG.some(x=>x.bmk===d.s)) return;
        const code=(W.find(w=>!w.rot&&(/^[A-Z]{2,5}\d{2,4}[A-Z]?$/.test(w.s)||/^[A-Z]{3,5}$/.test(w.s))&&!/^(AC|DC)$/.test(w.s)&&w.y>d.y+1&&w.y<d.y+22&&Math.abs(w.x-d.x)<30)||{}).s||"";
        const a1=W.find(w=>/^A1$/.test(w.s)&&w.x>d.x&&w.x<d.x+45&&Math.abs(w.y-d.y)<16);
        const fu=W.find(w=>/^Fühler$/i.test(w.s)&&w.x>d.x&&w.x<d.x+240&&w.y>d.y&&w.y<d.y+90);
        let typ=a1?(/^EPN|^ETS/.test(code)?"stoss":"schuetz2"):fu?"daemmer":/^-P/.test(d.s)?"uhr":"relais";
        if(typ==="schuetz2"&&W.some(w=>/^[5-8]$/.test(w.s)&&Math.abs(w.x-a1.x)<45&&w.y>a1.y+40&&w.y<a1.y+110)) typ="schuetz4";
        /* Anschlüsse L/N: Nummer direkt über dem Buchstaben (z. B. EE181: L = 2, N = 1) */
        const pins={}; W.filter(w=>!w.rot&&/^[LN]$/.test(w.s)&&w.x>d.x+20&&w.x<d.x+90&&Math.abs(w.y-d.y)<20).forEach(l=>{ const n=W.filter(v=>/^\d{1,2}$/.test(v.s)&&Math.abs(v.x-l.x)<12&&l.y-v.y>0&&l.y-v.y<16&&!istKl(v)).sort((p,q)=>Math.abs(p.x-l.x)-Math.abs(q.x-l.x))[0]; if(n) pins[l.s]=n.s; });
        if(pins.L&&pins.L===pins.N){ delete pins.L; delete pins.N; }
        neuG.push({bmk:d.s,x:d.x,y:d.y,typ,art:code,a1:a1?{x:a1.x,y:a1.y}:null,fu:fu?{x:fu.x,y:fu.y}:null,pins}); });
      /* Treiber jeder Spule: Kontaktnummern in der Spalte von A1, oberhalb der Spule, im Kasten eines anderen Geräts */
      neuG.filter(c=>c.a1).forEach(c=>{ const N=W.filter(w=>/^\d{1,2}$/.test(w.s)&&Math.abs(w.x-c.a1.x-4)<14&&w.y<c.a1.y-6&&!istKl(w)).sort((a,b)=>a.y-b.y);
        const drv=neuG.filter(g=>g!==c&&!g.a1).find(g=>N.some(n=>n.x>g.x-25&&n.x<g.x+170&&n.y>g.y-20&&n.y<g.y+95)); if(!drv) return;
        const P=N.filter(n=>n.x>drv.x-25&&n.x<drv.x+170&&n.y>drv.y-20&&n.y<drv.y+95).map(n=>n.s); if(P.length>=2){ drv.pins["11"]=P[0]; drv.pins["14"]=P[P.length-1]; } c.drv=drv.bmk; });
      /* Fühler am Dämmerungsschalter: die beiden Nummern unter „Fühler“ */
      neuG.filter(g=>g.typ==="daemmer"&&g.fu).forEach(g=>{ const F=W.filter(w=>/^\d$/.test(w.s)&&w.x>g.fu.x-6&&w.x<g.fu.x+34&&w.y>g.fu.y&&w.y<g.fu.y+26).sort((a,b)=>a.x-b.x); if(F.length>=2){ g.pins.S1=F[0].s; g.pins.S2=F[1].s; } });
      st.geraete.push(...neuG); }
    if(!/Hauptstromlaufplan/.test(txt)) continue; R.hs++;
    /* Ordnungsziffern 1:1 übernehmen: Schienen am rechten Rand (erstes Blatt, „L1 1“ … „PE 9“) und Pfeile zur Steuerung („10“ unter „L3“) */
    if(R.hs===1){ const Wd=pg.getViewport({scale:1}).width; W.filter(l=>!l.rot&&/^(L[123]|N|PE)$/.test(l.s)&&l.x>Wd*.75).forEach(l=>{ const n=W.find(u=>!u.rot&&/^\d{1,2}$/.test(u.s)&&Math.abs(u.y-l.y)<2&&u.x>l.x&&u.x<l.x+25); if(n){ R.railNr=R.railNr||{}; if(!R.railNr[l.s]) R.railNr[l.s]=+n.s; } }); }
    W.filter(w=>w.rot&&/^\d{1,2}$/.test(w.s)).forEach(w=>{ const l=W.find(v=>v.rot&&/^(L[123]|N)$/.test(v.s)&&Math.abs(v.x-w.x)<1.5&&v.y<w.y&&w.y-v.y<14); if(l) (R.stNr=R.stNr||[]).push({x:w.x,p:l.s,n:+w.s,seite:pn}); });
    /* 02.12.2026 (Merten-Plan): Ziele herausgeführter Adern am Blattrand, z. B. „x  D1, 7.2.1, DA+“ – Gerät, KNX-Adresse, Signal */
    const ZIEL=[]; W.forEach(w=>{ if(!/^DA[+\-−]$/.test(w.s)) return; const row=W.filter(u=>Math.abs(u.y-w.y)<3&&u.x<w.x&&u.x>w.x-140);
      const dev=row.find(u=>/^-?[A-Z]{1,3}\d+,?$/.test(u.s)), adr=row.find(u=>/^\d+\.\d+\.\d+,?$/.test(u.s));
      if(dev) ZIEL.push({dev:"-"+dev.s.replace(/,$/,"").replace(/^-/,""),adr:adr?adr.s.replace(/,$/,""):"",sig:w.s.replace(/[-−]$/,"−"),y:w.y,nr:(row.find(u=>/^\d{1,2}$/.test(u.s))||{}).s||""}); });
    const zeile=(re,x1=120)=>{ const L=W.filter(w=>w.x<x1&&!w.rot), Z={}; L.forEach(w=>{ const k=Math.round(w.y/3); (Z[k]=Z[k]||[]).push(w); });
      const hit=Object.values(Z).map(a=>a.sort((p,q)=>p.x-q.x)).find(a=>re.test(a.map(w=>w.s).join(" "))); return hit?hit[0].y:null; };
    const yW=zeile(/^Kabel BMK/), yTyp=zeile(/^Kabel Typ/), yQ=zeile(/^Querschnitt/), yLen=zeile(/^Kabel L/), yA=zeile(/^Abgang BMK/), yIb=zeile(/^Strom Ib/), yNr=zeile(/^Nummer/);
    const yTab=[yW,yTyp,yQ,yLen,yA,yIb,yNr].filter(v=>v!=null), yTab0=yTab.length?Math.min(...yTab):null, yTab1=yTab.length?Math.max(...yTab):null;
    const nah=(w,x,y,dx,dy)=>Math.abs(w.x-x)<=dx&&Math.abs(w.y-y)<=dy;
    /* Geräte: BMK im oberen Bereich, Anschlüsse rechts daneben, Werte darunter */
    const yMaxGer=yTab0?yTab0-60:H*.5;
    const B=W.filter(w=>/^-?[FQ]\d+(\.\d+)?$/.test(w.s)&&!w.rot&&w.y<yMaxGer&&w.y>H*.08).sort((a,b)=>a.x-b.x);
    B.forEach((d,i)=>{ const xn=i<B.length-1?B[i+1].x:d.x+120;
      const pins=W.filter(w=>/^[1-8]$/.test(w.s)&&Math.abs(w.y-d.y)<10&&w.x>d.x+8&&w.x<Math.min(xn-4,d.x+90)), odd=pins.filter(w=>+w.s%2===1);
      const um=W.filter(w=>w.x>d.x-8&&w.x<d.x+40&&w.y>d.y+6&&w.y<d.y+60&&!/^-/.test(w.s));
      const ma=um.find((w,j)=>w.s==="mA"||/^\d+mA$/.test(w.s)), maW=ma&&(/\d/.test(ma.s)?ma.s.replace(/mA/,""):(um.filter(w=>Math.abs(w.y-ma.y)<3&&w.x<ma.x).sort((a,b)=>b.x-a.x)[0]||{}).s);
      const ch=um.find(w=>/^[BCDKZE]$/.test(w.s)), einheit=w=>(um.find(u=>Math.abs(u.y-w.y)<3&&u.x>w.x&&u.x<w.x+14&&/^[a-zA-Z]+$/.test(u.s))||{}).s||"";
      /* 02.12.2026: „6 kA“ steht auch am LS – Überspannungsschutz nur mit kV (Bug: alle LS wurden SPD) */
      const spd=um.some(w=>w.s==="kV"), zahlen=um.filter(w=>/^\d+([.,]\d+)?$/.test(w.s)&&(!ma||Math.abs(w.y-ma.y)>=3)&&einheit(w)!=="kA"&&einheit(w)!=="kV"), In=zahlen.length?zahlen.sort((a,b)=>a.y-b.y)[0].s:"";
      const typ=ma?((um.filter(w=>/^(A|AC|F|B\+?|EV)$/.test(w.s)&&w.y>ma.y+3).sort((p,q)=>p.y-q.y)[0])||{}).s||"":"";
      const kz=d.s.startsWith("-")?d.s:"-"+d.s, rcbo=!!ma&&!!ch, kA=(um.find(w=>einheit(w)==="kA")||{}).s||"";
      R.geraete.push({kz,x:d.x,y:d.y,pins:pins.map(w=>w.x),pole:Math.max(1,odd.length),rcd:!!ma&&!rcbo,rcbo,spd,idn:maW||"",ch:ch?ch.s:"",In,typ:ma?typ:"",kA,code:(um.find(w=>/^[A-Z]{3}$/.test(w.s))||{}).s||"",seite:pn}); });
    /* Bezeichnungsspalten (gedreht, unter der Tabelle) – auch für LS ohne Abgang (z. B. „Daligateway“) */
    const yB0=(yTab1||H*.7)+8;
    { const Z=[]; W.filter(w=>w.rot&&w.y>yB0&&w.y<H-74&&w.x>80&&!/^(Bezeichnung|Abgänge)$/.test(w.s)).sort((p,q)=>p.x-q.x).forEach(w=>{ let z=Z.find(z=>Math.abs(z.x-w.x)<3); if(!z){ z={x:w.x,w:[]}; Z.push(z); } z.w.push(w); });
      const S=[]; Z.forEach(z=>{ const t=z.w.sort((p,q)=>q.y-p.y).map(w=>w.s).join(" ").trim(); const g=S[S.length-1]; if(g&&z.x-g.x1<26) { g.zeilen.push(t); g.x1=z.x; } else S.push({x:z.x,x1:z.x,zeilen:[t]}); });
      (R.bez=R.bez||[]).push(...S.map(b=>({...b,seite:pn}))); }
    /* Abgänge: Spalten über „A…“ in der Zeile Abgang BMK; ohne diese Zeile (ältere Pläne) über die Klemmleiste „X…“ unter jedem Abgang */
    const XL=W.filter(w=>/^-?X[\d.]+$/.test(w.s)&&!w.rot&&w.y>H*.45&&(!yTab0||w.y<yTab0)).sort((a,b)=>a.x-b.x);
    const A=yA?W.filter(w=>/^-?A\d+$/.test(w.s)&&Math.abs(w.y-yA)<5).sort((a,b)=>a.x-b.x):XL;
    /* 02.12.2026 (Merten): Einspeisungsspalte – „E1“ in der Zeile Abgang BMK, darüber Kabel „W1“, darunter „Einspeisung HV1“ */
    const eW=yA!=null?W.find(w=>/^-?E\d+$/.test(w.s)&&Math.abs(w.y-yA)<5):null;
    if(eW&&!R.esp){ const lo=eW.x-45, hi=eW.x+45, nah=(y,re)=>y==null?"":((W.filter(w=>Math.abs(w.y-y)<5&&w.x>lo&&w.x<hi&&re.test(w.s)).sort((p,q)=>Math.abs(p.x-eW.x)-Math.abs(q.x-eW.x))[0])||{}).s||"";
      const bz=W.filter(w=>w.rot&&w.y>yB0&&w.y<H-74&&w.x>lo&&w.x<hi&&!/^(Einspeisung|Bezeichnung|Abgänge)$/i.test(w.s)).sort((p,q)=>p.x-q.x||q.y-p.y).map(w=>w.s);
      const mi=x=>x&&!x.startsWith("-")?"-"+x:x; R.esp={abg:mi(eW.s),w:mi(nah(yW,/^-?W\d/)),von:bz.join(" ").trim()}; }
    if(!A.length) continue;
    const dali=/DA[+\-−]|dali/i.test(txt);
    A.forEach((a,i)=>{ const xc=a.x+8, lo=i?(A[i-1].x+a.x)/2+8:Math.max(40,a.x-45), hi=i<A.length-1?(a.x+A[i+1].x)/2+8:a.x+75;
      const lx=XL.filter(w=>w.x>lo-10&&w.x<hi).sort((p,q)=>Math.abs(p.x-xc)-Math.abs(q.x-xc))[0], yT=lx?lx.y-23:null;
      const imZ=(y,re)=>y==null?"":W.filter(w=>w.y>y-5&&w.y<y+5&&w.x>lo&&w.x<hi&&w.x>60&&(!re||re.test(w.s))).sort((p,q)=>Math.abs(p.x-xc)-Math.abs(q.x-xc)).map(w=>w.s)[0]||"";
      const kw0=imZ(yW,/^-?W/), kw=kw0&&!kw0.startsWith("-")?"-"+kw0:kw0, ktyp=imZ(yTyp), kq0=imZ(yQ), klen=imZ(yLen);
      /* Querschnitt „1x3x2.5“ (Anzahl × Adern × mm²) → „3×2,5“ */
      const qm=String(kq0).match(/^(?:(\d+)\s*[x×]\s*)?(\d+)\s*[x×]\s*(\d+(?:[.,]\d+)?)$/i), kq=qm?`${qm[2]}×${qm[3].replace(".",",")}`:kq0;
      /* Bezeichnung: gedrehte Zeilen unter der Tabelle, je Zeile eine x-Lage */
      const BZ=W.filter(w=>w.y>yB0&&w.y<H-74&&w.x>lo&&w.x<hi&&w.x>60&&w.rot&&!(w.x<80&&/^(Bezeichnung|Abgänge)$/.test(w.s))), Z=[];
      BZ.sort((p,q)=>p.x-q.x).forEach(w=>{ let z=Z.find(z=>Math.abs(z.x-w.x)<3); if(!z){ z={x:w.x,w:[]}; Z.push(z); } z.w.push(w); });
      const zeilen=Z.map(z=>z.w.sort((p,q)=>q.y-p.y).map(w=>w.s).join(" ").replace(/\s+,/g,",").trim()).filter(Boolean);
      /* Klemmen unter dem Abgang */
      const K=yT==null?[]:W.filter(w=>Math.abs(w.y-yT)<6&&w.x>lo-10&&w.x<hi-10&&/^(\d+|N|PE)$/.test(w.s)).sort((p,q)=>p.x-q.x);
      const leiste=lx?(lx.s.startsWith("-")?lx.s:"-"+lx.s):"";
      let iN=K.findIndex(w=>w.s==="N"), iPE=K.findIndex(w=>w.s==="PE"), Lk, Res, zus=[];
      if(iN<0&&iPE<0&&K.length){ /* alle Klemmen nummeriert (Merten-Stil): Reihenfolge L…, N, PE, Rest = Zusatzadern („+/-“ am Abgang) bzw. Reserve */
        const gg=R.geraete.filter(g=>g.seite===pn&&!g.rcd).map(g=>({g,t:Math.min(...g.pins.concat([g.x+30]).map(px=>Math.abs(px-K[0].x)))})).sort((p,q)=>p.t-q.t)[0], np=gg&&gg.g.pole>=3?3:1;
        Lk=K.slice(0,np); iN=K.length>np?np:-1; iPE=K.length>np+1?np+1:-1; const rest=K.slice(np+2);
        const pm=W.some(w=>/^\+\/[-−]$/.test(w.s)&&w.x>lo-10&&w.x<hi);
        if(pm&&rest.length>=2){ zus=dali?[{f:"DA+",a:"BK",i:"RD"},{f:"DA−",a:"GY",i:"OG"}]:[{f:"+",a:"BK",i:"RD"},{f:"−",a:"GY",i:"OG"}]; Res=rest.slice(2);
          /* Ziel vom Blattrand übernehmen (ein Gateway je Blatt wie im Merten-Plan; bei mehreren das erste) – dann zeichnet der Plan die Adern durch */
          const d0=ZIEL[0]; if(d0){ const Zd=ZIEL.filter(q=>q.dev===d0.dev).sort((a,b)=>a.y-b.y), frei=[...Zd];
            /* erst nach Signal, sonst nach Reihenfolge – fängt Schreibfehler im Plan ab (Merten Blatt 2: zweimal „DA+“) */
            zus.forEach(z=>{ const i=frei.findIndex(q=>q.sig===z.f); if(i>=0){ const t=frei.splice(i,1)[0]; z.z=`${t.dev} ${z.f}`; if(t.adr) z.adr=t.adr; if(t.nr) z.nr=t.nr; } });
            zus.forEach(z=>{ if(!z.z&&frei.length){ const t=frei.shift(); z.z=`${t.dev} ${z.f}`; if(t.adr) z.adr=t.adr; if(t.nr) z.nr=t.nr; } }); } } else Res=rest; }
      else { Lk=K.slice(0,iN>=0?iN:iPE>=0?iPE:K.length).filter(w=>/^\d+$/.test(w.s)); Res=K.slice((iPE>=0?iPE:iN)+1).filter(w=>/^\d+$/.test(w.s)); }
      /* LS: dessen Anschlüsse über den Klemmen liegen, sonst der nächste links */
      const kx=K.map(w=>w.x), ls=R.geraete.filter(g=>g.seite===pn&&!g.rcd&&!g.spd).map(g=>({g,t:kx.length?Math.min(...g.pins.concat([g.x+30]).map(px=>Math.min(...kx.map(x=>Math.abs(x-px))))):Math.abs(g.x+40-xc)})).sort((p,q)=>p.t-q.t)[0];
      const akt=W.filter(w=>/^-[DK]\d+$/.test(w.s)&&w.x>lo-20&&w.x<hi&&w.y>(ls?ls.g.y||0:0)&&w.y<(yT||yA)).sort((p,q)=>Math.abs(p.x-xc)-Math.abs(q.x-xc))[0];
      /* 02.12.2026: Kontakte zwischen LS und Klemme (Zeitschaltuhr -P, Schütz -K, Schalter -Q) mit Klemmennummern und Querverweis */
      const yLs=ls&&ls.t<25?(ls.g.y||0):0, KT=W.filter(w=>/^-[KPQ]\d+$/.test(w.s)&&!w.rot&&w.x>lo-20&&w.x<hi&&w.y>yLs+15&&w.y<(yT||yA||H)).sort((p,q)=>p.y-q.y);
      const kontakte=yLs?KT.map((w,i)=>{ const y1=KT[i+1]?KT[i+1].y-12:(yT||yA||H); const P=W.filter(v=>/^\d{1,2}$/.test(v.s)&&v.x>w.x+12&&v.x<w.x+40&&v.y>w.y-13&&v.y<Math.min(y1,w.y+60)).sort((a,b)=>a.y-b.y).map(v=>v.s);
        const ref=(W.find(v=>/^\d+-[A-G],\d+$/.test(v.s)&&Math.abs(v.x-w.x)<10&&v.y>w.y&&v.y<w.y+40)||{}).s||""; return {bmk:w.s,pins:P.slice(0,3).join(" "),ref,bez:/^-P/.test(w.s)?"Zeitschaltuhr":/^-K/.test(w.s)?"Schütz":""}; }).slice(0,2):[];
      const kanal=akt&&/^-D/.test(akt.s)?(W.filter(w=>w.x>akt.x-30&&w.x<akt.x+40&&w.y>akt.y&&w.y<akt.y+14&&/^[A-Z]$/.test(w.s))[0]||{}).s:"";
      R.abgaenge.push({abg:/^-?A\d+$/.test(a.s)?(a.s.startsWith("-")?a.s:"-"+a.s):"",zus,kabel:kw,typ:ktyp,qs:kq,laenge:klen,zeilen,leiste,L:Lk.map(w=>w.s),N:iN>=0,PE:iPE>=0,reserve:Res.map(w=>w.s),ls:ls&&ls.t<25?ls.g.kz:"",akt:akt?`${akt.s}${kanal?" Kanal "+kanal:""}`:"",kontakte,seite:pn}); }); }
  /* Gruppen nach Hager-Konvention */
  const ger=new Map(); R.geraete.forEach(g=>{ if(!ger.has(g.kz)) ger.set(g.kz,g); });
  const num=kz=>kz.replace(/^-[A-Z]+/,"").split(".").map(Number);
  const G=[...ger.values()].sort((a,b)=>{ const p=num(a.kz), q=num(b.kz); return (p[0]-q[0])||((p[1]??-1)-(q[1]??-1)); });
  R.liste=G.map(g=>({...g,abg:R.abgaenge.filter(a=>a.ls===g.kz)}));
  const ohne=R.abgaenge.filter(a=>!a.ls); R.ohneLs=ohne;
  const ak=ohne.filter(a=>a.akt&&/^-D/.test(a.akt)), sch=ohne.filter(a=>a.akt&&/^-K/.test(a.akt));
  if(ak.length) R.hinweise.push(`${ak.length} Abgäng${ak.length===1?"":"e"} an KNX-Aktorkanälen (${ak.slice(0,3).map(a=>`${a.zeilen.join(" ")} über ${a.akt}`).join("; ")}) – noch nicht als Stromkreis angelegt.`);
  if(R.st&&R.st.geraete.length) R.hinweise.push(`Steuerstromlaufplan: ${R.st.geraete.map(d=>`${d.bmk}${d.art?" "+d.art:""}`).join(", ")} auf ${R.st.leiste||"eigener Leiste"} – wird als Steuerung übernommen.`);
  if(sch.length) R.hinweise.push(`${sch.length} Abgang${sch.length===1?"":"/Abgänge"} hinter einem Schütz (${sch.slice(0,3).map(a=>`${a.zeilen.join(" ") || a.leiste} über ${a.akt.split(" ")[0]}`).join("; ")}) – ohne eigenen LS, wird noch nicht als Abgang angelegt. Bitte am PC ergänzen.`);
  const rest=ohne.filter(a=>!a.akt); if(rest.length) R.hinweise.push(`${rest.length} Abgänge ohne erkennbaren LS: ${rest.map(a=>`${a.abg}${a.zeilen.length?" "+a.zeilen.join(" "):""}`).join(", ")}`);
  return R; }

/* ---- Vorschlag je Gerät: Eintrag für die Legende ---- */
function vpHagerEintraege(R){ const E=[];
  R.liste.forEach(g=>{ const a=g.abg[0];
    if(g.rcd){ E.push({art:"rcd",kz:g.kz,bez:"Fehlerstromschutzschalter",schutz:[g.In&&`${g.In} A`,g.idn&&`${g.idn} mA`].filter(Boolean).join(" / ")+(g.typ?` Typ ${g.typ}`:""),pole:g.pole}); return; }
    /* Bezeichnung: aus dem Abgang, sonst aus der Bezeichnungsspalte über dem LS (z. B. „Daligateway“ ohne eigene Klemmen) */
    const bs=!a&&R.bez?R.bez.filter(b=>b.seite===g.seite&&b.x>g.x-10&&b.x<g.x+70).sort((p,q)=>Math.abs(p.x-g.x-35)-Math.abs(q.x-g.x-35))[0]:null;
    /* 02.12.2026: in hagerCAD bricht eine lange Bezeichnung um („Licht Parkplatz vorn, Licht Uhr,“ / „Vordach“) – Zeilen mit Komma/Plus am Ende
       gehören zusammen; bei drei und mehr Zeilen ist die letzte der Ort (Wo), alles davor das Was */
    const z0=a?a.zeilen:bs?bs.zeilen:[], z=[]; z0.forEach(t=>{ if(z.length&&/[,+&\/–-]$/.test(z[z.length-1])) z[z.length-1]+=" "+t; else z.push(t); });
    if(z.length>2) z.splice(0,z.length-1,z.slice(0,-1).join(" "));
    const bez=z.join(" ").trim()||(/^-Q/.test(g.kz)||g.In>=35?"Hauptschalter":"");
    const schutz=g.ch&&g.In?`${g.ch}${g.In}${g.kA?` ${g.kA} kA`:""}${g.rcbo?` FI/LS ${g.idn||30} mA${g.typ?" Typ "+g.typ:""}`:""}`:g.In?`${g.In} A`:"";   /* 02.12.2026: Schaltvermögen mitnehmen */
    const adern=a?a.L.length+(a.N?1:0)+(a.PE?1:0)+a.reserve.length+(a.zus||[]).length:0;
    if(g.spd){ E.push({art:"ge",kz:g.kz,bez:"Überspannungsschutz",schutz:"",pole:g.pole}); return; }
    E.push({art:a||(g.ch&&+g.In<35)?"sk":"ge",kz:g.kz,bez,ph:g.pole>=3?"":((R.ph||{})[String(g.kz).replace(/^-/,"")]||""),was:z.length>1?z[0]:"",wo:z.length>1?z.slice(1).join(" "):"",code:g.code||"",steuer:!a&&!/^-Q/.test(g.kz)&&g.ch?true:false,stOrd:!a&&g.ch?Object.fromEntries((R.stNr||[]).filter(q=>q.seite===g.seite&&g.pins.some(px=>Math.abs(px-q.x)<8)).map(q=>[q.p,q.n])):{},zus:a?a.zus:[],zusHk:a&&a.zus&&a.zus.length&&g.rcbo?"1":"",schutz,pole:g.pole>=3?3:1,kabel:a?a.kabel:"",leitung:a&&(a.typ||a.qs)?`${a.typ||"NYM-J"} ${a.qs||""}`.trim():"",laenge:a&&a.laenge?parseFloat(String(a.laenge).replace(",",".")):null,
      leiste:a?a.leiste:"",adern,akt:a?a.akt:"",kontakte:a?a.kontakte||[]:[],abg:a?a.abg:"",reserve:a?a.reserve.length:0,mehr:g.abg.length>1?g.abg.length:0}); });
  return E; }

/* ---- Ablauf: PDF wählen → lesen → Vorschau → übernehmen ---- */
let VPI=null;
function vpImportStart(neu){ pnDateiWahl(async f=>{ try{ toast("HagerCAD-PDF wird gelesen …"); const buf=await f.arrayBuffer(), R=await vpHagerLesen(buf);
    if(!R.hs){ toast("Keine Seite „Hauptstromlaufplan“ gefunden – ist das ein hagercad-PDF?"); return; }
    VPI={datei:f,R,E:vpHagerEintraege(R),neu,an:null}; VPI.an=new Set(VPI.E.map((_,i)=>i)); vpImportDlg(); }
  catch(e){ console.error(e); toast("Das PDF ließ sich nicht lesen"); } },"application/pdf,.pdf"); }
function vpImportAbgleich(){ const r=VPI.neu?null:vsV(); const S=r?r.g.stromkreise.filter(s=>s.vId===r.v.id):[], Rc=r?r.g.rcds.filter(x=>x.vId===r.v.id):[];
  const norm=s=>String(s||"").toLowerCase().replace(/[^a-z0-9äöüß]/g,"");
  return VPI.E.map(e=>{ const alt=e.art==="rcd"?Rc.find(x=>norm(x.nr)===norm(e.kz)):S.find(s=>norm(s.nr)===norm(e.kz))||S.find(s=>e.bez&&norm(s.bez)===norm(e.bez));
    const st=!alt?"neu":e.art==="sk"&&alt.schutz&&e.schutz&&norm(alt.schutz)!==norm(e.schutz)?"abweichend":"vorhanden"; return {e,alt,st}; }); }
function vpImportDlg(){ const A=vpImportAbgleich(), R=VPI.R, n=x=>A.filter(a=>a.st===x).length;
  const zeile=(a,i)=>{ const e=a.e; return `<button type="button" class="vpi-z${e.art==="rcd"?" rcd":""}" data-act="vpiTog" data-v="${i}" aria-pressed="${VPI.an.has(i)}"><span class="vpi-h">${icon("check")}</span><b>${esc(e.kz)}</b><span class="vpi-t">${esc(e.bez||(e.art==="rcd"?"RCD":"–"))}<small>${esc([e.schutz,e.pole===3&&"3-polig",e.kabel,e.leitung,e.laenge!=null&&`${String(e.laenge).replace(".",",")} m`,e.leiste&&`${e.leiste}${e.adern?` · ${e.adern} Adern`:""}`,(e.kontakte&&e.kontakte.length?`über ${e.kontakte.map(c=>c.bmk).join(" + ")}`:e.akt&&`über ${e.akt}`),e.mehr&&`${e.mehr} Abgänge`].filter(Boolean).join(" · "))}</small></span><span class="vpi-st ${a.st}">${a.st}</span></button>`; };
  /* 02.12.2026 (Max): großes Fenster – oben Eckdaten und Ziel fest, die Liste scrollt, Knöpfe bleiben unten stehen */
  const zahl=(t,v)=>`<span>${t} <b>${v}</b></span>`;
  dialog("HagerCAD-PDF übernehmen",`<div class="vpix-kopf">${zahl("Datei",esc(VPI.datei.name))}${zahl("Seiten",R.seiten)}${zahl("Hauptstromlauf",R.hs)}${zahl("Stromkreise",VPI.E.filter(e=>e.art==="sk").length)}${zahl("RCD",VPI.E.filter(e=>e.art==="rcd").length)}${zahl("neu",n("neu"))}${n("vorhanden")?zahl("vorhanden",n("vorhanden")):""}${n("abweichend")?zahl("abweichend",n("abweichend")):""}</div>
    ${VPI.neu||R.hinweise.length?`<div class="vpix-mitte${VPI.neu?"":" nur-hinw"}${R.hinweise.length?"":" ohne-hinw"}">${VPI.neu?`<div class="vpix-ziel">${tf("vpiName","Bezeichnung des Verteilers",R.titel?"HV":"Verteiler",{form:true})}${sf("ecKunde","Kunde","",kundenOpts(),{form:true})}<div id="ecOrtFeld">${ecOrtFeld("")}</div></div>`:""}${R.hinweise.length?`<div class="vpix-hinw">${icon("warn")}<div>${R.hinweise.map(h=>`<p>${esc(h)}</p>`).join("")}</div></div>`:""}</div>`:""}
    <div class="vpi-l">${A.map(zeile).join("")}</div>`,
    `<p class="vpix-fuss">Vorhandene Einträge werden ergänzt (Leitung, Länge, Kabel-BMK, Klemmleiste). Abweichende Absicherungen bleiben, wie sie im Verteiler stehen. Das PDF kommt in den Kundenordner.</p><button class="btn-text" data-act="vpiAlle">Alle / keine</button><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="vpiOk">Übernehmen</button>`,{breit:true,gross:true}); }
/* Max 02.12.2026: ein importierter HV wurde als Unterverteiler mit Hager-volta-Gehäuse (3 Reihen, 36 TE) angelegt – die 62 TE lagen
   verstreut darin. Jetzt: Art aus dem Namen (HV/Haupt/Zähler → Hauptverteiler, sonst UV), freie Reihenzahl aus der belegten Teilung
   plus ca. 20 % Reserve, kein Gehäusemodell geraten. Gilt auch für früher importierte Verteiler ohne Art. */
function vpiArtSetz(g,v){ if(!g||!v||v.art) return false; const L=vtL(g.id,v.id), E=(L&&L.eintraege)||[];
  const te=E.reduce((a,e)=>a+(+e.te||(e.art==="rcd"?(+e.pole===2?2:4):(+e.pole||1))),0), hv=/^(n?s?hv|zs)\b|haupt|zähler/i.test(String(v.name||""));
  v.art=hv?"hv":"uv"; v.teReihe=12; v.reihen=Math.max(2,Math.ceil(te*1.2/12)); if(!hv) v.typFrei=true; return true; }
async function vpImportOk(){ if(!VPI) return; const F=formVals(); let gid=nav.g, vId=nav.id;
  if(VPI.neu){ const ortId=F.ecOrt||(F.ecKunde?"k:"+F.ecKunde:""); if(!ortId){ toast("Bitte einen Kunden wählen"); return; } const g=ecGeb(ortId); vId=uid();
    g.verteiler.push({id:vId,name:F.vpiName||"Verteiler",stand:ecHeute(),ersteller:ME.name||"",bmkFest:true}); ecGebSpeichern(g); gid=g.id; }
  else { const g0=vtGeb(gid), v0=g0&&g0.verteiler.find(x=>x.id===vId); if(v0&&!(g0.stromkreise.some(s=>s.vId===vId))){ v0.bmkFest=true; ecGebSpeichern(g0); } }
  const A=vpImportAbgleich().filter((_,i)=>VPI.an.has(i)), L=vtL(gid,vId); if(!L){ toast("Verteiler nicht gefunden"); return; }
  const E=L.eintraege; let neu=0, erg=0;
  /* Frühere Fehl-Übernahme (bis 1.79.0 wurden LS mit „6 kA“ als Überspannungsschutz angelegt): gleiches Kennzeichen als Gerät → ersetzen */
  const nk=s=>String(s||"").toLowerCase().replace(/[^a-z0-9.]/g,""), kzNeu=new Set(A.filter(x=>!x.alt&&x.e.art!=="ge").map(x=>nk(x.e.kz)));
  for(let i=E.length-1;i>=0;i--) if(E[i].art==="ge"&&kzNeu.has(nk(E[i].kz))) E.splice(i,1);
  A.forEach(({e,alt})=>{ if(alt){ erg++; return; } neu++; const n={id:uid(),art:e.art,kz:e.kz,bez:e.bez,schutz:e.schutz,...(e.code?{code:e.code}:{}),...(e.art==="sk"?{pole:e.pole}:{}),...(e.art==="rcd"&&e.pole===2?{te:2}:{})};
    if(e.art==="sk"&&e.was&&typeof legTeileSetzen==="function") legTeileSetzen(n,e.was,e.wo); E.push(n); });
  vtSchreiben(L);
  /* Plandaten an die Stromkreise */
  const g=vtGeb(gid), norm=s=>String(s||"").toLowerCase().replace(/[^a-z0-9äöüß]/g,"");
  A.forEach(({e,alt})=>{ if(e.art!=="sk") return; const s=alt&&alt.vId===vId?g.stromkreise.find(x=>x.id===alt.id):g.stromkreise.find(x=>x.vId===vId&&norm(x.nr)===norm(e.kz)); if(!s) return;
    if(e.leitung&&!s.leitung) s.leitung=e.leitung; if(e.laenge!=null&&s.laenge==null) s.laenge=e.laenge;
    s.vp=s.vp||{}; if(e.kabel) s.vp.w=e.kabel; if(e.leiste) s.vp.leiste=e.leiste; if(e.adern) s.vp.adern=e.adern; if(e.kontakte&&e.kontakte.length){ if(!s.vp.kontakte) s.vp.kontakte=e.kontakte.map(c=>({...c})); delete s.vp.akt; } else if(e.akt) s.vp.akt=e.akt; if(e.abg) s.vp.abg=e.abg; if(e.zus&&e.zus.length&&!s.vp.zus) s.vp.zus=e.zus.map(z=>({...z})); if(e.zusHk&&!s.vp.zusHk) s.vp.zusHk=e.zusHk; if(e.code&&!s.vp.code) s.vp.code=e.code; if(e.ph&&!s.vp.ph) s.vp.ph=e.ph; });
  A.forEach(({e})=>{ if(e.art!=="ge"||!e.code) return; const t=(g.vtTeile||[]).find(x=>x.vId===vId&&norm(x.kz)===norm(e.kz)); if(t&&!t.code) t.code=e.code; });   /* Typ am Gerät, z. B. Q1 HAB */
  const v=g.verteiler.find(x=>x.id===vId);
  /* 02.12.2026 (Merten F78): LS ohne eigene Klemmen und ohne Kabel versorgt eine Steuerung – als Steuerung anlegen, Plan zeigt dann Pfeile in den Steuerstromlauf */
  if(v) A.forEach(({e})=>{ if(!e.steuer) return; const s=g.stromkreise.find(x=>x.vId===vId&&norm(x.nr)===norm(e.kz)); if(!s) return; v.strg=v.strg||[];
    if(v.strg.some(S=>S.ls===s.id)) return; const da=new Set(["-X1",...v.strg.map(S=>S.leiste)]); let n=2; while(da.has(`-X${n}`)) n++;
    v.strg.push({id:uid(),name:e.bez||"Steuerung",leiste:`-X${n}`,ls:s.id,geraete:[],pfade:[],...(e.stOrd&&Object.keys(e.stOrd).length?{ord:e.stOrd}:{})}); });
  if(v&&VPI.R&&VPI.R.railNr){ v.vplan=v.vplan||{}; if(!v.vplan.ord) v.vplan.ord={...VPI.R.railNr}; }
  /* Einspeisung aus dem Plan: Kabel-BMK, Abgang-BMK, Herkunft (z. B. „HV1“ – gibt es den Verteiler im Gebäude, wird er verknüpft) */
  if(v&&VPI.R&&VPI.R.esp){ const X=VPI.R.esp; v.vplan=v.vplan||{}; const es=v.vplan.esp=v.vplan.esp||{}; if(X.w&&!es.w) es.w=X.w; if(X.abg&&!es.abg) es.abg=X.abg;
    if(X.von&&!es.von&&!es.vonTxt){ const z=g.verteiler.find(x=>x.id!==vId&&norm(x.name)===norm(X.von)); if(z){ es.q="vt"; es.von=z.id; } else es.vonTxt=X.von; } }
  /* 03.12.2026: Steuerung aus dem Steuerstromlaufplan (Geräte, Strompfade). Steuersicherung = der LS, dessen Abgang auf der Leiste der Steuerung liegt (Rescue: -F3.1 auf -X3.1) */
  if(v&&VPI.R&&VPI.R.st&&VPI.R.st.geraete.length){ const X=VPI.R.st; v.strg=v.strg||[];
    const ls=g.stromkreise.find(s=>s.vId===vId&&s.vp&&X.leiste&&norm(s.vp.leiste)===norm(X.leiste))||g.stromkreise.find(s=>s.vId===vId&&A.some(({e})=>e.steuer&&norm(e.kz)===norm(s.nr)));
    let S=v.strg.find(S=>(S.geraete||[]).some(d=>X.geraete.some(x=>x.bmk===d.bmk)));
    if(!S){ S=v.strg.find(S=>!(S.geraete||[]).length&&(!ls||S.ls===ls.id)); if(!S){ S={id:uid(),name:"Steuerung",leiste:X.leiste||"-X2",ls:ls?ls.id:"",geraete:[],pfade:[]}; v.strg.push(S); }
      const BEZ={uhr:"Zeitschaltuhr",daemmer:"Dämmerungsschalter",schuetz2:"Schütz",schuetz4:"Schütz",stoss:"Stromstoßschalter",relais:"Relais"}, id={};
      S.geraete=X.geraete.map(d=>{ const o={id:uid(),typ:d.typ,bmk:d.bmk,bez:BEZ[d.typ],...(d.art?{art:d.art}:{})}; if(Object.keys(d.pins).length) o.pins={...d.pins}; id[d.bmk]=o.id; return o; });
      const sk=ls?{sk:ls.id}:{sk:""}, P=[];
      X.geraete.filter(d=>d.typ==="uhr"||d.typ==="daemmer").forEach(d=>P.push({id:uid(),bez:`Versorgung ${BEZ[d.typ]}`,von:sk,el:[{g:id[d.bmk],c:"a"}],nach:"N"}));
      X.geraete.filter(d=>d.typ==="daemmer"&&d.fu).forEach(d=>{ const B=S.geraete.map(x=>x.bmk); let n=1; while(B.includes(`-B${n}`)) n++; const f={id:uid(),typ:"fuehler",bmk:`-B${n}`,bez:"Lichtfühler",ort:"außen"}; S.geraete.push(f);
        P.push({id:uid(),bez:"Lichtfühler",von:{g:id[d.bmk],pin:"S1"},el:[{g:f.id,c:"f"}],nach:{g:id[d.bmk],pin:"S2"}}); });
      X.geraete.filter(d=>d.a1).forEach(d=>P.push({id:uid(),bez:`${BEZ[d.typ]} ${d.bmk}`,von:sk,el:[...(d.drv?[{g:id[d.drv],c:"11-14"}]:[]),{g:id[d.bmk],c:"a"}],nach:"N"}));
      S.pfade=P; if(S.name==="Steuerung"&&X.geraete.some(d=>d.typ==="daemmer")) S.name="Außenbeleuchtung"; if(X.leiste) S.leiste=X.leiste; if(ls) S.ls=ls.id; } }
  /* Busgeräte (KNX-Spannungsversorgung, DALI-Gateways) an die Steuerung hängen, die der Steuerungs-LS versorgt */
  if(v&&VPI.R&&VPI.R.bus&&VPI.R.bus.length){ v.strg=v.strg||[]; let S=v.strg.find(S=>S.ls&&A.some(({e})=>e.steuer&&g.stromkreise.some(x=>x.id===S.ls&&norm(x.nr)===norm(e.kz))))||v.strg[0];
    if(!S){ S={id:uid(),name:"Busgeräte",leiste:"-X2",ls:"",geraete:[],pfade:[]}; v.strg.push(S); }
    if(!S.bus||!S.bus.length) S.bus=VPI.R.bus.map(d=>({...d})); }
  if(v) vpiArtSetz(g,v); if(v&&typeof vaAusText==="function") vaAusText(g,v);
  try{ const o=ecOrt(g.ortId), [kind,bid]=pnOrtKind(g.ortId); if(o&&o.kunde){ const d=await dateiNeu(kind,bid,VPI.datei,{ordner:"plaene"}); if(d&&v) v.hagerPdf=d.id; } }catch(x){ console.warn(x); }
  if(v) v.updated=Date.now(); ecGebSpeichern(g); VPI=null; closeOverlays();
  go({v:"vplan",g:gid,id:vId,b:2,zur:{v:"pw",k:"vt"}}); toast(`Übernommen: ${neu} neu, ${erg} ergänzt`); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="vpi"]'); if(!b) return; const a=b.dataset.act; if(!/^vpi[A-Z]/.test(a)) return; e.stopPropagation(); e.preventDefault();
  if(a==="vpiNeu"){ vpImportStart(true); return; } if(a==="vpiHier"){ vpImportStart(false); return; }
  if(!VPI) return;
  if(a==="vpiTog"){ const i=+b.dataset.v; if(VPI.an.has(i)) VPI.an.delete(i); else VPI.an.add(i); b.setAttribute("aria-pressed",String(VPI.an.has(i))); return; }
  if(a==="vpiAlle"){ const alle=VPI.an.size===VPI.E.length; VPI.an=new Set(alle?[]:VPI.E.map((_,i)=>i)); document.querySelectorAll(".vpi-z").forEach((x,i)=>x.setAttribute("aria-pressed",String(VPI.an.has(i)))); return; }
  if(a==="vpiOk"){ vpImportOk(); return; } },true);
document.addEventListener("change",e=>{ if(e.target&&e.target.id==="f_ecKunde"&&VPI&&VPI.neu){ const f=document.getElementById("ecOrtFeld"); if(f) f.innerHTML=ecOrtFeld(e.target.value); } });
