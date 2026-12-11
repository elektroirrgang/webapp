  /* Elio-Modul Whiteboard – Zeichnen-Editor der Baustellen-Notizen im Seitenbereich, Elio legt Zettel/Text/Pfeile an. Teile: elioWbHTML, elioWbNach, elioWbAusElementen, elioWbElemente.
     Wird von tools/build.py automatisch in src/elio.js eingesetzt (gleicher Gültigkeitsbereich). Stil: whiteboard.css */
  /* ---------- Whiteboard: Zeichnen-Editor der Baustellen-Notizen im Seitenbereich ---------- */
  const ELIO_WBF={gelb:"#FFE58A",rosa:"#FFC2D6",blau:"#BDE3FF",gruen:"#C6EFC0",orange:"#FFD2A6",lila:"#E2D4FF",weiss:"#FFFFFF"};
  function elioWbHTML(r){ return elioAusKopf(r,"")+(typeof zeichnenOeffnen==="function"?`<div class="elio-wbw" id="elio-wbw"></div>`:`<div class="elio-sleer"><p>Das Whiteboard läuft im Elio-Fenster am PC.</p></div>`); }
  function elioWbNach(r){ const w=document.getElementById("elio-wbw"); if(!w||typeof zeichnenOeffnen!=="function") return; if(ELIO._wb) elioWbZu();
    const b={id:r.id,striche:JSON.parse(JSON.stringify((r.inhalt&&r.inhalt.striche)||[])),format:"board",raster:(r.inhalt&&r.inhalt.raster)||"punkte",papier:(r.inhalt&&r.inhalt.papier)||"",rs:1,rf:"grau",view:r.inhalt&&r.inhalt.view};
    window.nEntw={titel:r.titel,bloecke:[b]}; window.nBlock=id=>id===b.id?b:null;
    ELIO._wb={id:r.id,b};
    try{ zeichnenOeffnen(b,{board:true,titel:r.titel}); }catch(e){ ELIO._wb=null; w.innerHTML=`<div class="elio-sleer"><p>Whiteboard konnte nicht geöffnet werden.</p></div>`; return; }
    const ov=document.getElementById("zg"); if(ov){ w.appendChild(ov); document.body.classList.remove("zg-offen"); const bar=ov.querySelector(".zg-bar"); if(bar) bar.insertAdjacentHTML("beforeend",ELIO_PTR+`<button class="elio-pfrag" data-elio="ausfrag">${sv(I_FRAG)}<span>Elio fragen</span></button>`); }
    /* Ansicht erst nach dem Umzug in den Seitenbereich setzen – vorher hatte der Editor die Fenstergröße */
    try{ zgLayout(); const Z=window.__zg, V=b.view; if(Z&&Z.sk0){ if(Array.isArray(V)&&V.length===3&&V.every(n=>isFinite(n))) zgAnsicht(V[0],V[1],Math.max(.1,Math.min(4,V[2]||1)));
      else { let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity; Z.striche.forEach(s=>{ const q=zgBox(s); x0=Math.min(x0,q[0]); y0=Math.min(y0,q[1]); x1=Math.max(x1,q[2]); y1=Math.max(y1,q[3]); });
        if(isFinite(x0)) zgAnsicht((x0+x1)/2,(y0+y1)/2,Math.max(.1,Math.min(1,(Z.vw-80)/((x1-x0||1)*Z.sk0),(Z.vh-Z.top-80)/((y1-y0||1)*Z.sk0)))); } } }catch(e){} }
  function elioWbSichern(){ const W=ELIO._wb; if(!W) return; const x=elioAusGet(W.id); if(!x) return; const b=W.b; elioWbIds(b.striche||[]);
    x.inhalt={striche:b.striche||[],raster:b.raster,papier:b.papier,view:b.view}; elioAusSpeichern(x); }
  function elioWbZu(){ const W=ELIO._wb; if(!W) return; try{ if(window.__zg) zgZu(true); }catch(e){} ELIO._wb=null; }
  if(POP){ window.notizSpeichernStill=()=>elioWbSichern(); window.boardZu=()=>elioWbSichern(); window.nAuto=window.nAuto||(()=>{}); window.nRender=window.nRender||(()=>{}); }   /* nur im Elio-Fenster – in der Baustellen-App gehören die Namen den Notizen */
  /* Elemente von Elio (Zettel, Text, Pfeile) → Objekte des Zeichnen-Editors; Stift-Striche des Mitarbeiters bleiben stehen */
  function elioWbAusElementen(E,alt){ const S=(alt||[]).filter(s=>s.t!=="zettel"&&s.t!=="text"&&s.t!=="verb"), ids={}, mitte={}; let n=0;
    (E||[]).forEach(e=>{ if(!e||e.typ==="pfeil") return; const i=n++, x=isFinite(+e.x)?+e.x:60+(i%4)*280, y=isFinite(+e.y)?+e.y:60+Math.floor(i/4)*220, id="e"+String(e.id||i).replace(/\W/g,"");
      ids[String(e.id||i)]=id;
      if(e.typ==="text"){ const fs=+e.groesse||36; S.push({t:"text",v:2,id,p:[x,y],s:String(e.text||""),fs,c:"#1F1F22"}); mitte[id]=[x+100,y+fs/2]; }
      else { const b=Math.max(80,+e.breite||220), h=Math.max(60,+e.hoehe||150); S.push({t:"zettel",id,c:ELIO_WBF[e.farbe]||ELIO_WBF.gelb,p:[x,y,x+b,y+h],s:String(e.text||""),fs:22}); mitte[id]=[x+b/2,y+h/2]; } });
    (E||[]).forEach(e=>{ if(!e||e.typ!=="pfeil") return; const a=ids[String(e.von)], b=ids[String(e.nach)]; if(!a||!b||a===b) return;
      S.push({t:"verb",art:"pfeil",von:a,nach:b,c:"#1F1F22",w:3,p:[...mitte[a],...mitte[b]]}); });
    return S; }
  /* Ids für Zettel und Texte, die der Mitarbeiter von Hand gemacht hat – damit Elio sie gezielt ändern kann */
  function elioWbIds(S){ let n=0; const hat=new Set(S.map(s=>s.id).filter(Boolean));
    S.forEach(s=>{ if((s.t==="zettel"||s.t==="text")&&!s.id){ do{ n++; }while(hat.has("h"+n)); s.id="h"+n; hat.add(s.id); } }); }
  const elioWbMitte=s=>s.t==="zettel"?[(s.p[0]+s.p[2])/2,(s.p[1]+s.p[3])/2]:[s.p[0]+100,s.p[1]+(s.fs||36)/2];
  /* Teiländerung durch Elio: hinzufügen, ändern, entfernen – alles andere (auch Stift-Striche) bleibt */
  function elioWbTeil(x,inp){ const S=x.inhalt.striche=x.inhalt.striche||[]; elioWbIds(S);
    const el=id=>S.find(s=>(s.t==="zettel"||s.t==="text")&&String(s.id)===String(id)), fehlt=id=>({fehler:"Element „"+id+"“ gibt es auf dem Whiteboard nicht"});
    for(const id of inp.elemente_entfernen||[]) if(!el(id)) return fehlt(id);
    for(const a of inp.elemente_aendern||[]) if(!a||!el(a.id)) return fehlt(a&&a.id);
    const weg=new Set((inp.elemente_entfernen||[]).map(String)), pw=(inp.pfeile_entfernen||[]).map(q=>String(q.von)+">"+String(q.nach));
    x.inhalt.striche=S.filter(s=>!((s.t==="zettel"||s.t==="text")&&weg.has(String(s.id)))&&!(s.t==="verb"&&(weg.has(String(s.von))||weg.has(String(s.nach))||pw.includes(String(s.von)+">"+String(s.nach)))));
    const T=x.inhalt.striche;
    for(const a of inp.elemente_aendern||[]){ const s=el(a.id); if(a.text!=null) s.s=String(a.text);
      if(s.t==="zettel"){ const b=a.breite!=null?Math.max(80,+a.breite):s.p[2]-s.p[0], h=a.hoehe!=null?Math.max(60,+a.hoehe):s.p[3]-s.p[1], x0=a.x!=null?+a.x:s.p[0], y0=a.y!=null?+a.y:s.p[1];
        s.p=[x0,y0,x0+b,y0+h]; if(a.farbe&&ELIO_WBF[a.farbe]) s.c=ELIO_WBF[a.farbe]; }
      else { if(a.x!=null) s.p=[+a.x,s.p[1]]; if(a.y!=null) s.p=[s.p[0],+a.y]; if(a.groesse) s.fs=+a.groesse; } }
    if(Array.isArray(inp.elemente_hinzufuegen)){ const neu=elioWbAusElementen(inp.elemente_hinzufuegen.map(e=>({...e,id:e&&e.id!=null&&!el(e.id)?e.id:"n"+Math.random().toString(36).slice(2,6)})),[]);
      /* Pfeile zu vorhandenen Elementen: die baut elioWbAusElementen nicht, weil es nur die neuen kennt */
      const A=[...T,...neu]; inp.elemente_hinzufuegen.forEach(e=>{ if(e&&e.typ==="pfeil"){ const a=A.find(q=>String(q.id)===String(e.von)||String(q.id)==="e"+String(e.von).replace(/\W/g,"")), b=A.find(q=>String(q.id)===String(e.nach)||String(q.id)==="e"+String(e.nach).replace(/\W/g,""));
        if(a&&b&&a!==b) neu.push({t:"verb",art:"pfeil",von:a.id,nach:b.id,c:"#1F1F22",w:3,p:[...elioWbMitte(a),...elioWbMitte(b)]}); } });
      const pf=new Set(T.filter(q=>q.t==="verb").map(q=>q.von+">"+q.nach)); T.push(...neu.filter(n=>{ if(n.t!=="verb") return true; const k=n.von+">"+n.nach; if(pf.has(k)) return false; pf.add(k); return true; })); }
    T.forEach(v=>{ if(v.t!=="verb") return; const a=T.find(q=>q.id===v.von), b=T.find(q=>q.id===v.nach); if(a&&b&&(a.t==="zettel"||a.t==="text")&&(b.t==="zettel"||b.t==="text")) v.p=[...elioWbMitte(a),...elioWbMitte(b)]; }); }
  function elioWbElemente(striche){ return (striche||[]).filter(s=>s.t==="zettel"||s.t==="text"||s.t==="verb").map(s=>s.t==="verb"?{typ:"pfeil",von:s.von,nach:s.nach}
    :{id:s.id||"",typ:s.t,text:s.s||"",x:Math.round(s.p[0]),y:Math.round(s.p[1]),...(s.t==="zettel"?{breite:Math.round(s.p[2]-s.p[0]),hoehe:Math.round(s.p[3]-s.p[1]),farbe:(Object.entries(ELIO_WBF).find(([,c])=>c===String(s.c).toUpperCase())||["gelb"])[0]}:{})}); }
  /* ---- Anmeldung im Baukasten ---- */
  /* Zielmodus „Elio fragen“: Element unter der Maus (Zettel, Text, Strich …) oder die leere Stelle mit Board-Koordinaten */
  function elioWbZiel(r,t,e){ if(typeof ZG==="undefined"||!ZG||!ZG.cv||t!==ZG.cv||!e) return null; const P=zgPunkt(e), i=zgTreffer(P[0],P[1],zgToleranz(e)), c=ZG.cv.getBoundingClientRect();
    const box=(a,b,x,y)=>({getBoundingClientRect:()=>({left:c.left+ZG.px+a*ZG.sk,top:c.top+ZG.top-ZG.sy+b*ZG.sk,right:c.left+ZG.px+x*ZG.sk,bottom:c.top+ZG.top-ZG.sy+y*ZG.sk})});
    if(i==null){ const d=14/ZG.sk; return {el:box(P[0]-d,P[1]-d,P[0]+d,P[1]+d),label:"Leere Stelle auf dem Board",kontext:`leere Stelle bei x=${Math.round(P[0])}, y=${Math.round(P[1])} (Board-Koordinaten)`}; }
    const s=ZG.striche[i], [a,b,x,y]=zgBox(s), nm={zettel:"Zettel",text:"Text",verb:"Pfeil/Verbindung",bild:"Bild"}[s.t]||"Zeichnung", tx=String(s.s||"").replace(/\s+/g," ").trim();
    return {el:box(a,b,x,y),label:`${nm}${tx?` „${tx.length>50?tx.slice(0,50)+" …":tx}“`:""}`,kontext:`${nm}${s.id?` (id ${s.id})`:""}${tx?` „${tx.slice(0,400)}“`:""} bei x=${Math.round(a)}, y=${Math.round(b)}`}; }
  elioModul({ art:"whiteboard", reihe:40, ausgabe:true, name:"Whiteboard", mehrzahl:"Whiteboards", farbe:"#DB2777",
    ziel:elioWbZiel,
    glyph:"M5.99 2.00L8.88 1.97L9.50 2.13L11.25 3.29L12.02 4.12L12.90 5.62L13.09 6.38L13.08 7.25L13.16 7.50L13.25 7.62L13.50 7.80L16.50 7.95L17.00 8.15L17.90 9.12L18.09 9.62L18.11 16.25L17.97 16.75L17.25 17.65L16.88 17.92L9.62 18.06L9.00 17.85L8.09 16.88L7.91 16.38L7.82 14.62L7.91 13.88L7.88 13.61L7.75 13.37L7.50 13.20L5.75 12.95L5.25 12.69L4.63 12.25L3.75 11.71L2.98 10.88L2.11 9.38L1.84 7.38L2.05 5.75L2.27 5.25L3.12 3.97L4.00 3.12L5.01 2.50L5.62 2.10L5.88 2.02ZM7.25 3.25L6.62 3.42L5.00 4.27L4.36 4.88L3.50 6.50L3.35 7.50L3.46 8.38L4.18 9.88L4.75 10.53L6.75 11.67L7.12 11.75L7.38 11.73L7.63 11.62L7.75 11.50L7.85 11.25L7.88 9.75L8.03 9.25L8.75 8.35L9.12 8.07L9.75 7.91L11.12 7.83L11.38 7.75L11.62 7.57L11.73 7.38L11.74 7.12L11.57 6.62L10.83 5.12L10.25 4.49L8.25 3.35L7.50 3.23L7.38 3.24ZM10.50 9.23L10.00 9.41L9.75 9.62L9.56 10.00L9.50 15.75L9.66 16.25L9.88 16.50L10.25 16.70L15.38 16.78L16.00 16.59L16.25 16.38L16.44 16.00L16.50 10.25L16.34 9.75L16.12 9.50L15.75 9.30L10.62 9.21Z",
    slash:[{reihe:40,eintrag:()=>["whiteboard","Whiteboard","Freie Zeichenfläche für Skizzen und Abläufe",()=>elioKachel(elioArtNeu("whiteboard")[1],fi(elioArtNeu("whiteboard")[2])),{elio:"ausneu",art:"whiteboard"},"zeichnen skizze tafel"]}],
    leer:()=>({striche:[]}),
    html:elioWbHTML, nach:elioWbNach,
    abbau:()=>{ if(ELIO._wb) elioWbZu(); },
    vorAenderung:x=>{ if(ELIO._wb&&ELIO._wb.id===x.id) elioWbZu(); },
    elio:{ wofuer:"whiteboard (Zettel und Pfeile: Ablauf, Planung, Brainstorming)", liste:"Whiteboards",
      felder:{ elemente:{type:"array",description:"nur whiteboard: Zettel, Texte und Pfeile. Koordinaten in Punkten (Fläche etwa 0–1600 breit, 0–1000 hoch), Zettel etwa 220×150 mit 40 Abstand. Pfeile verbinden zwei Elemente über deren id.",
      items:{type:"object",properties:{id:{type:"string"},typ:{type:"string",enum:["zettel","text","pfeil"]},text:{type:"string"},x:{type:"number"},y:{type:"number"},breite:{type:"number"},hoehe:{type:"number"},farbe:{type:"string",enum:["gelb","rosa","blau","gruen","orange","lila","weiss"]},von:{type:"string"},nach:{type:"string"}},required:["typ"]}} },
      felderAendern:{ elemente_hinzufuegen:{type:"array",description:"nur whiteboard: Teiländerung – diese Zettel, Texte und Pfeile dazulegen (Felder wie bei elemente; Pfeile dürfen auch vorhandene ids verbinden)",items:{type:"object"}},
        elemente_aendern:{type:"array",description:"nur whiteboard: vorhandene Elemente über ihre id ändern – nur die Felder schicken, die sich ändern (text, x, y, breite, hoehe, farbe, groesse)",items:{type:"object",properties:{id:{type:"string"}},required:["id"]}},
        elemente_entfernen:{type:"array",items:{type:"string"},description:"nur whiteboard: ids der Zettel/Texte, die weg sollen (ihre Pfeile gehen mit)"},
        pfeile_entfernen:{type:"array",items:{type:"object",properties:{von:{type:"string"},nach:{type:"string"}}},description:"nur whiteboard: einzelne Pfeile entfernen"} },
      teil:"Whiteboard mit elemente_hinzufuegen, elemente_aendern, elemente_entfernen",
      aus:(inp,alt)=>({striche:elioWbAusElementen(inp.elemente,alt&&alt.striche),raster:(alt&&alt.raster)||"punkte",papier:alt&&alt.papier}),
      hat:inp=>Array.isArray(inp.elemente),
      nachtrag:(x,inp)=>{ if(!["elemente_hinzufuegen","elemente_aendern","elemente_entfernen","pfeile_entfernen"].some(k=>Array.isArray(inp[k]))) return; x.inhalt=x.inhalt||{}; return elioWbTeil(x,inp); },
      kurz:x=>{ const S=(x.inhalt||{}).striche||[]; elioWbIds(S); return JSON.stringify(elioWbElemente(S)).slice(0,8000); } } });
