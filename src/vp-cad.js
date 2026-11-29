/* ===== Verteilerplan · Zeichnen wie in hagercad (Max 29.11.2026, Etappe 3) =====
   Raster 2,5 mm (sichtbar am Bildschirm), Rasterfang und Objektfang (Anschlusspunkte, Leitungsenden),
   Werkzeug „Leitung“: rechtwinklig von Punkt zu Punkt, Leiter L1/L2/L3/N/PE/L/Steuer, Knotenpunkte von selbst,
   Werkzeug „Schaltzeichen“: Kontakte, Spulen, Taster, Melder, Schutzgeräte … mit Anschlüssen, BMK und Drehen,
   Querverweise automatisch: Spule zeigt ihre Kontakte (Kontaktspiegel), Kontakte zeigen die Spule. */
const VPC=(()=>{ let s={}; try{ s=JSON.parse(localStorage.getItem("irrgang_vp_cad")||"{}")||{}; }catch(e){} return {raster:s.raster!==false,rfang:s.rfang!==false,ofang:s.ofang!==false,ph:s.ph||"L",sz:s.sz||"schliesser",rot:0,zug:null,geist:null,fangPkt:null}; })();
const vpcMerk=()=>{ try{ localStorage.setItem("irrgang_vp_cad",JSON.stringify({raster:VPC.raster,rfang:VPC.rfang,ofang:VPC.ofang,ph:VPC.ph,sz:VPC.sz})); }catch(e){} };
let VPC_NR={};
Object.assign(IC,{
  vpcLeitung:"M3 5h8v6h10v2H9V7H3V5zm0 12h18v2H3v-2z",
  vpcSz:"M11 2h2v6.2l3.7-2 1 1.7-4.7 2.6V22h-2V2z",
  vpcRaster:"M4 4h2v2H4zm5 0h2v2H9zm5 0h2v2h-2zm5 0h1v2h-1zM4 9h2v2H4zm5 0h2v2H9zm5 0h2v2h-2zm5 0h1v2h-1zM4 14h2v2H4zm5 0h2v2H9zm5 0h2v2h-2zm5 0h1v2h-1zM4 19h2v1H4zm5 0h2v1H9zm5 0h2v1h-2z",
  vpcFang:"M11 2h2v5h-2zm0 15h2v5h-2zM2 11h5v2H2zm15 0h5v2h-5zm-5-3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  vpcOFang:"M5 5h6v6H5zm2 2v2h2V7zm6 6h6v6h-6zm2 2v2h2v-2zM11 8h2v2h-2zm2 2h-2v2h2z",
  vpcDreh:"M12 6V3L8 7l4 4V8a4 4 0 1 1-4 4H6a6 6 0 1 0 6-6z"});
const VPC_PH=[["L","L Steuerung","#7A3E12",""],["L1","L1","#8B4A1C",""],["L2","L2","#111111",""],["L3","L3","#8E8E8E",""],["N","N","#1F62C4","2 1.1"],["PE","PE","#2E9E3E","3 .8 .6 .8"],["S","Signal / Bus","#5D6B7B",".8 .8"]];
const VPC_GR=2.5;
/* ---- Schaltzeichen (DIN EN 60617), stehend, Stromrichtung von oben nach unten, Ursprung = oberer Anschluss ---- */
const VPC_K="#111";
const cL=(x1,y1,x2,y2,w=.35)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${VPC_K}" stroke-width="${w}" stroke-linecap="round"/>`;
const cR=(x,y,w,h,f="#fff",sw=.35)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${VPC_K}" stroke-width="${sw}"/>`;
const cC=(x,y,r,f="#fff",sw=.35)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${VPC_K}" stroke-width="${sw}"/>`;
const cT=(x,y,t,o={})=>`<text x="${x}" y="${y}" font-size="${o.s||1.8}" font-weight="${o.w||400}" fill="${o.f||VPC_K}" text-anchor="${o.a||"middle"}" font-family="Arial, Helvetica, sans-serif">${esc(t)}</text>`;
const VPC_NO=()=>cL(0,0,0,4.5)+cL(0,10.5,-2.9,4.6)+cL(0,10.5,0,15);
const VPC_NC=()=>cL(0,0,0,4.5)+cL(0,4.5,2.4,4.5)+cL(0,10.5,2.9,4.1)+cL(0,10.5,0,15);
const VPC_TAST=(x)=>cL(-1.5,7.5,x,7.5,.25).replace("/>",' stroke-dasharray="1 .7"/>')+cL(x,6,x,9)+cL(x,6,x+.9,6)+cL(x,9,x+.9,9);
const VPC_SZ={
  schliesser:{t:"Schließer",g:"Kontakte",bmk:"K",pins:[[0,0],[0,15]],an:["13","14"],k:"no",d:VPC_NO},
  oeffner:{t:"Öffner",g:"Kontakte",bmk:"K",pins:[[0,0],[0,15]],an:["11","12"],k:"nc",d:VPC_NC},
  wechsler:{t:"Wechsler",g:"Kontakte",bmk:"K",pins:[[-2.5,0],[2.5,0],[0,15]],an:["12","14","11"],k:"we",d:()=>cL(-2.5,0,-2.5,4.5)+cL(2.5,0,2.5,4.5)+cL(2.5,4.5,1.2,4.5)+cL(0,10.5,-2.5,4.6)+cL(0,10.5,0,15)},
  taster:{t:"Taster (Schließer)",g:"Kontakte",bmk:"S",pins:[[0,0],[0,15]],an:["13","14"],k:"no",d:()=>VPC_NO()+VPC_TAST(-5)},
  tasterOe:{t:"Taster (Öffner)",g:"Kontakte",bmk:"S",pins:[[0,0],[0,15]],an:["11","12"],k:"nc",d:()=>VPC_NC()+VPC_TAST(-5)},
  schalter:{t:"Schalter (rastend)",g:"Kontakte",bmk:"S",pins:[[0,0],[0,15]],an:["1","2"],k:"no",d:()=>VPC_NO()+cL(-1.5,7.5,-5,7.5,.25).replace("/>",' stroke-dasharray="1 .7"/>')+cL(-5,6,-5,9)+cL(-5,9,-6,9)},
  spule:{t:"Schütz- / Relaisspule",g:"Spulen und Relais",bmk:"K",pins:[[0,0],[0,15]],an:["A1","A2"],spule:true,d:()=>cL(0,0,0,4.5)+cR(-3.5,4.5,7,6)+cL(0,10.5,0,15)},
  zeitAn:{t:"Zeitrelais anzugverzögert",g:"Spulen und Relais",bmk:"K",pins:[[0,0],[0,15]],an:["A1","A2"],spule:true,d:()=>cL(0,0,0,4.5)+cR(-3.5,4.5,7,6)+cR(-7.5,4.5,4,6,"#111")+cL(0,10.5,0,15)},
  zeitAb:{t:"Zeitrelais abfallverzögert",g:"Spulen und Relais",bmk:"K",pins:[[0,0],[0,15]],an:["A1","A2"],spule:true,d:()=>cL(0,0,0,4.5)+cR(-3.5,4.5,7,6)+cR(-7.5,4.5,4,6)+cL(-7.5,4.5,-3.5,10.5)+cL(-7.5,10.5,-3.5,4.5)+cL(0,10.5,0,15)},
  stromstoss:{t:"Stromstoßschalter (Spule)",g:"Spulen und Relais",bmk:"K",pins:[[0,0],[0,15]],an:["A1","A2"],spule:true,d:()=>cL(0,0,0,4.5)+cR(-3.5,4.5,7,6)+cL(-3.5,10.5,3.5,4.5,.3)+cL(0,10.5,0,15)},
  ls:{t:"Leitungsschutzschalter",g:"Schutzgeräte",bmk:"F",pins:[[0,0],[0,15]],an:["1","2"],d:()=>VPC_NO()+cL(-.95,3.55,.95,5.45,.3)+cL(.95,3.55,-.95,5.45,.3)},
  fi:{t:"Fehlerstrom-Schutzschalter",g:"Schutzgeräte",bmk:"F",pins:[[0,0],[0,15]],an:["1","2"],d:()=>VPC_NO()+cL(-1.5,7.5,-4,7.5,.25).replace("/>",' stroke-dasharray="1 .7"/>')+cR(-9.5,5,5.5,5)+cT(-6.75,8.4,"IΔ",{s:1.8})},
  sicherung:{t:"Sicherung",g:"Schutzgeräte",bmk:"F",pins:[[0,0],[0,15]],an:["1","2"],d:()=>cL(0,0,0,3.5)+cR(-1.5,3.5,3,8,"#fff")+cL(0,3.5,0,11.5,.3)+cL(0,11.5,0,15)},
  motorschutz:{t:"Motorschutzschalter",g:"Schutzgeräte",bmk:"Q",pins:[[0,0],[0,15]],an:["1","2"],d:()=>VPC_NO()+cL(-.95,3.55,.95,5.45,.3)+cL(.95,3.55,-.95,5.45,.3)+cL(-1.5,7.5,-4,7.5,.25).replace("/>",' stroke-dasharray="1 .7"/>')+cR(-9.5,5,5.5,5)+cT(-6.75,8.4,"I>",{s:1.8})},
  leuchtmelder:{t:"Leuchtmelder",g:"Melder und Verbraucher",bmk:"H",pins:[[0,0],[0,15]],an:["X1","X2"],d:()=>cL(0,0,0,4.5)+cC(0,7.5,3)+cL(-2.1,5.4,2.1,9.6,.3)+cL(2.1,5.4,-2.1,9.6,.3)+cL(0,10.5,0,15)},
  leuchte:{t:"Leuchte",g:"Melder und Verbraucher",bmk:"E",pins:[[0,0],[0,15]],an:["",""],d:()=>cL(0,0,0,4.5)+cC(0,7.5,3)+cL(-2.1,5.4,2.1,9.6,.3)+cL(2.1,5.4,-2.1,9.6,.3)+cL(0,10.5,0,15)},
  motor:{t:"Motor",g:"Melder und Verbraucher",bmk:"M",pins:[[0,0]],an:[""],d:()=>cL(0,0,0,2.5)+cC(0,7.5,5)+cT(0,8.4,"M",{s:3,w:700})+cT(0,11.2,"~",{s:2})},
  klingel:{t:"Klingel / Hupe",g:"Melder und Verbraucher",bmk:"P",pins:[[0,0],[0,15]],an:["",""],d:()=>cL(0,0,0,5)+cL(-3,5,3,5)+`<path d="M-2.8 5 A2.8 2.8 0 0 0 2.8 5" fill="none" stroke="${VPC_K}" stroke-width=".35"/>`+cL(0,7.8,0,15)},
  geraet:{t:"Gerät allgemein",g:"Melder und Verbraucher",bmk:"A",pins:[[0,0],[0,15]],an:["",""],d:()=>cL(0,0,0,3)+cR(-5,3,10,9)+cL(0,12,0,15)},
  trafo:{t:"Transformator / Netzteil",g:"Sonstiges",bmk:"T",pins:[[0,0],[0,15]],an:["",""],d:()=>cL(0,0,0,3)+cC(0,6,3,"none")+cC(0,9,3,"none")+cL(0,12,0,15)},
  klemme:{t:"Reihenklemme",g:"Sonstiges",bmk:"X",pins:[[0,0]],an:["1"],klein:true,d:()=>cC(0,0,.9)},
  stecker:{t:"Steckverbindung",g:"Sonstiges",bmk:"X",pins:[[0,0],[0,7.5]],an:["",""],d:()=>cL(0,0,0,3)+`<path d="M-1.6 3 L1.6 3 L0 5 Z" fill="${VPC_K}"/>`+`<path d="M-1.8 7.5 A1.8 1.8 0 0 1 1.8 7.5" fill="none" stroke="${VPC_K}" stroke-width=".35" transform="translate(0 -1.6)"/>`+cL(0,5.9,0,7.5)},
  erde:{t:"Schutzleiter / Erde",g:"Sonstiges",bmk:"",pins:[[0,0]],an:[""],klein:true,d:()=>cL(0,0,0,3)+cL(-2.5,3,2.5,3)+cL(-1.6,4,1.6,4)+cL(-.7,5,.7,5)}};
const VPC_GRUPPEN=[...new Set(Object.values(VPC_SZ).map(x=>x.g))];
const vpcDef=o=>VPC_SZ[o.sz]||VPC_SZ.schliesser;
const vpcRot=(p,r)=>{ const [x,y]=p; return r===90?[-y,x]:r===180?[-x,-y]:r===270?[y,-x]:[x,y]; };
const vpcPins=o=>vpcDef(o).pins.map(p=>{ const q=vpcRot(p,+o.rot||0); return [Math.round((o.x+q[0])*10)/10,Math.round((o.y+q[1])*10)/10]; });
function vpcBox(o){ if(o.typ==="leitung"){ const P=o.pts||[[0,0]], xs=P.map(q=>q[0]), ys=P.map(q=>q[1]); return {x:Math.min(...xs)-1,y:Math.min(...ys)-1,w:Math.max(...xs)-Math.min(...xs)+2,h:Math.max(...ys)-Math.min(...ys)+2}; }
  const d=vpcDef(o), r=+o.rot||0, ecken=[[-10,-1],[5,-1],[5,16],[-10,16]].map(p=>vpcRot(p,r)), xs=ecken.map(q=>q[0]+o.x), ys=ecken.map(q=>q[1]+o.y);
  if(d.klein) return {x:o.x-2,y:o.y-2,w:4,h:4}; return {x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}; }
/* Blattnummer und Feld für Querverweise */
const vpcFeld=(key,x,y)=>{ const nr=VPC_NR[key]; if(!nr) return ""; const RX=380/11, RY=267/7; return `${nr}-${"ABCDEFG"[Math.min(6,Math.max(0,Math.floor((y-15)/RY)))]},${Math.min(11,Math.max(1,Math.floor((x-25)/RX)+1))}`; };
const vpcAlleSz=()=>{ const pre=`vp:${nav.id}:`; return [...(DB.planeintraege?DB.planeintraege.values():[])].filter(e=>!e.deleted&&e.typ==="sz"&&String(e.planId||"").startsWith(pre)); };
function vpcForm(o){ if(o.typ==="leitung") return vpcLeitungSvg(o);
  const d=vpcDef(o), r=+o.rot||0, an=String(o.an||"").trim()?String(o.an).split(/[-,/ ]+/):d.an;
  let g=`<g transform="translate(${o.x} ${o.y}) rotate(${r})">${d.d()}`;
  /* Anschlussbezeichnungen neben den Anschlüssen */
  d.pins.forEach((p,i)=>{ if(an[i]) g+=cT(p[0]+.9,p[1]+(p[1]<=0?2.4:-1.2),an[i],{s:1.4,a:"start",f:"#5D6B7B"}); });
  g+="</g>";
  /* BMK und Text links, immer waagerecht lesbar */
  const b=vpcBox(o), lx=r===90||r===270?o.x-2:o.x-(d.klein?2:5.2), ly=r===90||r===270?o.y-3:o.y+6;
  if(o.bmk) g+=cT(lx,ly,o.bmk,{s:2.2,w:700,a:"end"});
  if(o.text) String(o.text).split("\n").forEach((z,i)=>{ g+=cT(lx,ly+2.9+i*2.6,z,{s:1.7,a:"end"}); });
  /* Querverweise: Spule → Kontaktspiegel, Kontakt → Spule */
  if(o.bmk&&d.spule){ const K=vpcAlleSz().filter(x=>x.id!==o.id&&x.bmk===o.bmk&&VPC_SZ[x.sz]&&VPC_SZ[x.sz].k); if(K.length){ const x0=o.x+5.5; let y=o.y+5.4; g+=cL(x0-.6,o.y+3.6,x0-.6,o.y+3.6+Math.min(8,K.length)*2.4+.6,.2);
      K.slice(0,8).forEach(x=>{ const dx=VPC_SZ[x.sz], an2=String(x.an||"").trim()?String(x.an).split(/[-,/ ]+/):dx.an, key=String(x.planId).split(":").slice(2).join(":"), ref=vpcFeld(key,x.x,x.y);
        g+=(dx.k==="nc"?cL(x0,y-.4,x0+1.8,y-1.4,.25)+cL(x0+1.8,y-1.4,x0+1.8,y-.6,.25):cL(x0,y-1.4,x0+1.8,y-.4,.25))+cT(x0+2.6,y,an2.slice(0,dx.k==="we"?3:2).join("–"),{s:1.4,a:"start"})+cT(x0+7.6,y,ref?"/"+ref:"",{s:1.4,a:"start",f:"#5D6B7B"}); y+=2.4; }); } }
  else if(o.bmk&&d.k){ const S=vpcAlleSz().find(x=>x.id!==o.id&&x.bmk===o.bmk&&VPC_SZ[x.sz]&&VPC_SZ[x.sz].spule); if(S){ const key=String(S.planId).split(":").slice(2).join(":"), ref=vpcFeld(key,S.x,S.y); if(ref) g+=cT(lx,ly-2.6,"/"+ref,{s:1.4,a:"end",f:"#5D6B7B"}); } }
  return g; }
function vpcStil(ph){ return VPC_PH.find(x=>x[0]===ph)||VPC_PH[0]; }
function vpcLeitungSvg(o){ const P=o.pts||[]; if(P.length<2) return ""; const [ph,,c,da]=vpcStil(o.ph), farbig=VP.farbe||VP._schirm, col=farbig?c:"#111", w=ph==="S"?.3:.35;
  const d=`M${P.map(q=>q[0]+" "+q[1]).join(" L")}`;
  if(ph==="PE"&&farbig) return `<path d="${d}" fill="none" stroke="#2E9E3E" stroke-width="${w+.1}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#F2C500" stroke-width="${w+.1}" stroke-dasharray="1.5 1.5" stroke-linejoin="round"/>`;
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" ${da?`stroke-dasharray="${da}"`:""} stroke-linejoin="round"/>`; }
/* Knotenpunkte: Leitungsende auf einer anderen Leitung (T-Abzweig) oder drei und mehr Enden an einem Punkt */
function vpcKnoten(E){ const LT=E.filter(e=>e.typ==="leitung"&&(e.pts||[]).length>1), gleich=(a,b)=>Math.abs(a[0]-b[0])<.15&&Math.abs(a[1]-b[1])<.15, K=[];
  const aufSeg=(p,a,b)=>{ const minx=Math.min(a[0],b[0])-.05, maxx=Math.max(a[0],b[0])+.05, miny=Math.min(a[1],b[1])-.05, maxy=Math.max(a[1],b[1])+.05; if(p[0]<minx||p[0]>maxx||p[1]<miny||p[1]>maxy) return false; return Math.abs((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))<.05&&!gleich(p,a)&&!gleich(p,b); };
  const enden=LT.flatMap(l=>[l.pts[0],l.pts[l.pts.length-1]].map(p=>({p,id:l.id})));
  enden.forEach(({p,id})=>{ if(K.some(k=>gleich(k,p))) return; const t=LT.some(l=>l.id!==id&&(l.pts.some((q,i)=>i&&aufSeg(p,l.pts[i-1],q))||l.pts.some((q,i)=>i>0&&i<l.pts.length-1&&gleich(p,q)))); const n=enden.filter(x=>gleich(x.p,p)).length; if(t||n>=3) K.push(p); });
  return K.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r=".62" fill="#111"/>`).join(""); }
/* Raster nur am Bildschirm */
function vpcRasterSvg(){ return `<defs><pattern id="vpcRas" x="25" y="15" width="2.5" height="2.5" patternUnits="userSpaceOnUse"><circle cx="0" cy="0" r=".13" fill="#8FA0B4"/></pattern><pattern id="vpcRas10" x="25" y="15" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="0" cy="0" r=".22" fill="#6F8197"/></pattern></defs><g class="vpc-raster" pointer-events="none"><rect x="25" y="15" width="380" height="237" fill="url(#vpcRas)"/><rect x="25" y="15" width="380" height="237" fill="url(#vpcRas10)"/></g>`; }
/* ---- Fang ---- */
function vpcFangPunkte(ohne){ const P=[]; vpnAlle().forEach(e=>{ if(ohne&&ohne.has(e.id)) return; if(e.typ==="sz") vpcPins(e).forEach(p=>P.push(p)); else if(e.typ==="leitung") (e.pts||[]).forEach(p=>P.push(p)); else if(e.typ==="linie"||e.typ==="pfeil"){ P.push([e.x1,e.y1],[e.x2,e.y2]); } }); return P; }
function vpcFang(p,o={}){ let q=VPC.rfang?[Math.round((p[0]-25)/VPC_GR)*VPC_GR+25,Math.round((p[1]-15)/VPC_GR)*VPC_GR+15]:[Math.round(p[0]*2)/2,Math.round(p[1]*2)/2]; VPC.fangPkt=null;
  if(VPC.ofang&&!o.ohneObj){ let best=null, bd=o.r||2.2; vpcFangPunkte(o.ohne).forEach(t=>{ const d=Math.hypot(t[0]-p[0],t[1]-p[1]); if(d<bd){ bd=d; best=t; } }); if(best){ q=[best[0],best[1]]; VPC.fangPkt=q; } }
  return [Math.round(q[0]*10)/10,Math.round(q[1]*10)/10]; }
/* Rechtwinklig von a nach b: erst die längere Richtung */
const vpcEcke=(a,b,erstX)=>a[0]===b[0]||a[1]===b[1]?[]:[erstX?[b[0],a[1]]:[a[0],b[1]]];
/* ---- Zeichnen: Vorschau-Ebene ---- */
function vpcVorschau(html){ const svg=vpnSvgEl(); if(!svg) return; let g=svg.querySelector("#vpcVor"); if(!g){ g=vpnNS("g"); g.id="vpcVor"; g.setAttribute("pointer-events","none"); svg.appendChild(g); } g.innerHTML=html; }
const vpcMarke=p=>p?`<rect x="${p[0]-1.1}" y="${p[1]-1.1}" width="2.2" height="2.2" fill="none" stroke="#1F6FEB" stroke-width=".3"/>`:"";
document.addEventListener("pointerdown",e=>{ if(nav.v!=="vplan"||!["leitung","sz"].includes(VP.werk)||e.button!==0||!e.target.closest||!e.target.closest("#vpBlatt svg")||(VP_PTR&&VP_PTR.size>1)||vpnNurSchieben(e)||!vpDarf()) return;
  const p=vpPunkt(e); if(!p) return; e.preventDefault(); e.stopPropagation(); VP_ZIEH=null;
  if(VP.werk==="sz"){ const q=vpcFang(p), d=VPC_SZ[VPC.sz], bmk=vpcBmkNeu(VPC.sz); const r=vpnNeu({typ:"sz",sz:VPC.sz,x:q[0],y:q[1],rot:VPC.rot,bmk}); if(r){ VP.nsel=new Set([r.id]); VP.panel=true; } render(); return; }
  /* Leitung: Klick setzt Punkte, Doppelklick / Enter / Rechtsklick beendet, Klick auf einen Anschluss beendet von selbst */
  const q=vpcFang(p), Z=VPC.zug, jetzt=Date.now();
  if(!Z){ VPC.zug={pts:[q],t:jetzt}; return; }
  const l=Z.pts[Z.pts.length-1]; if(jetzt-Z.t<380&&Math.hypot(q[0]-l[0],q[1]-l[1])<.3){ vpcLeitungFertig(); return; }
  const erstX=Math.abs(q[0]-l[0])>=Math.abs(q[1]-l[1]); Z.pts.push(...vpcEcke(l,q,erstX)); if(q[0]!==l[0]||q[1]!==l[1]) Z.pts.push(q); Z.t=jetzt;
  if(VPC.fangPkt&&Z.pts.length>1) vpcLeitungFertig(); else vpcZeigeZug(q); },true);
document.addEventListener("pointermove",e=>{ if(nav.v!=="vplan"||!["leitung","sz"].includes(VP.werk)) return; if(!e.target.closest||!e.target.closest("#vpB")) return; const p=vpPunkt(e); if(!p) return;
  if(VP.werk==="sz"){ const q=vpcFang(p); vpcVorschau(`<g opacity=".55">${vpcForm({typ:"sz",sz:VPC.sz,x:q[0],y:q[1],rot:VPC.rot,bmk:vpcBmkNeu(VPC.sz)})}</g>`+vpcMarke(VPC.fangPkt)); return; }
  const q=vpcFang(p); vpcZeigeZug(q); });
function vpcZeigeZug(q){ const Z=VPC.zug; if(!Z){ vpcVorschau(vpcMarke(VPC.fangPkt)||`<circle cx="${q[0]}" cy="${q[1]}" r=".5" fill="#1F6FEB"/>`); return; }
  const l=Z.pts[Z.pts.length-1], erstX=Math.abs(q[0]-l[0])>=Math.abs(q[1]-l[1]), P=[...Z.pts,...vpcEcke(l,q,erstX),q];
  vpcVorschau(vpcLeitungSvg({pts:P,ph:VPC.ph})+vpcMarke(VPC.fangPkt)+`<circle cx="${Z.pts[0][0]}" cy="${Z.pts[0][1]}" r=".5" fill="#1F6FEB"/>`); }
function vpcLeitungFertig(){ const Z=VPC.zug; VPC.zug=null; vpcVorschau(""); if(!Z) return; const P=Z.pts.filter((q,i,a)=>!i||q[0]!==a[i-1][0]||q[1]!==a[i-1][1]);
  /* Zwischenpunkte auf einer Geraden entfernen */ const S=P.filter((q,i,a)=>i===0||i===a.length-1||!((a[i-1][0]===q[0]&&q[0]===a[i+1][0])||(a[i-1][1]===q[1]&&q[1]===a[i+1][1])));
  if(S.length<2) return; vpnNeu({typ:"leitung",pts:S,ph:VPC.ph}); render(); }
addEventListener("keydown",e=>{ if(nav.v!=="vplan"||!["leitung","sz"].includes(VP.werk)||document.activeElement?.matches?.("input,textarea,select")) return;
  if(VP.werk==="leitung"&&VPC.zug){ if(e.key==="Enter"){ e.preventDefault(); e.stopImmediatePropagation(); vpcLeitungFertig(); return; } if(e.key==="Escape"){ e.preventDefault(); e.stopImmediatePropagation(); VPC.zug=null; vpcVorschau(""); return; } if(e.key==="Backspace"&&VPC.zug.pts.length>1){ e.preventDefault(); e.stopImmediatePropagation(); VPC.zug.pts.pop(); return; } }
  if(VP.werk==="sz"&&(e.key==="r"||e.key==="R")&&!e.ctrlKey&&!e.metaKey){ e.preventDefault(); e.stopImmediatePropagation(); VPC.rot=(VPC.rot+90)%360; toast(`Gedreht: ${VPC.rot}°`); return; } },true);
document.addEventListener("contextmenu",e=>{ if(nav.v==="vplan"&&VP.werk==="leitung"&&VPC.zug){ e.preventDefault(); e.stopImmediatePropagation(); vpcLeitungFertig(); } },true);
/* Nächstes freies BMK: Kontakte übernehmen die zuletzt gesetzte Spule, sonst fortlaufend je Kennbuchstabe */
function vpcBmkNeu(sz){ const d=VPC_SZ[sz]; if(!d||!d.bmk) return ""; const A=vpcAlleSz();
  if(d.k&&d.bmk==="K"){ const sp=A.filter(x=>VPC_SZ[x.sz]&&VPC_SZ[x.sz].spule).sort((a,b)=>(b.created||0)-(a.created||0))[0]; if(sp&&sp.bmk) return sp.bmk; }
  const n=A.map(x=>String(x.bmk||"").match(new RegExp(`^-${d.bmk}(\\d+)$`))).filter(Boolean).map(m=>+m[1]); return `-${d.bmk}${(n.length?Math.max(...n):0)+1}`; }
/* Auswahl des Schaltzeichens: Menü mit Gruppen wie der Betriebsmittel-Katalog */
const vpcSzSvg=k=>`<svg class="ic" viewBox="-7 -2 14 19" aria-hidden="true" style="background:#fff;border-radius:4px">${VPC_SZ[k].d()}</svg>`;
function vpcSzMenue(x,y,fn){ const grp=g=>kontextMenu(x,y,[{t:"Zurück",ic:"back",fn:()=>vpcSzMenue(x,y,fn)},"-",...Object.entries(VPC_SZ).filter(([,d])=>d.g===g).map(([k,d])=>({t:d.t,svg:vpcSzSvg(k),an:VPC.sz===k,fn:()=>{ VPC.sz=k; vpcMerk(); fn&&fn(k); }}))]);
  kontextMenu(x,y,VPC_GRUPPEN.map(g=>{ const k=Object.keys(VPC_SZ).find(q=>VPC_SZ[q].g===g); return {t:g,svg:vpcSzSvg(Object.keys(VPC_SZ).find(q=>VPC_SZ[q].g===g&&q===VPC.sz)||k),an:VPC_SZ[VPC.sz]&&VPC_SZ[VPC.sz].g===g,kurz:"›",fn:()=>grp(g)}; })); }
function vpcLeiterMenue(x,y){ kontextMenu(x,y,VPC_PH.map(([k,t,c,da])=>({t,an:VPC.ph===k,svg:`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><line x1="3" y1="12" x2="21" y2="12" stroke="${c}" stroke-width="2.6" ${da?`stroke-dasharray="${da.split(" ").map(v=>v*2.4).join(" ")}"`:""}/></svg>`,fn:()=>{ VPC.ph=k; vpcMerk(); render(); }}))); }
/* Werkzeug wählen (Palette, Menüband, Tasten W und Z) */
function vpcWerk(w,anker){ if(w==="sz"){ const r=anker?anker.getBoundingClientRect():{right:innerWidth/2,top:200,left:innerWidth/2,bottom:200}; vpcSzMenue(anker?r.right+6:r.left,anker?r.top:r.bottom,()=>{ VP.werk="sz"; VPC.rot=0; VP.nsel.clear(); render(); }); return; }
  VP.werk=w; VPC.zug=null; VP.nsel.clear(); render(); }
document.addEventListener("click",e=>{ if(nav.v!=="vplan") return; const b=e.target.closest&&e.target.closest('[data-act^="vpc"]'); if(!b) return; const a=b.dataset.act; e.preventDefault(); e.stopPropagation();
  if(a==="vpcWerk") return vpcWerk(b.dataset.v,b);
  if(a==="vpcRaster"){ VPC.raster=!VPC.raster; vpcMerk(); render(); return; }
  if(a==="vpcRFang"){ VPC.rfang=!VPC.rfang; vpcMerk(); render(); toast(VPC.rfang?"Rasterfang an (2,5 mm)":"Rasterfang aus"); return; }
  if(a==="vpcOFang"){ VPC.ofang=!VPC.ofang; vpcMerk(); render(); toast(VPC.ofang?"Objektfang an – rastet an Anschlüssen ein":"Objektfang aus"); return; }
  if(a==="vpcLeiter"){ const r=b.getBoundingClientRect(); vpcLeiterMenue(r.right+6,r.top); return; }
  if(a==="vpcDreh"){ [...VP.nsel].forEach(id=>vpnSetz(id,o=>{ if(o.typ==="sz") o.rot=((+o.rot||0)+90)%360; })); render(); return; }
  if(a==="vpcObjPh"){ [...VP.nsel].forEach(id=>vpnSetz(id,o=>{ if(o.typ==="leitung") o.ph=b.dataset.v; })); render(); return; }
  if(a==="vpcObjSz"){ const r=b.getBoundingClientRect(); vpcSzMenue(r.left,r.bottom,k=>{ [...VP.nsel].forEach(id=>vpnSetz(id,o=>{ if(o.typ==="sz"){ o.sz=k; delete o.an; } })); render(); }); return; }
  if(a==="vpcMan"){ vpSetzPlan("art","man"); return; } },true);
addEventListener("keydown",e=>{ if(nav.v!=="vplan"||!$("#dlg").hidden||!$("#menu").hidden||document.activeElement?.matches?.("input,textarea,select")||document.activeElement?.closest?.("#vpt")||e.ctrlKey||e.metaKey||e.altKey||!vpDarf()) return;
  if(e.key==="w"||e.key==="W"){ e.preventDefault(); e.stopImmediatePropagation(); vpcWerk("leitung"); return; }
  if(e.key==="z"||e.key==="Z"){ e.preventDefault(); e.stopImmediatePropagation(); const el=document.querySelector('[data-act="vpcWerk"][data-v="sz"]'); vpcWerk("sz",el); return; }
  if((e.key==="g"||e.key==="G")&&typeof vpkAuf==="function"){ e.preventDefault(); e.stopImmediatePropagation(); vpkAuf(); return; }
  if(e.key==="F9"){ e.preventDefault(); VPC.rfang=!VPC.rfang; vpcMerk(); render(); toast(VPC.rfang?"Rasterfang an":"Rasterfang aus"); return; }
  if(e.key==="F3"){ e.preventDefault(); VPC.ofang=!VPC.ofang; vpcMerk(); render(); toast(VPC.ofang?"Objektfang an":"Objektfang aus"); return; }
  if(e.key==="F8"){ e.preventDefault(); VPC.raster=!VPC.raster; vpcMerk(); render(); return; }
  if((e.key==="r"||e.key==="R")&&VP.werk==="hand"&&[...VP.nsel].some(id=>(vpnGet(id)||{}).typ==="sz")){ e.preventDefault(); e.stopImmediatePropagation(); [...VP.nsel].forEach(id=>vpnSetz(id,o=>{ if(o.typ==="sz") o.rot=((+o.rot||0)+90)%360; })); render(); } },true);
/* Eigenschaften für Leitungen und Schaltzeichen */
function vpcPanelTeil(L){ const e=L[0], eins=L.length===1;
  if(L.every(x=>x.typ==="leitung")) return vpSek("o-leit","Leiter",`<div class="chips vp-chips">${VPC_PH.map(([k,t])=>`<button type="button" class="chip" data-act="vpcObjPh" data-v="${k}" aria-pressed="${L.every(x=>(x.ph||"L")===k)}">${t}</button>`).join("")}</div><p class="vpi-klein">Farbe und Linienart wie im Plan: L1 braun, L2 schwarz, L3 grau, N blau gestrichelt, PE grün-gelb.</p>`);
  if(eins&&e.typ==="sz"){ const d=vpcDef(e); return vpSek("o-sz","Schaltzeichen",`<button type="button" class="vpw-akt" data-act="vpcObjSz">${vpcSzSvg(e.sz)}<span>${esc(d.t)}</span></button>
      <div class="vp-2"><div class="tf fl vpw-mf"><input data-vpo="bmk" value="${esc(e.bmk||"")}" placeholder="${esc(d.bmk?"-"+d.bmk+"1":"")}" autocomplete="off"><label>BMK</label></div><div class="tf fl vpw-mf"><input data-vpo="an" value="${esc(e.an||"")}" placeholder="${esc(d.an.filter(Boolean).join("-"))}" autocomplete="off"><label>Anschlüsse</label></div></div>
      <div class="tf fl vpw-mf"><textarea data-vpo="text" rows="2" placeholder="z. B. Treppenhaus">${esc(e.text||"")}</textarea><label>Text</label></div>
      <button type="button" class="vpw-akt" data-act="vpcDreh" data-kurz="R">${icon("vpcDreh")}<span>Um 90° drehen</span></button>
      <p class="vpi-klein">${d.spule?"Unter der Spule stehen automatisch alle Kontakte mit gleichem BMK (Kontaktspiegel) mit Blatt und Feld.":d.k?"Gibt es eine Spule mit gleichem BMK, steht ihr Blatt und Feld am Kontakt.":"Anschlüsse mit Bindestrich trennen, z. B. 1-2."}</p>`); }
  return ""; }
