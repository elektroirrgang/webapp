  /* Elio-Modul Tabelle – Excel-artig mit Formeln (deutsch/englisch), Formatierung, xlsx-Import/-Export, PDF→Tabelle. Teile: elioTbHTML, elioTbNach, elioTbWerte (Formeln), elioTbFormat, elioDateiZuTabelle.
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
  function elioTbGroesse(Z){ const R=Z.length, C=Z.reduce((m,z)=>Math.max(m,(z||[]).length),0); return {R:Math.max(R+6,30),C:Math.max(C+2,8)}; }
  /* Markierung: Anker (tbSel) bis Ende (tbEnd); verbundene Zellen (inhalt.verb = [[r0,c0,r1,c1]]) ziehen die Markierung auf */
  const elioTbVerb=x=>(x&&x.inhalt&&x.inhalt.verb)||[];
  const elioTbVerbAn=(x,r,c)=>elioTbVerb(x).find(m=>r>=m[0]&&r<=m[2]&&c>=m[1]&&c<=m[3]);
  function elioTbBereich(x){ const A=ELIO.tbSel||{r:0,c:0}, E=ELIO.tbEnd||A; let b={r0:Math.min(A.r,E.r),c0:Math.min(A.c,E.c),r1:Math.max(A.r,E.r),c1:Math.max(A.c,E.c)}, w=true;
    while(w){ w=false; for(const m of elioTbVerb(x)){ if(m[0]<=b.r1&&m[2]>=b.r0&&m[1]<=b.c1&&m[3]>=b.c0){ const n={r0:Math.min(b.r0,m[0]),c0:Math.min(b.c0,m[1]),r1:Math.max(b.r1,m[2]),c1:Math.max(b.c1,m[3])};
      if(n.r0!==b.r0||n.c0!==b.c0||n.r1!==b.r1||n.c1!==b.c1){ b=n; w=true; } } } } return b; }
  function elioTbText(v,f){ if(typeof v==="number"&&isFinite(v)&&f&&f.n){ if(f.n==="2") return v.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2});
      if(f.n==="eur") return v.toLocaleString("de-DE",{style:"currency",currency:"EUR"}); if(f.n==="pct") return (v*100).toLocaleString("de-DE",{maximumFractionDigits:2})+" %"; } return elioTbAnzeige(v); }
  function elioTbHTML(r){ return elioAusKopf(r,elioAKn("tbcsv","Als CSV herunterladen",I_DL,"CSV")+elioAKn("tbxlsx","Als Excel-Datei herunterladen",I_DL,"Excel"))+
      `<div class="elio-tbf"><span class="elio-tbref" id="elio-tbref">A1</span><span class="elio-tbfx">fx</span><input id="elio-tbfx" spellcheck="false" autocomplete="off" placeholder="Wert eingeben, = für eine Formel"></div>
      <div class="elio-tbw" id="elio-tbw" tabindex="0"></div>`+
      elioPille(elioPk("b","","","Fett (Strg+B)","<b>F</b>")+elioPk("i","","","Kursiv (Strg+I)","<i>K</i>")+elioPk("u","","","Unterstrichen (Strg+U)","<u>U</u>")+elioPm("tbal",I_AL,"Ausrichtung")+ELIO_PTR+
        elioPm("tbfg",I_TF,"Textfarbe")+elioPm("tbbg",I_FILL,"Füllfarbe")+ELIO_PTR+elioPk("verb","",I_VERB,"Zellen verbinden / trennen")+elioPk("diag","",I_DIAG,"Diagramm aus der Tabelle")+ELIO_PTR+elioPm("tbn","","Zahlenformat","123")); }
  function elioTbZeichnen(r){ const w=document.getElementById("elio-tbw"); if(!w) return; const Z=(r.inhalt&&r.inhalt.zeilen)||[], {R,C}=elioTbGroesse(Z), W=elioTbWerte(Z);
    const B=(r.inhalt&&r.inhalt.breiten)||{}, F=(r.inhalt&&r.inhalt.fmt)||{}, deckt=new Set(), start={};
    elioTbVerb(r).forEach(m=>{ start[m[0]+":"+m[1]]=m; for(let i=m[0];i<=m[2];i++) for(let c=m[1];c<=m[3];c++) if(i!==m[0]||c!==m[1]) deckt.add(i+":"+c); });
    let h=`<table class="elio-tb"><colgroup><col class="elio-tbnr">${Array.from({length:C},(_,c)=>`<col style="width:${B[c]||110}px">`).join("")}</colgroup><thead><tr><th class="elio-tbecke"></th>${Array.from({length:C},(_,c)=>`<th data-tc="${c}">${elioSpalte(c)}</th>`).join("")}</tr></thead><tbody>`;
    for(let i=0;i<R;i++){ h+=`<tr><th data-tr="${i}">${i+1}</th>`; for(let c=0;c<C;c++){ const k=i+":"+c; if(deckt.has(k)) continue; const m=start[k], f=F[k]||{};
        const raw=(Z[i]||[])[c], v=raw==null||raw===""?"":W.wert(i,c), txt=elioTbText(v,f);
        const num=typeof v==="number", fehler=typeof v==="string"&&/^#[A-Z/0!?]+!?$/.test(v)&&String(raw).trim()[0]==="=";
        const st=(f.b?"font-weight:700;":"")+(f.i?"font-style:italic;":"")+(f.u?"text-decoration:underline;":"")+(f.al?`text-align:${f.al};`:"")+(f.fg?`color:${f.fg};`:"")+(f.bg?`background:${f.bg};`:"");
        h+=`<td data-r="${i}" data-c="${c}"${m?` rowspan="${m[2]-m[0]+1}" colspan="${m[3]-m[1]+1}"`:""} class="${num?"z":""}${fehler?" f":""}${m?" vb":""}"${st?` style="${st}"`:""}>${esc0(txt)}</td>`; } h+="</tr>"; }
    w.innerHTML=h+"</tbody></table>"; elioTbMarke(r); }
  function elioTbMarke(r){ const w=document.getElementById("elio-tbw"); if(!w) return; const A=ELIO.tbSel||{r:0,c:0}, b=elioTbBereich(r);
    w.querySelectorAll(".sel,.inr,.akt").forEach(x=>x.classList.remove("sel","inr","akt"));
    const viele=b.r0!==b.r1||b.c0!==b.c1, m=elioTbVerbAn(r,A.r,A.c), einzel=m&&m[0]===b.r0&&m[1]===b.c0&&m[2]===b.r1&&m[3]===b.c1;
    if(viele&&!einzel) w.querySelectorAll("td[data-r]").forEach(td=>{ const i=+td.dataset.r, c=+td.dataset.c; if(i>=b.r0&&i<=b.r1&&c>=b.c0&&c<=b.c1) td.classList.add("inr"); });
    const td=w.querySelector(`td[data-r="${m?m[0]:A.r}"][data-c="${m?m[1]:A.c}"]`); if(td) td.classList.add("sel");
    w.querySelectorAll("thead th[data-tc]").forEach(th=>{ const c=+th.dataset.tc; if(c>=b.c0&&c<=b.c1) th.classList.add("akt"); });
    w.querySelectorAll("tbody th[data-tr]").forEach(th=>{ const i=+th.dataset.tr; if(i>=b.r0&&i<=b.r1) th.classList.add("akt"); });
    elioTbFx(r); }
  function elioTbFx(r){ const S=ELIO.tbSel||{r:0,c:0}, Z=(r.inhalt&&r.inhalt.zeilen)||[], b=elioTbBereich(r); const ref=document.getElementById("elio-tbref"), fx=document.getElementById("elio-tbfx");
    if(ref) ref.textContent=elioSpalte(b.c0)+(b.r0+1)+(b.r0!==b.r1||b.c0!==b.c1?":"+elioSpalte(b.c1)+(b.r1+1):""); if(fx&&document.activeElement!==fx) fx.value=(Z[S.r]||[])[S.c]||""; }
  function elioTbSetzen(r,row,col,val){ const Z=r.inhalt.zeilen=r.inhalt.zeilen||[]; while(Z.length<=row) Z.push([]); const z=Z[row]; while(z.length<=col) z.push(""); z[col]=val;
    while(Z.length&&!(Z[Z.length-1]||[]).some(x=>x!=="")) Z.pop(); Z.forEach(z=>{ while(z.length&&z[z.length-1]==="") z.pop(); }); }
  function elioTbSel(r,row,col,erw){ const Z=(r.inhalt&&r.inhalt.zeilen)||[], {R,C}=elioTbGroesse(Z), p={r:Math.max(0,Math.min(R-1,row)),c:Math.max(0,Math.min(C-1,col))};
    if(erw) ELIO.tbEnd=p; else { const m=elioTbVerbAn(r,p.r,p.c); ELIO.tbSel=m?{r:m[0],c:m[1]}:p; ELIO.tbEnd=m?{r:m[2],c:m[3]}:p; }
    elioTbMarke(r); const w=document.getElementById("elio-tbw"), q=erw?ELIO.tbEnd:ELIO.tbSel; const td=w&&w.querySelector(`td[data-r="${q.r}"][data-c="${q.c}"]`); if(td) td.scrollIntoView({block:"nearest",inline:"nearest"}); }
  function elioTbEdit(r,start){ const S=ELIO.tbSel||{r:0,c:0}, w=document.getElementById("elio-tbw"); const td=w&&w.querySelector(`td[data-r="${S.r}"][data-c="${S.c}"]`); if(!td) return;
    const raw=((r.inhalt.zeilen||[])[S.r]||[])[S.c]||""; const inp=document.createElement("input"); inp.className="elio-tbin"; inp.value=start!=null?start:raw; inp.spellcheck=false;
    td.textContent=""; td.appendChild(inp); inp.focus(); const n=inp.value.length; inp.setSelectionRange(n,n); let fertig=false;
    const ende=(ok,dr,dc)=>{ if(fertig) return; fertig=true; if(ok){ const x=elioAusGet(r.id); elioTbSetzen(x,S.r,S.c,inp.value); elioAusSpeichern(x); r=x; }
      const m=elioTbVerbAn(r,S.r,S.c); elioTbZeichnen(r); if(dr!=null) elioTbSel(r,dr>0&&m?m[2]+1:S.r+dr,dc>0&&m?m[3]+1:S.c+dc); const ww=document.getElementById("elio-tbw"); if(ww) ww.focus({preventScroll:true}); };
    inp.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); ende(true,e.shiftKey?-1:1,0); } else if(e.key==="Tab"){ e.preventDefault(); ende(true,0,e.shiftKey?-1:1); }
      else if(e.key==="Escape"){ e.preventDefault(); ende(false); } else if((e.key==="ArrowUp"||e.key==="ArrowDown")&&start!=null){ e.preventDefault(); ende(true,e.key==="ArrowUp"?-1:1,0); } e.stopPropagation(); });
    inp.addEventListener("blur",()=>ende(true)); }
  /* Format auf die Markierung: fett/kursiv/unterstrichen umschalten, Ausrichtung, Farben, Zahlenformat */
  function elioTbFormat(x,k,v){ const b=elioTbBereich(x), F=x.inhalt.fmt=x.inhalt.fmt||{}, Z=[];
    for(let r=b.r0;r<=b.r1;r++) for(let c=b.c0;c<=b.c1;c++) Z.push(r+":"+c);
    const an=(k==="b"||k==="i"||k==="u")?!Z.every(q=>F[q]&&F[q][k]):null;
    Z.forEach(q=>{ const f=Object.assign({},F[q]); if(an!=null) f[k]=an?1:0; else f[k]=v; Object.keys(f).forEach(z=>{ if(!f[z]) delete f[z]; }); if(Object.keys(f).length) F[q]=f; else delete F[q]; });
    elioAusSpeichern(x); elioTbZeichnen(x); }
  function elioTbVerbinden(x){ const b=elioTbBereich(x), V=elioTbVerb(x), i=V.findIndex(m=>m[0]===b.r0&&m[1]===b.c0&&m[2]===b.r1&&m[3]===b.c1);
    if(i>=0) V.splice(i,1);
    else { if(b.r0===b.r1&&b.c0===b.c1){ if(typeof toast==="function") toast("Erst mehrere Zellen markieren – ziehen oder Umschalt+Klick"); return; }
      x.inhalt.verb=V.filter(m=>!(m[0]<=b.r1&&m[2]>=b.r0&&m[1]<=b.c1&&m[3]>=b.c0)); x.inhalt.verb.push([b.r0,b.c0,b.r1,b.c1]);
      for(let r=b.r0;r<=b.r1;r++) for(let c=b.c0;c<=b.c1;c++) if((r!==b.r0||c!==b.c0)&&((x.inhalt.zeilen||[])[r]||[])[c]) elioTbSetzen(x,r,c,""); }
    ELIO.tbSel={r:b.r0,c:b.c0}; ELIO.tbEnd={r:b.r1,c:b.c1}; elioAusSpeichern(x); elioTbZeichnen(x); }
  function elioTbNach(r){ if(ELIO._tbFuer!==r.id){ ELIO.tbSel={r:0,c:0}; ELIO.tbEnd={r:0,c:0}; } ELIO._tbFuer=r.id; elioTbZeichnen(r);
    const w=document.getElementById("elio-tbw"), fx=document.getElementById("elio-tbfx"); if(!w) return; const akt=()=>elioAusGet(r.id)||r;
    const zelle=e=>{ const td=e.target.closest&&e.target.closest("td[data-r]"); return td?{r:+td.dataset.r,c:+td.dataset.c}:null; };
    w.addEventListener("mousedown",e=>{ if(e.target.closest(".elio-tbin")) return; const z=zelle(e); if(!z) return; e.preventDefault(); w.focus({preventScroll:true});
      elioTbSel(akt(),z.r,z.c,e.shiftKey); ELIO._tbZieh=true; });
    w.addEventListener("mousemove",e=>{ if(!ELIO._tbZieh||!(e.buttons&1)) return; const z=zelle(e); if(!z) return; const E=ELIO.tbEnd||{}; if(E.r===z.r&&E.c===z.c) return; ELIO.tbEnd=z; elioTbMarke(akt()); });
    if(!ELIO._tbUp){ ELIO._tbUp=1; document.addEventListener("mouseup",()=>{ ELIO._tbZieh=false; }); }
    w.addEventListener("dblclick",e=>{ if(zelle(e)) elioTbEdit(akt()); });
    w.addEventListener("keydown",e=>{ if(e.target!==w) return; const x=akt(), S=ELIO.tbSel, E=ELIO.tbEnd||S, m=elioTbVerbAn(x,S.r,S.c), k=e.key.toLowerCase();
      const mv={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
      if(mv){ e.preventDefault(); if(e.shiftKey) elioTbSel(x,E.r+mv[0],E.c+mv[1],true); else elioTbSel(x,mv[0]>0&&m?m[2]+1:S.r+mv[0],mv[1]>0&&m?m[3]+1:S.c+mv[1]); return; }
      if(e.key==="Tab"){ e.preventDefault(); elioTbSel(x,S.r,e.shiftKey?S.c-1:(m?m[3]+1:S.c+1)); return; }
      if(e.key==="Enter"||e.key==="F2"){ e.preventDefault(); elioTbEdit(x); return; }
      if(e.key==="Delete"||e.key==="Backspace"){ e.preventDefault(); const b=elioTbBereich(x); for(let i=b.r0;i<=b.r1;i++) for(let c=b.c0;c<=b.c1;c++) elioTbSetzen(x,i,c,""); elioAusSpeichern(x); elioTbZeichnen(x); return; }
      if((e.ctrlKey||e.metaKey)&&(k==="b"||k==="i"||k==="u")){ e.preventDefault(); elioTbFormat(x,k); return; }
      if((e.ctrlKey||e.metaKey)&&k==="a"){ e.preventDefault(); const Z=x.inhalt.zeilen||[]; ELIO.tbSel={r:0,c:0}; ELIO.tbEnd={r:Math.max(0,Z.length-1),c:Math.max(0,Z.reduce((q,z)=>Math.max(q,z.length),1)-1)}; elioTbMarke(x); return; }
      if((e.ctrlKey||e.metaKey)&&k==="c"){ const b=elioTbBereich(x), Z=x.inhalt.zeilen||[], W=elioTbWerte(Z), t=[];
        for(let i=b.r0;i<=b.r1;i++){ const z=[]; for(let c=b.c0;c<=b.c1;c++){ const raw=(Z[i]||[])[c]; z.push(raw==null||raw===""?"":elioTbAnzeige(W.wert(i,c))); } t.push(z.join("\t")); }
        try{ navigator.clipboard.writeText(t.join("\n")); }catch(_){} e.preventDefault(); return; }
      if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); ELIO.tbEnd=ELIO.tbSel; elioTbMarke(x); elioTbEdit(x,e.key); } });
    w.addEventListener("paste",e=>{ const t=e.clipboardData&&e.clipboardData.getData("text/plain"); if(t==null) return; e.preventDefault(); const x=akt(), S=ELIO.tbSel;
      const rows=t.replace(/\r/g,"").replace(/\n$/,"").split("\n").map(z=>z.split("\t")); rows.forEach((z,i)=>z.forEach((v,j)=>elioTbSetzen(x,S.r+i,S.c+j,v))); elioAusSpeichern(x); elioTbZeichnen(x); });
    if(fx){ fx.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key==="Escape"){ e.preventDefault(); const x=akt(), S=ELIO.tbSel; if(e.key==="Enter"){ elioTbSetzen(x,S.r,S.c,fx.value); elioAusSpeichern(x); elioTbZeichnen(x); elioTbSel(x,S.r+1,S.c); } w.focus({preventScroll:true}); } });
      fx.addEventListener("blur",()=>{ const x=akt(), S=ELIO.tbSel, alt=((x.inhalt.zeilen||[])[S.r]||[])[S.c]||""; if(fx.value!==alt){ elioTbSetzen(x,S.r,S.c,fx.value); elioAusSpeichern(x); elioTbZeichnen(x); } }); }
    setTimeout(()=>w.focus({preventScroll:true}),40); }
  /* Export: CSV (Semikolon, wie Excel in DE) und XLSX (eigene kleine ZIP ohne Kompression, Formeln bleiben Formeln) */
  function elioTbCsv(r){ const Z=(r.inhalt&&r.inhalt.zeilen)||[], W=elioTbWerte(Z); const q=s=>/[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
    const t=Z.map((z,i)=>z.map((raw,c)=>q(elioTbAnzeige(raw===""?"":W.wert(i,c)))).join(";")).join("\r\n"); elioDownload(new Blob(["﻿"+t],{type:"text/csv;charset=utf-8"}),elioDateiname(r.titel)+".csv"); }
  const ELIO_CRC=(()=>{ const T=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; T[n]=c>>>0; } return T; })();
  function elioZip(dateien){ const enc=new TextEncoder(), teile=[], zentral=[]; let off=0;
    const crc=b=>{ let c=0xFFFFFFFF; for(let i=0;i<b.length;i++) c=ELIO_CRC[(c^b[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; };
    for(const [name,inhalt] of dateien){ const n=enc.encode(name), d=enc.encode(inhalt), k=crc(d);
      const h=new DataView(new ArrayBuffer(30)); h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(6,0x0800,true); h.setUint16(8,0,true); h.setUint32(14,k,true); h.setUint32(18,d.length,true); h.setUint32(22,d.length,true); h.setUint16(26,n.length,true);
      teile.push(new Uint8Array(h.buffer),n,d);
      const z=new DataView(new ArrayBuffer(46)); z.setUint32(0,0x02014b50,true); z.setUint16(4,20,true); z.setUint16(6,20,true); z.setUint16(8,0x0800,true); z.setUint32(16,k,true); z.setUint32(20,d.length,true); z.setUint32(24,d.length,true); z.setUint16(28,n.length,true); z.setUint32(42,off,true);
      zentral.push(new Uint8Array(z.buffer),n); off+=30+n.length+d.length; }
    const zl=zentral.reduce((s,b)=>s+b.length,0), e=new DataView(new ArrayBuffer(22)); e.setUint32(0,0x06054b50,true); e.setUint16(8,dateien.length,true); e.setUint16(10,dateien.length,true); e.setUint32(12,zl,true); e.setUint32(16,off,true);
    return new Blob([...teile,...zentral,new Uint8Array(e.buffer)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}); }
  function elioTbXlsx(r){ const Z=(r.inhalt&&r.inhalt.zeilen)||[], W=elioTbWerte(Z), x=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
    const FM=(r.inhalt&&r.inhalt.fmt)||{}, fett=(i,c)=>i===0||!!(FM[i+":"+c]&&FM[i+":"+c].b);
    const zeilen=Z.map((z,i)=>`<row r="${i+1}">${z.map((raw,c)=>{ if(raw==="") return ""; const ref=elioSpalte(c)+(i+1), s=String(raw).trim();
        if(s[0]==="="){ const v=W.wert(i,c); const f=x(s.slice(1).replace(/;/g,",")); const de={SUMME:"SUM",MITTELWERT:"AVERAGE",ANZAHL2:"COUNTA",ANZAHL:"COUNT",RUNDEN:"ROUND",WENN:"IF",WURZEL:"SQRT",PRODUKT:"PRODUCT",AUFRUNDEN:"ROUNDUP",ABRUNDEN:"ROUNDDOWN",POTENZ:"POWER",UND:"AND",ODER:"OR"};
          const fe=f.replace(/\b(SUMME|MITTELWERT|ANZAHL2|ANZAHL|RUNDEN|WENN|WURZEL|PRODUKT|AUFRUNDEN|ABRUNDEN|POTENZ|UND|ODER)\s*\(/gi,(m,n)=>de[n.toUpperCase()]+"(");
          return typeof v==="number"&&isFinite(v)?`<c r="${ref}"${fett(i,c)?' s="1"':""}><f>${fe}</f><v>${v}</v></c>`:`<c r="${ref}" t="str"${fett(i,c)?' s="1"':""}><f>${fe}</f><v>${x(elioTbAnzeige(v))}</v></c>`; }
        const n=elioZahl(s); return !isNaN(n)?`<c r="${ref}"${fett(i,c)?' s="1"':""}><v>${n}</v></c>`:`<c r="${ref}" t="inlineStr"${fett(i,c)?' s="1"':""}><is><t xml:space="preserve">${x(raw)}</t></is></c>`; }).join("")}</row>`).join("");
    const C=Z.reduce((m,z)=>Math.max(m,z.length),1), B=(r.inhalt&&r.inhalt.breiten)||{};
    const sheet=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${Array.from({length:C},(_,c)=>`<col min="${c+1}" max="${c+1}" width="${((B[c]||110)/7).toFixed(1)}" customWidth="1"/>`).join("")}</cols><sheetData>${zeilen}</sheetData>${elioTbVerb(r).length?`<mergeCells count="${elioTbVerb(r).length}">${elioTbVerb(r).map(m=>`<mergeCell ref="${elioSpalte(m[1])}${m[0]+1}:${elioSpalte(m[3])}${m[2]+1}"/>`).join("")}</mergeCells>`:""}</worksheet>`;
    const blatt=x(elioDateiname(r.titel).slice(0,31).replace(/[\[\]*?:\/\\]/g," "))||"Tabelle1";
    const D=[["[Content_Types].xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
      ["_rels/.rels",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${blatt}" sheetId="1" r:id="rId1"/></sheets><calcPr fullCalcOnLoad="1"/></workbook>`],
      ["xl/_rels/workbook.xml.rels",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`],
      ["xl/worksheets/sheet1.xml",sheet]];
    elioDownload(elioZip(D),elioDateiname(r.titel)+".xlsx"); }
  /* Tabelle → Diagramm: erste Spalte = Beschriftungen, erste Zeile = Reihennamen, nur Spalten mit Zahlen */
  /* Tabelle → Diagrammdaten: erste Spalte = Beschriftungen, erste Zeile = Reihennamen, nur Spalten mit Zahlen, Summenzeilen raus */
  function elioTbDiagrammDaten(r){ const Z=(r.inhalt&&r.inhalt.zeilen)||[], W=elioTbWerte(Z); if(Z.length<2) return null;
    const C=Z.reduce((m,z)=>Math.max(m,z.length),0), reihen=[], I=Z.slice(1).map((_,i)=>i+1).filter(i=>!/^\s*(summe|gesamt|total|mittelwert|durchschnitt)\b/i.test(String((Z[i]||[])[0]||"")));
    for(let c=1;c<C;c++){ const w=I.map(i=>W.wert(i,c)); if(w.some(v=>typeof v==="number")) reihen.push({name:elioTbAnzeige(W.wert(0,c))||elioSpalte(c),werte:w.map(v=>typeof v==="number"?v:0)}); }
    return reihen.length?{beschriftungen:I.map(i=>elioTbAnzeige(W.wert(i,0))),reihen}:null; }
  function elioTbZuDaten(r){ if(!elioTbDiagrammDaten(r)){ if(typeof toast==="function") toast("Erst eine Spalte mit Bezeichnungen und eine mit Zahlen eintragen"); return; }
    elioAusNeu("daten","Diagramm: "+r.titel,{typ:"balken",beschriftungen:[],reihen:[],einheit:"",quelle:r.id}); }
  function elioDateiZuTabelle(d){ const ext=(String(d.name).split(".").pop()||"").toLowerCase(), titel=String(d.name).replace(/\.[^.]+$/,"");
    if(d.text!=null&&(ext==="csv"||ext==="tsv"||ext==="txt")){ const roh=String(d.text).replace(/\r/g,""), z0=roh.split("\n")[0]||"", sep=ext==="tsv"?"\t":((z0.split(";").length>=z0.split(",").length)?";":",");
      elioAusNeu("tabelle",titel,{zeilen:roh.split("\n").filter(z=>z.length).slice(0,2000).map(z=>z.split(sep).map(c=>c.replace(/^"(.*)"$/,"$1")))}); return; }
    if(d.b64&&(ext==="xlsx"||ext==="xlsm")) elioXlsx(elioB64Blob(d.b64,d.media||"application/octet-stream")).then(sh=>{ const s=(sh||[])[0]; elioAusNeu("tabelle",titel,{zeilen:(s&&s.rows||[]).slice(0,2000).map(z=>z.map(c=>String(c==null?"":c)))}); })
      .catch(()=>{ if(typeof toast==="function") toast("Tabelle konnte nicht gelesen werden"); }); }
  /* ---- Anmeldung im Baukasten ---- */
  const ELIO_SWF=["#1B1B1F","#5F6368","#B4232F","#E5484D","#EA580C","#CA8A04","#15A34A","#0891B2","#2563EB","#7C3AED","#DB2777"],
    ELIO_SWB=["#FDE2E1","#FFEDD5","#FEF3C7","#DCFCE7","#CCFBF1","#DBEAFE","#EDE9FE","#FCE7F3","#F1F3F5","#E3E5EA","#FFE58A"];
  elioModul({ art:"tabelle", reihe:20, ausgabe:true, name:"Tabelle", mehrzahl:"Tabellen", farbe:"#15A34A",
    glyph:"M7.25 2.38L15.25 2.41L16.62 3.04L16.88 3.25L17.67 4.50L17.74 15.25L17.61 15.62L16.98 16.62L16.75 16.88L15.50 17.52L4.75 17.59L3.38 16.96L3.12 16.75L2.33 15.50L2.26 4.75L2.39 4.38L3.02 3.38L3.25 3.12L4.50 2.48L7.12 2.38ZM4.62 4.12L4.37 4.25L4.23 4.38L4.10 4.62L4.03 5.62L3.91 6.25L3.95 6.50L4.02 6.62L4.25 6.83L4.62 6.95L6.25 6.87L6.62 6.72L6.80 6.50L6.85 6.12L6.80 5.38L6.84 4.75L6.79 4.50L6.60 4.25L6.37 4.12L4.88 4.07L4.75 4.09ZM9.12 4.12L8.75 4.29L8.57 4.50L8.50 4.88L8.57 5.50L8.50 6.27L8.57 6.50L8.75 6.69L9.25 6.88L15.38 6.95L15.75 6.83L16.00 6.59L16.08 6.38L15.90 4.62L15.75 4.35L15.50 4.17L9.38 4.06L9.25 4.09ZM4.50 8.61L4.25 8.76L4.08 9.00L3.92 9.88L4.00 10.76L4.16 11.12L4.38 11.33L4.62 11.42L6.25 11.40L6.50 11.32L6.62 11.23L6.78 11.00L6.94 10.12L6.86 9.25L6.71 8.88L6.50 8.68L6.25 8.60L4.62 8.58ZM9.38 8.62L9.00 8.75L8.83 8.88L8.67 9.12L8.54 10.12L8.62 10.76L8.75 11.03L8.88 11.17L9.12 11.31L15.25 11.44L15.62 11.33L15.91 11.00L16.08 10.12L16.00 9.25L15.84 8.88L15.62 8.67L15.38 8.57L9.50 8.61ZM4.38 13.11L4.12 13.25L3.95 13.50L3.91 13.75L4.06 14.75L4.07 15.25L4.14 15.50L4.25 15.65L4.50 15.83L6.12 15.96L6.54 15.88L6.75 15.73L6.91 15.50L6.96 15.12L6.92 14.38L6.96 13.75L6.84 13.38L6.62 13.19L6.25 13.09L4.62 13.05L4.50 13.07ZM9.25 13.12L8.85 13.25L8.57 13.50L8.50 13.75L8.57 14.62L8.50 15.25L8.57 15.50L8.88 15.78L9.50 15.95L15.12 15.93L15.50 15.83L15.77 15.63L15.90 15.38L15.97 14.38L16.09 13.75L16.05 13.50L15.98 13.38L15.75 13.17L15.38 13.05L9.38 13.10Z",
    slash:[{reihe:20,eintrag:()=>["tabelle","Tabelle","Neue Tabelle mit Formeln, als CSV oder Excel herunterladbar",()=>elioKachel(elioArtNeu("tabelle")[1],fi(elioArtNeu("tabelle")[2])),{elio:"ausneu",art:"tabelle"},"excel liste"]},{reihe:50,eintrag:()=>["pdf","PDF in Tabelle","PDF anhängen – Elio macht daraus eine Excel-Tabelle und zeigt sie rechts im Seitenbereich",()=>elioKachel(elioArtNeu("tabelle")[1],fi(elioArtNeu("tabelle")[2])),{elio:"datei",text:"Mach aus der PDF eine Excel-Tabelle"},"excel umwandeln konvertieren tabelle"]}],
    leer:()=>({zeilen:[]}),
    html:elioTbHTML, nach:elioTbNach,
    menues:{
      tbal:()=>elioMenuPunkt("al","left","Linksbündig",'<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>')+elioMenuPunkt("al","center","Zentriert",'<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>')+elioMenuPunkt("al","right","Rechtsbündig",'<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>'),
      tbfg:()=>`<div class="elio-mkopf">Textfarbe</div>`+elioFarbwahl("fg",ELIO_SWF,"Automatisch"),
      tbbg:()=>`<div class="elio-mkopf">Füllfarbe</div>`+elioFarbwahl("bg",ELIO_SWB,"Keine Füllung"),
      tbn:()=>elioMenuPunkt("n","","Standard")+elioMenuPunkt("n","2","Zahl (2 Nachkommastellen)")+elioMenuPunkt("n","eur","Euro")+elioMenuPunkt("n","pct","Prozent") },
    befehl:(r,p,v)=>{ if(p==="b"||p==="i"||p==="u") elioTbFormat(r,p); else if(p==="al"||p==="fg"||p==="bg"||p==="n") elioTbFormat(r,p,v); else if(p==="verb") elioTbVerbinden(r); else if(p==="diag") elioTbZuDaten(r);
      const w=document.getElementById("elio-tbw"); if(w&&ELIO._ausAkt===r.id) w.focus({preventScroll:true}); },
    aktionen:{ tbcsv:elioTbCsv, tbxlsx:elioTbXlsx },
    /* angehängte CSV- und Excel-Dateien: Knopf „Bearbeiten“ macht daraus eine Tabelle */
    datei:{ titel:"Als bearbeitbare Tabelle öffnen", ic:I_TAB, text:"Bearbeiten",
      kann:d=>{ const x=(String(d.name).split(".").pop()||"").toLowerCase(); return (d.text!=null&&/^(csv|tsv)$/.test(x))||(d.b64&&/^xls[xm]$/.test(x)); },
      oeffnen:elioDateiZuTabelle },
    elio:{ wofuer:"tabelle (Materialliste, Messwerte, Stromkreisliste, Berechnung mit Formeln)", liste:"Tabellen",
      felder:{ zeilen:{type:"array",items:{type:"array",items:{type:"string"}},description:"nur tabelle: alle Zeilen, erste Zeile = Spaltenköpfe. Zahlen mit Komma (0,82). Formeln wie in Excel mit ; als Trenner, z. B. =SUMME(C2:C9), =B2*C2, =MITTELWERT(D2:D8), =WENN(D2<=0,4;\"i.O.\";\"zu hoch\")"} },
      felderAendern:{ zeilen_anhaengen:{type:"array",items:{type:"array",items:{type:"string"}},description:"nur tabelle: diese Zeilen hinten anhängen (ohne Spaltenköpfe) – für große Tabellen aus PDFs in Teilen"},
        zellen:{type:"array",description:"nur tabelle: Teiländerung – einzelne Zellen setzen, z. B. {zelle:\"C4\",wert:\"12,5\"} oder eine Formel {zelle:\"D10\",wert:\"=SUMME(D2:D9)\"}; leerer wert leert die Zelle. Alles andere bleibt, wie es ist.",items:{type:"object",properties:{zelle:{type:"string"},wert:{type:"string"}},required:["zelle","wert"]}} },
      teil:"Tabelle mit zellen (einzelne Zellen) oder zeilen_anhaengen",
      /* ganze Tabelle neu: Formatierung, verbundene Zellen und Spaltenbreiten des Mitarbeiters bleiben stehen */
      aus:(inp,alt)=>({...(alt||{}),zeilen:(Array.isArray(inp.zeilen)?inp.zeilen:[]).slice(0,2000).map(z=>(Array.isArray(z)?z:[z]).map(c=>String(c==null?"":c)))}),
      hat:inp=>Array.isArray(inp.zeilen),
      nachtrag:(x,inp)=>{ x.inhalt=x.inhalt||{};
        if(Array.isArray(inp.zellen)) for(const z of inp.zellen){ const m=/^\s*\$?([A-Z]{1,2})\$?(\d{1,4})\s*$/i.exec(String(z&&z.zelle||"")); if(!m) return {fehler:"zellen: „"+(z&&z.zelle)+"“ ist keine Zelle wie B3"};
          elioTbSetzen(x,+m[2]-1,elioSpalteNr(m[1].toUpperCase()),String(z.wert==null?"":z.wert)); }
        if(Array.isArray(inp.zeilen_anhaengen)){ const alt=x.inhalt.zeilen||[];
          x.inhalt.zeilen=[...alt,...inp.zeilen_anhaengen.map(z=>(Array.isArray(z)?z:[z]).map(c=>String(c==null?"":c)))].slice(0,5000); } },
      kurz:x=>((x.inhalt||{}).zeilen||[]).slice(0,120).map((z,r)=>`${r+1}: `+z.map((c,k)=>c===""?"":`${elioSpalte(k)}=${c}`).filter(Boolean).join(" | ")).join("\n") } });
