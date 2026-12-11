  /* Elio-Modul Whiteboard – Zeichnen-Editor der Baustellen-Notizen im Seitenbereich, Elio legt Zettel/Text/Pfeile an. Teile: elioWbHTML, elioWbNach, elioWbAusElementen, elioWbElemente.
     Wird von tools/build.py an seinem Platzhalter in src/elio.js eingesetzt (gleicher Gültigkeitsbereich). Stil: whiteboard.css */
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
  function elioWbSichern(){ const W=ELIO._wb; if(!W) return; const x=elioAusGet(W.id); if(!x) return; const b=W.b;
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
  function elioWbElemente(striche){ return (striche||[]).filter(s=>s.t==="zettel"||s.t==="text"||s.t==="verb").map(s=>s.t==="verb"?{typ:"pfeil",von:s.von,nach:s.nach}
    :{id:s.id||"",typ:s.t,text:s.s||"",x:Math.round(s.p[0]),y:Math.round(s.p[1]),...(s.t==="zettel"?{breite:Math.round(s.p[2]-s.p[0]),hoehe:Math.round(s.p[3]-s.p[1]),farbe:(Object.entries(ELIO_WBF).find(([,c])=>c===String(s.c).toUpperCase())||["gelb"])[0]}:{})}); }

