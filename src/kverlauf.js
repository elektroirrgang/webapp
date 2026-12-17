/* Verlauf und Erinnerungen beim Kunden – das CRM-Herz (Max 17.12.2026)
   Eigene Einträge (Anruf, Notiz, Mail) liegen in „kverlauf“: {kundeId, art, mit, text, ts, erin:{am,wer,erledigt}}.
   Aufträge, Prüfungen, Baustellen und Dokumente kommen automatisch dazu (nur Anzeige, keine Kopie).
   Erinnerung = Wecker am Kunden: am Tag X steht sie in der Glocke des Zuständigen (siehe meldungenRoh) und oben auf der Kundenseite. */
IC.kvWecker=IC.kvWecker||"M22 5.72l-4.6-3.86-1.29 1.53 4.6 3.86L22 5.72zM7.88 3.39L6.6 1.86 2 5.71l1.29 1.53 4.59-3.85zM12.5 8H11v6l4.75 2.85.75-1.23-4-2.37V8zM12 4c-4.97 0-9 4.03-9 9s4.02 9 9 9c4.97 0 9-4.03 9-9s-4.03-9-9-9zm0 16c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z";
IC.kvNotiz=IC.kvNotiz||"M3 10h11v2H3v-2zm0-2h11V6H3v2zm0 8h7v-2H3v2zm15.01-3.13l.71-.71c.39-.39 1.02-.39 1.41 0l.71.71c.39.39.39 1.02 0 1.41l-.71.71-2.12-2.12zm-.71.71l-5.3 5.3V21h2.12l5.3-5.3-2.12-2.12z";
const KV_ART={anruf:["Anruf","phone"],notiz:["Notiz","kvNotiz"],mail:["Mail","mail"]};
const kvDa=()=>typeof DB!=="undefined"&&!!DB.kverlauf;
const kvTagStr=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const kvHeute=()=>kvTagStr(new Date());
const kvPlus=n=>{ const d=new Date(); d.setDate(d.getDate()+n); return kvTagStr(d); };
const kvDatum=s=>s?s.split("-").reverse().slice(0,2).join(".")+".":"";
const kvWer=w=>w&&(w.mail||w.name)?(typeof persKurz==="function"?persKurz(w.mail,w.name):(w.name||w.mail)):"";
const kvEigene=kid=>kvDa()?live("kverlauf").filter(e=>e.kundeId===kid):[];
const kvOffen=kid=>kvEigene(kid).filter(e=>e.erin&&e.erin.am&&!e.erin.erledigt).sort((a,b)=>a.erin.am.localeCompare(b.erin.am));
let KV_F="alle";
/* alles zum Kunden nach Zeit – eigene Einträge plus Aufträge, Prüfungen, Baustellen, Dokumente */
function kvAlle(k){ const L=[], P=o=>{ if(o.ts) L.push(o); };
  kvEigene(k.id).forEach(e=>{ const a=KV_ART[e.art]||KV_ART.notiz; P({ts:e.ts||e.created,f:e.art==="anruf"?"anruf":"notiz",ic:a[1],t:a[0]+(e.mit?` ${e.mit}`:""),s:e.text||"",wer:e.createdBy,attr:`data-act="kvEdit" data-id="${esc(e.id)}"`,erin:e.erin}); });
  live("vorgaenge").filter(v=>v.kundeId===k.id&&v.typ!=="meldung").forEach(v=>{ const t=typeof vgTitel==="function"?vgTitel(v):(v.anliegen||"Auftrag"), attr=`data-act="kvAuftrag" data-id="${esc(v.id)}"`, x=v.s&&v.s.ausgefuehrt;
    P({ts:v.created,f:"auftrag",ic:"board",t:"Auftrag angelegt",s:t,wer:v.createdBy,attr});
    if(x&&x.at) P({ts:x.at,f:"auftrag",ic:"done",t:"Auftrag ausgeführt",s:t,wer:x.wer,attr}); });
  live("baustellen").filter(b=>b.kundeId===k.id).forEach(b=>P({ts:b.created,f:"auftrag",ic:"baustelle",t:"Baustelle angelegt",s:b.name||"",wer:b.createdBy,attr:`href="../baustelle/"`}));
  live("pruefungen").filter(p=>p.kundeId===k.id).forEach(p=>{ const d=p.p&&p.p.datum, ts=d?new Date(d+"T12:00:00").getTime():p.created;
    P({ts,tag:1,f:"auftrag",ic:"ev",t:typeof pStand==="function"&&pStand(p)==="ok"?"Prüfung abgeschlossen":"Prüfung",s:[p.p&&p.p.art,(typeof ladeparkOf==="function"&&ladeparkOf(p.ladeparkId)||{}).name].filter(Boolean).join(" · "),wer:p.createdBy,attr:`href="../evse/"`}); });
  if(typeof dateienVon==="function") dateienVon("kunden",k.id).forEach(d=>P({ts:d.created,f:"doku",ic:"doc",t:"Dokument",s:d.name||"",wer:d.createdBy,attr:`data-act="dateiOeffnen" data-id="${esc(d.id)}"`}));
  return L.sort((a,b)=>b.ts-a.ts); }
function kvZeit(ts,kurz,tag){ const d=new Date(ts), t=kvTagStr(d), h=kvHeute(), g=kvPlus(-1), uhr=d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});
  if(t===h) return kurz||tag?"Heute":uhr; if(t===g) return kurz||tag?"Gestern":uhr; return d.getFullYear()===new Date().getFullYear()?kvDatum(t):d.toLocaleDateString("de-DE"); }
function kvGruppe(ts){ const d=new Date(ts), t=kvTagStr(d); if(t===kvHeute()) return "Heute"; if(t===kvPlus(-1)) return "Gestern";
  const m=d.toLocaleDateString("de-DE",{month:"long"}); return d.getFullYear()===new Date().getFullYear()?m:`${m} ${d.getFullYear()}`; }
/* eine Zeile – iPhone im Blatt-Stil, sonst Liste wie überall */
function kvZeile(e,ios,kurz){ const wer=kvWer(e.wer), w=[kvZeit(e.ts,kurz,e.tag),wer].filter(Boolean).join(" · "), tag=/^href/.test(e.attr)?"a":"button";
  const er=e.erin&&e.erin.am&&!e.erin.erledigt?`<span class="kv-er">${icon("kvWecker")}${esc(kvDatum(e.erin.am))}</span>`:"";
  if(ios) return `<${tag} ${tag==="button"?'type="button" ':""}class="ios-r kdb-r kv-r" ${e.attr}><span class="kdi-bs">${icon(e.ic)}</span><span class="ios-pn"><b>${esc(e.t)}</b>${e.s?`<small>${esc(e.s)}</small>`:""}${er}</span><span class="kv-w">${esc(w)}</span></${tag}>`;
  return `<${tag==="a"?"a":"div"} class="li kv-li" ${tag==="a"?"":'role="button" tabindex="0" '}${e.attr}${tag==="a"?' style="text-decoration:none;color:inherit"':""}><span class="av">${icon(e.ic)}</span><span class="lt"><span class="h">${esc(e.t)}</span>${e.s?`<span class="s">${esc(e.s)}</span>`:""}${er}</span><span class="kv-w">${esc(w)}</span></${tag==="a"?"a":"div"}>`; }
/* Erinnerungs-Karte oben auf der Kundenseite */
function kvErinKarte(k){ if(!kvDa()) return ""; const O=kvOffen(k.id); if(!O.length) return ""; const h=kvHeute();
  return `<div class="kv-erin-w">${O.map(e=>{ const am=e.erin.am, tt=am<h?`Erinnerung überfällig · seit ${kvDatum(am)}`:am===h?"Erinnerung heute":`Erinnerung am ${kvDatum(am)}`, wer=e.erin.wer&&(e.erin.wer.name||e.erin.wer.mail)?kvWer(e.erin.wer):"";
    return `<div class="kv-erin${am<=h?" faellig":""}" role="button" tabindex="0" data-act="kvEdit" data-id="${esc(e.id)}"><span class="kv-erin-s">${icon("kvWecker")}</span><span class="kv-erin-t"><b>${esc(tt)}</b><span>${esc([String(e.text||KV_ART[e.art]&&KV_ART[e.art][0]||"").split("\n")[0],wer].filter(Boolean).join(" · "))}</span></span><button type="button" class="kv-erl" data-act="kvErl" data-id="${esc(e.id)}">Erledigt</button></div>`; }).join("")}</div>`; }
/* Abschnitt „Verlauf“ ganz unten (unter der Notiz) – die letzten drei, „Alle“ öffnet die ganze Zeitleiste */
function kvAbschnitt(k,ios){ if(!kvDa()) return ""; const L=kvAlle(k), id=esc(k.id), drei=L.slice(0,3).map(e=>kvZeile(e,ios,true)).join("");
  if(ios) return `<p class="sup ios-k">Verlauf</p><div class="ios-grp kv-grp">${drei}<div class="ios-r kv-fuss"><button type="button" class="kv-neu" data-act="kvNeu" data-id="${id}">${icon("add")}<span>Eintrag</span></button>${L.length>3?`<button type="button" class="kv-alle" data-act="kvAlle" data-id="${id}">Alle ${L.length}${icon("chev")}</button>`:""}</div></div>${L.length?"":`<p class="sup ios-fuss">Anrufe und Notizen zum Kunden – Aufträge, Prüfungen und Dokumente erscheinen hier von selbst.</p>`}`;
  return `<div class="sec-lbl">Verlauf</div>${L.length?listOf(L.slice(0,3).map(e=>kvZeile(e,false,true))):""}<div class="kv-knoepfe"><button type="button" class="btn-text" data-act="kvNeu" data-id="${id}">${icon("add")} Eintrag</button>${L.length>3?`<button type="button" class="btn-text" data-act="kvAlle" data-id="${id}">Alle ${L.length} anzeigen</button>`:""}</div>`; }
/* ganzer Verlauf: Blatt (iPhone) bzw. Fenster, Pillen bauen nur den Inhalt neu */
const KV_FILTER=[["alle","Alles"],["anruf","Anrufe"],["notiz","Notizen"],["auftrag","Aufträge"]];
function kvAlleInhalt(k){ const ios=typeof blHandy==="function"&&blHandy()&&((typeof IOS_BLATT!=="undefined"&&IOS_BLATT)||(typeof kdIos==="function"&&kdIos())), L=kvAlle(k).filter(e=>KV_F==="alle"||e.f===KV_F), G=[];
  L.forEach(e=>{ const g=kvGruppe(e.ts); let x=G[G.length-1]; if(!x||x.g!==g){ x={g,L:[]}; G.push(x); } x.L.push(e); });
  return `<div class="chips kv-chips">${KV_FILTER.map(([v,t])=>`<button type="button" class="chip" data-act="kvF" data-v="${v}" aria-pressed="${KV_F===v}">${t}</button>`).join("")}</div>`
    +(G.length?G.map(x=>`<p class="sup ios-k kv-tag">${esc(x.g)}</p>${ios?`<div class="ios-grp">${x.L.map(e=>kvZeile(e,true)).join("")}</div>`:listOf(x.L.map(e=>kvZeile(e,false)))}`).join(""):`<p class="sup kdb-leer">Noch nichts.</p>`); }
function kvAlleAuf(kid){ const k=DB.kunden.get(kid); if(!k) return; KV_F="alle";
  dialog("Verlauf",`<div class="fg1 ios-form kvb" data-id="${esc(kid)}">${kvAlleInhalt(k)}</div>`,`${kvDarf(k)?`<button class="btn-text" data-act="kvNeu" data-id="${esc(kid)}">Eintrag hinzufügen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Fertig</button>`,{blatt:true,breit:true}); if(typeof bilderFuellen==="function") bilderFuellen();
  const ok=document.querySelector("#dlg .bl-ok"); if(ok){ ok.innerHTML=icon("add"); ok.classList.add("kv-plus"); ok.setAttribute("aria-label","Eintrag hinzufügen"); } }   /* oben rechts „+“ statt Haken (Max' Entwurf) */
const kvDarf=k=>typeof canEdit!=="function"||canEdit(k);
/* Neuer Eintrag / bearbeiten – normales Formular, am iPhone macht blattAuto das Irrgang-Blatt daraus */
let KV_ED=null;
function kvForm(kid,eid){ const k=DB.kunden.get(kid), e=eid?DB.kverlauf.get(eid):null; if(!k) return; KV_ED={kid,eid:e&&e.id};
  const art=e?e.art:"anruf", er=e&&e.erin||null, T=(typeof team==="function"?team():[]).filter(m=>m.mail);
  const mitL=[...new Set([...(typeof kontakteVon==="function"?kontakteVon(k):[]).map(x=>x.name).filter(Boolean),...(e&&e.mit?[e.mit]:[])])];
  const wann=er&&!er.erledigt?"tag":"";
  dialog(e?"Eintrag bearbeiten":"Neuer Eintrag",`<div class="fg1 kv-form"><input type="hidden" data-f="kvArt" value="${esc(art)}">
    ${seg("kvArtW",art,[["anruf","Anruf"],["notiz","Notiz"],["mail","Mail"]],"kv-art")}
    ${sf("kvMit","Mit wem",e?e.mit||"":(mitL.length===1?mitL[0]:""),[["","Niemand bestimmtes"],...mitL.map(n=>[n,n])],{form:true})}
    ${ta("kvText","Was wurde besprochen",e?e.text||"":"",{form:true,ph:"z. B. will ein Angebot, Entscheidung nach Weihnachten"})}
    ${sf("kvWann","Erinnern",wann,[["","Nicht erinnern"],["1","Morgen"],["7","In 1 Woche"],["14","In 2 Wochen"],["30","In 1 Monat"],["tag","An einem Tag …"]],{form:true})}
    <div class="kv-am"${wann==="tag"?"":" hidden"}>${tf("kvAm","Am",er&&er.am||kvPlus(14),{form:true,type:"date"})}</div>
    <div class="kv-wer"${wann?"":" hidden"}>${sf("kvWer","Wer kümmert sich",er&&er.wer&&er.wer.mail||ME.mail||"",T.map(m=>[m.mail,m.name||m.mail]),{form:true})}</div>
    <p class="sup kv-hinw"${wann?"":" hidden"}>Am Tag der Erinnerung steht sie in der Glocke des Zuständigen und oben beim Kunden.</p></div>`,
    `${e&&(sameUser(e.createdBy,who())||ME.admin)?`<button class="btn-text danger" data-act="kvDel">Löschen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="kvSave">${e?"Speichern":"Hinzufügen"}</button>`,{breit:false}); }
function kvWannAnwenden(){ const d=document.getElementById("dlg"), w=d&&d.querySelector('[data-f="kvWann"]'); if(!w) return; const v=w.value;
  const zeig=(sel,an)=>{ const x=d.querySelector(sel); if(x) x.hidden=!an; };
  zeig(".kv-am",v==="tag"); zeig(".kv-wer",!!v); zeig(".kv-hinw",!!v);
  [".kv-am",".kv-wer"].forEach(s=>{ const x=d.querySelector(s), g=x&&x.closest(".ios-agrp"); if(g&&g.children.length===1) g.hidden=x.hidden; }); }
function kvSpeichern(){ const P=KV_ED; if(!P) return; const k=DB.kunden.get(P.kid); if(!k) return; const F=formVals(), neu=!P.eid, e=neu?{id:uid(),kundeId:k.id,ts:Date.now()}:DB.kverlauf.get(P.eid); if(!e) return;
  const text=String(F.kvText||"").trim(); if(!text&&!F.kvMit){ toast("Bitte kurz eintragen, worum es ging"); return; }
  Object.assign(e,{art:F.kvArt||"anruf",mit:F.kvMit||"",text});
  if(F.kvWann){ const am=F.kvWann==="tag"?F.kvAm:kvPlus(+F.kvWann); if(!am){ toast("Bitte den Tag der Erinnerung wählen"); return; }
    const m=(typeof team==="function"?team():[]).find(x=>x.mail===F.kvWer)||{mail:ME.mail,name:ME.name};
    e.erin={am,wer:{mail:m.mail||"",name:m.name||""},erledigt:null}; }
  else if(e.erin&&!e.erin.erledigt) e.erin=null;
  saveRec("kverlauf",e,neu); KV_ED=null; closeOverlays(); render();
  toast(e.erin&&!e.erin.erledigt?`Gespeichert – Erinnerung am ${kvDatum(e.erin.am)}`:"Gespeichert"); }
function kvAuftragAuf(id){ const v=DB.vorgaenge&&DB.vorgaenge.get(id); if(!v) return;
  if(typeof blHandy==="function"&&blHandy()&&typeof IOS_BLATT!=="undefined"&&IOS_BLATT&&typeof vgBlattZeigen==="function"){ vgBlattZeigen(v); return; }
  go({v:"auftraege",sel:v.id}); }
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act^="kv"]'); if(!b||!kvDa()) return; const a=b.dataset.act;
  if(!["kvNeu","kvAlle","kvEdit","kvSave","kvDel","kvErl","kvAuftrag","kvF","kvArtW"].includes(a)) return; ev.stopPropagation(); ev.preventDefault();
  if(a==="kvNeu"){ const kid=b.dataset.id||(KV_ED&&KV_ED.kid); if(!document.getElementById("dlg").hidden) closeOverlays(); setTimeout(()=>kvForm(kid),document.getElementById("dlg").hidden?0:260); return; }
  if(a==="kvAlle"){ if(typeof kdBlattIOS==="function"&&!kdBlattIOS()&&typeof kdIos==="function"&&kdIos()){ go({v:"kunde",id:b.dataset.id,teil:"verlauf",von:Object.assign({},nav)}); return; }   /* Samsung: eigene Seite */
    kvAlleAuf(b.dataset.id); return; }
  if(a==="kvEdit"){ const e=DB.kverlauf.get(b.dataset.id); if(!e) return; const offen=!document.getElementById("dlg").hidden; if(offen) closeOverlays(); setTimeout(()=>kvForm(e.kundeId,e.id),offen?260:0); return; }
  if(a==="kvSave"){ kvSpeichern(); return; }
  if(a==="kvDel"){ const e=KV_ED&&DB.kverlauf.get(KV_ED.eid); if(!e) return; e.deleted=true; saveRec("kverlauf",e); KV_ED=null; closeOverlays(); render(); toast("Eintrag gelöscht","Rückgängig",()=>{ e.deleted=false; saveRec("kverlauf",e); render(); }); return; }
  if(a==="kvErl"){ const e=DB.kverlauf.get(b.dataset.id); if(!e||!e.erin) return; e.erin.erledigt={at:Date.now(),wer:who()}; saveRec("kverlauf",e); render(); toast("Erinnerung erledigt","Rückgängig",()=>{ e.erin.erledigt=null; saveRec("kverlauf",e); render(); }); return; }
  if(a==="kvAuftrag"){ closeOverlays(); kvAuftragAuf(b.dataset.id); return; }
  if(a==="kvF"){ KV_F=b.dataset.v; const w=document.querySelector("#dlg:not([hidden]) .kvb")||document.querySelector(".kvb"), k=w&&DB.kunden.get(w.dataset.id); if(k) w.innerHTML=kvAlleInhalt(k); return; }
  if(a==="kvArtW"){ const d=document.getElementById("dlg"), h=d.querySelector('[data-f="kvArt"]'); if(h) h.value=b.dataset.v; b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); return; }
},true);
document.addEventListener("change",ev=>{ if(ev.target&&ev.target.matches&&ev.target.matches('[data-f="kvWann"]')) kvWannAnwenden(); });
/* Merkmale (Tags) im Hintergrund (Max 17.12.2026): werden aus vorhandenen Daten abgeleitet, nie von Hand gepflegt und am Kunden NICHT angezeigt.
   Nur zum Filtern und Suchen in „Kontakte“. Test-Schalter im Labor („Funktionen für alle“ › Nur für mich): fn_test_kdMerkmale. Elio/KI kommt später über nexilo. */
const KD_MM=[["wallbox","Wallbox"],["knx","KNX"],["verteiler","Verteiler erfasst"],["pruefung","Prüfung fällig"],["offen","Offener Auftrag"],["erinnerung","Offene Erinnerung"],["stamm","Stammkunde"],["neu","Neukunde"],["privat","Privat"],["gewerbe","Gewerbe"],["industrie","Industrie"],["kontakt","Kontakt (kein Kunde)"]];
const KD_MM_T=Object.fromEntries(KD_MM);
const kdMmAn=()=>typeof fnTestAn==="function"&&fnTestAn("kdMerkmale");
let KD_MM_C=null;
function kdMmKarte(){ if(KD_MM_C&&Date.now()-KD_MM_C.t<3000) return KD_MM_C.m; const m=new Map(), add=(id,x)=>{ if(!id) return; if(!m.has(id)) m.set(id,new Set()); m.get(id).add(x); };
  const ortK=new Map(); live("standorte").forEach(s=>ortK.set(s.id,s.kundeId)); const kVonOrt=o=>String(o||"").startsWith("k:")?String(o).slice(2):ortK.get(o);
  const h=kvHeute(), in90=kvPlus(90), vorJahr=Date.now()-365*864e5, Z=new Map(), zaehl=(id,ts)=>{ if(id&&ts>=vorJahr) Z.set(id,(Z.get(id)||0)+1); };
  [...live("kunden"),...live("kontakte")].forEach(k=>{ const a=typeof kdArt==="function"?kdArt(k):""; if(KD_MM_T[a]) add(k.id,a); if((k.created||0)>=Date.now()-90*864e5&&k.art!=="kontakt") add(k.id,"neu"); });
  live("pruefungen").forEach(p=>{ add(p.kundeId,"wallbox"); zaehl(p.kundeId,p.created||0); });
  if(typeof faellig==="function") faellig().forEach(p=>{ if(p.a.naechste<=in90) add(p.kundeId,"pruefung"); });
  if(DB.gebaeude) live("gebaeude").forEach(g=>{ const kid=kVonOrt(g.ortId); if(g.knx&&(g.knx.geraete||[]).length) add(kid,"knx"); if((g.verteiler||[]).length) add(kid,"verteiler"); });
  if(DB.anlagen&&typeof anFaellig==="function") live("anlagen").forEach(a=>{ try{ const f=anFaellig(a); if(f&&f.kl&&f.kl!=="ok") add(kVonOrt(a.ortId),"pruefung"); }catch(e){} });
  live("vorgaenge").filter(v=>v.typ!=="meldung").forEach(v=>{ zaehl(v.kundeId,v.created||0); if(!v.abgelehnt&&!v.rahmen&&(typeof vgZu==="function"?!vgZu(v):!(v.s&&v.s.ausgefuehrt)&&!v.erledigt)) add(v.kundeId,"offen"); });
  live("baustellen").forEach(b=>zaehl(b.kundeId,b.created||0));
  if(kvDa()) live("kverlauf").forEach(e=>{ if(e.erin&&e.erin.am&&!e.erin.erledigt) add(e.kundeId,"erinnerung"); });
  Z.forEach((n,id)=>{ if(n>=5) add(id,"stamm"); });
  KD_MM_C={t:Date.now(),m}; return m; }
const kdMm=k=>kdMmAn()?[...(kdMmKarte().get(k.id)||[])]:[];
function kdMmGruppe(){ return kdMmAn()?[{k:"mm",t:"Merkmal",opts:[["alle","Alle"],...KD_MM]}]:[]; }
