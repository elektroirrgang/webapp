/* ===== Zeichen-Engine für Prinzipskizzen (Max 11.12.2026: „eine kleine Engine, die die Schaubilder selber zeichnen kann“) =====
   Elio zeichnet nie selbst Pixel, er beschreibt nur, WAS auf das Bild soll (JSON) – gezeichnet wird immer hier: gleiche Symbole,
   gleiche Aderfarben, gleiche Abstände. Im Artikeltext steht die Skizze als eine Zeile:  [[skizze {"titel":"…",…}]]
   Raster: 1 Einheit = SKZ_U px (Breite meist 20–28 Einheiten). Farben über CSS-Variablen (.skz in felder.css), damit Hell/Dunkel
   ohne neu Zeichnen stimmen; L/N/PE kommen aus denselben Variablen wie die übrigen Normen-Schaubilder (.nrg).
   Teile: messgeraet, kasten, staberder, erdungsanlage, haus, lampe, motor, steckdose, erde, punkt, zange
   Dazu: leitungen (von/nach „id“, „id.klemme“ oder [x,y], sonst punkte), strom (Pfeil), masse (Maßlinie), marken (①②), texte. */
const SKZ_U=20;
const SKZ_FARBE={"grün-gelb":"gg",gnge:"gg",pe:"pe",n:"n",l:"l1",l1:"l1",l2:"l2",l3:"l3",blau:"#2F74D0",braun:"#7A4A24",schwarz:"#1C1C1E",grau:"#9B9EA4",
  rot:"#E11D2F",orange:"#F08A24",mess:"mess",messleitung:"mess",gelb:"#E8B90F",violett:"#7C4DCC",grün:"#2F8A2F",weiß:"#C9CDD3"};
const SKZ_LEITER={pe:["var(--g-pe)","16 5 .01 5"],n:["var(--g-n)","13 5 3 5"],l1:["var(--g-l)",""],l2:["var(--g-l2)",""],l3:["var(--g-l3)",""]};
let SKZ_NR=0;
const skzE=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
/* „R_LO“, „Z_S“, „U_0“ → Index tiefgestellt (SVG bzw. HTML) */
const skzTief=s=>skzE(s).replace(/([A-Za-zΩ])_([A-Za-z0-9Δ]{1,4})/g,'$1<tspan class="skz-sub" dy="3">$2</tspan><tspan dy="-3">\u200a</tspan>');
const skzTiefH=s=>skzE(s).replace(/([A-Za-zΩ])_([A-Za-z0-9Δ]{1,4})/g,"$1<sub>$2</sub>");
/* Farbe für Beschriftungen (Leiter-Variablen bzw. feste Farbe) */
const skzTon=f=>{ const k=SKZ_FARBE[String(f||"").toLowerCase()]||f; if(!k) return ""; if(k==="gg") return "var(--g-pe)"; if(SKZ_LEITER[k]) return SKZ_LEITER[k][0]; return /^#[0-9a-f]{3,8}$/i.test(k)?k:""; };
/* Eine Skizze als <figure> – stil „bild“ (Flächen, Standard) oder „tech“ (Linien) */
function skizze(spec,o={}){ try{ return skizzeSVG(spec,o); }catch(e){ return `<figure class="hbx nrg skz skz-fehler"><figcaption>Skizze konnte nicht gezeichnet werden.</figcaption></figure>`; } }
function skizzeSVG(spec,o={}){ const s=spec&&typeof spec==="object"?spec:{}, U=SKZ_U, S=(o.stil||s.stil)==="tech", nr="skz"+(++SKZ_NR);
  const n=(v,d)=>{ v=+v; return isFinite(v)?v:d; }, px=v=>n(v,0)*U;
  const W=Math.min(Math.max(px(s.breite||24),200),760), H=Math.min(Math.max(px(s.hoehe||12),120),600);
  const o2=[]; let defs="";
  const txt=(x,y,t,k="",st="")=>`<text x="${x}" y="${y}" class="skz-t${k?" "+k:""}"${st?` style="${st}"`:""}>${skzTief(t)}</text>`;
  const BOX=[], frei=(x,y,w)=>x>=2&&x+w<=W-2&&!BOX.some(b=>x<b[0]+b[2]+4&&x+w+4>b[0]&&Math.abs(y-b[1])<24);
  const pill=(x,y,t,f,links)=>{ const w=String(t).length*6.7+18; if(links) x+=w/2; BOX.push([x-w/2,y,w]); const c=skzTon(f);
    if(S) return txt(x,y,t,"skz-pt",c?`fill:${c}`:"");
    return `<g class="skz-pill${c?"":" oh"}"${c?` style="--c:${c}"`:""}><rect x="${x-w/2}" y="${y-11}" width="${w}" height="22" rx="11"/>${txt(x,y,t)}</g>`; };
  const P={}, SCH={}, KA=[], setz=(id,a)=>{ if(id) P[id]=a; };
  /* Boden */
  const by=s.boden!=null?px(s.boden):null;
  if(by!=null){
    if(S){ defs+=`<clipPath id="${nr}b"><rect x="0" y="${by}" width="${W}" height="14"/></clipPath>`;
      o2.push(`<line x1="0" y1="${by}" x2="${W}" y2="${by}" class="skz-lin"/>`); let h=""; for(let x=-20;x<W;x+=9) h+=`M${x} ${by+14}L${x+14} ${by}`; o2.push(`<path d="${h}" class="skz-schraff" clip-path="url(#${nr}b)"/>`); }
    else { o2.push(`<rect x="0" y="${by}" width="${W}" height="${H-by}" class="skz-bo1"/><rect x="0" y="${by+U*1.6}" width="${W}" height="${Math.max(0,H-by-U*1.6)}" class="skz-bo2"/>`);
      let k=""; for(let i=0;i<46;i++){ const sx=(i*137)%W, sy=by+8+((i*53)%Math.max(16,(H-by-14))); k+=`<circle cx="${sx}" cy="${sy}" r="${1+(i%3)*.7}"/>`; } o2.push(`<g class="skz-korn">${k}</g>`);
      o2.push(`<rect x="0" y="${by-2}" width="${W}" height="4" rx="2" class="skz-gras"/>`); }
    if(s.bodenText) o2.push(txt(W-8,by-10,s.bodenText,"skz-k skz-re")); }
  /* Teile */
  (Array.isArray(s.teile)?s.teile:[]).slice(0,40).forEach(t=>{ if(!t||typeof t!=="object") return; const x=px(t.x), y=px(t.y), id=t.id?String(t.id):"";
    const kl=(L,y0,oben)=>(Array.isArray(L)?L:[]).slice(0,8).forEach((k,i,A)=>{ const w=px(t.b||5), kx=x+w*(i+1)/(A.length+1);
      setz(id+"."+k,[kx,y0]); const f=Array.isArray(t.farben)?skzTon(t.farben[i]):"", ky=oben?y0+9:y0-9;
      o2.push(S?`<circle cx="${kx}" cy="${ky}" r="4.5" class="skz-kl"/>`:`<circle cx="${kx}" cy="${ky}" r="6" class="skz-klf"${f?` style="fill:${f}"`:""}/><circle cx="${kx}" cy="${ky}" r="2.2" class="skz-kln"/>`);
      o2.push(txt(kx,oben?ky+13:ky-13,k,S?"skz-b":"skz-b skz-hell")); });
    switch(t.typ){
      case "messgeraet": { const w=px(t.b||6), h=px(t.h||3.4);
        o2.push(S?`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" class="skz-rahmen"/><rect x="${x+10}" y="${y+9}" width="${w-20}" height="${h*.34}" rx="3" class="skz-rahmen"/>`
          :`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" class="skz-geraet"/><rect x="${x+10}" y="${y+9}" width="${w-20}" height="${h*.36}" rx="6" class="skz-anz"/>`);
        o2.push(txt(x+w/2,y+9+h*.17,t.anzeige||"Ω","skz-anzt"));
        kl(t.klemmen,y+h,false); if(t.text) o2.push(txt(x+w/2,y-10,t.text,"skz-gross"));
        setz(id,[x+w/2,y+h]); setz(id+".oben",[x+w/2,y]); setz(id+".links",[x,y+h/2]); setz(id+".rechts",[x+w,y+h/2]); break; }
      case "kasten": { const w=px(t.b||5), h=px(t.h||2.4), ra=t.rahmen==="strich"?" skz-strich":t.rahmen==="pe"?" skz-geh":"";
        const innen=KA.some(k=>x>=k[0]&&y>=k[1]&&x+w<=k[0]+k[2]&&y+h<=k[1]+k[3]); if(!ra&&t.farbe!=="pe") KA.push([x,y,w,h]); /* Kasten im Kasten: hellere Fläche */
        o2.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${S?4:10}" class="${t.farbe==="pe"?"skz-pef":S||ra?"skz-rahmen"+ra:innen?"skz-kasten skz-innen":"skz-kasten"}"/>`);
        const lage=t.textLage||(t.rahmen==="pe"?"rechts":"mitte");
        if(t.text&&lage==="oben") o2.push(txt(x+w/2,y+14,t.text,"skz-k"));
        else if(t.text&&lage==="rechts") o2.push(txt(x+w-8,y+14,t.text,"skz-k skz-re skz-pet"));
        else if(t.text) o2.push(txt(x+w/2,y+h/2-(t.unter?7:0),t.text,"skz-b2"));
        if(t.unter) o2.push(txt(x+w/2,lage==="mitte"?y+h/2+9:y+30,t.unter,lage==="rechts"?"skz-k skz-re skz-pet":"skz-k"));
        kl(t.klemmen,y+h,false); kl(t.klemmenOben,y,true);
        setz(id,[x+w/2,y+h]); setz(id+".unten",[x+w/2,y+h]); setz(id+".oben",[x+w/2,y]); setz(id+".links",[x,y+h/2]); setz(id+".rechts",[x+w,y+h/2]); break; }
      case "staberder": { const tief=px(t.tiefe||2), d=S?3:6;
        o2.push(S?`<line x1="${x}" y1="${y-5}" x2="${x}" y2="${y+tief}" class="skz-lin skz-dick"/><path d="M${x-4} ${y+tief}L${x} ${y+tief+8}L${x+4} ${y+tief}" class="skz-voll"/>`
          :`<rect x="${x-d/2}" y="${y-6}" width="${d}" height="${tief+6}" rx="${d/2}" class="skz-stab"/><path d="M${x-d/2} ${y+tief-1}L${x} ${y+tief+10}L${x+d/2} ${y+tief-1}Z" class="skz-stab"/><rect x="${x-d/2-2}" y="${y-9}" width="${d+4}" height="5" rx="2" class="skz-stabk"/>`);
        setz(id,[x,y-6]); if(t.text){ const w=String(t.text).length*6.7+18, ly=y+tief*.55; /* rechts, sonst links, sonst unter die Spitze */
          if(frei(x+9,ly,w)) o2.push(pill(x+9,ly,t.text,t.farbe,1)); else if(frei(x-9-w,ly,w)) o2.push(pill(x-9-w,ly,t.text,t.farbe,1)); else o2.push(pill(x,y+tief+24,t.text,t.farbe)); } break; }
      case "erdungsanlage": { const w=px(t.b||3);
        o2.push(S?`<line x1="${x-w/2}" y1="${y+U*.9}" x2="${x+w/2}" y2="${y+U*.9}" class="skz-lin skz-dick"/><line x1="${x}" y1="${y-5}" x2="${x}" y2="${y+U*.9}" class="skz-lin skz-dick"/>`
          :`<rect x="${x-w/2}" y="${y+U*.75}" width="${w}" height="6" rx="3" class="skz-stab"/><rect x="${x-2.5}" y="${y-6}" width="5" height="${U*.75+9}" rx="2.5" class="skz-stab"/>`);
        setz(id,[x,y-6]); if(t.text) o2.push(pill(x+w/2+8,y+U*.85,t.text,t.farbe||"grün",1)); break; }
      case "haus": { const w=px(t.b||4), h=px(t.h||3.2), d=U*1.2;
        o2.push(S?`<path d="M${x} ${y}V${y-h}L${x+w/2} ${y-h-d}L${x+w} ${y-h}V${y}" class="skz-lin"/>`
          :`<path d="M${x} ${y}V${y-h}L${x+w/2} ${y-h-d}L${x+w} ${y-h}V${y}Z" class="skz-kasten"/><path d="M${x-5} ${y-h+1}L${x+w/2} ${y-h-d-4}L${x+w+5} ${y-h+1}" class="skz-dach"/>`);
        if(t.text) o2.push(txt(x+w/2,y-h/2,t.text,"skz-k")); setz(id,[x+w/2,y]); setz(id+".oben",[x+w/2,y-h]); setz(id+".links",[x,y-h/2]); setz(id+".rechts",[x+w,y-h/2]); break; }
      case "lampe": case "motor": case "steckdose": { const r=U*.9;
        o2.push(`<circle cx="${x}" cy="${y}" r="${r}" class="${S?"skz-rahmen":"skz-kasten skz-rand"}"/>`);
        if(t.typ==="lampe") o2.push(`<path d="M${x-r*.7} ${y-r*.7}L${x+r*.7} ${y+r*.7}M${x+r*.7} ${y-r*.7}L${x-r*.7} ${y+r*.7}" class="skz-lin"/>`);
        if(t.typ==="motor") o2.push(txt(x,y,"M","skz-b2"));
        if(t.typ==="steckdose") o2.push(`<circle cx="${x-r*.38}" cy="${y}" r="2.6" class="skz-voll"/><circle cx="${x+r*.38}" cy="${y}" r="2.6" class="skz-voll"/>`);
        if(t.text) o2.push(txt(x,y+r+12,t.text,"skz-k")); setz(id,[x,y-r]); setz(id+".oben",[x,y-r]); setz(id+".unten",[x,y+r]); setz(id+".links",[x-r,y]); setz(id+".rechts",[x+r,y]); break; }
      case "erde": { o2.push(`<path d="M${x} ${y}V${y+10}M${x-10} ${y+10}H${x+10}M${x-6} ${y+14}H${x+6}M${x-2.5} ${y+18}H${x+2.5}" class="skz-lin"/>`);
        if(t.text) o2.push(txt(x,y+30,t.text,"skz-k")); setz(id,[x,y]); break; }
      /* Leiter der Anlage als waagerechte Linie mit Namen links – Anschluss mit "id@x" */
      case "schiene": { const k=String(t.leiter||"l1").toLowerCase(), L=SKZ_LEITER[k]||SKZ_LEITER.l1, x2=px(t.bis!=null?t.bis:t.x+10);
        o2.push(`<path d="M${x} ${y}H${x2}" class="skz-ltg" style="stroke:${L[0]};stroke-width:${S?2.6:3.6}${L[1]?";stroke-dasharray:"+L[1]:""}"/>`);
        o2.push(txt(x+4+(t.textX!=null?px(t.textX):0),t.beschriftung==="unten"?y+13:y-11,t.text||k.toUpperCase().replace(/^L1$/,"L"),"skz-b skz-li",`fill:${k==="l1"||k==="l2"||k==="l3"?"var(--s-fg)":L[0]}`)); SCH[id]=y; setz(id,[x,y]); setz(id+".ende",[x2,y]); break; }
      case "trafo": { const r=U*.75; o2.push(`<circle cx="${x}" cy="${y-r*.55}" r="${r}" class="skz-rahmen"/><circle cx="${x}" cy="${y+r*.55}" r="${r}" class="skz-rahmen" style="fill:none"/>`);
        if(t.text) o2.push(txt(x,y-r*1.55-10,t.text,"skz-k")); setz(id,[x,y+r*1.55]); setz(id+".unten",[x,y+r*1.55]); setz(id+".rechts",[x+r,y]); setz(id+".oben",[x,y-r*1.55]); break; }
      case "kreuz": { const r=7; o2.push(`<path d="M${x-r} ${y-r}L${x+r} ${y+r}M${x+r} ${y-r}L${x-r} ${y+r}" class="skz-kreuz"/>`); if(t.text) o2.push(txt(x,y-r-10,t.text,"skz-k skz-a")); setz(id,[x,y]); break; }
      case "punkt": { o2.push(`<circle cx="${x}" cy="${y}" r="3.5" class="skz-voll"/>`); if(t.text) o2.push(txt(x+8,y-9,t.text,"skz-k skz-li")); setz(id,[x,y]); break; }
      case "zange": { const ry=px(t.h||1.6)/2; o2.push(`<ellipse cx="${x}" cy="${y}" rx="${Math.max(U*.55,ry*.45)}" ry="${ry}" class="skz-zange"/>`); if(t.text) o2.push(txt(x,y-ry-12,t.text,"skz-b2")); setz(id,[x,y-ry]); break; }
    } });
  /* Leitungen */
  const pkt=v=>{ if(Array.isArray(v)) return [px(v[0]),px(v[1])]; const z=String(v||""), m=z.match(/^(.+)@(-?[\d.]+)$/); return m&&SCH[m[1]]!=null?[px(m[2]),SCH[m[1]]]:P[z]; };
  (Array.isArray(s.leitungen)?s.leitungen:[]).slice(0,30).forEach(l=>{ if(!l) return; let d="", mitte=null;
    if(Array.isArray(l.punkte)&&l.punkte.length>1){ const Q=l.punkte.map(pkt).filter(Boolean); if(Q.length<2) return; d="M"+Q.map(q=>q.join(" ")).join("L"); const i=Math.floor((Q.length-1)/2); mitte=[(Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2]; }
    else { const a=pkt(l.von), b=pkt(l.nach); if(!a||!b) return; const bahn=l.bahn!=null?px(l.bahn):(a[1]+b[1])/2;
      if(l.kurve){ const dy=(b[1]-a[1])*.6; d=`M${a[0]} ${a[1]}C${a[0]} ${a[1]+dy} ${b[0]} ${b[1]-dy} ${b[0]} ${b[1]}`; mitte=[(a[0]+b[0])/2,(a[1]+b[1])/2]; }
      else { d=a[0]===b[0]||a[1]===b[1]?`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`:`M${a[0]} ${a[1]}V${bahn}H${b[0]}V${b[1]}`; mitte=[(a[0]+b[0])/2,a[0]===b[0]?(a[1]+b[1])/2:bahn]; } }
    const k=SKZ_FARBE[String(l.farbe||"").toLowerCase()]||l.farbe||"", sw=S?2.2:(l.dick?6:4.5);
    if(k==="mess") o2.push(`<path d="${d}" class="skz-ltg skz-mess"/>`);
    else if(k==="gg") o2.push(`<path d="${d}" class="skz-ltg" style="stroke:#3D9A3D;stroke-width:${sw}"/><path d="${d}" class="skz-ltg" style="stroke:#E8C51A;stroke-width:${sw};stroke-dasharray:9 9;stroke-linecap:butt"/>`);
    else if(SKZ_LEITER[k]) o2.push(`<path d="${d}" class="skz-ltg" style="stroke:${SKZ_LEITER[k][0]};stroke-width:${S?2.6:3.6}${SKZ_LEITER[k][1]?";stroke-dasharray:"+SKZ_LEITER[k][1]:""}"/>`);
    else o2.push(`<path d="${d}" class="skz-ltg" style="stroke:${/^#[0-9a-f]{3,8}$/i.test(k)?k:"var(--s-fg)"};stroke-width:${sw}"/>`);
    if(l.text&&mitte) o2.push(pill(mitte[0],mitte[1]-14,l.text,S||k==="mess"?"":(k==="gg"?"grün":l.farbe))); });
  /* Stromfluss (rot gestrichelt mit Pfeil) */
  if((s.strom||[]).length) defs+=`<marker id="${nr}s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="${S?7:5}" markerHeight="${S?7:5}" orient="auto"><path d="M0 0L10 5L0 10z" class="skz-af"/></marker>`;
  (Array.isArray(s.strom)?s.strom:[]).slice(0,10).forEach(st=>{ if(!st) return; let Q;
    if(Array.isArray(st.punkte)) Q=st.punkte.map(pkt).filter(Boolean); else Q=[[px(st.von),px(st.y)],[px(st.nach),px(st.y)]]; if(Q.length<2) return;
    o2.push(`<path d="M${Q.map(q=>q.join(" ")).join("L")}" class="skz-strom${S?" tech":""}" marker-end="url(#${nr}s)"/>`);
    if(st.text){ const a=Q[0], b=Q[Q.length-1]; o2.push(txt((a[0]+b[0])/2,(a[1]+b[1])/2+13,st.text,"skz-k skz-a")); } });
  /* Maßlinien */
  if((s.masse||[]).length) defs+=`<marker id="${nr}m" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1L9 5L0 9" class="skz-mp"/></marker>`;
  (Array.isArray(s.masse)?s.masse:[]).slice(0,10).forEach(m=>{ if(!m) return; const y=px(m.y), x1=px(m.von), x2=px(m.nach);
    o2.push(`<g class="skz-mass"><path d="M${x1} ${y-7}V${y+7}M${x2} ${y-7}V${y+7}"/><line x1="${x1+1}" y1="${y}" x2="${x2-1}" y2="${y}" marker-start="url(#${nr}m)" marker-end="url(#${nr}m)"/>`
      +(m.text?(()=>{ const w=String(m.text).length*6.5+16; return `<rect x="${(x1+x2)/2-w/2}" y="${y-10}" width="${w}" height="20" rx="${S?3:10}"/>`+txt((x1+x2)/2,y,m.text,"skz-mt"); })():"")+`</g>`); });
  /* Nummern-Marken ①② und freie Texte */
  (Array.isArray(s.marken)?s.marken:[]).slice(0,12).forEach(m=>{ if(m) o2.push(`<g class="skz-marke"><circle cx="${px(m.x)}" cy="${px(m.y)}" r="9"/>${txt(px(m.x),px(m.y),m.n!=null?m.n:"")}</g>`); });
  (Array.isArray(s.texte)?s.texte:[]).slice(0,16).forEach(t=>{ if(t&&t.text) o2.push(txt(px(t.x),px(t.y),t.text,`${t.grau?"skz-k":"skz-b2"}${t.anc==="start"?" skz-li":t.anc==="end"?" skz-re":""}`)); });
  const titel=String(s.titel||"Prinzipskizze"), unter=s.unterschrift!=null?String(s.unterschrift):titel;
  return `<figure class="hbx nrg skz${S?" tech":""}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${skzE(titel)}"><defs>${defs}</defs>${o2.join("")}</svg>${unter&&!o.ohneText?`<figcaption>${skzTiefH(unter)}</figcaption>`:""}</figure>`; }
/* Eine Zeile „[[skizze {…}]]“ lesen (null, wenn es keine ist) */
function skizzeZeile(z){ const m=String(z||"").trim().match(/^\[\[skizze\s+(\{.*\})\s*\]\]$/); if(!m) return null; try{ return JSON.parse(m[1]); }catch(e){ return {}; } }
const skizzeText=spec=>"[[skizze "+JSON.stringify(spec)+"]]";
