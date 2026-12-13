  /* Elio-Modul Konverter (Max 13.12.2026) – Datei rein, Zielformat wählen, fertige Datei raus.
     Ob das eine reine Umwandlung ist (läuft hier im Browser) oder Arbeit für Elio (PDF → Excel, Foto → Text …),
     entscheidet der Konverter selbst: Was hier nicht geht, schickt er mit der Datei an Elio. Elio legt das Ergebnis
     als Tabelle oder Dokument an (ohne es zu öffnen), der Konverter macht daraus die Datei im Zielformat.
     Teile: elioKvLos (Start), elioKvLokal (Umwandlungen im Browser), elioKvElio (an Elio), elioKonvNimmt/elioKonvErgebnis/
     elioKonvEnde/elioKonvSystem (Haken im Kern). Stil: konverter.css */
  const ELIO_KV={ f:null, ziel:"", erg:[], st:null, job:null };
  const ELIO_KV_Z={ xlsx:["Excel","xlsx"], csv:["CSV","csv"], doc:["Word","doc"], pdf:["PDF","pdf"], txt:["Text","txt"], md:["Markdown","md"],
    html:["HTML","html"], json:["JSON","json"], png:["PNG","png"], jpg:["JPG","jpg"], webp:["WebP","webp"] };
  const ELIO_KV_BILD=/^(png|jpe?g|webp|gif|bmp|avif|svg)$/, ELIO_KV_TAB=/^(csv|tsv|xlsx|xlsm)$/, ELIO_KV_TXT=/^(txt|text|md|markdown|html?|log)$/;
  const elioKvExt=n=>(String(n||"").split(".").pop()||"").toLowerCase();
  const elioKvArt=e=>ELIO_KV_BILD.test(e)?"bild":e==="pdf"?"pdf":ELIO_KV_TAB.test(e)?"tab":e==="json"?"json":ELIO_KV_TXT.test(e)?"txt":"sonst";
  /* Welche Ziele zur Datei passen – das gleiche Format fällt weg */
  function elioKvZiele(ext){ const L={ bild:["png","jpg","webp","pdf","txt","doc","xlsx","csv"], pdf:["xlsx","csv","doc","txt","md","png","jpg"],
      tab:["xlsx","csv","json","pdf","doc","html","md"], json:["xlsx","csv"], txt:["doc","pdf","txt","md","html","xlsx","csv"], sonst:["pdf","doc","txt","md","xlsx","csv"] }[elioKvArt(ext)];
    const gleich={jpeg:"jpg",markdown:"md",htm:"html",text:"txt",xlsm:"xlsx"}[ext]||ext; return L.filter(z=>z!==gleich||(ext==="xlsm"&&z==="xlsx")); }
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
    if(z==="doc") return {name:basis+".doc",aktion:()=>elioDkWord(rec),info:"Word"};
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
    return ((await elioXlsx(f))||[]).map(s=>({name:s.name||"Tabelle",zeilen:(s.rows||[]).map(z=>z.map(c=>c==null?"":c))})); }
  /* Was der Browser selbst kann – sonst null (dann macht es Elio) */
  async function elioKvLokal(f,ext,z,basis){ const a=elioKvArt(ext);
    if(a==="bild"&&/^(png|jpg|webp|pdf)$/.test(z)) return elioKvBild(f,z,basis);
    if(a==="pdf"&&(z==="png"||z==="jpg")) return elioKvPdfBilder(f,z,basis);
    if(a==="pdf"&&z==="txt") return elioKvPdfText(f,basis);
    if(a==="tab") return elioKvAusTabellen(await elioKvTabLesen(f,ext),z,basis);
    if(a==="json"){ const B=elioKvJsonTab(await f.text()); return B?elioKvAusTabellen(B,z,basis):null; }
    if(a==="txt"&&!/^(xlsx|csv|json)$/.test(z)){ if(f.size>15*1024*1024) return null; const t=await f.text();
      return elioKvAusHtml(/^html?$/.test(ext)?elioKvRein(t):/^(md|markdown)$/.test(ext)?elioKvMdHtml(t):elioKvTxtHtml(t),z,basis); }
    return null; }
  /* ---- Ablauf ---- */
  function elioKvZeig(){ const r=(ELIO.reiter||[]).find(x=>x.typ==="konv"); if(r) r.erg=ELIO_KV.erg.filter(e=>e.aid).map(({name,aid,ziel,info,druck,z})=>({name,aid,ziel,info,druck,z}));
    const a=(ELIO.reiter||[]).find(x=>x.id===ELIO.reiterAkt); if(a&&a.typ==="konv") elioSeiteFill(); }
  function elioKvDatei(f){ if(!f) return; ELIO_KV.f=f; ELIO_KV.st=null; if(!elioKvZiele(elioKvExt(f.name)).includes(ELIO_KV.ziel)) ELIO_KV.ziel=""; elioKvZeig(); }
  async function elioKvLos(){ const K=ELIO_KV; if(!K.f||!K.ziel||K.job||(K.st&&K.st.art==="lauf")) return;
    const f=K.f, z=K.ziel, ext=elioKvExt(f.name), basis=String(f.name).replace(/\.[^.]+$/,"")||"Datei";
    K.st={art:"lauf",text:"Wird umgewandelt …"}; elioKvZeig();
    let r=null; try{ r=await elioKvLokal(f,ext,z,basis); }catch(e){ console.warn("Konverter",e); r=null; }
    if(r){ [].concat(r).reverse().forEach(e=>K.erg.unshift({...e,ziel:z,z:Date.now()})); K.st=null; elioKvZeig(); return; }
    elioKvElio(f,ext,z,basis); }
  async function elioKvElio(f,ext,z,basis){ const K=ELIO_KV, fehler=t=>{ K.st={art:"fehler",text:t}; elioKvZeig(); };
    if(/^(png|jpg|webp)$/.test(z)) return fehler("Diese Umwandlung geht leider nicht.");
    if(ELIO.denkt||ELIO.streamt) return fehler("Elio antwortet gerade noch – gleich noch einmal auf „Umwandeln“ tippen.");
    const bild=ELIO_KV_BILD.test(ext)&&ext!=="svg"; let anh=null;
    try{ anh=bild?await elioBildAufnehmen(f):await elioDateiAufnehmen(f); }catch(e){ anh=null; }
    if(!anh) return fehler("Die Datei konnte nicht gelesen werden.");
    if(!bild&&anh.gesperrt) return fehler("Die Datei ist mit einem Passwort geschützt. Häng sie im Chat an, dort kannst du das Passwort eingeben.");
    if(!bild&&!anh.b64&&anh.text==null&&!anh.lesen&&!(anh.bilder&&anh.bilder.length)) return fehler(anh.hinweis||"Diese Datei kann Elio (noch) nicht lesen.");
    const art=/^(xlsx|csv|json)$/.test(z)?"tabelle":"dokument", aB=ELIO.bilder, aD=ELIO.dateien;
    ELIO.bilder=bild?[anh]:[]; ELIO.dateien=bild?[]:[anh];
    K.job={name:f.name,ziel:z,art,basis}; K.st={art:"lauf",text:"Elio arbeitet daran – im Chat siehst du, was er macht."};
    elioSenden(`„${f.name}“ umwandeln in ${ELIO_KV_Z[z][0]} (.${ELIO_KV_Z[z][1]})`);
    const gesendet=ELIO.denkt||ELIO.streamt; ELIO.bilder=aB; ELIO.dateien=aD; elioThumbs(); elioFiles();
    if(!gesendet&&K.job){ K.job=null; K.st={art:"fehler",text:"Nicht gesendet – schau bitte in den Chat."}; }
    elioKvZeig(); }
  /* Haken im Kern: ausgabe_erstellen (elioAusWerkzeug), Antwort fertig (elioSenden), Systemtext (elioClaudeAntwort) */
  const elioKonvNimmt=()=>!!(ELIO_KV.job&&!ELIO_KV.job.fertig);
  function elioKonvErgebnis(rec){ const j=ELIO_KV.job; if(!j||!rec) return; j.fertig=true;
    ELIO_KV.erg.unshift({name:(String(rec.titel||"").trim()||j.basis)+"."+ELIO_KV_Z[j.ziel][1],aid:rec.id,ziel:j.ziel,druck:j.ziel==="pdf",info:"Von Elio erstellt"+(j.ziel==="pdf"?" · über „Drucken“ als PDF speichern":""),z:Date.now()});
    ELIO_KV.st=null; elioKvZeig(); }
  function elioKonvEnde(m){ const j=ELIO_KV.job; if(!j) return; ELIO_KV.job=null;
    if(!j.fertig) ELIO_KV.st={art:"fehler",text:m&&m.fehler?"Hat nicht geklappt – die Meldung steht im Chat.":"Elio hat keine Datei erstellt – seine Antwort steht im Chat."};
    elioKvZeig(); }
  function elioKonvSystem(){ const j=ELIO_KV.job; if(!j||j.fertig) return "";
    return `\n\nKONVERTER: Der Mitarbeiter hat im Konverter die angehängte Datei „${j.name}“ in ${ELIO_KV_Z[j.ziel][0]} (.${ELIO_KV_Z[j.ziel][1]}) umwandeln lassen. Lege das Ergebnis genau einmal mit ausgabe_erstellen als ${j.art} an – der Konverter macht daraus die Datei. Titel: „${j.basis}“. Übernimm den Inhalt vollständig und originalgetreu (alle Zeilen, Spalten und Texte, Zahlen genau so), lass nichts weg und erfinde nichts; Unleserliches markierst du mit [?].${j.art==="tabelle"?" Spaltenköpfe in die erste Zeile.":" Überschriften, Listen und Tabellen wie im Original."} Danach im Chat nur ein kurzer Satz, was drin ist.`; }
  /* Ergebnis von Elio im Zielformat herunterladen */
  function elioKvAusLaden(e){ const x=elioAusGet(e.aid); if(!x){ if(typeof toast==="function") toast("Diese Datei gibt es nicht mehr."); return; }
    let r=null; if(x.art==="tabelle"){ if(e.ziel==="xlsx"){ elioTbXlsxLaden(x); return; } if(e.ziel==="csv"){ elioTbCsv(x); return; }
      r=elioKvAusTabellen(elioTbMappe(x).blaetter.map(b=>({name:b.name,zeilen:b.zeilen||[]})),e.ziel,x.titel); }
    else r=elioKvAusHtml((x.inhalt&&x.inhalt.html)||"",e.ziel,x.titel);
    r=[].concat(r||[])[0]; if(!r){ if(typeof toast==="function") toast("In diesem Format geht es leider nicht."); return; } if(r.blob) elioDownload(r.blob,r.name); else if(r.aktion) r.aktion(); }
  /* ---- Ansicht ---- */
  const ELIO_KV_HOCH='<path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/>';
  const elioKvSym=n=>{ const t=elioDateiTyp(n); return `<span class="elio-kvi" style="color:${t.farbe}">${t.svg}</span>`; };
  function elioKvHTML(){ const K=ELIO_KV, f=K.f, ext=f?elioKvExt(f.name):"", Z=f?elioKvZiele(ext):[], lauf=!!(K.job||(K.st&&K.st.art==="lauf"));
    return `<div class="elio-kv" id="elio-kv">
      <div class="elio-kvh">Datei</div>
      ${f?`<div class="elio-kvd">${elioKvSym(f.name)}<span class="elio-kvn"><b>${esc0(f.name)}</b><small>${esc0(elioGroesse(f.size))}</small></span>
          <button class="elio-mb" data-elio="kvwahl"${lauf?" disabled":""}>Andere Datei</button></div>`
        :`<button class="elio-kvdrop" data-elio="kvwahl">${sv(ELIO_KV_HOCH)}<b>Datei auswählen</b><small>oder hierher ziehen</small></button>`}
      ${f?`<div class="elio-kvh">Umwandeln in</div>
        <div class="elio-kvz">${Z.map(z=>`<button class="elio-kvzb${K.ziel===z?" an":""}" data-elio="kvziel" data-z="${z}"${lauf?" disabled":""}>${elioKvSym("x."+ELIO_KV_Z[z][1])}<b>${ELIO_KV_Z[z][0]}</b><small>.${ELIO_KV_Z[z][1]}</small></button>`).join("")}</div>
        <div class="elio-kvlosz">${K.st?`<span class="elio-kvst${K.st.art==="fehler"?" fehler":""}">${K.st.art==="lauf"?'<i class="elio-kvdreh"></i>':""}${esc0(K.st.text)}</span>`:"<span></span>"}
          <button class="elio-mb voll" data-elio="kvlos"${!K.ziel||lauf?" disabled":""}>${sv(ELIO_KONV_GLYPH)}Umwandeln</button></div>`:""}
      ${K.erg.length?`<div class="elio-kvh">Fertig</div>${K.erg.map((e,i)=>`<div class="elio-kve">${elioKvSym(e.name)}<span class="elio-kvn"><b>${esc0(e.name)}</b><small>${esc0([e.blob?elioGroesse(e.blob.size):"",e.info||""].filter(Boolean).join(" · "))}</small></span>
          ${e.aid?`<button class="elio-kb2" data-elio="kvauf" data-i="${i}" title="Ansehen und bearbeiten">${sv(I_AUGE2)}</button>`:""}<button class="elio-kb2" data-elio="kvweg" data-i="${i}" title="Aus der Liste nehmen">${XMINI}</button>
          <button class="elio-mb" data-elio="kvladen" data-i="${i}">${sv(I_DL)}${e.druck?"Als PDF speichern":"Herunterladen"}</button></div>`).join("")}`:""}
    </div>`; }
  const I_AUGE2='<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>';
  /* Datei hineinziehen: nur in den Konverter, nicht in den Chat */
  function elioKvNach(){ const el=document.getElementById("elio-kv"); if(!el||el._dnd) return; el._dnd=1;
    const hat=e=>{ try{ return Array.from((e.dataTransfer&&e.dataTransfer.types)||[]).includes("Files"); }catch(_){ return false; } };
    const panelZu=()=>{ const p=document.getElementById("elio-panel"); if(p) p.classList.remove("dragover"); };
    ["dragenter","dragover"].forEach(n=>el.addEventListener(n,e=>{ if(!hat(e)) return; e.preventDefault(); e.stopPropagation(); panelZu(); el.classList.add("zieh"); if(e.dataTransfer) e.dataTransfer.dropEffect="copy"; }));
    el.addEventListener("dragleave",e=>{ if(!el.contains(e.relatedTarget)) el.classList.remove("zieh"); });
    el.addEventListener("drop",e=>{ e.preventDefault(); e.stopPropagation(); el.classList.remove("zieh"); panelZu(); const fs=e.dataTransfer&&e.dataTransfer.files;
      if(fs&&fs.length&&!ELIO_KV.job&&!(ELIO_KV.st&&ELIO_KV.st.art==="lauf")) elioKvDatei(fs[0]); }); }
  /* ---- Anmeldung im Baukasten ---- */
  elioModul({ art:"konverter", reihe:45, ausgabe:false, name:"Konverter", farbe:ELIO_KONV_FARBE, glyph:sv(ELIO_KONV_GLYPH),
    slash:[{reihe:45,eintrag:()=>["konverter","Konverter","Datei rein, Zielformat wählen, fertige Datei raus",()=>elioKonvKachel(),{elio:"konvneu"},"umwandeln konvertieren format pdf excel word csv bild png jpg text"]}],
    reiter:{ typ:"konv", neu:"konvneu", farbe:ELIO_KONV_FARBE,
      plus:()=>`<button class="elio-mi" data-elio="konvneu">${sv(ELIO_KONV_GLYPH)}<span>Konverter</span></button>`,
      html:r=>elioKvHTML(),
      nach:akt=>elioKvNach(),
      laden:r=>{ if(r.erg&&!ELIO_KV.erg.length) ELIO_KV.erg=r.erg.filter(e=>e&&e.aid).slice(0,30); return {typ:"konv",titel:"Konverter",key:"konv",erg:ELIO_KV.erg.filter(e=>e.aid)}; },
      aktionen:{
        konvneu:t=>{ elioDMenuZu(); elioSeiteAuf({typ:"konv",titel:"Konverter",key:"konv"}); },
        kvwahl:t=>{ const i=document.createElement("input"); i.type="file"; i.onchange=()=>elioKvDatei((i.files||[])[0]); i.click(); },
        kvziel:t=>{ ELIO_KV.ziel=t.dataset.z||""; if(ELIO_KV.st&&ELIO_KV.st.art==="fehler") ELIO_KV.st=null; elioKvZeig(); },
        kvlos:t=>{ elioKvLos(); },
        kvladen:t=>{ const e=ELIO_KV.erg[+t.dataset.i]; if(!e) return; if(e.blob) elioDownload(e.blob,e.name); else if(e.aktion) e.aktion(); else if(e.aid) elioKvAusLaden(e); },
        kvauf:t=>{ const e=ELIO_KV.erg[+t.dataset.i]; if(e&&e.aid) elioAusOeffnen(e.aid); },
        kvweg:t=>{ ELIO_KV.erg.splice(+t.dataset.i,1); elioKvZeig(); } } } });
