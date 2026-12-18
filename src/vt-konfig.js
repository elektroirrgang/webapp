/* ===== Konfigurieren am PC (Max 28.11.2026) =====
   Rechte Box ohne Tabs: ohne Auswahl „Einsetzen“ (Katalog), mit Auswahl „Bearbeiten“ bzw. „n ausgewählt“, Übersicht über den Knopf oben.
   Eingesetzt wird an der roten Marke: Klick zwischen zwei Geräte oder auf freien Platz setzt sie, „+ Reihe hinzufügen“ bzw. das Reihenmenü (⋮)
   legt sie in eine neue, leere Reihe (ohne RCD). Leitungsschutz wird ausgewählt statt aus Kacheln gesucht (Hersteller, Serie, B/C, Nennstrom, Pole,
   Anzahl) – das Bild mit dem passenden Aufdruck kommt aus dem Gerätekatalog. Mehrfachauswahl mit Strg/Umschalt, Strg+D dupliziert,
   Strg+C/V kopiert an die Marke, Entf entfernt (zweimal). Eigene Vorlagen und Sondergeräte liegen auf diesem Gerät (META). */
Object.assign(LEG_WS,{ids:[],marke:null,kat:"ls",herst:"",such:"",anz:1,ls:null,sonder:{bez:"",te:1},clip:null,zu:false,ersetz:null,art:"",lsW:null,hw:false,hq:"",rand:"",pd:null,pdTe:0,klA:"",klQ:"",klF:"",knxA:""});
const KF_KAT=[["vorl","Vorlagen"],["ls","Leitungsschutz"],["rcd","RCD"],["rcbo","FI/LS"],["kl","Klemmen"],["st","Geräte"],["knx","KNX"],["sonder","Sondergerät"]];
const KF_HERST=[["","Alle"],["Hager","Hager"],["Schneider Electric","Schneider"]];   /* „Alle“ vorn (Max 17.12.2026), übrige Hersteller unter „Weitere“ */
/* Arten im Bereich „Geräte“ = Kategorien des Gerätekatalogs */
const KF_ART=[["","Alle Arten",/./],["uhr","Zeitschaltuhren",/^Steuern - Zeit/],["schuetz","Schütze",/^Steuern - (Schuetze|Hilfskontakte)/],["relais","Relais und Stromstoß",/^Steuern - (Steuerrelais|Stromstossrelais|Steuergeraete|Schuetze)/],["schalter","Schalter und Umschalter",/^Schalten/],["mess","Energiezähler",/^Messen/],["signal","Melde- und Signalgeräte",/^Signalisieren/],["netz","Netzteile, Trafos, Steckdosen",/^Versorgen/],["uess","Überspannungsschutz",/^Schutz - Ueberspannung/],["sich","Sicherungen, NEOZED, DIAZED",/^Schutz - (NEOZED|DIAZED|Sicherungen|Brand)/],["knx","KNX und Gebäudeautomation",/^(KNX|Gebaeudeautomation|Kommunikation)/],["klz","Klemmen und Zubehör",/^(Verdrahten|Zubehoer|Sonstige)/]];
const kfArt=()=>LEG_WS.kat==="knx"?KF_KNX.find(x=>x[0]===(LEG_WS.knxA||""))||KF_KNX[0]:KF_ART.find(x=>x[0]===(LEG_WS.art||""))||KF_ART[0];
const KF_MATART={uhr:/uhr/i,schuetz:/schütz/i,relais:/relais|stromsto|fernschalt|treppenlicht/i,schalter:/schalter|trenn/i,mess:/zähler/i,signal:/melde|signal|klingel|leuchte/i,netz:/netzteil|versorgung|trafo|steckdose/i,uess:/überspannung|üss|ableiter/i,sich:/sicherung|neozed|diazed|brand|sls/i,knx:/knx/i,klz:/klemme|zubehör/i};
const KF_SER={"Hager":[["S","QuickConnect"],["N","Schraube"]],"Schneider Electric":[["resi","Resi9"],["ic60","iC60N"]]};
const KF_AMP={"Hager":[6,10,13,16,20,25,32,40,50,63],resi:[6,10,13,16,20,25,32,40],ic60:[6,10,13,16,20,25,32,40,50,63]};
/* Hersteller der Automaten-Auswahl: zuletzt benutzt, sonst Hersteller des Verteilers, sonst Hager. Die Listen filtern getrennt davon (Standard: alle). */
const kfHerst=L=>{ const m=typeof META!=="undefined"&&META.kfLs; if(m&&KF_SER[m.h]) return m.h; const h=(L&&L.gerHerst)||"Hager"; return /schneider/i.test(h)?"Schneider Electric":"Hager"; };
function kfLs(L){ let s=LEG_WS.ls;
  if(!s){ const h=kfHerst(L), m=typeof META!=="undefined"&&META.kfLs; s={h,ser:m&&m.h===h&&KF_SER[h].some(x=>x[0]===m.ser)?m.ser:KF_SER[h][0][0],ch:"B",amp:16,pol:1}; LEG_WS.ls=s; }
  if(!KF_SER[s.h].some(x=>x[0]===s.ser)) s.ser=KF_SER[s.h][0][0];
  const A=KF_AMP[s.h==="Hager"?"Hager":s.ser]; if(!A.includes(+s.amp)) s.amp=16; return s; }
const kfPad=n=>String(n).padStart(2,"0");
function kfLsMat(s){ const c=s.ch==="C"?"C":"B";
  if(s.h==="Hager") return `M${c}${s.ser}${s.pol}${kfPad(s.amp)}`;
  return s.ser==="resi"?`R9F2${c==="B"?3:4}${s.pol}${kfPad(s.amp)}`:`A9F0${c==="B"?3:4}${s.pol}${kfPad(s.amp)}`; }
const kfAsset=mat=>typeof gkMatAsset==="function"&&mat?gkMatAsset(mat):null;
const kfImg=(a,kl)=>a?`<img class="${kl||""}" src="${esc(gkBildURL(a))}"${gkAnpAttr(a)} alt="" loading="lazy">`:`<span class="kf-ohne">${icon("tag")}</span>`;
const kfPitch=L=>typeof gkPitch==="function"?gkPitch(L):18;

/* ---- Auswahl ---- */
function kfAuswahl(L){ const E=legE(L), S=new Set(LEG_WS.ids&&LEG_WS.ids.length?LEG_WS.ids:LEG_WS.id?[LEG_WS.id]:[]); return E.filter(e=>S.has(e.id)); }
const kfIstAn=id=>(LEG_WS.ids&&LEG_WS.ids.length?LEG_WS.ids:LEG_WS.id?[LEG_WS.id]:[]).includes(id);
function kfKlSetzen(v){ LEG_WS.klA=v; LEG_WS.klQ=LEG_WS.klF=""; if(LEG_WS.herst&&!kfKatListe(kfKatRe("kl"),LEG_WS.herst,new Set()).length) LEG_WS.herst=""; render(); kfOben(); }
function kfPdZu(){ LEG_WS.pd=null; LEG_WS.anz=1; render(); const o=LEG_WS._oben||0, e=document.querySelector(".leg-ws-in"); if(e) e.scrollTop=o; }
function kfLeeren(){ LEG_WS.multi=false; LEG_WS.plusZ=null; LEG_WS.pd=null; LEG_WS.zu=false; LEG_WS.hw=false; LEG_WS.ersetz=null; LEG_WS.id=null; LEG_WS.ids=[]; LEG_WS.weg=null; LEG_WS.tab="ein"; }
function kfKlick(L,id,ev){ const E=legE(L); if(LEG_WS.id!==id) LEG_WS.plusZ=null; LEG_WS.weg=null; LEG_WS.zu=false; LEG_WS.hw=false; LEG_WS.ersetz=null;
  /* Leerplatz anklicken = dort ein Gerät einsetzen (Max 17.12.2026: in einer leeren Elio-Reihe ging das nicht) */
  if(LEG_WS.multi&&!(ev&&ev.shiftKey)){ const r=E.find(e=>e.id===id); if(!r||r.art==="res") return; ev={ctrlKey:true}; }   /* Mehrfachauswahl: Antippen nimmt dazu oder raus (Max 18.12.2026) */
  { const r=E.findIndex(e=>e.id===id); if(r>=0&&E[r].art==="res"&&!L.fertig&&!(ev&&(ev.ctrlKey||ev.metaKey||ev.shiftKey))){ LEG_WS.id=id; LEG_WS.ids=[id]; LEG_WS.tab="ein"; LEG_WS.marke={nach:r,neu:false,statt:true}; render(); return; } }
  if(ev&&(ev.ctrlKey||ev.metaKey)){ const S=kfAuswahl(L).map(e=>e.id), i=S.indexOf(id); if(i>=0) S.splice(i,1); else S.push(id);
    LEG_WS.ids=S; LEG_WS.id=S.length?(i>=0?S[S.length-1]:id):null; LEG_WS.tab=S.length?"sel":"ein"; if(!S.length) LEG_WS.multi=false; }
  else if(ev&&ev.shiftKey&&LEG_WS.id){ const a=E.findIndex(e=>e.id===LEG_WS.id), b=E.findIndex(e=>e.id===id); if(a<0||b<0){ LEG_WS.id=id; LEG_WS.ids=[id]; }
    else LEG_WS.ids=E.slice(Math.min(a,b),Math.max(a,b)+1).filter(e=>e.art!=="gr").map(e=>e.id); LEG_WS.tab="sel"; }
  else { LEG_WS.id=id; LEG_WS.ids=[id]; LEG_WS.tab="sel"; }
  const i=E.findIndex(e=>e.id===(LEG_WS.id||id)); if(i>=0) LEG_WS.marke={nach:Math.max(...kfAuswahl(L).map(e=>E.indexOf(e)),i),neu:false};
  render(); }

/* ---- Leerplätze ----
   Eine Reihe aus Leerplätzen (so legt Elio nicht erkannte Plätze an) ist für die Breite „voll“. Beim Einsetzen weichen Leerplätze deshalb:
   der angeklickte immer, andere derselben Reihe nur, soweit der Platz gebraucht wird. Es fallen nie Geräte weg. */
const legReiheVon=(L,id)=>{ const r=legReihen(L).find(r=>r.alle.some(([e])=>e.id===id)); return r?new Set(r.g.map(([e])=>e.id)):new Set(); };
/* Wo wird eingesetzt? Ohne Marke am Ende – ist die letzte Reihe voll und endet mit Leerplätzen, auf dem ersten davon */
function legStelle(L,M){ const E=legE(L);
  if(M&&M.neu) return {i:Math.max(0,Math.min(M.nach+1,E.length)),statt:false,row:new Set()};
  if(M&&M.statt&&E[M.nach]&&E[M.nach].art==="res") return {i:M.nach,statt:true,row:legReiheVon(L,E[M.nach].id)};
  if(M){ const i=Math.max(0,Math.min(M.nach+1,E.length)), b=E[i-1]||E[i]; return {i,statt:false,row:b?legReiheVon(L,b.id):new Set()}; }
  let i=E.length; const R=legReihen(L), l=R[R.length-1], row=l?new Set(l.g.map(([e])=>e.id)):new Set();
  while(i>0&&E[i-1].rand==="r") i--; const ende=i;
  if(l&&legNutz(L)-l.mm<16) while(i>0&&E[i-1].art==="res"&&row.has(E[i-1].id)) i--;
  return i<ende?{i,statt:true,row}:{i:E.length,statt:false,row}; }
/* PTU-Klemme neben die Reihe setzen: Plätze je Seite begrenzt; steht in der Liste direkt vor dem ersten bzw. hinter dem letzten Gerät der Reihe */
function legRandFrei(L,row,seite){ const r=legReihen(L).find(r=>r.g.some(([e])=>row.has(e.id))); return r?KL_JE_SEITE-(seite==="l"?r.li:r.re).length:0; }
function legRandRein(L,teile,seite,row){ if(legRandFrei(L,row,seite)<teile.length) return false; const E=legE(L), r=legReihen(L).find(r=>r.g.some(([e])=>row.has(e.id)));
  const i=seite==="l"?(r.li.length?r.li[r.li.length-1][1]+1:r.g[0][1]):Math.max(r.g[r.g.length-1][1],...r.re.map(x=>x[1]))+1; teile.forEach(t=>{ t.rand=seite; delete t.umbruch; }); E.splice(i,0,...teile); return true; }
/* vorhandene Klemme umsetzen: "l" | "r" | "" (in die Reihe) */
function legRandSetzen(L,e,seite){ const E=legE(L), kopie=E.slice(), alt=e.rand, um=e.umbruch, R0=legReihen(L).length, row=legReiheVon(L,e.id); row.delete(e.id); if(!row.size) return false;
  const k=E.indexOf(e); E.splice(k,1); if(um&&E[k]&&!E[k].umbruch) E[k].umbruch=true; delete e.umbruch; let ok;
  if(seite) ok=legRandRein(L,[e],seite,row);
  else { delete e.rand; const r=legReihen(L).find(r=>r.g.some(([x])=>row.has(x.id))), i=r.g[r.g.length-1][1]+1; E.splice(i,0,e); legPlatzNehmen(L,i,1,row,false); ok=legReihen(L).length<=R0&&legReiheVon(L,e.id).has([...row].find(id=>E.some(x=>x.id===id))); }
  if(!ok){ E.splice(0,E.length,...kopie); if(alt) e.rand=alt; else delete e.rand; if(um){ e.umbruch=true; if(kopie[k+1]) delete kopie[k+1].umbruch; } } return ok; }
/* Klemme ohne Platz in einer vollen Reihe (ohne Leerplätze) → rechts daneben */
const legReiheDicht=(L,row)=>{ const r=legReihen(L).find(r=>r.g.some(([e])=>row.has(e.id))); return !!r&&legNutz(L)-r.mm<17&&!r.g.some(([e])=>e.art==="res"); };
/* n Geräte stehen ab Stelle i neu in der Reihe „row“ (IDs vorher): so viele Leerplätze wie nötig entfernen */
function legPlatzNehmen(L,i,n,row,statt){ const E=legE(L), neu=E.slice(i,i+n), mmN=neu.reduce((a,e)=>a+(e.rand?0:legMm(e,L)),0);
  const ueber=()=>E.filter(e=>row.has(e.id)&&!neu.includes(e)).reduce((a,e)=>a+legMm(e,L),0)+mmN-legNutz(L);
  let offen=statt?neu.reduce((a,e)=>a+(e.rand?0:legTE(e,L)),0):0;
  const weg=k=>{ const r=E[k], um=r.umbruch; E.splice(k,1); if(um){ const z=k===E.indexOf(neu[n-1])+1?neu[0]:E[k]; if(z) z.umbruch=true; } };
  while(offen>.01||ueber()>.5){ const nach=E.indexOf(neu[n-1])+1, vor=E.indexOf(neu[0]); let k=-1;
    if(E[nach]&&E[nach].art==="res"&&row.has(E[nach].id)) k=nach;
    else if(ueber()>.5){ k=E.findIndex((e,x)=>x>nach&&e.art==="res"&&row.has(e.id)); if(k<0) for(let x=vor-1;x>=0;x--) if(E[x].art==="res"&&row.has(E[x].id)){ k=x; break; } }
    if(k<0) break; const te=legTE(E[k],L); if(offen>.01&&te>offen+.01&&ueber()<=.5){ E[k].te=te-offen; break; } offen-=te; weg(k); } }
/* Letzte Reihe besteht nur aus Leerplätzen: wegnehmen, damit eine ganze Vorlagen-Reihe dort Platz hat */
function legLeereReiheWeg(L){ const R=legReihen(L), l=R[R.length-1]; if(!l||l.g.some(([e])=>e.art!=="res")||legNutz(L)-l.mm>=16) return false; const S=new Set(l.g.map(([e])=>e.id)); L.eintraege=legE(L).filter(e=>!S.has(e.id)); return true; }

/* ---- Lücken (Max 17.12.2026): freier Platz zwischen zwei Geräten = Leerplatz ohne Kennzeichnung ---- */
const legLeer=(te)=>({id:uid(),art:"res",kz:"",bez:"",schutz:"",pole:1,te:te||1});
function legLueckeRein(L,nach,n){ const E=legE(L), N=Array.from({length:n},()=>legLeer()); E.splice(nach+1,0,...N); return nach+n; }
/* e ist das letzte Gerät seiner Reihe und dahinter ist noch mindestens 1 TE frei */
function legFreiHinter(L,e){ const r=legReihen(L).find(r=>r.g.some(([x])=>x===e)); return !!r&&r.g[r.g.length-1][0]===e&&legNutz(L)-r.mm>=16.9; }
/* Gerät um 1 TE in eine Lücke schieben; false = keine Lücke daneben, dann tauscht der Aufrufer wie bisher mit dem Nachbarn */
function legSchiebLuecke(L,e,d){ const E=legE(L), r=legReihen(L).find(r=>r.g.some(([x])=>x===e)); if(!r||e.art==="res") return false; const G=r.g.map(x=>x[0]), k=G.indexOf(e), nb=G[k+d], erst=G[0];
  if(d>0&&!nb){ if(!legFreiHinter(L,e)) return false; const l=legLeer(); E.splice(E.indexOf(e),0,l); if(e.umbruch){ l.umbruch=true; delete e.umbruch; } return true; }
  if(!nb||nb.art!=="res") return false; const um=!!erst.umbruch; delete erst.umbruch; const te=+nb.te||1;
  if(te>1) nb.te=te-1; else E.splice(E.indexOf(nb),1);
  const l=te>1?legLeer():nb, i=E.indexOf(e); E.splice(d>0?i:i+1,0,l);
  if(d<0&&k===G.length-1){ const R=legReihen(L), n=R[R.findIndex(r=>r.g.some(([x])=>x===e))+1]; if(n) n.g[0][0].umbruch=true; E.splice(E.indexOf(l),1); }   /* hinten in der Reihe ist der Platz einfach wieder frei */
  if(um){ const S=new Set([...G,l]), f=E.find(x=>S.has(x)); if(f) f.umbruch=true; } return true; }
/* Geräte herausnehmen, ihr Platz bleibt leer */
function kfLuecke(L){ const A=kfAuswahl(L).filter(e=>e.art!=="res"&&e.art!=="gr"&&!e.rand); if(!A.length||L.fertig) return; const E=legE(L);
  A.forEach(e=>{ const i=E.indexOf(e), n=Math.max(1,Math.round(legTE(e,L))), N=Array.from({length:n},()=>legLeer()); if(e.umbruch) N[0].umbruch=true; E.splice(i,1,...N); });
  legSpeichern(L); LEG_WS.marke=null; kfLeeren(); render(); toast(A.length===1?"Entfernt, Platz bleibt leer":`${A.length} entfernt, Plätze bleiben leer`); }

/* ---- Marke ---- */
function kfZiel(L){ const E=legE(L), M=LEG_WS.marke; return M?Math.max(0,Math.min(M.nach+1,E.length)):E.length; }
function kfRcdVor(E,i){ for(let j=i;j>=0;j--){ const e=E[j]; if(!e||e.art==="gr") return null; if(e.art==="rcd") return e; if(typeof legIstRcbo==="function"&&legIstRcbo(e)) return null; } return null; }
function kfPosText(L){ const E=legE(L), M=LEG_WS.marke, PL=legPlaetze(L), R=legReihen(L);
  if(LEG_WS.ersetz){ const A=kfAuswahl(L), p=A[0]&&PL[A[0].id]; return A.length>1?`Ersetzt ${A.length} Geräte`:A[0]?["Ersetzt "+(legKzA(A[0].kz)||legWsName(A[0])),p?legPlatzText(p):""].filter(Boolean).join(" · "):""; }
  { const S=legStelle(L,M), e=S.statt&&E[S.i], p=e&&PL[e.id]; if(p) return `Leerplatz · ${legReiheName(L,p.r-1,true)} · Platz ${p.von}`; }
  if(M&&M.neu){ const e=E[M.nach]; const r=e&&PL[e.id]?PL[e.id].r:0; return r?`neue Reihe nach ${legReiheName(L,r-1,true)}`:R.length?"neue Reihe vor Reihe 1":"erste Reihe"; }
  if(M&&M.luecke&&E[M.nach]&&PL[E[M.nach].id]){ const p=PL[E[M.nach].id]; return `${legReiheName(L,p.r-1,true)} · Platz ${Math.round(p.bis)+1+M.luecke} · ${M.luecke} TE davor frei`; }
  const i=kfZiel(L)-1, e=E[i]; if(!e) return E.length?"ganz vorn · Reihe 1":"erste Reihe";
  const r=kfRcdVor(E,i), pl=PL[e.id]; if(!M) return `am Ende${pl?` · ${legReiheName(L,pl.r-1,true)}`:""}`;
  return [`nach ${legKzA(e.kz)||legWsName(e)}`,pl?legReiheName(L,pl.r-1,true):"",r?`an RCD ${legKzA(r.kz)||""}`.trim():""].filter(Boolean).join(" · "); }

/* ---- Reihen-Grenze: ein Verteiler mit 4 Reihen bekommt keine 5. (Max 28.11.2026) ---- */
const kfMaxR=L=>+L.reihen>0&&!L.typFrei?+L.reihen:0;
const kfReiheVoll=L=>{ const m=kfMaxR(L); return !!m&&legReihen(L).length>=m; };
const kfVollText=L=>`Der Verteiler hat ${kfMaxR(L)} Reihen – das passt nicht mehr hinein`;
/* ---- Einsetzen an der Marke: Kennzeichnung läuft weiter wie im Bestücken, neue Reihe beginnt mit Umbruch ---- */
function kfKz(L,art,pos){ if(typeof awKz!=="function") return ""; const alt=AW; AW={nach:pos}; try{ return awKz(L,art==="rcd"?"rcd":"sk").kz; } finally{ AW=alt; } }
function kfRein(L,teile,text){ if(!L||L.fertig||!teile.length) return; if(LEG_WS.ersetz){ kfErsetzen(L,teile[0]); return; }
  const E=legE(L), kopie=JSON.stringify(E); if(LEG_WS.marke&&LEG_WS.marke.luecke&&!LEG_WS.marke.neu&&!(teile.every(t=>t.art==="kl")&&LEG_WS.rand)) LEG_WS.marke={nach:legLueckeRein(L,LEG_WS.marke.nach,LEG_WS.marke.luecke),neu:false};
  const M=LEG_WS.marke, neu=!!(M&&M.neu), ST=legStelle(L,M);
  if(!neu&&ST.row.size&&teile.every(t=>t.art==="kl")){ const wunsch=teile[0].rand||LEG_WS.rand, dicht=legReiheDicht(L,ST.row), seite=wunsch||(dicht?"r":"");
    if(seite){ const N=teile.map(t=>{ const e={...gkClone(t),id:uid()}; delete e.kb; e.kz=""; return e; }); if(!legRandRein(L,N,seite,ST.row)){ toast(`Neben der Reihe ist ${seite==="l"?"links":"rechts"} kein Platz mehr (höchstens ${KL_JE_SEITE})`); return; }
      const r=legReihen(L).find(r=>r.alle.some(([e])=>e.id===N[0].id)); LEG_WS.marke={nach:r.g[r.g.length-1][1],neu:false}; LEG_WS.anz=1; legSpeichern(L); toast(wunsch?`${text||KL_NAME} · ${legRandText(N[0])}`:`Reihe ist voll – ${KL_NAME} rechts daneben gesetzt`); render(); return; } }
  let i=ST.i;
  const folgend=E[i], start=i, num=legSchemaNum(E), reihenVor=legReihen(L).length, maxR=kfMaxR(L);
  teile.forEach((t,k)=>{ const e={...gkClone(t),id:uid()}; delete e.umbruch; const kb=e.kb; delete e.kb;
    if(e.art==="rcd") e.kz=num?"":kfKz(L,"rcd",i-1);
    else if(e.art==="sk"||e.art==="res") e.kz=num?"":kfKz(L,"sk",i-1);
    else if(e.art==="ge"&&!e.kz){ const p=kb||"K", n=E.filter(x=>x.art==="ge"&&new RegExp("^-?"+p+"\\s*\\d").test(x.kz||"")).length; e.kz=`${p}${n+1}`; }
    else if(e.kz==null) e.kz="";
    if(k===0&&neu&&i>0) e.umbruch=true; E.splice(i,0,e); i++; });
  if(neu&&folgend&&E[i]===folgend) folgend.umbruch=true;
  const erst=E[start], letzt=E[i-1]; if(!neu) legPlatzNehmen(L,start,teile.length,ST.row,ST.statt);
  if(maxR&&legReihen(L).length>maxR&&legReihen(L).length>reihenVor){ L.eintraege=JSON.parse(kopie); toast(kfVollText(L)); render(); return; }
  if(LEG_WS.tab==="ein"){ LEG_WS.id=null; LEG_WS.ids=[]; }
  LEG_WS.marke={nach:E.indexOf(letzt),neu:false}; LEG_WS.anz=1; legSpeichern(L);
  const a=erst, z=letzt; toast(`${text||(teile.length+" eingesetzt")}${a&&a.kz?` · ${legKzA(a.kz)}${z!==a&&z.kz?" bis "+legKzA(z.kz):""}`:""}`);
  render(); }
/* ---- Ersetzen (Max 17.12.2026): anderes Gerät oder andere Marke an derselben Stelle – Kennzeichnung, „Wofür“ und Messwerte (hängen an der ID) bleiben ---- */
/* Name, den die App selbst vergeben hat (Produktname) – den ersetzt ein neues Produkt; eigene Bezeichnungen bleiben */
function kfAutoName(e){ if(e.art!=="ge") return false; const b=String(e.bez||"").trim(), a=e.gk&&GK_MAP.get(e.gk)||e.mat&&kfAsset(e.mat)||e.katalog&&GK_MAP.get(e.katalog.assetId), m=e.mat&&awGeraete().find(x=>matHnr(x.herstellerNr)===e.mat), p=e.prod&&typeof pdVon==="function"&&pdVon(e.prod);
  return [a&&a.model,a&&kfName(a),a&&`${awHerstKurz(a.manufacturer)} ${kfName(a)}`,a&&`${a.manufacturer} ${a.model}`,m&&kfMatName(m),p&&p.name].filter(Boolean).includes(b); }
function kfTausch(L,A,teil){ const E=legE(L), kopie=JSON.stringify(E), R0=legReihen(L), reihe={}; R0.forEach((r,k)=>r.g.forEach(([e])=>{ if(e.art!=="res") reihe[e.id]=k; }));
  A.forEach(e=>{ const t=gkClone(teil(e)), i=E.indexOf(e), row=legReiheVon(L,e.id), art=e.art, neu={...e}; ["katalog","gk","mat","prod","serie","te","farbe","sonder","klemmenProjekt",...(t.art==="kl"?[]:["rand"])].forEach(k=>delete neu[k]);
    const kb=t.kb; ["id","kz","umbruch","kb"].forEach(k=>delete t[k]); if(t.art===art&&e.bez&&e.bez!=="?"&&art!=="kl"&&!kfAutoName(e)) delete t.bez; else if(t.art!==art) delete neu.teil;
    Object.assign(neu,t); if(t.art!==art) neu.kz=t.art==="ge"?`${kb||"K"}${E.filter(x=>x.art==="ge"&&new RegExp("^-?"+(kb||"K")+"\\s*\\d").test(x.kz||"")).length+1}`:""; E[i]=neu; legPlatzNehmen(L,i,1,row,false); });
  const R1=legReihen(L), passt=R1.length<=R0.length&&!R1.some((r,k)=>r.g.some(([e])=>reihe[e.id]!=null&&reihe[e.id]!==k));
  if(!passt){ L.eintraege=JSON.parse(kopie); toast("Passt nicht – das neue Gerät ist breiter und die Reihe ist voll"); return false; }
  legSpeichern(L); return true; }
/* App-Menü an einem Knopf; Auswahl grau hinterlegt */
function kfMenu(b,O,akt,fn){ if(!O.length){ toast("Keine weiteren Hersteller in dieser Auswahl"); return; } const r=b.getBoundingClientRect();
  kontextMenu(r.left,r.bottom,O.map(([v,t])=>({t,svg:'<span class="km-leer"></span>',an:v===akt,fn:()=>fn(v)})));
  const m=document.getElementById("menu"); if(m){ m.classList.toggle("km-lang",O.length>8); m.style.minWidth=Math.round(Math.max(200,r.width))+"px"; const h=m.offsetHeight, w=m.offsetWidth; if(r.bottom+4+h>innerHeight-8) m.style.top=Math.max(8,Math.min(r.top-h-4,innerHeight-h-8))+"px"; if(r.left+w>innerWidth-8) m.style.left=Math.max(8,innerWidth-w-8)+"px"; } }
const kfOben=()=>{ const e=document.querySelector(".leg-ws-in"); if(e) e.scrollTop=0; };
/* Art des ausgewählten Geräts (Uhr, Schütz …) – beim Ersetzen gleich passend vorwählen */
function kfArtVon(e){ if(!e.gk&&!e.mat&&e.prod&&typeof pdVon==="function"&&(pdVon(e.prod)||{}).knx) return "knx"; const a=e.gk&&GK_MAP.get(e.gk)||e.mat&&kfAsset(e.mat), c=a&&KF_ART.find(x=>x[0]&&x[2].test(a.category)); if(c) return c[0]; const t=String(e.bez||""), m=Object.entries(KF_MATART).find(([,re])=>re.test(t)); return m?m[0]:""; }
function kfErsetzen(L,t){ const A=kfAuswahl(L); if(!A.length||!t) return; const n=A.length, ok=kfTausch(L,A,()=>t); if(ok){ LEG_WS.ersetz=null; LEG_WS.tab="sel"; LEG_WS.anz=1; toast(n>1?`${n} Geräte ersetzt`:`Ersetzt durch ${legWsName(legE(L).find(e=>e.id===LEG_WS.id)||t)}`); } render(); }
/* Marke/Serie: LS nach Hersteller und Serie, RCD nach den Artikeln mit gleichen Werten */
const KF_MARKEN=Object.entries(KF_SER).flatMap(([h,S])=>S.map(([ser,t])=>({h,ser,k:h+"|"+ser,t:`${h==="Schneider Electric"?"Schneider":h} ${t}`})));
function kfMarkeVon(e){ { const a=e.gk&&typeof GK_MAP!=="undefined"&&GK_MAP.get(e.gk); if(a&&a.category==="Schutz - Leitungsschutzschalter"&&a.series&&kfKatLsIndex().has(a.manufacturer+"|"+a.series)) return "gk|"+a.manufacturer+"|"+a.series; }
  const m=String(e.mat||"").toUpperCase(), s=e.serie; const ser=/^M[A-Z]([SN])\d/.exec(m)||(s&&s.h==="Hager"&&/^M[A-Z]([SN])$/.exec(s.m||"")); if(ser) return "Hager|"+ser[1];
  if(/^R9F/.test(m)||s&&s.m==="Resi9") return "Schneider Electric|resi"; if(/^A9F/.test(m)||s&&s.m==="iC60N") return "Schneider Electric|ic60"; return ""; }
const kfMarkeText=e=>{ const k=kfMarkeVon(e), M=KF_MARKEN.find(x=>x.k===k); if(M) return M.t; if(/^gk\|/.test(k)){ const [,h,se]=k.split("|"); return `${awHerstKurz(h)} ${se}`; } return legWsArtikel(e)||""; };
/* Weitere Serien aus dem Gerätekatalog für „Hersteller und Serie“ (Max 18.12.2026: mehrere Automaten auf einmal z. B. auf Schupa NLS 6 umstellen).
   Nur Serien mit einem Bild je Charakteristik, Nennstrom und Polzahl – passt ein Automat nicht, bleibt er, wie er ist. */
const KF_KAT_OHNE=/^(Hager\|(MBN|MBS|MCN|MCS)|Schneider Electric\|(Resi9|iC60N))$/;
let KF_KATLS=null;
function kfKatLsIndex(){ if(KF_KATLS&&KF_KATLS.n===GK_MAP.size) return KF_KATLS.m; const m=new Map();
  for(const a of GK_MAP.values()){ const p=a.params||{}; if(a.category!=="Schutz - Leitungsschutzschalter"||!p.curve||!p.amperage||!a.series) continue; const k=a.manufacturer+"|"+a.series; if(KF_KAT_OHNE.test(k)) continue; (m.get(k)||m.set(k,[]).get(k)).push(a); }
  KF_KATLS={n:GK_MAP.size,m}; return m; }
function kfKatLs(h,se,e){ const L=kfKatLsIndex().get(h+"|"+se)||[], S=legWsSchutz(e), pol=+e.pole===3?3:1;
  const F=L.filter(a=>String(a.params.curve).toUpperCase()===S.char&&+a.params.amperage===+S.amp&&String(a.params.poles||"").startsWith(pol+"P"));
  return F.find(a=>a.params.poles===pol+"P")||F[0]||null; }
function kfMarkenOpt(sk){ const n=sk.length, O=KF_MARKEN.map(m=>[m.k,m.t]), W=[];
  for(const [k,L] of kfKatLsIndex()){ const [h,se]=k.split("|"), z=sk.filter(e=>kfKatLs(h,se,e)).length; if(z) W.push(["gk|"+k,`${awHerstKurz(h)} ${se}`+(n>1&&z<n?` · ${z} von ${n}`:"")]); }
  W.sort((a,b)=>a[1].localeCompare(b[1],"de")); return W.length?[...O,"-",...W]:O; }
function kfMarkeTeil(e,k){ const M=KF_MARKEN.find(x=>x.k===k), S=legWsSchutz(e), pol=+e.pole===3?3:1, t={art:"sk",schutz:e.schutz,pole:e.pole,te:pol};
  if((S.char==="B"||S.char==="C")&&KF_AMP[M.h==="Hager"?"Hager":M.ser].includes(+S.amp)) t.mat=kfLsMat({h:M.h,ser:M.ser,ch:S.char,amp:+S.amp,pol});
  else t.serie=M.h==="Hager"?{h:"Hager",m:"MB"+M.ser}:{h:M.h,m:M.ser==="resi"?"Resi9":"iC60N"};
  return t; }
function kfMarkeSetzen(L,A,k){
  if(/^gk\|/.test(k)){ const [,h,se]=k.split("|"), B=A.filter(e=>kfKatLs(h,se,e)), rest=A.length-B.length, t=`${awHerstKurz(h)} ${se}`;
    if(!B.length){ toast(`Kein passender Automat in ${t}`); return; }
    if(kfTausch(L,B,e=>{ const a=kfKatLs(h,se,e), w=+a.dimension.width||17.5; return {art:"sk",schutz:e.schutz,pole:e.pole,te:w>=13?Math.max(1,Math.round(w/kfPitch(L))):Math.round(w/kfPitch(L)*100)/100,gk:a.id}; }))
      toast(B.length>1||rest?`${B.length} Automaten: ${t}${rest?` – ${rest} gibt es dort nicht, unverändert`:""}`:t);
    render(); return; }
  if(kfTausch(L,A,e=>kfMarkeTeil(e,k))){ const M=KF_MARKEN.find(x=>x.k===k); toast(A.length>1?`${A.length} Automaten: ${M.t}`:M.t); } render(); }
function kfRcdGleich(e){ const S=legWsSchutz(e); return awGeraete().filter(m=>{ const t=matTech(m); return t&&t.art==="rcd"&&+t.in===+S.amp&&+t.idn===+S.idn&&String(t.typ||"A").toUpperCase()===(S.typ||"A"); }); }
const kfMal=(t,n)=>Array.from({length:Math.max(1,Math.min(24,n|0||1))},()=>gkClone(t));
/* Zuletzt benutzt (je Gerät) */
const KF_LETZT="irrgang_kf_letzt";
function kfLetzt(){ try{ return JSON.parse(localStorage.getItem(KF_LETZT)||"[]"); }catch(e){ return []; } }
function kfMerken(o){ try{ const A=kfLetzt().filter(x=>x.t!==o.t); A.unshift(o); localStorage.setItem(KF_LETZT,JSON.stringify(A.slice(0,6))); }catch(e){} }

/* ---- Teile aus Materialliste und Katalog ---- */
function kfMatTeil(m){ const t=matTech(m), hnr=matHnr(m.herstellerNr);
  if(t.art==="ge") return {art:"ge",bez:t.name,schutz:"",pole:1,te:t.te,mat:hnr,kb:t.kb||"K"};
  if(t.art==="rcd") return {art:"rcd",bez:"Fehlerstromschutzschalter",schutz:awSchutz(t),pole:1,te:t.te,mat:hnr};
  return {art:"sk",bez:"?",schutz:awSchutz(t),pole:+t.pole===3?3:1,te:t.te,mat:hnr}; }
async function kfKatTeil(a,L){ const pd=kfProd(a)||kfProd(kfFamilie(a)[0]), kl=kfKlArt(a), P=pd?{prod:pd.id}:{}, nm=kl?`${awHerstKurz(a.manufacturer)} ${kfName(a)}`:pd&&pd.knx?kfName(a):a.model;
  if(a.pd){ const te=a.dimension.width/18||LEG_WS.pdTe; if(!te) throw Error("Bitte zuerst die Breite wählen"); return {art:"ge",bez:nm,schutz:"",pole:1,te,...P,...(kl?{kb:"X"}:{})}; }
  const T=gkTechnik(a), te=a.dimension.width>=13?Math.max(1,Math.round(a.dimension.width/kfPitch(L))):Math.round(a.dimension.width/kfPitch(L)*100)/100;
  if(a.article&&kfAsset(a.article)) return {art:T.art,...P,...(kl?{kb:"X"}:{}),bez:T.art==="ge"?nm:T.art==="rcd"?"Fehlerstromschutzschalter":"?",schutz:T.schutz,pole:T.pole,te,mat:a.article};
  /* ohne eigene Artikelnummer: Verweis auf das Katalogbild (kein eingebettetes Bild im Datensatz, geht auch offline) */
  return {art:T.art,...P,bez:T.art==="ge"?nm:T.art==="rcd"?"Fehlerstromschutzschalter":"?",schutz:T.schutz,pole:T.pole,te,gk:a.id,...(kl?{kb:"X"}:{})}; }
const kfMatName=m=>{ const t=matTech(m); return t.art==="ge"?t.name:awName(t); };
function kfZeile(q,bild,t,s,te,extra){ return `<div class="kf-li">${/^(k|kl|m):/.test(q)?`<button type="button" class="kf-auf" data-act="kfPd" data-q="${esc(q)}" title="Daten und Größen ansehen">`:`<span class="kf-auf">`}<span class="kf-th" data-kfbild="${esc(t)}" title="Bild groß ansehen">${bild}</span><span class="kf-lt"><b>${esc(t)}</b><small>${esc(s||"")}</small></span>${te?`<em>${esc(te)}</em>`:""}${/^(k|kl|m):/.test(q)?"</button>":"</span>"}${extra||""}<button type="button" class="kf-plus" data-act="kfAdd" data-q="${esc(q)}" title="${LEG_WS.ersetz?"Damit ersetzen":LEG_WS.anz>1?LEG_WS.anz+" × einsetzen":"Einsetzen"}">${icon(LEG_WS.ersetz?"sync":"add")}</button></div>`; }
const kfMatZeile=m=>{ const t=matTech(m), hnr=matHnr(m.herstellerNr); return kfZeile("m:"+hnr,kfImg(kfAsset(hnr)),kfMatName(m),`${awHerstKurz(m.hersteller)} ${m.herstellerNr}`,`${gkZahl(+t.te||1)} TE`); };
/* Was das Gerät ist, als Wort vor der Typnummer (Max 18.12.2026: „mit den Nummern kann ich nichts anfangen“) */
const KF_KAT_WORT=[[/^Schutz - Leitungsschutz/,"LS-Schalter"],[/^Schutz - Fehlerstrom/,"FI-Schutzschalter"],[/^Schutz - FI-LS/,"FI/LS"],[/^Schutz - Ueberspannung/,"Überspannungsschutz"],[/^Schutz - NEOZED/,"NEOZED"],[/^Schutz - DIAZED/,"DIAZED"],[/^Schutz - Sicherungen/,"Sicherung"],[/^Schutz - Brand/,"Brandschutzschalter"],
  [/^Steuern - Schuetze/,"Installationsschütz"],[/^Steuern - Hilfskontakte/,"Hilfskontakt"],[/^Steuern - Steuerrelais/,"Relais"],[/^Steuern - Stromstoss/,"Stromstoßschalter"],[/^Steuern - Zeit/,"Zeitschaltuhr"],[/^Steuern - Steuergeraete/,"Steuergerät"],
  [/^Schalten - Umschalter/,"Umschalter"],[/^Schalten - Schalter/,"Schalter"],[/^Messen - Energie/,"Energiezähler"],[/^Signalisieren - Melde/,"Meldeleuchte"],[/^Signalisieren - Signal/,"Signalgerät"],[/^Versorgen - Steckdosen/,"Steckdose"],[/^Versorgen - Spannung/,"Netzteil"],[/^Versorgen - Trafo/,"Trafo"]];
const kfKatWort=a=>{ const x=KF_KAT_WORT.find(([re])=>re.test(a&&a.category||"")); return x?x[1]:""; };
const kfKatTitel=a=>{ const n=kfName(a), w=kfKatWort(a); return w&&!gkSuch(n).includes(gkSuch(w).split(/[ -]/)[0])?`${w} ${n}`:n; };
const kfKatZeile=(a,L)=>{ const F=kfFamilie(a), n=F.length>1?`${F.length} ${/×$/.test(kfGroesse(a))?"Größen":"Breiten"}`:""; return kfZeile("k:"+a.id,kfKatBild(a),kfKatTitel(a),[awHerstKurz(a.manufacturer),kfNummer(a),...kfFakten(a),n].filter(Boolean).join(" · "),kfBreite(a,L)); };
function kfMatListe(art,herst){ return awGeraete().filter(m=>{ const t=matTech(m); return t&&t.art===art&&(!herst||m.hersteller===herst); })
  .sort((a,b)=>{ const x=matTech(a), y=matTech(b); return (x.pole||0)-(y.pole||0)||String(x.char||"").localeCompare(String(y.char||""))||(+x.in||0)-(+y.in||0)||(+x.idn||0)-(+y.idn||0); }); }
function kfKatListe(re,herst,ohne,lim){ const pr=typeof re==="function"?re:a=>re.test(a.category); return GK_INDEX.concat(kfOhneBild()).filter(a=>!a.isExampleAssembly&&!(kfProd(a)||{}).aus&&(!gkPtu(a)||LEG_WS.kat==="kl"&&LEG_WS.klA==="ptu")&&pr(a)&&(!herst||a.manufacturer===herst)&&!(a.article&&ohne.has(gkNorm(a.article)))).slice(0,lim||9999); }
const kfKatRe=k=>k==="ls"?/^Schutz - Leitungsschutz/:k==="rcd"?/^Schutz - Fehlerstrom/:k==="rcbo"?/^Schutz - FI-LS/:k==="kl"?a=>LEG_WS.klA?kfKlArt(a)===LEG_WS.klA:!!kfKlArt(a):kfArt()[2];
/* Alle Hersteller des Katalogs mit Suche (Max 17.12.2026): oben die mit Geräten in der aktuellen Auswahl, darunter alle übrigen */
function kfHerstZahl(A){ const z=new Map(); A.forEach(a=>z.set(a.manufacturer,(z.get(a.manufacturer)||0)+1)); return z; }
const kfLsListe=()=>LEG_WS.kat==="ls"&&!LEG_WS.such.trim();
function kfHerstSetzen(L,h){ LEG_WS.hw=false; LEG_WS.hq=""; if(h&&!KF_HERST.some(([x])=>x===h)&&!kfHerstKurz(LEG_WS.kat).some(([x])=>x===h)) kfHerstPlusSetzen([h,...kfHerstPlus().filter(x=>x!==h)]);
  const q=LEG_WS.such.trim(), da=!h||(q?kfSuchKat(q,h):kfKatListe(kfKatRe(LEG_WS.kat),h,new Set())).length>0;
  if(!da){ LEG_WS.such=""; LEG_WS.kat="st"; LEG_WS.art=""; LEG_WS.herst=h; LEG_WS.lsW=null; }   /* hat hier nichts: alle Geräte dieses Herstellers zeigen */
  else if(kfLsListe()){ if(KF_SER[h]){ const l=kfLs(L); LEG_WS.lsW=null; if(l.h!==h){ l.h=h; l.ser=KF_SER[h][0][0]; } } else LEG_WS.lsW=h; } else LEG_WS.herst=h;
  render(); kfOben(); }
function kfHerstHtml(){ const q=LEG_WS.such.trim(), hier=kfHerstZahl(q?kfSuchKat(q,""):kfKatListe(kfKatRe(LEG_WS.kat),"",new Set())), alle=kfHerstZahl(GK_INDEX.concat(kfOhneBild()).filter(a=>!a.isExampleAssembly)), f=LEG_WS.hq.trim().toLowerCase();
  const akt=kfLsListe()?(LEG_WS.lsW!=null?LEG_WS.lsW:null):LEG_WS.herst, N=[...alle.keys()].filter(h=>!f||h.toLowerCase().includes(f)).sort((a,b)=>a.localeCompare(b,"de"));
  const z=(h,n)=>`<button type="button" class="kf-hz2" data-act="kfHerst" data-v="${esc(h)}" aria-pressed="${h===akt}"><b>${esc(h)}</b><small>${n}</small></button>`;
  const A=N.filter(h=>hier.has(h)), B=N.filter(h=>!hier.has(h)), was=q?`Treffer für „${esc(q)}“`:LEG_WS.kat==="kl"?(KF_KLA.find(x=>x[0]===LEG_WS.klA)||KF_KLA[0])[1]:LEG_WS.kat==="st"||LEG_WS.kat==="knx"?esc(kfArt()[1]):esc((KF_KAT.find(x=>x[0]===LEG_WS.kat)||[])[1]||"");
  return `<div class="aw-such kf-such"><span class="aw-lupe">${icon("search")}</span><input type="search" data-kf="hsuch" placeholder="Hersteller suchen" value="${esc(LEG_WS.hq)}" autocomplete="off"></div>
    ${A.length?`<div class="lbl leg-ws-lbl">${was}</div><div class="kf-hl">${A.map(h=>z(h,hier.get(h))).join("")}</div>`:""}${B.length?`<div class="lbl leg-ws-lbl">Andere Hersteller · alle Geräte</div><div class="kf-hl">${B.map(h=>z(h,alle.get(h))).join("")}</div>`:""}${A.length+B.length?"":`<p class="meta kf-hint">Kein Hersteller mit diesem Namen im Katalog.</p>`}`; }
/* Suche im Katalog; „Uhr“, „Schütz“ … findet auch Geräte, die nur eine Typnummer haben (z. B. Theben SELEKTA) */
function kfSuchKat(q,herst){ const A0=gkAwListe(q,herst,""), W=gkSuch(q).split(/\s+/).filter(Boolean), R=String(q).toLowerCase().split(/\s+/).filter(Boolean),
    nt=a=>[a.manufacturer,a.model,a.article,a.series,kfKatWort(a),(a.params||{}).productName].join(" "), rang=a=>{ const t=nt(a), r=t.toLowerCase(); if(R.every(w=>r.includes(w))) return 0; const g=gkSuch(t); return W.every(w=>g.includes(w))?1:2; };
  const A=A0.map((a,i)=>[a,rang(a),i]).sort((x,y)=>x[1]-y[1]||x[2]-y[2]).map(x=>x[0]), S=new Set(A), v=q.toLowerCase(), art=v.length<3?null:KF_ART.find(([k,t])=>k&&(KF_MATART[k].test(v)||t.toLowerCase().startsWith(v)));
  if(art&&/^[a-zäöüß -]+$/.test(v)) kfKatListe(art[2],herst,new Set()).forEach(a=>{ if(!S.has(a)){ S.add(a); A.push(a); } });
  kfOhneBild().forEach(a=>{ if(!S.has(a)&&(!herst||a.manufacturer===herst)&&!a.pd.aus&&suPasst(q,a.pd.such)) A.push(a); }); return A; }
/* Katalogliste nach Hersteller gegliedert: bei „Alle“ je Hersteller die ersten sechs und ein Knopf für den Rest, damit niemand untergeht */
function kfEins(K){ const S=new Set(); return K.filter(a=>{ const F=kfFamilie(a); if(F.length<2) return true; const k=kfFamKey(a); if(S.has(k)) return false; S.add(k); return true; }).map(a=>kfFamilie(a)[0]); }
const kfVorn=h=>{ const V=kfHerstKurz(LEG_WS.such.trim()?"":LEG_WS.kat).slice(1).map(x=>x[0]); return V.includes(h)?V.indexOf(h):9; };
function kfKatGruppen(K,L){ K=kfEins(K); if(LEG_WS.kat==="knx"){ const g=a=>(kfProd(a)||{}).knx?0:1; K=K.slice().sort((a,b)=>g(a)-g(b)); }
  if(LEG_WS.kat==="ls"&&!LEG_WS.such.trim()?LEG_WS.lsW:LEG_WS.herst) return `<div class="kf-liste">${K.map(a=>kfKatZeile(a,L)).join("")}</div>`;
  const z=new Map(); K.forEach(a=>{ if(!z.has(a.manufacturer)) z.set(a.manufacturer,[]); z.get(a.manufacturer).push(a); }); const vorn=kfVorn;
  return [...z.entries()].sort((a,b)=>vorn(a[0])-vorn(b[0])||a[0].localeCompare(b[0],"de")).map(([h,A])=>`<div class="kf-hk"><b>${esc(awHerstKurz(h))}</b><small>${A.length}</small></div><div class="kf-liste">${A.slice(0,A.length<=8?8:6).map(a=>kfKatZeile(a,L)).join("")}</div>${A.length>8?`<button type="button" class="btn-text kf-alle" data-act="kfHerst" data-v="${esc(h)}">Alle ${A.length} von ${esc(awHerstKurz(h))}</button>`:""}`).join(""); }

/* ===== Produktkatalog im Seitenbereich (Max 17.12.2026): alles aus der Produktdatenbank ist hier wählbar – Klemmen nach Art, KNX als eigener Bereich,
   Bauteile ohne Katalogbild (viele KNX-Geräte, eigene Bauteile) und eine Detailansicht mit Daten, Größen und Datenblatt ===== */
const KF_KLA=[["","Alle Klemmen"],["ptu","PTU-Klemmen"],["reihe","Reihenklemmen"],["etage","Etagenklemmen"],["haupt","Hauptleitungsabzweig"],["block","Verteilerblöcke"],["zub","Zubehör"]];
const KF_KNX=[["","Alle KNX-Geräte",a=>/^(KNX|Gebaeudeautomation|Kommunikation)/.test(a.category)||kfIstKnx(a)],["schalt","Schaltaktoren",/^KNX - Schaltaktor/],["jal","Jalousieaktoren",/^KNX - Jalousie/],["dimm","Dimmaktoren",/^KNX - Dimm/],
  ["heiz","Heizungsaktoren und Regler",/^KNX - (Heizung|Raumtemperatur)/],["bin","Binäreingänge",/^KNX - Binaer/],["dali","DALI-Gateways",/^KNX - DALI/],["sv","Spannungsversorgungen",a=>/Spannungsversorgung/.test(a.category)&&kfIstKnx(a)],
  ["sys","Koppler, Schnittstellen, Logik",/^KNX - (Koppler|Schnittstellen|Logik|Visual|Analog)/],["weit","Weitere Gebäudeautomation",/^(Gebaeudeautomation|Kommunikation)/]];
const kfIstKnx=a=>{ const p=kfProd(a); return !!(p&&(p.knx||(p.ber||[]).includes("knx"))); };
/* Bauteil zum Bild; KNX-Datenblatt-Einträge („MTN649202“) gehören zum Bild mit derselben Nummer („649202“), auch wenn die Datenbank sie einzeln führt */
let KF_KNXNR=null, KF_KNXV=-1;
function kfProd(a){ if(!a) return null; if(a.pd) return a.pd; if(typeof pdZuGk!=="function") return null; const p=pdZuGk(a); if(p&&(p.knx||p.mat)) return p;
  const v=pdVersion(); if(KF_KNXV!==v){ KF_KNXNR=new Map(); pdAlle({bereich:"verteiler"}).forEach(x=>{ if(x.knx&&x.nr){ const n=gkNorm(x.nr); KF_KNXNR.set(n,x); if(/^MTN\d/.test(n)) KF_KNXNR.set(n.slice(3),x); } }); KF_KNXV=v; }
  return (/^(KNX|Gebaeude|Versorgen)/.test(a.category)&&KF_KNXNR.get(gkNorm(a.article||a.model)))||p; }
const KF_KLC=new Map();
function kfKlArt(a){ if(KF_KLC.has(a.id)) return KF_KLC.get(a.id); const m=a.model||"", h=a.manufacturer, p=(a.params||{}).poles||""; let r="";
  if(a.pd) r=/^Zubehoer - Reihenklemmen$/.test(a.category)?/platte|brück|winkel|schiene/i.test(a.pd.name)?"zub":/etage/i.test(a.pd.name)?"etage":"reihe":"";
  else if(!/^(Verdrahten|Zubehoer|Sonstige)/.test(a.category)) r="";
  else if(/ 14-S/.test(m)) r="ptu"; else if(/^HLAK/.test(m)) r="haupt";
  else if(/Reihenklemmen$/.test(a.category)||/^(KE6|KH45|14A9EE)/.test(m)) r="block";
  else if(/^(Zubehoer - Dist|Sonstige)/.test(a.category)||h==="WAGO"&&/^(2002-(1292|1692|2292)|243-|249-|821-|709-|2009-)/.test(m)||h==="contaclip"&&/^(AP|TW) /.test(m)||/^(AB-|CLIPFIX|D-PT|KWB|TN0|AEB|AEP|IE-)/.test(m)) r="zub";
  else if(/etagen/i.test(a.category)||/^(2P|3P|4P|1P\+N)$/.test(p)) r="etage"; else r="reihe";
  KF_KLC.set(a.id,r); return r; }
/* WAGO-Artikelnummer sagt den Nennquerschnitt (2004 = 4 mm² …) – im Bilderindex steht er bei einigen falsch */
const kfQuer=a=>{ const m=a.manufacturer==="WAGO"&&/^(20\d\d|2202)-/.exec(a.model||""), q=m&&{2000:"1",2002:"2.5",2003:"2.5",2004:"4",2006:"6",2010:"10",2016:"16",2202:"2.5"}[m[1]]; return q||(a.params||{}).crossSection||""; };
const KF_FARBE={Gray:"Grau",Blue:"Blau",PE:"Grün-Gelb",Green:"Grün",Beige:"Beige",Orange:"Orange",Red:"Rot",Black:"Schwarz",Yellow:"Gelb",White:"Weiß",Brown:"Braun"};
const kfFarbe=a=>{ const c=(a.params||{}).terminalColor||""; return KF_FARBE[c]||c.split("-").map(x=>KF_FARBE[x]||x).join("/"); };
const kfMm=n=>gkZahl(Math.round(n*100)/100)+" mm";
/* Ein Klemmentyp in mehreren Breiten (1, 2, 3, 5, 10 Stück) = eine Zeile; die Größe wählt man in der Detailansicht */
const kfBasis=m=>String(m||"").replace(/ · (Einzelklemme|\d+ Klemmen|Schraube (oben|unten))$/,"");
const kfFamKey=a=>kfKlArt(a)?`${a.manufacturer}|${a.category}|${kfBasis(a.model)}`:a.id;
let KF_FAM=null;
function kfFamilie(a){ if(a.pd) return [a]; if(!KF_FAM){ KF_FAM=new Map(); GK_INDEX.forEach(x=>{ if(x.isExampleAssembly||!kfKlArt(x)) return; const k=kfFamKey(x); if(!KF_FAM.has(k)) KF_FAM.set(k,[]); KF_FAM.get(k).push(x); }); KF_FAM.forEach(A=>A.sort((x,y)=>x.dimension.width-y.dimension.width)); }
  return kfKlArt(a)&&KF_FAM.get(kfFamKey(a))||[a]; }
function kfStueck(a){ const A=kfFamilie(a); if(A.length<2||/block|ptu|zub/.test(kfKlArt(a))) return 1; const n=+(a.params||{}).terminalCount; if(n) return n;
  const w=A[0].dimension.width, r=a.dimension.width/w; if(Math.abs(r-Math.round(r))<.08*Math.max(1,r/4)) return Math.round(r); const p=A[1].dimension.width-w; return Math.round((a.dimension.width-w)/p)+1; }
const kfGroesse=a=>{ const A=kfFamilie(a); if(A.length<2) return ""; if(kfKlArt(a)==="ptu") return (a.model.match(/Schraube \w+/)||[""])[0]; const st=A.map(kfStueck); return new Set(st).size===A.length&&st[A.length-1]>1?`${kfStueck(a)}×`:kfMm(a.dimension.width); };
const kfDeutsch=t=>gkDe(t).replace(/Gruen/g,"Grün").replace(/gruene/g,"grüne").replace(/Distanzstueck/g,"Distanzstück").replace("(end & intermediate)","· Abschluss- und Zwischenplatte").replace(/\(?end bracket\)?/i,"· Endwinkel").replace(/\(End plate\)/i,"· Abschlussplatte").replace(/ fuse$/," · Sicherungsklemme");
const kfTeile=a=>kfDeutsch(kfBasis(a.model)).split(" · ").map(s=>s.trim()).filter(Boolean);
/* KNX-Geräte heißen nach ihrer Funktion („Schaltaktor 8-fach“), alles andere nach dem Typ */
const kfName=a=>{ const p=kfProd(a); if(a.pd&&kfKlArt(a)) return (p.name.replace(/^WAGO /,"")||p.nr); if(p&&p.eigen&&p.eigen.name) return p.eigen.name; if(a.pd) return p.name; if(p&&p.knx&&p.name) return p.name; const T=kfTeile(a); return kfKlArt(a)==="haupt"?T.slice(0,2).join(" · "):T[0]||a.model; };
const kfNummer=a=>{ const p=kfProd(a), n=p&&p.nr||a.article||""; return n&&gkNorm(n)!==gkNorm(kfName(a))?n:""; };
function kfFakten(a){ const k=kfKlArt(a), p=kfProd(a), x=a.params||{}; if(k){ const T=kfTeile(a).slice(k==="haupt"?2:1);
    return k==="zub"?T:k==="block"||k==="haupt"?[...T,x.poles&&kfPol(x.poles),x.connections&&`${x.connections} Anschlüsse`]:[...T.filter(t=>!/mm²/.test(t)),kfQuer(a)&&`${String(kfQuer(a)).replace(".",",")} mm²`,kfFarbe(a),/^[234]P$/.test(x.poles||"")&&!/etagen/i.test(a.category)&&x.poles[0]+" Etagen"]; }
  if(p&&typeof pdFacW==="function"){ const g=s=>{ const f=PD_FAC.find(f=>f[0]===s); return pdFacW(f,p).map(v=>pdFacT(f,v)).join(", "); }, c=p.knx?"":g("char"), i=p.knx?"":g("in");   /* bei KNX stammt „K 8 A“ aus „REG-K 8“ im Namen */ return [g("pol"),c&&i?c+i.replace(" A",""):i||c,g("idn"),g("fityp"),g("icn"),g("spd")&&`Ableiter ${g("spd")}`,g("kontakte"),g("messung"),p.kan&&!/fach/i.test(p.name)&&`${p.kan} ${+p.kan===1?"Kanal":"Kanäle"}`]; }
  return []; }
const kfPol=v=>/^\dP$/.test(v)?v[0]+"-polig":v;
const kfBreite=(a,L)=>!a.dimension.width?"Breite ?":a.dimension.width<13?kfMm(a.dimension.width):gkTeText(a.dimension.width,L);
/* Bauteile der Produktdatenbank ohne eigenes Katalogbild, in derselben Form wie Katalog-Einträge */
let KF_PD=null, KF_PDV=-1, KF_FIRMA=new Map();
const kfFirmaP=a=>{ kfOhneBild(); return a.pd?null:KF_FIRMA.get(gkNorm(a.article))||KF_FIRMA.get(gkNorm(kfBasis(a.model).split(" · ")[0]))||null; };
function kfOhneBild(){ if(typeof pdAlle!=="function") return []; const v=pdVersion(); if(KF_PD&&KF_PDV===v) return KF_PD;
  const da=new Set(awGeraete().map(m=>gkNorm(matHnr(m.herstellerNr)))), mit=new Set(GK_INDEX.flatMap(a=>[(pdZuGk(a)||{}).id,(kfProd(a)||{}).id])), um=t=>String(t||"").replace(/ß/g,"ss").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/Ä/g,"Ae").replace(/Ö/g,"Oe").replace(/Ü/g,"Ue");
  /* Reihenklemmen aus unserer Materialliste: gibt es die Nummer im Gerätekatalog, gehört sie zu diesem Bild (kfFirmaP), sonst eigener Eintrag */
  const gkNr=new Set(GK_INDEX.flatMap(a=>kfKlArt(a)?[gkNorm(a.article),gkNorm(kfBasis(a.model).split(" · ")[0])]:[])); KF_FIRMA=new Map();
  const kl=pdAlle({bereich:"material"}).filter(p=>{ if(p.kat!=="Reihenklemmen"||(p.ber||[]).includes("verteiler")) return false; const n=gkNorm(p.nr); if(n) KF_FIRMA.set(n,p); return !n||!gkNr.has(n); });
  KF_PD=pdAlle({bereich:"verteiler"}).concat(kl).filter(p=>!mit.has(p.id)&&!(p.nr&&da.has(gkNorm(p.nr)))).map(p=>{ const te=+p.te||+((/(\d+(?:[.,]\d)?) ?TE/.exec(p.name+" "+((p.knx||{}).info||""))||[])[1]||"").replace(",",".")||0;
    return {id:"pd:"+p.id,pd:p,manufacturer:p.h==="Schneider"?"Schneider Electric":p.h||(/^\d{3,4}-\d{3,4}$/.test(p.nr||"")?"WAGO":"Ohne Hersteller"),model:p.nr||p.name,article:p.nr||null,category:kl.includes(p)?"Zubehoer - Reihenklemmen":`${p.knx||(p.ber||[]).includes("knx")?"KNX":um((p.gr||{}).v||"Sonstige")} - ${um(p.kat)}`,dimension:{width:te*18,height:90},params:{},type:""}; });
  KF_PDV=v; return KF_PD; }
const kfAssetVon=id=>id.startsWith("pd:")?kfOhneBild().find(a=>a.id===id)||null:GK_MAP.get(id)||null;
const kfKatBild=a=>a.pd?`<span class="pd-bild kf-pb">${pdBild(a.pd,true)}</span>`:kfImg(a);
const kfHerstKurz=k=>k==="knx"?[["","Alle"],["MDT","MDT"],["Schneider Electric","Schneider"],["Merten","Merten"]]:k==="kl"?[["","Alle"],["WAGO","WAGO"],["Phoenix Contact","Phoenix"],["Hager","Hager"]]:KF_HERST;
/* ---- Detailansicht eines Produkts ---- */
function kfDetAsset(q){ if(q.startsWith("k:")) return kfAssetVon(q.slice(2)); if(q.startsWith("kl:")){ const [,f,o]=q.split(":"); return GK_INDEX.find(a=>a.manufacturer==="Pollmann"&&a.model===(o?GK_KL[f].replace("unten","oben"):GK_KL[f]))||null; }
  if(q.startsWith("m:")){ const hit=kfAsset(q.slice(2)); return hit||null; } return null; }
function kfDetail(L){ const q=LEG_WS.pd, a=kfDetAsset(q), m=q.startsWith("m:")?awGeraete().find(x=>matHnr(x.herstellerNr)===q.slice(2)):null; if(!a&&!m){ LEG_WS.pd=null; return kfEin(L); }
  const ptu=q.startsWith("kl:"), fam=a&&!m?kfFamilie(a):[], basis=fam[0]||a, p=m&&typeof pdAlle==="function"&&pdAlle({mitAus:true}).find(p=>p.nr&&gkNorm(p.nr)===gkNorm(m.herstellerNr))||kfProd(a)||kfProd(basis);
  const name=ptu?`${KL_NAME} ${KF_KLE.find(x=>x[0]===q.split(":")[1])[1]}`:m?kfMatName(m):kfName(a), herst=awHerstKurz(m?m.hersteller:a.manufacturer), nr=m?m.herstellerNr:ptu?kfBasis(a.model):kfNummer(a)||(/^[\dA-Z][\d.\-/A-Z ]{4,}$/.test(kfTeile(a)[0]||"")?kfTeile(a)[0]:"");
  const te=m?`${gkZahl(+matTech(m).te||1)} TE`:kfBreite(a,L), ohneB=a&&!m&&!a.dimension.width, n=LEG_WS.anz||1, kl=a&&!m&&kfKlArt(a);
  const E=[], plus=(l,v)=>{ if(v&&!E.some(x=>x[0]===l)) E.push([l,v]); }; plus("Hersteller",herst); plus("Artikelnummer",nr); if(a&&kl&&kl!=="zub"&&kfQuer(a)&&kl!=="block"&&kl!=="haupt"){ if(!ptu) plus("Querschnitt",String(kfQuer(a)).replace(".",",")+" mm²"); if(!ptu) plus("Farbe",kfFarbe(a)); }
  if(ptu) plus("Anschlüsse","14 × Steck, 1 × Schraube");
  if(p&&!ptu) pdEigenschaften(p).forEach(([l,v])=>{ if(l!=="Breite"&&!(p.knx&&/^(Charakteristik|Nennstrom|Polzahl)$/.test(l))&&!(kl&&(kl==="zub"||kl==="block"||kl==="haupt")&&/Querschnitt|Farbe/.test(l))&&!(kl==="zub"&&l==="Polzahl")) plus(l,v); });
  if(a&&(a.params||{}).connections) plus("Anschlüsse",a.params.connections); if(a&&(a.params||{}).potential) plus("Belegung",a.params.potential); if(a&&(a.params||{}).voltage) plus("Spannung",a.params.voltage+" V");
  plus("Breite",a&&!m&&a.dimension.width?`${kfMm(a.dimension.width)}${a.dimension.width>=13?` · ${te}`:""}`:ohneB?"":te); (p&&p.nrn||[]).forEach(x=>plus(x.bei,x.nr)); { const f=a&&!m&&kl?kfFirmaP(a):null; if(f) (f.nrn||[]).forEach(x=>plus(x.bei,x.nr)); }
  if(ptu&&typeof pdAlle==="function"){ const f=/:(n|pe)/.test(q)&&pdAlle({bereich:"material"}).find(x=>/klemme ptu/i.test(x.name)); if(f) plus("Unsere Materialliste",[f.name,...(f.nrn||[]).map(x=>`${x.bei} ${x.nr}`)].join(" · ")); } if(p&&p.knx&&p.knx.info) plus("Angaben",p.knx.info);
  const K=p&&typeof pdLinks==="function"?pdLinks(p):null, lk=(h,ic,t)=>h?`<a class="btn-tonal kf-lk" href="${esc(h)}" target="_blank" rel="noopener">${icon(ic)}${t}</a>`:"";
  const V=p&&!m&&!ptu&&a&&!kl?pdVerwandte(p).varianten.map(x=>{ const g=x.gk&&!x.gkSerie&&GK_MAP.get(x.gk)||kfOhneBild().find(y=>y.pd===x); return g; }).filter(g=>g&&g!==a).slice(0,8):[];
  return `<div class="kf-dbild">${a?(a.pd?`<span class="pd-bild kf-pb">${pdBild(a.pd)}</span>`:`<button type="button" data-act="kfDBild" title="Bild groß ansehen">${kfImg(a)}</button>`):`<span class="kf-ohne">${icon("tag")}</span>`}</div>
    <div class="kf-dt"><b>${esc(name)}</b><small>${esc([herst,nr&&gkNorm(nr)!==gkNorm(name)?nr:"",...(a&&!m&&!ptu?kfFakten(a):[])].filter(Boolean).join(" · "))}</small></div>
    ${fam.length>1?`<div class="lbl leg-ws-lbl">${kl==="ptu"?"Ausführung":/×$/.test(kfGroesse(a))?"Klemmen nebeneinander":"Breite"}</div><div class="kf-chips">${fam.map(x=>`<button type="button" data-act="kfDVar" data-v="${esc(ptu?`kl:${q.split(":")[1]}${/oben/.test(x.model)?":o":""}`:"k:"+x.id)}" aria-pressed="${x===a}">${esc(kfGroesse(x))}</button>`).join("")}</div>`:""}
    ${ohneB?`<div class="lbl leg-ws-lbl">Breite – steht nicht im Katalog</div><div class="kf-chips">${(kl?[2,5.2,6.2,7.5,10,12]:[1,2,3,4,6,8,12]).map(x=>{ const t=kl?x/18:x; return `<button type="button" data-act="kfDTe" data-v="${t}" aria-pressed="${LEG_WS.pdTe===t}">${kl?kfMm(x):x+" TE"}</button>`; }).join("")}</div>`:""}
    ${ptu?kfRandWahl():""}
    <div class="kf-anz">${LEG_WS.ersetz?"":`<div class="kf-st"><button type="button" data-act="kfAnz" data-v="-1" title="Weniger">${icon("remove")}</button><b>${n}</b><button type="button" data-act="kfAnz" data-v="1" title="Mehr">${icon("add")}</button></div>`}<button type="button" class="btn-filled kf-go" data-act="kfAdd" data-q="${esc(q)}"${ohneB&&!LEG_WS.pdTe?" disabled":""}>${LEG_WS.ersetz?"Damit ersetzen":n>1?`${n} × einsetzen`:"Einsetzen"}</button></div>
    <div class="lbl leg-ws-lbl">Technische Daten</div><div class="kf-dd pd-tech">${E.map(([l,v])=>`<div class="iz"><span>${esc(l)}</span><b>${esc(String(v))}</b></div>`).join("")}</div>
    ${K?`<div class="kf-lks">${lk(K.ds||K.dsSuche,"doc",K.ds?"Datenblatt":"Datenblatt suchen")}${lk(K.herst,"globe","Hersteller")}</div>`:""}
    ${V.length?`<div class="lbl leg-ws-lbl">Gleiche Baureihe</div><div class="kf-liste">${V.map(x=>kfKatZeile(x,L)).join("")}</div>`:""}`; }
/* Filter für Klemmen: Querschnitt und Farbe, nur was in der Auswahl vorkommt */
function kfKlFilterWerte(k){ const A=kfKatListe(kfKatRe("kl"),LEG_WS.herst,new Set()), z=new Set(A.map(k==="q"?kfQuer:kfFarbe).filter(Boolean)); return [...z].sort(k==="q"?(a,b)=>+a-+b:(a,b)=>a.localeCompare(b,"de")); }
const kfFirma=a=>{ const p=kfProd(a)||{}; return !!(p.firma||(p.mat||{}).firma||kfFirmaP(a)); };
function kfKlHtml(L){ const A=LEG_WS.klA, H=LEG_WS.herst, leer=kfZeile("res",`<span class="kf-ohne kf-leer"></span>`,"Leerplatz","unbestückt, ohne Gerät","1 TE");
  if(A==="ptu") return kfAnzHtml()+kfRandWahl()+`<div class="kf-liste">${kfKlZeilen()}${leer}</div>`;
  const alle=kfKatListe(kfKatRe("kl"),H,new Set()), ohne=!A||A==="reihe"||A==="etage", K=ohne?alle.filter(a=>(!LEG_WS.klQ||kfQuer(a)===LEG_WS.klQ)&&(!LEG_WS.klF||kfFarbe(a)===LEG_WS.klF)):alle, flt=LEG_WS.klQ||LEG_WS.klF;
  const kopf=kfHerstChips(L)+(ohne&&A?`<div class="kf-zw">${[["q","Querschnitt",LEG_WS.klQ?LEG_WS.klQ.replace(".",",")+" mm²":"Alle"],["f","Farbe",LEG_WS.klF||"Alle"]].map(([k,l,w])=>`<button type="button" class="leg-wf leg-wp" data-act="kfKlF" data-v="${k}"><small>${l}</small><b>${esc(w)}</b></button>`).join("")}</div>`:"")+kfAnzHtml();
  if(!A){ /* Überblick: PTU-Klemmen zuerst, darunter jede Art mit ihren ersten Produkten */
    const ptu=H?"":kfRandWahl(true)+`<div class="kf-liste">${kfKlZeilen()}${leer}</div>`;
    return kopf+ptu+KF_KLA.slice(2).map(([v,t])=>{ const F=kfEins(K.filter(a=>kfKlArt(a)===v)); if(!F.length) return ""; F.sort((a,b)=>(kfFirma(b)?1:0)-(kfFirma(a)?1:0)||kfVorn(a.manufacturer)-kfVorn(b.manufacturer)); return `<div class="kf-hk"><b>${t}</b><small>${F.length}</small></div><div class="kf-liste">${F.slice(0,4).map(a=>kfKatZeile(a,L)).join("")}</div>${F.length>4?`<button type="button" class="btn-text kf-alle" data-act="kfKlArt" data-v="${v}">Alle ${F.length} ${t}</button>`:""}`; }).join(""); }
  const U=K.filter(kfFirma);
  return kopf+(U.length&&!H?`<div class="lbl leg-ws-lbl">Unsere Materialliste</div><div class="kf-liste">${kfEins(U).map(a=>kfKatZeile(a,L)).join("")}</div>`:"")+(K.length?kfKatGruppen(K,L):`<p class="meta kf-hint">Dazu steht nichts im Katalog.${flt?" Filter ändern oder oben suchen.":""}</p>`); }
/* Unter „Weitere“ gewählte Hersteller bleiben als eigener Knopf neben Alle · Hager · Schneider, mit × wieder weg (Max 18.12.2026) */
const kfHerstPlus=()=>{ try{ return Array.isArray(META.kfHerstPlus)?META.kfHerstPlus:[]; }catch(e){ return []; } };
function kfHerstPlusSetzen(A){ try{ META.kfHerstPlus=A.slice(0,4); metaSave(); }catch(e){} }
const kfHerstAkt=L=>{ const q=LEG_WS.such.trim(); return LEG_WS.kat==="ls"&&!q?(LEG_WS.lsW!=null?LEG_WS.lsW:kfLs(L).h):LEG_WS.herst; };
function kfHerstChips(L){ const k=LEG_WS.kat, q=LEG_WS.such.trim(), H=q?KF_HERST:kfHerstKurz(k), akt=kfHerstAkt(L), P=kfHerstPlus().filter(h=>!H.some(([v])=>v===h));
  if(akt&&!H.some(([v])=>v===akt)&&!P.includes(akt)) P.unshift(akt);
  return `<div class="kf-chips kf-h">${H.map(([v,t])=>`<button type="button" data-act="kfHerst" data-v="${esc(v)}" aria-pressed="${akt===v}">${esc(t)}</button>`).join("")}${P.map(h=>`<button type="button" class="kf-hp" data-act="kfHerst" data-v="${esc(h)}" aria-pressed="${akt===h}">${esc(awHerstKurz(h))}<span class="kf-hx" data-act="kfHerstWeg" data-v="${esc(h)}" title="Entfernen" aria-label="${esc(awHerstKurz(h))} entfernen">${icon("close")}</span></button>`).join("")}<button type="button" class="kf-wt" data-act="kfWeitere" aria-expanded="${LEG_WS.hw}">Weitere${icon("chev")}</button></div>`; }

/* ---- Vorlagen ---- */
/* Vorlagen (Max 18.12.2026: mehr, auch Einspeisung) – [Name, Beschreibung, Teile, Skizze, Gruppe]. Katalogbilder über gk (Hager SBN, LD046, SPN, Pollmann HLAK). */
const KF_VG={hlak:"asset_36b6901eab6a8c6f",neozed:"asset_8ad36dd40512446f",haupt:"asset_c636a811ee22075f",uess:"asset_52a300aedf34346f"};
function kfGkTeil(id,L,bez,kb){ const a=typeof GK_MAP!=="undefined"&&GK_MAP.get(id); const w=a?a.dimension.width:18; const T=a?gkTechnik(a):{art:"ge",schutz:"",pole:1};
  return {art:"ge",bez,schutz:T.schutz||"",pole:T.pole||1,te:Math.abs(w/17.5-Math.round(w/17.5))<.08?Math.max(1,Math.round(w/17.5)):Math.round(w/17.5*100)/100,...(a?{gk:a.id}:{}),...(kb?{kb}:{})}; }
function kfFestVorlagen(L){ const s=kfLs(L), lsT=(amp,pol)=>({art:"sk",bez:"?",schutz:`B${amp}`,pole:pol,te:pol,mat:kfLsMat({...s,ch:"B",amp,pol})});
  const {rcd}=typeof awReiheGeraete==="function"?awReiheGeraete(L):{}, r=rcd?kfMatTeil(rcd):{art:"rcd",bez:"Fehlerstromschutzschalter",schutz:"40 A / 30 mA Typ A",pole:1,te:4};
  const kl=f=>({art:"kl",farbe:f,bez:f==="pe"?"PE 14-S":"N 14-S",schutz:"",pole:1,te:1});
  const hlak=kfGkTeil(KF_VG.hlak,L,"Pollmann HLAK 25 1/4 5-polig","X"), neo=kfGkTeil(KF_VG.neozed,L,"NEOZED D02 3-polig 63 A","F"), haupt=kfGkTeil(KF_VG.haupt,L,"Hauptschalter 3-polig","Q"), uess=kfGkTeil(KF_VG.uess,L,"Überspannungsschutz Typ 2","F");
  return [["5er-Block + NEOZED","Pollmann HLAK 25 1/4 · NEOZED D02 3-polig",[hlak,neo],[],"Einspeisung"],
    ["Hauptschalter + 5er-Block","Hauptschalter 3-polig · Pollmann HLAK 25 1/4",[haupt,hlak],[],"Einspeisung"],
    ["Hauptschalter + Überspannungsschutz","Hauptschalter 3-polig · ÜSS Typ 2",[haupt,uess],[],"Einspeisung"],
    ["NEOZED + Überspannungsschutz","NEOZED D02 3-polig · ÜSS Typ 2",[neo,uess],[],"Einspeisung"],
    ["RCD + 6 × B16 + PTU N/PE",`RCD ${r.schutz||""} · 6 × LS B16 · N 14-S · PE 14-S`,[r,...kfMal(lsT(16,1),6),kl("n"),kl("pe")],[["rcd"],["ls",6],["kl","n"],["kl","pe"]],"Stromkreise"],
    ["RCD + 8 × B16",`RCD ${r.schutz||""} · 8 × LS B16`,[r,...kfMal(lsT(16,1),8)],[["rcd"],["ls",8]],"Stromkreise"],
    ["RCD + Herd + 4 × B16",`RCD ${r.schutz||""} · LS B16 3-polig · 4 × LS B16`,[r,lsT(16,3),...kfMal(lsT(16,1),4)],[],"Stromkreise"],
    ["6 × B16 + PTU N/PE","ohne RCD",[...kfMal(lsT(16,1),6),kl("n"),kl("pe")],[["ls",6],["kl","n"],["kl","pe"]],"Stromkreise"],
    ["Herd","LS B16 3-polig",[lsT(16,3)],[["ls",3]],"Stromkreise"],
    ["PTU-Klemmen N + PE","Pollmann N 14-S + PE 14-S",[kl("n"),kl("pe")],[["kl","n"],["kl","pe"]],"Klemmen"]]; }
/* Vorschau einer Vorlage mit denselben Gerätebildern wie in der Zeichnung, auf einer Hutschiene (Max 18.12.2026: „echter“) */
function kfVorlBild(teile,L){ try{ const P=LEG_P, K=P/LEG_MM_TE, GH=LEG_H(1); const E=teile.map((t,i)=>({...gkClone(t),id:"vb"+i}));
  let x=0; const G=E.map(e=>{ const mm=legMm(e,L), g=legGeraetBild(e,x,mm/LEG_MM_TE,0,P); x+=mm*K; return g; }).join("");
  const ext=gkExtents({g:E.map(e=>[e])},L,GH), top=Math.min(0,ext.top)-6, bot=Math.max(GH,ext.bottom)+6, SH=35*K, sy=GH/2-SH/2;
  return `<svg viewBox="${-8*K} ${top.toFixed(1)} ${(x+16*K).toFixed(1)} ${(bot-top).toFixed(1)}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect x="${-8*K}" y="${sy}" width="${x+16*K}" height="${SH}" fill="#E4E7EA" stroke="#9AA0A6" stroke-width="2"/>${G}</svg>`; }catch(e){ return ""; } }
const kfEigene=()=>(typeof META!=="undefined"&&Array.isArray(META.kfVorlagen))?META.kfVorlagen:[];
function kfVorlageTeile(E){ return E.filter(e=>e.art!=="gr").map(e=>{ const t=gkClone(e); delete t.id; delete t.kz; delete t.umbruch; delete t.klemmenProjekt; if(t.art==="sk") t.bez="?"; return t; }); }
function kfVorlageSkizze(teile){ return teile.map(t=>t.art==="rcd"?["rcd"]:t.art==="kl"?["kl",t.farbe||"n"]:["ls",1]); }
function kfVorlageDlg(teile,vorschlag){ if(!teile.length) return; LEG_WS._vorl=teile;
  dialog("Als Vorlage speichern",`<label class="field"><span>Name</span><input id="f_kfVName" value="${esc(vorschlag||"")}" placeholder="z. B. Bad Standard" autocomplete="off"></label><p class="meta" style="margin:10px 4px 0">${teile.length} ${teile.length===1?"Gerät":"Geräte"} · liegt auf diesem Gerät unter „Einsetzen › Vorlagen“.</p>`,
    `<button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-text" data-act="kfVorlOk">Speichern</button>`); }

/* ---- Höhe der Arbeitsfläche: bis zum unteren Fensterrand, beide Spalten scrollen für sich ---- */
function kfHoehe(){ const w=document.querySelector(".leg-ws"); if(!w) return; const top=w.getBoundingClientRect().top+window.scrollY, h=Math.max(480,Math.floor(window.innerHeight-top-16));
  if(w.style.getPropertyValue("--ws-h")!==h+"px") w.style.setProperty("--ws-h",h+"px"); }
window.addEventListener("resize",kfHoehe);
if(typeof ResizeObserver==="function") new ResizeObserver(()=>kfHoehe()).observe(document.body);
/* ---- Panel ---- */
function kfPanel(L){ setTimeout(kfHoehe,0); const E=legE(L), zu=L.fertig; LEG_WS.ids=(LEG_WS.ids||[]).filter(id=>E.some(e=>e.id===id)); if(LEG_WS.id&&!E.some(e=>e.id===LEG_WS.id)) LEG_WS.id=null;
  if(LEG_WS.marke&&LEG_WS.marke.nach>=E.length) LEG_WS.marke=null;
  const A=kfAuswahl(L); let m=LEG_WS.tab; if(m==="sel"&&!A.length) m="ein"; if(m!=="ueb"&&m!=="sel") m="ein"; if(zu&&m==="ein") m=A.length?"sel":"ueb";
  if(LEG_WS.ersetz&&!A.length) LEG_WS.ersetz=null; if(LEG_WS.zu) return "";
  if(LEG_WS.rz&&(zu||!E.some(e=>e.id===LEG_WS.rz&&e.art==="rcd"))) LEG_WS.rz=null;
  if(LEG_WS.rz){ const r=E.find(e=>e.id===LEG_WS.rz), kn=(act,t,ic)=>`<button type="button" class="vp-zu" data-act="${act}" title="${t}" aria-label="${t}">${icon(ic)}</button>`;
    return `<aside class="vp leg-ws-r${document.querySelector(".vp")?"":" ein"}" role="dialog" aria-label="Zuordnen"><div class="vp-griff" title="Breite ändern"></div>
      <div class="vp-kopf">${kn("kfRzEnde","Zurück zum RCD","back")}<div class="vp-t"><b>${esc(legKzA(r.kz)||"RCD")} zuordnen</b></div>${kn("kfZu","Schließen","close")}</div>
      <div class="vp-in leg-ws-in">${legRzPanel(L)}</div><div class="leg-ws-fuss"><button type="button" data-act="kfRzEnde"><span>Fertig</span></button></div></aside>`; }
  const titel=m==="ein"&&LEG_WS.hw?"Hersteller wählen":m==="ein"&&LEG_WS.pd?"Produkt":m==="ein"?(LEG_WS.ersetz?"Ersetzen":"Einsetzen"):m==="ueb"?"Übersicht":A.length>1?`${A.length} ausgewählt`:"Bearbeiten";
  /* Seitenbereich 1:1 wie bei Aufträgen (.vp aus felder.css, Breite ziehbar über vp.js) */
  const kn=(act,t,ic)=>`<button type="button" class="vp-zu" data-act="${act}" title="${t}" aria-label="${t}">${icon(ic)}</button>`;
  return `<aside class="vp leg-ws-r${document.querySelector(".vp")?"":" ein"}" role="dialog" aria-label="${titel}"><div class="vp-griff" title="Breite ändern"></div>
    <div class="vp-kopf">${LEG_WS.hw&&m==="ein"?kn("kfHwZu","Zurück","back"):LEG_WS.pd&&m==="ein"?kn("kfPdZu","Zurück zur Liste","back"):LEG_WS.ersetz?kn("kfErsAb","Zurück zum Gerät","back"):""}<div class="vp-t"><b>${titel}</b></div>${m==="sel"&&!zu?kn("kfEinAuf","Neues Gerät einsetzen","add"):""}${m!=="ueb"&&!LEG_WS.ersetz?`<button type="button" class="vp-tx" data-act="kfUeb" title="Alle Geräte dieses Verteilers">Übersicht</button>`:m==="ueb"&&!zu?kn("kfEinAuf","Neues Gerät einsetzen","add"):""}${kn("kfZu","Schließen","close")}</div>
    ${LEG_WS.multi&&m==="sel"?`<div class="kf-multi"><span><b>Mehrfachauswahl</b><small>Geräte antippen nimmt sie dazu oder raus</small></span><button type="button" class="btn-tonal" data-act="kfMultiEnde">Fertig</button></div>`:""}
    <div class="vp-in leg-ws-in">${m==="ein"?kfEin(L):m==="ueb"?legWsUeb(L):A.length>1?kfMehr(L,A):legWsSel(L)}</div>${m==="sel"?legWsFuss(L,A):m==="ein"&&!LEG_WS.hw&&!LEG_WS.pd?kfEinFuss(L):""}</aside>`; }
function kfKatSetzen(v){ LEG_WS.kat=v; if(LEG_WS.herst&&(v==="kl"||v==="knx"||v==="st")&&!kfKatListe(kfKatRe(v),LEG_WS.herst,new Set()).length) LEG_WS.herst=""; render(); kfOben(); }
function kfEin(L){ if(LEG_WS.hw) return kfHerstHtml(); if(LEG_WS.pd) return kfDetail(L); const k=LEG_WS.kat, q=LEG_WS.such.trim(), lsH=kfLs(L).h;
  const chip=(act,v,t,an)=>`<button type="button" data-act="${act}" data-v="${esc(v)}" aria-pressed="${!!an}">${esc(t)}</button>`;
  const ohneHerst=k==="vorl"||k==="kl"||k==="sonder";
  /* Aufbau (Max 18.12.2026, Variante A): Suche ganz oben, „Was“ als Auswahlzeile, Hersteller als Knöpfe Alle · Hager · Schneider · Weitere; Position und Elio unten (kfEinFuss) */
  return `${LEG_WS.ersetz?`<div class="kf-pos"><span class="kf-dot"></span><b>${esc(kfPosText(L))}</b></div>`:""}<div class="aw-such kf-such"><span class="aw-lupe">${icon("search")}</span><input id="kfSuch" type="search" data-kf="such" placeholder="Suchen: B16, RCD, EGN, Artikelnummer …" value="${esc(LEG_WS.such)}" autocomplete="off"></div>
    ${q?"":`<button type="button" class="leg-wf leg-wp kf-artw kf-was" data-act="kfKatW"><small>Was</small><b>${esc((KF_KAT.find(x=>x[0]===k)||KF_KAT[0])[1])}</b></button>`}
    ${q||!ohneHerst?kfHerstChips(L):""}
    ${!q&&(k==="st"||k==="knx"||k==="kl")?`<button type="button" class="leg-wf leg-wp kf-artw" data-act="kfArtW"><small>Art</small><b>${esc(k==="kl"?KF_KLA.find(x=>x[0]===LEG_WS.klA)[1]:kfArt()[1])}</b></button>`:""}
    ${q?kfSuche(L,q):k==="ls"?(LEG_WS.lsW&&kfKatLsAlle(LEG_WS.lsW).length?kfKatLsHtml(L,LEG_WS.lsW):LEG_WS.lsW!=null?kfListeHtml(L,"ls"):kfLsHtml(L)):k==="vorl"?kfVorlHtml(L):k==="sonder"?kfSonderHtml(L):kfListeHtml(L,k)}
    ${kfLetztHtml(L)}`; }
function kfAnzHtml(text){ if(LEG_WS.ersetz) return text?`<div class="kf-anz"><button type="button" class="btn-filled kf-go" data-act="kfLsRein">${esc(text)}</button></div>`:""; return `<div class="kf-anz"><div class="kf-st"><button type="button" data-act="kfAnz" data-v="-1" title="Weniger">${icon("remove")}</button><b>${LEG_WS.anz}</b><button type="button" data-act="kfAnz" data-v="1" title="Mehr">${icon("add")}</button></div>${text?`<button type="button" class="btn-filled kf-go" data-act="kfLsRein">${esc(text)}</button>`:`<span class="kf-anz-t">${LEG_WS.anz>1?`jedes ＋ setzt ${LEG_WS.anz}× ein`:"Anzahl je ＋"}</span>`}</div>`; }
/* Konfigurator aus dem Gerätekatalog (Max 18.12.2026): LS, RCD und FI/LS je Hersteller – angeboten wird nur, was es dort gibt.
   Reihenfolge der Auswahl wie bei Hager: Serie → … → Nennstrom; jede Stufe engt die nächste ein. */
const kfPolT=p=>{ const m=/^(\d)P(\+N)?$/.exec(p||""); return m?`${m[1]}-polig${m[2]?"+N":""}`:p; };
const KF_KONF={
  ls:{cat:"Schutz - Leitungsschutzschalter",dim:[["ser","Serie",a=>a.series],["ch","Charakteristik",a=>String(a.params.curve||"").toUpperCase(),"B"],["pol","Pole",a=>a.params.poles||"1P","1P",kfPolT],["amp","Nennstrom",a=>+a.params.amperage,16]],
    pflicht:a=>a.params.curve&&a.params.amperage,text:s=>`LS ${s.ch}${s.amp}${s.pol!=="1P"?" "+kfPolT(s.pol):""}`},
  rcd:{cat:"Schutz - Fehlerstromschutzschalter",dim:[["ser","Serie",a=>a.series],["pol","Pole",a=>a.params.poles||"2P","4P",kfPolT],["amp","Nennstrom",a=>+a.params.amperage,40],["idn","Fehlerstrom",a=>+a.params.residualCurrent,30,v=>v+" mA"],["typ","Typ",a=>String(a.params.RCDtype||"").toUpperCase(),"A",v=>v?"Typ "+v:"Typ offen"]],
    pflicht:a=>a.params.amperage&&a.params.residualCurrent,text:s=>`RCD ${s.amp} A · ${s.idn} mA`},
  rcbo:{cat:"Schutz - FI-LS",dim:[["ser","Serie",a=>a.series],["ch","Charakteristik",a=>String(a.params.curve||"").toUpperCase(),"B"],["amp","Nennstrom",a=>+a.params.amperage,16],["idn","Fehlerstrom",a=>+a.params.residualCurrent,30,v=>v+" mA"],["typ","Typ",a=>String(a.params.RCDtype||"").toUpperCase(),"A",v=>v?"Typ "+v:"Typ offen"],["pol","Pole",a=>a.params.poles||"2P","2P",kfPolT]],
    pflicht:a=>a.params.curve&&a.params.amperage&&a.params.residualCurrent,text:s=>`FI/LS ${s.ch}${s.amp} · ${s.idn} mA`}};
function kfKonfAlle(k,h){ const K=KF_KONF[k]; return K?GK_INDEX.filter(a=>a.manufacturer===h&&a.category===K.cat&&!a.isExampleAssembly&&a.params&&a.series&&K.pflicht(a)):[]; }
function kfKonfStand(k,h){ const K=KF_KONF[k], A=kfKonfAlle(k,h); if(!A.length) return null; LEG_WS.konf=LEG_WS.konf||{}; let s=LEG_WS.konf[k]; if(!s||s.h!==h) s=LEG_WS.konf[k]={h};
  let R=A; const O={};
  K.dim.forEach(([key,,f,vor])=>{ const n=v=>R.filter(a=>f(a)===v).length, V=[...new Set(R.map(f))].sort((x,y)=>key==="ser"?n(y)-n(x)||String(x).localeCompare(String(y),"de"):typeof x==="number"?x-y:String(x).localeCompare(String(y),"de"));
    if(!V.some(v=>String(v)===String(s[key]))) s[key]=V.some(v=>String(v)===String(vor))?V.find(v=>String(v)===String(vor)):V[0]; else s[key]=V.find(v=>String(v)===String(s[key]));
    O[key]=V; R=R.filter(a=>f(a)===s[key]); });
  return {s,O,a:R[0]||null}; }
function kfKonfHtml(L,k,h){ const K=KF_KONF[k], st=kfKonfStand(k,h); if(!st) return ""; const {s,O,a}=st, txt=K.text(s);
  const z=(key,v,t,an)=>`<button type="button" data-act="kfKonf" data-k="${key}" data-v="${esc(v)}" aria-pressed="${!!an}">${esc(t)}</button>`;
  const zeile=([key,lab,,,fm])=>`<div class="kf-zt">${lab}</div><div class="kf-z${key==="amp"?" kf-amp":""}">${O[key].map(v=>z(key,v,fm?fm(v):String(v),String(s[key])===String(v))).join("")}</div>`;
  return `<div class="kf-konf"><button type="button" class="kf-prev" data-act="kfKonfBild" title="${esc(a?`${awHerstKurz(h)} ${a.model}`:"")}">${kfImg(a)}</button><div>${K.dim.map(zeile).join("")}
      <div class="kf-zt kf-art">${a?`${esc(a.model)} · ${gkZahl(a.dimension.width)} mm`:"Diese Kombination gibt es nicht"}</div></div></div>
    ${a?kfAnzHtml(LEG_WS.ersetz?`Durch ${txt} ersetzen`:`${LEG_WS.anz} × ${txt} einsetzen`).replace(/data-act="kfLsRein"/g,`data-act="kfKonfRein" data-k="${k}"`):""}`; }
/* Lohnt sich nur, wenn eine Serie wirklich mehrere Ausführungen hat (sonst bleibt die Liste übersichtlicher, z. B. Hager-RCDs aus dem alten Grundbestand mit je einem Bild) */
const kfKonfLohnt=(k,h)=>{ const A=kfKonfAlle(k,h), n={}; A.forEach(a=>{ n[a.series]=(n[a.series]||0)+1; }); return Object.values(n).some(x=>x>=4); };
const kfKatLsAlle=h=>kfKonfAlle("ls",h);
const kfKatLsHtml=(L,h)=>kfKonfHtml(L,"ls",h);
function kfLsHtml(L){ const s=kfLs(L), mat=kfLsMat(s), a=kfAsset(mat), A=KF_AMP[s.h==="Hager"?"Hager":s.ser];
  const z=(act,v,t,an)=>`<button type="button" data-act="${act}" data-v="${esc(v)}" aria-pressed="${!!an}">${esc(t)}</button>`;
  return `<div class="kf-konf"><button type="button" class="kf-prev" data-act="kfLsBild" title="Bild groß ansehen">${kfImg(a)}</button><div>
      <div class="kf-zt">Serie</div><div class="kf-z">${KF_SER[s.h].map(([v,t])=>z("kfLsSer",v,t,s.ser===v)).join("")}</div>
      <div class="kf-zwei"><div><div class="kf-zt">Charakteristik</div><div class="kf-z">${["B","C"].map(c=>z("kfLsCh",c,c,s.ch===c)).join("")}</div></div>
        <div><div class="kf-zt">Pole</div><div class="kf-z">${[1,3].map(p=>z("kfLsPol",p,p+"-polig",s.pol===p)).join("")}</div></div></div>
      <div class="kf-zt">Nennstrom</div><div class="kf-z kf-amp">${A.map(n=>z("kfLsAmp",n,String(n),+s.amp===n)).join("")}</div>
      <div class="kf-zt kf-art">${esc(mat)}${a?` · ${gkZahl(a.dimension.width)} mm`:" · ohne Katalogbild"}</div></div></div>
    ${kfAnzHtml(LEG_WS.ersetz?`Durch LS ${s.ch}${s.amp}${s.pol===3?" 3-polig":""} ersetzen`:`${LEG_WS.anz} × LS ${s.ch}${s.amp}${s.pol===3?" 3-polig":""} einsetzen`)}`; }
/* PTU-Klemmen: so nennen wir sie; Pollmann N/PE/A 14-S */
const KF_KLE=[["n","N","blau · Pollmann N 14-S · 14 Steck + 1 Schraub"],["pe","PE","grün · Pollmann PE 14-S · 14 Steck + 1 Schraub"],["a","grau","z. B. für eine Phase · Pollmann A 14-S"]];
function kfKlZeilen(){ return KF_KLE.map(([f,t,s])=>{ const a=gkFuerEintrag({art:"kl",farbe:f}); return kfZeile("kl:"+f,a?kfImg(a):`<span class="kf-ohne">${icon("tag")}</span>`,`${KL_NAME} ${t}`,s,"1 TE"); }).join(""); }
const kfKlSuche=q=>/ptu|klemm|poll?mann|14-?\s?s\b|nulleiter|nullleiter|neutralleiter|schutzleiter|abzweig/i.test(q);
function kfRandWahl(kurz){ return LEG_WS.ersetz?"":`<div class="lbl leg-ws-lbl">${KL_NAME} – Platz auf der Schiene</div><div class="kf-chips">${[["l","Links daneben"],["","In der Reihe"],["r","Rechts daneben"]].map(([v,t])=>`<button type="button" data-act="kfRand" data-v="${v}" aria-pressed="${(LEG_WS.rand||"")===v}">${t}</button>`).join("")}</div>${kurz?"":`<p class="meta kf-hint" style="margin-top:0">Daneben heißt: außerhalb der 12 TE, unter der Abdeckung. Ist die Reihe voll, kommt die Klemme von selbst rechts daneben.</p>`}`; }
function kfListeHtml(L,k){ const herst=LEG_WS.herst; let h="";
  if(k==="kl") return kfKlHtml(L);
  const ls=k==="ls", art=k==="rcd"?"rcd":k==="rcbo"?"rcbo":"ge", H=ls?LEG_WS.lsW:herst, M=ls?[]:kfMatListe(art,H).filter(m=>k==="knx"?KF_MATART.knx.test(matTech(m).name||m.name||"")&&!LEG_WS.knxA:art!=="ge"||!LEG_WS.art||KF_MATART[LEG_WS.art].test(matTech(m).name||m.name||"")), da=new Set(M.map(m=>gkNorm(matHnr(m.herstellerNr))));
  const K=kfKatListe(kfKatRe(k),H,da);
  if((k==="rcd"||k==="rcbo")&&H&&kfKonfLohnt(k,H)){ h+=kfKonfHtml(L,k,H); if(M.length) h+=`<div class="lbl leg-ws-lbl">Unsere Materialliste</div><div class="kf-liste">${M.map(kfMatZeile).join("")}</div>`; return h; }   /* Max 18.12.2026: wie bei Leitungsschutz */
  h+=kfAnzHtml();
  if(M.length) h+=`<div class="lbl leg-ws-lbl">Unsere Materialliste</div><div class="kf-liste">${M.map(kfMatZeile).join("")}</div>`;
  if(K.length) h+=`<div class="lbl leg-ws-lbl">Aus dem Gerätekatalog</div>${kfKatGruppen(K,L)}`;
  if(!M.length&&!K.length) h+=`<p class="meta kf-hint">Hier steht nichts${herst?" von "+esc(awHerstKurz(herst)):""}. Anderen Hersteller wählen oder oben suchen.</p>`;
  return h; }
function kfSuche(L,q){ const herst=LEG_WS.herst, qq=q.toLowerCase(), qn=qq.replace(/\s+/g,"");
  const M=awGeraete().filter(m=>{ const t=matTech(m); if(!t||(herst&&m.hersteller!==herst)) return false; const kurz=t.char?`${t.char}${t.in}`.toLowerCase():""; return kurz===qn||[kfMatName(m),m.herstellerNr,m.name,kurz,m.hersteller].join(" ").toLowerCase().includes(qq); }).slice(0,20);
  const da=new Set(M.map(m=>gkNorm(matHnr(m.herstellerNr)))), K=kfSuchKat(q,herst).filter(a=>!(a.article&&da.has(gkNorm(a.article))));
  /* „B16“, „C20 3p“: passender Leitungsschutz aus der Auswahl oben, auch wenn es kein eigenes Bild gibt */
  const ls=qn.match(/^(?:ls)?([bc])(\d{1,2})(3p|3|-3)?$/);
  let h=kfAnzHtml();
  if(ls){ const s={...kfLs(L),ch:ls[1].toUpperCase(),amp:+ls[2],pol:ls[3]?3:1}, mat=kfLsMat(s); h+=`<div class="lbl leg-ws-lbl">Leitungsschutz</div><div class="kf-liste">${kfZeile("ls:"+JSON.stringify(s),kfImg(kfAsset(mat)),`LS ${s.ch}${s.amp}${s.pol===3?" 3-polig":""}`,`${awHerstKurz(s.h)} ${(KF_SER[s.h].find(x=>x[0]===s.ser)||[])[1]||""} · ${mat}`,`${s.pol} TE`)}</div>`; }
  if(M.length) h+=`<div class="lbl leg-ws-lbl">Unsere Materialliste</div><div class="kf-liste">${M.map(kfMatZeile).join("")}</div>`;
  if(K.length) h+=`<div class="lbl leg-ws-lbl">Gerätekatalog</div>${kfKatGruppen(K,L)}`;
  if(kfKlSuche(q)) h=kfAnzHtml()+kfRandWahl()+`<div class="kf-liste">${kfKlZeilen()}</div>`+h.slice(kfAnzHtml().length);
  if(!ls&&!M.length&&!K.length&&!kfKlSuche(q)) h+=`<p class="meta kf-hint">Nichts gefunden. Unter „Sondergerät“ lässt sich ein Gerät frei anlegen.</p>`;
  return h; }
function kfVorlHtml(L){ const F=kfFestVorlagen(L), U=kfEigene();
  const z=(q,t,s,teile)=>`<div class="kf-vk"><span class="kf-vbild">${kfVorlBild(teile,L)}</span><div class="kf-vl2"><span class="kf-lt"><b>${esc(t)}</b><small>${esc(s)}</small></span>${q.startsWith("u:")?`<button type="button" class="kf-ib kf-weg" data-act="kfVorlWeg" data-v="${esc(q.slice(2))}" title="Vorlage löschen">${icon("del")}</button>`:""}<button type="button" class="btn-tonal kf-vb" data-act="kfAdd" data-q="${esc(q)}">Einsetzen</button></div></div>`;
  const te=T=>gkZahl(Math.round(T.reduce((n,x)=>n+(+x.te||1),0)*2)/2)+" TE";
  return [...new Set(F.map(v=>v[4]))].map(g=>`<div class="lbl leg-ws-lbl">${esc(g)}</div>${F.map((v,i)=>v[4]===g?z("v:"+i,v[0],`${v[1]} · ${te(v[2])}`,v[2]):"").join("")}`).join("")+`
    <div class="lbl leg-ws-lbl">Eigene Vorlagen</div>${U.length?U.map(v=>z("u:"+v.id,v.name,`${v.teile.length} ${v.teile.length===1?"Gerät":"Geräte"} · ${te(v.teile)}`,v.teile)).join(""):`<p class="meta kf-hint">Geräte in der Zeichnung auswählen (Strg + Klick) und „Als Vorlage“ – oder im Reihenmenü ⋮ „Als Vorlage speichern“.</p>`}`; }
function kfSonderHtml(L){ const S=LEG_WS.sonder;
  return `<p class="meta kf-hint" style="margin-top:0">Erst oben suchen – der Gerätekatalog hat über 2.000 Geräte. Ist es nicht dabei, hier frei anlegen: in der Zeichnung ein neutrales Gerät mit Beschriftung.</p>
    <div class="kf-konf kf-sonder"><span class="kf-prev kf-sb"><span>${esc(S.bez||"Sondergerät")}</span></span><div>
      <label class="leg-wf breit"><small>Bezeichnung</small><input data-kf="sbez" value="${esc(S.bez)}" placeholder="z. B. PV-Wechselrichter Kommunikation" autocomplete="off"></label>
      <div class="kf-zt">Breite</div><div class="kf-z">${[1,2,3,4,6].map(n=>`<button type="button" data-act="kfSTe" data-v="${n}" aria-pressed="${+S.te===n}">${n} TE</button>`).join("")}</div></div></div>
    <div class="kf-anz"><button type="button" class="btn-tonal" data-act="kfSMerk" ${S.bez.trim()?"":"disabled"}>Als Vorlage</button><button type="button" class="btn-filled kf-go" data-act="kfSRein" ${S.bez.trim()?"":"disabled"}>${LEG_WS.ersetz?"Ersetzen":"Einsetzen"}</button></div>`; }
/* Zuletzt benutzt nur aus der gewählten Kategorie, bei Vorlagen und beim Suchen gar nicht (Max 18.12.2026) */
function kfLetztKat(o){ const q=String(o.q||"");
  if(q.startsWith("ls:")) return "ls"; if(q.startsWith("kl:")) return "kl"; if(!q) return "sonder";
  if(q.startsWith("m:")){ const m=awGeraete().find(x=>matHnr(x.herstellerNr)===q.slice(2)), t=m&&matTech(m); if(!t) return ""; return t.art==="rcd"?"rcd":t.art==="rcbo"?"rcbo":t.art==="sk"?"ls":KF_MATART.knx.test(t.name||m.name||"")?"knx":"st"; }
  if(q.startsWith("k:")){ const a=kfAssetVon(q.slice(2)); if(!a) return ""; if(kfKlArt(a)) return "kl"; if(/^Schutz - Leitungsschutz/.test(a.category)) return "ls"; if(/^Schutz - Fehlerstrom/.test(a.category)) return "rcd"; if(/^Schutz - FI-LS/.test(a.category)) return "rcbo";
    if(/^(KNX|Gebaeudeautomation)/.test(a.category)||(kfProd(a)||{}).knx) return "knx"; return "st"; }
  return ""; }
function kfLetztHtml(L){ if(LEG_WS.kat==="vorl"||LEG_WS.such.trim()) return ""; const A=kfLetzt().map((o,i)=>[o,i]).filter(([o])=>kfLetztKat(o)===LEG_WS.kat); if(!A.length) return "";
  return `<div class="lbl leg-ws-lbl">Zuletzt benutzt</div><div class="kf-liste">${A.slice(0,4).map(([o,i])=>kfZeile("z:"+i,o.gk&&kfAssetVon(o.gk)?kfKatBild(kfAssetVon(o.gk)):kfImg(o.mat?kfAsset(o.mat):null),o.t,o.s,o.te)).join("")}</div>`; }
/* Mehrere ausgewählt */
function kfMehr(L,A){ const zu=L.fertig, sk=A.filter(e=>e.art==="sk"), S=sk.map(legWsSchutz);
  const kzs=A.map(e=>legKzA(e.kz)).filter(Boolean), PL=legPlaetze(L), R=[...new Set(A.map(e=>PL[e.id]&&PL[e.id].r).filter(Boolean))];
  return `<div class="leg-ws-g kf-mg"><span class="leg-ws-b kf-mb">${kfImg(kfFuer(A[0]))}</span><span><b>${esc(kzs.length>6?kzs.slice(0,3).join(" · ")+" … "+kzs[kzs.length-1]:kzs.join(" · ")||A.length+" Geräte")}</b><small>${esc([`${gkZahl(A.reduce((n,e)=>n+legTE(e),0))} TE`,R.length?(R.length===1?"Reihe "+R[0]:"Reihen "+R.join(", ")):"",sk.length?`${sk.length} Stromkreise`:""].filter(Boolean).join(" · "))}</small></span></div>
    ${zu||!sk.length?"":(()=>{ const ein=(F,x)=>{ const v=[...new Set(F.map(x))]; return v.length===1?v[0]||"Wählen":"Gemischt"; }, lz=(k,l,v)=>`<button type="button" class="leg-lz" data-act="kfMPick" data-k="${k}"><span>${l}</span><b>${esc(v)}</b></button>`, M=sk.filter(e=>!legIstRcbo(e));
      return `<div class="lbl leg-ws-lbl">Gemeinsam ändern · ${sk.length} ${sk.length===1?"Automat":"Automaten"}</div><div class="leg-ll">${M.length?lz("marke","Hersteller und Serie",ein(M,kfMarkeText)):""}${lz("char","Charakteristik",ein(S,x=>x.char))}${lz("amp","Nennstrom",ein(S,x=>x.amp?x.amp+" A":""))}${lz("pole","Pole",ein(sk,e=>(+e.pole===3?3:1)+"-polig"))}</div>`; })()}
    ${zu?"":`<div class="lbl leg-ws-lbl">Platz</div>${legWsPlatz("kfZug",R.length===1?"Reihe "+R[0]:R.length?"Reihen "+R.join(", "):"",true,true)}<div class="leg-wzk"><button type="button" class="btn-text" data-act="kfAlsVorl">${icon("pin")}Als Vorlage speichern</button></div>`}
    <p class="meta kf-hint">Rechtsklick › „Mehrere auswählen“ oder Strg + Klick nimmt einzeln dazu und raus, Umschalt + Klick wählt von–bis. Strg + C und Strg + V kopieren an die rote Marke, Esc hebt die Auswahl auf.</p>`; }
const kfFuer=e=>e?(typeof gkFuerEintrag==="function"&&gkFuerEintrag(e)):null;

/* ---- Aktionen ---- */
function kfDupl(L){ const E=legE(L), A=kfAuswahl(L); if(!A.length||L.fertig) return; const last=Math.max(...A.map(e=>E.indexOf(e)));
  LEG_WS.marke={nach:last,neu:false}; const vor=new Set(E.map(e=>e.id)); kfRein(L,kfVorlageTeile(A).map((t,k)=>{ if(A[k]&&A[k].art!=="sk") t.bez=A[k].bez; return t; }),A.length===1?"Dupliziert":`${A.length} dupliziert`);
  LEG_WS.ids=legE(L).filter(e=>!vor.has(e.id)&&e.art!=="res").map(e=>e.id); if(!LEG_WS.ids.length) LEG_WS.ids=A.map(e=>e.id); LEG_WS.id=LEG_WS.ids[0]||null; LEG_WS.tab="sel"; render(); }
function kfWeg(L){ const A=kfAuswahl(L); if(!A.length||L.fertig) return; if(LEG_WS.weg!=="mehr"&&!(A.length===1&&LEG_WS.weg===A[0].id)){ LEG_WS.weg=A.length>1?"mehr":A[0].id; render(); return; }
  const E=legE(L), i=E.indexOf(A[0]), S=new Set(A.map(e=>e.id)); L.eintraege=E.filter(e=>!S.has(e.id)); legSpeichern(L);
  LEG_WS.marke=i>0?{nach:i-1,neu:false}:null; kfLeeren(); render(); toast(A.length===1?"Entfernt":`${A.length} entfernt`); }
function kfZug(L,d){ const E=legE(L), A=kfAuswahl(L), S=new Set(A.map(e=>e.id)); if(!S.size||L.fertig) return;
  if(S.size===1&&legSchiebLuecke(L,A[0],d)){ legSpeichern(L); render(); return; }
  const I=E.map((e,i)=>S.has(e.id)?i:-1).filter(i=>i>=0); if(d<0&&I[0]===0||d>0&&I[I.length-1]===E.length-1) return;
  (d<0?I:I.slice().reverse()).forEach(i=>{ const j=i+d; [E[i],E[j]]=[E[j],E[i]]; }); legSpeichern(L); render(); }
function kfMPick(b){ const L=legAkt(); if(!L||L.fertig) return; const sk=kfAuswahl(L).filter(e=>e.art==="sk"), k=b.dataset.k; if(!sk.length) return;
  const O=k==="marke"?kfMarkenOpt(sk.filter(e=>!legIstRcbo(e))):k==="char"?LEG_WS_OPT.char.map(x=>[x,x+"-Charakteristik"]):k==="amp"?LEG_WS_OPT.amp.map(x=>[String(x),x+" A"]):[["1","1-polig"],["3","3-polig"]];
  const wahl=v=>{ if(k==="marke"){ kfMarkeSetzen(L,sk.filter(e=>!legIstRcbo(e)),v); return; } sk.forEach(e=>{ if(k==="pole"){ e.pole=+v; if(+v===3&&+e.te<3) delete e.te; if(+v===1&&+e.te===3) delete e.te; } else { const S=legWsSchutz(e); legWsSchutzSetzen(e,{...S,[k]:v}); } if(typeof legWsArtikelNeu==="function") legWsArtikelNeu(e); }); legSpeichern(L); render(); };
  const r=b.getBoundingClientRect(); kontextMenu(r.left,r.bottom,O.map(o=>o==="-"?"-":{t:o[1],svg:'<span class="km-leer"></span>',fn:()=>wahl(o[0])}));
  const m=document.getElementById("menu"); if(m){ m.classList.toggle("km-lang",O.length>8); m.style.minWidth=Math.round(r.width)+"px"; const h=m.offsetHeight; if(r.bottom+4+h>innerHeight-8) m.style.top=Math.max(8,r.top-h-4)+"px"; } }
function kfReiheMenu(b){ const L=legAkt(); if(!L) return; const R=legReihen(L), ri=+b.dataset.r, r=R[ri]; if(!r) return; const E=legE(L), von=r.von, bis=r.bis, ids=r.alle.map(([e])=>e.id);
  const voll=kfReiheVoll(L), neuBei=(nach)=>{ if(voll){ toast(kfVollText(L)); return; } LEG_WS.marke={nach,neu:true}; kfLeeren(); LEG_WS.kat=LEG_WS.kat==="sonder"?"ls":LEG_WS.kat; render(); };
  const zu=L.fertig, rc=b.getBoundingClientRect();
  const S=p=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  /* Max 18.12.2026 (Variante B): kurze Einträge ohne Umbruch, passende Symbole; sind alle Reihen belegt, fallen Einfügen/Duplizieren weg und oben steht EIN Hinweis */
  kontextMenu(rc.right-260,rc.bottom+4,[
    !zu&&!voll&&{t:"Reihe darüber einfügen",ic:"add",fn:()=>neuBei(von-1)},
    !zu&&!voll&&{t:"Reihe darunter einfügen",ic:"add",fn:()=>neuBei(bis)},
    !zu&&!voll&&{t:"Reihe duplizieren",ic:"copy",fn:()=>{ LEG_WS.marke={nach:bis,neu:true}; kfRein(L,kfVorlageTeile(r.alle.map(([e])=>e)).map((t,k)=>{ const q=r.alle[k]&&r.alle[k][0]; if(q&&q.art!=="sk") t.bez=q.bez; return t; }),`${legReiheName(L,ri,true)} dupliziert`); }},
    !zu&&!voll&&"-",
    !zu&&ri>0&&{t:"Nach oben",svg:S(KF_SYM.hoch),fn:()=>rhSchieben(ri,-1)},
    !zu&&ri<R.length-1&&{t:"Nach unten",svg:S(KF_SYM.runter),fn:()=>rhSchieben(ri,1)},
    !zu&&R.length>1&&"-",
    {t:"Ganze Reihe auswählen",svg:S(KF_SYM.auswahl),fn:()=>{ LEG_WS.rz=null; LEG_WS.ids=ids; LEG_WS.id=ids[0]; LEG_WS.tab="sel"; LEG_WS.weg=null; render(); }},
    {t:"Als Vorlage speichern",svg:S(KF_SYM.vorlage),fn:()=>kfVorlageDlg(kfVorlageTeile(r.alle.map(([e])=>e)),legReiheName(L,ri,true))},
    !zu&&"-",
    !zu&&{t:"Reihe löschen …",ic:"del",gefahr:true,fn:()=>{ LEG_WS.rz=null; LEG_WS.ids=ids; LEG_WS.id=ids[0]; LEG_WS.tab="sel"; LEG_WS.weg="mehr"; render(); toast("Zum Löschen unten rechts bestätigen"); }}]);
  const m=document.getElementById("menu"); if(m&&voll&&!zu){ m.insertAdjacentHTML("afterbegin",`<div class="km-hinw">${esc(kfVollText(L))}</div><hr>`); m.style.top=Math.max(8,Math.min(rc.bottom+4,innerHeight-m.offsetHeight-8))+"px"; } }
/* Symbole für die Menüs (Material, gefüllt wie IC) */
const KF_SYM={hoch:"M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z",runter:"M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z",links:"M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",rechts:"M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z",
  auswahl:"M3 5h2V3c-1.1 0-2 .9-2 2zm0 8h2v-2H3v2zm4 8h2v-2H7v2zM3 9h2V7H3v2zm10-6h-2v2h2V3zm6 0v2h2c0-1.1-.9-2-2-2zM5 21v-2H3c0 1.1.9 2 2 2zm-2-4h2v-2H3v2zM9 3H7v2h2V3zm2 18h2v-2h-2v2zm8-8h2v-2h-2v2zm0 8c1.1 0 2-.9 2-2h-2v2zm0-12h2V7h-2v2zm0 8h2v-2h-2v2zm-4 4h2v-2h-2v2zm0-16h2V3h-2v2zM7 17h10V7H7v10zm2-8h6v6H9V9z",
  vorlage:"M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z",stift:"M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",leer:"M18 9v4H6V9H4v6h16V9z",
  rcd:"M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-1.06 13.54L7.4 12l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41-5.64 5.66z"};
/* Rechtsklick auf ein Gerät im Verteiler (Max 18.12.2026): Schnellaktionen – dieselben wie im Seitenbereich. Bei Mehrfachauswahl gilt alles für alle. */
const kfTu=(act,ds)=>{ const b=document.createElement("button"); b.type="button"; b.hidden=true; b.dataset.act=act; Object.assign(b.dataset,ds||{}); document.body.appendChild(b); b.click(); b.remove(); };
function kfGeraetMenu(L,id,x,y){ const E=legE(L), e=E.find(q=>q.id===id); if(!e||e.art==="gr") return; const zu=L.fertig;
  LEG_WS.rz=null; if(LEG_WS.multi&&kfAuswahl(L).length){ /* in der Mehrfachauswahl bleibt die Auswahl, das Menü gilt für alle gewählten */ } else if(!kfIstAn(id)){ kfKlick(L,id,null); } else { LEG_WS.tab="sel"; LEG_WS.id=id; LEG_WS.ersetz=null; render(); }
  const A=kfAuswahl(L), n=A.length, S=p=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  const R=legReihen(L), r=R.find(q=>q.alle.some(([z])=>z.id===id)), frei=r?legNutz(L)-r.mm>=16:false, i=E.indexOf(e), echt=A.filter(q=>q.art!=="res"&&!q.rand);
  const leer=(d)=>{ const L2=legAkt(); if(!L2) return; const E2=legE(L2), j=E2.findIndex(q=>q.id===id); if(j<0) return; const N=legLeer(); if(d<0&&E2[j].umbruch){ N.umbruch=true; delete E2[j].umbruch; } E2.splice(d<0?j:j+1,0,N); legSpeichern(L2); render(); };
  const ganz=()=>{ if(!r) return; LEG_WS.ids=r.alle.map(([z])=>z.id); LEG_WS.id=id; LEG_WS.tab="sel"; render(); };
  kontextMenu(x,y,[
    n===1&&{t:"Bearbeiten",svg:S(KF_SYM.stift),fn:()=>{ const i2=document.querySelector('.leg-ws-r input[data-legwz], .leg-ws-r input[data-legws]'); if(i2) i2.focus(); }},
    !zu&&(n>1||e.art!=="res")&&{t:"Ersetzen …",ic:"sync",fn:()=>kfTu("kfErsAuf")},
    !zu&&echt.length&&{t:"Duplizieren",ic:"copy",fn:()=>kfTu("kfDupl")},
    !zu&&n===1&&e.art==="rcd"&&{t:"Stromkreise zuordnen …",svg:S(KF_SYM.rcd),fn:()=>{ LEG_WS.rz=e.id; render(); }},
    !zu&&"-",
    !zu&&{t:"Nach links",svg:S(KF_SYM.links),fn:()=>kfTu("kfZug",{d:"-1"})},
    !zu&&{t:"Nach rechts",svg:S(KF_SYM.rechts),fn:()=>kfTu("kfZug",{d:"1"})},
    !zu&&n===1&&!e.rand&&frei&&{t:"Leerplatz davor",svg:S(KF_SYM.leer),fn:()=>leer(-1)},
    !zu&&n===1&&!e.rand&&frei&&{t:"Leerplatz dahinter",svg:S(KF_SYM.leer),fn:()=>leer(1)},
    "-",
    {t:LEG_WS.multi?"Mehrfachauswahl beenden":"Mehrere auswählen",svg:S(KF_SYM.auswahl),fn:()=>{ LEG_WS.multi=!LEG_WS.multi; render(); }},
    r&&{t:"Ganze Reihe auswählen",svg:S(KF_SYM.auswahl),fn:ganz},
    n===1&&e.art==="sk"&&legSchutz(e)&&{t:`Alle ${legSchutz(e)} auswählen`,svg:S(KF_SYM.auswahl),fn:()=>{ const L2=legAkt(), g=legSchutz(e), rb=legIstRcbo(e); LEG_WS.ids=legE(L2).filter(x=>x.art==="sk"&&legSchutz(x)===g&&legIstRcbo(x)===rb).map(x=>x.id); LEG_WS.id=id; LEG_WS.tab="sel"; LEG_WS.multi=true; render(); toast(`${LEG_WS.ids.length} × ${g} ausgewählt`); }},
    !zu&&echt.length&&"-",
    !zu&&echt.length&&{t:"Entfernen – Platz leer lassen",ic:"del",gefahr:true,fn:()=>kfLuecke(legAkt())},
    !zu&&A.length&&{t:"Entfernen – zusammenrücken",ic:"del",gefahr:true,fn:()=>{ const L2=legAkt(); LEG_WS.weg=A.length>1?"mehr":A[0].id; kfWeg(L2); }}].filter((q,k,a)=>!(q==="-"&&(!a.slice(0,k).some(z=>z&&z!=="-")))));
  const m=document.getElementById("menu"); if(m) m.style.minWidth="260px"; }
/* Vorschaubild in den Listen antippen = Gerät groß ansehen (Max 18.12.2026) */
document.addEventListener("click",ev=>{ const t=ev.target.closest&&ev.target.closest(".kf-th[data-kfbild]"); if(!t) return; const im=t.querySelector("img"); if(!im||!im.getAttribute("src")||typeof legBildGross!=="function") return;
  ev.stopPropagation(); ev.preventDefault(); const z=t.closest(".kf-li"), u=z&&z.querySelector(".kf-lt small"); legBildGross(im.currentSrc||im.src,t.dataset.kfbild,u?u.textContent:""); },true);
document.addEventListener("contextmenu",ev=>{ const g=ev.target.closest&&ev.target.closest(".leg-dev[data-id]"); if(!g) return; const L=legAkt(); if(!L||!legWsAktiv(L)||matchMedia("(pointer:coarse)").matches) return;
  ev.preventDefault(); kfGeraetMenu(L,g.dataset.id,ev.clientX,ev.clientY); });
async function kfAdd(L,q){ if(!L||L.fertig) return; const n=LEG_WS.anz||1;
  try{
    if(q.startsWith("m:")){ const m=awGeraete().find(x=>matHnr(x.herstellerNr)===q.slice(2)); if(!m) return; const t=kfMatTeil(m), nm=kfMatName(m);
      kfMerken({q,t:nm,s:`${awHerstKurz(m.hersteller)} ${m.herstellerNr}`,te:`${gkZahl(+t.te||1)} TE`,mat:t.mat}); kfRein(L,kfMal(t,n),`${n} × ${nm}`); return; }
    if(q.startsWith("k:")){ const a=kfAssetVon(q.slice(2)); if(!a) return; if(!a.dimension.width&&!LEG_WS.pdTe){ LEG_WS.pd=q; render(); kfOben(); return; } const t=await kfKatTeil(a,L), L2=legAkt(); if(!L2||L2.id!==L.id||L2.fertig) return; L=L2;   /* Verteiler am Kunden werden bei jedem Aufruf neu gebaut (vtL) – über die ID vergleichen, nicht über das Objekt */
      kfMerken({q,t:kfName(a),s:[awHerstKurz(a.manufacturer),kfNummer(a),kfGroesse(a)].filter(Boolean).join(" · "),te:kfBreite(a,L),gk:a.id}); kfRein(L,kfMal(t,n),`${n} × ${kfName(a)}`); return; }
    if(q.startsWith("ls:")){ const s=JSON.parse(q.slice(3)); LEG_WS.ls={...kfLs(L),...s}; kfLsRein(L); return; }
    if(q.startsWith("kl:")){ const [,f,o]=q.split(":"), ob=o&&kfDetAsset(q); kfRein(L,kfMal({art:"kl",farbe:f,...(ob?{gk:ob.id}:{}),bez:f==="pe"?"PE 14-S":f==="a"?"A 14-S":"N 14-S",schutz:"",pole:1,te:1},n),`${n} × ${KL_NAME}`); return; }
    if(q==="res"){ kfRein(L,kfMal({art:"res",bez:"",schutz:"",pole:1,te:1},n),`${n} × Leerplatz`); return; }
    if(q.startsWith("v:")){ const v=kfFestVorlagen(L)[+q.slice(2)]; if(v) kfRein(L,v[2],v[0]+" eingesetzt"); return; }
    if(q.startsWith("u:")){ const v=kfEigene().find(x=>x.id===q.slice(2)); if(v) kfRein(L,v.teile,v.name+" eingesetzt"); return; }
    if(q.startsWith("z:")){ const o=kfLetzt()[+q.slice(2)]; if(o&&o.q) kfAdd(L,o.q); return; }
  }catch(err){ toast(err.message||"Ging nicht"); } }
function kfLsRein(L){ const s=kfLs(L), mat=kfLsMat(s), n=LEG_WS.anz||1, t={art:"sk",bez:"?",schutz:`${s.ch}${s.amp}`,pole:s.pol,te:s.pol,mat};
  kfMerken({q:"ls:"+JSON.stringify({h:s.h,ser:s.ser,ch:s.ch,amp:s.amp,pol:s.pol}),t:`LS ${s.ch}${s.amp}${s.pol===3?" 3-polig":""}`,s:`${awHerstKurz(s.h)} ${(KF_SER[s.h].find(x=>x[0]===s.ser)||[])[1]||""} · ${mat}`,te:`${s.pol} TE`,mat});
  try{ META.kfLs={h:s.h,ser:s.ser}; metaSave(); }catch(e){}
  kfRein(L,kfMal(t,n),`${n} × LS ${s.ch}${s.amp}`); }

/* ---- Klicks ---- */
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act^="kf"]'); if(!b||b.disabled) return; const L=legAkt(); if(!L||!legWsAktiv(L)&&b.dataset.act!=="kfVorlOk") return;
  ev.stopPropagation(); ev.preventDefault(); const a=b.dataset.act, v=b.dataset.v, s=LEG_WS.ls;
  switch(a){
    case "kfPd": LEG_WS._oben=(document.querySelector(".leg-ws-in")||{}).scrollTop||0; LEG_WS.pd=b.dataset.q; LEG_WS.pdTe=0; LEG_WS.anz=1; render(); kfOben(); return;
    case "kfPdZu": kfPdZu(); return;
    case "kfDVar": LEG_WS.pd=v; render(); return;
    case "kfDTe": LEG_WS.pdTe=+v; render(); return;
    case "kfDBild": { const im=b.querySelector("img"), x=kfDetAsset(LEG_WS.pd||""); if(im&&x) legBildGross(im.currentSrc||im.src,kfName(x),[awHerstKurz(x.manufacturer),kfNummer(x)].filter(Boolean).join(" · ")); return; }
    case "kfKlArt": kfKlSetzen(v); return;
    case "kfKlF": kfMenu(b,[["","Alle"],...kfKlFilterWerte(v).map(x=>[x,v==="q"?x.replace(".",",")+" mm²":x])],v==="q"?LEG_WS.klQ:LEG_WS.klF,x=>{ LEG_WS[v==="q"?"klQ":"klF"]=x; render(); }); return;
    case "kfRand": LEG_WS.rand=v; render(); return;
    case "kfKlSet": { const e=legE(L).find(x=>x.id===LEG_WS.id); if(!e||e.art!=="kl"||L.fertig) return; const f=b.dataset.k==="farbe"?v:legKlFb(e), oben=b.dataset.k==="schraube"?v==="o":!!e.gk, x=oben&&kfDetAsset(`kl:${f}:o`);
      e.farbe=f; e.bez={n:"N 14-S",pe:"PE 14-S",a:"A 14-S"}[f]; if(x) e.gk=x.id; else delete e.gk; legSpeichern(L); render(); return; }
    case "kfRandSetz": { const e=legE(L).find(x=>x.id===LEG_WS.id); if(!e||L.fertig||(e.rand||"")===v) return; if(!legRandSetzen(L,e,v)){ toast(v?`Neben der Reihe ist dort kein Platz mehr (höchstens ${KL_JE_SEITE})`:"In der Reihe ist kein Platz mehr"); return; } legSpeichern(L); render(); return; }
    case "kfErsAuf": { const A=kfAuswahl(L), e=A[0]; if(!e||L.fertig) return; LEG_WS.ersetz=true; LEG_WS.tab="ein"; LEG_WS.pd=null; LEG_WS.such=""; LEG_WS.anz=1;
      LEG_WS.herst=""; LEG_WS.lsW=null; LEG_WS.art=e.art==="ge"?kfArtVon(e):""; LEG_WS.kat=e.art==="rcd"?"rcd":e.art==="sk"?(legIstRcbo(e)?"rcbo":"ls"):e.art==="ge"?"st":e.art==="kl"?"kl":"ls";
      if(LEG_WS.art==="knx"){ LEG_WS.kat="knx"; LEG_WS.art=""; LEG_WS.knxA=""; } else if(LEG_WS.art==="klz"){ LEG_WS.kat="kl"; LEG_WS.art=""; const x=e.gk&&GK_MAP.get(e.gk); if(x&&kfKlArt(x)) LEG_WS.klA=kfKlArt(x); } else if(e.art==="kl") LEG_WS.klA="";
      if(e.art==="sk"&&!legIstRcbo(e)){ const S=legWsSchutz(e), m=kfMarkeVon(e).split("|"), l=kfLs(L); if(m[1]){ l.h=m[0]; l.ser=m[1]; } if(S.char==="B"||S.char==="C") l.ch=S.char; if(+S.amp) l.amp=+S.amp; l.pol=+e.pole===3?3:1; }
      render(); return; }
    case "kfErsAb": LEG_WS.ersetz=null; LEG_WS.tab="sel"; render(); return;
    case "kfEinAuf": kfLeeren(); render(); return;
    case "kfUeb": LEG_WS.zu=false; LEG_WS.ersetz=null; LEG_WS.tab="ueb"; render(); return;
    case "kfZu": kfLeeren(); LEG_WS.rz=null; LEG_WS.multi=false; LEG_WS.zu=true; render(); return;
    case "kfMultiEnde": LEG_WS.multi=false; render(); return;
    case "kfRzAuf": { const e=kfAuswahl(L)[0]; if(!e||e.art!=="rcd"||L.fertig) return; LEG_WS.rz=e.id; render(); return; }
    case "kfRzEnde": { const id=LEG_WS.rz; LEG_WS.rz=null; if(id){ LEG_WS.id=id; LEG_WS.ids=[id]; LEG_WS.tab="sel"; } render(); return; }
    case "kfRzLage": { const M0=legRcdMap(legE(L)); legE(L).forEach(e=>{ if(e.art==="sk") delete e.rcd; }); legSpeichern(L); render(); toast("Zuordnung wieder nach der Lage im Schrank","Rückgängig",()=>{ const L2=legAkt(); if(!L2) return; legE(L2).forEach(e=>{ if(e.art==="sk"&&M0[e.id]!==legRcdMap(legE(L2))[e.id]) e.rcd=M0[e.id]||"ohne"; }); legSpeichern(L2); render(); }); return; }
    case "kfEnde": LEG_WS.marke=null; render(); return;
    case "kfKatW": kfMenu(b,KF_KAT.filter(([x])=>!(LEG_WS.ersetz&&x==="vorl")),LEG_WS.kat,kfKatSetzen); return;
    case "kfKat": kfKatSetzen(v); return;
    case "kfHerst": { let w=v; if(w&&w===kfHerstAkt(L)&&!KF_HERST.some(([x])=>x===w)) w="";   /* nochmal tippen = Filter aus */
      if(!w&&kfLsListe()){ LEG_WS.lsW=""; render(); kfOben(); return; } kfHerstSetzen(L,w); return; }
    case "kfHerstWeg": { kfHerstPlusSetzen(kfHerstPlus().filter(h=>h!==v)); if(kfHerstAkt(L)===v){ if(kfLsListe()) LEG_WS.lsW=""; else LEG_WS.herst=""; } render(); return; }
    case "kfKonf": { const k=LEG_WS.kat, s=LEG_WS.konf&&LEG_WS.konf[k]; if(!s) return; s[b.dataset.k]=/^(amp|idn)$/.test(b.dataset.k)?+v:v; render(); return; }
    case "kfKonfBild": { const im=b.querySelector("img"); if(im) legBildGross(im.currentSrc||im.src,b.title||"",""); return; }
    case "kfKonfRein": { const k=b.dataset.k, s=LEG_WS.konf&&LEG_WS.konf[k], st=s&&kfKonfStand(k,s.h); if(!st||!st.a) return; const a=st.a;
      kfMerken({q:"k:"+a.id,t:KF_KONF[k].text(st.s),s:`${awHerstKurz(s.h)} ${s.ser} · ${a.model}`,te:kfBreite(a,L),gk:a.id}); kfAdd(L,"k:"+a.id); return; }
    case "kfWeitere": LEG_WS.hw=true; LEG_WS.hq=""; render(); kfOben(); return;
    case "kfHwZu": LEG_WS.hw=false; render(); return;
    case "kfArtW": if(LEG_WS.kat==="kl"){ kfMenu(b,KF_KLA,LEG_WS.klA,k=>{ kfKlSetzen(k); }); return; } kfMenu(b,(LEG_WS.kat==="knx"?KF_KNX:KF_ART.filter(x=>x[0]!=="knx"&&x[0]!=="klz")).map(([k,t])=>[k,t]),kfArt()[0],k=>{ LEG_WS[LEG_WS.kat==="knx"?"knxA":"art"]=k; if(LEG_WS.herst&&!kfKatListe(kfArt()[2],LEG_WS.herst,new Set()).length) LEG_WS.herst=""; render(); kfOben(); }); return;
    case "kfLsH": { const l=kfLs(L); if(l.h!==v){ l.h=v; l.ser=KF_SER[v][0][0]; } render(); return; }
    case "kfAnz": LEG_WS.anz=Math.max(1,Math.min(24,(LEG_WS.anz||1)+(+v))); render(); return;
    case "kfLsSer": kfLs(L).ser=v; render(); return;
    case "kfLsCh": kfLs(L).ch=v; render(); return;
    case "kfLsPol": kfLs(L).pol=+v; render(); return;
    case "kfLsAmp": kfLs(L).amp=+v; render(); return;
    case "kfLsRein": kfLsRein(L); return;
    case "kfLsBild": { const im=b.querySelector("img"); if(im) legBildGross(im.currentSrc||im.src,`LS ${kfLs(L).ch}${kfLs(L).amp}`,kfLsMat(kfLs(L))); return; }
    case "kfAdd": kfAdd(L,b.dataset.q); return;
    case "kfLuecke": kfLuecke(L); return;
    case "kfMarke": LEG_WS.marke={nach:+b.dataset.i,neu:false,luecke:+b.dataset.l||0}; kfLeeren(); render(); return;
    case "kfNeuReihe": if(kfReiheVoll(L)){ toast(kfVollText(L)); return; } LEG_WS.marke={nach:legE(L).length-1,neu:true}; kfLeeren(); render(); return;
    case "kfReihe": kfReiheMenu(b); return;
    case "kfDupl": kfDupl(L); return;
    case "kfWeg": kfWeg(L); return;
    case "kfZug": kfZug(L,+b.dataset.d); return;
    case "kfMPick": kfMPick(b); return;
    case "kfAlsVorl": kfVorlageDlg(kfVorlageTeile(kfAuswahl(L)),""); return;
    case "kfVorlOk": { const name=((document.getElementById("f_kfVName")||{}).value||"").trim(); if(!name){ toast("Bitte einen Namen eingeben"); return; }
      const T=LEG_WS._vorl||[]; META.kfVorlagen=[...kfEigene(),{id:uid(),name,teile:T}]; metaSave(); LEG_WS._vorl=null; closeOverlays(); LEG_WS.kat="vorl"; kfLeeren(); render(); toast(`Vorlage „${name}“ gespeichert`); return; }
    case "kfVorlWeg": { const V=kfEigene().find(x=>x.id===v); if(!V) return; if(LEG_WS._vweg!==v){ LEG_WS._vweg=v; toast(`Nochmal tippen: „${V.name}“ löschen`); setTimeout(()=>{ if(LEG_WS._vweg===v) LEG_WS._vweg=null; },4000); return; }
      META.kfVorlagen=kfEigene().filter(x=>x.id!==v); metaSave(); LEG_WS._vweg=null; render(); toast("Vorlage gelöscht"); return; }
    case "kfSTe": LEG_WS.sonder.te=+v; render(); return;
    case "kfSRein": case "kfSMerk": { const S=LEG_WS.sonder, bez=S.bez.trim(); if(!bez) return; const t={art:"ge",bez,schutz:"",pole:1,te:+S.te||1,sonder:true};
      if(a==="kfSMerk"){ kfVorlageDlg([t],bez); return; } kfMerken({q:"",t:bez,s:"Sondergerät",te:`${t.te} TE`}); kfRein(L,kfMal(t,LEG_WS.anz||1),bez+" eingesetzt"); return; }
  } },true);
document.addEventListener("input",ev=>{ const t=ev.target; if(!t.dataset||!t.dataset.kf) return; const L=legAkt(); if(!legWsAktiv(L)) return;
  if(t.dataset.kf==="such"){ LEG_WS.such=t.value; render(); }
  else if(t.dataset.kf==="hsuch"){ LEG_WS.hq=t.value; render(); }
  else if(t.dataset.kf==="sbez"){ LEG_WS.sonder.bez=t.value; const p=document.querySelector(".kf-sb span"); if(p) p.textContent=t.value||"Sondergerät"; document.querySelectorAll('[data-act="kfSRein"],[data-act="kfSMerk"]').forEach(x=>x.disabled=!t.value.trim()); } });
/* ---- Tastatur: Esc, Entf, Strg+D/C/V/A ---- */
document.addEventListener("keydown",ev=>{ const L=legAkt(); if(!L||!legWsAktiv(L)) return; const t=ev.target, tip=t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.isContentEditable);
  if(!document.getElementById("dlg").hidden||document.querySelector(".bv")||!document.getElementById("menu").hidden) return;
  const st=ev.ctrlKey||ev.metaKey, k=ev.key.toLowerCase();
  if(ev.key==="Escape"){ if(LEG_WS.multi){ LEG_WS.multi=false; render(); ev.preventDefault(); return; } if(tip&&t.dataset.kf==="such"&&LEG_WS.such){ LEG_WS.such=""; render(); ev.preventDefault(); return; } if(LEG_WS.hw){ LEG_WS.hw=false; render(); ev.preventDefault(); return; } if(LEG_WS.pd){ kfPdZu(); ev.preventDefault(); return; } if(LEG_WS.ersetz){ LEG_WS.ersetz=null; LEG_WS.tab="sel"; render(); ev.preventDefault(); return; } if(!LEG_WS.zu&&(LEG_WS.tab!=="ein"||LEG_WS.ids.length)){ kfLeeren(); render(); ev.preventDefault(); } return; }
  if(tip) return;
  const A=kfAuswahl(L);
  if((ev.key==="Delete"||ev.key==="Backspace")&&A.length&&!L.fertig){ ev.preventDefault(); kfWeg(L); return; }
  if(ev.key==="Enter"&&LEG_WS.weg&&A.length){ ev.preventDefault(); kfWeg(L); return; }
  if(!st) return;
  if(k==="d"&&A.length&&!L.fertig){ ev.preventDefault(); kfDupl(L); return; }
  if(k==="c"&&A.length){ ev.preventDefault(); LEG_WS.clip=kfVorlageTeile(A).map((x,i)=>{ if(A[i].art!=="sk") x.bez=A[i].bez; return x; }); try{ localStorage.setItem("irrgang_kf_clip",JSON.stringify(LEG_WS.clip)); }catch(e){} toast(`${A.length} kopiert – Strg + V setzt an der roten Marke ein`); return; }
  if(k==="v"&&!L.fertig){ let C=LEG_WS.clip; if(!C){ try{ C=JSON.parse(localStorage.getItem("irrgang_kf_clip")||"null"); }catch(e){} } if(!C||!C.length) return; ev.preventDefault(); kfLeeren(); kfRein(L,C,`${C.length} eingefügt`); return; }
  if(k==="a"){ ev.preventDefault(); const ids=legE(L).filter(e=>e.art!=="gr").map(e=>e.id); LEG_WS.ids=ids; LEG_WS.id=ids[0]||null; LEG_WS.tab=ids.length?"sel":"ein"; LEG_WS.weg=null; render(); }
});

/* ===== Reihen verschieben (Max 09.12.2026: Chef wollte Hutschienen tauschen, z. B. 2 Reihen Automaten, dann Zähler, dann wieder Automaten) =====
   Eine Reihe wird als Block mit der Nachbarreihe getauscht. Die Reihenfolge der Einträge bestimmt auch, welcher RCD welche Stromkreise schützt –
   ändert sich dadurch eine Zuordnung, sagt die Meldung das, und „Rückgängig“ stellt den alten Stand wieder her. */
const rhRcdZuordnung=E=>legRcdMap(E);
/* eine Reihe als Block mit der Nachbarreihe tauschen (nur die Einträge, ohne Speichern) */
function rhTausch(L,ri,richtung){ const R=legReihen(L), a=R[ri], b=R[ri+richtung]; if(!a||!b) return false; const E=legE(L);
  const [o,u]=richtung<0?[b,a]:[a,b], o1=o.von, o2=o.bis, u1=u.von, u2=u.bis, danach=R[Math.max(ri,ri+richtung)+1];
  const oben=E.slice(o1,o2+1), zwischen=E.slice(o2+1,u1), unten=E.slice(u1,u2+1);
  [u.g[0][0],o.g[0][0],danach&&danach.g[0][0]].forEach(e=>{ if(e&&e.art!=="gr") e.umbruch=true; });
  L.eintraege=[...E.slice(0,o1),...unten,...zwischen,...oben,...E.slice(u2+1)]; return true; }
/* Reihe ri an die Stelle ziel bringen (Ziehen oder Menü) – ein Speichern, eine Meldung mit Rückgängig */
function rhVerschieben(ri,ziel){ const L=legAkt(); if(!L||L.fertig||ri===ziel) return; const n=legReihen(L).length; ziel=Math.max(0,Math.min(n-1,ziel));
  const vorher=JSON.stringify(legE(L)), rcdVor=rhRcdZuordnung(legE(L)); let i=ri;
  while(i<ziel&&rhTausch(L,i,1)) i++; while(i>ziel&&rhTausch(L,i,-1)) i--;
  legSpeichern(L); render();
  const rcdNach=rhRcdZuordnung(legE(L)), geaendert=Object.keys(rcdNach).some(id=>rcdNach[id]!==rcdVor[id]);
  const zurueck=()=>{ const L2=legAkt(); if(!L2) return; L2.eintraege=JSON.parse(vorher); legSpeichern(L2); render(); };
  toast(geaendert?`Reihe verschoben – Achtung: RCD-Zuordnung hat sich geändert, bitte prüfen`:`${legReiheName(L,ri,true)} ist jetzt ${legReiheName(L,ziel,true)}`,"Rückgängig",zurueck); }
const rhSchieben=(ri,richtung)=>rhVerschieben(ri,ri+richtung);
/* Ziehen am Griff (Max 09.12.2026: Wunsch vom Chef – Drag and Drop statt Pfeilen). Maus, Stift und Finger; nur der Griff zieht, sonst wird normal gescrollt. */
(()=>{ let z=null;
  document.addEventListener("pointerdown",e=>{ const h=e.target.closest&&e.target.closest(".leg-rh-griff"); if(!h||h.disabled||e.button>0) return;
    const el=h.closest(".leg-reihe"), box=el&&el.parentElement; if(!el) return; e.preventDefault();
    const alle=[...box.querySelectorAll(":scope > .leg-reihe")], ri=alle.indexOf(el); if(ri<0) return;
    const R=alle.map(x=>x.getBoundingClientRect()), gap=alle.length>1?Math.max(0,R[1].top-R[0].bottom):12;
    z={h,el,alle,R,ri,ziel:ri,y0:e.clientY,hoch:R[ri].height+gap,id:e.pointerId}; try{ h.setPointerCapture(e.pointerId); }catch(_){}
    el.classList.add("rh-zieht"); alle.forEach(x=>{ if(x!==el) x.classList.add("rh-platz"); }); document.body.classList.add("rh-aktiv"); });
  document.addEventListener("pointermove",e=>{ if(!z||e.pointerId!==z.id) return; e.preventDefault(); const dy=e.clientY-z.y0; z.el.style.transform=`translateY(${dy}px)`;
    const mitte=z.R[z.ri].top+z.R[z.ri].height/2+dy; let ziel=z.ri;
    z.R.forEach((r,i)=>{ if(i<z.ri&&mitte<r.top+r.height/2) ziel=Math.min(ziel,i); if(i>z.ri&&mitte>r.top+r.height/2) ziel=Math.max(ziel,i); });
    z.ziel=ziel; z.alle.forEach((x,i)=>{ if(x===z.el) return; const s=z.ri<i&&i<=ziel?-z.hoch:ziel<=i&&i<z.ri?z.hoch:0; x.style.transform=s?`translateY(${s}px)`:""; });
    /* am Rand mitscrollen */ if(e.clientY<80) scrollBy(0,-12); else if(e.clientY>innerHeight-80) scrollBy(0,12); },{passive:false});
  const ende=e=>{ if(!z||e.pointerId!==z.id) return; const d=z; z=null; d.alle.forEach(x=>{ x.style.transform=""; x.classList.remove("rh-zieht","rh-platz"); }); document.body.classList.remove("rh-aktiv");
    if(d.ziel!==d.ri) rhVerschieben(d.ri,d.ziel); };
  document.addEventListener("pointerup",ende); document.addEventListener("pointercancel",ende); })();
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="rhSchieben"]'); if(!b||b.disabled) return; e.stopPropagation(); e.preventDefault(); rhSchieben(+b.dataset.r,+b.dataset.d); });

/* ===== Fuß im Seitenbereich „Einsetzen“ + Elio (Max 18.12.2026) =====
   Unten: wohin eingesetzt wird („nach -F2.6 · Reihe 2“, Ans Ende) und ein Eingabefeld für Elio („Reihe 2: 10 × B16 einsetzen“).
   Elio bekommt den Stand des Verteilers (Reihen, freie TE, Kennzeichen) und antwortet mit Aktionen oder einer Rückfrage; ausgeführt wird mit
   denselben Bausteinen wie von Hand (kfRein, kfAdd). Alles in einem Schritt mit „Rückgängig“. KI: Claude-Schlüssel aus Elio, sonst Firmen-KI. */
const KFE={verlauf:[],laeuft:false,antwort:"",frage:false,text:""};
function kfEinFuss(L){ const M=LEG_WS.marke, da=typeof veKiDa==="function"&&veKiDa();
  const knopf=LEG_WS.ersetz?"":M&&M.statt&&LEG_WS.id?`<button type="button" class="btn-text" data-act="kfWeg">${LEG_WS.weg?"Wirklich entfernen?":"Leerplatz entfernen"}</button>`:M?`<button type="button" class="btn-text" data-act="kfEnde">Ans Ende</button>`:"";
  return `<div class="kf-fuss">${LEG_WS.ersetz?"":`<div class="kf-pos2"><span class="kf-dot"></span><span>${esc(kfPosText(L))}</span>${knopf}</div>`}
    ${KFE.antwort||KFE.laeuft?`<div class="kf-ea${KFE.frage?" frage":""}"><img src="../brand/elio-icon.svg" alt=""><span>${KFE.laeuft?"Elio überlegt …":esc(KFE.antwort)}</span>${KFE.laeuft?"":`<button type="button" class="kf-ea-x" data-act="kfElioZu" title="Ausblenden">${icon("close")}</button>`}</div>`:""}
    <form class="kf-elio" data-kfelio="1"><input id="kfElio" type="text" value="${esc(KFE.text)}" placeholder="${da?(KFE.frage?"Antwort an Elio …":"Elio: z. B. Reihe 2: 10 × B16 einsetzen"):"Elio braucht den Claude-Schlüssel aus Elio"}" autocomplete="off" ${KFE.laeuft||!da||L.fertig?"disabled":""}><button type="submit" title="An Elio senden" ${KFE.laeuft||!da||L.fertig?"disabled":""}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form></div>`; }
const KFE_SYSTEM=`Du bist Elio, der Assistent von Elektro Irrgang. Du baust mit einem Elektriker einen Verteiler in der App zusammen.
Du bekommst den aktuellen Stand als JSON und eine Anweisung. Antworte NUR mit JSON, ohne Text davor oder danach:
{"aktionen":[…],"rueckfrage":"","antwort":"1–2 kurze Sätze, du-Form"}
Aktionen (werden der Reihe nach ausgeführt):
- {"tun":"einsetzen","reihe":2,"wo":"ende|anfang|nach","nach_kz":"-F2.3","anzahl":10,"geraet":G}
  G = {"t":"ls","char":"B|C","in":16,"pole":1|3,"hersteller":"Hager|Schneider Electric"}
    | {"t":"rcd","in":40,"idn":30,"typ":"A|F|B","pole":2|4}
    | {"t":"rcbo","char":"B|C","in":16,"idn":30}
    | {"t":"kl","farbe":"n|pe|a"}   (PTU-Klemme N blau, PE grün, A grau)
    | {"t":"leer","te":1}            (Leerplatz)
    | {"t":"suche","text":"Finder 22.32"}  (Gerät aus dem Katalog, z. B. Schütz, Stromstoßschalter, Zeitschaltuhr, Zähler)
    | {"t":"sonder","name":"Klingeltrafo","te":2}
  Eine neue Reihe: "reihe" = reihen_angelegt + 1 – nur wenn reihen_max das zulässt (null = beliebig).
- {"tun":"entfernen","kz":["-F2.3","-F2.4"]}
- {"tun":"beschriften","kz":"-F2.3","zeilen":[{"was":"Licht","wo":"Küche"}]}
Regeln:
- "B16" = Charakteristik B, 16 A, 1-polig. Ohne Angabe: 1-polig, Hersteller = standard_hersteller. RCD ohne Angabe: 40 A, 30 mA, Typ A, 4-polig.
- Prüfe den Platz: TE je Gerät: LS 1-polig 1, 3-polig 3, RCD 4-polig 4 (2-polig 2), FI/LS 2, PTU-Klemme 1. Reicht frei_te der Reihe nicht, KEINE Aktion, sondern eine kurze rueckfrage mit Vorschlag (z. B. „In Reihe 2 sind nur 4 TE frei. Soll ich 4 setzen und 6 in Reihe 3?“).
- Fehlt etwas Wichtiges oder ist es unklar (Nennstrom, Charakteristik, welche Reihe, welches Gerät), keine Aktionen, sondern eine rueckfrage. Nichts erfinden.
- Bestätigt der Elektriker eine Rückfrage („ja“, „mach“), führe deinen Vorschlag aus.
- Kennzeichen kz genau wie im Stand verwenden. Mehrere Aktionen sind erlaubt.`;
/* freie TE einer Reihe: Leerplätze zählen als frei (kfRein nimmt sich deren Platz), gerechnet in mm wie die Zeichnung */
const kfElioZahl=L=>legE(L).filter(e=>e.art!=="res").length;
const kfElioMm=(L,r)=>r.g.reduce((a,[e])=>a+(e.art==="res"||e.rand?0:legMm(e,L)),0);
const kfElioFrei=(L,r)=>Math.max(0,Math.floor((legNutz(L)-kfElioMm(L,r)+.5)/17.5));
function kfElioStand(L){ const n=+L.teReihe||12, R=legReihen(L);
  return {te_je_reihe:n, reihen_max:kfMaxR(L)||null, reihen_angelegt:R.length, standard_hersteller:kfLs(L).h,
    reihen:R.map((r,i)=>({reihe:i+1,frei_te:kfElioFrei(L,r),geraete:r.g.map(([e,,w])=>({kz:legKzA(e.kz)||"",art:{sk:legIstRcbo(e)?"FI/LS":"LS",rcd:"RCD",kl:"Klemme",res:"Leerplatz",ge:"Gerät",gr:"Überschrift"}[e.art]||e.art,name:legWsName(e),bez:e.bez&&e.bez!=="?"?e.bez:"",schutz:e.schutz||"",te:Math.round(w*100)/100}))}))}; }
async function kfElioKi(msgs){ const key=typeof veKey==="function"?veKey():"";
  if(key){ const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:veModell(),max_tokens:3000,system:KFE_SYSTEM,messages:msgs})});
    if(!r.ok){ let t=""; try{ t=((await r.json()).error||{}).message||""; }catch(e){} throw new Error("Elio meldet Fehler "+r.status+(t?": "+t.slice(0,120):"")); }
    const j=await r.json(), txt=(j.content||[]).map(c=>c.text||"").join(""), m=txt.match(/\{[\s\S]*\}/); if(!m) throw new Error("Elio hat keine verwertbare Antwort geliefert"); return JSON.parse(m[0]); }
  if(typeof kiAn==="function"&&kiAn()) return kiFrage({system:KFE_SYSTEM,text:msgs.map(x=>(x.role==="user"?"Elektriker: ":"Elio: ")+x.content).join("\n\n"),json:true,maxTokens:3000});
  throw new Error("Elio ist nicht eingerichtet"); }
async function kfElioSenden(){ const L=legAkt(); if(!L||L.fertig||KFE.laeuft) return; const t=KFE.text.trim(); if(!t) return;
  KFE.verlauf.push({role:"user",content:`Stand des Verteilers:\n${JSON.stringify(kfElioStand(L))}\n\nAnweisung: ${t}`}); KFE.verlauf=KFE.verlauf.slice(-8);
  KFE.text=""; KFE.laeuft=true; KFE.antwort=""; render();
  let a; try{ a=await kfElioKi(KFE.verlauf); }catch(e){ KFE.laeuft=false; KFE.frage=false; KFE.antwort=typeof syncFehlerText==="function"?syncFehlerText(e):String(e.message||e); KFE.verlauf.pop(); render(); return; }
  KFE.verlauf.push({role:"assistant",content:JSON.stringify(a)}); KFE.laeuft=false;
  const A=Array.isArray(a&&a.aktionen)?a.aktionen:[], frage=String(a&&a.rueckfrage||"").trim();
  if(frage&&!A.length){ KFE.frage=true; KFE.antwort=frage; render(); setTimeout(()=>{ const i=document.getElementById("kfElio"); if(i) i.focus(); },30); return; }
  KFE.frage=false; const L2=legAkt(); if(!L2){ render(); return; } const vorher=JSON.stringify(legE(L2)), fehler=[];
  for(const x of A){ try{ const f=await kfElioTun(legAkt(),x); if(f) fehler.push(f); }catch(e){ fehler.push(String(e.message||e)); } }
  KFE.antwort=[String(a&&a.antwort||"").trim(),...fehler].filter(Boolean).join(" ")||"Erledigt."; if(frage) { KFE.frage=true; KFE.antwort+=" "+frage; }
  const L3=legAkt(); if(L3&&JSON.stringify(legE(L3))!==vorher){ legSpeichern(L3); toast("Elio hat den Verteiler geändert","Rückgängig",()=>{ const L4=legAkt(); if(!L4) return; L4.eintraege=JSON.parse(vorher); legSpeichern(L4); render(); }); }
  render(); }
/* Eine Aktion ausführen – gibt einen Hinweistext zurück, wenn etwas nicht ging */
async function kfElioTun(L,x){ if(!L) return "Verteiler nicht gefunden.";
  const E=legE(L), find=kz=>E.find(e=>legKzA(e.kz)===legKzA(kz)||String(e.kz||"").replace(/^-/,"")===String(kz||"").replace(/^-/,""));
  if(x.tun==="entfernen"){ const K=[].concat(x.kz||[]), W=K.map(find).filter(Boolean); if(!W.length) return `${K.join(", ")} nicht gefunden.`; const S=new Set(W.map(e=>e.id)); L.eintraege=E.filter(e=>!S.has(e.id)); legSpeichern(L); return W.length<K.length?"Nicht alle Kennzeichen gefunden.":""; }
  if(x.tun==="beschriften"){ const e=find(x.kz); if(!e) return `${x.kz} nicht gefunden.`; const Z=(x.zeilen||[{was:x.was,wo:x.wo}]).map(z=>({was:String(z.was||""),wo:String(z.wo||"")})); legZeilenSetzen(e,Z); legSpeichern(L); return ""; }
  if(x.tun!=="einsetzen") return "";
  const R=legReihen(L), ri=(+x.reihe||R.length)-1, n=Math.max(1,Math.min(24,+x.anzahl||1)), g=x.geraet||{};
  if(ri<0||ri>R.length) return `Reihe ${ri+1} gibt es nicht.`;
  if(ri===R.length){ if(kfMaxR(L)&&R.length>=kfMaxR(L)) return "Eine weitere Reihe passt nicht in den Verteiler."; LEG_WS.marke={nach:E.length-1,neu:true}; }
  else { const r=R[ri], letzt=r.g.length?r.g[r.g.length-1][1]:null;
    if(x.wo==="nach"&&x.nach_kz){ const e=find(x.nach_kz); if(!e) return `${x.nach_kz} nicht gefunden.`; LEG_WS.marke={nach:E.indexOf(e),neu:false}; }
    else if(x.wo==="anfang"&&r.g.length) LEG_WS.marke={nach:r.g[0][1]-1,neu:false};
    else if(letzt!=null){ const g2=r.g.filter(([e])=>e.art!=="res"); LEG_WS.marke={nach:g2.length?g2[g2.length-1][1]:r.g[0][1],neu:false,...(g2.length?{}:{statt:true})}; }
    else LEG_WS.marke={nach:E.length-1,neu:false}; }
  LEG_WS.ersetz=null;
  let t=null, text="";
  if(g.t==="ls"){ const ls=kfLs(L), h=KF_SER[g.hersteller]?g.hersteller:ls.h, s={h,ser:h===ls.h?ls.ser:KF_SER[h][0][0],ch:g.char==="C"?"C":"B",amp:+g.in||16,pol:+g.pole===3?3:1};
    t={art:"sk",bez:"?",schutz:`${s.ch}${s.amp}`,pole:s.pol,te:s.pol,...((KF_AMP[h==="Hager"?"Hager":s.ser]||[]).includes(s.amp)?{mat:kfLsMat(s)}:{})}; text=`${n} × LS ${s.ch}${s.amp}`; }
  else if(g.t==="rcd"){ const inn=+g.in||40, idn=+g.idn||30, typ=String(g.typ||"A").toUpperCase(), pol=+g.pole===2?2:4;
    const M=kfMatListe("rcd","").filter(m=>{ const z=matTech(m); return +z.in===inn&&+z.idn===idn&&String(z.typ||"A").toUpperCase()===typ&&(!z.pole||+z.pole===pol); });
    const m=M.find(m=>m.hersteller===kfLs(L).h)||M[0]; t=m?kfMatTeil(m):{art:"rcd",bez:"Fehlerstromschutzschalter",schutz:`${inn} A / ${idn} mA Typ ${typ}`,pole:1,te:pol}; text=`${n} × RCD ${inn} A / ${idn} mA`; }
  else if(g.t==="rcbo"){ const M=kfMatListe("rcbo","").filter(m=>{ const z=matTech(m); return String(z.char||"").toUpperCase()===String(g.char||"B").toUpperCase()&&+z.in===+g.in&&(!g.idn||+z.idn===+g.idn); });
    const m=M.find(m=>m.hersteller===kfLs(L).h)||M[0]; if(!m) return `FI/LS ${g.char||"B"}${g.in} steht nicht in der Materialliste – bitte oben unter „FI/LS“ wählen.`; t=kfMatTeil(m); text=`${n} × FI/LS ${g.char||"B"}${g.in}`; }
  else if(g.t==="kl"){ const f=["n","pe","a"].includes(g.farbe)?g.farbe:"n"; t={art:"kl",farbe:f,bez:f==="pe"?"PE 14-S":f==="a"?"A 14-S":"N 14-S",schutz:"",pole:1,te:1}; text=`${n} × ${KL_NAME} ${f==="pe"?"PE":f==="a"?"grau":"N"}`; }
  else if(g.t==="leer"){ t={art:"res",kz:"",bez:"",schutz:"",pole:1,te:+g.te||1}; text=`Leerplatz`; }
  else if(g.t==="sonder"){ const bez=String(g.name||"Sondergerät").slice(0,40); t={art:"ge",bez,schutz:"",pole:1,te:+g.te||1,sonder:true}; text=bez; }
  else if(g.t==="suche"){ const H=kfSuchKat(String(g.text||""),""); if(!H.length) return `„${g.text}“ nicht im Katalog gefunden.`; LEG_WS.anz=n; const vor=kfElioZahl(L); await kfAdd(L,"k:"+H[0].id); const L2=legAkt(); return L2&&kfElioZahl(L2)>vor?"":`${H[0].manufacturer} ${H[0].model} passt dort nicht hin.`; }
  else return "Diese Geräteart kann ich noch nicht einsetzen.";
  if(ri<R.length&&t.art!=="kl"&&(+t.te||1)*n>kfElioFrei(L,R[ri])) return `${text}: in Reihe ${ri+1} sind nur ${kfElioFrei(L,R[ri])} TE frei – nichts eingesetzt.`;
  const vor=kfElioZahl(L)+(t.art==="res"?-1e6:0); kfRein(L,kfMal(t,n),text); const L2=legAkt(); return L2&&(t.art==="res"||kfElioZahl(L2)>vor)?"":`${text} passt dort nicht hin – ${kfMaxR(L)?`der Verteiler hat nur ${kfMaxR(L)} Reihen`:"die Reihe ist voll"}.`; }
document.addEventListener("submit",ev=>{ const f=ev.target; if(!f||!f.dataset||!f.dataset.kfelio) return; ev.preventDefault(); const i=document.getElementById("kfElio"); if(i) KFE.text=i.value; kfElioSenden(); },true);
document.addEventListener("input",ev=>{ if(ev.target&&ev.target.id==="kfElio") KFE.text=ev.target.value; });
document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest('[data-act="kfElioZu"]'); if(!b) return; ev.preventDefault(); ev.stopPropagation(); KFE.antwort=""; KFE.frage=false; KFE.verlauf=[]; render(); },true);
