  /* ===== Geplant (Max 11.12.2026, wie „Modi und Routinen“ bei Samsung): Aufgaben, Routinen, Workflows.
     Erst einmal Oberfläche und Datenmodell – laufen lassen geht heute nur, solange Elio offen ist (fällige Routinen zeigt
     Elio an und führt sie auf Knopfdruck aus). Später übernimmt das der Firmenserver mit nexilo. Speicher: elio_geplant (abgeglichen). */
  const ELIO_GP_TAGE=["Mo","Di","Mi","Do","Fr","Sa","So"];
  /* [id, Name, heute schon verfügbar] */
  const ELIO_GP_QUELLEN=[["kalender","Kalender",true],["aufgaben","Aufgaben",true],["handbuch","Betriebshandbuch",true],["normen","Normen & Vorschriften",true],
    ["kunden","Kunden & Prüffristen",false],["mail","E-Mails",false],["scc","SCC",false],["nexilo","nexilo",false]];
  const ELIO_GP_ERGEBNIS=[["chat","Neuer Chat"],["kurz","Kurze Zusammenfassung"],["hinweis","Nur Hinweis"]];
  const ELIO_GP_WENN=[["protokoll","Ein Prüfprotokoll ist fertig"],["kunde","Ein neuer Kunde wird angelegt"],["mail","Eine Mail von einem Kunden kommt an"],
    ["frist","Eine Prüffrist läuft in 30 Tagen ab"],["termin","Morgen steht ein Termin an"],["bh","Freitag – Berichtsheft noch offen"]];
  const ELIO_GP_DANN=[["chef","Mail an den Chef schicken"],["aufgabe","Aufgabe anlegen"],["zusammen","Elio fasst zusammen"],["hinweis","Hinweis an mich"],["termin","Termin vorschlagen"]];
  const ELIO_GP_VORLAGEN={
    routinen:[{name:"Morgen-Briefing",tage:[0,1,2,3,4],zeit:"07:00",quellen:["mail","kalender","aufgaben"],ergebnis:"chat",
        anweisung:"Sieh dir alle Mails seit gestern Feierabend an, sortiere sie nach Wichtigkeit und fass die wichtigen kurz zusammen. Sag mir danach, welche Termine und Aufgaben heute anstehen."},
      {name:"Berichtsheft-Erinnerung",tage:[4],zeit:"13:00",quellen:["aufgaben"],ergebnis:"hinweis",nurAzubi:true,
        anweisung:"Erinnere mich daran, mein Berichtsheft für diese Woche zu schreiben, und öffne das Berichtsheft."},
      {name:"Prüffristen der Woche",tage:[0],zeit:"07:30",quellen:["kunden","kalender"],ergebnis:"chat",
        anweisung:"Welche Prüffristen (E-Check, Wallbox, DGUV V3) laufen in den nächsten 30 Tagen ab? Liste Kunde, Anlage und Datum und schlag vor, wann wir sie einplanen."}],
    workflows:[{name:"Protokoll an den Chef",wenn:"protokoll",dann:"chef",text:"Schick das fertige Prüfprotokoll mit kurzer Zusammenfassung an info@elektro-irrgang.de."},
      {name:"Prüffrist vormerken",wenn:"frist",dann:"aufgabe",text:"Leg eine Aufgabe „Wiederholungsprüfung einplanen“ mit Kunde und Anlage an."},
      {name:"Kundenmail zusammenfassen",wenn:"mail",dann:"zusammen",text:"Fass die Mail in zwei Sätzen zusammen und schlag eine Antwort vor."}]};
  function elioGp(){ const d=elioLS("elio_geplant",null)||{}, G={aufgaben:(d.aufgaben||[]).filter(x=>!x.demo),routinen:(d.routinen||[]).filter(x=>!x.demo),workflows:(d.workflows||[]).filter(x=>!x.demo)};
    /* Beispielmodus: Beispiele dazu (Änderungen daran bleiben nur auf diesem Gerät, elio_geplant_demo) */
    if(typeof elioDemoAn==="function"&&elioDemoAn()){ const B=elioDemoGeplant(), E=elioLS("elio_geplant_demo",null)||{};
      ["aufgaben","routinen","workflows"].forEach(k=>{ const geaendert=(E[k]||[]); B[k].forEach(x=>{ if((E.weg||[]).includes(x.id)) return; G[k].push(geaendert.find(y=>y.id===x.id)||x); }); }); }
    return G; }
  function elioGpSetz(G){ const echt={}, demo={weg:[]}; ["aufgaben","routinen","workflows"].forEach(k=>{ echt[k]=(G[k]||[]).filter(x=>!x.demo); demo[k]=(G[k]||[]).filter(x=>x.demo); });
    if(typeof elioDemoAn==="function"&&elioDemoAn()){ const alle=elioDemoGeplant(); ["aufgaben","routinen","workflows"].forEach(k=>alle[k].forEach(x=>{ if(!demo[k].some(y=>y.id===x.id)) demo.weg.push(x.id); })); try{ localStorage.setItem("elio_geplant_demo",JSON.stringify(demo)); }catch(e){} }
    elioLSSet("elio_geplant",echt); elioGpPunkt(); }
  const elioGpId=p=>p+"-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const elioGpUhr=d=>d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});
  function elioGpTag(d,klein){ if(klein){ const t=elioGpTag(d); return /^(Heute|Morgen|Gestern)$/.test(t)?t.toLowerCase():t; } const h=new Date(); h.setHours(0,0,0,0); const x=new Date(d); x.setHours(0,0,0,0); const n=Math.round((x-h)/864e5);
    return n===0?"Heute":n===1?"Morgen":n===-1?"Gestern":ELIO_GP_TAGE[(d.getDay()+6)%7]+" "+d.toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"}); }
  function elioGpPlan(r){ const t=[...(r.tage||[])].sort(); if(!t.length) return "Nie";
    const txt=t.length===7?"Täglich":t.join()==="0,1,2,3,4"?"Mo–Fr":t.join()==="5,6"?"Am Wochenende":t.map(i=>ELIO_GP_TAGE[i]).join(", "); return txt+" · "+(r.zeit||"07:00"); }
  /* nächster bzw. letzter geplanter Zeitpunkt */
  function elioGpZeit(r,dir){ const [h,m]=String(r.zeit||"07:00").split(":").map(Number), now=new Date();
    for(let i=0;i<=8;i++){ const d=new Date(now); d.setDate(d.getDate()+(dir<0?-i:i)); d.setHours(h||0,m||0,0,0);
      if((r.tage||[]).includes((d.getDay()+6)%7)&&(dir<0?d<=now:d>now)) return d; } return null; }
  function elioGpFaellig(r){ if(!r.an) return null; const l=elioGpZeit(r,-1); return l&&l.getTime()>Math.max(r.letzter||0,r.z||0)?l:null; }
  function elioGpAufgFaellig(a){ return !a.erledigt&&a.faellig&&new Date(a.faellig)<=new Date(); }
  function elioGpPunkt(){ let n=0; try{ const G=elioGp(); n=G.routinen.filter(elioGpFaellig).length+G.aufgaben.filter(elioGpAufgFaellig).length; }catch(e){}
    document.querySelectorAll('.elio-nv[data-k="geplant"]').forEach(b=>b.classList.toggle("elio-gppunkt",n>0)); return n; }
  if(!window._elioGpT){ window._elioGpT=setInterval(()=>{ elioGpPunkt(); if(ELIO.einst==="geplant"){ const r=document.getElementById("elio-sres"); if(r&&!document.getElementById("elio-dlg")) r.innerHTML=elioGpInhalt(); } },60000); setTimeout(elioGpPunkt,800); }

  /* ---------- Seite ---------- */
  function elioGpHTML(){ if(ELIO._gpEd) return elioGpEditorHTML(); const tab=(ELIO.sf.geplant||{}).art||"routinen";
    return `<div class="elio-gpkopf"><div class="seg ans-seg elio-ans elio-gpseg" role="group" aria-label="Bereich">${[["aufgaben","Aufgaben"],["routinen","Routinen"],["workflows","Workflows"]].map(([v,t])=>`<button data-elio="sart" data-k="geplant" data-v="${v}" aria-pressed="${v===tab}">${t}</button>`).join("")}</div>
      <button class="btn-tonal sm elio-gpneu" data-elio="gpneu">${aic("add")}Neu</button></div><div id="elio-sres">${elioGpInhalt()}</div>`; }
  function elioGpInhalt(){ const tab=(ELIO.sf.geplant||{}).art||"routinen", G=elioGp();
    const vorl=(art)=>{ const V=ELIO_GP_VORLAGEN[art].filter(v=>!v.nurAzubi||(typeof elioIstAzubi==="function"&&elioIstAzubi())||elioEntw()).filter(v=>!G[art].some(x=>x.name===v.name)); return V.length?`<div class="sec-lbl">Vorlagen</div><div class="elio-gpvorl">${V.map(v=>`<button class="elio-gpv" data-elio="gpvorlage" data-art="${art}" data-n="${esc0(v.name)}"><b>${esc0(v.name)}</b><span>${esc0(art==="routinen"?elioGpPlan(v):(ELIO_GP_WENN.find(w=>w[0]===v.wenn)||[0,""])[1])}</span><em>${aic("add")}</em></button>`).join("")}</div>`:""; };
    if(tab==="aufgaben"){ const A=G.aufgaben, offen=A.filter(a=>!a.erledigt).sort((x,y)=>(x.faellig?new Date(x.faellig):8e15)-(y.faellig?new Date(y.faellig):8e15)), fertig=A.filter(a=>a.erledigt).sort((x,y)=>y.erledigt-x.erledigt);
      const zeile=a=>{ const f=a.faellig?new Date(a.faellig):null, ueber=elioGpAufgFaellig(a);
        return `<div class="li elio-gpli${a.erledigt?" fertig":""}"><button class="elio-gpring${a.erledigt?" an":""}" data-elio="gperledigt" data-id="${a.id}" aria-label="${a.erledigt?"Wieder offen":"Erledigt"}"></button>
          <span class="lt" role="button" tabindex="0" data-elio="gpbearb" data-art="aufgaben" data-id="${a.id}"><span class="h">${esc0(a.titel||"Aufgabe")}</span><span class="s">${[f?`<span class="${ueber?"elio-gprot":""}">${elioGpTag(f)}${a.zeit!==false&&/T\d/.test(a.faellig)?", "+elioGpUhr(f):""}</span>`:"Ohne Datum",a.erinnern?"Erinnerung":"",a.elio?"Elio erledigt das":""].filter(Boolean).join(" · ")}</span></span>
          ${a.elio&&!a.erledigt?`<button class="btn-text elio-gplos" data-elio="gplos" data-art="aufgaben" data-id="${a.id}">Ausführen</button>`:""}</div>`; };
      return (offen.length?`<div class="list">${offen.map(zeile).join("")}</div>`:elioLeerHTML("Keine offenen Aufgaben","Leg Aufgaben mit Fälligkeit an – Elio erinnert dich oder erledigt sie zur gewünschten Zeit."))+
        (fertig.length?`<details class="elio-gperl"><summary class="sec-lbl">Erledigt (${fertig.length})</summary><div class="list">${fertig.slice(0,30).map(zeile).join("")}</div></details>`:""); }
    if(tab==="routinen"){ const R=G.routinen;
      const zeile=r=>{ const f=elioGpFaellig(r), n=elioGpZeit(r,1), q=(r.quellen||[]).map(x=>(ELIO_GP_QUELLEN.find(y=>y[0]===x)||[0,x])[1]);
        return `<div class="li elio-gpli"><span class="av">${aic("pending")}</span><span class="lt" role="button" tabindex="0" data-elio="gpbearb" data-art="routinen" data-id="${r.id}"><span class="h">${esc0(r.name||"Routine")}</span>
          <span class="s">${esc0(elioGpPlan(r))}</span><span class="elio-gpmini">${elioGpBloecke(r,"routinen").map(b=>ELIO_GP_BL[b.typ]?`<i style="--gpk:${ELIO_GP_KAT[ELIO_GP_BL[b.typ].kat][1]}" title="${esc0(ELIO_GP_BL[b.typ].name)}">${sv(ELIO_GP_BL[b.typ].ic)}</i>`:"").join("")}</span><span class="s">${!r.an?"Pausiert":f?`<span class="elio-gprot">Fällig seit ${elioGpTag(f,1)}, ${elioGpUhr(f)}</span>`:n?`Nächster Lauf: ${elioGpTag(n,1)}, ${elioGpUhr(n)}`:""}${r.letzter?` · zuletzt ${elioGpTag(new Date(r.letzter),1)}, ${elioGpUhr(new Date(r.letzter))}`:""}</span></span>
          ${f?`<button class="btn-text elio-gplos" data-elio="gplos" data-art="routinen" data-id="${r.id}">Jetzt ausführen</button>`:""}
          <button class="elio-gpsw" role="switch" aria-checked="${!!r.an}" data-elio="gpan" data-art="routinen" data-id="${r.id}" aria-label="An/Aus"><span class="schalter${r.an?" an":""}"><i></i></span></button></div>`; };
      return (R.length?`<div class="list">${R.map(zeile).join("")}</div>`:elioLeerHTML("Noch keine Routinen","Routinen laufen zu festen Zeiten – zum Beispiel jeden Morgen ein Briefing. Nimm eine Vorlage oder leg eine eigene an."))+vorl("routinen")+
        `<p class="meta elio-gphin">Routinen laufen im Moment nur, solange Elio offen ist – was in der Zwischenzeit fällig wurde, zeigt Elio an. Später übernimmt das der Firmenserver, dann laufen sie auch, wenn alles zu ist.</p>`; }
    const W=G.workflows;
    const zeile=w=>`<div class="li elio-gpli"><span class="av">${aic("tune")}</span><span class="lt" role="button" tabindex="0" data-elio="gpbearb" data-art="workflows" data-id="${w.id}"><span class="h">${esc0(w.name||"Workflow")}</span>
        <span class="s">Wenn: ${esc0((ELIO_GP_WENN.find(x=>x[0]===w.wenn)||[0,"–"])[1])}</span><span class="elio-gpmini">${elioGpBloecke(w,"workflows").map(b=>ELIO_GP_BL[b.typ]?`<i style="--gpk:${ELIO_GP_KAT[ELIO_GP_BL[b.typ].kat][1]}" title="${esc0(ELIO_GP_BL[b.typ].name)}">${sv(ELIO_GP_BL[b.typ].ic)}</i>`:"").join("")}</span></span>
        <button class="elio-gpsw" role="switch" aria-checked="${!!w.an}" data-elio="gpan" data-art="workflows" data-id="${w.id}" aria-label="An/Aus"><span class="schalter${w.an?" an":""}"><i></i></span></button></div>`;
    return (W.length?`<div class="list">${W.map(zeile).join("")}</div>`:elioLeerHTML("Noch keine Workflows","Workflows reagieren auf ein Ereignis: Wenn etwas passiert, erledigt Elio den nächsten Schritt."))+vorl("workflows")+
      `<p class="meta elio-gphin">Workflows werden vorbereitet – sie laufen, sobald die Apps an die Datenbank auf dem Firmenserver angebunden sind.</p>`; }

  /* ---------- Bearbeiten (Dialog wie in der Übersicht) ---------- */
  const elioGpChips=(name,L,an,mehr)=>`<div class="elio-gpchips" data-name="${name}"${mehr?' data-mehr="1"':""}>${L.map(([v,t,ok])=>`<button type="button" class="elio-gpc${(mehr?an.includes(v):an===v)?" an":""}" data-elio="gpchip" data-v="${v}">${esc0(t)}${ok===false?" <small>bald</small>":""}</button>`).join("")}</div>`;
  const elioGpTa=(id,label,val)=>`<div class="tf elio-gpta"><textarea id="elio-gp-${id}" rows="3" placeholder=" ">${esc0(val||"")}</textarea><label for="elio-gp-${id}">${esc0(label)}</label></div>`;
  const elioGpLbl=t=>`<div class="elio-gplbl">${t}</div>`;
  function elioGpDlg(art,x){ ELIO._gpEdit={art,id:x&&x.id||null}; const neu=!x||!x.id; x=x||{};
    let body="", titel="";
    if(art==="aufgaben"){ titel=neu?"Neue Aufgabe":"Aufgabe bearbeiten"; const f=x.faellig?new Date(x.faellig):null;
      body=aTf("gp-titel","Titel",x.titel||"")+`<div class="elio-gpzeile">${aTf("gp-datum","Fällig am (TT.MM.JJJJ)",f?f.toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric"}):"")}${aTf("gp-zeit","Uhrzeit",f&&/T\d/.test(x.faellig)?elioGpUhr(f):"")}</div>`+
        elioGpLbl("Optionen")+elioGpChips("opt",[["erinnern","Erinnern"],["elio","Elio erledigt das"]],[x.erinnern?"erinnern":"",x.elio?"elio":""],true)+elioGpTa("anw","Notiz bzw. Anweisung an Elio",x.anweisung||x.notiz||""); }
    else if(art==="routinen"){ titel=neu?"Neue Routine":"Routine bearbeiten";
      body=aTf("gp-name","Name",x.name||"")+elioGpLbl("Wann")+elioGpChips("tage",ELIO_GP_TAGE.map((t,i)=>[String(i),t]),(x.tage||[0,1,2,3,4]).map(String),true)+`<div class="elio-gpzeile">${aTf("gp-zeit","Uhrzeit (HH:MM)",x.zeit||"07:00")}</div>`+
        elioGpTa("anw","Was soll Elio tun?",x.anweisung||"")+elioGpLbl("Quellen")+elioGpChips("quellen",ELIO_GP_QUELLEN,x.quellen||["kalender"],true)+elioGpLbl("Ergebnis")+elioGpChips("ergebnis",ELIO_GP_ERGEBNIS,x.ergebnis||"chat",false); }
    else { titel=neu?"Neuer Workflow":"Workflow bearbeiten";
      body=aTf("gp-name","Name",x.name||"")+elioGpLbl("Wenn")+elioGpChips("wenn",ELIO_GP_WENN,x.wenn||"protokoll",false)+elioGpLbl("Dann")+elioGpChips("dann",ELIO_GP_DANN,x.dann||"hinweis",false)+elioGpTa("anw","Genauer (freiwillig)",x.text||""); }
    elioAppDlg(titel,`<div class="elio-gpdlg">${body}</div>`,`${neu?"":`<button class="btn-text danger elio-gpdel" data-elio="gploesch">Löschen</button>`}<button class="btn-text" data-elio="dlgzu">Abbrechen</button><button class="btn-text" data-elio="gpspeich">Speichern</button>`); }
  function elioGpWert(name){ const c=document.querySelector(`.elio-gpchips[data-name="${name}"]`); if(!c) return null; const A=[...c.querySelectorAll(".elio-gpc.an")].map(b=>b.dataset.v); return c.dataset.mehr?A:A[0]||null; }
  const elioGpFeld=id=>{ const e=document.getElementById("elio-k-gp-"+id)||document.getElementById("elio-gp-"+id); return e?e.value.trim():""; };
  function elioGpSpeichern(){ const E=ELIO._gpEdit; if(!E) return; const G=elioGp(), L=G[E.art]; let x=E.id?L.find(y=>y.id===E.id):null; const neu=!x; if(neu){ x={id:elioGpId(E.art.slice(0,2)),z:Date.now(),an:true}; }
    if(E.art==="aufgaben"){ x.titel=elioGpFeld("titel")||"Aufgabe"; const m=/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/.exec(elioGpFeld("datum")), u=/^(\d{1,2})[:.](\d{2})$/.exec(elioGpFeld("zeit"));
      x.faellig=m?new Date(+(m[3].length===2?"20"+m[3]:m[3]),+m[2]-1,+m[1],u?+u[1]:0,u?+u[2]:0).toISOString().replace(/T00:00:00\.000Z$/,""):null; if(m&&!u) x.faellig=`${m[3].length===2?"20"+m[3]:m[3]}-${String(m[2]).padStart(2,"0")}-${String(m[1]).padStart(2,"0")}`;
      const o=elioGpWert("opt")||[]; x.erinnern=o.includes("erinnern"); x.elio=o.includes("elio"); x.anweisung=elioGpFeld("anw"); }
    else if(E.art==="routinen"){ x.name=elioGpFeld("name")||"Routine"; x.tage=(elioGpWert("tage")||[]).map(Number).sort(); const u=/^(\d{1,2})[:.](\d{2})$/.exec(elioGpFeld("zeit")); x.zeit=u?String(u[1]).padStart(2,"0")+":"+u[2]:"07:00";
      x.anweisung=elioGpFeld("anw"); x.quellen=elioGpWert("quellen")||[]; x.ergebnis=elioGpWert("ergebnis")||"chat"; if(neu) x.letzter=Date.now(); }
    else { x.name=elioGpFeld("name")||"Workflow"; x.wenn=elioGpWert("wenn"); x.dann=elioGpWert("dann"); x.text=elioGpFeld("anw"); }
    x.geaendert=Date.now(); if(neu) L.push(x); elioGpSetz(G); elioDlgZu(); elioSNeu("geplant"); }
  /* Ausführen: neuer Chat im Abschnitt „Geplant“, die Anweisung geht an Elio */
  function elioGpLos(art,id){ const G=elioGp(), x=G[art].find(y=>y.id===id); if(!x) return; if(ELIO.denkt||ELIO.streamt) return;
    let anw=x.anweisung||x.titel||""; if(x.bloecke){ const D=x.bloecke.filter(b=>ELIO_GP_BL[b.typ]&&ELIO_GP_BL[b.typ].kat==="lesen").map(elioGpLesen).filter(r=>r.d).map(r=>r.d); anw=elioGpAnweisung(x)+(D.length?"\n\n"+D.join("\n\n"):""); } if(art==="routinen") x.letzter=Date.now(); else { x.erledigt=Date.now(); } elioGpSetz(G);
    const q=x.bloecke?x.bloecke.filter(b=>ELIO_GP_BL[b.typ]&&ELIO_GP_BL[b.typ].bald).map(b=>ELIO_GP_BL[b.typ].name):(x.quellen||[]).map(v=>(ELIO_GP_QUELLEN.find(y=>y[0]===v)||[0,v,true])).filter(v=>!v[2]).map(v=>v[1]);
    elioEinstZu(); elioNeu();
    const txt=`${art==="routinen"?"Routine":"Aufgabe"} „${x.name||x.titel}“: ${anw}${q.length?`\n(Hinweis: ${q.join(", ")} ${q.length>1?"sind":"ist"} noch nicht angebunden – arbeite mit dem, was du hast, und sag kurz, was fehlt.)`:""}`;
    elioSenden(txt);
    const warte=(n)=>{ if(ELIO.chatId){ let abs=elioAbs(); if(!abs.some(a=>a.id==="geplant")){ abs.push({id:"geplant",name:"Geplant",chats:[]}); elioLSSet("elio_abs",abs); } elioChatInAbs(ELIO.chatId,"geplant"); } else if(n<20) setTimeout(()=>warte(n+1),500); };
    setTimeout(()=>warte(0),600); }
  /* ===== Baukasten für Routinen und Workflows (Max 11.12.2026, „Puzzlesteine wie n8n, nur einfacher“):
     eine Kette aus Bausteinen – Auslöser oben, dann Lesen → Elio → Ausgeben. „+“ zwischen zwei Steinen fügt einen neuen ein,
     antippen klappt ihn zum Einstellen auf, „Testlauf“ spielt die Kette ohne Folgen durch. ===== */
  const ELIO_GP_KAT={lesen:["Lesen","#2563EB"],elio:["Elio","#E11D2F"],aus:["Ausgeben","#16A34A"],start:["Auslöser","#D97706"]};
  /* typ: {kat, name, ic (Pfad), bald, f:[[feld, Beschriftung, [[wert,Text]…]]], txt:[feld, Platzhalter], kurz(p)} */
  const ELIO_GP_BL={
    mail:{kat:"lesen",name:"E-Mails lesen",ic:'<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',bald:true,f:[["seit","Zeitraum",[["feierabend","Seit gestern Feierabend"],["24h","Letzte 24 Stunden"],["woche","Diese Woche"]]]]},
    kalender:{kat:"lesen",name:"Kalender lesen",ic:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',f:[["wann","Zeitraum",[["heute","Heute"],["morgen","Morgen"],["woche","Diese Woche"]]]]},
    aufgaben:{kat:"lesen",name:"Aufgaben lesen",ic:'<circle cx="6" cy="7" r="1.6"/><circle cx="6" cy="12" r="1.6"/><circle cx="6" cy="17" r="1.6"/><path d="M10 7h10M10 12h10M10 17h10"/>',f:[["welche","Welche",[["faellig","Fällige"],["offen","Alle offenen"]]]]},
    fristen:{kat:"lesen",name:"Prüffristen lesen",ic:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 13l2 2 4-4"/>',bald:true,f:[["tage","Vorlauf",[["30","30 Tage"],["60","60 Tage"],["90","90 Tage"]]]]},
    handbuch:{kat:"lesen",name:"Im Handbuch suchen",ic:'<path d="M5 4.5h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',txt:["begriff","Suchbegriff, z. B. Prüffristen"]},
    elio:{kat:"elio",name:"Elio soll …",ic:'<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/>',txt:["text","Was soll Elio damit machen?"]},
    sortieren:{kat:"elio",name:"Nach Wichtigkeit sortieren",ic:'<path d="M7 4v16M4 17l3 3 3-3M14 6h7M14 11h5M14 16h3"/>'},
    zusammen:{kat:"elio",name:"Zusammenfassen",ic:'<path d="M5 6h14M5 10h14M5 14h9M5 18h6"/>',f:[["laenge","Länge",[["kurz","Kurz"],["normal","Normal"],["lang","Ausführlich"]]]]},
    chat:{kat:"aus",name:"Als Chat speichern",ic:'<path d="M5 18.5l-1.5 3 4-1.5A8.5 8.5 0 1 0 3.5 12"/>'},
    hinweis:{kat:"aus",name:"Hinweis an mich",ic:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>'},
    mailsenden:{kat:"aus",name:"Mail senden",ic:'<path d="M4 12l16-7-6 16-3-7z"/>',bald:true,txt:["an","An, z. B. info@elektro-irrgang.de"]},
    aufgabe:{kat:"aus",name:"Aufgabe anlegen",ic:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',txt:["titel","Titel der Aufgabe"]},
    berichtsheft:{kat:"aus",name:"Berichtsheft öffnen",ic:'<path d="M5.2 2.85H15.75Q17.1 2.85 17.1 4.2V16Q17.1 17.2 15.9 17.2H5.2A2.3 2.3 0 0 1 2.9 14.9V5.15A2.3 2.3 0 0 1 5.2 2.85ZM6.15 3V17" transform="translate(2 2)"/>'}};
  const elioGpBlWert=(b,f)=>{ const T=ELIO_GP_BL[b.typ]; const F=(T.f||[]).find(x=>x[0]===f); const v=b[f]!=null?b[f]:F&&F[2][0][0]; return F?((F[2].find(x=>x[0]===v)||[0,v])[1]):v; };
  function elioGpBlKurz(b){ const T=ELIO_GP_BL[b.typ]; if(!T) return ""; const t=[];
    (T.f||[]).forEach(f=>t.push(elioGpBlWert(b,f[0]))); if(T.txt&&b[T.txt[0]]) t.push("„"+String(b[T.txt[0]]).slice(0,70)+(String(b[T.txt[0]]).length>70?"…":"")+"“"); return t.join(" · "); }
  function elioGpStartKurz(x,art){ return art==="routinen"?elioGpPlan(x):((ELIO_GP_WENN.find(w=>w[0]===x.wenn)||[0,"Ereignis wählen"])[1]); }
  /* alte Einträge (Felder statt Bausteine) in Bausteine übersetzen */
  function elioGpBloecke(x,art){ if(Array.isArray(x.bloecke)) return x.bloecke; const B=[];
    if(art==="routinen"){ (x.quellen||[]).forEach(q=>{ const m={mail:"mail",kalender:"kalender",aufgaben:"aufgaben",kunden:"fristen",handbuch:"handbuch",normen:"handbuch"}[q]; if(m&&!B.some(b=>b.typ===m)) B.push({typ:m}); });
      if(x.anweisung) B.push({typ:"elio",text:x.anweisung}); B.push({typ:x.ergebnis==="hinweis"?"hinweis":"chat"}); }
    else { if(x.text) B.push({typ:"elio",text:x.text}); B.push({typ:{chef:"mailsenden",aufgabe:"aufgabe",zusammen:"zusammen",hinweis:"hinweis",termin:"hinweis"}[x.dann]||"hinweis",...(x.dann==="chef"?{an:"info@elektro-irrgang.de"}:{})}); }
    return B; }
  ELIO_GP_VORLAGEN.routinen[0].bloecke=[{typ:"mail",seit:"feierabend"},{typ:"sortieren"},{typ:"kalender",wann:"heute"},{typ:"aufgaben",welche:"faellig"},{typ:"zusammen",laenge:"kurz"},{typ:"chat"}];
  ELIO_GP_VORLAGEN.routinen[1].bloecke=[{typ:"hinweis"},{typ:"berichtsheft"}];
  ELIO_GP_VORLAGEN.routinen[2].bloecke=[{typ:"fristen",tage:"30"},{typ:"kalender",wann:"woche"},{typ:"elio",text:"Liste Kunde, Anlage und Datum und schlag vor, wann wir die Prüfungen einplanen."},{typ:"chat"}];
  ELIO_GP_VORLAGEN.workflows[0].bloecke=[{typ:"zusammen",laenge:"kurz"},{typ:"mailsenden",an:"info@elektro-irrgang.de"}];
  ELIO_GP_VORLAGEN.workflows[1].bloecke=[{typ:"aufgabe",titel:"Wiederholungsprüfung einplanen"}];
  ELIO_GP_VORLAGEN.workflows[2].bloecke=[{typ:"zusammen",laenge:"kurz"},{typ:"elio",text:"Schlag eine kurze Antwort vor."},{typ:"hinweis"}];

  /* ---------- Editor ---------- */
  function elioGpEdAuf(art,x){ const neu=!x||!x.id; x=JSON.parse(JSON.stringify(x||{})); if(neu){ x.id=null; x.an=true; }
    if(art==="routinen"){ x.tage=x.tage||[0,1,2,3,4]; x.zeit=x.zeit||"07:00"; } else x.wenn=x.wenn||"protokoll";
    x.bloecke=elioGpBloecke(x,art); if(!x.bloecke.length) x.bloecke=[{typ:"elio",text:""},{typ:"chat"}];
    ELIO._gpEd={art,x,auf:neu?"start":null,test:null,neu}; elioSNeuGanz(); }
  function elioSNeuGanz(){ const n=document.querySelector('#elio-einst[data-seite="geplant"] .narrow'); if(n) n.innerHTML=elioGpHTML(); document.querySelectorAll("#elio-einst .seg").forEach(sg=>elioSegInd(sg,true)); }
  function elioGpStein(kat,ic,titel,kurz,attr,inhalt,auf,status,extra){ const K=ELIO_GP_KAT[kat];
    return `<div class="elio-gpst${auf?" auf":""}" style="--gpk:${K[1]}"><div class="elio-gpstk" role="button" tabindex="0" ${attr}><span class="elio-gpsti">${sv(ic)}</span>
      <span class="elio-gpstt"><small>${K[0]}</small><b>${esc0(titel)}</b>${kurz?`<span>${esc0(kurz)}</span>`:""}</span>${status||""}${extra||""}</div>${auf?`<div class="elio-gpstin">${inhalt}</div>`:""}</div>`; }
  const elioGpPlus=i=>`<div class="elio-gpver"><button class="elio-gpplus" data-elio="gpblplus" data-i="${i}" title="Baustein einfügen">${sv('<path d="M12 6v12M6 12h12"/>')}</button></div>`;
  function elioGpStatus(i){ const T=ELIO._gpEd.test; if(!T) return ""; const s=T.st[i]; if(!s) return `<span class="elio-gpring2"></span>`;
    if(s==="lauf") return `<span class="elio-gpring2 lauf"></span>`; return `<span class="elio-gpring2 ${s.s}" title="${esc0(s.t||"")}"></span>`; }
  function elioGpEditorHTML(){ const E=ELIO._gpEd, x=E.x, art=E.art, rt=art==="routinen";
    const startIn=rt?`<div class="elio-gpchips">${ELIO_GP_TAGE.map((t,i)=>`<button class="elio-gpc${x.tage.includes(i)?" an":""}" data-elio="gpttag" data-v="${i}">${t}</button>`).join("")}</div>
        <div class="elio-gpinz"><label>Uhrzeit</label><input class="elio-gpin" data-gpf="zeit" value="${esc0(x.zeit)}" inputmode="numeric" maxlength="5"></div>`
      :`<div class="elio-gpchips">${ELIO_GP_WENN.map(([v,t])=>`<button class="elio-gpc${x.wenn===v?" an":""}" data-elio="gptwenn" data-v="${v}">${esc0(t)} <small>bald</small></button>`).join("")}</div>`;
    let h=elioGpStein("start",rt?'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>':'<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',rt?"Zeitplan":"Wenn …",elioGpStartKurz(x,art),'data-elio="gpblauf" data-i="start"',startIn,E.auf==="start","");
    x.bloecke.forEach((b,i)=>{ const T=ELIO_GP_BL[b.typ]; if(!T) return; h+=elioGpPlus(i);
      const st=E.test&&E.test.st[i]&&E.test.st[i].t?`<div class="elio-gpsttest">${esc0(E.test.st[i].t)}</div>`:"";
      const inh=(T.f||[]).map(([f,l,W])=>`<div class="elio-gplbl">${esc0(l)}</div><div class="elio-gpchips">${W.map(([v,t])=>`<button class="elio-gpc${(b[f]!=null?b[f]:W[0][0])===v?" an":""}" data-elio="gpblchip" data-i="${i}" data-f="${f}" data-v="${v}">${esc0(t)}</button>`).join("")}</div>`).join("")+
        (T.txt?`<textarea class="elio-gpin elio-gpta2" rows="${T.txt[0]==="text"?3:1}" data-gpbf="${T.txt[0]}" data-i="${i}" placeholder="${esc0(T.txt[1])}">${esc0(b[T.txt[0]]||"")}</textarea>`:"")+
        (T.bald?`<p class="elio-gpbald">Noch nicht angebunden – im Testlauf wird der Baustein übersprungen.</p>`:"");
      h+=elioGpStein(T.kat,T.ic,T.name,elioGpBlKurz(b),`data-elio="gpblauf" data-i="${i}"`,inh,E.auf===i,elioGpStatus(i),(T.bald?`<em class="elio-gpbaldt">bald</em>`:"")+`<button class="elio-gpstm" data-elio="gpblmenu" data-i="${i}" title="Mehr">${aic("more")}</button>`)+st; });
    h+=elioGpPlus(x.bloecke.length)+`<div class="elio-gpende">Ende</div>`;
    const T=E.test, erg=T&&(T.aus||T.fehler||T.lauf)?`<div class="elio-gptest"><div class="elio-gptk"><b>Testlauf</b><span>${T.lauf?"läuft …":T.fehler?"mit Fehler beendet":"fertig – ohne Folgen, nichts wurde gespeichert oder verschickt"}</span></div>${T.fehler?`<p class="elio-gprot">${esc0(T.fehler)}</p>`:""}${T.aus?`<div class="elio-gptaus">${elioAbsatz(T.aus)}</div>`:""}</div>`:"";
    return `<div class="elio-gped"><div class="elio-gpedk"><button class="elio-kb2" data-elio="gpedzu" title="Zurück">${sv('<path d="M15 5l-7 7 7 7"/>')}</button>
        <input class="elio-gpname" data-gpf="name" value="${esc0(x.name||"")}" placeholder="${rt?"Name der Routine":"Name des Workflows"}">
        <button class="elio-gpsw" role="switch" aria-checked="${!!x.an}" data-elio="gpedan" aria-label="An/Aus"><span class="schalter${x.an?" an":""}"><i></i></span></button></div>
      <div class="elio-gpkette">${h}</div>${erg}
      <div class="elio-gpedf">${E.neu?"":`<button class="btn-text danger" data-elio="gpedloesch">Löschen</button>`}<span style="flex:1"></span>
        <button class="btn-tonal sm" data-elio="gptest"${T&&T.lauf?" disabled":""}>${sv('<path d="M7 5l12 7-12 7z"/>')}Testlauf</button><button class="btn-filled sm" data-elio="gpedspeich">Speichern</button></div></div>`; }
  function elioGpBibHTML(i){ const g=k=>Object.entries(ELIO_GP_BL).filter(([,T])=>T.kat===k);
    return Object.keys(ELIO_GP_KAT).filter(k=>k!=="start").map(k=>`<div class="elio-mkopf">${ELIO_GP_KAT[k][0]}</div>`+g(k).map(([id,T])=>`<button class="elio-mi elio-gpmi" data-elio="gpblneu" data-i="${i}" data-t="${id}" style="--gpk:${ELIO_GP_KAT[k][1]}"><span class="elio-gpsti">${sv(T.ic)}</span><span><b>${esc0(T.name)}</b></span>${T.bald?"<small>bald</small>":""}</button>`).join("")).join(""); }

  /* ---------- Daten für Testlauf und Ausführen ---------- */
  function elioGpLesen(b){ const T=ELIO_GP_BL[b.typ]; if(T.bald) return {s:"bald",t:"Noch nicht angebunden – übersprungen"};
    if(b.typ==="kalender"){ if(typeof kalAlle!=="function") return {s:"bald",t:"Kalender nur in der Übersicht verfügbar – übersprungen"};
      const h=new Date(); h.setHours(0,0,0,0); const w=b.wann||"heute", von=new Date(h.getTime()+(w==="morgen"?864e5:0)), bis=new Date(von.getTime()+(w==="woche"?7:1)*864e5);
      let L=[]; try{ L=(kalAlle(von,bis)||[]).filter(e=>e&&e.von); }catch(e){}
      const d=L.slice(0,30).map(e=>`- ${new Date(e.von).toLocaleString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}: ${e.t||e.titel||"Termin"}`).join("\n");
      return {s:"ok",t:L.length?`${L.length} Termin${L.length===1?"":"e"} gefunden`:"Keine Termine",d:`Kalender (${elioGpBlWert(b,"wann")}):\n${d||"keine Termine"}`}; }
    if(b.typ==="aufgaben"){ const A=elioGp().aufgaben.filter(a=>!a.erledigt&&((b.welche||"faellig")==="offen"||elioGpAufgFaellig(a)));
      return {s:"ok",t:A.length?`${A.length} Aufgabe${A.length===1?"":"n"}`:"Keine Aufgaben",d:`Aufgaben:\n${A.map(a=>`- ${a.titel}${a.faellig?" (fällig "+new Date(a.faellig).toLocaleDateString("de-DE")+")":""}`).join("\n")||"keine"}`}; }
    if(b.typ==="handbuch"){ const L=(typeof elioSuche==="function"?elioSuche(b.begriff||""):[])||[];
      return {s:L.length?"ok":"leer",t:L.length?`${L.length} Artikel: ${L.slice(0,3).map(a=>a.titel).join(", ")}`:"Nichts gefunden",d:L.slice(0,3).map(a=>`### ${a.titel}\n${String(a.inhalt||"").slice(0,1200)}`).join("\n\n")}; }
    return {s:"ok",t:""}; }
  function elioGpAnweisung(x){ const B=x.bloecke||[]; const S=[];
    B.forEach(b=>{ const T=ELIO_GP_BL[b.typ]; if(!T) return;
      if(b.typ==="elio"&&b.text) S.push(b.text); else if(b.typ==="sortieren") S.push("Sortiere nach Wichtigkeit.");
      else if(b.typ==="zusammen") S.push(`Fass das ${({kurz:"kurz",normal:"",lang:"ausführlich"})[b.laenge||"kurz"]} zusammen.`.replace("  "," "));
      else if(b.typ==="mailsenden") S.push(`Bereite eine Mail an ${b.an||"den Empfänger"} vor.`); else if(b.typ==="aufgabe") S.push(`Leg eine Aufgabe „${b.titel||"Aufgabe"}“ an.`);
      else if(b.typ==="hinweis") S.push("Gib mir einen kurzen Hinweis."); else if(b.typ==="berichtsheft") S.push("Erinnere mich ans Berichtsheft."); });
    return S.join(" "); }
  async function elioGpTest(){ const E=ELIO._gpEd; if(!E) return; const x=E.x; E.test={st:[],lauf:true,aus:"",fehler:""}; elioSNeuGanz();
    const pause=ms=>new Promise(r=>setTimeout(r,ms)), D=[], fehlt=[];
    for(let i=0;i<x.bloecke.length;i++){ const b=x.bloecke[i], T=ELIO_GP_BL[b.typ]; if(!T) continue; E.test.st[i]="lauf"; elioSNeuGanz(); await pause(350); if(ELIO._gpEd!==E) return;
      let r; if(T.kat==="lesen") r=elioGpLesen(b);
      else if(T.kat==="elio") r={s:"ok",t:"Wird an Elio übergeben"};
      else r=T.bald?{s:"bald",t:"Noch nicht angebunden – würde hier verschickt"}:{s:"ok",t:({chat:"Würde als Chat im Abschnitt „Geplant“ gespeichert",hinweis:"Würde dir einen Hinweis zeigen",aufgabe:`Würde die Aufgabe „${b.titel||"Aufgabe"}“ anlegen`,berichtsheft:"Würde das Berichtsheft öffnen"})[b.typ]||""};
      if(r.d) D.push(r.d); if(r.s==="bald") fehlt.push(T.name); E.test.st[i]=r; elioSNeuGanz(); }
    const anw=elioGpAnweisung(x);
    if(anw){ try{ const an=elioAnschluss(), R=await elioModellRuf(an,{system:`Du bist ${NAME}, der Assistent von Elektro Irrgang. Das ist ein TESTLAUF einer Routine „${x.name||""}“. Arbeite die Anweisung mit den Daten ab, kurz und auf Deutsch.${fehlt.length?` Nicht angebunden (fehlt im Test): ${fehlt.join(", ")} – erwähne das in einem Satz.`:""}`,messages:[{role:"user",content:`${anw}\n\n${D.join("\n\n")||"(keine Daten)"}`}],tools:[],max_tokens:1500});
        E.test.aus=(R.inhalt||[]).filter(b=>b.type==="text").map(b=>b.text).join("").trim()||"(leere Antwort)"; }
      catch(e){ E.test.fehler=(e&&e.message)||"Elio war nicht erreichbar."; } }
    else E.test.aus="Die Kette enthält keinen Elio-Baustein – es gibt nichts zu beantworten.";
    E.test.lauf=false; if(ELIO._gpEd===E) elioSNeuGanz(); }
  function elioGpEdSpeichern(){ const E=ELIO._gpEd; if(!E) return; const G=elioGp(), L=G[E.art], x=E.x; x.name=String(x.name||"").trim()||(E.art==="routinen"?"Routine":"Workflow");
    x.anweisung=elioGpAnweisung(x); x.quellen=x.bloecke.filter(b=>ELIO_GP_BL[b.typ]&&ELIO_GP_BL[b.typ].kat==="lesen").map(b=>({fristen:"kunden"})[b.typ]||b.typ);
    x.geaendert=Date.now(); if(!x.id){ x.id=elioGpId(E.art.slice(0,2)); x.z=Date.now(); if(E.art==="routinen") x.letzter=Date.now(); L.push(x); } else { const i=L.findIndex(y=>y.id===x.id); if(i>=0) L[i]=x; else L.push(x); }
    elioGpSetz(G); ELIO._gpEd=null; elioSNeuGanz(); }
  function elioGpEdAktion(a,t){ const E=ELIO._gpEd; if(!E) return false; const x=E.x, i=t.dataset.i==="start"?"start":+t.dataset.i;
    if(a==="gpedzu"){ ELIO._gpEd=null; elioSNeuGanz(); return true; }
    if(a==="gpedspeich"){ elioGpEdSpeichern(); return true; }
    if(a==="gpedloesch"){ const G=elioGp(); G[E.art]=G[E.art].filter(y=>y.id!==x.id); elioGpSetz(G); ELIO._gpEd=null; elioSNeuGanz(); return true; }
    if(a==="gpedan"){ x.an=!x.an; elioSNeuGanz(); return true; }
    if(a==="gptest"){ elioGpTest(); return true; }
    if(a==="gpblauf"){ if(t.closest(".elio-gpstm")) return true; E.auf=E.auf===i?null:i; elioSNeuGanz(); return true; }
    if(a==="gpttag"){ const v=+t.dataset.v; x.tage=x.tage.includes(v)?x.tage.filter(z=>z!==v):[...x.tage,v].sort(); elioSNeuGanz(); return true; }
    if(a==="gptwenn"){ x.wenn=t.dataset.v; elioSNeuGanz(); return true; }
    if(a==="gpblchip"){ x.bloecke[i][t.dataset.f]=t.dataset.v; elioSNeuGanz(); return true; }
    if(a==="gpblplus"){ ELIO._gpPlusI=i; elioSlMenu("gpbl",elioGpBibHTML(i),t); return true; }
    if(a==="gpblneu"){ elioDMenuZu(); const b={typ:t.dataset.t}; x.bloecke.splice(+t.dataset.i,0,b); E.auf=+t.dataset.i; E.test=null; elioSNeuGanz(); return true; }
    if(a==="gpblmenu"){ ELIO._gpMenuI=i; elioSlMenu("gpblm",`<button class="elio-mi" data-elio="gpblzug" data-d="-1"${i===0?" disabled":""}><span>Nach oben</span></button><button class="elio-mi" data-elio="gpblzug" data-d="1"${i===x.bloecke.length-1?" disabled":""}><span>Nach unten</span></button><div class="elio-mtr"></div><button class="elio-mi rot" data-elio="gpblweg"><span>Entfernen</span></button>`,t); return true; }
    if(a==="gpblzug"){ elioDMenuZu(); const j=ELIO._gpMenuI, k=j+(+t.dataset.d); if(k<0||k>=x.bloecke.length) return true; [x.bloecke[j],x.bloecke[k]]=[x.bloecke[k],x.bloecke[j]]; E.auf=null; E.test=null; elioSNeuGanz(); return true; }
    if(a==="gpblweg"){ elioDMenuZu(); x.bloecke.splice(ELIO._gpMenuI,1); E.auf=null; E.test=null; elioSNeuGanz(); return true; }
    return false; }
  if(!window._elioGpEdB){ window._elioGpEdB=1; document.addEventListener("input",e=>{ const el=e.target, E=ELIO._gpEd; if(!E||!el||!el.dataset) return;
      if(el.dataset.gpf){ E.x[el.dataset.gpf]=el.value; }
      else if(el.dataset.gpbf){ const b=E.x.bloecke[+el.dataset.i]; if(b) b[el.dataset.gpbf]=el.value; } },true); }
  /* Aktionen der Seite – vom Klick-Verteiler in elio.js aufgerufen; true = erledigt */
  function elioGpAktion(a,t){
    if(elioGpEdAktion(a,t)) return true;
    if(a==="gpneu"){ const tab=(ELIO.sf.geplant||{}).art||"routinen"; if(tab==="aufgaben") elioGpDlg(tab,null); else elioGpEdAuf(tab,null); return true; }
    if(a==="gpbearb"){ const x=elioGp()[t.dataset.art].find(y=>y.id===t.dataset.id); if(x){ if(t.dataset.art==="aufgaben") elioGpDlg("aufgaben",x); else elioGpEdAuf(t.dataset.art,x); } return true; }
    if(a==="gpvorlage"){ const v=ELIO_GP_VORLAGEN[t.dataset.art].find(y=>y.name===t.dataset.n); if(v) elioGpEdAuf(t.dataset.art,JSON.parse(JSON.stringify(v))); return true; }
    if(a==="gpchip"){ const c=t.closest(".elio-gpchips"); if(c.dataset.mehr) t.classList.toggle("an"); else c.querySelectorAll(".elio-gpc").forEach(b=>b.classList.toggle("an",b===t)); return true; }
    if(a==="gpspeich"){ elioGpSpeichern(); return true; }
    if(a==="gploesch"){ const E=ELIO._gpEdit; if(!E||!E.id) return true; const G=elioGp(); G[E.art]=G[E.art].filter(y=>y.id!==E.id); elioGpSetz(G); elioDlgZu(); elioSNeu("geplant"); return true; }
    if(a==="gpan"){ const G=elioGp(), x=G[t.dataset.art].find(y=>y.id===t.dataset.id); if(!x) return true; x.an=!x.an; if(x.an&&t.dataset.art==="routinen") x.letzter=Date.now(); x.geaendert=Date.now(); elioGpSetz(G); elioSNeu("geplant"); return true; }
    if(a==="gperledigt"){ const G=elioGp(), x=G.aufgaben.find(y=>y.id===t.dataset.id); if(!x) return true; x.erledigt=x.erledigt?null:Date.now(); elioGpSetz(G); elioSNeu("geplant"); return true; }
    if(a==="gplos"){ elioGpLos(t.dataset.art,t.dataset.id); return true; }
    return false; }
