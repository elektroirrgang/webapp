  /* ===== Konverter: zusätzliche Formate ohne KI (Max 15.12.2026) =====
     Word → PDF mit Seitenlayout (docx-preview), echtes Word (.docx) schreiben, iPhone-Fotos (HEIC), PDFs zusammenfügen und
     aufteilen (pdf-lib), GAEB-XML und DATANORM → Tabelle. Alles läuft im Browser; die Bibliotheken liegen in vendor/ und werden
     erst geladen, wenn sie gebraucht werden. Fehler hier sind „lokal“ – dann hilft auch die KI nicht weiter. */
  const _elioKvLibP={};
  function elioKvLib(datei,glob){ if(window[glob]) return Promise.resolve(window[glob]);
    return _elioKvLibP[datei]||(_elioKvLibP[datei]=new Promise((ok,no)=>{ const s=document.createElement("script"); s.src=new URL("../vendor/"+datei,document.baseURI).href;
      s.onload=()=>window[glob]?ok(window[glob]):no(new Error(datei)); s.onerror=()=>{ delete _elioKvLibP[datei]; no(new Error(datei)); }; document.head.appendChild(s); })); }
  const elioKvLokalFehler=t=>({lokal:true,message:t});
  /* ---- iPhone-Fotos (HEIC/HEIF) → JPG ---- */
  async function elioKvHeicDatei(f){ let H; try{ H=await elioKvLib("heic2any-0.0.4.min.js","heic2any"); }catch(e){ throw elioKvLokalFehler("Der HEIC-Umwandler konnte nicht geladen werden – Internet prüfen."); }
    let b; try{ b=await H({blob:f,toType:"image/jpeg",quality:0.92}); }catch(e){ throw elioKvLokalFehler("Dieses iPhone-Foto konnte nicht gelesen werden."); }
    if(Array.isArray(b)) b=b[0]; return new File([b],String(f.name).replace(/\.[^.]+$/,"")+".jpg",{type:"image/jpeg"}); }
  /* ---- Word → PDF: Seiten wie in Word (Ränder, Kopf-/Fußzeile, Tabellen, Bilder) und dann „Drucken → Als PDF speichern“ ---- */
  async function elioKvWordLibs(){ try{ await elioKvLib("jszip-3.10.1.min.js","JSZip"); return await elioKvLib("docx-preview-0.3.6.min.js","docx"); }
    catch(e){ throw elioKvLokalFehler("Der Word-Umwandler konnte nicht geladen werden – Internet prüfen."); } }
  /* Für den Druck: Seitenränder aus Word als @page-Rand, Kopf- und Fußzeile über thead/tfoot auf JEDER Seite wiederholen
     (docx-preview zeichnet einen Abschnitt als eine lange Seite – der Browser bricht ihn beim Drucken selbst um) */
  function elioKvWordSeiten(doc){ const S=[...doc.querySelectorAll("section.docx")]; if(!S.length) return; const s0=S[0].style;
    const st=doc.createElement("style"); st.textContent=`@page{${s0.width&&s0.minHeight?`size:${s0.width} ${s0.minHeight};`:""}margin:${s0.paddingTop||"2cm"} ${s0.paddingRight||"2cm"} ${s0.paddingBottom||"2cm"} ${s0.paddingLeft||"2cm"}}
      section.docx{padding:0!important;width:auto!important;min-height:0!important}
      table.elio-kvseite{width:100%;border-collapse:collapse}table.elio-kvseite>*>tr>td{padding:0;border:0;vertical-align:top}
      table.elio-kvseite header,table.elio-kvseite footer{margin:0!important;min-height:0!important;position:static!important}
      table.elio-kvseite thead td>header{padding-bottom:8pt}table.elio-kvseite tfoot td>footer{padding-top:8pt}`;
    doc.head.appendChild(st);
    S.forEach(sec=>{ const kopf=sec.querySelector(":scope>header"), fuss=sec.querySelector(":scope>footer"), T=doc.createElement("table"); T.className="elio-kvseite";
      const zeile=(teil,el)=>{ const t=doc.createElement(teil), tr=doc.createElement("tr"), td=doc.createElement("td"); if(el) td.appendChild(el); tr.appendChild(td); t.appendChild(tr); T.appendChild(t); return td; };
      zeile("thead",kopf); zeile("tfoot",fuss); const td=zeile("tbody",null); while(sec.firstChild) td.appendChild(sec.firstChild); sec.appendChild(T); }); }
  async function elioKvWordDruck(f,titel){ const D=await elioKvWordLibs();
    const fr=document.createElement("iframe"); fr.style.cssText="position:fixed;left:-12000px;top:0;width:1000px;height:1400px;border:0"; document.body.appendChild(fr);
    const doc=fr.contentDocument; doc.open();
    doc.write(`<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc0(titel)}</title><style>html,body{margin:0;background:#fff}
      .docx-wrapper{background:none!important;padding:0!important;display:block!important}
      .docx-wrapper>section.docx{box-shadow:none!important;margin:0!important;break-after:page;page-break-after:always}
      .docx-wrapper>section.docx:last-child{break-after:auto;page-break-after:auto}</style></head><body><div id="s"></div><div id="b"></div></body></html>`); doc.close();
    try{ await D.renderAsync(await f.arrayBuffer(),doc.getElementById("b"),doc.getElementById("s"),{inWrapper:true,breakPages:true,ignoreLastRenderedPageBreak:true,renderHeaders:true,renderFooters:true,renderFootnotes:true,renderEndnotes:true,useBase64URL:true,experimental:true}); }
    catch(e){ fr.remove(); throw elioKvLokalFehler("Die Word-Datei konnte nicht gelesen werden."); }
    elioKvWordSeiten(doc);
    await Promise.all([...doc.images].map(im=>im.complete?0:new Promise(r=>{ im.onload=im.onerror=r; })));
    setTimeout(()=>{ try{ fr.contentWindow.focus(); fr.contentWindow.print(); }catch(e){} setTimeout(()=>fr.remove(),60000); },120); }
  /* ---- Echtes Word (.docx) aus HTML: Überschriften, Absätze, fett/kursiv/unterstrichen, Listen, Tabellen, Trennlinien ---- */
  function elioKvDocxBlob(html,titel){ const d=new DOMParser().parseFromString(`<div>${html||""}</div>`,"text/html").body.firstChild;
    const X=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
    const run=(t,f)=>`<w:r>${f.b||f.i||f.u||f.c?`<w:rPr>${f.c?'<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>':""}${f.b?"<w:b/>":""}${f.i?"<w:i/>":""}${f.u?'<w:u w:val="single"/>':""}</w:rPr>`:""}<w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
    const runs=(n,f)=>[...n.childNodes].map(c=>{ if(c.nodeType===3) return c.textContent?run(c.textContent.replace(/\s+/g," "),f):""; if(c.nodeType!==1) return ""; const t=c.tagName;
      if(t==="BR") return "<w:r><w:br/></w:r>"; const g={...f}; if(t==="B"||t==="STRONG"||t==="TH") g.b=1; if(t==="I"||t==="EM") g.i=1; if(t==="U") g.u=1; if(t==="CODE") g.c=1; return runs(c,g); }).join("");
    const para=(inner,stil,pp)=>`<w:p>${stil||pp?`<w:pPr>${stil?`<w:pStyle w:val="${stil}"/>`:""}${pp||""}</w:pPr>`:""}${inner}</w:p>`;
    const RAND=["top","left","bottom","right","insideH","insideV"].map(s=>`<w:${s} w:val="single" w:sz="4" w:space="0" w:color="A0A0A0"/>`).join("");
    const blk=n=>[...n.childNodes].map(c=>{ if(c.nodeType===3) return c.textContent.trim()?para(run(c.textContent.trim(),{})):""; if(c.nodeType!==1) return ""; const t=c.tagName;
      if(/^H[1-6]$/.test(t)) return para(runs(c,{}),"berschrift"+Math.min(+t[1],3));
      if(t==="P") return para(runs(c,{}));
      if(t==="UL"||t==="OL") return [...c.children].map((li,i)=>para(run(t==="OL"?(i+1)+".\t":"•\t",{})+runs(li,{}),"",'<w:tabs><w:tab w:val="left" w:pos="360"/></w:tabs><w:ind w:left="360" w:hanging="360"/>')).join("");
      if(t==="TABLE"){ const R=[...c.querySelectorAll("tr")]; if(!R.length) return ""; const n=Math.max(...R.map(r=>r.children.length)), w=Math.floor(9638/n);
        return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${RAND}</w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${Array.from({length:n},()=>`<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid>`
          +R.map(r=>`<w:tr>${Array.from({length:n},(x,i)=>{ const td=r.children[i]; return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr>${para(td?runs(td,{}):"")}</w:tc>`; }).join("")}</w:tr>`).join("")+`</w:tbl>`+para(""); }
      if(t==="PRE") return c.textContent.replace(/\n$/,"").split("\n").map(l=>para(run(l,{c:1}))).join("");
      if(t==="HR") return para("","",'<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="A0A0A0"/></w:pBdr>');
      if(t==="IMG"||t==="SCRIPT"||t==="STYLE") return ""; if(/^(B|STRONG|I|EM|U|SPAN|A|CODE)$/.test(t)) return para(runs(c,{})); return blk(c); }).join("");
    const ns='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    const body=blk(d)||para("");
    const docXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${ns}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const h=(id,name,sz)=>`<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Standard"/><w:next w:val="Standard"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/></w:pPr><w:rPr><w:b/><w:sz w:val="${sz}"/></w:rPr></w:style>`;
    const stylesXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${ns}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/><w:sz w:val="22"/><w:lang w:val="de-DE"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`
      +`<w:style w:type="paragraph" w:default="1" w:styleId="Standard"><w:name w:val="Normal"/><w:qFormat/></w:style>`+h("berschrift1","heading 1",36)+h("berschrift2","heading 2",30)+h("berschrift3","heading 3",26)+`</w:styles>`;
    const ct=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;
    const rels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`;
    const drels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
    const jetzt=new Date().toISOString().replace(/\.\d+Z$/,"Z");
    const core=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${X(titel||"")}</dc:title><dc:creator>Elektro Irrgang</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${jetzt}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${jetzt}</dcterms:modified></cp:coreProperties>`;
    const z=elioZip([["[Content_Types].xml",ct],["_rels/.rels",rels],["docProps/core.xml",core],["word/document.xml",docXml],["word/_rels/document.xml.rels",drels],["word/styles.xml",stylesXml]]);
    return new Blob([z],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"}); }
  /* ---- PDFs und Bilder zu einer PDF zusammenfügen / eine PDF in einzelne Seiten aufteilen ---- */
  async function elioKvPdfLib(){ try{ return await elioKvLib("pdf-lib-1.17.1.min.js","PDFLib"); }catch(e){ throw elioKvLokalFehler("Der PDF-Baukasten konnte nicht geladen werden – Internet prüfen."); } }
  async function elioKvPdfZusammen(F,basis){ const L=await elioKvPdfLib(), out=await L.PDFDocument.create(); let n=0;
    for(let f of F){ let ext=elioKvExt(f.name);
      if(ext==="heic"||ext==="heif"){ f=await elioKvHeicDatei(f); ext="jpg"; }
      if(ext==="pdf"){ let src; try{ src=await L.PDFDocument.load(await f.arrayBuffer(),{ignoreEncryption:true}); }catch(e){ throw elioKvLokalFehler(`„${f.name}“ ist keine lesbare PDF.`); }
        const P=await out.copyPages(src,src.getPageIndices()); P.forEach(p=>out.addPage(p)); n+=P.length; continue; }
      if(ELIO_KV_BILD.test(ext)){ let bytes, png=false;
        if(ext==="jpg"||ext==="jpeg") bytes=new Uint8Array(await f.arrayBuffer()); else if(ext==="png"){ bytes=new Uint8Array(await f.arrayBuffer()); png=true; }
        else { const r=await elioKvBild(f,"jpg","x"); bytes=new Uint8Array(await r.blob.arrayBuffer()); }
        let im; try{ im=png?await out.embedPng(bytes):await out.embedJpg(bytes); }catch(e){ const r=await elioKvBild(f,"jpg","x"); im=await out.embedJpg(new Uint8Array(await r.blob.arrayBuffer())); }
        const quer=im.width>im.height, pw=quer?841.89:595.28, ph=quer?595.28:841.89, m=28, s=Math.min((pw-2*m)/im.width,(ph-2*m)/im.height);
        out.addPage([pw,ph]).drawImage(im,{x:(pw-im.width*s)/2,y:(ph-im.height*s)/2,width:im.width*s,height:im.height*s}); n++; continue; }
      throw elioKvLokalFehler(`„${f.name}“ passt nicht in eine PDF – zusammenfügen geht mit PDFs und Bildern.`); }
    const b=await out.save();
    return {name:basis+".pdf",blob:new Blob([b],{type:"application/pdf"}),info:`PDF · ${n} ${n===1?"Seite":"Seiten"} aus ${F.length} Dateien`}; }
  async function elioKvPdfTeilen(f,basis){ const L=await elioKvPdfLib(); let src; try{ src=await L.PDFDocument.load(await f.arrayBuffer(),{ignoreEncryption:true}); }catch(e){ throw elioKvLokalFehler("Diese PDF konnte nicht gelesen werden."); }
    const n=src.getPageCount(), D=[];
    for(let i=0;i<n;i++){ const d=await L.PDFDocument.create(); const [p]=await d.copyPages(src,[i]); d.addPage(p); D.push([`${basis} – Seite ${i+1}.pdf`,new Uint8Array(await d.save())]); }
    if(n===1) return {name:D[0][0],blob:new Blob([D[0][1]],{type:"application/pdf"}),info:"PDF · 1 Seite"};
    return {name:`${basis} – Seiten einzeln.zip`,blob:new Blob([elioZip(D)],{type:"application/zip"}),info:`ZIP · ${n} PDFs, eine je Seite`}; }
  /* ---- GAEB-XML (X81–X86 …): Positionen mit OZ, Kurz- und Langtext, Menge, Einheit, EP, GP ---- */
  function elioKvGaebBlaetter(bytes){ const doc=new DOMParser().parseFromString(new TextDecoder("utf-8").decode(bytes),"application/xml");
    const T=(el,n)=>el?[...el.getElementsByTagNameNS("*",n)]:[], txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"", zahl=s=>{ const v=parseFloat(String(s).replace(",",".")); return isNaN(v)?"":v; };
    const oz=el=>{ const P=[]; let p=el; while(p&&p.nodeType===1){ const r=p.getAttribute&&p.getAttribute("RNoPart"); if(r) P.unshift(r); p=p.parentNode; } return P.join("."); };
    const R=T(doc,"Item").map(it=>{ const kurz=txt(T(it,"OutlineText")[0])||txt(T(it,"OutlTxt")[0]), lang=txt(T(it,"DetailTxt")[0]), q=txt(T(it,"Qty")[0]);
      return [oz(it),kurz||lang.slice(0,160),lang&&lang!==kurz?lang:"",q?zahl(q):"",txt(T(it,"QU")[0]),zahl(txt(T(it,"UP")[0])),zahl(txt(T(it,"IT")[0]))]; });
    if(!R.length) return null; return [{name:"Leistungsverzeichnis",zeilen:[["OZ","Kurztext","Langtext","Menge","Einheit","EP","GP"],...R]}]; }
  /* ---- DATANORM 4 (Artikeldaten vom Großhändler): A-Sätze → Artikeltabelle. Preis mit zwei Nachkommastellen ohne Komma;
     Preiseinheit 0/1/2/3 = je 1/10/100/1000. Unbekannte Satzarten bleiben unberücksichtigt. ---- */
  /* DATANORM kommt oft im alten DOS-Zeichensatz (Codepage 850): dann die Umlaute selbst übersetzen, sonst Windows-1252 */
  const ELIO_KV_CP850={0x81:"ü",0x84:"ä",0x94:"ö",0x8E:"Ä",0x99:"Ö",0x9A:"Ü",0xE1:"ß",0x82:"é",0x8A:"è",0x85:"à",0xF8:"°",0xFD:"²",0xFC:"³",0xE6:"µ",0xF1:"±",0xAB:"½",0xAC:"¼"};
  function elioKvDnText(bytes){ let dos=0, win=0; for(let i=0;i<bytes.length;i++){ const b=bytes[i]; if(b===0x81||b===0x84||b===0x94||b===0x8E||b===0x99||b===0x9A||b===0xE1) dos++; else if(b===0xE4||b===0xF6||b===0xFC||b===0xC4||b===0xD6||b===0xDC||b===0xDF) win++; }
    try{ const u=new TextDecoder("utf-8",{fatal:true}).decode(bytes); if(/[äöüÄÖÜß]/.test(u)) return u; }catch(e){}
    if(dos>win){ let s=""; for(let i=0;i<bytes.length;i++){ const b=bytes[i]; s+=b<0x80?String.fromCharCode(b):ELIO_KV_CP850[b]||"?"; } return s; }
    return new TextDecoder("windows-1252").decode(bytes); }
  function elioKvDatanormBlaetter(bytes){ const t=elioKvDnText(bytes), L=t.split(/\r?\n/), A=L.filter(l=>/^A;/.test(l)).map(l=>l.split(";").map(s=>s.trim()));
    if(!A.length) return null; const PE={"0":1,"1":10,"2":100,"3":1000};
    const R=A.map(f=>[f[2]||"",[f[4],f[5]].filter(Boolean).join(" "),f[8]||"",/^\d+$/.test(f[9]||"")?Number(f[9])/100:(f[9]||""),PE[f[7]]?"je "+PE[f[7]]:(f[7]||""),f[6]==="1"?"Brutto":f[6]==="2"?"Netto":(f[6]||""),f[10]||"",f[11]||""]);
    return [{name:"Artikel",zeilen:[["Artikelnummer","Text","Mengeneinheit","Preis (€)","Preiseinheit","Preisart","Rabattgruppe","Warengruppe"],...R]}]; }
