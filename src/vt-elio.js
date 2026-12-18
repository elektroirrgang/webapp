/* ===== Verteiler mit Elio aufnehmen (Max 09.12.2026) =====
   Geführter Ablauf wie mit einem Kollegen: 1 Fotos Reihe für Reihe · 2 Lücken klären · 3 Kunde · 4 Zusammenfassung und Anlegen.
   Die App führt durch die Schritte, die KI liest Fotos und versteht freie Korrekturen („tausch die Zählerreihe nach oben“).
   KI: der Claude-Key aus Elio (Testmodus), sonst die Firmen-KI (ki.js). Angelegt wird wie im Verteiler-Assistenten: echter Rahmen, Geräte mit Artikelnummer aus Material/Katalog. */
let VE=null;
const veKey=()=>{ try{ return localStorage.getItem("elio_claude_key")||""; }catch(e){ return ""; } };
const veModell=()=>{ try{ let m=localStorage.getItem("elio_claude_model"); if(!m||m==="claude-sonnet-4-5") m="claude-sonnet-5-5"; return m; }catch(e){ return "claude-sonnet-5-5"; } };
const veKiDa=()=>!!veKey()||(typeof kiAn==="function"&&kiAn());
const VE_SCHRITTE=["Fotos","Prüfen","Kunde","Anlegen"];

const VE_SYSTEM=`Du hilfst einem Elektriker von Elektro Irrgang, einen bestehenden Verteiler oder Zählerschrank genau so in der App zu konfigurieren, wie er tatsächlich gebaut ist – Platz für Platz, wie auf den Fotos.
Du bekommst den bisherigen Entwurf als JSON und eine neue Information (Fotos und/oder eine Anweisung). Gib den vollständigen, aktualisierten Entwurf zurück – nur JSON, ohne Text davor oder danach:
{"rahmen":{"art":"uv|hv|gw","montage":"up|ap|hw","hersteller_geraete":"Hager|Schneider Electric|ABB|Siemens|Eaton|Doepke|…","typenschild":"Typ genau wie aufgedruckt, z. B. ZB22EL26F1 oder VU36NC","hoehe_mm":950,
   "felder":[{"typ":"z","zaehler":1},{"typ":"v","reihen":6}],"apz":"oben|unten|keine","name":"","netz":""},
 "zaehler":{"hh":1,"allg":0,"wp":0,"wb":0,"pv":0,"gew":0,"res":0},
 "legende":{"13":"Wintergarten","14":"Küche/Essen/Wohnen"},
 "reihen":[[{"t":"leer","te":12}],
           [{"t":"ls","artikel":"MBS116","char":"B","in":16,"pole":1}],
           [{"t":"ls","artikel":"MBN132","char":"B","in":32,"pole":1},{"t":"leer","te":5},{"t":"rcd","artikel":"CDA440D","in":40,"idn":30,"typ":"A","pole":4,"versorgt":"13-27"}],
           [{"t":"rcbo","artikel":"","char":"B","in":16,"idn":30,"typ":"A","te":2},{"t":"kl","farbe":"n|pe"},{"t":"ge","geraet":"hauptschalter|uess|schuetz|stromstoss|treppenlicht|klingeltrafo|neozed|zeitschaltuhr|netzteil|sonstiges","artikel":"","pole":3,"te":3}]],
 "reihen_unklar":[{"reihe":3,"grund":"Ob 3-polig oder drei einzelne Automaten, ist nicht sicher zu erkennen"}],
 "kunde_laut_foto":"","adresse_laut_foto":"",
 "antwort":"1–3 kurze Sätze an den Elektriker (du-Form): was du erkannt hast und was noch fehlt oder unsicher ist – keine Aufzählung aller Geräte, keine Platznummern (nicht „Platz 25–36“), sondern „Reihe 3, 2. von links“ oder „Reihe 2 rechts“"}
Regeln:
- reihen = alle Hutschienen des Verteilerfelds von oben nach unten, jede Reihe über ihre ganze Breite (meist 12 TE): Geräte von links nach rechts, Lücken und Abdeckstreifen als {"t":"leer","te":Anzahl}, komplett leere Reihen als [{"t":"leer","te":12}]. Die TE einer Reihe ergeben zusammen die Reihenbreite. Reihen, die du nicht gesehen hast, erfindest du nicht.
- Platznummern (Nummernstreifen 1, 2, 3 … unter den Reihen) zählen Teilungseinheiten fortlaufend, 12 je Reihe: 1–12 = Reihe 1, 13–24 = Reihe 2, 25–36 = Reihe 3 usw. Nutze sie, um Reihe und Position jedes Geräts sicher zu bestimmen.
- artikel: Aufdruck auf dem Gerät genau übernehmen. Hager-Automaten: M + Charakteristik (B/C) + Serie (S/N) + Polzahl + Nennstrom zweistellig, z. B. MBS116 = B16 1-polig, MBN132 = B32 1-polig, MCN316 = C16 3-polig. Jeder Automat mit eigenem Griff ist ein eigener Eintrag – drei einzelne LS nebeneinander sind drei Einträge, kein 3-poliger.
- char/in/idn/typ/pole nur aus Aufdruck, Artikel oder Anweisung. Nicht erkennbar: weglassen und "unsicher":true setzen. Nichts erfinden, keine Standardwerte raten.
- Legende/Beschriftungsliste: daraus KEINE Geräte anlegen. Die Bezeichnungen kommen unter "legende", Schlüssel = Platznummer, Wert = Text in normaler Schreibweise statt GROSSBUCHSTABEN, eindeutige Abkürzungen ausgeschrieben („Schlafzi“ → „Schlafzimmer“). Durchgestrichenes gilt nicht, Darübergeschriebenes schon; „dto.“ und Gänsefüßchen = Text der Zeile darüber (mit Zusatz wie „DG“). Zeilen wie „FI-Schutzschalter“ oder „Sicherungen 13–27“ beschreiben das Gerät auf dieser Nummer.
- versorgt (nur RCD): "links" (versorgt die Automaten davor), "rechts" (die danach) oder Platznummern der Automaten, die dieser RCD versorgt, z. B. "13-27" – aus der Legende oder der sichtbaren Verdrahtung (Kammschiene, Brücken vom RCD-Ausgang); sonst weglassen. Ein FI rechts am Reihenende versorgt oft die Automaten links davon und die Reihe darüber.
- art: hv = Zählerschrank (Zählerfeld mit Zählerplatz/Zähler). Zähler, SLS, Hauptschalter und Überspannungsschutz im Zählerfeld sind KEINE Reihengeräte: Zähleranzahl unter "zaehler" (hh Haushalt, allg Allgemein, wp Wärmepumpe, wb Wallbox, pv PV, gew Gewerbe, res Reserveplatz), Feldaufteilung links → rechts unter "rahmen.felder" (z = Zählerfeld mit Anzahl Zählerplätze, v = Verteilerfeld mit Anzahl Reihen, m = Multimedia). APZ nur angeben, wenn ein APZ-Feld zu sehen ist.
- Hager univers Z: Typenschild ZB + Höhenziffer + Feldzahl …, Höhenziffer 2 = 950 mm (Verteilerfeld 6 Reihen), 3 = 1100 mm (7 Reihen), 5 = 1400 mm (9 Reihen). Beispiel ZB22EL26F1 = 950 mm, 2 Felder. uv = Unter-/Kleinverteiler (Hager volta VU + Reihenzahl …), gw = Gewerbe-/Standverteiler.
- bez am Gerät nur, wenn direkt auf dem Gerät lesbar oder vom Elektriker gesagt.
- box (Max 18.12.2026): Zu jedem Gerät, das auf einem Foto zu sehen ist, "foto": Nummer des Fotos (steht in der Anfrage) und "box":[x,y,b,h] = grober Rahmen ums Gerät in Prozent des Fotos (links, oben, Breite, Höhe; 0–100). Grob reicht – es soll nur zeigen, welches Gerät gemeint ist. Schon gesetzte box/foto bleiben, wenn das neue Foto das Gerät nicht zeigt.
- unsicher:true immer dann, wenn du Aufdruck, Wert oder Geräteart nicht sicher lesen kannst – lieber nachfragen als raten. Bei Geräten, deren Art du nicht sicher weißt, zusätzlich "vorschlaege":["Stromstoßschalter","Schütz", …] mit 2–3 plausiblen Arten.
- reihen_unklar (Max 18.12.2026: „lieber nochmal fragen, ob ich eine Reihe abfotografieren kann, als zu raten“): Reihen, deren Aufbau du nicht sicher erkennst – Anzahl der Geräte, einzeln oder mehrpolig (Griffbügel über alle Pole?), Breite in TE, verdeckte oder unscharfe Stellen. Dann die Reihe nur so weit eintragen, wie du sie siehst, und sie hier mit kurzem Grund melden (reihe = Nummer ab 1). Mehrpolig nur, wenn ein gemeinsamer Griff klar zu sehen ist. Bei einem Detailfoto genau dieser Reihe: Reihe komplett neu und genau eintragen und aus reihen_unklar entfernen.
- Was die neue Information nicht betrifft, bleibt unverändert. Anweisungen („tausch Reihe 2 und 3“, „Platz 57 ist Reserve“, „das ist Schneider“, „Aufputz“) setzt du direkt um.`;

/* Antwort gestreamt (Max 09.12.2026, zweimal „Failed to fetch“ im Mobilnetz): ein ganzer Schrank braucht bei der KI gut eine Minute –
   ohne Datenfluss trennt das Mobilnetz die Verbindung. Beim Streamen kommen laufend Daten, dazu bis zu 3 Versuche. */
async function veKi(text,bilder,fortschritt){
  if(veKey()){ const content=[]; (bilder||[]).forEach(u=>{ const m=/^data:(.*?);base64,(.*)$/.exec(String(u||"")); if(m) content.push({type:"image",source:{type:"base64",media_type:m[1],data:m[2]}}); });
    content.push({type:"text",text});
    const body=JSON.stringify({model:veModell(),max_tokens:16000,stream:true,system:veSystem(),messages:[{role:"user",content}]}); let out=null, fehler="";
    for(let v=0;v<3&&out==null;v++){ if(v) await new Promise(ok=>setTimeout(ok,v===1?2000:5000));
      const ab=new AbortController(); let uhr=setTimeout(()=>ab.abort(),90000); const wecken=()=>{ clearTimeout(uhr); uhr=setTimeout(()=>ab.abort(),90000); };
      try{ const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",signal:ab.signal,headers:{"content-type":"application/json","x-api-key":veKey(),"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body});
        if(!r.ok){ let t=""; try{ t=((await r.json()).error||{}).message||""; }catch(e){} if((r.status===529||r.status>=500)&&v<2){ fehler="Server ausgelastet"; continue; } throw Object.assign(new Error("KI meldet Fehler "+r.status+(t?": "+t.slice(0,140):"")),{endgueltig:true}); }
        const rd=r.body.getReader(), dec=new TextDecoder(); let buf="", txt="", stop="";
        for(;;){ const {done,value}=await rd.read(); if(done) break; wecken(); buf+=dec.decode(value,{stream:true}); let i;
          while((i=buf.indexOf("\n"))>=0){ const z=buf.slice(0,i).trim(); buf=buf.slice(i+1); if(!z.startsWith("data:")) continue; let ev; try{ ev=JSON.parse(z.slice(5)); }catch(e){ continue; }
            if(ev.type==="content_block_delta"&&ev.delta&&ev.delta.type==="text_delta"){ txt+=ev.delta.text; if(fortschritt) fortschritt(txt); }
            else if(ev.type==="message_delta"&&ev.delta&&ev.delta.stop_reason) stop=ev.delta.stop_reason;
            else if(ev.type==="error"){ const em=(ev.error&&ev.error.message)||"unbekannt"; if(/overload/i.test(em)&&v<2) throw new Error("Server ausgelastet"); throw Object.assign(new Error("KI meldet Fehler: "+em),{endgueltig:true}); } } }
        if(stop==="max_tokens") throw Object.assign(new Error("Die Antwort war zu lang – fotografier den Schrank in zwei Teilen"),{endgueltig:true});
        out=txt; }
      catch(e){ if(e&&e.endgueltig) throw e; fehler=e&&e.name==="AbortError"?"Zeitüberschreitung":String(e&&e.message||e); }
      finally{ clearTimeout(uhr); } }
    if(out==null){ const nc=navigator.connection||{}, kb=Math.round(body.length/1024);
      /* Firmen-KI als zweiter Weg, falls eingerichtet */
      if(typeof kiAn==="function"&&kiAn()){ try{ return await kiFrage({system:veSystem(),text,bilder:bilder||[],json:true,maxTokens:8000}); }catch(e){} }
      throw new Error("Keine Verbindung zur KI ("+(navigator.onLine===false?"offline":fehler||"unbekannt")+` · ${kb} KB${nc.effectiveType?" · Netz "+nc.effectiveType:""})`); }
    const m=out.match(/\{[\s\S]*\}/); if(!m) throw new Error("Die KI hat keine verwertbare Antwort geliefert"); return JSON.parse(m[0]); }
  return kiFrage({system:veSystem(),text,bilder:bilder||[],json:true,maxTokens:8000}); }
/* Lernen (Max 18.12.2026: „lieber öfter nachfragen und daraus lernen, statt zu raten“ – ohne Freigabe): Korrekturen und Antworten des
   Elektrikers auf Rückfragen werden als Erfahrung gemerkt und bei jeder Aufnahme mitgegeben. Vorerst auf dem Gerät (localStorage). */
const VE_LERN_KEY="elio_vt_erfahrung";
function veErfahrungen(){ try{ return JSON.parse(localStorage.getItem(VE_LERN_KEY)||"[]"); }catch(e){ return []; } }
function veLernen(t){ t=String(t||"").trim(); if(!t||t.length<4) return; const L=veErfahrungen().filter(x=>x.t!==t); L.push({t,z:Date.now()}); try{ localStorage.setItem(VE_LERN_KEY,JSON.stringify(L.slice(-60))); }catch(e){} }
const veSystem=()=>{ const L=veErfahrungen(); return VE_SYSTEM+(L.length?`\n\nERFAHRUNGEN AUS FRÜHEREN AUFNAHMEN (vom Elektriker bestätigt oder korrigiert – beachten, nicht blind übertragen):\n${L.slice(-40).map(x=>"- "+x.t).join("\n")}`:""); };

/* ---- Entwurf → echte Geräte wie in der Werkstatt (Max 09.12.2026: „1:1 so, als wenn wir es konfigurieren“) ----
   Automaten: Artikelnummer wie im Automaten-Wähler (kfLsMat), RCD/FI-LS/Sondergeräte aus der Materialliste, sonst aus dem Gerätekatalog. */
const veHerst=d=>{ const h=String(((d.rahmen||{}).hersteller_geraete)||"Hager"); return /schneider/i.test(h)?"Schneider Electric":/hager/i.test(h)?"Hager":h; };
const veHerstGleich=(a,b)=>String(a||"").toLowerCase().split(" ")[0]===String(b||"").toLowerCase().split(" ")[0];
const VE_GE_RE={hauptschalter:/hauptschalter|lasttrenn/i,uess:/überspannung|üss|ableiter|spd/i,schuetz:/schütz/i,stromstoss:/stromstoß|fernschalter/i,treppenlicht:/treppenlicht/i,klingeltrafo:/klingel|trafo/i,neozed:/neozed|d0[1-3]|sls/i,zeitschaltuhr:/zeitschalt|schaltuhr/i,netzteil:/netzteil|stromversorgung/i};
function veTeil(g,d){ const H=veHerst(d), M=awGeraete(), T=m=>matTech(m)||{};
  const besteMat=(f,ber)=>{ const A=M.filter(m=>f(T(m),m)); return A.find(m=>veHerstGleich(m.hersteller,H))||A[0]||null; };
  if(g.t==="leer") return {art:"res",bez:"",schutz:"",pole:1,te:1};
  /* Aufgedruckter Artikel: Hager-Automat direkt wie im Automaten-Wähler, sonst Materialliste, sonst Gerätekatalog */
  const art=String(g.artikel||"").toUpperCase().replace(/\s+/g,"");
  if(art){ const hl=/^M([BC])([SN])([13])(\d{2})$/.exec(art);
    if(hl&&g.t!=="rcd") return {art:"sk",bez:g.bez||"?",schutz:`${hl[1]}${+hl[4]}`,pole:+hl[3],te:+hl[3],mat:art};
    const m=M.find(m=>matHnr(m.herstellerNr)===art);
    if(m){ const t=kfMatTeil(m); return t.art==="rcd"?t:{...t,...(g.bez?{bez:g.bez}:t.art==="sk"?{bez:"?"}:{})}; }
    const a=typeof GK_INDEX!=="undefined"&&GK_INDEX.find(a=>String(a.article||"").toUpperCase()===art);
    if(a){ const T2=gkTechnik(a), te=Math.max(1,Math.round(a.dimension.width/kfPitch({teMm:18}))); return {art:T2.art,bez:g.bez||(T2.art==="ge"?a.model:T2.art==="rcd"?"Fehlerstromschutzschalter":"?"),schutz:T2.schutz,pole:T2.pole,te,...(kfAsset(a.article)?{mat:a.article}:{gk:a.id})}; } }
  if(g.t==="kl") return {art:"kl",farbe:g.farbe==="pe"?"pe":g.farbe==="a"?"a":"n",bez:g.farbe==="pe"?"PE 14-S":g.farbe==="a"?"A 14-S":"N 14-S",...(g.gk?{gk:g.gk}:{}),schutz:"",pole:1,te:1,...(g.rand?{rand:g.rand}:{})};
  if(g.t==="ls"){ const ch=String(g.char||"B").toUpperCase()==="C"?"C":"B", amp=+g.in||16, pol=+g.pole===3?3:1;
    /* genau wie „Automat“ in der Werkstatt (kfLsRein): Serie wie zuletzt gewählt, sonst die erste des Herstellers */
    if(KF_SER[H]){ const m0=(typeof META!=="undefined"&&META.kfLs)||{}, ser=m0.h===H&&KF_SER[H].some(x=>x[0]===m0.ser)?m0.ser:KF_SER[H][0][0];
      return {art:"sk",bez:g.bez||"?",schutz:`${ch}${amp}`,pole:pol,te:pol,mat:kfLsMat({h:H,ser,ch,amp,pol})}; }
    const m=besteMat(t=>t.art==="ls"&&+t.in===amp&&String(t.char||"B").toUpperCase()===ch&&(+t.pole||1)===pol); return m?{...kfMatTeil(m),bez:g.bez||"?"}:{art:"sk",bez:g.bez||"?",schutz:`${ch}${amp}`,pole:pol,te:pol,_ohne:true}; }
  if(g.t==="rcd"){ const m=besteMat(t=>t.art==="rcd"&&+t.in===(+g.in||40)&&+t.idn===(+g.idn||30)&&String(t.typ||"A").toUpperCase()===String(g.typ||"A").toUpperCase()&&(!g.pole||+t.pole===+g.pole))
      ||besteMat(t=>t.art==="rcd"&&+t.in===(+g.in||40)&&+t.idn===(+g.idn||30));
    return m?kfMatTeil(m):{art:"rcd",bez:"Fehlerstromschutzschalter",schutz:`${g.in||40} A / ${g.idn||30} mA Typ ${g.typ||"A"}`,pole:1,te:+g.te||(+g.pole===2?2:4),_ohne:true}; }
  if(g.t==="rcbo"){ const m=besteMat(t=>t.art==="rcbo"&&+t.in===(+g.in||16)&&String(t.char||"B").toUpperCase()===String(g.char||"B").toUpperCase());
    return m?{...kfMatTeil(m),bez:g.bez||"?"}:{art:"sk",bez:g.bez||"?",schutz:`${g.char||"B"}${g.in||16} FI/LS ${g.idn||30} mA Typ ${g.typ||"A"}`,pole:1,te:+g.te||2,_ohne:true}; }
  /* Sondergerät: Materialliste, dann Gerätekatalog */
  const re=VE_GE_RE[g.geraet]||null;
  if(re){ const m=besteMat((t,m)=>t.art==="ge"&&re.test([t.name,m.name].join(" "))&&(!g.pole||!t.pole||+t.pole===+g.pole))||besteMat((t,m)=>t.art==="ge"&&re.test([t.name,m.name].join(" ")));
    if(m) return {...kfMatTeil(m),...(g.bez?{bez:g.bez}:{})};
    const a=typeof GK_INDEX!=="undefined"&&(GK_INDEX.find(a=>!a.isExampleAssembly&&re.test([a.model,a.category].join(" "))&&veHerstGleich(a.manufacturer,H))||GK_INDEX.find(a=>!a.isExampleAssembly&&re.test([a.model,a.category].join(" "))));
    if(a){ const T2=gkTechnik(a), te=Math.max(1,Math.round(a.dimension.width/kfPitch({teMm:18}))); return {art:T2.art,bez:g.bez||a.model,schutz:T2.schutz,pole:T2.pole,te,...(a.article&&kfAsset(a.article)?{mat:a.article}:{gk:a.id})}; } }
  return {art:"ge",bez:g.bez||({hauptschalter:"Hauptschalter",uess:"Überspannungsschutz",schuetz:"Schütz",stromstoss:"Stromstoßschalter",treppenlicht:"Treppenlichtautomat",klingeltrafo:"Klingeltrafo",neozed:"NEOZED",zeitschaltuhr:"Zeitschaltuhr",netzteil:"Netzteil"}[g.geraet]||"Gerät"),schutz:"",pole:1,te:+g.te||+g.pole||1,kb:"K",_ohne:true}; }
function veEintraege(d){ const E=[]; (d.reihen||[]).forEach((R,ri)=>{ let erst=true; R.forEach(g=>{ const n=g.t==="leer"?Math.max(1,Math.min(12,Math.round(+g.te||1))):1;
    for(let k=0;k<n;k++){ const t=veTeil(g,d); t.id=uid(); if(!t.rand){ if(ri&&erst) t.umbruch=true; erst=false; } if(t.art==="rcd"&&veSpeistLinks(g)) t.speist="links"; E.push(t); } }); }); return E; }
/* FI versorgt die Automaten links davon (FI am Reihenende): aus „versorgt“ (Platznummern) oder dem Legendentext „Sicherungen 13–27“ */
function veSpeistLinks(g){ const v=/(\d+)\s*[-–]\s*(\d+)/.exec(String(g.versorgt||""));
  if(v&&g.nr) return +v[2]<+g.nr; if(g.versorgt==="links"||g.versorgt==="rechts") return g.versorgt==="links";   /* neue Angabe (Chat) vor früherer Zuordnung */
  if(g.speist) return g.speist==="links"; const m=/(\d+)\s*[-–]\s*(\d+)/.exec(String(g.legende||"")); if(m&&g.nr) return +m[2]<+g.nr; return !!g._links; }
/* FI-Blöcke wie im Schrank (Max 09.12.2026): je RCD die Automaten, die er versorgt – Vorschlag aus Legende/Lage, Elio lässt ihn bestätigen */
function veFiBloecke(d){ const A=(d.reihen||[]).flat(), B=[]; let frei=[];
  A.forEach((g,i)=>{ if(g.t==="rcd"){ const nach=[]; for(let j=i+1;j<A.length&&A[j].t!=="rcd"&&A[j].t!=="rcbo";j++) if(A[j].t==="ls") nach.push(A[j]);
      g._links=!g.speist&&!g.versorgt&&!g.legende&&!nach.length&&frei.length>0;   /* nichts danach, aber Automaten davor: FI am Reihenende */
      const links=veSpeistLinks(g), K=links?frei:nach; B.push({g,K,links}); frei=[]; if(!links) for(const k of nach) k._belegt=true; return; }
    if(g.t==="rcbo"){ frei=[]; return; } if(g.t==="ls"&&!g._belegt) frei.push(g); });
  A.forEach(g=>{ delete g._belegt; }); return B; }
const veNrBereich=K=>{ const n=K.map(g=>g.nr).filter(Boolean); return n.length?(n.length>1?`${Math.min(...n)}–${Math.max(...n)}`:String(n[0])):""; };
const veGrpText=K=>{ const M={}; K.forEach(g=>{ const k=g.in?`${g.char||""}${g.in}`:"?"; M[k]=(M[k]||0)+1; }); return Object.entries(M).map(([k,n])=>`${n} × ${k}`).join(", "); };
/* Legende nach Platznummer (Nummernstreifen: 12 je Reihe) auf die Geräte legen – fest im Code, nicht von der KI geraten */
const veTE=(g,d)=>g.rand?0:g.t==="leer"?Math.max(1,Math.round(+g.te||1)):Math.max(1,+veTeil(g,d).te||1);
function veLegende(d){ const Lg=d.legende||{};
  (d.reihen||[]).forEach((R,ri)=>{ let x=0; R.forEach(g=>{ const w=veTE(g,d), von=ri*12+x+1; x+=w; if(g.t==="leer"||g.t==="kl") return;
    let txt=""; for(let n=von;n<von+w&&!txt;n++) txt=String(Lg[n]||Lg[String(n)]||"").trim();
    g.nr=von; if(!txt||g.weiss) return; if(g.t==="rcd"){ g.legende=txt; return; } if(!String(g.bez||"").trim()||g.ausLegende){ g.bez=txt; g.ausLegende=true; } }); }); }
/* Rahmen wie im Verteiler-Assistenten (awNeuAnlegen): Art, Montage, Reihen, Geräte-Hersteller, Bestand, Zählerschrank aus den Zählerplätzen */
function veRahmen(d){ const r=d.rahmen||{}, art=["hv","gw"].includes(r.art)?r.art:"uv", montage=["ap","hw"].includes(r.montage)?r.montage:"up", H=veHerst(d);
  const x={art,montage,teReihe:12,gerHerst:H,...((art==="uv"||art==="gw")?{bst:{bestand:true}}:{})};
  if(art==="hv"){ const b={...zsBedarfStd(),hh:0}; Object.entries(d.zaehler||{}).forEach(([k,v])=>{ if(k in b) b[k]=Math.max(0,Math.min(18,+v||0)); }); if(zsBedarfZp(b)<1) b.hh=1;
    Object.assign(x,{zs:veZs(d,b)}); if(x.zs.hersteller==="hager"||(d.legende&&Object.keys(d.legende).length)) x.nrAbdeckung=true;   /* Nummernstreifen 1, 2, 3 … wie im Schrank */ x.reihen=Math.max(zsReihenSumme(x.zs,0),(d.reihen||[]).length,1); }
  else { const n=Math.max(+r.reihen||0,(d.reihen||[]).length,1); x.reihen=n; if(art==="uv"&&(n>5||r.schrank&&!/volta/i.test(r.schrank))) x.typFrei=true; }
  return x; }
/* Zählerschrank wie im Assistenten (Bestand): Felder wie verbaut, Höhe aus dem Typenschild, Zählerplätze aus dem Bedarf */
function veZs(d,b){ const r=d.rahmen||{}, typ=String(r.typenschild||"").toUpperCase().replace(/\s+/g,""), mod=typ&&ZS_MODELLE.find(m=>m.hnr.replace(/\s+/g,"")===typ);
  if(mod&&!(mod.alt&&Array.isArray(r.felder)&&r.felder.length)){ const zs=zsAusModell(mod,b,null); return Object.assign(zsAbgleich(zs),{bestand:true}); }
  const zb=/^ZB(\d)(\d)/.exec(typ), H={1:800,2:950,3:1100,4:1250,5:1400}, hoehe=+r.hoehe_mm||(zb&&H[zb[1]])||0;
  const F=(Array.isArray(r.felder)?r.felder:[]).filter(f=>f&&["z","v","m"].includes(f.typ));
  if(!F.length){ const zs=zsAusBedarf(b,{hoehe:hoehe||1100}); if(zb) zs.hersteller="hager"; return Object.assign(zsAbgleich(zs),{bestand:true}); }
  const felder=F.map(f=>f.typ==="z"?{id:uid(),typ:"z",n:+f.zaehler===2?2:1}:f.typ==="v"?{id:uid(),typ:"v",...(+f.reihen?{reihen:+f.reihen}:hoehe?{reihen:Math.max(1,Math.round((hoehe-50)/150))}:{})}:{id:uid(),typ:"m"});
  if(!felder.some(f=>f.typ==="v")) felder.push({id:uid(),typ:"v"});
  const vf=felder.find(f=>f.typ==="v"), apz=r.apz==="oben"||r.apz==="unten"?{feldId:vf.id,lage:r.apz}:null;
  const zs={felder,apz,zp:[],hoehe,hersteller:zb||/hager/i.test(String(r.typenschild||""))?"hager":"",steuerbar:zsBedarfSteuer(b),bedarf:{...b},...(typ?{modell:{h:zb?"hager":"",hnr:typ,name:zb?`univers Z${hoehe?`, ${hoehe} mm`:""}, ${felder.length}-feldig`:"laut Typenschild",bild:""}}:{})};
  zsZpAusBedarf(zs,b); return Object.assign(zsAbgleich(zs),{bestand:true}); }
const veOffen=g=>(g.t==="ls"||g.t==="rcbo")&&!g.weiss&&!String(g.bez||"").trim();
const veZahl=d=>{ const A=(d.reihen||[]).flat(); return {reihen:(d.reihen||[]).length,fi:A.filter(g=>g.t==="rcd").length,sk:A.filter(g=>g.t==="ls"||g.t==="rcbo").length,res:A.filter(g=>String(g.bez||"").toLowerCase()==="reserve").length,offen:A.filter(veOffen).length,zp:Object.values(d.zaehler||{}).reduce((a,v)=>a+(+v||0),0)}; };
const veRahmenText=d=>{ const x=veRahmen(d), z=veZahl(d); return [x.art==="hv"?`Zählerschrank${x.zs&&x.zs.modell?" "+x.zs.modell.hnr:""} · ${z.zp||1} Zählerplatz${(z.zp||1)>1?"e":""}${x.zs?` · ${zsReihenSumme(x.zs,0)} Reihen`:""}`:x.art==="gw"?"Gewerbe-/Standverteiler":x.typFrei?"Kleinverteiler (freie Größe)":`${(d.rahmen||{}).typenschild?"Hager volta "+d.rahmen.typenschild:`Hager volta ${x.reihen}-reihig`}`,{up:"Unterputz",ap:"Aufputz",hw:"Hohlwand"}[x.montage],`Geräte ${awHerstKurz?awHerstKurz(x.gerHerst):x.gerHerst}`].filter(Boolean).join(" · "); };

/* ---- Start ---- */
function veStart(kid,ort){ if(!veKiDa()){ if(window.__elioVt&&window.__elioVt.ohneKey){ if(typeof AW!=="undefined") AW=null; const d=$("#dlg"); if(d) d.classList.remove("aw"); closeOverlays(); window.__elioVt.ohneKey(()=>veStart(kid,ort)); return; } toast("Elio braucht die KI – Claude-Key in Elio hinterlegen oder Firmen-KI einrichten"); return; }
  if(typeof AW!=="undefined") AW=null; const dl=$("#dlg"); if(dl) dl.classList.remove("aw"); closeOverlays();
  const k=kid&&kundeOf(kid);
  veEntwurfWeg(); VE={schritt:1,d:{reihen:[]},kid:k?k.id:"",ort:ort||"",verlauf:[],busy:false,warte:null,neuK:null,fertig:null};
  VE.fotos=[]; VE.inElio=!!window.__elioVt;
  if(VE.inElio){ window.__elioVt.start(k?{id:k.id,name:k.name}:null);
    /* Max 18.12.2026: erst klären, um welchen Verteiler es geht – neu oder ein vorhandener */
    const V=k?veVorhanden(k.id):[];
    if(V.length){ veElio(`Wir nehmen einen Verteiler bei **${k.name}** auf. Ist das ein **neuer** Verteiler, oder soll ich einen **vorhandenen** nach Fotos ergänzen?`,{chips:[["neuvt","Neuer Verteiler",1],...V.slice(0,4).map(x=>["altvt",x.v.name||"Verteiler","",x.g.id+"~"+x.v.id])]}); veMale(); return; }
    veFotoAufruf(k); veMale(); return; }
  veFotoAufruf(k); go({v:"vtelio"}); }
function veFotoAufruf(k){ veElio(`Alles klar, wir nehmen den Verteiler zusammen auf${k?` – bei **${k.name}**`:""}. Fotografier den **offenen Verteiler** (Abdeckung ab, möglichst gerade, Aufdrucke lesbar) – bei großen Schränken gern in Teilen –, dazu **Typenschild** und **Legende**. Mehrere Fotos auf einmal gehen auch.`,
    {chips:[["foto","Verteiler fotografieren",1],["legende","Legende fotografieren"]]}); }
function veVorhanden(kid){ const A=[]; try{ live("gebaeude").forEach(g=>{ const o=g.ortId||""; if(o!=="k:"+kid&&!standorteVon(kid).some(s=>s.id===o)) return; (g.verteiler||[]).forEach(v=>A.push({g,v})); }); }catch(e){} return A; }
function veElio(text,o={}){ const m={von:"elio",text,karte:!!o.karte,chips:o.chips||null,kd:o.kd||null,scan:o.scan||null,nr:o.nr||null,stand:VE.inElio?veStand():null}; VE.verlauf.push(m); if(VE.inElio&&window.__elioVt) window.__elioVt.elio(m); }
function veIch(text,bild){ VE.verlauf.push({von:"ich",text,bild}); if(VE.inElio&&window.__elioVt) window.__elioVt.ich(text,bild); }

/* ---- Ansicht ---- */
/* Ergebnis als Geräteliste wie im Entwurf (Max 18.12.2026): Kennzeichen, Gerät, Artikel; Punkt grün = sicher mit Artikel, Ring = prüfen */
function veListe(d,alle){ const C={F:0,K:0}, max=alle?999:6; let n=0,z=0; const H=[];
  (d.reihen||[]).forEach((R,ri)=>{ const L=[]; R.forEach(g=>{ if(g.t==="leer"||g.t==="kl") return; let e; try{ e=veTeil(g,d); }catch(x){ return; } n++; const b=e.art==="ge"?"K":"F", kz=`-${b}${++C[b]}`; if(z>=max) return; z++;
    let bild="", name="", art=""; try{ bild=legWsBild(e); }catch(x){} try{ name=legWsName(e).replace(/^RCD /,"FI "); }catch(x){ name=e.bez||"Gerät"; } try{ art=legWsArtikel(e); }catch(x){}
    const bez=e.art!=="ge"&&e.art!=="rcd"&&e.bez&&e.bez!=="?"?` · ${e.bez}`:"", ok=!g.unsicher&&!e._ohne;
    L.push(`<div class="evt-lz">${bild?`<img src="${esc(bild)}" alt="" onerror="this.outerHTML='<i class=evt-lb></i>'">`:`<i class="evt-lb"></i>`}<div><b>${esc(kz)} · ${esc(name)}${esc(bez)}</b><small>${art?esc(art):"ohne Artikel"}</small></div><i class="evt-lp${ok?" ok":""}"></i></div>`); });
    if(L.length) H.push(`<div class="evt-lr">Reihe ${ri+1}</div>`+L.join("")); });
  return {html:`<div class="evt-liste">${H.join("")}</div>`,n}; }
/* Fortschritt für den Balken oben in der Box: 0 Fotos · 1 Legende · 2 Rückfragen · 3 Prüfen */
function veStufe(){ if(!VE) return 0; if(VE.schritt>=4) return 3; if(VE.schritt>=2) return 2; return (VE.d.reihen||[]).length?1:0; }
function veVorschau(d){ if(!(d.reihen||[]).length) return "";
  const L={id:"ve-entwurf",titel:d.rahmen&&d.rahmen.name||"Verteiler",eintraege:veEintraege(d),...veRahmen(d),fertig:true};
  let bild=""; try{ bild=legVtView(L); }catch(e){ bild=""; }
  const ohne=L.eintraege.filter(e=>e._ohne).length;
  return `<div class="ve-karte"><div class="ve-kh"><span>${esc(veRahmenText(d))}</span><span>${veZahl(d).sk} Stromkreise</span></div><div class="ve-vt">${bild}</div>${ohne?`<p class="ve-hin">${ohne} Gerät${ohne>1?"e":""} ohne passenden Artikel in Materialliste/Katalog – wird ohne Artikelnummer eingesetzt.</p>`:""}</div>`; }
function veView(){ if(!VE&&nav.g&&nav.id) veLaden(nav.g,nav.id); if(!VE) veEntwurfHolen();
  if(!VE) return `<div class="narrow"><p class="meta">Keine Aufnahme aktiv.</p></div>`;
  const msg=m=>m.von==="ich"?`${m.bild?`<img class="ve-bild" src="${esc(m.bild)}" alt="">`:""}${m.text?`<div class="ve-b ich">${esc(m.text)}</div>`:""}`
    :`<div class="ve-b elio">${typeof elioMdLeicht==="function"?elioMdLeicht(m.text):esc(m.text).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>")}</div>${m.kd?m.kd:""}${m.karte&&m===VE.verlauf.filter(x=>x.karte).pop()?veVorschau(VE.d):""}`;
  const letzte=VE.verlauf[VE.verlauf.length-1], chips=!VE.busy&&letzte&&letzte.von==="elio"&&letzte.chips;
  return `<div class="narrow ve">
    ${VE.projekt?"":`<div class="ve-schritte">`+VE_SCHRITTE.map((t,i)=>`<span class="${i<VE.schritt?"an":""}"><i></i>${esc(t)}</span>`).join("")+`</div>`}
    <div class="ve-chat" id="veChat">${VE.verlauf.map(msg).join("")}
      ${VE.busy?`<div class="ve-b elio denkt"><span class="ve-p"><i></i><i></i><i></i></span>${esc(VE.busy)}</div>`:""}
      ${chips?`<div class="ve-chips">${chips.map(([a,t,p,v])=>`<button type="button" class="ve-chip${p?" p":""}" data-act="veC" data-a="${esc(a)}" data-v="${esc(v||"")}">${esc(t)}</button>`).join("")}</div>`:""}</div>
    <form class="ve-ein" data-ve-form onsubmit="return false"><button type="button" class="ve-kam" data-act="veC" data-a="foto" aria-label="Foto aufnehmen">${icon("cam")}</button>
      <input id="veText" type="text" autocomplete="off" placeholder="${VE.warte==="text"?"Antworten …":"Antworten oder korrigieren …"}" ${VE.busy?"disabled":""}>
      <button type="submit" class="ve-send" data-act="veC" data-a="senden" aria-label="Senden">${icon("chev")}</button></form></div>`; }
function veMale(){ veMerken(); if(VE&&VE.inElio&&window.__elioVt){ window.__elioVt.male(VE.busy); return; } if(nav.v!=="vtelio") return; render(); requestAnimationFrame(()=>{ const c=document.getElementById("veChat"); if(c){ const l=c.lastElementChild; if(l) l.scrollIntoView({block:"end",behavior:"smooth"}); } }); }

/* ---- KI: Entwurf mit Foto oder Anweisung aktualisieren ---- */
async function veUpdate(anweisung,bilder,warten){ VE.busy=warten||"Elio liest …"; veMale();
  let zuletzt=0; const fs=txt=>{ const n=(txt.match(/"t"\s*:\s*"(ls|rcd|rcbo|ge)"/g)||[]).length, jetzt=Date.now(); if(n&&jetzt-zuletzt>800){ zuletzt=jetzt; VE.busy=`${warten||"Elio liest …"} ${n} Gerät${n>1?"e":""} erkannt`; veMale(); } };
  try{ const j=await veKi(`Bisheriger Entwurf:\n${JSON.stringify({rahmen:VE.d.rahmen||{},zaehler:VE.d.zaehler||{},legende:VE.d.legende||{},reihen:VE.d.reihen,reihen_unklar:VE.d.reihen_unklar||[]})}\n\nNeue Information: ${anweisung}`,bilder,fs);
    /* vom Elektriker schon geklärte Plätze (gleiche Platznummer, gleicher Gerätetyp) bleiben geklärt */
    if(Array.isArray(j.reihen)){ VE.d._alt=VE.d.reihen.flat().filter(a=>(a.weiss||a.fiOk)&&a.nr); VE.d.reihen=j.reihen.filter(r=>Array.isArray(r)&&r.length).map(r=>r.map(g=>({...g,weiss:false,ausLegende:false}))); }
    if(j.legende&&typeof j.legende==="object") VE.d.legende=j.legende;
    if(Array.isArray(j.reihen)){ const alt=VE.d._alt||[]; veLegende({...VE.d,legende:{}}); VE.d.reihen.flat().forEach(g=>{ const w=alt.find(a=>a.nr===g.nr&&a.t===g.t); if(w&&w.weiss&&(!String(g.bez||"").trim()||g.bez===w.bez)){ g.bez=w.bez; g.weiss=true; } if(w&&w.fiOk&&!g.versorgt){ g.fiOk=true; g.speist=w.speist; } }); }
    delete VE.d._alt; veLegende(VE.d);
    if(j.rahmen&&typeof j.rahmen==="object") VE.d.rahmen={...(VE.d.rahmen||{}),...j.rahmen}; if(j.zaehler&&typeof j.zaehler==="object") VE.d.zaehler=j.zaehler;
    if(Array.isArray(j.reihen_unklar)) VE.d.reihen_unklar=j.reihen_unklar.filter(u=>u&&+u.reihe>=1).map(u=>({reihe:+u.reihe,grund:String(u.grund||"").slice(0,140)}));
    ["kunde_laut_foto","adresse_laut_foto"].forEach(k=>{ if(j[k]) VE.d[k]=String(j[k]).trim(); });
    VE.busy=false; return String(j.antwort||"Erledigt.").trim(); }
  catch(e){ VE.busy=false; VE.nochmal={anweisung,bilder,warten};
    veElio("Das hat gerade nicht geklappt: "+(e.message||"KI nicht erreichbar")+".",{chips:[["nochmal_senden",bilder&&bilder.length?`Nochmal senden (${bilder.length} Foto${bilder.length>1?"s":""})`:"Nochmal senden",1],...veChipsSchritt().map(c=>[c[0],c[1]])]}); veMale(); return null; } }
function veChipsSchritt(){ if(VE.projekt) return VE.offen?[["uebernehmen","Übernehmen",1],["verwerfen","Verwerfen"]]:[["foto","Foto schicken",1],["oeffnen","Zum Verteiler"]]; return VE.schritt===1?[["legende","Legende fotografieren",1],["keinelegende","Keine Legende"],["foto","Noch ein Foto vom Verteiler"]]:VE.schritt===2?[["weiter2","Weiter"]]:VE.schritt===3?[["kundesuche","Kunde suchen"]]:[["anlegen","Anlegen",1]]; }

async function veFoto(legende,detail){ const F=await kiFotos(!detail); if(!F.length) return; const B=[]; for(const f of F){ try{ B.push(await kiBild(f,1400)); }catch(e){} } if(!B.length) return;
  return veFotoVerarbeiten(B,legende,detail); }
/* Fotos, die über Elios „+“ angehängt wurden (Elio-Chat): wie oben, Legende/Detail aus dem Zusammenhang */
function veFotoUrls(urls,txt){ if(!VE||VE.busy||!urls||!urls.length) return; const t=String(txt||"");
  const detail=VE.warte==="unsicher"&&VE.frage?{ri:VE.frage.ri,pi:VE.frage.pi}:VE.warte==="reihe"&&VE.frage&&VE.frage.reihe?{reihe:VE.frage.reihe}:null, legende=!detail&&/legende|beschriftung|liste/i.test(t);
  if(t) veIch(t); return veFotoVerarbeiten(urls,legende,detail); }
async function veFotoVerarbeiten(B,legende,detail){
  for(const u of B) veIch("",await veDaumen(u)); const n=VE.d.reihen.length;
  VE.fotos=VE.fotos||[]; VE.fotosK=VE.fotosK||[]; const ab=VE.fotos.length+1; for(const u of B){ const mu=await veMittel(u); VE.fotos.push(mu); VE.fotosK.push(await veKlein(mu)); }
  const nrT=` (Foto${B.length>1?"s":""} Nr. ${B.length>1?`${ab} bis ${ab+B.length-1}`:ab} – für "foto" und "box")`;
  if(detail&&detail.reihe){ const r=detail.reihe; (VE.reiheGefragt=VE.reiheGefragt||[]).push(r);
    const a=await veUpdate(`Detailfoto${nrT} nur von Reihe ${r}. Trage Reihe ${r} komplett neu und genau ein: jedes Gerät mit eigenem Griff einzeln, mehrpolig nur bei gemeinsamem Griff, Aufdrucke genau, Lücken als leer. Setze für die Geräte dieser Reihe foto/box auf dieses Foto. Andere Reihen nicht ändern. Entferne Reihe ${r} aus reihen_unklar.`,B,`Elio liest Reihe ${r} …`);
    if(a==null) return; VE.frage=null; VE.warte=null; VE.scanFoto=ab; veElio(a,{karte:true,scan:ab}); veNaechsteFrage(); veMale(); return; }
  if(detail){ const g=VE.d.reihen[detail.ri]&&VE.d.reihen[detail.ri][detail.pi]; if(g){ g.gefragt=true; veLernNotiz(g); }
    const a=await veUpdate(`Detailfoto${nrT} vom Gerät in Reihe ${detail.ri+1}, Platz ${detail.pi+1}${g&&g.nr?` (Nr. ${g.nr})`:""}. Lies Aufdruck, Artikel, Charakteristik, Nennstrom, Polzahl bzw. Geräteart genau dieses Geräts ab und korrigiere nur dieses Gerät. Seine box/foto bleiben wie bisher.`,B,"Elio liest das Detailfoto …");
    if(a==null) return; veElio(a); veNaechsteFrage(); veMale(); return; }
  const anw=legende?`${B.length>1?"Die Fotos zeigen":"Das Foto zeigt"} die Legende bzw. Beschriftung des Verteilers. Ordne die Bezeichnungen zu und übernimm Kunde, Adresse und Verteilername, wenn sie draufstehen.${VE.kid?" Der Kunde ist schon bekannt – Kunde und Adresse im antwort-Text nicht erwähnen.":""} Im antwort-Text nur kurz sagen, was zugeordnet wurde – keine Liste offener Punkte, die frage ich danach einzeln ab.`
    :VE.schritt===1?`${B.length>1?"Neue Fotos":"Neues Foto"} vom Verteiler (ganzer Schrank, einzelne Reihen oder Typenschild). Ergänze bzw. korrigiere den Entwurf; schon erfasste Reihen nur ändern, wenn das Foto sie zeigt – Position über die Platznummern bestimmen.`
    :`Zusätzliches Foto zum Verteiler – nutze es, um Bezeichnungen oder Geräte zu ergänzen oder zu korrigieren.`;
  VE.scanFoto=legende?VE.scanFoto:ab; VE._legJetzt=!!legende;
  veFotoWeiter(await veUpdate(anw+nrT,B,legende?"Elio liest die Legende …":"Elio liest den Verteiler …")); }
/* Stand der Aufnahme für den Chat (Max 18.12.2026: „wo wird das gespeichert?“) – liegt an der letzten Karte im Elio-Chat, wird mit dem Chat
   abgeglichen und lässt sich in jeder App mit „Weiter“ fortsetzen (veFortsetzen). Fotos klein (veKlein), damit der Chat-Speicher nicht platzt. */
function veStand(){ if(!VE||(VE.projekt&&!VE.fertig)) return null; let d; try{ d=veSauber(VE.d); }catch(e){ return null; }
  return {v:1,d,kid:VE.kid||"",ort:VE.ort||"",schritt:VE.schritt,legOk:!!VE.legOk,fragN:VE.fragN||0,bezSammel:!!VE.bezSammel,scanFoto:VE.scanFoto||null,reiheGefragt:(VE.reiheGefragt||[]).slice(),
    fotos:(VE.fotosK||[]).slice(),fertig:VE.fertig?{gid:VE.fertig.gid,vId:VE.fertig.vId}:null,z:Date.now()}; }
function veFortsetzen(st){ if(!st||!st.d) return;
  VE={schritt:st.schritt||1,d:JSON.parse(JSON.stringify(st.d)),kid:st.kid||"",ort:st.ort||"",verlauf:[],busy:false,warte:null,neuK:null,fertig:st.fertig||null,
    fotos:(st.fotos||[]).slice(),fotosK:(st.fotos||[]).slice(),legOk:!!st.legOk,fragN:Math.max(0,(st.fragN||0)-1),bezSammel:!!st.bezSammel,scanFoto:st.scanFoto||null,reiheGefragt:(st.reiheGefragt||[]).slice(),inElio:!!window.__elioVt};
  if(VE.fertig){ VE.projekt=true; VE.schritt=5; veElio("Der Verteiler ist angelegt.",{chips:[["oeffnen","Verteiler öffnen",1]]}); veMale(); return; }
  const r=(VE.d.reihen||[]).length;
  if(VE.schritt===1){ veElio(r?"Weiter geht's – als Nächstes die Legende.":"Fotografier den offenen Verteiler – Abdeckung ab, möglichst gerade.",{karte:!!r,scan:r?VE.scanFoto:null,chips:r?veChipsSchritt():[["foto","Verteiler fotografieren",1]]}); veMale(); return; }
  if(VE.schritt===2){ veNaechsteFrage(); return; } if(VE.schritt===3){ veSchritt3(); return; } veSchritt4(); }
function veKlein(u){ return new Promise(ok=>{ const i=new Image(); i.onload=()=>{ const f=Math.min(1,560/Math.max(i.naturalWidth,i.naturalHeight)), c=document.createElement("canvas"); c.width=Math.round(i.naturalWidth*f); c.height=Math.round(i.naturalHeight*f); c.getContext("2d").drawImage(i,0,0,c.width,c.height); ok(c.toDataURL("image/jpeg",.62)); }; i.onerror=()=>ok(""); i.src=u; }); }
/* Foto für Anzeige und Ausschnitte in Elio: mittlere Größe reicht (spart Speicher) */
function veMittel(u){ return new Promise(ok=>{ const i=new Image(); i.onload=()=>{ const f=Math.min(1,900/Math.max(i.naturalWidth,i.naturalHeight)), c=document.createElement("canvas"); c.width=Math.round(i.naturalWidth*f); c.height=Math.round(i.naturalHeight*f); c.getContext("2d").drawImage(i,0,0,c.width,c.height); ok(c.toDataURL("image/jpeg",.78)); }; i.onerror=()=>ok(u); i.src=u; }); }
/* Ausschnitt eines Geräts als kleines Bild (Rückfrage) – nur wenn Elio weiß, wo es auf dem Foto sitzt */
function veAusschnitt(g){ const u=g&&g.foto&&VE.fotos&&VE.fotos[g.foto-1], b=g&&Array.isArray(g.box)&&g.box.length===4?g.box.map(Number):null; if(!u||!b) return "";
  const p=3, x=Math.max(0,b[0]-p), y=Math.max(0,b[1]-p), w=Math.min(100-x,b[2]+2*p), h=Math.min(100-y,b[3]+2*p);
  return `<span class="evt-aus" style="background-image:url('${u}');background-size:${(10000/Math.max(w,1)).toFixed(1)}% ${(10000/Math.max(h,1)).toFixed(1)}%;background-position:${w>=100?0:(x/(100-w)*100).toFixed(1)}% ${h>=100?0:(y/(100-h)*100).toFixed(1)}%;aspect-ratio:${Math.max(.35,Math.min(2.2,w/h*1.33)).toFixed(2)}"></span>`; }
/* gelernt wird, was bei Rückfragen herauskommt: Gerät + Antwort (ohne Kundenbezug) */
function veLernNotiz(g){ VE._lern=g?{t:g.t,artikel:g.artikel||"",geraet:g.geraet||""}:null; }
function veFotoWeiter(a){ if(a==null) return;
  if(VE.projekt){ VE.offen=true; veElio(a+"\n\nSo würde der Verteiler aussehen – übernehmen?",{karte:true,chips:veChipsSchritt()}); veMale(); return; }
  if(VE.schritt===2){ veElio(a,{karte:true,scan:VE.scanFoto||null}); veNaechsteFrage(); return; }
  /* Max 18.12.2026: Elio arbeitet es durch – nach der Legende geht es von selbst mit den Rückfragen weiter */
  if(VE.schritt===1&&VE._legJetzt&&(VE.d.reihen||[]).length){ VE._legJetzt=false; VE.legOk=true; veElio(a,{karte:true,scan:VE.scanFoto||null}); veSchritt2(); veMale(); return; }
  veElio(a,{karte:true,scan:VE.scanFoto||null,chips:veChipsSchritt()}); veMale(); }

/* Rückfragen zählen (Box-Kopf „Rückfrage 2 von 5“) – Rest grob geschätzt, wächst nur, wenn wirklich neue Fragen entstehen */
function veRest(){ const A=VE.d.reihen.flat(), off=A.filter(veOffen).length, U=Array.isArray(VE.d.reihen_unklar)?VE.d.reihen_unklar.filter(u=>u&&!(VE.reiheGefragt||[]).includes(+u.reihe)).length:0;
  return U+A.filter(g=>g.unsicher&&!g.gefragt&&g.t!=="leer"&&g.t!=="kl").length+veFiBloecke(VE.d).filter(b=>!b.g.fiOk&&b.K.length).length+(off?(off>3&&!VE.bezSammel?1:Math.min(off,3)):0)+((VE.d.rahmen||{}).name?0:1); }
/* Wo sitzt ein Gerät – in Worten statt Platznummern (Max 18.12.2026: „25 bis 36, damit kann keiner was anfangen“): „Reihe 2, 4. von links“ */
function vePos(g){ let r=-1,p=0; (VE.d.reihen||[]).some((R,i)=>{ let n=0; return R.some(x=>{ if(x.t==="leer"||x.t==="kl") return false; n++; if(x===g){ r=i; p=n; return true; } return false; }); }); return [r,p]; }
function veWo(g){ const [r,p]=vePos(g); return r<0?"":`Reihe ${r+1}, ${p}. von links`; }
function veWoGrp(K){ const M={}; K.forEach(g=>{ const [r,p]=vePos(g); if(r>=0) (M[r]=M[r]||[]).push(p); });
  return Object.entries(M).map(([r,P])=>{ const a=Math.min(...P), b=Math.max(...P), alle=(VE.d.reihen[+r]||[]).filter(x=>x.t!=="leer"&&x.t!=="kl").length;
    return P.length===alle?`ganze Reihe ${+r+1}`:a===b?`Reihe ${+r+1}, ${a}. von links`:`Reihe ${+r+1}, ${a}. bis ${b}. von links`; }).join(" und "); }
function veNr(){ const tot=Math.max((VE.fragN||0)+veRest(),(VE.fragN||0)+1); VE.fragN=(VE.fragN||0)+1; return `${VE.fragN} von ${tot}`; }
/* Schritt 2: offene Plätze nacheinander klären */
function veReiheUnklar(){ const U=Array.isArray(VE.d.reihen_unklar)?VE.d.reihen_unklar:[]; VE.reiheGefragt=VE.reiheGefragt||[];
  return U.find(u=>u&&+u.reihe>=1&&+u.reihe<=(VE.d.reihen||[]).length&&!VE.reiheGefragt.includes(+u.reihe))||null; }
function veNaechsteFrage(){
  if(VE.schritt===2){
    { const u=veReiheUnklar(); if(u){ const r=+u.reihe; VE.frage={reihe:r}; VE.warte="reihe";
        veElio(`**Reihe ${r}** kann ich nicht sicher erkennen${u.grund?` – ${String(u.grund).replace(/\.$/,"")}`:""}. Fotografier bitte nur diese Reihe von nah und gerade, dann trage ich sie genau ein.`,
          {nr:veNr(),chips:[["reihefoto",`Reihe ${r} fotografieren`,1],["reiheok","Stimmt so"],["reiheweg","Später"]]}); veMale(); return; } }
    { let ui=-1,uj=-1; VE.d.reihen.some((r,i)=>r.some((g,j)=>{ if(g.unsicher&&!g.gefragt&&g.t!=="leer"&&g.t!=="kl"){ ui=i; uj=j; return true; } return false; }));
      if(ui>=0){ const g=VE.d.reihen[ui][uj], art=g.t==="rcd"?"FI":g.t==="rcbo"?"FI/LS":g.t==="ge"?"Gerät":"Automat"; VE.frage={ri:ui,pi:uj,unsicher:true}; VE.warte="unsicher";
        const vs=Array.isArray(g.vorschlaege)?g.vorschlaege.slice(0,3):[];
        veElio(vs.length?`**${veWo(g)}**: Was für ein Gerät ist das? Ich tippe auf **${vs[0]}**.`:`**${art} in ${veWo(g)}**: Den Aufdruck kann ich nicht sicher lesen${g.in?` – ich lese ${g.char||""}${g.in}`:""}. Mach bitte ein Foto aus etwa 15 cm, so dass der Aufdruck scharf ist.`,
          {kd:veAusschnitt(g)?`<div class="evt-frage">${veAusschnitt(g)}</div>`:null,nr:veNr(),chips:[...vs.map(v=>["geraetart",v,"",v]),["detail",vs.length?"Näher fotografieren":"Foto machen",!vs.length],...(!vs.length&&g.in?[["unsicherok",`Ja, ${g.char||""}${g.in}`]]:[]),["unsicherweg","Später"]]}); veMale(); return; } }
    const fb=veFiBloecke(VE.d).find(b=>!b.g.fiOk&&b.K.length);
    if(fb){ const r=fb.g, nb=veNrBereich(fb.K); VE.fiFrage=r; VE.warte="fi";
      veElio(`**FI in ${veWo(r)}** (${r.in||40} A / ${r.idn||30} mA${r.typ?" Typ "+r.typ:""}) – ich ordne ihm die **${fb.K.length} Automaten ${fb.links?"links davor":"rechts danach"}** zu (${veGrpText(fb.K)}; ${veWoGrp(fb.K)})${r.legende?` – so steht es auch auf der Legende`:""}. Passt das? Schau kurz, wo Kammschiene und Brücken vom FI-Ausgang hingehen.`,
        {nr:veNr(),chips:[["fiok","Passt",1],["fiwechsel",fb.links?"Nein, die danach":"Nein, die davor"],["fianders","Anders – sag ich dir"]]}); veMale(); return; }
    { const off=VE.d.reihen.flat().filter(veOffen); if(off.length>3&&!VE.bezSammel){ const nr=veNr(); VE.bezSammel=true; VE.frage=null; VE.warte="bezalle";
        veElio(`**${off.length} Stromkreise** haben keine Bezeichnung${VE.legOk?" – auch nicht auf der Legende":""}. Willst du sie jetzt durchgehen?`,{nr,chips:[["alleunbekannt","Unbekannt lassen",1],["bezdurch","Jetzt durchgehen"],["alleres","Alle Reserve"]]}); veMale(); return; } }
    let ri=-1,pi=-1; VE.d.reihen.some((r,i)=>r.some((g,j)=>{ if(veOffen(g)){ ri=i; pi=j; return true; } return false; }));
    if(ri>=0&&!VE.einzeln){ /* mehrere unbeschriftete Automaten nebeneinander: einmal fragen */
      const R=VE.d.reihen[ri]; let bis=pi; while(bis+1<R.length&&veOffen(R[bis+1])) bis++;
      if(bis>pi){ const G=R.slice(pi,bis+1), a=G[0].nr, z=G[G.length-1].nr, w=[...new Set(G.map(g=>g.in?`${g.char||""}${g.in}`:"?"))].join("/");
        VE.frage={ri,pi,bis}; VE.warte="bezgrp";
        veElio(`**${veWoGrp(G)}**: ${G.length} Automaten ${w} ohne Bezeichnung. Was ist das?`,{nr:veNr(),chips:[["grpres","Alle Reserve",1],["grpeinzeln","Einzeln durchgehen"],["grpunb","Unbekannt lassen"]]}); veMale(); return; } }
    if(ri>=0){ const g=VE.d.reihen[ri][pi]; VE.frage={ri,pi}; VE.warte="bez";
      veElio(`Was hängt an **${veWo(g)}** (${g.t==="rcbo"?"FI/LS ":"Automat "}${g.in?`${g.char||""}${g.in}`:"Wert nicht lesbar"}${+g.pole===3?", 3-polig":""})?${g.bez&&g.unsicher?` Ich hab „${g.bez}“ gelesen, bin mir aber nicht sicher.`:""}`,
        {nr:veNr(),kd:veAusschnitt(g)?`<div class="evt-frage">${veAusschnitt(g)}</div>`:null,chips:[...(g.bez&&g.unsicher?[["bezok",`Ja, „${g.bez.slice(0,18)}“`,1]]:[]),["bez","Reserve","","Reserve"],["unbekannt","Unbekannt lassen"],["alleunbekannt","Rest unbekannt lassen"]]}); veMale(); return; }
    VE.frage=null;
    if(!(VE.d.rahmen||(VE.d.rahmen={})).name){ VE.warte="name"; veElio("Alle Plätze sind geklärt. Wie heißt der Verteiler?",{nr:veNr(),chips:(veRahmen(VE.d).art==="hv"?["HV","Zählerschrank","HV Allgemein"]:["UV EG","UV KG","UV OG","HV"]).map(n=>["name",n,"",n])}); veMale(); return; }
    veSchritt3(); return; }
}
function veSchritt2(){ VE.schritt=2; VE.warte=null; VE.fragN=0; if(VE.inElio){ const r=veRest(); veElio(r?`Jetzt gehen wir kurz durch, was ich nicht sicher weiß – ${r===1?"eine Frage":`etwa ${r} Fragen`}.`:"Alles klar, ich hab alles."); veNaechsteFrage(); return; } const z=veZahl(VE.d), uns=VE.d.reihen.flat().filter(g=>g.unsicher&&g.t!=="leer").map(g=>g.nr).filter(Boolean);
  veElio(`Gut, ich hab **${z.reihen} Reihe${z.reihen===1?"":"n"}** mit ${z.fi} FI und ${z.sk} Automaten – ${veRahmenText(VE.d)}.${z.offen?` ${z.offen===1?"Ein Platz ist":z.offen+" Plätze sind"} noch ohne Bezeichnung – die gehen wir kurz durch.`:""}${uns.length?(VE.inElio?` ${uns.length===1?"Ein Gerät":uns.length+" Geräte"} konnte ich nicht sicher lesen – die schauen wir uns zuerst an.`:` ${uns.length===1?"Bei einem Gerät":`Bei ${uns.length} Geräten`} konnte ich die Werte nicht sicher lesen – schau in der Zeichnung kurz drüber.`):""} Korrigieren kannst du jederzeit unten, auch per Sprache („tausch Reihe 2 und 3“, „ist Aufputz“, „Geräte sind Schneider“).`,{karte:true});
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
    {chips:VE.d.kunde_laut_foto?[["kneu","Neu anlegen",1],["kliste","Aus der Kundenliste"]]:[["kliste","Aus der Kundenliste",1],["kneu","Neuer Kunde"]]}); veMale(); }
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
    {karte:true,chips:[["anlegen","Verteiler anlegen",1],["umbenennen","Name ändern"],["kandere","Anderer Kunde"]]}); veMale(); }
function veAnlegen(){ try{ const k=kundeOf(VE.kid); if(!k) throw new Error("Kunde fehlt");
    const ort=VE.ort&&!String(VE.ort).startsWith("k:")?VE.ort:"k:"+k.id, g=ecGeb(ort), vId=uid(), wer=(n=>legTeam().includes(n)?n:"")(ME.name||(META.profil&&META.profil.name)||""), r=VE.d.rahmen||{};
    g.verteiler.push({id:vId,name:r.name||"Verteiler",netz:r.netz||"",stand:ecHeute(),ersteller:wer,...veRahmen(VE.d)}); ecGebSpeichern(g);
    const L=vtL(g.id,vId); if(!L) throw new Error("Verteiler ließ sich nicht anlegen");
    L.eintraege=veEintraege(VE.d).map(e=>{ delete e._ohne; return e; }); legSpeichern(L);
    const z=veZahl(VE.d); VE.fertig={gid:g.id,vId}; VE.projekt=true; VE.schritt=5; VE.basis=JSON.stringify(VE.d); veEntwurfWeg();
    try{ if(window.elioAktivitaet) elioAktivitaet({t:"Verteiler aufgenommen",sub:`${r.name||"Verteiler"} · ${ecOrt(g.ortId).titel} · ${z.sk} Stromkreise`}); }catch(_){}
    veElio(`Ist angelegt: **${r.name||"Verteiler"}** bei ${ecOrt(g.ortId).titel} – ${z.fi} FI, ${z.sk} Stromkreise. Dieser Chat bleibt beim Verteiler: Du kannst jederzeit über „Mit Elio“ im Verteiler weitermachen, Fotos schicken oder Änderungen sagen.`,{chips:[["oeffnen","Verteiler öffnen",1],["nochmal","Noch einen Verteiler aufnehmen"]]}); }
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
  if(w==="fitext"&&VE.fiFrage){ const r=VE.fiFrage, m=/(\d+)\s*(?:-|–|bis)\s*(\d+)/.exec(t);
    if(m){ r.versorgt=`${m[1]}-${m[2]}`; delete r.speist; r.speist=veSpeistLinks(r)?"links":"rechts"; r.fiOk=true; VE.fiFrage=null; VE.warte=null; veElio("Übernommen.",{karte:true}); veNaechsteFrage(); veMale(); return; }
    const a=await veUpdate(`Der Elektriker sagt zum FI auf Nr. ${r.nr}: „${t}“. Setze bei diesem RCD "versorgt" auf die Platznummern der Automaten, die er versorgt.`,[],"Elio ändert …"); if(a==null) return;
    VE.d.reihen.flat().forEach(g=>{ if(g.t==="rcd"&&g.nr===r.nr){ g.fiOk=true; delete g.speist; g.speist=veSpeistLinks(g)?"links":"rechts"; } }); VE.fiFrage=null; VE.warte=null; veElio(a,{karte:true}); veNaechsteFrage(); veMale(); return; }
  if(w==="bezgrp"&&VE.frage&&VE.frage.bis!=null&&t.split(/\s+/).length<=5){ VE.d.reihen[VE.frage.ri].slice(VE.frage.pi,VE.frage.bis+1).forEach(g=>{ g.bez=t; g.weiss=true; }); veElio("Eingetragen.",{karte:false}); veNaechsteFrage(); veMale(); return; }
  if(w==="bez"&&VE.frage&&!/\b(tausch|verschieb|lösch|entfern|reihe\s+\d|platz\s+\d|ändere|füg|neu)\b/i.test(t)&&t.split(/\s+/).length<=5){
    const g=VE.d.reihen[VE.frage.ri][VE.frage.pi]; g.bez=t; g.unsicher=false; g.weiss=true; veElio("Eingetragen.",{karte:false}); veNaechsteFrage(); veMale(); return; }
  if(w==="unsicher"&&VE.frage){ const f=VE.frage, g=VE.d.reihen[f.ri][f.pi]; if(g) g.gefragt=true;
    const a=await veUpdate(`Der Elektriker sagt zum Gerät in Reihe ${f.ri+1}, Platz ${f.pi+1}${g&&g.nr?` (Nr. ${g.nr})`:""}: „${t}“. Korrigiere nur dieses Gerät, setze unsicher auf false.`,[],"Elio ändert …"); if(a==null) return;
    veLernen(`Gerät${g&&g.artikel?` mit Aufdruck ${g.artikel}`:""}${g&&g.t?` (erkannt als ${g.t})`:""}: Elektriker sagt „${t}“`); VE.frage=null; VE.warte=null; veElio(a); veNaechsteFrage(); veMale(); return; }
  const a=await veUpdate(`Der Elektriker sagt: „${t}“`,[],"Elio ändert …"); if(a==null) return;
  if(VE.schritt>=1&&!VE.projekt&&t.split(/\s+/).length>=3) veLernen(`Korrektur bei einer Aufnahme: „${t}“`);
  if(VE.projekt){ VE.offen=true; veElio(a+"\n\nSo würde der Verteiler aussehen – übernehmen?",{karte:true,chips:veChipsSchritt()}); veMale(); return; }
  veElio(a,{karte:true}); if(VE.schritt===1) VE.verlauf[VE.verlauf.length-1].chips=veChipsSchritt(); else if(VE.schritt===2) veNaechsteFrage(); else if(VE.schritt===4) VE.verlauf[VE.verlauf.length-1].chips=veChipsSchritt(); veMale(); }
function veChip(a,v,t){ if(!VE||VE.busy) return;
  if(a==="foto"){ veFoto(false); return; }
  if(a==="detail"&&VE.frage){ veFoto(false,{ri:VE.frage.ri,pi:VE.frage.pi}); return; }
  if(a==="neuvt"){ veIch(t); veFotoAufruf(kundeOf(VE.kid)); veMale(); return; }
  if(a==="altvt"){ veIch(t); const [gid,vId]=String(v).split("~"); const k=VE.kid; veLaden(gid,vId); if(!VE) return; VE.inElio=!!window.__elioVt; VE.fotos=[]; VE.kid=VE.kid||k;
    veElio(`Gut, ich übernehme **${t}**. Schick mir Fotos oder sag, was sich geändert hat – ich zeige dir die Änderung erst als Vorschau.`,{karte:true,chips:[["foto","Foto schicken",1],["oeffnen","Zum Verteiler"]]}); veMale(); return; }
  if(a==="nochmal_senden"&&VE.nochmal){ const n=VE.nochmal; VE.nochmal=null; veUpdate(n.anweisung,n.bilder,n.warten).then(veFotoWeiter); return; } if(a==="legende"){ veFoto(true); return; } if(a==="senden"){ const i=document.getElementById("veText"); const x=i?i.value:""; if(i) i.value=""; veText(x); return; }
  veIch(t);
  if(a==="keinelegende"){ if(!VE.d.reihen.length){ veElio("Ich hab noch keine Reihe. Fotografier zuerst den Verteiler.",{chips:[["foto","Verteiler fotografieren",1]]}); veMale(); return; } VE.legOk=true; veSchritt2(); veMale(); return; }
  if(a==="fertigfotos"){ if(!VE.d.reihen.length){ veElio("Ich hab noch keine Reihe. Fotografier zuerst den Verteiler.",{chips:[["foto","Verteiler fotografieren",1]]}); veMale(); return; } veSchritt2(); veMale(); return; }
  if(a==="geraetart"&&VE.frage){ const g=VE.d.reihen[VE.frage.ri][VE.frage.pi]; g.gefragt=true; g.unsicher=false; veLernNotiz(g);
    const was=Object.keys(VE_GE_RE).find(k=>VE_GE_RE[k].test(v)); g.t="ge"; if(was) g.geraet=was; if(!g.bez) g.bez=v;
    veLernen(`Gerät, das Elio für „${(g.vorschlaege||[])[0]||"?"}“ hielt${g.artikel?` (Aufdruck ${g.artikel})`:""}: laut Elektriker „${v}“`); VE.frage=null; VE.warte=null; veNaechsteFrage(); return; }
  if(a==="unsicherok"&&VE.frage){ const g=VE.d.reihen[VE.frage.ri][VE.frage.pi]; g.gefragt=true; g.unsicher=false; VE.frage=null; VE.warte=null; veNaechsteFrage(); return; }
  if(a==="unsicherweg"&&VE.frage){ const g=VE.d.reihen[VE.frage.ri][VE.frage.pi]; g.gefragt=true; VE.frage=null; VE.warte=null; veNaechsteFrage(); return; }
  if(a==="bez"||a==="bezok"||a==="unbekannt"){ const f=VE.frage; if(f){ const g=VE.d.reihen[f.ri][f.pi]; if(a==="bez") g.bez=v; if(a==="unbekannt"&&!g.bez) g.bez=""; g.unsicher=false; g.weiss=true; } veNaechsteFrage(); return; }
  if((a==="fiok"||a==="fiwechsel")&&VE.fiFrage){ const r=VE.fiFrage, l=veSpeistLinks(r); r.speist=(a==="fiok")===l?"links":"rechts"; r.fiOk=true; VE.fiFrage=null; VE.warte=null; if(a!=="fiok"||!VE.inElio) veElio(a==="fiok"?"Gut, übernommen.":"Geändert.",{karte:a!=="fiok"}); veNaechsteFrage(); return; }
  if(a==="fianders"){ VE.warte="fitext"; veElio("Sag mir, welche Automaten an diesem FI hängen – z. B. „13 bis 27“ oder „die obere Reihe und die drei links“."); veMale(); return; }
  if(a==="grpres"||a==="grpunb"||a==="grpeinzeln"){ const f=VE.frage; if(f&&f.bis!=null){ const G=VE.d.reihen[f.ri].slice(f.pi,f.bis+1);
      if(a==="grpeinzeln"){ VE.einzeln=true; VE.frage=null; veNaechsteFrage(); VE.einzeln=false; return; }
      G.forEach(g=>{ g.bez=a==="grpres"?"Reserve":""; g.weiss=true; }); } veNaechsteFrage(); return; }
  if(a==="bezdurch"){ VE.warte=null; veNaechsteFrage(); return; }
  if(a==="alleres"){ VE.d.reihen.flat().forEach(g=>{ if(veOffen(g)){ g.bez="Reserve"; g.weiss=true; g.unsicher=false; } }); veNaechsteFrage(); return; }
  if(a==="alleunbekannt"){ VE.d.reihen.flat().forEach(g=>{ if(veOffen(g)){ g.weiss=true; g.unsicher=false; } }); veNaechsteFrage(); return; }
  if(a==="name"){ (VE.d.rahmen||(VE.d.rahmen={})).name=v; VE.warte=null; veSchritt3(); return; }
  /* Kunde (+ Standort) aus der Kundenliste gewählt – Liste zeigt Elio drüben (Kundendatenbank der App), Wert „kid|ort“ */
  if(a==="reihefoto"&&VE.frage&&VE.frage.reihe){ veFoto(false,{reihe:VE.frage.reihe}); return; }
  if((a==="reiheok"||a==="reiheweg")&&VE.frage&&VE.frage.reihe){ const r=VE.frage.reihe; (VE.reiheGefragt=VE.reiheGefragt||[]).push(r);
    if(a==="reiheok") VE.d.reihen_unklar=(VE.d.reihen_unklar||[]).filter(u=>+u.reihe!==r); VE.frage=null; VE.warte=null; veNaechsteFrage(); return; }
  if(a==="kwahlst"){ const [kid,ort]=String(v||"").split("|"); if(!kundeOf(kid)){ veElio("Den Kunden finde ich hier nicht – versuch es nochmal.",{chips:[["kliste","Aus der Kundenliste",1]]}); veMale(); return; }
    VE.kid=kid; VE.vorschlag=null; VE.ort=ort||""; if(ort) veSchritt4(); else veStandortFrage(); return; }
  if(a==="kliste"){ VE.kid=""; VE.ort=""; VE.schritt=3; VE.warte="kunde"; veElio("Schreib mir den Namen oder Ort des Kunden."); veMale(); return; }   /* Rückfall ohne Liste */
  if(a==="kja"){ veKundeGewaehlt(VE.vorschlag); return; } if(a==="kwahl"){ veKundeGewaehlt(v); return; }
  if(a==="kandere"||a==="kundesuche"){ VE.kid=""; VE.ort=""; VE.schritt=3; VE.warte="kunde"; veElio("Schreib mir den Namen oder Ort des Kunden."); veMale(); return; }
  if(a==="kneu"){ veNeuKunde(); return; }
  if(a==="kadr"){ VE.neuK.adr=v; VE.warte=null; veElio("Privat oder gewerblich?",{chips:[["kart","Privat",1,"privat"],["kart","Gewerblich","","gewerbe"]]}); veMale(); return; }
  if(a==="kart"){ veKundeAnlegen(v); return; }
  if(a==="swahl"){ VE.ort=v; veSchritt4(); return; }
  if(a==="umbenennen"){ VE.warte="umbenennen"; veElio("Wie soll der Verteiler heißen?"); veMale(); return; }
  if(a==="weiter2"){ veNaechsteFrage(); return; }
  if(a==="anlegen"){ veAnlegen(); return; }
  if(a==="oeffnen"&&VE.fertig){ const x=VE.fertig, el=VE.inElio; veMerken(true); VE=null; if(el&&window.__elioVt) window.__elioVt.zu(); vtOeffnen(x.gid,x.vId); return; }
  if(a==="uebernehmen"&&VE.projekt){ veAnwenden(); return; }
  if(a==="verwerfen"&&VE.projekt){ try{ VE.d=JSON.parse(VE.basis); }catch(e){} VE.offen=false; veElio("Verworfen – der Verteiler bleibt wie er war.",{chips:veChipsSchritt()}); veMale(); return; }
  if(a==="nochmal"){ const kid=VE.kid, ort=VE.ort; veStart(kid,ort); return; } }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="veC"]'); if(!b) return; e.preventDefault(); e.stopPropagation(); veChip(b.dataset.a,b.dataset.v,b.textContent.trim()); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.id==="veText"){ e.preventDefault(); const x=e.target.value; e.target.value=""; veText(x); } });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="veStart"]'); if(!b) return; e.preventDefault(); e.stopPropagation(); veStart(typeof AW!=="undefined"&&AW?AW.kid:"",typeof AW!=="undefined"&&AW?AW.ort:""); },true);

/* ===== Elio als Projektmitarbeiter am Verteiler (Max 09.12.2026) =====
   Der Chat gehört zum Verteiler (v.elio im Gebäude, damit beim Kunden): jederzeit fortsetzen, Fotos schicken, Änderungen sagen.
   Änderungen zeigt Elio erst als Vorschau; „Übernehmen“ schreibt sie in den Verteiler. Vorhandene Einträge behalten ihre ID (Messwerte und Prüfungen hängen daran).
   VORMERKEN (Max 09.12.2026): Kundendaten (Name, Adresse) von Fotos liest im Test Claude – später soll das nur über die Firmen-KI laufen, ohne Claude. */
function veDaumen(u){ return new Promise(ok=>{ const i=new Image(); i.onload=()=>{ const f=Math.min(1,360/Math.max(i.naturalWidth,i.naturalHeight)), c=document.createElement("canvas"); c.width=Math.round(i.naturalWidth*f); c.height=Math.round(i.naturalHeight*f); c.getContext("2d").drawImage(i,0,0,c.width,c.height); ok(c.toDataURL("image/jpeg",.6)); }; i.onerror=()=>ok(""); i.src=u; }); }
const veSauber=d=>JSON.parse(JSON.stringify(d,(k,v)=>k.startsWith("_")?undefined:v));
let VE_MT=0;
function veMerken(sofort){ if(!VE) return; clearTimeout(VE_MT); const tu=()=>{ if(!VE) return;
    const dat={d:veSauber(VE.d),verlauf:(()=>{ let n=0; return VE.verlauf.slice(-120).reverse().map(m=>({von:m.von,text:m.text||"",bild:m.bild&&String(m.bild).length<60000&&n++<24?m.bild:"",karte:!!m.karte})).reverse(); })(),kid:VE.kid,ort:VE.ort,stand:Date.now()};
    if(VE.fertig){ const g=DB.gebaeude.get(VE.fertig.gid), v=g&&g.verteiler.find(x=>x.id===VE.fertig.vId); if(!v) return; v.elio=dat; ecGebSpeichern(g); }
    else { try{ localStorage.setItem("irrgang_elio_entwurf",JSON.stringify({...dat,schritt:VE.schritt})); }catch(e){} } };
  if(sofort) tu(); else VE_MT=setTimeout(tu,1200); }
function veEntwurfWeg(){ try{ localStorage.removeItem("irrgang_elio_entwurf"); }catch(e){} }
function veEntwurfHolen(){ if(nav.g) return; let x=null; try{ x=JSON.parse(localStorage.getItem("irrgang_elio_entwurf")||"null"); }catch(e){} if(!x||!x.d) return;
  VE={schritt:x.schritt||1,d:x.d,kid:x.kid||"",ort:x.ort||"",verlauf:x.verlauf||[],busy:false,warte:null,neuK:null,fertig:null};
  VE.verlauf.push({von:"elio",text:"Da waren wir stehen geblieben – mach einfach weiter.",chips:veChipsSchritt()}); }
/* Verteiler aus der App in den Entwurf übersetzen (wenn Elio einen Verteiler übernimmt, den er nicht selbst aufgenommen hat) */
function veAusL(L){ const R=legReihen(L), reihen=R.map(r=>{ const A=[];
    r.alle.forEach(([e])=>{ const p=String(e.schutz||"");
      if(e.art==="res"){ const v=A[A.length-1]; if(v&&v.t==="leer") v.te++; else A.push({t:"leer",te:1}); return; }
      if(e.art==="kl"){ A.push({t:"kl",farbe:e.farbe||"n",...(e.gk?{gk:e.gk}:{}),...(e.rand?{rand:e.rand}:{})}); return; }
      if(e.art==="rcd"){ const m=/(\d+)\s*A.*?(\d+)\s*mA(?:.*?Typ\s*([A-Za-z]+))?/.exec(p)||[]; A.push({t:"rcd",in:+m[1]||40,idn:+m[2]||30,typ:m[3]||"A",te:legTE(e,L),artikel:e.mat||"",speist:e.speist==="links"?"links":"rechts",fiOk:true}); return; }
      if(e.art==="sk"){ const m=/([BCDK])\s*(\d+)/i.exec(p)||[]; A.push({t:legIstRcbo(e)?"rcbo":"ls",char:(m[1]||"B").toUpperCase(),in:+m[2]||0,pole:+e.pole||1,bez:e.bez==="?"?"":e.bez||"",artikel:e.mat||"",weiss:!!(e.bez&&e.bez!=="?"),te:legTE(e,L)}); return; }
      A.push({t:"ge",geraet:"sonstiges",bez:e.bez||"",artikel:e.mat||"",te:legTE(e,L)}); });
    return A; });
  const zs=L.zs, b=zs&&zs.bedarf||{};
  return {rahmen:{art:L.art||"uv",montage:L.montage||"up",hersteller_geraete:L.gerHerst||"Hager",typenschild:zs&&zs.modell?zs.modell.hnr:"",name:L.titel||""},zaehler:L.art==="hv"?{hh:+b.hh||0,allg:+b.allg||0,wp:+b.wp||0,wb:+b.wb||0,pv:+b.pv||0,gew:+b.gew||0,res:+b.res||0}:{},legende:{},reihen}; }
function veLaden(gid,vId){ const g=DB.gebaeude.get(gid), v=g&&g.verteiler.find(x=>x.id===vId), L=v&&vtL(gid,vId); if(!L) return;
  const x=v.elio, k=L.kundeId&&kundeOf(L.kundeId);
  VE={schritt:5,projekt:true,d:x&&x.d?x.d:veAusL(L),kid:L.kundeId||(x&&x.kid)||"",ort:g.ortId,verlauf:x&&x.verlauf?x.verlauf.slice():[],busy:false,warte:null,neuK:null,fertig:{gid,vId},offen:false};
  if(!x||!x.d) VE.d=veAusL(L); else { const frisch=veAusL(L); VE.d.reihen=frisch.reihen; }   /* der Verteiler kann sich inzwischen in der App geändert haben – er ist maßgeblich */
  veLegende(VE.d); VE.basis=JSON.stringify(VE.d);
  VE.verlauf.push({von:"elio",text:`${x?"Weiter geht's":"Ich bin dabei"} – **${L.titel||"Verteiler"}**${k?` bei ${k.name}`:""}. Schick mir Fotos oder sag, was sich geändert hat (z. B. „Nr. 57 ist jetzt Wallbox, C32 3-polig“). Ich zeige dir die Änderung, du übernimmst sie.`,karte:true,chips:veChipsSchritt()}); }
function veVtOeffnen(gid,vId){ if(!veKiDa()){ toast("Elio braucht die KI – Claude-Key in Elio hinterlegen oder Firmen-KI einrichten"); return; } VE=null; veLaden(gid,vId); if(!VE) return;
  if(window.__elioVt){ const alt=VE.verlauf; VE.inElio=true; VE.fotos=[]; VE.verlauf=[]; window.__elioVt.start(null); alt.slice(-12).forEach(m=>m.von==="ich"?veIch(m.text,m.bild):veElio(m.text,{karte:m.karte})); veElio("Mach einfach weiter – Fotos schicken oder sagen, was sich geändert hat.",{chips:veChipsSchritt()}); veMale(); return; }
  go({v:"vtelio",g:gid,id:vId}); }
/* Übernehmen: neue Einträge aus dem Entwurf, an gleicher Stelle mit gleicher Art und Absicherung bleibt der alte Eintrag samt ID (nur Bezeichnung neu) */
function veAnwenden(){ try{ const f=VE.fertig, L=vtL(f.gid,f.vId); if(!L) throw new Error("Verteiler nicht gefunden");
    const PA=legPlaetze(L), key=(p,e)=>p?`${p.r}:${p.von}:${e.art}`:"", M={}; legE(L).forEach(e=>{ const k=key(PA[e.id],e); if(k) M[k]=e; });
    const neu=veEintraege(VE.d), PN=legPlaetze({...L,eintraege:neu}); let gleich=0, ge=0;
    L.eintraege=neu.map(e=>{ delete e._ohne; const o=M[key(PN[e.id],e)];
      if(o&&String(o.schutz||"")===String(e.schutz||"")&&legTE(o,L)===legTE(e,L)){ gleich++; const k={...o}; if(e.art==="sk"||e.art==="ge") k.bez=e.bez; if(e.umbruch) k.umbruch=true; else delete k.umbruch; if(e.speist) k.speist=e.speist; else delete k.speist; return k; }
      if(o){ e.id=o.id; ge++; } return e; });
    L.reihen=Math.max(+L.reihen||0,(VE.d.reihen||[]).length); legSpeichern(L);
    try{ if(window.elioAktivitaet) elioAktivitaet({t:"Verteiler geändert",sub:`${L.name||"Verteiler"}${ge?` · ${ge} Gerät${ge>1?"e":""} ersetzt`:""}`}); }catch(_){}
    VE.basis=JSON.stringify(VE.d); VE.offen=false; veElio(`Übernommen.${ge?` ${ge} Gerät${ge>1?"e":""} ersetzt.`:""}`,{chips:veChipsSchritt()}); }
  catch(e){ veElio("Übernehmen ging nicht: "+(e.message||e),{chips:veChipsSchritt()}); } veMale(); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="veVt"]'); if(!b) return; e.preventDefault(); e.stopPropagation(); veVtOeffnen(nav.g,nav.id); },true);
