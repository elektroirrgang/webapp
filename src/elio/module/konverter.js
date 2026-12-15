  /* Elio-Modul Konverter (Max 13.12.2026) – Datei rein, Zielformat wählen, fertige Datei raus.
     Ob das eine reine Umwandlung ist (läuft hier im Browser) oder Arbeit für Elio (PDF → Excel, Foto → Text …),
     entscheidet der Konverter selbst. Elio arbeitet dabei im Hintergrund – NICHT im Chat (Max 13.12.2026): eigene Anfrage,
     Ergebnis als normale Tabelle/Dokument ohne Chat (steht unter „Artefakte“), „Zum Chat hinzufügen“ hängt es an den offenen Chat.
     Animation beim Umwandeln: Variante C2b (Balken liest, beim letzten Hochfahren taucht das Ziel auf, Datei hebt sich an).
     Teile: elioKvLos (Start), elioKvLokal (im Browser), elioKvKi (Elio im Hintergrund), elioKvAnim* (Animation). Stil: konverter.css */
  /* Mehrere Konverter gleichzeitig (Max 15.12.2026): jeder Konverter-Reiter hat seinen eigenen Zustand (Datei, Ziel, Fertig-Liste).
     ELIO_KV zeigt auf den Konverter, der gerade im Seitenbereich steht; laufende Umwandlungen halten ihren eigenen Zustand K fest. */
  const elioKvNeuSt=key=>({ key, f:null, fs:[], ziel:"", erg:[], st:null, anim:null, lauf:false, schr:null, abbr:null });
  const ELIO_KVS={}, ELIO_KV_ANH={};
  const elioKvFuer=key=>ELIO_KVS[key]||(ELIO_KVS[key]=elioKvNeuSt(key));
  let ELIO_KV=elioKvFuer("konv");
  const ELIO_KV_Z={ xlsx:["Excel","xlsx"], csv:["CSV","csv"], doc:["Word","docx"], pdf:["PDF","pdf"], txt:["Text","txt"], md:["Markdown","md"],
    html:["HTML","html"], json:["JSON","json"], png:["PNG","png"], jpg:["JPG","jpg"], webp:["WebP","webp"], seiten:["Einzelseiten","pdf"] };
  const ELIO_KV_BILD=/^(png|jpe?g|webp|gif|bmp|avif|svg)$/, ELIO_KV_TAB=/^(csv|tsv|xlsx|xlsm|xls|ods)$/, ELIO_KV_TXT=/^(txt|text|md|markdown|html?|log)$/;
  /* DATANORM heißt meist DATANORM.001 / DATPREIS.001 – die Endung ist dann nur eine Nummer */
  const elioKvExt=n=>{ n=String(n||""); const e=(n.split(".").pop()||"").toLowerCase(); return /^(datanorm|datpreis)\.\d{3}$/i.test(n)||(/^\d{3}$/.test(e)&&/^(datanorm|datpreis|dn)/i.test(n))?"datanorm":e; };
  const elioKvArt=e=>ELIO_KV_BILD.test(e)?"bild":e==="heic"||e==="heif"?"heic":e==="pdf"?"pdf":ELIO_KV_TAB.test(e)?"tab":e==="json"?"json":ELIO_KV_TXT.test(e)?"txt"
    :/^(docx|docm|dotx|odt|ott|doc)$/.test(e)?"wort":/^(eml|vcf)$/.test(e)?"post":/^x8\d$/.test(e)?"gaeb":e==="datanorm"?"datanorm":"sonst";
  /* Mehrere Dateien auf einmal (Max 15.12.2026): nur PDFs und Bilder – die werden zu einer PDF zusammengefügt */
  const elioKvMischbar=n=>/^(pdf|bild|heic)$/.test(elioKvArt(elioKvExt(n)))&&elioKvExt(n)!=="svg";
  /* Welche Ziele zur Datei passen – das gleiche Format fällt weg */
  function elioKvZiele(ext){ const L={ bild:["png","jpg","webp","pdf","txt","doc","xlsx","csv"], heic:["jpg","png","pdf","webp","txt","doc","xlsx","csv"],
      pdf:["xlsx","csv","doc","txt","md","png","jpg","seiten"], tab:["xlsx","csv","json","pdf","doc","html","md"], json:["xlsx","csv"],
      txt:["doc","pdf","txt","md","html","xlsx","csv"], wort:["pdf","doc","txt","md","html","xlsx","csv"], post:["pdf","doc","txt","md","html"],
      gaeb:["xlsx","csv","pdf","doc","html","json"], datanorm:["xlsx","csv","json"], sonst:["pdf","doc","txt","md","xlsx","csv"] }[elioKvArt(ext)];
    const gleich={jpeg:"jpg",markdown:"md",htm:"html",text:"txt"}[ext]||ext; return L.filter(z=>z==="seiten"||ELIO_KV_Z[z][1]!==gleich); }
  /* ---- Bausteine: sauberes HTML, Markdown, Tabellen ---- */
  /* Fremdes HTML (aus einer Datei) nie roh einsetzen: keine Skripte, keine Ereignisse, keine fremden Einbettungen */
  function elioKvRein(html){ const d=new DOMParser().parseFromString(String(html||""),"text/html");
    d.querySelectorAll("script,style,link,meta,iframe,object,embed,frame,frameset,form,input,button,select,textarea,base,noscript,svg,math,template,video,audio,source").forEach(n=>n.remove());
    d.querySelectorAll("*").forEach(el=>Array.from(el.attributes).forEach(a=>{ const n=a.name.toLowerCase(), v=String(a.value||"").trim();
      if(n.startsWith("on")||n==="srcset"||(n==="style"&&/expression|url\s*\(|@import/i.test(v))||(/^(href|src|xlink:href|action|formaction|background|poster)$/.test(n)&&!/^(https?:|mailto:|#|data:image\/(png|jpe?g|gif|webp);)/i.test(v))) el.removeAttribute(a.name); }));
    return d.body?d.body.innerHTML:""; }
  const elioKvTxtHtml=t=>String(t||"").replace(/^﻿/,"").replace(/\r/g,"").split(/\n{2,}/).filter(a=>a.trim()).map(a=>"<p>"+esc0(a).replace(/\n/g,"<br>")+"</p>").join("");
  const elioKvMdHtml=t=>typeof elioMdHtml==="function"?elioMdHtml(String(t||"")):elioMd(String(t||""));
  /* HTML → Markdown (oder reiner Text): Überschriften, Absätze, Listen, Tabellen, Code, Zitate */
  function elioKvMd(html,rein){ const d=new DOMParser().parseFromString(`<div>${html||""}</div>`,"text/html").body.firstChild;
    const inl=n=>Array.from(n.childNodes).map(c=>{ if(c.nodeType===3) return c.textContent.replace(/\s+/g," "); if(c.nodeType!==1) return ""; const t=c.tagName, i=inl(c);
      if(t==="BR") return rein?"\n":"  \n"; if(rein) return i;
      if(t==="B"||t==="STRONG") return i.trim()?`**${i.trim()}**`:""; if(t==="I"||t==="EM") return i.trim()?`*${i.trim()}*`:"";
      if(t==="CODE") return "`"+c.textContent+"`"; if(t==="A"&&c.getAttribute("href")) return `[${i.trim()}](${c.getAttribute("href")})`; return i; }).join("");
    const blk=n=>Array.from(n.childNodes).map(c=>{ if(c.nodeType===3) return c.textContent.trim()?c.textContent.trim()+"\n\n":""; if(c.nodeType!==1) return ""; const t=c.tagName;
      if(/^H[1-6]$/.test(t)) return (rein?"":"#".repeat(+t[1])+" ")+inl(c).trim()+"\n\n";
      if(t==="P") return inl(c).trim()+"\n\n";
      if(t==="UL"||t==="OL") return Array.from(c.children).map((li,i)=>(t==="OL"?(i+1)+". ":(rein?"• ":"- "))+inl(li).trim()).join("\n")+"\n\n";
      if(t==="TABLE"){ const R=Array.from(c.querySelectorAll("tr")).map(tr=>Array.from(tr.children).map(td=>inl(td).trim().replace(/\|/g,"\\|"))); if(!R.length) return "";
        if(rein) return R.map(r=>r.join("\t")).join("\n")+"\n\n";
        const n=Math.max(...R.map(r=>r.length)), z=r=>"| "+Array.from({length:n},(_,i)=>r[i]||"").join(" | ")+" |"; return [z(R[0]),"|"+" --- |".repeat(n),...R.slice(1).map(z)].join("\n")+"\n\n"; }
      if(t==="PRE") return (rein?"":"```\n")+c.textContent.replace(/\n$/,"")+(rein?"":"\n```")+"\n\n";
      if(t==="BLOCKQUOTE") return blk(c).trim().split("\n").map(l=>(rein?"":"> ")+l).join("\n")+"\n\n";
      if(t==="HR") return rein?"\n":"---\n\n"; return blk(c); }).join("");
    return blk(d).replace(/\n{3,}/g,"\n\n").trim()+"\n"; }
  /* Tabellen ↔ HTML/CSV/JSON. Blatt = {name, zeilen:[[…]]}, erste Zeile = Spaltenköpfe */
  const elioKvZelle=v=>v==null?"":typeof v==="number"?String(v).replace(".",","):String(v);
  function elioKvTabHtml(B){ return B.map(b=>{ const Z=b.zeilen||[]; if(!Z.length) return "";
      return (B.length>1?`<h2>${esc0(b.name)}</h2>`:"")+`<table><thead><tr>${(Z[0]||[]).map(c=>`<th>${esc0(elioKvZelle(c))}</th>`).join("")}</tr></thead><tbody>${Z.slice(1).map(z=>`<tr>${z.map(c=>`<td>${esc0(elioKvZelle(c))}</td>`).join("")}</tr>`).join("")}</tbody></table>`; }).join(""); }
  function elioKvHtmlTab(html){ const d=new DOMParser().parseFromString(`<div>${html||""}</div>`,"text/html"), T=Array.from(d.querySelectorAll("table"));
    if(T.length) return T.map((t,i)=>({name:"Tabelle"+(i+1),zeilen:Array.from(t.querySelectorAll("tr")).map(tr=>Array.from(tr.children).map(td=>(td.textContent||"").replace(/\s+/g," ").trim()))}));
    const L=elioKvMd(html,true).split("\n").map(l=>l.trim()).filter(Boolean); return L.length?[{name:"Tabelle1",zeilen:L.map(l=>l.split("\t"))}]:null; }
  function elioKvCsv(Z){ const q=s=>/[;"\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; return "﻿"+(Z||[]).map(z=>z.map(c=>q(elioKvZelle(c))).join(";")).join("\r\n"); }
  function elioKvJson(B){ const o=b=>{ const Z=b.zeilen||[], K=(Z[0]||[]).map((k,i)=>String(k==null||k===""?"Spalte "+(i+1):k));
      return Z.slice(1).filter(z=>z.some(c=>c!==""&&c!=null)).map(z=>Object.fromEntries(K.map((k,i)=>[k,z[i]==null?"":z[i]]))); };
    return JSON.stringify(B.length===1?o(B[0]):Object.fromEntries(B.map(b=>[b.name,o(b)])),null,2); }
  function elioKvJsonTab(text){ let j; try{ j=JSON.parse(String(text||"").replace(/^﻿/,"")); }catch(e){ return null; }
    const blatt=(name,a)=>{ if(!Array.isArray(a)||!a.length) return null;
      if(a.every(Array.isArray)) return {name,zeilen:a.map(z=>z.map(c=>c==null?"":typeof c==="object"?JSON.stringify(c):c))};
      if(!a.every(x=>x&&typeof x==="object"&&!Array.isArray(x))) return null; const K=[]; a.forEach(x=>Object.keys(x).forEach(k=>{ if(!K.includes(k)) K.push(k); }));
      return {name,zeilen:[K,...a.map(x=>K.map(k=>x[k]==null?"":typeof x[k]==="object"?JSON.stringify(x[k]):x[k]))]}; };
    if(Array.isArray(j)){ const b=blatt("Tabelle1",j); return b?[b]:null; }
    if(j&&typeof j==="object"){ const B=Object.entries(j).map(([k,v])=>blatt(String(k).slice(0,31),v)).filter(Boolean); return B.length?B:null; } return null; }
  /* Tabelle für den Rechenkern (Excel schreiben wie im Tabellen-Werkzeug) – nur im Speicher, wird nicht gespeichert */
  const elioKvTabRec=(B,titel)=>({id:"kv"+Date.now().toString(36),art:"tabelle",titel,inhalt:{blaetter:B.map(b=>({name:String(b.name||"Tabelle1").slice(0,31),zeilen:(b.zeilen||[]).slice(0,5000).map(z=>z.map(elioKvZelle))}))}});
  const elioKvBlob=(t,typ)=>new Blob([t],{type:typ});
  /* Ergebnis aus Blättern: gibt einen oder mehrere Einträge {name, blob|aktion, info} */
  function elioKvAusTabellen(B,z,basis){ B=(B||[]).filter(b=>(b.zeilen||[]).length); if(!B.length) return null; const n=B.reduce((s,b)=>s+b.zeilen.length,0), info=`${n} Zeilen${B.length>1?" · "+B.length+" Blätter":""}`;
    if(z==="xlsx"){ const rec=elioKvTabRec(B,basis); return {name:basis+".xlsx",aktion:()=>elioTbXlsxLaden(rec),info:"Excel · "+info}; }
    if(z==="csv") return B.map(b=>({name:basis+(B.length>1?" – "+b.name:"")+".csv",blob:elioKvBlob(elioKvCsv(b.zeilen),"text/csv;charset=utf-8"),info:`CSV · ${b.zeilen.length} Zeilen`}));
    if(z==="json") return {name:basis+".json",blob:elioKvBlob(elioKvJson(B),"application/json"),info:"JSON · "+info};
    return elioKvAusHtml(elioKvTabHtml(B),z,basis); }
  /* Ergebnis aus HTML (Text, Markdown, Dokument von Elio) */
  function elioKvAusHtml(html,z,basis){ const rec={id:"kv",titel:basis,inhalt:{html}};
    if(z==="doc") return {name:basis+".docx",blob:elioKvDocxBlob(html,basis),info:"Word"};
    if(z==="pdf") return {name:basis+".pdf",aktion:()=>elioDkPdf(rec),druck:true,info:"PDF · über „Drucken“ als PDF speichern"};
    if(z==="html") return {name:basis+".html",blob:elioKvBlob(`<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc0(basis)}</title><style>body{font:16px/1.55 system-ui,sans-serif;max-width:860px;margin:32px auto;padding:0 20px;color:#1b1b1f}table{border-collapse:collapse}th,td{border:1px solid #ccd;padding:4px 8px;text-align:left}th{background:#eef1f5}</style></head><body>${html}</body></html>`,"text/html;charset=utf-8"),info:"HTML"};
    if(z==="md") return {name:basis+".md",blob:elioKvBlob(elioKvMd(html),"text/markdown;charset=utf-8"),info:"Markdown"};
    if(z==="txt") return {name:basis+".txt",blob:elioKvBlob("﻿"+elioKvMd(html,true),"text/plain;charset=utf-8"),info:"Text"};
    if(z==="xlsx"||z==="csv"||z==="json"){ const B=elioKvHtmlTab(html); return B?elioKvAusTabellen(B,z,basis):null; } return null; }
  /* ---- Bilder: Canvas; PDF aus JPEG selbst geschrieben (eine Seite A4, Bild eingepasst) ---- */
  function elioKvPdfJpeg(jpg,w,h){ const quer=w>h, pw=quer?841.89:595.28, ph=quer?595.28:841.89, m=28, s=Math.min((pw-2*m)/w,(ph-2*m)/h), dw=w*s, dh=h*s, x=(pw-dw)/2, y=(ph-dh)/2, f=v=>v.toFixed(2);
    const enc=new TextEncoder(), T=[], off=[]; let len=0; const add=b=>{ const u=typeof b==="string"?enc.encode(b):b; T.push(u); len+=u.length; }, obj=(n,s)=>{ off[n]=len; add(`${n} 0 obj\n${s}\nendobj\n`); };
    add("%PDF-1.4\n"); obj(1,"<< /Type /Catalog /Pages 2 0 R >>"); obj(2,"<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    obj(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(pw)} ${f(ph)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
    off[4]=len; add(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); add(jpg); add("\nendstream\nendobj\n");
    const c=`q ${f(dw)} 0 0 ${f(dh)} ${f(x)} ${f(y)} cm /Im0 Do Q`; obj(5,`<< /Length ${c.length} >>\nstream\n${c}\nendstream`);
    const xr=len; add(`xref\n0 6\n0000000000 65535 f \n${[1,2,3,4,5].map(n=>String(off[n]).padStart(10,"0")+" 00000 n \n").join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`);
    return new Blob(T,{type:"application/pdf"}); }
  const elioKvCanvasBlob=(c,typ,q)=>new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error("Bild")),typ,q));
  async function elioKvBild(f,z,basis){ const u=URL.createObjectURL(f);
    try{ const im=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>rej(new Error("Bild")); i.src=u; });
      let w=im.naturalWidth||1024, h=im.naturalHeight||1024; const s=Math.min(1,8000/Math.max(w,h)); w=Math.max(1,Math.round(w*s)); h=Math.max(1,Math.round(h*s));
      const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); if(z==="jpg"||z==="pdf"){ x.fillStyle="#fff"; x.fillRect(0,0,w,h); } x.drawImage(im,0,0,w,h);
      const b=await elioKvCanvasBlob(c,z==="png"?"image/png":z==="webp"?"image/webp":"image/jpeg",0.92);
      if(z==="pdf") return {name:basis+".pdf",blob:elioKvPdfJpeg(new Uint8Array(await b.arrayBuffer()),w,h),info:"PDF · 1 Seite"};
      return {name:basis+"."+z,blob:b,info:`${ELIO_KV_Z[z][0]} · ${w} × ${h} px`}; }
    finally{ URL.revokeObjectURL(u); } }
  /* ---- PDF: Seiten als Bilder, Text auslesen (Scan ohne Text → Elio) ---- */
  async function elioKvPdfDok(f){ const lib=await elioPdfLib(); return lib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise; }
  async function elioKvPdfBilder(f,z,basis){ const pdf=await elioKvPdfDok(f), n=Math.min(pdf.numPages,60), D=[], typ=z==="png"?"image/png":"image/jpeg";
    for(let i=1;i<=n;i++){ const p=await pdf.getPage(i), v=p.getViewport({scale:2}), c=document.createElement("canvas"); c.width=Math.ceil(v.width); c.height=Math.ceil(v.height);
      const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); await p.render({canvasContext:x,viewport:v}).promise;
      D.push([`${basis}${n>1?" – Seite "+i:""}.${z}`,new Uint8Array(await (await elioKvCanvasBlob(c,typ,0.9)).arrayBuffer())]); }
    if(D.length===1) return {name:D[0][0],blob:new Blob([D[0][1]],{type:typ}),info:`${ELIO_KV_Z[z][0]} · 1 Seite`};
    return {name:`${basis} – Seiten als ${ELIO_KV_Z[z][0]}.zip`,blob:new Blob([elioZip(D)],{type:"application/zip"}),info:`ZIP · ${D.length} Bilder${pdf.numPages>n?" (die ersten "+n+" Seiten)":""}`}; }
  async function elioKvPdfText(f,basis){ const pdf=await elioKvPdfDok(f), T=[];
    for(let i=1;i<=pdf.numPages;i++){ const c=await (await pdf.getPage(i)).getTextContent(); T.push(c.items.map(it=>(it.str||"")+(it.hasEOL?"\n":" ")).join("").replace(/[ \t]+/g," ").replace(/ ?\n ?/g,"\n").trim()); }
    const t=T.join("\n\n"); if(t.replace(/\s/g,"").length<20) return null;
    return {name:basis+".txt",blob:elioKvBlob("﻿"+t,"text/plain;charset=utf-8"),info:`Text · ${pdf.numPages} ${pdf.numPages===1?"Seite":"Seiten"}`}; }
  async function elioKvTabLesen(f,ext){ if(ext==="csv"||ext==="tsv") return [{name:"Tabelle1",zeilen:elioTbCsvZeilen(await f.text(),ext)}];
    if(ext==="xls"||ext==="ods"){ let X; try{ X=await elioDfXlsLib(); }catch(e){ throw elioKvLokalFehler("Der Tabellen-Leser konnte nicht geladen werden – Internet prüfen."); }
      const wb=X.read(new Uint8Array(await f.arrayBuffer()),{type:"array",cellDates:true}), d=c=>c instanceof Date?c.toLocaleDateString("de-DE"):c;
      return wb.SheetNames.map(n=>({name:n,zeilen:X.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:""}).map(z=>z.map(d))})); }
    return ((await elioXlsx(f))||[]).map(s=>({name:s.name||"Tabelle",zeilen:(s.rows||[]).map(z=>z.map(c=>c==null?"":c))})); }
  /* Was der Browser selbst kann – sonst null (dann macht es Elio) */
  async function elioKvLokal(f,ext,z,basis){ const a=elioKvArt(ext), tab=/^(xlsx|csv|json)$/.test(z);
    if(a==="bild"&&/^(png|jpg|webp|pdf)$/.test(z)) return elioKvBild(f,z,basis);
    if(a==="pdf"&&(z==="png"||z==="jpg")) return elioKvPdfBilder(f,z,basis);
    if(a==="pdf"&&z==="seiten") return elioKvPdfTeilen(f,basis);
    /* Word → PDF mit dem Layout aus Word (Ränder, Schriften, Kopf-/Fußzeile, Bilder) – kein Adobe, keine KI */
    if(a==="wort"&&z==="pdf"&&/^(docx|docm|dotx)$/.test(ext)){ await elioKvWordLibs();
      return {name:basis+".pdf",aktion:()=>elioKvWordDruck(f,basis).catch(e=>{ if(typeof toast==="function") toast((e&&e.message)||"Hat nicht geklappt."); }),druck:true,info:"PDF · wie in Word · über „Drucken“ als PDF speichern"}; }
    /* Was Elio ohnehin lesen kann (Word, OpenOffice, E-Mail, Kontakt): direkt umwandeln. Tabellen nur, wenn wirklich welche drin sind – sonst macht es Elio */
    if(a==="wort"||a==="post"){ const x=await elioDfLesen(f,ext); if(!x||x.gesperrt||!x.lesen||/^_\(kein Text/.test(x.lesen)) return null;
      const html=elioKvMdHtml(x.lesen); if(tab&&!/<table/i.test(html)) return null; return elioKvAusHtml(html,z,basis); }
    if(a==="gaeb"){ const B=elioKvGaebBlaetter(new Uint8Array(await f.arrayBuffer())); if(!B) throw elioKvLokalFehler("In dieser GAEB-Datei stehen keine Positionen."); return elioKvAusTabellen(B,z,basis); }
    if(a==="datanorm"){ const B=elioKvDatanormBlaetter(new Uint8Array(await f.arrayBuffer())); if(!B) throw elioKvLokalFehler("In der Datei stehen keine Artikel (A-Sätze) – ist das eine DATANORM-Datei?"); return elioKvAusTabellen(B,z,basis); }
    if(a==="pdf"&&z==="txt") return elioKvPdfText(f,basis);
    if(a==="tab") return elioKvAusTabellen(await elioKvTabLesen(f,ext),z,basis);
    if(a==="json"){ const B=elioKvJsonTab(await f.text()); return B?elioKvAusTabellen(B,z,basis):null; }
    if(a==="txt"&&!/^(xlsx|csv|json)$/.test(z)){ if(f.size>15*1024*1024) return null; const t=await f.text();
      return elioKvAusHtml(/^html?$/.test(ext)?elioKvRein(t):/^(md|markdown)$/.test(ext)?elioKvMdHtml(t):elioKvTxtHtml(t),z,basis); }
    return null; }
  /* ---- Elio im Hintergrund (nicht im Chat): eigene Anfrage, eigenes Ergebnis ---- */
  function elioKvInhalt(anh,bild,text){ const c=[], b64=u=>/^data:(.*?);base64,(.*)$/.exec(String(u||""));
    if(anh&&bild){ const m=b64(anh); if(m) c.push({type:"image",source:{type:"base64",media_type:m[1],data:m[2]}}); }
    else if(anh){ if(anh.b64&&anh.media==="application/pdf") c.push({type:"document",source:{type:"base64",media_type:"application/pdf",data:anh.b64}});
      (anh.pdfs||[]).slice(0,5).forEach(p=>c.push({type:"document",source:{type:"base64",media_type:"application/pdf",data:p.b64},title:p.name}));
      (anh.bilder||[]).slice(0,6).forEach(u=>{ const m=b64(u); if(m) c.push({type:"image",source:{type:"base64",media_type:m[1],data:m[2]}}); }); }
    const dt=anh&&!bild&&(anh.text||anh.lesen)?`\n\n--- Datei: ${anh.name}${anh.art?" ("+anh.art+")":""} ---\n${anh.text||anh.lesen}`:"";
    c.push({type:"text",text:text+dt}); return c; }
  /* Werkzeuge im Konverter: Anleitungen lesen, genau EINE Ausgabe anlegen (ohne Chat, nicht geöffnet) und nur diese ändern */
  function elioKvWerkzeug(n,inp,job){
    if(n==="anleitung_lesen") return elioSkillLesen(inp);
    if(n==="ausgabe_erstellen"){ if(job.aid) return {fehler:"Ist schon angelegt – ändere sie mit ausgabe_aendern, id "+job.aid};
      if(!elioModulVon(inp.art)) return {fehler:"Unbekannte Art"};
      const rec={id:elioAusNeuId(),art:inp.art,titel:String(inp.titel||"").trim()||job.basis,chatId:null,erstellt:Date.now(),inhalt:elioAusInhaltAus(inp.art,inp,null)};
      elioAusSpeichern(rec,"elio"); job.aid=rec.id; if(job.angelegt) job.angelegt(); return {ok:true,id:rec.id}; }
    if(n==="ausgabe_aendern"){ if(!job.aid||inp.id!==job.aid) return {fehler:"Hier darf nur die Ausgabe "+(job.aid||"")+" geändert werden"};
      /* wie ausgabe_aendern im Kern, aber ohne den Reiter zu öffnen – der Konverter bleibt vorne */
      const x=elioAusGet(inp.id), m=x&&elioModulVon(x.art); if(!x||!m) return {fehler:"Diese Ausgabe gibt es nicht mehr"};
      if(m.vorAenderung) m.vorAenderung(x); const vorher=elioAusStandJson(x); let neu=x.inhalt;
      if(m.elio.hat(inp)) neu=elioAusInhaltAus(x.art,inp,x.inhalt);
      else if(m.elio.nachtrag){ const y={...x,inhalt:JSON.parse(JSON.stringify(x.inhalt||{}))}; const f=m.elio.nachtrag(y,inp); if(f&&f.fehler) return {fehler:f.fehler}; neu=y.inhalt; }
      const titel=inp.titel?String(inp.titel).trim()||x.titel:x.titel;
      if(JSON.stringify({titel,inhalt:neu})===vorher) return {ok:true,id:x.id,hinweis:"Nichts geändert – prüfe die Felder"};
      elioAusVerMerken(x,vorher,x.von,x.standZeit||x.erstellt); x.titel=titel; x.inhalt=neu; elioAusSpeichern(x,"elio");
      const s=document.querySelector("#elio-seite .elio-sinhalt"); if(s&&ELIO._ausAkt===x.id){ s.dataset.mount=""; elioSeiteFill(); }
      return {ok:true,id:x.id}; }
    return {fehler:"Dieses Werkzeug gibt es im Konverter nicht"}; }
  async function elioKvKi(job,content,auftrag,signal){
    if(ELIO.modell!=="claude"&&ELIO.modell!=="lokal") throw {message:"Für diese Umwandlung braucht Elio im Moment Claude als Modell (Modell-Menü unten im Chat) – nexilo ist noch nicht angebunden."};
    const an=elioAnschluss(); if(an==="claude"&&!elioClaudeKey()) throw {message:"Für diese Umwandlung braucht Elio einen Claude-Key – im Modell-Menü über das Schlüsselsymbol neben „Claude“."};
    if(ELIO._abbr&&ELIO._abbr.signal.aborted&&!ELIO.denkt) ELIO._abbr=null;   /* ein früheres „Stopp“ im Chat soll den Konverter nicht blockieren */
    const sk=elioSkillsAktiv().length>0, tools=[...(sk?[ELIO_SKILL_TOOL]:[]),...ELIO_AUS_TOOLS];
    const system=`Du bist ${NAME}, der interne Assistent von Elektro Irrgang. Du arbeitest im Konverter: Der Mitarbeiter bekommt nur die fertige Datei, deine Textantwort sieht er höchstens als kurze Zeile. Antworte auf Deutsch.`+auftrag+(sk?elioSkillSystem():"");
    const messages=[{role:"user",content}]; let text="";
    for(let runde=0;runde<8;runde++){ if(signal&&signal.aborted) throw {abbruch:true,message:"Abgebrochen"}; let R=await elioModellRuf(an,{system,messages,tools,max_tokens:an==="claude"?32000:16000,signal});
      if(R.stop==="max_tokens"&&an==="claude"){ try{ R=await elioModellRuf(an,{system,messages,tools,max_tokens:64000,signal}); }catch(e){ if(e&&e.abbruch) throw e; } }
      const C=R.inhalt||[]; text+=C.filter(b=>b.type==="text").map(b=>b.text).join("");
      if(R.stop!=="tool_use") break;
      messages.push({role:"assistant",content:C});
      messages.push({role:"user",content:C.filter(b=>b.type==="tool_use").map(b=>{ let out; try{ out=elioKvWerkzeug(b.name,b.input||{},job); }catch(e){ out={fehler:String(e&&e.message||e)}; }
        return {type:"tool_result",tool_use_id:b.id,content:JSON.stringify(out)}; })}); }
    return text.replace(/\[\[reaktion:[^\]]*\]\]\s*/g,"").trim(); }
  const elioKvRegeln=" Übernimm den Inhalt vollständig und originalgetreu (alle Zeilen, Spalten und Texte, Zahlen genau so), lass nichts weg und erfinde nichts; Unleserliches markierst du mit [?]. Normen nur sinngemäß, nie wörtlich.";
  async function elioKvElio(K,f,ext,z,basis){
    if(/^(png|jpg|webp|seiten)$/.test(z)) throw {message:"Diese Umwandlung geht leider nicht."};
    const bild=ELIO_KV_BILD.test(ext)&&ext!=="svg"; let anh=null;
    try{ anh=bild?await elioBildAufnehmen(f):await elioDateiAufnehmen(f); }catch(e){ anh=null; }
    if(!anh) throw {message:"Die Datei konnte nicht gelesen werden."};
    if(!bild&&anh.gesperrt) throw {message:"Die Datei ist mit einem Passwort geschützt. Häng sie im Chat an, dort kannst du das Passwort eingeben."};
    if(!bild&&!anh.b64&&anh.text==null&&!anh.lesen&&!(anh.bilder&&anh.bilder.length)) throw {message:anh.hinweis||"Diese Datei kann Elio (noch) nicht lesen."};
    const art=/^(xlsx|csv|json)$/.test(z)?"tabelle":"dokument", job={name:f.name,basis,aid:null};
    elioKvSchritt(K,1); job.angelegt=()=>elioKvSchritt(K,2);
    const auftrag=`\n\nAUFTRAG: Wandle die angehängte Datei „${f.name}“ in ${ELIO_KV_Z[z][0]} (.${ELIO_KV_Z[z][1]}) um. Lege das Ergebnis genau einmal mit ausgabe_erstellen als ${art} an, Titel „${basis}“ – der Konverter macht daraus die Datei.`+elioKvRegeln+(art==="tabelle"?" Spaltenköpfe in die erste Zeile.":" Überschriften, Listen und Tabellen wie im Original.")+" Danach nur ein kurzer Satz, was drin ist.";
    await elioKvKi(job,elioKvInhalt(anh,bild,`Bitte „${f.name}“ in ${ELIO_KV_Z[z][0]} umwandeln.`),auftrag,K.abbr&&K.abbr.signal);
    if(!job.aid) throw {message:"Elio hat keine Datei erstellt – bitte noch einmal versuchen."};
    ELIO_KV_ANH[job.aid]={anh,bild,name:f.name}; const x=elioAusGet(job.aid);
    return {name:((x&&x.titel)||basis)+"."+ELIO_KV_Z[z][1],aid:job.aid,druck:z==="pdf",info:"Von Elio erstellt"+(z==="pdf"?" · über „Drucken“ als PDF speichern":"")}; }
  /* „Elio fragen“ am Ergebnis: Elio ändert genau diese Datei, im Hintergrund */
  async function elioKvFragen(e,frage){ const x=elioAusGet(e.aid); if(!x) throw {message:"Diese Datei gibt es nicht mehr."};
    const m=elioModulVon(x.art), A=ELIO_KV_ANH[e.aid], job={name:A?A.name:e.name,basis:x.titel,aid:x.id};
    const auftrag=`\n\nAUFTRAG: Im Konverter liegt die Ausgabe ${x.id} („${x.titel}“, ${m?m.name:x.art})${A?`, umgewandelt aus der angehängten Datei „${A.name}“`:""}. Ändere sie mit ausgabe_aendern (id ${x.id}) genau so, wie der Mitarbeiter es verlangt – sonst nichts.`+elioKvRegeln+` Danach nur ein kurzer Satz, was du geändert hast.\n\nAktueller Stand:\n${m?m.elio.kurz(x):""}`;
    return elioKvKi(job,elioKvInhalt(A?A.anh:null,A?A.bild:false,frage),auftrag); }
  /* ---- Ablauf ---- */
  function elioKvZeig(K){ K=K||ELIO_KV; const r=(ELIO.reiter||[]).find(x=>x.typ==="konv"&&(x.key||"konv")===K.key); if(r) r.erg=K.erg.filter(e=>e.aid).map(({name,aid,ziel,info,druck,z,chat})=>({name,aid,ziel,info,druck,z,chat}));
    const a=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(a&&a.typ==="konv"&&(a.key||"konv")===K.key){ const s=document.getElementById("elio-kv"), y=s?s.scrollTop:0; elioSeiteFill(); const n=document.getElementById("elio-kv"); if(n) n.scrollTop=y; } }
  const elioKvZieleK=K=>!K.f?[]:K.fs.length>1?["pdf"]:elioKvZiele(elioKvExt(K.f.name));
  /* Datei(en) übernehmen. dazu = an die Liste anhängen („Weitere Datei“). Mehrere gehen nur mit PDFs und Bildern → eine PDF */
  function elioKvDatei(list,dazu){ const K=ELIO_KV; list=Array.from(list||[]).filter(Boolean); if(!list.length||K.lauf) return; K.st=null;
    let fs=dazu&&K.f?K.fs.concat(list):list;
    if(fs.length>1&&!fs.every(f=>elioKvMischbar(f.name))){
      if(dazu){ K.st={art:"fehler",text:"Zusammenfügen geht nur mit PDFs und Bildern."}; elioKvZeig(K); return; }
      fs=[fs[0]]; K.st={art:"info",text:"Mehrere Dateien auf einmal gehen nur mit PDFs und Bildern – die werden zu einer PDF. Genommen wurde die erste Datei."}; }
    K.fs=fs.slice(0,60); K.f=K.fs[0]; const Z=elioKvZieleK(K); if(!Z.includes(K.ziel)) K.ziel=K.fs.length>1?"pdf":""; elioKvZeig(K); }
  function elioKvDateiWeg(i){ const K=ELIO_KV; if(K.lauf) return; K.fs.splice(i,1); K.f=K.fs[0]||null; K.st=null; if(!K.f) K.ziel=""; else if(!elioKvZieleK(K).includes(K.ziel)) K.ziel=""; elioKvZeig(K); }
  /* Schritte beim Umwandeln mit Elio (Max 15.12.2026): was wirklich passiert, mit mitlaufender Zeit – statt einer Minute „Elio liest die Datei …“ */
  function elioKvSchrittListe(z){ const t=/^(xlsx|csv|json)$/.test(z)?"die Tabelle":"das Dokument", F=ELIO_KV_Z[z][0];
    return [{t:"Datei wird gelesen",f:"Datei gelesen"},{t:"Elio baut "+t,f:"Elio hat "+t+" gebaut"},{t:F+"-Datei wird erstellt",f:F+"-Datei erstellt"}]; }
  function elioKvSchritt(K,i){ const S=K.schr; if(!S) return; const j=performance.now(); S.forEach((x,k)=>{ if(k<i&&!x.e){ x.s=x.s||j; x.e=j; } }); if(S[i]&&!S[i].s) S[i].s=j; elioKvZeig(K); }
  const elioKvDauer=x=>{ const ms=(x.e||performance.now())-x.s; return ms<1000?"":Math.round(ms/1000)+" s"; };
  function elioKvUhr(K){ if(ELIO_KV!==K) return; document.querySelectorAll("#elio-kv [data-kvs]").forEach(el=>{ const x=K.schr&&K.schr[+el.dataset.kvs]; if(x&&x.s){ const t=elioKvDauer(x); if(el.textContent!==t) el.textContent=t; } }); }
  function elioKvSchrHTML(K){ const S=K.schr; if(!S) return "";
    return `<ul class="elio-kvschr">${S.map((x,i)=>{ const st=x.e?"ok":x.s?"akt":"zu"; return `<li class="${st}"><i class="elio-kvp"></i><span>${esc0(x.e?x.f:x.t)}</span><small data-kvs="${i}">${x.s?elioKvDauer(x):""}</small></li>`; }).join("")}</ul>`; }
  async function elioKvLos(){ const K=ELIO_KV; if(!K.f||!K.ziel||K.lauf) return;
    const F=K.fs.length>1?K.fs.slice():null, z=K.ziel; let f=K.f, ext=elioKvExt(f.name); const basis=(String(f.name).replace(/\.[^.]+$/,"")||"Datei")+(F?" – zusammengefügt":"");
    K.lauf=true; K.st=null; K.abgebrochen=false; K.schr=null; try{ K.abbr=new AbortController(); }catch(e){ K.abbr=null; }
    elioKvAnimStart(K,f.name,"x."+ELIO_KV_Z[z][1]); elioDotSag("Konverter"); elioKvZeig(K);
    clearInterval(K.uhr); K.uhr=setInterval(()=>elioKvUhr(K),1000);
    let r=null, fehler=null;
    try{ if(F) r=await elioKvPdfZusammen(F,basis);
      else { if(ext==="heic"||ext==="heif"){ f=await elioKvHeicDatei(f); ext="jpg"; } r=await elioKvLokal(f,ext,z,basis); } }
    catch(e){ if(e&&e.lokal) fehler=e.message; else { console.warn("Konverter",e); r=null; if(F) fehler="Zusammenfügen hat nicht geklappt."; } }
    if(!r&&!fehler&&!K.abgebrochen){ K.schr=elioKvSchrittListe(z); K.schr[0].s=K.anim?K.anim.t0:performance.now(); if(K.anim) K.anim.text=""; elioKvZeig(K);
      try{ r=await elioKvElio(K,f,ext,z,basis); }catch(e){ fehler=(e&&e.message)||"Hat nicht geklappt."; } }
    if(K.abgebrochen){ clearInterval(K.uhr); K.lauf=false; K.anim=null; K.schr=null; K.st={art:"info",text:"Abgebrochen."}; elioDotSag("Abgebrochen",1600); elioKvZeig(K); return; }
    if(fehler){ clearInterval(K.uhr); K.lauf=false; K.anim=null; K.schr=null; K.st={art:"fehler",text:fehler}; elioDotSag("Hat nicht geklappt",2600); elioKvZeig(K); return; }
    if(K.schr) elioKvSchritt(K,3);
    elioKvAnimFertig(K,[].concat(r).map(e=>({...e,ziel:z,z:Date.now()}))); }
  function elioKvAbbrechen(){ const K=ELIO_KV; if(!K.lauf||K.abgebrochen) return; K.abgebrochen=true; try{ K.abbr&&K.abbr.abort(); }catch(e){} elioKvZeig(K); }
  function elioKvAbschluss(K,E){ clearInterval(K.uhr); E.slice().reverse().forEach(e=>K.erg.unshift(e)); K.lauf=false; K.anim=null; K.schr=null; elioDotSag("Fertig",1800); elioKvZeig(K); }
  /* ---- Animation C2b (Max 13.12.2026): Balken liest (runter langsam, hoch zügig), beim letzten Hochfahren taucht das Ziel
     unter dem Balken auf, dann hebt sich die neue Datei kurz an und der Name erscheint. Läuft per requestAnimationFrame über den
     Zustand in ELIO_KV.anim – überlebt so auch ein Neuzeichnen des Seitenbereichs. „Animationen reduzieren“: nur der schlichte Fortschritt. */
  const ELIO_KV_A={H:84,OBEN:6,UNTEN:78,RUNTER:1700,HOCH:900,ZEIGEN:1600,HEBEN:550,AB:600,HALT:1500};
  const elioKvWeich=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  function elioKvAnimStart(K,von,nach){ K.anim={von,nach,t0:performance.now(),phase:"lesen",text:"Wird umgewandelt …"}; if(!elioRuhig()) requestAnimationFrame(t=>elioKvTick(K,t)); }
  function elioKvAnimFertig(K,E){ const A=K.anim; if(!A||elioRuhig()){ elioKvAbschluss(K,E); return; }
    const a=ELIO_KV_A, T=a.RUNTER+a.HOCH, jetzt=performance.now(), e=(jetzt-A.t0)%T, n=Math.floor((jetzt-A.t0)/T);
    A.erg=E; A.umschalt=A.t0+(e<a.RUNTER?n:n+1)*T+a.RUNTER; }   /* erst, wenn der Balken das nächste Mal unten ist */
  function elioKvTick(K,now){ const A=K.anim; if(!A) return; const a=ELIO_KV_A; let y, enthuell=null, kl="";
    if(A.phase==="lesen"&&A.umschalt&&now>=A.umschalt){ A.phase="zeigen"; A.tz=A.umschalt; }
    if(A.phase==="lesen"){ const e=(now-A.t0)%(a.RUNTER+a.HOCH); y=e<a.RUNTER?a.OBEN+(a.UNTEN-a.OBEN)*elioKvWeich(e/a.RUNTER):a.UNTEN-(a.UNTEN-a.OBEN)*elioKvWeich((e-a.RUNTER)/a.HOCH); }
    else if(A.phase==="zeigen"){ const d=Math.min(1,(now-A.tz)/a.ZEIGEN); y=a.UNTEN-(a.UNTEN-a.OBEN+4)*elioKvWeich(d); enthuell=y; if(d>=1){ A.phase="heben"; A.th=now; } }
    if(A.phase==="heben"){ const d=now-A.th; enthuell=-1; kl=d<a.HEBEN?"an":"an ab"; if(d>=a.HEBEN+a.AB+a.HALT){ elioKvAbschluss(K,A.erg); return; } }
    const el=ELIO_KV===K?document.getElementById("elio-kvanim"):null;   /* anderer Konverter offen: weiterrechnen, nicht zeichnen */
    if(el){ const l=el.querySelector(".elio-kvalin"), p=el.querySelector(".elio-kvaq"), x=el.querySelector(".elio-kvaz"), s=el.querySelector(".elio-kvast");
      el.classList.toggle("an",/an/.test(kl)); el.classList.toggle("ab",/ab/.test(kl));
      if(l){ l.style.opacity=enthuell===-1?0:1; if(y!=null) l.style.top=y+"px"; }
      if(enthuell==null){ p.style.clipPath="inset(0 0 0 0)"; x.style.clipPath="inset(100% 0 0 0)"; }
      else if(enthuell===-1){ p.style.clipPath="inset(0 0 100% 0)"; x.style.clipPath="inset(0 0 0 0)"; }
      else { p.style.clipPath=`inset(0 0 ${Math.max(0,a.H-enthuell)}px 0)`; x.style.clipPath=`inset(${Math.max(0,enthuell)}px 0 0 0)`; }
      if(s){ const t=A.phase==="lesen"?A.text:A.phase==="heben"&&kl==="an ab"?(A.erg&&A.erg[0]&&A.erg[0].name)||"":""; if(s.textContent!==t){ s.textContent=t; s.classList.toggle("name",A.phase==="heben"); } } }
    requestAnimationFrame(t=>elioKvTick(K,t)); }
  function elioKvAnimHTML(K){ const A=K.anim; if(!A) return "";
    if(elioRuhig()) return `<div class="elio-kvlauf">${K.schr?"":`<div class="elio-kvanim ruhig" id="elio-kvanim"><span class="elio-kvst"><i class="elio-kvdreh"></i>${esc0(A.text)}</span></div>`}${elioKvSchrHTML(K)}</div>`;
    const q=elioDateiTyp(A.von), z=elioDateiTyp(A.nach);
    return `<div class="elio-kvanim" id="elio-kvanim"><span class="elio-kvasch"></span><span class="elio-kvadoc"><span class="elio-kvaq" style="color:${q.farbe}">${q.svg}</span><span class="elio-kvaz" style="color:${z.farbe};clip-path:inset(100% 0 0 0)">${z.svg}</span><i class="elio-kvalin"></i></span><span class="elio-kvast">${esc0(A.text)}</span></div>`.replace('<div class="elio-kvanim"','<div class="elio-kvlauf"><div class="elio-kvanim"')+elioKvSchrHTML(K)+`</div>`; }
  /* Ergebnis von Elio im Zielformat herunterladen */
  function elioKvAusDatei(e){ const x=elioAusGet(e.aid); if(!x){ if(typeof toast==="function") toast("Diese Datei gibt es nicht mehr."); return null; }
    if(x.art==="tabelle"){ if(e.ziel==="xlsx") return {aktion:()=>elioTbXlsxLaden(x)}; if(e.ziel==="csv") return {aktion:()=>elioTbCsv(x)};
      return [].concat(elioKvAusTabellen(elioTbMappe(x).blaetter.map(b=>({name:b.name,zeilen:b.zeilen||[]})),e.ziel,x.titel)||[])[0]||null; }
    return [].concat(elioKvAusHtml((x.inhalt&&x.inhalt.html)||"",e.ziel,x.titel)||[])[0]||null; }
  function elioKvLaden(e){ const r=e.blob||e.aktion?e:e.aid?elioKvAusDatei(e):null; if(!r){ if(e.aid&&typeof toast==="function") toast("In diesem Format geht es leider nicht."); return; }
    if(r.blob) elioDownload(r.blob,e.name); else if(r.aktion) r.aktion(); }
  /* Datei als Blob holen (für „Zum Chat hinzufügen“): Herunterladen abfangen */
  function elioKvHolBlob(e){ if(e.blob) return Promise.resolve(e.blob); const r=e.aktion?e:e.aid?elioKvAusDatei(e):null; if(!r||e.druck) return Promise.resolve(null); if(r.blob) return Promise.resolve(r.blob);
    return new Promise(res=>{ const t=setTimeout(()=>{ ELIO._dlFang=null; res(null); },15000); ELIO._dlFang=b=>{ clearTimeout(t); res(b); }; try{ r.aktion(); }catch(_){ clearTimeout(t); ELIO._dlFang=null; res(null); } }); }
  /* Ansehen (Max 14.12.2026): jede fertige Datei direkt rechts im Seitenbereich öffnen, ohne Herunterladen und wieder Hinzufügen.
     Elios Ergebnis als Tabelle/Dokument, alles andere im Datei- bzw. Bild-Reiter wie ein Anhang. */
  async function elioKvAnsehen(e){ if(e.aid){ elioAusOeffnen(e.aid); return; }
    const b=await elioKvHolBlob(e); if(!b){ if(typeof toast==="function") toast("Für diese Datei gibt es keine Vorschau."); return; }
    const key="kv-"+(e.z||0)+"-"+e.name, typ=b.type||"";
    if(/^image\//.test(typ)){ const url=await new Promise(r=>{ const f=new FileReader(); f.onload=()=>r(f.result); f.onerror=()=>r(null); f.readAsDataURL(b); }); if(url) elioSeiteAuf({typ:"bild",titel:e.name,url,key}); return; }
    const d=await elioDateiAufnehmen(new File([b],e.name,{type:typ})); if(d.text==null&&/\.doc$/i.test(e.name)) d.text=await b.text();
    elioSeiteAuf({typ:"datei",titel:e.name,d,key}); }
  /* Alle fertigen Dateien als eine ZIP herunterladen (PDF über „Drucken“ bleibt außen vor) */
  async function elioKvAlle(){ const D=[], N={}; let aus=0;
    for(const e of ELIO_KV.erg){ const b=await elioKvHolBlob(e); if(!b){ aus++; continue; } let n=e.name; if(N[n]){ const k=n.lastIndexOf("."); n=(k>0?n.slice(0,k):n)+" ("+(++N[e.name])+")"+(k>0?n.slice(k):""); } else N[n]=1;
      D.push([n,new Uint8Array(await b.arrayBuffer())]); }
    if(!D.length){ if(typeof toast==="function") toast("Keine Datei zum Herunterladen."); return; }
    elioDownload(new Blob([elioZip(D)],{type:"application/zip"}),"Konverter.zip");
    if(aus&&typeof toast==="function") toast(aus===1?"Eine PDF aus „Drucken“ ist nicht dabei.":aus+" PDFs aus „Drucken“ sind nicht dabei."); }
  /* „Zum Chat hinzufügen“: Elios Ausgabe als Karte in den offenen Chat, sonst die Datei als Anhang ins Eingabefeld */
  async function elioKvZumChat(e){
    if(e.aid){ const x=elioAusGet(e.aid); if(!x) return; if(!ELIO.chatId) ELIO.chatId="c"+Date.now(); x.chatId=ELIO.chatId; elioAusSpeichern(x,"hand");
      ELIO.verlauf.push({von:"elio",text:`Aus dem Konverter: „${e.name}“`,ausgaben:[x.id],z:Date.now()}); elioBody(); elioRunter(); elioSichern(); e.chat=1; elioKvZeig(); return; }
    const b=await elioKvHolBlob(e); if(!b){ if(typeof toast==="function") toast("Diese Datei lässt sich nicht anhängen."); return; }
    elioAnhaengen([new File([b],e.name,{type:b.type||""})]); e.chat=1; elioKvZeig(); }
  /* ---- Ansicht ---- */
  const ELIO_KV_HOCH='<path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/>';
  const ELIO_KV_I={auge:'<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    frag:'<path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5Z"/>',chat:'<path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5Z"/><path d="M12 8.5v6M9 11.5h6"/>',
    senden:'<path d="M12 19V5M6 11l6-6 6 6"/>'};
  const elioKvSym=n=>{ const t=elioDateiTyp(n); return `<span class="elio-kvi" style="color:${t.farbe}">${t.svg}</span>`; };
  const elioKvPille=(a,i,ic,txt,an)=>`<button class="elio-akn${an?" an":""}" data-elio="${a}" data-i="${i}">${sv(ic)}<span>${txt}</span></button>`;
  /* Fertige Datei als schlichte Zeile (Max 15.12.2026): Name, Größe; rechts nur Herunterladen und „⋮“ (Ansehen, Elio fragen, Zum Chat, entfernen) */
  function elioKvErgHTML(e,i){ const sub=[e.blob?elioGroesse(e.blob.size):"",e.info||"",e.chat?"Im Chat":""].filter(Boolean).join(" · ");
    return `<div class="elio-kve"><div class="elio-kvek">${elioKvSym(e.name)}<span class="elio-kvn"><b>${esc0(e.name)}</b><small>${esc0(sub)}</small></span>
        <button class="elio-kvib" data-elio="kvladen" data-i="${i}" title="${e.druck?"Als PDF speichern":"Herunterladen"}">${sv(I_DL)}</button>
        <button class="elio-kvib${e.frag?" an":""}" data-elio="kvmenu" data-i="${i}" title="Mehr">${aic("more")}</button></div>
      ${e.frag?`<div class="elio-kvf"><input class="elio-kvfi" id="elio-kvfi" data-i="${i}" placeholder="Was soll Elio an der Datei ändern?" autocomplete="off"${e.flauf?" disabled":""}><button class="elio-kvfs" data-elio="kvfragsend" data-i="${i}" title="Senden"${e.flauf?" disabled":""}>${sv(ELIO_KV_I.senden)}</button></div>`:""}
      ${e.flauf?`<span class="elio-kvst"><i class="elio-kvdreh"></i>Elio ändert die Datei …</span>`:e.fmeld?`<span class="elio-kvst${e.ffehl?" fehler":""}">${esc0(e.fmeld)}</span>`:""}</div>`; }
  function elioKvMenuHTML(i){ const e=ELIO_KV.erg[i]; if(!e) return ""; const druck=e.druck&&!e.aid, b=(a,ic,t,k)=>`<button class="elio-mi${k||""}" data-elio="${a}" data-i="${i}">${sv(ic)}<span>${t}</span></button>`;
    return (druck?"":b("kvauf",ELIO_KV_I.auge,"Ansehen"))+(e.aid?b("kvfrag",ELIO_KV_I.frag,e.frag?"Elio fragen schließen":"Elio fragen"):"")+(druck||e.chat?"":b("kvchat",ELIO_KV_I.chat,"Zum Chat hinzufügen"))
      +`<div class="elio-mtr"></div>`+b("kvweg",'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',"Aus der Liste nehmen"," rot"); }
  /* Aufbau (Max 15.12.2026, Variante A): Datei → Umwandeln in → Knopf direkt darunter → Fortschritt → Fertig. Keine Kopfzeile mehr:
     „Andere Datei“ steckt in der Datei-Karte, „Alle herunterladen“ steht unter der Liste, sobald dort mehr als eine Datei liegt. */
  /* Formate, die der Konverter wirklich liest (Max 15.12.2026) – nur die gängigen als Plakette, gelesen wird mehr (siehe elioKvArt) */
  const ELIO_KV_CHIPS=[["x.pdf","PDF"],["x.docx","Word"],["x.xlsx","Excel"],["x.csv","CSV"],["x.txt","Text"],["x.jpg","JPG"],["x.png","PNG"],["x.heic","iPhone-Foto"],["x.x83","GAEB"],["x.dat","DATANORM"]];
  const elioKvKnopf=(K,z)=>K.fs.length>1?"Zu einer PDF zusammenfügen":z==="seiten"?"In einzelne Seiten aufteilen":"In "+ELIO_KV_Z[z][0]+" umwandeln";
  function elioKvHTML(){ const K=ELIO_KV, f=K.f, ext=f?elioKvExt(f.name):"", Z=elioKvZieleK(K), lauf=K.lauf, n=K.erg.length, viele=K.fs.length>1;
    const unter=g=>esc0(elioGroesse(g.size)+(elioKvExt(g.name)?" · "+elioKvExt(g.name).toUpperCase():""));
    const plus=`<button class="elio-kvplus" data-elio="kvdazu"${lauf?" disabled":""}>${sv('<path d="M12 5v14M5 12h14"/>')}Weitere Datei</button>`;
    return `<div class="elio-kvw"><div class="elio-kv" id="elio-kv">
      <div class="elio-kvh">${viele?K.fs.length+" Dateien":"Datei"}</div>
      ${viele?`<div class="elio-kvliste">${K.fs.map((g,i)=>`<div class="elio-kvd">${elioKvSym(g.name)}<span class="elio-kvn"><b>${esc0(g.name)}</b><small>${unter(g)}</small></span><button class="elio-kvx" data-elio="kvfweg" data-i="${i}" title="Entfernen"${lauf?" disabled":""}>${aic("close")}</button></div>`).join("")}</div><div class="elio-kvzeile">${plus}<button class="elio-kvplus" data-elio="kvwahl"${lauf?" disabled":""}>${sv('<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7M20 4v4.7h-4.7M20 12a8 8 0 0 1-13.7 5.6L4 15.3M4 20v-4.7h4.7"/>')}Andere Dateien</button></div>`
        :f?`<button class="elio-kvd" data-elio="kvwahl"${lauf?" disabled":""}>${elioKvSym(f.name)}<span class="elio-kvn"><b>${esc0(f.name)}</b><small>${unter(f)}</small></span><span class="elio-kvdt">Andere Datei</span></button>${elioKvMischbar(f.name)?plus:""}`
        :`<div class="elio-kvdrop" data-elio="kvwahl"><span class="elio-kvdic">${sv(ELIO_KONV_GLYPH)}</span><b>Datei hierher ziehen</b><p>Elio wandelt sie ins gewünschte Format um – einfache Fälle sofort, PDF-Tabellen und Fotos mit KI.</p><button class="elio-kvdbtn" data-elio="kvwahl">${sv(ELIO_KV_HOCH)}Datei auswählen</button><div class="elio-kvchips">${ELIO_KV_CHIPS.map(([d,t])=>`<span class="elio-kvchip">${elioKvSym(d)}${t}</span>`).join("")}</div></div>`}
      ${f?`<div class="elio-kvh">${viele?"Zusammenfügen zu":"Umwandeln in"}</div>
        <div class="elio-kvz">${Z.map(z=>`<button class="elio-kvzb${K.ziel===z?" an":""}" data-elio="kvziel" data-z="${z}"${lauf?" disabled":""}>${elioKvSym("x."+ELIO_KV_Z[z][1])}<b>${ELIO_KV_Z[z][0]}</b><small>.${ELIO_KV_Z[z][1]}</small></button>`).join("")}</div>`:""}
      ${f&&K.ziel?(lauf?elioKvAnimHTML(K)+`<button class="elio-kvgo ton" data-elio="kvabbr"${K.abgebrochen?" disabled":""}>${K.abgebrochen?"Wird abgebrochen …":"Abbrechen"}</button>`
          :`<button class="elio-kvgo" data-elio="kvlos">${sv(ELIO_KONV_GLYPH)}${elioKvKnopf(K,K.ziel)}</button>`):""}
      ${K.st?`<span class="elio-kvst${K.st.art==="fehler"?" fehler":""}">${esc0(K.st.text)}</span>`:""}
      ${n?`<div class="elio-kvh">Fertig</div>${K.erg.map(elioKvErgHTML).join("")}${n>1?`<button class="elio-kvalle" data-elio="kvalle">${sv(I_DL)}Alle herunterladen</button>`:""}`:""}
    </div></div>`; }
  /* Datei hineinziehen: nur in den Konverter, nicht in den Chat; Enter im Feld „Elio fragen“ sendet */
  function elioKvNach(){ const el=document.getElementById("elio-kv"); if(!el||el._dnd) return; el._dnd=1;
    const hat=e=>{ try{ return Array.from((e.dataTransfer&&e.dataTransfer.types)||[]).includes("Files"); }catch(_){ return false; } };
    const panelZu=()=>{ const p=document.getElementById("elio-panel"); if(p) p.classList.remove("dragover"); };
    ["dragenter","dragover"].forEach(n=>el.addEventListener(n,e=>{ if(!hat(e)) return; e.preventDefault(); e.stopPropagation(); panelZu(); el.classList.add("zieh"); if(e.dataTransfer) e.dataTransfer.dropEffect="copy"; }));
    el.addEventListener("dragleave",e=>{ if(!el.contains(e.relatedTarget)) el.classList.remove("zieh"); });
    el.addEventListener("drop",e=>{ e.preventDefault(); e.stopPropagation(); el.classList.remove("zieh"); panelZu(); const fs=e.dataTransfer&&e.dataTransfer.files; if(fs&&fs.length) elioKvDatei(fs); });
    el.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.classList&&e.target.classList.contains("elio-kvfi")){ e.preventDefault(); elioKvFragSenden(+e.target.dataset.i); } });
    const fi=document.getElementById("elio-kvfi"); if(fi&&!fi.disabled&&ELIO_KV._fokus){ ELIO_KV._fokus=0; fi.focus(); } }
  async function elioKvFragSenden(i){ const e=ELIO_KV.erg[i], inp=document.getElementById("elio-kvfi"), q=inp?inp.value.trim():""; if(!e||!q||e.flauf) return;
    e.flauf=1; e.fmeld=""; e.ffehl=0; elioKvZeig();
    try{ const t=await elioKvFragen(e,q); e.fmeld=t?t.split("\n")[0].slice(0,160):"Geändert."; e.frag=0; e.info="Von Elio geändert"+(e.druck?" · über „Drucken“ als PDF speichern":""); }
    catch(x){ e.fmeld=(x&&x.message)||"Hat nicht geklappt."; e.ffehl=1; }
    e.flauf=0; elioKvZeig(); }
  /* ---- Anmeldung im Baukasten ---- */
  elioModul({ art:"konverter", reihe:45, ausgabe:false, name:"Konverter", farbe:ELIO_KONV_FARBE, glyph:sv(ELIO_KONV_GLYPH),
    slash:[{reihe:45,eintrag:()=>["konverter","Konverter","Datei rein, Zielformat wählen, fertige Datei raus",()=>elioKonvKachel(),{elio:"konvneu"},"umwandeln konvertieren format pdf excel word csv bild png jpg text"]}],
    reiter:{ typ:"konv", neu:"konvneu", farbe:ELIO_KONV_FARBE,
      plus:()=>`<button class="elio-mi" data-elio="konvneu">${sv(ELIO_KONV_GLYPH)}<span>Konverter</span></button>`,
      nach:akt=>elioKvNach(),
      html:r=>{ ELIO_KV=elioKvFuer(r.key||"konv"); return elioKvHTML(); },
      laden:r=>{ const key=r.key||"konv", K=elioKvFuer(key); if(r.erg&&!K.erg.length) K.erg=r.erg.filter(e=>e&&e.aid).slice(0,30); return {typ:"konv",titel:r.titel||"Konverter",key,erg:K.erg.filter(e=>e.aid)}; },
      aktionen:{
        /* Jeder Klick auf „Konverter“ öffnet einen eigenen Konverter – außer es gibt schon einen leeren, dann der (Max 15.12.2026) */
        konvneu:t=>{ elioDMenuZu(); const R=(ELIO.reiter||[]).filter(r=>r.typ==="konv"), leer=R.find(r=>{ const k=ELIO_KVS[r.key||"konv"]; return !k||(!k.f&&!k.erg.length&&!k.lauf); });
          if(leer){ elioSeiteAuf({typ:"konv",titel:leer.titel||"Konverter",key:leer.key||"konv"}); return; }
          const nr=R.reduce((m,r)=>Math.max(m,+((/(\d+)$/.exec(r.titel||"")||[0,1])[1])),0)+1, key=R.length||ELIO_KVS.konv&&(ELIO_KVS.konv.f||ELIO_KVS.konv.erg.length)?"konv-"+Date.now().toString(36):"konv";
          if(key!=="konv") ELIO_KVS[key]=elioKvNeuSt(key);
          elioSeiteAuf({typ:"konv",titel:R.length?"Konverter "+nr:"Konverter",key}); },
        kvabbr:t=>{ elioKvAbbrechen(); },
        kvmenu:t=>{ const i=+t.dataset.i; ELIO._frei={key:"plm-kv",html:elioKvMenuHTML(i)}; elioDMenu("plm-kv",t); },
        kvwahl:t=>{ if(ELIO_KV.lauf) return; const i=document.createElement("input"); i.type="file"; i.multiple=true; i.onchange=()=>elioKvDatei(i.files); i.click(); },
        kvdazu:t=>{ if(ELIO_KV.lauf) return; const i=document.createElement("input"); i.type="file"; i.multiple=true; i.accept=".pdf,image/*,.heic,.heif"; i.onchange=()=>elioKvDatei(i.files,true); i.click(); },
        kvfweg:t=>{ elioKvDateiWeg(+t.dataset.i); },
        kvziel:t=>{ if(ELIO_KV.lauf||ELIO_KV.fs.length>1) return; ELIO_KV.ziel=t.dataset.z||""; if(ELIO_KV.st&&ELIO_KV.st.art==="fehler") ELIO_KV.st=null; elioKvZeig(); },
        kvlos:t=>{ elioKvLos(); },
        kvladen:t=>{ const e=ELIO_KV.erg[+t.dataset.i]; if(e) elioKvLaden(e); },
        kvauf:t=>{ elioDMenuZu(); const e=ELIO_KV.erg[+t.dataset.i]; if(e) elioKvAnsehen(e); },
        kvfrag:t=>{ elioDMenuZu(); const e=ELIO_KV.erg[+t.dataset.i]; if(!e) return; ELIO_KV.erg.forEach(x=>{ if(x!==e&&!x.flauf) x.frag=0; }); e.frag=e.frag?0:1; e.fmeld=""; ELIO_KV._fokus=e.frag; elioKvZeig(); },
        kvfragsend:t=>{ elioKvFragSenden(+t.dataset.i); },
        kvchat:t=>{ elioDMenuZu(); const e=ELIO_KV.erg[+t.dataset.i]; if(e) elioKvZumChat(e); },
        kvalle:t=>{ elioKvAlle(); },
        kvleer:t=>{ if(!ELIO_KV.erg.length) return; elioAppDlg("Liste leeren?",esc0("Die fertigen Dateien verschwinden aus dem Konverter. Was Elio erstellt hat, bleibt unter „Artefakte“."),`<button class="btn-text" data-elio="dlgzu">Abbrechen</button><button class="btn-text" data-elio="kvleerja">Leeren</button>`); },
        kvleerja:t=>{ elioDlgZu(); ELIO_KV.erg=ELIO_KV.erg.filter(e=>e.flauf); elioKvZeig(); },
        kvweg:t=>{ elioDMenuZu(); ELIO_KV.erg.splice(+t.dataset.i,1); elioKvZeig(); } } } });
