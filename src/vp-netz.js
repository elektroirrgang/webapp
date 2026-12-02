/* ===== Verteilerplan · Einspeisung, Strangschema, Prüfbericht (Max 29.11.2026, Etappe 2 nach dem hagercad-Rundgang) =====
   Einspeisung am Verteiler: vplan.esp = {q:netz|vt|trafo|nea|usv, von:<Verteiler-ID>, netz, in, vor, leitung, m, ik3, ik1}.
   Ein Abgang mit Betriebsmittel „Unterverteilung“ kann einen anderen Verteiler im Gebäude speisen (vp.uv = Verteiler-ID) –
   dessen Einspeisung ergibt sich dann von selbst (von wo, über welchen Abgang, welche Leitung). Eigene Angaben gehen vor.
   Strangschema: alle Verteiler des Gebäudes als Baum, ab der Einspeisung. Prüfbericht: Liste aller Unstimmigkeiten mit Sprung zum Abgang. */
const VP_ESPQ=[["netz","Netz / Hausanschluss","Vom Hausanschluss oder Zählerschrank"],["vt","Verteiler im Gebäude","Von einem anderen Verteiler gespeist"],["trafo","Transformator","Eigene Trafostation"],["nea","Netzersatzanlage","Aggregat / Generator"],["usv","USV","Unterbrechungsfreie Stromversorgung"]];
const VP_NETZE=["TN-C-S","TN-S","TN-C","TT"];
IC.vpEsp=IC.vpEsp||"M11 2h2v6h3l-4 5-4-5h3V2zM4 15h16v2H4v-2zm2 4h12v2H6v-2z";
IC.vpPruef=IC.vpPruef||"M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17zM3 3h11v2H3V3zm0 4h7v2H3V7z";
IC.vpStrang=IC.vpStrang||"M10 2h4v4h-1v3h6v4h1v4h-4v-4h1v-2h-12v2h1v4h-4v-4h1V9h6V6h-1V2zm1 13h2v2h1v4h-4v-4h1v-2z";
/* Wer speist diesen Verteiler? Eigene Angabe, sonst ein Abgang mit vp.uv in einem anderen Verteiler */
function vpEspFinde(g,vId){ const v=g&&g.verteiler.find(x=>x.id===vId); if(!v) return null; const e0=(v.vplan&&v.vplan.esp)||{};
  const s=g.stromkreise.find(x=>x.vp&&x.vp.uv===vId&&x.vId!==vId), vonV=s&&g.verteiler.find(x=>x.id===s.vId);
  const auto=s&&vonV?{q:"vt",von:vonV.id,abg:s.id,abgKz:"",leitung:s.leitung||"",m:s.laenge!=null?String(s.laenge):"",in:(String(s.schutz||"").match(/(\d+(?:[.,]\d+)?)/)||[])[1]||""}:null;
  if(auto){ const L=typeof vtL==="function"?vtL(g.id,vonV.id):null, e=L&&(L.eintraege||[]).find(x=>x.id===s.id); auto.abgKz=e?vpKz(e.kz):""; auto.schutz=s.schutz||""; }
  const q=e0.q||(auto?"vt":"");
  const E={q,von:e0.von||(auto&&q==="vt"?auto.von:""),netz:e0.netz||"",in:e0.in||(auto&&q==="vt"?auto.in:""),vor:e0.vor||(auto&&q==="vt"&&auto.abgKz?`${auto.abgKz} ${auto.schutz}`.trim():""),
    leitung:e0.leitung||(auto&&q==="vt"?auto.leitung:""),m:e0.m||(auto&&q==="vt"?auto.m:""),ik3:e0.ik3||"",ik1:e0.ik1||"",w:e0.w||"",abg:e0.abg||"",vonTxt:e0.vonTxt||"",auto:!!auto&&q==="vt"&&(!e0.von||e0.von===auto.von)};
  E.vonName=E.von?((g.verteiler.find(x=>x.id===E.von)||{}).name||"Verteiler"):""; return E; }
function vpEspText(E){ if(!E||!E.q) return ""; const qn=(VP_ESPQ.find(x=>x[0]===E.q)||[])[1]||"";
  const von=E.q==="vt"?`von ${E.vonName||"Verteiler"}${E.vor?`, ${E.vor}`:""}`:qn+(E.vor?`, Vorsicherung ${E.vor}`:"");
  return [von,E.leitung&&`über ${E.leitung}${E.m?`, ${String(E.m).replace(".",",")} m`:""}`,E.in&&`In ${E.in} A`].filter(Boolean).join(" · "); }
/* Strangschema: Knoten = Verteiler, Kante = Einspeisung von einem anderen Verteiler */
function vpStrang(g,vAkt){ if(!g) return null; const N=g.verteiler.map(v=>{ const E=vpEspFinde(g,v.id)||{}; const n=g.stromkreise.filter(s=>s.vId===v.id).length, r=g.rcds.filter(x=>x.vId===v.id).length;
    return {id:v.id,name:v.name||"Verteiler",E,akt:v.id===vAkt,n,r}; });
  const ids=new Set(N.map(x=>x.id)); N.forEach(x=>{ x.par=x.E.q==="vt"&&ids.has(x.E.von)&&x.E.von!==x.id?x.E.von:""; });
  /* Kreise vermeiden */ N.forEach(x=>{ let p=x.par, i=0; while(p&&i++<50){ if(p===x.id){ x.par=""; break; } p=(N.find(y=>y.id===p)||{}).par; } });
  const kinder=id=>N.filter(x=>x.par===id), wurzeln=N.filter(x=>!x.par);
  return {N,kinder,wurzeln,zeigen:N.length>1||N.some(x=>x.E.q)}; }

/* ---- Einspeisungs-Assistent ---- */
let VPE=null;
function vpEspDlg(){ if(!vpDarf()) return; const g=vtGeb(nav.g), v=g&&g.verteiler.find(x=>x.id===nav.id); if(!v) return; const L=vtL(nav.g,nav.id), E=vpEspFinde(g,v.id)||{}, e0=(v.vplan&&v.vplan.esp)||{};
  VPE={q:E.q||"netz",von:E.von||"",netz:e0.netz||String((L&&L.netz)||"").match(/TN-C-S|TN-S|TN-C|TT/i)?.[0]?.toUpperCase()||"TN-C-S"};
  const andere=g.verteiler.filter(x=>x.id!==v.id);
  const chips=(act,arr,akt)=>`<div class="chips vp-chips">${arr.map(([w,t,tip])=>`<button type="button" class="chip" data-act="${act}" data-v="${esc(w)}" aria-pressed="${akt===w}"${tip?` title="${esc(tip)}"`:""}>${esc(t)}</button>`).join("")}</div>`;
  const auto=E.auto?`<p class="vpi-hinw info">${icon("info")}<span>Wird vom Abgang ${esc(E.vor||"")} in ${esc(E.vonName)} gespeist – Leitung und Absicherung kommen von dort. Eigene Werte hier gehen vor.</span></p>`:"";
  dialog("Einspeisung",`<div class="vpe">${auto}
      <div class="lbl">Woher kommt der Strom?</div>${chips("vpeQ",VP_ESPQ,VPE.q)}
      <div class="vpe-von" ${VPE.q==="vt"?"":"hidden"}><div class="lbl">Gespeist von</div>${andere.length?chips("vpeVon",andere.map(x=>[x.id,x.name||"Verteiler"]),VPE.von):`<p class="meta">Im Gebäude gibt es keinen weiteren Verteiler.</p>`}</div>
      <div class="lbl">Netzform</div>${chips("vpeNetz",VP_NETZE.map(n=>[n,n]),VPE.netz)}
      <div class="vp-2">${tf("vpeIn","Nennstrom",e0.in||"",{form:true,im:"decimal",sfx:"A",ph:E.in||"63"})}${tf("vpeVor","Vorsicherung",e0.vor||"",{form:true,ph:E.vor||"z. B. NH 63 A gG"})}</div>
      <div class="vp-2">${tf("vpeLeit","Zuleitung",e0.leitung||"",{form:true,ph:E.leitung||"NYM-J 5×10"})}${tf("vpeM","Länge",e0.m||"",{form:true,im:"decimal",sfx:"m",ph:E.m||"unbekannt"})}</div>
      <div class="vp-2">${tf("vpeIk3","Ik3 (dreipolig)",e0.ik3||"",{form:true,im:"decimal",sfx:"kA",ph:"z. B. 6"})}${tf("vpeIk1","Ik1 (einpolig)",e0.ik1||"",{form:true,im:"decimal",sfx:"kA",ph:"z. B. 1,2"})}</div>
      <p class="meta">Steht im Hauptstromlaufplan an der Sammelschiene, im Schriftfeld (Ik3, Ik1, Netzform) und im Strangschema.</p></div>`,
    `${e0.q?`<button class="btn-text danger" data-act="vpeWeg">Zurücksetzen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="vpeOk">Übernehmen</button>`); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="vpe"]'); if(!b||!VPE) return; const a=b.dataset.act; if(!/^vpe[A-Z]/.test(a)) return; e.preventDefault(); e.stopPropagation();
  const setz=(k,act)=>{ VPE[k]=b.dataset.v; document.querySelectorAll(`[data-act="${act}"]`).forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===VPE[k]))); };
  if(a==="vpeQ"){ setz("q","vpeQ"); const d=document.querySelector(".vpe-von"); if(d) d.hidden=VPE.q!=="vt"; return; }
  if(a==="vpeVon") return setz("von","vpeVon");
  if(a==="vpeNetz") return setz("netz","vpeNetz");
  const g=vtGeb(nav.g), v=g&&g.verteiler.find(x=>x.id===nav.id); if(!v) return;
  if(a==="vpeWeg"){ if(v.vplan) delete v.vplan.esp; v.updated=Date.now(); ecGebSpeichern(g); VPE=null; closeOverlays(); render(); toast("Einspeisung zurückgesetzt"); return; }
  if(a==="vpeOk"){ const F=formVals(), z=x=>String(x||"").trim().replace(/\s*(A|kA|m)$/i,""); if(VPE.q==="vt"&&!VPE.von&&g.verteiler.length>1){ toast("Bitte den speisenden Verteiler wählen"); return; }
    const esp={q:VPE.q,...(VPE.q==="vt"&&VPE.von?{von:VPE.von}:{}),netz:VPE.netz,in:z(F.vpeIn),vor:String(F.vpeVor||"").trim(),leitung:String(F.vpeLeit||"").trim(),m:z(F.vpeM),ik3:z(F.vpeIk3),ik1:z(F.vpeIk1)};
    Object.keys(esp).forEach(k=>{ if(!esp[k]) delete esp[k]; }); v.vplan=v.vplan||{}; v.vplan.esp=esp; v.updated=Date.now(); ecGebSpeichern(g);
    const L=vtL(nav.g,nav.id); if(L&&VPE.netz&&String(L.netz||"").toUpperCase()!==VPE.netz){ L.netz=VPE.netz; vtSchreiben(L); }
    VPE=null; closeOverlays(); render(); toast("Einspeisung übernommen"); return; } },true);

/* ---- Prüfbericht ---- */
function vpPruef(M){ const P=[], kzZahl={}; M.kreise.forEach(k=>{ kzZahl[k.kz]=(kzZahl[k.kz]||0)+1; });
  const g0=M.g, E=g0&&vpEspFinde(g0,M.v.id);
  if(E&&!E.q) P.push({lvl:"info",t:"Einspeisung nicht angegeben",d:"Woher der Verteiler gespeist wird, steht dann im Plan und im Strangschema",act:"vpEsp"});
  M.gruppen.forEach(gr=>{ const r=gr.rcd; if(!r) return; gr.kreise.forEach(k=>{ if(r.in&&k.In&&+k.In>+r.in) P.push({id:k.id,kz:k.kz,lvl:"warn",t:`LS ${k.In} A hinter RCD ${r.in} A`,d:"Der RCD ist kleiner als der LS dahinter"}); }); });
  M.kreise.forEach(k=>{ const kb=vpKabel(k.kabRoh), a=vpAdern(k), gr=M.gruppen.find(x=>x.id===k.gruppe);
    if(kzZahl[k.kz]>1) P.push({id:k.id,kz:k.kz,lvl:"warn",t:`BMK ${k.kz} kommt ${kzZahl[k.kz]}× vor`,d:"Jedes Betriebsmittel braucht ein eigenes Kennzeichen"});
    if(!k.In&&!k.intern) P.push({id:k.id,kz:k.kz,lvl:"warn",t:"Absicherung fehlt",d:"Charakteristik und Nennstrom eintragen, z. B. B16"});
    if(k.intern) return;
    if(k.aktFehlt) P.push({id:k.id,kz:k.kz,lvl:"warn",t:"KNX-Kanal gibt es nicht",d:"Der Aktor wurde gelöscht oder hat weniger Kanäle – Kanal neu wählen"});
    if(!kb) P.push({id:k.id,kz:k.kz,lvl:"warn",t:"Leitung fehlt",d:`Vorschlag: NYM-J ${a}×${vpQsEmpf(k)}`});
    else { if(kb.n<a) P.push({id:k.id,kz:k.kz,lvl:"warn",t:`${kb.n} Adern, gebraucht ${a}`,d:`${k.funk.join(" ")} – Leitung oder Leiter anpassen`});
      const iz=vpIz(kb.qs,k.p3); if(iz&&k.In&&iz<k.In) P.push({id:k.id,kz:k.kz,lvl:"warn",t:`${kb.qs} mm² zu klein für ${k.schutz}`,d:`Iz ≈ ${String(iz).replace(".",",")} A (Verlegeart C) – mindestens ${vpQsEmpf(k)} mm²`});
      const du=parseFloat(String(k.du||"").replace(",",".")); if(du>3) P.push({id:k.id,kz:k.kz,lvl:"warn",t:`Spannungsfall ${String(du).replace(".",",")} %`,d:"Mehr als 3 % – Querschnitt erhöhen oder Länge prüfen"}); }
    if(!String(k.bez||"").trim()||k.bez==="?") P.push({id:k.id,kz:k.kz,lvl:"info",t:"Bezeichnung fehlt",d:"Steht im Plan unter dem Abgang"});
    else if(k.teilSicher===false) P.push({id:k.id,kz:k.kz,lvl:"info",t:k.was?`„${k.was}“ geraten – Bezeichnung aufteilen`:"Bezeichnung aufteilen",d:`„${k.bez}“: Was (Verbraucher) und Wo (Ort) getrennt eintragen – so wie in hagerCAD`});
    if(k.sym==="wb"&&gr&&gr.rcd&&String(gr.rcd.typ||"").toUpperCase()!=="B") P.push({id:k.id,kz:k.kz,lvl:"info",t:"Wallbox hinter RCD Typ "+(gr.rcd.typ||"?"),d:"Typ B nötig, außer die Wallbox hat eine DC-Fehlerstromerkennung (RDC-DD 6 mA)"});
    if(k.p3&&!k.funk.includes("N")&&/^sd3$/.test(k.sym)) P.push({id:k.id,kz:k.kz,lvl:"info",t:"CEE-Dose ohne N",d:"Prüfen, ob die Dose wirklich ohne Neutralleiter angeschlossen wird"});
    if((k.sym==="uv"||k.vp.sym==="uv")&&!k.vp.uv&&g0&&g0.verteiler.length>1) P.push({id:k.id,kz:k.kz,lvl:"info",t:"Unterverteilung ohne Ziel",d:"Im Abschnitt Betriebsmittel wählen, welchen Verteiler der Abgang speist"}); });
  return P; }
function vpPruefPanel(M){ const P=vpPruef(M), w=P.filter(p=>p.lvl==="warn").length, n=P.length-w;
  const zeile=p=>`<button type="button" class="vpr-z ${p.lvl}" ${p.act?`data-act="${p.act}"`:`data-act="vprGeh" data-id="${esc(p.id)}"`}><span class="vpr-i">${icon(p.lvl==="warn"?"warn":"info")}</span><span class="vpr-t">${p.kz?`<em>${esc(p.kz)}</em>`:""}<b>${esc(p.t)}</b><small>${esc(p.d||"")}</small></span>${icon("chev")}</button>`;
  return vpPKopf("vpPruef","Prüfbericht",P.length?`${w} Warnung${w===1?"":"en"} · ${n} Hinweis${n===1?"":"e"}`:"Keine Unstimmigkeiten gefunden",`<button type="button" class="vpo-q" data-act="vprZu" title="Prüfbericht schließen">${icon("back")}</button>`)+
    `<div class="vpa-pi vpr">${P.length?P.map(zeile).join(""):`<div class="vpr-leer">${icon("vpPruef")}<b>Keine Unstimmigkeiten</b><small>Leitungen, Querschnitte, Adern, Spannungsfall, Kennzeichen und RCD sind geprüft.</small></div>`}
      <p class="vpi-klein">Geprüft: Leitung und Adern, Querschnitt gegen Absicherung (Richtwert Verlegeart C), Spannungsfall über 3 %, doppelte Kennzeichen, LS größer als RCD, Wallbox-RCD, Einspeisung.</p></div>`; }
document.addEventListener("click",e=>{ if(nav.v!=="vplan") return; const b=e.target.closest&&e.target.closest('[data-act="vpPruefAuf"],[data-act="vprGeh"],[data-act="vprZu"],[data-act="vprZur"],[data-act="vpEsp"],[data-act="vpUvZiel"]'); if(!b) return; e.preventDefault(); e.stopPropagation(); const a=b.dataset.act;
  if(a==="vpPruefAuf"){ VP.pruef=true; VP.sel=null; VP.selP=null; VP.panel=true; render(); return; }
  if(a==="vprZu"){ VP.pruef=false; VP.pruefZur=false; render(); return; }
  if(a==="vprGeh"){ VP.pruef=false; VP.pruefZur=true; vpAbgZeigen(b.dataset.id); return; }
  if(a==="vprZur"){ VP.pruef=true; VP.pruefZur=false; VP.sel=null; render(); return; }
  if(a==="vpEsp"){ vpEspDlg(); return; }
  if(a==="vpUvZiel"){ vpSetzSk("uv",b.dataset.v); return; } },true);
/* Abgang zur Unterverteilung: welcher Verteiler wird gespeist? */
function vpUvWahl(k){ const g=vtGeb(nav.g); if(!g) return ""; const andere=g.verteiler.filter(x=>x.id!==nav.id); if(!andere.length) return `<p class="vpi-klein">Für eine Verbindung im Strangschema einen weiteren Verteiler im Gebäude anlegen.</p>`;
  return `<div class="lbl">Speist den Verteiler</div><div class="chips vp-chips">${andere.map(v=>`<button type="button" class="chip" data-act="vpUvZiel" data-v="${esc(v.id)}" aria-pressed="${k.vp.uv===v.id}">${esc(v.name||"Verteiler")}</button>`).join("")}<button type="button" class="chip" data-act="vpUvZiel" data-v="" aria-pressed="${!k.vp.uv}">keinen</button></div>
    <p class="vpi-klein">Dessen Einspeisung und das Strangschema übernehmen Abgang, Absicherung und Leitung von hier.</p>`; }
