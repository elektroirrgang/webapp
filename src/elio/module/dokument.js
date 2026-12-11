  /* Elio-Modul Dokument – Texteditor mit Absatzformaten, Tabellen, PDF- und Word-Export. Teile: elioDkHTML (Ansicht), elioDkNach (nach dem Einsetzen), elioDkBefehl (Pille unten), elioDkPdf/elioDkWord (Export).
     Wird von tools/build.py automatisch in src/elio.js eingesetzt (gleicher Gültigkeitsbereich). Stil: dokument.css */
  /* ---------- Dokument ---------- */
  function elioDkHTML(r){
    return elioAusKopf(r,elioAKn("dkpdf","Als PDF speichern oder drucken",I_PDF,"PDF")+elioAKn("dkword","Als Word-Datei herunterladen",I_DL,"Word"))+
      `<div class="elio-dks"><div class="elio-dok" id="elio-dk" contenteditable="true" spellcheck="true" data-ph="Mit dem Schreiben beginnen oder Elio bitten, etwas zu schreiben …">${r.inhalt&&r.inhalt.html||""}</div></div>`+
      elioPille(elioPk("tabelle","",I_TAB,"Tabelle einfügen")+elioPm("dkabs",I_H,"Absatzformat")+ELIO_PTR+elioPk("bold","","","Fett (Strg+B)","<b>F</b>")+elioPk("italic","","","Kursiv (Strg+I)","<i>K</i>")+elioPk("underline","","","Unterstrichen (Strg+U)","<u>U</u>")+ELIO_PTR+elioPm("dkliste",I_UL,"Listen")+elioPm("dkmehr",I_MEHR,"Mehr")); }
  function elioDkNach(r){ const d=document.getElementById("elio-dk"); if(!d) return;
    d.addEventListener("input",()=>{ clearTimeout(ELIO._dkT); ELIO._dkT=setTimeout(()=>{ const x=elioAusGet(r.id); if(!x) return; x.inhalt={html:d.innerHTML}; elioAusSpeichern(x); },500); });
    d.addEventListener("paste",e=>{ const h=e.clipboardData&&e.clipboardData.getData("text/html"); if(!h) return; e.preventDefault();
      const tmp=document.createElement("div"); tmp.innerHTML=h; tmp.querySelectorAll("script,style,meta,link,iframe,object").forEach(x=>x.remove());
      tmp.querySelectorAll("*").forEach(x=>{ [...x.attributes].forEach(a=>{ if(a.name!=="href"&&a.name!=="src"&&a.name!=="colspan"&&a.name!=="rowspan") x.removeAttribute(a.name); }); });
      document.execCommand("insertHTML",false,tmp.innerHTML); });
    try{ document.execCommand("defaultParagraphSeparator",false,"p"); }catch(e){}
    if(!d.textContent.trim()) setTimeout(()=>d.focus(),40); }
  function elioDkBefehl(c,v){ const d=document.getElementById("elio-dk"); if(!d) return; if(document.activeElement!==d&&!d.contains(document.activeElement)) d.focus();
    if(c==="formatBlock") document.execCommand("formatBlock",false,"<"+v+">");
    else if(c==="tabelle") document.execCommand("insertHTML",false,`<table><thead><tr><th>Spalte 1</th><th>Spalte 2</th><th>Spalte 3</th></tr></thead><tbody><tr><td><br></td><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td><td><br></td></tr></tbody></table><p><br></p>`);
    else document.execCommand(c,false,null); d.dispatchEvent(new Event("input")); }
  /* Markdown (von Elio) → HTML; HTML → Markdown (Kontext für Elio) */
  function elioMdHtml(md){ const Z=String(md||"").replace(/\r/g,"").split("\n"); let h="", l=null; const inl=s=>esc0(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<i>$2</i>");
    const zu=()=>{ if(l){ h+=`</${l}>`; l=null; } }; let tab=null;
    const tabZu=()=>{ if(!tab) return; const kopf=tab[0], rest=tab.slice(1).filter(z=>!/^\s*:?-{2,}/.test(z[0]||"")||z.some(c=>!/^\s*:?-+:?\s*$/.test(c)));
      h+=`<table><thead><tr>${kopf.map(c=>`<th>${inl(c)}</th>`).join("")}</tr></thead><tbody>${rest.map(z=>`<tr>${z.map(c=>`<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`; tab=null; };
    for(const z0 of Z){ const z=z0.trimEnd(); let m;
      if(/^\s*\|.*\|\s*$/.test(z)){ zu(); const zellen=z.trim().slice(1,-1).split("|").map(c=>c.trim()); if(zellen.every(c=>/^:?-+:?$/.test(c))) continue; (tab=tab||[]).push(zellen); continue; } else tabZu();
      if(!z.trim()){ zu(); continue; }
      if((m=/^(#{1,3})\s+(.*)$/.exec(z))){ zu(); const n=m[1].length; h+=`<h${n}>${inl(m[2])}</h${n}>`; continue; }
      if((m=/^\s*[-*•]\s+(.*)$/.exec(z))){ if(l!=="ul"){ zu(); h+="<ul>"; l="ul"; } h+=`<li>${inl(m[1])}</li>`; continue; }
      if((m=/^\s*\d+[.)]\s+(.*)$/.exec(z))){ if(l!=="ol"){ zu(); h+="<ol>"; l="ol"; } h+=`<li>${inl(m[1])}</li>`; continue; }
      zu(); h+=`<p>${inl(z)}</p>`; }
    zu(); tabZu(); return h; }
  function elioHtmlMd(html){ const d=document.createElement("div"); d.innerHTML=html||""; const out=[];
    const inl=n=>[...n.childNodes].map(c=>c.nodeType===3?c.textContent:c.nodeType!==1?"":/^(B|STRONG)$/.test(c.tagName)?`**${inl(c)}**`:/^(I|EM)$/.test(c.tagName)?`*${inl(c)}*`:c.tagName==="BR"?"\n":inl(c)).join("");
    const blk=n=>{ for(const c of n.childNodes){ if(c.nodeType===3){ if(c.textContent.trim()) out.push(c.textContent.trim()); continue; } if(c.nodeType!==1) continue; const t=c.tagName;
      if(/^H[1-6]$/.test(t)) out.push("#".repeat(Math.min(3,+t[1]))+" "+inl(c).trim());
      else if(t==="UL"||t==="OL") out.push([...c.children].map((li,i)=>(t==="OL"?(i+1)+". ":"- ")+inl(li).trim().replace(/\n/g," ")).join("\n"));
      else if(t==="TABLE"){ const z=[]; [...c.querySelectorAll("tr")].forEach((tr,i)=>{ z.push("| "+[...tr.children].map(x=>inl(x).trim().replace(/\n/g," ").replace(/\|/g,"/")).join(" | ")+" |"); if(i===0) z.push("|"+[...tr.children].map(()=>" --- |").join("")); }); out.push(z.join("\n")); }
      else if(t==="DIV"&&c.querySelector("p,h1,h2,h3,ul,ol,div,table")) blk(c);
      else { const s=inl(c).trim(); if(s) out.push(s); } } };
    blk(d); return out.join("\n\n"); }
  /* Teiländerung durch Elio (wie Claudes „alt → neu“): ersetzt genau eine Textstelle im Markdown-Stand.
     Nur die Absätze, die die Stelle berührt, werden neu aus Markdown gebaut – alle anderen behalten ihr HTML (Farben, Unterstreichung …). */
  function elioDkBloecke(html){ const d=document.createElement("div"); d.innerHTML=html||"";
    const B=[]; d.childNodes.forEach(n=>{ if(n.nodeType===3&&!n.textContent.trim()) return; const h=n.nodeType===1?n.outerHTML:esc0(n.textContent); B.push({h,md:elioHtmlMd(h)}); });
    return B.filter(b=>b.md!==""||/<(hr|table|img)/i.test(b.h)); }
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
  function elioDkDruckHTML(r){ const H=(r.inhalt&&r.inhalt.html)||"";
    return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc0(r.titel)}</title><style>
      @page{size:A4;margin:16mm 16mm 20mm}body{font:11pt/1.5 "Segoe UI",Roboto,Arial,sans-serif;color:#1b1b1f;margin:0}
      .kopf{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #E11D2F;padding-bottom:8px;margin-bottom:18px}
      .kopf img{height:30px;display:block}.kopf small{display:block;color:#5D6B7B;font-size:8pt;margin-top:3px}.kopf b{font-size:13pt}
      h1{font-size:18pt;margin:18px 0 8px}h2{font-size:14pt;margin:16px 0 6px}h3{font-size:12pt}p{margin:0 0 8px}ul,ol{margin:0 0 8px;padding-left:22px}
      table{border-collapse:collapse;width:100%;margin:6px 0 12px;font-size:10pt}th,td{border:1px solid #D3DAE3;padding:4px 7px;text-align:left}th{background:#EEF1F5}
      h1,h2,h3{break-after:avoid}tr,img{break-inside:avoid}img{max-width:100%}
      .fuss{position:fixed;bottom:-12mm;left:0;right:0;font-size:7pt;color:#5D6B7B;border-top:1px solid #D3DAE3;padding-top:3px}</style></head><body>
      <div class="kopf"><div><img src="${location.origin}/brand/logo-v2-hell.svg" alt="Elektro Irrgang"><small>Inh. Joachim Irrgang</small></div><b>${esc0(r.titel)}</b></div>${H}
      <div class="fuss">Elektro Irrgang | Inh. Joachim Irrgang | Hahner Weg 2 | 51545 Waldbröl | Tel. 02291 4878 | info@elektro-irrgang.de</div></body></html>`; }
  function elioDkPdf(r){ const f=document.createElement("iframe"); f.style.cssText="position:fixed;width:0;height:0;border:0;right:0;bottom:0"; document.body.appendChild(f);
    const doc=f.contentDocument; doc.open(); doc.write(elioDkDruckHTML(r)); doc.close();
    const los=()=>{ try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(e){} setTimeout(()=>f.remove(),60000); };
    const im=doc.querySelector("img"); if(im&&!im.complete){ im.onload=im.onerror=()=>setTimeout(los,50); } else setTimeout(los,150); }
  function elioDkWord(r){ const H=(r.inhalt&&r.inhalt.html)||"";
    const html=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc0(r.titel)}</title>
      <style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt}table{border-collapse:collapse}th,td{border:1px solid #999;padding:3pt 6pt}</style></head><body><h1>${esc0(r.titel)}</h1>${H}</body></html>`;
    elioDownload(new Blob(["﻿",html],{type:"application/msword"}),elioDateiname(r.titel)+".doc"); }
  /* ---- Anmeldung im Baukasten ---- */
  elioModul({ art:"dokument", reihe:10, ausgabe:true, name:"Dokument", mehrzahl:"Dokumente", farbe:"#2563EB",
    glyph:"M5.64 3.00L11.88 3.00L12.38 3.16L14.78 5.38L15.79 6.50L16.13 7.50L16.18 14.62L15.97 15.50L15.73 15.88L14.62 16.90L6.00 17.06L5.50 16.96L5.12 16.73L4.09 15.62L3.81 14.50L3.84 5.25L4.03 4.50L4.27 4.12L5.38 3.10L5.62 3.00ZM8.88 4.25L6.75 4.29L6.38 4.41L6.09 4.62L5.62 5.38L5.51 14.25L5.89 15.12L6.25 15.52L6.62 15.68L13.25 15.71L13.62 15.59L13.92 15.38L14.38 14.62L14.62 11.62L14.41 9.38L14.25 9.00L13.96 8.75L11.62 7.98L11.25 7.73L10.54 6.50L10.41 5.88L10.48 5.00L10.44 4.75L10.37 4.62L10.24 4.50L9.75 4.30L9.00 4.25ZM12.50 5.49L12.38 5.52L12.24 5.62L12.15 5.88L12.18 6.25L12.30 6.50L12.50 6.68L12.88 6.81L13.25 6.81L13.43 6.75L13.57 6.62L13.60 6.50L13.58 6.38L13.38 6.12L12.75 5.59L12.53 5.50Z",
    slash:[{reihe:10,eintrag:()=>["dokument","Dokument","Neues Dokument im Seitenbereich – Elio kann es mit dir schreiben",()=>elioKachel(elioArtNeu("dokument")[1],fi(elioArtNeu("dokument")[2])),{elio:"ausneu",art:"dokument"},"text brief bericht"]}],
    leer:()=>({html:""}),
    html:elioDkHTML, nach:elioDkNach,
    menues:{
      dkabs:()=>elioMenuPunkt("formatBlock","p","Text")+elioMenuPunkt("formatBlock","h1","Überschrift 1")+elioMenuPunkt("formatBlock","h2","Überschrift 2")+elioMenuPunkt("formatBlock","h3","Überschrift 3"),
      dkliste:()=>elioMenuPunkt("insertUnorderedList","","Aufzählung",I_UL)+elioMenuPunkt("insertOrderedList","","Nummerierte Liste",'<path d="M10 6h10M10 12h10M10 18h10M4 4.5h1.5v4M4 8.5h3"/>'),
      dkmehr:()=>elioMenuPunkt("insertHorizontalRule","","Trennlinie",'<path d="M4 12h16"/>')+elioMenuPunkt("undo","","Rückgängig",I_UNDO)+elioMenuPunkt("redo","","Wiederholen",I_REDO) },
    befehl:(r,p,v)=>elioDkBefehl(p,v),
    aktionen:{ dkpdf:elioDkPdf, dkword:elioDkWord },
    elio:{ wofuer:"dokument (Bericht, Mängelbericht, Kundenmail, Angebotstext, Anleitung)", liste:"Dokumente",
      felder:{ markdown:{type:"string",description:"nur dokument: kompletter Inhalt als Markdown (# Überschrift, ## Unterüberschrift, - Aufzählung, 1. Liste, **fett**, Tabellen mit | Spalte | Spalte |)"} },
      felderAendern:{ ersetzen:{type:"array",description:"nur dokument: Teiländerung – jede Stelle „alt“ (genau so, wie sie im aktuellen Markdown-Stand steht, eindeutig, gern mit etwas Text drumherum) wird durch „neu“ ersetzt. Zum Einfügen: einen vorhandenen Absatz als alt nehmen und in neu den Absatz plus das Neue schicken. Leeres neu löscht.",items:{type:"object",properties:{alt:{type:"string"},neu:{type:"string"}},required:["alt","neu"]}} },
      teil:"Dokument mit ersetzen (alt → neu)",
      aus:(inp,alt)=>({html:elioMdHtml(inp.markdown||"")}),
      hat:inp=>inp.markdown!=null,
      nachtrag:(x,inp)=>{ if(!Array.isArray(inp.ersetzen)) return; const e=elioDkErsetzen((x.inhalt||{}).html,inp.ersetzen); if(e.fehler) return e; x.inhalt={...(x.inhalt||{}),html:e.html}; },
      kurz:x=>{ const t=elioHtmlMd((x.inhalt||{}).html); return t.length>12000?t.slice(0,12000)+"\n[… gekürzt – für Änderungen weiter hinten ersetzen mit eindeutigem Text nutzen]":t; } } });
