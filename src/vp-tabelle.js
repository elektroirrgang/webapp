/* ===== Verteilerplan · Tabellenansicht (Max 29.11.2026, nach dem Vorbild hagercad) =====
   Alle Abgänge als Tabelle: eine Zeile je Abgang, gruppiert nach RCD. Getippt wird direkt in der Zelle,
   Tab/Enter springen weiter, Strg+D übernimmt den Wert von oben, Alt+↑/↓ schiebt die Zeile, Zeilen lassen sich am Griff ziehen.
   Ansicht: nur Zeichnung, nur Tabelle oder beides nebeneinander (VP.ans, gemerkt pro Gerät). */
/* Eingeklappte Spalten (Max 02.12.2026: „Ort einfahren, damit man mehr Überblick hat“) – gemerkt pro Gerät */
const VPT_ZU_K="irrgang_vpt_zu", VPT_FEST=["kz","bez"], VPT_BW_K="irrgang_vpt_bw";
const VPT={bw:(()=>{ try{ return JSON.parse(localStorage.getItem(VPT_BW_K)||"{}")||{}; }catch(e){ return {}; } })(),zu:(()=>{ try{ return new Set(JSON.parse(localStorage.getItem(VPT_ZU_K)||"[]")); }catch(e){ return new Set(); } })(),zeilen:new Set(),anker:null,fokus:null,ziel:null,scroll:0,zieh:null,breite:(()=>{ try{ const b=+localStorage.getItem("irrgang_vp_split"); return b>=20&&b<=80?b:46; }catch(e){ return 46; } })()};
VP.ans=(()=>{ try{ return localStorage.getItem("irrgang_vp_ans")||"plan"; }catch(e){ return "plan"; } })();
function vptAnsSetz(a){ VP.ans=a; try{ localStorage.setItem("irrgang_vp_ans",a); }catch(e){} render(); if(a!=="tabelle") setTimeout(()=>typeof vpFit==="function"&&vpFit(),30); }
IC.vptTab=IC.vptTab||"M3 3h18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v3h16V5H4zm0 5v4h4v-4H4zm6 0v4h10v-4H10zm-6 6v3h4v-3H4zm6 0v3h10v-3H10z";
IC.vptBeide=IC.vptBeide||"M3 3h18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v14h7V5H4zm9 0v14h7V5h-7zM5 7h5v2H5V7zm0 4h5v2H5v-2zm0 4h5v2H5v-2z";
IC.vptPlan=IC.vptPlan||"M3 3h18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v14h16V5H4zm3 2h2v5l-2 3h-.5L8 12V7zm5 0h2v4h3v2h-3v4h-2V7z";
IC.vptGriff=IC.vptGriff||"M9 5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm9 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM9 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm9 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM9 19a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm9 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z";
IC.vpArtAll=IC.vpArtAll||"M5 3h2v18H5zm6 0h2v18h-2zm6 0h2v18h-2z";
IC.vpArtEin=IC.vpArtEin||"M11 3h2v18h-2zM7.2 10.6l9-3.6.75 1.85-9 3.6zm0 4l9-3.6.75 1.85-9 3.6z";
const VP_ANS_OPT=[["plan","Zeichnung","vptPlan"],["tabelle","Tabelle","vptTab"],["beides","Beides","vptBeide"]];
/* Spalten: f = Feld, q = Quelle (lg Legende, sk Stromkreis), typ: text | menu | sym | ro */
const VPT_SP=[
  {f:"kz",t:"BMK",w:74,q:"lg",ph:k=>k.kz},
  {f:"schutz",t:"Absicherung",w:156,q:"lg",ph:()=>"B16"},
  {f:"pole",t:"Pole",w:52,q:"lg",im:"numeric",tip:"1 oder 3"},
  {f:"leiter",t:"Leiter",w:118,typ:"menu",tip:"N, PE und Anschlussart"},
  {f:"bez",t:"Bezeichnung",w:210,q:"lg",ph:()=>"z. B. Steckdosen Küche"},
  {f:"t2",t:"Ort",w:150,q:"sk",ph:k=>k.t2Auto||""},
  {f:"sym",t:"Verbraucher",w:170,typ:"sym"},
  {f:"gerat",t:"Gerät",w:150,typ:"kat",tip:"Gerät aus dem Katalog – klicken oder Karte aus dem Katalog auf die Zeile ziehen"},
  {f:"akt",t:"KNX-Aktor",w:110,typ:"akt",tip:"Aktor und Kanal, über den der Abgang geschaltet wird"},
  {f:"leitung",t:"Leitung",w:150,q:"sk",ph:k=>`NYM-J ${vpAdern(k)}×${vpQsEmpf(k)}`,tip:"Kurz: „3x1,5“ wird zu NYM-J 3×1,5"},
  {f:"laenge",t:"Länge m",w:78,q:"sk",im:"decimal",ph:()=>"–"},
  {f:"w",t:"Kabel-BMK",w:86,q:"sk",ph:k=>k.wAuto},
  {f:"leiste",t:"Leiste",w:68,q:"sk",ph:k=>k.leisteAuto},
  {f:"klemmen",t:"Klemmen",w:120,typ:"ro"},
  {f:"du",t:"ΔU",w:58,typ:"ro"}];
const vptEinAlle=VPT_SP.filter(c=>!c.typ||c.typ!=="ro");
const vptEinG=()=>vptEinAlle.filter(c=>!VPT.zu.has(c.f));   /* Tab/Enter springen nur durch offene Spalten */
function vptZuTog(f){ if(VPT_FEST.includes(f)) return; if(VPT.zu.has(f)) VPT.zu.delete(f); else VPT.zu.add(f); try{ localStorage.setItem(VPT_ZU_K,JSON.stringify([...VPT.zu])); }catch(e){} vptRender(); }
function vptWert(k,e,c){ if(c.f==="kz") return (e&&e.kz)||""; if(c.f==="schutz") return (e&&e.schutz)||""; if(c.f==="pole") return String((e&&+e.pole)||1); if(c.f==="bez") return (e&&e.bez)||"";
  if(c.f==="t2") return k.vp.t2||""; if(c.f==="leitung") return k.kabRoh||""; if(c.f==="laenge") return k.m!=null?String(k.m).replace(".",","):"";
  if(c.f==="w") return k.vp.w||""; if(c.f==="leiste") return k.vp.leiste||"";
  if(c.f==="klemmen") return k.intern?"Steuerung":[...(k.kl||[]).filter(Boolean),...k.funk.filter(f=>!f.startsWith("L"))].join(" · ");
  if(c.f==="du") return k.du?String(k.du).replace(".",",")+" %":""; return ""; }
/* Hinweise je Zeile: fehlende Leitung, zu wenig Adern, Querschnitt zu klein */
function vptHinweise(k){ if(typeof vpPruef==="function"&&VP.M){ if(VPT.prM!==VP.M){ VPT.prM=VP.M; VPT.pr=vpPruef(VP.M); } return VPT.pr.filter(p=>p.id===k.id&&p.lvl==="warn").map(p=>p.t); }
  if(k.intern) return []; const H=[], kb=vpKabel(k.kabRoh);
  if(!kb) H.push("Leitung fehlt");
  else { if(kb.n<vpAdern(k)) H.push(`${k.funk.join(" ")} brauchen ${vpAdern(k)} Adern, Leitung hat ${kb.n}`); const iz=vpIz(kb.qs,k.p3); if(iz&&k.In&&iz<k.In) H.push(`${kb.qs} mm² zu klein für ${k.schutz} (Iz ≈ ${String(iz).replace(".",",")} A)`); }
  return H; }
function vptView(M,darf){ const L=vtL(nav.g,nav.id), E=(L&&L.eintraege)||[], dis=darf?"":"disabled";
  let pos=0; const alleAuto=M.kreise.length&&M.kreise.every(k=>!k.vp.sym);
  const titel=c=>c.f==="sym"?`Verbraucher${alleAuto?" (auto)":""}`:c.t;
  const SP=VPT_SP.filter(c=>!VPT.zu.has(c.f));
  /* Max 02.12.2026: Spaltenbreite am Rand im Kopf ziehen wie in Excel (Doppelklick = Standard), Rechtsklick auf den Kopf = Ausblenden */
  const bw=c=>Math.round(VPT.bw[c.f]||c.w), tabB=56+30+SP.reduce((a,c)=>a+bw(c),0);
  const cols=`<colgroup><col style="width:56px">${SP.map(c=>`<col data-f="${c.f}" style="width:${bw(c)}px">`).join("")}<col style="width:30px"></colgroup>`;
  const kopf=`<tr><th class="vpt-nrk" scope="col">#</th>${SP.map(c=>`<th scope="col" data-f="${c.f}"${c.tip?` title="${esc(c.tip)}"`:""}><span class="vpt-kt">${esc(titel(c))}</span><span class="vpt-rs" data-f="${c.f}" title="Breite ziehen · Doppelklick: Standard"></span></th>`).join("")}<th class="vpt-hk" scope="col"></th></tr>`;
  const zeile=k=>{ pos++; const e=E.find(x=>x.id===k.id), H=vptHinweise(k), gew=VPT.zeilen.has(k.id)||VP.sel===k.id;
    const zellen=SP.map(c=>{ const key=`${k.id}|${c.f}`;
      if(c.typ==="ro") return `<td class="vpt-ro">${esc(vptWert(k,e,c))}</td>`;
      if(c.typ==="menu") return `<td><button type="button" class="vpt-mb" data-vtz="${esc(key)}" data-act="vptLeiter" data-id="${esc(k.id)}" ${dis} title="N, PE und Anschluss wählen">${esc(k.funk.join(" "))}${k.ans?`<small>${esc((VP_ANS.find(a=>a[0]===k.ans)||[])[1]||"")}</small>`:""}</button></td>`;
      if(c.typ==="akt") return `<td><button type="button" class="vpt-mb${k.akt?"":" leer"}" data-vtz="${esc(key)}" data-act="vaTab" data-id="${esc(k.id)}" ${dis} title="${k.p3?"KNX-Kanäle schalten einpolig":"Aktor und Kanal wählen"}">${k.akt?`<b>${esc(k.akt.bmk)}</b><span>Kanal ${esc(k.akt.kanal)}</span>`:`<span>${k.p3?"–":k.aktFehlt?"Kanal fehlt":"–"}</span>`}</button></td>`;
      if(c.typ==="kat") return `<td><button type="button" class="vpt-mb${k.gerat?"":" leer"}" data-vtz="${esc(key)}" data-act="vpkAuf" data-id="${esc(k.id)}" ${dis} title="Gerät aus dem Katalog wählen">${k.gerat?icon("vpkKat"):""}<span>${esc(k.gerat||"–")}</span></button></td>`;
      if(c.typ==="sym") return `<td><button type="button" class="vpt-mb vpt-sym" data-vtz="${esc(key)}" data-act="vptSym" data-id="${esc(k.id)}" ${dis} title="Betriebsmittel wählen"><svg viewBox="-5 -1 10 10" aria-hidden="true">${VPG.verbraucher(0,0,k.sym||"kein")}</svg><span${k.vp.sym?"":` class="auto" title="automatisch aus der Bezeichnung erkannt"`}>${esc(k.vp.sym?((VP_SYM.find(x=>x[0]===k.vp.sym)||[])[1]||""):((VP_SYM.find(x=>x[0]===k.symAuto)||[])[1]||"ohne"))}</span></button></td>`;
      const ph=c.ph?c.ph(k):""; return `<td><input class="vpt-in" data-vtz="${esc(key)}" value="${esc(vptWert(k,e,c))}"${ph?` placeholder="${esc(ph)}"`:""}${c.im?` inputmode="${c.im}"`:""} autocomplete="off" spellcheck="false" ${dis} aria-label="${esc(c.t)} ${esc(k.kz)}"></td>`; }).join("");
    return `<tr data-id="${esc(k.id)}" class="${gew?"gew":""}${k.intern?" intern":""}"><th class="vpt-nr" scope="row"><button type="button" class="vpt-griff" data-act="vptZeile" data-id="${esc(k.id)}" title="Zeile wählen · ziehen markiert mehrere · Umschalt/Strg+Klick · Rechtsklick für mehr">${pos}</button></th>${zellen}
      <td class="vpt-h">${H.length?`<span class="vpt-warn" title="${esc(H.join(" · "))}">${icon("warn")}</span>`:""}</td></tr>`; };
  const gruppen=M.gruppen.map(g=>{ const r=g.rcd, t=r?[r.kz,r.in&&`${r.in} A`,r.idn&&`${r.idn} mA`,r.typ&&`Typ ${r.typ}`].filter(Boolean).join(" · "):"ohne RCD";
    const daten=r?[r.in&&`${r.in} A`,r.idn&&`${r.idn} mA`,r.typ&&`Typ ${r.typ}`].filter(Boolean).join(" · "):"";
    return `<tr class="vpt-gk"><td colspan="${SP.length+2}"><div class="vpt-gb"><span class="vpt-gi">${icon(r?"pwVt":"vpArtAll")}</span><span class="vpt-gt"><b>${r?`RCD ${esc(r.kz)}`:"Ohne RCD"}</b><small>${[daten,r&&r.bez,`${g.kreise.length} Abgang${g.kreise.length===1?"":"e"}`,g.leisteAuto&&`Leiste ${g.leisteAuto}`].filter(Boolean).map(esc).join(" · ")}</small></span>${r?`<button type="button" class="vpt-rg${r.gerat?"":" leer"}" data-act="vpkAuf" data-art="rcd" data-id="${esc(r.id)}" ${dis} title="Gerät für diesen RCD aus dem Katalog">${icon("vpkKat")}<span>${esc(r.gerat||"Gerät wählen")}</span></button>`:""}</div></td></tr>${g.kreise.map(zeile).join("")}`; }).join("");
  const leer=!M.kreise.length?`<tr><td colspan="${SP.length+2}" class="vpt-leer">Noch keine Abgänge – unten einen anlegen.</td></tr>`:"";
  const n=M.kreise.length, offen=M.kreise.filter(k=>vptHinweise(k).length).length;
  return `<div class="vpt" id="vpt"><div class="vpt-kopf"><span class="vpt-titel"><b>${n} Abgang${n===1?"":"e"}</b><small>${M.gruppen.filter(g=>g.rcd).length} RCD · ${M.kreise.filter(k=>k.p3).length} dreipolig</small></span>
      ${offen?`<button type="button" class="vpt-offen" data-act="vpPruefAuf" title="Prüfbericht öffnen">${icon("warn")}<span>${offen} mit Warnung</span></button>`:`<span class="vpt-ok">Keine Warnungen</span>`}<span class="vpo-rsp"></span>
      <span class="vpt-msel" id="vptMsel" hidden></span>
      <button type="button" class="vpt-spb" data-act="vptSpalten" title="Spalten ein- und ausblenden">${icon("vptTab")}<span>Spalten${VPT.zu.size?` · ${VPT.zu.size} aus`:""}</span></button>
      <span class="vpt-tipp" tabindex="0" title="Tab / Enter: nächste Zelle · Umschalt+Klick, Ziehen oder Umschalt+Pfeil: Bereich markieren · Strg+Klick: einzelne Zellen dazu · tippen + Enter: Wert für alle markierten · Entf: markierte leeren · Strg+C / Strg+V: Kopieren und Einfügen (auch aus Excel) · Strg+D: Wert von oben · Alt+↑/↓: Zeile verschieben · Strg+Enter: neue Zeile · Esc: Eingabe verwerfen">${icon("info")}<span>Tastatur</span></span>
      ${darf?`<button type="button" class="vpt-plus" data-act="vptNeu">${icon("add")}<span>Abgang</span></button>`:""}${VP.ans==="tabelle"&&!VP.panel?`<button type="button" class="vpt-pz" data-act="vpPanelTog" title="Eigenschaften einblenden" data-kurz="F4">${icon("vpPanel")}</button>`:""}</div>
    <div class="vpt-wrap" id="vptWrap"><table class="vpt-t" style="width:${tabB}px">${cols}<thead>${kopf}</thead><tbody>${gruppen}${leer}</tbody></table>
    ${darf?`<button type="button" class="vpt-neu" data-act="vptNeu">${icon("add")}<span>Abgang hinzufügen</span></button>`:""}</div></div>`; }

/* ---- Speichern ---- */
function vptSetz(id,f,v,mitRender=true){ if(!vpDarf()) return; v=String(v??"").trim();
  if(["kz","schutz","pole","bez"].includes(f)){ const L=vtL(nav.g,nav.id); if(!L) return; const e=(L.eintraege||[]).find(x=>x.id===id); if(!e) return;
    if(f==="pole"){ const n=parseInt(v,10); if(![1,2,3,4].includes(n)){ toast("Pole: 1 oder 3"); if(mitRender) vptRender(); return; } e.pole=n; }
    else e[f]=v;
    vtSchreiben(L); }
  else { const g=vtGeb(nav.g), s=g&&g.stromkreise.find(x=>x.id===id); if(!s) return;
    if(f==="leitung"){ const m=v.match(/^(\d+)\s*[x×*]\s*(\d+(?:[.,]\d+)?)$/i); if(m) v=`NYM-J ${m[1]}×${m[2].replace(".",",")}`; else v=v.replace(/(\d)\s*[x*]\s*(\d)/i,"$1×$2"); if(v) s.leitung=v; else delete s.leitung; }
    else if(f==="laenge"){ const n=parseFloat(v.replace(",",".")); if(n>=0) s.laenge=n; else delete s.laenge; }
    else { s.vp=s.vp||{}; if(v) s.vp[f]=v; else delete s.vp[f]; if(!Object.keys(s.vp).length) delete s.vp; }
    ecGebSpeichern(g); }
  if(mitRender) vptRender(); }
/* Neu zeichnen, Fokus und Scrollstand der Tabelle behalten */
function vptRender(){ const a=document.activeElement; if(a&&a.dataset&&a.dataset.vtz&&!VPT.ziel) VPT.ziel=a.dataset.vtz; const w=document.getElementById("vptWrap"); if(w) VPT.scroll=w.scrollTop; render(); }
function vptFokus(key){ const el=document.querySelector(`#vpt [data-vtz="${CSS.escape(key)}"]`); if(!el) return false; el.focus({preventScroll:false}); if(el.select) el.select(); return true; }
function vptMount(){ const w=document.getElementById("vptWrap"); if(!w) return; if(VPT.scroll) w.scrollTop=VPT.scroll; if(VPT.cells&&VPT.cells.size>1) setTimeout(vptMarkZeig,0);
  if(VPT.ziel){ const z=VPT.ziel; VPT.ziel=null; vptFokus(z); } }
document.addEventListener("scroll",e=>{ if(e.target&&e.target.id==="vptWrap") VPT.scroll=e.target.scrollTop; },true);
document.addEventListener("change",e=>{ const el=e.target; if(!el||!el.classList||!el.classList.contains("vpt-in")) return; const [id,f]=el.dataset.vtz.split("|");
  if(VPT.cells&&VPT.cells.size>1&&VPT.cells.has(el.dataset.vtz)){ const n=vptAlleSetz(f,el.value,id); toast(`${n} Zellen geändert`); } else vptSetz(id,f,el.value,false); setTimeout(vptRender,0); });
/* Nachbarzelle bestimmen: dr = Zeilen (±1), dc = Spalten (±1, springt am Zeilenende in die nächste Zeile) */
function vptNachbar(key,dr,dc){ const [id,f]=key.split("|"), K=(VP.M&&VP.M.kreise)||[], i=K.findIndex(k=>k.id===id), cols=vptEinG().map(c=>c.f); let r=i, c=cols.indexOf(f);
  if(dr){ r=i+dr; if(r<0||r>=K.length) return null; }
  if(dc){ c+=dc; if(c>=cols.length){ c=0; r++; } if(c<0){ c=cols.length-1; r--; } if(r<0||r>=K.length) return null; }
  return `${K[r].id}|${cols[c]}`; }
function vptGeh(el,ziel){ if(!ziel) return; VPT.ziel=ziel; const vorher=el.value; el.blur(); setTimeout(()=>{ if(VPT.ziel) { const z=VPT.ziel; VPT.ziel=null; vptFokus(z); } },0); }
document.addEventListener("keydown",e=>{ const el=e.target; if(!el||!el.dataset||!el.dataset.vtz||nav.v!=="vplan") return; const key=el.dataset.vtz, strg=e.ctrlKey||e.metaKey, ist=el.tagName==="INPUT";
  if(e.key==="Tab"){ e.preventDefault(); vptGeh(el,vptNachbar(key,0,e.shiftKey?-1:1)); return; }
  if(e.key==="Enter"&&strg){ e.preventDefault(); const [id]=key.split("|"); el.blur(); setTimeout(()=>vptNeu(id),0); return; }
  if(e.key==="Enter"&&ist){ e.preventDefault(); vptGeh(el,vptNachbar(key,e.shiftKey?-1:1,0)||key); return; }
  if((e.key==="ArrowDown"||e.key==="ArrowUp")&&e.altKey){ e.preventDefault(); const [id]=key.split("|"); VPT.ziel=key; el.blur(); setTimeout(()=>vpAbgSchieb(id,e.key==="ArrowDown"?1:-1),0); return; }
  if((e.key==="ArrowDown"||e.key==="ArrowUp")&&!e.shiftKey){ e.preventDefault(); const z=vptNachbar(key,e.key==="ArrowDown"?1:-1,0); if(z) vptGeh(el,z); return; }
  if(ist&&(e.key==="ArrowRight"&&el.selectionStart===el.value.length&&el.selectionEnd===el.value.length||e.key==="ArrowLeft"&&el.selectionStart===0&&el.selectionEnd===0)){ const z=vptNachbar(key,0,e.key==="ArrowRight"?1:-1); if(z){ e.preventDefault(); vptGeh(el,z); } return; }
  if(strg&&(e.key==="d"||e.key==="D")){ e.preventDefault(); const [id,f]=key.split("|"), K=VP.M.kreise, i=K.findIndex(k=>k.id===id); if(i<1) return; const k0=K[i-1], L=vtL(nav.g,nav.id), e0=(L.eintraege||[]).find(x=>x.id===k0.id), c=VPT_SP.find(x=>x.f===f);
    if(f==="leiter"){ ["n","pe","ans"].forEach(x=>vptSetz(id,x,k0.vp[x]||"",false)); VPT.ziel=key; vptRender(); return; }
    if(f==="sym"){ vptSetz(id,"sym",k0.vp.sym||"",false); VPT.ziel=key; vptRender(); return; }
    if(ist&&c){ el.value=vptWert(k0,e0,c); VPT.ziel=key; vptSetz(id,f,el.value,false); vptRender(); } return; }
  if(e.key==="Escape"&&ist){ e.preventDefault(); e.stopPropagation(); const [id,f]=key.split("|"), k=VP.M.kreise.find(x=>x.id===id), L=vtL(nav.g,nav.id), e0=k&&(L.eintraege||[]).find(x=>x.id===id), c=VPT_SP.find(x=>x.f===f); if(k&&c) el.value=vptWert(k,e0,c); el.select(); } },true);
/* Klick in eine noch nicht aktive Zelle markiert den Inhalt (wie in Excel: einfach lostippen ersetzt); ein zweiter Klick setzt den Cursor */
document.addEventListener("pointerdown",e=>{ const el=e.target; if(!el||!el.classList||!el.classList.contains("vpt-in")||el.disabled||document.activeElement===el||e.button!==0) return; e.preventDefault(); el.focus(); el.select(); },true);
/* Zeile gewählt → im Plan markieren (bei „Beides“ sichtbar), Eigenschaften zeigen */
document.addEventListener("focusin",e=>{ const el=e.target; if(!el||!el.dataset||!el.dataset.vtz||nav.v!=="vplan") return; const [id]=el.dataset.vtz.split("|");
  document.querySelectorAll("#vpt tr.gew").forEach(t=>{ if(t.dataset.id!==id&&!VPT.zeilen.has(t.dataset.id)) t.classList.remove("gew"); }); el.closest("tr")?.classList.add("gew");
  /* Spalte der aktiven Zelle im Kopf hervorheben (wie Excel) */
  const f=el.dataset.vtz.split("|")[1], ix=VPT_SP.findIndex(c=>c.f===f); document.querySelectorAll("#vpt thead th.akt").forEach(t=>t.classList.remove("akt")); if(ix>=0) document.querySelectorAll("#vpt thead th")[ix+1]?.classList.add("akt");
  if(VP.sel!==id){ VP.sel=id; VP.msel.clear(); if(VP.ans==="beides"||VP.panel){ clearTimeout(VPT.t); VPT.t=setTimeout(()=>{ if(document.activeElement===el){ VP.zeigen=id; const S=VP.S||[], j=S.findIndex(y=>y.art==="hs"&&y.svg.includes(`data-vpk="${id}"`)); if(j>=0) nav.b=j; vptRender(); } },250); } } });
function vptNeu(nachId){ if(!vpDarf()) return; const K=(VP.M&&VP.M.kreise)||[], id=nachId||(K.length?K[K.length-1].id:null);
  const L=vtL(nav.g,nav.id); if(!L) return; const E=L.eintraege=L.eintraege||[], i=id?E.findIndex(x=>x.id===id):-1, e0=E[i];
  const n={id:uid(),art:"sk",kz:"",bez:"",schutz:e0&&e0.art==="sk"?String(e0.schutz||"B16").replace(/\s*3-polig$/i,""):"B16",pole:1};
  if(i<0) E.push(n); else E.splice(i+1,0,n); vtSchreiben(L); VP.sel=n.id; VPT.ziel=`${n.id}|bez`; vptRender(); }
function vptMenue(x,y,id){ const K=VP.M.kreise, i=K.findIndex(k=>k.id===id), k=K[i], darf=vpDarf(), viele=VPT.zeilen.size>1&&VPT.zeilen.has(id);
  const sel=viele?[...VPT.zeilen]:[id], vq=VPT.vorlage&&K.find(x=>x.id===VPT.vorlage), anker=VPT.anker&&VPT.zeilen.has(VPT.anker)?VPT.anker:sel[0], ak=K.find(x=>x.id===anker);
  kontextMenu(x,y,[viele&&darf&&ak&&{t:`Wie ${ak.kz} übernehmen …`,ic:"vptTab",fn:()=>vptUebDlg(anker,sel)},
    !viele&&{t:"Eigenschaften kopieren",ic:"doc",fn:()=>{ VPT.vorlage=id; toast(`${k?k.kz:"Zeile"} gemerkt – Zielzeilen markieren, Rechtsklick → Eigenschaften einfügen`); }},
    darf&&vq&&!(sel.length===1&&sel[0]===vq.id)&&{t:`Eigenschaften von ${vq.kz} einfügen …`,ic:"doc",fn:()=>vptUebDlg(vq.id,sel)},"-",
    darf&&{t:"Zeile darunter einfügen",ic:"add",kurz:"Strg+Enter",fn:()=>vptNeu(id)},darf&&{t:"Zeile darüber einfügen",ic:"add",fn:()=>vpAbgNeu(id,false)},"-",
    darf&&{t:"Nach oben",ic:"chev",kurz:"Alt+↑",fn:()=>vpAbgSchieb(id,-1)},darf&&{t:"Nach unten",ic:"chev",kurz:"Alt+↓",fn:()=>vpAbgSchieb(id,1)},"-",
    {t:"In der Zeichnung zeigen",ic:"vptPlan",fn:()=>{ VP.sel=id; VP.zeigen=id; const S=VP.S||[], j=S.findIndex(y=>y.art==="hs"&&y.svg.includes(`data-vpk="${id}"`)); if(j>=0) nav.b=j; if(VP.ans==="tabelle") vptAnsSetz("beides"); else render(); }},
    darf&&"-",darf&&{t:viele?`${VPT.zeilen.size} Abgänge löschen`:`${k?k.kz:"Abgang"} löschen`,ic:"vpwLoeschen",gefahr:true,kurz:"Entf",fn:()=>viele?vptWegDlg([...VPT.zeilen]):vpAbgWegDlg(id)}]); }
let VPT_WEG=null;
function vptWegDlg(ids){ VPT_WEG=ids; dialog(`${ids.length} Abgänge löschen?`,`<p style="margin:0 4px">Die Abgänge verschwinden aus dem Plan und aus der Legende – mit Leitung, Länge und Klemmen. Strg+Z holt sie zurück, solange der Plan offen ist.</p>`,
  `<button class="btn-filled danger" data-act="vptWegOk">Löschen</button><span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button>`); }
document.addEventListener("click",e=>{ if(nav.v!=="vplan") return; const b=e.target.closest&&e.target.closest('[data-act^="vpt"],[data-act="vpArt"]'); if(!b) return; const a=b.dataset.act; e.stopPropagation(); e.preventDefault();
  if(a==="vptAns") return vptAnsSetz(b.dataset.v);
  if(a==="vpArt") return vpSetzPlan("art",b.dataset.v);
  if(a==="vptNeu") return vptNeu(null);
  if(a==="vptSpalten"){ const r=b.getBoundingClientRect(); return kontextMenu(r.left,r.bottom+4,[{t:"Alle Spalten zeigen",ic:"vptTab",fn:()=>{ VPT.zu.clear(); try{ localStorage.setItem(VPT_ZU_K,"[]"); }catch(e){} vptRender(); }},"-",...VPT_SP.filter(c=>!VPT_FEST.includes(c.f)).map(c=>({t:c.t,an:!VPT.zu.has(c.f),fn:()=>vptZuTog(c.f)}))]); }
  if(a==="vptWegOk"){ const ids=VPT_WEG||[]; VPT_WEG=null; closeOverlays(); vpLeg(E=>{ ids.forEach(id=>{ const i=E.findIndex(x=>x.id===id); if(i>=0) E.splice(i,1); }); }); VPT.zeilen.clear(); VP.sel=null; render(); toast(`${ids.length} Abgänge gelöscht – Strg+Z holt sie zurück`); return; }
  const id=b.dataset.id, r=b.getBoundingClientRect();
  if(a==="vptLeiter"){ const k=VP.M.kreise.find(x=>x.id===id); if(!k) return; const hatN=k.funk.includes("N"), hatPE=k.funk.includes("PE"), key=`${id}|leiter`, ids=VPT.cells.size>1&&VPT.cells.has(key)?[...VPT.cells].filter(x=>x.endsWith("|leiter")).map(x=>x.split("|")[0]):[id], s=(f,v)=>()=>{ VPT.ziel=key; ids.forEach(i=>vptSetz(i,f,v,false)); vptRender(); if(ids.length>1) toast(`${ids.length} Abgänge geändert`); };
    kontextMenu(r.left,r.bottom,[{t:hatN?"Ohne N":"Mit N",ic:"vpKlemme",fn:s("n",hatN?"0":"1")},{t:hatPE?"Ohne PE":"Mit PE",ic:"vpKlemme",fn:s("pe",hatPE?"0":"")},"-",
      ...VP_ANS.map(([v,t])=>({t:"Anschluss: "+t,ic:"vpKlemme",an:(k.ans||"")===v,fn:s("ans",v)}))]); return; }
  if(a==="vptSym"){ const k=VP.M.kreise.find(x=>x.id===id); if(!k) return; vpSymKatMenue(r.left,r.bottom,{akt:k.vp.sym||"",auto:k.symAuto,mitAuto:true,wahl:v=>{ const key=`${id}|sym`, ids=VPT.cells.size>1&&VPT.cells.has(key)?[...VPT.cells].filter(x=>x.endsWith("|sym")).map(x=>x.split("|")[0]):[id]; VPT.ziel=key; ids.forEach(i=>vptSetz(i,"sym",v,false)); vptRender(); if(ids.length>1) toast(`${ids.length} Abgänge geändert`); }}); return; }
  if(a==="vptZeile"){ if(VPT.zieh&&VPT.zieh.bewegt) return; const K=VP.M.kreise.map(k=>k.id);
    if(e.shiftKey&&VPT.anker){ const i0=K.indexOf(VPT.anker), i1=K.indexOf(id); VPT.zeilen=new Set(K.slice(Math.min(i0,i1),Math.max(i0,i1)+1)); }
    else if(e.ctrlKey||e.metaKey){ if(VPT.zeilen.has(id)) VPT.zeilen.delete(id); else VPT.zeilen.add(id); VPT.anker=id; }
    else { VPT.zeilen=new Set([id]); VPT.anker=id; }
    VP.sel=VPT.zeilen.size===1?[...VPT.zeilen][0]:null; VP.msel=VPT.zeilen.size>1?new Set(VPT.zeilen):new Set(); VPT.ziel=`${id}|griff`; vptRender(); setTimeout(()=>document.querySelector(`#vpt .vpt-griff[data-id="${CSS.escape(id)}"]`)?.focus(),0); return; } },true);
/* Rechtsklick auf eine Zeile */
document.addEventListener("contextmenu",e=>{ if(nav.v!=="vplan") return; const tr=e.target.closest&&e.target.closest("#vpt tr[data-id]"); if(!tr) return; if(e.target.matches("input")&&e.target.selectionStart!==e.target.selectionEnd) return; e.preventDefault(); vptMenue(e.clientX,e.clientY,tr.dataset.id); });
/* Entf auf gewählten Zeilen (Fokus am Griff) */
document.addEventListener("keydown",e=>{ const b=e.target; if(!b||!b.classList||!b.classList.contains("vpt-griff")||nav.v!=="vplan") return;
  if((e.key==="Delete"||e.key==="Backspace")&&vpDarf()){ e.preventDefault(); e.stopPropagation(); const ids=VPT.zeilen.size?[...VPT.zeilen]:[b.dataset.id]; if(ids.length>1) vptWegDlg(ids); else vpAbgWegDlg(ids[0]); }
  else if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); e.stopPropagation(); const z=e.altKey?null:vptNachbar(`${b.dataset.id}|bez`,e.key==="ArrowDown"?1:-1,0); if(e.altKey){ vpAbgSchieb(b.dataset.id,e.key==="ArrowDown"?1:-1); return; } if(z){ const id=z.split("|")[0]; document.querySelector(`#vpt .vpt-griff[data-id="${CSS.escape(id)}"]`)?.focus(); } }
  else if(e.key==="Enter"||e.key==="F2"){ e.preventDefault(); e.stopPropagation(); vptFokus(`${b.dataset.id}|bez`); } },true);
/* Zeilennummern ziehen = mehrere Zeilen markieren (Max 02.12.2026: „nicht verschieben, sondern markieren“).
   Verschieben geht über Alt+↑/↓ oder Rechtsklick → Nach oben/unten. */
document.addEventListener("pointerdown",e=>{ const g=e.target.closest&&e.target.closest("#vpt .vpt-griff"); if(!g||e.button!==0||e.shiftKey||e.ctrlKey||e.metaKey) return; VPT.zieh={id:g.dataset.id,y:e.clientY,bewegt:false}; },true);
document.addEventListener("pointermove",e=>{ const Z=VPT.zieh; if(!Z||!(e.buttons&1)) return; if(!Z.bewegt&&Math.abs(e.clientY-Z.y)<5) return; Z.bewegt=true; document.body.classList.add("vpt-markiert");
  const tr=document.elementFromPoint(e.clientX,e.clientY)?.closest?.("#vpt tr[data-id]"); if(tr){ const K=VP.M.kreise.map(k=>k.id), i0=K.indexOf(Z.id), i1=K.indexOf(tr.dataset.id);
    if(i0>=0&&i1>=0){ VPT.zeilen=new Set(K.slice(Math.min(i0,i1),Math.max(i0,i1)+1)); VPT.anker=Z.id; document.querySelectorAll("#vpt tr[data-id]").forEach(t=>t.classList.toggle("gew",VPT.zeilen.has(t.dataset.id))); } }
  const w=document.getElementById("vptWrap"); if(w){ const r=w.getBoundingClientRect(); if(e.clientY<r.top+40) w.scrollTop-=14; else if(e.clientY>r.bottom-30) w.scrollTop+=14; } });
document.addEventListener("pointerup",()=>{ const Z=VPT.zieh; if(!Z) return; document.body.classList.remove("vpt-markiert");
  if(Z.bewegt){ VP.sel=VPT.zeilen.size===1?[...VPT.zeilen][0]:null; VP.msel=VPT.zeilen.size>1?new Set(VPT.zeilen):new Set(); VPT.cells=new Set(); vptRender(); if(VPT.zeilen.size>1) toast(`${VPT.zeilen.size} Zeilen markiert – Rechtsklick für Aktionen`); }
  setTimeout(()=>{ VPT.zieh=null; },0); });

/* Spaltenbreite ziehen */
document.addEventListener("pointerdown",e=>{ const h=e.target.closest&&e.target.closest("#vpt .vpt-rs"); if(!h||e.button!==0) return; e.preventDefault(); e.stopPropagation(); const f=h.dataset.f, col=document.querySelector(`#vpt col[data-f="${CSS.escape(f)}"]`), tab=document.querySelector("#vpt .vpt-t"); if(!col||!tab) return;
  const x0=e.clientX, w0=col.getBoundingClientRect().width||parseFloat(col.style.width), t0=tab.getBoundingClientRect().width; h.setPointerCapture?.(e.pointerId); document.body.classList.add("vpt-teilt"); h.classList.add("zieht");
  const mv=ev=>{ const w=Math.max(40,Math.min(600,w0+ev.clientX-x0)); col.style.width=w+"px"; tab.style.width=(t0+w-w0)+"px"; VPT.bw[f]=Math.round(w); };
  const up=()=>{ removeEventListener("pointermove",mv); removeEventListener("pointerup",up); document.body.classList.remove("vpt-teilt"); h.classList.remove("zieht"); try{ localStorage.setItem(VPT_BW_K,JSON.stringify(VPT.bw)); }catch(x){} };
  addEventListener("pointermove",mv); addEventListener("pointerup",up); },true);
document.addEventListener("dblclick",e=>{ const h=e.target.closest&&e.target.closest("#vpt .vpt-rs"); if(!h) return; e.preventDefault(); delete VPT.bw[h.dataset.f]; try{ localStorage.setItem(VPT_BW_K,JSON.stringify(VPT.bw)); }catch(x){} vptRender(); },true);
/* Rechtsklick auf den Spaltenkopf */
document.addEventListener("contextmenu",e=>{ if(nav.v!=="vplan") return; const th=e.target.closest&&e.target.closest("#vpt thead th[data-f]"); if(!th) return; e.preventDefault(); const f=th.dataset.f, c=VPT_SP.find(x=>x.f===f);
  kontextMenu(e.clientX,e.clientY,[!VPT_FEST.includes(f)&&{t:`„${c?c.t:f}“ ausblenden`,ic:"vptTab",fn:()=>vptZuTog(f)},{t:"Breite zurücksetzen",ic:"vptTab",fn:()=>{ delete VPT.bw[f]; try{ localStorage.setItem(VPT_BW_K,JSON.stringify(VPT.bw)); }catch(x){} vptRender(); }},
    {t:"Ganze Spalte markieren",ic:"vptTab",fn:()=>{ const K=VP.M.kreise; if(!K.length) return; VPT.anz=`${K[0].id}|${f}`; VPT.cells=new Set(K.map(k=>`${k.id}|${f}`)); vptMarkZeig(); document.querySelector(`#vpt [data-vtz="${CSS.escape(VPT.anz)}"]`)?.focus(); }},
    VPT.zu.size&&"-",VPT.zu.size&&{t:"Alle Spalten zeigen",ic:"vptTab",fn:()=>{ VPT.zu.clear(); try{ localStorage.setItem(VPT_ZU_K,"[]"); }catch(x){} vptRender(); }}].filter(Boolean)); },true);

/* Aufteilung Tabelle | Zeichnung: Teiler ziehen (Maus, Stift, Finger), Pfeiltasten, Doppelklick setzt zurück */
function vptBreiteSetz(b,fertig){ VPT.breite=Math.max(20,Math.min(80,b)); const sp=document.querySelector(".vpt-split"); if(sp) sp.style.setProperty("--vpt-b",VPT.breite+"%");
  if(fertig){ try{ localStorage.setItem("irrgang_vp_split",String(Math.round(VPT.breite*10)/10)); }catch(e){} if(typeof vpFit==="function") vpFit(); } }
document.addEventListener("pointerdown",e=>{ const t=e.target.closest&&e.target.closest(".vpt-teiler"); if(!t||e.button!==0) return; e.preventDefault(); e.stopPropagation(); t.setPointerCapture?.(e.pointerId); t.classList.add("zieht"); document.body.classList.add("vpt-teilt");
  const sp=t.parentElement.getBoundingClientRect(); const mv=ev=>{ vptBreiteSetz((ev.clientX-sp.left)/sp.width*100); if(typeof vpFit==="function") vpFit(); };
  const up=()=>{ t.classList.remove("zieht"); document.body.classList.remove("vpt-teilt"); removeEventListener("pointermove",mv); removeEventListener("pointerup",up); removeEventListener("pointercancel",up); vptBreiteSetz(VPT.breite,true); };
  addEventListener("pointermove",mv); addEventListener("pointerup",up); addEventListener("pointercancel",up); },true);
document.addEventListener("dblclick",e=>{ if(e.target.closest&&e.target.closest(".vpt-teiler")){ e.preventDefault(); vptBreiteSetz(46,true); } },true);
document.addEventListener("keydown",e=>{ const t=e.target; if(!t||!t.classList||!t.classList.contains("vpt-teiler")) return; const d=e.key==="ArrowLeft"?-2:e.key==="ArrowRight"?2:0; if(!d&&e.key!=="Home") return; e.preventDefault(); e.stopPropagation(); vptBreiteSetz(e.key==="Home"?46:VPT.breite+(e.shiftKey?d*3:d),true); t.setAttribute("aria-valuenow",String(Math.round(VPT.breite))); },true);


/* ===== Mehrfachauswahl wie Excel (Max 02.12.2026: „mehrere Automaten gleichzeitig anwählen“) =====
   Umschalt+Klick / Ziehen / Umschalt+Pfeil markiert einen Bereich, Strg+Klick einzelne Zellen dazu.
   Getippter Wert + Enter gilt für alle markierten Zellen, Auswahl in Menüzellen (Leiter, Verbraucher) ebenso.
   Entf leert alle markierten Textzellen. Strg+C kopiert den Bereich als Tabelle, Strg+V fügt aus Excel ein. */
VPT.cells=new Set(); VPT.anz=null;
const vptSpS=()=>VPT_SP.filter(c=>!VPT.zu.has(c.f)&&c.typ!=="ro").map(c=>c.f);
const vptPos=key=>{ const [id,f]=key.split("|"), K=(VP.M&&VP.M.kreise)||[]; return [K.findIndex(k=>k.id===id),vptSpS().indexOf(f)]; };
function vptBereich(a,b){ const K=(VP.M&&VP.M.kreise)||[], C=vptSpS(), [r0,c0]=vptPos(a), [r1,c1]=vptPos(b), S=new Set(); if(r0<0||r1<0||c0<0||c1<0) return S;
  for(let r=Math.min(r0,r1);r<=Math.max(r0,r1);r++) for(let c=Math.min(c0,c1);c<=Math.max(c0,c1);c++) S.add(`${K[r].id}|${C[c]}`); return S; }
function vptMarkZeig(){ document.querySelectorAll("#vpt .msel").forEach(t=>t.classList.remove("msel","m-o","m-u","m-l","m-r"));
  const n=VPT.cells.size, chip=document.getElementById("vptMsel");
  if(n>1) VPT.cells.forEach(k=>{ const el=document.querySelector(`#vpt [data-vtz="${CSS.escape(k)}"]`), td=el&&el.closest("td"); if(!td) return; td.classList.add("msel");
    const [id,f]=k.split("|"), [r,c]=vptPos(k), K=VP.M.kreise, C=vptSpS(), hat=(rr,cc)=>rr>=0&&rr<K.length&&cc>=0&&cc<C.length&&VPT.cells.has(`${K[rr].id}|${C[cc]}`);
    if(!hat(r-1,c)) td.classList.add("m-o"); if(!hat(r+1,c)) td.classList.add("m-u"); if(!hat(r,c-1)) td.classList.add("m-l"); if(!hat(r,c+1)) td.classList.add("m-r"); });
  if(chip){ chip.hidden=n<2; chip.textContent=n>1?`${n} Zellen markiert – tippen ändert alle`:""; } }
function vptAlleSetz(f0,wert,quelle){ const ids=[...VPT.cells].filter(k=>k.endsWith("|"+f0)).map(k=>k.split("|")[0]); if(quelle&&!ids.includes(quelle)) ids.push(quelle);
  ids.forEach(id=>vptSetz(id,f0,wert,false)); return ids.length; }
/* Klick, Umschalt+Klick, Strg+Klick, Ziehen */
document.addEventListener("pointerdown",e=>{ if(nav.v!=="vplan"||e.button!==0) return; const el=e.target.closest&&e.target.closest("#vpt [data-vtz]"); if(!el||el.classList.contains("vpt-griff")) return; const key=el.dataset.vtz;
  if(e.shiftKey&&VPT.anz){ e.preventDefault(); VPT.cells=vptBereich(VPT.anz,key); vptMarkZeig(); el.focus(); if(el.select) el.select(); return; }
  if(e.ctrlKey||e.metaKey){ e.preventDefault(); if(!VPT.cells.size&&VPT.anz) VPT.cells.add(VPT.anz); if(VPT.cells.has(key)) VPT.cells.delete(key); else VPT.cells.add(key); VPT.anz=key; vptMarkZeig(); el.focus(); if(el.select) el.select(); return; }
  /* Max 02.12.2026: Klick auf eine Zelle IN der Markierung (z. B. „Gerät“ zum Öffnen des Katalogs) hebt sie nicht auf */
  if(VPT.cells.size>1&&VPT.cells.has(key)){ VPT.ziehZ=null; return; }
  VPT.anz=key; VPT.cells=new Set([key]); if(VPT.zeilen.size){ VPT.zeilen.clear(); VP.msel=new Set(); document.querySelectorAll("#vpt tr.gew").forEach(t=>t.classList.remove("gew")); } vptMarkZeig(); VPT.ziehZ={start:key,akt:key};   /* Zellklick hebt eine Zeilenmarkierung auf */
},true);
document.addEventListener("pointermove",e=>{ const Z=VPT.ziehZ; if(!Z||!(e.buttons&1)) return; const el=document.elementFromPoint(e.clientX,e.clientY)?.closest?.("#vpt [data-vtz]"); if(!el||el.dataset.vtz===Z.akt||el.classList.contains("vpt-griff")) return;
  Z.akt=el.dataset.vtz; VPT.cells=vptBereich(Z.start,Z.akt); vptMarkZeig(); document.activeElement?.blur?.(); document.body.classList.add("vpt-markiert"); });
addEventListener("pointerup",()=>{ if(VPT.ziehZ){ const Z=VPT.ziehZ; VPT.ziehZ=null; document.body.classList.remove("vpt-markiert"); if(Z.akt!==Z.start){ const el=document.querySelector(`#vpt [data-vtz="${CSS.escape(Z.start)}"]`); if(el){ el.focus(); if(el.select) el.select(); } } } });
/* Tastatur: Umschalt+Pfeil erweitert, Entf leert, Strg+C/V */
document.addEventListener("keydown",e=>{ const el=e.target; if(!el||!el.dataset||!el.dataset.vtz||nav.v!=="vplan"||el.classList.contains("vpt-griff")) return; const key=el.dataset.vtz, ist=el.tagName==="INPUT";
  if(e.shiftKey&&!e.altKey&&/^Arrow(Up|Down)$/.test(e.key)||e.shiftKey&&!e.altKey&&/^Arrow(Left|Right)$/.test(e.key)&&(!ist||el.selectionStart===0&&el.selectionEnd===el.value.length)){
    e.preventDefault(); e.stopImmediatePropagation(); if(!VPT.anz) VPT.anz=key; const [dr,dc]={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
    const ende=VPT.ende||key, [r,c]=vptPos(ende), K=VP.M.kreise, C=vptSpS(), rr=Math.max(0,Math.min(K.length-1,r+dr)), cc=Math.max(0,Math.min(C.length-1,c+dc)); VPT.ende=`${K[rr].id}|${C[cc]}`;
    VPT.cells=vptBereich(VPT.anz,VPT.ende); vptMarkZeig(); return; }
  if((e.key==="Delete"||e.key==="Backspace")&&VPT.cells.size>1&&VPT.cells.has(key)&&(!ist||el.selectionStart===0&&el.selectionEnd===el.value.length)){
    e.preventDefault(); e.stopImmediatePropagation(); if(!vpDarf()) return; const T=new Set(vptEinG().filter(c=>!c.typ).map(c=>c.f)); let n=0;
    VPT.cells.forEach(k=>{ const [id,f]=k.split("|"); if(T.has(f)&&f!=="kz"){ vptSetz(id,f,"",false); n++; } }); VPT.ziel=key; vptRender(); toast(`${n} Zellen geleert`); return; }
  },true);
function vptZText(k,e0,c){ if(!c) return ""; if(c.f==="leiter") return k.funk.join(" "); if(c.f==="sym") return (VP_SYM.find(x=>x[0]===(k.vp.sym||k.symAuto))||[])[1]||""; if(c.f==="gerat") return k.gerat||""; if(c.f==="akt") return k.akt?`${k.akt.bmk} ${k.akt.kanal}`:""; return vptWert(k,e0,c); }

/* Rechtsklick auf markierte Zellen: Aktionen für alle, inkl. „nach unten ausfüllen“ mit Hochzählen (Büro 1, Büro 2 …) */
function vptHoch(t,n){ const m=String(t).match(/^(.*?)(\d+)(\D*)$/); if(!m) return t; const z=String(+m[2]+n).padStart(m[2].length,"0"); return m[1]+z+m[3]; }
function vptAusfuellen(zaehl){ if(!vpDarf()) return; const K=VP.M.kreise, L=vtL(nav.g,nav.id), E=(L&&L.eintraege)||[], T=new Set(vptEinG().filter(c=>!c.typ).map(c=>c.f)), nach={};
  [...VPT.cells].map(k=>[k,...vptPos(k)]).sort((a,b)=>a[1]-b[1]).forEach(([k,r])=>{ const f=k.split("|")[1]; (nach[f]=nach[f]||[]).push(K[r]); });
  let n=0; const g=vtGeb(nav.g), kop=o=>o==null?o:JSON.parse(JSON.stringify(o));
  Object.entries(nach).forEach(([f,R])=>{ if(R.length<2) return; const q=R[0];
    /* Gerät (Katalog): Bild, TE, Produkt, Absicherung und Pole wie in der obersten Zeile */
    if(f==="gerat"){ const e0=E.find(x=>x.id===q.id); if(!e0) return; R.slice(1).forEach(k=>{ const e=E.find(x=>x.id===k.id); if(!e||e.art!==e0.art) return; ["katalog","te","prod"].forEach(x=>{ if(e0[x]!=null) e[x]=kop(e0[x]); else delete e[x]; }); if(e0.katalog){ e.schutz=e0.schutz; e.pole=e0.pole; } n++; }); if(L) vtSchreiben(L); return; }
    if(f==="sym"||f==="leiter"){ const sq=g&&g.stromkreise.find(x=>x.id===q.id), qv=(sq&&sq.vp)||{}, F=f==="sym"?["sym"]:["n","pe","ans"];
      R.slice(1).forEach(k=>{ const s0=g&&g.stromkreise.find(x=>x.id===k.id); if(!s0) return; s0.vp=s0.vp||{}; F.forEach(x=>{ if(qv[x]!=null&&qv[x]!=="") s0.vp[x]=qv[x]; else delete s0.vp[x]; }); n++; }); if(g) ecGebSpeichern(g); return; }
    if(!T.has(f)) return; const c=VPT_SP.find(x=>x.f===f), v0=vptWert(q,E.find(x=>x.id===q.id),c); R.slice(1).forEach((k,i)=>{ vptSetz(k.id,f,zaehl?vptHoch(v0,i+1):v0,false); n++; }); });
  vptRender(); toast(n?`${n} Zellen ausgefüllt`:"Diese Spalte lässt sich nicht ausfüllen"); }
let VPT_ALLE=null;
function vptAlleDlg(){ const f=[...VPT.cells][0].split("|")[1], c=VPT_SP.find(x=>x.f===f); VPT_ALLE=f;
  dialog(`${VPT.cells.size} Zellen ändern`,`<div class="fg1">${tf("vptAlleW",c?c.t:"Wert","",{form:true,ph:c&&c.ph?String(c.ph(VP.M.kreise[0])||""):""})}</div><p class="meta" style="margin:10px 4px 0">Der Wert gilt für alle markierten Zellen der Spalte „${esc(c?c.t:f)}“.</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="vptAlleOk">Übernehmen</button>`); setTimeout(()=>document.getElementById("f_vptAlleW")?.focus(),60); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="vptAlleOk"]'); if(!b) return; e.stopPropagation(); const v=formVals().vptAlleW||"", f=VPT_ALLE; closeOverlays(); if(!f) return; const n=vptAlleSetz(f,v); vptRender(); toast(`${n} Zellen geändert`); },true);
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.id==="f_vptAlleW"){ e.preventDefault(); document.querySelector('#dlg [data-act="vptAlleOk"]')?.click(); } },true);
document.addEventListener("contextmenu",e=>{ if(nav.v!=="vplan") return; const el=e.target.closest&&e.target.closest("#vpt td [data-vtz]"); if(!el||!VPT.cells||VPT.cells.size<2||!VPT.cells.has(el.dataset.vtz)) return; e.preventDefault(); e.stopImmediatePropagation();
  const n=VPT.cells.size, darf=vpDarf(), T=new Set(vptEinG().filter(c=>!c.typ).map(c=>c.f)), nurText=[...VPT.cells].every(k=>T.has(k.split("|")[1]));
  kontextMenu(e.clientX,e.clientY,[darf&&nurText&&{t:`Wert für ${n} Zellen eingeben …`,ic:"add",fn:vptAlleDlg},
    darf&&{t:"Nach unten ausfüllen – wie die oberste Zelle",ic:"chev",kurz:"Strg+D",fn:()=>vptAusfuellen(false)},darf&&nurText&&{t:"Nach unten ausfüllen und hochzählen",ic:"chev",fn:()=>vptAusfuellen(true)},
    darf&&[...VPT.cells].some(k=>k.endsWith("|gerat"))&&{t:`Gerät für ${[...VPT.cells].filter(k=>k.endsWith("|gerat")).length} Abgänge aus dem Katalog …`,ic:"vpkKat",fn:()=>{ const ids=[...VPT.cells].filter(k=>k.endsWith("|gerat")).map(k=>k.split("|")[0]); vpkAuf({art:"sk",id:ids[0],ids}); }},"-",
    {t:"Kopieren",ic:"doc",kurz:"Strg+C",fn:()=>{ el.focus(); document.dispatchEvent(new KeyboardEvent("keydown",{key:"c",ctrlKey:true,bubbles:true})); el.dispatchEvent(new KeyboardEvent("keydown",{key:"c",ctrlKey:true,bubbles:true})); }},
    darf&&{t:"Leeren",ic:"vpwLoeschen",gefahr:true,kurz:"Entf",fn:()=>{ let m=0; VPT.cells.forEach(k=>{ const [id,f]=k.split("|"); if(T.has(f)&&f!=="kz"){ vptSetz(id,f,"",false); m++; } }); vptRender(); toast(`${m} Zellen geleert`); }}].filter(Boolean)); },true);
/* Strg+D mit Bereich = nach unten ausfüllen */
document.addEventListener("keydown",e=>{ const el=e.target; if(!el||!el.dataset||!el.dataset.vtz||nav.v!=="vplan") return; if((e.ctrlKey||e.metaKey)&&(e.key==="d"||e.key==="D")&&VPT.cells&&VPT.cells.size>1&&VPT.cells.has(el.dataset.vtz)){ e.preventDefault(); e.stopImmediatePropagation(); vptAusfuellen(false); } },true);

/* ===== Zeile übertragen (Max 02.12.2026: „einen Stromkreis zusammenbauen und auf alle anderen drüber kopieren“) =====
   Rechtsklick auf eine Zeile → „Eigenschaften kopieren“; auf markierte Zeilen → „Eigenschaften einfügen …“ mit Auswahl, was übernommen wird.
   Bei mehreren markierten Zeilen auch direkt: „Wie -F1.1 übernehmen …“ (Vorlage = zuerst angeklickte Zeile). */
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

document.addEventListener("keydown",e=>{ if(e.key!=="Escape"||nav.v!=="vplan"||!VPT.cells||VPT.cells.size<2) return; if(document.querySelector("#menu:not([hidden]),#dlg:not([hidden])")) return; const el=e.target;
  if(el&&el.tagName==="INPUT"&&el.dataset&&el.dataset.vtz){ const k=el.dataset.vtz; setTimeout(()=>{ VPT.cells=new Set([k]); VPT.anz=k; vptMarkZeig(); },0); return; } VPT.cells=new Set(); vptMarkZeig(); },true);


/* ===== Kopieren / Einfügen wie in Excel (Max 02.12.2026) =====
   Strg+C kopiert eine Zelle oder den Bereich – auch Gerät, Verbraucher und Leiter (interne Ablage, dazu Text für Excel).
   Strg+V: ein Wert → in alle markierten Zellen; ein Block → ab der aktiven Zelle. Rechtsklick hat immer Kopieren / Einfügen. */
VPT.clip=null;
function vptZWert(k,f){ const L=vtL(nav.g,nav.id), E=(L&&L.eintraege)||[], e=E.find(x=>x.id===k.id), g=vtGeb(nav.g), s0=g&&g.stromkreise.find(x=>x.id===k.id), v=(s0&&s0.vp)||{}, kop=o=>o==null?o:JSON.parse(JSON.stringify(o));
  if(f==="gerat") return {f,katalog:kop(e&&e.katalog),te:e&&e.te,prod:e&&e.prod,schutz:e&&e.schutz,pole:e&&e.pole,art:e&&e.art};
  if(f==="sym") return {f,sym:v.sym||""}; if(f==="leiter") return {f,n:v.n,pe:v.pe,ans:v.ans}; if(f==="akt") return null;
  return {f,t:vptWert(k,e,VPT_SP.find(c=>c.f===f))}; }
function vptZSetz(id,f,w){ if(!w) return false; const L=vtL(nav.g,nav.id), g=vtGeb(nav.g);
  if(w.t!=null){ const T=new Set(vptEinAlle.filter(c=>!c.typ).map(c=>c.f)); if(!T.has(f)) return false; vptSetz(id,f,w.t,false); return true; }
  if(w.f!==f) return false;
  if(f==="gerat"){ const e=L&&(L.eintraege||[]).find(x=>x.id===id); if(!e||e.art!==(w.art||"sk")) return false; ["katalog","te","prod"].forEach(x=>{ if(w[x]!=null) e[x]=JSON.parse(JSON.stringify(w[x])); else delete e[x]; }); if(w.katalog){ e.schutz=w.schutz; e.pole=w.pole; } vtSchreiben(L); return true; }
  const s0=g&&g.stromkreise.find(x=>x.id===id); if(!s0) return false; s0.vp=s0.vp||{};
  (f==="sym"?["sym"]:["n","pe","ans"]).forEach(x=>{ if(w[x]!=null&&w[x]!=="") s0.vp[x]=w[x]; else delete s0.vp[x]; }); ecGebSpeichern(g); return true; }
function vptKopieren(key){ const K=VP.M.kreise, C=vptSpS(), sel=VPT.cells.size>1&&VPT.cells.has(key)?[...VPT.cells]:[key], P=sel.map(vptPos);
  const r0=Math.min(...P.map(p=>p[0])), r1=Math.max(...P.map(p=>p[0])), c0=Math.min(...P.map(p=>p[1])), c1=Math.max(...P.map(p=>p[1])), Z=[], T=[];
  for(let r=r0;r<=r1;r++){ const z=[], t=[]; for(let c=c0;c<=c1;c++){ const k=`${K[r].id}|${C[c]}`, w=sel.includes(k)?vptZWert(K[r],C[c]):null; z.push(w); t.push(w?(w.t!=null?w.t:vptZText(K[r],null,VPT_SP.find(x=>x.f===C[c]))):""); } Z.push(z); T.push(t.join("\t")); }
  const text=T.join("\n"); VPT.clip={Z,text}; navigator.clipboard?.writeText(text).catch(()=>{}); toast(sel.length>1?`${sel.length} Zellen kopiert`:"Zelle kopiert"); }
function vptEinfuegen(key,text){ if(!vpDarf()) return; const K=VP.M.kreise, C=vptSpS(); let Z=null;
  if(VPT.clip&&(text==null||text===VPT.clip.text)) Z=VPT.clip.Z; else if(text) Z=text.replace(/\r/g,"").replace(/\n$/,"").split("\n").map(z=>z.split("\t").map(t=>({t})));
  if(!Z||!Z.length) return; let n=0;
  if(Z.length===1&&Z[0].length===1&&VPT.cells.size>1&&VPT.cells.has(key)){ VPT.cells.forEach(k=>{ const [id,f]=k.split("|"); if(vptZSetz(id,f,Z[0][0])) n++; }); }
  else { const [r0,c0]=vptPos(key); Z.forEach((z,i)=>z.forEach((w,j)=>{ const r=r0+i, c=c0+j; if(r<K.length&&c<C.length&&vptZSetz(K[r].id,C[c],w)) n++; })); }
  VPT.ziel=key; vptRender(); toast(n?`${n} Zelle${n===1?"":"n"} eingefügt`:"Passt hier nicht – andere Spalte"); }
/* Tastatur: Strg+C / Strg+V auf Zellen und Knöpfen (Gerät, Verbraucher, Leiter) */
document.addEventListener("keydown",e=>{ const el=e.target; if(!el||!el.dataset||!el.dataset.vtz||nav.v!=="vplan"||!(e.ctrlKey||e.metaKey)) return; const key=el.dataset.vtz, ist=el.tagName==="INPUT";
  if(e.key==="c"||e.key==="C"){ if(ist&&VPT.cells.size<2&&el.selectionStart!==el.selectionEnd&&!(el.selectionStart===0&&el.selectionEnd===el.value.length)) return; e.preventDefault(); e.stopImmediatePropagation(); vptKopieren(key); }
  if((e.key==="v"||e.key==="V")&&!ist){ e.preventDefault(); e.stopImmediatePropagation(); navigator.clipboard?.readText().then(t=>vptEinfuegen(key,t)).catch(()=>vptEinfuegen(key,null)); } },true);
/* Einfügen in Textzellen läuft über das paste-Ereignis – interne Ablage hat Vorrang, wenn der Text gleich ist */
document.addEventListener("paste",e=>{ const el=e.target; if(!el||!el.dataset||!el.dataset.vtz||nav.v!=="vplan"||!vpDarf()) return; const t=(e.clipboardData&&e.clipboardData.getData("text/plain"))||"";
  const block=/[\t\n]/.test(t.replace(/\n$/,"")), intern=VPT.clip&&t===VPT.clip.text&&VPT.clip.Z[0][0]&&VPT.clip.Z[0][0].t==null;
  if(block||intern||VPT.cells.size>1&&VPT.cells.has(el.dataset.vtz)){ e.preventDefault(); e.stopImmediatePropagation(); vptEinfuegen(el.dataset.vtz,t); } },true);
/* Rechtsklick auf eine einzelne Zelle: Kopieren / Einfügen */
document.addEventListener("contextmenu",e=>{ if(nav.v!=="vplan") return; const el=e.target.closest&&e.target.closest("#vpt td [data-vtz]"); if(!el||(VPT.cells.size>1&&VPT.cells.has(el.dataset.vtz))) return; if(el.tagName==="INPUT"&&el.selectionStart!==el.selectionEnd&&!(el.selectionStart===0&&el.selectionEnd===el.value.length)) return;
  e.preventDefault(); e.stopImmediatePropagation(); const key=el.dataset.vtz, id=key.split("|")[0]; VPT.anz=key; VPT.cells=new Set([key]); vptMarkZeig();
  kontextMenu(e.clientX,e.clientY,[{t:"Kopieren",ic:"doc",kurz:"Strg+C",fn:()=>vptKopieren(key)},vpDarf()&&{t:"Einfügen",ic:"doc",kurz:"Strg+V",fn:()=>{ navigator.clipboard?.readText().then(t=>vptEinfuegen(key,t)).catch(()=>vptEinfuegen(key,null)); }},"-",
    {t:"Ganze Zeile …",ic:"vptTab",fn:()=>{ const r=el.getBoundingClientRect(); vptMenue(r.left,r.bottom,id); }}].filter(Boolean)); },true);

/* Markierung aufheben, sobald außerhalb der Zellen geklickt wird – RCD-Balken, Leerfläche, Eigenschaften, Kopf … (Max 02.12.2026)
   Ausnahmen: Menüs, Dialoge, Katalogfenster und Knöpfe, die mit der Markierung arbeiten */
document.addEventListener("pointerdown",e=>{ if(nav.v!=="vplan"||e.button>1) return; const t=e.target; if(!t||!t.closest) return;
  if(t.closest("#vpt td [data-vtz],#vpt .vpt-griff,#menu,#dlg,#vpk,.toast,#vpt .vpt-msel,[data-act=vptSpalten],#vpt .vpt-rs")) return;
  const hatte=(VPT.cells&&VPT.cells.size>1)||(VPT.zeilen&&VPT.zeilen.size>0); if(!hatte) return;
  VPT.cells=new Set(); VPT.zeilen=new Set(); VP.msel=new Set(); document.querySelectorAll("#vpt tr.gew").forEach(r=>{ if(r.dataset.id!==VP.sel) r.classList.remove("gew"); }); vptMarkZeig(); },true);
