/* ===== Lichtplanung (Max 05.12.2026) =====
   3D-Lichtplanung als Programm im Planung-Bereich. Nutzt die Office-Editor-Hülle (vpo/vp-Klassen aus plaene.css).
   Three.js wird beim ersten Öffnen nachgeladen. Der WebGL-Canvas lebt in LICHT._cv und wird bei jedem render()
   über lichtMount() wieder in die Bühne gehängt – so übersteht die 3D-Ansicht die normalen App-Redraws. */
const LICHT={ L:5, B:4, H:2.8, leuchten:[], sel:null, idc:0, modus:"tag", tab:"start", menu:null, panelAus:false, ansicht:"3d", lux2d:true, _r:null, _sc:null, _cam:null, _cv:null, _cv2:null, _2d:null, _z2:1, _px2:0, _py2:0, _loop:false, _laedt:false, _ro:null, _warte:[], _hist:{z:[],v:[]} };
const LICHT_SVG={
 bulb:'M9 21h6v-1H9v1zm3-19a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z',
 spot:'M7 3a2 2 0 0 0-2 2v4h14V5a2 2 0 0 0-2-2H7zm1 8-3 9h2.2l2.3-7h5l2.3 7H19l-3-9H8z',
 led:'M3 10h18v4H3v-4z',
 panel:'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2v10h14V7H5z',
 pend:'M11 2h2v5h-2V2zm-4 7h10l2 10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L7 9z',
 sun:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
 moon:'M12.3 3a9 9 0 1 0 8.7 11.5A7 7 0 0 1 12.3 3z',
 pow:'M11 3h2v10h-2V3zm-2.8 2.1A9 9 0 1 0 21 12a9 9 0 0 0-3.8-7.3l-1.1 1.7A7 7 0 1 1 7.9 6.8L8.2 5.1z',
 fit:'M4 9V4h5v2H6v3H4zm11-5h5v5h-2V6h-3V4zM4 15h2v3h3v2H4v-5zm14 0h2v5h-5v-2h3v-3z',
 top:'M12 3 3 8l9 5 9-5-9-5zm0 7.5L4.8 7 12 5.2 19.2 7 12 10.5zM3 12l9 5 9-5v2l-9 5-9-5v-2z',
 del:'M7 6V4h10v2h4v2H3V6h4zm1 3h8l-.8 11H8.8L8 9z',
 back:'M15 18l-6-6 6-6',
 side:'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm10 2v10h5V7h-5z',
 wuerfel:'M12 2 3 7v10l9 5 9-5V7l-9-5zm0 2.2 6.5 3.6L12 11.4 5.5 7.8 12 4.2zM5 9.2l6 3.3v6.9l-6-3.3V9.2zm14 0v6.9l-6 3.3v-6.9l6-3.3z',
 plan:'M3 3h18v18H3V3zm2 2v6h6V5H5zm8 0v6h6V5h-6zM5 13v6h6v-6H5zm8 0v6h6v-6h-6z',
 lux:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'
};
const lichtIco=(k,st)=>`<svg class="ic" viewBox="0 0 24 24" ${st?'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"':'fill="currentColor"'}><path d="${LICHT_SVG[k]}"/></svg>`;
/* Band-Icon in der vpb-i-Hülle der Verteilerplan-Menübänder */
const lichtBi=(k,st)=>`<span class="vpb-i">${lichtIco(k,st)}</span>`;
function lichtKelvinRGB(k){ k/=100; let r,g,b;
  if(k<=66){r=255; g=99.47*Math.log(k)-161.12;} else {r=329.7*Math.pow(k-60,-0.1332); g=288.12*Math.pow(k-60,-0.0755);}
  if(k>=66)b=255; else if(k<=19)b=0; else b=138.52*Math.log(k-10)-305.04;
  const c=v=>Math.max(0,Math.min(255,v))/255; return [c(r),c(g),c(b)];
}
function lichtSwatch(o){ const [r,g,b]=lichtKelvinRGB(o.kelvin); return `rgb(${r*255|0},${g*255|0},${b*255|0})`; }

/* ---- Ansicht: Office-Editor-Hülle 1:1 wie Verteilerplan (vpw-*) ---- */
function lichtView(){ if(typeof PW_PROG_K!=="undefined"&&PW_PROG_K==="licht") document.title="Lichtplanung · Elektro Irrgang";
  const T=LICHT.tab, HI=LICHT._hist, avatar=typeof vpAvatar==="function"?vpAvatar():"";
  /* Kopf: Zurück · Rückgängig/Wiederholen · Titel · Avatar */
  const kopf=`<header class="vpo-kopf vpw-kopf">
    <div class="vpo-li"><button type="button" class="vpo-q" data-act="lichtZu" title="Zu den Werkzeugen">${icon("back")}</button>
      <span class="vpw-tr"></span>
      <button type="button" class="vpo-q" data-act="lichtUndo" title="Rückgängig" data-kurz="Strg+Z" ${HI.z.length?"":"disabled"}>${icon("undo")}</button>
      <button type="button" class="vpo-q" data-act="lichtRedo" title="Wiederholen" data-kurz="Strg+Y" ${HI.v.length?"":"disabled"}>${icon("vpwRedo")}</button></div>
    <div class="vpo-mi"><b>Beispielraum</b><span> · Lichtplanung</span></div>
    <div class="vpo-re">${avatar}</div></header>`;
  /* Register: Datei · Start · Ansicht */
  const dateiDD=LICHT.menu==="datei"?`<div class="vpa-dd" role="menu">
      <button type="button" role="menuitem" data-act="lichtFit"><span class="vpa-di">${lichtIco("fit")}</span><span class="vpa-dt">Ansicht zurücksetzen</span></button>
      <button type="button" role="menuitem" data-act="lichtTop"><span class="vpa-di">${lichtIco("top")}</span><span class="vpa-dt">Draufsicht</span></button>
      <hr>
      <button type="button" role="menuitem" data-act="lichtZu"><span class="vpa-di">${icon("back")}</span><span class="vpa-dt">Zu den Werkzeugen</span></button>
    </div>`:"";
  const REG=[["datei","Datei"],["start","Start"],["ansicht","Ansicht"]];
  const reg=`<nav class="vpo-reg vpw-reg" role="tablist">${REG.map(([k,t])=>{
      const datei=k==="datei", akt=!datei&&T===k;
      return `<span class="vpo-rw"><button type="button" role="tab" class="${akt?"an":""}${datei?" datei":""}${LICHT.menu===k?" auf":""}" data-act="${datei?"lichtDatei":"lichtReg"}" data-v="${k}" aria-selected="${akt}">${t}</button>${datei?dateiDD:""}</span>`;
    }).join("")}<span class="vpo-rsp"></span></nav>`;
  const sel=LICHT.leuchten.find(x=>x.id===LICHT.sel);
  /* Menüband-Gruppen (vpb-i/vpb-t wie im Verteilerplan) */
  const gEin=`<div class="vpb-gr"><div class="vpb-gi">
      <button type="button" class="vpb-g" data-act="lichtSpot">${lichtBi("spot")}<span class="vpb-t">Spot</span></button>
      <button type="button" class="vpb-g" data-act="lichtStrip">${lichtBi("led")}<span class="vpb-t">LED-Band</span></button>
      <div class="vpb-sp"><button type="button" class="vpb-k" disabled>${lichtBi("panel")}<span class="vpb-t">Panel (bald)</span></button>
        <button type="button" class="vpb-k" disabled>${lichtBi("pend")}<span class="vpb-t">Pendel (bald)</span></button></div>
    </div><div class="vpb-gt">Einfügen</div></div>`;
  const gBearb=`<div class="vpb-gr"><div class="vpb-gi">
      <button type="button" class="vpb-g" data-act="lichtAllon">${lichtBi("pow")}<span class="vpb-t">Alle an/aus</span></button>
      <button type="button" class="vpb-g" data-act="lichtDel"${sel?"":" disabled"}>${lichtBi("del")}<span class="vpb-t">Auswahl löschen</span></button>
    </div><div class="vpb-gt">Bearbeiten</div></div>`;
  const gDar=`<div class="vpb-gr"><div class="vpb-gi">
      <button type="button" class="vpb-g ${LICHT.modus==="tag"?"an":""}" data-act="lichtTag">${lichtBi("sun",1)}<span class="vpb-t">Tag</span></button>
      <button type="button" class="vpb-g ${LICHT.modus==="nacht"?"an":""}" data-act="lichtNacht">${lichtBi("moon")}<span class="vpb-t">Nacht</span></button>
    </div><div class="vpb-gt">Darstellung</div></div>`;
  const d2=LICHT.ansicht==="2d";
  const gModus=`<div class="vpb-gr"><div class="vpb-gi">
      <button type="button" class="vpb-g ${d2?"":"an"}" data-act="lichtView3d">${lichtBi("wuerfel")}<span class="vpb-t">3D-Raum</span></button>
      <button type="button" class="vpb-g ${d2?"an":""}" data-act="lichtView2d">${lichtBi("plan")}<span class="vpb-t">2D-Plan</span></button>
    </div><div class="vpb-gt">Ansicht</div></div>`;
  const gKam=`<div class="vpb-gr"><div class="vpb-gi">
      <button type="button" class="vpb-g" data-act="lichtFit">${lichtBi("fit")}<span class="vpb-t">Ansicht zurück</span></button>
      ${d2?"":`<button type="button" class="vpb-g" data-act="lichtTop">${lichtBi("top")}<span class="vpb-t">Draufsicht</span></button>`}
    </div><div class="vpb-gt">${d2?"Zoom":"Kamera"}</div></div>`;
  const gAnz=`<div class="vpb-gr"><div class="vpb-gi">
      <button type="button" class="vpb-g ${LICHT.panelAus?"":"an"}" data-act="lichtPanelToggle">${lichtBi("side")}<span class="vpb-t">Eigenschaften</span></button>
      <button type="button" class="vpb-g ${d2&&LICHT.lux2d?"an":""}" data-act="lichtLux"${d2?"":" disabled"} title="Lichtflächen (Richtwert) – nur in der 2D-Ansicht">${lichtBi("lux")}<span class="vpb-t">Lichtflächen</span></button>
    </div><div class="vpb-gt">Anzeige</div></div>`;
  const band=`<div class="vpo-band vpw-band" role="toolbar">${T==="start"?gEin+gBearb:gModus+gDar+gKam+gAnz}<span class="vpo-rsp"></span></div>`;
  /* Eigenschaften-Panel – wie vpw-panel: vpi-kopf + gepolstertes vpa-pi (kein Rand-Kleben mehr) */
  const panel=LICHT.panelAus?"":`<aside class="vp-panel vpw-panel" id="lichtPanel">
      <div class="vpi-kopf"><span class="vpi-ic">${lichtIco("bulb")}</span>
        <div class="vpi-tt"><b>Eigenschaften</b><small>Raum und Leuchten</small></div>
        <button type="button" class="vpo-q" data-act="lichtPanelToggle" title="Eigenschaften schließen" data-kurz="F4">${icon("close")}</button></div>
      <div class="vpa-pi" id="lichtPanelBody"></div></aside>`;
  const pzKn=LICHT.panelAus?`<button type="button" class="vpw-pz" data-act="lichtPanelToggle" title="Eigenschaften einblenden" data-kurz="F4">${icon("vpPanel")}</button>`:"";
  return `<div class="pw pw-vplan vpa vpo vpw licht-prog">${kopf}${reg}${band}
    <div class="pw-leib"><div class="vp-rumpf">
      <div class="vp-mitte">${pzKn}<div class="vp-buehne" id="lichtB"><div class="licht-hint">${d2?"Leuchte ziehen = verschieben · leere Fläche ziehen = schieben · Scrollen = zoomen":"Ziehen = drehen · Scrollen/Pinch = zoomen"}</div></div></div>
      ${panel}
    </div></div>
    <div class="vpa-status vpw-status"><span class="vpa-sh" id="lichtInfo"></span>
      <div class="licht-vm" role="group" aria-label="Ansicht umschalten">
        <button type="button" class="${LICHT.ansicht==="2d"?"":"an"}" data-act="lichtView3d">3D</button>
        <button type="button" class="${LICHT.ansicht==="2d"?"an":""}" data-act="lichtView2d">2D</button></div>
      <div class="vpa-zr"><button type="button" class="vpa-zb" data-act="lichtZoomOut">−</button><input type="range" id="lichtZoom" min="0" max="100" value="50"><button type="button" class="vpa-zb" data-act="lichtZoomIn">+</button><span id="lichtZoomT">100%</span></div></div>
  </div>`;
}

/* ---- Three.js nachladen ---- */
function lichtThree(cb){ if(window.THREE){cb();return;} LICHT._warte.push(cb); if(LICHT._laedt)return; LICHT._laedt=true;
  const s=document.createElement("script"); s.src=new URL("../vendor/three-0.128.0.min.js",document.baseURI).href;   /* G8: eigener Server statt cdnjs */
  s.onload=()=>{ LICHT._laedt=false; const w=LICHT._warte.slice(); LICHT._warte=[]; w.forEach(f=>{try{f();}catch(e){console.error(e);}}); };
  s.onerror=()=>{ LICHT._laedt=false; LICHT._warte=[]; const b=document.getElementById("lichtB"); if(b)b.insertAdjacentHTML("beforeend",'<p style="color:#fff;padding:24px;max-width:420px">Das 3D-Modul konnte nicht geladen werden. Bitte die Seite neu laden.</p>'); };
  document.head.appendChild(s);
}

/* ---- nach jedem render(): passenden Canvas (3D/2D) wieder einhängen ---- */
function lichtMount(){ const b=document.getElementById("lichtB"); if(!b) return;
  lichtThree(()=>{ if(!LICHT._r) lichtBau(); const b2=document.getElementById("lichtB"); if(!b2) return;
    if(!LICHT.panelAus) lichtPanel();
    if(LICHT.ansicht==="2d"){
      if(LICHT._cv&&LICHT._cv.parentElement===b2) b2.removeChild(LICHT._cv);
      const c=licht2dCanvas(); if(c.parentElement!==b2) b2.appendChild(c);
      lichtDraw2d(); requestAnimationFrame(lichtDraw2d);
    } else {
      if(LICHT._cv2&&LICHT._cv2.parentElement===b2) b2.removeChild(LICHT._cv2);
      if(LICHT._cv.parentElement!==b2) b2.appendChild(LICHT._cv);
      lichtResize(); requestAnimationFrame(lichtResize); lichtSetModus(LICHT.modus); if(!LICHT._loop)lichtLoop();
    }
    if(typeof ResizeObserver==="function"){ if(!LICHT._ro) LICHT._ro=new ResizeObserver(()=>{ if(LICHT.ansicht==="2d")lichtDraw2d(); else lichtResize(); }); LICHT._ro.disconnect(); LICHT._ro.observe(b2); }
  });
}
function lichtRefresh(){ if(LICHT.ansicht==="2d"&&LICHT._cv2) lichtDraw2d(); }

/* ---- 2D-Grundriss (Canvas-2D): Raum, Maße, Leuchten-Symbole + optionale Lichtflächen ---- */
function licht2dCanvas(){ if(LICHT._cv2) return LICHT._cv2;
  const c=document.createElement("canvas"); LICHT._cv2=c; c.style.touchAction="none"; c.style.cursor="grab";
  let dragFix=null, pan=false, px=0, py=0, moved=0, snap=false;
  const pos=e=>{ const r=c.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; };
  const welt=(sx,sy)=>{ const d=LICHT._2d; return [ (sx-d.ox)/d.scale, (sy-d.oy)/d.scale ]; };
  const treffer=(sx,sy)=>{ const d=LICHT._2d; let best=null,bd=18; LICHT.leuchten.forEach(o=>{ const x=d.ox+o.x*d.scale, y=d.oy+o.z*d.scale; const dist=Math.hypot(sx-x,sy-y); if(dist<bd){bd=dist;best=o;} }); return best; };
  c.addEventListener("pointerdown",e=>{ const [sx,sy]=pos(e); c.setPointerCapture(e.pointerId); px=sx;py=sy;moved=0;snap=false;
    const o=treffer(sx,sy);
    if(o){ dragFix=o; if(LICHT.sel!==o.id){ LICHT.sel=o.id; lichtPanel(); } c.style.cursor="grabbing"; }
    else { pan=true; c.style.cursor="grabbing"; }
  });
  c.addEventListener("pointermove",e=>{ if(!dragFix&&!pan)return; const [sx,sy]=pos(e); const dx=sx-px,dy=sy-py; px=sx;py=sy; moved+=Math.abs(dx)+Math.abs(dy);
    if(dragFix){ if(!snap){ lichtVor(); snap=true; } const d=LICHT._2d; let nx=dragFix.x+dx/d.scale, nz=dragFix.z+dy/d.scale;
      dragFix.x=Math.max(-LICHT.L/2+.1,Math.min(LICHT.L/2-.1,Math.round(nx*10)/10)); dragFix.z=Math.max(-LICHT.B/2+.1,Math.min(LICHT.B/2-.1,Math.round(nz*10)/10));
      lichtBaueLeuchte(dragFix); lichtDraw2d(); }
    else if(pan){ LICHT._px2+=dx; LICHT._py2+=dy; lichtDraw2d(); }
  });
  const ende=e=>{ const warFix=dragFix, wenig=moved<4; dragFix=null; pan=false; c.style.cursor="grab";
    if(warFix&&!wenig){ lichtPanel(); }                 /* Positions-Regler aktualisieren */
    else if(!warFix&&wenig){ if(LICHT.sel!=null){ LICHT.sel=null; lichtPanel(); lichtDraw2d(); } } /* leer geklickt = Auswahl weg */
  };
  c.addEventListener("pointerup",ende); c.addEventListener("pointercancel",ende);
  c.addEventListener("wheel",e=>{ e.preventDefault(); const [sx,sy]=pos(e); const d=LICHT._2d; const wx=(sx-d.ox)/d.scale, wy=(sy-d.oy)/d.scale;
    LICHT._z2=Math.max(.35,Math.min(3.2,LICHT._z2*(1-Math.sign(e.deltaY)*0.1)));
    lichtDraw2d(); const d2=LICHT._2d; LICHT._px2+=sx-(d2.ox+wx*d2.scale); LICHT._py2+=sy-(d2.oy+wy*d2.scale); lichtDraw2d();
  },{passive:false});
  return c;
}
function licht2dZoomText(){ const z=document.getElementById("lichtZoom"); if(z)z.value=Math.round((LICHT._z2-.35)/2.85*100); const t=document.getElementById("lichtZoomT"); if(t)t.textContent=Math.round(LICHT._z2*100)+"%"; }
function lichtDraw2d(){ const c=LICHT._cv2, b=document.getElementById("lichtB"); if(!c||!b)return; const ctx=c.getContext("2d");
  const dpr=Math.min(2,window.devicePixelRatio||1), w=b.clientWidth, h=b.clientHeight; if(!w||!h)return;
  c.width=w*dpr; c.height=h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
  const nacht=LICHT.modus==="nacht", L=LICHT.L, B=LICHT.B, H=LICHT.H;
  const cs=getComputedStyle(document.documentElement); const prim=(cs.getPropertyValue("--primary")||"#e2001a").trim()||"#e2001a";
  /* Hintergrund */
  ctx.fillStyle=nacht?"#0e1014":"#eef0f3"; ctx.fillRect(0,0,w,h);
  /* Einpassen */
  const marg=54, base=Math.min((w-2*marg)/L,(h-2*marg)/B), scale=base*LICHT._z2;
  const ox=w/2+LICHT._px2, oy=h/2+LICHT._py2; LICHT._2d={ox,oy,scale};
  const SX=x=>ox+x*scale, SY=z=>oy+z*scale;
  const x0=SX(-L/2),y0=SY(-B/2),x1=SX(L/2),y1=SY(B/2);
  /* Raster */
  ctx.lineWidth=1; ctx.strokeStyle=nacht?"rgba(255,255,255,.07)":"rgba(20,24,33,.07)"; ctx.beginPath();
  for(let gx=-L/2;gx<=L/2+1e-6;gx+=0.5){ const x=SX(gx); ctx.moveTo(x,y0); ctx.lineTo(x,y1); }
  for(let gz=-B/2;gz<=B/2+1e-6;gz+=0.5){ const y=SY(gz); ctx.moveTo(x0,y); ctx.lineTo(x1,y); } ctx.stroke();
  /* Lichtflächen (Richtwert) – auf den Raum beschnitten */
  if(LICHT.lux2d){ ctx.save(); ctx.beginPath(); ctx.rect(x0,y0,x1-x0,y1-y0); ctx.clip(); ctx.globalCompositeOperation=nacht?"lighter":"source-over";
    LICHT.leuchten.forEach(o=>{ if(!o.an)return; const [r,g,bl]=lichtKelvinRGB(o.kelvin); const R=Math.round(r*255),G=Math.round(g*255),Bl=Math.round(bl*255);
      const a=(nacht?0.18:0.07)+(o.hell/100)*(nacht?0.5:0.22);
      const kreis=(cx,cy,rad)=>{ const gr=ctx.createRadialGradient(cx,cy,rad*0.08,cx,cy,rad); gr.addColorStop(0,`rgba(${R},${G},${Bl},${a})`); gr.addColorStop(1,`rgba(${R},${G},${Bl},0)`); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(cx,cy,rad,0,7); ctx.fill(); };
      if(o.typ==="spot"){ const radM=Math.max(.3,H*Math.tan(o.winkel*Math.PI/180/2)); kreis(SX(o.x),SY(o.z),radM*scale); }
      else { const len=Math.min(o.laenge,(o.achse==="x"?L:B)-0.2), radM=Math.max(.35,H*0.42), n=Math.max(2,Math.round(len/.5));
        for(let i=0;i<n;i++){ const t=i/(n-1),off=(t-.5)*len; kreis(SX(o.achse==="x"?o.x+off:o.x),SY(o.achse==="x"?o.z:o.z+off),radM*scale); } }
    }); ctx.restore(); }
  /* Raum-Rechteck */
  ctx.fillStyle=nacht?"rgba(255,255,255,.015)":"rgba(255,255,255,.35)"; ctx.fillRect(x0,y0,x1-x0,y1-y0);
  ctx.lineWidth=2.5; ctx.strokeStyle=nacht?"#c7ccd4":"#5b626d"; ctx.strokeRect(x0,y0,x1-x0,y1-y0);
  /* Maßlinien */
  ctx.fillStyle=nacht?"#aeb4bd":"#5b626d"; ctx.strokeStyle=ctx.fillStyle; ctx.lineWidth=1; ctx.font="12px system-ui,Segoe UI,sans-serif";
  const mz=(n)=>n.toFixed(2).replace(".",",")+" m";
  ctx.textAlign="center"; ctx.textBaseline="top"; const yb=y1+14; ctx.beginPath(); ctx.moveTo(x0,yb);ctx.lineTo(x1,yb);ctx.moveTo(x0,yb-4);ctx.lineTo(x0,yb+4);ctx.moveTo(x1,yb-4);ctx.lineTo(x1,yb+4); ctx.stroke();
  ctx.fillStyle=nacht?"#0e1014":"#eef0f3"; const tw=ctx.measureText(mz(L)).width+8; ctx.fillRect((x0+x1)/2-tw/2,yb+2,tw,16); ctx.fillStyle=nacht?"#aeb4bd":"#5b626d"; ctx.fillText(mz(L),(x0+x1)/2,yb+3);
  ctx.save(); ctx.translate(x0-14,(y0+y1)/2); ctx.rotate(-Math.PI/2); ctx.textBaseline="bottom"; ctx.beginPath(); ctx.moveTo(-(y1-y0)/2,0);ctx.lineTo((y1-y0)/2,0);ctx.moveTo(-(y1-y0)/2,-4);ctx.lineTo(-(y1-y0)/2,4);ctx.moveTo((y1-y0)/2,-4);ctx.lineTo((y1-y0)/2,4); ctx.stroke(); ctx.fillText(mz(B),0,-3); ctx.restore();
  /* Leuchten-Symbole */
  LICHT.leuchten.forEach(o=>{ const sel=o.id===LICHT.sel, col=o.an?lichtSwatch(o):"#8a8f98"; const cx=SX(o.x),cy=SY(o.z);
    if(o.typ==="spot"){ ctx.beginPath(); ctx.arc(cx,cy,8,0,7); ctx.fillStyle=nacht?"#1b1e25":"#ffffff"; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle=col; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx,cy,2.6,0,7); ctx.fillStyle=col; ctx.fill(); }
    else { const len=Math.min(o.laenge,(o.achse==="x"?L:B)-0.2)*scale, lang=o.achse==="x"; const ww=lang?len:7, hh=lang?7:len;
      ctx.fillStyle=col; lichtRR(ctx,cx-ww/2,cy-hh/2,ww,hh,3.5); ctx.fill(); }
    if(sel){ ctx.lineWidth=2; ctx.strokeStyle=prim; ctx.beginPath(); ctx.arc(cx,cy,13,0,7); ctx.stroke();
      ctx.fillStyle=prim; ctx.textAlign="center"; ctx.textBaseline="bottom"; ctx.font="600 12px system-ui,Segoe UI,sans-serif"; ctx.fillText(o.name,cx,cy-16); }
  });
  /* Richtwert-Hinweis */
  if(LICHT.lux2d){ ctx.textAlign="right"; ctx.textBaseline="bottom"; ctx.font="11px system-ui,Segoe UI,sans-serif"; ctx.fillStyle=nacht?"rgba(255,255,255,.55)":"rgba(20,24,33,.5)"; ctx.fillText("Lichtflächen = Richtwert (Ø ≈ H·tan β⁄2) · nicht lichttechnisch berechnet",w-12,h-10); }
  licht2dZoomText();
}
function lichtRR(ctx,x,y,w,h,r){ r=Math.min(r,w/2,h/2); ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function lichtBau(){ const TH=window.THREE;
  const sc=new TH.Scene(); LICHT._sc=sc;
  const r=new TH.WebGLRenderer({antialias:true}); r.outputEncoding=TH.sRGBEncoding; r.toneMapping=TH.ACESFilmicToneMapping; r.toneMappingExposure=1.05; r.shadowMap.enabled=true; r.shadowMap.type=TH.PCFSoftShadowMap;
  LICHT._r=r; LICHT._cv=r.domElement;
  const cam=new TH.PerspectiveCamera(55,1,0.05,200); LICHT._cam=cam;
  LICHT.orbit={theta:-0.9,phi:1.02,rad:9,tx:0,ty:0,tz:0};
  LICHT._hemi=new TH.HemisphereLight(0xffffff,0x444444,0); sc.add(LICHT._hemi);
  LICHT._amb=new TH.AmbientLight(0xffffff,0); sc.add(LICHT._amb);
  LICHT._sun=new TH.DirectionalLight(0xfff4e6,0); LICHT._sun.position.set(6,12,4); sc.add(LICHT._sun);
  LICHT._raum=new TH.Group(); sc.add(LICHT._raum);
  lichtOrbitEvents(r.domElement);
  lichtBaueRaum(); lichtSeed(); lichtFit();
}
function lichtAnwenden(){ const {theta,phi,rad,tx,ty,tz}=LICHT.orbit, cam=LICHT._cam;
  cam.position.set(tx+rad*Math.sin(phi)*Math.sin(theta), ty+rad*Math.cos(phi), tz+rad*Math.sin(phi)*Math.cos(theta)); cam.lookAt(tx,ty,tz);
  const z=document.getElementById("lichtZoom"), p=(40-rad)/38; if(z)z.value=Math.round(p*100); const t=document.getElementById("lichtZoomT"); if(t)t.textContent=Math.round(60+p*160)+"%";
}
function lichtOrbitEvents(el){ let drag=false,px=0,py=0,pinch=0; const O=LICHT.orbit;
  el.addEventListener("pointerdown",e=>{drag=true;px=e.clientX;py=e.clientY;el.setPointerCapture(e.pointerId);});
  el.addEventListener("pointermove",e=>{ if(!drag)return; const dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY; O.theta-=dx*0.006; O.phi=Math.max(0.12,Math.min(1.5,O.phi-dy*0.006)); lichtAnwenden(); });
  const up=()=>drag=false; el.addEventListener("pointerup",up); el.addEventListener("pointercancel",up);
  el.addEventListener("wheel",e=>{e.preventDefault(); O.rad=Math.max(2,Math.min(40,O.rad*(1+Math.sign(e.deltaY)*0.08))); lichtAnwenden();},{passive:false});
  const tp=new Map();
  el.addEventListener("pointerdown",e=>tp.set(e.pointerId,e));
  el.addEventListener("pointermove",e=>{ if(!tp.has(e.pointerId))return; tp.set(e.pointerId,e);
    if(tp.size===2){ const a=[...tp.values()]; const d=Math.hypot(a[0].clientX-a[1].clientX,a[0].clientY-a[1].clientY); if(pinch)O.rad=Math.max(2,Math.min(40,O.rad*(pinch/d))); pinch=d; lichtAnwenden(); drag=false; } });
  const clr=e=>{tp.delete(e.pointerId); if(tp.size<2)pinch=0;}; el.addEventListener("pointerup",clr); el.addEventListener("pointercancel",clr);
}
function lichtBaueRaum(){ const TH=window.THREE, L=LICHT.L,B=LICHT.B,H=LICHT.H;
  LICHT._sc.remove(LICHT._raum); LICHT._raum=new TH.Group(); LICHT._sc.add(LICHT._raum);
  const wall=new TH.MeshStandardMaterial({color:0xf0f0f2,roughness:.95,side:TH.FrontSide});
  const floor=new TH.MeshStandardMaterial({color:0xcdced2,roughness:.85});
  const ceil=new TH.MeshStandardMaterial({color:0xf6f6f8,roughness:.97});
  const add=(w,h,pos,rot,mat)=>{const m=new TH.Mesh(new TH.PlaneGeometry(w,h),mat);m.position.set(pos[0],pos[1],pos[2]);if(rot)m.rotation.set(rot[0],rot[1],rot[2]);m.receiveShadow=true;LICHT._raum.add(m);};
  add(L,B,[0,0,0],[-Math.PI/2,0,0],floor); add(L,B,[0,H,0],[Math.PI/2,0,0],ceil);
  add(L,H,[0,H/2,-B/2],[0,0,0],wall); add(L,H,[0,H/2,B/2],[0,Math.PI,0],wall);
  add(B,H,[-L/2,H/2,0],[0,Math.PI/2,0],wall); add(B,H,[L/2,H/2,0],[0,-Math.PI/2,0],wall);
  LICHT.orbit.tx=0; LICHT.orbit.ty=H*.5; LICHT.orbit.tz=0;
}
function lichtFit(){ const O=LICHT.orbit; O.tx=0; O.ty=LICHT.H*0.5; O.tz=0; O.rad=Math.max(LICHT.L,LICHT.B)*1.45+LICHT.H*0.8; O.theta=-0.9; O.phi=1.05; lichtAnwenden(); }
function lichtTop(){ const O=LICHT.orbit; O.theta=0; O.phi=0.14; O.rad=Math.max(LICHT.L,LICHT.B)*1.4+LICHT.H; lichtAnwenden(); }
/* ---- Rückgängig / Wiederholen (Momentaufnahmen des Zustands) ---- */
function lichtSnap(){ return JSON.stringify({L:LICHT.L,B:LICHT.B,H:LICHT.H,sel:LICHT.sel,idc:LICHT.idc,
  leuchten:LICHT.leuchten.map(o=>({id:o.id,typ:o.typ,name:o.name,x:o.x,z:o.z,an:o.an,kelvin:o.kelvin,hell:o.hell,winkel:o.winkel,laenge:o.laenge,achse:o.achse}))}); }
function lichtHistUI(){ const u=document.querySelector('[data-act="lichtUndo"]'), r=document.querySelector('[data-act="lichtRedo"]'); if(u)u.disabled=!LICHT._hist.z.length; if(r)r.disabled=!LICHT._hist.v.length; }
function lichtVor(){ if(!LICHT._sc)return; LICHT._hist.z.push(lichtSnap()); if(LICHT._hist.z.length>60)LICHT._hist.z.shift(); LICHT._hist.v.length=0; lichtHistUI(); }
function lichtLade(snap){ const TH=window.THREE, s=JSON.parse(snap);
  LICHT.leuchten.forEach(o=>{ if(o.obj)LICHT._sc.remove(o.obj); });
  LICHT.L=s.L; LICHT.B=s.B; LICHT.H=s.H; LICHT.idc=s.idc; LICHT.sel=s.sel;
  LICHT.leuchten=s.leuchten.map(d=>{ const o=Object.assign({},d); o.obj=new TH.Group(); o.lights=[]; LICHT._sc.add(o.obj); return o; });
  lichtBaueRaum(); LICHT.leuchten.forEach(o=>lichtBaueLeuchte(o)); lichtAnwenden(); render(); }
function lichtUndo(){ if(!LICHT._hist.z.length)return; LICHT._hist.v.push(lichtSnap()); lichtLade(LICHT._hist.z.pop()); }
function lichtRedo(){ if(!LICHT._hist.v.length)return; LICHT._hist.z.push(lichtSnap()); lichtLade(LICHT._hist.v.pop()); }
function lichtClear(o){ while(o.obj.children.length)o.obj.remove(o.obj.children[0]); o.lights=[]; }
function lichtBaueLeuchte(o){ const TH=window.THREE, H=LICHT.H,L=LICHT.L,B=LICHT.B; lichtClear(o);
  const [r,g,b]=lichtKelvinRGB(o.kelvin); const col=new TH.Color(r,g,b); const px=o.x,pz=o.z,py=H-0.02;
  if(o.typ==="spot"){ const fix=new TH.Mesh(new TH.CylinderGeometry(.075,.075,.04,20),new TH.MeshStandardMaterial({color:0x222225,roughness:.5,emissive:o.an?col:0x000000,emissiveIntensity:o.an?.9:0})); fix.position.set(px,py,pz); o.obj.add(fix);
    const sp=new TH.SpotLight(col.getHex(),o.an?o.hell/100*6:0,Math.hypot(H,1.5)*2.2,o.winkel*Math.PI/180/2,.35,1.4); sp.position.set(px,py,pz); sp.target.position.set(px,0,pz); sp.castShadow=true; sp.shadow.mapSize.set(512,512); o.obj.add(sp); o.obj.add(sp.target); o.lights=[sp];
  } else { const len=Math.min(o.laenge,(o.achse==="x"?L:B)-0.2); const geo=new TH.BoxGeometry(o.achse==="x"?len:.05,.04,o.achse==="x"?.05:len);
    const bar=new TH.Mesh(geo,new TH.MeshStandardMaterial({color:0x2a2a2d,roughness:.6,emissive:o.an?col:0x000000,emissiveIntensity:o.an?1.3:0})); bar.position.set(px,py,pz); o.obj.add(bar);
    const n=Math.max(2,Math.round(len/.7)); for(let i=0;i<n;i++){ const t=n===1?.5:i/(n-1),off=(t-.5)*len; const pl=new TH.PointLight(col.getHex(),o.an?o.hell/100*2/n:0,Math.max(L,B,H)*1.6,2); pl.position.set(o.achse==="x"?px+off:px,py-.05,o.achse==="x"?pz:pz+off); o.obj.add(pl); o.lights.push(pl); } }
  lichtRefresh();
}
function lichtNeu(typ){ const TH=window.THREE; LICHT.idc++; const o={id:LICHT.idc,typ,name:(typ==="spot"?"Spot ":"LED-Band ")+LICHT.idc,x:0,z:0,an:true,kelvin:3000,hell:80,winkel:38,laenge:Math.min(2,LICHT.L*.6),achse:"x",obj:new TH.Group(),lights:[]};
  LICHT._sc.add(o.obj); LICHT.leuchten.push(o); LICHT.sel=o.id; lichtBaueLeuchte(o); lichtPanel(); }
function lichtSetModus(m){ LICHT.modus=m;
  document.querySelectorAll('[data-act="lichtTag"]').forEach(b=>b.classList.toggle("an",m==="tag"));
  document.querySelectorAll('[data-act="lichtNacht"]').forEach(b=>b.classList.toggle("an",m==="nacht"));
  if(!LICHT._sc)return; const TH=window.THREE;
  if(m==="tag"){ LICHT._hemi.intensity=.85; LICHT._amb.intensity=.5; LICHT._sun.intensity=.7; LICHT._sc.background=new TH.Color(0xaeb4bd); }
  else { LICHT._hemi.intensity=.13; LICHT._amb.intensity=.08; LICHT._sun.intensity=0; LICHT._sc.background=new TH.Color(0x0e1014); }
  lichtInfo(); lichtRefresh();
}
function lichtInfo(){ const e=document.getElementById("lichtInfo"); if(e)e.textContent=`1 Raum · ${LICHT.leuchten.length} Leuchte${LICHT.leuchten.length===1?"":"n"} · ${LICHT.L}×${LICHT.B}×${LICHT.H} m · ${LICHT.modus==="tag"?"Tag":"Nacht"}`; }
function lichtResize(){ const b=document.getElementById("lichtB"); if(!b||!LICHT._r)return; const w=b.clientWidth,h=b.clientHeight; if(!w||!h)return; LICHT._r.setPixelRatio(Math.min(2,devicePixelRatio)); LICHT._r.setSize(w,h,false); LICHT._cam.aspect=w/h; LICHT._cam.updateProjectionMatrix(); }
function lichtLoop(){ LICHT._loop=true; (function f(){ requestAnimationFrame(f); if(LICHT._r&&LICHT._cv&&LICHT._cv.parentElement) LICHT._r.render(LICHT._sc,LICHT._cam); })(); }
function lichtSeed(){ [[-1.2,-1],[1.2,-1],[-1.2,1],[1.2,1]].forEach(([x,z])=>{lichtNeu("spot"); const o=LICHT.leuchten[LICHT.leuchten.length-1]; o.x=x;o.z=z;o.kelvin=3000;o.hell=85;o.winkel=36;lichtBaueLeuchte(o);});
  lichtNeu("strip"); const s=LICHT.leuchten[LICHT.leuchten.length-1]; s.x=0;s.z=0;s.achse="x";s.laenge=3;s.kelvin=4000;s.hell=70;lichtBaueLeuchte(s); LICHT.sel=LICHT.leuchten[0].id; }

/* ---- Eigenschaften-Panel ---- */
function lichtPanel(){ const el=document.getElementById("lichtPanelBody"); if(!el)return; const o=LICHT.leuchten.find(x=>x.id===LICHT.sel);
  el.innerHTML=`<p class="lp-t">Raum</p>
   <div class="lp-row">
     <div class="lp-f"><label>Länge (m)</label><input type="number" id="lrL" min="1" max="30" step="0.1" value="${LICHT.L}"></div>
     <div class="lp-f"><label>Breite (m)</label><input type="number" id="lrB" min="1" max="30" step="0.1" value="${LICHT.B}"></div>
     <div class="lp-f"><label>Höhe (m)</label><input type="number" id="lrH" min="2" max="8" step="0.1" value="${LICHT.H}"></div>
   </div>
   <p class="lp-t sp">Leuchten${LICHT.leuchten.length?` · ${LICHT.leuchten.length}`:""}</p>
   <div class="lp-list">${LICHT.leuchten.length?LICHT.leuchten.map(l=>`<div class="lp-i ${l.id===LICHT.sel?"sel":""} ${l.an?"":"off"}" data-lid="${l.id}"><span class="dot" style="background:${l.an?lichtSwatch(l):"#8a8a8a"}"></span><span class="nm">${esc(l.name)}</span><span class="mt">${l.typ==="spot"?l.winkel+"°":l.laenge.toFixed(1)+" m"} · ${l.hell}%</span></div>`).join(""):'<p class="lp-empty">Noch keine Leuchten. Oben im Menüband „Spot" oder „LED-Band" einfügen.</p>'}</div>
   ${o?lichtEig(o):""}`;
  el.querySelectorAll(".lp-i").forEach(it=>it.onclick=()=>{LICHT.sel=+it.dataset.lid;lichtPanel();});
  ["lrL","lrB","lrH"].forEach(id=>{const e=el.querySelector("#"+id); if(e)e.oninput=lichtRaum;});
  if(o)lichtEigWire(o,el);
  /* Rückgängig: eine Momentaufnahme je Bearbeitung – auf focusin merken, beim ersten input ablegen */
  el.onfocusin=()=>{ el._pre=lichtSnap(); el._dirty=false; };
  el.oninput=()=>{ if(!el._dirty){ LICHT._hist.z.push(el._pre||lichtSnap()); if(LICHT._hist.z.length>60)LICHT._hist.z.shift(); LICHT._hist.v.length=0; el._dirty=true; lichtHistUI(); } };
  lichtInfo(); lichtRefresh();
}
function lichtEig(o){ const L=LICHT.L,B=LICHT.B; return `<div class="lp-ed">
   <p class="h">${esc(o.name)}</p>
   <div class="lp-seg"><button data-an="1" class="${o.an?"on":""}">An</button><button data-an="0" class="${o.an?"":"on"}">Aus</button></div>
   <div class="lp-f"><label>Position Länge <span class="val">${o.x.toFixed(1)} m</span></label><input type="range" id="leX" min="${(-L/2+.1).toFixed(2)}" max="${(L/2-.1).toFixed(2)}" step="0.1" value="${o.x}"></div>
   <div class="lp-f"><label>Position Breite <span class="val">${o.z.toFixed(1)} m</span></label><input type="range" id="leZ" min="${(-B/2+.1).toFixed(2)}" max="${(B/2-.1).toFixed(2)}" step="0.1" value="${o.z}"></div>
   ${o.typ==="spot"
     ?`<div class="lp-f"><label>Ausstrahlwinkel <span class="val">${o.winkel}°</span></label><input type="range" id="leW" min="10" max="120" step="1" value="${o.winkel}"></div>`
     :`<div class="lp-f"><label>Länge <span class="val">${o.laenge.toFixed(1)} m</span></label><input type="range" id="leLen" min="0.3" max="${Math.max(L,B).toFixed(1)}" step="0.1" value="${o.laenge}"></div>
       <div class="lp-f"><label>Richtung</label><div class="lp-seg"><button data-ax="x" class="${o.achse==="x"?"on":""}">längs</button><button data-ax="z" class="${o.achse==="z"?"on":""}">quer</button></div></div>`}
   <div class="lp-f"><label>Lichtfarbe <span class="val">${o.kelvin} K</span></label><input type="range" id="leK" min="2200" max="6500" step="100" value="${o.kelvin}"><div class="lp-kbar"></div></div>
   <div class="lp-f"><label>Helligkeit <span class="val">${o.hell}%</span></label><input type="range" id="leH" min="0" max="100" step="1" value="${o.hell}"></div>
   <button class="lp-del" data-act="lichtDel">${lichtIco("del")} Leuchte löschen</button>
  </div>`; }
function lichtEigWire(o,el){ const upd=()=>{lichtBaueLeuchte(o);lichtListe();};
  el.querySelectorAll("[data-an]").forEach(b=>b.onclick=()=>{o.an=b.dataset.an==="1";lichtPanel();lichtBaueLeuchte(o);});
  el.querySelectorAll("[data-ax]").forEach(b=>b.onclick=()=>{o.achse=b.dataset.ax;lichtPanel();lichtBaueLeuchte(o);});
  const bind=(id,fn,fmt)=>{const e=el.querySelector("#"+id); if(!e)return; e.oninput=()=>{fn(parseFloat(e.value)); const v=e.closest(".lp-f").querySelector(".val"); if(v)v.textContent=fmt(); upd();};};
  bind("leX",v=>o.x=v,()=>o.x.toFixed(1)+" m"); bind("leZ",v=>o.z=v,()=>o.z.toFixed(1)+" m");
  bind("leW",v=>o.winkel=v,()=>o.winkel+"°"); bind("leLen",v=>o.laenge=v,()=>o.laenge.toFixed(1)+" m");
  bind("leK",v=>o.kelvin=v,()=>o.kelvin+" K"); bind("leH",v=>o.hell=v,()=>o.hell+"%");
}
function lichtListe(){ document.querySelectorAll(".lp-i").forEach(it=>{const l=LICHT.leuchten.find(x=>x.id==it.dataset.lid); if(!l)return; it.classList.toggle("off",!l.an); const d=it.querySelector(".dot"); if(d)d.style.background=l.an?lichtSwatch(l):"#8a8a8a"; const m=it.querySelector(".mt"); if(m)m.textContent=(l.typ==="spot"?l.winkel+"°":l.laenge.toFixed(1)+" m")+" · "+l.hell+"%";}); lichtInfo(); }
function lichtRaum(){ const g=id=>document.getElementById(id); LICHT.L=Math.max(1,+g("lrL").value||5); LICHT.B=Math.max(1,+g("lrB").value||4); LICHT.H=Math.max(2,+g("lrH").value||2.8);
  lichtBaueRaum(); LICHT.leuchten.forEach(o=>{o.x=Math.max(-LICHT.L/2+.1,Math.min(LICHT.L/2-.1,o.x));o.z=Math.max(-LICHT.B/2+.1,Math.min(LICHT.B/2-.1,o.z));lichtBaueLeuchte(o);}); lichtAnwenden(); lichtInfo(); lichtRefresh(); }

/* ---- Aktionen (Menüband, Reiter, Zoom, Start-Kachel) ---- */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-act]"); const a=b?b.dataset.act:null;
  /* Datei-Menü schließen, wenn woanders geklickt wird */
  if(typeof nav!=="undefined"&&nav.v==="licht"&&LICHT.menu&&a!=="lichtDatei"){ LICHT.menu=null; render(); if(!b)return; }
  if(!b)return;
  /* Max 15.12.2026: Lichtplanung läuft am PC wie die anderen Werkzeuge im eigenen Fenster */
  if(a==="lichtAuf"){ if(typeof PW_PROG!=="undefined"&&!PW_PROG&&typeof pwProgrammGewuenscht==="function"&&pwProgrammGewuenscht()&&pwProgrammAuf({v:"licht"})) return; go({v:"licht"}); return; }
  if(a==="lichtZu"){ LICHT.menu=null; if(typeof PW_PROG_K!=="undefined"&&PW_PROG_K==="licht"){ window.close(); return; } go({v:"plaene"}); return; }
  if(typeof nav==="undefined"||nav.v!=="licht") return;
  if(a==="lichtDatei"){ LICHT.menu=LICHT.menu==="datei"?null:"datei"; render(); return; }
  if(a==="lichtReg"){ LICHT.tab=b.dataset.v; LICHT.menu=null; render(); return; }
  if(a==="lichtUndo"){ lichtUndo(); return; }
  if(a==="lichtRedo"){ lichtRedo(); return; }
  if(a==="lichtView2d"){ if(LICHT.ansicht!=="2d"){ LICHT.ansicht="2d"; render(); } return; }
  if(a==="lichtView3d"){ if(LICHT.ansicht!=="3d"){ LICHT.ansicht="3d"; render(); } return; }
  if(a==="lichtLux"){ LICHT.lux2d=!LICHT.lux2d; document.querySelectorAll('[data-act="lichtLux"]').forEach(x=>x.classList.toggle("an",LICHT.lux2d&&LICHT.ansicht==="2d")); lichtRefresh(); return; }
  if(a==="lichtPanelToggle"){ LICHT.panelAus=!LICHT.panelAus; render(); return; }
  if(a==="lichtSpot"){ lichtVor(); lichtNeu("spot"); return; }
  if(a==="lichtStrip"){ lichtVor(); lichtNeu("strip"); return; }
  if(a==="lichtTag"){ lichtSetModus("tag"); return; }
  if(a==="lichtNacht"){ lichtSetModus("nacht"); return; }
  if(a==="lichtAllon"){ lichtVor(); const an=!LICHT.leuchten.every(o=>o.an); LICHT.leuchten.forEach(o=>{o.an=an;lichtBaueLeuchte(o);}); lichtPanel(); return; }
  if(a==="lichtFit"){ if(LICHT.ansicht==="2d"){ LICHT._z2=1; LICHT._px2=0; LICHT._py2=0; lichtDraw2d(); } else lichtFit(); return; }
  if(a==="lichtTop"){ lichtTop(); return; }
  if(a==="lichtZoomIn"){ if(LICHT.ansicht==="2d"){ LICHT._z2=Math.min(3.2,LICHT._z2*1.14); lichtDraw2d(); } else { LICHT.orbit.rad=Math.max(2,LICHT.orbit.rad*0.88); lichtAnwenden(); } return; }
  if(a==="lichtZoomOut"){ if(LICHT.ansicht==="2d"){ LICHT._z2=Math.max(.35,LICHT._z2*0.88); lichtDraw2d(); } else { LICHT.orbit.rad=Math.min(40,LICHT.orbit.rad*1.14); lichtAnwenden(); } return; }
  if(a==="lichtDel"){ const o=LICHT.leuchten.find(x=>x.id===LICHT.sel); if(o){ lichtVor(); LICHT._sc.remove(o.obj); LICHT.leuchten=LICHT.leuchten.filter(x=>x!==o); LICHT.sel=LICHT.leuchten.length?LICHT.leuchten[0].id:null; render(); } return; }
});
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="lichtZoom"&&typeof nav!=="undefined"&&nav.v==="licht"){ const p=e.target.value/100; if(LICHT.ansicht==="2d"){ LICHT._z2=.35+p*2.85; lichtDraw2d(); } else { LICHT.orbit.rad=40-p*38; lichtAnwenden(); } } });
function lichtKachel(){ return `<button type="button" class="pw-kachel" data-act="lichtAuf"><span class="pw-ki">${lichtIco("bulb")}</span><span class="pw-kt"><b>Lichtplanung</b><small>3D-Raum, Spots, LED-Bänder, Lichtfarbe und Helligkeit – später DALI und Lux</small></span><span class="pw-kn"><b>3D</b><small>Beta</small></span>${typeof icon==="function"?icon("chev"):""}</button>`; }
