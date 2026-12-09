/* ===== Verteiler mit Elio aufnehmen (Max 09.12.2026) =====
   Geführter Ablauf wie mit einem Kollegen: 1 Fotos Reihe für Reihe · 2 Lücken klären · 3 Kunde · 4 Zusammenfassung und Anlegen.
   Die App führt durch die Schritte, die KI liest Fotos und versteht freie Korrekturen („tausch die Zählerreihe nach oben“).
   KI: der Claude-Key aus Elio (Testmodus), sonst die Firmen-KI (ki.js). Angelegt wird wie im Verteiler-Assistenten: echter Rahmen, Geräte mit Artikelnummer aus Material/Katalog. */
let VE=null;
const veKey=()=>{ try{ return localStorage.getItem("elio_claude_key")||""; }catch(e){ return ""; } };
const veModell=()=>{ try{ let m=localStorage.getItem("elio_claude_model"); if(!m||m==="claude-sonnet-4-5") m="claude-sonnet-5-5"; return m; }catch(e){ return "claude-sonnet-5-5"; } };
const veKiDa=()=>!!veKey()||(typeof kiAn==="function"&&kiAn());
const VE_SCHRITTE=["Fotos","Prüfen","Kunde","Anlegen"];

const VE_SYSTEM=`Du hilfst einem Elektriker von Elektro Irrgang, einen bestehenden Verteiler genau so in der App zu konfigurieren, wie er tatsächlich gebaut ist.
Du bekommst den bisherigen Entwurf als JSON und eine neue Information: ein Foto und/oder eine Anweisung. Gib den vollständigen, aktualisierten Entwurf zurück – nur JSON:
{"rahmen":{"art":"uv|hv|gw","montage":"up|ap|hw","reihen":3,"hersteller_geraete":"Hager|Schneider Electric|ABB|Siemens|Eaton|Doepke|…","schrank":"z. B. Hager volta VU36NC – nur wenn erkennbar","name":"z. B. UV KG","netz":"z. B. TN-C-S | 230/400 V – nur wenn erkennbar"},
 "zaehler":{"hh":0,"allg":0,"wp":0,"wb":0,"pv":0,"gew":0,"res":0},
 "reihen":[[ {"t":"rcd","in":40,"idn":30,"typ":"A","pole":4},
             {"t":"ls","char":"B","in":16,"pole":1,"bez":"Küche"},
             {"t":"rcbo","char":"B","in":16,"idn":30,"typ":"A","bez":"Bad"},
             {"t":"kl","farbe":"n|pe"},
             {"t":"ge","geraet":"hauptschalter|uess|schuetz|stromstoss|treppenlicht|klingeltrafo|neozed|zeitschaltuhr|netzteil|sonstiges","bez":"","pole":3},
             {"t":"leer"} ]],
 "kunde_laut_foto":"","adresse_laut_foto":"",
 "antwort":"1–2 kurze Sätze an den Elektriker (du-Form): was du erkannt oder geändert hast, was unsicher ist"}
Regeln:
- art: uv = Unterverteiler/Kleinverteiler; hv = Zählerschrank (sobald Zähler/Zählerplätze drin sind – Zähler sind KEINE Reihengeräte, sondern gehören in "zaehler": hh Haushalt, allg Allgemein, wp Wärmepumpe, wb Wallbox, pv PV, gew Gewerbe, res Reserve); gw = Gewerbe-/Standverteiler.
- reihen im Rahmen = Anzahl Hutschienen. reihen-Liste = Hutschienen von oben nach unten, Geräte links nach rechts, nur Reiheneinbaugeräte.
- Reserve-Automat: t=ls mit bez "Reserve". Freier Platz/Blindabdeckung: t=leer. Reihenklemmen N/PE: t=kl.
- bez nur, wenn lesbar oder gesagt – sonst "". "unsicher":true, wenn Werte oder Bezeichnung nicht sicher lesbar sind.
- Nichts erfinden. Was die neue Information nicht betrifft, bleibt unverändert.
- Legende/Beschriftungsliste: Bezeichnungen den Geräten in Reihenfolge zuordnen (über Kennzeichen wie F1, F2 …, sonst der Reihe nach); Kunde, Adresse, Verteilername übernehmen, wenn sie draufstehen.
- Anweisungen („tausch Reihe 2 und 3“, „Platz 4 ist die Garage“, „das ist Schneider“, „Aufputz“) setzt du direkt um.`;

async function veKi(text,bilder){
  if(veKey()){ const content=[]; (bilder||[]).forEach(u=>{ const m=/^data:(.*?);base64,(.*)$/.exec(String(u||"")); if(m) content.push({type:"image",source:{type:"base64",media_type:m[1],data:m[2]}}); });
    content.push({type:"text",text});
    /* Handy im Mobilnetz: einzelne Abbrüche kommen vor (09.12.2026 „Keine Verbindung zur KI“ bei Max) – bis zu 3 Versuche, dann mit der echten Fehlermeldung */
    const body=JSON.stringify({model:veModell(),max_tokens:8000,system:VE_SYSTEM,messages:[{role:"user",content}]}); let r, fehler="";
    for(let v=0;v<3&&!r;v++){ if(v) await new Promise(ok=>setTimeout(ok,1500*v));
      const ab=new AbortController(), uhr=setTimeout(()=>ab.abort(),120000);
      try{ r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",signal:ab.signal,headers:{"content-type":"application/json","x-api-key":veKey(),"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body}); }
      catch(e){ fehler=e&&e.name==="AbortError"?"Zeitüberschreitung":String(e&&e.message||e); }
      finally{ clearTimeout(uhr); }
      if(r&&(r.status===529||r.status>=500)&&v<2){ r=null; fehler="Server ausgelastet"; } }
    if(!r) throw new Error("Keine Verbindung zur KI ("+(navigator.onLine===false?"offline":fehler||"unbekannt")+")");
    if(!r.ok){ let t=""; try{ t=((await r.json()).error||{}).message||""; }catch(e){} throw new Error("KI meldet Fehler "+r.status+(t?": "+t.slice(0,120):"")); }
    const j=await r.json(), out=(j.content||[]).filter(b=>b.type==="text").map(b=>b.text).join(""), m=out.match(/\{[\s\S]*\}/);
    if(!m) throw new Error("Die KI hat keine verwertbare Antwort geliefert"); return JSON.parse(m[0]); }
  return kiFrage({system:VE_SYSTEM,text,bilder:bilder||[],json:true,maxTokens:4000}); }

/* ---- Entwurf → echte Geräte wie in der Werkstatt (Max 09.12.2026: „1:1 so, als wenn wir es konfigurieren“) ----
   Automaten: Artikelnummer wie im Automaten-Wähler (kfLsMat), RCD/FI-LS/Sondergeräte aus der Materialliste, sonst aus dem Gerätekatalog. */
const veHerst=d=>{ const h=String(((d.rahmen||{}).hersteller_geraete)||"Hager"); return /schneider/i.test(h)?"Schneider Electric":/hager/i.test(h)?"Hager":h; };
const veHerstGleich=(a,b)=>String(a||"").toLowerCase().split(" ")[0]===String(b||"").toLowerCase().split(" ")[0];
const VE_GE_RE={hauptschalter:/hauptschalter|lasttrenn/i,uess:/überspannung|üss|ableiter|spd/i,schuetz:/schütz/i,stromstoss:/stromstoß|fernschalter/i,treppenlicht:/treppenlicht/i,klingeltrafo:/klingel|trafo/i,neozed:/neozed|d0[1-3]|sls/i,zeitschaltuhr:/zeitschalt|schaltuhr/i,netzteil:/netzteil|stromversorgung/i};
function veTeil(g,d){ const H=veHerst(d), M=awGeraete(), T=m=>matTech(m)||{};
  const besteMat=(f,ber)=>{ const A=M.filter(m=>f(T(m),m)); return A.find(m=>veHerstGleich(m.hersteller,H))||A[0]||null; };
  if(g.t==="leer") return {art:"res",bez:"",te:1};
  if(g.t==="kl") return {art:"kl",farbe:g.farbe==="pe"?"pe":"n",bez:g.farbe==="pe"?"PE 14-S":"N 14-S",schutz:"",pole:1,te:1};
  if(g.t==="ls"){ const ch=String(g.char||"B").toUpperCase()==="C"?"C":"B", amp=+g.in||16, pol=+g.pole===3?3:1;
    /* genau wie „Automat“ in der Werkstatt (kfLsRein): Serie wie zuletzt gewählt, sonst die erste des Herstellers */
    if(KF_SER[H]){ const m0=(typeof META!=="undefined"&&META.kfLs)||{}, ser=m0.h===H&&KF_SER[H].some(x=>x[0]===m0.ser)?m0.ser:KF_SER[H][0][0];
      return {art:"sk",bez:g.bez||"?",schutz:`${ch}${amp}`,pole:pol,te:pol,mat:kfLsMat({h:H,ser,ch,amp,pol})}; }
    const m=besteMat(t=>t.art==="ls"&&+t.in===amp&&String(t.char||"B").toUpperCase()===ch&&(+t.pole||1)===pol); return m?{...kfMatTeil(m),bez:g.bez||"?"}:{art:"sk",bez:g.bez||"?",schutz:`${ch}${amp}`,pole:pol,te:pol,_ohne:true}; }
  if(g.t==="rcd"){ const m=besteMat(t=>t.art==="rcd"&&+t.in===(+g.in||40)&&+t.idn===(+g.idn||30)&&String(t.typ||"A").toUpperCase()===String(g.typ||"A").toUpperCase()&&(!g.pole||+t.pole===+g.pole))
      ||besteMat(t=>t.art==="rcd"&&+t.in===(+g.in||40)&&+t.idn===(+g.idn||30));
    return m?kfMatTeil(m):{art:"rcd",bez:"Fehlerstromschutzschalter",schutz:`${g.in||40} A / ${g.idn||30} mA Typ ${g.typ||"A"}`,pole:1,te:+g.pole===2?2:4,_ohne:true}; }
  if(g.t==="rcbo"){ const m=besteMat(t=>t.art==="rcbo"&&+t.in===(+g.in||16)&&String(t.char||"B").toUpperCase()===String(g.char||"B").toUpperCase());
    return m?{...kfMatTeil(m),bez:g.bez||"?"}:{art:"sk",bez:g.bez||"?",schutz:`${g.char||"B"}${g.in||16} FI/LS ${g.idn||30} mA Typ ${g.typ||"A"}`,pole:1,te:2,_ohne:true}; }
  /* Sondergerät: Materialliste, dann Gerätekatalog */
  const re=VE_GE_RE[g.geraet]||null;
  if(re){ const m=besteMat((t,m)=>t.art==="ge"&&re.test([t.name,m.name].join(" "))&&(!g.pole||!t.pole||+t.pole===+g.pole))||besteMat((t,m)=>t.art==="ge"&&re.test([t.name,m.name].join(" ")));
    if(m) return {...kfMatTeil(m),...(g.bez?{bez:g.bez}:{})};
    const a=typeof GK_INDEX!=="undefined"&&(GK_INDEX.find(a=>!a.isExampleAssembly&&re.test([a.model,a.category].join(" "))&&veHerstGleich(a.manufacturer,H))||GK_INDEX.find(a=>!a.isExampleAssembly&&re.test([a.model,a.category].join(" "))));
    if(a){ const T2=gkTechnik(a), te=Math.max(1,Math.round(a.dimension.width/kfPitch({teMm:18}))); return {art:T2.art,bez:g.bez||a.model,schutz:T2.schutz,pole:T2.pole,te,...(a.article&&kfAsset(a.article)?{mat:a.article}:{gk:a.id})}; } }
  return {art:"ge",bez:g.bez||({hauptschalter:"Hauptschalter",uess:"Überspannungsschutz",schuetz:"Schütz",stromstoss:"Stromstoßschalter",treppenlicht:"Treppenlichtautomat",klingeltrafo:"Klingeltrafo",neozed:"NEOZED",zeitschaltuhr:"Zeitschaltuhr",netzteil:"Netzteil"}[g.geraet]||"Gerät"),schutz:"",pole:1,te:+g.pole||1,kb:"K",_ohne:true}; }
function veEintraege(d){ const E=[]; (d.reihen||[]).forEach((R,ri)=>R.forEach((g,j)=>{ const t=veTeil(g,d); t.id=uid(); if(ri&&!j) t.umbruch=true; E.push(t); })); return E; }
/* Rahmen wie im Verteiler-Assistenten (awNeuAnlegen): Art, Montage, Reihen, Geräte-Hersteller, Bestand, Zählerschrank aus den Zählerplätzen */
function veRahmen(d){ const r=d.rahmen||{}, art=["hv","gw"].includes(r.art)?r.art:"uv", montage=["ap","hw"].includes(r.montage)?r.montage:"up", H=veHerst(d);
  const x={art,montage,teReihe:12,gerHerst:H,...((art==="uv"||art==="gw")?{bst:{bestand:true}}:{})};
  if(art==="hv"){ const b={...zsBedarfStd(),hh:0}; Object.entries(d.zaehler||{}).forEach(([k,v])=>{ if(k in b) b[k]=Math.max(0,Math.min(18,+v||0)); }); if(zsBedarfZp(b)<1) b.hh=1;
    const zs=zsAusBedarf(b,null); zs.hersteller=/hager/i.test(H)?"hager":zs.hersteller; Object.assign(x,{zs:Object.assign(zsAbgleich(zs),{bestand:true}),reihen:+zs.hoehe?zsReihenSumme(zs,0):Math.max(1,(d.reihen||[]).length)}); }
  else { const n=Math.max(+r.reihen||0,(d.reihen||[]).length,1); x.reihen=n; if(art==="uv"&&(n>5||r.schrank&&!/volta/i.test(r.schrank))) x.typFrei=true; }
  return x; }
const veOffen=g=>(g.t==="ls"||g.t==="rcbo")&&!g.weiss&&(!String(g.bez||"").trim()||g.unsicher);
const veZahl=d=>{ const A=(d.reihen||[]).flat(); return {reihen:(d.reihen||[]).length,fi:A.filter(g=>g.t==="rcd").length,sk:A.filter(g=>g.t==="ls"||g.t==="rcbo").length,res:A.filter(g=>g.t==="leer"||String(g.bez||"").toLowerCase()==="reserve").length,offen:A.filter(veOffen).length,zp:Object.values(d.zaehler||{}).reduce((a,v)=>a+(+v||0),0)}; };
const veRahmenText=d=>{ const x=veRahmen(d), z=veZahl(d); return [x.art==="hv"?`Zählerschrank mit ${z.zp||1} Zählerplatz${(z.zp||1)>1?"en":""}`:x.art==="gw"?"Gewerbe-/Standverteiler":x.typFrei?"Kleinverteiler (freie Größe)":`Hager volta ${x.reihen}-reihig`,{up:"Unterputz",ap:"Aufputz",hw:"Hohlwand"}[x.montage],`Geräte ${awHerstKurz?awHerstKurz(x.gerHerst):x.gerHerst}`].filter(Boolean).join(" · "); };

/* ---- Start ---- */
function veStart(kid,ort){ if(!veKiDa()){ toast("Elio braucht die KI – Claude-Key in Elio hinterlegen oder Firmen-KI einrichten"); return; }
  if(typeof AW!=="undefined") AW=null; const dl=$("#dlg"); if(dl) dl.classList.remove("aw"); closeOverlays();
  const k=kid&&kundeOf(kid);
  VE={schritt:1,d:{reihen:[]},kid:k?k.id:"",ort:ort||"",verlauf:[],busy:false,warte:null,neuK:null,fertig:null};
  veElio(`Alles klar, wir nehmen den Verteiler zusammen auf${k?` – bei **${k.name}**`:""}. Mach zuerst ein Foto von der **obersten Reihe**: möglichst gerade, Beschriftung lesbar. Du kannst auch die Legende zuerst fotografieren.`,
    {chips:[["foto","Reihe fotografieren",1],["legende","Legende fotografieren"]]});
  go({v:"vtelio"}); }
function veElio(text,o={}){ VE.verlauf.push({von:"elio",text,karte:!!o.karte,chips:o.chips||null,kd:o.kd||null}); }
function veIch(text,bild){ VE.verlauf.push({von:"ich",text,bild}); }

/* ---- Ansicht ---- */
function veVorschau(d){ if(!(d.reihen||[]).length) return "";
  const L={id:"ve-entwurf",titel:d.rahmen&&d.rahmen.name||"Verteiler",eintraege:veEintraege(d),...veRahmen(d),fertig:true};
  let bild=""; try{ bild=legVtView(L); }catch(e){ bild=""; }
  const ohne=L.eintraege.filter(e=>e._ohne).length;
  return `<div class="ve-karte"><div class="ve-kh"><span>${esc(veRahmenText(d))}</span><span>${veZahl(d).sk} Stromkreise</span></div><div class="ve-vt">${bild}</div>${ohne?`<p class="ve-hin">${ohne} Gerät${ohne>1?"e":""} ohne passenden Artikel in Materialliste/Katalog – wird ohne Artikelnummer eingesetzt.</p>`:""}</div>`; }
function veView(){ if(!VE) return `<div class="narrow"><p class="meta">Keine Aufnahme aktiv.</p></div>`;
  const msg=m=>m.von==="ich"?`${m.bild?`<img class="ve-bild" src="${esc(m.bild)}" alt="">`:""}${m.text?`<div class="ve-b ich">${esc(m.text)}</div>`:""}`
    :`<div class="ve-b elio">${typeof elioMdLeicht==="function"?elioMdLeicht(m.text):esc(m.text).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>")}</div>${m.kd?m.kd:""}${m.karte&&m===VE.verlauf.filter(x=>x.karte).pop()?veVorschau(VE.d):""}`;
  const letzte=VE.verlauf[VE.verlauf.length-1], chips=!VE.busy&&letzte&&letzte.von==="elio"&&letzte.chips;
  return `<div class="narrow ve">
    <div class="ve-schritte">${VE_SCHRITTE.map((t,i)=>`<span class="${i<VE.schritt?"an":""}"><i></i>${esc(t)}</span>`).join("")}</div>
    <div class="ve-chat" id="veChat">${VE.verlauf.map(msg).join("")}
      ${VE.busy?`<div class="ve-b elio denkt"><span class="ve-p"><i></i><i></i><i></i></span>${esc(VE.busy)}</div>`:""}
      ${chips?`<div class="ve-chips">${chips.map(([a,t,p,v])=>`<button type="button" class="ve-chip${p?" p":""}" data-act="veC" data-a="${esc(a)}" data-v="${esc(v||"")}">${esc(t)}</button>`).join("")}</div>`:""}</div>
    <form class="ve-ein" data-ve-form onsubmit="return false"><button type="button" class="ve-kam" data-act="veC" data-a="foto" aria-label="Foto aufnehmen">${icon("cam")}</button>
      <input id="veText" type="text" autocomplete="off" placeholder="${VE.warte==="text"?"Antworten …":"Antworten oder korrigieren …"}" ${VE.busy?"disabled":""}>
      <button type="submit" class="ve-send" data-act="veC" data-a="senden" aria-label="Senden">${icon("chev")}</button></form></div>`; }
function veMale(){ if(nav.v!=="vtelio") return; render(); requestAnimationFrame(()=>{ const c=document.getElementById("veChat"); if(c){ const l=c.lastElementChild; if(l) l.scrollIntoView({block:"end",behavior:"smooth"}); } }); }

/* ---- KI: Entwurf mit Foto oder Anweisung aktualisieren ---- */
async function veUpdate(anweisung,bilder,warten){ VE.busy=warten||"Elio liest …"; veMale();
  try{ const j=await veKi(`Bisheriger Entwurf:\n${JSON.stringify({rahmen:VE.d.rahmen||{},zaehler:VE.d.zaehler||{},reihen:VE.d.reihen})}\n\nNeue Information: ${anweisung}`,bilder);
    if(Array.isArray(j.reihen)) VE.d.reihen=j.reihen.filter(r=>Array.isArray(r)&&r.length).map(r=>r.map(g=>({...g,weiss:false})));
    if(j.rahmen&&typeof j.rahmen==="object") VE.d.rahmen={...(VE.d.rahmen||{}),...j.rahmen}; if(j.zaehler&&typeof j.zaehler==="object") VE.d.zaehler=j.zaehler;
    ["kunde_laut_foto","adresse_laut_foto"].forEach(k=>{ if(j[k]) VE.d[k]=String(j[k]).trim(); });
    VE.busy=false; return String(j.antwort||"Erledigt.").trim(); }
  catch(e){ VE.busy=false; veElio("Das hat gerade nicht geklappt: "+(e.message||"KI nicht erreichbar")+". Versuch es nochmal.",{chips:veChipsSchritt()}); veMale(); return null; } }
function veChipsSchritt(){ return VE.schritt===1?[["foto","Nächste Reihe fotografieren",1],["legende","Legende fotografieren"],["fertigfotos","Das war alles"]]:VE.schritt===2?[["weiter2","Weiter"]]:VE.schritt===3?[["kundesuche","Kunde suchen"]]:[["anlegen","Anlegen",1]]; }

async function veFoto(legende){ const F=await kiFotos(true); if(!F.length) return; const B=[]; for(const f of F){ try{ B.push(await kiBild(f,1568)); }catch(e){} } if(!B.length) return;
  B.forEach(u=>veIch("",u)); const n=VE.d.reihen.length;
  const anw=legende?`${B.length>1?"Die Fotos zeigen":"Das Foto zeigt"} die Legende bzw. Beschriftung des Verteilers. Ordne die Bezeichnungen zu und übernimm Kunde, Adresse und Verteilername, wenn sie draufstehen.`
    :VE.schritt===1?`${B.length>1?`Die Fotos zeigen die nächsten Reihen`:`Das Foto zeigt Reihe ${n+1}`} (von oben gezählt). Füge sie am Ende an. Steht eine Beschriftung darauf, übernimm sie.`
    :`Zusätzliches Foto zum Verteiler – nutze es, um Bezeichnungen oder Geräte zu ergänzen oder zu korrigieren.`;
  const a=await veUpdate(anw,B,legende?"Elio liest die Legende …":`Elio liest Reihe ${n+1} …`); if(a==null) return;
  if(VE.schritt===2){ veElio(a,{karte:true}); veNaechsteFrage(); return; } veElio(a,{karte:true,chips:veChipsSchritt()}); veMale(); }

/* Schritt 2: offene Plätze nacheinander klären */
function veNaechsteFrage(){
  if(VE.schritt===2){ let ri=-1,pi=-1; VE.d.reihen.some((r,i)=>r.some((g,j)=>{ if(veOffen(g)){ ri=i; pi=j; return true; } return false; }));
    if(ri>=0){ const g=VE.d.reihen[ri][pi]; VE.frage={ri,pi}; VE.warte="bez";
      veElio(`Was hängt an **Reihe ${ri+1}, Platz ${pi+1}** (${g.t==="rcbo"?"FI/LS ":""}${g.schutz||"Automat"}${+g.pole===3?", 3-polig":""})?${g.bez&&g.unsicher?` Ich hab „${g.bez}“ gelesen, bin mir aber nicht sicher.`:""}`,
        {chips:[...(g.bez&&g.unsicher?[["bezok",`Ja, „${g.bez.slice(0,18)}“`,1]]:[]),["bez","Reserve","","Reserve"],["unbekannt","Unbekannt lassen"],["alleunbekannt","Rest unbekannt lassen"]]}); veMale(); return; }
    VE.frage=null;
    if(!(VE.d.rahmen||(VE.d.rahmen={})).name){ VE.warte="name"; veElio("Alle Plätze sind geklärt. Wie heißt der Verteiler?",{chips:(veRahmen(VE.d).art==="hv"?["HV","Zählerschrank","HV Allgemein"]:["UV EG","UV KG","UV OG","HV"]).map(n=>["name",n,"",n])}); veMale(); return; }
    veSchritt3(); return; }
}
function veSchritt2(){ VE.schritt=2; VE.warte=null; const z=veZahl(VE.d);
  veElio(`Gut, ich hab **${z.reihen} Reihe${z.reihen===1?"":"n"}** mit ${z.fi} FI und ${z.sk} Automaten – ${veRahmenText(VE.d)}.${z.offen?` ${z.offen===1?"Ein Platz ist":z.offen+" Plätze sind"} noch unklar – die gehen wir kurz durch.`:""} Korrigieren kannst du jederzeit unten, auch per Sprache („tausch Reihe 2 und 3“, „ist Aufputz“, „Geräte sind Schneider“).`,{karte:true});
  veNaechsteFrage(); }

/* Schritt 3: Kunde */
function veKundenSuche(q){ const W=String(q||"").toLowerCase().split(/[\s,]+/).filter(w=>w.length>1); if(!W.length) return [];
  return live("kunden").map(k=>{ const h=[k.name,k.kdnr,k.strasse,k.ort,...standorteVon(k.id).map(s=>[s.name,s.strasse,s.ort].join(" "))].join(" ").toLowerCase(); return {k,p:W.filter(w=>h.includes(w)).length}; })
    .filter(x=>x.p>0).sort((a,b)=>b.p-a.p||a.k.name.localeCompare(b.k.name,"de")).slice(0,4).map(x=>x.k); }
const veKdKarte=k=>`<div class="ve-kd"><span class="ve-kd-av">${esc((k.name||"?").slice(0,1).toUpperCase())}</span><span><b>${esc(k.name)}</b><small>${esc([adrText(k),standorteVon(k.id).length?standorteVon(k.id).length+" Standorte":""].filter(Boolean).join(" · "))}</small></span></div>`;
function veSchritt3(){ VE.schritt=3; VE.warte=null;
  if(VE.kid){ veStandortFrage(); return; }
  const T=VE.d.kunde_laut_foto?veKundenSuche(VE.d.kunde_laut_foto):[];
  if(T.length===1){ VE.vorschlag=T[0].id; veElio(`Auf der Beschriftung steht **„${VE.d.kunde_laut_foto}“**. Ist das dieser Kunde?`,{kd:veKdKarte(T[0]),chips:[["kja","Ja, genau",1],["kandere","Anderer Kunde"],["kneu","Neuer Kunde"]]}); veMale(); return; }
  if(T.length>1){ veElio(`Auf der Beschriftung steht **„${VE.d.kunde_laut_foto}“**. Welcher Kunde ist es?`,{chips:[...T.map(k=>["kwahl",k.name,"",k.id]),["kneu","Neuer Kunde"]]}); veMale(); return; }
  VE.warte="kunde"; veElio(VE.d.kunde_laut_foto?`Auf der Beschriftung steht „${VE.d.kunde_laut_foto}“ – den Kunden gibt es noch nicht. Soll ich ihn anlegen, oder ist es jemand anderes?`:"Für welchen Kunden ist der Verteiler? Schreib den Namen oder Ort.",
    {chips:VE.d.kunde_laut_foto?[["kneu","Neu anlegen",1],["kandere","Anderen suchen"]]:[["kneu","Neuer Kunde"]]}); veMale(); }
function veKundeGewaehlt(kid){ VE.kid=kid; VE.vorschlag=null; veStandortFrage(); }
function veStandortFrage(){ const k=kundeOf(VE.kid), ss=k?standorteVon(k.id):[]; if(!k){ VE.kid=""; veSchritt3(); return; }
  if(VE.ort||!ss.length){ VE.ort=VE.ort||"k:"+k.id; veSchritt4(); return; }
  veElio(`An welchem Standort von **${k.name}** hängt der Verteiler?`,{chips:[...ss.map(s=>["swahl",s.name||s.ort||"Standort","",s.id]),["swahl","Adresse des Kunden","","k:"+k.id]]}); veMale(); }
/* neuer Kunde: Name → Anschrift → privat/gewerbe → anlegen */
function veNeuKunde(){ VE.neuK={name:VE.d.kunde_laut_foto||"",adr:VE.d.adresse_laut_foto||""};
  if(VE.neuK.name){ VE.warte="kadr"; veElio(`Neuer Kunde **${VE.neuK.name}**. Wie ist die Anschrift?${VE.neuK.adr?` Auf dem Foto steht „${VE.neuK.adr}“.`:""}`,{chips:VE.neuK.adr?[["kadr",`„${VE.neuK.adr.slice(0,28)}“ übernehmen`,1,VE.neuK.adr],["kadr","Ohne Anschrift","",""]]:[["kadr","Ohne Anschrift","",""]]}); }
  else { VE.warte="kname"; veElio("Wie heißt der neue Kunde?"); } veMale(); }
function veAdrLesen(t){ t=String(t||"").trim(); const m=t.match(/^(.*?)[,\s]+(\d{5})\s+(.+)$/); return m?{strasse:m[1].replace(/,\s*$/,"").trim(),plz:m[2],ort:m[3].trim()}:t?{strasse:t}:{}; }
function veKundeAnlegen(art){ const n=VE.neuK; if(!n||!n.name) return; const r={id:uid(),name:n.name,art:art==="gewerbe"?"gewerbe":"privat",...veAdrLesen(n.adr)};
  saveRec("kunden",r,true); VE.neuK=null; veElio(`Kunde **${r.name}** ist angelegt.`); veKundeGewaehlt(r.id); }

/* Schritt 4: Zusammenfassung */
function veSchritt4(){ VE.schritt=4; VE.warte=null; const k=kundeOf(VE.kid), s=VE.ort&&!String(VE.ort).startsWith("k:")?standortOf(VE.ort):null, z=veZahl(VE.d);
  veElio(`Passt das so?\n\n**${(VE.d.rahmen||(VE.d.rahmen={})).name||"Verteiler"}**\n${[k&&k.name,s&&s.name].filter(Boolean).join(" · ")}\n${z.reihen} Reihen · ${z.fi} FI · ${z.sk} Stromkreise${z.res?` · ${z.res} Reserve/frei`:""}${z.offen?` · ${z.offen} unbekannt`:""}`,
    {karte:true,chips:[["anlegen","Anlegen",1],["umbenennen","Name ändern"],["kandere","Anderer Kunde"]]}); veMale(); }
function veAnlegen(){ try{ const k=kundeOf(VE.kid); if(!k) throw new Error("Kunde fehlt");
    const ort=VE.ort&&!String(VE.ort).startsWith("k:")?VE.ort:"k:"+k.id, g=ecGeb(ort), vId=uid(), wer=(n=>legTeam().includes(n)?n:"")(ME.name||(META.profil&&META.profil.name)||""), r=VE.d.rahmen||{};
    g.verteiler.push({id:vId,name:r.name||"Verteiler",netz:r.netz||"",stand:ecHeute(),ersteller:wer,...veRahmen(VE.d)}); ecGebSpeichern(g);
    const L=vtL(g.id,vId); if(!L) throw new Error("Verteiler ließ sich nicht anlegen");
    L.eintraege=veEintraege(VE.d).map(e=>{ delete e._ohne; return e; }); legSpeichern(L);
    const z=veZahl(VE.d); VE.fertig={gid:g.id,vId};
    veElio(`Ist angelegt: **${r.name||"Verteiler"}** bei ${ecOrt(g.ortId).titel} – ${z.fi} FI, ${z.sk} Stromkreise. Was machen wir als Nächstes?`,{chips:[["oeffnen","Verteiler öffnen",1],["nochmal","Noch einen Verteiler aufnehmen"]]}); }
  catch(e){ veElio("Anlegen ging nicht: "+(e.message||e),{chips:[["anlegen","Nochmal versuchen",1]]}); } veMale(); }

/* ---- Eingaben ---- */
async function veText(t){ t=String(t||"").trim(); if(!t||!VE||VE.busy) return; veIch(t); const w=VE.warte;
  if(w==="name"){ (VE.d.rahmen||(VE.d.rahmen={})).name=t; VE.warte=null; veSchritt3(); return; }
  if(w==="umbenennen"){ (VE.d.rahmen||(VE.d.rahmen={})).name=t; VE.warte=null; veSchritt4(); return; }
  if(w==="kname"){ VE.neuK.name=t; VE.warte="kadr"; veElio(`Wie ist die Anschrift von **${t}**? (Straße, PLZ Ort)`,{chips:[["kadr","Ohne Anschrift","",""]]}); veMale(); return; }
  if(w==="kadr"){ VE.neuK.adr=t; VE.warte=null; veElio("Privat oder gewerblich?",{chips:[["kart","Privat",1,"privat"],["kart","Gewerblich","","gewerbe"]]}); veMale(); return; }
  if(w==="kunde"){ const T=veKundenSuche(t);
    if(T.length===1){ VE.vorschlag=T[0].id; veElio("Meinst du diesen Kunden?",{kd:veKdKarte(T[0]),chips:[["kja","Ja, genau",1],["kandere","Anderer Kunde"],["kneu","Neuer Kunde"]]}); }
    else if(T.length){ veElio("Welcher davon?",{chips:[...T.map(k=>["kwahl",k.name,"",k.id]),["kneu","Neuer Kunde"]]}); }
    else { VE.d.kunde_laut_foto=t; veElio(`„${t}“ finde ich nicht. Soll ich den Kunden neu anlegen?`,{chips:[["kneu","Neu anlegen",1],["kandere","Anders suchen"]]}); } veMale(); return; }
  /* Antwort auf „Was hängt an Platz …?“ – kurze Antworten direkt, längere Sätze versteht die KI */
  if(w==="bez"&&VE.frage&&!/\b(tausch|verschieb|lösch|entfern|reihe\s+\d|platz\s+\d|ändere|füg|neu)\b/i.test(t)&&t.split(/\s+/).length<=5){
    const g=VE.d.reihen[VE.frage.ri][VE.frage.pi]; g.bez=t; g.unsicher=false; g.weiss=true; veElio("Eingetragen.",{karte:false}); veNaechsteFrage(); veMale(); return; }
  const a=await veUpdate(`Der Elektriker sagt: „${t}“`,[],"Elio ändert …"); if(a==null) return;
  veElio(a,{karte:true}); if(VE.schritt===1) VE.verlauf[VE.verlauf.length-1].chips=veChipsSchritt(); else if(VE.schritt===2) veNaechsteFrage(); else if(VE.schritt===4) VE.verlauf[VE.verlauf.length-1].chips=veChipsSchritt(); veMale(); }
function veChip(a,v,t){ if(!VE||VE.busy) return;
  if(a==="foto"){ veFoto(false); return; } if(a==="legende"){ veFoto(true); return; } if(a==="senden"){ const i=document.getElementById("veText"); const x=i?i.value:""; if(i) i.value=""; veText(x); return; }
  veIch(t);
  if(a==="fertigfotos"){ if(!VE.d.reihen.length){ veElio("Ich hab noch keine Reihe. Mach zuerst ein Foto.",{chips:[["foto","Reihe fotografieren",1]]}); veMale(); return; } veSchritt2(); veMale(); return; }
  if(a==="bez"||a==="bezok"||a==="unbekannt"){ const f=VE.frage; if(f){ const g=VE.d.reihen[f.ri][f.pi]; if(a==="bez") g.bez=v; if(a==="unbekannt"&&!g.bez) g.bez=""; g.unsicher=false; g.weiss=true; } veNaechsteFrage(); return; }
  if(a==="alleunbekannt"){ VE.d.reihen.flat().forEach(g=>{ if(veOffen(g)){ g.weiss=true; g.unsicher=false; } }); veNaechsteFrage(); return; }
  if(a==="name"){ (VE.d.rahmen||(VE.d.rahmen={})).name=v; VE.warte=null; veSchritt3(); return; }
  if(a==="kja"){ veKundeGewaehlt(VE.vorschlag); return; } if(a==="kwahl"){ veKundeGewaehlt(v); return; }
  if(a==="kandere"||a==="kundesuche"){ VE.kid=""; VE.ort=""; VE.schritt=3; VE.warte="kunde"; veElio("Schreib mir den Namen oder Ort des Kunden."); veMale(); return; }
  if(a==="kneu"){ veNeuKunde(); return; }
  if(a==="kadr"){ VE.neuK.adr=v; VE.warte=null; veElio("Privat oder gewerblich?",{chips:[["kart","Privat",1,"privat"],["kart","Gewerblich","","gewerbe"]]}); veMale(); return; }
  if(a==="kart"){ veKundeAnlegen(v); return; }
  if(a==="swahl"){ VE.ort=v; veSchritt4(); return; }
  if(a==="umbenennen"){ VE.warte="umbenennen"; veElio("Wie soll der Verteiler heißen?"); veMale(); return; }
  if(a==="weiter2"){ veNaechsteFrage(); return; }
  if(a==="anlegen"){ veAnlegen(); return; }
  if(a==="oeffnen"&&VE.fertig){ const x=VE.fertig; VE=null; vtOeffnen(x.gid,x.vId); return; }
  if(a==="nochmal"){ const kid=VE.kid, ort=VE.ort; veStart(kid,ort); return; } }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="veC"]'); if(!b) return; e.preventDefault(); e.stopPropagation(); veChip(b.dataset.a,b.dataset.v,b.textContent.trim()); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.id==="veText"){ e.preventDefault(); const x=e.target.value; e.target.value=""; veText(x); } });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="veStart"]'); if(!b) return; e.preventDefault(); e.stopPropagation(); veStart(typeof AW!=="undefined"&&AW?AW.kid:"",typeof AW!=="undefined"&&AW?AW.ort:""); },true);
