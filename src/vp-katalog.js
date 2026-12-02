/* ===== Verteilerplan · Gerätekatalog als eigenes Fenster (Max 29.11.2026, Etappe 4) =====
   Nutzt denselben Katalog wie die Legende (GK_INDEX, Bilder und Maße aus dem Katalog; seit 1.63.0 je Bild mit seinem Bauteil aus der Produktdatenbank), damit Plan, Legende und Verteiler-Ansicht
   dasselbe Gerät zeigen. Ziel: gewählter Abgang (LS, FI/LS), dessen RCD oder ein neues Gerät in der Betriebsmittelliste.
   Bedienung: Suche, Hersteller- und Gruppenchips, passende Geräte zuerst; Klick setzt ein, Karten lassen sich auf Tabellenzeilen
   oder Abgänge im Plan ziehen. */
const VPK={auf:false,q:"",herst:"",gruppe:"",ziel:null,limit:60,busy:false,x:null,y:null};
IC.vpkKat=IC.vpkKat||"M4 4h7v7H4V4zm2 2v3h3V6H6zm7-2h7v7h-7V4zm2 2v3h3V6h-3zM4 13h7v7H4v-7zm2 2v3h3v-3H6zm7-2h7v7h-7v-7zm2 2v3h3v-3h-3z";
const VPK_GR=[["","Alle"],["Schutz","Schutz"],["Schalten","Schalten"],["Steuern","Steuern"],["Signalisieren","Melden"],["Messen","Messen"],["Versorgen","Versorgen"],["Verdrahten","Klemmen"],["KNX","KNX"],["Gebaeudeautomation","Gebäudeautomation"]];
const VPK_HERST=["Hager","Schneider Electric","ABB","Siemens","Eaton","WAGO","MDT","Theben","Eltako","Finder"];
const VPK_UML=[["Schuetze","Schütze"],["Ueberspannungsschutz","Überspannungsschutz"],["Geraete","Geräte"],["Gebaeudeautomation","Gebäudeautomation"],["Binaereingaenge","Binäreingänge"],["Stromstossrelais","Stromstoßrelais"],["Zaehler","Zähler"],["Zubehoer","Zubehör"],["Distanzstuecke","Distanzstücke"],["Schalter und Trenner","Schalter und Trenner"]];
const vpkKat=a=>VPK_UML.reduce((s,[x,y])=>s.split(x).join(y),String(a.category||""));
/* Zuletzt verwendet (Max 02.12.2026: „wenn ich zuletzt eine MBS B16 genommen habe, schlägt er die vor“) – pro Person im Profil, bis 8 Geräte */
const VPK_ZUL="vpkZuletzt";
function vpkZuletzt(){ let L=[]; try{ L=typeof vpAnsicht==="function"?vpAnsicht(VPK_ZUL,[]):[]; }catch(x){} return Array.isArray(L)?L.filter(r=>r&&r.id&&GK_MAP.get(r.id)):[]; }
function vpkMerk(a,pp,art){ if(!a||typeof vpAnsichtSetz!=="function") return; const p=a.params||{}, d=[p.curve&&p.amperage?`${p.curve}${p.amperage}`:p.amperage&&`${p.amperage} A`,p.poles,p.residualCurrent&&`${p.residualCurrent} mA`].filter(Boolean).join(" · ");
  const x={id:a.id,pid:pp?pp.id:"",t:`${a.manufacturer} ${pp&&pp.eigen&&pp.eigen.name?pp.eigen.name:a.model}`,d,art};
  const alt=vpkZuletzt(); if(alt[0]&&alt[0].id===a.id) return; vpAnsichtSetz(VPK_ZUL,[x,...alt.filter(r=>r.id!==a.id)].slice(0,8)); }
/* Ziel bestimmen: gewählter Abgang → LS/FI-LS; ausdrücklich RCD; sonst neues Gerät */
function vpkZielText(){ const Z=VPK.ziel, M=VP.M; if(!Z||!M) return "Neues Gerät in der Betriebsmittelliste"; if(Z.ids&&Z.ids.length>1) return `${Z.ids.length} markierte Abgänge`;
  if(Z.art==="sk"){ const k=M.kreise.find(x=>x.id===Z.id); return k?`Abgang ${k.kz} ${k.bez||""}`.trim():"Abgang"; }
  if(Z.art==="rcd"){ const g=M.gruppen.find(x=>x.rcd&&x.rcd.id===Z.id); return g?`RCD ${g.rcd.kz}`:"RCD"; } return "Neues Gerät"; }
function vpkPasst(a){ const Z=VPK.ziel, M=VP.M, p=a.params||{}; if(!Z||!M) return 0; let s=0;
  if(Z.art==="sk"){ const k=M.kreise.find(x=>x.id===Z.id); if(!k) return 0; if(!["QF","QFD"].includes(a.type)) return -1; if(k.rcbo!==(a.type==="QFD")) s-=1;
    if(String(p.curve||"").toUpperCase()===String(k.c||"").toUpperCase()) s+=2; if(+p.amperage===+k.In) s+=3; if(/^(3|4)/.test(String(p.poles))===!!k.p3) s+=2; else s-=3; }
  if(Z.art==="rcd"){ const g=M.gruppen.find(x=>x.rcd&&x.rcd.id===Z.id); if(a.type!=="QD") return -1; if(g){ if(/^(3|4)/.test(String(p.poles))===!g.zwei) s+=3; else s-=4; if(+p.amperage===+g.rcd.in) s+=3; if(+p.residualCurrent===+g.rcd.idn) s+=2; if(String(p.RCDtype||"").toUpperCase()===String(g.rcd.typ||"").toUpperCase()) s+=2; } }
  return s; }
/* KNX (1.62.0): Hutschienengeräte aus der Produktdatenbank – alle MDT/Merten-Geräte mit TE, Kanälen und Busstrom, Bild der Baureihe soweit vorhanden */
const vpkKnx=()=>VPK.gruppe==="KNX"&&typeof pdAlle==="function";
function vpkPdListe(){ const q=String(VPK.q||"").trim(); return pdAlle({bereich:"knx"}).filter(p=>p.art==="reg"&&(!VPK.herst||p.h===pdHName(VPK.herst))&&(!q||suPasst(q,p.such))); }
const vpkIstAktor=p=>!!p&&!!p.kan&&/aktor/i.test(p.kat||"");
async function vpkSetzeP(id){ if(VPK.busy||!vpDarf()) return; const p=pdVon(id), L=vtL(nav.g,nav.id); if(!p||!L) return; VPK.busy=true;
  try{ const E=L.eintraege=L.eintraege||[], gk=p.gk&&GK_MAP.get(p.gk), bez=`${p.h} ${p.nr} ${p.name}`.trim();
    const n={id:uid(),art:"ge",kz:"",bez,schutz:"",pole:1,te:p.te||2,prod:p.id};
    if(gk){ try{ const payload=gkPayload(gk,await gkData(gk)); n.katalog=payload; n.te=payload.widthMm/((+L.teMm===17.5||+L.teMm===18)?+L.teMm:18); }catch(e){} }
    let akt=null; if(vpkIstAktor(p)&&VP.M){ akt={id:uid(),bmk:vaBmkFrei(VP.M),bez:p.name,typ:`${p.h} ${p.nr}`,kan:p.kan,prod:p.id,eid:n.id}; n.kz=akt.bmk; }
    E.push(n); vtSchreiben(L);
    if(akt){ const r=vaV(); if(r){ r.v.aktoren=r.v.aktoren||[]; r.v.aktoren.push(akt); r.v.updated=Date.now(); ecGebSpeichern(r.g); } }
    toast(akt?`${p.nr} als ${akt.bmk} aufgenommen – ${p.kan} Kanäle für die Aktorbelegung`:`${p.nr} als neues Gerät aufgenommen`);
  }catch(err){ toast(err.message||"Gerät konnte nicht eingesetzt werden"); }
  VPK.busy=false; render(); }
/* Liste (1.63.0): Katalogbilder mit ihrem Bauteil aus der Produktdatenbank – Ausgeblendetes fehlt, Suche auch über Sonepar-Nr. und
   eigene Bezeichnungen; von uns angelegte Verteiler-Bauteile ohne Bild stehen unter „Alle“ vorn */
function vpkListe(){ if(typeof gkMitBauteil!=="function") return [];
  let L=gkMitBauteil(GK_INDEX.filter(a=>!a.isExampleAssembly&&!/^Intern/.test(a.category||"")&&(!VPK.herst||a.manufacturer===VPK.herst)&&(!VPK.gruppe||String(a.category||"").startsWith(VPK.gruppe))),VPK.q);
  if(VPK.ziel) L=L.map(x=>[x,vpkPasst(x[0])]).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  else if(!VPK.gruppe&&typeof pdAlle==="function"){ const q=String(VPK.q||"").trim(), H=VPK.herst?pdHName(VPK.herst):"";
    L=pdAlle({bereich:"verteiler"}).filter(p=>p.eigenNeu&&!p.gk&&(!H||p.h===H)&&(!q||suPasst(q,p.such))).map(p=>[null,p]).concat(L); }
  return L; }
function vpkFenster(){ if(!VPK.auf) return ""; const knx=vpkKnx(), L=knx?vpkPdListe().map(p=>[null,p]):vpkListe(), S=L.slice(0,VPK.limit), darf=vpDarf();
  const karteP=p=>`<button type="button" class="vgk-k" data-act="vpkWahlP" data-id="${esc(p.id)}" draggable="false" ${darf&&!VPK.busy?"":"disabled"} title="${esc(p.h+" "+p.nr)} – klicken nimmt das Gerät in die Betriebsmittelliste auf${vpkIstAktor(p)?", dazu den Aktor für die Belegung":""}"><span class="vgk-b pd-bild">${pdBild(p)}</span><span class="vgk-t"><small>${esc(p.h)}</small><b>${esc(p.nr)}</b><em>${esc(p.name)}</em><i>${esc(pdFakten(p))}</i></span></button>`;
  const chip=(act,v,t,an)=>`<button type="button" class="chip" data-act="${act}" data-v="${esc(v)}" aria-pressed="${an}">${esc(t)}</button>`;
  const karte=([a,pp])=>{ if(!a||(pp&&pp.knx)) return karteP(pp); const p=a.params||{}, d=[p.curve&&p.amperage?`${p.curve}${p.amperage}`:p.amperage&&`${p.amperage} A`,p.poles,p.residualCurrent&&`${p.residualCurrent} mA`,p.RCDtype&&`Typ ${p.RCDtype}`].filter(Boolean).join(" · ");
    return `<button type="button" class="vgk-k" data-act="vpkWahl" data-id="${esc(a.id)}"${pp?` data-pid="${esc(pp.id)}"`:""} draggable="${darf}" ${darf&&!VPK.busy?"":"disabled"} title="${esc(a.manufacturer+" "+a.model)} – klicken setzt ein, ziehen auf eine Zeile oder einen Abgang"><span class="vgk-b"><img loading="lazy" src="${esc(gkURL(a))}" alt="" draggable="false"></span><span class="vgk-t"><small>${esc(a.manufacturer)}</small><b>${esc(pp&&pp.eigen&&pp.eigen.name?pp.eigen.name:a.model)}</b><em>${esc(d||vpkKat(a).split(" - ").pop())}</em>${a.article?`<i>${esc(a.article)}</i>`:""}</span></button>`; };
  const Z=!knx&&!String(VPK.q||"").trim()?vpkZuletzt().filter(r=>{ const a=GK_MAP.get(r.id); return a&&(!VPK.ziel||vpkPasst(a)>=0); }).slice(0,6):[];
  const zul=Z.length?`<p class="vgk-n vgk-zn">Zuletzt verwendet</p><div class="vgk-grid vgk-zul">${Z.map(r=>karte([GK_MAP.get(r.id),r.pid&&typeof pdVon==="function"?pdVon(r.pid)||null:null])).join("")}</div>`:"";
  const pos=VPK.x!=null?`style="left:${VPK.x}px;top:${VPK.y}px;right:auto"`:"";
  return `<section class="vpk" id="vpk" role="dialog" aria-label="Gerätekatalog" ${pos}><header class="vgk-kopf" data-vpk-zieh="1"><span class="vgk-ic">${icon("vpkKat")}</span><div class="vgk-tt"><b>Gerätekatalog</b><small>Für: ${esc(vpkZielText())}${VPK.ziel?` · <button type="button" class="vgk-zl" data-act="vpkZielWeg">Ziel lösen</button>`:""}</small></div><button type="button" class="vpo-q" data-act="vpkZu" title="Schließen" data-kurz="Esc">${icon("close")}</button></header>
    <div class="vgk-such">${icon("search")}<input id="vpkQ" type="search" value="${esc(VPK.q)}" placeholder="Gerät, Serie oder Artikelnummer, z. B. B16 oder MBN" autocomplete="off" aria-label="Katalog durchsuchen"></div>
    <div class="vgk-chips"><div class="chips vp-chips">${chip("vpkHerst","","Alle Hersteller",!VPK.herst)}${VPK_HERST.map(h=>chip("vpkHerst",h,h.replace(" Electric",""),VPK.herst===h)).join("")}</div>
      <div class="chips vp-chips">${VPK_GR.map(([v,t])=>chip("vpkGr",v,t,VPK.gruppe===v)).join("")}</div></div>
    <div class="vgk-liste" id="vpkListe">${zul}<p class="vgk-n">${L.length} Geräte${knx?" aus der Produktdatenbank":VPK.ziel?" · passende zuerst":""}</p><div class="vgk-grid">${S.map(karte).join("")}</div>${L.length>S.length?`<button type="button" class="vpt-neu" data-act="vpkMehr">${icon("add")}<span>Weitere anzeigen</span></button>`:""}${L.length?"":`<p class="vgk-n">Keine Geräte gefunden.</p>`}</div>
    <footer class="vgk-fuss">${knx?"KNX-Geräte aus der Produktdatenbank: TE, Kanäle und Busstrom aus dem KNX-Katalog, Bild der Baureihe aus dem Gerätekatalog. Aktoren landen gleich in der Aktorbelegung.":"Bilder und Maße aus dem Irrgang-Gerätekatalog (Grafiken: Electromarker). Artikelnummern vor der Bestellung prüfen."}</footer></section>`; }
function vpkAuf(ziel){ const neu=ziel||(VP.sel?{art:"sk",id:VP.sel}:null), alt=VPK.ziel; if(VPK.auf&&(!!neu!==!!alt||(neu&&alt&&(neu.art!==alt.art)))){ VPK.q=""; VPK.gruppe=""; } VPK.auf=true; VPK.ziel=neu; VPK.limit=60; render(); setTimeout(()=>document.getElementById("vpkQ")?.focus(),30); }
/* Gerät einsetzen: wie in der Legende (Katalogbild eingebettet, Maße, Schutz und Pole aus dem Katalog) */
async function vpkSetze(id,ziel,pid){ if(VPK.busy||!vpDarf()) return; const a=GK_MAP.get(id), L=vtL(nav.g,nav.id); if(!a||!L) return; VPK.busy=true;
  const pp=pid&&typeof pdVon==="function"?pdVon(pid):typeof pdZuGk==="function"?pdZuGk(a):null;
  try{ const data=await gkData(a), payload=gkPayload(a,data), tech=gkTechnik(a), E=L.eintraege=L.eintraege||[], te=payload.widthMm/((+L.teMm===17.5||+L.teMm===18)?+L.teMm:18);
    if(ziel&&ziel.id){ const ids=ziel.ids&&ziel.ids.length>1?ziel.ids:[ziel.id]; let n=0;
      ids.forEach(zid=>{ const e=E.find(x=>x.id===zid); if(!e) return;
        if(e.art!==tech.art){ if(ids.length===1) throw Error(e.art==="rcd"?"Für einen RCD bitte einen Fehlerstromschutzschalter wählen.":e.art==="sk"?"Für einen Abgang bitte einen LS oder FI/LS wählen.":"Bitte ein Gerät derselben Art wählen."); return; }
        Object.assign(e,{katalog:payload,te}); if(pp) e.prod=pp.id; else delete e.prod; if(tech.art!=="ge"){ e.schutz=tech.schutz||e.schutz; e.pole=tech.pole; } delete e.mat; delete e.klemmenProjekt; n++; });
      if(!n) throw Error("Für einen Abgang bitte einen LS oder FI/LS wählen."); vtSchreiben(L); vpkMerk(a,pp,tech.art); toast(ids.length>1?`${a.manufacturer} ${a.model} bei ${n} Abgängen eingesetzt`:`${a.manufacturer} ${a.model} bei ${(E.find(x=>x.id===ids[0])||{}).kz||"Eintrag"} eingesetzt`); }
    else { const n={id:uid(),art:tech.art==="ge"?"ge":tech.art,kz:"",bez:[a.manufacturer,a.model].join(" "),schutz:tech.schutz||"",pole:tech.pole||1,te,katalog:payload,...(pp?{prod:pp.id}:{})};
      if(n.art==="sk") n.bez=""; E.push(n); vtSchreiben(L); vpkMerk(a,pp,tech.art); toast(`${a.manufacturer} ${a.model} als neues Gerät aufgenommen`); }
  }catch(err){ toast(err.message||"Gerät konnte nicht eingesetzt werden"); }
  VPK.busy=false; render(); }
document.addEventListener("click",e=>{ if(nav.v!=="vplan") return; const b=e.target.closest&&e.target.closest('[data-act^="vpk"]'); if(!b) return; const a=b.dataset.act; if(!/^vpk[A-Z]/.test(a)) return; e.preventDefault(); e.stopPropagation();
  if(a==="vpkAuf"){ const id=b.dataset.id; let ids=null;
    /* Max 02.12.2026: Gerät wählen gilt für alle markierten Zeilen bzw. markierten Gerät-Zellen */
    if(id&&(b.dataset.art||"sk")==="sk"&&typeof VPT!=="undefined"){ if(VPT.zeilen&&VPT.zeilen.size>1&&VPT.zeilen.has(id)) ids=[...VPT.zeilen]; else if(VPT.cells&&VPT.cells.size>1&&VPT.cells.has(`${id}|gerat`)) ids=[...VPT.cells].filter(k=>k.endsWith("|gerat")).map(k=>k.split("|")[0]); }
    if(!ids&&id&&VP.msel&&VP.msel.size>1&&VP.msel.has(id)) ids=[...VP.msel];
    return vpkAuf(id?{art:b.dataset.art||"sk",id,...(ids?{ids}:{})}:null); }
  if(a==="vpkZu"){ VPK.auf=false; render(); return; }
  if(a==="vpkZielWeg"){ VPK.ziel=null; render(); return; }
  if(a==="vpkHerst"){ VPK.herst=b.dataset.v; VPK.limit=60; render(); return; }
  if(a==="vpkGr"){ VPK.gruppe=b.dataset.v; VPK.limit=60; render(); return; }
  if(a==="vpkMehr"){ VPK.limit+=60; render(); return; }
  if(a==="vpkWahlP") return vpkSetzeP(b.dataset.id);
  if(a==="vpkWahl") return vpkSetze(b.dataset.id,VPK.ziel,b.dataset.pid); },true);
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="vpkQ"){ VPK.q=e.target.value; VPK.limit=60; clearTimeout(VPK.t); VPK.t=setTimeout(()=>{ const box=document.getElementById("vpk"); if(!box) return; const pos=e.target.selectionStart; render(); const i=document.getElementById("vpkQ"); if(i){ i.focus(); try{ i.setSelectionRange(pos,pos); }catch(x){} } },180); } });
addEventListener("keydown",e=>{ if(e.key==="Escape"&&VPK.auf&&nav.v==="vplan"&&$("#menu").hidden&&$("#dlg").hidden){ e.preventDefault(); e.stopImmediatePropagation(); VPK.auf=false; render(); } },true);
/* Fenster verschieben am Kopf */
document.addEventListener("pointerdown",e=>{ const k=e.target.closest&&e.target.closest("[data-vpk-zieh]"); if(!k||e.target.closest("button")) return; const box=document.getElementById("vpk"); if(!box) return; const r=box.getBoundingClientRect(); VPK.zieh={dx:e.clientX-r.left,dy:e.clientY-r.top}; e.preventDefault(); },true);
document.addEventListener("pointermove",e=>{ if(!VPK.zieh) return; const box=document.getElementById("vpk"); if(!box) return; VPK.x=Math.max(0,Math.min(innerWidth-120,e.clientX-VPK.zieh.dx)); VPK.y=Math.max(0,Math.min(innerHeight-60,e.clientY-VPK.zieh.dy)); box.style.left=VPK.x+"px"; box.style.top=VPK.y+"px"; box.style.right="auto"; });
document.addEventListener("pointerup",()=>{ VPK.zieh=null; });
/* Ziehen und Ablegen: Karte auf eine Tabellenzeile oder einen Abgang im Plan */
document.addEventListener("dragstart",e=>{ const k=e.target.closest&&e.target.closest(".vgk-k"); if(!k) return; e.dataTransfer.setData("text/x-vpk",k.dataset.id); e.dataTransfer.effectAllowed="copy"; document.body.classList.add("vgk-zieht"); });
document.addEventListener("dragend",()=>{ document.body.classList.remove("vgk-zieht"); document.querySelectorAll(".vgk-ueber").forEach(x=>x.classList.remove("vgk-ueber")); });
const vpkZiel=t=>{ const tr=t.closest&&t.closest("#vpt tr[data-id]"); if(tr) return {el:tr,id:tr.dataset.id}; const h=t.closest&&t.closest("#vpBlatt [data-vpk]"); if(h) return {el:h,id:h.dataset.vpk}; return null; };
document.addEventListener("dragover",e=>{ if(!document.body.classList.contains("vgk-zieht")) return; const z=vpkZiel(e.target); if(!z) return; e.preventDefault(); e.dataTransfer.dropEffect="copy"; document.querySelectorAll(".vgk-ueber").forEach(x=>{ if(x!==z.el) x.classList.remove("vgk-ueber"); }); z.el.classList.add("vgk-ueber"); });
document.addEventListener("drop",e=>{ const id=e.dataTransfer&&e.dataTransfer.getData("text/x-vpk"); if(!id) return; const z=vpkZiel(e.target); if(!z) return; e.preventDefault(); document.body.classList.remove("vgk-zieht"); vpkSetze(id,{art:"sk",id:z.id}); });
