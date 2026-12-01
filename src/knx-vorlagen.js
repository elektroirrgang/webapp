/* ===== KNX-Vorlagen je Raumart (1.61.0, Max 01.12.2026) =====
   Je Raumart (raumarten.js) eine Liste „Geräteart → Anzahl“, z. B. Büro = 1 Präsenzmelder, 1 Raumthermostat, 2 Jalousieaktor …
   Bei der Begehung übernimmt ein Tipp die Vorlage in den Raum – es kommt nur dazu, was noch fehlt (schon gezählte Geräte bleiben).
   Am PC zusätzlich für ganze Etagen/Bauteile auf einmal. Bearbeiten der Vorlagen nur am PC; gilt für alle Projekte (einstellungen „knx“.vorlagen). */
const KX_VORL_STD={
  buero:{praes:1,rtr:1,tast:1,jal:2,schalt:1,heiz:1,stell:1}, bespr:{praes:2,rtr:1,tast:1,jal:2,dimm:1,schalt:1,heiz:1,stell:2},
  empfang:{praes:1,rtr:1,tast:1,schalt:1,heiz:1,stell:1}, arbeitsz:{tast:1,schalt:1,jal:1,rtr:1,heiz:1,stell:1},
  wc:{bew:1,schalt:1}, dusche:{praes:1,schalt:1,rtr:1,heiz:1,stell:1}, bad:{tast:1,schalt:1,rtr:1,heiz:1,stell:1}, umkleide:{praes:1,schalt:1},
  teek:{praes:1,schalt:2}, kueche:{tast:1,schalt:2,jal:1,rtr:1,heiz:1,stell:1}, kantine:{praes:2,schalt:2,tast:1,jal:2,rtr:1,heiz:1,stell:2},
  wohnzi:{tast:2,dimm:1,schalt:1,jal:2,rtr:1,heiz:1,stell:2}, schlafzi:{tast:1,schalt:1,jal:1,rtr:1,heiz:1,stell:1},
  kinderzi:{tast:1,schalt:1,jal:1,rtr:1,heiz:1,stell:1}, gaestezi:{tast:1,schalt:1,jal:1,rtr:1,heiz:1,stell:1}, esszi:{tast:1,dimm:1,jal:1,rtr:1,heiz:1,stell:1},
  flur:{praes:1,schalt:1}, diele:{bew:1,tast:1,schalt:1}, treppe:{bew:1,schalt:1},
  technik:{bew:1,schalt:1}, heizung:{bew:1,schalt:1}, verteil:{bew:1,schalt:1}, server:{bew:1,schalt:1},
  lager:{bew:1,schalt:1}, abstell:{bew:1,schalt:1}, keller:{bew:1,schalt:1}, archiv:{bew:1,schalt:1},
  halle:{praes:2,tast:1,schalt:2}, werkstatt:{praes:1,tast:1,schalt:2}, wasch:{bew:1,schalt:1}, garage:{bew:1,schalt:1}, sozial:{praes:1,schalt:1,rtr:1,heiz:1,stell:1}, aussen:{bew:1,schalt:1}};
function kxVorlagen(){ const r=DB.einstellungen&&DB.einstellungen.get("knx"); return r&&!r.deleted&&r.vorlagen&&typeof r.vorlagen==="object"?r.vorlagen:KX_VORL_STD; }
function kxVorlagenSpeichern(V){ const neu=!DB.einstellungen.has("knx"), r=DB.einstellungen.get("knx")||{id:"knx"}; r.vorlagen=V; r.deleted=false; saveRec("einstellungen",r,neu); }
const kxVorl=ra=>{ const v=kxVorlagen()[ra]; return v&&Object.values(v).some(n=>+n>0)?v:null; };
const kxRaumArt=(g,rid)=>{ const x=kxRaumInfo(g,rid); return x&&typeof raVon==="function"?raVon(g,x.r,x.e):""; };
const kxVorlText=v=>kxTypen().filter(t=>+v[t.id]>0).map(t=>`${v[t.id]}× ${t.name}`).join(", ");
/* was der Vorlage im Raum noch fehlt: [[typ, Anzahl]] */
function kxVorlFehlt(g,rid,v){ v=v||kxVorl(kxRaumArt(g,rid)); if(!v) return []; const D=kxNorm(g).geraete.filter(d=>d.raumId===rid);
  return kxTypen().map(t=>[t.id,Math.max(0,(+v[t.id]||0)-D.filter(d=>d.typ===t.id).length)]).filter(x=>x[1]>0); }
function kxVorlAnwenden(g,rid,zustand){ const F=kxVorlFehlt(g,rid), P=kxNorm(g).produkte||[]; let n=0;
  F.forEach(([t,z])=>{ const sp=P.find(p=>p.typ===t&&p.std); for(let i=0;i<z;i++){ g.knx.geraete.push({id:uid(),raumId:rid,typ:t,zustand:zustand||"neu",created:Date.now()+n,...(sp?{prod:sp.id}:{})}); n++; } });
  return n; }
/* Zeile in der Begehung (iPad und PC) */
function kxVorlZeile(g,rid){ const ra=kxRaumArt(g,rid), a=typeof raArt==="function"&&raArt(ra), v=kxVorl(ra); if(!a) return "";
  if(!v) return `<div class="kxv-z">${typeof raIcon==="function"?raIcon(ra):""}<span class="kxv-t"><b>${esc(a.name)}</b><small>Für diese Raumart gibt es noch keine Vorlage${typeof kxPC==="function"&&kxPC()?` – <button type="button" class="btn-text inl" data-act="kxVorlAuf" data-v="${esc(ra)}">anlegen</button>`:""}.</small></span></div>`;
  const F=kxVorlFehlt(g,rid,v), z=F.reduce((s,x)=>s+x[1],0);
  return `<div class="kxv-z">${typeof raIcon==="function"?raIcon(ra):""}<span class="kxv-t"><b>Vorlage ${esc(a.name)}</b><small>${esc(kxVorlText(v))}</small></span>
    ${z?`<button type="button" class="btn-tonal kxv-k" data-act="kxVorlRaum" data-id="${esc(rid)}">${icon("add")}<span>${z} ${z===1?"Gerät":"Geräte"} übernehmen</span></button>`:`<span class="kxv-ok">entspricht der Vorlage</span>`}</div>`; }
/* PC: alle Räume eines Knotens (Gebäude, Bauteil, Etage …) */
function kxVorlSumme(g,R){ let raeume=0, geraete=0; const ohne=new Set(); R.forEach(rid=>{ const ra=kxRaumArt(g,rid); if(!kxVorl(ra)){ const a=raArt(ra); if(a) ohne.add(a.name); return; } const z=kxVorlFehlt(g,rid).reduce((s,x)=>s+x[1],0); if(z){ raeume++; geraete+=z; } }); return {raeume,geraete,ohne:[...ohne]}; }
function kxVorlKnopf(g,R){ if(!R.length) return ""; const s=kxVorlSumme(g,R);
  return `<div class="lbl">Raumvorlagen</div>${s.geraete?`<button type="button" class="btn-tonal kxv-alle" data-act="kxVorlAlle">${icon("add")}<span>${s.geraete} Geräte in ${s.raeume} ${s.raeume===1?"Raum":"Räume"} übernehmen</span></button>`:`<p class="meta kxa-m">Alle Räume mit Vorlage entsprechen ihr schon.</p>`}
    ${s.ohne.length?`<p class="meta kxa-m">Ohne Vorlage: ${esc(s.ohne.join(", "))}</p>`:""}<button type="button" class="btn-text inl" data-act="kxVorlAuf">Vorlagen bearbeiten</button>`; }
/* ---- Vorlagen bearbeiten (PC) ---- */
let KXV=null;
function kxVorlDlg(){ const S=KXV, a=raArt(S.ra), v=S.V[S.ra]||{}, T=kxTypen(), hat=id=>Object.values(S.V[id]||{}).some(n=>+n>0);
  const grp={}; RA_LISTE.filter(x=>x.id!=="sonst").forEach(x=>{ (grp[x.kat]=grp[x.kat]||[]).push(x); });
  dialog("Raumvorlagen",`<p class="meta" style="margin:0 0 10px">Was bei der Begehung in einen Raum dieser Art kommt. „Übernehmen“ ergänzt nur, was im Raum noch fehlt. Gilt für alle Projekte.</p>
    <div class="kxv-dlg"><div class="kxv-arten">${Object.entries(grp).map(([k,L])=>`<div class="kxv-g"><span class="kxk-fl">${esc(RA_KAT[k]||k)}</span>${L.map(x=>`<button type="button" class="kxk-c${hat(x.id)?" kxv-hat":""}" data-act="kxVorlRa" data-v="${esc(x.id)}" aria-pressed="${x.id===S.ra}">${esc(x.name)}</button>`).join("")}</div>`).join("")}</div>
    <div class="kxv-rechts"><div class="kxv-kopf">${raIcon(S.ra)}<b>${esc(a?a.name:S.ra)}</b><small>${esc(kxVorlText(v)||"leer")}</small></div>
    <div class="kx-zliste">${T.map(t=>{ const n=+v[t.id]||0; return `<div class="kx-z${n?" hat":""}"><span class="kx-zn"><b>${esc(t.name)}</b>${t.bus?"":`<small>ohne Busanschluss</small>`}</span><button type="button" class="kx-pm" data-act="kxVorlM" data-v="${esc(t.id)}" ${n?"":"disabled"} aria-label="${esc(t.name)} weniger">−</button><b class="kx-n">${n}</b><button type="button" class="kx-pm plus" data-act="kxVorlP" data-v="${esc(t.id)}" aria-label="${esc(t.name)} mehr">+</button></div>`; }).join("")}</div></div></div>`,
    `<button class="btn-text" data-act="kxVorlStd">Standard</button><span style="flex:1"></span><button class="btn-text" data-act="kxVorlAbbr">Abbrechen</button><button class="btn-text" data-act="kxVorlOk">Speichern</button>`,{breit:true}); }
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act^="kxVorl"]'); if(!b) return; const a=b.dataset.act; ev.stopPropagation(); ev.preventDefault();
  const g=kxGebAkt(), neu=()=>{ if(typeof kxaAn==="function"&&kxaAn()) kxaNeu(); else { const y=scrollY; render(); scrollTo(0,y); } };
  if(a==="kxVorlAuf"){ const V=JSON.parse(JSON.stringify(kxVorlagen())); KXV={V,ra:b.dataset.v||(g&&nav.raum&&kxRaumArt(g,nav.raum))||"buero"}; closeOverlays(); kxVorlDlg(); return; }
  if(a==="kxVorlRa"&&KXV){ KXV.ra=b.dataset.v; kxVorlDlg(); return; }
  if((a==="kxVorlP"||a==="kxVorlM")&&KXV){ const v=KXV.V[KXV.ra]=KXV.V[KXV.ra]||{}, t=b.dataset.v; v[t]=Math.max(0,Math.min(20,(+v[t]||0)+(a==="kxVorlP"?1:-1))); if(!v[t]) delete v[t]; kxVorlDlg(); return; }
  if(a==="kxVorlStd"&&KXV){ KXV.V[KXV.ra]={...(KX_VORL_STD[KXV.ra]||{})}; kxVorlDlg(); return; }
  if(a==="kxVorlAbbr"){ KXV=null; closeOverlays(); return; }
  if(a==="kxVorlOk"&&KXV){ Object.keys(KXV.V).forEach(k=>{ if(!Object.values(KXV.V[k]).some(n=>+n>0)) delete KXV.V[k]; }); kxVorlagenSpeichern(KXV.V); KXV=null; closeOverlays(); toast("Raumvorlagen gespeichert"); neu(); return; }
  if(!g) return;
  if(a==="kxVorlRaum"){ const n=kxVorlAnwenden(g,b.dataset.id,typeof KX_ZUSTAND!=="undefined"?KX_ZUSTAND:"neu"); if(n){ kxSpeichern(g); toast(`${n} ${n===1?"Gerät":"Geräte"} aus der Vorlage übernommen`); } neu(); return; }
  if(a==="kxVorlAlle"||a==="kxVorlAlleJa"){ const ans=kxaAns(), W=ans==="topo"?kxaTopoBaum(g):kxgBaum(g), p=kxaFinde(W,KXA.sel[ans]), n0=p&&p[p.length-1]; if(!n0) return; const R=kxaRaeumeVon(n0);
    if(a==="kxVorlAlle"){ const s=kxVorlSumme(g,R), M=new Map(); R.forEach(rid=>{ const ra=kxRaumArt(g,rid), z=kxVorlFehlt(g,rid).reduce((x,y)=>x+y[1],0); if(z){ const nm=(raArt(ra)||{}).name||ra; const m=M.get(nm)||{r:0,z:0}; m.r++; m.z+=z; M.set(nm,m); } });
      dialog("Vorlagen übernehmen",`<p>${esc(n0.t)}: ${s.geraete} Geräte in ${s.raeume} Räumen. Schon gezählte Geräte bleiben, es kommt nur dazu, was fehlt.</p>
        <div class="infok kx-sicht">${[...M].map(([nm,m])=>`<div class="iz"><span>${esc(nm)}</span><b>${m.r} ${m.r===1?"Raum":"Räume"} · ${m.z} Geräte</b></div>`).join("")}</div>
        <p class="meta" style="margin:10px 4px 0">Neue Geräte gelten als „${esc(typeof KX_ZUSTAND!=="undefined"?KX_ZUSTAND:"neu")}“.</p>`,
        `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="kxVorlAlleJa">Übernehmen</button>`); return; }
    let n=0; R.forEach(rid=>{ n+=kxVorlAnwenden(g,rid,typeof KX_ZUSTAND!=="undefined"?KX_ZUSTAND:"neu"); }); closeOverlays(); if(n){ kxSpeichern(g); toast(`${n} Geräte aus den Vorlagen übernommen`); } neu(); return; }
},true);
