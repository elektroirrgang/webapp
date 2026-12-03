/* ===== Steuerungen im Verteilerplan (Max 29.11.2026) =====
   Wie in HagerCAD/EPLAN: Man beschreibt die Logik – Geräte und Strompfade –, die App leitet daraus ab:
   Steuerstromlaufplan mit Kontaktspiegel und Querverweisen, Potenziale, Reihenklemmen mit Querbrückern, Kabeladern,
   Verdrahtungsliste und Klemmen-Stückliste. Ein Abgang kann „über“ ein Schütz geschaltet werden und auf der Leiste der Schaltung landen.
   Daten am Verteiler: strg:[{id,name,leiste,ls,vert,darst (auto|kompakt|aufgeloest),text,geraete:[{id,bmk,typ,bez,pins,kabel,kabelTyp,ort}],pfade:[{id,bez,von,el:[{g,c}],nach}]}]
     von: {sk} (Steuersicherung) oder {g,pin} · c: Kontakt "11-14" | "a" Antrieb | "f" passives Außengerät · nach: "N" oder {g,pin}
   Gerätetypen: Anschlussbezeichnungen sind übliche Beispiele – je Gerät unter „Anschlüsse“ an das Datenblatt anpassbar. */
const VS_TYP={
  schuetz2:{t:"Installationsschütz 2 S",b:"Q",ort:"in",an:{p:["A1","A2"],s:"spule"},k:[["1-2","S",1],["3-4","S",1]],bsp:"z. B. Hager ESC225"},
  schuetz4:{t:"Installationsschütz 4 S",b:"Q",ort:"in",an:{p:["A1","A2"],s:"spule"},k:[["1-2","S",1],["3-4","S",1],["5-6","S",1],["7-8","S",1]],bsp:"z. B. Hager ESC440"},
  relais:{t:"Koppelrelais 1 W",b:"K",ort:"in",an:{p:["A1","A2"],s:"spule"},k:[["11-14","S"],["11-12","Ö"]],bsp:"Koppelrelais 230 V"},
  stoss:{t:"Stromstoßschalter 1 S",b:"K",ort:"in",an:{p:["A1","A2"],s:"stoss"},k:[["1-2","S",1]],bsp:"z. B. Hager EPN510"},
  uhr:{t:"Zeitschaltuhr digital",b:"K",ort:"in",an:{p:["L","N"],s:"uhr"},k:[["11-14","S"],["11-12","Ö"]],bsp:"z. B. Hager EG071"},
  daemmer:{t:"Dämmerungsschalter",b:"K",ort:"in",an:{p:["L","N"],s:"daemmer"},k:[["11-14","S"],["11-12","Ö"]],fp:["S1","S2"],bsp:"z. B. Hager EE171"},
  treppe:{t:"Treppenlichtzeitschalter",b:"K",ort:"in",an:{p:["L","N"],s:"treppe"},k:[["11-14","S"]],bsp:"Treppenlicht-Automat"},
  taster:{t:"Taster",b:"S",ort:"feld",k:[["13-14","S"]],sym:"taster",kabel:"NYM-J 3×1,5"},
  oeffner:{t:"Taster Öffner (Aus)",b:"S",ort:"feld",k:[["11-12","Ö"]],sym:"taster",kabel:"NYM-J 3×1,5"},
  fuehler:{t:"Lichtfühler",b:"B",ort:"feld",p:["1","2"],kabel:"J-Y(St)Y 2×2×0,8"},
  leuchte:{t:"Leuchte",b:"E",ort:"feld",an:{p:["L","N"],s:"lampe"},pe:1,kabel:"NYM-J 3×1,5"}};
const vsPin=(d,p)=>(d&&d.pins&&d.pins[p])||p;
const vsPins=d=>{ const T=VS_TYP[d.typ]||{}; return [...new Set([...(T.an?T.an.p:[]),...(T.k||[]).flatMap(c=>c[0].split("-")),...(T.fp||[]),...(T.p||[])])]; };
const vsTeile=(d,c)=>{ const T=VS_TYP[d.typ]||{}; return c==="a"?(T.an&&T.an.p)||["A1","A2"]:c==="f"?T.p||["1","2"]:String(c).split("-"); };
function vsElText(d,c){ const T=VS_TYP[d.typ]||{}, [a,b]=vsTeile(d,c).map(p=>vsPin(d,p));
  if(c==="a") return `${d.bmk} ${T.ort==="feld"?"":"Antrieb "}${a}–${b}`; if(c==="f") return `${d.bmk} ${T.t||"Gerät"}`;
  const def=(T.k||[]).find(x=>x[0]===c); return `${d.bmk} ${def&&def[1]==="Ö"?"Öffner":"Schließer"} ${a}–${b}`; }
function vsTeileVon(d){ const T=VS_TYP[d.typ]||{}, R=[]; if(T.an) R.push("a"); (T.k||[]).forEach(c=>R.push(c[0])); if(T.p) R.push("f"); return R; }

/* ---- Zugriff auf die gespeicherten Schaltungen ---- */
function vsV(){ const g=vtGeb(nav.g), v=g&&g.verteiler.find(x=>x.id===nav.id); return v?{g,v}:null; }
function vsSpeichern(r){ r.v.updated=Date.now(); ecGebSpeichern(r.g); render(); }
const vsS=(r,id)=>(r.v.strg||[]).find(s=>s.id===id);
function vsBmkFrei(M,b){ const da=new Set([...M.kreise.map(k=>k.kz),...M.strg.flatMap(S=>S.geraete.map(d=>d.bmk))]); let n=1; while(da.has(`-${b}${n}`)) n++; return `-${b}${n}`; }
function vsLeisteFrei(M){ const da=new Set([...M.kreise.map(k=>k.leiste),...M.strg.map(S=>S.leiste)]); let n=1; while(da.has(`-X${n}`)) n++; return `-X${n}`; }

/* ---- Vorlagen ---- */
const VS_VORL=[
  ["aussen","Außenbeleuchtung","Zeitschaltuhr und Dämmerungsschalter in Reihe auf ein Schütz, Lichtfühler außen"],
  ["stoss","Stromstoßschaltung","Taster außen schalten einen Stromstoßschalter, Licht über dessen Kontakt"],
  ["uhrq","Zeitschaltuhr mit Schütz","z. B. Heizstab, Boiler oder Lüftung zeitgesteuert über ein Schütz"],
  ["leer","Leere Schaltung","Geräte und Strompfade selbst zusammenstellen"]];
function vsVorlage(art,M,o){ const id=uid(), G=[], P=[]; let n=0; const frei=b=>{ const tmp={...M,strg:[...M.strg,{geraete:G}]}; return vsBmkFrei(tmp,b); };
  const ger=(typ,bez,x={})=>{ const d={id:uid(),typ,bmk:frei(VS_TYP[typ].b),bez,...x}; G.push(d); return d; };
  const pf=(bez,el,x={})=>P.push({id:uid(),bez,von:{sk:o.ls},el,nach:"N",...x});
  let text=[], last=null;
  if(art==="aussen"){ const k1=ger("uhr","Zeitschaltuhr"), k2=ger("daemmer","Dämmerungsschalter"), b1=ger("fuehler","Lichtfühler",{ort:"Fassade außen"}), q=ger("schuetz2","Schütz Außenlicht");
    pf("Versorgung Zeitschaltuhr",[{g:k1.id,c:"a"}]); pf("Versorgung Dämmerungsschalter",[{g:k2.id,c:"a"}]);
    P.push({id:uid(),bez:"Lichtfühler",von:{g:k2.id,pin:"S1"},el:[{g:b1.id,c:"f"}],nach:{g:k2.id,pin:"S2"}});
    pf("Schütz Außenlicht",[{g:k1.id,c:"11-14"},{g:k2.id,c:"11-14"},{g:q.id,c:"a"}]); last=q;
    text=[`1. ${k1.bmk} gibt das Zeitfenster frei.`,`2. ${k2.bmk} schließt nur bei Dunkelheit (${b1.bmk}).`,`3. Beide in Reihe: sind beide zu, zieht ${q.bmk} an.`,`4. Hauptkontakt ${q.bmk} schaltet die Außenbeleuchtung.`]; }
  else if(art==="stoss"){ const k=ger("stoss","Stromstoßschalter"), s1=ger("taster","Taster",{ort:"Flur"});
    pf("Taster auf Stromstoßschalter",[{g:s1.id,c:"13-14"},{g:k.id,c:"a"}]); last=k;
    text=[`1. Tastendruck ${s1.bmk} gibt einen Impuls auf ${k.bmk}.`,`2. ${k.bmk} schaltet bei jedem Impuls um.`,`3. Kontakt ${k.bmk} 1–2 schaltet das Licht.`,"Weitere Taster parallel: zusätzlichen Strompfad","mit dem nächsten Taster anlegen."]; }
  else if(art==="uhrq"){ const k=ger("uhr","Zeitschaltuhr"), q=ger("schuetz4","Lastschütz");
    pf("Versorgung Zeitschaltuhr",[{g:k.id,c:"a"}]); pf("Schütz",[{g:k.id,c:"11-14"},{g:q.id,c:"a"}]); last=q;
    text=[`1. ${k.bmk} schaltet im Zeitprogramm.`,`2. Kontakt 11–14 steuert ${q.bmk} an.`,`3. ${q.bmk} schaltet den Laststromkreis.`]; }
  return {S:{id,name:o.name||(VS_VORL.find(x=>x[0]===art)||[])[1]||"Schaltung",leiste:o.leiste,ls:o.ls,vert:"klemmen",text,geraete:G,pfade:P},last}; }

/* ---- Neue Schaltung ---- */
let VS_NEU=null;
function vsNeuDlg(){ const M=VP.M; if(!M) return; const LS1=M.kreise.filter(k=>!k.p3);
  VS_NEU=VS_NEU||{art:"aussen",ls:(LS1.find(k=>/steuer/i.test(k.bez))||LS1[0]||{}).id||"",last:"",leiste:vsLeisteFrei(M)};
  const N=VS_NEU, IC_V={aussen:"vpwHell",stoss:"vpSteuer",uhrq:"vpoZeit",leer:"add"};
  /* Zeilen wie eine Auswahlliste der App: Kennzeichen, Bezeichnung, Absicherung – gewählt = gefüllte Tonfläche */
  const zeile=(act,k,an)=>`<button type="button" class="vsn-z" data-act="${act}" data-v="${esc(k?k.id:"")}" aria-pressed="${!!an}"><b>${esc(k?k.kz:"–")}</b><span>${esc(k?(k.bez||"Abgang"):"Kein Abgang – nur die Steuerung")}</span>${k?`<small>${esc(k.schutz||"")}</small>`:""}</button>`;
  dialog("Neue Steuerung",`<div class="vsn">
    <div class="vsn-vorl">${VS_VORL.map(([k,t,b])=>`<button type="button" data-act="vsVorl" data-v="${k}" aria-pressed="${N.art===k}"><span class="vsn-ic">${icon(IC_V[k]||"vpSteuer")}</span><b>${esc(t)}</b><small>${esc(b)}</small></button>`).join("")}</div>
    <div class="vsn-spalten"><div><div class="vsn-t">Steuersicherung<small>versorgt die Steuerung</small></div><div class="vsn-liste">${LS1.map(k=>zeile("vsLs",k,N.ls===k.id)).join("")||`<p class="meta">Im Verteiler fehlt ein 1-poliger LS – zuerst einen Abgang einfügen.</p>`}</div></div>
      ${N.art!=="leer"?`<div><div class="vsn-t">Geschalteter Abgang<small>wird über den Kontakt geschaltet</small></div><div class="vsn-liste">${zeile("vsLast",null,!N.last)}${M.kreise.filter(k=>k.id!==N.ls).map(k=>zeile("vsLast",k,N.last===k.id)).join("")}</div></div>`:""}</div>
    <div class="fg1 vsn-leiste">${tf("vsNeuLeiste","Klemmleiste der Steuerung",N.leiste,{form:true})}</div></div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="vsAnlegen">Steuerung anlegen</button>`,{breit:true}); }
function vsAnlegen(){ const r=vsV(), M=VP.M, N=VS_NEU; if(!r||!M||!N) return; if(!N.ls){ toast("Bitte eine Steuersicherung wählen"); return; }
  const leiste=String(formVals().vsNeuLeiste||N.leiste||vsLeisteFrei(M)).trim();
  const {S,last}=vsVorlage(N.art,M,{ls:N.ls,leiste}); r.v.strg=[...(r.v.strg||[]),S];
  if(N.last&&last){ const s=r.g.stromkreise.find(x=>x.id===N.last); if(s){ s.vp=s.vp||{}; s.vp.ueber={s:S.id,g:last.id}; s.vp.leiste=leiste; } }
  VS_NEU=null; closeOverlays(); VP.selP=null; VP.sel=null; vsSpeichern(r);
  const i=(VP.S||[]).findIndex(b=>b.sid===S.id); if(i>=0){ nav.b=i; render(); } toast(`${S.name} angelegt – Klemmen und Drähte sind berechnet`); }

/* ---- Bearbeiten im rechten Bereich ---- */
const vsIn=(attr,label,val,ph="")=>`<div class="tf${ph?" fl":""}"><input data-vs="${esc(attr)}" type="text" value="${esc(val??"")}" placeholder="${esc(ph||" ")}" autocomplete="off"><label>${esc(label)}</label></div>`;
function vsKette(S,p){ const dv=id=>S.geraete.find(d=>d.id===id), k=VP.M&&VP.M.kreise.find(x=>x.id===((p.von&&p.von.sk)||S.ls));
  const von=p.von&&p.von.g?`${(dv(p.von.g)||{}).bmk}:${p.von.pin}`:k?`${k.kz}`:"?", nach=p.nach&&p.nach.g?`${(dv(p.nach.g)||{}).bmk}:${p.nach.pin}`:"N";
  return [von,...(p.el||[]).map(e=>{ const d=dv(e.g); return d?vsElText(d,e.c):"?"; }),nach].join(" → "); }
function vsSchaltungPanel(S,darf){ const dis=darf?"":"disabled", M=VP.M, LS1=M.kreise.filter(k=>!k.p3);
  const ger=d=>{ const T=VS_TYP[d.typ]||{}, feld=T.ort==="feld", pins=[...new Set([...(T.an?T.an.p:[]),...(T.k||[]).flatMap(c=>c[0].split("-")),...(T.fp||[]),...(T.p||[])])];
    return `<div class="vs-ger"><div class="vs-gk"><b>${esc(d.bmk)}</b><span>${esc(T.t||d.typ)}${feld?" · außen":""}</span><button type="button" class="icon-btn sm" data-act="vsGerWeg" data-id="${esc(d.id)}" aria-label="Gerät entfernen" ${dis}>${icon("close")}</button></div>
      <div class="vp-2">${vsIn(`dev|${d.id}|bmk`,"BMK",d.bmk)}${vsIn(`dev|${d.id}|bez`,"Bezeichnung",d.bez,T.t)}</div>
      ${feld?`<div class="vp-2">${vsIn(`dev|${d.id}|kabel`,"Kabel-BMK",d.kabel,d._wAuto||"automatisch")}${vsIn(`dev|${d.id}|kabelTyp`,"Kabeltyp",d.kabelTyp,T.kabel||"")}</div>${vsIn(`dev|${d.id}|ort`,"Ort",d.ort,"außen")}`:""}
      <details class="vs-pins"><summary>Anschlüsse anpassen${T.bsp?` · ${esc(T.bsp)}`:""}</summary><div class="vs-pg">${pins.map(p=>vsIn(`pin|${d.id}|${p}`,p,(d.pins||{})[p]||"",p)).join("")}</div></details></div>`; };
  return `<div class="vp-pk"><div class="vp-ph"><span><b>Steuerung</b> ${esc(S.name||"")}</span></div><fieldset class="vp-fs" ${dis}>
    <div class="vp-2">${vsIn(`sch|${S.id}|name`,"Name",S.name)}${vsIn(`sch|${S.id}|leiste`,"Klemmleiste",S.leiste)}</div>
    <div class="lbl">Steuersicherung</div><div class="chips vs-chips">${LS1.map(k=>`<button type="button" class="chip" data-act="vsLsSetz" data-v="${esc(k.id)}" aria-pressed="${S.ls===k.id}">${esc(k.kz)}</button>`).join("")}</div>
    <div class="lbl">Verteilung von L und N</div>${seg("vsVert",S.vert==="direkt"?"direkt":"klemmen",[["klemmen","Reihenklemmen + Querbrücker"],["direkt","direkt verdrahtet"]])}
    <div class="lbl">Zeichnung</div>${seg("vsDarst",["kompakt","aufgeloest"].includes(S.darst)?S.darst:"auto",[["auto","Automatisch"],["kompakt","Geräte als Ganzes"],["aufgeloest","Aufgelöst"]])}
    <div class="lbl">Strompfade</div><div class="vs-pf">${S.pfade.map((p,i)=>`<button type="button" data-act="vsPfadAuf" data-id="${esc(p.id)}"><span class="vp-bn">${i+1}</span><span><b>${esc(p.bez||"Strompfad")}</b><small>${esc(vsKette(S,p))}</small></span>${icon("chev")}</button>`).join("")}
      <button type="button" class="btn-text vs-plus" data-act="vsPfadNeu">${icon("add")}Strompfad</button></div>
    <div class="lbl">Busgeräte (KNX/DALI)</div>${(S.bus||[]).map((d,i)=>`<div class="vs-ger"><div class="vs-gk"><b>${esc(d.bmk)}</b><span>${esc(d.typ==="knxsv"?"KNX-Spannungsversorgung":d.typ==="knx"?"KNX-Gerät":"DALI-Gateway")}</span><button type="button" class="icon-btn sm" data-act="vsBusWeg" data-v="${i}" aria-label="Busgerät entfernen" ${dis}>${icon("close")}</button></div>
      <div class="vp-2">${vsIn(`bus|${S.id}|${i}|bmk`,"BMK",d.bmk)}${vsIn(`bus|${S.id}|${i}|art`,"Typ",d.art,d.typ==="knxsv"?"TXA111":"TYFS671D")}</div>
      <div class="vp-2">${d.typ==="knxsv"?vsIn(`bus|${S.id}|${i}|ma`,"Strom",d.ma,"320 mA"):vsIn(`bus|${S.id}|${i}|adr`,"KNX-Adresse",d.adr,"1.1.1")}${d.typ==="knx"?vsIn(`bus|${S.id}|${i}|t`,"Bezeichnung",d.t,"Glastaster"):""}</div>
      <div class="chips vs-chips"><button type="button" class="chip" data-act="vsBusHilf" data-v="${i}" aria-pressed="${!!(d.typ==="knxsv"?d.hilfsAus:d.hilfs)}">${d.typ==="knxsv"?"Hilfsspannung-Ausgang (gelb/weiß)":"über Hilfsspannung versorgt (gelb/weiß)"}</button></div></div>`).join("")}
    <div class="chips vs-chips">${[["knxsv","KNX-Spannungsversorgung"],["daligw","DALI-Gateway"],["knx","KNX-Gerät"]].map(([k,t])=>`<button type="button" class="chip" data-act="vsBusNeu" data-v="${k}">${icon("add")}${t}</button>`).join("")}</div>
    <div class="lbl">Geräte</div>${S.geraete.map(ger).join("")}
    <div class="chips vs-chips">${Object.entries(VS_TYP).map(([k,T])=>`<button type="button" class="chip" data-act="vsGerNeu" data-v="${k}">${icon("add")}${esc(T.t)}</button>`).join("")}</div>
    </fieldset>
    <p class="meta">Klemmen, Querbrücker, Kabeladern, Verdrahtungsliste und Kontaktspiegel rechnet die App aus den Strompfaden. Ein Laststromkreis wird beim Abgang unter „Geschaltet über“ an ein Schütz gehängt. Zeichnung „Automatisch“: kleine Steuerungen mit Geräten als Ganzes, große aufgelöst nach Norm.</p>
    ${darf?`<button type="button" class="btn-text danger vs-weg" data-act="vsWegAsk">Steuerung löschen</button>`:""}</div>`; }
function vsPfadPanel(S,p,darf){ const dis=darf?"":"disabled", M=VP.M, i=S.pfade.indexOf(p), dv=id=>S.geraete.find(d=>d.id===id);
  /* Anfang und Ende: Steuersicherung, N oder ein beliebiger Geräteanschluss – so entstehen Parallelzweige (z. B. Hand-Ein, Selbsthaltung) */
  const quellen=[...M.kreise.filter(k=>!k.p3).map(k=>["sk:"+k.id,k.kz]),...S.geraete.flatMap(d=>vsPins(d).map(x=>[`g:${d.id}:${x}`,`${d.bmk}:${vsPin(d,x)}`]))];
  const vonV=p.von&&p.von.g?`g:${p.von.g}:${p.von.pin}`:`sk:${(p.von&&p.von.sk)||S.ls}`, nachV=p.nach&&p.nach.g?`g:${p.nach.g}:${p.nach.pin}`:"N";
  return `<div class="vp-pk"><div class="vp-ph"><span><b>Strompfad ${i+1}</b> ${esc(S.name||"")}</span><button type="button" class="icon-btn" data-act="vsPfadZu" aria-label="Zurück zur Steuerung">${icon("close")}</button></div><fieldset class="vp-fs" ${dis}>
    ${vsIn(`pfad|${S.id}|${p.id}|bez`,"Bezeichnung",p.bez,"z. B. Schütz Außenlicht")}
    <div class="lbl">Von (Anfang oben)</div><div class="chips vs-chips">${quellen.map(([v,t])=>`<button type="button" class="chip" data-act="vsVon" data-v="${esc(v)}" aria-pressed="${v===vonV}">${esc(t)}</button>`).join("")}</div>
    <div class="lbl">Reihenfolge von oben nach unten</div><div class="vs-el">${(p.el||[]).map((e,j)=>{ const d=dv(e.g); return `<div><span>${esc(d?vsElText(d,e.c):"?")}</span><button type="button" class="icon-btn sm" data-act="vsElAuf" data-v="${j}" aria-label="Nach oben" ${j?"":"disabled"}>${icon("chev")}</button><button type="button" class="icon-btn sm" data-act="vsElWeg" data-v="${j}" aria-label="Entfernen">${icon("close")}</button></div>`; }).join("")||`<p class="meta">Noch leer – unten Kontakte und Antriebe antippen.</p>`}</div>
    <div class="lbl">Einfügen</div><div class="chips vs-chips">${S.geraete.flatMap(d=>vsTeileVon(d).map(c=>`<button type="button" class="chip" data-act="vsElAdd" data-g="${esc(d.id)}" data-v="${esc(c)}">${icon("add")}${esc(vsElText(d,c))}</button>`)).join("")}</div>
    <div class="lbl">Nach (Ende unten) – ein Geräteanschluss ergibt einen Parallelzweig</div><div class="chips vs-chips">${[["N","N"],...quellen.filter(q=>q[0].startsWith("g:"))].map(([v,t])=>`<button type="button" class="chip" data-act="vsNach" data-v="${esc(v)}" aria-pressed="${v===nachV}">${esc(t)}</button>`).join("")}</div></fieldset>
    ${darf?`<button type="button" class="btn-text danger vs-weg" data-act="vsPfadWeg">Strompfad löschen</button>`:""}</div>`; }
/* Abgang: geschaltet über ein Schütz, mehrere Leitungen */
function vsAbgangTeil(k,darf){ const M=VP.M, dis=darf?"":"disabled", Q=M.strg.flatMap(S=>S.geraete.filter(d=>(VS_TYP[d.typ]||{}).k&&(VS_TYP[d.typ].k.some(c=>c[2])||VS_TYP[d.typ].ort!=="feld")&&VS_TYP[d.typ].ort!=="feld").map(d=>({S,d})));
  const u=k.vp.ueber||{};
  return `<fieldset class="vp-fs" ${dis}>${Q.length?`<div class="lbl">Geschaltet über</div><div class="chips vs-chips"><button type="button" class="chip" data-act="vpUeber" data-v="" aria-pressed="${!u.g}">direkt</button>${Q.map(({S,d})=>`<button type="button" class="chip" data-act="vpUeber" data-v="${esc(S.id+"|"+d.id)}" aria-pressed="${u.g===d.id}">${esc(d.bmk)} ${esc(d.bez||"")}</button>`).join("")}</div>`:""}
    <div class="lbl">Leitungen an diesem Abgang</div>${seg("vpKabelN",String(Math.max(1,+k.vp.kabel||1)),["1","2","3","4","5","6"].map(x=>[x,x]))}
    ${u.g?"":`<div class="lbl">Kontakte im Abgang</div><p class="meta vs-kth">Zwischen Automat und Klemme in Reihe, z. B. Zeitschaltuhr und Schütz. Klemmen von oben nach unten, beim Wechsler drei.</p>
      <div class="vs-kt">${(k.vp.kontakte||[]).map((c,i)=>`<div class="vs-ktz">${vsIn(`kt|${i}|bmk`,"BMK",c.bmk,"-K1")}${vsIn(`kt|${i}|bez`,"Gerät",c.bez||"","Schütz")}${vsIn(`kt|${i}|pins`,"Klemmen",Array.isArray(c.pins)?c.pins.join(" "):c.pins||"","13 14")}${darf?`<button type="button" class="vs-ktw" data-act="vsKtWeg" data-v="${i}" aria-label="Kontakt entfernen">${icon("close")}</button>`:""}</div>`).join("")}</div>
      ${darf&&(k.vp.kontakte||[]).length<2?`<button type="button" class="btn-text vs-plus" data-act="vsKtNeu">${icon("add")}Kontakt eintragen</button>`:""}`}
    ${M.strg.length?`<div class="lbl">Klemmleiste</div><div class="chips vs-chips"><button type="button" class="chip" data-act="vpLeisteW" data-v="" aria-pressed="${!k.vp.leiste}">${esc(k.leisteAuto)} (Gruppe)</button>${M.strg.map(S=>`<button type="button" class="chip" data-act="vpLeisteW" data-v="${esc(S.leiste)}" aria-pressed="${k.vp.leiste===S.leiste}">${esc(S.leiste)} ${esc(S.name||"")}</button>`).join("")}</div>`:""}</fieldset>`; }
function vsListe(M,darf){ return `<div class="lbl">Steuerungen</div><div class="vs-pf">${M.strg.map(S=>`<button type="button" data-act="vsSchAuf" data-id="${esc(S.id)}"><span class="vp-bn">${esc(S.leiste||"")}</span><span><b>${esc(S.name||"Schaltung")}</b><small>${S.geraete.length} Geräte · ${S.pfade.length} Strompfade</small></span>${icon("chev")}</button>`).join("")}
  ${darf?`<button type="button" class="btn-text vs-plus" data-act="vsNeu">${icon("add")}Neue Steuerung</button>`:""}</div>`; }

/* ---- Ändern ---- */
document.addEventListener("change",e=>{ const el=e.target; if(!el||!el.dataset||!el.dataset.vs||nav.v!=="vplan"||!(vpDarf()||(el.dataset.vs==="hw"&&vpDarfAbg()))) return; const r=vsV(); if(!r) return; const [art,a,b,c]=el.dataset.vs.split("|"), w=String(el.value||"").trim();
  if(art==="sch"){ const S=vsS(r,a); if(!S) return; if(b==="leiste"){ const alt=S.leiste; S.leiste=w||alt; r.g.stromkreise.forEach(s=>{ if(s.vp&&s.vp.leiste===alt) s.vp.leiste=S.leiste; }); } else S[b]=w; }
  else if(art==="bus"){ const S=vsS(r,a), d=S&&(S.bus||[])[+b]; if(!d) return; if(c==="bmk"&&!w) return; if(w) d[c]=c==="bmk"&&!w.startsWith("-")?"-"+w:w; else delete d[c]; }
  else if(art==="dev"||art==="pin"){ const S=(r.v.strg||[]).find(s=>s.geraete.some(d=>d.id===a)), d=S&&S.geraete.find(x=>x.id===a); if(!d) return;
    if(art==="dev"){ if(b==="bmk"&&!w) return; if(w) d[b]=w; else delete d[b]; } else { d.pins=d.pins||{}; if(w&&w!==b) d.pins[b]=w; else delete d.pins[b]; if(!Object.keys(d.pins).length) delete d.pins; } }
  else if(art==="kt"||art==="hw"){ const s=r.g.stromkreise.find(x=>x.id===VP.sel); if(!s) return; s.vp=s.vp||{};
    if(art==="hw"){ if(w) s.vp.hinweis=String(el.value||"").trim(); else delete s.vp.hinweis; }
    else { const L=s.vp.kontakte=(s.vp.kontakte||[]).map(c=>({...c})), c=L[+a]; if(!c) return; if(b==="bmk"&&w&&!w.startsWith("-")) c.bmk="-"+w; else c[b]=w; } }
  else if(art==="pfad"){ const S=vsS(r,a), p=S&&S.pfade.find(x=>x.id===b); if(!p) return; p[c]=w; }
  vsSpeichern(r); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.dataset&&e.target.dataset.vs){ e.preventDefault(); e.target.blur(); } });
const vsAktS=()=>{ const r=vsV(); if(!r) return null; const B=(VP.S||[])[+nav.b||0]; const S=vsS(r,VP.selS||(B&&B.sid)); return S?{r,S}:null; };
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="vs"],[data-act="vpUeber"],[data-act="vpKabelN"],[data-act="vpLeisteW"]'); if(!b||(nav.v!=="vplan"&&!b.closest("#dlg"))) return;
  const a=b.dataset.act; if(!/^(vs[A-Z]|vpUeber|vpKabelN|vpLeisteW)/.test(a)) return; e.stopPropagation(); e.preventDefault();
  const v=b.dataset.v;
  if(a==="vsNeu"){ VS_NEU=null; vsNeuDlg(); return; }
  if(a==="vsVorl"||a==="vsLs"||a==="vsLast"){ const F=formVals(); VS_NEU=Object.assign(VS_NEU||{},{[a==="vsVorl"?"art":a==="vsLs"?"ls":"last"]:v},F.vsNeuLeiste?{leiste:F.vsNeuLeiste}:{}); vsNeuDlg(); return; }
  if(a==="vsAnlegen"){ vsAnlegen(); return; }
  if(!vpDarf()) return; const r=vsV(); if(!r) return;
  if(a==="vsKtNeu"||a==="vsKtWeg"){ const s=r.g.stromkreise.find(x=>x.id===VP.sel); if(!s) return; s.vp=s.vp||{}; const L=(s.vp.kontakte||[]).map(c=>({...c}));
    if(a==="vsKtNeu") L.push({bmk:"",bez:"",pins:""}); else L.splice(+v,1); if(L.length) s.vp.kontakte=L; else delete s.vp.kontakte; vsSpeichern(r); return; }
  if(a==="vpUeber"||a==="vpKabelN"||a==="vpLeisteW"){ const s=r.g.stromkreise.find(x=>x.id===VP.sel); if(!s) return; s.vp=s.vp||{};
    if(a==="vpUeber"){ if(v){ const [sid,gid]=v.split("|"); s.vp.ueber={s:sid,g:gid}; const S=vsS(r,sid); if(S&&!s.vp.leiste) s.vp.leiste=S.leiste; } else delete s.vp.ueber; }
    if(a==="vpKabelN"){ if(+v>1) s.vp.kabel=+v; else delete s.vp.kabel; }
    if(a==="vpLeisteW"){ if(v) s.vp.leiste=v; else delete s.vp.leiste; }
    vsSpeichern(r); return; }
  if(a==="vsSchAuf"){ VP.selS=b.dataset.id; VP.selP=null; VP.sel=null; const i=(VP.S||[]).findIndex(x=>x.sid===b.dataset.id); if(i>=0) nav.b=i; render(); return; }
  if(a==="vsPfadAuf"){ VP.selP=b.dataset.id; render(); return; }
  if(a==="vsPfadZu"){ VP.selP=null; render(); return; }
  const x=vsAktS(); if(!x) return; const S=x.S, p=S.pfade.find(q=>q.id===VP.selP);
  switch(a){
    case "vsLsSetz": S.ls=v; break;
    case "vsVert": S.vert=v==="direkt"?"direkt":"klemmen"; break;
    case "vsDarst": if(v==="kompakt"||v==="aufgeloest") S.darst=v; else delete S.darst; break;
    case "vsBusNeu": { S.bus=S.bus||[]; const n0=new Set([...(S.bus||[]).map(d=>d.bmk),...S.geraete.map(d=>d.bmk)]); let n=1; while(n0.has(`-D${n}`)) n++; S.bus.push({bmk:`-D${n}`,typ:v,art:"",t:v==="knxsv"?"Spg.vers.":v==="knx"?"KNX-Gerät":"Gateway"}); break; }
    case "vsBusWeg": { S.bus=(S.bus||[]).filter((_,i)=>i!==+v); break; }
    case "vsBusHilf": { const d=(S.bus||[])[+v]; if(!d) return; const k=d.typ==="knxsv"?"hilfsAus":"hilfs"; if(d[k]) delete d[k]; else d[k]=true; break; }
    case "vsGerNeu": { const T=VS_TYP[v]; if(!T) return; S.geraete.push({id:uid(),typ:v,bmk:vsBmkFrei(VP.M,T.b),bez:T.t}); break; }
    case "vsGerWeg": { const id=b.dataset.id; S.geraete=S.geraete.filter(d=>d.id!==id); S.pfade.forEach(q=>{ q.el=(q.el||[]).filter(e=>e.g!==id); if(q.von&&q.von.g===id) q.von={sk:S.ls}; if(q.nach&&q.nach.g===id) q.nach="N"; });
      r.g.stromkreise.forEach(s=>{ if(s.vp&&s.vp.ueber&&s.vp.ueber.g===id) delete s.vp.ueber; }); break; }
    case "vsPfadNeu": { const q={id:uid(),bez:"",von:{sk:S.ls},el:[],nach:"N"}; S.pfade.push(q); VP.selP=q.id; break; }
    case "vsPfadWeg": if(!p) return; S.pfade=S.pfade.filter(q=>q!==p); VP.selP=null; break;
    case "vsVon": if(!p) return; p.von=v.startsWith("sk:")?{sk:v.slice(3)}:{g:v.split(":")[1],pin:v.split(":").slice(2).join(":")}; break;
    case "vsNach": if(!p) return; p.nach=v==="N"?"N":{g:v.split(":")[1],pin:v.split(":").slice(2).join(":")}; break;
    case "vsElAdd": if(!p) return; p.el=[...(p.el||[]),{g:b.dataset.g,c:v}]; break;
    case "vsElWeg": if(!p) return; p.el.splice(+v,1); break;
    case "vsElAuf": if(!p||!+v) return; { const j=+v; [p.el[j-1],p.el[j]]=[p.el[j],p.el[j-1]]; } break;
    case "vsWegAsk": confirmDlg("Steuerung löschen?",`„${S.name||"Schaltung"}“ mit Geräten und Strompfaden wird entfernt. Abgänge, die über sie geschaltet waren, werden wieder direkt.`,"Löschen","vsWeg"); return;
    case "vsWeg": r.v.strg=(r.v.strg||[]).filter(q=>q.id!==S.id); r.g.stromkreise.forEach(s=>{ if(s.vp&&s.vp.ueber&&s.vp.ueber.s===S.id){ delete s.vp.ueber; if(s.vp.leiste===S.leiste) delete s.vp.leiste; } }); VP.selS=null; VP.selP=null; closeOverlays(); nav.b=0; break;
    default: return; }
  vsSpeichern(r); },true);
