/* Materialanforderungen + Meldungen – gemeinsam für Übersicht und Baustelle (von tools/build.py eingesetzt).
   Präfix „anf“, weil „af…“ schon das Aufnahmeprotokoll (aufnahme.js) belegt.
   Anforderung: {id, baustelleId ("" = allgemein, z. B. Lager/Werkstatt), eintragId (aus einer Übergabe), pos:[{t,q,u}], notiz,
   status: angefordert → bestellt → da, statusAm, statusVon}. Aus jeder Übergabe mit offenem Material entsteht automatisch eine.
   Bestellen dürfen Chef, Büro und Entwickler; als „da“ markieren darf zusätzlich, wer angefordert hat. */
/* Status (Max 17.12.2026): dazu Rückfrage (Büro fragt nach, Anforderer antwortet), Abgelehnt (mit Grund) und Bestellt mit Großhändler und Liefertermin */
const ANF_ST=[["angefordert","Angefordert"],["rueckfrage","Rückfrage"],["bestellt","Bestellt"],["da","Da"],["abgelehnt","Abgelehnt"]];
const ANF_TXT=Object.fromEntries(ANF_ST);
const anfVerw=()=>!!(ME.admin||ME.buero);
const anfFmt=n=>String(Math.round((+n||0)*100)/100).replace(".",",");
const anfPosText=a=>(a.pos||[]).map(x=>`${anfFmt(x.q)} ${x.u||""} ${x.t}`.replace(/\s+/g," ").trim()).join(", ");
const anfBau=a=>a.baustelleId&&DB.baustellen&&DB.baustellen.get(a.baustelleId);
const anfOrt=a=>{ if(a.meldungId&&DB.vorgaenge){ const m=DB.vorgaenge.get(a.meldungId); if(m){ const k=m.kundeId&&typeof kundeOf==="function"&&kundeOf(m.kundeId); return [k&&k.name,typeof mlOrt==="function"&&mlOrt(m)].filter(Boolean).join(" · ")||"Meldung"; } }
  const b=anfBau(a); if(b&&!b.deleted) return b.name; const k=a.kundeId&&typeof kundeOf==="function"&&kundeOf(a.kundeId); return k?k.name:"Allgemein (Lager / Werkstatt)"; };
const anfMeine=a=>!!(a.createdBy&&a.createdBy.mail&&String(a.createdBy.mail).toLowerCase()===String(ME.mail||"").toLowerCase());
const anfAlle=()=>(DB.anforderungen?[...DB.anforderungen.values()]:[]).filter(a=>!a.deleted&&(a.pos||[]).length);
const anfOffen=()=>anfAlle().filter(a=>a.status!=="da"&&a.status!=="abgelehnt");
const anfPill=a=>pill(a.status==="da"?"ok":a.status==="bestellt"?"wip":a.status==="rueckfrage"?"bad":"open",ANF_TXT[a.status]||"Angefordert");
const ANF_BEI=[["Sonepar","Sonepar"],["EGU","EGU"],["Andere","Anderer Händler"]];
const anfDatum=d=>{ if(!d) return ""; const t=new Date(d+"T12:00:00"); return isNaN(t)?d:t.toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"numeric"}); };
const ANF_BIS={heute:"Heute",woche:"Diese Woche",ohne:"Ohne Eile"}, ANF_WOHIN={lager:"Ins Lager",baustelle:"Auf die Baustelle",abholen:"Abholen beim Großhändler"};
const anfBisText=a=>!a.bis?"":ANF_BIS[a.bis.art]?(a.bis.art==="ohne"?"Ohne Eile":`${ANF_BIS[a.bis.art]}${a.bis.datum&&a.bis.art!=="heute"?" ("+anfDatum(a.bis.datum)+")":""}`):a.bis.datum?"bis "+anfDatum(a.bis.datum):"";

/* Übergabe gespeichert ⇒ offene Positionen als Anforderung (solange noch nicht bestellt, wird sie mitgeändert) */
function anfAusUebergabe(e){
  if(!e||!DB.anforderungen||(typeof fnAn==="function"&&!fnAn("materialanf"))) return;
  const pos=(e.mat||[]).filter(x=>!x.ok&&String(x.t||"").trim()).map(x=>({t:String(x.t).trim(),q:x.q,u:x.u}));
  const a=[...DB.anforderungen.values()].find(x=>x.eintragId===e.id&&!x.deleted);
  if(a){ if(a.status!=="angefordert"||JSON.stringify(a.pos)===JSON.stringify(pos)) return; if(!pos.length) a.deleted=true; a.pos=pos; saveRec("anforderungen",a); return; }
  if(!pos.length) return;
  saveRec("anforderungen",{id:uid(),baustelleId:e.baustelleId||"",eintragId:e.id,pos,notiz:"",status:"angefordert",statusAm:Date.now(),statusVon:who()},true);
}
function anfStatus(a,st,x){
  if(!a||(a.status===st&&!x)) return; if(["bestellt","rueckfrage","abgelehnt"].includes(st)&&!anfVerw()) return; if(st==="da"&&!anfVerw()&&!anfMeine(a)) return;
  a.status=st; a.statusAm=Date.now(); a.statusVon=who(); if(x&&typeof x==="object") Object.assign(a,x); saveRec("anforderungen",a);
  /* Da ⇒ in der Übergabe abhaken, damit dort nichts mehr offen steht */
  const e=st==="da"&&a.eintragId&&DB.eintraege&&DB.eintraege.get(a.eintragId);
  if(e&&Array.isArray(e.mat)){ let ch=false; e.mat.forEach(x=>{ if(!x.ok&&a.pos.some(p=>String(p.t).trim().toLowerCase()===String(x.t).trim().toLowerCase())){ x.ok=true; x.okVon=who(); ch=true; } });
    if(ch){ e.material=e.mat.filter(z=>!z.ok).map(x=>`${anfFmt(x.q)} ${x.u} ${x.t}`).join("\n"); saveRec("eintraege",e); } }
  toast(st==="bestellt"?"Als bestellt markiert":st==="da"?"Als da markiert":st==="rueckfrage"?"Rückfrage gestellt":st==="abgelehnt"?"Abgelehnt":"Status geändert");
}
/* Eine Zeile in Listen. knapp = Dashboard */
function anfZeile(a,knapp){
  const v=anfVerw(), wer=a.createdBy&&a.createdBy.name||"", t=a.status==="angefordert"?a.created:a.statusAm, id=esc(a.id);
  const kn=(act,tx,cl)=>`<button class="${cl||"btn-tonal"} sm" data-act="${act}" data-id="${id}">${tx}</button>`;
  const knopf=a.status==="angefordert"&&v?`<span class="af-kn">${kn("afBest","Bestellt")}${knapp?"":kn("afFrage","Rückfrage","btn-text")+kn("afAb","Ablehnen","btn-text")}</span>`
    :a.status==="rueckfrage"&&anfMeine(a)?kn("afAntw","Antworten")
    :a.status==="bestellt"&&(v||anfMeine(a))?`<button class="btn-tonal sm" data-act="afSt" data-id="${id}" data-v="da">Da</button>`:"";
  const vl=(a.fragen||[]).slice(-2).map(x=>`<span class="s af-vl"><b>${esc(x.art==="frage"?"Rückfrage":"Antwort")}${x.wer&&x.wer.name?" von "+esc(x.wer.name):""}:</b> ${esc(x.t)}</span>`).join("");
  const be=a.status==="bestellt"&&a.bestellt?[a.bestellt.bei&&"bei "+a.bestellt.bei,a.bestellt.liefer&&"Lieferung "+anfDatum(a.bestellt.liefer)].filter(Boolean).join(" · "):"";
  const zus=[anfBisText(a),a.wohin&&ANF_WOHIN[a.wohin]].filter(Boolean).join(" · ");
  /* erkannte Produkte (iPhone-Abgleich): Nummer für die Bestellung gleich dabei */
  const mitNr=!knapp&&(a.pos||[]).some(x=>x.pn||x.nr), posH=mitNr?(a.pos||[]).map(x=>`<span class="s af-pz">${esc(`${anfFmt(x.q)} ${x.u||""} ${x.t}`.replace(/\s+/g," ").trim())}${x.pn||x.nr?` <span class="af-pnr">· ${esc([x.pn&&x.pn!==x.t?x.pn:"",x.nr].filter(Boolean).join(" · "))}</span>`:""}</span>`).join(""):`<span class="s">${esc(anfPosText(a))}</span>`;
  return `<div class="li ruhig af-z"><span class="lt"><span class="h">${esc(anfOrt(a))}</span>${posH}
    ${knapp?"":`${zus?`<span class="s">${esc(zus)}</span>`:""}${a.notiz?`<span class="s">${esc(a.notiz)}</span>`:""}${vl}${a.status==="abgelehnt"&&a.grund?`<span class="s af-vl"><b>Grund:</b> ${esc(a.grund)}</span>`:""}`}<span class="st">${anfPill(a)}${be?`<span class="af-m">${esc(be)}</span>`:""}<span class="af-m">${esc([wer,t&&wann(t)].filter(Boolean).join(" · "))}</span></span></span>${knopf}</div>`;
}
function anfListeView(){
  if(typeof fnAn==="function"&&!fnAn("materialanf")) return `<div class="empty">${icon("lager")}<h2>Materialanforderungen sind ausgeschaltet</h2><p>Der Entwickler hat sie für alle ausgeschaltet. Vorhandene Anforderungen bleiben gespeichert.</p></div>`;
  const q=typeof nav!=="undefined"&&nav.v==="materialanf"&&typeof query!=="undefined"?String(query).trim():"";
  const A=anfAlle().filter(a=>!q||suPasst(q,anfPosText(a),anfOrt(a),a.notiz,(a.von||a.createdBy||{}).name)).sort((x,y)=>(y.statusAm||y.created||0)-(x.statusAm||x.created||0)), zwei=Date.now()-14*864e5;
  const g=st=>A.filter(a=>a.status===st&&(!["da","abgelehnt"].includes(st)||(a.statusAm||0)>=zwei));
  const teil=(st,t)=>{ const L=g(st); return L.length?`<div class="sec-lbl">${t} · ${L.length}</div>${listOf(L.map(a=>anfZeile(a)))}`:""; };
  if(q&&!A.length) return `<p class="meta">Nichts gefunden für „${esc(q)}“.</p>`;
  return `<div class="af-liste">${A.length?"":`<p class="meta">Keine Anforderungen. Material aus den Übergaben landet automatisch hier, Allgemeines (z. B. fürs Lager) über „Anfordern“.</p>`}
    ${teil("rueckfrage","Rückfrage")}${teil("angefordert","Angefordert")}${teil("bestellt","Bestellt")}${teil("da","Da (letzte 14 Tage)")}${teil("abgelehnt","Abgelehnt (letzte 14 Tage)")}</div>`;
}
function anfDialog(baustelleId){
  if(typeof fnAn==="function"&&!fnAn("materialanf")){ toast("Materialanforderungen sind ausgeschaltet"); return; }
  if(typeof pdAlle==="function"){ anfDialogIOS(baustelleId); return; }   /* neues Formular mit Abgleich überall, wo es die Produktdatenbank gibt (Max 17.12.2026) */
  const B=(DB.baustellen?[...DB.baustellen.values()]:[]).filter(b=>!b.deleted&&(b.status||"aktiv")!=="fertig").sort((a,b)=>String(a.name).localeCompare(String(b.name),"de"));
  dialog("Material anfordern",`<div class="fg1">${sf("bs","Wofür?",baustelleId||"",[["","Allgemein (Lager / Werkstatt)"],...B.map(b=>[b.id,b.name])],{form:true})}
    ${ta("pos","Was wird gebraucht? (eine Zeile pro Teil)","",{form:true,ph:"z. B.\n50 m NYM-J 3×1,5\n2 Pck Wago 221-413\n1 Rolle Isolierband"})}
    ${ta("notiz","Notiz (optional)","",{form:true,ph:"z. B. bis Donnerstag, Lieferung auf die Baustelle"})}</div>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="afOk">Anfordern</button>`);
}
function anfZeileParsen(s){ s=String(s||"").replace(/^[\s\-–•*]+/,"").trim(); if(!s) return null;
  if(typeof matZeile==="function"){ const x=matZeile(s); if(x) return {t:x.t,q:x.q,u:x.u}; }
  /* nur bekannte Einheiten – „1 Abzweigdose AP“ ist 1 Stück Abzweigdose, nicht Einheit „Abzweigdose“ (Max 17.12.2026) */
  const E=[[/^(stk|st|stück|x|×)\.?$/i,"Stück"],[/^(m|meter|lfm)$/i,"m"],[/^(m²|qm|m2)$/i,"m²"],[/^(pck|pkg|pkt|pack|packung|packungen)\.?$/i,"Packung"],[/^(rolle|rollen|rl)\.?$/i,"Rolle"],[/^(ring|ringe)$/i,"Ring"],[/^(karton|kartons|ktn)\.?$/i,"Karton"],[/^(satz|sätze|set)$/i,"Satz"],[/^(sack|säcke)$/i,"Sack"],[/^paar$/i,"Paar"]];
  const m=/^(\d+(?:[.,]\d+)?)\s*([a-zäöü²×]+\.?)?\s+(.+)$/i.exec(s); if(!m) return {t:s,q:1,u:"Stück"};
  const ein=m[2]&&E.find(([re])=>re.test(m[2])); const q=parseFloat(m[1].replace(",","."));
  return ein?{t:m[3],q,u:ein[1]}:{t:((m[2]||"")+" "+m[3]).trim(),q,u:/nym|nyy|h07|kabel(?!binder|kanal)|leitung|leerrohr/i.test(m[3]+" "+(m[2]||""))?"m":"Stück"}; }
function anfSpeichern(){
  const raw={}; document.querySelectorAll("#dlg [data-f]").forEach(e=>raw[e.dataset.f]=e.value);
  const pos=String(raw.pos||"").split("\n").map(anfZeileParsen).filter(Boolean);
  if(!pos.length){ toast("Bitte mindestens ein Teil eintragen"); return; }
  saveRec("anforderungen",{id:uid(),baustelleId:raw.bs||"",eintragId:"",pos,notiz:String(raw.notiz||"").trim(),status:"angefordert",statusAm:Date.now(),statusVon:who()},true);
  closeOverlays(); render(); toast("Angefordert – Chef und Büro sehen es in der Übersicht");
}
/* Status-Pill in der Übergabe-Karte */
function anfChip(e){ const a=e&&anfAlle().find(x=>x.eintragId===e.id); return a?anfPill(a):""; }

/* ===== Benachrichtigungen (Glocke) =====
   Kleines Fenster an der Glocke wie am Laptop: wer, was, wann; anpinnen, entfernen, als gelesen markieren.
   Berechnet aus den Daten (nichts zusätzlich gespeichert); gelesen/entfernt/angepinnt merkt sich jedes Gerät – gemeinsam für alle Apps (mlSt).
   Chef/Büro: neue Anforderungen, Übergaben, fertige Prüfprotokolle anderer + Systemhinweise (Kalibrierung, fällige Prüfungen).
   Jeder: Statusänderung der eigenen Anforderungen, mit mir geteilte Notizen. */
const ML_TAGE=14;
const ML_IC={pin:"M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z",
  weg:"M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  sys:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"};
const mlSvg=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ML_IC[k]}"/></svg>`;
const mlIch=r=>!!(r&&r.mail&&String(r.mail).toLowerCase()===String(ME.mail||"").toLowerCase());
/* gelesen/entfernt/angepinnt gilt für ALLE Apps auf diesem Gerät (gemeinsamer Speicher je Konto) – früher je App in META.ml */
const ML_ST_KEY=()=>"irrgang_ml_st|"+String(typeof ME!=="undefined"&&ME.mail||"").toLowerCase();
let ML_ST_C=null;
const mlSt=()=>{ const k=ML_ST_KEY(); if(ML_ST_C&&ML_ST_C.k===k) return ML_ST_C.s; let s=null; try{ s=JSON.parse(localStorage.getItem(k)||"null"); }catch(e){}
  if(!s){ s=META.ml||{}; } ["gel","weg","pin","arch"].forEach(x=>{ s[x]=s[x]||{}; }); ML_ST_C={k,s}; return s; };
addEventListener("storage",e=>{ if(e.key&&e.key.startsWith("irrgang_ml_st|")){ ML_ST_C=null; try{ mlGlocke(); }catch(x){} } });
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible"){ ML_ST_C=null; try{ mlGlocke(); }catch(x){} } });
function meldungenRoh(){
  if(!ME.mail) return [];
  const ab=Date.now()-ML_TAGE*864e5, L=[], v=anfVerw(), alle=k=>DB[k]?[...DB[k].values()].filter(r=>!r.deleted&&(typeof nurDemo==="function"&&nurDemo()?r.demo:(!r.demo||r.sim))):[]; /* Simulation: nur auf diesem Gerät, wird nie abgeglichen */
  const P=(id,t,von,h,s,go)=>L.push({id,t,von,h,s,go});
  /* langer Text: am Wortende kürzen und „…“ anhängen (Bugtest U6, vorher „bis in de“) */
  const mlKurz=(t,n)=>{ t=String(t).replace(/\s+/g," ").trim(); if(t.length<=n) return t; const c=t.slice(0,n), i=c.lastIndexOf(" "); return (i>n*0.6?c.slice(0,i):c).replace(/[\s,.;:–-]+$/,"")+" …"; };
  if(v){
    /* Abwesenheiten (Status): „Krank“ steht nicht in den Daten – nur „abwesend“ */
    alle("einstellungen").filter(r=>r.typ==="abw"&&r.mail&&(r.created||0)>=ab&&!mlIch(r.createdBy)).forEach(r=>{ const T=typeof team==="function"?team():[], k=String(r.mail).toLowerCase(), m=T.find(x=>String(x.mail).toLowerCase()===k), selbst=r.createdBy&&String(r.createdBy.mail||"").toLowerCase()===k;
      const d=x=>{ const t=new Date(x+"T12:00:00"); return isNaN(t)?x:t.toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"numeric"}); };
      P("abw:"+r.id,r.created,r.createdBy,selbst?"meldet sich ab":`Abwesenheit für ${m?m.name:r.mail}`,`${({urlaub:"Urlaub",schulung:"Schulung"})[r.art]||"Abwesend"}: ${d(r.von)}${r.bis&&r.bis!==r.von?" bis "+d(r.bis):""}`,{v:"start"}); });
    anfAlle().filter(a=>(a.created||0)>=ab&&!mlIch(a.createdBy)).forEach(a=>P("anf:"+a.id,a.created,a.createdBy,"fordert Material an",`${anfOrt(a)}: ${anfPosText(a)}`,{v:"materialanf"}));
    alle("eintraege").filter(e=>(e.created||0)>=ab&&!mlIch(e.createdBy)).forEach(e=>{ const b=DB.baustellen&&DB.baustellen.get(e.baustelleId);
      P("ue:"+e.id,e.created,e.createdBy,`Übergabe: ${b?b.name:"Baustelle"}`,e.stand?mlKurz(e.stand,90):"",{v:"baustelle",id:e.baustelleId}); });
    alle("pruefungen").filter(p=>p.pdfAblage&&(p.updated||0)>=ab&&!mlIch(p.updatedBy)).forEach(p=>{ const k=DB.kunden&&DB.kunden.get(p.kundeId);
      P("pr:"+p.id+":"+p.pdfAblage,p.updated,p.updatedBy,`Prüfprotokoll fertig: ${k?k.name:"Prüfung"}`,p.p&&p.p.art||"",p.standortId?{v:"standort",id:p.standortId}:null); });
    /* Systemhinweise */
    if(DB.geraete&&typeof gerKal==="function") [...DB.geraete.values()].filter(g=>!g.deleted&&!g.aus).forEach(g=>{ const k=gerKal(g); if(k&&(k.s==="ab"||k.s==="bald"))
      P("kal:"+g.id+":"+k.s+":"+(g.kal||""),Date.now()-1,null,k.s==="ab"?"Kalibrierung abgelaufen":"Kalibrierung läuft bald ab",`${gerName(g)}${g.sn?" · "+g.sn:""} – ${k.t}`,{v:"geraete"}); });
    if(typeof faellig==="function"){ const t=today(); faellig().filter(p=>p.a&&p.a.naechste&&p.a.naechste<t).slice(0,10).forEach(p=>{ const k=DB.kunden&&DB.kunden.get(p.kundeId);
      P("fae:"+p.id+":"+p.a.naechste,new Date(p.a.naechste+"T08:00:00").getTime(),null,"Wiederholungsprüfung überfällig",`${k?k.name:"Prüfung"} – fällig seit ${p.a.naechste.split("-").reverse().join(".")}`,p.standortId?{v:"standort",id:p.standortId}:null); }); }
  }
  anfAlle().filter(a=>anfMeine(a)&&a.status!=="angefordert"&&(a.statusAm||0)>=ab&&!mlIch(a.statusVon)).forEach(a=>{ const f=(a.fragen||[]).filter(x=>x.art==="frage").pop();
    P("anfst:"+a.id+":"+a.status+(a.status==="rueckfrage"?":"+(a.statusAm||0):""),a.statusAm,a.statusVon,a.status==="da"?"hat dein Material als da markiert":a.status==="rueckfrage"?"hat eine Rückfrage zu deinem Material":a.status==="abgelehnt"?"hat deine Materialanforderung abgelehnt":"hat dein Material bestellt",
      a.status==="rueckfrage"&&f?`${f.t} – ${anfOrt(a)}`:a.status==="abgelehnt"&&a.grund?`${a.grund} – ${anfOrt(a)}`:`${anfOrt(a)}: ${anfPosText(a)}${a.bestellt&&a.bestellt.liefer&&a.status==="bestellt"?" · Lieferung "+anfDatum(a.bestellt.liefer):""}`,{v:"materialanf"}); });
  if(v) anfAlle().filter(a=>a.status==="angefordert"&&(a.fragen||[]).length&&a.fragen[a.fragen.length-1].art==="antwort"&&(a.fragen[a.fragen.length-1].at||0)>=ab&&!mlIch(a.fragen[a.fragen.length-1].wer)).forEach(a=>{ const x=a.fragen[a.fragen.length-1];
    P("anfa:"+a.id+":"+x.at,x.at,x.wer,"hat deine Rückfrage beantwortet",`${x.t} – ${anfOrt(a)}`,{v:"materialanf"}); });
  /* Aufträge: mir zugewiesen, neue Notizen an meinen Aufträgen, fürs Büro neue Anfragen */
  alle("vorgaenge").forEach(v=>{ const kd=(v.kundeId&&typeof kundeOf==="function"&&kundeOf(v.kundeId)||{}).name||v.kundeName||"Auftrag", go={v:"auftraege",sel:v.id};
    if(v.typ==="meldung"){ /* Meldung aus einem Rahmenauftrag */
      const mg={ml:v.id}, was=`${kd}${typeof mlOrt==="function"&&mlOrt(v)?" · "+mlOrt(v):""}: ${v.text||""}`;
      const ZM=Array.isArray(v.zustAlle)?v.zustAlle.filter(Boolean):[];
      ZM.filter(z=>mlIch(z)&&z.von&&!mlIch(z.von)&&(z.at||0)>=ab).forEach(z=>P("mz:"+v.id+":"+z.at,z.at,z.von,"hat dir eine Meldung zugewiesen",was,mg));
      if(anfVerw()&&!mlIch(v.createdBy)&&(v.created||0)>=ab) P("mn:"+v.id,v.created,v.createdBy,"Neue Meldung",was,mg);
      if(v.fertig&&!mlIch(v.fertig.wer)&&(v.fertig.at||0)>=ab&&(anfVerw()||ZM.some(mlIch)||mlIch(v.createdBy))) P("mf:"+v.id+":"+v.fertig.at,v.fertig.at,v.fertig.wer,v.status==="ohne"?"Meldung ohne Befund abgeschlossen":"hat eine Meldung erledigt",was,mg);
      return; }
    const ZL=Array.isArray(v.zustAlle)?v.zustAlle.filter(Boolean):(v.zust?[v.zust]:[]), zIch=ZL.some(mlIch);
    ZL.filter(z=>mlIch(z)&&z.von&&!mlIch(z.von)&&(z.at||0)>=ab).forEach(z=>{ const mit=ZL.filter(x=>!mlIch(x)).map(x=>x.name).filter(Boolean);
      P("vz:"+v.id+":"+z.at,z.at,z.von,"hat dir einen Auftrag zugewiesen",`${kd}${v.anliegen?": "+v.anliegen:""}${mit.length?` · mit ${mit.join(", ")}`:""}`,go); });
    const meins=zIch||mlIch(v.createdBy);
    (v.notizen||[]).filter(n=>!mlIch(n.wer)&&(n.at||0)>=ab&&(meins||!ZL.length&&v&&anfVerw())).forEach(n=>P("vn:"+n.id,n.at,n.wer,`Notiz zu ${kd}`,n.text,go));
    if(v&&anfVerw()&&v.s&&v.s.anfrage&&!v.s.auftrag&&!v.abgelehnt&&!mlIch(v.s.anfrage.wer)&&(v.s.anfrage.at||0)>=ab) P("va:"+v.id,v.s.anfrage.at,v.s.anfrage.wer,"Neue Anfrage ans Büro",`${kd}${v.anliegen?": "+v.anliegen:""}`,go);
    /* Rückmeldungen an den, der angefragt hat (und an Zuständige/Auftraggeber): angenommen, abgelehnt, Termin, ausgeführt */
    const S=v.s||{}, anfr=(S.anfrage&&S.anfrage.wer)||v.createdBy, frisch=x=>x&&!mlIch(x.wer)&&(x.at||0)>=ab, was=`${kd}${v.anliegen?": "+v.anliegen:""}`;
    if(frisch(S.auftrag)&&mlIch(anfr)) P("vok:"+v.id+":"+S.auftrag.at,S.auftrag.at,S.auftrag.wer,"hat deine Anfrage angenommen",`${was}${S.auftrag.nr?` · SCC ${S.auftrag.nr}`:""}`,go);
    if(frisch(v.abgelehnt)&&mlIch(anfr)) P("vab:"+v.id+":"+v.abgelehnt.at,v.abgelehnt.at,v.abgelehnt.wer,"hat deine Anfrage abgelehnt",`${was}${v.abgelehnt.grund?` – ${v.abgelehnt.grund}`:""}`,go);
    if(frisch(S.termin)&&(mlIch(anfr)||zIch||(S.auftrag&&mlIch(S.auftrag.wer)))) P("vt:"+v.id+":"+S.termin.at,S.termin.at,S.termin.wer,"hat einen Termin eingetragen",`${kd} · ${S.termin.datum?S.termin.datum.split("-").reverse().join("."):""}${S.termin.zeit?` ${S.termin.zeit} Uhr`:""}${S.termin.mit?` · ${S.termin.mit}`:""}`,go);
    if(frisch(S.ausgefuehrt)&&(anfVerw()||mlIch(anfr)||(S.auftrag&&mlIch(S.auftrag.wer)))) P("vx:"+v.id+":"+S.ausgefuehrt.at,S.ausgefuehrt.at,S.ausgefuehrt.wer,"hat einen Auftrag als ausgeführt gemeldet",was,go); });
  /* Wünsche: Entwickler erfährt Neues, der Absender die Antwort */
  alle("wuensche").filter(w=>!w.inId).forEach(w=>{ const go={v:"wuensche"};
    if(typeof istEntwickler==="function"&&istEntwickler()&&!mlIch(w.von)&&(w.created||0)>=ab) P("wu:"+w.id,w.created,w.von,w.art==="fehler"?"hat einen Fehler gemeldet":w.art==="lob"?"hat Lob dagelassen":"hat einen Wunsch eingetragen",w.titel||"",go);
    if(mlIch(w.von)&&w.statusVon&&!mlIch(w.statusVon)&&(w.statusAm||0)>=ab){ const st={neu:"Neu",geplant:"Geplant",arbeit:"In Arbeit",fertig:"Umgesetzt",nein:"Abgelehnt"}[w.status||"neu"];
      P("wus:"+w.id+":"+w.statusAm,w.statusAm,w.statusVon,"hat deinen Eintrag beantwortet",`${w.titel||""} – ${st}${w.antwort?`: ${w.antwort}`:""}`,go); } });
  /* Erinnerungen am Kunden (CRM): am Tag X beim Zuständigen in der Glocke, bis sie erledigt ist */
  { const hT=(d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`)(new Date());
    alle("kverlauf").filter(e=>e.erin&&e.erin.am&&!e.erin.erledigt&&e.erin.am<=hT&&mlIch(e.erin.wer)).forEach(e=>{ const k=DB.kunden&&DB.kunden.get(e.kundeId);
      P("ke:"+e.id+":"+e.erin.am,new Date(e.erin.am+"T08:00:00").getTime(),e.createdBy,`Erinnerung: ${k?k.name:"Kunde"}`,mlKurz(e.text||"Melden",90),{v:"kunde",id:e.kundeId}); }); }
  alle("notizen").filter(n=>!mlIch(n.createdBy)&&(n.sicht==="firma"||(n.sicht==="personen"&&(n.personen||[]).map(x=>String(x).toLowerCase()).includes(String(ME.mail).toLowerCase())))&&(n.updated||0)>=ab)
    .forEach(n=>P("no:"+n.id,n.updated,n.createdBy,"hat eine Notiz geteilt",n.titel||"Notiz",{v:"notizen"}));
  return L;
}
function meldungen(){ const S=mlSt(); return meldungenRoh().filter(m=>!S.weg[m.id]).sort((a,b)=>(S.pin[b.id]?1:0)-(S.pin[a.id]?1:0)||b.t-a.t); }
const mlNeu=()=>{ const S=mlSt(); return meldungen().filter(m=>!S.gel[m.id]).length; };
function mlGlocke(){ setTimeout(()=>{ try{ mlMelden(); }catch(e){} },0); const b=document.getElementById("glBtn"); if(!b) return; const n=ME.mail?mlNeu():0;
  b.dataset.act="mlAuf"; b.removeAttribute("data-v");
  b.hidden=!ME.mail||nav.v==="login"; const z=document.getElementById("glN"); if(z){ z.textContent=n>9?"9+":String(n); z.hidden=!n; } b.setAttribute("aria-label",n?`${n} neue Benachrichtigungen`:"Benachrichtigungen");
  if(document.getElementById("mlPop")) mlFuellen(); if(typeof seitenFussText==="function") seitenFussText(); }
function mlAv(m){
  if(!m.von) return `<span class="ml-av sys">${mlSvg("sys")}</span>`;
  const p=typeof profilVon==="function"&&profilVon(m.von.mail);
  return p&&p.bild?`<span class="ml-av" style="background-image:url('${p.bild}')"></span>`:`<span class="ml-av">${esc(initials(m.von.name||"?"))}</span>`; }
function mlName(m){ if(!m.von) return "System"; const p=typeof profilVon==="function"&&profilVon(m.von.mail), v=p&&[p.vorname,p.nachname].filter(Boolean).join(" "); return v||m.von.name||"Jemand"; }
/* Kategorien: am PC als Spalte links, auf iPad und Handy als wischbare Chip-Zeile. „Meldungen“ zeigt die offenen
   Meldungen aus Rahmenaufträgen selbst (antippbar, mit Punkt, wenn es dazu etwas Neues gibt). */
const ML_KAT=[["alle","Alle"],["meldung","Meldungen"],["auftrag","Aufträge"],["material","Material"],["baustelle","Baustellen"],["pruefung","Prüfungen und Geräte"],["wunsch","Wünsche"]];
const ML_KAT_VON={mz:"meldung",mn:"meldung",mf:"meldung",vz:"auftrag",vn:"auftrag",va:"auftrag",vok:"auftrag",vab:"auftrag",vt:"auftrag",vx:"auftrag",anf:"material",anfst:"material",anfa:"material",ue:"baustelle",no:"baustelle",pr:"pruefung",fae:"pruefung",kal:"pruefung",wu:"wunsch",wus:"wunsch"};
const mlKatVon=id=>ML_KAT_VON[String(id).split(":")[0]]||"alle";
const mlHatMeldungen=()=>typeof mlFilter==="function"&&!!DB.vorgaenge&&[...DB.vorgaenge.values()].some(v=>v.rahmen&&!v.deleted);
/* Meldung angetippt ⇒ alles Neue dazu als gelesen */
function mlGelesenFuer(mid){ const S=mlSt(); let ch=false; meldungen().forEach(x=>{ if(x.id.split(":")[1]===mid&&mlKatVon(x.id)==="meldung"&&!S.gel[x.id]){ S.gel[x.id]=1; ch=true; } }); if(ch){ mlStSpeichern(); mlGlocke(); mlFuellen(); } }
/* Benachrichtigungen sind eine eigene Seite („meldungen“, in allen Apps mit Glocke) – mehr Platz als das frühere Fenster */
let ML_VON=null;
/* Live-Einträge (KNX zu zweit, Parkzeit): eigener Block ganz oben, nicht löschbar */
function liveBlock(){ const it=[typeof kxLiveEintrag==="function"?kxLiveEintrag():"",typeof parkLiveEintrag==="function"?parkLiveEintrag():""].join("");
  return it?`<section class="kx-live-sek" aria-label="Live"><div class="kx-live-lbl"><i></i>Live</div>${it}</section>`:""; }
/* Glocke: grün, solange etwas live läuft; rot pulsierend, wenn etwas zu tun ist (nicht, wenn man gerade auf der passenden Seite steht) */
function liveGlocke(){ const gl=document.getElementById("glBtn"); if(!gl) return; let live=false, warn=false;
  if(typeof KX_PROG!=="undefined"&&KX_PROG.rolle&&typeof kxHandy==="function"&&kxHandy()&&!kxImReiter()){ if(KX_PROG.stat&&KX_PROG.stat.warn) warn=true; else live=true; }
  const p=typeof parkZustand==="function"?parkZustand():null; if(p&&!p.hier){ if(p.warn) warn=true; else live=true; }
  gl.classList.toggle("kx-gl-warn",warn); gl.classList.toggle("kx-gl-live",live&&!warn); }
function mlFuellen(){
  const pop=document.getElementById("mlPop"), seite=document.getElementById("mlSeite"); if(!pop&&!seite) return; const S=mlSt(), L=meldungen(), neu=L.filter(m=>!S.gel[m.id]).length;
  const live=liveBlock();
  const zeile=m=>`<div class="ml-it${S.gel[m.id]?"":" neu"}${S.pin[m.id]?" ml-gepinnt":""}" data-act="mlKlick" data-id="${esc(m.id)}" role="button" tabindex="0">${mlAv(m)}
    <span class="ml-tx"><span class="ml-k"><b>${esc(mlName(m))}</b>${S.pin[m.id]?`<span class="ml-pinz" title="Angepinnt">${mlSvg("pin")}</span>`:""}<span class="ml-zeit">${esc(wann(m.t))}</span>${S.gel[m.id]?"":`<i class="ml-punkt" aria-label="ungelesen"></i>`}</span>
      <span class="ml-h">${esc(m.h)}</span>${m.s?`<span class="ml-s">${esc(m.s)}</span>`:""}</span>
    <span class="ml-ak"><button class="ml-b${S.pin[m.id]?" an":""}" data-act="mlPin" data-id="${esc(m.id)}" aria-label="${S.pin[m.id]?"Nicht mehr anpinnen":"Anpinnen"}" title="${S.pin[m.id]?"Nicht mehr anpinnen":"Anpinnen"}">${mlSvg("pin")}</button>
    <button class="ml-b" data-act="mlWeg" data-id="${esc(m.id)}" aria-label="Entfernen" title="Entfernen">${mlSvg("weg")}</button></span></div>`;
  /* Kategorien nur auf der Seite */
  const K=seite?ML_KAT.filter(([k])=>k==="alle"||(k==="meldung"?mlHatMeldungen():L.some(m=>mlKatVon(m.id)===k))):[];
  let kat=META.mlKat||"alle"; if(!K.some(x=>x[0]===kat)) kat="alle";
  const ungel=k=>L.filter(m=>!S.gel[m.id]&&(k==="alle"||mlKatVon(m.id)===k)).length;
  const kats=K.length>1?`<nav class="ml-kats" aria-label="Kategorien">${K.map(([k,t])=>{ const n=ungel(k); return `<button class="ml-kat" data-act="mlKat" data-v="${k}" aria-pressed="${k===kat}"><span>${esc(t)}</span>${n?`<i>${n>99?"99+":n}</i>`:""}</button>`; }).join("")}</nav>`:"";
  if(seite&&kat!=="meldung"&&typeof mlIos==="function"&&mlIos()){ seite.innerHTML=`<div class="ml-wrap mli">${live}${mlIosHtml(L,S,K)}</div>`; if(pop) pop.innerHTML=""; return; }
  if(seite&&kat==="meldung"){ /* die Meldungen selbst */
    const neuIds=new Set(L.filter(m=>!S.gel[m.id]&&mlKatVon(m.id)==="meldung").map(m=>m.id.split(":")[1]));
    const f=META.mlF||"offen", M=mlFilter(f), G=new Map(); (f==="fertig"?M.slice(0,60):M).forEach(m=>{ if(!G.has(m.rahmenId)) G.set(m.rahmenId,[]); G.get(m.rahmenId).push(m); });
    const fch=`<div class="chips vg-chips ml-fch">${ML_F.map(([k,tx])=>`<button class="chip" data-act="vgMlF" data-v="${k}" aria-pressed="${f===k}">${esc(tx)}${k==="fertig"?"":`<span class="chip-n">${mlFilter(k).length}</span>`}</button>`).join("")}</div>`;
    const leer={offen:"Keine offenen Meldungen.",frei:"Alle offenen Meldungen haben einen Zuständigen.",mein:"Dir ist keine offene Meldung zugeordnet.",spaeter:"Nichts zurückgestellt.",fertig:"Noch nichts abgeschlossen."}[f];
    const inhalt=fch+([...G].map(([rid,R])=>{ const r=DB.vorgaenge.get(rid);
      return `<div class="sec-row"><div class="sec-lbl">${esc(vgKunde(r))} · Rahmenauftrag${r.s&&r.s.auftrag&&r.s.auftrag.nr?` · SCC ${esc(r.s.auftrag.nr)}`:""}</div><span class="ab-btns"><button class="ab-ic" data-act="vgMlNeu" data-id="${esc(rid)}" aria-label="Meldung erfassen" title="Meldung erfassen">${icon("add")}</button></span></div>${R.map(m=>mlZeile(m,neuIds.has(m.id))).join("")}`; }).join("")||`<p class="meta" style="margin:16px 4px">${leer}</p>`);
    seite.innerHTML=`<div class="ml-wrap">${live}${kats}<div class="ml-inhalt">${inhalt}</div></div>`; if(pop) pop.innerHTML=""; return; }
  const LK=kat==="alle"?L:L.filter(m=>mlKatVon(m.id)===kat), neuK=LK.filter(m=>!S.gel[m.id]).length;
  const pin=LK.filter(m=>S.pin[m.id]), rest=LK.filter(m=>!S.pin[m.id]);
  const html=`<div class="ml-kopf"><b>${seite?`${neuK?`${neuK} neu`:"Keine neuen"}`:"Benachrichtigungen"}</b>${neuK?`<button class="ml-alle" data-act="mlAlleGel">Alle gelesen</button>`:""}</div>
    <div class="ml-liste">${LK.length?`${pin.length?`<div class="ml-gr">Angepinnt</div>${pin.map(zeile).join("")}${rest.length?`<div class="ml-gr">Neueste</div>`:""}`:""}${rest.map(zeile).join("")}`
      :`<div class="ml-leer"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg><span>Aktuell keine Benachrichtigungen</span></div>`}</div>
    ${Object.keys(S.weg).length?`<div class="ml-fuss"><button class="btn-text" data-act="mlWiederher">Entfernte wieder anzeigen</button></div>`:""}`;
  if(pop) pop.innerHTML=live+html; if(seite) seite.innerHTML=`<div class="ml-wrap">${live}${kats}<div class="ml-inhalt">${html}</div></div>`;
}
function mlAuf(){ mlZu(); if(nav.v==="meldungen"){ go(ML_VON||{v:"start"}); return; } ML_VON=nav; go({v:"meldungen"}); }
function mlPlatz(){ const pop=document.getElementById("mlPop"), z=document.querySelector("#seitenFuss:not([hidden]) .sf-gl"), b=z||document.getElementById("glBtn"); if(!pop||!b) return; const r=b.getBoundingClientRect();
  if(z){ /* PC: Zeile „Benachrichtigungen“ unten in der Seitenleiste – Fenster öffnet nach oben rechts daneben */
    pop.style.top="auto"; pop.style.right="auto"; pop.style.left=Math.round(r.right+12)+"px"; pop.style.bottom=Math.max(8,Math.round(innerHeight-r.bottom))+"px"; return; }
  pop.style.bottom=""; pop.style.left=""; pop.style.top=Math.round(r.bottom+8)+"px"; pop.style.right=Math.max(8,Math.round(innerWidth-r.right-8))+"px"; }
function mlZu(){ const p=document.getElementById("mlPop"); if(p) p.remove(); }
function mlStSpeichern(){ /* nicht nach „gibt es hier noch“ ausdünnen – andere Apps kennen andere Meldungen; nur die Menge begrenzen */ const S=mlSt();
  ["gel","weg"].forEach(k=>{ const ks=Object.keys(S[k]); if(ks.length>1500) ks.slice(0,ks.length-1500).forEach(id=>delete S[k][id]); });
  try{ localStorage.setItem(ML_ST_KEY(),JSON.stringify(S)); }catch(e){} }
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest('[data-act="mlKat"],[data-act="mlAuf"],[data-act="mlKlick"],[data-act="mlPin"],[data-act="mlWeg"],[data-act="mlAlleGel"],[data-act="mlWiederher"]');
  if(!b){ const p=document.getElementById("mlPop"); if(p&&!p.contains(e.target)) mlZu(); return; }
  e.stopPropagation(); e.preventDefault(); const a=b.dataset.act, id=b.dataset.id, S=mlSt();
  if(a==="mlAuf") return mlAuf();
  if(a==="mlKat"){ META.mlKat=b.dataset.v; metaSave(); mlFuellen(); return; }
  if(a==="mlPin"){ if(S.pin[id]) delete S.pin[id]; else S.pin[id]=1; }
  else if(a==="mlWeg"){ S.weg[id]=1; delete S.pin[id]; S.gel[id]=1; }
  else if(a==="mlAlleGel"){ const k=META.mlKat||"alle"; meldungen().filter(m=>k==="alle"||mlKatVon(m.id)===k).forEach(m=>S.gel[m.id]=1); }
  else if(a==="mlWiederher"){ S.weg={}; }
  else if(a==="mlKlick"){ S.gel[id]=1; mlStSpeichern(); const m=meldungen().find(x=>x.id===id); mlZu(); mlGlocke(); if(m&&m.go) mlGo(m.go); else mlFuellen(); return; }
  mlStSpeichern(); mlFuellen(); mlGlocke();
},true);
document.addEventListener("keydown",e=>{ if(e.key==="Escape") mlZu(); });
addEventListener("resize",mlPlatz);
/* Ziel öffnen: in der Übersicht gibt es Baustellen/Notizen nicht als Ansicht ⇒ Baustelle-App */
function mlGo(z){
  if(z&&z.ml){ /* Meldung aus einem Rahmenauftrag: in der Kategorie „Meldungen“ öffnen */ META.mlKat="meldung"; metaSave(); if(nav.v!=="meldungen"){ ML_VON=nav; go({v:"meldungen"}); } else mlFuellen();
    const m=DB.vorgaenge&&DB.vorgaenge.get(z.ml), r=m&&DB.vorgaenge.get(m.rahmenId); if(r&&typeof mlDialog==="function") setTimeout(()=>mlDialog(r,m),0); return; }
  if(["baustelle","notizen"].includes(z.v)&&typeof notizenView!=="function"){ location.href="../baustelle/"; return; }
  if(typeof ML_FREMD!=="undefined"&&ML_FREMD[z.v]){ location.href=ML_FREMD[z.v]; return; }   /* z. B. Aufträge in EVSE/Gebäudetechnik → Übersicht */
  go(z); }
function meldungenView(){ setTimeout(mlFuellen,0); return `<div class="narrow"><div class="ml-seite" id="mlSeite"></div></div>`; }

/* ===== Neue Meldungen ankündigen =====
   App im Vordergrund: kleines Banner oben (Antippen öffnet, verschwindet nach ein paar Sekunden).
   App offen, aber im Hintergrund (anderes Fenster, anderer Tab, minimiert): Benachrichtigung vom System (Windows/macOS/iPad-Home-Bildschirm-App),
   wenn auf diesem Gerät eingeschaltet. Läuft ohne Server – geht also nur, solange die App irgendwo offen ist.
   Was schon angekündigt wurde, merkt sich das Gerät (je Konto); beim allerersten Mal wird nichts nachgeholt. */
const ML_GEZ="irrgang_ml_gezeigt|", ML_PUSH="irrgang_ml_push";
const mlLs=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } };
const mlKannSys=()=>"Notification" in window;
const mlPushAn=()=>mlLs(ML_PUSH)==="1"&&mlKannSys()&&Notification.permission==="granted";
function mlMelden(){ if(!ME||!ME.mail||(typeof nav!=="undefined"&&nav.v==="login")) return;
  const key=ML_GEZ+String(ME.mail).toLowerCase(); let G=null; try{ G=JSON.parse(mlLs(key)||"null"); }catch(e){}
  const S=mlSt(), L=meldungen().filter(m=>!S.gel[m.id]&&m.von&&!String(m.id).includes("demo-"));
  /* erstes Mal auf diesem Gerät: erst nach dem ersten Abgleich den Stand merken, sonst würde alles Geholte als „neu“ aufpoppen */
  if(!Array.isArray(G)){ if(typeof SYNC_ON!=="undefined"&&SYNC_ON&&!(META.sync&&META.sync.last)) return; mlLs(key,JSON.stringify(L.map(m=>m.id))); return; }
  const set=new Set(G), neu=L.filter(m=>!set.has(m.id));
  if(!neu.length) return;
  mlLs(key,JSON.stringify([...G,...neu.map(m=>m.id)].slice(-400)));
  const frisch=neu.filter(m=>Date.now()-(m.t||0)<12*36e5); if(!frisch.length) return;
  const vorne=document.visibilityState==="visible"&&document.hasFocus();
  /* Ob Windows/macOS gerade stumm sind („Nicht stören“), kann eine Webseite nicht erfahren – dann bleibt nur die Zahl an der Glocke. */
  /* nur eins von beiden: geht die Systemmeldung raus, kein Banner in der App; ist sie aus, blockiert oder schlägt fehl, das Banner (bleibt stehen, bis man es sieht) */
  if(!vorne&&mlPushAn()){ mlSystem(frisch).then(ok=>{ if(!ok) mlBanner(frisch,true); }); return; }
  mlBanner(frisch,!vorne); }
function mlOeffnenId(id){ document.getElementById("mlBan")?.remove(); if(id==="test") return; const S=mlSt(), m=id&&meldungen().find(x=>x.id===id);
  if(!m){ mlAuf(); return; } S.gel[id]=1; mlStSpeichern(); mlGlocke(); if(m.go) mlGo(m.go); }
let mlBanT=null;
function mlBanner(neu,bleibt){ document.getElementById("mlBan")?.remove(); clearTimeout(mlBanT); const m=neu[0], n=neu.length;
  const d=document.createElement("div"); d.id="mlBan"; d.className="ml-ban"; d.setAttribute("role","status");
  d.innerHTML=`<button type="button" class="ml-ban-in" data-ban="${esc(n===1?m.id:"")}">${n===1?mlAv(m):`<span class="ml-av">${n}</span>`}
    <span class="ml-tx"><span class="ml-k"><b>${esc(n===1?mlName(m):`${n} neue Benachrichtigungen`)}</b><span class="ml-zeit">jetzt</span></span>
    <span class="ml-h">${esc(n===1?m.h:neu.slice(0,3).map(x=>`${mlName(x)}: ${x.h}`).join(" · "))}</span>${n===1&&m.s?`<span class="ml-s">${esc(m.s)}</span>`:""}</span></button>
    <button type="button" class="ml-ban-x" aria-label="Schließen" title="Schließen">${mlSvg("weg")}</button>`;
  document.body.appendChild(d);
  /* Zeit läuft erst, wenn man hinschaut; Maus drüber hält das Banner */
  const weg=()=>{ d.classList.add("geht"); setTimeout(()=>d.remove(),220); };
  if(bleibt) d.classList.add("bleibt");
  const start=()=>{ clearTimeout(mlBanT); if(!bleibt&&document.visibilityState==="visible") mlBanT=setTimeout(weg,n===1?7000:9000); };
  d.addEventListener("pointerenter",()=>clearTimeout(mlBanT)); d.addEventListener("pointerleave",start);
  d.addEventListener("click",e=>{ e.stopPropagation(); if(e.target.closest(".ml-ban-x")){ weg(); return; } const b=e.target.closest("[data-ban]"); if(b) mlOeffnenId(b.dataset.ban); });
  const sicht=()=>{ if(!document.body.contains(d)){ document.removeEventListener("visibilitychange",sicht); return; } start(); };
  document.addEventListener("visibilitychange",sicht); start(); }
/* Symbol der Systemmeldung: bei einer Meldung von einer Person deren Profilbild (rund), sonst die Initialen auf rotem Kreis;
   Sammel- und Systemmeldungen bekommen das App-Symbol mit abgerundeten Ecken statt der eckigen weißen Kachel. */
async function mlSysIcon(m,n){ const S=192, c=document.createElement("canvas"); c.width=c.height=S; const x=c.getContext("2d");
  const bildLaden=src=>new Promise(ok=>{ if(!src) return ok(null); const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>ok(null); i.src=src; });
  const p=n===1&&m.von&&typeof profilVon==="function"?profilVon(m.von.mail):null, foto=p&&p.bild?await bildLaden(p.bild):null;
  if(n===1&&m.von){ x.beginPath(); x.arc(S/2,S/2,S/2,0,Math.PI*2); x.closePath(); x.clip();
    if(foto){ const k=Math.max(S/foto.width,S/foto.height), w=foto.width*k, h=foto.height*k; x.drawImage(foto,(S-w)/2,(S-h)/2,w,h); }
    else { x.fillStyle="#E11D2F"; x.fillRect(0,0,S,S); x.fillStyle="#fff"; x.font="700 76px system-ui,Segoe UI,Arial"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(initials(mlName(m)),S/2,S/2+4); } }
  else { const app=await bildLaden((document.querySelector('link[rel="apple-touch-icon"]')||document.querySelector('link[rel~="icon"]')||{}).href); if(!app) return "";
    const r=S*.225; x.beginPath(); x.moveTo(r,0); x.arcTo(S,0,S,S,r); x.arcTo(S,S,0,S,r); x.arcTo(0,S,0,0,r); x.arcTo(0,0,S,0,r); x.closePath(); x.clip(); x.drawImage(app,0,0,S,S); }
  try{ return c.toDataURL("image/png"); }catch(e){ return ""; } }
async function mlSystem(neu){ const m=neu[0], n=neu.length;
  const titel=n===1?(m.von?`${mlName(m)} ${m.h}`:m.h):`${n} neue Benachrichtigungen`, text=n===1?(m.s||""):neu.slice(0,4).map(x=>`${mlName(x)}: ${x.h}`).join("\n");
  const ic=await mlSysIcon(m,n)||(document.querySelector('link[rel="apple-touch-icon"]')||{}).href, id=n===1?m.id:"", tag="irrgang-"+(id||"mehr");
  /* zuerst über den Service Worker (geht auch am iPad als Home-Bildschirm-App), sonst direkt */
  mlFehler="";
  try{ const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration(); if(r&&r.showNotification){ await r.showNotification(titel,{body:text,icon:ic,tag,renotify:true,data:{ml:id}}); mlWeg="Service Worker"; return true; } mlFehler="kein Service Worker"; }catch(e){ mlFehler="Service Worker: "+(e&&e.message||e); }
  try{ const no=new Notification(titel,{body:text,icon:ic,tag}); no.onclick=()=>{ try{ window.focus(); }catch(e){} no.close(); mlOeffnenId(id); }; mlWeg="direkt"; return true; }catch(e){ mlFehler+=" · direkt: "+(e&&e.message||e); return false; } }
let mlFehler="", mlWeg="";
navigator.serviceWorker&&navigator.serviceWorker.addEventListener("message",e=>{ if(e.data&&"ml" in e.data) mlOeffnenId(e.data.ml); });
setInterval(mlMelden,10000);
/* Schalter in „Mehr“ */
IC.glocke=IC.glocke||"M12 22c1.1 0 2-.9 2-2h-4a2 2 0 0 0 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z";  /* auch in EVSE und Gebäudetechnik (Max 02.12.2026: alle Apps gleich) */
function mlGeraetZeile(){ const geht=mlKannSys(), verw=geht&&Notification.permission==="denied", an=mlPushAn();
  const sub=!geht?"Dieser Browser kann keine Benachrichtigungen zeigen – am iPad die App vom Home-Bildschirm öffnen"
    :verw?"Im Browser blockiert – über das Schloss neben der Adresse wieder erlauben"
    :an&&/Windows/.test(navigator.userAgent)?"An – kommt nichts, unter Windows › Benachrichtigungen Chrome und die App erlauben, „Nicht stören“ aus"
    :"Neue Aufträge, Zuweisungen und Notizen auch melden, wenn die App im Hintergrund offen ist";
  return `<div class="li" role="button" tabindex="0" data-act="mlPushUm"><span class="av">${icon("glocke")}</span><span class="lt"><span class="h">Benachrichtigungen auf diesem Gerät</span><span class="s">${esc(sub)}</span></span><span class="schalter${an?" an":""}" aria-hidden="true"><i></i></span></div>
`; }
document.addEventListener("click",async e=>{ const b=e.target.closest&&e.target.closest('[data-act="mlPushUm"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  /* nur den Umschalter umstellen statt die ganze Seite neu zu bauen – sonst flackert sie (Max 18.12.2026) */
  const sw=on=>{ const s=b.querySelector(".schalter"); if(s) s.classList.toggle("an",on); };
  if(mlPushAn()){ mlLs(ML_PUSH,"0"); sw(false); toast("Benachrichtigungen auf diesem Gerät aus"); return; }
  if(!mlKannSys()){ toast("Dieser Browser kann keine Benachrichtigungen zeigen"); return; }
  let p=Notification.permission; if(p==="default"){ try{ p=await Notification.requestPermission(); }catch(x){} }
  if(p==="granted"){ mlLs(ML_PUSH,"1"); sw(true); toast("Benachrichtigungen an – du bekommst Bescheid, auch wenn die App im Hintergrund ist"); }
  else { render(); toast("Nicht erlaubt – im Browser bei dieser Seite Benachrichtigungen erlauben"); } },true);

/* Tests: in 10 Sekunden oder in 60 Minuten. Der lange Test merkt sich den Zeitpunkt im Gerät und prüft alle 15 Sekunden,
   ob er fällig ist – so sieht man, ob die App im Hintergrund weiterläuft (Text sagt, wie verspätet sie kam bzw. dass die App zwischendurch beendet war). */
const ML_TEST="irrgang_ml_test";
const mlUhr=t=>new Date(t).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});
function mlTestLesen(){ try{ return JSON.parse(mlLs(ML_TEST)||"null"); }catch(e){ return null; } }
async function mlTestZeigen(h,txt){ const m={id:"test",von:null,h,s:txt,t:Date.now()}; let sys=false; if(mlPushAn()) sys=await mlSystem([m]);
  if(!sys) mlBanner([m],!(document.visibilityState==="visible"&&document.hasFocus()));
  if(typeof labTestMerk==="function") labTestMerk(h,sys?`Systemmeldung (${mlWeg})`:mlPushAn()?"nur Banner – Systemmeldung fehlgeschlagen":"Banner in der App (Schalter aus)",mlPushAn()&&!sys?mlFehler||"unbekannt":"");
  if(mlPushAn()&&!sys) toast("Systemmeldung fehlgeschlagen: "+(mlFehler||"unbekannt")); }
const mlLaeuftSeit=Date.now();
function mlTestPruefen(){ const T=mlTestLesen(); if(!T||Date.now()<T.f) return; mlLs(ML_TEST,"");
  const zu=Math.round((Date.now()-T.f)/60000), neu=T.start<mlLaeuftSeit-1000? false : true;
  const wie=T.min>=60?`${T.min/60} Std.`:`${T.min} Min.`;
  const txt=`Gestartet ${mlUhr(T.start)}, fällig ${mlUhr(T.f)}, gekommen ${mlUhr(Date.now())}`+(!neu?` – erst beim Öffnen der App gekommen (${zu} Min. später), die App war zwischendurch beendet`:zu>=2?` – ${zu} Min. verspätet, die App war so lange angehalten`:" – pünktlich");
  mlTestZeigen(`Test nach ${wie}`,txt); }
setInterval(mlTestPruefen,15000); setTimeout(mlTestPruefen,3000);
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible") setTimeout(mlTestPruefen,500); });
function mlTestZeile(){ const T=mlTestLesen(), lang=T&&T.min>=60;
  return `<div class="li" role="button" tabindex="0" data-act="mlTest" data-min="0"><span class="av">${icon("send")}</span><span class="lt"><span class="h">Test-Benachrichtigung</span><span class="s">Kommt nach 10 Sekunden – vorher die App in den Hintergrund legen oder das Fenster minimieren</span></span>${icon("chev")}</div>
`; }  /* Langzeit-Test (60 Min.) aus dem Labor genommen (Max 02.12.2026) */
/* Diagnose: zeigt, woran es liegt, wenn am PC nichts erscheint */
function mlDiagZeile(){ return `<div class="li" role="button" tabindex="0" data-act="mlDiag"><span class="av">${icon("info")}</span><span class="lt"><span class="h">Benachrichtigungen prüfen</span><span class="s">Zeigt Erlaubnis, Schalter und sendet sofort eine Meldung</span></span>${icon("chev")}</div>`; }
document.addEventListener("click",async e=>{ const b=e.target.closest&&e.target.closest('[data-act="mlDiag"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  const sw=navigator.serviceWorker?await navigator.serviceWorker.getRegistration().catch(()=>null):null, win=/Windows/.test(navigator.userAgent), mac=/Macintosh/.test(navigator.userAgent)&&!("ontouchend" in document);
  const app=matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: window-controls-overlay)").matches;
  const z=[["Browser kann Meldungen",mlKannSys()?"ja":"nein"],["Erlaubnis",mlKannSys()?({granted:"erlaubt",denied:"blockiert",default:"noch nicht gefragt"}[Notification.permission]):"–"],
    ["Schalter in „Mehr“",mlLs(ML_PUSH)==="1"?"an":"aus"],["Service Worker",sw?"aktiv":"fehlt"],["Läuft als",app?"installierte App":"Browser-Tab"]];
  let ok=false; if(mlKannSys()&&Notification.permission==="granted") ok=await mlSystem([{id:"test",von:null,h:"Prüfung",s:"Wenn du das siehst, klappen Benachrichtigungen auf diesem Gerät.",t:Date.now()}]);
  z.push(["Testmeldung",mlKannSys()&&Notification.permission==="granted"?(ok?`abgeschickt (${mlWeg})`:`Fehler: ${mlFehler}`):"nicht möglich ohne Erlaubnis"]);
  if(typeof labTestMerk==="function") labTestMerk("Prüfung (sofort)",ok?`Systemmeldung (${mlWeg})`:"keine Systemmeldung",mlKannSys()&&Notification.permission==="granted"&&!ok?mlFehler:mlKannSys()&&Notification.permission==="granted"?"":"keine Erlaubnis");
  const tipp=win?`<p><b>Kam trotz „abgeschickt“ nichts an?</b> Dann hält Windows sie zurück:</p><ul><li>Windows-Einstellungen › System › Benachrichtigungen: oben „Benachrichtigungen“ an, darunter <b>Google Chrome</b>${app?" und <b>"+esc(document.title.split(" · ")[0])+"</b>":""} an</li><li>„Nicht stören“ bzw. „Fokus“ aus</li><li>In Chrome: Einstellungen › Datenschutz › Website-Einstellungen › Benachrichtigungen – diese Seite muss erlaubt sein</li></ul>`
    :mac?`<p><b>Kam trotz „abgeschickt“ nichts an?</b> Systemeinstellungen › Mitteilungen › Google Chrome (bzw. die App) erlauben, „Nicht stören“/Fokus aus.</p>`:`<p>Kam trotz „abgeschickt“ nichts an, blockiert das Betriebssystem die Meldungen (Einstellungen › Mitteilungen).</p>`;
  dialog("Benachrichtigungen prüfen",`<div class="list">${z.map(([k,v])=>`<div class="li"><span class="lt"><span class="h">${esc(v)}</span><span class="s">${esc(k)}</span></span></div>`).join("")}</div><div style="margin-top:12px">${tipp}</div>`,`<button class="btn-text" data-act="cancel">Schließen</button>`); },true);
let mlTestT=null;
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="mlTest"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  const min=+b.dataset.min||0, hin=mlPushAn()?"":" – für Meldungen im Hintergrund oben „Benachrichtigungen auf diesem Gerät“ einschalten";
  if(min){ const T=mlTestLesen(); if(T&&T.min>=60){ mlLs(ML_TEST,""); render(); toast("Langzeit-Test abgebrochen"); return; }
    const jetzt=Date.now(); mlLs(ML_TEST,JSON.stringify({start:jetzt,f:jetzt+min*60000,min})); render(); toast(`Langzeit-Test läuft – kommt um ${mlUhr(jetzt+min*60000)}${hin}`); return; }
  clearTimeout(mlTestT); toast(mlPushAn()?"Kommt in 10 Sekunden – jetzt App wechseln oder Fenster minimieren":"Kommt in 10 Sekunden als Banner"+hin);
  mlTestT=setTimeout(()=>mlTestZeigen("Test-Benachrichtigung","So sieht eine Meldung aus – bei echten Meldungen öffnet Antippen den Auftrag."),10000); },true);

/* ===== Simulation: kompletter Auftragsablauf mit echten Benachrichtigungen (nur Entwickler) =====
   Legt Vorgänge nur auf diesem Gerät an (demo + sim: werden nie abgeglichen) und spielt Kollegen nach:
   1. Kollege stellt eine Anfrage ans Büro – du erteilst (oder lehnst ab) selbst unter „Aufträge“
   2. Chef nimmt deine eigene Anfrage an   3. Chef weist dir einen Auftrag zu   4. Chef lehnt eine andere Anfrage von dir ab
   5. nach deiner Bestätigung trägt ein Kollege den Termin ein   6. … und meldet ihn als ausgeführt   7. Notiz zu deinem Auftrag
   Die Schritte laufen weiter, wenn die App im Hintergrund ist – so sieht man die Meldungen wie im echten Betrieb. */
const SIM_KEY="irrgang_sim";
const simDel=id=>{ if(typeof dbDelHard==="function") return dbDelHard("vorgaenge",id); DB.vorgaenge.delete(id); try{ dbOf("vorgaenge").transaction("vorgaenge","readwrite").objectStore("vorgaenge").delete(id); }catch(e){} };
const simLesen=()=>{ try{ return JSON.parse(mlLs(SIM_KEY)||"null"); }catch(e){ return null; } };
const simSchreiben=S=>mlLs(SIM_KEY,S?JSON.stringify(S):"");
function simLeute(){ const T=(typeof team==="function"?team():[]).filter(m=>m.mail&&!mlIch(m)), w=m=>({name:m.name,mail:m.mail});
  const chef=T.find(m=>/^info@/.test(m.mail))||T[0]||{name:"J. Irrgang",mail:"info@elektro-irrgang.de"}, rest=T.filter(m=>m!==chef);
  return {chef:w(chef),a:w(rest[0]||{name:"M. Seipp",mail:"m.seipp@elektro-irrgang.de"}),b:w(rest[1]||rest[0]||{name:"A. Brandl",mail:"a.brandl@elektro-irrgang.de"})}; }
function simVg(id,daten){ let v=DB.vorgaenge.get(id); const neu=!v; v=Object.assign(v||{id,demo:true,sim:true},daten); if(neu){ v.created=Date.now(); }
  v.updated=Date.now(); dbPut("vorgaenge",v); return v; }
const simTag=n=>{ const d=new Date(Date.now()+n*864e5); return d.toISOString().slice(0,10); };
function simStart(){ if(!DB.vorgaenge){ toast("Aufträge gibt es in dieser App nicht"); return; } simEnde(true);
  const L=simLeute(), ich=who(), t=Date.now(), S={start:t,schritt:0,ich:{name:ich.name,mail:ich.mail},L,ids:{A:"sim-a-"+t,B:"sim-b-"+t,C:"sim-c-"+t,D:"sim-d-"+t},nach:0};
  /* deine eigenen Anfragen (warten aufs Büro) */
  simVg(S.ids.C,{kundeName:"Familie Becker (Simulation)",anliegen:"Herdanschluss prüfen, Sicherung fliegt",createdBy:S.ich,s:{anruf:{wer:S.ich,at:t-60000},anfrage:{wer:S.ich,at:t-50000}}});
  simVg(S.ids.D,{kundeName:"Hausverwaltung Klein (Simulation)",anliegen:"Außensteckdose Garage",createdBy:S.ich,s:{anruf:{wer:S.ich,at:t-40000},anfrage:{wer:S.ich,at:t-30000}}});
  simSchreiben(S); render();
  toast(anfVerw()?"Simulation läuft – gleich kommt eine Anfrage ans Büro. Öffne sie und erteile den Auftrag (oder lehn ab).":"Simulation läuft – die Meldungen kommen in den nächsten Minuten"); }
function simEnde(still){ const S=simLesen(); if(S&&S.ids) Object.values(S.ids).forEach(id=>{ if(DB.vorgaenge&&DB.vorgaenge.has(id)) simDel(id); });
  if(DB.vorgaenge) [...DB.vorgaenge.values()].filter(v=>v.sim).forEach(v=>simDel(v.id));
  simSchreiben(null); if(!still){ render(); toast("Simulation beendet – die Beispiel-Aufträge sind entfernt"); } }
function simTick(){ const S=simLesen(); if(!S||!DB.vorgaenge) return; const t=Date.now()-S.start, {chef,a,b}=S.L, A=DB.vorgaenge.get(S.ids.A); let tat=false;
  const schritt=(n,bed,fn)=>{ if(S.schritt===n&&bed){ fn(); S.schritt=n+1; S.nach=Date.now(); tat=true; } };
  schritt(0,t>=5000,()=>simVg(S.ids.A,{kundeName:"Bäckerei Krämer (Simulation)",anliegen:"FI löst immer wieder aus",dringend:true,createdBy:a,s:{anruf:{wer:a,at:Date.now()-20000},anfrage:{wer:a,at:Date.now()}}}));
  schritt(1,t>=20000,()=>{ const v=DB.vorgaenge.get(S.ids.C); if(v){ v.s.auftrag={wer:chef,at:Date.now(),nr:"26-1187"}; simVg(v.id,v); } });
  schritt(2,t>=32000,()=>simVg(S.ids.B,{kundeName:"Autohaus Lenz (Simulation)",anliegen:"Wallbox prüfen (Wiederholungsprüfung)",createdBy:chef,
    s:{anruf:{wer:chef,at:Date.now()-90000},anfrage:{wer:chef,at:Date.now()-80000},auftrag:{wer:chef,at:Date.now()-70000,nr:"26-1190"}},zust:{mail:S.ich.mail,name:S.ich.name,at:Date.now(),von:chef},zustAlle:[{mail:S.ich.mail,name:S.ich.name,at:Date.now(),von:chef},{mail:a.mail,name:a.name,at:Date.now(),von:chef}]}));
  schritt(3,t>=44000,()=>{ const v=DB.vorgaenge.get(S.ids.D); if(v){ v.abgelehnt={wer:chef,at:Date.now(),grund:"An die Hausverwaltung verwiesen"}; simVg(v.id,v); } });
  /* Schritt 4 wartet auf dich: Auftrag zur Anfrage A erteilen oder ablehnen. Bist du nicht im Büro, übernimmt das der Chef. */
  const erteilt=A&&A.s&&A.s.auftrag, abgelehnt=A&&A.abgelehnt;
  if(S.schritt===4&&A&&!erteilt&&!abgelehnt&&!anfVerw()&&t>=60000){ A.s.auftrag={wer:chef,at:Date.now(),nr:"26-1191"}; simVg(A.id,A); }
  schritt(4,(erteilt||abgelehnt)&&Date.now()-S.nach>=3000,()=>{ if(abgelehnt) S.schritt=5; });
  schritt(5,Date.now()-S.nach>=10000,()=>{ if(A&&A.s&&A.s.auftrag&&!A.abgelehnt){ A.s.termin={wer:b,at:Date.now(),datum:simTag(2),zeit:"08:00",mit:b.name}; simVg(A.id,A); } });
  schritt(6,Date.now()-S.nach>=12000,()=>{ if(A&&A.s&&A.s.termin&&!A.abgelehnt){ A.s.ausgefuehrt={wer:a,at:Date.now()}; simVg(A.id,A); } });
  schritt(7,Date.now()-S.nach>=8000,()=>{ const v=DB.vorgaenge.get(S.ids.B); if(v){ v.notizen=[...(v.notizen||[]),{id:"sim-n-"+Date.now(),at:Date.now(),wer:b,text:"Kunde ist erst ab 10 Uhr da, Schlüssel liegt beim Pförtner."}]; simVg(v.id,v); } });
  if(S.schritt>=8&&!S.fertig){ S.fertig=Date.now(); tat=true; }
  simSchreiben(S);
  if(tat){ mlGlocke(); if(typeof nav!=="undefined"&&(nav.v==="auftraege"||nav.v==="mehr")&&$("#dlg").hidden) render(); if(S.fertig&&document.visibilityState==="visible") toast("Simulation durch – über „Simulation beenden“ räumst du die Beispiel-Aufträge weg"); } }
setInterval(simTick,2000);
const SIM_TXT=["Gleich: Kollege stellt eine Anfrage ans Büro","Chef nimmt deine Anfrage an","Chef weist dir einen Auftrag zu","Chef lehnt deine zweite Anfrage ab","Wartet auf dich: Anfrage „Bäckerei Krämer“ unter Aufträge bestätigen oder ablehnen","Kollege trägt den Termin ein","Kollege meldet den Auftrag als ausgeführt","Kollege schreibt eine Notiz zu deinem Auftrag","fertig"];
function simZeile(){ if(!DB.vorgaenge) return ""; const S=simLesen();
  return `<div class="li" role="button" tabindex="0" data-act="simUm"><span class="av">${icon(S?"done":"info")}</span><span class="lt"><span class="h">${S?"Simulation beenden":"Auftragsablauf simulieren"}</span><span class="s">${S
      ?esc(`Schritt ${Math.min(S.schritt+1,8)} von 8: ${SIM_TXT[Math.min(S.schritt,8)]} – antippen beendet und entfernt die Beispiel-Aufträge`)
      :"Anfrage, Bestätigung, Zuweisung, Ablehnung, Termin, ausgeführt und Notiz – mit echten Benachrichtigungen, nur auf diesem Gerät"}</span></span>${icon("chev")}</div>`; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="simUm"]'); if(!b) return; e.stopPropagation(); e.preventDefault(); if(simLesen()) simEnde(); else simStart(); },true);

(window.SU_LISTE=window.SU_LISTE||{}).materialanf=anfListeView;

/* ===== Status setzen mit Angaben (Max 17.12.2026): Bestellt (Großhändler, Liefertermin), Rückfrage, Ablehnen, Antworten ===== */
let ANF_AKT=null;
function anfStDialog(a,art){ if(!a) return; ANF_AKT=a.id; const heute=typeof today==="function"?today():new Date().toISOString().slice(0,10);
  const kopf=`<p class="meta" style="margin:0 2px 10px">${esc(anfOrt(a))}: ${esc(anfPosText(a))}</p>`;
  if(art==="best") dialog("Bestellt",kopf+`<div class="fg1">${sf("bei","Bestellt bei",(a.bestellt&&a.bestellt.bei)||"Sonepar",ANF_BEI,{form:true})}${tf("liefer","Liefertermin",(a.bestellt&&a.bestellt.liefer)||"",{form:true,type:"date"})}${ta("bnotiz","Notiz (optional)","",{form:true,ph:"z. B. Teillieferung, Rest kommt nächste Woche"})}</div>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="afStOk" data-v="best">Bestellt</button>`);
  else if(art==="frage") dialog("Rückfrage",kopf+`<div class="fg1">${ta("t","Was ist unklar?","",{form:true,ph:"z. B. Welche Farbe? Reicht auch 3×2,5?"})}</div>`,`<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="afStOk" data-v="frage">Fragen</button>`);
  else if(art==="ab") dialog("Ablehnen",kopf+`<div class="fg1">${ta("t","Grund","",{form:true,ph:"z. B. Haben wir noch im Lager"})}</div>`,`<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text danger" data-act="afStOk" data-v="ab">Ablehnen</button>`);
  else if(art==="antw"){ const f=(a.fragen||[]).filter(x=>x.art==="frage").pop();
    dialog("Antworten",kopf+(f?`<p class="meta" style="margin:0 2px 10px"><b>${esc((f.wer&&f.wer.name)||"Büro")}:</b> ${esc(f.t)}</p>`:"")+`<div class="fg1">${ta("t","Deine Antwort","",{form:true})}</div>`,`<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="afStOk" data-v="antw">Senden</button>`); } }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="afBest"],[data-act="afFrage"],[data-act="afAb"],[data-act="afAntw"],[data-act="afStOk"]'); if(!b||!DB.anforderungen) return;
  e.stopPropagation(); e.preventDefault(); const k=b.dataset.act;
  if(k!=="afStOk"){ anfStDialog(DB.anforderungen.get(b.dataset.id),{afBest:"best",afFrage:"frage",afAb:"ab",afAntw:"antw"}[k]); return; }
  const a=DB.anforderungen.get(ANF_AKT); if(!a) return; const raw={}; document.querySelectorAll("#dlg [data-f]").forEach(x=>raw[x.dataset.f]=x.value); const t=String(raw.t||"").trim(), v=b.dataset.v, W=who();
  if((v==="frage"||v==="antw"||v==="ab")&&!t){ toast(v==="ab"?"Bitte einen Grund eintragen":"Bitte etwas eintragen"); return; }
  const vl=x=>[...(a.fragen||[]),{art:x,t,wer:W,at:Date.now()}];
  if(v==="best") anfStatus(a,"bestellt",{bestellt:{bei:raw.bei||"",liefer:raw.liefer||"",notiz:String(raw.bnotiz||"").trim()}});
  else if(v==="frage") anfStatus(a,"rueckfrage",{fragen:vl("frage")});
  else if(v==="ab") anfStatus(a,"abgelehnt",{grund:t});
  else if(v==="antw"){ if(!anfMeine(a)&&!anfVerw()) return; a.fragen=vl("antwort"); a.status="angefordert"; a.statusAm=Date.now(); a.statusVon=W; saveRec("anforderungen",a); toast("Antwort gesendet"); }
  closeOverlays(); render(); },true);

/* ===== Abgleich mit der Produktdatenbank (Max 17.12.2026) =====
   Erst die App selbst, ohne KI: Artikel-, Hersteller- und Großhändlernummern, Name, Kategorie und technische Werte (B16, 1-polig, 3×1,5).
   Was oft angefordert wurde, kommt nach vorn. Bleibt es unklar, fragt Elio im Hintergrund – nur wo auf dem Gerät ein Claude-Key hinterlegt ist. */
let ANF_PI=null;
/* Kürzel und Schreibweisen von der Baustelle (Max 17.12.2026: „ADN-Hülse 10 mm“ = Aderendhülse 10 mm²) */
const ANF_KURZ=[[/(\d)\s*(quadratmillimeter|millimeter|minuten|minute|quadrat)\b/g,"$1 mm"],[/\bendhülse/g,"aderendhülse"],[/\b(adn|aeh|adh|ade|ader)[\s-]*(hülse|huelse|hülsen|huelsen)\b/g,"aderendhülse"],[/\baderendhuelse/g,"aderendhülse"],[/\bhuelse/g,"hülse"],[/\bklemmdose\b/g,"abzweigdose"]];
const anfNorm=t=>{ let x=String(t||"").toLowerCase().replace(/×/g,"x").replace(/(\d)\s*x\s*(\d)/g,"$1x$2").replace(/(\d)\s*(mm\^2|mm²|mm2|qmm)/g,"$1 mm").replace(/mm\^2/g,"mm").replace(/mm²|mm2/g,"mm").replace(/[()\[\]"„“]/g," ");
  ANF_KURZ.forEach(([re,n])=>{ x=x.replace(re,n); }); return x.replace(/([a-zäöüß])-(?=[a-zäöüß])/g,"$1 ").replace(/\s+/g," ").trim(); };
const ANF_STOP=new Set(["stk","stück","st","m","meter","pck","pack","packung","rolle","rollen","mit","für","und","der","die","das","von","im","in","auf","ca","je","grau","weiß","weiss","schwarz"]);
function anfProdIndex(){ if(typeof pdAlle!=="function") return []; const sig=typeof pdVersion==="function"?pdVersion()+":"+(typeof PD_ROH!=="undefined"?PD_ROH.length:0):"";
  if(ANF_PI&&ANF_PI.sig===sig) return ANF_PI.X;
  const n=new Map(); anfAlle().forEach(a=>(a.pos||[]).forEach(x=>{ if(x.pid) n.set(x.pid,(n.get(x.pid)||0)+1); }));
  const X=pdAlle().map(p=>{ const e=p.eig||{}, m=p.mat||{}, ex=[];
    if(e.char&&e.in) ex.push(`${e.char}${e.in}`); if(e.in) ex.push(`${e.in}a`); if(e.pol){ const z=String(e.pol).replace(/p$/i,""); ex.push(`${z}-polig`,`${z}polig`); }
    const kn=`${p.kat||""} ${p.name||""}`; if(/leitungsschutz|^ls\b|\bls\b/i.test(kn)&&!/fi\/ls|fi-ls/i.test(kn)) ex.push("leitungsschutzschalter ls automat"); if(/fi-ls|fi\/ls/i.test(kn)) ex.push("fi/ls fi-ls"); else if(/\bfi\b|fehlerstrom|rcd/i.test(kn)) ex.push("fi fehlerstrom rcd");
    /* PTU-Klemme heißt bei uns die Pollmann-Klemme N/PE/A 14-S aus dem Verteilerkatalog (Max 17.12.2026) – sie hat Vorrang */
    const ptu=p.h==="Pollmann"&&/\b(N|PE|A) 14-S\b/.test(p.name||""); if(ptu){ const f=/^PE/.test(p.name)?"pe schutzleiter grün":/^A/.test(p.name)?"grau abzweig":"n neutralleiter blau"; ex.push(`ptu klemme ptu-klemme pollmann ${f}`); }
    const nrs=[p.nr,m.herstellerNr,m.sonepar,...(p.nrn||[]).map(x=>x.nr)].filter(Boolean).map(pdKeyNr).filter(x=>x.length>=4);
    const bonus=((p.ber||[]).includes("material")?.12:0)+(p.firma||m.firma?.1:0)+((p.nrn||[]).length?.05:0)-(p.ohneNr?.1:0)+Math.min(.2,(n.get(p.id)||0)*.05)+(ptu?(/unten/.test(p.name)?.55:.3):0);
    return {p,h:" "+anfNorm([p.such||[p.h,p.nr,p.name,p.kat].join(" "),m.name||"",m.listeName||"",...ex].join(" "))+" ",nrs,bonus,oft:n.get(p.id)||0}; });
  ANF_PI={sig,X}; return X; }
/* Treffer für eine Zeile: [{p,s}] absteigend; st: "g" erkannt, "o" mehrere passen, "n" nichts */
function anfAbgleich(text){ const X=anfProdIndex(); if(!X.length) return {st:"n",K:[]};
  const t=anfNorm(text), roh=t.split(/[\s;/]+|,(?!\d)/).filter(Boolean), key=pdKeyNr(text);
  const tok=roh.filter(w=>!ANF_STOP.has(w)&&(w.length>1||/\d/.test(w)||w==="n")).map(w=>w==="ls"||w==="lss"||w==="automat"?"leitungsschutzschalter":w==="fi"&&!/fi\/ls|fi-ls/.test(t)?"fehlerstrom":w);
  if(!tok.length) return {st:"n",K:[]};
  const gew=w=>/\d/.test(w)?2:1, summe=tok.reduce((x,w)=>x+gew(w),0);
  const L=X.map(x=>{ let s=0; if(key.length>=4&&x.nrs.some(n=>n===key||tok.some(w=>w.length>=4&&pdKeyNr(w)===n))) s=1.5;
    else { let tr=0; tok.forEach(w=>{ const q=w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); if(/\d/.test(w)||w.length<=2?new RegExp(`(^|[^0-9a-zäöü,.])${q}(?![0-9,.]?[0-9])`).test(x.h):x.h.includes(w)) tr+=gew(w); }); s=tr/summe; }
    return {p:x.p,s:s>0?s+x.bonus*(s>=.5?1:0):0,oft:x.oft}; }).filter(x=>x.s>=.45).sort((a,b)=>b.s-a.s);
  if(!L.length) return {st:"n",K:[]};
  const a=L[0], b=L[1]; if(a.s>=1.4||(a.s>=.9&&(!b||b.s<a.s-.15))||(a.s>=.8&&!b)) return {st:"g",K:L.slice(0,8)};
  return {st:"o",K:L.slice(0,8)}; }
const anfProdKurz=p=>{ const m=p.mat||{}, n=(p.nrn||[])[0]||(m.sonepar?{bei:"Sonepar",nr:m.sonepar}:null); return [p.h&&p.nr?`${p.h} ${p.nr}`:p.h&&!n?`${p.h} ${p.name||""}`.trim():p.h||"",n?`${n.bei} ${n.nr}`:""].filter(Boolean).join(" · "); };
/* Elio im Hintergrund: wählt aus den Kandidaten oder sagt „keins“. Antwort als JSON {pid|null} */
async function anfElioPruefen(z){ const E=window.__elioFrage; if(!E||!E.bereit()) return null;
  let K=z.K&&z.K.length?z.K:[]; if(K.length<3){ const t=anfNorm(z.t).split(/\s+/).filter(w=>w.length>2&&!ANF_STOP.has(w)); K=anfProdIndex().map(x=>({p:x.p,s:t.filter(w=>x.h.includes(w)).length+x.bonus})).filter(x=>x.s>=1).sort((a,b)=>b.s-a.s).slice(0,25); }
  if(!K.length) return {pid:null};
  const liste=K.slice(0,25).map((x,i)=>`${i+1}. ${[x.p.h,x.p.nr,x.p.name,x.p.kat].filter(Boolean).join(" | ")}`).join("\n");
  const sys="Du gleichst eine Materialanforderung eines Elektrobetriebs mit der Produktdatenbank ab. Antworte NUR mit JSON: {\"nr\": Nummer des passenden Produkts oder null, \"sicher\": true|false}. Wähle nur, wenn das Produkt wirklich gemeint ist (gleiche Werte wie Nennstrom, Charakteristik, Polzahl, Querschnitt). Bei mehreren gleich guten: sicher=false und das wahrscheinlichste.";
  try{ const txt=await E.frage(sys,`Angefordert: ${z.q} ${z.u} ${z.t}\n\nProdukte:\n${liste}`,120); const j=JSON.parse((String(txt).match(/\{[\s\S]*\}/)||["{}"])[0]);
    const i=+j.nr; return i>=1&&i<=K.length?{pid:K[i-1].p.id,sicher:!!j.sicher,K}:{pid:null,K}; }catch(e){ return null; } }

/* ===== iPhone: Material anfordern als Irrgang-Blatt (Max 17.12.2026) ===== */
let ANF_E=null;
const anfIos=()=>typeof IOS_BLATT!=="undefined"&&IOS_BLATT&&typeof istHandy==="function"&&istHandy()&&typeof blatt2Auf==="function";
function anfWofuer(){ const E=ANF_E; if(!E) return ""; if(E.bs){ const b=DB.baustellen&&DB.baustellen.get(E.bs); return b?b.name:"Baustelle"; } if(E.kd){ const k=typeof kundeOf==="function"&&kundeOf(E.kd); return k?k.name:"Kunde"; } return "Lager / Werkstatt"; }
const anfPtuName=p=>p&&p.h==="Pollmann"&&/^(N|PE|A) 14-S\b/.test(p.name||"")?`PTU-Klemme ${/^PE/.test(p.name)?"PE":/^A/.test(p.name)?"grau":"N"}`:"";
const anfTitel=z=>{ const p=!z.tMan&&z.pid&&typeof pdVon==="function"&&pdVon(z.pid); return p?(anfPtuName(p)||(p.mat&&(p.mat.listeName||p.mat.name))||p.name||z.t):z.t; };
function anfPosZeile(z,i){ const p=z.pid&&typeof pdVon==="function"&&pdVon(z.pid);
  const st=z.st==="p"?`<i class="af-pk gr2"></i>Elio prüft …`:p?`<i class="af-pk g"></i>${esc(anfProdKurz(p)||p.name)}`:z.st==="o"?`<i class="af-pk o"></i>${z.K.length} passen – antippen zum Wählen`:z.frei?`<i class="af-pk gr2"></i>Als freier Text`:`<i class="af-pk gr2"></i>${z.elioNein?"Elio: nicht in der Produktdatenbank":"Nicht in der Produktdatenbank"}${z.K&&z.K.length?" – antippen für ähnliche":""}`;
  const bild=p&&typeof pdBild==="function"?pdBild(p,true):z.st==="o"?`<b>${z.K.length}</b>`:`<span class="pd-ph">${icon("lager")}</span>`;
  /* Max 17.12.2026: Produktbild links, Menge rechts */
  return `<button type="button" class="ios-r af-pos" data-afi="${i}"><span class="af-th pd-bild${p?"":" leer"}">${bild}</span><span class="af-pt"><b>${esc(anfTitel(z))}</b><small>${st}</small></span><span class="af-q">${esc(anfFmt(z.q))} ${esc(z.u||"")}</span></button>`; }
function anfIosForm(){ const E=ANF_E, chev=icon("chev");
  return `<div class="fg1 ios-form af-ios">
    <p class="sup ios-k">Wofür</p><div class="ios-grp"><div class="ios-r" role="button" tabindex="0" data-afx="wofuer"><span>Baustelle / Kunde</span><span class="ios-v"><b class="af-wf">${esc(anfWofuer())}</b>${chev}</span></div></div>
    <p class="sup ios-k af-anz">Was wird gebraucht${E.pos.length?" · "+E.pos.length:""}</p>
    <div class="ios-grp af-liste"><div class="af-zeilen">${E.pos.map(anfPosZeile).join("")}</div>
      <div class="af-ein"><input id="f_afNeu" type="text" autocomplete="off" enterkeyhint="done" placeholder="Teil eintippen, z. B. 50 m NYM-J 3×1,5">
        ${window.SpeechRecognition||window.webkitSpeechRecognition?`<button type="button" class="af-rk" data-afx="sprechen" aria-label="Sprechen">${icon("mic")}</button>`:""}
        ${window.__elioFrage&&window.__elioFrage.bereit()?`<button type="button" class="af-rk" data-afx="foto" aria-label="Zettel fotografieren">${icon("cam")}</button><input type="file" accept="image/*" capture="environment" id="afFoto" hidden>`:""}</div></div>
    <p class="sup ios-fuss af-hin">${window.__elioFrage&&window.__elioFrage.bereit()?"Abgleich mit der Produktdatenbank, Unklares prüft Elio im Hintergrund.":"Abgleich mit der Produktdatenbank. Antippen zum Ändern oder Wählen."}</p>
    <p class="sup ios-k">Bis wann</p><div class="ios-grp ios-chips"><div class="af-bis">${[["heute","Heute"],["woche","Diese Woche"],["ohne","Ohne Eile"]].map(([k,t])=>`<button type="button" class="vgd-c" data-afx="bis" data-v="${k}" aria-pressed="${E.bis.art===k}">${t}</button>`).join("")}${anfIos()?`<label class="vgd-c af-dchip" data-v="datum" aria-pressed="${E.bis.art==="datum"}"><span>${E.bis.art==="datum"&&E.bis.datum?esc(anfDatum(E.bis.datum)):"Datum …"}</span><input type="date" id="afBisD" value="${esc(E.bis.art==="datum"?E.bis.datum||"":"")}" aria-label="Datum"></label>`:`<input type="date" id="afBisD" value="${esc(E.bis.art==="datum"?E.bis.datum||"":"")}" class="af-dpc" aria-label="Datum">`}</div></div>
    <p class="sup ios-k">Lieferung</p><div class="ios-grp">${!anfIos()?`<div class="af-bis">${Object.entries(ANF_WOHIN).map(([k,t])=>`<button type="button" class="vgd-c" data-afx="wohin2" data-v="${k}" aria-pressed="${E.wohin===k}">${t}</button>`).join("")}</div>`:`<div class="ios-r" role="button" tabindex="0" data-afx="wohin"><span>Wohin</span><span class="ios-v"><b class="af-wh">${esc(ANF_WOHIN[E.wohin])}</b><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.83 15.17 9l1.41-1.41L12 3 7.41 7.59 8.83 9 12 5.83zm0 12.34L8.83 15l-1.41 1.41L12 21l4.59-4.59L15.17 15 12 18.17z"/></svg></span></div>`}
      <div class="ios-r ios-ein ios-notiz"><textarea id="f_afNotiz" rows="2" placeholder="Notiz (optional)">${esc(E.notiz||"")}</textarea></div></div></div>`; }
function anfIosNeu(){ const w=document.querySelector("#dlg .af-zeilen"); if(!w||!ANF_E) return; w.innerHTML=ANF_E.pos.map(anfPosZeile).join(""); const n=document.querySelector("#dlg .af-anz"); if(n) n.textContent=`Was wird gebraucht${ANF_E.pos.length?" · "+ANF_E.pos.length:""}`;
  const k=document.querySelector("#dlg .bl-ok"); if(k) k.classList.toggle("bereit",ANF_E.pos.length>0||!!String((document.getElementById("f_afNeu")||{}).value||"").trim()); }
/* neue Zeilen: erst die App, dann (wenn unklar) Elio */
const ANF_EINH=["Stück","m","Packung","Rolle","Ring","Karton","Satz","Sack","Paar","m²"];
const ANF_EINH_RE=/^\s*\d+(?:[.,]\d+)?\s*(stk|st|stück|x|×|m|meter|lfm|m²|qm|pck|pkg|pkt|pack|packung\w*|rolle\w*|rl|ring\w*|karton\w*|ktn|satz|sätze|set|sack|säcke|paar)\b/i;
/* Einheit vom Produkt, wenn keine gesagt wurde (z. B. Aderendhülsen in Packungen) */
function anfEinheitVomProdukt(z){ if(!z.uAuto||!z.pid||typeof pdVon!=="function") return; const p=pdVon(z.pid), e=p&&p.mat&&p.mat.einheit; if(e&&ANF_EINH.includes(e)) z.u=e; }
function anfZeilenBauen(text,cb){ const L=[]; String(text).split(/\n+/).map(x=>x.trim()).filter(Boolean).forEach(roh=>{ const x=(typeof matZeile==="function"?matZeile(roh):anfZeileParsen(roh)); if(!x) return;
    const z={id:uid(),t:x.t,q:x.q,u:x.u,K:[],uAuto:!ANF_EINH_RE.test(roh)}; if(cb) z._cb=cb; const r=anfAbgleich(x.t); z.K=r.K; z.st=r.st; if(r.st==="g"){ z.pid=r.K[0].p.id; anfEinheitVomProdukt(z); } L.push(z); if(r.st!=="g") anfZeileElio(z); });
  return L; }
function anfZeilenDazu(text){ if(!ANF_E) return; ANF_E.pos.push(...anfZeilenBauen(text)); anfIosNeu(); }
function anfZeileElio(z){ const E=window.__elioFrage; if(!E||!E.bereit()) return; z.st0=z.st; z.st="p"; anfElioPruefen(z).then(r=>{ if(!ANF_E||z._weg||z.pid||z.frei){ return; }
    if(r&&r.K&&r.K.length&&!z.K.length) z.K=r.K; if(r&&r.pid){ if(r.sicher){ z.pid=r.pid; z.st="g"; anfEinheitVomProdukt(z); } else { z.st="o"; z.K=[...z.K.filter(x=>x.p.id===r.pid),...z.K.filter(x=>x.p.id!==r.pid)]; z.elio=r.pid; } } else if(r&&z.st0!=="o"){ z.st="n"; z.elioNein=true; } else z.st=z.st0; anfIosNeu(); if(z._cb) z._cb(); }).catch(()=>{ z.st=z.st0; anfIosNeu(); if(z._cb) z._cb(); }); }
function anfDialogIOS(baustelleId){ ANF_E={bs:baustelleId||"",kd:"",pos:[],bis:{art:"woche"},wohin:"lager",notiz:""}; if(typeof pdLaden==="function") pdLaden().then(()=>{ ANF_PI=null; });
  dialog("Material anfordern",anfIosForm(),`<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="afIosOk">Anfordern</button>`,anfIos()?{blatt:true}:undefined);
  const d=document.getElementById("dlg"); if(d) d.classList.toggle("af-dlg",!anfIos()); anfIosNeu(); }
/* Unterseite: am iPhone zweites Blatt, sonst im selben Fenster mit „Zurück“ (Zurück übernimmt, wie bei Apple) */
function anfUnter(titel,html,ok,abbr){ if(anfIos()){ blatt2Auf(titel,html,"Übernehmen",ok,abbr); const b2=document.querySelector(".blatt2"); if(b2) b2.classList.add("af-b2"); return {el:b2,zu:()=>blatt2Zu()}; }
  const db=document.querySelector("#dlg .db"); if(!db) return null; const y=db.scrollTop;
  db.innerHTML=`<div class="af-unter"><div class="af-ukopf"><button type="button" class="ios-zur" data-afzur>${icon("back")}<span>Zurück</span></button><b>${esc(titel)}</b></div>${html}</div>`; db.scrollTop=0;
  const el=db.querySelector(".af-unter"), zu=()=>{ db.innerHTML=anfIosForm(); anfIosNeu(); db.scrollTop=y; };
  el.querySelector("[data-afzur]").addEventListener("click",e=>{ e.stopPropagation(); zu(); if(ok) ok(); }); return {el,zu}; }
/* Zeile antippen: zweites Blatt mit Menge/Einheit/Bezeichnung, passenden Produkten, Suche */
function anfPosBlatt(i){ const z=ANF_E&&ANF_E.pos[i]; if(!z) return; const vorher=JSON.stringify(z);
  const prodZ=(x,wahl)=>`<button type="button" class="ios-r ios-wahl af-pw" data-pid="${esc(x.p.id)}" aria-pressed="${z.pid===x.p.id}"><span class="af-th pd-bild">${typeof pdBild==="function"?pdBild(x.p,true):""}</span><span class="ios-pn"><b>${esc(x.p.nr?[x.p.h,x.p.nr].filter(Boolean).join(" "):[x.p.h,x.p.name].filter(Boolean).join(" "))}${x.p.id===z.elio?` <span class="af-tag">Elio</span>`:x.oft>1?` <span class="af-tag">oft angefordert</span>`:""}</b><small>${esc((()=>{ const m=x.p.mat||{}, n=(x.p.nrn||[])[0]||(m.sonepar?{bei:"Sonepar",nr:m.sonepar}:null), g=n?`${n.bei} ${n.nr}`:""; return [x.p.nr?x.p.name:"",g||(x.p.nr?"":"ohne Artikelnummer")].filter(Boolean).join(" · ")||x.p.kat||""; })())}</small></span><span class="ios-pkt"></span></button>`;
  const liste=q=>{ const K=q?anfAbgleich(q).K:z.K; return K.length?K.map(x=>prodZ(x)).join(""):`<p class="sup" style="margin:12px 16px">${q?"Nichts gefunden":"Kein passendes Produkt gefunden"}</p>`; };
  const U=anfUnter(anfTitel(z)||"Position",`<div class="ios-grp"><div class="ios-r af-st"><span>Menge</span><span class="af-step"><button type="button" class="af-sb" data-af2="minus" aria-label="Weniger">−</button><input id="af2Q" type="text" inputmode="decimal" value="${esc(anfFmt(z.q))}" aria-label="Menge"><button type="button" class="af-sb" data-af2="plus" aria-label="Mehr">+</button></span><button type="button" class="af-eh" data-af2="einheit"><span id="af2U">${esc(z.u||"Stück")}</span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.83 15.17 9l1.41-1.41L12 3 7.41 7.59 8.83 9 12 5.83zm0 12.34L8.83 15l-1.41 1.41L12 21l4.59-4.59L15.17 15 12 18.17z"/></svg></button></div>
      <div class="ios-r ios-ein"><input id="af2T" type="text" value="${esc(z.tMan||!z.pid?z.t:"")}" placeholder="${esc(z.pid&&!z.tMan?anfTitel(z):"Bezeichnung")}" aria-label="Bezeichnung"></div></div>
    <p class="sup ios-fuss" style="margin:6px 6px 0">Die Bezeichnung kommt vom gewählten Produkt – nur eintippen, wenn sie anders lauten soll.</p>
    <div class="ios-grp" style="margin-top:14px"><label class="ios-r ios-an"><span>Suche:</span><input id="af2S" type="text" autocomplete="off" placeholder="in der Produktdatenbank"></label></div>
    <p class="sup ios-k">${z.elio?"Elio schlägt vor":"Passende Produkte"}</p><div class="ios-grp ios-mitl af-pl">${liste("")}</div>
    <p class="sup ios-k">Nicht dabei</p><div class="ios-grp"><button type="button" class="ios-r af-frei" data-af2="frei"><span class="af-rot">So lassen, als freier Text</span></button><button type="button" class="ios-r" data-af2="weg"><span class="af-rot">Position entfernen</span></button></div>`,"Übernehmen",
    null,()=>{ const o=JSON.parse(vorher); Object.keys(z).forEach(k=>delete z[k]); Object.assign(z,o); anfIosNeu(); }); if(!U) return;
  const titelNeu=()=>{ const kt=(b2.closest&&b2.closest(".blatt2")||b2).querySelector(".bl-kopf b,.af-ukopf b"); if(kt) kt.textContent=anfTitel(z)||"Position"; const t=document.getElementById("af2T"); if(t&&!z.tMan&&z.pid){ t.value=""; t.placeholder=anfTitel(z); } };
  const b2=U.el, lesen=()=>{ const q=document.getElementById("af2Q"), t=document.getElementById("af2T");
    if(q){ const n=parseFloat(String(q.value).replace(",",".")); if(n>0) z.q=n; }
    if(t){ const v=t.value.trim(); if(v){ if(v!==z.t||!z.tMan){ z.t=v; z.tMan=!!z.pid; if(!z.pid){ const r=anfAbgleich(v); z.K=r.K; z.st=r.st; } } } else if(z.tMan){ z.tMan=false; } titelNeu(); } anfIosNeu(); };
  b2.addEventListener("input",ev=>{ if(ev.target.id==="af2S") b2.querySelector(".af-pl").innerHTML=liste(ev.target.value.trim()); else lesen(); });
  b2.addEventListener("click",ev=>{ const w=ev.target.closest("[data-pid]"), f=ev.target.closest("[data-af2]"); if(!w&&!f) return; ev.stopPropagation(); lesen();
    if(f&&["minus","plus","einheit"].includes(f.dataset.af2)){ const q=document.getElementById("af2Q"), a=f.dataset.af2;
      if(a==="einheit"){ const setz=u=>{ z.u=u; z.uAuto=false; const s=document.getElementById("af2U"); if(s) s.textContent=u; anfIosNeu(); };
        if(typeof iosMenu==="function") iosMenu(f.getBoundingClientRect(),ANF_EINH.map(u=>({t:u,an:z.u===u,fn:()=>setz(u)}))); else setz(ANF_EINH[(ANF_EINH.indexOf(z.u)+1)%ANF_EINH.length]); return; }
      const st=z.q>=10&&z.u==="m"?5:1, n=a==="plus"?z.q+st:z.q-st; if(n>0){ z.q=Math.round(n*100)/100; if(q) q.value=anfFmt(z.q); anfIosNeu(); } return; }
    if(w){ z.pid=w.dataset.pid; z.frei=false; z.st="g"; z.tMan=false; anfEinheitVomProdukt(z); const s=document.getElementById("af2S"); if(s&&s.value.trim()&&!z.K.some(x=>x.p.id===z.pid)){ const p=pdVon(z.pid); if(p) z.K=[{p,s:1,oft:0},...z.K]; } }
    else if(f.dataset.af2==="frei"){ z.pid=null; z.frei=true; z.st="n"; } else if(f.dataset.af2==="weg"){ z._weg=true; ANF_E.pos.splice(ANF_E.pos.indexOf(z),1); }
    U.zu(); anfIosNeu(); }); }
/* Wofür: Lager, Baustellen, Kunden – zweites Blatt mit Suche */
function anfWofuerBlatt(){ const E=ANF_E; const B=(DB.baustellen?[...DB.baustellen.values()]:[]).filter(b=>!b.deleted&&(b.status||"aktiv")!=="fertig").sort((a,b)=>String(a.name).localeCompare(String(b.name),"de"));
  const K=typeof live==="function"&&DB.kunden?live("kunden").filter(k=>k&&k.name).sort((a,b)=>a.name.localeCompare(b.name,"de")):[];
  const zl=(art,id,t,u,an)=>`<button type="button" class="ios-r ios-wahl" data-wf="${art}:${esc(id)}" aria-pressed="${an}"><span class="ios-pn"><b>${esc(t)}</b>${u?`<small>${esc(u)}</small>`:""}</span><span class="ios-pkt"></span></button>`;
  const liste=q=>{ q=String(q||"").toLowerCase().trim(); const b=B.filter(x=>!q||String(x.name).toLowerCase().includes(q)), k=K.filter(x=>q&&(x.name+" "+(x.ort||"")+" "+(x.strasse||"")).toLowerCase().includes(q)).slice(0,40);
    return `${q?"":`<div class="ios-grp">${zl("lager","","Lager / Werkstatt","Allgemein, für keine bestimmte Baustelle",!E.bs&&!E.kd)}</div>`}
      ${b.length?`<p class="sup ios-k">Baustellen</p><div class="ios-grp ios-mitl">${b.map(x=>zl("bs",x.id,x.name,"",E.bs===x.id)).join("")}</div>`:""}
      ${k.length?`<p class="sup ios-k">Kunden</p><div class="ios-grp ios-mitl">${k.map(x=>zl("kd",x.id,x.name,typeof adrText==="function"?adrText(x):"",E.kd===x.id)).join("")}</div>`:q?"":`<p class="sup ios-fuss">Kunden über die Suche finden.</p>`}${q&&!b.length&&!k.length?`<p class="sup" style="margin:12px 16px">Nichts gefunden</p>`:""}`; };
  const U=anfUnter("Wofür",`<div class="ios-grp"><label class="ios-r ios-an"><span>Suche:</span><input id="afWfS" type="text" autocomplete="off" placeholder="Baustelle oder Kunde"></label></div><div class="af-wfl">${liste("")}</div>`,null,null); if(!U) return;
  const b2=U.el, s2=document.getElementById("afWfS"); if(!anfIos()) setTimeout(()=>s2.focus(),30); s2.addEventListener("input",()=>{ b2.querySelector(".af-wfl").innerHTML=liste(s2.value); });
  b2.addEventListener("click",ev=>{ const w=ev.target.closest("[data-wf]"); if(!w) return; ev.stopPropagation(); const [art,id]=w.dataset.wf.split(/:(.*)/s); E.bs=art==="bs"?id:""; E.kd=art==="kd"?id:"";
    if(art==="bs"&&E.wohin==="lager") E.wohin="baustelle"; U.zu(); const t=document.querySelector("#dlg .af-wf"); if(t) t.textContent=anfWofuer(); const h=document.querySelector("#dlg .af-wh"); if(h) h.textContent=ANF_WOHIN[E.wohin]; document.querySelectorAll('#dlg [data-afx="wohin2"]').forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===E.wohin))); }); }
/* Zettel fotografieren: Elio liest die Positionen ab */
function anfIosSpeichern(){ const E=ANF_E; if(!E) return; const ein=document.getElementById("f_afNeu"); if(ein&&ein.value.trim()){ anfZeilenDazu(ein.value); ein.value=""; }
  if(!E.pos.length){ toast("Bitte mindestens ein Teil eintragen"); return; } const no=document.getElementById("f_afNotiz"); E.notiz=no?no.value.trim():E.notiz;
  const heute=typeof today==="function"?today():new Date().toISOString().slice(0,10), d=new Date(heute+"T12:00:00"); let bis={art:E.bis.art};
  if(E.bis.art==="heute") bis.datum=heute; else if(E.bis.art==="woche"){ const f=new Date(d); f.setDate(d.getDate()+((5-d.getDay()+7)%7)); bis.datum=f.toISOString().slice(0,10); } else if(E.bis.art==="datum"){ if(!E.bis.datum){ toast("Bitte ein Datum wählen"); return; } bis.datum=E.bis.datum; }
  const pos=E.pos.map(z=>{ const p=z.pid&&typeof pdVon==="function"&&pdVon(z.pid), o={t:anfTitel(z),q:z.q,u:z.u||"Stück"}; if(o.t!==z.t) o.roh=z.t; if(p){ o.pid=p.id; o.pn=[p.h,p.nr].filter(Boolean).join(" ")||p.name; const n=(p.nrn||[])[0]||((p.mat||{}).sonepar?{bei:"Sonepar",nr:p.mat.sonepar}:null); if(n) o.nr=`${n.bei} ${n.nr}`; } return o; });
  saveRec("anforderungen",{id:uid(),baustelleId:E.bs||"",kundeId:E.kd||"",eintragId:"",pos,notiz:E.notiz||"",bis,wohin:E.wohin,status:"angefordert",statusAm:Date.now(),statusVon:who()},true);
  ANF_E=null; closeOverlays(); render(); toast("Angefordert – Chef und Büro sehen es in der Übersicht"); }
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.id==="f_afNeu"){ e.preventDefault(); const v=e.target.value.trim(); if(v){ anfZeilenDazu(v); e.target.value=""; } } });
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="f_afNeu") setTimeout(anfIosNeu,0); if(e.target&&e.target.id==="f_afNotiz"&&ANF_E) ANF_E.notiz=e.target.value; });
document.addEventListener("change",e=>{ if(!ANF_E) return; if(e.target.id==="afBisD"){ ANF_E.bis=e.target.value?{art:"datum",datum:e.target.value}:{art:"woche"}; const w=e.target.closest(".af-bis"); if(w) w.querySelectorAll(".vgd-c").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===ANF_E.bis.art))); const sp=w&&w.querySelector(".af-dchip span"); if(sp) sp.textContent=e.target.value?anfDatum(e.target.value):"Datum …"; }
  /* Feld verlassen: erst übernehmen, wenn wirklich fertig getippt (kurz warten, nicht bei Rückkehr ins Feld, nicht bei einzelnen Buchstaben) */
  if(e.target.id==="f_afNeu"&&e.target.value.trim().length>=3){ const f=e.target; setTimeout(()=>{ if(document.activeElement===f||!ANF_E||ANF_SR||f.value.trim().length<3) return; anfZeilenDazu(f.value); f.value=""; anfIosNeu(); },300); }
  if((e.target.id==="afFoto"||e.target.id==="afFoto2")&&e.target.files&&e.target.files[0]){ const f=e.target.files[0]; e.target.value=""; if(e.target.id==="afFoto2"&&ANF_SP) anfSpFoto(f); else anfSpBlatt("foto",f); } });
document.addEventListener("click",e=>{ if(!ANF_E||!e.target.closest) return; const ok=e.target.closest('[data-act="afIosOk"]'); if(ok){ e.stopPropagation(); e.preventDefault(); anfIosSpeichern(); return; }
  const b=e.target.closest("#dlg .af-ios [data-afx],#dlg .af-ios [data-afi]"); if(!b) return; e.stopPropagation(); e.preventDefault();
  if(b.dataset.afi!=null){ anfPosBlatt(+b.dataset.afi); return; }
  const k=b.dataset.afx;
  if(k==="wofuer") anfWofuerBlatt();
  else if(k==="wohin") iosMenu(b.getBoundingClientRect(),Object.entries(ANF_WOHIN).map(([v,t])=>({t,an:ANF_E.wohin===v,fn:()=>{ ANF_E.wohin=v; const h=document.querySelector("#dlg .af-wh"); if(h) h.textContent=t; }})));
  else if(k==="wohin2"){ ANF_E.wohin=b.dataset.v; b.parentElement.querySelectorAll("[data-afx]").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); }
  else if(k==="bis"){ const v=b.dataset.v; ANF_E.bis={art:v}; const dd=document.getElementById("afBisD"); if(dd) dd.value=""; b.parentElement.querySelectorAll(".vgd-c").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); const sp=b.parentElement.querySelector(".af-dchip span"); if(sp) sp.textContent="Datum …"; }
  else if(k==="sprechen") anfSpBlatt("sprechen");
  else if(k==="foto"){ const f=document.getElementById("afFoto"); if(f) f.click(); } },true);
/* ===== Sprechen (Max 17.12.2026: „die Spracheingabe ist Katastrophe“) =====
   Kein eigenes Fenster mehr: das Mikrofon leuchtet, das Gesagte erscheint live im Eingabefeld. Nochmal tippen = fertig.
   Danach macht Elio daraus saubere Positionen und korrigiert Hörfehler („Endhülse 10 Minuten“ → Aderendhülse 10 mm²); ohne Elio die App selbst. */
let ANF_SR=null;
const ANF_ZAHLW={ein:1,eine:1,einen:1,einer:1,zwei:2,drei:3,vier:4,"fünf":5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,"zwölf":12,zwanzig:20,"dreißig":30,vierzig:40,"fünfzig":50,hundert:100};
function anfSprachFix(t){ let x=" "+String(t||"")+" ";
  x=x.replace(/(\d)\s*komma\s*(\d)/gi,"$1,$2").replace(/(\d)\s*(mal|x)\s*(\d)/gi,"$1×$3").replace(/(\d)\s*(quadratmillimeter|millimeter quadrat|millimeter|minuten|minute|quadrat)\b/gi,"$1 mm²")
   .replace(/\b(end|ader end|ader-end)hülse(n)?\b/gi,"Aderendhülse$2").replace(/\bnym\s*j?\b/gi,"NYM-J").replace(/\bnyy\s*j?\b/gi,"NYY-J").replace(/\bwago\b/gi,"Wago").replace(/\b(meter)\b/gi,"m").replace(/\b(stück|stk)\b/gi,"Stück")
   .replace(/\b(ein|eine|einen|einer|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|zwanzig|dreißig|vierzig|fünfzig|hundert)\b(?=\s+\S)/gi,w=>String(ANF_ZAHLW[w.toLowerCase()]));
  return x.replace(/\s+/g," ").trim(); }
function anfSprachZeilen(t){ return anfSprachFix(t).split(/\s*(?:,|;|\bund\b|\bdann\b|\baußerdem\b|\bnoch\b)\s*(?=\d)/i).map(x=>x.trim()).filter(Boolean).join("\n"); }
/* nur echte Positionen aus Elios Antwort (keine Anmerkungen wie „(Keine Menge angegeben …)“) */
const anfNurPositionen=txt=>String(txt||"").split("\n").map(x=>x.replace(/^[\s\-–•*]+/,"").replace(/^\d+[.)]\s+(?=\d)/,"").trim()).filter(x=>x&&!/^[(\[]/.test(x)&&!/^(gesagt|positionen|hinweis|anmerkung)\b/i.test(x)&&!/\b(unklar|unleserlich|keine menge|nicht lesbar|nicht erkennbar|vermutlich)\b/i.test(x)&&/[a-zäöü]/i.test(x));
/* Was Elio aus dem Gesagten macht: Zeilen „Menge Einheit Bezeichnung“ (ohne Elio: die App selbst) */
/* Was Elio aus dem Gesagten macht. Elio antwortet als JSON – nur das wird übernommen (Max 17.12.2026: „Output:“ und „Die Eingabe: …“ landeten als Positionen).
   Rückgabe: Zeilen „Menge Einheit Bezeichnung“; null, wenn Elio nichts Brauchbares liefert (dann bleibt die Liste, wie sie ist). Ohne Elio: die App selbst. */
async function anfOrdnen(t,live){ const E=window.__elioFrage; if(!E||!E.bereit()) return anfSprachZeilen(t);
  try{ const txt=await E.frage("Ein Elektriker diktiert seinen Materialwunsch ins Handy"+(live?" (live – der Text kann mitten im Satz enden; ein erkennbares letztes Teil trotzdem aufnehmen, ein halbes Wort weglassen)":"")+". Die Spracherkennung macht Fehler. Typische Hörfehler: „Minuten“ = mm², „Endhülse“ = Aderendhülse, „Nim“ = NYM-J, „5 × 15“ bei Leitungen = 5×1,5, „3 × 25“ = 3×2,5, „Wago Dreier“/„Vagus Dreier“/„Baros Dreier“ = WAGO 221-413, „M Smart“ = Merten M-Smart. Korrekturen wie „ich meinte …“, „nein …“, „nicht … sondern …“ ersetzen das vorher Gesagte. Hersteller-Artikelnummern zusammenschreiben (z. B. „MBS 16“ → „Hager MBS116“). Antworte AUSSCHLIESSLICH mit einem JSON-Array, ohne Text davor oder danach: [{\"menge\":10,\"einheit\":\"m\",\"text\":\"NYY-J 5×1,5 mm²\"}]. einheit ist eine von: Stück, m, Packung, Rolle, Ring, Karton, Satz, Sack, Paar. Ohne Menge: 1 Stück. Nichts erfinden. Ist noch nichts Erkennbares gesagt: [].",`Gesagt: ${t}`,500);
    const m=String(txt||"").match(/\[[\s\S]*\]/); if(!m) return null; const A=JSON.parse(m[0]); if(!Array.isArray(A)) return null;
    return A.filter(x=>x&&typeof x.text==="string"&&x.text.trim()&&/[a-zäöü]/i.test(x.text)&&!/^(output|eingabe|die eingabe|hinweis)\b/i.test(x.text.trim())).map(x=>{ const q=+String(x.menge==null?1:x.menge).replace(",",".")||1, u=ANF_EINH.includes(x.einheit)?x.einheit:"Stück"; return `${String(q).replace(".",",")} ${u} ${x.text.trim()}`; }).join("\n"); }
  catch(e){ return null; } }
async function anfFotoText(f){ const E=window.__elioFrage; if(!E||!E.bereit()) return [];
  const b64=await new Promise((ok,no)=>{ const r=new FileReader(); r.onload=()=>ok(String(r.result).split(",")[1]); r.onerror=no; r.readAsDataURL(f); });
  const txt=await E.frage("Lies die Materialliste vom Foto (Zettel, Lieferschein, Notiz eines Elektrikers). Gib NUR die Positionen zurück, eine pro Zeile im Format „Menge Einheit Bezeichnung“, z. B. „50 m NYM-J 3×1,5“ oder „1 Stück PTU-Klemme PE“. Steht keine Menge da, nimm 1 Stück. Zusammengehöriges ist EINE Position („PTU-Klemme PE“ = eine Klemme in PE). Keine Anmerkungen, keine Klammern, keine Rückfragen, nichts erfinden, Unleserliches weglassen.",
    [{type:"image",source:{type:"base64",media_type:f.type||"image/jpeg",data:b64}},{type:"text",text:"Positionen:"}],700);
  return anfNurPositionen(txt); }

/* ===== Sprechen und Zettel als eigenes Blatt (Max 17.12.2026, Vorschlag „Material-Sprechen-Vorschlag.png“) =====
   1. Elio hört zu: großer Kreis, das Gesagte erscheint live – in die Liste kommt noch nichts.
   2. Elio ordnet: darunter die Positionen mit Bild, Punkt und Menge. ✓ übernimmt alle, X verwirft. Kreis antippen = weiter sprechen.
   3. Zettel: Foto oben zur Kontrolle, darunter das Gelesene. */
let ANF_SP=null;
const anfSpUhr=S=>{ const s=Math.floor((Date.now()-S.t0)/1000); return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; };
function anfSpBlatt(art,file){ anfSpStop(true); const S=ANF_SP={art,text:"",pos:[],laeuft:false,ordnet:false,t0:0};
  const elio=!!(window.__elioFrage&&window.__elioFrage.bereit());
  const html=`<div class="af-sp">${art==="sprechen"?`<div class="af-sp-mic"><button type="button" class="af-sp-kreis" data-afs="mic" aria-label="Aufnahme">${icon("mic")}</button><b class="af-sp-st"></b></div>
      <div class="af-sp-txtw"><p class="sup ios-k">Verstanden</p><div class="ios-grp"><div class="af-sp-txt"></div></div></div>`
    :`<div class="af-sp-foto"><img alt="Zettel"><button type="button" class="af-sp-neu" data-afs="neu">Neu fotografieren</button><input type="file" accept="image/*" capture="environment" id="afFoto2" hidden></div><b class="af-sp-st af-sp-st2"></b>`}
    <div class="af-sp-posw"><p class="sup ios-k af-sp-k"></p><div class="ios-grp af-sp-pos"></div><p class="sup ios-fuss af-sp-hin">${anfIos()?"✓ oben übernimmt alle in die Anforderung, X verwirft. Ändern kannst du danach in der Liste.":"„Übernehmen“ setzt alle in die Anforderung. Ändern kannst du danach in der Liste."}</p></div>
    ${anfIos()?"":`<div class="af-sp-fuss"><button type="button" class="btn-text" data-afs="weg">Verwerfen</button><button type="button" class="btn-filled" data-afs="ok">Übernehmen</button></div>`}</div>`;
  const U=anfUnter(art==="sprechen"?"Material sagen":"Zettel",html,()=>anfSpUebernehmen(S),()=>anfSpVerwerfen(S)); if(!U) return; S.U=U; S.el=U.el; if(S.el.classList.contains("blatt2")) S.el.classList.add("af-sp-b2");
  S.el.addEventListener("click",ev=>{ const b=ev.target.closest("[data-afs]"); if(!b) return; ev.stopPropagation(); ev.preventDefault(); const a=b.dataset.afs;
    if(a==="mic"){ if(S.laeuft) anfSpStop(); else anfSpStart(S); }
    else if(a==="rm"){ const z=S.pos[+b.dataset.i]; if(z){ z._weg=true; if(z._zeile){ (S.entfernt=S.entfernt||new Set()).add(z._zeile); } S.pos.splice(+b.dataset.i,1); anfSpZeichnen(S); } }
    else if(a==="neu"){ const f=document.getElementById("afFoto2"); if(f) f.click(); }
    else if(a==="ok"){ S.U.zu(); anfSpUebernehmen(S); }
    else if(a==="weg"){ anfSpVerwerfen(S); S.U.zu(); } });
  if(art==="sprechen") anfSpStart(S); else anfSpFoto(file);
  anfSpZeichnen(S); }
function anfSpZeichnen(S){ S=S||ANF_SP; if(!S||!S.el||!S.el.isConnected) return; const q=c=>S.el.querySelector(c), elio=!!(window.__elioFrage&&window.__elioFrage.bereit());
  const st=q(".af-sp-st"); if(st) st.textContent=S.laeuft?`Ich höre zu · ${anfSpUhr(S)}${S.ordnet&&elio?" · Elio sortiert mit":""}`:S.ordnet?(S.art==="foto"?"Elio liest den Zettel …":elio?"Elio ordnet …":"Wird geordnet …"):S.art==="foto"?(S.fehler||""):S.pos.length?"Antippen zum Weitersprechen":"Antippen zum Sprechen";
  const k=q(".af-sp-kreis"); if(k){ k.classList.toggle("an",S.laeuft); k.setAttribute("aria-label",S.laeuft?"Fertig gesprochen":"Sprechen"); }
  const tx=q(".af-sp-txt"); if(tx) tx.innerHTML=S.text||S.zw?`„${esc(S.text)}${S.zw?` <span class="af-sp-zw">${esc(S.zw)}</span>`:""}“`:`<span class="af-sp-zw">${S.laeuft?"Einfach sagen, was gebraucht wird – z. B. „50 Meter NYM 3×1,5 und zwei Packungen Wago 221-413“":"Noch nichts gesagt"}</span>`;
  const w=q(".af-sp-txtw"); if(w) w.hidden=!S.text&&!S.zw&&!S.laeuft;
  const pw=q(".af-sp-posw"); if(pw) pw.hidden=!S.pos.length;
  const kk=q(".af-sp-k"); if(kk) kk.textContent=`${S.art==="foto"?"Gelesen":elio?(S.laeuft?"Elio sortiert live":"Daraus macht Elio"):"Erkannt"} · ${S.pos.length}`;
  const ps=q(".af-sp-pos"); if(ps) ps.innerHTML=S.pos.map((z,i)=>{ const h=anfPosZeile(z,i).replace(/^<button type="button" class="ios-r af-pos" data-afi="\d+">/,'<div class="ios-r af-pos af-sp-z">').replace(/<\/button>$/,`<button type="button" class="af-sp-rm" data-afs="rm" data-i="${i}" aria-label="Entfernen">${icon("close")}</button></div>`); return h; }).join("");
  const b2=S.el.closest&&S.el.closest(".blatt2"), ok=b2&&b2.querySelector(".bl-kopf .bl-ok"); if(ok) ok.classList.toggle("bereit",S.pos.length>0||!!S.text); }
function anfSpStart(S){ const SR=window.SpeechRecognition||window.webkitSpeechRecognition; if(!SR){ toast("Spracheingabe geht in diesem Browser nicht"); return; }
  const r=new SR(); r.lang="de-DE"; r.interimResults=true; r.continuous=true; S.r=r; S.laeuft=true; S.t0=Date.now(); S.neu=""; S.zw=""; const vorher=S.text;
  clearInterval(S.uhr); S.uhr=setInterval(()=>anfSpZeichnen(S),500);
  /* live (Max 17.12.2026): bei jeder kurzen Sprechpause sortiert Elio das ganze Gesagte neu – die Positionen stehen schon während des Sprechens da */
  r.onresult=e=>{ let fin="", zw=""; [...e.results].forEach(x=>{ if(x.isFinal) fin+=" "+x[0].transcript; else zw+=" "+x[0].transcript; }); S.neu=fin.replace(/\s+/g," ").trim(); S.zw=zw.replace(/\s+/g," ").trim(); S.text=[vorher,S.neu].filter(Boolean).join(" "); anfSpZeichnen(S);
    clearTimeout(S.tm); S.tm=setTimeout(()=>anfSpLive(S),1100); };
  r.onerror=e=>{ if(e.error==="not-allowed"||e.error==="service-not-allowed") toast("Mikrofon nicht erlaubt – in den Einstellungen freigeben"); };
  r.onend=()=>{ clearInterval(S.uhr); clearTimeout(S.tm); S.laeuft=false; S.r=null; const neu=[S.neu,S.zw].filter(Boolean).join(" ").trim(); S.text=[vorher,neu].filter(Boolean).join(" "); S.zw=""; S.neu="";
    if(S.weg) return; anfSpZeichnen(S); anfSpLive(S); };
  try{ r.start(); }catch(e){ S.laeuft=false; clearInterval(S.uhr); toast("Spracheingabe konnte nicht starten"); } anfSpZeichnen(S); }
function anfSpStop(weg){ const S=ANF_SP; if(!S) return; if(weg){ S.weg=true; } if(S.r){ try{ weg?S.r.abort():S.r.stop(); }catch(e){} } if(weg){ clearInterval(S.uhr); ANF_SP=null; } }
function anfSpFoto(f){ const S=ANF_SP; if(!S||!f) return; S.pos.forEach(z=>z._weg=true); S.pos=[]; S.fehler=""; const img=S.el.querySelector(".af-sp-foto img"); if(img){ try{ if(S.bild) URL.revokeObjectURL(S.bild); }catch(e){} S.bild=URL.createObjectURL(f); img.src=S.bild; }
  S.ordnet=true; anfSpZeichnen(S);
  anfFotoText(f).then(L=>{ if(S.weg) return; S.ordnet=false; if(!L.length) S.fehler="Auf dem Foto keine Positionen erkannt – neu fotografieren"; S.pos=anfZeilenBauen(L.join("\n"),()=>anfSpZeichnen(S)); anfSpZeichnen(S); anfSpFertig(S); })
    .catch(()=>{ if(S.weg) return; S.ordnet=false; S.fehler="Elio konnte den Zettel nicht lesen – neu fotografieren"; anfSpZeichnen(S); }); }
/* ✓: alles in die Anforderung – läuft noch etwas (Aufnahme, Elio ordnet), wird übernommen, sobald es fertig ist */
function anfSpUebernehmen(S){ S.uebern=true; if(S.laeuft&&S.r){ try{ S.r.stop(); }catch(e){} } anfSpFertig(S); }
function anfSpFertig(S){ if(!S.uebern||S.laeuft||S.ordnet||S.inflight||S.weg||S.fertig) return; S.fertig=true; if(ANF_E){ S.pos.forEach(z=>{ z._cb=null; }); ANF_E.pos.push(...S.pos); anfIosNeu(); } if(ANF_SP===S) ANF_SP=null;
  if(S.pos.length) toast(`${S.pos.length} Position${S.pos.length>1?"en":""} übernommen`); }
function anfSpVerwerfen(S){ S.weg=true; S.pos.forEach(z=>z._weg=true); if(S.r){ try{ S.r.abort(); }catch(e){} } clearInterval(S.uhr); if(ANF_SP===S) ANF_SP=null; }
/* Ganzes Gesagtes neu sortieren; gleiche Zeilen behalten ihre Position (kein neuer Abgleich), vom Mitarbeiter Entferntes bleibt weg */
const anfSpAlles=S=>[S.text,S.zw].filter(Boolean).join(" ").trim();
function anfSpLive(S){ if(S.weg) return; const t=anfSpAlles(S); if(!t||t===S.geordnet){ anfSpFertig(S); return; } if(S.inflight){ S.nochmal=true; return; }
  S.inflight=true; S.ordnet=true; anfSpZeichnen(S); S.cache=S.cache||new Map(); S.entfernt=S.entfernt||new Set();
  anfOrdnen(t,true).then(L=>{ if(S.weg) return; if(L==null) return; S.geordnet=t; const neu=[];
    String(L).split(/\n+/).map(x=>x.trim()).filter(Boolean).forEach(zeile=>{ const k=zeile.toLowerCase(); if(S.entfernt.has(k)) return; let z=S.cache.get(k);
      if(!z||z._weg){ z=anfZeilenBauen(zeile,()=>anfSpZeichnen(S))[0]; if(!z) return; z._zeile=k; S.cache.set(k,z); } neu.push(z); });
    S.pos.filter(z=>!neu.includes(z)).forEach(z=>{ z._weg=true; if(z._zeile) S.cache.delete(z._zeile); }); S.pos=neu; })
  .catch(()=>{}).finally(()=>{ S.inflight=false; S.ordnet=!!S.nochmal; anfSpZeichnen(S); if(S.nochmal&&!S.weg){ S.nochmal=false; anfSpLive(S); } else anfSpFertig(S); }); }

/* ===== Benachrichtigungen am iPhone wie ein Postfach (Max 17.12.2026, Variante B) =====
   Oben Umschalter Alle · Ungelesen · Angeheftet, rechts Filter (Kategorien, Archiv). Tage als graue Gruppen.
   Nach links wischen: Anheften · Archivieren · Löschen. Archiviert = gelesen und aus der Liste, im Filter unter „Archiv“ wiederzufinden. */
if(typeof IC!=="undefined"){ IC.archive=IC.archive||"M20.54 5.23l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.16.55L3.46 5.23C3.17 5.57 3 6.02 3 6.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.48-.17-.93-.46-1.27zM12 17.5 6.5 12H10v-2h4v2h3.5L12 17.5zM5.12 5l.81-1h12l.94 1H5.12z"; IC.del=IC.del||"M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"; }
const mlIos=()=>typeof IOS_BLATT!=="undefined"&&IOS_BLATT&&typeof istHandy==="function"&&istHandy();
let ML_SEG="alle";
function mlIosHtml(L,S,K){ const kat=META.mlKat||"alle", arch=kat==="archiv";
  let X=arch?L.filter(m=>S.arch[m.id]):L.filter(m=>!S.arch[m.id]&&(kat==="alle"||mlKatVon(m.id)===kat));
  if(!arch&&ML_SEG==="neu") X=X.filter(m=>!S.gel[m.id]); if(!arch&&ML_SEG==="pin") X=X.filter(m=>S.pin[m.id]);
  const tag=m=>{ const d=new Date(m.t), h=new Date(); h.setHours(0,0,0,0); const n=Math.round((h-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5); return n<=0?"Heute":n===1?"Gestern":n<7?"Diese Woche":"Früher"; };
  const G=[]; [...X.filter(m=>S.pin[m.id]&&ML_SEG!=="pin").map(m=>["Angeheftet",m]),...X.filter(m=>!(S.pin[m.id]&&ML_SEG!=="pin")).map(m=>[tag(m),m])].forEach(([t,m])=>{ let g=G.find(x=>x.t===t); if(!g){ g={t,L:[]}; G.push(g); } g.L.push(m); });
  const neu=L.filter(m=>!S.gel[m.id]&&!S.arch[m.id]).length, katN=(K.find(x=>x[0]===kat)||[,arch?"Archiv":"Alle"])[1];
  const zeile=m=>{ const u=!S.gel[m.id];
    return `<div class="mli-w" data-id="${esc(m.id)}"><div class="mli-ak"><button type="button" class="mli-pin" data-act="mliPin" data-id="${esc(m.id)}">${mlSvg("pin")}<span>${S.pin[m.id]?"Lösen":"Anheften"}</span></button><button type="button" class="mli-arch" data-act="mliArch" data-id="${esc(m.id)}">${icon("archive")}<span>${arch?"Zurück":"Archiv"}</span></button><button type="button" class="mli-del" data-act="mliDel" data-id="${esc(m.id)}">${icon("del")}<span>Löschen</span></button></div>
      <div class="mli-z${u?" neu":""}" data-act="mlKlick" data-id="${esc(m.id)}" role="button" tabindex="0">${mlAv(m)}<span class="mli-tx"><span class="mli-k"><b>${esc(mlName(m))}</b><small>${esc(wann(m.t))}</small></span><span class="mli-h">${esc(m.h)}</span>${m.s?`<span class="mli-s">${esc(m.s)}</span>`:""}</span>${u?`<i class="mli-p"></i>`:""}</div></div>`; };
  return `<div class="mli-kopf"><div class="seg mli-seg" role="group">${[["alle","Alle"],["neu","Ungelesen"],["pin","Angeheftet"]].map(([k,t])=>`<button type="button" data-act="mliSeg" data-v="${k}" aria-pressed="${!arch&&ML_SEG===k}">${t}</button>`).join("")}</div>
      <button type="button" class="mli-f${kat!=="alle"?" an":""}" data-act="mliFilter" aria-label="Filter">${icon("filt")}</button></div>
    ${kat!=="alle"||neu?`<div class="mli-info"><span>${kat!=="alle"?esc(katN):""}</span>${neu&&!arch?`<button type="button" class="mli-gel" data-act="mlAlleGel">Alle gelesen</button>`:""}</div>`:""}
    ${G.length?G.map(g=>`<p class="sup ios-k">${esc(g.t)}</p><div class="ios-grp mli-g">${g.L.map(zeile).join("")}</div>`).join(""):`<div class="ml-leer"><span>${arch?"Nichts archiviert":ML_SEG==="pin"?"Nichts angeheftet":ML_SEG==="neu"?"Alles gelesen":"Aktuell keine Benachrichtigungen"}</span></div>`}
    ${G.length?`<p class="sup ios-fuss mli-hw">Nach links wischen: Anheften, Archivieren oder Löschen</p>`:""}
    ${Object.keys(S.weg).length?`<div class="ml-fuss"><button class="btn-text" data-act="mlWiederher">Gelöschte wieder anzeigen</button></div>`:""}`; }
/* Wischen: Zeile nach links ziehen, Knöpfe dahinter; eine offene Zeile schließt sich, wenn eine andere aufgeht */
(()=>{ let z=null,x0=0,y0=0,dx=0,quer=null,offen=null; const BREITE=216;
  const zu=w=>{ if(!w) return; const r=w.querySelector(".mli-z"); r.style.transition="transform .25s"; r.style.transform=""; w.classList.remove("auf"); if(offen===w) offen=null; };
  document.addEventListener("touchstart",e=>{ const r=e.target.closest&&e.target.closest(".mli-z"); if(!r){ if(offen&&!e.target.closest(".mli-ak")) zu(offen); return; } z=r; x0=e.touches[0].clientX; y0=e.touches[0].clientY; dx=0; quer=null; if(offen&&offen!==r.parentElement) zu(offen); },{passive:true});
  document.addEventListener("touchmove",e=>{ if(!z) return; const mx=e.touches[0].clientX-x0, my=e.touches[0].clientY-y0; if(quer===null&&Math.abs(mx)+Math.abs(my)>8) quer=Math.abs(mx)>Math.abs(my); if(!quer) return;
    const basis=z.parentElement.classList.contains("auf")?-BREITE:0; dx=Math.max(-BREITE-30,Math.min(0,basis+mx)); z.style.transition="none"; z.style.transform=`translateX(${dx}px)`; },{passive:true});
  document.addEventListener("touchend",()=>{ if(!z) return; const w=z.parentElement; if(quer){ z.style.transition="transform .25s"; if(dx<-BREITE/2){ z.style.transform=`translateX(${-BREITE}px)`; w.classList.add("auf"); offen=w; z.dataset.weg=Date.now(); } else zu(w); } z=null; },{passive:true});
  document.addEventListener("click",e=>{ const r=e.target.closest&&e.target.closest(".mli-z"); if(r&&(r.parentElement.classList.contains("auf")||Date.now()-(+r.dataset.weg||0)<400)){ e.stopPropagation(); e.preventDefault(); zu(r.parentElement); } },true); })();
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="mli"]'); if(!b) return; const a=b.dataset.act; if(!["mliSeg","mliFilter","mliPin","mliArch","mliDel"].includes(a)) return; e.stopPropagation(); e.preventDefault();
  const S=mlSt(), id=b.dataset.id;
  if(a==="mliSeg"){ ML_SEG=b.dataset.v; if(META.mlKat==="archiv"){ META.mlKat="alle"; metaSave(); } mlFuellen(); return; }
  if(a==="mliFilter"){ const L=meldungen(), K=ML_KAT.filter(([k])=>k==="alle"||(k==="meldung"?mlHatMeldungen():L.some(m=>mlKatVon(m.id)===k))), kat=META.mlKat||"alle";
    iosMenu(b.getBoundingClientRect(),[...K.map(([k,t])=>({t:k==="alle"?"Alle Kategorien":t,an:kat===k,fn:()=>{ META.mlKat=k; metaSave(); mlFuellen(); }})),{t:"Archiv",an:kat==="archiv",fn:()=>{ META.mlKat="archiv"; metaSave(); mlFuellen(); }}]); return; }
  if(a==="mliPin"){ if(S.pin[id]) delete S.pin[id]; else S.pin[id]=1; }
  if(a==="mliArch"){ if(S.arch[id]) delete S.arch[id]; else { S.arch[id]=1; S.gel[id]=1; delete S.pin[id]; } }
  if(a==="mliDel"){ S.weg[id]=1; delete S.pin[id]; delete S.arch[id]; S.gel[id]=1; }
  mlStSpeichern(); mlGlocke(); mlFuellen();
  if(a==="mliArch"||a==="mliDel") toast(a==="mliDel"?"Gelöscht":S.arch[id]?"Archiviert":"Zurückgeholt","Rückgängig",()=>{ const T=mlSt(); if(a==="mliDel") delete T.weg[id]; else if(T.arch[id]) delete T.arch[id]; else T.arch[id]=1; mlStSpeichern(); mlGlocke(); mlFuellen(); }); },true);
