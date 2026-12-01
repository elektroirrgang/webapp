/* ===== KNX-Planung am PC: Arbeitsplatz wie in der ETS (1.59.0, Max 01.12.2026) =====
   Nur im Programmfenster. Links der Baum (Gebäude ⇄ Topologie), in der Mitte die Gerätetabelle mit Mehrfachauswahl
   (Klick, Strg/⌘-Klick, Umschalt-Klick, Kästchen), rechts die Eigenschaften – ein Gerät, mehrere Geräte oder der gewählte Knoten.
   Räume per Ziehen auf eine Linie legen (Topologie), oder rechts über die Linien-Chips – auch für eine ganze Etage auf einmal.
   iPad/Handy bleiben bei den Listen wie in den Haupt-Apps. */
IC.kxaHaken=IC.kxaHaken||"M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z";
const KXA={sel:{geb:"g",topo:"t"},ausw:new Set(),anker:null,sort:"adr",auf:true,q:"",zu:new Set(),offen:new Set(),scroll:{}};
const kxaAn=()=>typeof PW_PROG!=="undefined"&&!!PW_PROG&&typeof PW_PROG_K!=="undefined"&&PW_PROG_K==="knx"&&nav.v==="kx"&&["raeume","topo","geraete"].includes(kxTab());
const kxaAns=()=>kxTab()==="topo"?"topo":"geb";
/* ---- Topologie-Baum: Backbone/Bereiche → Linien → Räume, dazu „Ohne Linie“ ---- */
function kxaTopoBaum(g){ const L=kxLinienSort(g), B=[...new Set(L.map(l=>l.bereich))], BB=kxBB(g), mehrB=B.length>1||BB.art==="ip";
  const raumK=rid=>{ const x=kxRaumInfo(g,rid); return x?{k:"r:"+rid,t:x.r.name,typ:"raum",rid,D:kxGeraete(g,rid),kinder:[]}:null; };
  const linK=l=>{ const R=(l.raeume||[]).map(raumK).filter(Boolean); return {k:"l:"+l.id,t:`${l.bereich}.${l.linie}`,sub:kxRaeumeKurz(g,l),typ:"linie",l,ton:kxTopoLinie(g,l).ton,kinder:R,D:R.flatMap(r=>r.D)}; };
  const ber=b=>{ const LL=L.filter(l=>l.bereich===b).map(linK); return {k:"b:"+b,t:`Bereich ${b}`,typ:"bereich",b,ton:kxTopoHaupt(g,b).ton,kinder:LL,D:LL.flatMap(x=>x.D)}; };
  const ohneR=kxRaeume(g).filter(x=>!kxLinieVonRaum(g,x.r.id)).map(x=>raumK(x.r.id)).filter(Boolean);
  const kinder=mehrB?B.map(ber):L.map(linK);
  if(ohneR.length) kinder.push({k:"o",t:"Ohne Linie",typ:"ohne",kinder:ohneR,D:ohneR.flatMap(r=>r.D),ton:ohneR.some(r=>r.D.some(d=>kxTyp(d.typ).bus))?"bad":""});
  return {k:"t",t:mehrB?(BB.art==="ip"?"IP-Backbone":"Bereichslinie 0.0"):"Topologie",typ:"topo",ton:kxTopoTon(g),kinder,D:kxGeraete(g)}; }
const kxaRid=n=>n.rid||(n.r&&n.r.id)||"";
const kxaRaeumeVon=n=>n.typ==="raum"?[kxaRid(n)]:n.kinder.flatMap(kxaRaeumeVon);
function kxaFinde(n,k,pfad=[]){ if(n.k===k) return [...pfad,n]; for(const c of n.kinder){ const p=kxaFinde(c,k,[...pfad,n]); if(p) return p; } return null; }
const kxaIstAuf=(ans,n)=>n.typ==="linie"||n.typ==="ohne"?KXA.offen.has(ans+n.k):!KXA.zu.has(ans+n.k);
const KXA_IC={geb:"gvGeb",bauteil:"gvGeb",etage:"kxListe",bereich:"kxUeb",raum:"kxRaum",topo:"knx",linie:"kxTopo",ohne:"warn"};
function kxaKnoten(n,tiefe,sel,ans){ const hatK=n.kinder.length>0, auf=hatK&&kxaIstAuf(ans,n), an=n.k===sel, ton=n.ton!==undefined?n.ton:kxgTon(n.D);
  const ic=ans==="topo"&&n.typ==="bereich"?"kxTopo":KXA_IC[n.typ]||"kxRaum";
  const drag=n.typ==="raum"?` draggable="true" data-raum="${esc(kxaRid(n))}"`:"", ziel=n.typ==="linie"?` data-ziel="${esc(n.l.id)}"`:n.typ==="ohne"?` data-ziel="-"`:"";
  return `<div class="kxg-k" role="treeitem" aria-expanded="${hatK?auf:"false"}"${an?' aria-selected="true"':""}><div class="kxg-z${an?" an":""}" style="--t:${tiefe}"${ziel}>
      ${hatK?`<button type="button" class="kxg-auf" data-act="kxaZu" data-v="${esc(n.k)}" aria-label="${auf?"zuklappen":"aufklappen"}">${icon("chev")}</button>`:`<span class="kxg-auf"></span>`}
      <button type="button" class="kxg-n" data-act="kxaSel" data-v="${esc(n.k)}"${drag}><span class="kxg-i ${ton}">${icon(ic)}</span><span class="kxg-t">${n.typ==="linie"?`<b>${esc(n.t)}</b> <span class="kxa-sub">${esc(n.sub)}</span>`:esc(n.t)}</span>${n.D.length?`<small>${n.D.length}</small>`:""}</button></div>
    ${auf?`<div role="group">${n.kinder.map(c=>kxaKnoten(c,tiefe+1,sel,ans)).join("")}</div>`:""}</div>`; }
/* ---- Tabelle ---- */
const KXA_SP=[["adr","Adresse"],["typ","Gerät"],["prod","Produkt"],["raum","Raum"],["prog","Prog."],["einb","Einb."],["pruef","Gepr."],["st","Status"]];
function kxaSortiert(g,D){ const R=kxRaeume(g).map(x=>x.r.id), adr=d=>{ const l=kxLinieVonRaum(g,d.raumId); return l&&d.nr!=null&&d.nr!==""?l.bereich*1e6+l.linie*1e3+(+d.nr):9e9; };
  const pn=d=>{ const e=d.prod&&typeof kxkVon==="function"?kxkVon(d.prod):null; return e?e.nr:"~"; }, st=d=>d.problem?0:kxFertig(d)?3:d.prog||d.einb||d.pruef?1:2;
  const f={adr:(a,b)=>adr(a)-adr(b)||R.indexOf(a.raumId)-R.indexOf(b.raumId)||kxRang(a.typ)-kxRang(b.typ),typ:(a,b)=>kxRang(a.typ)-kxRang(b.typ)||adr(a)-adr(b),prod:(a,b)=>pn(a).localeCompare(pn(b),"de",{numeric:true})||adr(a)-adr(b),
    raum:(a,b)=>R.indexOf(a.raumId)-R.indexOf(b.raumId)||kxRang(a.typ)-kxRang(b.typ),prog:(a,b)=>!!b.prog-!!a.prog||adr(a)-adr(b),einb:(a,b)=>!!b.einb-!!a.einb||adr(a)-adr(b),pruef:(a,b)=>!!b.pruef-!!a.pruef||adr(a)-adr(b),st:(a,b)=>st(a)-st(b)||adr(a)-adr(b)}[KXA.sort]||((a,b)=>0);
  const S=D.slice().sort(f); return KXA.auf?S:S.reverse(); }
function kxaGefiltert(g,D){ const q=KXA.q.trim(); return q?D.filter(d=>suPasst(q,kxPA(g,d),kxTyp(d.typ).name,kxRaumTitel(g,d.raumId),d.notiz||"",d.problem&&d.problem.notiz||"",d.prod&&typeof kxkVon==="function"&&(kxkVon(d.prod)||{}).nr||"",d.zustand||"")):D; }
function kxaTabelle(g,D){ const S=kxaSortiert(g,kxaGefiltert(g,D)), alle=S.length&&S.every(d=>KXA.ausw.has(d.id)), teil=!alle&&S.some(d=>KXA.ausw.has(d.id));
  const dot=(d,k,t)=>`<button type="button" class="kxa-dot${d[k]?" an":""}" data-act="kxSt" data-id="${esc(d.id)}" data-k="${k}" aria-pressed="${!!d[k]}" title="${esc(t)}${d[k]&&d[k].von?" – "+esc(d[k].von):""}"></button>`;
  const zeile=d=>{ const t=kxTyp(d.typ), pa=kxPA(g,d), e=d.prod&&typeof kxkVon==="function"?kxkVon(d.prod):null, a=KXA.ausw.has(d.id), p=d.problem;
    return `<div class="kxa-z${a?" an":""}" role="row" data-act="kxaZeile" data-id="${esc(d.id)}" aria-selected="${a}">
      <span><button type="button" class="kxa-cb${a?" an":""}" data-act="kxaCb" data-id="${esc(d.id)}" aria-pressed="${a}" aria-label="auswählen">${a?icon("kxaHaken"):""}</button></span>
      <span class="kxa-pa${pa?"":" leer"}">${esc(pa||(t.bus?"–":"kein Bus"))}</span><span class="kxa-g"><b>${esc(t.name)}</b>${d.zustand&&d.zustand!=="neu"?`<small>${esc(d.zustand)}</small>`:""}</span>
      <span class="kxa-p">${e?esc(e.nr):`<i>–</i>`}</span><span class="kxa-r">${esc(kxRaumTitel(g,d.raumId))}</span>
      <span>${t.bus?dot(d,"prog",d.einb?"programmiert":"vorprogrammiert"):""}</span><span>${dot(d,"einb","eingebaut")}</span><span>${dot(d,"pruef","überprüft")}</span>
      <span>${p?pill(p.art==="defekt"?"bad":"wip",p.art==="defekt"?"defekt":"Problem"):kxFertig(d)?pill("ok","fertig"):kxIstStell(d)&&d.sa==="adapter"?pill("wip","Adapter"):""}</span></div>`; };
  return `<div class="kxa-tab" role="grid" aria-multiselectable="true"><div class="kxa-tk" role="row"><span><button type="button" class="kxa-cb${alle?" an":teil?" teil":""}" data-act="kxaAlle" aria-label="alle auswählen">${alle?icon("kxaHaken"):teil?"<i></i>":""}</button></span>
      ${KXA_SP.map(([k,t])=>`<button type="button" class="kxa-s${KXA.sort===k?" an":""}" data-act="kxaSort" data-v="${k}">${t}${KXA.sort===k?`<span class="kxa-pf${KXA.auf?"":" ab"}">${icon("chev")}</span>`:""}</button>`).join("")}</div>
    <div class="kxa-tl" id="kxaTl">${S.length?S.map(zeile).join(""):`<p class="kxa-leer">${KXA.q?`Nichts gefunden für „${esc(KXA.q)}“.`:"Hier sind noch keine Geräte. Einen Raum wählen und rechts zählen."}</p>`}</div></div>`; }
/* ---- Kopf über der Tabelle ---- */
const kxaZahl=(z,t)=>`<span><b>${z}</b>${t}</span>`;
function kxaKopf(g,n,pfad){ const D=n.D, B=D.filter(d=>kxTyp(d.typ).bus);
  const weg=`<div class="kxg-pfad">${pfad.map((p,i)=>i<pfad.length-1?`<button type="button" data-act="kxaSel" data-v="${esc(p.k)}">${esc(p.typ==="linie"?"Linie "+p.t:p.t)}</button><span>›</span>`:`<b>${esc(p.typ==="linie"?"Linie "+p.t:p.t)}</b>`).join("")}</div>`;
  let m="";
  if(n.typ==="linie"){ const x=kxTopoLinie(g,n.l), l=n.l, tnT=x.tn>KX_MAX_TN?"bad":x.tn>KX_MAX_TN*.8?"wip":"ok", maT=!x.nt||x.unb.size?"":x.ma>x.nt?"bad":x.ma>x.nt*.8?"wip":"ok";
    m=`<div class="kxa-mess"><div class="kxt-m"><span class="kxt-ml"><span>Teilnehmer</span><b>${x.tn} / ${KX_MAX_TN}</b></span>${kxBalken(x.tn,KX_MAX_TN,tnT)}</div>
      <div class="kxt-m"><span class="kxt-ml"><span>Busstrom</span><b>${x.unb.size?(x.ma?`≥ ${kxZahl(x.ma)} mA`:"unbekannt"):`${kxZahl(x.ma)} mA`}${x.nt?` / ${x.nt} mA`:""}</b></span>${kxBalken(x.ma,x.nt||x.ma||1,maT)}</div>
      <span class="kxa-mi"><small>Netzteil</small><b>${esc(l.netzteil?l.netzteil.name:"nicht gewählt")}</b></span>${l.linie>0&&kxNorm(g).linien.length>1?`<span class="kxa-mi"><small>Linienkoppler</small><b>${esc(l.koppler?l.koppler.name:"keiner")}</b></span>`:""}
      <span class="kxa-mi"><small>Adressen</small><b>${esc(x.nmax?`${l.bereich}.${l.linie}.${x.nmin} – ${x.nmax}`:"keine")}</b></span>${l.laenge?`<span class="kxa-mi"><small>Busleitung</small><b>${esc(String(l.laenge))} m</b></span>`:""}</div>${x.H.length?kxHin(x.H):""}`; }
  else if(n.typ==="bereich"){ const h=kxTopoHaupt(g,n.b); m=`<div class="kxg-zahlen">${kxaZahl(esc(h.Be.koppler?h.Be.koppler.name:"keiner"),`Bereichskoppler ${n.b}.0.0`)}${kxaZahl(esc(h.nt0?h.nt0.name:h.noetig?"fehlt":"nicht nötig"),"Netzteil Hauptlinie")}${kxaZahl(`${h.tn} / ${KX_MAX_TN}`,"Teilnehmer Hauptlinie")}${kxaZahl(`${kxZahl(h.ma)} mA`,"Busstrom Hauptlinie")}</div>${h.H.length?kxHin(h.H):""}`; }
  else if(n.typ==="topo"){ const bb=kxTopoBackbone(g); m=`<div class="kxg-zahlen">${kxaZahl(kxNorm(g).linien.length,"Linien")}${kxaZahl(bb.B.length,"Bereiche")}${kxaZahl(B.length,"Busgeräte")}${kxaZahl(B.filter(d=>kxPA(g,d)).length,"mit Adresse")}${kxaZahl(kxOhneLinie(g).length,"ohne Linie")}</div>${bb.H.length?kxHin(bb.H):""}`; }
  else if(n.typ==="ohne") m=`<div class="kxt-warn${B.length?" bad":""}">${icon("warn")}<span><b>${kxaRaeumeVon(n).length} Räume ohne Linie${B.length?` · ${B.length} Busgeräte ohne Adresse`:""}</b> – Räume im Baum auf eine Linie ziehen oder rechts eine Linie wählen.</span></div>`;
  else m=`<div class="kxg-zahlen">${kxaZahl(D.length,"Geräte")}${kxaZahl(B.length,"Busgeräte")}${kxaZahl(B.filter(d=>kxPA(g,d)).length,"mit Adresse")}${kxaZahl(D.filter(d=>d.prog).length,"programmiert")}${kxaZahl(D.filter(kxFertig).length,"fertig")}${kxaZahl(D.filter(d=>d.problem).length,"Probleme")}</div>`;
  return `<div class="kxa-kopf">${weg}${m}</div>`; }
/* ---- rechte Spalte: Eigenschaften ---- */
const kxaChip=(act,v,t,an,x)=>`<button type="button" class="kxk-c" data-act="${act}" data-v="${esc(v)}" aria-pressed="${!!an}"${x||""}>${esc(t)}</button>`;
const kxaLinienChips=(g,act,akt)=>`<div class="kxk-f">${kxaChip(act,"","keine Linie",akt==="")}${kxLinienSort(g).map(l=>kxaChip(act,l.id,`${l.bereich}.${l.linie}`,akt===l.id)).join("")}</div>`;
function kxaGeraet(g,d){ const t=kxTyp(d.typ), pa=kxPA(g,d), p=d.problem, l=kxLinieVonRaum(g,d.raumId);
  const sw=(k,txt)=>`<button type="button" data-act="kxSt" data-id="${esc(d.id)}" data-k="${k}" aria-pressed="${!!d[k]}">${txt}${d[k]?`<small>${esc(kxDatum(d[k].at))}${d[k].von?" · "+esc(d[k].mail&&typeof persVoll==="function"?persVoll(d[k].mail,d[k].von):d[k].von):""}</small>`:""}</button>`;
  const P=(kxNorm(g).produkte||[]).filter(x=>x.typ===d.typ), E=P.map(x=>typeof kxkVon==="function"&&kxkVon(x.id)).filter(Boolean); if(d.prod&&!E.some(e=>e.id===d.prod)){ const x=typeof kxkVon==="function"&&kxkVon(d.prod); if(x) E.push(x); }
  return `<div class="kxa-eig"><div class="kxa-et"><b>${esc(pa?pa+" · ":"")}${esc(t.name)}</b><small>${esc([kxRaumTitel(g,d.raumId),l?`Linie ${l.bereich}.${l.linie}`:t.bus?"keine Linie":"ohne Busanschluss"].join(" · "))}</small></div>
    <div class="lbl">Status</div><div class="knx-seg kx-dst kxa-st">${t.bus?sw("prog",d.einb?"programmiert":"vorprogrammiert"):""}${sw("einb","eingebaut")}${sw("pruef","überprüft")}</div>
    <div class="lbl">Funktioniert es?</div><div class="knx-seg kx-prob-wahl">${[["","in Ordnung"],["problem","Problem"],["defekt","defekt"]].map(([v,tx])=>`<button type="button" data-act="kxaProb" data-v="${v}" aria-pressed="${(p?p.art:"")===v}">${tx}</button>`).join("")}</div>
    ${p?`<div class="fg1">${tf("kxaPn","Was ist los?",p.notiz||"",{form:true,ph:"z. B. reagiert nicht, LED aus"})}</div>`:""}
    <div class="lbl">Produkt</div><div class="kxk-f">${kxaChip("kxaProd","","kein Produkt",!d.prod)}${E.map(e=>kxaChip("kxaProd",e.id,`${e.h} · ${e.nr}`,d.prod===e.id)).join("")}</div>${E.length?"":`<p class="meta kxa-m">Für ${esc(t.name)} ist im Projekt noch kein Produkt festgelegt (Reiter „Produkte“).</p>`}
    <div class="lbl">Zustand</div><div class="kxk-f">${["neu","vorhanden","ersetzt"].map(v=>kxaChip("kxaZust",v,v,(d.zustand||"neu")===v)).join("")}</div>
    ${t.bus?`<div class="fg1">${tf("kxaNr","Gerätenummer",d.nr!=null?String(d.nr):"",{form:true,im:"numeric",ph:"automatisch"})}</div>`:""}
    <div class="fg1">${tf("kxaNo","Notiz",d.notiz||"",{form:true,ph:"z. B. hinter der Tür, ETS-Name"})}</div>
    <div class="kxa-fuss"><button type="button" class="btn-text danger" data-act="kxaWeg">Gerät löschen</button></div></div>`; }
function kxaMehrere(g,A){ const n=A.length, arten=new Map(); A.forEach(d=>arten.set(d.typ,(arten.get(d.typ)||0)+1)); const bus=A.some(d=>kxTyp(d.typ).bus);
  const typen=new Set(A.map(d=>d.typ)), P=(kxNorm(g).produkte||[]).filter(p=>typen.has(p.typ)).map(p=>({p,e:typeof kxkVon==="function"&&kxkVon(p.id)})).filter(x=>x.e);
  const st=(k,t)=>{ const z=A.filter(d=>d[k]).length; return `<div class="kxa-mz"><span><b>${t}</b><small>${z} von ${n}</small></span><button type="button" class="kxk-c" data-act="kxaAlleSt" data-k="${k}" data-v="1" ${z===n?"disabled":""}>setzen</button><button type="button" class="kxk-c" data-act="kxaAlleSt" data-k="${k}" data-v="0" ${z?"":"disabled"}>entfernen</button></div>`; };
  return `<div class="kxa-eig"><div class="kxa-et"><b>${n} Geräte ausgewählt</b><small>${esc([...arten].map(([t,z])=>`${z}× ${kxTyp(t).name}`).join(", "))}</small></div>
    <div class="lbl">Status für alle</div>${bus?st("prog","programmiert"):""}${st("einb","eingebaut")}${st("pruef","überprüft")}
    ${A.some(d=>d.problem)?`<div class="kxa-mz"><span><b>Problem</b><small>${A.filter(d=>d.problem).length} gemeldet</small></span><button type="button" class="kxk-c" data-act="kxaProbWeg">als behoben markieren</button></div>`:""}
    <div class="lbl">Produkt</div>${P.length?`<div class="kxk-f">${P.map(({p,e})=>kxaChip("kxaProdAlle",e.id,`${e.h} · ${e.nr}`,A.every(d=>d.prod===e.id),` title="für ${esc(kxTyp(p.typ).name)}"`)).join("")}${kxaChip("kxaProdAlle","","kein Produkt",A.every(d=>!d.prod))}</div><p class="meta kxa-m">Ein Produkt gilt nur für Geräte seiner Art.</p>`:`<p class="meta kxa-m">Für diese Gerätearten ist im Projekt kein Produkt festgelegt.</p>`}
    <div class="lbl">Zustand</div><div class="kxk-f">${["neu","vorhanden","ersetzt"].map(v=>kxaChip("kxaZustAlle",v,v,A.every(d=>(d.zustand||"neu")===v))).join("")}</div>
    <div class="kxa-fuss"><button type="button" class="btn-text" data-act="kxaKeine">Auswahl aufheben</button><button type="button" class="btn-text danger" data-act="kxaWegAlle">${n} Geräte löschen</button></div></div>`; }
function kxaKnotenEig(g,n){ const R=kxaRaeumeVon(n), x0=n.typ==="raum"?kxRaumInfo(g,kxaRid(n)):null;
  if(n.typ==="raum"&&x0){ const rid=x0.r.id, D=kxGeraete(g,rid), l=kxLinieVonRaum(g,rid);
    const zaehl=kxTypen().map(t=>{ const z=D.filter(d=>d.typ===t.id).length; return `<div class="kx-z${z?" hat":""}"><span class="kx-zn"><b>${esc(t.name)}</b>${t.bus?"":`<small>ohne Busanschluss</small>`}</span><button type="button" class="kx-pm" data-act="kxMinus" data-v="${esc(t.id)}" aria-label="${esc(t.name)} entfernen" ${z?"":"disabled"}>−</button><b class="kx-n">${z}</b><button type="button" class="kx-pm plus" data-act="kxPlus" data-v="${esc(t.id)}" aria-label="${esc(t.name)} hinzufügen">+</button></div>`; }).join("");
    return `<div class="kxa-eig"><div class="kxa-et"><b>${esc(x0.r.name)}</b><small>${esc(kxGruppe(x0))}</small></div>
      <div class="lbl">Linie</div>${kxaLinienChips(g,"kxaLin",l?l.id:"")}
      ${typeof kxVorlZeile==="function"?`<div class="lbl">Raumvorlage</div>${kxVorlZeile(g,rid)}`:""}
      <div class="lbl">Begehung – neue Geräte gelten als</div><div class="knx-seg kx-zst">${[["neu","neu"],["vorhanden","vorhanden"],["ersetzt","ersetzt"]].map(([v,t])=>`<button type="button" data-act="kxZst" data-v="${v}" aria-pressed="${KX_ZUSTAND===v}">${t}</button>`).join("")}</div>
      <div class="kx-zliste kxa-zl">${zaehl}</div></div>`; }
  if(n.typ==="linie"){ const l=n.l, id=esc(l.id);
    return `<div class="kxa-eig"><div class="kxa-et"><b>Linie ${esc(l.bereich+"."+l.linie)}</b><small>${R.length} ${R.length===1?"Raum":"Räume"} · ${n.D.filter(d=>kxTyp(d.typ).bus).length} Busgeräte</small></div>
      <div class="kxa-kn"><button type="button" class="btn-tonal" data-act="kxTopo" data-id="${id}">${icon("edit")}<span>Koppler und Netzteil</span></button><button type="button" class="btn-tonal" data-act="kxLinie" data-id="${id}">${icon("kxRaum")}<span>Nummer und Räume</span></button>
        <button type="button" class="btn-tonal" data-act="kxAdr" data-id="${id}">${icon("kxListe")}<span>Adressen vergeben</span></button><button type="button" class="btn-tonal" data-act="kxEti" data-id="${id}">${icon("tag")}<span>Etiketten drucken</span></button></div>
      <p class="meta kxa-m">Räume aus „Ohne Linie“ oder einer anderen Linie im Baum auf diese Linie ziehen.</p></div>`; }
  if(n.typ==="bereich") return `<div class="kxa-eig"><div class="kxa-et"><b>Bereich ${esc(String(n.b))}</b><small>${n.kinder.length} Linien</small></div><div class="kxa-kn"><button type="button" class="btn-tonal" data-act="kxTpB" data-v="${esc(String(n.b))}">${icon("edit")}<span>Bereichskoppler und Netzteil</span></button></div></div>`;
  if(n.typ==="topo"){ const BB=kxBB(g); return `<div class="kxa-eig"><div class="kxa-et"><b>Backbone</b><small>${BB.art==="ip"?"KNX IP Routing über das Netzwerk":"Twisted Pair – Bereichslinie 0.0"}</small></div>
      <div class="knx-seg">${[["tp","TP"],["ip","IP"]].map(([v,t])=>`<button type="button" data-act="kxTpArt" data-v="${v}" aria-pressed="${BB.art===v}">${t}</button>`).join("")}</div>
      <div class="kxa-kn"><button type="button" class="btn-tonal" data-act="kxTpBb">${icon("edit")}<span>Backbone bearbeiten</span></button><button type="button" class="btn-tonal" data-act="kxLinieNeu">${icon("add")}<span>Neue Linie</span></button></div></div>`; }
  /* Gebäude, Bauteil, Etage, Bereich, „Ohne Linie“: alle Räume auf einmal einer Linie zuordnen */
  const L=new Set(R.map(r=>(kxLinieVonRaum(g,r)||{}).id||"")), akt=L.size===1?[...L][0]:null;
  return `<div class="kxa-eig"><div class="kxa-et"><b>${esc(n.t)}</b><small>${R.length} ${R.length===1?"Raum":"Räume"} · ${n.D.length} Geräte</small></div>
    ${R.length&&kxNorm(g).linien.length?`<div class="lbl">Alle ${R.length} Räume auf Linie</div>${kxaLinienChips(g,"kxaLinAlle",akt)}${akt===null?`<p class="meta kxa-m">Die Räume liegen gerade auf verschiedenen Linien.</p>`:""}`:""}
    ${typeof kxVorlKnopf==="function"?kxVorlKnopf(g,R):""}
    <div class="kxa-kn"><button type="button" class="btn-tonal" data-act="kxRaumNeu">${icon("add")}<span>Räume anlegen</span></button>${kxNorm(g).linien.length?"":`<button type="button" class="btn-tonal" data-act="kxLinieNeu">${icon("add")}<span>Erste Linie</span></button>`}</div></div>`; }
/* ---- Ansicht ---- */
function kxaView(g){ const ans=kxaAns(), W=ans==="topo"?kxaTopoBaum(g):kxgBaum(g);
  let sel=kxTab()==="geraete"?(ans==="geb"?"g":"t"):KXA.sel[ans]; let pfad=kxaFinde(W,sel); if(!pfad){ pfad=[W]; sel=W.k; } KXA.sel[ans]=sel; if(kxTab()==="geraete") nav.tab="raeume";
  const n=pfad[pfad.length-1]; pfad.slice(0,-1).forEach(p=>{ KXA.zu.delete(ans+p.k); KXA.offen.add(ans+p.k); });
  nav.raum=n.typ==="raum"?kxaRid(n):null;
  const ids=new Set(n.D.map(d=>d.id)); [...KXA.ausw].forEach(id=>{ if(!ids.has(id)) KXA.ausw.delete(id); });
  const A=n.D.filter(d=>KXA.ausw.has(d.id)), lk=n.typ==="linie"?n.l:n.typ==="raum"?kxLinieVonRaum(g,kxaRid(n)):null;
  const leiste=`<div class="kxa-leiste"><div class="kxa-seg" role="tablist">${[["raeume","Gebäude","gvGeb"],["topo","Topologie","kxTopo"]].map(([k,t,i])=>`<button type="button" role="tab" data-act="kxTab" data-v="${k}" aria-selected="${kxTab()===k}">${icon(i)}<span>${t}</span></button>`).join("")}</div>
    <label class="vpo-such kxa-such">${icon("vpSuche")}<input id="kxaQ" type="search" placeholder="Adresse, Gerät, Raum, Produkt" value="${esc(KXA.q)}" autocomplete="off"></label><span class="kxa-lue"></span>
    <button type="button" class="kxa-lk" data-act="kxRaumNeu">${icon("add")}<span>Räume</span></button><button type="button" class="kxa-lk" data-act="kxLinieNeu">${icon("add")}<span>Linie</span></button>
    ${lk?`<button type="button" class="kxa-lk" data-act="kxAdr" data-id="${esc(lk.id)}">${icon("kxListe")}<span>Adressen ${esc(lk.bereich+"."+lk.linie)}</span></button><button type="button" class="kxa-lk" data-act="kxEti" data-id="${esc(lk.id)}">${icon("tag")}<span>Etiketten ${esc(lk.bereich+"."+lk.linie)}</span></button>`:""}</div>`;
  const eig=A.length===1?kxaGeraet(g,A[0]):A.length>1?kxaMehrere(g,A):kxaKnotenEig(g,n);
  return `<div class="kxa" id="kxa">${leiste}<div class="kxa-drei">
    <nav class="kxa-baum kxg-baum" id="kxaBaum" role="tree" aria-label="${ans==="topo"?"Topologie":"Gebäude"}">${kxaKnoten(W,0,sel,ans)}${ans==="topo"?`<p class="kxa-tip">Räume auf eine Linie ziehen</p>`:""}</nav>
    <section class="kxa-mitte" id="kxaMitte">${kxaKopf(g,n,pfad)}${kxaTabelle(g,n.D)}</section>
    <aside class="kxa-rechts" id="kxaRechts" aria-label="Eigenschaften">${eig}</aside></div></div>`; }
/* nur den Arbeitsplatz neu zeichnen – Bäume und Tabelle behalten ihre Scrollposition */
function kxaNeu(){ const el=document.getElementById("kxa"), g=kxGebAkt(); if(!el||!g||!kxaAn()){ render(); return; } kxaMerk(); el.outerHTML=kxaView(g); kxaMount(); }
function kxaMerk(){ ["kxaBaum","kxaTl","kxaRechts"].forEach(id=>{ const e=document.getElementById(id); if(e) KXA.scroll[id]=e.scrollTop; }); }
function kxaMount(){ ["kxaBaum","kxaTl","kxaRechts"].forEach(id=>{ const e=document.getElementById(id); if(e&&KXA.scroll[id]) e.scrollTop=KXA.scroll[id]; }); }
document.addEventListener("scroll",e=>{ const t=e.target; if(t&&t.id&&/^kxa(Baum|Tl|Rechts)$/.test(t.id)) KXA.scroll[t.id]=t.scrollTop; },true);
/* ---- Bedienung ---- */
const kxaSpeichern=g=>{ kxSpeichern(g); kxaNeu(); };
function kxaRaeumeZu(g,R,lid){ kxNorm(g).linien.forEach(l=>{ l.raeume=(l.raeume||[]).filter(r=>!R.includes(r)); }); const l=lid&&g.knx.linien.find(x=>x.id===lid); if(l) l.raeume=[...l.raeume,...R]; kxSpeichern(g); }
function kxaAusgew(g){ return kxNorm(g).geraete.filter(d=>KXA.ausw.has(d.id)); }
function kxaSichtbar(g){ const ans=kxaAns(), W=ans==="topo"?kxaTopoBaum(g):kxgBaum(g), p=kxaFinde(W,KXA.sel[ans])||[W]; return kxaSortiert(g,kxaGefiltert(g,p[p.length-1].D)); }
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act^="kxa"]'); if(!b) return; const a=b.dataset.act; if(!/^kxa[A-Z]/.test(a)) return; ev.stopPropagation(); ev.preventDefault();
  const g=kxGebAkt(); if(!g) return; const v=b.dataset.v, ans=kxaAns();
  if(a==="kxaGeh"){ nav.tab="topo"; nav.raum=null; KXA.sel.topo="l:"+b.dataset.id; KXA.ausw.clear(); KXA.scroll={}; render(); return; }
  if(a==="kxaZu"){ const k=ans+v, W=ans==="topo"?kxaTopoBaum(g):kxgBaum(g), n=kxaFinde(W,v), n0=n&&n[n.length-1]; if(n0&&(n0.typ==="linie"||n0.typ==="ohne")){ if(KXA.offen.has(k)) KXA.offen.delete(k); else KXA.offen.add(k); } else { if(KXA.zu.has(k)) KXA.zu.delete(k); else KXA.zu.add(k); } kxaNeu(); return; }
  if(a==="kxaSel"){ KXA.sel[ans]=v; KXA.ausw.clear(); KXA.anker=null; KXA.scroll.kxaTl=0; KXA.scroll.kxaRechts=0; kxaNeu(); return; }
  if(a==="kxaSort"){ if(KXA.sort===v) KXA.auf=!KXA.auf; else { KXA.sort=v; KXA.auf=true; } kxaNeu(); return; }
  if(a==="kxaAlle"){ const S=kxaSichtbar(g), alle=S.length&&S.every(d=>KXA.ausw.has(d.id)); if(alle) KXA.ausw.clear(); else S.forEach(d=>KXA.ausw.add(d.id)); kxaNeu(); return; }
  if(a==="kxaCb"){ const id=b.dataset.id; if(KXA.ausw.has(id)) KXA.ausw.delete(id); else KXA.ausw.add(id); KXA.anker=id; kxaNeu(); return; }
  if(a==="kxaZeile"){ const id=b.dataset.id;
    if(ev.shiftKey&&KXA.anker){ const S=kxaSichtbar(g).map(d=>d.id), i=S.indexOf(KXA.anker), j=S.indexOf(id); if(i>=0&&j>=0){ if(!(ev.ctrlKey||ev.metaKey)) KXA.ausw.clear(); S.slice(Math.min(i,j),Math.max(i,j)+1).forEach(x=>KXA.ausw.add(x)); } }
    else if(ev.ctrlKey||ev.metaKey){ if(KXA.ausw.has(id)) KXA.ausw.delete(id); else KXA.ausw.add(id); KXA.anker=id; }
    else { const nur=KXA.ausw.size===1&&KXA.ausw.has(id); KXA.ausw.clear(); if(!nur) KXA.ausw.add(id); KXA.anker=id; }
    kxaNeu(); return; }
  if(a==="kxaKeine"){ KXA.ausw.clear(); kxaNeu(); return; }
  if(a==="kxaLin"){ if(!nav.raum) return; kxaRaeumeZu(g,[nav.raum],v); kxaNeu(); return; }
  if(a==="kxaLinAlle"){ const W=ans==="topo"?kxaTopoBaum(g):kxgBaum(g), p=kxaFinde(W,KXA.sel[ans]), n=p&&p[p.length-1]; if(!n) return; const R=kxaRaeumeVon(n); kxaRaeumeZu(g,R,v);
    const l=v&&g.knx.linien.find(x=>x.id===v); toast(l?`${R.length} Räume auf Linie ${l.bereich}.${l.linie}`:`${R.length} Räume ohne Linie`); kxaNeu(); return; }
  const A=kxaAusgew(g), d=A.length===1?A[0]:null;
  if(a==="kxaProb"&&d){ if(!v) delete d.problem; else { const alt=d.problem; d.problem={art:v,notiz:alt?alt.notiz||"":"",...(alt&&alt.art===v?{von:alt.von,at:alt.at,...(alt.mail?{mail:alt.mail}:{})}:kxWer())}; } kxaSpeichern(g); if(v) setTimeout(()=>{ const f=document.getElementById("f_kxaPn"); if(f) f.focus(); },30); return; }
  if(a==="kxaProd"&&d){ if(v) d.prod=v; else delete d.prod; kxaSpeichern(g); return; }
  if(a==="kxaZust"&&d){ d.zustand=v; kxaSpeichern(g); return; }
  if(a==="kxaWeg"&&d){ g.knx.geraete=g.knx.geraete.filter(x=>x!==d); KXA.ausw.clear(); kxaSpeichern(g); toast("Gerät gelöscht"); return; }
  if(a==="kxaAlleSt"){ const k=b.dataset.k, an=v==="1"; A.forEach(x=>{ if(k==="prog"&&!kxTyp(x.typ).bus) return; if(an){ if(!x[k]) x[k]=kxWer(); } else delete x[k]; }); kxaSpeichern(g); return; }
  if(a==="kxaProbWeg"){ A.forEach(x=>delete x.problem); kxaSpeichern(g); return; }
  if(a==="kxaProdAlle"){ const P=kxNorm(g).produkte.find(p=>p.id===v); let z=0; A.forEach(x=>{ if(!v){ if(x.prod){ delete x.prod; z++; } } else if(P&&P.typ===x.typ){ x.prod=v; z++; } }); kxaSpeichern(g); toast(`${z} von ${A.length} Geräten geändert`); return; }
  if(a==="kxaZustAlle"){ A.forEach(x=>x.zustand=v); kxaSpeichern(g); return; }
  if(a==="kxaWegAlle"){ dialog(`${A.length} Geräte löschen?`,`<p>${esc([...new Set(A.map(x=>kxTyp(x.typ).name))].join(", "))} – auch Status und Notizen sind danach weg.</p>`,`<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text danger" data-act="kxaWegJa">Löschen</button>`); return; }
  if(a==="kxaWegJa"){ const ids=new Set(KXA.ausw); g.knx.geraete=g.knx.geraete.filter(x=>!ids.has(x.id)); KXA.ausw.clear(); closeOverlays(); kxaSpeichern(g); toast(`${ids.size} Geräte gelöscht`); return; }
},true);
/* Textfelder rechts: beim Verlassen speichern */
document.addEventListener("change",e=>{ const t=e.target; if(!t||!/^f_kxa(Pn|Nr|No)$/.test(t.id)) return; const g=kxGebAkt(); if(!g) return; const A=kxaAusgew(g); if(A.length!==1) return; const d=A[0], v=String(t.value||"");
  if(t.id==="f_kxaPn"&&d.problem) d.problem.notiz=v;
  if(t.id==="f_kxaNr"){ const n=v.trim(); d.nr=n===""?null:Math.max(0,Math.min(255,+n||0)); }
  if(t.id==="f_kxaNo") d.notiz=v;
  kxaSpeichern(g); });
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="kxaQ"){ KXA.q=e.target.value; const g=kxGebAkt(), m=document.getElementById("kxaTl"); if(!g||!m) return; const ans=kxaAns(), W=ans==="topo"?kxaTopoBaum(g):kxgBaum(g), p=kxaFinde(W,KXA.sel[ans])||[W];
  const t=document.createElement("div"); t.innerHTML=kxaTabelle(g,p[p.length-1].D); const neu=t.querySelector("#kxaTl"); if(neu) m.innerHTML=neu.innerHTML; } });
/* Tastatur: Esc hebt die Auswahl auf, Strg/⌘+A wählt alle sichtbaren Geräte */
document.addEventListener("keydown",e=>{ if(!kxaAn()||(document.getElementById("dlg")&&!document.getElementById("dlg").hidden)) return; const inFeld=/^(INPUT|TEXTAREA|SELECT)$/.test((e.target&&e.target.tagName)||"");
  if(e.key==="Escape"&&KXA.ausw.size&&!inFeld){ KXA.ausw.clear(); kxaNeu(); e.preventDefault(); }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="a"&&!inFeld){ const g=kxGebAkt(); if(!g) return; kxaSichtbar(g).forEach(d=>KXA.ausw.add(d.id)); kxaNeu(); e.preventDefault(); } });
/* Ziehen: Raum (Baum) → Linie oder „Ohne Linie“ */
let KXA_ZIEH=null;
document.addEventListener("dragstart",e=>{ const r=e.target.closest&&e.target.closest("[data-raum]"); if(!r||!kxaAn()) return; KXA_ZIEH=r.dataset.raum; try{ e.dataTransfer.setData("text/plain",KXA_ZIEH); e.dataTransfer.effectAllowed="move"; }catch(x){} document.body.classList.add("kxa-zieht"); });
document.addEventListener("dragend",()=>{ KXA_ZIEH=null; document.body.classList.remove("kxa-zieht"); document.querySelectorAll(".kxa-drop").forEach(x=>x.classList.remove("kxa-drop")); });
document.addEventListener("dragover",e=>{ if(!KXA_ZIEH) return; const z=e.target.closest&&e.target.closest("[data-ziel]"); document.querySelectorAll(".kxa-drop").forEach(x=>{ if(x!==z) x.classList.remove("kxa-drop"); }); if(!z) return; e.preventDefault(); z.classList.add("kxa-drop"); });
document.addEventListener("drop",e=>{ if(!KXA_ZIEH) return; const z=e.target.closest&&e.target.closest("[data-ziel]"); if(!z) return; e.preventDefault(); const g=kxGebAkt(), rid=KXA_ZIEH; KXA_ZIEH=null; document.body.classList.remove("kxa-zieht"); if(!g) return;
  const lid=z.dataset.ziel==="-"?"":z.dataset.ziel, l=lid&&g.knx.linien.find(x=>x.id===lid), alt=kxLinieVonRaum(g,rid); if((alt&&alt.id)===(lid||undefined)||(!alt&&!lid)) { kxaNeu(); return; }
  kxaRaeumeZu(g,[rid],lid); if(l) KXA.offen.add("topo"+"l:"+l.id); toast(`${kxRaumTitel(g,rid)} → ${l?`Linie ${l.bereich}.${l.linie}`:"ohne Linie"}`); kxaNeu(); });
