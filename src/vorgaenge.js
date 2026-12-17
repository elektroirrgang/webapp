/* Aufträge (Vorgänge): Anruf → Anfrage → Auftrag → Termin → Ausgeführt.
   Schließt die Lücke vor SCC-CONTROL: Anrufe sofort festhalten, Anfrage ans Büro, Büro erteilt den Auftrag
   (SCC-Auftragsnummer), Termin eintragen. Anfrage darf jeder stellen, den Auftrag erteilt nur das Büro-Konto (info@).
   Mit dem Termin entsteht die Baustelle in der Baustellen-App (gleicher Gerätespeicher, gleicher Abgleich);
   steht die Baustelle auf „Fertig“, ist der Vorgang ausgeführt – und umgekehrt. */
Object.assign(IC,{uhr:"M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z",vgTafel:"M3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2zm2 0h4v14H5V5zm6 0h8v6h-8V5zm0 8h8v6h-8v-6z",vgListe:"M19 13H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2zm0 6H5v-4h14v4zm0-16H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 6H5V5h14v4z"}); IC.send=IC.send||"M2.01 21L23 12 2.01 3 2 10l15 2-15 2z";
/* Stufen (Max 16.12.2026): Neu → Angebot (nur wenn nötig) → Beauftragt → Geplant → Erledigt → Abgerechnet.
   „Beim Büro“ entfällt – Neu heißt: das Büro entscheidet. Alte Einträge mit s.anfrage zählen als Neu (Schlüssel bleibt für Benachrichtigungen). */
const VG_S=[["anruf","Anruf"],["angebot","Angebot"],["auftrag","Auftrag"],["termin","Termin"],["ausgefuehrt","Ausgeführt","Fertig"],["abgerechnet","Abgerechnet"]];
const VG_F=[["offen","Offen"],["buero","Neu"],["termin","Ohne Termin"],["erledigt","Ausgeführt"],["abgelehnt","Abgesagt"]];
const VG_BUERO=["info@elektro-irrgang.de"];
const istBuero=()=>VG_BUERO.includes(String(ME.mail||"").toLowerCase())||!!ME.buero||!!ME.admin;
const vgStufe=v=>{ let n=-1; VG_S.forEach(([k],i)=>{ if(v.s&&v.s[k]) n=i; }); return n; };
const vgZu=v=>!!((v.s&&v.s.ausgefuehrt)||v.erledigt||v.abgelehnt);
const VG_HIER=()=>typeof baustelleView==="function";
const vgBauLink=(b,inhalt,kl)=>VG_HIER()?`<button class="${kl}" data-act="nav" data-v="baustelle" data-id="${esc(b.id)}">${inhalt}</button>`:`<a class="${kl}" href="../baustelle/">${inhalt}</a>`;
const vgBau=v=>{ const b=v.baustelleId&&DB.baustellen&&DB.baustellen.get(v.baustelleId); return b&&!b.deleted?b:null; };
/* Abgleich mit der Baustellen-App: Baustelle „Fertig“ ⇒ Vorgang ausgeführt; wieder geöffnet ⇒ zurück */
function vgAbgleich(){ live("vorgaenge").forEach(v=>{ const b=vgBau(v); if(!b||!v.s||!v.s.termin||v.abgelehnt) return; const a=v.s.ausgefuehrt;
  if(b.status==="fertig"&&!a){ v.s.ausgefuehrt={wer:b.updatedBy||who(),at:b.updated||Date.now(),ausBaustelle:true}; saveRec("vorgaenge",v); }
  else if(b.status!=="fertig"&&a){ delete v.s.ausgefuehrt; saveRec("vorgaenge",v); } }); }
/* Von der Baustelle: ein Monteur hat den Vorgang angelegt – das Büro muss entscheiden (Max 16.12.2026) */
const vgVonBaustelle=v=>{ if(Math.max(0,vgStufe(v))>0||v.abgelehnt) return ""; const a=v.s&&v.s.anruf; return v.vonBau||(a&&a.vorOrt&&a.wer&&a.wer.name)||""; };
const vgAlle=()=>live("vorgaenge").filter(v=>v.typ!=="meldung").sort((a,b)=>(!!a.dringend===!!b.dringend?0:a.dringend?-1:1)||((b.s&&b.s.anruf&&b.s.anruf.at)||0)-((a.s&&a.s.anruf&&a.s.anruf.at)||0));
const vgKunde=v=>v.kundeId&&kundeOf(v.kundeId)?kundeOf(v.kundeId).name:(v.kundeName||"Ohne Namen");
const vgZeit=t=>{ if(!t) return ""; const d=new Date(t), h=new Date(); const tag=d.toDateString()===h.toDateString()?"heute":new Date(h-864e5).toDateString()===d.toDateString()?"gestern":d.toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"}); return `${tag}, ${d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})}`; };
const vgVorn=n=>String(n||"").trim();
/* wie lange hängt der Vorgang schon im aktuellen Schritt? */
function vgAlter(v){ if(vgZu(v)) return null; const i=vgStufe(v); if(i<0||(v.rahmen&&i>=2)) return null; /* Rahmenauftrag läuft übers Jahr – „hängt“ nie */ const k=VG_S[i][0], seit=v.s[k].at||0, std=(Date.now()-seit)/36e5;
  const grenze=[24,168,72,null][i]; if(i>=3){ const d=v.s.termin&&v.s.termin.datum; if(d&&d<today()) return {txt:"Termin vorbei – noch nicht ausgeführt",kl:"wip"}; return null; }
  if(std<grenze) return null; const tage=Math.floor(std/24); return {txt:tage>=1?`seit ${tage} Tag${tage>1?"en":""}`:`seit ${Math.floor(std)} Std.`,kl:std>grenze*2?"bad":"wip"}; }
function vgFilter(f){ return vgAlle().filter(v=>f==="erledigt"?!!((v.s&&v.s.ausgefuehrt)||v.erledigt):f==="abgelehnt"?!!v.abgelehnt:f==="buero"?!vgZu(v)&&vgStufe(v)<=0:f==="termin"?!vgZu(v)&&vgStufe(v)===2:!vgZu(v)); }
function vgNaechster(v){ const i=vgStufe(v); if(vgZu(v)) return null; if(v.rahmen&&i>=2) return null; /* Rahmenauftrag: läuft übers Jahr, kein Termin */
  if(i<=1) return istBuero()?{act:"vgAuftrag",t:"Auftrag erteilen"}:{warte:"wartet aufs Büro"};
  if(i===2) return {act:"vgTermin",t:"Termin eintragen"};
  if(i===3) return {act:"vgAusgef",t:"Ausgeführt melden"};
  return null; }
function vgZelle(v,k,i){ const s=v.s&&v.s[k], st=vgStufe(v), id=esc(v.id), lbl=`<span class="vg-zk"><i class="vg-dot DOT"></i>${VG_S[i][2]?`<span class="vg-lv">${esc(VG_S[i][1])}</span><span class="vg-lk">${esc(VG_S[i][2])}</span>`:esc(VG_S[i][1])}</span>`;
  const knopf=(kl,dot,inhalt)=>`<button class="vg-z ${kl}" data-act="vgStep" data-id="${id}" data-k="${k}">${lbl.replace("DOT",dot)}${inhalt}</button>`;
  if(s){ const extra=k==="auftrag"&&s.nr?`<em>SCC ${esc(s.nr)}</em>`:k==="termin"&&s.datum?`<em>${esc(deDate(s.datum))}${s.zeit?` · ${esc(s.zeit)}${s.bis?`–${esc(s.bis)}`:""} Uhr`:""}${s.mit?` · ${mitHtml(s)}`:""}</em>`:"";
    return knopf("ok","ok",`<span class="vg-zw"><span class="vg-wer">${esc(vgVorn(s.wer&&s.wer.name)||"–")} · </span>${esc(vgZeit(s.at))}</span>${extra}`); }
  if(v.abgelehnt&&i===st+1) return knopf("bad","bad",`<span class="vg-zw">abgelehnt</span><em>${esc(vgVorn(v.abgelehnt.wer&&v.abgelehnt.wer.name)||"")}</em>`);
  if(i===st+1&&!vgZu(v)){ const n=vgNaechster(v);
    if(n&&n.act) return `<button class="vg-z next" data-act="${n.act}" data-id="${id}"><span class="vg-nt">${icon("add")}<span>${esc(n.t)}</span></span></button>${knopf("nextm","nx",`<span class="vg-zw">offen</span>`)}`;
    if(n&&n.warte) return knopf("warte","warte",`<span class="vg-zw">${esc(n.warte)}</span>`); }
  return `<div class="vg-z leer">${lbl.replace("DOT","")}</div>`; }
/* Pop-up zu einem einzelnen Schritt: was war der Anruf, ist die Anfrage beim Büro, welcher Auftrag, welcher Termin */
function vgSeit(t){ const h=(Date.now()-t)/36e5; return h<1?"seit weniger als einer Stunde":h<24?`seit ${Math.floor(h)} Std.`:`seit ${Math.floor(h/24)} Tag${Math.floor(h/24)>1?"en":""}`; }
function vgStepDlg(v,k){ const s=(v.s||{})[k], st=vgStufe(v), n=vgNaechster(v), id=esc(v.id), wer=x=>esc((x&&x.wer&&x.wer.name)||"–");
  const z=(l,w)=>w?`<div class="vg-kv"><span>${esc(l)}</span><b>${w}</b></div>`:"";
  const stat=(kl,t)=>`<div class="vg-stat ${kl}"><i class="vg-dot ${kl}"></i><span>${t}</span></div>`;
  let body="", weiter="";
  if(k==="anruf"){
    body=`<div class="vg-betr"><small>Betreff</small><p>${esc(v.anliegen||"–")}</p></div>${v.dringend?`<span class="vg-dr">Notdienst</span>`:""}
      ${z("Kunde",esc(vgKunde(v)))}${v.tel?z("Telefon",`<a class="vg-tel" href="tel:${esc(v.tel.replace(/[^\d+]/g,""))}">${icon("phone")}${esc(v.tel)}</a>`):""}
      ${z("Angenommen von",wer(s))}${z("Wann",esc(vgZeit(s&&s.at)))}`;
    if(st<=0&&!vgZu(v)&&istBuero()) weiter=`<button class="btn-text" data-act="vgAngebot" data-id="${id}">Angebot raus</button><button class="btn-text" data-act="vgAuftrag" data-id="${id}">Auftrag erteilen</button>`; }
  else if(k==="anfrage"){
    body=s?stat("ok","An das Büro weitergeleitet")+z("Weitergeleitet von",wer(s))+z("Wann",esc(vgZeit(s.at))):stat("","Noch nicht an das Büro weitergeleitet");
    if(s) body+= v.s.auftrag?stat("ok",`Vom Büro angenommen – Auftrag erteilt${v.s.auftrag.nr?` (SCC ${esc(v.s.auftrag.nr)})`:""}`)
      : v.abgelehnt?stat("bad",`Vom Büro abgelehnt${v.abgelehnt.grund?`: ${esc(v.abgelehnt.grund)}`:""}`)
      : stat("warte",`Liegt beim Büro, ${vgSeit(s.at)} – noch nicht bearbeitet`);
    if(!s&&!vgZu(v)) weiter=`<button class="btn-text" data-act="vgAnfrage" data-id="${id}">Jetzt weiterleiten</button>`;
    else if(st===1&&!vgZu(v)&&istBuero()) weiter=`<button class="btn-text danger" data-act="vgAblehnen" data-id="${id}">Absagen</button><button class="btn-text" data-act="vgAuftrag" data-id="${id}">Auftrag erteilen</button>`; }
  else if(k==="auftrag"){
    if(s) body=stat("ok","Auftrag erteilt")+z("SCC-Auftragsnummer",esc(s.nr||"–"))+z("Erteilt von",wer(s))+z("Wann",esc(vgZeit(s.at)));
    else if(v.abgelehnt) body=stat("bad","Vom Büro abgesagt")+z("Grund",esc(v.abgelehnt.grund||"–"))+z("Von",wer(v.abgelehnt))+z("Wann",esc(vgZeit(v.abgelehnt.at)));
    else if(st<=1) body=stat("warte",v.s.angebot?`Angebot ist raus, ${vgSeit(v.s.angebot.at)} – wartet auf den Kunden`:`Neu – das Büro entscheidet`)+(istBuero()?"":`<p class="sup">Den Auftrag erteilt das Büro.</p>`);
    if(st<=1&&!vgZu(v)&&istBuero()) weiter=`<button class="btn-text danger" data-act="vgAblehnen" data-id="${id}">Absagen</button><button class="btn-text" data-act="vgAuftrag" data-id="${id}">Auftrag erteilen</button>`; }
  else if(k==="angebot"){
    body=s?stat("ok","Angebot ist raus")+z("Von",wer(s))+z("Wann",esc(vgZeit(s.at)))+(v.s.auftrag?stat("ok","Kunde hat zugesagt – Auftrag erteilt"):stat("warte",`Wartet auf den Kunden, ${vgSeit(s.at)}`))
      :stat("",st>=2?"Ohne Angebot beauftragt":"Noch kein Angebot – nur nötig, wenn der Kunde eins will");
    if(!s&&st<=0&&!vgZu(v)&&istBuero()) weiter=`<button class="btn-text" data-act="vgAngebot" data-id="${id}">Angebot raus</button>`;
    else if(s&&st===1&&!vgZu(v)&&istBuero()) weiter=`<button class="btn-text danger" data-act="vgAblehnen" data-id="${id}">Kunde sagt ab</button><button class="btn-text" data-act="vgAuftrag" data-id="${id}">Auftrag erteilen</button>`; }
  else if(k==="abgerechnet"){
    body=s?stat("ok","Abgerechnet")+z("Von",wer(s))+z("Wann",esc(vgZeit(s.at))):st===4?stat("warte","Erledigt – noch nicht in Rechnung gestellt")+`<p class="sup">Später kommt das automatisch aus dem SCC.</p>`:stat("","Erst muss der Auftrag erledigt sein.");
    if(!s&&st===4&&istBuero()) weiter=`<button class="btn-text" data-act="vgAbger" data-id="${id}">Abgerechnet</button>`; }
  else if(k==="termin"){ const bau=vgBau(v), offen=!vgZu(v);
    if(s) body=stat(s.datum<today()&&offen?"warte":"ok",s.datum<today()&&offen?"Termin ist vorbei – noch nicht ausgeführt":"Termin steht")
      +z("Datum",esc(deDate(s.datum)))+z("Uhrzeit",s.zeit?esc(s.zeit)+" Uhr":"")+z("Wer fährt hin",mitHtml(s))+z("Eingetragen von",wer(s))
      +(bau?z("Baustelle",vgBauLink(bau,`${esc(bau.name)} · ${esc({besichtigung:"Besichtigung",aktiv:"Aktiv",pausiert:"Pausiert",fertig:"Fertig"}[bau.status||"aktiv"])}`,"vg-link")):"");
    else body=stat("",st===2?"Noch kein Termin eingetragen":"Erst muss der Auftrag erteilt sein.")+(st===2?`<p class="sup">Mit dem Termin wird die Baustelle in der Baustellen-App angelegt.</p>`:"");
    if(offen&&st>=2) weiter=`<button class="btn-text" data-act="vgTermin" data-id="${id}">${s?"Termin ändern":"Termin eintragen"}</button>`; }
  else if(k==="ausgefuehrt"){ const bau=vgBau(v);
    if(s) body=stat("ok","Ausgeführt")+z("Gemeldet von",wer(s))+z("Wann",esc(vgZeit(s.at)))+(bau?z("Baustelle",`${esc(bau.name)} · Fertig`):"")+(s.ausBaustelle?`<p class="sup">Kam aus der Baustellen-App (Baustelle auf „Fertig“ gesetzt).</p>`:"");
    else if(st===3) body=stat("warte",(v.s.termin.datum<today()?"Termin war am ":"Termin am ")+esc(deDate(v.s.termin.datum))+" – noch nicht ausgeführt")+`<p class="sup">Wird automatisch erledigt, sobald die Baustelle in der Baustellen-App auf „Fertig“ steht.</p>`;
    else body=stat("","Erst kommt der Termin.");
    if(s&&!v.abgelehnt) weiter=`<button class="btn-text" data-act="vgWiederAuf" data-id="${id}">Wieder öffnen</button>`;
    else if(st===3) weiter=`<button class="btn-text" data-act="vgAusgef" data-id="${id}">Ausgeführt melden</button>`; }
  const titel={anruf:"Anruf",anfrage:"Anfrage",angebot:"Angebot",auftrag:"Auftrag",termin:"Termin",ausgefuehrt:"Ausgeführt",abgerechnet:"Abgerechnet"}[k];
  const zur=istBuero()&&k!=="anruf"?(s?`<button class="btn-text danger" data-act="vgZurueck" data-id="${id}" data-k="${k}">Zurücknehmen</button>`
      :v.abgelehnt&&vgStufe(v)+1===VG_S.findIndex(x=>x[0]===k)?`<button class="btn-text danger" data-act="vgAblZurueck" data-id="${id}">Ablehnung zurücknehmen</button>`:""):"";
  if(zur&&k==="ausgefuehrt") weiter=weiter.replace(/<button class="btn-text" data-act="vgWiederAuf"[^>]*>Wieder öffnen<\/button>/,"");
  dialog(`${titel} – ${vgKunde(v)}`,`<div class="vg-dlg">${body}</div>`,
    `${k==="anruf"?`<button class="btn-text" data-act="vgEdit" data-id="${id}">Bearbeiten</button>`:""}${zur}<span style="flex:1"></span>${weiter||`<button class="btn-text" data-act="cancel">Schließen</button>`}`); }
/* Büro: Schritte zurücknehmen (nicht den Anruf). Ein Schritt nimmt alle späteren mit, sonst passt die Kette nicht mehr. */
function vgBauUnberuehrt(b){ return b&&b.vorgangId&&!live("eintraege").some(e=>e.baustelleId===b.id)&&!(b.aufnahme&&(Object.keys(b.aufnahme.v||{}).length||b.aufnahme.sig)); }
function vgZurueckFragen(v,k){ const i=VG_S.findIndex(x=>x[0]===k), weg=VG_S.slice(i).filter(([kk])=>v.s&&v.s[kk]).map(x=>`„${x[1]}“`), bau=vgBau(v), mitTermin=v.s&&v.s.termin&&i<=3;
  const satz=weg.length>1?`Damit werden ${weg.slice(0,-1).join(", ")} und ${weg[weg.length-1]} zurückgenommen.`:`Damit wird ${weg[0]} zurückgenommen.`;
  const bauTxt=bau&&mitTermin?(vgBauUnberuehrt(bau)?` Die Baustelle „${bau.name}“ ist noch leer und wird wieder entfernt.`:` Die Baustelle „${bau.name}“ hat schon Einträge – sie bleibt, nur der Termin wird dort gelöscht.`):"";
  dialog(`${VG_S[i][1]} zurücknehmen?`,`<p style="margin:0">${esc(satz+bauTxt)}</p><p class="sup">Der Anruf selbst bleibt erhalten.</p>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text danger" data-act="vgZurueckOk" data-id="${esc(v.id)}" data-k="${k}">Zurücknehmen</button>`); }
function vgZurueckTun(v,k){ const i=VG_S.findIndex(x=>x[0]===k), altS=JSON.parse(JSON.stringify(v.s||{})), altBau=v.baustelleId;
  const bau=vgBau(v), bauAlt=bau&&JSON.parse(JSON.stringify({status:bau.status,termin:bau.termin,deleted:bau.deleted}));
  VG_S.slice(i).forEach(([kk])=>{ if(v.s) delete v.s[kk]; }); delete v.erledigt; const altAbl=v.abgelehnt; if(i<=1) delete v.abgelehnt;
  if(bau){ if(i<=3){ if(vgBauUnberuehrt(bau)){ bau.deleted=true; delete v.baustelleId; } else { delete bau.termin; if(bau.status==="fertig") bau.status="aktiv"; } }
    else if(bau.status==="fertig") bau.status="aktiv"; saveRec("baustellen",bau); }
  saveRec("vorgaenge",v); closeOverlays(); render();
  toast(`${VG_S[i][1]} zurückgenommen`,"Rückgängig",()=>{ v.s=altS; if(altAbl) v.abgelehnt=altAbl; if(altBau) v.baustelleId=altBau; saveRec("vorgaenge",v); if(bau){ Object.assign(bau,bauAlt); if(!bauAlt.termin) delete bau.termin; if(!bauAlt.deleted) delete bau.deleted; saveRec("baustellen",bau); } render(); }); }
/* ===== Ansicht: Tafel (Spalten wie Trello) oder Liste – gleiche Karten, umschaltbar ===== */
const VG_T=["Neu","Angebot","Beauftragt","Geplant","Erledigt","Abgerechnet"];
const VG_NEXT_T=["Auftrag erteilen","Auftrag erteilen","Termin eintragen","Erledigt melden","Abgerechnet"];
/* nächste Stufe: von Neu direkt zum Auftrag (Angebot ist ein Nebenweg), nach Erledigt kommt Abgerechnet (nur Büro) */
const vgNextI=v=>{ const st=Math.max(0,vgStufe(v)); return v.abgelehnt||st>=5?null:st<=1?2:st+1; };
let VG_SEL=null, VG_BEARB=null, VG_NEU=false;
const VG_PC=matchMedia("(min-width:1024px)"), vgWide=()=>typeof WIDE!=="undefined"&&WIDE.matches;
/* Tabelle nur ab Laptop-Breite – darunter fällt sie auf Tafel (iPad) bzw. Liste (Handy) zurück */
/* PC (16.12.2026, Max): Liste gibt es am großen Bildschirm nicht; Standard fürs Büro die Tafel, für Mitarbeiter die Plantafel */
const vgDesk=()=>typeof DESK!=="undefined"&&DESK.matches&&VG_PC.matches;
/* Trennung (Max 16.12.2026): Uhrzeiten-Raster gibt es nur im Kalender – Aufträge haben Tafel, Tabelle, Plantafel (Büro) und „Meine Aufträge“ (Mitarbeiter, Standard für sie auf allen Geräten) */
/* Handy (Max 17.12.2026): eine Liste nach Tagen – „Zeilen“ (A) oder „Heute als Karte“ (C), umschaltbar über den Ansicht-Knopf im Suchfeld */
const vgHandy=()=>typeof istHandy==="function"&&istHandy();   /* Übersicht und Baustelle (seit 1.97.624) */
const vgHArt=()=>fW("vg","hart")==="karten"||(META.vgHArt==="karten"&&!(META.f||{})["vg.hart"])?"karten":"zeilen";   /* Darstellung steht im Filter-Blatt (Max 17.12.2026) */
const vgAnsicht=()=>{ if(vgHandy()) return "handy"; let a=META.vgAnsicht||(anfVerw()?"tafel":"meine");   /* Standard (Max 16.12.2026): Chef/Büro Tafel, Mitarbeiter „Meine Aufträge“ – auf allen Geräten */ if(a==="woche"||a==="stunden") a="meine"; if(a==="liste"&&vgDesk()) a=anfVerw()?"tafel":"meine"; if(["tabelle","plan"].includes(a)&&!VG_PC.matches) a=vgWide()?"tafel":"liste"; return a; };
/* Zuständig: mehrere Personen möglich (v.zustAlle); v.zust bleibt die erste – für ältere App-Stände auf anderen Geräten */
const vgZustL=v=>Array.isArray(v.zustAlle)?v.zustAlle.filter(Boolean):(v.zust?[v.zust]:[]);
const vgZustIch=v=>vgZustL(v).some(p=>vgIstIch(p));
const vgZustHat=(v,mail)=>vgZustL(v).some(p=>String(p.mail||"").toLowerCase()===String(mail||"").toLowerCase());
function vgZustSchreiben(v,L){ v.zustAlle=L; v.zust=L[0]||null; saveRec("vorgaenge",v); }
const vgZustNamen=v=>vgZustL(v).map(p=>p.name||"").filter(Boolean);
const vgZustAv=(v,kl)=>{ const L=vgZustL(v); return L.length?`<span class="vk-ps">${L.slice(0,3).map(z=>`<span class="vk-pw" title="Zuständig: ${esc(z.name||"")}">${persAv(z.mail,z.name||"?",kl||"vk-p")}</span>`).join("")}${L.length>3?`<span class="${kl||"vk-p"} mehr">+${L.length-3}</span>`:""}</span>`:""; };
const vgDarfZust=v=>istBuero()||!vgZustL(v).length||vgZustIch(v);
const vgIstIch=p=>!!p&&!!ME.mail&&String(p.mail||"").toLowerCase()===String(ME.mail).toLowerCase();
/* darf ich den Auftrag in Spalte ti schieben? (nur ein Schritt vor; zurück nur Büro/Chef) */
function vgDarfNach(v,ti){ const fi=Math.max(0,vgStufe(v)); if(v.abgelehnt||ti===fi) return false; if(v.rahmen&&ti>=3) return false;
  if(ti<fi) return istBuero();
  if(ti===1) return fi===0&&istBuero();   /* Angebot raus */
  if(ti!==vgNextI(v)) return false;
  if(ti===4) return istBuero()||vgZustIch(v);
  return istBuero(); }
FDEF.vg={std:{sort:"dringend",dr:"alle",wer:"alle",hart:"zeilen"},ohne:["hart"],
  sort:[["dringend","Notdienst zuerst"],["neu","Neueste zuerst"],["alt","Älteste zuerst"],["az","Kunde A–Z"],["termin","Nächster Termin zuerst"],["zust","Zuständig A–Z"],["seit","Am längsten im Schritt"]],
  gruppen:[{k:"hart",t:"Darstellung",oben:true,nurHandy:true,opts:[["zeilen","Liste"],["karten","Heute als Karte"]]},{k:"dr",t:"Notdienst",opts:[["alle","Alle"],["ja","Nur Notdienst"]]},{k:"wer",t:"Person",opts:[["alle","Alle"],["mein","Meine"]]}],
  liste:()=>vgListe()};
const vgAt=v=>(v.s&&v.s.anruf&&v.s.anruf.at)||v.created||0;
function vgMein(v){ const m=String(ME.mail||"").toLowerCase(), n=String(ME.name||"").trim(); if(!m&&!n) return true;
  return vgZustIch(v)||Object.values(v.s||{}).some(x=>x&&x.wer&&((m&&String(x.wer.mail||"").toLowerCase()===m)||(n&&x.wer.name===n)))||(v.createdBy&&String(v.createdBy.mail||"").toLowerCase()===m)
    ||mitIch(v.s&&v.s.termin); }
/* Suche + Filter (Person, dringend) + Sortierung – gilt für Tafel und Liste */
function vgGefiltert(L){ const q=String(query||"").trim().toLowerCase(), H=x=>suPasst(q,x);
  if(q) L=L.filter(v=>suPasst(q,vgKunde(v),v.anliegen,v.tel,v.s&&v.s.auftrag&&v.s.auftrag.nr,v.s&&v.s.termin&&v.s.termin.mit,vgZustNamen(v)));
  if(fW("vg","dr")==="ja") L=L.filter(v=>v.dringend);
  const w=fW("vg","wer"); if(w==="mein"||(w==="zust"&&vgHandy())) L=L.filter(vgMein); else if(w==="zust"){ const ich=new Set(vgMeine().map(v=>v.id)); L=L.filter(v=>vgZustIch(v)||ich.has(v.id)); }
  const so=fW("vg","sort"), td=v=>(v.s&&v.s.termin&&v.s.termin.datum)||"9999";
  if(so==="neu") L.sort((a,b)=>vgAt(b)-vgAt(a)); else if(so==="alt") L.sort((a,b)=>vgAt(a)-vgAt(b));
  else if(so==="az") L.sort((a,b)=>vgKunde(a).localeCompare(vgKunde(b),"de")||vgAt(b)-vgAt(a));
  else if(so==="termin") L.sort((a,b)=>td(a).localeCompare(td(b))||vgAt(b)-vgAt(a));
  else if(so==="zust") L.sort((a,b)=>String((a.zust&&a.zust.name)||"~").localeCompare(String((b.zust&&b.zust.name)||"~"),"de")||vgAt(b)-vgAt(a));
  else if(so==="seit") L.sort((a,b)=>vgSchrittAt(a)-vgSchrittAt(b));
  return L; }
const vgFotos=v=>typeof dateienVon==="function"?dateienVon("vorgaenge",v.id):[];
function vgKarte(v,liste){ const a=vgAlter(v), t=v.s&&v.s.termin, nr=v.s&&v.s.auftrag&&v.s.auftrag.nr, nk=(v.notizen||[]).length, nf=vgFotos(v).length, st=vgStufe(v), z=v.zust;
  const next=liste&&!vgZu(v)&&st<4&&vgDarfNach(v,st+1)?`<button class="vk-next" data-act="vgWeiter" data-id="${esc(v.id)}">${esc(VG_NEXT_T[st])}${icon("chev")}</button>`:"";
  return `<div class="vk${v.dringend?" dr":""}${a?" haengt":""}${VG_SEL===v.id?" an":""}${v.abgelehnt?" abgl":""}" data-act="vgSel" data-id="${esc(v.id)}" role="button" tabindex="0">
    <div class="vk-k"><b>${esc(vgKunde(v))}</b>${v.rahmen?`<span class="vk-rh">Rahmenauftrag</span>`:""}${v.dringend?`<span class="vk-dr">Notdienst</span>`:""}${liste?`<span class="vk-st s${st}">${esc(v.abgelehnt?"Abgelehnt":VG_T[Math.max(0,st)])}</span>`:""}</div>
    ${v.anliegen?`<p class="vk-a">${esc(v.anliegen)}</p>`:""}
    <div class="vk-f">${t&&t.datum?`<span class="vk-c">${esc(new Date(t.datum+"T12:00").toLocaleDateString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit"}))}${t.zeit?` · ${esc(t.zeit)}`:""}</span>`:""}${nr?`<span class="vk-c">SCC ${esc(nr)}</span>`:""}
      ${nk?`<span class="vk-c" title="${nk} Notiz${nk>1?"en":""}">${icon("notes")}${nk}</span>`:""}${nf?`<span class="vk-c" title="${nf} Foto/Datei">${icon("cam")}${nf}</span>`:""}
      ${v.rahmen?(()=>{ const o=mlOffen(v.id).length; return `<span class="vk-c${o?" ml-o":""}">${o?`${o} Meldung${o===1?"":"en"} offen`:"keine Meldung offen"}</span>`; })():""}
      ${a?`<span class="vk-alt">${esc(a.txt)}</span>`:""}<span class="vk-sp"></span>${vgZustAv(v)}${next}</div></div>`; }
/* ===== Tafel wie Trello (Max 12.12.2026): Etiketten, Titelbild, nächster Schritt, Zeichen für Notizen/Fotos/Outlook,
   Zuständige unten rechts. Hängt ein Vorgang doppelt so lange wie erlaubt, wird die Karte rötlich („Geistertermin“). ===== */
const VG_OL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0OCA0OCI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJhIiB4MT0iMjguNSIgeTE9IjI1IiB4Mj0iMjguNSIgeTI9IjQ0IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMzViOGYxIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMjhhOGVhIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImIiIHgxPSI1LjgyMiIgeTE9IjExLjU2OCIgeDI9IjIwLjE3OCIgeTI9IjM2LjQzMiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzE3ODRkOSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiMxMDdhZDUiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYTYzYzkiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cGF0aCBkPSJNNDUgMjVhLjk2Ljk2IDAgMCAwLS40NTgtLjgyNWgtLjAwNWwtLjAxOC0uMDEtMTQuOS04LjgyYTIuMDI2IDIuMDI2IDAgMCAwLS4yLS4xMTkgMiAyIDAgMCAwLTEuODM0IDAgMi4wMjYgMi4wMjYgMCAwIDAtLjIuMTE5bC0xNC45IDguODItLjAxOC4wMWEuOTcxLjk3MSAwIDAgMCAuMDIzIDEuNjYzbDE0LjkgOC44MmEyLjI0MSAyLjI0MSAwIDAgMCAuMi4xMTkgMiAyIDAgMCAwIDEuODM0IDAgMi4yNDEgMi4yNDEgMCAwIDAgLjItLjExOWwxNC45LTguODJBLjk1OS45NTkgMCAwIDAgNDUgMjV6IiBmaWxsPSIjMGEyNzY3Ii8+PHBhdGggZmlsbD0iIzAzNjRiOCIgZD0iTTE0LjIyMiAxOS4xMTFIMjR2OC45NjNoLTkuNzc4ek00MyAxMFY1LjlBMS44NTggMS44NTggMCAwIDAgNDEuMTg3IDRIMTUuODEzQTEuODU4IDEuODU4IDAgMCAwIDE0IDUuOVYxMGwxNSA0eiIvPjxwYXRoIGZpbGw9IiMwMDc4ZDQiIGQ9Ik0xNCAxMGgxMHY5SDE0eiIvPjxwYXRoIGZpbGw9IiMyOGE4ZWEiIGQ9Ik0zNCAxMEgyNHY5bDEwIDloOXYtOWwtOS05eiIvPjxwYXRoIGZpbGw9IiMwMDc4ZDQiIGQ9Ik0yNCAxOWgxMHY5SDI0eiIvPjxwYXRoIGZpbGw9IiMwMzY0YjgiIGQ9Ik0yNCAyOGgxMHY5SDI0eiIvPjxwYXRoIGZpbGw9IiMxNDQ0N2QiIGQ9Ik0xNC4yMjIgMjguMDc0SDI0djguMTQ4aC05Ljc3OHoiLz48cGF0aCBmaWxsPSIjMDA3OGQ0IiBkPSJNMzQgMjhoOXY5aC05eiIvPjxwYXRoIGQ9Ik00NC41NDIgMjUuNzgzbC0uMDE5LjAxLTE0LjkgOC4zOGMtLjA2NS4wNC0uMTMxLjA3OC0uMi4xMTJhMi4wNzcgMi4wNzcgMCAwIDEtLjgwOC4ybC0uODE0LS40NzZhMi4wMzMgMi4wMzMgMCAwIDEtLjItLjExNWwtMTUuMS04LjYxOGgtLjAwN0wxMiAyNXYxNi45NjRBMi4wNSAyLjA1IDAgMCAwIDE0LjA2MyA0NGgyOC45MDZjLjAxNyAwIC4wMzItLjAwOC4wNS0uMDA4YTIuNTMxIDIuNTMxIDAgMCAwIC43LS4xNDZBMi4wMTkgMi4wMTkgMCAwIDAgNDQgNDMuN2MuMDY3LS4wMzguMTgyLS4xMjEuMTgyLS4xMjFBMi4wMTkgMi4wMTkgMCAwIDAgNDUgNDEuOTY0VjI1YS45LjkgMCAwIDEtLjQ1OC43ODN6IiBmaWxsPSJ1cmwoI2EpIi8+PHBhdGggZD0iTTQ0LjIgMjQuOTMzdjEuMDRMMjguNjIgMzYuNyAxMi40OSAyNS4yODNhLjAxLjAxIDAgMCAwLS4wMS0uMDFsLTEuNDgtLjg5di0uNzVsLjYxLS4wMSAxLjI5Ljc0LjAzLjAxLjExLjA3czE1LjE2IDguNjUgMTUuMiA4LjY3bC41OC4zNGMuMDUtLjAyLjEtLjA0LjE2LS4wNi4wMy0uMDIgMTUuMDUtOC40NyAxNS4wNS04LjQ3eiIgZmlsbD0iIzBhMjc2NyIgb3BhY2l0eT0iLjUiLz48cGF0aCBmaWxsPSJub25lIiBkPSJNMCAwaDQ4djQ4SDB6Ii8+PHBhdGggZD0iTTQ0LjU0MiAyNS43ODNsLS4wMTkuMDExLTE0LjkgOC4zOGMtLjA2NS4wNC0uMTMxLjA3OC0uMi4xMTJhMi4wODkgMi4wODkgMCAwIDEtMS44MzQgMCAyLjI2NCAyLjI2NCAwIDAgMS0uMi0uMTEybC0xNC45LTguMzgtLjAxOC0uMDExQS45LjkgMCAwIDEgMTIgMjV2MTYuOTY0QTIuMDQ5IDIuMDQ5IDAgMCAwIDE0LjA2MiA0NGgyOC44NzZBMi4wNDkgMi4wNDkgMCAwIDAgNDUgNDEuOTY0VjI1YS45LjkgMCAwIDEtLjQ1OC43ODN6IiBmaWxsPSIjMTQ5MGRmIi8+PHBhdGggZD0iTTI5Ljg0IDM0LjA1bC0uMjIzLjEyNWEyLjE4MyAyLjE4MyAwIDAgMS0uMi4xMTMgMi4wNzEgMi4wNzEgMCAwIDEtLjc4Ni4yMDhMMzQuMyA0MS4ybDkuODg5IDIuMzgzYTIuMDM4IDIuMDM4IDAgMCAwIC42MjctLjc4M3oiIG9wYWNpdHk9Ii4xIi8+PHBhdGggZD0iTTMwLjg1IDMzLjQ4MmwtMS4yMzMuNjkzYTIuMTgzIDIuMTgzIDAgMCAxLS4yLjExMyAyLjA3MSAyLjA3MSAwIDAgMS0uNzg2LjIwOGwyLjY1NiA3LjMyMyAxMi45MDUgMS43NjFBMi4wMjIgMi4wMjIgMCAwIDAgNDUgNDEuOTY0di0uMjE5eiIgb3BhY2l0eT0iLjA1Ii8+PHBhdGggZD0iTTE0LjA5IDQ0aDI4Ljg0NWEyLjA3NCAyLjA3NCAwIDAgMCAxLjIzNS0uNEwyNy44IDM0LjAxMWEyLjAzMyAyLjAzMyAwIDAgMS0uMi0uMTE1bC0xNS4xLTguNjE4aC0uMDA3TDEyIDI1djE2LjkwNkEyLjA5MiAyLjA5MiAwIDAgMCAxNC4wOSA0NHoiIGZpbGw9IiMyOGE4ZWEiLz48cGF0aCBkPSJNMjYgMTMuODMzdjIxLjMzYTEuODM4IDEuODM4IDAgMCAxLTEuMTUgMS43IDEuNzIzIDEuNzIzIDAgMCAxLS42OC4xNEgxMlYxM2gydi0xaDEwLjE3QTEuODM3IDEuODM3IDAgMCAxIDI2IDEzLjgzM3oiIG9wYWNpdHk9Ii4xIi8+PHBhdGggZD0iTTI1IDE0LjgzM3YyMS4zM2ExLjYyOSAxLjYyOSAwIDAgMS0uMTUuN0ExLjgyMiAxLjgyMiAwIDAgMSAyMy4xNyAzOEgxMlYxM2gxMS4xN2ExLjY3OSAxLjY3OSAwIDAgMSAuODMuMjEgMS44MTggMS44MTggMCAwIDEgMSAxLjYyM3oiIG9wYWNpdHk9Ii4yIi8+PHBhdGggZD0iTTI1IDE0LjgzM3YxOS4zM0ExLjg0NiAxLjg0NiAwIDAgMSAyMy4xNyAzNkgxMlYxM2gxMS4xN2ExLjY3OSAxLjY3OSAwIDAgMSAuODMuMjEgMS44MTggMS44MTggMCAwIDEgMSAxLjYyM3oiIG9wYWNpdHk9Ii4yIi8+PHBhdGggZD0iTTI0IDE0LjgzM3YxOS4zM0ExLjgzOSAxLjgzOSAwIDAgMSAyMi4xNyAzNkgxMlYxM2gxMC4xN0ExLjgzMSAxLjgzMSAwIDAgMSAyNCAxNC44MzN6IiBvcGFjaXR5PSIuMiIvPjxyZWN0IHg9IjIiIHk9IjEzIiB3aWR0aD0iMjIiIGhlaWdodD0iMjIiIHJ4PSIxLjgzMyIgZmlsbD0idXJsKCNiKSIvPjxwYXRoIGQ9Ik03LjcyOSAyMC42ODhhNS4zMzIgNS4zMzIgMCAwIDEgMi4wOTQtMi4zMTMgNi4zMyA2LjMzIDAgMCAxIDMuMzI3LS44MzQgNS44OTIgNS44OTIgMCAwIDEgMy4wNzkuNzkxIDUuMjg0IDUuMjg0IDAgMCAxIDIuMDM3IDIuMjEgNy4xMzMgNy4xMzMgMCAwIDEgLjcxNCAzLjI1IDcuNTI4IDcuNTI4IDAgMCAxLS43MzUgMy40IDUuNDEgNS40MSAwIDAgMS0yLjEgMi4yODcgNi4xMjYgNi4xMjYgMCAwIDEtMy4xOTQuODEyIDYuMDIgNi4wMiAwIDAgMS0zLjE0Ny0uOCA1LjM2NiA1LjM2NiAwIDAgMS0yLjA2NC0yLjIxNCA2Ljk2MyA2Ljk2MyAwIDAgMS0uNzIyLTMuMjExIDcuNzMzIDcuNzMzIDAgMCAxIC43MTEtMy4zNzh6bTIuMjMyIDUuNDNhMy40NjEgMy40NjEgMCAwIDAgMS4xNzggMS41MjIgMy4wNzcgMy4wNzcgMCAwIDAgMS44NC41NTQgMy4yMjMgMy4yMjMgMCAwIDAgMS45NjQtLjU3MiAzLjMxNSAzLjMxNSAwIDAgMCAxLjE0NC0xLjUyMiA1LjkwOCA1LjkwOCAwIDAgMCAuMzY1LTIuMTIzIDYuNDYzIDYuNDYzIDAgMCAwLS4zNDQtMi4xNUEzLjQgMy40IDAgMCAwIDE1IDIwLjI0MWEzLjA0MyAzLjA0MyAwIDAgMC0xLjk0Ny0uNiAzLjE3NSAzLjE3NSAwIDAgMC0xLjg4My41NTkgMy40OSAzLjQ5IDAgMCAwLTEuMiAxLjUzNSA2LjEgNi4xIDAgMCAwLS4wMDggNC4zODV6IiBmaWxsPSIjZmZmIi8+PHBhdGggZmlsbD0iIzUwZDlmZiIgZD0iTTM0IDEwaDl2OWgtOXoiLz48L3N2Zz4=";   /* offizielles Outlook-Symbol (Microsoft), unverändert */
const VG_ETIK_STD=[["knx","KNX","#2E7D6B"],["wallbox","Wallbox","#1565C0"],["echeck","E-Check","#6A4FB3"],["pv","PV","#B7791F"],["licht","Licht","#AD6A00"],["stoerung","Störung","#B23A48"],["angebot","Angebot","#546E7A"],["neukunde","Neukunde","#00838F"]];
/* Etiketten (Max 16.12.2026): im Labor bearbeitbar (Name, Farbe, Stichwörter) – gespeichert in einstellungen „vg-etiketten“, gilt für alle */
function vgEtik(){ const r=typeof DB!=="undefined"&&DB.einstellungen&&DB.einstellungen.get("vg-etiketten"); const L=r&&!r.deleted&&Array.isArray(r.liste)&&r.liste.length?r.liste:null;
  /* doppelte Schlüssel (bis 1.97.485 beim schnellen Anlegen möglich) eindeutig machen – fest nach Position */
  const da=new Set(); return L?L.map((x,i)=>{ let k=x.k; if(da.has(k)) k=k+"-"+i; da.add(k); return [k,x.t,x.f,x.w||""]; }):VG_ETIK_STD.map(x=>[...x,""]); }
const vgEtikRegel=k=>{ const e=vgEtik().find(x=>x[0]===k), w=e&&String(e[3]||"").split(",").map(x=>x.trim()).filter(Boolean);
  if(w&&w.length) return new RegExp(w.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|"),"i"); return VG_ETIK_REGEL[k]||(e&&VG_ETIK_REGEL[vgEtikName(e[1])])||null; };
const vgEtiketten=v=>[...(v.dringend?[["dr","Notdienst","#C62828"]]:[]),...(vgVonBaustelle(v)?[["bau","Von der Baustelle","#6D4C41"]]:[]),...vgEtik().filter(e=>(v.etiketten||[]).includes(e[0]))];
const vgOlSym=(kl)=>`<img class="${kl||"vk-ol"}" src="${VG_OL}" alt="">`;
const vgKdMail=v=>{ const k=v.kundeId&&kundeOf(v.kundeId); if(!k) return ""; return k.mail||((k.kontakte||[]).find(c=>c&&c.mail)||{}).mail||""; };
/* Anrede wie beim Anschreiben in Fristen (frMailText) */
function vgAnrede(k){ if(!k) return "Sehr geehrte Damen und Herren,"; const priv=typeof kdArt==="function"?kdArt(k)==="privat":true, an=typeof kdAnrede==="function"?kdAnrede(k):"";
  return priv&&an&&k.nachname?(an==="Eheleute"?`Sehr geehrte Eheleute ${k.nachname2&&k.nachname2!==k.nachname?`${k.nachname} und ${k.nachname2}`:k.nachname},`:`Sehr geehrte${an==="Herr"?"r":""} ${an} ${k.nachname},`):"Sehr geehrte Damen und Herren,"; }
/* Neue Mail in Outlook: Firmenkonto vorschlagen, Betreff = Anliegen, Text beginnt mit der Anrede (Max 16.12.2026) */
const vgOlLink=(m,v,x)=>{ const k=v&&v.kundeId&&kundeOf(v.kundeId), q=[`to=${encodeURIComponent(m)}`];
  if(v){ q.push(`subject=${encodeURIComponent(x&&x.betreff||`Ihr Auftrag bei Elektro Irrgang${v.anliegen?` – ${v.anliegen}`:""}`)}`); q.push(`body=${encodeURIComponent(x&&x.text||`${vgAnrede(k)}\n\n`)}`); }
  if(typeof ME!=="undefined"&&/@elektro-irrgang\.de$/i.test(ME.mail||"")) q.push(`login_hint=${encodeURIComponent(ME.mail)}`);
  return `https://outlook.office.com/mail/deeplink/compose?${q.join("&")}`; };
function vgTKarte(v){ const a=vgAlter(v), st=Math.max(0,vgStufe(v)), t=v.s&&v.s.termin, nr=v.s&&v.s.auftrag&&v.s.auftrag.nr, nk=(v.notizen||[]).length, F=vgFotos(v), bild=F.find(d=>/^image\//.test(d.typ||"")), mail=vgKdMail(v), id=esc(v.id);
  const geist=!!(a&&a.kl==="bad"), E=vgEtiketten(v);
  let pille="";
  if(a) pille=`<span class="vk-faell ${a.kl==="bad"?"weg":"heute"}">${icon("uhr")}${esc(a.txt)}</span>${st<4&&!vgZu(v)?`<span class="vk-ns">${esc(VG_NEXT_T[st])}</span>`:""}`;
  else if(st===3&&t&&t.datum&&!vgZu(v)){ const h=today(), kl=t.datum<h?"weg":t.datum===h?"heute":"ok"; pille=`<span class="vk-faell ${kl}">${icon("uhr")}${esc(new Date(t.datum+"T12:00").toLocaleDateString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit"}))}${t.zeit?`, ${esc(t.zeit)}`:""}</span><span class="vk-ns">Ausführung</span>`; }
  else if(!vgZu(v)&&st<4&&!(v.rahmen&&st>=2)) pille=`<span class="vk-ns">Als Nächstes: ${esc(VG_NEXT_T[st])}</span>`;
  const zeichen=[nk?`<span title="${nk} Notiz${nk>1?"en":""}">${icon("notes")}${nk}</span>`:"",F.length?`<span title="${F.length} Foto/Datei">${icon("attach")}${F.length}</span>`:"",
    mail?`<a class="vk-olk" href="${esc(vgOlLink(mail,v))}" target="_blank" rel="noopener" title="Mail an ${esc(mail)} in Outlook schreiben">${vgOlSym()}</a>`:"",v.tel?`<a class="vk-olk" href="tel:${esc(String(v.tel).replace(/[^\d+]/g,""))}" title="${esc(v.tel)} anrufen">${icon("phone")}</a>`:"",
    nr?`<span class="vk-scc">SCC ${esc(nr)}</span>`:"",v.rahmen?(()=>{ const o=mlOffen(v.id).length; return o?`<span class="vk-ml">${o} Meldung${o===1?"":"en"} offen</span>`:""; })():""].join("");
  return `<div class="vk tr${geist?" geist":""}${VG_SEL===v.id?" an":""}" data-act="vgSel" data-id="${id}" role="button" tabindex="0">
    ${bild?`<span class="vk-cover"><img data-datei="${esc(bild.id)}" alt=""></span>`:""}
    ${E.length?`<div class="vk-et">${E.map(e=>`<span style="background:${e[2]}">${esc(e[1])}</span>`).join("")}</div>`:""}
    <div class="vk-tit">${esc(v.anliegen||"Ohne Beschreibung")}</div><div class="vk-kd">${esc(vgKunde(v))}${t&&t.datum&&st!==3?` · ${esc(new Date(t.datum+"T12:00").toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"}))}`:""}</div>
    ${pille?`<div class="vk-pz">${pille}</div>`:""}
    ${zeichen||vgZustL(v).length||vgMitAv(v)?`<div class="vk-zf"><span class="vk-zz">${zeichen}</span>${vgZustL(v).length?vgZustAv(v):vgMitAv(v)}</div>`:""}</div>`; }
/* Niemand zuständig, aber ein Termin mit Leuten: dann die zeigen, die hinfahren */
function vgMitAv(v){ const t=v.s&&v.s.termin; if(!t||vgZu(v)) return ""; const L=mitListe(t).filter(p=>p.mail||p.name); if(!L.length) return "";
  return `<span class="vk-ps">${L.slice(0,3).map(z=>`<span class="vk-pw" title="Fährt hin: ${esc(z.name||z.mail||"")}">${persAv(z.mail,z.name||"?","vk-p")}</span>`).join("")}${L.length>3?`<span class="vk-p mehr">+${L.length-3}</span>`:""}</span>`; }
function vgTafel(L){
  const grenze=Date.now()-14*864e5;
  return `<div class="vt tr">${VG_T.map((t,i)=>{ let C=L.filter(v=>!v.abgelehnt&&Math.max(0,vgStufe(v))===i);
    if(i===4) C=C.filter(v=>((v.s.ausgefuehrt&&v.s.ausgefuehrt.at)||0)>=grenze||!istBuero());
    if(i===5) C=C.filter(v=>((v.s.abgerechnet&&v.s.abgerechnet.at)||0)>=grenze);
    return `<section class="vs" data-i="${i}"><div class="vs-k"><i class="vs-d s${i}"></i><b>${t}</b><span>${C.length}</span></div><div class="vs-l">${C.map(vgTKarte).join("")||`<p class="vs-leer">${i===0?"Neue Anrufe landen hier":"Leer"}</p>`}</div>
      ${i===0?`<button class="vs-neu" data-act="vgNeu">${icon("add")}Vorgang hinzufügen</button>`:""}
      ${i===4?`<button class="btn-text vs-mehr" data-act="vgZurListe" data-v="erledigt">Alle erledigten${icon("chev")}</button>`:""}</section>`; }).join("")}</div>`; }
function vgListe(){ if(vgAnsicht()==="handy") return vgHandyListe(); const tafel=vgAnsicht()==="tafel"; if(vgAnsicht()==="plan") return ptAnsicht(); if(vgAnsicht()==="meine") return vgMwWoche();
  if(vgAnsicht()==="tabelle"){ const L=vgGefiltert(vgKListe(vgKAkt())); return fInfo("vg",L.length,"Auftrag","Aufträge")+vgTabelle(L); }
  if(tafel){ const L=vgGefiltert(vgAlle()); return fInfo("vg",L.length,"Auftrag","Aufträge")+vgTafel(L); }
  const f=META.vgF||"offen", L=vgGefiltert(vgFilter(f));
  if(!L.length) return fInfo("vg",0,"Auftrag","Aufträge")+`<p class="meta" style="margin:16px 4px">${query?`Nichts gefunden für „${esc(query)}“.`:"Keine Aufträge in dieser Auswahl."}</p>`;
  return fInfo("vg",L.length,"Auftrag","Aufträge")+`<div class="vg-l">${L.map(v=>vgKarte(v,true)).join("")}</div>`; }
function vorgaengeView(){ vgAbgleich();
  /* PC mit Seitenbereich: nur #res scrollt (Höhe bis zum Fensterrand). Scrollstand bei Neuaufbau, Öffnen und Schließen mitnehmen */
  if(VG_PC.matches){ const vor=!!document.querySelector(".vp"), r0=document.getElementById("res"), y=vor?(r0?r0.scrollTop:0):scrollY;
    Promise.resolve().then(()=>{ const jetzt=!!document.querySelector(".vp"), r=document.getElementById("res");
      if(jetzt&&r){ if(!vor) scrollTo(0,0); vgResHoehe(); r.scrollTop=y; } else { vgResHoehe(); if(vor&&!jetzt) scrollTo(0,y); } }); }
  if(nav.sel){ VG_SEL=nav.sel; delete nav.sel; }
  const ans=vgAnsicht(), tafel=ans!=="liste", f=META.vgF||"offen", n=x=>vgFilter(x).length, w=fW("vg","wer"), kAkt=vgKAkt();
  const wH=w==="zust"?"mein":w;
  const chips=ans==="handy"?`<div class="chips vg-chips"><button class="chip" data-act="vgWer" data-v="alle" aria-pressed="${wH==="alle"}">Alle</button><button class="chip" data-act="vgWer" data-v="mein" aria-pressed="${wH==="mein"}">Meine</button><button class="chip" data-act="vgDr" aria-pressed="${fW("vg","dr")==="ja"}">Notdienst</button></div>`
    :tafel?`<div class="chips vg-chips"><button class="chip" data-act="vgWer" data-v="alle" aria-pressed="${w==="alle"}">Alle</button><button class="chip" data-act="vgWer" data-v="mein" aria-pressed="${w==="mein"}">Meine</button><button class="chip" data-act="vgWer" data-v="zust" aria-pressed="${w==="zust"}">Mir zugewiesen</button><button class="chip" data-act="vgDr" aria-pressed="${fW("vg","dr")==="ja"}">Nur Notdienst</button>${ans==="tabelle"?`<span class="vg-chsp"></span><button class="chip" data-act="vgK" data-v="erledigt" aria-pressed="${kAkt==="erledigt"}">Erledigt</button><button class="chip" data-act="vgK" data-v="abgelehnt" aria-pressed="${kAkt==="abgelehnt"}">Abgelehnt</button>`:""}</div>`
    :`<div class="chips vg-chips">${VG_F.map(([k,t])=>`<button class="chip" data-act="vgFilter" data-v="${k}" aria-pressed="${f===k}">${esc(t)}${k==="erledigt"||k==="abgelehnt"?"":`<span class="chip-n">${n(k)}</span>`}</button>`).join("")}</div>`;
  const wo=["plan","meine"].includes(ans), kopf=`<div class="bib-kopf">${wo?ptNav():""}${searchBar(typeof WIDE!=="undefined"&&!WIDE.matches?"Kunde, Anliegen":"Kunde, Anliegen, SCC-Nr., Person",fKnopf("vg")).replace(/<\/div>$/,ans==="handy"?"</div>":`<button type="button" class="such-f such-ans" data-act="ansMenue" aria-label="Ansicht wechseln" title="Ansicht">${icon(ans==="handy"?(vgHArt()==="karten"?"vgTafel":"vgListe"):ans==="tafel"?"vgTafel":ans==="tabelle"?"vgTabelle":ans==="plan"?"vgPlan":ans==="meine"?"person":"vgListe")}</button></div>`)}<div class="seg ans-seg" role="group" aria-label="Ansicht">${ans==="handy"?`<button data-act="vgHArt" data-v="zeilen" aria-pressed="${vgHArt()==="zeilen"}" title="Liste">${icon("vgListe")}</button><button data-act="vgHArt" data-v="karten" aria-pressed="${vgHArt()==="karten"}" title="Heute als Karte">${icon("vgTafel")}</button>`:`${VG_PC.matches?`<button data-act="vgAnsicht" data-v="tabelle" aria-pressed="${ans==="tabelle"}" title="Tabelle">${icon("vgTabelle")}</button>`:""}<button data-act="vgAnsicht" data-v="tafel" aria-pressed="${ans==="tafel"}" title="Tafel">${icon("vgTafel")}</button>${vgDesk()?"":`<button data-act="vgAnsicht" data-v="liste" aria-pressed="${ans==="liste"}" title="Liste">${icon("vgListe")}</button>`}${VG_PC.matches?`<button data-act="vgAnsicht" data-v="plan" aria-pressed="${ans==="plan"}" title="Plantafel">${icon("vgPlan")}</button>`:""}<button data-act="vgAnsicht" data-v="meine" aria-pressed="${ans==="meine"}" title="Meine Aufträge">${icon("person")}</button>`}</div></div>`;
  const mlN=vgAlle().some(x=>x.rahmen)?mlAlleOffen().length:-1;
  const mlChip=mlN>=0?`<button class="chip ml-chip" data-act="vgMlZuSeite">Meldungen<span class="chip-n">${mlN}</span></button>`:"";
  const v=VG_SEL&&DB.vorgaenge.get(VG_SEL); if(VG_SEL&&(!v||v.deleted)) VG_SEL=null;
  if(!vgAlle().length) return `<div class="narrow vg${VG_NEU&&vgDesk()?" mit-panel":""}">${kopf}<div class="empty bib-leer">${icon("vgTafel")}<h2>Noch keine Aufträge</h2><p>Kommt ein Anruf rein: ${typeof WIDE!=="undefined"&&!WIDE.matches?"auf „+ Vorgang“ tippen":"„N“ drücken oder auf „+ Vorgang“"} – Kunde und Anliegen eintragen, fertig. Danach wandert die Karte von links nach rechts: Neu, Angebot, beauftragt, geplant, erledigt, abgerechnet.</p></div></div>${VG_NEU&&vgDesk()?vgPanelBearb(null):""}`;   /* Anlegen-Bereich auch ohne Aufträge (sonst passierte beim ersten Vorgang nichts) */
  if(ans==="tabelle") vgMarkAufraeumen();
  return `<div class="narrow vg${VG_SEL||VG_NEU?" mit-panel":""}${ans==="tafel"?" ist-tafel":""}${ans==="tabelle"?" ist-tabelle":""}${ans==="plan"?" ist-plan":""}${ans==="meine"?" ist-meine":""}">${kopf}${wo?"":mlChip&&ans!=="handy"?chips.replace(/<\/div>$/,mlChip+"</div>"):chips}<div id="res">${vgListe()}</div></div>${VG_NEU&&vgDesk()?vgPanelBearb(null):VG_SEL&&v&&!(ans==="handy"&&IOS_BLATT)?vgPanel(v):""}${ans==="tabelle"?vgLeiste():""}${ans==="handy"&&IOS_BLATT&&VG_SEL&&v?(setTimeout(()=>vgBlattZeigen(v),0),""):""}`; }
/* ===== Seitenleiste: alles zu einem Auftrag ===== */
function vgVerlauf(v){ const E=[];
  VG_S.forEach(([k,t],i)=>{ const s=v.s&&v.s[k]; if(s&&k==="anruf"&&s.vorOrt) E.push({at:s.at||0,html:`<div class="vv-e schritt"><i class="vv-p s${i}"></i><div><b>${esc(k==="anruf"&&s.vorOrt?"Vor Ort gemeldet":VG_T[i])}</b><span>${esc((s.wer&&s.wer.name)||"–")} · ${esc(vgZeit(s.at))}${k==="auftrag"&&s.nr?` · SCC ${esc(s.nr)}`:""}${k==="termin"&&s.datum?` · ${esc(deDate(s.datum))}${s.zeit?` ${esc(s.zeit)} Uhr`:""}${s.mit?` · ${esc(s.mit)}`:""}`:""}</span></div>${istBuero()&&k!=="anruf"?`<button class="vv-z" data-act="vgZurueck" data-id="${esc(v.id)}" data-k="${k}" title="Zurücknehmen">${icon("back")}</button>`:""}</div>`}); });
  if(v.abgelehnt) E.push({at:v.abgelehnt.at||0,html:`<div class="vv-e schritt"><i class="vv-p bad"></i><div><b>Abgesagt</b><span>${esc((v.abgelehnt.wer&&v.abgelehnt.wer.name)||"–")} · ${esc(vgZeit(v.abgelehnt.at))}${v.abgelehnt.grund?` · ${esc(v.abgelehnt.grund)}`:""}</span></div>${istBuero()?`<button class="vv-z" data-act="vgAblZurueck" data-id="${esc(v.id)}" title="Absage zurücknehmen">${icon("back")}</button>`:""}</div>`});
  vgZustL(v).filter(z=>z.at).forEach(z=>E.push({at:z.at,html:`<div class="vv-e info"><i class="vv-p"></i><div><span>${esc((z.von&&z.von.name)||"")} hat ${esc(z.name||"")} zugewiesen · ${esc(vgZeit(z.at))}</span></div></div>`}));
  (v.notizen||[]).forEach(n=>E.push({at:n.at||0,html:`<div class="vv-e notiz${vgIstIch(n.wer)?" ich":""}"><span class="vv-av">${esc(initials((n.wer&&n.wer.name)||"?"))}</span><div class="vv-blase"><b>${esc((n.wer&&n.wer.name)||"–")}<small>${esc(vgZeit(n.at))}</small></b><p>${esc(n.text)}</p></div></div>`}));
  return E.sort((a,b)=>a.at-b.at).map(e=>e.html).join(""); }
function vgPanelBearb(v){ const id=v?esc(v.id):"", wert=x=>{ const e=document.getElementById(x); return e?e.value:null; };
  const W={kunde:wert("f_vgKunde"),tel:wert("f_vgTel"),roh:wert("f_vgAnliegen")}, roh=vgE.roh;
  setTimeout(vgdAuswerten,0);
  return `<aside class="vp vp-bearb${!v&&!document.querySelector(".vp")?" ein":""}" role="dialog" aria-label="${v?`Auftrag ${esc(vgKunde(v))} bearbeiten`:"Neuer Vorgang"}"><div class="vp-griff" title="Breite ändern"></div>
    <div class="vp-kopf">${v?`<button class="vp-zu vp-zurueck" data-act="vgBearbZu" aria-label="Zurück zum Auftrag" title="Zurück zum Auftrag (ohne Speichern)">${icon("back")}</button>`:""}<div class="vp-t"><b>${v?esc(vgKunde(v)):"Neuer Vorgang"}</b>${v?"<small>Bearbeiten</small>":""}</div>
      <button class="vp-zu" data-act="vgSelZu" aria-label="Schließen" title="Schließen">${icon("close")}</button></div>
    <div class="vp-in">${vgdForm(v,roh,W)}</div>
    <div class="vp-fuss">${v&&vgDarfLoeschen(v)?`<button class="vp-zu" data-act="vgDelFrage" data-id="${id}" aria-label="Löschen" title="Löschen">${icon("del")}</button>`:""}<span style="flex:1"></span>
      <button class="btn-text" data-act="vgBearbZu">Abbrechen</button><button class="vp-weiter" data-act="vgSpeichern">${v?"Speichern":"Anlegen"}</button></div>
  </aside>`; }
function vgPanel(v){ if(VG_BEARB===v.id&&vgE&&vgE.id===v.id) return vgPanelBearb(v); else VG_BEARB=null; const st=vgStufe(v), id=esc(v.id), k=v.kundeId&&kundeOf(v.kundeId), tel=v.tel&&v.tel.replace(/[^\d+]/g,""), F=vgFotos(v);
  const ni=vgNextI(v), T=team().filter(m=>m.mail), zust=v.zust, next=ni!=null&&(!vgZu(v)||ni===5)&&!(v.rahmen&&st>=2)?(vgDarfNach(v,ni)?{act:"vgWeiter",t:VG_NEXT_T[Math.max(0,st)]}:ni===5?null:{warte:st<=1?"Wartet aufs Büro":"Weiter macht das Büro"}):null;
  return `<aside class="vp${document.querySelector(".vp")?"":" ein"}" role="dialog" aria-label="Auftrag ${esc(vgKunde(v))}"><div class="vp-griff" title="Breite ändern"></div>
    <div class="vp-kopf"><div class="vp-t"><b>${esc(vgKunde(v))}</b>${v.abgelehnt||v.dringend||vgVonBaustelle(v)?`<small>${esc([v.abgelehnt?"Abgesagt":"",v.dringend?"Notdienst":"",vgVonBaustelle(v)?"Von der Baustelle · "+vgVonBaustelle(v):""].filter(Boolean).join(" · "))}</small>`:""}</div>
      <button class="vp-zu" data-act="vgSelZu" aria-label="Schließen" title="Schließen">${icon("close")}</button></div>
    <div class="vp-in">
      <div class="vp-schritte"${v.rahmen&&st>=2?" hidden":""}>${VG_T.map((t,i)=>{ const k=VG_S[i][0], x=v.s&&v.s[k]; if(i===1&&!x&&st>=2) return ""; return `<button type="button" class="${i<=st&&(x||i===0||i>1)?"da":""}${i===Math.max(0,st)?" jetzt":""}" data-act="vgStep" data-id="${id}" data-k="${k}" title="${esc(x?`${t}: ${(x.wer&&x.wer.name)||"–"} · ${vgZeit(x.at)}`:t)}"><i></i>${t}</button>`; }).join("")}</div>
      ${v.anliegen?`<p class="vp-an">${esc(v.anliegen)}</p>`:""}${Array.isArray(v.punkte)&&v.punkte.length>1?`<ul class="vp-pk">${v.punkte.slice(1).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}
      <div class="vp-qa">${tel?`<a class="vp-q" href="tel:${esc(tel)}">${icon("phone")}<span>${esc(v.tel)}</span></a>`:""}${vgKdMail(v)?`<a class="vp-q" href="${esc(vgOlLink(vgKdMail(v),v))}" target="_blank" rel="noopener">${vgOlSym("vp-ol")}<span>In Outlook schreiben</span></a>`:""}${k?`<button class="vp-q" data-act="vgKd" data-id="${id}">${icon(kdIc(k))}<span>Kunde öffnen</span></button>`:""}${vgBau(v)?vgBauLink(vgBau(v),`${icon("baustelle")}<span>Baustelle</span>`,"vp-q"):""}${vgVonBau(v)&&vgVonBau(v)!==vgBau(v)?vgBauLink(vgVonBau(v),`${icon("baustelle")}<span>Gemeldet auf ${esc(vgKurz(vgVonBau(v).name,28))}</span>`,"vp-q"):""}</div>
      ${v.rahmen?mlAbschnitt(v):""}
      ${vgElioFlaeche(v)}
      <div class="vp-ab"><div class="vp-l">Zuständig${vgZustL(v).length>1?` · ${vgZustL(v).length} Personen`:""}</div><div class="vp-zust">${T.map(m=>`<button class="vp-pc" data-act="vgZust" data-id="${id}" data-mail="${esc(m.mail)}" aria-pressed="${vgZustHat(v,m.mail)}" title="${esc(persVoll(m.mail,m.name))}" ${vgDarfZust(v)?"":"disabled"}>${persAv(m.mail,m.name)}${esc(m.name)}</button>`).join("")}</div></div>
      <div class="vp-ab"><div class="sec-row" style="margin:0"><div class="vp-l">Fotos und Dateien</div><span class="ab-btns"><button class="ab-ic" data-act="ablageFoto" data-kind="vorgaenge" data-id="${id}" title="Foto aufnehmen">${icon("cam")}</button><button class="ab-ic" data-act="ablageDatei" data-kind="vorgaenge" data-id="${id}" title="Datei anhängen">${icon("attach")}</button></span></div>
        ${F.length?`<div class="vp-fotos">${F.map(d=>/^image\//.test(d.typ||"")?`<button class="ab-k" data-act="dateiOeffnen" data-id="${esc(d.id)}" aria-label="${esc(d.name)}"><img data-datei="${esc(d.id)}" alt=""></button>`:`<button class="vp-datei" data-act="dateiOeffnen" data-id="${esc(d.id)}">${icon("doc")}<span>${esc(d.name)}</span></button>`).join("")}</div>`:""}</div>
      <div class="vp-ab"><div class="vp-l">Verlauf</div><div class="vv">${vgVerlauf(v)}</div></div>
    </div>
    <div class="vp-notiz">${tf("vgNotiz","Notiz schreiben …","",{form:true,ph:"Notiz zum Vorgang schreiben – landet im Verlauf"})}<button class="vp-senden" data-act="vgNotizOk" data-id="${id}" aria-label="Notiz senden" title="Senden (Enter)">${icon("send")}</button></div>
    <div class="vp-fuss">${vgDarfLoeschen(v)?`<button class="vp-zu" data-act="vgDelFrage" data-id="${id}" aria-label="Löschen" title="Löschen">${icon("del")}</button>`:""}<button class="vp-zu" data-act="vgEdit" data-id="${id}" aria-label="Bearbeiten" title="Bearbeiten">${icon("edit")}</button>${!vgZu(v)&&istBuero()&&st<=1?`<button class="vp-zu" data-act="vgFussMenu" data-id="${id}" aria-label="Mehr" title="Mehr">${icon("more")}</button>`:""}<span style="flex:1"></span>
      ${next&&next.act?`<button class="vp-weiter" data-act="vgWeiter" data-id="${id}">${esc(next.t)}</button>`:next&&next.warte?`<span class="vp-warte">${esc(next.warte)}</span>`:vgZu(v)&&!v.abgelehnt&&st<5&&(istBuero()||vgIstIch(v.zust))?`<button class="btn-text" data-act="vgWiederAuf" data-id="${id}">Wieder öffnen</button>`:""}</div>
  </aside>`; }
/* nächster Schritt – derselbe Weg wie beim Ziehen in die nächste Spalte */
function vgWeiter(v){ const ni=vgNextI(v); if(ni==null||(vgZu(v)&&ni!==5)||!vgDarfNach(v,ni)) return;
  const act={2:"vgAuftrag",3:"vgTermin",4:"vgAusgef",5:"vgAbger"}[ni]; if(act) vgKlick(act,v.id); }
function vgKlick(act,id,extra){ const b=document.createElement("button"); b.dataset.act=act; b.dataset.id=id; if(extra) Object.assign(b.dataset,extra); b.hidden=true; document.body.appendChild(b); b.click(); b.remove(); }
function vgOpen(v){ VG_SEL=v.id; if(nav.v!=="auftraege") go({v:"auftraege"}); else render(); }

/* Erfassen / Bearbeiten */
let vgE=null;
function vgdStart(v){ vgE=v?JSON.parse(JSON.stringify(v)):{id:null,kundeName:"",tel:"",anliegen:"",dringend:false}; vgE.zustSel=v?vgZustL(v).map(p=>String(p.mail||"").toLowerCase()):[];
  /* Neu aufgebaut (Max 12.12.2026): Kunde mit Suchliste wie im App-Auswahlmenü, Anliegen in Stichpunkten („Daraus wird …“),
     Etiketten und Dringend werden aus den Stichpunkten vorgeschlagen, kleine Schalter statt großer Umschalter, Zuständig mit Profilbild */
  vgE.etikMan={}; vgE.drMan=!!v; vgE.etiketten=vgE.etiketten||[]; vgE.etikStart=[...vgE.etiketten];
  return v?(Array.isArray(v.punkteRoh)&&v.punkteRoh.length?v.punkteRoh.join("\n"):Array.isArray(v.punkte)&&v.punkte.length?v.punkte.join("\n"):v.anliegen||""):""; }
/* Formular für „Neuer Vorgang“ (Dialog) und „Bearbeiten“ (am PC direkt im Seitenbereich, Max 16.12.2026); W = schon getippte Werte */
function vgdForm(v,roh,W={}){ return `<div class="fg1 vgd">
    <div class="vgk-w">${tf("vgKunde","Kunde",W.kunde!=null?W.kunde:v?vgKunde(v):"",{form:true,ph:"Name oder Firma suchen …"})}<div class="vgk" id="vgkVl" role="listbox" hidden></div><p class="vgk-hin" id="vgkHin"></p></div>
    ${tf("vgTel","Telefon für Rückruf",W.tel!=null?W.tel:vgE.tel||"",{form:true,im:"tel",ph:"z. B. 0171 …"})}
    <div class="vgd-k"><b>Was möchte der Kunde?</b><small>Stichpunkte reichen – eine Zeile pro Punkt</small></div>
    ${ta("vgAnliegen","Stichpunkte",W.roh!=null?W.roh:roh,{form:true,ph:"z. B.\nSteckdose in der Küche geht nicht\nFI fliegt raus\nwill Angebot für Wallbox"})}
    <div class="vgd-aus" id="vgdAus"></div>
    <div class="vgd-k"><b>Art</b><small>Notdienst kostet mehr und wird umgeplant – nur bewusst wählen</small></div>
    <div class="vgd-sw">${seg("vgArt",vgE.dringend?"not":"auftrag",[["auftrag","Auftrag"],["not","Notdienst"]],"vgd-art")}
      <span class="vgd-hin" id="vgdDrHin"></span></div>
    <div class="vgd-k"><b>Etiketten</b><small>werden aus den Stichpunkten vorgeschlagen – antippen zum Ändern</small></div>
    <div class="vgd-et" id="vgdEt">${vgEtik().map(([k,t,f])=>`<button type="button" class="vgd-c vg-et" style="--et:${f}" data-act="vgEtik" data-v="${k}" aria-pressed="${vgE.etiketten.includes(k)}"><i></i>${esc(t)}</button>`).join("")}</div>
    <div class="vgd-k"><b>Zuständig</b><small>optional, mehrere möglich</small></div>
    <div class="vgd-zu">${team().filter(m=>m.mail&&m.status!=="weg").map(m=>`<button type="button" class="vgd-p" data-act="vgZustDlg" data-mail="${esc(m.mail)}" aria-pressed="${vgE.zustSel.includes(String(m.mail).toLowerCase())}">${persAv(m.mail,m.name)}<span>${esc(m.name)}</span></button>`).join("")}</div></div>`; }
/* iPhone (Max 17.12.2026): „Neuer Vorgang“ im Stil des Termin-Blatts – Gruppen, Kunde aus der Kundendatenbank über ein zweites Blatt,
   Notdienst als Schalter, Zuständig als zweites Blatt. Dieselben Feld-IDs, damit Auswerten und Speichern unverändert bleiben */
function vgdFormIOS(v,roh){ const kn=v?vgKunde(v):"", chev=icon("chev");
  return `<div class="fg1 vgd ios-form">
    <div class="ios-grp"><div class="ios-r" role="button" tabindex="0" data-act="vgIosKunde"><span>Kunde</span><span class="ios-v"><b class="ios-vgkw">${esc(kn||"Auswählen …")}</b>${chev}</span></div>
      <div class="ios-r ios-ein"><input id="f_vgTel" data-f="vgTel" type="tel" inputmode="tel" autocomplete="off" placeholder="Telefon für Rückruf" value="${esc(vgE.tel||"")}"></div>
      <input type="hidden" id="f_vgKunde" data-f="vgKunde" value="${esc(kn)}"></div>
    <div class="ios-grp"><div class="ios-r ios-ein ios-notiz"><textarea id="f_vgAnliegen" data-f="vgAnliegen" rows="4" placeholder="Was möchte der Kunde?
Eine Zeile pro Punkt">${esc(roh||"")}</textarea></div></div>
    <div class="vgd-aus" id="vgdAus" hidden></div>
    <div class="ios-grp"><div class="ios-r" role="switch" tabindex="0" aria-checked="${!!vgE.dringend}" data-act="vgIosNot"><span>Notdienst</span><span class="schalter${vgE.dringend?" an":""}" aria-hidden="true"><i></i></span></div>
      <div class="ios-r" role="button" tabindex="0" data-act="vgIosZust"><span>Zuständig</span><span class="ios-v"><b class="ios-vgzw">${esc(vgIosZustText())}</b>${chev}</span></div></div>
    <p class="sup ios-hin"><span id="vgdDrHin" class="vgd-hin"></span><span class="ios-hin0">Notdienst kostet mehr und wird umgeplant – nur bewusst einschalten.</span></p>
    <p class="sup ios-k">Etiketten – werden aus den Stichpunkten vorgeschlagen</p>
    <div class="ios-grp ios-chips"><div class="vgd-et" id="vgdEt">${vgEtik().map(([k,t,f])=>`<button type="button" class="vgd-c vg-et" style="--et:${f}" data-act="vgEtik" data-v="${k}" aria-pressed="${vgE.etiketten.includes(k)}"><i></i>${esc(t)}</button>`).join("")}</div></div></div>`; }
function vgIosZustText(){ const n=(vgE&&vgE.zustSel||[]).map(m=>{ const t=team().find(x=>String(x.mail).toLowerCase()===m); return t?t.name:m; }); return n.length?n.join(", "):"Niemand"; }
function vgIosBereit(){ const k=document.querySelector("#dlg .bl-ok"), a=document.getElementById("f_vgAnliegen"), kd=document.getElementById("f_vgKunde"); if(k) k.classList.toggle("bereit",!!((a&&a.value.trim())||(kd&&kd.value.trim()))); }
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="f_vgAnliegen"&&document.querySelector("#dlg .vgd.ios-form")) setTimeout(vgIosBereit,0); });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("#dlg .vgd.ios-form [data-act^='vgIos']"); if(!b||!vgE) return; e.stopPropagation(); const a=b.dataset.act;
  if(a==="vgIosKunde"){ const kd=document.getElementById("f_vgKunde");
    iosKundeBlatt({akt:kd?kd.value:"",neu:true,standorte:false,wahl:x=>{ if(kd) kd.value=x?x.kd:""; const w=document.querySelector("#dlg .ios-vgkw"); if(w) w.textContent=x&&x.kd?x.kd:"Auswählen …";
      const k=x&&!x.neu&&live("kunden").find(y=>y.name===x.kd), t=document.getElementById("f_vgTel"); if(t&&k&&k.tel&&!t.value) t.value=k.tel; vgdAuswerten(); vgIosBereit(); }}); return; }
  if(a==="vgIosNot"){ vgE.drMan=true; vgE.dringend=!vgE.dringend; b.setAttribute("aria-checked",String(vgE.dringend)); b.querySelector(".schalter")?.classList.toggle("an",vgE.dringend); vgdAuswerten(); return; }
  if(a==="vgIosZust"){ const vorher=[...vgE.zustSel], T=team().filter(m=>m.mail&&m.status!=="weg");
    const zeilen=()=>T.map(m=>{ const mail=String(m.mail).toLowerCase(); return `<button type="button" class="ios-r ios-wahl" data-zm="${esc(mail)}" aria-pressed="${vgE.zustSel.includes(mail)}"><span class="ios-v0">${persAv(m.mail,m.name)}<span class="ios-pn"><b>${esc(m.name||m.mail)}</b><small>${esc(m.mail)}</small></span></span><span class="ios-pkt"></span></button>`; }).join("");
    const neu=()=>{ const w=document.querySelector("#dlg .ios-vgzw"); if(w) w.textContent=vgIosZustText(); };
    blatt2Auf("Zuständig",`<p class="sup" style="margin:0 4px">Optional, mehrere möglich.</p><div class="ios-grp ios-mitl">${zeilen()}</div>`,"Übernehmen",neu,()=>{ vgE.zustSel=vorher; neu(); });
    document.querySelector(".blatt2").addEventListener("click",ev=>{ const z=ev.target.closest("[data-zm]"); if(!z) return; const m=z.dataset.zm; vgE.zustSel=vgE.zustSel.includes(m)?vgE.zustSel.filter(x=>x!==m):[...vgE.zustSel,m]; z.setAttribute("aria-pressed",String(vgE.zustSel.includes(m))); }); return; }
},true);
function vgDialog(v){ const roh=vgdStart(v); vgE.roh=roh;
  if(v&&vgDesk()&&nav.v==="auftraege"&&VG_SEL===v.id){ VG_BEARB=v.id; render(); return; }
  if(!v&&vgDesk()){ VG_NEU=true; VG_SEL=null; VG_BEARB=null; if(nav.v!=="auftraege") go({v:"auftraege"}); else render();   /* Anlegen am PC im Seitenbereich (Max 16.12.2026) */
    setTimeout(()=>{ const k=document.getElementById("f_vgKunde"); if(k) k.focus(); },60); return; }
  if(VG_BEARB){ VG_BEARB=null; render(); }
  const ios=typeof IOS_BLATT!=="undefined"&&IOS_BLATT&&istHandy()&&typeof iosKundeBlatt==="function";
  dialog(v?"Vorgang bearbeiten":"Neuer Vorgang",ios?vgdFormIOS(v,roh):vgdForm(v,roh),
    `${v&&(istBuero()||(v.createdBy&&v.createdBy.mail===ME.mail))?`<button class="btn-text danger" data-act="vgDel" data-id="${esc(v.id)}">Löschen</button><span style="flex:1"></span>`:""}<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="vgSpeichern">${v?"Speichern":"Anlegen"}</button>`);
  vgdAuswerten(); if(ios) vgIosBereit(); }
/* ===== Aus Stichpunkten einen sauberen Vorgang machen – ohne KI, mit festen Regeln (Max 12.12.2026) ===== */
const VG_FACH=[[/\b(fi|fi-schalter|fehlerstrom\w*|rcd)\b.*\b(fliegt|fällt|springt|löst|raus|aus)\b|\b(fliegt|springt)\b.*\b(fi|rcd)\b/i,"RCD (FI) löst aus"],
  [/\b(sicherung|automat|ls)\b.*\b(fliegt|fällt|springt|raus|löst)\b/i,"Leitungsschutzschalter löst aus"],
  [/\bkein(en)? strom\b|\bstrom (ist )?weg\b|\bstromausfall\b/i,m=>`Stromausfall${vgOrt(m)}`],
  [/\b(baustelle|vor ort|beim kunden)\b.*\b(angucken|anschauen|ansehen|besichtig\w*)\b|\bbesichtigung\b/i,m=>`Besichtigung vor Ort${/mit (dem )?kunden?/i.test(m.input)?" mit dem Kunden":""}`],
  [/\b(steckdose\w*)\b.*\b(geht nicht|kaputt|defekt|ohne strom|tot|funktioniert nicht)\b/i,m=>`${vgGross(m[1])}${vgOrt(m)} ohne Funktion`],
  [/\b(licht|lampe\w*|leuchte\w*)\b.*\bflacker\w*/i,m=>`Beleuchtung${vgOrt(m)} flackert`],
  [/\b(licht|lampe\w*|leuchte\w*)\b.*\b(geht nicht|kaputt|defekt|aus|funktioniert nicht)\b/i,m=>`Beleuchtung${vgOrt(m)} ohne Funktion`],
  [/\b(riecht|schmor\w*|verbrannt|kokel\w*)\b/i,"Brandgeruch / Schmorstelle – sofort prüfen"],
  [/\b(?:will|möchte|braucht|hätte gerne?|wünscht)\b.*\b(?:angebot|kostenvoranschlag)\b(?:\s+(?:für|über)\s+(?:eine?n?\s+|die\s+|das\s+|den\s+)?(.+))?/i,m=>m[1]?`Angebot gewünscht: ${vgNomen(m[1])}`:"Angebot gewünscht"]];
/* häufige Hauptwörter groß schreiben, damit Stichpunkte sauber aussehen */
const VG_NOMEN="zähler zählerplatz praxis neubau altbau raum räume zimmer prüfung geräte gerät kunde kunden anlage süden norden osten westen nachbarn nachbar präsenzmelder baustelle heizungsbauer woche tag montag dienstag mittwoch donnerstag freitag samstag märz april mai juni juli august september oktober november dezember januar februar termin angebot rechnung auftrag fi sicherungskasten treppenhaus halle werkstatt büro gäste wc carport einfahrt laden verkaufsraum steckdose steckdosen herd küche bad wallbox garage keller garten wohnzimmer schlafzimmer flur licht lampe lampen leuchte leuchten sicherung zählerschrank verteiler unterverteilung haus wohnung dach terrasse außensteckdose außenlicht bewegungsmelder rauchmelder klingel sprechanlage heizung wärmepumpe durchlauferhitzer boiler waschmaschine trockner kühlschrank backofen spülmaschine fernseher netzwerk router kamera solaranlage speicher strom spannung kabel leitung schalter dimmer jalousie rollladen markise auto ladestation".split(" ");
function vgNomen(t){ return String(t).replace(/[\wäöüß]+/gi,w=>VG_NOMEN.includes(w.toLowerCase())?vgGross(w.toLowerCase()):w); }
const VG_ETIK_REGEL={knx:/\bknx\b|\bbus\b|präsenz|tastsensor|smart ?home|aktor/i,wallbox:/wallbox|ladestation|lades[äa]ule|e-?auto|elektroauto|laden des autos/i,
  echeck:/e-?check|dguv|v3\b|prüfung|prüfen|wiederholungsprüfung|messung/i,pv:/\bpv\b|photovoltaik|solar|wechselrichter|speicher|balkonkraftwerk|modul/i,
  licht:/licht|lampe|leuchte|\bled\b|beleuchtung|strahler|spots?\b/i,stoerung:/geht nicht|kaputt|defekt|fliegt|springt|fällt aus|ausgefallen|flacker|störung|kein strom|funktioniert nicht|riecht|schmor/i,
  angebot:/angebot|kostenvoranschlag|was kostet|preis|kalkul/i,
  /* eingebaute Erkennung auch für selbst angelegte Etiketten – greift über den Namen (Max 16.12.2026) */
  reklamation:/reklamation|reklamier|gewährleistung|garantie|nachbesser|wieder kaputt|schon wieder|seit eurem|nach eurer|von euch eingebaut|mangel/i,
  kulanz:/kulanz|kostenlos|ohne berechnung|nicht berechnen|auf unsere kosten|entgegenkommen|umsonst/i,
  netzwerk:/netzwerk|\blan\b|w-?lan|wifi|glasfaser|router|fritz|switch|access ?point|netzwerkdose|datendose|patch|cat ?[5-7]|internet/i,
  waermepumpe:/wärmepumpe|waermepumpe|\bwp\b|heizstab|heizung|außeneinheit|inneneinheit|hydraulisch|abgleich|vaillant|viessmann|bosch compress/i,
  zaehlerschrank:/zählerschrank|zaehlerschrank|zählerplatz|zähler\b|\bapz\b|\brfz\b|\bhak\b|hausanschluss|netzbetreiber|smart ?meter|zählerwechsel/i,
  hausgeraet:/herd|backofen|kochfeld|ceran|induktion|durchlauferhitzer|spülmaschine|geschirrspüler|waschmaschine|trockner/i,
  maschine:/maschine|motor|drehstrom|\bcee\b|starkstrom|kompressor|anlage anschließen/i,
  sicherheit:/rauchmelder|alarm|einbruch|kamera|video|sprechanlage|klingel|türöffner/i};
/* Name → eingebaute Erkennung (für Etiketten, die im Labor angelegt wurden: „Wärmepumpe“ findet waermepumpe usw.) */
const vgEtikName=t=>String(t||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z]/g,"");
const VG_DRINGEND=/\bdringend\b|\bsofort\b|\bnotfall\b|kein strom|stromausfall|riecht|schmor|verbrannt|funken|heute noch/i;
const vgGross=t=>t?t.charAt(0).toUpperCase()+t.slice(1):t;
const VG_RAUM="flur bad küche keller garage garten wohnzimmer schlafzimmer kinderzimmer büro dach dachboden terrasse treppenhaus halle werkstatt gäste-wc wc esszimmer hauswirtschaftsraum hwr carport einfahrt laden verkaufsraum praxis".split(" ");
function vgOrt(m){ const t=String(m.input||m), g=t.match(/\bim ganzen haus\b/i); if(g) return " im ganzen Haus";
  const o=t.match(/\b(in der|im|in|am|an der|auf der|auf dem)\s+([a-zäöüß-]+)/i); return o&&VG_RAUM.includes(o[2].toLowerCase())?` ${o[1].toLowerCase()} ${vgGross(o[2].toLowerCase())}`:""; }
function vgPunktSauber(z){ let t=String(z||"").replace(/^\s*([-–•*·]|\d+[.)])\s*/,"").replace(/\s+/g," ").trim(); if(!t) return "";
  for(const [re,neu] of VG_FACH){ const m=t.match(re); if(m){ const r=typeof neu==="function"?neu(Object.assign(m,{input:t})):neu; return vgGross(r); } }
  t=t.replace(/\b(\d+(?:[.,]\d+)?)\s*kwh\b/gi,"$1 kWh").replace(/\b(\d+(?:[.,]\d+)?)\s*kw\b/gi,"$1 kW").replace(/\be-?auto\b/gi,"E-Auto").replace(/\be-?check\b/gi,"E-Check").replace(/\bdguv\s*v\s*3\b/gi,"DGUV V3").replace(/\bpv[- ]anlage\b/gi,"PV-Anlage").replace(/\bapz\b/gi,"APZ").replace(/\bhak\b/gi,"HAK");
  return vgGross(vgNomen(t).replace(/\bfi\b/gi,"FI").replace(/\bls\b/gi,"LS").replace(/\bpv\b/gi,"PV").replace(/\bknx\b/gi,"KNX").replace(/\buv\b/gi,"UV")); }
function vgPunkte(txt){ return String(txt||"").split(/\n|;|(?:\s+-\s+)/).map(x=>x.trim()).filter(Boolean); }
/* Stichpunkte-Feld wächst mit dem Inhalt (mindestens so hoch wie der Beispieltext) – nie scrollen, nichts rutscht unter die Beschriftung (Max 16.12.2026) */
function vgdHoehe(ta){ if(!ta) return; ta.style.height="auto"; const min=(ta.value?0:(String(ta.placeholder||"").split("\n").length))*24+40; ta.style.height=Math.max(min,ta.scrollHeight+2)+"px"; }
function vgdAuswerten(){ const ta=document.getElementById("f_vgAnliegen"), aus=document.getElementById("vgdAus"); if(!ta||!aus||!vgE) return; vgdHoehe(ta);
  const roh=vgPunkte(ta.value), P=roh.map(vgPunktSauber).filter(Boolean), txt=roh.join(" \n "), ki=document.getElementById("f_vgKunde"), bekannt=ki&&vgkExakt(ki.value.trim());
  /* Etiketten: Vorschlag aus dem Text, Neukunde wenn der Kunde nicht im Bestand ist; von Hand Geändertes bleibt */
  const auto=vgEtik().map(e=>e[0]).filter(k=>{ const re=vgEtikRegel(k); return re&&re.test(txt); }); if(ki&&ki.value.trim()&&!bekannt) auto.push("neukunde");
  vgEtik().forEach(([k])=>{ const an=k in vgE.etikMan?vgE.etikMan[k]:(auto.includes(k)||vgE.etikStart.includes(k)); const b=document.querySelector(`#vgdEt [data-v="${k}"]`); if(b){ b.setAttribute("aria-pressed",String(!!an)); b.classList.toggle("auto",!(k in vgE.etikMan)&&auto.includes(k)&&!vgE.etikStart.includes(k)); } });
  vgE.etiketten=vgEtik().map(e=>e[0]).filter(k=>{ const b=document.querySelector(`#vgdEt [data-v="${k}"]`); return b&&b.getAttribute("aria-pressed")==="true"; });
  /* Notdienst (Max 16.12.2026): kostet mehr und bringt die Planung durcheinander – wird nie von selbst gesetzt, nur als Hinweis vorgeschlagen */
  const dr=txt.match(VG_DRINGEND), h=document.getElementById("vgdDrHin");
  if(h) h.textContent=!vgE.drMan&&!vgE.dringend&&dr?`klingt nach Notdienst („${dr[0]}“) – bitte bewusst einschalten`:"";
  aus.hidden=!P.length;
  aus.innerHTML=P.length?`<div class="vgd-ak">Daraus wird</div><div class="vgd-at">${esc(P[0])}</div>${P.length>1?`<ul>${P.slice(1).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}`:""; }
document.addEventListener("input",e=>{ if(e.target&&(e.target.id==="f_vgAnliegen"&&document.getElementById("vgdAus")||e.target.id==="f_vgKunde")) vgdAuswerten(); });
function vgSpeichern(){ const F=VG_BEARB||VG_NEU?(o=>{ document.querySelectorAll(".vp-bearb [data-f]").forEach(e=>o[e.dataset.f]=e.value.trim()); return o; })({}):formVals(); if(!F.vgKunde&&!F.vgAnliegen){ toast("Bitte Kunde oder Anliegen eintragen"); return; }
  const roh=vgPunkte(F.vgAnliegen), P=roh.map(vgPunktSauber).filter(Boolean); F.vgAnliegen=P[0]||String(F.vgAnliegen||"").trim();
  const k=live("kunden").find(x=>x.name.toLowerCase()===String(F.vgKunde||"").toLowerCase());
  const neu=!vgE.id, v=neu?{id:uid(),s:{anruf:{wer:who(),at:Date.now()}}}:DB.vorgaenge.get(vgE.id);
  Object.assign(v,{kundeId:k?k.id:"",kundeName:k?"":F.vgKunde,tel:F.vgTel,anliegen:F.vgAnliegen,dringend:!!vgE.dringend}); if(P.length>1){ v.punkte=P; v.punkteRoh=roh; } else { delete v.punkte; delete v.punkteRoh; } if((vgE.etiketten||[]).length) v.etiketten=[...vgE.etiketten]; else delete v.etiketten; if(vgE.rahmen) v.rahmen=true; else delete v.rahmen;
  { const alt=vgZustL(v), sel=vgE.zustSel||[], gleich=alt.length===sel.length&&alt.every(p=>sel.includes(String(p.mail||"").toLowerCase()));
    if(!gleich&&(neu||vgDarfZust(v))) vgZustSchreiben(v,sel.map(mail=>alt.find(p=>String(p.mail||"").toLowerCase()===mail)||(m=>m&&{mail:m.mail,name:m.name,at:Date.now(),von:who()})(team().find(x=>String(x.mail).toLowerCase()===mail))).filter(Boolean)); }
  if(neu&&k&&k.demo) v.demo=true; if(!F.vgTel&&k&&k.tel&&neu) v.tel=k.tel;
  if(neu&&!istBuero()){ v.s=v.s||{}; v.s.anfrage={wer:who(),at:Date.now()}; v.vonBau=(who()&&who().name)||ME.name||"Monteur"; }   /* Monteur legt an ⇒ Büro bekommt Bescheid (Stufe bleibt „Neu“) */
  saveRec("vorgaenge",v,neu); if(VG_NEU){ VG_NEU=false; VG_SEL=v.id; } VG_BEARB=null; closeOverlays(); render(); toast(neu?(istBuero()?"Vorgang angelegt":"Vorgang angelegt – das Büro entscheidet"):"Gespeichert"); }
function vgSchritt(id,k,extra={}){ const v=DB.vorgaenge.get(id); if(!v) return; v.s=v.s||{}; v.s[k]=Object.assign({wer:who(),at:Date.now()},extra); saveRec("vorgaenge",v); closeOverlays(); render();
  toast(k==="anfrage"?"Anfrage ans Büro gestellt":k==="angebot"?"Angebot raus – wartet auf den Kunden":k==="auftrag"?"Auftrag erteilt":k==="termin"?"Termin eingetragen":"Gespeichert"); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="vg"]'); if(!b) return;
  { const l=e.target.closest("a[href]"); if(l&&b.contains(l)&&!l.dataset.act) return; }   /* Outlook/Telefon auf der Karte = Schnellzugriff, öffnet nicht den Seitenbereich (Max 16.12.2026) */ const a=b.dataset.act, id=b.dataset.id, v=id&&DB.vorgaenge.get(id);
  if(a==="vgEtik"){ e.stopPropagation(); if(!vgE) return; const k=b.dataset.v, L=vgE.etiketten||[], an=!L.includes(k); vgE.etiketten=an?[...L,k]:L.filter(x=>x!==k); if(vgE.etikMan) vgE.etikMan[k]=an; b.setAttribute("aria-pressed",String(an)); b.classList.remove("auto"); return; }
  if(a==="vgZustDlg"){ e.stopPropagation(); if(!vgE) return; const m=String(b.dataset.mail).toLowerCase(); vgE.zustSel=vgE.zustSel.includes(m)?vgE.zustSel.filter(x=>x!==m):[...vgE.zustSel,m]; b.setAttribute("aria-pressed",String(vgE.zustSel.includes(m))); return; }
  if(a==="vgDrT"){ e.stopPropagation(); if(!vgE) return; vgE.drMan=true; vgE.dringend=!vgE.dringend; b.setAttribute("aria-pressed",String(vgE.dringend)); const h=document.getElementById("vgdDrHin"); if(h) h.textContent=""; return; }
  if(a==="vgArt"){ e.stopPropagation(); if(!vgE) return; vgE.drMan=true; vgE.dringend=b.dataset.v==="not"; b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); if(typeof segInd==="function") segInd(); const h=document.getElementById("vgdDrHin"); if(h) h.textContent=""; return; }
  if(a==="vgRaT"){ e.stopPropagation(); if(!vgE) return; vgE.rahmen=!vgE.rahmen; b.setAttribute("aria-pressed",String(vgE.rahmen)); const h=document.getElementById("vgdRaHin"); if(h) h.hidden=!vgE.rahmen; return; }
  if(a==="vgRahmen"){ e.stopPropagation(); if(vgE) vgE.rahmen=b.dataset.v==="ja"; b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); if(typeof segInd==="function") segInd(); return; }
  if(a==="vgDring"){ e.stopPropagation(); if(vgE) vgE.dringend=b.dataset.v==="ja"; b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); if(typeof segInd==="function") segInd(); return; }
  e.stopPropagation(); e.preventDefault();
  if(b.closest("#menu")) closeOverlays();
  if(a==="vgNeu") vgDialog(null);
  else if(a==="vgSel"&&v){ if(Date.now()-vgLpZeit<500) return; if(nav.v!=="auftraege"){ vgOpen(v); return; } VG_SEL=VG_SEL===v.id?null:v.id; VG_BEARB=null; VG_NEU=false; render(); }
  else if(a==="vgSelZu"){ VG_SEL=null; VG_BEARB=null; VG_NEU=false; render(); }
  else if(a==="vgBearbZu"){ VG_BEARB=null; VG_NEU=false; render(); }
  else if(a==="vgFussMenu"&&v){ const r=b.getBoundingClientRect(), st=vgStufe(v);   /* Detailfenster unten: seltene Schritte im ⋮-Menü (Max 16.12.2026, Variante B) */
    kontextMenu(r.left,r.top,[...(st<=0?[{t:"Angebot schicken",ic:"doc",fn:()=>vgKlick("vgAngebot",v.id)}]:[]),{t:st===1?"Kunde sagt ab":"Absagen – machen wir nicht",ic:"close",fn:()=>vgKlick("vgAblehnen",v.id)}]); }
  else if(a==="vgKd"&&v&&v.kundeId){ go({v:"kunde",id:v.kundeId,von:{v:"auftraege",sel:v.id}}); }   /* zurück öffnet den Auftrag wieder (Max 17.12.2026) */   /* zurück landet wieder im Auftrag (Max 16.12.2026) */
  else if(a==="vgWeiter"&&v) vgWeiter(v);
  else if(a==="vgPtWoche"){ const d=+b.dataset.v; META.ptWoche=d?(META.ptWoche||0)+d:0; metaSave(); render(); }
  else if(a==="vgPtOffen"){ PT_SEL=PT_SEL===b.dataset.id?null:b.dataset.id; render(); }
  else if(a==="vgPtZelle"){ if(PT_SEL) ptPlanen(PT_SEL,b.dataset.d,b.dataset.mail); else if(b.dataset.id){ VG_SEL=b.dataset.id; render(); } }
  else if(a==="vgAnsicht"){ if(vgAnsicht()!==b.dataset.v){ META.vgAnsicht=b.dataset.v; metaSave(); render(); } }
  else if(a==="vgWer"){ fSet("vg","wer",b.dataset.v); render(); }
  else if(a==="vgDr"){ fSet("vg","dr",fW("vg","dr")==="ja"?"alle":"ja"); render(); }
  else if(a==="vgZurListe"){ if(vgDesk()){ META.vgAnsicht="tabelle"; META.vgK=b.dataset.v; } else { META.vgAnsicht="liste"; META.vgF=b.dataset.v; } metaSave(); render(); }
  else if(a==="vgZust"&&v){ if(!vgDarfZust(v)) return; const m=team().find(x=>String(x.mail).toLowerCase()===String(b.dataset.mail).toLowerCase()); if(!m) return; vgZustSetzen(v,m); render(); }
  else if(a==="vgNotizOk"&&v){ const i=document.getElementById("f_vgNotiz"), t=String(i&&i.value||"").trim(); if(!t) return;
    v.notizen=(v.notizen||[]).concat([{id:uid(),wer:who(),at:Date.now(),text:t}]); saveRec("vorgaenge",v); render();
    setTimeout(()=>{ const n=document.getElementById("f_vgNotiz"); if(n) n.focus(); const vv=document.querySelector(".vp-in"); if(vv) vv.scrollTop=vv.scrollHeight; },0); }
  else if(a==="vgDelFrage"&&v){ if(!vgDarfLoeschen(v)) return; closeOverlays();
    dialog("Vorgang löschen?",`<p>„${esc(vgKunde(v))}“ wird für alle gelöscht. Direkt danach kannst du es noch rückgängig machen.</p>`,
      `<button class="btn-text danger" data-act="vgDel" data-id="${esc(v.id)}">Löschen</button><span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button>`); }
  else if(a==="vgMitT"){ b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")!=="true"); }
  else if(a==="vgMitPlus"){ const i=document.getElementById("f_vgMitNeu"), n=String(i&&i.value||"").trim(); if(!n) return; const w=document.querySelector("#dlg .vg-mit");
    if(![...w.querySelectorAll("[data-act=vgMitT]")].some(x=>(x.dataset.name||x.dataset.v)===n)) w.querySelector(".vg-mitp").insertAdjacentHTML("beforebegin",`<button type="button" class="vg-mitc" data-act="vgMitT" data-v="n:${esc(n)}" data-name="${esc(n)}" aria-pressed="true">${esc(n)}</button>`);
    i.value=""; }
  else if(a==="vgSpeichern") vgSpeichern();
  else if(a==="vgK"){ const k=b.dataset.v; if(nav.v!=="auftraege"){ META.vgK=k; if(!VG_PC.matches) META.vgF=k==="buero"?"buero":"offen"; metaSave(); go({v:"auftraege"}); return; } META.vgK=vgKAkt()===k&&k!=="offen"?"offen":k; metaSave(); render(); }
  else if(a==="vgSort"){ const k=b.dataset.v; fSet("vg","sort",fW("vg","sort")===k?"dringend":k); render(); }
  else if(a==="vgMark"&&v){ if(VG_MARK.has(v.id)) VG_MARK.delete(v.id); else VG_MARK.add(v.id); render(); }
  else if(a==="vgMarkAlle"){ const ids=[...document.querySelectorAll(".vr[data-id]")].map(x=>x.dataset.id), alle=ids.length&&ids.every(i=>VG_MARK.has(i)); ids.forEach(i=>alle?VG_MARK.delete(i):VG_MARK.add(i)); render(); }
  else if(a==="vgMarkWeg"){ VG_MARK.clear(); render(); }
  else if(a==="vgMarkZust"){ const r=b.getBoundingClientRect(), M=vgMarkiert().filter(vgDarfZust);
    kontextMenu(r.left,r.top-8,[...team().filter(m=>m.mail).map(m=>({t:`${m.name} dazunehmen`,ic:"person",fn:()=>{ M.forEach(x=>{ if(!vgZustHat(x,m.mail)) vgZustSetzen(x,m,true); }); toast(`${m.name} ist jetzt bei ${M.length} ${M.length===1?"Auftrag":"Aufträgen"} zuständig`); VG_MARK.clear(); render(); }})),"-",{t:"Niemand mehr zuständig",ic:"close",fn:()=>{ M.forEach(x=>vgZustSetzen(x,null,true)); VG_MARK.clear(); render(); }}]); }
  else if(a==="vgMarkBuero"){ const M=vgMarkiert().filter(x=>!vgZu(x)&&vgStufe(x)===0), t=Date.now(); M.forEach(x=>{ x.s.anfrage={wer:who(),at:t}; saveRec("vorgaenge",x); }); VG_MARK.clear(); render(); toast(`${M.length} ${M.length===1?"Anfrage":"Anfragen"} ans Büro gegeben`); }
  else if(a==="vgMarkDel"){ const M=vgMarkiert().filter(vgDarfLoeschen);
    dialog(`${M.length} ${M.length===1?"Auftrag":"Aufträge"} löschen?`,`<p>${esc(M.map(vgKunde).slice(0,6).join(", "))}${M.length>6?" …":""} – wird für alle gelöscht. Direkt danach kannst du es noch rückgängig machen.</p>`,
      `<button class="btn-text danger" data-act="vgMarkDelOk">Löschen</button><span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button>`); }
  else if(a==="vgMarkDelOk"){ const M=vgMarkiert().filter(vgDarfLoeschen); M.forEach(x=>{ x.deleted=true; saveRec("vorgaenge",x); }); VG_MARK.clear(); closeOverlays(); render();
    toast(`${M.length} gelöscht`,"Rückgängig",()=>{ M.forEach(x=>{ delete x.deleted; saveRec("vorgaenge",x); }); render(); }); }
  else if(a==="vgZustPick"&&v){ if(!vgDarfZust(v)) return; const r=b.getBoundingClientRect();
    kontextMenu(r.left,r.bottom,[...team().filter(m=>m.mail).map(m=>({t:vgZustHat(v,m.mail)?`${m.name} entfernen`:m.name,ic:vgZustHat(v,m.mail)?"close":"person",fn:()=>{ vgZustSetzen(v,m); render(); }})),...(vgZustL(v).length>1?["-",{t:"Niemand",ic:"close",fn:()=>{ vgZustSetzen(v,null); render(); }}]:[])]); }
  else if(a==="vgNrEd"&&v){ if(!istBuero()) return; vgInline(b,`<input class="vt-in" id="vgNrIn" data-id="${esc(v.id)}" value="${esc((v.s.auftrag&&v.s.auftrag.nr)||"")}" placeholder="SCC-Nr." autocomplete="off">`); }
  else if(a==="vgTerminEd"&&v){ if(!istBuero()) return; const t=v.s.termin||{};
    vgInline(b,`<span class="vt-ed2" data-id="${esc(v.id)}"><input class="vt-in" id="vgTdIn" type="date" value="${esc(t.datum||today())}"><input class="vt-in" id="vgTzIn" value="${esc(t.zeit||"")}" placeholder="Uhrzeit" autocomplete="off"></span>`); }
  else if(a==="vgMelden"){ const bb=DB.baustellen.get(b.dataset.id); if(bb) vgMeldenDlg(bb); }
  else if(a==="vgMFoto"){ const f=document.getElementById("vgMFotoIn"); if(f) f.click(); }
  else if(a==="vgMFotoWeg"){ const i=+b.dataset.i, x=VG_MF.splice(i,1)[0]; if(x) URL.revokeObjectURL(x.url); vgMFotosMalen(); }
  else if(a==="vgMeldenOk") vgMeldenOk();
  else if(a==="vgFilter"){ META.vgF=b.dataset.v; metaSave(); render(); }
  else if(a==="vgOpen"&&v) vgOpen(v);
  else if(a==="vgStep"&&v) vgStepDlg(v,b.dataset.k);
  else if(a==="vgEdit"&&v){ closeOverlays(); vgDialog(v); }
  else if(a==="vgAnfrage"&&v) vgSchritt(id,"anfrage");
  else if(a==="vgAuftrag"&&v){ if(!istBuero()){ toast("Den Auftrag erteilt das Büro"); return; }
    dialog("Auftrag erteilen",`<p class="sup" style="margin:0 0 12px">${esc(vgKunde(v))} – ${esc(v.anliegen||"")}</p><div class="fg1">${tf("vgNr","Auftragsnummer aus SCC (optional)","",{form:true,ph:"z. B. 2610-150"})}</div>`,
      `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="vgAuftragOk" data-id="${esc(id)}">Auftrag erteilen</button>`); }
  else if(a==="vgAuftragOk"&&v){ vgSchritt(id,"auftrag",{nr:formVals().vgNr||""}); }
  else if(a==="vgTermin"&&v){ const t=PT_VOR&&PT_VOR.id===v.id?Object.assign({},v.s.termin||{},{datum:PT_VOR.datum},PT_VOR.mail?{mitMails:[PT_VOR.mail],mit:PT_VOR.name}:{}):v.s.termin||{}; PT_VOR=null; const bau=vgBau(v), SS=v.kundeId?standorteVon(v.kundeId):[], kd=v.kundeId&&kundeOf(v.kundeId);
    const ortVor=kd?[kd.strasse,[kd.plz,kd.ort].filter(Boolean).join(" ")].filter(Boolean).join(", "):"";
    const ort=bau?"":SS.length?`${sf("vgOrt","Wo? (Standort der Baustelle)",SS.length===1?SS[0].id:(vgVonBau(v)&&SS.some(x=>x.id===vgVonBau(v).standortId)?vgVonBau(v).standortId:""),[...(SS.length>1?[["","Bitte wählen"]]:[]),...SS.map(x=>[x.id,x.name]),["__neu","Anderer Ort …"]],{form:true})}<div id="vgOrtNeuW" hidden>${tf("vgOrtNeu","Anderer Ort (Adresse)","",{form:true,ph:"Straße, Ort"})}</div>`
      :tf("vgOrtNeu","Wo? (Adresse der Baustelle)",ortVor,{form:true,ph:"Straße, Ort"});
    dialog(v.s.termin?"Termin ändern":"Termin eintragen",`<p class="sup" style="margin:0 0 12px">${esc(vgKunde(v))} – ${esc(v.anliegen||"")}</p><div class="fg1">
      ${tf("vgDatum","Datum",t.datum||today(),{form:true,type:"date"})}<div class="vg-zeiten">${tf("vgZeitE","Von",t.zeit||"",{form:true,ph:"z. B. 14:00"})}${tf("vgZeitB","Bis (optional)",t.bis||"",{form:true,ph:"z. B. 16:30"})}</div>${vgMitWahl(t)}${ort}</div>
      <p class="sup" style="margin:12px 0 0">${bau?`Der Termin wird auch an der Baustelle „${esc(bau.name)}“ geändert.`:"Dazu wird die Baustelle in der Baustellen-App angelegt – mit Termin und Auftragsnummer."}</p>`,
      `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="vgTerminOk" data-id="${esc(id)}">Eintragen</button>`); }
  else if(a==="vgTerminOk"&&v){ const F=formVals(); if(!F.vgDatum){ toast("Bitte ein Datum wählen"); return; }
    if(!vgBau(v)&&F.vgOrt===""&&document.getElementById("f_vgOrt")){ toast("Bitte den Standort wählen"); return; }
    const W=vgMitWerte(); F.vgMit=W.mit; F.vgMitMails=W.mails; const neuBau=!vgBau(v); vgZuBaustelle(v,F); vgSchritt(id,"termin",{datum:F.vgDatum,zeit:F.vgZeitE,bis:F.vgZeitB||"",mit:F.vgMit,mitMails:F.vgMitMails});
    if(neuBau) toast("Termin eingetragen – Baustelle angelegt"); }
  else if(a==="vgAngebot"&&v){ if(!istBuero()) return; vgSchritt(id,"angebot"); }
  else if(a==="vgAbger"&&v){ if(!istBuero()) return; v.s.abgerechnet={wer:who(),at:Date.now()}; saveRec("vorgaenge",v); render(); toast("Als abgerechnet markiert","Rückgängig",()=>{ delete v.s.abgerechnet; saveRec("vorgaenge",v); render(); }); }
  else if(a==="vgAusgef"&&v){ v.s.ausgefuehrt={wer:who(),at:Date.now()}; saveRec("vorgaenge",v); const bau=vgBau(v), alt=bau&&bau.status;
    if(bau){ bau.status="fertig"; saveRec("baustellen",bau); }
    closeOverlays(); render(); toast(bau?"Ausgeführt – Baustelle steht auf „Fertig“":"Als ausgeführt gemeldet","Rückgängig",()=>{ delete v.s.ausgefuehrt; saveRec("vorgaenge",v); if(bau){ bau.status=alt||"aktiv"; saveRec("baustellen",bau); } render(); }); }
  else if(a==="vgZurueck"&&v){ if(!istBuero()) return; vgZurueckFragen(v,b.dataset.k); }
  else if(a==="vgZurueckOk"&&v){ if(!istBuero()) return; vgZurueckTun(v,b.dataset.k); }
  else if(a==="vgAblZurueck"&&v){ if(!istBuero()) return; const alt=v.abgelehnt; delete v.abgelehnt; saveRec("vorgaenge",v); closeOverlays(); render(); toast("Ablehnung zurückgenommen – wartet wieder aufs Büro","Rückgängig",()=>{ v.abgelehnt=alt; saveRec("vorgaenge",v); render(); }); }
  else if(a==="vgWiederAuf"&&v){ delete v.s.ausgefuehrt; delete v.erledigt; saveRec("vorgaenge",v); const bau=vgBau(v); if(bau&&bau.status==="fertig"){ bau.status="aktiv"; saveRec("baustellen",bau); }
    closeOverlays(); render(); toast(bau?"Wieder offen – Baustelle steht wieder auf „Aktiv“":"Wieder offen"); }
  else if(a==="vgAblehnen"&&v){ dialog("Absagen – machen wir nicht",`<div class="fg1">${tf("vgGrund","Grund (optional)","",{form:true,ph:"z. B. machen wir nicht, an Kollegen verwiesen"})}</div>`,
      `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text danger" data-act="vgAblehnenOk" data-id="${esc(id)}">Absagen</button>`); }
  else if(a==="vgAblehnenOk"&&v){ v.abgelehnt={wer:who(),at:Date.now(),grund:formVals().vgGrund||""}; saveRec("vorgaenge",v); closeOverlays(); render(); toast("Abgesagt"); }
  else if(a==="vgDel"&&v){ if(!vgDarfLoeschen(v)) return; v.deleted=true; saveRec("vorgaenge",v); closeOverlays(); render(); toast("Vorgang gelöscht","Rückgängig",()=>{ delete v.deleted; saveRec("vorgaenge",v); render(); }); }
},true);
/* „Wer fährt hin?“ – Mehrfachauswahl aus dem Team, gespeichert als „A, B“ (so steht es auch an der Baustelle) */
function vgMitWahl(t){ t=t&&typeof t==="object"?t:{mit:t||""}; const ist=mitListe(t), T=team(), gew=new Set(ist.filter(x=>x.mail).map(x=>x.mail));
  const chip=(v,name,mail,an,tip)=>`<button type="button" class="vg-mitc" data-act="vgMitT" data-v="${esc(v)}" data-name="${esc(name)}"${tip?` title="${esc(tip)}"`:""} aria-pressed="${an}">${mail?persAv(mail,name):""}${esc(name)}</button>`;
  const fest=T.map(m=>chip(String(m.mail).toLowerCase(),m.name,m.mail,gew.has(String(m.mail).toLowerCase()),persVoll(m.mail,m.name)));
  const frei=ist.filter(x=>!x.mail).map(x=>chip("n:"+x.name,x.name,"",true,x.unklar?"Älterer Eintrag – bitte die richtige Person wählen":""));
  return `<div class="vg-mitw"><span class="vg-mitl">Wer fährt hin? (mehrere möglich)</span><div class="vg-mit">${[...fest,...frei].join("")}
    <span class="vg-mitp">${tf("vgMitNeu","Andere Person","",{form:true,ph:"Name"})}<button type="button" class="vg-mitadd" data-act="vgMitPlus" aria-label="Person hinzufügen">${icon("add")}</button></span></div></div>`; }
/* Auswahl lesen: Namen (wie bisher, für Anzeige/alte Versionen) + E-Mails der Mitarbeiter */
const vgMitWerte=()=>{ const B=[...document.querySelectorAll('#dlg [data-act=vgMitT][aria-pressed="true"]')], n=B.map(x=>x.dataset.name||x.dataset.v), mails=B.map(x=>x.dataset.v).filter(v=>!v.startsWith("n:")), x=String((document.getElementById("f_vgMitNeu")||{}).value||"").trim(); if(x&&!n.includes(x)) n.push(x); return {mit:n.join(", "),mails}; };
/* Baustelle zum Termin anlegen bzw. Termin an der Baustelle nachziehen */
function vgKurz(t,n=48){ t=String(t||"").trim(); if(t.length<=n) return t; const c=t.slice(0,n); return c.slice(0,Math.max(c.lastIndexOf(" "),30)).replace(/[\s,–-]+$/,"")+" …"; }
function vgZuBaustelle(v,F){ const termin={datum:F.vgDatum,zeit:F.vgZeitE||"",bis:F.vgZeitB||"",mit:F.vgMit||"",mitMails:F.vgMitMails||[]}, nr=(v.s.auftrag&&v.s.auftrag.nr)||"", dm=v.demo?{demo:true}:{};
  let b=vgBau(v);
  if(b){ b.termin=termin; if(nr&&!b.auftragsnr) b.auftragsnr=nr; saveRec("baustellen",b); return b; }
  let k=v.kundeId&&kundeOf(v.kundeId);
  if(!k){ k=saveRec("kunden",Object.assign({id:uid(),name:v.kundeName||"Ohne Namen",tel:v.tel||""},dm),true); v.kundeId=k.id; v.kundeName=""; }
  let s=F.vgOrt&&F.vgOrt!=="__neu"?standortOf(F.vgOrt):null;
  if(!s){ const txt=String(F.vgOrtNeu||"").trim(), vonKunde=!txt||txt===[k.strasse,[k.plz,k.ort].filter(Boolean).join(" ")].filter(Boolean).join(", ");
    s=saveRec("standorte",Object.assign({id:uid(),kundeId:k.id,name:txt||"Beim Kunden"},vonKunde?{strasse:k.strasse||"",plz:k.plz||"",ort:k.ort||""}:{},dm),true); }
  b=saveRec("baustellen",Object.assign({id:uid(),kundeId:k.id,standortId:s.id,name:vgKurz(v.anliegen)||"Auftrag",auftragsnr:nr,notiz:v.anliegen||"",status:"aktiv",termin,vorgangId:v.id},dm),true);
  v.baustelleId=b.id; return b; }
/* Kunde gewählt ⇒ Rückrufnummer aus der Kundenakte (nur wenn das Feld leer ist oder noch die vorgeschlagene Nummer enthält) */
/* Kundenauswahl im Vorgang: Treffer direkt unter dem Feld im Fenster (statt schwebender Liste) – mit Ort und Telefon,
   leer = zuletzt bearbeitete Kunden; darunter ein Hinweis, ob es ein bekannter oder ein neuer Kunde ist */
let vgkHl=-1;
const vgkExakt=q=>live("kunden").find(k=>!k.mergedInto&&k.name.toLowerCase()===String(q||"").trim().toLowerCase());
function vgkTreffer(q){ q=String(q||"").trim().toLowerCase(); const K=live("kunden").filter(k=>!k.mergedInto);
  if(!q) return K.sort((a,b)=>(b.updated||b.created||0)-(a.updated||a.created||0)).slice(0,5);
  const H=x=>suPasst(q,x);
  return K.filter(k=>suPasst(q,k.name,k.ort,k.kdnr,k.ansprech)).sort((a,b)=>(a.name.toLowerCase().startsWith(q)?0:1)-(b.name.toLowerCase().startsWith(q)?0:1)||a.name.localeCompare(b.name,"de")).slice(0,6); }
function vgkMalen(offen){ const i=document.getElementById("f_vgKunde"), w=document.getElementById("vgkVl"), h=document.getElementById("vgkHin"); if(!i||!w) return;
  const q=i.value.trim(), ex=vgkExakt(q), L=offen&&!ex?vgkTreffer(q):[];
  const mark=t=>{ const p=q?t.toLowerCase().indexOf(q.toLowerCase()):-1; return p<0?esc(t):esc(t.slice(0,p))+"<b>"+esc(t.slice(p,p+q.length))+"</b>"+esc(t.slice(p+q.length)); };
  w.hidden=!L.length; vgkHl=-1;
  w.innerHTML=(q?"":`<div class="pick-g">Zuletzt</div>`)+L.map(k=>`<button type="button" class="pick-i vgk-i" role="option" data-vgk="${esc(k.id)}">${mark(k.name)}<small>${esc([k.ort,k.tel].filter(Boolean).join(" · ")||"ohne Adresse")}</small></button>`).join("");
  if(h) h.innerHTML=ex?`${icon("firma")}<span>Bestandskunde${ex.ort?` · ${esc(ex.ort)}`:""}</span>`:q&&!L.length?`${icon("add")}<span>Neuer Kunde – wird mit dem Termin angelegt</span>`:"";
  if(h) h.classList.toggle("neu",!ex); }
function vgkNimm(id){ const k=DB.kunden.get(id), i=document.getElementById("f_vgKunde"); if(!k||!i) return; i.value=k.name; vgTelVorschlag(); vgkMalen(false);
  const n=document.getElementById("f_vgTel"); if(n&&!n.value) n.focus(); else { const a=document.getElementById("f_vgAnliegen"); if(a) a.focus(); } vgdAuswerten(); }
document.addEventListener("focusin",e=>{ if(e.target&&e.target.id==="f_vgKunde") vgkMalen(true); });
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="f_vgKunde") vgkMalen(true); });
document.addEventListener("focusout",e=>{ if(e.target&&e.target.id==="f_vgKunde") setTimeout(()=>{ if(document.activeElement!==e.target) vgkMalen(false); },120); });
document.addEventListener("pointerdown",e=>{ if(e.target.closest&&e.target.closest("#vgkVl")) e.preventDefault(); },true);
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-vgk]"); if(!b) return; e.preventDefault(); e.stopPropagation(); vgkNimm(b.dataset.vgk); },true);
document.addEventListener("keydown",e=>{ if(!e.target||e.target.id!=="f_vgKunde") return; const w=document.getElementById("vgkVl"); if(!w||w.hidden) return; const B=[...w.querySelectorAll("[data-vgk]")]; if(!B.length) return;
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); e.stopPropagation(); vgkHl=(vgkHl+(e.key==="ArrowDown"?1:-1)+B.length)%B.length; B.forEach((x,j)=>x.classList.toggle("hl",j===vgkHl)); }
  else if(e.key==="Enter"&&vgkHl>=0){ e.preventDefault(); e.stopPropagation(); vgkNimm(B[vgkHl].dataset.vgk); }
  else if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); vgkMalen(false); } },true);
function vgTelVorschlag(){ const i=document.getElementById("f_vgKunde"), t=document.getElementById("f_vgTel"); if(!i||!t) return;
  const k=live("kunden").find(x=>x.name.toLowerCase()===i.value.trim().toLowerCase());
  if(!t.value.trim()||t.dataset.auto===t.value){ const n=(k&&k.tel)||""; t.value=n; t.dataset.auto=n; } }
["input","change"].forEach(ev=>document.addEventListener(ev,e=>{ if(e.target&&e.target.id==="f_vgKunde") vgTelVorschlag(); }));
document.addEventListener("change",e=>{ if(e.target&&e.target.id==="f_vgOrt"){ const w=document.getElementById("vgOrtNeuW"); if(w) w.hidden=e.target.value!=="__neu"; } });
/* Hinweis auf der Startseite */
function vgStartKarte(){ vgAbgleich(); const L=vgFilter("offen"); if(!L.length) return "";
  const buero=L.filter(v=>vgStufe(v)<=0).length, ohne=L.filter(v=>vgStufe(v)===0).length, alt=L.filter(v=>vgAlter(v)).length;
  return `<button class="vg-start" data-act="nav" data-v="auftraege"><span class="vg-si">${icon("vgTafel")}</span><span class="vg-st"><b>${L.length} ${L.length===1?"offener Vorgang":"offene Vorgänge"}</b>
    <span>${[buero&&`${buero} neu – Büro entscheidet`,alt&&`${alt} liegen länger`].filter(Boolean).join(" · ")||"alles im Fluss"}</span></span>${icon("chev")}</button>`; }

/* Gedrückt halten (iPad) oder Rechtsklick (PC) auf eine Vorgangskarte: kleines Menü – Öffnen, Bearbeiten, Löschen.
   Löschen dürfen Büro/Chef und wer den Vorgang angelegt hat. */
const vgDarfLoeschen=v=>!!v&&(istBuero()||!!(v.createdBy&&String(v.createdBy.mail||"").toLowerCase()===String(ME.mail||"").toLowerCase()));
function vgMenu(v,x,y){ if(!v) return;
  kontextMenu(x,y,[{t:"Öffnen",ic:"chev",kurz:"Enter",fn:()=>vgOpen(v)},{t:"Bearbeiten",ic:"edit",fn:()=>vgDialog(v)},
    ...(vgDarfLoeschen(v)?["-",{t:"Löschen",ic:"del",gefahr:true,fn:()=>{ const b=document.createElement("button"); b.dataset.act="vgDelFrage"; b.dataset.id=v.id; document.body.appendChild(b); b.click(); b.remove(); }}]:[])]); }
let vgLp=null, vgLpZeit=0;
document.addEventListener("pointerdown",e=>{ const k=e.target.closest&&e.target.closest(".vg-l .vk[data-id],.vr[data-id]"); if(!k||e.pointerType==="mouse") return;
  const x=e.clientX, y=e.clientY; clearTimeout(vgLp&&vgLp.t);
  vgLp={x,y,t:setTimeout(()=>{ vgLpZeit=Date.now(); if(navigator.vibrate) try{ navigator.vibrate(10); }catch(_){} vgMenu(DB.vorgaenge.get(k.dataset.id),x,y); },480)}; });
const vgLpStop=()=>{ if(vgLp){ clearTimeout(vgLp.t); vgLp=null; } };
document.addEventListener("pointermove",e=>{ if(vgLp&&Math.hypot(e.clientX-vgLp.x,e.clientY-vgLp.y)>10) vgLpStop(); });
["pointerup","pointercancel","scroll"].forEach(t=>document.addEventListener(t,vgLpStop,true));
/* der Klick beim Loslassen soll weder die Karte öffnen noch das Menü gleich wieder schließen */
document.addEventListener("click",e=>{ if(Date.now()-vgLpZeit<500&&!(e.target.closest&&e.target.closest("#menu,#dlg"))){ e.stopPropagation(); e.preventDefault(); } },true);
document.addEventListener("contextmenu",e=>{ const k=e.target.closest&&e.target.closest(".vk[data-id],.vr[data-id]"); if(!k) return; e.preventDefault(); if(vgZ&&vgZ.an) return;
  if(Date.now()-vgLpZeit<1000||(vgLp&&e.pointerType&&e.pointerType!=="mouse")) return; vgLpStop(); vgMenu(DB.vorgaenge.get(k.dataset.id),e.clientX,e.clientY); });

/* ===== Karten ziehen (Maus sofort, Finger nach kurzem Halten) – Ablegen in der nächsten Spalte = nächster Schritt ===== */
let vgZ=null;
function vgZiehStart(z){ const r=z.el.getBoundingClientRect(), g=z.el.cloneNode(true); g.classList.add("vk-geist"); g.style.width=r.width+"px"; g.style.left=r.left+"px"; g.style.top=r.top+"px";
  document.body.appendChild(g); z.g=g; z.dx=z.x0-r.left; z.dy=z.y0-r.top; z.an=true; z.el.classList.add("zieht"); document.body.classList.add("vg-zieht");
  const v=DB.vorgaenge.get(z.id); document.querySelectorAll(".vs[data-i]").forEach(s=>{ const i=+s.dataset.i; s.classList.toggle("darf",!!v&&vgDarfNach(v,i)); s.classList.toggle("nein",!!v&&i!==Math.max(0,vgStufe(v))&&!vgDarfNach(v,i)); });
  try{ navigator.vibrate&&navigator.vibrate(8); }catch(_){} }
function vgZiehEnde(abbruch){ const z=vgZ; vgZ=null; if(!z) return; clearTimeout(z.t); if(!z.an) return;
  z.g&&z.g.remove(); z.el.classList.remove("zieht"); document.body.classList.remove("vg-zieht"); vgLpZeit=Date.now();
  const ziel=document.querySelector(".vs.ueber"); document.querySelectorAll(".vs").forEach(s=>s.classList.remove("darf","nein","ueber"));
  /* Finger gehalten, aber nicht bewegt ⇒ Menü wie beim Rechtsklick */
  if(!abbruch&&!z.maus&&!z.bewegt){ vgMenu(DB.vorgaenge.get(z.id),z.x0,z.y0); return; }
  if(abbruch||!ziel) return; const v=DB.vorgaenge.get(z.id), ti=+ziel.dataset.i; if(!v) return; const fi=Math.max(0,vgStufe(v)); if(ti===fi) return;
  if(!vgDarfNach(v,ti)){ toast(ti<fi?"Zurücknehmen darf nur das Büro":ti>fi+1?"Bitte Schritt für Schritt – immer in die nächste Spalte":ti===4?"Erledigt melden darf das Büro oder der Zuständige":"Diesen Schritt macht das Büro"); return; }
  if(ti<fi) vgKlick("vgZurueck",v.id,{k:VG_S[ti+1][0]}); else vgWeiter(v); }
document.addEventListener("pointerdown",e=>{ if(e.button>0) return; const el=e.target.closest&&e.target.closest(".vt .vk[data-id]"); if(!el||e.target.closest("button,a")) return;
  vgZ={el,id:el.dataset.id,x0:e.clientX,y0:e.clientY,pid:e.pointerId,maus:e.pointerType==="mouse",an:false};
  if(!vgZ.maus) vgZ.t=setTimeout(()=>{ if(vgZ&&!vgZ.an){ vgZiehStart(vgZ); vgZiehBewege(vgZ.x0,vgZ.y0); } },320); });
function vgZiehBewege(x,y){ const z=vgZ; if(!z||!z.g) return; z.g.style.left=(x-z.dx)+"px"; z.g.style.top=(y-z.dy)+"px";
  z.g.style.visibility="hidden"; const unter=document.elementFromPoint(x,y); z.g.style.visibility="";
  const s=unter&&unter.closest&&unter.closest(".vs[data-i]"); document.querySelectorAll(".vs.ueber").forEach(x=>{ if(x!==s) x.classList.remove("ueber"); }); if(s) s.classList.add("ueber");
  /* am Rand der Tafel waagerecht mitscrollen (iPad hochkant) */
  const t=document.querySelector(".vt"); if(t){ const r=t.getBoundingClientRect(); if(x>r.right-40) t.scrollLeft+=14; else if(x<r.left+40) t.scrollLeft-=14; } }
document.addEventListener("pointermove",e=>{ const z=vgZ; if(!z||e.pointerId!==z.pid) return; const d=Math.hypot(e.clientX-z.x0,e.clientY-z.y0);
  if(!z.an){ if(z.maus&&d>6){ vgZiehStart(z); } else if(!z.maus&&d>10){ clearTimeout(z.t); vgZ=null; return; } else return; }
  if(d>10) z.bewegt=true; e.preventDefault(); vgZiehBewege(e.clientX,e.clientY); },{passive:false});
document.addEventListener("pointerup",e=>{ if(vgZ&&e.pointerId===vgZ.pid) vgZiehEnde(false); });
document.addEventListener("pointercancel",()=>vgZiehEnde(true));
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&vgZ) vgZiehEnde(true);
  else if(e.key==="Escape"&&VG_MARK.size&&!VG_SEL&&nav.v==="auftraege"&&document.getElementById("dlg").hidden&&document.getElementById("menu").hidden){ VG_MARK.clear(); render(); }
  else if(e.key==="Escape"&&(VG_SEL||VG_NEU)&&nav.v==="auftraege"&&document.getElementById("dlg").hidden&&document.getElementById("menu").hidden){ if(VG_NEU) VG_NEU=false; else if(VG_BEARB) VG_BEARB=null; else VG_SEL=null; render(); }
  else if(e.key==="Enter"&&e.target&&e.target.id==="f_vgNotiz"){ e.preventDefault(); vgKlick("vgNotizOk",VG_SEL); } });
/* Finger: Tafel soll beim Ziehen nicht scrollen */
document.addEventListener("touchmove",e=>{ if(vgZ&&vgZ.an) e.preventDefault(); },{passive:false});

/* ===== Baustellen-App: Zusatzwunsch vor Ort direkt ans Büro melden (mit Fotos) und „Meine Aufträge“ ===== */
const vgVonBau=v=>{ const b=v.vonBau&&DB.baustellen&&DB.baustellen.get(v.vonBau); return b&&!b.deleted?b:null; };
const vgZuBau=b=>live("vorgaenge").filter(v=>v.baustelleId===b.id||v.vonBau===b.id).sort((x,y)=>vgAt(y)-vgAt(x));
let VG_MF=[], vgMBau=null;
function vgMeldenDlg(b){ VG_MF.forEach(x=>URL.revokeObjectURL(x.url)); VG_MF=[]; vgMBau=b.id; vgE={id:null,dringend:false};
  const k=kundeOf(b.kundeId);
  dialog("Auftrag melden",`<p class="sup" style="margin:0 0 12px">${esc([k&&k.name,b.name].filter(Boolean).join(" · "))}</p><div class="fg1">
    ${ta("vgAnliegen","Was soll gemacht werden?","",{form:true,ph:"z. B. Kunde möchte zusätzlich eine Außensteckdose an der Terrasse"})}
    <div class="vg-drw"><span>Notdienst</span>${seg("vgDring","nein",[["nein","Nein"],["ja","Ja"]])}</div></div>
    <div class="vg-mf-k"><span>Fotos</span></div><div class="vg-mf" id="vgMF"></div>
    <input type="file" id="vgMFotoIn" accept="image/*" capture="environment" multiple hidden>
    <p class="sup" style="margin:12px 0 0">Geht direkt als Anfrage ans Büro. Das Büro erteilt den Auftrag und plant den Termin.</p>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="vgMeldenOk">Ans Büro melden</button>`);
  vgMFotosMalen(); setTimeout(()=>{ const t=document.getElementById("f_vgAnliegen"); if(t) t.focus(); },60); }
function vgMFotosMalen(){ const w=document.getElementById("vgMF"); if(!w) return;
  w.innerHTML=VG_MF.map((x,i)=>`<span class="vg-mf-b"><img src="${x.url}" alt=""><button type="button" data-act="vgMFotoWeg" data-i="${i}" aria-label="Foto entfernen" title="Foto entfernen">${icon("close")}</button></span>`).join("")
    +(VG_MF.length<8?`<button type="button" class="vg-mf-neu" data-act="vgMFoto" aria-label="Foto aufnehmen" title="Foto aufnehmen">${icon("cam")}</button>`:""); }
document.addEventListener("change",e=>{ if(!e.target||e.target.id!=="vgMFotoIn") return; [...e.target.files].slice(0,8-VG_MF.length).forEach(f=>VG_MF.push({f,url:URL.createObjectURL(f)})); e.target.value=""; vgMFotosMalen(); });
async function vgMeldenOk(){ const F=formVals(), t=String(F.vgAnliegen||"").trim(), b=DB.baustellen.get(vgMBau); if(!b) return;
  if(!t&&!VG_MF.length){ toast("Bitte kurz beschreiben, was gemacht werden soll"); return; }
  const k=kundeOf(b.kundeId), jetzt=Date.now(), dm=b.demo?{demo:true}:{};
  const v=Object.assign({id:uid(),s:{anruf:{wer:who(),at:jetzt,vorOrt:true},anfrage:{wer:who(),at:jetzt}},kundeId:k?k.id:"",kundeName:k?"":b.name,tel:(k&&k.tel)||"",anliegen:t||"Siehe Fotos",dringend:!!(vgE&&vgE.dringend),vonBau:b.id},dm);
  saveRec("vorgaenge",v,true); const L=VG_MF; VG_MF=[]; closeOverlays();
  let n=0; for(const x of L){ if(typeof dateiNeu==="function"&&await dateiNeu("vorgaenge",v.id,x.f,b.demo?{demo:true}:null)) n++; URL.revokeObjectURL(x.url); }
  render(); toast(n?`Ans Büro gemeldet – mit ${n} Foto${n>1?"s":""}`:"Ans Büro gemeldet","Öffnen",()=>vgOpen(v)); }
/* Abschnitt an der Baustelle: zugehörige Aufträge + „melden“ */
function vgBauAbschnitt(b){ const L=vgZuBau(b);
  return `<div class="sec-row"><div class="sec-lbl">Aufträge</div><button class="plus-k" data-act="vgMelden" data-id="${esc(b.id)}" aria-label="Auftrag ans Büro melden" title="Auftrag ans Büro melden">${icon("add")}</button></div>
    ${L.length?`<div class="vg-l">${L.map(v=>vgKarte(v,true)).join("")}</div>`:`<p class="meta">Will der Kunde noch etwas zusätzlich? Mit + direkt ans Büro melden – gern mit Foto.</p>`}`; }
/* „Meine Aufträge“: mir zugewiesen oder ich fahre zum Termin hin – solange nicht erledigt */
function vgMeine(){ return vgAlle().filter(v=>!vgZu(v)&&(vgZustIch(v)||mitIch(v.s&&v.s.termin))); }
function vgMeineKarte(){ const L=vgMeine(); if(!L.length) return "";
  if(typeof kdListeIos==="function"&&kdListeIos()){ const td=x=>x.s&&x.s.termin&&x.s.termin.datum, zt=x=>td(x)?new Date(td(x)+"T12:00").toLocaleDateString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit"}).replace(".,","")+(x.s.termin.zeit?" "+x.s.termin.zeit:""):"";   /* iPhone wie Aufträge am Handy (Max 17.12.2026) */
    return `<div class="vh vg-meine-ios"><p class="vh-k"><span>Meine Aufträge</span><span>${L.length}</span></p><div class="vh-g">${L.slice(0,3).map(x=>vgHZeile(x,zt(x))).join("")}${L.length>3?`<div class="vh-r" data-act="vgAlleMeine" role="button" tabindex="0"><span class="vh-t"><b>Alle meine Aufträge</b></span>${icon("chev")}</div>`:""}</div></div>`; }
  return `<div class="vg-meine"><div class="sec-row" style="margin-top:0"><div class="sec-lbl">Meine Aufträge · ${L.length}</div>${L.length>3?`<button class="btn-text" data-act="vgAlleMeine">Alle</button>`:""}</div>
    <div class="vg-l">${L.slice(0,3).map(v=>vgKarte(v,true)).join("")}</div></div>`; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="vgAlleMeine"]'); if(!b) return; e.stopPropagation();
  META.vgAnsicht="liste"; META.vgF="offen"; META.f=Object.assign({},META.f||{},{"vg.wer":"zust"}); metaSave(); go({v:"auftraege"}); },true);

/* ===== Büro-Tabelle (PC): eine Zeile je Auftrag, eine Spalte je Schritt; Kennzahlen, Sortieren, direkt bearbeiten, mehrere markieren ===== */
Object.assign(IC,{vgTabelle:"M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 20H4v-4h4v4zm0-6H4v-4h4v4zm0-6H4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4z",vgSort:"M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z"});
const VG_MARK=new Set();
VG_PC.addEventListener?.("change",()=>{ if(typeof nav!=="undefined"&&nav.v==="auftraege") render(); });
const vgSchrittAt=v=>{ const i=vgStufe(v); return i<0?vgAt(v):((v.s[VG_S[i][0]]||{}).at||vgAt(v)); };
/* Kalenderwoche Mo–So */
function vgWocheGrenzen(){ const d=new Date(); d.setHours(12,0,0,0); const mo=new Date(d-((d.getDay()+6)%7)*864e5), so=new Date(+mo+6*864e5), f=x=>x.toISOString().slice(0,10); return [f(mo),f(so)]; }
const vgWoche=v=>{ const d=v.s&&v.s.termin&&v.s.termin.datum; if(!d||vgZu(v)) return false; const [a,b]=vgWocheGrenzen(); return d>=a&&d<=b; };
const VG_K=[["offen","Offen"],["buero","Neu"],["haengt","Stocken"],["woche","Diese Woche geplant"]];
const vgKAkt=()=>["erledigt","abgelehnt"].includes(META.vgK)?META.vgK:"offen";   /* Kennzahlen-Kacheln entfallen (Max 12.12.2026) */
function vgKListe(k){ const L=vgAlle();
  return k==="buero"?L.filter(v=>!vgZu(v)&&vgStufe(v)<=0):k==="haengt"?L.filter(v=>!vgZu(v)&&vgAlter(v)):k==="woche"?L.filter(vgWoche)
    :k==="erledigt"?L.filter(v=>!!((v.s&&v.s.ausgefuehrt)||v.erledigt)&&!v.abgelehnt):k==="abgelehnt"?L.filter(v=>!!v.abgelehnt):L.filter(v=>!vgZu(v)); }
function vgKennzahlen(){ const k=vgKAkt();
  return `<div class="vkz">${VG_K.map(([id,t])=>{ const n=vgKListe(id).length;
    return `<button class="vkz-k${id==="haengt"&&n?" warn":""}" data-act="vgK" data-v="${id}" aria-pressed="${k===id}"><b>${n}</b><span>${esc(t)}</span></button>`; }).join("")}</div>`; }
const vgKurzDat=t=>t?new Date(t).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"}):"";
function vgTZelle(v,i){ const k=VG_S[i][0], s=v.s&&v.s[k], st=vgStufe(v), id=esc(v.id), bu=istBuero(), wer=x=>esc(vgVorn(x&&x.wer&&x.wer.name)||"–");
  if(s){ let l1=esc(vgZeit(s.at)), l2=wer(s)+(k==="anruf"&&s.vorOrt?" · vor Ort":"");
    if(k==="auftrag"){ l1=s.nr?(bu?`<button class="vt-ed" data-act="vgNrEd" data-id="${id}" title="SCC-Nr. ändern">SCC ${esc(s.nr)}</button>`:`SCC ${esc(s.nr)}`):(bu?`<button class="vt-ed leer" data-act="vgNrEd" data-id="${id}">+ SCC-Nr.</button>`:"ohne SCC-Nr."); l2=`${wer(s)} · ${esc(vgKurzDat(s.at))}`; }
    if(k==="termin"){ const d=s.datum?new Date(s.datum+"T12:00").toLocaleDateString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit"}):"ohne Datum";
      l1=bu&&!vgZu(v)?`<button class="vt-ed" data-act="vgTerminEd" data-id="${id}" title="Termin ändern">${d}</button>`:d; l2=[s.zeit?esc(s.zeit):"",s.mit?mitHtml(s):""].filter(Boolean).join(" · ")||wer(s); }
    return `<div class="vt-z ok s${i}"><span class="vt-1">${l1}</span><span class="vt-2">${l2}</span></div>`; }
  if(v.abgelehnt&&i===(st<=1?2:st+1)) return `<div class="vt-z bad"><span class="vt-1">Abgesagt</span><span class="vt-2">${esc(vgVorn(v.abgelehnt.wer&&v.abgelehnt.wer.name)||"")}${v.abgelehnt.grund?` · ${esc(v.abgelehnt.grund)}`:""}</span></div>`;
  if(i===1&&st<=0&&!vgZu(v)&&istBuero()) return `<button class="vt-z next" data-act="vgAngebot" data-id="${id}" title="Angebot ist raus – wartet auf den Kunden">${icon("add")}<span>Angebot</span></button>`;
  if(i===vgNextI(v)&&(!vgZu(v)||i===5)) return vgDarfNach(v,i)?`<button class="vt-z next" data-act="vgWeiter" data-id="${id}" title="${esc(VG_NEXT_T[Math.max(0,st)])}">${icon("add")}<span>${esc({2:"Beauftragen",3:"Termin",4:"Erledigt",5:"Abgerechnet"}[i])}</span></button>`
    :i===5?`<div class="vt-z leer"></div>`:`<div class="vt-z warte"><span class="vt-1">${st<=1?"Wartet aufs Büro":st===2?"Plant das Büro":"Beim Büro"}</span></div>`;
  return `<div class="vt-z leer"></div>`; }
function vgTZeile(v){ const a=vgAlter(v), ZL=vgZustL(v), z=ZL[0], m=VG_MARK.has(v.id), id=esc(v.id), tel=v.tel;
  return `<div class="vr${v.dringend?" dr":""}${VG_SEL===v.id?" an":""}${m?" mark":""}${v.abgelehnt?" abgl":""}" data-act="vgSel" data-id="${id}" role="button" tabindex="0">
    <button class="vr-m" data-act="vgMark" data-id="${id}" role="checkbox" aria-checked="${m}" aria-label="Markieren"><i></i></button>
    <div class="vr-k"><span class="vr-n"><b>${esc(vgKunde(v))}</b>${v.dringend?`<span class="vk-dr">Notdienst</span>`:""}</span>${v.anliegen?`<span class="vr-a">${esc(v.anliegen)}</span>`:""}${tel?`<span class="vr-t">${icon("phone")}${esc(tel)}</span>`:""}</div>
    ${VG_T.map((t,i)=>vgTZelle(v,i)).join("")}
    <div class="vr-z">${vgDarfZust(v)?`<button class="vr-zb${z?"":" leer"}" data-act="vgZustPick" data-id="${id}" title="Zuständig ändern">`:`<span class="vr-zb${z?"":" leer"}">`}${z?`<span class="vk-p${vgIstIch(z)?" ich":""}">${esc(initials(z.name||"?"))}</span><span class="vr-zn" title="${esc(vgZustNamen(v).join(", "))}">${esc(ZL.length>1?`${z.name||""} +${ZL.length-1}`:(z.name||""))}</span>`:`<span class="vr-zn">${vgDarfZust(v)?"Zuweisen":"–"}</span>`}${vgDarfZust(v)?"</button>":"</span>"}</div>
    <div class="vr-s">${a?`<span class="vr-alt ${a.kl}">${esc(a.txt.replace(/^seit /,"").replace(/Tagen$/,"Tage"))}</span>`:`<span class="vr-ok">${esc(vgSeitKurz(vgSchrittAt(v)))}</span>`}</div></div>`; }
function vgSeitKurz(t){ const h=(Date.now()-t)/36e5; return h<1?"gerade":h<24?`${Math.floor(h)} Std.`:`${Math.floor(h/24)} Tag${Math.floor(h/24)>1?"e":""}`; }
function vgTabelle(L){ const so=fW("vg","sort"), sk=(k,t,cls)=>`<button class="vr-h${so===k?" an":""}${cls?" "+cls:""}" data-act="vgSort" data-v="${k}" title="Sortieren">${t}${so===k?icon("vgSort"):""}</button>`;
  const ids=L.map(v=>v.id), alle=ids.length&&ids.every(i=>VG_MARK.has(i)), teil=!alle&&ids.some(i=>VG_MARK.has(i));
  const kopf=`<div class="vr-kopf"><button class="vr-m" data-act="vgMarkAlle" role="checkbox" aria-checked="${alle?"true":teil?"mixed":"false"}" aria-label="Alle markieren"><i></i></button>
    ${sk("az","Kunde")}${VG_T.map((t,i)=>i===0?sk("neu",`<i class="vr-d s0"></i>${t}`):i===3?sk("termin",`<i class="vr-d s3"></i>${t}`):`<span class="vr-h"><i class="vr-d s${i}"></i>${t}</span>`).join("")}${sk("zust","Zuständig","zu")}${sk("seit","Seit","re")}</div>`;
  if(!L.length) return `<div class="vr-tab">${kopf}</div><p class="meta" style="margin:16px 4px">${query?`Nichts gefunden für „${esc(query)}“.`:"Keine Aufträge in dieser Auswahl."}</p>`;
  return `<div class="vr-tab${VG_MARK.size?" markiert":""}">${kopf}${L.map(vgTZeile).join("")}</div>`; }
const vgMarkiert=()=>[...VG_MARK].map(i=>DB.vorgaenge.get(i)).filter(v=>v&&!v.deleted);
function vgMarkAufraeumen(){ [...VG_MARK].forEach(i=>{ const v=DB.vorgaenge.get(i); if(!v||v.deleted) VG_MARK.delete(i); }); }
function vgLeiste(){ const M=vgMarkiert(); if(!M.length) return "";
  const nz=M.filter(vgDarfZust).length, nb=M.filter(x=>!vgZu(x)&&vgStufe(x)===0).length, nd=M.filter(vgDarfLoeschen).length;
  return `<div class="vg-bar" role="toolbar" aria-label="Markierte Aufträge"><button class="vg-bar-x" data-act="vgMarkWeg" aria-label="Markierung aufheben" title="Markierung aufheben">${icon("close")}</button><b>${M.length} markiert</b><span class="vg-bar-sp"></span>
    ${nz?`<button class="vg-bar-b" data-act="vgMarkZust">${icon("person")}<span>Zuweisen</span></button>`:""}${nb?`<button class="vg-bar-b" data-act="vgMarkBuero">${icon("send")}<span>Ans Büro geben${nb<M.length?` (${nb})`:""}</span></button>`:""}
    ${nd?`<button class="vg-bar-b gefahr" data-act="vgMarkDel">${icon("del")}<span>Löschen${nd<M.length?` (${nd})`:""}</span></button>`:""}</div>`; }
/* m = null: niemand mehr zuständig; sonst Person dazunehmen bzw. – wenn schon dabei – herausnehmen */
function vgZustSetzen(v,m,still){ if(!vgDarfZust(v)) return; let L=vgZustL(v).slice(), weg=false;
  if(!m) L=[]; else if(vgZustHat(v,m.mail)){ L=L.filter(p=>String(p.mail||"").toLowerCase()!==String(m.mail).toLowerCase()); weg=true; } else L.push({mail:m.mail,name:m.name,at:Date.now(),von:who()});
  vgZustSchreiben(v,L);
  if(!still) toast(!m?"Zuständigkeit entfernt":weg?`${vgIstIch(m)?"Du bist":m.name+" ist"} nicht mehr zuständig`:vgIstIch(m)?"Du bist jetzt zuständig":`${m.name} ist jetzt zuständig – bekommt eine Benachrichtigung`); }
/* direkt in der Zelle bearbeiten: Enter speichert, Esc bricht ab, Klick daneben speichert */
let vgInl=null;
function vgInline(b,html){ if(vgInl) return; const w=document.createElement("span"); w.className="vt-inl"; w.innerHTML=html; b.replaceWith(w); vgInl={w}; const i=w.querySelector("input"); i.focus(); if(i.select&&i.type!=="date") i.select();
  w.addEventListener("click",e=>e.stopPropagation());
  w.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); vgInlineFertig(true); } else if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); vgInlineFertig(false); } });
  w.addEventListener("focusout",e=>{ if(!w.contains(e.relatedTarget)) setTimeout(()=>{ if(vgInl&&vgInl.w===w&&!w.contains(document.activeElement)) vgInlineFertig(true); },0); }); }
function vgInlineFertig(ok){ const z=vgInl; vgInl=null; if(!z) return;
  if(ok){ const nr=z.w.querySelector("#vgNrIn"), td=z.w.querySelector("#vgTdIn");
    if(nr){ const v=DB.vorgaenge.get(nr.dataset.id), x=nr.value.trim(); if(v&&v.s.auftrag&&(v.s.auftrag.nr||"")!==x){ v.s.auftrag.nr=x; const b=vgBau(v); if(b&&x){ b.auftragsnr=x; saveRec("baustellen",b); } saveRec("vorgaenge",v); toast(x?"SCC-Nr. gespeichert":"SCC-Nr. entfernt"); } }
    if(td){ const v=DB.vorgaenge.get(td.parentElement.dataset.id), d=td.value, zt=z.w.querySelector("#vgTzIn").value.trim();
      if(v&&v.s.termin&&d&&(d!==v.s.termin.datum||zt!==(v.s.termin.zeit||""))){ v.s.termin.datum=d; v.s.termin.zeit=zt; const b=vgBau(v); if(b){ b.termin=Object.assign({},b.termin||{},{datum:d,zeit:zt}); saveRec("baustellen",b); } saveRec("vorgaenge",v); toast("Termin geändert"); } } }
  render(); }

/* ===== Rahmenauftrag: Meldungen =====
   Großkunden (z. B. Merten) haben einen Jahres-Rahmenauftrag; darunter kommen laufend kleine Meldungen
   („Bauteil C, Notbeleuchtung flackert“), oft über einen Dienstleister. Jede Meldung ist ein eigener Datensatz
   in „vorgaenge“ (typ:"meldung", rahmenId) – so kann jeder gleichzeitig Meldungen anlegen, ohne sich zu überschreiben.
   Melder (Dienstleister, Hausmeister …) stehen am Kunden (kunde.melder) und werden beim Erfassen nur angetippt.
   Status: offen · erledigt · ohne (kein Befund – vor Ort funktionierte alles) · spaeter. */
const ML_ST=[["offen","Offen"],["erledigt","Erledigt"],["ohne","Kein Befund"],["spaeter","Später"]];
const mlAlle=rid=>live("vorgaenge").filter(m=>m.typ==="meldung"&&m.rahmenId===rid).sort((a,b)=>(b.gemeldet||b.created||0)-(a.gemeldet||a.created||0));
const mlOffen=rid=>mlAlle(rid).filter(m=>(m.status||"offen")==="offen"||m.status==="spaeter");
const mlOrt=m=>[m.bauteil,m.ebene,m.raum].map(x=>String(x||"").trim()).filter(Boolean).join(" · ");
const mlMelder=(k,id)=>k&&Array.isArray(k.melder)?k.melder.find(x=>x.id===id):null;
const mlStT=st=>(ML_ST.find(x=>x[0]===(st||"offen"))||ML_ST[0])[1];
let ML_ALLE=false, mlE=null;
function mlAbschnitt(v){ const A=mlAlle(v.id), O=A.filter(m=>(m.status||"offen")==="offen"), S=A.filter(m=>m.status==="spaeter"), Z=A.filter(m=>m.status==="erledigt"||m.status==="ohne"), k=v.kundeId&&kundeOf(v.kundeId);
  const n=x=>A.filter(m=>(m.status||"offen")===x).length;
  const zeile=m=>mlZeile(m);
  const zu=ML_ALLE?Z:Z.slice(0,5);
  return `<div class="vp-ab ml-ab"><div class="sec-row" style="margin:0"><div class="vp-l">Meldungen · ${[`${n("offen")} offen`,n("spaeter")&&`${n("spaeter")} später`,n("erledigt")&&`${n("erledigt")} erledigt`,n("ohne")&&`${n("ohne")} ohne Befund`].filter(Boolean).join(" · ")}</div>
      <span class="ab-btns"><button class="ab-ic" data-act="vgMlNeu" data-id="${esc(v.id)}" aria-label="Meldung erfassen" title="Meldung erfassen">${icon("add")}</button></span></div>
    ${[...O,...S].map(zeile).join("")||`<p class="ml-leer">Keine offenen Meldungen.</p>`}
    ${Z.length?`<div class="ml-zl">Abgeschlossen</div>${zu.map(zeile).join("")}${Z.length>5?`<button class="btn-text ml-mehr" data-act="vgMlMehr">${ML_ALLE?"Weniger anzeigen":`Alle ${Z.length} anzeigen`}</button>`:""}`:""}</div>`; }
const mlFertig=m=>m.status==="erledigt"||m.status==="ohne";
const mlAnf=m=>DB.anforderungen?[...DB.anforderungen.values()].find(a=>a.meldungId===m.id&&!a.deleted):null;
function mlZeile(m,neu){ const st=m.status||"offen", k=m.kundeId&&kundeOf(m.kundeId), mel=mlMelder(k,m.melderId), fertig=mlFertig(m), a=!fertig&&mlAnf(m);
  const unter=fertig?[mlStT(st),m.fertig&&m.fertig.wer&&m.fertig.wer.name,m.fertig&&vgZeit(m.fertig.at)].filter(Boolean).join(" · "):[mel?`von ${mel.name}${mel.firma?` (${mel.firma})`:""}`:m.melderName?`von ${m.melderName}`:"",vgZeit(m.gemeldet||m.created),st==="spaeter"?"später":""].filter(Boolean).join(" · ");
  const mitL=!fertig&&m.mitLager&&String(m.mitbringen||"").trim();
  const tun=!fertig&&(m.todo||a||mitL)?`<span class="ml-tun">${m.todo?`<em>Zu tun:</em> ${esc(m.todo)}`:""}${a?`${m.todo?" · ":""}<em>Mitbringen:</em> ${esc(anfPosText(a))} (${esc((ANF_TXT[a.status]||"angefordert").toLowerCase())})`:""}${mitL?`${m.todo?" · ":""}<em>Aus dem Lager mitbringen:</em> ${esc(String(m.mitbringen).trim().split(/\n+/).join(", "))}`:""}</span>`:"";
  const an=m.anlageId&&DB.anlagen&&DB.anlagen.get(m.anlageId), anT=an&&!an.deleted?`Maschine ${mlMLabel(an)}`:m.anlageText?`Maschine ${m.anlageText}`:"";
  return `<button class="ml-z ${st}${m.dringend&&!fertig?" dr":""}${neu?" neu":""}" data-act="vgMlAuf" data-id="${esc(m.id)}"><i class="ml-p"></i><span class="ml-t"><b>${esc([mlOrt(m),anT].filter(Boolean).join(" · ")||"Ohne Ort")}</b><span>${esc(m.text||"")}</span>${tun}<small>${esc(unter)}</small></span>${vgZustAv(m)}${icon("chev")}</button>`; }
/* „2 Stück LED-Modul“, „3 m NYM“, „LED-Modul“ → {t,q,u} (Ersatz, wenn das Material-Modul der Baustellen-App fehlt) */
function mlPos(z){ z=String(z||"").replace(/^[\s\-–•*]+/,"").trim(); const m=/^(\d+(?:[.,]\d+)?)\s*(x|×|stk\.?|stück|m|meter|pck\.?|packung(?:en)?|rolle(?:n)?|satz|paar)?\.?\s+(.+)$/i.exec(z);
  if(!m) return {t:z,q:1,u:"Stück"}; const u=String(m[2]||"").toLowerCase(), U=/^(m|meter)$/.test(u)?"m":/^p(ck|ackung)/.test(u)?"Packung":/^rolle/.test(u)?"Rolle":u==="satz"?"Satz":u==="paar"?"Paar":"Stück";
  return {t:m[3].trim(),q:parseFloat(m[1].replace(",","."))||1,u:U}; }
/* „Mitbringen“ wird eine Materialanforderung – erscheint beim Büro unter Material (angefordert → bestellt → da) */
function mlAnfSync(m){ if(!DB.anforderungen||(typeof fnAn==="function"&&!fnAn("materialanf"))) return; const txt=m.mitLager?"":String(m.mitbringen||"").trim(); /* aus dem Lager: keine Anforderung */
  const pos=!txt?[]:(typeof matAusText==="function"?matAusText(txt):txt.split(/\n+/).map(mlPos)).filter(x=>String(x.t||"").trim()).map(x=>({t:String(x.t).trim(),q:x.q,u:x.u}));
  const a=mlAnf(m);
  if(a){ if(a.status!=="angefordert"||JSON.stringify(a.pos)===JSON.stringify(pos)) return; if(!pos.length) a.deleted=true; a.pos=pos; saveRec("anforderungen",a); return; }
  if(pos.length) saveRec("anforderungen",{id:uid(),baustelleId:"",meldungId:m.id,pos,notiz:"",status:"angefordert",statusAm:Date.now(),statusVon:who()},true); }
/* Gebäude/Bauteile und Ebenen aus den Stammdaten (am Kunden = ein Werk, an Standorten = mehrere Liegenschaften) */
/* Quelle: das gemeinsame Gebäudemodell (Seite „Anlagen“ / E-Check), sonst die früheren Textfelder am Kunden/Standort */
function mlOrte(k){ if(!k) return []; const O=[], gid=o=>"g-"+String(o).replace(/[^A-Za-z0-9_-]/g,"_"), rang=n=>typeof anRang==="function"?anRang(n):0;
  const von=(ortId,r)=>{ const g=DB.gebaeude&&DB.gebaeude.get(gid(ortId)); if(g&&!g.deleted&&((g.bauteile||[]).length||(g.etagen||[]).length>1||((g.etagen||[])[0]&&g.etagen[0].id!=="eg")))
      return {b:(g.bauteile||[]).map(x=>x.name),e:[...new Set([...(g.etagen||[])].sort((a,c)=>rang(a.name)-rang(c.name)).map(x=>x.name))]};   /* mehrere Bauteile mit „EG“ ⇒ nur einmal */
    const b=typeof kdListe==="function"?kdListe(r.bauteile):[], e=typeof kdListe==="function"?kdListe(r.ebenen):[]; return b.length||e.length?{b,e}:null; };
  const h=von("k:"+k.id,k); if(h) O.push({id:"",name:"Hauptadresse",...h});
  (typeof standorteVon==="function"?standorteVon(k.id):[]).forEach(x=>{ const s=von(x.id,x); if(s) O.push({id:x.id,name:x.name||"Standort",...s}); }); return O; }
/* Maschinen des Kunden für die Meldung (Nummer · Bezeichnung) */
/* Gleiche Nummer an zwei Standorten (M-17.1 in Rommelsdorf und Elsenroth) ⇒ Standort steht im Namen und die Auswahl gilt je Standort */
const mlMehrOrte=kid=>typeof standorteVon==="function"&&standorteVon(kid).length>0;
const mlOrtName=(kid,ortId)=>{ if(!ortId||ortId==="k:"+kid) return mlMehrOrte(kid)?"Hauptadresse":""; const s=DB.standorte&&DB.standorte.get(ortId); return s?s.name||"Standort":""; };
const mlMaschinen=(kid,ortId)=>DB.anlagen?[...DB.anlagen.values()].filter(a=>!a.deleted&&a.kundeId===kid&&(ortId===undefined||a.ortId===ortId)):[];
const mlMLabel=a=>{ const t=[a.nr,a.bez].filter(Boolean).join(" · "), o=mlMehrOrte(a.kundeId)?mlOrtName(a.kundeId,a.ortId):""; return o?`${t} (${o})`:t; };
const mlMOrt=kid=>mlE&&mlE.orte&&mlE.orte.length?(mlE.standortId||"k:"+kid):undefined;
function mlOrtChips(init){ if(!mlE) return ""; const o=(mlE.orte||[]).find(x=>x.id===mlE.standortId);
  if(!o) return (mlE.orte||[]).length||!istBuero()?"":`<p class="sup ml-tipp">Tipp: Gebäude/Bauteile und Ebenen einmal am Kunden eintragen (Bearbeiten) – dann hier nur noch antippen.</p>`;
  const d=!init&&document.getElementById("dlg"), wert=id=>{ const f=d&&d.querySelector("#"+id); return f?f.value.trim():(id==="f_mlBt"?mlE.bauteil:mlE.ebene)||""; };
  const reihe=(l,L,id)=>L.length?`<div class="ml-oc"><span>${l}</span><div class="chips">${L.map(x=>`<button type="button" class="chip" data-act="vgMlOc" data-f="${id}" data-v="${esc(x)}" aria-pressed="${wert(id)===x}">${esc(x)}</button>`).join("")}</div></div>`:"";
  return reihe("Bauteil",o.b,"f_mlBt")+reihe("Ebene",o.e,"f_mlEb"); }
/* Vorschläge für Bauteil/Ebene/Raum aus früheren Meldungen desselben Kunden */
function mlVorschl(kid,f){ const s=new Set(); live("vorgaenge").filter(m=>m.typ==="meldung"&&m.kundeId===kid).forEach(m=>{ const x=String(m[f]||"").trim(); if(x) s.add(x); }); return [...s].sort((a,b)=>a.localeCompare(b,"de",{numeric:true})); }
const mlDl=(id,L)=>`<datalist id="${id}">${L.map(x=>`<option value="${esc(x)}">`).join("")}</datalist>`;
const mlDtLokal=t=>{ const d=new Date(t||Date.now()); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,16); };
function mlDialog(r,m){ const k=r.kundeId&&kundeOf(r.kundeId), M=(k&&Array.isArray(k.melder)?k.melder:[]);
  mlE=m?JSON.parse(JSON.stringify(m)):{id:null,rahmenId:r.id,kundeId:r.kundeId||"",status:"offen",melderId:(M.find(x=>x.id===(mlAlle(r.id)[0]||{}).melderId)||{}).id||""};
  mlE.neuMelder=false; mlE.orte=mlOrte(k); if(mlE.standortId===undefined||!mlE.orte.some(o=>o.id===mlE.standortId)) mlE.standortId=(mlE.orte[0]||{}).id||""; mlE.zustSel=m?vgZustL(m).map(p=>String(p.mail||"").toLowerCase()):[];
  const darfZ=mail=>istBuero()||String(mail).toLowerCase()===String(ME.mail||"").toLowerCase();
  const zChips=`<div class="chips ml-zust">${team().filter(x=>x.mail&&x.status!=="weg").map(x=>`<button type="button" class="chip" data-act="vgMlZu" data-mail="${esc(String(x.mail).toLowerCase())}" aria-pressed="${mlE.zustSel.includes(String(x.mail).toLowerCase())}"${darfZ(x.mail)?"":" disabled"}>${esc(x.name)}</button>`).join("")}</div>`;
  const chips=`<div class="chips ml-mel">${M.map(x=>`<button type="button" class="chip" data-act="vgMlMel" data-v="${esc(x.id)}" aria-pressed="${mlE.melderId===x.id}">${esc(x.name)}${x.firma?` · ${esc(x.firma)}`:""}</button>`).join("")}<button type="button" class="chip" data-act="vgMlMel" data-v="_neu">${icon("add")}Neuer Melder</button></div>`;
  const fertig=!!m;
  dialog(m?"Meldung":"Neue Meldung",`<div class="fg1 ml-dlg">
    <div class="lbl" style="margin:0 4px 6px">Gemeldet von</div>${chips}
    <div id="mlNeuMel" class="fg1" hidden>${tf("mlMN","Name",m?"":"",{form:true,ph:"z. B. Herr Becker"})}${tf("mlMF","Firma / Rolle",m?"":"",{form:true,ph:"z. B. Stewe – Dienstleister"})}${tf("mlMT","Telefon (optional)","",{form:true,im:"tel"})}</div>
    ${mlE.orte.length>1?`<div class="lbl" style="margin:4px 4px 6px">Standort</div><div class="chips ml-so">${mlE.orte.map(o=>`<button type="button" class="chip" data-act="vgMlSo" data-v="${esc(o.id)}" aria-pressed="${o.id===mlE.standortId}">${esc(o.name)}</button>`).join("")}</div>`:""}
    <div class="row3">${tf("mlBt","Bauteil",mlE.bauteil||"",{form:true,list:"dl-mlbt",ph:"z. B. C"})}${tf("mlEb","Ebene",mlE.ebene||"",{form:true,list:"dl-mleb",ph:"z. B. EG"})}${tf("mlRm","Raum / Bereich",mlE.raum||"",{form:true,list:"dl-mlrm",ph:"z. B. WC"})}</div>
    <div id="mlOrtChips">${mlOrtChips(true)}</div>
    ${mlMaschinen(r.kundeId).length?tf("mlAn","Maschine / Anlage (optional)",(()=>{ const x=mlE.anlageId&&DB.anlagen.get(mlE.anlageId); return x?mlMLabel(x):""; })(),{form:true,list:"dl-mlan",ph:"Nummer oder Bezeichnung"})+mlDl("dl-mlan",mlMaschinen(r.kundeId,mlMOrt(r.kundeId)).map(mlMLabel)):""}
    ${ta("mlTx","Was ist gemeldet?",mlE.text||"",{form:true,ph:"z. B. Notbeleuchtung flackert"})}
    ${tf("mlAm","Gemeldet am",mlDtLokal(mlE.gemeldet),{form:true,type:"datetime-local"})}<div class="vg-drw"><span>Dringend</span>${seg("vgMlDr",mlE.dringend?"ja":"nein",[["nein","Nein"],["ja","Ja"]])}</div>
    <div class="lbl" style="margin:12px 4px 6px">Zuständig${istBuero()?"":" (du kannst dich selbst eintragen)"}</div>${zChips}
    ${ta("mlTd","Noch zu tun (optional)",mlE.todo||"",{form:true,ph:"z. B. EVG ausbauen, LED-Ersatzmodul einsetzen"})}
    ${ta("mlMb","Mitbringen (eine Zeile pro Teil, optional)",mlE.mitbringen||"",{form:true,ph:"z. B. 1 Stück LED-Ersatzmodul 1500 mm"})}
    <div class="vg-drw"><span>Woher</span>${seg("vgMlLg",mlE.mitLager?"lager":"bestellen",[["bestellen","Beim Büro anfordern"],["lager","Aus dem Lager"]])}</div>
    ${fertig?`<div class="lbl" style="margin:12px 4px 6px">Ergebnis</div>${seg("vgMlSt",mlE.status||"offen",ML_ST)}
      ${ta("mlNo","Was wurde gemacht? (Notiz)",mlE.notiz||"",{form:true,ph:"z. B. Akku der Notleuchte getauscht"})}
      <div class="row2">${tf("mlZt","Arbeitszeit (Std.)",mlE.zeit!=null?String(mlE.zeit).replace(".",","):"",{form:true,im:"decimal",ph:"z. B. 0,5"})}<span></span></div>
      ${ta("mlMa","Material (eine Zeile pro Teil)",mlE.material||"",{form:true,ph:"z. B. 1 Stück Akku Notleuchte"})}
      <div class="ml-foto"><span>${(typeof dateienVon==="function"?dateienVon("vorgaenge",m.id).length:0)||"Keine"} Fotos</span><button type="button" class="btn-tonal" data-act="ablageFoto" data-kind="vorgaenge" data-id="${esc(m.id)}">${icon("cam")}Foto</button></div>`:""}
    ${mlDl("dl-mlbt",mlVorschl(r.kundeId,"bauteil"))}${mlDl("dl-mleb",mlVorschl(r.kundeId,"ebene"))}${mlDl("dl-mlrm",mlVorschl(r.kundeId,"raum"))}</div>`,
    `${m&&(istBuero()||(m.createdBy&&m.createdBy.mail===ME.mail))?`<button class="btn-text danger" data-act="vgMlDel" data-id="${esc(m.id)}">Löschen</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="vgMlOk">${m?"Speichern":"Erfassen"}</button>`); }
function mlSpeichern(){ const F=formVals(), r=DB.vorgaenge.get(mlE.rahmenId); if(!r) return;
  if(!F.mlTx&&!F.mlBt&&!F.mlRm){ toast("Bitte Ort oder Meldung eintragen"); return; }
  const k=r.kundeId&&kundeOf(r.kundeId);
  if(mlE.neuMelder){ if(!F.mlMN){ toast("Bitte den Namen des Melders eintragen"); return; }
    if(k){ const x={id:uid(),name:F.mlMN,firma:F.mlMF||"",tel:F.mlMT||""}; k.melder=[...(Array.isArray(k.melder)?k.melder:[]),x]; saveRec("kunden",k); mlE.melderId=x.id; mlE.melderName=""; }
    else { mlE.melderId=""; mlE.melderName=[F.mlMN,F.mlMF].filter(Boolean).join(", "); } }
  const neu=!mlE.id, m=neu?{id:uid(),typ:"meldung",rahmenId:r.id,kundeId:r.kundeId||""}:DB.vorgaenge.get(mlE.id); if(!m) return;
  const vorher=m.status||"offen";
  if(mlE.orte&&mlE.orte.length) m.standortId=mlE.standortId||""; 
  if(F.mlAn!==undefined){ const q=String(F.mlAn||"").trim().toLowerCase(), L=mlMaschinen(r.kundeId), Lo=mlMaschinen(r.kundeId,mlMOrt(r.kundeId));
    /* erst exakt (mit Standort im Namen), sonst Nummer/Name nur am gewählten Standort – und nur, wenn eindeutig */
    let x=q&&L.find(a=>mlMLabel(a).toLowerCase()===q); if(!x&&q){ const T=(Lo.length?Lo:L).filter(a=>String(a.nr||"").toLowerCase()===q||[a.nr,a.bez].filter(Boolean).join(" · ").toLowerCase()===q); if(T.length===1) x=T[0]; }
    m.anlageId=x?x.id:""; if(q&&!x) m.anlageText=F.mlAn; else delete m.anlageText;
    if(x){ m.standortId=String(x.ortId).startsWith("k:")?"":x.ortId; } }
  Object.assign(m,{bauteil:F.mlBt,ebene:F.mlEb,raum:F.mlRm,text:F.mlTx,dringend:!!mlE.dringend,melderId:mlE.melderId||"",melderName:mlE.melderId?"":(mlE.melderName||m.melderName||""),
    gemeldet:F.mlAm?new Date(F.mlAm).getTime():(m.gemeldet||Date.now()),status:mlE.status||"offen"});
  if(!neu){ m.notiz=F.mlNo||""; const z=parseFloat(String(F.mlZt||"").replace(",",".")); if(isNaN(z)) delete m.zeit; else m.zeit=z; m.material=F.mlMa||"";
    const fertig=m.status==="erledigt"||m.status==="ohne"; if(fertig&&(vorher!==m.status||!m.fertig)) m.fertig={wer:who(),at:Date.now()}; if(!fertig) delete m.fertig; }
  if(neu){ m.von=who(); if(r.demo) m.demo=true; }
  m.todo=F.mlTd||""; m.mitbringen=F.mlMb||""; if(mlE.mitLager) m.mitLager=true; else delete m.mitLager;
  { const alt=vgZustL(m), sel=mlE.zustSel||[]; const L=sel.map(mail=>alt.find(p=>String(p.mail||"").toLowerCase()===mail)||(x=>x&&{mail:String(x.mail).toLowerCase(),name:x.name,at:Date.now(),von:who()})(team().find(x=>String(x.mail).toLowerCase()===mail))).filter(Boolean);
    m.zustAlle=L; m.zust=L[0]||null; }
  saveRec("vorgaenge",m,neu); mlAnfSync(m); closeOverlays(); render(); toast(neu?"Meldung erfasst":"Gespeichert"); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="vgMl"]'); if(!b) return; e.stopImmediatePropagation(); e.preventDefault();
  const a=b.dataset.act, seg1=()=>{ b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); if(typeof segInd==="function") segInd(); };
  if(a==="vgMlNeu"){ const r=DB.vorgaenge.get(b.dataset.id); if(r) mlDialog(r,null); }
  else if(a==="vgMlAuf"){ const m=DB.vorgaenge.get(b.dataset.id), r=m&&DB.vorgaenge.get(m.rahmenId); if(r){ mlDialog(r,m); if(typeof mlGelesenFuer==="function") mlGelesenFuer(m.id); } }
  else if(a==="vgMlZuSeite"){ META.mlKat="meldung"; metaSave(); if(typeof mlAuf==="function") mlAuf(); }
  else if(a==="vgMlMehr"){ ML_ALLE=!ML_ALLE; render(); }
  else if(a==="vgMlMel"&&mlE){ const v=b.dataset.v, neuM=v==="_neu"; mlE.neuMelder=neuM; if(!neuM) mlE.melderId=mlE.melderId===v?"":v;
    b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(neuM?x===b:x.dataset.v===mlE.melderId)));
    const f=document.getElementById("mlNeuMel"); if(f){ f.hidden=!neuM; if(neuM) f.querySelector("input")?.focus(); } }
  else if(a==="vgMlZu"&&mlE){ const mail=b.dataset.mail; mlE.zustSel=mlE.zustSel.includes(mail)?mlE.zustSel.filter(x=>x!==mail):[...mlE.zustSel,mail]; b.setAttribute("aria-pressed",String(mlE.zustSel.includes(mail))); }
  else if(a==="vgMlF"){ META.mlF=b.dataset.v; metaSave(); if(nav.v==="meldungen"&&typeof mlFuellen==="function") mlFuellen(); else render(); }
  else if(a==="vgMlSo"&&mlE){ mlE.standortId=b.dataset.v; seg1(); const c=document.getElementById("mlOrtChips"); if(c) c.innerHTML=mlOrtChips();
    const dl=document.getElementById("dl-mlan"), r=DB.vorgaenge.get(mlE.rahmenId); if(dl&&r) dl.innerHTML=mlMaschinen(r.kundeId,mlMOrt(r.kundeId)).map(x=>`<option value="${esc(mlMLabel(x))}">`).join(""); }
  else if(a==="vgMlOc"&&mlE){ const f=document.getElementById(b.dataset.f), an=b.getAttribute("aria-pressed")==="true"; if(f){ f.value=an?"":b.dataset.v; f.dispatchEvent(new Event("input",{bubbles:true})); } const c=document.getElementById("mlOrtChips"); if(c) c.innerHTML=mlOrtChips(); }
  else if(a==="vgMlLg"&&mlE){ mlE.mitLager=b.dataset.v==="lager"; seg1(); }
  else if(a==="vgMlDr"&&mlE){ mlE.dringend=b.dataset.v==="ja"; seg1(); }
  else if(a==="vgMlSt"&&mlE){ mlE.status=b.dataset.v; seg1(); }
  else if(a==="vgMlOk") mlSpeichern();
  else if(a==="vgMlDel"){ const m=DB.vorgaenge.get(b.dataset.id); if(!m) return; m.deleted=true; saveRec("vorgaenge",m); closeOverlays(); render(); toast("Meldung gelöscht","Rückgängig",()=>{ delete m.deleted; saveRec("vorgaenge",m); render(); }); }
},true);

/* ===== Alle Meldungen (Büro): sehen, zuordnen, nachhalten ===== */
const ML_F=[["offen","Offen"],["frei","Ohne Zuständigen"],["mein","Meine"],["spaeter","Später"],["fertig","Abgeschlossen"]];
const mlAlleOffen=()=>live("vorgaenge").filter(m=>m.typ==="meldung"&&!mlFertig(m)&&DB.vorgaenge.get(m.rahmenId));
function mlFilter(f){ const L=live("vorgaenge").filter(m=>m.typ==="meldung"&&DB.vorgaenge.get(m.rahmenId)&&!DB.vorgaenge.get(m.rahmenId).deleted);
  return L.filter(m=>f==="fertig"?mlFertig(m):f==="frei"?!mlFertig(m)&&!vgZustL(m).length:f==="mein"?!mlFertig(m)&&vgZustIch(m):f==="spaeter"?m.status==="spaeter":!mlFertig(m))
    .sort((a,b)=>(!!b.dringend-!!a.dringend)||(f==="fertig"?((b.fertig&&b.fertig.at)||0)-((a.fertig&&a.fertig.at)||0):(a.gemeldet||a.created||0)-(b.gemeldet||b.created||0))); }
/* frühere eigene Seite „mldg“ – leitet jetzt auf Benachrichtigungen › Meldungen um */
function mlUebersicht(){ META.mlKat="meldung"; setTimeout(()=>{ ML_VON={v:"auftraege"}; go({v:"meldungen"}); },0); return ""; }


/* ===== Plantafel (Max 12.12.2026, Wunsch vom Chef): wer ist wann wo. Links die Leute, oben die Tage der Woche,
   rechts „Noch einzuplanen“ (beauftragt, ohne Termin). Ziehen (oder antippen und dann ins Kästchen tippen) öffnet den
   vorhandenen Termin-Dialog mit Datum und Person vorbelegt – gespeichert wird wie bisher am Vorgang (s.termin). ===== */
Object.assign(IC,{chevL:"M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z",vgPlan:"M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V9h14v10zM7 11h4v3H7zm6 0h4v3h-4zm-6 4h4v3H7z"});
let PT_SEL=null, PT_VOR=null;
const ptIso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
function ptTage(){ const h=new Date(); h.setHours(12,0,0,0); const we=h.getDay()===6||h.getDay()===0; /* Wochenende: gleich die kommende Woche */ const mo=new Date(h); mo.setDate(h.getDate()-((h.getDay()+6)%7)+7*((META.ptWoche||0)+(we?1:0)));
  return [0,1,2,3,4].map(i=>{ const d=new Date(mo); d.setDate(mo.getDate()+i); return d; }); }
const ptKw=d=>{ const x=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())), t=x.getUTCDay()||7; x.setUTCDate(x.getUTCDate()+4-t); const j=new Date(Date.UTC(x.getUTCFullYear(),0,1)); return Math.ceil(((x-j)/864e5+1)/7); };
function ptPlanen(id,datum,mail){ const v=DB.vorgaenge.get(id); if(!v) return; PT_SEL=null;
  const st=vgStufe(v); if(!(istBuero()||(st===3&&vgZustIch(v)))&&!(st===2&&vgDarfNach(v,3))){ toast("Einplanen macht das Büro"); render(); return; }
  const m=mail&&team().find(x=>String(x.mail).toLowerCase()===String(mail).toLowerCase());
  PT_VOR={id,datum,mail:m?String(m.mail).toLowerCase():"",name:m?m.name:""}; vgKlick("vgTermin",id); }
function ptChip(v,von){ const t=v.s.termin, st=vgStufe(v), E=vgEtiketten(v)[0];
  return `<div class="pt-c${vgZu(v)?" fertig":""}${VG_SEL===v.id?" an":""}" draggable="${vgZu(v)?"false":"true"}" data-act="vgSel" data-id="${esc(v.id)}" data-von="${esc(von||"")}" role="button" tabindex="0" title="${esc(vgKunde(v)+" – "+(v.anliegen||""))}">
    ${E?`<i class="pt-e" style="background:${E[2]}"></i>`:""}<b>${esc(vgKunde(v))}</b><span>${esc([t.zeit?(t.zeit+(t.bis?"–"+t.bis:"")):"",v.anliegen||""].filter(Boolean).join(" · "))}</span></div>`; }
function ptAnsicht(){ const T=ptTage(), iso=T.map(ptIso), heute=today(), q=String(query||"").trim().toLowerCase();
  const L=live("vorgaenge").filter(v=>v.typ!=="meldung"&&!v.abgelehnt&&v.s&&v.s.termin&&iso.includes(v.s.termin.datum)&&(!q||suPasst(q,vgKunde(v),v.anliegen)));
  const lk=m=>String(m.mail).toLowerCase(), hatT=m=>L.some(v=>mitListe(v.s.termin).some(p=>p.mail===lk(m)));
  const leute=team().filter(m=>m.mail&&m.status!=="weg"&&(ptZeigen(m)||hatT(m)));
  const offen=vgGefiltert(live("vorgaenge").filter(v=>v.typ!=="meldung"&&!v.abgelehnt&&!vgZu(v)&&!v.rahmen&&vgStufe(v)===2));
  const zelle=(m,d)=>{ const tag=ptIso(d), C=L.filter(v=>v.s.termin.datum===tag&&(m?mitListe(v.s.termin).some(p=>p.mail===lk(m)):!mitListe(v.s.termin).some(p=>p.mail&&leute.some(x=>lk(x)===p.mail))));
    const ab=m&&(typeof abwAm==="function"?abwAm(m.mail,tag):null), sch=m&&typeof schuleAm==="function"&&schuleAm(m,d);
    const zu=ab?(typeof ABW_ART!=="undefined"&&(typeof stGrund!=="function"||stGrund(m.mail))?ABW_ART[ab.art]||"Abwesend":"Nicht da"):sch?"Berufsschule":"";
    return `<div class="pt-z${tag===heute?" heute":""}${zu?" weg":""}${PT_SEL&&!zu?" ziel":""}" data-act="vgPtZelle" data-d="${tag}" data-mail="${m?esc(m.mail):""}">${zu?`<span class="pt-weg">${esc(zu)}</span>`:""}${C.map(v=>ptChip(v,m?lk(m):"")).join("")}${PT_SEL&&!zu&&!C.length?`<span class="pt-hier" title="Hier einplanen">${icon("add")}</span>`:""}</div>`; };
  const ohne=T.some(d=>L.some(v=>v.s.termin.datum===ptIso(d)&&!mitListe(v.s.termin).some(p=>p.mail&&leute.some(x=>lk(x)===p.mail))));
  const zeile=(m)=>`<div class="pt-p">${m?`${persAv(m.mail,m.name)}<span><b>${esc(m.ruf||m.name)}</b><small>${esc(m.stufe==="azubi"?"Azubi":m.rolle||"")}</small></span>`:`<span class="pt-ohne">${icon("leute")}</span><span><b>Ohne Person</b><small>niemand eingeteilt</small></span>`}</div>${T.map(d=>zelle(m,d)).join("")}`;
  const von=T[0], bis=T[4], f=d=>d.toLocaleDateString("de-DE",{day:"numeric",month:"numeric"});
  return `<div class="pt">
    <div class="pt-w"><div class="pt-g" style="--pt-n:${leute.length+(ohne?1:0)}">
      <div class="pt-h"></div>${T.map(d=>`<div class="pt-h${ptIso(d)===heute?" heute":""}"><b>${d.toLocaleDateString("de-DE",{weekday:"short"})}</b><span>${f(d)}</span></div>`).join("")}
      ${leute.map(zeile).join("")}${ohne?zeile(null):""}
    </div>
    <aside class="pt-o"><div class="pt-ok"><b>Noch einzuplanen</b><span>${offen.length}</span><small>${PT_SEL?"Jetzt Person und Tag antippen":"Auf Person und Tag ziehen"}</small></div><div class="pt-ol">
      ${offen.length?offen.map(v=>{ const E=vgEtiketten(v); return `<div class="pt-oc${PT_SEL===v.id?" an":""}" draggable="true" data-act="vgPtOffen" data-id="${esc(v.id)}" role="button" tabindex="0">${E.length?`<div class="vk-et">${E.map(e=>`<span style="background:${e[2]}">${esc(e[1])}</span>`).join("")}</div>`:""}<b>${esc(v.anliegen||"Ohne Beschreibung")}</b><small>${esc(vgKunde(v))}${v.s.auftrag&&v.s.auftrag.nr?` · SCC ${esc(v.s.auftrag.nr)}`:""}</small></div>`; }).join("")
        :`<p class="pt-leer">Alle beauftragten Vorgänge haben einen Termin.</p>`}
    </div></aside></div></div>`; }
/* ===== Mitarbeiter-Sichten zum Ausprobieren (Max 16.12.2026) =====
   „Meine Woche“ (Liste Tag für Tag) und „Stunden“ (Woche als Stundenraster 7–17 Uhr) – je eigener Schalter.
   Chef, Büro und Entwickler wählen oben, wessen Sicht sie sehen („Sicht von“); Mitarbeiter sehen immer ihre eigene.
   In der Plantafel steht die gewählte Person oben und ist hervorgehoben. */
/* „Sicht von“ entfernt (Max 16.12.2026) – Filter wie in der Tafel. Die Liste „Meine Woche“ bleibt für Handy/iPad (kommt später). */
const vgSichtMail=()=>String(ME.mail||"").toLowerCase();
function vgMwTermine(){ const T=ptTage(), iso=T.map(ptIso), s=vgSichtMail(), q=String(query||"").trim().toLowerCase();
  return live("vorgaenge").filter(v=>v.typ!=="meldung"&&!v.abgelehnt&&v.s&&v.s.termin&&iso.includes(v.s.termin.datum)&&mitListe(v.s.termin).some(p=>String(p.mail||"").toLowerCase()===s)&&(!q||suPasst(q,vgKunde(v),v.anliegen)))
    .sort((a,b)=>String(a.s.termin.datum+(a.s.termin.zeit||"00:00")).localeCompare(b.s.termin.datum+(b.s.termin.zeit||"00:00"))); }
function vgMwInfo(v){ const k=v.kundeId&&kundeOf(v.kundeId), st=v.standortId&&typeof standortOf==="function"&&standortOf(v.standortId), adr=adrText(st)||adrText(k);
  const T=k&&typeof telefoneVon==="function"?telefoneVon(k):[], tel=String(v.tel||(T[0]&&T[0].nr)||"").replace(/[^\d+]/g,"");
  const bau=typeof vgBau==="function"&&vgBau(v), M=typeof anfOffen==="function"?anfOffen().filter(a=>a.meldungId===v.id||(bau&&a.baustelleId===bau.id)):[];
  const s=vgSichtMail(), mit=mitListe(v.s.termin).filter(p=>String(p.mail||"").toLowerCase()!==s);
  return {adr,tel,M,mit,zeit:v.s.termin.zeit?`${v.s.termin.zeit}${v.s.termin.bis?"–"+v.s.termin.bis:""}`:"ganztägig"}; }
const vgMwRoute=a=>/iPad|iPhone|Macintosh/.test(navigator.userAgent)?`https://maps.apple.com/?daddr=${encodeURIComponent(a)}&dirflg=d`:`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(a)}`;
function vgMwWoche(){ const T=ptTage(), heute=today(), L=vgMwTermine();
  const karte=v=>{ const I=vgMwInfo(v), zu=vgZu(v)||!!(v.s&&v.s.ausgefuehrt), id=esc(v.id);
    return `<div class="mw-k${zu?" zu":""}"><div class="mw-auf" data-act="vgSel" data-id="${id}" role="button" tabindex="0"><span class="mw-zeit">${esc(I.zeit)}</span><span class="mw-m"><b>${esc(vgKunde(v))}</b><span class="mw-a">${esc(v.anliegen||"Ohne Beschreibung")}</span>${I.adr?`<small>${esc(I.adr)}</small>`:""}
      ${I.mit.length||I.M.length?`<span class="mw-z">${I.mit.length?`<span class="mw-mit">${I.mit.map(p=>persAv(p.mail,p.name)).join("")}<small>mit ${esc(I.mit.map(p=>p.name||p.mail).join(", "))}</small></span>`:""}${I.M.length?`<span class="mw-mat">${icon("lager")}<small>${esc(I.M.map(a=>anfPosText(a)).join(" · "))}</small></span>`:""}</span>`:""}</span></div>
      <div class="mw-kn">${zu?`<span class="mw-fertig">Erledigt</span>`:`${I.adr?`<a class="mw-b" href="${esc(vgMwRoute(I.adr))}" target="_blank" rel="noopener" title="Route">${icon("route")}<span>Route</span></a>`:""}${I.tel?`<a class="mw-b" href="tel:${esc(I.tel)}" title="Anrufen">${icon("phone")}<span>Anrufen</span></a>`:""}${vgStufe(v)>=3?`<button class="mw-b rot" data-act="vgAusgef" data-id="${id}">Erledigt melden</button>`:""}`}</div></div>`; };
  const ohne=vgAlle().filter(v=>v.typ!=="meldung"&&!vgZu(v)&&!v.rahmen&&!(v.s&&v.s.termin&&v.s.termin.datum)&&vgZustIch(v)&&(!String(query||"").trim()||suPasst(String(query).trim().toLowerCase(),vgKunde(v),v.anliegen)));
  return `<div class="mw">${T.map(d=>{ const tag=ptIso(d), C=L.filter(v=>v.s.termin.datum===tag);
    return `<section class="mw-tag${tag===heute?" heute":""}"><div class="mw-th"><b>${esc(d.toLocaleDateString("de-DE",{weekday:"long"}))}</b><span>${esc(d.toLocaleDateString("de-DE",{day:"numeric",month:"long"}))}</span>${tag===heute?`<i>Heute</i>`:""}</div>${C.length?C.map(karte).join(""):`<p class="mw-leer">Nichts eingeplant</p>`}</section>`; }).join("")}${ohne.length?`<section class="mw-tag"><div class="mw-th"><b>Ohne Termin</b><span>dir zugewiesen</span></div>${ohne.map(v=>`<div class="mw-k"><div class="mw-auf" data-act="vgSel" data-id="${esc(v.id)}" role="button" tabindex="0"><span class="mw-zeit">–</span><span class="mw-m"><b>${esc(vgKunde(v))}</b><span class="mw-a">${esc(v.anliegen||"Ohne Beschreibung")}</span></span></div></div>`).join("")}</section>`:""}</div>`; }
/* Ziehen mit der Maus (PC): Karte aus „Noch einzuplanen“ oder ein Termin auf ein Kästchen */
document.addEventListener("dragstart",e=>{ const c=e.target.closest&&e.target.closest(".pt .pt-oc[data-id],.pt .pt-c[data-id]"); if(!c) return; e.dataTransfer.setData("text/plain",[c.dataset.id,c.classList.contains("pt-c")?"1":"",c.dataset.von||""].join("|")); e.dataTransfer.effectAllowed="move"; c.classList.add("zieht"); });
document.addEventListener("dragend",e=>{ document.querySelectorAll(".pt .zieht,.pt .drueber").forEach(x=>x.classList.remove("zieht","drueber")); });
document.addEventListener("dragover",e=>{ const z=e.target.closest&&e.target.closest(".pt .pt-z:not(.weg)"); if(!z) return; e.preventDefault(); document.querySelectorAll(".pt .drueber").forEach(x=>x!==z&&x.classList.remove("drueber")); z.classList.add("drueber"); });
document.addEventListener("drop",e=>{ const z=e.target.closest&&e.target.closest(".pt .pt-z:not(.weg)"); if(!z) return; e.preventDefault(); const [id,geplant,von]=String(e.dataTransfer.getData("text/plain")).split("|"); z.classList.remove("drueber"); if(!id) return; if(geplant) ptVerschieben(id,von,z.dataset.d,z.dataset.mail); else ptPlanen(id,z.dataset.d,z.dataset.mail); });
/* Wer steht in der Plantafel? Schalter am Mitarbeiter (plan), sonst alle außer Büro. Wer aus ist, erscheint trotzdem in Wochen mit Termin. */
function ptZeigen(m){ return typeof m.plan==="boolean"?m.plan:m.stufe!=="buero"; }
/* Termin verschieben (Tag und/oder Person) – direkt, ohne Dialog, mit „Rückgängig“ */
function ptVerschieben(id,von,datum,nach){ const v=DB.vorgaenge.get(id); if(!v||!v.s||!v.s.termin) return;
  if(!istBuero()&&!vgZustIch(v)){ toast("Verschieben macht das Büro"); return; }
  const alt=JSON.parse(JSON.stringify(v.s.termin)), lk=x=>String(x||"").toLowerCase();
  let mails=(Array.isArray(alt.mitMails)&&alt.mitMails.length?alt.mitMails:mitListe(alt).map(p=>p.mail).filter(Boolean)).map(lk);
  if(alt.datum===datum&&lk(von)===lk(nach)) return;
  if(lk(von)!==lk(nach)){ mails=mails.filter(m=>m!==lk(von)); if(nach&&!mails.includes(lk(nach))) mails.push(lk(nach)); }
  const namen=mails.map(m=>{ const p=team().find(x=>lk(x.mail)===m); return p?p.name:m; });
  const neu=Object.assign({},alt,{datum,mitMails:mails,mit:namen.join(", "),wer:who(),at:Date.now()});
  const setze=T=>{ v.s.termin=T; saveRec("vorgaenge",v); const b=vgBau(v); if(b){ b.termin={datum:T.datum,zeit:T.zeit||"",bis:T.bis||"",mit:T.mit||"",mitMails:T.mitMails||[]}; saveRec("baustellen",b); } render(); };
  setze(neu);
  toast(`${vgKunde(v)}: ${new Date(datum+"T12:00").toLocaleDateString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit"})}${namen.length?" · "+namen.join(", "):" · ohne Person"}`,"Rückgängig",()=>setze(alt)); }

function vgResHoehe(){ const r=document.getElementById("res"); if(!r) return; if(!(VG_PC.matches&&document.querySelector(".vp"))){ r.style.maxHeight=""; return; }
  r.style.maxHeight=Math.max(200,Math.round(innerHeight-r.getBoundingClientRect().top))+"px"; }
addEventListener("resize",()=>vgResHoehe());
/* ===== Elio im Auftrag (Test, Max 12.12.2026): kleine Fläche im Seitenbereich – Stand in einem Satz und Knöpfe, die Elio mit dem
   Vorgang als Hintergrund fragen. Nur mit dem persönlichen Schalter „Elio in Aufträgen“ (Funktionen › Nur für mich). ===== */
const VG_ELIO_SYM='<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true"><path d="M24 2.5C25.2 16 32 22.8 45.5 24 32 25.2 25.2 32 24 45.5 22.8 32 16 25.2 2.5 24 16 22.8 22.8 16 24 2.5z"/></svg>';
function vgElioKontext(v){ const st=Math.max(0,vgStufe(v)), t=v.s&&v.s.termin, a=vgAlter(v);
  return [`Vorgang (Aufträge, Elektro Irrgang): ${vgKunde(v)} – ${v.anliegen||"ohne Beschreibung"}`,Array.isArray(v.punkte)&&v.punkte.length>1?"Punkte:\n"+v.punkte.map(x=>"- "+x).join("\n"):"",`Stand: ${v.abgelehnt?"Abgelehnt":VG_T[st]}${a?` (${a.txt})`:""}`,
    v.s&&v.s.auftrag&&v.s.auftrag.nr?`SCC-Nr.: ${v.s.auftrag.nr}`:"",t&&t.datum?`Termin: ${t.datum}${t.zeit?" "+t.zeit:""}${t.mit?" mit "+t.mit:""}`:"",
    vgZustNamen(v).length?`Zuständig: ${vgZustNamen(v).join(", ")}`:"",v.tel?`Telefon: ${v.tel}`:"",
    (v.notizen||[]).length?"Notizen:\n"+(v.notizen||[]).map(n=>`- ${n.text}`).join("\n"):""].filter(Boolean).join("\n"); }
function vgElioSatz(v){ const st=Math.max(0,vgStufe(v)), a=vgAlter(v), nf=vgFotos(v).length, nk=(v.notizen||[]).length, ml=v.rahmen?mlOffen(v.id).length:0;
  if(vgZu(v)) return v.abgelehnt?"Der Vorgang wurde abgelehnt.":"Erledigt. Wenn noch etwas offen ist, kann ich eine kurze Zusammenfassung für die Rechnung schreiben.";
  const teile=[];
  if(v.rahmen) teile.push(ml?`${ml} Meldung${ml===1?"":"en"} offen.`:"Keine Meldung offen.");
  else teile.push(`Als Nächstes: ${VG_NEXT_T[st]||"–"}${a?` – hängt ${a.txt.replace(/^seit /,"seit ")}`:""}.`);
  if(nf||nk) teile.push(`${nf?`${nf} Foto${nf===1?"":"s"}/Datei${nf===1?"":"en"}`:""}${nf&&nk?" und ":""}${nk?`${nk} Notiz${nk===1?"":"en"}`:""} ${(nf+nk)===1?"liegt":"liegen"} vor.`);
  if(!vgZustL(v).length) teile.push("Noch niemand zuständig.");
  return teile.join(" "); }
const VG_EM={};   /* Mail-Entwurf von Elio je Vorgang: {lauf} | {betreff,text} | {fehler} */
function vgEmHtml(v){ const e=VG_EM[v.id], id=esc(v.id), mail=vgKdMail(v);
  if(!e) return "";
  if(e.lauf) return `<div class="vp-em lauf"><span class="vp-em-p"></span>Elio schreibt die Mail …</div>`;
  if(e.fehler) return `<div class="vp-em"><p class="vp-em-f">${esc(e.fehler)}</p><div class="vp-elio-b"><button data-act="vgElio" data-id="${id}" data-v="mail">Nochmal versuchen</button><button data-act="vgEmWeg" data-id="${id}">Schließen</button></div></div>`;
  return `<div class="vp-em"><div class="vp-l">Mail an den Kunden</div>${tf("vgEmBetreff","Betreff",e.betreff,{form:true})}${ta("vgEmText","Text",e.text,{form:true})}
    <div class="vp-elio-b">${mail?`<a class="vp-em-ol" href="${esc(vgOlLink(mail,v,e))}" target="_blank" rel="noopener">${vgOlSym("vp-ol")}In Outlook öffnen</a>`:`<span class="vp-em-f">Beim Kunden ist keine E-Mail-Adresse hinterlegt</span>`}<button data-act="vgElio" data-id="${id}" data-v="mail">Neu schreiben</button><button data-act="vgEmWeg" data-id="${id}">Verwerfen</button></div></div>`; }
function vgEmMalen(v){ const w=document.querySelector(`.vp-elio[data-id="${CSS.escape(v.id)}"] .vp-em-w`); if(w){ w.innerHTML=vgEmHtml(v); const t=w.querySelector("textarea"); if(t) vgdHoehe(t); } }
async function vgEmSchreiben(v){ VG_EM[v.id]={lauf:true}; vgEmMalen(v);
  const k=v.kundeId&&kundeOf(v.kundeId);
  try{ if(typeof window.elioHintergrund!=="function") throw {message:"Elio ist hier nicht verfügbar"};
    const t=await window.elioHintergrund({anleitung:"kundenmail",max_tokens:1200,
      aufgabe:`AUSGABE: Nur die Mail, sonst nichts – erste Zeile „Betreff: …“, dann eine Leerzeile, dann der Text. Beginne den Text genau mit der Anrede „${vgAnrede(k)}“. Schließe mit „Mit freundlichen Grüßen“ und dem Namen des Mitarbeiters; die Firmensignatur hängt Outlook selbst an, also keine Firmenzeile. Kein Satz davor oder danach, kein Markdown.`,
      text:vgElioKontext(v)+"\n\nSchreib eine kurze, freundliche Mail an den Kunden zum aktuellen Stand dieses Auftrags."});
    const m=String(t||"").replace(/^\s*```\w*\n?|```\s*$/g,"").trim(), b=m.match(/^\s*\**Betreff:?\**\s*(.+)\n+/i);
    if(!m) throw {message:"Elio hat nichts zurückgegeben"};
    VG_EM[v.id]={betreff:b?b[1].trim():`Ihr Auftrag bei Elektro Irrgang${v.anliegen?` – ${v.anliegen}`:""}`,text:(b?m.slice(b[0].length):m).trim()+"\n"}; }
  catch(e){ const t=String(e&&e.message||""); VG_EM[v.id]={fehler:/^(Kein Claude-Key|Claude-API|Netzwerkfehler|Elio)/.test(t)?t:"Elio konnte die Mail gerade nicht schreiben – bitte nochmal versuchen."}; }   /* keine rohen Browser-Fehlertexte */
  vgEmMalen(v); }
document.addEventListener("input",e=>{ const f=e.target&&e.target.closest&&e.target.closest(".vp-em"); if(!f) return; const w=f.closest(".vp-elio"), v=w&&DB.vorgaenge.get(w.dataset.id), x=v&&VG_EM[v.id]; if(!x||x.lauf) return;
  if(e.target.id==="f_vgEmBetreff") x.betreff=e.target.value; if(e.target.id==="f_vgEmText"){ x.text=e.target.value; vgdHoehe(e.target); }
  const a=f.querySelector(".vp-em-ol"); if(a) a.href=vgOlLink(vgKdMail(v),v,x); });
function vgElioFlaeche(v){ if(typeof fnTestAn!=="function"||!fnTestAn("vgElio")) return ""; const id=esc(v.id);
  return `<div class="vp-elio" data-id="${id}"><div class="vp-elio-k">${VG_ELIO_SYM}Elio<small>Vorschlag</small></div><p>${esc(vgElioSatz(v))}</p>
    <div class="vp-elio-b"><button data-act="vgElio" data-id="${id}" data-v="zus">Zusammenfassen</button><button data-act="vgElio" data-id="${id}" data-v="mail">Mail an den Kunden</button>${!vgZu(v)&&vgStufe(v)>=2&&!v.rahmen?`<button data-act="vgElio" data-id="${id}" data-v="termin">Termin vorschlagen</button>`:""}<button data-act="vgElio" data-id="${id}" data-v="frei">Elio fragen</button></div><div class="vp-em-w">${vgEmHtml(v)}</div></div>`; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="vgEmWeg"]'); if(!b) return; e.stopPropagation(); e.preventDefault(); delete VG_EM[b.dataset.id]; const v=DB.vorgaenge.get(b.dataset.id); if(v) vgEmMalen(v); },true);
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="vgElio"]'); if(!b) return; e.stopPropagation(); const v=DB.vorgaenge.get(b.dataset.id); if(!v) return;
  if(b.dataset.v==="mail"){ e.preventDefault(); vgEmSchreiben(v); return; }   /* Mail schreibt Elio im Hintergrund, kein Chatfenster (Max 16.12.2026) */
  const F={zus:"Fass mir diesen Vorgang kurz zusammen: Was ist los, was ist erledigt, was fehlt noch?",mail:"Entwirf eine kurze, freundliche Mail an den Kunden zum aktuellen Stand.",termin:"Schlag mir einen passenden Termin vor und sag, wer mitfahren sollte.",frei:""}[b.dataset.v]||"";
  const txt=vgElioKontext(v)+"\n\n"+F;
  if(typeof window.elioFragen==="function") window.elioFragen(txt,!F); else toast("Elio ist hier nicht verfügbar"); },true);

/* Woche wählen – sitzt in der Kopfzeile neben der Suche (Max 12.12.2026) */
/* Woche wählen – wie im Kalender: Pille „‹ KW 51 ›“ links in der Kopfzeile, Suche rechts daneben (Max 16.12.2026). Mitte = zurück zur aktuellen Woche */
function ptNav(){ const T=ptTage(), von=T[0], bis=T[4], f=d=>d.toLocaleDateString("de-DE",{day:"numeric",month:"numeric"});
  return `<div class="kal-nav pt-kn"><button class="kal-np zur" data-act="vgPtWoche" data-v="-1" aria-label="Vorige Woche" title="Vorige Woche">${icon("chev")}</button><button class="kal-np heute" data-act="vgPtWoche" data-v="0" title="${esc(`${f(von)}–${f(bis)}`)}${META.ptWoche?" · zurück zur aktuellen Woche":""}">KW ${ptKw(von)}</button><button class="kal-np vor" data-act="vgPtWoche" data-v="1" aria-label="Nächste Woche" title="Nächste Woche">${icon("chev")}</button></div>`; }

/* ===== Labor › Etiketten (Max 16.12.2026): Name, Farbe (gemeinsamer Farbwähler) und Stichwörter für den Vorschlag ===== */
function vgEtikSpeichern(L){ const alt=DB.einstellungen.get("vg-etiketten"), r=alt||{id:"vg-etiketten"}; r.liste=L.map(([k,t,f,w])=>({k,t,f,w})); r.deleted=false; r.by=who(); r.at=Date.now(); saveRec("einstellungen",r,!alt); }
function vgEtikView(){ if(typeof istEntwickler!=="function"||!istEntwickler()) return `<div class="narrow"><div class="empty">${icon("labor")}<h2>Nur für Entwickler</h2></div></div>`;
  const L=vgEtik(), n=k=>vgAlle().filter(v=>(v.etiketten||[]).includes(k)).length;
  return `<div class="narrow vgetk">${L.map(([k,t,f,w],i)=>`<div class="vgetk-z" data-k="${esc(k)}">
      <button type="button" class="vgetk-f" data-act="vgEtkFarbe" data-k="${esc(k)}" style="background:${esc(f)}" aria-label="Farbe wählen" title="Farbe wählen"></button>
      <span class="vg-et-vor" style="--et:${esc(f)}">${esc(t||"Etikett")}</span>
      <div class="vgetk-in">${tf("etkT_"+i,"Name",t,{form:true})}${tf("etkW_"+i,"Stichwörter für den Vorschlag (mit Komma)",w,{form:true,ph:k==="neukunde"?"leer = automatisch, wenn der Kunde neu ist":VG_ETIK_REGEL[k]||VG_ETIK_REGEL[vgEtikName(t)]?"leer = eingebaute Erkennung":"z. B. sat, satellit, antenne"})}</div>
      <small class="vgetk-n">${n(k)} ${n(k)===1?"Vorgang":"Vorgänge"}</small>
      <button type="button" class="vgetk-weg" data-act="vgEtkWeg" data-k="${esc(k)}" aria-label="Löschen" title="Löschen">${icon("del")}</button></div>`).join("")}
    <div class="vgetk-kn"><button type="button" class="btn-tonal" data-act="vgEtkNeu">${icon("add")}Etikett hinzufügen</button><span style="flex:1"></span><button type="button" class="btn-text" data-act="vgEtkStd">Zurücksetzen</button><button type="button" class="btn-filled" data-act="vgEtkOk">Speichern</button></div>
    <p class="hint">Etiketten erscheinen als farbige Plaketten auf den Auftragskarten und werden beim Anlegen eines Vorgangs aus den Stichpunkten vorgeschlagen (Stichwörter). Gilt für alle. Gelöschte Etiketten verschwinden von den Karten, die Vorgänge bleiben.</p></div>`; }
function vgEtkLesen(){ return vgEtik().map(([k,t,f,w],i)=>{ const T=document.getElementById("f_etkT_"+i), W=document.getElementById("f_etkW_"+i); return [k,(T?T.value:t).trim()||t,f,(W?W.value:w).trim()]; }); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="vgEtk"]'); if(!b) return; e.stopPropagation(); e.preventDefault(); const a=b.dataset.act;
  if(a==="vgEtkFarbe"){ const L=vgEtkLesen(), x=L.find(y=>y[0]===b.dataset.k); if(!x||typeof farbWahl!=="function") return; farbWahl({anker:b,wert:x[2],leer:null,ok:hex=>{ if(!hex) return; x[2]=hex; vgEtikSpeichern(L); render(); }}); return; }
  if(a==="vgEtkNeu"){ const L=vgEtkLesen(); L.push(["e"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),"Neues Etikett","#546E7A",""]); vgEtikSpeichern(L); render(); return; }
  if(a==="vgEtkWeg"){ const L=vgEtkLesen().filter(y=>y[0]!==b.dataset.k); vgEtikSpeichern(L); render(); toast("Etikett gelöscht"); return; }
  if(a==="vgEtkStd"){ vgEtikSpeichern(VG_ETIK_STD.map(x=>[...x,""])); render(); toast("Etiketten zurückgesetzt"); return; }
  if(a==="vgEtkOk"){ vgEtikSpeichern(vgEtkLesen()); render(); toast("Etiketten gespeichert"); return; } },true);
function vgEtikLaborZeile(){ return typeof labZ==="function"?labZ("nav:vgetk","board","Etiketten der Aufträge","Name, Farbe und Stichwörter – gilt für alle"):""; }
if(typeof KONTO_SEITEN!=="undefined") KONTO_SEITEN.vgetk=["Etiketten",vgEtikView];
if(typeof MEHR_SUB!=="undefined") MEHR_SUB.vgetk="Etiketten";

/* ===== Handy-Liste (Max 17.12.2026): nach Tagen gruppiert, „Zeilen“ oder „Heute als Karte“ (Karte 1:1 wie „Als Nächstes“ auf der Startseite) ===== */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="vgHArt"]'); if(!b) return; e.stopPropagation(); META.vgHArt=b.dataset.v; metaSave(); render(); },true);
function vgIsoTag(n){ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
/* Titel automatisch aus dem ersten Stichpunkt (feste Regeln, z. B. „fi fliegt raus“ → „RCD (FI) löst aus“), kurz und fest – wächst nicht mit dem Text (Max 17.12.2026) */
const vgTitel=v=>v.titel||vgKurz(vgPunktSauber(vgPunkte(v.anliegen)[0]||"")||"Ohne Beschreibung",34);
function vgAdr(v){ const k=v.kundeId&&kundeOf(v.kundeId), st=v.standortId&&typeof standortOf==="function"&&standortOf(v.standortId); return (typeof adrText==="function"&&(adrText(st)||adrText(k)))||""; }
const vgStadt=v=>{ const k=v.kundeId&&kundeOf(v.kundeId), st=v.standortId&&typeof standortOf==="function"&&standortOf(v.standortId); return (st&&st.ort)||(k&&k.ort)||""; };
function vgHZeile(v,zeit){ const st=Math.max(0,vgStufe(v));
  return `<div class="vh-r" data-act="vgSel" data-id="${esc(v.id)}" role="button" tabindex="0"><i class="vs-d s${st}"></i><span class="vh-t"><b>${v.dringend?`<em class="vh-not">Notdienst</em>`:""}${esc(vgTitel(v))}</b><span>${esc([vgKunde(v),vgStadt(v)].filter(Boolean).join(" · "))}</span></span>${zeit?`<span class="vh-z">${esc(zeit)}</span>`:""}${icon("chev")}</div>`; }
function vgHKarte(v){ const t=v.s.termin, adr=vgAdr(v), e={vg:v.id,ort:adr,t:vgKunde(v)};
  return `<section class="sh-karte sh-nb vh-karte"><div class="sh-nb-o"><div class="sh-auf" data-act="vgSel" data-id="${esc(v.id)}" role="button" tabindex="0"><span class="sh-lab">${v.dringend?`<em class="vh-not">Notdienst</em>`:""}${esc([t.zeit||"ganztägig",vgStadt(v)].filter(Boolean).join(" · "))}</span><b class="sh-ti">${esc(vgKunde(v))} – ${esc(vgTitel(v))}</b>${adr?`<span class="sh-ad">${esc(adr)}</span>`:""}</div><span class="sh-rks">${typeof shKn==="function"?shKn(e,true):""}</span></div></section>`; }
function vgHandyListe(){ const L=vgGefiltert(vgAlle().filter(v=>v.typ!=="meldung"&&!v.abgelehnt&&!(v.s&&v.s.abgerechnet)));
  const h=vgIsoTag(0), m=vgIsoTag(1), w=vgIsoTag(7), td=v=>(v.s&&v.s.termin&&v.s.termin.datum)||"", fertig=v=>!!((v.s&&v.s.ausgefuehrt)||v.erledigt);
  const sortT=(a,b)=>(td(a)+((a.s.termin&&a.s.termin.zeit)||"00:00")).localeCompare(td(b)+((b.s.termin&&b.s.termin.zeit)||"00:00"));
  const wt=d=>new Date(d+"T12:00").toLocaleDateString("de-DE",{weekday:"short"}).replace(".",""), dm=d=>new Date(d+"T12:00").toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"});
  const G=[["Nicht erledigt",L.filter(v=>!fertig(v)&&td(v)&&td(v)<h).sort(sortT),v=>wt(td(v))+" "+dm(td(v))],
    ["Heute · "+new Date().toLocaleDateString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit"}).replace(".,",""),L.filter(v=>!fertig(v)&&td(v)===h).sort(sortT),v=>v.s.termin.zeit||"ganztägig","heute"],
    ["Morgen",L.filter(v=>!fertig(v)&&td(v)===m).sort(sortT),v=>v.s.termin.zeit||"ganztägig"],
    ["Diese Woche",L.filter(v=>!fertig(v)&&td(v)>m&&td(v)<=w).sort(sortT),v=>wt(td(v))+(v.s.termin.zeit?" "+v.s.termin.zeit:"")],
    ["Später",L.filter(v=>!fertig(v)&&td(v)>w).sort(sortT),v=>dm(td(v))],
    ["Ohne Termin",L.filter(v=>!fertig(v)&&!td(v)).sort((a,b)=>(b.dringend?1:0)-(a.dringend?1:0)||vgAt(b)-vgAt(a)),v=>{ const a=vgAlter(v); return a&&a.txt?a.txt:""; }],
    ["Erledigt gemeldet · wartet aufs Büro",L.filter(fertig).sort((a,b)=>((b.s.ausgefuehrt&&b.s.ausgefuehrt.at)||0)-((a.s.ausgefuehrt&&a.s.ausgefuehrt.at)||0)),()=>""]].filter(g=>g[1].length);
  if(!G.length) return `<p class="meta vh-leer">${query?`Nichts gefunden für „${esc(query)}“.`:fW("vg","wer")!=="alle"?"Dir ist gerade kein offener Auftrag zugeordnet.":"Keine offenen Aufträge."}</p>`;
  return `<div class="vh">${G.map(([t,V,z,art])=>`<p class="vh-k"><span>${esc(t)}</span><span>${V.length}</span></p>${art==="heute"&&vgHArt()==="karten"?V.map(vgHKarte).join(""):`<div class="vh-g">${V.map(v=>vgHZeile(v,z(v))).join("")}</div>`}`).join("")}</div>`; }

/* ===== Vorgang als Irrgang-Blatt (iPhone, Max 17.12.2026): oben die Startseiten-Karte mit Route/Anrufen/Kunde, darunter Gruppen, unten der nächste Schritt ===== */
function vgBlattInhalt(v){ const st=vgStufe(v), id=esc(v.id), t=v.s&&v.s.termin, adr=vgAdr(v), e={vg:v.id,ort:adr,t:vgKunde(v)}, F=vgFotos(v), bau=vgBau(v), nr=v.s&&v.s.auftrag&&v.s.auftrag.nr, chev=icon("chev");
  const ni=vgNextI(v), next=ni!=null&&(!vgZu(v)||ni===5)&&!(v.rahmen&&st>=2)?(vgDarfNach(v,ni)?{act:"vgWeiter",t:VG_NEXT_T[Math.max(0,st)]}:ni===5?null:{warte:st<=1?"Wartet aufs Büro":"Weiter macht das Büro"}):null;
  const tagTxt=t&&t.datum?`${new Date(t.datum+"T12:00").toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"})}${t.zeit?` · ${t.zeit}${t.bis?"–"+t.bis:""}`:""}`:"Noch kein Termin";
  const ZL=vgZustL(v);
  return `<div class="vgb-st"${v.rahmen&&st>=2?" hidden":""}>${VG_T.map((tt,i)=>{ const k=VG_S[i][0], x=v.s&&v.s[k]; if(i===1&&!x&&st>=2) return ""; return `<button type="button" class="${i<=st&&(x||i===0||i>1)?"ok":""}${i===Math.max(0,st)?" jetzt":""}" data-act="vgStep" data-id="${id}" data-k="${k}"><i></i><span>${tt}</span></button>`; }).join("")}</div>
    <section class="sh-karte sh-nb vh-karte vgb-karte"><div class="sh-nb-o"><div class="sh-auf" data-act="vgKd" data-id="${id}" role="button" tabindex="0"><span class="sh-lab">${v.dringend?`<em class="vh-not">Notdienst</em>`:""}${esc(tagTxt)}</span><b class="sh-ti">${esc(vgKunde(v))}</b>${adr?`<span class="sh-ad">${esc(adr)}</span>`:""}</div><span class="sh-rks">${(typeof shKn==="function"?shKn(e,true):"").replace(/data-act="shKd" data-id="[^"]*"/,`data-act="vgKd" data-id="${id}"`)}</span></div></section>
    <p class="sup ios-k">Auftrag</p><div class="ios-grp">
      <div class="ios-r" role="button" tabindex="0" data-act="vgbZust" data-id="${id}"><span>Zuständig</span><span class="ios-v">${ZL.length?vgZustAv(v,"vgb-p"):`<b>Niemand</b>`}${chev}</span></div>
      ${nr?`<div class="ios-r"><span>SCC-Nr.</span><span class="ios-v"><b>${esc(nr)}</b></span></div>`:""}
      ${bau?vgBauLink(bau,`<span>Baustelle</span><span class="ios-v"><b>Angelegt</b>${chev}</span>`,"ios-r"):`<div class="ios-r"><span>Baustelle</span><span class="ios-v"><b>Noch keine</b></span></div>`}
      ${v.tel&&!(v.kundeId)?`<a class="ios-r" href="tel:${esc(String(v.tel).replace(/[^\d+]/g,""))}"><span>Rückruf</span><span class="ios-v"><b>${esc(v.tel)}</b></span></a>`:""}</div>${bau||(t&&t.datum)?"":`<p class="sup ios-fuss">Die Baustelle entsteht, sobald ein Termin eingetragen ist.</p>`}
    <p class="sup ios-k">Was zu tun ist</p><div class="ios-grp vgb-txt"><p>${esc(v.anliegen||"Ohne Beschreibung")}</p>${Array.isArray(v.punkte)&&v.punkte.length>1?`<ul>${v.punkte.slice(1).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}</div>
    ${v.rahmen?mlAbschnitt(v):""}${vgElioFlaeche(v)}
    <p class="sup ios-k vgb-kf"><span>Fotos und Dateien</span><span class="ab-btns"><button class="ab-ic" data-act="ablageFoto" data-kind="vorgaenge" data-id="${id}" title="Foto aufnehmen">${icon("cam")}</button><button class="ab-ic" data-act="ablageDatei" data-kind="vorgaenge" data-id="${id}" title="Datei anhängen">${icon("attach")}</button></span></p>
    ${F.length?`<div class="vp-fotos">${F.map(d=>/^image\//.test(d.typ||"")?`<button class="ab-k" data-act="dateiOeffnen" data-id="${esc(d.id)}" aria-label="${esc(d.name)}"><img data-datei="${esc(d.id)}" alt=""></button>`:`<button class="vp-datei" data-act="dateiOeffnen" data-id="${esc(d.id)}">${icon("doc")}<span>${esc(d.name)}</span></button>`).join("")}</div>`:""}
    <p class="sup ios-k">Notizen und Verlauf</p><div class="ios-grp"><div class="ios-r ios-ein vgb-notiz"><input id="f_vgNotiz" data-f="vgNotiz" type="text" autocomplete="off" placeholder="Notiz schreiben …"><button type="button" class="vgb-senden" data-act="vgNotizOk" data-id="${id}" aria-label="Notiz senden">${icon("send")}</button></div></div>
    ${(()=>{ const vv=vgVerlauf(v); return vv.trim()?`<div class="ios-grp vgb-vv"><div class="vv">${vv}</div></div>`:""; })()}
    <div class="vgb-fuss">${next&&next.act?`<button class="vgb-weiter" data-act="vgWeiter" data-id="${id}">${esc(next.t)}</button>`:next&&next.warte?`<span class="vgb-warte">${esc(next.warte)}</span>`:vgZu(v)&&!v.abgelehnt&&st<5&&(istBuero()||vgIstIch(v.zust))?`<button class="vgb-weiter hell" data-act="vgWiederAuf" data-id="${id}">Wieder öffnen</button>`:""}</div>`; }
let VGB={an:null,warte:null};
function vgBlattZeigen(v){ if(!v||v.deleted) return; const d=document.getElementById("dlg"), alt=d&&!d.hidden&&d.querySelector(".vgb");
  if(alt){ if(alt.dataset.id!==v.id) return; const sc=d.querySelector(":scope>.db"), y=sc?sc.scrollTop:0, f=document.getElementById("f_vgNotiz"), fw=f?f.value:"", fok=document.activeElement===f;
    alt.innerHTML=vgBlattInhalt(v); const kopf=d.querySelector(".bl-kopf b"); if(kopf) kopf.textContent=vgTitel(v); if(sc) sc.scrollTop=y; const f2=document.getElementById("f_vgNotiz"); if(f2){ f2.value=fw; if(fok) f2.focus({preventScroll:true}); } return; }
  if(d&&!d.hidden) return;   /* anderes Fenster offen (z. B. Termin eintragen) – danach geht das Blatt wieder auf */
  dialog(vgTitel(v),`<div class="fg1 ios-form vgb" data-id="${esc(v.id)}">${vgBlattInhalt(v)}</div>`,`<button class="btn-text" data-act="cancel">Schließen</button>`,{blatt:true});
  const k=d.querySelector(".bl-kopf>span:last-child"); if(k) k.outerHTML=`<button type="button" class="bl-x vgb-mehr" data-act="vgbMehr" data-id="${esc(v.id)}" aria-label="Mehr">${icon("more")}</button>`;
  VGB.an=v.id; VGB.warte=null; vgBlattBeob(); }
function vgBlattBeob(){ const d=document.getElementById("dlg"); if(!d||d._vgbBeob) return;
  d._vgbBeob=new MutationObserver(()=>{ const da=!d.hidden&&d.querySelector(".vgb");
    if(da){ VGB.an=da.dataset.id; VGB.warte=null; return; }
    if(!d.hidden&&VGB.an){ VGB.warte=VGB.an; VGB.an=null; return; }   /* ein Fenster aus dem Blatt heraus (Termin, Bearbeiten …) */
    if(d.hidden){ if(VGB.warte){ const id=VGB.warte; VGB.warte=null; setTimeout(()=>{ const v=DB.vorgaenge.get(id); if(v&&!v.deleted&&nav.v==="auftraege"&&VG_SEL===id) vgBlattZeigen(v); else if(VG_SEL===id) VG_SEL=null; },60); }
      else if(VGB.an){ VGB.an=null; VG_SEL=null; } } });
  d._vgbBeob.observe(d,{attributes:true,attributeFilter:["hidden"],childList:true}); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="vgbZust"],[data-act="vgbMehr"]'); if(!b) return; e.stopPropagation(); e.preventDefault(); const v=DB.vorgaenge.get(b.dataset.id); if(!v) return;
  if(b.dataset.act==="vgbZust"){ if(!vgDarfZust(v)){ toast("Zuständig ändert das Büro"); return; } const T=team().filter(m=>m.mail&&m.status!=="weg");
    blatt2Auf("Zuständig",`<p class="sup" style="margin:0 4px">Mehrere möglich.</p><div class="ios-grp ios-mitl">${T.map(m=>`<button type="button" class="ios-r ios-wahl" data-zm="${esc(String(m.mail).toLowerCase())}" aria-pressed="${vgZustHat(v,m.mail)}"><span class="ios-v0">${persAv(m.mail,m.name)}<span class="ios-pn"><b>${esc(m.name||m.mail)}</b></span></span><i class="ios-pkt"></i></button>`).join("")}</div>`,"Fertig",()=>vgBlattZeigen(v),()=>vgBlattZeigen(v));
    document.querySelector(".blatt2").addEventListener("click",ev=>{ const z=ev.target.closest("[data-zm]"); if(!z) return; const m=T.find(x=>String(x.mail).toLowerCase()===z.dataset.zm); if(!m) return; vgZustSetzen(v,m); z.setAttribute("aria-pressed",String(vgZustHat(v,m.mail))); }); return; }
  const mail=vgKdMail(v), r=b.getBoundingClientRect();
  iosMenu(r,[{t:"Bearbeiten",fn:()=>vgKlick("vgEdit",v.id)},mail&&{t:"In Outlook schreiben",fn:()=>window.open(vgOlLink(mail,v),"_blank","noopener")},vgBau(v)&&{t:"Baustelle öffnen",fn:()=>{ const a=document.createElement("div"); a.innerHTML=vgBauLink(vgBau(v),"x",""); const l=a.firstElementChild; if(l){ document.body.appendChild(l); l.click(); l.remove(); } }},
    !vgZu(v)&&istBuero()&&vgStufe(v)<=1&&{t:"Weitere Schritte …",fn:()=>vgKlick("vgFussMenu",v.id)},vgDarfLoeschen(v)&&{t:"Löschen",fn:()=>vgKlick("vgDelFrage",v.id)}].filter(Boolean)); },true);

/* Runde Knöpfe Route · Anrufen · Kunde für Karten (aus der Übersicht hierher gezogen, damit die Baustelle sie auch hat – 1.97.624) */
const shRoute=a=>/iPad|iPhone|Macintosh/.test(navigator.userAgent)?`https://maps.apple.com/?daddr=${encodeURIComponent(a)}&dirflg=d`:`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(a)}`;
function shKunde(e){ let k=null;
  if(e.vg&&DB.vorgaenge){ const v=DB.vorgaenge.get(e.vg); k=v&&v.kundeId&&kundeOf(v.kundeId); }
  if(!k&&e.ort) k=live("kunden").find(x=>x.name&&x.name.length>2&&String(e.ort).startsWith(x.name))||null;
  /* sonst über die Straße: Ort des Termins enthält Straße und Hausnummer des Kunden (Standorte zählen mit) */
  const nr=x=>String(x||"").toLowerCase().replace(/\s+/g," ").replace(/str\.?(\s|$)/g,"straße$1").trim(), o=nr(e.ort);
  if(!k&&o){ k=live("kunden").find(x=>x.strasse&&nr(x.strasse).length>4&&o.includes(nr(x.strasse)))||null;
    if(!k){ const st=live("standorte").find(x=>x.strasse&&nr(x.strasse).length>4&&o.includes(nr(x.strasse))); k=st&&kundeOf(st.kundeId)||null; } }
  return k||null; }
function shTel(e){ const v=e.vg&&DB.vorgaenge&&DB.vorgaenge.get(e.vg); if(v&&v.tel) return String(v.tel).replace(/[^\d+]/g,""); const k=shKunde(e), T=k&&typeof telefoneVon==="function"?telefoneVon(k):[]; return T.length?String(T[0].nr||"").replace(/[^\d+]/g,""):""; }
const shOrtOk=e=>!!e.ort&&!e.teams&&!/teams|online|zoom|webex/i.test(e.ort);
function shKn(e,rund){ const tel=shTel(e), ort=shOrtOk(e)?e.ort:"", kd=shKunde(e), k=rund?"sh-rk":"sh-kn";
  const T=tel?`<a class="${k}" href="tel:${esc(tel)}" aria-label="Anrufen" title="Anrufen">${icon("phone")}${rund?"":"<span>Anrufen</span>"}</a>`:"";
  const W=ort?`<a class="${k} rot" href="${esc(shRoute(ort))}" target="_blank" rel="noopener" aria-label="Route" title="Route">${icon("route")}${rund?"":"<span>Route</span>"}</a>`:"";
  const K=kd?`<button type="button" class="${k}" data-act="shKd" data-id="${esc(kd.id)}" aria-label="Kunde öffnen" title="Kunde öffnen">${icon("firma")}${rund?"":"<span>Kunde</span>"}</button>`:"";
  /* rund: Route zuerst – das CSS ordnet von rechts an (Kompakt: Würfel-Vier, Route oben rechts, Kunde darunter) */
  return rund?W+T+K:W+T+K; }
/* Baustelle: „Kunde“-Knopf der Karte öffnet den Kunden (in der Übersicht macht das die Startseite selbst) */
document.addEventListener("click",e=>{ if(typeof SH_PFLICHT!=="undefined") return; const b=e.target.closest&&e.target.closest('[data-act="shKd"]'); if(!b) return; e.stopPropagation(); e.preventDefault(); go({v:"kunde",id:b.dataset.id}); },true);
