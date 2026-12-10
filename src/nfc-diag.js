/* ===== NFC-Diagnose für Wiha-Prüfgeräte (1.89.0, 02.12.2026) – NUR LESEN =====
   Labor › Diagnose › „NFC-Diagnose Wiha“ (Rolle „Entwickler“). Ziel des ersten Praxistests: die App liest beim PAT ONE
   exakt dieselben Nutzdaten wie die App „NFC Tools“. Für den MFT ONE werden zunächst nur Referenzdaten gesammelt.

   Grundsätze (Max 02.12.2026):
   - Es gibt KEINE Schreib-, Lösch- oder Formatierfunktion für NFC. Benutzt wird nur NDEFReader.scan(), nie write()/makeReadOnly().
   - Nichts geht automatisch in Prüfprotokolle, keine eigene PASS/FAIL-Bewertung. Scans liegen nur auf diesem Gerät (IndexedDB „irrgang_nfc“).
   - Bytes bleiben bytegenau: aus dem DataView wird eine Kopie der Bytes gezogen, daraus HEX und Base64. Nie erst Text und daraus Bytes.
   - Eingelesene Inhalte sind Daten: alles wird escaped angezeigt, URLs werden nie als Link gesetzt oder geöffnet.
   - Zwei getrennte Geräteprofile. Gemeinsam sind nur die Lesefunktionen; Decoder hängen am Profil. Der MFT ONE hat (noch) keinen Decoder,
     das PAT-Format wird nicht auf ihn übertragen. Die Profilwahl ist eine Angabe des Benutzers, keine Geräteerkennung.
   Web NFC gibt es nur in Chrome auf Android (sichere Seite, oberster Rahmen). iPhone/iPad: kein Web NFC.
   Achtung Web NFC: Bei Text-Datensätzen liefert der Browser in „data“ nur den Text – ohne Statusbyte und Sprachcode. Darum führt der
   NFC-Tools-Import beides: die komplette NDEF-Nutzlast und die Bytes, die Web NFC liefern würde (für den Vergleich). */

Object.assign(IC,{
  nfc:"M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 18H4V4h16v16zM18 6h-5c-1.1 0-2 .9-2 2v2.28c-.6.35-1 .98-1 1.72 0 1.1.9 2 2 2s2-.9 2-2c0-.74-.4-1.38-1-1.72V8h3v8H8V8h2V6H6v12h12V6z",
  nfcDl:"M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z",
  nfcVgl:"M10 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h5v2h2V1h-2v2zm0 15H5l5-6v6zm9-15h-5v2h5v13l-5-6v9h5c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"});

/* ---- Geräteprofile: getrennt, Decoder je Profil ---- */
const NFC_PROFILE={
  pat:{k:"pat",id:"wiha-pat-one",name:"Wiha PAT ONE",art:"Gerätetester",bereich:"Geräteprüfung",decoder:"pat-experimentell-1"},
  mft:{k:"mft",id:"wiha-mft-one",name:"Wiha MFT ONE",art:"Installationstester",bereich:"Anlagenprüfung / E-Check",decoder:"mft-experimentell-1"}};
const NFC_FORMAT="irrgang-nfc-diagnose", NFC_FORMAT_V=1;

/* ---- gemeinsame Lesefunktionen (für beide Profile) ---- */
const nfcHex=u=>Array.from(u||[],b=>b.toString(16).toUpperCase().padStart(2,"0")).join(" ");
function nfcB64(u){ let s=""; for(let i=0;i<(u?u.length:0);i++) s+=String.fromCharCode(u[i]); return btoa(s); }
function nfcAusHex(h){ const t=String(h||"").replace(/[^0-9a-fA-F]/g,""); const u=new Uint8Array(t.length>>1); for(let i=0;i<u.length;i++) u[i]=parseInt(t.substr(i*2,2),16); return u; }
/* exakte Kopie der Bytes eines DataView (byteOffset beachten – der Puffer dahinter kann größer sein) */
function nfcBytes(dv){ if(!dv) return new Uint8Array(0); if(dv instanceof Uint8Array) return new Uint8Array(dv); return new Uint8Array(dv.buffer.slice(dv.byteOffset,dv.byteOffset+dv.byteLength)); }
/* Textdarstellung nur, wenn die Bytes sauber als Text lesbar sind (keine Steuerzeichen außer Tab/Zeilenumbruch) */
function nfcText(u,enc){ if(!u||!u.length) return null;
  try{ const t=new TextDecoder(enc||"utf-8",{fatal:true}).decode(u); return /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(t)?null:t; }catch(e){ return null; } }
/* Datensatz aus Web NFC (NDEFRecord) → Diagnose-Datensatz */
function nfcAusWebNfc(r,nr){ const u=nfcBytes(r.data);
  return {nr,recordType:r.recordType||"",mediaType:r.mediaType||null,id:r.id||null,encoding:r.encoding||null,lang:r.lang||null,
    laenge:u.length,hex:nfcHex(u),base64:nfcB64(u),text:r.recordType==="text"?nfcText(u,r.encoding||"utf-8"):nfcText(u),
    hinweis:r.recordType==="text"?"Web NFC liefert bei Text-Datensätzen nur den Text – ohne Statusbyte und Sprachcode":null}; }

/* ---- NFC-Tools-Speicherexport (Intel HEX) ---- */
function nfcIntelHex(txt){ const mem=new Map(), fehler=[]; let basis=0, ende=false;
  String(txt||"").split(/\r?\n/).forEach((z,i)=>{ z=z.trim(); if(!z||ende) return;
    if(z[0]!==":"){ fehler.push(`Zeile ${i+1}: beginnt nicht mit „:“`); return; }
    const b=nfcAusHex(z.slice(1)); if(b.length<5||z.length!==1+b.length*2){ fehler.push(`Zeile ${i+1}: unvollständig`); return; }
    const n=b[0], adr=(b[1]<<8)|b[2], typ=b[3]; if(b.length!==n+5){ fehler.push(`Zeile ${i+1}: Länge passt nicht`); return; }
    if(b.reduce((s,x)=>s+x,0)&0xFF) fehler.push(`Zeile ${i+1}: Prüfsumme falsch`);
    if(typ===0) for(let k=0;k<n;k++) mem.set(basis+adr+k,b[4+k]);
    else if(typ===1) ende=true;
    else if(typ===2) basis=((b[4]<<8)|b[5])*16;
    else if(typ===4) basis=((b[4]<<8)|b[5])*65536; });
  if(!mem.size) return {bytes:new Uint8Array(0),start:0,luecken:0,fehler:fehler.length?fehler:["Keine Daten gefunden"]};
  const A=[...mem.keys()], lo=Math.min(...A), hi=Math.max(...A), u=new Uint8Array(hi-lo+1); let luecken=0;
  for(let a=lo;a<=hi;a++){ if(mem.has(a)) u[a-lo]=mem.get(a); else luecken++; }
  return {bytes:u,start:lo,luecken,fehler}; }
/* NDEF-Nachricht im Speicherabbild finden: Typ 2 (CC ab Byte 12), Typ 5 (CC ab Byte 0), sonst Suche nach dem NDEF-TLV */
function nfcTlv(m,i){ while(i<m.length){ const t=m[i]; if(t===0x00){ i++; continue; } if(t===0xFE) return null; if(i+1>=m.length) return null;
    let l=m[i+1], k=i+2; if(l===0xFF){ l=(m[i+2]<<8)|m[i+3]; k=i+4; }
    if(t===0x03) return k+l<=m.length?{off:k,len:l}:null; i=k+l; } return null; }
function nfcNdefFinden(m){
  if(m.length>16&&m[12]===0xE1){ const t=nfcTlv(m,16); if(t) return {...t,layout:"Typ 2 (z. B. NTAG)"}; }
  if(m[0]===0xE1||m[0]===0xE2){ const t=nfcTlv(m,m[2]===0?8:4); if(t) return {...t,layout:"Typ 5 (ISO 15693)"}; }
  for(let i=0;i+2<m.length;i++){ if(m[i]!==0x03) continue; const t=nfcTlv(m,i); if(!t||!t.len) continue;
    try{ const R=nfcNdef(m.slice(t.off,t.off+t.len)); if(R.length&&R.ok) return {...t,layout:"gefunden per Suche (Aufbau unbekannt)"}; }catch(e){} }
  if(m.length&&(m[0]&0x80)){ try{ const R=nfcNdef(m); if(R.ok) return {off:0,len:m.length,layout:"reine NDEF-Nachricht"}; }catch(e){} }
  return null; }
/* NDEF-Nachricht → Datensätze. „daten“ = was Web NFC als data liefern würde, „payload“ = komplette NDEF-Nutzlast */
const NFC_WK={T:"text",U:"url",Sp:"smart-poster"};
function nfcNdef(b){ const R=[]; let i=0, ok=false;
  while(i<b.length){ const h=b[i++], me=!!(h&0x40), cf=!!(h&0x20), sr=!!(h&0x10), il=!!(h&0x08), tnf=h&7;
    const tl=b[i++]; let pl; if(sr) pl=b[i++]; else { pl=((b[i]<<24)>>>0)+(b[i+1]<<16)+(b[i+2]<<8)+b[i+3]; i+=4; }
    const idl=il?b[i++]:0; const typ=b.slice(i,i+tl); i+=tl; const id=b.slice(i,i+idl); i+=idl;
    if(i+pl>b.length) throw new Error("NDEF-Datensatz abgeschnitten");
    const payload=b.slice(i,i+pl); i+=pl; const typT=new TextDecoder().decode(typ);
    let recordType="unknown", mediaType=null, daten=payload, encoding=null, lang=null, hinweis=null;
    if(tnf===0) recordType="empty"; else if(tnf===1) recordType=NFC_WK[typT]||(":"+typT); else if(tnf===2){ recordType="mime"; mediaType=typT; }
    else if(tnf===3) recordType="absolute-url"; else if(tnf===4) recordType=typT; else if(tnf===5) recordType="unknown"; else recordType="tnf-"+tnf;
    if(recordType==="text"&&payload.length){ const s=payload[0], ll=s&0x3F; encoding=s&0x80?"utf-16":"utf-8"; lang=new TextDecoder().decode(payload.slice(1,1+ll)); daten=payload.slice(1+ll); }
    if(recordType==="url") hinweis="Bei URL-Datensätzen ist nicht sicher, welche Bytes Web NFC liefert – Vergleich nur bedingt aussagekräftig";
    if(cf) hinweis="Datensatz ist gestückelt (Chunk) – nur roh übernommen";
    R.push({nr:R.length+1,recordType,mediaType,id:idl?nfcHex(id):null,encoding,lang,laenge:daten.length,hex:nfcHex(daten),base64:nfcB64(daten),
      text:recordType==="text"?nfcText(daten,encoding):nfcText(daten),hinweis,
      ndef:{tnf,typ:typT,flags:nfcHex([h]),payloadLaenge:payload.length,payloadHex:nfcHex(payload),payloadBase64:nfcB64(payload)}});
    if(me){ ok=true; break; } }
  R.ok=ok&&i===b.length; return R; }
function nfcAusExport(txt){ const H=nfcIntelHex(txt); if(!H.bytes.length) return {fehler:H.fehler,records:[]};
  const f=nfcNdefFinden(H.bytes); if(!f) return {fehler:[...H.fehler,"Keine NDEF-Nachricht im Speicherabbild gefunden"],records:[],speicher:H};
  let R=[]; try{ R=nfcNdef(H.bytes.slice(f.off,f.off+f.len)); }catch(e){ return {fehler:[...H.fehler,e.message],records:[],speicher:H}; }
  return {fehler:H.fehler,records:R.map(r=>r),layout:f.layout,ndefOffset:f.off,ndefLaenge:f.len,speicher:H}; }

/* ---- Vergleich zweier Scans (z. B. App gegen NFC-Tools-Export): Typ, Länge, Bytes ---- */
function nfcVergleich(A,B){ const n=Math.max(A.length,B.length), Z=[];
  for(let i=0;i<n;i++){ const a=A[i], b=B[i];
    if(!a||!b){ Z.push({nr:i+1,ok:false,t:a?"fehlt im zweiten Scan":"fehlt im ersten Scan"}); continue; }
    if(a.recordType!==b.recordType||(a.mediaType||"")!==(b.mediaType||"")){ Z.push({nr:i+1,ok:false,t:`Typ verschieden: ${a.recordType}${a.mediaType?" "+a.mediaType:""} / ${b.recordType}${b.mediaType?" "+b.mediaType:""}`}); continue; }
    if(a.hex===b.hex){ Z.push({nr:i+1,ok:true,t:`${a.laenge} Bytes bytegleich`,bedingt:a.recordType==="url"}); continue; }
    const x=a.hex.split(" ").filter(Boolean), y=b.hex.split(" ").filter(Boolean); let k=0; while(k<x.length&&k<y.length&&x[k]===y[k]) k++;
    Z.push({nr:i+1,ok:false,t:x.length!==y.length?`Länge verschieden: ${x.length} / ${y.length} Bytes, erste Abweichung bei Byte ${k}`:`erste Abweichung bei Byte ${k}`}); }
  return Z; }

/* ---- Decoder: nur PAT ONE, ausdrücklich experimentell (Hypothese vom 02.12.2026, an zwei Fällen abgeleitet) ---- */
const NFC_PAT_FELDER=[["RPE",4,"Ω"],["IEA",10,"mA"],["RISO",12,"MΩ"]];
function nfcPatExperimentell(records){
  const bin=records.find(r=>r.recordType==="mime"&&r.mediaType==="application/octet-stream");
  const txt=records.find(r=>r.recordType==="text");
  if(!bin) return {passt:false,grund:"Kein Datensatz application/octet-stream gefunden"};
  const b=nfcAusHex(bin.hex);
  if(b.length!==20) return {passt:false,grund:`Binärer Datensatz hat ${b.length} statt 20 Bytes – Hypothese gilt nur für 20 Bytes`};
  const felder=NFC_PAT_FELDER.map(([name,o,einheit])=>{ const w=b[o]|(b[o+1]<<8);
    return {name,offset:o,bytes:nfcHex([b[o],b[o+1]]),wort:"0x"+w.toString(16).toUpperCase().padStart(4,"0"),leer:w===0,
      unten11:w&0x07FF,kandidat:w?(w&0x07FF)/100:null,oben5:(w>>11).toString(2).padStart(5,"0"),einheitVermutet:einheit}; });
  const belegt=new Set(NFC_PAT_FELDER.flatMap(([,o])=>[o,o+1]));
  const rest=[]; for(let i=0;i<b.length;i++){ if(belegt.has(i)) continue; let k=i; while(k+1<b.length&&!belegt.has(k+1)) k++; rest.push(`Byte ${i}${k>i?"–"+k:""}: ${nfcHex(b.slice(i,k+1))}`); i=k; }
  return {passt:true,bestaetigt:false,decoder:"pat-experimentell-1",felder,unzugeordnet:rest,textFelder:txt&&txt.text?txt.text.split(","):null}; }
/* ---- MFT ONE: experimentelle Decodierung (09.12.2026, aus 3 Vergleichsmessungen: Auto-Sequenz, Zs, Zi) ----
   Datensatz 1 (application/octet-stream, 64 oder 128 Byte): Bytes 2–7 Zeitstempel (Jahr seit 1970, Monat, Tag, Sekunde, Minute, Stunde),
   Byte 15 Messart. Messwerte als 2 Byte Zahl (little endian) + 1 Byte Kommastellen. Spannungen offenbar in 0,1-V-Schritten (Kommabyte 0).
   Datensatz 2 (Text): Seriennummer, Datum (Bedeutung offen), Firmware. Nichts davon ist bestätigt – nur Anzeige in der Diagnose. */
const NFC_MFT_ARTEN={0x7E:"Auto-Sequenz",0x82:"Zi (Netzimpedanz)",0x83:"Zs, no Trip",0x84:"RCD"};
/* RCD (0x84), entschlüsselt am 10.12.2026 aus 11 Vergleichsscans: Byte 16 Modus, 17 IΔN, 18 Typ (×4) + S (+2), 20 Grenze, 21 MD/PD.
   Messfelder je 3 Byte: Wert LE16 + Steuerbyte (Bit 7 = „>“, untere Bits = Nachkommastellen); 0x270F = Überlauf; alles 0 = kein Wert.
   Byte 57 Bit 3 = bestanden. Byte 19 vermutlich Faktor, Polarität noch nicht gemessen. */
const NFC_RCD_MODUS={0:"Zeit",1:"Strom",2:"Auto (vermutet)",3:"Uc"};
const NFC_RCD_IDN=[6,10,30,100,300,500,650,1000];
const NFC_RCD_TYP=["AC","A, F","B, B+","EVSE"];
const NFC_MFT_FELDER={
  0x7E:[["U L-PE",28,"V","z10"],["U (2. Wert)",31,"V","z10"],["Zi",37,"Ω"],["Zs",40,"Ω"],["Ik (Zi)",67,"A"],["Ik (Zs)",70,"A"],["RCD Ub",73,"V","z10"],["RCD t",76,"ms"],["RCD I (+)",43,"mA"],["RCD I (−)",91,"mA"]],
  0x82:[["Zi",28,"Ω"],["Ik",31,"A"],["Lim",26,"A","z10w"],["F Ik",52,"","z100w"]],
  0x83:[["Zs",28,"Ω"],["Ik",31,"A"],["F Ik",52,"","z100w"]]};
const nfcRcdFelder=modus=>modus===3?[["Uc",34,"V","z10"],["Rl",31,"Ω"]]:[["t",28,"ms"],...(modus===1?[["I",31,"mA"]]:[]),["Uc",34,"V","z10"]];
function nfcRcdEinst(b){ const t=b[18], evse=(t>>2)===3, idn=NFC_RCD_IDN[b[17]];
  return [["Modus",NFC_RCD_MODUS[b[16]]||`unbekannt (${b[16]})`],["IΔN",idn!=null?idn+" mA":`unbekannt (${b[17]})`],
    ["Typ",(NFC_RCD_TYP[t>>2]||`unbekannt (${t})`)+(evse?(b[21]?" · RDC-PD":" · RDC-MD"):(t&2?" · S":" · G"))],
    ["Grenze Uc",b[20]===1?"25 V":b[20]===0?"50 V":`unbekannt (${b[20]})`],["Ergebnis",b.length>57?(b[57]&8?"bestanden":"nicht bestanden"):"–"]]; }
function nfcMftExperimentell(records){ const r=records.find(x=>x.mediaType==="application/octet-stream"), t=records.find(x=>x.recordType==="text");
  if(!r) return {passt:false,grund:"Kein Datensatz application/octet-stream gefunden."};
  const b=nfcAusHex(r.hex); if(b.length<34) return {passt:false,grund:"Datensatz zu kurz ("+b.length+" Bytes)."};
  const hx=(o,n)=>nfcHex(b.slice(o,o+n)), w=o=>b[o]|(b[o+1]<<8);
  const zeit=`${String(b[4]).padStart(2,"0")}.${String(b[3]).padStart(2,"0")}.${1970+b[2]} ${String(b[7]).padStart(2,"0")}:${String(b[6]).padStart(2,"0")}:${String(b[5]).padStart(2,"0")}`;
  const art=b[15], F=art===0x84?nfcRcdFelder(b[16]):NFC_MFT_FELDER[art]||[];
  const felder=F.filter(([,o])=>o+1<b.length).map(([name,o,einheit,m])=>{ let v, bytes;
    if(m==="z10w"){ v=w(o)/10; bytes=hx(o,2); } else if(m==="z100w"){ v=w(o)/100; bytes=hx(o,2); }
    else { const k=b[o+2]||0; bytes=hx(o,3);
      if(!w(o)&&!k) return {name,offset:o,bytes,wert:null,leer:true,einheit};
      if(w(o)===0x270F) return {name,offset:o,bytes,wert:null,ueberlauf:true,einheit};
      v=m==="z10"?w(o)/10:w(o)/Math.pow(10,k&0x0F); if(k&0x80) return {name,offset:o,bytes,wert:v,groesser:true,einheit}; }
    return {name,offset:o,bytes,wert:v,einheit}; });
  const ascii=o=>{ let x=""; for(let i=o;i<b.length&&b[i]>=0x20&&b[i]<0x7F;i++) x+=String.fromCharCode(b[i]); return x; };
  const texte=art===0x82?[["Typ",ascii(17)],["Abschaltzeit",ascii(21)]].filter(x=>x[1]):[];
  return {passt:true,bestaetigt:false,decoder:"mft-experimentell-1",zeit,art:NFC_MFT_ARTEN[art]||`unbekannt (0x${art.toString(16).toUpperCase()})`,artCode:"0x"+art.toString(16).toUpperCase(),felder,texte,einst:art===0x84?nfcRcdEinst(b):[],
    textFelder:t&&t.text?t.text.split(","):null}; }
const NFC_DECODER={"pat-experimentell-1":nfcPatExperimentell,"mft-experimentell-1":nfcMftExperimentell};
function nfcDeutung(scan){ const P=NFC_PROFILE[scan&&scan.profil&&scan.profil.k]; if(!P||!P.decoder||!NFC_DECODER[P.decoder]) return null; return NFC_DECODER[P.decoder](scan.records||[]); }

/* ---- Messliste zum Entschlüsseln (09.12.2026): was noch gemessen werden muss, mit Fortschritt ----
   stand: "fertig" = Format bekannt, "teil" = teilweise bekannt, "offen". Gemessen = mindestens ein Scan ist dem Punkt zugeordnet
   (Punkt antippen, dann scannen). opt = nur wenn möglich (400 V, Erdspieße, Adapter), zählt nicht zum Fortschritt.
   Quelle der Funktionen: Wiha-Bedienungsanleitungen MFT one (47216–47219) und PAT one (47220–47223). */
const NFC_PLAN={
  mft:[
    {k:"m-auto",t:"AUTO-Prüfreihe",s:"Standardeinstellung",stand:"fertig",art:0x7E},
    {k:"m-zs",t:"Zs ohne Auslösung (std. RCD)",s:"Steckdose, Typ gG 2 A",stand:"fertig",art:0x83},
    {k:"m-zi",t:"Zi Netz L-N",s:"Steckdose",stand:"fertig",art:0x82},
    {k:"m-zs-orcd",t:"Zs ohne RCD (o.RCD)",s:"Steckdose; einmal direkt, einmal am Ende der 50-m-Leitung",stand:"offen"},
    {k:"m-zs-alt",t:"Zs alt. RCD",s:"anderer RCD-Typ oder IΔN eingestellt",stand:"offen"},
    {k:"m-zs-sich",t:"Zs mit anderer Sicherung",s:"B16, C16, gG 2 A – je einmal, sonst nichts ändern",stand:"teil"},
    {k:"m-zi-du",t:"Spannungsfall ΔU",s:"REF an der ersten Steckdose, dann am Ende der Leitung",stand:"offen"},
    {k:"m-rcd-typ",t:"RCD Auslösezeit – Typen",s:"AC, A,F, B,B+, EVSE (RDC-MD, RDC-PD), G/S",stand:"fertig"},
    {k:"m-rcd-par",t:"RCD Auslösezeit – Einstellungen",s:"Faktor ½/1/5× und Polarität 0°/180° – immer nur eins ändern",stand:"teil"},
    {k:"m-rcd-rampe",t:"RCD Auslösestrom (Rampe)",s:"Typ A und Typ B",stand:"fertig"},
    {k:"m-rcd-ub",t:"RCD Berührungsspannung Ub",s:"Grenze 25 V und 50 V",stand:"fertig"},
    {k:"m-rcd-auto",t:"RCD AUTO (8 Schritte)",s:"30 mA, Typ A",stand:"offen"},
    {k:"m-rlow",t:"RLOW Niederohm",s:"Spitzen kurz, 50-m-Ring, 1 Ω, 10 Ω – mit und ohne Nullabgleich",stand:"offen"},
    {k:"m-cont",t:"Durchgang (Cont)",s:"Spitzen kurz und offen",stand:"offen"},
    {k:"m-riso",t:"RISO",s:"250/500/1000 V; offen, 10 MΩ, 100 MΩ; 1 MΩ nur bei 250 V",stand:"offen"},
    {k:"m-u",t:"Spannung",s:"L-N, L-PE, N-PE an der Steckdose",stand:"offen"},
    {k:"m-auto2",t:"AUTO mit anderen Einstellungen",s:"RISO an; anderer MCB-Typ",stand:"offen"},
    {k:"m-fail",t:"Nicht bestanden",s:"eine Messung über dem Grenzwert, z. B. Zs mit zu großer Sicherung",stand:"offen"},
    {k:"m-zi-ll",t:"Zi L-L",s:"nur mit 400 V",stand:"offen",opt:true},
    {k:"m-dreh",t:"Drehfeld",s:"nur mit 400 V",stand:"offen",opt:true},
    {k:"m-re",t:"Erdung RE",s:"nur mit Erdspießen",stand:"offen",opt:true}],
  pat:[
    {k:"p-sk1-akku",t:"Schutzklasse I im Akkubetrieb",s:"RPE, RISO, IEA – z. B. Wasserkocher",stand:"teil"},
    {k:"p-sk1-netz",t:"Schutzklasse I am Netz",s:"RPE, Lasttest, RISO, Schutzleiterstrom",stand:"offen"},
    {k:"p-riso250",t:"RISO mit 250 V",s:"Einstellung 250 V statt 500 V",stand:"offen"},
    {k:"p-sk2-akku",t:"Schutzklasse II im Akkubetrieb",s:"RISO, IEA – z. B. Ladegerät",stand:"offen"},
    {k:"p-sk2-netz",t:"Schutzklasse II am Netz",s:"RISO, Berührungsstrom",stand:"offen"},
    {k:"p-leitung",t:"Leitung oder Steckdosenleiste",s:"RPE, RISO, L/N-Test – Verlängerungskabel",stand:"offen"},
    {k:"p-rcd",t:"RCD / PRCD",s:"30 mA und 150 mA, 0°/180°",stand:"offen"},
    {k:"p-usb",t:"USB-Netzteil",s:"Netzteil mit USB-A",stand:"offen"},
    {k:"p-spannung",t:"Steckdosenprüfung",s:"Spannung L-N, L-PE, N-PE",stand:"offen"},
    {k:"p-fail",t:"Nicht bestanden",s:"eine Messung über dem Grenzwert",stand:"offen"},
    {k:"p-3ph",t:"3-Phasen-Gerät",s:"nur mit Adapter",stand:"offen",opt:true}]};
const nfcPlanPunkt=k=>[...NFC_PLAN.mft,...NFC_PLAN.pat].find(x=>x.k===k);
function nfcPlanScans(p,pk){ return (NFC_LISTE||[]).filter(s=>s.profil&&s.profil.k===pk&&(s.aufgabe===p.k||(!s.aufgabe&&p.art!=null&&nfcArtCode(s)===p.art))).length; }
function nfcArtCode(s){ const r=(s.records||[]).find(x=>x.mediaType==="application/octet-stream"); if(!r) return null; const b=nfcAusHex(r.hex); return b.length>15?b[15]:null; }
function nfcPlanView(pk){ const L=NFC_PLAN[pk]; if(!L) return "";
  const Z=L.map(p=>{ const n=nfcPlanScans(p,pk), erl=p.stand==="fertig"||n>0;
    const st=p.stand==="fertig"?["ok","Entschlüsselt"]:n?["wip",`Gemessen${n>1?` (${n})`:""}`]:p.stand==="teil"?["aus","Teilweise bekannt"]:["aus",p.opt?"Optional":"Offen"];
    return {p,erl,st}; });
  const pflicht=Z.filter(z=>!z.p.opt), fertig=pflicht.filter(z=>z.erl).length, warten=Z.filter(z=>z.st[0]==="wip").length, proz=pflicht.length?Math.round(fertig/pflicht.length*100):0;
  return `<div class="sec-lbl">Messliste ${esc(NFC_PROFILE[pk].name)}</div>
    <section class="card nfc-plan"><div class="nfc-pl-k"><b>${fertig} von ${pflicht.length} erledigt</b><span>${proz} %</span></div>
      <div class="nfc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${pflicht.length}" aria-valuenow="${fertig}"><i style="width:${proz}%"></i></div>
      <small class="nfc-pl-s">${warten?`${warten} ${warten===1?"Punkt wartet":"Punkte warten"} auf Auswertung. `:""}Punkt antippen, dann scannen – der Scan wird ihm zugeordnet.</small></section>
    <div class="list nfc-pl">${Z.map(({p,st})=>`<div class="li" role="button" tabindex="0" data-act="nfcPlan" data-v="${p.k}" aria-pressed="${NFC_ST.aufgabe===p.k}"><span class="lt"><span class="h">${esc(p.t)}</span><span class="s">${esc(p.s)}</span></span><span class="nfc-pl-st"><i class="lab-p ${st[0]}"></i>${esc(st[1])}</span></div>`).join("")}</div>`; }
function nfcPlanDlg(id){ const s=nfcScan(id); if(!s) return; const L=NFC_PLAN[s.profil.k]||[];
  dialog("Messliste-Punkt",`<div class="list">${[{k:"",t:"Keine Zuordnung",s:""},...L].map(p=>`<div class="li" role="button" tabindex="0" data-act="nfcPlanSetzen" data-id="${esc(id)}" data-v="${p.k}" aria-pressed="${(s.aufgabe||"")===p.k}"><span class="lt"><span class="h">${esc(p.t)}</span>${p.s?`<span class="s">${esc(p.s)}</span>`:""}</span></div>`).join("")}</div>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button>`,{mittel:true}); }

/* ---- Speicher auf diesem Gerät (IndexedDB) ---- */
const NFC_DB="irrgang_nfc";
function nfcDb(){ return new Promise((res,rej)=>{ if(!window.indexedDB) return rej(new Error("Kein IndexedDB")); const r=indexedDB.open(NFC_DB,1);
  r.onupgradeneeded=()=>{ if(!r.result.objectStoreNames.contains("scans")) r.result.createObjectStore("scans",{keyPath:"id"}); }; r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
async function nfcDbTun(modus,fn){ const d=await nfcDb(); return new Promise((res,rej)=>{ const t=d.transaction("scans",modus), s=t.objectStore("scans"); const q=fn(s);
  t.oncomplete=()=>{ res(q&&"result" in q?q.result:undefined); d.close(); }; t.onerror=()=>{ rej(t.error); d.close(); }; }); }
let NFC_LISTE=null, NFC_LAEDT=false;
async function nfcLaden(){ if(NFC_LAEDT) return; NFC_LAEDT=true;
  try{ const L=await nfcDbTun("readonly",s=>s.getAll()); NFC_LISTE=(L||[]).sort((a,b)=>String(b.zeit).localeCompare(String(a.zeit))); }
  catch(e){ NFC_LISTE=[]; NFC_ST.fehler="Scans konnten auf diesem Gerät nicht geladen werden: "+e.message; }
  finally{ NFC_LAEDT=false; if(typeof nav!=="undefined"&&nav.v==="nfcdiag") render(); } }
async function nfcSichern(scan){ await nfcDbTun("readwrite",s=>s.put(scan)); const L=(NFC_LISTE||[]).filter(x=>x.id!==scan.id); L.unshift(scan); L.sort((a,b)=>String(b.zeit).localeCompare(String(a.zeit))); NFC_LISTE=L; }
async function nfcWeg(id){ await nfcDbTun("readwrite",s=>s.delete(id)); NFC_LISTE=(NFC_LISTE||[]).filter(x=>x.id!==id); }
const nfcScan=id=>(NFC_LISTE||[]).find(x=>x.id===id);

/* ---- Zustand und Verfügbarkeit ---- */
const NFC_ST={profil:null,aufgabe:null,laeuft:false,abbruch:null,meldung:"",art:"",fehler:"",recht:null};
function nfcUmgebung(){ const u=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&"ontouchend" in document), android=/Android/.test(u);
  let oben=true; try{ oben=window.top===window; }catch(e){ oben=false; }
  const da="NDEFReader" in window;
  /* Samsung Internet (und andere Chromium-Browser) melden NDEFReader, lesen aber nicht – Android zeigt dann nur „Neues Tag erkannt“ (Max 02.12.2026) */
  const fremd=(u.match(/SamsungBrowser|EdgA|OPR|YaBrowser|Firefox|FxiOS|UCBrowser|MiuiBrowser|HuaweiBrowser/)||[])[0];
  if(android&&fremd) return {ok:false,t:fremd==="SamsungBrowser"?"Samsung Internet kann kein NFC lesen":"Dieser Browser kann kein NFC lesen",s:"Web NFC gibt es nur in Chrome. Dieser Browser meldet die Funktion zwar teilweise, liest aber nicht – Android zeigt dann nur „Neues Tag erkannt“. Die Seite in Chrome öffnen (nicht die über Samsung Internet installierte App)."};
  if(da&&window.isSecureContext&&oben) return {ok:true};
  if(!oben) return {ok:false,t:"In diesem Rahmen nicht möglich",s:"Web NFC funktioniert nur, wenn die App direkt geöffnet ist – nicht in der Tafel-Ansicht oder einem eingebetteten Fenster."};
  if(!window.isSecureContext) return {ok:false,t:"Nur über eine sichere Verbindung",s:"Web NFC braucht https. Die App über webapp.elektro-irrgang.de öffnen."};
  if(ios) return {ok:false,t:"Auf iPhone und iPad nicht möglich",s:"Safari und alle Browser auf iOS können kein NFC lesen (kein Web NFC). Am iPad hat Apple NFC für Apps gar nicht freigegeben. Für den Test ein Android-Handy mit Chrome nehmen."};
  if(android) return {ok:false,t:"Dieser Browser kann kein NFC lesen",s:"Web NFC gibt es nur in Chrome auf Android (ab Version 89). Die App in Chrome öffnen."};
  return {ok:false,t:"Am Computer nicht möglich",s:"Web NFC gibt es nur in Chrome auf einem Android-Handy. Hier kannst du gespeicherte Scans ansehen, NFC-Tools-Exporte einlesen und vergleichen."}; }
async function nfcRechtHolen(){ try{ if(!navigator.permissions) return; const p=await navigator.permissions.query({name:"nfc"}); NFC_ST.recht=p.state;
    p.onchange=()=>{ NFC_ST.recht=p.state; if(nav.v==="nfcdiag") render(); }; if(nav.v==="nfcdiag") render(); }catch(e){} }
function nfcFehlerText(e){ const n=e&&e.name, m=String(e&&e.message||"");
  if(n==="NotAllowedError") return "NFC-Zugriff wurde verweigert. In Chrome: Schloss-Symbol links neben der Adresse › Berechtigungen › NFC › Zulassen. Danach erneut starten.";
  if(n==="NotReadableError") return "NFC ist am Handy ausgeschaltet oder gerade nicht erreichbar. In den Android-Einstellungen NFC einschalten und erneut starten."+(m?` (${m})`:"");
  if(n==="NotSupportedError") return "Dieses Gerät hat kein NFC oder Chrome kann es nicht nutzen."+(m?` (${m})`:"");
  if(n==="AbortError") return "Scan beendet.";
  return "NFC-Lesen fehlgeschlagen: "+(m||n||"unbekannter Fehler"); }

/* ---- Lesen (nur scan(), ein Lesevorgang je Start) ---- */
async function nfcStarten(){ if(NFC_ST.laeuft) return; const P=NFC_PROFILE[NFC_ST.profil];
  if(!P){ NFC_ST.meldung="Bitte zuerst das Prüfgerät wählen."; NFC_ST.art="warn"; render(); return; }
  const U=nfcUmgebung(); if(!U.ok){ NFC_ST.meldung=U.s; NFC_ST.art="err"; render(); return; }
  const ac=new AbortController(); NFC_ST.abbruch=ac; NFC_ST.laeuft=true; NFC_ST.meldung=`Bereit – Handy an den NFC-Bereich des ${P.name} halten und kurz ruhig halten.${NFC_ST.aufgabe&&nfcPlanPunkt(NFC_ST.aufgabe)?` Der Scan wird „${nfcPlanPunkt(NFC_ST.aufgabe).t}“ zugeordnet.`:""}`; NFC_ST.art="wip"; render();
  try{ const r=new NDEFReader();
    r.onreadingerror=()=>{ if(!NFC_ST.laeuft) return; NFC_ST.meldung="Tag erkannt, aber nicht lesbar (kein NDEF-Inhalt oder Verbindung abgerissen). Handy ruhig halten und noch einmal versuchen – der Scan läuft weiter."; NFC_ST.art="warn"; render(); };
    NFC_ST.leer=0;
    r.onreading=async ev=>{ if(!NFC_ST.laeuft) return;
      const recs=[...(ev.message&&ev.message.records||[])].map((x,i)=>nfcAusWebNfc(x,i+1));
      /* MFT ONE (09.12.2026): Chrome lieferte einmal nur einen leeren Datensatz, NFC Tools gleich danach 191 Byte – leere Lesung nicht speichern, weiter scannen */
      if(!recs.length||recs.every(x=>x.recordType==="empty")){ NFC_ST.leer=(NFC_ST.leer||0)+1; NFC_ST.meldung=`Tag ${NFC_ST.leer}× leer gelesen – Handy kurz wegnehmen und wieder ruhig dranhalten. Der Scan läuft weiter.`; NFC_ST.art="warn"; render(); return; }
      NFC_ST.laeuft=false; try{ ac.abort(); }catch(e){}
      const scan={format:NFC_FORMAT,formatVersion:NFC_FORMAT_V,id:"nfc-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),zeit:new Date().toISOString(),
        quelle:"web-nfc",profil:{k:P.k,id:P.id,name:P.name,art:P.art,bereich:P.bereich,angabe:"Benutzerangabe vor dem Scan – keine automatische Geräteerkennung"},
        tagKennung:ev.serialNumber||null,records:recs,aufgabe:NFC_ST.aufgabe||null,notiz:"",foto:null,app:typeof labApp==="function"?labApp():"",version:typeof APP_VERSION!=="undefined"?APP_VERSION:"",browser:navigator.userAgent};
      try{ await nfcSichern(scan); NFC_ST.meldung=`${recs.length} ${recs.length===1?"Datensatz":"Datensätze"} gelesen und auf diesem Gerät gespeichert.`; NFC_ST.art="ok"; go({v:"nfcdiag",id:scan.id}); }
      catch(e){ NFC_ST.meldung="Gelesen, aber nicht gespeichert: "+e.message; NFC_ST.art="err"; render(); } };
    await r.scan({signal:ac.signal}); nfcRechtHolen(); }
  catch(e){ NFC_ST.laeuft=false; NFC_ST.meldung=nfcFehlerText(e); NFC_ST.art=e&&e.name==="AbortError"?"":"err"; nfcRechtHolen(); render(); } }
function nfcStoppen(){ if(NFC_ST.abbruch) try{ NFC_ST.abbruch.abort(); }catch(e){} NFC_ST.laeuft=false; NFC_ST.meldung="Scan beendet."; NFC_ST.art=""; render(); }

/* ---- NFC-Tools-Export einlesen ---- */
function nfcExportWaehlen(){ const P=NFC_PROFILE[NFC_ST.profil]; if(!P){ NFC_ST.meldung="Bitte zuerst das Prüfgerät wählen – der Export wird diesem Profil zugeordnet."; NFC_ST.art="warn"; render(); return; }
  const i=document.createElement("input"); i.type="file"; i.accept=".hex,.txt,text/plain"; i.onchange=async()=>{ const f=i.files&&i.files[0]; if(!f) return;
    const E=nfcAusExport(await f.text());
    /* Kein NDEF (z. B. MFT ONE, 09.12.2026): trotzdem den kompletten Tag-Speicher roh sichern – zum Vergleichen mehrerer Messungen */
    if(!E.records.length&&E.speicher&&E.speicher.bytes&&E.speicher.bytes.length){ const u=E.speicher.bytes;
      E.records=[{nr:1,recordType:"speicherabbild",mediaType:null,id:null,encoding:null,lang:null,laenge:u.length,hex:nfcHex(u),base64:nfcB64(u),text:null,
        hinweis:"Kein NDEF auf dem Tag – kompletter Speicher roh (ab Adresse "+E.speicher.start+"). Web NFC im Browser kann solche Tags nicht lesen."}];
      E.layout="kein NDEF – Rohspeicher"; }
    if(!E.records.length){ NFC_ST.meldung=`„${f.name}“ nicht lesbar: ${(E.fehler||[]).join(" · ")}`; NFC_ST.art="err"; render(); return; }
    const scan={format:NFC_FORMAT,formatVersion:NFC_FORMAT_V,id:"nfc-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),zeit:new Date().toISOString(),
      quelle:"nfc-tools-export",datei:f.name,profil:{k:P.k,id:P.id,name:P.name,art:P.art,bereich:P.bereich,angabe:"Benutzerangabe beim Einlesen – keine automatische Geräteerkennung"},
      export:{layout:E.layout,ndefOffset:E.ndefOffset,ndefLaenge:E.ndefLaenge,speicherLaenge:E.speicher.bytes.length,luecken:E.speicher.luecken,warnungen:E.fehler},
      tagKennung:null,records:E.records,aufgabe:NFC_ST.aufgabe||null,notiz:"",foto:null,app:typeof labApp==="function"?labApp():"",version:typeof APP_VERSION!=="undefined"?APP_VERSION:"",browser:navigator.userAgent};
    try{ await nfcSichern(scan); NFC_ST.meldung=`${E.layout==="kein NDEF – Rohspeicher"?`Export „${f.name}“ eingelesen – kein NDEF, Rohspeicher ${E.records[0].laenge} Byte gesichert.`:`Export „${f.name}“ eingelesen (${E.records.length} ${E.records.length===1?"Datensatz":"Datensätze"}).`}`; NFC_ST.art="ok"; go({v:"nfcdiag",id:scan.id}); }
    catch(e){ NFC_ST.meldung="Nicht gespeichert: "+e.message; NFC_ST.art="err"; render(); } };
  i.click(); }

/* ---- Foto, Notiz, Export ---- */
function nfcFotoWaehlen(id){ const i=document.createElement("input"); i.type="file"; i.accept="image/*"; /* ohne capture: Android bietet Kamera und Galerie an (Max 10.12.2026) */
  i.onchange=()=>{ const f=i.files&&i.files[0], s=nfcScan(id); if(!f||!s) return; const r=new FileReader();
    r.onload=async()=>{ s.foto={name:f.name,typ:f.type,groesse:f.size,zugeordnet:new Date().toISOString(),dataUrl:r.result}; try{ await nfcSichern(s); toast("Foto zugeordnet"); }catch(e){ toast("Foto nicht gespeichert: "+e.message); } render(); };
    r.readAsDataURL(f); }; i.click(); }
let NFC_NOTIZ_T=0;
function nfcNotiz(id,t){ const s=nfcScan(id); if(!s) return; s.notiz=t; clearTimeout(NFC_NOTIZ_T); NFC_NOTIZ_T=setTimeout(()=>nfcSichern(s).catch(()=>toast("Notiz nicht gespeichert")),400); }
const nfcDateiZeit=iso=>{ const d=new Date(iso), z=n=>String(n).padStart(2,"0"); return isNaN(d)?"":`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}-${z(d.getSeconds())}`; };   /* Ortszeit */
function nfcExportObjekt(s){ const d=nfcDeutung(s);
  return {...s,aufgabeTitel:s.aufgabe&&nfcPlanPunkt(s.aufgabe)?nfcPlanPunkt(s.aufgabe).t:null,hinweis:"Rohdaten aus einem NFC-Diagnose-Scan. Keine bestätigte Protokollspezifikation, keine Prüfbewertung – nicht ungeprüft in Prüfprotokolle übernehmen.",
    experimentelleDeutung:d?{...d,hinweis:"Experimentelle Hypothese, nicht bestätigt. Einheiten, Skalierung, Grenzwertzeichen und Statusbits sind nicht verifiziert; leere Felder sind keine gemessene Null."}:null}; }
function nfcSpeichernDatei(obj,name){ const u=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:"application/json"})), a=document.createElement("a");
  a.href=u; a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(u); a.remove(); },1500); }
function nfcExportEins(id){ const s=nfcScan(id); if(!s) return; nfcSpeichernDatei(nfcExportObjekt(s),`NFC-Diagnose_${s.profil.name.replace(/^Wiha /,"").replace(/\s+/g,"-")}_${nfcDateiZeit(s.zeit)}.json`); }
function nfcExportAlle(){ const L=NFC_LISTE||[]; if(!L.length) return; nfcSpeichernDatei({format:NFC_FORMAT,formatVersion:NFC_FORMAT_V,exportiert:new Date().toISOString(),anzahl:L.length,scans:L.map(nfcExportObjekt)},`NFC-Diagnose_alle_${nfcDateiZeit(new Date().toISOString())}.json`); }

/* ---- Anzeige ---- */
const nfcUhr=iso=>{ try{ return new Date(iso).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit"}); }catch(e){ return String(iso); } };
const nfcZahl=x=>x==null?"–":x.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2});
const NFC_QUELLE={"web-nfc":"App (Web NFC)","nfc-tools-export":"NFC-Tools-Export"};
function nfcHexBlock(hex){ const B=String(hex||"").split(" ").filter(Boolean); if(!B.length) return `<div class="nfc-roh leer">keine Bytes</div>`;
  const Z=[]; for(let i=0;i<B.length;i+=8) Z.push(`<span class="nfc-off">${String(i).padStart(3," ")}</span>${B.slice(i,i+8).join(" ")}`);   /* 8 Bytes je Zeile, links der Offset ab 0 – passt aufs Handy */
  return `<div class="nfc-roh">${Z.join("\n")}</div>`; }
function nfcRecordKarte(r,s){ const typ=[r.recordType,r.mediaType].filter(Boolean).join(" · ");
  const zeile=(t,v)=>v==null||v===""?"":`<div class="nfc-z"><span>${esc(t)}</span><b>${esc(v)}</b></div>`;
  return `<section class="card nfc-rec"><div class="nfc-rk"><b>Datensatz ${r.nr}</b><span>${esc(typ)} · ${r.laenge} ${r.laenge===1?"Byte":"Bytes"}</span></div>
    ${zeile("Datensatztyp",r.recordType)}${zeile("MIME-Typ",r.mediaType)}${zeile("Kennung (id)",r.id)}${zeile("Kodierung",r.encoding)}${zeile("Sprache",r.lang)}${zeile("Nutzdatenlänge",r.laenge+" Bytes")}
    <div class="nfc-lbl">HEX<button type="button" class="btn-text nfc-kopie" data-act="nfcKopie" data-id="${esc(s.id)}" data-nr="${r.nr}" data-was="hex">${icon("copy")}Kopieren</button></div>${nfcHexBlock(r.hex)}
    <div class="nfc-lbl">Base64<button type="button" class="btn-text nfc-kopie" data-act="nfcKopie" data-id="${esc(s.id)}" data-nr="${r.nr}" data-was="base64">${icon("copy")}Kopieren</button></div><div class="nfc-roh">${esc(r.base64||"–")}</div>
    <div class="nfc-lbl">Text</div><div class="nfc-roh${r.text==null?" leer":""}">${r.text==null?"keine sinnvolle Textdarstellung":esc(r.text)}</div>
    ${r.ndef?`<div class="nfc-lbl">Komplette NDEF-Nutzlast (aus dem Export) · TNF ${r.ndef.tnf} · Kopf ${esc(r.ndef.flags)} · ${r.ndef.payloadLaenge} Bytes</div>${nfcHexBlock(r.ndef.payloadHex)}`:""}
    ${r.hinweis?`<p class="nfc-hw">${esc(r.hinweis)}</p>`:""}</section>`; }
function nfcPatKarte(d){ if(!d) return "";
  const kopf=`<div class="nfc-exp-k">${icon("warn")}<span><b>Experimentelle PAT-ONE-Decodierung</b><small>Nur eine Hypothese aus zwei Vergleichsfällen – keine Protokollspezifikation. Einheiten, Skalierung, Grenzwertzeichen (&lt; / &gt;), Statusbits und leere Felder sind nicht bestätigt. Keine Bewertung, keine Übernahme ins Protokoll.</small></span></div>`;
  if(!d.passt) return `<section class="nfc-exp">${kopf}<p class="nfc-hw">${esc(d.grund)}</p></section>`;
  return `<section class="nfc-exp">${kopf}
    ${d.felder.map(f=>`<div class="nfc-feld"><div class="nfc-fk"><b>${esc(f.name)}?</b><small>ab Byte ${f.offset}</small><span>${f.leer?`<i class="nfc-leer">leer</i>`:`${esc(nfcZahl(f.kandidat))}<small> ${esc(f.einheitVermutet)}?</small>`}</span></div>
      <div class="nfc-fw"><span>Bytes <b>${esc(f.bytes)}</b></span><span>Wort (LE) <b>${esc(f.wort)}</b></span><span>& 0x07FF <b>${f.leer?"–":f.unten11}</b></span><span>obere 5 Bit <b>${esc(f.oben5)}</b></span></div></div>`).join("")}
    <p class="nfc-hw">„leer“ heißt: Wort 0x0000 – das ist kein gemessener Wert 0. Die Einheit mit „?“ stammt aus der Displayanzeige der Vergleichsfälle, nicht aus den Daten. Die oberen 5 Bit sind ungedeutet.</p>
    <div class="nfc-lbl">Nicht zugeordnete Bytes</div><div class="nfc-roh">${d.unzugeordnet.map(esc).join("\n")}</div>
    ${d.textFelder?`<div class="nfc-z"><span>Text-Datensatz, durch Komma getrennt</span><b>${d.textFelder.map((t,i)=>`Feld ${i+1}: ${esc(t)}`).join("<br>")}</b></div><p class="nfc-hw">Bedeutung der Textfelder ist nicht bestätigt – das Datum ist ausdrücklich nicht als Prüf- oder Kalibrierdatum zu verstehen.</p>`:""}</section>`; }
function nfcMftKarte(d){ if(!d) return "";
  const kopf=`<div class="nfc-exp-k">${icon("warn")}<span><b>Experimentelle MFT-ONE-Decodierung</b><small>Hypothese aus Vergleichsmessungen mit Displayfotos, abgeglichen mit der Wiha-App – keine Protokollspezifikation. Keine Bewertung, keine Übernahme ins Protokoll. Werte immer mit dem Display vergleichen.</small></span></div>`;
  if(!d.passt) return `<section class="nfc-exp">${kopf}<p class="nfc-hw">${esc(d.grund)}</p></section>`;
  const z=(t,v)=>`<div class="nfc-z"><span>${esc(t)}</span><b>${esc(v)}</b></div>`;
  return `<section class="nfc-exp">${kopf}${z("Messart (Byte 15)",`${d.art} · ${d.artCode}`)}${z("Zeitstempel (Bytes 2–7)",d.zeit)}
    ${d.felder.length?d.felder.map(f=>`<div class="nfc-feld"><div class="nfc-fk"><b>${esc(f.name)}?</b><small>ab Byte ${f.offset}</small><span>${f.leer?"---":f.ueberlauf?"Überlauf":(f.groesser?">":"")+esc(f.wert.toLocaleString("de-DE",{maximumFractionDigits:3}))}<small> ${esc(f.einheit)}</small></span></div>
      <div class="nfc-fw"><span>Bytes <b>${esc(f.bytes)}</b></span></div></div>`).join(""):`<p class="nfc-hw">Für diese Messart ist noch keine Zuordnung bekannt – bitte Displayfoto und Scan schicken.</p>`}
    ${(d.einst||[]).map(([t,v])=>z(t,v)).join("")}
    ${d.texte.map(([t,v])=>z(t+" (Klartext im Datensatz)",v)).join("")}
    ${d.textFelder?z("Text-Datensatz",d.textFelder.map((t,i)=>["Seriennummer","Kalibrierdatum","Firmware"][i]?`${["Seriennummer","Kalibrierdatum","Firmware"][i]} ${t}`:t).join(" · ")):""}
    <p class="nfc-hw">Spannungen und Lim/F Ik sind fest skaliert vermutet (0,1 V bzw. 0,1 A bzw. 0,01) – noch nicht bestätigt.</p></section>`; }
function nfcDetail(s){
  const P=NFC_PROFILE[s.profil.k]||{}, d=nfcDeutung(s), X=s.export, pp=s.aufgabe&&nfcPlanPunkt(s.aufgabe), n=(s.records||[]).length;
  /* Aufbau 10.12.2026 (Max: Zuordnung versteckt, Foto-Bereich verbuggt): oben Messliste und Foto, dann Werte, Details und Rohdaten zum Aufklappen */
  return `<div class="narrow nfc">
    <div class="list nfc-pl"><div class="li" role="button" tabindex="0" data-act="nfcPlanDlg" data-id="${esc(s.id)}"><span class="lt"><span class="s">Messliste</span><span class="h">${esc(pp?pp.t:"Nicht zugeordnet – antippen zum Zuordnen")}</span></span>${icon("chev")}</div></div>
    <section class="card nfc-fk2">
      ${s.foto?`<img class="nfc-foto" src="${esc(s.foto.dataUrl)}" alt="Foto vom Prüfgerät"><div class="nfc-fz"><small>${esc(nfcUhr(s.zeit))}</small><button type="button" class="btn-text" data-act="nfcFoto" data-id="${esc(s.id)}">${icon("cam")}Ersetzen</button><button type="button" class="btn-text" data-act="nfcFotoWeg" data-id="${esc(s.id)}">Entfernen</button></div>`
        :`<button type="button" class="btn-tonal nfc-fbtn" data-act="nfcFoto" data-id="${esc(s.id)}">${icon("cam")}Foto vom Display hinzufügen</button>`}
      <label class="nfc-lbl" for="nfcNotiz">Notiz</label>
      <textarea id="nfcNotiz" class="nfc-ta" data-id="${esc(s.id)}" rows="2" placeholder="optional">${esc(s.notiz||"")}</textarea></section>
    ${s.profil.k==="pat"?nfcPatKarte(d):s.profil.k==="mft"&&d?nfcMftKarte(d):`<p class="nfc-hw">${esc(s.profil.name)}: noch keine Decodierung – es werden nur Rohdaten gezeigt.</p>`}
    <details class="nfc-auf"><summary>Scan-Details</summary><section class="card">
      <div class="nfc-z"><span>Prüfgerät</span><b>${esc(s.profil.name)}<small>${esc(P.art||"")} · Angabe des Benutzers, nicht erkannt</small></b></div>
      <div class="nfc-z"><span>Zeitpunkt</span><b>${esc(nfcUhr(s.zeit))}</b></div>
      <div class="nfc-z"><span>Quelle</span><b>${esc(NFC_QUELLE[s.quelle]||s.quelle)}${s.datei?`<small>${esc(s.datei)}</small>`:""}</b></div>
      ${s.tagKennung?`<div class="nfc-z"><span>Tag-Kennung</span><b class="nfc-mono">${esc(s.tagKennung)}</b></div>`:""}
      ${X?`<div class="nfc-z"><span>Speicherabbild</span><b>${X.speicherLaenge} Bytes · ${esc(X.layout||"")} · NDEF ab Byte ${X.ndefOffset}, ${X.ndefLaenge} Bytes${X.luecken?` · ${X.luecken} Lücken`:""}${X.warnungen&&X.warnungen.length?`<small>${esc(X.warnungen.join(" · "))}</small>`:""}</b></div>`:""}
      <div class="nfc-z"><span>App</span><b>${esc(s.app||"")} ${esc(s.version||"")}</b></div>
      ${s.foto?`<div class="nfc-z"><span>Foto</span><b>${esc(s.foto.name||"Foto")} · ${Math.round((s.foto.groesse||0)/1024)} KB</b></div>`:""}</section></details>
    <details class="nfc-auf"><summary>Rohdaten (${n} ${n===1?"Datensatz":"Datensätze"})</summary>
      ${n?s.records.map(r=>nfcRecordKarte(r,s)).join(""):`<section class="card"><p class="nfc-hw" style="margin:0">Keine NDEF-Datensätze im Tag.</p></section>`}</details>
    <div class="kdo-knoepfe nfc-knoepfe"><button type="button" class="btn-text danger" data-act="nfcWeg" data-id="${esc(s.id)}">${icon("del")}Löschen</button><span style="flex:1"></span>
      ${(NFC_LISTE||[]).length>1?`<button type="button" class="btn-tonal" data-act="nfcVgl" data-id="${esc(s.id)}">${icon("nfcVgl")}Vergleichen</button>`:""}
      <button type="button" class="btn-filled" data-act="nfcJson" data-id="${esc(s.id)}">${icon("nfcDl")}JSON</button></div>
    <p class="hint">Nur gelesen, nichts auf den Tag geschrieben. Gespeichert nur auf diesem Gerät, nicht im Prüfprotokoll.</p></div>`; }
function nfcView(){
  if(typeof istEntwickler!=="function"||!istEntwickler()) return `<div class="narrow"><div class="empty">${icon("labor")}<h2>Nur für Entwickler</h2></div></div>`;
  if(NFC_LISTE===null){ nfcLaden(); }
  if(NFC_ST.recht===null){ NFC_ST.recht=""; nfcRechtHolen(); }
  if(nav.id){ const s=nfcScan(nav.id); if(s) return nfcDetail(s); if(NFC_LISTE===null) return `<div class="narrow"><p class="hint">Wird geladen …</p></div>`; }
  const U=nfcUmgebung(), P=NFC_PROFILE[NFC_ST.profil];
  const kachel=p=>`<button type="button" class="nfc-pk" data-act="nfcProfil" data-v="${p.k}" aria-pressed="${NFC_ST.profil===p.k}"><b>${esc(p.name)}</b><span>${esc(p.art)}</span><small>${esc(p.bereich)}</small></button>`;
  const status=!U.ok?`<div class="nfc-st err"><i class="lab-p err"></i><span><b>${esc(U.t)}</b><small>${esc(U.s)}</small></span></div>`
    :NFC_ST.recht==="denied"?`<div class="nfc-st err"><i class="lab-p err"></i><span><b>NFC-Zugriff verweigert</b><small>In Chrome: Schloss-Symbol links neben der Adresse › Berechtigungen › NFC › Zulassen.</small></span></div>`
    :`<div class="nfc-st"><i class="lab-p ok"></i><span><b>Web NFC verfügbar</b><small>${NFC_ST.recht==="granted"?"NFC-Zugriff erlaubt.":"Beim ersten Start fragt Chrome nach der Erlaubnis für NFC."} Es wird nur gelesen.</small></span></div>`;
  const L=NFC_LISTE||[];
  return `<div class="narrow nfc">
    ${status}
    <div class="sec-lbl">Prüfgerät wählen</div>
    <div class="nfc-pw">${kachel(NFC_PROFILE.pat)}${kachel(NFC_PROFILE.mft)}</div>
    <p class="nfc-hw">Die Auswahl ist deine Angabe – die App erkennt das Gerät nicht selbst. Je Gerät gelten eigene Formate.</p>
    ${P?nfcPlanView(P.k):""}
    ${NFC_ST.meldung?`<div class="nfc-st ${NFC_ST.art}"><i class="lab-p ${NFC_ST.art==="ok"?"ok":NFC_ST.art==="err"?"err":NFC_ST.art==="wip"?"wip":"aus"}"></i><span><small>${esc(NFC_ST.meldung)}</small></span></div>`:""}
    <div class="kdo-knoepfe nfc-knoepfe"><button type="button" class="btn-tonal" data-act="nfcHex">${icon("upload")}NFC-Tools-Export einlesen</button><span style="flex:1"></span>
      ${NFC_ST.laeuft?`<button type="button" class="btn-filled" data-act="nfcStopp">Scan beenden</button>`:`<button type="button" class="btn-filled" data-act="nfcStart"${!P||!U.ok?" disabled":""}>${icon("nfc")}Scan starten</button>`}</div>
    <div class="sec-lbl">Gespeicherte Scans auf diesem Gerät${L.length?` (${L.length})`:""}</div>
    ${L.length?`<div class="list">${L.map(s=>`<div class="li" role="button" tabindex="0" data-act="nfcOeffnen" data-id="${esc(s.id)}"><span class="av">${icon("nfc")}</span><span class="lt"><span class="h">${esc(s.profil.name)} · ${esc(nfcUhr(s.zeit))}</span><span class="s">${esc(NFC_QUELLE[s.quelle]||s.quelle)}${s.datei?" · "+esc(s.datei):""} · ${(s.records||[]).length} ${(s.records||[]).length===1?"Datensatz":"Datensätze"}${s.foto?" · Foto":""}${s.notiz?" · Notiz":""}</span></span>${icon("chev")}</div>`).join("")}</div>
      <div class="kdo-knoepfe"><button type="button" class="btn-text" data-act="nfcJsonAlle">${icon("nfcDl")}Alle als JSON exportieren</button></div>`
      :`<p class="nfc-hw">${NFC_LISTE===null?"Wird geladen …":"Noch keine Scans. Nach dem Scan erscheinen hier alle Datensätze mit HEX, Base64 und Text."}</p>`}
    <p class="hint">Nur Lesen: keine Schreib-, Lösch- oder Formatierfunktion für NFC. Keine Bewertung, keine Übernahme in Prüfprotokolle.</p></div>`; }
function nfcLaborZeile(){ return labZ("nav:nfcdiag","nfc","NFC-Diagnose Wiha","PAT ONE und MFT ONE nur lesen – Rohdaten, Foto, Notiz und JSON-Export"); }
function nfcVergleichDlg(id){ const s=nfcScan(id), A=(NFC_LISTE||[]).filter(x=>x.id!==id); if(!s) return;
  dialog("Vergleichen mit …",`<div class="list">${A.map(x=>`<div class="li" role="button" tabindex="0" data-act="nfcVglMit" data-id="${esc(id)}" data-mit="${esc(x.id)}"><span class="av">${icon("nfc")}</span><span class="lt"><span class="h">${esc(x.profil.name)} · ${esc(nfcUhr(x.zeit))}</span><span class="s">${esc(NFC_QUELLE[x.quelle]||x.quelle)}${x.datei?" · "+esc(x.datei):""}</span></span>${icon("chev")}</div>`).join("")}</div>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button>`,{mittel:true}); }
function nfcVergleichZeigen(id,mit){ const a=nfcScan(id), b=nfcScan(mit); if(!a||!b) return; const Z=nfcVergleich(a.records||[],b.records||[]), alle=Z.length&&Z.every(z=>z.ok);
  dialog("Vergleich",`<p class="nfc-hw" style="margin:0 0 10px">${esc(NFC_QUELLE[a.quelle]||a.quelle)} (${esc(nfcUhr(a.zeit))}) mit ${esc(NFC_QUELLE[b.quelle]||b.quelle)} (${esc(nfcUhr(b.zeit))})${a.profil.k!==b.profil.k?` – Achtung: verschiedene Profile (${esc(a.profil.name)} / ${esc(b.profil.name)})`:""}</p>
    <div class="nfc-st ${alle?"ok":"err"}"><i class="lab-p ${alle?"ok":"err"}"></i><span><b>${alle?"Alle Nutzdaten bytegleich":"Nicht gleich"}</b></span></div>
    <div class="lab-fl" style="margin-top:8px">${Z.map(z=>`<div class="lab-vz"><i class="lab-p ${z.ok?"ok":"err"}"></i><span><b>Datensatz ${z.nr}</b><small>${esc(z.t)}${z.bedingt?" · URL: nur bedingt aussagekräftig":""}</small></span></div>`).join("")}</div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>`,{mittel:true}); }

document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="nfc"]'); if(!b) return; const a=b.dataset.act, id=b.dataset.id;
  if(!["nfcProfil","nfcStart","nfcStopp","nfcHex","nfcOeffnen","nfcFoto","nfcFotoWeg","nfcJson","nfcJsonAlle","nfcWeg","nfcWegJa","nfcVgl","nfcVglMit","nfcKopie","nfcPlan","nfcPlanDlg","nfcPlanSetzen"].includes(a)) return;
  e.stopPropagation(); e.preventDefault(); if(typeof istEntwickler!=="function"||!istEntwickler()) return;
  if(a==="nfcPlan"){ NFC_ST.aufgabe=NFC_ST.aufgabe===b.dataset.v?null:b.dataset.v; render(); return; }
  if(a==="nfcPlanDlg"){ nfcPlanDlg(id); return; }
  if(a==="nfcPlanSetzen"){ closeOverlays(); const s=nfcScan(id); if(s){ s.aufgabe=b.dataset.v||null; nfcSichern(s).then(()=>render()).catch(x=>toast("Nicht gespeichert: "+x.message)); } return; }
  if(a==="nfcProfil"){ if(NFC_ST.laeuft) nfcStoppen(); if(NFC_ST.profil!==b.dataset.v) NFC_ST.aufgabe=null; NFC_ST.profil=b.dataset.v; if(NFC_ST.art==="warn") NFC_ST.meldung=""; render(); return; }
  if(a==="nfcStart"){ nfcStarten(); return; }
  if(a==="nfcStopp"){ nfcStoppen(); return; }
  if(a==="nfcHex"){ nfcExportWaehlen(); return; }
  if(a==="nfcOeffnen"){ go({v:"nfcdiag",id}); return; }
  if(a==="nfcFoto"){ nfcFotoWaehlen(id); return; }
  if(a==="nfcFotoWeg"){ const s=nfcScan(id); if(s){ s.foto=null; nfcSichern(s).then(()=>render()).catch(x=>toast("Nicht gespeichert: "+x.message)); } return; }
  if(a==="nfcJson"){ nfcExportEins(id); return; }
  if(a==="nfcJsonAlle"){ nfcExportAlle(); return; }
  if(a==="nfcVgl"){ nfcVergleichDlg(id); return; }
  if(a==="nfcVglMit"){ closeOverlays(); nfcVergleichZeigen(id,b.dataset.mit); return; }
  if(a==="nfcKopie"){ const s=nfcScan(id), r=s&&(s.records||[]).find(x=>String(x.nr)===b.dataset.nr); if(!r) return; const t=r[b.dataset.was]||"";
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast(b.dataset.was==="hex"?"HEX kopiert":"Base64 kopiert")).catch(()=>toast("Kopieren nicht möglich")); return; }
  if(a==="nfcWeg"){ dialog("Scan löschen?",`<p class="sup" style="margin:0">Löscht nur diesen gespeicherten Diagnose-Scan auf diesem Gerät (mit Foto und Notiz). Am Prüfgerät und auf dem NFC-Tag ändert sich nichts.</p>`,
      `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text danger" data-act="nfcWegJa" data-id="${esc(id)}">Löschen</button>`); return; }
  if(a==="nfcWegJa"){ closeOverlays(); nfcWeg(id).then(()=>{ toast("Scan gelöscht"); go({v:"nfcdiag"}); }).catch(x=>toast("Nicht gelöscht: "+x.message)); return; } },true);
document.addEventListener("input",e=>{ const t=e.target; if(t&&t.id==="nfcNotiz") nfcNotiz(t.dataset.id,t.value); });
