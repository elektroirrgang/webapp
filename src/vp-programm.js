/* ===== Verteilerpläne-Programm: eigene Oberfläche im eigenen Fenster (Max 29.11.2026) =====
   Links eine Navigationsleiste wie in der App (Logo, „Neuer Plan“, Start · Verteilerpläne · Kunden · Vorlagen · Anleitung),
   rechts Kopfzeile (Titel in der Mitte, Suche rechts) und die Seite. Ein Plan öffnet im selben Fenster die Arbeitsfläche (verteilerplan.js).
   nav: {v:"pw",k:"vt",s:"start"|"plaene"|"kunden"|"vorlagen"|"anleitung",kunde} */
Object.assign(IC,{
  vpoVorl:"M4 3h7v8H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm9 0h7a1 1 0 0 1 1 1v4h-8V3zm0 7h8v10a1 1 0 0 1-1 1h-7V10zM3 13h8v8H4a1 1 0 0 1-1-1v-7z",
  vpoZeit:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z",
  vpoApp:"M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7zM14 3v2h3.6l-9.8 9.8 1.4 1.4L19 6.4V10h2V3h-7z",
  vpoLeer:"M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm8 1.5V8h4.5L14 3.5zM11 11v3H8v2h3v3h2v-3h3v-2h-3v-3h-2z",
  vpoListe:"M3 5h18v2H3V5zm0 6h18v2H3v-2zm0 6h18v2H3v-2z",
  vpoKachel:"M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z",
  vpoBlitz:"M7 2v11h3v9l7-12h-4l4-8H7z"});
const VPO_SEITEN=[["start","Start","home"],["plaene","Verteilerpläne","pwVt"],["kunden","Kunden","firma"],["vorlagen","Vorlagen","vpoVorl"],["anleitung","Anleitung","vpHilfe"]];
const VPO=(()=>{ let o={}; try{ o=JSON.parse(localStorage.getItem("irrgang_vpo")||"{}")||{}; }catch(e){} return {ansicht:o.ansicht==="liste"?"liste":"kacheln",sort:["zuletzt","name","kunde"].includes(o.sort)?o.sort:"zuletzt"}; })();
const vpoMerken=()=>{ try{ localStorage.setItem("irrgang_vpo",JSON.stringify(VPO)); }catch(e){} };

/* ---- Vorlagen: Listen im Format von „Liste einfügen“ (verteiler.js), Kennzeichen vergibt die App ---- */
const VPO_VORL=[
  {k:"leer",gr:"vt",titel:"Leerer Verteiler",name:"UV",text:"Ohne Inhalt – Stromkreise in der Legende oder hier im Plan ergänzen.",liste:""},
  {k:"wohnung",gr:"vt",titel:"Wohnung",name:"UV Wohnung",text:"Unterverteilung einer Wohnung: zwei RCD-Gruppen, Herd, Küche, Waschen.",liste:`Hauptschalter 63 A 3-polig
Überspannungsschutz Typ 2
FI 40 A 30 mA Typ A
B16; Licht Wohnen und Flur; NYM-J 3x1,5
B16; Steckdosen Wohnen; NYM-J 3x2,5
B16; Steckdosen Schlafen; NYM-J 3x2,5
B16; Steckdosen Kind; NYM-J 3x2,5
B16; Bad; NYM-J 3x2,5
FI 40 A 30 mA Typ A
B16 3-polig; Herd; NYM-J 5x2,5
B16; Küche Arbeitsplatte; NYM-J 3x2,5
B16; Spülmaschine; NYM-J 3x2,5
B16; Kühlschrank; NYM-J 3x2,5
B16; Waschmaschine; NYM-J 3x2,5
B16; Trockner; NYM-J 3x2,5`},
  {k:"efh",gr:"vt",titel:"Einfamilienhaus",name:"HV",text:"Hauptverteilung EFH: je Etage eine RCD-Gruppe, Küche und Technik getrennt.",liste:`Hauptschalter 63 A 3-polig
Überspannungsschutz Typ 1+2
FI 40 A 30 mA Typ A
B16; Licht EG; NYM-J 3x1,5
B16; Wohnen; NYM-J 3x2,5
B16; Essen; NYM-J 3x2,5
B16; Gäste-WC; NYM-J 3x2,5
B16; Diele; NYM-J 3x2,5
FI 40 A 30 mA Typ A
B16 3-polig; Herd; NYM-J 5x2,5
B16; Backofen; NYM-J 3x2,5
B16; Küche links; NYM-J 3x2,5
B16; Küche rechts; NYM-J 3x2,5
B16; Spülmaschine; NYM-J 3x2,5
B16; Kühl- und Gefrierschrank; NYM-J 3x2,5
FI 40 A 30 mA Typ A
B16; Licht OG; NYM-J 3x1,5
B16; Schlafen; NYM-J 3x2,5
B16; Kind 1; NYM-J 3x2,5
B16; Kind 2; NYM-J 3x2,5
B16; Bad OG; NYM-J 3x2,5
FI 40 A 30 mA Typ A
B16; Waschmaschine; NYM-J 3x2,5
B16; Trockner; NYM-J 3x2,5
B16; Heizung; NYM-J 3x1,5
B16; Außensteckdosen; NYM-J 3x2,5
B16; Außenbeleuchtung; NYM-J 3x1,5
B16; Garage; NYM-J 3x2,5`},
  {k:"efhwp",gr:"vt",titel:"EFH mit Wallbox und Wärmepumpe",name:"HV",text:"Wie Einfamilienhaus, dazu Wallbox 11 kW und Wärmepumpe mit eigenen RCD.",liste:`Hauptschalter 63 A 3-polig
Überspannungsschutz Typ 1+2
FI 40 A 30 mA Typ A
B16; Licht EG; NYM-J 3x1,5
B16; Wohnen; NYM-J 3x2,5
B16; Küche; NYM-J 3x2,5
B16 3-polig; Herd; NYM-J 5x2,5
FI 40 A 30 mA Typ A
B16; Licht OG; NYM-J 3x1,5
B16; Schlafen; NYM-J 3x2,5
B16; Bad OG; NYM-J 3x2,5
B16; Waschmaschine; NYM-J 3x2,5
FI 40 A 30 mA Typ A
B20 3-polig; Wallbox 11 kW; NYM-J 5x6
FI 40 A 30 mA Typ B
C16 3-polig; Wärmepumpe; NYM-J 5x2,5
B10; Wärmepumpe Steuerung; NYM-J 3x1,5`},
  {k:"garage",gr:"vt",titel:"Garage / Nebengebäude",name:"UV Garage",text:"Kleine Unterverteilung: Licht, Steckdosen, Tor und CEE 16 A.",liste:`FI 40 A 30 mA Typ A
B10; Licht Garage; NYM-J 3x1,5
B16; Steckdosen Garage; NYM-J 3x2,5
B16; Torantrieb; NYM-J 3x1,5
B16 3-polig; CEE 16 A; NYM-J 5x2,5
B16; Außenbeleuchtung; NYM-J 3x1,5`},
  {k:"werkstatt",gr:"vt",titel:"Werkstatt / Gewerbe",name:"UV Werkstatt",text:"Werkstatt mit CEE 32 A und 16 A, Maschinen getrennt von Licht und Büro.",liste:`Hauptschalter 80 A 3-polig
Überspannungsschutz Typ 2
FI 63 A 30 mA Typ A
C32 3-polig; CEE 32 A Werkbank; NYM-J 5x6
C16 3-polig; CEE 16 A Werkbank; NYM-J 5x2,5
C16 3-polig; Kompressor; NYM-J 5x2,5
FI 40 A 30 mA Typ A
B16; Licht Halle 1; NYM-J 3x1,5
B16; Licht Halle 2; NYM-J 3x1,5
B16; Steckdosen Werkbank; NYM-J 3x2,5
B16; Steckdosen Büro; NYM-J 3x2,5
B16; Sozialraum; NYM-J 3x2,5`},
  {k:"aussen",gr:"st",titel:"Außenbeleuchtung",name:"UV Außen",text:"Zeitschaltuhr und Dämmerungsschalter in Reihe auf ein Schütz, Lichtfühler an der Fassade.",strg:{art:"aussen",ziel:"Außenbeleuchtung"},liste:`FI 40 A 30 mA Typ A
B6; Steuerung; NYM-J 3x1,5
B16; Außenbeleuchtung; NYM-J 3x1,5
B16; Außensteckdosen; NYM-J 3x2,5`},
  {k:"stoss",gr:"st",titel:"Licht mit Stromstoßschalter",name:"UV Treppenhaus",text:"Taster schalten einen Stromstoßschalter, das Licht hängt an dessen Kontakt.",strg:{art:"stoss",ziel:"Licht Treppenhaus"},liste:`FI 40 A 30 mA Typ A
B6; Steuerung; NYM-J 3x1,5
B10; Licht Treppenhaus; NYM-J 3x1,5
B16; Steckdosen Treppenhaus; NYM-J 3x2,5`},
  {k:"uhrq",gr:"st",titel:"Zeitschaltuhr mit Schütz",name:"UV Technik",text:"Heizstab, Boiler oder Lüftung zeitgesteuert über ein Lastschütz.",strg:{art:"uhrq",ziel:"Heizstab Warmwasser"},liste:`FI 40 A 30 mA Typ A
B6; Steuerung; NYM-J 3x1,5
B16 3-polig; Heizstab Warmwasser; NYM-J 5x2,5
B16; Technik Steckdosen; NYM-J 3x2,5`}];
const VPO_LESEN={};
const vpoLesen=T=>VPO_LESEN[T.k]||(VPO_LESEN[T.k]=T.liste?vtImpLesen(T.liste).E:[]);
function vpoZahlen(T){ const E=vpoLesen(T); return {rcd:E.filter(e=>e.art==="rcd").length,sk:E.filter(e=>e.art==="sk").length,p3:E.filter(e=>e.art==="sk"&&+e.pole===3).length}; }
/* Vorschau: Sammelschiene, RCD-Gruppen mit ihren Abgängen (3-polig kräftiger), Steuerung als Kasten */
function vpoVorschau(T){ const E=vpoLesen(T), G=[]; let cur=null;
  E.forEach(e=>{ if(e.art==="rcd"){ cur={rcd:true,k:[]}; G.push(cur); } else if(e.art==="sk"){ if(!cur){ cur={rcd:false,k:[]}; G.push(cur); } cur.k.push(+e.pole===3); } });
  const n=G.reduce((s,g)=>s+Math.max(1,g.k.length),0), W=240, x0=16, x1=T.strg?168:W-16, d=n?(x1-x0)/n:0, ink="#1B1F24", grau="#8A96A3";
  let s=`<rect x="0" y="0" width="${W}" height="150" fill="#fff"/>`, x=x0;
  if(!n) s+=`<line x1="${x0}" y1="30" x2="${W-16}" y2="30" stroke="${ink}" stroke-width="2.2"/><text x="${W/2}" y="86" text-anchor="middle" font-size="11" fill="${grau}">leeres Blatt</text>`;
  else { s+=`<line x1="${x0-4}" y1="30" x2="${x1+4}" y2="30" stroke="${ink}" stroke-width="2.2"/>`;
    G.forEach(g=>{ const m=Math.max(1,g.k.length), a=x+d*.5, b=x+d*(m-.5), mx=(a+b)/2;
      if(g.rcd){ s+=`<line x1="${mx}" y1="30" x2="${mx}" y2="44" stroke="${ink}" stroke-width="1.2"/><rect x="${mx-6}" y="44" width="12" height="13" rx="1.5" fill="#fff" stroke="${ink}" stroke-width="1.2"/><line x1="${mx}" y1="57" x2="${mx}" y2="66" stroke="${ink}" stroke-width="1.2"/>`;
        if(m>1) s+=`<line x1="${a}" y1="66" x2="${b}" y2="66" stroke="${ink}" stroke-width="1.2"/>`; }
      g.k.forEach((p3,i)=>{ const cx=x+d*(i+.5), y0=g.rcd?66:30, w=p3?2.2:1;
        s+=`<line x1="${cx}" y1="${y0}" x2="${cx}" y2="118" stroke="${ink}" stroke-width="${w}"/><line x1="${cx-3}" y1="86" x2="${cx+3}" y2="92" stroke="${ink}" stroke-width="1"/><circle cx="${cx}" cy="121" r="2.4" fill="#fff" stroke="${ink}" stroke-width="1"/>`; });
      x+=d*m; }); }
  if(T.strg) s+=`<rect x="180" y="40" width="46" height="76" rx="3" fill="#F3F5F7" stroke="${grau}" stroke-dasharray="3 2"/><rect x="191" y="56" width="24" height="14" rx="1.5" fill="#fff" stroke="${ink}"/><text x="203" y="66" text-anchor="middle" font-size="8" font-weight="700" fill="${ink}">K1</text><rect x="191" y="82" width="24" height="14" rx="1.5" fill="#fff" stroke="${ink}"/><text x="203" y="92" text-anchor="middle" font-size="8" font-weight="700" fill="${ink}">Q1</text><text x="203" y="128" text-anchor="middle" font-size="8.5" fill="${grau}">Steuerung</text>`;
  return `<svg viewBox="0 0 ${W} 150" aria-hidden="true">${s}<rect x="0" y="136" width="${W}" height="14" fill="#F3F5F7"/><text x="8" y="146" font-size="8.5" fill="${grau}">Hauptstromlaufplan</text><text x="${W-8}" y="146" text-anchor="end" font-size="8.5" fill="${grau}">A3</text></svg>`; }

/* ---- Daten ---- */
const vpoVname=()=>{ if(typeof ME==="undefined"||!ME) return ""; if(typeof profilAnwenden==="function") profilAnwenden(); const r=String(ME.ruf||"").trim(); return r||String(ME.name||"").trim().split(/\s+/)[0]||""; };   /* Rufname aus dem Profil (1.57.2) – wie die Begrüßung in der App */
function vpoEintraege(){ const q=PW_Q, A=pwVtAlle().map(e=>{ const k=kundeOf(e.kundeId)||{}; return {...e,kunde:k.name||e.titel||"",kort:k.ort||""}; });
  return A.filter(e=>(!nav.kunde||e.kundeId===nav.kunde)&&(!q||suPasst(q,e.such||"",e.kunde))); }
const vpoSortiert=(A,sort)=>[...A].sort(sort==="name"?(a,b)=>String(a.vt.v.name||"").localeCompare(String(b.vt.v.name||""),"de")||a.kunde.localeCompare(b.kunde,"de"):sort==="kunde"?(a,b)=>a.kunde.localeCompare(b.kunde,"de")||String(a.vt.v.name||"").localeCompare(String(b.vt.v.name||""),"de"):(a,b)=>(b.updated||0)-(a.updated||0));
const vpoAuf=e=>`data-act="vpAuf" data-g="${esc(e.vt.g.id)}" data-id="${esc(e.vt.v.id)}"`;
/* ===== Rechtsklick auf einen Verteilerplan (Max 02.12.2026): Öffnen, Anheften, Umbenennen, Legende, Löschen =====
   Angeheftete Pläne stehen in der Übersicht oben (je Gerät gemerkt). */
const VPO_PIN_K="irrgang_vp_pins";
const vpoPins=()=>{ try{ return JSON.parse(localStorage.getItem(VPO_PIN_K)||"[]"); }catch(e){ return []; } };
const vpoPinIst=(g,v)=>vpoPins().includes(g+"|"+v);
function vpoPinTog(g,v){ const P=vpoPins(), k=g+"|"+v, i=P.indexOf(k); if(i>=0) P.splice(i,1); else P.unshift(k); try{ localStorage.setItem(VPO_PIN_K,JSON.stringify(P.slice(0,30))); }catch(e){} render(); toast(i>=0?"Nicht mehr angeheftet":"Angeheftet – steht in der Übersicht oben"); }
const vpoPinSort=A=>{ const P=vpoPins(), r=e=>{ const i=P.indexOf(e.vt.g.id+"|"+e.vt.v.id); return i<0?1e9:i; }; return [...A].sort((a,b)=>r(a)-r(b)); };
const vpoPinIc=e=>vpoPinIst(e.vt.g.id,e.vt.v.id)?`<span class="vpo-pin" title="Angeheftet">${icon("pin")}</span>`:"";
let VPO_ZIEL=null;
function vpoMenue(x,y,gid,vid){ const g=vtGeb(gid), v=g&&g.verteiler.find(z=>z.id===vid); if(!v) return; const pin=vpoPinIst(gid,vid);
  const darfW=typeof canEdit!=="function"||canEdit(g), darfL=typeof darfLoeschen!=="function"||darfLoeschen({createdBy:v.createdBy})||ME.admin;
  kontextMenu(x,y,[{t:"Öffnen",ic:"chev",fn:()=>{ const b=document.createElement("button"); b.dataset.act="vpAuf"; b.dataset.g=gid; b.dataset.id=vid; b.hidden=true; document.body.appendChild(b); b.click(); b.remove(); }},
    {t:pin?"Nicht mehr anheften":"Anheften",ic:pin?"pinOff":"pin",fn:()=>vpoPinTog(gid,vid)},
    darfW&&{t:"Umbenennen",ic:"edit",fn:()=>{ VPO_ZIEL={g:gid,v:vid}; dialog("Verteiler umbenennen",`<div class="fg1">${tf("vpoName","Name",v.name||"",{form:true,ph:"z. B. UV EG"})}</div>`,`<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="vpoNameOk">Speichern</button>`); setTimeout(()=>{ const i=document.getElementById("f_vpoName"); if(i){ i.focus(); i.select(); } },60); }},
    {t:"Legende öffnen",ic:"pwVt",fn:()=>{ if(typeof PW_PROG!=="undefined"&&PW_PROG&&typeof pwInApp==="function") pwInApp({v:"vt",g:gid,id:vid}); else go({v:"vt",g:gid,id:vid}); }},
    darfL&&"-",darfL&&{t:"Löschen",ic:"del",gefahr:true,fn:()=>{ VPO_ZIEL={g:gid,v:vid}; const n=g.stromkreise.filter(z=>z.vId===vid).length, r=g.rcds.filter(z=>z.vId===vid).length;
      confirmDlg("Verteiler löschen?",`„${v.name||"Verteiler"}“${n||r?` mit ${[r&&`${r} RCD`,n&&`${n} Stromkreis${n===1?"":"en"}`].filter(Boolean).join(" und ")}`:""} und dem ganzen Plansatz löschen? Das lässt sich nicht rückgängig machen. Das HagerCAD-Original im Kundenordner bleibt.`,"Löschen","vpoWegOk"); }}]); }
function vpoLoeschen(){ const Z=VPO_ZIEL; VPO_ZIEL=null; closeOverlays(); if(!Z) return; const L=vtL(Z.g,Z.v), g=vtGeb(Z.g); if(!L||!g) return;
  const name=L.titel||"Verteiler"; L.eintraege=[]; vtSchreiben(L); const g2=vtGeb(Z.g); g2.verteiler=g2.verteiler.filter(v=>v.id!==Z.v); ecGebSpeichern(g2);
  const P=vpoPins().filter(k=>k!==Z.g+"|"+Z.v); try{ localStorage.setItem(VPO_PIN_K,JSON.stringify(P)); }catch(e){}
  render(); toast(`„${name}“ gelöscht`); }
/* Was angeklickt ist, bleibt markiert, solange das Menü offen ist (Max 02.12.2026) */
function vpoMarke(b){ document.querySelectorAll(".vpo-km").forEach(x=>x.classList.remove("vpo-km")); b.classList.add("vpo-km");
  const weg=()=>{ const m=document.getElementById("menu"), d=document.getElementById("dlg"); if((!m||m.hidden)&&(!d||d.hidden)) b.classList.remove("vpo-km"); else requestAnimationFrame(weg); }; requestAnimationFrame(weg); }
document.addEventListener("contextmenu",e=>{ const b=e.target.closest&&e.target.closest('[data-act="vpAuf"][data-g][data-id]'); if(!b) return; e.preventDefault(); vpoMarke(b); vpoMenue(e.clientX,e.clientY,b.dataset.g,b.dataset.id); });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="vpoNameOk"],[data-act="vpoWegOk"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  if(b.dataset.act==="vpoWegOk"){ vpoLoeschen(); return; }
  const Z=VPO_ZIEL, t=String(formVals().vpoName||"").trim(); VPO_ZIEL=null; closeOverlays(); if(!Z||!t) return; const g=vtGeb(Z.g), v=g&&g.verteiler.find(x=>x.id===Z.v); if(!v) return; v.name=t; v.updated=Date.now(); ecGebSpeichern(g); render(); toast("Umbenannt"); },true);
const vpoStand=e=>{ const v=e.vt.v; if(v.stand) return ecDatum(v.stand); return e.updated?new Date(e.updated).toLocaleDateString("de-DE"):""; };
const vpoWann=t=>{ if(!t) return ""; const d=Math.floor((Date.now()-t)/864e5); return d<=0?"heute":d===1?"gestern":d<7?`vor ${d} Tagen`:new Date(t).toLocaleDateString("de-DE"); };
function vpoZeile(e){ const {g,v}=e.vt, R=g.rcds.filter(r=>r.vId===v.id).length;
  return `<button type="button" class="vpo-z" ${vpoAuf(e)} title="Rechtsklick: Anheften, Umbenennen, Löschen …"><span class="vpo-zi">${icon("pwVt")}</span><span class="vpo-zn"><b>${esc(v.name||"Verteiler")}${vpoPinIc(e)}</b><small>${esc(e.kunde)}</small></span>
    <span class="vpo-zk">${esc(e.kunde)}${e.kort?`<small>${esc(e.kort)}</small>`:""}</span><span class="vpo-zz">${e.n} SK${R?` · ${R} RCD`:""}</span><span class="vpo-zd">${esc(vpoWann(e.updated))}</span>
    <span class="vpo-zs">${v.fertig?pill("ok","abgeschlossen"):pill("wip","in Arbeit")}</span></button>`; }
const vpoTabelle=(A,leer)=>A.length?`<div class="vpo-tab"><div class="vpo-tk"><span></span><span>Verteiler</span><span>Kunde</span><span>Umfang</span><span>Bearbeitet</span><span>Status</span></div>${A.map(vpoZeile).join("")}</div>`:`<p class="vpo-leer">${esc(leer)}</p>`;
function vpoKarte(e){ const {g,v}=e.vt, R=g.rcds.filter(r=>r.vId===v.id).length;
  return `<button type="button" class="vpo-k" ${vpoAuf(e)} title="Rechtsklick: Anheften, Umbenennen, Löschen …"><span class="vpo-kv">${vpMini(e)}</span><span class="vpo-kt"><b>${esc(v.name||"Verteiler")}${vpoPinIc(e)}</b><small>${esc(e.kunde)}</small>
    <span class="vpo-km"><span>${e.n} Stromkreis${e.n===1?"":"e"}${R?` · ${R} RCD`:""}</span>${v.fertig?pill("ok","abgeschlossen"):pill("wip","in Arbeit")}</span></span></button>`; }
function vpoVorlKarte(T,klein){ const z=vpoZahlen(T);
  return `<button type="button" class="vpo-vk${klein?" klein":""}" data-act="vpoVorl" data-v="${T.k}"><span class="vpo-kv">${vpoVorschau(T)}</span><span class="vpo-kt"><b>${esc(T.titel)}</b>${klein?"":`<small>${esc(T.text)}</small>`}
    <span class="vpo-km"><span>${T.liste?[z.rcd&&`${z.rcd} RCD`,`${z.sk} Stromkreise`,T.strg&&"Steuerung"].filter(Boolean).join(" · "):"leer"}</span></span></span></button>`; }

/* ---- Seiten ---- */
function vpoStart(){ const A=vpoPinSort(vpoSortiert(pwVtAlle().map(e=>({...e,kunde:(kundeOf(e.kundeId)||{}).name||e.titel||"",kort:(kundeOf(e.kundeId)||{}).ort||""})),"zuletzt"));
  const h=new Date().getHours(), gruss=h<11?"Guten Morgen":h<18?"Guten Tag":"Guten Abend", vn=vpoVname();
  const kd=new Set(A.map(e=>e.kundeId).filter(Boolean)).size, sk=A.reduce((s,e)=>s+(e.n||0),0), fertig=A.filter(e=>e.vt.v.fertig).length;
  const neu=`<div class="vpo-neu-r">
    <button type="button" class="vpo-nk" data-act="vpoVorl" data-v="leer"><span class="vpo-nki">${icon("vpoLeer")}</span><b>Leerer Verteiler</b><small>Kunde wählen, Stromkreise selbst eintragen</small></button>
    <button type="button" class="vpo-nk" data-act="vpiNeu"><span class="vpo-nki">${icon("pdf")}</span><b>HagerCAD-PDF übernehmen</b><small>Plan aus HagerCAD einlesen und mit der Legende abgleichen</small></button>
    ${VPO_VORL.filter(T=>["efh","efhwp","aussen"].includes(T.k)).map(T=>vpoVorlKarte(T,true)).join("")}</div>`;
  const schritte=[["Verteiler anlegen","aus einer Vorlage, leer oder aus dem HagerCAD-PDF"],["Abgänge ergänzen","Leitung, Länge, Klemmleiste – Klick auf den Abgang"],["Steuerung bauen","Klemmen und Drähte rechnet das Programm"],["Prüfen und drucken","A3, als PDF oder auf Papier"]];
  return `<div class="vpo-breit">
    <section class="vpo-hero"><h1>${esc(gruss)}${vn?`, ${esc(vn)}`:""}</h1><p>Plansätze für Verteiler – Stromlaufplan, Klemmenpläne und Verdrahtung entstehen aus der Legende.</p></section>
    <div class="vpo-abs"><h2>Neu</h2><button type="button" class="vpo-mehr" data-act="vpoSeite" data-v="vorlagen">Alle Vorlagen${icon("chev")}</button></div>${neu}
    <div class="vpo-zwei"><section><div class="vpo-abs"><h2>Zuletzt bearbeitet</h2>${A.length>8?`<button type="button" class="vpo-mehr" data-act="vpoSeite" data-v="plaene">Alle ${A.length} anzeigen${icon("chev")}</button>`:""}</div>
        ${vpoTabelle(A.slice(0,8),"Noch keine Verteilerpläne. Leg oben einen neuen an – oder in der App beim Kunden unter „Verteiler“.")}</section>
      <aside class="vpo-seitl"><div class="vpo-box"><h3>Überblick</h3><div class="vpo-zahl"><span><b>${A.length}</b>Verteilerpläne</span><span><b>${kd}</b>Kunden</span><span><b>${sk}</b>Stromkreise</span><span><b>${fertig}</b>abgeschlossen</span></div></div>
        <div class="vpo-box"><h3>So geht’s</h3><ol class="vpo-schritte">${schritte.map(([a,b])=>`<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}</ol>
          <button type="button" class="vpo-mehr" data-act="vpoSeite" data-v="anleitung">Zur Anleitung${icon("chev")}</button></div></aside></div></div>`; }

function vpoPlaene(){ const A=vpoPinSort(vpoSortiert(vpoEintraege(),VPO.sort)), kn=nav.kunde?(kundeOf(nav.kunde)||{}).name||"Kunde":"";
  const seg=(feld,werte)=>`<div class="vpo-seg" role="group">${werte.map(([v,t,i])=>`<button type="button" data-act="vpoOpt" data-f="${feld}" data-v="${v}" aria-pressed="${VPO[feld]===v}" ${i?`title="${esc(t)}" aria-label="${esc(t)}"`:""}>${i?icon(i):esc(t)}</button>`).join("")}</div>`;
  const filter=[kn&&`<button type="button" class="vpo-chip" data-act="vpoKunde" data-id="">${esc(kn)}${icon("close")}</button>`,PW_Q&&`<button type="button" class="vpo-chip" data-act="vpoSucheWeg">„${esc(PW_Q)}“${icon("close")}</button>`].filter(Boolean).join("");
  let inhalt;
  if(!A.length) inhalt=`<p class="vpo-leer">${PW_Q||nav.kunde?"Keine Verteilerpläne für diese Auswahl.":"Noch keine Verteilerpläne – über „Neuer Plan“ links anlegen."}</p>`;
  else if(VPO.ansicht==="liste") inhalt=vpoTabelle(A,"");
  else if(VPO.sort==="kunde"&&!nav.kunde){ const G=new Map(); A.forEach(e=>{ if(!G.has(e.kunde)) G.set(e.kunde,[]); G.get(e.kunde).push(e); });
    inhalt=[...G.entries()].map(([k,L])=>`<div class="vpo-gk">${esc(k)}<small>${L.length}</small></div><div class="vpo-raster">${L.map(vpoKarte).join("")}</div>`).join(""); }
  else inhalt=`<div class="vpo-raster">${A.map(vpoKarte).join("")}</div>`;
  return `<div class="vpo-breit"><div class="vpo-kopfz"><h1>${esc(kn||"Verteilerpläne")}<small>${A.length}</small></h1><span class="vpo-sp"></span>${filter}
    ${seg("sort",[["zuletzt","Zuletzt"],["name","Name"],["kunde","Kunde"]])}${seg("ansicht",[["kacheln","Kacheln","vpoKachel"],["liste","Liste","vpoListe"]])}</div>${inhalt}</div>`; }

function vpoKunden(){ const Z=new Map(); pwVtAlle().forEach(e=>{ if(!e.kundeId) return; const z=Z.get(e.kundeId)||{n:0,sk:0,t:0}; z.n++; z.sk+=e.n||0; z.t=Math.max(z.t,e.updated||0); Z.set(e.kundeId,z); });
  const K=[...Z.entries()].map(([id,z])=>({id,...z,k:kundeOf(id)||{name:"Kunde"}})).filter(x=>!PW_Q||suPasst(PW_Q,x.k.name||"",x.k.ort||"")).sort((a,b)=>String(a.k.name).localeCompare(String(b.k.name),"de"));
  const ini=n=>String(n||"").replace(/\b(GmbH|KG|AG|e\.?V\.?|Familie)\b/g,"").trim().split(/\s+/).map(w=>w[0]||"").join("").slice(0,2).toUpperCase();
  return `<div class="vpo-breit"><div class="vpo-kopfz"><h1>Kunden<small>${K.length}</small></h1></div>
    ${K.length?`<div class="vpo-kdr">${K.map(x=>`<button type="button" class="vpo-kd" data-act="vpoKunde" data-id="${esc(x.id)}"><span class="vpo-kda">${esc(ini(x.k.name))}</span><span class="vpo-kt"><b>${esc(x.k.name)}</b><small>${esc([x.k.strasse,[x.k.plz,x.k.ort].filter(Boolean).join(" ")].filter(Boolean).join(", "))}</small>
      <span class="vpo-km"><span>${x.n} ${x.n===1?"Verteilerplan":"Verteilerpläne"} · ${x.sk} Stromkreise</span><span>${esc(vpoWann(x.t))}</span></span></span></button>`).join("")}</div>`:`<p class="vpo-leer">${PW_Q?"Kein Kunde passt zur Suche.":"Noch keine Kunden mit Verteilern."}</p>`}</div>`; }

function vpoVorlagen(){ const gr=(g,t,b)=>`<div class="vpo-abs"><h2>${esc(t)}</h2></div><p class="vpo-lead">${esc(b)}</p><div class="vpo-raster vorl">${VPO_VORL.filter(T=>T.gr===g).map(T=>vpoVorlKarte(T)).join("")}</div>`;
  return `<div class="vpo-breit"><div class="vpo-kopfz"><h1>Vorlagen</h1></div>
    <p class="vpo-hinw">${icon("info")}<span>Vorlagen sind ein Startpunkt. Absicherung, Querschnitt, Leitungslänge und RCD-Typ gehören immer an das Projekt und die Herstellerangaben angepasst – vor allem bei Wallbox und Wärmepumpe.</span></p>
    ${gr("vt","Verteiler","Fertige Legenden mit RCD-Gruppen und Leitungen. Kennzeichen vergibt das Programm nach eurem Schema.")}
    ${gr("st","Mit Steuerung","Legende plus Steuerstromkreis: Geräte, Strompfade, Klemmen und Drähte sind sofort berechnet.")}</div>`; }

/* Anleitung: Inhaltsverzeichnis links, Text rechts */
const VPO_ANL=[
  ["ueberblick","Überblick",`<p>Das Programm Verteilerpläne erstellt zu jedem Verteiler der App einen vollständigen Plansatz im Format A3. Grundlage ist die <b>Legende des Verteilers</b> – also das, was ohnehin beim Kunden unter „Verteiler“ steht. Was dort geändert wird, ist sofort im Plan, und umgekehrt.</p>
    <p>Ein Plansatz besteht aus diesen Blättern:</p>
    <ul><li><b>Deckblatt</b> mit Kunde, Anlage, Plannummer und Index</li><li><b>Inhaltsverzeichnis</b></li><li><b>Hauptstromlaufplan</b> mit Abgangstabelle (Leitung, Länge, Kabel-Kennzeichen, Klemmen)</li><li><b>Steuerstromlaufplan</b> in aufgelöster Darstellung mit Kontaktspiegel – nur wenn es eine Steuerung gibt</li><li><b>Betriebsmittelliste</b>, <b>Verdrahtungsliste</b> und <b>Klemmen-Stückliste</b></li><li><b>Klemmenpläne</b> je Klemmleiste, mit Brücken</li></ul>`],
  ["anlegen","Neuen Plan anlegen",`<p>Über <b>Neuer Plan</b> links oben oder auf der Startseite gibt es drei Wege:</p>
    <ol><li><b>Aus einer Vorlage</b> – Wohnung, Einfamilienhaus, Werkstatt oder eine Schaltung wie die Außenbeleuchtung. Kunde und Bezeichnung wählen, fertig. Die Legende wird angelegt, Kennzeichen vergibt das Programm.</li>
    <li><b>Leerer Verteiler</b> – nur Kunde und Name. Die Stromkreise trägst du danach in der Legende ein (Menüband <i>Stromlaufplan → Legende öffnen</i>).</li>
    <li><b>HagerCAD-PDF übernehmen</b> – siehe unten.</li></ol>
    <p>Verteiler, die in der App schon existieren, stehen automatisch unter <b>Verteilerpläne</b>. Dafür muss nichts angelegt werden.</p>`],
  ["flaeche","Arbeitsfläche bedienen",`<p>Ein Klick auf einen Plan öffnet die Arbeitsfläche im selben Fenster. Oben das <b>Menüband</b> mit den Registern Start, Einfügen, Stromlaufplan, Klemmen, Ansicht und Hilfe, darunter das Blatt, unten die <b>Blattreiter</b>.</p>
    <ul><li><b>Verschieben:</b> mit gedrückter Maustaste ziehen</li><li><b>Zoomen:</b> Mausrad – gezoomt wird an der Mausposition</li><li><b>Blatt wechseln:</b> Reiter unten oder Bild ↑ / Bild ↓</li><li><b>Suchen:</b> das Suchfeld oben rechts findet Befehle und Blätter</li><li><b>Speichern:</b> passiert automatisch</li></ul>`],
  ["abgang","Abgänge ergänzen",`<p>Auf dem Hauptstromlaufplan einen Abgang anklicken. Rechts öffnen sich die <b>Eigenschaften</b>:</p>
    <ul><li><b>Ort / zweite Zeile</b> – erscheint unter der Bezeichnung</li><li><b>Leitung und Länge</b> – daraus ergeben sich Adern, Reserveadern und der Spannungsfall</li><li><b>Kabel-Kennzeichen</b> (-W…) und <b>Klemmleiste</b> (-X…) – vorbelegt, bei Bedarf überschreiben</li><li><b>Phase</b> und <b>Betriebsmittel-Symbol</b> (Steckdose, Leuchte, Motor …)</li><li><b>Geschaltet über</b> – wenn der Abgang über ein Schütz oder einen Kontakt läuft</li></ul>
    <p>Mehrere Leitungen an einem Abgang werden auf der Klemmleiste gebrückt.</p>
    <p><b>Schneller direkt im Plan:</b> Doppelklick auf einen Wert in der Abgangstabelle unten (Kabel-BMK, Leitung, Länge, Abgang-BMK, Betriebsmittel, Bezeichnung) öffnet ein kleines Eingabefeld genau an der Stelle. Enter übernimmt, <b>Tab</b> springt zum selben Feld des nächsten Abgangs – so trägst du alle Längen in einem Zug ein.</p>
    <p><b>Mehrere Abgänge gleichzeitig:</b> mit Umschalt+Klick weitere Abgänge dazunehmen (oder mit Umschalt einen Rahmen ziehen). Rechts gilt dann jede Änderung für alle – etwa eine Leitung für zehn Steckdosenkreise auf einmal. Strg+C kopiert die Werte eines Abgangs, Strg+V überträgt sie auf die gewählten.</p>
    <p><b>Leitung passend zum Abgang:</b> Typ wählen (NYM-J, NYY-J …), dann den Querschnitt – die Aderzahl ergibt sich aus der Polzahl (1-polig 3 Adern, 3-polig 5 Adern). Der grüne Punkt zeigt den kleinsten passenden Querschnitt zur Absicherung; ist er zu klein, erscheint ein Hinweis. Die Länge ist freiwillig – ohne Länge bleibt das Feld im Plan leer.</p>
    <p><b>Abgänge im Plan ändern wie in HagerCAD:</b> Absicherung (Charakteristik, Nennstrom, Polzahl) und Bezeichnung rechts ändern, Abgänge davor oder dahinter einfügen, nach links oder rechts schieben oder löschen – alles steht sofort auch in der Legende.</p>
    <p><b>Rechtsklick</b> auf einen Abgang zeigt die passenden Leitungen, Länge, Bezeichnung, Symbol und Einfügen, Schieben, Löschen direkt im Menü.</p>`],
  ["zeichnen","Zeichnen und markieren",`<p>Auf jedem Blatt kannst du weiterzeichnen. Alles wird mitgespeichert, mitgedruckt und lässt sich mit Strg+Z zurücknehmen.</p>
    <ul><li><b>Werkzeugleiste links am Blatt:</b> Auswählen (V), Stift (S), Textmarker (M), Text (T), Linie (L), Pfeil (A), Rechteck (R), Betriebsmittel-Symbol (B) und Radierer (E), darunter Farbe und Strich sowie Rückgängig und Wiederholen. Mit gedrückter Umschalttaste werden Linien gerade und Rechtecke quadratisch. Ausblenden lässt sich die Leiste unter Ansicht.</li>
    <li><b>Maus, Touchpad, Stift:</b> Mausrad zoomt, auf dem Touchpad verschieben zwei Finger und Spreizen zoomt. Leertaste halten und ziehen verschiebt das Blatt mit jedem Werkzeug. Auf einem Stiftmonitor zeichnet der Stift (mit Druckstärke), der Finger verschiebt und zoomt; das Radier-Ende des Stifts löscht.</li>
    <li><b>Text:</b> Werkzeug wählen, auf die Stelle klicken und direkt schreiben. Enter übernimmt, Umschalt+Enter macht eine neue Zeile. Doppelklick auf einen Text bearbeitet ihn.</li>
    <li><b>Auswählen (V):</b> Objekt anklicken und ziehen verschiebt es, der kleine Griff unten rechts ändert die Größe. Umschalt+Klick oder ein Rahmen mit Umschalt wählt mehrere. Pfeiltasten verschieben millimeterweise.</li>
    <li><b>Kopieren und Einfügen:</b> Strg+C, Strg+V, Strg+X, Strg+D (duplizieren) – auch auf ein anderes Blatt. Entf löscht.</li>
    <li><b>Farbe und Strich</b> im Register Einfügen oder rechts bei den Eigenschaften des gewählten Objekts.</li>
    <li><b>Rechtsklick</b> auf ein Objekt oder ins Leere öffnet ein Menü mit allem, was dort möglich ist.</li></ul>
    <p><b>Freie Blätter:</b> Plus am Ende der Blattreiter oder Einfügen → Neues Blatt – leer, mit 5-mm-Raster oder mit Linien. Freie Blätter haben Rahmen und Schriftfeld, stehen im Inhaltsverzeichnis und lassen sich per Rechtsklick auf den Reiter umbenennen, verschieben oder löschen.</p>`],
  ["steuerung","Steuerungen und Klemmen",`<p>Register <b>Klemmen → Neue Steuerung</b>. Wähle eine Vorlage (Außenbeleuchtung, Stromstoßschaltung, Zeitschaltuhr mit Schütz oder leer) und die <b>Steuersicherung</b>.</p>
    <ol><li><b>Geräte</b> ergänzen: Schütz, Relais, Stromstoßschalter, Zeitschaltuhr, Dämmerungsschalter, Treppenlichtautomat, Taster, Fühler, Leuchte.</li>
    <li><b>Strompfade</b> bauen: Ein Pfad läuft von einer Quelle (Steuersicherung oder Geräteanschluss) über Kontakte zu einem Antrieb und zurück zu N. Parallele Zweige entstehen, indem ein Pfad an einem Geräteanschluss beginnt.</li>
    <li>Den Laststromkreis über <b>Geschaltet über</b> an den Schützkontakt hängen.</li></ol>
    <p>Klemmen, Brücken und Drähte rechnet das Programm selbst: gleiche Potenziale werden zusammengefasst, L und N über gebrückte Klemmen verteilt, Feldgeräte wie Taster oder Fühler bekommen ein Kabel (-W070 …) und eigene Klemmen. Das Ergebnis steht im Klemmenplan, in der Verdrahtungsliste und in der Stückliste.</p>`],
  ["hager","HagerCAD-PDF übernehmen",`<p>Den Plan in HagerCAD als PDF speichern und über <b>Neuer Plan → HagerCAD-PDF übernehmen</b> einlesen. Erkannt werden:</p>
    <ul><li>RCD und Leitungsschutzschalter mit Nennstrom, Charakteristik, Fehlerstrom und Polzahl</li><li>Abgänge mit Bezeichnung, Leitung und Länge</li><li>Klemmleisten, Klemmen und Kabel-Kennzeichen</li><li>Aktorkanäle (-D…)</li></ul>
    <p>Vor dem Übernehmen zeigt ein Abgleich, was <b>neu</b>, <b>vorhanden</b> oder <b>abweichend</b> ist. Abweichende Absicherungen bleiben so, wie sie im Verteiler stehen – bitte prüfen. Die Kennzeichen aus HagerCAD bleiben erhalten, das PDF liegt danach im Kundenordner.</p>`],
  ["pruefen","Prüfen und drucken",`<p>Ein automatisch erzeugter Plan ist so gut wie die Legende dahinter. <b>Komplizierte Pläne vor der Ausgabe von einer zweiten Person gegenprüfen lassen</b> – vor allem Steuerungen, Querschnitte und Absicherungen.</p>
    <ul><li><b>Planangaben</b> (Register Start): Plannummer, Index, Anlage, Ort, Einspeisung, Angebot und Bestellung</li><li><b>Drucken / PDF</b> oben rechts oder Strg+P – immer A3 quer, wahlweise farbig oder schwarz-weiß</li><li>Notizen mit <b>Stift</b> und <b>Text</b> (Register Einfügen) werden mitgedruckt</li></ul>`],
  ["tasten","Tastenkürzel",`<div class="vpo-kbd">${[["Mausrad","Zoomen"],["Ziehen","Blatt verschieben"],["V","Auswählen"],["S / M / T","Stift / Textmarker / Text"],["L / A / R / B / E","Linie / Pfeil / Rechteck / Symbol / Radierer"],["Leertaste","Halten und ziehen verschiebt das Blatt"],["Entf","Gewählte Objekte löschen"],["Strg + Z / Strg + Y","Rückgängig / wiederholen"],["Strg + C / Strg + V","Kopieren / einfügen"],["F2","Leitung des Abgangs direkt ändern"],["+ / −","Vergrößern / verkleinern"],["0","Ganzes Blatt"],["Bild ↑ / Bild ↓","Vorheriges / nächstes Blatt"],["Strg + P","Drucken oder PDF"],["F1","Bedienung anzeigen"],["Esc","Menü schließen, Auswahl aufheben, Werkzeug beenden"]].map(([a,b])=>`<span>${a.split(" / ").map(x=>x.split(" + ").map(y=>`<kbd>${esc(y)}</kbd>`).join("+")).join(" / ")}</span><span>${esc(b)}</span>`).join("")}</div>`]];
function vpoAnleitung(){ const an=VPO_ANL.some(x=>x[0]===nav.an)?nav.an:VPO_ANL[0][0];
  return `<div class="vpo-anl"><nav class="vpo-toc" aria-label="Inhalt"><div class="vpo-toct">Anleitung</div>${VPO_ANL.map(([k,t],i)=>`<button type="button" data-act="vpoAnker" data-v="${k}" ${k===an?'aria-current="true"':""}><span>${i+1}</span>${esc(t)}</button>`).join("")}</nav>
    <article class="vpo-art">${VPO_ANL.map(([k,t,h],i)=>`<section id="vpoA-${k}"><h2><span>${i+1}</span>${esc(t)}</h2>${h}</section>`).join("")}</article></div>`; }

/* ---- Hülle ---- */
function vpoInhalt(s){ return s==="plaene"?vpoPlaene():s==="kunden"?vpoKunden():s==="vorlagen"?vpoVorlagen():s==="anleitung"?vpoAnleitung():vpoStart(); }
function vpoView(){ const s=VPO_SEITEN.some(x=>x[0]===nav.s)?nav.s:"start"; nav.s=s;
  if(nav.kunde&&!pwVtAlle().some(e=>e.kundeId===nav.kunde)) nav.kunde="";
  const alle=pwZahl("vt"), T=VPO_SEITEN.find(x=>x[0]===s);
  document.title=`${s==="start"?"":T[1]+" · "}Verteilerpläne · Elektro Irrgang`;
  const ini=String((typeof ME!=="undefined"&&ME.name)||"").split(/\s+/).map(w=>w[0]||"").join("").slice(0,2).toUpperCase()||"IR";
  const lg=c=>(document.querySelector(".logo."+c)||{}).src||"";
  const rail=`<nav class="vpo-rail" aria-label="Verteilerpläne"><div class="vpo-rkopf">${lg("l-hell")?`<img class="vpo-logo hell" src="${esc(lg("l-hell"))}" alt="Elektro Irrgang"><img class="vpo-logo dunkel" src="${esc(lg("l-dunkel")||lg("l-hell"))}" alt="">`:`<b>Elektro Irrgang</b>`}</div>
    <button type="button" class="vpo-nb" data-act="vpoNeu">${icon("add")}<span>Neuer Plan</span></button>
    ${VPO_SEITEN.map(([k,t,i])=>`<button type="button" class="vpo-ni" data-act="vpoSeite" data-v="${k}" ${k===s?'aria-current="page"':""} aria-label="${esc(t)}"><span class="vpo-ind">${icon(i)}</span><span>${esc(t)}</span></button>`).join("")}
    <span class="vpo-rlue"></span><button type="button" class="vpo-ni" data-act="vpoZurApp"><span class="vpo-ind">${icon("vpoApp")}</span><span>Zur App</span></button></nav>`;
  const kopf=`<header class="vpo-kopf vpo-pk"><div class="vpo-li"></div><div class="vpo-mi"><b>Verteilerpläne</b><span> — ${alle} ${alle===1?"Plan":"Pläne"}</span></div>
    <div class="vpo-re"><label class="vpo-such">${icon("vpSuche")}<input id="vpoQ" type="search" placeholder="Verteiler und Kunden suchen" value="${esc(PW_Q)}" autocomplete="off"></label>${vpAvatar()}</div></header>`;
  return `<div class="pw pw-bereich vpo pw-prog vpo-prog">${rail}<div class="vpo-rechts">${kopf}<div class="vpo-seite${s==="anleitung"?" anl":""}" id="vpoSeite" role="main">${vpoInhalt(s)}</div></div></div>`; }
function vpoNeuZeichnen(){ const m=document.getElementById("vpoSeite"); if(!m) return render(); m.innerHTML=vpoInhalt(nav.s); }

/* ---- Neu ---- */
function vpoNeuDlg(){ dialog("Neuer Verteilerplan",`<div class="vpo-wahl">
    <button type="button" data-act="vpoVorl" data-v="leer"><span>${icon("vpoLeer")}</span><b>Leerer Verteiler</b><small>Kunde und Name – Stromkreise danach in der Legende</small></button>
    <button type="button" data-act="vpoSeite" data-v="vorlagen"><span>${icon("vpoVorl")}</span><b>Aus Vorlage</b><small>Wohnung, Einfamilienhaus, Werkstatt, Steuerungen</small></button>
    <button type="button" data-act="vpiNeu"><span>${icon("pdf")}</span><b>HagerCAD-PDF übernehmen</b><small>Plan einlesen und mit der Legende abgleichen</small></button></div>`,
  `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button>`,{breit:true}); }
let VPO_V=null;
let VPO_ART="";
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="vpoArt"]'); if(!b) return; e.preventDefault(); e.stopPropagation(); VPO_ART=b.dataset.v; document.querySelectorAll('[data-act="vpoArt"]').forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===VPO_ART))); },true);
function vpoVorlDlg(k){ const T=VPO_VORL.find(x=>x.k===k); if(!T) return; VPO_V=T; const E=vpoLesen(T), z=vpoZahlen(T);
  const K=live("kunden").sort((a,b)=>a.name.localeCompare(b.name,"de")), kid=nav.kunde||"";
  const inh=E.length?`<div class="vpo-vl">${E.map(e=>e.art==="rcd"?`<div class="r">${icon("vpoBlitz")}<b>RCD</b><span>${esc(e.schutz)}</span></div>`:e.art==="ge"?`<div class="g"><b>${esc(e.bez)}</b></div>`:`<div><span class="s">${esc(e.schutz)}${+e.pole===3?" 3p":""}</span><b>${esc(e.bez)}</b><small>${esc(e.leitung||"")}</small></div>`).join("")}</div>`:"";
  dialog(T.k==="leer"?"Leerer Verteiler":`Vorlage: ${T.titel}`,`<div class="vpo-vd"><div class="vpo-vdl"><div class="fg1">${sf("ecKunde","Kunde",kid,[["","Kunde wählen …"],...K.map(x=>[x.id,x.name+(x.kdnr?` (${x.kdnr})`:"")])],{form:true})}<div id="ecOrtFeld">${ecOrtFeld(kid)}</div>${tf("vpoName","Bezeichnung des Verteilers",T.name,{form:true,ph:"z. B. UV DG"})}
      <div class="lbl">Planart</div><div class="chips vp-chips vpo-art">${[["","Allpolig","Jeder Leiter einzeln – Standard"],["ein","Einpolig","Eine Linie je Abgang"],["man","Manuell","Stromlaufplan von Hand zeichnen"]].map(([v,t,u])=>`<button type="button" class="chip" data-act="vpoArt" data-v="${v}" aria-pressed="${(VPO_ART||"")===v}" title="${u}">${t}</button>`).join("")}</div></div>
      <p class="meta">${esc(T.text)}${T.liste?` · ${[z.rcd&&`${z.rcd} RCD`,`${z.sk} Stromkreise`,T.strg&&"mit Steuerung"].filter(Boolean).join(" · ")}`:""}</p></div>${inh}</div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="vpoVorlOk">Anlegen und öffnen</button>`,{breit:true}); }
function vpoVorlOk(){ const T=VPO_V; if(!T) return; const F=formVals(), ortId=F.ecOrt||(F.ecKunde?"k:"+F.ecKunde:""); if(!ortId){ toast("Bitte einen Kunden wählen"); return; }
  const g0=ecGeb(ortId), vId=uid(), gid=g0.id; g0.verteiler.push({id:vId,name:String(F.vpoName||T.name).trim()||"Verteiler",...(VPO_ART?{vplan:{art:VPO_ART}}:{}),stand:ecHeute(),ersteller:(n=>typeof legTeam==="function"&&legTeam().includes(n)?n:"")(ME.name||(META.profil&&META.profil.name)||"")}); ecGebSpeichern(g0);
  let sk=0;
  if(T.liste){ const {E}=vtImpLesen(T.liste), L=vtL(gid,vId); if(!L){ toast("Verteiler nicht gefunden"); return; }
    L.reihen=Math.max(1,...vtiReihen(E,L.teReihe)); vtiKzVergeben(legE(L),E);
    const neu=E.map(e=>{ const o={...e}; ["_auto","_ref","_nr","_te","_anz","leitung"].forEach(x=>delete o[x]); if(o.art==="rcd"&&+o.te===1) delete o.te; return o; });
    L.eintraege=[...legE(L),...neu]; legNummern(L.eintraege); vtSchreiben(L); sk=E.filter(e=>e.art==="sk").length;
    const g2=vtGeb(gid); if(g2){ E.forEach(e=>{ if(!e.leitung) return; const s=g2.stromkreise.find(x=>x.id===e.id); if(s) s.leitung=e.leitung; }); ecGebSpeichern(g2); }
    if(T.strg){ const M=vpModell(gid,vId), ls=M&&M.kreise.find(k=>/^steuerung$/i.test(k.bez)), ziel=M&&M.kreise.find(k=>k.bez===T.strg.ziel);
      if(M&&ls){ const leiste=vsLeisteFrei(M), {S,last}=vsVorlage(T.strg.art,M,{ls:ls.id,leiste}), g3=vtGeb(gid), v=g3&&g3.verteiler.find(x=>x.id===vId);
        if(v){ v.strg=[...(v.strg||[]),S]; if(ziel&&last){ const s=g3.stromkreise.find(x=>x.id===ziel.id); if(s){ s.vp={...(s.vp||{}),ueber:{s:S.id,g:last.id},leiste}; } } v.updated=Date.now(); ecGebSpeichern(g3); } } } }
  VPO_V=null; closeOverlays(); if(typeof VP!=="undefined"){ VP.sel=null; VP.selP=null; VP.selS=null; VP.werk="hand"; }
  go({v:"vplan",g:gid,id:vId,b:0,zur:{v:"pw",k:"vt",s:nav.s||"start",kunde:nav.kunde||""}});
  toast(T.liste?`Verteiler angelegt – ${sk} Stromkreise${T.strg?" und Steuerung":""}`:"Leerer Verteiler angelegt – Stromkreise in der Legende ergänzen"); }

/* Nach jedem Neuaufbau (z. B. Abgleich mit der App) bleiben Scrollstelle und Suchfeld erhalten */
const VPO_POS={}; let VPO_FOKUS=false;
function vpoMount(){ const m=document.getElementById("vpoSeite"); if(!m) return; const y=VPO_POS[nav.s]; if(y) m.scrollTop=y;
  if(VPO_FOKUS){ const i=document.getElementById("vpoQ"); if(i&&document.activeElement!==i){ i.focus(); const n=i.value.length; try{ i.setSelectionRange(n,n); }catch(x){} } } }
document.addEventListener("scroll",e=>{ if(e.target&&e.target.id==="vpoSeite") VPO_POS[nav.s]=e.target.scrollTop; },true);
document.addEventListener("focusin",e=>{ VPO_FOKUS=!!(e.target&&e.target.id==="vpoQ"); });
document.addEventListener("pointerdown",e=>{ if(!(e.target&&e.target.closest&&e.target.closest(".vpo-such"))) VPO_FOKUS=false; },true);
/* Abstand eines Kapitels vom Anfang der scrollbaren Seite */
const vpoOben=(z,m)=>z.getBoundingClientRect().top-m.getBoundingClientRect().top+m.scrollTop;
/* ---- Bedienung ---- */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="vpo"]'); if(!b) return; const a=b.dataset.act; if(!/^vpo[A-Z]/.test(a)) return;
  e.stopPropagation(); e.preventDefault();
  switch(a){
    case "vpoSeite": closeOverlays(); nav.s=b.dataset.v; VPO_POS[nav.s]=0; if(nav.s!=="plaene"&&nav.s!=="kunden"&&PW_Q){ PW_Q=""; } render(); { const m=document.getElementById("vpoSeite"); if(m) m.scrollTop=0; } return;
    case "vpoKunde": nav.kunde=b.dataset.id||""; nav.s="plaene"; VPO_POS.plaene=0; if(b.dataset.id) PW_Q=""; render(); return;
    case "vpoSucheWeg": PW_Q=""; render(); return;
    case "vpoOpt": VPO[b.dataset.f]=b.dataset.v; vpoMerken(); vpoNeuZeichnen(); return;
    case "vpoNeu": vpoNeuDlg(); return;
    case "vpoVorl": closeOverlays(); vpoVorlDlg(b.dataset.v); return;
    case "vpoVorlOk": vpoVorlOk(); return;
    case "vpoAnker": { nav.an=b.dataset.v; const z=document.getElementById("vpoA-"+b.dataset.v), m=document.getElementById("vpoSeite"); if(z&&m) m.scrollTo({top:vpoOben(z,m)-12,behavior:"smooth"});
      document.querySelectorAll(".vpo-toc button").forEach(x=>x.toggleAttribute("aria-current",x===b)); return; }
    case "vpoZurApp": { let ok=false; try{ if(window.opener&&!window.opener.closed){ window.opener.focus(); ok=true; } }catch(x){} if(!ok) window.open(location.pathname+location.search,"_blank"); return; }
  } },true);
/* Suche oben: tippt man auf Start, Vorlagen oder Anleitung, springt die Ansicht zu den Verteilerplänen */
document.addEventListener("input",e=>{ if(!e.target||e.target.id!=="vpoQ") return; PW_Q=e.target.value;
  if(nav.s!=="plaene"&&nav.s!=="kunden"&&PW_Q.trim()){ nav.s="plaene"; render(); const i=document.getElementById("vpoQ"); if(i){ i.focus(); const n=i.value.length; i.setSelectionRange(n,n); } return; }
  vpoNeuZeichnen(); });
document.addEventListener("keydown",e=>{ if(e.target&&e.target.id==="vpoQ"&&e.key==="Escape"){ e.stopPropagation(); PW_Q=""; e.target.value=""; vpoNeuZeichnen(); } },true);
/* Strg+K / Strg+F: Suche */
document.addEventListener("keydown",e=>{ if(!(typeof PW_PROG!=="undefined"&&PW_PROG&&nav.v==="pw"&&nav.k==="vt")) return; if((e.ctrlKey||e.metaKey)&&/^[kf]$/i.test(e.key)){ const i=document.getElementById("vpoQ"); if(i){ e.preventDefault(); i.focus(); i.select(); } } });
/* Anleitung: beim Scrollen das passende Kapitel markieren */
document.addEventListener("scroll",e=>{ const m=e.target; if(!m||m.id!=="vpoSeite"||nav.s!=="anleitung") return; let an=VPO_ANL[0][0];
  VPO_ANL.forEach(([k])=>{ const z=document.getElementById("vpoA-"+k); if(z&&vpoOben(z,m)-80<=m.scrollTop) an=k; }); if(m.scrollTop+m.clientHeight>=m.scrollHeight-4) an=VPO_ANL[VPO_ANL.length-1][0];
  if(an!==nav.an){ nav.an=an; document.querySelectorAll(".vpo-toc button").forEach(x=>x.toggleAttribute("aria-current",x.dataset.v===an)); } },true);
