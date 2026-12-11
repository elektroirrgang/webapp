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
  function elioGp(){ const d=elioLS("elio_geplant",null)||{}; return {aufgaben:d.aufgaben||[],routinen:d.routinen||[],workflows:d.workflows||[]}; }
  function elioGpSetz(G){ elioLSSet("elio_geplant",G); elioGpPunkt(); }
  const elioGpId=p=>p+"-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const elioGpUhr=d=>d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});
  function elioGpTag(d){ const h=new Date(); h.setHours(0,0,0,0); const x=new Date(d); x.setHours(0,0,0,0); const n=Math.round((x-h)/864e5);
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
  function elioGpHTML(){ const tab=(ELIO.sf.geplant||{}).art||"routinen";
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
          <span class="s">${esc0(elioGpPlan(r))}${q.length?" · "+esc0(q.join(", ")):""}</span><span class="s">${!r.an?"Pausiert":f?`<span class="elio-gprot">Fällig seit ${elioGpTag(f)}, ${elioGpUhr(f)}</span>`:n?`Nächster Lauf: ${elioGpTag(n)}, ${elioGpUhr(n)}`:""}${r.letzter?` · Zuletzt ${elioGpTag(new Date(r.letzter))}, ${elioGpUhr(new Date(r.letzter))}`:""}</span></span>
          ${f?`<button class="btn-text elio-gplos" data-elio="gplos" data-art="routinen" data-id="${r.id}">Jetzt ausführen</button>`:""}
          <button class="elio-gpsw" role="switch" aria-checked="${!!r.an}" data-elio="gpan" data-art="routinen" data-id="${r.id}" aria-label="An/Aus"><span class="schalter${r.an?" an":""}"><i></i></span></button></div>`; };
      return (R.length?`<div class="list">${R.map(zeile).join("")}</div>`:elioLeerHTML("Noch keine Routinen","Routinen laufen zu festen Zeiten – zum Beispiel jeden Morgen ein Briefing. Nimm eine Vorlage oder leg eine eigene an."))+vorl("routinen")+
        `<p class="meta elio-gphin">Routinen laufen im Moment nur, solange Elio offen ist – was in der Zwischenzeit fällig wurde, zeigt Elio an. Später übernimmt das der Firmenserver, dann laufen sie auch, wenn alles zu ist.</p>`; }
    const W=G.workflows;
    const zeile=w=>`<div class="li elio-gpli"><span class="av">${aic("tune")}</span><span class="lt" role="button" tabindex="0" data-elio="gpbearb" data-art="workflows" data-id="${w.id}"><span class="h">${esc0(w.name||"Workflow")}</span>
        <span class="s">Wenn: ${esc0((ELIO_GP_WENN.find(x=>x[0]===w.wenn)||[0,"–"])[1])}</span><span class="s">Dann: ${esc0((ELIO_GP_DANN.find(x=>x[0]===w.dann)||[0,"–"])[1])}</span></span>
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
    const anw=x.anweisung||x.titel||""; if(art==="routinen") x.letzter=Date.now(); else { x.erledigt=Date.now(); } elioGpSetz(G);
    const q=(x.quellen||[]).map(v=>(ELIO_GP_QUELLEN.find(y=>y[0]===v)||[0,v,true])).filter(v=>!v[2]).map(v=>v[1]);
    elioEinstZu(); elioNeu();
    const txt=`${art==="routinen"?"Routine":"Aufgabe"} „${x.name||x.titel}“: ${anw}${q.length?`\n(Hinweis: ${q.join(", ")} ${q.length>1?"sind":"ist"} noch nicht angebunden – arbeite mit dem, was du hast, und sag kurz, was fehlt.)`:""}`;
    elioSenden(txt);
    const warte=(n)=>{ if(ELIO.chatId){ let abs=elioAbs(); if(!abs.some(a=>a.id==="geplant")){ abs.push({id:"geplant",name:"Geplant",chats:[]}); elioLSSet("elio_abs",abs); } elioChatInAbs(ELIO.chatId,"geplant"); } else if(n<20) setTimeout(()=>warte(n+1),500); };
    setTimeout(()=>warte(0),600); }
  /* Aktionen der Seite – vom Klick-Verteiler in elio.js aufgerufen; true = erledigt */
  function elioGpAktion(a,t){
    if(a==="gpneu"){ const tab=(ELIO.sf.geplant||{}).art||"routinen"; elioGpDlg(tab,null); return true; }
    if(a==="gpbearb"){ const x=elioGp()[t.dataset.art].find(y=>y.id===t.dataset.id); if(x) elioGpDlg(t.dataset.art,x); return true; }
    if(a==="gpvorlage"){ const v=ELIO_GP_VORLAGEN[t.dataset.art].find(y=>y.name===t.dataset.n); if(v) elioGpDlg(t.dataset.art,JSON.parse(JSON.stringify(v))); return true; }
    if(a==="gpchip"){ const c=t.closest(".elio-gpchips"); if(c.dataset.mehr) t.classList.toggle("an"); else c.querySelectorAll(".elio-gpc").forEach(b=>b.classList.toggle("an",b===t)); return true; }
    if(a==="gpspeich"){ elioGpSpeichern(); return true; }
    if(a==="gploesch"){ const E=ELIO._gpEdit; if(!E||!E.id) return true; const G=elioGp(); G[E.art]=G[E.art].filter(y=>y.id!==E.id); elioGpSetz(G); elioDlgZu(); elioSNeu("geplant"); return true; }
    if(a==="gpan"){ const G=elioGp(), x=G[t.dataset.art].find(y=>y.id===t.dataset.id); if(!x) return true; x.an=!x.an; if(x.an&&t.dataset.art==="routinen") x.letzter=Date.now(); x.geaendert=Date.now(); elioGpSetz(G); elioSNeu("geplant"); return true; }
    if(a==="gperledigt"){ const G=elioGp(), x=G.aufgaben.find(y=>y.id===t.dataset.id); if(!x) return true; x.erledigt=x.erledigt?null:Date.now(); elioGpSetz(G); elioSNeu("geplant"); return true; }
    if(a==="gplos"){ elioGpLos(t.dataset.art,t.dataset.id); return true; }
    return false; }
