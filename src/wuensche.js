/* ===== Wünsche und Feedback (alle Apps) =====
   Jeder sieht alle Einträge mit Namen, kann eigene eintragen und bei fremden „Ich auch“ sagen.
   Der Entwickler pflegt Status und Antwort und fasst Doppelte zusammen (der jüngere wird Teil des älteren:
   Text, Absender und Stimmen wandern mit, der jüngere verschwindet aus der Liste).
   Datensatz „wuensche“: {id,art:"wunsch"|"fehler"|"lob",app,titel,text,von,stimmen:[{mail,name,at}],status,statusAm,statusVon,
                          antwort,zusammen:[{id,titel,text,von,at}],inId (zusammengefasst in)} */
const WU_ART=[["wunsch","Wunsch"],["fehler","Fehler"],["lob","Lob"]];
const WU_ST=[["neu","Neu"],["geplant","Geplant"],["arbeit","In Arbeit"],["fertig","Umgesetzt"],["nein","Abgelehnt"]];
const WU_ST_PILL={neu:"open",geplant:"wip",arbeit:"wip",fertig:"ok",nein:"bad"};
const WU_APPS=[["uebersicht","Übersicht"],["baustelle","Baustelle"],["evse","EVSE"],["echeck","Gebäudetechnik"],["alle","Alle Apps"]];
const WU_F=[["offen","Offen"],["fertig","Umgesetzt"],["nein","Abgelehnt"],["alle","Alle"]];
const wuApp=()=>{ const p=location.pathname; return /\/evse\//.test(p)?"evse":/\/baustelle\//.test(p)?"baustelle":/\/echeck\//.test(p)?"echeck":"uebersicht"; };
const wuDev=()=>typeof istEntwickler==="function"&&istEntwickler();
const wuIch=x=>!!x&&!!ME.mail&&String(x.mail||"").toLowerCase()===String(ME.mail).toLowerCase();
const wuAlle=()=>DB.wuensche?live("wuensche").filter(w=>!w.inId):[];
const wuStimmen=w=>(w.stimmen||[]).length+1; /* Absender zählt mit */
const wuName=x=>{ const p=x&&typeof profilVon==="function"&&profilVon(x.mail), v=p&&[p.vorname,p.nachname].filter(Boolean).join(" "); return v||(x&&x.name)||"Jemand"; };
/* ===== Ähnlichkeit, Stufe 1 (überall, sofort): Synonyme + deutscher Wortstamm (Snowball) =====
   „Bilder vom Handy übernehmen“ ≈ „Fotos aus der Galerie hochladen“: Synonyme werden auf ein gemeinsames Stichwort gelegt,
   zusammengesetzte Wörter („Fotogalerie“) bekommen zusätzlich die enthaltenen Stichworte. */
const WU_STOP=new Set("der die das den dem des ein eine einen einem einer eines und oder aber auch noch nicht kein keine keinen mit ohne für von vom zu zum zur im in ins am an auf aus bei bis man wenn dass ich du er sie wir ihr es ist sind war wäre wird werden würde kann können könnte soll sollte bitte mal so wie was wo da dann mehr schon immer gibt hat haben habe hätte gerne gern einfach direkt sehr nur alle jeder jede etwas möchte möchten will wollen wünsche wunsch statt anstatt sollen müsste muss neu".split(" "));
const WU_SYN=(()=>{ const G={
  foto:"foto fotos bild bilder aufnahme aufnahmen picture",galerie:"galerie fotoalbum album mediathek fotomediathek",kamera:"kamera knipsen fotografieren",
  handy:"handy smartphone telefon iphone mobiltelefon",tablet:"ipad tablet",pc:"pc computer rechner desktop laptop notebook browser",
  hochladen:"hochladen upload uploaden übernehmen anhängen importieren einfügen hinzufügen reinladen reinnehmen reinholen",runterladen:"herunterladen runterladen download downloaden exportieren export",
  protokoll:"protokoll prüfprotokoll prüfbericht messprotokoll",rechnung:"rechnung faktura abrechnung abrechnen",kunde:"kunde kunden auftraggeber bauherr bauherrin",
  baustelle:"baustelle baustellen projekt projekte",auftrag:"auftrag aufträge vorgang vorgänge",termin:"termin termine kalender",
  fehler:"fehler bug absturz abstürzen stürzt abstürzt abgestürzt crash crasht kaputt defekt hängt hängen funktioniert",speichern:"speichern sichern gespeichert gesichert",langsam:"langsam lädt laden ladezeit träge ruckelt",suchen:"suche suchen finden filter filtern",
  material:"material teile artikel ware bestellung bestellen",verteiler:"verteiler verteilung unterverteilung uv hv hauptverteilung zählerschrank schaltschrank",
  messgeraet:"messgerät messgeräte prüfgerät tester",wallbox:"wallbox wallboxen ladestation ladesäule ladepunkt evse",maschine:"maschine maschinen anlage anlagen",
  unterschrift:"unterschrift signatur unterschreiben",dunkel:"dunkel darkmode nachtmodus dunkelmodus",schrift:"schrift schriftgröße text größer lesbar",
  benachrichtigung:"benachrichtigung benachrichtigungen push glocke hinweis mitteilung",notiz:"notiz notizen vermerk kommentar",pdf:"pdf dokument dokumente datei dateien",
  offline:"offline netz empfang internet funkloch"}, M={};
  Object.entries(G).forEach(([k,v])=>v.split(" ").forEach(w=>M[w]="~"+k)); return M; })();
const WU_SYN_TEIL=Object.keys(WU_SYN).filter(k=>k.length>=4&&!["text","teil","netz","ware","test"].includes(k)).sort((a,b)=>b.length-a.length);
/* deutscher Snowball-Stemmer (Porter), kompakt */
function wuStamm(w){ const V="aeiouyäöü"; w=w.replace(/ß/g,"ss").replace(/([aeiouyäöü])u(?=[aeiouyäöü])/g,"$1U").replace(/([aeiouyäöü])y(?=[aeiouyäöü])/g,"$1Y");
  let r1=w.length, r2=w.length; for(let i=1;i<w.length;i++) if(!V.includes(w[i])&&V.includes(w[i-1])){ r1=i+1; break; }
  for(let i=r1+1;i<w.length;i++) if(!V.includes(w[i])&&V.includes(w[i-1])){ r2=i+1; break; } if(r1<3) r1=3;
  const in1=n=>w.length-n>=r1, in2=n=>w.length-n>=r2, ende=L=>L.find(x=>w.endsWith(x));
  let x=ende(["ern","em","er","en","es","e","s"]);
  if(x&&in1(x.length)){ if(x==="s"){ if("bdfghklmnrt".includes(w[w.length-2])) w=w.slice(0,-1); } else { w=w.slice(0,-x.length); if((x==="en"||x==="es"||x==="e")&&w.endsWith("niss")) w=w.slice(0,-1); } }
  x=ende(["est","en","er","st"]);
  if(x&&in1(x.length)){ if(x==="st"){ if(w.length-2>=4&&"bdfghklmnt".includes(w[w.length-3])) w=w.slice(0,-2); } else w=w.slice(0,-x.length); }
  x=ende(["isch","lich","heit","keit","end","ung","ig","ik"]);
  if(x&&in2(x.length)){ const vor=w.slice(0,-x.length);
    if(x==="end"||x==="ung"){ w=vor; if(w.endsWith("ig")&&!w.endsWith("eig")&&in2(2)) w=w.slice(0,-2); }
    else if(x==="ig"||x==="ik"||x==="isch"){ if(!vor.endsWith("e")) w=vor; }
    else if(x==="lich"||x==="heit"){ w=vor; const y=["er","en"].find(z=>w.endsWith(z)); if(y&&in1(2)) w=w.slice(0,-2); }
    else if(x==="keit"){ w=vor; const y=["lich","ig"].find(z=>w.endsWith(z)); if(y&&in2(y.length)) w=w.slice(0,-y.length); } }
  return w.replace(/Y/g,"y").replace(/U/g,"u").replace(/ä/g,"a").replace(/ö/g,"o").replace(/ü/g,"u"); }
function wuWorte(t){ const S=new Set();
  String(t||"").toLowerCase().replace(/[^a-zäöüß0-9 ]+/g," ").split(/\s+/).filter(w=>w.length>1&&!WU_STOP.has(w)).forEach(w=>{
    if(WU_SYN[w]){ S.add(WU_SYN[w]); return; }
    let teil=false; for(const k of WU_SYN_TEIL) if(w.length>k.length&&w.includes(k)){ S.add(WU_SYN[k]); teil=true; }
    const st=wuStamm(w); if(st.length>2&&(!teil||st.length>6)) S.add(st); });
  return S; }
function wuAehnlich(a,b){ const A=wuWorte(a), B=wuWorte(b); if(!A.size||!B.size) return 0; let n=0; A.forEach(w=>{ if(B.has(w)) n++; }); return n/Math.min(A.size,B.size)*.6+n/(A.size+B.size-n)*.4; }
const wuTxt=w=>`${w.titel||""} ${w.titel||""} ${w.text||""}`; /* Titel zählt doppelt */
/* mögliche Doppelte (für den Entwickler): Wortvergleich + – falls am PC gelaufen – KI-Vergleich */
const wuNicht=(a,b)=>(a.nichtDoppelt||[]).includes(b.id)||(b.nichtDoppelt||[]).includes(a.id);
function wuDoppelte(){ const L=wuAlle().filter(w=>w.status!=="fertig"&&w.status!=="nein"), P=[], ids=new Set(L.map(w=>w.id)), key=(a,b)=>[a.id,b.id].sort().join("|"), da=new Set();
  for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++){ const s=wuAehnlich(wuTxt(L[i]),wuTxt(L[j])); if(s>=.42&&!wuNicht(L[i],L[j])){ P.push([L[i],L[j],s,"wort"]); da.add(key(L[i],L[j])); } }
  WU_KI.paare.forEach(([a,b,s])=>{ const A=DB.wuensche.get(a.id), B=DB.wuensche.get(b.id); if(A&&B&&ids.has(A.id)&&ids.has(B.id)&&!wuNicht(A,B)&&!da.has(key(A,B))) P.push([A,B,s,"ki"]); });
  return P.sort((a,b)=>(a[3]==="ki")-(b[3]==="ki")||b[2]-a[2]).slice(0,20); }
/* ===== Stufe 2 (nur am PC, für den Entwickler): Sprachmodell im Browser vergleicht nach Bedeutung =====
   Mehrsprachiges Satzmodell über transformers.js; Texte verlassen das Gerät nicht. Beim ersten Mal wird das Modell geladen
   und vom Browser zwischengespeichert. Die KI schlägt nur Paare vor – zusammengefasst wird von Hand. */
const WU_KI_MODELL="Xenova/paraphrase-multilingual-MiniLM-L12-v2", WU_KI_GRENZE=.72;
const WU_KI={laeuft:false,text:"",paare:[],pipe:null,vek:new Map()};
const wuKiMoeglich=()=>matchMedia("(min-width:1024px) and (hover:hover) and (pointer:fine)").matches;
const wuKiStand=t=>{ WU_KI.text=t; const z=document.getElementById("wuKiStand"); if(z) z.textContent=t; };
async function wuKiSuchen(){ if(WU_KI.laeuft) return; WU_KI.laeuft=true; wuKiStand("KI-Modell wird geladen – beim ersten Mal rund 100 MB, danach aus dem Browser-Speicher …"); render();
  try{ if(!WU_KI.pipe){ const T=await import("https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2"); T.env.allowLocalModels=false;
      WU_KI.pipe=await T.pipeline("feature-extraction",WU_KI_MODELL,{progress_callback:x=>{ if(x&&x.status==="progress"&&/onnx/.test(x.file||"")) wuKiStand(`KI-Modell wird geladen … ${Math.round(x.progress||0)} %`); }}); }
    const L=wuAlle().filter(w=>!["fertig","nein"].includes(w.status||"neu")), txt=w=>`${w.titel||""}. ${w.text||""}`.trim();
    wuKiStand(`Vergleiche ${L.length} Einträge nach Bedeutung …`);
    for(const w of L){ const k=w.id+"|"+txt(w); if(!WU_KI.vek.has(k)){ const o=await WU_KI.pipe(txt(w),{pooling:"mean",normalize:true}); WU_KI.vek.set(k,Array.from(o.data)); } }
    const v=w=>WU_KI.vek.get(w.id+"|"+txt(w)), cos=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), P=[];
    for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++){ const s=cos(v(L[i]),v(L[j])); if(s>=WU_KI_GRENZE&&!wuNicht(L[i],L[j])) P.push([L[i],L[j],s]); }
    WU_KI.paare=P.sort((a,b)=>b[2]-a[2]).slice(0,15); WU_KI.text=P.length?`KI: ${P.length} mögliche${P.length===1?"s Paar":" Paare"} gefunden (ab ${Math.round(WU_KI_GRENZE*100)} % Ähnlichkeit).`:"KI: keine weiteren Doppelten gefunden.";
  }catch(e){ console.warn("KI",e); WU_KI.text="KI konnte nicht geladen werden – beim ersten Mal ist Internet nötig."; }
  WU_KI.laeuft=false; render(); }
let WU_E=null;

/* ---- Seite ---- */
function wuKarten(){ const f=META.wuF||"offen", q=typeof query!=="undefined"?String(query).trim():"";
  const L=wuAlle().filter(w=>(f==="alle"?true:f==="offen"?!["fertig","nein"].includes(w.status||"neu"):(w.status||"neu")===f)&&(!q||suPasst(q,w.titel,w.text,wuName(w.von),w.antwort,(w.zusammen||[]).map(z=>[z.titel,z.text]))))
    .sort((a,b)=>(f==="offen"?wuStimmen(b)-wuStimmen(a):0)||(b.created||0)-(a.created||0));
  return L.length?L.map(wuKarte).join(""):`<p class="meta" style="margin:16px 4px">${q?`Nichts gefunden für „${esc(q)}“.`:f==="offen"?"Aktuell keine offenen Einträge.":"Hier ist noch nichts."}</p>`; }
(window.SU_LISTE=window.SU_LISTE||{}).wuensche=wuKarten;
function wuenscheView(){ const f=META.wuF||"offen", L0=wuAlle(), dev=wuDev();
  const L=L0.filter(w=>f==="alle"?true:f==="offen"?!["fertig","nein"].includes(w.status||"neu"):(w.status||"neu")===f)
    .sort((a,b)=>(f==="offen"?wuStimmen(b)-wuStimmen(a):0)||(b.created||0)-(a.created||0));
  const n=k=>L0.filter(w=>k==="alle"?true:k==="offen"?!["fertig","nein"].includes(w.status||"neu"):(w.status||"neu")===k).length;
  const chips=`<div class="chips vg-chips wu-chips">${WU_F.map(([k,t])=>`<button class="chip" data-act="wuF" data-v="${k}" aria-pressed="${f===k}">${t}<span class="chip-n">${n(k)}</span></button>`).join("")}</div>`;
  const D=dev?wuDoppelte():[], ki=dev&&wuKiMoeglich();
  const kopfDp=ki||D.length?`<div class="sec-row"><div class="sec-lbl">Vielleicht doppelt${D.length?` · ${D.length}`:""}</div>${ki?`<span class="ab-btns"><button class="btn-tonal wu-ki" data-act="wuKi" ${WU_KI.laeuft?"disabled":""}>${WU_KI.laeuft?"KI arbeitet …":"Mit KI prüfen"}</button></span>`:""}</div>${WU_KI.text?`<p class="sup" id="wuKiStand" style="margin:0 4px 8px">${esc(WU_KI.text)}</p>`:`<p class="sup" id="wuKiStand" style="margin:0 4px 8px"></p>`}`:"";
  const doppelt=kopfDp+(D.length?`${D.map(([a,b,sc,q])=>`<div class="wu-dp"><span class="wu-q ${q}">${q==="ki"?`KI · ${Math.round(sc*100)} %`:"gleiche Begriffe"}</span><div class="wu-dp-t"><b>${esc(a.titel)}</b><span>${esc(wuName(a.von))}</span></div><div class="wu-dp-t"><b>${esc(b.titel)}</b><span>${esc(wuName(b.von))}</span></div>
      <div class="wu-dp-f"><button class="btn-text" data-act="wuNichtDp" data-a="${esc(a.id)}" data-b="${esc(b.id)}">Nicht doppelt</button><button class="btn-tonal" data-act="wuMerge" data-a="${esc(a.id)}" data-b="${esc(b.id)}">Zusammenfassen</button></div></div>`).join("")}`:"");
  return `<div class="narrow wu-seite">
    <div class="wu-kopf"><p>Was fehlt, was nervt, was ist gut? Alle sehen alle Einträge – mit Namen. Gibt es deinen Wunsch schon, sag einfach „Ich auch“.</p><button class="btn-filled" data-act="wuNeu">${icon("add")}Eintragen</button></div>
    ${doppelt}${typeof searchBar==="function"?searchBar("Wunsch, Fehler, Name"):""}${chips}
    <div id="res">${wuKarten()}</div></div>`; }
function wuKarte(w){ const st=w.status||"neu", ich=(w.stimmen||[]).some(wuIch)||wuIch(w.von), Z=w.zusammen||[];
  return `<div class="wu-k" role="button" tabindex="0" data-act="wuAuf" data-id="${esc(w.id)}">
    <div class="wu-kk"><span class="wu-art ${esc(w.art||"wunsch")}">${esc((WU_ART.find(x=>x[0]===w.art)||WU_ART[0])[1])}</span><b>${esc(w.titel||"Ohne Titel")}</b>${pill(WU_ST_PILL[st]||"open",(WU_ST.find(x=>x[0]===st)||WU_ST[0])[1])}</div>
    ${w.text?`<p class="wu-tx">${esc(w.text)}</p>`:""}
    ${(w.bilder||[]).length?`<div class="wu-mini">${w.bilder.slice(0,4).map(u=>`<img src="${esc(u)}" alt="">`).join("")}</div>`:""}
    ${w.antwort?`<p class="wu-ant"><em>Antwort${w.statusVon?` von ${esc(wuName(w.statusVon))}`:""}:</em> ${esc(w.antwort)}</p>`:""}
    <div class="wu-f"><span class="wu-von">${esc(wuName(w.von))} · ${esc(new Date(w.created||Date.now()).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit",year:"2-digit"}))} · ${esc((WU_APPS.find(x=>x[0]===w.app)||WU_APPS[4])[1])}${Z.length?` · mit ${Z.length} weiteren zusammengefasst`:""}</span>
      <button class="wu-plus${ich?" an":""}" data-act="wuStimme" data-id="${esc(w.id)}" ${wuIch(w.von)?"disabled":""} aria-pressed="${ich}" title="${wuIch(w.von)?"Dein Eintrag":"Ich auch"}">Ich auch<b>${wuStimmen(w)}</b></button></div></div>`; }

/* ---- Fenster: neu / ansehen ---- */
function wuNeuDialog(w){ WU_E={id:w?w.id:null,art:w?w.art||"wunsch":"wunsch",app:w?w.app||"alle":wuApp(),bilder:[...(w&&w.bilder||[])]};
  dialog(w?"Eintrag bearbeiten":"Wunsch oder Feedback",`<div class="fg1">
    <div class="vg-drw"><span>Art</span>${seg("wuArt",WU_E.art,WU_ART)}</div>
    <div class="lbl" style="margin:10px 4px 6px">Betrifft</div><div class="chips wu-appw">${WU_APPS.map(([k,t])=>`<button type="button" class="chip" data-act="wuApp" data-v="${k}" aria-pressed="${WU_E.app===k}">${t}</button>`).join("")}</div>
    ${tf("wuT","Kurz in einem Satz",w?w.titel:"",{form:true,ph:"z. B. Fotos direkt aus der Galerie hochladen"})}
    ${ta("wuX","Genauer (optional)",w?w.text:"",{form:true,ph:"Was genau, wo in der App, warum wäre es hilfreich?"})}
    <div id="wuBilder"></div>
    <div id="wuAehnl"></div></div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="wuOk">${w?"Speichern":"Eintragen"}</button>`); wuBilderZeigen(); }
/* Screenshots anhängen (04.11.2026): bis zu 4 Bilder, verkleinert im Eintrag gespeichert; am PC auch mit Strg+V einfügen */
const WU_MAX_B=4;
function wuBilderZeigen(){ const z=document.getElementById("wuBilder"); if(!z||!WU_E) return; const B=WU_E.bilder||[];
  z.innerHTML=`<div class="wu-b-kopf"><span>Screenshots${B.length?` · ${B.length} von ${WU_MAX_B}`:""}</span></div>
    <div class="wu-bilder">${B.map((u,i)=>`<span class="wu-b"><img src="${esc(u)}" alt="Screenshot ${i+1}"><button type="button" data-act="wuBildWeg" data-i="${i}" aria-label="Screenshot entfernen">${icon("close")}</button></span>`).join("")}
      ${B.length<WU_MAX_B?`<button type="button" class="wu-b-plus" data-act="wuBildNeu">${icon("cam")}<span>${B.length?"Weiteres":"Screenshot anhängen"}</span></button>`:""}</div>
    ${B.length||!matchMedia("(hover:hover) and (pointer:fine)").matches?"":`<p class="hint" style="margin:6px 4px 0">Am PC geht auch: Screenshot machen und hier mit Strg+V einfügen.</p>`}`; }
const wuBildKlein=f=>typeof kiBild==="function"?kiBild(f,1400):new Promise((ok,no)=>{ const r=new FileReader(); r.onload=()=>ok(r.result); r.onerror=no; r.readAsDataURL(f); });
async function wuBilderDazu(F){ if(!WU_E) return; WU_E.bilder=WU_E.bilder||[]; let zuviel=false;
  for(const f of F){ if(!/^image\//.test(f.type||"")) continue; if(WU_E.bilder.length>=WU_MAX_B){ zuviel=true; break; } try{ WU_E.bilder.push(await wuBildKlein(f)); }catch(e){ toast("Bild konnte nicht gelesen werden"); } }
  if(zuviel) toast(`Höchstens ${WU_MAX_B} Screenshots je Eintrag`); wuBilderZeigen(); }
function wuBildWaehlen(){ const i=document.createElement("input"); i.type="file"; i.accept="image/*"; i.multiple=true; i.style.display="none"; document.body.appendChild(i);
  i.onchange=()=>{ const F=[...(i.files||[])]; i.remove(); wuBilderDazu(F); }; i.click(); }
document.addEventListener("paste",e=>{ if(!WU_E||WU_E.status||!document.getElementById("wuBilder")) return; const F=[...((e.clipboardData||{}).files||[])].filter(f=>/^image\//.test(f.type||""));
  if(F.length){ e.preventDefault(); wuBilderDazu(F); } });
function wuBildGross(w,i){ const u=(w.bilder||[])[i]; if(!u) return; const v=document.createElement("div"); v.className="wu-gross"; v.innerHTML=`<img src="${esc(u)}" alt=""><button type="button" aria-label="Schließen">${icon("close")}</button>`;
  v.addEventListener("click",()=>v.remove()); document.body.appendChild(v); }
function wuAehnlichZeigen(){ const z=document.getElementById("wuAehnl"); if(!z||!WU_E) return; const F=formVals(), t=`${F.wuT||""} ${F.wuT||""} ${F.wuX||""}`;
  if(String(F.wuT||"").trim().length<4){ z.innerHTML=""; return; }
  const L=wuAlle().filter(w=>w.id!==WU_E.id).map(w=>[w,wuAehnlich(t,wuTxt(w))]).filter(x=>x[1]>=.34).sort((a,b)=>b[1]-a[1]).slice(0,3);
  z.innerHTML=L.length?`<div class="wu-ae"><b>Gibt es vielleicht schon:</b>${L.map(([w])=>`<div class="wu-ae-z"><span>${esc(w.titel)}<small>${esc(wuName(w.von))} · ${wuStimmen(w)} ${wuStimmen(w)===1?"Stimme":"Stimmen"}</small></span>${wuIch(w.von)||(w.stimmen||[]).some(wuIch)?`<em>schon dabei</em>`:`<button type="button" class="btn-tonal" data-act="wuStimmeDlg" data-id="${esc(w.id)}">Ich auch</button>`}</div>`).join("")}<small>Dann reicht „Ich auch“ – ein neuer Eintrag ist nicht nötig.</small></div>`:""; }
function wuAnsehen(w){ const dev=wuDev(), st=w.status||"neu", S=w.stimmen||[], Z=w.zusammen||[]; WU_E={id:w.id,status:st};
  const andere=wuAlle().filter(x=>x.id!==w.id);
  dialog(w.titel||"Eintrag",`<div class="wu-dlg">
    <p class="wu-meta">${esc((WU_ART.find(x=>x[0]===w.art)||WU_ART[0])[1])} · ${esc((WU_APPS.find(x=>x[0]===w.app)||WU_APPS[4])[1])} · von ${esc(wuName(w.von))}, ${esc(new Date(w.created||Date.now()).toLocaleDateString("de-DE"))}</p>
    ${w.text?`<p class="wu-tx voll">${esc(w.text)}</p>`:""}
    ${(w.bilder||[]).length?`<div class="wu-bilder ansicht">${w.bilder.map((u,i)=>`<button type="button" class="wu-b" data-act="wuBildAuf" data-id="${esc(w.id)}" data-i="${i}"><img src="${esc(u)}" alt="Screenshot ${i+1}"></button>`).join("")}</div>`:""}
    ${Z.length?`<div class="sec-lbl">Zusammengefasst</div>${Z.map(z=>`<div class="wu-zs"><b>${esc(z.titel)}</b>${z.text?`<span>${esc(z.text)}</span>`:""}<small>${esc(wuName(z.von))}</small></div>`).join("")}`:""}
    <div class="sec-lbl">Dafür · ${wuStimmen(w)}</div><p class="wu-namen">${esc([wuName(w.von),...S.map(wuName)].join(", "))}</p>
    ${dev?`<div class="sec-lbl">Entwickler</div><div class="lbl" style="margin:0 4px 6px">Status</div><div class="chips wu-stw">${WU_ST.map(([k,t])=>`<button type="button" class="chip" data-act="wuSt" data-v="${k}" aria-pressed="${st===k}">${t}</button>`).join("")}</div>
      ${ta("wuAnt","Antwort an alle (optional)",w.antwort||"",{form:true,ph:"z. B. Kommt mit Version 1.1"})}
      ${andere.length?sf("wuIn","Zusammenfassen mit …","",[["","– nicht zusammenfassen –"],...andere.map(x=>[x.id,`${x.titel} (${wuName(x.von)})`])],{form:true}):""}`
      :w.antwort?`<p class="wu-ant"><em>Antwort:</em> ${esc(w.antwort)}</p>`:""}</div>`,
    `${dev||wuIch(w.von)?`<button class="btn-text danger" data-act="wuDel" data-id="${esc(w.id)}">Löschen</button>`:""}${wuIch(w.von)&&!dev?`<button class="btn-text" data-act="wuEdit" data-id="${esc(w.id)}">Bearbeiten</button>`:""}<span style="flex:1"></span><button class="btn-text" data-act="cancel">${dev?"Abbrechen":"Schließen"}</button>${dev?`<button class="btn-text" data-act="wuDevOk" data-id="${esc(w.id)}">Speichern</button>`:""}`); }
/* zusammenfassen: der jüngere geht im älteren auf */
function wuMerge(a,b){ if(!a||!b||a.id===b.id) return; const [alt,jung]=(a.created||0)<=(b.created||0)?[a,b]:[b,a];
  alt.zusammen=[...(alt.zusammen||[]),{id:jung.id,titel:jung.titel,text:jung.text||"",von:jung.von,at:jung.created},...(jung.zusammen||[])];
  const S=[...(alt.stimmen||[])]; [jung.von,...(jung.stimmen||[])].forEach(x=>{ if(x&&x.mail&&!S.some(y=>String(y.mail).toLowerCase()===String(x.mail).toLowerCase())&&String((alt.von||{}).mail).toLowerCase()!==String(x.mail).toLowerCase()) S.push({mail:x.mail,name:x.name,at:Date.now()}); });
  alt.stimmen=S; if((jung.bilder||[]).length) alt.bilder=[...(alt.bilder||[]),...jung.bilder].slice(0,8); jung.inId=alt.id; saveRec("wuensche",alt); saveRec("wuensche",jung); toast(`Zusammengefasst in „${alt.titel}“`); }
function wuSpeichern(){ const F=formVals(); if(!String(F.wuT||"").trim()){ toast("Bitte kurz beschreiben, worum es geht"); return; }
  const neu=!WU_E.id, w=neu?{id:uid(),von:who(),stimmen:[],status:"neu"}:DB.wuensche.get(WU_E.id); if(!w) return;
  Object.assign(w,{art:WU_E.art,app:WU_E.app,titel:String(F.wuT).trim(),text:String(F.wuX||"").trim()}); if((WU_E.bilder||[]).length) w.bilder=WU_E.bilder; else delete w.bilder; saveRec("wuensche",w,neu); closeOverlays(); render(); toast(neu?"Danke – eingetragen":"Gespeichert"); }
function wuStimme(w){ if(!w||wuIch(w.von)) return; const S=w.stimmen||[], i=S.findIndex(wuIch); if(i>=0) S.splice(i,1); else S.push({mail:ME.mail,name:ME.name||"",at:Date.now()}); w.stimmen=S; saveRec("wuensche",w); }

/* Einstieg: Einstellungen (alle) und Entwickler-Bereich (mit Zahl der neuen) */
function wuZeile(){ if(!DB.wuensche) return ""; const n=wuAlle().filter(w=>!["fertig","nein"].includes(w.status||"neu")).length;
  return `<div class="li" role="button" tabindex="0" data-act="wunschBlatt"><span class="av">${icon("bulb")}</span><span class="lt"><span class="h">Wünsche und Feedback</span><span class="s">${n?`${n} offen – `:""}Ideen, Fehler und Lob für die Apps – sehen alle</span></span>${icon("chev")}</div>`; }
function wuEntwZeile(){ if(!DB.wuensche) return ""; const L=wuAlle(), neu=L.filter(w=>(w.status||"neu")==="neu").length, d=wuDoppelte().length;
  return `<div class="li" role="button" tabindex="0" data-act="nav:wuensche"><span class="av">${icon("bulb")}</span><span class="lt"><span class="h">Wünsche verwalten</span><span class="s">${[`${neu} neu`,d&&`${d} vielleicht doppelt`,`${L.length} insgesamt`].filter(Boolean).join(" · ")}</span></span>${icon("chev")}</div>`; }

document.addEventListener("input",e=>{ const f=e.target&&e.target.dataset&&e.target.dataset.f; if((f==="wuT"||f==="wuX")&&WU_E&&!WU_E.status) wuAehnlichZeigen(); });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="wu"]'); if(!b) return; const a=b.dataset.act; if(!/^wu[A-Z]/.test(a)) return; e.stopImmediatePropagation(); e.preventDefault();
  const w=b.dataset.id&&DB.wuensche&&DB.wuensche.get(b.dataset.id), seg1=()=>{ b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); if(typeof segInd==="function") segInd(); };
  if(a==="wuF"){ META.wuF=b.dataset.v; metaSave(); render(); }
  else if(a==="wuNeu") wuNeuDialog(null);
  else if(a==="wuEdit"&&w) wuNeuDialog(w);
  else if(a==="wuArt"){ WU_E.art=b.dataset.v; seg1(); }
  else if(a==="wuApp"){ WU_E.app=b.dataset.v; seg1(); }
  else if(a==="wuOk") wuSpeichern();
  else if(a==="wuBildNeu") wuBildWaehlen();
  else if(a==="wuBildWeg"){ if(WU_E&&WU_E.bilder){ WU_E.bilder.splice(+b.dataset.i,1); wuBilderZeigen(); } }
  else if(a==="wuBildAuf"&&w) wuBildGross(w,+b.dataset.i);
  else if(a==="wuStimme"&&w){ wuStimme(w); render(); }
  else if(a==="wuStimmeDlg"&&w){ wuStimme(w); closeOverlays(); render(); toast(`„Ich auch“ bei „${w.titel}“`); }
  else if(a==="wuAuf"&&w) wuAnsehen(w);
  else if(a==="wuSt"){ WU_E.status=b.dataset.v; seg1(); }
  else if(a==="wuDevOk"&&w){ const F=formVals(); if(WU_E.status!==(w.status||"neu")||String(F.wuAnt||"")!==String(w.antwort||"")){ w.status=WU_E.status; w.antwort=String(F.wuAnt||"").trim(); w.statusAm=Date.now(); w.statusVon=who(); }
    saveRec("wuensche",w); if(F.wuIn){ const x=DB.wuensche.get(F.wuIn); if(x) wuMerge(w,x); } closeOverlays(); render(); if(!F.wuIn) toast("Gespeichert"); }
  else if(a==="wuDel"&&w){ w.deleted=true; saveRec("wuensche",w); closeOverlays(); render(); toast("Gelöscht","Rückgängig",()=>{ delete w.deleted; saveRec("wuensche",w); render(); }); }
  else if(a==="wuKi") wuKiSuchen();
  else if(a==="wuMerge"){ wuMerge(DB.wuensche.get(b.dataset.a),DB.wuensche.get(b.dataset.b)); render(); }
  else if(a==="wuNichtDp"){ const x=DB.wuensche.get(b.dataset.a); if(x){ x.nichtDoppelt=[...(x.nichtDoppelt||[]),b.dataset.b]; saveRec("wuensche",x); render(); } }
},true);
/* ===== Wünsche und Feedback als Blatt (iPhone, Max 17.12.2026) =====
   Oben drei Kacheln Idee · Fehler · Lob → zweites Blatt zum Schreiben. Darunter „Am meisten gewünscht“ mit Daumen hoch/runter rechts
   (hoch = bisherige „Ich auch“-Stimmen, runter = gegen:[{mail,name,at}]), „Dank euch umgesetzt“ und „Alle Einträge“ (bisherige Seite).
   Nach dem Absenden ein grüner Daumen: „Danke! Dein Eintrag wurde an die Entwickler weitergegeben.“ Lob zählt nicht in „gewünscht“. */
const WU_UP="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z";
const WU_DOWN="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z";
const WU_HERZ="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";
const WU_KACHEL={wunsch:["Idee","bulb","#F2B705","Neue Idee","Was wünschst du dir?","z. B. Fotos direkt aus der Galerie hochladen","Warum wäre das praktisch? Wo in der App?"],
  fehler:["Fehler","labFehler","#E53935","Fehler melden","Was hakt?","z. B. Speichern hängt beim Prüfprotokoll","Was hast du gemacht, was ist passiert?"],
  lob:["Lob","wuHerz","#EC407A","Lob","Was gefällt dir?","z. B. Die neue Kundenseite ist richtig gut","Was genau, und warum?"]};
if(typeof IC!=="undefined"){ IC.wuUp=IC.wuUp||WU_UP; IC.wuDown=IC.wuDown||WU_DOWN; IC.wuHerz=IC.wuHerz||WU_HERZ;
  IC.labFehler=IC.labFehler||"M20 8h-2.81a5.985 5.985 0 0 0-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5s-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8zm-6 8h-4v-2h4v2zm0-4h-4v-2h4v2z"; }
const wuBlattGeht=()=>typeof einIos==="function"&&einIos()&&typeof IOS_BLATT!=="undefined"&&IOS_BLATT&&typeof blatt2Auf==="function";
const wuGegen=w=>(w.gegen||[]).length;
const wuMein=w=>wuIch(w.von)?"eigen":(w.stimmen||[]).some(wuIch)?"up":(w.gegen||[]).some(wuIch)?"down":"";
function wuDaumen(w){ const m=wuMein(w), eigen=m==="eigen";
  return `<span class="wub-st${eigen?" eigen":""}"><button type="button" class="wub-up${m==="up"||eigen?" an":""}" data-act="wubUp" data-id="${esc(w.id)}" aria-label="Daumen hoch"${eigen?" disabled":""}>${icon("wuUp")}<b>${wuStimmen(w)}</b></button><i></i><button type="button" class="wub-down${m==="down"?" an":""}" data-act="wubDown" data-id="${esc(w.id)}" aria-label="Daumen runter"${eigen?" disabled":""}>${icon("wuDown")}${wuGegen(w)?`<b>${wuGegen(w)}</b>`:""}</button></span>`; }
function wuBlattInhalt(){ const L=wuAlle(), offen=L.filter(w=>w.art!=="lob"&&!["fertig","nein"].includes(w.status||"neu")).sort((a,b)=>(wuStimmen(b)-wuGegen(b))-(wuStimmen(a)-wuGegen(a))||(b.created||0)-(a.created||0));
  const fertig=L.filter(w=>(w.status||"neu")==="fertig").sort((a,b)=>(b.statusAm||0)-(a.statusAm||0)).slice(0,3), ST={geplant:"Geplant",arbeit:"In Arbeit"};
  const kachel=a=>{ const K=WU_KACHEL[a]; return `<button type="button" class="wub-k" data-act="wubNeu" data-art="${a}" style="--wf:${K[2]}"><span>${icon(K[1])}</span><b>${K[0]}</b></button>`; };
  return `<p class="wub-frage">Was möchtest du loswerden?</p><div class="wub-kacheln">${kachel("wunsch")}${kachel("fehler")}${kachel("lob")}</div>
    ${offen.length?`<p class="sup ios-k">Am meisten gewünscht</p><div class="ios-grp wub-l">${offen.slice(0,6).map(w=>`<div class="wub-z"><button type="button" class="wub-t" data-act="wubAuf" data-id="${esc(w.id)}"><b>${esc(w.titel)}</b><small>${esc(wuName(w.von))}${ST[w.status]?` · <em>${ST[w.status]}</em>`:""}</small></button>${wuDaumen(w)}</div>`).join("")}</div>`:`<p class="sup ios-fuss wub-leer">Noch keine offenen Wünsche – trag den ersten ein.</p>`}
    ${fertig.length?`<p class="sup ios-k">Dank euch umgesetzt</p><div class="ios-grp wub-l">${fertig.map(w=>`<button type="button" class="wub-z wub-f" data-act="wubAuf" data-id="${esc(w.id)}"><span class="wub-ok">${icon("check")}</span><span class="wub-t"><b>${esc(w.titel)}</b><small>${w.art==="fehler"?"Gemeldet":"Wunsch"} von ${esc(wuName(w.von))} · umgesetzt</small></span></button>`).join("")}</div>`:""}
    <div class="ios-grp wub-alle"><button type="button" class="ios-r" data-act="wubAlle"><span>Alle Einträge</span><span class="ios-v">${L.length}${icon("chev")}</span></button></div>`; }
function wuBlatt(){ dialog("Wünsche und Feedback",`<div class="fg1 ios-form wub">${wuBlattInhalt()}</div>`,`<span style="flex:1"></span><button class="btn-text" data-act="cancel">Fertig</button>`,{blatt:true}); }
function wuBlattNeu(){ const w=document.querySelector("#dlg:not([hidden]) .wub"); if(w) w.innerHTML=wuBlattInhalt(); }
/* Schreib-Blatt über dem Hauptblatt */
function wuSchreiben(art){ const K=WU_KACHEL[art]; WU_E={id:null,art,app:wuApp(),bilder:[]};
  const app=()=>(WU_APPS.find(x=>x[0]===WU_E.app)||WU_APPS[4])[1];
  blatt2Auf(K[3],`<div class="wub-s" style="--wf:${K[2]}"><div class="wub-kopf"><span>${icon(K[1])}</span><b>${esc(K[4])}</b></div>
    <div class="ios-grp"><label class="wub-f1"><small>Kurz in einem Satz</small><input id="wubT" type="text" placeholder="${esc(K[5])}" autocomplete="off"></label>
      <label class="wub-f1"><small>Genauer (optional)</small><textarea id="wubX" rows="3" placeholder="${esc(K[6])}"></textarea></label></div>
    <div class="ios-grp"><button type="button" class="ios-r" id="wubApp"><span>Betrifft</span><span class="ios-v"><b>${esc(app())}</b> ⌃⌄</span></button></div>
    <div id="wubBilder"></div>
    <div class="ios-grp"><button type="button" class="ios-r wub-cam" id="wubCam">${icon("cam")}<span>Screenshot hinzufügen</span></button></div>
    <div id="wubAe"></div></div>`,"Absenden",()=>wuSchreibenSenden(art),()=>{ WU_E=null; });
  const b=document.querySelector(".blatt2"); if(!b) return; b.querySelector(".bl-ok")?.classList.add("wub-ok-k");
  b._ok=null;   /* erst prüfen, dann schließen */
  b.querySelector('[data-b2="ok"]').addEventListener("click",e=>{ e.stopPropagation(); wuSchreibenSenden(art); },true);
  b.querySelector("#wubApp").addEventListener("click",e=>{ const r=e.currentTarget.getBoundingClientRect(); iosMenu(r,WU_APPS.map(([k,t])=>({t,an:WU_E&&WU_E.app===k,fn:()=>{ WU_E.app=k; e.target.closest("#wubApp").querySelector(".ios-v b").textContent=t; }}))); });
  b.querySelector("#wubCam").addEventListener("click",()=>{ const i=document.createElement("input"); i.type="file"; i.accept="image/*"; i.multiple=true; i.style.display="none"; document.body.appendChild(i);
    i.onchange=async()=>{ const F=[...(i.files||[])]; i.remove(); for(const f of F){ if((WU_E.bilder||[]).length>=WU_MAX_B) break; try{ WU_E.bilder.push(await wuBildKlein(f)); }catch(x){} } wubBilder(); }; i.click(); });
  const ae=()=>{ const t=(b.querySelector("#wubT").value||"").trim(), z=b.querySelector("#wubAe"); if(t.length<4||art==="lob"){ z.innerHTML=""; return; }
    const L=wuAlle().filter(w=>w.art!=="lob").map(w=>[w,wuAehnlich(`${t} ${t} ${b.querySelector("#wubX").value}`,wuTxt(w))]).filter(x=>x[1]>=.34).sort((x,y)=>y[1]-x[1]).slice(0,2);
    z.innerHTML=L.length?`<p class="sup ios-k">Gibt es vielleicht schon</p><div class="ios-grp wub-l">${L.map(([w])=>`<div class="wub-z"><span class="wub-t"><b>${esc(w.titel)}</b><small>${esc(wuName(w.von))}</small></span>${wuDaumen(w)}</div>`).join("")}</div><p class="sup ios-fuss">Dann reicht ein Daumen hoch – ein neuer Eintrag ist nicht nötig.</p>`:""; };
  b.querySelector("#wubT").addEventListener("input",ae); b.querySelector("#wubX").addEventListener("input",ae);
  setTimeout(()=>{ try{ b.querySelector("#wubT").focus({preventScroll:true}); }catch(x){} },350); }
function wubBilder(){ const z=document.getElementById("wubBilder"); if(!z||!WU_E) return; const B=WU_E.bilder||[];
  z.innerHTML=B.length?`<div class="wub-bilder">${B.map((u,i)=>`<span class="wu-b"><img src="${esc(u)}" alt="Screenshot ${i+1}"><button type="button" data-wubweg="${i}" aria-label="Screenshot entfernen">${icon("close")}</button></span>`).join("")}</div>`:""; }
document.addEventListener("click",e=>{ const x=e.target.closest&&e.target.closest("[data-wubweg]"); if(!x||!WU_E) return; e.stopPropagation(); WU_E.bilder.splice(+x.dataset.wubweg,1); wubBilder(); },true);
function wuSchreibenSenden(art){ const b=document.querySelector(".blatt2"); if(!b||!WU_E) return; const t=(b.querySelector("#wubT").value||"").trim(), x=(b.querySelector("#wubX").value||"").trim();
  if(!t){ toast("Bitte kurz in einem Satz beschreiben"); b.querySelector("#wubT").focus(); return; }
  const w={id:uid(),von:who(),stimmen:[],status:"neu",art,app:WU_E.app,titel:t,text:x}; if((WU_E.bilder||[]).length) w.bilder=WU_E.bilder;
  saveRec("wuensche",w,true); WU_E=null; blatt2Zu(); wuBlattNeu();
  /* Danke-Moment: grüner Daumen */
  blatt2Auf("",`<div class="wub-danke"><span>${icon("wuUp")}</span><b>Danke!</b><p>Dein Eintrag wurde an die Entwickler weitergegeben. Sobald sich etwas tut, bekommst du eine Benachrichtigung.</p></div>`,"Fertig",null,null);
  const d=document.querySelector(".blatt2"); if(d){ d.classList.add("wub-d"); const ok=d.querySelector(".bl-ok"); if(ok) ok.style.visibility="hidden"; setTimeout(()=>{ if(document.querySelector(".blatt2.wub-d")) blatt2Zu(); },3200); } }
function wuDaumenSetzen(w,richtung){ if(!w||wuIch(w.von)) return; const raus=L=>(L||[]).filter(x=>!wuIch(x));
  const war=wuMein(w); w.stimmen=raus(w.stimmen); w.gegen=raus(w.gegen);
  if(war!==richtung){ const s={mail:ME.mail,name:ME.name||"",at:Date.now()}; if(richtung==="up") w.stimmen.push(s); else w.gegen.push(s); }
  saveRec("wuensche",w); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="wub"],[data-act="wunschBlatt"]'); if(!b) return; const a=b.dataset.act;
  if(!["wubUp","wubDown","wubNeu","wubAuf","wubAlle","wunschBlatt"].includes(a)) return; e.stopPropagation(); e.preventDefault();
  if(a==="wunschBlatt"){ if(wuBlattGeht()) wuBlatt(); else go({v:"wuensche"}); return; }
  if(a==="wubNeu"){ wuSchreiben(b.dataset.art); return; }
  if(a==="wubAlle"){ closeOverlays(); go({v:"wuensche"}); return; }
  const w=DB.wuensche&&DB.wuensche.get(b.dataset.id); if(!w) return;
  if(a==="wubAuf"){ closeOverlays(); setTimeout(()=>wuAnsehen(w),280); return; }
  wuDaumenSetzen(w,a==="wubUp"?"up":"down"); const z=b.closest(".wub-st"); if(z) z.outerHTML=wuDaumen(w); },true);
/* ===== „Was als Nächstes kommt“ (Fahrplan, Max 17.12.2026) – ersetzt „Wie weit sind die Apps?“ =====
   Pflegt sich selbst: alle Wünsche/Fehler mit Status „In Arbeit“ oder „Geplant“ (setzt der Entwickler in der Wunsch-Verwaltung). Umgesetzt → fällt raus. */
const wuFahrplan=()=>wuAlle().filter(w=>["arbeit","geplant"].includes(w.status)).sort((a,b)=>(a.status==="arbeit"?0:1)-(b.status==="arbeit"?0:1)||(wuStimmen(b)-wuGegen(b))-(wuStimmen(a)-wuGegen(a)));
function fahrplanZeile(){ if(!DB.wuensche) return ""; const L=wuFahrplan(); if(!L.length) return "";
  return `<div class="li" role="button" tabindex="0" data-act="fahrplanAuf"><span class="av">${icon("labVerlauf")}</span><span class="lt"><span class="h">Was als Nächstes kommt</span><span class="s">${L.length} ${L.length===1?"Punkt":"Punkte"} geplant oder in Arbeit</span></span>${icon("chev")}</div>`; }
function fahrplanAuf(){ const L=wuFahrplan(), F={arbeit:["In Arbeit","#F2B705"],geplant:["Geplant","#4285F4"]};
  dialog("Was als Nächstes kommt",`<div class="zl-w">${typeof zlHtml==="function"?zlHtml(L.map((w,i)=>({t:w.titel,s:`${F[w.status][0]} · ${w.art==="fehler"?"gemeldet":"gewünscht"} von ${wuName(w.von)}`,farbe:F[w.status][1],attr:`data-act="fahrplanZ" data-i="${i}"`}))):""}<p class="zl-fuss">Kommt aus euren Wünschen – was umgesetzt ist, steht danach unter „Neu in der App“.</p></div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Fertig</button>`,{blatt:true}); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="fahrplanAuf"],[data-act="fahrplanZ"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  if(b.dataset.act==="fahrplanAuf"){ fahrplanAuf(); return; }
  const w=wuFahrplan()[+b.dataset.i]; if(!w||typeof zlDetail!=="function") return; const F={arbeit:["In Arbeit","#F2B705"],geplant:["Geplant","#4285F4"]}[w.status];
  zlDetail(w.titel,`<p class="zl-st"><i style="background:${F[1]}"></i>${F[0]} · ${wuStimmen(w)} dafür</p>${w.text?`<p>${esc(w.text)}</p>`:""}${w.antwort?`<p><em>Antwort:</em> ${esc(w.antwort)}</p>`:""}<p class="zl-meta">${w.art==="fehler"?"Gemeldet":"Gewünscht"} von ${esc(wuName(w.von))}</p>`,fahrplanAuf); },true);
