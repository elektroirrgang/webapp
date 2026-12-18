/* Eigenes Profil – gemeinsam für alle Apps (tools/build.py setzt es ein).
   Datensatz „profile“ je Mitarbeiter (id = Mail, klein): {vorname, nachname, ruf, bild (kleines JPEG als data-URL)}.
   Liegt in „Kundendaten/_App-Daten/profile“, damit Name und Bild in allen Apps und auf allen Geräten gleich sind.
   Ändern kann jeder nur sein eigenes Profil. Die Rolle kommt aus Microsoft (Chef weist sie zu), hier wird sie nur angezeigt. */
const ROLLE_TXT={Admin:["Admin","darf alles, vergibt Rollen in Microsoft"],Buero:["Büro","Aufträge, Material bestellen, Kunden pflegen"],
  Entwickler:["Entwickler","wie Admin, dazu Testwerkzeuge"],Mitarbeiter:["Mitarbeiter","bearbeitet eigene Prüfungen, Übergaben und Notizen"]};
function echteRollen(){ const a=typeof Auth!=="undefined"&&Auth.account; return ((a&&a.idTokenClaims&&a.idTokenClaims.roles)||[]).map(r=>r==="Büro"?"Buero":r); } /* Wert der App-Rolle kann „Buero“ oder „Büro“ sein */
/* ===== Ansicht als Mitarbeiter (Max 13.11.2026) =====
   Der Entwickler kann die Apps so sehen wie ein normaler Mitarbeiter: ohne Admin-, Büro- und Entwickler-Rechte in der Oberfläche.
   Gilt für alle Apps auf diesem Gerät (localStorage), zurück über Einstellungen ganz oben. Nur Ansicht – Microsoft-Rechte bleiben, was gespeichert wird, ist echt. */
const ANSICHT_KEY="irrgang_ansicht_ma";
function echtEntwickler(){ try{ if(echteRollen().includes("Entwickler")) return true;
  const T=typeof EINST!=="undefined"&&EINST.team||[], ich=String((typeof ME!=="undefined"&&ME.mail)||"").toLowerCase(); return !!ich&&T.some(m=>m.mail===ich&&m.entwickler&&m.status!=="weg"); }catch(e){ return false; } }
function ansichtMaAktiv(){ try{ return localStorage.getItem(ANSICHT_KEY)==="1"&&echtEntwickler(); }catch(e){ return false; } }
function ansichtMaAnwenden(){ if(typeof ME==="undefined"||!ME||!ansichtMaAktiv()) return; ME.admin=false; ME.buero=false; ME.ansichtMa=true; }
function ansichtMaSetzen(an){ try{ an?localStorage.setItem(ANSICHT_KEY,"1"):localStorage.removeItem(ANSICHT_KEY); }catch(e){}
  if(typeof toast==="function") toast(an?"Ansicht als Mitarbeiter – zurück unter Einstellungen":"Zurück in der Entwickler-Ansicht"); setTimeout(()=>location.reload(),600); }
function ansichtZeile(an){ return `<div class="li" role="button" tabindex="0" data-act="ansichtMa"><span class="av">${icon("person")}</span><span class="lt"><span class="h">${an?"Zurück zur Entwickler-Ansicht":"Als Mitarbeiter ansehen"}</span><span class="s">${an?"Du siehst die Apps gerade wie ein Mitarbeiter – ohne Admin-, Büro- und Entwicklerfunktionen":"Zeigt alle Apps auf diesem Gerät so, wie ein normaler Mitarbeiter sie sieht"}</span></span><span class="st">${typeof pill==="function"?pill(an?"ok":"wip",an?"an":"aus"):""}</span></div>`; }
/* oben auf der Einstellungsseite, solange die Mitarbeiter-Ansicht läuft */
function ansichtKarte(){ return ansichtMaAktiv()?`<div class="sec-lbl">Ansicht als Mitarbeiter</div><div class="list">${ansichtZeile(true)}</div>`:""; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="ansichtMa"]'); if(!b) return; e.stopImmediatePropagation(); e.preventDefault(); ansichtMaSetzen(!ansichtMaAktiv()); },true);
/* beim Start einmal erinnern, damit die Ansicht nicht vergessen wird */
addEventListener("load",()=>setTimeout(()=>{ if(ansichtMaAktiv()&&typeof toast==="function") toast("Ansicht als Mitarbeiter – zurück unter Einstellungen"); },2500));
function meineRollen(){ const R=echteRollen(); return ansichtMaAktiv()?["Mitarbeiter"]:R; }
function meineRolle(){ const R=meineRollen(); const k=["Admin","Entwickler","Buero","Mitarbeiter"].find(x=>R.includes(x)); return k?ROLLE_TXT[k]:ME.admin?ROLLE_TXT.Admin:ROLLE_TXT.Mitarbeiter; }
const profilVon=mail=>mail&&DB.profile?DB.profile.get(String(mail).toLowerCase()):null;
let msName=null;
/* Microsoft-Anzeigename bereinigen: „Maximilian Pevec / Elektro Irrgang“, „Joachim Irrgang | Elektro Irrgang“, „Pevec, Max“ → Vor- und Nachname */
const nameSauber=n=>String(n||"").split(/\s+[|/–]\s+|\s*[|/]\s*/)[0].replace(/\s+/g," ").trim();
function nameTeile(n){ n=nameSauber(n); if(n.includes("@")) return {vor:"",nach:""}; if(n.includes(",")){ const [nach,vor]=n.split(",").map(x=>x.trim()); return {vor:vor||"",nach:nach||""}; }
  const t=n.split(" ").filter(Boolean); return t.length>1?{vor:t.slice(0,-1).join(" "),nach:t[t.length-1]}:{vor:t[0]||"",nach:""}; }
const pfKaputt=p=>!!(p&&/[|/]/.test(`${p.vorname||""}${p.nachname||""}`));
/* Profil auf ME anwenden: Name für „erstellt von“, Prüfer usw.; ruf für die Begrüßung */
function profilAnwenden(){
  if(!ME||!ME.mail) return; if(msName==null||!ME._pf){ const t=nameTeile(ME.name); msName=[t.vor,t.nach].filter(Boolean).join(" ")||ME.name; }
  const p0=profilVon(ME.mail), p=pfKaputt(p0)?null:p0, voll=p?[p.vorname,p.nachname].filter(Boolean).join(" ").trim():"";
  ME.name=voll||msName||ME.name; ME.ruf=(p&&(p.ruf||p.vorname))||nameTeile(msName).vor||ME.name; ME.bild=p&&p.bild||""; ME._pf=true;
}
function profilAvatar(){ profilAnwenden(); const b=document.getElementById("avBtn"), t=document.getElementById("avTxt"); if(!b) return;
  if(ME.bild){ b.style.backgroundImage=`url("${ME.bild}")`; b.classList.add("mit-bild"); if(t) t.textContent=""; }
  else { b.style.backgroundImage=""; b.classList.remove("mit-bild"); }
  /* ohne Foto: dieselbe Farbe wie überall sonst für diese Person */
  if(!ME.bild&&ME.mail){ const f=persFarbe(ME.mail); b.style.backgroundColor=f; b.style.color=persSchrift(f); } else { b.style.backgroundColor=""; b.style.color=""; } }
let pfBild=null;
/* Konto als eigene Seite (Unterseite von „Mehr“); kontoDialog bleibt für alte Aufrufe und leitet um */
function kontoDialog(){ pfBild=null; if(typeof einIos==="function"&&einIos()&&typeof IOS_BLATT!=="undefined"&&IOS_BLATT){ kontoDialogAlt(); return; } go({v:"konto"}); }   /* iPhone: Profil als Irrgang-Blatt (Max 17.12.2026) */
function kontoView(){
  profilAnwenden(); const p0=profilVon(ME.mail)||{}, kaputt=pfKaputt(p0), p=kaputt?Object.assign({},p0,{vorname:null,nachname:null}):p0, r=meineRolle(); if(pfBild===null||pfBild===undefined) pfBild=p.bild||"";
  const t=nameTeile(msName||ME.name), vn=p.vorname!=null&&p.vorname!==""?p.vorname:t.vor, nn=p.nachname!=null&&p.nachname!==""?p.nachname:t.nach;
  return `<div class="narrow pf-seite"><section class="pf-karte"><button type="button" class="pf-bild gross" data-act="pfBildWahl" aria-label="Profilbild ändern" style="${pfBild?`background-image:url('${pfBild}')`:""}">${pfBild?"":esc(initials(ME.name))}<span class="pf-cam">${icon("cam")}</span></button>
      <b class="pf-name">${esc(ME.name)}</b><span class="pf-mail">${esc(ME.mail)}</span><span class="pf-rolle">${esc(r[0])}</span><small class="pf-rtext">${esc(r[1])}</small>
      ${pfBild?`<button type="button" class="btn-text pf-weg" data-act="pfBildWeg">Bild entfernen</button>`:""}</section>
    <div class="sec-lbl">Name</div>
    <div class="fg1"><div class="row2">${tf("vorname","Vorname",vn,{form:true})}${tf("nachname","Nachname",nn,{form:true})}</div>
      ${tf("ruf","So möchte ich begrüßt werden",p.ruf||"",{form:true,ph:vn||"z. B. Max"})}</div>
    <p class="meta" style="margin:10px 4px 0">Den Namen sehen alle Kollegen, z. B. bei „Dabei“ und als Ersteller von Übergaben. Die Rolle vergibt der Chef in Microsoft.</p>
    <div class="pf-fuss"><button class="btn-text danger" data-act="logout">Abmelden</button><span style="flex:1"></span><button class="btn-filled" data-act="pfSave">Speichern</button></div>
    <input type="file" id="pfDatei" accept="image/*" hidden></div>`; }
function kontoDialogAlt(){
  profilAnwenden(); const p0=profilVon(ME.mail)||{}, kaputt=pfKaputt(p0), p=kaputt?Object.assign({},p0,{vorname:null,nachname:null}):p0, r=meineRolle(); pfBild=p.bild||"";
  const t=nameTeile(msName||ME.name), vn=p.vorname!=null&&p.vorname!==""?p.vorname:t.vor, nn=p.nachname!=null&&p.nachname!==""?p.nachname:t.nach;
  dialog("Mein Profil",`<div class="pf-kopf"><button type="button" class="pf-bild" data-act="pfBildWahl" aria-label="Profilbild ändern" style="${pfBild?`background-image:url('${pfBild}')`:""}">${pfBild?"":esc(initials(ME.name))}<span class="pf-cam">${icon("cam")}</span></button>
      <div class="pf-info"><b>${esc(ME.mail)}</b><span class="pf-rolle">${esc(r[0])}</span><small>${esc(r[1])}</small></div></div>
    ${pfBild?`<button type="button" class="btn-text pf-weg" data-act="pfBildWeg">Bild entfernen</button>`:""}
    <div class="fg1" style="margin-top:12px"><div class="row2">${tf("vorname","Vorname",vn,{form:true})}${tf("nachname","Nachname",nn,{form:true})}</div>
      ${tf("ruf","So möchte ich begrüßt werden",p.ruf||"",{form:true,ph:vn||"z. B. Max"})}</div>
    <p class="sup" style="margin:12px 4px 0">Den Namen sehen alle Kollegen, z. B. bei „Dabei“ und als Ersteller von Übergaben. Die Rolle vergibt der Chef in Microsoft.</p>
    ${typeof syncText==="function"?`<p class="sup" id="syncState" style="margin:8px 4px 0">${esc(syncText())}</p>`:""}
    <input type="file" id="pfDatei" accept="image/*" hidden>`,
    `<button class="btn-text danger" data-act="logout">Abmelden</button><span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="pfSave">Speichern</button>`);
}
/* ===== Profilbild zuschneiden: verschieben (ziehen), zoomen (Regler, Mausrad, zwei Finger), drehen.
   Der Kreis zeigt, was später zu sehen ist; daneben die Vorschau in Groß und in Profilbild-Größe. ===== */
Object.assign(IC,{pzMinus:"M19 13H5v-2h14v2z",pzPlus:"M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",pzDreh:"M7.11 8.53 5.7 7.11C4.8 8.27 4.24 9.61 4.07 11h2.02c.14-.87.49-1.72 1.02-2.47zM6.09 13H4.07c.17 1.39.72 2.73 1.62 3.89l1.41-1.42c-.52-.75-.87-1.59-1.01-2.47zm1.01 5.32c1.16.9 2.51 1.44 3.9 1.61V17.9c-.87-.15-1.71-.49-2.46-1.03L7.1 18.32zM13 4.07V1L8.45 5.55 13 10V6.09c2.84.48 5 2.94 5 5.91s-2.16 5.43-5 5.91v2.02c3.95-.49 7-3.85 7-7.93s-3.05-7.44-7-7.93z"});
let PZ=null;
async function pfBildLaden(f){
  try{ const url=URL.createObjectURL(f), img=new Image(); await new Promise((ok,no)=>{ img.onload=ok; img.onerror=no; img.src=url; });
    pzOeffnen(img,url); }catch(e){ toast("Das Bild konnte nicht gelesen werden"); } }
/* o (optional, Max 17.12.2026 für Kundenlogos): {titel, vt (Text unter der Vorschau), logo (weißer Grund, auch kleiner als der Kreis), fertig(dataURL)}.
   Am iPhone als Irrgang-Blatt: X links, Titel mittig, Haken rechts. */
function pzOeffnen(img,url,o){ o=o||{}; document.getElementById("pfZu")?.remove(); const ios=typeof IOS_BLATT!=="undefined"&&IOS_BLATT&&typeof blHandy==="function"&&blHandy(), titel=o.titel||"Profilbild zuschneiden";
  document.body.insertAdjacentHTML("beforeend",`<div id="pfZu" class="pz${ios?" pz-ios":""}" role="dialog" aria-modal="true" aria-label="${esc(titel)}"><div class="pz-box">
    ${ios?`<div class="bl-kopf pz-kopf"><span class="bl-griff"></span><button type="button" class="bl-x" data-pz="ab" aria-label="Abbrechen">${icon("close")}</button><b>${esc(titel)}</b><button type="button" class="bl-ok bereit" data-pz="ok" aria-label="Übernehmen">${icon("check")}</button></div>`:""}
    <h2>${esc(titel)}</h2><p class="pz-tip">Ziehen zum Verschieben, Regler oder zwei Finger zum Zoomen.</p>
    <div class="pz-mitte"><div class="pz-buehne"><canvas id="pzC"></canvas><i class="pz-kreis"></i></div>
      <div class="pz-seite"><div class="pz-vor"><canvas id="pzV1" width="192" height="192"></canvas><canvas id="pzV2" width="80" height="80"></canvas></div><span class="pz-vt">${esc(o.vt||"So sehen dich die Kollegen")}</span></div></div>
    <div class="pz-zoom"><button type="button" class="pz-rund" data-pz="minus" aria-label="Kleiner">${icon("pzMinus")}</button><input type="range" id="pzZ" min="${o.logo?0.3:1}" max="4" step="0.01" value="1" aria-label="Zoom"><button type="button" class="pz-rund" data-pz="plus" aria-label="Größer">${icon("pzPlus")}</button></div>
    <div class="pz-fuss"><button type="button" class="btn-text" data-pz="dreh">${icon("pzDreh")}Drehen</button><span style="flex:1"></span><button type="button" class="btn-text" data-pz="ab">Abbrechen</button><button type="button" class="btn-filled" data-pz="ok">Übernehmen</button></div></div></div>`);
  const C=document.getElementById("pzC"), B=C.parentElement, S=Math.round(B.getBoundingClientRect().width)||300, dpr=Math.min(2,window.devicePixelRatio||1);
  C.width=C.height=Math.round(S*dpr); C.style.width=C.style.height=S+"px";
  PZ={img,url,S,z:1,x:0,y:0,r:0,ptr:new Map(),logo:!!o.logo,zMin:o.logo?0.3:1,fertig:o.fertig||null};
  if(o.logo){ const z0=Math.max(0.3,Math.min(1,Math.min(img.width,img.height)/Math.max(img.width,img.height)*PZ_R*0.92)); PZ.z=z0; const zr=document.getElementById("pzZ"); if(zr) zr.value=z0; }   /* Logo startet ganz sichtbar im Kreis */
  pzMale();
  const z=document.getElementById("pzZ"); z.addEventListener("input",()=>{ pzZoom(+z.value); });
  B.addEventListener("pointerdown",e=>{ B.setPointerCapture(e.pointerId); PZ.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY}); PZ.ab=null; });
  B.addEventListener("pointermove",e=>{ if(!PZ||!PZ.ptr.has(e.pointerId)) return; const alt=PZ.ptr.get(e.pointerId), P=[...PZ.ptr.values()];
    if(PZ.ptr.size===1){ PZ.x+=e.clientX-alt.x; PZ.y+=e.clientY-alt.y; PZ.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY}); pzGrenzen(); pzMale(); return; }
    PZ.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY}); const Q=[...PZ.ptr.values()], d=Math.hypot(Q[0].x-Q[1].x,Q[0].y-Q[1].y);
    if(PZ.ab){ pzZoom(PZ.ab.z*d/PZ.ab.d); } else PZ.ab={d,z:PZ.z}; });
  const los=e=>{ if(PZ){ PZ.ptr.delete(e.pointerId); if(PZ.ptr.size<2) PZ.ab=null; } };
  B.addEventListener("pointerup",los); B.addEventListener("pointercancel",los);
  B.addEventListener("wheel",e=>{ e.preventDefault(); pzZoom(PZ.z*Math.exp(-e.deltaY*0.0015)); },{passive:false}); }
/* Bildgröße so, dass der Ausschnitt immer voll ist (kein leerer Rand im Kreis) */
const pzMasse=()=>{ const q=PZ.r%180!==0, w=q?PZ.img.height:PZ.img.width, h=q?PZ.img.width:PZ.img.height, k=PZ.S/Math.min(w,h)*PZ.z; return {w:w*k,h:h*k,k}; };
function pzGrenzen(){ const m=pzMasse(), gx=Math.max(0,(m.w-PZ.S)/2), gy=Math.max(0,(m.h-PZ.S)/2); PZ.x=Math.max(-gx,Math.min(gx,PZ.x)); PZ.y=Math.max(-gy,Math.min(gy,PZ.y)); }
function pzZoom(z){ if(!PZ) return; const alt=PZ.z; PZ.z=Math.max(PZ.zMin||1,Math.min(4,z)); PZ.x*=PZ.z/alt; PZ.y*=PZ.z/alt; pzGrenzen(); const r=document.getElementById("pzZ"); if(r&&+r.value!==PZ.z) r.value=PZ.z; pzMale(); }
const PZ_R=0.88; /* Kreis = 88 % der Bühne (6 % Rand je Seite) */
function pzZeichne(c,kreis){ const g=c.getContext("2d"), n=c.width, f=n/(PZ.S*(kreis?PZ_R:1)), m=pzMasse(); g.clearRect(0,0,n,n); if(PZ.logo){ g.fillStyle="#fff"; g.fillRect(0,0,n,n); } g.save(); g.translate(n/2+PZ.x*f,n/2+PZ.y*f); g.rotate(PZ.r*Math.PI/180); g.scale(m.k*f,m.k*f); g.imageSmoothingQuality="high"; g.drawImage(PZ.img,-PZ.img.width/2,-PZ.img.height/2); g.restore(); }
function pzMale(){ if(!PZ) return; [["pzC",false],["pzV1",true],["pzV2",true]].forEach(([id,k])=>{ const c=document.getElementById(id); if(c) pzZeichne(c,k); }); }
/* Der Kreis liegt mit 6 % Rand in der Bühne – genau dieser Bereich wird gespeichert */
function pzFertig(){ const c=document.createElement("canvas"); c.width=c.height=256; pzZeichne(c,true);
  if(PZ.fertig){ const f=PZ.fertig, u=c.toDataURL("image/jpeg",0.85); pzZu(); f(u); return; }
  pfBild=c.toDataURL("image/jpeg",0.85); pzZu(); const b=document.querySelector(".pf-bild"); if(b){ b.style.backgroundImage=`url('${pfBild}')`; b.firstChild&&b.firstChild.nodeType===3&&(b.firstChild.textContent=""); }
  if(nav.v==="konto") toast("Bild übernommen – zum Behalten „Speichern“ tippen"); }
function pzZu(){ if(PZ&&PZ.url) URL.revokeObjectURL(PZ.url); PZ=null; document.getElementById("pfZu")?.remove(); const i=document.getElementById("pfDatei"); if(i) i.value=""; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-pz]"); if(!b||!PZ) return; e.stopPropagation(); const a=b.dataset.pz;
  if(a==="plus") pzZoom(PZ.z+0.25); else if(a==="minus") pzZoom(PZ.z-0.25); else if(a==="dreh"){ PZ.r=(PZ.r+90)%360; pzGrenzen(); pzMale(); } else if(a==="ab") pzZu(); else if(a==="ok") pzFertig(); },true);
document.addEventListener("keydown",e=>{ if(PZ&&e.key==="Escape"){ e.stopPropagation(); pzZu(); } },true);
function pfSpeichern(){
  const F={}; document.querySelectorAll(nav.v==="konto"?".pf-seite [data-f]":"#dlg [data-f]").forEach(e=>F[e.dataset.f]=String(e.value||"").trim());
  const id=String(ME.mail||"").toLowerCase(); if(!id) return; const alt=DB.profile.get(id), r=alt||{id};
  Object.assign(r,{vorname:F.vorname,nachname:F.nachname,ruf:F.ruf,bild:pfBild||""}); saveRec("profile",r,!alt);
  ME._pf=false; profilAnwenden(); closeOverlays(); pfBild=null; render(); toast("Profil gespeichert");
}
/* Klicks und Dateiwahl – eigene Abfangung, damit die Apps nur „konto“ umleiten müssen */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="pfBildWahl"],[data-act="pfBildWeg"],[data-act="pfSave"]'); if(!b) return;
  e.stopPropagation(); const a=b.dataset.act;
  if(a==="pfBildWahl"){ const i=document.getElementById("pfDatei"); if(i) i.click(); }
  else if(a==="pfBildWeg"){ pfBild=""; const x=document.querySelector(".pf-bild"); if(x){ x.style.backgroundImage=""; x.firstChild&&x.firstChild.nodeType===3||x.insertAdjacentText("afterbegin",initials(ME.name)); } b.remove(); }
  else if(a==="pfSave") pfSpeichern(); },true);
document.addEventListener("change",e=>{ if(e.target&&e.target.id==="pfDatei"&&e.target.files[0]) pfBildLaden(e.target.files[0]); });

/* ===== Abgleich: Punkt am Profilbild und Karte oben auf der Konto-Seite – gemeinsam für alle Apps =====
   Punkt: grün = abgeglichen, rot = Fehler/Anmeldung, grau = offline. Während des Abgleichs dreht ein feiner Ring ums Profilbild
   und der Punkt pulsiert; danach „ploppt“ er einmal grün auf. Kurze Abgleiche bleiben mindestens 0,9 s sichtbar, sonst flackert es nur. */
let syncSeit=0, syncVerz=null;
function syncPunkt(){ const av=document.getElementById("avBtn"); if(av&&!syncVerz) av.dataset.sync=SY.state; if(!syncVerz) document.querySelectorAll(".vpw-av").forEach(x=>x.dataset.sync=SY.state); }
function syncAnzeige(s){
  const av=document.getElementById("avBtn"), war=av&&av.dataset.sync;
  const setz=()=>{ syncVerz=null; if(av){ const vor=av.dataset.sync; av.dataset.sync=SY.state;
      if(vor==="läuft"&&SY.state==="ok"){ av.classList.remove("sync-fertig"); void av.offsetWidth; av.classList.add("sync-fertig"); setTimeout(()=>av.classList.remove("sync-fertig"),800); } }
    /* Verteilerplan-Programm: gleicher Ring am eigenen Profilbild oben rechts */
    document.querySelectorAll(".vpw-av").forEach(x=>{ const vor=x.dataset.sync; x.dataset.sync=SY.state;
      if(vor==="läuft"&&SY.state==="ok"){ x.classList.remove("sync-fertig"); void x.offsetWidth; x.classList.add("sync-fertig"); setTimeout(()=>x.classList.remove("sync-fertig"),800); } });
    syncKarteAkt(); };
  clearTimeout(syncVerz); syncVerz=null;
  if(s==="läuft"){ syncSeit=Date.now(); setz(); }
  else { const rest=900-(Date.now()-syncSeit); if(war==="läuft"&&rest>0){ syncVerz=setTimeout(setz,rest); } else setz(); }
  const e=document.getElementById("syncState"); if(e) e.textContent=syncText(); if(typeof seitenFussText==="function") setTimeout(seitenFussText,s==="läuft"?0:950); }
/* was noch hochgeladen werden muss: geänderte Datensätze + wartende Fotos, Dateien, PDFs */
function syncOffen(){ let n=0;
  try{ for(const k of Object.keys(DB)) for(const r of DB[k].values()) if(r&&r._dirty&&!r.demo) n++; }catch(e){}
  const q=(META&&META.sync)||{}; ["protQueue","dateiQueue","fotoQueue"].forEach(x=>{ n+=(q[x]||[]).length; }); return n; }
const SYNC_P={cloud:"M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z",
  sync:"M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z",
  aus:"M19.35 10.04C18.67 6.59 15.64 4 12 4c-1.48 0-2.85.43-4.01 1.17l1.46 1.46C10.21 6.23 11.08 6 12 6c3.04 0 5.5 2.46 5.5 5.5v.5H19c1.66 0 3 1.34 3 3 0 1.13-.64 2.11-1.56 2.62l1.45 1.45C23.16 18.16 24 16.68 24 15c0-2.64-2.05-4.78-4.65-4.96zM3 5.27l2.75 2.74C2.56 8.15 0 10.77 0 14c0 3.31 2.69 6 6 6h11.73l2 2L21 20.73 4.27 4 3 5.27zM7.73 10l8 8H6c-2.21 0-4-1.79-4-4s1.79-4 4-4h1.73z",
  warn:"M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"};
/* Fehlertexte des Browsers (englisch, technisch) für die Abgleich-Karte und Meldungen übersetzen (Bugtest 16.12.2026, U1) */
function syncFehlerText(m){ m=String(m||"").trim(); if(!m) return "Unbekannter Fehler";
  if(/failed to fetch|networkerror|load failed|network request failed|err_|fetch failed/i.test(m)) return "Server nicht erreichbar";
  if(/abort|timeout|timed out/i.test(m)) return "Zeitüberschreitung – der Server hat nicht geantwortet";
  if(/quota|storage/i.test(m)&&/exceed|full|voll/i.test(m)) return "Speicher auf diesem Gerät ist voll";
  if(/^[\x00-\x7F]*$/.test(m)&&/\b(the|is|not|failed|error|unexpected|invalid)\b/i.test(m)) return "Technischer Fehler ("+m.slice(0,60)+")";
  return m; }
function syncKarte(){
  if(typeof SYNC_ON==="undefined"||!SYNC_ON) return "";
  const s=SY.state||"ok", n=syncOffen(), t=META.sync.last?new Date(META.sync.last):null;
  const zeit=t?(new Date().toDateString()===t.toDateString()?`heute ${t.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})}`:t.toLocaleString("de-DE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})):"noch nie";
  const aend=x=>`${x} ${x===1?"Änderung":"Änderungen"}`;
  const K={ok:["Abgeglichen","cloud",`Zuletzt ${zeit}${n?` · ${aend(n)} warten`:" · alles hochgeladen"}`],
    "läuft":["Wird abgeglichen …","sync",n?`${aend(n)} werden hochgeladen`:"Neue Daten werden geholt"],
    offline:["Offline","aus",`Zuletzt ${zeit}${n?` · ${aend(n)} warten auf Internet`:""}`],
    fehler:["Abgleich fehlgeschlagen","warn",`${syncFehlerText(SY.err)} · tippen zum Wiederholen`],
    anmelden:["Anmeldung abgelaufen","warn","Tippen, um dich neu anzumelden – bis dahin bleibt alles auf dem Gerät"]}[s]||["Abgleich","cloud",""];
  return `<button type="button" class="sync-k" id="syncKarte" data-z="${s}" data-act="syncKarte" aria-live="polite">
    <span class="sync-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SYNC_P[K[1]]}"/></svg>${n&&s!=="läuft"?`<span class="sync-n">${n>99?"99+":n}</span>`:""}</span>
    <span class="sync-t"><b>${K[0]}</b><small>${esc(K[2])}</small></span>${s==="läuft"?"":`<span class="sync-los" data-act="syncJetzt" role="button">${s==="anmelden"?"Anmelden":"Abgleichen"}</span>`}</button>`; }
function syncKarteAkt(){ const el=document.getElementById("syncKarte"); if(el) el.outerHTML=syncKarte(); const l=document.getElementById("syncLeiste"); if(l) l.outerHTML=syncLeiste(); syncBlattAkt(); }
/* ===== iPhone: Synchronisierung als schmale Leiste + Blatt (Max 17.12.2026, Variante B) =====
   Farbe immer wie der Punkt am Profilbild (--ok / --outline / --err). Kein dreifaches „Abgleich“: Titel „Synchronisierung“, Zustand „Alles aktuell“.
   Während des Hochladens: Ring dreht sich um die Wolke, Balken zeigt „x von y hochgeladen“ (aus syncOffen zu Beginn). */
let SYNC_START_N=0, SYNC_TICK=null;
const SYNC_TXT={ok:"Alles aktuell","läuft":"Wird synchronisiert …",offline:"Offline",fehler:"Fehlgeschlagen",anmelden:"Anmeldung abgelaufen"};
const SYNC_FARBE={ok:"var(--ok)","läuft":"var(--ok)",offline:"var(--outline)",fehler:"var(--err)",anmelden:"var(--err)"};
function syncZeit(){ const t=META.sync&&META.sync.last?new Date(META.sync.last):null; if(!t) return "noch nie";
  return new Date().toDateString()===t.toDateString()?`heute ${t.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})}`:t.toLocaleString("de-DE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}); }
function syncLeiste(){ if(typeof SYNC_ON==="undefined"||!SYNC_ON) return ""; const s=SY.state||"ok", n=syncOffen();
  const neben=s==="läuft"?"":s==="ok"?syncZeit():s==="offline"?(n?`${n} warten`:`seit ${syncZeit().replace(/^heute /,"")}`):s==="anmelden"?"bitte anmelden":"tippen für Details";
  return `<div class="sync-l" id="syncLeiste" data-z="${s}" role="button" tabindex="0" data-act="syncBlatt" style="--sf:${SYNC_FARBE[s]||"var(--ok)"}"><span class="sync-l-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SYNC_P.cloud}"/></svg></span>
    <span class="sync-l-t"><b>${SYNC_TXT[s]||"Synchronisierung"}</b>${neben?`<span> · ${esc(neben)}</span>`:""}</span>${s==="läuft"?"":`<button type="button" class="sync-l-k" data-act="syncJetzt">${s==="anmelden"?"Anmelden":s==="fehler"?"Nochmal":"Jetzt"}</button>`}</div>`; }
function syncBlattInhalt(){ const s=SY.state||"ok", n=syncOffen(), q=(META.sync)||{};
  if(s==="läuft"&&n>SYNC_START_N) SYNC_START_N=n; const fertig=SYNC_START_N?Math.max(0,SYNC_START_N-n):0, pz=SYNC_START_N?Math.round(fertig/SYNC_START_N*100):0;
  const unter={ok:`Zuletzt ${syncZeit()} · alles hochgeladen`,"läuft":SYNC_START_N?`${fertig} von ${SYNC_START_N} hochgeladen`:"Neue Daten werden geholt",offline:`Kein Internet · ${n?`${n} ${n===1?"Änderung wartet":"Änderungen warten"}`:`zuletzt ${syncZeit()}`}`,
    fehler:typeof syncFehlerText==="function"?syncFehlerText(SY.err):"Bitte nochmal versuchen",anmelden:"Bis dahin bleibt alles auf diesem Gerät"}[s]||"";
  const dirty=k=>{ let c=0; try{ for(const x of Object.keys(DB)) if(DB[x] instanceof Map) for(const r of DB[x].values()) if(r&&r._dirty&&!r.demo) c++; }catch(e){} return c; };
  const L=(x)=>x&&x.length?String(x.length):"keine", z=(t,w)=>`<div class="ios-r sync-z"><span>${esc(t)}</span><span class="ios-v">${esc(w)}</span></div>`;
  return `<div class="sync-b-kopf" data-z="${s}" style="--sf:${SYNC_FARBE[s]||"var(--ok)"}"><span class="sync-b-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SYNC_P.cloud}"/></svg></span><b>${SYNC_TXT[s]||""}</b><small>${esc(unter)}</small>
      ${s==="läuft"?`<span class="sync-b-bar${SYNC_START_N?"":" offen"}"><i style="width:${SYNC_START_N?Math.max(4,pz):35}%"></i></span>`:""}</div>
    ${s==="läuft"?"":`<div class="ios-grp"><button type="button" class="ios-r sync-jetzt" data-act="syncJetzt">${icon("sync")}<span>${s==="anmelden"?"Neu anmelden":"Jetzt synchronisieren"}</span></button></div>`}
    <p class="sup ios-k">Wartet auf Upload</p><div class="ios-grp">${z("Änderungen",dirty()?String(dirty()):"keine")}${z("PDFs",L(q.protQueue))}${z("Fotos und Dateien",((q.fotoQueue||[]).length+(q.dateiQueue||[]).length)?String((q.fotoQueue||[]).length+(q.dateiQueue||[]).length):"keine")}</div>
    <p class="sup ios-k">Verbindung</p><div class="ios-grp">${z("Angemeldet als",ME.mail||"–")}${z("Ablage","Firmen-SharePoint")}${z("Verfahren",q.deltaAus?"Alles auflisten":"Nur Änderungen")}</div>
    <div class="ios-grp" style="margin-top:22px"><button type="button" class="ios-r sync-z" data-act="syncNeu"><span>Alles neu laden</span></button></div>
    <p class="sup ios-fuss">Wenn auf diesem Gerät etwas fehlt: holt beim nächsten Mal alles komplett aus SharePoint. Löscht nichts.</p>`; }
function syncBlatt(){ SYNC_START_N=SY.state==="läuft"?Math.max(SYNC_START_N,syncOffen()):0;
  dialog("Synchronisierung",`<div class="fg1 ios-form sync-b">${syncBlattInhalt()}</div>`,`<span style="flex:1"></span><button class="btn-text" data-act="cancel">Fertig</button>`,{blatt:true});
  clearInterval(SYNC_TICK); SYNC_TICK=setInterval(()=>{ const w=document.querySelector("#dlg:not([hidden]) .sync-b"); if(!w){ clearInterval(SYNC_TICK); SYNC_TICK=null; return; } if(SY.state==="läuft") w.innerHTML=syncBlattInhalt(); },500); }
function syncBlattAkt(){ const w=document.querySelector("#dlg:not([hidden]) .sync-b"); if(w) w.innerHTML=syncBlattInhalt(); if((SY.state||"")!=="läuft") SYNC_START_N=0; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="syncBlatt"]'); if(!b||e.target.closest('[data-act="syncJetzt"]')) return; e.stopPropagation(); e.preventDefault();
  if(SY.state==="läuft") SYNC_START_N=Math.max(SYNC_START_N,syncOffen()); syncBlatt(); },true);
/* ===== Backup – nur Chef und Entwickler (ME.admin), eigene Unterseite „Backup“ in allen Apps =====
   Einstellungen je Gerät in META.backup: {inhalt:{kunden,arbeit,team,fotos}, erinnerung:"aus"|"woche"|"monat", zuletzt}.
   Dokumente, PDFs und Kundenordner liegen in SharePoint (dort Papierkorb und Versionen) und sind nicht Teil der Datei. */
const BK_ARBEIT={"EVSE":"Prüfungen, Ladeparks, Katalog und Messgeräte","Baustelle":"Baustellen, Übergaben, Notizen, Material und Aufträge","Gebäudetechnik":"Anlagen, Geräte, Netzwerke und Messgeräte","Übersicht":"Aufträge, Prüfungen, Baustellen und Messgeräte"};
const bkApp=()=>document.title.split(" · ")[0]||"Irrgang";
const BK_GRUPPEN=[["kunden","Kunden und Standorte",["kunden","standorte","ladeparks"]],["arbeit","",null],["team","Mitarbeiterprofile und Einstellungen",["profile","einstellungen"]]];
const bkW=()=>{ const b=Object.assign({inhalt:{},erinnerung:"aus",zuletzt:0},META.backup||{}); b.inhalt=Object.assign({kunden:true,arbeit:true,team:true,fotos:true},b.inhalt||{}); return b; };
const bkSet=o=>{ META.backup=Object.assign(bkW(),o); metaSave(); };
const BK_TAGE={woche:7,monat:30};
const bkFaellig=()=>{ const b=bkW(), t=BK_TAGE[b.erinnerung]; return !!t&&(!b.zuletzt||Date.now()-b.zuletzt>t*864e5); };
function bkArten(g){ const alle=Object.keys(DB).filter(k=>DB[k] instanceof Map), fest=BK_GRUPPEN.filter(x=>x[2]).flatMap(x=>x[2]);
  const G=BK_GRUPPEN.find(x=>x[0]===g); return (G&&G[2]?G[2]:alle.filter(k=>!fest.includes(k))).filter(k=>alle.includes(k)); }
function bkZeile(){ if(!ME.admin) return ""; const b=bkW(), t=b.zuletzt?new Date(b.zuletzt).toLocaleDateString("de-DE"):"";
  return `<div class="li" role="button" tabindex="0" data-act="nav:backup"><span class="av">${icon("backup")}</span><span class="lt"><span class="h">Backup</span><span class="s">${esc(bkFaellig()?(t?`Fällig – letzte Sicherung am ${t}`:"Fällig – noch keine Sicherung"):t?`Letzte Sicherung am ${t}`:"Sicherung erstellen und laden")}</span>${bkFaellig()?`<span class="st">${pill("wip","fällig")}</span>`:""}</span>${icon("chev")}</div>`; }
function backupView(){
  if(!ME.admin) return `<div class="narrow"><div class="empty">${icon("backup")}<h2>Nur für Chef und Entwickler</h2><p>Sicherungen erstellt und lädt der Chef.</p></div></div>`;
  const b=bkW(), I=b.inhalt, t=b.zuletzt?new Date(b.zuletzt).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):"";
  const n=k=>bkArten(k).reduce((s,x)=>s+[...DB[x].values()].filter(r=>!r.deleted&&!r.demo).length,0), nF=typeof fotoCache!=="undefined"?fotoCache.size:0;
  const sch=(k,titel,sub)=>`<div class="li" role="button" tabindex="0" data-act="bkInhalt" data-k="${k}"><span class="lt"><span class="h">${esc(titel)}</span><span class="s">${esc(sub)}</span></span><span class="schalter${I[k]?" an":""}" aria-hidden="true"><i></i></span></div>`;
  const E=[["aus","Aus"],["woche","Jede Woche"],["monat","Jeden Monat"]];
  return `<div class="narrow">
    <div class="sync-k bk-k" data-z="${bkFaellig()?"fehler":t?"ok":"offline"}"><span class="sync-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC.backup||SYNC_P.cloud}"/></svg></span>
      <span class="sync-t"><b>${t?"Letzte Sicherung":"Noch keine Sicherung"}</b><small>${esc(t?`${t} · auf diesem Gerät erstellt`:"Auf diesem Gerät wurde noch keine Sicherungsdatei erstellt")}${bkFaellig()?" · wieder fällig":""}</small></span></div>
    <div class="sec-lbl">Was soll rein?</div><div class="list">
      ${sch("kunden","Kunden und Standorte",`${n("kunden")} Einträge`)}
      ${sch("arbeit",BK_ARBEIT[bkApp()]||"Daten dieser App",`${n("arbeit")} Einträge`)}
      ${sch("team","Mitarbeiterprofile und Einstellungen",`${n("team")} Einträge`)}
      ${sch("fotos","Fotos",nF?`${nF} Fotos auf diesem Gerät`:"Fotos, die auf diesem Gerät liegen")}</div>
    <div class="bk-los"><button class="btn-filled" data-act="bkErstellen">${icon("backup")}Sicherung erstellen</button></div>
    <div class="sec-lbl">Erinnerung</div>
    <div class="chips">${E.map(([v,tx])=>`<button class="chip" data-act="bkErinnerung" data-v="${v}" aria-pressed="${b.erinnerung===v}">${tx}</button>`).join("")}</div>
    <p class="meta" style="margin:6px 4px 0">Ist eine Sicherung fällig, steht das auf der Konto-Seite bei „Backup“.</p>
    <div class="sec-lbl">Wiederherstellen</div><div class="list">
      <div class="li" role="button" tabindex="0" data-act="bkLaden"><span class="av">${icon("upload")}</span><span class="lt"><span class="h">Sicherung laden</span><span class="s">Datei auswählen – neuere Einträge ersetzen ältere, gelöscht wird nichts</span></span>${icon("chev")}</div></div>
    <p class="hint">Geladene Daten werden danach abgeglichen und sind für alle sichtbar. Dokumente, PDFs und Kundenordner liegen in SharePoint (mit Papierkorb und Versionen) und gehören nicht in diese Datei.</p></div>`; }
async function bkErstellen(){
  const b=bkW(), I=b.inhalt, kinds=["kunden","arbeit","team"].filter(k=>I[k]).flatMap(bkArten);
  if(!kinds.length&&!I.fotos){ toast("Bitte mindestens einen Inhalt auswählen"); return; }
  const daten={}; kinds.forEach(k=>{ daten[k]=[...DB[k].values()].filter(r=>!r.demo).map(strip); });
  const fotos={}; if(I.fotos&&typeof fotoCache!=="undefined") fotoCache.forEach((v,k)=>{ if(typeof v==="string") fotos[k]=v; });
  const extra=I.arbeit&&typeof backupExtra==="function"?await backupExtra():{};
  const app=bkApp(); saveFile(new Blob([JSON.stringify(Object.assign({app,version:4,saved:Date.now(),inhalt:I,daten,fotos},extra))],{type:"application/json"}),`${app}_Sicherung_${today()}.json`);
  bkSet({zuletzt:Date.now()}); render(); toast(`Sicherung erstellt – ${kinds.reduce((s,k)=>s+daten[k].length,0)} Einträge${I.fotos?`, ${Object.keys(fotos).length} Fotos`:""}`); }
async function sicherungEinlesen(f){
  if(typeof importBackup==="function"){ await importBackup({files:[f],set value(v){}}); return; } /* EVSE, Baustelle: eigene Wiederherstellung (alte Formate, Anhänge) */
  try{ const d=JSON.parse(await new Response(f).text()); if(!d||!d.daten) throw 0; let neu=0, akt=0;
    for(const k of Object.keys(d.daten)) if(DB[k] instanceof Map) for(const r of (d.daten[k]||[])){ if(!r||!r.id) continue; const loc=DB[k].get(r.id);
      if(!loc){ r._dirty=!r.demo; dbPut(k,r); neu++; } else if((r.updated||0)>(loc.updated||0)){ r._etag=loc._etag; r._itemId=loc._itemId; r._dirty=!r.demo; dbPut(k,r); akt++; } }
    if(d.fotos&&typeof fotoPut==="function") for(const [k,v] of Object.entries(d.fotos)) if(!fotoCache.has(k)){ await fotoPut(k,v); if(typeof fotoQueue==="function") fotoQueue(k); }
    syncSoon(); render(); toast(`${neu} neu, ${akt} aktualisiert`);
  }catch(e){ toast("Die Datei ist keine gültige Sicherung"); } }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="syncJetzt"],[data-act="syncKarte"],[data-act="bkInhalt"],[data-act="bkErstellen"],[data-act="bkErinnerung"],[data-act="bkLaden"]'); if(!b) return;
  e.stopPropagation(); e.preventDefault(); const a=b.dataset.act;
  if(a==="syncKarte"&&nav.v!=="abgleich"){ go({v:"abgleich"}); return; } /* Karte auf der Konto-Seite öffnet die Abgleich-Seite, der Knopf gleicht ab */
  if(a==="syncKarte"||a==="syncJetzt"){ if(SY.state==="anmelden") Auth.relogin(); else if(SY.state!=="läuft"){ if(!navigator.onLine){ toast("Kein Internet – der Abgleich startet automatisch, sobald du wieder online bist"); return; } syncNow(true); } }
  else if(!ME.admin) return;
  else if(a==="bkInhalt"){ const I=bkW().inhalt; I[b.dataset.k]=!I[b.dataset.k]; bkSet({inhalt:I}); render(); }
  else if(a==="bkErinnerung"){ bkSet({erinnerung:b.dataset.v}); render(); }
  else if(a==="bkErstellen") bkErstellen();
  else if(a==="bkLaden"){ let i=document.getElementById("sicherungDatei"); if(!i){ i=document.createElement("input"); i.type="file"; i.id="sicherungDatei"; i.accept=".json,application/json"; i.hidden=true; document.body.appendChild(i);
      i.addEventListener("change",()=>{ const f=i.files[0]; i.value=""; if(f) sicherungEinlesen(f); }); } i.click(); } },true);

/* ===== Weitere Einstellungen auf der Konto-Seite – gemeinsam für alle Apps =====
   Start mit (je App und Gerät, META.startV) · Textgröße (für alle Apps auf diesem Gerät, localStorage „irrgang_text“)
   · Speicher auf diesem Gerät (anzeigen, sichere Kopien aufräumen) · Stand Kundenordner (nur Chef/Entwickler) */
Object.assign(IC,{einTxt:IC.einTxt||"M9 4v3h5v12h3V7h5V4H9zm-6 8h3v7h3v-7h3V9H3v3z",einSp:IC.einSp||"M2 20h20v-4H2v4zm2-3h2v2H4v-2zM2 4v4h20V4H2zm4 3H4V5h2v2zm-4 7h20v-4H2v4zm2-3h2v2H4v-2z",
  einStart:IC.einStart||"M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z"});
/* Textgröße in 7 Stufen mit Schieberegler wie bei Apple (Max 17.12.2026); alte Werte normal/gross/sehrgross bleiben gültig */
const TXT_GR=[["k3","Sehr klein",.85],["k2","Kleiner",.9],["k1","Klein",.95],["normal","Normal",1],["gross","Groß",1.08],["g2","Größer",1.16],["sehrgross","Sehr groß",1.25]];   /* Normal genau in der Mitte (Max 17.12.2026) */
const txtGr=()=>{ try{ return localStorage.getItem("irrgang_text")||"normal"; }catch(e){ return "normal"; } };
function txtAnwenden(){ const f=(TXT_GR.find(x=>x[0]===txtGr())||TXT_GR[3])[2]; document.documentElement.style.zoom=f===1?"":String(f); }
txtAnwenden();
const einTop=()=>typeof topdest==="function"?topdest():typeof TOPDEST!=="undefined"?TOPDEST:[];
/* ===== Letzte Ansicht merken (05.11.2026): nach Update, Neuladen oder App-Neustart wieder dort weitermachen, wo man war =====
   Neuladen/Update: immer; App neu geöffnet: nur innerhalb von 30 Minuten, sonst der eingestellte Startbereich. Dazu „Zuletzt geöffnet“ (bis zu 8 Orte). */
const NAV_KEY="irrgang_nav_"+location.pathname.replace(/[^a-z0-9]/gi,"_"), NAV_ZUL=NAV_KEY+"_zul";
const navSchl=n=>["v","id","g","ort","et","raum"].map(k=>n[k]||"").join("|");
function navMerken(){ try{ if(typeof nav==="undefined"||!nav||!nav.v||nav.v==="login") return; const c=typeof cur!=="undefined"&&cur&&cur.id||null;
    const j=JSON.stringify({at:Date.now(),nav,cur:c}); localStorage.setItem(NAV_KEY,j); try{ sessionStorage.setItem(NAV_KEY,j); }catch(e){}
    /* Zuletzt geöffnet: nur Detailseiten (keine Hauptlisten, keine Einstellungen) */
    const top=einTop().some(x=>x[0]===nav.v)||["mehr","start","bibliothek","kunden","knx"].includes(nav.v)||(typeof MEHR_SUB!=="undefined"&&MEHR_SUB[nav.v]); if(top) return;
    const t=document.querySelector("#topTitle span"), sub=document.querySelector("#topTitle small"); if(!t||!t.textContent) return;
    const L=JSON.parse(localStorage.getItem(NAV_ZUL)||"[]").filter(x=>navSchl(x.nav)!==navSchl(nav));
    L.unshift({nav:JSON.parse(JSON.stringify(nav)),cur:c,t:t.textContent,s:sub?sub.textContent:"",at:Date.now()}); localStorage.setItem(NAV_ZUL,JSON.stringify(L.slice(0,8))); }catch(e){} }
/* wie Android/iOS: Neuladen und Update (gleiche Sitzung) immer zurück an dieselbe Stelle; neu geöffnet nur, wenn man vor höchstens 30 Minuten dort war */
function navZurueckholen(){ try{ let s=null; try{ s=JSON.parse(sessionStorage.getItem(NAV_KEY)||"null"); }catch(e){}
    if(!s){ s=JSON.parse(localStorage.getItem(NAV_KEY)||"null"); if(s&&Date.now()-(s.at||0)>30*60e3) s=null; }
    if(!s||!s.nav||!s.nav.v||s.nav.v==="login") return false;
    if(s.cur&&typeof oeffne==="function") oeffne(s.cur); nav=s.nav; return true; }catch(e){ return false; } }
addEventListener("pagehide",navMerken); document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="hidden") navMerken(); });
setInterval(()=>{ if(document.visibilityState==="visible") navMerken(); },4000);
const ZUL_IC={kunde:"firma",standort:"ort",geb:"gvGeb",vt:"ra_verteil",legende:"ra_verteil",kx:"knx",ec:"doc"};
/* Kachel-Inhalt live aus den Daten (26.11.2026): Name, wozu es gehört (Kunde · Standort) und das Symbol der Art –
   statt des beim Öffnen gemerkten Seitentitels („HV / Verteiler“ sagte nicht, wessen Verteiler). Gelöschtes fällt raus. */
function zulInfo(x){ const n=x.nav||{}, f=(ic,t,s)=>({ic,t,s});
  try{
    const ortTxt=o=>o?[o.kunde&&o.kunde.name,o.standort&&o.standort.name].filter(Boolean).join(" · "):"";
    if(n.v==="kunde"&&typeof kundeOf==="function"){ const k=kundeOf(n.id); if(!k||k.deleted) return null;
      return Object.assign(f(typeof kdIc==="function"?kdIc(k):"firma",k.name,[typeof kdArt==="function"?({privat:"Privatkunde",gewerbe:"Gewerbekunde",industrie:"Industriekunde",kontakt:"Kontakt"})[kdArt(k)]:"Kunde",k.ort].filter(Boolean).join(" · ")),{sym:typeof kdSym==="function"?kdSym(k):""}); }   /* Logo wie überall (Max 17.12.2026) */
    if(n.v==="standort"&&typeof standortOf==="function"){ const s=standortOf(n.id); if(!s||s.deleted) return null; const k=typeof kundeOf==="function"&&kundeOf(s.kundeId);
      return f("ort",s.name||"Standort",k?k.name:"Standort"); }
    if(n.v==="vt"&&typeof vtGeb==="function"){ const g=vtGeb(n.g), v=g&&g.verteiler.find(y=>y.id===n.id); if(!v) return null;
      return f("vtKasten",v.name||"Verteiler",ortTxt(typeof ecOrt==="function"&&ecOrt(g.ortId))||"Verteiler"); }
    if(n.v==="legende"&&typeof DB!=="undefined"&&DB.legenden){ const L=DB.legenden.get(n.id); if(!L||L.deleted) return null;
      const k=L.kundeId&&typeof kundeOf==="function"&&kundeOf(L.kundeId); return f("vtKasten",L.titel||"Verteiler",k?k.name:"Ohne Kunde"); }
  }catch(e){}
  return f(ZUL_IC[n.v]||"chev",x.t,x.s||""); }
function zuletztHtml(){ let L=[]; try{ L=JSON.parse(localStorage.getItem(NAV_ZUL)||"[]"); }catch(e){} if(!L.length) return "";
  const Z=L.map((x,i)=>({i,z:zulInfo(x)})).filter(y=>y.z); if(!Z.length) return "";
  return `<div class="sec-lbl" style="margin-top:4px">Zuletzt geöffnet</div><div class="zul">${Z.map(({i,z})=>`<button type="button" class="zul-k" data-act="zulAuf" data-i="${i}"><span class="av">${z.sym||icon(typeof IC!=="undefined"&&IC[z.ic]?z.ic:"chev")}</span><b>${esc(z.t)}</b><small>${esc(z.s)}</small></button>`).join("")}</div>`; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="zulAuf"]'); if(!b) return; e.stopPropagation(); let L=[]; try{ L=JSON.parse(localStorage.getItem(NAV_ZUL)||"[]"); }catch(x){} const z=L[+b.dataset.i]; if(!z) return;
  if(z.cur&&typeof oeffne==="function"){ oeffne(z.cur); nav=z.nav; render(); return; } if(typeof query!=="undefined") query=""; go(z.nav); },true);
function startBereich(){ if(navZurueckholen()) return; const v=META.startV; if(v&&einTop().some(x=>x[0]===v)) nav={v}; }
const einZ=(act,ic,t,sub)=>`<div class="li" role="button" tabindex="0" data-act="${act}"><span class="av">${icon(ic)}</span><span class="lt"><span class="h">${t}</span>${sub?`<span class="s">${esc(sub)}</span>`:""}</span>${icon("chev")}</div>`;
/* ===== Reihenfolge der Leiste (05.11.2026): je App, im Profil gespeichert – gilt auf allen Geräten des Mitarbeiters ===== */
const LEISTE_APP=(location.pathname.split("/").filter(Boolean).slice(-2,-1)[0]||location.pathname.split("/").filter(Boolean)[0]||"app").replace(/\.html$/,"");
const leisteReihe=()=>{ const p=typeof ME!=="undefined"&&ME.mail&&DB.profile?DB.profile.get(String(ME.mail).toLowerCase()):null; return p&&p.leiste&&Array.isArray(p.leiste[LEISTE_APP])?p.leiste[LEISTE_APP]:null; };
function leisteOrdnen(L){ const R=leisteReihe(); if(!R) return L; const pos=k=>{ const i=R.indexOf(k); return i<0?999:i; };
  return L.map((d,i)=>[d,i]).sort((a,b)=>pos(a[0][0])-pos(b[0][0])||a[1]-b[1]).map(x=>x[0]); }
let LEISTE_DLG=null;
function leisteDlg(){ const L=LEISTE_DLG||(LEISTE_DLG=leisteOrdnen(einTop()).map(d=>[d[0],d[1],d[2]]));
  /* iPhone: Irrgang-Blatt, sortieren am Griff wie „Startseite anpassen“ (Max 17.12.2026: keine Pfeile hoch/runter) */
  if(typeof IOS_BLATT!=="undefined"&&IOS_BLATT&&typeof istHandy==="function"&&istHandy()&&typeof SH_GRIFF!=="undefined"){
    dialog("Reihenfolge der Leiste",`<div class="fg1 ios-form sh-ios"><p class="sup ios-k">Am Griff ziehen zum Verschieben</p><div class="ios-grp">${L.map((d,i)=>`<div class="ios-r sh-ir lst-ir" data-k="${i}"><span class="sh-ig bl-kein-zug" aria-label="${esc(d[1])} verschieben">${SH_GRIFF}</span><span class="lst-ic2">${icon(d[2])}</span><span class="ios-pn"><b>${esc(d[1])}</b></span></div>`).join("")}</div>
      <p class="sup ios-fuss">Gilt für diese App auf allen deinen Geräten. Auf dem Handy bleiben es höchstens fünf Einträge.</p><div class="ios-grp"><button type="button" class="ios-r sh-std" data-act="lstStd">Auf Standard zurücksetzen</button></div></div>`,
      `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="lstOk">Speichern</button>`,{blatt:true}); return; }
  dialog("Reihenfolge der Leiste",`<p class="meta" style="margin:0 0 12px">Gilt für diese App auf allen deinen Geräten. Auf dem Handy bleiben es höchstens fünf Einträge.</p>
    <div class="kx-tl">${L.map((d,i)=>`<div class="kx-tz"><span class="av lst-ic">${icon(d[2])}</span><span class="kx-tn"><b>${esc(d[1])}</b></span><button type="button" class="kx-tk" data-act="lstAuf" data-i="${i}" ${i?"":"disabled"} aria-label="nach oben">↑</button><button type="button" class="kx-tk" data-act="lstAb" data-i="${i}" ${i<L.length-1?"":"disabled"} aria-label="nach unten">↓</button></div>`).join("")}</div>`,
    `<button class="btn-text" data-act="lstStd">Standard</button><span style="flex:1"></span><button class="btn-text" data-act="lstAbbr">Abbrechen</button><button class="btn-text" data-act="lstOk">Speichern</button>`,{breit:true}); }
function leisteSpeichern(R){ const id=String(ME.mail||"").toLowerCase(); if(!id||!DB.profile) return; const alt=DB.profile.get(id), r=alt||{id}; r.leiste=Object.assign({},r.leiste||{});
  if(R) r.leiste[LEISTE_APP]=R; else delete r.leiste[LEISTE_APP]; saveRec("profile",r,!alt); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="lst"]'); if(!b) return; const a=b.dataset.act; if(!["lstDlg","lstAuf","lstAb","lstStd","lstAbbr","lstOk"].includes(a)) return; e.stopPropagation();
  if(a==="lstDlg"){ LEISTE_DLG=null; leisteDlg(); return; }
  const L=LEISTE_DLG, i=+b.dataset.i;
  if(a==="lstAuf"&&L&&i>0){ [L[i-1],L[i]]=[L[i],L[i-1]]; leisteDlg(); return; }
  if(a==="lstAb"&&L&&i<L.length-1){ [L[i+1],L[i]]=[L[i],L[i+1]]; leisteDlg(); return; }
  if(a==="lstStd"){ leisteSpeichern(null); LEISTE_DLG=null; closeOverlays(); render(); toast("Standard-Reihenfolge"); return; }
  if(a==="lstAbbr"){ LEISTE_DLG=null; closeOverlays(); return; }
  if(a==="lstOk"&&L){ leisteSpeichern(L.map(d=>d[0])); LEISTE_DLG=null; closeOverlays(); render(); toast("Reihenfolge gespeichert"); return; } },true);
/* PC/iPad: zweimal aufs Logo oben in der Leiste → Leiste direkt an Ort und Stelle anordnen */
let LST_EDIT=null, LST_KLICK=0;
function leisteEditZeigen(){ const nb=document.getElementById("navbar"); if(!nb) return; const r=nb.getBoundingClientRect(); let el=document.getElementById("lstEdit");
  if(!el){ el=document.createElement("div"); el.id="lstEdit"; document.body.appendChild(el); }
  const L=LST_EDIT; el.style.cssText=`left:${r.left}px;top:${r.top}px;width:${Math.max(r.width,248)}px;height:${r.height}px`;
  el.innerHTML=`<div class="lst-kopf"><b>Leiste anordnen</b><small>Gilt für diese App auf allen deinen Geräten</small></div>
    <div class="lst-liste">${L.map((d,i)=>`<div class="lst-z"><span class="lst-ic">${icon(d[2])}</span><span class="lst-t">${esc(d[1])}</span><button type="button" class="kx-tk" data-act="lstEAuf" data-i="${i}" ${i?"":"disabled"} aria-label="${esc(d[1])} nach oben">↑</button><button type="button" class="kx-tk" data-act="lstEAb" data-i="${i}" ${i<L.length-1?"":"disabled"} aria-label="${esc(d[1])} nach unten">↓</button></div>`).join("")}</div>
    <div class="lst-fuss"><button type="button" class="btn-text" data-act="lstEStd">Standard</button><span style="flex:1"></span><button type="button" class="btn-filled sm" data-act="lstEOk">Fertig</button></div>`;
  let sc=document.getElementById("lstScrim"); if(!sc){ sc=document.createElement("div"); sc.id="lstScrim"; sc.dataset.act="lstEAbbr"; document.body.appendChild(sc); } }
function leisteEditZu(){ LST_EDIT=null; ["lstEdit","lstScrim"].forEach(id=>{ const x=document.getElementById(id); if(x) x.remove(); }); }
document.addEventListener("click",e=>{ const lg=e.target.closest&&e.target.closest("#navbar .nav-logo");
  if(lg){ const t=Date.now(); if(t-LST_KLICK<450){ LST_KLICK=0; e.preventDefault(); e.stopPropagation(); LST_EDIT=leisteOrdnen(einTop()).map(d=>[d[0],d[1],d[2]]); leisteEditZeigen(); return; } LST_KLICK=t; return; }
  const b=e.target.closest&&e.target.closest('[data-act^="lstE"]'); if(!b||!LST_EDIT) return; e.stopPropagation(); const a=b.dataset.act, L=LST_EDIT, i=+b.dataset.i;
  if(a==="lstEAuf"&&i>0){ [L[i-1],L[i]]=[L[i],L[i-1]]; leisteEditZeigen(); return; }
  if(a==="lstEAb"&&i<L.length-1){ [L[i+1],L[i]]=[L[i],L[i+1]]; leisteEditZeigen(); return; }
  if(a==="lstEStd"){ leisteSpeichern(null); leisteEditZu(); render(); toast("Standard-Reihenfolge"); return; }
  if(a==="lstEAbbr"){ leisteEditZu(); return; }
  if(a==="lstEOk"){ leisteSpeichern(L.map(d=>d[0])); leisteEditZu(); render(); toast("Reihenfolge gespeichert"); return; } },true);
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&LST_EDIT) leisteEditZu(); });
function darstellungZeilen(){ const T=einTop(), st=T.find(x=>x[0]===META.startV)||T[0];
  return einZ("einStartDlg","einStart","Start mit",st?st[1]:"")+einZ("lstDlg","menu","Reihenfolge der Leiste",leisteOrdnen(einTop()).map(d=>d[1]).join(" · "))+einZ("einTextDlg","einTxt","Textgröße",(TXT_GR.find(x=>x[0]===txtGr())||TXT_GR[3])[1]+" · für alle Apps auf diesem Gerät"); }
function geraetZeilen(mitPush){ return (mitPush&&typeof mlGeraetZeile==="function"&&ME.mail?mlGeraetZeile():"")+einZ("nav:speicher","einSp","Speicher auf diesem Gerät","Belegung anzeigen und aufräumen")+(typeof haptikZeile==="function"?haptikZeile():""); }
/* Apps-Liste in den Einstellungen – in allen vier Apps gleich, mit den echten App-Symbolen (Max 02.12.2026: „alle vier Apps gleich“) */
const APP_LISTE=[["uebersicht","Übersicht","Start, Aufträge, Kunden und Kalender","../uebersicht/","<!--ICON_START-->"],["evse","EVSE","Prüfung von Wallboxen und Ladesäulen","../evse/","<!--ICON_EVSE-->"],
  ["baustelle","Baustelle","Tagesstand, offene Punkte und Material","../baustelle/","<!--ICON_BAU-->"],["echeck","Gebäudetechnik","Installation, Verteiler, Pläne und Netzwerk","../echeck/","<!--ICON_ECHECK-->"]];
function appsSek(){ const ich=(location.pathname.split("/").filter(Boolean)[0])||"uebersicht";
  return `<div class="app-weiter"><div class="sec-lbl">Apps</div><div class="list">${APP_LISTE.filter(a=>a[0]!==ich).map(([,n,t,h,ic])=>`<a class="li" href="${h}" style="text-decoration:none;color:inherit"><img class="app-mini" src="${ic}" alt=""><span class="lt"><span class="h">${esc(n)}</span><span class="s">${esc(t)}</span></span>${icon("chev")}</a>`).join("")}</div></div>`; }
/* Konto-Seite – Reihenfolge für alle Apps gleich: Konto · Abgleich · Darstellung · Apps · Dieses Gerät · Verwaltung · App-Eigenes · Info · Entwickler (mit Präsentationsmodus) */
function kontoSeite(o){ const sek=(t,z)=>{ z=(Array.isArray(z)?z.join(""):z||"").trim(); return z?`<div class="sec-lbl">${t}</div><div class="list">${z}</div>`:""; };
  const pcFuss=typeof KOPF_PC!=="undefined"&&KOPF_PC.matches; /* PC: Konto steht unten in der Seitenleiste – hier nicht doppelt */
  const eIos=einIos(); if(eIos) setTimeout(einIosUmbau,0);
  return `<div class="narrow konto-s${eIos?" ein-ios":""}">${ansichtKarte()}${eIos?syncLeiste():syncKarte()}${pcFuss?"":sek("Konto",o.konto)}${sek("Darstellung",o.darstellung)}${o.apps||""}${sek("Dieses Gerät",o.geraet)}${sek("Verwaltung",o.verwaltung)}${o.eigenes||""}${sek("Mitmachen",(typeof wuZeile==="function"&&ME.mail?wuZeile():"")+neuZeile()+(typeof fahrplanZeile==="function"&&ME.mail?fahrplanZeile():""))}${kontoInfoKarte((o.info||[]).filter(x=>x[0]!=="nav:entwicklung"))}${typeof laborZeile==="function"?laborZeile():entwicklerBereich()}</div>`; }
/* Einstellungen am iPhone wie Apples Einstellungen (Max 17.12.2026, Variante B): Suche oben, graue Gruppen, einzeilige Zeilen,
   Wert rechts in Grau, runde Symbole wie auf der Kundenseite. Kein Profil oben – das Profil öffnet der Avatar. Gilt in allen vier Apps. */
const einIos=()=>/iPhone/.test(navigator.userAgent||"")&&innerWidth<744;
const EIN_WERT=["Konto","Darstellung","Start mit","Textgröße","Mitarbeiter und Rechte"], EIN_OHNE=["Konto","Mitmachen","Info","Entwickler"];
function einIosUmbau(){ const w=document.querySelector(".konto-s.ein-ios"); if(!w||w.dataset.um) return; w.dataset.um="1";
  w.querySelectorAll(".list>.li").forEach(li=>{ const h=li.querySelector(".lt>.h"), s=li.querySelector(".lt>.s"); if(!s) return; const t=(h&&h.textContent||"").trim();
    if(EIN_WERT.includes(t)){ const v=s.textContent.split(" · ")[0].trim(); s.remove(); const sp=document.createElement("span"); sp.className="ein-w"; sp.textContent=v; li.insertBefore(sp,li.lastElementChild); }
    else if(!li.querySelector(".schalter")) s.remove();
    else if(/^Benachrichtigungen/.test(t)){ h.textContent="Benachrichtigungen"; if(!/blockiert|kann keine/.test(s.textContent)) s.remove(); } });   /* einzeilig, Hinweis nur bei Problem (Max 17.12.2026) */
  w.querySelectorAll(".list").forEach(l=>{ if(!l.querySelector(".li")){ const p=l.previousElementSibling; if(p&&p.classList.contains("sec-lbl")) p.remove(); l.remove(); } });
  w.querySelectorAll(".sec-lbl").forEach(l=>{ if(EIN_OHNE.includes(l.textContent.trim())) l.classList.add("ein-ohne"); });
  w.insertAdjacentHTML("afterbegin",`<label class="search ein-such">${icon("search")}<input type="search" placeholder="Suchen" aria-label="Einstellungen durchsuchen" autocomplete="off"></label>`); }
document.addEventListener("input",e=>{ const i=e.target; if(!i||!i.closest||!i.closest(".ein-such")) return; const q=i.value.trim().toLowerCase(), w=i.closest(".konto-s");
  w.querySelectorAll(".list").forEach(l=>{ let n=0; l.querySelectorAll(":scope>.li").forEach(li=>{ const an=!q||li.textContent.toLowerCase().includes(q); li.hidden=!an; if(an) n++; });
    l.hidden=!n; const p=l.previousElementSibling; if(p&&p.classList.contains("sec-lbl")) p.hidden=!n; });
  [...w.children].filter(x=>!x.matches(".ein-such,.list,.sec-lbl")).forEach(x=>{ x.hidden=!!q&&!x.textContent.toLowerCase().includes(q); }); });
/* Info: eine Karte mit App-Symbol, Version und den Seiten als Chips (statt drei Listenzeilen) */
function kontoInfoKarte(L){ const ic=(document.querySelector('link[rel="apple-touch-icon"]')||{}).href||"", app=document.title.split(" · ")[0];
  const zeilen=L.map(([act,i,t,sub])=>`<div class="li" role="button" tabindex="0" data-act="${act}"><span class="av">${icon(i)}</span><span class="lt"><span class="h">${esc(t)}</span>${sub?`<span class="s">${esc(sub)}</span>`:""}</span>${icon("chev")}</div>`).join("");
  /* Impressum und Datenschutz als Leiste unten an der Versionskarte – ein Block „Rechtliches und Info“ (Max 17.12.2026) */
  const recht=L.filter(x=>/impressum|datenschutz/.test(x[0])), rest=L.filter(x=>!recht.includes(x));
  return `${rest.length?`<div class="sec-lbl">Info</div><div class="list">${rest.map(([act,i,t,sub])=>`<div class="li" role="button" tabindex="0" data-act="${act}"><span class="av">${icon(i)}</span><span class="lt"><span class="h">${esc(t)}</span>${sub?`<span class="s">${esc(sub)}</span>`:""}</span>${icon("chev")}</div>`).join("")}</div>`:""}
    <section class="info-block"><div class="info-k" role="button" tabindex="0" data-act="nav:about" aria-label="Über die App">${ic?`<img class="info-ic" src="${ic}" alt="">`:""}<div class="info-t"><b>${esc(app)}</b><small>Version ${esc(typeof APP_VERSION!=="undefined"?APP_VERSION:"")}</small></div>${icon("chev")}</div>
    ${recht.length?`<div class="info-recht">${recht.map(([act,,t])=>`<button type="button" data-act="${act}">${esc(t)}</button>`).join(`<span aria-hidden="true">·</span>`)}</div>`:""}</section>`; }
/* „Neu in der App“ (Max 17.12.2026): Zeilen aus docs/neu.md, beim Bauen eingesetzt – in Alltagssprache, neueste zuerst */
const NEU_APP=/*NEU_IN_APP*/[];
IC.neuApp=IC.neuApp||"M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.65 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v4h2v-4h1l5 3V6L8 9H4zm11.5 3c0-1.33-.58-2.53-1.5-3.35v6.69c.92-.81 1.5-2.01 1.5-3.34z";
function neuZeile(){ if(!NEU_APP.length) return "";
  return `<div class="li" role="button" tabindex="0" data-act="neuAuf"><span class="av">${icon("neuApp")}</span><span class="lt"><span class="h">Neu in der App</span><span class="s">${esc(NEU_APP[0].t)}</span></span>${icon("chev")}</div>`; }
/* Zeitleiste wie bei Claude („Zusammenfassung“, Max 17.12.2026): Punkt, feine Linie zum nächsten Eintrag, antippbar mit Pfeil.
   Am iPhone als Blatt, Antippen öffnet ein zweites Blatt mit der Erklärung; sonst im Fenster mit „Zurück“. */
function neuDatum(d){ const [t,m,j]=String(d).split("."), x=new Date(+j,+m-1,+t), h=new Date(); h.setHours(0,0,0,0); const diff=Math.round((h-x)/864e5);
  return diff===0?"Heute":diff===1?"Gestern":x.toLocaleDateString("de-DE",{day:"numeric",month:"long",year:x.getFullYear()===h.getFullYear()?undefined:"numeric"}); }
function zlHtml(L){ return `<div class="zl">${L.map((e,i)=>`<button type="button" class="zl-z${i===L.length-1?" zl-ende":""}" ${e.attr||""}><span class="zl-p"${e.farbe?` style="background:${e.farbe}"`:""}></span><span class="zl-t"><b>${esc(e.t)}</b>${e.s?`<small>${esc(e.s)}</small>`:""}</span>${e.attr?icon("chev"):""}</button>`).join("")}</div>`; }
const zlBlatt=()=>typeof IOS_BLATT!=="undefined"&&IOS_BLATT&&typeof blatt2Auf==="function"&&typeof einIos==="function"&&einIos();
/* Erklärung zu einem Eintrag: iPhone zweites Blatt, sonst im selben Fenster mit Zurück */
function zlDetail(titel,html,zurueck){ if(zlBlatt()){ blatt2Auf(titel,`<div class="zl-d">${html}</div>`,"Fertig",null,null); const ok=document.querySelector(".blatt2 .bl-ok"); if(ok) ok.style.visibility="hidden"; return; }   /* nur Anzeige: kein Haken */
  dialog(titel,`<div class="zl-d">${html}</div>`,`<button class="btn-text" data-act="zlZurueck">Zurück</button><span style="flex:1"></span><button class="btn-text" data-act="cancel">Fertig</button>`); ZL_ZURUECK=zurueck; }
let ZL_ZURUECK=null;
function neuAuf(){ dialog("Neu in der App",`<div class="zl-w">${zlHtml(NEU_APP.map((n,i)=>{ const fix=/^Behoben:\s*/.test(n.t); return {t:n.t.replace(/^Behoben:\s*/,""),s:(fix?"Fehler behoben · ":"")+neuDatum(n.d),farbe:fix?"#34A853":"",attr:n.x?`data-act="neuZ" data-i="${i}"`:""}; }))}</div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Fertig</button>`,{blatt:true}); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="neuZ"],[data-act="zlZurueck"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  if(b.dataset.act==="zlZurueck"){ const f=ZL_ZURUECK; ZL_ZURUECK=null; if(f) f(); else closeOverlays(); return; }
  const n=NEU_APP[+b.dataset.i]; if(!n) return; zlDetail(n.t.replace(/^Behoben:\s*/,""),`${/^Behoben:/.test(n.t)?`<p class="zl-st"><i style="background:#34A853"></i>Fehler behoben</p>`:""}<p>${esc(n.x)}</p><p class="zl-meta">${esc(neuDatum(n.d))} · Version ${esc(n.v)}</p>`,neuAuf); },true);
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="neuAuf"]'); if(!b) return; e.stopPropagation(); e.preventDefault(); neuAuf(); },true);
const einChips=(act,L,an)=>`<div class="chips ein-chips">${L.map(([v,t])=>`<button type="button" class="chip" data-act="${act}" data-v="${esc(v)}" aria-pressed="${v===an}">${esc(t)}</button>`).join("")}</div>`;
/* Speicher: PDFs (evse_protokolle), Dateien (irrgang_dateien), Fotos (Gerätespeicher der App) */
async function einIdb(name,store){ return new Promise(res=>{ try{ const r=indexedDB.open(name); r.onsuccess=()=>{ const d=r.result; if(!d.objectStoreNames.contains(store)){ d.close(); return res(null); } res(d); }; r.onerror=()=>res(null); }catch(e){ res(null); } }); }
async function einBlobs(name,store){ const d=await einIdb(name,store); if(!d) return []; const out=[];
  await new Promise(ok=>{ const c=d.transaction(store).objectStore(store).openCursor(); c.onsuccess=()=>{ const x=c.result; if(!x){ ok(); return; } out.push([x.key,(x.value&&x.value.size)||0]); x.continue(); }; c.onerror=()=>ok(); }); d.close(); return out; }
const mb=n=>n>=1073741824?`${(n/1073741824).toFixed(1).replace(".",",").replace(",0","")} GB`:n>=1048576?`${(n/1048576).toFixed(1).replace(".",",")} MB`:`${Math.max(0,Math.round(n/1024))} kB`; /* ab 1 GB in GB (Bugtest U26: „10240,4 MB“) */
const EIN_TAGE=60;
async function einAufraeumbar(){
  const P=await einBlobs("evse_protokolle","blob"), D=await einBlobs("irrgang_dateien","d"), grenze=Date.now()-EIN_TAGE*864e5, q=META.sync||{};
  const pOk=([id])=>{ const r=DB.protokolle&&DB.protokolle.get(id), m=(typeof BB_PROT!=="undefined"?BB_PROT:[]).find(x=>x.id===id); return !!(r&&!r.deleted&&r.item&&!(q.protQueue||[]).includes(id)&&m&&(m.created||0)<grenze); };
  const dOk=([id])=>{ const d=DB.dateien&&DB.dateien.get(id); return !!(d&&d.item&&!(q.dateiQueue||[]).includes(id)&&(d.created||0)<grenze); };
  return {P,D,pW:P.filter(pOk),dW:D.filter(dOk)}; }
async function einSpeicher(){
  const est=navigator.storage&&navigator.storage.estimate?await navigator.storage.estimate().catch(()=>null):null, A=await einAufraeumbar();
  const sum=L=>L.reduce((s,x)=>s+x[1],0), fotoB=typeof fotoCache!=="undefined"?[...fotoCache.values()].reduce((s,v)=>s+(typeof v==="string"?v.length*.75:0),0):0;
  const z=(t,v)=>`<div class="bb-ez"><small>${esc(t)}</small><span>${esc(v)}</span></div>`, frei=sum(A.pW)+sum(A.dW);
  dialog("Speicher auf diesem Gerät",`<div class="bb-el">
      ${est?z("Belegt",`${mb(est.usage||0)}${est.quota?` von ${mb(est.quota)} möglich`:""}`):""}
      ${z("PDFs (Protokolle, Berichte)",`${A.P.length} · ${mb(sum(A.P))}`)}${z("Dokumente und Fotos aus Kundenablagen",`${A.D.length} · ${mb(sum(A.D))}`)}
      ${fotoB?z("Fotos dieser App",mb(fotoB)):""}</div>
    <p class="meta" style="margin:12px 0 0">${frei?`Aufräumen entfernt ${A.pW.length+A.dW.length} lokale Kopien (${mb(frei)}), die älter als ${EIN_TAGE} Tage sind und sicher in SharePoint liegen. Beim nächsten Öffnen werden sie wieder geladen – dafür braucht es dann Internet.`:"Gerade gibt es nichts aufzuräumen: Lokale Kopien werden erst entfernt, wenn sie älter als "+EIN_TAGE+" Tage sind und sicher in SharePoint liegen."}</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>${frei?`<button class="btn-text" data-act="einAufr">Aufräumen</button>`:""}`); }
async function einAufraeumen(){ const A=await einAufraeumbar(); let n=0, b=0;
  if(A.pW.length){ const d=await einIdb("evse_protokolle","blob"); if(d){ const tx=d.transaction(["meta","blob"],"readwrite"); A.pW.forEach(([id,s])=>{ tx.objectStore("meta").delete(id); tx.objectStore("blob").delete(id); n++; b+=s; }); await new Promise(ok=>{ tx.oncomplete=ok; tx.onerror=ok; }); d.close();
      const weg=new Set(A.pW.map(x=>x[0])); if(typeof BB_PROT!=="undefined") BB_PROT=BB_PROT.filter(x=>!weg.has(x.id)); if(typeof PROT!=="undefined") PROT=PROT.filter(x=>!weg.has(x.id)); } }
  if(A.dW.length){ A.dW.forEach(([id,s])=>{ if(typeof dateiDel==="function"){ dateiDel(id); n++; b+=s; } }); }
  closeOverlays(); SP_STAND=null; render(); toast(n?`${n} Kopien entfernt · ${mb(b)} frei`:"Nichts zum Aufräumen"); }
/* Stand der Kundenordner (ablage.js) – nur Chef/Entwickler */
function kdoZeile(){ if(!ME.admin||typeof kdoRec!=="function"||!SYNC_ON) return ""; const K=[...DB.kunden.values()].filter(k=>!k.deleted&&!k.demo), n=K.filter(k=>kdoRec(k.id)).length;
  return einZ("nav:kundenordner","folder","Kundenordner in SharePoint",`${n} von ${K.length} Kunden angelegt${typeof KD_FEHLT!=="undefined"&&KD_FEHLT.size?` · ${KD_FEHLT.size} Hinweise`:""}`); }
function kdoStand(){
  const K=[...DB.kunden.values()].filter(k=>!k.deleted&&!k.demo), kOk=K.filter(k=>kdoRec(k.id)).length;
  const P=[...DB.protokolle.values()].filter(r=>!r.deleted&&!r.demo&&bbKunde(r.kundeId)), pOk=P.filter(r=>r.bib==="kd"&&r.item).length;
  const D=DB.dateien?[...DB.dateien.values()].filter(d=>!d.deleted&&!d.demo&&kdDateiKunde(d)&&bbKunde(kdDateiKunde(d))):[], dOk=D.filter(d=>d.item).length;
  const z=(t,a,b)=>`<div class="bb-ez"><small>${esc(t)}</small><span>${a} von ${b}${a<b?` · ${b-a} offen`:""}</span></div>`;
  dialog("Kundenordner in SharePoint",`<p class="meta" style="margin:0 0 10px">Kundendaten › ${KD_WURZEL} › Kundennummer und Name. Neues landet direkt dort, Älteres zieht beim Abgleich nach und nach um (höchstens 20 Schritte je Abgleich).</p>
    <div class="bb-el">${z("Kundenordner angelegt",kOk,K.length)}${z("Protokolle und Berichte im Kundenordner",pOk,P.length)}${z("Dokumente und Fotos im Kundenordner",dOk,D.length)}
      ${KD_FEHLT.size?`<div class="bb-ez"><small>Hinweise</small><span>${KD_FEHLT.size} Einträge gingen in dieser Sitzung nicht – meist fehlt die Datei schon an der alten Stelle. „Weitermachen“ versucht es erneut.</span></div>`:""}</div>`,
    `<button class="btn-text" data-act="kdoWeb">In SharePoint öffnen</button><span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button><button class="btn-text" data-act="kdoWeiter">Weitermachen</button>`); }
document.addEventListener("click",async e=>{ const b=e.target.closest&&e.target.closest('[data-act^="ein"],[data-act^="kdo"]'); if(!b) return; const a=b.dataset.act;
  if(!["einStartDlg","einStart","einTextDlg","einText","einSpeicher","einAufr","kdoStand","kdoWeiter","kdoWeb"].includes(a)) return; e.stopPropagation(); e.preventDefault();
  if(a==="einStartDlg"){ const T=einTop(); dialog("Start mit",`<p class="meta" style="margin:0 0 12px">Mit dieser Seite öffnet die App auf diesem Gerät.</p>${einChips("einStart",T.map(x=>[x[0],x[1]]),META.startV||T[0][0])}`,`<span style="flex:1"></span><button class="btn-text" data-act="cancel">Fertig</button>`); }
  else if(a==="einStart"){ META.startV=b.dataset.v; metaSave(); b.parentElement.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",String(c===b))); render(); }
  else if(a==="einTextDlg"){ const j=TXT_GR.findIndex(x=>x[0]===txtGr()), i=j<0?3:j;
    dialog("Textgröße",`<div class="txt-w"><div class="txt-vor" id="txtVor"><b>So sieht Text aus</b><span>Kunden, Aufträge und Termine erscheinen in dieser Größe. Zieh den Regler, bis du alles bequem lesen kannst.</span></div>
      <div class="txt-gr"><button type="button" class="txt-a k" data-txt="-1" aria-label="Kleiner">A</button><div class="txt-bahn bl-kein-zug" id="txtR" role="slider" tabindex="0" aria-label="Textgröße" aria-valuemin="0" aria-valuemax="${TXT_GR.length-1}" aria-valuenow="${i}"><i class="txt-spur"></i>${TXT_GR.map((_,n)=>`<i class="txt-st" style="left:${n/(TXT_GR.length-1)*100}%"></i>`).join("")}<i class="txt-knopf"></i>${typeof HAP_IOS!=="undefined"&&HAP_IOS?'<input type="checkbox" switch class="txt-ue" tabindex="-1" aria-hidden="true">':""}</div><button type="button" class="txt-a g" data-txt="1" aria-label="Größer">A</button></div>
      <p class="txt-name" id="txtN">${esc(TXT_GR[i][1])}</p><p class="meta txt-hin">Gilt für alle Apps auf diesem Gerät.</p></div>`,`<span style="flex:1"></span><button class="btn-text" data-act="cancel">Fertig</button>`,{blatt:true,mittel:true});
    TXT_NEU=i; txtReglerVor(i); txtBeimSchliessen(); }
  else if(a==="einText"){ try{ localStorage.setItem("irrgang_text",b.dataset.v); }catch(_){} txtAnwenden(); b.parentElement.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",String(c===b))); render(); }
  else if(a==="einSpeicher") einSpeicher();
  else if(a==="einAufr") einAufraeumen();
  else if(!ME.admin) return;
  else if(a==="kdoStand") kdoStand();
  else if(a==="kdoWeiter"){ KD_FEHLT.clear(); closeOverlays(); if(!navigator.onLine){ toast("Kein Internet"); return; } toast("Kundenordner: es geht weiter"); syncNow(true); }
  else if(a==="kdoWeb"){ const w=window.open("about:blank","_blank"); try{ await syncRoot(); const id=(await folderId(KD_WURZEL,BIB.kunden)).split("/items/")[1], it=await gj(`/drives/${kdDrive()}/items/${id}`); if(w) w.location.href=it.webUrl; }catch(_){ if(w) w.close(); toast("SharePoint ist gerade nicht erreichbar"); } }
},true);
window.addEventListener("storage",e=>{ if(e.key==="irrgang_text") txtAnwenden(); });
/* Regler wie bei Apple (Max 17.12.2026): Knopf folgt dem Finger, Vorschau passt sich sofort an, beim Loslassen rastet er auf der nächsten Stufe ein.
   Die App selbst übernimmt die Größe erst, wenn das Fenster zugeht. */
let TXT_NEU=null;
function txtReglerVor(i,frei){ const g=(TXT_GR.find(x=>x[0]===txtGr())||TXT_GR[3])[2], v=document.getElementById("txtVor"), n=document.getElementById("txtN"), r=document.getElementById("txtR"); if(!TXT_GR[i]) return;
  if(v) v.style.zoom=String(TXT_GR[i][2]/g); if(n) n.textContent=TXT_GR[i][1];
  if(r){ r.style.setProperty("--p",((frei!=null?frei:i/(TXT_GR.length-1))*100)+"%"); r.setAttribute("aria-valuenow",i); r.classList.toggle("frei",frei!=null); } }
function txtSetzen(i,frei){ i=Math.max(0,Math.min(TXT_GR.length-1,i)); if(i!==TXT_NEU&&typeof haptik==="function") haptik("leicht"); TXT_NEU=i; txtReglerVor(i,frei); }
/* iPhone (Max 18.12.2026): unter dem Regler liegt ein unsichtbarer iOS-Umschalter – Antippen einer Stufe tickt (Ziehen tickt bei Apple nicht zuverlässig).
   Dafür den Finger nicht festhalten und nichts verhindern, sonst springt der Umschalter nicht um. Die beiden „A“ gehen je eine Stufe (mit Tick). */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-txt]"); if(!b) return; e.stopPropagation(); txtSetzen((TXT_NEU??3)+(+b.dataset.txt)); txtReglerVor(TXT_NEU); },true);
document.addEventListener("pointerdown",e=>{ const r=e.target.closest&&e.target.closest("#txtR"); if(!r) return; const ue=e.target.classList&&e.target.classList.contains("txt-ue"); if(!ue){ e.preventDefault(); try{ r.setPointerCapture(e.pointerId); }catch(_){} }
  const N=TXT_GR.length-1, pos=ev=>{ const b=r.getBoundingClientRect(), f=Math.max(0,Math.min(1,(ev.clientX-b.left)/b.width)); txtSetzen(Math.round(f*N)); };   /* Raster (Max 18.12.2026): Knopf springt beim Ziehen von Stufe zu Stufe statt frei mitzulaufen */
  pos(e); const mv=ev=>pos(ev), up=()=>{ r.removeEventListener("pointermove",mv); r.removeEventListener("pointerup",up); r.removeEventListener("pointercancel",up); txtReglerVor(TXT_NEU); };
  r.addEventListener("pointermove",mv); r.addEventListener("pointerup",up); r.addEventListener("pointercancel",up); });
document.addEventListener("keydown",e=>{ if(!(e.target&&e.target.id==="txtR")) return; const d=e.key==="ArrowRight"||e.key==="ArrowUp"?1:e.key==="ArrowLeft"||e.key==="ArrowDown"?-1:0; if(!d) return; e.preventDefault(); txtSetzen((TXT_NEU??3)+d); });
/* Erst beim Schließen des Fensters (X, Fertig, Wischen, Tippen daneben) für die ganze App übernehmen */
function txtBeimSchliessen(){ const d=document.getElementById("dlg"); if(!d||d._txtBeob) return; d._txtBeob=new MutationObserver(()=>{ if(!d.hidden&&document.getElementById("txtR")) return;
    d._txtBeob.disconnect(); d._txtBeob=null; const x=TXT_GR[TXT_NEU]; TXT_NEU=null; if(!x||x[0]===txtGr()) return;
    try{ localStorage.setItem("irrgang_text",x[0]); }catch(_){} txtAnwenden(); if(typeof render==="function") render(); });
  d._txtBeob.observe(d,{attributes:true,attributeFilter:["hidden"],childList:true}); }

/* ===== Unterseiten der Konto-Seite – jede App setzt sie über KONTO_SEITEN in render() ein ===== */
let SP_STAND=null;
function abgleichView(){
  const q=(META.sync)||{}, NAMEN={kunden:"Kunden",standorte:"Standorte",ladeparks:"Ladeparks",pruefungen:"Prüfungen",katalog:"Katalog",geraete:"Messgeräte",profile:"Profile",dateien:"Dokumente und Fotos (Einträge)",protokolle:"PDF-Einträge",einstellungen:"Einstellungen",
    baustellen:"Baustellen",eintraege:"Tagesstände",material:"Material",anforderungen:"Materialanforderungen",notizen:"Notizen",vorgaenge:"Aufträge",gebaeude:"Gebäude",echecks:"E-Checks",betriebsmittel:"Betriebsmittel",kverlauf:"Kundenverlauf"};
  const W=[]; for(const k of Object.keys(DB)){ if(!(DB[k] instanceof Map)) continue; const n=[...DB[k].values()].filter(r=>r&&r._dirty&&!r.demo).length; if(n) W.push([NAMEN[k]||k,n]); }
  [["PDFs",q.protQueue],["Dateien",q.dateiQueue],["Fotos",q.fotoQueue]].forEach(([t,L])=>{ if(L&&L.length) W.push([t+" (hochladen)",L.length]); });
  const z=(t,v)=>`<div class="bb-ez"><small>${esc(t)}</small><span>${esc(v)}</span></div>`, t=q.last?new Date(q.last).toLocaleString("de-DE"):"noch nie";
  const nk=typeof konflikte!=="undefined"?konflikte.length:0;
  return `<div class="narrow">${syncKarte()}
    <div class="sec-lbl">Wartet auf Upload</div>${W.length?`<div class="list">${W.map(([n,c])=>`<div class="li"><span class="lt"><span class="h">${esc(n)}</span></span><span class="pill wip">${c}</span></div>`).join("")}</div>`:`<p class="meta" style="margin:0 4px">Nichts – alle Änderungen sind hochgeladen.</p>`}
    <div class="sec-lbl">Verbindung</div><section class="card"><div class="bb-el">${z("Letzter Abgleich",t)}${z("Angemeldet als",ME.mail||"–")}${z("Ablage",String(CONFIG.shareUrl||"").replace(/^https:\/\//,""))}
      ${z("Verfahren",q.deltaAus?"Vollständig auflisten (Änderungsabfrage nicht erlaubt)":"Nur Änderungen abfragen")}${nk?z("Konflikte beim letzten Abgleich",String(nk)):""}${SY.err&&SY.state==="fehler"?z("Letzter Fehler",SY.err):""}</div></section>
    <div class="sec-lbl">Wenn etwas fehlt</div><div class="list"><div class="li" role="button" tabindex="0" data-act="syncNeu"><span class="av">${icon("sync")}</span><span class="lt"><span class="h">Alles neu laden</span><span class="s">Fragt beim nächsten Abgleich alles komplett bei SharePoint ab statt nur die Änderungen – dauert etwas länger, löscht nichts</span></span>${icon("chev")}</div></div></div>`; }
function kdoView(){
  if(!ME.admin||!SYNC_ON) return `<div class="narrow"><div class="empty">${icon("folder")}<h2>Nur für Chef und Entwickler</h2></div></div>`;
  const K=[...DB.kunden.values()].filter(k=>!k.deleted&&!k.demo), ohne=K.filter(k=>!kdoRec(k.id));
  const P=[...DB.protokolle.values()].filter(r=>!r.deleted&&!r.demo&&bbKunde(r.kundeId)), pOk=P.filter(r=>r.bib==="kd"&&r.item).length;
  const D=DB.dateien?[...DB.dateien.values()].filter(d=>!d.deleted&&!d.demo&&kdDateiKunde(d)&&bbKunde(kdDateiKunde(d))):[], dOk=D.filter(d=>d.item).length;
  const bar=(t,a,b)=>{ const pz=b?Math.round(a/b*100):0; return `<div class="kdo-z"><div class="kdo-t"><b>${esc(t)}</b><span>${b?`${a} von ${b}`:"keine vorhanden"}</span></div><div class="kdo-b"><i style="width:${pz}%"></i></div></div>`; };
  const name=x=>{ const id=x.slice(1); if(x[0]==="k") return (bbKunde(id)||{}).name||"Kunde"; if(x[0]==="p"){ const r=DB.protokolle.get(id); return r?`PDF „${r.name||r.titel||id}“`:"PDF"; } const d=DB.dateien&&DB.dateien.get(id); return d?`Datei „${d.name}“`:"Datei"; };
  return `<div class="narrow"><p class="meta" style="margin:0 4px 12px">Kundendaten › ${KD_WURZEL} › Kundennummer und Name, darin die sieben Ordner. Neues landet direkt dort, Älteres zieht beim Abgleich nach und nach um.</p>
    <section class="card kdo-k">${bar("Kundenordner angelegt",K.length-ohne.length,K.length)}${bar("Protokolle und Berichte umgezogen",pOk,P.length)}${bar("Dokumente und Fotos umgezogen",dOk,D.length)}</section>
    <div class="kdo-knoepfe"><button class="btn-tonal" data-act="kdoWeb">${icon("folder")}In SharePoint öffnen</button>${!ohne.length&&pOk>=P.length&&dOk>=D.length&&!KD_FEHLT.size?`<span class="meta" style="align-self:center;margin-left:4px">Alles umgezogen – nichts zu tun</span>`:`<button class="btn-filled" data-act="kdoWeiter">${icon("sync")}Weitermachen</button>`}</div>
    ${KD_FEHLT.size?`<div class="sec-lbl">Hinweise</div><p class="meta" style="margin:0 4px 8px">Diese Einträge gingen in dieser Sitzung nicht – meist fehlt die Datei schon an der alten Stelle. „Weitermachen“ versucht es erneut.</p><div class="list">${[...KD_FEHLT].slice(0,30).map(x=>`<div class="li"><span class="lt"><span class="h">${esc(name(x))}</span></span></div>`).join("")}</div>`:""}
    ${ohne.length&&ohne.length<=30?`<div class="sec-lbl">Noch ohne Ordner</div><div class="list">${ohne.map(k=>`<div class="li"><span class="lt"><span class="h">${esc(k.name)}</span>${k.kdnr?`<span class="s">${esc(k.kdnr)}</span>`:""}</span></div>`).join("")}</div>`:""}</div>`; }
function speicherView(){
  if(!SP_STAND||Date.now()-SP_STAND.t>15000) speicherLaden();
  const S=SP_STAND, z=(t,v)=>`<div class="bb-ez"><small>${esc(t)}</small><span>${esc(v)}</span></div>`;
  if(!S) return `<div class="narrow"><p class="meta">Wird ermittelt …</p></div>`;
  const sum=L=>L.reduce((a,x)=>a+x[1],0), frei=sum(S.A.pW)+sum(S.A.dW), q=S.est&&S.est.quota?Math.min(100,Math.round((S.est.usage||0)/S.est.quota*100)):0;
  return `<div class="narrow">${S.est?`<section class="card kdo-k"><div class="kdo-z"><div class="kdo-t"><b>Belegt</b><span>${mb(S.est.usage||0)}${S.est.quota?` von ${mb(S.est.quota)}`:""}</span></div><div class="kdo-b"><i style="width:${Math.max(2,q)}%"></i></div></div></section>`:""}
    <div class="sec-lbl">Auf diesem Gerät</div><section class="card"><div class="bb-el">${z("PDFs (Protokolle, Berichte)",`${S.A.P.length} · ${mb(sum(S.A.P))}`)}${z("Dokumente und Fotos aus Kundenablagen",`${S.A.D.length} · ${mb(sum(S.A.D))}`)}${S.foto?z("Fotos dieser App",mb(S.foto)):""}</div></section>
    <div class="sec-lbl">Aufräumen</div><p class="meta" style="margin:0 4px 10px">${frei?`Entfernt ${S.A.pW.length+S.A.dW.length} lokale Kopien (${mb(frei)}), die älter als ${EIN_TAGE} Tage sind und sicher in SharePoint liegen. Beim nächsten Öffnen werden sie wieder geladen – dafür braucht es Internet.`:`Gerade gibt es nichts aufzuräumen. Lokale Kopien werden erst entfernt, wenn sie älter als ${EIN_TAGE} Tage sind und sicher in SharePoint liegen.`}</p>
    ${frei?`<div class="kdo-knoepfe"><button class="btn-filled" data-act="einAufr">Aufräumen</button></div>`:""}</div>`; }
async function speicherLaden(){ if(speicherLaden.l) return; speicherLaden.l=true;
  try{ const est=navigator.storage&&navigator.storage.estimate?await navigator.storage.estimate().catch(()=>null):null, A=await einAufraeumbar();
    const foto=typeof fotoCache!=="undefined"?[...fotoCache.values()].reduce((s,v)=>s+(typeof v==="string"?v.length*.75:0),0):0;
    SP_STAND={t:Date.now(),est,A,foto}; if(nav.v==="speicher") render(); }finally{ speicherLaden.l=false; } }
const KONTO_SEITEN={...(typeof meldungenView==="function"?{meldungen:["Benachrichtigungen",meldungenView]}:{}),datenschutz:["Datenschutz",datenschutzView],konto:["Konto",kontoView],abgleich:["Abgleich",abgleichView],kundenordner:["Kundenordner",kdoView],speicher:["Speicher",speicherView],backup:["Backup",backupView],wuensche:["Wünsche und Feedback",wuenscheView],...(typeof laborView==="function"?{labor:["Labor",laborView]}:{}),...(typeof nfcView==="function"?{nfcdiag:["NFC-Diagnose",nfcView]}:{}),...(typeof gkSpView==="function"?{gkbilder:["Gerätekatalog-Bilder",gkSpView]}:{})};
Object.assign(MEHR_SUB,{wuensche:"Wünsche und Feedback",datenschutz:"Datenschutz",konto:"Konto",abgleich:"Abgleich",kundenordner:"Kundenordner",speicher:"Speicher",backup:"Backup",labor:"Labor",nfcdiag:"NFC-Diagnose",gkbilder:"Gerätekatalog-Bilder"});
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="syncNeu"],[data-act="entwKlapp"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  if(b.dataset.act==="syncNeu"){ META.sync.delta={}; metaSave(); if(!navigator.onLine){ toast("Kein Internet – beim nächsten Abgleich wird alles neu geladen"); return; } toast("Alles wird neu geladen …"); syncNow(true); }
  else { META.entwZu=!META.entwZu; metaSave(); const y=scrollY; render(); scrollTo(0,y); } },true);

/* ===== Datenschutzhinweise – gemeinsam für alle Apps (früher nur EVSE). Gelb markierte Stellen legt der Betrieb fest. ===== */
const DS_STAND="Dezember 2026";
function datenschutzView(){
  const F=FIRMA, ph=t=>`<span class="ph">${t}</span>`, h=(n,t)=>`<h4>${n}. ${t}</h4>`, app=document.title.split(" · ")[0];
  return rechtsSeite(`<h3>Datenschutzhinweise zu den Apps von ${F.name}</h3>
    <p class="note-doc">Gilt für Übersicht, EVSE, Baustelle, Gebäudetechnik und den KI-Assistenten Elio (Sie sind gerade in „${esc(app)}“). Stand: ${DS_STAND}. Gelb markiert ist, was vor einer Veröffentlichung noch geprüft wird.</p>
    ${h(1,"Verantwortlicher")}
    <p>${F.name}, Inhaber ${F.inhaber}<br>${F.strasse}, ${F.ort}<br>Telefon ${F.tel} · <a href="mailto:${F.mail}">${F.mail}</a></p>
    <p><b>Datenschutzbeauftragter:</b> nicht benannt – dazu besteht keine Pflicht (§ 38 BDSG).</p>
    ${h(2,"Wofür die Apps da sind")}
    <p>Die Apps sind interne Werkzeuge von ${F.name}. Mitarbeiter nehmen damit Aufträge auf, dokumentieren Prüfungen (Wallboxen und Ladesäulen, Hausinstallationen, ortsveränderliche Geräte, Netzwerke) und Baustellen, legen Dokumente und Fotos zu Kunden ab und erstellen Protokolle und Berichte als PDF. Kunden bedienen die Apps nicht selbst.</p>
    ${h(3,"Welche Daten verarbeitet werden")}
    <p><b>Kunden und Ansprechpartner:</b> Firmen- bzw. Personenname, Anschrift, Kundennummer, Ansprechpartner, Telefon, E-Mail, Standorte, Auftrags- und SCC-Auftragsnummern, Anliegen und Termine.</p>
    <p><b>Prüfungen und Anlagen:</b> Angaben zu Ladeeinrichtungen, Elektroinstallation, Geräten und Netzwerk (Hersteller, Typ, Seriennummer, Ort), Messwerte, Mängel, Prüfdatum und nächster Prüftermin.</p>
    <p><b>Baustellen:</b> Tagesstände, offene Punkte, Material, Notizen (privat, für Personen oder für die Firma freigegeben) und Berichte.</p>
    <p><b>Fotos und Dokumente:</b> Fotos der Technik und Dokumente zu Kunden (z. B. Angebote, Pläne, Datenblätter, Schriftverkehr). Fotos zeigen die Technik, nicht Personen.</p>
    <p><b>Unterschriften:</b> Unterschrift und Name des Prüfers sowie des Auftraggebers bzw. seines Vertreters.</p>
    <p><b>Mitarbeiter:</b> Name, dienstliche E-Mail-Adresse und Rolle aus dem Microsoft-Firmenkonto, freiwillig ein Profilbild und ein Rufname; wer einen Eintrag angelegt oder zuletzt geändert hat; verwendete Messgeräte.</p>
    <p><b>Status und Abwesenheit:</b> freiwillig gesetzter Tagesstatus (z. B. „im Büro“, gilt nur für den Tag), Abwesenheiten mit Zeitraum und Art (Urlaub, Schulung oder „abwesend“) und die Schultage von Auszubildenden. Eine Krankheit wird nicht gespeichert – eingetragen wird nur „abwesend“. Den Grund sehen nur Chef, Büro und die Person selbst, alle anderen sehen „nicht verfügbar“.</p>
    ${h(4,"Zwecke und Rechtsgrundlagen")}
    <p>Durchführung und Dokumentation von Aufträgen und Prüfungen (Art. 6 Abs. 1 lit. b DSGVO). Nachweis normgerechter Prüfungen, Planung von Wiederholungsprüfungen, Abstimmung im Team und Absicherung bei Gewährleistung oder Haftung (Art. 6 Abs. 1 lit. f DSGVO – berechtigtes Interesse an einer vollständigen Dokumentation). Aufbewahrung nach gesetzlichen Pflichten (Art. 6 Abs. 1 lit. c DSGVO). Daten der Mitarbeiter: Durchführung des Beschäftigungsverhältnisses (Art. 6 Abs. 1 lit. b DSGVO, § 26 BDSG).</p>
    ${h(5,"Wo die Daten gespeichert werden")}
    <p><b>Auf dem Gerät:</b> Eingaben, Fotos und PDFs liegen im Speicher des Browsers auf dem jeweiligen iPad, Handy oder PC, damit die Apps auch ohne Netz funktionieren.</p>
    <p><b>Microsoft 365:</b> Nach der Anmeldung mit dem Firmenkonto werden die Daten im Microsoft-365-Speicher (SharePoint) von ${F.name} abgelegt, Dokumente und Protokolle in Kundenordnern; private Notizen im OneDrive des jeweiligen Mitarbeiters. Microsoft verarbeitet diese Daten als Auftragsverarbeiter (Art. 28 DSGVO) auf Grundlage der Microsoft-Vertragsbedingungen.</p>
    ${h(6,"Empfänger")}
    <p>Protokolle und Berichte erhält der Auftraggeber bzw. eine von ihm benannte Stelle (z. B. Betreiber, Hausverwaltung, Versicherer). Innerhalb von ${F.name} haben nur Mitarbeiter mit Firmenkonto Zugriff; was sie ändern dürfen, richtet sich nach ihrer Rolle.</p>
    <p>Auftragsverarbeiter: Microsoft Ireland Operations Ltd. (Microsoft 365) und EDV Achenbach als IT-Dienstleister mit Zugriff auf den Microsoft-365-Mandanten.</p>
    ${h(7,"Bereitstellung der Apps und Dienste Dritter")}
    <p>Die Apps werden über GitHub Pages (GitHub Inc., USA) ausgeliefert. Beim Aufruf verarbeitet GitHub technisch notwendige Verbindungsdaten wie IP-Adresse, Zeitpunkt und Browsertyp (Art. 6 Abs. 1 lit. f DSGVO). Kunden- oder Prüfdaten liegen dort nicht. Die Übermittlung in die USA stützt sich auf das EU-US Data Privacy Framework. ${ph("Vor Veröffentlichung prüfen: GitHub in der Liste auf dataprivacyframework.gov")}</p>
    <p>Für einzelne Funktionen ruft das Gerät direkt Dienste Dritter auf; dabei werden die IP-Adresse und die jeweilige Anfrage übertragen, aber keine Kunden- oder Prüfdaten außer bei der Adresssuche:</p>
    <ul><li><b>Karten:</b> Kartenkacheln von OpenFreeMap und Luftbilder von Esri (ArcGIS); das Kartenprogramm (MapLibre) wird von unpkg.com geladen.</li>
      <li><b>Adresssuche:</b> Nominatim (OpenStreetMap Foundation) und Photon (komoot GmbH, Potsdam) – übertragen wird die eingegebene Adresse.</li>
      <li><b>Umgebung beim Kunden</b> (Karte auf der Kundenseite: Feuerwehr, Krankenhaus, Tankstellen …): Photon (komoot GmbH) und Overpass-Server der OpenStreetMap-Gemeinschaft (overpass-api.de, overpass.kumi.systems, overpass.private.coffee) – übertragen werden nur die Koordinaten des Standorts, kein Kundenname.</li>
      <li><b>Wetter</b> (Übersicht): Bright Sky (Daten des Deutschen Wetterdienstes) – übertragen wird der ungefähre Ort des Betriebs bzw. der Baustelle.</li>
      <li><b>Spracheingabe</b> (Mikrofon-Knopf): Es arbeitet die Spracherkennung des Browsers bzw. Betriebssystems. Je nach Gerät verarbeitet Google (Chrome, Android) oder Apple (iPad, iPhone) die Aufnahme, teils auf deren Servern. Deshalb keine Gesundheits- oder Bankdaten von Kunden diktieren.</li>
      <li><b>Wünsche zusammenführen</b> (nur am PC, nur auf Knopfdruck): Das Sprachmodell wird einmalig von jsDelivr und Hugging Face geladen und läuft danach auf dem Gerät; die Texte der Wünsche verlassen das Gerät nicht.</li>
</ul>
    <p>Rechtsgrundlage ist jeweils Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an funktionierenden Karten, Adressen und Wetterangaben). Die Info-Seiten hinter den QR-Aufklebern sind öffentlich und haben eigene Hinweise (webapp.elektro-irrgang.de/recht/); nur dort gibt es eine Geschwindigkeitsmessung über Cloudflare.</p>
    <p><b>KI-Assistent Elio:</b> Elio schickt die Frage, angehängte Dateien und Fotos sowie – wenn Plugins wie „Kunden und Aufträge“ eingeschaltet sind – die dafür nötigen Daten aus den Apps (z. B. Kundenname, Anschrift, Aufträge, Verteiler) an das KI-Modell Claude von Anthropic PBC (USA). Die Anfrage geht direkt vom Gerät an api.anthropic.com; der Zugangsschlüssel liegt nur auf dem jeweiligen Gerät und wird nicht abgeglichen. Seiten, die im Browser von Elio geöffnet werden, werden direkt von der jeweiligen Website geladen. ${ph("Vor Veröffentlichung prüfen: Vertrag zur Auftragsverarbeitung mit Anthropic, Grundlage der Übermittlung in die USA (Data Privacy Framework bzw. Standardvertragsklauseln) und ob Kundendaten an Elio gehen dürfen")} Geplant ist, dass künftig nexilo der Motor von Elio wird: Es läuft auf dem Server in der Firma, nur die KI-Anfragen gehen an Rechenzentren in Deutschland.</p>
    <p><b>KI über Microsoft</b> (Azure OpenAI, für Foto ablesen und Diktat in den Apps) ist vorbereitet, aber ausgeschaltet. Vor dem Einschalten werden diese Hinweise ergänzt.</p>
    <p><b>Produktbilder</b> in den Katalogen und Zeichnungen liegen im SharePoint von ${F.name} und sind nur nach der Anmeldung sichtbar; sie werden nicht von Herstellerseiten geladen. Nur ein Bild, das ein Mitarbeiter selbst als Internetadresse einträgt, kommt direkt von der jeweiligen Seite.</p>
    ${h(8,"Keine Cookies, kein Tracking")}
    <p>Die Apps setzen keine Cookies und nutzen keine Analyse- oder Werbedienste. Für die Anmeldung wird die Microsoft-Anmeldeseite aufgerufen. Benachrichtigungen erzeugt die App selbst auf dem Gerät; es wird kein Push-Dienst eines Dritten verwendet.</p>
    ${h(9,"Speicherdauer")}
    <p>Prüfprotokolle und zugehörige Fotos werden 10 Jahre nach der Prüfung aufbewahrt, mindestens bis zur nächsten Wiederholungsprüfung. Verteilerlegenden einschließlich älterer Stände werden ebenfalls 10 Jahre aufbewahrt. Kundendaten und Dokumente werden gelöscht, wenn sie nicht mehr benötigt werden und keine Aufbewahrungspflicht besteht. Gelöschte Dateien liegen danach noch bis zu 93 Tage im SharePoint-Papierkorb. Auf einem Gerät gespeicherte Daten werden mit dem Löschen in der App, über „Speicher auf diesem Gerät“ oder mit dem Entfernen der Websitedaten des Browsers gelöscht.</p>
    ${h(10,"Sicherheit")}
    <p>Die Verbindung läuft verschlüsselt (HTTPS). Die Anmeldung erfolgt über das Microsoft-Firmenkonto mit den dort geltenden Sicherheitsregeln (z. B. Zwei-Faktor); der Zugriff ist auf die eine SharePoint-Website der Apps beschränkt. Geräte sind mit Code gesperrt. Sicherungsdateien (Backup) können nur Chef und Entwickler erstellen.</p>
    ${h(11,"Ihre Rechte")}
    <p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit (Art. 15–20 DSGVO) und können der Verarbeitung auf Grundlage berechtigter Interessen widersprechen (Art. 21 DSGVO). Wenden Sie sich dazu an die oben genannte Adresse.</p>
    <p>Beschwerden können Sie an die Aufsichtsbehörde richten: Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen, Kavalleriestraße 2–4, 40213 Düsseldorf.</p>
    <p>Eine automatisierte Entscheidungsfindung oder ein Profiling findet nicht statt.</p>
    ${h(12,"Hinweise für Mitarbeiter")}
    <p>Keine Personen und keine Kfz-Kennzeichen fotografieren – nur die Technik. Geräte immer mit Code sperren. PDFs und Sicherungsdateien nicht über private Konten oder Messenger verschicken. Geht ein Gerät verloren, sofort den Chef und EDV Achenbach informieren.</p>
    <p class="warnline">${icon("warn")}Entwurf: vor der Weitergabe an Dritte vom Betrieb freigeben und rechtlich prüfen lassen.</p>`); }

/* ===== Stufe im Betrieb (Chef, Meister, Geselle, Azubi …) – steht in der Mitarbeiterliste (einstellungen „team“) =====
   Azubis mit Ausbildungsende werden ab dem Tag danach automatisch als Geselle angezeigt; mit Beginn steht das Lehrjahr dabei. */
const MA_STUFEN=[["chef","Chef"],["meister","Meister"],["geselle","Geselle"],["azubi","Azubi"],["buero","Büro"],["aushilfe","Aushilfe"]];
/* Steht die Stufe noch im alten Freitext („Chef · Firmenmail“, „Geselle“, „Azubi“ …), wird sie daraus erkannt und dort ausgeblendet */
const MA_STUFE_TEXT=[["chef",/\bchef(in)?\b/i],["meister",/\bmeister(in)?\b/i],["geselle",/\bgesell(e|in)\b/i],["azubi",/\b(azubi|auszubildende[r]?|lehrling)\b/i],["buero",/\bb(ü|ue)ro(kraft)?\b/i],["aushilfe",/\baushilfe\b/i]];
const maStufeAusText=r=>{ const t=String(r||""); const f=MA_STUFE_TEXT.find(([,re])=>re.test(t)); return f?f[0]:""; };
const maRolleRest=m=>{ let t=String((m&&m.rolle)||""); MA_STUFE_TEXT.forEach(([,re])=>{ t=t.replace(new RegExp(re.source+"\\s*·?\\s*","i"),""); }); return t.replace(/^\s*·\s*|\s*·\s*$/g,"").trim(); };
function maStufe(m){ if(!m) return {k:"",t:""}; let k=m.stufe||maStufeAusText(m.rolle), t=(MA_STUFEN.find(x=>x[0]===k)||[,""])[1], heute=new Date().toISOString().slice(0,10), auto=false;
  if(k==="azubi"&&m.azubiBis&&m.azubiBis<heute){ k="geselle"; t="Geselle"; auto=true; }
  else if(k==="azubi"){ const lj=maLehrjahr(m); t=lj?`Azubi · ${lj}. Lehrjahr`:"Azubi"; }
  return {k,t,auto}; }
/* Entwickler: in der Liste eingetragen ODER (beim eigenen Eintrag) die Microsoft-Rolle „Entwickler“ – sonst fällt die Pille zurück auf „Admin“ */
function maEntw(m){ if(!m) return false; if(m.entwickler) return true; const ich=String((typeof ME!=="undefined"&&ME.mail)||"").toLowerCase();
  return !!ich&&String(m.mail||"").toLowerCase()===ich&&meineRollen().includes("Entwickler"); }
function maPillen(m){ const st=maStufe(m);
  /* Pille folgt den Rechten: „Mitarbeiter“ oder „Admin“. Entwickler ist die Ausnahme: arbeitet im Betrieb mit und entwickelt –
     daher „Mitarbeiter“ und „Entwickler“ (Rechte wie Admin plus Testwerkzeuge) */
  return [st.t&&pill("stufe",st.t),maEntw(m)?pill("open","Mitarbeiter")+pill("ok","Entwickler"):m.admin?pill("ok","Admin"):pill("open","Mitarbeiter"),m.pruefer&&pill("wip","Prüfer"),m.status==="weg"&&pill("open","ausgeschieden")].filter(Boolean).join(""); }
/* Lehrjahr: normal aus „Ausbildung seit“ gerechnet. Weicht es ab (Betriebswechsel, Verkürzung, Wiederholung), wird es von Hand gesetzt
   (lj + ljAm) und zählt ab dann zu jedem Jahrestag des Ausbildungsbeginns (ohne Beginn: 1. August) eins weiter. */
function maLehrjahr(m){ const n=new Date(), mon=(a,b)=>(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()-(b.getDate()<a.getDate()?1:0);
  if(m.lj){ const am=new Date((m.ljAm||n.toISOString().slice(0,10))+"T12:00"), v=m.azubiVon?new Date(m.azubiVon+"T12:00"):new Date(am.getFullYear(),7,1,12);
    let z=0; for(let y=am.getFullYear();y<=n.getFullYear();y++){ const tag=new Date(y,v.getMonth(),v.getDate(),12); if(tag>am&&tag<=n) z++; } return Math.min(4,Math.max(1,(+m.lj)+z)); }
  if(m.azubiVon) return Math.min(4,Math.max(1,Math.floor(mon(new Date(m.azubiVon+"T12:00"),n)/12)+1));
  return 0; }

/* ===== Personen eindeutig zeigen =====
   Zwei Mitarbeiter können dieselbe Abkürzung haben (z. B. „A. Irrgang“). Deshalb:
   – jede Person hat ein Profilbild; ohne Foto einen farbigen Initialen-Kreis, Farbe je Person fest und im Team nicht doppelt
   – beim Drüberfahren mit der Maus zeigt die Blase den vollen Namen aus dem Profil (sonst die E-Mail)
   – „Wer fährt hin“ speichert neben den Namen auch die E-Mails (mitMails) – daran erkennt die App, wer gemeint ist */
const PERS_FARBEN=["#1565c0","#c2185b","#ef6c00","#00838f","#4e342e","#283593","#d84315","#37474f","#ad1457","#00695c","#558b2f","#5d4037"];
/* feste Farben (von Max so gewünscht): Chef gelb, Max grün, Alex lila – alle anderen bekommen automatisch eine freie Farbe */
const PERS_FEST={"info@elektro-irrgang.de":"#e8a800","m.pevec@elektro-irrgang.de":"#2e7d32","alex@elektro-irrgang.de":"#7b1fa2"};
function persFarbe(mail){ const m=String(mail||"").toLowerCase(); let T=[]; try{ T=typeof teamAlle==="function"?teamAlle():typeof team==="function"?team():[]; }catch(e){}
  const eigen=t=>t&&(t.farbe||PERS_FEST[String(t.mail||"").toLowerCase()]), t0=T.find(x=>String(x.mail||"").toLowerCase()===m);
  if(eigen(t0)) return eigen(t0); if(PERS_FEST[m]) return PERS_FEST[m];
  const belegt=new Set(T.map(eigen).filter(Boolean)), frei=PERS_FARBEN.filter(f=>!belegt.has(f)), L=T.filter(x=>!eigen(x)).map(x=>String(x.mail||"").toLowerCase()).filter(Boolean).sort();
  let i=L.indexOf(m); if(i<0){ i=0; for(const c of m) i=(i*31+c.charCodeAt(0))>>>0; } return (frei.length?frei:PERS_FARBEN)[i%(frei.length||PERS_FARBEN.length)]; }
/* Schrift auf der Farbe: überall weiß (einheitlich, so von Max gewünscht) */
const persSchrift=()=>"#fff";
const persTeam=mail=>{ const m=String(mail||"").toLowerCase(); try{ const L=typeof teamAlle==="function"?teamAlle().map(x=>({...x})):team(); return (typeof teamEindeutig==="function"?teamEindeutig(L):L).find(x=>String(x.mail||"").toLowerCase()===m)||null; }catch(e){ return null; } };
/* Name für die Blase beim Drüberfahren: nur Spitz-/Rufname bzw. Vorname (so von Max gewünscht) –
   Profil (Rufname, sonst Vorname) → Mitarbeiterliste (Rufname) → E-Mail */
function persVoll(mail,name){ const p=typeof profilVon==="function"?profilVon(mail):null, ok=p&&!pfKaputt(p), t=mail?persTeam(mail):null;
  const erst=x=>String(x||"").trim().split(/\s+/)[0]||"";
  return (ok&&erst(p.ruf))||(ok&&erst(p.vorname))||(t&&erst(t.ruf||t.voll))||(mail?String(mail).toLowerCase():"")||name||""; }
/* Kurzname „M. Pevec“ (Kürzel Vorname + Nachname), z. B. auf der Pinnwand (Max 17.12.2026) */
function persKurz(mail,name){ const p=mail&&typeof profilVon==="function"?profilVon(mail):null; if(p&&!pfKaputt(p)&&p.vorname&&p.nachname) return String(p.vorname).trim().charAt(0)+". "+String(p.nachname).trim();
  const t=mail?persTeam(mail):null; if(t&&/^\S\.\s+\S/.test(String(t.name||""))) return String(t.name).trim();
  const w=String(name||(t&&(t.voll||t.name))||"").trim().split(/\s+/).filter(Boolean); return w.length>1?w[0].charAt(0)+". "+w[w.length-1]:(w[0]||persVoll(mail,"")); }
function persAv(mail,name,cls=""){ const p=mail&&typeof profilVon==="function"?profilVon(mail):null, voll=persVoll(mail,name);
  if(p&&p.bild) return `<i class="pav ${cls}" style="background-image:url('${p.bild}')" aria-hidden="true"></i>`;
  const ini=initials(p&&!pfKaputt(p)&&p.vorname&&p.nachname?[p.vorname,p.nachname].filter(Boolean).join(" "):name||voll);
  return `<i class="pav ${cls}" style="background-color:${mail?persFarbe(mail):"var(--sc-highest)"}${mail?";color:"+persSchrift(persFarbe(mail)):""}" aria-hidden="true">${esc(ini)}</i>`; }
/* Person als kleines Element mit Bild + Name + Blase */
const persName=(mail,name)=>`<span class="pn" title="${esc(persVoll(mail,name)||name)}">${persAv(mail,name)}${esc(name||persVoll(mail,""))}</span>`;
/* „Wer fährt hin“ eines Termins als Liste {name,mail}: neue Einträge über mitMails, alte nur über Namen (eindeutig nur, wenn der Name einmal vorkommt) */
function mitListe(t){ if(!t) return []; const T=(()=>{ try{ return typeof team==="function"?team():[]; }catch(e){ return []; } })();
  const namen=String(t.mit||"").split(/\s*,\s*/).filter(Boolean);
  if(Array.isArray(t.mitMails)&&t.mitMails.length){ const L=t.mitMails.map(m=>{ const p=persTeam(m); return {name:p?p.name:m,mail:String(m).toLowerCase()}; }); const da=new Set(L.map(x=>x.name));
    namen.forEach(n=>{ if(!da.has(n)&&!t.mitMails.some(m=>{ const p=persTeam(m); return p&&(p.name===n||p.nameEingetragen===n); })) L.push({name:n,mail:""}); }); return L; }
  return namen.map(n=>{ const M=T.filter(x=>x.name===n); return M.length===1?{name:n,mail:String(M[0].mail).toLowerCase()}:{name:n,mail:"",unklar:M.length>1}; }); }
const mitHtml=t=>mitListe(t).map(x=>x.mail?persName(x.mail,x.name):`<span class="pn"${x.unklar?` title="Älterer Eintrag – nicht eindeutig, wer gemeint ist"`:""}>${esc(x.name)}</span>`).join(", ");
/* bin ich bei diesem Termin dabei? */
function mitIch(t){ const ich=String(ME.mail||"").toLowerCase(); if(!t||!ich) return false; if(Array.isArray(t.mitMails)&&t.mitMails.length) return t.mitMails.map(m=>String(m).toLowerCase()).includes(ich);
  const n=String(ME.name||"").trim(), me=persTeam(ich), L=String(t.mit||"").split(/\s*,\s*/); return (!!n&&L.includes(n))||(!!me&&(L.includes(me.name)||(!!me.nameEingetragen&&L.includes(me.nameEingetragen)))); }
/* ===== Haptisches Feedback (Max 18.12.2026) – alle vier Apps, je Gerät ein-/ausschaltbar (localStorage „irrgang_haptik“) =====
   iPhone: Apple lässt Web-Apps seit iOS 26.5 nicht mehr per Programm vibrieren. Es tickt nur noch, wenn der Finger selbst einen echten
   iOS-Umschalter (<input type=checkbox switch>) trifft – getestet von Max am 18.12.2026 (/haptik-test/, iOS 26.5.2: 1–4 ja, alter Trick nein).
   Darum liegt über wichtigen Knöpfen ein unsichtbarer echter Umschalter (.hap-ue). Sein Klick wird ganz vorne (window, Capture) abgefangen
   und als normaler Klick an den Knopf weitergegeben – die App sieht nur den Knopf. Auf dem iPhone gibt es dabei nur EINEN Tick pro Tippen.
   Android/Samsung: navigator.vibrate mit kurzen Mustern je Stufe. PC: nichts. Programm-Ticks (navHaptik) beachten denselben Schalter. */
const haptikAn=()=>{ try{ return localStorage.getItem("irrgang_haptik")!=="aus"; }catch(e){ return true; } };
const HAP_IOS=/iP(hone|od|ad)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const HAP_TOUCH=HAP_IOS||matchMedia("(pointer:coarse)").matches;
/* Stufen: leicht (Umschalter, Reiter, Auswahl) · bestaetigen (Hauptknopf, Haken im Blatt) · warnung (Löschen, rote Knöpfe) */
/* Max 18.12.2026: „aktiv überall einbauen, in allen vier Apps“ – alle Knöpfe, Chips, Menüeinträge, Reiter, Dock und Zurück; nur große Flächen
   (Listenzeilen, Karten) bleiben ohne, weil man über sie scrollt. Reihenfolge: zuerst Warnung, dann Bestätigen, dann leicht. */
const HAP_SEL=[["button.danger,.btn-del,button.mi.gefahr","warnung"],[".bl-ok,.btn-filled,#fab,.fab","bestaetigen"],
  [".li>.schalter,.seg>button,[role=tab],button.chip,.txt-a,button.mi,.nav-item,.bl-x,#backBtn,.btn-text,.btn-tonal,.icon-btn,.vff-stufe-k>button","leicht"],
  /* Zeilen, Karten, Kacheln (Max 18.12.2026: „ja mach“, im Test – falsche Ticks beim Scrollen beobachten) */
  [".li,[role=button],div[data-act],a[data-act],article[data-act]","zeile"]];
const HAP_ZEILE=HAP_SEL[3][0];
/* Zeilen nur, wenn darin nichts zum Tippen/Ziehen steckt, was der Umschalter stören würde */
const hapZeileOk=h=>!h.querySelector(":scope>.schalter,input:not(.hap-ue),textarea,select,[contenteditable]")&&!h.closest(".bl-kein-zug,[draggable=true]")&&!h.matches("[draggable=true],#txtR")
  &&getComputedStyle(h).touchAction==="auto"&&h.offsetHeight<innerHeight*.6&&!/Scrim|scrim/.test(h.id+" "+h.className);
const HAP_MUSTER={leicht:8,bestaetigen:14,warnung:[16,60,16,60,16],erfolg:[10,70,10],lang:15};
let HAP_T=0;
function haptik(art){ if(!haptikAn()||HAP_IOS||!navigator.vibrate) return; const n=Date.now(); if(n-HAP_T<80) return; HAP_T=n; try{ navigator.vibrate(HAP_MUSTER[art]||8); }catch(e){} }
function hapArt(el){ for(const [s,a] of HAP_SEL) if(el.matches(s)) return a; return null; }
/* Android: bei echtem Tippen die Stufe des Knopfs */
if(!HAP_IOS) document.addEventListener("click",e=>{ if(!e.isTrusted||!e.target.closest) return; const b=e.target.closest(HAP_SEL.map(x=>x[0]).join(",")); if(b&&!b.disabled) haptik(hapArt(b)); },true);
/* iPhone/iPad: unsichtbare echte Umschalter über die Knöpfe legen */
if(HAP_IOS){
  const st=document.createElement("style");
  st.textContent=".hap-ue{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;touch-action:pan-x pan-y;margin:0!important;padding:0!important;opacity:0!important;z-index:5;cursor:pointer;border-radius:inherit;clip-path:inset(0 round 999px);-webkit-tap-highlight-color:transparent}html.hap-aus .hap-ue,html.hap-aus .txt-ue{display:none!important}.hap-ue.hap-z{clip-path:none;z-index:1}.txt-ue{position:absolute;left:0;right:0;top:-14px;bottom:-14px;width:100%;height:calc(100% + 28px);margin:0;opacity:0;touch-action:none}.schalter>.hap-ue{inset:-8px!important;width:calc(100% + 16px)!important;height:calc(100% + 16px)!important}";
  document.head.appendChild(st);
  const alle=HAP_SEL.map(x=>x[0]).join(",");
  const legen=()=>{ document.documentElement.classList.toggle("hap-aus",!haptikAn()); if(!haptikAn()) return;
    document.querySelectorAll(alle).forEach(h=>{ if(h.disabled||h.closest(".hap-nie")||h.querySelector(":scope>.hap-ue")) return;
      const zeile=!hapArt(h)||hapArt(h)==="zeile"; if(zeile&&!hapZeileOk(h)) return;
      if(getComputedStyle(h).position==="static") h.style.position="relative";
      const i=document.createElement("input"); i.type="checkbox"; i.setAttribute("switch",""); i.className="hap-ue"+(zeile?" hap-z":""); i.tabIndex=-1; i.setAttribute("aria-hidden","true"); h.appendChild(i); }); };
  let hapRaf=0; const bald=()=>{ if(!hapRaf) hapRaf=requestAnimationFrame(()=>{ hapRaf=0; legen(); }); };
  new MutationObserver(bald).observe(document.documentElement,{childList:true,subtree:true});
  addEventListener("load",bald); bald();
  /* Nur echtes Tippen zählt (Max 18.12.2026): wer über eine Zeile scrollt, schiebt den unsichtbaren iOS-Umschalter mit – das darf nichts auslösen */
  const HT={x:0,y:0,weg:false,scroll:false};
  addEventListener("touchstart",e=>{ const t=e.touches[0]; HT.x=t.clientX; HT.y=t.clientY; HT.weg=false; HT.scroll=false; },{capture:true,passive:true});
  addEventListener("touchmove",e=>{ const t=e.touches[0]; if(Math.abs(t.clientX-HT.x)>8||Math.abs(t.clientY-HT.y)>8) HT.weg=true; },{capture:true,passive:true});
  addEventListener("scroll",()=>{ HT.scroll=true; },{capture:true,passive:true});
  /* Klick auf den Umschalter: der Tick ist schon passiert – nicht weiterreichen, sondern den Knopf selbst klicken (nur bei echtem Tippen) */
  addEventListener("click",e=>{ const i=e.target; if(!i||!i.classList||!i.classList.contains("hap-ue")) return; e.stopImmediatePropagation(); e.stopPropagation();
    if(HT.weg||HT.scroll) return;
    /* weitergeben an das, was wirklich unter dem Finger liegt (z. B. Anruf-Knopf in einer Kontaktzeile), sonst an den Knopf selbst */
    const h=i.parentElement, x=e.clientX, y=e.clientY; if(!h||h.disabled) return;
    setTimeout(()=>{ let z=null; try{ z=(x||y)?document.elementsFromPoint(x,y).find(el=>!(el.classList&&(el.classList.contains("hap-ue")||el.classList.contains("txt-ue")))):null; }catch(_){}
      if(!z||!h.contains(z)) z=h; if(z===h) h.click(); else z.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,view:window,clientX:x,clientY:y})); },0); },true);
}
/* Zeile in den Einstellungen (Dieses Gerät) – nur auf Geräten mit Touch */
const haptikZeile=()=>HAP_TOUCH?`<div class="li" role="button" tabindex="0" data-act="haptikUm"><span class="av">${icon("einHap")}</span><span class="lt"><span class="h">Haptisches Feedback</span><span class="s">Leichtes Ticken beim Bestätigen, Umschalten und Löschen</span></span><span class="schalter${haptikAn()?" an":""}" aria-hidden="true"><i></i></span></div>`:"";
Object.assign(IC,{einHap:IC.einHap||"M0 15h2V9H0v6zm3 2h2V7H3v10zm19-8v6h2V9h-2zm-3 8h2V7h-2v10zM16.5 3h-9C6.67 3 6 3.67 6 4.5v15c0 .83.67 1.5 1.5 1.5h9c.83 0 1.5-.67 1.5-1.5v-15c0-.83-.67-1.5-1.5-1.5zM16 19H8V5h8v14z"});
document.addEventListener("click",e=>{ const z=e.target.closest&&e.target.closest('[data-act="haptikUm"]'); if(!z) return; e.stopPropagation(); e.preventDefault();
  const an=!haptikAn(); try{ localStorage.setItem("irrgang_haptik",an?"an":"aus"); }catch(_){} const s=z.querySelector(".schalter"); if(s) s.classList.toggle("an",an);
  document.documentElement.classList.toggle("hap-aus",!an); if(an) haptik("leicht"); if(typeof toast==="function") toast(an?"Haptisches Feedback an":"Haptisches Feedback aus"); },true);
/* Zeilen mit Umschalter (Touch, Max 18.12.2026): nur der Umschalter selbst schaltet – Tippen auf den Text der Zeile tut nichts, wie bei Apple */
if(HAP_TOUCH) addEventListener("click",e=>{ if(!e.isTrusted||!e.target.closest) return; const li=e.target.closest(".li"); if(!li||!li.querySelector(":scope>.schalter")||e.target.closest(".schalter")) return;
  e.stopImmediatePropagation(); e.stopPropagation(); e.preventDefault(); },true);
