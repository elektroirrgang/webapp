/* ===== Besichtigung (12.12.2026) – Ersatz für die OneNote-Seiten des Chefs =====
   Der Chef fährt zum Kunden (mit oder ohne Auftrag), fotografiert Stellen, markiert sie rot und schreibt dazu, was zu tun ist.
   Oben steht eine kurze Liste „Zu tun und Material“. Die Monteure öffnen das später auf der Baustelle.
   Daten liegen in der Baustelle: b.bes = {am, von, vonMail, punkte:[{id,t,ok,okVon}], stellen:[{id,foto,ort,txt,von,vonMail,am,ok,okVon,okAm,nach:[ids]}]}
   Ansicht (Max 12.12.2026): iPad und PC – Fotos groß zum Durchblättern; iPhone – Liste. */
const besSt=b=>((b&&b.bes&&b.bes.stellen)||[]).filter(s=>!s.deleted);
const besPk=b=>(b&&b.bes&&b.bes.punkte)||[];
const besDa=b=>besSt(b).length>0||besPk(b).length>0;
const besBreit=()=>WIDE.matches;
function besDaten(b){ if(!b.bes){ const w=who(); b.bes={am:today(),von:w.name||"",vonMail:w.mail||"",punkte:[],stellen:[]}; } b.bes.punkte=b.bes.punkte||[]; b.bes.stellen=b.bes.stellen||[]; return b.bes; }
function besFotoIds(b){ return besSt(b).flatMap(s=>[s.foto,...(s.nach||[])]).filter(Boolean); }
const besSrc=id=>fotoCache.get(id)||(String(id||"").startsWith("demo-bes-")?besDemoFoto(id):"");
const besSpeichern=b=>saveRec("baustellen",b);
const besB=()=>nav.v==="besichtigung"?DB.baustellen.get(nav.id):(nav.v==="baustelle"?DB.baustellen.get(nav.id):null);
const besNeuRender=()=>{ const y=scrollY; render(); scrollTo(0,y); };
const besRing=an=>`<i class="bes-rg${an?" an":""}" aria-hidden="true"></i>`;
const besWer=(mail,name)=>`<span class="bes-wer">${typeof persAv==="function"?persAv(mail,name,"vk-p"):""}<span>${esc(name||"")}</span></span>`;
const besKurzDatum=iso=>{ if(!iso) return ""; const d=new Date(String(iso).length>10?iso:iso+"T12:00:00"); return d.toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"}); };

/* --- Karte oben in der Baustelle --- */
function besKarte(b){
  if(!besDa(b)){ if(canEdit(b)&&(b.status==="besichtigung"||!eintraegeVon(b.id).length))
      return `<button class="bes-start" data-act="besAuf">${icon("cam")}<span class="bes-st-t"><b>Besichtigung dokumentieren</b><small>Fotos markieren, dazuschreiben was zu tun ist, Material festhalten</small></span>${icon("chev")}</button>`;
    return ""; }
  const B=b.bes, S=besSt(b), P=besPk(b), ok=S.filter(s=>s.ok).length, pok=P.filter(p=>p.ok).length;
  const th=S.slice(0,4).map(s=>{ const src=besSrc(s.foto); return src?`<img src="${src}" alt="">`:`<i></i>`; }).join("");
  return `<button class="bes-karte" data-act="besAuf">${th?`<span class="bes-th">${th}</span>`:""}<span class="bes-kt"><b>Besichtigung</b>
    <small>${esc([tagText(B.am),B.von].filter(Boolean).join(" · "))}</small>
    <small>${esc([S.length?`${S.length} ${S.length===1?"Stelle":"Stellen"}${ok?` · ${ok} erledigt`:""}`:"",P.length?`Zu tun und Material ${pok} von ${P.length}`:""].filter(Boolean).join(" · "))}</small></span>${icon("chev")}</button>`;
}

/* --- Seite --- */
function besView(b){
  const B=besDaten(b), S=besSt(b), ed=canEdit(b), breit=besBreit();
  let h=`<div class="narrow bes ${breit?"bes-b":"bes-a"}">`;
  h+=`<div class="bes-info">${besWer(B.vonMail,B.von)}<span class="bes-dat">${esc(tagText(B.am))}</span><span class="sp"></span>${b.auftragsnr?`<span class="bes-pl">Auftrag ${esc(b.auftragsnr)}</span>`:ed?`<button class="bes-pl" data-act="besAuftrag">Noch kein Auftrag – Nummer eintragen</button>`:`<span class="bes-pl">Noch kein Auftrag</span>`}</div>`;
  const pk=besPunkteKarte(b,breit);
  if(!breit) h+=pk;
  h+=`<div class="sec-row"><div class="sec-lbl">Stellen${S.length?` · ${S.length}`:""}</div>${ed?`<button class="plus-k" data-act="besNeu" aria-label="Stelle fotografieren" title="Stelle fotografieren">${icon("add")}</button>`:""}</div>`;
  if(!S.length) h+=`<p class="meta">${ed?"Mit + ein Foto machen, die Stelle rot markieren und dazuschreiben, was zu tun ist.":"Noch keine Stelle dokumentiert."}</p>`;
  else if(breit) h+=besBlaettern(b,S,ed);
  else h+=S.map((s,i)=>besStelleA(b,s,i,ed)).join("");
  if(breit) h+=pk;
  return h+`</div>`;
}
function besPunkteKarte(b,breit){
  const P=besPk(b), ed=canEdit(b), ok=P.filter(p=>p.ok).length, offen=P.filter(p=>!p.ok).length;
  const mat=ed&&offen&&typeof anfDialog==="function"&&(typeof fnAn!=="function"||fnAn("materialanf"));
  return `<section class="bes-pk-k"><div class="bes-kh"><b>Zu tun und Material</b>${P.length?`<span class="bes-dat">${ok} von ${P.length}</span>`:""}<span class="sp"></span>
    ${mat?`<button class="bes-tx" data-act="besMat">${icon("lager")}<span>In Materialanforderung</span></button>`:""}${ed?`<button class="bes-tx" data-act="besPkEdit">${icon("edit")}<span>${P.length?"Bearbeiten":"Liste schreiben"}</span></button>`:""}</div>
    ${P.length?`<div class="bes-pk${breit?" zwei":""}">${P.map(p=>`<button class="bes-p${p.ok?" ok":""}" data-act="besPunkt" data-id="${esc(p.id)}" ${ed?"":"disabled"} title="${p.ok&&p.okVon?`Erledigt von ${esc(p.okVon)}`:""}">${besRing(p.ok)}<span>${esc(p.t)}</span></button>`).join("")}</div>`
      :`<p class="meta">Zum Beispiel „Zählerleitung 5 × 16, 8 m“ oder „Erder neu – Stäbe mitnehmen“. Eine Zeile pro Punkt.</p>`}</section>`;
}
function besFuss(b,s,ed){
  return `<div class="bes-von">${besWer(s.vonMail,s.von)}<span class="bes-dat">${esc(besKurzDatum(s.am))}</span></div><div class="bes-fu">
    <button class="bes-chip${s.ok?" an":""}" data-act="besOk" data-id="${esc(s.id)}" ${ed?"":"disabled"}>${besRing(s.ok)}<span>${s.ok?`Erledigt${s.okVon?` · ${esc(s.okVon)}`:""}`:"Erledigt"}</span></button>
    ${ed?`<button class="bes-chip bes-nk" data-act="besNach" data-id="${esc(s.id)}" aria-label="Nachher-Foto" title="Nachher-Foto">${icon("cam")}<span>Nachher-Foto</span></button><button class="bes-chip ic" data-act="besEdit" data-id="${esc(s.id)}" aria-label="Stelle bearbeiten" title="Stelle bearbeiten">${icon("edit")}</button>`:""}</div>`;
}
const besNachher=s=>(s.nach||[]).length?`<div class="bes-nach"><span class="meta">Nachher</span>${s.nach.map(id=>{ const src=besSrc(id); return src?`<button class="bes-nf" data-act="besNachZeig" data-id="${esc(s.id)}" data-f="${esc(id)}"><img src="${src}" alt="Nachher-Foto"></button>`:""; }).join("")}</div>`:"";
function besStelleA(b,s,i,ed){
  const src=besSrc(s.foto);
  return `<article class="bes-st" id="bes-${esc(s.id)}"><button class="bes-sf" data-act="besFotoZeig" data-id="${esc(s.id)}">${src?`<img src="${src}" alt="">`:`<i class="bes-lade"></i>`}<span class="bes-nr">${i+1}</span></button>
    <div class="bes-sx">${s.ort?`<small class="bes-ort">${esc(s.ort)}</small>`:""}<p>${esc(s.txt||"")||`<span class="meta">Noch keine Anweisung</span>`}</p>${besNachher(s)}${besFuss(b,s,ed)}</div></article>`;
}
function besBlaettern(b,S,ed){
  let i=Math.max(0,Math.min(S.length-1,+nav.i||0)); nav.i=i; const s=S[i], src=besSrc(s.foto);
  return `<div class="bes-bv"><div class="bes-bild" data-act="besFotoZeig" data-id="${esc(s.id)}">${src?`<img src="${src}" alt="">`:`<i class="bes-lade"></i>`}
      ${S.length>1?`<button class="bes-pf l" data-act="besGeh" data-d="-1" aria-label="Vorherige Stelle" ${i?"":"disabled"}>${icon("chev")}</button><button class="bes-pf r" data-act="besGeh" data-d="1" aria-label="Nächste Stelle" ${i<S.length-1?"":"disabled"}>${icon("chev")}</button>`:""}</div>
    <div class="bes-bt"><span class="meta">Stelle ${i+1} von ${S.length}</span>${s.ort?`<small class="bes-ort">${esc(s.ort)}</small>`:""}<p class="bes-gross">${esc(s.txt||"")||`<span class="meta">Noch keine Anweisung</span>`}</p>${besNachher(s)}${besFuss(b,s,ed)}</div></div>
    <div class="bes-leiste">${S.map((x,j)=>{ const q=besSrc(x.foto); return `<button class="bes-tl${j===i?" an":""}${x.ok?" ok":""}" data-act="besWahl" data-i="${j}" aria-label="Stelle ${j+1}">${q?`<img src="${q}" alt="">`:""}<span class="bes-nr">${j+1}</span></button>`; }).join("")}
      ${ed?`<button class="bes-tl plus" data-act="besNeu" aria-label="Stelle fotografieren" title="Stelle fotografieren">${icon("add")}</button>`:""}</div>`;
}

/* --- Stelle anlegen / bearbeiten --- */
let BES_E=null, BES_NACH=null;
function besEingaben(){ if(!document.getElementById("besFotoIn")) document.body.insertAdjacentHTML("beforeend",`<input type="file" id="besFotoIn" accept="image/*" capture="environment" hidden><input type="file" id="besNachIn" accept="image/*" capture="environment" hidden>`); }
function besNeu(b){ besEingaben(); BES_E={b:b.id,neu:true,id:uid(),foto:"",ort:BES_E&&BES_E.weiterOrt||"",txt:"",tmp:[]}; document.getElementById("besFotoIn").click(); }
function besLesen(){ if(!BES_E) return; const d=$("#dlg"); if(d.hidden) return; d.querySelectorAll("[data-f]").forEach(e=>{ if(e.dataset.f==="ort"||e.dataset.f==="txt") BES_E[e.dataset.f]=e.value; }); }
function besDlg(){
  const E=BES_E; if(!E) return; const b=DB.baustellen.get(E.b); if(!b) return; const S=besSt(b), nr=E.neu?S.length+1:S.findIndex(s=>s.id===E.id)+1, src=besSrc(E.foto);
  dialog(E.neu?`Neue Stelle ${nr}`:`Stelle ${nr}`,`${src?`<div class="fm-rahmen bes-dbild"><img class="dimg" src="${src}" alt=""><button class="fm-auf" data-act="besMark">${typeof fmIc==="function"?fmIc("stift"):icon("stift")}<span>Markieren</span></button></div>`:""}
    <div class="fg1">${tf("ort","Wo? (optional)",E.ort||"",{form:true,ph:"z. B. Keller, Wand zum HAK"})}${ta("txt","Was ist zu tun?",E.txt||"",{form:true,ph:"z. B. Erdungsleitung austauschen gegen NYY 1 × 16 mm²"})}</div>
    <button class="btn-text bes-neufoto" data-act="besFotoTausch">${icon("cam")}Anderes Foto</button>`,
    `${E.neu?"":`<button class="btn-text danger" data-act="besDelAsk">Löschen</button><span style="flex:1"></span>`}<button class="btn-text" data-act="besAbbr">Abbrechen</button>${E.neu?`<button class="btn-text" data-act="besOkWeiter">Speichern und nächstes Foto</button>`:""}<button class="btn-text" data-act="besSave">Speichern</button>`,{breit:true});
  const t=$("#dlg").querySelector('[data-f="txt"]'); if(t&&!t.value&&E.foto) setTimeout(()=>t.focus(),60);
}
function besMarkieren(){
  const E=BES_E; if(!E||!E.foto) return; besLesen(); closeOverlays(); const src=besSrc(E.foto); E.warte=false;
  fmOeffnen(src,async d=>{ E.warte=true; const id=uid(); await fotoPut(id,d); E.tmp.push(id); E.foto=id; E.warte=false; if(BES_E===E) besDlg(); });
  const t=setInterval(()=>{ if(document.getElementById("fm")) return; clearInterval(t); setTimeout(()=>{ if(BES_E===E&&!E.warte&&$("#dlg").hidden) besDlg(); },30); },250);
}
function besAbbrechen(){ const E=BES_E; closeOverlays(); if(!E) return; fotoDel(E.tmp||[]); BES_E=null; }
function besSichern(weiter){
  besLesen(); const E=BES_E; if(!E) return; const b=DB.baustellen.get(E.b); if(!b) return;
  if(!E.foto&&!String(E.txt||"").trim()){ toast("Bitte ein Foto machen oder etwas dazuschreiben"); return; }
  const B=besDaten(b), w=who(); let s=B.stellen.find(x=>x.id===E.id);
  if(!s){ s={id:E.id,von:w.name||"",vonMail:w.mail||"",am:today(),ok:false,nach:[]}; B.stellen.push(s); }
  const alt=s.foto; s.foto=E.foto; s.ort=String(E.ort||"").trim(); s.txt=String(E.txt||"").trim();
  if(alt&&alt!==s.foto&&!String(alt).startsWith("demo-")) fotoDel([alt]);
  fotoDel((E.tmp||[]).filter(x=>x!==s.foto)); if(s.foto&&!String(s.foto).startsWith("demo-")) fotoQueue(s.foto);
  besSpeichern(b); const ort=s.ort; BES_E=null; closeOverlays();
  if(besBreit()) nav.i=besSt(b).findIndex(x=>x.id===s.id);
  besNeuRender();
  if(weiter){ BES_E={weiterOrt:ort}; besNeu(b); } else toast(E.neu?"Stelle gespeichert":"Gespeichert");
}
function besLoeschen(){
  const E=BES_E; closeOverlays(); if(!E) return; const b=DB.baustellen.get(E.b); const s=b&&besSt(b).find(x=>x.id===E.id); fotoDel((E.tmp||[]).filter(x=>!s||x!==s.foto)); BES_E=null; if(!s) return;
  s.deleted=true; besSpeichern(b); if(nav.i) nav.i=Math.max(0,nav.i-1); besNeuRender();
  toast("Stelle gelöscht","Rückgängig",()=>{ delete s.deleted; besSpeichern(b); besNeuRender(); });
}
function besPunkteDlg(b){
  const P=besPk(b);
  dialog("Zu tun und Material",`<div class="fg1">${ta("pk","Eine Zeile pro Punkt",P.map(p=>p.t).join("\n"),{form:true,ph:"z. B.\nZählerleitung tauschen 5 × 16, 8 m\nMuffen, Schrumpfschlauch\nErder neu – Stäbe mitnehmen"})}</div>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="besPkSave">Speichern</button>`,{breit:true});
  const t=$("#dlg").querySelector("textarea"); if(t){ t.classList.add("bes-pkta"); setTimeout(()=>{ t.focus(); t.selectionStart=t.selectionEnd=t.value.length; },60); }
}
function besPunkteSichern(b){
  const roh=($("#dlg").querySelector('[data-f="pk"]')||{}).value||"", B=besDaten(b), alt=B.punkte.slice();
  B.punkte=roh.split(/\n/).map(x=>x.replace(/^\s*[-–•*]\s*/,"").trim()).filter(Boolean).map(t=>{ const i=alt.findIndex(p=>p.t===t); if(i>=0) return alt.splice(i,1)[0]; return {id:uid(),t,ok:false}; });
  besSpeichern(b); closeOverlays(); besNeuRender();
}

/* --- Klicks --- */
document.addEventListener("click",e=>{
  const el=e.target.closest&&e.target.closest('[data-act^="bes"]'); if(!el||!/^bes[A-Z]/.test(el.dataset.act)) return;
  const a=el.dataset.act;
  /* Dialog-Knöpfe: gelten für BES_E, egal auf welcher Seite */
  if(a==="besAbbr"){ e.stopPropagation(); besAbbrechen(); return; }
  if(a==="besSave"||a==="besOkWeiter"){ e.stopPropagation(); besSichern(a==="besOkWeiter"); return; }
  if(a==="besMark"){ e.stopPropagation(); besMarkieren(); return; }
  if(a==="besFotoTausch"){ e.stopPropagation(); besLesen(); besEingaben(); BES_E.tausch=true; document.getElementById("besFotoIn").click(); return; }
  if(a==="besDelAsk"){ e.stopPropagation(); besLesen(); dialog("Stelle löschen?","Foto und Anweisung werden aus der Besichtigung entfernt.",`<button class="btn-text" data-act="besDlgZurueck">Abbrechen</button><button class="btn-text danger" data-act="besDel">Löschen</button>`); return; }
  if(a==="besDlgZurueck"){ e.stopPropagation(); besDlg(); return; }
  if(a==="besDel"){ e.stopPropagation(); besLoeschen(); return; }
  const b=besB(); if(!b) return; e.stopPropagation();
  if(a==="besAuf"){ go({v:"besichtigung",id:b.id,von:{...nav},i:0}); return; }
  if(a==="besGeh"){ nav.i=(+nav.i||0)+(+el.dataset.d); besNeuRender(); return; }
  if(a==="besWahl"){ nav.i=+el.dataset.i; besNeuRender(); return; }
  if(a==="besFotoZeig"){ if(e.target.closest(".bes-pf")) return; const s=besSt(b).find(x=>x.id===el.dataset.id); if(!s||!besSrc(s.foto)) return; const nr=besSt(b).indexOf(s)+1;
    dialog(`Stelle ${nr}${s.ort?` · ${s.ort}`:""}`,`<img class="dimg" src="${besSrc(s.foto)}" alt="">${s.txt?`<p class="bes-dtx">${esc(s.txt)}</p>`:""}`,
      `${canEdit(b)&&typeof fmKnopf==="function"?fmKnopf(besSrc(s.foto),async d=>{ const id=await fmFotoNeu(d); const alt=s.foto; s.foto=id; if(!String(alt).startsWith("demo-")) fotoDel([alt]); besSpeichern(b); besNeuRender(); }):""}<button class="btn-text" data-act="cancel">Schließen</button>`,{breit:true}); return; }
  if(a==="besNachZeig"){ const s=besSt(b).find(x=>x.id===el.dataset.id), f=el.dataset.f; if(!s) return;
    dialog("Nachher-Foto",`<img class="dimg" src="${besSrc(f)}" alt="">`,`${canEdit(b)?`<button class="btn-text danger" data-act="besNachWeg" data-id="${esc(s.id)}" data-f="${esc(f)}">Löschen</button><span style="flex:1"></span>`:""}<button class="btn-text" data-act="cancel">Schließen</button>`,{breit:true}); return; }
  if(!canEdit(b)) return;
  if(a==="besNeu"){ BES_E=null; besNeu(b); return; }
  if(a==="besEdit"){ const s=besSt(b).find(x=>x.id===el.dataset.id); if(!s) return; BES_E={b:b.id,neu:false,id:s.id,foto:s.foto,ort:s.ort||"",txt:s.txt||"",tmp:[]}; besDlg(); return; }
  if(a==="besOk"){ const s=besSt(b).find(x=>x.id===el.dataset.id); if(!s) return; s.ok=!s.ok; if(s.ok){ s.okVon=who().name||""; s.okAm=Date.now(); } else { delete s.okVon; delete s.okAm; } besSpeichern(b); besNeuRender(); return; }
  if(a==="besPunkt"){ const p=besPk(b).find(x=>x.id===el.dataset.id); if(!p) return; p.ok=!p.ok; if(p.ok) p.okVon=who().name||""; else delete p.okVon; besSpeichern(b); besNeuRender(); return; }
  if(a==="besPkEdit"){ besPunkteDlg(b); return; }
  if(a==="besPkSave"){ besPunkteSichern(b); return; }
  if(a==="besNach"){ besEingaben(); BES_NACH={b:b.id,id:el.dataset.id}; document.getElementById("besNachIn").click(); return; }
  if(a==="besNachWeg"){ const s=besSt(b).find(x=>x.id===el.dataset.id), f=el.dataset.f; closeOverlays(); if(!s) return; s.nach=(s.nach||[]).filter(x=>x!==f); fotoDel([f]); besSpeichern(b); besNeuRender(); return; }
  if(a==="besMat"){ const L=besPk(b).filter(p=>!p.ok).map(p=>p.t); anfDialog(b.id); if(typeof ANF_E!=="undefined"&&ANF_E&&typeof anfZeilenDazu==="function"){ anfZeilenDazu(L.join("\n")); return; } const t=$("#dlg").querySelector('[data-f="pos"]'); if(t){ t.value=L.join("\n"); t.closest(".tf")&&t.closest(".tf").classList.add("fl"); } return; }
  if(a==="besAuftrag"){ dialog("Auftrag verknüpfen",`<div class="fg1">${tf("nr","Auftragsnummer (SCC)",b.auftragsnr||"",{form:true,ph:"z. B. A-26131"})}</div><p class="meta">Steht der Auftrag noch nicht, bleibt die Besichtigung einfach ohne Nummer – sie geht dadurch nicht verloren.</p>`,
      `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="besAuftragOk">Speichern</button>`); return; }
  if(a==="besAuftragOk"){ const v=(formVals().nr||"").trim(); closeOverlays(); if(!v) return; b.auftragsnr=v; if(b.status==="besichtigung") b.status="aktiv"; saveRec("baustellen",b); besNeuRender(); toast(`Mit Auftrag ${v} verknüpft`); return; }
},true);
document.addEventListener("input",e=>{ if(BES_E&&e.target.closest&&e.target.closest("#dlg")&&e.target.dataset&&(e.target.dataset.f==="ort"||e.target.dataset.f==="txt")) BES_E[e.target.dataset.f]=e.target.value; });
document.addEventListener("change",async e=>{
  if(e.target.id==="besFotoIn"){ const f=e.target.files[0]; e.target.value=""; const E=BES_E; if(!f||!E||!E.b){ if(E&&E.neu&&!E.foto) BES_E=null; return; }
    let data; try{ data=await fotoVerkleinern(f); }catch(x){ toast("Das Bild konnte nicht gelesen werden"); return; }
    const id=uid(), ok=await fotoPut(id,data); E.tmp.push(id); E.foto=id; E.tausch=false;
    if(!ok) toast("Foto nur bis zum Schließen der App gespeichert – Speicher nicht verfügbar");
    if(typeof fmOeffnen==="function") besMarkieren(); else besDlg(); return; }
  if(e.target.id==="besNachIn"){ const f=e.target.files[0]; e.target.value=""; const N=BES_NACH; BES_NACH=null; if(!f||!N) return; const b=DB.baustellen.get(N.b), s=b&&besSt(b).find(x=>x.id===N.id); if(!s) return;
    let data; try{ data=await fotoVerkleinern(f); }catch(x){ toast("Das Bild konnte nicht gelesen werden"); return; }
    const id=uid(); await fotoPut(id,data); fotoQueue(id); s.nach=[...(s.nach||[]),id]; besSpeichern(b); besNeuRender(); toast("Nachher-Foto gespeichert"); }
});
/* Durchblättern: Wischen (iPad) und Pfeiltasten (PC) */
(()=>{ let x0=null,y0=null;
  document.addEventListener("touchstart",e=>{ const t=e.target.closest&&e.target.closest(".bes-bild"); if(!t||e.touches.length!==1){ x0=null; return; } x0=e.touches[0].clientX; y0=e.touches[0].clientY; },{passive:true});
  document.addEventListener("touchend",e=>{ if(x0==null||nav.v!=="besichtigung") return; const t=e.changedTouches[0], dx=t.clientX-x0, dy=t.clientY-y0; x0=null; if(Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.5) return;
    const b=DB.baustellen.get(nav.id), n=besSt(b).length, i=(+nav.i||0)+(dx<0?1:-1); if(i<0||i>=n) return; nav.i=i; besNeuRender(); window.__besWisch=Date.now(); },{passive:true});
  document.addEventListener("click",e=>{ if(window.__besWisch&&Date.now()-window.__besWisch<400&&e.target.closest&&e.target.closest(".bes-bild")){ e.stopPropagation(); e.preventDefault(); } },true);
  document.addEventListener("keydown",e=>{ if(nav.v!=="besichtigung"||!besBreit()||!$("#dlg").hidden||document.getElementById("fm")) return; const a=document.activeElement; if(a&&a.matches&&a.matches("input,textarea")) return;
    if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight") return; const b=DB.baustellen.get(nav.id), n=besSt(b).length, i=(+nav.i||0)+(e.key==="ArrowRight"?1:-1); if(i<0||i>=n) return; e.preventDefault(); nav.i=i; besNeuRender(); }); })();

/* --- Vorführmodus: Fotos als Zeichnung (keine echten Kundenfotos) --- */
const BES_DEMO_CACHE=new Map();
function besDemoFoto(id){
  if(BES_DEMO_CACHE.has(id)) return BES_DEMO_CACHE.get(id); const n=(parseInt(String(id).replace(/\D/g,""),10)||1)-1;
  const bg=[["#8d8576","#6f685c"],["#a59a86","#7d7362"],["#7c7f80","#5d6061"],["#9b8f7b","#6e6556"],["#867a6a","#5f564a"],["#94958f","#6a6b66"],["#a39887","#776d5e"]][n%7];
  const ding=['<rect x="90" y="40" width="130" height="150" rx="4" fill="#d9d6cf"/><rect x="104" y="60" width="102" height="18" fill="#3a3a3a"/><rect x="104" y="96" width="102" height="18" fill="#3a3a3a"/><path d="M60 230 C70 200 100 200 120 190" stroke="#222" stroke-width="7" fill="none"/>',
    '<rect x="40" y="70" width="240" height="34" fill="#e8e6e0"/><path d="M30 150 L290 150" stroke="#2b2b2b" stroke-width="10"/><path d="M30 170 L290 170" stroke="#5a5a5a" stroke-width="6"/>',
    '<rect x="70" y="30" width="180" height="200" rx="6" fill="#cfcac0"/><g fill="#2f2f2f"><rect x="86" y="70" width="20" height="44" rx="2"/><rect x="112" y="70" width="20" height="44" rx="2"/><rect x="138" y="70" width="20" height="44" rx="2"/><rect x="164" y="70" width="20" height="44" rx="2"/><rect x="190" y="70" width="20" height="44" rx="2"/><rect x="216" y="70" width="20" height="44" rx="2"/></g><path d="M100 150 l10 40 M130 150 l-6 40 M160 150 l4 40" stroke="#c9a227" stroke-width="4"/><path d="M190 150 l8 40" stroke="#2a6bd1" stroke-width="4"/>',
    '<rect x="120" y="80" width="90" height="70" rx="8" fill="#e3e1db"/><circle cx="150" cy="115" r="14" fill="#2b2b2b"/><circle cx="182" cy="115" r="14" fill="#2b2b2b"/><path d="M165 150 L165 240" stroke="#ddd" stroke-width="9"/>',
    '<rect x="60" y="40" width="200" height="190" fill="#bbb3a5"/><rect x="85" y="60" width="150" height="150" fill="#d8d2c6" stroke="#9b9384" stroke-width="3"/><path d="M85 60 L235 210 M235 60 L85 210" stroke="#9b9384" stroke-width="2"/>',
    '<circle cx="160" cy="120" r="52" fill="#e9e7e1"/><path d="M125 100 q30 30 70 0 M120 130 q40 25 80 0" stroke="#b5651d" stroke-width="5" fill="none"/><path d="M130 112 q30 20 60 6" stroke="#1b1b1b" stroke-width="5" fill="none"/>',
    '<rect x="110" y="70" width="100" height="100" rx="8" fill="#ecebe6"/><circle cx="160" cy="120" r="34" fill="#dcdad3"/><path d="M160 170 L160 250 M110 120 L20 120" stroke="#e2e2e2" stroke-width="10"/>'][n%7];
  const mark=['<circle cx="155" cy="125" r="70" stroke="#E11D2F" stroke-width="5" fill="none"/>','<path d="M40 210 L150 158 M150 158 l-22 -2 M150 158 l-12 18" stroke="#E11D2F" stroke-width="5" fill="none"/>','<rect x="178" y="62" width="62" height="60" rx="4" stroke="#E11D2F" stroke-width="5" fill="none"/>',
    '<circle cx="166" cy="115" r="56" stroke="#E11D2F" stroke-width="5" fill="none"/><path d="M40 40 L110 80" stroke="#E11D2F" stroke-width="5"/>','<path d="M60 238 L60 40 L262 40" stroke="#E11D2F" stroke-width="6" fill="none"/>','<ellipse cx="160" cy="120" rx="80" ry="60" stroke="#E11D2F" stroke-width="5" fill="none"/>','<path d="M240 40 L190 85" stroke="#E11D2F" stroke-width="5"/><circle cx="160" cy="120" r="48" stroke="#E11D2F" stroke-width="5" fill="none"/>'][n%7];
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient></defs><rect width="320" height="240" fill="url(#g)"/>${ding}${mark}</svg>`;
  const u="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg); BES_DEMO_CACHE.set(id,u); return u;
}

/* --- Stil --- */
document.head.insertAdjacentHTML("beforeend",`<style id="bes-css">
.bes-start,.bes-karte{display:flex;align-items:center;gap:14px;width:100%;border:0;border-radius:20px;background:var(--sc-low);color:var(--on-surface);padding:12px 14px 12px 16px;margin:0 0 12px;font:inherit;text-align:left;cursor:pointer}
.bes-start>svg:first-child{width:24px;height:24px;fill:currentColor;flex:none;color:var(--primary)}
.bes-start>svg:last-child,.bes-karte>svg:last-child{width:22px;height:22px;fill:var(--on-sv);flex:none;margin-left:auto}
.bes-st-t,.bes-kt{display:flex;flex-direction:column;min-width:0;flex:1}.bes-st-t b,.bes-kt b{font-size:16px;font-weight:600}.bes-st-t small,.bes-kt small{font-size:13px;color:var(--on-sv)}
.bes-th{display:flex;flex:none}.bes-th img,.bes-th i{width:52px;height:52px;border-radius:12px;object-fit:cover;background:var(--sc-high);margin-left:-14px;box-shadow:0 0 0 3px var(--sc-low)}.bes-th>:first-child{margin-left:0}
@media (max-width:743px){.bes-th>:nth-child(n+3){display:none}}
.bes-start:active,.bes-karte:active{background:var(--sc-high)}@media (hover:hover){.bes-start:hover,.bes-karte:hover{background:var(--sc)}}
.bes-info{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:2px 0 14px}.bes .sp{flex:1}
.bes-wer{display:inline-flex;align-items:center;gap:8px;font-size:14px;color:var(--on-surface)}
.bes-pl{border:0;border-radius:18px;background:var(--sc-high);color:var(--on-sv);padding:8px 14px;font:inherit;font-size:13px;cursor:pointer}span.bes-pl{cursor:default}
.bes-pk-k{background:var(--sc-low);border-radius:20px;padding:14px 16px 10px;margin:0 0 18px}
.bes-kh{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px}.bes-kh b{font-size:16px}
.bes-tx{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:16px;background:var(--sc-high);color:var(--on-surface);padding:7px 12px;font:inherit;font-size:13px;cursor:pointer}.bes-tx svg{width:18px;height:18px;fill:currentColor}
@media (max-width:743px){.bes-tx span{display:none}.bes-tx{padding:8px}}
.bes-pk{display:grid;gap:0 22px}.bes-pk.zwei{grid-template-columns:1fr 1fr}
.bes-p{display:flex;align-items:center;gap:12px;border:0;background:none;color:var(--on-surface);font:inherit;font-size:15px;text-align:left;padding:8px 2px;cursor:pointer;border-radius:10px}.bes-p:disabled{cursor:default;color:var(--on-surface)}
.bes-p.ok span{color:var(--on-sv);text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--on-sv) 60%,transparent)}
.bes-rg{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--on-sv);transition:box-shadow .15s}.bes-rg.an{box-shadow:inset 0 0 0 6px #3fa45b}
.bes-st{background:var(--sc-low);border-radius:20px;padding:10px;margin:0 0 12px}
.bes-sf{position:relative;display:block;width:100%;border:0;padding:0;border-radius:14px;overflow:hidden;background:var(--sc-high);aspect-ratio:4/3;cursor:zoom-in}.bes-sf img{width:100%;height:100%;object-fit:cover;display:block}
.bes-nr{position:absolute;left:8px;top:8px;min-width:26px;height:26px;border-radius:13px;background:rgba(0,0,0,.62);color:#fff;font-size:13px;font-weight:700;display:grid;place-items:center;padding:0 7px}
.bes-sx{padding:10px 4px 2px}.bes-sx p,.bes-bt p{margin:2px 0 12px;font-size:17px;line-height:1.4;white-space:pre-wrap}
.bes-ort{display:block;font-size:12.5px;font-weight:600;color:var(--on-sv)}
.bes-fu{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.bes-von{display:flex;align-items:center;gap:10px;margin:0 0 12px}.bes-dat{font-size:13px;color:var(--on-sv)}
.bes-chip{display:inline-flex;align-items:center;gap:7px;border:0;border-radius:18px;background:var(--sc-high);color:var(--on-surface);padding:8px 13px;font:inherit;font-size:13.5px;cursor:pointer}.bes-chip:disabled{cursor:default}
.bes-chip svg{width:18px;height:18px;fill:currentColor}.bes-chip.ic{padding:8px}.bes-chip .bes-rg{width:16px;height:16px}.bes-chip .bes-rg.an{box-shadow:inset 0 0 0 5px #3fa45b}
@media (max-width:743px){.bes-nk span{display:none}.bes-nk{padding:8px}}
.bes-chip.an{background:color-mix(in srgb,#3fa45b 24%,var(--sc-high))}
.bes-nach{display:flex;align-items:center;gap:8px;margin:0 0 10px;flex-wrap:wrap}.bes-nf{border:0;padding:0;width:64px;height:48px;border-radius:10px;overflow:hidden;cursor:zoom-in;background:var(--sc-high)}.bes-nf img{width:100%;height:100%;object-fit:cover}
.bes-lade{display:block;width:100%;height:100%;background:var(--sc-high)}
.bes-bv{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:22px;align-items:start}
.bes-bild{position:relative;border-radius:20px;overflow:hidden;background:#000;height:min(56vh,600px);cursor:zoom-in;touch-action:pan-y}.bes-bild img{width:100%;height:100%;object-fit:contain;display:block}
.bes-pf{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:48px;border:0;border-radius:50%;background:rgba(0,0,0,.5);color:#fff;display:grid;place-items:center;cursor:pointer}.bes-pf svg{width:26px;height:26px;fill:currentColor}
.bes-pf.l{left:10px}.bes-pf.l svg{transform:rotate(180deg)}.bes-pf.r{right:10px}.bes-pf:disabled{opacity:0;pointer-events:none}
.bes-bt{display:flex;flex-direction:column;gap:4px;padding-top:4px}.bes-bt p.bes-gross{font-size:21px;line-height:1.38;margin:6px 0 14px}
.bes-leiste{display:flex;gap:10px;overflow-x:auto;padding:14px 4px 6px;margin-bottom:18px;scrollbar-width:none}.bes-leiste::-webkit-scrollbar{display:none}
.bes-tl{position:relative;flex:none;width:112px;height:84px;border:0;padding:0;border-radius:12px;overflow:hidden;background:var(--sc-high);cursor:pointer;opacity:.62}.bes-tl img{width:100%;height:100%;object-fit:cover}
.bes-tl.an{opacity:1;box-shadow:0 0 0 3px var(--on-surface)}.bes-tl .bes-nr{left:5px;top:5px;transform:scale(.88);transform-origin:0 0}
.bes-tl.ok::after{content:"";position:absolute;right:6px;top:6px;width:12px;height:12px;border-radius:50%;background:#3fa45b;box-shadow:0 0 0 2px rgba(0,0,0,.35)}
.bes-tl.plus{opacity:1;display:grid;place-items:center;color:var(--on-surface)}.bes-tl.plus svg{width:28px;height:28px;fill:currentColor}
.bes-dbild{margin:0 0 12px}.bes-dbild .dimg{max-height:46vh}
.bes-neufoto{display:inline-flex;align-items:center;gap:6px;margin-top:4px}.bes-neufoto svg{width:18px;height:18px;fill:currentColor}
.bes-dtx{margin:12px 0 0;font-size:16px;white-space:pre-wrap}
textarea.bes-pkta{min-height:220px}
</style>`);
