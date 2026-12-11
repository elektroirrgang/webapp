  /* Elio-Modul Dokument – Texteditor mit Absatzformaten, Tabellen, PDF- und Word-Export. Teile: elioDkHTML (Ansicht), elioDkNach (nach dem Einsetzen), elioDkBefehl (Pille unten), elioDkPdf/elioDkWord (Export).
     Wird von tools/build.py automatisch in src/elio.js eingesetzt (gleicher Gültigkeitsbereich). Stil: dokument.css */
  /* ---------- Dokument ---------- */
  function elioDkHTML(r){
    return elioAusKopf(r,elioAKn("dkpdf","Als PDF speichern oder drucken",I_PDF,"PDF")+elioAKn("dkword","Als Word-Datei herunterladen",I_DL,"Word"))+
      `<div class="elio-dks"><div class="elio-dok${r.inhalt&&r.inhalt.schrift?" s-"+r.inhalt.schrift:""}" id="elio-dk" contenteditable="true" spellcheck="true" data-ph="Mit dem Schreiben beginnen oder Elio bitten, etwas zu schreiben …">${r.inhalt&&r.inhalt.html||""}</div></div>`+
      elioPille(elioPm("dkabs",I_H,"Absatzformat")+ELIO_PTR+elioPk("bold","","","Fett (Strg+B)","<b>F</b>")+elioPk("italic","","","Kursiv (Strg+I)","<i>K</i>")+elioPk("underline","","","Unterstrichen (Strg+U)","<u>U</u>")+elioPk("strikeThrough","","","Durchgestrichen (Strg+Umschalt+X)","<s>S</s>")+
        elioPm("dkfg",I_TF,"Textfarbe")+elioPm("dkbg",I_DKMARK,"Hervorheben")+ELIO_PTR+elioPm("dkliste",I_UL,"Listen")+elioPm("dkplus",I_DKPLUS,"Einfügen")+elioPm("dkmehr",I_MEHR,"Mehr")); }
  const I_DKMARK='<path d="M15 4l5 5-8.5 8.5H7v-4.5z"/><path d="M4 21h16" stroke-width="3"/>', I_DKPLUS='<path d="M12 5v14M5 12h14"/>',
    I_DKCHECK='<rect x="4" y="4" width="7" height="7" rx="2"/><path d="M14 7.5h6M14 16.5h6"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M6 16.5l1.3 1.3L9.5 15"/>';
  function elioDkNach(r){ const d=document.getElementById("elio-dk"); if(!d) return;
    d.addEventListener("input",()=>{ clearTimeout(ELIO._dkT); ELIO._dkT=setTimeout(()=>{ const x=elioAusGet(r.id); if(!x) return; x.inhalt={html:d.innerHTML}; elioAusSpeichern(x); },500); });
    d.addEventListener("paste",e=>{ const h=e.clipboardData&&e.clipboardData.getData("text/html"); if(!h) return; e.preventDefault();
      const tmp=document.createElement("div"); tmp.innerHTML=h; tmp.querySelectorAll("script,style,meta,link,iframe,object").forEach(x=>x.remove());
      tmp.querySelectorAll("*").forEach(x=>{ [...x.attributes].forEach(a=>{ if(a.name!=="href"&&a.name!=="src"&&a.name!=="colspan"&&a.name!=="rowspan") x.removeAttribute(a.name); }); });
      document.execCommand("insertHTML",false,tmp.innerHTML); });
    try{ document.execCommand("defaultParagraphSeparator",false,"p"); }catch(e){}
    document.addEventListener("selectionchange",elioDkSelMerken);
    d.addEventListener("click",e=>{ const li=e.target.closest("ul.dk-check>li"); if(li&&e.offsetX<26&&e.target===li){ e.preventDefault(); li.dataset.ok=li.dataset.ok==="1"?"0":"1"; d.dispatchEvent(new Event("input")); return; }
      const ch=e.target.closest("[data-dk]"); if(!ch) return; ELIO._dkChip=ch;
      if(ch.dataset.dk==="status"){ ELIO._frei={key:"dkst",html:`<div class="elio-mkopf">Status</div>`+ELIO_DKST.map(([v,f])=>`<button class="elio-mi${ch.textContent===v?" akt":""}" data-p="dkchip" data-v="${esc0(v)}"><span class="dk-chip dk-status" style="--f:${f}">${esc0(v)}</span></button>`).join("")+`<div class="elio-mtr"></div><button class="elio-mi" data-p="dkchip" data-v="">${TRASH}<span>Entfernen</span></button>`}; elioDMenu("dkst",ch); }
      else if(ch.dataset.dk==="datum"){ ELIO._frei={key:"dkdat",html:""}; elioDMenu("dkdat",ch); elioDMenuEingabe("Datum",ch.textContent,"TT.MM.JJJJ",t=>{ if(!t) ch.remove(); else ch.textContent=t; d.dispatchEvent(new Event("input")); }); }
      else if(ch.dataset.dk==="ivz"){ const a=e.target.closest("a"); if(a){ e.preventDefault(); const h=document.getElementById(a.getAttribute("href").slice(1)); if(h) h.scrollIntoView({behavior:"smooth",block:"start"}); } } });
    let ivzT; d.addEventListener("input",()=>{ clearTimeout(ivzT); ivzT=setTimeout(()=>{ if(d.querySelector("nav.dk-ivz")&&!d.contains(document.querySelector(".dk-ivz:focus"))) elioDkIvzNeu(d); },900); });
    d.addEventListener("mouseup",()=>setTimeout(()=>elioDkLeiste(r),10)); d.addEventListener("keyup",e=>{ if(e.shiftKey) elioDkLeiste(r); });
    d.closest(".elio-dks")&&d.closest(".elio-dks").addEventListener("scroll",()=>elioDkLeisteZu());
    if(!d.textContent.trim()) setTimeout(()=>d.focus(),40); }
  /* letzte Markierung im Dokument merken – Farbwähler und Menüs nehmen den Fokus, danach wird sie zurückgeholt */
  function elioDkSelMerken(){ const d=document.getElementById("elio-dk"), s=getSelection(); if(d&&s&&s.rangeCount&&d.contains(s.getRangeAt(0).commonAncestorContainer)) ELIO._dkSel=s.getRangeAt(0).cloneRange(); }
  function elioDkSelZurueck(d){ const R=ELIO._dkSel; if(!R||!d.contains(R.commonAncestorContainer)) return; const s=getSelection(); s.removeAllRanges(); s.addRange(R); }
  /* Text- und Markierfarbe: gespeichert wird die echte Farbe, im Dark Mode gespiegelt angezeigt (wie die Tabelle, fwDunkel) */
  function elioDkFarbe(d,art,c){ const TEST="#010203"; try{ document.execCommand("styleWithCSS",false,true); }catch(_){}
    document.execCommand(art==="fg"?"foreColor":"hiliteColor",false,c||TEST);
    d.querySelectorAll("[style]").forEach(el=>{ const st=el.style, w=art==="fg"?st.color:st.backgroundColor; if(!w) return; const hx=elioDkHex(w); if(!hx) return;
      if(art==="fg"){ st.removeProperty("color"); if(hx==="#010203") st.removeProperty("--zf"),st.removeProperty("--zfd"); else { st.setProperty("--zf",hx); st.setProperty("--zfd",elioTbDunkel(hx,"text")); } }
      else { st.removeProperty("background-color"); if(hx==="#010203") st.removeProperty("--zb"),st.removeProperty("--zbd"); else { st.setProperty("--zb",hx); st.setProperty("--zbd",elioTbDunkel(hx,"flaeche")); } }
      if(!el.getAttribute("style").trim()&&el.tagName==="SPAN") el.replaceWith(...el.childNodes); });
    try{ document.execCommand("styleWithCSS",false,false); }catch(_){} }
  const elioDkHex=w=>{ const m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(w); if(m) return "#"+[m[1],m[2],m[3]].map(x=>(+x).toString(16).padStart(2,"0")).join("").toUpperCase(); return /^#[0-9a-f]{6}$/i.test(w)?w.toUpperCase():""; };
  /* Bausteine aus „Einfügen“ */
  const ELIO_DKST=[["Offen","#5F6368"],["In Arbeit","#CA8A04"],["Erledigt","#15A34A"],["Mangel","#B4232F"]];
  const elioDkDatum=t=>`<span class="dk-chip dk-datum" contenteditable="false" data-dk="datum">${esc0(t)}</span>`;
  const elioDkStatus=v=>{ const f=(ELIO_DKST.find(x=>x[0]===v)||ELIO_DKST[0])[1]; return `<span class="dk-chip dk-status" contenteditable="false" data-dk="status" style="--f:${f}">${esc0(v)}</span>`; };
  function elioDkIvz(d){ const H=[...d.querySelectorAll("h1,h2,h3")]; H.forEach((h,i)=>{ if(!h.id) h.id="dk-h"+Date.now().toString(36)+i; });
    return `<nav class="dk-ivz" contenteditable="false" data-dk="ivz"><b>Inhalt</b>${H.length?H.map(h=>`<a href="#${h.id}" class="l${h.tagName[1]}">${esc0(h.textContent.trim()||"…")}</a>`).join(""):"<i>Noch keine Überschriften</i>"}</nav>`; }
  function elioDkIvzNeu(d){ d.querySelectorAll("nav.dk-ivz").forEach(n=>{ const t=document.createElement("div"); t.innerHTML=elioDkIvz(d); n.replaceWith(t.firstChild); }); }
  function elioDkZahlen(d){ const t=(d.innerText||"").trim(); return {w:t?t.split(/\s+/).length:0,z:t.replace(/\n/g,"").length}; }
  function elioDkBefehl(c,v){ const d=document.getElementById("elio-dk"); if(!d) return; if(document.activeElement!==d&&!d.contains(document.activeElement)) d.focus(); elioDkSelZurueck(d);
    if(c==="fg"||c==="bg") elioDkFarbe(d,c,v);
    else if(c==="checkliste"){ const el=()=>{ const n=getSelection().anchorNode; return n&&(n.nodeType===1?n:n.parentElement); }; let u=el()&&el().closest("ul");
      if(u&&u.classList.contains("dk-check")){ u.classList.remove("dk-check"); [...u.children].forEach(x=>delete x.dataset.ok); }
      else { if(!u) document.execCommand("insertUnorderedList"); u=el()&&el().closest("ul"); if(u){ u.classList.add("dk-check"); [...u.children].forEach(x=>{ if(!x.dataset.ok) x.dataset.ok="0"; }); } } }
    else if(c==="dkchip"){ const ch=ELIO._dkChip; if(ch&&d.contains(ch)){ if(!v) ch.remove(); else { const t2=document.createElement("span"); t2.innerHTML=elioDkStatus(v); ch.replaceWith(t2.firstChild); } } }
    else if(c==="zitat") document.execCommand("formatBlock",false,"<blockquote>");
    else if(c==="code") document.execCommand("formatBlock",false,"<pre>");
    else if(c==="ivz") document.execCommand("insertHTML",false,elioDkIvz(d)+"<p><br></p>");
    else if(c==="datum"){ const D=new Date(), f=x=>String(x).padStart(2,"0"); document.execCommand("insertHTML",false,elioDkDatum(`${f(D.getDate())}.${f(D.getMonth()+1)}.${D.getFullYear()}`)+"&nbsp;"); }
    else if(c==="status") document.execCommand("insertHTML",false,elioDkStatus("Offen")+"&nbsp;");
    else if(c==="schrift"){ const x=elioAusGet(ELIO._ausAkt); if(x){ x.inhalt={...(x.inhalt||{}),schrift:v||undefined}; if(!v) delete x.inhalt.schrift; elioAusSpeichern(x); } d.className="elio-dok"+(v?" s-"+v:""); return; }
    else if(c==="formatBlock") document.execCommand("formatBlock",false,"<"+v+">");
    else if(c==="tabelle") document.execCommand("insertHTML",false,`<table><thead><tr><th>Spalte 1</th><th>Spalte 2</th><th>Spalte 3</th></tr></thead><tbody><tr><td><br></td><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td><td><br></td></tr></tbody></table><p><br></p>`);
    else document.execCommand(c,false,null); d.dispatchEvent(new Event("input")); }
  /* Text markieren → kleine Leiste „Elio fragen“ über der Markierung (wie Claude); Klick öffnet die Eingabe direkt an der Stelle
     (Max 11.12.2026: Variante B). Die Frage geht mit dem markierten Text in den Chat, Elio ändert nur diese Stelle (ersetzen). */
  function elioDkLeisteZu(){ ["elio-dkml","elio-dkmk"].forEach(i=>{ const e=document.getElementById(i); if(e) e.remove(); }); }
  function elioDkLeiste(r){ const d=document.getElementById("elio-dk"), s=getSelection(); if(document.getElementById("elio-dkmk")) return; elioDkLeisteZu();
    if(!d||!s||s.isCollapsed||!s.rangeCount) return; const R=s.getRangeAt(0); if(!d.contains(R.commonAncestorContainer)) return; const txt=s.toString().trim(); if(!txt) return;
    const b=R.getBoundingClientRect(), L=document.createElement("div"); L.id="elio-dkml"; L.className="elio-dkml";
    L.innerHTML=`<button data-dkm="frag">${sv('<path d="M21 12a8.5 8.5 0 0 1-12.3 7.6L4 21l1.4-4.5A8.5 8.5 0 1 1 21 12z"/>')}<span>Elio fragen</span></button>`;
    (document.getElementById("elio-root")||document.body).appendChild(L); const w=L.offsetWidth;
    L.style.left=Math.max(8,Math.min(innerWidth-w-8,b.left+b.width/2-w/2))+"px"; L.style.top=Math.max(8,b.top-L.offsetHeight-8)+"px";
    L.addEventListener("mousedown",e=>e.preventDefault()); L.addEventListener("click",()=>elioDkKarte(r,R.cloneRange(),txt)); }
  function elioDkKarte(r,R,txt){ elioDkLeisteZu(); const b=R.getBoundingClientRect(), K=document.createElement("div"); K.id="elio-dkmk"; K.className="elio-dkmk";
    K.innerHTML=`<div class="elio-dkmkz">„${esc0(txt.length>70?txt.slice(0,70)+" …":txt)}“</div><div class="elio-dkmkf"><input id="elio-dkmki" placeholder="Sag Elio, was er hier ändern soll" autocomplete="off"><button data-dkm="los" title="Senden">${sv('<path d="M12 19V5M6 11l6-6 6 6"/>')}</button></div>`;
    (document.getElementById("elio-root")||document.body).appendChild(K); const w=K.offsetWidth;
    K.style.left=Math.max(8,Math.min(innerWidth-w-8,b.left))+"px"; let top=b.bottom+8; if(top+K.offsetHeight>innerHeight-90) top=Math.max(8,b.top-K.offsetHeight-8); K.style.top=top+"px";
    try{ const m=document.createElement("mark"); m.className="dk-frage"; R.surroundContents(m); }catch(_){}
    const i=K.querySelector("input"); i.focus();
    const zu=()=>{ K.remove(); document.querySelectorAll("#elio-dk mark.dk-frage").forEach(m=>m.replaceWith(...m.childNodes)); document.removeEventListener("mousedown",aus,true); };
    const aus=e=>{ if(!K.contains(e.target)) zu(); }; setTimeout(()=>document.addEventListener("mousedown",aus,true),0);
    const los=()=>{ const q=i.value.trim(); if(!q) return; zu(); elioDkFragen(r,q,txt); };
    i.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); los(); } else if(e.key==="Escape"){ e.preventDefault(); zu(); } });
    K.querySelector('[data-dkm="los"]').addEventListener("click",los); }
  function elioDkFragen(r,q,txt){ const x=elioAusGet(r.id)||r, imChat=elioAusChat(ELIO.chatId).some(y=>y.id===x.id);
    const t=`${q}\n\n[Dokument „${x.titel}“${imChat?"":` (id ${x.id})`} · nur diese Stelle ändern: „${txt.slice(0,1500)}“]`;
    if(ELIO.denkt||ELIO.streamt){ if(typeof toast==="function") toast("Elio antwortet gerade – gleich nochmal"); const e=document.getElementById("elio-ein"); if(e){ e.value=t; e.dispatchEvent(new Event("input")); } return; }
    elioSenden(t); }
  /* Markdown (von Elio) → HTML; HTML → Markdown (Kontext für Elio) */
  function elioMdHtml(md){ const Z=String(md||"").replace(/\r/g,"").split("\n"); let h="", l=null; const inl=s=>esc0(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<i>$2</i>").replace(/~~(.+?)~~/g,"<s>$1</s>")
      .replace(/\[Status: ([^\]]{1,40})\]/g,(m,v)=>{ const f=(ELIO_DKST.find(x=>esc0(x[0])===v)||ELIO_DKST[0])[1]; return `<span class="dk-chip dk-status" contenteditable="false" data-dk="status" style="--f:${f}">${v}</span>`; });
    const zu=()=>{ if(l){ h+=`</${l==="ck"?"ul":l}>`; l=null; } }; let tab=null;
    const tabZu=()=>{ if(!tab) return; const kopf=tab[0], rest=tab.slice(1).filter(z=>!/^\s*:?-{2,}/.test(z[0]||"")||z.some(c=>!/^\s*:?-+:?\s*$/.test(c)));
      h+=`<table><thead><tr>${kopf.map(c=>`<th>${inl(c)}</th>`).join("")}</tr></thead><tbody>${rest.map(z=>`<tr>${z.map(c=>`<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`; tab=null; };
    let code=null;
    for(const z0 of Z){ const z=z0.trimEnd(); let m;
      if(/^\s*```/.test(z)){ if(code==null){ zu(); tabZu(); code=[]; } else { h+=`<pre>${esc0(code.join("\n"))}</pre>`; code=null; } continue; }
      if(code!=null){ code.push(z0); continue; }
      if(/^\s*\|.*\|\s*$/.test(z)){ zu(); const zellen=z.trim().slice(1,-1).split("|").map(c=>c.trim()); if(zellen.every(c=>/^:?-+:?$/.test(c))) continue; (tab=tab||[]).push(zellen); continue; } else tabZu();
      if(!z.trim()){ zu(); continue; }
      if(/^\s*(-{3,}|\*{3,})\s*$/.test(z)){ zu(); h+="<hr>"; continue; }
      if((m=/^\s*>\s?(.*)$/.exec(z))){ zu(); h+=`<blockquote>${inl(m[1])}</blockquote>`; continue; }
      if((m=/^\s*[-*•]\s+\[([ xX])\]\s*(.*)$/.exec(z))){ if(l!=="ck"){ zu(); h+='<ul class="dk-check">'; l="ck"; } h+=`<li data-ok="${m[1]===" "?0:1}">${inl(m[2])}</li>`; continue; }
      if((m=/^(#{1,3})\s+(.*)$/.exec(z))){ zu(); const n=m[1].length; h+=`<h${n}>${inl(m[2])}</h${n}>`; continue; }
      if((m=/^\s*[-*•]\s+(.*)$/.exec(z))){ if(l!=="ul"){ zu(); h+="<ul>"; l="ul"; } h+=`<li>${inl(m[1])}</li>`; continue; }
      if((m=/^\s*\d+[.)]\s+(.*)$/.exec(z))){ if(l!=="ol"){ zu(); h+="<ol>"; l="ol"; } h+=`<li>${inl(m[1])}</li>`; continue; }
      zu(); h+=`<p>${inl(z)}</p>`; }
    if(code!=null) h+=`<pre>${esc0(code.join("\n"))}</pre>`; zu(); tabZu(); return h; }
  function elioHtmlMd(html){ const d=document.createElement("div"); d.innerHTML=html||""; const out=[];
    const inl=n=>[...n.childNodes].map(c=>c.nodeType===3?c.textContent:c.nodeType!==1?"":/^(B|STRONG)$/.test(c.tagName)?`**${inl(c)}**`:/^(I|EM)$/.test(c.tagName)?`*${inl(c)}*`:/^(S|STRIKE|DEL)$/.test(c.tagName)?`~~${inl(c)}~~`:c.tagName==="BR"?"\n":c.dataset&&c.dataset.dk==="status"?`[Status: ${c.textContent}]`:inl(c)).join("");
    const blk=n=>{ for(const c of n.childNodes){ if(c.nodeType===3){ if(c.textContent.trim()) out.push(c.textContent.trim()); continue; } if(c.nodeType!==1) continue; const t=c.tagName;
      if(/^H[1-6]$/.test(t)) out.push("#".repeat(Math.min(3,+t[1]))+" "+inl(c).trim());
      else if(t==="UL"&&c.classList.contains("dk-check")) out.push([...c.children].map(li=>`- [${li.dataset.ok==="1"?"x":" "}] `+inl(li).trim().replace(/\n/g," ")).join("\n"));
      else if(t==="BLOCKQUOTE") out.push(inl(c).trim().split("\n").map(z=>"> "+z).join("\n"));
      else if(t==="PRE") out.push("```\n"+c.textContent.replace(/\n$/,"")+"\n```");
      else if(t==="HR") out.push("---");
      else if(t==="NAV"&&c.dataset.dk==="ivz") out.push("[Inhaltsverzeichnis]");
      else if(t==="UL"||t==="OL") out.push([...c.children].map((li,i)=>(t==="OL"?(i+1)+". ":"- ")+inl(li).trim().replace(/\n/g," ")).join("\n"));
      else if(t==="TABLE"){ const z=[]; [...c.querySelectorAll("tr")].forEach((tr,i)=>{ z.push("| "+[...tr.children].map(x=>inl(x).trim().replace(/\n/g," ").replace(/\|/g,"/")).join(" | ")+" |"); if(i===0) z.push("|"+[...tr.children].map(()=>" --- |").join("")); }); out.push(z.join("\n")); }
      else if(t==="DIV"&&c.querySelector("p,h1,h2,h3,ul,ol,div,table")) blk(c);
      else { const s=inl(c).trim(); if(s) out.push(s); } } };
    blk(d); return out.join("\n\n"); }
  /* Teiländerung durch Elio (wie Claudes „alt → neu“): ersetzt genau eine Textstelle im Markdown-Stand.
     Nur die Absätze, die die Stelle berührt, werden neu aus Markdown gebaut – alle anderen behalten ihr HTML (Farben, Unterstreichung …). */
  function elioDkBloecke(html){ const d=document.createElement("div"); d.innerHTML=html||"";
    const B=[]; d.childNodes.forEach(n=>{ if(n.nodeType===3&&!n.textContent.trim()) return; const h=n.nodeType===1?n.outerHTML:esc0(n.textContent); B.push({h,md:elioHtmlMd(h)}); });
    return B.filter(b=>b.md!==""||/<(hr|table|img|nav)/i.test(b.h)); }
  function elioDkErsetzen(html,liste){ let B=elioDkBloecke(html);
    for(const e of liste){ const alt=String(e&&e.alt||""), neu=String(e&&e.neu!=null?e.neu:"");
      if(!alt) return {fehler:"ersetzen: „alt“ fehlt"};
      let md="", pos=[]; B.forEach((b,i)=>{ if(i) md+="\n\n"; pos.push([md.length,md.length+b.md.length]); md+=b.md; });
      const i=md.indexOf(alt); if(i<0) return {fehler:"ersetzen: Text nicht gefunden: „"+alt.slice(0,80)+"“ – genau so schreiben, wie er im aktuellen Stand steht"};
      if(md.indexOf(alt,i+1)>=0) return {fehler:"ersetzen: „"+alt.slice(0,80)+"“ kommt mehrfach vor – mehr Text drumherum mitschicken"};
      let a=pos.findIndex(p=>p[1]>=i), z=pos.length-1; for(let k=a;k<pos.length;k++){ if(pos[k][0]<=i+alt.length) z=k; else break; } if(a<0) a=pos.length-1;
      const von=pos[a][0], bis=pos[z][1], stueck=md.slice(von,bis), neuMd=stueck.slice(0,i-von)+neu+stueck.slice(i-von+alt.length);
      const neuB=elioDkBloecke(elioMdHtml(neuMd)); B=[...B.slice(0,a),...neuB,...B.slice(z+1)]; }
    return {html:B.map(b=>b.h).join("")}; }
  /* für PDF/Word: Farben aus den Variablen als echte Farbe, Chips und Checklisten als einfacher Text */
  function elioDkExport(html){ const d=document.createElement("div"); d.innerHTML=html||"";
    d.querySelectorAll("[style]").forEach(el=>{ const zf=el.style.getPropertyValue("--zf").trim(), zb=el.style.getPropertyValue("--zb").trim();
      ["--zf","--zfd","--zb","--zbd"].forEach(k=>el.style.removeProperty(k)); if(zf) el.style.color=zf; if(zb) el.style.backgroundColor=zb; });
    d.querySelectorAll("[contenteditable]").forEach(el=>el.removeAttribute("contenteditable")); d.querySelectorAll("mark.dk-frage").forEach(m=>m.replaceWith(...m.childNodes));
    d.querySelectorAll("ul.dk-check>li").forEach(li=>li.insertAdjacentText("afterbegin",li.dataset.ok==="1"?"☑ ":"☐ "));
    d.querySelectorAll(".dk-status").forEach(s=>{ const f=s.style.getPropertyValue("--f"); s.setAttribute("style",`color:${f};font-weight:600`); });
    return d.innerHTML; }
  function elioDkDruckHTML(r){ const H=elioDkExport((r.inhalt&&r.inhalt.html)||"");
    return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc0(r.titel)}</title><style>
      @page{size:A4;margin:16mm 16mm 20mm}body{font:11pt/1.5 ${{serif:'Georgia,"Times New Roman",serif',mono:'"Courier New",Consolas,monospace'}[(r.inhalt||{}).schrift]||'"Segoe UI",Roboto,Arial,sans-serif'};color:#1b1b1f;margin:0}
      .kopf{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #E11D2F;padding-bottom:8px;margin-bottom:18px}
      .kopf img{height:30px;display:block}.kopf small{display:block;color:#5D6B7B;font-size:8pt;margin-top:3px}.kopf b{font-size:13pt}
      h1{font-size:18pt;margin:18px 0 8px}h2{font-size:14pt;margin:16px 0 6px}h3{font-size:12pt}p{margin:0 0 8px}ul,ol{margin:0 0 8px;padding-left:22px}
      table{border-collapse:collapse;width:100%;margin:6px 0 12px;font-size:10pt}th,td{border:1px solid #D3DAE3;padding:4px 7px;text-align:left}th{background:#EEF1F5}
      h1,h2,h3{break-after:avoid}tr,img{break-inside:avoid}img{max-width:100%}
      ul.dk-check{list-style:none;padding-left:4px}blockquote{margin:0 0 8px;padding:2px 12px;border-left:3px solid #D3DAE3;color:#41464F}
      pre{font:9.5pt Consolas,monospace;background:#F3F4F6;padding:8px 10px;border-radius:6px;white-space:pre-wrap}nav.dk-ivz a{display:block;color:#1b1b1f;text-decoration:none}nav.dk-ivz .l2{padding-left:14px}nav.dk-ivz .l3{padding-left:28px}
      .fuss{position:fixed;bottom:-12mm;left:0;right:0;font-size:7pt;color:#5D6B7B;border-top:1px solid #D3DAE3;padding-top:3px}</style></head><body>
      <div class="kopf"><div><img src="${location.origin}/brand/logo-v2-hell.svg" alt="Elektro Irrgang"><small>Inh. Joachim Irrgang</small></div><b>${esc0(r.titel)}</b></div>${H}
      <div class="fuss">Elektro Irrgang | Inh. Joachim Irrgang | Hahner Weg 2 | 51545 Waldbröl | Tel. 02291 4878 | info@elektro-irrgang.de</div></body></html>`; }
  function elioDkPdf(r){ const f=document.createElement("iframe"); f.style.cssText="position:fixed;width:0;height:0;border:0;right:0;bottom:0"; document.body.appendChild(f);
    const doc=f.contentDocument; doc.open(); doc.write(elioDkDruckHTML(r)); doc.close();
    const los=()=>{ try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(e){} setTimeout(()=>f.remove(),60000); };
    const im=doc.querySelector("img"); if(im&&!im.complete){ im.onload=im.onerror=()=>setTimeout(los,50); } else setTimeout(los,150); }
  function elioDkWord(r){ const H=elioDkExport((r.inhalt&&r.inhalt.html)||"");
    const html=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc0(r.titel)}</title>
      <style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt}table{border-collapse:collapse}th,td{border:1px solid #999;padding:3pt 6pt}</style></head><body><h1>${esc0(r.titel)}</h1>${H}</body></html>`;
    elioDownload(new Blob(["﻿",html],{type:"application/msword"}),elioDateiname(r.titel)+".doc"); }
  /* ---- Anmeldung im Baukasten ---- */
  /* Zielmodus „Elio fragen“: Klick auf einen Absatz, eine Überschrift, einen Listenpunkt oder eine Tabellenzelle */
  function elioDkZiel(r,t){ const el=t.closest&&t.closest("#elio-dk p,#elio-dk li,#elio-dk h1,#elio-dk h2,#elio-dk h3,#elio-dk h4,#elio-dk blockquote,#elio-dk pre,#elio-dk td,#elio-dk th"); if(!el) return null;
    const txt=(el.innerText||"").replace(/\s+/g," ").trim(); if(!txt) return {el,label:"Leere Zeile",senden:q=>elioDkFragen(r,q,"(leere Zeile)")};
    return {el,label:`„${txt.length>70?txt.slice(0,70)+" …":txt}“`,senden:q=>elioDkFragen(r,q,txt)}; }
  elioModul({ art:"dokument", reihe:10, ausgabe:true, name:"Dokument", mehrzahl:"Dokumente", farbe:"#2563EB",
    ziel:elioDkZiel,
    glyph:"M5.64 3.00L11.88 3.00L12.38 3.16L14.78 5.38L15.79 6.50L16.13 7.50L16.18 14.62L15.97 15.50L15.73 15.88L14.62 16.90L6.00 17.06L5.50 16.96L5.12 16.73L4.09 15.62L3.81 14.50L3.84 5.25L4.03 4.50L4.27 4.12L5.38 3.10L5.62 3.00ZM8.88 4.25L6.75 4.29L6.38 4.41L6.09 4.62L5.62 5.38L5.51 14.25L5.89 15.12L6.25 15.52L6.62 15.68L13.25 15.71L13.62 15.59L13.92 15.38L14.38 14.62L14.62 11.62L14.41 9.38L14.25 9.00L13.96 8.75L11.62 7.98L11.25 7.73L10.54 6.50L10.41 5.88L10.48 5.00L10.44 4.75L10.37 4.62L10.24 4.50L9.75 4.30L9.00 4.25ZM12.50 5.49L12.38 5.52L12.24 5.62L12.15 5.88L12.18 6.25L12.30 6.50L12.50 6.68L12.88 6.81L13.25 6.81L13.43 6.75L13.57 6.62L13.60 6.50L13.58 6.38L13.38 6.12L12.75 5.59L12.53 5.50Z",
    slash:[{reihe:10,eintrag:()=>["dokument","Dokument","Neues Dokument im Seitenbereich – Elio kann es mit dir schreiben",()=>elioKachel(elioArtNeu("dokument")[1],fi(elioArtNeu("dokument")[2])),{elio:"ausneu",art:"dokument"},"text brief bericht"]}],
    leer:()=>({html:""}),
    html:elioDkHTML, nach:elioDkNach,
    menues:{
      dkabs:()=>elioMenuPunkt("formatBlock","p","Text")+elioMenuPunkt("formatBlock","h1","Überschrift 1")+elioMenuPunkt("formatBlock","h2","Überschrift 2")+elioMenuPunkt("formatBlock","h3","Überschrift 3"),
      dkliste:()=>elioMenuPunkt("insertUnorderedList","","Aufzählung",I_UL)+elioMenuPunkt("insertOrderedList","","Nummerierte Liste",'<path d="M10 6h10M10 12h10M10 18h10M4 4.5h1.5v4M4 8.5h3"/>')+elioMenuPunkt("checkliste","","Checkliste",I_DKCHECK),
      dkfg:()=>`<div class="elio-mkopf">Textfarbe</div>`+elioFarbwahl("fg",ELIO_SWF,"Automatisch"),
      dkbg:()=>`<div class="elio-mkopf">Hervorheben</div>`+elioFarbwahl("bg",ELIO_SWB,"Keine"),
      dkplus:()=>`<div class="elio-mkopf">Einfügen</div>`+elioMenuPunkt("tabelle","","Tabelle",I_TAB)+elioMenuPunkt("zitat","","Zitat",'<path d="M7 7h4v5c0 3-2 5-4 5M14 7h4v5c0 3-2 5-4 5"/>')+elioMenuPunkt("code","","Codeblock",'<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>')+elioMenuPunkt("insertHorizontalRule","","Trennlinie",'<path d="M4 12h16"/>')+
        elioMenuPunkt("ivz","","Inhaltsverzeichnis",'<path d="M4 6h16M8 12h12M8 18h12M4 12h.01M4 18h.01"/>')+`<div class="elio-mtr"></div>`+
        elioMenuPunkt("datum","","Datum",'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>')+elioMenuPunkt("status","","Status-Auswahl (Offen, In Arbeit, Erledigt)",'<rect x="3" y="7" width="18" height="10" rx="5"/><path d="M14 11l2 2 2-2"/>'),
      dkmehr:()=>{ const d=document.getElementById("elio-dk"), Z=d?elioDkZahlen(d):{w:0,z:0}, x=elioAusGet(ELIO._ausAkt), s=(x&&x.inhalt&&x.inhalt.schrift)||"";
        return `<div class="elio-mkopf">${Z.w.toLocaleString("de-DE")} Wörter · ${Z.z.toLocaleString("de-DE")} Zeichen</div>`+
          `<div class="elio-mkopf">Schriftart</div>`+[["","Standard"],["serif","Serif"],["mono","Schreibmaschine"]].map(([v,n])=>`<button class="elio-mi${s===v?" akt":""}" data-p="schrift" data-v="${v}"><span class="dk-sf s-${v||"std"}">${n}</span></button>`).join("")+
          `<div class="elio-mtr"></div>`+elioMenuPunkt("undo","","Rückgängig",I_UNDO)+elioMenuPunkt("redo","","Wiederholen",I_REDO); } },
    /* am PC: gemeinsamer Farbwähler wie bei Claude (src/farbwahl.js), mobil die Farbreihe */
    farben:{ dkfg:()=>({p:"fg",wert:"",leer:"Automatisch"}), dkbg:()=>({p:"bg",wert:"",leer:"Keine"}) },
    befehl:(r,p,v)=>elioDkBefehl(p,v),
    aktionen:{ dkpdf:elioDkPdf, dkword:elioDkWord },
    elio:{ wofuer:"dokument (Bericht, Mängelbericht, Kundenmail, Angebotstext, Anleitung)", liste:"Dokumente",
      felder:{ markdown:{type:"string",description:"nur dokument: kompletter Inhalt als Markdown (# Überschrift, ## Unterüberschrift, - Aufzählung, 1. Liste, - [ ] Checkliste / - [x] erledigt, > Zitat, ```Code```, --- Trennlinie, **fett**, ~~durchgestrichen~~, [Status: Offen|In Arbeit|Erledigt|Mangel] als Auswahl-Chip, Tabellen mit | Spalte | Spalte |)"} },
      felderAendern:{ ersetzen:{type:"array",description:"nur dokument: Teiländerung – jede Stelle „alt“ (genau so, wie sie im aktuellen Markdown-Stand steht, eindeutig, gern mit etwas Text drumherum) wird durch „neu“ ersetzt. Zum Einfügen: einen vorhandenen Absatz als alt nehmen und in neu den Absatz plus das Neue schicken. Leeres neu löscht.",items:{type:"object",properties:{alt:{type:"string"},neu:{type:"string"}},required:["alt","neu"]}} },
      teil:"Dokument mit ersetzen (alt → neu)",
      aus:(inp,alt)=>({html:elioMdHtml(inp.markdown||"")}),
      hat:inp=>inp.markdown!=null,
      nachtrag:(x,inp)=>{ if(!Array.isArray(inp.ersetzen)) return; const e=elioDkErsetzen((x.inhalt||{}).html,inp.ersetzen); if(e.fehler) return e; x.inhalt={...(x.inhalt||{}),html:e.html}; },
      kurz:x=>{ const t=elioHtmlMd((x.inhalt||{}).html); return t.length>12000?t.slice(0,12000)+"\n[… gekürzt – für Änderungen weiter hinten ersetzen mit eindeutigem Text nutzen]":t; } } });
