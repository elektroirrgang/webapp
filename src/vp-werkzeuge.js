/* ===== Verteilerplan: echte Werkzeuge (Max 29.11.2026) =====
   Zeichnen auf jedem Blatt (Stift, Textmarker, Linie, Pfeil, Rechteck, Änderungswolke, Text, Betriebsmittel-Symbol),
   Objekte auswählen, verschieben, Größe ändern, kopieren, einfügen, löschen; Text direkt auf dem Blatt schreiben;
   Werte der Abgangstabelle per Doppelklick direkt im Plan ändern; mehrere Abgänge auf einmal bearbeiten;
   Rechtsklick-Menüs für Objekte, Abgänge, Blatt und Blattreiter; eigene freie Blätter.
   Objekte sind planeintraege (planId vp:<Verteiler>:<Blatt>) – Rückgängig/Wiederholen greift automatisch. */
Object.assign(IC,{
  vpwMarker:"M18.5 1.15a1 1 0 0 0-1.4 0l-9.9 9.9 5.66 5.66 9.9-9.9a1 1 0 0 0 0-1.41L18.5 1.15zM6.5 12.46l-3.54 6.37L4.38 20.2l6.36-3.54L6.5 12.46zM2 22h20v2H2z",
  vpwLinie:"M4 19.6L19.6 4 21 5.4 5.4 21z",
  vpwPfeil:"M14 4h6v6h-2V7.41L5.41 20 4 18.59 16.59 6H14V4z",
  vpwRechteck:"M3 5v14h18V5H3zm16 12H5V7h14v10z",
  vpwWolke:"M7 18a5 5 0 0 1-.9-9.92A6 6 0 0 1 17.6 9 4.5 4.5 0 0 1 17.5 18H7zm0-2h10.5a2.5 2.5 0 0 0 .3-4.98l-1.06-.13-.17-1.05A4 4 0 0 0 8.84 9.3l-.36.9-.96.13A3 3 0 0 0 7 16z",
  vpwSymbol:"M12 2a1 1 0 0 1 1 1v3h4a1 1 0 0 1 1 1v8a6 6 0 0 1-5 5.92V23h-2v-2.08A6 6 0 0 1 6 15V7a1 1 0 0 1 1-1h4V3a1 1 0 0 1 1-1zm-4 6v7a4 4 0 0 0 8 0V8H8zm2 2h1.5v3H10v-3zm2.5 0H14v3h-1.5v-3z",
  vpwBlattNeu:"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm4 18H6V4h7v5h5v11zm-7-8v3H8v2h3v3h2v-3h3v-2h-3v-3h-2z",
  vpwDupl:"M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z",
  vpwVorne:"M4 4h11v2H6v9H4V4zm4 4h12v12H8V8zm2 2v8h8v-8h-8z",
  vpwHinten:"M8 8h12v12H8V8zm2 2v8h8v-8h-8zM4 4h11v2H6v9H4V4z",
  vpwSchere:"M9.64 7.64A3.99 3.99 0 0 0 6 2a4 4 0 1 0 1.71 7.62L10 12l-2.29 2.38A4 4 0 1 0 9.64 16.36L12 14l7 7h3v-1L9.64 7.64zM6 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 12a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm6-7.5a.5.5 0 1 1 0-1 .5.5 0 0 1 0 1zM19 3l-6 6 2 2 7-7V3h-3z",
  vpwEinfuegen:"M19 2h-4.18A3 3 0 0 0 12 0a3 3 0 0 0-2.82 2H5a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 18H5V4h2v3h10V4h2v16z",
  vpwLoeschen:"M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
  vpwStaerke:"M3 17h18v-2H3v2zm0 3h18v-1H3v1zm0-7h18v-3H3v3zm0-9v4h18V4H3z",
  vpwRadierer:"M16.24 3.56l4.95 4.94a2 2 0 0 1 0 2.83L12 20.53A5 5 0 0 1 8.46 22H5.88a2 2 0 0 1-1.42-.59l-1.95-1.94a2 2 0 0 1 0-2.83L13.41 3.56a2 2 0 0 1 2.83 0zM4.22 15.58l3.54 3.53c.39.39.9.59 1.41.59h.75l3.53-3.54-4.95-4.95-4.28 4.37zM21 20v2h-7l2-2h5z",
  vpwBearb:"M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"});
const VPN_FARBE=[["rot","Rot","#D7262E"],["schwarz","Schwarz","#1B1F24"],["blau","Blau","#1F62C4"],["gruen","Grün","#1E8E3E"],["gelb","Gelb","#F5C400"]];
const vpnFarbe=n=>(VPN_FARBE.find(x=>x[0]===n)||VPN_FARBE[0])[2];
const VPN_DICKE=[["fein","Fein",.3],["mittel","Mittel",.55],["dick","Dick",1]];
const VPN_GROESSE=[["klein","Klein",2.5],["mittel","Mittel",3.5],["gross","Groß",5]];
const VP_WERKZ={leitung:["Leitung","vpcLeitung","W"],sz:["Schaltzeichen","vpcSz","Z"],hand:["Auswählen","vpwAuswahl","V"],stift:["Stift","vpwStift","S"],marker:["Textmarker","vpwMarker","M"],linie:["Linie","vpwLinie","L"],pfeil:["Pfeil","vpwPfeil","A"],rechteck:["Rechteck","vpwRechteck","R"],text:["Text","vpwText","T"],symbol:["Betriebsmittel","vpwSymbol","B"],radierer:["Radierer","vpwRadierer","E"]};
const VPN_TYP={leitung:"Leitung",sz:"Schaltzeichen",text:"Text",skizze:"Freihand",marker:"Textmarker",linie:"Linie",pfeil:"Pfeil",rechteck:"Rechteck",wolke:"Änderungswolke",symbol:"Betriebsmittel"};
(()=>{ let st={}; try{ st=JSON.parse(localStorage.getItem("irrgang_vp_stil")||"{}")||{}; }catch(e){}
  VP.stil={farbe:VPN_FARBE.some(x=>x[0]===st.farbe)?st.farbe:"rot",dicke:VPN_DICKE.some(x=>x[0]===st.dicke)?st.dicke:"mittel"}; VP.symWahl=st.sym||"sd"; VP.nsel=new Set(); VP.msel=new Set(); })();
const vpnStilMerk=()=>{ try{ localStorage.setItem("irrgang_vp_stil",JSON.stringify({...VP.stil,sym:VP.symWahl})); }catch(e){} };
let VPN_CLIP=null;
const vpnAlle=key=>pnEintraege(vpNotizId(key||vpBlattKey())).filter(e=>!e.deleted);
const vpnGet=id=>{ const e=DB.planeintraege&&DB.planeintraege.get(id); return e&&!e.deleted?e:null; };
const r1=v=>Math.round(v*10)/10, rS=v=>Math.round(v*2)/2;

/* ---- Geometrie ---- */
function vpnBox(e){ if(e.typ==="leitung"||e.typ==="sz") return vpcBox(e); const d=(VPN_DICKE.find(x=>x[0]===e.dicke)||VPN_DICKE[1])[2];
  if(e.typ==="text"){ const gr=+e.gr||3.5, Z=String(e.text||"").split("\n"), w=Math.max(...Z.map(z=>z.length),1)*gr*.56, h=Z.length*gr*1.28, p=e.rahmen?1.4:0; return {x:e.x-p,y:e.y-gr*.95-p,w:w+2*p,h:h+2*p-gr*.28}; }
  if(e.typ==="skizze"||e.typ==="marker"){ const P=e.pts||[[0,0]], xs=P.map(q=>q[0]), ys=P.map(q=>q[1]), p=e.typ==="marker"?1.8:d; return {x:Math.min(...xs)-p,y:Math.min(...ys)-p,w:Math.max(...xs)-Math.min(...xs)+2*p,h:Math.max(...ys)-Math.min(...ys)+2*p}; }
  if(e.typ==="linie"||e.typ==="pfeil") return {x:Math.min(e.x1,e.x2)-1,y:Math.min(e.y1,e.y2)-1,w:Math.abs(e.x2-e.x1)+2,h:Math.abs(e.y2-e.y1)+2};
  if(e.typ==="rechteck"||e.typ==="wolke") return {x:Math.min(e.x,e.x+e.w),y:Math.min(e.y,e.y+e.h),w:Math.abs(e.w),h:Math.abs(e.h)};
  if(e.typ==="symbol"){ const s=+e.gr||1; return {x:e.x-3.4*s,y:e.y-.4*s,w:6.8*s,h:(e.text?11.5:8.4)*s}; }
  return {x:+e.x||0,y:+e.y||0,w:4,h:4}; }
function vpnWolkePfad(b){ const r=2.2, n=v=>Math.max(1,Math.round(v/(2*r))); let s=`M${b.x} ${b.y}`;
  const kante=(x1,y1,x2,y2)=>{ const k=n(Math.hypot(x2-x1,y2-y1)); for(let i=1;i<=k;i++){ const x=x1+(x2-x1)*i/k, y=y1+(y2-y1)*i/k, rr=Math.hypot(x2-x1,y2-y1)/k/2; s+=` A${rr.toFixed(2)} ${rr.toFixed(2)} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`; } };
  kante(b.x,b.y,b.x+b.w,b.y); kante(b.x+b.w,b.y,b.x+b.w,b.y+b.h); kante(b.x+b.w,b.y+b.h,b.x,b.y+b.h); kante(b.x,b.y+b.h,b.x,b.y); return s+"Z"; }
const vpnPfeilKopf=(x1,y1,x2,y2,c,d)=>{ const a=Math.atan2(y2-y1,x2-x1), l=2.6+d*1.5, w=.45; return `<path d="M${x2} ${y2} L${r1(x2-l*Math.cos(a-w))} ${r1(y2-l*Math.sin(a-w))} L${r1(x2-l*Math.cos(a+w))} ${r1(y2-l*Math.sin(a+w))}Z" fill="${c}"/>`; };
/* ---- Zeichnen eines Objekts ---- */
function vpnForm(e,c){ const d=(VPN_DICKE.find(x=>x[0]===e.dicke)||VPN_DICKE[1])[2], st=`fill="none" stroke="${c}" stroke-width="${d}" stroke-linecap="round" stroke-linejoin="round"`;
  switch(e.typ){
    case "leitung": case "sz": return vpcForm(e);
    case "text":{ const gr=+e.gr||3.5, Z=String(e.text||"").split("\n"), b=vpnBox(e);
      return (e.rahmen?`<rect x="${r1(b.x)}" y="${r1(b.y)}" width="${r1(b.w)}" height="${r1(b.h)}" rx=".6" fill="#fff" stroke="${c}" stroke-width=".35"/>`:"")+`<text x="${e.x}" y="${e.y}" font-size="${gr}" font-weight="${e.fett===false?400:700}" fill="${c}" font-family="Arial, Helvetica, sans-serif">${Z.map((z,i)=>`<tspan x="${e.x}" dy="${i?gr*1.28:0}">${esc(z)||" "}</tspan>`).join("")}</text>`; }
    case "skizze": return `<path d="${vpnGlatt(e.pts)}" fill="none" stroke="${c}" stroke-width="${r1(d*(e.pr?.55+e.pr:1)*100)/100}" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "marker": return `<path d="${vpnGlatt(e.pts)}" fill="none" stroke="${c}" stroke-opacity=".38" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "linie": return `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" ${st}/>`;
    case "pfeil": return `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" ${st}/>`+vpnPfeilKopf(e.x1,e.y1,e.x2,e.y2,c,d);
    case "rechteck":{ const b=vpnBox(e); return `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" ${e.fuell?`fill="${c}" fill-opacity=".1"`:`fill="none"`} stroke="${c}" stroke-width="${d}"/>`; }
    case "wolke": return `<path d="${vpnWolkePfad(vpnBox(e))}" ${st}/>`;
    case "symbol":{ const s=+e.gr||1; return `<g transform="translate(${e.x} ${e.y}) scale(${s})">${VPG.verbraucher(0,0,e.sym||"sd")}</g>`+(e.text?`<text x="${e.x}" y="${r1(e.y+10.6*s)}" font-size="${r1(1.9*s)}" text-anchor="middle" fill="#111" font-family="Arial, Helvetica, sans-serif">${esc(e.text)}</text>`:""); }
  } return ""; }
/* Alle Objekte eines Blatts – am Bildschirm mit Trefferflächen und Auswahlrahmen */
function vpnSvg(key){ const E=vpnAlle(key).sort((a,b)=>(a.z||0)-(b.z||0)||(a.created||0)-(b.created||0)); if(!E.length) return "";
  const schirm=!!VP._schirm, farbig=VP.farbe||schirm;
  const col=e=>{ const c=vpnFarbe(e.farbe||(e.typ==="marker"?"gelb":"rot")); return farbig?c:(e.typ==="marker"?"#9A9A9A":"#111"); };
  let s=`<g class="vp-notiz">`, sel="";
  E.forEach(e=>{ const b=vpnBox(e);
    const hit=!schirm?"":(e.typ==="rechteck"||e.typ==="wolke")?`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="3" pointer-events="stroke"/>`
      :(e.typ==="linie"||e.typ==="pfeil")?`<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="#000" stroke-opacity="0" stroke-width="3" pointer-events="stroke"/>`
      :e.typ==="skizze"||e.typ==="marker"||e.typ==="leitung"?`<polyline points="${(e.pts||[]).map(q=>q.join(",")).join(" ")}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="3" pointer-events="stroke"/>`
      :`<rect x="${b.x-.6}" y="${b.y-.6}" width="${b.w+1.2}" height="${b.h+1.2}" fill="#000" fill-opacity="0" pointer-events="all"/>`;
    s+=`<g${schirm?` data-vpn="${esc(e.id)}" class="vpn"`:""}>${vpnForm(e,col(e))}${hit}</g>`;
    if(schirm&&VP.nsel.has(e.id)){ const B=(e.typ==="linie"||e.typ==="pfeil")?null:b, hs=VP.grob?3.6:2;
      sel+=`<g class="vpn-sel" data-vpns="${esc(e.id)}">${B?`<rect x="${r1(B.x-.8)}" y="${r1(B.y-.8)}" width="${r1(B.w+1.6)}" height="${r1(B.h+1.6)}" fill="none" stroke="#1F6FEB" stroke-width=".3" stroke-dasharray="1.2 .8" pointer-events="none"/>`:""}
        ${(e.typ==="linie"||e.typ==="pfeil")?[1,2].map(i=>`<circle data-vph="${esc(e.id)}" data-ende="${i}" cx="${e["x"+i]}" cy="${e["y"+i]}" r="${VP.grob?2:1.2}" fill="#fff" stroke="#1F6FEB" stroke-width=".35" style="cursor:crosshair"/>`).join("")
          :VP.nsel.size===1&&e.typ!=="skizze"&&e.typ!=="marker"?`<rect data-vph="${esc(e.id)}" x="${r1(B.x+B.w+.8-hs/2)}" y="${r1(B.y+B.h+.8-hs/2)}" width="${hs}" height="${hs}" fill="#fff" stroke="#1F6FEB" stroke-width=".35" style="cursor:nwse-resize"/>`:""}</g>`; } });
  return s+(typeof vpcKnoten==="function"?vpcKnoten(E):"")+sel+"</g>"; }

/* ---- Speichern ---- */
function vpnNeu(o){ if(!vpDarfTyp(o&&o.typ)) return null; const E=vpnAlle(), z=E.reduce((m,x)=>Math.max(m,x.z||0),0)+1;
  const r={id:uid(),planId:vpNotizId(vpBlattKey()),gw:"strom",z,...o}; saveRec("planeintraege",r,true); return r; }
function vpnSetz(id,f){ const e=vpnGet(id); if(!e||!vpDarfTyp(e.typ)) return; f(e); saveRec("planeintraege",e); }
function vpnLoeschen(ids){ const L=[...(ids||VP.nsel)].filter(id=>{ const e=vpnGet(id); return e&&vpDarfTyp(e.typ); }); if(!L.length) return; L.forEach(id=>vpnSetz(id,e=>{ e.deleted=true; })); VP.nsel.clear(); render(); toast(L.length===1?"Objekt gelöscht – Strg+Z holt es zurück":`${L.length} Objekte gelöscht – Strg+Z holt sie zurück`); }
function vpnVersch(e,dx,dy){ if(e.typ==="skizze"||e.typ==="marker"||e.typ==="leitung") e.pts=e.pts.map(q=>[r1(q[0]+dx),r1(q[1]+dy)]);
  else if(e.typ==="linie"||e.typ==="pfeil"){ e.x1=r1(e.x1+dx); e.y1=r1(e.y1+dy); e.x2=r1(e.x2+dx); e.y2=r1(e.y2+dy); } else { e.x=r1(e.x+dx); e.y=r1(e.y+dy); } }
const vpnKopie=e=>{ const o=JSON.parse(JSON.stringify(e)); ["id","planId","created","updated","by","createdBy","updatedBy","deleted","_v"].forEach(k=>delete o[k]); return o; };
function vpnKopieren(aus){ const L=[...VP.nsel].map(vpnGet).filter(Boolean); if(!L.length) return false; VPN_CLIP={art:"obj",L:L.map(vpnKopie)}; if(aus) vpnLoeschen(L.map(e=>e.id)); else toast(L.length===1?"Kopiert":`${L.length} Objekte kopiert`); return true; }
function vpnEinfuegen(p){ if(!VPN_CLIP||VPN_CLIP.art!=="obj"||!vpDarf()) return false; const B=VPN_CLIP.L.map(vpnBox), x0=Math.min(...B.map(b=>b.x)), y0=Math.min(...B.map(b=>b.y));
  const dx=p?p[0]-x0:5, dy=p?p[1]-y0:5; VP.nsel.clear();
  VPN_CLIP.L.forEach(o=>{ const e=JSON.parse(JSON.stringify(o)); vpnVersch(e,dx,dy); const r=vpnNeu(e); if(r) VP.nsel.add(r.id); });
  if(!p) VPN_CLIP.L.forEach(o=>vpnVersch(o,5,5)); VP.sel=null; VP.msel.clear(); render(); return true; }
function vpnDuplizieren(){ const L=[...VP.nsel].map(vpnGet).filter(Boolean); if(!L.length) return; VP.nsel.clear(); L.forEach(e=>{ const o=vpnKopie(e); vpnVersch(o,5,5); const r=vpnNeu(o); if(r) VP.nsel.add(r.id); }); render(); }
function vpnEbene(vorne){ const E=vpnAlle(), mx=Math.max(0,...E.map(x=>x.z||0)), mn=Math.min(0,...E.map(x=>x.z||0)); [...VP.nsel].forEach(id=>vpnSetz(id,e=>{ e.z=vorne?mx+1:mn-1; })); render(); }

/* ---- Werkzeuge: Zeichnen mit der Maus oder dem Stift ---- */
const VPN_ZEICHNEN=["stift","marker","linie","pfeil","rechteck","wolke"];
/* Freihand glätten: Kurven durch die Mitten der Punkte – sieht aus wie mit dem Stift gezogen, nicht eckig */
function vpnGlatt(P){ if(!P||!P.length) return ""; if(P.length<3) return `M${P.map(q=>q[0]+" "+q[1]).join(" L")}`; let d=`M${P[0][0]} ${P[0][1]}`;
  for(let i=1;i<P.length-1;i++) d+=` Q${P[i][0]} ${P[i][1]} ${r1((P[i][0]+P[i+1][0])/2)} ${r1((P[i][1]+P[i+1][1])/2)}`; const l=P[P.length-1]; return d+` L${l[0]} ${l[1]}`; }
/* Stift, Touch, Leertaste: wer was darf (Stiftmonitor: Finger verschiebt, Stift zeichnet) */
const vpnNurSchieben=e=>VP.leertaste||(e.pointerType==="touch"&&VP.stiftDa);
let VPN_RAD=null;
let VPN_Z=null, VPN_M=null, VPN_LETZT=null, VPN_DOP=null;
const vpnDarfSel=()=>VP.nsel.size>0&&[...VP.nsel].every(id=>vpDarfTyp((vpnGet(id)||{}).typ));
/* Stift/Textmarker: am Ende kurz stillhalten macht den Strich gerade (wie in iPad-Notizen).
   Geschlossene Form → Rechteck. Danach kann man noch weiterziehen; nahe 0/45/90° rastet die Richtung ein. */
function vpnWinkel(a,p){ const dx=p[0]-a[0], dy=p[1]-a[1], L=Math.hypot(dx,dy); if(L<.5) return p; const g=Math.atan2(dy,dx)*180/Math.PI, k=Math.round(g/45)*45;
  if(Math.abs(g-k)>7) return [r1(p[0]),r1(p[1])]; const w=k*Math.PI/180; return [r1(a[0]+L*Math.cos(w)),r1(a[1]+L*Math.sin(w))]; }
function vpnHalteUhr(z,p){ if(z.gerade) return; if(z.anker&&Math.hypot(p[0]-z.anker[0],p[1]-z.anker[1])<1) return; z.anker=p; clearTimeout(z.uhr);
  z.uhr=setTimeout(()=>{ if(VPN_Z===z&&!z.gerade) vpnGerade(z); },500); }
function vpnGerade(z){ const P=z.pts; if(P.length<3) return; let L=0; for(let i=1;i<P.length;i++) L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); if(L<4) return;
  const xs=P.map(q=>q[0]), ys=P.map(q=>q[1]), x=Math.min(...xs), y=Math.min(...ys), w=Math.max(...xs)-x, h=Math.max(...ys)-y, a=P[0], b=P[P.length-1];
  if(z.w==="stift"&&w>=4&&h>=4&&Math.hypot(b[0]-a[0],b[1]-a[1])<Math.max(w,h)*.25){ z.gerade={art:"rechteck",x:r1(x),y:r1(y),w:r1(w),h:r1(h)}; z.el.setAttribute("d",`M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${-r1(w)}Z`); }
  else { z.gerade={art:"linie",a:[r1(a[0]),r1(a[1])],b:vpnWinkel(a,b)}; z.el.setAttribute("d",`M${z.gerade.a.join(" ")} L${z.gerade.b.join(" ")}`); }
  z.el.style.transition="opacity .12s"; z.el.style.opacity=".55"; setTimeout(()=>{ if(z.el) z.el.style.opacity=""; },120); }
const vpnSvgEl=()=>document.querySelector("#vpBlatt svg");
const vpnNS=t=>document.createElementNS("http://www.w3.org/2000/svg",t);
function vpnFang(p,start,shift,typ){ let [x,y]=typeof vpcFang==="function"?vpcFang(p,{ohneObj:shift}):[rS(p[0]),rS(p[1])]; if(shift&&start){ const dx=x-start[0], dy=y-start[1];
    if(typ==="rechteck"||typ==="wolke"){ const m=Math.max(Math.abs(dx),Math.abs(dy)); x=start[0]+Math.sign(dx||1)*m; y=start[1]+Math.sign(dy||1)*m; }
    else { const a=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*(Math.PI/4), l=Math.hypot(dx,dy); x=r1(start[0]+l*Math.cos(a)); y=r1(start[1]+l*Math.sin(a)); } } return [x,y]; }
document.addEventListener("pointerdown",e=>{ if(nav.v!=="vplan") return; if(e.pointerType==="pen") VP.stiftDa=true; VP.grob=e.pointerType!=="mouse";
  const radEnde=e.pointerType==="pen"&&(e.button===5||(e.buttons&32));
  if((e.button!==0&&!radEnde)||!e.target.closest||!e.target.closest("#vpBlatt svg")||(VP_PTR&&VP_PTR.size>1)||vpnNurSchieben(e)) return;
  const w=radEnde?"radierer":VP.werk, p=vpPunkt(e); if(!p) return;
  /* Radierer: über Objekte wischen löscht sie (auch das Radier-Ende des Stifts) */
  if(w==="radierer"){ if(!vpDarfWerk(w)) return; e.preventDefault(); e.stopPropagation(); VP_ZIEH=null; VPN_RAD={ids:new Set()}; vpnRadiere(e); try{ e.target.setPointerCapture(e.pointerId); }catch(x){} return; }
  /* Text und Symbol: ein Klick setzt das Objekt */
  if(w==="text"){ if(!vpDarfWerk(w)) return; e.preventDefault(); e.stopPropagation(); const t=e.target.closest("[data-vpn]"); const alt=t&&vpnGet(t.dataset.vpn); if(alt&&alt.typ==="text"){ vpnTextEdit(alt.id); return; } vpnTextEdit(null,[rS(p[0]),rS(p[1])]); return; }
  if(w==="symbol"){ if(!vpDarf()) return; e.preventDefault(); e.stopPropagation(); const r=vpnNeu({typ:"symbol",sym:VP.symWahl,x:rS(p[0]),y:rS(p[1]),gr:1.4}); if(r){ VP.nsel=new Set([r.id]); render(); } return; }
  if(VPN_ZEICHNEN.includes(w)){ if(!vpDarfWerk(w)) return; e.preventDefault(); e.stopPropagation(); const svg=vpnSvgEl(), c=vpnFarbe(w==="marker"?(VP.stil.farbe==="rot"?"gelb":VP.stil.farbe):VP.stil.farbe), d=(VPN_DICKE.find(x=>x[0]===VP.stil.dicke)||VPN_DICKE[1])[2];
    let el; if(w==="stift"||w==="marker"){ el=vpnNS("path"); el.setAttribute("fill","none"); el.setAttribute("stroke",c); el.setAttribute("stroke-width",w==="marker"?3.4:d*(e.pointerType==="pen"&&e.pressure?.55+e.pressure:1)); if(w==="marker") el.setAttribute("stroke-opacity",".38"); el.setAttribute("stroke-linecap","round"); el.setAttribute("stroke-linejoin","round"); el.setAttribute("d",`M${p[0]} ${p[1]}`); }
    else if(w==="linie"||w==="pfeil"){ el=vpnNS("line"); el.setAttribute("stroke",c); el.setAttribute("stroke-width",d); el.setAttribute("stroke-linecap","round"); }
    else { el=vpnNS("path"); el.setAttribute("fill","none"); el.setAttribute("stroke",c); el.setAttribute("stroke-width",d); }
    svg.appendChild(el); const s0=vpnFang(p); VPN_Z={w,el,start:s0,pts:[p],ende:s0,c,d,stift:e.pointerType==="pen",pr:e.pointerType==="pen"&&e.pressure?[e.pressure]:[]}; if(w==="stift"||w==="marker") vpnHalteUhr(VPN_Z,p); try{ e.target.setPointerCapture(e.pointerId); }catch(x){} return; }
  /* Auswählen: Objekt anfassen, Größe ändern, Auswahlrechteck mit Umschalt */
  if(w!=="hand") return;
  /* Doppelklick selbst erkennen – der erste Klick baut das Blatt neu auf, ein echtes dblclick käme dann nicht an */
  { const ziel=e.target.closest("[data-vpz],[data-vpn],[data-vpk]"), key=ziel?(ziel.dataset.vpz?`z:${ziel.dataset.vpk}:${ziel.dataset.vpz}`:ziel.dataset.vpn?"n:"+ziel.dataset.vpn:"k:"+ziel.dataset.vpk):`l:${Math.round(p[0]/3)}:${Math.round(p[1]/3)}`, jetzt=Date.now();
    const dop=VPN_LETZT&&VPN_LETZT.key===key&&jetzt-VPN_LETZT.t<450; VPN_LETZT={key,t:jetzt};
    VPN_DOP=dop&&!e.shiftKey?{ziel,p,x:e.clientX,y:e.clientY}:null; if(VPN_DOP) VPN_LETZT=null; }
  const h=e.target.closest("[data-vph]"); if(h&&vpDarfTyp((vpnGet(h.dataset.vph)||{}).typ)){ e.preventDefault(); e.stopPropagation(); VP_ZIEH=null; const o=vpnGet(h.dataset.vph); if(!o) return; VPN_M={art:"groesse",id:o.id,ende:h.dataset.ende,start:p,orig:JSON.parse(JSON.stringify(o))}; return; }
  const t=e.target.closest("[data-vpn]");
  if(t){ e.preventDefault(); e.stopPropagation(); VP_ZIEH=null; const id=t.dataset.vpn; let neu=false;
    if(e.shiftKey||e.ctrlKey||e.metaKey){ if(VP.nsel.has(id)) VP.nsel.delete(id); else VP.nsel.add(id); neu=true; }
    else if(!VP.nsel.has(id)){ VP.nsel=new Set([id]); neu=true; }
    if(VP.sel||VP.msel.size){ VP.sel=null; VP.msel.clear(); neu=true; }
    VPN_M={art:"zug",start:p,ids:[...VP.nsel],orig:[...VP.nsel].map(i=>vpnGet(i)).filter(Boolean).map(x=>JSON.parse(JSON.stringify(x))),neu,zog:false}; return; }
  if(e.shiftKey){ e.preventDefault(); e.stopPropagation(); VP_ZIEH=null; const svg=vpnSvgEl(), el=vpnNS("rect"); el.setAttribute("fill","#1F6FEB"); el.setAttribute("fill-opacity",".08"); el.setAttribute("stroke","#1F6FEB"); el.setAttribute("stroke-width",".3"); el.setAttribute("stroke-dasharray","1.2 .8"); svg.appendChild(el); VPN_M={art:"rahmen",start:p,el}; return; }
},true);
document.addEventListener("pointermove",e=>{ if(nav.v!=="vplan") return; if(VPN_RAD){ vpnRadiere(e); return; } const p=(VPN_Z||VPN_M)&&vpPunkt(e); if(!p) return;
  if(VPN_Z){ const z=VPN_Z;
    if(z.w==="stift"||z.w==="marker"){ if(z.gerade){ if(z.gerade.art==="linie"){ z.gerade.b=vpnWinkel(z.gerade.a,p); z.el.setAttribute("d",`M${z.gerade.a.join(" ")} L${z.gerade.b.join(" ")}`); } return; }
      vpnHalteUhr(z,p); const l=z.pts[z.pts.length-1]; if(Math.hypot(p[0]-l[0],p[1]-l[1])<(z.stift?.3:.45)) return; z.pts.push(p); if(z.stift&&e.pressure) z.pr.push(e.pressure); z.el.setAttribute("d",vpnGlatt(z.pts)); return; }
    const q=vpnFang(p,z.start,e.shiftKey,z.w); z.ende=q; const [x1,y1]=z.start, [x2,y2]=q;
    if(z.w==="linie"||z.w==="pfeil"){ z.el.setAttribute("x1",x1); z.el.setAttribute("y1",y1); z.el.setAttribute("x2",x2); z.el.setAttribute("y2",y2); }
    else { const b={x:Math.min(x1,x2),y:Math.min(y1,y2),w:Math.abs(x2-x1),h:Math.abs(y2-y1)}; z.el.setAttribute("d",z.w==="wolke"&&b.w>3&&b.h>3?vpnWolkePfad(b):`M${b.x} ${b.y}h${b.w}v${b.h}h${-b.w}Z`); } return; }
  const m=VPN_M;
  if(m.art==="zug"){ const dx=p[0]-m.start[0], dy=p[1]-m.start[1]; if(!m.zog&&Math.hypot(dx,dy)<.8) return; if(!vpDarf()&&!(m.ids||[]).every(id=>vpDarfTyp((vpnGet(id)||{}).typ))) return; m.zog=true; { const gs=typeof VPC!=="undefined"&&VPC.rfang?2.5:.5; m.d=[Math.round(dx/gs)*gs,Math.round(dy/gs)*gs]; }
    m.ids.forEach(id=>document.querySelectorAll(`#vpBlatt [data-vpn="${CSS.escape(id)}"],#vpBlatt [data-vpns="${CSS.escape(id)}"]`).forEach(el=>el.setAttribute("transform",`translate(${m.d[0]} ${m.d[1]})`))); return; }
  if(m.art==="rahmen"){ const [x1,y1]=m.start; m.el.setAttribute("x",Math.min(x1,p[0])); m.el.setAttribute("y",Math.min(y1,p[1])); m.el.setAttribute("width",Math.abs(p[0]-x1)); m.el.setAttribute("height",Math.abs(p[1]-y1)); m.ende=p; return; }
  if(m.art==="groesse"){ const o=JSON.parse(JSON.stringify(m.orig)), dx=p[0]-m.start[0], dy=p[1]-m.start[1];
    if(o.typ==="linie"||o.typ==="pfeil"){ const q=vpnFang(p,m.ende==="1"?[o.x2,o.y2]:[o.x1,o.y1],e.shiftKey,o.typ); o["x"+m.ende]=q[0]; o["y"+m.ende]=q[1]; }
    else if(o.typ==="rechteck"||o.typ==="wolke"){ o.w=rS(o.w+dx); o.h=rS(o.h+dy); }
    else if(o.typ==="text"){ const b=vpnBox(m.orig); o.gr=Math.max(1.5,Math.min(14,r1((+m.orig.gr||3.5)*(b.w+dx)/Math.max(1,b.w)))); }
    else if(o.typ==="symbol"){ const b=vpnBox(m.orig); o.gr=Math.max(.5,Math.min(6,Math.round((+m.orig.gr||1)*(b.h+dy)/Math.max(1,b.h)*10)/10)); }
    m.neu=o; const g=document.querySelector(`#vpBlatt [data-vpn="${CSS.escape(o.id)}"]`); if(g){ g.innerHTML=vpnForm(o,vpnFarbe(o.farbe||(o.typ==="marker"?"gelb":"rot"))); } } },true);
document.addEventListener("pointerup",e=>{ if(nav.v!=="vplan") return;
  if(VPN_RAD){ const r=VPN_RAD; VPN_RAD=null; VP.zog=Date.now(); if(r.ids.size) vpnLoeschen([...r.ids]); return; }
  /* zweiter Klick ohne Bewegung = Doppelklick */
  if(VPN_DOP){ const d=VPN_DOP; VPN_DOP=null; if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<5){ VPN_M=null; VP_ZIEH=null; VP.zog=Date.now(); setTimeout(()=>vpDoppel(d.ziel,d.p),0); return; } }
  if(VPN_Z){ const z=VPN_Z; VPN_Z=null; z.el.remove(); const [x1,y1]=z.start, [x2,y2]=z.ende, base={farbe:z.w==="marker"?(VP.stil.farbe==="rot"?"gelb":VP.stil.farbe):VP.stil.farbe,dicke:VP.stil.dicke};
    clearTimeout(z.uhr);
    if(z.gerade){ const g=z.gerade; if(g.art==="rechteck") vpnNeu({typ:"rechteck",x:g.x,y:g.y,w:g.w,h:g.h,...base});
      else if(Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1])>=1) vpnNeu(z.w==="stift"?{typ:"linie",x1:g.a[0],y1:g.a[1],x2:g.b[0],y2:g.b[1],...base}:{typ:"marker",pts:[g.a,g.b],...base}); }
    else if((z.w==="stift"||z.w==="marker")&&z.pts.length>1){ const o={typ:z.w==="stift"?"skizze":"marker",pts:z.pts,...base}; if(z.pr.length) o.pr=Math.round(z.pr.reduce((a,b)=>a+b,0)/z.pr.length*100)/100; vpnNeu(o); }
    else if((z.w==="linie"||z.w==="pfeil")&&Math.hypot(x2-x1,y2-y1)>=1) vpnNeu({typ:z.w,x1,y1,x2,y2,...base});
    else if((z.w==="rechteck"||z.w==="wolke")&&Math.abs(x2-x1)>=2&&Math.abs(y2-y1)>=2) vpnNeu({typ:z.w,x:Math.min(x1,x2),y:Math.min(y1,y2),w:Math.abs(x2-x1),h:Math.abs(y2-y1),...base});
    render(); return; }
  if(!VPN_M) return; const m=VPN_M; VPN_M=null;
  if(m.art==="zug"){ if(m.zog&&m.d&&(m.d[0]||m.d[1])){ m.ids.forEach(id=>vpnSetz(id,x=>vpnVersch(x,m.d[0],m.d[1]))); VP.zog=Date.now(); render(); } else if(m.neu) render(); return; }
  if(m.art==="rahmen"){ m.el.remove(); if(!m.ende||(Math.abs(m.ende[0]-m.start[0])<1.5&&Math.abs(m.ende[1]-m.start[1])<1.5)) return; VP.zog=Date.now(); const R={x:Math.min(m.start[0],m.ende[0]),y:Math.min(m.start[1],m.ende[1])}; R.w=Math.abs(m.ende[0]-m.start[0]); R.h=Math.abs(m.ende[1]-m.start[1]);
    const in_=b=>b.x<R.x+R.w&&b.x+b.w>R.x&&b.y<R.y+R.h&&b.y+b.h>R.y;
    vpnAlle().forEach(x=>{ if(in_(vpnBox(x))) VP.nsel.add(x.id); });
    /* Abgänge im Rahmen: Mehrfachauswahl */
    const svg=vpnSvgEl(); if(svg) svg.querySelectorAll("rect[data-vpk]:not([data-vpz])").forEach(r=>{ const b={x:+r.getAttribute("x"),y:+r.getAttribute("y"),w:+r.getAttribute("width"),h:+r.getAttribute("height")}; if(in_(b)) VP.msel.add(r.dataset.vpk); });
    if(VP.msel.size===1&&!VP.nsel.size){ VP.sel=[...VP.msel][0]; VP.msel.clear(); } else if(VP.msel.size) VP.sel=null;
    if(VP.nsel.size||VP.msel.size||VP.sel) VP.panel=true; render(); return; }
  if(m.art==="groesse"){ if(m.neu){ const n=m.neu; vpnSetz(n.id,x=>{ ["x1","y1","x2","y2","w","h","gr"].forEach(k=>{ if(n[k]!=null) x[k]=n[k]; }); }); } VP.zog=Date.now(); render(); return; } },true);
function vpnRadiere(e){ const el=document.elementFromPoint(e.clientX,e.clientY), g=el&&el.closest&&el.closest("#vpBlatt [data-vpn]"); if(!g||VPN_RAD.ids.has(g.dataset.vpn)) return; VPN_RAD.ids.add(g.dataset.vpn); g.style.opacity=".15"; }
/* Klick ins Leere hebt die Auswahl auf */
document.addEventListener("click",e=>{ if(nav.v!=="vplan"||VP.werk!=="hand"||!e.target.closest||!e.target.closest("#vpB")) return; if(VP.zog&&Date.now()-VP.zog<400) return;
  if(e.target.closest("[data-vpn],[data-vph],[data-vpk],[data-vpp]")) return; if(VP.nsel.size||VP.msel.size){ VP.nsel.clear(); VP.msel.clear(); render(); } },true);

/* ---- Text direkt auf dem Blatt schreiben ---- */
let VPN_ED=null;
function vpnEdWeg(speichern){ const ed=VPN_ED; if(!ed) return; VPN_ED=null; const t=ed.el.value.replace(/\s+$/,""); ed.el.remove();
  if(speichern){ if(ed.id){ if(!t) vpnLoeschen([ed.id]); else { vpnSetz(ed.id,x=>{ x.text=t; }); render(); } }
    else if(t){ const r=vpnNeu({typ:"text",x:ed.p[0],y:ed.p[1],text:t,gr:(VPN_GROESSE[1])[2],farbe:VP.stil.farbe,fett:true}); if(r){ VP.nsel=new Set([r.id]); } render(); } } }
function vpnTextEdit(id,p){ vpnEdWeg(true); const svg=vpnSvgEl(), b=document.getElementById("vpB"); if(!svg||!b) return; const alt=id&&vpnGet(id);
  const gr=alt?+alt.gr||3.5:VPN_GROESSE[1][2], x=alt?alt.x:p[0], y=alt?alt.y:p[1], m=(typeof vpCTM==="function"?vpCTM(svg):svg.getScreenCTM()), br=b.getBoundingClientRect(); if(!m) return;
  const pt=new DOMPoint(x,y-gr*.95).matrixTransform(m), px=gr*m.a;
  const el=document.createElement("textarea"); el.className="vpn-ed"; el.value=alt?alt.text||"":""; el.rows=Math.max(1,(el.value.match(/\n/g)||[]).length+1);
  Object.assign(el.style,{left:(pt.x-br.left-4)+"px",top:(pt.y-br.top-3)+"px",fontSize:Math.max(11,px)+"px",lineHeight:"1.28",color:vpnFarbe(alt?alt.farbe:VP.stil.farbe),fontWeight:alt&&alt.fett===false?"400":"700",minWidth:Math.max(140,px*8)+"px"});
  b.appendChild(el); VPN_ED={el,id:alt?alt.id:null,p:[x,y]};
  if(alt){ const g=svg.querySelector(`[data-vpn="${CSS.escape(alt.id)}"]`); if(g) g.style.opacity=".15"; }
  const groesse=()=>{ el.rows=Math.max(1,el.value.split("\n").length); el.style.width=Math.max(140,Math.max(...el.value.split("\n").map(z=>z.length))*px*.62+24)+"px"; }; groesse();
  el.addEventListener("input",groesse); el.addEventListener("keydown",ev=>{ ev.stopPropagation(); if(ev.key==="Escape"){ ev.preventDefault(); vpnEdWeg(false); render(); }
    else if(ev.key==="Enter"&&!ev.shiftKey){ ev.preventDefault(); vpnEdWeg(true); } });
  el.addEventListener("blur",()=>setTimeout(()=>{ if(VPN_ED&&VPN_ED.el===el) vpnEdWeg(true); },0));
  setTimeout(()=>{ el.focus(); el.setSelectionRange(el.value.length,el.value.length); },0); }

/* ---- Werte der Abgangstabelle direkt im Plan ändern (Doppelklick oder F2) ---- */
const VPZ_FELD={w:"Kabel-BMK",kab:"Leitung",laenge:"Länge in m",abg:"Abgang-BMK",bez:"Bezeichnung",t2:"Ort / zweite Zeile"};
let VPZ=null;
function vpZelleWeg(speichern,weiter){ const z=VPZ; if(!z) return; VPZ=null; const w=z.el.value.trim(); z.box.remove(); if(!speichern) return;
  const k=VP.M&&VP.M.kreise.find(x=>x.id===z.id); if(!k) return; const alt=z.alt; if(w!==alt){ VP.sel=z.id;
    if(z.feld==="bez") vpSetzBez(z.id,w); else vpSetzSk(z.feld==="kab"?"leitung":z.feld,w); }
  if(weiter){ const K=VP.M.kreise, i=K.findIndex(x=>x.id===z.id); for(let j=i+weiter;j>=0&&j<K.length;j+=weiter){ if(document.querySelector(`#vpBlatt [data-vpk="${CSS.escape(K[j].id)}"][data-vpz="${z.feld}"]`)){ VP.sel=K[j].id; render(); setTimeout(()=>vpZelle(K[j].id,z.feld),0); return; } } } }
function vpZelleWert(k,feld){ return feld==="w"?(k.vp.w||""):feld==="kab"?(k.kabRoh||""):feld==="laenge"?(k.m!=null?String(k.m).replace(".",","):""):feld==="abg"?(k.vp.abg||""):feld==="bez"?(k.bez||""):feld==="t2"?(k.vp.t2||""):""; }
function vpZelle(id,feld){ vpZelleWeg(true); if(!vpDarf()) return; const k=VP.M&&VP.M.kreise.find(x=>x.id===id); if(!k) return;
  if(feld==="sym"){ const r=document.querySelector(`#vpBlatt [data-vpk="${CSS.escape(id)}"][data-vpz="sym"]`); if(r){ const q=r.getBoundingClientRect(); vpSymMenue(q.left,q.bottom,id); } return; }
  const r=document.querySelector(`#vpBlatt [data-vpk="${CSS.escape(id)}"][data-vpz="${feld}"]`), b=document.getElementById("vpB"); if(!r||!b) return; const q=r.getBoundingClientRect(), br=b.getBoundingClientRect();
  const box=document.createElement("div"); box.className="vpz-box"; const ph={w:k.wAuto,kab:k.p3?"NYM-J 5×2,5":"NYM-J 3×1,5",laenge:"z. B. 12,5",abg:k.abg,bez:"Bezeichnung",t2:k.t2Auto||"z. B. Küche"}[feld]||"";
  box.innerHTML=`<label>${esc(k.kz)} · ${esc(VPZ_FELD[feld]||feld)}</label><input type="text" autocomplete="off" spellcheck="false" placeholder="${esc(ph)}">${feld==="kab"?`<div class="vpz-vor">${vpKabListe(k,5).map(l=>`<button type="button" data-vpzv="${esc(l)}">${esc(l.replace(/^\S+\s/,""))}</button>`).join("")}</div>`:""}<small>Enter übernehmen · Tab nächster Abgang · Esc abbrechen</small>`;
  const w=Math.max(220,q.width+40), left=Math.min(br.width-w-8,Math.max(8,q.left-br.left+q.width/2-w/2)), top=Math.min(br.height-96,Math.max(8,q.top-br.top-8));
  Object.assign(box.style,{left:left+"px",top:top+"px",width:w+"px"}); b.appendChild(box); const el=box.querySelector("input"), alt=vpZelleWert(k,feld); el.value=alt;
  if(feld==="laenge") el.inputMode="decimal";
  box.querySelectorAll("[data-vpzv]").forEach(x=>x.addEventListener("pointerdown",ev=>{ ev.preventDefault(); el.value=x.dataset.vpzv; vpZelleWeg(true); }));
  VPZ={el,box,id,feld,alt};
  el.addEventListener("keydown",ev=>{ ev.stopPropagation(); if(ev.key==="Escape"){ ev.preventDefault(); vpZelleWeg(false); } else if(ev.key==="Enter"){ ev.preventDefault(); vpZelleWeg(true); } else if(ev.key==="Tab"){ ev.preventDefault(); vpZelleWeg(true,ev.shiftKey?-1:1); } });
  el.addEventListener("blur",()=>setTimeout(()=>{ if(VPZ&&VPZ.el===el) vpZelleWeg(true); },0));
  setTimeout(()=>{ el.focus(); el.select(); },0); }
function vpSetzBez(id,wert){ if(!vpDarfAbg()) return; const L=vtL(nav.g,nav.id); if(!L) return; const e=(L.eintraege||[]).find(x=>x.id===id); if(!e) return; e.bez=String(wert||"").trim(); vtSchreiben(L); render(); }
const vpSymSvg=s=>`<svg class="ic" viewBox="-5 -1 10 10" aria-hidden="true" style="background:#fff;border-radius:4px">${VPG.verbraucher(0,0,s)}</svg>`;
/* Katalog als Menü: erst die Gruppen, dann die Symbole der Gruppe; „Zurück“ führt wieder zu den Gruppen */
function vpSymKatMenue(x,y,o){ const {akt,auto,wahl,mitAuto}=o;
  const grp=g=>kontextMenu(x,y,[{t:"Zurück",ic:"back",fn:()=>vpSymKatMenue(x,y,o)},"-",...g.s.map(([s,t])=>({t,svg:vpSymSvg(s),an:akt===s,fn:()=>wahl(s)}))]);
  kontextMenu(x,y,[...(mitAuto?[{t:"Automatisch",svg:vpSymSvg(auto),an:!akt,fn:()=>wahl("")},{t:"Ohne Symbol",ic:"close",an:akt==="kein",fn:()=>wahl("kein")},"-"]:[]),
    ...VP_SYM_KAT.map(g=>({t:g.t,svg:vpSymSvg(g.s.some(q=>q[0]===akt)?akt:g.s[0][0]),an:g.s.some(q=>q[0]===akt),kurz:"›",fn:()=>grp(g)}))]); }
function vpSymMenue(x,y,id){ const k=VP.M&&VP.M.kreise.find(q=>q.id===id); if(!k) return;
  vpSymKatMenue(x,y,{akt:k.vp.sym||"",auto:k.symAuto,mitAuto:true,wahl:s=>{ VP.sel=id; vpSetzSk("sym",s); }}); }
/* Katalog im Eigenschaftsbereich: Suche oben, Gruppen zum Ein- und Ausklappen; offen ist anfangs die Gruppe mit dem gewählten Symbol */
function vpSymKatalog(o){ const akt=o.akt||"", btn=([s,t,,syn],sym)=>`<button type="button" ${o.attr(s)} aria-pressed="${o.an?o.an(s):akt===s}" title="${esc(t)}" data-such="${esc((t+" "+(syn||"")+" "+s).toLowerCase())}"><svg viewBox="-5 -1 10 10" aria-hidden="true">${VPG.verbraucher(0,0,sym||s)}</svg><span>${esc(t)}</span></button>`;
  const kopf=o.auto!==undefined?`<div class="vp-pik vps-oben">${btn(["","Automatisch"],o.auto||"sd")}${btn(["kein","Ohne Symbol"],"kein")}</div>`:"";
  const gr=VP_SYM_KAT.map(g=>{ const id="sym:"+g.id, hat=g.s.some(q=>q[0]===akt), auf=id in VP_SEK?VP_SEK[id]:hat;
    return `<details class="vps-grp" data-sek="${id}"${auf?" open":""}><summary>${icon("chev")}<span>${esc(g.t)}</span>${hat?`<i class="vps-pkt" title="Gewähltes Symbol"></i>`:""}<small>${g.s.length}</small></summary><div class="vp-pik">${g.s.map(q=>btn(q)).join("")}</div></details>`; }).join("");
  return `<div class="vps"><div class="vps-such">${icon("search")}<input type="search" class="vps-q" placeholder="Symbol suchen" autocomplete="off" aria-label="Symbol suchen"></div>${kopf}<div class="vps-gruppen">${gr}</div><div class="vp-pik vps-treffer" hidden></div><p class="vps-leer" hidden>Kein Symbol gefunden</p></div>`; }
document.addEventListener("input",e=>{ const el=e.target; if(!el||!el.classList||!el.classList.contains("vps-q")) return; const w=el.closest(".vps"), q=el.value.trim().toLowerCase(), T=w.querySelector(".vps-treffer"), G=w.querySelector(".vps-gruppen"), O=w.querySelector(".vps-oben"), leer=w.querySelector(".vps-leer");
  if(!q){ T.hidden=true; T.innerHTML=""; G.hidden=false; if(O) O.hidden=false; leer.hidden=true; return; }
  const B=[...G.querySelectorAll("button[data-such]")].filter(b=>b.dataset.such.includes(q)); T.innerHTML=B.map(b=>b.outerHTML).join(""); T.hidden=!B.length; G.hidden=true; if(O) O.hidden=true; leer.hidden=!!B.length; });
function vpDoppel(ziel,p){ vpnEdWeg(true); vpZelleWeg(true);
  if(ziel&&ziel.dataset.vpn){ const o=vpnGet(ziel.dataset.vpn); if(o&&o.typ==="text"&&vpDarfTyp("text")) vpnTextEdit(o.id); return; }
  if(ziel&&ziel.dataset.vpz){ VP.sel=ziel.dataset.vpk; VP.msel.clear(); VP.nsel.clear(); const f=ziel.dataset.vpz, id=ziel.dataset.vpk; if(!document.querySelector(`#vpBlatt [data-vpk="${CSS.escape(id)}"].vpk-an`)){ render(); } setTimeout(()=>vpZelle(id,f),0); return; }
  if(ziel&&ziel.dataset.vpk){ VP.sel=ziel.dataset.vpk; VP.msel.clear(); VP.panel=true; VP_SEK["abg-leitung"]=true; render(); setTimeout(()=>{ const f=document.getElementById("f_vpKab"); if(f){ f.focus(); f.select(); } },30); return; }
  if(p&&p[1]>252&&p[1]<282&&p[0]>25&&p[0]<405){ VP.sel=null; VP.msel.clear(); VP.nsel.clear(); VP.panel=true; VP_SEK["plan-ang"]=true; render(); setTimeout(()=>document.getElementById("f_vpNr")?.focus(),30); return; }
  if(p&&vpDarf()&&VP.S&&VP.S[+nav.b||0]&&VP.S[+nav.b||0].art==="frei") vpnTextEdit(null,[rS(p[0]),rS(p[1])]); }
/* ---- Mehrere Abgänge auf einmal ---- */
function vpSetzMehr(feld,wert){ if(!vpDarf()) return; const g=vtGeb(nav.g); if(!g) return; wert=String(wert??"").trim(); let n=0;
  g.stromkreise.forEach(s=>{ if(!VP.msel.has(s.id)) return; n++;
    if(feld==="leitung"){ if(wert) s.leitung=wert; else delete s.leitung; }
    else if(feld==="laenge"){ const z=parseFloat(wert.replace(",",".")); if(z>=0) s.laenge=z; else delete s.laenge; }
    else { s.vp=s.vp||{}; if(wert) s.vp[feld]=wert; else delete s.vp[feld]; if(!Object.keys(s.vp).length) delete s.vp; } });
  if(n){ ecGebSpeichern(g); render(); } }
/* Werte eines Abgangs kopieren und auf andere übertragen (Leitung, Länge, Symbol) */
function vpAbgKopieren(){ const k=VP.M&&VP.M.kreise.find(x=>x.id===VP.sel); if(!k) return false; VPN_CLIP={art:"abg",kz:k.kz,leitung:k.kabRoh||"",laenge:k.m,sym:k.vp.sym||""}; toast(`Werte von ${k.kz} kopiert – mit Strg+V auf andere Abgänge übertragen`); return true; }
function vpAbgEinfuegen(){ if(!VPN_CLIP||VPN_CLIP.art!=="abg"||!vpDarf()) return false; const ids=VP.msel.size?[...VP.msel]:VP.sel?[VP.sel]:[]; if(!ids.length) return false; const g=vtGeb(nav.g); if(!g) return false;
  g.stromkreise.forEach(s=>{ if(!ids.includes(s.id)) return; if(VPN_CLIP.leitung) s.leitung=VPN_CLIP.leitung; if(VPN_CLIP.laenge!=null) s.laenge=VPN_CLIP.laenge; if(VPN_CLIP.sym){ s.vp=s.vp||{}; s.vp.sym=VPN_CLIP.sym; } });
  ecGebSpeichern(g); render(); toast(`Werte von ${VPN_CLIP.kz} auf ${ids.length} Abgang${ids.length===1?"":"e"} übertragen`); return true; }

/* ---- Eigenschaften: Objekte und Mehrfachauswahl ---- */
function vpWzPanel(M,B,darf){
  if(VP.msel.size>1){ const K=M.kreise.filter(k=>VP.msel.has(k.id)), dis=darf?"":"disabled", gleich=f=>{ const W=[...new Set(K.map(f))]; return W.length===1?W[0]:""; };
    const akt=`<button type="button" class="vpo-q" data-act="vpwMselWeg" title="Auswahl aufheben" data-kurz="Esc">${icon("close")}</button>`;
    const leitung=`<div class="tf fl vpw-mf"><input data-vpm="leitung" value="${esc(gleich(k=>k.kabRoh||""))}" placeholder="${esc(gleich(k=>k.kabRoh||"")?"":"verschieden")}" autocomplete="off"><label>Leitung für alle</label></div>
      ${new Set(K.map(k=>!!k.p3)).size===1?vpLeitungWahl({...K[0],kabRoh:gleich(k=>k.kabRoh||"")},{akt:"vpwMehr",f:"leitung"}):`<p class="vpi-klein">1- und 3-polige Abgänge gemischt – Leitung bitte je Gruppe wählen.</p>`}
      <div class="tf fl vpw-mf"><input data-vpm="laenge" inputmode="decimal" value="${esc(gleich(k=>k.m!=null?String(k.m).replace(".",","):""))}" placeholder="verschieden" autocomplete="off"><label>Länge in m für alle (wenn bekannt)</label></div>`;
    const anschl=`<div class="lbl">Phase</div><div class="chips vp-chips">${[["","Auto"],["L1","L1"],["L2","L2"],["L3","L3"]].map(([v,t])=>`<button type="button" class="chip" data-act="vpwMehr" data-f="ph" data-v="${v}" aria-pressed="${K.every(k=>(k.vp.ph||"")===v)}">${t}</button>`).join("")}</div>
      <div class="tf fl vpw-mf"><input data-vpm="leiste" value="${esc(gleich(k=>k.vp.leiste||""))}" placeholder="je RCD-Gruppe" autocomplete="off"><label>Klemmleiste für alle</label></div>`;
    const sym=vpSymKatalog({akt:"\u0000",auto:"sd",an:v=>K.every(k=>(k.vp.sym||"")===v),attr:v=>`data-act="vpwMehr" data-f="sym" data-v="${v}"`});
    return vpPKopf("pwVt",`${K.length} Abgänge <span>ausgewählt</span>`,K.map(k=>k.kz).join(", "),akt)+`<div class="vpa-pi">
      <p class="vpi-hinw info">${icon("info")}<span>Änderungen gelten für alle ${K.length} Abgänge. Umschalt+Klick nimmt Abgänge dazu oder heraus.</span></p>
      <fieldset class="vp-fs vpi-fs" ${dis}>${vpSek("m-leitung","Leitung",leitung)}${vpSek("m-anschluss","Anschluss",anschl)}${vpSek("m-symbol","Betriebsmittel-Symbol",sym,{zu:true})}</fieldset>
      ${VPN_CLIP&&VPN_CLIP.art==="abg"?`<div class="vpi-fuss"><button type="button" class="btn-text vp-zumvt" data-act="vpwAbgEinf">${icon("vpwEinfuegen")}Werte von ${esc(VPN_CLIP.kz)} übertragen</button></div>`:""}</div>`; }
  if(VP.nsel.size){ const L=[...VP.nsel].map(vpnGet).filter(Boolean); if(!L.length){ VP.nsel.clear(); return ""; }
    const e=L[0], eins=L.length===1, typen=new Set(L.map(x=>x.typ)), farbe=new Set(L.map(x=>x.farbe||"rot")).size===1?(e.farbe||"rot"):"", dicke=new Set(L.map(x=>x.dicke||"mittel")).size===1?(e.dicke||"mittel"):"";
    const icT={leitung:"vpcLeitung",sz:"vpcSz",text:"vpwText",skizze:"vpwStift",marker:"vpwMarker",linie:"vpwLinie",pfeil:"vpwPfeil",rechteck:"vpwRechteck",wolke:"vpwWolke",symbol:"vpwSymbol"};
    const strich=[...typen].some(t=>["skizze","linie","pfeil","rechteck","wolke"].includes(t));
    const farben=`<div class="vpw-farben">${VPN_FARBE.map(([n,t,c])=>`<button type="button" data-act="vpwObjFarbe" data-v="${n}" aria-pressed="${farbe===n}" title="${t}"><span style="background:${c}"></span></button>`).join("")}</div>`;
    const cad=[...typen].every(t=>t==="leitung"||t==="sz");
    let inhalt=cad?(typeof vpcPanelTeil==="function"?vpcPanelTeil(L):""):typen.size===1&&e.typ==="symbol"?"":vpSek("o-stil","Stil",farben+(strich?`<div class="lbl">Strichstärke</div><div class="chips vp-chips">${VPN_DICKE.map(([n,t])=>`<button type="button" class="chip" data-act="vpwObjDicke" data-v="${n}" aria-pressed="${dicke===n}">${t}</button>`).join("")}</div>`:"")
      +(typen.size===1&&e.typ==="rechteck"?`<div class="chips vp-chips"><button type="button" class="chip" data-act="vpwObjFuell" aria-pressed="${!!e.fuell}">Fläche leicht füllen</button></div>`:""));
    if(eins&&e.typ==="text") inhalt=vpSek("o-text","Text",`<div class="tf fl vpw-mf"><textarea data-vpo="text" rows="3">${esc(e.text||"")}</textarea><label>Text</label></div>
      <div class="lbl">Größe</div><div class="chips vp-chips">${VPN_GROESSE.map(([n,t,v])=>`<button type="button" class="chip" data-act="vpwObjGr" data-v="${v}" aria-pressed="${Math.abs((+e.gr||3.5)-v)<.05}">${t}</button>`).join("")}</div>
      <div class="chips vp-chips"><button type="button" class="chip" data-act="vpwObjFett" aria-pressed="${e.fett!==false}">Fett</button><button type="button" class="chip" data-act="vpwObjRahmen" aria-pressed="${!!e.rahmen}">Textfeld mit Rahmen</button></div>`)+inhalt;
    if(eins&&e.typ==="symbol") inhalt=vpSek("o-sym","Betriebsmittel",`${vpSymKatalog({akt:e.sym,attr:v=>`data-act="vpwObjSym" data-v="${v}"`})}
      <div class="tf fl vpw-mf"><input data-vpo="text" value="${esc(e.text||"")}" placeholder="z. B. Küche" autocomplete="off"><label>Beschriftung</label></div>
      <div class="lbl">Größe</div><div class="chips vp-chips">${[["Klein",1],["Mittel",1.4],["Groß",2]].map(([t,v])=>`<button type="button" class="chip" data-act="vpwObjGr" data-v="${v}" aria-pressed="${Math.abs((+e.gr||1)-v)<.05}">${t}</button>`).join("")}</div>`)+inhalt;
    const akt=`<button type="button" class="vpo-q" data-act="vpwNselWeg" title="Auswahl aufheben" data-kurz="Esc">${icon("close")}</button>`;
    return vpPKopf(eins?icT[e.typ]||"vpwAuswahl":"vpwAuswahl",eins?esc(VPN_TYP[e.typ]||"Objekt"):`${L.length} Objekte <span>ausgewählt</span>`,eins?"Ziehen verschiebt · Entf löscht":"Ziehen verschiebt alle · Entf löscht",akt)+`<div class="vpa-pi"><fieldset class="vp-fs vpi-fs" ${darf?"":"disabled"}>${inhalt}</fieldset>
      <div class="vpw-aktionen">${[["vpwObjDupl","Duplizieren","vpwDupl","Strg+D"],["vpwObjVorne","Nach vorn","vpwVorne",""],["vpwObjHinten","Nach hinten","vpwHinten",""],["vpwObjLoeschen","Löschen","vpwLoeschen","Entf"]].map(([a,t,i,k])=>`<button type="button" class="vpw-akt${a==="vpwObjLoeschen"?" weg":""}" data-act="${a}" title="${t}" ${k?`data-kurz="${k}"`:""} ${darf?"":"disabled"}>${icon(i)}<span>${t}</span></button>`).join("")}</div></div>`; }
  return ""; }
document.addEventListener("change",e=>{ const t=e.target; if(!t||nav.v!=="vplan") return;
  if(t.dataset&&t.dataset.vpm){ vpSetzMehr(t.dataset.vpm,t.value); return; }
  if(t.dataset&&t.dataset.vpo){ const f=t.dataset.vpo; [...VP.nsel].forEach(id=>vpnSetz(id,x=>{ x[f]=t.value; })); render(); } });
document.addEventListener("keydown",e=>{ const t=e.target; if(t&&t.dataset&&(t.dataset.vpm||(t.dataset.vpo&&t.tagName==="INPUT"))&&e.key==="Enter"){ e.preventDefault(); t.blur(); } });

/* ---- Rechtsklick ---- */
const vpnSvgIc=c=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="${c}"/></svg>`;
document.addEventListener("contextmenu",e=>{ if(nav.v!=="vplan"||!e.target.closest) return;
  const tab=e.target.closest("#vpTabs [data-act='vpBlatt']"); if(tab){ e.preventDefault(); vpTabMenue(e.clientX,e.clientY,+tab.dataset.v); return; }
  if(!e.target.closest("#vpB")) return; e.preventDefault(); vpnEdWeg(true); vpZelleWeg(true); const darf=vpDarf(), p=vpPunkt(e), x=e.clientX, y=e.clientY;
  const n=e.target.closest("[data-vpn]");
  if(n){ const id=n.dataset.vpn, o=vpnGet(id); if(!o) return; if(!VP.nsel.has(id)){ VP.nsel=new Set([id]); VP.sel=null; VP.msel.clear(); render(); }
    kontextMenu(x,y,[o.typ==="text"&&darf&&VP.nsel.size===1?{t:"Text bearbeiten",ic:"vpwBearb",kurz:"Doppelklick",fn:()=>vpnTextEdit(id)}:null,
      darf?{t:"Duplizieren",ic:"vpwDupl",kurz:"Strg+D",fn:vpnDuplizieren}:null,{t:"Kopieren",ic:"vpwDupl",kurz:"Strg+C",fn:()=>vpnKopieren(false)},darf?{t:"Ausschneiden",ic:"vpwSchere",kurz:"Strg+X",fn:()=>vpnKopieren(true)}:null,"-",
      ...(darf?VPN_FARBE.map(([f,t,c])=>({t,svg:vpnSvgIc(c),an:[...VP.nsel].every(i=>(vpnGet(i)||{}).farbe===f||(!(vpnGet(i)||{}).farbe&&f==="rot")),fn:()=>{ [...VP.nsel].forEach(i=>vpnSetz(i,q=>{ q.farbe=f; })); render(); }})):[]),"-",
      darf?{t:"In den Vordergrund",ic:"vpwVorne",fn:()=>vpnEbene(true)}:null,darf?{t:"In den Hintergrund",ic:"vpwHinten",fn:()=>vpnEbene(false)}:null,"-",
      darf?{t:"Löschen",ic:"vpwLoeschen",kurz:"Entf",gefahr:true,fn:()=>vpnLoeschen()}:null].filter(Boolean)); return; }
  const k=e.target.closest("[data-vpk]");
  if(k){ const id=k.dataset.vpk, K=VP.M&&VP.M.kreise.find(q=>q.id===id); if(!K) return; if(!VP.msel.has(id)){ VP.msel.clear(); VP.nsel.clear(); VP.sel=id; VP.panel=true; render(); }
    const mehr=VP.msel.size>1, setz=(f,v)=>mehr?vpSetzMehr(f,v):(VP.sel=id,vpSetzSk(f,v));
    kontextMenu(x,y,[{t:mehr?`${VP.msel.size} Abgänge`:`${K.kz} ${K.bez||""}`.trim(),ic:"pwVt",fn:()=>{}},"-",
      ...(darf?vpKabListe(K,4).map(l=>({t:`Leitung ${l}`,ic:"vpbDraht",an:!mehr&&K.kabRoh===l,fn:()=>setz("leitung",l)})):[]),
      darf&&!mehr?{t:"Länge eingeben …",ic:"vpwBearb",kurz:"Doppelklick",fn:()=>vpZelle(id,"laenge")}:null,darf&&!mehr?{t:"Bezeichnung ändern …",ic:"vpwText",fn:()=>vpZelle(id,"bez")}:null,
      darf?{t:"Betriebsmittel-Symbol …",ic:"vpwSymbol",fn:()=>mehr?(VP_SEK["m-symbol"]=true,render()):vpSymMenue(x,y,id)}:null,"-",
      !mehr?{t:"Werte kopieren",ic:"vpwDupl",kurz:"Strg+C",fn:vpAbgKopieren}:null,darf&&VPN_CLIP&&VPN_CLIP.art==="abg"?{t:`Werte von ${VPN_CLIP.kz} einfügen`,ic:"vpwEinfuegen",kurz:"Strg+V",fn:vpAbgEinfuegen}:null,
      {t:"Nächster ohne Leitung",ic:"warn",fn:vpNaechsterOffen},"-",
      darf&&!mehr?{t:"Abgang davor einfügen",ic:"add",fn:()=>vpAbgNeu(id,false)}:null,darf&&!mehr?{t:"Abgang dahinter einfügen",ic:"add",fn:()=>vpAbgNeu(id,true)}:null,
      darf&&!mehr?{t:"Nach links schieben",ic:"back",fn:()=>vpAbgSchieb(id,-1)}:null,darf&&!mehr?{t:"Nach rechts schieben",ic:"chev",fn:()=>vpAbgSchieb(id,1)}:null,
      {t:"In der Legende öffnen",ic:"pwVt",fn:()=>vpAktion({act:"vpZumVt"})},darf&&!mehr?"-":null,darf&&!mehr?{t:"Abgang löschen …",ic:"vpwLoeschen",gefahr:true,fn:()=>vpAbgWegDlg(id)}:null].filter(Boolean)); return; }
  const pp=e.target.closest("[data-vpp]"); if(pp){ VP.selP=pp.dataset.vpp; VP.sel=null; VP.panel=true; render(); return; }
  const S=VP.S||[], B=S[+nav.b||0]||{}, frei=B.art==="frei";
  kontextMenu(x,y,[darf&&p?{t:"Text hier",ic:"vpwText",kurz:"T",fn:()=>vpnTextEdit(null,[rS(p[0]),rS(p[1])])}:null,
    darf&&p?{t:"Betriebsmittel hier …",ic:"vpwSymbol",fn:()=>vpSymWahl(x,y,s=>{ const r=vpnNeu({typ:"symbol",sym:s,x:rS(p[0]),y:rS(p[1]),gr:1.4}); if(r){ VP.nsel=new Set([r.id]); render(); } })}:null,
    darf&&p?{t:"Rechteck hier",ic:"vpwRechteck",fn:()=>{ const r=vpnNeu({typ:"rechteck",x:rS(p[0]-15),y:rS(p[1]-8),w:30,h:16,farbe:VP.stil.farbe,dicke:VP.stil.dicke}); if(r){ VP.nsel=new Set([r.id]); render(); } }}:null,
    darf&&VPN_CLIP&&VPN_CLIP.art==="obj"&&p?{t:"Hier einfügen",ic:"vpwEinfuegen",kurz:"Strg+V",fn:()=>vpnEinfuegen([rS(p[0]),rS(p[1])])}:null,
    vpnAlle().length?{t:"Alle Objekte auswählen",ic:"vpwAuswahl",kurz:"Strg+A",fn:()=>{ VP.nsel=new Set(vpnAlle().map(q=>q.id)); VP.sel=null; VP.msel.clear(); VP.panel=true; render(); }}:null,"-",
    {t:"Ganzes Blatt",ic:"vpwFit",kurz:"0",fn:vpFit},darf?{t:"Neues Blatt",ic:"vpwBlattNeu",fn:()=>vpBlattNeuDlg()}:null,
    frei&&darf?{t:"Blatt umbenennen …",ic:"vpwBearb",fn:()=>vpBlattNeuDlg(B.fid)}:null,frei&&darf?{t:"Blatt löschen",ic:"vpwLoeschen",gefahr:true,fn:()=>vpBlattWeg(B.fid)}:null,"-",
    {t:"Drucken / PDF",ic:"druck",kurz:"Strg+P",fn:vpDruckDlg}].filter(Boolean)); },true);
function vpSymWahl(x,y,fn){ vpSymKatMenue(x,y,{akt:VP.symWahl,wahl:s=>{ VP.symWahl=s; vpnStilMerk(); fn(s); }}); }
function vpTabMenue(x,y,i){ const S=VP.S||[], B=S[i]; if(!B) return; const darf=vpDarf(), frei=B.art==="frei", F=(VP.M&&VP.M.frei)||[], j=frei?F.findIndex(f=>f.id===B.fid):-1;
  kontextMenu(x,y,[{t:"Öffnen",ic:"vpbDeck",fn:()=>{ nav.b=i; render(); }},darf?{t:"Neues Blatt",ic:"vpwBlattNeu",fn:()=>vpBlattNeuDlg()}:null,
    frei&&darf?"-":null,frei&&darf?{t:"Umbenennen …",ic:"vpwBearb",kurz:"Doppelklick",fn:()=>vpBlattNeuDlg(B.fid)}:null,
    frei&&darf&&j>0?{t:"Nach links",ic:"back",fn:()=>vpBlattSchieb(B.fid,-1)}:null,frei&&darf&&j<F.length-1?{t:"Nach rechts",ic:"chev",fn:()=>vpBlattSchieb(B.fid,1)}:null,
    frei&&darf?{t:"Blatt löschen",ic:"vpwLoeschen",gefahr:true,fn:()=>vpBlattWeg(B.fid)}:null].filter(Boolean)); }
document.addEventListener("dblclick",e=>{ if(nav.v!=="vplan") return; const t=e.target.closest&&e.target.closest("#vpTabs [data-act='vpBlatt']"); if(!t) return; const B=(VP.S||[])[+t.dataset.v]; if(B&&B.art==="frei"&&vpDarf()){ e.preventDefault(); vpBlattNeuDlg(B.fid); } });

/* ---- Freie Blätter ---- */
let VPB_ID=null;
function vpBlattNeuDlg(fid){ if(!vpDarf()) return; const v=vpVt(); if(!v) return; const f=fid&&(v.blaetter||[]).find(x=>x.id===fid); VPB_ID=fid||null;
  dialog(f?"Blatt umbenennen":"Neues Blatt",`<div class="fg1">${tf("vpbTitel","Titel",f?f.titel:`Blatt ${(v.blaetter||[]).length+1}`,{form:true,ph:"z. B. Änderungen Baustelle"})}${tf("vpbUnter","Untertitel",f?f.unter||"":"",{form:true,ph:"z. B. Ansicht Verteiler, Aufbau"})}</div>
    ${f?"":`<div class="vpb-art">${[["leer","Leer"],["raster","Raster 5 mm"],["linien","Linien"]].map(([a,t],i)=>`<button type="button" data-act="vpbArt" data-v="${a}" aria-pressed="${i===0}"><svg viewBox="0 0 84 60" aria-hidden="true"><rect x="1" y="1" width="82" height="58" rx="2" fill="#fff" stroke="#9AA5B1" stroke-width=".8"/><rect x="5" y="5" width="74" height="50" fill="none" stroke="#1B1F24" stroke-width=".6"/><rect x="40" y="45" width="39" height="10" fill="#F3F5F7" stroke="#1B1F24" stroke-width=".4"/>${a==="raster"?Array.from({length:7},(_,r)=>Array.from({length:14},(_,c)=>`<circle cx="${9+c*5}" cy="${9+r*5}" r=".5" fill="#9AA5B1"/>`).join("")).join(""):a==="linien"?Array.from({length:5},(_,r)=>`<line x1="9" y1="${11+r*7}" x2="75" y2="${11+r*7}" stroke="#C5CDD6" stroke-width=".6"/>`).join(""):""}</svg><span>${t}</span></button>`).join("")}</div>`}
    <p class="meta" style="margin:12px 4px 0">Das Blatt bekommt Rahmen und Schriftfeld wie alle anderen, steht im Inhaltsverzeichnis und wird mitgedruckt.</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="vpbOk">${f?"Übernehmen":"Blatt anlegen"}</button>`,{breit:!f}); }
const vpVt=()=>{ const g=vtGeb(nav.g); return g&&g.verteiler.find(x=>x.id===nav.id); };
function vpBlattOk(){ const F=formVals(), g=vtGeb(nav.g), v=g&&g.verteiler.find(x=>x.id===nav.id); if(!v) return; const titel=String(F.vpbTitel||"").trim()||"Freies Blatt", unter=String(F.vpbUnter||"").trim();
  v.blaetter=v.blaetter||[]; let id=VPB_ID;
  if(id){ const f=v.blaetter.find(x=>x.id===id); if(f){ f.titel=titel; f.unter=unter; } }
  else { id=uid(); const art=(document.querySelector("#dlg .vpb-art [aria-pressed='true']")||{}).dataset?.v||"leer"; v.blaetter.push({id,titel,unter,art}); }
  v.updated=Date.now(); ecGebSpeichern(g); closeOverlays(); VP.sel=null; VP.msel.clear(); VP.nsel.clear(); render();
  const i=(VP.S||[]).findIndex(b=>b.fid===id); if(i>=0&&+nav.b!==i){ nav.b=i; render(); } }
function vpBlattWeg(fid){ const g=vtGeb(nav.g), v=g&&g.verteiler.find(x=>x.id===nav.id); if(!v||!v.blaetter) return; const f=v.blaetter.find(x=>x.id===fid); if(!f) return;
  v.blaetter=v.blaetter.filter(x=>x.id!==fid); if(!v.blaetter.length) delete v.blaetter; v.updated=Date.now(); ecGebSpeichern(g); nav.b=Math.max(0,(+nav.b||0)-1); render(); toast(`„${f.titel}“ gelöscht – Strg+Z holt es zurück`); }
function vpBlattSchieb(fid,d){ const g=vtGeb(nav.g), v=g&&g.verteiler.find(x=>x.id===nav.id); if(!v||!v.blaetter) return; const i=v.blaetter.findIndex(x=>x.id===fid), j=i+d; if(i<0||j<0||j>=v.blaetter.length) return;
  const [f]=v.blaetter.splice(i,1); v.blaetter.splice(j,0,f); v.updated=Date.now(); ecGebSpeichern(g); render(); const n=(VP.S||[]).findIndex(b=>b.fid===fid); if(n>=0){ nav.b=n; render(); } }
/* Hilfslinien eines freien Blatts */
function vpBlattHilfe(art){ let s=""; if(art==="raster"){ for(let x=30;x<=400;x+=5) for(let y=20;y<=245;y+=5) s+=`<circle cx="${x}" cy="${y}" r=".18" fill="#B9C1CB"/>`; }
  else if(art==="linien"){ for(let y=25;y<=245;y+=8) s+=`<line x1="30" y1="${y}" x2="400" y2="${y}" stroke="#D5DBE3" stroke-width=".2"/>`; } return s; }

/* ---- Werkzeugleiste am Blatt: senkrecht links, für Maus, Touchpad und Stiftmonitor ---- */
(()=>{ try{ VP.palette=localStorage.getItem("irrgang_vp_palette")!=="aus"; VP.rad=localStorage.getItem("irrgang_vp_rad")||"auto"; }catch(e){ VP.palette=true; VP.rad="auto"; } })();
function vpPalette(darf){ if(VP.palette===false) return "";
  if(!darf){ /* iPad: nur Anmerken · Handy: nur Text-Bemerkungen */ if(!vpDarfRecht()||VP.geraet==="pc") return "";
    const tt=w=>{ const [n,i]=VP_WERKZ[w]; return `<button type="button" class="vpp-b${VP.werk===w?" an":""}" data-act="vpwWerk" data-v="${w}" title="${n}" aria-pressed="${VP.werk===w}">${icon(i)}</button>`; };
    const L=VP.geraet==="handy"?["hand","text"]:["hand","stift","marker","text"], L2=VP.geraet==="handy"?[]:["linie","pfeil","rechteck"];
    const d0=(VPN_DICKE.find(x=>x[0]===VP.stil.dicke)||VPN_DICKE[1])[2];
    return `<div class="vpp vpp-anm" role="toolbar" aria-label="Anmerken">${L.map(tt).join("")}${L2.length?`<span class="vpp-tr"></span>${L2.map(tt).join("")}<span class="vpp-tr"></span>${tt("radierer")}<button type="button" class="vpp-b vpp-stil" data-act="vpnFarbMenue" title="Farbe und Strich"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="6" fill="${vpnFarbe(VP.stil.farbe)}"/><line x1="5" y1="20" x2="19" y2="20" stroke="currentColor" stroke-width="${1+d0*3}" stroke-linecap="round"/></svg></button>
      <span class="vpp-tr"></span><button type="button" class="vpp-b" data-act="vpUndo" title="Rückgängig" ${VP_H.zurueck.length?"":"disabled"}>${icon("undo")}</button><button type="button" class="vpp-b" data-act="vpRedo" title="Wiederholen" ${VP_H.vor.length?"":"disabled"}>${icon("vpwRedo")}</button>`:""}</div>`; }
  const t=w=>{ const [n,i,k]=VP_WERKZ[w]; return `<button type="button" class="vpp-b${VP.werk===w?" an":""}" data-act="vpwWerk" data-v="${w}" title="${n}" data-kurz="${k}" aria-pressed="${VP.werk===w}">${icon(i)}</button>`; };
  const d=(VPN_DICKE.find(x=>x[0]===VP.stil.dicke)||VPN_DICKE[1])[2];
  return `<div class="vpp" role="toolbar" aria-label="Werkzeuge">${["hand","stift","marker","text"].map(t).join("")}<span class="vpp-tr"></span>${["linie","pfeil","rechteck","symbol"].map(t).join("")}<span class="vpp-tr"></span>${["leitung","sz"].map(w=>{ const [n,i,k]=VP_WERKZ[w]; return `<button type="button" class="vpp-b${VP.werk===w?" an":""}" data-act="vpcWerk" data-v="${w}" title="${n}${w==="sz"?" – Katalog öffnet sich":""}" data-kurz="${k}" aria-pressed="${VP.werk===w}">${icon(i)}</button>`; }).join("")}<span class="vpp-tr"></span>${t("radierer")}
    ${VP.werk==="leitung"&&typeof VPC!=="undefined"?(()=>{ const [k,tt,c,da]=vpcStil(VPC.ph); return `<button type="button" class="vpp-b vpp-stil" data-act="vpcLeiter" title="Leiter: ${tt}"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="12" x2="20" y2="12" stroke="${c}" stroke-width="3" ${da?`stroke-dasharray="${da.split(" ").map(v=>v*2.4).join(" ")}"`:""}/><text x="12" y="22" font-size="7" text-anchor="middle" fill="currentColor">${k}</text></svg></button>`; })():`<button type="button" class="vpp-b vpp-stil" data-act="vpnFarbMenue" title="Farbe und Strich"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="6" fill="${vpnFarbe(VP.stil.farbe)}"/><line x1="5" y1="20" x2="19" y2="20" stroke="currentColor" stroke-width="${1+d*3}" stroke-linecap="round"/></svg></button>`}
    <span class="vpp-tr"></span><button type="button" class="vpp-b" data-act="vpUndo" title="Rückgängig" data-kurz="Strg+Z" ${VP_H.zurueck.length?"":"disabled"}>${icon("undo")}</button><button type="button" class="vpp-b" data-act="vpRedo" title="Wiederholen" data-kurz="Strg+Y" ${VP_H.vor.length?"":"disabled"}>${icon("vpwRedo")}</button></div>`; }
let VPN_POP=null;
function vpnPopWeg(){ if(VPN_POP){ VPN_POP.remove(); VPN_POP=null; } }
function vpnStilPop(anker){ vpnPopWeg(); const el=document.createElement("div"); el.className="vpn-pop";
  el.innerHTML=`<div class="vpn-pt">Farbe</div><div class="vpn-farben">${VPN_FARBE.map(([f,t,c])=>`<button type="button" data-act="vpnSetFarbe" data-v="${f}" title="${t}" aria-pressed="${VP.stil.farbe===f}"><span style="background:${c}"></span></button>`).join("")}</div>
    <div class="vpn-pt">Strich</div><div class="vpn-striche">${VPN_DICKE.map(([n,t,w])=>`<button type="button" data-act="vpnSetDicke" data-v="${n}" aria-pressed="${VP.stil.dicke===n}"><svg viewBox="0 0 80 12" aria-hidden="true"><line x1="6" y1="6" x2="74" y2="6" stroke="currentColor" stroke-width="${1+w*4}" stroke-linecap="round"/></svg><span>${t}</span><small>${String(w).replace(".",",")} mm</small></button>`).join("")}</div>`;
  document.body.appendChild(el); VPN_POP=el; const r=anker.getBoundingClientRect(), w=el.offsetWidth, h=el.offsetHeight, seit=!!anker.closest(".vpp");
  let x=seit?r.right+10:r.left, y=seit?r.top+r.height/2-h/2:r.bottom+6; x=Math.max(8,Math.min(innerWidth-w-8,x)); y=Math.max(8,Math.min(innerHeight-h-8,y)); el.style.left=x+"px"; el.style.top=y+"px"; }
document.addEventListener("pointerdown",e=>{ if(VPN_POP&&!(e.target.closest&&(e.target.closest(".vpn-pop")||e.target.closest('[data-act="vpnFarbMenue"],[data-act="vpnDickeMenue"]')))) vpnPopWeg(); },true);
addEventListener("keydown",e=>{ if(e.key==="Escape"&&VPN_POP){ e.stopImmediatePropagation(); vpnPopWeg(); } },true);
/* Leertaste halten: Hand – mit jedem Werkzeug das Blatt verschieben */
addEventListener("keydown",e=>{ if(nav.v!=="vplan"||e.code!=="Space"||e.repeat||document.activeElement?.matches?.("input,textarea,select,button")) return; e.preventDefault(); VP.leertaste=true; document.getElementById("vpB")?.classList.add("hand"); });
addEventListener("keyup",e=>{ if(e.code!=="Space") return; VP.leertaste=false; document.getElementById("vpB")?.classList.remove("hand"); });
/* ---- Klicks ---- */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act^="vpw"],[data-act^="vpb"],[data-act^="vpn"],[data-act="vpKabTyp"],[data-act^="vpLs"],[data-act^="vpAbg"],[data-act^="vpZus"]'); if(!b) return; const a=b.dataset.act;
  if(/^vpZus/.test(a)){ e.stopPropagation(); e.preventDefault(); vpZusAktion(a,b); return; }
  if(/^(vpKabTyp|vpLs[A-Z]|vpAbg[A-Z])/.test(a)){ e.stopPropagation(); e.preventDefault(); vpAbgAktion(a,b); return; }
  if(!/^(vpw[A-Z]|vpb[A-Z]|vpn[A-Z])/.test(a)) return; if(["vpwRedo"].includes(a)) return;
  e.stopPropagation(); e.preventDefault(); const v=b.dataset.v;
  switch(a){
    case "vpwWerk": vpnEdWeg(true); if(v==="symbol"){ const r=b.getBoundingClientRect(); vpSymWahl(r.left,r.bottom,()=>{ VP.werk="symbol"; VP.nsel.clear(); render(); }); return; } VP.werk=v; if(v!=="hand") VP.nsel.clear(); render(); return;
    case "vpnFarbMenue": case "vpnDickeMenue": vpnStilPop(b); return;
    case "vpnSetFarbe": VP.stil.farbe=v; vpnStilMerk(); if(VP.nsel.size) [...VP.nsel].forEach(i=>vpnSetz(i,q=>{ q.farbe=v; })); vpnPopWeg(); render(); return;
    case "vpnSetDicke": VP.stil.dicke=v; vpnStilMerk(); if(VP.nsel.size) [...VP.nsel].forEach(i=>vpnSetz(i,q=>{ q.dicke=v; })); vpnPopWeg(); render(); return;
    case "vpwPalTog": VP.palette=VP.palette===false; try{ localStorage.setItem("irrgang_vp_palette",VP.palette?"an":"aus"); }catch(x){} render(); return;
    case "vpwRad": VP.rad=v; try{ localStorage.setItem("irrgang_vp_rad",v); }catch(x){} render(); return;
    case "vpnBlattNeu": vpBlattNeuDlg(); return;
    case "vpbArt": b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); return;
    case "vpbOk": vpBlattOk(); return;
    case "vpwMselWeg": VP.msel.clear(); render(); return;
    case "vpwNselWeg": VP.nsel.clear(); render(); return;
    case "vpwMehr": vpSetzMehr(b.dataset.f,v); return;
    case "vpwAbgEinf": vpAbgEinfuegen(); return;
    case "vpwObjFarbe": VP.stil.farbe=v; vpnStilMerk(); [...VP.nsel].forEach(i=>vpnSetz(i,q=>{ q.farbe=v; })); render(); return;
    case "vpwObjDicke": VP.stil.dicke=v; vpnStilMerk(); [...VP.nsel].forEach(i=>vpnSetz(i,q=>{ q.dicke=v; })); render(); return;
    case "vpwObjFuell": [...VP.nsel].forEach(i=>vpnSetz(i,q=>{ q.fuell=!q.fuell; })); render(); return;
    case "vpwObjGr": [...VP.nsel].forEach(i=>vpnSetz(i,q=>{ q.gr=+v; })); render(); return;
    case "vpwObjFett": [...VP.nsel].forEach(i=>vpnSetz(i,q=>{ q.fett=q.fett===false; })); render(); return;
    case "vpwObjRahmen": [...VP.nsel].forEach(i=>vpnSetz(i,q=>{ q.rahmen=!q.rahmen; })); render(); return;
    case "vpwObjSym": [...VP.nsel].forEach(i=>vpnSetz(i,q=>{ q.sym=v; })); VP.symWahl=v; vpnStilMerk(); render(); return;
    case "vpwObjDupl": vpnDuplizieren(); return;
    case "vpwObjVorne": vpnEbene(true); return;
    case "vpwObjHinten": vpnEbene(false); return;
    case "vpwObjLoeschen": vpnLoeschen(); return;
  } },true);

/* ---- Tastatur: Werkzeuge, Objekte, Kopieren und Einfügen ---- */
/* Esc bei offenem Menü oder Dialog schließt nur diesen – nicht auch noch die Auswahl oder den Plan */
addEventListener("keydown",e=>{ if(e.key==="Escape"&&nav.v==="vplan") VP.escZu=!$("#menu").hidden||!$("#dlg").hidden; },true);
addEventListener("keydown",e=>{ if(nav.v!=="vplan"||!$("#dlg").hidden||!$("#menu").hidden) return; const feld=document.activeElement?.matches?.("input,textarea,select"); if(feld||document.activeElement?.closest?.("#vpt")) return;
  const k=e.key, strg=e.ctrlKey||e.metaKey; const halt=()=>{ e.preventDefault(); e.stopImmediatePropagation(); };
  if(strg&&!e.shiftKey){ const kk=k.toLowerCase();
    if(kk==="c"){ if(VP.nsel.size){ halt(); vpnKopieren(false); return; } if(VP.sel&&!VP.msel.size){ halt(); vpAbgKopieren(); return; } }
    if(kk==="x"&&VP.nsel.size&&vpnDarfSel()){ halt(); vpnKopieren(true); return; }
    if(kk==="v"){ if(VPN_CLIP&&VPN_CLIP.art==="abg"&&(VP.sel||VP.msel.size)){ halt(); vpAbgEinfuegen(); return; } if(VPN_CLIP&&VPN_CLIP.art==="obj"){ halt(); vpnEinfuegen(); return; } }
    if(kk==="d"&&VP.nsel.size&&vpnDarfSel()){ halt(); vpnDuplizieren(); return; }
    if(kk==="a"){ halt(); VP.nsel=new Set(vpnAlle().map(q=>q.id)); VP.sel=null; VP.msel.clear(); if(VP.nsel.size) VP.panel=true; render(); return; }
    return; }
  if(strg||e.altKey) return;
  if((k==="Delete"||k==="Backspace")&&VP.nsel.size&&vpnDarfSel()){ halt(); vpnLoeschen(); return; }
  if(k==="Escape"&&(VP.nsel.size||VP.msel.size)){ halt(); VP.nsel.clear(); VP.msel.clear(); render(); return; }
  if(k.startsWith("Arrow")&&VP.nsel.size&&vpnDarfSel()){ halt(); const s=e.shiftKey?5:1, dx=k==="ArrowLeft"?-s:k==="ArrowRight"?s:0, dy=k==="ArrowUp"?-s:k==="ArrowDown"?s:0; [...VP.nsel].forEach(id=>vpnSetz(id,q=>vpnVersch(q,dx,dy))); render(); return; }
  if(k==="F2"&&VP.sel){ halt(); vpZelle(VP.sel,"kab"); return; }
  if(k==="Enter"&&VP.nsel.size===1){ const o=vpnGet([...VP.nsel][0]); if(o&&o.typ==="text"&&vpDarfTyp("text")){ halt(); vpnTextEdit(o.id); return; } }
  if((k==="r"||k==="R")&&(VP.werk==="sz"||[...VP.nsel].some(id=>(vpnGet(id)||{}).typ==="sz"))) return;
  const map={m:"marker",l:"linie",a:"pfeil",r:"rechteck",b:"symbol",e:"radierer"}, w=map[k.toLowerCase()];
  if(w&&!e.shiftKey&&vpDarfWerk(w)){ halt(); if(w==="symbol"){ const el=document.querySelector('[data-act="vpwWerk"][data-v="symbol"]'); const r=el?el.getBoundingClientRect():{left:innerWidth/2,bottom:120}; vpSymWahl(r.left,r.bottom,()=>{ VP.werk="symbol"; VP.nsel.clear(); render(); }); return; } VP.werk=w; VP.nsel.clear(); render(); } },true);

/* ===== Abgänge wie in einem CAD-Programm: Leitung passend zur Polzahl, Absicherung ändern, Abgänge einfügen, verschieben, löschen ===== */
/* Richtwerte Iz für NYM/NYY, Verlegeart C (direkt in/auf der Wand), 30 °C, ohne Häufung: [2 belastete Adern, 3 belastete Adern] */
const VP_QS=["1,5","2,5","4","6","10","16","25"];
const VP_IZ={"1,5":[19.5,17.5],"2,5":[27,24],"4":[36,32],"6":[46,41],"10":[63,57],"16":[85,76],"25":[112,101]};
const VP_KTYP=["NYM-J","NYY-J","H07RN-F","NHXMH-J"];
const vpAdern=k=>k.funk?k.funk.length+((k.zus||[]).length):(k.p3?5:3);
const vpIz=(qs,p3)=>{ const z=VP_IZ[String(qs).replace(".",",")]; return z?z[p3?1:0]:0; };
function vpQsEmpf(k){ if(!k.In) return "1,5"; return VP_QS.find(q=>vpIz(q,k.p3)>=k.In)||"25"; }
/* Vorschläge: gleicher Typ wie bisher, Adern passend zur Polzahl, ab dem empfohlenen Querschnitt */
function vpKabListe(k,n=4){ const kb=vpKabel(k.kabRoh), typ=kb&&kb.typ||"NYM-J", a=vpAdern(k), i=VP_QS.indexOf(vpQsEmpf(k)); return VP_QS.slice(Math.max(0,i),Math.max(0,i)+n).map(q=>`${typ} ${a}×${q}`); }
function vpLeitungHinweis(k){ const kb=vpKabel(k.kabRoh); if(!kb) return "";
  const soll=vpAdern(k), H=[];
  if(kb.n<soll) H.push(["warn",`${k.funk.join(", ")} brauchen ${soll} Adern – die Leitung hat nur ${kb.n}.`]);
  else if(kb.n>soll) H.push(["info",`${kb.n-soll} Ader${kb.n-soll===1?"":"n"} bleibt als Reserve („?“ im Klemmenplan).`]);
  const iz=vpIz(kb.qs,k.p3); if(iz&&k.In&&iz<k.In) H.push(["warn",`${kb.qs} mm² ist für ${k.schutz} zu klein (Iz ≈ ${String(iz).replace(".",",")} A) – mindestens ${vpQsEmpf(k)} mm².`]);
  return H.map(([t,x])=>`<p class="vpi-hinw${t==="info"?" info":""}">${icon(t==="info"?"info":"warn")}<span>${esc(x)}</span></p>`).join(""); }
/* Auswahl im Eigenschaftenbereich: Typ, dann Querschnitt – Adern ergeben sich aus der Polzahl */
function vpLeitungWahl(k,o={}){ const kb=vpKabel(k.kabRoh), typ=kb&&kb.typ||"NYM-J", a=vpAdern(k), em=vpQsEmpf(k), akt=o.akt||"vpKabW", f=o.f?`data-f="${o.f}"`:"";
  return `<div class="lbl">Typ</div><div class="chips vp-chips">${VP_KTYP.map(t=>`<button type="button" class="chip" data-act="${o.f?"vpwMehrTyp":"vpKabTyp"}" data-v="${t}" aria-pressed="${!!kb&&typ===t}">${t}</button>`).join("")}</div>
    <div class="lbl">Querschnitt · ${a} Adern (${esc((k.funk||[]).join(" "))})</div><div class="chips vp-chips">${VP_QS.map(q=>{ const w=`${typ} ${a}×${q}`, zuKlein=k.In&&vpIz(q,k.p3)<k.In;
      return `<button type="button" class="chip${q===em?" empf":""}${zuKlein?" klein":""}" data-act="${akt}" ${f} data-v="${esc(w)}" aria-pressed="${!!kb&&kb.n===a&&kb.qs===q}" title="${zuKlein?`zu klein für ${esc(k.schutz)}`:q===em?"empfohlen":""}">${q}</button>`; }).join("")}</div>
    <p class="vpi-klein">Empfohlen für ${esc(k.schutz||"die Absicherung")}: ${em} mm² · Richtwert Verlegeart C, 30 °C, ohne Häufung</p>`; }
/* Leiter wie in hagercad: N und PE an- oder abwählen, dazu die Anschlussart an der Klemmleiste */
const VP_ANS=[["","Alles auf Klemme"],["pe","PE direkt"],["npe","N und PE direkt"],["l","L direkt (am Aktor)"],["direkt","Direkt, ohne Klemme"]];
const vpLeiterTxt=k=>(k.funk||[]).join(" ")+(k.ans?` · ${(VP_ANS.find(a=>a[0]===k.ans)||[])[1]||""}`:"");
function vpLeiterWahl(k){ const hatN=k.funk.includes("N"), hatPE=k.funk.includes("PE"), ch=(f,v,t,an)=>`<button type="button" class="chip" data-act="vpLeiter" data-f="${f}" data-v="${v}" aria-pressed="${an}">${t}</button>`;
  return `<div class="lbl">Außenleiter</div><p class="vpi-klein vpi-ab">${k.p3?"L1, L2, L3 – aus der Absicherung (3-polig)":"L – aus der Absicherung (1-polig)"}</p>
    <div class="lbl">Neutralleiter</div><div class="chips vp-chips">${ch("n","1","mit N",hatN)}${ch("n","0","ohne N",!hatN)}</div>
    <div class="lbl">Schutzleiter</div><div class="chips vp-chips">${ch("pe","","mit PE",hatPE)}${ch("pe","0","ohne PE",!hatPE)}</div>
    <div class="lbl">Anschluss</div><div class="chips vp-chips">${VP_ANS.map(([v,t])=>ch("ans",v,t,(k.ans||"")===v)).join("")}</div>
    <p class="vpi-klein">${vpAdern(k)} Adern: ${esc(k.funk.join(", "))}${k.ans?` · ${k.ans==="direkt"?"ohne Klemme":k.ans==="pe"?"PE ohne Klemme":"N und PE ohne Klemme"} angeschlossen`:""}</p>`; }
/* ===== Zusatzadern (Max 02.12.2026, Vorbild Merten UV1.5): z. B. DALI DA+/DA− in derselben NYM 5×2,5 –
   in der Leitung schwarz/grau, im Verteiler rot/orange weiter zum Gateway; auf Wunsch über Hilfskontakte am Schutzgerät mit getrennt ===== */
const vpZusTxt=k=>(k.zus||[]).length?k.zus.map(z=>z.f).join(" ")+(k.zusHk?" · mit getrennt":""):"keine";
function vpZusWahl(k){ const Z=k.zus||[], kb=vpKabel(k.kabRoh), braucht=(k.funk||[]).length+Z.length;
  const farben=(j,f,akt)=>`<div class="chips vp-chips vpz-farben">${VP_ADER.filter(x=>x[0]!=="GNYE").map(([c,n,h])=>`<button type="button" class="chip vpz-f" data-act="${f}" data-j="${j}" data-v="${c}" aria-pressed="${akt===c}" title="${n}"><i style="background:${h}"></i>${n}</button>`).join("")}</div>`;
  const zeile=(z,j)=>`<div class="vpz-ader"><div class="vpz-kopf"><b>Ader ${j+1}</b><button type="button" class="vpo-q" data-act="vpZusWeg" data-j="${j}" title="Ader entfernen">${icon("del")}</button></div>
      <div class="vp-2">${tf("vpZf"+j,"Funktion",z.f||"",{form:true,ph:"z. B. DA+"})}${tf("vpZz"+j,"Ziel im Verteiler",z.z||"",{form:true,ph:"z. B. -D1:DA+"})}</div>
      <div class="lbl">In der Leitung</div>${farben(j,"vpZusA",z.a||"")}
      <div class="lbl">Draht im Verteiler</div>${farben(j,"vpZusI",z.i||"")}</div>`;
  return `${Z.map(zeile).join("")}
    <div class="lbl">${Z.length?"Weitere hinzufügen":"Hinzufügen"}</div><div class="chips vp-chips"><button type="button" class="chip" data-act="vpZusNeu" data-v="dali">DALI (DA+ / DA−)</button><button type="button" class="chip" data-act="vpZusNeu" data-v="bus">Bus (+ / −)</button><button type="button" class="chip" data-act="vpZusNeu" data-v="steuer">Steuerader</button></div>
    ${Z.length?`<div class="lbl">Trennung</div><div class="chips vp-chips"><button type="button" class="chip" data-act="vpZusHk" data-v="" aria-pressed="${!k.zusHk}">Durchgehend</button><button type="button" class="chip" data-act="vpZusHk" data-v="1" aria-pressed="${!!k.zusHk}">Mit dem Schutzgerät getrennt</button></div>`:""}
    ${Z.length&&kb&&kb.n<braucht?`<p class="vpi-hinw">${icon("warn")}<span>Die Leitung hat ${kb.n} Adern, gebraucht werden ${braucht} (${esc([...(k.funk||[]),...Z.map(z=>z.f)].join(", "))}).</span></p>`:""}
    <p class="vpi-klein">Zusatzadern bekommen eigene Klemmen direkt hinter PE und stehen im Klemmenplan mit Aderfarbe. „Mit dem Schutzgerät getrennt“ zeichnet Hilfskontakte am LS/FI-LS, so wie bei Schneider-Geräten mit DALI-Trennung.</p>`; }
function vpSetzZus(f){ if(!vpDarf()) return; const r=vpSk(VP.sel); if(!r) return; const {g,s}=r; s.vp=s.vp||{}; const Z=Array.isArray(s.vp.zus)?s.vp.zus.map(z=>({...z})):[];
  if(f(Z,s.vp)===false) return; if(Z.length) s.vp.zus=Z; else { delete s.vp.zus; delete s.vp.zusHk; } if(!Object.keys(s.vp).length) delete s.vp; ecGebSpeichern(g); render(); }
function vpZusAktion(a,b){ const j=+b.dataset.j, v=b.dataset.v;
  if(a==="vpZusNeu") return vpSetzZus(Z=>{ (VP_ZUS_VORL[v]||[{f:"S"+(Z.length+1),a:"BK",i:"OG"}]).forEach(x=>Z.push({...x})); });
  if(a==="vpZusWeg") return vpSetzZus(Z=>{ Z.splice(j,1); });
  if(a==="vpZusA"||a==="vpZusI") return vpSetzZus(Z=>{ if(!Z[j]) return false; Z[j][a==="vpZusA"?"a":"i"]=v; });
  if(a==="vpZusHk") return vpSetzZus((Z,vp)=>{ if(v) vp.zusHk="1"; else delete vp.zusHk; }); }
document.addEventListener("change",e=>{ const m=e.target&&String(e.target.id||"").match(/^f_vpZ([fz])(\d+)$/); if(!m||nav.v!=="vplan") return; const v=String(e.target.value||"").trim();
  vpSetzZus(Z=>{ const z=Z[+m[2]]; if(!z) return false; if(m[1]==="f"){ if(!v) return false; z.f=v; } else { if(v) z.z=v; else delete z.z; } }); });
/* Absicherung: Charakteristik, Nennstrom, Polzahl */
const VP_IN=[6,10,13,16,20,25,32,40,50,63];
function vpAbsWahl(k){ const c=String(k.c||"B").toUpperCase();
  return `<div class="lbl">Charakteristik</div><div class="chips vp-chips">${["B","C","D","K"].map(x=>`<button type="button" class="chip" data-act="vpLsC" data-v="${x}" aria-pressed="${c===x}">${x}</button>`).join("")}</div>
    <div class="lbl">Nennstrom</div><div class="chips vp-chips">${VP_IN.map(x=>`<button type="button" class="chip" data-act="vpLsIn" data-v="${x}" aria-pressed="${+k.In===x}">${x} A</button>`).join("")}</div>
    <div class="lbl">Polzahl</div><div class="chips vp-chips"><button type="button" class="chip" data-act="vpLsPol" data-v="1" aria-pressed="${!k.p3}">1-polig</button><button type="button" class="chip" data-act="vpLsPol" data-v="3" aria-pressed="${!!k.p3}">3-polig</button></div>`; }
function vpLeg(f,abg){ if(!(abg?vpDarfAbg():vpDarf())) return; const L=vtL(nav.g,nav.id); if(!L) return; const r=f(L.eintraege||[]); if(r===false) return; vtSchreiben(L); render(); }
function vpAbgAktion(a,b){ const id=VP.sel, k=VP.M&&VP.M.kreise.find(x=>x.id===id), v=b.dataset.v; if(!(vpDarf()||(/^(vpLs[A-Z]|vpKabTyp)/.test(a)&&vpDarfAbg()))) return;
  if(a==="vpKabTyp"&&k){ const kb=vpKabel(k.kabRoh); vpSetzSk("leitung",`${v} ${vpAdern(k)}×${kb&&kb.n===vpAdern(k)?kb.qs:vpQsEmpf(k)}`); return; }
  if(a==="vpLsC"||a==="vpLsIn"){ if(!k) return; vpLeg(E=>{ const e=E.find(x=>x.id===id); if(!e) return false; const s=String(e.schutz||""), m=s.match(/^\s*([BCDKZ])\s?(\d+(?:[.,]\d+)?)/i), c=a==="vpLsC"?v:(m?m[1].toUpperCase():"B"), n=a==="vpLsIn"?v:(m?m[2]:"16");
      e.schutz=m?s.replace(m[0],`${c}${n}`):`${c}${n}${s?" "+s:""}`; },true); return; }
  if(a==="vpLsPol"){ if(!k) return; vpLeg(E=>{ const e=E.find(x=>x.id===id); if(!e) return false; e.pole=+v; },true); return; }
  if(a==="vpAbgNeu") return vpAbgNeu(id,v!=="vor");
  if(a==="vpAbgWeg") return vpAbgWegDlg(id);
  if(a==="vpAbgSchieb") return vpAbgSchieb(id,+v); }
function vpAbgNeu(id,dahinter=true){ if(!vpDarf()) return; const L=vtL(nav.g,nav.id); if(!L) return; const E=L.eintraege=L.eintraege||[], i=E.findIndex(x=>x.id===id), e0=E[i];
  const n={id:uid(),art:"sk",kz:"",bez:"Neuer Abgang",schutz:e0&&e0.art==="sk"?String(e0.schutz||"B16").replace(/\s*3-polig$/i,""):"B16",pole:1};
  if(i<0) E.push(n); else E.splice(dahinter?i+1:i,0,n); vtSchreiben(L); VP.sel=n.id; VP.msel.clear(); VP.nsel.clear(); VP.panel=true; VP_SEK["abg-beschr"]=true; render();
  const S=VP.S||[], j=S.findIndex(y=>y.art==="hs"&&y.svg.includes(`data-vpk="${n.id}"`)); if(j>=0&&j!==+nav.b){ nav.b=j; render(); }
  setTimeout(()=>{ const f=document.getElementById("f_vpBez"); if(f){ f.focus(); f.select(); } },40); toast("Abgang eingefügt – steht auch in der Legende"); }
function vpAbgSchieb(id,d){ vpLeg(E=>{ const i=E.findIndex(x=>x.id===id), j=i+d; if(i<0||j<0||j>=E.length) return false; [E[i],E[j]]=[E[j],E[i]]; }); const S=VP.S||[], j=S.findIndex(y=>y.art==="hs"&&y.svg.includes(`data-vpk="${id}"`)); if(j>=0&&j!==+nav.b){ nav.b=j; render(); } }
let VPA_WEG=null;
function vpAbgWegDlg(id){ const k=VP.M&&VP.M.kreise.find(x=>x.id===id); if(!k) return; VPA_WEG=id;
  dialog(`${k.kz} löschen?`,`<p style="margin:0 4px">„${esc(k.bez||"Abgang")}“ verschwindet aus dem Plan und aus der Legende des Verteilers – mit Leitung, Länge und Klemmen. Strg+Z holt ihn zurück, solange der Plan offen ist.</p>`,
    `<button class="btn-filled danger" data-act="vpAbgWegOk">Löschen</button><span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button>`); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="vpAbgWegOk"],[data-act="vpwMehrTyp"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  if(b.dataset.act==="vpwMehrTyp"){ const K=VP.M.kreise.filter(k=>VP.msel.has(k.id)), g=vtGeb(nav.g); if(!g) return; g.stromkreise.forEach(s=>{ const k=K.find(x=>x.id===s.id); if(!k) return; const kb=vpKabel(s.leitung); s.leitung=`${b.dataset.v} ${vpAdern(k)}×${kb&&kb.n===vpAdern(k)?kb.qs:vpQsEmpf(k)}`; }); ecGebSpeichern(g); render(); return; }
  const id=VPA_WEG; VPA_WEG=null; closeOverlays(); vpLeg(E=>{ const i=E.findIndex(x=>x.id===id); if(i<0) return false; E.splice(i,1); }); VP.sel=null; render(); toast("Abgang gelöscht – Strg+Z holt ihn zurück"); },true);
