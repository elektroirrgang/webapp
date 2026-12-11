  /* Elio-Modul Tabelle – Rechenkern, austauschbar (Max 11.12.2026). Die Tabelle spricht nur über ELIO_RK mit dem Kern.
     Heute steckt IronCalc 0.9.1 dahinter (MIT oder Apache-2.0, liegt unter /vendor/ironcalc/, 2,5 MB, wird erst geladen,
     wenn eine Tabelle aufgeht). Ein anderer Kern muss nur dasselbe liefern:
       laden() → Promise<true|false>      bereit() → true|false      name
       mappe(inhalt) → {text(b,r,c), typ(b,r,c) "leer"|"zahl"|"text"|"wahr"|"fehler", wert(b,r,c), setzen(b,r,c,eingabe), rechne(), xlsx() → Uint8Array, frei()}
       ausXlsx(bytes, titel) → {blaetter, namen}      umbau(inhalt, {art, b, ab, n}, ext) → {blaetter, namen} (Zeilen/Spalten einfügen/löschen)
     b, r, c zählen ab 0. inhalt ist die Mappe aus tabelle.js ({blaetter:[{name, zeilen, fmt, verb, breiten, fix, farbe, aus, cf}], namen}). */
  const ELIO_RK=(()=>{ let lib=null, P=null;
    const ort=d=>new URL("../vendor/ironcalc/"+d,document.baseURI).href;
    function laden(){ if(lib) return Promise.resolve(true);
      if(!P) P=import(ort("wasm.js")).then(async m=>{ await m.default({module_or_path:ort("wasm_bg.wasm")}); lib=m; return true; })
        .catch(e=>{ P=null; console.warn("Elio-Rechenkern nicht geladen",e); return false; });
      return P; }
    /* Format der Zelle (fmt in tabelle.js) → IronCalc-Stil */
    const PFAD={b:"font.b",i:"font.i",u:"font.u",s:"font.strike",fg:"font.color",bg:"fill.color",al:"alignment.horizontal",va:"alignment.vertical",wr:"alignment.wrap_text",n:"num_fmt",sz:"font.size"};
    const SEITE={t:"Top",r:"Right",b:"Bottom",l:"Left"};
    function stil(m,i,k,f){ const [r,c]=k.split(":").map(Number), A={sheet:i,row:r+1,column:c+1,width:1,height:1};
      for(const [x,p] of Object.entries(PFAD)) if(f[x]!=null&&f[x]!==""&&f[x]!==0) try{ m.updateRangeStyle(A,p,f[x]===1||f[x]===true?"true":String(f[x])); }catch(_){}
      for(const [s,t] of Object.entries(f.rd||{})){ const [st,col]=String(t).split(" "); try{ m.setAreaWithBorder(A,{item:{style:st||"thin",color:col||"#000000"},type:SEITE[s]}); }catch(_){} } }
    /* alte Tabellen: englische Funktionsnamen mit Komma → deutsch mit Semikolon (der Kern rechnet deutsch) */
    const EN={SUM:"SUMME",AVERAGE:"MITTELWERT",COUNT:"ANZAHL",COUNTA:"ANZAHL2",ROUND:"RUNDEN",IF:"WENN",SQRT:"WURZEL",PRODUCT:"PRODUKT",ROUNDUP:"AUFRUNDEN",ROUNDDOWN:"ABRUNDEN",POWER:"POTENZ",AND:"UND",OR:"ODER"};
    function eingabe(v){ const s=String(v); if(s.trim()[0]!=="="||!/\b(SUM|AVERAGE|COUNTA?|ROUND(UP|DOWN)?|IF|SQRT|PRODUCT|POWER|AND|OR)\s*\(/i.test(s)) return s;
      let t=s.replace(/\b(SUM|AVERAGE|COUNTA|COUNT|ROUNDUP|ROUNDDOWN|ROUND|IF|SQRT|PRODUCT|POWER|AND|OR)\s*\(/gi,(_,n)=>EN[n.toUpperCase()]+"(");
      if(!t.includes(";")){ let q=false, o=""; for(const ch of t){ if(ch==='"') q=!q; o+=!q&&ch===","?";":!q&&ch==="."?",":ch; } t=o; } return t; }
    const TYP={1:"zahl",2:"text",4:"wahr",16:"fehler"};
    function bauen(I){ const m=new lib.Model("Elio","de","Europe/Berlin","de"), B=I.blaetter||[];
      try{ m.pauseEvaluation(); }catch(_){}
      B.forEach((b,i)=>{ if(i>0) m.newSheet(); try{ m.renameSheet(i,b.name); }catch(_){} });
      B.forEach((b,i)=>{ (b.zeilen||[]).forEach((z,r)=>(z||[]).forEach((v,c)=>{ if(v!==""&&v!=null) try{ m.setUserInput(i,r+1,c+1,eingabe(v)); }catch(_){} }));
        for(const [k,f] of Object.entries(b.fmt||{})) stil(m,i,k,f);
        (b.verb||[]).forEach(v=>{ try{ m.mergeCells({sheet:i,row:v[0]+1,column:v[1]+1,width:v[3]-v[1]+1,height:v[2]-v[0]+1}); }catch(_){} });
        for(const [c,w] of Object.entries(b.breiten||{})) try{ m.setColumnsWidth(i,+c+1,+c+1,+w); }catch(_){}
        if(b.fix){ try{ if(b.fix.z) m.setFrozenRowsCount(i,b.fix.z); if(b.fix.s) m.setFrozenColumnsCount(i,b.fix.s); }catch(_){} }
        if(b.farbe) try{ m.setSheetColor(i,b.farbe); }catch(_){}
        (b.cf||[]).forEach(q=>{ try{ m.addConditionalFormatting(i,q.bereich,q.regel); }catch(_){} }); });
      (I.namen||[]).forEach(n=>{ try{ m.newDefinedName(n.name,n.scope==null?null:n.scope,n.formel); }catch(_){} });
      B.forEach((b,i)=>{ if(b.aus&&B.some(q=>!q.aus)) try{ m.hideSheet(i); }catch(_){} });
      try{ m.resumeEvaluation(); }catch(_){} m.evaluate(); return m; }
    function mappe(I){ const m=bauen(I);
      const leer=(b,r,c)=>{ try{ return m.getCellContent(b,r+1,c+1)===""; }catch(_){ return true; } };
      return { kern:"IronCalc",
        text:(b,r,c)=>{ try{ return m.getFormattedCellValue(b,r+1,c+1); }catch(_){ return ""; } },
        typ:(b,r,c)=>{ if(leer(b,r,c)) return "leer"; try{ return TYP[m.getCellType(b,r+1,c+1)]||"text"; }catch(_){ return "text"; } },
        /* Zahlenwert für Diagramme und Summen: der Kern gibt nur den angezeigten Text – den zurückrechnen */
        wert:(b,r,c)=>{ const t=leer(b,r,c)?"":m.getFormattedCellValue(b,r+1,c+1), ty=TYP[m.getCellType(b,r+1,c+1)];
          if(ty==="wahr") return /^(WAHR|TRUE)$/i.test(t); if(ty!=="zahl") return t;
          const roh=String((((I.blaetter[b]||{}).zeilen||[])[r]||[])[c]||""); if(roh.trim()[0]!=="="){ const n=elioZahl(roh); if(!isNaN(n)) return n; }
          const p=/%\s*$/.test(t), n=elioZahl(t.replace(/[^\d,.\-+eE]/g,"")); return isNaN(n)?t:p?n/100:n; },
        /* einzelne Eingaben nachziehen, ohne die Mappe neu zu bauen (schnell bei großen Tabellen) */
        setzen:(b,r,c,v)=>{ try{ if(v===""||v==null) m.rangeClearContents(b,r+1,c+1,r+1,c+1); else m.setUserInput(b,r+1,c+1,eingabe(v)); }catch(_){} },
        rechne:()=>m.evaluate(),
        xlsx:()=>m.toXlsx(), frei:()=>{ try{ m.free(); }catch(_){} } }; }
    /* Excel-Datei → Mappe: alle Blätter, Formeln (deutsch), Formate, Rahmen, Breiten, verbundene Zellen, Fixieren, bedingte Formatierung, Namen */
    function ausXlsx(bytes,titel){ const m=lib.Model.fromXlsx(bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),titel||"Mappe","de","Europe/Berlin","de"); m.evaluate();
      try{ return lesen(m); } finally{ try{ m.free(); }catch(_){} } }
    /* Zeilen/Spalten einfügen oder löschen wie in Excel: der Kern zieht Formeln, Formate, verbundene Zellen und Regeln mit.
       op = {art:"zeilenEin"|"zeilenWeg"|"spaltenEin"|"spaltenWeg", b, ab (ab 0), n} → {blaetter, namen} */
    function umbau(I,op,ext){ const m=bauen(I), f={zeilenEin:"insertRows",zeilenWeg:"deleteRows",spaltenEin:"insertColumns",spaltenWeg:"deleteColumns"}[op.art];
      try{ m[f](op.b,op.ab+1,op.n); m.evaluate(); return lesen(m,ext); } finally{ try{ m.free(); }catch(_){} } }
    /* den Kern zurück in die Mappe lesen (Excel-Datei oder nach einem Umbau) */
    function lesen(m,ext){
      const P=m.getWorksheetsProperties(), farbe=x=>{ if(x==null) return null; try{ return String(m.resolveColor(x)).toUpperCase(); }catch(_){ return null; } }, gekuerzt=[];
      /* bedingte Formatierung zuerst merken und aus dem Kern nehmen – sonst stünde ihr Ergebnis als feste Farbe in den Zellen */
      const CF=P.map((p,i)=>{ const L=m.getConditionalFormattingList(i)||[], o=L.map(v=>{ const q=Object.assign({},v.cf_rule), d=q.dxf_id; delete q.dxf_id;
          if(d!=null) q.format=m.getDxfForConditionalFormatting(i,v.index)||{}; return {bereich:v.range,regel:q}; });
        L.map(v=>v.index).sort((a,b)=>b-a).forEach(k=>{ try{ m.deleteConditionalFormatting(i,k); }catch(_){} }); return o; }); m.evaluate();
      const blaetter=P.map((p,i)=>{ let C=0, R=0;
        for(let c=1;c<=200;c++){ const L=m.getRowsWithData(i,c); if(L.length){ C=c; R=Math.max(R,L[L.length-1]); } }
        if(ext&&ext[i]){ R=Math.max(R,ext[i].R); C=Math.max(C,ext[i].C); }
        const V=m.getMergedCells(i)||[]; V.forEach(v=>{ R=Math.max(R,v.row+v.height-1); C=Math.max(C,v.column+v.width-1); });
        if(R>5000){ gekuerzt.push(p.name); R=5000; } C=Math.min(C,200);
        const D=m.getCellStyle(i,R+40,C+40).style, Df=D.font||{}, Dfg=farbe(Df.color)||"#000000", Dbg=farbe((D.fill||{}).color);
        const zeilen=[], fmt={};
        for(let r=1;r<=R;r++){ const z=[]; for(let c=1;c<=C;c++){ z.push(m.getCellContent(i,r,c));
            const st=m.getCellStyle(i,r,c).style, fo=st.font||{}, al=st.alignment||{}, f={};
            if(fo.b) f.b=1; if(fo.i) f.i=1; if(fo.u) f.u=1; if(fo.strike) f.s=1; if(fo.sz&&fo.sz!==Df.sz) f.sz=fo.sz;
            const fg=farbe(fo.color); if(fg&&fg!==Dfg) f.fg=fg; const bg=farbe((st.fill||{}).color); if(bg&&bg!==Dbg) f.bg=bg;
            if(al.horizontal&&al.horizontal!=="general") f.al=al.horizontal; if(al.vertical&&al.vertical!=="bottom") f.va=al.vertical; if(al.wrap_text) f.wr=1;
            if(st.num_fmt&&st.num_fmt!=="general"&&st.num_fmt!==D.num_fmt) f.n=st.num_fmt;
            for(const [s,k] of [["top","t"],["right","r"],["bottom","b"],["left","l"]]){ const it=(st.border||{})[s]; if(it&&it.style) (f.rd=f.rd||{})[k]=it.style+" "+(farbe(it.color)||"#000000"); }
            if(Object.keys(f).length) fmt[(r-1)+":"+(c-1)]=f; }
          zeilen.push(z); }
        zeilen.forEach(z=>{ while(z.length&&z[z.length-1]==="") z.pop(); }); while(zeilen.length&&!zeilen[zeilen.length-1].length) zeilen.pop();
        const b={name:p.name,zeilen}; if(Object.keys(fmt).length) b.fmt=fmt;
        if(V.length) b.verb=V.map(v=>[v.row-1,v.column-1,v.row+v.height-2,v.column+v.width-2]);
        const dw=m.getColumnWidth(i,C+60), br={}; for(let c=1;c<=C;c++){ const w=m.getColumnWidth(i,c); if(Math.abs(w-dw)>1) br[c-1]=Math.round(w); } if(Object.keys(br).length) b.breiten=br;
        const fz=m.getFrozenRowsCount(i), fs=m.getFrozenColumnsCount(i); if(fz||fs) b.fix={z:fz,s:fs};
        const tf=farbe(p.color); if(tf) b.farbe=tf; if(p.state&&p.state!=="visible") b.aus=1;
        if(CF[i].length) b.cf=CF[i];
        return b; });
      const namen=(m.getDefinedNameList()||[]).map(n=>({name:n.name,scope:n.scope==null?null:n.scope,formel:n.formula}));
      return {blaetter,namen,gekuerzt}; }
    return { name:"IronCalc 0.9.1", laden, bereit:()=>!!lib, mappe, ausXlsx, umbau, _lib:l=>{ lib=l; } }; })();
