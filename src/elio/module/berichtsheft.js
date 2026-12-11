  /* Elio-Modul Berichtsheft – nur für Azubis (Max 11.12.2026). Stil: berichtsheft.css, Plan: docs/elio.md
     1. Stil lernen: Ezubis-Export (PDF) einlesen → letzte Wochen + Zusatzberichte als Beispiele, alle Zusatzbericht-Themen.
     2. Woche: je Tag Art, Beginn und Stichpunkte (bis ERP/nexilo angebunden sind, tippt der Azubi die Stichpunkte selbst).
     3. Elio schreibt je Tag einen Absatz im Stil des Azubis und einen Zusatzbericht zu einem noch nicht behandelten Thema –
        zum Kopieren nach Ezubis. Daten nur beim Azubi selbst (localStorage, Abgleich in seinen eigenen Elio-Ordner). */
  const ELIO_BHGLYPH='<svg viewBox="0 0 20 20" fill="none"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="1.55" d="M5.2 2.85H15.75Q17.1 2.85 17.1 4.2V16Q17.1 17.2 15.9 17.2H5.2A2.3 2.3 0 0 1 2.9 14.9V5.15A2.3 2.3 0 0 1 5.2 2.85ZM6.15 3V17"/><path stroke-width="1.45" d="M9 7.2h5M9 10h5M9 12.8h3"/></g></svg>';
  const ELIO_BH_ARTEN=[["betrieb","Betrieb"],["schule","Schule"],["frei","Frei"],["krank","Krank"],["urlaub","Urlaub"],["anderes","Anderes"]];
  const ELIO_BH_TAGE=["MO","DI","MI","DO","FR"];
  const ELIO_BH_KOPIE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/></svg>';
  const ELIO_BH_PFEIL=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d<0?"M15 5l-7 7 7 7":"M9 5l7 7-7 7"}"/></svg>`;
  /* Azubi = Stufe „Azubi“ in der Mitarbeiterliste (maStufe aus profil.js); nach Ausbildungsende automatisch nicht mehr */
  function elioIstAzubi(){ try{ const mail=String((elioMe()||{}).mail||"").toLowerCase(); if(!mail||typeof team!=="function"||typeof maStufe!=="function") return false;
      const m=team().find(x=>String(x.mail||"").toLowerCase()===mail); return !!m&&maStufe(m).k==="azubi"; }catch(e){ return false; } }

  /* ---------- Datum und Woche ---------- */
  const elioBhZ=n=>String(n).padStart(2,"0");
  function elioBhMontag(d){ const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()); x.setDate(x.getDate()-((x.getDay()+6)%7)); return x; }
  function elioBhIso(d){ return d.getFullYear()+"-"+elioBhZ(d.getMonth()+1)+"-"+elioBhZ(d.getDate()); }
  function elioBhAusIso(s){ const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(String(s||"")); return m?new Date(+m[1],+m[2]-1,+m[3]):elioBhMontag(new Date()); }
  function elioBhPlus(d,n){ const x=new Date(d); x.setDate(x.getDate()+n); return x; }
  function elioBhDe(d,jahr){ return elioBhZ(d.getDate())+"."+elioBhZ(d.getMonth()+1)+"."+(jahr===false?"":d.getFullYear()); }
  function elioBhKW(mo){ const t=elioBhPlus(mo,3), j=new Date(t.getFullYear(),0,4); return {kw:1+Math.round(((t-j)/864e5-3+((j.getDay()+6)%7))/7),jahr:t.getFullYear()}; }

  /* ---------- Speicher (nur beim Azubi) ---------- */
  function elioBhStil(){ return elioLS("elio_bh_stil",null); }
  function elioBhAlle(){ return elioLS("elio_bh_wochen",{})||{}; }
  let _elioBhT=null;
  function elioBhSichern(W,sofort){ try{ const k=Object.keys(W).sort(); k.slice(0,Math.max(0,k.length-12)).forEach(x=>delete W[x]); localStorage.setItem("elio_bh_wochen",JSON.stringify(W)); }catch(e){}
    clearTimeout(_elioBhT); if(sofort) elioEinstGeaendert(); else _elioBhT=setTimeout(elioEinstGeaendert,1500); }
  function elioBhWoche(mo){ const W=elioBhAlle(), k=elioBhIso(mo); if(W[k]) return W[k];
    /* neue Woche: Arten und Beginn wie in der letzten gespeicherten Woche (Schultag ist meist derselbe) */
    const vor=Object.keys(W).filter(x=>x<k).sort().pop(), v=vor&&W[vor];
    return {tage:ELIO_BH_TAGE.map((_,i)=>({art:v&&v.tage[i]?v.tage[i].art:"betrieb",beginn:v&&v.tage[i]?v.tage[i].beginn:"7:30",notiz:""})),thema:"",erg:null}; }
  function elioBhSetze(mo,f,sofort){ const W=elioBhAlle(), k=elioBhIso(mo); W[k]=W[k]||elioBhWoche(mo); f(W[k]); elioBhSichern(W,sofort); return W[k]; }
  function elioBhAkt(){ return (ELIO.reiter||[]).find(r=>r.id===ELIO.reiterAkt&&r.typ==="bh")||null; }
  function elioBhMo(r){ return elioBhAusIso(r&&r.mo); }
  function elioBhNeu(){ const b0=document.querySelector(".elio-bh"), sc=b0?b0.scrollTop:0; elioSeiteFill(); const n=document.querySelector(".elio-bh"); if(n) n.scrollTop=sc; }

  /* ---------- Ezubis-PDF lesen ---------- */
  async function elioBhPdfZeilen(buf){ const lib=await elioPdfLib(), doc=await lib.getDocument({data:new Uint8Array(buf)}).promise, Z=[];
    for(let p=1;p<=doc.numPages;p++){ const tc=await (await doc.getPage(p)).getTextContent(), L=[]; let cur="", y=null;
      tc.items.forEach(it=>{ const iy=it.transform?Math.round(it.transform[5]):y; if(y!=null&&iy!=null&&Math.abs(iy-y)>2&&cur.trim()){ L.push(cur.trim()); cur=""; }
        cur+=it.str||""; y=iy; if(it.hasEOL&&cur.trim()){ L.push(cur.trim()); cur=""; } });
      if(cur.trim()) L.push(cur.trim());
      /* Kopf jeder Seite (Name, Ausbildungsberuf, Ausbildungsbetrieb und ihre Werte) weglassen */
      const k=L.slice(0,6); if(k.includes("Name")&&k.includes("Ausbildungsbetrieb")) L.splice(0,6);
      Z.push(...L); }
    return Z; }
  function elioBhPdfLesen(Z){ const S={name:"",beruf:"",wochen:[],zusatz:[]}; let w=null, block=null, zb=null;
    const D=/^(\d\d\.\d\d\.\d{4})$/, zu=()=>{ if(zb){ zb.text=zb.L.join("\n").trim(); delete zb.L; if(zb.titel||zb.text) S.zusatz.push(zb); } zb=null; };
    const tz=()=>{ if(w&&block){ const t=block.L.join(" ").replace(/\s+/g," ").trim(); w[block.art]=t?t.split(/\s*—\s*/).filter(Boolean):[]; } block=null; };
    for(let i=0;i<Z.length;i++){ const l=Z[i];
      let m;
      if(!S.name&&(m=/^Name\s+(.+)$/.exec(l))){ S.name=m[1].trim(); continue; }
      if(!S.beruf&&(m=/^Ausbildungsberuf\s+(.+)$/.exec(l))){ S.beruf=(m[1]+(Z[i+1]&&!/^Ausbildungs/.test(Z[i+1])?" "+Z[i+1]:"")).trim(); continue; }
      if((m=/^Ausbildungsnachweis #(\d+)/.exec(l))){ tz(); zu(); const k=/\(KW (\d+)-(\d{4})\)/.exec(Z[i+1]||""), d=/^(\d\d\.\d\d\.\d{4})/.exec(Z[i+1]||"");
        w={nr:+m[1],kw:k?+k[1]:0,jahr:k?+k[2]:0,von:d?d[1]:"",betrieb:[],schule:[],anderes:[]}; S.wochen.push(w); continue; }
      if((m=/^Zusatzbericht (\d\d\.\d\d\.\d{4})$/.exec(l))){ tz();
        /* neuer Bericht nur, wenn in den nächsten Zeilen „Datum · Titel“ folgt – sonst ist es die Fortsetzungsseite */
        let j=i+1, neu=-1; for(;j<Math.min(Z.length,i+6);j++){ if(Z[j].startsWith(m[1]+" · ")){ neu=j; break; } }
        if(neu<0){ i++; if(Z[i]&&!/^KW \d+$/.test(Z[i])) i--; continue; }
        zu(); const kw=/^KW (\d+)/.exec(Z[i+1]||""), rest=Z[neu].slice(m[1].length+3).trim();
        zb={datum:m[1],kw:kw?+kw[1]:0,titel:rest==="Wochenbericht"?(Z[neu+1]||""):rest,L:[]}; i=rest==="Wochenbericht"?neu+1:neu; continue; }
      if(/^(KW \d+(-\d{4})? )?SIGNIERT VON/i.test(l)||/^Powered by Zubido$/.test(l)) continue;
      if(w&&!zb&&/^(Betrieb|Schule|Anderes)$/.test(l)&&/^\d+:\d\d$/.test(Z[i+1]||"")){ tz(); block={art:l.toLowerCase(),L:[]}; i++; continue; }
      if(w&&!zb&&!block&&(/^(MO|DI|MI|DO|FR|SA|SO) \d\d\.\d\d\.\d{4}$/.test(l)||/^[A-ZÄÖÜ ,]+$/.test(l))) continue;
      if(zb){ if(!/^KW \d+$/.test(l)) zb.L.push(l); continue; }
      if(block) block.L.push(l); }
    tz(); zu();
    return S; }
  async function elioBhImport(f){ ELIO._bhLauf="PDF wird gelesen …"; ELIO._bhFehler=""; elioBhNeu();
    try{ const S=elioBhPdfLesen(await elioBhPdfZeilen(await f.arrayBuffer()));
      if(!S.wochen.length&&!S.zusatz.length) throw new Error("In dieser PDF habe ich keine Ezubis-Wochen gefunden. Bitte den Export „Ausbildungsnachweis“ aus Ezubis nehmen.");
      const W=S.wochen.filter(w=>w.betrieb.length||w.schule.length);
      const stil={name:S.name,beruf:S.beruf,datei:f.name,datum:Date.now(),anzahlWochen:S.wochen.length,anzahlZusatz:S.zusatz.length,
        wochen:W.slice(-8).map(w=>({kw:w.kw,jahr:w.jahr,von:w.von,betrieb:w.betrieb,schule:w.schule,anderes:w.anderes})),
        zusatz:S.zusatz.slice(-5).map(z=>({datum:z.datum,kw:z.kw,titel:z.titel,text:z.text.slice(0,3500)})),
        themen:[...new Set(S.zusatz.map(z=>z.titel).filter(Boolean))]};
      elioLSSet("elio_bh_stil",stil); ELIO._bhLauf=""; }
    catch(e){ ELIO._bhLauf=""; ELIO._bhFehler=(e&&e.message)||"Die PDF konnte nicht gelesen werden."; }
    elioBhNeu(); }

  /* ---------- Elio schreibt ---------- */
  function elioBhJson(t){ const s=String(t||""), a=s.indexOf("{"), b=s.lastIndexOf("}"); if(a<0||b<=a) return null; try{ return JSON.parse(s.slice(a,b+1)); }catch(e){ return null; } }
  async function elioBhSchreiben(){ const r=elioBhAkt(); if(!r||ELIO._bhLauf) return; const mo=elioBhMo(r), w=elioBhWoche(mo), st=elioBhStil(), k=elioBhKW(mo), me=elioMe()||{};
    const tage=w.tage.map((t,i)=>({i,tag:ELIO_BH_TAGE[i]+" "+elioBhDe(elioBhPlus(mo,i)),art:t.art,beginn:t.beginn,notiz:String(t.notiz||"").trim()}));
    const zuSchreiben=tage.filter(t=>t.notiz&&/^(betrieb|schule|anderes)$/.test(t.art));
    if(!zuSchreiben.length){ ELIO._bhFehler="Trag zuerst bei mindestens einem Tag Stichpunkte ein."; elioBhNeu(); return; }
    const name=(st&&st.name)||[me.vorname,me.nachname].filter(Boolean).join(" ")||me.voll||me.ruf||"der Azubi", beruf=(st&&st.beruf)||"Elektroniker – Fachrichtung Energie- und Gebäudetechnik";
    const bsp=st?st.wochen.slice(-4).map(x=>`### KW ${x.kw}-${x.jahr}\nBetrieb:\n${x.betrieb.join("\n—\n")}${x.schule.length?`\nSchule:\n${x.schule.join("\n—\n")}`:""}`).join("\n\n"):"";
    const zbsp=st?st.zusatz.slice(-2).map(z=>`### Zusatzbericht ${z.datum}: ${z.titel}\n${z.text}`).join("\n\n"):"";
    const zdat=elioBhDe(elioBhPlus(mo,4));   /* Zusatzbericht trägt in Ezubis das Datum vom Freitag */
    const sys=`Du schreibst Ausbildungsnachweise (Berichtsheft in Ezubis) für ${name}, Azubi ${beruf} bei Elektro Irrgang (Inh. Joachim Irrgang), Elektrohandwerk.`+
      `\nRegeln:\n- Schreib im Stil der Beispiele von ${name}: Ich-/Wir-Form, Satzlänge, Wortwahl und Detailtiefe wie dort – aber in korrekter deutscher Rechtschreibung.`+
      `\n- Erfinde keine Tätigkeiten, Kunden oder Orte. Formuliere nur aus, was in den Stichpunkten steht; fachlich darfst du erklären, was dabei gelernt bzw. beachtet wurde.`+
      `\n- Je Tag ein Absatz (Einstieg wie in den Beispielen, z. B. „Am Montag …“), ohne eckige Klammer am Ende (Beginn und Positionen trägt der Azubi in Ezubis selbst ein).`+
      `\n- „positionen“: Positionen aus dem Ausbildungsrahmenplan (z. B. „A/10/j“) nur, wenn in den Beispielen eine vergleichbare Tätigkeit mit genau diesen Positionen steht. Sonst leere Liste – nie raten.`+
      `\n- Schule: ein Absatz nach Doppelstunden, wie in den Beispielen.`+
      `\n- Zusatzbericht: ein Fachthema aus dieser Woche, das noch NICHT in der Liste der bisherigen Themen steht (es sei denn, der Azubi gibt ein Thema vor). Aufbau wie in den Beispielen: kurze Einleitung, Abschnitte mit Zwischenüberschrift und Doppelpunkt (z. B. „Funktionsweise:“), am Ende „Praxisbezug:“ mit dem Bezug zur Woche. Normen (DIN/VDE) nur mit Nummer nennen, nie im Wortlaut zitieren.`+
      `\n- Antworte NUR mit JSON in genau dieser Form: {"tage":[{"tag":<Index 0-4>,"text":"…","positionen":["…"]}],"zusatz":{"titel":"…","text":"…"}}`+
      (bsp?`\n\nBeispiele (Tagesberichte, Absätze durch „—“ getrennt):\n${bsp}`:"\n\n(Noch keine eigenen Beispiele eingelesen – schreib sachlich und einfach, wie ein Azubi im 2.–3. Lehrjahr.)")+
      (zbsp?`\n\nBeispiele (Zusatzberichte):\n${zbsp}`:"")+
      (st&&st.themen&&st.themen.length?`\n\nBisherige Zusatzbericht-Themen (nicht wiederholen):\n- ${st.themen.join("\n- ")}`:"");
    const frage=`Woche KW ${k.kw}-${k.jahr} (${elioBhDe(mo)} – ${elioBhDe(elioBhPlus(mo,4))}).\n`+
      tage.map(t=>`${t.i}: ${t.tag} · ${(ELIO_BH_ARTEN.find(a=>a[0]===t.art)||[0,t.art])[1]}${t.notiz?`\nStichpunkte: ${t.notiz}`:""}`).join("\n")+
      `\n\nZusatzbericht vom ${zdat}: ${String(w.thema||"").trim()?`Thema vorgegeben: „${String(w.thema).trim()}“`:"Thema bitte selbst aus der Woche wählen."}`;
    ELIO._bhLauf="Elio schreibt …"; ELIO._bhFehler=""; elioBhNeu();
    try{ const an=elioAnschluss(), erg=await elioModellRuf(an,{system:sys,messages:[{role:"user",content:frage}],tools:[],max_tokens:6000});
      const txt=(erg.inhalt||[]).filter(b=>b.type==="text").map(b=>b.text).join(""), j=elioBhJson(txt);
      if(!j||!Array.isArray(j.tage)) throw {message:"Elio hat nicht im erwarteten Format geantwortet. Bitte noch einmal versuchen."};
      const T=j.tage.map(t=>({tag:+t.tag,text:String(t.text||"").trim(),positionen:Array.isArray(t.positionen)?t.positionen.map(String):[]})).filter(t=>t.text&&t.tag>=0&&t.tag<5);
      elioBhSetze(mo,x=>{ x.erg={tage:T,zusatz:j.zusatz&&j.zusatz.text?{titel:String(j.zusatz.titel||"").trim(),text:String(j.zusatz.text).trim(),datum:zdat}:null,z:Date.now()}; },true); }
    catch(e){ ELIO._bhFehler=(e&&e.message)||"Elio konnte den Bericht nicht schreiben."; }
    ELIO._bhLauf=""; elioBhNeu(); }

  /* ---------- Ansicht ---------- */
  function elioBhHTML(r){ const mo=elioBhMo(r), w=elioBhWoche(mo), st=elioBhStil(), k=elioBhKW(mo), lauf=ELIO._bhLauf||"", fe=ELIO._bhFehler||"";
    const stilHTML=st?`<div class="elio-bhstil"><span>Stil gelernt aus ${st.anzahlWochen} Wochen und ${st.anzahlZusatz} Zusatzberichten</span><button class="elio-bhlink" data-elio="bhpdf">Neu einlesen</button></div>`
      :`<div class="elio-bhk elio-bhstart"><b>Damit Elio wie du schreibt</b><p>Exportiere dein Berichtsheft in Ezubis als PDF („Ausbildungsnachweis“) und gib es hier rein. Elio merkt sich deine Beispiele – nur für dich.</p><button class="elio-bhknopf" data-elio="bhpdf">PDF wählen</button></div>`;
    const tage=w.tage.map((t,i)=>{ const d=elioBhPlus(mo,i), schreibt=/^(betrieb|schule|anderes)$/.test(t.art);
      return `<div class="elio-bhk elio-bhtag"><div class="elio-bhtk"><b>${ELIO_BH_TAGE[i]} ${elioBhDe(d,false)}</b>${schreibt?`<label class="elio-bhbeg">Beginn<input class="elio-bhin" data-bh="beginn" data-t="${i}" value="${esc0(t.beginn||"")}" inputmode="numeric" maxlength="5"></label>`:""}</div>
        <div class="elio-bhchips">${ELIO_BH_ARTEN.map(a=>`<button class="elio-bhc${t.art===a[0]?" an":""}" data-elio="bhart" data-t="${i}" data-a="${a[0]}">${a[1]}</button>`).join("")}</div>
        ${schreibt?`<textarea class="elio-bhin elio-bhnotiz" data-bh="notiz" data-t="${i}" rows="2" placeholder="Stichpunkte: Was hast du gemacht?">${esc0(t.notiz||"")}</textarea>`:""}</div>`; }).join("");
    const e=w.erg, erg=e?`<div class="elio-bhh">Fertig zum Kopieren</div>`+
      e.tage.map(t=>{ const tg=w.tage[t.tag]||{}, a=(ELIO_BH_ARTEN.find(x=>x[0]===tg.art)||[0,""])[1];
        return `<div class="elio-bhk elio-bherg"><div class="elio-bhtk"><b>${ELIO_BH_TAGE[t.tag]} ${elioBhDe(elioBhPlus(mo,t.tag))}</b><span class="elio-bhart">${esc0(a)}${tg.beginn?` · ${esc0(tg.beginn)}`:""}</span><span class="elio-sp"></span>
          <button class="elio-bhkop" data-elio="bhkopie" data-k="t${t.tag}" title="Text kopieren">${ELIO_BH_KOPIE}<span>Kopieren</span></button></div>
          <p class="elio-bhtext">${esc0(t.text)}</p>${t.positionen.length?`<div class="elio-bhpos">Rahmenplan: ${esc0(t.positionen.join(", "))}</div>`:""}</div>`; }).join("")+
      (e.zusatz?`<div class="elio-bhk elio-bherg"><div class="elio-bhtk"><b>Zusatzbericht</b><span class="elio-bhart">${esc0(e.zusatz.datum)} · KW ${k.kw}</span><span class="elio-sp"></span></div>
          <div class="elio-bhzt"><b>${esc0(e.zusatz.titel)}</b><button class="elio-bhkop" data-elio="bhkopie" data-k="zt" title="Titel kopieren">${ELIO_BH_KOPIE}<span>Titel</span></button></div>
          <p class="elio-bhtext">${esc0(e.zusatz.text)}</p><div class="elio-bhfuss"><span class="elio-sp"></span><button class="elio-bhkop" data-elio="bhkopie" data-k="zx" title="Text kopieren">${ELIO_BH_KOPIE}<span>Kopieren</span></button></div></div>`:""):"";
    return `<div class="elio-rbar"><b class="elio-rt">Berichtsheft</b><span class="elio-sp"></span></div>
      <div class="elio-bh">${stilHTML}
        <div class="elio-bhwo"><button class="elio-kb2" data-elio="bhkw" data-d="-1" title="Woche davor">${ELIO_BH_PFEIL(-1)}</button><div><b>KW ${k.kw}</b><span>${elioBhDe(mo,false)} – ${elioBhDe(elioBhPlus(mo,4))}</span></div><button class="elio-kb2" data-elio="bhkw" data-d="1" title="Woche danach">${ELIO_BH_PFEIL(1)}</button></div>
        ${tage}
        <div class="elio-bhk"><b class="elio-bhkt">Zusatzbericht</b><input class="elio-bhin" data-bh="thema" value="${esc0(w.thema||"")}" placeholder="Thema (leer lassen – Elio sucht eins aus der Woche aus)"></div>
        ${fe?`<div class="elio-bhfehler">${esc0(fe)}</div>`:""}
        <button class="elio-bhknopf elio-bhlos" data-elio="bhschreib"${lauf?" disabled":""}>${lauf?esc0(lauf):e?"Neu schreiben":"Bericht schreiben"}</button>
        ${erg}
        <input type="file" id="elio-bhdatei" accept="application/pdf,.pdf" hidden>
      </div>`; }
  /* Eingaben direkt merken (ohne neu zu zeichnen); Fenster-Ebene, weil die Übersicht Ereignisse im Elio-Bereich abfängt */
  function elioBhBinden(){ if(window._elioBhB) return; window._elioBhB=1;
    window.addEventListener("input",e=>{ const el=e.target; if(!el||!el.dataset||!el.dataset.bh||!el.closest(".elio-bh")) return; const r=elioBhAkt(); if(!r) return;
      const f=el.dataset.bh, i=+el.dataset.t; elioBhSetze(elioBhMo(r),x=>{ if(f==="thema") x.thema=el.value; else if(x.tage[i]) x.tage[i][f]=el.value; }); },true);
    window.addEventListener("change",e=>{ const el=e.target; if(!el||el.id!=="elio-bhdatei") return; const f=el.files&&el.files[0]; el.value=""; if(f) elioBhImport(f); },true); }
  function elioBhKopieren(t){ const r=elioBhAkt(); if(!r) return; const w=elioBhWoche(elioBhMo(r)), e=w.erg; if(!e) return; const k=t.dataset.k;
    const txt=k==="zt"?(e.zusatz||{}).titel:k==="zx"?(e.zusatz||{}).text:((e.tage.find(x=>"t"+x.tag===k)||{}).text);
    if(!txt) return; const fertig=()=>{ const s=t.querySelector("span"); if(s){ const a=s.textContent; s.textContent="Kopiert"; t.classList.add("an"); setTimeout(()=>{ s.textContent=a; t.classList.remove("an"); },1600); } };
    try{ navigator.clipboard.writeText(txt).then(fertig,()=>{ const ta=document.createElement("textarea"); ta.value=txt; document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); fertig(); }catch(_){} ta.remove(); }); }catch(_){} }

  elioModul({ art:"berichtsheft", reihe:69, ausgabe:false, name:"Berichtsheft", farbe:"#CA8A04", glyph:ELIO_BHGLYPH, sichtbar:()=>elioIstAzubi()||elioEntw(),
    reiter:{ typ:"bh", neu:"bhneu", farbe:"#CA8A04",
      html:r=>elioBhHTML(r),
      nach:()=>elioBhBinden(),
      laden:r=>({typ:"bh",titel:"Berichtsheft",key:"bh",mo:r&&r.mo}),
      aktionen:{
        bhneu:()=>{ elioDMenuZu(); elioSeiteAuf({typ:"bh",titel:"Berichtsheft",key:"bh",mo:elioBhIso(elioBhMontag(new Date()))}); },
        bhpdf:()=>{ const i=document.getElementById("elio-bhdatei"); if(i) i.click(); },
        bhkw:t=>{ const r=elioBhAkt(); if(!r) return; r.mo=elioBhIso(elioBhPlus(elioBhMo(r),7*(+t.dataset.d||0))); ELIO._bhFehler=""; elioSeiteFill(); },
        bhart:t=>{ const r=elioBhAkt(); if(!r) return; const i=+t.dataset.t; elioBhSetze(elioBhMo(r),x=>{ if(x.tage[i]) x.tage[i].art=t.dataset.a; if(t.dataset.a==="schule"&&x.tage[i].beginn==="7:30") x.tage[i].beginn="8:00"; }); elioBhNeu(); },
        bhschreib:()=>elioBhSchreiben(),
        bhkopie:t=>elioBhKopieren(t) } } });
