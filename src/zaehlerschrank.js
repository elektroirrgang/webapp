/* ===== Zählerschrank nach VDE-AR-N 4100: Felder und Zählerplätze =====
   Liegt am Verteiler als zs = {felder:[{id,typ:"z"|"v"|"m",n?:1|2}], apz:{feldId,lage:"oben"|"unten"}|null, zp:[{id,feldId,pos,zweck,art,sls,nr,bez}]}.
   Zählerfeld von oben nach unten: AAR (Hauptschalter/HLAK) · RfZ (über dem Zähler) · Zähler (1 oder 2 nebeneinander, Doppelbelegung) · NAR (SLS, Überspannungsschutz).
   APZ genau einmal, ganz oben oder ganz unten im Verteiler- oder Multimediafeld. Aufbau per Vorlage, danach anpassbar; je Zählerplatz ein Fenster.
   Benutzt im Assistenten (vt-aufnahme.js, Art „Zählerschrank / HV“) und auf der Verteilerseite (Karte „Zählerschrank“). */
const ZS_TYP={z:"Zählerfeld",v:"Verteilerfeld",m:"Multimedia",t:"TSG-Feld"}, ZS_TYP_KURZ={z:"Zähler",v:"Verteiler",m:"Media",t:"TSG"};
/* Vorlagen: z1 = Zählerfeld mit 1 Zähler, z2 = Zählerfeld doppelt belegt; APZ unten im ersten Verteilerfeld (wie bei Hager univers) */
const ZS_VORL=[["1z","1 Zähler","Zählerfeld · Verteilerfeld mit APZ",["z1","v"]],["2z1","2 Zähler in einem Feld","Zählerfeld doppelt belegt · Verteilerfeld mit APZ",["z2","v"]],
  ["2z","2 Zähler in zwei Feldern","2 Zählerfelder · Verteilerfeld mit APZ",["z1","z1","v"]],["2zm","2 Zähler mit Multimedia","Zählerfeld doppelt belegt · Verteilerfeld mit APZ · Multimedia",["z2","v","m"]],
  ["4z","4 Zähler mit Multimedia","2 Zählerfelder doppelt belegt · Verteilerfeld mit APZ · Multimedia",["z2","z2","v","m"]]];
const ZS_ZWECK=[["haushalt","Haushalt"],["wp","Wärmepumpe"],["wallbox","Wallbox"],["pv","PV / Einspeisung"],["allgemein","Allgemein"],["gewerbe","Gewerbe"],["frei","Frei / Reserve"]];
const zsBelegt=z=>z.zweck!=="frei";   /* „frei“: Zählerplatz ohne Zähler, für später */
/* Schrankhöhen mit 150-mm-Reihenraster (Hager univers Z u. a.): Verteilerfeld 7 bzw. 9 Reihen, mit APZ im Feld 2 Reihen weniger */
const ZS_HOEHE=[[950,"950 mm","Altbestand, z. B. Hager ZP22S · Felder frei aufteilen"],[1100,"1100 mm","Zählerplatz 1050 mm · Verteilerfeld 7-reihig, mit APZ 5-reihig"],[1400,"1400 mm","Zählerplatz 1350 mm · Verteilerfeld 9-reihig, mit APZ 7-reihig"],[0,"Andere / weiß nicht","Reihen selbst angeben"]];
const zsReihenFeld=(zs,f,reihen)=>{ if(f.ab) return zsAbReihen(f); if(+f.reihen) return +f.reihen; const h=+zs.hoehe; if(h===1100||h===1400){ const n=h===1100?7:9; return n-(zs.apz&&zs.apz.feldId===f.id?2:0); } return +reihen||4; };
const zsReihenSumme=(zs,reihen)=>zs.felder.filter(f=>f.ab||f.typ==="v").reduce((a,f)=>a+zsReihenFeld(zs,f,reihen),0);
/* ---- Frei aufgeteilte Felder (Max 17.12.2026, Sonderfall Altbestand wie Hager ZP22S) ----
   f.ab = Abschnitte von oben nach unten [{t,h,n?,cee?}], h in mm im 150er-Raster. Felder ohne ab bleiben genau wie bisher.
   Art, Anzahl der Zähler und APZ des Feldes ergeben sich daraus (zsAbLesen), damit Zählerplätze, Legende und Material weiterlaufen. */
const ZS_AB={r:["Reihen",150,1350,"je Reihe 12 TE"],z:["Zähler",450,450,"Zählerplatz"],l:["Leerplatz",150,900,"offen, z. B. für CEE oder Schaltuhr"],a:["Abdeckung",150,900,"geschlossen, ohne Geräte"],
  k:["Klemmen (AAR)",300,600,"oberer Anschlussraum"],s:["Sammelschienen (NAR)",300,300,"unterer Anschlussraum"],p:["APZ",300,300,"einmal im Schrank"],m:["Multimedia",300,1350,"Lochblech"]};
const zsAbInnen=zs=>(+zs.hoehe===950?950:+zs.hoehe===1400?1400:1100)-50;
const zsAbSumme=f=>(f.ab||[]).reduce((a,x)=>a+x.h,0);
const zsAbReihen=f=>(f.ab||[]).filter(x=>x.t==="r").reduce((a,x)=>a+Math.round(x.h/150),0);
const zsAbZaehler=f=>(f.ab||[]).filter(x=>x.t==="z").reduce((a,x)=>a+(x.n===2?2:1),0);
const zsAbName=x=>x.t==="r"?`${x.h/150} Reihe${x.h>150?"n":""}`:x.t==="z"?(x.n===2?"2 Zähler":"1 Zähler"):ZS_AB[x.t][0];
const zsAbText=f=>(f.ab||[]).map(x=>(x.txt||zsAbName(x))+(x.cee?" mit CEE":"")).join(" · ");
/* Abschnitte mit Lage; pos = erster Zählerplatz des Abschnitts */
function zsAbPos(f){ let y=0, pos=0; return (f.ab||[]).map((x,i)=>{ const o={x,i,y,h:x.h,pos,vor:f.ab[i-1],nach:f.ab[i+1]}; y+=x.h; if(x.t==="z") pos+=x.n===2?2:1; return o; }); }
/* normales Feld in gleich aussehende Abschnitte zerlegen */
function zsAbAus(zs,f){ const H=zsAbInnen(zs), apz=zs.apz&&zs.apz.feldId===f.id?zs.apz.lage:"";
  if(f.typ==="z") return [H===900?{t:"r",h:150}:{t:"k",h:H-750},{t:"z",h:450,n:f.n===2?2:1},{t:"s",h:300}];
  if(f.typ==="t") return [{t:"a",h:H-750},{t:"l",h:450},{t:"s",h:300}];
  const A=[{t:f.typ==="m"?"m":"r",h:H-(apz?300:0)}]; if(apz) A[apz==="oben"?"unshift":"push"]({t:"p",h:300}); return A; }
function zsAbAlle(zs){ zs.felder.forEach(f=>{ if(!f.ab){ f.ab=zsAbAus(zs,f); delete f.reihen; } }); }
function zsAbLesen(zs){ if(+zs.hoehe===950&&zs.felder.some(f=>f.ab)) zsAbAlle(zs);
  zs.felder.forEach(f=>{ if(!f.ab) return; const n=zsAbZaehler(f), i=f.ab.findIndex(x=>x.t==="p"); f.typ=n?"z":f.ab.some(x=>x.t==="m")&&!zsAbReihen(f)?"m":"v"; if(n) f.n=n>1?2:1;
    if(i>=0) zs.apz={feldId:f.id,lage:i?"unten":"oben"}; else if(zs.apz&&zs.apz.feldId===f.id) zs.apz=null; }); }
/* APZ genau einmal: ein APZ-Abschnitt in einem anderen freien Feld wird zur Abdeckung */
function zsApzSetzen(zs,id,l){ zs.felder.forEach(f=>{ if(f.ab&&f.id!==id) f.ab.forEach(x=>{ if(x.t==="p") x.t="a"; }); }); zs.apz=id?{feldId:id,lage:l}:null; }
/* Höhe setzen: 950 mm gibt es nur frei aufgeteilt (dafür haben wir keine fertigen Feldbilder) */
function zsHoeheSetzen(zs,h){ if(h===950){ zs.hoehe=950; zsAbAlle(zs); zsAbgleich(zs); } else zs.hoehe=h; }
const ZS_ART=[["ehz","eHZ (BKE-I)","Stecktechnik"],["3pkt","3-Punkt","Schraubbefestigung"]];
/* Bestand (Max 17.12.2026): statt SLS eine NEOZED-Vorsicherung (D02) direkt über dem Zähler – von Hand wählbar, wenn kein SLS gesetzt ist */
const ZS_VS=[["","Keine"],["D02","NEOZED D02"]], ZS_VS_A=[["","Offen"],["25","25 A"],["35","35 A"],["50","50 A"],["63","63 A"]];
const ZS_SLS=[["E35","35 A"],["E40","40 A"],["E50","50 A"],["E63","63 A"],["keiner","Keiner / weiß nicht"]];
/* SLS je Zählerplatz und Überspannungsschutz je Schrank – Hersteller und Artikel (Sammelschiene im NAR).
   Schneider Electric: kein SLS für die Zählerplatz-Sammelschiene gefunden, darum nur Hager und ABB. */
const ZS_SLS_HERST=[["hager","Hager"],["abb","ABB"]];
const ZS_SLS_NR={hager:{E35:"HTS335E",E40:"HTS340E",E50:"HTS350E",E63:"HTS363E"},abb:{E35:"2CDS781001R4352",E40:"2CDS781001R4402",E50:"2CDS781001R4502",E63:"2CDS781001R4632"}};
const ZS_SLS_TYP={hager:a=>`Hager HTS3${a}E`,abb:a=>`ABB S751/3-E${a}`};
const ZS_USS=[["SPA700Z","Hager SPA700Z","Typ 1+2+3 · 3-polig · TN-C · Sammelschiene"],["SPA701Z","Hager SPA701Z","Typ 1+2+3 · 4-polig · TT/TN-S · Sammelschiene"],
  ["2CTB815799R2800","ABB OVR ZP 3N 7.5-255","Typ 1+2+3 · mit integriertem LS · Sammelschiene"],["2CTB815799R1100","ABB OVR ZP+ 3N 7.5-255","Typ 1+2 · 4-polig · TT/TN-S"],
  ["5096961","OBO MCF30-NAR-TT","Typ 1+2 · TT · Sammelschiene NAR · Art.-Nr. 5096961"],["1168940","Phoenix Contact FLT-SEC-ZP2 3S-255/7.5","Typ 1+2+3 · Sammelschiene · Art.-Nr. 1168940"],
  ["7P.04.8.255.Z007","Finder 7P.04.8.255.Z007","Typ 1+2 · mit Abgang L/N 6,3 A"],
  ["7P.94.8.255.Z007C08","Finder 7P.94.8.255.Z007C08","Typ 1+2+3 · TT/TN-S · Sammelschiene · 38 mm · Spannungsabgriff"],
  ["A9L16482","Schneider Acti9 iPRD1 12.5r 3P+N","Typ 1+2 · TT/TN-S · Hutschiene"],["keiner","Ohne / nicht festgelegt",""]];
/* Eigene Gerätegrafiken (Frontansicht, transparent) für die Zeichnung: Datei, Breite, Höhe in Pixeln, Versatz nach oben/unten in mm (Sammelschienen N, L1, L2, L3, PE bei 803/843/883/923/963 mm, Abstand 40 mm; Hager: Frontkasten auf Hebelhöhe der SLS (Abdeckungsausschnitt), Gerät ragt nach unten über die PE-Schiene hinaus; 5. Wert = Höhe in mm (0 = Standard 200), 6. Wert = Lage der PE-Klemme im Bild von links (0…1, Standard Mitte) – sie kommt auf den PE-Leiter) */
const ZS_USS_BILD={SPA701Z:["uss-hager-spa701z.png",181,1400,-7,0,.503],"5096961":["uss-obo-mcf30-nar-tt.png",153,700],"1168940":["uss-phoenix-flt-sec-zp2.png",67,700],"7P.04.8.255.Z007":["uss-finder-7p04.png",187,700]};
/* Vorschaubild in der Auswahlliste (Max 18.11.2026): eigene Grafik, sonst Katalogbild, sonst Platzhalter – jede Zeile hat ein Bild, Texte stehen in einer Flucht */
const ZS_USS_PH=`<svg class="zs-uss-ph" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 21h-1l1-7H7.5c-.88 0-.33-.75-.31-.78C8.48 10.94 10.42 7.54 13.01 3h1l-1 7h3.51c.4 0 .62.19.4.66C12.97 17.55 11 21 11 21z"/></svg>`;
function zsUssDaumen(k){ if(k==="keiner") return `<svg class="zs-uss-ph" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 13H5v-2h14v2z"/></svg>`;
  const b=ZS_USS_BILD[k]?`../bilder/zs/${ZS_USS_BILD[k][0]}`:(MAT_INFO[k]&&MAT_INFO[k].bild)||"";
  return b?`${ZS_USS_PH}<img class="zs-uss-b" src="${esc(b)}" alt="" loading="lazy" onerror="this.remove()">`:ZS_USS_PH; }
const zsSlsStd=zs=>zs&&zs.hersteller==="sj"?"abb":"hager";
const zsSlsH=(zs,z)=>z&&ZS_SLS_NR[z.slsH]?z.slsH:zsSlsStd(zs);
function zsSlsGeraet(zs,z){ if(!z||!z.sls||z.sls==="keiner") return null; const h=zsSlsH(zs,z), a=z.sls.slice(1), nr=ZS_SLS_NR[h][z.sls];
  const i=MAT_INFO[nr]||MAT_INFO[h==="abb"?"2CDS781001R4352":""]||null; return {h,nr,name:ZS_SLS_TYP[h](a),bild:i&&i.bild||""}; }
/* Ableiter mit eigenem, abgesichertem Spannungsabgriff für RfZ/APZ (Max 18.11.2026: „normalerweise greifen wir die Spannungsversorgung oben am Kombiableiter ab“)
   → dann keine eigene „Spannungsversorgung RfZ/APZ“ in der Materialliste */
const ZS_USS_ABGRIFF=new Set(["7P.04.8.255.Z007","7P.94.8.255.Z007C08"]);
/* Hauptschalter hinter dem Zähler (RheinNetz: je Messeinrichtung) – Auswahl wie beim Ableiter (Max 18.11.2026: „bei der Anlage den Hager SH363S“) */
const ZS_HS=[["SH363S","Hager SH363S","63 A · 3-polig · plombierbar · 2,5 TE"],["SH463N","Hager SH463N","63 A · 4-polig · plombierbar · 3,5 TE"],["L73M","Hager L73M","Lasttrennschalter für D02-Sicherungen · 63 A · 3-polig · plombierbar"],["keiner","Ohne / nicht festgelegt",""]];
const zsHsStd=()=>"SH363S";
/* Hauptleitungsabzweigklemme (Max 18.11.2026): Pollmann-Klemmsteine, 1-polig und anreihbar – je Zählerfeld ein Satz aus 5 Steinen (L1, L2, L3, N, PE); meist 4 Abgänge.
   Ob sie drin ist, steht in der Bestückung (zs.best[feldId].hlak) – die Auswahl im Zählerplatz setzt das mit. */
const ZS_HLAK=[["HLAK35-1/4","Pollmann HLAK 35-1/4 M2","4 Abgänge je Leiter · Hauptleiter bis 35 mm² · Abgänge bis 25 mm²"],["HLAK35-1/2","Pollmann HLAK 35-1/2 M2","2 Abgänge je Leiter · Hauptleiter bis 35 mm² · Abgänge bis 25 mm²"],["keiner","Keine","Hauptleitung ohne Abzweig"]];
const zsHlakStd=()=>"HLAK35-1/4";
function zsHlakGeraet(zs){ const e=ZS_HLAK.find(x=>x[0]===(zs.hlak||zsHlakStd()))||ZS_HLAK[0]; return {nr:e[0],name:e[1],info:e[2],ab:+e[0].split("/")[1]}; }
function zsHsGeraet(zs){ const k=zs.hs||zsHsStd(zs); if(k==="keiner") return null; const e=ZS_HS.find(x=>x[0]===k)||ZS_HS[0]; return {nr:e[0],name:e[1],info:e[2]}; }
const zsUssStd=zs=>zs&&zs.hersteller==="sj"?"2CTB815799R2800":"SPA700Z";
function zsUssGeraet(zs){ const k=zs.uss||zsUssStd(zs); if(k==="keiner") return null; const e=ZS_USS.find(x=>x[0]===k)||ZS_USS[0], i=MAT_INFO[e[0]];
  return {nr:e[0],name:e[1],info:e[2],bild:i&&i.bild||""}; }
const zsTxt=(L,k)=>(L.find(x=>x[0]===k)||[])[1]||"";
const zsFeldAus=c=>c[0]==="z"?{id:uid(),typ:"z",n:+c[1]||1}:{id:uid(),typ:c};
function zsAusVorlage(k){ const v=ZS_VORL.find(x=>x[0]===k)||ZS_VORL[0], felder=v[3].map(zsFeldAus), vf=felder.find(f=>f.typ==="v")||felder.find(f=>f.typ==="m");
  const zs={felder,apz:vf?{feldId:vf.id,lage:"unten"}:null,zp:[]}; zsAbgleich(zs); return zs; }
/* Zählerplätze an die Zählerfelder angleichen (Reihenfolge: Feld von links, im Feld von links); APZ nur in Verteiler-/Multimediafeld */
function zsAbgleich(zs){ zsAbLesen(zs); const alt=zs.zp||[]; let n=0; zs.zp=[];
  zs.felder.forEach(f=>{ if(f.typ!=="z"){ delete f.n; return; } f.n=f.n===2?2:1;
    for(let p=0;p<f.n;p++){ n++; const z=alt.find(x=>x.feldId===f.id&&(x.pos||0)===p); zs.zp.push(z?{...z,pos:p}:{id:uid(),feldId:f.id,pos:p,zweck:n===1?"haushalt":"",art:zsArtStd(zs),sls:n===1?"E35":"",nr:"",bez:""}); } });
  if(zs.apz&&!zs.felder.some(f=>f.id===zs.apz.feldId&&(f.ab||f.typ!=="z"))) zs.apz=null;
  return zs; }
const zsKopie=zs=>JSON.parse(JSON.stringify(zs||{felder:[],apz:null,zp:[]}));
function zsZpText(z){ if(!zsBelegt(z)) return "kein Zähler gesetzt – Platz frei für später"; if(!z.zweck) return "noch offen – später eintragen"; return [zsTxt(ZS_ART,z.art).replace(" (BKE-I)",""),z.sls&&z.sls!=="keiner"?"SLS "+z.sls.slice(1)+" A":z.vs?"NEOZED D02"+(z.vs.a?" "+z.vs.a+" A":""):"",z.nr?"Nr. "+z.nr:"Nummer fehlt"].filter(Boolean).join(" · "); }
const zsFeldNr=(zs,id)=>zs.felder.findIndex(f=>f.id===id)+1;
const zsApzText=zs=>{ if(!zs.apz) return ""; const f=zs.felder.find(x=>x.id===zs.apz.feldId); return f?`${ZS_TYP[f.typ]} ${zsFeldNr(zs,f.id)} · ${zs.apz.lage}`:""; };

/* Vorderansicht: Zählerfeld mit AAR · RfZ · Zähler · NAR, Verteilerfeld mit APZ oben/unten, Multimediafeld */
function zsSvg(zs,reihen,klein,aktiv,selFeld){ return zsZeichnung(zs,reihen,aktiv,klein?undefined:selFeld,klein?{mini:true}:null); const F=zs.felder, W=72, G=4, H=176, w=F.length*(W+G)+G; let zn=0;
  const T=(x,y,t,c)=>klein?"":`<text x="${x}" y="${y}" class="t ${c||""}">${t}</text>`;
  const feld=(f,i)=>{ const x=G+i*(W+G), y=4; let inn="";
    if(f.typ==="z"){ const n=f.n||1, zw=(W-12-(n-1)*4)/n;
      inn=`<rect x="${x+4}" y="${y+4}" width="${W-8}" height="34" rx="3" class="d"/>${T(x+W/2,y+25,"AAR","k")}`
        +`<rect x="${x+4}" y="${y+42}" width="${W-8}" height="20" rx="3" class="r"/>${T(x+W/2,y+56,"RfZ","k")}`
        +Array.from({length:n},(_,p)=>{ zn++; const zx=x+6+p*(zw+4), an=aktiv&&aktiv===`${f.id}:${p}`;
          const zz=zs.zp&&zs.zp.find(q=>q.feldId===f.id&&(q.pos||0)===p), frei=zz&&!zsBelegt(zz);
          return `<rect x="${zx}" y="${y+66}" width="${zw}" height="62" rx="3" class="e${an?" an":""}${frei?" frei":""}"/><rect x="${zx+4}" y="${y+74}" width="${zw-8}" height="10" rx="1" class="d"/>${T(zx+zw/2,y+112,"Z"+zn)}`; }).join("")
        +`<rect x="${x+4}" y="${y+132}" width="${W-8}" height="40" rx="3" class="n"/>${T(x+W/2,y+156,"NAR","k")}`; }
    else if(f.typ==="v"){ const r=Math.max(1,Math.min(zsReihenFeld(zs,f,reihen),9)), apz=zs.apz&&zs.apz.feldId===f.id?zs.apz.lage:"", oben=apz==="oben", top=y+(oben?50:6), hh=H-8-(apz?46:0);
      inn=Array.from({length:r},(_,k)=>`<rect x="${x+8}" y="${(top+4+k*(hh/r)).toFixed(1)}" width="${W-16}" height="${Math.max(4,Math.min(14,hh/r-6)).toFixed(1)}" rx="2" class="e"/>`).join("")
        +(apz?`<rect x="${x+4}" y="${oben?y+4:y+H-46}" width="${W-8}" height="42" rx="3" class="a"/>${T(x+W/2,(oben?y+4:y+H-46)+26,"APZ")}`:""); }
    else { const apz=zs.apz&&zs.apz.feldId===f.id?zs.apz.lage:"", oben=apz==="oben";
      const t0=y+(oben?50:6), t1=y+H-(apz&&!oben?50:6), hh=t1-t0;
      inn=Array.from({length:Math.floor(hh/9)},(_,k)=>Array.from({length:6},(_,j)=>`<circle cx="${x+11+j*10}" cy="${(t0+5+k*9).toFixed(1)}" r="1.2" class="p"/>`).join("")).join("")
        +`<rect x="${x+6}" y="${t0+4}" width="${W-12}" height="13" rx="2" class="e"/>${[0,1,2,3,4,5].map(j=>`<rect x="${x+10+j*9.2}" y="${t0+8}" width="6" height="5" rx="1" class="d2"/>`).join("")}`
        +`<rect x="${x+10}" y="${t0+26}" width="${W-20}" height="${Math.min(30,hh*0.2).toFixed(1)}" rx="5" class="e"/><path d="M${x+18} ${t0+26}v-6M${x+W-18} ${t0+26}v-6" class="l"/>${[0,1,2].map(j=>`<circle cx="${x+20+j*7}" cy="${t0+26+Math.min(30,hh*0.2)-7}" r="1.8" class="led"/>`).join("")}`
        +`<rect x="${x+10}" y="${(t0+26+Math.min(30,hh*0.2)+10).toFixed(1)}" width="${W-20}" height="12" rx="3" class="e"/>${[0,1,2,3,4].map(j=>`<rect x="${x+14+j*9}" y="${(t0+26+Math.min(30,hh*0.2)+14).toFixed(1)}" width="5" height="4" rx="1" class="d2"/>`).join("")}`
        +`<rect x="${x+8}" y="${(t1-22).toFixed(1)}" width="${W-16}" height="16" rx="4" class="e"/>${[0,1,2].map(j=>`<circle cx="${x+20+j*16}" cy="${(t1-14).toFixed(1)}" r="4.5" class="d2"/>`).join("")}`
        +(apz?`<rect x="${x+4}" y="${oben?y+4:y+H-46}" width="${W-8}" height="42" rx="3" class="a"/>${T(x+W/2,(oben?y+4:y+H-46)+26,"APZ")}`:""); }
    const gw=i===selFeld; return `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="6" class="f${gw?" sel":""}"/>${inn}${gw&&!klein?`<rect x="${x+4}" y="${y+H+3}" width="${W-8}" height="18" rx="9" class="lp"/>`:""}${T(x+W/2,y+H+16,ZS_TYP_KURZ[f.typ],gw?"u on":"u")}`; };
  return `<svg class="zs-svg${klein?" klein":""}" viewBox="0 0 ${w} ${klein?H+8:H+24}" style="--n:${F.length};max-width:${F.length*(klein?28:104)}px" aria-hidden="true">${F.map(feld).join("")}</svg>`; }

/* ---- Bedarf → Vorschlag (wie ein Zählerschrank-Konfigurator: erst fragen, was dran soll, dann alles ableiten) ---- */
const ZS_HERST=[["hager","Hager","univers Z"],["sj","ABB","Striebel & John"],["abn","ABN",""],["andere","Anderer / weiß nicht",""]];
const ZS_GERHERST=[["Hager","Hager",""],["Schneider Electric","Schneider Electric",""],["ABB","ABB",""],["","Gemischt / egal","alle Hersteller zeigen"]];
const zsHerstText=k=>{ const h=ZS_HERST.find(x=>x[0]===k); return h&&k!=="andere"?[h[1],h[2]].filter(Boolean).join(" "):""; };
const ZS_BEDARF=[["hh","Wohnungen / Haushalte","je Wohnung ein Zähler"],["allg","Allgemeinstrom","Treppenhaus, Keller, Außenlicht"],["gew","Gewerbe",""],
  ["wp","Wärmepumpe mit eigenem Zähler",""],["wb","Wallbox mit eigenem Zähler",""],["pv","PV mit eigenem Zähler","sonst Zweirichtungszähler am Haushalt"],["res","Reserveplätze","Platz für später, ohne Zähler"]];
const ZS_BEDARF_STEUER=[["wpH","Wärmepumpe","ohne eigenen Zähler, steuerbar nach §14a"],["wbH","Wallbox","ohne eigenen Zähler, steuerbar nach §14a"]];
const ZS_BEDARF_FELD=[["vf","Verteilerfelder",""],["mm","Multimediafelder",""]];
const zsBedarfSteuer=b=>!!b.steuer||(+b.wpH||0)+(+b.wbH||0)>0;
const zsBedarfStd=()=>({hh:1,allg:0,gew:0,wp:0,wb:0,pv:0,res:0,wpH:0,wbH:0,vf:1,mm:0});
const zsBedarfZp=b=>["hh","allg","gew","wp","wb","pv","res"].reduce((a,k)=>a+(+b[k]||0),0);
/* PLZ → Netzbetreiber (51588 Nümbrecht = Gemeindewerke Nümbrecht GWN, angenommen fürs ganze PLZ-Gebiet; Oberberg sonst: RheinNetz betreibt Waldbröl seit 01.01.2026, Morsbach und Reichshof seit 2017 und die AggerEnergie-Netze) */
const ZS_PLZ_NB={"51588":"gwn","51545":"rheinnetz","51597":"rheinnetz","51580":"rheinnetz","51643":"rheinnetz","51645":"rheinnetz","51647":"rheinnetz","51674":"rheinnetz","51702":"rheinnetz","51766":"rheinnetz","51709":"rheinnetz","51491":"rheinnetz"};
function zsAusBedarf(b,alt){ const N=Math.max(1,zsBedarfZp(b)), felder=[], zp=[];
  for(let n=N;n>0;n-=2) felder.push({id:uid(),typ:"z",n:n>=2?2:1});
  for(let i=0;i<Math.max(1,+b.vf||1);i++) felder.push({id:uid(),typ:"v"});
  for(let i=0;i<(+b.mm||0);i++) felder.push({id:uid(),typ:"m"});
  const zs={felder,apz:{feldId:felder.find(f=>f.typ==="v").id,lage:"unten"},zp:[],hoehe:alt&&alt.hoehe!=null?alt.hoehe:1100,nb:alt&&alt.nb,hersteller:alt&&alt.hersteller,steuerbar:zsBedarfSteuer(b),bedarf:{...b}};
  zsZpAusBedarf(zs,b); return zs; }
/* Zählerplätze in Feldreihenfolge mit dem Bedarf belegen: Wohnungen, Allgemein, Gewerbe, WP, Wallbox, PV, dann frei */
function zsBedarfListe(b){ const L=[], hh=+b.hh||0;
  for(let i=0;i<hh;i++) L.push(["haushalt",hh>1?`Wohnung ${i+1}`:""]);
  [["allg","allgemein"],["gew","gewerbe"],["wp","wp"],["wb","wallbox"],["pv","pv"]].forEach(([k,z])=>{ for(let i=0;i<(+b[k]||0);i++) L.push([z,""]); });
  return L; }
function zsZpAusBedarf(zs,b){ const liste=zsBedarfListe(b); let k=0; zs.zp=[];
  zs.felder.filter(f=>f.typ==="z").forEach(f=>{ for(let p=0;p<f.n;p++){ const [zw,bez]=liste[k++]||["frei",""]; zs.zp.push({id:uid(),feldId:f.id,pos:p,zweck:zw,art:zsArtStd(zs),sls:zw==="frei"?"":"E35",nr:"",bez}); } }); }
/* ---- Schrank-Katalog: Komplettschränke je Hersteller mit Foto; ein Modell legt Felder, Höhe und APZ fest ---- */
const ZS_MODELLE=[
  /* ABB / Striebel & John – BKE-I-Komplettschränke 1100 mm (Recherche 30.10.2026; Aufbau aus den Herstellerzeichnungen: R = Reserveplatz, APZ unten rechts; Schränke mit TSG-Feld bewusst weggelassen – Steuerung läuft heute über RfZ und APZ) */
  {h:"sj",hnr:"BA27CB",name:"Komplettschrank A27 1 Zähler + 1 Reserve, 1V5 A2",hoehe:1100,breite:550,felder:[{typ:"z",n:2},{typ:"v",reihen:5,apz:"unten"}],bild:"https://emax24.b-cdn.net/media/image/21/dd/7a/Striebel-John-Komplettschrank-BA27CB-AP-BKE-I-A27.jpg"},
  {h:"sj",hnr:"BA27FM",name:"Komplettschrank A27 2Z 1V5 A2",hoehe:1100,breite:550,felder:[{typ:"z",n:2},{typ:"v",reihen:5,apz:"unten"}],bild:"https://asset.re-in.de/isa/160267/c1/-/de/RIB_0017485956PI11039043/Striebel-John-Komplettschrank-BA27FM.webp?x=500&y=500&ex=500&ey=500&align=center&format=WEBP&quality=90"},
  {h:"sj",hnr:"BA27CML",name:"Komplettschrank A27 2Z 1V5 A2 mit Überspannungsschutz",hoehe:1100,breite:550,felder:[{typ:"z",n:2},{typ:"v",reihen:5,apz:"unten"}],bild:"https://asset.re-in.de/isa/160267/c1/-/de/RIB_0016503957PI03554881/Striebel-John-Komplettschrank-BA27CML.webp?x=500&y=500&ex=500&ey=500&align=center&format=WEBP&quality=90"},
  {h:"sj",hnr:"BA37FG",name:"Komplettschrank A37 2 Zähler + 2 Reserve, 1V5 A2",hoehe:1100,breite:800,felder:[{typ:"z",n:2},{typ:"z",n:2},{typ:"v",reihen:5,apz:"unten"}],bild:"https://asset.re-in.de/isa/160267/c1/-/de/RIB_0017485713PI11014055/Striebel-John-Komplettschrank-BA37FG.webp?x=500&y=500&ex=500&ey=500&align=center&format=WEBP&quality=90"},
  /* ABN – eHZ-Komplettschränke ABNRS…E… 1100 mm (Reserveplätze zählen als Zählerplatz; APZ-Lage nicht angegeben, „unten“ angenommen) */
  {h:"abn",hnr:"ABNRS207E0011",name:"Zählerschrank 1Z 1R 1V 1APZ HLAK",hoehe:1100,breite:550,felder:[{typ:"z",n:2},{typ:"v",reihen:5,apz:"unten"}],bild:"https://www.elektro4000.de/images/product_images/info_images/ABN-ZA-EUR-hlerschrank-ABNRS207E0011-1899860_0.webp"},
  {h:"abn",hnr:"ABNRS207E0012",name:"Zählerschrank 2Z 1V 1APZ HLAK",hoehe:1100,breite:550,felder:[{typ:"z",n:2},{typ:"v",reihen:5,apz:"unten"}],bild:"https://www.elektro4000.de/images/product_images/info_images/ABN-ZA-EUR-hlerschrank-ABNRS207E0012-1899861_0.webp"},
  {h:"abn",hnr:"ABNRS307E0012",name:"Zählerschrank 2Z 2R 1V 1APZ HLAK",hoehe:1100,breite:800,felder:[{typ:"z",n:2},{typ:"z",n:2},{typ:"v",reihen:5,apz:"unten"}],bild:"https://www.elektroland24.de/media/fb/b8/30/1742896340/8e840292de7b14da730f3091d831baba89890729.jpeg?ts=1771017218"},
  {h:"abn",hnr:"ABNRS307E0022",name:"Zählerschrank 2Z 2R 1V 1APZ mit sperrbarem Hauptschalter",hoehe:1100,breite:800,felder:[{typ:"z",n:2},{typ:"z",n:2},{typ:"v",reihen:5,apz:"unten"}],bild:"https://www.elektroland24.de/media/fb/d3/d9/1742896348/61276b2d3dba84c1d2a58db2ec02392733bcd9d4.jpeg?ts=1771017218"},
  {h:"abn",hnr:"ABNRS307E0131",name:"Zählerschrank 1Z 1R 1V 1APZ mit Multimedia",hoehe:1100,breite:800,felder:[{typ:"z",n:2},{typ:"m"},{typ:"v",reihen:5,apz:"unten"}],bild:"https://www.smartgoods.de/abn-zaehlerschrank-ehz-1z-1r-1v-1apz-hlak-okk-media.1056750_highres.webp"},
  /* Hager univers Z – Komplettschränke eHZ 1100 mm; 3–4 Zähler und 1400 mm gibt es nur als Zusammenstellung Leerschrank + Komplettfeld + Verteilerfeld (Recherche 30.10.2026) */
  /* Leergehäuse univers (Max 25.11.2026, Bestandsschrank): Felder wie verbaut – hier Zählerfeld links, Verteilerfeld rechts mit APZ unten */
  {h:"hager",hnr:"FP72TN2",name:"Schrank univers 2-feldig, leer – eigener Ausbau",hoehe:1100,breite:550,leer:true,felder:[{typ:"z",n:1},{typ:"v",reihen:5,apz:"unten"}],bild:"https://assets.hager.com/step-content/P/HA_16208757/11/std.lang.all/FP72TN2.webp"},
  /* Altschrank 950 mm (Foto Dreschhalle, 17.12.2026): Verteiler links, Zähler rechts; nur bei Bestand wählbar. Innenausbau ab Werk unterschiedlich – Abschnitte danach anpassbar */
  {h:"hager",hnr:"ZP22S",alt:true,name:"Altschrank univers Z 950 mm, Zähler rechts",hoehe:950,breite:550,felder:[{typ:"v",reihen:3,ab:[{t:"r",h:450},{t:"l",h:300},{t:"a",h:150}]},{typ:"z",n:1,ab:[{t:"r",h:150},{t:"z",h:450,n:1},{t:"a",h:300,txt:"Anschlussraum"}]}],bild:""},
  {h:"hager",hnr:"ZB32SEF15",name:"Komplettschrank 1 ZP, APZ, VT5, 2-feldig",hoehe:1100,breite:550,felder:[{typ:"z",n:1},{typ:"v",reihen:5,apz:"unten"}],bild:"https://www.zaehlerschrank24.de/pub/media/catalog/product/cache/e5e5f169cf45d7fe32369499586660c4/z/b/zb32sef15.jpg"},
  {h:"hager",hnr:"ZB32ET215W1",name:"Komplettschrank 1 ZP, APZ, VT5, 2-feldig",hoehe:1100,breite:550,felder:[{typ:"z",n:1},{typ:"v",reihen:5,apz:"unten"}],bild:"https://emax24.b-cdn.net/media/image/60/5e/d3/Hager-Komplettschrank-ZB32ET215W1-1ZP-BKE-I-APZ.jpg"},
  {h:"hager",hnr:"ZB32SET25LK",name:"Komplettschrank 2 ZP in einem Feld, APZ, VT5",hoehe:1100,breite:550,felder:[{typ:"z",n:2},{typ:"v",reihen:5,apz:"unten"}],bild:""},
  {h:"hager",hnr:"ZB33SET25LK",name:"Komplettschrank 2 ZP, APZ, VT5, 3-feldig",hoehe:1100,breite:800,felder:[{typ:"z",n:1},{typ:"z",n:1},{typ:"v",reihen:5,apz:"unten"}],bild:"https://www.zaehlerschrank24.de/pub/media/catalog/product/cache/e5e5f169cf45d7fe32369499586660c4/z/b/zb33set25lk.jpg"},
  {h:"hager",hnr:"ZB33ET225W1",name:"Komplettschrank 2 ZP + 2 Leerplätze, APZ, VT5, 3-feldig",hoehe:1100,breite:800,felder:[{typ:"z",n:2},{typ:"z",n:2},{typ:"v",reihen:5,apz:"unten"}],bild:"https://www.zaehlerschrank24.de/pub/media/catalog/product/cache/e5e5f169cf45d7fe32369499586660c4/z/b/zb33et225w1.jpg"},
  {h:"hager",hnr:"ZB33S + ZK3EH24 + ZU37VT5APZ2",name:"Leerschrank 3-feldig + Komplettfeld 4 ZP + Verteilerfeld 5-reihig mit APZ",hoehe:1100,breite:800,felder:[{typ:"z",n:2},{typ:"z",n:2},{typ:"v",reihen:5,apz:"unten"}],bild:"https://assets.hager.com/step-content/P/HA_86078509/11/std.lang.all/ZB33S00.webp"},
  {h:"hager",hnr:"ZB34APZ2 + ZH3EH22",name:"Systemschrank 4-feldig mit Multimedia + Komplettfeld 2 ZP",hoehe:1100,breite:1050,felder:[{typ:"z",n:2},{typ:"m"},{typ:"m"},{typ:"v",reihen:5,apz:"unten"}],bild:""},
  {h:"hager",hnr:"ZB53S + ZK5EH24 + ZU59VT7APZ2",name:"Leerschrank 1400 mm + Komplettfeld 4 ZP + Verteilerfeld 7-reihig mit APZ",hoehe:1400,breite:800,felder:[{typ:"z",n:2},{typ:"z",n:2},{typ:"v",reihen:7,apz:"unten"}],bild:"https://assets.hager.com/step-content/P/HA_86078552/11/std.lang.all/ZB53S00.webp"}];
const zsModPlaetze=m=>m.felder.filter(f=>f.typ==="z").reduce((a,f)=>a+(f.n||1),0);
const zsModText=m=>[`${zsModPlaetze(m)} ${m.leer||m.alt?"Zählerplatz":"eHZ"}`,...m.felder.filter(f=>f.typ==="v").map(f=>`Verteiler${f.reihen?" "+f.reihen+"-reihig":""}${f.apz?" mit APZ":""}`),m.felder.some(f=>f.typ==="m")?"Multimedia":"",m.hoehe?m.hoehe+" mm":""].filter(Boolean).join(" · ");
function zsAusModell(m,b,alt){ const felder=m.felder.map(x=>x.ab?{id:uid(),typ:x.typ,...(x.typ==="z"?{n:x.n===2?2:1}:{}),ab:x.ab.map(y=>({...y}))}:x.typ==="z"?{id:uid(),typ:"z",n:x.n===2?2:1}:x.typ==="v"?{id:uid(),typ:"v",...(x.reihen?{reihen:x.reihen}:{})}:{id:uid(),typ:x.typ==="t"?"t":"m"});
  if(!felder.some(f=>f.typ==="v")) felder.push({id:uid(),typ:"v"});
  const ai=m.felder.findIndex(x=>x.typ==="v"&&x.apz), af=ai>=0?felder[ai]:felder.find(f=>f.typ==="v");
  const zs={felder,apz:{feldId:af.id,lage:ai>=0?m.felder[ai].apz:"unten"},zp:[],hoehe:m.hoehe||1100,nb:alt&&alt.nb,hersteller:m.h,steuerbar:zsBedarfSteuer(b),bedarf:{...b},modell:{h:m.h,hnr:m.hnr,name:m.name,bild:m.bild||""}};
  zsZpAusBedarf(zs,b); if(m.alt){ zs.apz=null; zs.uss="keiner"; zs.einspeis=false; zs.zp.forEach(z=>{ z.art="3pkt"; z.sls=z.sls?"keiner":""; }); zsAbgleich(zs); } return zs; }
const zsModAnz=(m,t)=>m.felder.filter(f=>f.typ===t).length;
/* Kachel für ein Schrankmodell: Produktfoto groß (Max 25.11.2026: keine Lupe, keine Mini-Skizze – Foto antippen = Vorschau mit Foto und Feldaufteilung, Text antippen = auswählen) */
function zsModKarte(m,zsB,b,act,an){ const foto=m.bild?(typeof bildLokal==="function"?bildLokal(m.bild):m.bild):"", sk=zsSvg(zsAusModell(m,b,zsB),0,true);
  return `<button type="button" class="aw-g zs-mod" data-act="${act}" data-v="${esc(m.hnr)}"${an?' aria-pressed="true"':""}><span class="aw-gb zs-mod-svg">${foto?`<img class="zs-mod-gross" src="${esc(foto)}" alt="" loading="lazy" onerror="this.nextElementSibling.hidden=false;this.remove()"><span class="zs-mod-skizze" hidden>${sk}</span>`:sk}</span><b>${esc(m.name)}</b><small>${esc(zsModText(m))}</small><small class="zs-mod-nr">${esc(zsHerstText(m.h).split(" ")[0])} ${esc(m.hnr)}</small></button>`; }
function zsModellFenster(d){ const b=d.bedarf, need=Math.max(1,zsBedarfZp(b)), vf=Math.max(1,+b.vf||1), mm=+b.mm||0, A=ZS_MODELLE.filter(m=>m.h===d.hersteller&&!m.alt);
  const ueber=m=>(zsModPlaetze(m)-need)+(zsModAnz(m,"v")-vf)*2+(zsModAnz(m,"m")-mm)*2;
  const passt=A.filter(m=>zsModPlaetze(m)>=need&&zsModAnz(m,"v")>=vf&&zsModAnz(m,"m")>=mm).sort((a,c)=>ueber(a)-ueber(c)||(a.hoehe||0)-(c.hoehe||0)||(a.breite||0)-(c.breite||0));
  const genau=passt.filter(m=>zsModPlaetze(m)===need&&zsModAnz(m,"v")===vf&&zsModAnz(m,"m")===mm), groesser=passt.filter(m=>!genau.includes(m));
  const was=zsBedarfSumText(b).split(" · ").filter(x=>!/Zählerfeld/.test(x)).join(", ");
  const karte=m=>zsModKarte(m,d.zs,b,"awModell",d.zs&&d.zs.modell&&d.zs.modell.hnr===m.hnr);
  /* Immer zuerst: Schrank aus Leergehäuse und Feldern, genau nach Bedarf – wie im Konfigurator von zaehlerschrank24.de */
  const eig=zsAusBedarf(b,null), gg=zsGeo(eig), ft=eig.felder.map(f=>ZS_TYP_KURZ[f.typ]).join(" · ");
  const frei=`<button type="button" class="aw-g zs-mod" data-act="awModell" data-v=""${d.ohneModell?' aria-pressed="true"':""}><span class="aw-gb zs-mod-svg">${zsSvg(eig,0,true)}</span><b>Aus Feldern zusammengestellt</b><small>${gg.schr.map(c=>c.B).join(" + ")} × ${gg.H} mm${gg.schr.length>1?` · ${gg.schr.length} Schränke`:""}</small><small class="zs-mod-nr">${esc(ft)}</small></button>`;
  return {frage:"Welcher Schrank?",hinweis:`Für ${was}. Antippen übernimmt Felder, Höhe und APZ.`,
    inhalt:`<div class="aw-lbl">Passt genau</div><div class="aw-grid">${frei}${genau.map(karte).join("")}</div>
      ${groesser.length?`<div class="aw-lbl">Fertige Modelle · größer</div><div class="aw-grid">${groesser.map(karte).join("")}</div>`:""}`}; }
/* Bestand im Assistenten: alle Modelle des Herstellers (ohne Bedarf), dazu „weiß nicht / eigener Aufbau“ – dann folgen die Felder */
function zsModellFensterBestand(d){ const A=ZS_MODELLE.filter(m=>m.h===d.hersteller), b=d.bedarf||zsBedarfStd(), cur=d.zs&&d.zs.modell&&d.zs.modell.hnr;
  const karte=m=>zsModKarte(m,d.zs,b,"awModell",cur===m.hnr);
  return {frage:"Welcher Schrank hängt da?",hinweis:"Steht meist innen auf dem Typenschild. Antippen übernimmt Felder, Höhe und APZ.",
    inhalt:`<div class="aw-grid">${A.map(karte).join("")}</div>
      <div class="aw-lbl">Nicht dabei</div><div class="aw-liste">${awKachel("awModell","","","Weiß nicht / eigener Aufbau","Felder im nächsten Schritt selbst angeben",d.ohneModell)}</div>`}; }
/* Schrank wechseln: Hersteller wählen, Modell antippen – Zählerplätze (Zweck, Art, SLS, Nummer), Bestand, HAK, NB, Geräte bleiben, Felder kommen vom Modell */
function zsWechselFenster(zs){ const h=AW.mh||zs.hersteller||(zs.modell&&zs.modell.h)||"hager", A=ZS_MODELLE.filter(m=>m.h===h&&(!m.alt||zs.bestand)), cur=zs.modell&&zs.modell.hnr;
  const karte=m=>zsModKarte(m,zs,zs.bedarf||zsBedarfStd(),"zsModW",cur===m.hnr);
  return {frage:"Welcher Schrank?",hinweis:"Antippen übernimmt Felder, Höhe und APZ des Modells. Zählerplätze, Bestand, HAK und Netzbetreiber bleiben.",
    inhalt:`<div class="knx-seg zs-hseg">${ZS_HERST.filter(x=>x[0]!=="andere").map(([k,t])=>`<button type="button" data-act="zsModH" data-v="${k}" aria-pressed="${h===k}">${esc(t)}</button>`).join("")}</div>
      <div class="aw-grid" style="margin-top:12px"><button type="button" class="aw-g zs-mod" data-act="zsModW" data-v=""${cur?"":' aria-pressed="true"'}><span class="aw-gb zs-mod-svg">${zsSvg(zs,0,true)}</span><b>Kein Komplettschrank</b><small>Felder bleiben wie sie sind – eigener Aufbau oder unbekannt</small></button>${A.map(karte).join("")}</div>`}; }
function zsModellAnwenden(alt,m){ if(!m){ const zs=zsKopie(alt); delete zs.modell; return zs; }
  const zs=zsAusModell(m,alt.bedarf||zsBedarfStd(),alt), zF=f=>f.typ==="z";
  zs.zp.forEach((z,i)=>{ const o=alt.zp[i]; if(o) (m.alt?["zweck","nr","bez","vs"]:["zweck","art","sls","slsH","nr","bez"]).forEach(k=>{ if(o[k]!==undefined) z[k]=o[k]; }); });
  ["bestand","baujahr","arbeiten","arbeitenText","hak","nb","hs","uss","hlak","einspeis","steuerbar"].filter(k=>!(m.alt&&(k==="uss"||k==="einspeis"))).forEach(k=>{ if(alt[k]!==undefined) zs[k]=alt[k]; });
  /* Bestückung hängt an Feld-IDs: Zählerfelder der Reihe nach übertragen, APZ und Schrank wie gehabt */
  if(alt.best){ const aZ=alt.felder.filter(zF), nZ=zs.felder.filter(zF); zs.best={}; Object.entries(alt.best).forEach(([w,v])=>{ const i=aZ.findIndex(f=>f.id===w); const nw=i>=0?(nZ[i]||{}).id:w; if(nw) zs.best[nw]=v; }); }
  return zsAbgleich(zs); }
function zsBedarfFenster(b){ const st=(k,t,u)=>`<div class="zs-st"><span class="zs-stt"><b>${esc(t)}</b>${u?`<small>${esc(u)}</small>`:""}</span><button type="button" class="zs-stb" data-act="awBed" data-k="${k}" data-d="-1" aria-label="weniger">−</button><span class="zs-stn" id="awBed_${k}">${+b[k]||0}</span><button type="button" class="zs-stb" data-act="awBed" data-k="${k}" data-d="1" aria-label="mehr">+</button></div>`;
  return {frage:"Was soll dran?",hinweis:"Daraus stellt die App den Schrank zusammen – Felder, Höhe, APZ und Zählerplätze.",
    inhalt:`<div class="zs-vs zs-bed"><div class="zs-bild" id="awBedBild">${zsSvg(zsAusBedarf(b,null),0)}</div><div class="zs-vs-r">
      <div class="aw-lbl">Zählerplätze</div><div class="zs-sts">${ZS_BEDARF.map(([k,t,u])=>st(k,t,u)).join("")}</div>
      <div class="aw-lbl">Am Haushaltszähler</div><div class="zs-sts">${ZS_BEDARF_STEUER.map(([k,t,u])=>st(k,t,u)).join("")}</div>
      <div class="aw-lbl">Weitere Felder</div><div class="zs-sts">${ZS_BEDARF_FELD.map(([k,t,u])=>st(k,t,u)).join("")}</div></div></div>`,
    fuss:`<span class="aw-fuss-info zs-sum" id="awBedSum">${zsBedarfSumHtml(b)}</span><button type="button" class="btn-filled" data-act="awNeuWeiter">Weiter</button>`}; }
const zsMz=(n,e,m)=>`${n} ${n===1?e:m}`;
const zsBedarfSumText=b=>{ const n=Math.max(1,zsBedarfZp(b)), vf=Math.max(1,+b.vf||1), mm=+b.mm||0;
  return [zsMz(n,"Zählerplatz","Zählerplätze"),zsMz(Math.ceil(n/2),"Zählerfeld","Zählerfelder"),zsMz(vf,"Verteilerfeld","Verteilerfelder"),mm?zsMz(mm,"Multimediafeld","Multimediafelder"):""].filter(Boolean).join(" · "); };
/* Fuß: kleine Vorschau des Schranks plus Zusammenfassung – ändert sich mit jedem Plus/Minus */
const zsBedarfSumHtml=b=>`${zsSvg(zsAusBedarf(b,null),0,true)}<span>${esc(zsBedarfSumText(b))}</span>`;
function zsVorschlagFenster(d,ortPlz){ const zs=d.zs, nb=zs.nb, R=(k,t,u)=>`<button type="button" class="zs-zp" data-act="awSub" data-v="${k}"><span class="zs-zt"><b>${esc(t)}</b><small>${esc(u)}</small></span>${icon("chev")}</button>`;
  const nZ=zs.zp.filter(zsBelegt).length, nF=zs.zp.length-nZ, vf=zs.felder.filter(f=>f.typ==="v");
  return {frage:"Vorschlag",hinweis:"Aus deinen Angaben abgeleitet. Antippen zum Ändern – sonst „Passt so“.",
    inhalt:`<div class="zs-vs"><div class="zs-bild">${zsKlick(zs,0,null,{feld:()=>'data-act="awSub" data-v="felder"',zp:()=>'data-act="awSub" data-v="bedarf"',apz:()=>'data-act="awSub" data-v="apz"'})}</div><div class="zs-zps">
      ${R("modell","Schrank",zs.modell?`${zsHerstText(zs.modell.h).split(" ")[0]} ${zs.modell.hnr} · ${zs.modell.name}`:"ohne Modell – aus den Angaben")}
      ${R("bedarf","Zählerplätze",`${nZ} Zähler${nF?` + ${nF} frei`:""} · ${zs.felder.filter(f=>f.typ==="z").length} Zählerfeld${zs.felder.filter(f=>f.typ==="z").length===1?"":"er"} · eHZ (BKE-I)`)}
      ${R("felder","Felder",zs.felder.map(f=>ZS_TYP_KURZ[f.typ]).join(" · "))}
      ${R("hoehe","Schrankhöhe",+zs.hoehe?`${zs.hoehe} mm · ${vf.map(f=>zsReihenFeld(zs,f,0)+"-reihig").join(" + ")} · ${zsReihenSumme(zs,0)*12} TE`:"selbst angeben")}
      ${R("apz","APZ",zs.apz?zsApzText(zs):"kein APZ")}
      ${R("hersteller","Hersteller",zsHerstText(zs.hersteller)||"nicht festgelegt")}
      ${R("geraete","Einbaugeräte",d.gerHerst||"gemischt")}
      ${R("montage","Montage",d.montage==="ap"?"Aufputz":"Unterputz")}
      ${R("name","Name",d.name||"HV")}
      ${R("netz","Netzform",(d.netz||"").split(" |")[0]||"nicht angegeben")}
      ${R("nb","Netzbetreiber",nb?`${zsTxt(ZS_NB,nb)}${d.nbAuto?` · aus PLZ ${ortPlz}`:""}`:"unbekannt – bitte wählen")}</div></div>`,
    fuss:`<span style="flex:1"></span><button type="button" class="btn-filled" data-act="awNeuWeiter">Passt so · anlegen</button>`}; }

/* ---- Fenster (liefern frage/inhalt/fuss für awRahmen) ---- */
function zsAufbauFenster(){ return {frage:"Wie ist der Schrank aufgebaut?",hinweis:"Vorlage antippen – Felder lassen sich danach ändern.",
  inhalt:`<div class="aw-liste">${ZS_VORL.map(([k,t,s,f])=>{ const zs={felder:f.map(zsFeldAus)}; zs.apz=(z=>z?{feldId:z.id,lage:"unten"}:null)(zs.felder.find(x=>x.typ==="v")); return awKachel("zsVorl",k,zsSvg(zs,4,true),t,s); }).join("")}${awKachel("zsVorl","eigen",awSvg("frei"),"Selbst zusammenstellen","Feld für Feld")}</div>`}; }
function zsEdSel(zs){ if(!AW) return 0; AW.feldSel=Math.max(0,Math.min(zs.felder.length-1,AW.feldSel||0)); return AW.feldSel; }
function zsEdBild(zs,reihen){ const n=zs.felder.length, sel=zsEdSel(zs);
  const g=zsGeo(zs), nb=n+(g.schr.length-1)*.3;
  return `<div class="zs-ed" style="width:min(100%,${Math.round(nb*124)}px);--n:${nb}" data-n="${n}"><div class="zs-ed-svg">${zsSvg(zs,reihen,false,null,sel)}</div>
    <div class="zs-ed-hit" style="inset:auto;padding:0;left:0;width:100%;top:${g.oben.toFixed(2)}%;height:${g.hoehe.toFixed(2)}%">${zs.felder.map((f,i)=>`<button type="button" data-zsfeld="${i}" aria-label="Feld ${i+1}" aria-pressed="${i===sel}" style="left:${g.felder[i].links.toFixed(2)}%;width:${g.felder[i].breite.toFixed(2)}%"></button>`).join("")}</div></div>`; }
/* Abschnitte eines frei aufgeteilten Feldes: Liste wie im Schrank von oben nach unten, am Griff ziehen zum Sortieren */
IC.zsGriff=IC.zsGriff||"M20 9H4v2h16V9zM4 15h16v-2H4v2z";
function zsAbEditor(zs,f,sel){ const H=zsAbInnen(zs), rest=H-zsAbSumme(f), plus=!!(AW&&AW.abPlus);
  const zeile=(x,i)=>{ const [,mi,ma]=ZS_AB[x.t], z=x.t==="z", fest=!z&&mi===ma, ab=z?x.n!==2:x.h<=mi, auf=z?x.n===2||zsAbZaehler(f)>1:x.h>=ma||rest<150;
    return `<div class="zs-ab" data-abi="${i}"><button type="button" class="zs-ab-g" data-abgriff="${i}" aria-label="Ziehen zum Verschieben">${icon("zsGriff")}</button><span class="zs-ab-t"><b>${esc(zsAbName(x))}</b><small>${x.h} mm</small></span>${x.t==="l"||x.t==="a"?`<input class="zs-ab-in" data-abtxt="${i}" value="${esc(x.txt||"")}" maxlength="24" placeholder="Beschriftung" aria-label="Beschriftung" autocomplete="off">`:""}
      ${x.t==="l"?`<button type="button" class="zs-ab-c" data-act="zsAbCee" data-i="${sel}" data-k="${i}" aria-pressed="${!!x.cee}">CEE</button>`:""}${fest?"":`<button type="button" class="zs-stb" data-act="zsAbGr" data-i="${sel}" data-k="${i}" data-d="-1" ${ab?"disabled":""} aria-label="kleiner">−</button><button type="button" class="zs-stb" data-act="zsAbGr" data-i="${sel}" data-k="${i}" data-d="1" ${auf?"disabled":""} aria-label="größer">+</button>`}<button type="button" class="zs-stb zs-ab-x" data-act="zsAbWeg" data-i="${sel}" data-k="${i}" aria-label="Abschnitt entfernen">${icon("close")}</button></div>`; };
  return `<div class="zs-abs" id="zsAbListe">${f.ab.map(zeile).join("")}</div>
    <div class="zs-ab-rest${rest?" offen":""}">${rest>0?`Noch ${rest} mm frei`:rest<0?`${-rest} mm zu viel – einen Abschnitt kleiner machen`:`${H} mm verteilt`}</div>
    <button type="button" class="aw-unbek zs-plus" data-act="zsAbPlus" aria-expanded="${plus}" ${rest<150?"disabled":""}>${icon("add")}Abschnitt hinzufügen</button>
    ${plus&&rest>=150?`<div class="zs-ab-neu">${Object.entries(ZS_AB).map(([t,[n,mi,,u]])=>`<button type="button" data-act="zsAbNeu" data-i="${sel}" data-v="${t}" ${rest<mi||t==="z"&&zsAbZaehler(f)>1?"disabled":""}><b>${esc(n)}</b><small>${esc(u)}</small></button>`).join("")}</div>`:""}`; }
document.addEventListener("input",e=>{ const b=e.target.closest&&e.target.closest("[data-abtxt]"), zs=b&&zsAkt(); if(!zs) return; const f=zs.felder[zsEdSel(zs)], x=f&&f.ab&&f.ab[+b.dataset.abtxt]; if(!x) return;
  const t=b.value.trim(); if(t) x.txt=t; else delete x.txt; const sv=document.querySelector("#zsEdB .zs-ed-svg"); if(sv) sv.innerHTML=zsSvg(zs,0,false,null,zsEdSel(zs)); });
let ZS_ABZUG=null;
document.addEventListener("pointerdown",e=>{ const g=e.target.closest&&e.target.closest("[data-abgriff]"), zs=g&&zsAkt(); if(!zs) return; const f=zs.felder[zsEdSel(zs)]; if(!f||!f.ab) return;
  const li=g.closest(".zs-abs"), el=g.closest(".zs-ab"); ZS_ABZUG={id:e.pointerId,zs,f,li,el}; el.classList.add("zieht"); try{ li.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); });
document.addEventListener("pointermove",e=>{ const Z=ZS_ABZUG; if(!Z||e.pointerId!==Z.id) return; const A=[...Z.li.children], i=A.indexOf(Z.el); let j=i;
  A.forEach((x,k)=>{ const q=x.getBoundingClientRect(), m=q.top+q.height/2; if(k<i&&e.clientY<m) j=Math.min(j,k); if(k>i&&e.clientY>m) j=Math.max(j,k); });
  if(j===i) return; const [x]=Z.f.ab.splice(i,1); Z.f.ab.splice(j,0,x); Z.li.insertBefore(Z.el,j>i?A[j].nextSibling:A[j]);
  const sv=document.querySelector("#zsEdB .zs-ed-svg"); if(sv) sv.innerHTML=zsSvg(Z.zs,0,false,null,zsEdSel(Z.zs)); });
function zsAbZugEnde(e){ const Z=ZS_ABZUG; if(!Z||e.pointerId!==Z.id) return; ZS_ABZUG=null; zsAbgleich(Z.zs); zsSchritteNeu(); zsEdNeu(); }
document.addEventListener("pointerup",zsAbZugEnde); document.addEventListener("pointercancel",zsAbZugEnde);
function zsEdKontrolle(zs){ const sel=zsEdSel(zs), f=zs.felder[sel]; if(!f) return "";
  return `<div class="zs-edk">${zs.felder.length>1?`<div class="zs-fwahl" role="group" aria-label="Feld wählen">${zs.felder.map((g,i)=>`<button type="button" data-act="zsFeldSel" data-i="${i}" aria-pressed="${i===sel}"><b>Feld ${i+1}</b><small>${esc(ZS_TYP_KURZ[g.typ]||"")}</small></button>`).join("")}</div>`:`<div class="zs-edk-t"><b>Feld ${sel+1}</b><small>${esc(ZS_TYP[f.typ]||"")}</small></div>`}
    <div class="zs-ftyp" role="group">${["z","v","m"].map(t=>`<button type="button" data-act="zsTyp" data-i="${sel}" data-v="${t}" aria-pressed="${!f.ab&&f.typ===t}">${ZS_TYP_KURZ[t]}</button>`).join("")}<button type="button" data-act="zsAbFrei" data-i="${sel}" aria-pressed="${!!f.ab}">Frei</button></div>
    ${f.ab?zsAbEditor(zs,f,sel):f.typ==="z"?`<div class="zs-ftyp" role="group">${[1,2].map(n=>`<button type="button" data-act="zsAnz" data-i="${sel}" data-v="${n}" aria-pressed="${(f.n||1)===n}">${n===1?"1 Zähler":"2 Zähler"}</button>`).join("")}</div>`:f.typ!=="t"?`<div class="zs-ftyp" role="group" aria-label="APZ">${[["","Kein APZ"],["oben","APZ oben"],["unten","APZ unten"]].map(([l,t])=>`<button type="button" data-act="zsApzF" data-i="${sel}" data-v="${l}" aria-pressed="${(zs.apz&&zs.apz.feldId===f.id?zs.apz.lage:"")===l}">${t}</button>`).join("")}</div>`:""}
    ${f.typ==="z"?`<div class="zs-ftyp" role="group" aria-label="Zählerart">${[["ehz","eHZ (Steckzähler)"],["3pkt","3-Punkt-Zähler"]].map(([k,t])=>`<button type="button" data-act="zsArtF" data-i="${sel}" data-v="${k}" aria-pressed="${zs.zp.some(z=>z.feldId===f.id)&&zs.zp.filter(z=>z.feldId===f.id).every(z=>(z.art||"ehz")===k)}">${t}</button>`).join("")}</div>`:""}
    <div class="zs-edk-a"><button type="button" class="btn-tonal" data-act="zsFeldZiehen" data-i="${sel}" data-d="-1" ${sel?"":"disabled"} aria-label="Nach links">${icon("back")}</button><button type="button" class="btn-tonal zs-rechts" data-act="zsFeldZiehen" data-i="${sel}" data-d="1" ${sel<zs.felder.length-1?"":"disabled"} aria-label="Nach rechts">${icon("back")}</button>
      <span style="flex:1"></span><button type="button" class="btn-tonal zs-weg" data-act="zsFeldWeg" data-i="${sel}" ${zs.felder.length<2?"disabled":""}>${icon("del")}Entfernen</button></div></div>`; }
function zsFelderFenster(zs,reihen,weiterAct,weiterTxt){ return {frage:"Welche Felder, von links nach rechts?",hinweis:"Feld antippen zum Ändern – ziehen zum Verschieben. „Frei“: Reihen, Zähler, Leerplatz und Abdeckung selbst übereinander setzen.",
  inhalt:`<div class="zs-vs"><div class="zs-bild zs-edb" id="zsEdB">${zsEdBild(zs,reihen)}</div><div class="zs-vs-r">
    <div id="zsEdK">${zsEdKontrolle(zs)}</div>
    <button type="button" class="aw-unbek zs-plus" data-act="zsFeldPlus">${icon("add")}Feld anhängen</button>
    <button type="button" class="aw-unbek zs-plus" data-act="zsSeiten">${icon("zsTausch")}Seiten tauschen</button>
    ${AW&&(AW.typ!=="neu"||AW.d.bestand)?`<div class="aw-lbl">Altschrank übernehmen</div><button type="button" class="zs-altv" data-act="zsAltVorl" data-v="ZP22S" aria-pressed="${!!zs.modell&&zs.modell.hnr==="ZP22S"}"><span class="zs-altv-b">${zsSvg(zsAusModell(ZS_MODELLE.find(m=>m.hnr==="ZP22S"),zsBedarfStd(),null),0,true)}</span><span class="zs-zt"><b>Hager ZP22S · Zähler rechts</b><small>Links 3 Reihen, Leerplatz, Abdeckung · rechts 1 Reihe, Zähler, Anschlussraum · 950 mm</small></span></button>`:""}
    <div class="aw-lbl">Schrankhöhe</div><div class="zs-ftyp zs-hoehe" role="group">${ZS_HOEHE.map(([h,t])=>`<button type="button" data-act="zsHoeheF" data-v="${h}" aria-pressed="${(+zs.hoehe||0)===h}">${h?t:"Andere"}</button>`).join("")}</div></div></div>`,
  fuss:`<span style="flex:1"></span><button type="button" class="btn-filled" data-act="${weiterAct}">${weiterTxt}</button>`}; }
/* Ziehen in der Zeichnung: Pointer-Events (Maus, Finger, Stift) – während des Ziehens wird live umsortiert */
IC.zsTausch=IC.zsTausch||"M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z";
let ZS_ZUG=null;
document.addEventListener("pointerdown",e=>{ const b=e.target.closest&&e.target.closest("[data-zsfeld]"); if(!b) return; const zs=zsAkt(); if(!zs) return;
  const hit=b.parentElement; ZS_ZUG={hit,start:e.clientX,i:+b.dataset.zsfeld,zieht:false,id:e.pointerId}; try{ hit.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); });
document.addEventListener("pointermove",e=>{ const Z=ZS_ZUG; if(!Z||e.pointerId!==Z.id) return; const zs=zsAkt(); if(!zs) return;
  if(!Z.zieht&&Math.abs(e.clientX-Z.start)<8) return; Z.zieht=true;
  const bs=[...Z.hit.querySelectorAll("[data-zsfeld]")], n=zs.felder.length; let ziel=Z.i, best=1e9; bs.forEach((x,k)=>{ const q=x.getBoundingClientRect(), d=Math.abs(e.clientX-(q.left+q.width/2)); if(d<best){ best=d; ziel=k; } }); ziel=Math.max(0,Math.min(n-1,ziel));
  if(ziel===Z.i) return; const [f]=zs.felder.splice(Z.i,1); zs.felder.splice(ziel,0,f); Z.i=ziel; AW.feldSel=ziel;
  const sv=Z.hit.parentElement.querySelector(".zs-ed-svg"); if(sv) sv.innerHTML=zsSvg(zs,AW.reihen||(AW.d&&AW.d.reihen),false,null,ziel);
  Z.hit.querySelectorAll("[data-zsfeld]").forEach((x,k)=>x.setAttribute("aria-pressed",k===ziel)); Z.hit.classList.add("zieht"); });
function zsZugEnde(e){ const Z=ZS_ZUG; if(!Z||e.pointerId!==Z.id) return; ZS_ZUG=null; const zs=zsAkt(); if(!zs) return;
  if(!Z.zieht) AW.feldSel=Z.i; else zsAbgleich(zs);
  zsEdNeu(); }
document.addEventListener("pointerup",zsZugEnde); document.addEventListener("pointercancel",zsZugEnde);
/* Nur Zeichnung und Bedienfeld neu – das Fenster scrollt nicht nach oben */
function zsEdNeu(){ const zs=zsAkt(); if(!zs) return; const B=document.getElementById("zsEdB"), K=document.getElementById("zsEdK"); if(!B||!K){ zsNeuZeichnen(); return; }
  B.innerHTML=zsEdBild(zs,AW.reihen||(AW.d&&AW.d.reihen)); K.innerHTML=zsEdKontrolle(zs); if(typeof zsWsBildNeu==="function") zsWsBildNeu(); }
function zsHoeheFenster(zs){ return {frage:"Wie hoch ist der Schrank?",hinweis:"Daraus ergibt sich, wie viele Reihen das Verteilerfeld hat – 12 TE je Reihe.",
  inhalt:`<div class="zs-vs"><div class="zs-bild">${zsSvg(zs,0)}</div><div class="zs-vs-r"><div class="aw-liste">${ZS_HOEHE.map(([h,t,u])=>awKachel("zsHoehe",h,"",t,u,+zs.hoehe===h&&zs.hoehe!=null)).join("")}</div></div></div>`}; }
function zsApzFenster(zs){ const fr=zs.felder.find(f=>f.ab&&f.ab.some(x=>x.t==="p")), O=zs.felder.filter(f=>!f.ab&&f.typ!=="z").flatMap(f=>["oben","unten"].map(l=>[f,l]));
  return {frage:"Wo sitzt der APZ?",hinweis:"Abschlusspunkt Zählerplatz: genau einmal im Schrank, ganz oben oder ganz unten im Verteiler- oder Multimediafeld.",
    inhalt:`<div class="zs-vs"><div class="zs-bild">${zsSvg(zs,0)}</div><div class="zs-vs-r"><div class="aw-liste">${O.map(([f,l])=>awKachel("zsApz",`${f.id}:${l}`,"",`${ZS_TYP[f.typ]} ${zsFeldNr(zs,f.id)} · ${l}`,"",zs.apz&&zs.apz.feldId===f.id&&zs.apz.lage===l)).join("")}
      ${fr?awKachel("zsApz",`${fr.id}:${zs.apz?zs.apz.lage:"unten"}`,"",`Feld ${zsFeldNr(zs,fr.id)} · Abschnitt APZ`,"Lage unter „Felder“ ändern",!!zs.apz&&zs.apz.feldId===fr.id):""}
      ${awKachel("zsApz","","","Kein APZ","Bestandsanlage – muss nicht nachgerüstet werden",!zs.apz)}</div></div></div>`}; }
function zsZpFenster(zs,i,weiterAct,weiterTxt){ const z=zs.zp[i]; if(!z) return null; const f=zs.felder.find(x=>x.id===z.feldId)||{};
  const gr=(lbl,act,L,cur)=>`<div class="aw-lbl">${lbl}</div><div class="aw-wahl">${L.map(([k,t])=>`<button type="button" data-act="${act}" data-v="${k}" aria-pressed="${cur===k}">${esc(t)}</button>`).join("")}</div>`;
  return {frage:`Zähler ${i+1}`,hinweis:`Zählerfeld ${zsFeldNr(zs,z.feldId)} von links${f.n===2?(z.pos?", rechter Platz":", linker Platz"):""}`,
    inhalt:`<div class="zs-vs"><div class="zs-bild">${zsSvg(zs,4,false,`${z.feldId}:${z.pos||0}`)}</div><div class="zs-vs-r">${gr("Wofür","zsZweck",ZS_ZWECK,z.zweck)}
      ${zsBelegt(z)?`${gr("Zählerart","zsArt",ZS_ART,z.art)}${gr("SLS im NAR","zsSls",ZS_SLS,z.sls)}
      ${z.sls&&z.sls!=="keiner"?gr("SLS-Hersteller","zsSlsH",ZS_SLS_HERST,zsSlsH(zs,z))+`<p class="aw-hinweis zs-geraet">${esc((zsSlsGeraet(zs,z)||{}).name||"")} · ${esc((zsSlsGeraet(zs,z)||{}).nr||"")}</p>`:
        gr("Vorsicherung über dem Zähler","zsVs",ZS_VS,z.vs?"D02":"")+(z.vs?gr("Nennstrom NEOZED","zsVsA",ZS_VS_A,String(z.vs.a||"")):"")}
      <div class="aw-lbl">Überspannungsschutz · einmal im Schrank</div><div class="aw-liste zs-uss">${ZS_USS.map(([k,t,u])=>awKachel("zsUss",k,zsUssDaumen(k),t,u,(zs.uss||zsUssStd(zs))===k)).join("")}</div>
      ${ZS_BEST.find(x=>x.k==="hs").p(zs)||zsBestHat(zs,z.feldId,"hs")?`<div class="aw-lbl">Hauptschalter · je Zähler</div><div class="aw-liste zs-uss">${ZS_HS.map(([k,t,u])=>awKachel("zsHs",k,zsUssDaumen(k),t,u,(zs.hs||zsHsStd(zs))===k)).join("")}</div>`:""}
      <div class="aw-lbl">Hauptleitungsabzweigklemme · je Zählerfeld</div><div class="aw-liste zs-uss">${ZS_HLAK.map(([k,t,u])=>awKachel("zsHlak",k,zsUssDaumen(k),t,u,zsBestHat(zs,z.feldId,"hlak")?(zs.hlak||zsHlakStd())===k:k==="keiner")).join("")}</div>
      <div class="aw-lbl">Einspeisung · Hausanschlusskabel</div><div class="aw-wahl">${[["ja","Einspeiseadapter"],["nein","Ohne Adapter"]].map(([k,t])=>`<button type="button" data-act="zsEinsp" data-v="${k}" aria-pressed="${(zs.einspeis===false?"nein":"ja")===k}">${t}</button>`).join("")}</div>
      <div class="fg1 aw-eigen">${tf("zsBez","Bezeichnung (optional)",z.bez||"",{form:true,ph:"z. B. Wohnung EG"})}</div>
      <div class="fg1 aw-eigen">${tf("zsNr","Zählernummer (optional)",z.nr||"",{form:true,ph:"steht auf dem Zähler, z. B. 1EBZ01…"})}</div>`:`<p class="aw-hinweis zs-frei-t">Der Platz bleibt frei – z. B. für eine spätere Wärmepumpe oder Wallbox. Unbenutzte Zählerplätze berührungssicher abdecken.</p>`}</div></div>`,
    fuss:`<button type="button" class="btn-tonal" data-act="zsSpaeter">Später</button><span style="flex:1"></span><button type="button" class="btn-filled" data-act="${weiterAct}">${weiterTxt}</button>`}; }
function zsZpBildNeu(){ if(typeof zsWsBildNeu==="function") zsWsBildNeu(); const zs=zsAkt(), z=zsAktZp(), el=document.querySelector("#dlg .zs-vs>.zs-bild"); if(!zs||!z||!el) return;
  el.innerHTML=zsSvg(zs,4,false,`${z.feldId}:${z.pos||0}`); const h=document.querySelector("#dlg .zs-geraet"), g=zsSlsGeraet(zs,z); if(h&&g) h.textContent=`${g.name} · ${g.nr}`; }
function zsZpLesen(z){ if(!z) return; const b=document.getElementById("f_zsBez"), n=document.getElementById("f_zsNr"); if(b) z.bez=b.value.trim(); if(n) z.nr=n.value.trim().replace(/\s+/g," "); }

/* ---- Bestückung je Feld nach VDE-AR-N 4100:2026 und Netzbetreiber ----
   zs.best = {<feldId>:{k:true}, s:{…} (einmal im Schrank), a:{…} (APZ)}; zs.nb = "rheinnetz"|"westnetz"|"anderer" (Vorgabe RheinNetz: Waldbröl, Morsbach, Reichshof, AggerEnergie-Gebiet) */
const ZS_NB=[["rheinnetz","RheinNetz","Waldbröl, Morsbach, Reichshof, Gummersbach, Wiehl …"],["gwn","GWN","Gemeindewerke Nümbrecht · Zählerplätze 3-Punkt"],["westnetz","Westnetz",""],["anderer","Anderer Netzbetreiber","nur die Regeln der VDE-AR-N 4100"]];
const zsNb=zs=>zs.nb||"rheinnetz";
/* Zählerart je Netzbetreiber: GWN (Gemeindewerke Nümbrecht) 3-Punkt – Vorgabe laut Max (03.11.2026), TAB NS der GWN noch nicht geprüft; sonst eHZ auf BKE-I */
const zsArtStd=zs=>zs&&zs.nb==="gwn"?"3pkt":"ehz";
function zsNbSetzen(zs,nb){ const alt=zs.nb; zs.nb=nb; if(nb==="gwn") zs.zp.forEach(z=>z.art="3pkt"); else if(alt==="gwn") zs.zp.forEach(z=>z.art="ehz"); }
const zsSteuer=zs=>!!zs.steuerbar||zs.zp.some(z=>z.zweck==="wp"||z.zweck==="wallbox");
const ZS_BEST=[
  {k:"hs",ort:"z",zone:"AAR",t:"Hauptschalter 3-polig, plombierbar – je Zähler",s:"RheinNetz: hinter jeder Messeinrichtung",p:zs=>zsNb(zs)==="rheinnetz"},
  {k:"rj45",ort:"z",zone:"AAR",t:"RJ45-Buchse",s:"VDE-AR-N 4100:2026, bei RheinNetz auch bei Relaissteuerung",p:()=>true},
  {k:"ssk",ort:"z",zone:"AAR",t:"Steuersignalklemmleiste (Anhang K)",s:"für steuerbare Verbraucher nach §14a (Wärmepumpe, Wallbox)",p:zsSteuer},
  {k:"hlak",ort:"z",zone:"AAR",t:"Hauptleitungsabzweigklemme",s:"",p:()=>false},
  {k:"relais",ort:"z",zone:"AAR",t:"Trennrelais §14a",s:"",p:()=>false},
  {k:"fils",ort:"z",zone:"AAR",t:"FI/LS für Wallbox oder PV",s:"höchstens 3 × 16 A",p:()=>false},
  {k:"rfzV",ort:"z",zone:"RfZ",t:"Spannungsversorgung aus dem NAR",s:"vor der Trennvorrichtung, Sicherung im NAR",p:()=>true},
  {k:"rfzFrei",ort:"z",zone:"RfZ",t:"Frei für Gateway und Steuerbox",s:"Smart-Meter-Gateway und Steuerbox des Messstellenbetreibers – keine Kundengeräte",p:()=>true},
  {k:"schiene",ort:"z",zone:"NAR",t:"Sammelschiene 5-polig",s:"",p:()=>true},
  {k:"spd",ort:"s",zone:"NAR",t:"Überspannungsschutz Typ 1",s:"einmal im Schrank – im Hauptstromversorgungssystem nur Typ 1",p:()=>true},
  {k:"abgriff",ort:"s",zone:"NAR",t:"Spannungsabgriff für RfZ und APZ, abgesichert",s:"einmal im Schrank – 25 kA",p:()=>true},
  {k:"apzV",ort:"a",zone:"APZ",t:"Spannungsversorgung aus dem NAR",s:"eigenes Leitungspaar Phase + N",p:()=>true},
  {k:"apzDat",ort:"a",zone:"APZ",t:"Datenleitung RfZ – APZ",s:"mindestens Cat 5",p:()=>true},
  {k:"ant",ort:"a",zone:"APZ",t:"Kommunikation vorbereitet",s:"",p:()=>true},
  {k:"apzRouter",ort:"a",zone:"APZ",t:"Platz für Router des Netzbetreibers",s:"Kommunikation des Messstellenbetreibers – seit 2026 darf auch die Steuerbox hinein",p:()=>true}];
const zsBestText=(zs,b)=>b.k==="ant"?(zsNb(zs)==="rheinnetz"?"25-mm-Verschraubung, 32-mm-Rohr oder Koax mit Fakra-Stecker (Mobilfunk)":zsNb(zs)==="westnetz"?"Leerrohr vom HÜP zum APZ, mindestens 25 mm":"Antenne oder Leerrohr nach Vorgabe des Netzbetreibers"):b.s;
const zsBestHat=(zs,ort,k)=>!!((zs.best||{})[ort]||{})[k];
/* ===== Bestand (Max 25.11.2026): Schrank bleibt, nur Teile werden erneuert =====
   zs.bestand = true, zs.baujahr (frei, z. B. „ca. 2020“), zs.arbeiten {k:true} + zs.arbeitenText, zs.hak {ort,art,in,zustand,notiz}.
   Pflichtpunkte der VDE-AR-N 4100 gelten für neue Zählerplätze – im Bestand wird nur festgehalten, was da ist; nichts zählt als „fehlt“.
   Material sind nur die erledigten Arbeiten (Hauptschalter, SLS, Überspannungsschutz mit Artikel, der Rest als Text). */
const ZS_ARB=[["zuleitung","Zuleitung / Hausanschlusskabel erneuert"],["erdung","Erdung / Potentialausgleich erneuert"],["klemmen","Klemmen im Anschlussraum erneuert"],
  ["hs","Hauptschalter eingebaut"],["sls","SLS eingebaut"],["uss","Überspannungsschutz eingebaut"],["rfz","RfZ nachgerüstet"],["apz","APZ nachgerüstet"],["vt","Verteilerfeld neu bestückt"]];
/* Sicherungen im HAK mit Referenzbild (Hager-Katalog) und kurzer Erklärung – Auswahl als Kacheln, Bild antippen = groß (Max 26.11.2026) */
const ZS_HAK_ART=[["NH00","NH00","NH-Sicherung mit Messerkontakten, Größe 00 · bis 160 A · im Einfamilienhaus der Normalfall","https://assets.hager.com/step-content/P/HA_16249351/11/std.lang.all/LNH0160M.webp"],
  ["NH1","NH1","NH-Sicherung, Größe 1 – deutlich größer · bis 250 A · Mehrfamilienhaus, Gewerbe","https://assets.hager.com/step-content/P/HA_16249557/11/std.lang.all/LNH1250M.webp"],
  ["NH2","NH2","NH-Sicherung, Größe 2 · bis 400 A · große Anschlüsse","https://assets.hager.com/step-content/P/HA_16249755/11/std.lang.all/LNH2400M.webp"],
  ["D02","D02 / Neozed","D0-System mit Schraubkappe, klein · D02 bis 63 A · im HAK selten, eher bei kleinen oder älteren Anschlüssen","https://assets.hager.com/step-content/P/HA_32106793/11/std.lang.all/LE1863B.webp"],
  ["DII","Diazed (D-System)","Schraubsicherung mit Passschraube, Porzellan · DII bis 25 A, DIII bis 63 A · sehr alte Anlagen","https://assets.hager.com/step-content/P/HA_94502433/11/std.lang.all/LE3335.webp"],
  ["?","weiß nicht","Kasten nicht offen oder nicht erkennbar",""]];
const ZS_HAK_ZST=[["ok","in Ordnung","in Ordnung"],["alt","alt","alt – Austausch anregen"],["neu","erneuert","vom NB erneuert"]];
/* übliche Nennströme je Sicherungsart zum Antippen (Max 26.11.2026) – „Andere“ öffnet das Feld */
const ZS_HAK_IN={NH00:[35,50,63,80,100,125,160],NH1:[100,125,160,200,224,250],NH2:[224,250,315,355,400],D02:[20,25,35,50,63],DII:[16,20,25,35,50,63],"?":[35,50,63,80,100]};
function zsHakInHtml(art,wert){ const L=ZS_HAK_IN[art]||ZS_HAK_IN["?"], w=String(wert||""), anders=!!w&&!L.includes(+w);
  return `<div class="zs-arb zs-hak-in">${L.map(a=>`<button type="button" data-act="zsHakInW" data-v="${a}" aria-pressed="${w===String(a)}">${a} A</button>`).join("")}<button type="button" data-act="zsHakInW" data-v="" aria-pressed="${anders}">Andere</button></div>
    <div class="fg1" id="zsHakInFeld" style="margin-top:8px"${anders?"":" hidden"}>${tf("zsHakIn","Nennstrom",w,{form:true,im:"numeric",sfx:"A",ph:"z. B. 63"})}</div>`; }
const zsHakArtKurz=k=>(ZS_HAK_ART.find(x=>x[0]===k)||[])[1]||"";
const zsHakText=h=>h?[h.art&&h.art!=="?"?zsHakArtKurz(h.art).split(" ")[0]+(h.in?` ${h.in} A`:""):(h.in?`${h.in} A`:""),h.ort,(ZS_HAK_ZST.find(x=>x[0]===h.zustand)||[])[2]].filter(Boolean).join(" · "):"";
const zsHakBild=(e,kl)=>e&&e[3]?`<img${kl?` class="${kl}"`:""} src="${esc(typeof bildLokal==="function"?bildLokal(e[3]):e[3])}" alt="" onerror="this.remove()">`:"";
const zsArbListe=zs=>[...ZS_ARB.filter(([k])=>(zs.arbeiten||{})[k]).map(x=>x[1]),...String(zs.arbeitenText||"").split(/\n|;/).map(t=>t.trim()).filter(Boolean)];
/* ===== Baujahr im Bestand (Max 26.11.2026): oft lässt sich nichts sagen – „Unbekannt“ ist eine echte Angabe, „laut Legende“ nimmt das Datum
   einer vorhandenen Legende (sagt nicht viel, aber immerhin), „ca.“ für geschätzt. Gespeichert als Text, alte freie Einträge bleiben lesbar. */
const BJ_ARTEN=[["unbekannt","Unbekannt"],["jahr","Jahr"],["ca","ca."],["legende","Legende"]];
function bjLesen(t){ t=String(t||"").trim(); if(!t) return {a:"",w:""}; if(/^(baujahr\s+)?unbekannt$/i.test(t)) return {a:"unbekannt",w:""};
  let m=t.match(/^ca\.?\s*(.*)$/i); if(m) return {a:"ca",w:m[1]}; m=t.match(/^(?:laut\s+)?legende(?:\s+vom)?\s*(.*)$/i); if(m) return {a:"legende",w:m[1]}; return {a:"jahr",w:t}; }
function bjFeld(id,t){ const B=bjLesen(t), ph=B.a==="legende"?"Datum auf der Legende, z. B. 03/2012":"z. B. 2009";
  return `<div class="aw-lbl">Baujahr</div><div class="knx-seg bj-seg" data-bj="${id}">${BJ_ARTEN.map(([v,x])=>`<button type="button" data-act="bjArt" data-v="${v}" aria-pressed="${B.a===v}">${x}</button>`).join("")}</div>
    <div class="fg1 bj-w" id="bjW_${id}"${!B.a||B.a==="unbekannt"?" hidden":""}>${tf(id,"Jahr bzw. Datum",B.w,{form:true,ph})}</div>
    <p class="sup bj-tipp">Nichts gewählt = nicht angegeben. „Unbekannt“, wenn sich beim alten Verteiler nichts sagen lässt.</p>`; }
function bjWert(id){ const b=document.querySelector(`#dlg [data-bj="${id}"] [aria-pressed="true"]`), a=b&&b.dataset.v, w=((document.getElementById("f_"+id)||{}).value||"").trim();
  if(!a) return ""; if(a==="unbekannt") return "unbekannt"; if(!w) return a==="legende"?"laut Legende":""; return a==="ca"?"ca. "+w:a==="legende"?"Legende vom "+w:w; }
function bjText(t){ const B=bjLesen(t); return !B.a?"":B.a==="unbekannt"?"Baujahr unbekannt":B.a==="ca"?`ca. ${B.w}`:B.a==="legende"?(B.w?`Legende vom ${B.w}`:"laut Legende"):B.w; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="bjArt"]'); if(!b) return; e.preventDefault(); e.stopPropagation();
  const g=b.closest("[data-bj]"), id=g.dataset.bj, an=b.getAttribute("aria-pressed")!=="true"; g.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b&&an));
  const w=document.getElementById("bjW_"+id); if(w) w.hidden=!an||b.dataset.v==="unbekannt"; const i=document.getElementById("f_"+id);
  if(i){ i.placeholder=b.dataset.v==="legende"?"Datum auf der Legende, z. B. 03/2012":"z. B. 2009"; if(an&&!w.hidden) setTimeout(()=>i.focus(),30); } },true);
function zsBestandDlg(){ const L=legAkt(), zs=L&&L.zs; if(!zs) return; const A=zs.arbeiten||{};
  dialog("Neu oder Bestand?",`<div class="knx-seg zs-zst">${[["neu","Neu aufgebaut"],["bestand","Bestand"]].map(([v,t])=>`<button type="button" data-act="zsZstW" data-v="${v}" aria-pressed="${(zs.bestand?"bestand":"neu")===v}">${t}</button>`).join("")}</div>
    <div id="zsBstTeil"${zs.bestand?"":" hidden"}><p class="sup" style="margin:12px 0">Der Schrank bleibt – Pflichtpunkte für neue Zählerplätze zählen hier nicht als „fehlt“. Material ist nur, was ihr erneuert habt.</p>
      ${bjFeld("zsBj",zs.baujahr)}
      <div class="aw-lbl" style="margin-top:14px">Was haben wir gemacht?</div><div class="zs-arb">${ZS_ARB.map(([k,t])=>`<button type="button" data-act="zsArbW" data-k="${k}" aria-pressed="${!!A[k]}">${esc(t)}</button>`).join("")}</div>
      <div class="fg1" style="margin-top:12px">${tf("zsArbT","Sonstiges (mit ; trennen)",zs.arbeitenText||"",{form:true,ph:"z. B. Phasenschienen abgedeckt"})}</div></div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="zsBestandOk">Speichern</button>`,{breit:true});  if(typeof zsWsDlg==="function") zsWsDlg(); }
function zsBestandOk(){ const L=legAkt(), zs=L&&L.zs; if(!zs) return; const F=formVals(), b=document.querySelector('#dlg [data-act="zsZstW"][aria-pressed="true"]');
  zs.bestand=!!b&&b.dataset.v==="bestand"; if(zs.bestand){ zs.baujahr=bjWert("zsBj"); zs.arbeitenText=F.zsArbT||""; zs.arbeiten={}; document.querySelectorAll('#dlg [data-act="zsArbW"][aria-pressed="true"]').forEach(x=>zs.arbeiten[x.dataset.k]=true); }
  legSpeichern(L); closeOverlays(); render(); toast(zs.bestand?"Als Bestand gespeichert":"Als Neuanlage gespeichert"); }
function zsHakDlg(){ const L=legAkt(), zs=L&&L.zs; if(!zs) return; const h=zs.hak||{}, art=ZS_HAK_ART.find(x=>x[0]===h.art);
  dialog("Hausanschlusskasten",`<div class="fg1">${tf("zsHakOrt","Wo sitzt er?",h.ort||"",{form:true,ph:"z. B. Dachboden, Keller"})}</div>
    <div class="aw-lbl" style="margin-top:14px">Sicherung</div>
    <button type="button" class="zs-hak-w" data-act="zsHakAuswahl" aria-expanded="false"><span class="zs-hak-wb">${zsHakBild(art)||icon("zsBlitz")}</span><span class="zs-hak-wt"><b id="zsHakArtT">${esc(art?art[1]:"Auswählen")}</b><small>${esc(art?art[2]:"NH00, NH1, NH2, Neozed, Diazed – mit Bild zum Vergleichen")}</small></span>${icon("drop")}</button>
    <div class="aw-liste zs-uss zs-hak-liste" id="zsHakListe" hidden>${ZS_HAK_ART.map(e=>awKachel("zsHakArt",e[0],zsHakBild(e,"zs-uss-b")||`<svg class="zs-uss-ph" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/></svg>`,e[1],e[2],h.art===e[0])).join("")}</div>
    <div class="aw-lbl" style="margin-top:14px">Nennstrom</div><div id="zsHakInBox">${zsHakInHtml(h.art||"?",h.in)}</div>
    <div class="aw-lbl" style="margin-top:14px">Zustand</div><div class="knx-seg zs-hseg">${ZS_HAK_ZST.map(([v,t])=>`<button type="button" data-act="zsHakZst" data-v="${v}" aria-pressed="${h.zustand===v}">${esc(t)}</button>`).join("")}</div>
    <div class="fg1" style="margin-top:12px">${tf("zsHakNo","Notiz",h.notiz||"",{form:true,ph:"z. B. Bakelit, ohne Berührungsschutz"})}</div>`,
    `${zs.hak?`<button class="btn-text danger" data-act="zsHakWeg">Entfernen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="zsHakOk">Speichern</button>`,{breit:true});  if(typeof zsWsDlg==="function") zsWsDlg(); }
function zsHakOk(){ const L=legAkt(), zs=L&&L.zs; if(!zs) return; const F=formVals(), w=a=>{ const b=document.querySelector(`#dlg [data-act="${a}"][aria-pressed="true"]`); return b?b.dataset.v:""; };
  zs.hak={ort:F.zsHakOrt||"",art:w("zsHakArt"),in:String(F.zsHakIn||"").replace(/\D/g,""),zustand:w("zsHakZst"),notiz:F.zsHakNo||""}; legSpeichern(L); closeOverlays(); render(); }
/* Punkte eines Ziels (Zählerfeld-ID oder "a"); schrankweite Punkte erscheinen in jedem Zählerfeld */
const zsBestPunkte=(zs,ziel)=>ZS_BEST.filter(b=>ziel==="a"?b.ort==="a":b.ort!=="a").map(b=>({...b,wo:b.ort==="s"?"s":ziel}));
function zsBestOffen(zs,ziel){ if(zs.bestand) return 0; return zsBestPunkte(zs,ziel).filter(b=>b.p(zs)&&!zsBestHat(zs,b.wo,b.k)).length; }
function zsBestOffenGesamt(zs){ const ziele=[...zs.felder.filter(f=>f.typ==="z").map(f=>f.id),...(zs.apz?["a"]:[])], gez=new Set();
  if(zs.bestand) return 0; let n=0; ziele.forEach(z=>zsBestPunkte(zs,z).forEach(b=>{ const key=b.wo+":"+b.k; if(gez.has(key)) return; gez.add(key); if(b.p(zs)&&!zsBestHat(zs,b.wo,b.k)) n++; })); return n; }
function zsBestFenster(zs,ziel){ const P=zsBestPunkte(zs,ziel), zonen=[...new Set(P.map(b=>b.zone))];
  const titel=ziel==="a"?"APZ":`Zählerfeld ${zsFeldNr(zs,ziel)}`;
  return {frage:`Was ist drin? · ${titel}`,hinweis:zs.bestand?"Bestand – nur festhalten, was im Schrank ist. Antippen = vorhanden.":`Pflicht nach VDE-AR-N 4100:2026${zsNb(zs)!=="anderer"?" und "+zsTxt(ZS_NB,zsNb(zs)):""}. Antippen = vorhanden.`,
    inhalt:`<div class="zs-vs"><div class="zs-bild">${zsSvg(zs,0)}</div><div class="zs-vs-r">`+zonen.map(zo=>`<div class="aw-lbl">${zo==="AAR"?"AAR · oben":zo==="NAR"?"NAR · unten":zo==="RfZ"?"RfZ · über dem Zähler":"APZ"}</div><div class="zs-best">${P.filter(b=>b.zone===zo).map(b=>{ const hat=zsBestHat(zs,b.wo,b.k), pf=b.p(zs)&&!zs.bestand, s=zsBestText(zs,b);
      return `<button type="button" class="zs-bp" data-act="zsBest" data-wo="${esc(b.wo)}" data-k="${b.k}" aria-pressed="${hat}"><span class="zs-bt"><b>${esc(b.t)}</b>${s?`<small>${esc(s)}</small>`:""}</span><span class="zs-bs${!hat&&pf?" offen":""}">${hat?"vorhanden":zs.bestand?"nicht da":pf?"fehlt":"optional"}</span></button>`; }).join("")}</div>`).join("")+`</div></div>`,
    fuss:`<span style="flex:1"></span><button type="button" class="btn-filled" data-act="zsSpeichern">Speichern</button>`}; }
function zsNbFenster(zs){ return {frage:"Welcher Netzbetreiber?",hinweis:"Danach richten sich die Pflichtpunkte der Bestückung.",
  inhalt:`<div class="aw-liste">${ZS_NB.map(([k,t,s])=>awKachel("zsNb",k,"",t,s,zsNb(zs)===k)).join("")}</div>`}; }

/* ---- Karte auf der Verteilerseite ---- */
function zsHinweise(zs){ if(zs.bestand){ const H=[], fehlt=new Set();
    zs.felder.filter(f=>f.typ==="z").forEach(f=>zsBestPunkte(zs,f.id).forEach(b=>{ if(b.p({...zs,bestand:false})&&!zsBestHat(zs,b.wo,b.k)) fehlt.add(b.k==="rfzV"||b.k==="rfzFrei"?"RfZ":b.k==="hs"?"Hauptschalter":b.k==="spd"?"Überspannungsschutz":b.k==="rj45"?"RJ45":b.k==="ssk"?"Steuersignalklemmleiste":b.k==="abgriff"?"abgesicherter Spannungsabgriff":b.k==="schiene"?"Sammelschiene":b.t); }));
    if(!zs.apz) fehlt.add("APZ"); if(zs.zp.some(z=>zsBelegt(z)&&z.zweck&&(!z.sls||z.sls==="keiner"))) fehlt.add("SLS");
    if(fehlt.size) H.push(`Bestand${bjText(zs.baujahr)?` (${bjText(zs.baujahr)})`:""} ohne ${[...fehlt].join(", ")} – nach heutiger VDE-AR-N 4100 bei Neuanlagen Pflicht; im Bestand Hinweis fürs Angebot, kein Mangel der Arbeit.`);
    if(zs.hak&&zs.hak.zustand==="alt") H.push(`Hausanschlusskasten alt${zs.hak.ort?` (${zs.hak.ort})`:""} – Austausch beim Netzbetreiber anregen.`);
    return H; }
  const H=[], nb=zsNb(zs), off=zsBestOffenGesamt(zs);
  if(nb==="gwn"){ if(zs.zp.some(z=>zsBelegt(z)&&z.art!=="3pkt")) H.push("GWN: Zählerplätze in 3-Punkt-Ausführung vorgesehen – bei der Zusage des Netzbetreibers bestätigen."); }
  else if(nb!=="anderer"&&zs.zp.some(z=>z.art==="3pkt")) H.push(`${zsTxt(ZS_NB,nb)}: grundsätzlich eHZ auf BKE-I – 3-Punkt nur bei Wandler- oder Lastgangmessung.`);
  if(off) H.push(`Bestückung: ${off} Pflichtpunkt${off===1?"":"e"} noch nicht als vorhanden markiert.`);
  if(!zs.apz) H.push("Kein APZ eingetragen – bei neuen Zählerschränken Pflicht, im Bestand nicht nachzurüsten.");
  { const zF=zs.felder.filter(f=>f.typ==="z"), uf=zF[1]||zF[0], u=zsUssGeraet(zs), ub=u&&ZS_USS_BILD[u.nr];
    if(uf&&(uf.n||1)>1&&ub&&(ub[4]||200)*ub[1]/ub[2]>32) H.push(`${u.name} ist zu breit für die Lücke zwischen den beiden SLS im Zählerfeld ${zsFeldNr(zs,uf.id)} (32 mm frei) – schmaleren Ableiter wählen oder ein Zählerfeld mit einem Platz einplanen.`); }
  zs.zp.forEach((z,i)=>{ if(zsBelegt(z)&&z.zweck&&(!z.sls||z.sls==="keiner")) H.push(`Zähler ${i+1}: SLS im NAR fehlt – bei direkter Messung vorgeschrieben.`); });
  return H; }
function zsMaterial(zs,reihen){ return zsMaterialDaten(zs,reihen).map(([t,n])=>`<div class="zs-mat"><b>${n}×</b><span>${esc(t)}</span></div>`).join(""); }
/* Material des Zählerschranks als [[Text, Anzahl], …] */
function zsMaterialDaten(zs,reihen){ const M=new Map(), add=t=>M.set(t,(M.get(t)||0)+1);
  if(zs.bestand){ const A=zs.arbeiten||{}, n=zs.zp.filter(zsBelegt).length||1;
    if(A.hs){ const h=zsHsGeraet(zs); for(let i=0;i<n;i++) add(h?`Hauptschalter ${h.name} (${h.nr})`:"Hauptschalter 3-polig, plombierbar – noch festlegen"); }
    if(A.sls) zs.zp.forEach(z=>{ const g=zsBelegt(z)&&zsSlsGeraet(zs,z); if(g) add(`SLS ${g.name} (${g.nr})`); });
    if(A.uss){ const u=zsUssGeraet(zs); add(u?`Überspannungsschutz ${u.name} (${u.nr})`:"Überspannungsschutz Typ 1 – noch festlegen"); }
    if(A.apz) add("APZ-Einbau 300 mm");
    ZS_ARB.filter(([k])=>A[k]&&!["hs","sls","uss","apz"].includes(k)).forEach(([,t])=>add(t));
    String(zs.arbeitenText||"").split(/\n|;/).map(t=>t.trim()).filter(Boolean).forEach(add);
    return [...M]; }
  if(zs.modell) add(`Zählerschrank ${zsHerstText(zs.modell.h).split(" ")[0]} ${zs.modell.hnr} (${zs.modell.name})`);
  zs.felder.forEach(f=>{ if(zs.modell){ if(f.typ==="z") zs.zp.filter(x=>x.feldId===f.id).forEach(z=>{ const g=zsBelegt(z)&&zsSlsGeraet(zs,z); if(g) add(`SLS ${g.name} (${g.nr})`); }); return; }
    if(f.typ==="z"){ const Z=zs.zp.filter(x=>x.feldId===f.id), art=Z.some(z=>z.art==="3pkt")?"3-Punkt":"eHZ";
      add(`Zählerfeld ${art}${f.n===2?", 2 Zähler":""}`); Z.forEach(z=>{ const g=zsBelegt(z)&&zsSlsGeraet(zs,z); if(g) add(`SLS ${g.name} (${g.nr})`); }); }
    else if(f.typ==="v") add(`Verteilerfeld ${zsReihenFeld(zs,f,reihen)}-reihig`); else add("Multimedia-Feld"); });
  if(zs.apz&&!zs.modell) add("APZ-Einbau 300 mm");
  /* Bestückung: Pflichtpunkte immer (Planung), optionale nur wenn angehakt */
  const brauch=(wo,k)=>{ const b=ZS_BEST.find(x=>x.k===k); return b.p(zs)||zsBestHat(zs,wo,k); };
  zs.felder.filter(f=>f.typ==="z").forEach(f=>{ const n=zs.zp.filter(z=>z.feldId===f.id&&zsBelegt(z)).length;
    if(brauch(f.id,"hs")){ const h=zsHsGeraet(zs); for(let i=0;i<n;i++) add(h?`Hauptschalter ${h.name} (${h.nr})`:"Hauptschalter 3-polig, plombierbar – noch festlegen"); }
    if(brauch(f.id,"rj45")) add(zs.modell&&zs.modell.h==="hager"?"RJ45-Patchleitung WAN, blau, 1,5 m (ZZ45WAN150)":"RJ45-Buchse"); if(brauch(f.id,"ssk")) add("Steuersignalklemmleiste");
    if(brauch(f.id,"hlak")){ const h=zsHlakGeraet(zs); for(let i=0;i<5;i++) add(`Hauptleitungsabzweigklemme ${h.name}, ${h.ab} Abgänge`); } if(brauch(f.id,"relais")) add("Trennrelais §14a"); });
  if(zs.felder.some(f=>f.typ==="z")){ const u=zsUssGeraet(zs); add(u?`Überspannungsschutz ${u.name} (${u.nr})`:"Überspannungsschutz Typ 1 – noch festlegen"); if(!(u&&ZS_USS_ABGRIFF.has(u.nr))) add("Spannungsversorgung RfZ/APZ mit Absicherung"); if(zs.einspeis!==false) add("Einspeiseadapter Sammelschiene 5-polig (N, L1, L2, L3, PE)"); }
  return [...M]; }
/* Symbole für die Reiter der Verteilerseite */
IC.zsSchrank=IC.zsSchrank||"M14.67 5v14H9.33V5h5.34zm1 14H21V5h-5.33v14zm-7.34 0V5H3v14h5.33z";
IC.zsBlitz=IC.zsBlitz||"M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21z";
/* Materialliste des Zählerschranks als eigene Karte (Reiter „Material“) */
function zsMaterialKarte(L){ const zs=L.zs; if(!zs||!zs.felder||!zs.felder.length) return `<section class="card"><h3>Material</h3><p class="meta">Erst den Zählerschrank einrichten – dann steht hier, was gebraucht wird.</p></section>`;
  return `<section class="card"><h3>Zählerschrank</h3><div class="zs-mats">${zsMaterial(zs,L.reihen)}</div><p class="meta zs-hinweis">Artikelnummern folgen, sobald die Zählerschrank-Artikel in der Materialliste stehen.</p></section>`; }
/* Zählerplatz nachtragen: zweiter Platz im letzten Zählerfeld, sonst ein neues Zählerfeld daneben – dann direkt den neuen Platz öffnen */
function zsZpNeu(){ const L=legAkt(); if(!L||!L.zs) return; const zs=zsKopie(L.zs), zF=zs.felder.filter(f=>f.typ==="z"), last=zF[zF.length-1];
  let fid; if(last&&(last.n||1)===1){ last.n=2; if(last.ab) last.ab.find(x=>x.t==="z").n=2; fid=last.id; } else { const f={id:uid(),typ:"z",n:1}, i=last?zs.felder.indexOf(last)+1:0; zs.felder.splice(i,0,f); fid=f.id; }
  zsAbgleich(zs); const k=zs.zp.findIndex(z=>z.feldId===fid&&(z.pos||0)===(zs.felder.find(f=>f.id===fid).n-1));
  if(k>=0){ zs.zp[k].zweck="haushalt"; zs.zp[k].sls=zs.zp[k].sls||"E35"; }
  L.zs=zs; legSpeichern(L); render(); toast(`Zählerplatz ${k+1} angelegt`); zsBearbeiten("zp",k); }
function zsKarte(L,ohneMaterial){ ZSZ_L=L; try{ return zsKarteInnen(L,ohneMaterial); } finally { ZSZ_L=null; } }
/* Passt die Bestückung in die Verteilerfelder? */
function zsBestPlatz(L){ const zs=L.zs; if(!zs||typeof legReihen!=="function") return ""; const n=legReihen(L).length, p=zsReihenPlaetze(zs).length;
  return n>p?`Die Bestückung braucht ${n} Reihen, die Verteilerfelder haben ${p} – ${n-p} Reihe${n-p>1?"n":""} passt nicht mehr hinein.`:""; }
/* Umbau 03.11.2026 abends: eine Karte je Feld (Zählerplätze + Bestückung zusammen), freie Plätze einzeilig,
   statt roter Warnung ein Hinweis „n Punkte offen“, Bild standardmäßig eingeklappt, kein schwebender Knopf. */
const zsBildAn=()=>!!(typeof META!=="undefined"&&META.zsBild);
function zsKarteInnen(L,ohneMaterial,panel){ const zs=L.zs, zu=L.fertig;
  if(!zs||!zs.felder||!zs.felder.length) return `<section class="card zs-karte"><h3>Zählerschrank</h3><p class="meta">Zählerplätze, Zählerart, SLS, Zählernummern und APZ – Aufbau per Vorlage.</p>${zu?"":`<button type="button" class="btn-tonal" data-act="zsEinrichten">Zählerschrank einrichten</button>`}</section>`;
  const off=zsBestOffenGesamt(zs), H=zsHinweise(zs).filter(h=>!/^Bestückung:/.test(h)), bp=zsBestPlatz(L); if(bp) H.unshift(bp);
  const nZ=zs.zp.length, belegt=zs.zp.filter(zsBelegt).length, bild=zsBildAn(), mod=zs.modell, mb=mod&&(mod.bild||((ZS_MODELLE.find(m=>m.hnr===mod.hnr)||{}).bild));
  const schrankName=mod?`${zsHerstText(mod.h).split(" ")[0]} ${mod.hnr}`:zs.hersteller&&zsHerstText(zs.hersteller)?`${zsHerstText(zs.hersteller)} · eigener Aufbau`:"Eigener Aufbau";
  const kurz=[mod&&mod.name,`${zs.felder.length} Felder`,`${nZ} Zählerpl${nZ===1?"atz":"ätze"}${belegt<nZ?` (${belegt} belegt)`:""}`,+zs.hoehe?`${zs.hoehe} mm`:""].filter(Boolean).join(" · ");
  const ersterOffen=[...zs.felder.filter(f=>f.typ==="z").map(f=>f.id),...(zs.apz?["a"]:[])].find(z=>zsBestOffen(zs,z));
  const zeile=(act,extra,lead,leadKl,titel,unter,rechts)=>`<button type="button" class="zs-zp" data-act="${act}"${extra} ${zu?"disabled":""}>${lead!=null?`<span class="zs-zn${leadKl?" "+leadKl:""}">${lead}</span>`:""}<span class="zs-zt"><b>${titel}</b>${unter?`<small>${unter}</small>`:""}</span>${rechts||""}${icon("chev")}</button>`;
  const best=(ziel)=>{ const o=zsBestOffen(zs,ziel); return zeile("zsBestAuf",` data-v="${esc(ziel)}"`,icon("liste"),"zs-bst","Bestückung",ziel==="a"?"APZ · Pflichtpunkte und Zubehör":"AAR · RfZ · NAR",`<span class="zs-bs${o?" offen":""}">${zs.bestand?"Bestand":o?`${o} offen`:"vollständig"}</span>`); };
  /* 1 · Schrank: Foto, Modell, Zustand, Knöpfe */
  const k1=`<section class="card zs-karte zs-k-schrank"><h3>Zählerschrank</h3>
    <div class="zs-kopf">${mb?`<span class="zs-kfoto"><img src="${esc(typeof bildLokal==="function"?bildLokal(mb):mb)}" alt="" loading="lazy" onerror="this.parentNode.remove()"></span>`:""}<span class="zs-kt"><b>${esc(schrankName)}</b><small>${esc(kurz)}</small>
      <span class="zs-chip${zs.bestand?" bst":""}">${zs.bestand?`Bestand${bjText(zs.baujahr)?" · "+esc(bjText(zs.baujahr)):""}`:"Neu aufgebaut"}</span></span></div>
    ${panel?"":`<div class="qa-row zs-qa">${zu?"":`<button type="button" class="qa" data-act="zsWechsel"><span class="qa-ic">${icon("zsSchrank")}</span><span>Schrank wechseln</span></button><button type="button" class="qa" data-act="zsAufbau"><span class="qa-ic">${icon("edit")}</span><span>Felder</span></button>`}<button type="button" class="qa${bild?" an":""}" data-act="zsBildUm" aria-expanded="${bild}"><span class="qa-ic">${icon(bild?"close":"zsSchrank")}</span><span>${bild?"Bild zu":"Schrankbild"}</span></button></div>`}
    ${bild&&!panel?`<div class="zs-bild zs-bildbox">${zu?zsSvg(zs,L.reihen):zsKlick(zs,L.reihen,null,{feld:()=>'data-act="zsAufbau"',zp:k=>`data-act="zsZpAuf" data-i="${k}"`,apz:()=>'data-act="zsApzAuf"'})}</div>`:""}</section>`;
  /* 2 · Anschluss und Zustand */
  const k2=`<section class="card zs-karte"><h3>Anschluss und Zustand</h3>
    ${zeile("zsBestandAuf","",icon(zs.bestand?"zsSchrank":"add"),"zs-bst",zs.bestand?"Bestand – was erneuert wurde":"Neu aufgebaut",zs.bestand?esc(zsArbListe(zs).join(" · ")||"Noch nichts als erneuert eingetragen"):"Bei einem vorhandenen Schrank auf „Bestand“ stellen")}
    ${zeile("zsNbAuf","","NB","zs-apzn",esc(zsTxt(ZS_NB,zsNb(zs))),`Netzbetreiber${zs.nb?"":" – angenommen, bitte prüfen"}`)}
    ${zeile("zsHakAuf","","HAK","zs-apzn",zs.hak?esc(zsHakText({...zs.hak,zustand:zs.hak.zustand==="alt"?"":zs.hak.zustand})||"Hausanschlusskasten"):"Hausanschlusskasten",zs.hak?esc(zs.hak.notiz||"Hausanschlusskasten"):"Wo, welche Sicherung, Zustand – noch nicht eingetragen",zs.hak&&zs.hak.zustand==="alt"?`<span class="zs-bs offen">alt</span>`:"")}
    ${(+L.teReihe||12)===12?`<button type="button" class="zs-zp" data-act="legNrAbd" ${zu?"disabled":""}><span class="zs-zn">${icon("vtListe")}</span><span class="zs-zt"><b>Nummern wie auf der Abdeckung</b><small>${L.nrAbdeckung===true?"An – Reihe 1: 1–12, Reihe 2: 13–24 …, FI auf 33–36 heißt „33-36“ (Nummernstreifen im Schrank)":"Aus – eigenes Schema (-F1, -F1.1 …)"}</small></span><span class="schalter${L.nrAbdeckung===true?" an":""}" aria-hidden="true"><i></i></span></button>`:""}
    ${typeof legVonFeld==="function"?legVonFeld(L):""}</section>`;
  /* 3 · Hinweise */
  const k3=(off&&ersterOffen?`<button type="button" class="zs-offen" data-act="zsBestAuf" data-v="${esc(ersterOffen)}" ${zu?"disabled":""}>${icon("warn")}<span>${off} Pflichtpunkt${off===1?"":"e"} der Bestückung offen</span>${icon("chev")}</button>`:"")
    +(H.length?`<div class="zs-hw zs-hw-frei">${H.map(h=>`<p>${icon("warn")}<span>${esc(h)}</span></p>`).join("")}</div>`:"");
  /* 4 · je Feld eine Karte */
  const felder=zs.felder.map(f=>{ const nr=zsFeldNr(zs,f.id), tit=`${ZS_TYP[f.typ]||"Feld"} ${nr}`, rechts=f.typ==="v"?`${zsReihenFeld(zs,f,L.reihen)} Reihen`:f.typ==="z"?(zs.zp.filter(x=>x.feldId===f.id).some(z=>z.art==="3pkt")?"3-Punkt":"eHZ"):"";
    let inh="";
    if(f.typ==="z"){ inh=zs.zp.map((z,i)=>[z,i]).filter(([z])=>z.feldId===f.id).map(([z,i])=>zsBelegt(z)
          ?zeile(panel?"zsWsZ":"zsZpAuf",` data-i="${i}"`,`Z${i+1}`,z.zweck?"":"leer",esc(z.bez||zsTxt(ZS_ZWECK,z.zweck)||"Noch offen"),esc(zsZpText(z)))
          :`<button type="button" class="zs-zp zs-frei" data-act="${panel?"zsWsZ":"zsZpAuf"}" data-i="${i}" ${zu?"disabled":""}><span class="zs-zn leer">Z${i+1}</span><span class="zs-zt"><b>frei</b></span>${icon("chev")}</button>`).join("")+best(f.id); }
    else { const apz=zs.apz&&zs.apz.feldId===f.id; inh=apz?zeile("zsApzAuf","","APZ","zs-apzn","Abschlusspunkt Zählerplatz",esc(zs.apz.lage==="oben"?"oben im Feld":"unten im Feld"))+best("a"):`<p class="meta zs-leer">${f.typ==="v"?(f.ab&&!zsAbReihen(f)?"ohne Reihen":"Stromkreise im Reiter „Stromkreise“"):"ohne Zählerplatz"}</p>`; }
    return `<section class="card zs-karte zs-k-feld"><div class="card-kopf"><h3>${esc(tit)}</h3>${rechts?`<span class="zs-kr">${esc(rechts)}</span>`:""}</div>${f.ab?`<p class="meta zs-ab-info">${esc(zsAbText(f))}</p>`:""}${inh}</section>`; }).join("");
  const k5=zu?"":`<button type="button" class="zs-neu zs-neu-frei" data-act="zsZpNeu">${icon("add")}Zählerplatz hinzufügen</button>`;
  const k6=ohneMaterial?"":`<section class="card zs-karte"><h3>${zs.bestand?"Erneuert / Material":"Material"}</h3><div class="zs-mats">${zsMaterial(zs,L.reihen)||`<p class="meta">Noch nichts als erneuert eingetragen.</p>`}</div></section>`;
  return panel?`<div class="zs-pan">${k1+k3+k2+felder+k5}</div>`:k1+k3+k2+felder+k5+k6; }

/* ---- Bearbeiten von der Karte aus ---- */
function zsBearbeiten(modus,i){ const L=legAkt(); if(!L) return;
  AW={typ:"zs",modus,i:i||0,zs:modus==="einr"?zsAusVorlage("1z"):zsKopie(L.zs),schritte:modus==="einr"?["aufbau"]:null,reihen:L.reihen};
  if(!AW.zs.apz&&AW.zs.apz!==null) AW.zs.apz=null; zsZeigen(); }
const zsSchritte=(zs,eigen)=>[...(eigen?["felder","apz"]:[]),...zs.zp.map((_,i)=>"zp"+i)];
function zsZeigen(){ zsZeigenInnen(); if(typeof zsWsBildNeu==="function") zsWsBildNeu(); }
function zsZeigenInnen(){ const L=legAkt(); if(!L||!AW) return; const R={titel:"Zählerschrank",unter:L.titel||"",schritt:0,schritte:0};
  if(AW.modus==="felder") return awRahmen({...R,...zsFelderFenster(AW.zs,AW.reihen,"zsSpeichern","Speichern")});
  if(AW.modus==="zp") return awRahmen({...R,...zsZpFenster(AW.zs,AW.i,"zsSpeichern","Speichern")});
  if(AW.modus==="apz") return awRahmen({...R,...zsApzFenster(AW.zs)});
  if(AW.modus==="best") return awRahmen({...R,...zsBestFenster(AW.zs,AW.ziel)});
  if(AW.modus==="nb") return awRahmen({...R,...zsNbFenster(AW.zs)});
  if(AW.modus==="modell") return awRahmen({...R,...zsWechselFenster(AW.zs)});
  const S=AW.schritte, sk=S[AW.i], R2={...R,schritt:AW.i,schritte:S.length}, letzt=AW.i===S.length-1;
  if(sk==="aufbau") return awRahmen({...R2,...zsAufbauFenster()});
  if(sk==="felder") return awRahmen({...R2,...zsFelderFenster(AW.zs,AW.reihen,"zsWeiter","Weiter")});
  if(sk==="apz") return awRahmen({...R2,...zsApzFenster(AW.zs)});
  return awRahmen({...R2,...zsZpFenster(AW.zs,+sk.slice(2),letzt?"zsSpeichern":"zsWeiter",letzt?"Speichern":"Weiter")}); }
const zsAkt=()=>AW?(AW.typ==="neu"?AW.d.zs:AW.zs):null;
const zsSchritt=()=>!AW?"":AW.typ==="neu"?(awNeuSchritte()[AW.i]||""):AW.modus==="zp"?"zp"+AW.i:AW.modus==="apz"?"apz":((AW.schritte||[])[AW.i]||"");
const zsAktZp=()=>{ const zs=zsAkt(), sk=zsSchritt(); return zs&&sk.startsWith("zp")?zs.zp[+sk.slice(2)]:null; };
function zsNeuZeichnen(){ if(!AW) return; if(AW.typ==="neu") awNeuZeigen(); else zsZeigen(); }
function zsSchritteNeu(){ if(AW&&AW.typ==="zs"&&AW.schritte) AW.schritte=["aufbau",...zsSchritte(AW.zs,true)]; }
function zsSpeichern(){ const L=legAkt(); if(!L||!AW) return; zsZpLesen(zsAktZp());
  L.zs=zsAbgleich(AW.zs); if(+L.zs.hoehe) L.reihen=zsReihenSumme(L.zs,L.reihen)||L.reihen; legSpeichern(L); awZu(); toast("Zählerschrank gespeichert"); }

document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="zs"]'); if(!b||b.disabled) return; e.stopPropagation(); const a=b.dataset.act;
  if(a==="zsEinrichten"){ zsBearbeiten("einr"); return; }
  if(a==="zsAufbau"){ zsBearbeiten("felder"); return; }
  if(a==="zsBildUm"){ META.zsBild=!zsBildAn(); metaSave(); render(); return; }
  if(a==="zsZpNeu"){ zsZpNeu(); return; }
  if(a==="zsZpAuf"){ zsBearbeiten("zp",+b.dataset.i); return; }
  if(a==="zsApzAuf"){ zsBearbeiten("apz"); return; }
  if(a==="zsBestAuf"){ zsBearbeiten("best"); if(AW){ AW.ziel=b.dataset.v; zsZeigen(); } return; }
  if(a==="zsNbAuf"){ zsBearbeiten("nb"); return; }
  if(a==="zsBestandAuf"){ zsBestandDlg(); return; }
  if(a==="zsWechsel"){ zsBearbeiten("modell"); return; }
  if(a==="zsModH"){ if(AW){ AW.mh=b.dataset.v; zsZeigen(); } return; }
  if(a==="zsModW"){ if(!AW) return; const m=ZS_MODELLE.find(x=>x.hnr===b.dataset.v)||null; AW.zs=zsModellAnwenden(AW.zs,m); zsSpeichern(); return; }
  if(a==="zsBestandOk"){ zsBestandOk(); return; }
  if(a==="zsZstW"){ b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); const t=document.getElementById("zsBstTeil"); if(t) t.hidden=b.dataset.v!=="bestand"; return; }
  if(a==="zsArbW"){ b.setAttribute("aria-pressed",String(b.getAttribute("aria-pressed")!=="true")); return; }
  if(a==="zsHakAuf"){ zsHakDlg(); return; }
  if(a==="zsHakOk"){ zsHakOk(); return; }
  if(a==="zsHakWeg"){ const L=legAkt(); if(L&&L.zs){ delete L.zs.hak; legSpeichern(L); } closeOverlays(); render(); return; }
  if(a==="zsHakAuswahl"){ const l=document.getElementById("zsHakListe"); if(l){ l.hidden=!l.hidden; b.setAttribute("aria-expanded",String(!l.hidden)); } return; }
  if(a==="zsHakArt"){ b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); const e=ZS_HAK_ART.find(x=>x[0]===b.dataset.v), w=document.querySelector('#dlg [data-act="zsHakAuswahl"]');
    if(w&&e){ w.querySelector(".zs-hak-wb").innerHTML=zsHakBild(e)||icon("zsBlitz"); w.querySelector("b").textContent=e[1]; w.querySelector("small").textContent=e[2]; w.setAttribute("aria-expanded","false"); }
    const l=document.getElementById("zsHakListe"); if(l) l.hidden=true;
    const box=document.getElementById("zsHakInBox"); if(box){ const alt=(document.getElementById("f_zsHakIn")||{}).value||""; box.innerHTML=zsHakInHtml(b.dataset.v,alt); } return; }
  if(a==="zsHakInW"){ b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); const f=document.getElementById("zsHakInFeld"), i=document.getElementById("f_zsHakIn");
    if(b.dataset.v){ if(i) i.value=b.dataset.v; if(f) f.hidden=true; } else { if(f) f.hidden=false; if(i){ i.value=""; i.focus(); } } return; }
  if(a==="zsHakZst"){ const an=b.getAttribute("aria-pressed")==="true"; b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b&&!an))); return; }
  const zs=zsAkt(); if(!zs) return;
  switch(a){
  case "zsVorl": { const k=b.dataset.v, eigen=k==="eigen", neu=eigen?(zs.felder.length?zs:zsAusVorlage("1z")):zsAusVorlage(k);
      if(AW.typ==="neu"){ AW.d.zs=neu; AW.d.zsEigen=eigen; AW.i++; awNeuZeigen(); }
      else { AW.zs=neu; AW.schritte=["aufbau",...zsSchritte(neu,eigen)]; AW.i++; zsZeigen(); } return; }
  case "zsTyp": { const f=zs.felder[+b.dataset.i]; const frei=!!f.ab; delete f.ab; f.typ=b.dataset.v; if(f.typ==="z"&&!f.n) f.n=1; if(+zs.hoehe===950&&frei) f.ab=zsAbAus(zs,f); zsAbgleich(zs); zsSchritteNeu(); zsEdNeu(); return; }
  case "zsAbFrei": { const f=zs.felder[+b.dataset.i]; if(!f.ab){ f.ab=zsAbAus(zs,f); delete f.reihen; } zsAbgleich(zs); zsSchritteNeu(); zsEdNeu(); return; }
  case "zsAbPlus": AW.abPlus=!AW.abPlus; zsEdNeu(); return;
  case "zsAbNeu": { const f=zs.felder[+b.dataset.i], t=b.dataset.v, rest=zsAbInnen(zs)-zsAbSumme(f), mi=ZS_AB[t][1]; if(rest<mi) return;
      if(t==="p") zs.felder.forEach(g=>(g.ab||[]).forEach(x=>{ if(x.t==="p") x.t="a"; }));   /* APZ genau einmal */
      f.ab.push({t,h:t==="l"||t==="a"?Math.min(300,rest):mi,...(t==="z"?{n:1}:{})}); AW.abPlus=false; zsAbgleich(zs); zsSchritteNeu(); zsEdNeu(); return; }
  case "zsAbGr": { const f=zs.felder[+b.dataset.i], x=f.ab[+b.dataset.k], d=+b.dataset.d; if(x.t==="z") x.n=d>0?2:1; else x.h+=d*150; zsAbgleich(zs); zsSchritteNeu(); zsEdNeu(); return; }
  case "zsAbWeg": { const f=zs.felder[+b.dataset.i]; f.ab.splice(+b.dataset.k,1); zsAbgleich(zs); zsSchritteNeu(); zsEdNeu(); return; }
  case "zsAbCee": { const x=zs.felder[+b.dataset.i].ab[+b.dataset.k]; if(x.cee) delete x.cee; else x.cee=true; zsEdNeu(); return; }
  case "zsSeiten": zs.felder.reverse(); AW.feldSel=zs.felder.length-1-zsEdSel(zs); zsAbgleich(zs); zsSchritteNeu(); zsEdNeu(); return;
  case "zsAnz": zs.felder[+b.dataset.i].n=+b.dataset.v; zsAbgleich(zs); zsSchritteNeu(); zsEdNeu(); return;
  case "zsFeldWeg": zs.felder.splice(+b.dataset.i,1); AW.feldSel=Math.max(0,+b.dataset.i-1); zsAbgleich(zs); zsSchritteNeu(); zsEdNeu(); return;
  case "zsFeldPlus": zs.felder.push({id:uid(),typ:"v"}); AW.feldSel=zs.felder.length-1; zsAbgleich(zs); zsSchritteNeu(); zsEdNeu(); return;
  case "zsFeldZiehen": { const i=+b.dataset.i, j=i+(+b.dataset.d); if(j<0||j>=zs.felder.length) return; [zs.felder[i],zs.felder[j]]=[zs.felder[j],zs.felder[i]]; AW.feldSel=j; zsAbgleich(zs); zsEdNeu(); return; }
  case "zsAltVorl": { const m=ZS_MODELLE.find(x=>x.hnr===b.dataset.v); if(!m) return; const neu=zsModellAnwenden(zs,m); neu.bestand=true; if(AW.typ==="neu"){ AW.d.zs=neu; AW.d.hersteller=m.h; } else AW.zs=neu; AW.feldSel=0; AW.abPlus=false; zsNeuZeichnen(); return; }
  case "zsArtF": { const f=zs.felder[+b.dataset.i]; zs.zp.forEach(z=>{ if(z.feldId===f.id) z.art=b.dataset.v; }); zsEdNeu(); return; }
  case "zsFeldSel": AW.feldSel=+b.dataset.i; AW.abPlus=false; zsEdNeu(); return;
  case "zsApzF": { const f=zs.felder[+b.dataset.i], l=b.dataset.v; if(l) zsApzSetzen(zs,f.id,l); else if(zs.apz&&zs.apz.feldId===f.id) zs.apz=null; zsAbgleich(zs); zsEdNeu(); return; }
  case "zsApz": { const [id,l]=String(b.dataset.v).split(":"); zsApzSetzen(zs,id,l);
      if(AW.typ==="neu"){ if(AW.sub) AW.sub=null; else AW.i++; awNeuZeigen(); } else if(AW.modus==="apz") zsSpeichern(); else { AW.i++; zsZeigen(); } return; }
  case "zsHoehe": zsHoeheSetzen(zs,+b.dataset.v); if(AW.typ==="neu"){ if(AW.sub) AW.sub=+zs.hoehe?null:"reihen"; else AW.i++; awNeuZeigen(); } return;
  case "zsHoeheF": zsHoeheSetzen(zs,+b.dataset.v); zsSchritteNeu(); b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); zsEdNeu(); return;
  case "zsSpaeter": { const z=zsAktZp(); if(z){ zsZpLesen(z); if(zsBelegt(z)){ z.zweck=""; z.sls=""; } }
      if(AW.typ==="neu"){ const S=awNeuSchritte(); if(AW.i<S.length-1){ AW.i++; awNeuZeigen(); } else awNeuAnlegen(); }
      else if(AW.schritte&&AW.i<AW.schritte.length-1){ AW.i++; zsZeigen(); } else zsSpeichern(); return; }
  case "zsZweck": { const z=zsAktZp(); if(!z) return; const war=zsBelegt(z); zsZpLesen(z); z.zweck=b.dataset.v; if(zsBelegt(z)&&!z.sls) z.sls="E35";
      if(war!==zsBelegt(z)){ zsNeuZeichnen(); return; } b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); return; }
  case "zsArt": case "zsSls": case "zsSlsH": { const z=zsAktZp(); if(!z) return; zsZpLesen(z); z[{zsArt:"art",zsSls:"sls",zsSlsH:"slsH"}[a]]=b.dataset.v;
      if(a==="zsSls"){ if(z.sls!=="keiner") delete z.vs; zsNeuZeichnen(); return; }
      b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); zsZpBildNeu(); return; }
  case "zsVs": { const z=zsAktZp(); if(!z) return; zsZpLesen(z); if(b.dataset.v) z.vs={art:"D02",a:(z.vs&&z.vs.a)||""}; else delete z.vs; zsNeuZeichnen(); return; }
  case "zsVsA": { const z=zsAktZp(); if(!z||!z.vs) return; zsZpLesen(z); z.vs.a=b.dataset.v; b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); zsZpBildNeu(); return; }
  case "zsUss": { zsZpLesen(zsAktZp()); zs.uss=b.dataset.v; zsNeuZeichnen(); return; }
  case "zsHlak": { const z=zsAktZp(); if(!z) return; zsZpLesen(z); const fz=z.feldId; zs.best=zs.best||{}; zs.best[fz]=zs.best[fz]||{};
      if(b.dataset.v==="keiner") delete zs.best[fz].hlak; else { zs.best[fz].hlak=true; zs.hlak=b.dataset.v; } zsNeuZeichnen(); return; }
  case "zsHs": { zsZpLesen(zsAktZp()); zs.hs=b.dataset.v; zsNeuZeichnen(); return; }
  case "zsEinsp": { zs.einspeis=b.dataset.v==="ja"; b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); zsZpBildNeu(); return; }
  case "zsWeiter": zsZpLesen(zsAktZp()); AW.i++; zsZeigen(); return;
  case "zsSpeichern": zsSpeichern(); return;
  case "zsBest": { const wo=b.dataset.wo, k=b.dataset.k; zs.best=zs.best||{}; zs.best[wo]=zs.best[wo]||{}; zs.best[wo][k]=!zs.best[wo][k]; if(!zs.best[wo][k]) delete zs.best[wo][k];
      const B=ZS_BEST.find(x=>x.k===k), hat=!!zs.best[wo][k]; document.querySelectorAll(`#dlg [data-act="zsBest"][data-wo="${wo}"][data-k="${k}"]`).forEach(x=>{ x.setAttribute("aria-pressed",hat); const st=x.querySelector(".zs-bs"); st.textContent=hat?"vorhanden":zs.bestand?"nicht da":B.p(zs)?"fehlt":"optional"; st.classList.toggle("offen",!hat&&B.p(zs)&&!zs.bestand); }); return; }
  case "zsNb": zsNbSetzen(zs,b.dataset.v); if(AW.typ==="neu"){ AW.d.nbAuto=false; AW.sub=null; awNeuZeigen(); } else zsSpeichern(); return;
  } },true);

/* ===== Zählerschrank am PC wie Stromkreise (Max 18.12.2026): links groß das Schrankbild, rechts der Seitenbereich =====
   Antippen im Bild wählt aus: Zähler, Hutschiene, APZ oder Feld – der Seitenbereich zeigt dazu die Werte als Liste.
   Nichts gewählt = der Schrank (Anschluss, Hinweise, Felder). Hutschienen sind dieselben Reihen wie unter Stromkreise (zsReihenPlaetze),
   Geräte dort einsetzen geht hier direkt (typische Geräte über dem Zähler) oder über „Weitere Geräte“ im Stromkreise-Reiter. iPhone/iPad unverändert. */
const ZSW={sel:null,id:null};
/* Lage einer Reihe im Schrank – für den Reihenkopf unter Stromkreise („über Zähler 1“) */
function zsReiheOrt(L,ri){ const zs=L&&L.zs; if(!zs||!zs.felder||typeof zsReihenPlaetze!=="function") return ""; const q=zsReihenPlaetze(zs)[ri]; if(!q) return "";
  const f=zs.felder.find(x=>x.id===q.feldId); if(!f||f.typ!=="z") return ""; const Z=zs.zp.map((z,i)=>[z,i]).filter(([z])=>z.feldId===f.id);
  if(f.ab&&q.mm!=null){ const zo=zsAbPos(f).find(o=>o.x.t==="z"); if(zo) return q.mm<zo.y?`über ${Z.length>1?"den Zählern":"Zähler "+(Z[0]?Z[0][1]+1:"")}`:`unter ${Z.length>1?"den Zählern":"Zähler "+(Z[0]?Z[0][1]+1:"")}`; }
  if(q.zf) return `über ${Z.length>1?"den Zählern "+Z.map(([,i])=>i+1).join(" und "):"Zähler "+(Z[0]?Z[0][1]+1:"")}`;
  return `Zählerfeld ${zsFeldNr(zs,f.id)}`; }
/* Reihennummer je Feld (Max 18.12.2026): jedes Verteiler-/Zählerfeld zählt seine Reihen selbst ab 1 – intern bleibt der Index über alle Reihen.
   mehr = Reihen liegen in mehr als einem Feld (dann Feld-Überschrift unter Stromkreise), erste = erste Reihe ihres Felds */
function zsReiheInfo(L,ri){ const zs=L&&L.zs; if(!zs||!zs.felder||typeof zsReihenPlaetze!=="function") return null;
  const n=typeof legReihen==="function"?legReihen(L).length:0, P=zsReihenPlaetze(zs).slice(0,Math.max(n,ri+1)), q=P[ri]; if(!q) return null;
  const f=zs.felder.find(x=>x.id===q.feldId); if(!f) return null; const vor=P.slice(0,ri).filter(p=>p.feldId===q.feldId).length;
  return {nr:vor+1,erste:!vor,feld:`${ZS_TYP[f.typ]||"Feld"} ${zsFeldNr(zs,f.id)}`,mehr:new Set(P.slice(0,n).map(p=>p.feldId)).size>1}; }
function zsWsTitelReihe(L,ri){ const zs=L.zs, q=zsReihenPlaetze(zs)[ri], f=q&&zs.felder.find(x=>x.id===q.feldId), o=zsReiheOrt(L,ri);
  return o&&/^(über|unter)/.test(o)?`Hutschiene ${o}`:`Hutschiene · ${f?`${ZS_TYP[f.typ]||"Feld"} ${zsFeldNr(zs,f.id)}`:legReiheName(L,ri)}`; }
function zsWsView(L){ if(ZSW.sel&&ZSW.sel.t==="e"&&!legE(L).some(e=>e.id===LEG_WS.id)) ZSW.sel=null;
  const zs=L.zs, zu=L.fertig, S=ZSW.id===L.id?ZSW.sel:null; if(ZSW.id!==L.id){ ZSW.id=L.id; ZSW.sel=null; }
  const mod=zs.modell, name=mod?`${zsHerstText(mod.h).split(" ")[0]} ${mod.hnr}`:zs.hersteller&&zsHerstText(zs.hersteller)?`${zsHerstText(zs.hersteller)} · eigener Aufbau`:"Eigener Aufbau";
  const akt=S&&S.t==="z"&&zs.zp[S.i]?`${zs.zp[S.i].feldId}:${zs.zp[S.i].pos||0}`:null;
  const ed=typeof AW!=="undefined"&&AW&&AW.typ==="zs"&&AW.zs?AW.zs:null, zsB=ed||zs, selF=ed&&AW.modus==="felder"?zsEdSel(ed):undefined;
  ZSZ_L=L; let bild=""; try{ bild=zsKlick(zsB,L.reihen,akt,{selFeld:selF,feld:i=>`data-act="zsWsF" data-i="${i}"`,zp:k=>`data-act="zsWsZ" data-i="${k}"`,apz:()=>'data-act="zsWsA"',reihe:r=>`data-act="zsWsR" data-i="${r}"`,reiheAn:S&&S.t==="r"?S.i:-1,geraet:id=>`data-act="zsWsE" data-id="${esc(id)}"`,geraetAn:S&&S.t==="e"?(LEG_WS.ids&&LEG_WS.ids.length?LEG_WS.ids:[LEG_WS.id]):[]}); } finally { ZSZ_L=null; }
  return `<div class="leg-ws zs-ws"><section class="card leg-ws-l zs-ws-l"><div class="card-kopf leg-kopf leg-ws-kopf"><h3>Zählerschrank</h3><span class="zs-ws-n">${esc(name)}${+zs.hoehe?` · ${zs.hoehe} mm`:""}</span><span style="flex:1"></span><span class="zs-chip${zs.bestand?" bst":""}">${zs.bestand?`Bestand${bjText(zs.baujahr)?" · "+esc(bjText(zs.baujahr)):""}`:"Neu aufgebaut"}</span></div>
      <div class="zs-ws-bild${zu?" zu":""}" data-act="zsWsLeer">${bild}</div><p class="meta zs-ws-tipp">Im Bild antippen: Zähler, Hutschiene, APZ oder Feld.</p></section>
    ${zsWsPanel(L,S)}</div>`; }
function zsWsPanel(L,S){ const zs=L.zs, zu=L.fertig, kn=(act,t,ic,extra)=>`<button type="button" class="vp-zu" data-act="${act}" title="${t}" aria-label="${t}"${extra||""}>${icon(ic)}</button>`;
  let titel="Zählerschrank", inhalt="", fuss="";
  const lz=(k,l,v,o={})=>`<button type="button" class="leg-lz" data-act="zsWsP" data-k="${k}" ${zu||o.ro?"disabled":""}><span>${l}</span><b>${esc(v||"Wählen")}</b></button>`;
  if(S&&S.t==="e"){ const A=typeof kfAuswahl==="function"?kfAuswahl(L):[], e=legE(L).find(x=>x.id===LEG_WS.id);
    if(LEG_WS.ersetz){ titel="Ersetzen"; inhalt=kfEin(L); }
    else { titel=A.length>1?`${A.length} ausgewählt`:"Bearbeiten"; inhalt=A.length>1?kfMehr(L,A):legWsSel(L); fuss=legWsFuss(L,A.length?A:e?[e]:[]); } }
  else if(S&&S.t==="z"&&zs.zp[S.i]){ const z=zs.zp[S.i], i=S.i, f=zs.felder.find(x=>x.id===z.feldId)||{}, bel=zsBelegt(z); titel=`Zähler ${i+1}`;
    inhalt=`<div class="leg-ws-g zs-ws-g"><span class="zs-zn${bel&&z.zweck?"":" leer"}">Z${i+1}</span><span><b>${esc(z.bez||zsTxt(ZS_ZWECK,z.zweck)||"Noch offen")}</b><small>${esc(`Zählerfeld ${zsFeldNr(zs,z.feldId)}${f.n===2?(z.pos?" · rechter Platz":" · linker Platz"):""}`)}</small></span></div>
      <div class="lbl leg-ws-lbl">Zähler</div><div class="leg-ll">${lz("zweck","Wofür",zsTxt(ZS_ZWECK,z.zweck)||"Noch offen")}${bel?lz("art","Zählerart",zsTxt(ZS_ART,z.art).replace(" (BKE-I)","")):""}
        ${bel?`<label class="leg-lz leg-lze"><span>Zählernummer</span><input data-zsws="nr" value="${esc(z.nr||"")}" placeholder="z. B. 1EBZ01…" ${zu?"readonly":""} autocomplete="off"></label><label class="leg-lz leg-lze"><span>Bezeichnung</span><input data-zsws="bez" value="${esc(z.bez||"")}" placeholder="z. B. Wohnung EG" ${zu?"readonly":""} autocomplete="off"></label>`:""}</div>
      ${bel?`<div class="lbl leg-ws-lbl">Über dem Zähler</div><div class="leg-ll">${lz("sls","SLS im NAR",zsTxt(ZS_SLS,z.sls)||"Keiner")}${z.sls&&z.sls!=="keiner"?lz("slsH","SLS-Hersteller",zsTxt(ZS_SLS_HERST,zsSlsH(zs,z))):zsWsVsZeile(L,z)}
        ${ZS_BEST.find(x=>x.k==="hs").p(zs)||zsBestHat(zs,z.feldId,"hs")?lz("hs","Hauptschalter",zsTxt(ZS_HS,zs.hs||zsHsStd(zs))):""}${lz("hlak","Hauptleitungsabzweig",zsBestHat(zs,z.feldId,"hlak")?zsTxt(ZS_HLAK,zs.hlak||zsHlakStd()):"Keine")}${lz("uss","Überspannungsschutz",zsTxt(ZS_USS,zs.uss||zsUssStd(zs)))}</div>
      <div class="lbl leg-ws-lbl">Unter dem Zähler</div><div class="leg-ll">${lz("einsp","Einspeisung",zs.einspeis===false?"Ohne Adapter":"Einspeiseadapter")}</div>
      <div class="leg-ll zs-ws-mehr"><button type="button" class="leg-lz" data-act="zsBestAuf" data-v="${esc(z.feldId)}" ${zu?"disabled":""}><span>Bestückung</span><b>${zs.bestand?"Bestand":zsBestOffen(zs,z.feldId)?zsBestOffen(zs,z.feldId)+" offen":"vollständig"}</b></button></div>`:`<p class="meta leg-ws-hinw">Der Platz bleibt frei – z. B. für eine spätere Wärmepumpe oder Wallbox.</p>`}
      <p class="meta leg-ws-hinw">SLS und Überspannungsschutz zeigt das Schrankbild an ihrem Platz; Überspannungsschutz gilt für den ganzen Schrank.</p>`; }
  else if(S&&S.t==="r"){ const ri=S.i, R=legReihen(L), r=R[ri], E=r?r.g.map(([e])=>e).filter(e=>e.art!=="res"):[], n=+L.teReihe||12, frei=r?kfElioFrei(L,r):n, ueberZ=/^über/.test(zsReiheOrt(L,ri));
    titel=zsWsTitelReihe(L,ri);
    const tip=[["haupt","Hauptschalter 3-polig","Lasttrennschalter"],["hlak","5er-Block","Pollmann HLAK 25 1/4"],["uess","Überspannungsschutz","Typ 2"]];
    inhalt=`<div class="leg-ws-g zs-ws-g"><span class="zs-zn">${zsReiheInfo(L,ri)?zsReiheInfo(L,ri).nr:ri+1}</span><span><b>${legReiheName(L,ri,true)} unter Stromkreise</b><small>${r?`${gkZahl(n-frei)} von ${n} TE belegt`:"noch leer"}</small></span></div>
      ${E.length?`<span class="kf-vbild zs-ws-vb">${kfVorlBild(E,L)}</span><div class="lbl leg-ws-lbl">Auf der Schiene</div><div class="leg-ll">${E.map(e=>`<div class="leg-lz zs-ws-ge"><span>${esc(legKzA(e.kz)||"")}</span><b>${esc(legWsName(e))}</b>${zu?"":`<button type="button" class="kf-ib" data-act="zsWsWeg" data-id="${esc(e.id)}" title="Entfernen">${icon("close")}</button>`}</div>`).join("")}</div>`:""}
      ${zu?"":`<div class="lbl leg-ws-lbl">NEOZED</div>${zsWsNeoHtml(L,frei)}<div class="lbl leg-ws-lbl">${ueberZ?"Typisch über dem Zähler":"Weitere Geräte"}</div><div class="kf-liste">${tip.map(([k,t,u])=>{ const te=kfGkTeil(KF_VG[k],L,t).te; return `<div class="kf-vl zs-ws-tip"><span class="kf-lt"><b>${esc(t)}</b><small>${esc(u)} · ${gkZahl(Math.round(te*2)/2)} TE</small></span><button type="button" class="kf-ib" data-act="zsWsRein" data-v="${k}" title="Einsetzen" ${te>frei+.01?"disabled":""}>${icon("add")}</button></div>`; }).join("")}</div>
        <div class="leg-wzk"><button type="button" class="btn-tonal" data-act="zsWsMehr">${icon("search")}Weitere Geräte …</button></div>
        <p class="meta leg-ws-hinw">Dieselbe Reihe wie „${legReiheName(L,ri,true)}“ unter Stromkreise – was hier eingesetzt wird, steht dort auch.</p>`}`; }
  else if(S&&S.t==="a"&&zs.apz){ titel="APZ"; inhalt=`<div class="leg-ws-g zs-ws-g"><span class="zs-zn zs-apzn">APZ</span><span><b>Abschlusspunkt Zählerplatz</b><small>${esc(`Feld ${zsFeldNr(zs,zs.apz.feldId)} · ${zs.apz.lage==="oben"?"oben":"unten"}`)}</small></span></div>
      <div class="leg-ll"><button type="button" class="leg-lz" data-act="zsApzAuf" ${zu?"disabled":""}><span>Lage</span><b>${zs.apz.lage==="oben"?"oben im Feld":"unten im Feld"}</b></button><button type="button" class="leg-lz" data-act="zsBestAuf" data-v="a" ${zu?"disabled":""}><span>Bestückung</span><b>${zs.bestand?"Bestand":zsBestOffen(zs,"a")?zsBestOffen(zs,"a")+" offen":"vollständig"}</b></button></div>`; }
  else if(S&&S.t==="f"&&zs.felder[S.i]){ const f=zs.felder[S.i]; titel=`${ZS_TYP[f.typ]||"Feld"} ${S.i+1}`;
    inhalt=`<div class="leg-ws-g zs-ws-g"><span class="zs-zn">${S.i+1}</span><span><b>${esc(titel)}</b><small>${esc(f.ab?zsAbText(f):f.typ==="v"?zsReihenFeld(zs,f,L.reihen)+" Reihen":"")}</small></span></div>
      <p class="meta leg-ws-hinw">Aufteilung, Reihen und Abschnitte ändern sich unter „Felder“.</p><div class="leg-wzk"><button type="button" class="btn-tonal" data-act="zsAufbau" ${zu?"disabled":""}>${icon("edit")}Felder bearbeiten</button>${f.typ==="v"?`<button type="button" class="btn-text" data-act="legTab" data-v="sk">Zu den Stromkreisen</button>`:""}</div>`; }
  else { ZSZ_L=L; try{ inhalt=zsKarteInnen(L,true,true); } finally { ZSZ_L=null; } fuss=zu?"":`<div class="leg-ws-fuss"><button type="button" data-act="zsWechsel">${icon("zsSchrank")}<span>Schrank wechseln</span></button><button type="button" data-act="zsAufbau">${icon("edit")}<span>Felder</span></button></div>`; }
  return `<aside class="vp leg-ws-r zs-ws-r${document.querySelector(".zs-ws-r")?"":" ein"}" role="dialog" aria-label="${esc(titel)}"><div class="vp-griff" title="Breite ändern"></div>
    <div class="vp-kopf">${S?kn("zsWsZu","Zurück zum Schrank","back"):""}<div class="vp-t"><b>${esc(titel)}</b></div></div>
    <div class="vp-in leg-ws-in">${inhalt}</div>${fuss}</aside>`; }
/* Werte am Zähler direkt im Schrank speichern */
function zsWsAendern(fn){ const L=legAkt(); if(!L||!L.zs||L.fertig) return; const zs=zsKopie(L.zs); fn(zs); L.zs=zsAbgleich(zs); if(+L.zs.hoehe) L.reihen=zsReihenSumme(L.zs,L.reihen)||L.reihen; legSpeichern(L); render(); }
function zsWsPick(b){ const L=legAkt(); if(!L||!L.zs||!ZSW.sel||ZSW.sel.t!=="z") return; const zs=L.zs, i=ZSW.sel.i, z=zs.zp[i]; if(!z) return; const k=b.dataset.k;
  const O={zweck:[ZS_ZWECK,z.zweck],art:[ZS_ART.map(x=>[x[0],x[1]]),z.art],sls:[ZS_SLS,z.sls||"keiner"],slsH:[ZS_SLS_HERST,zsSlsH(zs,z)],vs:[ZS_VS,z.vs?"D02":""],vsA:[ZS_VS_A,String(z.vs&&z.vs.a||"")],
    hs:[ZS_HS.map(x=>[x[0],x[1]]),zs.hs||zsHsStd(zs)],uss:[ZS_USS.map(x=>[x[0],x[1]]),zs.uss||zsUssStd(zs)],hlak:[ZS_HLAK.map(x=>[x[0],x[1]]),zsBestHat(zs,z.feldId,"hlak")?(zs.hlak||zsHlakStd()):"keiner"],einsp:[[["ja","Einspeiseadapter"],["nein","Ohne Adapter"]],zs.einspeis===false?"nein":"ja"]}[k];
  if(!O) return; kfMenu(b,O[0],O[1],v=>zsWsAendern(Z=>{ const q=Z.zp[i];
    if(k==="zweck"){ q.zweck=v; if(zsBelegt(q)&&!q.sls) q.sls="E35"; }
    else if(k==="art") q.art=v; else if(k==="sls"){ q.sls=v; if(v!=="keiner") delete q.vs; } else if(k==="slsH") q.slsH=v;
    else if(k==="vs"){ if(v) q.vs={art:"D02",a:(q.vs&&q.vs.a)||""}; else delete q.vs; } else if(k==="vsA"&&q.vs) q.vs.a=v;
    else if(k==="hs") Z.hs=v; else if(k==="uss") Z.uss=v; else if(k==="einsp") Z.einspeis=v==="ja";
    else if(k==="hlak"){ Z.best=Z.best||{}; Z.best[q.feldId]=Z.best[q.feldId]||{}; if(v==="keiner") delete Z.best[q.feldId].hlak; else { Z.best[q.feldId].hlak=true; Z.hlak=v; } } })); }
/* Gerät auf eine Hutschiene setzen: fehlende Reihen davor werden als leere Reihen angelegt, damit die Nummer zur Schiene passt */
function zsWsRein(k,teil){ const L=legAkt(); if(!L||L.fertig||!ZSW.sel||ZSW.sel.t!=="r") return; const ri=ZSW.sel.i, E=legE(L), n=+L.teReihe||12;
  if(L.zs&&+L.reihen&&+L.reihen<zsReihenPlaetze(L.zs).length) L.reihen=zsReihenPlaetze(L.zs).length;   /* Hutschiene im Zählerfeld zählt mit */
  while(legReihen(L).length<ri){ const e=legLeer(n); if(E.length) e.umbruch=true; E.push(e); }
  const R=legReihen(L), r=R[ri], t=teil||kfGkTeil(KF_VG[k],L,{neozed:"NEOZED D02 3-polig 63 A",haupt:"Hauptschalter 3-polig",hlak:"Pollmann HLAK 25 1/4 5-polig",uess:"Überspannungsschutz Typ 2"}[k],{neozed:"F",haupt:"Q",hlak:"X",uess:"F"}[k]);
  if(r){ const g2=r.g.filter(([e])=>e.art!=="res"); LEG_WS.marke={nach:g2.length?g2[g2.length-1][1]:r.g[0][1],neu:false,...(g2.length?{}:{statt:true})}; } else LEG_WS.marke={nach:E.length-1,neu:true};
  LEG_WS.ersetz=null; LEG_WS.anz=1; kfRein(L,[t],t.bez+" eingesetzt"); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="zsWs"]'); if(!b||b.disabled) return; const a=b.dataset.act; const L=legAkt(); if(!L) return;
  if(a==="zsWsLeer"){ if(e.target.closest(".zs-ki-h button")) return; zsWsAwZu(); ZSW.sel=null; render(); return; }
  e.stopPropagation(); e.preventDefault();
  if(a==="zsWsZ"){ zsWsAwZu(); ZSW.sel={t:"z",i:+b.dataset.i}; render(); return; }
  if(a==="zsWsE"){ zsWsAwZu(); const id=b.dataset.id; if(e.ctrlKey||e.metaKey||e.shiftKey){ LEG_WS.ids=[...new Set([...(LEG_WS.ids||[]),...(LEG_WS.id?[LEG_WS.id]:[]),id])]; } else LEG_WS.ids=[id]; LEG_WS.id=id; LEG_WS.tab="sel"; LEG_WS.ersetz=null; ZSW.sel={t:"e"}; render(); return; }
  if(a==="zsWsR"){ zsWsAwZu(); ZSW.sel={t:"r",i:+b.dataset.i}; render(); return; }
  if(a==="zsWsA"){ zsWsAwZu(); ZSW.sel=null; render(); zsBearbeiten("apz"); return; }
  if(a==="zsWsF"){ const i=+b.dataset.i; if(AW&&AW.typ==="zs"&&AW.modus==="felder"){ AW.feldSel=i; AW.abPlus=false; zsEdNeu(); return; } zsWsAwZu(); ZSW.sel=null; render(); zsBearbeiten("felder"); if(AW){ AW.feldSel=i; zsZeigen(); } return; }
  if(a==="zsWsZu"){ ZSW.sel=null; render(); return; }
  if(a==="zsWsP"){ zsWsPick(b); return; }
  if(a==="zsWsRein"){ zsWsRein(b.dataset.v); return; }
  if(a==="zsWsNeo"){ const k=b.dataset.k, v=b.dataset.v; ZSW.neo=ZSW.neo||{g:"D02",p:3,a:"35",bild:""}; if(k==="g"){ ZSW.neo.g=v; ZSW.neo.a=v==="D01"?"16":"35"; ZSW.neo.bild=""; } else if(k==="p"){ ZSW.neo.p=+v; ZSW.neo.bild=""; } else ZSW.neo[k]=v; render(); return; }
  if(a==="zsWsNeoRein"){ const t=zsWsNeoTeil(L); if(t) zsWsRein("",t); return; }
  if(a==="zsWsVsUm"){ zsWsVsUm(L,+b.dataset.i); return; }
  if(a==="zsWsWeg"){ const E=legE(L), i=E.findIndex(x=>x.id===b.dataset.id); if(i<0) return; const alt=JSON.stringify(E), x=E[i]; E.splice(i,1,legLeer(legTE(x,L))); if(x.umbruch) E[i].umbruch=true; legSpeichern(L); render();
    toast(`${legWsName(x)} entfernt`,"Rückgängig",()=>{ const L2=legAkt(); if(!L2) return; L2.eintraege=JSON.parse(alt); legSpeichern(L2); render(); }); return; }
  if(a==="zsWsMehr"){ const ri=ZSW.sel&&ZSW.sel.i, R=legReihen(L), r=R[ri]; if(r){ const g2=r.g.filter(([x])=>x.art!=="res"); LEG_WS.marke={nach:g2.length?g2[g2.length-1][1]:r.g[0][1],neu:false,...(g2.length?{}:{statt:true})}; } else LEG_WS.marke={nach:legE(L).length-1,neu:true};
    LEG_WS.tab="ein"; LEG_WS.id=null; LEG_WS.ids=[]; LEG_WS.zu=false; LEG_WS.kat="st"; META.legAnsicht="verteiler"; metaSave(); nav.tab="sk"; render(); setTimeout(()=>{ const el=document.querySelectorAll(".leg-reihe")[ri]; if(el) el.scrollIntoView({block:"center",behavior:"smooth"}); },60); return; }
},true);
document.addEventListener("change",e=>{ const t=e.target; if(!t||!t.dataset||!t.dataset.zsws||!ZSW.sel||ZSW.sel.t!=="z") return; const i=ZSW.sel.i, k=t.dataset.zsws, v=t.value.trim(); zsWsAendern(Z=>{ if(Z.zp[i]) Z.zp[i][k]=v; }); });

/* Fenster des Zählerschranks liegen am PC im Seitenbereich (Max 18.12.2026: „alles nur noch in diesem Seitenbereich“) */
const zsWsAn=()=>!!document.querySelector(".zs-ws-r")&&!!(LEG_WS_MQ&&LEG_WS_MQ.matches);
function zsWsDlg(){ const d=document.getElementById("dlg"); if(!d||d.hidden||!zsWsAn()) return; d.classList.add("im-ws"); const sc=document.getElementById("scrim"); if(sc){ sc.hidden=true; sc.classList.remove("dim"); } }
function zsWsAwZu(){ const d=document.getElementById("dlg"); if(d&&d.classList.contains("im-ws")){ if(typeof AW!=="undefined") AW=null; closeOverlays(); } }
/* Schrankbild links neu zeichnen (z. B. beim Bearbeiten der Felder im Seitenbereich) – ohne den Rest der Seite */
function zsWsBildNeu(){ const el=document.querySelector(".zs-ws-bild"); if(!el) return; const L=legAkt(); if(!L||!L.zs) return; const t=document.createElement("div"); t.innerHTML=zsWsView(L); const n=t.querySelector(".zs-ws-bild"); if(n) el.innerHTML=n.innerHTML; }

/* ===== NEOZED als echtes Gerät (Max 18.12.2026: „es ist ja ein Sicherungselement“) =====
   Größe D01/D02, 1- oder 3-polig, Nennstrom, Bauform = Bild aus dem Katalog (Hager LD04x, Mersen INNOZED, Bestand). */
const ZS_NEO_A={D01:["2","4","6","10","13","16"],D02:["20","25","35","50","63"]};
function zsNeoBilder(g,p){ if(typeof GK_INDEX==="undefined") return []; const pol=p===3?/^3P/:/^1P$/;
  return GK_INDEX.filter(a=>!a.isExampleAssembly&&/^Schutz - (NEOZED|Sicherungen)/.test(a.category)&&new RegExp(g,"i").test(a.model)&&pol.test((a.params||{}).poles||"")&&!/3\+N|1\+N/.test(a.model))
    .sort((x,y)=>(x.manufacturer==="Hager"?0:x.manufacturer==="Unbekannt"?2:1)-(y.manufacturer==="Hager"?0:y.manufacturer==="Unbekannt"?2:1)); }
const zsNeoName=a=>a.manufacturer==="Hager"?`Hager ${a.model.replace(/\s*\(D0\d\)/,"")}`:a.manufacturer==="Unbekannt"?a.model.replace(/^NEOZED D0\d 3-polig · /,"Bestand · ").replace(/ · /g," "):`${a.manufacturer} ${a.series}${(a.params||{}).ratedCurrentA?" "+a.params.ratedCurrentA+" A":""} ${/ohne/i.test(a.model)?"ohne Kappen":/kappen/i.test(a.model)?"mit Kappen":""}`.trim();
function zsWsNeoTeil(L){ const N=ZSW.neo||{g:"D02",p:3,a:"35",bild:""}, B=zsNeoBilder(N.g,N.p), a=B.find(x=>x.id===N.bild)||B[0];
  const t=a?kfGkTeil(a.id,L,"","F"):{art:"ge",pole:N.p,te:N.p===3?4.5:1.5,kb:"F"}; return {...t,art:"ge",bez:`NEOZED ${N.g} ${N.p}-polig ${N.a} A`,schutz:`${N.g} ${N.a} A`,pole:N.p}; }
function zsWsNeoHtml(L,frei){ const N=ZSW.neo=ZSW.neo||{g:"D02",p:3,a:"35",bild:""}, B=zsNeoBilder(N.g,N.p), akt=B.find(x=>x.id===N.bild)||B[0], t=zsWsNeoTeil(L);
  const c=(k,v,txt,an)=>`<button type="button" data-act="zsWsNeo" data-k="${k}" data-v="${esc(v)}" aria-pressed="${!!an}">${esc(txt)}</button>`;
  return `<div class="kf-konf zs-neo"><span class="kf-prev">${akt?kfImg(akt):""}</span><div>
    <div class="kf-zwei"><div><div class="kf-zt">Größe</div><div class="kf-z">${["D01","D02"].map(g=>c("g",g,g,N.g===g)).join("")}</div></div><div><div class="kf-zt">Pole</div><div class="kf-z">${[1,3].map(q=>c("p",q,q+"-polig",N.p===q)).join("")}</div></div></div>
    <div class="kf-zt">Nennstrom</div><div class="kf-z">${ZS_NEO_A[N.g].map(a=>c("a",a,a+" A",N.a===a)).join("")}</div>
    ${B.length>1?`<div class="kf-zt">Bauform</div><div class="kf-z zs-neo-b">${B.map(a=>c("bild",a.id,zsNeoName(a),a===akt)).join("")}</div>`:""}
    <div class="kf-zt kf-art">${esc(`${gkZahl(Math.round(t.te*100)/100)} TE`)}</div></div></div>
    <div class="kf-anz"><button type="button" class="btn-filled kf-go" data-act="zsWsNeoRein" ${t.te>frei+.01?"disabled":""}>${esc(`NEOZED ${N.g} ${N.p}-polig ${N.a} A einsetzen`)}</button></div>`; }
/* Schiene über einem Zähler: im klassischen Zählerfeld die angehängte Schiene, im frei aufgeteilten die letzte Schiene über dem Zähler */
function zsZpReihe(zs,z){ const P=zsReihenPlaetze(zs), f=zs.felder.find(x=>x.id===z.feldId); if(!f) return -1;
  if(!f.ab) return P.findIndex(q=>q.zf&&q.feldId===f.id);
  const zo=zsAbPos(f).find(o=>o.x.t==="z"&&(z.pos||0)>=o.pos&&(z.pos||0)<o.pos+(o.x.n===2?2:1)); let r=-1; P.forEach((q,i)=>{ if(q.feldId===f.id&&zo&&q.mm<zo.y) r=i; }); return r; }
function zsWsVsZeile(L,z){ const zs=L.zs, i=zs.zp.indexOf(z), ri=zsZpReihe(zs,z), R=legReihen(L), r=ri>=0?R[ri]:null;
  const N=r?r.g.map(([e])=>e).filter(e=>/neozed|diazed|\bd0[123]\b/i.test(`${e.bez} ${e.schutz}`)||typeof legIstSicherung==="function"&&legIstSicherung(e)&&e.art==="ge"):[];
  if(z.vs&&!N.length) return `<button type="button" class="leg-lz" data-act="zsWsVsUm" data-i="${i}" ${L.fertig?"disabled":""}><span>Vorsicherung</span><b>NEOZED D02${z.vs.a?" "+z.vs.a+" A":""} · als Gerät übernehmen</b></button>`;
  return ri<0?"":`<button type="button" class="leg-lz" data-act="zsWsR" data-i="${ri}"><span>Vorsicherung</span><b>${esc(N.length?N.map(e=>e.bez).join(", "):"Keine – auf der Hutschiene einsetzen")}</b></button>`; }
/* alte Angabe „Vorsicherung NEOZED“ am Zähler → echtes Gerät auf der Schiene über dem Zähler */
function zsWsVsUm(L,i){ const z=L.zs.zp[i]; if(!z||!z.vs) return; const ri=zsZpReihe(L.zs,z); if(ri<0) return; const a=String(z.vs.a||"");
  ZSW.neo={g:"D02",p:3,a:ZS_NEO_A.D02.includes(a)?a:"35",bild:""}; ZSW.sel={t:"r",i:ri}; const vor=legE(L).filter(e=>e.art!=="res").length;
  zsWsRein("",zsWsNeoTeil(L)); const L2=legAkt(); if(!L2||legE(L2).filter(e=>e.art!=="res").length<=vor) return; const zs=zsKopie(L2.zs); delete zs.zp[i].vs; L2.zs=zsAbgleich(zs); legSpeichern(L2); render(); }
