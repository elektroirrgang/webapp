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
/* Farbnamen für Formen, Kurven, Texte (Hell/Dunkel über Variablen) */
const SKZ_PAL={rot:"var(--g-a)",grün:"var(--g-pe)",pe:"var(--g-pe)",blau:"var(--g-n)",n:"var(--g-n)",braun:"var(--g-l)",l1:"var(--g-l)",l:"var(--g-l)",schwarz:"var(--g-l2)",l2:"var(--g-l2)",
  grau:"var(--g-l3)",l3:"var(--g-l3)",text:"var(--s-fg)",hell:"var(--s-sub)",fläche:"var(--s-kasten)",innen:"var(--surface)",weiß:"var(--surface)",gelb:"#F5B400",orange:"#F08A24",violett:"#7C4DCC",dunkel:"var(--s-geraet)",rotfläche:"var(--s-rotf)",grünfläche:"var(--s-gruenf)",keine:"none"};
const skzPal=(f,std)=>{ if(f==null||f==="") return std; const k=String(f).toLowerCase(); return SKZ_PAL[k]||(/^#[0-9a-f]{3,8}$/i.test(k)?k:std); };
const SKZ_STRICH={strich:"6 4",punkt:"1.5 5",pe:"16 5 .01 5",n:"13 5 3 5",fein:"3 3"};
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
  /* Freie Formen (hinter den Teilen): rechteck, kreis, linie (punkte, glatt, pfeil), bogen */
  const pfeilM=(f)=>{ const id=nr+"p"+(++SKZ_NR); defs+=`<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:${f}"/></marker>`; return id; };
  const glatt=Q=>{ if(Q.length<3) return "M"+Q.map(q=>q.join(" ")).join("L"); let d=`M${Q[0][0]} ${Q[0][1]}`; for(let i=0;i<Q.length-1;i++){ const a=Q[i-1]||Q[i], b=Q[i], c=Q[i+1], e=Q[i+2]||c;
      d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`; } return d; };
  const linie=(Q,f,o={})=>{ const c=skzPal(f,"var(--s-fg)"), m=o.pfeil?pfeilM(c):"", da=SKZ_STRICH[o.strich]||"";
    return `<path d="${o.glatt?glatt(Q):"M"+Q.map(q=>q.join(" ")).join("L")}" style="fill:none;stroke:${c};stroke-width:${o.dick?3.4:o.fein?1.4:2.4};${da?"stroke-dasharray:"+da+";":""}stroke-linecap:round;stroke-linejoin:round"${m&&(o.pfeil==="ende"||o.pfeil===true||o.pfeil==="beide")?` marker-end="url(#${m})"`:""}${m&&(o.pfeil==="anfang"||o.pfeil==="beide")?` marker-start="url(#${m})"`:""}/>`; };
  const form=f=>{ if(!f||typeof f!=="object") return; const x=px(f.x), y=px(f.y);
    switch(f.typ){
      case "rechteck": { const w=px(f.b||2), h=px(f.h||1), fu=skzPal(f.fuell,f.rand?"none":"var(--s-kasten)"), ra=f.rand?skzPal(f.rand,"var(--s-fg)"):"";
        o2.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${f.rund!=null?px(f.rund):8}" style="fill:${fu};${ra?`stroke:${ra};stroke-width:${f.dick?2.6:1.6};`:""}${f.strich?"stroke-dasharray:5 4;":""}"/>`);
        if(f.text) o2.push(txt(x+w/2,y+h/2-(f.unter?7:0),f.text,f.fett===false?"":"skz-b2",f.textFarbe?`fill:${skzPal(f.textFarbe)}`:"")); if(f.unter) o2.push(txt(x+w/2,y+h/2+9,f.unter,"skz-k")); break; }
      case "kreis": { const r=px(f.r||.6), fu=skzPal(f.fuell,f.rand?"none":"var(--s-kasten)"), ra=f.rand?skzPal(f.rand,"var(--s-fg)"):"";
        o2.push(`<circle cx="${x}" cy="${y}" r="${r}" style="fill:${fu};${ra?`stroke:${ra};stroke-width:${f.dick?3:1.8};`:""}${f.strich?"stroke-dasharray:5 4;":""}"/>`); if(f.text) o2.push(txt(x,y,f.text,"skz-b2",f.textFarbe?`fill:${skzPal(f.textFarbe)}`:"")); break; }
      case "linie": { const Q=(Array.isArray(f.punkte)?f.punkte:[[f.x,f.y],[f.x2,f.y2]]).filter(q=>Array.isArray(q)).map(q=>[px(q[0]),px(q[1])]); if(Q.length>1) o2.push(linie(Q,f.farbe,f));
        if(f.text&&Q.length>1){ const a=Q[0],b=Q[Q.length-1]; o2.push(txt((a[0]+b[0])/2,(a[1]+b[1])/2-11,f.text,"skz-k",f.farbe?`fill:${skzPal(f.farbe)}`:"")); } break; }
      case "bogen": { const r=px(f.r||1), a1=(+f.von||0)*Math.PI/180, a2=(+f.bis||90)*Math.PI/180, P1=[x+r*Math.sin(a1),y-r*Math.cos(a1)], P2=[x+r*Math.sin(a2),y-r*Math.cos(a2)], c=skzPal(f.farbe,"var(--s-fg)"), m=f.pfeil?pfeilM(c):"";
        o2.push(`<path d="M${P1[0]} ${P1[1]}A${r} ${r} 0 ${Math.abs(a2-a1)>Math.PI?1:0} ${a2>a1?1:0} ${P2[0]} ${P2[1]}" style="fill:none;stroke:${c};stroke-width:2.2"${m?` marker-end="url(#${m})"`:""}/>`); break; }
    } };
  (Array.isArray(s.formen)?s.formen:[]).slice(0,60).filter(f=>f&&!f.oben).forEach(form);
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
      /* Schaltzeichen – dreh: 90 = waagerecht */
      case "kondensator": case "widerstand": case "schalter": case "sicherung": { const g=t.typ, q=+t.dreh===90, k=(a,b)=>q?[x+b,y+a]:[x+a,y+b]; let d="";
        if(g==="kondensator"){ d=`M${k(-14,0)}L${k(-14,-4)}`.replace(/,/g," "); o2.push(`<path d="M${k(0,-14)}L${k(0,-4)}M${k(-12,-4)}L${k(12,-4)}M${k(-12,4)}L${k(12,4)}M${k(0,4)}L${k(0,14)}" class="skz-lin skz-dick"/>`.replace(/(\d),(-?\d)/g,"$1 $2")); }
        if(g==="widerstand"){ o2.push(q?`<rect x="${x-14}" y="${y-6}" width="28" height="12" rx="2" class="skz-rahmen"/><path d="M${x-22} ${y}H${x-14}M${x+14} ${y}H${x+22}" class="skz-lin"/>`:`<rect x="${x-6}" y="${y-14}" width="12" height="28" rx="2" class="skz-rahmen"/><path d="M${x} ${y-22}V${y-14}M${x} ${y+14}V${y+22}" class="skz-lin"/>`); }
        if(g==="sicherung"){ o2.push(q?`<rect x="${x-14}" y="${y-6}" width="28" height="12" rx="2" class="skz-rahmen"/><path d="M${x-22} ${y}H${x+22}" class="skz-lin"/>`:`<rect x="${x-6}" y="${y-14}" width="12" height="28" rx="2" class="skz-rahmen"/><path d="M${x} ${y-22}V${y+22}" class="skz-lin"/>`); }
        if(g==="schalter"){ o2.push(q?`<path d="M${x-22} ${y}H${x-10}L${x+10} ${y-10}M${x+12} ${y}H${x+22}" class="skz-lin skz-dick"/>`:`<path d="M${x} ${y-22}V${y-10}L${x-10} ${y+10}M${x} ${y+12}V${y+22}" class="skz-lin skz-dick"/>`); }
        if(t.text) o2.push(q?txt(x,y-18,t.text,"skz-k"):txt(x+16,y,t.text,"skz-k skz-li"));
        setz(id,q?[x-22,y]:[x,y-22]); setz(id+".oben",[x,y-22]); setz(id+".unten",[x,y+22]); setz(id+".links",[x-22,y]); setz(id+".rechts",[x+22,y]); break; }
      case "warnung": { const r=U*.7*(+t.gr||1); o2.push(`<path d="M${x} ${y-r}L${x+r*1.1} ${y+r*.8}L${x-r*1.1} ${y+r*.8}Z" style="fill:#F5B400;stroke:#7A5600;stroke-width:1;stroke-linejoin:round"/>${txt(x,y+r*.25,"!","skz-b2","fill:#1F1F22")}`); if(t.text) o2.push(txt(x,y+r+12,t.text,"skz-k")); break; }
      case "blitz": { const r=U*.8*(+t.gr||1); o2.push(`<path d="M${x+r*.25} ${y-r}L${x-r*.45} ${y+r*.1}H${x+r*.05}L${x-r*.25} ${y+r}L${x+r*.5} ${y-r*.15}H${x}Z" style="fill:#F5B400;stroke:#7A5600;stroke-width:1;stroke-linejoin:round"/>`); break; }
      case "sk1": case "sk2": case "sk3": { const r=U*.9*(+t.gr||1);
        if(t.typ==="sk1") o2.push(`<circle cx="${x}" cy="${y}" r="${r}" class="skz-lin skz-dick"/><path d="M${x} ${y-r*.6}V${y+r*.05}M${x-r*.5} ${y+r*.05}H${x+r*.5}M${x-r*.32} ${y+r*.28}H${x+r*.32}M${x-r*.14} ${y+r*.5}H${x+r*.14}" class="skz-lin skz-dick"/>`);
        if(t.typ==="sk2") o2.push(`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" class="skz-lin skz-dick"/><rect x="${x-r*.55}" y="${y-r*.55}" width="${1.1*r}" height="${1.1*r}" class="skz-lin skz-dick"/>`);
        if(t.typ==="sk3") o2.push(`<path d="M${x} ${y-r*1.15}L${x+r*1.15} ${y}L${x} ${y+r*1.15}L${x-r*1.15} ${y}Z" class="skz-lin skz-dick"/>${txt(x,y,"III","skz-b2")}`);
        if(t.text) o2.push(txt(x,y+r*1.2+14,t.text,"skz-k")); break; }
      /* Diagramm mit Achsen: Kurven als Punkte (Datenwerte), Sinus oder Abklingen; Hilfslinien waagerecht/senkrecht */
      case "diagramm": { const w=px(t.b||10), h=px(t.h||6), xv=+t.xVon||0, xb=t.xBis!=null?+t.xBis:10, yv=+t.yVon||0, yb=t.yBis!=null?+t.yBis:10;
        const X=v=>x+(v-xv)/(xb-xv||1)*w, Y=v=>y+h-(v-yv)/(yb-yv||1)*h; let a="";
        a+=`<path d="M${x} ${y}V${y+h}H${x+w}" class="skz-lin" style="stroke-width:1.6"/>`;
        const tick=(von,bis,sch,f)=>{ const L=[]; if(+sch>0) for(let v=von;v<=bis+1e-9&&L.length<40;v+=+sch) L.push(Math.round(v*1000)/1000); return L.map(f).join(""); };
        a+=tick(xv,xb,t.xSchritt,v=>`<path d="M${X(v)} ${y+h}v4" class="skz-lin" style="stroke-width:1.2"/>`+txt(X(v),y+h+13,String(v).replace(".",","),"skz-k"));
        a+=tick(yv,yb,t.ySchritt,v=>`<path d="M${x} ${Y(v)}h-4" class="skz-lin" style="stroke-width:1.2"/>`+txt(x-7,Y(v),String(v).replace(".",","),"skz-k skz-re"));
        if(t.xText) a+=txt(x+w,y+h+29,t.xText,"skz-k skz-re"); if(t.yText) a+=txt(x,y-12,t.yText,"skz-k");
        (Array.isArray(t.hlinien)?t.hlinien:[]).forEach(l=>{ const c=skzPal(l.farbe,"var(--s-sub)"); a+=linie([[x,Y(+l.wert)],[x+w,Y(+l.wert)]],l.farbe||"hell",{strich:l.strich||"strich",fein:!l.farbe}); if(l.text) a+=txt(x+w-4,Y(+l.wert)-10,l.text,"skz-k skz-re",`fill:${c}`); });
        (Array.isArray(t.vlinien)?t.vlinien:[]).forEach(l=>{ a+=linie([[X(+l.wert),y],[X(+l.wert),y+h]],l.farbe||"hell",{strich:l.strich||"strich",fein:!l.farbe}); if(l.text) a+=txt(X(+l.wert)+4,y+10,l.text,"skz-k skz-li"); });
        (Array.isArray(t.kurven)?t.kurven:[]).slice(0,8).forEach(k=>{ if(!k) return; let Q=[];
          if(Array.isArray(k.punkte)) Q=k.punkte.filter(q=>Array.isArray(q)).map(q=>[+q[0],+q[1]]);
          else if(k.sinus){ const A=+k.sinus.amp||1, ph=(+k.sinus.phase||0)*Math.PI/180, T=+k.sinus.periode||(xb-xv), m=+k.sinus.mitte||0; for(let i=0;i<=72;i++){ const v=xv+(xb-xv)*i/72; Q.push([v,m+A*Math.sin(2*Math.PI*(v-xv)/T-ph)]); } }
          else if(k.abfall){ const a0=+k.abfall.start, e=+k.abfall.ende||0, ta=+k.abfall.tau||1; for(let i=0;i<=60;i++){ const v=xv+(xb-xv)*i/60; Q.push([v,e+(a0-e)*Math.exp(-(v-xv)/ta)]); } }
          if(k.stufen){ const R=[]; Q.forEach((q,i)=>{ if(i) R.push([q[0],Q[i-1][1]]); R.push(q); }); Q=R; }
          if(Q.length<2) return; a+=linie(Q.map(q=>[X(q[0]),Y(q[1])]),k.farbe||"rot",{glatt:!!(k.glatt||k.sinus||k.abfall),strich:k.strich,dick:k.dick});
          if(k.text&&Array.isArray(k.textPos)) a+=txt(X(+k.textPos[0]),Y(+k.textPos[1]),k.text,"skz-k skz-li",`fill:${skzPal(k.farbe,"var(--g-a)")};font-weight:700`);
          else if(k.text){ const q=Q[Math.min(Q.length-1,Math.max(0,k.textBei!=null?Math.round(+k.textBei*(Q.length-1)):Math.floor(Q.length*.55)))]; a+=txt(X(q[0])+6,Y(q[1])-12,k.text,"skz-k skz-li",`fill:${skzPal(k.farbe,"var(--g-a)")};font-weight:700`); }
          (Array.isArray(k.marken)?k.marken:[]).forEach(mk=>{ a+=`<circle cx="${X(+mk[0])}" cy="${Y(+mk[1])}" r="4" style="fill:${skzPal(k.farbe,"var(--g-a)")}"/>`; if(mk[2]) a+=txt(X(+mk[0])+(mk[3]==="links"?-8:8),Y(+mk[1])+(mk[3]==="unten"?14:-10),mk[2],"skz-k "+(mk[3]==="links"?"skz-re":"skz-li"),`fill:${skzPal(k.farbe,"var(--g-a)")};font-weight:700`); }); });
        o2.push(a); setz(id,[x,y]); break; }
      /* Balken waagerecht: Beschriftung links, Wert im Balken */
      case "balken": { const w=px(t.b||12), zh=px(t.zeile||1.25), lw=px(t.links||6), max=+t.max||Math.max(1,...(t.zeilen||[]).map(z=>+z.wert||0)); let a="";
        (Array.isArray(t.zeilen)?t.zeilen:[]).slice(0,12).forEach((z,i)=>{ const yy=y+i*zh, bw=Math.max(6,(w-lw)*(+z.wert||0)/max), c=skzPal(z.farbe,"var(--s-geraet)");
          a+=txt(x+lw-10,yy+zh*.4,z.text||"","skz-k skz-re")+`<rect x="${x+lw}" y="${yy+zh*.4-10}" width="${bw}" height="20" rx="6" style="fill:${c}"/>`;
          if(z.label) a+=txt(bw>70?x+lw+bw-8:x+lw+bw+8,yy+zh*.4,z.label,"skz-b2 "+(bw>70?"skz-re":"skz-li"),bw>70?"fill:#fff":""); });
        const n=(t.zeilen||[]).length; if(Array.isArray(t.achse)){ const A=t.achse; a+=`<path d="M${x+lw} ${y+n*zh}H${x+w}" class="skz-lin" style="stroke-width:1"/>`; A.forEach((l,i)=>{ const xx=x+lw+(w-lw)*i/(A.length-1||1); a+=`<path d="M${xx} ${y+n*zh}v4" class="skz-lin" style="stroke-width:1"/>`+txt(xx,y+n*zh+14,l,"skz-k"); }); }
        o2.push(a); break; }
      /* Schrittliste: Nummer im Kreis, Titel, Unterzeile; strich = gestrichelt (nur manchmal), spalten für zwei Reihen */
      case "schritte": { const w=px(t.b||8), h=px(t.h||1.6), ab=px(t.abstand!=null?t.abstand:.4), sp=Math.max(1,+t.spalten||1), L=(Array.isArray(t.punkte)?t.punkte:[]).slice(0,16), proSp=Math.ceil(L.length/sp), sw=px(t.spaltenAbstand!=null?t.spaltenAbstand:.6); let a="";
        L.forEach((p,i)=>{ const c=Math.floor(i/proSp), r=i%proSp, xx=x+c*(w+sw), yy=y+r*(h+ab), str=p&&p.strich;
          a+=`<rect x="${xx}" y="${yy}" width="${w}" height="${h}" rx="10" style="fill:${skzPal(t.fuell,"var(--s-kasten)")};${str?"stroke:var(--g-a);stroke-width:1.4;stroke-dasharray:5 4":""}"/>`;
          a+=`<circle cx="${xx+18}" cy="${yy+h/2}" r="10" style="fill:${str?"var(--s-sub)":"var(--s-fg)"}"/>`+txt(xx+18,yy+h/2,p&&p.n!=null?p.n:i+1,"skz-b","fill:var(--surface)");
          a+=txt(xx+36,yy+h/2-(p&&p.unter?7:0),(p&&p.titel)||"","skz-b2 skz-li"); if(p&&p.unter) a+=txt(xx+36,yy+h/2+9,p.unter,"skz-k skz-li"); });
        o2.push(a); break; }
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
  (Array.isArray(s.formen)?s.formen:[]).slice(0,60).filter(f=>f&&f.oben).forEach(form);
  /* Nummern-Marken ①② und freie Texte */
  (Array.isArray(s.marken)?s.marken:[]).slice(0,12).forEach(m=>{ if(m) o2.push(`<g class="skz-marke"><circle cx="${px(m.x)}" cy="${px(m.y)}" r="9"/>${txt(px(m.x),px(m.y),m.n!=null?m.n:"")}</g>`); });
  (Array.isArray(s.texte)?s.texte:[]).slice(0,30).forEach(t=>{ if(t&&t.text) o2.push(txt(px(t.x),px(t.y),t.text,`${t.grau?"skz-k":t.normal?"":"skz-b2"}${t.anc==="start"?" skz-li":t.anc==="end"?" skz-re":""}`,(t.farbe?`fill:${skzPal(t.farbe,"var(--s-fg)")};`:"")+(t.gr?`font-size:${Math.min(Math.max(+t.gr||12,9),22)}px;`:"")+(t.dreh?`transform:rotate(${+t.dreh}deg);transform-box:fill-box;transform-origin:center;`:""))); });
  const titel=String(s.titel||"Prinzipskizze"), unter=s.unterschrift!=null?String(s.unterschrift):titel;
  return `<figure class="hbx nrg skz${S?" tech":""}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${skzE(titel)}"><defs>${defs}</defs>${o2.join("")}</svg>${unter&&!o.ohneText?`<figcaption>${skzTiefH(unter)}</figcaption>`:""}</figure>`; }
/* Eine Zeile „[[skizze {…}]]“ lesen (null, wenn es keine ist) */
function skizzeZeile(z){ const m=String(z||"").trim().match(/^\[\[skizze\s+(\{.*\})\s*\]\]$/); if(!m) return null; try{ return JSON.parse(m[1]); }catch(e){ return {}; } }
const skizzeText=spec=>"[[skizze "+JSON.stringify(spec)+"]]";
