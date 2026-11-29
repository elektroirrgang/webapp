/* ===== Verteilerplan · Etiketten für den Brother-Beschrifter (Max 29.11.2026, Etappe 5) =====
   Die Brother-App „Pro Label Tool“ druckt Serien aus einer CSV-Datenbank (Verbinden mit Datenbank → CSV, dann Etikett für Etikett).
   Hier entsteht diese CSV aus dem Plan: Abgänge, RCD oder Kabel – je Zeile ein Etikett. Teilen geht direkt aufs iPhone/iPad. */
const VPE_ART=[["abg","Abgänge","BMK und Bezeichnung je Stromkreis"],["rcd","RCD","Je Fehlerstromschutzschalter mit seinen Abgängen"],["kab","Kabel","Kabel-BMK, Typ und Ziel – für die Leitungen"]];
const VPET={art:"abg",minus:true,ort:false};
IC.vpEtikett=IC.vpEtikett||"M21.41 11.58l-9-9A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7c0 .55.22 1.05.59 1.42l9 9a2 2 0 0 0 2.82 0l7-7a2 2 0 0 0 0-2.84zM5.5 7A1.5 1.5 0 1 1 7 5.5 1.5 1.5 0 0 1 5.5 7z";
function vpetZeilen(M){ const bmk=k=>VPET.minus?k:String(k||"").replace(/^-/,"");
  if(VPET.art==="rcd") return M.gruppen.filter(g=>g.rcd).map(g=>({t1:bmk(g.rcd.kz),t2:[g.rcd.in&&`${g.rcd.in} A`,g.rcd.idn&&`${g.rcd.idn} mA`,g.rcd.typ&&`Typ ${g.rcd.typ}`].filter(Boolean).join(" "),t3:g.kreise.map(k=>bmk(k.kz)).join(", ")}));
  if(VPET.art==="kab") return M.kreise.filter(k=>!k.intern).map(k=>({t1:bmk(k.w),t2:k.kabRoh||"",t3:[k.t1,VPET.ort&&k.t2].filter(Boolean).join(" · ")}));
  return M.kreise.map(k=>({t1:bmk(k.kz),t2:k.t1||"",t3:VPET.ort?k.t2||"":k.schutz||""})); }
const VPET_KOPF={abg:["BMK","Bezeichnung","Zusatz"],rcd:["BMK","Daten","Abgänge"],kab:["Kabel","Typ","Ziel"]};
function vpetCsv(Z){ const q=v=>`"${String(v??"").replace(/"/g,'""')}"`, K=VPET_KOPF[VPET.art];
  return "﻿"+[[...K,"Etikett"].map(q).join(","),...Z.map(z=>[z.t1,z.t2,z.t3,[z.t1,z.t2].filter(Boolean).join(" ")].map(q).join(","))].join("\r\n")+"\r\n"; }
function vpetDlg(){ const M=VP.M; if(!M) return; const Z=vpetZeilen(M), K=VPET_KOPF[VPET.art];
  const ch=(act,v,t,an,tip)=>`<button type="button" class="chip" data-act="${act}" data-v="${v}" aria-pressed="${an}"${tip?` title="${esc(tip)}"`:""}>${esc(t)}</button>`;
  dialog("Etiketten für den Brother",`<div class="vpet">
      <div class="lbl">Was beschriften?</div><div class="chips vp-chips">${VPE_ART.map(([v,t,tip])=>ch("vpetArt",v,t,VPET.art===v,tip)).join("")}</div>
      <div class="chips vp-chips vpet-opt">${ch("vpetMinus","1","BMK mit Minus (-F2.1)",VPET.minus)}${VPET.art!=="rcd"?ch("vpetOrt","1",VPET.art==="kab"?"Ort mit ins Ziel":"Ort statt Absicherung",VPET.ort):""}</div>
      <div class="vpet-vor"><table><thead><tr>${K.map(k=>`<th>${esc(k)}</th>`).join("")}<th>Etikett</th></tr></thead><tbody>${Z.slice(0,40).map(z=>`<tr><td><b>${esc(z.t1)}</b></td><td>${esc(z.t2)}</td><td>${esc(z.t3)}</td><td><span class="vpet-e">${esc([z.t1,z.t2].filter(Boolean).join(" "))}</span></td></tr>`).join("")}</tbody></table>${Z.length>40?`<p class="meta">… und ${Z.length-40} weitere</p>`:""}</div>
      <p class="meta vpet-hin">${Z.length} Etiketten. In der App „Pro Label Tool“: Etikett anlegen, „Mit Datenbank verbinden“, diese CSV wählen und Spalten zuordnen – dann Etikett für Etikett drucken. Die Spalte „Etikett“ enthält BMK und Bezeichnung zusammen.</p></div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>${navigator.canShare?`<button class="btn-tonal" data-act="vpetTeilen">Teilen</button>`:""}<button class="btn-filled" data-act="vpetLaden">CSV speichern</button>`,{breit:true}); }
function vpetDatei(){ const M=VP.M, Z=vpetZeilen(M), name=`Etiketten ${M.v.name||"Verteiler"} ${(VPE_ART.find(x=>x[0]===VPET.art)||[])[1]||""}${M.D.kunde?" "+M.D.kunde:""}.csv`.replace(/[\\/:*?"<>|]+/g," ").replace(/\s+/g," ");
  return new File([vpetCsv(Z)],name,{type:"text/csv"}); }
document.addEventListener("click",async e=>{ const b=e.target.closest&&e.target.closest('[data-act^="vpet"],[data-act="vpEtiketten"]'); if(!b||nav.v!=="vplan") return; e.preventDefault(); e.stopPropagation(); const a=b.dataset.act;
  if(a==="vpEtiketten") return vpetDlg();
  if(a==="vpetArt"){ VPET.art=b.dataset.v; return vpetDlg(); }
  if(a==="vpetMinus"){ VPET.minus=!VPET.minus; return vpetDlg(); }
  if(a==="vpetOrt"){ VPET.ort=!VPET.ort; return vpetDlg(); }
  if(a==="vpetLaden"){ const f=vpetDatei(), u=URL.createObjectURL(f), l=document.createElement("a"); l.href=u; l.download=f.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); toast("CSV gespeichert – in Pro Label Tool mit der Datenbank verbinden"); return; }
  if(a==="vpetTeilen"){ const f=vpetDatei(); try{ if(navigator.canShare&&navigator.canShare({files:[f]})) await navigator.share({files:[f],title:f.name}); else toast("Teilen geht auf diesem Gerät nicht – bitte speichern"); }catch(x){ if(x&&x.name!=="AbortError") toast("Teilen abgebrochen"); } return; } },true);
