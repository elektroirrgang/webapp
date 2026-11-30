/* ===== Installationsplan: Grundriss aus den Vektorlinien des PDFs erkennen (1.53.0) =====
   CAD-PDFs (ArchiCAD, Allplan, Revit, AutoCAD …) enthalten die gezeichneten Linien selbst. Daraus:
   Wände (zwei parallele Linien bzw. Umriss einer gefüllten Fläche, Abstand 6–60 cm), Öffnungen (Lücke in der Wand),
   Türen (Viertelbogen an der Lücke), Fenster (dünne Parallelen in der Lücke). Ergebnis in Planpunkten wie die gezeichneten Wände.
   Alles hier ist reine Geometrie ohne DOM – läuft auch im Test unter Node. */

/* --- 1. Linien aus der Seite lesen (pdf.js-Operatorliste) --- */
async function ipVekLesen(page,skala){ const O=pdfjsLib.OPS, ol=await page.getOperatorList(), vp=page.getViewport({scale:skala||1}), V=vp.transform;
  const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
  let ctm=[1,0,0,1,0,0], lw=1; const st=[], seg=[], bog=[], an=(m,x,y)=>{ const q=mul(V,m); return [q[0]*x+q[2]*y+q[4],q[1]*x+q[3]*y+q[5]]; };
  let pfad=null;
  for(let i=0;i<ol.fnArray.length;i++){ const fn=ol.fnArray[i], a=ol.argsArray[i];
    if(fn===O.save) st.push([ctm,lw]); else if(fn===O.restore){ const s=st.pop(); if(s){ ctm=s[0]; lw=s[1]; } }
    else if(fn===O.transform) ctm=mul(ctm,a);
    else if(fn===O.paintFormXObjectBegin){ st.push([ctm,lw]); if(a&&a[0]) ctm=mul(ctm,a[0]); }
    else if(fn===O.paintFormXObjectEnd){ const s=st.pop(); if(s){ ctm=s[0]; lw=s[1]; } }
    else if(fn===O.setLineWidth) lw=a[0];
    else if(fn===O.constructPath){ const [ops,c]=a; let k=0, cur=null, start=null; pfad={s:[],b:[]};
      const L=(p,q)=>{ if(Math.hypot(q[0]-p[0],q[1]-p[1])>1e-3) pfad.s.push([p[0],p[1],q[0],q[1]]); };
      for(const o of ops){
        if(o===O.moveTo){ cur=start=an(ctm,c[k],c[k+1]); k+=2; }
        else if(o===O.lineTo){ const q=an(ctm,c[k],c[k+1]); k+=2; if(cur) L(cur,q); cur=q; }
        else if(o===O.curveTo||o===O.curveTo2||o===O.curveTo3){ const n=o===O.curveTo?6:4, P=[]; for(let j=0;j<n;j+=2) P.push(an(ctm,c[k+j],c[k+j+1])); k+=n;
          const q=P[P.length-1], c1=o===O.curveTo2?cur:P[0], c2=o===O.curveTo?P[1]:o===O.curveTo2?P[0]:q;
          if(cur){ pfad.b.push([cur,c1,c2,q]); let p0=cur; for(let t=1;t<=6;t++){ const u=t/6, v=1-u, pt=[v*v*v*cur[0]+3*v*v*u*c1[0]+3*v*u*u*c2[0]+u*u*u*q[0],v*v*v*cur[1]+3*v*v*u*c1[1]+3*v*u*u*c2[1]+u*u*u*q[1]]; L(p0,pt); p0=pt; } } cur=q; }
        else if(o===O.closePath){ if(cur&&start) L(cur,start); cur=start; }
        else if(o===O.rectangle){ const x=c[k],y=c[k+1],w=c[k+2],h=c[k+3]; k+=4; const P=[an(ctm,x,y),an(ctm,x+w,y),an(ctm,x+w,y+h),an(ctm,x,y+h)]; for(let j=0;j<4;j++) L(P[j],P[(j+1)%4]); cur=start=P[0]; } } }
    else if(pfad&&(fn===O.stroke||fn===O.closeStroke||fn===O.fill||fn===O.eoFill||fn===O.fillStroke||fn===O.eoFillStroke||fn===O.closeFillStroke||fn===O.closeEOFillStroke)){
      const fl=fn!==O.stroke&&fn!==O.closeStroke; pfad.s.forEach(s=>seg.push(s.concat(fl?1:0))); pfad.b.forEach(b=>bog.push(b)); pfad=null; }
    else if(fn===O.endPath||fn===O.clip||fn===O.eoClip) pfad=null; }
  return {seg,bog,W:vp.width,H:vp.height}; }

/* --- 2. Wände aus parallelen Linienpaaren --- */
function ipVekWaende(D,mpp,opt={}){ const m=v=>v/mpp, dMin=m(opt.dMin||.06), dMax=m(opt.dMax||.6), lMin=m(.12), tolW=.8*Math.PI/180;
  const S=[]; for(const s of D.seg){ let [x1,y1,x2,y2]=s; const L=Math.hypot(x2-x1,y2-y1); if(L<lMin) continue; let a=Math.atan2(y2-y1,x2-x1); if(a<0) a+=Math.PI; if(a>=Math.PI-1e-9) a=0;
    const ux=Math.cos(a), uy=Math.sin(a); let t1=x1*ux+y1*uy, t2=x2*ux+y2*uy; if(t1>t2){ [t1,t2]=[t2,t1]; } S.push({a,ux,uy,n:-x1*uy+y1*ux,t1,t2,L,f:s[4]}); }
  /* doppelte Linien (Füllung + Strich übereinander, gestückelte Linien) zusammenfassen */
  S.sort((p,q)=>p.a-q.a||p.n-q.n||p.t1-q.t1);
  /* Gruppen gleicher Linie (Richtung ±0,06°, Lage ±3 mm), darin nach Anfang sortiert zusammenfügen */
  const U=[]; for(let i=0;i<S.length;){ let j=i+1; while(j<S.length&&Math.abs(S[j].a-S[i].a)<1e-3&&Math.abs(S[j].n-S[i].n)<m(.003)) j++;
    const Gr=S.slice(i,j).sort((p,q)=>p.t1-q.t1), nm=Gr.reduce((s,g)=>s+g.n,0)/Gr.length; let v=null;
    for(const g of Gr){ if(v&&g.t1<=v.t2+m(.003)){ v.t2=Math.max(v.t2,g.t2); v.L=v.t2-v.t1; v.f=v.f||g.f; } else { v=Object.assign({},g,{n:nm}); U.push(v); } }
    i=j; }
  U.sort((p,q)=>p.a-q.a||p.n-q.n||p.t1-q.t1);
  /* alle Paare: gleiche Richtung, Abstand dMin..dMax, ausreichende Überlappung */
  const K=[], nb=U.map(()=>[]);
  for(let i=0;i<U.length;i++){ const p=U[i]; for(let j=i+1;j<U.length;j++){ const q=U[j]; if(q.a-p.a>tolW) break;
      const d=q.n-p.n, ad=Math.abs(d); if(ad<dMin||ad>dMax) continue; const o1=Math.max(p.t1,q.t1), o2=Math.min(p.t2,q.t2); if(o2-o1<Math.max(lMin,Math.min(.3*Math.min(p.L,q.L),m(.5)))) continue;
      const k={i,j,d:ad,o1,o2,a:p.a,ux:p.ux,uy:p.uy,n:(p.n+q.n)/2}; K.push(k); nb[i].push([d,o1,o2]); nb[j].push([-d,o1,o2]); } }
  /* Schraffur/Fensterglas: Linie mit Partnern auf beiden Seiten im gleichen Abstand → Muster, keine Wandkante */
  const muster=U.map((u,i)=>{ const A=nb[i].filter(([,a,b])=>b-a>=.6*u.L); /* nur Partner, die fast die ganze Linie begleiten */
    for(const [d1,a1,b1] of A){ if(d1<=0) continue; for(const [d2,a2,b2] of A){ if(d2>=0) continue; if(Math.abs(d1+d2)<.12*d1&&Math.min(b1,b2)-Math.max(a1,a2)>.6*u.L) return true; } } return false; });
  /* gierig: dünnste Paare zuerst; jede Linie an einer Stelle nur in einer Wand */
  if(opt.dbg){ opt.dbg.U=U; opt.dbg.K=K; opt.dbg.muster=muster; }
  /* Reihenfolge: zuerst Paare in den typischen Wanddicken des Plans, darin die längsten – sonst klaut eine Tischkante einer langen Wand die Innenkante */
  const DK=new Map(); K.forEach(k=>{ if(muster[k.i]||muster[k.j]) return; const c=Math.round(k.d*mpp*100); DK.set(c,(DK.get(c)||0)+(k.o2-k.o1)); });
  const dkG=[...DK.values()].reduce((s,v)=>s+v,0)||1, klasse=k=>{ const c=Math.round(k.d*mpp*100); for(let x=c-1;x<=c+1;x++) if((DK.get(x)||0)>=.06*dkG) return 1; return 0; };
  K.forEach(k=>{ k.kl=klasse(k); }); K.sort((p,q)=>q.kl-p.kl||(q.o2-q.o1)-(p.o2-p.o1)||p.d-q.d); const belegt=new Map(), nimm=(k,a,b)=>{ if(!belegt.has(k)) belegt.set(k,[]); belegt.get(k).push([a,b]); };
  /* freie Teilstücke von [a,b], die auf beiden Linien noch nicht zu einer Wand gehören */
  const freiTeile=(i,j,a,b)=>{ const B=[...(belegt.get(i)||[]),...(belegt.get(j)||[])].filter(([x,y])=>y>a&&x<b).sort((p,q)=>p[0]-q[0]), T=[]; let c=a;
    for(const [x,y] of B){ if(x-c>=lMin) T.push([c,x]); c=Math.max(c,y); } if(b-c>=lMin) T.push([c,b]); return T; };
  let W=[]; for(const k of K){ if(muster[k.i]||muster[k.j]) continue;
    for(const [a,b] of freiTeile(k.i,k.j,k.o1,k.o2)){ nimm(k.i,a,b); nimm(k.j,a,b); W.push({a:k.a,ux:k.ux,uy:k.uy,n:k.n,t1:a,t2:b,d:k.d}); } }
  /* gleiche Achse + Dicke, kleine Lücke (< 3 cm) → ein Stück */
  W.sort((p,q)=>p.a-q.a||p.n-q.n||p.t1-q.t1); let M=[];
  for(const w of W){ const v=M[M.length-1]; if(v&&Math.abs(v.a-w.a)<tolW&&Math.abs(v.n-w.n)<m(.01)&&Math.abs(v.d-w.d)<m(.02)&&w.t1<=v.t2+m(.03)){ v.t2=Math.max(v.t2,w.t2); } else M.push(Object.assign({},w)); }
  M=M.map(w=>Object.assign(w,{p1:[w.t1*w.ux-w.n*w.uy,w.t1*w.uy+w.n*w.ux],p2:[w.t2*w.ux-w.n*w.uy,w.t2*w.uy+w.n*w.ux]}));
  /* Innen leer: zwischen den beiden Wandkanten liegen keine Striche (Möbel, Duschtasse, Schrank haben Innenleben). Schraffur zählt nicht. */
  const R=m(.5), gx=new Map(), gk=(x,y)=>Math.floor(x/R)+","+Math.floor(y/R);
  U.forEach((u,i)=>{ if(muster[i]) return; const x1=u.t1*u.ux-u.n*u.uy, y1=u.t1*u.uy+u.n*u.ux, x2=u.t2*u.ux-u.n*u.uy, y2=u.t2*u.uy+u.n*u.ux; const k=gk((x1+x2)/2,(y1+y2)/2); if(!gx.has(k)) gx.set(k,[]); gx.get(k).push([x1,y1,x2,y2,u.L,u.a]); });
  const innen=w=>{ let n=0; const c=[(w.p1[0]+w.p2[0])/2,(w.p1[1]+w.p2[1])/2], rr=Math.ceil(((w.t2-w.t1)/2+w.d)/R)+1, [cx,cy]=gk(c[0],c[1]).split(",").map(Number);
    for(let i=-rr;i<=rr;i++) for(let j=-rr;j<=rr;j++) for(const [x1,y1,x2,y2,L,a] of gx.get((cx+i)+","+(cy+j))||[]){ if(Math.abs(Math.sin(a-w.a))<.17) continue; /* Parallele (Fensterglas, Schwelle) zählen nicht */ const mx=(x1+x2)/2, my=(y1+y2)/2, t=mx*w.ux+my*w.uy, nn=-mx*w.uy+my*w.ux;
      const n1=-x1*w.uy+y1*w.ux, n2=-x2*w.uy+y2*w.ux, rein=Math.abs(n1-w.n)<w.d/2-m(.012)&&Math.abs(n2-w.n)<w.d/2-m(.012); /* Leibungen/Anschläge gehen von Kante zu Kante – zählen nicht */
      if(rein&&t>w.t1+w.d&&t<w.t2-w.d&&L>Math.min(.3*w.d,m(.05))) n++; } return n; };
  if(opt.dbg) opt.dbg.vorInnen=M.slice(); M=M.filter(w=>innen(w)===0); if(opt.dbg) opt.dbg.nachInnen=M.slice();
  /* Hauptrichtungen und Wanddicken des Plans (längengewichtet): Ausreißer in Richtung oder Dicke sind keine Wände, wenn sie kurz sind */
  const lg=w=>w.t2-w.t1, Rh=new Map(), Dh=new Map(), ges=M.reduce((s,w)=>s+lg(w),0)||1;
  M.forEach(w=>{ const ka=Math.round(w.a*180/Math.PI)%180, kd=Math.round(w.d*mpp*100); Rh.set(ka,(Rh.get(ka)||0)+lg(w)); Dh.set(kd,(Dh.get(kd)||0)+lg(w)); });
  const naheKlasse=(H,k,tol,anteil)=>[...H].some(([x,v])=>Math.abs(x-k)<=tol&&v>=anteil*ges);
  M=M.filter(w=>{ const ka=Math.round(w.a*180/Math.PI)%180, kd=Math.round(w.d*mpp*100), lang=lg(w)*mpp>=1.5;
    const ant=lang?.015:.04, richt=naheKlasse(Rh,ka,1.5,ant)||naheKlasse(Rh,ka+180,1.5,ant)||naheKlasse(Rh,ka-180,1.5,ant), std=[11.5,17.5,24,30,36.5,42.5,49].some(x=>Math.abs(x-w.d*mpp*100)<=1.2), dick=naheKlasse(Dh,kd,1.5,.04)||std; /* übliche Mauerwerksdicken gelten immer, auch schräg (Erker) */
    return lang?(richt||std):(dick&&(richt||std)); }); if(opt.dbg) opt.dbg.nachKlasse=M.slice();
  /* Netz: Wände berühren sich an Ecken/Stößen oder liegen in einer Flucht mit Lücke bis 3,5 m (Öffnung). Möbel sind Inseln → weg */
  const n=M.length, par=M.map((_,i)=>i), f=i=>par[i]===i?i:(par[i]=f(par[i])), ver=(i,j)=>{ par[f(i)]=f(j); };
  const nah=(w,P,r)=>{ const t=P[0]*w.ux+P[1]*w.uy, nn=-P[0]*w.uy+P[1]*w.ux; return t>=w.t1-r&&t<=w.t2+r&&Math.abs(nn-w.n)<=w.d/2+r; };
  for(let i=0;i<n;i++) for(let j=i+1;j<n;j++){ const a=M[i], b=M[j], r=m(.04);
    if(nah(a,b.p1,r+b.d/2)||nah(a,b.p2,r+b.d/2)||nah(b,a.p1,r+a.d/2)||nah(b,a.p2,r+a.d/2)) ver(i,j);
    else if(Math.abs(a.a-b.a)<tolW&&Math.abs(a.n-b.n)<m(.02)&&Math.abs(a.d-b.d)<m(.03)){ const g=Math.max(a.t1,b.t1)-Math.min(a.t2,b.t2); if(g>0&&g<m(3.5)) ver(i,j); } }
  const G=new Map(); M.forEach((w,i)=>{ const r=f(i); G.set(r,(G.get(r)||0)+(w.t2-w.t1)); }); const gmax=Math.max(0,...G.values());
  M=M.filter((w,i)=>G.get(f(i))>=m(1.2)); /* nur einzelne kurze Stücke ohne Anschluss fallen weg */
  return M.map(w=>({p1:w.p1,p2:w.p2,d:w.d*mpp,a:w.a,n:w.n,t1:w.t1,t2:w.t2,ux:w.ux,uy:w.uy})); }

/* --- 3. Öffnungen, Ecken, Ergebnis --- */
function ipVekBau(D,mpp,opt={}){ const m=v=>v/mpp, W=ipVekWaende(D,mpp,opt).map(w=>Object.assign({},w,{d:w.d/mpp})), tolW=1.2*Math.PI/180;
  const P=(w,t)=>[t*w.ux-w.n*w.uy,t*w.uy+w.n*w.ux], O=[];
  /* Fluchten: gleiche Richtung, Achse und Dicke, Lücke 3 cm … 3,2 m → eine Wand mit Öffnung, außer es läuft eine andere Wand durch die Lücke */
  const quer=(w,a,b)=>W.some(v=>v!==w&&!v.weg&&Math.abs(Math.sin(v.a-w.a))>.5&&(()=>{ const c=[(v.p1[0]+v.p2[0])/2,(v.p1[1]+v.p2[1])/2]; const f=t=>{ const q=P(v,t), tt=q[0]*w.ux+q[1]*w.uy, nn=-q[0]*w.uy+q[1]*w.ux; return tt>a+m(.02)&&tt<b-m(.02)&&Math.abs(nn-w.n)<w.d; }; for(let k=0;k<=10;k++) if(f(v.t1+(v.t2-v.t1)*k/10)) return true; return false; })());
  /* Erker/Nische: an beiden Lückenenden geht eine schräge oder quere Wand zur selben Seite weg → die Lücke ist offen, keine Öffnung */
  const nische=(w,a,b)=>{ const seite=t=>{ const E=P(w,t); for(const v of W){ if(v===w||v.weg||Math.abs(Math.sin(v.a-w.a))<.3) continue; for(const [Q,R2] of [[v.p1,v.p2],[v.p2,v.p1]]){ if(Math.hypot(Q[0]-E[0],Q[1]-E[1])>w.d+v.d) continue; return Math.sign((-R2[0]*w.uy+R2[1]*w.ux)-w.n); } } return 0; };
    const s1=seite(a), s2=seite(b); return s1!==0&&s1===s2; };
  W.sort((p,q)=>p.a-q.a||p.n-q.n||p.t1-q.t1);
  for(let i=0;i<W.length;i++){ const w=W[i]; if(w.weg) continue;
    for(let j=i+1;j<W.length;j++){ const v=W[j]; if(v.weg) continue; if(Math.abs(v.a-w.a)>tolW) break; if(Math.abs(v.n-w.n)>m(.025)||Math.abs(v.d-w.d)>m(.03)) continue;
      const g1=w.t2, g2=v.t1; if(g2<g1-m(.02)){ if(v.t2>w.t2) w.t2=v.t2; v.weg=true; continue; } const g=g2-g1; if(g>m(3.2)) continue; if(quer(w,g1,g2)) continue; if(g>m(1.4)&&nische(w,g1,g2)) continue;
      if(g>m(.4)) O.push({w,t1:g1,t2:g2}); w.t2=v.t2; v.weg=true; } }
  let L=W.filter(w=>!w.weg); L.forEach(w=>{ w.p1=P(w,w.t1); w.p2=P(w,w.t2); });
  /* Ecken und Stöße: Wandenden bis zur Achse der anstoßenden Wand verlängern/kürzen */
  for(const w of L) for(const ende of [1,2]){ const E=ende===1?w.p1:w.p2, v=ende===1?[-w.ux,-w.uy]:[w.ux,w.uy]; let best=null;
    for(const o of L){ if(o===w) continue; const sn=Math.abs(Math.sin(o.a-w.a)); if(sn<.34) continue;
      /* Schnittpunkt der Achse von w mit der Achse von o */ const ox=-o.uy, oy=o.ux, den=v[0]*ox+v[1]*oy; if(Math.abs(den)<1e-9) continue; const k=(o.n-(E[0]*ox+E[1]*oy))/den;
      if(k<-(o.d/2+w.d)||k>o.d/2+w.d+m(.1)) continue; const X=[E[0]+v[0]*k,E[1]+v[1]*k], t=X[0]*o.ux+X[1]*o.uy; if(t<o.t1-w.d-m(.1)||t>o.t2+w.d+m(.1)) continue;
      if(!best||Math.abs(k)<Math.abs(best.k)) best={k,X}; }
    if(best){ if(ende===1) w.p1=best.X; else w.p2=best.X; } }
  L.forEach(w=>{ w.t1=w.p1[0]*w.ux+w.p1[1]*w.uy; w.t2=w.p2[0]*w.ux+w.p2[1]*w.uy; if(w.t1>w.t2){ [w.t1,w.t2]=[w.t2,w.t1]; [w.p1,w.p2]=[w.p2,w.p1]; } });
  /* Türen aus Viertelbögen: Kreismitte (Band) und ein Bogenende liegen auf derselben Wand → dort ist eine Tür, auch wenn die Wandlinien durchlaufen (Schwelle) */
  const kreis=q=>{ const a=q[0], c=q[3], b=[(q[0][0]+3*q[1][0]+3*q[2][0]+q[3][0])/8,(q[0][1]+3*q[1][1]+3*q[2][1]+q[3][1])/8];
    const d=2*(a[0]*(b[1]-c[1])+b[0]*(c[1]-a[1])+c[0]*(a[1]-b[1])); if(Math.abs(d)<1e-9) return null; const A=a[0]**2+a[1]**2, Bq=b[0]**2+b[1]**2, Cq=c[0]**2+c[1]**2;
    const M=[(A*(b[1]-c[1])+Bq*(c[1]-a[1])+Cq*(a[1]-b[1]))/d,(A*(c[0]-b[0])+Bq*(a[0]-c[0])+Cq*(b[0]-a[0]))/d]; return {M,r:Math.hypot(a[0]-M[0],a[1]-M[1]),a,c,b}; };
  const bogen=[]; for(const q of (D.bog||[])){ const k=kreis(q); if(!k) continue; const r=k.r*mpp; if(r<.55||r>1.35) continue; const w1=Math.atan2(k.a[1]-k.M[1],k.a[0]-k.M[0]), w2=Math.atan2(k.c[1]-k.M[1],k.c[0]-k.M[0]); let dw=Math.abs(w1-w2); if(dw>Math.PI) dw=2*Math.PI-dw; if(dw<Math.PI*.35||dw>Math.PI*.65) continue; bogen.push(k); }
  for(const k of bogen){ for(const w of L){ const im=(P2)=>{ const t=P2[0]*w.ux+P2[1]*w.uy, nn=-P2[0]*w.uy+P2[1]*w.ux; return {t,ok:Math.abs(nn-w.n)<w.d/2+m(.05)&&t>w.t1-m(.05)&&t<w.t2+m(.05)}; };
      const mm=im(k.M); if(!mm.ok) continue; for(const E of [k.a,k.c]){ const e=im(E); if(!e.ok||Math.abs(Math.abs(e.t-mm.t)-k.r)>m(.12)) continue;
        const t1=Math.min(e.t,mm.t), t2=Math.max(e.t,mm.t); if(O.some(o=>o.w===w&&Math.min(o.t2,t2)-Math.max(o.t1,t1)>.3*(t2-t1))){ O.filter(o=>o.w===w&&Math.min(o.t2,t2)-Math.max(o.t1,t1)>.3*(t2-t1)).forEach(o=>{ o.bogen=k; o.t1=t1; o.t2=t2; }); }
        else O.push({w,t1,t2,bogen:k}); break; } } }
  /* Fenster, die als Wand durchlaufen (Kantenlinien laufen über die Öffnung, innen Glaslinien): Abschnitte mit Parallelen im Wandinneren */
  for(const w of L){ const T=[]; for(const s of D.seg){ const L2=Math.hypot(s[2]-s[0],s[3]-s[1]); if(L2<m(.4)) continue; if(Math.abs((s[2]-s[0])*w.ux+(s[3]-s[1])*w.uy)/L2<.995) continue;
      const n1=-s[0]*w.uy+s[1]*w.ux, n2=-s[2]*w.uy+s[3]*w.ux; if(Math.abs(n1-w.n)>w.d/2-m(.01)||Math.abs(n2-w.n)>w.d/2-m(.01)) continue;
      let a1=s[0]*w.ux+s[1]*w.uy, a2=s[2]*w.ux+s[3]*w.uy; if(a1>a2) [a1,a2]=[a2,a1]; if(a2<w.t1||a1>w.t2) continue; T.push([Math.max(a1,w.t1),Math.min(a2,w.t2)]); }
    T.sort((p,q)=>p[0]-q[0]); const Z=[]; for(const t of T){ const z=Z[Z.length-1]; if(z&&t[0]<=z[1]+m(.02)) z[1]=Math.max(z[1],t[1]); else Z.push(t.slice()); }
    for(const [t1,t2] of Z){ if(t2-t1<m(.4)||t2-t1>m(6)) continue; if(O.some(o=>o.w===w&&Math.min(o.t2,t2)-Math.max(o.t1,t1)>0)) continue; O.push({w,t1,t2,glasInnen:true}); } }
  /* Öffnungen einordnen: Viertelbogen → Tür (Band = Kreismitte, Aufschlag = Seite des Bogens); Glaslinien in der Lücke → Fenster; sonst Durchgang */
  const U=D.seg, B=D.bog||[];
  const oeff=O.filter(o=>!o.w.weg||L.includes(o.w)).map(o=>{ const w=o.w, b=(o.t2-o.t1), c=(o.t1+o.t2)/2, C=P(w,c);
    let tuer=null; if(o.bogen){ const k=o.bogen, other=[k.a,k.c].find(E=>{ const nn=-E[0]*w.uy+E[1]*w.ux; return Math.abs(nn-w.n)>w.d/2; })||k.b, nm=-other[0]*w.uy+other[1]*w.ux, tm=k.M[0]*w.ux+k.M[1]*w.uy;
      tuer={aussen:nm<w.n,links:tm>c}; }
    if(!tuer) for(const q of B){ const [a0,,,a3]=q, mid=[(q[0][0]+3*q[1][0]+3*q[2][0]+q[3][0])/8,(q[0][1]+3*q[1][1]+3*q[2][1]+q[3][1])/8];
      const ch=Math.hypot(a3[0]-a0[0],a3[1]-a0[1]); if(Math.abs(ch-b*Math.SQRT2)>.3*b&&Math.abs(ch-b*.5*Math.SQRT2)>.15*b) continue;
      if(Math.hypot(mid[0]-C[0],mid[1]-C[1])>1.3*b) continue; const nm=-mid[0]*w.uy+mid[1]*w.ux, tm=mid[0]*w.ux+mid[1]*w.uy; if(Math.abs(nm-w.n)<w.d/2) continue;
      /* Band: der Bogen-Endpunkt auf der Wandachse-Seite nahe einer Leibung; Kreismitte ≈ Leibung gegenüber dem Bogen-Schwerpunkt in Wandrichtung */
      const band=tm>c?o.t1:o.t2; tuer={aussen:nm<w.n,links:band>c}; break; }
    let glas=0; if(!tuer) for(const s of U){ const mx=(s[0]+s[2])/2, my=(s[1]+s[3])/2, tt=mx*w.ux+my*w.uy, nn=-mx*w.uy+my*w.ux, L2=Math.hypot(s[2]-s[0],s[3]-s[1]), pa=Math.abs((s[2]-s[0])*w.ux+(s[3]-s[1])*w.uy)/(L2||1);
      if(pa>.99&&tt>o.t1&&tt<o.t2&&Math.abs(nn-w.n)<w.d/2+m(.02)&&L2>.6*b) glas++; }
    /* Türblatt als gerade Linie an einer Leibung (Bogen als Strichzug gezeichnet) */
    if(!tuer&&!o.glasInnen&&b>m(.55)&&b<m(1.4)) for(const s of U){ const L2=Math.hypot(s[2]-s[0],s[3]-s[1]); if(Math.abs(L2-b)>.2*b) continue; if(Math.abs((s[2]-s[0])*w.ux+(s[3]-s[1])*w.uy)/L2>.2) continue;
      for(const [E,F] of [[[s[0],s[1]],[s[2],s[3]]],[[s[2],s[3]],[s[0],s[1]]]]){ const te=E[0]*w.ux+E[1]*w.uy, ne=-E[0]*w.uy+E[1]*w.ux, nf=-F[0]*w.uy+F[1]*w.ux;
        if(Math.abs(Math.abs(ne-w.n)-w.d/2)>m(.04)) continue; const anT1=Math.abs(te-o.t1)<m(.06), anT2=Math.abs(te-o.t2)<m(.06); if(!anT1&&!anT2) continue;
        tuer={aussen:nf<w.n,links:anT2}; break; } if(tuer) break; }
    const art=tuer?"tuer":(glas>=1||o.glasInnen)?"fenster":"durch"; return {w,s:c-w.t1,b:b*mpp,art,...(tuer||{})}; });
  return {waende:L.map(w=>({p1:w.p1,p2:w.p2,d:+(w.d*mpp).toFixed(3),w})),oeff}; }

if(typeof module!=="undefined") module.exports={ipVekWaende,ipVekBau};
