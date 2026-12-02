/* ===== Verteilerplan · Tabellenansicht (Max 29.11.2026, nach dem Vorbild hagercad) =====
   1.83.0 (02.12.2026, Max: „richtige Excel-Tabelle, die man als Software benutzen kann“): Raster mit Markierungsmodell wie Excel / Google Sheets.
   Verhalten nach der Datagrid-Spezifikation von ts-zen (Navigieren vs. Bearbeiten), Ausfüllkästchen wie AG Grid – ohne Fremdbibliothek,
   weil die Zellen fachlich sind (Gerät aus dem Katalog, Leiter, Verbraucher, KNX-Kanal).
   Navigieren: Pfeile, Tab, Pos1/Ende, Bild ↑/↓ · Bearbeiten: lostippen ersetzt, F2/Enter/Doppelklick schreibt weiter, Esc verwirft
   Markieren: Ziehen, Umschalt, Strg, Zeilen-/Spaltenkopf, Umschalt+Leertaste, Strg+Leertaste, Strg+A
   Ausfüllkästchen unten rechts: ziehen füllt (zählt hoch), Doppelklick bis unten · Spaltenkopf ziehen = Spalte verschieben
   Ansicht: nur Zeichnung, nur Tabelle oder beides nebeneinander (VP.ans, gemerkt pro Gerät). */
const VPT_ZU_K="irrgang_vpt_zu", VPT_FEST=["kz","bez"], VPT_BW_K="irrgang_vpt_bw", VPT_ORD_K="irrgang_vpt_ord";
const vptLs=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)||"null"); return v==null?d:v; }catch(e){ return d; } };
const VPT={bw:vptLs(VPT_BW_K,{})||{},zu:new Set(vptLs(VPT_ZU_K,[])||[]),ord:null,cells:new Set(),zeilen:new Set(),anz:null,ende:null,extra:[],ed:null,ziel:null,
  scroll:0,scrollL:0,hatFokus:false,scrollZu:false,clip:null,clipA:null,clipB:null,vorlage:null,
  breite:(()=>{ try{ const b=+localStorage.getItem("irrgang_vp_split"); return b>=20&&b<=80?b:46; }catch(e){ return 46; } })()};
VP.ans=(()=>{ try{ return localStorage.getItem("irrgang_vp_ans")||"plan"; }catch(e){ return "plan"; } })();
function vptAnsSetz(a){ VP.ans=a; try{ localStorage.setItem("irrgang_vp_ans",a); }catch(e){} render(); if(a!=="tabelle") setTimeout(()=>typeof vpFit==="function"&&vpFit(),30); }
IC.vptTab=IC.vptTab||"M3 3h18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v3h16V5H4zm0 5v4h4v-4H4zm6 0v4h10v-4H10zm-6 6v3h4v-3H4zm6 0v3h10v-3H10z";
IC.vptBeide=IC.vptBeide||"M3 3h18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v14h7V5H4zm9 0v14h7V5h-7zM5 7h5v2H5V7zm0 4h5v2H5v-2zm0 4h5v2H5v-2z";
IC.vptPlan=IC.vptPlan||"M3 3h18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v14h16V5H4zm3 2h2v5l-2 3h-.5L8 12V7zm5 0h2v4h3v2h-3v4h-2V7z";
IC.vpArtAll=IC.vpArtAll||"M5 3h2v18H5zm6 0h2v18h-2zm6 0h2v18h-2z";
IC.vpArtEin=IC.vpArtEin||"M11 3h2v18h-2zM7.2 10.6l9-3.6.75 1.85-9 3.6zm0 4l9-3.6.75 1.85-9 3.6z";
IC.vptDd="M7 10l5 5 5-5z";
IC.vptCopy="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z";
IC.vptCut="M9.64 7.64c.23-.5.36-1.05.36-1.64 0-2.21-1.79-4-4-4S2 3.79 2 6s1.79 4 4 4c.59 0 1.14-.13 1.64-.36L10 12l-2.36 2.36C7.14 14.13 6.59 14 6 14c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4c0-.59-.13-1.14-.36-1.64L12 14l7 7h3v-1L9.64 7.64zM6 8c-1.1 0-2-.89-2-2s.9-2 2-2 2 .89 2 2-.9 2-2 2zm0 12c-1.1 0-2-.89-2-2s.9-2 2-2 2 .89 2 2-.9 2-2 2zM19 3l-6 6 2 2 7-7V3z";
IC.vptPaste="M19 2h-4.18C14.4.84 13.3 0 12 0c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm7 18H5V4h2v3h10V4h2v16z";
IC.vptRunter="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z";
IC.vptHoch="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z";
IC.vptLinks="M14 6l1.41 1.41L10.83 12l4.58 4.59L14 18l-6-6z";
IC.vptAus="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.8 11.8 0 0 0 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2z";
const VP_ANS_OPT=[["plan","Zeichnung","vptPlan"],["tabelle","Tabelle","vptTab"],["beides","Beides","vptBeide"]];

/* ===== Spalten =====
   f = Feld, q = Quelle (lg Legende, sk Stromkreis), typ: menu | sym | kat | akt | ro (sonst Text)
   vor = Auswahlliste (▾ in der Zelle), auto = Vorschläge aus derselben Spalte beim Tippen, serie = Ausfüllen zählt hoch, num = rechtsbündig */
const VPT_SCHUTZ=["B6","B10","B13","B16","B20","B25","B32","C6","C10","C13","C16","C20","C25","C32","C40","C50","C63"];
const VPT_LEITUNG=["NYM-J 3×1,5","NYM-J 3×2,5","NYM-J 5×1,5","NYM-J 5×2,5","NYM-J 5×4","NYM-J 5×6","NYM-J 5×10","NYM-J 7×1,5","NYY-J 3×1,5","NYY-J 5×2,5","NYY-J 5×6","H07RN-F 3×1,5","H07RN-F 5×2,5"];
function vptLeisten(M){ const S=new Set(); ((M&&M.gruppen)||[]).forEach(g=>g.leisteAuto&&S.add(g.leisteAuto)); ((M&&M.kreise)||[]).forEach(k=>k.leiste&&S.add(k.leiste)); ((M&&M.strg)||[]).forEach(s=>s.leiste&&s.leiste!=="-X?"&&S.add(s.leiste));
  const nr=[...S].map(x=>+(String(x).match(/^-X(\d+)$/)||[])[1]).filter(n=>n>0); S.add(`-X${(nr.length?Math.max(...nr):0)+1}`); return [...S].sort((a,b)=>a.localeCompare(b,"de",{numeric:true})); }
const VPT_SP=[
  {f:"kz",t:"BMK",w:74,q:"lg",ph:k=>k.kz,serie:true},
  {f:"schutz",t:"Absicherung",w:118,q:"lg",ph:()=>"B16",vor:()=>VPT_SCHUTZ},
  {f:"pole",t:"Pole",w:58,q:"lg",im:"numeric",tip:"1 oder 3",vor:()=>["1","3"],num:true},
  {f:"leiter",t:"Leiter",w:118,typ:"menu",tip:"N, PE und Anschlussart"},
  {f:"bez",t:"Bezeichnung",w:210,q:"lg",ph:()=>"z. B. Steckdosen Küche",serie:true,auto:true},
  {f:"t2",t:"Ort",w:150,q:"sk",ph:k=>k.t2Auto||"",serie:true,auto:true},
  {f:"sym",t:"Verbraucher",w:170,typ:"sym"},
  {f:"gerat",t:"Gerät",w:160,typ:"kat",tip:"Gerät aus dem Katalog – ▾ zeigt die zuletzt verwendeten"},
  {f:"akt",t:"KNX-Aktor",w:110,typ:"akt",tip:"Aktor und Kanal, über den der Abgang geschaltet wird"},
  {f:"leitung",t:"Leitung",w:150,q:"sk",ph:k=>`NYM-J ${vpAdern(k)}×${vpQsEmpf(k)}`,tip:"Kurz: „3x1,5“ wird zu NYM-J 3×1,5",vor:()=>VPT_LEITUNG},
  {f:"kabel",t:"Leitungen",w:84,q:"sk",im:"numeric",ph:()=>"1",tip:"Anzahl Leitungen am Abgang – jede bekommt eigene Klemmen",vor:()=>["1","2","3","4","5","6"],num:true},
  {f:"laenge",t:"Länge m",w:78,q:"sk",im:"decimal",ph:()=>"–",num:true},
  {f:"w",t:"Kabel-BMK",w:86,q:"sk",ph:k=>k.wAuto,serie:true},
  {f:"leiste",t:"Leiste",w:76,q:"sk",ph:k=>k.leisteAuto,vor:M=>vptLeisten(M),tip:"Klemmleiste – bestimmt die Klemmennummern"},
  {f:"klemmen",t:"Klemmen",w:130,typ:"ro",tip:"Ergibt sich aus Leiste, Leitern und Leitung – Doppelklick wählt die Leiste"},
  {f:"du",t:"ΔU",w:58,typ:"ro",num:true}];
const vptEinAlle=VPT_SP.filter(c=>!c.typ||c.typ!=="ro");
const vptCol=f=>VPT_SP.find(c=>c.f===f);
/* Reihenfolge (Max: „Bezeichnung und Leiter tauschen“) – pro Person im Profil, sonst auf dem Gerät */
function vptSpalten(){ if(VPT.ord===null){ let o=null; try{ o=typeof vpAnsicht==="function"?vpAnsicht("vptOrd",null):null; }catch(x){} if(!Array.isArray(o)) o=vptLs(VPT_ORD_K,null); VPT.ord=Array.isArray(o)?o:[]; }
  if(!VPT.ord.length) return VPT_SP.slice(); const r=VPT.ord.map(vptCol).filter(Boolean);
  VPT_SP.forEach((c,i)=>{ if(r.includes(c)) return; const v=VPT_SP.slice(0,i).reverse().find(x=>r.includes(x)); r.splice(v?r.indexOf(v)+1:0,0,c); }); return r; }
const vptSicht=()=>vptSpalten().filter(c=>!VPT.zu.has(c.f));
const vptSpS=()=>vptSicht().map(c=>c.f);
const vptEinG=()=>vptSicht().filter(c=>c.typ!=="ro");
function vptOrdSetz(A){ VPT.ord=A; try{ localStorage.setItem(VPT_ORD_K,JSON.stringify(A)); }catch(e){} if(typeof vpAnsichtSetz==="function") vpAnsichtSetz("vptOrd",A); vptRender(); }
function vptZuTog(f){ if(VPT_FEST.includes(f)) return; if(VPT.zu.has(f)) VPT.zu.delete(f); else VPT.zu.add(f); try{ localStorage.setItem(VPT_ZU_K,JSON.stringify([...VPT.zu])); }catch(e){} vptRender(); }
function vptKlText(k){ if(k.intern) return "Steuerung"; const N=[...(k.kl||[]),k.klN,k.klPE,...(k.klZ||[]),...(k.res||[])].map(Number).filter(n=>n>0).sort((a,b)=>a-b);
  if(!N.length) return k.ans==="direkt"?"direkt":""; const T=[]; let a=N[0], b=a;
  N.slice(1).concat([NaN]).forEach(n=>{ if(n===b+1){ b=n; return; } T.push(a===b?String(a):b===a+1?`${a}, ${b}`:`${a}–${b}`); a=b=n; }); return `${k.leiste} · ${T.join(", ")}`; }
function vptWert(k,e,c){ if(c.f==="kz") return (e&&e.kz)||""; if(c.f==="schutz") return (e&&e.schutz)||""; if(c.f==="pole") return String((e&&+e.pole)||1); if(c.f==="bez") return (e&&e.bez)||"";
  if(c.f==="t2") return k.vp.t2||""; if(c.f==="leitung") return k.kabRoh||""; if(c.f==="laenge") return k.m!=null?String(k.m).replace(".",","):"";
  if(c.f==="kabel") return +k.vp.kabel>1?String(k.vp.kabel):""; if(c.f==="w") return k.vp.w||""; if(c.f==="leiste") return k.vp.leiste||"";
  if(c.f==="klemmen") return vptKlText(k);
  if(c.f==="du") return k.du?String(k.du).replace(".",",")+" %":""; return ""; }
const vptE=id=>{ const L=vtL(nav.g,nav.id); return ((L&&L.eintraege)||[]).find(x=>x.id===id); };
/* Hinweise je Zeile: fehlende Leitung, zu wenig Adern, Querschnitt zu klein */
function vptHinweise(k){ if(typeof vpPruef==="function"&&VP.M){ if(VPT.prM!==VP.M){ VPT.prM=VP.M; VPT.pr=vpPruef(VP.M); } return VPT.pr.filter(p=>p.id===k.id&&p.lvl==="warn").map(p=>p.t); }
  if(k.intern) return []; const H=[], kb=vpKabel(k.kabRoh);
  if(!kb) H.push("Leitung fehlt");
  else { if(kb.n<vpAdern(k)) H.push(`${k.funk.join(" ")} brauchen ${vpAdern(k)} Adern, Leitung hat ${kb.n}`); const iz=vpIz(kb.qs,k.p3); if(iz&&k.In&&iz<k.In) H.push(`${kb.qs} mm² zu klein für ${k.schutz} (Iz ≈ ${String(iz).replace(".",",")} A)`); }
  return H; }

/* ===== Darstellung ===== */
function vptZelle(k,e,c,darf){ const key=`${k.id}|${c.f}`, dd=darf&&(c.typ&&c.typ!=="ro"||!!c.vor); let inh="", cls="vc";
  if(c.typ==="ro"){ cls+=" vc-ro"; if(c.f==="klemmen"){ const t=vptKlText(k), i=t.indexOf(" · "); inh=i>0?`<b>${esc(t.slice(0,i))}</b><span>${esc(t.slice(i+3))}</span>`:esc(t); } else inh=esc(vptWert(k,e,c)); }
  else if(c.typ==="menu") inh=`<span class="vc-v">${esc(k.funk.join(" "))}</span>${k.ans?`<small>${esc((VP_ANS.find(a=>a[0]===k.ans)||[])[1]||"")}</small>`:""}`;
  else if(c.typ==="akt") inh=k.akt?`<b>${esc(k.akt.bmk)}</b><small>Kanal ${esc(k.akt.kanal)}</small>`:`<span class="vc-ph">${k.aktFehlt&&!k.p3?"Kanal fehlt":"–"}</span>`;
  else if(c.typ==="kat") inh=k.gerat?`${icon("vpkKat")}<span class="vc-v">${esc(k.gerat)}</span>`:`<span class="vc-ph">–</span>`;
  else if(c.typ==="sym"){ cls+=" vc-sym"; const t=k.vp.sym?((VP_SYM.find(x=>x[0]===k.vp.sym)||[])[1]||""):((VP_SYM.find(x=>x[0]===k.symAuto)||[])[1]||"ohne");
    inh=`<svg viewBox="-5 -1 10 10" aria-hidden="true">${VPG.verbraucher(0,0,k.sym||"kein")}</svg><span class="${k.vp.sym?"vc-v":"vc-ph"}"${k.vp.sym?"":` title="automatisch aus der Bezeichnung erkannt"`}>${esc(t)}</span>`; }
  else { const v=vptWert(k,e,c), ph=c.ph?c.ph(k):""; inh=v?`<span class="vc-v">${esc(v)}</span>`:ph?`<span class="vc-ph">${esc(ph)}</span>`:""; }
  if(c.num) cls+=" vc-num"; if(c.typ&&c.typ!=="ro") cls+=" vc-m"; if(dd) cls+=" vc-hatdd";
  return `<td class="${cls}" data-vtz="${esc(key)}" tabindex="-1" role="gridcell">${inh}${dd?`<button type="button" class="vc-dd" tabindex="-1" aria-label="Auswahl öffnen" title="Auswahl – gilt für alle markierten">${icon("vptDd")}</button>`:""}</td>`; }
function vptView(M,darf){ const L=vtL(nav.g,nav.id), E=(L&&L.eintraege)||[], SP=vptSicht();
  const alleAuto=M.kreise.length&&M.kreise.every(k=>!k.vp.sym), titel=c=>c.f==="sym"?`Verbraucher${alleAuto?" (auto)":""}`:c.t;
  /* Spaltenbreite am Rand im Kopf ziehen wie in Excel (Doppelklick = Standard), Kopf ziehen = verschieben, Rechtsklick = Menü */
  const bw=c=>Math.round(VPT.bw[c.f]||c.w), tabB=56+30+SP.reduce((a,c)=>a+bw(c),0);
  const cols=`<colgroup><col style="width:56px">${SP.map(c=>`<col data-f="${c.f}" style="width:${bw(c)}px">`).join("")}<col style="width:30px"></colgroup>`;
  const kopf=`<tr><th class="vpt-nrk" scope="col" title="Alles markieren (Strg+A)"><i></i></th>${SP.map(c=>`<th scope="col" data-f="${c.f}" title="${esc(c.tip?c.tip+" · ":"")}Klick markiert die Spalte, ziehen verschiebt sie"><span class="vpt-kt">${esc(titel(c))}</span><span class="vpt-rs" data-f="${c.f}" title="Breite ziehen · Doppelklick: Standard"></span></th>`).join("")}<th class="vpt-hk" scope="col"></th></tr>`;
  let pos=0; const zeile=k=>{ pos++; const e=E.find(x=>x.id===k.id), H=vptHinweise(k);
    return `<tr data-id="${esc(k.id)}"${k.intern?` class="intern"`:""}><th class="vpt-nr" scope="row" data-id="${esc(k.id)}" title="Zeile markieren · ziehen markiert mehrere · Rechtsklick für mehr">${pos}</th>${SP.map(c=>vptZelle(k,e,c,darf)).join("")}<td class="vpt-h">${H.length?`<span class="vpt-warn" title="${esc(H.join(" · "))}">${icon("warn")}</span>`:""}</td></tr>`; };
  const gruppen=M.gruppen.map(g=>{ const r=g.rcd, daten=r?[r.in&&`${r.in} A`,r.idn&&`${r.idn} mA`,r.typ&&`Typ ${r.typ}`].filter(Boolean).join(" · "):"";
    return `<tr class="vpt-gk"><td colspan="${SP.length+2}"><div class="vpt-gb"><span class="vpt-gi">${icon(r?"pwVt":"vpArtAll")}</span><span class="vpt-gt"><b>${r?`RCD ${esc(r.kz)}`:"Ohne RCD"}</b><small>${[daten,r&&r.bez,`${g.kreise.length} Abgang${g.kreise.length===1?"":"e"}`,g.leisteAuto&&`Leiste ${g.leisteAuto}`].filter(Boolean).map(esc).join(" · ")}</small></span>${r?`<button type="button" class="vpt-rg${r.gerat?"":" leer"}" data-act="vpkAuf" data-art="rcd" data-id="${esc(r.id)}" ${darf?"":"disabled"} title="Gerät für diesen RCD aus dem Katalog">${icon("vpkKat")}<span>${esc(r.gerat||"Gerät wählen")}</span></button>`:""}</div></td></tr>${g.kreise.map(zeile).join("")}`; }).join("");
  const leer=!M.kreise.length?`<tr><td colspan="${SP.length+2}" class="vpt-leer">Noch keine Abgänge – unten einen anlegen.</td></tr>`:"";
  const n=M.kreise.length, offen=M.kreise.filter(k=>vptHinweise(k).length).length;
  return `<div class="vpt" id="vpt"><div class="vpt-kopf"><span class="vpt-titel"><b>${n} Abgang${n===1?"":"e"}</b><small>${M.gruppen.filter(g=>g.rcd).length} RCD · ${M.kreise.filter(k=>k.p3).length} dreipolig</small></span>
      ${offen?`<button type="button" class="vpt-offen" data-act="vpPruefAuf" title="Prüfbericht öffnen">${icon("warn")}<span>${offen} mit Warnung</span></button>`:`<span class="vpt-ok">Keine Warnungen</span>`}<span class="vpo-rsp"></span>
      <span class="vpt-msel" id="vptMsel" hidden></span>
      <button type="button" class="vpt-spb" data-act="vptSpalten" title="Spalten ein- und ausblenden, Reihenfolge zurücksetzen">${icon("vptTab")}<span>Spalten${VPT.zu.size?` · ${VPT.zu.size} aus`:""}</span></button>
      <button type="button" class="vpt-tipp" data-act="vptHilfe" title="Alle Tastenkürzel und Mausgriffe">${icon("info")}<span>Bedienung</span></button>
      ${darf?`<span class="vpt-plusg"><button type="button" class="vpt-plus" data-act="vptNeu" title="Neuer Abgang unter der aktiven Zeile – Gerät und Absicherung wie darüber (Strg+Enter)">${icon("add")}<span>Abgang</span></button><button type="button" class="vpt-plusm" data-act="vptNeuMenue" title="Zuletzt verwendete Geräte · mehrere Abgänge auf einmal" aria-label="Weitere Möglichkeiten">${icon("vptDd")}</button></span>`:""}${VP.ans==="tabelle"&&!VP.panel?`<button type="button" class="vpt-pz" data-act="vpPanelTog" title="Eigenschaften einblenden" data-kurz="F4">${icon("vpPanel")}</button>`:""}</div>
    <div class="vpt-fx"><span class="vpt-fxn" id="vptFxN"></span><input id="vptFx" class="vpt-fxi" autocomplete="off" spellcheck="false" aria-label="Inhalt der aktiven Zelle" disabled></div>
    <div class="vpt-wrap" id="vptWrap"><table class="vpt-t" role="grid" aria-label="Abgänge" aria-multiselectable="true" style="width:${tabB}px">${cols}<thead>${kopf}</thead><tbody>${gruppen}${leer}</tbody></table>
      <div class="vpt-sel" id="vptSel" hidden>${darf?`<i class="vpt-fh" title="Ziehen füllt aus und zählt hoch · Alt beim Loslassen: nur kopieren · Doppelklick: bis zur letzten Zeile"></i>`:""}</div><div class="vpt-fp" id="vptFp" hidden></div><div class="vpt-clip" id="vptClip" hidden></div>
      ${darf?`<div class="vpt-unten"><button type="button" class="vpt-neu" data-act="vptNeu">${icon("add")}<span>Abgang hinzufügen</span></button><button type="button" class="vpt-neu vpt-neu2" data-act="vptViele">${icon("vptTab")}<span>Mehrere auf einmal …</span></button></div>`:""}</div></div>`; }

/* ---- Speichern ---- */
function vptSetz(id,f,v,mitRender=true){ if(!vpDarf()) return; v=String(v??"").trim();
  if(["kz","schutz","pole","bez"].includes(f)){ const L=vtL(nav.g,nav.id); if(!L) return; const e=(L.eintraege||[]).find(x=>x.id===id); if(!e) return;
    if(f==="pole"){ const n=parseInt(v,10); if(![1,2,3,4].includes(n)){ toast("Pole: 1 oder 3"); if(mitRender) vptRender(); return; } e.pole=n; }
    else e[f]=v;
    vtSchreiben(L); }
  else { const g=vtGeb(nav.g), s=g&&g.stromkreise.find(x=>x.id===id); if(!s) return;
    if(f==="leitung"){ const m=v.match(/^(\d+)\s*[x×*]\s*(\d+(?:[.,]\d+)?)$/i); if(m) v=`NYM-J ${m[1]}×${m[2].replace(".",",")}`; else v=v.replace(/(\d)\s*[x*]\s*(\d)/i,"$1×$2"); if(v) s.leitung=v; else delete s.leitung; }
    else if(f==="laenge"){ const n=parseFloat(v.replace(",",".")); if(n>=0) s.laenge=n; else delete s.laenge; }
    else if(f==="kabel"){ const n=parseInt(v,10); s.vp=s.vp||{}; if(n>1&&n<=9) s.vp.kabel=n; else delete s.vp.kabel; if(!Object.keys(s.vp).length) delete s.vp; }
    else { s.vp=s.vp||{}; if(v) s.vp[f]=v; else delete s.vp[f]; if(!Object.keys(s.vp).length) delete s.vp; }
    ecGebSpeichern(g); }
  if(mitRender) vptRender(); }
/* Neu zeichnen – Markierung, Fokus und Scrollstand bleiben (fokus=null: Fokus nicht anfassen) */
function vptRender(fokus=true,scroll=false){ const w=document.getElementById("vptWrap"); if(w){ VPT.scroll=w.scrollTop; VPT.scrollL=w.scrollLeft; } if(fokus!==null) VPT.hatFokus=!!fokus; if(scroll) VPT.scrollZu=true; render(); }
function vptMount(){ const w=document.getElementById("vptWrap"); if(!w) return; w.scrollTop=VPT.scroll||0; w.scrollLeft=VPT.scrollL||0; const ok=k=>!!k&&vptGueltig(k);
  if(VPT.ziel){ const z=VPT.ziel; VPT.ziel=null; if(ok(z)){ if(!VPT.cells.has(z)){ VPT.anz=VPT.ende=z; VPT.extra=[]; } else VPT.anz=z; VPT.hatFokus=true; } }
  if(!ok(VPT.anz)){ VPT.anz=VPT.ende=null; VPT.extra=[]; } if(!ok(VPT.ende)) VPT.ende=VPT.anz; VPT.extra=VPT.extra.filter(x=>ok(x.a)&&ok(x.b));
  /* In der Zeichnung gewählter Abgang → aktive Zeile */
  if(VP.sel&&VP.sel!==VPT.selGes&&(!VPT.anz||vptSp(VPT.anz)[0]!==VP.sel)&&vptK().some(k=>k.id===VP.sel)){ const C=vptSpS(), f=VPT.anz?vptSp(VPT.anz)[1]:(C.includes("bez")?"bez":C[0]); if(f){ VPT.anz=VPT.ende=`${VP.sel}|${f}`; VPT.extra=[]; VPT.scrollZu=true; } }
  vptNeuBer(); const sz=VPT.scrollZu; VPT.scrollZu=false;
  const dlg=document.getElementById("dlg"); vptZeig({fokus:VPT.hatFokus&&!(dlg&&!dlg.hidden),scroll:sz?true:null}); VPT.selGes=VP.sel;
  if(VPT.ed&&!document.body.contains(VPT.ed.inp)){ const E=VPT.ed; VPT.ed=null; if(ok(E.key)) vptEdit(E.key,{wert:E.inp.value,modus:E.modus,alt:E.alt}); } }
document.addEventListener("scroll",e=>{ if(e.target&&e.target.id==="vptWrap"){ VPT.scroll=e.target.scrollTop; VPT.scrollL=e.target.scrollLeft; if(VPT.ed) vptVorZeig(); } },true);

/* ===== Markierungsmodell =====
   anz = aktive Zelle (Anker), ende = andere Ecke des Bereichs, extra = weitere Bereiche (Strg+Klick).
   cells = alle markierten Zellen „id|feld“, zeilen = ganz markierte Zeilen (für Löschen, Übernehmen, Katalog). */
const vptK=()=>(VP.M&&VP.M.kreise)||[];
const vptSp=key=>{ const s=String(key), i=s.indexOf("|"); return [s.slice(0,i),s.slice(i+1)]; };
function vptRC(key){ if(!key) return [-1,-1]; const [id,f]=vptSp(key); return [vptK().findIndex(k=>k.id===id),vptSpS().indexOf(f)]; }
const vptPos=vptRC;
const vptGueltig=key=>{ const [r,c]=vptRC(key); return r>=0&&c>=0; };
function vptKey(r,c){ const K=vptK(), C=vptSpS(); if(!K.length||!C.length) return null; r=Math.max(0,Math.min(K.length-1,r)); c=Math.max(0,Math.min(C.length-1,c)); return `${K[r].id}|${C[c]}`; }
function vptRect(a,b){ const [r0,c0]=vptRC(a), [r1,c1]=vptRC(b||a); return {r0:Math.min(r0,r1),r1:Math.max(r0,r1),c0:Math.min(c0,c1),c1:Math.max(c0,c1)}; }
function vptBereich(a,b){ const R=vptRect(a,b), K=vptK(), C=vptSpS(), S=new Set(); if(R.r0<0||R.c0<0) return S;
  for(let r=R.r0;r<=R.r1;r++) for(let c=R.c0;c<=R.c1;c++) S.add(`${K[r].id}|${C[c]}`); return S; }
function vptNeuBer(){ const S=VPT.anz?vptBereich(VPT.anz,VPT.ende||VPT.anz):new Set(); VPT.extra.forEach(x=>vptBereich(x.a,x.b).forEach(k=>S.add(k))); VPT.cells=S;
  const C=vptSpS(); VPT.zeilen=new Set(S.size?vptK().filter(k=>C.every(f=>S.has(`${k.id}|${f}`))).map(k=>k.id):[]); }
function vptSetzB(a,b,o={}){ if(!a) return; if(o.add&&VPT.anz) VPT.extra=VPT.extra.concat([{a:VPT.anz,b:VPT.ende||VPT.anz}]); else VPT.extra=[];
  VPT.anz=a; VPT.ende=b||a; vptNeuBer(); vptZeig({scroll:o.scroll===false?null:VPT.ende,fokus:o.fokus!==false}); }
function vptWahl(key,o={}){ if(!key) return; if(o.erw&&VPT.anz){ VPT.ende=key; vptNeuBer(); vptZeig({scroll:o.scroll===false?null:key,fokus:true}); return; } vptSetzB(key,key,o); }
function vptAlles(){ const K=vptK(), C=vptSpS(); if(!K.length||!C.length) return; vptSetzB(`${K[0].id}|${C[0]}`,`${K[K.length-1].id}|${C[C.length-1]}`,{scroll:false}); }
function vptSpalteWahl(f,o={}){ const K=vptK(), C=vptSpS(); if(!K.length||!C.includes(f)) return;
  if(o.erw&&VPT.anz){ const ca=vptRC(VPT.anz)[1]; vptSetzB(`${K[0].id}|${C[ca]}`,`${K[K.length-1].id}|${f}`,{scroll:false}); return; }
  vptSetzB(`${K[0].id}|${f}`,`${K[K.length-1].id}|${f}`,{add:o.add,scroll:false}); }
function vptZeilenWahl(id,o={}){ const K=vptK(), C=vptSpS(); if(!C.length||!K.some(k=>k.id===id)) return;
  if(o.erw&&VPT.anz){ const ra=vptRC(VPT.anz)[0]; VPT.anz=`${K[ra].id}|${C[0]}`; VPT.ende=`${id}|${C[C.length-1]}`; vptNeuBer(); vptZeig({fokus:true}); return; }
  vptSetzB(`${id}|${C[0]}`,`${id}|${C[C.length-1]}`,{add:o.add,scroll:false}); }
const vptTd=key=>key?document.querySelector(`#vpt td.vc[data-vtz="${CSS.escape(key)}"]`):null;
function vptTdFokus(){ const td=vptTd(VPT.anz); if(td&&document.activeElement!==td) td.focus({preventScroll:true}); }
/* Lage eines Zellbereichs im Scrollbereich (für Rahmen, Ausfüll-Vorschau, Kopier-Rahmen) */
function vptLage(a,b){ const w=document.getElementById("vptWrap"), ta=vptTd(a), tb=vptTd(b); if(!w||!ta||!tb) return null; const W=w.getBoundingClientRect(), A=ta.getBoundingClientRect(), B=tb.getBoundingClientRect();
  const l=Math.min(A.left,B.left), t=Math.min(A.top,B.top), r=Math.max(A.right,B.right), u=Math.max(A.bottom,B.bottom);
  return {left:l-W.left+w.scrollLeft-1,top:t-W.top+w.scrollTop-1,width:r-l+1,height:u-t+1}; }
const vptSetzLage=(el,L)=>{ if(!el) return; if(!L){ el.hidden=true; return; } el.hidden=false; Object.assign(el.style,{left:L.left+"px",top:L.top+"px",width:L.width+"px",height:L.height+"px"}); };
function vptEcken(a,b){ const R=vptRect(a,b), K=vptK(), C=vptSpS(); if(R.r0<0||R.c0<0) return null; return [`${K[R.r0].id}|${C[R.c0]}`,`${K[R.r1].id}|${C[R.c1]}`]; }
/* Rahmen je RCD-Gruppe teilen (Max 02.12.2026: Rahmen lief quer durch den RCD-Balken) – das Ausfüllkästchen sitzt am letzten Teil */
function vptSegs(a,b){ const R=vptRect(a,b), K=vptK(), C=vptSpS(); if(R.r0<0||R.c0<0) return []; const S=[]; let s=R.r0;
  for(let r=R.r0+1;r<=R.r1+1;r++){ if(r>R.r1||K[r].gruppe!==K[r-1].gruppe){ S.push([`${K[s].id}|${C[R.c0]}`,`${K[r-1].id}|${C[R.c1]}`]); s=r; } } return S; }
function vptRahmen(el,segs){ if(!el) return; const w=el.parentElement; w.querySelectorAll(`[data-seg="${el.id}"]`).forEach(x=>x.remove()); if(!segs.length){ el.hidden=true; return; }
  segs.slice(0,-1).forEach(g=>{ const d=document.createElement("div"); d.className=el.className.replace(/\bohne-fh\b/,"").trim(); d.dataset.seg=el.id; w.insertBefore(d,el); vptSetzLage(d,vptLage(g[0],g[1])); });
  const z=segs[segs.length-1]; vptSetzLage(el,vptLage(z[0],z[1])); }
function vptOverlay(){ const el=document.getElementById("vptSel"); if(!el) return; el.classList.toggle("ohne-fh",VPT.extra.length>0); vptRahmen(el,VPT.anz?vptSegs(VPT.anz,VPT.ende):[]); }
function vptClipZeig(){ const el=document.getElementById("vptClip"); if(!el) return; vptRahmen(el,VPT.clipA&&vptGueltig(VPT.clipA)&&vptGueltig(VPT.clipB)?vptSegs(VPT.clipA,VPT.clipB):[]); }
function vptScrollIn(key){ const w=document.getElementById("vptWrap"), td=vptTd(key); if(!w||!td) return; const W=w.getBoundingClientRect(), A=td.getBoundingClientRect();
  const kopf=(w.querySelector("thead")||{getBoundingClientRect:()=>({height:34})}).getBoundingClientRect().height, nr=(w.querySelector("th.vpt-nrk")||{getBoundingClientRect:()=>({width:56})}).getBoundingClientRect().width;
  if(A.top<W.top+kopf+2) w.scrollTop-=W.top+kopf+2-A.top; else if(A.bottom>W.bottom-10) w.scrollTop+=A.bottom-W.bottom+10;
  if(A.left<W.left+nr+14) w.scrollLeft-=W.left+nr+14-A.left; else if(A.right>W.right-14) w.scrollLeft+=A.right-W.right+14; }
/* Markierung zeichnen: Zellen tönen, Kopf und Zeilennummern hervorheben, Rahmen + Ausfüllkästchen, Statuschip, Bearbeitungsleiste */
function vptZeig(o={}){ const tab=document.querySelector("#vpt .vpt-t"); if(!tab) return; const S=VPT.cells, viele=S.size>1, K=vptK();
  const Z=new Set([...S].map(k=>vptSp(k)[0])), F=new Set([...S].map(k=>vptSp(k)[1]));
  tab.querySelectorAll("td.vc").forEach(td=>{ const k=td.dataset.vtz, s=S.has(k), a=k===VPT.anz; td.classList.toggle("sel",s&&viele&&!a); td.classList.toggle("akt",a); td.setAttribute("aria-selected",String(s)); td.tabIndex=a?0:-1; });
  tab.querySelectorAll("thead th[data-f]").forEach(th=>{ const f=th.dataset.f; th.classList.toggle("sel",F.has(f)); th.classList.toggle("voll",K.length>1&&viele&&K.every(k=>S.has(`${k.id}|${f}`))); });
  tab.querySelectorAll("th.vpt-nr").forEach(th=>{ const id=th.dataset.id; th.classList.toggle("sel",Z.has(id)); th.classList.toggle("voll",viele&&VPT.zeilen.has(id)); });
  document.getElementById("vpt")?.classList.toggle("hat-sel",!!VPT.anz);
  vptOverlay(); vptClipZeig(); vptChip(); vptFxZeig();
  if(o.scroll) vptScrollIn(o.scroll===true?VPT.ende:o.scroll);
  if(o.fokus&&!VPT.ed) vptTdFokus();
  if(!o.still) vptSelSync(); }
/* Aktive Zeile = gewählter Abgang (Eigenschaften, in „Beides“ im Plan markiert) */
function vptSelSync(){ if(!VPT.anz) return; const id=vptSp(VPT.anz)[0], ms=VPT.zeilen.size>1?[...VPT.zeilen].sort().join():"", neu=VP.sel!==id||(VPT.msSig||"")!==ms; VPT.msSig=ms;
  VP.sel=id; VPT.selGes=id; VP.msel=ms?new Set(VPT.zeilen):new Set();
  if(neu&&(VP.ans==="beides"||VP.panel)){ clearTimeout(VPT.t); VPT.t=setTimeout(()=>{ if(VPT.ed||VPT.ziehZ||VPT.ziehR||VPT.fill||VPT.ziehS||VP.sel!==id||!document.getElementById("vpt")) return;
    const ae=document.activeElement; if(ae&&ae.matches&&ae.matches("input,textarea,select")&&!ae.closest("#vpt")) return;   /* nicht beim Tippen im Katalog o. Ä. neu zeichnen */
    VP.zeigen=id; const S=VP.S||[], j=S.findIndex(y=>y.art==="hs"&&y.svg.includes(`data-vpk="${id}"`)); if(j>=0) nav.b=j; vptRender(null); },300); } }
function vptChip(){ const el=document.getElementById("vptMsel"); if(!el) return; const n=VPT.cells.size; if(n<2){ el.hidden=true; return; }
  const z=VPT.zeilen.size; let t=z?`${z} Zeile${z===1?"":"n"} markiert`:`${n} Zellen markiert`; const K=vptK();
  const L=[...VPT.cells].filter(k=>k.endsWith("|laenge")).map(k=>{ const kk=K.find(x=>x.id===vptSp(k)[0]); return kk&&kk.m!=null?+kk.m:null; }).filter(x=>x!=null);
  if(L.length>1) t+=` · Σ Länge ${String(Math.round(L.reduce((a,b)=>a+b,0)*10)/10).replace(".",",")} m`;
  el.hidden=false; el.textContent=t; el.title=z?"Entf löscht die Zeilen · Rechtsklick für mehr":"Tippen + Strg+Enter schreibt in alle · ▾ wählt für alle · Rechtsklick für mehr"; }
/* Bearbeitungsleiste wie in Excel: Name der aktiven Zelle + ganzer Inhalt */
function vptFxZeig(){ const n=document.getElementById("vptFxN"), i=document.getElementById("vptFx"); if(!n||!i) return;
  if(!VPT.anz){ n.innerHTML=`<span>Zelle wählen</span>`; i.value=""; i.disabled=true; return; } if(document.activeElement===i) return;
  const [id,f]=vptSp(VPT.anz), k=vptK().find(x=>x.id===id), c=vptCol(f); if(!k||!c) return; const e=vptE(id), R=vptRect(VPT.anz,VPT.ende), viele=R.r1>R.r0||R.c1>R.c0;
  n.innerHTML=`<b>${esc(k.kz)}</b><span>${esc(c.t)}</span>${viele?`<small>${R.r1-R.r0+1} × ${R.c1-R.c0+1}</small>`:""}`;
  const text=!c.typ; i.value=VPT.ed&&VPT.ed.key===VPT.anz?VPT.ed.inp.value:text?vptWert(k,e,c):vptZText(k,e,c); i.placeholder=text&&c.ph?String(c.ph(k)||""):"";
  i.readOnly=!text||!vpDarf(); i.disabled=false; i.dataset.key=VPT.anz; VPT.fxAlt=i.value; }
function vptZText(k,e0,c){ if(!c) return ""; if(c.f==="leiter") return k.funk.join(" ")+(k.ans?` · ${(VP_ANS.find(a=>a[0]===k.ans)||[])[1]||""}`:""); if(c.f==="sym") return (VP_SYM.find(x=>x[0]===(k.vp.sym||k.symAuto))||[])[1]||""; if(c.f==="gerat") return k.gerat||""; if(c.f==="akt") return k.akt?`${k.akt.bmk} ${k.akt.kanal}`:""; return vptWert(k,e0,c); }
/* Zellen der Spalte f, die mit markiert sind (Auswahl aus Menü/Liste gilt für alle) */
function vptIdsSp(f,id){ const key=`${id}|${f}`; if(VPT.cells.size>1&&VPT.cells.has(key)){ const S=new Set([...VPT.cells].filter(x=>vptSp(x)[1]===f).map(x=>vptSp(x)[0])); return vptK().map(k=>k.id).filter(i=>S.has(i)); } return [id]; }

/* ===== Tastatur im Navigationsmodus (Fokus auf der aktiven Zelle) ===== */
document.addEventListener("keydown",e=>{ const td=e.target; if(!td||!td.classList||!td.classList.contains("vc")||nav.v!=="vplan"||!td.closest("#vpt")) return;
  if(!document.getElementById("menu").hidden||!document.getElementById("dlg").hidden) return;
  const k=e.key, strg=e.ctrlKey||e.metaKey, sh=e.shiftKey, alt=e.altKey, halt=()=>{ e.preventDefault(); e.stopPropagation(); };
  if(!VPT.anz||!vptGueltig(VPT.anz)){ VPT.anz=VPT.ende=td.dataset.vtz; VPT.extra=[]; vptNeuBer(); }
  const K=vptK(), C=vptSpS(), [ra,ca]=vptRC(VPT.anz), [re,ce]=vptRC(VPT.ende||VPT.anz), geh=(r,c,erw)=>{ const z=vptKey(r,c); if(z) vptWahl(z,{erw}); };
  const D={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[k];
  if(D&&alt&&!strg){ halt(); if(D[1]||!vpDarf()) return; VPT.ziel=VPT.anz; VPT.hatFokus=true; vpAbgSchieb(vptSp(VPT.anz)[0],D[0]); return; }
  if(D){ halt(); const [r0,c0]=sh?[re,ce]:[ra,ca]; let r=r0+D[0], c=c0+D[1]; if(strg){ if(D[0]) r=D[0]>0?K.length-1:0; if(D[1]) c=D[1]>0?C.length-1:0; } geh(r,c,sh); return; }
  if(k==="Tab"){ halt(); let r=ra, c=ca+(sh?-1:1); if(c>=C.length){ c=0; r++; } if(c<0){ c=C.length-1; r--; } if(r>=0&&r<K.length) geh(r,c,false); return; }
  if(k==="Home"||k==="End"){ halt(); const c=k==="Home"?0:C.length-1, r=strg?(k==="Home"?0:K.length-1):(sh?re:ra); geh(r,c,sh); return; }
  if(k==="PageDown"||k==="PageUp"){ halt(); const d=k==="PageDown"?12:-12; if(sh) geh(re+d,ce,true); else geh(ra+d,ca,false); return; }
  if(k===" "&&(sh||strg)){ halt(); const R=vptRect(VPT.anz,VPT.ende); if(sh&&strg) return vptAlles(); if(sh) vptSetzB(`${K[R.r0].id}|${C[0]}`,`${K[R.r1].id}|${C[C.length-1]}`,{scroll:false}); else vptSetzB(`${K[0].id}|${C[R.c0]}`,`${K[K.length-1].id}|${C[R.c1]}`,{scroll:false}); return; }
  if(strg&&(k==="a"||k==="A")){ halt(); vptAlles(); return; }
  if(k==="Enter"&&strg){ halt(); vptNeuZeile(); return; }
  if(k==="F2"||k==="Enter"){ halt(); vptOeffne(VPT.anz,{tastatur:true}); return; }
  if(k==="Escape"){ if(VPT.clipA){ halt(); VPT.clipA=VPT.clipB=null; vptClipZeig(); return; } if(VPT.cells.size>1){ halt(); vptWahl(VPT.anz,{scroll:false}); } return; }
  if(k==="Delete"||k==="Backspace"){ halt(); if(!vpDarf()) return; const Z=new Set([...VPT.cells].map(x=>vptSp(x)[0]));
    if(VPT.zeilen.size&&VPT.zeilen.size===Z.size){ const ids=K.map(x=>x.id).filter(i=>VPT.zeilen.has(i)); if(ids.length>1) vptWegDlg(ids); else vpAbgWegDlg(ids[0]); return; }
    if(k==="Backspace"&&VPT.cells.size===1&&!vptCol(vptSp(VPT.anz)[1]).typ) return vptEdit(VPT.anz,{init:""});
    vptLeeren(); return; }
  if(strg&&(k==="d"||k==="D")){ halt(); vptStrgD(); return; }
  if(k==="ContextMenu"||(k==="F10"&&sh)){ halt(); const r=td.getBoundingClientRect(); kontextMenu.tastatur=true; vptZellMenue(r.left+8,r.bottom); return; }
  if(strg||alt) return;   /* Strg+C/X/V laufen über copy/cut/paste, Strg+Z/Y über den Plan, F-Tasten weiter */
  if(k==="Dead"){ vptEdit(VPT.anz,{init:""}); return; }
  if(k.length===1){ halt(); vptOeffne(VPT.anz,{zeichen:k,tastatur:true}); } },true);
/* Strg+D: Bereich → nach unten ausfüllen, eine Zeile → Wert von oben */
function vptStrgD(){ if(!vpDarf()||!VPT.anz) return; const R=vptRect(VPT.anz,VPT.ende); if(R.r1>R.r0) return vptAusfuellen(false); const K=vptK(), C=vptSpS(); if(R.r0<1) return;
  let n=0; for(let c=R.c0;c<=R.c1;c++){ if(vptZSetz(K[R.r0].id,C[c],vptZWert(K[R.r0-1],C[c]))) n++; } vptRender(); if(!n) toast("Hier gibt es nichts von oben zu übernehmen"); }

/* ===== Öffnen: Textzelle → Eingabe, Menüzelle → Menü / Katalog ===== */
function vptOeffne(key,o={}){ if(!key) return; const [id,f]=vptSp(key), c=vptCol(f); if(!c) return; const td=vptTd(key), r=td?td.getBoundingClientRect():{left:200,bottom:200};
  if(c.typ==="ro"){ if(f==="klemmen"&&vptSpS().includes("leiste")&&vpDarf()){ const z=`${id}|leiste`; vptWahl(z); vptEdit(z,{voll:true}); } else toast(f==="klemmen"?"Klemmen ergeben sich aus Leiste, Leitern und Leitung":"Wird aus Leitung und Länge berechnet"); return; }
  if(!vpDarf()){ toast("Nur ansehen – Bearbeiten ist hier gesperrt"); return; }
  if(!c.typ) return vptEdit(key,{init:o.zeichen,voll:!!o.dd});
  const ids=vptIdsSp(f,id); kontextMenu.tastatur=!!o.tastatur;
  if(f==="leiter") return vptLeiterMenue(r.left,r.bottom,id,ids);
  if(f==="sym"){ const k=vptK().find(x=>x.id===id); if(!k) return; return vpSymKatMenue(r.left,r.bottom,{akt:k.vp.sym||"",auto:k.symAuto,mitAuto:true,wahl:v=>{ VPT.ziel=key; ids.forEach(i=>vptSetz(i,"sym",v,false)); vptRender(); if(ids.length>1) toast(`${ids.length} Abgänge geändert`); }}); }
  if(f==="gerat"){ if(o.dd) return vptGeratMenue(r.left,r.bottom,ids); vpkAuf({art:"sk",id,...(ids.length>1?{ids}:{})});
    if(o.zeichen){ VPK.q=o.zeichen; VPK.limit=60; render(); setTimeout(()=>{ const q=document.getElementById("vpkQ"); if(q){ q.focus(); try{ q.setSelectionRange(q.value.length,q.value.length); }catch(x){} } },50); } return; }
  if(f==="akt"&&typeof vaMenue==="function") vaMenue(r.left,r.bottom,id); }
function vptLeiterMenue(x,y,id,ids){ const k=vptK().find(z=>z.id===id); if(!k) return; const hatN=k.funk.includes("N"), hatPE=k.funk.includes("PE"), key=`${id}|leiter`;
  const s=(f,v)=>()=>{ VPT.ziel=key; ids.forEach(i=>vptSetz(i,f,v,false)); vptRender(); if(ids.length>1) toast(`${ids.length} Abgänge geändert`); };
  kontextMenu(x,y,[{t:hatN?"Ohne N":"Mit N",ic:"vpKlemme",fn:s("n",hatN?"0":"1")},{t:hatPE?"Ohne PE":"Mit PE",ic:"vpKlemme",fn:s("pe",hatPE?"0":"")},"-",
    ...VP_ANS.map(([v,t])=>({t:"Anschluss: "+t,ic:"vpKlemme",an:(k.ans||"")===v,fn:s("ans",v)}))]); }
/* Gerät: ▾ zeigt die zuletzt verwendeten Geräte (Max: „wenn ich zuletzt MBS B16 genommen habe, schlägt er die vor“) */
function vptGeratMenue(x,y,ids){ const R=(typeof vpkZuletzt==="function"?vpkZuletzt():[]).filter(r=>r.art==="sk").slice(0,6), z={art:"sk",id:ids[0],...(ids.length>1?{ids}:{})};
  const hat=ids.some(id=>(vptE(id)||{}).katalog), fuer=ids.length>1?` für ${ids.length}`:"";
  kontextMenu(x,y,[...R.map(r=>({t:`${r.t}${r.d?` · ${r.d}`:""}`,ic:"vpkKat",fn:()=>{ VPT.hatFokus=true; vpkSetze(r.id,z,r.pid); }})),R.length&&"-",
    {t:`Aus dem Katalog${fuer} …`,ic:"search",fn:()=>vpkAuf(z)},hat&&{t:ids.length>1?"Geräte entfernen":"Gerät entfernen",ic:"close",fn:()=>vptGeratWeg(ids)}]); }
function vptGeratWeg(ids){ if(!vpDarf()) return; const L=vtL(nav.g,nav.id); if(!L) return; let n=0; ids.forEach(id=>{ const e=(L.eintraege||[]).find(x=>x.id===id); if(e&&e.katalog){ delete e.katalog; delete e.prod; n++; } });
  if(n) vtSchreiben(L); vptRender(); toast(n?`Gerät bei ${n} Abgang${n===1?"":"en"} entfernt`:"Kein Gerät gesetzt"); }

/* ===== Eingabe in der Zelle (Bearbeitungsmodus) =====
   modus „neu“ (lostippen): Pfeile übernehmen und springen · „edit“ (F2/Enter/Doppelklick): ←/→ bewegen den Cursor */
function vptEdit(key,o={}){ if(!key||!vpDarf()) return; const [id,f]=vptSp(key), c=vptCol(f); if(!c) return; if(c.typ) return vptOeffne(key,o);
  if(VPT.ed) vptCommit(0,0,{still:true}); const td=vptTd(key), k=vptK().find(x=>x.id===id); if(!td||!k) return;
  if(VPT.anz!==key&&!VPT.cells.has(key)){ VPT.anz=VPT.ende=key; VPT.extra=[]; vptNeuBer(); vptZeig({}); } else if(VPT.anz!==key){ VPT.anz=key; vptZeig({}); }
  const alt=o.alt!=null?o.alt:vptWert(k,vptE(id),c), inp=document.createElement("input");
  inp.className="vpt-ed"; inp.type="text"; inp.autocomplete="off"; inp.spellcheck=false; if(c.im) inp.inputMode=c.im; inp.setAttribute("aria-label",`${c.t} ${k.kz}`);
  const ph=c.ph?String(c.ph(k)||""):""; if(ph) inp.placeholder=ph; inp.value=o.wert!=null?o.wert:o.init!=null?o.init:alt;
  td.classList.add("ed"); td.appendChild(inp); VPT.ed={key,inp,alt,modus:o.modus||(o.init!=null?"neu":"edit"),voll:!!o.voll,vi:-1,liste:[]};
  inp.focus({preventScroll:true}); const n=inp.value.length; try{ if(o.voll) inp.select(); else inp.setSelectionRange(n,n); }catch(x){}
  vptScrollIn(key); vptVorZeig(); vptFxZeig(); }
function vptCommit(dr=0,dc=0,o={}){ const E=VPT.ed; if(!E) return; VPT.ed=null; vptVorZu(); const td=E.inp.parentElement, v=o.wert!=null?o.wert:E.inp.value, [id,f]=vptSp(E.key);
  const ids=o.alle?vptIdsSp(f,id):[id], aend=o.alle||String(v).trim()!==String(E.alt).trim();
  let ziel=E.key; if(dr||dc){ const [r,c]=vptRC(E.key), K=vptK(), C=vptSpS(); let rr=r+dr, cc=c+dc; if(dc){ if(cc>=C.length){ cc=0; rr++; } if(cc<0){ cc=C.length-1; rr--; } } if(rr>=0&&rr<K.length&&cc>=0) ziel=`${K[rr].id}|${C[cc]}`; }
  if(o.alle) VPT.anz=E.key; else if(!o.still||!VPT.cells.has(E.key)){ VPT.anz=VPT.ende=ziel; VPT.extra=[]; }
  if(!aend){ E.inp.remove(); if(td) td.classList.remove("ed"); vptNeuBer(); vptZeig({scroll:true,fokus:!o.blur}); return; }
  ids.forEach(i=>vptSetz(i,f,v,false)); vptRender(o.blur?null:true,!o.still); if(ids.length>1) toast(`${ids.length} Zellen geändert`); }
function vptAbbruch(){ const E=VPT.ed; if(!E) return; VPT.ed=null; vptVorZu(); const td=E.inp.parentElement; E.inp.remove(); if(td) td.classList.remove("ed"); vptZeig({fokus:true}); }
document.addEventListener("keydown",e=>{ const inp=e.target; if(!inp||!inp.classList||!inp.classList.contains("vpt-ed")) return; const E=VPT.ed; if(!E||E.inp!==inp) return;
  const k=e.key, strg=e.ctrlKey||e.metaKey, L=E.liste||[], offen=L.length>0, halt=()=>{ e.preventDefault(); e.stopPropagation(); };
  if(offen&&(k==="ArrowDown"||k==="ArrowUp")&&!e.altKey){ halt(); E.vi=E.vi<0?(k==="ArrowDown"?0:L.length-1):(E.vi+(k==="ArrowDown"?1:-1)+L.length)%L.length; vptVorMark(); return; }
  if(k==="ArrowDown"&&e.altKey){ halt(); E.voll=true; E.zu=false; vptVorZeig(); return; }
  if(k==="Enter"){ halt(); if(offen&&E.vi>=0) return vptVorNimm(E.vi); return vptCommit(strg?0:(e.shiftKey?-1:1),0,{alle:strg}); }
  if(k==="Tab"){ halt(); const w=offen&&E.vi>=0?L[E.vi]:null; return vptCommit(0,e.shiftKey?-1:1,w!=null?{wert:w}:{}); }
  if(k==="Escape"){ halt(); if(offen&&(E.vi>=0||E.voll)){ E.vi=-1; E.voll=false; E.zu=true; vptVorZu(); E.liste=[]; return; } return vptAbbruch(); }
  if((k==="ArrowUp"||k==="ArrowDown")&&!e.altKey&&!e.shiftKey){ halt(); return vptCommit(k==="ArrowDown"?1:-1,0); }
  if((k==="ArrowLeft"||k==="ArrowRight")&&E.modus==="neu"&&!e.shiftKey&&!strg){ halt(); return vptCommit(0,k==="ArrowRight"?1:-1); }
  e.stopPropagation(); },true);
document.addEventListener("input",e=>{ const t=e.target; if(!t||!t.classList||!t.classList.contains("vpt-ed")||!VPT.ed) return; VPT.ed.vi=-1; VPT.ed.zu=false; vptVorZeig(); const fx=document.getElementById("vptFx"); if(fx) fx.value=t.value; });
document.addEventListener("focusout",e=>{ const E=VPT.ed; if(!E||e.target!==E.inp) return; setTimeout(()=>{ if(VPT.ed===E&&document.activeElement!==E.inp&&document.body.contains(E.inp)) vptCommit(0,0,{blur:true,still:true}); },0); },true);
/* Auswahlliste unter der Eingabe: feste Werte (Absicherung, Leitung, Leiste …) + was in der Spalte schon steht, häufigstes zuerst */
function vptVorschlaege(key,q,voll){ const [id,f]=vptSp(key), c=vptCol(f); if(!c||!(c.vor||c.auto)) return []; const s=String(q||"").trim().toLowerCase(); if(!s&&!voll) return [];
  const zahl=new Map(); vptK().forEach(k=>{ if(k.id===id) return; const v=vptWert(k,vptE(k.id),c); if(v) zahl.set(v,(zahl.get(v)||0)+1); });
  const ben=[...zahl.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"de",{numeric:true})).map(x=>x[0]);
  let L=[...new Set([...(c.vor?c.vor(VP.M)||[]:[]),...ben])];
  if(s&&!voll){ L=L.filter(v=>v.toLowerCase().includes(s)&&v.toLowerCase()!==s); L.sort((a,b)=>(b.toLowerCase().startsWith(s)?1:0)-(a.toLowerCase().startsWith(s)?1:0)); }
  return L.slice(0,voll?40:8); }
function vptVorZeig(){ const E=VPT.ed; if(!E){ vptVorZu(); return; } const L=E.zu?[]:vptVorschlaege(E.key,E.inp.value,E.voll); E.liste=L; let box=document.getElementById("vptVor");
  if(!L.length){ if(box) box.remove(); return; }
  if(!box){ box=document.createElement("div"); box.id="vptVor"; box.className="vpt-vor"; box.setAttribute("role","listbox"); document.body.appendChild(box); }
  const s=String(E.inp.value||"").trim(), hl=v=>{ if(!s||E.voll) return esc(v); const i=v.toLowerCase().indexOf(s.toLowerCase()); return i<0?esc(v):esc(v.slice(0,i))+`<b>${esc(v.slice(i,i+s.length))}</b>`+esc(v.slice(i+s.length)); };
  if(E.voll&&E.vi<0) E.vi=L.indexOf(String(E.inp.value)); const [id,f]=vptSp(E.key), n=E.voll?vptIdsSp(f,id).length:1;
  box.innerHTML=`${n>1?`<div class="vpt-vork">Gilt für ${n} markierte Zellen</div>`:""}${L.map((v,i)=>`<button type="button" class="vpt-vori${i===E.vi?" an":""}" data-vi="${i}" role="option" tabindex="-1">${hl(v)}</button>`).join("")}`;
  const td=E.inp.parentElement; if(!td) return; const r=td.getBoundingClientRect(); box.style.minWidth=Math.max(r.width,150)+"px"; box.style.left=Math.max(8,Math.min(r.left,innerWidth-box.offsetWidth-8))+"px";
  const h=box.offsetHeight; box.style.top=(r.bottom+4+h<innerHeight-8?r.bottom+4:Math.max(8,r.top-h-4))+"px"; vptVorMark(); }
function vptVorMark(){ const E=VPT.ed, box=document.getElementById("vptVor"); if(!E||!box) return; box.querySelectorAll(".vpt-vori").forEach((b,i)=>{ b.classList.toggle("an",i===E.vi); if(i===E.vi) b.scrollIntoView({block:"nearest"}); }); }
function vptVorZu(){ document.getElementById("vptVor")?.remove(); }
function vptVorNimm(i){ const E=VPT.ed; if(!E) return; const v=E.liste[i]; if(v==null) return; const [id,f]=vptSp(E.key), alle=E.voll&&vptIdsSp(f,id).length>1; vptCommit(E.voll?0:1,0,{wert:v,alle}); }
document.addEventListener("pointerdown",e=>{ const t=e.target; if(!t||!t.closest||!t.closest("#vptVor")) return; e.preventDefault(); e.stopPropagation(); const b=t.closest(".vpt-vori"); if(b) vptVorNimm(+b.dataset.vi); },true);

/* ===== Bearbeitungsleiste ===== */
function vptFxUeb(d){ const i=document.getElementById("vptFx"); if(!i||i.readOnly||!i.dataset.key) return; const key=i.dataset.key, [id,f]=vptSp(key), v=i.value; let ziel=key;
  if(d){ const [r,c]=vptRC(key); ziel=vptKey(r+d[0],c+d[1])||key; } VPT.anz=VPT.ende=ziel; VPT.extra=[];
  if(v!==VPT.fxAlt){ VPT.fxAlt=v; vptSetz(id,f,v,false); vptRender(true,true); } else { vptNeuBer(); vptZeig({fokus:true,scroll:true}); } }
document.addEventListener("keydown",e=>{ const i=e.target; if(!i||i.id!=="vptFx") return; e.stopPropagation();
  if(e.key==="Enter"||e.key==="Tab"){ e.preventDefault(); vptFxUeb(e.key==="Tab"?[0,e.shiftKey?-1:1]:[e.shiftKey?-1:1,0]); }
  else if(e.key==="Escape"){ e.preventDefault(); i.value=VPT.fxAlt||""; VPT.hatFokus=true; vptTdFokus(); } },true);
document.addEventListener("focusout",e=>{ const i=e.target; if(!i||i.id!=="vptFx"||i.readOnly||!i.dataset.key||i.value===VPT.fxAlt) return; const [id,f]=vptSp(i.dataset.key); VPT.fxAlt=i.value; vptSetz(id,f,i.value,false); setTimeout(()=>vptRender(null),0); },true);
document.addEventListener("focusin",e=>{ const t=e.target; if(!t||!t.closest) return; if(t.id==="vptFx"&&VPT.ed) vptCommit(0,0,{still:true,blur:true}); VPT.hatFokus=!!t.closest("#vpt td.vc,#vpt .vpt-ed"); },true);

/* ===== Maus: Zellen, Zeilennummern, Spaltenköpfe, Ausfüllkästchen ===== */
document.addEventListener("pointerdown",e=>{ if(nav.v!=="vplan") return; const t=e.target; if(!t||!t.closest||!t.closest("#vpt")||t.closest(".vpt-ed")) return; const strg=e.ctrlKey||e.metaKey;
  if(t.closest(".vpt-fh")){ if(e.button!==0||!vpDarf()) return; e.preventDefault(); e.stopPropagation(); if(VPT.ed) vptCommit(0,0,{still:true}); VPT.fill={r:null}; document.body.classList.add("vpt-fuellt"); return; }
  const td=t.closest("td.vc");
  if(td){ const key=td.dataset.vtz; if(e.button===2){ if(VPT.ed&&VPT.ed.key!==key) vptCommit(0,0,{still:true}); if(!VPT.cells.has(key)) vptWahl(key,{scroll:false}); VPT.hatFokus=true; return; } if(e.button!==0) return;
    e.preventDefault(); if(VPT.ed){ if(VPT.ed.key===key) return; vptCommit(0,0,{still:true}); }
    if(t.closest(".vc-dd")){ if(!(VPT.cells.size>1&&VPT.cells.has(key))) vptWahl(key,{scroll:false}); VPT.hatFokus=true; return; }
    VPT.tap=null; if(e.shiftKey) vptWahl(key,{erw:true,scroll:false}); else if(strg) vptWahl(key,{add:true,scroll:false});
    else { if(e.pointerType!=="mouse"&&VPT.anz===key&&VPT.cells.size===1) VPT.tap=key; vptWahl(key,{scroll:false}); VPT.ziehZ={start:key,akt:key}; }
    VPT.hatFokus=true; return; }
  const nr=t.closest("th.vpt-nr");
  if(nr){ if(e.button===2){ if(!VPT.zeilen.has(nr.dataset.id)) vptZeilenWahl(nr.dataset.id); return; } if(e.button!==0) return; e.preventDefault(); if(VPT.ed) vptCommit(0,0,{still:true});
    vptZeilenWahl(nr.dataset.id,{erw:e.shiftKey,add:strg}); if(!e.shiftKey) VPT.ziehR=true; VPT.hatFokus=true; return; }
  if(t.closest("thead th.vpt-nrk")&&e.button===0){ e.preventDefault(); if(VPT.ed) vptCommit(0,0,{still:true}); vptAlles(); return; }
  const th=t.closest("thead th[data-f]");
  if(th&&!t.closest(".vpt-rs")&&e.button===0){ e.preventDefault(); if(VPT.ed) vptCommit(0,0,{still:true}); VPT.ziehS={f:th.dataset.f,x:e.clientX,y:e.clientY,zieht:false,sh:e.shiftKey,strg}; } },true);
function vptAutoScroll(e,nurQuer){ const w=document.getElementById("vptWrap"); if(!w) return; const r=w.getBoundingClientRect();
  if(!nurQuer){ if(e.clientY<r.top+46) w.scrollTop-=16; else if(e.clientY>r.bottom-24) w.scrollTop+=16; } if(e.clientX<r.left+72) w.scrollLeft-=16; else if(e.clientX>r.right-24) w.scrollLeft+=16; }
const vptUnter=(e,sel)=>{ const el=document.elementFromPoint(e.clientX,e.clientY); return el&&el.closest?el.closest(sel):null; };
document.addEventListener("pointermove",e=>{ if(!(e.buttons&1)) return;
  if(VPT.ziehZ){ const td=vptUnter(e,"#vpt td.vc"); if(td&&td.dataset.vtz!==VPT.ziehZ.akt){ VPT.ziehZ.akt=td.dataset.vtz; VPT.ende=td.dataset.vtz; vptNeuBer(); vptZeig({}); document.body.classList.add("vpt-markiert"); } vptAutoScroll(e); return; }
  if(VPT.ziehR){ const tr=vptUnter(e,"#vpt tr[data-id]"), C=vptSpS(); if(tr){ const z=`${tr.dataset.id}|${C[C.length-1]}`; if(z!==VPT.ende){ VPT.ende=z; vptNeuBer(); vptZeig({}); document.body.classList.add("vpt-markiert"); } } vptAutoScroll(e); return; }
  if(VPT.fill){ const tr=vptUnter(e,"#vpt tr[data-id]"); if(tr){ const r=vptK().findIndex(k=>k.id===tr.dataset.id); if(r>=0&&r!==VPT.fill.r){ VPT.fill.r=r; vptFuellVorschau(); } } vptAutoScroll(e); return; }
  if(VPT.ziehS){ const Z=VPT.ziehS; if(!Z.zieht&&Math.abs(e.clientX-Z.x)<6) return; if(!Z.zieht){ Z.zieht=true; document.body.classList.add("vpt-spzieht"); vptSpGeist(Z); } vptSpZiehen(Z,e); vptAutoScroll(e,true); } });
addEventListener("pointerup",e=>{
  if(VPT.ziehZ||VPT.ziehR){ VPT.ziehZ=VPT.ziehR=null; document.body.classList.remove("vpt-markiert"); vptSelSync(); return; }
  if(VPT.fill){ const F=VPT.fill; VPT.fill=null; document.body.classList.remove("vpt-fuellt"); vptRahmen(document.getElementById("vptFp"),[]); if(F.r!=null) vptFuellen(F.r,e.altKey||e.ctrlKey||e.metaKey); return; }
  if(VPT.ziehS){ const Z=VPT.ziehS; VPT.ziehS=null; document.body.classList.remove("vpt-spzieht"); document.getElementById("vptGeist")?.remove(); document.getElementById("vptSpMark")?.remove(); document.querySelectorAll("#vpt thead th.zieht").forEach(x=>x.classList.remove("zieht"));
    if(Z.zieht){ if(Z.ziel!=null) vptSpSchieb(Z.f,Z.ziel); } else vptSpalteWahl(Z.f,{erw:Z.sh,add:Z.strg}); } },true);
addEventListener("pointercancel",()=>{ VPT.ziehZ=VPT.ziehR=VPT.fill=VPT.ziehS=null; document.body.classList.remove("vpt-markiert","vpt-fuellt","vpt-spzieht"); document.getElementById("vptGeist")?.remove(); document.getElementById("vptSpMark")?.remove(); });
document.addEventListener("click",e=>{ if(nav.v!=="vplan") return; const t=e.target; if(!t||!t.closest) return;
  const dd=t.closest("#vpt td.vc .vc-dd"); if(dd){ e.preventDefault(); e.stopPropagation(); vptOeffne(dd.closest("td").dataset.vtz,{dd:true}); return; }
  const td=t.closest("#vpt td.vc"); if(td&&VPT.tap&&VPT.tap===td.dataset.vtz){ VPT.tap=null; e.preventDefault(); vptOeffne(td.dataset.vtz,{}); } },true);
document.addEventListener("dblclick",e=>{ if(nav.v!=="vplan") return; const t=e.target; if(!t||!t.closest) return;
  if(t.closest("#vpt .vpt-fh")){ e.preventDefault(); e.stopPropagation(); vptFuellen(vptK().length-1,e.altKey); return; }
  const td=t.closest("#vpt td.vc"); if(!td||t.closest(".vc-dd,.vpt-ed")) return; e.preventDefault(); vptOeffne(td.dataset.vtz,{}); },true);
/* Klick außerhalb der Zellen (RCD-Balken, Leerfläche, Zeichnung, Eigenschaften …) hebt die Mehrfachmarkierung auf (Max 02.12.2026) */
document.addEventListener("pointerdown",e=>{ if(nav.v!=="vplan"||e.button>1) return; const t=e.target; if(!t||!t.closest) return;
  if(!t.closest("#vpt,#menu,#dlg,#vpk,#vptVor,#scrim,.toast")) VPT.hatFokus=false;   /* Klick in die Zeichnung o. Ä.: Tabelle holt sich den Fokus nicht zurück */
  if(t.closest("#vpt td.vc,#vpt th.vpt-nr,#vpt thead th,#vpt .vpt-sel,#vpt .vpt-kopf,#vpt .vpt-fx,#menu,#dlg,#vpk,#vptVor,.toast,#scrim")) return;
  if(VPT.cells.size>1||VPT.extra.length){ VPT.extra=[]; VPT.ende=VPT.anz; vptNeuBer(); vptZeig({still:true}); } },true);

/* ===== Spalten verschieben (Kopf ziehen) ===== */
function vptSpGeist(Z){ const th=document.querySelector(`#vpt thead th[data-f="${CSS.escape(Z.f)}"]`); const g=document.createElement("div"); g.id="vptGeist"; g.className="vpt-geist"; g.textContent=th?th.textContent.trim():Z.f; document.body.appendChild(g);
  const m=document.createElement("div"); m.id="vptSpMark"; m.className="vpt-spmark"; document.getElementById("vptWrap")?.appendChild(m); if(th) th.classList.add("zieht"); }
function vptSpZiehen(Z,e){ const g=document.getElementById("vptGeist"); if(g){ g.style.left=(e.clientX+12)+"px"; g.style.top=(e.clientY+14)+"px"; }
  const ths=[...document.querySelectorAll("#vpt thead th[data-f]")]; if(!ths.length) return; let ziel=ths.length; for(let i=0;i<ths.length;i++){ const r=ths[i].getBoundingClientRect(); if(e.clientX<r.left+r.width/2){ ziel=i; break; } }
  Z.ziel=ziel; const w=document.getElementById("vptWrap"), m=document.getElementById("vptSpMark"), tab=w&&w.querySelector(".vpt-t"); if(!w||!m||!tab) return;
  const W=w.getBoundingClientRect(), ref=ths[Math.min(ziel,ths.length-1)].getBoundingClientRect(), x=ziel<ths.length?ref.left:ref.right, T=tab.getBoundingClientRect();
  Object.assign(m.style,{left:(x-W.left+w.scrollLeft-2)+"px",top:(T.top-W.top+w.scrollTop)+"px",height:T.height+"px"}); }
function vptSpSchieb(f,ziel){ const sicht=vptSpS(), alle=vptSpalten().map(c=>c.f), vor=ziel<sicht.length?sicht[ziel]:null; if(vor===f) return;
  const A=alle.filter(x=>x!==f), i=vor?A.indexOf(vor):A.length; A.splice(i<0?A.length:i,0,f); if(A.join()===alle.join()) return; vptOrdSetz(A); toast(`„${(vptCol(f)||{}).t||f}“ verschoben – Rechtsklick auf den Kopf: Standard-Reihenfolge`); }

/* ===== Ausfüllen (Kästchen ziehen) – Text mit Zahl am Ende zählt hoch: -F1.1 → -F1.2, Büro 1 → Büro 2; zwei Werte geben die Schrittweite vor ===== */
function vptSerie(V,i,runter){ const n=V.length, kop=()=>runter?V[(i-1)%n]:V[n-1-((i-1)%n)], rx=/^(.*?)(\d+)(\D*)$/, M=V.map(v=>String(v).match(rx));
  if(!M.every(Boolean)) return kop(); const pre=M[0][1], suf=M[0][3]; if(!M.every(m=>m[1]===pre&&m[3]===suf)) return kop();
  const z=M.map(m=>+m[2]), breit=M[0][2].length; let d=1; if(n>1){ d=z[1]-z[0]; if(!d||!z.every((x,j)=>!j||x-z[j-1]===d)) return kop(); }
  const neu=runter?z[n-1]+d*i:z[0]-d*i; return neu<0?kop():pre+String(neu).padStart(breit,"0")+suf; }
function vptFuellVorschau(){ const F=VPT.fill, fp=document.getElementById("vptFp"); if(!F||!fp||!VPT.anz) return; const R=vptRect(VPT.anz,VPT.ende), K=vptK(), C=vptSpS();
  if(F.r>=R.r0&&F.r<=R.r1){ vptRahmen(fp,[]); return; } vptRahmen(fp,vptSegs(`${K[Math.min(R.r0,F.r)].id}|${C[R.c0]}`,`${K[Math.max(R.r1,F.r)].id}|${C[R.c1]}`)); }
function vptFuellen(rz,kopie){ if(!vpDarf()||!VPT.anz) return; const R=vptRect(VPT.anz,VPT.ende), K=vptK(), C=vptSpS(); if(rz<0||rz>=K.length||rz>=R.r0&&rz<=R.r1) return; const runter=rz>R.r1;
  const ziele=[]; if(runter) for(let r=R.r1+1;r<=rz;r++) ziele.push(K[r]); else for(let r=R.r0-1;r>=rz;r--) ziele.push(K[r]);
  let n=0; for(let c=R.c0;c<=R.c1;c++){ const f=C[c], col=vptCol(f); if(!col||col.typ==="ro"||f==="akt") continue; const Q=K.slice(R.r0,R.r1+1);
    if(!col.typ){ const V=Q.map(k=>vptWert(k,vptE(k.id),col)); ziele.forEach((k,j)=>{ const v=col.serie&&!kopie?vptSerie(V,j+1,runter):(runter?V[j%V.length]:V[V.length-1-(j%V.length)]); vptSetz(k.id,f,v,false); n++; }); }
    else { const W=Q.map(k=>vptZWert(k,f)); ziele.forEach((k,j)=>{ if(vptZSetz(k.id,f,runter?W[j%W.length]:W[W.length-1-(j%W.length)])) n++; }); } }
  const r0=Math.min(R.r0,rz), r1=Math.max(R.r1,rz); VPT.anz=`${K[r0].id}|${C[R.c0]}`; VPT.ende=`${K[r1].id}|${C[R.c1]}`; VPT.extra=[];
  vptRender(); toast(n?`${n} Zelle${n===1?"":"n"} ausgefüllt${kopie?" – kopiert":""}`:"Diese Spalten lassen sich nicht ausfüllen"); }
/* Rechtsklick „Nach unten ausfüllen“ / Strg+D: oberste Zelle je Spalte nach unten, wahlweise hochzählen */
function vptHoch(t,n){ const m=String(t).match(/^(.*?)(\d+)(\D*)$/); if(!m) return t; const z=String(+m[2]+n).padStart(m[2].length,"0"); return m[1]+z+m[3]; }
function vptAusfuellen(zaehl){ if(!vpDarf()) return; const K=vptK(), L=vtL(nav.g,nav.id), E=(L&&L.eintraege)||[], T=new Set(vptEinG().filter(c=>!c.typ).map(c=>c.f)), nach={};
  [...VPT.cells].map(k=>[k,...vptRC(k)]).sort((a,b)=>a[1]-b[1]).forEach(([k,r])=>{ const f=vptSp(k)[1]; (nach[f]=nach[f]||[]).push(K[r]); });
  let n=0; Object.entries(nach).forEach(([f,R])=>{ if(R.length<2) return; const q=R[0];
    if(!T.has(f)){ const w=vptZWert(q,f); R.slice(1).forEach(k=>{ if(vptZSetz(k.id,f,w)) n++; }); return; }
    const c=vptCol(f), v0=vptWert(q,E.find(x=>x.id===q.id),c); R.slice(1).forEach((k,i)=>{ vptSetz(k.id,f,zaehl?vptHoch(v0,i+1):v0,false); n++; }); });
  vptRender(); toast(n?`${n} Zellen ausgefüllt`:"Diese Spalte lässt sich nicht ausfüllen"); }
function vptAlleSetz(f0,wert,quelle){ const ids=[...VPT.cells].filter(k=>vptSp(k)[1]===f0).map(k=>vptSp(k)[0]); if(quelle&&!ids.includes(quelle)) ids.push(quelle); ids.forEach(id=>vptSetz(id,f0,wert,false)); return ids.length; }
let VPT_ALLE=null;
function vptAlleDlg(){ const f=vptSp(VPT.anz||[...VPT.cells][0])[1], c=vptCol(f); VPT_ALLE=f;
  dialog(`${vptIdsSp(f,vptSp(VPT.anz)[0]).length} Zellen ändern`,`<div class="fg1">${tf("vptAlleW",c?c.t:"Wert","",{form:true,ph:c&&c.ph?String(c.ph(vptK()[0])||""):""})}</div><p class="meta" style="margin:10px 4px 0">Der Wert gilt für alle markierten Zellen der Spalte „${esc(c?c.t:f)}“. Schneller: lostippen und Strg+Enter.</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="vptAlleOk">Übernehmen</button>`); setTimeout(()=>document.getElementById("f_vptAlleW")?.focus(),60); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="vptAlleOk"]'); if(!b) return; e.stopPropagation(); const v=formVals().vptAlleW||"", f=VPT_ALLE; closeOverlays(); if(!f) return; const n=vptAlleSetz(f,v); vptRender(); toast(`${n} Zellen geändert`); },true);
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.id==="f_vptAlleW"){ e.preventDefault(); document.querySelector('#dlg [data-act="vptAlleOk"]')?.click(); } },true);
function vptLeeren(still){ if(!vpDarf()) return 0; const L=vtL(nav.g,nav.id), E=(L&&L.eintraege)||[]; let n=0, ger=false;
  VPT.cells.forEach(k=>{ const [id,f]=vptSp(k), c=vptCol(f); if(!c) return;
    if(!c.typ){ vptSetz(id,f,f==="pole"?"1":"",false); n++; } else if(c.typ==="sym"){ vptSetz(id,"sym","",false); n++; }
    else if(c.typ==="kat"){ const e=E.find(x=>x.id===id); if(e&&e.katalog){ delete e.katalog; delete e.prod; ger=true; n++; } } });
  if(ger&&L) vtSchreiben(L); vptRender(); if(!still) toast(n?`${n} Zelle${n===1?"":"n"} geleert – Strg+Z holt sie zurück`:"Nichts zu leeren"); return n; }

/* ===== Kopieren / Ausschneiden / Einfügen – auch mit Excel (Text mit Tabs, dazu HTML-Tabelle) =====
   Gerät, Verbraucher und Leiter gehen über die interne Ablage. Ein Wert in mehrere markierte Zellen; ein Block ab der linken oberen Ecke,
   passt er mehrmals in die Markierung, wird er wiederholt (eine Zeile kopieren, zehn markieren, einfügen). */
function vptZWert(k,f){ const e=vptE(k.id), g=vtGeb(nav.g), s0=g&&g.stromkreise.find(x=>x.id===k.id), v=(s0&&s0.vp)||{}, kop=o=>o==null?o:JSON.parse(JSON.stringify(o));
  if(f==="gerat") return {f,katalog:kop(e&&e.katalog),te:e&&e.te,prod:e&&e.prod,schutz:e&&e.schutz,pole:e&&e.pole,art:e&&e.art};
  if(f==="sym") return {f,sym:v.sym||""}; if(f==="leiter") return {f,n:v.n,pe:v.pe,ans:v.ans}; if(f==="akt") return null;
  return {f,t:vptWert(k,e,vptCol(f))}; }
function vptZSetz(id,f,w){ if(!w) return false; const L=vtL(nav.g,nav.id), g=vtGeb(nav.g);
  if(w.t!=null){ const T=new Set(vptEinAlle.filter(c=>!c.typ).map(c=>c.f)); if(!T.has(f)) return false; vptSetz(id,f,w.t,false); return true; }
  if(w.f!==f) return false;
  if(f==="gerat"){ const e=L&&(L.eintraege||[]).find(x=>x.id===id); if(!e||e.art!==(w.art||"sk")) return false; ["katalog","te","prod"].forEach(x=>{ if(w[x]!=null) e[x]=JSON.parse(JSON.stringify(w[x])); else delete e[x]; }); if(w.katalog){ e.schutz=w.schutz; e.pole=w.pole; } vtSchreiben(L); return true; }
  const s0=g&&g.stromkreise.find(x=>x.id===id); if(!s0) return false; s0.vp=s0.vp||{};
  (f==="sym"?["sym"]:["n","pe","ans"]).forEach(x=>{ if(w[x]!=null&&w[x]!=="") s0.vp[x]=w[x]; else delete s0.vp[x]; }); ecGebSpeichern(g); return true; }
function vptKopie(){ const K=vptK(), C=vptSpS(), sel=VPT.cells.size?VPT.cells:new Set([VPT.anz]), P=[...sel].map(vptRC);
  const r0=Math.min(...P.map(p=>p[0])), r1=Math.max(...P.map(p=>p[0])), c0=Math.min(...P.map(p=>p[1])), c1=Math.max(...P.map(p=>p[1])), Z=[], T=[], H=[];
  for(let r=r0;r<=r1;r++){ const z=[], t=[]; for(let c=c0;c<=c1;c++){ const k=`${K[r].id}|${C[c]}`, w=sel.has(k)?vptZWert(K[r],C[c]):null; z.push(w); t.push(sel.has(k)?(w&&w.t!=null?w.t:vptZText(K[r],vptE(K[r].id),vptCol(C[c]))):""); } Z.push(z); T.push(t); }
  const text=T.map(t=>t.join("\t")).join("\n"), html=`<table>${T.map(t=>`<tr>${t.map(x=>`<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</table>`;
  VPT.clip={Z,text}; VPT.clipA=`${K[r0].id}|${C[c0]}`; VPT.clipB=`${K[r1].id}|${C[c1]}`; vptClipZeig(); return {text,html,n:sel.size}; }
function vptEinfuegen(text){ if(!vpDarf()||!VPT.anz) return; const K=vptK(), C=vptSpS(); let Z=null;
  if(VPT.clip&&(text==null||text===VPT.clip.text)) Z=VPT.clip.Z; else if(text) Z=String(text).replace(/\r/g,"").replace(/\n$/,"").split("\n").map(z=>z.split("\t").map(t=>({t})));
  if(!Z||!Z.length) return; const R=vptRect(VPT.anz,VPT.ende), viele=VPT.cells.size>1; let n=0;
  if(Z.length===1&&Z[0].length===1&&viele){ VPT.cells.forEach(k=>{ const [id,f]=vptSp(k); if(vptZSetz(id,f,Z[0][0])) n++; }); }
  else { const h=Z.length, w=Z[0].length, zr=R.r1-R.r0+1, zc=R.c1-R.c0+1, H=viele&&zr%h===0?zr:h, B=viele&&zc%w===0?zc:w;
    for(let i=0;i<H;i++) for(let j=0;j<B;j++){ const r=R.r0+i, c=R.c0+j; if(r<K.length&&c<C.length&&vptZSetz(K[r].id,C[c],Z[i%h][j%w])) n++; }
    VPT.anz=vptKey(R.r0,R.c0); VPT.ende=vptKey(R.r0+H-1,R.c0+B-1); VPT.extra=[]; }
  vptRender(); toast(n?`${n} Zelle${n===1?"":"n"} eingefügt`:"Passt hier nicht – andere Spalte"); }
const vptGridFokus=()=>{ const a=document.activeElement; return !!(a&&a.classList&&a.classList.contains("vc")&&a.closest("#vpt")&&nav.v==="vplan"); };
document.addEventListener("copy",e=>{ if(!vptGridFokus()||!VPT.anz) return; e.preventDefault(); const K=vptKopie(); e.clipboardData.setData("text/plain",K.text); e.clipboardData.setData("text/html",K.html); toast(K.n>1?`${K.n} Zellen kopiert`:"Zelle kopiert"); });
document.addEventListener("cut",e=>{ if(!vptGridFokus()||!VPT.anz) return; e.preventDefault(); const K=vptKopie(); e.clipboardData.setData("text/plain",K.text); e.clipboardData.setData("text/html",K.html); if(vpDarf()){ vptLeeren(true); toast(K.n>1?`${K.n} Zellen ausgeschnitten`:"Zelle ausgeschnitten"); } });
document.addEventListener("paste",e=>{ if(!vptGridFokus()||!VPT.anz) return; e.preventDefault(); vptEinfuegen((e.clipboardData&&e.clipboardData.getData("text/plain"))||null); });
function vptKopierenMenue(aus){ const K=vptKopie(); try{ navigator.clipboard&&navigator.clipboard.writeText(K.text).catch(()=>{}); }catch(x){} if(aus&&vpDarf()){ vptLeeren(true); toast(`${K.n>1?K.n+" Zellen":"Zelle"} ausgeschnitten`); } else toast(K.n>1?`${K.n} Zellen kopiert`:"Zelle kopiert"); }
function vptEinfuegenMenue(){ try{ if(navigator.clipboard&&navigator.clipboard.readText){ navigator.clipboard.readText().then(t=>vptEinfuegen(t||null)).catch(()=>vptEinfuegen(null)); return; } }catch(x){} vptEinfuegen(null); }

/* ===== Rechtsklick: Zellen / Zeilen ===== */
function vptZellMenue(x,y){ if(!VPT.anz) return; const darf=vpDarf(), K=vptK(), id=vptSp(VPT.anz)[0], k=K.find(z=>z.id===id), n=VPT.cells.size, R=vptRect(VPT.anz,VPT.ende);
  const Zs=new Set([...VPT.cells].map(c=>vptSp(c)[0])), rows=K.map(z=>z.id).filter(i=>Zs.has(i)), viele=rows.length>1, nurText=[...VPT.cells].every(c=>!(vptCol(vptSp(c)[1])||{}).typ);
  const ger=[...VPT.cells].filter(c=>c.endsWith("|gerat")).map(c=>vptSp(c)[0]), vq=VPT.vorlage&&K.find(z=>z.id===VPT.vorlage), anker=K.find(z=>z.id===rows[0]);
  kontextMenu(x,y,[darf&&{t:"Ausschneiden",ic:"vptCut",kurz:"Strg+X",fn:()=>vptKopierenMenue(true)},{t:"Kopieren",ic:"vptCopy",kurz:"Strg+C",fn:()=>vptKopierenMenue(false)},darf&&{t:"Einfügen",ic:"vptPaste",kurz:"Strg+V",fn:vptEinfuegenMenue},"-",
    darf&&n>1&&nurText&&{t:`Wert für ${n} Zellen eingeben …`,ic:"add",fn:vptAlleDlg},
    darf&&R.r1>R.r0&&{t:"Nach unten ausfüllen",ic:"vptRunter",kurz:"Strg+D",fn:()=>vptAusfuellen(false)},darf&&R.r1>R.r0&&nurText&&{t:"Ausfüllen und hochzählen",ic:"vptRunter",fn:()=>vptAusfuellen(true)},
    darf&&ger.length&&{t:ger.length>1?`Gerät für ${ger.length} Abgänge …`:"Gerät aus dem Katalog …",ic:"vpkKat",fn:()=>vpkAuf({art:"sk",id:ger[0],...(ger.length>1?{ids:ger}:{})})},
    darf&&{t:"Inhalt löschen",ic:"close",kurz:"Entf",fn:()=>vptLeeren()},"-",
    darf&&{t:"Abgang darunter einfügen",ic:"add",kurz:"Strg+Enter",fn:vptNeuZeile},darf&&{t:"Abgang darüber einfügen",ic:"add",fn:()=>vpAbgNeu(id,false)},
    darf&&viele&&anker&&{t:`Alle wie ${anker.kz} …`,ic:"vptTab",fn:()=>vptUebDlg(anker.id,rows)},
    !viele&&{t:"Eigenschaften kopieren",ic:"vptCopy",fn:()=>{ VPT.vorlage=id; toast(`${k?k.kz:"Zeile"} gemerkt – Zielzeilen markieren, Rechtsklick → Eigenschaften einfügen`); }},
    darf&&vq&&!(rows.length===1&&rows[0]===vq.id)&&{t:`Eigenschaften von ${vq.kz} einfügen …`,ic:"vptPaste",fn:()=>vptUebDlg(vq.id,rows)},"-",
    darf&&!viele&&{t:"Nach oben",ic:"vptHoch",kurz:"Alt+↑",fn:()=>{ VPT.ziel=VPT.anz; vpAbgSchieb(id,-1); }},darf&&!viele&&{t:"Nach unten",ic:"vptRunter",kurz:"Alt+↓",fn:()=>{ VPT.ziel=VPT.anz; vpAbgSchieb(id,1); }},
    {t:"In der Zeichnung zeigen",ic:"vptPlan",fn:()=>{ VP.sel=id; VP.zeigen=id; const S=VP.S||[], j=S.findIndex(y=>y.art==="hs"&&y.svg.includes(`data-vpk="${id}"`)); if(j>=0) nav.b=j; if(VP.ans==="tabelle") vptAnsSetz("beides"); else render(); }},
    darf&&"-",darf&&{t:viele?`${rows.length} Abgänge löschen`:`${k?k.kz:"Abgang"} löschen`,ic:"vpwLoeschen",gefahr:true,fn:()=>viele?vptWegDlg(rows):vpAbgWegDlg(id)}]); }
function vptKopfMenue(x,y,f){ const c=vptCol(f), S=vptSpS(), i=S.indexOf(f), z=()=>{ try{ localStorage.setItem(VPT_BW_K,JSON.stringify(VPT.bw)); }catch(e){} };
  kontextMenu(x,y,[{t:"Ganze Spalte markieren",ic:"vptTab",kurz:"Strg+Leer",fn:()=>vptSpalteWahl(f)},"-",
    i>0&&{t:"Nach links schieben",ic:"vptLinks",fn:()=>vptSpSchieb(f,i-1)},i<S.length-1&&{t:"Nach rechts schieben",ic:"chev",fn:()=>vptSpSchieb(f,i+2)},
    !VPT_FEST.includes(f)&&{t:`„${c?c.t:f}“ ausblenden`,ic:"vptAus",fn:()=>vptZuTog(f)},{t:"Breite zurücksetzen",ic:"vptTab",fn:()=>{ delete VPT.bw[f]; z(); vptRender(); }},
    ((VPT.ord&&VPT.ord.length)||VPT.zu.size)&&"-",VPT.ord&&VPT.ord.length&&{t:"Standard-Reihenfolge",ic:"undo",fn:()=>vptOrdSetz([])},
    VPT.zu.size&&{t:"Alle Spalten zeigen",ic:"vptTab",fn:()=>{ VPT.zu.clear(); try{ localStorage.setItem(VPT_ZU_K,"[]"); }catch(x){} vptRender(); }}]); }
document.addEventListener("contextmenu",e=>{ if(nav.v!=="vplan") return; const t=e.target; if(!t||!t.closest) return;
  const td=t.closest("#vpt td.vc"), nr=t.closest("#vpt th.vpt-nr");
  if(td||nr){ e.preventDefault(); e.stopPropagation(); if(VPT.ed) vptCommit(0,0,{still:true}); if(nr&&!VPT.zeilen.has(nr.dataset.id)) vptZeilenWahl(nr.dataset.id); else if(td&&!VPT.cells.has(td.dataset.vtz)) vptWahl(td.dataset.vtz,{scroll:false}); vptZellMenue(e.clientX,e.clientY); return; }
  const th=t.closest("#vpt thead th[data-f]"); if(th){ e.preventDefault(); e.stopPropagation(); vptKopfMenue(e.clientX,e.clientY,th.dataset.f); } },true);
let VPT_WEG=null;
function vptWegDlg(ids){ VPT_WEG=ids; dialog(`${ids.length} Abgänge löschen?`,`<p style="margin:0 4px">Die Abgänge verschwinden aus dem Plan und aus der Legende – mit Leitung, Länge und Klemmen. Strg+Z holt sie zurück, solange der Plan offen ist.</p>`,
  `<button class="btn-filled danger" data-act="vptWegOk">Löschen</button><span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button>`); }

/* ===== Abgänge schnell anlegen (Max: „die Automaten schnell hinzufügen“) =====
   + Abgang: unter der aktiven Zeile, Gerät und Absicherung wie darüber · ▾: zuletzt verwendete Geräte · „Mehrere …“: Anzahl, Gerät, Bezeichnung zählt hoch */
function vptNeu(nachId,o={}){ if(!vpDarf()) return []; const K=vptK(), id=nachId||(K.length?K[K.length-1].id:null), L=vtL(nav.g,nav.id); if(!L) return [];
  const E=L.eintraege=L.eintraege||[], i=id?E.findIndex(x=>x.id===id):-1, e0=i>=0&&E[i].art==="sk"?E[i]:null, vorl=o.wie===false?null:e0, n=Math.max(1,Math.min(48,+o.n||1)), kop=x=>x==null?x:JSON.parse(JSON.stringify(x)), ids=[];
  for(let j=0;j<n;j++){ const x={id:uid(),art:"sk",kz:"",bez:o.bez?(j?vptHoch(o.bez,j):o.bez):"",schutz:vorl?String(vorl.schutz||"B16").replace(/\s*3-polig$/i,""):"B16",pole:vorl?(+vorl.pole||1):1};
    if(vorl&&!o.rec) ["katalog","te","prod"].forEach(k=>{ if(vorl[k]!=null) x[k]=kop(vorl[k]); });
    if(i<0) E.push(x); else E.splice(i+1+j,0,x); ids.push(x.id); }
  vtSchreiben(L); return ids; }
function vptNeuZeile(){ vptNeuMit({n:1}); }
async function vptNeuMit(o){ const ids=vptNeu(VPT.anz?vptSp(VPT.anz)[0]:null,o); if(!ids.length) return; const C=vptSpS(), f=C.includes("bez")?"bez":C[0];
  VPT.anz=`${ids[0]}|${f}`; VPT.ende=`${ids[ids.length-1]}|${f}`; VPT.extra=[]; VPT.hatFokus=true; VPT.scrollZu=true; VP.sel=ids[0];
  if(o.rec&&typeof vpkSetze==="function") await vpkSetze(o.rec.id,{art:"sk",id:ids[0],...(ids.length>1?{ids}:{})},o.rec.pid); else vptRender(true,true);
  if(!o.rec&&ids.length>1) toast(`${ids.length} Abgänge angelegt – jetzt Bezeichnungen tippen`); }
function vptNeuMenue(x,y){ const R=(typeof vpkZuletzt==="function"?vpkZuletzt():[]).filter(r=>r.art==="sk").slice(0,6), K=vptK(), id=VPT.anz?vptSp(VPT.anz)[0]:(K.length?K[K.length-1].id:null), k=K.find(z=>z.id===id);
  kontextMenu(x,y,[{t:k?`Abgang wie ${k.kz}${k.gerat?` (${k.gerat})`:""}`:"Neuer Abgang",ic:"add",kurz:"Strg+Enter",fn:vptNeuZeile},{t:"Leerer Abgang (B16)",ic:"add",fn:()=>vptNeuMit({n:1,wie:false})},
    R.length&&"-",...R.map(r=>({t:`${r.t}${r.d?` · ${r.d}`:""}`,ic:"vpkKat",fn:()=>vptNeuMit({n:1,rec:r})})),"-",{t:"Mehrere auf einmal …",ic:"vptTab",fn:vptVieleDlg}]); }
const VPT_VIELE={n:4,g:"wie",bez:""};
function vptVieleDlg(){ const R=(typeof vpkZuletzt==="function"?vpkZuletzt():[]).filter(r=>r.art==="sk").slice(0,6), K=vptK(), id=VPT.anz?vptSp(VPT.anz)[0]:null, k=K.find(z=>z.id===id)||K[K.length-1], V=VPT_VIELE; V.R=R;
  if(!k&&V.g==="wie") V.g=R.length?"0":"ohne"; if(/^\d+$/.test(V.g)&&!R[+V.g]) V.g=k?"wie":"ohne";
  const chip=(act,v,t,an)=>`<button type="button" class="chip" data-act="${act}" data-v="${esc(v)}" aria-pressed="${an}">${esc(t)}</button>`;
  dialog("Mehrere Abgänge anlegen",`<div class="lbl">Wie viele?</div><div class="chips vp-chips vpt-uebc">${[1,2,3,4,5,6,8,10,12,16].map(n=>chip("vptVN",n,String(n),V.n===n)).join("")}</div>
    <div class="lbl" style="margin-top:14px">Gerät</div><div class="chips vp-chips vpt-uebc">${k?chip("vptVG","wie",`Wie ${k.kz}${k.gerat?` · ${k.gerat}`:""}`,V.g==="wie"):""}${R.map((r,i)=>chip("vptVG",String(i),`${r.t}${r.d?` · ${r.d}`:""}`,V.g===String(i))).join("")}${chip("vptVG","ohne","Ohne Gerät (B16)",V.g==="ohne")}</div>
    <div class="fg1" style="margin-top:16px">${tf("vptVB","Bezeichnung (optional)",V.bez,{form:true,ph:"z. B. Steckdosen Büro 1 – die Zahl zählt hoch"})}</div>
    <p class="meta" style="margin:8px 4px 0">${k?`Die Abgänge kommen unter ${esc(k.kz)}. `:""}Danach sind sie markiert – einfach Bezeichnungen tippen.</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="vptVOk">Anlegen</button>`); }

/* ===== Bedienung (Hilfe) ===== */
const VPT_HILFE=[["Pfeile · Tab · Pos1 · Ende","Zelle wechseln (Strg: an den Rand)"],["Ziehen · Umschalt+Klick · Umschalt+Pfeil","Bereich markieren"],["Strg+Klick","Weitere Zellen dazu"],
  ["Nr. anklicken · Umschalt+Leer","Ganze Zeile"],["Spaltenkopf anklicken · Strg+Leer","Ganze Spalte"],["Strg+A","Alles"],["lostippen","Wert ersetzen"],["F2 · Enter · Doppelklick","Weiterschreiben, Menü oder Katalog öffnen"],
  ["Enter · Tab","Übernehmen und weiter"],["Strg+Enter beim Tippen","In alle markierten Zellen schreiben"],["Esc","Eingabe verwerfen"],["▾ · Alt+↓ beim Tippen","Auswahlliste – gilt für alle markierten"],
  ["Kästchen unten rechts ziehen","Ausfüllen, zählt hoch (-F1.1, -F1.2 …)"],["Alt beim Loslassen","Nur kopieren, nicht hochzählen"],["Doppelklick aufs Kästchen","Bis zur letzten Zeile ausfüllen"],["Strg+D","Nach unten ausfüllen"],
  ["Strg+C · Strg+X · Strg+V","Kopieren, Ausschneiden, Einfügen – auch mit Excel"],["Entf","Inhalt löschen · ganze Zeilen markiert: Abgänge löschen"],["Strg+Z · Strg+Y","Rückgängig, wiederholen"],
  ["Strg+Enter","Neuer Abgang darunter – wie darüber"],["Alt+↑ · Alt+↓","Zeile verschieben"],["Spaltenkopf ziehen","Spalte verschieben"],["Rand im Spaltenkopf ziehen","Spaltenbreite (Doppelklick = Standard)"],["Rechtsklick","Alle Befehle zur Markierung"]];
function vptHilfe(){ dialog("Tabelle bedienen",`<div class="kz-liste vpt-hilfe">${VPT_HILFE.map(([k,t])=>`<div class="kz-z"><span>${esc(t)}</span><span class="kz-k">${k.split(" · ").map(x=>`<kbd>${esc(x)}</kbd>`).join(" ")}</span></div>`).join("")}</div>`,
  `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>`); }

/* ===== Knöpfe ===== */
document.addEventListener("click",e=>{ if(nav.v!=="vplan") return; const b=e.target.closest&&e.target.closest('[data-act^="vpt"],[data-act="vpArt"]'); if(!b) return; const a=b.dataset.act; if(a==="vptAlleOk"||a==="vptUebF"||a==="vptUebOk") return; e.stopPropagation(); e.preventDefault();
  if(a==="vptAns") return vptAnsSetz(b.dataset.v);
  if(a==="vpArt") return vpSetzPlan("art",b.dataset.v);
  if(a==="vptNeu") return vptNeuZeile();
  if(a==="vptViele") return vptVieleDlg();
  if(a==="vptHilfe") return vptHilfe();
  if(a==="vptNeuMenue"){ const r=b.getBoundingClientRect(); return vptNeuMenue(r.right-280,r.bottom+4); }
  if(a==="vptSpalten"){ const r=b.getBoundingClientRect(); return kontextMenu(r.left,r.bottom+4,[{t:"Alle Spalten zeigen",ic:"vptTab",fn:()=>{ VPT.zu.clear(); try{ localStorage.setItem(VPT_ZU_K,"[]"); }catch(x){} vptRender(); }},
    VPT.ord&&VPT.ord.length&&{t:"Standard-Reihenfolge",ic:"undo",fn:()=>vptOrdSetz([])},"-",...vptSpalten().filter(c=>!VPT_FEST.includes(c.f)).map(c=>({t:c.t,an:!VPT.zu.has(c.f),fn:()=>vptZuTog(c.f)}))]); }
  if(a==="vptWegOk"){ const ids=VPT_WEG||[]; VPT_WEG=null; closeOverlays(); vpLeg(E=>{ ids.forEach(id=>{ const i=E.findIndex(x=>x.id===id); if(i>=0) E.splice(i,1); }); }); VPT.anz=VPT.ende=null; VPT.extra=[]; VP.sel=null; render(); toast(`${ids.length} Abgänge gelöscht – Strg+Z holt sie zurück`); return; }
  if(a==="vptVN"||a==="vptVG"){ const V=VPT_VIELE; if(a==="vptVN") V.n=+b.dataset.v; else V.g=b.dataset.v; b.parentElement.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); return; }
  if(a==="vptVOk"){ const V=VPT_VIELE; V.bez=(formVals().vptVB||"").trim(); closeOverlays(); return vptNeuMit({n:V.n,bez:V.bez,wie:V.g==="wie",rec:/^\d+$/.test(V.g)?V.R[+V.g]:null}); } },true);

/* Spaltenbreite ziehen */
document.addEventListener("pointerdown",e=>{ const h=e.target.closest&&e.target.closest("#vpt .vpt-rs"); if(!h||e.button!==0) return; e.preventDefault(); e.stopPropagation(); const f=h.dataset.f, col=document.querySelector(`#vpt col[data-f="${CSS.escape(f)}"]`), tab=document.querySelector("#vpt .vpt-t"); if(!col||!tab) return;
  const x0=e.clientX, w0=col.getBoundingClientRect().width||parseFloat(col.style.width), t0=tab.getBoundingClientRect().width; h.setPointerCapture?.(e.pointerId); document.body.classList.add("vpt-teilt"); h.classList.add("zieht");
  const mv=ev=>{ const w=Math.max(40,Math.min(600,w0+ev.clientX-x0)); col.style.width=w+"px"; tab.style.width=(t0+w-w0)+"px"; VPT.bw[f]=Math.round(w); vptOverlay(); };
  const up=()=>{ removeEventListener("pointermove",mv); removeEventListener("pointerup",up); document.body.classList.remove("vpt-teilt"); h.classList.remove("zieht"); try{ localStorage.setItem(VPT_BW_K,JSON.stringify(VPT.bw)); }catch(x){} vptZeig({still:true}); };
  addEventListener("pointermove",mv); addEventListener("pointerup",up); },true);
document.addEventListener("dblclick",e=>{ const h=e.target.closest&&e.target.closest("#vpt .vpt-rs"); if(!h) return; e.preventDefault(); e.stopPropagation(); delete VPT.bw[h.dataset.f]; try{ localStorage.setItem(VPT_BW_K,JSON.stringify(VPT.bw)); }catch(x){} vptRender(); },true);
addEventListener("resize",()=>{ if(document.getElementById("vpt")) vptZeig({still:true}); });

/* Aufteilung Tabelle | Zeichnung: Teiler ziehen (Maus, Stift, Finger), Pfeiltasten, Doppelklick setzt zurück */
function vptBreiteSetz(b,fertig){ VPT.breite=Math.max(20,Math.min(80,b)); const sp=document.querySelector(".vpt-split"); if(sp) sp.style.setProperty("--vpt-b",VPT.breite+"%");
  if(fertig){ try{ localStorage.setItem("irrgang_vp_split",String(Math.round(VPT.breite*10)/10)); }catch(e){} if(typeof vpFit==="function") vpFit(); vptZeig({still:true}); } }
document.addEventListener("pointerdown",e=>{ const t=e.target.closest&&e.target.closest(".vpt-teiler"); if(!t||e.button!==0) return; e.preventDefault(); e.stopPropagation(); t.setPointerCapture?.(e.pointerId); t.classList.add("zieht"); document.body.classList.add("vpt-teilt");
  const sp=t.parentElement.getBoundingClientRect(); const mv=ev=>{ vptBreiteSetz((ev.clientX-sp.left)/sp.width*100); if(typeof vpFit==="function") vpFit(); };
  const up=()=>{ t.classList.remove("zieht"); document.body.classList.remove("vpt-teilt"); removeEventListener("pointermove",mv); removeEventListener("pointerup",up); removeEventListener("pointercancel",up); vptBreiteSetz(VPT.breite,true); };
  addEventListener("pointermove",mv); addEventListener("pointerup",up); addEventListener("pointercancel",up); },true);
document.addEventListener("dblclick",e=>{ if(e.target.closest&&e.target.closest(".vpt-teiler")){ e.preventDefault(); vptBreiteSetz(46,true); } },true);
document.addEventListener("keydown",e=>{ const t=e.target; if(!t||!t.classList||!t.classList.contains("vpt-teiler")) return; const d=e.key==="ArrowLeft"?-2:e.key==="ArrowRight"?2:0; if(!d&&e.key!=="Home") return; e.preventDefault(); e.stopPropagation(); vptBreiteSetz(e.key==="Home"?46:VPT.breite+(e.shiftKey?d*3:d),true); t.setAttribute("aria-valuenow",String(Math.round(VPT.breite))); },true);

/* ===== Zeile übertragen (Max 02.12.2026: „einen Stromkreis zusammenbauen und auf alle anderen drüber kopieren“) =====
   Rechtsklick auf markierte Zeilen → „Alle wie -F1.1 …“ oder „Eigenschaften einfügen …“ mit Auswahl, was übernommen wird. */
const VPT_UEB=[["schutz","Absicherung"],["pole","Pole"],["geraet","Gerät aus Katalog"],["leiter","Leiter + Anschluss"],["sym","Verbraucher"],["leitung","Leitung"],["laenge","Länge"],["leiste","Leiste"],["zus","Zusatzadern"]];
VPT.uebF=new Set(["schutz","pole","geraet","leiter","sym","leitung"]); VPT.vorlage=null; VPT.uebZiel=null;
function vptUebDlg(quelle,ziele){ const K=VP.M.kreise, q=K.find(k=>k.id===quelle); if(!q) return; VPT.uebQ=quelle; VPT.uebZiel=ziele.filter(id=>id!==quelle);
  const zeig=()=>dialog(`Wie ${q.kz} übernehmen`,`<p class="meta" style="margin:0 4px 10px">Vorlage: <b>${esc(q.kz)}</b> ${esc(q.t1||"")} · ${esc(q.schutz||"")} · ${esc(q.kabRoh||"ohne Leitung")}</p>
    <div class="lbl">Was übernommen wird – auf ${VPT.uebZiel.length} Abgang${VPT.uebZiel.length===1?"":"e"}</div><div class="chips vp-chips vpt-uebc">${VPT_UEB.map(([f,t])=>`<button type="button" class="chip" data-act="vptUebF" data-v="${f}" aria-pressed="${VPT.uebF.has(f)}">${esc(t)}</button>`).join("")}</div>
    <p class="meta" style="margin:10px 4px 0">BMK, Bezeichnung, Ort und Kabel-BMK bleiben bei jedem Abgang wie sie sind.</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="vptUebOk">Übernehmen</button>`);
  VPT.uebZeig=zeig; zeig(); }
function vptUebernehmen(){ if(!vpDarf()) return; const L=vtL(nav.g,nav.id), g=vtGeb(nav.g); if(!L||!g) return; const E=L.eintraege||[], q=E.find(x=>x.id===VPT.uebQ), sq=g.stromkreise.find(x=>x.id===VPT.uebQ); if(!q) return;
  const F=VPT.uebF, kopie=o=>o==null?o:JSON.parse(JSON.stringify(o)); let n=0;
  VPT.uebZiel.forEach(id=>{ const e=E.find(x=>x.id===id), s0=g.stromkreise.find(x=>x.id===id); if(!e||e.art!=="sk") return; n++;
    if(F.has("schutz")) e.schutz=q.schutz; if(F.has("pole")) e.pole=q.pole;
    if(F.has("geraet")){ ["katalog","te","prod"].forEach(k=>{ if(q[k]!=null) e[k]=kopie(q[k]); else delete e[k]; }); }
    if(s0&&sq){ s0.vp=s0.vp||{}; const qv=sq.vp||{};
      if(F.has("leiter")) ["n","pe","ans","ph"].forEach(k=>{ if(qv[k]!=null) s0.vp[k]=qv[k]; else delete s0.vp[k]; });
      if(F.has("sym")){ if(qv.sym) s0.vp.sym=qv.sym; else delete s0.vp.sym; }
      if(F.has("leitung")){ if(sq.leitung) s0.leitung=sq.leitung; else delete s0.leitung; }
      if(F.has("laenge")){ if(sq.laenge!=null) s0.laenge=sq.laenge; else delete s0.laenge; }
      if(F.has("leiste")){ if(qv.leiste) s0.vp.leiste=qv.leiste; else delete s0.vp.leiste; }
      if(F.has("zus")){ if(qv.zus) s0.vp.zus=kopie(qv.zus); else delete s0.vp.zus; } } });
  vtSchreiben(L); ecGebSpeichern(g); closeOverlays(); vptRender(); toast(`${n} Abgänge wie ${(VP.M.kreise.find(k=>k.id===VPT.uebQ)||{}).kz||"Vorlage"} übernommen`); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="vptUebF"],[data-act="vptUebOk"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  if(b.dataset.act==="vptUebOk") return vptUebernehmen(); const f=b.dataset.v; if(VPT.uebF.has(f)) VPT.uebF.delete(f); else VPT.uebF.add(f); b.setAttribute("aria-pressed",String(VPT.uebF.has(f))); },true);
