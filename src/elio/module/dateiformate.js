  /* ===== Dateiformate für Elio (Max 13.12.2026): Inhalt lesen, damit Elio ihn auswerten kann =====
     Alles läuft im Gerät, nichts geht an einen Server außer der Text an die KI. Ergebnis je Datei:
       lesen  – Inhalt als Markdown (für Elio und für die Vorschau)
       art    – kurze Formatbezeichnung („Word“, „ZIP-Archiv“ …)
       pdfs   – PDFs aus Archiven/E-Mails [{name,b64}] (gehen als Dokument an die KI)
       bilder – Fotos aus Archiven/E-Mails als data-URL (verkleinert)
       hinweis – was nicht gelesen werden konnte
     Excel/Word/OpenOffice/ZIP/ETS mit dem vorhandenen Entpacker (vendor/zip…), alte Excel- und OpenOffice-Tabellen mit SheetJS
     (vendor/xlsx-core, Apache-2.0), altes Word (.doc) nur grob (Text aus dem Dateiinneren). */
  const ELIO_DF_MAX=200000, ELIO_DF_GAEB=/^(x8[0-9]|d8[0-9]|p8[0-9])$/;
  const ELIO_DF_EXT=/^(docx|docm|dotx|odt|ott|odp|ods|xls|doc|eml|vcf|knxproj|zip)$/;
  function elioDfKann(ext){ return ELIO_DF_EXT.test(ext)||ELIO_DF_GAEB.test(ext); }
  const elioDfKurz=s=>{ s=String(s||""); return s.length>ELIO_DF_MAX?s.slice(0,ELIO_DF_MAX)+"\n…(gekürzt)":s; };
  const elioDfXml=t=>new DOMParser().parseFromString(String(t||""),"application/xml");
  const elioDfTags=(el,n)=>el?[...el.getElementsByTagNameNS("*",n)]:[];
  const elioDfZelle=s=>String(s==null?"":s).replace(/\s+/g," ").replace(/\|/g,"/").trim();
  function elioDfTabelle(rows,maxZ,maxS){ rows=(rows||[]).filter(r=>r&&r.some(c=>String(c==null?"":c).trim()!==""));
    if(!rows.length) return "_(leer)_"; const n=Math.min(maxS||20,Math.max(...rows.map(r=>r.length)));
    const Z=rows.slice(0,maxZ||300).map(r=>"| "+Array.from({length:n},(x,i)=>elioDfZelle(r[i])).join(" | ")+" |");
    Z.splice(1,0,"|"+Array.from({length:n},()=>"---").join("|")+"|");
    return Z.join("\n")+(rows.length>(maxZ||300)?`\n\n_(${rows.length-(maxZ||300)} weitere Zeilen nicht gezeigt)_`:""); }
  /* ---- Bibliotheken ---- */
  let _elioDfXlsP=null;
  function elioDfXlsLib(){ if(window.XLSX&&window.XLSX.read) return Promise.resolve(window.XLSX);
    if(!_elioDfXlsP) _elioDfXlsP=new Promise((ok,no)=>{ const s=document.createElement("script"); s.src=new URL("../vendor/xlsx-core-0.18.5.min.js",document.baseURI).href;
      s.onload=()=>ok(window.XLSX); s.onerror=()=>{ _elioDfXlsP=null; no(new Error("xlsx")); }; document.head.appendChild(s); });
    return _elioDfXlsP; }
  async function elioDfZip(bytes,opt){ const Z=await elioZipLib(), rd=new Z.ZipReader(new Z.Uint8ArrayReader(bytes),opt||{}), E=await rd.getEntries(); const by={};
    E.forEach(e=>{ by[e.filename.replace(/^\//,"")]=e; });
    return {Z,rd,E,by,txt:async n=>by[n]&&!by[n].directory?await by[n].getData(new Z.TextWriter()):"",bin:async e=>await e.getData(new Z.Uint8ArrayWriter())}; }
  const elioDfB64=u=>{ let s=""; for(let i=0;i<u.length;i+=0x8000) s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000)); return btoa(s); };
  async function elioDfBild(bytes,typ,name){ try{ const f=new File([bytes],name||"bild",{type:typ||"image/jpeg"}); return typeof elioBildAufnehmen==="function"?await elioBildAufnehmen(f):null; }catch(e){ return null; } }
  /* ---- Word (DOCX) ---- */
  async function elioDfDocx(bytes){ const A=await elioDfZip(bytes); const doc=elioDfXml(await A.txt("word/document.xml")); await A.rd.close();
    const body=elioDfTags(doc,"body")[0]; if(!body) return {lesen:"_(kein Text gefunden)_",art:"Word"};
    const absatz=p=>{ let s=""; p.querySelectorAll("*").forEach(x=>{ const n=x.localName; if(n==="t") s+=x.textContent; else if(n==="tab") s+="\t"; else if(n==="br"||n==="cr") s+="\n"; }); return s; };
    const L=[]; for(const el of body.children){ const n=el.localName;
      if(n==="p"){ const t=absatz(el).trim(); if(!t) continue; const ps=elioDfTags(el,"pStyle")[0], st=ps?(ps.getAttribute("w:val")||ps.getAttributeNS("http://schemas.openxmlformats.org/wordprocessingml/2006/main","val")||""):"";
        const ueb=/heading|berschrift|title|titel/i.test(st), liste=elioDfTags(el,"numPr").length>0; L.push(ueb?"## "+t:liste?"- "+t:t); }
      else if(n==="tbl"){ L.push(elioDfTabelle(elioDfTags(el,"tr").map(tr=>elioDfTags(tr,"tc").map(tc=>elioDfTags(tc,"p").map(absatz).join(" "))),200,15)); } }
    return {lesen:elioDfKurz(L.join("\n\n")),art:"Word"}; }
  /* ---- OpenOffice / LibreOffice Text (ODT) und Präsentation (ODP) ---- */
  async function elioDfOdt(bytes){ const A=await elioDfZip(bytes); const doc=elioDfXml(await A.txt("content.xml")); await A.rd.close();
    const txt=el=>{ let s=""; el.childNodes.forEach(c=>{ if(c.nodeType===3) s+=c.nodeValue; else if(c.localName==="tab") s+="\t"; else if(c.localName==="line-break") s+="\n"; else if(c.localName==="s") s+=" ".repeat(+c.getAttributeNS("*","c")||1); else s+=txt(c); }); return s; };
    const L=[]; const geh=el=>{ for(const c of el.children){ const n=c.localName;
        if(n==="h"){ const t=txt(c).trim(); if(t) L.push("## "+t); }
        else if(n==="p"){ const t=txt(c).trim(); if(t) L.push(c.parentNode&&c.parentNode.localName==="list-item"?"- "+t:t); }
        else if(n==="table"){ L.push(elioDfTabelle(elioDfTags(c,"table-row").map(r=>elioDfTags(r,"table-cell").map(txt)),200,15)); }
        else geh(c); } };
    const b=elioDfTags(doc,"body")[0]; if(b) geh(b); return {lesen:elioDfKurz(L.join("\n\n")||"_(kein Text gefunden)_"),art:"OpenOffice-Dokument"}; }
  /* ---- Tabellen: XLSX (vorhandener Leser), XLS und ODS (SheetJS) ---- */
  const elioDfBlaetter=S=>S.map(s=>`## Blatt „${s.name}“\n\n${elioDfTabelle(s.rows,300,20)}`).join("\n\n");
  async function elioDfXlsx(bytes){ const S=await elioXlsx(new Blob([bytes])); return {lesen:elioDfKurz(elioDfBlaetter(S)),art:"Excel"}; }
  async function elioDfSheetJS(bytes,art){ const X=await elioDfXlsLib(); const wb=X.read(bytes,{type:"array"});
    const S=wb.SheetNames.slice(0,12).map(n=>({name:n,rows:X.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:false,defval:""}).slice(0,2000)}));
    return {lesen:elioDfKurz(elioDfBlaetter(S)),art}; }
  /* ---- altes Word (.doc): Text grob aus dem Inneren holen (Stream „WordDocument“, sonst ganze Datei) ---- */
  async function elioDfDoc(bytes){ let u=bytes;
    try{ const X=await elioDfXlsLib(); const c=X.CFB.read(bytes,{type:"array"}), w=X.CFB.find(c,"WordDocument"); if(w&&w.content&&w.content.length) u=new Uint8Array(w.content); }catch(e){}
    const gut=c=>(c>=32&&c<127)||c===9||c===10||c===13||(c>=0xC0&&c<=0x17F)||c===0xDF||c===0x20AC||c===0x201E||c===0x201C||c===0x2013;
    const laeufe=(get,schritt)=>{ const R=[]; let s=""; for(let i=0;i+schritt-1<u.length;i+=schritt){ const c=get(i); if(gut(c)) s+=c===13?"\n":String.fromCharCode(c); else { if(s.replace(/[^A-Za-zÄÖÜäöüß]/g,"").length>=4) R.push(s); s=""; } } if(s.length>=4) R.push(s); return R; };
    const a=laeufe(i=>u[i]|(u[i+1]<<8),2), b=laeufe(i=>{ const c=u[i]; return c>=0x80&&c<0xA0?0:c; },1);
    const gew=R=>R.join("").replace(/[^A-Za-zÄÖÜäöüß ]/g,"").length, R=gew(a)>gew(b)?a:b;
    const t=R.map(x=>x.trim()).filter(x=>x.length>=4&&/[a-zäöü]{3}/.test(x)).join("\n").replace(/\n{3,}/g,"\n\n");
    return {lesen:elioDfKurz(t||"_(kein Text gefunden)_"),art:"Word (altes Format)",hinweis:"Altes Word-Format: Text nur grob ausgelesen – Tabellen und Formatierung fehlen, einzelne Zeichen können falsch sein."}; }
  /* ---- E-Mail (EML) ---- */
  function elioDfWort(s){ return String(s||"").replace(/=\?([^?]+)\?([bqBQ])\?([^?]*)\?=/g,(m,cs,enc,t)=>{ try{ const by=enc.toUpperCase()==="B"?Uint8Array.from(atob(t),c=>c.charCodeAt(0)):elioDfQp(t.replace(/_/g," ")); return new TextDecoder(cs).decode(by); }catch(e){ return t; } }).replace(/\?=\s+=\?/g,"?==?"); }
  function elioDfQp(s){ const o=[]; s=String(s).replace(/=\r?\n/g,""); for(let i=0;i<s.length;i++){ if(s[i]==="="&&/^[0-9A-Fa-f]{2}$/.test(s.substr(i+1,2))){ o.push(parseInt(s.substr(i+1,2),16)); i+=2; } else o.push(s.charCodeAt(i)&255); } return new Uint8Array(o); }
  function elioDfKopf(t){ const K={}; String(t).replace(/\r?\n[ \t]+/g," ").split(/\r?\n/).forEach(z=>{ const i=z.indexOf(":"); if(i>0) K[z.slice(0,i).trim().toLowerCase()]=z.slice(i+1).trim(); }); return K; }
  const elioDfParam=(h,n)=>{ const m=new RegExp(n+'\\*?="?([^";]+)"?',"i").exec(h||""); return m?elioDfWort(m[1]):""; };
  function elioDfTeil(roh,erg){ const i=roh.search(/\r?\n\r?\n/); const K=elioDfKopf(i<0?roh:roh.slice(0,i)), body=i<0?"":roh.slice(i).replace(/^\r?\n\r?\n/,"");
    const ct=(K["content-type"]||"text/plain").toLowerCase(), cte=(K["content-transfer-encoding"]||"").toLowerCase(), cd=K["content-disposition"]||"";
    if(ct.startsWith("multipart/")){ const b=elioDfParam(K["content-type"],"boundary"); if(!b) return K; body.split("--"+b).slice(1).forEach(p=>{ if(!p.startsWith("--")) elioDfTeil(p.replace(/^\r?\n/,""),erg); }); return K; }
    const bytes=cte==="base64"?(()=>{ try{ return Uint8Array.from(atob(body.replace(/\s+/g,"")),c=>c.charCodeAt(0)); }catch(e){ return new Uint8Array(); } })():cte==="quoted-printable"?elioDfQp(body):Uint8Array.from(body,c=>c.charCodeAt(0)&255);
    const name=elioDfParam(cd,"filename")||elioDfParam(K["content-type"],"name");
    if(name||/attachment/i.test(cd)){ erg.anh.push({name:name||"Anhang",typ:ct.split(";")[0],bytes}); return K; }
    const cs=elioDfParam(K["content-type"],"charset")||"utf-8"; let txt; try{ txt=new TextDecoder(cs).decode(bytes); }catch(e){ txt=new TextDecoder("latin1").decode(bytes); }
    if(ct.startsWith("text/plain")&&!erg.text) erg.text=txt; else if(ct.startsWith("text/html")&&!erg.html) erg.html=txt;
    return K; }
  const elioDfHtmlText=h=>{ const d=new DOMParser().parseFromString(String(h||"").replace(/<(br|\/p|\/div|\/tr|\/li|\/h\d)[^>]*>/gi,"$&\n"),"text/html"); d.querySelectorAll("script,style,head").forEach(x=>x.remove()); return (d.body?d.body.textContent:"").replace(/[ \t]+\n/g,"\n").replace(/\n{3,}/g,"\n\n").trim(); };
  async function elioDfEml(bytes){ const roh=new TextDecoder("latin1").decode(bytes), erg={anh:[],text:"",html:""}; const K=elioDfTeil(roh,erg);
    const text=(erg.text||elioDfHtmlText(erg.html)||"").trim(), pdfs=[], bilder=[];
    for(const a of erg.anh){ if(/pdf/.test(a.typ)||/\.pdf$/i.test(a.name)){ if(pdfs.length<3&&a.bytes.length<10e6) pdfs.push({name:a.name,b64:elioDfB64(a.bytes)}); }
      else if(/^image\//.test(a.typ)&&bilder.length<4){ const u=await elioDfBild(a.bytes,a.typ,a.name); if(u) bilder.push(u); } }
    const k=n=>elioDfWort(K[n]||""); const L=[`**Von:** ${k("from")}`,`**An:** ${k("to")}`,K.cc?`**Kopie:** ${k("cc")}`:"",`**Datum:** ${k("date")}`,`**Betreff:** ${k("subject")}`].filter(Boolean);
    return {lesen:elioDfKurz(L.join("\n")+"\n\n"+(text||"_(kein Text)_")+(erg.anh.length?"\n\n**Anhänge:** "+erg.anh.map(a=>a.name).join(", "):"")),art:"E-Mail",pdfs,bilder}; }
  /* ---- Kontakt (VCF) ---- */
  async function elioDfVcf(bytes){ let t=new TextDecoder("utf-8").decode(bytes); if(t.includes("�")) t=new TextDecoder("latin1").decode(bytes);
    const karten=t.replace(/\r?\n[ \t]/g,"").replace(/=\r?\n/g,"").split(/BEGIN:VCARD/i).slice(1), L=[];
    karten.forEach(k=>{ const P={}; k.split(/\r?\n/).forEach(z=>{ const i=z.indexOf(":"); if(i<1) return; const kopf=z.slice(0,i), wert=z.slice(i+1), name=kopf.split(";")[0].split(".").pop().toUpperCase();
        let v=/ENCODING=QUOTED-PRINTABLE/i.test(kopf)?new TextDecoder(elioDfParam(kopf,"CHARSET")||"utf-8").decode(elioDfQp(wert)):wert; v=v.replace(/\\,/g,",").replace(/\\;/g,";").replace(/\\n/gi," ");
        const typ=(kopf.match(/TYPE=([^;:]+)/i)||[])[1]||""; (P[name]=P[name]||[]).push({v,typ:typ.toLowerCase()}); });
      const e=n=>(P[n]||[]).map(x=>x.v).filter(Boolean), N=(e("N")[0]||"").split(";");
      const name=e("FN")[0]||[N[1],N[0]].filter(Boolean).join(" ");
      const adr=(P.ADR||[]).map(a=>{ const p=a.v.split(";"); return [p[2],[p[5],p[3]].filter(Boolean).join(" "),p[6]].filter(Boolean).join(", "); });
      const tel=(P.TEL||[]).map(x=>x.v+(x.typ?` (${x.typ.replace(/,/g,", ")})`:""));
      L.push([`## ${name||"Kontakt"}`,e("ORG")[0]?`- Firma: ${e("ORG")[0].replace(/;/g,", ")}`:"",e("TITLE")[0]?`- Funktion: ${e("TITLE")[0]}`:"",...tel.map(x=>`- Telefon: ${x}`),...e("EMAIL").map(x=>`- E-Mail: ${x}`),...adr.map(x=>`- Adresse: ${x}`),...e("URL").map(x=>`- Webseite: ${x}`),e("NOTE")[0]?`- Notiz: ${e("NOTE")[0]}`:""].filter(Boolean).join("\n")); });
    return {lesen:elioDfKurz(L.join("\n\n")||"_(kein Kontakt gefunden)_"),art:karten.length>1?karten.length+" Kontakte":"Kontakt"}; }
  /* ---- GAEB (Leistungsverzeichnis): X8x als XML mit Positionsliste, D8x/P8x als Text ---- */
  async function elioDfGaeb(bytes,ext){ if(ext[0]!=="x"){ return {lesen:elioDfKurz(new TextDecoder("latin1").decode(bytes)),art:"GAEB (Text)"}; }
    let t=new TextDecoder("utf-8").decode(bytes); const doc=elioDfXml(t);
    const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
    const kopf=[txt(elioDfTags(doc,"LblPrjName")[0]),txt(elioDfTags(doc,"NamePrj")[0]),txt(elioDfTags(doc,"LblTx")[0])].filter(Boolean)[0]||"";
    const oz=el=>{ const T=[]; let p=el; while(p&&p.nodeType===1){ const r=p.getAttribute&&p.getAttribute("RNoPart"); if(r) T.unshift(r); p=p.parentNode; } return T.join("."); };
    const R=elioDfTags(doc,"Item").map(it=>{ const d=elioDfTags(it,"Description")[0]; const kurz=txt(elioDfTags(it,"OutlineText")[0])||txt(elioDfTags(d,"OutlTxt")[0])||txt(d).slice(0,160);
      return [oz(it),txt(elioDfTags(it,"Qty")[0]).replace(/\.?0+$/,"").replace(".",","),txt(elioDfTags(it,"QU")[0]),kurz]; });
    const lang=elioDfTags(doc,"Item").slice(0,60).map(it=>{ const d=txt(elioDfTags(it,"DetailTxt")[0])||txt(elioDfTags(it,"CompleteText")[0]); return d&&d.length>160?`- **${oz(it)}:** ${d.slice(0,900)}`:""; }).filter(Boolean);
    return {lesen:elioDfKurz((kopf?`**Projekt:** ${kopf}\n\n`:"")+`**${R.length} Positionen**\n\n`+elioDfTabelle([["OZ","Menge","Einheit","Kurztext"],...R],500,4)+(lang.length?"\n\n## Langtexte (Auszug)\n\n"+lang.join("\n"):"")),art:"GAEB-Leistungsverzeichnis"}; }
  /* ---- ETS-Projekt (knxproj): Gruppenadressen, Geräte, Gebäude ---- */
  /* ETS-Passwort → ZIP-Passwort: ab ETS6 (Schema 21) PBKDF2-HMAC-SHA256 über das Passwort in UTF-16LE, Salz „21.project.ets.knx.org“,
     65536 Runden, 32 Byte, Base64 (wie die Bibliothek xknxproject); ältere ETS nehmen das Passwort direkt. Bleibt nur im Speicher. */
  async function elioDfKnxZipPw(pw,schema){ if(!(schema>=21)) return pw;
    const enc=new Uint8Array(pw.length*2); for(let i=0;i<pw.length;i++){ const c=pw.charCodeAt(i); enc[2*i]=c&255; enc[2*i+1]=c>>8; }
    const key=await crypto.subtle.importKey("raw",enc,"PBKDF2",false,["deriveBits"]);
    const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:new TextEncoder().encode("21.project.ets.knx.org"),iterations:65536},key,256);
    return btoa(String.fromCharCode(...new Uint8Array(bits))); }
  async function elioDfKnx(bytes,passwort){ const A=await elioDfZip(bytes); let pz=null, P=null, hinweis="";
    const proj=A.E.find(e=>/^P-[0-9A-F]+\/0\.xml$/i.test(e.filename));
    if(proj){ P={txt:A.txt, pfad:proj.filename.replace(/0\.xml$/,"")}; }
    else { const inner=A.E.find(e=>/^P-[0-9A-F]+\.zip$/i.test(e.filename));
      if(inner){ const innen=await A.bin(inner);
        let probe=await elioDfZip(innen); const geschuetzt=probe.E.some(e=>e.encrypted); await probe.rd.close();
        if(geschuetzt&&!passwort){ await A.rd.close(); return {lesen:"",art:"ETS-Projekt",gesperrt:true,hinweis:"Mit Passwort geschützt – zum Entsperren die Datei antippen."}; }
        if(geschuetzt){ const m=/project\/(\d+)/.exec(await A.txt("knx_master.xml")), schema=m?+m[1]:21;
          pz=await elioDfZip(innen,{password:await elioDfKnxZipPw(passwort,schema)});
          const f0=pz.E.find(e=>/(^|\/)0\.xml$/.test(e.filename));
          try{ if(f0) await pz.txt(f0.filename); }catch(e){ await pz.rd.close(); await A.rd.close(); return {lesen:"",art:"ETS-Projekt",gesperrt:true,falsch:true,hinweis:"Das Passwort stimmt nicht."}; } }
        else pz=await elioDfZip(innen);
        const f=pz.E.find(e=>/(^|\/)0\.xml$/.test(e.filename)); if(f) P={txt:pz.txt,pfad:f.filename.replace(/0\.xml$/,"")}; } }
    if(!P){ await A.rd.close(); return {lesen:"_(Projekt nicht lesbar)_",art:"ETS-Projekt",hinweis:hinweis||"Im ETS-Projekt wurden keine Projektdaten gefunden."}; }
    const doc=elioDfXml(await P.txt(P.pfad+"0.xml")), info=elioDfXml(await P.txt(P.pfad+"project.xml"));
    const pname=((elioDfTags(info,"ProjectInformation")[0]||{getAttribute:()=>""}).getAttribute("Name"))||"";
    const stil=((elioDfTags(info,"ProjectInformation")[0]||{getAttribute:()=>""}).getAttribute("GroupAddressStyle"))||"ThreeLevel";
    const ga=a=>{ a=+a; return stil==="TwoLevel"?`${(a>>11)&31}/${a&2047}`:stil==="Free"?String(a):`${(a>>11)&31}/${(a>>8)&7}/${a&255}`; };
    /* Produktnamen aus den Herstellerdaten (M-xxxx/Hardware.xml), falls mitgeliefert */
    const prod={}; for(const e of A.E.filter(e=>/^M-[0-9A-F]+\/Hardware\.xml$/i.test(e.filename)).slice(0,12)){ try{ const h=elioDfXml(await A.txt(e.filename)); elioDfTags(h,"Product").forEach(p=>{ prod[p.getAttribute("Id")]=p.getAttribute("Text")||""; }); }catch(x){} }
    const herst={"M-0083":"MDT","M-0064":"Schneider","M-0001":"Siemens","M-0002":"ABB","M-0004":"Gira","M-0007":"Jung","M-0006":"Merten","M-0008":"Hager","M-00C8":"Theben"};
    /* Gebäude: Gerät → Raum */
    const raum={}; const gehR=(el,pfad)=>{ for(const c of el.children){ if(c.localName==="Space"||c.localName==="BuildingPart"||c.localName==="Floor"||c.localName==="Room"){ const p=pfad.concat(c.getAttribute("Name")||""); gehR(c,p); } else if(c.localName==="DeviceInstanceRef"){ raum[c.getAttribute("RefId")]=pfad.filter(Boolean).join(" › "); } else gehR(c,pfad); } };
    elioDfTags(doc,"Locations").forEach(l=>gehR(l,[]));
    const geraete=elioDfTags(doc,"DeviceInstance").map(d=>{ let p=d.parentNode, linie="", bereich=""; while(p&&p.nodeType===1){ if(p.localName==="Line"&&!linie) linie=p.getAttribute("Address"); if(p.localName==="Area") bereich=p.getAttribute("Address"); p=p.parentNode; }
      const pr=d.getAttribute("ProductRefId")||"", m=(pr.match(/^M-[0-9A-F]+/)||[""])[0];
      return [d.getAttribute("Address")!=null?`${bereich}.${linie}.${d.getAttribute("Address")}`:"–",d.getAttribute("Name")||"",[herst[m]||m,prod[pr]||""].filter(Boolean).join(" "),raum[d.getAttribute("Id")]||""]; });
    const gas=elioDfTags(doc,"GroupAddress").map(g=>{ const T=[]; let p=g.parentNode; while(p&&p.localName==="GroupRange"){ T.unshift(p.getAttribute("Name")||""); p=p.parentNode; } return [ga(g.getAttribute("Address")),g.getAttribute("Name")||"",T.filter(Boolean).join(" › ")]; });
    gas.sort((a,b)=>a[0].localeCompare(b[0],"de",{numeric:true}));
    await A.rd.close(); if(pz) await pz.rd.close();
    return {lesen:elioDfKurz(`**Projekt:** ${pname||"ohne Namen"}\n\n## Gruppenadressen (${gas.length})\n\n`+elioDfTabelle([["Adresse","Name","Gruppe"],...gas],1500,3)+`\n\n## Geräte (${geraete.length})\n\n`+elioDfTabelle([["Phys. Adresse","Name","Produkt","Raum"],...geraete],800,4)),art:"ETS-Projekt",hinweis};
  }
  /* ---- ZIP: Inhaltsliste + lesbare Dateien darin ---- */
  async function elioDfZipArchiv(bytes){ const A=await elioDfZip(bytes);
    const F=A.E.filter(e=>!e.directory&&!/(^|\/)(__MACOSX|\.)/.test(e.filename)), teile=[], pdfs=[], bilder=[], bildNamen=[], nicht=[]; let summe=0, n=0;
    const liste=F.map(e=>`- ${e.filename} · ${elioGroesse(e.uncompressedSize)}`).slice(0,300);
    for(const e of F){ const name=e.filename.split("/").pop(), ext=(name.split(".").pop()||"").toLowerCase();
      if(e.encrypted){ nicht.push(e.filename+" (Passwort)"); continue; }
      if(n>=25||summe>ELIO_DF_MAX){ nicht.push(e.filename); continue; }
      try{
        if(ext==="pdf"){ if(pdfs.length<3&&e.uncompressedSize<10e6){ pdfs.push({name:e.filename,b64:elioDfB64(await A.bin(e))}); n++; } else nicht.push(e.filename); continue; }
        if(/^(jpe?g|png|webp|gif)$/.test(ext)){ if(bilder.length<4){ const u=await elioDfBild(await A.bin(e),"image/"+(ext==="jpg"?"jpeg":ext),name); if(u){ bilder.push(u); bildNamen.push(e.filename); n++; continue; } } nicht.push(e.filename); continue; }
        let t=null;
        if(typeof ELIO_TEXT!=="undefined"&&ELIO_TEXT.test(ext)) t=await e.getData(new A.Z.TextWriter());
        else if(ext==="xlsx"||ext==="xlsm") t=(await elioDfXlsx(await A.bin(e))).lesen;
        else if(elioDfKann(ext)&&ext!=="zip"&&ext!=="knxproj") t=(await elioDfLesenBytes(await A.bin(e),ext)).lesen;
        if(t==null){ nicht.push(e.filename); continue; }
        t=String(t).slice(0,20000); summe+=t.length; n++; teile.push(`### ${e.filename}\n\n${t}`);
      }catch(x){ nicht.push(e.filename); } }
    await A.rd.close();
    const lesen=`**${F.length} Dateien im Archiv**\n\n${liste.join("\n")}${F.length>300?`\n- … ${F.length-300} weitere`:""}`+(teile.length?"\n\n## Inhalt\n\n"+teile.join("\n\n"):"")+(pdfs.length?`\n\n_(${pdfs.length} PDF als Dokument angehängt: ${pdfs.map(p=>p.name).join(", ")})_`:"")+(bilder.length?`\n\n_(${bilder.length} Bild(er) angehängt)_`:"");
    return {lesen:elioDfKurz(lesen),art:"ZIP-Archiv",pdfs,bilder,bildNamen,hinweis:nicht.length?`Nicht gelesen (Format, Größe oder Grenze von 25 Dateien): ${nicht.slice(0,30).join(", ")}${nicht.length>30?" …":""}`:""}; }
  /* ---- Verteiler ---- */
  async function elioDfLesenBytes(bytes,ext){
    if(ext==="docx"||ext==="docm"||ext==="dotx") return elioDfDocx(bytes);
    if(ext==="odt"||ext==="ott"||ext==="odp") return elioDfOdt(bytes);
    if(ext==="ods") return elioDfSheetJS(bytes,"OpenOffice-Tabelle");
    if(ext==="xls") return elioDfSheetJS(bytes,"Excel (altes Format)");
    if(ext==="xlsx"||ext==="xlsm") return elioDfXlsx(bytes);
    if(ext==="doc") return elioDfDoc(bytes);
    if(ext==="eml") return elioDfEml(bytes);
    if(ext==="vcf") return elioDfVcf(bytes);
    if(ELIO_DF_GAEB.test(ext)) return elioDfGaeb(bytes,ext);
    if(ext==="knxproj") return elioDfKnx(bytes,arguments[2]);
    if(ext==="zip") return elioDfZipArchiv(bytes);
    return null; }
  async function elioDfLesen(f,ext){ try{ const bytes=new Uint8Array(await f.arrayBuffer()); return await elioDfLesenBytes(bytes,ext); }catch(e){ console.warn("Datei lesen",ext,e); return {lesen:"",art:ext.toUpperCase(),hinweis:"Die Datei konnte nicht gelesen werden ("+(e&&e.message||e)+")."}; } }
  /* Vorschau im Chat/Seitenbereich: derselbe Satz wie Elios Antworten (Überschriften, Listen, Tabellen) */
  function elioDfVorschau(d){ return `<div class="elio-txt elio-dfv">${d.hinweis?`<p class="elio-dfh">${esc0(d.hinweis)}</p>`:""}${elioAbsatz0(d.lesen||"")}</div>`; }
  /* ===== ZIP als Verzeichnis (Max 13.12.2026): Ordner und Dateien zum Antippen statt eines langen Textes =====
     Grundlage ist d.lesen (Liste „- Pfad · Größe“ und Abschnitte „### Pfad“) – klappt damit auch in gespeicherten Chats.
     PDFs und Fotos aus dem Archiv gibt es nur in dieser Sitzung (werden nicht mitgespeichert). */
  const ELIO_ORDNER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/></svg>';
  const elioIstZip=d=>!!d&&(d.art==="ZIP-Archiv"||/\.zip$/i.test(String(d.name||"")))&&d.lesen!=null&&/^\*\*\d+ Dateien im Archiv\*\*/.test(String(d.lesen));
  function elioZipDaten(d){ if(d._zip) return d._zip; const L=String(d.lesen||""), k=L.indexOf("\n## Inhalt\n"), kopf=k>=0?L.slice(0,k):L, E=[];
    kopf.split("\n").forEach(z=>{ const x=/^- (.+) · ([^·]+)$/.exec(z); if(x) E.push({p:x[1],g:x[2].trim()}); });
    const P=new Set(E.map(e=>e.p)), T={}; let akt=null, buf=[];
    const ende=()=>{ if(akt!=null) T[akt]=buf.join("\n").replace(/(\n+_\(\d+ (PDF als Dokument angehängt|Bild\(er\) angehängt)[^\n]*\)_)+\s*$/,"").trim(); };
    if(k>=0) L.slice(k+11).split("\n").forEach(z=>{ const h=/^### (.+)$/.exec(z); if(h&&P.has(h[1])){ ende(); akt=h[1]; buf=[]; } else if(akt!=null) buf.push(z); });
    ende(); Object.defineProperty(d,"_zip",{value:{E,T},enumerable:false,configurable:true}); return d._zip; }
  /* pfad = aktueller Ordner („“ = oben, sonst „Ordner/Unterordner/“), datei = geöffnete Datei oder null */
  function elioZipHTML(d,pfad,datei){ const {E,T}=elioZipDaten(d), PD=(d.pdfs||[]), BN=(d.bildNamen||[]);
    const art=p=>T[p]!=null?"text":PD.some(x=>x.name===p)?"pdf":BN.indexOf(p)>=0?"bild":"nicht";
    /* Pfadleiste erst in Unterordnern – oben steht der Archivname schon im Kopf des Reiters */
    const krumen=(p)=>{ const teile=p?p.replace(/\/$/,"").split("/"):[]; let acc=""; if(!teile.length) return ""; return `<div class="elio-zk"><button class="elio-zkb" data-elio="zipdir" data-p="">Alle Dateien</button>${teile.map(x=>{ acc+=x+"/"; return `<span class="elio-zks">/</span><button class="elio-zkb" data-elio="zipdir" data-p="${esc0(acc)}">${esc0(x)}</button>`; }).join("")}</div>`; };
    if(datei){ const ext=(datei.split(".").pop()||"").toLowerCase(), a=art(datei), ord=datei.includes("/")?datei.slice(0,datei.lastIndexOf("/")+1):"", e=E.find(x=>x.p===datei)||{g:""}; let b;
      if(a==="text"){ const x=T[datei];
        if(ext==="csv"||ext==="tsv") b=elioCsvHTML(x,ext); else if(ext==="html"||ext==="htm") b=elioHtmlAnsicht(x,datei,"elio-zhtml"); else if(ext==="md"||ext==="markdown") b=`<div class="elio-dmd">${elioMd(x)}</div>`;
        else if(typeof ELIO_TEXT!=="undefined"&&ELIO_TEXT.test(ext)) b=`<pre class="elio-dpre">${esc0(ext==="json"?elioJsonPretty(x):x)}</pre>`;
        else b=`<div class="elio-txt elio-dfv">${elioAbsatz0(x)}</div>`; }
      else if(d.zid) b=`<div class="elio-zlade" data-zid="${esc0(d.zid)}" data-p="${esc0(datei)}"><div class="elio-dleer2">Wird geöffnet …</div></div>`;
      else if(a==="pdf"){ const p=PD.find(x=>x.name===datei); b=`<iframe class="elio-rweb elio-zpdf" src="${esc0(elioB64Url(p.b64,"application/pdf"))}" title="${esc0(datei)}"></iframe>`; }
      else if(a==="bild"){ b=`<div class="elio-rbild"><img src="${esc0(d.bilder[BN.indexOf(datei)])}" alt=""></div>`; }
      else b=`<div class="elio-dleer2">Dieses Archiv wurde vor dem Update angehängt. Häng es einmal neu an, dann lassen sich alle Dateien darin öffnen.<br><small>${esc0(datei.split("/").pop())}${e.g?" · "+esc0(e.g):""}</small></div>`;
      const laden=d.zid?`<button class="elio-zzur" data-elio="zipladen" data-zid="${esc0(d.zid)}" data-p="${esc0(datei)}" aria-label="Herunterladen" title="Herunterladen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></button>`:"";
      return `<div class="elio-zip">${krumen(ord)}<div class="elio-zkopf"><button class="elio-zzur" data-elio="zipdir" data-p="${esc0(ord)}" aria-label="Zurück">${'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>'}</button><b>${esc0(datei.split("/").pop())}</b><small>${esc0(e.g)}</small><span class="elio-sp"></span>${a==="text"&&/^html?$/.test(ext)?elioHtmlUmschalter():""}${laden}</div><div class="elio-zinh">${b}</div></div>`; }
    /* Ordneransicht: Unterordner zuerst, dann Dateien */
    const ord=new Map(), dat=[]; E.forEach(x=>{ if(!x.p.startsWith(pfad)) return; const rest=x.p.slice(pfad.length), i=rest.indexOf("/");
      if(i>=0){ const o=rest.slice(0,i); ord.set(o,(ord.get(o)||0)+1); } else dat.push(x); });
    const zeile=(act,p,ic,farbe,name,unter)=>`<button class="elio-zz" data-elio="${act}" data-p="${esc0(p)}"><span class="fic" style="color:${farbe}">${ic}</span><span class="fmeta"><b>${esc0(name)}</b><small>${esc0(unter)}</small></span></button>`;
    const L=[...[...ord.entries()].sort((a,b)=>a[0].localeCompare(b[0],"de")).map(([o,n])=>zeile("zipdir",pfad+o+"/",ELIO_ORDNER,"#B48A39",o,`${n} ${n===1?"Datei":"Dateien"}`)),
      ...dat.sort((a,b)=>a.p.localeCompare(b.p,"de")).map(x=>{ const t=elioDateiTyp(x.p), a=art(x.p); return zeile("zipdatei",x.p,t.svg,t.farbe,x.p.slice(pfad.length),`${x.g} · ${a==="text"?"von Elio gelesen":a==="pdf"?"PDF – Elio hat es bekommen":a==="bild"?"Foto – Elio hat es bekommen":"zum Ansehen"}`); })];
    return `<div class="elio-zip">${krumen(pfad)}${!pfad&&d.hinweis?`<p class="elio-dfh">${esc0(d.hinweis)}</p>`:""}<div class="elio-zl">${L.join("")||`<div class="elio-dleer2">Leerer Ordner</div>`}</div></div>`; }
  /* Original-ZIP merken (Max 13.12.2026: Fotos, PDFs und alle anderen Dateien im Archiv öffnen können): in dieser Sitzung im Speicher,
     dazu auf diesem Gerät in IndexedDB (elio_anhaenge, höchstens 30 Archive). Geht nicht an die KI und nicht in den Abgleich. */
  const ELIO_ZIPS={};
  function elioIdb(){ return new Promise((ok,no)=>{ try{ const r=indexedDB.open("elio_anhaenge",1); r.onupgradeneeded=()=>{ r.result.createObjectStore("zip"); }; r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); }catch(e){ no(e); } }); }
  async function elioZipMerken(id,blob){ ELIO_ZIPS[id]=blob;
    try{ const db=await elioIdb(), st=db.transaction("zip","readwrite").objectStore("zip"); st.put({t:Date.now(),b:blob},id);
      const alle=[]; st.openCursor().onsuccess=ev=>{ const c=ev.target.result; if(c){ alle.push([c.key,(c.value||{}).t||0]); c.continue(); } else alle.sort((a,b)=>b[1]-a[1]).slice(30).forEach(([k])=>st.delete(k)); }; }catch(e){} }
  async function elioZipBlob(id){ if(ELIO_ZIPS[id]) return ELIO_ZIPS[id];
    try{ const db=await elioIdb(); return await new Promise(ok=>{ const q=db.transaction("zip").objectStore("zip").get(id); q.onsuccess=()=>{ const v=q.result; if(v&&v.b) ELIO_ZIPS[id]=v.b; ok(v&&v.b||null); }; q.onerror=()=>ok(null); }); }catch(e){ return null; } }
  async function elioZipLaden(id,pfad){ const b=await elioZipBlob(id); if(!b) return null; const A=await elioDfZip(new Uint8Array(await b.arrayBuffer())), e=A.by[pfad]; if(!e||e.directory){ await A.rd.close(); return null; }
    const u=await A.bin(e); await A.rd.close(); const ext=(pfad.split(".").pop()||"").toLowerCase();
    const typ={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif",bmp:"image/bmp",svg:"image/svg+xml",pdf:"application/pdf",mp4:"video/mp4",mov:"video/quicktime",webm:"video/webm",mp3:"audio/mpeg",m4a:"audio/mp4",wav:"audio/wav"}[ext]||"application/octet-stream";
    return new Blob([u],{type:typ}); }
  let _elioZipUrls=[];
  /* Platzhalter „Wird geöffnet …“ füllen: Foto, PDF, Video, Ton, Text – sonst Herunterladen */
  function elioZipNach(box){ if(!box) return; box.querySelectorAll(".elio-zlade").forEach(async el=>{ const p=el.dataset.p, ext=(p.split(".").pop()||"").toLowerCase(), b=await elioZipLaden(el.dataset.zid,p).catch(()=>null);
      if(!el.isConnected) return;
      if(!b){ el.innerHTML=`<div class="elio-dleer2">Das Archiv liegt nur auf dem Gerät, auf dem es angehängt wurde.<br><small>${esc0(p.split("/").pop())}</small></div>`; return; }
      _elioZipUrls.splice(0).forEach(u=>{ try{ URL.revokeObjectURL(u); }catch(x){} }); const url=URL.createObjectURL(b); _elioZipUrls.push(url);
      if(/^image\//.test(b.type)) el.innerHTML=`<div class="elio-rbild"><img src="${esc0(url)}" alt=""></div>`;
      else if(b.type==="application/pdf") el.innerHTML=`<iframe class="elio-rweb elio-zpdf" src="${esc0(url)}" title="${esc0(p)}"></iframe>`;
      else if(/^video\//.test(b.type)) el.innerHTML=`<video class="elio-zvid" src="${esc0(url)}" controls></video>`;
      else if(/^audio\//.test(b.type)) el.innerHTML=`<div class="elio-zton"><audio src="${esc0(url)}" controls></audio></div>`;
      else if(typeof ELIO_TEXT!=="undefined"&&ELIO_TEXT.test(ext)&&b.size<2e6) el.innerHTML=`<pre class="elio-dpre">${esc0(await b.text())}</pre>`;
      else el.innerHTML=`<div class="elio-dleer2">Für dieses Format gibt es keine Vorschau.<br><small>Oben rechts kannst du die Datei herunterladen.</small></div>`; }); }
  /* Für die automatischen Tests */
  window.ElioDateiLesen=async(name,bytes,pw)=>{ const ext=(String(name).split(".").pop()||"").toLowerCase(); const r=await elioDfLesenBytes(new Uint8Array(bytes),ext,pw); return r&&{lesen:r.lesen,art:r.art,hinweis:r.hinweis||"",gesperrt:!!r.gesperrt,falsch:!!r.falsch,pdfs:(r.pdfs||[]).length,bilder:(r.bilder||[]).length}; };
  /* Passwort-Dialog für geschützte ETS-Projekte (im Stil der App-Dialoge). Das Passwort wird nicht gespeichert und nie an die KI geschickt. */
  function elioDfPwAuf(i){ const d=ELIO.dateien[+i]; if(!d) return;
    elioAppDlg("ETS-Projekt entsperren",`<p class="meta" style="margin:0 0 14px">„${esc0(d.name)}“ ist mit einem Projektpasswort geschützt. Das Passwort bleibt auf diesem Gerät und wird nicht gespeichert.</p>
      <div class="tf fl"><input id="elio-df-pw" type="password" autocomplete="off" placeholder=" " data-i="${+i}"><label for="elio-df-pw">Projektpasswort</label></div><p class="meta elio-df-pwf" id="elio-df-pwf" hidden></p>`,
      `<button class="btn-text" data-elio="dlgzu">Abbrechen</button><button class="btn-text" data-elio="dfpwok" data-i="${+i}">Entsperren</button>`);
    const inp=document.getElementById("elio-df-pw"); if(inp) inp.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); elioDfPwOk(i); } }); }
  async function elioDfPwOk(i){ const d=ELIO.dateien[+i], inp=document.getElementById("elio-df-pw"), fe=document.getElementById("elio-df-pwf"), k=document.querySelector('#elio-dlg [data-elio="dfpwok"]'); if(!d||!inp||!d._f) return;
    const pw=inp.value; if(!pw){ inp.focus(); return; } if(k){ k.disabled=true; k.textContent="Entsperrt …"; }
    let r=null; try{ r=await elioDfLesenBytes(new Uint8Array(await d._f.arrayBuffer()),"knxproj",pw); }catch(e){ r={gesperrt:true,falsch:true}; }
    if(!r||r.gesperrt){ if(k){ k.disabled=false; k.textContent="Entsperren"; } if(fe){ fe.hidden=false; fe.textContent=r&&r.falsch?"Das Passwort stimmt nicht.":"Das Projekt konnte nicht geöffnet werden."; } inp.select(); return; }
    d.lesen=r.lesen; d.art=r.art; d.hinweis=r.hinweis||""; d.gesperrt=false; delete d._f; elioDlgZu(); elioFiles(); }
