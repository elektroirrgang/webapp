  /* Elio-Modul Tabelle – Mappe wie in Excel (Blätter, Zellen mit Wert/Formel/Format), Rechenkern über ELIO_RK (tabelle-kern.js), xlsx öffnen/speichern ohne Verlust, PDF→Tabelle. Teile: elioTbHTML, elioTbNach, elioTbWerte (Formeln), elioTbFormat, elioDateiZuTabelle.
     Wird von tools/build.py automatisch in src/elio.js eingesetzt (gleicher Gültigkeitsbereich). Stil: tabelle.css */
  /* ---------- Tabelle ---------- */
  const elioSpalte=i=>{ let s=""; i++; while(i>0){ const m=(i-1)%26; s=String.fromCharCode(65+m)+s; i=Math.floor((i-1)/26); } return s; };
  const elioSpalteNr=s=>{ let n=0; for(const c of s) n=n*26+(c.charCodeAt(0)-64); return n-1; };
  function elioZahl(v){ if(typeof v==="number") return v; const s=String(v==null?"":v).trim().replace(/\s|€|%$/g,""); if(!s) return NaN;
    if(/^[-+]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) return parseFloat(s.replace(/\./g,"").replace(",","."));
    if(/^[-+]?\d*,\d+$|^[-+]?\d+,?$/.test(s)) return parseFloat(s.replace(",","."));
    if(/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return parseFloat(s); return NaN; }
  const elioZahlText=n=>typeof n!=="number"?String(n):!isFinite(n)?"#DIV/0!":n.toLocaleString("de-DE",{maximumFractionDigits:10,useGrouping:Math.abs(n)>=10000});
  /* Formeln wie in Excel: + - * / ^, Vergleiche, &, Bezüge A1 und Bereiche A1:B5, Funktionen deutsch oder englisch */
  const ELIO_FN={ SUMME:"SUM",SUM:"SUM",MITTELWERT:"AVG",AVERAGE:"AVG",MIN:"MIN",MAX:"MAX",ANZAHL:"COUNT",COUNT:"COUNT",ANZAHL2:"COUNTA",COUNTA:"COUNTA",RUNDEN:"ROUND",ROUND:"ROUND",
    WENN:"IF",IF:"IF",ABS:"ABS",WURZEL:"SQRT",SQRT:"SQRT",PRODUKT:"PROD",PRODUCT:"PROD",AUFRUNDEN:"RUP",ROUNDUP:"RUP",ABRUNDEN:"RDN",ROUNDDOWN:"RDN",POTENZ:"POW",POWER:"POW",UND:"AND",AND:"AND",ODER:"OR",OR:"OR" };
  function elioTbWerte(Z){ const cache=new Map(), busy=new Set();
    const zelle=(r,c)=>{ const k=r*1000+c; if(cache.has(k)) return cache.get(k); if(busy.has(k)) return "#ZIRKEL!"; busy.add(k);
      const raw=(Z[r]||[])[c]; let v; if(raw==null||raw==="") v=""; else if(String(raw).trim()[0]==="="){ try{ v=formel(String(raw).trim().slice(1)); }catch(e){ v=typeof e==="string"?e:"#FEHLER!"; } }
      else { const n=elioZahl(raw); v=isNaN(n)?String(raw):n; }
      busy.delete(k); cache.set(k,v); return v; };
    function formel(f){ const dez=f.includes(";"); let i=0; const s=f;
      const ws=()=>{ while(i<s.length&&/\s/.test(s[i])) i++; };
      const zahl=x=>{ if(typeof x==="number") return x; if(x===""||x==null) return 0; if(typeof x==="boolean") return x?1:0; const n=elioZahl(x); if(isNaN(n)) throw "#WERT!"; return n; };
      function ausdruck(){ let a=konkat(); ws(); while(/^(<>|<=|>=|=|<|>)/.test(s.slice(i))){ const op=/^(<>|<=|>=|=|<|>)/.exec(s.slice(i))[1]; i+=op.length; const b=konkat();
          const x=typeof a==="number"||typeof b==="number"?[zahl(a),zahl(b)]:[String(a),String(b)];
          a=op==="="?x[0]===x[1]:op==="<>"?x[0]!==x[1]:op==="<"?x[0]<x[1]:op===">"?x[0]>x[1]:op==="<="?x[0]<=x[1]:x[0]>=x[1]; ws(); } return a; }
      function konkat(){ let a=summe(); ws(); while(s[i]==="&"){ i++; const b=summe(); a=String(typeof a==="number"?elioZahlText(a):a)+String(typeof b==="number"?elioZahlText(b):b); ws(); } return a; }
      function summe(){ let a=prod(); ws(); while(s[i]==="+"||s[i]==="-"){ const o=s[i++]; const b=prod(); a=o==="+"?zahl(a)+zahl(b):zahl(a)-zahl(b); ws(); } return a; }
      function prod(){ let a=pot(); ws(); while(s[i]==="*"||s[i]==="/"){ const o=s[i++]; const b=pot(); if(o==="/"&&zahl(b)===0) throw "#DIV/0!"; a=o==="*"?zahl(a)*zahl(b):zahl(a)/zahl(b); ws(); } return a; }
      function pot(){ let a=unaer(); ws(); if(s[i]==="^"){ i++; a=Math.pow(zahl(a),zahl(pot())); } ws(); if(s[i]==="%"){ i++; a=zahl(a)/100; } return a; }
      function unaer(){ ws(); if(s[i]==="-"){ i++; return -zahl(unaer()); } if(s[i]==="+"){ i++; return zahl(unaer()); } return prim(); }
      function bereich(){ ws(); const m=/^\$?([A-Z]{1,2})\$?(\d+)(?::\$?([A-Z]{1,2})\$?(\d+))?/i.exec(s.slice(i)); if(!m) return null; i+=m[0].length;
        const c0=elioSpalteNr(m[1].toUpperCase()), r0=+m[2]-1; if(!m[3]) return {einzel:true,v:zelle(r0,c0)};
        const c1=elioSpalteNr(m[3].toUpperCase()), r1=+m[4]-1, V=[]; for(let r=Math.min(r0,r1);r<=Math.max(r0,r1);r++) for(let c=Math.min(c0,c1);c<=Math.max(c0,c1);c++) V.push(zelle(r,c)); return {einzel:false,V}; }
      function prim(){ ws(); const rest=s.slice(i); let m;
        if(s[i]==="("){ i++; const v=ausdruck(); ws(); if(s[i]!==")") throw "#FEHLER!"; i++; return v; }
        if(s[i]==='"'){ const j=s.indexOf('"',i+1); if(j<0) throw "#FEHLER!"; const v=s.slice(i+1,j); i=j+1; return v; }
        if((m=/^(WAHR|TRUE)\b/i.exec(rest))){ i+=m[0].length; return true; } if((m=/^(FALSCH|FALSE)\b/i.exec(rest))){ i+=m[0].length; return false; }
        if((m=/^([A-ZÄÖÜ][A-ZÄÖÜ0-9.]*)\s*\(/i.exec(rest))&&!/^[A-Z]{1,2}\d+$/i.test(m[1])){ const fn=ELIO_FN[m[1].toUpperCase()]; if(!fn) throw "#NAME?"; i+=m[0].length; return funktion(fn); }
        if((m=dez?/^\d+(,\d+)?|^,\d+/.exec(rest):/^(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(rest))){ i+=m[0].length; return parseFloat(m[0].replace(",",".")); }
        const b=bereich(); if(b){ if(b.einzel) return b.v; throw "#WERT!"; } throw "#FEHLER!"; }
      function funktion(fn){ const A=[]; ws(); const trenn=dez?";":",";
        if(s[i]!==")") for(;;){ ws(); const st=i, b=bereich(); ws(); if(b&&(s[i]===trenn||s[i]===")")) A.push(b.einzel?[b.v]:b.V); else { i=st; A.push([ausdruck()]); } ws(); if(s[i]===trenn){ i++; continue; } break; }
        if(s[i]!==")") throw "#FEHLER!"; i++;
        const flach=A.flat(), nums=flach.filter(v=>typeof v==="number"), roh=a=>(a||[])[0];
        switch(fn){ case "SUM": return nums.reduce((x,y)=>x+y,0); case "AVG": if(!nums.length) throw "#DIV/0!"; return nums.reduce((x,y)=>x+y,0)/nums.length;
          case "MIN": return nums.length?Math.min(...nums):0; case "MAX": return nums.length?Math.max(...nums):0; case "COUNT": return nums.length; case "COUNTA": return flach.filter(v=>v!=="").length;
          case "PROD": return nums.reduce((x,y)=>x*y,1); case "ABS": return Math.abs(zahl(roh(A[0]))); case "SQRT": { const x=zahl(roh(A[0])); if(x<0) throw "#ZAHL!"; return Math.sqrt(x); }
          case "POW": return Math.pow(zahl(roh(A[0])),zahl(roh(A[1])));
          case "ROUND": case "RUP": case "RDN": { const x=zahl(roh(A[0])), n=A[1]?zahl(roh(A[1])):0, f=Math.pow(10,n); const y=x*f; return (fn==="ROUND"?Math.round(y):fn==="RUP"?(y<0?Math.floor(y):Math.ceil(y)):(y<0?Math.ceil(y):Math.floor(y)))/f; }
          case "IF": { const b=roh(A[0]); const w=typeof b==="boolean"?b:zahl(b)!==0; return w?(A[1]?roh(A[1]):true):(A[2]?roh(A[2]):false); }
          case "AND": return flach.every(v=>typeof v==="boolean"?v:zahl(v)!==0); case "OR": return flach.some(v=>typeof v==="boolean"?v:zahl(v)!==0); }
        throw "#NAME?"; }
      const v=ausdruck(); ws(); if(i<s.length) throw "#FEHLER!"; return v; }
    return {wert:zelle}; }
  const elioTbAnzeige=v=>typeof v==="boolean"?(v?"WAHR":"FALSCH"):typeof v==="number"?elioZahlText(v):String(v==null?"":v);
  /* Mappe wie in Excel (Max 11.12.2026): inhalt={blaetter:[{name, zeilen, fmt, verb, breiten, fix, farbe, aus, cf}], namen, hinweise}.
     zeilen = Eingaben (Wert oder Formel, deutsch mit ;), fmt["r:c"] = {b,i,u,s,sz,fg,bg,al,va,wr, n = Excel-Zahlenformat, rd:{t,r,b,l:"thin #RRGGBB"}},
     verb = verbundene Zellen [[r0,c0,r1,c1]], breiten = {Spalte: px}, fix = {z,s} fixierte Zeilen/Spalten, cf = bedingte Formatierung (Excel-Regeln),
     namen = benannte Bereiche, hinweise = was beim Öffnen einer Excel-Datei nicht mitkam. Welches Blatt offen ist, merkt sich nur das Gerät.
     Alte Tabellen (zeilen/fmt/verb/breiten direkt im inhalt) ziehen beim ersten Lesen in Blatt „Tabelle1“ um. */
  const ELIO_TB_NALT={"2":"#,##0.00",eur:'#,##0.00 "€"',pct:"0.00%"};
  function elioTbMappe(x){ const I=x.inhalt=x.inhalt||{};
    if(!Array.isArray(I.blaetter)){ const b={name:"Tabelle1",zeilen:Array.isArray(I.zeilen)?I.zeilen:[]};
      for(const k of ["fmt","verb","breiten"]){ if(I[k]) b[k]=I[k]; delete I[k]; } delete I.zeilen;
      Object.values(b.fmt||{}).forEach(f=>{ if(f.n&&ELIO_TB_NALT[f.n]) f.n=ELIO_TB_NALT[f.n]; }); I.blaetter=[b]; }
    if(!I.blaetter.length) I.blaetter.push({name:"Tabelle1",zeilen:[]}); return I; }
  function elioTbAi(x){ const I=elioTbMappe(x), A=ELIO._tbAkt=ELIO._tbAkt||{}; let i=A[x.id]|0; if(i<0||i>=I.blaetter.length) i=0;
    if(I.blaetter[i].aus){ const j=I.blaetter.findIndex(b=>!b.aus); if(j>=0) i=j; } return i; }
  const elioTbBl=x=>elioTbMappe(x).blaetter[elioTbAi(x)];
  const elioTbZ=x=>{ const b=elioTbBl(x); return b.zeilen=b.zeilen||[]; };
  /* Blattnamen wie in Excel: höchstens 31 Zeichen, ohne [ ] : * ? / \, keine zwei gleichen */
  function elioTbName(I,wunsch,ohne){ let n=String(wunsch||"").replace(/[\[\]:*?\/\\]/g," ").replace(/\s+/g," ").trim().slice(0,31)||"Tabelle";
    const da=q=>I.blaetter.some((b,i)=>i!==ohne&&b.name.toLowerCase()===q.toLowerCase()); if(!da(n)) return n;
    let k=2; while(da(n.slice(0,26)+" ("+k+")")) k++; return n.slice(0,26)+" ("+k+")"; }
  const elioTbRefName=n=>/^[A-Za-zÄÖÜäöüß_][A-Za-z0-9ÄÖÜäöüß_.]*$/.test(n)&&!/^[A-Z]{1,3}\d+$/i.test(n)?n:"'"+n.replace(/'/g,"''")+"'";
  /* Blatt umbenannt: Bezüge wie Alt!A1 oder 'Alt Name'!A1 in allen Formeln mitziehen – wie Excel */
  function elioTbBezugUm(I,alt,neu){ const e=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"), q=alt.replace(/'/g,"''");
    const re=new RegExp("(^|[^A-Za-z0-9ÄÖÜäöüß_.'])(?:'"+e(q)+"'|"+e(alt)+")!","gi"), N=elioTbRefName(neu);
    I.blaetter.forEach(b=>(b.zeilen||[]).forEach(z=>z.forEach((v,c)=>{ if(typeof v==="string"&&v.trim()[0]==="=") z[c]=v.replace(re,(m,a)=>a+N+"!"); })));
    (I.namen||[]).forEach(n=>{ n.formel=String(n.formel||"").replace(re,(m,a)=>a+N+"!"); }); }
  /* Rechnen: über den Rechenkern (ELIO_RK, tabelle-kern.js), solange der noch lädt mit dem kleinen eigenen Rechner */
  function elioTbRechner(x){ const I=elioTbMappe(x);
    if(ELIO_RK.bereit()){ const sig=JSON.stringify([I.blaetter.map(b=>Object.assign({},b,{zeilen:0})),I.namen||0]), c=ELIO._tbRk;
      /* gleicher Aufbau, nur Eingaben anders → nur die geänderten Zellen nachziehen */
      if(c&&c.sig===sig){ let n=0; I.blaetter.forEach((b,bi)=>{ const Z=b.zeilen||[], A=c.z[bi]||[], R=Math.max(Z.length,A.length);
          for(let r=0;r<R;r++){ const z=Z[r]||[], a=A[r]||[]; if(z===a) continue; const C=Math.max(z.length,a.length); for(let k=0;k<C;k++){ const v=z[k]==null?"":z[k]; if(v!==(a[k]==null?"":a[k])){ c.h.setzen(bi,r,k,v); n++; } } } });
        if(n){ c.h.rechne(); c.z=I.blaetter.map(b=>(b.zeilen||[]).map(z=>z.slice())); } return c.h; }
      if(c) c.h.frei(); ELIO._tbRk=null; try{ const h=ELIO_RK.mappe(I); ELIO._tbRk={sig,h,z:I.blaetter.map(b=>(b.zeilen||[]).map(z=>z.slice()))}; return h; }catch(e){ console.warn("Rechenkern",e); } }
    else if(!ELIO._tbLaed&&Date.now()-(ELIO._tbLaedFehl||0)>30000){ ELIO._tbLaed=1;
      ELIO_RK.laden().then(ok=>{ ELIO._tbLaed=0; if(!ok){ ELIO._tbLaedFehl=Date.now(); return; } const y=elioAusGet(ELIO._ausAkt); if(y&&y.art==="tabelle"&&document.getElementById("elio-tbw")) elioTbZeichnen(y); }); }
    return elioTbErsatz(I); }
  function elioTbErsatz(I){ const W=I.blaetter.map(b=>elioTbWerte(b.zeilen||[])), roh=(b,r,c)=>(((I.blaetter[b]||{}).zeilen||[])[r]||[])[c];
    const wert=(b,r,c)=>{ const x=roh(b,r,c); return x==null||x===""?"":W[b].wert(r,c); };
    return { kern:"Ersatz", wert, text:(b,r,c)=>elioTbText(wert(b,r,c),((I.blaetter[b]||{}).fmt||{})[r+":"+c]),
      typ:(b,r,c)=>{ const x=roh(b,r,c); if(x==null||x==="") return "leer"; const v=wert(b,r,c); if(typeof v==="number") return "zahl"; if(typeof v==="boolean") return "wahr";
        return /^#[A-Z/0!?]+!?$/.test(String(v))&&String(x).trim()[0]==="="?"fehler":"text"; }, frei(){} }; }
  function elioTbGroesse(Z){ const R=Z.length, C=Z.reduce((m,z)=>Math.max(m,(z||[]).length),0); return {R:Math.max(R+6,30),C:Math.max(C+2,8)}; }
  /* Markierung: Anker (tbSel) bis Ende (tbEnd); verbundene Zellen (verb = [[r0,c0,r1,c1]]) ziehen die Markierung auf */
  const elioTbVerb=x=>(x&&x.inhalt&&elioTbBl(x).verb)||[];
  const elioTbVerbAn=(x,r,c)=>elioTbVerb(x).find(m=>r>=m[0]&&r<=m[2]&&c>=m[1]&&c<=m[3]);
  function elioTbBereich(x){ const A=ELIO.tbSel||{r:0,c:0}, E=ELIO.tbEnd||A; let b={r0:Math.min(A.r,E.r),c0:Math.min(A.c,E.c),r1:Math.max(A.r,E.r),c1:Math.max(A.c,E.c)}, w=true;
    while(w){ w=false; for(const m of elioTbVerb(x)){ if(m[0]<=b.r1&&m[2]>=b.r0&&m[1]<=b.c1&&m[3]>=b.c0){ const n={r0:Math.min(b.r0,m[0]),c0:Math.min(b.c0,m[1]),r1:Math.max(b.r1,m[2]),c1:Math.max(b.c1,m[3])};
      if(n.r0!==b.r0||n.c0!==b.c0||n.r1!==b.r1||n.c1!==b.c1){ b=n; w=true; } } } } return b; }
  /* Zahlenformat (Excel-Code) für den eigenen Rechner – der Rechenkern formatiert selbst */
  function elioTbText(v,f){ const n=f&&f.n; if(typeof v==="number"&&isFinite(v)&&n&&n!=="@"){ const o=n.replace(/"[^"]*"|\\./g,"");
      if(/[dyhs]/i.test(o)||(/m/i.test(o)&&!/[#0]/.test(o))){ const d=new Date(Math.round((v-25569)*864e5)), D=x=>String(x).padStart(2,"0");
        const dat=`${D(d.getUTCDate())}.${D(d.getUTCMonth()+1)}.${d.getUTCFullYear()}`, zeit=`${D(d.getUTCHours())}:${D(d.getUTCMinutes())}`;
        return /[dy]/i.test(o)?(/h/i.test(o)?dat+" "+zeit:dat):zeit; }
      const pct=o.includes("%"), dez=((/\.(0+)/.exec(o)||[])[1]||"").length;
      let t=(pct?v*100:v).toLocaleString("de-DE",{minimumFractionDigits:dez,maximumFractionDigits:dez,useGrouping:/#,#|0,0/.test(o)}); if(pct) t+="%"; if(n.includes("€")) t+=" €"; return t; }
    return elioTbAnzeige(v); }
  const ELIO_RD={thin:"1px solid",hair:"1px solid",dotted:"1px dotted",dashed:"1px dashed",dashDot:"1px dashed",dashDotDot:"1px dashed",medium:"2px solid",mediumdashed:"2px dashed",mediumDashed:"2px dashed",mediumdashdot:"2px dashed",mediumdashdotdot:"2px dashed",slantdashdot:"2px dashed",thick:"3px solid",double:"3px double"};
  /* Dark Mode (Max 11.12.2026): gespeichert bleibt die echte Farbe (Excel), angezeigt wird sie im Dunkeln gespiegelt (fwDunkel aus src/farbwahl.js) */
  const elioTbDunkel=(c,art)=>typeof fwDunkel==="function"&&fwDunkel(c,art)||c;
  function elioTbCss(f){ if(!f) return ""; let s=""; if(f.b) s+="font-weight:700;"; if(f.i) s+="font-style:italic;";
    const d=[f.u&&"underline",f.s&&"line-through"].filter(Boolean); if(d.length) s+=`text-decoration:${d.join(" ")};`;
    if(/^(left|center|right|justify)$/.test(f.al||"")) s+=`text-align:${f.al};`; if(f.va) s+=`vertical-align:${f.va==="center"?"middle":f.va==="top"?"top":"bottom"};`; if(f.wr) s+="white-space:normal;";
    if(f.sz) s+=`font-size:${Math.round(f.sz*130/11)/10}px;`; if(f.fg) s+=`--zf:${f.fg};--zfd:${elioTbDunkel(f.fg,"text")};color:var(--zfa,var(--zf));`; if(f.bg) s+=`--zb:${f.bg};--zbd:${elioTbDunkel(f.bg,"flaeche")};background:var(--zba,var(--zb));`;
    for(const [k,p] of [["t","top"],["r","right"],["b","bottom"],["l","left"]]){ const t=f.rd&&f.rd[k]; if(t){ const [st,col]=String(t).split(" "); s+=`border-${p}:${ELIO_RD[st]||"1px solid"} ${col||"#000"};`; } }
    return s.replace(/["<>]/g,""); }
  function elioTbHTML(r){ return elioAusKopf(r,elioAKn("tbcsv","Dieses Blatt als CSV herunterladen",I_DL,"CSV")+elioAKn("tbxlsx","Als Excel-Datei herunterladen",I_DL,"Excel"))+
      `<div class="elio-tbf"><span class="elio-tbref" id="elio-tbref">A1</span><button class="elio-tbfx" id="elio-tbfxb" data-p="fxhilfe" data-v="" title="Formeln: Hilfe und alle Funktionen">fx</button><input id="elio-tbfx" spellcheck="false" autocomplete="off" placeholder="Wert eingeben, = für eine Formel"></div>
      <div class="elio-tbw" id="elio-tbw" tabindex="0"></div><div class="elio-tbbl" id="elio-tbbl">${elioTbReiterHTML(r)}</div>`+
      elioPille(elioPk("b","","","Fett (Strg+B)","<b>F</b>")+elioPk("i","","","Kursiv (Strg+I)","<i>K</i>")+elioPk("u","","","Unterstrichen (Strg+U)","<u>U</u>")+elioPk("s","","","Durchgestrichen (Strg+5)","<s>S</s>")+elioPm("tbal",I_AL,"Ausrichtung")+ELIO_PTR+
        elioPm("tbfg",I_TF,"Textfarbe")+elioPm("tbbg",I_FILL,"Füllfarbe")+ELIO_PTR+elioPk("verb","",I_VERB,"Zellen verbinden / trennen")+elioPk("diag","",I_DIAG,"Diagramm aus der Tabelle")+ELIO_PTR+elioPm("tbn","","Zahlenformat","123")); }
  /* Blatt-Reiter unten links wie in Excel und bei Claude: +, Liste aller Blätter, die Blätter; das offene Blatt hat das Menü */
  function elioTbReiterHTML(r){ const I=elioTbMappe(r), a=elioTbAi(r);
    return `<button class="elio-tbbk" data-elio="pmenu" data-m="tbplus" title="Tabellenblatt hinzufügen">${PLUS}</button><button class="elio-tbbk elio-tbbli" data-elio="pmenu" data-m="tbliste" title="Alle Tabellenblätter">${sv(I_UL)}<span class="elio-pkc">${sv(I_CHEV)}</span></button>
      <div class="elio-tbbls">${I.blaetter.map((b,i)=>b.aus?"":i===a?`<button class="elio-tbb akt" data-tbb="${i}" data-elio="pmenu" data-m="tbblatt" title="Blatt-Menü: umbenennen, duplizieren, löschen">${b.farbe?`<i style="background:${esc0(b.farbe)}"></i>`:""}<span>${esc0(b.name)}</span><span class="elio-pkc">${sv(I_CHEV)}</span></button>`
        :`<button class="elio-tbb" data-tbb="${i}">${b.farbe?`<i style="background:${esc0(b.farbe)}"></i>`:""}<span>${esc0(b.name)}</span></button>`).join("")}</div><span class="elio-sp"></span><button class="elio-tbst" id="elio-tbst" data-elio="pmenu" data-m="tbstat" title="Summe, Mittelwert, Min, Max, Anzahl der Markierung" hidden></button>`; }
  function elioTbReiter(r){ const e=document.getElementById("elio-tbbl"); if(e){ e.innerHTML=elioTbReiterHTML(r); elioTbStatus(r); } }
  function elioTbZeichnen(r){ const w=document.getElementById("elio-tbw"); if(!w) return; const bi=elioTbAi(r), bl=elioTbBl(r), Z=bl.zeilen||[], {R,C}=elioTbGroesse(Z), H=elioTbRechner(r);
    const B=bl.breiten||{}, F=bl.fmt||{}, deckt=new Set(), start={}, DD=(bl.dd||[]).map(d=>({d,B:elioTbBer(d.bereich),W:elioTbDdWerte(r,d)})).filter(q=>q.B);
    elioTbVerb(r).forEach(m=>{ start[m[0]+":"+m[1]]=m; for(let i=m[0];i<=m[2];i++) for(let c=m[1];c<=m[3];c++) if(i!==m[0]||c!==m[1]) deckt.add(i+":"+c); });
    let h=`<table class="elio-tb"><colgroup><col class="elio-tbnr">${Array.from({length:C},(_,c)=>`<col style="width:${+B[c]||110}px">`).join("")}</colgroup><thead><tr><th class="elio-tbecke"></th>${Array.from({length:C},(_,c)=>`<th data-tc="${c}">${elioSpalte(c)}</th>`).join("")}</tr></thead><tbody>`;
    for(let i=0;i<R;i++){ h+=`<tr><th data-tr="${i}">${i+1}</th>`; for(let c=0;c<C;c++){ const k=i+":"+c; if(deckt.has(k)) continue; const m=start[k], raw=(Z[i]||[])[c];
        const ty=raw==null||raw===""?"leer":H.typ(bi,i,c), txt=ty==="leer"?"":H.text(bi,i,c), st=elioTbCss(F[k]), dd=DD.length&&DD.find(q=>i>=q.B.r0&&i<=q.B.r1&&c>=q.B.c0&&c<=q.B.c1);
        h+=`<td data-r="${i}" data-c="${c}"${m?` rowspan="${m[2]-m[0]+1}" colspan="${m[3]-m[1]+1}"`:""} class="${ty==="zahl"?"z":ty==="wahr"?"w":""}${ty==="fehler"?" f":""}${m?" vb":""}${dd?" dd":""}"${st?` style="${st}"`:""}>${dd?elioTbDdZelle(dd.d,dd.W,txt):esc0(txt)}</td>`; } h+="</tr>"; }
    w.innerHTML=h+"</tbody></table>"; elioTbMarke(r); }
  function elioTbMarke(r){ const w=document.getElementById("elio-tbw"); if(!w) return; const A=ELIO.tbSel||{r:0,c:0}, b=elioTbBereich(r);
    w.querySelectorAll(".sel,.inr,.akt").forEach(x=>x.classList.remove("sel","inr","akt"));
    const viele=b.r0!==b.r1||b.c0!==b.c1, m=elioTbVerbAn(r,A.r,A.c), einzel=m&&m[0]===b.r0&&m[1]===b.c0&&m[2]===b.r1&&m[3]===b.c1;
    if(viele&&!einzel) w.querySelectorAll("td[data-r]").forEach(td=>{ const i=+td.dataset.r, c=+td.dataset.c; if(i>=b.r0&&i<=b.r1&&c>=b.c0&&c<=b.c1) td.classList.add("inr"); });
    const td=w.querySelector(`td[data-r="${m?m[0]:A.r}"][data-c="${m?m[1]:A.c}"]`); if(td) td.classList.add("sel");
    w.querySelectorAll("thead th[data-tc]").forEach(th=>{ const c=+th.dataset.tc; if(c>=b.c0&&c<=b.c1) th.classList.add("akt"); });
    w.querySelectorAll("tbody th[data-tr]").forEach(th=>{ const i=+th.dataset.tr; if(i>=b.r0&&i<=b.r1) th.classList.add("akt"); });
    elioTbFx(r); elioTbStatus(r); }
  function elioTbFx(r){ const S=ELIO.tbSel||{r:0,c:0}, Z=elioTbZ(r), b=elioTbBereich(r); const ref=document.getElementById("elio-tbref"), fx=document.getElementById("elio-tbfx");
    if(ref) ref.textContent=elioSpalte(b.c0)+(b.r0+1)+(b.r0!==b.r1||b.c0!==b.c1?":"+elioSpalte(b.c1)+(b.r1+1):""); if(fx&&document.activeElement!==fx) fx.value=(Z[S.r]||[])[S.c]||""; }
  function elioTbSetzen(r,row,col,val,bl){ const B=bl||elioTbBl(r), Z=B.zeilen=B.zeilen||[]; while(Z.length<=row) Z.push([]); const z=Z[row]; while(z.length<=col) z.push(""); z[col]=val;
    while(Z.length&&!(Z[Z.length-1]||[]).some(x=>x!=="")) Z.pop(); Z.forEach(z=>{ while(z.length&&z[z.length-1]==="") z.pop(); }); }
  function elioTbSel(r,row,col,erw){ const Z=elioTbZ(r), {R,C}=elioTbGroesse(Z), p={r:Math.max(0,Math.min(R-1,row)),c:Math.max(0,Math.min(C-1,col))};
    if(erw) ELIO.tbEnd=p; else { const m=elioTbVerbAn(r,p.r,p.c); ELIO.tbSel=m?{r:m[0],c:m[1]}:p; ELIO.tbEnd=m?{r:m[2],c:m[3]}:p; }
    elioTbMarke(r); const w=document.getElementById("elio-tbw"), q=erw?ELIO.tbEnd:ELIO.tbSel; const td=w&&w.querySelector(`td[data-r="${q.r}"][data-c="${q.c}"]`); if(td) td.scrollIntoView({block:"nearest",inline:"nearest"}); }
  function elioTbEdit(r,start){ const S=ELIO.tbSel||{r:0,c:0}, w=document.getElementById("elio-tbw"); const td=w&&w.querySelector(`td[data-r="${S.r}"][data-c="${S.c}"]`); if(!td) return;
    const raw=(elioTbZ(r)[S.r]||[])[S.c]||""; const inp=document.createElement("input"); inp.className="elio-tbin"; inp.value=start!=null?start:raw; inp.spellcheck=false;
    td.textContent=""; td.appendChild(inp); elioFxAn(inp); inp.focus(); const n=inp.value.length; inp.setSelectionRange(n,n); let fertig=false;
    const ende=(ok,dr,dc)=>{ if(fertig) return; fertig=true; if(ok){ const x=elioAusGet(r.id); elioTbSetzen(x,S.r,S.c,inp.value); elioAusSpeichern(x); r=x; }
      const m=elioTbVerbAn(r,S.r,S.c); elioTbZeichnen(r); if(dr!=null) elioTbSel(r,dr>0&&m?m[2]+1:S.r+dr,dc>0&&m?m[3]+1:S.c+dc); const ww=document.getElementById("elio-tbw"); if(ww) ww.focus({preventScroll:true}); };
    inp.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); ende(true,e.shiftKey?-1:1,0); } else if(e.key==="Tab"){ e.preventDefault(); ende(true,0,e.shiftKey?-1:1); }
      else if(e.key==="Escape"){ e.preventDefault(); ende(false); } else if((e.key==="ArrowUp"||e.key==="ArrowDown")&&start!=null){ e.preventDefault(); ende(true,e.key==="ArrowUp"?-1:1,0); } e.stopPropagation(); });
    inp.addEventListener("blur",()=>ende(true)); }
  /* Format auf die Markierung: fett/kursiv/unterstrichen umschalten, Ausrichtung, Farben, Zahlenformat */
  function elioTbFmtAkt(x){ const S=ELIO.tbSel||{r:0,c:0}; return (elioTbBl(x).fmt||{})[S.r+":"+S.c]||{}; }
  function elioTbFormat(x,k,v){ const b=elioTbBereich(x), bl=elioTbBl(x), F=bl.fmt=bl.fmt||{}, Z=[];
    for(let r=b.r0;r<=b.r1;r++) for(let c=b.c0;c<=b.c1;c++) Z.push(r+":"+c);
    const an=(k==="b"||k==="i"||k==="u"||k==="s")?!Z.every(q=>F[q]&&F[q][k]):null;
    Z.forEach(q=>{ const f=Object.assign({},F[q]); if(an!=null) f[k]=an?1:0; else f[k]=v; Object.keys(f).forEach(z=>{ if(!f[z]) delete f[z]; }); if(Object.keys(f).length) F[q]=f; else delete F[q]; });
    elioAusSpeichern(x); elioTbZeichnen(x); }
  function elioTbVerbinden(x){ const b=elioTbBereich(x), V=elioTbVerb(x), i=V.findIndex(m=>m[0]===b.r0&&m[1]===b.c0&&m[2]===b.r1&&m[3]===b.c1);
    if(i>=0) V.splice(i,1);
    else { if(b.r0===b.r1&&b.c0===b.c1){ if(typeof toast==="function") toast("Erst mehrere Zellen markieren – ziehen oder Umschalt+Klick"); return; }
      const bl=elioTbBl(x); bl.verb=V.filter(m=>!(m[0]<=b.r1&&m[2]>=b.r0&&m[1]<=b.c1&&m[3]>=b.c0)); bl.verb.push([b.r0,b.c0,b.r1,b.c1]);
      for(let r=b.r0;r<=b.r1;r++) for(let c=b.c0;c<=b.c1;c++) if((r!==b.r0||c!==b.c0)&&(elioTbZ(x)[r]||[])[c]) elioTbSetzen(x,r,c,""); }
    ELIO.tbSel={r:b.r0,c:b.c0}; ELIO.tbEnd={r:b.r1,c:b.c1}; elioAusSpeichern(x); elioTbZeichnen(x); }
  function elioTbNach(r){ if(ELIO._tbFuer!==r.id){ ELIO.tbSel={r:0,c:0}; ELIO.tbEnd={r:0,c:0}; } ELIO._tbFuer=r.id; elioTbZeichnen(r);
    const w=document.getElementById("elio-tbw"), fx=document.getElementById("elio-tbfx"); if(!w) return; const akt=()=>elioAusGet(r.id)||r;
    const zelle=e=>{ const td=e.target.closest&&e.target.closest("td[data-r]"); return td?{r:+td.dataset.r,c:+td.dataset.c}:null; };
    w.addEventListener("mousedown",e=>{ if(e.target.closest(".elio-tbin")) return; const z=zelle(e); if(!z) return; e.preventDefault(); w.focus({preventScroll:true});
      if(e.button===2){ const x=akt(), b=elioTbBereich(x); if(z.r>=b.r0&&z.r<=b.r1&&z.c>=b.c0&&z.c<=b.c1) return; elioTbSel(x,z.r,z.c); return; }
      elioTbSel(akt(),z.r,z.c,e.shiftKey); ELIO._tbZieh=true;
      if(!e.shiftKey&&e.target.closest(".elio-tbdd,.elio-tbddc")){ ELIO._tbZieh=false; const td=e.target.closest("td"); setTimeout(()=>elioTbDdMenue(akt(),td),0); } });
    w.addEventListener("contextmenu",e=>{ if(e.target.closest(".elio-tbin")) return; e.preventDefault(); elioTbKontext(akt(),e); });
    w.addEventListener("mousemove",e=>{ if(!ELIO._tbZieh||!(e.buttons&1)) return; const z=zelle(e); if(!z) return; const E=ELIO.tbEnd||{}; if(E.r===z.r&&E.c===z.c) return; ELIO.tbEnd=z; elioTbMarke(akt()); });
    if(!ELIO._tbUp){ ELIO._tbUp=1; document.addEventListener("mouseup",()=>{ ELIO._tbZieh=false; }); }
    w.addEventListener("dblclick",e=>{ if(zelle(e)) elioTbEdit(akt()); });
    w.addEventListener("keydown",e=>{ if(e.target!==w) return; const x=akt(), S=ELIO.tbSel, E=ELIO.tbEnd||S, m=elioTbVerbAn(x,S.r,S.c), k=e.key.toLowerCase();
      const mv={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
      if(mv&&!(e.altKey&&e.key==="ArrowDown")){ e.preventDefault(); if(e.shiftKey) elioTbSel(x,E.r+mv[0],E.c+mv[1],true); else elioTbSel(x,mv[0]>0&&m?m[2]+1:S.r+mv[0],mv[1]>0&&m?m[3]+1:S.c+mv[1]); return; }
      if(e.key==="Tab"){ e.preventDefault(); elioTbSel(x,S.r,e.shiftKey?S.c-1:(m?m[3]+1:S.c+1)); return; }
      if(e.key==="Enter"||e.key==="F2"){ e.preventDefault(); elioTbEdit(x); return; }
      if(e.key==="Delete"||e.key==="Backspace"){ e.preventDefault(); const b=elioTbBereich(x); for(let i=b.r0;i<=b.r1;i++) for(let c=b.c0;c<=b.c1;c++) elioTbSetzen(x,i,c,""); elioAusSpeichern(x); elioTbZeichnen(x); return; }
      if((e.ctrlKey||e.metaKey)&&(k==="b"||k==="i"||k==="u")){ e.preventDefault(); elioTbFormat(x,k); return; }
      if((e.ctrlKey||e.metaKey)&&e.key==="5"){ e.preventDefault(); elioTbFormat(x,"s"); return; }
      if((e.ctrlKey||e.metaKey)&&k==="a"){ e.preventDefault(); const Z=elioTbZ(x); ELIO.tbSel={r:0,c:0}; ELIO.tbEnd={r:Math.max(0,Z.length-1),c:Math.max(0,Z.reduce((q,z)=>Math.max(q,z.length),1)-1)}; elioTbMarke(x); return; }
      if((e.ctrlKey||e.metaKey)&&(k==="c"||k==="x")){ e.preventDefault(); elioTbKopieren(x,k==="x"); return; }
      if(e.altKey&&e.key==="ArrowDown"&&elioTbDdAn(x,S.r,S.c)){ e.preventDefault(); elioTbDdMenue(x,w.querySelector(`td[data-r="${S.r}"][data-c="${S.c}"]`)); return; }
      if(e.key==="ContextMenu"||(e.shiftKey&&e.key==="F10")){ e.preventDefault(); const td=w.querySelector(`td[data-r="${S.r}"][data-c="${S.c}"]`); if(td){ const q=td.getBoundingClientRect(); elioTbKontext(x,{clientX:q.left+12,clientY:q.bottom}); } return; }
      if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); ELIO.tbEnd=ELIO.tbSel; elioTbMarke(x); elioTbEdit(x,e.key); } });
    w.addEventListener("paste",e=>{ const t=e.clipboardData&&e.clipboardData.getData("text/plain"); if(t==null) return; e.preventDefault(); const x=akt(), S=ELIO.tbSel;
      const rows=t.replace(/\r/g,"").replace(/\n$/,"").split("\n").map(z=>z.split("\t")); rows.forEach((z,i)=>z.forEach((v,j)=>elioTbSetzen(x,S.r+i,S.c+j,v))); elioAusSpeichern(x); elioTbZeichnen(x); });
    if(fx){ elioFxAn(fx); fx.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key==="Escape"){ e.preventDefault(); const x=akt(), S=ELIO.tbSel; if(e.key==="Enter"){ elioTbSetzen(x,S.r,S.c,fx.value); elioAusSpeichern(x); elioTbZeichnen(x); elioTbSel(x,S.r+1,S.c); }
        /* vor dem Verlassen den Inhalt der jetzt markierten Zelle zeigen – sonst schreibt „blur“ die Formel ein zweites Mal in die nächste Zelle */
        const y=akt(), N=ELIO.tbSel||S; fx.value=(elioTbZ(y)[N.r]||[])[N.c]||""; w.focus({preventScroll:true}); } });
      fx.addEventListener("blur",()=>{ const x=akt(), S=ELIO.tbSel, alt=(elioTbZ(x)[S.r]||[])[S.c]||""; if(fx.value!==alt){ elioTbSetzen(x,S.r,S.c,fx.value); elioAusSpeichern(x); elioTbZeichnen(x); } }); }
    const bl=document.getElementById("elio-tbbl");
    if(bl){ bl.addEventListener("click",e=>{ const b=e.target.closest("[data-tbb]"); if(!b||b.classList.contains("akt")) return; elioTbBlattZu(akt(),+b.dataset.tbb); });
    }
    if(!ELIO._tbWegL){ ELIO._tbWegL=1; document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-tbweg]"); if(!t||t.disabled) return; e.stopPropagation();
      if(!t.classList.contains("sicher")){ t.classList.add("sicher"); t.querySelector("span").textContent="Wirklich löschen?"; return; }
      elioDMenuZu(); const x=elioAusGet(ELIO._ausAkt); if(x&&x.art==="tabelle") elioTbBlatt(x,"weg"); },true); }
    setTimeout(()=>w.focus({preventScroll:true}),40); }
  /* ---- Stufe 2 (Max 11.12.2026): Drop-downs, Statusleiste, Rechtsklick mit „Elio fragen“ ---- */
  const elioTbRef=(r0,c0,r1,c1)=>elioSpalte(c0)+(r0+1)+(r0===r1&&c0===c1?"":":"+elioSpalte(c1)+(r1+1));
  function elioTbBer(s){ const m=/^\s*\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?\s*$/i.exec(String(s||"")); if(!m) return null;
    const r0=+m[2]-1, c0=elioSpalteNr(m[1].toUpperCase()), r1=m[3]?+m[4]-1:r0, c1=m[3]?elioSpalteNr(m[3].toUpperCase()):c0;
    return {r0:Math.min(r0,r1),c0:Math.min(c0,c1),r1:Math.max(r0,r1),c1:Math.max(c0,c1)}; }
  /* Drop-down (Excel: Datenüberprüfung „Liste“): blatt.dd = [{bereich:"E2:E20", werte:[…]} oder {bereich, quelle:"Listen!A1:A5"}].
     Die Farben der Optionen kommen aus der Reihenfolge (wie bei Claude) und gibt es nur in Elio. */
  const ELIO_DDF=["#5F6368","#15A34A","#B4232F","#CA8A04","#2563EB","#7C3AED","#EA580C","#0891B2","#DB2777"];
  const elioTbDdF=(d,v,k)=>(d&&d.farben&&d.farben[v])||ELIO_DDF[k%ELIO_DDF.length];
  function elioTbDdAn(x,r,c,bl){ return ((bl||elioTbBl(x)).dd||[]).find(d=>{ const B=elioTbBer(d.bereich); return B&&r>=B.r0&&r<=B.r1&&c>=B.c0&&c<=B.c1; }); }
  function elioTbDdWerte(x,d){ if(Array.isArray(d.werte)) return d.werte.map(String);
    const m=/^(?:('(?:[^']|'')+'|[^!]+)!)?(.+)$/.exec(String(d.quelle||"").replace(/^=/,"")); if(!m) return [];
    const I=elioTbMappe(x), bi=m[1]?I.blaetter.findIndex(b=>b.name.toLowerCase()===m[1].replace(/^'|'$/g,"").replace(/''/g,"'").toLowerCase()):elioTbAi(x), B=elioTbBer(m[2]); if(bi<0||!B) return [];
    const H=elioTbRechner(x), Z=I.blaetter[bi].zeilen||[], o=[];
    for(let r=B.r0;r<=Math.min(B.r1,B.r0+300);r++) for(let c=B.c0;c<=B.c1;c++){ const v=(Z[r]||[])[c]; if(v!=null&&v!=="") o.push(H.text(bi,r,c)); } return [...new Set(o)]; }
  function elioTbDdSetzen(b,d){ const B=elioTbBer(d&&d.bereich); if(!B) return false; const ref=elioTbRef(B.r0,B.c0,B.r1,B.c1);
    const alt=(b.dd||[]).find(q=>q.bereich===ref&&q.farben), fa=d.farben&&typeof d.farben==="object"?d.farben:alt&&alt.farben;
    b.dd=(b.dd||[]).filter(q=>{ const Q=elioTbBer(q.bereich); return Q&&!(Q.r0<=B.r1&&Q.r1>=B.r0&&Q.c0<=B.c1&&Q.c1>=B.c0); });
    if(Array.isArray(d.werte)&&d.werte.length){ const W=[...new Set(d.werte.map(v=>String(v).trim()).filter(Boolean))].slice(0,60), F={};
      if(fa) W.forEach(v=>{ const c=typeof fwHex==="function"?fwHex(fa[v]):""; if(c) F[v]=c; });
      b.dd.push({bereich:ref,werte:W,...(Object.keys(F).length?{farben:F}:{})}); }
    if(!b.dd.length) delete b.dd; return true; }
  function elioTbDdZelle(d,W,txt){ const k=W.indexOf(txt), ch=`<i>${sv(I_CHEV)}</i>`;
    if(txt==="") return `<span class="elio-tbddc">${sv(I_CHEV)}</span>`;
    return k>=0?`<span class="elio-tbdd" style="--f:${elioTbDdF(d,txt,k)}">${esc0(txt)}${ch}</span>`:`<span class="elio-tbdd x" title="Steht nicht in der Liste">${esc0(txt)}${ch}</span>`; }
  function elioTbDdMenue(x,td){ const S=ELIO.tbSel||{r:0,c:0}, d=elioTbDdAn(x,S.r,S.c); if(!d||!td) return; const W=elioTbDdWerte(x,d), bi=elioTbAi(x), pc=typeof farbWahlPC==="function"&&farbWahlPC();
    const roh=(elioTbZ(x)[S.r]||[])[S.c], akt=roh==null||roh===""?"":elioTbRechner(x).text(bi,S.r,S.c);
    const html=`<div class="elio-mkopf">${esc0(elioSpalte(S.c)+(S.r+1))} auswählen</div>`+W.map((v,k)=>`<div class="elio-tbddz"><button class="elio-mi${v===akt?" akt":""}" data-p="ddwahl" data-v="${esc0(v)}"><span class="elio-tbdd" style="--f:${elioTbDdF(d,v,k)}">${esc0(v)}</span></button>${pc?`<button class="elio-tbddx elio-tbddfb" data-p="ddfarbe" data-v="${esc0(v)}" title="Farbe ändern"><i style="--f:${elioTbDdF(d,v,k)}"></i></button>`:""}${d.werte?`<button class="elio-tbddx" data-p="ddentf" data-v="${esc0(v)}" title="Option entfernen">${sv('<path d="M7 7l10 10M17 7L7 17"/>')}</button>`:""}</div>`).join("")+
      (W.length?"":`<p class="elio-mleer">Die Liste ist leer.</p>`)+(akt?`<button class="elio-mi" data-p="ddwahl" data-v=""><span>Zelle leeren</span></button>`:"")+`<div class="elio-mtr"></div>`+
      (d.werte?`<button class="elio-mi" data-p="ddneu" data-v="">${sv('<path d="M12 5v14M5 12h14"/>')}<span>Option hinzufügen</span></button>`:`<p class="elio-mleer">Die Optionen kommen aus ${esc0(d.quelle)}.</p>`)+
      `<button class="elio-mi" data-p="dd" data-v="weg">${sv('<path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"/>')}<span>Drop-down entfernen</span></button>`;
    ELIO._tbDdTd=td; ELIO._frei={key:"tbdd",html}; elioDMenu("tbdd",td); }
  function elioTbDdBefehl(x,p,v){ const S=ELIO.tbSel||{r:0,c:0}, bl=elioTbBl(x), d=elioTbDdAn(x,S.r,S.c);
    if(p==="ddwahl"){ elioTbSetzen(x,S.r,S.c,v); elioAusSpeichern(x); elioTbZeichnen(x); return; }
    if(p==="ddentf"&&d&&d.werte){ d.werte=d.werte.filter(w=>w!==v); if(d.farben){ delete d.farben[v]; if(!Object.keys(d.farben).length) delete d.farben; } elioAusSpeichern(x); elioTbZeichnen(x); return; }
    /* Farbe einer Option: gemeinsamer Farbwähler (nur am PC), „Automatisch“ = Farbe aus der Reihenfolge */
    if(p==="ddfarbe"&&d){ const td=document.querySelector(`#elio-tbw td[data-r="${S.r}"][data-c="${S.c}"]`);
      farbWahl({anker:td,wert:(d.farben||{})[v]||"",leer:"Automatisch",ok:c=>{ const y=elioAusGet(x.id)||x, e=elioTbDdAn(y,S.r,S.c); if(!e) return;
        e.farben=Object.assign({},e.farben); if(c) e.farben[v]=c; else delete e.farben[v]; if(!Object.keys(e.farben).length) delete e.farben; elioAusSpeichern(y); elioTbZeichnen(y); },zu:()=>{}}); return; }
    if(p==="ddneu"&&d&&d.werte){ const td=document.querySelector(`#elio-tbw td[data-r="${S.r}"][data-c="${S.c}"]`); ELIO._frei={key:"tbddneu",html:""}; elioDMenu("tbddneu",td);
      elioDMenuEingabe("Option hinzufügen","","z. B. In Arbeit",t=>{ const y=elioAusGet(x.id)||x, e=elioTbDdAn(y,S.r,S.c); if(!t||!e||!e.werte) return; if(!e.werte.includes(t)) e.werte.push(t); elioTbSetzen(y,S.r,S.c,t); elioAusSpeichern(y); elioTbZeichnen(y); }); return; }
    if(p==="dd"){ const b=elioTbBereich(x);
      if(v==="weg"||(v===""&&elioTbDdAn(x,b.r0,b.c0))){ bl.dd=(bl.dd||[]).filter(q=>{ const Q=elioTbBer(q.bereich); return Q&&!(Q.r0<=b.r1&&Q.r1>=b.r0&&Q.c0<=b.c1&&Q.c1>=b.c0); }); if(!bl.dd.length) delete bl.dd; }
      else { const Z=elioTbZ(x), H=elioTbRechner(x), bi=elioTbAi(x), W=[]; for(let r=b.r0;r<=b.r1&&W.length<20;r++) for(let c=b.c0;c<=b.c1;c++){ const q=(Z[r]||[])[c]; if(q!=null&&q!==""){ const t=H.text(bi,r,c); if(!W.includes(t)) W.push(t); } }
        elioTbDdSetzen(bl,{bereich:elioTbRef(b.r0,b.c0,b.r1,b.c1),werte:W.length?W:["Offen","In Arbeit","Erledigt"]}); }
      elioAusSpeichern(x); elioTbZeichnen(x); } }
  /* Statusleiste unten rechts: Summe der Markierung, im Menü Mittelwert, Min, Max, Anzahl (wie Claude, Auswahl als Tonfläche) */
  const ELIO_TB_ST=[["summe","Summe"],["mittel","Mittelwert"],["min","Min"],["max","Max"],["anzahl","Anzahl"]];
  function elioTbStatWerte(x){ const b=elioTbBereich(x); if(b.r0===b.r1&&b.c0===b.c1) return null; const Z=elioTbZ(x), H=elioTbRechner(x), bi=elioTbAi(x); let n=0, s=0, mn=Infinity, mx=-Infinity, a=0;
    for(let r=b.r0;r<=Math.min(b.r1,Z.length-1);r++){ const z=Z[r]||[]; for(let c=b.c0;c<=Math.min(b.c1,z.length-1);c++){ const v=z[c]; if(v==null||v==="") continue; a++;
        if(H.typ(bi,r,c)==="zahl"){ const w=H.wert(bi,r,c); if(typeof w==="number"&&isFinite(w)){ n++; s+=w; mn=Math.min(mn,w); mx=Math.max(mx,w); } } } }
    return a?{summe:n?s:null,mittel:n?s/n:null,min:n?mn:null,max:n?mx:null,anzahl:a}:null; }
  const elioTbStZahl=v=>v==null?"–":elioZahlText(Math.round(v*1e10)/1e10);
  function elioTbStatus(x){ cancelAnimationFrame(ELIO._tbStF||0); ELIO._tbStF=requestAnimationFrame(()=>{ const e=document.getElementById("elio-tbst"); if(!e) return; const W=elioTbStatWerte(x);
    if(!W){ e.hidden=true; return; } let k=localStorage.getItem("elio_tb_stat")||"summe"; if(W[k]==null) k="anzahl";
    e.hidden=false; e.innerHTML=`<span>${ELIO_TB_ST.find(q=>q[0]===k)[1]} ${k==="anzahl"?W.anzahl:elioTbStZahl(W[k])}</span><span class="elio-pkc">${sv(I_CHEV)}</span>`; }); }
  /* Rechtsklick: oben fragt man Elio direkt zur Markierung (Max: Eingabe an der Stelle), darunter Excel-Befehle */
  function elioTbKontext(x,ev){ const b=elioTbBereich(x), ref=elioTbRef(b.r0,b.c0,b.r1,b.c1), nz=b.r1-b.r0+1, ns=b.c1-b.c0+1, kern=ELIO_RK.bereit(), dd=!!elioTbDdAn(x,b.r0,b.c0);
    const mi=(v,t,ic,k,dis,kl)=>`<button class="elio-mi${kl?" "+kl:""}" data-p="kx" data-v="${v}"${dis?" disabled":""}>${sv(ic||"")}<span>${t}</span>${k?`<small>${k}</small>`:""}</button>`;
    const Z_=n=>n>1?n+" Zeilen":"Zeile", S_=n=>n>1?n+" Spalten":"Spalte";
    const html=`<div class="elio-tbkf">${sv(I_FRAG)}<input id="elio-tbkfi" placeholder="Elio zu ${esc0(ref)} fragen …" autocomplete="off" spellcheck="false"></div><div class="elio-mtr"></div>`+
      mi("aus","Ausschneiden",'<circle cx="6" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M8.1 8.1L20 20M14.5 14.5L20 4M8.1 15.9l3.4-3.4"/>',"Strg+X")+
      mi("kop","Kopieren",'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',"Strg+C")+
      mi("ein","Einfügen",'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1"/>',"Strg+V")+`<div class="elio-mtr"></div>`+
      mi("zo",Z_(nz)+" oberhalb einfügen",'<path d="M4 15h16M4 19h16M12 3v8M8 7h8"/>',"",!kern)+mi("zu",Z_(nz)+" unterhalb einfügen",'<path d="M4 5h16M4 9h16M12 13v8M8 17h8"/>',"",!kern)+
      mi("sl",S_(ns)+" links einfügen",'<path d="M15 4v16M19 4v16M3 12h8M7 8v8"/>',"",!kern)+mi("sr",S_(ns)+" rechts einfügen",'<path d="M5 4v16M9 4v16M13 12h8M17 8v8"/>',"",!kern)+`<div class="elio-mtr"></div>`+
      mi("zw",Z_(nz)+" löschen",'<path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"/>',"",!kern)+mi("sw",S_(ns)+" löschen",'<path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"/>',"",!kern)+
      mi("leer","Inhalt löschen",'<path d="M20 20H9L4 15l10-10 6 6-7 7"/>',"Entf")+`<div class="elio-mtr"></div>`+
      mi("dd",dd?"Drop-down entfernen":"Drop-down",'<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M14 11l2 2 2-2"/>')+mi("verb","Zellen verbinden / trennen",I_VERB);
    const p=document.getElementById("elio-panel"), a=document.createElement("span"); a.style.cssText=`position:fixed;left:${ev.clientX}px;top:${ev.clientY}px;width:1px;height:1px`; p.appendChild(a);
    ELIO._frei={key:"tbkx",html}; elioDMenu("tbkx",a); a.remove();
    const i=document.getElementById("elio-tbkfi"); if(!i) return; setTimeout(()=>i.focus(),0);
    i.addEventListener("keydown",e=>{ e.stopPropagation(); if(e.key==="Escape"){ elioDMenuZu(); return; } if(e.key!=="Enter"||!i.value.trim()) return; e.preventDefault(); const q=i.value.trim(); elioDMenuZu(); elioTbFragen(elioAusGet(x.id)||x,q,b); }); }
  /* Frage zur Markierung an Elio: mit Tabelle, Blatt, Bereich und dem Inhalt der markierten Zellen */
  function elioTbFragen(x,q,b){ const bl=elioTbBl(x), Z=elioTbZ(x), H=elioTbRechner(x), bi=elioTbAi(x), I=elioTbMappe(x), z=[];
    for(let r=b.r0;r<=b.r1&&z.length<60;r++) for(let c=b.c0;c<=b.c1&&z.length<60;c++){ const v=(Z[r]||[])[c]; if(v!=null&&v!=="") z.push(`${elioSpalte(c)}${r+1}=${v}${String(v).trim()[0]==="="?" → "+H.text(bi,r,c):""}`); }
    /* die id nur, wenn die Tabelle nicht zu diesem Chat gehört – sonst kennt Elio sie schon (Ausgaben im Systemtext) */
    const imChat=elioAusChat(ELIO.chatId).some(q=>q.id===x.id), ref=elioTbRef(b.r0,b.c0,b.r1,b.c1);
    const txt=`${q}\n\n[Tabelle „${x.titel}“${imChat?"":` (id ${x.id})`}${I.blaetter.length>1?` · Blatt „${bl.name}“`:""} · ${ref}${z.length===1&&ref===z[0].split("=")[0]?` = ${z[0].slice(ref.length+1)}`:z.length?`: ${z.join(" | ")}`:" (leer)"}]`;
    if(ELIO.denkt||ELIO.streamt){ if(typeof toast==="function") toast("Elio antwortet gerade – gleich nochmal"); const e=document.getElementById("elio-ein"); if(e){ e.value=txt; e.dispatchEvent(new Event("input")); } return; }
    elioSenden(txt); }
  function elioTbKopieren(x,aus){ const b=elioTbBereich(x), Z=elioTbZ(x), H=elioTbRechner(x), bi=elioTbAi(x), t=[];
    for(let i=b.r0;i<=b.r1;i++){ const z=[]; for(let c=b.c0;c<=b.c1;c++){ const raw=(Z[i]||[])[c]; z.push(raw==null||raw===""?"":H.text(bi,i,c)); } t.push(z.join("\t")); }
    try{ navigator.clipboard.writeText(t.join("\n")); }catch(_){}
    if(aus){ for(let i=b.r0;i<=b.r1;i++) for(let c=b.c0;c<=b.c1;c++) elioTbSetzen(x,i,c,""); elioAusSpeichern(x); elioTbZeichnen(x); } }
  function elioTbEinfuegenText(x,t){ const S=ELIO.tbSel||{r:0,c:0}, rows=String(t).replace(/\r/g,"").replace(/\n$/,"").split("\n").map(z=>z.split("\t"));
    rows.forEach((z,i)=>z.forEach((v,j)=>elioTbSetzen(x,S.r+i,S.c+j,v))); elioAusSpeichern(x); elioTbZeichnen(x); }
  /* Zeilen/Spalten einfügen oder löschen: der Rechenkern zieht Formeln, Formate und verbundene Zellen mit, Drop-downs ziehen wir selbst */
  function elioTbBerUm(s,op){ const B=elioTbBer(s); if(!B) return s; const z=op.art.startsWith("zeilen"), {ab,n}=op; let a0=z?B.r0:B.c0, a1=z?B.r1:B.c1;
    if(op.art.endsWith("Ein")){ if(a0>=ab) a0+=n; if(a1>=ab) a1+=n; }
    else { const e=ab+n-1; a0=a0<ab?a0:a0>e?a0-n:ab; a1=a1<ab?a1:a1>e?a1-n:ab-1; if(a1<a0) return null; }
    return z?elioTbRef(a0,B.c0,a1,B.c1):elioTbRef(B.r0,a0,B.r1,a1); }
  function elioTbUmbau(x,op){ if(!ELIO_RK.bereit()){ if(typeof toast==="function") toast("Der Rechenkern lädt noch – gleich nochmal"); return; }
    const I=elioTbMappe(x), bi=elioTbAi(x); op.b=bi;
    const ext=I.blaetter.map((b,i)=>{ let R=(b.zeilen||[]).length, C=(b.zeilen||[]).reduce((m,z)=>Math.max(m,z.length),0);
      Object.keys(b.fmt||{}).forEach(k=>{ const [r,c]=k.split(":").map(Number); R=Math.max(R,r+1); C=Math.max(C,c+1); });
      if(i===bi&&op.art.endsWith("Ein")){ if(op.art.startsWith("zeilen")) R+=op.n; else C+=op.n; } return {R,C}; });
    let o=null; try{ o=ELIO_RK.umbau(I,op,ext); }catch(e){ console.warn("Umbau",e); } if(!o){ if(typeof toast==="function") toast("Hat nicht geklappt"); return; }
    I.blaetter=o.blaetter.map((nb,k)=>{ const alt=I.blaetter[k]||{}; let dd=alt.dd; if(k===bi&&dd) dd=dd.map(d=>{ const s=elioTbBerUm(d.bereich,op); return s?Object.assign({},d,{bereich:s}):null; }).filter(Boolean);
      if(dd&&dd.length) nb.dd=dd; return nb; });
    if(o.namen&&o.namen.length) I.namen=o.namen; else delete I.namen;
    elioAusSpeichern(x); elioTbZeichnen(x); }
  function elioTbKx(x,v){ const b=elioTbBereich(x), nz=b.r1-b.r0+1, ns=b.c1-b.c0+1;
    if(v==="kop"||v==="aus"){ elioTbKopieren(x,v==="aus"); return; }
    if(v==="ein"){ try{ navigator.clipboard.readText().then(t=>elioTbEinfuegenText(elioAusGet(x.id)||x,t)).catch(()=>{ if(typeof toast==="function") toast("Einfügen mit Strg+V"); }); }catch(_){ if(typeof toast==="function") toast("Einfügen mit Strg+V"); } return; }
    if(v==="leer"){ for(let i=b.r0;i<=b.r1;i++) for(let c=b.c0;c<=b.c1;c++) elioTbSetzen(x,i,c,""); elioAusSpeichern(x); elioTbZeichnen(x); return; }
    if(v==="zo") elioTbUmbau(x,{art:"zeilenEin",ab:b.r0,n:nz}); else if(v==="zu") elioTbUmbau(x,{art:"zeilenEin",ab:b.r1+1,n:nz});
    else if(v==="sl") elioTbUmbau(x,{art:"spaltenEin",ab:b.c0,n:ns}); else if(v==="sr") elioTbUmbau(x,{art:"spaltenEin",ab:b.c1+1,n:ns});
    else if(v==="zw") elioTbUmbau(x,{art:"zeilenWeg",ab:b.r0,n:nz}); else if(v==="sw") elioTbUmbau(x,{art:"spaltenWeg",ab:b.c0,n:ns});
    else if(v==="dd") elioTbDdBefehl(x,"dd",""); else if(v==="verb") elioTbVerbinden(x); }
  /* ---- Tabellenblätter ---- */
  function elioTbBlattZu(x,i){ const I=elioTbMappe(x); if(!I.blaetter[i]) return; delete I.blaetter[i].aus; (ELIO._tbAkt=ELIO._tbAkt||{})[x.id]=i;
    ELIO.tbSel={r:0,c:0}; ELIO.tbEnd={r:0,c:0}; elioTbZeichnen(x); elioTbReiter(x); const w=document.getElementById("elio-tbw"); if(w){ w.scrollTop=0; w.scrollLeft=0; w.focus({preventScroll:true}); } }
  function elioTbBlatt(x,v){ const I=elioTbMappe(x), i=elioTbAi(x), b=I.blaetter[i]; let ziel=i;
    if(v==="neu"){ let k=I.blaetter.length+1; while(I.blaetter.some(q=>q.name.toLowerCase()==="tabelle"+k)) k++; I.blaetter.splice(i+1,0,{name:"Tabelle"+k,zeilen:[]}); ziel=i+1; }
    else if(v==="dup"){ const n=JSON.parse(JSON.stringify(b)); n.name=elioTbName(I,b.name+" (Kopie)"); I.blaetter.splice(i+1,0,n); ziel=i+1; }
    else if(v==="links"||v==="rechts"){ const j=v==="links"?i-1:i+1; if(j<0||j>=I.blaetter.length) return; [I.blaetter[i],I.blaetter[j]]=[I.blaetter[j],I.blaetter[i]]; ziel=j; }
    else if(v==="aus"){ if(I.blaetter.filter(q=>!q.aus).length<2) return; b.aus=1; ziel=I.blaetter.findIndex(q=>!q.aus); }
    else if(v==="weg"){ if(I.blaetter.length<2) return; I.blaetter.splice(i,1); ziel=Math.min(i,I.blaetter.length-1); if(typeof toast==="function") toast(`Blatt „${b.name}“ gelöscht`); }
    else if(v==="umb"){ elioTbUmbenennen(x,i); return; }
    else if(v==="import"){ elioTbImportWahl(x); return; }
    else if(/^geh:\d+$/.test(v)){ const j=+v.slice(4), war=!!(I.blaetter[j]||{}).aus; elioTbBlattZu(x,j); if(war) elioAusSpeichern(x); return; }
    else return;
    elioAusSpeichern(x); elioTbBlattZu(x,ziel); }
  /* Umbenennen direkt im Reiter (aus dem Blatt-Menü) */
  function elioTbUmbenennen(x,i){ const I=elioTbMappe(x); if(elioTbAi(x)!==i) elioTbBlattZu(x,i); const b=document.querySelector(`#elio-tbbl [data-tbb="${i}"]`); if(!b) return;
    const alt=I.blaetter[i].name, inp=document.createElement("input"); inp.className="elio-tbbin"; inp.value=alt; inp.spellcheck=false; inp.maxLength=31;
    inp.style.width=Math.max(60,b.offsetWidth-8)+"px"; b.replaceWith(inp); inp.focus(); inp.select(); let fertig=false;
    const ende=ok=>{ if(fertig) return; fertig=true; const y=elioAusGet(x.id)||x, J=elioTbMappe(y), neu=ok?elioTbName(J,inp.value,i):alt;
      if(neu!==alt){ elioTbBezugUm(J,alt,neu); J.blaetter[i].name=neu; elioAusSpeichern(y); elioTbZeichnen(y); } elioTbReiter(y); const w=document.getElementById("elio-tbw"); if(w) w.focus({preventScroll:true}); };
    inp.addEventListener("keydown",e=>{ e.stopPropagation(); if(e.key==="Enter"){ e.preventDefault(); ende(true); } else if(e.key==="Escape"){ e.preventDefault(); ende(false); } });
    inp.addEventListener("blur",()=>ende(true)); }
  /* + → CSV- oder Excel-Datei als neue Blätter in diese Mappe holen */
  function elioTbImportWahl(x){ const f=document.createElement("input"); f.type="file"; f.accept=".csv,.tsv,.txt,.xlsx,.xlsm"; f.style.display="none"; document.body.appendChild(f);
    f.addEventListener("change",async()=>{ const d=f.files&&f.files[0]; f.remove(); if(!d) return; const ext=(d.name.split(".").pop()||"").toLowerCase(), titel=d.name.replace(/\.[^.]+$/,"");
      let neu=null; if(/^xls[xm]$/.test(ext)) neu=await elioTbAusXlsx(new Uint8Array(await d.arrayBuffer()),titel); else neu={blaetter:[{name:titel,zeilen:elioTbCsvZeilen(await d.text(),ext)}]};
      if(!neu){ if(typeof toast==="function") toast("Datei konnte nicht gelesen werden"); return; }
      const y=elioAusGet(x.id)||x, I=elioTbMappe(y), ab=I.blaetter.length;
      neu.blaetter.forEach(b=>{ b.name=elioTbName(I,b.name); I.blaetter.push(b); });
      if(neu.namen) I.namen=[...(I.namen||[]),...neu.namen.filter(n=>!(I.namen||[]).some(q=>q.name===n.name))];
      if(neu.hinweise) I.hinweise=[...new Set([...(I.hinweise||[]),...neu.hinweise])];
      elioAusSpeichern(y); elioTbBlattZu(y,ab); if(typeof toast==="function") toast(neu.blaetter.length>1?`${neu.blaetter.length} Blätter übernommen`:"Blatt übernommen"); });
    f.click(); }
  function elioTbCsvZeilen(text,ext){ const roh=String(text).replace(/^﻿/,"").replace(/\r/g,""), z0=roh.split("\n")[0]||"", sep=ext==="tsv"?"\t":((z0.split(";").length>=z0.split(",").length)?";":",");
    return roh.split("\n").filter(z=>z.length).slice(0,5000).map(z=>z.split(sep).map(c=>c.replace(/^"(.*)"$/,"$1").replace(/""/g,'"'))); }
  /* ---- Excel öffnen: Rechenkern liest alles, dazu ein Blick in die Datei, was Elio (noch) nicht übernimmt ---- */
  async function elioTbAusXlsx(bytes,titel){ let M=null;
    if(await ELIO_RK.laden()) try{ M=ELIO_RK.ausXlsx(bytes,titel); }catch(e){ console.warn("Excel lesen",e); }
    if(!M){ try{ const sh=await elioXlsx(new Blob([bytes])); return {blaetter:(sh||[]).map(s=>({name:s.name||"Tabelle",zeilen:(s.rows||[]).slice(0,5000).map(z=>z.map(c=>String(c==null?"":c)))})),
        hinweise:["Nur Werte übernommen – Formeln und Formatierung nicht (Rechenkern nicht geladen)"]}; }catch(_){ return null; } }
    const H=await elioTbVerlust(bytes), DD=await elioTbXlsxDd(bytes); M.blaetter.forEach(b=>{ const L=DD[b.name]; if(L&&L.length) b.dd=L; });
    if(M.gekuerzt.length) H.push("Nur die ersten 5000 Zeilen von: "+M.gekuerzt.join(", "));
    const o={blaetter:M.blaetter.length?M.blaetter:[{name:"Tabelle1",zeilen:[]}]}; if(M.namen.length) o.namen=M.namen; if(H.length) o.hinweise=H; return o; }
  async function elioTbVerlust(bytes){ const H=[]; try{ const Z=await elioZipLib(), rd=new Z.ZipReader(new Z.Uint8ArrayReader(bytes)), E=await rd.getEntries(), N=E.map(e=>e.filename);
      let xml=""; for(const e of E) if(/^xl\/worksheets\/[^/]+\.xml$/.test(e.filename)) xml+=await e.getData(new Z.TextWriter());
      const da=re=>N.some(n=>re.test(n));
      if(/<(x14:)?dataValidation [^>]*type="(?!list")[a-z]+"/.test(xml)) H.push("Eingaberegeln außer Drop-down-Listen (Datenüberprüfung: Zahl, Datum, Länge …)");
      if(da(/^xl\/charts\//)) H.push("Diagramme"); if(da(/^xl\/media\//)) H.push("Bilder"); else if(da(/^xl\/drawings\/drawing/)&&!da(/^xl\/charts\//)) H.push("Formen und Textfelder");
      if(da(/^xl\/(comments|threadedComments)/)) H.push("Kommentare und Notizen"); if(da(/^xl\/pivotTables\//)) H.push("Pivot-Tabellen (die Werte bleiben)");
      if(da(/^xl\/tables\//)) H.push("Als Tabelle formatierte Bereiche (Werte und Formate bleiben, die Tabellenfunktion nicht)");
      if(da(/vbaProject\.bin$/)) H.push("Makros"); if(/<autoFilter[ >]/.test(xml)) H.push("Filter"); if(/<sheetProtection[ >]/.test(xml)) H.push("Blattschutz");
      if(/<row [^>]*customHeight="1"/.test(xml)) H.push("Eigene Zeilenhöhen"); await rd.close(); }catch(e){ console.warn("Excel prüfen",e); }
    return H.map(h=>"Beim Öffnen nicht übernommen: "+h); }
  async function elioTbXlsxBlaetter(Z,E){ const by={}; E.forEach(e=>by[e.filename]=e); const txt=async n=>by[n]?await by[n].getData(new Z.TextWriter()):"";
    const P=s=>new DOMParser().parseFromString(s,"application/xml"), rel={}, L=[];
    _elioXTags(P(await txt("xl/_rels/workbook.xml.rels")),"Relationship").forEach(r=>{ let z=(r.getAttribute("Target")||"").replace(/^\//,""); if(!/^xl\//.test(z)) z="xl/"+z; rel[r.getAttribute("Id")]=z; });
    _elioXTags(P(await txt("xl/workbook.xml")),"sheet").forEach(s=>{ const id=s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id")||s.getAttribute("r:id"); L.push({name:s.getAttribute("name"),pfad:rel[id]}); });
    return {L,by,txt}; }
  /* Drop-downs (Datenüberprüfung „Liste“) aus der Excel-Datei: feste Werte "a,b,c" oder ein Bereich als Quelle */
  async function elioTbXlsxDd(bytes){ const o={}; try{ const Z=await elioZipLib(), rd=new Z.ZipReader(new Z.Uint8ArrayReader(bytes)), E=await rd.getEntries(), {L,txt}=await elioTbXlsxBlaetter(Z,E);
      for(const s of L){ const x=await txt(s.pfad); if(!x||!/dataValidation/.test(x)) continue; const d=new DOMParser().parseFromString(x,"application/xml"), A=[];
        _elioXTags(d,"dataValidation").forEach(v=>{ if(v.getAttribute("type")!=="list") return; const f1=_elioXTags(v,"formula1")[0]; let f=f1?f1.textContent.trim():""; const fx=f1&&_elioXTags(f1,"f")[0]; if(fx) f=fx.textContent.trim();
          const sq=(v.getAttribute("sqref")||(_elioXTags(v,"sqref")[0]||{}).textContent||"").trim(); if(!f||!sq) return;
          const q=/^"(.*)"$/.exec(f), werte=q?q[1].split(",").map(w=>w.trim()).filter(Boolean):null;
          sq.split(/\s+/).forEach(b=>{ const B=elioTbBer(b); if(B&&B.r1<1048575) A.push(werte?{bereich:elioTbRef(B.r0,B.c0,B.r1,B.c1),werte}:{bereich:elioTbRef(B.r0,B.c0,B.r1,B.c1),quelle:f.replace(/^=/,"").replace(/\$/g,"")}); else if(B) A.push(werte?{bereich:elioTbRef(B.r0,B.c0,Math.min(B.r1,4999),B.c1),werte}:{bereich:elioTbRef(B.r0,B.c0,Math.min(B.r1,4999),B.c1),quelle:f.replace(/^=/,"").replace(/\$/g,"")}); }); });
        if(A.length) o[s.name]=A; }
      await rd.close(); }catch(e){ console.warn("Drop-downs lesen",e); } return o; }
  /* Drop-downs in die fertige Datei schreiben (der Rechenkern kennt sie nicht) – an die Stelle, die Excel erwartet */
  function elioTbDdXml(dd){ const xe=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
    const V=(dd||[]).map(d=>{ let f; if(d.werte){ const s=d.werte.join(","); if(!d.werte.length||s.length>255||d.werte.some(w=>/[,"]/.test(w))) return ""; f='"'+s+'"'; } else f=String(d.quelle||""); if(!f) return "";
      return `<dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" sqref="${xe(d.bereich)}"><formula1>${xe(f)}</formula1></dataValidation>`; }).filter(Boolean);
    return V.length?`<dataValidations count="${V.length}">${V.join("")}</dataValidations>`:""; }
  const elioTbDdZuLang=d=>d.werte&&(!d.werte.length||d.werte.join(",").length>255||d.werte.some(w=>/[,"]/.test(w)));
  /* ---- Excel speichern ---- */
  /* Vor dem Herunterladen (Max 11.12.2026): Liste „Was in Excel anders ist“ */
  function elioTbUnterschiede(x){ const I=elioTbMappe(x), L=[...(I.hinweise||[])], H=ELIO_RK.bereit()?elioTbRechner(x):null;
    if(!ELIO_RK.bereit()) L.push("Der Rechenkern ist nicht geladen (keine Verbindung?): Es geht nur das offene Blatt mit Werten, Formeln und Fett raus – ohne die anderen Blätter und ohne Farben.");
    if(H){ const F=[]; let n=0; I.blaetter.forEach((b,bi)=>(b.zeilen||[]).forEach((z,r)=>z.forEach((v,c)=>{ if(v!==""&&H.typ(bi,r,c)==="fehler"){ n++; if(F.length<3) F.push(`${I.blaetter.length>1?b.name+"!":""}${elioSpalte(c)}${r+1} ${H.text(bi,r,c)}`); } })));
      if(n) L.push(`${n} ${n===1?"Zelle zeigt":"Zellen zeigen"} einen Fehler (${F.join(", ")}${n>3?" …":""}) – Excel zeigt dort denselben Fehler.`); }
    const cf=I.blaetter.reduce((s,b)=>s+(b.cf||[]).length,0); if(cf) L.push(`Bedingte Formatierung (${cf} ${cf===1?"Regel":"Regeln"}) zeigt Elio noch nicht an – in Excel ist sie da und wirkt.`);
    const fx=I.blaetter.filter(b=>b.fix&&(b.fix.z||b.fix.s)).map(b=>b.name); if(fx.length) L.push(`Fixierte Zeilen/Spalten (${fx.join(", ")}) zeigt Elio noch nicht – in Excel sind sie fixiert.`);
    if(I.blaetter.some(b=>(b.zeilen||[]).some(z=>z.some(v=>/^=.*\bTEXT\s*\(/i.test(String(v)))))) L.push("TEXT(): Elio zeigt Nachkommastellen dort manchmal anders, Excel rechnet beim Öffnen selbst und richtig.");
    const au=I.blaetter.filter(b=>b.aus).map(b=>b.name); if(au.length) L.push(`Ausgeblendete Blätter bleiben ausgeblendet: ${au.join(", ")}.`);
    const dd=I.blaetter.flatMap(b=>(b.dd||[]).map(d=>({b,d}))); if(dd.length) L.push("Drop-downs gehen als Auswahlliste mit. Die Farben der Optionen gibt es nur in Elio, Excel zeigt sie ohne Farbe.");
    dd.filter(q=>elioTbDdZuLang(q.d)).forEach(q=>L.push(`Drop-down ${q.b.name}!${q.d.bereich}: Liste zu lang oder mit Komma/Anführungszeichen – geht ohne Auswahlliste nach Excel.`));
    L.push("Schrift: Elio zeigt die App-Schrift. In der Datei steht die Schrift aus Excel, bei neuen Tabellen Calibri.");
    return L; }
  function elioTbBericht(x){ const p=document.getElementById("elio-tbw"), box=p&&p.parentElement; if(!box) return; let o=box.querySelector(".elio-tbber"); if(o) o.remove();
    const L=elioTbUnterschiede(x), I=elioTbMappe(x);
    o=document.createElement("div"); o.className="elio-tbber"; o.innerHTML=`<div class="elio-tbberk" role="dialog" aria-label="Was in Excel anders ist"><h3>Was in Excel anders ist</h3>
      <p class="elio-tbberu">${I.blaetter.length} ${I.blaetter.length===1?"Blatt":"Blätter"} mit Formeln, Formatierung, Spaltenbreiten und verbundenen Zellen gehen mit.</p>
      <ul>${L.map(t=>`<li>${esc0(t)}</li>`).join("")}</ul><div class="elio-tbberb"><button class="elio-keyb" data-tbber="zu">Abbrechen</button><button class="elio-keyb prim" data-tbber="ok">${sv('<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>')}Herunterladen</button></div></div>`;
    box.appendChild(o); o.addEventListener("click",e=>{ const b=e.target.closest("[data-tbber]"); if(e.target===o||b&&b.dataset.tbber==="zu"){ o.remove(); return; }
      if(b&&b.dataset.tbber==="ok"){ o.remove(); elioTbXlsxLaden(elioAusGet(x.id)||x); } });
    o.addEventListener("keydown",e=>{ if(e.key==="Escape") o.remove(); }); const k=o.querySelector('[data-tbber="ok"]'); if(k) k.focus(); }
  async function elioTbXlsxLaden(x){ const name=elioDateiname(x.titel)+".xlsx";
    if(!await ELIO_RK.laden()){ elioTbXlsx(x); return; }
    let u=null; const h=ELIO_RK.mappe(elioTbMappe(x)); try{ u=h.xlsx(); }catch(e){ console.warn("Excel schreiben",e); } finally{ h.frei(); }
    if(!u){ elioTbXlsx(x); return; } u=await elioTbXlsxNach(u,elioTbMappe(x));
    elioDownload(new Blob([u],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),name); }
  /* Nacharbeit an der fertigen Datei: Schrift Inter (Vorgabe des Kerns) → Calibri 11 wie in Excel */
  async function elioTbXlsxNach(u,I){ try{ const Z=await elioZipLib(), rd=new Z.ZipReader(new Z.Uint8ArrayReader(u)), E=await rd.getEntries(), D=[], {L}=await elioTbXlsxBlaetter(Z,E), DV={};
      L.forEach((s,i)=>{ const b=I&&I.blaetter[i]; if(b&&b.dd&&b.dd.length&&s.pfad) DV[s.pfad]=elioTbDdXml(b.dd); });
      for(const e of E){ if(e.directory) continue; if(DV[e.filename]){ let s=(await e.getData(new Z.TextWriter())).replace(/<dataValidations[\s\S]*?<\/dataValidations>/,"");
          const m=/<(hyperlinks|printOptions|pageMargins|pageSetup|headerFooter|rowBreaks|colBreaks|customProperties|cellWatches|ignoredErrors|smartTags|drawing|legacyDrawing|legacyDrawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)[\s>\/]|<\/worksheet>/.exec(s);
          if(m) s=s.slice(0,m.index)+DV[e.filename]+s.slice(m.index); D.push([e.filename,s]); continue; }
        if(e.filename==="xl/styles.xml"){ let s=await e.getData(new Z.TextWriter());
          s=s.replace(/<font>((?:(?!<\/font>)[\s\S])*?)<name val="Inter"\/>((?:(?!<\/font>)[\s\S])*?)<\/font>/g,(m,a,b)=>"<font>"+(a+'<name val="Calibri"/>'+b).replace(/<sz val="12"\/>/,'<sz val="11"/>')+"</font>"); D.push([e.filename,s]); }
        else D.push([e.filename,await e.getData(new Z.Uint8ArrayWriter())]); }
      await rd.close(); return new Uint8Array(await elioZip(D).arrayBuffer()); }catch(e){ console.warn("Excel Nacharbeit",e); return u; } }
  /* CSV: das offene Blatt, Semikolon wie Excel in DE, Zahlen mit Komma ohne Tausenderpunkt */
  function elioTbCsv(r){ const Z=elioTbZ(r), H=elioTbRechner(r), bi=elioTbAi(r); const q=s=>/[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
    const t=Z.map((z,i)=>z.map((raw,c)=>{ if(raw==null||raw==="") return ""; const ty=H.typ(bi,i,c), v=ty==="zahl"?H.wert(bi,i,c):null;
      return q(typeof v==="number"?String(v).replace(".",","):H.text(bi,i,c)); }).join(";")).join("\r\n");
    elioDownload(new Blob(["﻿"+t],{type:"text/csv;charset=utf-8"}),elioDateiname(r.titel)+(elioTbMappe(r).blaetter.length>1?" – "+elioTbBl(r).name:"")+".csv"); }
  const ELIO_CRC=(()=>{ const T=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; T[n]=c>>>0; } return T; })();
  function elioZip(dateien){ const enc=new TextEncoder(), teile=[], zentral=[]; let off=0;
    const crc=b=>{ let c=0xFFFFFFFF; for(let i=0;i<b.length;i++) c=ELIO_CRC[(c^b[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; };
    for(const [name,inhalt] of dateien){ const n=enc.encode(name), d=inhalt instanceof Uint8Array?inhalt:enc.encode(inhalt), k=crc(d);
      const h=new DataView(new ArrayBuffer(30)); h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(6,0x0800,true); h.setUint16(8,0,true); h.setUint32(14,k,true); h.setUint32(18,d.length,true); h.setUint32(22,d.length,true); h.setUint16(26,n.length,true);
      teile.push(new Uint8Array(h.buffer),n,d);
      const z=new DataView(new ArrayBuffer(46)); z.setUint32(0,0x02014b50,true); z.setUint16(4,20,true); z.setUint16(6,20,true); z.setUint16(8,0x0800,true); z.setUint32(16,k,true); z.setUint32(20,d.length,true); z.setUint32(24,d.length,true); z.setUint16(28,n.length,true); z.setUint32(42,off,true);
      zentral.push(new Uint8Array(z.buffer),n); off+=30+n.length+d.length; }
    const zl=zentral.reduce((s,b)=>s+b.length,0), e=new DataView(new ArrayBuffer(22)); e.setUint32(0,0x06054b50,true); e.setUint16(8,dateien.length,true); e.setUint16(10,dateien.length,true); e.setUint32(12,zl,true); e.setUint32(16,off,true);
    return new Blob([...teile,...zentral,new Uint8Array(e.buffer)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}); }
  /* Ersatz, wenn der Rechenkern nicht lädt: nur das offene Blatt, Werte, Formeln und Fett */
  function elioTbXlsx(r){ const Z=elioTbZ(r), W=elioTbWerte(Z), x=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
    const FM=elioTbBl(r).fmt||{}, fett=(i,c)=>i===0||!!(FM[i+":"+c]&&FM[i+":"+c].b);
    const zeilen=Z.map((z,i)=>`<row r="${i+1}">${z.map((raw,c)=>{ if(raw==="") return ""; const ref=elioSpalte(c)+(i+1), s=String(raw).trim();
        if(s[0]==="="){ const v=W.wert(i,c); const f=x(s.slice(1).replace(/;/g,",")); const de={SUMME:"SUM",MITTELWERT:"AVERAGE",ANZAHL2:"COUNTA",ANZAHL:"COUNT",RUNDEN:"ROUND",WENN:"IF",WURZEL:"SQRT",PRODUKT:"PRODUCT",AUFRUNDEN:"ROUNDUP",ABRUNDEN:"ROUNDDOWN",POTENZ:"POWER",UND:"AND",ODER:"OR"};
          const fe=f.replace(/\b(SUMME|MITTELWERT|ANZAHL2|ANZAHL|RUNDEN|WENN|WURZEL|PRODUKT|AUFRUNDEN|ABRUNDEN|POTENZ|UND|ODER)\s*\(/gi,(m,n)=>de[n.toUpperCase()]+"(");
          return typeof v==="number"&&isFinite(v)?`<c r="${ref}"${fett(i,c)?' s="1"':""}><f>${fe}</f><v>${v}</v></c>`:`<c r="${ref}" t="str"${fett(i,c)?' s="1"':""}><f>${fe}</f><v>${x(elioTbAnzeige(v))}</v></c>`; }
        const n=elioZahl(s); return !isNaN(n)?`<c r="${ref}"${fett(i,c)?' s="1"':""}><v>${n}</v></c>`:`<c r="${ref}" t="inlineStr"${fett(i,c)?' s="1"':""}><is><t xml:space="preserve">${x(raw)}</t></is></c>`; }).join("")}</row>`).join("");
    const C=Z.reduce((m,z)=>Math.max(m,z.length),1), B=elioTbBl(r).breiten||{};
    const sheet=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${Array.from({length:C},(_,c)=>`<col min="${c+1}" max="${c+1}" width="${((B[c]||110)/7).toFixed(1)}" customWidth="1"/>`).join("")}</cols><sheetData>${zeilen}</sheetData>${elioTbVerb(r).length?`<mergeCells count="${elioTbVerb(r).length}">${elioTbVerb(r).map(m=>`<mergeCell ref="${elioSpalte(m[1])}${m[0]+1}:${elioSpalte(m[3])}${m[2]+1}"/>`).join("")}</mergeCells>`:""}</worksheet>`;
    const blatt=x(elioTbBl(r).name)||"Tabelle1";
    const D=[["[Content_Types].xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
      ["_rels/.rels",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${blatt}" sheetId="1" r:id="rId1"/></sheets><calcPr fullCalcOnLoad="1"/></workbook>`],
      ["xl/_rels/workbook.xml.rels",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`],
      ["xl/worksheets/sheet1.xml",sheet]];
    elioDownload(elioZip(D),elioDateiname(r.titel)+".xlsx"); }
  /* Tabelle → Diagrammdaten (offenes Blatt): erste Spalte = Beschriftungen, erste Zeile = Reihennamen, nur Spalten mit Zahlen, Summenzeilen raus */
  function elioTbDiagrammDaten(r){ const Z=elioTbZ(r), H=elioTbRechner(r), bi=elioTbAi(r); if(Z.length<2) return null; const W=(i,c)=>((Z[i]||[])[c]==null||(Z[i]||[])[c]==="")?"":H.wert(bi,i,c);
    const C=Z.reduce((m,z)=>Math.max(m,z.length),0), reihen=[], I=Z.slice(1).map((_,i)=>i+1).filter(i=>!/^\s*(summe|gesamt|total|mittelwert|durchschnitt)\b/i.test(String((Z[i]||[])[0]||"")));
    for(let c=1;c<C;c++){ const w=I.map(i=>W(i,c)); if(w.some(v=>typeof v==="number")) reihen.push({name:elioTbAnzeige(W(0,c))||elioSpalte(c),werte:w.map(v=>typeof v==="number"?v:0)}); }
    return reihen.length?{beschriftungen:I.map(i=>elioTbAnzeige(W(i,0))),reihen}:null; }
  function elioTbZuDaten(r){ if(!elioTbDiagrammDaten(r)){ if(typeof toast==="function") toast("Erst eine Spalte mit Bezeichnungen und eine mit Zahlen eintragen"); return; }
    elioAusNeu("daten","Diagramm: "+r.titel,{stand:"",karten:[{id:"k1",art:"diagramm",titel:r.titel,typ:"balken",tabelle:r.id,breit:true}]}); }
  /* angehängte CSV- oder Excel-Datei → neue Tabelle; Excel mit allen Blättern, Formeln und Formatierung */
  function elioDateiZuTabelle(d){ const ext=(String(d.name).split(".").pop()||"").toLowerCase(), titel=String(d.name).replace(/\.[^.]+$/,"");
    if(d.text!=null&&(ext==="csv"||ext==="tsv"||ext==="txt")){ elioAusNeu("tabelle",titel,{blaetter:[{name:elioTbName({blaetter:[]},titel),zeilen:elioTbCsvZeilen(d.text,ext)}]}); return; }
    if(d.b64&&(ext==="xlsx"||ext==="xlsm")){ if(typeof toast==="function") toast("Excel-Datei wird geöffnet …");
      elioB64Blob(d.b64,d.media||"application/octet-stream").arrayBuffer().then(a=>elioTbAusXlsx(new Uint8Array(a),titel)).then(M=>{ if(!M) throw 0; elioAusNeu("tabelle",titel,M); })
      .catch(()=>{ if(typeof toast==="function") toast("Tabelle konnte nicht gelesen werden"); }); } }
  /* ---- Anmeldung im Baukasten ---- */
  const ELIO_SWF=["#1B1B1F","#5F6368","#B4232F","#E5484D","#EA580C","#CA8A04","#15A34A","#0891B2","#2563EB","#7C3AED","#DB2777"],
    ELIO_SWB=["#FDE2E1","#FFEDD5","#FEF3C7","#DCFCE7","#CCFBF1","#DBEAFE","#EDE9FE","#FCE7F3","#F1F3F5","#E3E5EA","#FFE58A"];
  /* Zielmodus „Elio fragen“: Klick auf eine Zelle – liegt sie in der Markierung, gilt der ganze Bereich */
  function elioTbZiel(r,t){ const td=t.closest&&t.closest("#elio-tbw td[data-r]"); if(!td) return null; const x=elioAusGet(r.id)||r, R=+td.dataset.r, C=+td.dataset.c, b=elioTbBereich(x);
    const B=R>=b.r0&&R<=b.r1&&C>=b.c0&&C<=b.c1&&(b.r1>b.r0||b.c1>b.c0)?b:{r0:R,c0:C,r1:R+(td.rowSpan||1)-1,c1:C+(td.colSpan||1)-1}, ref=elioTbRef(B.r0,B.c0,B.r1,B.c1), v=(td.innerText||"").trim();
    const el=B===b?{getBoundingClientRect:()=>{ const w=document.getElementById("elio-tbw"), a=w.querySelector(`td[data-r="${B.r0}"][data-c="${B.c0}"]`), e=w.querySelector(`td[data-r="${B.r1}"][data-c="${B.c1}"]`)||td; if(!a) return td.getBoundingClientRect(); const p=a.getBoundingClientRect(), q=e.getBoundingClientRect(); return {left:p.left,top:p.top,right:q.right,bottom:q.bottom}; }}:td;
    return {el,label:B===b?`Bereich ${ref}`:`Zelle ${ref}${v?` · ${v.length>50?v.slice(0,50)+" …":v}`:" (leer)"}`,senden:q=>elioTbFragen(x,q,B)}; }
  elioModul({ art:"tabelle", reihe:20, ausgabe:true, name:"Tabelle", mehrzahl:"Tabellen", farbe:"#15A34A",
    ziel:elioTbZiel,
    glyph:"M7.25 2.38L15.25 2.41L16.62 3.04L16.88 3.25L17.67 4.50L17.74 15.25L17.61 15.62L16.98 16.62L16.75 16.88L15.50 17.52L4.75 17.59L3.38 16.96L3.12 16.75L2.33 15.50L2.26 4.75L2.39 4.38L3.02 3.38L3.25 3.12L4.50 2.48L7.12 2.38ZM4.62 4.12L4.37 4.25L4.23 4.38L4.10 4.62L4.03 5.62L3.91 6.25L3.95 6.50L4.02 6.62L4.25 6.83L4.62 6.95L6.25 6.87L6.62 6.72L6.80 6.50L6.85 6.12L6.80 5.38L6.84 4.75L6.79 4.50L6.60 4.25L6.37 4.12L4.88 4.07L4.75 4.09ZM9.12 4.12L8.75 4.29L8.57 4.50L8.50 4.88L8.57 5.50L8.50 6.27L8.57 6.50L8.75 6.69L9.25 6.88L15.38 6.95L15.75 6.83L16.00 6.59L16.08 6.38L15.90 4.62L15.75 4.35L15.50 4.17L9.38 4.06L9.25 4.09ZM4.50 8.61L4.25 8.76L4.08 9.00L3.92 9.88L4.00 10.76L4.16 11.12L4.38 11.33L4.62 11.42L6.25 11.40L6.50 11.32L6.62 11.23L6.78 11.00L6.94 10.12L6.86 9.25L6.71 8.88L6.50 8.68L6.25 8.60L4.62 8.58ZM9.38 8.62L9.00 8.75L8.83 8.88L8.67 9.12L8.54 10.12L8.62 10.76L8.75 11.03L8.88 11.17L9.12 11.31L15.25 11.44L15.62 11.33L15.91 11.00L16.08 10.12L16.00 9.25L15.84 8.88L15.62 8.67L15.38 8.57L9.50 8.61ZM4.38 13.11L4.12 13.25L3.95 13.50L3.91 13.75L4.06 14.75L4.07 15.25L4.14 15.50L4.25 15.65L4.50 15.83L6.12 15.96L6.54 15.88L6.75 15.73L6.91 15.50L6.96 15.12L6.92 14.38L6.96 13.75L6.84 13.38L6.62 13.19L6.25 13.09L4.62 13.05L4.50 13.07ZM9.25 13.12L8.85 13.25L8.57 13.50L8.50 13.75L8.57 14.62L8.50 15.25L8.57 15.50L8.88 15.78L9.50 15.95L15.12 15.93L15.50 15.83L15.77 15.63L15.90 15.38L15.97 14.38L16.09 13.75L16.05 13.50L15.98 13.38L15.75 13.17L15.38 13.05L9.38 13.10Z",
    slash:[{reihe:20,eintrag:()=>["tabelle","Tabelle","Neue Tabelle mit Formeln, als CSV oder Excel herunterladbar",()=>elioKachel(elioArtNeu("tabelle")[1],fi(elioArtNeu("tabelle")[2])),{elio:"ausneu",art:"tabelle"},"excel liste"]},{reihe:50,eintrag:()=>["pdf","PDF in Tabelle","PDF anhängen – Elio macht daraus eine Excel-Tabelle und zeigt sie rechts im Seitenbereich",()=>elioKachel(elioArtNeu("tabelle")[1],fi(elioArtNeu("tabelle")[2])),{elio:"datei",text:"Mach aus der PDF eine Excel-Tabelle"},"excel umwandeln konvertieren tabelle"]}],
    leer:()=>({blaetter:[{name:"Tabelle1",zeilen:[]}]}),
    html:elioTbHTML, nach:elioTbNach,
    menues:{
      tbal:()=>elioMenuPunkt("al","left","Linksbündig",'<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>')+elioMenuPunkt("al","center","Zentriert",'<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>')+elioMenuPunkt("al","right","Rechtsbündig",'<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>'),
      tbfg:()=>`<div class="elio-mkopf">Textfarbe</div>`+elioFarbwahl("fg",ELIO_SWF,"Automatisch"),
      tbbg:()=>`<div class="elio-mkopf">Füllfarbe</div>`+elioFarbwahl("bg",ELIO_SWB,"Keine Füllung"),
      tbn:()=>{ const x=elioAusGet(ELIO._ausAkt), b=x&&elioTbBereich(x), dd=x&&elioTbDdAn(x,b.r0,b.c0);
        return `<div class="elio-mkopf">Zelltyp</div><button class="elio-mi" data-p="dd" data-v="${dd?"weg":"an"}">${sv('<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M14 11l2 2 2-2"/>')}<span>${dd?"Drop-down entfernen":"Drop-down"}</span></button><div class="elio-mtr"></div><div class="elio-mkopf">Zahlenformat</div>`+[["","Automatisch","1234,5"],["@","Nur Text","1234,5"],["#,##0","Zahl ohne Komma","1.235"],["#,##0.00","Zahl","1.234,50"],['#,##0.00 "€"',"Euro","1.234,50 €"],
          ["0%","Prozent","12%"],["0.00%","Prozent mit Komma","12,34%"],["dd.mm.yyyy","Datum","11.12.2026"],["hh:mm","Uhrzeit","14:30"],["dd.mm.yyyy hh:mm","Datum und Uhrzeit","11.12.2026 14:30"]]
          .map(([v,t,b])=>`<button class="elio-mi" data-p="n" data-v="${esc0(v)}"><span>${t}</span><small>${b}</small></button>`).join(""); },
      tbstat:()=>{ const x=elioAusGet(ELIO._ausAkt), W=x&&elioTbStatWerte(x); if(!W) return ""; const a=localStorage.getItem("elio_tb_stat")||"summe";
        return ELIO_TB_ST.map(([k,t])=>`<button class="elio-mi${k===a?" akt":""}" data-p="stat" data-v="${k}"${W[k]==null?" disabled":""}><span>${t}</span><small>${k==="anzahl"?W.anzahl:elioTbStZahl(W[k])}</small></button>`).join(""); },
      /* Blatt-Reiter: +, Liste aller Blätter, Menü des offenen Blatts (wie Claude: Umbenennen, Duplizieren, Ausblenden, Löschen) */
      tbplus:()=>elioMenuPunkt("blatt","neu","Leeres Tabellenblatt",'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 4v16"/>')+elioMenuPunkt("blatt","import","Excel- oder CSV-Datei als Blatt",'<path d="M12 15V4"/><path d="M7 9l5-5 5 5"/><path d="M5 20h14"/>'),
      tbliste:()=>{ const x=elioAusGet(ELIO._ausAkt); if(!x) return ""; const I=elioTbMappe(x), a=elioTbAi(x);
        return `<div class="elio-mkopf">Tabellenblätter</div>`+I.blaetter.map((b,i)=>`<button class="elio-mi${i===a?" akt":""}" data-p="blatt" data-v="geh:${i}"><span>${esc0(b.name)}</span>${b.aus?"<small>ausgeblendet</small>":""}</button>`).join(""); },
      tbblatt:()=>{ const x=elioAusGet(ELIO._ausAkt); if(!x) return ""; const I=elioTbMappe(x), a=elioTbAi(x), n=I.blaetter.length, sicht=I.blaetter.filter(b=>!b.aus).length;
        return elioMenuPunkt("blatt","umb","Tabellenblatt umbenennen",I_STIFT)+elioMenuPunkt("blatt","dup","Tabellenblatt duplizieren",'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>')+
          `<button class="elio-mi" data-p="blatt" data-v="links"${a>0?"":" disabled"}>${sv('<path d="M15 6l-6 6 6 6"/>')}<span>Nach links</span></button><button class="elio-mi" data-p="blatt" data-v="rechts"${a<n-1?"":" disabled"}>${sv('<path d="M9 6l6 6-6 6"/>')}<span>Nach rechts</span></button><div class="elio-mtr"></div>`+
          `<button class="elio-mi" data-p="blatt" data-v="aus"${sicht>1?"":" disabled"}>${sv('<path d="M3 3l18 18"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-2.6 3.2M6.6 6.6C4.3 8.1 3 12 3 12s4 6 9 6a9 9 0 0 0 4.4-1.1"/>')}<span>Tabellenblatt ausblenden</span></button><div class="elio-mtr"></div>`+
          `<button class="elio-mi rot" data-tbweg="1"${n>1?"":" disabled"}>${TRASH}<span>Tabellenblatt löschen</span></button>`; } },
    /* am PC: gemeinsamer Farbwähler wie bei Claude statt der Farbreihe (src/farbwahl.js) */
    farben:{ tbfg:x=>({p:"fg",wert:elioTbFmtAkt(x).fg||"",leer:"Automatisch"}), tbbg:x=>({p:"bg",wert:elioTbFmtAkt(x).bg||"",leer:"Keine Füllung"}) },
    befehl:(r,p,v)=>{ if(p==="blatt"){ elioTbBlatt(r,v); return; }
      if(p==="fxhilfe"){ elioFxHilfe(r); return; } if(p==="fxfn"){ elioFxNimm(r,v); return; } if(p==="fxerkl"){ elioFxErklaeren(r); return; }
      if(p==="stat"){ try{ localStorage.setItem("elio_tb_stat",v); }catch(_){} elioTbStatus(r); return; }
      if(p==="ddneu"){ elioTbDdBefehl(r,p,v); return; }
      if(p==="dd"||p==="ddwahl"||p==="ddentf"||p==="ddfarbe") elioTbDdBefehl(r,p,v==="an"?"":v); else if(p==="kx") elioTbKx(r,v); else if(p==="b"||p==="i"||p==="u"||p==="s") elioTbFormat(r,p); else if(p==="al"||p==="fg"||p==="bg"||p==="n") elioTbFormat(r,p,v); else if(p==="verb") elioTbVerbinden(r); else if(p==="diag") elioTbZuDaten(r);
      const w=document.getElementById("elio-tbw"); if(w&&ELIO._ausAkt===r.id) w.focus({preventScroll:true}); },
    aktionen:{ tbcsv:elioTbCsv, tbxlsx:elioTbBericht },
    /* angehängte CSV- und Excel-Dateien: Knopf „Bearbeiten“ macht daraus eine Tabelle */
    datei:{ titel:"Als bearbeitbare Tabelle öffnen", ic:I_TAB, text:"Bearbeiten",
      kann:d=>{ const x=(String(d.name).split(".").pop()||"").toLowerCase(); return (d.text!=null&&/^(csv|tsv)$/.test(x))||(d.b64&&/^xls[xm]$/.test(x)); },
      oeffnen:elioDateiZuTabelle },
    elio:{ wofuer:"tabelle (Materialliste, Messwerte, Stromkreisliste, Berechnung mit Formeln)", liste:"Tabellen",
      felder:{ zeilen:{type:"array",items:{type:"array",items:{type:"string"}},description:"nur tabelle: alle Zeilen eines Blatts, erste Zeile = Spaltenköpfe. Zahlen mit Komma (0,82). Formeln wie in Excel, deutsche Funktionsnamen mit ; als Trenner – es gibt fast alle Excel-Funktionen, z. B. =SUMME(C2:C9), =B2*C2, =WENN(D2<=0,4;\"i.O.\";\"zu hoch\"), =SVERWEIS(A2;Preise!A:B;2;FALSCH), =XVERWEIS(…), =SUMMEWENN(…), =ZÄHLENWENN(…), =WENNFEHLER(…), =RUNDEN(…;2), =HEUTE(). Bezug auf ein anderes Blatt: Blattname!A1"},
        blaetter:{type:"array",description:"nur tabelle: Mappe mit mehreren Blättern wie in Excel – statt zeilen. Jedes Blatt {name, zeilen}",items:{type:"object",properties:{name:{type:"string"},zeilen:{type:"array",items:{type:"array",items:{type:"string"}}}},required:["name","zeilen"]}},
        dropdowns:{type:"array",description:"nur tabelle: Drop-down-Listen wie in Excel (Datenüberprüfung), z. B. {bereich:\"E2:E30\",werte:[\"Offen\",\"Geprüft\",\"Mangel\"]}; blatt optional; leere werte entfernen das Drop-down; farben optional je Option als Hex, z. B. {\"Mangel\":\"#DC2626\"} (sonst automatisch)",items:{type:"object",properties:{bereich:{type:"string"},werte:{type:"array",items:{type:"string"}},farben:{type:"object",additionalProperties:{type:"string"}},blatt:{type:"string"}},required:["bereich","werte"]}},
        blatt:{type:"string",description:"nur tabelle beim Ändern: Name des Blatts, für das zeilen oder zeilen_anhaengen gelten (fehlt = das offene Blatt; neuer Name = neues Blatt)"} },
      felderAendern:{ zeilen_anhaengen:{type:"array",items:{type:"array",items:{type:"string"}},description:"nur tabelle: diese Zeilen hinten anhängen (ohne Spaltenköpfe) – für große Tabellen aus PDFs in Teilen"},
        zellen:{type:"array",description:"nur tabelle: Teiländerung – einzelne Zellen setzen, z. B. {zelle:\"C4\",wert:\"12,5\"}, eine Formel {zelle:\"D10\",wert:\"=SUMME(D2:D9)\"} oder in einem anderen Blatt {zelle:\"Preise!B3\",wert:\"4,20\"}; leerer wert leert die Zelle. Alles andere bleibt, wie es ist.",items:{type:"object",properties:{zelle:{type:"string"},wert:{type:"string"}},required:["zelle","wert"]}} },
      teil:"Tabelle mit zellen (einzelne Zellen, auch Blatt!B3), dropdowns oder zeilen_anhaengen (mit blatt)",
      /* ganze Tabelle neu: Formatierung, verbundene Zellen und Spaltenbreiten des Mitarbeiters bleiben stehen */
      aus:(inp,alt)=>{ const N=Z=>(Array.isArray(Z)?Z:[]).slice(0,5000).map(z=>(Array.isArray(z)?z:[z]).map(c=>String(c==null?"":c)));
        const x={id:"",inhalt:alt?JSON.parse(JSON.stringify(alt)):{blaetter:[]}}, I=elioTbMappe(x);
        if(Array.isArray(inp.blaetter)&&inp.blaetter.length){ const A=I.blaetter; I.blaetter=[]; inp.blaetter.slice(0,30).forEach(b=>{ const n=elioTbName(I,b&&b.name), v=A.find(q=>q.name===n);
            I.blaetter.push({...(v||{}),name:n,zeilen:N(b&&b.zeilen)}); }); return I; }
        if(!alt) I.blaetter=[{name:elioTbName({blaetter:[]},inp.blatt||"Tabelle1"),zeilen:[]}];
        let b=inp.blatt?I.blaetter.find(q=>q.name.toLowerCase()===String(inp.blatt).toLowerCase()):(alt?I.blaetter[(()=>{ const o=elioAusGet(ELIO._ausAkt); return o&&JSON.stringify(o.inhalt)===JSON.stringify(alt)?elioTbAi(o):0; })()]:I.blaetter[0]);
        if(!b){ b={name:elioTbName(I,inp.blatt),zeilen:[]}; I.blaetter.push(b); } b.zeilen=N(inp.zeilen);
        if(Array.isArray(inp.dropdowns)) inp.dropdowns.forEach(d=>{ const z=d&&d.blatt?I.blaetter.find(q=>q.name.toLowerCase()===String(d.blatt).toLowerCase()):b; if(z) elioTbDdSetzen(z,d); }); return I; },
      hat:inp=>Array.isArray(inp.zeilen)||Array.isArray(inp.blaetter),
      nachtrag:(x,inp)=>{ const I=elioTbMappe(x), offen=I.blaetter[elioTbAi(x)];
        const blatt=n=>!n?offen:I.blaetter.find(q=>q.name.toLowerCase()===String(n).replace(/^'|'$/g,"").replace(/''/g,"'").toLowerCase());
        const fehlt=n=>({fehler:`Blatt „${n}“ gibt es nicht. Blätter: ${I.blaetter.map(b=>b.name).join(", ")}. Neues Blatt: zeilen mit blatt`});
        if(Array.isArray(inp.zellen)) for(const z of inp.zellen){ const m=/^\s*(?:('(?:[^']|'')+'|[^!]+)!)?\$?([A-Z]{1,3})\$?(\d{1,5})\s*$/i.exec(String(z&&z.zelle||"")); if(!m) return {fehler:"zellen: „"+(z&&z.zelle)+"“ ist keine Zelle wie B3 oder Blatt!B3"};
          const b=blatt(m[1]); if(!b) return fehlt(m[1]); elioTbSetzen(x,+m[3]-1,elioSpalteNr(m[2].toUpperCase()),String(z.wert==null?"":z.wert),b); }
        if(Array.isArray(inp.dropdowns)) for(const d of inp.dropdowns){ const b=blatt(d&&d.blatt); if(!b) return fehlt(d.blatt);
          if(!elioTbDdSetzen(b,d||{})) return {fehler:"dropdowns: „"+(d&&d.bereich)+"“ ist kein Bereich wie E2:E30"}; }
        if(Array.isArray(inp.zeilen_anhaengen)){ const b=blatt(inp.blatt); if(!b) return fehlt(inp.blatt);
          b.zeilen=[...(b.zeilen||[]),...inp.zeilen_anhaengen.map(z=>(Array.isArray(z)?z:[z]).map(c=>String(c==null?"":c)))].slice(0,5000); } },
      /* was Elio von der Tabelle sieht: alle Blätter mit Eingaben (Formeln als Formel) */
      kurz:x=>{ const I=elioTbMappe(x), a=elioTbAi(x), viele=I.blaetter.length>1;
        return I.blaetter.map((b,i)=>(viele?`Blatt „${b.name}“${i===a?" (offen)":""}${b.aus?" (ausgeblendet)":""}:\n`:"")+(b.zeilen||[]).slice(0,120).map((z,r)=>`${r+1}: `+z.map((c,k)=>c===""?"":`${elioSpalte(k)}=${c}`).filter(Boolean).join(" | ")).join("\n")
          +((b.dd||[]).length?"\nDrop-downs: "+b.dd.map(d=>`${d.bereich} = ${d.werte?d.werte.join(" | "):"Liste aus "+d.quelle}`).join("; "):"")).join("\n\n").slice(0,16000); } } });
