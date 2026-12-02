/* ===== Pläne (Gebäudetechnik, 28.11.2026) =====
   Grundrisse und Raumansichten als PDF oder Bild – der geplottete Plan auf dem Tisch, nur digital.
   Datensätze:
     plaene        {id, ortId, kat:"geb"|"infra", titel, art:"grundriss"|"raum"|"lage", dateiId (fehlt beim leeren Blatt: leer:{fmt,massstab}), seite, W, H, mass:{a:[x,y],b:[x,y],m}, raeume:[{id,name,poly:[[x,y]…],notiz}], eltern:{planId,raumId}}
     planeintraege {id, planId, typ:"sym"|"leitung"|"skizze"|"text", sym, gw, x, y, h, pts:[[x,y]…], text, aend:true|false, erledigt:{name,mail,at}}
   Koordinaten in Planpunkten (PDF-Seite bei Maßstab 1, bei Bildern Pixel). Einträge sind eigene Datensätze, damit zwei Leute gleichzeitig
   eintragen können, ohne sich zu überschreiben. Die Datei liegt im Kundenordner unter „Pläne und Schaltpläne“, Raumfotos unter „Fotos“.
   Raum erkennen: Plan als Rasterbild, Linien = Wände; Türöffnungen werden über einen Mindestabstand zur Wand abgetrennt (≈ 56 cm, Türen bis etwa 1,10 m werden abgetrennt). */
Object.assign(IC,{
  plan:"M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z",
  pnHand:"M23 5.5V20c0 2.2-1.8 4-4 4h-7.3c-1.08 0-2.1-.43-2.85-1.19L1 14.83s1.26-1.23 1.3-1.25c.22-.19.49-.29.79-.29.22 0 .42.06.6.16.04.01 4.31 2.46 4.31 2.46V4c0-.83.67-1.5 1.5-1.5S11 3.17 11 4v7h1V1.5c0-.83.67-1.5 1.5-1.5S15 .67 15 1.5V11h1V2.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5V11h1V5.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5z",
  pnRaum:"M3 5v4h2V5h4V3H5c-1.1 0-2 .9-2 2zm2 10H3v4c0 1.1.9 2 2 2h4v-2H5v-4zm14 4h-4v2h4c1.1 0 2-.9 2-2v-4h-2v4zm0-16h-4v2h4v4h2V5c0-1.1-.9-2-2-2z",
  pnSym:"M16 7V3h-2v4h-4V3H8v4h-.01C6.9 7 6 7.9 6 8.99v5.49L9.5 18v3h5v-3l3.5-3.51v-5.5c0-1.1-.9-1.99-2-1.99z",
  pnLeitung:"M4 19h4.6l6.4-11H20V6h-6.15L7.45 17H4z",
  pnStift:"M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  pnText:"M5 4v3h5.5v12h3V7H19V4z",
  pnWand:"M3 5h18v4H3zm0 5h8v4H3zm10 0h8v4h-8zM3 15h18v4H3z",
  pnMass:"M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 10H3V8h2v4h2V8h2v4h2V8h2v4h2V8h2v4h2V8h2v8z",
  pnPlus:"M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zm2.5-4h-2v2H9v-2H7V9h2V7h1v2h2v1z",
  pnMinus:"M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zM7 9h5v1H7z",
  pnFit:"M3 5v4h2V5h4V3H5c-1.1 0-2 .9-2 2zm2 10H3v4c0 1.1.9 2 2 2h4v-2H5v-4zm14 4h-4v2h4c1.1 0 2-.9 2-2v-4h-2v4zm0-16h-4v2h4v4h2V5c0-1.1-.9-2-2-2z",
  pnUndo:"M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z"});

/* ---- Gewerke und Symbole (angelehnt an DIN EN 60617, vereinfacht) ---- */
const PN_GW={strom:["Steckdosen und Anschlüsse","#D7262E"],licht:["Licht","#E08A00"],daten:["Daten und Medien","#2F74D0"],bus:["KNX und Melder","#2E9B45"],infra:["Erdkabel und Außenanlagen","#8A5A1E"],wand:["Wände und Bauteile","#1d1d1f"],sonst:["Sonstiges","#6B6F76"]};
const PN_SYM=[
  ["steckdose","Steckdose","strom",30],["steckdose2","Doppelsteckdose","strom",30],["arbeit","Arbeitsplatte","strom",115],["herd","Herdanschluss","strom",60],["cee","CEE-Dose","strom",105],
  ["schalter","Schalter","licht",105],["kombi","Schalter + Steckdose","licht",105],["wechsel","Wechselschalter","licht",105],["taster","Taster","licht",105],["leuchte","Deckenleuchte","licht",null],["wandleuchte","Wandleuchte","licht",200],["spot","Einbaustrahler","licht",null],
  ["daten","Datendose","daten",30],["tv","TV / SAT","daten",30],
  ["melder","Bewegungsmelder","bus",null],["rauch","Rauchmelder","bus",null],["knx","KNX-Taster","bus",105],
  ["dose","Abzweigdose","sonst",null],["uv","Verteiler","sonst",null],
  /* Infrastruktur (29.11.2026): Lagepläne, Trassen, Außenanlagen */
  ["hak","Hausanschluss","infra",null],["zs","Zählerschrank","infra",null],["kvs","Kabelverteiler","infra",null],["schacht","Schacht","infra",null],["erder","Erder","infra",null],
  ["mast","Außenleuchte / Mast","licht",null],["wb","Wallbox","strom",null],["pv","PV-Anlage","strom",null],["wp","Wärmepumpe","strom",null],["apl","Glasfaser / APL","daten",null],["kamera","Kamera","daten",null]];
const PN_INFRA=new Set(["hak","zs","kvs","schacht","erder","mast","wb","pv","wp","apl","kamera","uv","dose","daten","melder","steckdose","cee"]);
const pnKat=p=>p&&p.kat==="infra"?"infra":"geb";
const pnSymFuer=p=>pnKat(p)==="infra"?PN_SYM.filter(s=>PN_INFRA.has(s[0])):PN_SYM.filter(s=>!["hak","kvs","schacht","erder","mast","apl","kamera"].includes(s[0]));
const pnSymDef=k=>PN_SYM.find(s=>s[0]===k)||PN_SYM[0];
/* Installationsstandard (1.52.0): Höhen (Mitte Dose über Fertigfußboden) und Abstand Schalter/Kombi zur Türleibung.
   Vorgabe nach DIN 18015-3 und üblicher Praxis; die Firma stellt ihn unter Plan › Standard ein (gilt für alle). */
const PN_STD0={h:{steckdose:30,steckdose2:30,arbeit:115,herd:60,cee:105,schalter:105,kombi:105,wechsel:105,taster:105,knx:105,wandleuchte:200,daten:30,tv:30},tuer:15};
function pnStd(){ const r=typeof DB!=="undefined"&&DB.einstellungen?DB.einstellungen.get("installation"):null; const o=r&&!r.deleted?r:{}; return {h:Object.assign({},PN_STD0.h,o.h||{}),tuer:o.tuer!=null?+o.tuer:PN_STD0.tuer}; }
const pnStdH=k=>{ const d=pnSymDef(k); if(d[3]==null) return d[3]; const v=pnStd().h[k]; return v!=null?v:d[3]; };
const PN_HOEHEN=[[null,"ohne"],[30,"30 cm"],[60,"60 cm"],[105,"105 cm"],[115,"115 cm"],[200,"200 cm"],["decke","Decke"]];
/* Symbol als SVG-Gruppe um (0,0), Kantenlänge 1 – wird auf Planmaß skaliert */
function pnSymForm(k,c){ const st=`fill="none" stroke="${c}" stroke-width=".09" stroke-linecap="round"`, bg=`<circle r=".5" fill="#fff" opacity=".92"/>`;
  switch(k){
    case "steckdose": return bg+`<path d="M0 -.42v.22M-.36 -.2h.72M-.32 .12a.32 .32 0 0 1 .64 0" ${st}/>`;
    case "steckdose2": return bg+`<path d="M0 -.42v.22M-.36 -.2h.72M-.32 .12a.32 .32 0 0 1 .64 0" ${st}/><text x=".2" y="-.26" font-size=".26" font-weight="800" fill="${c}">2</text>`;
    case "arbeit": return bg+`<path d="M0 -.42v.22M-.36 -.2h.72M-.32 .12a.32 .32 0 0 1 .64 0" ${st}/><text x=".22" y=".36" font-size=".24" font-weight="800" fill="${c}">A</text>`;
    case "herd": return bg+`<rect x="-.32" y="-.32" width=".64" height=".64" rx=".06" ${st}/><circle cx="-.12" cy="-.1" r=".08" fill="${c}"/><circle cx=".12" cy="-.1" r=".08" fill="${c}"/><circle cx="0" cy=".14" r=".08" fill="${c}"/>`;
    case "cee": return bg+`<path d="${"M0 -.42v.22M-.36 -.2h.72M-.32 .12a.32 .32 0 0 1 .64 0"}M-.1 -.26l.2 -.12" ${st}/><text x=".14" y="-.24" font-size=".22" font-weight="800" fill="${c}">3</text>`;
    case "schalter": return bg+`<circle r=".14" fill="${c}"/><path d="M.1 -.1L.38 -.38" ${st}/>`;
    case "kombi": return `<rect x="-.62" y="-.4" width="1.24" height=".8" rx=".14" fill="#fff" opacity=".92"/><rect x="-.62" y="-.4" width="1.24" height=".8" rx=".14" fill="none" stroke="${c}" stroke-width=".06"/><circle cx="-.3" cy=".04" r=".11" fill="${c}"/><path d="M-.22 -.04L-.04 -.24" ${st}/><path d="M.3 -.3v.14M.1 -.16h.4M.13 .16a.17 .17 0 0 1 .34 0" ${st}/>`;
    case "wechsel": return bg+`<circle r=".14" fill="${c}"/><path d="M.1 -.1L.38 -.38M-.1 .1L-.38 .38" ${st}/>`;
    case "taster": return bg+`<circle r=".26" ${st}/><circle r=".1" fill="${c}"/>`;
    case "leuchte": return bg+`<circle r=".34" ${st}/><path d="M-.24 -.24L.24 .24M.24 -.24L-.24 .24" ${st}/>`;
    case "wandleuchte": return bg+`<circle r=".3" ${st}/><path d="M-.21 -.21L.21 .21M.21 -.21L-.21 .21M-.42 -.3v.6" ${st}/>`;
    case "spot": return bg+`<circle r=".22" ${st}/><circle r=".07" fill="${c}"/>`;
    case "daten": return bg+`<path d="M-.3 .18L0 -.3L.3 .18z" ${st}/><text y=".17" text-anchor="middle" font-size=".26" font-weight="800" fill="${c}">D</text>`;
    case "tv": return bg+`<rect x="-.3" y="-.24" width=".6" height=".44" rx=".05" ${st}/><path d="M-.12 .3h.24" ${st}/>`;
    case "melder": return bg+`<path d="M-.32 .14a.32 .32 0 0 1 .64 0z" ${st}/><path d="M-.18 -.12l-.1 -.14M0 -.18v-.18M.18 -.12l.1 -.14" ${st}/>`;
    case "rauch": return bg+`<circle r=".32" ${st}/><text y=".1" text-anchor="middle" font-size=".28" font-weight="800" fill="${c}">R</text>`;
    case "knx": return bg+`<rect x="-.3" y="-.3" width=".6" height=".6" rx=".08" ${st}/><text y=".1" text-anchor="middle" font-size=".24" font-weight="800" fill="${c}">K</text>`;
    case "dose": return bg+`<circle r=".2" fill="${c}"/>`;
    case "hak": return `<rect x="-.42" y="-.34" width=".84" height=".68" rx=".04" fill="#fff" opacity=".92"/><rect x="-.36" y="-.28" width=".72" height=".56" ${st}/><text y=".1" text-anchor="middle" font-size=".26" font-weight="800" fill="${c}">HAK</text>`;
    case "zs": return `<rect x="-.36" y="-.44" width=".72" height=".88" rx=".04" fill="#fff" opacity=".92"/><rect x="-.3" y="-.38" width=".6" height=".76" ${st}/><path d="M-.3 0h.6" ${st}/><text y="-.08" text-anchor="middle" font-size=".2" font-weight="800" fill="${c}">kWh</text>`;
    case "kvs": return `<rect x="-.44" y="-.3" width=".88" height=".6" rx=".04" fill="#fff" opacity=".92"/><rect x="-.38" y="-.24" width=".76" height=".48" ${st}/><path d="M-.38 .24L0 -.24L.38 .24" ${st}/>`;
    case "schacht": return bg+`<rect x="-.3" y="-.3" width=".6" height=".6" ${st}/><path d="M-.3 -.3L.3 .3M.3 -.3L-.3 .3" ${st}/>`;
    case "erder": return bg+`<path d="M0 -.38v.3M-.3 -.08h.6M-.2 .08h.4M-.1 .24h.2" ${st}/>`;
    case "mast": return bg+`<circle r=".3" ${st}/><path d="M-.21 -.21L.21 .21M.21 -.21L-.21 .21" ${st}/><circle r=".08" fill="${c}"/>`;
    case "wb": return bg+`<rect x="-.3" y="-.34" width=".6" height=".68" rx=".08" ${st}/><text y=".1" text-anchor="middle" font-size=".24" font-weight="800" fill="${c}">EV</text>`;
    case "pv": return bg+`<rect x="-.38" y="-.26" width=".76" height=".52" ${st}/><path d="M-.38 0h.76M-.13 -.26v.52M.13 -.26v.52" ${st}/>`;
    case "wp": return bg+`<rect x="-.34" y="-.3" width=".68" height=".6" rx=".06" ${st}/><text y=".09" text-anchor="middle" font-size=".24" font-weight="800" fill="${c}">WP</text>`;
    case "apl": return bg+`<path d="M-.3 .22L0 -.3L.3 .22z" ${st}/><text y=".16" text-anchor="middle" font-size=".2" font-weight="800" fill="${c}">LWL</text>`;
    case "kamera": return bg+`<rect x="-.34" y="-.18" width=".5" height=".36" rx=".05" ${st}/><path d="M.16 -.08L.36 -.2v.4L.16 .08" ${st}/>`;
    case "uv": return `<rect x="-.48" y="-.3" width=".96" height=".6" rx=".06" fill="#fff" opacity=".92"/><rect x="-.42" y="-.24" width=".84" height=".48" ${st}/><path d="M-.42 -.24L.42 .24" ${st}/>`;
  } return bg; }
const pnSymSvg=(k,c,px=28)=>`<svg viewBox="-.55 -.55 1.1 1.1" width="${px}" height="${px}" aria-hidden="true">${pnSymForm(k,c)}</svg>`;

/* ---- Daten ---- */
const pnAlle=()=>live("plaene");
const pnVon=id=>{ const p=DB.plaene&&DB.plaene.get(id); return p&&!p.deleted?p:null; };
const pnEintraege=pid=>live("planeintraege").filter(e=>e.planId===pid).sort((a,b)=>(a.created||0)-(b.created||0));
const pnOffen=pid=>pnEintraege(pid).filter(e=>e.aend&&!e.erledigt);
const pnDarf=p=>!!p&&(ME.admin||canEdit(p));
const pnDarfE=e=>!!e&&(ME.admin||canEdit(e));
function pnOrtKind(ortId){ ortId=String(ortId||""); return ortId.startsWith("k:")?["kunden",ortId.slice(2)]:["standorte",ortId]; }
const pnFlaeche=poly=>{ let a=0; for(let i=0,j=poly.length-1;i<poly.length;j=i++) a+=(poly[j][0]+poly[i][0])*(poly[j][1]-poly[i][1]); return Math.abs(a/2); };
const pnIn=(pt,poly)=>{ let c=false; for(let i=0,j=poly.length-1;i<poly.length;j=i++){ const [xi,yi]=poly[i],[xj,yj]=poly[j]; if(((yi>pt[1])!==(yj>pt[1]))&&(pt[0]<(xj-xi)*(pt[1]-yi)/(yj-yi)+xi)) c=!c; } return c; };
const pnMpp=p=>p&&p.mass&&p.mass.m>0?p.mass.m/Math.hypot(p.mass.b[0]-p.mass.a[0],p.mass.b[1]-p.mass.a[1]):0; /* Meter je Planpunkt */
const pnM=(p,len)=>{ const m=pnMpp(p); return m?len*m:0; };
const pnMText=m=>m>=10?`${m.toLocaleString("de-DE",{maximumFractionDigits:1})} m`:`${m.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})} m`;
const pnQm=(p,poly)=>{ const m=pnMpp(p); return m?pnFlaeche(poly)*m*m:0; };
const pnLaenge=pts=>{ let s=0; for(let i=1;i<pts.length;i++) s+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]); return s; };
const pnRaumVon=(p,pt)=>(p.raeume||[]).find(r=>r.poly&&r.poly.length>2&&pnIn(pt,r.poly))||null;
/* Symbolgröße: 35 cm im Plan, ohne Maßstab 1,4 % der langen Seite */
const pnSymGr=p=>{ const m=pnMpp(p); return m?Math.min(.35/m,Math.max(p.W,p.H)*.03):Math.max(p.W,p.H)*.014; };
const pnStrich=p=>Math.max(p.W,p.H)*.0018;

/* ---- Plan-Datei laden (PDF über pdf.js, sonst Bild) ---- */
const PN_DOK=new Map(); /* dateiId → {art:"pdf",pdf} | {art:"bild",img} */
async function pnDok(p){ if(!p.dateiId) return {art:"leer"}; if(PN_DOK.has(p.dateiId)) return PN_DOK.get(p.dateiId);
  const d=DB.dateien.get(p.dateiId); if(!d) throw new Error("Die Plandatei fehlt");
  let b=await dateiGet(d.id); if(!b) b=await dateiHolen(d); if(!b) throw new Error(SYNC_ON?"Plan nicht erreichbar – Internet prüfen":"Der Plan liegt nur auf dem Gerät, auf dem er hochgeladen wurde");
  let o; if(/pdf/i.test(d.typ||"")||/\.pdf$/i.test(d.name||"")){ const lib=await pdfjsLaden(); o={art:"pdf",pdf:await lib.getDocument({data:new Uint8Array(await b.arrayBuffer())}).promise}; }
  else { const u=URL.createObjectURL(b); const img=await new Promise((ok,nein)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>nein(new Error("Bild nicht lesbar")); i.src=u; }); o={art:"bild",img}; }
  PN_DOK.set(p.dateiId,o); return o; }
/* zeichnet die Seite in ein Canvas mit Faktor s (Planpunkte → Pixel) */
async function pnMalen(p,s,cv){ const o=await pnDok(p); cv.width=Math.max(1,Math.round(p.W*s)); cv.height=Math.max(1,Math.round(p.H*s)); const x=cv.getContext("2d");
  x.fillStyle="#fff"; x.fillRect(0,0,cv.width,cv.height);
  if(o.art==="leer"){ pnRaster(x,s,p); return cv; }
  if(o.art==="pdf"){ const pg=await o.pdf.getPage(p.seite||1); await pg.render({canvasContext:x,viewport:pg.getViewport({scale:s})}).promise; }
  else x.drawImage(o.img,0,0,cv.width,cv.height); return cv; }
/* Leeres Blatt (29.11.2026): Raster 5 mm fein, 10 mm kräftiger, Rand 10 mm – zum Selberzeichnen */
const PN_MM=72/25.4;
const PN_FMT={a3q:["A3 quer",420,297],a4q:["A4 quer",297,210],a4h:["A4 hoch",210,297],a2q:["A2 quer",594,420]};
function pnRaster(x,s,p){ const mm=PN_MM*s, W=p.W*s, H=p.H*s, r=10*mm;
  for(let i=0,v=r;v<=W-r+.5;i++,v+=5*mm){ x.strokeStyle=i%2?"#eef1f5":"#dde3ea"; x.lineWidth=Math.max(1,mm*.12); x.beginPath(); x.moveTo(v,r); x.lineTo(v,H-r); x.stroke(); }
  for(let i=0,v=r;v<=H-r+.5;i++,v+=5*mm){ x.strokeStyle=i%2?"#eef1f5":"#dde3ea"; x.lineWidth=Math.max(1,mm*.12); x.beginPath(); x.moveTo(r,v); x.lineTo(W-r,v); x.stroke(); }
  x.strokeStyle="#9aa5b1"; x.lineWidth=Math.max(1,mm*.35); x.strokeRect(r,r,W-2*r,H-2*r); }
/* Größe der Seite in Planpunkten (beim Anlegen) */
async function pnGroesse(p){ const o=await pnDok(p); if(o.art==="leer") return [p.W,p.H,1]; if(o.art==="pdf"){ const v=(await o.pdf.getPage(p.seite||1)).getViewport({scale:1}); return [v.width,v.height,o.pdf.numPages]; } return [o.img.naturalWidth,o.img.naturalHeight,1]; }
/* Maßstab aus dem Plantext lesen („M 1:50“, „Maßstab 1:100“) – PDF-Punkte sind echte Papiermaße (1 pt = 0,3528 mm) */
const PN_M_OK=[10,20,25,40,50,75,100,125,200,250,500,1000];
async function pnMassAusPdf(p){ try{ const o=await pnDok(p); if(o.art!=="pdf") return null; const pg=await o.pdf.getPage(p.seite||1), t=(await pg.getTextContent()).items.map(x=>x.str).join(" ");
    let m=t.match(/(?:\bM\.?|Ma(?:ß|ss)stab)\s*1\s*:\s*(\d{1,4})\b/i); if(!m||!PN_M_OK.includes(+m[1])) m=[...t.matchAll(/\b1\s*:\s*(\d{2,4})\b/g)].find(x=>PN_M_OK.includes(+x[1]));
    if(!m) return null; const f=+m[1]; return {a:[0,0],b:[100,0],m:+(100*f*.0254/72).toFixed(6),auto:"1:"+f}; }catch(e){ return null; } }
/* Vorschaubild für die Liste */
const PN_VS=new Map();
async function pnVorschau(p){ const k=p.dateiId+":"+(p.seite||1); if(PN_VS.has(k)) return PN_VS.get(k);
  PN_VS.set(k,null); try{ const cv=await pnMalen(p,320/Math.max(p.W,p.H),document.createElement("canvas")); const u=cv.toDataURL("image/jpeg",.8); PN_VS.set(k,u); return u; }catch(e){ PN_VS.delete(k); return null; } }
async function pnVorschauenFuellen(){ for(const el of document.querySelectorAll("img[data-plvs]")){ const p=pnVon(el.dataset.plvs); if(!p||!p.W) continue; const u=await pnVorschau(p); if(u&&el.isConnected){ el.src=u; el.closest(".pn-k")?.classList.add("da"); } } }

/* ---- Raum erkennen ---- */
/* Chamfer-Abstand (3-4) jedes Pixels zum nächsten Pixel mit m[i]=1 */
function pnAbstand(m,w,h){ const n=w*h, D=new Float32Array(n); for(let i=0;i<n;i++) D[i]=m[i]?0:1e9;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x; if(!D[i]) continue; let v=D[i];
    if(x>0) v=Math.min(v,D[i-1]+3); if(y>0){ v=Math.min(v,D[i-w]+3); if(x>0) v=Math.min(v,D[i-w-1]+4); if(x<w-1) v=Math.min(v,D[i-w+1]+4); } D[i]=v; }
  for(let y=h-1;y>=0;y--) for(let x=w-1;x>=0;x--){ const i=y*w+x; if(!D[i]) continue; let v=D[i];
    if(x<w-1) v=Math.min(v,D[i+1]+3); if(y<h-1){ v=Math.min(v,D[i+w]+3); if(x<w-1) v=Math.min(v,D[i+w+1]+4); if(x>0) v=Math.min(v,D[i+w-1]+4); } D[i]=v; }
  return D; }
/* Kleine, freistehende Teile (Raumbeschriftung, Stützen, Symbole) entfernen: Zusammenhangsflächen, deren Umriss in beiden Richtungen kleiner als max Pixel ist */
function pnKleinWeg(m,w,h,max){ const n=w*h, gesehen=new Uint8Array(n), q=new Int32Array(n);
  for(let i0=0;i0<n;i0++){ if(!m[i0]||gesehen[i0]) continue; let qa=0,qe=0,x0=1e9,x1=-1,y0=1e9,y1=-1; gesehen[i0]=1; q[qe++]=i0;
    while(qa<qe){ const i=q[qa++], x=i%w, y=(i/w)|0; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y;
      const nb=[x>0?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1]; for(const j of nb) if(j>=0&&m[j]&&!gesehen[j]){ gesehen[j]=1; q[qe++]=j; } }
    if(x1-x0<max&&y1-y0<max) for(let k=0;k<qe;k++) m[q[k]]=0; }
  return m; }
/* =====================================================================================================
   Raumerkennung 2 (1.45.0): feste Auflösung von 50 Pixel je Meter, damit das Ergebnis nicht vom Zoom oder Bildschirm abhängt.
   1. Wände herausfiltern: Schraffur schließen, alles Dünne (Türblätter, Türbögen, Maßketten, Möbel, Schrift) entfernen
   2. Öffnungen in den Wänden schließen: Türen, Durchgänge, Fenster – nur zwischen Wandenden, nie quer durch einen Raum
   3. In den Raum fluten, Rand verfolgen, rechtwinklig ausrichten
   ===================================================================================================== */
const PN_WM=new Map();
function pnWandMaske(p,quelle){ const mpp=pnMpp(p); if(!mpp||!quelle||!quelle.width) return null;
  const TX=PN_TXT.get(p.dateiId+":"+(p.seite||1))||null;
  const key=[p.id,quelle.width,quelle.height,mpp.toFixed(7),JSON.stringify(p.trenn||[]),TX?TX.length:-1].join("|"); if(PN_WM.has(key)) return PN_WM.get(key);
  let s=50*mpp; s=Math.min(s,2600/Math.max(p.W,p.H)); const pxm=s/mpp;
  const w=Math.max(1,Math.round(p.W*s)), h=Math.max(1,Math.round(p.H*s)), n=w*h, ink=new Uint8Array(n);
  /* Linien dürfen beim Verkleinern nicht verblassen: in voller Auflösung schwärzen, dann je Zielpixel „irgendein Strich drin?“ */
  { const qw=quelle.width, qh=quelle.height, f=qw/w, qc=quelle.getContext?quelle.getContext("2d",{willReadFrequently:true}):null;
    if(qc&&f>=1){ const d=qc.getImageData(0,0,qw,qh).data, cnt=new Uint16Array(n), mind=Math.max(1,.5*f);
      for(let y=0;y<qh;y++){ const ty=Math.min(h-1,Math.floor(y/f))*w; for(let x=0;x<qw;x++){ const i=(y*qw+x)*4; if(d[i+3]>40&&(d[i]*.3+d[i+1]*.59+d[i+2]*.11)<200) cnt[ty+Math.min(w-1,Math.floor(x/f))]++; } }
      for(let i=0;i<n;i++) ink[i]=cnt[i]>=mind?1:0; }
    else { const cv=document.createElement("canvas"); cv.width=w; cv.height=h; const cx=cv.getContext("2d",{willReadFrequently:true}); cx.fillStyle="#fff"; cx.fillRect(0,0,w,h); cx.imageSmoothingEnabled=false; cx.drawImage(quelle,0,0,w,h);
      const d=cx.getImageData(0,0,w,h).data; for(let i=0;i<n;i++) ink[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)<200?1:0; } }
  /* Schrift aus dem PDF ausblenden – Raumnamen sind sonst bei 1:100 so dick wie Wände */
  if(TX) for(const t of TX){ const x0=Math.max(0,Math.floor(t.x0*s)-1), x1=Math.min(w-1,Math.ceil(t.x1*s)+1), y0=Math.max(0,Math.floor(t.y0*s)-1), y1=Math.min(h-1,Math.ceil(t.y1*s)+1);
    if((x1-x0)*(y1-y0)>n*.02) continue; for(let y=y0;y<=y1;y++) ink.fill(0,y*w+x0,y*w+x1+1); }
  /* 1. Schraffur zu Fläche (schließen), dann Dünnes weg (öffnen) */
  /* Schraffur: jeder Punkt zwischen Schraffurlinien (Abstand bis ~8 cm) liegt höchstens 4,5 cm neben einer Linie – in Chamfer-Einheiten (3 je Pixel) */
  const rc=Math.max(4,Math.round(.045*pxm*3)), ro=1;
  const A=pnAbstand(ink,w,h), zu=new Uint8Array(n); for(let i=0;i<n;i++) zu[i]=A[i]<=rc?1:0;
  const B=pnAbstand(zu.map(v=>1-v),w,h), gz=new Uint8Array(n); for(let i=0;i<n;i++) gz[i]=B[i]>rc?1:0;
  const C=pnAbstand(gz.map(v=>1-v),w,h), kern=new Uint8Array(n); for(let i=0;i<n;i++) kern[i]=C[i]>3*ro?1:0;
  const E=pnAbstand(kern,w,h), W=new Uint8Array(n); for(let i=0;i<n;i++) W[i]=E[i]<=3*ro?1:0;
  pnKleinWeg(W,w,h,Math.round(2*pxm));
  /* Trennlinien wie eine dünne Wand */
  const dk=Math.max(1,Math.round(.05*pxm));
  for(const [a,b] of (p.trenn||[])){ const L=Math.hypot(b[0]-a[0],b[1]-a[1])*s, st=Math.max(1,Math.ceil(L));
    for(let k=0;k<=st;k++){ const x=Math.round((a[0]+(b[0]-a[0])*k/st)*s), y=Math.round((a[1]+(b[1]-a[1])*k/st)*s);
      for(let dy=-dk;dy<=dk;dy++) for(let dx=-dk;dx<=dk;dx++){ const xx=x+dx, yy=y+dy; if(xx>=0&&yy>=0&&xx<w&&yy<h) W[yy*w+xx]=1; } } }
  /* 2. Öffnungen schließen */
  pnOeffnungenZu(W,w,h,pxm);
  const M={W,w,h,s,pxm,ink,TX}; PN_WM.clear(); PN_WM.set(key,M); if(window.__PN_DEBUG) window.__PN_DEBUG(M); return M; }
/* Lauflängen: für jedes Wandpixel die Länge der waagerechten (H) und senkrechten (V) Wandstrecke, zu der es gehört */
function pnLauf(W,w,h){ const n=w*h, H=new Uint16Array(n), V=new Uint16Array(n);
  for(let y=0;y<h;y++){ let x=0; while(x<w){ if(!W[y*w+x]){ x++; continue; } let e=x; while(e<w&&W[y*w+e]) e++; for(let k=x;k<e;k++) H[y*w+k]=Math.min(65535,e-x); x=e; } }
  for(let x=0;x<w;x++){ let y=0; while(y<h){ if(!W[y*w+x]){ y++; continue; } let e=y; while(e<h&&W[e*w+x]) e++; for(let k=y;k<e;k++) V[k*w+x]=Math.min(65535,e-y); y=e; } }
  return {H,V}; }
/* Lücken zwischen Wandenden füllen. Waagerecht: beide Seiten sind Enden einer waagerechten Wand (senkrecht nur wanddick) → bis 4,5 m (Fenster, Fenstertüren, Durchgänge);
   nur eine Seite ist ein Wandende und die andere eine Wandfläche → bis 1,4 m (Tür neben der Ecke). Quer durch einen Raum (zwei senkrechte Wände) wird nie gefüllt. */
function pnOeffnungenZu(W,w,h,pxm){ const {H,V}=pnLauf(W,w,h), T=Math.round(.62*pxm), G2=Math.round(4.5*pxm), G1=Math.round(1.4*pxm), neu=[];
  const dmin=Math.max(2,Math.round(.09*pxm)), lmin=Math.max(3,Math.round(.2*pxm));
  /* Wandende: die Dicke wird nicht nur am letzten Pixel gemessen, sondern über die ersten 20 cm der Wand (Median), und auf dem ersten Meter muss sie im Median auch wanddick sein –
     sonst gilt ein Türblatt mit angesetztem Bogenstrich als Wandende und wird quer durch den Flur verbunden (1.47.0) */
  const dick=(D,i,st,len,max)=>{ const k=Math.min(len,max), a=new Array(k); for(let j=0;j<k;j++) a[j]=D[i+st*j]; a.sort((x,y)=>x-y); return a[k>>1]; }, l1=Math.round(pxm);
  const ende=(D,L,i,st)=>{ const lang=L[i]; if(lang<lmin) return false; const d=dick(D,i,st,lang,lmin); return d>=dmin&&d<=T&&dick(D,i,st,lang,l1)>=dmin; };
  for(let y=0;y<h;y++){ let a1=-1; for(let x=0;x<w;x++){ const i=y*w+x; if(!W[i]) continue;
      if(a1>=0&&x-a1-1>0){ const g=x-a1-1, l=y*w+a1, r=i, el=ende(V,H,l,-1), er=ende(V,H,r,1); if((el&&er&&g<=G2)||((el||er)&&g<=G1)) neu.push([y*w+a1+1,1,g]); }
      while(x+1<w&&W[y*w+x+1]) x++; a1=x; } }
  for(let x=0;x<w;x++){ let a1=-1; for(let y=0;y<h;y++){ const i=y*w+x; if(!W[i]) continue;
      if(a1>=0&&y-a1-1>0){ const g=y-a1-1, o=a1*w+x, u=i, eo=ende(H,V,o,-w), eu=ende(H,V,u,w); if((eo&&eu&&g<=G2)||((eo||eu)&&g<=G1)) neu.push([(a1+1)*w+x,w,g]); }
      while(y+1<h&&W[(y+1)*w+x]) y++; a1=y; } }
  for(const [i0,st,g] of neu) for(let k=0;k<g;k++) W[i0+k*st]=2; /* 2 = geschlossene Öffnung */
  /* dünne Reste neben einer geschlossenen Öffnung (Fensterbank, Rahmenstrich) mit zumachen: Lücken bis 4 Pixel quer zur Öffnung */
  const R=Math.max(3,Math.round(.08*pxm)), zu=[];
  for(let x=0;x<w;x++){ let a1=-1; for(let y=0;y<h;y++){ const i=y*w+x; if(!W[i]) continue; if(a1>=0){ const g=y-a1-1; if(g>0&&g<=R&&(W[i]===2||W[a1*w+x]===2)) for(let k=a1+1;k<y;k++) zu.push(k*w+x); } a1=y; } }
  for(let y=0;y<h;y++){ let a1=-1; for(let x=0;x<w;x++){ const i=y*w+x; if(!W[i]) continue; if(a1>=0){ const g=x-a1-1; if(g>0&&g<=R&&(W[i]===2||W[y*w+a1]===2)) for(let k=a1+1;k<x;k++) zu.push(y*w+k); } a1=x; } }
  for(const i of zu) W[i]=2;
  return W; }
/* rechtwinklig ausrichten: fast waagerechte/senkrechte Kanten gerade ziehen, Punkte auf einer Linie zusammenfassen */
function pnRechtwinklig(P,tol){ if(P.length<4) return P; let Q=P.map(q=>[...q]); const gr=5*Math.PI/180;
  const ach=(a,b)=>{ const an=Math.atan2(Math.abs(b[1]-a[1]),Math.abs(b[0]-a[0])); return an<gr?"h":Math.PI/2-an<gr?"v":""; };
  const gerade=()=>{ for(let i=0;i<Q.length;i++){ const a=Q[i], b=Q[(i+1)%Q.length], t=ach(a,b); if(t==="h"){ const m=(a[1]+b[1])/2; a[1]=m; b[1]=m; } else if(t==="v"){ const m=(a[0]+b[0])/2; a[0]=m; b[0]=m; } } };
  const dreieck=(a,b,c)=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;
  gerade();
  /* kleine Zacken weg (Türanschlag, Pixelstufen): Punkte, deren Dreieck mit den Nachbarn kleiner als tol² ist */
  for(let it=0;it<400&&Q.length>4;it++){ let bi=-1, bf=tol*tol*3; for(let i=0;i<Q.length;i++){ const f=dreieck(Q[(i-1+Q.length)%Q.length],Q[i],Q[(i+1)%Q.length]); if(f<bf){ bf=f; bi=i; } } if(bi<0) break; Q.splice(bi,1); }
  gerade();
  /* abgeschrägte Ecken: kurze schräge Kante zwischen einer waagerechten und einer senkrechten → echte Ecke */
  for(let it=0;it<50;it++){ let ok=false; for(let i=0;i<Q.length&&Q.length>4;i++){ const n=Q.length, a=Q[(i-1+n)%n], b=Q[i], c=Q[(i+1)%n], d=Q[(i+2)%n];
      if(ach(b,c)||Math.hypot(c[0]-b[0],c[1]-b[1])>tol*5) continue; const t1=ach(a,b), t2=ach(c,d); if(!t1||!t2||t1===t2) continue;
      const e=t1==="h"?[c[0],b[1]]:[b[0],c[1]]; Q.splice(i,1,e); Q.splice((i+1)%Q.length,1); ok=true; break; } if(!ok) break; }
  gerade();
  for(let it=0;it<3;it++){ const R=[]; for(let i=0;i<Q.length;i++){ const a=Q[(i-1+Q.length)%Q.length], b=Q[i], c=Q[(i+1)%Q.length];
      if(Math.hypot(b[0]-a[0],b[1]-a[1])<.5||dreieck(a,b,c)<.5) continue; R.push(b); } if(R.length<3) break; Q=R; }
  return Q; }
function pnKonturPoly(raum,w,h,s,eps,wachs){ const n=w*h; let start=-1;
  /* Linien im gerenderten Plan sind etwas dicker als die echte Wandkante – einen Pixel in die Wand hinein wachsen */
  if(wachs){ const r=raum.slice(); for(let i=0;i<n;i++){ if(raum[i]) continue; const x=i%w; if((x>0&&raum[i-1])||(x<w-1&&raum[i+1])||(i>=w&&raum[i-w])||(i<n-w&&raum[i+w])) r[i]=1; } raum=r; } for(let i=0;i<n;i++) if(raum[i]){ start=i; break; } if(start<0) return null;
  const pts=[], NB=[[-1,0],[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1]], an=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&raum[y*w+x];
  let cx=start%w, cy=(start/w)|0, dir=4; const x0=cx,y0=cy; let guard=0;
  do{ pts.push([cx,cy]); let ok=false; for(let k=0;k<8;k++){ const d=(dir+6+k)%8, nx=cx+NB[d][0], ny=cy+NB[d][1]; if(an(nx,ny)){ cx=nx; cy=ny; dir=d; ok=true; break; } } if(!ok) break; } while((cx!==x0||cy!==y0)&&++guard<n);
  if(pts.length<8) return null;
  const dp=(P,e)=>{ if(P.length<3) return P; let dm=0, ix=0; const [ax,ay]=P[0],[bx,by]=P[P.length-1], L=Math.hypot(bx-ax,by-ay)||1;
    for(let i=1;i<P.length-1;i++){ const d=Math.abs((by-ay)*P[i][0]-(bx-ax)*P[i][1]+bx*ay-by*ax)/L; if(d>dm){ dm=d; ix=i; } }
    return dm>e?[...dp(P.slice(0,ix+1),e).slice(0,-1),...dp(P.slice(ix),e)]:[P[0],P[P.length-1]]; };
  const mi=Math.floor(pts.length/2); let poly=[...dp(pts.slice(0,mi+1),eps).slice(0,-1),...dp([...pts.slice(mi),pts[0]],eps).slice(0,-1)];
  /* Pixelmitte → Wandfläche: die Kontur liegt einen halben Pixel innen */
  poly=pnRechtwinklig(poly,eps*2); if(poly.length<3) return null;
  const fl=P=>Math.abs(P.reduce((a,q,i)=>{ const r=P[(i+1)%P.length]; return a+q[0]*r[1]-r[0]*q[1]; },0)), nv=(a,b)=>{ const dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy)||1; return [-dy/L,dx/L]; };
  const versetzt=sg=>poly.map((q,i)=>{ const a=poly[(i-1+poly.length)%poly.length], b=poly[(i+1)%poly.length], n1=nv(a,q), n2=nv(q,b); return [q[0]+(n1[0]+n2[0])*.5*sg,q[1]+(n1[1]+n2[1])*.5*sg]; });
  const o1=versetzt(1), o2=versetzt(-1), off=fl(o1)>fl(o2)?o1:o2;
  return off.map(([x,y])=>[+((x+.5)/s).toFixed(1),+((y+.5)/s).toFixed(1)]); }
/* Raum am Punkt: in die freie Fläche fluten; läuft es aus (offener Grundriss), Kerne-Verfahren auf der Wandmaske */
function pnRaumFlut(M,pt,p){ const {W,w,h,s,pxm}=M, n=w*h; let sx=Math.round(pt[0]*s), sy=Math.round(pt[1]*s); if(sx<0||sy<0||sx>=w||sy>=h) return null;
  if(W[sy*w+sx]){ let best=null; const r=Math.round(.5*pxm); for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){ const x=sx+dx,y=sy+dy; if(x<0||y<0||x>=w||y>=h||W[y*w+x]) continue; const d=dx*dx+dy*dy; if(!best||d<best[0]) best=[d,x,y]; } if(!best) return null; sx=best[1]; sy=best[2]; }
  const raum=new Uint8Array(n), q=new Int32Array(n); let qa=0,qe=0,rand=false; raum[sy*w+sx]=1; q[qe++]=sy*w+sx;
  while(qa<qe){ const i=q[qa++], x=i%w; if(x===0||x===w-1||i<w||i>=n-w){ rand=true; break; } for(const j of [i-1,i+1,i-w,i+w]) if(!raum[j]&&!W[j]){ raum[j]=1; q[qe++]=j; } }
  if(rand||qe>n*.6) return pnRaumAus(p,W,w,h,s,pt);
  if(qe<.8*pxm*pxm) return null; /* unter 0,8 m² ist das kein Raum */
  let px=q.subarray(0,qe), rm=raum; const ta=pnTaschen(M,raum,px); if(ta){ rm=ta.raum; px=ta.px; }
  const T=pnTeilen(M,rm,px), mein=T.find(t=>t.raum[sy*w+sx])||T[0];
  return pnKonturPoly(mein.raum,w,h,s,Math.max(1.2,.03*pxm),!M.exakt); }
/* Flächen der Maske einmal durchnummerieren (je Maske zwischengespeichert): Nummer, Größe, ob am Rand, Pixel je Fläche */
function pnKomp(M){ if(M.lab) return M; const {W,w,h}=M, n=w*h, lab=new Int32Array(n), q=new Int32Array(n), gr=[0], rd=[0], ab=[0]; let nl=0, qe=0;
  for(let i0=0;i0<n;i0++){ if(W[i0]||lab[i0]) continue; nl++; let qa=qe, rand=false; lab[i0]=nl; q[qe++]=i0;
    while(qa<qe){ const i=q[qa++], x=i%w; if(x===0||x===w-1||i<w||i>=n-w) rand=true; if(x>0&&!W[i-1]&&!lab[i-1]){ lab[i-1]=nl; q[qe++]=i-1; } if(x<w-1&&!W[i+1]&&!lab[i+1]){ lab[i+1]=nl; q[qe++]=i+1; } if(i>=w&&!W[i-w]&&!lab[i-w]){ lab[i-w]=nl; q[qe++]=i-w; } if(i<n-w&&!W[i+w]&&!lab[i+w]){ lab[i+w]=nl; q[qe++]=i+w; } }
    gr.push(qe-ab[nl-1]); rd.push(rand?1:0); ab.push(qe); }
  M.lab=lab; M.kpx=q.subarray(0,qe); M.kab=ab; M.kgr=gr; M.krd=rd; M.kgen=new Int32Array(n); M.kdep=new Uint8Array(n); M.kg=0; return M; }
/* Taschen (1.47.0): Treppe, Badewanne, WC, Küchenzeile, Möbel sind mit dünnen Strichen gezeichnet und schneiden sonst ein Stück aus dem Raum.
   Eine Fläche ohne Raumnamen, die nur durch dünne Striche (bis 6 cm) vom Raum getrennt ist und an keinen anderen Raum grenzt, gehört zum Raum.
   Nur bei PDFs mit Schrift – bei Fotos und Skizzen sind auch die Wände dünne Striche. */
function pnTaschen(M,raum,px){ const TX=M.TX; if(!TX||!TX.length||M.exakt) return null; pnKomp(M);
  const {W,w,h,pxm,lab,kpx,kab,kgr,krd,kgen,kdep}=M, n=w*h, r=lab[px[0]], D=3; if(!r) return null;
  const nach=G=>{ const g=++M.kg, Q=[], aus=new Set(); for(const c of G) for(let k=kab[c-1];k<kab[c];k++){ const i=kpx[k]; kgen[i]=g; kdep[i]=0; Q.push(i); }
    for(let qa=0;qa<Q.length;qa++){ const i=Q[qa], d=kdep[i], x=i%w; for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1]){ if(j<0||kgen[j]===g) continue; kgen[j]=g;
        if(W[j]){ if(d<D){ kdep[j]=d+1; Q.push(j); } } else if(!G.has(lab[j])) aus.add(lab[j]); } }
    return aus; };
  const L=TX.filter(t=>/[A-Za-zÄÖÜäöüß]{2,}/.test(t.t)&&!/m²|m2\b/.test(t.t)).map(t=>({gr:t.gr,i:Math.round(t.cy*M.s)*w+Math.round(t.cx*M.s)})).filter(t=>t.i>=0&&t.i<n);
  const gR=Math.max(0,...L.filter(t=>lab[t.i]===r).map(t=>t.gr)), benannt=c=>L.some(t=>lab[t.i]===c&&t.gr>=gR*.75);
  const ok=c=>c&&c!==r&&!krd[c]&&!benannt(c), dazu=new Set(), grenze=kgr[r]*.6;
  for(const c0 of nach(new Set([r]))){ if(dazu.has(c0)||!ok(c0)) continue; const G=new Set([c0]); let S=nach(G), f=kgr[c0], gut=true;
    for(let it=0;it<60;it++){ const neu=[...S].filter(c=>c!==r&&!G.has(c)); if(!neu.length) break; for(const c of neu){ if(!ok(c)){ gut=false; break; } G.add(c); f+=kgr[c]; } if(!gut||f>grenze){ gut=false; break; } S=nach(G); }
    if(gut&&S.has(r)) G.forEach(c=>dazu.add(c)); }
  if(!dazu.size) return null;
  const neu=raum.slice(); let x0=w,x1=0,y0=h,y1=0; const mark=i=>{ neu[i]=1; const x=i%w, y=(i/w)|0; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; };
  for(const i of px) mark(i); for(const c of dazu) for(let k=kab[c-1];k<kab[c];k++) mark(kpx[k]);
  /* die dünnen Striche dazwischen mit zum Raum nehmen: Strichpixel mit Raum auf beiden Seiten (waagerecht oder senkrecht, je bis 3 Pixel) */
  const fuell=[]; for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const i=y*w+x; if(neu[i]||!W[i]) continue; let a=0,b=0,c=0,d=0;
    for(let k=1;k<=D;k++){ if(!a&&x-k>=0&&neu[i-k]) a=1; if(!b&&x+k<w&&neu[i+k]) b=1; if(!c&&y-k>=0&&neu[i-k*w]) c=1; if(!d&&y+k<h&&neu[i+k*w]) d=1; } if((a&&b)||(c&&d)) fuell.push(i); }
  for(const i of fuell) neu[i]=1; const P=[]; for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) if(neu[y*w+x]) P.push(y*w+x);
  return {raum:neu,px:Int32Array.from(P),dazu}; }
/* Raumnamen (größte Schrift ohne Zahlen/m²) in einer Fläche */
function pnNamenIn(M,raum){ const {w,h,s,TX}=M; if(!TX) return [];
  const L=TX.filter(t=>/[A-Za-zÄÖÜäöüß]{2,}/.test(t.t)&&!/m²|m2\b/.test(t.t)).map(t=>({...t,px:Math.round(t.cx*s),py:Math.round(t.cy*s)})).filter(t=>t.px>=0&&t.py>=0&&t.px<w&&t.py<h&&raum[t.py*w+t.px]);
  if(!L.length) return []; const g=Math.max(...L.map(t=>t.gr)); return L.filter(t=>t.gr>=g*.9).sort((a,b)=>b.gr-a.gr); }
/* Stehen zwei oder mehr Raumnamen in derselben Fläche (offener Grundriss, Raumgrenze nur als dünne Linie), wird geteilt:
   jeder Name wächst von seiner Stelle aus, dünne Linien halten auf; was übrig bleibt, bekommt der nächste */
function pnTeilen(M,raum,px){ const {w,h,pxm,ink}=M, n=w*h, N=pnNamenIn(M,raum).filter((t,i,a)=>a.findIndex(u=>Math.hypot(u.px-t.px,u.py-t.py)<pxm)===i);
  if(N.length<2) return [{raum,name:N[0]?N[0].t:""}];
  if(M.exakt) return [{raum,name:N.map(t=>t.t).join(" / ").slice(0,40),mehr:true}]; /* gezeichnete Wände: der Raum ist, was gezeichnet wurde – zwei Namen in einer Fläche heißt: hier fehlt eine Wand oder Trennlinie */
  const lab=new Int16Array(n), q=new Int32Array(px.length+N.length*4); let qa=0,qe=0;
  N.forEach((t,k)=>{ let i=t.py*w+t.px; if(ink[i]){ let best=-1,bd=1e9; const r=Math.round(.4*pxm); for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){ const x=t.px+dx,y=t.py+dy; if(x<0||y<0||x>=w||y>=h) continue; const j=y*w+x; if(raum[j]&&!ink[j]&&dx*dx+dy*dy<bd){ bd=dx*dx+dy*dy; best=j; } } if(best>=0) i=best; } if(!lab[i]){ lab[i]=k+1; q[qe++]=i; } });
  const wachsen=frei=>{ qa=0; qe=0; for(let i of px) if(lab[i]) q[qe++]=i; while(qa<qe){ const i=q[qa++], L=lab[i], x=i%w; for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,i-w,i+w]) if(j>=0&&j<n&&raum[j]&&!lab[j]&&(frei||!ink[j])){ lab[j]=L; q[qe++]=j; } } };
  wachsen(false); wachsen(true);
  return N.map((t,k)=>{ const r=new Uint8Array(n); let c=0; for(let i of px) if(lab[i]===k+1){ r[i]=1; c++; } return c>.8*pxm*pxm?{raum:r,name:t.t}:null; }).filter(Boolean); }
/* Alle geschlossenen Räume der Maske (ab 1,5 m²), jeweils mit einem Punkt im Inneren */
function pnRaeumeAlle(M){ pnKomp(M); const {W,w,h,s,pxm,lab,kpx,kab,kgr,krd}=M, n=w*h, aus=[], weg=new Set();
  const K=[]; for(let c=1;c<kgr.length;c++) if(!krd[c]&&kgr[c]>=1.5*pxm*pxm&&kgr[c]<=n*.6) K.push(c); K.sort((a,b)=>kgr[b]-kgr[a]);
  for(const c of K){ if(weg.has(c)) continue; let raum=new Uint8Array(n), px=kpx.slice(kab[c-1],kab[c]); for(const i of px) raum[i]=1;
    const ta=pnTaschen(M,raum,px); if(ta){ raum=ta.raum; px=ta.px; ta.dazu.forEach(x=>weg.add(x)); }
    for(const T of pnTeilen(M,raum,px)){ const poly=pnKonturPoly(T.raum,w,h,s,Math.max(1.2,.03*pxm),!M.exakt); if(poly) aus.push({poly,name:T.name,mehr:!!T.mehr}); } }
  return aus; }
/* Raumname aus der PDF-Schrift: größte Schrift im Raum, keine Flächen-/Zahlenangabe */
const PN_TXT=new Map();
async function pnTexte(p){ const k=p.dateiId+":"+(p.seite||1); if(PN_TXT.has(k)) return PN_TXT.get(k); let L=[];
  try{ const o=await pnDok(p); if(o.art==="pdf"){ const pg=await o.pdf.getPage(p.seite||1), vp=pg.getViewport({scale:p.W/pg.getViewport({scale:1}).width}), t=await pg.getTextContent();
    L=t.items.filter(x=>x.str&&x.str.trim()).map(x=>{ const [a,b,c,d,e,f]=x.transform, la=Math.hypot(a,b)||1, ld=Math.hypot(c,d)||la, u=[a/la,b/la], v=[c/ld,d/ld], wd=x.width||0;
      const E=[[0,-.25],[1,-.25],[0,.9],[1,.9]].map(([k,m])=>vp.convertToViewportPoint(e+u[0]*wd*k+v[0]*ld*m,f+u[1]*wd*k+v[1]*ld*m)), xs=E.map(q=>q[0]), ys=E.map(q=>q[1]);
      const [cx,cy]=vp.convertToViewportPoint(e+u[0]*wd/2+v[0]*ld*.33,f+u[1]*wd/2+v[1]*ld*.33);
      return {t:x.str.trim(),x:cx,y:cy,cx,cy,gr:ld*vp.scale,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}; }); } }catch(e){ L=[]; }
  PN_TXT.set(k,L); return L; }
async function pnRaumName(p,poly){ const L=await pnTexte(p), Z=L.filter(x=>pnIn([x.x,x.y],poly)&&/[A-Za-zÄÖÜäöüß]{2,}/.test(x.t)&&!/m²|m2\b|^\d/.test(x.t)).sort((a,b)=>b.gr-a.gr);
  return Z.length?Z[0].t.replace(/\s+/g," ").slice(0,40):""; }
/* Erst die neue Erkennung (mit Maßstab), sonst die alte mit allen Linien */
function pnRaumErkennen(p,quelle,pt){ const M=pnWandMaske(p,quelle); if(M){ const r=pnRaumFlut(M,pt,p); if(r) return r; } return pnRaumErkennenAlt(p,quelle,pt); }
function pnRaumErkennenAlt(p,quelle,pt){
  const k=Math.min(1,1800/Math.max(quelle.width,quelle.height)), cv=document.createElement("canvas"); cv.width=Math.round(quelle.width*k); cv.height=Math.round(quelle.height*k);
  const cx0=cv.getContext("2d",{willReadFrequently:true}); cx0.drawImage(quelle,0,0,cv.width,cv.height);
  const s=cv.width/p.W, w=cv.width, h=cv.height, n=w*h, dat=cx0.getImageData(0,0,w,h).data;
  const ink=new Uint8Array(n); for(let i=0;i<n;i++){ const r=dat[i*4],g=dat[i*4+1],b=dat[i*4+2]; ink[i]=(r*.3+g*.59+b*.11)<190?1:0; }
  const mpp=pnMpp(p), pxm=mpp?s/mpp:0; /* Pixel je Meter */
  /* Trennlinien (breite Öffnungen) wie eine Wand eintragen */
  const dicke=Math.max(2,Math.round(pxm?.12*pxm:3));
  for(const [a,b] of (p.trenn||[])){ const L=Math.hypot(b[0]-a[0],b[1]-a[1])*s, st=Math.max(1,Math.ceil(L));
    for(let k=0;k<=st;k++){ const x=Math.round((a[0]+(b[0]-a[0])*k/st)*s), y=Math.round((a[1]+(b[1]-a[1])*k/st)*s);
      for(let dy=-dicke;dy<=dicke;dy++) for(let dx=-dicke;dx<=dicke;dx++){ const xx=x+dx, yy=y+dy; if(xx>=0&&yy>=0&&xx<w&&yy<h&&dx*dx+dy*dy<=dicke*dicke) ink[yy*w+xx]=1; } } }
  if(pxm){ const rc=Math.max(1,Math.round(.04*pxm)), ro=Math.floor(.03*pxm);
    if(ro>=1){ const A=pnAbstand(ink,w,h), zu=new Uint8Array(n); for(let i=0;i<n;i++) zu[i]=A[i]<=3*rc?1:0;           /* Schraffur zu Fläche */
      const B=pnAbstand(zu.map(v=>1-v),w,h), gz=new Uint8Array(n); for(let i=0;i<n;i++) gz[i]=B[i]>3*rc?1:0;
      const C=pnAbstand(gz.map(v=>1-v),w,h), kern=new Uint8Array(n); for(let i=0;i<n;i++) kern[i]=C[i]>3*ro?1:0;   /* dünne Linien weg */
      const E=pnAbstand(kern,w,h), dick=new Uint8Array(n); for(let i=0;i<n;i++) dick[i]=E[i]<=3*ro?1:0;
      pnKleinWeg(dick,w,h,Math.round(1.6*pxm));
      const r=pnRaumAus(p,dick,w,h,s,pt); if(r) return r; } }
  return pnRaumAus(p,pnKleinWeg(ink,w,h,Math.round(Math.max(w,h)*.01)),w,h,s,pt); }
function pnRaumAus(p,ink,w,h,s,pt){ const n=w*h, D=pnAbstand(ink,w,h);
  const mpp=pnMpp(p), R=Math.max(3,Math.min(90,mpp?(.56/mpp)*s:Math.max(w,h)*.014))*3; /* in Chamfer-Einheiten */
  let sx=Math.round(pt[0]*s), sy=Math.round(pt[1]*s); if(sx<0||sy<0||sx>=w||sy>=h) return null;
  /* Startpunkt auf einem Raumtext? In der Nähe den freiesten Punkt suchen */
  if(D[sy*w+sx]<R){ let best=-1, bi=-1; const rad=Math.round(R/3*2); for(let dy=-rad;dy<=rad;dy+=2) for(let dx=-rad;dx<=rad;dx+=2){ const x=sx+dx,y=sy+dy; if(x<0||y<0||x>=w||y>=h) continue; const v=D[y*w+x]; if(v>best){ best=v; bi=y*w+x; } } if(best<R) return null; sx=bi%w; sy=(bi/w)|0; }
  /* Kerne: zusammenhängende Flächen, die mindestens R von jeder Linie entfernt sind – Türöffnungen trennen sie */
  const lab=new Int32Array(n), q=new Int32Array(n); let nl=0;
  const nb4=(i,x,f)=>{ if(x>0) f(i-1); if(x<w-1) f(i+1); if(i>=w) f(i-w); if(i<n-w) f(i+w); };
  for(let i0=0;i0<n;i0++){ if(lab[i0]||D[i0]<R) continue; nl++; let qa=0,qe=0; lab[i0]=nl; q[qe++]=i0;
    while(qa<qe){ const i=q[qa++]; nb4(i,i%w,j=>{ if(!lab[j]&&D[j]>=R){ lab[j]=nl; q[qe++]=j; } }); } }
  const ziel=lab[sy*w+sx]; if(!ziel) return null;
  /* Rest der freien Fläche dem nächsten Kern zuschlagen (alle Kerne wachsen gleichzeitig) – die Grenze liegt dann mitten in der Tür */
  { let qa=0,qe=0; for(let i=0;i<n;i++) if(lab[i]) q[qe++]=i;
    while(qa<qe){ const i=q[qa++], L=lab[i]; nb4(i,i%w,j=>{ if(!lab[j]&&!ink[j]){ lab[j]=L; q[qe++]=j; } }); } }
  const raum=new Uint8Array(n); let fl=0, rand=false; for(let i=0;i<n;i++) if(lab[i]===ziel){ raum[i]=1; fl++; const x=i%w; if(x===0||x===w-1||i<w||i>=n-w) rand=true; }
  if(fl>n*.6||rand) return null; /* ausgelaufen (Plan ohne geschlossene Wände oder Fläche außerhalb des Gebäudes) */
  /* Rand verfolgen (Moore) */
  let start=-1; for(let i=0;i<n;i++) if(raum[i]){ start=i; break; } if(start<0) return null;
  const pts=[], NB=[[-1,0],[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1]], an=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&raum[y*w+x];
  let cx=start%w, cy=(start/w)|0, dir=4; const x0=cx,y0=cy; let guard=0;
  do{ pts.push([cx,cy]); let ok=false; for(let k=0;k<8;k++){ const d=(dir+6+k)%8, nx=cx+NB[d][0], ny=cy+NB[d][1]; if(an(nx,ny)){ cx=nx; cy=ny; dir=d; ok=true; break; } } if(!ok) break; }
  while((cx!==x0||cy!==y0)&&++guard<n);
  if(pts.length<8) return null;
  /* vereinfachen (Douglas-Peucker) */
  const dp=(P,eps)=>{ if(P.length<3) return P; let dm=0, ix=0; const [ax,ay]=P[0],[bx,by]=P[P.length-1], L=Math.hypot(bx-ax,by-ay)||1;
    for(let i=1;i<P.length-1;i++){ const d=Math.abs((by-ay)*P[i][0]-(bx-ax)*P[i][1]+bx*ay-by*ax)/L; if(d>dm){ dm=d; ix=i; } }
    return dm>eps?[...dp(P.slice(0,ix+1),eps).slice(0,-1),...dp(P.slice(ix),eps)]:[P[0],P[P.length-1]]; };
  const mitte=Math.floor(pts.length/2), poly=[...dp(pts.slice(0,mitte+1),1.6).slice(0,-1),...dp([...pts.slice(mitte),pts[0]],1.6).slice(0,-1)];
  if(poly.length<3) return null;
  return poly.map(([x,y])=>[+(x/s).toFixed(1),+(y/s).toFixed(1)]); }

/* ---- Zustand des Betrachters ---- */
const PN={id:null,el:null,cv:null,s:0,z:1,tx:0,ty:0,werk:"hand",sym:"steckdose",h:30,gw:"strom",ans:"",pts:null,sel:null,mass:null,laedt:false,fehler:"",zeigen:true,raumSel:null};
const PN_WERK=[["hand","Ansehen","pnHand"],["raum","Raum","pnRaum"],["sym","Symbol","pnSym"],["leitung","Leitung","pnLeitung"],["wand","Wand","pnWand"],["stift","Skizze","pnStift"],["text","Text","pnText"]];
const pnAnsicht=p=>PN.ans||(ME.admin?"fach":"bau");

/* ---- Liste (Reiter „Pläne“) ---- */
const pnKundeId=p=>{ const o=ecOrt(p.ortId); return o&&o.kunde?o.kunde.id:""; };
function plaeneView(f={}){ const A=pnAlle().filter(p=>(f.kat==="infra"?pnKat(p)==="infra":(typeof pwKatVon==="function"?pwKatVon(pnKat(p)):pnKat(p))===(f.kat||"geb"))&&(!f.kunde||pnKundeId(p)===f.kunde)&&(!f.q||suPasst(f.q,[p.titel,ecOrt(p.ortId).titel].join(" "))));
  const L=A.filter(p=>p.art!=="raum"||!p.eltern); const R=pnAlle().filter(p=>p.art==="raum"&&p.eltern);
  if(!L.length) return f.q||f.kunde?`<p class="meta pw-leer">Keine Pläne für diese Auswahl.</p>`:f.kat==="infra"?`<div class="empty pw-empty">${icon("plan")}<h2>Noch keine Infrastrukturpläne</h2><p>Lageplan, Kabeltrasse oder Außenanlage: PDF oder Foto hochladen oder ein leeres Blatt nehmen und selbst zeichnen – Hausanschluss, Erdkabel, Schächte, Glasfaser, Außenleuchten.</p></div>`:`<div class="empty pw-empty">${icon("plan")}<h2>Noch keine Gebäudepläne</h2><p>Grundriss, Lageplan oder Raumansicht als PDF oder Foto hochladen oder ein leeres Blatt nehmen – dann Räume, Wände, Steckdosen, Leitungen und Änderungen eintragen.</p></div>`;
  const G=new Map(); L.forEach(p=>{ const k=p.ortId||""; if(!G.has(k)) G.set(k,[]); G.get(k).push(p); });
  const karte=p=>{ const off=pnOffen(p.id).length, kinder=R.filter(x=>x.eltern.planId===p.id).length;
    return `<button type="button" class="pn-k" data-act="pnAuf" data-id="${esc(p.id)}"><span class="pn-vs"><img data-plvs="${esc(p.id)}" alt="">${icon("plan")}</span><span class="pn-kt"><b>${esc(p.titel||"Plan")}</b><small>${esc([p.art==="raum"?"Raumansicht":p.art==="lage"?"Lageplan":"Grundriss",!p.dateiId&&"eigene Zeichnung",(p.raeume||[]).length&&`${p.raeume.length} ${p.raeume.length===1?"Raum":"Räume"}`,kinder&&`${kinder} Raumansicht${kinder===1?"":"en"}`].filter(Boolean).join(" · "))}</small>${off?`<span class="pill wip">${off} ${off===1?"Änderung offen":"Änderungen offen"}</span>`:""}</span></button>`; };
  setTimeout(pnVorschauenFuellen,0);
  return `<div class="pn-liste">${[...G.entries()].sort((a,b)=>ecOrt(a[0]).titel.localeCompare(ecOrt(b[0]).titel,"de")).map(([o,P])=>`<div class="sec-lbl">${esc(ecOrt(o).titel)}</div><div class="pn-grid">${P.sort((a,b)=>(b.updated||0)-(a.updated||0)).map(karte).join("")}</div>`).join("")}</div>`; }

/* ---- Neuer Plan ---- */
let PN_NEU=null; /* {eltern} */
function pnNeuDlg(o={}){ if(!o.kat&&nav.v==="pw") o.kat=nav.k==="infra"?"infra":"geb"; if(o.kat==="infra"&&!o.eltern) o.art="lage"; if(!o.kundeId&&nav.v==="pw"&&nav.kunde) o.kundeId=nav.kunde; if(o.eltern){ const el0=pnVon(o.eltern.planId); if(el0) o.kat=pnKat(el0); }
  o.fmt=o.fmt||"a3q"; o.mst=o.mst||(o.kat==="infra"?"200":"50"); PN_NEU=o; const K=live("kunden").sort((a,b)=>a.name.localeCompare(b.name,"de")), el=o.eltern&&pnVon(o.eltern.planId), raum=el&&(el.raeume||[]).find(r=>r.id===o.eltern.raumId);
  dialog(raum?`Plan für ${raum.name}`:"Neuer Plan",`<div class="fg1">
    ${el?"":`${sf("ecKunde","Kunde",o.kundeId||"",[["","Kunde wählen …"],...K.map(k=>[k.id,k.name+(k.kdnr?` (${k.kdnr})`:"")])],{form:true})}<div id="ecOrtFeld">${ecOrtFeld(o.kundeId)}</div>`}
    ${tf("pnT","Bezeichnung",raum?`${raum.name} – Ansicht`:"",{form:true,ph:raum?"z. B. Küche Wandansicht":"z. B. Grundriss EG"})}
    ${el?"":`<div class="lbl" style="margin:12px 4px 6px">Art</div>${seg("pnArt",o.art||"grundriss",[["grundriss","Grundriss"],["raum","Raumansicht"],["lage","Lageplan"]])}`}</div>
    <p class="meta" style="margin:12px 4px 0">PDF oder Foto: landet im Kundenordner unter „Pläne und Schaltpläne“. Oder ein leeres Blatt mit Raster zum Selberzeichnen:</p>
    <div class="lbl" style="margin:10px 4px 6px">Leeres Blatt</div>${seg("pnFmt",o.fmt,Object.entries(PN_FMT).map(([k,v])=>[k,v[0]]))}
    <div style="margin-top:8px">${seg("pnMst",o.mst,["20","50","100","200","500"].map(v=>[v,"1:"+v]))}</div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button>${typeof istEntwickler==="function"&&istEntwickler()&&o.kat!=="infra"&&!el?`<button class="btn-text" data-act="pnNeuTest">Testplan</button>`:""}<button class="btn-text" data-act="pnNeuLeer">Leeres Blatt</button><button class="btn-text" data-act="pnNeuDatei">Datei wählen</button>`,{breit:true}); }
function pnNeuLeer(F){ const o=PN_NEU||{}, el=o.eltern&&pnVon(o.eltern.planId), ortId=el?el.ortId:(F.ecOrt||(F.ecKunde?"k:"+F.ecKunde:""));
  if(!ortId){ toast("Bitte einen Kunden wählen"); return; }
  const [,w,h]=PN_FMT[o.fmt]||PN_FMT.a3q, f=+o.mst||50, W=+(w*PN_MM).toFixed(1), H=+(h*PN_MM).toFixed(1);
  const p={id:uid(),ortId,kat:o.kat==="infra"?"infra":"geb",titel:F.pnT||(o.kat==="infra"?"Lageplan":"Grundriss"),art:el?"raum":o.kat==="infra"?"lage":(o.art||"grundriss"),seite:1,W,H,seiten:1,raeume:[],leer:{fmt:o.fmt,massstab:f},
    mass:{a:[0,0],b:[100,0],m:+(100*f*.0254/72).toFixed(6),auto:"1:"+f},massGeprueft:true};
  if(el) p.eltern={planId:el.id,raumId:o.eltern.raumId};
  saveRec("plaene",p,true); closeOverlays(); PN.werk="wand"; pnOeffnen(p.id,el?{v:"plan",id:el.id}:null); PN.werk=p.kat==="infra"?"leitung":"wand"; render(); }
/* Testpläne für den Entwickler (1.47.0): liegen frei erfunden im Ordner testplaene/ und werden beim Anlegen wie eine gewählte Datei behandelt */
const PN_TESTPLAENE=[["01 EFH Erdgeschoss 1-50 (CAD schraffiert).pdf", "CAD, schraffierte Wände", "1:50", "Außenwand unten 13,00 m", ""], ["02 Wohnung OG 1-100 (Mietwohnung mit Möbeln).pdf", "graue Wände, Möbel, blaue Bemaßung", "1:100", "Außenwand unten 15,00 m", ""], ["03 Küche Draufsicht und Ansicht (Küchenstudio).pdf", "Küchenstudio, Draufsicht + Wandansicht", "1:40", "Wand unten 4,20 m", ""], ["04 Markt Verkaufsfläche 1-200 (Gewerbe).pdf", "Gewerbe, große Halle, Stützen, Regale", "1:200", "Außenwand unten 60,00 m", ""], ["05 Altbau offene Wohnküche 1-50 (schwierig).pdf", "Altbau, offene Durchgänge (Erkennung muss teils von Hand)", "1:50", "Außenwand unten 12,00 m", ""], ["06 Wohnung OG als Handyfoto (Scan, leicht schief).jpg", "Handyfoto eines Plans, leicht schief", "1:100", "Außenwand unten 15,00 m", ""], ["07 Bauantrag EFH farbig 1-100 (Raumstempel, Maßketten).pdf", "Bauantrag farbig: rote Wände, Raumfarben, Raumstempel mit Nummer und Umfang, Maßketten, gelbe Abbruchwand", "1:100", "Außenmaß unten 12,00 m", "Flächen im Plan exakt"], ["08 Wohnung nur Linien 1-50 (Wände ungefüllt).pdf", "Wände nur als Doppellinien ohne Füllung (alter CAD-Export)", "1:50", "Außenmaß unten 10,00 m", "Flächen im Plan exakt"], ["09 L-Haus mit Erker und Treppe 1-100.pdf", "L-förmiger Grundriss, Erker mit 45°-Wänden, Treppe im Flur, L-förmiger Raum (Arbeiten)", "1:100", "Außenmaß unten 12,00 m (gesamt)", "Flächen im Plan exakt"], ["10 Dachgeschoss mit Dachschrägen 1-50.pdf", "Dachgeschoss: schraffierte Wände, gestrichelte Dachschrägen-Linien quer durch alle Räume, Treppe", "1:50", "Außenmaß unten 11,00 m", "Flächen im Plan exakt"], ["11 Bürogebäude 1-100 (Raumnummern, Achsraster).pdf", "Büro: Raumstempel mit Raumnummern, Achsraster als Strichpunktlinien quer durch die Räume", "1:100", "Außenmaß 30,00 m", "Flächen im Plan exakt"], ["12 Keller mit Heizungsraum 1-50.pdf", "Keller: dicke Wände, Lichtschächte außen, Geräte im Heizungsraum, lange Treppe", "1:50", "Außenmaß unten 10,00 m", "Flächen im Plan exakt"], ["13 Wohnung mit Fliesenraster 1-50.pdf", "Fliesenraster in Bad und Küche, Sanitärobjekte, Küchenzeile, Möbel", "1:50", "Außenmaß unten 7,50 m", "Flächen im Plan exakt"], ["14 Handskizze auf Karopapier (Foto).jpg", "Handskizze auf Karopapier, Foto mit Vignette, 2° schief, Türen nur als Lücken", "ohne", "Wand oben 9,00 m", ""]];
let PN_TEST_F=null;
function pnTestDlg(){ dialog("Testplan wählen",`<p class="meta" style="margin:0 4px 10px">Frei erfundene Pläne in verschiedenen Zeichenstilen zum Ausprobieren der Raumerkennung. Der Plan wird beim gewählten Kunden angelegt.</p>
  <div class="list">${PN_TESTPLAENE.map(([d,stil,ms,bek,hw],i)=>`<div class="li" role="button" tabindex="0" data-act="pnTestNeu" data-v="${i}"><span class="av">${icon(/\.jpg$/i.test(d)?"cam":"plan")}</span><span class="lt"><span class="h">${esc(d.replace(/\.[^.]+$/,""))}</span><span class="s">${esc([ms&&ms!=="ohne"?"M "+ms:"",stil,hw].filter(Boolean).join(" · "))}</span></span>${icon("chev")}</div>`).join("")}</div>`,
  `<button class="btn-text" data-act="pnTestZurueck">Zurück</button><span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button>`,{breit:true}); }
async function pnTestNeu(i){ const T=PN_TESTPLAENE[i], F=PN_TEST_F; if(!T||!F) return; toast("Testplan wird geladen …");
  try{ const r=await fetch("/testplaene/"+encodeURIComponent(T[0]),{cache:"no-cache"}); if(!r.ok) throw new Error(r.status); const bl=await r.blob();
    const f=new File([bl],T[0],{type:/\.jpg$/i.test(T[0])?"image/jpeg":"application/pdf"}); await pnNeuAnlegen(f,Object.assign({},F,{pnT:F.pnT||T[0].replace(/\.[^.]+$/,"")})); }
  catch(e){ toast("Testplan nicht ladbar ("+(e.message||e)+")"); } }
let pnDateiInput=null;
function pnDateiWahl(fertig,accept){ if(!pnDateiInput){ pnDateiInput=document.createElement("input"); pnDateiInput.type="file"; pnDateiInput.hidden=true; document.body.appendChild(pnDateiInput); }
  pnDateiInput.accept=accept||"application/pdf,.pdf,image/*"; pnDateiInput.onchange=()=>{ const f=pnDateiInput.files[0]; pnDateiInput.value=""; if(f) fertig(f); }; pnDateiInput.click(); }
async function pnNeuAnlegen(f,F){ const o=PN_NEU||{}, el=o.eltern&&pnVon(o.eltern.planId), ortId=el?el.ortId:(F.ecOrt||(F.ecKunde?"k:"+F.ecKunde:""));
  if(!ortId){ toast("Bitte einen Kunden wählen"); return; }
  const [kind,bid]=pnOrtKind(ortId); toast("Plan wird gelesen …");
  const d=await dateiNeu(kind,bid,f,{ordner:"plaene"}); if(!d) return;
  const p={id:uid(),ortId,kat:o.kat==="infra"?"infra":"geb",titel:F.pnT||String(f.name||"Plan").replace(/\.[^.]+$/,""),art:el?"raum":o.kat==="infra"?"lage":(o.art||"grundriss"),dateiId:d.id,seite:1,raeume:[]};
  if(el) p.eltern={planId:el.id,raumId:o.eltern.raumId};
  try{ const [W,H,n]=await pnGroesse(p); p.W=+W.toFixed(1); p.H=+H.toFixed(1); p.seiten=n; }catch(e){ toast(e.message||"Datei nicht lesbar"); return; }
  const ma=await pnMassAusPdf(p); if(ma) p.mass=ma;
  saveRec("plaene",p,true); closeOverlays(); pnOeffnen(p.id,el?{v:"plan",id:el.id}:null);
  if(p.seiten>1) setTimeout(()=>toast(`Das PDF hat ${p.seiten} Seiten – Seite 1 ist geöffnet, wechseln über ⋮`),400); }

/* ---- Betrachter ---- */
function pnOeffnen(id,zur){ const p=pnVon(id); if(!p) return; if(PN.id!==id){ PN.id=id; PN.cv=null; PN.s=0; PN.z=0; PN.werk="hand"; PN.pts=null; PN.sel=null; PN.fehler=""; PN.mass=null; PN.raumSel=null; }
  nav={v:"plan",id,zur:zur||{v:"pw",k:typeof pwKatVon==="function"?pwKatVon(pnKat(p)):pnKat(p)}}; closeOverlays(); render(); scrollTo(0,0); }
function planView(p){ const ans=pnAnsicht(p), off=pnOffen(p.id), darf=pnDarf(p);
  const werk=PN_WERK.filter(([k])=>k!=="raum"||darf);
  const symLeiste=PN.werk==="sym"?`<div class="pn-pal">${pnSymFuer(p).map(([k,t,g])=>`<button type="button" class="pn-sy${PN.sym===k?" an":""}" data-act="pnSymW" data-v="${k}" title="${esc(t)}" aria-label="${esc(t)}">${pnSymSvg(k,PN_GW[g][1],26)}<span>${esc(t)}</span></button>`).join("")}</div>
    <div class="chips pn-h">${PN_HOEHEN.map(([v,t])=>`<button type="button" class="chip" data-act="pnHoehe" data-v="${v===null?"":v}" aria-pressed="${String(PN.h??"")===String(v??"")}">${icon("check")}${esc(t)}</button>`).join("")}</div>`:"";
  const gwLeiste=["leitung","stift","text"].includes(PN.werk)?`<div class="chips pn-gw">${Object.entries(PN_GW).map(([k,[t,c]])=>`<button type="button" class="chip" data-act="pnGw" data-v="${k}" aria-pressed="${PN.gw===k}"><i class="pn-fp" style="background:${c}"></i>${esc(t)}</button>`).join("")}</div>`:"";
  const hinweis={raum:"Raum antippen – er wird automatisch erkannt. Klappt es nicht, die Ecken nacheinander antippen.",sym:"Symbol wählen und an die Stelle im Plan tippen.",leitung:"Punkte nacheinander antippen, „Fertig“ beendet die Leitung.",wand:"Wandecken nacheinander antippen, „Fertig“ beendet die Wand. Mit Maßstab ist die Wand 12 cm dick.",stift:"Mit dem Stift oder Finger zeichnen. Verschieben mit zwei Fingern.",text:"An die Stelle tippen, an die der Text soll."}[PN.werk]||"";
  const zeichnen=PN.pts&&PN.pts.length;
  return `<div class="pn-seite">
    <div class="pn-kopf">${seg("pnAns",ans,[["fach","Fachplan"],["bau","Baustelle"]],"pn-ans")}<span style="flex:1"></span>
      ${!p.mass&&darf?`<button type="button" class="btn-tonal pn-knopf" data-act="pnMassStart">${icon("pnMass")}Maßstab festlegen</button>`:p.mass?`<button type="button" class="pn-mst" data-act="${darf?"pnMassStart":"pnNix"}">${icon("pnMass")}${p.mass.auto?(p.dateiId?`Maßstab ${p.mass.auto} aus dem Plan`:`Maßstab ${p.mass.auto}`):"Maßstab gemessen"}</button>`:""}
      <button type="button" class="icon-btn" data-act="pnMenue" aria-label="Weitere Optionen">${icon("more")}</button></div>
    <div class="pn-werk">${werk.map(([k,t,i])=>`<button type="button" class="pn-w${PN.werk===k?" an":""}" data-act="pnWerk" data-v="${k}">${icon(i)}<span>${t}</span></button>`).join("")}</div>
    ${symLeiste}${gwLeiste}
    ${PN.werk==="raum"&&darf&&!PN.mass?`<div class="pn-trenn"><button type="button" class="pn-w${PN.trenn?" an":""}" data-act="pnTrenn">${icon("pnLeitung")}<span>Trennlinie</span></button>${(p.trenn||[]).length?`<button type="button" class="btn-text" data-act="pnTrennWeg">Trennlinien löschen (${p.trenn.length})</button>`:""}</div>`:""}
    ${PN.trenn?`<p class="pn-hw an">${PN.trenn.length?"Zweiten Punkt auf der anderen Seite der Öffnung antippen.":"Breite Öffnung abtrennen: ersten Punkt an einer Wandkante antippen."}</p>`:PN.mass?`<p class="pn-hw an">${PN.mass.length<2?"Ersten Punkt einer bekannten Strecke antippen (z. B. eine bemaßte Wand).":"Zweiten Punkt antippen."}</p>`:hinweis?`<p class="pn-hw">${esc(hinweis)}</p>`:""}
    <div class="pn-buehne${ans==="bau"?" bau":""}" id="pnWrap"><div class="pn-laden">${PN.fehler?esc(PN.fehler):"Plan wird geladen …"}</div></div>
    <div class="pn-unten">
      <div class="pn-zoom"><button type="button" class="icon-btn" data-act="pnZoom" data-v="1.4" aria-label="Vergrößern">${icon("pnPlus")}</button><button type="button" class="icon-btn" data-act="pnZoom" data-v="0.7" aria-label="Verkleinern">${icon("pnMinus")}</button><button type="button" class="icon-btn" data-act="pnFit" aria-label="Ganzen Plan zeigen">${icon("pnFit")}</button></div>
      <span style="flex:1"></span>
      ${zeichnen?`<button type="button" class="btn-text" data-act="pnPtsWeg">Verwerfen</button><button type="button" class="btn-filled sm" data-act="pnPtsOk">Fertig</button>`:`<button type="button" class="btn-text pn-knopf" data-act="pnUndo">${icon("pnUndo")}Rückgängig</button>`}</div>
    ${pnRaeumeHtml(p)}${pnAendHtml(p,off)}</div>`; }
function pnRaeumeHtml(p){ const R=p.raeume||[]; if(!R.length) return "";
  const E=pnEintraege(p.id);
  return `<div class="sec-lbl">Räume</div><div class="list">${R.map(r=>{ const n=E.filter(e=>e.typ==="sym"&&pnIn([e.x,e.y],r.poly)).length, qm=pnQm(p,r.poly), k=pnKinder(p.id,r.id).length, f=pnRaumFotos(r.id).length;
    return `<div class="li" role="button" tabindex="0" data-act="pnRaumAuf" data-id="${esc(r.id)}"><span class="av">${icon("pnRaum")}</span><span class="lt"><span class="h">${esc(r.name||"Raum")}</span><span class="s">${esc([qm&&`ca. ${qm.toLocaleString("de-DE",{maximumFractionDigits:1})} m²`,`${n} ${n===1?"Symbol":"Symbole"}`,f&&`${f} ${f===1?"Foto":"Fotos"}`,k&&`${k} ${k===1?"Plan":"Pläne"}`].filter(Boolean).join(" · "))}</span></span>${icon("chev")}</div>`; }).join("")}</div>`; }
function pnAendHtml(p,off){ if(!off.length) return "";
  return `<div class="sec-lbl">Änderungen von der Baustelle</div><div class="list">${off.map(e=>{ const r=e.x!=null?pnRaumVon(p,[e.x,e.y]):null;
    return `<div class="li" role="button" tabindex="0" data-act="pnEAuf" data-id="${esc(e.id)}"><span class="av pn-av-a">${e.typ==="sym"?pnSymSvg(e.sym,PN_GW[pnSymDef(e.sym)[2]][1],26):icon(e.typ==="text"?"pnText":e.typ==="leitung"?"pnLeitung":e.typ==="wand"?"pnWand":"pnStift")}</span><span class="lt"><span class="h">${esc(pnETitel(p,e))}${r?` · ${esc(r.name)}`:""}</span><span class="s">${esc([e.createdBy&&e.createdBy.name,wann(e.created)].filter(Boolean).join(" · "))}</span></span>${ME.admin?`<button type="button" class="btn-tonal pn-knopf" data-act="pnUebernehmen" data-id="${esc(e.id)}">Übernehmen</button>`:""}</div>`; }).join("")}</div>`; }
const pnETitel=(p,e)=>e.typ==="sym"?pnSymDef(e.sym)[1]+(e.h?` · ${e.h==="decke"?"Decke":e.h+" cm"}`:""):e.typ==="leitung"?`Leitung${pnM(p,pnLaenge(e.pts||[]))?` · ${pnMText(pnM(p,pnLaenge(e.pts)))}`:""}`:e.typ==="text"?`„${e.text||""}“`:e.typ==="wand"?`Wand${pnM(p,pnLaenge(e.pts||[]))?` · ${pnMText(pnM(p,pnLaenge(e.pts)))}`:""}`:"Skizze";
const pnKinder=(pid,rid)=>pnAlle().filter(x=>x.eltern&&x.eltern.planId===pid&&(!rid||x.eltern.raumId===rid));
const pnRaumFotos=rid=>live("dateien").filter(d=>d.raumId===rid&&istBild(d)).sort((a,b)=>(b.created||0)-(a.created||0));

/* ---- Bühne: Canvas + SVG, bleibt zwischen render()-Aufrufen erhalten ---- */
function pnBuehne(){ if(PN.el) return PN.el; const el=document.createElement("div"); el.className="pn-in";
  el.innerHTML=`<div class="pn-flaeche"><canvas></canvas><svg class="pn-svg" xmlns="http://www.w3.org/2000/svg"></svg></div>`; PN.el=el; pnGesten(el); return el; }
async function pnMount(){ if(nav.v!=="plan") return; const w=document.getElementById("pnWrap"), p=pnVon(nav.id); if(!w||!p) return;
  const el=pnBuehne(); w.innerHTML=""; w.appendChild(el); el.classList.toggle("bau",pnAnsicht(p)==="bau");
  if(PN.cv&&PN.cvId===p.id){ pnSvg(); pnTransform(); return; }
  if(PN.laedt===p.id) return; PN.laedt=p.id; PN.fehler="";
  try{ const box=w.getBoundingClientRect(), s=Math.min(Math.sqrt(12e6/(p.W*p.H)),Math.max(2,2*(box.width||800)/p.W*devicePixelRatio)), cv=el.querySelector("canvas");
    await pnMalen(p,s,cv); cv.style.width=p.W+"px"; cv.style.height=p.H+"px"; PN.cv=cv; PN.cvId=p.id; PN.s=s; pnTexte(p);
    const fl=el.querySelector(".pn-flaeche"); fl.style.width=p.W+"px"; fl.style.height=p.H+"px";
    if(!PN.z) pnEinpassen(); pnSvg(); pnTransform();
    if(!p.mass&&!p.massGeprueft&&pnDarf(p)){ const ma=await pnMassAusPdf(p); p.massGeprueft=true; if(ma){ p.mass=ma; saveRec("plaene",p); render(); toast(`Maßstab ${ma.auto} aus dem Plan übernommen`); } } }
  catch(e){ PN.fehler=e.message||"Plan konnte nicht geladen werden"; const l=w.querySelector(".pn-laden"); if(l) l.textContent=PN.fehler; else w.innerHTML=`<div class="pn-laden">${esc(PN.fehler)}</div>`; }
  finally{ PN.laedt=false; } }
function pnEinpassen(){ const p=pnVon(PN.id), w=document.getElementById("pnWrap"); if(!p||!w) return; const b=w.getBoundingClientRect();
  PN.z=Math.min(b.width/p.W,b.height/p.H)*.96; PN.tx=(b.width-p.W*PN.z)/2; PN.ty=(b.height-p.H*PN.z)/2; }
function pnTransform(){ const f=PN.el&&PN.el.querySelector(".pn-flaeche"); if(f) f.style.transform=`translate(${PN.tx}px,${PN.ty}px) scale(${PN.z})`; }
function pnZoomUm(f,cx,cy){ const w=document.getElementById("pnWrap"); if(!w) return; const b=w.getBoundingClientRect(); if(cx==null){ cx=b.width/2; cy=b.height/2; }
  const z=Math.max(.05,Math.min(40,PN.z*f)), k=z/PN.z; PN.tx=cx-(cx-PN.tx)*k; PN.ty=cy-(cy-PN.ty)*k; PN.z=z; pnTransform(); }
/* Bildschirm → Plan */
function pnPunkt(ev){ const w=document.getElementById("pnWrap"), b=w.getBoundingClientRect(); return [(ev.clientX-b.left-PN.tx)/PN.z,(ev.clientY-b.top-PN.ty)/PN.z]; }

/* Overlay zeichnen */
function pnSvg(){ const p=pnVon(PN.id), svg=PN.el&&PN.el.querySelector(".pn-svg"); if(!p||!svg) return;
  svg.setAttribute("viewBox",`0 0 ${p.W} ${p.H}`); svg.setAttribute("width",p.W); svg.setAttribute("height",p.H);
  const bau=pnAnsicht(p)==="bau", S=pnSymGr(p), sw=pnStrich(p), E=pnEintraege(p.id), fs=S*.55;
  const raeume=(p.raeume||[]).map(r=>{ const sel=PN.raumSel===r.id, c=r.poly.reduce((a,q)=>[a[0]+q[0]/r.poly.length,a[1]+q[1]/r.poly.length],[0,0]), qm=pnQm(p,r.poly);
    return `<g class="pn-r${sel?" sel":""}" data-r="${esc(r.id)}"><path d="M${r.poly.map(q=>q.join(" ")).join("L")}Z" fill="${sel?"rgba(215,38,46,.07)":bau?"rgba(47,116,208,.06)":"rgba(47,116,208,.04)"}" stroke="${sel?"#D7262E":"rgba(47,116,208,.55)"}" stroke-width="${sw*(sel?2.2:1.2)}" stroke-dasharray="${sel?"":sw*4+" "+sw*3}"/>
      ${bau||sel?`<g transform="translate(${c[0]} ${c[1]})"><text text-anchor="middle" font-size="${fs*1.5}" font-weight="800" fill="#1d1d1f" paint-order="stroke" stroke="#fff" stroke-width="${fs*.35}">${esc(r.name||"Raum")}</text>${qm?`<text y="${fs*1.6}" text-anchor="middle" font-size="${fs}" font-weight="600" fill="#5b5e63" paint-order="stroke" stroke="#fff" stroke-width="${fs*.3}">ca. ${qm.toLocaleString("de-DE",{maximumFractionDigits:1})} m²</text>`:""}</g>`:""}</g>`; }).join("");
  const ein=E.map(e=>{ const c=e.typ==="sym"?PN_GW[pnSymDef(e.sym)[2]][1]:(PN_GW[e.gw]||PN_GW.sonst)[1], neu=e.aend&&!e.erledigt, sel=PN.sel===e.id, mark=neu?`<circle cx="${e.x??(e.pts&&e.pts[0][0])}" cy="${e.y??(e.pts&&e.pts[0][1])}" r="${S*.95}" fill="none" stroke="#F0A000" stroke-width="${sw*2.5}"/>`:"";
    if(e.typ==="sym") return `<g data-e="${esc(e.id)}" class="pn-e${sel?" sel":""}">${neu?mark:""}<g transform="translate(${e.x} ${e.y}) scale(${S})">${pnSymForm(e.sym,c)}</g>${typeof ipSymLabel==="function"&&!bau?ipSymLabel(p,e,S,fs,c):""}${e.h&&(bau||sel)?`<text x="${e.x+S*.62}" y="${e.y+S*.2}" font-size="${fs*.9}" font-weight="700" fill="${c}" paint-order="stroke" stroke="#fff" stroke-width="${fs*.25}">${e.h==="decke"?"D":e.h}</text>`:""}${sel?`<circle cx="${e.x}" cy="${e.y}" r="${S*.8}" fill="none" stroke="#1d1d1f" stroke-width="${sw*1.5}" stroke-dasharray="${sw*3} ${sw*2}"/>`:""}</g>`;
    if(e.typ==="leitung"||e.typ==="skizze"){ const P=e.pts||[]; if(P.length<2) return ""; const L=pnM(p,pnLaenge(P)), m=P[Math.floor(P.length/2)];
      return `<g data-e="${esc(e.id)}" class="pn-e${sel?" sel":""}"><polyline points="${P.map(q=>q.join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width="${sw*(e.typ==="leitung"?2.2:2.6)}" stroke-linecap="round" stroke-linejoin="round" ${e.typ==="leitung"?`stroke-dasharray="${sw*6} ${sw*3}"`:""} opacity="${sel?1:.9}"/>${neu?`<polyline points="${P.map(q=>q.join(",")).join(" ")}" fill="none" stroke="#F0A000" stroke-width="${sw*7}" opacity=".28" stroke-linecap="round"/>`:""}${e.typ==="leitung"&&L?`<text x="${m[0]}" y="${m[1]-S*.4}" text-anchor="middle" font-size="${fs*.9}" font-weight="700" fill="${c}" paint-order="stroke" stroke="#fff" stroke-width="${fs*.25}">${pnMText(L)}</text>`:""}</g>`; }
    if((e.typ==="wand"||e.typ==="oeff")&&typeof ipWandSvg==="function") return "";
    if(e.typ==="wand"){ const P=e.pts||[]; if(P.length<2) return ""; const L=pnM(p,pnLaenge(P)), m=P[Math.floor(P.length/2)], d=pnMpp(p)?Math.max(sw*3,.12/pnMpp(p)):sw*5;
      return `<g data-e="${esc(e.id)}" class="pn-e${sel?" sel":""}"><polyline points="${P.map(q=>q.join(",")).join(" ")}" fill="none" stroke="${sel?"#D7262E":"#1d1d1f"}" stroke-width="${d}" stroke-linecap="square" stroke-linejoin="miter"/>${!bau&&L?`<text x="${m[0]}" y="${m[1]-d}" text-anchor="middle" font-size="${fs*.85}" font-weight="700" fill="#5b5e63" paint-order="stroke" stroke="#fff" stroke-width="${fs*.25}">${pnMText(L)}</text>`:""}</g>`; }
    if(e.typ==="text") return `<g data-e="${esc(e.id)}" class="pn-e${sel?" sel":""}">${mark}<text x="${e.x}" y="${e.y}" font-size="${fs*1.3}" font-weight="700" fill="${c}" paint-order="stroke" stroke="#fff" stroke-width="${fs*.35}">${esc(e.text||"")}</text></g>`;
    return ""; }).join("");
  const offen=PN.pts&&PN.pts.length?`<polyline points="${PN.pts.map(q=>q.join(",")).join(" ")}" fill="${PN.werk==="raum"?"rgba(215,38,46,.12)":"none"}" stroke="${PN.werk==="raum"?"#D7262E":(PN_GW[PN.gw]||PN_GW.sonst)[1]}" stroke-width="${sw*2.2}" stroke-linejoin="round"/>${PN.pts.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${sw*3}" fill="#fff" stroke="#D7262E" stroke-width="${sw}"/>`).join("")}`:"";
  const mass=PN.mass&&PN.mass.length?PN.mass.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${sw*4}" fill="#D7262E"/>`).join(""):"";
  const tl=(PN.werk==="raum"||!bau)?(p.trenn||[]).map(([a,b])=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#D7262E" stroke-width="${sw*2}" stroke-dasharray="${sw*4} ${sw*3}" stroke-linecap="round"/>`).join("")
    +(PN.trenn&&PN.trenn.length?PN.trenn.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${sw*4}" fill="#D7262E"/>`).join(""):""):"";
  svg.innerHTML=`<g class="pn-rr">${raeume}${tl}</g>${typeof ipWandSvg==="function"?ipWandSvg(p,E,sw,fs,bau):""}<g>${ein}</g><g>${offen}${mass}</g>${typeof ipVorSvg==="function"?ipVorSvg():""}`; }

/* ---- Gesten: ein Finger/Maus = Werkzeug, zwei Finger = verschieben und zoomen, Mausrad = zoomen ---- */
let pnDoppel=null;
function pnGesten(el){ const P=new Map(); let start=null, pinch=null, strich=null;
  el.addEventListener("pointerdown",ev=>{ if(ev.button>0&&ev.pointerType==="mouse"&&ev.button!==1) return; el.setPointerCapture(ev.pointerId); P.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(P.size===2){ strich=null; start=null; const [a,b]=[...P.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,z:PN.z,tx:PN.tx,ty:PN.ty}; return; }
    start={x:ev.clientX,y:ev.clientY,t:Date.now(),tx:PN.tx,ty:PN.ty,id:ev.pointerId,bewegt:false};
    if(PN.werk==="stift"&&!PN.mass&&ev.button!==1){ strich=[pnPunkt(ev)]; } });
  el.addEventListener("pointermove",ev=>{ if(!P.has(ev.pointerId)) return; P.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(pinch&&P.size>=2){ const [a,b]=[...P.values()], d=Math.hypot(a.x-b.x,a.y-b.y), mx=(a.x+b.x)/2, my=(a.y+b.y)/2, w=document.getElementById("pnWrap").getBoundingClientRect();
      const z=Math.max(.05,Math.min(40,pinch.z*d/pinch.d)), k=z/pinch.z, cx=pinch.mx-w.left, cy=pinch.my-w.top;
      PN.z=z; PN.tx=cx-(cx-pinch.tx)*k+(mx-pinch.mx); PN.ty=cy-(cy-pinch.ty)*k+(my-pinch.my); pnTransform(); return; }
    if(!start||start.id!==ev.pointerId) return; const dx=ev.clientX-start.x, dy=ev.clientY-start.y; if(Math.hypot(dx,dy)>(ev.pointerType==="mouse"?6:PN.mass?18:12)) start.bewegt=true;
    if(strich){ strich.push(pnPunkt(ev)); PN.pts=strich; pnSvg(); return; }
    if(start.bewegt){ PN.tx=start.tx+dx; PN.ty=start.ty+dy; pnTransform(); } });
  const ende=ev=>{ if(!P.has(ev.pointerId)) return; P.delete(ev.pointerId); if(pinch){ if(P.size<2) pinch=null; start=null; return; }
    if(strich&&start&&start.id===ev.pointerId){ const S=strich; strich=null; PN.pts=null; start=null; if(S.length>2) pnEintrag({typ:"skizze",pts:S.map(q=>[+q[0].toFixed(1),+q[1].toFixed(1)]),gw:PN.gw}); else pnSvg(); return; }
    if(start&&start.id===ev.pointerId&&!start.bewegt&&(PN.mass||Date.now()-start.t<(ev.pointerType==="mouse"?600:900))){
      /* Doppelklick selbst erkennen: nach dem ersten Klick wird neu gezeichnet, dann meldet der Browser keinen dblclick mehr (1.50.0) */
      const jetzt=Date.now(), d=pnDoppel; pnDoppel={t:jetzt,x:ev.clientX,y:ev.clientY};
      if(d&&jetzt-d.t<450&&Math.hypot(ev.clientX-d.x,ev.clientY-d.y)<10&&typeof ipDoppel==="function"&&ipDoppel(pnPunkt(ev),ev)){ pnDoppel=null; start=null; return; }
      pnTipp(pnPunkt(ev),ev); } start=null; };
  el.addEventListener("pointerup",ende); el.addEventListener("pointercancel",ev=>{ P.delete(ev.pointerId); pinch=null; start=null; strich=null; PN.pts=PN.werk==="stift"?null:PN.pts; });
  el.addEventListener("wheel",ev=>{ ev.preventDefault(); const w=document.getElementById("pnWrap").getBoundingClientRect(), rad=typeof VP!=="undefined"&&VP.rad||"auto";
    if(ev.ctrlKey||ev.metaKey||rad==="zoom"||(rad==="auto"&&(Math.abs(ev.deltaY)>=40||ev.deltaMode))) pnZoomUm(Math.exp(-ev.deltaY*(ev.ctrlKey?.01:.0018)),ev.clientX-w.left,ev.clientY-w.top); else { PN.tx-=ev.deltaX; PN.ty-=ev.deltaY; pnTransform(); } },{passive:false});
  el.addEventListener("dblclick",ev=>{ if(PN.werk==="hand"){ const w=document.getElementById("pnWrap").getBoundingClientRect(); pnZoomUm(1.8,ev.clientX-w.left,ev.clientY-w.top); } }); }

/* Antippen je Werkzeug */
async function pnTipp(pt,ev){ const p=pnVon(PN.id); if(!p) return;
  if(PN.mass){ PN.mass.push(pt); pnSvg(); if(PN.mass.length===2) pnMassDlg(); return; }
  if(PN.trenn){ PN.trenn.push([+pt[0].toFixed(1),+pt[1].toFixed(1)]); if(PN.trenn.length<2){ pnSvg(); render(); return; }
    p.trenn=[...(p.trenn||[]),PN.trenn]; PN.trenn=null; saveRec("plaene",p); render(); toast("Trennlinie gesetzt – jetzt den Raum antippen"); return; }
  if(typeof ipTipp==="function"&&ipTipp(p,pt,ev)) return;
  if(PN.werk==="hand"){ const h=document.elementFromPoint(ev.clientX,ev.clientY), t=h&&h.closest&&h.closest("[data-e]"), ip=typeof ipAn==="function"&&ipAn();
    if(t){ PN.sel=t.dataset.e; PN.raumSel=null; pnSvg(); if(ip){ IP.aend=false; render(); } else pnEDlg(t.dataset.e); return; }
    const r=pnRaumVon(p,pt); PN.sel=null; if(r){ PN.raumSel=r.id; pnSvg(); if(ip){ IP.aend=false; render(); } else pnRaumDlg(r.id); } else { PN.raumSel=null; pnSvg(); if(ip) render(); } return; }
  if(PN.werk==="sym"){ const hStd=pnStdH(PN.sym), h=PN.h===undefined?hStd:PN.h, an=typeof ipSymAnWand==="function"?ipSymAnWand(p,pt,h):null; pnEintrag(Object.assign({typ:"sym",sym:PN.sym,x:+pt[0].toFixed(1),y:+pt[1].toFixed(1),h},an||{})); return; }
  if(PN.werk==="text"){ pnTextDlg(pt); return; }
  if(PN.werk==="leitung"||PN.werk==="wand"){ PN.pts=[...(PN.pts||[]),[+pt[0].toFixed(1),+pt[1].toFixed(1)]]; pnSvg(); if(PN.pts.length<=2) render(); return; }
  if(PN.werk==="raum"){
    if(PN.pts&&PN.pts.length){ const a=PN.pts[0], nah=Math.hypot(pt[0]-a[0],pt[1]-a[1])*PN.z<18; if(nah&&PN.pts.length>2){ pnRaumNeu(PN.pts); return; } PN.pts.push([+pt[0].toFixed(1),+pt[1].toFixed(1)]); pnSvg(); if(PN.pts.length===1) render(); return; }
    const da=pnRaumVon(p,pt); if(da){ PN.raumSel=da.id; pnSvg(); pnRaumDlg(da.id); return; }
    if(!p.mass){ PN.ohneMassPt=pt; dialog("Maßstab fehlt",`<p class="sup" style="margin:0">Ohne Maßstab weiß die App nicht, wie breit eine Tür ist – Räume laufen dann durch Türen ineinander. Einmal eine bemaßte Wand antippen reicht.</p>`,
      `<span style="flex:1"></span><button class="btn-text" data-act="pnEckenStart">Ecken antippen</button><button class="btn-text" data-act="pnMassStart">Maßstab festlegen</button>`); return; }
    let poly=null; try{ poly=PN.cv&&pnRaumErkennen(p,PN.cv,pt); }catch(e){ poly=null; }
    if(poly){ PN.pts=null; pnRaumName(p,poly).then(nm=>pnRaumNeu(poly,nm)); }
    else { PN.pts=[[+pt[0].toFixed(1),+pt[1].toFixed(1)]]; render(); toast("Raum nicht eindeutig erkannt – Ecken nacheinander antippen, zum Schluss den ersten Punkt"); } } }
function pnEintrag(o){ const p=pnVon(PN.id); if(!p) return; const bau=pnAnsicht(p)==="bau";
  const e=Object.assign({id:uid(),planId:p.id,aend:bau},o, p.demo?{demo:true}:{}); saveRec("planeintraege",e,true); PN.pts=null; PN_UNDO.push(e.id); pnSvg(); if(bau||e.aend) render(); }
const PN_UNDO=[];

/* ---- Raum anlegen, Raum-Fenster ---- */
function pnRaumNeu(poly,name){ const p=pnVon(PN.id); if(!p||!pnDarf(p)) return; PN.pts=null;
  const g=typeof ecGeb==="function"?ecGeb(p.ortId):null, vor=g?[...new Set(g.etagen.flatMap(e=>(e.raeume||[]).map(r=>r.name)).filter(Boolean))]:[];
  PN.neuPoly=poly; pnSvg(); const qm=pnQm(p,poly);
  dialog("Raum benennen",`<div class="fg1">${tf("pnRn","Name",name||"",{form:true,list:"pnRnL",ph:"z. B. Küche"})}${datalist("pnRnL",["Küche","Wohnen","Essen","Flur","Bad","WC","Schlafen","Kind","Büro","HWR","Abstellraum","Diele","Keller","Garage",...vor])}</div>
    <p class="meta" style="margin:10px 4px 0">${qm?`Fläche laut Maßstab: ca. ${qm.toLocaleString("de-DE",{maximumFractionDigits:1})} m²`:"Mit Maßstab wird die Fläche berechnet."}</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="pnRaumAbbr">Abbrechen</button><button class="btn-text" data-act="pnRaumOk">Speichern</button>`); }
function pnRaumDlg(rid){ const p=pnVon(PN.id), r=p&&(p.raeume||[]).find(x=>x.id===rid); if(!r) return; const darf=pnDarf(p);
  const E=pnEintraege(p.id).filter(e=>e.typ==="sym"&&pnIn([e.x,e.y],r.poly)), Z={}; E.forEach(e=>{ const t=pnSymDef(e.sym)[1]; Z[t]=(Z[t]||0)+1; });
  const L=pnEintraege(p.id).filter(e=>e.typ==="leitung"&&(e.pts||[]).some(q=>pnIn(q,r.poly))), lm=L.reduce((s,e)=>s+pnM(p,pnLaenge(e.pts||[])),0);
  const F=pnRaumFotos(r.id), K=pnKinder(p.id,r.id), qm=pnQm(p,r.poly);
  dialog(r.name||"Raum",`<p class="sup" style="margin:0 0 12px">${esc([qm&&`ca. ${qm.toLocaleString("de-DE",{maximumFractionDigits:1})} m²`,p.titel].filter(Boolean).join(" · "))}</p>
    <div class="lbl" style="margin:0 4px 6px">Im Raum</div>${Object.keys(Z).length||lm?`<div class="pn-zahl">${Object.entries(Z).map(([t,n])=>`<span><b>${n}</b>${esc(t)}</span>`).join("")}${lm?`<span><b>${pnMText(lm)}</b>Leitung</span>`:""}</div>`:`<p class="meta" style="margin:0 4px">Noch nichts eingetragen.</p>`}
    <div class="lbl" style="margin:16px 4px 6px">Fotos</div><div class="pn-fotos">${F.map(d=>`<button type="button" class="ab-k" data-act="dateiOeffnen" data-id="${d.id}"><img data-datei="${d.id}" alt=""><span class="ab-leer">${icon("cam")}</span></button>`).join("")}<button type="button" class="pn-fneu" data-act="pnFoto" data-id="${esc(r.id)}">${icon("cam")}<span>Foto</span></button></div>
    <p class="meta" style="margin:6px 4px 0">Zum Beispiel, wo Leitungen liegen, bevor zugeputzt wird.</p>
    <div class="lbl" style="margin:16px 4px 6px">Pläne für diesen Raum</div>${K.length?`<div class="list">${K.map(x=>`<div class="li" role="button" tabindex="0" data-act="pnAufZ" data-id="${esc(x.id)}"><span class="av">${icon("plan")}</span><span class="lt"><span class="h">${esc(x.titel||"Plan")}</span><span class="s">${esc(wann(x.created))}</span></span>${icon("chev")}</div>`).join("")}</div>`:""}
    <button type="button" class="btn-tonal pn-knopf" style="margin-top:8px" data-act="pnKindNeu" data-id="${esc(r.id)}">${icon("add")}Plan hinzufügen (z. B. Küchenplan)</button>
    <div class="fg1" style="margin-top:16px">${ta("pnRnotiz","Notiz",r.notiz||"",{form:true,ph:"z. B. Arbeitsplatte 90 cm, Herd links"})}${darf?tf("pnRname","Name",r.name||"",{form:true}):""}</div>`,
    `${darf?`<button class="btn-text danger" data-act="pnRaumWeg" data-id="${esc(r.id)}">Löschen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="pnRaumZu">Schließen</button><button class="btn-text" data-act="pnRaumSpeichern" data-id="${esc(r.id)}">Speichern</button>`,{breit:true});
  setTimeout(()=>{ if(typeof bilderFuellen==="function") bilderFuellen(); },0); }
function pnEDlg(eid){ const p=pnVon(PN.id), e=DB.planeintraege.get(eid); if(!p||!e||e.deleted) return; const darf=pnDarfE(e), r=e.x!=null?pnRaumVon(p,[e.x,e.y]):null;
  dialog(pnETitel(p,e),`<p class="sup" style="margin:0 0 12px">${esc([r&&r.name,e.createdBy&&e.createdBy.name,wann(e.created)].filter(Boolean).join(" · "))}${e.aend?`<br>${e.erledigt?`Übernommen von ${esc(e.erledigt.name||"")} · ${esc(wann(e.erledigt.at))}`:"Änderung von der Baustelle – noch nicht übernommen"}`:""}</p>
    ${e.typ==="sym"&&darf?`<div class="lbl" style="margin:0 4px 6px">Höhe</div><div class="chips">${PN_HOEHEN.map(([v,t])=>`<button type="button" class="chip" data-act="pnEHoehe" data-id="${esc(e.id)}" data-v="${v===null?"":v}" aria-pressed="${String(e.h??"")===String(v??"")}">${icon("check")}${esc(t)}</button>`).join("")}</div>`:""}
    ${e.typ==="text"&&darf?`<div class="fg1">${tf("pnEt","Text",e.text||"",{form:true})}</div>`:""}`,
    `${darf&&(ME.admin||darfLoeschen(e))?`<button class="btn-text danger" data-act="pnEWeg" data-id="${esc(e.id)}">Löschen</button>`:""}<span style="flex:1"></span>${e.aend&&!e.erledigt&&ME.admin?`<button class="btn-text" data-act="pnUebernehmen" data-id="${esc(e.id)}">Übernehmen</button>`:""}<button class="btn-text" data-act="pnEZu">${e.typ==="text"&&darf?"Speichern":"Schließen"}</button>`); }
function pnTextDlg(pt){ PN.textPt=pt; dialog("Text",`<div class="fg1">${tf("pnTx","Text","",{form:true,ph:"z. B. Leerrohr bis Dachboden"})}</div>`,`<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="pnTextOk">Eintragen</button>`); }
/* Maßstab von Hand (1.48.0): bei PDF und leerem Blatt sind die Punkte echte Papiermaße – dann reicht „1:50“. Bei Fotos nur über eine bemaßte Strecke. */
const pnPapier=p=>!p.dateiId||((PN_DOK.get(p.dateiId)||{}).art==="pdf");
/* Bilder (Foto, Scan, PNG/JPG-Export): Pixel haben kein Papiermaß – mit der Blattgröße geht es trotzdem, wenn das Bild das ganze Blatt zeigt (1.49.0) */
const PN_BLATT=[["A4",841.89],["A3",1190.55],["A2",1683.78],["A1",2383.94],["A0",3370.39]];
const pnPtJe=(p,bl)=>{ if(pnPapier(p)) return 1; const L=(PN_BLATT.find(x=>x[0]===bl)||PN_BLATT[1])[1]; return L/Math.max(p.W||1,p.H||1); };
const pnVerh=p=>{ const m=p&&p.mass; if(!m) return 0; const d=Math.hypot(m.b[0]-m.a[0],m.b[1]-m.a[1]); return d?Math.round(m.m/(d*pnPtJe(p,m.blatt))*72/.0254):0; };
function pnMassWahl(){ const p=pnVon(PN.id); if(!p) return; const bild=!pnPapier(p);
  const v=pnVerh(p), L=[20,25,50,100,200,500], bl=(p.mass&&p.mass.blatt)||"A3";
  dialog("Maßstab festlegen",`<p class="sup" style="margin:0 0 12px">${p.mass?`Aktuell ${p.mass.auto?`1:${esc(String(p.mass.auto).replace(/^1:/,""))}${p.mass.hand?` (eingestellt${p.mass.blatt?", Blatt "+esc(p.mass.blatt):""})`:p.dateiId?" (aus dem Plan gelesen)":""}`:`gemessen${v?`, entspricht etwa 1:${v}`:""}`}. `:""}Maßstab wählen oder eintippen – oder eine bemaßte Strecke im Plan messen.</p>
    ${seg("pnMr",L.includes(v)?String(v):"",L.map(x=>[String(x),"1:"+x]))}
    <div class="fg1" style="margin-top:12px">${tf("pnMv","Eigener Maßstab 1 :",v&&!L.includes(v)?String(v):"",{form:true,im:"numeric",ph:"z. B. 75"})}</div>
    ${bild?`<div class="lbl" style="margin:14px 4px 6px">Blattgröße des Plans</div>${seg("pnBl",bl,PN_BLATT.map(([k])=>[k,k]))}
    <p class="meta" style="margin:8px 4px 0">Der Plan ist ein Bild. Der Maßstab stimmt nur, wenn das Bild das ganze Blatt zeigt (mit Rand und Plankopf). Sicherer ist „Strecke messen“.</p>`:""}`,
    `<button class="btn-text" data-act="pnMassMessen">Strecke messen</button><span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="pnMassVerh">Übernehmen</button>`); }
function pnMassVerh(){ const p=pnVon(PN.id); if(!p||!pnDarf(p)) return; const F=formVals(), w=String(F.pnMv||"").trim()||String((document.querySelector('#dlg [data-act="pnMr"][aria-pressed="true"]')||{}).dataset?.v||"");
  const f=parseFloat(w.replace(/^1\s*:\s*/,"").replace(",",".")); if(!(f>=1&&f<=100000)){ toast("Bitte einen Maßstab wählen oder eintippen"); return; }
  const bild=!pnPapier(p), bl=bild?String((document.querySelector('#dlg [data-act="pnBl"][aria-pressed="true"]')||{}).dataset?.v||"A3"):"", k=pnPtJe(p,bl);
  p.mass=Object.assign({a:[0,0],b:[100,0],m:+(100*k*f*.0254/72).toFixed(6),auto:"1:"+(+f.toFixed(2)),hand:true},bild?{blatt:bl}:{}); saveRec("plaene",p); PN.mass=null; closeOverlays(); render(); toast(`Maßstab 1:${+f.toFixed(2)} gespeichert`); }
function pnMassDlg(){ const [a,b]=PN.mass; dialog("Maßstab festlegen",`<p class="sup" style="margin:0 0 12px">Wie lang ist die Strecke zwischen den beiden Punkten in Wirklichkeit?</p><div class="fg1">${tf("pnMm","Länge in Metern","",{form:true,im:"decimal",ph:"z. B. 4,26"})}</div>`,
  `<span style="flex:1"></span><button class="btn-text" data-act="pnMassAbbr">Abbrechen</button><button class="btn-text" data-act="pnMassOk">Übernehmen</button>`); void a; void b; }
function pnMenue(){ const p=pnVon(PN.id); if(!p) return; const darf=pnDarf(p);
  dialog(p.titel||"Plan",`<div class="list">
    ${darf?`<div class="li" role="button" tabindex="0" data-act="pnMassStart"><span class="av">${icon("pnMass")}</span><span class="lt"><span class="h">Maßstab ${p.mass?"neu festlegen":"festlegen"}</span><span class="s">Zwei Punkte einer bekannten Strecke antippen – dann Flächen und Leitungslängen</span></span>${icon("chev")}</div>`:""}
    ${p.seiten>1&&darf?`<div class="li" role="button" tabindex="0" data-act="pnSeite"><span class="av">${icon("doc")}</span><span class="lt"><span class="h">Seite ${p.seite||1} von ${p.seiten}</span><span class="s">Andere Seite des PDF zeigen</span></span>${icon("chev")}</div>`:""}
    <div class="li" role="button" tabindex="0" data-act="dateiOeffnen" data-id="${esc(p.dateiId)}"><span class="av">${icon("doc")}</span><span class="lt"><span class="h">Originaldatei</span><span class="s">Im Kundenordner unter „Pläne und Schaltpläne“</span></span>${icon("chev")}</div>
    <div class="li" role="switch" tabindex="0" data-act="pnZeigen" aria-checked="${PN.zeigen}"><span class="av">${icon("pnHand")}</span><span class="lt"><span class="h">Einträge zeigen</span><span class="s">Aus: nur der Plan, z. B. zum Vergleichen</span></span><span class="schalter${PN.zeigen?" an":""}" aria-hidden="true"><i></i></span></div></div>
    ${darf?`<div class="fg1" style="margin-top:14px">${tf("pnTitel","Bezeichnung",p.titel||"",{form:true})}</div>`:""}`,
    `${darf?`<button class="btn-text danger" data-act="pnWegAsk">Löschen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="${darf?"pnTitelOk":"cancel"}">${darf?"Speichern":"Schließen"}</button>`); }

/* ---- Klicks ---- */
document.addEventListener("click",async e=>{ const b=e.target.closest&&e.target.closest('[data-act^="pn"]'); if(!b) return; const a=b.dataset.act; if(!/^pn[A-Z]/.test(a)) return;
  e.stopPropagation(); e.preventDefault(); const p=pnVon(PN.id), id=b.dataset.id;
  switch(a){
    case "pnNeu": pnNeuDlg(); return;
    case "pnFmt": case "pnMst": PN_NEU=Object.assign(PN_NEU||{},{[a==="pnFmt"?"fmt":"mst"]:b.dataset.v}); b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); if(typeof segInd==="function") segInd(); return;
    case "pnNeuLeer": { const F=formVals(); if(!(PN_NEU&&PN_NEU.eltern)&&!F.ecKunde){ toast("Bitte einen Kunden wählen"); return; } pnNeuLeer(F); return; }
    case "pnArt": { const lage=b.dataset.v==="lage", alt=PN_NEU&&PN_NEU.mst; PN_NEU=Object.assign(PN_NEU||{},{art:b.dataset.v,kat:lage?"infra":"geb"});
      if(lage&&(!alt||alt==="50")) PN_NEU.mst="200"; if(!lage&&alt==="200") PN_NEU.mst="50";
      if(PN_NEU.mst!==alt) document.querySelectorAll('#dlg [data-act="pnMst"]').forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===PN_NEU.mst))); }
      b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); if(typeof segInd==="function") segInd(); return;
    case "pnNeuTest": { const F=formVals(); if(!F.ecKunde){ toast("Bitte einen Kunden wählen"); return; } PN_TEST_F=F; pnTestDlg(); return; }
    case "pnTestZurueck": pnNeuDlg(Object.assign({},PN_NEU||{},{kundeId:(PN_TEST_F||{}).ecKunde||""})); return;
    case "pnTestNeu": pnTestNeu(+b.dataset.v); return;
    case "pnNeuDatei": { const F=formVals(); if(!(PN_NEU&&PN_NEU.eltern)&&!F.ecKunde){ toast("Bitte einen Kunden wählen"); return; } pnDateiWahl(f=>pnNeuAnlegen(f,F)); return; }
    case "pnAuf": pnOeffnen(id); return;
    case "pnAufZ": closeOverlays(); pnOeffnen(id,{v:"plan",id:PN.id}); return;
    case "pnAns": PN.ans=b.dataset.v; PN.sel=null; render(); return;
    case "pnWerk": PN.werk=b.dataset.v; PN.pts=null; PN.sel=null; PN.mass=null; PN.trenn=null; render(); return;
    case "pnSymW": PN.sym=b.dataset.v; PN.h=pnStdH(PN.sym); render(); return;
    case "pnHoehe": PN.h=b.dataset.v===""?null:b.dataset.v==="decke"?"decke":+b.dataset.v; render(); return;
    case "pnGw": PN.gw=b.dataset.v; render(); return;
    case "pnZoom": pnZoomUm(+b.dataset.v||1); return;
    case "pnFit": pnEinpassen(); pnTransform(); return;
    case "pnPtsWeg": PN.pts=null; render(); return;
    case "pnPtsOk": if(typeof ipFertig==="function"&&typeof ipAn==="function"&&ipAn()&&(PN.werk==="leitung"||PN.werk==="wand")){ ipFertig(); return; } if(PN.werk==="raum"&&PN.pts&&PN.pts.length>2){ pnRaumNeu(PN.pts); return; } if((PN.werk==="leitung"||PN.werk==="wand")&&PN.pts&&PN.pts.length>1){ pnEintrag(PN.werk==="wand"?{typ:"wand",pts:PN.pts,d:PN.wd||.175,gw:"wand"}:{typ:"leitung",pts:PN.pts,gw:PN.gw}); render(); return; } PN.pts=null; render(); return;
    case "pnUndo": { let x=null; while(PN_UNDO.length&&!x){ const r=DB.planeintraege.get(PN_UNDO.pop()); if(r&&!r.deleted&&(ME.admin||darfLoeschen(r))) x=r; } if(!x){ toast("Nichts zum Rückgängigmachen"); return; } x.deleted=true; saveRec("planeintraege",x); pnSvg(); render(); toast("Rückgängig gemacht"); return; }
    case "pnMenue": pnMenue(); return;
    case "pnMassStart": closeOverlays(); pnMassWahl(); return;
    case "pnMassMessen": closeOverlays(); PN.mass=[]; PN.werk="hand"; render(); return;
    case "pnMassVerh": pnMassVerh(); return;
    case "pnBl": b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); if(typeof segInd==="function") segInd(); return;
    case "pnMr": b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); { const f=document.getElementById("f_pnMv"); if(f) f.value=""; } if(typeof segInd==="function") segInd(); return;
    case "pnNix": return;
    case "pnTrenn": PN.trenn=PN.trenn?null:[]; PN.pts=null; render(); return;
    case "pnTrennWeg": if(!p||!pnDarf(p)) return; p.trenn=[]; saveRec("plaene",p); render(); toast("Trennlinien gelöscht"); return;
    case "pnEckenStart": closeOverlays(); if(PN.ohneMassPt){ PN.pts=[PN.ohneMassPt.map(v=>+v.toFixed(1))]; PN.ohneMassPt=null; } render(); return;
    case "pnMassAbbr": PN.mass=null; closeOverlays(); render(); return;
    case "pnMassOk": { const m=parseFloat(String(formVals().pnMm||"").replace(",",".")); if(!(m>0)){ toast("Bitte die Länge in Metern eingeben"); return; } if(!p||!pnDarf(p)) return;
      p.mass={a:PN.mass[0].map(v=>+v.toFixed(1)),b:PN.mass[1].map(v=>+v.toFixed(1)),m}; saveRec("plaene",p); PN.mass=null; PN.werk="raum"; closeOverlays(); render(); toast("Maßstab gespeichert – jetzt Räume antippen"); return; }
    case "pnRaumAbbr": PN.neuPoly=null; closeOverlays(); pnSvg(); return;
    case "pnRaumOk": { const n=String(formVals().pnRn||"").trim(); if(!n){ toast("Bitte einen Namen eingeben"); return; } if(!p||!PN.neuPoly) return;
      p.raeume=[...(p.raeume||[]),{id:uid(),name:n,poly:PN.neuPoly}]; PN.neuPoly=null; saveRec("plaene",p); if(typeof ipTuerenAusrichten==="function") ipTuerenAusrichten(p); closeOverlays(); PN.werk="raum"; render(); toast(`${n} angelegt`); return; }
    case "pnRaumAuf": PN.raumSel=id; pnSvg(); pnRaumDlg(id); return;
    case "pnRaumZu": PN.raumSel=null; closeOverlays(); pnSvg(); return;
    case "pnRaumSpeichern": { const r=p&&(p.raeume||[]).find(x=>x.id===id); if(!r) return; const F=formVals(); r.notiz=F.pnRnotiz||""; if(pnDarf(p)&&F.pnRname) r.name=F.pnRname; saveRec("plaene",p); PN.raumSel=null; closeOverlays(); render(); toast("Gespeichert"); return; }
    case "pnRaumWeg": if(!p||!pnDarf(p)) return; p.raeume=(p.raeume||[]).filter(x=>x.id!==id); saveRec("plaene",p); PN.raumSel=null; closeOverlays(); render(); toast("Raum entfernt – Einträge und Fotos bleiben"); return;
    case "pnFoto": { const r=p&&(p.raeume||[]).find(x=>x.id===id); if(!r) return; const [kind,bid]=pnOrtKind(p.ortId);
      pnDateiWahl(async f=>{ const d=await dateiNeu(kind,bid,f,Object.assign({planId:p.id,raumId:r.id},p.demo?{demo:true}:{})); if(d){ toast("Foto abgelegt"); pnRaumDlg(r.id); render(); } },"image/*"); return; }
    case "pnKindNeu": closeOverlays(); pnNeuDlg({eltern:{planId:PN.id,raumId:id}}); return;
    case "pnEAuf": { const x=DB.planeintraege.get(id); if(!x) return; PN.sel=id; if(x.x!=null){ const w=document.getElementById("pnWrap").getBoundingClientRect(); PN.z=Math.max(PN.z,1.2*w.width/(p.W||1000)*3); PN.tx=w.width/2-x.x*PN.z; PN.ty=w.height/2-x.y*PN.z; pnTransform(); } pnSvg(); pnEDlg(id); return; }
    case "pnEZu": { const x=DB.planeintraege.get(PN.sel||""); const F=formVals(); if(x&&x.typ==="text"&&F.pnEt!==undefined&&pnDarfE(x)&&F.pnEt!==x.text){ x.text=F.pnEt; saveRec("planeintraege",x); } PN.sel=null; closeOverlays(); pnSvg(); return; }
    case "pnEHoehe": { const x=DB.planeintraege.get(id); if(!x||!pnDarfE(x)) return; x.h=b.dataset.v===""?null:b.dataset.v==="decke"?"decke":+b.dataset.v; saveRec("planeintraege",x); b.parentElement.querySelectorAll("button").forEach(y=>y.setAttribute("aria-pressed",String(y===b))); pnSvg(); return; }
    case "pnEWeg": { const x=DB.planeintraege.get(id); if(!x||!(ME.admin||darfLoeschen(x))) return; x.deleted=true; saveRec("planeintraege",x); if(x.typ==="wand") live("planeintraege").filter(o=>o.typ==="oeff"&&o.wid===x.id).forEach(o=>{ o.deleted=true; saveRec("planeintraege",o); }); PN.sel=null; closeOverlays(); render(); toast("Eintrag gelöscht"); return; }
    case "pnUebernehmen": { const x=DB.planeintraege.get(id); if(!x||!ME.admin) return; x.erledigt={name:ME.name||"",mail:ME.mail||"",at:Date.now()}; saveRec("planeintraege",x); PN.sel=null; closeOverlays(); render(); toast("Übernommen"); return; }
    case "pnTextOk": { const t=String(formVals().pnTx||"").trim(); if(!t){ toast("Bitte einen Text eingeben"); return; } closeOverlays(); pnEintrag({typ:"text",x:+PN.textPt[0].toFixed(1),y:+PN.textPt[1].toFixed(1),text:t.slice(0,200),gw:PN.gw}); return; }
    case "pnZeigen": PN.zeigen=!PN.zeigen; b.setAttribute("aria-checked",String(PN.zeigen)); b.querySelector(".schalter")?.classList.toggle("an",PN.zeigen); PN.el?.classList.toggle("ohne",!PN.zeigen); return;
    case "pnSeite": { if(!p||!pnDarf(p)) return; p.seite=(p.seite||1)%(p.seiten||1)+1; try{ const [W,H]=await pnGroesse(p); p.W=+W.toFixed(1); p.H=+H.toFixed(1); }catch(x){} saveRec("plaene",p); PN.cv=null; PN.z=0; closeOverlays(); render(); return; }
    case "pnTitelOk": { const t=String(formVals().pnTitel||"").trim(); if(p&&t&&pnDarf(p)&&t!==p.titel){ p.titel=t; saveRec("plaene",p); } closeOverlays(); render(); return; }
    case "pnWegAsk": confirmDlg("Plan löschen?",`„${p&&p.titel||"Plan"}“ mit Räumen und Einträgen wird entfernt. Die Datei im Kundenordner bleibt.`,"Löschen","pnWeg"); return;
    case "pnWeg": { if(!p||!(ME.admin||darfLoeschen(p))) return; p.deleted=true; saveRec("plaene",p); pnEintraege(p.id).forEach(x=>{ x.deleted=true; saveRec("planeintraege",x); }); closeOverlays(); PN.id=null; PN.el=null; go({v:"pw",k:pnKat(p)}); toast("Plan gelöscht"); return; }
  } },true);
document.addEventListener("keydown",e=>{ if(e.key!=="Enter"||!e.target||!/^f_pnM[mv]$/.test(e.target.id)) return; e.preventDefault(); e.stopPropagation(); const k=document.querySelector(e.target.id==="f_pnMm"?'#dlg [data-act="pnMassOk"]':'#dlg [data-act="pnMassVerh"]'); if(k) k.click(); },true);
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="f_pnMv"&&e.target.value) document.querySelectorAll('#dlg [data-act="pnMr"]').forEach(x=>x.setAttribute("aria-pressed","false")); });
document.addEventListener("change",e=>{ const el=e.target; if(el.id==="f_ecKunde"&&document.querySelector('#dlg [data-act="pnNeuDatei"]')){ const f=document.getElementById("ecOrtFeld"); if(f) f.innerHTML=ecOrtFeld(el.value); } });
addEventListener("resize",()=>{ if(nav&&nav.v==="plan"&&PN.cv){ /* Größe der Bühne geändert: Lage behalten */ pnTransform(); } });
