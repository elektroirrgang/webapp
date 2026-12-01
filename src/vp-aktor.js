/* ===== Verteilerplan · KNX-Aktoren (Max 29.11.2026, Stufe 1) =====
   Bei Irrgang geht ein Abgang so: Automat → Aktorkanal → Reihenklemme → Leitung zum Verbraucher,
   oder die Leitung wird direkt am Aktorausgang aufgeklemmt (Anschluss „L direkt“, N und PE auf der Klemme).
   Die Belegung legt man von Hand fest und überträgt sie danach in die ETS.
   Daten am Verteiler: aktoren:[{id,bmk,bez,typ,kan}] · am Stromkreis: vp.ak={a:aktorId,k:"C"}
   Im Plan sitzt der Kanal als Schließer zwischen LS und Klemme (wie „über Schütz“ bei den Steuerungen),
   dazu kommt das Blatt „Aktorbelegung“ mit allen Kanälen, freie als Reserve.
   Anschlüsse am Aktor: Kanal A 1–2, B 3–4 … (übliche Zählweise – am Datenblatt prüfen). */
const VA_BU="ABCDEFGHIJKLMNOPQRSTUVWX";
const VA_KAN=[2,4,6,8,12,16,20,24];
IC.vpAkt=IC.vpAkt||"M3 5h18v2H3zm0 8h18v2H3zM3 7h2v6H3zm16 0h2v6h-2zM7 15h2v4H7zm4 0h2v4h-2zm4 0h2v4h-2zM8 9h8v2H8z";
const vaPins=i=>[String(2*i+1),String(2*i+2)];
function vaV(){ const g=vtGeb(nav.g), v=g&&g.verteiler.find(x=>x.id===nav.id); return v?{g,v}:null; }
function vaSpeichern(r){ r.v.updated=Date.now(); ecGebSpeichern(r.g); render(); }
function vaBmkFrei(M){ const da=new Set([...(M.kreise||[]).map(k=>k.kz),...(M.strg||[]).flatMap(S=>S.geraete.map(d=>d.bmk)),...(M.aktoren||[]).map(a=>a.bmk)]);
  let n=1; while(da.has(`-D${String(n).padStart(2,"0")}`)) n++; return `-D${String(n).padStart(2,"0")}`; }
/* Wer hängt an welchem Kanal? */
function vaBelegung(M,aid){ const B={}; (M.kreise||[]).forEach(k=>{ const q=k.vp&&k.vp.ak; if(q&&q.a===aid){ (B[q.k]=B[q.k]||[]).push(k); } }); return B; }
const vaKurz=k=>k&&k.akt?`${k.akt.bmk} · ${k.akt.kanal}`:"";

/* ---- Seitenleiste ohne Auswahl: Liste der Aktoren ---- */
function vaListe(M,darf){ const A=M.aktoren||[];
  return `<div class="vs-pf">${A.map(a=>{ const B=vaBelegung(M,a.id), n=Object.keys(B).length;
    return `<button type="button" data-act="vaAuf" data-id="${esc(a.id)}"><span class="vp-bn">${esc(a.bmk)}</span><span><b>${esc(a.bez||a.typ||"KNX-Schaltaktor")}</b><small>${[a.bez&&a.typ,`${n} von ${a.kan} Kanälen belegt`].filter(Boolean).map(esc).join(" · ")}</small></span>${icon("chev")}</button>`; }).join("")}
    ${!A.length?`<p class="vpi-klein">Noch kein Aktor – anlegen, dann im Abgang unter „KNX-Aktor“ den Kanal wählen.</p>`:""}
    ${darf?`<button type="button" class="btn-text vs-plus" data-act="vaNeu">${icon("add")}Neuer KNX-Aktor</button>`:""}</div>`; }

/* ---- Abgang: Kanal wählen ---- */
function vaAbgangTeil(k,darf){ const M=VP.M, A=M.aktoren||[], dis=darf?"":"disabled", q=k.vp.ak||{};
  if(k.p3) return `<p class="vpi-klein">KNX-Kanäle schalten einpolig. Dreipolige Abgänge laufen über ein Schütz – unter „Schaltung und Leitungen“.</p>`;
  if(!A.length) return `<p class="vpi-klein">Im Verteiler ist noch kein KNX-Aktor angelegt.</p>${darf?`<button type="button" class="vpw-akt vgk-gb" data-act="vaNeu" data-v="${esc(k.id)}">${icon("vpAkt")}<span>KNX-Aktor anlegen</span></button>`:""}`;
  return `<fieldset class="vp-fs" ${dis}><div class="chips vp-chips"><button type="button" class="chip" data-act="vaKanal" data-v="" aria-pressed="${!q.a}">kein Aktor</button></div>
    ${A.map(a=>{ const B=vaBelegung(M,a.id);
      return `<div class="lbl">${esc(a.bmk)}${a.typ||a.bez?` · ${esc(a.typ||a.bez)}`:""}</div><div class="chips vp-chips va-kan">${Array.from({length:a.kan},(_,i)=>{ const c=VA_BU[i], fremd=(B[c]||[]).filter(x=>x.id!==k.id), an=q.a===a.id&&q.k===c;
        return `<button type="button" class="chip${fremd.length&&!an?" belegt":""}" data-act="vaKanal" data-v="${esc(a.id+"|"+c)}" aria-pressed="${an}" title="${fremd.length?`belegt: ${esc(fremd.map(x=>`${x.kz} ${x.bez||""}`).join(", "))}`:`Kanal ${c} frei · Anschluss ${vaPins(i).join("–")}`}">${c}</button>`; }).join("")}</div>`; }).join("")}
    <p class="vpi-klein">Grau = schon belegt. Ein belegter Kanal lässt sich trotzdem wählen – der andere Abgang wird dann vom Kanal genommen.</p>
    ${k.akt?`<div class="vpi-wert"><span>Am Aktor</span><b>${esc(k.akt.bmk)} Kanal ${esc(k.akt.kanal)} · ${esc(vaPins(VA_BU.indexOf(k.akt.kanal)).join("–"))}</b></div>`:""}</fieldset>`; }

/* ---- Tabelle: Menü in der Spalte „KNX-Aktor“ ---- */
function vaMenue(x,y,id){ const M=VP.M, k=M&&M.kreise.find(z=>z.id===id); if(!k) return; const A=M.aktoren||[];
  if(k.p3){ toast("KNX-Kanäle schalten einpolig – dreipolig über ein Schütz"); return; }
  if(!A.length){ kontextMenu(x,y,[{t:"Neuen KNX-Aktor anlegen …",ic:"add",fn:()=>vaDlg(null,id)}]); return; }
  const kan=a=>{ const B=vaBelegung(M,a.id); setTimeout(()=>kontextMenu(x,y,[{t:"Zurück",ic:"back",fn:()=>vaMenue(x,y,id)},"-",...Array.from({length:a.kan},(_,i)=>{ const c=VA_BU[i], fr=(B[c]||[]).filter(z=>z.id!==id);
    return {t:`Kanal ${c}${fr.length?` · belegt ${fr.map(z=>z.kz).join(", ")}`:" · frei"}`,ic:"vpAkt",an:!!(k.vp.ak&&k.vp.ak.a===a.id&&k.vp.ak.k===c),fn:()=>{ VPT.ziel=`${id}|akt`; vaSetz(id,a.id,c); }}; })]),0); };
  kontextMenu(x,y,[{t:"Kein Aktor",ic:"close",an:!k.vp.ak,fn:()=>{ VPT.ziel=`${id}|akt`; vaSetz(id,"",""); }},"-",
    ...A.map(a=>{ const n=Object.keys(vaBelegung(M,a.id)).length; return {t:`${a.bmk} ${a.typ||a.bez||""} · ${n}/${a.kan} belegt ›`,ic:"vpAkt",an:!!(k.vp.ak&&k.vp.ak.a===a.id),fn:()=>kan(a)}; }),"-",
    {t:"Neuer KNX-Aktor …",ic:"add",fn:()=>vaDlg(null,id)}]); }

/* ---- Setzen ---- */
function vaSetz(id,aid,c){ if(!vpDarf()) return; const r=vaV(); if(!r) return; const s=r.g.stromkreise.find(x=>x.id===id); if(!s) return; s.vp=s.vp||{};
  if(!aid){ delete s.vp.ak; vaSpeichern(r); return; }
  /* belegter Kanal: der andere Abgang wird vom Kanal genommen */
  const weg=r.g.stromkreise.filter(x=>x.id!==id&&x.vId===nav.id&&x.vp&&x.vp.ak&&x.vp.ak.a===aid&&x.vp.ak.k===c);
  weg.forEach(x=>delete x.vp.ak);
  s.vp.ak={a:aid,k:c}; delete s.vp.ueber; delete s.vp.akt;
  vaSpeichern(r); if(weg.length) toast(`Kanal ${c} umgehängt – ${weg.map(x=>x.nr||"Abgang").join(", ")} hat jetzt keinen Kanal`); }

/* ---- Aktor anlegen / ändern ---- */
let VA_DLG=null;
function vaDlg(aid,fuer){ const M=VP.M; if(!M) return; const r=vaV(); if(!r) return; const a=aid&&(r.v.aktoren||[]).find(x=>x.id===aid);
  const alt=VA_DLG&&VA_DLG.id===(aid||null)?VA_DLG:null;
  VA_DLG={id:aid||null,fuer:fuer||null,kan:alt&&alt.kan||(a?a.kan:8),prod:alt?alt.prod:a&&a.prod||null,typ:alt&&alt.typ,bez:alt&&alt.bez,bmk:alt&&alt.bmk};
  const pd=VA_DLG.prod&&typeof pdVon==="function"?pdVon(VA_DLG.prod):null, KAN=[...new Set([...VA_KAN,VA_DLG.kan])].sort((x,y)=>x-y);
  const B=a?vaBelegung(M,a.id):{}, belegt=Object.keys(B).length;
  dialog(a?`KNX-Aktor ${a.bmk}`:"Neuer KNX-Aktor",`<div class="fg1 va-dlg">
    <div class="vp-2">${tf("vaBmk","Kennzeichen",VA_DLG.bmk!=null?VA_DLG.bmk:a?a.bmk:vaBmkFrei(M),{form:true})}${tf("vaBez","Bezeichnung",VA_DLG.bez!=null?VA_DLG.bez:a?a.bez||"":"",{form:true,ph:"z. B. Schaltaktor Licht EG"})}</div>
    ${tf("vaTyp","Gerät",VA_DLG.typ!=null?VA_DLG.typ:a?a.typ||"":"",{form:true,ph:"z. B. MDT AKS-0816.03"})}
    ${typeof pdAlle==="function"?`<button type="button" class="va-pd${pd?" an":""}" data-act="vaPd">${pd?`<span class="va-pdb pd-bild">${pdBild(pd,true)}</span><span><b>${esc(pd.h+" "+pd.nr)}</b><small>${esc([pd.name,pdFakten(pd)].filter(Boolean).join(" · "))}</small></span>`:`${icon("kxkKat")}<span><b>Aus der Produktdatenbank wählen</b><small>Kanäle, TE und Busstrom kommen dann aus dem Katalog</small></span>`}</button>`:""}
    <div class="lbl">Kanäle</div><div class="chips vp-chips">${KAN.map(n=>`<button type="button" class="chip" data-act="vaKan" data-v="${n}" aria-pressed="${VA_DLG.kan===n}">${n}</button>`).join("")}</div>
    <p class="vpi-klein">Kanäle heißen A, B, C … wie bei MDT. Anschlüsse am Aktor: Kanal A 1–2, B 3–4 usw. – am Datenblatt prüfen.${a&&belegt?` Belegt sind ${belegt} Kanäle.`:""}</p></div>`,
    `${a?`<button class="btn-filled danger" data-act="vaWeg">Löschen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="vaOk">${a?"Speichern":"Anlegen"}</button>`); }
/* Aktor aus der Produktdatenbank (1.62.0): nur KNX-Aktoren für die Hutschiene */
const vaPdListe=q=>pdAlle({bereich:"knx"}).filter(p=>p.art==="reg"&&p.kan&&/aktor/i.test(p.kat||"")&&(!q||suPasst(q,p.such)));
const vaPdZeilen=q=>{ const L=vaPdListe(q); return L.length?L.slice(0,80).map(p=>`<button type="button" class="va-pdz" data-act="vaPdW" data-id="${esc(p.id)}"><span class="va-pdb pd-bild">${pdBild(p,true)}</span><span><b>${esc(p.name)}</b><small>${esc([p.h+" "+p.nr,pdFakten(p)].join(" · "))}</small></span></button>`).join(""):`<p class="vpi-klein">Nichts gefunden.</p>`; };
function vaPdDlg(q){ dialog("Aktor aus der Produktdatenbank",`<div class="search va-pds">${icon("search")}<input id="vaPdQ" type="search" placeholder="z. B. AKS, Jalousie, 16-fach" value="${esc(q||"")}" autocomplete="off"></div><div class="va-pdl" id="vaPdL">${vaPdZeilen(q)}</div>`,
  `<button class="btn-text" data-act="vaPdZur">Zurück</button><span style="flex:1"></span>`,{breit:true}); setTimeout(()=>document.getElementById("vaPdQ")?.focus(),30); }
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="vaPdQ"){ const l=document.getElementById("vaPdL"); if(l) l.innerHTML=vaPdZeilen(e.target.value.trim()); } });
function vaOk(){ const r=vaV(), N=VA_DLG; if(!r||!N) return; const F=formVals(), bmk=String(F.vaBmk||"").trim(); if(!bmk){ toast("Bitte ein Kennzeichen eingeben, z. B. -D01"); return; }
  r.v.aktoren=r.v.aktoren||[]; const da=r.v.aktoren.find(x=>x.bmk===bmk&&x.id!==N.id); if(da){ toast(`${bmk} gibt es schon`); return; }
  let a=N.id&&r.v.aktoren.find(x=>x.id===N.id);
  if(a){ const zuViel=r.g.stromkreise.filter(s=>s.vId===nav.id&&s.vp&&s.vp.ak&&s.vp.ak.a===a.id&&VA_BU.indexOf(s.vp.ak.k)>=N.kan);
    if(zuViel.length){ toast(`Erst ${zuViel.map(s=>s.nr||"Abgang").join(", ")} von den oberen Kanälen nehmen`); return; } }
  else { a={id:uid()}; r.v.aktoren.push(a); }
  Object.assign(a,{bmk,bez:String(F.vaBez||"").trim(),typ:String(F.vaTyp||"").trim(),kan:N.kan}); if(N.prod) a.prod=N.prod; else delete a.prod;
  /* aus einem Abgang heraus angelegt: diesem gleich den ersten freien Kanal geben */
  if(N.fuer){ const s=r.g.stromkreise.find(x=>x.id===N.fuer); if(s){ s.vp=s.vp||{}; s.vp.ak={a:a.id,k:"A"}; delete s.vp.ueber; delete s.vp.akt; } }
  VA_DLG=null; closeOverlays(); vaSpeichern(r); toast(N.id?`${bmk} gespeichert`:`${bmk} angelegt${N.fuer?" – Abgang hängt an Kanal A":""}`); }
function vaWeg(){ const r=vaV(), N=VA_DLG; if(!r||!N||!N.id) return; const a=(r.v.aktoren||[]).find(x=>x.id===N.id); if(!a) return;
  let n=0; r.g.stromkreise.forEach(s=>{ if(s.vId===nav.id&&s.vp&&s.vp.ak&&s.vp.ak.a===a.id){ delete s.vp.ak; n++; } });
  r.v.aktoren=r.v.aktoren.filter(x=>x.id!==a.id); VA_DLG=null; closeOverlays(); vaSpeichern(r); toast(`${a.bmk} gelöscht${n?` – ${n} Abgänge haben jetzt keinen Kanal`:""}`); }

/* Hager-Import: „-D02 Kanal J“ als Aktor mit Kanal übernehmen */
function vaAusText(g,v){ let neu=0; v.aktoren=v.aktoren||[];
  g.stromkreise.filter(s=>s.vId===v.id&&s.vp&&s.vp.akt&&!s.vp.ak).forEach(s=>{ const m=String(s.vp.akt).match(/^(-[A-Z]+\d+)\s+Kanal\s+([A-X])$/i); if(!m) return;
    const bmk=m[1].toUpperCase(), c=m[2].toUpperCase(); let a=v.aktoren.find(x=>x.bmk===bmk); if(!a){ a={id:uid(),bmk,bez:"",typ:"",kan:8}; v.aktoren.push(a); neu++; }
    const i=VA_BU.indexOf(c); if(i>=a.kan) a.kan=VA_KAN.find(n=>n>i)||24; s.vp.ak={a:a.id,k:c}; delete s.vp.akt; });
  return neu; }

document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="va"]'); if(!b||(nav.v!=="vplan"&&!b.closest("#dlg"))) return;
  const a=b.dataset.act; if(!/^va[A-Z]/.test(a)) return; e.stopPropagation(); e.preventDefault(); const v=b.dataset.v;
  if(a==="vaNeu"){ VA_DLG=null; vaDlg(null,v||null); return; }
  if(a==="vaAuf"){ VA_DLG=null; vaDlg(b.dataset.id); return; }
  if(a==="vaKan"){ const F=formVals(); VA_DLG.kan=+v; const id=VA_DLG.id, fuer=VA_DLG.fuer; vaDlg(id,fuer);
    setTimeout(()=>{ ["vaBmk","vaBez","vaTyp"].forEach(n=>{ const el=document.getElementById("f_"+n); if(el&&F[n]!=null) el.value=F[n]; }); },0); return; }
  if(a==="vaOk") return vaOk();
  if(a==="vaPd"){ const F=formVals(); Object.assign(VA_DLG,{bmk:F.vaBmk,bez:F.vaBez,typ:F.vaTyp}); vaPdDlg(""); return; }
  if(a==="vaPdW"){ const p=pdVon(b.dataset.id); if(p){ VA_DLG.prod=p.id; VA_DLG.typ=`${p.h} ${p.nr}`; if(!VA_DLG.bez) VA_DLG.bez=p.name; if(p.kan) VA_DLG.kan=p.kan; } vaDlg(VA_DLG.id,VA_DLG.fuer); return; }
  if(a==="vaPdZur"){ vaDlg(VA_DLG.id,VA_DLG.fuer); return; }
  if(a==="vaWeg") return vaWeg();
  if(a==="vaKanal"){ if(!VP.sel) return; const [aid,c]=String(v||"").split("|"); vaSetz(VP.sel,aid||"",c||""); return; }
  if(a==="vaTab"){ const r=b.getBoundingClientRect(); vaMenue(r.left,r.bottom,b.dataset.id); return; } },true);
