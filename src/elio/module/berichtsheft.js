  /* Elio-Modul Berichtsheft – nur für Azubis (Max 11.12.2026). Stil: berichtsheft.css, Plan: docs/elio.md
     1. Stil lernen: Ezubis-Export (PDF) einlesen → letzte Wochen + Zusatzberichte als Beispiele, alle Zusatzbericht-Themen.
     2. Woche: je Tag Art, Dauer und Stichpunkte (bis ERP/nexilo angebunden sind, tippt der Azubi die Stichpunkte selbst).
     3. Elio schreibt je Tag einen Absatz im Stil des Azubis und einen Zusatzbericht zu einem noch nicht behandelten Thema –
        zum Kopieren nach Ezubis. Daten nur beim Azubi selbst (localStorage, Abgleich in seinen eigenen Elio-Ordner). */
  const ELIO_BHGLYPH='<svg viewBox="0 0 20 20" fill="none"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="1.55" d="M5.2 2.85H15.75Q17.1 2.85 17.1 4.2V16Q17.1 17.2 15.9 17.2H5.2A2.3 2.3 0 0 1 2.9 14.9V5.15A2.3 2.3 0 0 1 5.2 2.85ZM6.15 3V17"/><path stroke-width="1.45" d="M9 7.2h5M9 10h5M9 12.8h3"/></g></svg>';
  const ELIO_BH_ARTEN=[["betrieb","Betrieb"],["schule","Schule"],["frei","Frei"],["krank","Krank"],["urlaub","Urlaub"],["anderes","Anderes"]];
  const ELIO_BH_TAGE=["Mo","Di","Mi","Do","Fr","Sa","So"];
  const ELIO_BH_GELB="#F4D300";   /* Gelb wie in der Ezubis-App (Max 11.12.2026) */
  const ELIO_BH_MON=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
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
  function elioBhIsoDe(s){ const m=/^(\d\d)\.(\d\d)\.(\d{4})$/.exec(String(s||"")); return m?elioBhIso(elioBhMontag(new Date(+m[3],+m[2]-1,+m[1]))):""; }
  function elioBhPlus(d,n){ const x=new Date(d); x.setDate(x.getDate()+n); return x; }
  function elioBhDe(d,jahr){ return elioBhZ(d.getDate())+"."+elioBhZ(d.getMonth()+1)+"."+(jahr===false?"":d.getFullYear()); }
  function elioBhKW(mo){ const t=elioBhPlus(mo,3), j=new Date(t.getFullYear(),0,4); return {kw:1+Math.round(((t-j)/864e5-3+((j.getDay()+6)%7))/7),jahr:t.getFullYear()}; }

  /* ---------- Speicher (nur beim Azubi) ---------- */
  /* komplettes Ezubis-Heft (alle Wochen und Zusatzberichte) – nur auf diesem Gerät, zum Anzeigen und Vergleichen */
  let _elioBhEz;
  function elioBhEz(){ if(_elioBhEz===undefined){ try{ _elioBhEz=JSON.parse(localStorage.getItem("elio_bh_ezubis")||"null"); }catch(e){ _elioBhEz=null; } } return _elioBhEz; }
  function elioBhEzSetzen(d){ _elioBhEz=d; try{ localStorage.setItem("elio_bh_ezubis",JSON.stringify(d)); }catch(e){} }
  /* Absätze aus Ezubis den Tagen zuordnen (in Reihenfolge je Art); „[8:15 - A/10/j]“ → Dauer und Positionen. null, wenn es nicht aufgeht */
  function elioBhEzTage(ez){ if(!ez||!ez.tage||ez.tage.length<7) return null; const R=[], z={betrieb:0,schule:0,anderes:0};
    for(let i=0;i<7;i++){ const a=ez.tage[i]; if(!(a in z)){ R.push(null); continue; } const L=ez[a]||[], p=L[z[a]++]; if(p==null) return null;
      const m=/\s*\[(\d{1,2}:\d\d)(?:\s*-\s*([^\]]*))?\]\s*$/.exec(p); R.push({text:m?p.slice(0,m.index).trim():p,dauer:m?m[1]:"",pos:m&&m[2]?m[2].split(/\s*,\s*/).filter(Boolean):[]}); }
    return Object.keys(z).every(a=>z[a]===(ez[a]||[]).length)?R:null; }
  function elioBhEzWoche(k){ const E=elioBhEz(); return E?E.wochen.find(x=>x.mo===k)||null:null; }
  function elioBhStil(){ return elioLS("elio_bh_stil",null); }
  function elioBhAlle(){ return elioLS("elio_bh_wochen",{})||{}; }
  let _elioBhT=null;
  function elioBhSichern(W,sofort){ try{ const k=Object.keys(W).sort(); k.slice(0,Math.max(0,k.length-12)).forEach(x=>delete W[x]); localStorage.setItem("elio_bh_wochen",JSON.stringify(W)); }catch(e){}
    clearTimeout(_elioBhT); if(sofort) elioEinstGeaendert(); else _elioBhT=setTimeout(elioEinstGeaendert,1500); }
  function elioBhWoche(mo){ const W=elioBhAlle(), k=elioBhIso(mo); if(W[k]) return elioBhVoll(W[k]);
    const ez=elioBhEzWoche(k); if(ez&&ez.tage&&ez.tage.length){ const T=elioBhEzTage(ez); return elioBhVoll({tage:ELIO_BH_TAGE.map((_,i)=>({art:ez.tage[i]||"frei",dauer:T&&T[i]?T[i].dauer:"",notiz:""})),thema:"",erg:null}); }
    /* neue Woche: Arten und Dauer wie in der letzten gespeicherten Woche (Schultag ist meist derselbe) */
    const vor=Object.keys(W).filter(x=>x<k).sort().pop(), v=vor&&W[vor];
    return elioBhVoll({tage:ELIO_BH_TAGE.map((_,i)=>({art:v&&v.tage[i]?v.tage[i].art:(i<5?"betrieb":"frei"),dauer:v&&v.tage[i]?elioBhDauer(v.tage[i]):(i<5?"8:00":""),notiz:""})),thema:"",erg:null}); }
  /* „[7:30 - …]“ in Ezubis ist die Dauer (Wochensumme = Summe der Tage), nicht der Beginn */
  function elioBhDauer(t){ return t.dauer!=null?t.dauer:(t.beginn||""); }
  function elioBhVoll(w){ while(w.tage.length<7) w.tage.push({art:"frei",dauer:"",notiz:""}); w.tage.forEach(t=>{ if(t.dauer==null) t.dauer=t.beginn||""; delete t.beginn; }); return w; }
  function elioBhMin(s){ const m=/^(\d{1,2})(?::(\d\d))?$/.exec(String(s||"").trim()); return m?(+m[1])*60+(+(m[2]||0)):0; }
  function elioBhStd(min){ return Math.floor(min/60)+":"+elioBhZ(min%60); }
  function elioBhSetze(mo,f,sofort){ const W=elioBhAlle(), k=elioBhIso(mo); W[k]=elioBhVoll(W[k]||elioBhWoche(mo)); f(W[k]); elioBhSichern(W,sofort); return W[k]; }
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
        w={nr:+m[1],kw:k?+k[1]:0,jahr:k?+k[2]:0,von:d?d[1]:"",betrieb:[],schule:[],anderes:[],tage:[]}; S.wochen.push(w); continue; }
      if((m=/^Zusatzbericht (\d\d\.\d\d\.\d{4})$/.exec(l))){ tz();
        /* neuer Bericht nur, wenn in den nächsten Zeilen „Datum · Titel“ folgt – sonst ist es die Fortsetzungsseite */
        let j=i+1, neu=-1; for(;j<Math.min(Z.length,i+6);j++){ if(Z[j].startsWith(m[1]+" · ")){ neu=j; break; } }
        if(neu<0){ i++; if(Z[i]&&!/^KW \d+$/.test(Z[i])) i--; continue; }
        zu(); const kw=/^KW (\d+)/.exec(Z[i+1]||""), rest=Z[neu].slice(m[1].length+3).trim();
        zb={datum:m[1],kw:kw?+kw[1]:0,titel:rest==="Wochenbericht"?(Z[neu+1]||""):rest,L:[]}; i=rest==="Wochenbericht"?neu+1:neu; continue; }
      if(/^(KW \d+(-\d{4})? )?SIGNIERT VON/i.test(l)){ if(w&&!zb) w.sig=true; continue; }
      if(/^Powered by Zubido$/.test(l)) continue;
      if(w&&!zb&&/^(Betrieb|Schule|Anderes)$/.test(l)&&/^\d+:\d\d$/.test(Z[i+1]||"")){ tz(); block={art:l.toLowerCase(),L:[]}; i++; continue; }
      if(w&&!zb&&!block&&/^(MO|DI|MI|DO|FR|SA|SO) \d\d\.\d\d\.\d{4}$/.test(l)){ const a=/^[A-ZÄÖÜ ,]+$/.test(Z[i+1]||"")?String(Z[i+1]).split(/[ ,]+/)[0].toLowerCase():"";
        w.tage.push(ELIO_BH_ARTEN.some(x=>x[0]===a)?a:"frei"); if(a) i++; continue; }
      if(w&&!zb&&!block&&/^[A-ZÄÖÜ ,]+$/.test(l)) continue;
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
        themen:[...new Set(S.zusatz.map(z=>z.titel).filter(Boolean))],
        /* für die Übersicht: alle Wochen, die in Ezubis schon geschrieben sind (Text oder signiert), und alle Zusatzberichte */
        erledigt:S.wochen.filter(w=>w.sig||w.betrieb.length||w.schule.length||w.anderes.length).map(w=>elioBhIsoDe(w.von)).filter(Boolean),
        ersteWoche:S.wochen.length?elioBhIsoDe(S.wochen[0].von):"",
        alleZusatz:S.zusatz.map(z=>({datum:z.datum,kw:z.kw,titel:z.titel}))};
      elioBhEzSetzen({datum:Date.now(),wochen:S.wochen.map(w=>({mo:elioBhIsoDe(w.von),kw:w.kw,jahr:w.jahr,sig:!!w.sig,tage:w.tage,betrieb:w.betrieb,schule:w.schule,anderes:w.anderes})),
        zusatz:S.zusatz.map(z=>({datum:z.datum,kw:z.kw,titel:z.titel,text:z.text}))});
      elioLSSet("elio_bh_stil",stil); ELIO._bhLauf=""; }
    catch(e){ ELIO._bhLauf=""; ELIO._bhFehler=(e&&e.message)||"Die PDF konnte nicht gelesen werden."; }
    elioBhNeu(); }

  /* ---------- Elio schreibt ---------- */
  function elioBhJson(t){ const s=String(t||""), a=s.indexOf("{"), b=s.lastIndexOf("}"); if(a<0||b<=a) return null; try{ return JSON.parse(s.slice(a,b+1)); }catch(e){ return null; } }
  async function elioBhSchreiben(){ const r=elioBhAkt(); if(!r||ELIO._bhLauf) return; const mo=elioBhMo(r), w=elioBhWoche(mo), st=elioBhStil(), k=elioBhKW(mo), me=elioMe()||{};
    const tage=w.tage.map((t,i)=>({i,tag:ELIO_BH_TAGE[i]+" "+elioBhDe(elioBhPlus(mo,i)),art:t.art,dauer:t.dauer,notiz:String(t.notiz||"").trim()}));
    const zuSchreiben=tage.filter(t=>t.notiz&&/^(betrieb|schule|anderes)$/.test(t.art));
    if(!zuSchreiben.length){ ELIO._bhFehler="Trag zuerst bei mindestens einem Tag Stichpunkte ein."; elioBhNeu(); return; }
    const name=(st&&st.name)||[me.vorname,me.nachname].filter(Boolean).join(" ")||me.voll||me.ruf||"der Azubi", beruf=(st&&st.beruf)||"Elektroniker – Fachrichtung Energie- und Gebäudetechnik";
    const bsp=st?st.wochen.slice(-4).map(x=>`### KW ${x.kw}-${x.jahr}\nBetrieb:\n${x.betrieb.join("\n—\n")}${x.schule.length?`\nSchule:\n${x.schule.join("\n—\n")}`:""}`).join("\n\n"):"";
    const zbsp=st?st.zusatz.slice(-2).map(z=>`### Zusatzbericht ${z.datum}: ${z.titel}\n${z.text}`).join("\n\n"):"";
    const zdat=elioBhDe(elioBhPlus(mo,4));   /* Zusatzbericht trägt in Ezubis das Datum vom Freitag */
    const sys=`Du schreibst Ausbildungsnachweise (Berichtsheft in Ezubis) für ${name}, Azubi ${beruf} bei Elektro Irrgang (Inh. Joachim Irrgang), Elektrohandwerk.`+
      `\nRegeln:\n- Schreib im Stil der Beispiele von ${name}: Ich-/Wir-Form, Satzlänge, Wortwahl und Detailtiefe wie dort – aber in korrekter deutscher Rechtschreibung.`+
      `\n- Erfinde keine Tätigkeiten, Kunden oder Orte. Formuliere nur aus, was in den Stichpunkten steht; fachlich darfst du erklären, was dabei gelernt bzw. beachtet wurde.`+
      `\n- Je Tag ein Absatz (Einstieg wie in den Beispielen, z. B. „Am Montag …“), ohne eckige Klammer am Ende (Dauer und Positionen trägt der Azubi in Ezubis selbst ein).`+
      `\n- „positionen“: Positionen aus dem Ausbildungsrahmenplan (z. B. „A/10/j“) nur, wenn in den Beispielen eine vergleichbare Tätigkeit mit genau diesen Positionen steht. Sonst leere Liste – nie raten.`+
      `\n- Schule: ein Absatz nach Doppelstunden, wie in den Beispielen.`+
      `\n- Zusatzbericht: ein Fachthema aus dieser Woche, das noch NICHT in der Liste der bisherigen Themen steht (es sei denn, der Azubi gibt ein Thema vor). Aufbau wie in den Beispielen: kurze Einleitung, Abschnitte mit Zwischenüberschrift und Doppelpunkt (z. B. „Funktionsweise:“), am Ende „Praxisbezug:“ mit dem Bezug zur Woche. Normen (DIN/VDE) nur mit Nummer nennen, nie im Wortlaut zitieren.`+
      `\n- Antworte NUR mit JSON in genau dieser Form: {"tage":[{"tag":<Index 0-6>,"text":"…","positionen":["…"]}],"zusatz":{"titel":"…","text":"…"}}`+
      (bsp?`\n\nBeispiele (Tagesberichte, Absätze durch „—“ getrennt):\n${bsp}`:"\n\n(Noch keine eigenen Beispiele eingelesen – schreib sachlich und einfach, wie ein Azubi im 2.–3. Lehrjahr.)")+
      (zbsp?`\n\nBeispiele (Zusatzberichte):\n${zbsp}`:"")+
      (st&&st.themen&&st.themen.length?`\n\nBisherige Zusatzbericht-Themen (nicht wiederholen):\n- ${st.themen.join("\n- ")}`:"");
    const frage=`Woche KW ${k.kw}-${k.jahr} (${elioBhDe(mo)} – ${elioBhDe(elioBhPlus(mo,6))}).\n`+
      tage.map(t=>`${t.i}: ${t.tag} · ${(ELIO_BH_ARTEN.find(a=>a[0]===t.art)||[0,t.art])[1]}${t.notiz?`\nStichpunkte: ${t.notiz}`:""}`).join("\n")+
      `\n\nZusatzbericht vom ${zdat}: ${String(w.thema||"").trim()?`Thema vorgegeben: „${String(w.thema).trim()}“`:"Thema bitte selbst aus der Woche wählen."}`;
    ELIO._bhLauf="Elio schreibt …"; ELIO._bhFehler=""; elioBhNeu();
    try{ const an=elioAnschluss(), erg=await elioModellRuf(an,{system:sys,messages:[{role:"user",content:frage}],tools:[],max_tokens:6000});
      const txt=(erg.inhalt||[]).filter(b=>b.type==="text").map(b=>b.text).join(""), j=elioBhJson(txt);
      if(!j||!Array.isArray(j.tage)) throw {message:"Elio hat nicht im erwarteten Format geantwortet. Bitte noch einmal versuchen."};
      const T=j.tage.map(t=>({tag:+t.tag,text:String(t.text||"").trim(),positionen:Array.isArray(t.positionen)?t.positionen.map(String):[]})).filter(t=>t.text&&t.tag>=0&&t.tag<7);
      elioBhSetze(mo,x=>{ x.erg={tage:T,zusatz:j.zusatz&&j.zusatz.text?{titel:String(j.zusatz.titel||"").trim(),text:String(j.zusatz.text).trim(),datum:zdat}:null,z:Date.now()}; },true); }
    catch(e){ ELIO._bhFehler=(e&&e.message)||"Elio konnte den Bericht nicht schreiben."; }
    ELIO._bhLauf=""; elioBhNeu(); }

  /* ---------- Ansicht (Aufbau wie die Ezubis-App: Wochenleiste, Tag wählen, Eintrag des Tages) ---------- */
  const elioBhArtName=a=>(ELIO_BH_ARTEN.find(x=>x[0]===a)||[0,""])[1];
  const elioBhSchreibt=a=>/^(betrieb|schule|anderes)$/.test(a);
  function elioBhTagAkt(r,mo){ if(r.tag!=null) return +r.tag; const i=Math.round((elioBhMontag(new Date())-mo)/864e5)===0?(new Date().getDay()+6)%7:0; return i; }
  /* Wochenleiste: Buchstabe der Art, wenn der Tag erledigt ist; offener Tag = gelber Punkt */
  function elioBhLeiste(w,mo,ti,start){ const e=w.erg, ez=elioBhEzWoche(elioBhIso(mo)), ezT=elioBhEzTage(ez), ezVoll=!!(ez&&(ez.sig||ez.betrieb.length||ez.schule.length||ez.anderes.length));
    return w.tage.map((x,i)=>{ const d=elioBhPlus(mo,i), offen=elioBhSchreibt(x.art)&&!String(x.notiz||"").trim()&&!(e&&e.tage.some(y=>y.tag===i))&&!(ezT?ezT[i]:ezVoll);
      return `<button class="elio-bhd${i===ti?" an":""}${i>4&&x.art==="frei"?" we":""}" data-elio="bhtag" data-t="${i}"${start?` data-mo="${elioBhIso(mo)}"`:""}><span>${ELIO_BH_TAGE[i]}</span><b>${elioBhZ(d.getDate())}</b><i>${offen?'<em class="elio-bhpkt"></em>':elioBhArtName(x.art).charAt(0)}</i></button>`; }).join(""); }
  function elioBhSumme(w){ const sum={}; w.tage.forEach(x=>{ if(elioBhSchreibt(x.art)) sum[x.art]=(sum[x.art]||0)+elioBhMin(x.dauer); });
    const t=Object.keys(sum).map(a=>`${elioBhArtName(a)} ${elioBhStd(sum[a])}`).join(" · "); return t?"Woche: "+t:""; }
  function elioBhKopf(t){ return `<div class="elio-rbar"><button class="elio-kb2" data-elio="bhstart" title="Zur Übersicht">${ELIO_BH_PFEIL(-1)}</button><b class="elio-rt">${esc0(t)}</b><span class="elio-sp"></span></div>`; }
  const elioBhDatei=()=>`<input type="file" id="elio-bhdatei" accept="application/pdf,.pdf" hidden>`;
  /* ---------- Übersicht (Startseite wie in der Ezubis-App: Profil, Ring mit offen/geschrieben, aktuelle Woche, Zusatzberichte) ---------- */
  function elioBhStand(){ const st=elioBhStil(), W=elioBhAlle(), heute=elioBhMontag(new Date()), hk=elioBhIso(heute);
    /* geschrieben = steht in Ezubis (aus dem PDF). Ein Entwurf von Elio ist noch nicht in Ezubis und bleibt offen – wie die laufende Woche (Max 11.12.2026) */
    const fertig=new Set((st&&st.erledigt)||[]);
    let ab=(st&&st.ersteWoche)||Object.keys(W).sort()[0]||hk; if(ab>hk) ab=hk;
    const offen=[]; let ges=0; for(let d=elioBhAusIso(ab);elioBhIso(d)<=hk;d=elioBhPlus(d,7)){ const k=elioBhIso(d); if(fertig.has(k)) ges++; else offen.push(k); }
    const zus=((st&&st.alleZusatz)||[]).map(z=>({...z,quelle:"ezubis"}));
    Object.keys(W).sort().forEach(k=>{ const z=W[k]&&W[k].erg&&W[k].erg.zusatz; if(z&&z.text) zus.push({datum:z.datum,kw:elioBhKW(elioBhAusIso(k)).kw,titel:z.titel,quelle:"elio",mo:k}); });
    const entwurf=k=>!!(W[k]&&W[k].erg&&W[k].erg.tage&&W[k].erg.tage.length);
    return {st,ges,offen:offen.reverse(),zus,entwurf}; }
  function elioBhRing(ges,off){ const n=ges+off, U=2*Math.PI*44, g=n?U*ges/n:0, l=2;
    return `<svg viewBox="0 0 100 100" class="elio-bhring"><circle cx="50" cy="50" r="44" class="elio-bhr0"/>${n?`<circle cx="50" cy="50" r="44" class="elio-bhrg" stroke-dasharray="${Math.max(0,g-(off?l:0))} ${U}" transform="rotate(-90 50 50)"/>`:""}${off?`<circle cx="50" cy="50" r="44" class="elio-bhro" stroke-dasharray="${Math.max(0,U-g-(ges?l:0))} ${U}" transform="rotate(${-90+360*ges/n} 50 50)"/>`:""}</svg>`; }
  function elioBhStartHTML(){ const S=elioBhStand(), st=S.st, me=elioMe()||{}, name=(st&&st.name)||[me.vorname,me.nachname].filter(Boolean).join(" ")||me.ruf||"",
      ini=name.split(/\s+/).filter(Boolean).map(x=>x[0]).slice(0,2).join("").toUpperCase(), mo=elioBhMontag(new Date()), k=elioBhKW(mo), w=elioBhWoche(mo);
    const zgElio=S.zus.filter(z=>z.quelle==="elio").length;
    return `<div class="elio-rbar"><b class="elio-rt">Berichtsheft</b><span class="elio-sp"></span></div>
      <div class="elio-bh">
        ${st?"":`<div class="elio-bhk elio-bhstart"><b>Damit Elio wie du schreibt</b><p>Exportiere dein Berichtsheft in Ezubis als PDF („Ausbildungsnachweis“) und gib es hier rein. Elio merkt sich deine Beispiele und zählt deine Wochen – nur für dich.</p><button class="elio-bhknopf" data-elio="bhpdf">PDF wählen</button></div>`}
        <div class="elio-bhk elio-bhprofil"><span class="elio-bhava">${esc0(ini)}</span><div><b>${esc0(name)}</b><span>Azubi${st&&st.beruf?" · "+esc0(st.beruf):""}</span></div></div>
        ${st&&!st.erledigt?`<div class="elio-bhk elio-bhstart"><b>Einmal neu einlesen</b><p>Dein Ezubis-PDF wurde mit einer älteren Version eingelesen. Damit Elio vergleichen kann, welche Wochen dort schon geschrieben sind, gib es bitte noch einmal rein.</p><button class="elio-bhknopf" data-elio="bhpdf">PDF wählen</button></div>`:`<div class="elio-bhk elio-bhstat"><div class="elio-bhringw">${elioBhRing(S.ges,S.offen.length)}<div><b>${S.offen.length}</b><span>${S.offen.length===1?"Woche":"Wochen"} offen</span></div></div>
          <div class="elio-bhleg"><div><em class="elio-bhpkt"></em><span><b>${S.offen.length} ${S.offen.length===1?"Woche":"Wochen"}</b>offen</span></div>
            <div><em class="elio-bhpkt gr"></em><span><b>${S.ges} ${S.ges===1?"Woche":"Wochen"}</b>geschrieben</span></div>
            <div><em class="elio-bhpkt gr"></em><span><b>${S.zus.length-zgElio} Zusatzberichte</b>geschrieben</span></div></div></div>`}
        <div class="elio-bhk elio-bhwoche elio-bhklick"><div class="elio-bhwo"><div class="links"><b>KW ${k.kw}</b><span>${ELIO_BH_MON[elioBhPlus(mo,3).getMonth()]} ${k.jahr}</span></div>${S.offen.includes(elioBhIso(mo))?'<em class="elio-bhpkt"></em>':""}</div>
          <div class="elio-bhleiste">${elioBhLeiste(w,mo,-1,true)}</div></div>
        ${S.offen.length?`<div class="elio-bhk elio-bhliste"><b class="elio-bhkt">Offene Wochen</b>${S.offen.slice(0,8).map(x=>{ const kk=elioBhKW(elioBhAusIso(x)); return `<button class="elio-bhzeile" data-elio="bhwoche" data-mo="${x}"><b>KW ${kk.kw}-${kk.jahr}</b><span>${elioBhDe(elioBhAusIso(x),false)} – ${elioBhDe(elioBhPlus(elioBhAusIso(x),6))}</span>${S.entwurf(x)?'<span class="elio-bhplak">Entwurf von Elio</span>':""}<em class="elio-bhpkt"></em></button>`; }).join("")}${S.offen.length>8?`<div class="elio-bhsum">und ${S.offen.length-8} weitere</div>`:""}</div>`:""}
        <button class="elio-bhk elio-bhzeile elio-bhreihe" data-elio="bhzusatz"><b>Zusatzberichte</b><span>${S.zus.length-zgElio}${zgElio?` · ${zgElio} Entwurf${zgElio>1?"e":""} von Elio`:""}</span>${ELIO_BH_PFEIL(1)}</button>
        ${st?`<div class="elio-bhstil"><span>Stil gelernt aus ${st.anzahlWochen} Wochen und ${st.anzahlZusatz} Zusatzberichten</span><button class="elio-bhlink" data-elio="bhpdf">Neu einlesen</button></div>`:""}
        ${ELIO._bhLauf?`<div class="elio-bhsum">${esc0(ELIO._bhLauf)}</div>`:""}${ELIO._bhFehler?`<div class="elio-bhfehler">${esc0(ELIO._bhFehler)}</div>`:""}
        ${elioBhDatei()}
      </div>`; }
  /* Zusatzberichte: Liste nach Monaten wie in Ezubis (Datum, KW, Titel); von Elio geschriebene mit Plakette und zum Öffnen */
  function elioBhZusatzHTML(){ const S=elioBhStand(), L=S.zus.slice().sort((a,b)=>elioBhIsoDe2(b.datum)-elioBhIsoDe2(a.datum)); let mon="", h="";
    L.forEach(z=>{ const d=new Date(elioBhIsoDe2(z.datum)), m=ELIO_BH_MON[d.getMonth()]+" "+d.getFullYear(); if(m!==mon){ mon=m; h+=`<div class="elio-bhmon">${esc0(m)}</div>`; }
      h+=`<${z.quelle==="elio"?`button data-elio="bhwoche" data-mo="${z.mo}"`:`button data-elio="bhztext" data-d="${esc0(z.datum)}" data-t="${esc0(z.titel)}"`} class="elio-bhk elio-bhzk"><div class="elio-bhtk"><span class="elio-bhart">${esc0(z.datum)}</span>${z.quelle==="elio"?'<span class="elio-bhplak">Entwurf von Elio</span>':""}</div><b>KW ${z.kw}</b><span>${esc0(z.titel)}</span></button>`; });
    return `${elioBhKopf("Zusatzberichte")}<div class="elio-bh">${h||`<div class="elio-sleer"><p>Noch keine Zusatzberichte. Lies dein Ezubis-PDF ein oder lass Elio eine Woche schreiben.</p></div>`}${elioBhDatei()}</div>`; }
  function elioBhZTextHTML(r){ const E=elioBhEz(), z=E&&E.zusatz.find(x=>x.datum===r.zd&&x.titel===r.zt);
    return `${elioBhKopf("Zusatzbericht")}<div class="elio-bh">${z?`<div class="elio-bhk elio-bhzk"><div class="elio-bhtk"><span class="elio-bhart">${esc0(z.datum)}</span><span class="elio-bhplak">In Ezubis</span></div><b>KW ${z.kw}</b><span>${esc0(z.titel)}</span></div>
      <div class="elio-bhtext">${esc0(z.text)}</div>`:`<div class="elio-sleer"><p>Der Text liegt nur auf dem Gerät, auf dem das Ezubis-PDF eingelesen wurde. Lies es hier einmal ein, dann ist er auch hier da.</p><button class="elio-bhknopf" data-elio="bhpdf">PDF wählen</button></div>`}${elioBhDatei()}</div>`; }
  function elioBhIsoDe2(s){ const m=/^(\d\d)\.(\d\d)\.(\d{4})$/.exec(String(s||"")); return m?new Date(+m[3],+m[2]-1,+m[1]).getTime():0; }
  function elioBhEzKarte(k){ const ez=elioBhEzWoche(k); if(!ez||!(ez.betrieb.length||ez.schule.length||ez.anderes.length||ez.sig)||elioBhEzTage(ez)) return "";
    const blk=(t,L)=>L.length?`<div class="elio-bhezb"><b>${t}</b>${L.map(x=>`<div class="elio-bhtext">${esc0(x)}</div>`).join("")}</div>`:"";
    return `<div class="elio-bhk elio-bhez"><div class="elio-bhtk"><b>In Ezubis geschrieben</b>${ez.sig?'<span class="elio-bhplak gr">Signiert</span>':""}</div>${blk("Betrieb",ez.betrieb)}${blk("Schule",ez.schule)}${blk("Anderes",ez.anderes)}</div>`; }
  /* Dauer wie in Ezubis: Stunden (+/−) und Minuten in Viertelstunden; später kommt sie aus dem Stundenzettel (ERP) */
  function elioBhDauerHTML(t,ti){ const m=elioBhMin(t.dauer), h=Math.floor(m/60), mi=m%60;
    return `<div class="elio-bhdauer"><span>Dauer</span><div class="elio-bhstep"><button data-elio="bhstd" data-t="${ti}" data-d="-1" title="Eine Stunde weniger"${h<=0?" disabled":""}>−</button><b>${h} Std.</b><button data-elio="bhstd" data-t="${ti}" data-d="1" title="Eine Stunde mehr"${h>=16?" disabled":""}>+</button></div>
      <div class="elio-bhseg">${[0,15,30,45].map(x=>`<button class="${x===mi?"an":""}" data-elio="bhmin" data-t="${ti}" data-m="${x}">${x} Min.</button>`).join("")}</div></div>`; }
  function elioBhHTML(r){ const mo=elioBhMo(r), w=elioBhWoche(mo), st=elioBhStil(), k=elioBhKW(mo), lauf=ELIO._bhLauf||"", fe=ELIO._bhFehler||"", e=w.erg, ti=elioBhTagAkt(r,mo), t=w.tage[ti], ed=e?e.tage.find(x=>x.tag===ti):null;
    const leiste=elioBhLeiste(w,mo,ti), sumTxt=elioBhSumme(w), ezw=elioBhEzWoche(elioBhIso(mo)), ezT=elioBhEzTage(ezw), ezd=ezT?ezT[ti]:null;
    const tagKarte=elioBhSchreibt(t.art)?`<div class="elio-bhk elio-bheintrag"><div class="elio-bhtk"><b>${elioBhArtName(t.art)}</b></div>
        ${elioBhDauerHTML(t,ti)}
        ${ezd?"":`<textarea class="elio-bhin elio-bhnotiz" data-bh="notiz" data-t="${ti}" rows="2" placeholder="Stichpunkte: Was hast du ${ti===((new Date().getDay()+6)%7)?"heute":"an dem Tag"} gemacht?">${esc0(t.notiz||"")}</textarea>`}
        ${ezd?`<div class="elio-bhezb"><div class="elio-bhtk"><b>In Ezubis geschrieben</b>${ezw.sig?'<span class="elio-bhplak gr">Signiert</span>':""}</div><div class="elio-bhtext">${esc0(ezd.text)}</div>${ezd.pos.length?`<span class="elio-bhpos">Rahmenplan: ${esc0(ezd.pos.join(", "))}</span>`:""}</div>`:""}
        ${ed?`<div class="elio-bhtext">${esc0(ed.text)}</div><div class="elio-bhfuss">${ed.positionen.length?`<span class="elio-bhpos">Rahmenplan: ${esc0(ed.positionen.join(", "))}</span>`:""}<button class="elio-bhkop" data-elio="bhkopie" data-k="t${ti}" title="Text kopieren">${ELIO_BH_KOPIE}<span>Kopieren</span></button></div>`:""}</div>`
      :`<div class="elio-bhk elio-bheintrag"><div class="elio-bhtk"><b>${elioBhArtName(t.art)}</b></div></div>`;
    const z=e&&e.zusatz, zdat=elioBhDe(elioBhPlus(mo,4));
    const zusatz=`<div class="elio-bhk elio-bhzus"><div class="elio-bhtk"><b>Zusatzbericht</b></div>
        <div class="elio-bhzkopf"><span>${esc0(z?z.datum:zdat)}</span><b>KW ${k.kw}</b>${z?`<div class="elio-bhzt"><strong>${esc0(z.titel)}</strong><button class="elio-bhkop" data-elio="bhkopie" data-k="zt" title="Titel kopieren">${ELIO_BH_KOPIE}<span>Titel</span></button></div>`:""}</div>
        <input class="elio-bhin" data-bh="thema" value="${esc0(w.thema||"")}" placeholder="Thema (leer lassen – Elio sucht eins aus der Woche aus)">
        ${z?`<div class="elio-bhtext">${esc0(z.text)}</div><div class="elio-bhfuss"><button class="elio-bhkop" data-elio="bhkopie" data-k="zx" title="Text kopieren">${ELIO_BH_KOPIE}<span>Kopieren</span></button></div>`:""}</div>`;
    return `${elioBhKopf("Berichtsheft")}
      <div class="elio-bh">
        <div class="elio-bhk elio-bhwoche">
          <div class="elio-bhwo"><button class="elio-kb2" data-elio="bhkw" data-d="-1" title="Woche davor">${ELIO_BH_PFEIL(-1)}</button><div><b>KW ${k.kw}</b><span>${ELIO_BH_MON[elioBhPlus(mo,3).getMonth()]} ${k.jahr}</span></div><button class="elio-kb2" data-elio="bhkw" data-d="1" title="Woche danach">${ELIO_BH_PFEIL(1)}</button></div>
          <div class="elio-bhleiste">${leiste}</div>
          <div class="elio-bhchips">${ELIO_BH_ARTEN.map(a=>`<button class="elio-bhc${t.art===a[0]?" an":""}" data-elio="bhart" data-t="${ti}" data-a="${a[0]}">${a[1]}</button>`).join("")}</div>
          <div class="elio-bhsum">${esc0(sumTxt)}</div>
        </div>
        ${elioBhEzKarte(elioBhIso(mo))}
        ${tagKarte}
        ${zusatz}
        ${fe?`<div class="elio-bhfehler">${esc0(fe)}</div>`:""}
        <button class="elio-bhknopf elio-bhlos" data-elio="bhschreib"${lauf?" disabled":""}>${lauf?esc0(lauf):e?"Woche neu schreiben":"Woche schreiben"}</button>
        ${elioBhDatei()}
      </div>`; }
  /* Eingaben direkt merken (ohne neu zu zeichnen); Fenster-Ebene, weil die Übersicht Ereignisse im Elio-Bereich abfängt */
  function elioBhBinden(){ if(window._elioBhB) return; window._elioBhB=1;
    window.addEventListener("input",e=>{ const el=e.target; if(!el||!el.dataset||!el.dataset.bh||!el.closest(".elio-bh")) return; const r=elioBhAkt(); if(!r) return;
      const f=el.dataset.bh, i=+el.dataset.t, mo=elioBhMo(r), w=elioBhSetze(mo,x=>{ if(f==="thema") x.thema=el.value; else if(x.tage[i]) x.tage[i][f]=el.value; });
      const L=document.querySelector(".elio-bhleiste"), S=document.querySelector(".elio-bhsum"); if(L) L.innerHTML=elioBhLeiste(w,mo,elioBhTagAkt(r,mo)); if(S) S.textContent=elioBhSumme(w); },true);
    window.addEventListener("change",e=>{ const el=e.target; if(!el||el.id!=="elio-bhdatei") return; const f=el.files&&el.files[0]; el.value=""; if(f) elioBhImport(f); },true); }
  function elioBhKopieren(t){ const r=elioBhAkt(); if(!r) return; const w=elioBhWoche(elioBhMo(r)), e=w.erg; if(!e) return; const k=t.dataset.k;
    const txt=k==="zt"?(e.zusatz||{}).titel:k==="zx"?(e.zusatz||{}).text:((e.tage.find(x=>"t"+x.tag===k)||{}).text);
    if(!txt) return; const fertig=()=>{ const s=t.querySelector("span"); if(s){ const a=s.textContent; s.textContent="Kopiert"; t.classList.add("an"); setTimeout(()=>{ s.textContent=a; t.classList.remove("an"); },1600); } };
    try{ navigator.clipboard.writeText(txt).then(fertig,()=>{ const ta=document.createElement("textarea"); ta.value=txt; document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); fertig(); }catch(_){} ta.remove(); }); }catch(_){} }

  elioModul({ art:"berichtsheft", reihe:69, ausgabe:false, name:"Berichtsheft", farbe:ELIO_BH_GELB, glyph:ELIO_BHGLYPH, sichtbar:()=>elioIstAzubi()||elioEntw(),
    reiter:{ typ:"bh", neu:"bhneu", farbe:ELIO_BH_GELB,
      html:r=>r.ansicht==="woche"?elioBhHTML(r):r.ansicht==="zusatz"?elioBhZusatzHTML():r.ansicht==="ztext"?elioBhZTextHTML(r):elioBhStartHTML(),
      nach:()=>elioBhBinden(),
      laden:r=>({typ:"bh",titel:"Berichtsheft",key:"bh",mo:r&&r.mo,tag:r&&r.tag,ansicht:r&&r.ansicht,zd:r&&r.zd,zt:r&&r.zt}),
      aktionen:{
        bhneu:()=>{ elioDMenuZu(); elioSeiteAuf({typ:"bh",titel:"Berichtsheft",key:"bh",mo:elioBhIso(elioBhMontag(new Date()))}); },
        bhpdf:()=>{ const i=document.getElementById("elio-bhdatei"); if(i) i.click(); },
        bhtag:t=>{ const r=elioBhAkt(); if(!r) return; if(t.dataset.mo){ r.mo=t.dataset.mo; r.ansicht="woche"; } r.tag=+t.dataset.t; elioBhNeu(); },
        bhwoche:t=>{ const r=elioBhAkt(); if(!r) return; r.mo=t.dataset.mo; r.tag=null; r.ansicht="woche"; ELIO._bhFehler=""; elioSeiteFill(); },
        bhztext:t=>{ const r=elioBhAkt(); if(!r) return; r.ansicht="ztext"; r.zd=t.dataset.d; r.zt=t.dataset.t; elioSeiteFill(); },
        bhzusatz:()=>{ const r=elioBhAkt(); if(!r) return; r.ansicht="zusatz"; elioSeiteFill(); },
        bhstart:()=>{ const r=elioBhAkt(); if(!r) return; r.ansicht=r.ansicht==="ztext"?"zusatz":""; ELIO._bhFehler=""; elioSeiteFill(); },
        bhkw:t=>{ const r=elioBhAkt(); if(!r) return; r.tag=null; r.mo=elioBhIso(elioBhPlus(elioBhMo(r),7*(+t.dataset.d||0))); ELIO._bhFehler=""; elioSeiteFill(); },
        bhart:t=>{ const r=elioBhAkt(); if(!r) return; const i=+t.dataset.t; elioBhSetze(elioBhMo(r),x=>{ const T=x.tage[i]; if(!T) return; T.art=t.dataset.a; if(elioBhSchreibt(T.art)&&!T.dauer) T.dauer="8:00"; }); elioBhNeu(); },
        bhstd:t=>{ const r=elioBhAkt(); if(!r) return; const i=+t.dataset.t; elioBhSetze(elioBhMo(r),x=>{ const T=x.tage[i]; if(!T) return; const m=elioBhMin(T.dauer); T.dauer=elioBhStd(Math.max(0,Math.min(16*60+45,m+60*(+t.dataset.d)))); }); elioBhNeu(); },
        bhmin:t=>{ const r=elioBhAkt(); if(!r) return; const i=+t.dataset.t; elioBhSetze(elioBhMo(r),x=>{ const T=x.tage[i]; if(!T) return; const m=elioBhMin(T.dauer); T.dauer=elioBhStd(Math.floor(m/60)*60+(+t.dataset.m)); }); elioBhNeu(); },
        bhschreib:()=>elioBhSchreiben(),
        bhkopie:t=>elioBhKopieren(t) } } });
