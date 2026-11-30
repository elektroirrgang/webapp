/* ===== KNX-Planung als eigenes Programm im Bereich „Pläne“ – 1.54.0 (Max 30.11.2026) =====
   Der Reiter „KNX“ der Seitenleiste ist weg. Am PC öffnet die Kachel „KNX-Planung“ ein eigenes Fenster (wie Verteiler- und Gebäudepläne),
   am Handy/iPad die Projektliste in der App. Daten unverändert im Gebäude (g.knx), dazu je Linie:
     l.koppler  = {gk,name}            Linienkoppler aus dem Gerätekatalog (Adresse x.y.0) – fehlt = Linie ohne Koppler
     l.netzteil = {gk,name,ma}         Spannungsversorgung; ma aus Bezeichnung/Bestellnummer, sonst von Hand
     l.laenge   = Meter Busleitung (von Hand, optional)
   Gerätearten (einstellungen/knx) haben neu „ma“ = Stromaufnahme am Bus laut Datenblatt. Ohne Wert gilt der Strom als unbekannt – nichts wird geschätzt.
   Gruppenadressen bleiben in der ETS. */
Object.assign(IC,{kxTopo:"M22 11V3h-7v3H9V3H2v8h7V8h2v10h4v3h7v-8h-7v3h-2V8h2v3z"});
/* ---- Katalog: Linienkoppler und KNX-Spannungsversorgungen ---- */
const kxGkName=a=>[a.manufacturer,a.model].filter(Boolean).join(" · ");
function kxGkKoppler(){ return typeof GK_INDEX==="undefined"?[]:GK_INDEX.filter(a=>a.category==="KNX - Koppler").sort((a,b)=>kxGkName(a).localeCompare(kxGkName(b),"de")); }
/* Strom einer Spannungsversorgung – nur was in Bezeichnung oder Bestellnummer steht (MDT STV-0640 = 640 mA, Merten 684064 = 640 mA) */
function kxNtMa(a){ const m=String(a.model||""), x=/(\d{3,4})\s*mA\b/i.exec(m); if(x) return +x[1];
  let y=/^ST[A-Z]-0?(\d{3,4})\b/.exec(m); if(a.manufacturer==="MDT"&&y) return +y[1];
  y=/^(?:MTN)?6840(32|64)\b/.exec(m); if(y) return y[1]==="32"?320:640;
  return null; }
function kxGkNetzteile(){ if(typeof GK_INDEX==="undefined") return [];
  return GK_INDEX.filter(a=>a.category==="Versorgen - Spannungsversorgungen"&&(/knx/i.test(a.model)||/spannungsversorgung\s+\d+\s*mA/i.test(a.model)||(a.manufacturer==="MDT"&&/^ST[A-Z]-\d/.test(a.model))||/^MTN684\d{3}$/.test(a.model)||/^5WG1 125/.test(a.model)))
    .sort((a,b)=>kxGkName(a).localeCompare(kxGkName(b),"de")); }
/* ---- Berechnung je Linie ---- */
const KX_MAX_TN=64, KX_MAX_LEN=1000;
const kxMaVon=t=>t&&t.ma!=null&&t.ma!==""&&isFinite(+t.ma)?+t.ma:null;
function kxTopoLinie(g,l){ const D=kxNorm(g).geraete.filter(d=>(l.raeume||[]).includes(d.raumId)&&kxTyp(d.typ).bus), tn=D.length+(l.koppler?1:0);
  let ma=0; const unb=new Map(); D.forEach(d=>{ const t=kxTyp(d.typ), m=kxMaVon(t); if(m==null) unb.set(t.name,(unb.get(t.name)||0)+1); else ma+=m; });
  const nt=l.netzteil&&+l.netzteil.ma>0?+l.netzteil.ma:0, nr=D.map(d=>d.nr).filter(n=>n!=null&&n!=="").map(Number), nmax=nr.length?Math.max(...nr):0, nmin=nr.length?Math.min(...nr):0;
  const H=[];   /* Hinweise: [ton,text] */
  if(tn>KX_MAX_TN) H.push(["bad",`${tn} Teilnehmer – mehr als ${KX_MAX_TN} je Liniensegment: Linienverstärker oder zweite Linie`]);
  else if(tn>KX_MAX_TN*.8) H.push(["wip",`${tn} von ${KX_MAX_TN} Teilnehmern – kaum Reserve für spätere Geräte`]);
  if(!l.netzteil) H.push(["wip","Noch kein Netzteil gewählt"]);
  else if(!nt) H.push(["wip","Strom des Netzteils fehlt – unter „Bearbeiten“ eintragen"]);
  else if(!unb.size&&ma>nt) H.push(["bad",`Busstrom ${ma} mA – mehr als das Netzteil liefert (${nt} mA)`]);
  else if(!unb.size&&ma>nt*.8) H.push(["wip",`Busstrom ${ma} von ${nt} mA – wenig Reserve`]);
  if(unb.size) H.push(["",`Strom unbekannt für ${[...unb].map(([n,z])=>`${z}× ${n}`).join(", ")}`]);
  if(nmax>255) H.push(["bad",`Adresse ${l.bereich}.${l.linie}.${nmax} – über 255 geht nicht`]);
  if(+l.laenge>KX_MAX_LEN) H.push(["bad",`${l.laenge} m Busleitung – mehr als ${KX_MAX_LEN} m je Segment`]);
  if(!(l.raeume||[]).length) H.push(["wip","Der Linie sind noch keine Räume zugeordnet"]);
  if(!l.koppler&&kxNorm(g).linien.length>1) H.push(["wip","Kein Linienkoppler – bei mehreren Linien verbindet er die Linie mit der Hauptlinie"]);
  const ton=H.some(h=>h[0]==="bad")?"bad":H.some(h=>h[0]==="wip")?"wip":unb.size?"":"ok";
  return {D,tn,ma,unb,nt,nmin,nmax,H,ton}; }
/* Busgeräte in Räumen ohne Linie */
const kxOhneLinie=g=>kxNorm(g).geraete.filter(d=>kxTyp(d.typ).bus&&!kxLinieVonRaum(g,d.raumId));
const kxLinienSort=g=>kxNorm(g).linien.slice().sort((a,b)=>a.bereich-b.bereich||a.linie-b.linie);
function kxTopoTon(g){ const L=kxNorm(g).linien; if(!L.length) return ""; const T=L.map(l=>kxTopoLinie(g,l).ton); return T.includes("bad")||kxOhneLinie(g).length?"bad":T.includes("wip")?"wip":T.includes("")?"":"ok"; }
/* ---- Reiter „Topologie“ ---- */
const kxBalken=(w,max,ton)=>`<span class="kxt-bal ${ton||""}"><i style="width:${Math.max(0,Math.min(100,max?w/max*100:0)).toFixed(1)}%"></i></span>`;
function kxTopoView(g){ const L=kxLinienSort(g), O=kxOhneLinie(g), T=kxTypen().filter(t=>t.bus), Tu=T.filter(t=>kxMaVon(t)==null);
  if(!L.length) return `<div class="narrow"><div class="empty">${icon("kxTopo")}<h2>Noch keine Linie</h2><p>Eine Linie fasst Räume zusammen, z. B. Raum 403–407 = Linie 6.1. Danach Koppler und Netzteil wählen – die Ampel zeigt Teilnehmer und Busstrom.</p><p><button type="button" class="btn-filled" data-act="kxLinieNeu">${icon("add")}<span>Linie anlegen</span></button></p></div></div>`;
  const B=new Map(); L.forEach(l=>{ if(!B.has(l.bereich)) B.set(l.bereich,[]); B.get(l.bereich).push(l); });
  const karte=l=>{ const x=kxTopoLinie(g,l), R=(l.raeume||[]).map(rid=>{ const n=kxRaumTitel(g,rid), z=typeof gvNr==="function"?gvNr(n):null; return z&&z.nr?z.nr:n; }), adr=x.nmax?`${l.bereich}.${l.linie}.${x.nmin} – ${l.bereich}.${l.linie}.${x.nmax}`:"noch keine vergeben";
    const tnTon=x.tn>KX_MAX_TN?"bad":x.tn>KX_MAX_TN*.8?"wip":"ok", maTon=!x.nt||x.unb.size?"":x.ma>x.nt?"bad":x.ma>x.nt*.8?"wip":"ok";
    return `<article class="kxt-l ${x.ton}"><header class="kxt-lk"><i title="${x.ton==="bad"?"Fehler":x.ton==="wip"?"prüfen":x.ton==="ok"?"in Ordnung":"Strom unbekannt"}"></i><b>${esc(l.bereich+"."+l.linie)}</b><span>${R.length} ${R.length===1?"Raum":"Räume"}</span>
        <button type="button" class="kxt-bt" data-act="kxTopo" data-id="${esc(l.id)}">${icon("edit")}<span>Bearbeiten</span></button></header>
      <p class="kxt-r">${esc(R.length?R.join(", "):"Noch keine Räume – unter „Übersicht“ die Linie öffnen")}</p>
      <div class="kxt-zl"><span class="kxt-zi">${icon("kxTopo")}</span><span class="kxt-zt"><small>Linienkoppler · ${esc(l.bereich+"."+l.linie)}.0</small><b>${l.koppler?esc(l.koppler.name):"keiner"}</b></span></div>
      <div class="kxt-zl"><span class="kxt-zi">${icon("knx")}</span><span class="kxt-zt"><small>Netzteil</small><b>${l.netzteil?esc(l.netzteil.name)+(x.nt?` · ${x.nt} mA`:" · Strom fehlt"):"nicht gewählt"}</b></span></div>
      <div class="kxt-m"><span class="kxt-ml"><span>Teilnehmer</span><b>${x.tn} / ${KX_MAX_TN}</b></span>${kxBalken(x.tn,KX_MAX_TN,tnTon)}</div>
      <div class="kxt-m"><span class="kxt-ml"><span>Busstrom</span><b>${x.unb.size?(x.ma?`≥ ${x.ma} mA`:"unbekannt"):`${x.ma} mA`}${x.nt?` / ${x.nt} mA`:""}</b></span>${kxBalken(x.ma,x.nt||x.ma||1,maTon)}</div>
      <div class="kxt-zl kxt-kl"><span class="kxt-zt"><small>Adressen</small><b>${esc(adr)}</b></span>${l.laenge?`<span class="kxt-zt"><small>Busleitung</small><b>${esc(String(l.laenge))} m</b></span>`:""}</div>
      ${x.H.length?`<ul class="kxt-h">${x.H.map(([t,s])=>`<li class="${t}">${esc(s)}</li>`).join("")}</ul>`:`<p class="kxt-gut">${icon("check")}Alles im Rahmen</p>`}</article>`; };
  const kopf=`<div class="kxt-info">${O.length?`<div class="kxt-warn bad">${icon("warn")}<span><b>${O.length} Busgerät${O.length===1?"":"e"} ohne Linie</b> – die Räume gehören noch zu keiner Linie und bekommen keine Adresse.</span><button type="button" class="btn-tonal" data-act="kxTab" data-v="raeume">Räume</button></div>`:""}
    ${Tu.length?`<div class="kxt-warn">${icon("info")}<span><b>Strom fehlt bei ${Tu.length} Geräteart${Tu.length===1?"":"en"}:</b> ${esc(Tu.length>4?`${Tu.slice(0,3).map(t=>t.name).join(", ")} und ${Tu.length-3} weitere`:Tu.map(t=>t.name).join(", "))}. Wert aus dem Datenblatt eintragen, dann rechnet die Ampel den Busstrom.</span><button type="button" class="btn-tonal" data-act="kxTypen">Ströme eintragen</button></div>`:""}</div>`;
  return `<div class="kxt">${kopf}${[...B].map(([b,LL])=>`<section class="kxt-ber"><div class="kxt-hl"><b>Bereich ${esc(String(b))}</b><span>${B.size>1?`Bereichskoppler ${esc(String(b))}.0.0 · `:""}Hauptlinie ${esc(String(b))}.0</span></div>
      <div class="kxt-ls">${LL.map(karte).join("")}</div></section>`).join("")}
    <p class="meta kxt-fuss">Grenzen je Liniensegment: ${KX_MAX_TN} Teilnehmer, ${KX_MAX_LEN} m Busleitung, Netzteil bis Gerät höchstens 350 m, Gerät bis Gerät höchstens 700 m. Der Linienkoppler zählt als Teilnehmer. Gruppenadressen bleiben in der ETS.</p></div>`; }
/* ---- Dialog: Koppler, Netzteil, Länge einer Linie (Auswahl als Liste, kein Systemmenü) ---- */
let KX_TP=null;
function kxTopoDlg(id){ const g=kxGebAkt(), l=g&&kxLinie(g,id); if(!l) return;
  if(!KX_TP||KX_TP.id!==id) KX_TP={id,k:l.koppler?l.koppler.gk||"":"",kn:l.koppler?l.koppler.name:"",n:l.netzteil?l.netzteil.gk||"":"",nn:l.netzteil?l.netzteil.name:"",ma:l.netzteil&&l.netzteil.ma?String(l.netzteil.ma):"",len:l.laenge?String(l.laenge):"",kauf:false,nauf:false};
  const S=KX_TP, K=kxGkKoppler(), N=kxGkNetzteile();
  const wahl=(act,akt,L,leer,mehr)=>`<div class="kxt-wahl">${[["",leer,""],...L.map(a=>[a.id,kxGkName(a),act==="kxTpN"&&kxNtMa(a)&&!/mA\b/.test(a.model)?`${kxNtMa(a)} mA`:""])].slice(0,mehr?999:6).map(([v,t,s])=>`<button type="button" class="kxt-w" data-act="${act}" data-v="${esc(v)}" aria-pressed="${akt===v}"><b>${esc(t)}</b>${s?`<small>${esc(s)}</small>`:""}</button>`).join("")}
      ${!mehr&&L.length+1>6?`<button type="button" class="kxt-w mehr" data-act="${act}Mehr"><b>Alle ${L.length} zeigen</b></button>`:""}</div>`;
  dialog(`Linie ${l.bereich}.${l.linie} – Topologie`,`<div class="lbl">Linienkoppler (Adresse ${esc(l.bereich+"."+l.linie)}.0)</div>${wahl("kxTpK",S.k,K,"Kein Koppler – einzelne Linie",S.kauf||K.findIndex(a=>a.id===S.k)>=5)}
    <div class="lbl" style="margin-top:14px">Netzteil</div>${wahl("kxTpN",S.n,N,"Noch nicht gewählt",S.nauf||N.findIndex(a=>a.id===S.n)>=5)}
    <div class="knx-felder" style="grid-template-columns:1fr 1fr;margin-top:12px">${tf("kxTpMa","Strom des Netzteils",S.ma,{form:true,im:"numeric",sfx:"mA"})}${tf("kxTpLen","Busleitung (optional)",S.len,{form:true,im:"numeric",sfx:"m"})}</div>
    <p class="meta" style="margin:8px 4px 0">Der Strom kommt aus der Bezeichnung oder Bestellnummer, wenn sie ihn nennt – sonst bitte aus dem Datenblatt eintragen.</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="kxTpAbbr">Abbrechen</button><button class="btn-text" data-act="kxTpOk">Speichern</button>`,{breit:true}); }
function kxTpMerken(){ if(!KX_TP) return; const a=document.getElementById("f_kxTpMa"), b=document.getElementById("f_kxTpLen"); if(a) KX_TP.ma=a.value; if(b) KX_TP.len=b.value; }
function kxTpOk(){ const g=kxGebAkt(), S=KX_TP, l=g&&S&&kxLinie(g,S.id); if(!l) return; kxTpMerken();
  const ka=S.k&&GK_MAP.get(S.k), na=S.n&&GK_MAP.get(S.n), ma=Math.round(+String(S.ma).replace(",",".")), len=Math.round(+String(S.len).replace(",","."));
  if(S.ma&&!(ma>0&&ma<=5000)){ toast("Strom des Netzteils in mA, z. B. 640"); return; }
  l.koppler=S.k?{gk:S.k,name:ka?kxGkName(ka):S.kn}:null;
  if(S.n) l.netzteil={gk:S.n,name:na?kxGkName(na):S.nn,ma:ma>0?ma:null}; else delete l.netzteil;
  if(len>0) l.laenge=len; else delete l.laenge;
  if(!l.koppler) delete l.koppler; kxSpeichern(g); KX_TP=null; closeOverlays(); render(); toast(`Linie ${l.bereich}.${l.linie} gespeichert`); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="kxTp"],[data-act="kxTopo"]'); if(!b) return; const a=b.dataset.act; e.stopPropagation(); e.preventDefault();
  if(a==="kxTopo"){ KX_TP=null; kxTopoDlg(b.dataset.id); return; }
  if(!KX_TP) return; kxTpMerken();
  if(a==="kxTpK"){ KX_TP.k=b.dataset.v; kxTopoDlg(KX_TP.id); return; }
  if(a==="kxTpN"){ KX_TP.n=b.dataset.v; const x=b.dataset.v&&GK_MAP.get(b.dataset.v), m=x&&kxNtMa(x); KX_TP.ma=m?String(m):b.dataset.v?"":KX_TP.ma; if(!b.dataset.v) KX_TP.ma=""; kxTopoDlg(KX_TP.id); if(b.dataset.v&&!m){ const f=document.getElementById("f_kxTpMa"); if(f) f.focus(); } return; }
  if(a==="kxTpKMehr"){ KX_TP.kauf=true; kxTopoDlg(KX_TP.id); return; }
  if(a==="kxTpNMehr"){ KX_TP.nauf=true; kxTopoDlg(KX_TP.id); return; }
  if(a==="kxTpAbbr"){ KX_TP=null; closeOverlays(); return; }
  if(a==="kxTpOk"){ kxTpOk(); return; } },true);

/* ===== Programmfenster ===== */
const kxoIni=()=>String((typeof ME!=="undefined"&&ME.name)||"").split(/\s+/).map(w=>w[0]||"").join("").slice(0,2).toUpperCase()||"IR";
function kxoRail(innen){ const lg=c=>(document.querySelector(".logo."+c)||{}).src||"";
  return `<nav class="vpo-rail" aria-label="KNX-Planung"><div class="vpo-rkopf">${lg("l-hell")?`<img class="vpo-logo hell" src="${esc(lg("l-hell"))}" alt="Elektro Irrgang"><img class="vpo-logo dunkel" src="${esc(lg("l-dunkel")||lg("l-hell"))}" alt="">`:`<b>Elektro Irrgang</b>`}</div>${innen}
    <span class="vpo-rlue"></span><button type="button" class="vpo-ni" data-act="vpoZurApp"><span class="vpo-ind">${icon("vpoApp")}</span><span>Zur App</span></button></nav>`; }
const kxoKopf=(t,s,li)=>`<header class="vpo-kopf vpo-pk"><div class="vpo-li">${li||""}</div><div class="vpo-mi"><b>${esc(t)}</b>${s?`<span> — ${esc(s)}</span>`:""}</div><div class="vpo-re">${nav.v==="pw"&&nav.s!=="katalog"?`<label class="vpo-such">${icon("vpSuche")}<input id="kxoQ" type="search" placeholder="Projekte und Kunden suchen" value="${esc(PW_Q)}" autocomplete="off"></label>`:""}<span class="vpo-av">${esc(kxoIni())}</span></div></header>`;
const kxoHuelle=(rail,kopf,inhalt,cls)=>`<div class="pw pw-bereich vpo pw-prog vpo-prog kxo">${rail}<div class="vpo-rechts">${kopf}<div class="vpo-seite" id="kxoSeite" role="main">${inhalt}</div></div></div>`;
/* Start: alle KNX-Projekte */
function kxoView(){ if(nav.s==="katalog"&&typeof kxoKatalog==="function") return kxoKatalog(); document.title="KNX-Planung · Elektro Irrgang"; const P=kxProjekte();
  const rail=kxoRail(`<button type="button" class="vpo-nb" data-act="kxNeu">${icon("add")}<span>Neues Projekt</span></button>
    <button type="button" class="vpo-ni" aria-current="page"><span class="vpo-ind">${icon("home")}</span><span>Projekte</span></button>
    <button type="button" class="vpo-ni" data-act="kxoSeite" data-v="katalog"><span class="vpo-ind">${icon("kxkKat")}</span><span>Gerätekatalog</span></button>
    <button type="button" class="vpo-ni" data-act="kxTypen"><span class="vpo-ind">${icon("kxListe")}</span><span>Gerätearten</span></button>
    <button type="button" class="vpo-ni" data-act="knxEti"><span class="vpo-ind">${icon("tag")}</span><span>Etiketten</span></button>`);
  return kxoHuelle(rail,kxoKopf("KNX-Planung",`${P.length} ${P.length===1?"Projekt":"Projekte"}`),`<div id="kxoInhalt">${kxoInhalt(P)}</div>`); }
function kxoInhalt(P){ const q=String(PW_Q||"").trim(), F=P.map(g=>({g,o:ecOrt(g.ortId)})).filter(({o})=>!q||suPasst(q,[o.titel,(o.kunde||{}).kdnr].join(" "))).sort((a,b)=>(b.g.knx.updated||b.g.updated||0)-(a.g.knx.updated||a.g.updated||0));
  const h=new Date().getHours(), gruss=h<11?"Guten Morgen":h<18?"Guten Tag":"Guten Abend", vn=typeof vpoVname==="function"?vpoVname():"";
  const alleG=P.flatMap(g=>g.knx.geraete||[]), bus=alleG.filter(d=>kxTyp(d.typ).bus), L=P.reduce((s,g)=>s+(g.knx.linien||[]).length,0);
  const zeile=({g,o})=>{ const G=g.knx.geraete||[], B=G.filter(d=>kxTyp(d.typ).bus), p=B.filter(d=>d.prog).length, LL=kxLinienSort(g), t=kxTopoTon(g), def=G.filter(d=>d.problem).length;
    return `<button type="button" class="vpo-z" data-act="kxAuf" data-g="${esc(g.id)}"><span class="vpo-zi">${icon("knx")}</span><span class="vpo-zn"><b>${esc(o.titel)}</b><small>${esc(LL.map(l=>l.bereich+"."+l.linie).join(", "))}</small></span><span class="vpo-zk">${esc(LL.length?LL.map(l=>l.bereich+"."+l.linie).join(", "):"keine Linie")}</span>
      <span class="vpo-zz">${esc(`${G.length} Geräte${B.length?` · ${p}/${B.length} programmiert`:""}`)}</span><span class="vpo-zd">${esc(vpoWann(g.knx.updated||g.updated||g.knx.created))}</span>
      <span class="vpo-zs">${def?pill("bad",`${def} defekt`):t==="bad"?pill("bad","Topologie prüfen"):t==="wip"?pill("wip","Topologie offen"):B.length&&p===B.length?pill("ok","programmiert"):""}</span></button>`; };
  const neu=`<div class="vpo-neu-r"><button type="button" class="vpo-nk" data-act="kxNeu"><span class="vpo-nki">${icon("add")}</span><b>Neues KNX-Projekt</b><small>Kunde wählen – Räume und Bauteile kommen aus der Gebäudetechnik</small></button>
    <button type="button" class="vpo-nk" data-act="kxoSeite" data-v="katalog"><span class="vpo-nki">${icon("kxkKat")}</span><b>Gerätekatalog</b><small>${typeof kxkAlle==="function"?kxkAlle().length:0} KNX-Geräte mit Daten aus dem Datenblatt – Hutschiene und extern</small></button>
    <button type="button" class="vpo-nk" data-act="kxTypen"><span class="vpo-nki">${icon("kxListe")}</span><b>Gerätearten und Ströme</b><small>Reihenfolge der Adressen im Raum und Busstrom laut Datenblatt</small></button>
    <button type="button" class="vpo-nk" data-act="knxEti"><span class="vpo-nki">${icon("tag")}</span><b>Etiketten für eine Linie</b><small>Adressbereich von Hand – für den Brother, 6 mm</small></button>
    ${typeof istEntwickler==="function"&&istEntwickler()?`<button type="button" class="vpo-nk" data-act="kxTest"><span class="vpo-nki">${icon("knx")}</span><b>${kxTestDa()?"Testprojekt zurücksetzen":"Testprojekt anlegen"}</b><small>Bürogebäude, Linien 5.1–5.3 und 6.1–6.3 · nur Entwickler</small></button>`:""}</div>`;
  const schritte=[["Projekt anlegen","Kunde und Standort wählen"],["Räume und Linien","welche Räume an welcher Linie hängen"],["Topologie","Koppler und Netzteil je Linie – die Ampel prüft Teilnehmer und Busstrom"],["Adressen und Etiketten","Raum für Raum vergeben, Etiketten drucken"],["Programmieren","in der ETS, zu zweit mit dem Handy vor Ort"]];
  return `<div class="vpo-breit"><section class="vpo-hero"><h1>${esc(gruss)}${vn?`, ${esc(vn)}`:""}</h1><p>KNX planen: Linien mit Koppler und Netzteil, physikalische Adressen, Etiketten und Programmieren zu zweit. Gruppenadressen bleiben in der ETS.</p></section>
    <div class="vpo-abs"><h2>Neu</h2></div>${neu}
    <div class="vpo-zwei"><section><div class="vpo-abs"><h2>${q?"Gefunden":"Projekte"}</h2></div>
      ${F.length?`<div class="vpo-tab"><div class="vpo-tk"><span></span><span>Projekt</span><span>Linien</span><span>Geräte</span><span>Bearbeitet</span><span>Status</span></div>${F.map(zeile).join("")}</div>`:`<p class="vpo-leer">${q?"Kein Projekt gefunden.":"Noch keine KNX-Projekte. Leg oben eins an."}</p>`}</section>
      <aside class="vpo-seitl"><div class="vpo-box"><h3>Überblick</h3><div class="vpo-zahl"><span><b>${P.length}</b>Projekte</span><span><b>${L}</b>Linien</span><span><b>${bus.length}</b>Busgeräte</span><span><b>${bus.filter(d=>d.prog).length}</b>programmiert</span></div></div>
        <div class="vpo-box"><h3>So geht’s</h3><ol class="vpo-schritte">${schritte.map(([a,b])=>`<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}</ol></div></aside></div></div>`; }
/* Projekt im Programmfenster: Reiter links in der Leiste */
function kxoProjekt(g){ const t=kxTab(), o=ecOrt(g.ortId), f=kxFab(g), baum=t==="raeume"&&kxgBreit(), {title,sub}=baum?{title:o.titel,sub:"KNX-Projekt"}:kxTitel(g); document.title=`${o.titel} · KNX-Planung · Elektro Irrgang`;
  const rail=kxoRail(`${f?`<button type="button" class="vpo-nb" data-act="${esc(f[0])}">${icon(f[2])}<span>${f[0]==="kxLinieNeu"?"Neue Linie":f[0]==="kxRaumNeu"?"Räume anlegen":esc(f[1])}</span></button>`:""}
    <button type="button" class="vpo-ni" data-act="kxoAlle"><span class="vpo-ind">${icon("back")}</span><span>Alle Projekte</span></button>
    ${KX_TABS.map(([k,tt,i])=>`<button type="button" class="vpo-ni" data-act="kxTab" data-v="${k}" ${k===t?'aria-current="page"':""}><span class="vpo-ind">${icon(i)}</span><span>${esc(tt)}</span></button>`).join("")}`);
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
const kxgBreit=()=>(typeof PW_PROG!=="undefined"&&PW_PROG)||(typeof WIDE!=="undefined"&&WIDE.matches&&innerWidth>=1000);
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
  const B=n.D.filter(d=>kxTyp(d.typ).bus), L=[...new Set(n.D.map(d=>{ const l=kxLinieVonRaum(g,d.raumId); return l?l.bereich+"."+l.linie:""; }).filter(Boolean))];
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
