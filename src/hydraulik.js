/* ===== Hydraulischer Abgleich (Max 15.12.2026) =====
   Werkzeug in Gebäudetechnik → Werkzeuge. Am PC eigenes Fenster (irrgang-plaene-ha), aufgebaut wie die Verteilerpläne:
   Start (Begrüßung, Neu, Zuletzt bearbeitet, Überblick) und Arbeitsfläche (Office-Hülle vpw-*, A3-Blätter mit Rahmen).
   Daten am Gebäude (g.ha) – die Räume sind die Räume des Gebäudes (dieselben wie bei KNX).
   Rechnung nach dem Gedanken von Verfahren B: raumweise Heizlast → Heizkörper prüfen → Durchfluss → Voreinstellung,
   dazu Pumpe, Ausdehnungsgefäß und die Vorlauftemperatur, die die Heizkörper zulassen.
   Heizlast: übernommen (z. B. vom Energieberater) oder vereinfacht geschätzt (Hüllfläche, Richtwerte nach Baualter).
   nav: {v:"ha"} Start · {v:"ha",s:"projekte"|"anleitung"} · {v:"ha",g:<Gebäude-ID>} Arbeitsfläche · {v:"ha",g,s:"ventile"} Ventilliste (Handy) */
Object.assign(IC,{
  haHk:"M3 5h2v1h2V5h2v1h2V5h2v1h2V5h2v1h2V5h2v14h-2v-1h-2v1h-2v-1h-2v1h-2v-1H9v1H7v-1H5v1H3V5zm2 3v8h2V8H5zm4 0v8h2V8H9zm4 0v8h2V8h-2zm4 0v8h2V8h-2z",
  haVentil:"M3 6l8 6-8 6V6zm10 6 8-6v12l-8-6zM11 2h2v8h-2V2zM8 2h8v2H8V2z",
  haWp:"M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v14h14V5H5zm7 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm-1 2v2H9v2h2v2h2v-2h2v-2h-2V9h-2z",
  haGang:"M13.5 5.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3A7.3 7.3 0 0 0 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6a2 2 0 0 0-2.5-.8L6 8.3V13h2V9.6l1.8-.7",
  haStrang:"M5 3h2v18H5V3zm4 3h12v2H9V6zm0 5h12v2H9v-2zm0 5h12v2H9v-2z",
  haSchnitt:"M12 3 2 10h3v11h14V10h3L12 3zm5 16h-4v-5h-2v5H7v-7h10v7z",
  haPrev:"M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z",
  haFit:"M4 9V4h5v2H6v3H4zm11-5h5v5h-2V6h-3V4zM4 15h2v3h3v2H4v-5zm14 0h2v5h-5v-2h3v-3z",
  haPruef:"M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17zM3 3h11v2H3V3zm0 4h7v2H3V7z"});

/* ---- Ventile: kv-Werte je Voreinstellung bei Xp 2 K (Herstellerdatenblätter) – 8 = N ---- */
const HA_VENTILE={
  heimeier:{name:"Heimeier V-exact II",kurz:"V-exact II",schritt:.1,kv:[.049,.09,.15,.265,.33,.47,.59,.67]},
  danfoss:{name:"Danfoss RA-N 15",kurz:"RA-N 15",schritt:.5,kv:[.04,.09,.16,.25,.36,.43,.52,.73]},
  danfoss10:{name:"Danfoss RA-N 10",kurz:"RA-N 10",schritt:.5,kv:[.04,.09,.16,.25,.32,.38,.42,.56]},
  danfoss20:{name:"Danfoss RA-N 20",kurz:"RA-N 20",schritt:.5,kv:[.1,.16,.24,.33,.44,.56,.73,1.04]},
  alt:{name:"Altes Ventil ohne Voreinstellung",kurz:"ohne Voreinstellung",kv:null}};
const HA_VENT_WAHL=[["heimeier","Heimeier"],["danfoss","Danfoss 15"],["danfoss10","Danfoss 10"],["danfoss20","Danfoss 20"],["alt","ohne Voreinst."]];
/* ---- Baualter: Richtwerte für U-Werte in W/(m²K) – typische Werte für den Bestand, im Projekt änderbar ---- */
const HA_BJ=[["alt1","bis 1948",{aw:1.7,fe:2.8,da:1.4,ke:1.2}],["alt2","1949–1968",{aw:1.4,fe:2.8,da:1.4,ke:1}],["bj69","1969–1978",{aw:1,fe:2.8,da:.8,ke:1}],
  ["bj79","1979–1994",{aw:.7,fe:2.7,da:.45,ke:.7}],["bj95","1995–2009",{aw:.45,fe:1.5,da:.3,ke:.5}],["bj10","ab 2010",{aw:.28,fe:1.3,da:.2,ke:.35}]];
const HA_SAN=[["fe","Fenster neu",1.1],["aw","Fassade gedämmt",.3],["da","Dach gedämmt",.2],["ke","Kellerdecke gedämmt",.35]];
const HA_AUSL=[["35/28","35/28 °C"],["45/35","45/35 °C"],["55/45","55/45 °C"],["70/50","70/50 °C"]];
const HA_NETZ={niedrig:60,mittel:100,hoch:150};   /* Rohrreibung in Pa/m – kurze, mittlere, lange/verwinkelte Leitungen */
const HA_MAG=[8,12,18,25,35,50,80,100,140,200,250,300];
const HA_E=[[10,0],[20,.18],[30,.44],[40,.79],[50,1.21],[60,1.71],[70,2.27],[80,2.9],[90,3.59]];   /* Ausdehnung von Wasser ab 10 °C in % */
const HA_TI_ART={bad:24,dusche:24,flur:18,diele:18,treppe:15,wasch:18,umkleide:22};
const HA_UNBEH=new Set(["keller","lager","abstell","garage","technik","heizung","server","verteil","archiv","aussen","aufzug","halle","produktion"]);
const HA_VORL={
  efh:{t:"Einfamilienhaus",u:"EG und OG, 10 Räume",E:[["EG",0,["Wohnen / Essen","Küche","Gäste-WC","Diele","Büro"]],["OG",1,["Schlafen","Kind 1","Kind 2","Bad","Flur OG"]]]},
  whg:{t:"Wohnung",u:"eine Etage, 6 Räume",E:[["EG",0,["Wohnen","Küche","Schlafen","Kind","Bad","Flur"]]]},
  leer:{t:"Keine",u:"Räume lege ich selbst an",E:[]}};

/* ---- Zahlen ---- */
const haZ=(v,d=0)=>v==null||!isFinite(v)?"–":(+v).toLocaleString("de-DE",{minimumFractionDigits:d,maximumFractionDigits:d});
const haN=v=>{ if(v==null||v==="") return null; const n=parseFloat(String(v).replace(/\./g,"").replace(",",".")); return isFinite(n)?n:null; };
const haNk=v=>{ if(v==null||v==="") return null; const n=parseFloat(String(v).replace(",",".")); return isFinite(n)?n:null; };   /* Kommazahlen (m, m², kW) – Punkt als Komma erlaubt */
const haStText=(st,ve)=>{ if(st==null) return "–"; if(st>=8-1e-9) return "N"; const s=(HA_VENTILE[ve]||{}).schritt||.1; return haZ(st,s<.5?1:(Math.abs(st%1)>.01?1:0)); };

/* ---- Daten ---- */
const HA_STD={tv:55,tr:45,te:-12,bj:"bj79",san:{},h:2.5,stockh:2.9,ventil:"heimeier",netz:"mittel",dpv:100,dpErz:150,lkw:10,puffer:0,psv:3,wp:"",pumpe:"Proportionaldruck",fuss:"",absenk:"",notiz:""};
function haNorm(g){ if(!g.ha||typeof g.ha!=="object") g.ha={}; const H=g.ha; H.a=Object.assign({},HA_STD,H.a||{}); H.a.san=H.a.san||{}; H.raeume=H.raeume||{}; H.hks=Array.isArray(H.hks)?H.hks:[]; return H; }
const haProjekte=()=>[...DB.gebaeude.values()].filter(g=>g&&!g.deleted&&g.ha&&!g.ha.weg);
const haGeb=id=>{ const g=id&&DB.gebaeude.get(id); if(!g||g.deleted||!g.ha||g.ha.weg) return null; ecGebNorm(g); haNorm(g); return g; };
const haKunde=g=>{ const o=ecOrt(g.ortId); return {o,name:o.titel||"Projekt",k:o.kunde,s:o.standort}; };
let HA_SPEICHER_T=null;
function haSpeichern(g,sofort){ const H=g.ha; H.updated=Date.now(); H.von=(typeof ME!=="undefined"&&ME.name)||""; clearTimeout(HA_SPEICHER_T);
  const f=()=>ecGebSpeichern(g); if(sofort) f(); else HA_SPEICHER_T=setTimeout(f,500); }
/* Räume des Gebäudes in Etagen-Reihenfolge (unten nach oben) */
function haRaeume(g){ const E=ecEtagen(g), out=[]; E.forEach(e=>(e.raeume||[]).forEach(r=>out.push({r,e,eb:ecEbene(e)}))); return out; }
/* Vorschlag unbeheizt: Keller-, Lager-, Technikräume – im Keller alles außer Wohnen und Arbeiten */
function haUnbeh(g,r,e){ const art=typeof raVon==="function"?raVon(g,r,e):"", kat=(typeof RA_LISTE!=="undefined"&&RA_LISTE.find(a=>a.id===art)||{}).kat||"";
  if(HA_UNBEH.has(art)) return true; if(/keller|lager|abstell|garage|technik|heizung/i.test(r.name||"")&&!/flur/i.test(r.name||"")) return true;
  return ecEbene(e)<0&&!["wohnen","arbeit"].includes(kat); }
function haRaumStd(g,x){ const art=typeof raVon==="function"?raVon(g,x.r,x.e):"", E=ecEtagen(g).filter(e=>(e.raeume||[]).length), ebs=E.map(ecEbene);
  const unbeh=haUnbeh(g,x.r,x.e);
  const beheizt=ebs.filter((v,i)=>E[i].raeume.some(r=>!haUnbeh(g,r,E[i])));
  const oben=x.eb>=Math.max(...beheizt,x.eb)?"kalt":"beheizt", unten=x.eb<=Math.min(...beheizt,x.eb)?(ebs.some(v=>v<x.eb)?"keller":"erdreich"):"beheizt";
  return {ti:unbeh?null:(HA_TI_ART[art]||20),aus:unbeh,oben,unten}; }
function haRaum(g,x){ const H=haNorm(g), m=H.raeume[x.r.id]||{}, d=haRaumStd(g,x); return Object.assign({},d,m,{aus:m.aus!=null?m.aus:d.aus,ti:m.ti!=null&&m.ti!==""?+m.ti:d.ti}); }
const haRaumSetz=(g,rid,k,v)=>{ const H=haNorm(g); H.raeume[rid]=H.raeume[rid]||{}; if(v===null||v===undefined) delete H.raeume[rid][k]; else H.raeume[rid][k]=v; };
const haHksVon=(g,rid)=>haNorm(g).hks.filter(h=>h.raumId===rid);
function haHkNeu(g,rid){ const h={id:uid(),raumId:rid,nl:"",bez:"",ventil:""}; haNorm(g).hks.push(h); return h; }
/* jeder beheizte Raum bekommt einen Heizkörper, solange er keinen hat */
function haHksAuffuellen(g){ let n=0; haRaeume(g).forEach(x=>{ const m=haRaum(g,x); if(!m.aus&&!haHksVon(g,x.r.id).length&&!m.keinHk){ haHkNeu(g,x.r.id); n++; } }); return n; }
function haU(a){ const b=(HA_BJ.find(x=>x[0]===a.bj)||HA_BJ[3])[2], U={...b}; HA_SAN.forEach(([k,,v])=>{ if(a.san&&a.san[k]) U[k]=Math.min(U[k],v); });
  ["aw","fe","da","ke"].forEach(k=>{ const o=haNk(a["u_"+k]); if(o!=null) U[k]=o; }); return U; }
const haWb=a=>["alt1","alt2","bj69","bj79"].includes(a.bj)?.1:.05;   /* Zuschlag Wärmebrücken */
function haTln(tv,tr,ti){ if(!(tv>tr&&tr>ti)) return null; return (tv-tr)/Math.log((tv-ti)/(tr-ti)); }
const haF=(tv,tr,ti)=>{ const t=haTln(tv,tr,ti); return t?Math.pow(t/49.83,1.3):null; };
/* kleinste Vorlauftemperatur (bei gleicher Spreizung), mit der der Heizkörper die Heizlast schafft */
function haTvMin(nl,q,ti,sp){ if(!(nl>0&&q>0&&sp>0)) return null; let lo=ti+sp+.2, hi=95; if(nl*haF(hi,hi-sp,ti)<q) return Infinity;
  for(let i=0;i<40;i++){ const m=(lo+hi)/2; if(nl*haF(m,m-sp,ti)>=q) hi=m; else lo=m; } return hi; }
function haStufe(ve,kv){ const V=HA_VENTILE[ve]; if(!V||!V.kv||!(kv>0)) return {st:null}; const K=V.kv;
  if(kv<=K[0]) return {st:1,kv:K[0],grenze:kv<K[0]*.9?"klein":""};
  if(kv>=K[7]) return {st:8,kv:K[7],grenze:kv>K[7]*1.03?"offen":""};
  let i=0; while(K[i+1]<kv) i++; let st=i+1+(kv-K[i])/(K[i+1]-K[i]); st=Math.round(st/V.schritt)*V.schritt; st=Math.min(8,Math.max(1,st));
  const j=Math.min(6,Math.floor(st)-1), kvS=K[j]+(K[j+1]-K[j])*(st-(j+1)); return {st,kv:kvS,grenze:""}; }
function haE(t){ for(let i=1;i<HA_E.length;i++) if(t<=HA_E[i][0]){ const [a,ea]=HA_E[i-1],[b,eb]=HA_E[i]; return ea+(eb-ea)*(t-a)/(b-a); } return HA_E[HA_E.length-1][1]; }

/* ---- Rechnung ---- */
function haRechne(g){ const H=haNorm(g), A=H.a, U=haU(A), wb=haWb(A), tv=+A.tv, tr=+A.tr, te=+A.te, sp=tv-tr, X=haRaeume(g);
  const R=[], HK=[], W=[]; const ebs=X.map(x=>x.eb), ebMin=ebs.length?Math.min(...ebs):0, ebMax=ebs.length?Math.max(...ebs):0;
  X.forEach(x=>{ const m=haRaum(g,x), r={id:x.r.id,name:x.r.name||"Raum",et:x.e.name||"",eb:x.eb,m,hks:haHksVon(g,x.r.id)};
    R.push(r); if(m.aus) return;
    const ti=+m.ti, dT=ti-te;
    if(m.art==="direkt"){ r.q=haN(m.ql); r.quelle="übernommen"; if(r.q==null) W.push({t:"f",r:r.id,x:`${r.name}: Heizlast fehlt`}); }
    else { const a=haNk(m.a), h=haNk(m.h)||+A.h, aw=haNk(m.aw)||0, af0=haNk(m.af), af=aw>0?(af0!=null?af0:Math.round(a*.15*10)/10):0;
      r.quelle="geschätzt"; r.a=a; r.h=h; r.af=af; r.afSchaetz=aw>0&&af0==null;
      if(a==null){ r.q=null; W.push({t:"f",r:r.id,x:`${r.name}: Fläche fehlt`}); }
      else { const Aaw=Math.max(0,aw*h-af), oben=m.oben==="kalt"?a*(U.da+wb)*.9:0, unten=m.unten==="keller"?a*(U.ke+wb)*.5:m.unten==="erdreich"?a*(U.ke+wb)*.45:0;
        r.qt=(Aaw*(U.aw+wb)+af*(U.fe+wb)+oben+unten)*dT; r.qv=.34*.5*a*h*dT; r.q=r.qt+r.qv; } }
    if(r.q!=null&&haNk(m.a)) r.wm2=r.q/haNk(m.a);
    if(!r.hks.length){ if(r.q>0) W.push({t:"w",r:r.id,x:`${r.name}: kein Heizkörper eingetragen`}); return; }
    const nls=r.hks.map(h=>haN(h.nl)), alle=nls.every(v=>v>0), sum=alle?nls.reduce((s,v)=>s+v,0):0;
    r.hks.forEach((h,i)=>{ const q=r.q==null?null:r.q*(alle?nls[i]/sum:1/r.hks.length), nl=nls[i], f=haF(tv,tr,ti), ve=h.ventil||A.ventil;
      const o={h,id:h.id,raum:r,q,nl,leist:nl>0&&f?nl*f:null,v:q!=null&&sp>0?q/(1.163*sp):null,ve,ti,eb:x.eb,nr:i+1,n:r.hks.length};
      o.reicht=o.leist==null||q==null?null:o.leist>=q*.97; o.tvMin=haTvMin(nl,q,ti,sp); HK.push(o); }); });
  /* Wege: Höhe über der Technik + Weg auf der Etage – ergibt den Druckverlust im Rohrnetz je Heizkörper */
  const proEt={}; HK.forEach(o=>{ const i=proEt[o.eb]=(proEt[o.eb]||0)+1; o.L=2*((o.eb-ebMin)*(+A.stockh||2.9)+6+3*(i-1)); o.dpr=(HA_NETZ[A.netz]||100)*o.L*1.3/100; });
  const Pmax=HK.length?Math.max(...HK.map(o=>o.dpr)):0, dpv=+A.dpv||100;
  HK.forEach(o=>{ o.dpv=dpv+(Pmax-o.dpr); if(o.v>0){ o.kvSoll=(o.v/1000)/Math.sqrt(o.dpv/1000); const S=haStufe(o.ve,o.kvSoll); o.st=S.st; o.grenze=S.grenze; if(S.kv) o.dpIst=Math.pow((o.v/1000)/S.kv,2)*1000; } });
  HK.forEach(o=>{ const n=o.n>1?` ${o.nr}`:"";
    if(o.ve==="alt") W.push({t:"w",h:o.id,x:`${o.raum.name}${n}: Ventil ohne Voreinstellung – Ventileinsatz tauschen`});
    if(o.nl==null&&o.q!=null) W.push({t:"i",h:o.id,x:`${o.raum.name}${n}: Normleistung fehlt – Heizkörper nicht geprüft`});
    if(o.reicht===false) W.push({t:"w",h:o.id,x:`${o.raum.name}${n}: Heizkörper zu klein (${haZ(o.leist)} statt ${haZ(o.q)} W)`});
    if(o.grenze==="offen") W.push({t:"w",h:o.id,x:`${o.raum.name}${n}: Ventil ganz offen – Durchfluss reicht nicht`});
    if(o.grenze==="klein") W.push({t:"i",h:o.id,x:`${o.raum.name}${n}: kleinste Einstellung – Durchfluss sehr gering`}); });
  const Q=R.reduce((s,r)=>s+(r.q||0),0), Vg=HK.reduce((s,o)=>s+(o.v||0),0), Hp=dpv+Pmax+(+A.dpErz||0);
  const tvm=HK.filter(o=>o.tvMin!=null);
  const tvMin=tvm.length?Math.max(...tvm.map(o=>o.tvMin)):null, grenzHk=tvm.length?tvm.reduce((a,b)=>b.tvMin>a.tvMin?b:a):null;
  /* Ausdehnungsgefäß (vereinfacht): Anlagenvolumen aus der Leistung, Vordruck aus der Höhe */
  const VA=Q/1000*(+A.lkw||10)+(haNk(A.puffer)||0), e=haE(tv), Ve=VA*e/100, VV=Math.max(VA*.005,3), hst=(ebMax-ebMin)*(+A.stockh||2.9)+1.5;
  const p0=Math.max(.7,Math.ceil((hst*.0981+.2)*10)/10), psv=+A.psv||3, pe=psv-.5, Vn=pe>p0?(Ve+VV)*(pe+1)/(pe-p0):null, mag=Vn?HA_MAG.find(v=>v>=Vn)||Math.ceil(Vn):null;
  return {R,HK,W,Q,Vg,Hp,Hm:Hp/98.0665,Pmax,dpv,tv,tr,te,sp,U,wb,tvMin,grenzHk,mag:{VA,e,Ve,VV,hst,p0,pa:p0+.3,pe,psv,Vn,gr:mag},
    fehlt:W.filter(w=>w.t==="f").length,warn:W.filter(w=>w.t==="w").length}; }

/* ===== Zeichnungen (A3-Blätter mit dem Rahmen der Verteilerpläne) ===== */
const HA_VL="#D8343F", HA_RL="#2F6FDB", HA_ST="#2b2d33", HA_GR="#6b6f78", HA_TON="#FFDAD8", HA_ONT="#410007", HA_WA="#FFE9C7", HA_WAT="#6b3e00", HA_OK="#D7F0DF", HA_OKT="#0f5130";
const haX=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const haT=(x,y,s,t,o={})=>`<text x="${+(+x).toFixed(2)}" y="${+(+y).toFixed(2)}" font-size="${s}" font-weight="${o.w||400}" text-anchor="${o.a||"start"}" fill="${o.f||HA_ST}">${haX(t)}</text>`;
const haKurz=(t,n)=>{ t=String(t||""); return t.length>n?t.slice(0,Math.max(1,n-1))+"…":t; };
function haHkSym(x,y,w,h){ let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.2" fill="#fff" stroke="${HA_ST}" stroke-width="0.45"/>`; const n=Math.max(3,Math.round(w/2.4));
  for(let i=1;i<n;i++) s+=`<line x1="${(x+i*w/n).toFixed(2)}" y1="${y+1.5}" x2="${(x+i*w/n).toFixed(2)}" y2="${y+h-1.5}" stroke="#9aa0a8" stroke-width="0.3"/>`; return s; }
const haVentSym=(x,y)=>`<path d="M${x-1.8} ${y-2.2} L${x+1.8} ${y-2.2} L${x-1.8} ${y+2.2} L${x+1.8} ${y+2.2} Z" fill="#fff" stroke="${HA_ST}" stroke-width="0.4"/><circle cx="${x-3.6}" cy="${y}" r="1.5" fill="#fff" stroke="${HA_ST}" stroke-width="0.4"/><line x1="${x-2.1}" y1="${y}" x2="${x}" y2="${y}" stroke="${HA_ST}" stroke-width="0.4"/>`;
function haMarke(x,y,o){ const t=o.ve==="alt"?"tauschen":haStText(o.st,o.ve), warn=o.ve==="alt"||o.grenze==="offen"||o.reicht===false, w=Math.max(10,t.length*1.9+4);
  return `<rect x="${x}" y="${y}" width="${w}" height="5.4" rx="2.7" fill="${warn?HA_WA:HA_TON}"/>`+haT(x+w/2,y+3.95,2.9,t,{w:800,a:"middle",f:warn?HA_WAT:HA_ONT}); }
const haPumpe=(x,y)=>`<circle cx="${x}" cy="${y}" r="3.4" fill="#fff" stroke="${HA_ST}" stroke-width="0.5"/><path d="M${x-2.4} ${y+1.6} L${x} ${y-2.6} L${x+2.4} ${y+1.6} Z" fill="${HA_ST}"/>`;
const haMagSym=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="4.6" ry="5.4" fill="#E3E8F0" stroke="${HA_ST}" stroke-width="0.45"/><line x1="${x-4.6}" y1="${y}" x2="${x+4.6}" y2="${y}" stroke="${HA_ST}" stroke-width="0.35"/>`;
const haVlL=(d,w=.9)=>`<path d="${d}" stroke="${HA_VL}" stroke-width="${w}" fill="none"/>`, haRlL=(d,w=.9)=>`<path d="${d}" stroke="${HA_RL}" stroke-width="${w}" fill="none" stroke-dasharray="2.2 1"/>`;
const haTitel=(t,u)=>haT(28,24,4.6,t,{w:800})+haT(402,24,2.7,u,{a:"end",f:HA_GR})+`<line x1="28" y1="26.5" x2="402" y2="26.5" stroke="#c9cbd1" stroke-width="0.4"/>`;
const haHkLbl=o=>o.raum.name+(o.n>1?` ${o.nr}`:"");
function haAnlText(C,g){ const A=g.ha.a; return `Wärmepumpe ${A.tv}/${A.tr} °C · ${HA_VENTILE[A.ventil].name} · Rohrnetz ${A.netz}`; }

/* -- Strangschema: Etagen übereinander, Heizkörper an Vor- und Rücklauf -- */
function haStrang(g,C){ const sel=HA.sel; let s=haTitel("Rohrnetz",haAnlText(C,g)+" · Strangschema");
  const F=[...new Set(C.HK.map(o=>o.eb))].sort((a,b)=>b-a);
  if(!F.length) return s+haT(215,140,4,"Noch keine Heizkörper – Raumgang starten oder Räume anlegen",{a:"middle",f:HA_GR});
  const yTop=32, yTech=206, bh=Math.min(62,(yTech-yTop-4)/F.length), X0=84, X1=400;
  const etName=eb=>{ const o=C.HK.find(h=>h.eb===eb); return o?o.raum.et:""; };
  F.forEach((eb,fi)=>{ const top=yTop+fi*bh, yv=top+bh*.2, hkTop=top+bh*.44, hh=Math.max(6,Math.min(12,bh*.2)), H=C.HK.filter(o=>o.eb===eb), n=H.length, slot=(X1-X0)/n, w=Math.max(9,Math.min(30,slot-16)), fs=Math.max(2,Math.min(3.1,slot/16));
    if(fi) s+=`<line x1="28" y1="${top}" x2="402" y2="${top}" stroke="#c9cbd1" stroke-width="0.35" stroke-dasharray="2 1.5"/>`;
    s+=haT(28,top+6,3.4,etName(eb),{w:800,f:HA_GR});
    s+=haVlL(`M60 ${yv} H${X1-2}`)+haRlL(`M66 ${yv+5} H${X1-2}`);
    H.forEach((o,i)=>{ const cx=X0+slot*(i+.5), hx=cx-w/2, vx=hx+3, an=sel==="h:"+o.id;
      s+=`<g data-hak="h:${o.id}" class="ha-ziel">`;
      s+=`<rect x="${hx-12}" y="${yv+6}" width="${w+20}" height="${hkTop-yv+hh+12}" rx="3" fill="${an?HA_TON:"#fff"}" opacity="${an?.6:0}"/>`;
      s+=haVlL(`M${vx} ${yv} V${hkTop}`,.7)+haRlL(`M${hx+w} ${hkTop+hh*.75} H${hx+w+3} V${yv+5}`,.7);
      s+=haHkSym(hx,hkTop,w,hh)+haVentSym(vx,hkTop-4.5)+haMarke(hx-11.5,hkTop-8.4,o);
      s+=haT(cx,hkTop+hh+4.6,fs,haKurz(haHkLbl(o),Math.round(slot/2.2)),{w:800,a:"middle"});
      s+=haT(cx,hkTop+hh+4.6+fs*1.35,fs*.84,`${haZ(o.q)} W · ${haZ(o.v,1)} l/h`,{a:"middle",f:HA_GR});
      s+=`</g>`; }); });
  const yR=yTop+(F.length-1)*bh+bh*.2;
  s+=haVlL(`M60 ${yTech+20} V${yTop+bh*.2}`)+haRlL(`M66 ${yTech+20} V${yTop+bh*.2+5}`);
  s+=`<line x1="28" y1="${yTech-6}" x2="402" y2="${yTech-6}" stroke="#c9cbd1" stroke-width="0.35" stroke-dasharray="2 1.5"/>`+haT(28,yTech,3.4,"Technik",{w:800,f:HA_GR});
  s+=`<g data-hak="anl" class="ha-ziel"><rect x="34" y="${yTech+20}" width="52" height="22" rx="3" fill="#F5F5F7" stroke="${HA_ST}" stroke-width="0.45"/>`+haT(60,yTech+29,3.1,"Wärmepumpe",{w:800,a:"middle"})+haT(60,yTech+34.4,2.6,`${g.ha.a.wp?haZ(haNk(g.ha.a.wp),1)+" kW · ":""}${C.tv}/${C.tr} °C`,{a:"middle",f:HA_GR})+haT(60,yTech+38.8,2.6,`${haZ(C.Vg/1000,2)} m³/h`,{a:"middle",f:HA_GR})+`</g>`;
  s+=haPumpe(60,yTech+8)+haT(71,yTech+7,3,"Pumpe",{w:800})+haT(71,yTech+11.4,2.6,`Förderhöhe ${haZ(C.Hm,2)} m · ${haZ(C.Vg/1000,2)} m³/h`,{f:HA_GR});
  s+=haRlL(`M66 ${yTech+16} H112`,.7)+haMagSym(118,yTech+16)+haT(126,yTech+15,3,"Ausdehnungsgefäß",{w:800})+haT(126,yTech+19.4,2.6,`${C.mag.gr||"–"} l · Vordruck ${haZ(C.mag.p0,1)} bar · Fülldruck ${haZ(C.mag.pa,1)} bar`,{f:HA_GR});
  s+=haLegende(270,yTech+38); return s; }
function haLegende(x,y){ return `<line x1="${x}" y1="${y}" x2="${x+9}" y2="${y}" stroke="${HA_VL}" stroke-width="0.9"/>`+haT(x+11,y+1,2.6,"Vorlauf",{f:HA_GR})+
  `<line x1="${x+28}" y1="${y}" x2="${x+37}" y2="${y}" stroke="${HA_RL}" stroke-width="0.9" stroke-dasharray="2.2 1"/>`+haT(x+39,y+1,2.6,"Rücklauf",{f:HA_GR})+
  `<rect x="${x+56}" y="${y-3}" width="10" height="5.4" rx="2.7" fill="${HA_TON}"/>`+haT(x+61,y+.95,2.9,"3,9",{w:800,a:"middle",f:HA_ONT})+haT(x+68,y+1,2.6,"Voreinstellung",{f:HA_GR}); }

/* -- Gebäudeschnitt: Haus mit Etagen und Räumen, Heizkörper im Raum -- */
function haSchnitt(g,C){ const sel=HA.sel, A=g.ha.a; let s=haTitel("Rohrnetz",haAnlText(C,g)+" · Gebäudeschnitt");
  const E=ecEtagen(g).filter(e=>(e.raeume||[]).length), heiz=e=>(e.raeume||[]).some(r=>{ const q=C.R.find(x=>x.id===r.id); return q&&!q.m.aus; }), oben=E.filter(e=>ecEbene(e)>=0&&heiz(e)).sort((a,b)=>ecEbene(b)-ecEbene(a)), kg=E.filter(e=>ecEbene(e)<0).sort((a,b)=>ecEbene(b)-ecEbene(a))[0];
  if(!E.length) return s+haT(215,140,4,"Noch keine Räume – im Gebäude anlegen oder beim Neuanlegen eine Vorlage wählen",{a:"middle",f:HA_GR});
  const L=72, R=350, yE=72, yG=192, fh=(yG-yE)/Math.max(1,oben.length);
  s+=`<path d="M${L-8} ${yE} L${(L+R)/2} ${Math.max(34,yE-34)} L${R+8} ${yE}" fill="none" stroke="${HA_ST}" stroke-width="1.1" stroke-linejoin="round"/>`;
  s+=`<rect x="28" y="${yG}" width="374" height="${kg?48:22}" fill="#EFEDE8"/><line x1="28" y1="${yG}" x2="402" y2="${yG}" stroke="${HA_ST}" stroke-width="0.6"/>`;
  s+=`<rect x="${L}" y="${yE}" width="${R-L}" height="${(kg?yG+40:yG)-yE}" fill="#fff" stroke="${HA_ST}" stroke-width="1.05"/>`;
  const rx=R-9;   /* Steigstrang im Schacht rechts */
  const etage=(e,y0,y1)=>{ const X=(e.raeume||[]), wt=X.map(r=>{ const m=haRaum(g,{r,e,eb:ecEbene(e)}); return Math.max(10,Math.sqrt(Math.max(4,haNk(m.a)||14))*(1+.25*Math.max(0,haHksVon(g,r.id).length-1))); }), sum=wt.reduce((a,b)=>a+b,0);
    let x=L; const bot=y1-1.2; s+=`<rect x="${L}" y="${y1-1.2}" width="${R-L}" height="2.4" fill="#B9BCC4"/>`;
    s+=haVlL(`M${L+3} ${bot-6.5} H${rx}`,.8)+haRlL(`M${L+3} ${bot-4} H${rx+4}`,.8);
    X.forEach((r,i)=>{ const w=(R-L)*wt[i]/sum, x0=x, x1=x+w; x=x1; const m=haRaum(g,{r,e,eb:ecEbene(e)}), RR=C.R.find(q=>q.id===r.id)||{}, fs=Math.max(2,Math.min(3.1,w/11)), an=sel==="r:"+r.id;
      if(i) s+=`<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${bot}" stroke="#B9BCC4" stroke-width="0.7"/>`;
      s+=`<g data-hak="r:${r.id}" class="ha-ziel"><rect x="${x0+.5}" y="${y0+.5}" width="${w-1}" height="${bot-y0-1}" fill="${an?HA_TON:m.aus?"#F3F3F5":"#fff"}" opacity="${an?.55:1}"/>`;
      s+=haT(x0+2.5,y0+fs*1.9,fs,haKurz(r.name,Math.round(w/(fs*.62))),{w:800})+haT(x0+2.5,y0+fs*1.9+fs*1.3,fs*.84,m.aus?"unbeheizt":`${m.ti} °C · ${RR.q!=null?haZ(RR.q)+" W":"Heizlast fehlt"}`,{f:HA_GR})+`</g>`;
      const H=C.HK.filter(o=>o.raum.id===r.id), n=H.length;
      H.forEach((o,j)=>{ const hw=Math.max(8,Math.min(22,w/n-14)), cx=x0+w*(j+.5)/n, hx=cx-hw/2, hy=bot-16.5, anh=sel==="h:"+o.id;
        s+=`<g data-hak="h:${o.id}" class="ha-ziel">${anh?`<rect x="${hx-12.5}" y="${hy-10}" width="${hw+16}" height="24" rx="3" fill="${HA_TON}" opacity=".7"/>`:""}`;
        s+=haVlL(`M${hx+2.5} ${hy} V${bot-6.5}`,.6)+haRlL(`M${hx+hw} ${hy+7.5} H${hx+hw+2.5} V${bot-4}`,.6)+haHkSym(hx,hy,hw,9.5)+haVentSym(hx+2.5,hy-4)+haMarke(hx-11,hy-8.2,o)+`</g>`; }); });
  };
  oben.forEach((e,i)=>etage(e,yE+i*fh,yE+(i+1)*fh));
  s+=haVlL(`M${rx} ${kg?yG+12:yG+8} V${yE+fh-7.7}`)+haRlL(`M${rx+4} ${kg?yG+15:yG+11} V${yE+fh-5.2}`);
  oben.forEach((e,i)=>{ s+=haT(R+6,yE+(i+.5)*fh,3.4,e.name||"",{w:800,f:HA_GR}); });
  if(kg){ const y0=yG+1.5, y1=yG+40; const X=kg.raeume||[], tech=X.find(r=>/technik|heiz/i.test(r.name||""))||null;
    s+=haT(R+6,yG+22,3.4,kg.name||"KG",{w:800,f:HA_GR});
    const tw=Math.min(90,(R-L)*.34); s+=`<line x1="${L+tw}" y1="${y0}" x2="${L+tw}" y2="${y1}" stroke="#B9BCC4" stroke-width="0.7"/>`+haT(L+2.5,y0+5.5,3,tech?tech.name:"Technik",{w:800});
    const rest=X.filter(r=>r!==tech).map(r=>r.name).slice(0,4).join(", "); if(rest) s+=haT(L+tw+3,y0+5.5,2.6,haKurz(rest,60),{f:HA_GR});
    s+=`<g data-hak="anl" class="ha-ziel"><rect x="${L+6}" y="${y0+10}" width="26" height="24" rx="2.5" fill="#F5F5F7" stroke="${HA_ST}" stroke-width="0.45"/>`+haT(L+19,y0+20,2.6,"Wärme-",{w:800,a:"middle"})+haT(L+19,y0+23.8,2.6,"pumpe",{w:800,a:"middle"})+haT(L+19,y0+28.6,2.3,`${A.wp?haZ(haNk(A.wp),1)+" kW":""}`,{a:"middle",f:HA_GR})+`</g>`;
    s+=haVlL(`M${L+32} ${y0+14} H${rx} V${yG+12}`)+haRlL(`M${L+32} ${y0+18} H${rx+4} V${yG+15}`);
    s+=haPumpe(L+46,y0+14)+haT(L+40,y0+31.5,2.5,`Pumpe ${haZ(C.Hm,2)} m · ${haZ(C.Vg/1000,2)} m³/h`,{f:HA_GR});
    s+=haRlL(`M${L+tw+14} ${y0+18} V${y0+25}`,.6)+haMagSym(L+tw+14,y0+30.5)+haT(L+tw+21,y0+31.5,2.5,`Ausdehnungsgefäß ${C.mag.gr||"–"} l · ${haZ(C.mag.p0,1)} bar`,{f:HA_GR}); }
  else { s+=`<g data-hak="anl" class="ha-ziel"><rect x="34" y="${yG-22}" width="30" height="22" rx="2.5" fill="#F5F5F7" stroke="${HA_ST}" stroke-width="0.45"/>`+haT(49,yG-13,2.6,"Wärme-",{w:800,a:"middle"})+haT(49,yG-9.2,2.6,"pumpe",{w:800,a:"middle"})+`</g>`;
    s+=haVlL(`M64 ${yG-6} H${L} M${L} ${yG+8} H${rx}`)+haRlL(`M64 ${yG-3} H${L} M${L} ${yG+11} H${rx+4}`)+haVlL(`M${L} ${yG-6} V${yG+8}`)+haRlL(`M${L} ${yG-3} V${yG+11}`);
    s+=haPumpe(L+20,yG+8)+haT(L+28,yG+17,2.5,`Pumpe ${haZ(C.Hm,2)} m · ${haZ(C.Vg/1000,2)} m³/h · Ausdehnungsgefäß ${C.mag.gr||"–"} l · ${haZ(C.mag.p0,1)} bar`,{f:HA_GR}); }
  s+=haLegende(270,247); return s; }

/* -- Tabellen-Blätter -- */
function haTab(y,K,Z,o={}){ const x0=28, rh=o.rh||6.2; let s=`<rect x="${x0}" y="${y}" width="374" height="7" fill="#EEF1F5"/>`; let x=x0;
  K.forEach(([t,w,a])=>{ s+=haT(a==="end"?x+w-1.5:x+1.5,y+4.9,2.6,t,{w:700,a:a||"start"}); x+=w; }); y+=7;
  Z.forEach((z,i)=>{ if(typeof z==="string"){ s+=haT(x0+1.5,y+4.7,2.9,z,{w:800,f:HA_GR}); y+=rh; s+=`<line x1="${x0}" y1="${y}" x2="402" y2="${y}" stroke="#d5d8de" stroke-width="0.25"/>`; return; }
    if(z._fett) s+=`<rect x="${x0}" y="${y}" width="374" height="${rh}" fill="#F6F8FA"/>`;
    let x=x0; z.forEach((v,j)=>{ const [,w,a]=K[j]; const t=v&&v.t!=null?v.t:v; const f=v&&v.f;
      if(v&&v.pill){ const tw=Math.max(9,String(t).length*1.9+4), px=a==="end"?x+w-1.5-tw:x+1.5; s+=`<rect x="${px}" y="${y+1}" width="${tw}" height="${rh-2}" rx="${(rh-2)/2}" fill="${v.pill}"/>`+haT(px+tw/2,y+rh/2+1,2.7,t,{w:800,a:"middle",f:v.f||HA_ONT}); }
      else s+=haT(a==="end"?x+w-1.5:x+1.5,y+4.4,2.7,haKurz(t,Math.floor(w/1.45)),{a:a||"start",w:z._fett||(v&&v.w)?700:400,f:f||HA_ST}); x+=w; });
    y+=rh; s+=`<line x1="${x0}" y1="${y}" x2="402" y2="${y}" stroke="#e3e6ea" stroke-width="0.25"/>`; });
  return {s,y}; }
function haHkZeilen(g,C){ const Z=[]; let et=null;
  C.HK.slice().sort((a,b)=>b.eb-a.eb).forEach(o=>{ if(o.raum.et!==et){ et=o.raum.et; Z.push(et||"Etage"); }
    const warn=o.ve==="alt"||o.grenze==="offen"||o.reicht===false;
    Z.push([haHkLbl(o),`${o.ti} °C`,o.q!=null?haZ(o.q)+" W":"–",haKurz(o.h.bez||"",30)||"–",o.nl?haZ(o.nl)+" W":"–",o.leist!=null?{t:haZ(o.leist)+" W",f:o.reicht===false?"#B3261E":null}:"–",o.v!=null?haZ(o.v,1):"–",HA_VENTILE[o.ve].kurz,o.dpIst?haZ(o.dpIst):"–",{t:o.ve==="alt"?"tauschen":haStText(o.st,o.ve),pill:warn?HA_WA:HA_TON,f:warn?HA_WAT:HA_ONT}]); });
  return Z; }
const HA_HK_K=[["Raum",58],["Temp.",18,"end"],["Heizlast",24,"end"],["Heizkörper",64],["Normleistung",28,"end"],["bei Auslegung",28,"end"],["l/h",20,"end"],["Ventil",50],["mbar",18,"end"],["Einstellung",28,"end"],["",38]];
function haHlZeilen(g,C){ const Z=[]; let et=null;
  C.R.slice().sort((a,b)=>b.eb-a.eb).forEach(r=>{ if(r.et!==et){ et=r.et; Z.push(et||"Etage"); }
    if(r.m.aus){ Z.push([r.name,"–","unbeheizt","","","","","",""]); return; }
    Z.push([r.name,`${r.m.ti} °C`,r.quelle||"",r.a!=null?haZ(r.a,1)+" m²":"–",r.qt!=null?haZ(r.qt)+" W":"–",r.qv!=null?haZ(r.qv)+" W":"–",r.q!=null?{t:haZ(r.q)+" W",w:1}:"fehlt",r.wm2!=null?haZ(r.wm2):"–",String(r.hks.length)]); });
  Z.push(Object.assign(["Gebäude gesamt","","","","","",haZ(C.Q)+" W","",String(C.HK.length)],{_fett:1})); return Z; }
const HA_HL_K=[["Raum",70],["Temp.",22,"end"],["Heizlast",34],["Fläche",30,"end"],["Transmission",40,"end"],["Lüftung",34,"end"],["Heizlast",40,"end"],["W/m²",26,"end"],["Heizkörper",30,"end"],["",48]];
function haAnlBlatt(g,C){ const A=g.ha.a, U=C.U; let s=haTitel("Anlage","Wärmeerzeuger, Pumpe, Ausdehnungsgefäß, Regelung");
  const box=(x,y,t,P)=>{ let z=`<rect x="${x}" y="${y}" width="118" height="${10+P.length*7}" rx="3" fill="#F6F8FA"/>`+haT(x+4,y+6.5,3.2,t,{w:800});
    P.forEach(([k,v],i)=>{ z+=haT(x+4,y+14+i*7,2.7,k,{f:HA_GR})+haT(x+114,y+14+i*7,2.9,v,{a:"end",w:700}); }); return z; };
  s+=box(28,32,"Wärmeerzeuger",[["Gebäudeheizlast",haZ(C.Q)+" W"],["Eingestellte Leistung",A.wp?haZ(haNk(A.wp),1)+" kW":"–"],["Auslegung Vor-/Rücklauf",`${A.tv} / ${A.tr} °C`],["Normaußentemperatur",`${haZ(+A.te,1)} °C`],["Vorlauf möglich",C.tvMin!=null&&isFinite(C.tvMin)?`${haZ(Math.ceil(C.tvMin))} °C`:"–"]]);
  s+=box(156,32,"Pumpe",[["Volumenstrom",`${haZ(C.Vg)} l/h`],["Förderhöhe",`${haZ(C.Hm,2)} m (${haZ(C.Hp)} mbar)`],["Regelungsart",A.pumpe||"–"],["Druck am Ventil (Auslegung)",`${haZ(C.dpv)} mbar`],["Erzeuger und Armaturen",`${haZ(+A.dpErz||0)} mbar`]]);
  s+=box(284,32,"Ausdehnungsgefäß",[["Nennvolumen",C.mag.gr?C.mag.gr+" l":"–"],["Vordruck",haZ(C.mag.p0,1)+" bar"],["Fülldruck",haZ(C.mag.pa,1)+" bar"],["Sicherheitsventil",haZ(C.mag.psv,1)+" bar"],["Anlagenvolumen (geschätzt)",haZ(C.mag.VA)+" l"]]);
  s+=box(28,96,"Regelung",[["Heizkurve",`${A.tv} °C bei ${haZ(+A.te,1)} °C außen`],["Fußpunkt",A.fuss?A.fuss+" °C":"–"],["Absenkung",A.absenk||"–"]]);
  s+=box(156,96,"Gebäude",[["Baualter",(HA_BJ.find(x=>x[0]===A.bj)||[])[1]||"–"],["Saniert",HA_SAN.filter(([k])=>A.san[k]).map(x=>x[1]).join(", ")||"nein"],["Raumhöhe",haZ(+A.h,2)+" m"]]);
  s+=box(284,96,"Rechenwerte",[["U Außenwand / Fenster",`${haZ(U.aw,2)} / ${haZ(U.fe,2)}`],["U Dach / Kellerdecke",`${haZ(U.da,2)} / ${haZ(U.ke,2)}`],["Rohrnetz",`${A.netz} (${HA_NETZ[A.netz]} Pa/m)`]]);
  const bem=["Heizlast raumweise: übernommen aus vorliegender Berechnung oder vereinfacht geschätzt (Hüllflächen, Lüftung 0,5-fach, Wärmebrücken-Zuschlag).","Voreinstellung aus Durchfluss je Heizkörper und Druck am Ventil; kv-Werte nach Herstellerangaben bei 2 K Proportionalbereich.","Heizkörper geprüft mit Normleistung (75/65/20 °C) und Exponent 1,3."];
  bem.forEach((t,i)=>{ s+=haT(28,152+i*5,2.6,t,{f:HA_GR}); });
  if(A.notiz) s+=haT(28,172,3,"Bemerkungen",{w:800})+haT(28,178,2.7,haKurz(A.notiz,180));
  return s; }
/* alle Blätter mit Rahmen; Tabellen werden auf mehrere Blätter verteilt */
function haBlaetter(g,C){ const k=haKunde(g), A=g.ha.a, B=[];
  B.push({key:"netz",t:"Rohrnetz",u:HA.ans==="schnitt"?"Gebäudeschnitt":"Strangschema",inh:HA.ans==="schnitt"?haSchnitt(g,C):haStrang(g,C)});
  const zt=(Z,K,t,u,key)=>{ const N=28; for(let i=0;i<Math.max(1,Z.length);i+=N){ const tb=haTab(32,K,Z.slice(i,i+N)); const uu=u+(Z.length>N?` · Teil ${i/N+1}`:""); B.push({key:key+i,t,u:uu,inh:haTitel(t,uu)+tb.s}); } };
  zt(haHkZeilen(g,C),HA_HK_K,"Heizkörper und Ventile","Einstellwerte für die Monteure","hk");
  zt(haHlZeilen(g,C),HA_HL_K,"Heizlast","raumweise","hl");
  B.push({key:"anl",t:"Anlage",u:"Pumpe, Ausdehnungsgefäß, Regelung",inh:haAnlBlatt(g,C)});
  const logo=typeof vpLogoScharf==="function"?vpLogoScharf((document.querySelector(".logo.l-hell")||{}).src||""):"";
  const D={kunde:k.name,titel:k.s?k.s.name:"Gebäude",kzLbl:"Gebäude",dok:A.nr||"",datum:ecDatum(A.datum||ecHeute()),ers:typeof vpNameKurz==="function"?vpNameKurz(A.ers||g.ha.von||""):"",best:"",netz:`${A.tv}/${A.tr} °C`,index:"0",anl:"",logo};
  return B.map((b,i)=>({...b,svg:VPG.rahmen(i+1,B.length,"ha-"+b.key,b.t,b.u,b.inh,D)})); }

/* ===== Oberfläche ===== */
const HA={sel:null,blatt:0,tab:"start",menu:null,panelAus:false,ans:(()=>{ try{ return localStorage.getItem("irrgang_ha_ans")==="schnitt"?"schnitt":"strang"; }catch(e){ return "strang"; } })(),z:1,px:0,py:0,q:"",rg:null};
const haSchmal=()=>matchMedia("(max-width:743px)").matches;
const haImRahmen=()=>!(typeof PW_PROG!=="undefined"&&PW_PROG)&&typeof pwHandy==="function"&&pwHandy()&&(!nav.g||haSchmal());
const haVoll=()=>typeof nav!=="undefined"&&nav.v==="ha"&&!haImRahmen();
const haC=g=>haRechne(g);
function haView(){ if(typeof PW_PROG_K!=="undefined"&&PW_PROG_K==="ha") document.title="Hydraulischer Abgleich · Elektro Irrgang";
  if(nav.g){ const g=haGeb(nav.g); if(!g){ nav={v:"ha"}; return haView(); } return haImRahmen()?haHandyProjekt(g):haEditor(g); }
  return haImRahmen()?haHandyListe():haStart(); }
const haZaehl=g=>{ const H=haNorm(g), X=haRaeume(g); return {r:X.filter(x=>!haRaum(g,x).aus).length,h:H.hks.length}; };
const haListe=()=>haProjekte().map(g=>({g,k:haKunde(g),z:haZaehl(g),t:g.ha.updated||g.ha.created||0})).filter(e=>!HA.q||suPasst(HA.q,e.k.name,e.k.s?e.k.s.name:"",e.k.k&&e.k.k.ort||"")).sort((a,b)=>b.t-a.t);
function haZeile(e){ const A=e.g.ha.a||{};
  return `<button type="button" class="vpo-z" data-act="haAuf" data-g="${esc(e.g.id)}" title="Rechtsklick: Öffnen, Löschen"><span class="vpo-zi">${icon("haHk")}</span><span class="vpo-zn"><b>${esc(e.k.s?e.k.s.name:e.k.name)}</b><small>${esc(e.k.name)}</small></span>
    <span class="vpo-zk">${esc(e.k.name)}${e.k.k&&e.k.k.ort?`<small>${esc(e.k.k.ort)}</small>`:""}</span><span class="vpo-zz">${e.z.r} Räume · ${e.z.h} HK</span><span class="vpo-zd">${esc(vpoWann(e.t))}</span>
    <span class="vpo-zs">${A.fertig?pill("ok","abgeschlossen"):pill("wip","in Arbeit")}</span></button>`; }
const haTabelle=(A,leer)=>A.length?`<div class="vpo-tab"><div class="vpo-tk"><span></span><span>Projekt</span><span>Kunde</span><span>Umfang</span><span>Bearbeitet</span><span>Status</span></div>${A.map(haZeile).join("")}</div>`:`<p class="vpo-leer">${esc(leer)}</p>`;
/* Gebäude mit Räumen, die noch keinen Abgleich haben – schneller Einstieg */
const haKandidaten=()=>[...DB.gebaeude.values()].filter(g=>g&&!g.deleted&&!(g.ha&&!g.ha.weg)&&(g.etagen||[]).some(e=>(e.raeume||[]).length)).map(g=>({g,k:haKunde(g),n:(g.etagen||[]).reduce((s,e)=>s+(e.raeume||[]).length,0)})).filter(x=>x.k.k).sort((a,b)=>(b.g.updated||0)-(a.g.updated||0));
const HA_SEITEN=[["start","Start","home"],["projekte","Projekte","haHk"],["anleitung","Anleitung","vpHilfe"]];
function haStart(){ const s=HA_SEITEN.some(x=>x[0]===nav.s)?nav.s:"start"; nav.s=s; const n=haProjekte().length;
  const lg=c=>(document.querySelector(".logo."+c)||{}).src||"";
  const rail=`<nav class="vpo-rail" aria-label="Hydraulischer Abgleich"><div class="vpo-rkopf">${lg("l-hell")?`<img class="vpo-logo hell" src="${esc(lg("l-hell"))}" alt="Elektro Irrgang"><img class="vpo-logo dunkel" src="${esc(lg("l-dunkel")||lg("l-hell"))}" alt="">`:`<b>Elektro Irrgang</b>`}</div>
    <button type="button" class="vpo-nb" data-act="haNeu">${icon("add")}<span>Neues Projekt</span></button>
    ${HA_SEITEN.map(([k,t,i])=>`<button type="button" class="vpo-ni" data-act="haSeite" data-v="${k}" ${k===s?'aria-current="page"':""} aria-label="${esc(t)}"><span class="vpo-ind">${icon(i)}</span><span>${esc(t)}</span></button>`).join("")}
    <span class="vpo-rlue"></span><button type="button" class="vpo-ni" data-act="haZurApp"><span class="vpo-ind">${icon("vpoApp")}</span><span>${typeof PW_PROG!=="undefined"&&PW_PROG?"Zur App":"Zu den Werkzeugen"}</span></button></nav>`;
  const kopf=`<header class="vpo-kopf vpo-pk"><div class="vpo-li"></div><div class="vpo-mi"><b>Hydraulischer Abgleich</b><span> · ${n} ${n===1?"Projekt":"Projekte"}</span></div>
    <div class="vpo-re"><label class="vpo-such">${icon("vpSuche")}<input id="haQ" type="search" placeholder="Projekte und Kunden suchen" value="${esc(HA.q)}" autocomplete="off"></label>${vpAvatar()}</div></header>`;
  const inh=s==="projekte"?haSeiteProjekte():s==="anleitung"?haSeiteAnleitung():haSeiteStart();
  return `<div class="pw pw-bereich vpo pw-prog vpo-prog ha-prog">${rail}<div class="vpo-rechts">${kopf}<div class="vpo-seite${s==="anleitung"?" anl":""}" id="haSeite" role="main">${inh}</div></div></div>`; }
function haSeiteStart(){ const A=haListe(), h=new Date().getHours(), gruss=h<11?"Guten Morgen":h<18?"Guten Tag":"Guten Abend", vn=typeof vpoVname==="function"?vpoVname():"";
  const kd=new Set(A.map(e=>e.k.k&&e.k.k.id).filter(Boolean)).size, hk=A.reduce((s,e)=>s+e.z.h,0), fertig=A.filter(e=>e.g.ha.a&&e.g.ha.a.fertig).length;
  const kand=haKandidaten().slice(0,3);
  const neu=`<div class="vpo-neu-r">
    <button type="button" class="vpo-nk" data-act="haNeu"><span class="vpo-nki">${icon("add")}</span><b>Neues Projekt</b><small>Kunde wählen, Wärmepumpe und Baujahr – Räume aus einer Vorlage oder vom Gebäude</small></button>
    ${kand.map(x=>`<button type="button" class="vpo-nk" data-act="haNeu" data-g="${esc(x.g.id)}"><span class="vpo-nki">${icon("haGang")}</span><b>${esc(x.k.name)}</b><small>${x.n} Räume sind schon angelegt – direkt durchgehen</small></button>`).join("")}</div>`;
  const schritte=[["Projekt anlegen","Kunde, Wärmepumpe, Baujahr – Räume kommen vom Gebäude oder aus der Vorlage"],["Einmal durch die Räume","Raumgang: Fläche, Außenwand, Fenster und Heizkörper – oder die Heizlast vom Energieberater"],["Ergebnis prüfen","Heizkörper groß genug? Welche Vorlauftemperatur reicht?"],["Ventile einstellen, dokumentieren","Ventilliste fürs Handy, Dokumentation und Bestätigung als PDF"]];
  return `<div class="vpo-breit">
    <section class="vpo-hero"><h1>${esc(gruss)}${vn?`, ${esc(vn)}`:""}</h1><p>Heizlast je Raum, Heizkörper prüfen, Ventile voreinstellen – mit Dokumentation für den Kunden und die Förderung.</p></section>
    <div class="vpo-abs"><h2>Neu</h2></div>${neu}
    <div class="vpo-zwei"><section><div class="vpo-abs"><h2>Zuletzt bearbeitet</h2>${A.length>8?`<button type="button" class="vpo-mehr" data-act="haSeite" data-v="projekte">Alle ${A.length} anzeigen${icon("chev")}</button>`:""}</div>
        ${haTabelle(A.slice(0,8),HA.q?"Nichts gefunden.":"Noch kein hydraulischer Abgleich. Leg oben ein neues Projekt an.")}</section>
      <aside class="vpo-seitl"><div class="vpo-box"><h3>Überblick</h3><div class="vpo-zahl"><span><b>${A.length}</b>Projekte</span><span><b>${kd}</b>Kunden</span><span><b>${hk}</b>Heizkörper</span><span><b>${fertig}</b>abgeschlossen</span></div></div>
        <div class="vpo-box"><h3>So geht’s</h3><ol class="vpo-schritte">${schritte.map(([a,b])=>`<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}</ol>
          <button type="button" class="vpo-mehr" data-act="haSeite" data-v="anleitung">Zur Anleitung${icon("chev")}</button></div></aside></div></div>`; }
function haSeiteProjekte(){ const A=haListe(); return `<div class="vpo-breit"><div class="vpo-abs"><h2>Projekte</h2></div>${haTabelle(A,HA.q?"Nichts gefunden.":"Noch keine Projekte.")}<p class="meta ha-fuss">Rechtsklick auf ein Projekt: Öffnen, Löschen</p></div>`; }
function haSeiteAnleitung(){ const T=[["Was das Werkzeug macht","Es rechnet den hydraulischen Abgleich nach dem Gedanken von Verfahren B: Heizlast je Raum, Prüfung der Heizkörper, Durchfluss und Voreinstellung je Ventil, dazu Pumpe, Ausdehnungsgefäß und die Vorlauftemperatur, die die Heizkörper zulassen."],
    ["Heizlast","Liegt eine raumweise Heizlastberechnung vor (z. B. vom Energieberater), trägst du je Raum nur die Watt ein. Sonst schätzt das Werkzeug die Heizlast aus Fläche, Außenwand, Fenster und dem Baualter des Hauses. Die Richtwerte für die Bauteile kannst du im Projekt anpassen."],
    ["Raumgang","Einmal durch alle Räume: Raumtemperatur, Fläche, Außenwand, Fenster und je Heizkörper die Normleistung vom Typenschild oder Datenblatt. Das Ergebnis siehst du sofort."],
    ["Ventile","Heimeier V-exact II und Danfoss RA-N (10, 15, 20). Alte Ventile ohne Voreinstellung werden markiert – dort muss der Ventileinsatz getauscht werden."],
    ["Ausgabe","Die Blätter unten (Rohrnetz, Heizkörper und Ventile, Heizlast, Anlage) druckst du in A3. Die Dokumentation mit Bestätigung gibt es als PDF – für den Kunden und die Förderung."],
    ["Grenzen","Rohrlängen werden nicht abgefragt – das Rohrnetz wird über niedrig, mittel oder hoch geschätzt. Bei sehr großen oder verwinkelten Anlagen bitte den Druck am Ventil und die Pumpe vor Ort prüfen."]];
  return `<div class="vpo-breit ha-anl">${T.map(([a,b])=>`<section class="vpo-box"><h3>${esc(a)}</h3><p>${esc(b)}</p></section>`).join("")}</div>`; }

/* ---- Liste in der App (iPad, Handy) ---- */
function haHandyListe(){ const A=haListe();
  const it=e=>ecLi({act:"haAuf",id:e.g.id,lead:icon("haHk"),kopf:esc(e.k.s?e.k.s.name:e.k.name),text:`${esc(e.k.name)} · ${e.z.r} Räume · ${e.z.h} Heizkörper`,rechts:e.g.ha.a&&e.g.ha.a.fertig?pill("ok","fertig"):null});
  return `<div class="narrow ha-handy">${A.length?ecListe(A.map(it)):`<div class="empty">${icon("haHk")}<h2>Noch kein Abgleich</h2><p>Unten rechts „Projekt“: Kunde wählen, dann einmal durch die Räume gehen.</p></div>`}</div>`; }
function haHandyProjekt(g){ const C=haC(g), k=haKunde(g), A=g.ha.a;
  const zeilen=C.HK.slice().sort((a,b)=>b.eb-a.eb).map(o=>{ const warn=o.ve==="alt"||o.grenze==="offen"||o.reicht===false;
    return ecLi({act:"haOk",id:o.id,kopf:esc(haHkLbl(o)),text:`${esc(o.raum.et)} · ${HA_VENTILE[o.ve].kurz} · ${haZ(o.v,1)} l/h`,lead:`<span class="ha-st${warn?" w":""}">${o.ve==="alt"?"tauschen":haStText(o.st,o.ve)}</span>`,breit:true,rechts:o.h.ok?pill("ok","eingestellt"):pill("wip","offen")}); });
  return `<div class="narrow ha-handy"><div class="ha-hk"><b>${esc(k.name)}</b><small>${esc(k.s?k.s.name:"")}</small>
      <div class="ha-zahlen"><span><b>${haZ(C.Q)}</b>W Heizlast</span><span><b>${C.HK.length}</b>Heizkörper</span><span><b>${haZ(C.Hm,2)}</b>m Pumpe</span></div>
      <button type="button" class="btn-filled" data-act="haGang" data-g="${esc(g.id)}">${icon("haGang")}Raumgang starten</button></div>
    ${C.W.length?`<p class="meta">${C.W.length} Hinweise – am PC unter „Prüfen“</p>`:""}
    <h3 class="sec-lbl">Ventile einstellen</h3>${zeilen.length?ecListe(zeilen):`<p class="meta">Noch keine Heizkörper – erst den Raumgang machen.</p>`}
    <p class="meta">Antippen markiert ein Ventil als eingestellt.</p></div>`; }

/* ---- Arbeitsfläche: Office-Hülle wie Verteilerplan (vpw-*) ---- */
const haBi=k=>`<span class="vpb-i">${icon(k)}</span>`;
const haBg=(act,ic,t,o={})=>`<button type="button" class="vpb-g${o.an?" an":""}" data-act="${act}"${o.v!=null?` data-v="${esc(o.v)}"`:""}${o.dis?" disabled":""}${o.title?` title="${esc(o.title)}"`:""}>${haBi(ic)}<span class="vpb-t">${t}</span></button>`;
const haGr=(t,inh)=>`<div class="vpb-gr"><div class="vpb-gi">${inh}</div><div class="vpb-gt">${t}</div></div>`;
function haEditor(g){ const C=haC(g), B=haBlaetter(g,C); HA.blatt=Math.max(0,Math.min(HA.blatt,B.length-1)); HA._B=B; const k=haKunde(g), A=g.ha.a, T=HA.tab, prog=typeof PW_PROG!=="undefined"&&PW_PROG;
  if(HA.sel&&!haSelGueltig(g,HA.sel)) HA.sel=null;
  const kopf=`<header class="vpo-kopf vpw-kopf"><div class="vpo-li"><button type="button" class="vpo-q" data-act="haZur" title="${prog?"Zur Übersicht":"Zurück"}">${icon("back")}</button><span class="vpw-tr"></span>
      <button type="button" class="vpo-q" data-act="haDruck" title="Drucken (A3)" data-kurz="Strg+P">${icon("druck")}</button>
      <span class="vpw-gesp">${A.fertig?"abgeschlossen":"in Arbeit"}</span></div>
    <div class="vpo-mi"><b>${esc(k.s?k.s.name:k.name)}</b><span> · Hydraulischer Abgleich${k.s?` · ${esc(k.name)}`:""}</span></div><div class="vpo-re">${vpAvatar()}</div></header>`;
  const dd=HA.menu==="datei"?`<div class="vpa-dd" role="menu">
      <button type="button" role="menuitem" data-act="haGang"><span class="vpa-di">${icon("haGang")}</span><span class="vpa-dt">Raumgang</span></button>
      <button type="button" role="menuitem" data-act="haDruck"><span class="vpa-di">${icon("druck")}</span><span class="vpa-dt">Blätter drucken (A3)</span></button>
      <button type="button" role="menuitem" data-act="haPdf"><span class="vpa-di">${icon("pdf")}</span><span class="vpa-dt">Dokumentation als PDF</span></button><hr>
      <button type="button" role="menuitem" data-act="haFertig"><span class="vpa-di">${icon("haPruef")}</span><span class="vpa-dt">${A.fertig?"Wieder in Arbeit setzen":"Als abgeschlossen markieren"}</span></button>
      <button type="button" role="menuitem" data-act="haLoeschFrage"><span class="vpa-di">${icon("del")}</span><span class="vpa-dt">Projekt löschen</span></button><hr>
      <button type="button" role="menuitem" data-act="haZur"><span class="vpa-di">${icon("back")}</span><span class="vpa-dt">${prog?"Zur Übersicht":"Zurück"}</span></button></div>`:"";
  const REG=[["datei","Datei"],["start","Start"],["ansicht","Ansicht"]];
  const reg=`<nav class="vpo-reg vpw-reg" role="tablist">${REG.map(([kk,t])=>{ const da=kk==="datei", an=!da&&T===kk;
      return `<span class="vpo-rw"><button type="button" role="tab" class="${an?"an":""}${da?" datei":""}${HA.menu===kk?" auf":""}" data-act="${da?"haDatei":"haReg"}" data-v="${kk}" aria-selected="${an}">${t}</button>${da?dd:""}</span>`; }).join("")}<span class="vpo-rsp"></span></nav>`;
  const hkSel=HA.sel&&HA.sel[0]!=="a", nW=C.W.length;
  const band=T==="ansicht"?haGr("Rohrnetz",haBg("haAns","haStrang","Strangschema",{v:"strang",an:HA.ans==="strang"})+haBg("haAns","haSchnitt","Gebäudeschnitt",{v:"schnitt",an:HA.ans==="schnitt"}))+haGr("Anzeige",haBg("haPanelTog","vpPanel","Eigenschaften",{an:!HA.panelAus})+haBg("haFit","haFit","Ganzes Blatt"))
    :haGr("Räume",haBg("haGang","haGang","Raumgang",{title:"Einmal durch alle Räume – Fläche, Außenwand, Fenster, Heizkörper"})+haBg("haRaumNeu","add","Raum anlegen"))
     +haGr("Heizkörper",haBg("haNav","haPrev","Vorheriger",{v:-1,dis:!C.HK.length})+haBg("haNav","chev","Nächster",{v:1,dis:!C.HK.length})+haBg("haHkDazu","haHk","Heizkörper dazu",{dis:!hkSel,title:"Raum oder Heizkörper auswählen"}))
     +haGr("Anlage",haBg("haSel","haWp","Anlage",{v:"",an:!HA.sel})+haBg("haPruef","haPruef",nW?`Prüfen (${nW})`:"Prüfen"))
     +haGr("Ausgabe",haBg("haDruck","druck","Drucken")+haBg("haPdf","pdf","Dokumentation"));
  const pzKn=HA.panelAus?`<button type="button" class="vpw-pz" data-act="haPanelTog" title="Eigenschaften einblenden" data-kurz="F4">${icon("vpPanel")}</button>`:"";
  const reiter=`<div class="vpa-reiter vpw-reiter"><button type="button" class="vpa-rp dreh" data-act="haBlattW" data-v="-1" title="Vorheriges Blatt" ${HA.blatt>0?"":"disabled"}>${icon("chev")}</button>
    <nav class="vpa-tabs" id="haTabs" aria-label="Blätter">${B.map((b,i)=>`<button type="button" data-act="haBlatt" data-v="${i}"${i===HA.blatt?' aria-current="true"':""}><b>${i+1}</b>${esc(b.t)}<small>${esc(b.u)}</small></button>`).join("")}</nav>
    <button type="button" class="vpa-rp" data-act="haBlattW" data-v="1" title="Nächstes Blatt" ${HA.blatt<B.length-1?"":"disabled"}>${icon("chev")}</button></div>`;
  const status=`<div class="vpa-status vpw-status"><span class="vpa-sf0">Blatt ${HA.blatt+1} von ${B.length}</span><span class="vpa-sh" id="haHint">${esc(C.fehlt?`${C.fehlt} Angaben fehlen`:C.warn?`${C.warn} Hinweise`:"Heizkörper oder Raum anklicken – Werte rechts, Ergebnis sofort")}</span>
    <span class="vpt-ans" role="group" aria-label="Rohrnetz"><button type="button" class="${HA.ans==="strang"?"an":""}" data-act="haAns" data-v="strang" aria-pressed="${HA.ans==="strang"}" title="Strangschema">${icon("haStrang")}</button><button type="button" class="${HA.ans==="schnitt"?"an":""}" data-act="haAns" data-v="schnitt" aria-pressed="${HA.ans==="schnitt"}" title="Gebäudeschnitt">${icon("haSchnitt")}</button></span>
    <span class="vpa-zr"><button type="button" class="vpa-zb" data-act="haZoom" data-v="0.8" title="Verkleinern">−</button><button type="button" class="vpw-zp" data-act="haFit" title="Ganzes Blatt"><span id="haZoomT">${Math.round(HA.z*100)} %</span></button><button type="button" class="vpa-zb" data-act="haZoom" data-v="1.25" title="Vergrößern">+</button></span></div>`;
  const panel=HA.panelAus?"":`<aside class="vp-panel vpw-panel" id="haPanel">${haPanel(g,C)}</aside>`;
  return `<div class="pw pw-vplan vpa vpo vpw ha-ed">${kopf}${reg}<div class="vpo-band vpw-band" role="toolbar">${band}<span class="vpo-rsp"></span></div>
    <div class="pw-leib"><div class="vp-rumpf"><div class="vp-mitte">${pzKn}<div class="vp-buehne" id="haB"><div class="vp-blatt" id="haBlatt">${B[HA.blatt].svg}</div></div></div>${panel}</div>${reiter}${status}</div></div>`; }
function haSelGueltig(g,s){ if(s==="anl") return true; const [t,id]=s.split(":"); return t==="h"?g.ha.hks.some(h=>h.id===id):t==="r"?haRaeume(g).some(x=>x.r.id===id):false; }

/* ---- Felder (eigene Bindung data-haf, Aussehen wie tf) ---- */
const haFid=p=>"ha_"+String(p).replace(/[^A-Za-z0-9]/g,"_");
const haFeld=(p,label,val,o={})=>`<div class="tf fl${o.sfx?" has-sfx":""}${o.full?" full":""}"><input id="${haFid(p)}" data-haf="${esc(p)}" type="text" inputmode="${o.im||"decimal"}" value="${esc(val??"")}" placeholder="${esc(o.ph||" ")}" autocomplete="off"><label for="${haFid(p)}">${esc(label)}</label>${o.sfx?`<span class="sfx">${esc(o.sfx)}</span>`:""}</div>`;
const haChips=(p,cur,opts,act="haSet")=>`<div class="chips vp-chips ha-chips">${opts.map(([v,t])=>`<button type="button" class="chip" data-act="${act}" data-k="${esc(p)}" data-v="${esc(v)}" aria-pressed="${String(cur)===String(v)}">${esc(t)}</button>`).join("")}</div>`;
const haLbl=t=>`<div class="ha-lbl">${esc(t)}</div>`;
const haSek=(t,sm,inh,auf=true)=>`<details class="vpi-sek" ${auf?"open":""}><summary><span>${esc(t)}</span><small>${esc(sm||"")}</small>${icon("chev")}</summary><div class="vpi-sb">${inh}</div></details>`;
const haErgBox=P=>`<div class="ha-erg">${P.map(([v,t,w])=>`<div${w?' class="w"':""}><b>${v}</b><small>${esc(t)}</small></div>`).join("")}</div>`;
function haStatusKn(C){ const f=C.fehlt, w=C.warn, i=C.W.length-f-w;
  return `<button type="button" class="vpi-status" data-act="haPruef" title="Prüfbericht öffnen">${icon(f||w?"warn":"info")}<span><b>${f?`${f} Angaben fehlen`:w?`${w} Hinweis${w===1?"":"e"} zum Prüfen`:"Keine Fehler"}${i?` · ${i} Info`:""}</b><small>${C.W.length?esc(C.W[0].x):"Alle Räume und Heizkörper sind gerechnet"}</small></span>${icon("chev")}</button>`; }
function haPanel(g,C){ const s=HA.sel||"", A=g.ha.a;
  const kopf=(ic,t,u,n)=>`<div class="vpi-kopf"><span class="vpi-ic">${icon(ic)}</span><div class="vpi-tt"><b>${t}</b>${u?`<small>${esc(u)}</small>`:""}</div>${n?`<span class="vpi-n">${n}</span>`:""}<button type="button" class="vpo-q" data-act="haPanelTog" title="Eigenschaften schließen" data-kurz="F4">${icon("close")}</button></div>`;
  if(s.startsWith("h:")){ const o=C.HK.find(x=>x.id===s.slice(2)); if(!o) return "";
    const i=C.HK.indexOf(o), ve=o.ve, an=o.h.ventil||"";
    const reicht=o.leist==null?(o.q==null?"Heizlast fehlt":"Normleistung eintragen, dann wird geprüft"):o.reicht?`${haZ(o.leist)} W – reicht`:`${haZ(o.leist)} W – zu klein (${haZ(o.q)} W nötig)`;
    return kopf("haHk",`${esc(o.raum.name)} <span>${o.n>1?`Heizkörper ${o.nr}`:"Heizkörper"}</span>`,`${o.raum.et} · ${o.ti} °C · Raum ${o.raum.q!=null?haZ(o.raum.q)+" W":"Heizlast fehlt"}`,`${i+1} / ${C.HK.length}`)+
      `<div class="vpa-pi">${haErgBox([[o.ve==="alt"?"tauschen":haStText(o.st,o.ve),"Einstellung",o.ve==="alt"||o.grenze],[haZ(o.v,1),"l/h"],[o.dpIst?haZ(o.dpIst):"–","mbar am Ventil"]])}
        ${haSek("Heizkörper",o.h.bez||"",`<div class="vp-2">${haFeld(`h.${o.id}.nl`,"Normleistung 75/65/20",o.h.nl,{sfx:"W",ph:"vom Typenschild"})}${haFeld(`h.${o.id}.bez`,"Typ und Größe",o.h.bez,{im:"text",ph:"z. B. 22 · 600 × 1.200"})}</div>
          <p class="ha-info${o.reicht===false?" w":""}" id="haHkInfo">Bei ${A.tv}/${A.tr} °C: ${esc(reicht)}${o.tvMin!=null&&isFinite(o.tvMin)?` · reicht ab ${haZ(Math.ceil(o.tvMin))} °C Vorlauf`:""}</p>`)}
        ${haSek("Ventil",HA_VENTILE[ve].kurz,haChips(`h.${o.id}.ventil`,an||A.ventil,HA_VENT_WAHL)+`<p class="meta">Standard im Projekt: ${esc(HA_VENTILE[A.ventil].name)}</p>`)}
        <div class="ha-akt"><button type="button" class="btn-text" data-act="haSel" data-v="r:${esc(o.raum.id)}">${icon("back")}Zum Raum</button><span style="flex:1"></span><button type="button" class="btn-text danger" data-act="haHkWeg" data-id="${esc(o.id)}">${icon("del")}Heizkörper entfernen</button></div></div>`; }
  if(s.startsWith("r:")){ const r=C.R.find(x=>x.id===s.slice(2)); if(!r) return ""; const m=r.m;
    return kopf("haSchnitt",esc(r.name),`${r.et} · ${m.aus?"unbeheizt":m.ti+" °C"}`)+`<div class="vpa-pi">
      ${m.aus?"":haErgBox([[r.q!=null?haZ(r.q)+" W":"–","Heizlast"],[r.wm2!=null?haZ(r.wm2):"–","W/m²"],[String(r.hks.length),"Heizkörper"]])}
      ${haSek("Raum",m.aus?"unbeheizt":m.ti+" °C",haLbl("Raumtemperatur")+haChips(`r.${r.id}.ti`,m.aus?"aus":m.ti,[["15","15 °C"],["18","18 °C"],["20","20 °C"],["22","22 °C"],["24","24 °C"],["aus","unbeheizt"]]))}
      ${m.aus?"":haSek("Heizlast",r.quelle||"",haHlFelder(g,r,A))}
      ${m.aus?"":haSek("Heizkörper",String(r.hks.length),C.HK.filter(o=>o.raum.id===r.id).map(o=>`<button type="button" class="ha-hkz" data-act="haSel" data-v="h:${esc(o.id)}"><span>${icon("haHk")}</span><b>${o.n>1?`Heizkörper ${o.nr}`:"Heizkörper"}</b><small>${o.nl?haZ(o.nl)+" W":"Leistung offen"} · ${HA_VENTILE[o.ve].kurz}</small><em>${o.ve==="alt"?"tauschen":haStText(o.st,o.ve)}</em></button>`).join("")+`<button type="button" class="vpw-akt" data-act="haHkDazu">${icon("add")}<span>Heizkörper hinzufügen</span></button>`)}</div>`; }
  /* Anlage */
  const tvm=C.tvMin!=null&&isFinite(C.tvMin)?Math.ceil(C.tvMin):null;
  return kopf("haWp","Anlage",`${haKunde(g).name}`)+`<div class="vpa-pi">${haStatusKn(C)}
    <div id="haErg">${haErgBox([[haZ(C.Q)+" W","Heizlast Gebäude"],[haZ(C.Vg)+" l/h","Pumpe"],[haZ(C.Hm,2)+" m","Förderhöhe"]])}</div>
    ${tvm?`<p class="ha-info${tvm>+A.tv?" w":""}">Mit diesen Heizkörpern reichen <b>${tvm} °C</b> Vorlauf${C.grenzHk?` – ${esc(haHkLbl(C.grenzHk))} gibt das vor`:""}.</p>`:""}
    ${haSek("Wärmepumpe",`${A.tv}/${A.tr} °C`,haLbl("Auslegung")+haChips("a.ausl",`${A.tv}/${A.tr}`,HA_AUSL)+`<div class="vp-2">${haFeld("a.wp","Leistung eingestellt",A.wp,{sfx:"kW"})}${haFeld("a.te","Normaußentemperatur",A.te,{sfx:"°C",im:"text"})}</div><div class="vp-2">${haFeld("a.tv","Vorlauf",A.tv,{sfx:"°C"})}${haFeld("a.tr","Rücklauf",A.tr,{sfx:"°C"})}</div>`)}
    ${haSek("Gebäude",(HA_BJ.find(x=>x[0]===A.bj)||[])[1]||"",haLbl("Baualter")+haChips("a.bj",A.bj,HA_BJ.map(x=>[x[0],x[1]]))+haLbl("Saniert")+`<div class="chips vp-chips ha-chips">${HA_SAN.map(([k,t])=>`<button type="button" class="chip" data-act="haTog" data-k="a.san.${k}" aria-pressed="${!!A.san[k]}">${esc(t)}</button>`).join("")}</div><div class="vp-2">${haFeld("a.h","Raumhöhe",A.h,{sfx:"m"})}${haFeld("a.stockh","Geschosshöhe",A.stockh,{sfx:"m"})}</div>`,false)}
    ${haSek("Ventile und Rohrnetz",HA_VENTILE[A.ventil].kurz,haLbl("Ventile im Haus")+haChips("a.ventil",A.ventil,HA_VENT_WAHL)+haLbl("Rohrnetz")+haChips("a.netz",A.netz,[["niedrig","niedrig"],["mittel","mittel"],["hoch","hoch"]])+`<div class="vp-2">${haFeld("a.dpv","Druck am Ventil",A.dpv,{sfx:"mbar"})}${haFeld("a.dpErz","Erzeuger, Armaturen",A.dpErz,{sfx:"mbar"})}</div>`,false)}
    ${haSek("Ausdehnungsgefäß",C.mag.gr?C.mag.gr+" l":"",`<p class="ha-info">Gefäß ${C.mag.gr||"–"} l · Vordruck ${haZ(C.mag.p0,1)} bar · Fülldruck ${haZ(C.mag.pa,1)} bar</p><div class="vp-2">${haFeld("a.puffer","Pufferspeicher",A.puffer,{sfx:"l"})}${haFeld("a.psv","Sicherheitsventil",A.psv,{sfx:"bar"})}</div>${haFeld("a.lkw","Wasserinhalt je kW",A.lkw,{sfx:"l/kW"})}`,false)}
    ${haSek("Regelung",A.pumpe,haLbl("Pumpe")+haChips("a.pumpe",A.pumpe,[["Proportionaldruck","Proportionaldruck"],["Konstantdruck","Konstantdruck"],["Konstantdrehzahl","feste Stufe"]])+`<div class="vp-2">${haFeld("a.fuss","Fußpunkt Heizkurve",A.fuss,{sfx:"°C"})}${haFeld("a.absenk","Absenkung",A.absenk,{im:"text",ph:"z. B. 22–5 Uhr, 3 K"})}</div>`,false)}
    ${haSek("Projekt",A.nr||"",`<div class="vp-2">${haFeld("a.nr","Plan-Nr.",A.nr,{im:"text"})}${haFeld("a.ers","Erstellt von",A.ers||(typeof ME!=="undefined"&&ME.name)||"",{im:"text"})}</div>${haFeld("a.notiz","Bemerkungen",A.notiz,{im:"text",full:true})}`,false)}</div>`; }
function haHlFelder(g,r,A){ const m=r.m, af=r.afSchaetz?`≈ ${haZ(r.af,1)}`:" ";
  return haChips(`r.${r.id}.art`,m.art==="direkt"?"direkt":"schaetzen",[["schaetzen","Schätzen"],["direkt","Aus Berechnung übernehmen"]])+
    (m.art==="direkt"?haFeld(`r.${r.id}.ql`,"Heizlast des Raums",m.ql,{sfx:"W",ph:"aus der Heizlastberechnung"})
    :`<div class="vp-2">${haFeld(`r.${r.id}.a`,"Fläche",m.a,{sfx:"m²"})}${haFeld(`r.${r.id}.h`,"Raumhöhe",m.h,{sfx:"m",ph:haZ(+A.h,2)})}</div>
     <div class="vp-2">${haFeld(`r.${r.id}.aw`,"Außenwand",m.aw,{sfx:"m",ph:"Länge"})}${haFeld(`r.${r.id}.af`,"Fenster",m.af,{sfx:"m²",ph:af})}</div>
     ${haLbl("Darüber")+haChips(`r.${r.id}.oben`,m.oben,[["beheizt","beheizt"],["kalt","Dach oder kalt"]])}${haLbl("Darunter")+haChips(`r.${r.id}.unten`,m.unten,[["beheizt","beheizt"],["keller","Keller unbeheizt"],["erdreich","Bodenplatte"]])}`); }

/* ---- Werte setzen ---- */
function haSetzen(g,p,v){ const P=String(p).split("."), H=haNorm(g);
  if(P[0]==="a"){ if(P[1]==="ausl"){ const [a,b]=String(v).split("/").map(Number); H.a.tv=a; H.a.tr=b; return; }
    if(P[1]==="san"){ H.a.san[P[2]]=!!v; return; }
    H.a[P[1]]=["tv","tr","te","dpv","dpErz","h","stockh","psv","lkw"].includes(P[1])?(haNk(v)??v):v; return; }
  if(P[0]==="r"){ const rid=P[1], k=P[2];
    if(k==="ti"){ if(v==="aus"){ haRaumSetz(g,rid,"aus",true); } else { haRaumSetz(g,rid,"aus",false); haRaumSetz(g,rid,"ti",+v); if(!haHksVon(g,rid).length) haHkNeu(g,rid); } return; }
    haRaumSetz(g,rid,k,v===""?null:v); return; }
  if(P[0]==="h"){ const h=H.hks.find(x=>x.id===P[1]); if(!h) return; if(P[2]==="ventil") h.ventil=v===H.a.ventil?"":v; else h[P[2]]=v; } }
/* nach einer Eingabe: Blatt, Ergebnis und Hinweise neu, ohne das Feld zu verlieren */
function haLive(g){ const C=haC(g);
  if(nav.v==="ha"&&nav.g===g.id&&document.getElementById("haBlatt")){ const B=haBlaetter(g,C); HA._B=B; const b=document.getElementById("haBlatt"); if(b&&B[HA.blatt]) b.innerHTML=B[HA.blatt].svg;
    const p=document.getElementById("haPanel"); if(p){ const neu=document.createElement("div"); neu.innerHTML=haPanel(g,C);
      [".ha-erg",".vpi-status",".ha-info"].forEach(sel=>{ const a=p.querySelectorAll(sel), z=neu.querySelectorAll(sel); a.forEach((el,i)=>{ if(z[i]) el.outerHTML=z[i].outerHTML; }); }); }
    const h=document.getElementById("haHint"); if(h) h.textContent=C.fehlt?`${C.fehlt} Angaben fehlen`:C.warn?`${C.warn} Hinweise`:"Heizkörper oder Raum anklicken – Werte rechts, Ergebnis sofort"; }
  const rg=document.getElementById("haRgErg"); if(rg&&HA.rg) rg.innerHTML=haRgErg(g,C,HA.rg.rid); }

/* ---- Raumgang: einmal durch alle Räume ---- */
function haGang(g,i){ const X=haRaeume(g); if(!X.length){ toast("Noch keine Räume – erst Räume anlegen"); haRaumNeuDlg(g); return; }
  i=Math.max(0,Math.min(X.length-1,i||0)); const x=X[i]; HA.rg={g:g.id,i,rid:x.r.id}; const C=haC(g), r=C.R.find(q=>q.id===x.r.id), m=r.m, A=g.ha.a;
  const hks=haHksVon(g,x.r.id).map((h,j,L)=>`<div class="ha-rghk"><div class="ha-rghk-k"><b>${L.length>1?`Heizkörper ${j+1}`:"Heizkörper"}</b><button type="button" class="btn-text danger" data-act="haHkWeg" data-id="${esc(h.id)}" data-rg="1">Entfernen</button></div>
      <div class="vp-2">${haFeld(`h.${h.id}.nl`,"Normleistung 75/65/20",h.nl,{sfx:"W",ph:"vom Typenschild"})}${haFeld(`h.${h.id}.bez`,"Typ und Größe",h.bez,{im:"text",ph:"z. B. 22 · 600 × 1.200"})}</div>
      ${haChips(`h.${h.id}.ventil`,h.ventil||A.ventil,HA_VENT_WAHL,"haSetRg")}</div>`).join("");
  const body=`<div class="ha-rg"><p class="ha-rgpos">Raum ${i+1} von ${X.length} · ${esc(x.e.name||"")}</p>
    ${haLbl("Raumtemperatur")}${haChips(`r.${x.r.id}.ti`,m.aus?"aus":m.ti,[["15","15 °C"],["18","18 °C"],["20","20 °C"],["22","22 °C"],["24","24 °C"],["aus","unbeheizt"]],"haSetRg")}
    ${m.aus?`<p class="meta">Unbeheizter Raum – weiter zum nächsten.</p>`:`${haLbl("Heizlast")}${haHlFelder(g,r,A).replace(/data-act="haSet"/g,'data-act="haSetRg"')}
    ${haLbl("Heizkörper")}${hks||`<p class="meta">Noch kein Heizkörper in diesem Raum.</p>`}<button type="button" class="vpw-akt" data-act="haHkDazuRg">${icon("add")}<span>Heizkörper hinzufügen</span></button>`}
    <div id="haRgErg" class="ha-rgerg">${haRgErg(g,C,x.r.id)}</div></div>`;
  dialog(x.r.name||"Raum",body,`<button class="btn-text" data-act="haRgZu">Schließen</button><span style="flex:1"></span>${i>0?`<button class="btn-text" data-act="haRgW" data-v="-1">Zurück</button>`:""}<button class="btn-filled" data-act="haRgW" data-v="1">${i<X.length-1?"Weiter":"Fertig"}</button>`,{breit:true});
  document.getElementById("dlg").classList.add("ha-rgdlg"); }
function haRgErg(g,C,rid){ const r=C.R.find(q=>q.id===rid); if(!r) return ""; if(r.m.aus) return "";
  const H=C.HK.filter(o=>o.raum.id===rid);
  return `<span><b>${r.q!=null?haZ(r.q)+" W":"Heizlast fehlt"}</b>${r.wm2!=null?` · ${haZ(r.wm2)} W/m²`:""}</span>${H.map(o=>`<span class="${o.reicht===false||o.ve==="alt"||o.grenze?"w":""}">${o.n>1?`HK ${o.nr}: `:""}Einstellung <b>${o.ve==="alt"?"tauschen":haStText(o.st,o.ve)}</b>${o.reicht===false?" · zu klein":o.reicht?" · reicht":""}</span>`).join("")}`; }

/* ---- Neues Projekt ---- */
let HA_NEU={};
function haNeuDlg(gid){ const g0=gid&&DB.gebaeude.get(gid); HA_NEU={g:gid||"",ausl:"55/45",bj:"bj79",ventil:"heimeier",vorl:"efh"};
  const k0=g0?haKunde(g0):null, kid=k0&&k0.k?k0.k.id:(nav.kunde||"");
  const kunde=g0?`<p class="ha-neuk"><b>${esc(k0.name)}</b><small>${(g0.etagen||[]).reduce((s,e)=>s+(e.raeume||[]).length,0)} Räume sind schon angelegt</small></p>`:`<div class="fg1">${sf("ecKunde","Kunde",kid,kundenOpts(),{form:true,such:true})}<div id="ecOrtFeld">${ecOrtFeld(kid)}</div></div>`;
  const ch=(k,cur,opts)=>`<div class="chips vp-chips ha-chips">${opts.map(([v,t])=>`<button type="button" class="chip" data-act="haNeuSet" data-k="${k}" data-v="${esc(v)}" aria-pressed="${cur===v}">${esc(t)}</button>`).join("")}</div>`;
  dialog("Neuer hydraulischer Abgleich",`<div class="ha-neu">${kunde}
    ${haLbl("Auslegung der Wärmepumpe")}${ch("ausl","55/45",HA_AUSL)}
    <div class="vp-2">${tf("haWp","Leistung eingestellt","",{form:true,sfx:"kW",ph:"z. B. 7"})}${tf("haTe","Normaußentemperatur","-12",{form:true,sfx:"°C"})}</div>
    ${haLbl("Baualter des Hauses")}${ch("bj","bj79",HA_BJ.map(x=>[x[0],x[1]]))}
    ${haLbl("Ventile im Haus")}${ch("ventil","heimeier",HA_VENT_WAHL)}
    ${g0?"":`<div id="haNeuVorl">${haLbl("Räume, falls das Gebäude noch keine hat")}${ch("vorl","efh",Object.entries(HA_VORL).map(([k,v])=>[k,`${v.t} – ${v.u}`]))}</div>`}</div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="haNeuOk">Anlegen und Raumgang starten</button>`,{breit:true}); }
function haNeuOk(){ const F=formVals(); let g;
  if(HA_NEU.g) g=DB.gebaeude.get(HA_NEU.g); else { const ortId=F.ecOrt||(F.ecKunde?"k:"+F.ecKunde:""); if(!ortId){ toast("Bitte einen Kunden wählen"); return; } g=ecGeb(ortId); }
  if(!g){ toast("Gebäude nicht gefunden"); return; } ecGebNorm(g);
  if(g.ha&&!g.ha.weg){ closeOverlays(); go({v:"ha",g:g.id}); toast("Für dieses Gebäude gibt es schon einen Abgleich – geöffnet"); return; }
  const [tv,tr]=HA_NEU.ausl.split("/").map(Number);
  g.ha={created:Date.now(),createdBy:typeof ME!=="undefined"?{name:ME.name,mail:ME.mail}:null,a:{...HA_STD,tv,tr,te:haNk(F.haTe)??-12,wp:F.haWp||"",bj:HA_NEU.bj,ventil:HA_NEU.ventil,datum:ecHeute(),ers:(typeof ME!=="undefined"&&ME.name)||""},raeume:{},hks:[]};
  const leer=!g.etagen.some(e=>(e.raeume||[]).length), V=HA_VORL[HA_NEU.vorl];
  if(leer&&V&&V.E.length) V.E.forEach(([n,eb,R])=>{ let e=g.etagen.find(x=>String(x.name).toLowerCase()===n.toLowerCase()); if(!e){ e={id:uid(),name:n,ebene:eb,raeume:[]}; g.etagen.push(e); } e.raeume=e.raeume||[]; R.forEach(rn=>e.raeume.push({id:uid(),name:rn})); });
  haHksAuffuellen(g); haSpeichern(g,true); closeOverlays(); HA.sel=null; HA.blatt=0; HA.z=1; HA.px=0; HA.py=0;
  go({v:"ha",g:g.id}); setTimeout(()=>haGang(g,0),250); }

/* ---- Raum anlegen ---- */
function haRaumNeuDlg(g){ const E=ecEtagen(g);
  dialog("Raum anlegen",`<div class="fg1">${tf("haRn","Name","",{form:true,ph:"z. B. Kind 3"})}${sf("haEt","Etage",(E.find(e=>ecEbene(e)===0)||E[0]||{}).id||"",[...E.map(e=>[e.id,e.name]),["neu","Neue Etage …"]],{form:true})}${tf("haEtNeu","Neue Etage (nur wenn gewählt)","",{form:true,ph:"z. B. DG"})}</div>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Abbrechen</button><button class="btn-filled" data-act="haRaumNeuOk">Anlegen</button>`); }
function haRaumNeuOk(){ const g=haGeb(nav.g); if(!g) return; const F=formVals(), n=String(F.haRn||"").trim(); if(!n){ toast("Bitte einen Namen eingeben"); return; }
  let e=g.etagen.find(x=>x.id===F.haEt);
  if(!e||F.haEt==="neu"){ const en=String(F.haEtNeu||"").trim(); if(!en){ toast("Bitte die neue Etage benennen"); return; } e=g.etagen.find(x=>String(x.name).toLowerCase()===en.toLowerCase())||null; if(!e){ e={id:uid(),name:en,raeume:[]}; g.etagen.push(e); } }
  const r={id:uid(),name:n}; e.raeume=e.raeume||[]; e.raeume.push(r); haHksAuffuellen(g); haSpeichern(g,true); closeOverlays(); HA.sel="r:"+r.id; render(); toast(`${n} angelegt`); }

/* ---- Prüfbericht ---- */
function haPruefDlg(g){ const C=haC(g); const ic=t=>t==="f"?"warn":t==="w"?"warn":"info";
  dialog("Prüfen",C.W.length?`<div class="ha-pruef">${C.W.map(w=>`<button type="button" class="ha-pz ${w.t}" data-act="haPruefZu" data-v="${w.h?"h:"+esc(w.h):"r:"+esc(w.r)}">${icon(ic(w.t))}<span>${esc(w.x)}</span>${icon("chev")}</button>`).join("")}</div>`:`<p>Keine Fehler und keine Hinweise – alle Räume und Heizkörper sind gerechnet.</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>`); }

/* ---- Bühne: einpassen, zoomen, schieben ---- */
function haMount(){ const st=document.getElementById("haB"), b=document.getElementById("haBlatt"); if(!st||!b) return;
  const W=st.clientWidth, H=st.clientHeight, fit=Math.max(200,Math.min(W-48,(H-28)*420/297)); b.style.width=fit+"px";
  const x=(W-fit*HA.z)/2+HA.px, y=14+HA.py; b.style.transformOrigin="0 0"; b.style.transform=`translate(${x}px,${y}px) scale(${HA.z})`;
  const zt=document.getElementById("haZoomT"); if(zt) zt.textContent=Math.round(HA.z*100)+" %";
  if(!st._ha){ st._ha=1;
    st.addEventListener("wheel",e=>{ e.preventDefault(); const r=st.getBoundingClientRect(), f=e.deltaY<0?1.12:1/1.12, z2=Math.max(.4,Math.min(6,HA.z*f)); const fitW=b.offsetWidth;
      const cx=e.clientX-r.left, cy=e.clientY-r.top, x0=(W-fitW*HA.z)/2+HA.px, y0=14+HA.py, ux=(cx-x0)/HA.z, uy=(cy-y0)/HA.z;
      HA.z=z2; const nx=cx-ux*z2, ny=cy-uy*z2; HA.px=nx-(st.clientWidth-fitW*z2)/2; HA.py=ny-14; haMount(); },{passive:false});
    st.addEventListener("pointerdown",e=>{ if(e.button!==0||e.target.closest("[data-hak]")) return; const sx=e.clientX, sy=e.clientY, px=HA.px, py=HA.py; let zog=false;
      const mv=ev=>{ const dx=ev.clientX-sx, dy=ev.clientY-sy; if(!zog&&Math.hypot(dx,dy)<4) return; zog=true; HA.px=px+dx; HA.py=py+dy; haMount(); };
      const up=()=>{ removeEventListener("pointermove",mv); removeEventListener("pointerup",up); if(zog) HA.zog=Date.now(); };
      addEventListener("pointermove",mv); addEventListener("pointerup",up); }); } }
addEventListener("resize",()=>{ if(typeof nav!=="undefined"&&nav.v==="ha"&&nav.g) haMount(); });

/* ---- Drucken (A3 quer, wie die Verteilerpläne) ---- */
function haDrucken(g){ const B=haBlaetter(g,haC(g)); document.getElementById("haDruck")?.remove(); document.getElementById("haDruckSeite")?.remove();
  const box=document.createElement("div"); box.id="haDruck"; box.innerHTML=B.map(x=>`<div class="vp-dseite">${x.svg}</div>`).join("");
  const st=document.createElement("style"); st.id="haDruckSeite";
  st.textContent=`@page{size:420mm 297mm;margin:0}@media print{html,body{width:420mm!important;height:auto!important;min-height:0!important;overflow:visible!important;background:#fff!important}body.ha-druckt>*:not(#haDruck){display:none!important}body.ha-druckt #haDruck{display:block!important}.vp-dseite{width:420mm;height:297mm;break-after:page;page-break-after:always;overflow:hidden}.vp-dseite:last-child{break-after:auto;page-break-after:auto}.vp-dseite svg{display:block;width:420mm;height:297mm}}#haDruck{display:none}`;
  document.head.appendChild(st); document.body.appendChild(box); document.body.classList.add("ha-druckt"); const alt=document.title; document.title=`Hydraulischer Abgleich ${haKunde(g).name}`;
  setTimeout(()=>{ window.print(); setTimeout(()=>addEventListener("pointerdown",()=>{ box.remove(); st.remove(); document.body.classList.remove("ha-druckt"); document.title=alt; },{once:true,capture:true}),1500); },80); }

/* ---- Dokumentation als PDF (A4, Irrgang-Layout) ---- */
function haSvgBild(svg,w,h){ return new Promise((ok,no)=>{ const img=new Image(), u=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));
  img.onload=()=>{ try{ const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,w,h); x.drawImage(img,0,0,w,h); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg",.92)); }catch(e){ no(e); } };
  img.onerror=e=>{ URL.revokeObjectURL(u); no(e); }; img.src=u; }); }
async function haPdf(g){ toast("PDF wird erstellt …"); let L; try{ L=await pdfLib(); }catch(e){ toast("PDF-Bibliothek nicht erreichbar – Internet nötig"); return; }
  const C=haC(g), k=haKunde(g), A=g.ha.a, d=new L.jsPDF({unit:"mm",format:"a4"}), datum=ecDatum(A.datum||ecHeute());
  const S=pdfStil(d,{titel:"Hydraulischer Abgleich",unter:`Dokumentation · ${k.name}${k.s?" · "+k.s.name:""} · ${datum}`,fuss:`Hydraulischer Abgleich ${k.name}`});
  S.kopf(); const kd=k.k||{};
  S.abschnitt("Auftraggeber"); S.werte([["Name",kd.name||k.name],["Anschrift",typeof adrText==="function"?adrText(kd):""],["Objekt",k.s?k.s.name+(typeof adrText==="function"&&adrText(k.s)?" · "+adrText(k.s):""):"wie Anschrift"],["Datum",datum]]);
  const tvm=C.tvMin!=null&&isFinite(C.tvMin)?Math.ceil(C.tvMin)+" °C":"-";
  S.abschnitt("Anlage"); S.werte([["Wärmeerzeuger","Wärmepumpe"],["Leistung eingestellt",A.wp?haZ(haNk(A.wp),1)+" kW":"-"],["Gebäudeheizlast",haZ(C.Q)+" W"],["Auslegungstemperatur",`${A.tv} / ${A.tr} °C`],["Normaußentemperatur",haZ(+A.te,1)+" °C"],["Vorlauf möglich",tvm],["Heizsystem","Zweirohrheizung, Heizkörper"],["Ventile",HA_VENTILE[A.ventil].name]]);
  S.abschnitt("Heizlast raumweise"); { const Z=[]; let et=null; C.R.slice().sort((a,b)=>b.eb-a.eb).forEach(r=>{ if(r.et!==et){ et=r.et; Z.push(et||"Etage"); } Z.push(r.m.aus?[r.name,"-","unbeheizt","-","-","-"]:[r.name,r.m.ti+" °C",r.quelle||"-",r.a!=null?haZ(r.a,1)+" m²":"-",r.q!=null?haZ(r.q)+" W":"fehlt",r.wm2!=null?haZ(r.wm2):"-"]); });
    S.tabelle(["Raum","Temperatur","Ermittlung","Fläche","Heizlast","W/m²"],[52,24,30,26,28,22],Z); }
  S.abschnitt("Einstellwerte der Ventile"); { const Z=[]; let et=null; C.HK.slice().sort((a,b)=>b.eb-a.eb).forEach(o=>{ if(o.raum.et!==et){ et=o.raum.et; Z.push(et||"Etage"); } Z.push([haHkLbl(o),o.q!=null?haZ(o.q)+" W":"-",o.nl?haZ(o.nl)+" W":"-",o.v!=null?haZ(o.v,1)+" l/h":"-",HA_VENTILE[o.ve].kurz,o.ve==="alt"?"tauschen":haStText(o.st,o.ve)]); });
    S.tabelle(["Heizkörper","Heizlast","Normleistung","Durchfluss","Ventil","Einstellung"],[44,24,26,26,36,26],Z); }
  S.abschnitt("Pumpe, Ausdehnungsgefäß, Regelung"); S.werte([["Volumenstrom",haZ(C.Vg)+" l/h"],["Förderhöhe",`${haZ(C.Hm,2)} m`],["Pumpenregelung",A.pumpe||"-"],["Druck am Ventil",haZ(C.dpv)+" mbar"],["Ausdehnungsgefäß",C.mag.gr?C.mag.gr+" l":"-"],["Vordruck Gefäß",haZ(C.mag.p0,1)+" bar"],["Fülldruck",haZ(C.mag.pa,1)+" bar"],["Sicherheitsventil",haZ(C.mag.psv,1)+" bar"],["Heizkurve",`${A.tv} °C bei ${haZ(+A.te,1)} °C außen`],["Fußpunkt",A.fuss?A.fuss+" °C":"-"],["Absenkung",A.absenk||"-"]]);
  if(A.notiz){ S.abschnitt("Bemerkungen"); S.text(A.notiz); }
  S.abschnitt("Bestätigung"); S.text("Der hydraulische Abgleich wurde mit raumweiser Heizlast, Prüfung der Heizflächen und Einstellung der Regelung durchgeführt. Die Voreinstellwerte wurden an den Ventilen eingestellt, Pumpe und Ausdehnungsgefäß wie oben angegeben. Die Dokumentation mit den Berechnungsergebnissen wurde dem Auftraggeber übergeben.");
  S.unterschriften([["Fachbetrieb",A.ers||"",datum],["Auftraggeber",kd.name||"",""]]);
  try{ const B=haBlaetter(g,C), png=await haSvgBild(B[0].svg,2970,2100); S.fuss(); d.addPage("a4","landscape"); d.addImage(png,"JPEG",8,6,281,198.7); }catch(e){ console.warn(e); }
  const blob=S.ende(); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`Hydraulischer Abgleich ${k.name}${k.s?" "+k.s.name:""} ${A.datum||ecHeute()}.pdf`.replace(/[\\/:*?"<>|]/g," "); document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },4000);
  toast("PDF erstellt"); }

/* ---- Kachel in „Werkzeuge“ ---- */
function haKachel(){ const n=haProjekte().length; return `<button type="button" class="pw-kachel" data-act="haStart"><span class="pw-ki">${icon("haHk")}</span><span class="pw-kt"><b>Hydraulischer Abgleich</b><small>Heizlast je Raum, Heizkörper prüfen, Ventile voreinstellen – mit Dokumentation für Kunde und Förderung</small></span><span class="pw-kn"><b>${n}</b><small>${n===1?"Projekt":"Projekte"}</small></span>${icon("chev")}</button>`; }

/* ---- Aktionen ---- */
function haZur(){ const prog=typeof PW_PROG!=="undefined"&&PW_PROG; HA.menu=null;
  if(nav.g){ HA.sel=null; go({v:"ha",s:"start"}); return; } if(prog){ window.close(); return; } go({v:"plaene"}); }
document.addEventListener("click",e=>{ if(typeof nav==="undefined") return;
  const t=e.target.closest&&e.target.closest("[data-hak]");
  if(t&&nav.v==="ha"&&nav.g&&t.closest("#haBlatt")){ if(HA.zog&&Date.now()-HA.zog<400) return; e.preventDefault(); const v=t.dataset.hak; HA.sel=v==="anl"?null:(HA.sel===v?null:v); if(HA.panelAus) HA.panelAus=false; render(); return; }
  const b=e.target.closest&&e.target.closest('[data-act^="ha"]'); if(!b){ if(nav.v==="ha"&&HA.menu){ HA.menu=null; render(); } return; }
  const a=b.dataset.act; if(!/^ha[A-Z]/.test(a)) return; e.preventDefault(); e.stopPropagation();
  const g=nav.v==="ha"&&nav.g?haGeb(nav.g):(HA.rg?haGeb(HA.rg.g):null);
  if(a!=="haDatei"&&HA.menu){ HA.menu=null; }
  switch(a){
    case "haStart": if(typeof PW_PROG!=="undefined"&&!PW_PROG&&typeof pwProgrammGewuenscht==="function"&&pwProgrammGewuenscht()&&pwProgrammAuf({v:"ha"})) return; go({v:"ha"}); return;
    case "haSeite": nav.s=b.dataset.v; render(); { const m=document.getElementById("haSeite"); if(m) m.scrollTop=0; } return;
    case "haZurApp": if(typeof PW_PROG!=="undefined"&&PW_PROG){ let ok=false; try{ if(window.opener&&!window.opener.closed){ window.opener.focus(); ok=true; } }catch(x){} if(!ok) window.open(location.pathname+location.search,"_blank"); return; } go({v:"plaene"}); return;
    case "haNeu": haNeuDlg(b.dataset.g||""); return;
    case "haNeuSet": { HA_NEU[b.dataset.k]=b.dataset.v; b.parentElement.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); return; }
    case "haNeuOk": haNeuOk(); return;
    case "haAuf": { const id=b.dataset.g||b.dataset.id; HA.sel=null; HA.blatt=0; HA.z=1; HA.px=0; HA.py=0; go({v:"ha",g:id}); return; }
    case "haZur": haZur(); return;
    case "haDatei": HA.menu=HA.menu==="datei"?null:"datei"; render(); return;
    case "haReg": HA.tab=b.dataset.v; render(); return;
    case "haAns": HA.ans=b.dataset.v==="schnitt"?"schnitt":"strang"; try{ localStorage.setItem("irrgang_ha_ans",HA.ans); }catch(x){} HA.blatt=0; render(); return;
    case "haPanelTog": HA.panelAus=!HA.panelAus; render(); return;
    case "haFit": HA.z=1; HA.px=0; HA.py=0; haMount(); return;
    case "haZoom": HA.z=Math.max(.4,Math.min(6,HA.z*(+b.dataset.v||1))); haMount(); return;
    case "haBlatt": HA.blatt=+b.dataset.v||0; HA.z=1; HA.px=0; HA.py=0; render(); return;
    case "haBlattW": HA.blatt=Math.max(0,HA.blatt+(+b.dataset.v||0)); HA.z=1; HA.px=0; HA.py=0; render(); return;
    case "haSel": HA.sel=b.dataset.v||null; HA.panelAus=false; render(); return;
    case "haPruefZu": closeOverlays(); HA.sel=b.dataset.v; HA.panelAus=false; HA.blatt=0; render(); return;
    case "haNav": { if(!g) return; const C=haC(g); if(!C.HK.length) return; const i=HA.sel&&HA.sel.startsWith("h:")?C.HK.findIndex(o=>o.id===HA.sel.slice(2)):-1, n=C.HK.length, j=i<0?(+b.dataset.v>0?0:n-1):(i+(+b.dataset.v)+n)%n; HA.sel="h:"+C.HK[j].id; HA.panelAus=false; render(); return; }
    case "haSet": case "haTog": { if(!g) return; const v=a==="haTog"?b.getAttribute("aria-pressed")!=="true":b.dataset.v; haSetzen(g,b.dataset.k,v); haSpeichern(g); render(); return; }
    case "haSetRg": { if(!g||!HA.rg) return; haSetzen(g,b.dataset.k,b.dataset.v); haSpeichern(g); haGang(g,HA.rg.i); if(nav.v==="ha") haLive(g); return; }
    case "haHkDazu": { if(!g) return; const rid=HA.sel&&HA.sel.startsWith("r:")?HA.sel.slice(2):HA.sel&&HA.sel.startsWith("h:")?(g.ha.hks.find(h=>h.id===HA.sel.slice(2))||{}).raumId:null; if(!rid){ toast("Erst einen Raum oder Heizkörper auswählen"); return; } const h=haHkNeu(g,rid); haSpeichern(g); HA.sel="h:"+h.id; render(); return; }
    case "haHkDazuRg": { if(!g||!HA.rg) return; haHkNeu(g,HA.rg.rid); haSpeichern(g); haGang(g,HA.rg.i); return; }
    case "haHkWeg": { if(!g) return; const id=b.dataset.id, h=g.ha.hks.find(x=>x.id===id); if(!h) return; g.ha.hks=g.ha.hks.filter(x=>x!==h); haRaumSetz(g,h.raumId,"keinHk",!g.ha.hks.some(x=>x.raumId===h.raumId)||null); haSpeichern(g,true);
      if(b.dataset.rg){ haGang(g,HA.rg.i); return; } HA.sel="r:"+h.raumId; render(); toast("Heizkörper entfernt","Rückgängig",()=>{ g.ha.hks.push(h); haRaumSetz(g,h.raumId,"keinHk",null); haSpeichern(g,true); render(); }); return; }
    case "haGang": { const gg=b.dataset.g?haGeb(b.dataset.g):g; if(!gg) return; const C=haC(gg), i=HA.sel&&HA.sel.startsWith("r:")?Math.max(0,C.R.findIndex(r=>r.id===HA.sel.slice(2))):0; haGang(gg,i); return; }
    case "haRgW": { if(!g||!HA.rg) return; const n=haRaeume(g).length, i=HA.rg.i+(+b.dataset.v); if(i>=n){ closeOverlays(); HA.rg=null; render(); toast("Raumgang fertig – Ergebnis steht in den Blättern"); return; } haGang(g,i); return; }
    case "haRgZu": closeOverlays(); HA.rg=null; render(); return;
    case "haRaumNeu": if(g) haRaumNeuDlg(g); return;
    case "haRaumNeuOk": haRaumNeuOk(); return;
    case "haPruef": if(g) haPruefDlg(g); return;
    case "haDruck": if(g) haDrucken(g); return;
    case "haPdf": if(g) haPdf(g); return;
    case "haFertig": if(!g) return; g.ha.a.fertig=!g.ha.a.fertig; haSpeichern(g,true); render(); toast(g.ha.a.fertig?"Als abgeschlossen markiert":"Wieder in Arbeit"); return;
    case "haLoeschFrage": if(!g) return; HA.loesch=g.id; confirmDlg("Abgleich löschen?",`Der hydraulische Abgleich für ${haKunde(g).name} wird gelöscht. Die Räume des Gebäudes bleiben.`,"Löschen","haLoeschen"); return;
    case "haLoeschen": { const gg=DB.gebaeude.get(HA.loesch); closeOverlays(); if(!gg||!gg.ha) return; const alt=gg.ha; delete gg.ha; ecGebSpeichern(gg); HA.sel=null; go({v:"ha"}); toast("Abgleich gelöscht","Rückgängig",()=>{ gg.ha=alt; ecGebSpeichern(gg); render(); }); return; }
    case "haOk": { const gg=haGeb(nav.g); if(!gg) return; const h=gg.ha.hks.find(x=>x.id===b.dataset.id); if(!h) return; h.ok=!h.ok; haSpeichern(gg); render(); return; }
  } },true);
document.addEventListener("input",e=>{ const el=e.target; if(!el) return;
  if(el.id==="haQ"){ HA.q=el.value; if(nav.s!=="projekte"&&HA.q.trim()) nav.s="projekte"; const m=document.getElementById("haSeite"); if(m){ m.innerHTML=nav.s==="projekte"?haSeiteProjekte():haSeiteStart(); } else render(); return; }
  if(!el.dataset||!el.dataset.haf) return; const g=nav.v==="ha"&&nav.g?haGeb(nav.g):(HA.rg?haGeb(HA.rg.g):null); if(!g) return;
  haSetzen(g,el.dataset.haf,el.value); haSpeichern(g); haLive(g); });
document.addEventListener("contextmenu",e=>{ const b=e.target.closest&&e.target.closest('[data-act="haAuf"]'); if(!b||typeof kontextMenu!=="function") return; e.preventDefault();
  const id=b.dataset.g||b.dataset.id, g=haGeb(id); if(!g) return;
  kontextMenu(e.clientX,e.clientY,[{t:"Öffnen",ic:"chev",fn:()=>{ HA.sel=null; HA.blatt=0; go({v:"ha",g:id}); }},{t:"Raumgang",ic:"haGang",fn:()=>haGang(g,0)},"-",{t:"Löschen",ic:"del",gefahr:true,fn:()=>{ HA.loesch=id; confirmDlg("Abgleich löschen?",`Der hydraulische Abgleich für ${haKunde(g).name} wird gelöscht. Die Räume des Gebäudes bleiben.`,"Löschen","haLoeschen"); }}]); });
addEventListener("keydown",e=>{ if(typeof nav==="undefined"||nav.v!=="ha"||!nav.g) return; const tag=document.activeElement&&document.activeElement.tagName;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="p"){ e.preventDefault(); const g=haGeb(nav.g); if(g) haDrucken(g); return; }
  if(e.key==="F4"){ e.preventDefault(); HA.panelAus=!HA.panelAus; render(); return; }
  if(tag==="INPUT"||tag==="TEXTAREA"||!document.getElementById("dlg").hidden) return;
  if(e.key==="ArrowRight"||e.key==="ArrowLeft"){ const b=document.createElement("button"); b.dataset.act="haNav"; b.dataset.v=e.key==="ArrowRight"?"1":"-1"; b.hidden=true; document.body.appendChild(b); b.click(); b.remove(); } });
