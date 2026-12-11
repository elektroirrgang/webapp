  /* ===== Beitrags-Werkstatt (Max 11.12.2026: „mit Elio die Beiträge für Normen & Vorschriften und das Betriebshandbuch machen“)
     Im Seitenbereich der beiden Bücher: Thema, Kapitel, Stichpunkte und gewünschte Bausteine angeben → Elio schreibt den Beitrag im
     Textformat der App (hbMd: ##, -, 1., > , > ! , | Tabelle |, [[Schaubild]], ?? offen) → Vorschau 1:1 wie im Buch → „Ändern lassen“
     oder selbst nachbessern → als Entwurf bzw. Vorschlag speichern. Elio gibt nie selbst frei:
     - Betriebshandbuch: neuer Beitrag = Entwurf (stand 0), Überarbeitung = Vorschlag am Artikel; Chef/Büro geben in der Übersicht frei.
     - Normen & Vorschriften: Datenart „normen“; Entwürfe und Vorschläge sehen nur Chef/Büro, die geben hier in der Werkstatt frei. ===== */
  const ELIO_WK_FUNKE='<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/>';
  const ELIO_WK_BS={handbuch:[["schritte","Schritte 1-2-3"],["tabelle","Tabelle"],["hinweis","Hinweis"],["warnung","Warnung"],["checkliste","Checkliste"],["anruf","Anruf-Knopf"],["offen","Offene Fragen markieren"]],
    normen:[["tabelle","Tabelle mit Grenzwerten"],["schritte","Prüfschritte"],["hinweis","Praxis-Hinweis"],["warnung","Warnung"],["checkliste","Checkliste"],["offen","Unsicheres markieren"]]};
  const elioWkDarf=()=>{ try{ return typeof hbDarf==="function"&&hbDarf(); }catch(e){ return false; } };
  const elioWkKap=buch=>{ try{ return buch==="normen"?NR_KAPITEL:HB_KAPITEL; }catch(e){ return []; } };
  const elioWkSchaubilder=()=>{ try{ return HB_SCHAUBILDER||[]; }catch(e){ return []; } };
  function elioWkStart(r,buch,basisId){ const a=basisId?elioWkArt(buch,basisId):null;
    r.werk={buch,basis:a?a.id:"",kapitel:a?a.kapitel:(r.kap||(elioWkKap(buch)[0]||[""])[0]),titel:a?a.titel:"",norm:a?(a.norm||""):"",wunsch:"",bs:[],
      text:a?String(a.inhalt||""):"",ck:a?(a.checkliste||[]).slice():[],alt:a?String(a.inhalt||""):"",aend:"",roh:false,lauf:"",fehler:"",fertig:""}; elioSeiteFill(); }
  function elioWkArt(buch,id){ try{ return (buch==="normen"?nrAlle():hbAlle()).find(a=>String(a.id)===String(id))||null; }catch(e){ return null; } }
  function elioWkVorschau(w){ const a={id:w.basis||"neu",titel:w.titel,inhalt:w.text,kapitel:w.kapitel};
    let t=w.text; try{ if(w.buch!=="normen"&&typeof hbMitSchaubild==="function") t=hbMitSchaubild(a,false); }catch(e){}
    let h=""; try{ h=typeof hbMd==="function"?hbMd(t):elioMd(t); }catch(e){ h=elioMd(t); }
    return `<div class="elio-hbapp"><div class="narrow hb hb-art${w.buch==="normen"?" nr-art":""}"><h2 class="elio-hbt">${esc0(w.titel||"Ohne Titel")}</h2>${w.buch==="normen"&&w.norm?`<div class="nr-norm">${esc0(w.norm)}</div>`:""}<article class="hb-text">${h}</article>
      ${w.ck.length?`<div class="elio-wkck"><b>Checkliste</b>${w.ck.map(c=>`<div><span class="elio-gpring"></span>${esc0(c)}</div>`).join("")}</div>`:""}
      ${w.buch==="normen"?`<p class="hint" style="margin-top:14px">Eigene Zusammenfassung – kein Normtext im Wortlaut. Maßgeblich ist die Original-Norm.</p>`:""}</div></div>`; }
  function elioWkHTML(r){ const w=r.werk, N=w.buch==="normen", K=elioWkKap(w.buch), basis=w.basis?elioWkArt(w.buch,w.basis):null;
    const zur=`<button class="elio-kb2" data-elio="wkzu" title="Zurück">${sv('<path d="M19 12H5M11 6l-6 6 6 6"/>')}</button>`;
    const chips=(name,L,an,mehr)=>`<div class="elio-gpchips">${L.map(([v,t])=>`<button class="elio-gpc${(mehr?an.includes(v):an===v)?" an":""}" data-elio="wkchip" data-n="${name}" data-v="${esc0(v)}">${esc0(t)}</button>`).join("")}</div>`;
    const sb=N?[]:elioWkSchaubilder().map(([k,t])=>["sb:"+k,"Schaubild: "+t]);
    const form=`<div class="elio-bhk"><b class="elio-bhkt">${basis?"Was soll Elio ändern?":"Worum geht es?"}</b>
        ${basis?"":`<input class="elio-bhin" data-wk="titel" value="${esc0(w.titel)}" placeholder="Titel, z. B. ${N?"Schleifenimpedanz messen":"Verteiler beschriften"}">`}
        ${N&&!basis?`<input class="elio-bhin" data-wk="norm" value="${esc0(w.norm)}" placeholder="Grundlage, z. B. DIN VDE 0100-600">`:""}
        ${basis?"":`<div class="elio-gplbl">Kapitel</div>${chips("kapitel",K,w.kapitel,false)}`}
        <textarea class="elio-bhin elio-bhnotiz" data-wk="wunsch" rows="4" placeholder="${basis?"z. B. Abschnitt zu Typ B ergänzen, Tabelle mit Auslösezeiten, kürzer fassen …":"Stichpunkte: Was soll rein? Wie macht ihr das bei Irrgang? Worauf kommt es an?"}">${esc0(w.wunsch)}</textarea>
        <div class="elio-gplbl">Bausteine</div>${chips("bs",[...ELIO_WK_BS[w.buch],...sb],w.bs,true)}</div>`;
    const knopf=`<button class="elio-bhknopf elio-bhlos" data-elio="wklos"${w.lauf?" disabled":""}>${w.lauf?esc0(w.lauf):basis?(w.text!==w.alt?"Noch einmal überarbeiten":"Elio überarbeitet den Beitrag"):w.text?"Neu schreiben":"Elio schreibt den Beitrag"}</button>`;
    const fertig=w.text&&(!basis||w.text!==w.alt);
    const vor=fertig?`<div class="elio-wkvk"><b>Vorschau</b><span>so sieht es im Buch aus</span><span class="elio-sp"></span><button class="elio-bhlink" data-elio="wkroh">${w.roh?"Vorschau":"Text bearbeiten"}</button></div>
        ${w.roh?`<textarea class="elio-bhin elio-wkroh" data-wk="text" rows="18">${esc0(w.text)}</textarea><textarea class="elio-bhin" data-wk="ck" rows="3" placeholder="Checkliste – ein Punkt pro Zeile">${esc0(w.ck.join("\n"))}</textarea>`:`<div class="elio-wkvor">${elioWkVorschau(w)}</div>`}
        <div class="elio-bhk"><b class="elio-bhkt">Ändern lassen</b><div class="elio-wkaend"><input class="elio-bhin" data-wk="aend" value="${esc0(w.aend)}" placeholder="z. B. kürzer, mehr Praxis, Tabelle statt Liste …"><button class="elio-bhknopf" data-elio="wkaend"${w.lauf?" disabled":""}>Ändern</button></div></div>
        <div class="elio-wkfuss"><span>${N?(elioWkDarf()?"Als Entwurf speichern – freigeben kannst du danach hier.":"Wird als Vorschlag gespeichert – Chef oder Büro geben frei."):(basis?"Wird als Vorschlag am Artikel gespeichert – Chef oder Büro geben in der Übersicht frei.":"Wird als Entwurf im Handbuch gespeichert – Chef oder Büro geben in der Übersicht frei.")}</span>
          <button class="elio-bhknopf" data-elio="wkspeich">${basis?"Als Vorschlag speichern":"Als Entwurf speichern"}</button></div>`:"";
    const offen=N&&elioWkDarf()?elioWkOffenHTML():"";
    return `<div class="elio-rbar">${zur}<b class="elio-rt">${basis?"Überarbeiten: "+esc0(basis.titel):N?"Neuer Normen-Beitrag":"Neuer Handbuch-Beitrag"}</b><span class="elio-sp"></span></div>
      <div class="elio-bh elio-wk">${w.fertig?`<div class="elio-wkok">${esc0(w.fertig)}</div>`:""}${form}${w.fehler?`<div class="elio-bhfehler">${esc0(w.fehler)}</div>`:""}${knopf}${vor}${offen}</div>`; }
  /* Normen: Entwürfe und Vorschläge zur Freigabe (nur Chef/Büro) */
  function elioWkOffenHTML(){ let L=[]; try{ L=(typeof live==="function"&&DB.normen?live("normen"):[]).filter(r=>!r.deleted); }catch(e){}
    const E=L.filter(r=>r.entwurf&&!(+r.stand>0)), V=L.flatMap(r=>(r.vorschlaege||[]).filter(v=>!v.erledigt).map(v=>({r,v})));
    if(!E.length&&!V.length) return "";
    return `<div class="elio-bhk"><b class="elio-bhkt">Warten auf Freigabe</b>${E.map(r=>`<div class="elio-wkfr"><span><b>${esc0(r.titel)}</b><small>Neuer Beitrag · ${esc0((r.entwurf&&r.entwurf.von)||"")} · ${esc0((r.entwurf&&r.entwurf.am)||"")}</small></span><button class="elio-bhlink" data-elio="wkfreiab" data-id="${esc0(r.id)}">Ansehen</button><button class="elio-bhknopf" data-elio="wkfrei" data-id="${esc0(r.id)}">Freigeben</button></div>`).join("")}
      ${V.map(({r,v})=>`<div class="elio-wkfr"><span><b>${esc0(v.titel||r.titel)}</b><small>Vorschlag · ${esc0(v.von||"")} · ${esc0(v.am||"")}</small></span><button class="elio-bhknopf" data-elio="wkfrei" data-id="${esc0(r.id)}" data-v="${esc0(v.id)}">Übernehmen</button></div>`).join("")}</div>`; }

  /* ---------- Elio schreibt ---------- */
  function elioWkJson(t){ const s=String(t||""), a=s.indexOf("{"), b=s.lastIndexOf("}"); if(a<0||b<=a) return null; try{ return JSON.parse(s.slice(a,b+1)); }catch(e){ return null; } }
  function elioWkBeispiel(w){ try{ const L=(w.buch==="normen"?nrAlle():hbAlle()).filter(a=>a.inhalt&&a.id!==w.basis&&(w.buch==="normen"||+a.stand>0));
      const a=L.find(x=>x.kapitel===w.kapitel&&String(x.inhalt).length>600)||L.find(x=>String(x.inhalt).length>800); return a?`### Beispiel „${a.titel}“\n${String(a.inhalt).slice(0,3200)}`:""; }catch(e){ return ""; } }
  async function elioWkSchreiben(r,aenderung){ const w=r.werk; if(!w||w.lauf) return; const N=w.buch==="normen", basis=w.basis;
    if(!aenderung&&!basis&&!String(w.titel||"").trim()){ w.fehler="Gib zuerst einen Titel ein."; elioSeiteFill(); return; }
    if(basis&&!aenderung&&!String(w.wunsch||"").trim()){ w.fehler="Schreib kurz, was Elio ändern soll."; elioSeiteFill(); return; }
    const kapT=(elioWkKap(w.buch).find(([k])=>k===w.kapitel)||[,""])[1], bsT=w.bs.map(v=>v.startsWith("sb:")?"Schaubild [["+v.slice(3)+"]]":(ELIO_WK_BS[w.buch].find(x=>x[0]===v)||[,v])[1]);
    const sys=`Du schreibst Beiträge für ${N?"das Nachschlagewerk „Normen & Vorschriften“":"das Betriebshandbuch"} von Elektro Irrgang (Elektrohandwerk, Inh. Joachim Irrgang) – Leser sind Monteure, Gesellen und Azubis.
Schreib im Stil des Beispiels: kurze Absätze, klar, praxisnah, Du-Form wie im Beispiel, keine Füllsätze.
TEXTFORMAT (nur diese Zeichen benutzen, so wie im Beispiel):
- „## “ Zwischenüberschrift (keine Überschrift mit dem Titel am Anfang)
- Leerzeile = neuer Absatz, **fett** für Wichtiges
- „- “ Aufzählung, „1. “ Schritte
- „> “ Hinweis, „> ! “ Warnung (je eine Zeile)
- Tabelle: „| Kopf | Kopf |“, darunter Zeilen „| a | b |“ (keine Trennzeile mit ---)
- „[[name]]“ Schaubild – nur diese Namen: ${elioWkSchaubilder().map(x=>x[0]).join(", ")||"keine"}
- „[Text](tel:+49…)“ Anruf-Knopf, „[Text](https://…)“ Link
- „?? “ am Zeilenanfang = offene Frage für Chef/Büro
${N?`REGELN NORMEN: Eigene Zusammenfassung – NIE Normtext im Wortlaut zitieren. Grenzwerte und Abschnittsnummern nur, wenn du dir sicher bist; sonst als „?? “ markieren. Grundlage (Norm/Vorschrift) ins Feld „norm“.`:`REGELN HANDBUCH: Interne Abläufe von Irrgang (Namen, Telefonnummern, Lagerorte, Zuständigkeiten) nie erfinden – was in den Stichpunkten fehlt, als „?? “ markieren.`}
Antworte NUR mit JSON: {"titel":"…",${N?`"norm":"…",`:""}"inhalt":"…","checkliste":["…"]} – „checkliste“ nur, wenn eine Checkliste gewünscht ist, sonst [].`;
    const bsp=elioWkBeispiel(w);
    const frage=basis||aenderung?`Hier ist der aktuelle Beitrag „${w.titel}“${N&&w.norm?` (Grundlage: ${w.norm})`:""}:\n\n${w.text}\n\n${w.ck.length?"Checkliste:\n- "+w.ck.join("\n- ")+"\n\n":""}Bitte überarbeite ihn: ${aenderung||w.wunsch}${bsT.length?`\nBausteine, die drin sein sollen: ${bsT.join(", ")}.`:""}\nGib den ganzen Beitrag zurück.`
      :`Neuer Beitrag „${w.titel}“ im Kapitel „${kapT}“.${N&&w.norm?` Grundlage: ${w.norm}.`:""}\n${w.wunsch?`Stichpunkte vom Mitarbeiter:\n${w.wunsch}\n`:""}${bsT.length?`Bausteine, die drin sein sollen: ${bsT.join(", ")}.`:""}`;
    w.lauf=aenderung?"Elio ändert …":"Elio schreibt …"; w.fehler=""; w.fertig=""; elioSeiteFill();
    try{ const R=await elioModellRuf(elioAnschluss(),{system:sys+(bsp?"\n\n"+bsp:""),messages:[{role:"user",content:frage}],tools:[],max_tokens:12000});
      const j=elioWkJson((R.inhalt||[]).filter(b=>b.type==="text").map(b=>b.text).join(""));
      if(!j||!j.inhalt) throw {message:"Elio hat nicht im erwarteten Format geantwortet – bitte noch einmal."};
      if(j.titel&&!basis) w.titel=String(j.titel).trim(); if(N&&j.norm&&!basis) w.norm=String(j.norm).trim();
      w.text=String(j.inhalt).replace(/\r/g,"").trim(); w.ck=Array.isArray(j.checkliste)?j.checkliste.map(String).filter(Boolean):w.ck; w.aend=""; w.roh=false; }
    catch(e){ w.fehler=(e&&e.message)||"Elio konnte den Beitrag nicht schreiben."; }
    w.lauf=""; elioSeiteFill(); }

  /* ---------- Speichern (nie direkt freigeben) ---------- */
  function elioWkSpeichern(r){ const w=r.werk; if(!w||!w.text) return; const N=w.buch==="normen", kind=N?"normen":"handbuch";
    if(typeof saveRec!=="function"||!DB[kind]){ w.fehler="Speichern geht nur in der Übersicht (angemeldet)."; elioSeiteFill(); return; }
    const me=(typeof ME!=="undefined"&&ME)||{}, heute=typeof today==="function"?today():new Date().toISOString().slice(0,10), titel=String(w.titel||"").trim()||"Ohne Titel";
    if(w.basis){ const alt=DB[kind].get(w.basis), rec=alt||{id:w.basis,vorschlaege:[]};
      if(!alt&&!N){ const a=elioWkArt("handbuch",w.basis)||{}; Object.assign(rec,{kapitel:a.kapitel,titel:a.titel,inhalt:a.inhalt,checkliste:a.checkliste||[],fotos:a.fotos||[],apps:a.apps||[],stand:0}); }
      rec.vorschlaege=(rec.vorschlaege||[]).filter(x=>!x.erledigt);
      rec.vorschlaege.push({id:(typeof uid==="function"?uid():Date.now().toString(36)),von:me.name||"",mail:me.mail||"",am:heute,titel,kapitel:w.kapitel,inhalt:w.text,checkliste:w.ck,...(N?{norm:w.norm}:{fotos:(alt&&alt.fotos)||[]}),notiz:"Mit Elio überarbeitet: "+String(w.wunsch||"").trim(),mitElio:true});
      saveRec(kind,rec,!alt); w.fertig="Als Vorschlag gespeichert – Chef oder Büro geben frei."; }
    else { const id=(N?"nr-":"hb-")+(typeof uid==="function"?uid():Date.now().toString(36));
      saveRec(kind,{id,kapitel:w.kapitel,titel,inhalt:w.text,checkliste:w.ck,fotos:[],apps:[],stand:0,vorschlaege:[],...(N?{norm:w.norm}:{}),entwurf:{von:me.name||"",mail:me.mail||"",am:heute,mitElio:true}},true);
      w.basis=""; w.fertig=N?"Als Entwurf gespeichert – sichtbar für Chef und Büro, bis er freigegeben ist.":"Als Entwurf im Handbuch gespeichert – Chef oder Büro geben in der Übersicht frei."; }
    w.text=""; w.ck=[]; w.wunsch=""; w.bs=[]; w.titel=""; w.norm=""; w.alt=""; elioSeiteFill(); }
  function elioWkFreigeben(id,vid){ if(!elioWkDarf()||!DB.normen) return; const rec=DB.normen.get(id); if(!rec) return; const me=(typeof ME!=="undefined"&&ME)||{}, heute=typeof today==="function"?today():"";
    if(vid){ const v=(rec.vorschlaege||[]).find(x=>x.id===vid); if(!v) return; const V=(NR_VORLAGE||[]).find(x=>x.id===id)||{};
      Object.assign(rec,{titel:v.titel||rec.titel||V.titel,kapitel:v.kapitel||rec.kapitel||V.kapitel,inhalt:v.inhalt,checkliste:v.checkliste||[],norm:v.norm!=null?v.norm:(rec.norm||V.norm||"")}); v.erledigt=true; }
    else delete rec.entwurf;
    rec.stand=(+rec.stand||0)+1; rec.frei={von:me.name||"",am:heute}; saveRec("normen",rec,false); elioSeiteFill(); }
  /* Eingaben direkt in den Zustand (ohne neu zu zeichnen) */
  if(!window._elioWkB){ window._elioWkB=1; window.addEventListener("input",e=>{ const el=e.target; if(!el||!el.dataset||!el.dataset.wk||!el.closest(".elio-wk")) return;
      const r=elioHbAkt(); if(!r||!r.werk) return; const f=el.dataset.wk; if(f==="ck") r.werk.ck=el.value.split("\n").map(x=>x.trim()).filter(Boolean); else r.werk[f]=el.value; },true); }
  function elioWkAktionen(buch){ const R=()=>{ const r=elioHbAkt(); return r&&r.werk?r:null; };
    return {
      /* Buch immer aus dem offenen Reiter – beide Bücher teilen sich die Aktionen */
      wkneu:()=>{ const r=elioHbAkt(); if(r) elioWkStart(r,r.typ==="nr"?"normen":"handbuch",null); },
      wkueber:()=>{ const r=elioHbAkt(); if(r&&r.aid) elioWkStart(r,r.typ==="nr"?"normen":"handbuch",r.aid); },
      wkzu:()=>{ const r=elioHbAkt(); if(r){ r.werk=null; elioSeiteFill(); } },
      wkchip:t=>{ const r=R(); if(!r) return; const w=r.werk, n=t.dataset.n, v=t.dataset.v; if(n==="kapitel") w.kapitel=v; else w.bs=w.bs.includes(v)?w.bs.filter(x=>x!==v):[...w.bs,v]; elioSeiteFill(); },
      wklos:()=>{ const r=R(); if(r) elioWkSchreiben(r,""); },
      wkaend:()=>{ const r=R(); if(!r) return; const a=String(r.werk.aend||"").trim(); if(!a){ r.werk.fehler="Schreib kurz, was Elio ändern soll."; elioSeiteFill(); return; } elioWkSchreiben(r,a); },
      wkroh:()=>{ const r=R(); if(r){ r.werk.roh=!r.werk.roh; elioSeiteFill(); } },
      wkspeich:()=>{ const r=R(); if(r) elioWkSpeichern(r); },
      wkfrei:t=>elioWkFreigeben(t.dataset.id,t.dataset.v||""),
      wkfreiab:t=>{ const r=elioHbAkt(); if(!r) return; r.werk=null; r.aid=t.dataset.id; r.titel="Entwurf"; elioSeiteFill(); } }; }
