/* ===== KNX-Planung als eigenes Programm im Bereich „Pläne“ – 1.54.0 (Max 30.11.2026) =====
   Der Reiter „KNX“ der Seitenleiste ist weg. Am PC öffnet die Kachel „KNX-Planung“ ein eigenes Fenster (wie Verteiler- und Gebäudepläne),
   am Handy/iPad die Projektliste in der App. Daten unverändert im Gebäude (g.knx), dazu je Linie:
     l.koppler  = {gk,name}            Linienkoppler aus dem Gerätekatalog (Adresse x.y.0) – fehlt = Linie ohne Koppler
     l.netzteil = {gk,name,ma}         Spannungsversorgung; ma aus Bezeichnung/Bestellnummer, sonst von Hand
     l.laenge   = Meter Busleitung (von Hand, optional)
   Gerätearten (einstellungen/knx) haben neu „ma“ = Stromaufnahme am Bus laut Datenblatt. Ohne Wert gilt der Strom als unbekannt – nichts wird geschätzt.
   Gruppenadressen bleiben in der ETS. */
Object.assign(IC,{kxTopo:"M22 11V3h-7v3H9V3H2v8h7V8h2v10h4v3h7v-8h-7v3h-2V8h2v3z"});
/* ---- Topologie (1.57.0): Backbone 0.0 (TP oder IP) → Bereich mit Bereichskoppler x.0.0 und Hauptlinie x.0 → Linien x.y mit Linienkoppler x.y.0
   Daten zusätzlich zu den Linien:
     g.knx.backbone = {art:"tp"|"ip", netzteil?:{id,name,ma}}
     g.knx.bereiche = {"<nr>": {koppler?:{id,name}, netzteil?:{id,name,ma}}}   – Bereichskoppler und Netzteil der Hauptlinie
   Koppler und Netzteile kommen aus dem KNX-Gerätekatalog (id = Katalog-ID); ältere Einträge mit gk (Gerätekatalog) bleiben lesbar.
   Busstrom eines Geräts: Produkt aus dem Katalog (d.prod), sonst Geräteart (kxTypen.ma). */
const KX_MAX_TN=64, KX_MAX_LEN=1000;
const kxMaVon=t=>t&&t.ma!=null&&t.ma!==""&&isFinite(+t.ma)?+t.ma:null;
const kxProd=d=>d&&d.prod&&typeof kxkVon==="function"?kxkVon(d.prod):null;
function kxGerMa(d){ const p=kxProd(d), m=p&&typeof kxkMa==="function"?kxkMa(p):null; if(m!=null) return {ma:m,von:p}; const t=kxTyp(d.typ), mt=kxMaVon(t); return {ma:mt,von:null,name:p?p.name:t.name}; }
const kxKatMa=x=>{ const e=x&&x.id&&typeof kxkVon==="function"?kxkVon(x.id):null; return e&&typeof kxkMa==="function"?kxkMa(e):null; };
const kxIstIp=x=>{ const e=x&&x.id&&typeof kxkVon==="function"?kxkVon(x.id):null; return !!(e&&/router/i.test(e.name+" "+(e.info||""))&&/IP/.test(e.name)); };
const kxBB=g=>{ const k=kxNorm(g); k.backbone=k.backbone||{art:"tp"}; k.bereiche=k.bereiche||{}; return k.backbone; };
const kxBer=(g,b)=>{ kxBB(g); const B=g.knx.bereiche; return B[b]=B[b]||{}; };
function kxTopoLinie(g,l){ const D=kxNorm(g).geraete.filter(d=>(l.raeume||[]).includes(d.raumId)&&kxTyp(d.typ).bus), tn=D.length+(l.koppler?1:0);
  let ma=0; const unb=new Map(); D.forEach(d=>{ const x=kxGerMa(d); if(x.ma==null) unb.set(x.name,(unb.get(x.name)||0)+1); else ma+=x.ma; });
  if(l.koppler&&l.linie>0){ const km=kxKatMa(l.koppler); if(km!=null) ma+=km; }   /* Linienkoppler zieht auf der Linienseite Strom */
  ma=Math.round(ma*10)/10;
  const nt=l.netzteil&&+l.netzteil.ma>0?+l.netzteil.ma:0, nr=D.map(d=>d.nr).filter(n=>n!=null&&n!=="").map(Number), nmax=nr.length?Math.max(...nr):0, nmin=nr.length?Math.min(...nr):0;
  const H=[];
  if(tn>KX_MAX_TN) H.push(["bad",`${tn} Teilnehmer – mehr als ${KX_MAX_TN} je Liniensegment: Linienverstärker oder zweite Linie`]);
  else if(tn>KX_MAX_TN*.8) H.push(["wip",`${tn} von ${KX_MAX_TN} Teilnehmern – kaum Reserve für spätere Geräte`]);
  if(!l.netzteil) H.push(["wip","Noch kein Netzteil gewählt"]);
  else if(!nt) H.push(["wip","Strom des Netzteils fehlt – unter „Bearbeiten“ eintragen"]);
  else if(!unb.size&&ma>nt) H.push(["bad",`Busstrom ${kxZahl(ma)} mA – mehr als das Netzteil liefert (${nt} mA)`]);
  else if(!unb.size&&ma>nt*.8) H.push(["wip",`Busstrom ${kxZahl(ma)} von ${nt} mA – wenig Reserve`]);
  if(unb.size) H.push(["",`Strom unbekannt für ${[...unb].map(([n,z])=>`${z}× ${n}`).join(", ")}`]);
  if(nmax>255) H.push(["bad",`Adresse ${l.bereich}.${l.linie}.${nmax} – über 255 geht nicht`]);
  if(+l.laenge>KX_MAX_LEN) H.push(["bad",`${l.laenge} m Busleitung – mehr als ${KX_MAX_LEN} m je Segment`]);
  if(!(l.raeume||[]).length) H.push(["wip","Der Linie sind noch keine Räume zugeordnet"]);
  if(!l.koppler&&l.linie>0&&kxNorm(g).linien.length>1) H.push(["wip","Kein Linienkoppler – bei mehreren Linien verbindet er die Linie mit der Hauptlinie"]);
  if(l.koppler&&kxIstIp(l.koppler)&&kxBB(g).art!=="ip") H.push(["",`IP-Router als Linienkoppler – die Linie hängt dann am IP-Netz, nicht an der Hauptlinie ${l.bereich}.0`]);
  const ton=H.some(h=>h[0]==="bad")?"bad":H.some(h=>h[0]==="wip")?"wip":unb.size?"":"ok";
  return {D,tn,ma,unb,nt,nmin,nmax,H,ton}; }
const kxZahl=x=>(Math.round(x*10)/10).toLocaleString("de-DE");
/* Hauptlinie x.0 eines Bereichs: Bereichskoppler, Linienkoppler (TP) und Geräte einer Linie x.0 */
function kxTopoHaupt(g,b){ const k=kxNorm(g), BB=kxBB(g), Be=kxBer(g,b), L=k.linien.filter(l=>l.bereich===b), L0=L.find(l=>l.linie===0), Lk=L.filter(l=>l.linie>0&&l.koppler&&!kxIstIp(l.koppler)), mehrB=new Set(k.linien.map(l=>l.bereich)).size>1;
  const D=L0?k.geraete.filter(d=>(L0.raeume||[]).includes(d.raumId)&&kxTyp(d.typ).bus):[];
  let ma=0; const unb=new Map(); D.forEach(d=>{ const x=kxGerMa(d); if(x.ma==null) unb.set(x.name,(unb.get(x.name)||0)+1); else ma+=x.ma; });
  Lk.forEach(l=>{ const m=kxKatMa(l.koppler); if(m==null) unb.set(l.koppler.name,(unb.get(l.koppler.name)||0)+1); else ma+=m; });
  if(Be.koppler&&BB.art==="tp"){ const m=kxKatMa(Be.koppler); if(m!=null) ma+=m; }
  ma=Math.round(ma*10)/10;
  const nt0=L0&&L0.netzteil?L0.netzteil:Be.netzteil, nt=nt0&&+nt0.ma>0?+nt0.ma:0, tn=D.length+Lk.length+(Be.koppler?1:0), noetig=Lk.length>0||D.length>0;
  const H=[];
  if(mehrB&&!Be.koppler) H.push(["wip",`Kein Bereichskoppler ${b}.0.0 – bei mehreren Bereichen verbindet er den Bereich mit dem Backbone`]);
  if(Be.koppler&&BB.art==="ip"&&!kxIstIp(Be.koppler)) H.push(["wip","IP-Backbone, aber der Bereichskoppler ist kein IP-Router"]);
  if(Be.koppler&&BB.art==="tp"&&kxIstIp(Be.koppler)) H.push(["","IP-Router als Bereichskoppler – passt zu einem IP-Backbone (oben umstellen)"]);
  if(noetig&&!nt0) H.push(["wip",`Hauptlinie ${b}.0 braucht ein eigenes Netzteil (${Lk.length} Linienkoppler${D.length?`, ${D.length} Geräte`:""})`]);
  else if(nt0&&!unb.size&&ma>nt) H.push(["bad",`Hauptlinie: ${kxZahl(ma)} mA – mehr als das Netzteil liefert (${nt} mA)`]);
  if(tn>KX_MAX_TN) H.push(["bad",`${tn} Teilnehmer auf der Hauptlinie – mehr als ${KX_MAX_TN}`]);
  if(L.filter(l=>l.linie>0).length>15) H.push(["bad","Mehr als 15 Linien im Bereich"]);
  if(unb.size) H.push(["",`Strom unbekannt für ${[...unb].map(([n,z])=>`${z}× ${n}`).join(", ")}`]);
  const ton=H.some(h=>h[0]==="bad")?"bad":H.some(h=>h[0]==="wip")?"wip":"ok";
  return {L0,Lk,D,tn,ma,nt,nt0,noetig,H,ton,Be}; }
function kxTopoBackbone(g){ const k=kxNorm(g), BB=kxBB(g), B=[...new Set(k.linien.map(l=>l.bereich))].sort((a,b)=>a-b), K=B.filter(b=>kxBer(g,b).koppler);
  let ma=0; if(BB.art==="tp") K.forEach(b=>{ const m=kxKatMa(kxBer(g,b).koppler); if(m!=null) ma+=m; });
  const nt=BB.netzteil&&+BB.netzteil.ma>0?+BB.netzteil.ma:0, H=[];
  if(B.length>1&&K.length<B.length) H.push(["wip",`${B.length-K.length} von ${B.length} Bereichen ohne Bereichskoppler`]);
  if(BB.art==="tp"&&B.length>1&&!BB.netzteil) H.push(["wip","Bereichslinie 0.0 braucht ein eigenes Netzteil"]);
  if(B.length>15) H.push(["bad","Mehr als 15 Bereiche"]);
  const ton=H.some(h=>h[0]==="bad")?"bad":H.some(h=>h[0]==="wip")?"wip":"ok";
  return {B,K,ma:Math.round(ma*10)/10,nt,H,ton,BB}; }
/* Busgeräte in Räumen ohne Linie */
const kxOhneLinie=g=>kxNorm(g).geraete.filter(d=>kxTyp(d.typ).bus&&!kxLinieVonRaum(g,d.raumId));
const kxLinienSort=g=>kxNorm(g).linien.slice().sort((a,b)=>a.bereich-b.bereich||a.linie-b.linie);
const kxLinienKurz=LL=>!LL.length?"keine Linie":LL.length<=3?LL.map(l=>l.bereich+"."+l.linie).join(", "):`${LL.length} Linien · ${LL[0].bereich}.${LL[0].linie} – ${LL[LL.length-1].bereich}.${LL[LL.length-1].linie}`;
function kxTopoTon(g){ const L=kxNorm(g).linien; if(!L.length) return ""; const B=[...new Set(L.map(l=>l.bereich))];
  const T=[...L.map(l=>kxTopoLinie(g,l).ton),...B.map(b=>kxTopoHaupt(g,b).ton),...(B.length>1?[kxTopoBackbone(g).ton]:[])];
  return T.includes("bad")||kxOhneLinie(g).length?"bad":T.includes("wip")?"wip":T.includes("")?"":"ok"; }
/* ---- Reiter „Topologie“ ---- */
const kxBalken=(w,max,ton)=>`<span class="kxt-bal ${ton||""}"><i style="width:${Math.max(0,Math.min(100,max?w/max*100:0)).toFixed(1)}%"></i></span>`;
const kxHin=H=>H.length?`<ul class="kxt-h">${H.map(([t,s])=>`<li class="${t}">${esc(s)}</li>`).join("")}</ul>`:`<p class="kxt-gut">Im Rahmen</p>`;
const kxTonTitel=t=>t==="bad"?"Fehler":t==="wip"?"prüfen":t==="ok"?"in Ordnung":"Strom unbekannt";
function kxTopoView(g){ const L=kxLinienSort(g), O=kxOhneLinie(g), Tu=[...new Set(kxNorm(g).geraete.filter(d=>kxTyp(d.typ).bus&&kxGerMa(d).ma==null&&!d.prod).map(d=>d.typ))].map(kxTyp);
  if(!L.length) return `<div class="narrow"><div class="empty">${icon("kxTopo")}<h2>Noch keine Linie</h2><p>Eine Linie fasst Räume zusammen, z. B. Raum 403–407 = Linie 6.1. Danach Koppler und Netzteil wählen – die Ampel zeigt Teilnehmer und Busstrom.</p><p><button type="button" class="btn-filled" data-act="kxLinieNeu">${icon("add")}<span>Linie anlegen</span></button></p></div></div>`;
  const B=new Map(); L.forEach(l=>{ if(!B.has(l.bereich)) B.set(l.bereich,[]); B.get(l.bereich).push(l); });
  const karte=l=>{ const x=kxTopoLinie(g,l), R=(l.raeume||[]).map(rid=>{ const n=kxRaumTitel(g,rid), z=typeof gvNr==="function"?gvNr(n):null; return z&&z.nr?z.nr:n; }), adr=x.nmax?`${l.bereich}.${l.linie}.${x.nmin} – ${l.bereich}.${l.linie}.${x.nmax}`:"noch keine vergeben";
    const tnTon=x.tn>KX_MAX_TN?"bad":x.tn>KX_MAX_TN*.8?"wip":"ok", maTon=!x.nt||x.unb.size?"":x.ma>x.nt?"bad":x.ma>x.nt*.8?"wip":"ok";
    return `<article class="kxt-l ${x.ton}"><header class="kxt-lk"><i title="${kxTonTitel(x.ton)}"></i><b>${esc(l.bereich+"."+l.linie)}</b><span>${l.linie===0?"Hauptlinie · ":""}${R.length} ${R.length===1?"Raum":"Räume"}</span>
        <button type="button" class="kxt-bt" data-act="kxTopo" data-id="${esc(l.id)}">${icon("edit")}<span>Bearbeiten</span></button></header>
      <p class="kxt-r">${esc(R.length?R.join(", "):"Noch keine Räume – unter „Übersicht“ die Linie öffnen")}</p>
      ${l.linie>0&&kxNorm(g).linien.length>1?`<div class="kxt-zl"><span class="kxt-zi">${icon("kxTopo")}</span><span class="kxt-zt"><small>Linienkoppler · ${esc(l.bereich+"."+l.linie)}.0${l.koppler&&kxIstIp(l.koppler)?" · IP":""}</small><b>${l.koppler?esc(l.koppler.name):"keiner"}</b></span></div>`:""}
      <div class="kxt-zl"><span class="kxt-zi">${icon("knx")}</span><span class="kxt-zt"><small>Netzteil</small><b>${l.netzteil?esc(l.netzteil.name)+(x.nt?` · ${x.nt} mA`:" · Strom fehlt"):"nicht gewählt"}</b></span></div>
      <div class="kxt-m"><span class="kxt-ml"><span>Teilnehmer</span><b>${x.tn} / ${KX_MAX_TN}</b></span>${kxBalken(x.tn,KX_MAX_TN,tnTon)}</div>
      <div class="kxt-m"><span class="kxt-ml"><span>Busstrom</span><b>${x.unb.size?(x.ma?`≥ ${kxZahl(x.ma)} mA`:"unbekannt"):`${kxZahl(x.ma)} mA`}${x.nt?` / ${x.nt} mA`:""}</b></span>${kxBalken(x.ma,x.nt||x.ma||1,maTon)}</div>
      <div class="kxt-zl kxt-kl"><span class="kxt-zt"><small>Adressen</small><b>${esc(adr)}</b></span>${l.laenge?`<span class="kxt-zt"><small>Busleitung</small><b>${esc(String(l.laenge))} m</b></span>`:""}</div>
      ${kxHin(x.H)}</article>`; };
  const bb=kxTopoBackbone(g), BB=bb.BB, mehrB=B.size>1;
  const backbone=`<section class="kxt-bb ${bb.ton}"><header class="kxt-bbk"><i title="${kxTonTitel(bb.ton)}"></i><span class="kxt-bbt"><b>${BB.art==="ip"?"IP-Backbone":"Bereichslinie 0.0"}</b><small>${BB.art==="ip"?"KNX IP Routing über das Netzwerk – Bereichskoppler sind IP-Router":"Twisted Pair – Bereichskoppler x.0.0 hängen an der Bereichslinie"}</small></span>
      <div class="kxt-seg">${[["tp","TP"],["ip","IP"]].map(([v,t])=>`<button type="button" data-act="kxTpArt" data-v="${v}" aria-pressed="${BB.art===v}">${t}</button>`).join("")}</div>
      <button type="button" class="kxt-bt" data-act="kxTpBb">${icon("edit")}<span>Bearbeiten</span></button></header>
    <div class="kxt-bbz">${[...B.keys()].map(b=>{ const k=kxBer(g,b).koppler; return `<span class="kxt-bbc${k?"":" leer"}"><b>${esc(b+".0.0")}</b><small>${esc(k?k.name:"kein Bereichskoppler")}</small></span>`; }).join("")}
      ${BB.art==="tp"?`<span class="kxt-bbc${BB.netzteil?"":" leer"}"><b>Netzteil 0.0</b><small>${esc(BB.netzteil?BB.netzteil.name+(bb.nt?` · ${bb.nt} mA`:""):"nicht gewählt")}</small></span>`:""}</div>
    ${mehrB||bb.H.length?kxHin(bb.H):""}</section>`;
  const haupt=b=>{ const h=kxTopoHaupt(g,b), k=h.Be.koppler, nt0=h.nt0;
    return `<div class="kxt-hl ${h.ton}"><div class="kxt-hlk"><i title="${kxTonTitel(h.ton)}"></i><b>Bereich ${esc(String(b))}</b><span>Hauptlinie ${esc(b+".0")}</span>
        <button type="button" class="kxt-bt" data-act="kxTpB" data-v="${esc(String(b))}">${icon("edit")}<span>Bearbeiten</span></button></div>
      <div class="kxt-hlz"><span><small>Bereichskoppler ${esc(b+".0.0")}</small><b>${esc(k?k.name:"keiner")}</b></span><span><small>Netzteil Hauptlinie</small><b>${esc(nt0?nt0.name+(h.nt?` · ${h.nt} mA`:""):h.noetig?"fehlt":"nicht nötig")}</b></span>
        <span><small>Teilnehmer</small><b>${h.tn} / ${KX_MAX_TN}</b></span><span><small>Busstrom</small><b>${kxZahl(h.ma)} mA${h.nt?` / ${h.nt} mA`:""}</b></span></div>
      ${h.H.length?kxHin(h.H):""}</div>`; };
  const kopf=`<div class="kxt-info">${O.length?`<div class="kxt-warn bad">${icon("warn")}<span><b>${O.length} Busgerät${O.length===1?"":"e"} ohne Linie</b> – die Räume gehören noch zu keiner Linie und bekommen keine Adresse.</span><button type="button" class="btn-tonal" data-act="kxTab" data-v="raeume">Gebäude</button></div>`:""}
    ${Tu.length?`<div class="kxt-warn">${icon("info")}<span><b>Strom fehlt bei ${Tu.length} Geräteart${Tu.length===1?"":"en"} ohne Produkt:</b> ${esc(Tu.length>4?`${Tu.slice(0,3).map(t=>t.name).join(", ")} und ${Tu.length-3} weitere`:Tu.map(t=>t.name).join(", "))}. Produkte im Projekt festlegen oder den Strom bei der Geräteart eintragen.</span><button type="button" class="btn-tonal" data-act="kxTab" data-v="prod">Produkte</button></div>`:""}</div>`;
  const zeigeH=(b,LL)=>mehrB||LL.length>1||LL.some(l=>l.linie===0)||kxBer(g,b).koppler||kxBer(g,b).netzteil;
  return `<div class="kxt">${kopf}${mehrB||BB.art==="ip"?backbone:""}${[...B].map(([b,LL])=>`<section class="kxt-ber">${zeigeH(b,LL)?haupt(b):""}<div class="kxt-ls${zeigeH(b,LL)?"":" ohne"}">${LL.map(karte).join("")}</div></section>`).join("")}
    <p class="meta kxt-fuss">Grenzen je Liniensegment: ${KX_MAX_TN} Teilnehmer, ${KX_MAX_LEN} m Busleitung, Netzteil bis Gerät höchstens 350 m, Gerät bis Gerät höchstens 700 m. Koppler zählen als Teilnehmer und ziehen Strom aus der Linie. Höchstens 15 Bereiche mit je 15 Linien. Gruppenadressen bleiben in der ETS.</p></div>`; }
/* ---- iPad/Handy: Topologie als Liste wie in den Haupt-Apps, nur ansehen – bearbeitet wird am PC im Programmfenster ---- */
const kxTonPill=t=>t==="bad"?pill("bad","Fehler"):t==="wip"?pill("wip","prüfen"):"";
const kxRaeumeKurz=(g,l)=>{ const R=(l.raeume||[]).map(rid=>{ const n=kxRaumTitel(g,rid), z=typeof gvNr==="function"?gvNr(n):null; return z&&z.nr?z.nr:n; }); return R.length?(R.length>3?`${R[0]} … ${R[R.length-1]} (${R.length} Räume)`:R.join(", ")):"noch keine Räume"; };
function kxTopoMobil(g){ const L=kxLinienSort(g), O=kxOhneLinie(g);
  if(!L.length) return `<div class="narrow"><div class="empty">${icon("kxTopo")}<h2>Noch keine Linie</h2><p>Linien, Koppler und Netzteile legst du ${kxAmPC} an. Hier siehst du danach Teilnehmer und Busstrom jeder Linie.</p></div></div>`;
  const B=new Map(); L.forEach(l=>{ if(!B.has(l.bereich)) B.set(l.bereich,[]); B.get(l.bereich).push(l); });
  const bb=kxTopoBackbone(g), BB=bb.BB, mehrB=B.size>1, erster=H=>(H.find(h=>h[0]==="bad")||H.find(h=>h[0]==="wip")||[])[1];
  const warn=O.length?`<section class="card kx-prob">${ecListe([ecLi({lead:icon("warn"),ton:"bad",kopf:`${O.length} Busgerät${O.length===1?"":"e"} ohne Linie`,text:"Die Räume gehören noch zu keiner Linie und bekommen keine Adresse."})])}</section>`:"";
  const bbZ=mehrB||BB.art==="ip"?`<div class="sec-lbl">Backbone</div>${ecListe([ecLi({lead:icon("kxTopo"),ton:bb.ton,kopf:BB.art==="ip"?"IP-Backbone":"Bereichslinie 0.0",
      text:esc(erster(bb.H)||[`${bb.K.length} von ${bb.B.length} Bereichskopplern`,BB.art==="tp"?(BB.netzteil?`Netzteil ${BB.netzteil.name}`:"kein Netzteil"):"KNX IP Routing"].join(" · ")),rechts:kxTonPill(bb.ton)})])}`:"";
  const zeigeH=(b,LL)=>mehrB||LL.length>1||LL.some(l=>l.linie===0)||kxBer(g,b).koppler||kxBer(g,b).netzteil;
  const ber=[...B].map(([b,LL])=>{ const h=zeigeH(b,LL)?kxTopoHaupt(g,b):null, Z=[];
    if(h) Z.push(ecLi({lead:icon("kxTopo"),ton:h.ton,kopf:esc(`Hauptlinie ${b}.0`),text:esc(erster(h.H)||[h.Be.koppler?`Bereichskoppler ${h.Be.koppler.name}`:"kein Bereichskoppler",`${h.tn} Teilnehmer`].join(" · ")),rechts:kxTonPill(h.ton)}));
    LL.forEach(l=>{ const x=kxTopoLinie(g,l);
      Z.push(ecLi({lead:`<b>${esc(l.bereich+"."+l.linie)}</b>`,breit:true,ton:x.ton,kopf:esc(kxRaeumeKurz(g,l)),
        text:esc(erster(x.H)||`${x.tn} / ${KX_MAX_TN} Teilnehmer · ${x.unb.size?(x.ma?`≥ ${kxZahl(x.ma)}`:"?"):kxZahl(x.ma)} mA${x.nt?` von ${x.nt}`:""}`),act:"kxLinie",id:l.id,rechts:kxTonPill(x.ton)||null})); });
    return `<div class="sec-lbl">${mehrB?`Bereich ${esc(String(b))}`:"Linien"}</div>${ecListe(Z)}`; }).join("");
  return `<div class="narrow">${warn}${bbZ}${ber}<p class="meta" style="margin:16px 4px">Linien, Koppler und Netzteile bearbeitest du ${kxAmPC}. Grenzen je Liniensegment: ${KX_MAX_TN} Teilnehmer, ${KX_MAX_LEN} m Busleitung.</p></div>`; }
function kxLinieSeite(g,id){ const l=kxNorm(g).linien.find(x=>x.id===id); if(!l){ nav.linie=null; return kxTopoMobil(g); }
  const x=kxTopoLinie(g,l), z=(k,v)=>v?`<div class="iz"><span>${esc(k)}</span><b>${esc(v)}</b></div>`:"", mehr=kxNorm(g).linien.length>1;
  const stand=`<div class="infok kx-sicht">${z("Teilnehmer",`${x.tn} von ${KX_MAX_TN}`)}${z("Busstrom",`${x.unb.size?(x.ma?`mindestens ${kxZahl(x.ma)}`:"unbekannt"):kxZahl(x.ma)} mA${x.nt?` von ${x.nt} mA`:""}`)}
    ${z("Netzteil",l.netzteil?l.netzteil.name+(x.nt?` · ${x.nt} mA`:""):"nicht gewählt")}${l.linie>0&&mehr?z("Linienkoppler",l.koppler?l.koppler.name:"keiner"):""}
    ${z("Adressen",x.nmax?`${l.bereich}.${l.linie}.${x.nmin} – ${l.bereich}.${l.linie}.${x.nmax}`:"noch keine vergeben")}${z("Busleitung",l.laenge?`${l.laenge} m`:"")}</div>`;
  const hin=x.H.length?`<section class="card">${ecListe(x.H.map(([t,s])=>ecLi({lead:icon(t?"warn":"info"),ton:t,kopf:esc(s)})))}</section>`:"";
  const R=(l.raeume||[]).map(rid=>kxRaumInfo(g,rid)).filter(Boolean), D=kxSort(g,x.D).sort((a,b)=>(a.nr==null||a.nr===""?999:+a.nr)-(b.nr==null||b.nr===""?999:+b.nr));
  return `<div class="narrow ec-spalte">${stand}${hin}
    ${R.length?`<div class="sec-lbl">Räume</div>${ecListe(R.map(r=>{ const G=kxGeraete(g,r.r.id); return ecLi({lead:icon("kxRaum"),kopf:esc(r.r.name),text:esc([kxGruppe(r),`${G.length} Geräte`].filter(Boolean).join(" · ")),act:"kxRaumAuf",id:r.r.id}); }))}`:""}
    ${D.length?`<div class="sec-lbl">Busgeräte</div>${kxGerListe(g,D,true)}`:""}</div>`; }
/* ---- Dialoge: Linie, Bereich, Backbone – Auswahl aus dem KNX-Gerätekatalog als Liste (kein Systemmenü) ---- */
let KX_TP=null;
const kxKatListe=f=>typeof kxkAlle==="function"?kxkAlle().filter(f).sort((a,b)=>a.h.localeCompare(b.h,"de")||String(a.nr).localeCompare(String(b.nr),"de",{numeric:true})):[];
const kxKoppler=ip=>kxKatListe(e=>e.kat==="Koppler"||(ip&&e.kat==="Schnittstelle"&&/router/i.test(e.name)));
const kxNetzteile=()=>kxKatListe(e=>e.kat==="Spannungsversorgung");
const kxKatTitel=e=>`${e.h} · ${e.nr}`;
function kxTpWahl(act,akt,L,leer,mehr,sub){ const sel=L.findIndex(e=>e.id===akt), zeig=mehr||sel>=5?L:L.slice(0,5);
  return `<div class="kxt-wahl">${[["",leer,""],...zeig.map(e=>[e.id,kxKatTitel(e),sub(e)])].map(([v,t,s])=>`<button type="button" class="kxt-w" data-act="${act}" data-v="${esc(v)}" aria-pressed="${akt===v}"><b>${esc(t)}</b>${s?`<small>${esc(s)}</small>`:""}</button>`).join("")}
    ${!mehr&&sel<5&&L.length>5?`<button type="button" class="kxt-w mehr" data-act="${act}Mehr"><b>Alle ${L.length} zeigen</b></button>`:""}</div>`; }
const kxKSub=e=>[e.name,typeof kxkMa==="function"&&kxkMa(e)!=null?`${kxZahl(kxkMa(e))} mA`:""].filter(Boolean).join(" · ");
const kxNSub=e=>[e.nt?`${e.nt} mA Ausgang`:"",e.name].filter(Boolean).join(" · ");
const kxAlsWahl=x=>x?{id:x.id||x.gk||"",name:x.name}:null;
function kxTopoDlg(){ const g=kxGebAkt(), S=KX_TP; if(!g||!S) return; const BB=kxBB(g);
  const nFeld=`<div class="knx-felder" style="grid-template-columns:1fr 1fr;margin-top:12px">${tf("kxTpMa","Strom des Netzteils",S.ma,{form:true,im:"numeric",sfx:"mA"})}${S.art==="linie"?tf("kxTpLen","Busleitung (optional)",S.len,{form:true,im:"numeric",sfx:"m"}):""}</div>`;
  if(S.art==="bb"){ dialog("Backbone",`<div class="lbl">Art</div><div class="kxk-f">${[["tp","TP – Bereichslinie 0.0"],["ip","IP – KNX IP Routing"]].map(([v,t])=>kxkChip("kxTpBA",v,t,S.bbart===v)).join("")}</div>
      ${S.bbart==="tp"?`<div class="lbl" style="margin-top:14px">Netzteil der Bereichslinie 0.0</div>${kxTpWahl("kxTpN",S.n,kxNetzteile(),"Noch nicht gewählt",S.nauf,kxNSub)}${nFeld}`:`<p class="meta" style="margin:12px 4px 0">Beim IP-Backbone sind die Bereichskoppler IP-Router, die Bereichslinie ist das Netzwerk – dort braucht es kein KNX-Netzteil.</p>`}`,
      `<span style="flex:1"></span><button class="btn-text" data-act="kxTpAbbr">Abbrechen</button><button class="btn-text" data-act="kxTpOk">Speichern</button>`,{breit:true}); return; }
  const l=S.art==="linie"&&kxLinie(g,S.id), b=S.art==="ber"?S.id:l.bereich, ip=BB.art==="ip"||S.art==="linie";
  const titel=S.art==="ber"?`Bereich ${b} – Koppler und Hauptlinie`:`Linie ${l.bereich}.${l.linie} – Topologie`;
  const kAdr=S.art==="ber"?`${b}.0.0`:`${l.bereich}.${l.linie}.0`;
  dialog(titel,`${S.art==="linie"&&l.linie===0?`<p class="meta" style="margin:0 4px 10px">Linie ${b}.0 ist die Hauptlinie – sie hat keinen Linienkoppler. Der Bereichskoppler steht beim Bereich.</p>`:`<div class="lbl">${S.art==="ber"?"Bereichskoppler":"Linienkoppler"} (Adresse ${esc(kAdr)})</div>${kxTpWahl("kxTpK",S.k,kxKoppler(ip),S.art==="ber"?"Kein Bereichskoppler":"Kein Koppler – einzelne Linie",S.kauf,kxKSub)}`}
    <div class="lbl" style="margin-top:14px">${S.art==="ber"?`Netzteil der Hauptlinie ${b}.0`:"Netzteil"}</div>${kxTpWahl("kxTpN",S.n,kxNetzteile(),"Noch nicht gewählt",S.nauf,kxNSub)}${nFeld}
    <p class="meta" style="margin:8px 4px 0">Koppler und Netzteile kommen aus dem KNX-Gerätekatalog. Der Ausgangsstrom des Netzteils wird übernommen, wenn der Katalog ihn kennt.</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="kxTpAbbr">Abbrechen</button><button class="btn-text" data-act="kxTpOk">Speichern</button>`,{breit:true}); }
function kxTpStart(art,id){ const g=kxGebAkt(); if(!g) return; const BB=kxBB(g); let k=null,n=null,len="";
  if(art==="linie"){ const l=kxLinie(g,id); if(!l) return; k=kxAlsWahl(l.koppler); n=l.netzteil; len=l.laenge?String(l.laenge):""; }
  if(art==="ber"){ const Be=kxBer(g,+id); k=kxAlsWahl(Be.koppler); n=Be.netzteil; id=+id; }
  if(art==="bb") n=BB.netzteil;
  KX_TP={art,id,k:k?k.id:"",kn:k?k.name:"",n:n?(n.id||n.gk||""):"",nn:n?n.name:"",ma:n&&n.ma?String(n.ma):"",len,bbart:BB.art,kauf:false,nauf:false};
  kxTopoDlg(); }
function kxTpMerken(){ if(!KX_TP) return; const a=document.getElementById("f_kxTpMa"), b=document.getElementById("f_kxTpLen"); if(a) KX_TP.ma=a.value; if(b) KX_TP.len=b.value; }
function kxTpOk(){ const g=kxGebAkt(), S=KX_TP; if(!g||!S) return; kxTpMerken();
  const ma=Math.round(+String(S.ma).replace(",",".")), len=Math.round(+String(S.len).replace(",","."));
  if(S.ma&&!(ma>0&&ma<=5000)){ toast("Strom des Netzteils in mA, z. B. 640"); return; }
  const ke=S.k&&kxkVon(S.k), ne=S.n&&kxkVon(S.n), kop=S.k?{id:S.k,name:ke?kxKatTitel(ke):S.kn}:null, nt=S.n?{id:S.n,name:ne?kxKatTitel(ne):S.nn,ma:ma>0?ma:null}:null;
  const BB=kxBB(g); let msg="";
  if(S.art==="bb"){ BB.art=S.bbart; if(S.bbart==="tp"&&nt) BB.netzteil=nt; else delete BB.netzteil; msg="Backbone gespeichert"; }
  if(S.art==="ber"){ const Be=kxBer(g,S.id); if(kop) Be.koppler=kop; else delete Be.koppler; if(nt) Be.netzteil=nt; else delete Be.netzteil; msg=`Bereich ${S.id} gespeichert`; }
  if(S.art==="linie"){ const l=kxLinie(g,S.id); if(!l) return; if(kop&&l.linie>0) l.koppler=kop; else delete l.koppler; if(nt) l.netzteil=nt; else delete l.netzteil; if(len>0) l.laenge=len; else delete l.laenge; msg=`Linie ${l.bereich}.${l.linie} gespeichert`; }
  kxSpeichern(g); KX_TP=null; closeOverlays(); render(); toast(msg); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="kxTp"],[data-act="kxTopo"]'); if(!b) return; const a=b.dataset.act; e.stopPropagation(); e.preventDefault();
  if(a==="kxTopo"){ kxTpStart("linie",b.dataset.id); return; }
  if(a==="kxTpB"){ kxTpStart("ber",b.dataset.v); return; }
  if(a==="kxTpBb"){ kxTpStart("bb",""); return; }
  if(a==="kxTpArt"){ const g=kxGebAkt(); if(!g) return; kxBB(g).art=b.dataset.v; if(b.dataset.v==="ip") delete g.knx.backbone.netzteil; kxSpeichern(g); render(); return; }
  if(!KX_TP) return; kxTpMerken();
  if(a==="kxTpK"){ KX_TP.k=b.dataset.v; kxTopoDlg(); return; }
  if(a==="kxTpN"){ KX_TP.n=b.dataset.v; const x=b.dataset.v&&kxkVon(b.dataset.v); KX_TP.ma=x&&x.nt?String(x.nt):""; kxTopoDlg(); if(b.dataset.v&&!(x&&x.nt)){ const f=document.getElementById("f_kxTpMa"); if(f) f.focus(); } return; }
  if(a==="kxTpBA"){ KX_TP.bbart=b.dataset.v; kxTopoDlg(); return; }
  if(a==="kxTpKMehr"){ KX_TP.kauf=true; kxTopoDlg(); return; }
  if(a==="kxTpNMehr"){ KX_TP.nauf=true; kxTopoDlg(); return; }
  if(a==="kxTpAbbr"){ KX_TP=null; closeOverlays(); return; }
  if(a==="kxTpOk"){ kxTpOk(); return; } },true);

/* ===== Programmfenster ===== */
function kxoRail(innen){ const lg=c=>(document.querySelector(".logo."+c)||{}).src||"";
  return `<nav class="vpo-rail" aria-label="KNX-Planung"><div class="vpo-rkopf">${lg("l-hell")?`<img class="vpo-logo hell" src="${esc(lg("l-hell"))}" alt="Elektro Irrgang"><img class="vpo-logo dunkel" src="${esc(lg("l-dunkel")||lg("l-hell"))}" alt="">`:`<b>Elektro Irrgang</b>`}</div>${innen}
    <span class="vpo-rlue"></span><button type="button" class="vpo-ni" data-act="vpoZurApp"><span class="vpo-ind">${icon("vpoApp")}</span><span>Zur App</span></button></nav>`; }
const kxoKopf=(t,s,li)=>`<header class="vpo-kopf vpo-pk"><div class="vpo-li">${li||""}</div><div class="vpo-mi"><b>${esc(t)}</b>${s?`<span> — ${esc(s)}</span>`:""}</div><div class="vpo-re">${nav.v==="pw"&&nav.s!=="katalog"?`<label class="vpo-such">${icon("vpSuche")}<input id="kxoQ" type="search" placeholder="Projekte und Kunden suchen" value="${esc(PW_Q)}" autocomplete="off"></label>`:""}${vpAvatar()}</div></header>`;
const kxoHuelle=(rail,kopf,inhalt,cls)=>`<div class="pw pw-bereich vpo pw-prog vpo-prog kxo">${rail}<div class="vpo-rechts">${kopf}<div class="vpo-seite" id="kxoSeite" role="main">${inhalt}</div></div></div>`;
/* Start: alle KNX-Projekte */
function kxoView(){ if(nav.s==="katalog"&&typeof kxoKatalog==="function") return kxoKatalog(); document.title="KNX-Planung · Elektro Irrgang"; const P=kxProjekte();
  const rail=kxoRail(`<button type="button" class="vpo-nb" data-act="kxNeu">${icon("add")}<span>Neues Projekt</span></button>
    <button type="button" class="vpo-ni" aria-current="page"><span class="vpo-ind">${icon("home")}</span><span>Projekte</span></button>
    <button type="button" class="vpo-ni" data-act="kxoSeite" data-v="katalog"><span class="vpo-ind">${icon("kxkKat")}</span><span>Gerätekatalog</span></button>
    <button type="button" class="vpo-ni" data-act="kxTypen"><span class="vpo-ind">${icon("kxListe")}</span><span>Gerätearten</span></button>
    <button type="button" class="vpo-ni" data-act="kxVorlAuf"><span class="vpo-ind">${icon("kxRaum")}</span><span>Raumvorlagen</span></button>
    <button type="button" class="vpo-ni" data-act="knxEti"><span class="vpo-ind">${icon("tag")}</span><span>Etiketten</span></button>`);
  return kxoHuelle(rail,kxoKopf("KNX-Planung",`${P.length} ${P.length===1?"Projekt":"Projekte"}`),`<div id="kxoInhalt">${kxoInhalt(P)}</div>`); }
function kxoInhalt(P){ const q=String(PW_Q||"").trim(), F=P.map(g=>({g,o:ecOrt(g.ortId)})).filter(({o})=>!q||suPasst(q,[o.titel,(o.kunde||{}).kdnr].join(" "))).sort((a,b)=>(b.g.knx.updated||b.g.updated||0)-(a.g.knx.updated||a.g.updated||0));
  const h=new Date().getHours(), gruss=h<11?"Guten Morgen":h<18?"Guten Tag":"Guten Abend", vn=typeof vpoVname==="function"?vpoVname():"";
  const alleG=P.flatMap(g=>g.knx.geraete||[]), bus=alleG.filter(d=>kxTyp(d.typ).bus), L=P.reduce((s,g)=>s+(g.knx.linien||[]).length,0);
  const zeile=({g,o})=>{ const G=g.knx.geraete||[], B=G.filter(d=>kxTyp(d.typ).bus), p=B.filter(d=>d.prog).length, LL=kxLinienSort(g), t=kxTopoTon(g), def=G.filter(d=>d.problem).length;
    return `<button type="button" class="vpo-z" data-act="kxAuf" data-g="${esc(g.id)}"><span class="vpo-zi">${icon("knx")}</span><span class="vpo-zn"><b>${esc(o.titel)}</b><small>${esc(LL.map(l=>l.bereich+"."+l.linie).join(", "))}</small></span><span class="vpo-zk">${esc(kxLinienKurz(LL))}</span>
      <span class="vpo-zz"><b>${G.length} Geräte</b>${B.length?`<small>${p} von ${B.length} programmiert</small>`:""}</span><span class="vpo-zd">${esc(vpoWann(g.knx.updated||g.updated||g.knx.created))}</span>
      <span class="vpo-zs">${def?pill("bad",`${def} defekt`):t==="bad"?pill("bad","Topologie prüfen"):t==="wip"?pill("wip","Topologie offen"):B.length&&p===B.length?pill("ok","programmiert"):""}</span></button>`; };
  const neu=`<div class="vpo-neu-r"><button type="button" class="vpo-nk" data-act="kxNeu"><span class="vpo-nki">${icon("add")}</span><b>Neues KNX-Projekt</b><small>Kunde wählen – Räume und Bauteile kommen aus der Gebäudetechnik</small></button>
    <button type="button" class="vpo-nk" data-act="kxoSeite" data-v="katalog"><span class="vpo-nki">${icon("kxkKat")}</span><b>Gerätekatalog</b><small>${typeof kxkAlle==="function"?kxkAlle().length:0} KNX-Geräte mit Daten aus dem Datenblatt – Hutschiene und extern</small></button>
    <button type="button" class="vpo-nk" data-act="kxTypen"><span class="vpo-nki">${icon("kxListe")}</span><b>Gerätearten und Ströme</b><small>Reihenfolge der Adressen im Raum und Busstrom laut Datenblatt</small></button>
    <button type="button" class="vpo-nk" data-act="knxEti"><span class="vpo-nki">${icon("tag")}</span><b>Etiketten für eine Linie</b><small>Adressbereich von Hand – für den Brother, 6 mm</small></button>
    ${typeof istEntwickler==="function"&&istEntwickler()?`<button type="button" class="vpo-nk" data-act="kxTest"><span class="vpo-nki">${icon("knx")}</span><b>Testprojekte</b><small>Bürogebäude, Klinik mit IP-Backbone, Einfamilienhaus · nur Entwickler</small></button>`:""}</div>`;
  const schritte=[["Projekt anlegen","Kunde und Standort wählen"],["Räume und Linien","welche Räume an welcher Linie hängen"],["Topologie","Koppler und Netzteil je Linie – die Ampel prüft Teilnehmer und Busstrom"],["Adressen und Etiketten","Raum für Raum vergeben, Etiketten drucken"],["Programmieren","in der ETS, zu zweit mit dem Handy vor Ort"]];
  return `<div class="vpo-breit"><section class="vpo-hero"><h1>${esc(gruss)}${vn?`, ${esc(vn)}`:""}</h1><p>KNX planen: Linien mit Koppler und Netzteil, physikalische Adressen, Etiketten und Programmieren zu zweit. Gruppenadressen bleiben in der ETS.</p></section>
    <div class="vpo-abs"><h2>Neu</h2></div>${neu}
    <div class="vpo-zwei"><section><div class="vpo-abs"><h2>${q?"Gefunden":"Projekte"}</h2></div>
      ${F.length?`<div class="vpo-tab"><div class="vpo-tk"><span></span><span>Projekt</span><span>Linien</span><span>Geräte</span><span>Bearbeitet</span><span>Status</span></div>${F.map(zeile).join("")}</div>`:`<p class="vpo-leer">${q?"Kein Projekt gefunden.":"Noch keine KNX-Projekte. Leg oben eins an."}</p>`}</section>
      <aside class="vpo-seitl"><div class="vpo-box"><h3>Überblick</h3><div class="vpo-zahl"><span><b>${P.length}</b>Projekte</span><span><b>${L}</b>Linien</span><span><b>${bus.length}</b>Busgeräte</span><span><b>${bus.filter(d=>d.prog).length}</b>programmiert</span></div></div>
        <div class="vpo-box"><h3>So geht’s</h3><ol class="vpo-schritte">${schritte.map(([a,b])=>`<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}</ol></div></aside></div></div>`; }
/* Projekt im Programmfenster: Reiter links in der Leiste */
function kxoProjekt(g){ const ar=typeof kxaAn==="function"&&kxaAn(), t0=kxTab(), t=t0==="geraete"&&ar?"raeume":t0, o=ecOrt(g.ortId), f=ar?null:kxFab(g), baum=t==="raeume"&&kxgBreit(), {title,sub}=baum||ar?{title:o.titel,sub:"KNX-Projekt"}:kxTitel(g); document.title=`${o.titel} · KNX-Planung · Elektro Irrgang`;
  const rail=kxoRail(`${f?`<button type="button" class="vpo-nb" data-act="${esc(f[0])}">${icon(f[2])}<span>${f[0]==="kxLinieNeu"?"Neue Linie":f[0]==="kxRaumNeu"?"Räume anlegen":esc(f[1])}</span></button>`:""}
    <button type="button" class="vpo-ni" data-act="kxoAlle"><span class="vpo-ind">${icon("back")}</span><span>Alle Projekte</span></button>
    ${KX_TABS.filter(x=>x[0]!=="geraete").map(([k,tt,i])=>`<button type="button" class="vpo-ni" data-act="kxTab" data-v="${k}" ${k===t?'aria-current="page"':""}><span class="vpo-ind">${icon(i)}</span><span>${esc(tt)}</span></button>`).join("")}`);
  if(ar) return kxoHuelle(rail,kxoKopf(title,sub),`<div class="kxo-in kxa-in">${kxaView(g)}</div>`,"");
  const li=nav.raum&&!(t==="raeume"&&kxgBreit())?`<button type="button" class="vpo-q" data-act="kxoZur" title="Zurück zu den Räumen">${icon("back")}</button>`:"";
  return kxoHuelle(rail,kxoKopf(title,nav.raum?sub:o.titel===title?"KNX-Projekt":sub,li),`<div class="kxo-in${t==="topo"||t==="raeume"?" breit":""}">${kxProjektView(g)}</div>`); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="kxo"]'); if(!b) return; const a=b.dataset.act; if(!/^kxo[A-Z]/.test(a)) return; e.stopPropagation(); e.preventDefault();
  if(a==="kxoAlle"){ go({v:"pw",k:"knx"}); return; }
  if(a==="kxoSeite"){ nav.s=b.dataset.v||""; PW_Q=""; render(); const m=document.getElementById("kxoSeite"); if(m) m.scrollTop=0; return; }
  if(a==="kxoZur"){ nav.raum=null; render(); return; } },true);
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="kxoQ"){ PW_Q=e.target.value; const m=document.getElementById("kxoInhalt"); if(m) m.innerHTML=kxoInhalt(kxProjekte()); } });

/* ===== Gebäudeansicht wie in der ETS (1.56.0, Max 30.11.2026) =====
   Reiter „Gebäude“ (bisher „Räume“). Am PC und iPad quer: links der Baum Gebäude → Bauteil → Etage → Bereich → Raum,
   rechts die Geräte des gewählten Knotens; ein Raum zeigt rechts die Begehung (zählen) und seine Geräte.
   Am Handy bleibt die gruppierte Raumliste mit Antippen in den Raum. */
const KXG={sel:"g",zu:new Set()};
const kxgBreit=()=>kxPC();   /* Baum wie in der ETS nur am PC – iPad/Handy: Liste wie in den Haupt-Apps */
function kxgBaum(g){ const B=g.bauteile||[], E=ecEtagen(g), mehrB=B.length>0;
  const raum=(r,e)=>({k:"r:"+r.id,t:r.name,typ:"raum",r,e,kinder:[]});
  const etage=e=>{ const Z=(e.bereiche||[]).map(z=>({k:"z:"+z.id,t:z.name,typ:"bereich",kinder:e.raeume.filter(r=>r.bereichId===z.id).map(r=>raum(r,e))})).filter(z=>z.kinder.length);
    return {k:"e:"+e.id,t:e.name||"Etage",typ:"etage",kinder:[...Z,...e.raeume.filter(r=>!r.bereichId||!(e.bereiche||[]).some(z=>z.id===r.bereichId)).map(r=>raum(r,e))]}; };
  const wurzel={k:"g",t:"Gebäude",typ:"geb",kinder:[]};
  if(mehrB){ B.forEach(b=>wurzel.kinder.push({k:"b:"+b.id,t:/^bauteil/i.test(b.name)?b.name:`Bauteil ${b.name}`,typ:"bauteil",kinder:E.filter(e=>e.bauteilId===b.id).map(etage)})); wurzel.kinder.push(...E.filter(e=>!e.bauteilId||!B.some(b=>b.id===e.bauteilId)).map(etage)); }
  else wurzel.kinder=E.map(etage);
  const zaehl=n=>{ if(n.typ==="raum"){ n.D=kxGeraete(g,n.r.id); } else { n.kinder.forEach(zaehl); n.D=n.kinder.flatMap(c=>c.D); } return n; };
  return zaehl(wurzel); }
function kxgFinde(n,k,pfad=[]){ if(n.k===k) return [...pfad,n]; for(const c of n.kinder){ const p=kxgFinde(c,k,[...pfad,n]); if(p) return p; } return null; }
const kxgTon=D=>D.some(d=>d.problem)?"bad":D.length&&D.every(kxFertig)?"ok":D.some(d=>d.prog||d.einb||d.pruef)?"wip":"";
const KXG_IC={geb:"gvGeb",bauteil:"gvGeb",etage:"kxListe",bereich:"kxUeb",raum:"kxRaum"};
function kxgKnoten(n,tiefe,sel){ const auf=!KXG.zu.has(n.k), hatK=n.kinder.length>0, an=n.k===sel;
  return `<div class="kxg-k" role="treeitem" aria-expanded="${hatK?auf:"false"}"><div class="kxg-z${an?" an":""}" style="--t:${tiefe}">
      ${hatK?`<button type="button" class="kxg-auf" data-act="kxgZu" data-v="${esc(n.k)}" aria-label="${auf?"zuklappen":"aufklappen"}">${icon("chev")}</button>`:`<span class="kxg-auf"></span>`}
      <button type="button" class="kxg-n" data-act="kxgSel" data-v="${esc(n.k)}"><span class="kxg-i ${kxgTon(n.D)}">${icon(KXG_IC[n.typ]||"kxRaum")}</span><span class="kxg-t">${esc(n.t)}</span>${n.D.length?`<small>${n.D.length}</small>`:""}</button></div>
    ${hatK&&auf?`<div role="group">${n.kinder.map(c=>kxgKnoten(c,tiefe+1,sel)).join("")}</div>`:""}</div>`; }
function kxGebView(g){ const W=kxgBaum(g); if(!W.kinder.length) return kxRaeumeView(g);
  const sel=nav.raum?"r:"+nav.raum:KXG.sel, pfad=kxgFinde(W,sel)||[W], n=pfad[pfad.length-1];
  if(n.k!==KXG.sel&&!nav.raum) KXG.sel=n.k;
  pfad.slice(0,-1).forEach(p=>KXG.zu.delete(p.k));   /* Weg zum gewählten Knoten immer aufgeklappt */
  const baum=`<nav class="kxg-baum" role="tree" aria-label="Gebäude">${kxgKnoten(W,0,n.k)}</nav>`;
  const B=n.D.filter(d=>kxTyp(d.typ).bus), L=kxLinienKurz(kxLinienSort(g).filter(l=>n.D.some(d=>(l.raeume||[]).includes(d.raumId)))).split(", ").filter(x=>x!=="keine Linie");
  const kopf=`<div class="kxg-kopf"><div class="kxg-pfad">${pfad.map((p,i)=>i<pfad.length-1?`<button type="button" data-act="kxgSel" data-v="${esc(p.k)}">${esc(p.t)}</button><span>›</span>`:`<b>${esc(p.t)}</b>`).join("")}</div>
    <div class="kxg-zahlen"><span><b>${n.D.length}</b>Geräte</span><span><b>${B.length}</b>Busgeräte</span><span><b>${B.filter(d=>kxPA(g,d)).length}</b>mit Adresse</span><span><b>${n.D.filter(d=>d.prog).length}</b>programmiert</span><span><b>${n.D.filter(kxFertig).length}</b>fertig</span>${L.length?`<span class="breit"><b>${esc(L.join(", "))}</b>Linie${L.length>1?"n":""}</span>`:""}</div></div>`;
  let rechts;
  if(n.typ==="raum") rechts=kxRaumView(g,n.r.id);
  else { const grp=new Map(); n.D.forEach(d=>{ if(!grp.has(d.raumId)) grp.set(d.raumId,[]); grp.get(d.raumId).push(d); });
    const leer=n.kinder.filter(c=>!c.D.length);
    rechts=`<div class="ec-spalte">${n.D.length?[...grp].map(([rid,D])=>`<div class="kxg-raum"><button type="button" class="kxg-rk" data-act="kxgSel" data-v="r:${esc(rid)}"><b>${esc(kxRaumTitel(g,rid))}</b><small>${D.length} ${D.length===1?"Gerät":"Geräte"}</small>${icon("chev")}</button>${kxGerListe(g,D)}</div>`).join("")
      :`<p class="kxg-leer">In ${esc(n.t)} sind noch keine Geräte erfasst. Einen Raum im Baum wählen und zählen.</p>`}
      ${leer.length&&n.D.length?`<p class="meta kxg-ohne">Ohne Geräte: ${esc(leer.map(c=>c.t).join(", "))}</p>`:""}</div>`; }
  return `<div class="kxg">${baum}<section class="kxg-rechts">${kopf}${rechts}</section></div>`; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="kxg"]'); if(!b) return; const a=b.dataset.act; if(!/^kxg[A-Z]/.test(a)) return; e.stopPropagation(); e.preventDefault();
  const v=b.dataset.v;
  if(a==="kxgZu"){ if(KXG.zu.has(v)) KXG.zu.delete(v); else KXG.zu.add(v); render(); return; }
  if(a==="kxgSel"){ if(v.startsWith("r:")){ nav.raum=v.slice(2); KXG.sel=v; } else { nav.raum=null; KXG.sel=v; } nav.tab="raeume"; render(); const m=document.getElementById("kxoSeite"); if(m) m.scrollTop=0; return; } },true);

/* ===== Produkte im Projekt (1.57.0, Max 30.11.2026): feste Geräte aus dem KNX-Katalog =====
   g.knx.produkte = [{id:Katalog-ID, typ:Geräteart (kxTypen-ID oder "kat:<Geräteart>"), std:true|false}]
   std = Standard für die Geräteart: beim Zählen bekommt jedes neue Gerät dieses Produkt (d.prod). Busstrom kommt dann aus dem Katalog. */
const KX_KAT_TYP={Schaltaktor:"schalt",Jalousieaktor:"jal",Dimmaktor:"dimm",Heizungsaktor:"heiz",Präsenzmelder:"praes",Bewegungsmelder:"bew",Raumtemperaturregler:"rtr",Taster:"tast",Binäreingang:"bin",Tasterschnittstelle:"bin",Display:"disp"};
const kxTypVonKat=kat=>{ const t=KX_KAT_TYP[kat]; return t&&kxTypen().some(x=>x.id===t)?t:"kat:"+kat; };
const kxProdNutz=(g,id)=>kxNorm(g).geraete.filter(d=>d.prod===id).length;
function kxProdMobil(g){ const P=kxNorm(g).produkte, E=P.map(p=>({p,e:typeof kxkVon==="function"?kxkVon(p.id):null})).filter(x=>x.e), T=kxTypen();
  if(!E.length) return `<div class="narrow"><div class="empty">${icon("kxkKat")}<h2>Noch keine Produkte</h2><p>Welche Geräte fest verbaut werden (z. B. MDT AKS-1616.03 als Schaltaktor), legst du ${kxAmPC} fest.</p></div></div>`;
  const reihen=[...new Set(E.map(x=>x.p.typ))].sort((a,b)=>{ const ia=T.findIndex(t=>t.id===a), ib=T.findIndex(t=>t.id===b); return (ia<0?99:ia)-(ib<0?99:ib)||String(a).localeCompare(String(b),"de"); });
  return `<div class="narrow">${reihen.map(ty=>`<div class="sec-lbl">${esc(kxTyp(ty).name)}</div>${ecListe(E.filter(x=>x.p.typ===ty).map(({p,e})=>{ const n=kxProdNutz(g,e.id), ma=typeof kxkMa==="function"?kxkMa(e):null;
      return ecLi({lead:`<b>${esc((typeof KXK_KURZ!=="undefined"&&KXK_KURZ[e.kat])||"··")}</b>`,kopf:esc(e.name||e.nr),text:esc([`${e.h} · ${e.nr}`,ma!=null?`${kxZahl(ma)} mA`:"",n?`${n}× im Projekt`:"noch nicht verwendet",p.std?"Standard":""].filter(Boolean).join(" · ")),act:"kxkAuf",id:e.id}); }))}`).join("")}
    <p class="meta" style="margin:16px 4px">Produkte festlegen und den Standard ändern geht ${kxAmPC}.</p></div>`; }
function kxProdView(g){ if(!kxPC()) return kxProdMobil(g); const P=kxNorm(g).produkte, E=P.map(p=>({p,e:typeof kxkVon==="function"?kxkVon(p.id):null})).filter(x=>x.e);
  const ohne=kxNorm(g).geraete.filter(d=>!d.prod&&P.some(p=>p.typ===d.typ&&p.std)).length;
  const T=kxTypen(), reihen=[...new Set(E.map(x=>x.p.typ))].sort((a,b)=>{ const ia=T.findIndex(t=>t.id===a), ib=T.findIndex(t=>t.id===b); return (ia<0?99:ia)-(ib<0?99:ib)||String(a).localeCompare(String(b),"de"); });
  const zeile=({p,e})=>{ const n=kxProdNutz(g,e.id), ma=typeof kxkMa==="function"?kxkMa(e):null;
    return `<div class="kxk-z kxp-z"><span class="kxk-si">${typeof kxkSymbolKlein==="function"?kxkSymbolKlein(e):""}</span>
      <button type="button" class="kxk-n kxp-n" data-act="kxkAuf" data-id="${esc(e.id)}"><b>${esc(e.name)}</b><small>${esc(e.h+" · "+e.nr)}</small></button>
      <span class="kxk-m">${esc([e.art==="reg"?"Hutschiene":"Extern",n?`${n} im Projekt`:"noch nicht verwendet"].join(" · "))}</span><span class="kxk-b${ma==null?" leer":""}">${ma==null?"–":esc(kxZahl(ma))+" mA"}</span>
      <span class="kxp-k"><button type="button" class="kxk-c" data-act="kxpStd" data-id="${esc(e.id)}" aria-pressed="${!!p.std}">Standard</button><button type="button" class="kxt-bt" data-act="kxpWeg" data-id="${esc(e.id)}" ${n?`title="Wird noch von ${n} Geräten verwendet"`:""}>Entfernen</button></span></div>`; };
  return `<div class="kxp">
    <div class="kxp-kopf"><p>Die Produkte, die in diesem Projekt verbaut werden. Das Produkt mit „Standard“ bekommt jedes neue Gerät seiner Art beim Zählen automatisch – den Busstrom rechnet die Topologie dann mit dem Wert aus dem Katalog.</p>
      <div class="kxp-kn"><button type="button" class="btn-filled" data-act="kxpNeu">${icon("add")}<span>Produkte hinzufügen</span></button>${ohne?`<button type="button" class="btn-tonal" data-act="kxpAlle">Standard auf ${ohne} Geräte ohne Produkt anwenden</button>`:""}</div></div>
    ${E.length?reihen.map(ty=>`<div class="kxp-g"><div class="sec-lbl">${esc(kxTyp(ty).name)}</div><div class="kxk-l">${E.filter(x=>x.p.typ===ty).map(zeile).join("")}</div></div>`).join("")
      :`<div class="empty">${icon("kxkKat")}<h2>Noch keine Produkte</h2><p>„Produkte hinzufügen“ öffnet den KNX-Gerätekatalog – z. B. MDT AKS-1616.03 als Schaltaktor und BE-TA55P4.02 als Taster.</p></div>`}</div>`; }
/* Auswahl aus dem Katalog (mehrere auf einmal) */
let KXP=null;
function kxpWahlListe(){ const g=kxGebAkt(); if(!g||!KXP) return ""; const drin=new Set(kxNorm(g).produkte.map(p=>p.id)), q=KXP.q.trim();
  const L=kxkAlle().filter(e=>e.art===KXP.art&&(!KXP.h||e.h===KXP.h)&&(!q||suPasst(q,e.h,e.nr,e.name,e.kat))).sort((a,b)=>a.h.localeCompare(b.h,"de")||KXK_KAT.indexOf(a.kat)-KXK_KAT.indexOf(b.kat)||String(a.nr).localeCompare(String(b.nr),"de",{numeric:true}));
  return L.length?L.slice(0,120).map(e=>{ const da=drin.has(e.id), an=da||KXP.sel.has(e.id), ma=kxkMa(e);
    return `<button type="button" class="kxp-w" data-act="kxpW" data-id="${esc(e.id)}" aria-pressed="${an}" ${da?"disabled":""}><span class="kxk-i">${esc(KXK_KURZ[e.kat]||"··")}</span><span class="kxk-n"><b>${esc(e.name)}</b><small>${esc([e.h,e.nr,e.kat,ma!=null?kxZahl(ma)+" mA":""].filter(Boolean).join(" · "))}</small></span><em>${da?"im Projekt":an?"ausgewählt":""}</em></button>`; }).join("")+(L.length>120?`<p class="meta" style="margin:8px 4px">${L.length-120} weitere – Suche eingrenzen</p>`:"")
    :`<p class="meta" style="margin:8px 4px">Nichts gefunden.</p>`; }
function kxpWahl(){ if(!KXP) KXP={art:"reg",h:"",q:"",sel:new Set()}; const H=[...new Set(kxkAlle().filter(e=>e.art===KXP.art).map(e=>e.h))].sort((a,b)=>a.localeCompare(b,"de"));
  dialog("Produkte hinzufügen",`<div class="kxp-d"><div class="kxk-tabs">${KXK_ART.map(([v,t])=>`<button type="button" data-act="kxpArt" data-v="${v}" aria-selected="${KXP.art===v}"><b>${t}</b></button>`).join("")}</div>
    <label class="vpo-such kxk-such">${icon("vpSuche")}<input id="kxpQ" type="search" placeholder="Bestellnummer, Bezeichnung" value="${esc(KXP.q)}" autocomplete="off"></label>
    <div class="kxk-f">${kxkChip("kxpH","","Alle",!KXP.h)}${H.map(h=>kxkChip("kxpH",h,h,KXP.h===h)).join("")}</div>
    <div class="kxp-wl" id="kxpRes">${kxpWahlListe()}</div></div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="kxpAbbr">Abbrechen</button><button class="btn-text" data-act="kxpOk" id="kxpOkB">${KXP.sel.size?`${KXP.sel.size} übernehmen`:"Übernehmen"}</button>`,{breit:true}); }
function kxpOk(){ const g=kxGebAkt(); if(!g||!KXP) return; const P=kxNorm(g).produkte; let n=0;
  KXP.sel.forEach(id=>{ if(P.some(p=>p.id===id)) return; const e=kxkVon(id); if(!e) return; const typ=kxTypVonKat(e.kat); P.push({id,typ,std:!P.some(p=>p.typ===typ&&p.std)}); n++; });
  KXP=null; kxSpeichern(g); closeOverlays(); render(); toast(n?`${n} Produkt${n===1?"":"e"} hinzugefügt`:"Nichts ausgewählt"); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="kxp"]'); if(!b) return; const a=b.dataset.act; if(!/^kxp[A-Z]/.test(a)) return; e.stopPropagation(); e.preventDefault();
  const g=kxGebAkt(); if(!g) return; const P=kxNorm(g).produkte;
  if(a==="kxpNeu"){ KXP=null; kxpWahl(); return; }
  if(a==="kxpArt"){ KXP.art=b.dataset.v; KXP.h=""; kxpWahl(); return; }
  if(a==="kxpH"){ KXP.h=b.dataset.v; kxpWahl(); return; }
  if(a==="kxpW"){ const id=b.dataset.id; if(KXP.sel.has(id)) KXP.sel.delete(id); else KXP.sel.add(id); const an=KXP.sel.has(id); b.setAttribute("aria-pressed",String(an)); const em=b.querySelector("em"); if(em) em.textContent=an?"ausgewählt":""; const ok=document.getElementById("kxpOkB"); if(ok) ok.textContent=KXP.sel.size?`${KXP.sel.size} übernehmen`:"Übernehmen"; return; }
  if(a==="kxpAbbr"){ KXP=null; closeOverlays(); return; }
  if(a==="kxpOk"){ kxpOk(); return; }
  if(a==="kxpStd"){ const p=P.find(x=>x.id===b.dataset.id); if(!p) return; const an=!p.std; P.filter(x=>x.typ===p.typ).forEach(x=>x.std=false); p.std=an; kxSpeichern(g); render(); return; }
  if(a==="kxpWeg"){ const id=b.dataset.id, n=kxProdNutz(g,id); g.knx.produkte=P.filter(x=>x.id!==id); if(n) g.knx.geraete.forEach(d=>{ if(d.prod===id) delete d.prod; }); kxSpeichern(g); render(); toast(n?`Entfernt – ${n} Geräte haben jetzt kein Produkt mehr`:"Entfernt"); return; }
  if(a==="kxpAlle"){ let n=0; kxNorm(g).geraete.forEach(d=>{ if(d.prod) return; const sp=P.find(p=>p.typ===d.typ&&p.std); if(sp){ d.prod=sp.id; n++; } }); kxSpeichern(g); render(); toast(`${n} Geräte haben jetzt ein Produkt`); return; } },true);
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="kxpQ"&&KXP){ KXP.q=e.target.value; const r=document.getElementById("kxpRes"); if(r) r.innerHTML=kxpWahlListe(); } });

/* ===== Testprojekte mit echter Topologie (1.57.0, nur Entwickler) =====
   Klinik am Park: IP-Backbone, 3 Bauteile = 3 Bereiche, je Etage eine Linie, Hauptlinien mit Technik, absichtlich ein paar Fehler
   (überfüllte Linie, zu kleines Netzteil, Hauptlinie ohne Netzteil). Einfamilienhaus: eine Linie, alles im Rahmen.
   Echte Datensätze wie das Bürogebäude (werden abgeglichen); Kunden „Testkunde KNX (…)“ – dürfen gelöscht werden. */
const kxKt=id=>{ const e=typeof kxkVon==="function"&&kxkVon(id); return e?{id,name:`${e.h} · ${e.nr}`,...(e.nt?{ma:e.nt}:{})}:{id,name:id}; };
function kxTestBau(D){ const kid=D.kunde.id; saveRec("kunden",{art:"gewerbe",kdnr:"TEST-KNX",strasse:"Teststraße 1",plz:"51545",ort:"Waldbröl",notiz:"Testdaten für die KNX-Planung – darf gelöscht werden.",...D.kunde},!(DB.kunden.get(kid)&&!DB.kunden.get(kid).deleted));
  const gid=ecGebId("k:"+kid), alt=DB.gebaeude.get(gid), g={id:gid,ortId:"k:"+kid}; let n=0; const id=x=>`${D.p}-${x}`;
  g.bauteile=(D.bauteile||[]).map(b=>({id:id("b"+b.k),name:b.name}));
  const geraete=[], linien=new Map(), produkte=[];
  const lin=key=>{ if(!linien.has(key)){ const [b,l]=key.split(".").map(Number), def=(D.linien||{})[key]||{}; linien.set(key,{id:id("l"+key),bereich:b,linie:l,start:1,raeume:[],...(def.koppler?{koppler:kxKt(def.koppler)}:{}),...(def.netzteil?{netzteil:kxKt(def.netzteil)}:{}),...(def.laenge?{laenge:def.laenge}:{})}); } return linien.get(key); };
  g.etagen=D.etagen.map(E=>{ const e={id:id("e"+E.k),name:E.name,ebene:E.ebene,...(E.bauteil?{bauteilId:id("b"+E.bauteil)}:{}),raeume:[],bereiche:(E.zonen||[]).map(z=>({id:id(`z${E.k}${z}`),name:z}))};
    E.raeume.forEach(([name,linie,G,zone],i)=>{ const r={id:id(`r${E.k}-${i+1}`),name,...(E.bauteil?{bauteilId:id("b"+E.bauteil)}:{}),...(zone?{bereichId:id(`z${E.k}${zone}`)}:{})}; e.raeume.push(r); lin(linie).raeume.push(r.id);
      G.forEach(([typ,prod,anz,zst])=>{ for(let k=0;k<(anz||1);k++) geraete.push({id:id("d"+(++n)),raumId:r.id,typ,zustand:zst||"neu",created:Date.now()+n,...(prod?{prod}:{})});
        if(prod&&!produkte.some(p=>p.id===prod)) produkte.push({id:prod,typ,std:!produkte.some(p=>p.typ===typ&&p.std)}); }); });
    return e; });
  ecGebNorm(g); g.knx={an:true,created:alt&&alt.knx&&alt.knx.created||Date.now(),linien:[...linien.values()],geraete,produkte,backbone:{art:D.backbone||"tp",...(D.bbNetzteil?{netzteil:kxKt(D.bbNetzteil)}:{})},bereiche:{}};
  Object.entries(D.bereiche||{}).forEach(([b,v])=>{ g.knx.bereiche[b]={...(v.koppler?{koppler:kxKt(v.koppler)}:{}),...(v.netzteil?{netzteil:kxKt(v.netzteil)}:{})}; });
  g.knx.linien.forEach(l=>{ let nr=l.start; kxSort(g,geraete.filter(d=>l.raeume.includes(d.raumId)&&kxTyp(d.typ).bus)).forEach(d=>{ d.nr=nr++; }); });
  saveRec("gebaeude",g,!alt); return g; }
const KX_TESTS=[
  {k:"buero",t:"Bürogebäude",s:"Bauteil B, Level 3 und 4 · Linien 5.1–5.3 und 6.1–6.3 · ohne Produkte – zum Ausprobieren von „Programmieren zu zweit“",kid:"test-knx-kunde"},
  {k:"klinik",t:"Klinik am Park",s:"IP-Backbone · 3 Bauteile = Bereiche 1–3 · je Etage eine Linie · MDT · mit absichtlichen Fehlern in der Topologie",kid:"test-knx-klinik"},
  {k:"efh",t:"Einfamilienhaus Wiesengrund",s:"Eine Linie 1.1 · KG, EG, OG · MDT · Altbestand Merten im Keller",kid:"test-knx-efh"}];
function kxTestKlinik(){ const M=x=>"MDT:"+x, zimmer=(nr,linie)=>[`${nr} Patientenzimmer`,linie,[["praes",M("SCN-P360D3.03")],["tast",M("BE-TA55P4.02"),2],["rtr",M("SCN-RTR55S.01")]],"Station"];
  const etage=(bt,ber,k,name,ebene,anzZ,extra)=>{ const li=`${ber}.${ebene+1}`, R=[];
    R.push([`UV ${bt}${ebene}`,li,[["schalt",M("AKS-1616.03"),2],["jal",M("JAL-0810.02"),2],["heiz",M("AKH-0800.03"),2],["bin",M("BE-08000.02")]],"Technik"]);
    for(let i=1;i<=anzZ;i++) R.push(zimmer(`${bt} ${ebene}.${String(i).padStart(2,"0")}`,li));
    R.push([`Stationszimmer ${bt}${ebene}`,li,[["praes",M("SCN-P360D3.03")],["tast",M("BE-TA55P6.02"),2],["rtr",M("SCN-RTR55S.01")]],"Station"]);
    R.push([`Flur ${bt}${ebene}`,li,[["praes",M("SCN-P360D3.03"),4],["tast",M("BE-TA55P2.02"),2]],"Station"]);
    if(extra) R.push(...extra);
    return {k:`${bt}${ebene}`,name,ebene,bauteil:bt,zonen:["Technik","Station"],raeume:R}; };
  const tech=(bt,ber)=>[`Technikzentrale ${bt}`,`${ber}.0`,[["kat:Wetterstation",bt==="A"?M("SCN-WS3HW.01"):null],["kat:Visualisierung",M("VC-EASY.03")],["kat:Logik",M("SCN-LOG1.02")]].filter(x=>x[1]),"Technik"];
  return kxTestBau({p:"tkl",kunde:{id:"test-knx-klinik",name:"Testkunde KNX (Klinik am Park)"},backbone:"ip",
    bauteile:[{k:"A",name:"A"},{k:"B",name:"B"},{k:"C",name:"C"}],
    bereiche:{1:{koppler:M("SCN-IP100.03"),netzteil:M("STV-0320.02")},2:{koppler:M("SCN-IP100.03")},3:{koppler:M("SCN-IP100.03"),netzteil:M("STV-0320.02")}},
    linien:{"1.0":{netzteil:M("STV-0320.02")},"1.1":{koppler:M("SCN-LK001.03"),netzteil:M("STV-0640.02"),laenge:380},"1.2":{koppler:M("SCN-LK001.03"),netzteil:M("STV-0640.02"),laenge:420},"1.3":{koppler:M("SCN-LK001.03"),netzteil:M("STV-0640.02")},
      "2.0":{},"2.1":{koppler:M("SCN-LK001.03"),netzteil:M("STV-0640.02")},"2.2":{koppler:M("SCN-LK001.03"),netzteil:M("STV-0640.02")},"2.3":{koppler:M("SCN-LK001.03"),netzteil:M("STV-0160.02")},
      "3.0":{netzteil:M("STV-0320.02")},"3.1":{koppler:M("SCN-LK001.03"),netzteil:M("STV-0640.02")},"3.2":{koppler:M("SCN-LK001.03"),netzteil:M("STV-0640.02")},"3.3":{koppler:M("SCN-LK001.03"),netzteil:M("STV-0640.02"),laenge:1120},"3.4":{koppler:M("SCN-LK001.03"),netzteil:M("STV-0640.02")}},
    etagen:[etage("A",1,"A0","Erdgeschoss",0,6,[tech("A",1)]),etage("A",1,"A1","1. Obergeschoss",1,8),etage("A",1,"A2","2. Obergeschoss",2,8),
      etage("B",2,"B0","Erdgeschoss",0,6,[tech("B",2)]),etage("B",2,"B1","1. Obergeschoss",1,8),etage("B",2,"B2","2. Obergeschoss",2,8),
      etage("C",3,"C0","Erdgeschoss",0,6,[tech("C",3)]),etage("C",3,"C1","1. Obergeschoss",1,8),etage("C",3,"C2","2. Obergeschoss",2,8),etage("C",3,"C3","3. Obergeschoss",3,14)]}); }
function kxTestEfh(){ const M=x=>"MDT:"+x, L="1.1";
  return kxTestBau({p:"tef",kunde:{id:"test-knx-efh",art:"privat",name:"Testkunde KNX (Einfamilienhaus Wiesengrund)"},backbone:"tp",
    linien:{"1.1":{netzteil:M("STV-0640.02"),laenge:260}},
    etagen:[{k:"KG",name:"Keller",ebene:-1,raeume:[["HWR / Technik",L,[["schalt",M("AKS-1616.03")],["jal",M("JAL-0810.02")],["heiz",M("AKH-0800.03")],["dimm",M("AKD-0401.02")],["bin",M("BE-08000.02")],["kat:Logik",M("SCN-LOG1.02")]]],
        ["Werkstatt",L,[["tast",M("BE-TA55P2.02")],["schalt","Merten:MTN647893",1,"vorhanden"]]],["Kellerflur",L,[["bew",M("SCN-BWM55.02")]]]]},
      {k:"EG",name:"Erdgeschoss",ebene:0,raeume:[["Diele",L,[["praes",M("SCN-P360D3.03")],["tast",M("BE-TA55P4.02")]]],["Wohnen",L,[["tast",M("BE-TA55P6.02"),2],["rtr",M("SCN-RTR55S.01")]]],["Essen",L,[["tast",M("BE-TA55P4.02")]]],
        ["Küche",L,[["tast",M("BE-TA55P4.02")],["rtr",M("SCN-RTR55S.01")]]],["Gäste-WC",L,[["bew",M("SCN-BWM55.02")]]],["Arbeiten",L,[["tast",M("BE-TA55P4.02")],["rtr",M("SCN-RTR55S.01")]]],["Terrasse",L,[["kat:Wetterstation",M("SCN-WS3HW.01")]]]]},
      {k:"OG",name:"Obergeschoss",ebene:1,raeume:[["Flur OG",L,[["praes",M("SCN-P360D3.03")],["tast",M("BE-TA55P2.02")]]],["Schlafen",L,[["tast",M("BE-TA55P6.02")],["rtr",M("SCN-RTR55S.01")]]],["Kind 1",L,[["tast",M("BE-TA55P4.02")],["rtr",M("SCN-RTR55S.01")]]],
        ["Kind 2",L,[["tast",M("BE-TA55P4.02")],["rtr",M("SCN-RTR55S.01")]]],["Bad",L,[["tast",M("BE-TA55P4.02")],["rtr",M("SCN-RTR55S.01")],["praes",M("SCN-P360D3.03")]]],["Ankleide",L,[["bew",M("SCN-BWM55.02")]]]]}]}); }
function kxTestDlg(){ const da=k=>kxProjekte().some(g=>g.ortId==="k:"+k);
  dialog("Testprojekte",`<p class="meta" style="margin:0 4px 10px">Nur für Entwickler. Ist ein Projekt schon da, wird es neu aufgebaut (das Bürogebäude nur zurückgesetzt).</p><div class="kxt-wahl kxt-test">${KX_TESTS.map(t=>`<button type="button" class="kxt-w" data-act="kxTestW" data-v="${t.k}"><b>${esc(t.t)}${da(t.kid)?" – neu aufbauen":""}</b><small>${esc(t.s)}</small></button>`).join("")}</div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>`,{breit:true}); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="kxTestW"]'); if(!b) return; e.stopPropagation(); e.preventDefault(); closeOverlays();
  const v=b.dataset.v; if(v==="buero"){ kxTestprojekt(); return; }
  const g=v==="klinik"?kxTestKlinik():kxTestEfh(); toast(`${(KX_TESTS.find(t=>t.k===v)||{}).t} angelegt – ${g.knx.geraete.length} Geräte, ${g.knx.linien.length} ${g.knx.linien.length===1?"Linie":"Linien"}`); go({v:"kx",g:g.id,tab:"topo"}); },true);
