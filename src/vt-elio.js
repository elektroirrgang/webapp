/* ===== Verteiler mit Elio aufnehmen (Max 09.12.2026) =====
   Geführter Ablauf wie mit einem Kollegen: 1 Fotos Reihe für Reihe · 2 Lücken klären · 3 Kunde · 4 Zusammenfassung und Anlegen.
   Die App führt durch die Schritte, die KI liest Fotos und versteht freie Korrekturen („tausch die Zählerreihe nach oben“).
   KI: der Claude-Key aus Elio (Testmodus), sonst die Firmen-KI (ki.js). Angelegt wird über vtAusZeilen (wie „Liste einfügen“). */
let VE=null;
const veKey=()=>{ try{ return localStorage.getItem("elio_claude_key")||""; }catch(e){ return ""; } };
const veModell=()=>{ try{ let m=localStorage.getItem("elio_claude_model"); if(!m||m==="claude-sonnet-4-5") m="claude-sonnet-5-5"; return m; }catch(e){ return "claude-sonnet-5-5"; } };
const veKiDa=()=>!!veKey()||(typeof kiAn==="function"&&kiAn());
const VE_SCHRITTE=["Fotos","Prüfen","Kunde","Anlegen"];

const VE_SYSTEM=`Du hilfst einem Elektriker von Elektro Irrgang, die Bestückung eines bestehenden Verteilers zu erfassen.
Du bekommst den bisherigen Entwurf als JSON und eine neue Information: ein Foto und/oder eine Anweisung. Gib den vollständigen, aktualisierten Entwurf zurück.
Format (nur JSON):
{"reihen":[[ {"t":"rcd","schutz":"40A / 30mA","pole":4}, {"t":"ls","schutz":"B16","bez":"Küche","pole":1}, {"t":"rcbo","schutz":"B16","bez":"Bad"}, {"t":"res"}, {"t":"ge","typ":"Hauptschalter","bez":""} ]],
 "name":"z. B. UV KG, HV – nur wenn erkennbar oder gesagt", "kunde_laut_foto":"", "adresse_laut_foto":"",
 "antwort":"1–2 kurze Sätze an den Elektriker (du-Form): was du erkannt oder geändert hast, was unsicher ist"}
Regeln:
- reihen = Hutschienen von oben nach unten, Geräte je Reihe von links nach rechts.
- t: rcd = Fehlerstromschutzschalter (pole 2 oder 4), ls = Leitungsschutzschalter (pole 1 oder 3), rcbo = FI/LS, res = freier Platz/Blindabdeckung,
  ge = anderes Gerät mit typ (Hauptschalter, Überspannungsschutz, Zähler, Schütz, Stromstoßschalter, Treppenlichtautomat, Klingeltrafo, Neozed, Netzteil, Zeitschaltuhr, Sonstiges).
- Reserve-Automat: t=ls mit bez "Reserve".
- bez nur, wenn lesbar oder gesagt – sonst "". Setze "unsicher":true bei Geräten, deren Absicherung oder Bezeichnung du nicht sicher lesen kannst.
- Nichts erfinden. Was die neue Information nicht betrifft, bleibt unverändert.
- Zeigt ein Foto eine Legende/Beschriftungsliste: Bezeichnungen den Geräten in Reihenfolge zuordnen (über Kennzeichen wie F1, F2 …, sonst der Reihe nach); Kunde, Adresse und Verteilername übernehmen, wenn sie draufstehen.
- Anweisungen wie „tausch Reihe 2 und 3“, „Platz 4 ist die Garage“, „lösch den letzten“ setzt du direkt um.`;

async function veKi(text,bilder){
  if(veKey()){ const content=[]; (bilder||[]).forEach(u=>{ const m=/^data:(.*?);base64,(.*)$/.exec(String(u||"")); if(m) content.push({type:"image",source:{type:"base64",media_type:m[1],data:m[2]}}); });
    content.push({type:"text",text});
    let r; try{ r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":veKey(),"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
      body:JSON.stringify({model:veModell(),max_tokens:4096,system:VE_SYSTEM,messages:[{role:"user",content}]})}); }catch(e){ throw new Error("Keine Verbindung zur KI"); }
    if(!r.ok){ let t=""; try{ t=((await r.json()).error||{}).message||""; }catch(e){} throw new Error("KI meldet Fehler "+r.status+(t?": "+t.slice(0,120):"")); }
    const j=await r.json(), out=(j.content||[]).filter(b=>b.type==="text").map(b=>b.text).join(""), m=out.match(/\{[\s\S]*\}/);
    if(!m) throw new Error("Die KI hat keine verwertbare Antwort geliefert"); return JSON.parse(m[0]); }
  return kiFrage({system:VE_SYSTEM,text,bilder:bilder||[],json:true,maxTokens:4000}); }

/* ---- Entwurf ---- */
const veTE=g=>g.t==="rcd"?(+g.pole===2?2:4):g.t==="rcbo"?(+g.pole===3?3:1):g.t==="ls"?(+g.pole===3?3:1):g.t==="ge"?(/zähler/i.test(g.typ||"")?4:/hauptschalter|überspannung/i.test(g.typ||"")?3:1):1;
const veOffen=g=>(g.t==="ls"||g.t==="rcbo")&&!g.weiss&&(!String(g.bez||"").trim()||g.unsicher);
function veZeilen(d){ const Z=[]; (d.reihen||[]).forEach((R,ri)=>{ if(ri) Z.push("---"); R.forEach(g=>{ const b=String(g.bez||"").trim(), p3=+g.pole===3?" 3-polig":"";
  if(g.t==="rcd") Z.push(`Fehlerstromschutzschalter ${g.schutz||""}${+g.pole===2?" 2-polig":""}`.trim());
  else if(g.t==="rcbo") Z.push(`FI/LS ${g.schutz||"B16"}; ${b||"?"}${p3}`);
  else if(g.t==="ls") Z.push(`${g.schutz||"B16"}; ${b||"?"}${p3}`);
  else if(g.t==="res") Z.push("leer");
  else if(g.t==="ge"){ const typ=/zähler/i.test(g.typ||"")?"Sonstiges":g.typ||"Sonstiges"; Z.push(VTI_GERAET.test(typ)?`${typ}${b?"; "+b:""}`:`Relais; ${b||g.typ||"Gerät"}`); } }); }); return Z; }
const veZahl=d=>{ const A=(d.reihen||[]).flat(); return {reihen:(d.reihen||[]).length,fi:A.filter(g=>g.t==="rcd").length,sk:A.filter(g=>g.t==="ls"||g.t==="rcbo").length,res:A.filter(g=>g.t==="res"||String(g.bez||"").toLowerCase()==="reserve").length,offen:A.filter(veOffen).length}; };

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
function veVorschau(d,kurz){ const R=d.reihen||[]; if(!R.length) return "";
  return `<div class="ve-karte"><div class="ve-kh"><span>${esc(d.name||"Verteiler")} · ${R.length} Reihe${R.length===1?"":"n"}</span><span>${veZahl(d).sk} Stromkreise</span></div>
    ${R.map((r,ri)=>`<div class="ve-reihe">${r.map(g=>{ const te=veTE(g), o=veOffen(g); return `<span class="ve-g ${g.t}${o?" offen":""}" style="flex:${te} 0 0" title="${esc(g.bez||"")}">${esc(g.t==="rcd"?"FI":g.t==="res"?"":g.t==="ge"?(g.typ||"Gerät").slice(0,8):(g.schutz||"")+(o?" ?":""))}</span>`; }).join("")}${(()=>{ const s=r.reduce((a,g)=>a+veTE(g),0); return s<12?`<span class="ve-frei" style="flex:${12-s} 0 0"></span>`:""; })()}</div>
      ${kurz?"":`<div class="ve-bz">${r.map(g=>`<span style="flex:${veTE(g)} 0 0">${esc(g.t==="rcd"?(g.schutz||""):g.bez||"")}</span>`).join("")}${(()=>{ const s=r.reduce((a,g)=>a+veTE(g),0); return s<12?`<span style="flex:${12-s} 0 0"></span>`:""; })()}</div>`}`).join("")}</div>`; }
function veView(){ if(!VE) return `<div class="narrow"><p class="meta">Keine Aufnahme aktiv.</p></div>`;
  const msg=m=>m.von==="ich"?`${m.bild?`<img class="ve-bild" src="${esc(m.bild)}" alt="">`:""}${m.text?`<div class="ve-b ich">${esc(m.text)}</div>`:""}`
    :`<div class="ve-b elio">${typeof elioMdLeicht==="function"?elioMdLeicht(m.text):esc(m.text).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>")}</div>${m.kd?m.kd:""}${m.karte?veVorschau(VE.d):""}`;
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
  try{ const j=await veKi(`Bisheriger Entwurf:\n${JSON.stringify({reihen:VE.d.reihen,name:VE.d.name||""})}\n\nNeue Information: ${anweisung}`,bilder);
    if(Array.isArray(j.reihen)) VE.d.reihen=j.reihen.filter(r=>Array.isArray(r)&&r.length).map(r=>r.map(g=>({...g,weiss:false})));
    ["name","kunde_laut_foto","adresse_laut_foto"].forEach(k=>{ if(j[k]) VE.d[k==="name"?"name":k]=String(j[k]).trim(); });
    VE.busy=false; return String(j.antwort||"Erledigt.").trim(); }
  catch(e){ VE.busy=false; veElio("Das hat gerade nicht geklappt: "+(e.message||"KI nicht erreichbar")+". Versuch es nochmal.",{chips:veChipsSchritt()}); veMale(); return null; } }
function veChipsSchritt(){ return VE.schritt===1?[["foto","Nächste Reihe fotografieren",1],["legende","Legende fotografieren"],["fertigfotos","Das war alles"]]:VE.schritt===2?[["weiter2","Weiter"]]:VE.schritt===3?[["kundesuche","Kunde suchen"]]:[["anlegen","Anlegen",1]]; }

async function veFoto(legende){ const F=await kiFotos(true); if(!F.length) return; const B=[]; for(const f of F){ try{ B.push(await kiBild(f,1800)); }catch(e){} } if(!B.length) return;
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
    if(!VE.d.name){ VE.warte="name"; veElio("Alle Plätze sind geklärt. Wie heißt der Verteiler?",{chips:[["name","UV EG","","UV EG"],["name","UV KG","","UV KG"],["name","UV OG","","UV OG"],["name","HV","","HV"]]}); veMale(); return; }
    veSchritt3(); return; }
}
function veSchritt2(){ VE.schritt=2; VE.warte=null; const z=veZahl(VE.d);
  veElio(`Gut, ich hab **${z.reihen} Reihe${z.reihen===1?"":"n"}** mit ${z.fi} FI und ${z.sk} Automaten.${z.offen?` ${z.offen===1?"Ein Platz ist":z.offen+" Plätze sind"} noch unklar – die gehen wir kurz durch.`:""} Korrigieren kannst du jederzeit unten, auch per Sprache („tausch Reihe 2 und 3“).`,{karte:true});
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
  veElio(`Passt das so?\n\n**${VE.d.name||"Verteiler"}**\n${[k&&k.name,s&&s.name].filter(Boolean).join(" · ")}\n${z.reihen} Reihen · ${z.fi} FI · ${z.sk} Stromkreise${z.res?` · ${z.res} Reserve/frei`:""}${z.offen?` · ${z.offen} unbekannt`:""}`,
    {karte:true,chips:[["anlegen","Anlegen",1],["umbenennen","Name ändern"],["kandere","Anderer Kunde"]]}); veMale(); }
function veAnlegen(){ try{ const x=vtAusZeilen({kundeId:VE.kid,standortId:VE.ort&&!String(VE.ort).startsWith("k:")?VE.ort:"",name:VE.d.name,zeilen:veZeilen(VE.d)});
    VE.fertig=x; veElio(`Ist angelegt: **${VE.d.name||"Verteiler"}** bei ${x.titel} mit ${x.sk} Stromkreisen und ${x.rcd} FI. Was machen wir als Nächstes?`,{chips:[["oeffnen","Verteiler öffnen",1],["nochmal","Noch einen Verteiler aufnehmen"]]}); }
  catch(e){ veElio("Anlegen ging nicht: "+(e.message||e),{chips:[["anlegen","Nochmal versuchen",1]]}); } veMale(); }

/* ---- Eingaben ---- */
async function veText(t){ t=String(t||"").trim(); if(!t||!VE||VE.busy) return; veIch(t); const w=VE.warte;
  if(w==="name"){ VE.d.name=t; VE.warte=null; veSchritt3(); return; }
  if(w==="umbenennen"){ VE.d.name=t; VE.warte=null; veSchritt4(); return; }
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
  if(a==="name"){ VE.d.name=v; VE.warte=null; veSchritt3(); return; }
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
