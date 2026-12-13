/* ===== Datei-Symbole: Entwicklerseite im Labor (Max 13.12.2026) =====
   Symbole und Farben der Elio-Dateiformate ausprobieren und festlegen, BEVOR sie in den echten Chat kommen.
   NUR ENTWURF: Der Bestand wird aus Elio gelesen (window.ElioDateiBestand, Kopien). Diese Seite ändert Elio nie –
   der Entwurf liegt nur auf diesem Gerät (localStorage „dsym_entwurf“) und wird per JSON exportiert/importiert.
   Motive: die Linienmotive aus Elio_Dateisymbole_SVG.zip (ohne die fest eingefärbte Kachel), der Bestand aus Elio
   und „KNX-Bus“ (eigenes Motiv, nicht im ZIP). Import nimmt nur bekannte Motiv-IDs und #RRGGBB-Farben, nie SVG-Markup. */
const DSY_KEY="dsym_entwurf";
/* Motive aus dem ZIP (24er-Raster, Linie 1,7 wie die Elio-Symbole) */
const DSY_ZIP_MOT={"file-text":"<path d=\"M5 2h9l5 5v15H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z M14 2v6h5\"/><path d=\"M8 12h7 M8 16h7 M8 19h4\"/>","file-type":"<path d=\"M5 2h9l5 5v15H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z M14 2v6h5\"/><path d=\"M8 12h7 M11.5 12v7 M9.5 19h4\"/>","file-code":"<path d=\"M5 2h9l5 5v15H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z M14 2v6h5\"/><path d=\"m10 11-3 3 3 3 M14 11l3 3-3 3\"/>","file-spreadsheet":"<path d=\"M5 2h9l5 5v15H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z M14 2v6h5\"/><rect x=\"7\" y=\"11\" width=\"9\" height=\"8\" rx=\"0.5\"/><path d=\"M7 15h9 M11.5 11v8\"/>","table":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 9h18 M3 14.5h18 M9 9v11 M15 9v11\"/>","presentation":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"13\" rx=\"1\"/><path d=\"M12 16v5 M8 21l4-3 4 3 M7 12l4-4 3 2 3-4\"/>","braces":"<path d=\"M9 3H7a2 2 0 0 0-2 2v4l-2 3 2 3v4a2 2 0 0 0 2 2h2 M15 3h2a2 2 0 0 1 2 2v4l2 3-2 3v4a2 2 0 0 1-2 2h-2\"/>","database":"<ellipse cx=\"12\" cy=\"5\" rx=\"8\" ry=\"3\"/><path d=\"M4 5v14c0 4 16 4 16 0V5 M4 12c0 4 16 4 16 0\"/>","terminal":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"m7 9 3 3-3 3 M13 16h4\"/>","binary":"<path d=\"M5 4h3v7H5z M16 13h3v7h-3z M15 6l2-2v7 M4 15l2-2v7\"/>","image":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"8\" cy=\"8\" r=\"2\"/><path d=\"m3 17 5-5 4 4 4-6 5 5\"/>","pen-tool":"<path d=\"m12 3 8 8-4 9-5-3-7 3 3-7-3-5 8-5Z M12 3v8 M7 13l5-2 4 9\"/><circle cx=\"12\" cy=\"11\" r=\"1.5\"/>","images":"<rect x=\"6\" y=\"3\" width=\"15\" height=\"15\" rx=\"2\"/><path d=\"M3 7v14h15 M6 15l4-4 3 3 3-5 5 5\"/><circle cx=\"10\" cy=\"7\" r=\"1.3\"/>","music":"<path d=\"M9 18V5l12-3v13 M9 9l12-3\"/><ellipse cx=\"6\" cy=\"18\" rx=\"3\" ry=\"2.5\"/><ellipse cx=\"18\" cy=\"15\" rx=\"3\" ry=\"2.5\"/>","audio-waveform":"<path d=\"M3 10v4 M6 7v10 M9 4v16 M12 8v8 M15 3v18 M18 7v10 M21 10v4\"/>","video":"<rect x=\"2\" y=\"5\" width=\"14\" height=\"14\" rx=\"2\"/><path d=\"m16 10 6-4v12l-6-4\"/>","file-archive":"<path d=\"M5 2h9l5 5v15H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z M14 2v6h5\"/><path d=\"M11 3h2 M10 6h2 M11 9h2 M10 12h2 M11 15h2\"/><rect x=\"9\" y=\"17\" width=\"5\" height=\"3\" rx=\"0.8\"/>","mail":"<rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/><path d=\"m3 6 9 7 9-7\"/>","file":"<path d=\"M5 2h9l5 5v15H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z M14 2v6h5\"/>"};
const DSY_ZIP_NAME={"file-text":"Textseite","file-type":"Schriftseite","file-code":"Codeseite","file-spreadsheet":"Tabellenseite","table":"Tabelle","presentation":"Präsentation","braces":"Klammern","database":"Datenbank","terminal":"Terminal","binary":"Binär","image":"Bild","pen-tool":"Zeichenstift","images":"Bilderstapel","music":"Musik","audio-waveform":"Tonwelle","video":"Video","file-archive":"Archiv","mail":"Brief","file":"Leeres Blatt"};
/* Zuordnung im ZIP (file-types.json): Endung → Motiv und Farbe */
const DSY_ZIP_EXT={"pdf":["file-text","#DC4242"],"docx":["file-text","#3978D8"],"doc":["file-text","#3978D8"],"txt":["file-text","#85858D"],"rtf":["file-type","#6589BD"],"odt":["file-text","#4285D4"],"md":["file-code","#85858D"],"tex":["file-type","#378F83"],"xlsx":["file-spreadsheet","#218653"],"xls":["file-spreadsheet","#218653"],"csv":["table","#329A6B"],"tsv":["table","#329A6B"],"ods":["file-spreadsheet","#218653"],"pptx":["presentation","#D46839"],"ppt":["presentation","#D46839"],"odp":["presentation","#DF953C"],"html":["file-code","#E46B30"],"css":["file-code","#387ACD"],"js":["file-code","#BFA328"],"ts":["file-code","#3178C6"],"json":["braces","#727782"],"xml":["file-code","#D88C38"],"yaml":["file-code","#9958BA"],"yml":["file-code","#9958BA"],"py":["file-code","#3578AB"],"sql":["database","#597B9F"],"sh":["terminal","#626A73"],"hex":["binary","#626A73"],"png":["image","#8754C4"],"jpg":["image","#8754C4"],"jpeg":["image","#8754C4"],"webp":["image","#8754C4"],"svg":["pen-tool","#D99535"],"gif":["images","#8754C4"],"bmp":["image","#8754C4"],"tiff":["image","#8754C4"],"mp3":["music","#C45198"],"wav":["audio-waveform","#C45198"],"flac":["music","#C45198"],"m4a":["music","#C45198"],"mp4":["video","#735ACB"],"mov":["video","#735ACB"],"avi":["video","#735ACB"],"webm":["video","#735ACB"],"zip":["file-archive","#B48A39"],"rar":["file-archive","#B48A39"],"7z":["file-archive","#B48A39"],"tar":["file-archive","#B48A39"],"eml":["mail","#4D83BE"],"log":["file-text","#777780"],"db":["database","#597B9F"]};
/* Eigene Motive (nicht im ZIP) */
const DSY_EIGEN_MOT={"knx-bus":["KNX-Bus","<path d=\"M3 12h18\"/><rect x=\"4\" y=\"4\" width=\"5\" height=\"5\" rx=\"1\"/><rect x=\"15\" y=\"4\" width=\"5\" height=\"5\" rx=\"1\"/><rect x=\"9.5\" y=\"15\" width=\"5\" height=\"5\" rx=\"1\"/><path d=\"M6.5 9v3 M17.5 9v3 M12 12v3\"/>"]};
const DSY_BEST_NAME={doc:"Dokument",sheet:"Tabelle",web:"Globus",code:"Code",zip:"Reißverschluss",file:"Leeres Blatt"};
/* Dateigruppen: [id, Name, Beispielname, Endungen] – Endungen aus ELIO_FMAP, den Datei-Handlern (Text, PDF, Excel, dateiformate.js, Bilder) und dem ZIP */
const DSY_GRUPPEN=[
  ["pdf","PDF","Angebot",["pdf"]],
  ["text","Textdokumente","Anschreiben",["docx","doc","docm","dotx","odt","ott","rtf","tex"]],
  ["tab","Tabellen","Messwerte",["xlsx","xls","xlsm","ods","csv","tsv"]],
  ["praes","Präsentationen","Schulung",["pptx","ppt","odp"]],
  ["klar","Reiner Text","Notiz",["txt","text","md","markdown","log"]],
  ["web","Web und Grafik","Seite",["html","htm","xml","svg","css"]],
  ["code","Code und Konfiguration","Einstellungen",["json","yaml","yml","ini","cfg","conf","js","ts","py","sh","sql","db","hex"]],
  ["mail","E-Mail","Anfrage",["eml","msg"]],
  ["kontakt","Kontakt","Kontakt",["vcf"]],
  ["termin","Termin","Termin",["ics"]],
  ["gaeb","Ausschreibung (GAEB)","Leistungsverzeichnis",["x80","x81","x82","x83","x84","x85","x86","x87","x88","x89","d81","d82","d83","d84","d85","d86","p81","p82","p83","p84","p85","p86"]],
  ["knx","KNX (ETS-Projekt)","Projekt",["knxproj"]],
  ["cad","CAD-Pläne","Grundriss",["dwg","dxf"]],
  ["archiv","Archive","Paket",["zip","rar","7z","tar"]],
  ["bild","Bilder","Foto",["jpg","jpeg","png","webp","gif","bmp","tiff"]],
  ["audio","Audio","Sprachmemo",["m4a","mp3","wav","flac"]],
  ["video","Video","Baustelle",["mp4","mov","avi","webm"]]];
const DSY_WERTE=[["hs","hellSymbol","Hell · Symbol"],["hk","hellKachel","Hell · Kachel"],["ds","dunkelSymbol","Dunkel · Symbol"],["dk","dunkelKachel","Dunkel · Kachel"]];
const DSY_ZIEL=4.5;
let DSY=null, DSY_AUSW=[], DSY_ANKER=null, DSY_MEHR=false, DSY_Q="", DSY_F="alle", DSY_T=0;   /* DSY_AUSW = gewählte Endungen (leer = Seitenbereich zu) */

/* ---- Bestand aus Elio (nur lesen) ---- */
function dsyB(){ try{ return typeof ElioDateiBestand==="function"?ElioDateiBestand():null; }catch(e){ return null; } }
let _dsyB=null; const dsyBest=()=>_dsyB||(_dsyB=dsyB())||{glyphen:{},fmap:{},standard:{glyph:"file",farbe:"#64748B"},lesbar:()=>false,stil:()=>{}};
function dsyGruppenListe(){ const G=DSY_GRUPPEN.map(g=>[g[0],g[1],g[2],g[3].slice()]), alle=new Set(G.flatMap(g=>g[3]));
  const rest=Object.keys(dsyBest().fmap).filter(e=>!alle.has(e)); if(rest.length) G.push(["weitere","Weitere","Datei",rest]);   /* neue Endungen in Elio tauchen hier auf */
  return G; }
const dsyAlleExt=()=>dsyGruppenListe().flatMap(g=>g[3]);
const dsyGruppeVon=e=>(dsyGruppenListe().find(g=>g[3].includes(e))||[""])[0];
const dsyGruppe=id=>dsyGruppenListe().find(g=>g[0]===id);
const dsyBeispiel=e=>`${(dsyGruppenListe().find(g=>g[3].includes(e))||[,,"Datei"])[2]}.${e}`;
function dsyBestand(e){ const B=dsyBest(), m=B.fmap[e]||B.standard; return {icon:"bestand-"+m.glyph,farbe:m.farbe,eigen:!!B.fmap[e]}; }
/* Elio liest den Inhalt / nur Symbol / Bild (Elio sieht es, wenn es als Bild angehängt wird) */
function dsyStatus(e){ if(dsyBest().lesbar(e)) return "liest"; if(dsyGruppeVon(e)==="bild") return "bild"; return "symbol"; }
const DSY_STATUS={liest:"Liest Inhalt",bild:"Als Bild",symbol:"Nur Symbol"};

/* ---- Motive ---- */
function dsyMotive(){ const B=dsyBest(), L=[];
  Object.keys(DSY_ZIP_MOT).forEach(k=>L.push({id:k,name:DSY_ZIP_NAME[k]||k,quelle:"zip"}));
  Object.keys(DSY_EIGEN_MOT).forEach(k=>L.push({id:k,name:DSY_EIGEN_MOT[k][0],quelle:"eigen"}));
  Object.entries((DSY&&DSY.eigene)||{}).forEach(([k,m])=>L.push({id:k,name:m.name,quelle:"eigen",geladen:true}));
  Object.keys(B.glyphen).filter(k=>DSY_BEST_NAME[k]).forEach(k=>L.push({id:"bestand-"+k,name:DSY_BEST_NAME[k],quelle:"bestand"}));   /* übernommene Motive stehen schon unter ZIP/Eigene */
  return L; }
const dsyMotivBekannt=(id,E)=>typeof id==="string"&&(!!DSY_ZIP_MOT[id]||!!DSY_EIGEN_MOT[id]||!!(E||(DSY&&DSY.eigene)||{})[id]||(id.indexOf("bestand-")===0&&!!dsyBest().glyphen[id.slice(8)]));
const dsyMotivName=id=>(dsyMotive().find(m=>m.id===id)||{name:id}).name;
const DSY_SVG=(i,sw)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw||1.7}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${i}</svg>`;
/* Feinschliff (Max 13.12.2026): Eckenrundung der Blatt-Umrisse und Linienstärke – gilt für die ZIP-Motive und „KNX-Bus“, nicht für Elios Bestand */
const DSY_ECKEN=[[0,"Eckig"],[1,"Wie ZIP"],[1.5,"1,5"],[2,"Wie Elio"],[3,"Rund"]], DSY_LINIEN=[[1.5,"Fein"],[1.7,"Normal"],[1.9,"Kräftig"],[2.1,"Fett"]];
const DSY_UMRISS="M5 2h9l5 5v15H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z";
const dsyStil=()=>(DSY&&DSY.stil)||{};
function dsyUmriss(r){ const a=(dx,dy)=>r?`a${r} ${r} 0 0 1 ${dx} ${dy}`:""; return `M${4+r} 2H14l5 5V${22-r}${a(-r,r)}H${4+r}${a(-r,-r)}V${2+r}${a(r,-r)}Z`; }
function dsyZipInner(id){ const i=DSY_ZIP_MOT[id], r=dsyStil().ecke; return r==null||r===1?i:i.split(DSY_UMRISS).join(dsyUmriss(r)); }
function dsySvg(id){ const sw=dsyStil().linie||1.7; if(DSY_ZIP_MOT[id]) return DSY_SVG(dsyZipInner(id),sw); if(DSY_EIGEN_MOT[id]) return DSY_SVG(DSY_EIGEN_MOT[id][1],sw); if(DSY&&DSY.eigene&&DSY.eigene[id]) return dsyEigenSvg(DSY.eigene[id]);
  const B=dsyBest(), g=String(id||"").indexOf("bestand-")===0&&B.glyphen[id.slice(8)]; return g||B.glyphen.file||DSY_SVG(DSY_ZIP_MOT.file); }

/* ---- Eigene SVG-Symbole (Max 13.12.2026: „eigene Symbole hochladen“) ----
   Sicherheit: Aus der Datei werden nur Formen mit geprüften Zahlen-/Pfadwerten gelesen und das Markup NEU aufgebaut –
   Text, Bilder, Links, <style>, class, Skripte, Verläufe usw. fallen weg. Jede Farbe wird zur Symbolfarbe (currentColor).
   Gleiche Prüfung beim Laden aus dem Gerät und beim JSON-Import. */
const DSY_EIG_MAX=40, DSY_EL=new Set(["g","path","rect","circle","ellipse","line","polyline","polygon"]), DSY_SVGNS="http://www.w3.org/2000/svg";
const DSY_NUM=/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?(px)?$/i, DSY_D=/^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]{1,20000}$/, DSY_PTS=/^[-0-9.eE,\s]{1,20000}$/, DSY_TR=/^(\s*(matrix|translate|scale|rotate|skewX|skewY)\(\s*[-0-9.eE,\s]+\)\s*,?)+$/;
const DSY_ATTR={d:"d",points:"pts",transform:"tr",x:"n",y:"n",width:"n",height:"n",rx:"n",ry:"n",cx:"n",cy:"n",r:"n",x1:"n",y1:"n",x2:"n",y2:"n","stroke-width":"n",opacity:"n","fill-opacity":"n","stroke-opacity":"n",fill:"farbe",stroke:"farbe","fill-rule":"regel","clip-rule":"regel","stroke-linecap":"cap","stroke-linejoin":"join"};
const DSY_GEOM=["d","points","x","y","width","height","rx","ry","cx","cy","r","x1","y1","x2","y2"];
function dsyAttrWert(n,v){ v=String(v==null?"":v).trim(); const a=DSY_ATTR[n]; if(!a||!v) return null;
  if(a==="d") return DSY_D.test(v)?v.replace(/\s+/g," "):null;
  if(a==="pts") return DSY_PTS.test(v)?v.replace(/\s+/g," "):null;
  if(a==="tr") return DSY_TR.test(v)?v.replace(/\s+/g," "):null;
  if(a==="n") return DSY_NUM.test(v)&&isFinite(parseFloat(v))?String(parseFloat(v)):null;
  if(a==="farbe") return /^(none|transparent)$/i.test(v)?"none":"currentColor";
  if(a==="regel") return /^(evenodd|nonzero)$/.test(v)?v:null;
  if(a==="cap") return /^(butt|round|square)$/.test(v)?v:null;
  if(a==="join") return /^(miter|round|bevel)$/.test(v)?v:null; return null; }
const dsyAttrAus=o=>Object.entries(o).map(([k,v])=>` ${k}="${v}"`).join("");
function dsySvgReinigen(text){ if(typeof text!=="string"||!text.trim()) return {fehler:"Leere Datei"}; if(text.length>200000) return {fehler:"Datei zu groß (höchstens 200 KB)"};
  let doc=null; try{ doc=new DOMParser().parseFromString(text,"image/svg+xml"); }catch(e){}
  const root=doc&&doc.documentElement; if(!root||root.localName!=="svg"||doc.getElementsByTagName("parsererror").length) return {fehler:"Keine gültige SVG-Datei"};
  let vb=String(root.getAttribute("viewBox")||"").trim().split(/[\s,]+/).map(Number);
  if(vb.length!==4||vb.some(x=>!isFinite(x))||vb[2]<=0||vb[3]<=0){ const w=parseFloat(root.getAttribute("width")), h=parseFloat(root.getAttribute("height")); vb=w>0&&h>0?[0,0,w,h]:null; }
  if(!vb) return {fehler:"Kein viewBox – bitte die Vorlage (24 × 24) nehmen"};
  let n=0; const attrs=el=>{ const o={}; [...el.attributes].forEach(a=>{ if(a.namespaceURI) return; const w=dsyAttrWert(a.localName,a.value); if(w!=null) o[a.localName]=w; });
    String(el.getAttribute("style")||"").split(";").forEach(x=>{ const i=x.indexOf(":"); if(i<0) return; const k=x.slice(0,i).trim(), w=dsyAttrWert(k,x.slice(i+1)); if(w!=null) o[k]=w; }); return o; };
  /* Hintergrundkachel (Rechteck über die ganze Fläche, z. B. aus dem Symbol-ZIP) fällt weg – die Kachel malt die Seite selbst.
     Sonst wird sie zur Symbolfarbe und deckt das Motiv zu (Max 13.12.2026: „übernommen, aber man sieht nichts“). */
  let hg=0; const istHg=(c,o,oben)=>{ if(!oben||c.localName!=="rect"||o.transform||o.fill==="none") return false; const z=k=>+(o[k]||0), tol=Math.max(vb[2],vb[3])*0.02;
    return z("x")<=vb[0]+tol&&z("y")<=vb[1]+tol&&z("x")+z("width")>=vb[0]+vb[2]-tol&&z("y")+z("height")>=vb[1]+vb[3]-tol; };
  const bau=(el,oben)=>[...el.children].map(c=>{ if(c.namespaceURI!==DSY_SVGNS||!DSY_EL.has(c.localName)) return ""; if(++n>300) return ""; const o=attrs(c);
    if(istHg(c,o,oben)){ hg++; return ""; }
    if(c.localName==="g"){ DSY_GEOM.forEach(k=>delete o[k]); const inn=bau(c,oben&&!o.transform); return inn?`<g${dsyAttrAus(o)}>${inn}</g>`:""; }
    return `<${c.localName}${dsyAttrAus(o)}/>`; }).join("");
  const inner=bau(root,true); if(n>300) return {fehler:"Zu viele Formen (höchstens 300)"};
  if(!/<(path|rect|circle|ellipse|line|polyline|polygon)\b/.test(inner)) return {fehler:"Keine Formen gefunden (erlaubt sind path, rect, circle, ellipse, line, polyline, polygon und g)"};
  const wurzel=attrs(root); DSY_GEOM.concat(["transform","opacity"]).forEach(k=>delete wurzel[k]);
  return {vb:vb.map(x=>+(+x).toFixed(3)).join(" "),wurzel,inner,...(hg?{hintergrund:hg}:{})}; }
/* ohne Angabe ist SVG schwarz gefüllt – hier wird daraus die Symbolfarbe */
const dsyEigenSvg=m=>`<svg viewBox="${m.vb}"${dsyAttrAus({fill:"currentColor",...m.wurzel})} aria-hidden="true">${m.inner}</svg>`;
const dsyEigenName=s=>String(s||"").replace(/\.svg$/i,"").replace(/[\u0000-\u001f\u007f<>]/g,"").replace(/\s+/g," ").trim().slice(0,40)||"Eigenes Symbol";
const dsyEigenId=()=>"eigen-"+Math.random().toString(36).slice(2,10);
/* geprüfte eigene Symbole aus gespeichertem oder importiertem Stand */
function dsyEigenePruefen(roh,fehl){ const r={}; Object.entries(roh&&typeof roh==="object"?roh:{}).forEach(([id,x])=>{
    if(!/^eigen-[a-z0-9]{4,12}$/.test(id)||!x||typeof x!=="object"){ fehl.push(`Eigenes Symbol „${String(id).slice(0,30)}“ ungültig`); return; }
    if(Object.keys(r).length>=DSY_EIG_MAX){ fehl.push(`Mehr als ${DSY_EIG_MAX} eigene Symbole – „${dsyEigenName(x.name)}“ weggelassen`); return; }
    const svg=typeof x.svg==="string"?x.svg:(typeof x.vb==="string"&&typeof x.inner==="string"?dsyEigenSvg({vb:x.vb,wurzel:x.wurzel&&typeof x.wurzel==="object"?x.wurzel:{},inner:x.inner}).replace("<svg ",`<svg xmlns="${DSY_SVGNS}" `):"");
    const m=dsySvgReinigen(svg); if(m.fehler){ fehl.push(`Eigenes Symbol „${dsyEigenName(x.name)}“: ${m.fehler}`); return; }
    delete m.hintergrund; r[id]={name:dsyEigenName(x.name),...m}; }); return r; }
const DSY_VORLAGE=`<?xml version="1.0" encoding="UTF-8"?>
<!-- Vorlage für eigene Elio-Dateisymbole (Elektro Irrgang)
     Raster: 24 x 24 (viewBox="0 0 24 24"), Motiv zwischen 2 und 22 halten (2 px Rand)
     Linie: stroke-width 1.7, runde Enden und Ecken, keine Füllung - wie die übrigen Symbole
     Farbe ist egal: Die Seite färbt das Symbol selbst (Symbol- und Kachelfarbe)
     Gefüllte Flächen gehen auch: dort fill="currentColor" statt fill="none"
     Erlaubt: path, rect, circle, ellipse, line, polyline, polygon, g
     Fällt weg: Text, Bilder, Verläufe, Masken, Muster, style-Blöcke und class, Skripte, Links
     Keine Hintergrundkachel zeichnen: ein Rechteck über die ganze Fläche wird entfernt, die Kachel malt die App
     Text in Schriften vorher in Pfade umwandeln (Illustrator/Inkscape: "In Pfade umwandeln") -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#1F1F22" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
  <path d="M5 2h9l5 5v15H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z M14 2v6h5"/>
  <path d="M8 13h8 M8 17h5"/>
</svg>
`;
/* SVG oder ZIP mit SVGs (z. B. von ChatGPT zurück) – gleicher Name ersetzt das vorhandene eigene Symbol */
function dsyHochladen(){ const inp=document.createElement("input"); inp.type="file"; inp.accept=".svg,image/svg+xml,.zip,application/zip"; inp.multiple=true;
  inp.onchange=async()=>{ const F=[...(inp.files||[])]; if(!F.length) return; const fehl=[], neu=[]; let hgWeg=0, ersetzt=0; DSY.eigene=DSY.eigene||{};
    const D=[]; for(const f of F){ if(/\.zip$/i.test(f.name)){ if(f.size>5e6){ fehl.push(`${f.name}: zu groß (höchstens 5 MB)`); continue; } try{ (await dsyZipLesen(new Uint8Array(await f.arrayBuffer()))).forEach(x=>D.push(x)); }catch(e){ fehl.push(`${f.name}: ZIP nicht lesbar`); } }
      else D.push({name:f.name,groesse:f.size,text:()=>f.text()}); }
    for(const f of D){ if(f.groesse>200000){ fehl.push(`${f.name}: zu groß (höchstens 200 KB)`); continue; }
      const name=dsyEigenName(f.name.split("/").pop()), alt=Object.keys(DSY.eigene).find(k=>DSY.eigene[k].name===name);
      if(!alt&&Object.keys(DSY.eigene).length>=DSY_EIG_MAX){ fehl.push(`${f.name}: schon ${DSY_EIG_MAX} eigene Symbole`); continue; }
      const m=dsySvgReinigen(await f.text()); if(m.fehler){ fehl.push(`${f.name}: ${m.fehler}`); continue; }
      const id=alt||dsyEigenId(), {hintergrund,...mm}=m; if(hintergrund) hgWeg++; if(alt) ersetzt++; DSY.eigene[id]={name,...mm}; neu.push(id); }
    if(neu.length===1) DSY_AUSW.forEach(e=>{ dsyObj(e).icon=neu[0]; });   /* ein Symbol: gleich für die gewählten Endungen übernehmen */
    dsySpeichern(); closeOverlays(); dsyNeu();
    if(fehl.length) dialog("SVG hochladen",`${neu.length?`<p class="meta" style="margin:0 0 8px">${neu.length} ${neu.length===1?"Symbol":"Symbole"} übernommen.</p>`:""}<p class="meta" style="margin:0 0 4px">Nicht übernommen:</p><ul class="dsy-fehl">${fehl.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`,`<button class="btn-text" data-act="dsyVorlage">Vorlage laden</button><span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>`);
    else if(neu.length>1) toast(`${neu.length} Symbole übernommen${ersetzt?`, davon ${ersetzt} ersetzt`:""}`); else toast(hgWeg?"Symbol übernommen – Hintergrundkachel entfernt":"Symbol übernommen"); };
  inp.click(); }

/* ---- ZIP (nur für dieses Werkzeug): lesen (gespeichert/deflate über DecompressionStream) und schreiben (ohne Kompression) ---- */
async function dsyZipLesen(u){ const dv=new DataView(u.buffer,u.byteOffset,u.byteLength); let e=u.length-22; while(e>=0&&dv.getUint32(e,true)!==0x06054b50) e--; if(e<0) throw new Error("kein ZIP");
  const n=dv.getUint16(e+10,true); let p=dv.getUint32(e+16,true); const R=[], td=new TextDecoder();
  for(let i=0;i<n&&i<500;i++){ if(dv.getUint32(p,true)!==0x02014b50) break; const meth=dv.getUint16(p+10,true), csz=dv.getUint32(p+20,true), usz=dv.getUint32(p+24,true), fl=dv.getUint16(p+28,true), xl=dv.getUint16(p+30,true), kl=dv.getUint16(p+32,true), lo=dv.getUint32(p+42,true);
    const name=td.decode(u.subarray(p+46,p+46+fl)); p+=46+fl+xl+kl;
    if(!/\.svg$/i.test(name)||/(^|\/)(__MACOSX|\.)/.test(name)||usz>200000) { if(/\.svg$/i.test(name)&&usz>200000) R.push({name,groesse:usz,text:async()=>""}); continue; }
    const d0=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true), roh=u.subarray(d0,d0+csz);
    R.push({name,groesse:usz,text:async()=>{ if(meth===0) return td.decode(roh); if(meth!==8||typeof DecompressionStream!=="function") return "";
      const s=new Blob([roh]).stream().pipeThrough(new DecompressionStream("deflate-raw")); return td.decode(new Uint8Array(await new Response(s).arrayBuffer())); }}); }
  return R; }
let DSY_CRC=null;
function dsyCrc(b){ if(!DSY_CRC){ DSY_CRC=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; DSY_CRC[n]=c>>>0; } } let c=0xFFFFFFFF; for(let i=0;i<b.length;i++) c=DSY_CRC[(c^b[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
function dsyZipBauen(D){ const te=new TextEncoder(), T=[], Z=[]; let off=0;
  D.forEach(([name,text])=>{ const n=te.encode(name), d=te.encode(text), c=dsyCrc(d), h=new DataView(new ArrayBuffer(30));
    [[0,0x04034b50,4],[4,20,2],[6,0x0800,2],[8,0,2],[10,0,2],[12,0x21,2],[14,c,4],[18,d.length,4],[22,d.length,4],[26,n.length,2],[28,0,2]].forEach(([o,v,s])=>s===4?h.setUint32(o,v,true):h.setUint16(o,v,true));
    const z=new DataView(new ArrayBuffer(46)); [[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x0800,2],[10,0,2],[12,0,2],[14,0x21,2],[16,c,4],[20,d.length,4],[24,d.length,4],[28,n.length,2],[30,0,2],[32,0,2],[34,0,2],[36,0,2],[38,0,4],[42,off,4]].forEach(([o,v,s])=>s===4?z.setUint32(o,v,true):z.setUint16(o,v,true));
    T.push(new Uint8Array(h.buffer),n,d); Z.push(new Uint8Array(z.buffer),n); off+=30+n.length+d.length; });
  const zl=Z.reduce((s,x)=>s+x.length,0), e=new DataView(new ArrayBuffer(22)); [[0,0x06054b50,4],[8,D.length,2],[10,D.length,2],[12,zl,4],[16,off,4]].forEach(([o,v,s])=>s===4?e.setUint32(o,v,true):e.setUint16(o,v,true));
  return new Blob([...T,...Z,new Uint8Array(e.buffer)],{type:"application/zip"}); }
/* Paket für ChatGPT: alle ZIP-Motive (mit Feinschliff), „KNX-Bus“ und eigene Symbole als SVG plus fertiger Auftragstext */
function dsyChatGptPaket(){ const sw=dsyStil().linie||1.7, ecke=dsyStil().ecke==null?1:dsyStil().ecke, D=[];
  const datei=(name,innen,attr)=>[`symbole/${name.replace(/[\/:*?"<>|]/g,"-")}.svg`,`<svg xmlns="${DSY_SVGNS}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${innen}</svg>\n`];
  Object.keys(DSY_ZIP_MOT).forEach(k=>D.push(datei(DSY_ZIP_NAME[k]||k,dsyZipInner(k))));
  Object.keys(DSY_EIGEN_MOT).forEach(k=>D.push(datei(DSY_EIGEN_MOT[k][0],DSY_EIGEN_MOT[k][1])));
  Object.values(DSY.eigene||{}).forEach(m=>D.push([`symbole/${m.name.replace(/[\/:*?"<>|]/g,"-")}.svg`,dsyEigenSvg(m).replace("<svg ",`<svg xmlns="${DSY_SVGNS}" `).replace(' aria-hidden="true"',"")+"\n"]));
  const auftrag=`Auftrag: Dateisymbole für „Elio“ (KI-Assistent von Elektro Irrgang) aufpolieren

Im Ordner „symbole“ liegen ${D.length} Dateisymbole als SVG im 24 × 24-Raster. Sie erscheinen in einer Web-App auf kleinen Kacheln (20 bis 48 px), hell und dunkel.

Bitte überarbeite alle Symbole einheitlich als eine Familie:
- Linien-Symbole ohne Füllung, stroke="currentColor", stroke-width ${String(sw).replace(".",",")} (als ${sw} im SVG), stroke-linecap und stroke-linejoin "round".
- Ecken weich und gleichmäßig abrunden – auch die Ecken der Blatt-Umrisse (z. B. unten rechts), etwa Radius 2 von 24. Aktuell: ${ecke}.
- Motiv zwischen 2 und 22 halten (2 px Rand), alle optisch gleich groß und gleich „schwer“.
- Inhalt und Bedeutung jedes Motivs beibehalten, nur sauberer, harmonischer und moderner zeichnen (Stil wie Material Symbols Rounded / Lucide).
- Erlaubt sind nur path, rect, circle, ellipse, line, polyline, polygon und g. Keine Hintergrundkachel, kein Text, keine Bilder, keine Verläufe, keine Masken, kein <style> und keine class.
- Die Farbe ist egal, die App färbt die Symbole selbst.

Rückgabe: jede Datei mit GENAU demselben Dateinamen als einzelne SVG (viewBox="0 0 24 24"), am besten alle zusammen als ZIP.
Die Dateien werden in der App über „SVG hochladen“ wieder eingelesen; gleiche Namen ersetzen die vorherige Fassung.

Eigene Wünsche (optional, hier ergänzen):
- 
`;
  D.unshift(["Auftrag für ChatGPT.txt",auftrag]); D.push(["Vorlage.svg",DSY_VORLAGE]);
  saveFile(dsyZipBauen(D),"Elio-Symbole ChatGPT.zip"); toast(`${D.length-2} Symbole und Auftrag als ZIP gespeichert`); }

/* ---- Farben: OKLCH (Farbton bleibt), Kontrast nach WCAG ---- */
const dsyHexOk=h=>/^#[0-9A-F]{6}$/.test(h);
function dsyLin(h){ return [1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4)); }
function dsyKontrast(a,b){ const L=h=>{ const c=dsyLin(h); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]; }, x=L(a), y=L(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }
function dsyOklch(h){ const [r,g,b]=dsyLin(h);
  const l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b), m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b), s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
  const L=0.2104542553*l+0.7936177850*m-0.0040720468*s, A=1.9779984951*l-2.4285922050*m+0.4505937099*s, B=0.0259040371*l+0.7827717662*m-0.8086757660*s;
  return [L,Math.hypot(A,B),(Math.atan2(B,A)*180/Math.PI+360)%360]; }
function dsyAusOklch(L,C,H){ const rgb=c=>{ const A=c*Math.cos(H*Math.PI/180), B=c*Math.sin(H*Math.PI/180);
    const l=(L+0.3963377774*A+0.2158037573*B)**3, m=(L-0.1055613458*A-0.0638541728*B)**3, s=(L-0.0894841775*A-1.2914855480*B)**3;
    return [4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.7076147010*s]; };
  let c=Math.max(0,C), x=rgb(c); while(c>0&&x.some(v=>v<-1e-4||v>1+1e-4)){ c=Math.max(0,c-0.002); x=rgb(c); }   /* in den sRGB-Raum holen: Sättigung senken, Farbton halten */
  return "#"+x.map(v=>{ v=Math.max(0,Math.min(1,v)); v=v<=0.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-0.055; return Math.round(v*255).toString(16).padStart(2,"0"); }).join("").toUpperCase(); }
/* Vorschlag aus der Grundfarbe: Hell = helle, leicht getönte Kachel + dunkleres Symbol; Dunkel = dunkle Kachel + helleres Symbol; mindestens 4,5:1 */
/* 1:1 wie Vorlage: Symbol = Grundfarbe, Kachel = 14 % davon auf der Kartenfläche (wie heute im Chat) */
function dsyMisch(h,bg,p){ const a=[1,3,5].map(i=>parseInt(h.substr(i,2),16)), b=[1,3,5].map(i=>parseInt(bg.substr(i,2),16)); return "#"+a.map((x,i)=>Math.round(x*p+b[i]*(1-p)).toString(16).padStart(2,"0")).join("").toUpperCase(); }
function dsyVorschlag(basis,modus){ if(modus==="1zu1") return {hs:basis,hk:dsyMisch(basis,"#EFF0F3",0.14),ds:basis,dk:dsyMisch(basis,"#1F1F21",0.14)};
  const [L0,C0,H]=dsyOklch(basis);
  const hk=dsyAusOklch(0.955,Math.min(C0*0.32,0.045),H); let Ls=Math.min(L0,0.6), hs=dsyAusOklch(Ls,C0,H);
  while(dsyKontrast(hs,hk)<DSY_ZIEL&&Ls>0.2){ Ls-=0.01; hs=dsyAusOklch(Ls,C0,H); }
  const dk=dsyAusOklch(0.31,Math.min(C0*0.5,0.075),H); let Ld=Math.max(L0,0.8), ds=dsyAusOklch(Ld,Math.min(C0,0.17),H);
  while(dsyKontrast(ds,dk)<DSY_ZIEL&&Ld<0.98){ Ld+=0.01; ds=dsyAusOklch(Ld,Math.min(C0,0.17),H); }
  return {hs,hk,ds,dk}; }
const dsyModusStd=()=>dsyStil().modus==="1zu1"?"1zu1":"auto";
const dsyFarbeNeu=(basis,modus)=>{ modus=modus||dsyModusStd(); return {basis,modus,w:dsyVorschlag(basis,modus),m:{}}; };
/* Grundfarbe geändert: nur die automatischen Werte neu, von Hand gesetzte bleiben */
function dsyNeuRechnen(f){ const v=dsyVorschlag(f.basis,f.modus); DSY_WERTE.forEach(([k])=>{ if(!f.m[k]) f.w[k]=v[k]; }); return f; }

/* ---- Entwurf: laden, prüfen, speichern ----
   Max 13.12.2026: keine Gruppenebene mehr – jede Endung hat ihre eigene Auswahl. „Auch für die anderen …“ kopiert sie.
   Ältere Entwürfe/Exporte mit „gruppen“ werden beim Laden auf die Endungen verteilt. */
const dsyStart=()=>({v:2,endungen:{knxproj:{icon:"knx-bus",farbe:dsyFarbeNeu("#84CC16","auto")}},eigene:{},stil:{}});   /* Startbeispiel: KNX eigener Bus in Limettengrün */
function dsyFarbePruefen(f,fehl,wo){ if(!f||typeof f!=="object"){ fehl.push(wo+": Farbe ungültig"); return null; }
  const hex=x=>typeof fwHex==="function"?fwHex(x):(/^#[0-9a-f]{6}$/i.test(String(x||""))?String(x).toUpperCase():"");
  const basis=hex(f.basis); if(!basis){ fehl.push(wo+": Grundfarbe ungültig"); return null; }
  const modus=f.modus==="1zu1"?"1zu1":"auto", r={basis,modus,w:dsyVorschlag(basis,modus),m:{}}, W=f.w||f, M=Array.isArray(f.vonHand)?f.vonHand:Object.keys(f.m||{}).filter(k=>f.m[k]);
  DSY_WERTE.forEach(([k,lang])=>{ const roh=W[k]!=null?W[k]:W[lang]; if(roh==null) return; const h=hex(roh); if(!h){ fehl.push(`${wo}: ${lang} ungültig`); return; }
    r.w[k]=h; if(M.includes(k)||M.includes(lang)) r.m[k]=true; });
  const V=dsyVorschlag(basis,modus); DSY_WERTE.forEach(([k])=>{ if(!r.m[k]) r.w[k]=V[k]; });   /* nicht von Hand = berechnet */
  return r; }
function dsyEintragPruefen(x,fehl,wo,E,best){ if(!x||typeof x!=="object") return null; const r={};
  if(x.icon!=null){ if(dsyMotivBekannt(x.icon,E)){ if(x.icon!==best) r.icon=x.icon; } else fehl.push(`${wo}: Symbol „${String(x.icon).slice(0,40)}“ unbekannt`); }
  if(x.farbe!=null&&x.farbe!=="bestand"){ const f=dsyFarbePruefen(x.farbe,fehl,wo); if(f) r.farbe=f; }
  return Object.keys(r).length?r:null; }
function dsyStilPruefen(s){ s=s&&typeof s==="object"?s:{}; const r={};
  if(s.modus==="1zu1"||s.modus==="auto") r.modus=s.modus; if(DSY_ECKEN.some(([v])=>v===s.ecke)) r.ecke=s.ecke; if(DSY_LINIEN.some(([v])=>v===s.linie)) r.linie=s.linie; return r; }
function dsyPruefen(j){ const fehl=[], d={v:2,endungen:{},eigene:{},stil:dsyStilPruefen(j&&j.stil)}, E=new Set(dsyAlleExt()), G=dsyGruppenListe();
  d.eigene=dsyEigenePruefen(j&&j.eigene,fehl);
  Object.entries((j&&j.endungen)||{}).forEach(([k,x])=>{ k=String(k).toLowerCase(); if(!E.has(k)){ fehl.push(`Endung „${k.slice(0,20)}“ unbekannt`); return; } const r=dsyEintragPruefen(x,fehl,"."+k,d.eigene,dsyBestand(k).icon); if(r) d.endungen[k]=r; });
  Object.entries((j&&j.gruppen)||{}).forEach(([k,x])=>{ const g=G.find(g=>g[0]===k); if(!g){ fehl.push(`Gruppe „${String(k).slice(0,30)}“ unbekannt`); return; }   /* altes Format */
    g[3].forEach(e=>{ if(d.endungen[e]) return; const r=dsyEintragPruefen(x,fehl,"."+e,d.eigene,dsyBestand(e).icon); if(r) d.endungen[e]=r; }); });
  return {d,fehl}; }
function dsyLaden(){ if(DSY) return; try{ const j=JSON.parse(localStorage.getItem(DSY_KEY)||"null"); if(j&&(j.v===1||j.v===2)){ DSY=dsyPruefen(j).d; DSY_T=+j.t||0; if(j.v===1) dsySpeichern(); return; } }catch(e){}
  DSY=dsyStart(); dsySpeichern(); }
function dsySpeichern(){ DSY_T=Date.now(); try{ localStorage.setItem(DSY_KEY,JSON.stringify({...DSY,t:DSY_T})); }catch(e){} }

/* ---- Wirksame Auswahl je Endung: Entwurf oder Bestand ---- */
const dsyZip=e=>{ const z=DSY_ZIP_EXT[e]; return z?{icon:z[0],farbe:z[1]}:null; };
function dsyEff(e){ const b=dsyBestand(e), E=DSY.endungen[e]||{}, z=dsyZip(e), icon=E.icon||b.icon, farbe=E.farbe||"bestand";
  const istZip=!!(z&&icon===z.icon&&farbe!=="bestand"&&farbe.basis===z.farbe&&!DSY_WERTE.some(([k])=>farbe.m[k]));
  return {icon,farbe,b,z,quelle:!DSY.endungen[e]?"Bestand":istZip?"ZIP":"Eigene"}; }
const dsyGeaendert=e=>!!DSY.endungen[e];
/* Werte in einem Modus (h/d): Bestand = Symbolfarbe + 14 % Kachel wie im Chat */
function dsyFarben(f,mo){ if(f.farbe==="bestand") return {s:f.b.farbe,k:`color-mix(in srgb,${f.b.farbe} 14%,transparent)`,best:true}; return {s:f.farbe.w[mo+"s"],k:f.farbe.w[mo+"k"],best:false}; }
const dsyKz=(svg,s,k,cls)=>`<span class="dsy-kz${cls?" "+cls:""}" style="color:${s};background:${k}">${svg}</span>`;
const dsyKzB=(id,f)=>dsyKz(dsySvg(id),f,`color-mix(in srgb,${f} 14%,transparent)`);   /* wie im Chat: Farbe + 14 % Kachel */
const dsyDunkel=()=>{ const t=document.documentElement.dataset.theme; return t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches); };
const dsyKomma=x=>x.toFixed(1).replace(".",",");
const DSY_X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

/* ---- Seite: Suche oben, Liste darunter (scrollt für sich), Knöpfe ganz unten; Bearbeiten im Seitenbereich rechts ----
   Auswahl wie im Datei-Explorer (Max 13.12.2026): Klick = einer, Strg/⌘ + Klick = dazu/weg, Umschalt + Klick = Bereich,
   „Alle auswählen“ an der Gruppe, am Handy „Mehrere auswählen“. Alles im Seitenbereich gilt für die ganze Auswahl. */
const dsySel=()=>DSY_AUSW[0]||null;
function dsyView(){
  if(typeof istEntwickler!=="function"||!istEntwickler()) return `<div class="narrow"><div class="empty">${icon("labor")}<h2>Nur für Entwickler</h2></div></div>`;
  if(!dsyB()) return `<div class="narrow"><div class="empty">${icon("labor")}<h2>Elio ist in dieser App nicht eingebaut</h2></div></div>`;
  dsyBest().stil(); dsyLaden(); const alle=dsyAlleExt(); DSY_AUSW=DSY_AUSW.filter(e=>alle.includes(e));
  return `<div class="narrow dsy${DSY_AUSW.length?" mit-panel":""}">${dsyListe()}</div>${DSY_AUSW.length?dsySeitenbereich(DSY_AUSW):""}`; }

function dsyListe(){ const mo=dsyDunkel()?"d":"h";
  const zeile=e=>{ const f=dsyEff(e), b=f.b, st=dsyStatus(e), F=dsyFarben(f,mo);
    return `<button type="button" class="dsy-z${DSY_AUSW.includes(e)?" an":""}" data-act="dsyWahl" data-id="${esc(e)}" data-st="${st}" data-g="${dsyGeaendert(e)?1:0}" data-such="${esc((e+" "+dsyBeispiel(e)).toLowerCase())}">
      <span class="dsy-end"><b>.${esc(e)}</b><small class="dsy-st ${st}">${DSY_STATUS[st]}</small></span>
      <span class="dsy-bsp">${esc(dsyBeispiel(e))}</span>
      <span class="dsy-sp" title="Aktuell in Elio">${dsyKzB(b.icon,b.farbe)}</span>
      <span class="dsy-sp" title="Aus dem ZIP">${f.z?dsyKzB(f.z.icon,f.z.farbe):`<span class="dsy-kz leer">–</span>`}</span>
      <span class="dsy-sp dsy-aw">${dsyKz(dsySvg(f.icon),F.s,F.k)}<small>${f.quelle}</small></span></button>`; };
  const gr=dsyGruppenListe().map(([id,name,,L])=>`<div class="dsy-gr" data-gr="${esc(id)}"><div class="dsy-gk"><span class="sec-lbl dsy-gt">${esc(name)}</span>${L.length>1?`<button type="button" class="btn-text dsy-ga" data-act="dsyGruppeWahl" data-id="${esc(id)}">Alle auswählen</button>`:""}</div><div class="list dsy-l">${L.map(zeile).join("")}</div></div>`).join("");
  const B=dsyBest().standard, uhr=DSY_T?new Date(DSY_T).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"";
  return `<div class="search dsy-such">${icon("search")}<input id="dsyQ" type="search" placeholder="Endung oder Datei suchen" value="${esc(DSY_Q)}" autocomplete="off" aria-label="Suchen"></div>
    <div class="chips dsy-chips">${[["alle","Alle"],["liest","Liest Inhalt"],["symbol","Nur Symbol"],["bild","Als Bild"],["geaendert","Geändert"]].map(([k,t])=>`<button type="button" class="chip" data-act="dsyFilter" data-v="${k}" aria-pressed="${DSY_F===k}">${esc(t)}</button>`).join("")}<button type="button" class="chip dsy-mehr-chip" data-act="dsyMehrfach" aria-pressed="${DSY_MEHR}">Mehrere auswählen</button></div>
    <div class="dsy-sk"><span>Dateityp</span><span>Beispieldatei</span><span>Aktuell</span><span>ZIP</span><span>Entwurf</span></div>
    <div id="dsyRes" class="dsy-res"><div id="dsyGruppen">${gr}</div>
    <p class="meta dsy-leer" id="dsyLeer" hidden>Keine Endung gefunden.</p>
    <div class="sec-lbl">Unbekannte Endungen</div>
    <div class="list dsy-l"><div class="dsy-z ruhig"><span class="dsy-end"><b>.xyz</b><small class="dsy-st symbol">Nur Symbol</small></span><span class="dsy-bsp">Alle anderen Endungen</span><span class="dsy-sp">${dsyKzB("bestand-"+B.glyph,B.farbe)}</span><span class="dsy-sp"></span><span class="dsy-sp dsy-aw"><small>bleibt das neutrale Blatt</small></span></div></div>
    <p class="meta dsy-unten">„Liest Inhalt“: Elio wertet den Inhalt aus. „Nur Symbol“: Elio bekommt nur den Namen. „Als Bild“: Elio sieht es, wenn es als Bild angehängt wird. Mehrere wählen: Strg/⌘ + Klick, Bereich mit Umschalt + Klick.</p>
    <p class="meta dsy-unten">Nur Entwurf auf diesem Gerät – Elio zeigt im Chat weiter den Bestand.${uhr?` Zuletzt gespeichert ${esc(uhr)}.`:""}</p>
    <div class="dsy-knoepfe"><button type="button" class="btn-tonal" data-act="dsyAlleZip">Alle Symbole aus dem ZIP</button><button type="button" class="btn-tonal" data-act="dsyChatGpt">Paket für ChatGPT</button><button type="button" class="btn-tonal" data-act="dsyExport">JSON exportieren</button><button type="button" class="btn-tonal" data-act="dsyImport">JSON importieren</button><button type="button" class="btn-tonal" data-act="dsyAllesBestand">Alles auf Bestand</button></div></div>`; }

/* Eintrag einer Endung holen (anlegen) */
const dsyObj=e=>DSY.endungen[e]||(DSY.endungen[e]={});
/* Seitenbereich für die Auswahl (eine oder mehrere Endungen): Vorschau, Symbol, Farbe – Symbol und Farbe getrennt übernehmbar */
function dsySeitenbereich(A){ const e=A[0], n=A.length, f=dsyEff(e), fb=f.farbe!=="bestand"?f.farbe:null, svg=dsySvg(f.icon), name=dsyBeispiel(e), g=dsyGruppe(dsyGruppeVon(e)), mo=dsyDunkel()?"d":"h", F=dsyFarben(f,mo);
  const pc=typeof farbWahlPC==="function"&&farbWahlPC(), andere=n===1&&g?g[3].filter(x=>x!==e):[], E=A.map(dsyEff), mitZip=E.filter(x=>x.z);
  const panel=m=>{ const P=dsyFarben(f,m), k=P.best?null:dsyKontrast(P.s,P.k);
    return `<div class="dsy-m ${m==="d"?"dunkel":"hell"}"><div class="dsy-mt">${m==="d"?"Dunkel":"Hell"}</div>
      <div class="dsy-mz"><div class="elio-file dsy-ef"><span class="fic" style="color:${P.s}">${svg}</span><span class="fx" aria-hidden="true">${DSY_X}</span><span class="fmeta"><b>${esc(name)}</b></span></div>
        <span class="dsy-gross" style="color:${P.s};background:${P.k}">${svg}</span></div>
      <div class="elio-bfiles dsy-bf"><div class="elio-bfile"><span class="fic" style="color:${P.s};background:${P.k}">${svg}</span><span class="fmeta"><b>${esc(name)}</b><small>248 KB</small></span></div></div>
      <div class="dsy-kon">${k==null?`<span>Bestand: Kachel = 14 % der Symbolfarbe</span>`:`<i class="dsy-p ${k>=DSY_ZIEL?"ok":"warn"}"></i><span>Kontrast ${dsyKomma(k)}:1</span>`}</div></div>`; };
  /* Übernehmen: Symbol und Farbe getrennt */
  const karte=(act,inhalt,t,s,an,aus)=>`<button type="button" class="dsy-vl" data-act="${act}" aria-pressed="${!!an}"${aus?" disabled":""}>${inhalt}<span><b>${t}</b><small>${s}</small></span></button>`;
  const leer=`<span class="dsy-kz leer">–</span>`, zipS=n>1?`${mitZip.length} von ${n} im ZIP`:"";
  const symVl=`<div class="dsy-vls">${karte("dsyZip",mitZip.length?dsyKzB(mitZip[0].z.icon,F.s):leer,"Symbol aus dem ZIP",mitZip.length?(zipS||esc(DSY_ZIP_NAME[f.z.icon]||f.z.icon)):"kein Symbol im ZIP",mitZip.length&&E.every(x=>!x.z||x.icon===x.z.icon),!mitZip.length)}${karte("dsyBestSymbol",dsyKzB(f.b.icon,F.s),"Symbol wie Bestand",n>1?"für alle gewählten":"wie Elio jetzt",E.every(x=>x.icon===x.b.icon))}</div>`;
  const farbVl=`<div class="dsy-vls dsy-fvl">${karte("dsyZipFarbe",mitZip.length?`<span class="dsy-fp" style="background:${mitZip[0].z.farbe}"></span>`:leer,"Farbe aus dem ZIP",mitZip.length?(zipS||f.z.farbe):"keine im ZIP",mitZip.length&&E.every(x=>!x.z||(x.farbe!=="bestand"&&x.farbe.basis===x.z.farbe)),!mitZip.length)}${karte("dsyBestFarbe",`<span class="dsy-fp" style="background:${f.b.farbe}"></span>`,"Farbe wie Bestand",n>1?"für alle gewählten":f.b.farbe,E.every(x=>x.farbe==="bestand"))}</div>`;
  /* Motive direkt im Raster */
  const M=dsyMotive(), kachel=m=>`<button type="button" class="dsy-mk" data-act="dsyMotiv" data-id="${esc(m.id)}" aria-pressed="${E.every(x=>x.icon===m.id)}" title="${esc(m.name)}">${dsyKz(dsySvg(m.id),F.s,F.k)}<small>${esc(m.name)}</small></button>`;
  const up=`<button type="button" class="dsy-mk dsy-mk-neu" data-act="dsyHochladen"><span class="dsy-kz"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V5 M7 10l5-5 5 5 M5 19h14"/></svg></span><small>SVG hochladen</small></button><button type="button" class="dsy-mk dsy-mk-neu" data-act="dsyVorlage"><span class="dsy-kz"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v11 M7 11l5 5 5-5 M5 19h14"/></svg></span><small>Vorlage laden</small></button>`;
  const block=(q,t)=>{ const L=M.filter(m=>m.quelle===q); return `<div class="dsy-ul">${t}</div><div class="dsy-mot">${L.map(m=>m.geladen?`<div class="dsy-mkw">${kachel(m)}<button type="button" class="dsy-mkx" data-act="dsyEigenWeg" data-id="${esc(m.id)}" aria-label="${esc(m.name)} entfernen" title="Entfernen">${DSY_X}</button></div>`:kachel(m)).join("")}${q==="eigen"?up:""}</div>`; };
  /* Farbe (Werte der ersten gewählten Endung; Änderungen gelten für alle gewählten) */
  const hinweise=[]; if(fb) [["h","Hell"],["d","Dunkel"]].forEach(([m,t])=>{ const k=dsyKontrast(fb.w[m+"s"],fb.w[m+"k"]); if(k<DSY_ZIEL) hinweise.push(fb.m[m+"s"]||fb.m[m+"k"]?`${t}: Kontrast ${dsyKomma(k)}:1 liegt unter 4,5:1 – Symbol auf der Kachel schlecht lesbar.`:fb.modus==="1zu1"?`${t}: 1:1 ergibt ${dsyKomma(k)}:1 – unter 4,5:1. Mit „Automatik“ wird es lesbarer.`:`${t}: Die Automatik erreicht mit dieser Grundfarbe nur ${dsyKomma(k)}:1.`); });
  const sw=(k,wert,lbl)=>`<button type="button" class="dsy-sw" data-act="dsyFarbe" data-k="${k}" style="background:${wert}" aria-label="${esc(lbl)} wählen"></button>`;
  const hexF=(k,wert,lbl)=>`<input class="dsy-hex" data-k="${k}" value="${esc(wert)}" maxlength="7" spellcheck="false" autocomplete="off" aria-label="${esc(lbl)} als HEX">`;
  const wert=([k,,lbl])=>{ const v=fb?fb.w[k]:(k[1]==="s"?f.b.farbe:""), hand=fb&&fb.m[k];
    return `<div class="dsy-w"><span class="lbl">${esc(lbl)}${hand?` <em>von Hand</em>`:""}</span><div class="dsy-wz">${v?sw(k,v,lbl):`<button type="button" class="dsy-sw" data-act="dsyFarbe" data-k="${k}" style="background:color-mix(in srgb,${f.b.farbe} 14%,var(--sc-low))" aria-label="${esc(lbl)} wählen"></button>`}${hexF(k,v||"",lbl)}</div></div>`; };
  const seg=(act,L,akt)=>`<div class="knx-seg dsy-seg">${L.map(([v,t])=>`<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${String(v)===String(akt)}">${esc(t)}</button>`).join("")}</div>`;
  const basis=fb?fb.basis:f.b.farbe, auto=E.some(x=>x.farbe!=="bestand"&&DSY_WERTE.some(([k])=>x.farbe.m[k]));
  const titel=n===1?"."+e:`${n} Dateitypen`, unter=n===1?`${g?g[1]:""} · ${DSY_STATUS[dsyStatus(e)]} · ${f.quelle}`:A.map(x=>"."+x).join(" ");
  /* Seitenbereich 1:1 wie bei Aufträgen/Elio (.vp aus vorgaenge.js/felder.css): rechts angedockt, Breite am linken Rand ziehbar */
  return `<aside class="vp dsy-vp${document.querySelector(".vp")?"":" ein"}" role="dialog" aria-label="${esc(titel)} bearbeiten"><div class="vp-griff" title="Breite ändern"></div>
    <div class="vp-kopf"><div class="vp-t"><b>${esc(titel)}</b><small>${esc(unter)}</small></div>
      <button class="vp-zu" data-act="dsyZu" aria-label="Schließen" title="Schließen">${icon("close")}</button></div>
    <div class="vp-in dsy-in" id="dsySbIn">
      <div class="dsy-vor">${panel("h")}${panel("d")}</div>${n>1?`<p class="meta dsy-mob2">Vorschau mit .${esc(e)}. Was du hier änderst, gilt für alle ${n} gewählten Dateitypen.</p>`:""}
      <div class="dsy-abs">Symbol</div>${symVl}${block("zip","Aus dem ZIP")}
      <div class="dsy-ul">Feinschliff – gilt für alle ZIP-Symbole und „KNX-Bus“</div>
      <div class="lbl">Ecken der Blatt-Umrisse</div>${seg("dsyEcke",DSY_ECKEN,dsyStil().ecke==null?1:dsyStil().ecke)}
      <div class="lbl dsy-lbl2">Linienstärke</div>${seg("dsyLinie",DSY_LINIEN,dsyStil().linie||1.7)}
      ${block("eigen","Eigene")}${block("bestand","Bestand in Elio")}
      <p class="meta dsy-eighw">Eigene SVG: 24 × 24, Linie 1,7, Farbe egal – die Seite färbt das Symbol selbst. Nur Formen werden übernommen; Text, Bilder, Skripte und eine Hintergrundkachel über die ganze Fläche fallen weg.</p>
      <div class="dsy-abs">Farbe${auto?`<button type="button" class="btn-text dsy-abk" data-act="dsyAuto">Neu berechnen</button>`:""}</div>${farbVl}
      <div class="lbl">Darstellung</div>${seg("dsyModus",[["1zu1","1:1 wie Vorlage"],["auto","Automatik (4,5:1)"]],fb?(fb.modus||"auto"):dsyModusStd())}
      <div class="lbl">Grundfarbe</div>
      <div class="dsy-wz">${sw("basis",basis,"Grundfarbe")}${hexF("basis",basis,"Grundfarbe")}${pc?"":`<span class="meta dsy-mob">HEX eingeben, Farbwähler gibt es am PC</span>`}</div>
      <p class="meta dsy-mob2">${(fb?(fb.modus||"auto"):dsyModusStd())==="1zu1"?"1:1: Symbol genau in der Grundfarbe, Kachel 14 % davon – wie heute im Chat.":"Automatik: Helligkeit und Sättigung je Modus angepasst, mindestens 4,5:1."} Einzelne Werte kannst du von Hand ändern.</p>
      <div class="dsy-werte">${DSY_WERTE.map(wert).join("")}</div>
      ${hinweise.map(h=>`<p class="dsy-hinw"><i class="dsy-p warn"></i>${esc(h)}</p>`).join("")}
    </div>
    <div class="vp-fuss dsy-fuss">${A.some(dsyGeaendert)?`<button type="button" class="btn-text" data-act="dsyBestand">Auf Bestand</button>`:""}<span style="flex:1"></span>${andere.length?`<button type="button" class="vp-weiter" data-act="dsyAndere" title="${esc(andere.map(x=>"."+x).join(", "))}">${andere.length===1?"Auch für ."+esc(andere[0]):`Für alle in „${esc(g[1])}“`}</button>`:""}</div></aside>`; }

/* ---- Ändern (gilt für alle gewählten Endungen) ---- */
function dsyFarbeVon(e){ const o=dsyObj(e); if(!o.farbe) o.farbe=dsyFarbeNeu(dsyBestand(e).farbe); return o.farbe; }
function dsyFarbeSetzen(k,hex){ hex=typeof fwHex==="function"?fwHex(hex):hex; if(!dsyHexOk(hex)||!DSY_AUSW.length) return false;
  DSY_AUSW.forEach(e=>{ const f=dsyFarbeVon(e); if(k==="basis"){ f.basis=hex; dsyNeuRechnen(f); } else { f.w[k]=hex; f.m[k]=true; } });
  dsyAufraeumen(); dsySpeichern(); dsyNeu(); return true; }
/* Einträge, die dem Bestand entsprechen, fallen weg */
function dsyAufraeumen(){ Object.keys(DSY.endungen).forEach(e=>{ const o=DSY.endungen[e]; if(o&&o.icon===dsyBestand(e).icon) delete o.icon; if(!o||(!o.icon&&!o.farbe)) delete DSY.endungen[e]; }); }
/* Neu zeichnen: Scrollstand der Liste und des Seitenbereichs mitnehmen */
function dsyNeu(){ const r=document.getElementById("dsyRes"), ry=r?r.scrollTop:0, sb=document.getElementById("dsySbIn"), st=sb?sb.scrollTop:0;
  render(); dsyHoehe(); dsyFiltern(); const r2=document.getElementById("dsyRes"); if(r2) r2.scrollTop=ry; const n=document.getElementById("dsySbIn"); if(n) n.scrollTop=st; }
/* Suche bleibt oben: nur die Liste scrollt (bis zum Fensterrand) */
function dsyHoehe(){ const r=document.getElementById("dsyRes"); if(!r) return; r.style.maxHeight=Math.max(200,Math.round(innerHeight-r.getBoundingClientRect().top))+"px"; }
addEventListener("resize",()=>dsyHoehe());
const dsyKopie=o=>JSON.parse(JSON.stringify(o));
const dsyAendern=fn=>{ DSY_AUSW.forEach(fn); dsyAufraeumen(); dsySpeichern(); dsyNeu(); };

/* ---- Export / Import ---- */
const dsyFarbeAus=f=>({basis:f.basis,modus:f.modus||"auto",...Object.fromEntries(DSY_WERTE.map(([k,l])=>[l,f.w[k]])),vonHand:DSY_WERTE.filter(([k])=>f.m[k]).map(([,l])=>l)});
const dsyEintragAus=o=>({...(o.icon?{icon:o.icon}:{}),...(o.farbe?{farbe:dsyFarbeAus(o.farbe)}:{})});
function dsyExportDaten(){ const z={};
  dsyAlleExt().forEach(e=>{ const f=dsyEff(e); z[e]={gruppe:dsyGruppeVon(e),icon:f.icon,quelle:f.quelle,...(f.farbe==="bestand"?{farbe:"bestand",bestandFarbe:f.b.farbe}:{farbe:dsyFarbeAus(f.farbe)})}; });
  return {format:"elio-dateisymbole",version:2,exportiert:new Date().toISOString(),hinweis:"Entwurf der Entwicklerseite „Datei-Symbole“. Import liest nur „eigene“ (geprüfte Formen) und „endungen“; „zuordnung“ ist die daraus berechnete Gesamtliste.",
    stil:{...dsyStil()},
    eigene:Object.fromEntries(Object.entries(DSY.eigene||{}).map(([k,m])=>[k,{name:m.name,svg:dsyEigenSvg(m).replace("<svg ",`<svg xmlns="${DSY_SVGNS}" `)}])),
    endungen:Object.fromEntries(Object.entries(DSY.endungen).map(([k,o])=>[k,dsyEintragAus(o)])),zuordnung:z}; }
function dsyExport(){ const t=JSON.stringify(dsyExportDaten(),null,2); saveFile(new Blob([t],{type:"application/json"}),"Elio-Dateisymbole-Entwurf.json"); }
function dsyImport(){ const inp=document.createElement("input"); inp.type="file"; inp.accept=".json,application/json";
  inp.onchange=()=>{ const f=inp.files&&inp.files[0]; if(!f) return; if(f.size>1048576){ dialog("Import",`<p class="meta" style="margin:0">Die Datei ist zu groß (über 1 MB).</p>`,`<button class="btn-text" data-act="cancel">Schließen</button>`); return; }
    f.text().then(t=>{ let j=null; try{ j=JSON.parse(t); }catch(e){}
      if(!j||j.format!=="elio-dateisymbole"||(j.version!==1&&j.version!==2)){ dialog("Import",`<p class="meta" style="margin:0">Das ist keine Export-Datei der Datei-Symbole.</p>`,`<button class="btn-text" data-act="cancel">Schließen</button>`); return; }
      j.eigene={...(DSY.eigene||{}),...(j.eigene&&typeof j.eigene==="object"?j.eigene:{})};   /* hochgeladene Symbole auf diesem Gerät bleiben */
      if(!j.stil) j.stil=dsyStil();
      const r=dsyPruefen(j); DSY=r.d; dsySpeichern(); dsyNeu();
      const m=Object.keys(r.d.endungen).length;
      dialog("Import",`<p class="meta" style="margin:0 0 8px">${m} ${m===1?"Dateityp":"Dateitypen"} übernommen.</p>${r.fehl.length?`<p class="meta" style="margin:0 0 4px">Nicht übernommen:</p><ul class="dsy-fehl">${r.fehl.slice(0,20).map(x=>`<li>${esc(x)}</li>`).join("")}${r.fehl.length>20?`<li>… ${r.fehl.length-20} weitere</li>`:""}</ul>`:""}`,`<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>`); }); };
  inp.click(); }

/* ---- Suche und Filter ohne Neuaufbau (Fokus bleibt im Feld) ---- */
function dsyFiltern(){ const q=DSY_Q.trim().toLowerCase().replace(/^\./,""); let n=0;
  document.querySelectorAll(".dsy-gr").forEach(gr=>{ let s=0; const gname=((gr.querySelector(".dsy-gt")||{}).textContent||"").toLowerCase();
    gr.querySelectorAll(".dsy-z[data-such]").forEach(z=>{ const tr=(!q||z.dataset.such.includes(q)||gname.includes(q))&&(DSY_F==="alle"||(DSY_F==="geaendert"?z.dataset.g==="1":z.dataset.st===DSY_F)); z.hidden=!tr; if(tr) s++; });
    gr.hidden=!s; n+=s; });
  const l=document.getElementById("dsyLeer"); if(l) l.hidden=n>0; }
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="dsyQ"){ DSY_Q=e.target.value; dsyFiltern(); } });
document.addEventListener("change",e=>{ const t=e.target; if(!t||!t.classList||!t.classList.contains("dsy-hex")) return;
  const h=typeof fwHex==="function"?fwHex(t.value):""; if(!h){ t.classList.add("fehler"); toast("Bitte als HEX eingeben, z. B. #84CC16"); return; } t.classList.remove("fehler"); dsyFarbeSetzen(t.dataset.k,h); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.classList&&e.target.classList.contains("dsy-hex")){ e.preventDefault(); e.target.blur(); }
  if(e.key==="Escape"&&DSY_AUSW.length&&typeof nav!=="undefined"&&nav.v==="dsym"&&$("#dlg").hidden&&!document.querySelector(".fw")){ DSY_AUSW=[]; dsyNeu(); } });
/* sichtbare Endungen in Listenreihenfolge (für Umschalt + Klick) */
const dsySichtbar=()=>[...document.querySelectorAll(".dsy-z[data-such]")].filter(z=>!z.hidden&&!z.closest(".dsy-gr[hidden]")).map(z=>z.dataset.id);
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="dsy"]'); if(!b) return; const a=b.dataset.act; e.stopImmediatePropagation();
  if(a==="dsyWahl"){ const id=b.dataset.id, neuOffen=!DSY_AUSW.length;
    if(e.shiftKey&&DSY_ANKER){ const S=dsySichtbar(), i=S.indexOf(DSY_ANKER), j=S.indexOf(id); if(i>=0&&j>=0){ const B=S.slice(Math.min(i,j),Math.max(i,j)+1); DSY_AUSW=[...new Set([...(e.ctrlKey||e.metaKey?DSY_AUSW:[]),...B])]; } }
    else if(e.ctrlKey||e.metaKey||DSY_MEHR){ DSY_AUSW=DSY_AUSW.includes(id)?DSY_AUSW.filter(x=>x!==id):[...DSY_AUSW,id]; DSY_ANKER=id; }
    else { DSY_AUSW=[id]; DSY_ANKER=id; }
    dsyNeu(); if(neuOffen){ const n=document.getElementById("dsySbIn"); if(n) n.scrollTop=0; } return; }
  if(a==="dsyGruppeWahl"){ const g=dsyGruppe(b.dataset.id); if(!g) return; const S=dsySichtbar(), L=g[3].filter(x=>S.includes(x));
    DSY_AUSW=e.ctrlKey||e.metaKey||DSY_MEHR?[...new Set([...DSY_AUSW,...L])]:L; DSY_ANKER=L[0]||null; dsyNeu(); return; }
  if(a==="dsyMehrfach"){ DSY_MEHR=!DSY_MEHR; b.setAttribute("aria-pressed",String(DSY_MEHR)); return; }
  if(a==="dsyZu"){ DSY_AUSW=[]; dsyNeu(); return; }
  if(a==="dsyFilter"){ DSY_F=b.dataset.v; document.querySelectorAll('.dsy-chips .chip[data-act="dsyFilter"]').forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.v===DSY_F))); dsyFiltern(); dsyHoehe(); return; }
  if(a==="dsyMotiv"){ const id=b.dataset.id; if(!dsyMotivBekannt(id)) return; dsyAendern(x=>{ dsyObj(x).icon=id; }); return; }
  if(a==="dsyHochladen"){ dsyHochladen(); return; }
  if(a==="dsyVorlage"){ saveFile(new Blob([DSY_VORLAGE],{type:"image/svg+xml"}),"Elio-Symbol-Vorlage.svg"); return; }
  if(a==="dsyEigenWeg"){ const id=b.dataset.id; if(!DSY.eigene||!DSY.eigene[id]) return; delete DSY.eigene[id];
    Object.values(DSY.endungen).forEach(o=>{ if(o&&o.icon===id) delete o.icon; }); dsyAufraeumen(); dsySpeichern(); dsyNeu(); toast("Eigenes Symbol entfernt"); return; }
  if(a==="dsyFarbe"){ const k=b.dataset.k, inp=b.parentNode&&b.parentNode.querySelector(".dsy-hex"); if(!DSY_AUSW.length) return;
    if(typeof farbWahlPC==="function"&&farbWahlPC()&&typeof farbWahl==="function"){ const f=dsyEff(dsySel()), fb=f.farbe!=="bestand"?f.farbe:null, wert=k==="basis"?(fb?fb.basis:f.b.farbe):(fb?fb.w[k]:f.b.farbe);
      farbWahl({anker:b,wert,leer:null,ok:hex=>{ if(hex) dsyFarbeSetzen(k,hex); }}); }
    else if(inp){ inp.focus(); inp.select(); } return; }
  if(a==="dsyAuto"){ dsyAendern(x=>{ const o=DSY.endungen[x]; if(o&&o.farbe){ o.farbe.m={}; o.farbe.w=dsyVorschlag(o.farbe.basis,o.farbe.modus); } }); return; }
  if(a==="dsyModus"){ const v=b.dataset.v==="1zu1"?"1zu1":"auto"; DSY.stil={...dsyStil(),modus:v}; dsyAendern(x=>{ const f=dsyFarbeVon(x); f.modus=v; dsyNeuRechnen(f); }); return; }
  if(a==="dsyEcke"){ const v=+b.dataset.v; DSY.stil={...dsyStil(),ecke:v}; dsySpeichern(); dsyNeu(); return; }
  if(a==="dsyLinie"){ const v=+b.dataset.v; DSY.stil={...dsyStil(),linie:v}; dsySpeichern(); dsyNeu(); return; }
  if(a==="dsyChatGpt"){ dsyChatGptPaket(); return; }
  if(a==="dsyBestand"){ dsyAendern(x=>{ delete DSY.endungen[x]; }); return; }
  /* Symbol und Farbe getrennt: aus dem ZIP oder wie Bestand */
  if(a==="dsyZip"){ dsyAendern(x=>{ const z=dsyZip(x); if(z) dsyObj(x).icon=z.icon; }); return; }
  if(a==="dsyBestSymbol"){ dsyAendern(x=>{ const o=DSY.endungen[x]; if(o) delete o.icon; }); return; }
  if(a==="dsyZipFarbe"){ dsyAendern(x=>{ const z=dsyZip(x); if(z) dsyObj(x).farbe=dsyFarbeNeu(z.farbe); }); return; }
  if(a==="dsyBestFarbe"){ dsyAendern(x=>{ const o=DSY.endungen[x]; if(o) delete o.farbe; }); return; }
  if(a==="dsyAndere"){ const e=dsySel(), g=dsyGruppe(dsyGruppeVon(e)); if(!g) return; const vorher=dsyKopie(DSY.endungen), A=g[3].filter(x=>x!==e), E=DSY.endungen[e];
    A.forEach(x=>{ if(E) DSY.endungen[x]=dsyKopie(E); else delete DSY.endungen[x]; }); dsyAufraeumen(); dsySpeichern(); dsyNeu();
    toast(`Für ${A.length} ${A.length===1?"weiteren Dateityp":"weitere Dateitypen"} übernommen`,"Rückgängig",()=>{ DSY.endungen=vorher; dsySpeichern(); dsyNeu(); }); return; }
  if(a==="dsyAlleZip"){ confirmDlg("Alle Symbole aus dem ZIP","Alle Dateitypen, für die das ZIP ein Symbol hat, bekommen das Symbol aus dem ZIP. Die Farben bleiben, wie sie sind.","Übernehmen","dsyAlleZipOk"); return; }
  if(a==="dsyAlleZipOk"){ const vorher=dsyKopie(DSY.endungen); let n=0; dsyAlleExt().forEach(x=>{ const z=dsyZip(x); if(z){ dsyObj(x).icon=z.icon; n++; } }); dsyAufraeumen(); dsySpeichern(); closeOverlays(); dsyNeu();
    toast(`${n} Symbole aus dem ZIP übernommen`,"Rückgängig",()=>{ DSY.endungen=vorher; dsySpeichern(); dsyNeu(); }); return; }
  if(a==="dsyAllesBestand"){ confirmDlg("Alles auf Bestand","Alle Symbole und Farben im Entwurf werden auf den Bestand in Elio zurückgesetzt. Hochgeladene Symbole bleiben in der Auswahl. Exportiere vorher, wenn du den Entwurf behalten willst.","Zurücksetzen","dsyAllesBestandOk"); return; }
  if(a==="dsyAllesBestandOk"){ DSY.endungen={}; dsySpeichern(); closeOverlays(); dsyNeu(); toast("Alles auf Bestand gesetzt"); return; }
  if(a==="dsyExport"){ dsyExport(); return; }
  if(a==="dsyImport"){ dsyImport(); return; }
});
/* Nach jedem Aufbau der Seite Suche/Filter wieder anwenden */
const dsyRender=()=>{ const h=dsyView(); setTimeout(()=>{ if(nav&&nav.v==="dsym"){ dsyFiltern(); dsyHoehe(); } },0); return h; };
if(typeof KONTO_SEITEN!=="undefined") KONTO_SEITEN.dsym=["Datei-Symbole",dsyRender];
if(typeof MEHR_SUB!=="undefined") MEHR_SUB.dsym="Datei-Symbole";
function dsyLaborZeile(){ return labZ("nav:dsym","attach","Datei-Symbole","Symbole und Farben der Elio-Dateiformate ausprobieren – nur Entwurf"); }
