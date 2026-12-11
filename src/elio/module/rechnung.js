  /* ---- Rechenkarte im Chat (Max 11.12.2026: Variante A „Rechenkarte“ – Brüche, Wurzeln, Indizes wie U_B, I_B, η, cos φ sauber) ----
     Elio schreibt einen Block ```rechnung … ``` (Zeilen „schlüssel: wert“, kein JSON – keine Escape-Fehler). Formeln in einer kleinen
     LaTeX-Teilmenge (\frac, \sqrt, _ ^, griechische Buchstaben). Jede Zeile „rechne:“ wird hier exakt nachgerechnet (eigener Parser, kein eval),
     Ergebnisse können später per Namen weiterverwendet werden. Weicht Elios Zahl ab, zeigt die Karte den richtigen Wert und einen Hinweis.
       titel: Spannungsfall | Wechselstrom, Kupfer
       gegeben: l = 25 m; A = 2,5 mm²; I = 16 A
       schritt: Leitungswiderstand
       formel: R = \frac{2 \cdot l}{\kappa \cdot A}
       einsetzen: R = \frac{2 \cdot 25 m}{56 \cdot 2,5 mm^2}
       rechne: 2*25/(56*2.5)
       ergebnis: R = 0,357142857 Ω
       hinweis: …
       fazit: ok | ΔU ≈ 5,71 V | unter 3 % – passt          (ok | warn | nein) */
  const ELIO_GR={alpha:"α",beta:"β",gamma:"γ",delta:"δ",Delta:"Δ",epsilon:"ε",varepsilon:"ε",eta:"η",theta:"θ",vartheta:"ϑ",kappa:"κ",lambda:"λ",mu:"μ",nu:"ν",pi:"π",rho:"ρ",sigma:"σ",Sigma:"Σ",tau:"τ",
    phi:"φ",varphi:"φ",Phi:"Φ",omega:"ω",Omega:"Ω",psi:"ψ",cdot:"·",times:"×",approx:"≈",le:"≤",leq:"≤",ge:"≥",geq:"≥",neq:"≠",ne:"≠",pm:"±",to:"→",rightarrow:"→",Rightarrow:"⇒",infty:"∞",
    degree:"°",circ:"°",percent:"%","%":"%",cdots:"⋯",ldots:"…",div:"÷"};
  const ELIO_RK_FN=["sin","cos","tan","arcsin","arccos","arctan","ln","log","lg","exp","min","max"];
  /* Formel → HTML. Robust gegen fehlende Klammern (beim Schreiben ist die letzte Zeile oft noch halb). */
  function elioFormel(src){ const s=String(src||""); let i=0;
    const gruppe=()=>{ /* {…} oder ein einzelnes Zeichen/Befehl */ while(s[i]===" ") i++; if(s[i]==="{"){ i++; return folge("}"); } if(s[i]==="\\") return befehl(); const c=s[i++]||""; return esc0(c); };
    const roh=()=>{ /* Inhalt von {…} als Text (für \text) */ while(s[i]===" ") i++; if(s[i]!=="{") return ""; i++; let t="", d=1; while(i<s.length){ const c=s[i++]; if(c==="{") d++; else if(c==="}"&&--d===0) break; t+=c; } return t; };
    const stretch=(z,inner)=>`<span class="rk-hoch">${z==="("?ELIO_KL_A:z==="["?ELIO_KL_EA:ELIO_KL_A}<span class="rk-hi">${inner}</span>${z==="("?ELIO_KL_Z:z==="["?ELIO_KL_EZ:ELIO_KL_Z}</span>`;
    function befehl(){ i++; let n=""; while(i<s.length&&/[A-Za-z]/.test(s[i])) n+=s[i++]; if(!n){ const c=s[i++]||""; return c===","?" ":c===";"?" ":c===" "?" ":esc0(c); }
      if(n==="frac"||n==="dfrac"||n==="tfrac"){ const a=gruppe(), b=gruppe(); return `<span class="rk-br"><span>${a}</span><span>${b}</span></span>`; }
      if(n==="sqrt"){ let k=""; if(s[i]==="["){ i++; k=folge("]"); } const a=gruppe(); return `<span class="rk-wz">${k?`<sup class="rk-wk">${k}</sup>`:""}${ELIO_WZ}<span class="rk-wi">${a}</span></span>`; }
      if(n==="text"||n==="mathrm"||n==="textrm"||n==="operatorname") return `<span class="rk-tx">${esc0(roh())}</span>`;
      if(n==="left"||n==="right"||n==="big"||n==="Big"||n==="displaystyle") return "";
      if(n==="quad"||n==="qquad") return " ";
      if(ELIO_RK_FN.includes(n)) return `<span class="rk-fn">${n}</span> `;
      if(ELIO_GR[n]){ if(/\p{L}/u.test(ELIO_GR[n])&&s[i]===" "&&/\p{L}/u.test(s[i+1]||"")) i++; return ELIO_GR[n]; } /* „\Delta U“ → „ΔU“ wie in LaTeX */
      return esc0(n); }
    function folge(ende){ let h=""; while(i<s.length){ const c=s[i];
        if(ende&&c===ende){ i++; return h; }
        if(c==="\\"){ h+=befehl(); continue; }
        if(c==="{"){ i++; h+=folge("}"); continue; }
        if(c==="_"){ i++; const a=gruppe(); if(s[i]==="^"){ i++; const b=gruppe(); h+=`<span class="rk-sx"><span>${b}</span><span>${a}</span></span>`; } else h+=`<sub class="rk-ix">${a}</sub>`; continue; }
        if(c==="^"){ i++; h+=`<sup class="rk-hx">${gruppe()}</sup>`; continue; }
        if(c==="√"){ i++; while(s[i]===" ") i++; const a=s[i]==="("?(i++,folge(")")):gruppe(); h+=`<span class="rk-wz">${ELIO_WZ}<span class="rk-wi">${a}</span></span>`; continue; }
        if(c==="("||c==="["){ /* Klammern wachsen mit, wenn ein Bruch oder eine Wurzel drin steht */ i++; const z=c==="("?")":"]", inner=folge(z);
          h+=/rk-br|rk-wz/.test(inner)?stretch(c,inner):esc0(c)+inner+esc0(z); continue; }
        if(c==="*"){ i++; h+="·"; continue; }
        if(c==="-"&&(i===0||/[\s(=\[]/.test(s[i-1]))&&(s[i+1]===" "||/[\d(\\]/.test(s[i+1]||""))){ i++; h+="−"; continue; }
        i++; h+=esc0(c); }
      return h; }
    return folge(""); }
  const ELIO_KL_A=`<svg class="rk-kl" viewBox="0 0 6 24" preserveAspectRatio="none"><path d="M5 1C1 7 1 17 5 23" fill="none" stroke="currentColor" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg>`;
  const ELIO_KL_Z=`<svg class="rk-kl" viewBox="0 0 6 24" preserveAspectRatio="none"><path d="M1 1C5 7 5 17 1 23" fill="none" stroke="currentColor" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg>`;
  const ELIO_KL_EA=`<svg class="rk-kl" viewBox="0 0 6 24" preserveAspectRatio="none"><path d="M5 1H1V23H5" fill="none" stroke="currentColor" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg>`;
  const ELIO_KL_EZ=`<svg class="rk-kl" viewBox="0 0 6 24" preserveAspectRatio="none"><path d="M1 1H5V23H1" fill="none" stroke="currentColor" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg>`;
  const ELIO_WZ=`<svg class="rk-ws" viewBox="0 0 10 24" preserveAspectRatio="none"><path d="M0.5 14L3 12.5L6 23L9.5 0.8" fill="none" stroke="currentColor" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  /* Namen vereinheitlichen: „P_{ab}“, „\eta“, „cos φ“ → „P_ab“, „η“, „cosφ“ */
  const elioRkName=t=>String(t||"").replace(/\\([A-Za-z]+)/g,(x,n)=>ELIO_GR[n]&&/[^\x00-\x7f]/.test(ELIO_GR[n])?ELIO_GR[n]:n).replace(/[{}\s\\]/g,"");
  const elioRkZahl=t=>{ const m=String(t||"").replace(/ | /g,"").match(/-?\d[\d.]*(?:,\d+)?(?:e-?\d+)?|-?,\d+/i); if(!m) return NaN; let z=m[0]; if(z.includes(",")) z=z.replace(/\./g,"").replace(",","."); return parseFloat(z); };
  /* Ausdruck exakt rechnen – Zahlen mit Punkt, + − * / ^, Klammern, Funktionen (Winkel in Grad), Namen aus „gegeben“ und früheren Ergebnissen */
  function elioRkRechne(ausdr,V){ let s=String(ausdr||"").replace(/[·×]/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/√/g,"sqrt").replace(/²/g,"^2").replace(/³/g,"^3"); let i=0;
    /* Namen mit Komma oder Leerzeichen (I_A,Δ · Z_S,max) vorher durch Platzhalter ersetzen – längste zuerst */
    const W={}; if(V) Object.keys(V).filter(k=>/[^\p{L}\p{N}_]/u.test(k)).sort((a,b)=>b.length-a.length).forEach((k,n)=>{ const e=k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
      s=s.replace(new RegExp(`(?<![\\p{L}\\p{N}_])${e}(?![\\p{L}\\p{N}_])`,"gu"),()=>{ W["ꞏn"+n]=V[k]; return "ꞏn"+n; }); }); V=Object.assign({},V,W);
    const G=Math.PI/180, F={sqrt:Math.sqrt,wurzel:Math.sqrt,cbrt:Math.cbrt,sin:x=>Math.sin(x*G),cos:x=>Math.cos(x*G),tan:x=>Math.tan(x*G),asin:x=>Math.asin(x)/G,acos:x=>Math.acos(x)/G,atan:x=>Math.atan(x)/G,
      arcsin:x=>Math.asin(x)/G,arccos:x=>Math.acos(x)/G,arctan:x=>Math.atan(x)/G,ln:Math.log,log:Math.log10,lg:Math.log10,exp:Math.exp,abs:Math.abs,min:Math.min,max:Math.max};
    const sp=()=>{ while(s[i]===" ") i++; };
    const prim=()=>{ sp(); const c=s[i];
      if(c==="("){ i++; const v=sum(); sp(); if(s[i]===")") i++; return v; }
      if(c==="-"){ i++; return -pot(); } if(c==="+"){ i++; return pot(); }
      const z=s.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i); if(z){ i+=z[0].length; return parseFloat(z[0]); }
      const n=s.slice(i).match(/^[\p{L}_ꞏ][\p{L}\p{N}_ꞏ]*/u); if(n){ i+=n[0].length; const k=n[0]; sp();
        if(s[i]==="("&&F[k.toLowerCase()]){ i++; const A=[sum()]; sp(); while(s[i]===","||s[i]===";"){ i++; A.push(sum()); sp(); } if(s[i]===")") i++; return F[k.toLowerCase()](...A); }
        if(k==="pi"||k==="π") return Math.PI; if(V&&V[k]!=null) return V[k];
        /* großzügig: „I_AΔ“ findet „I_A,Δ“, „UB“ findet „U_B“ */ const nz=x=>String(x).replace(/[_,{}\s\\]/g,""), g=V&&Object.keys(V).find(x=>!x.startsWith("ꞏ")&&nz(x)===nz(k)); if(g) return V[g];
        throw new Error("Unbekannt: "+k); }
      throw new Error("Zeichen „"+(c||"Ende")+"“"); };
    const pot=()=>{ let b=prim(); sp(); if(s[i]==="^"){ i++; const e=pot(); b=Math.pow(b,e); } return b; };
    const pro=()=>{ let v=pot(); for(;;){ sp(); if(s[i]==="*"){ i++; v*=pot(); } else if(s[i]==="/"){ i++; v/=pot(); } else return v; } };
    const sum=()=>{ let v=pro(); for(;;){ sp(); if(s[i]==="+"){ i++; v+=pro(); } else if(s[i]==="-"){ i++; v-=pro(); } else return v; } };
    const v=sum(); sp(); if(i<s.length) throw new Error("Rest „"+s.slice(i)+"“"); if(!isFinite(v)) throw new Error("kein Ergebnis"); return v; }
  /* Zahl ungerundet (10 gültige Stellen), deutsch geschrieben */
  const elioRkFmt=v=>{ if(!isFinite(v)) return "–"; let t=Math.abs(v)>=1e-4&&Math.abs(v)<1e12?String(+v.toPrecision(10)):v.toExponential(6).replace(/\.?0+e/,"e");
    const [g,k]=t.split("."); return (k?g+","+k:g).replace(/e\+?(-?\d+)/,(x,e)=>" · 10^"+e); };
  /* Block lesen und als Karte zeichnen */
  function elioRechnung(text,offen){ let roh=String(text||""); if(offen){ const k=roh.lastIndexOf("\n"); roh=k<0?"":roh.slice(0,k); } /* beim Schreiben nur fertige Zeilen – sonst flackert die halbe Zeile */
    const Z=roh.split("\n"), K={titel:"",unter:"",gegeben:[],schritte:[],fazit:null}, V={};
    let s=null; Z.forEach((z,ix)=>{ const m=z.match(/^\s*([a-zäöü]+)\s*:\s*(.*)$/i); if(!m) return; const k=m[1].toLowerCase(), w=m[2].trim(); 
      if(k==="titel"){ const [a,b]=w.split("|"); K.titel=(a||"").trim(); K.unter=(b||"").trim(); }
      else if(k==="gegeben"){ w.split(";").map(x=>x.trim()).filter(Boolean).forEach(g=>{ K.gegeben.push(g); const p=g.split("="); if(p.length>=2){ const v=elioRkZahl(p[p.length-1]); if(isFinite(v)) V[elioRkName(p[0])]=v; } }); }
      else if(k==="schritt"){ s={titel:w,z:[]}; K.schritte.push(s); }
      else if(k==="fazit"){ const p=w.split("|").map(x=>x.trim()); K.fazit={st:/^(ok|warn|nein)$/i.test(p[0])?p.shift().toLowerCase():"ok",text:p[0]||"",unter:p[1]||""}; }
      else if(/^(formel|einsetzen|rechne|ergebnis|hinweis)$/.test(k)){ if(!s){ s={titel:"",z:[]}; K.schritte.push(s); } s.z.push([k,w]); } });
    /* Ergebnis: rechnet „rechne“ nach, merkt den Wert unter seinem Namen, zeigt Abweichungen */
    const ergebnis=(e,ausdr)=>{ let note=""; const p=e.split("="), name=p.length>1?p[0].trim():"", rest=p.length>1?p.slice(1).join("=").trim():e, ez=elioRkZahl(rest), einh=rest.replace(/^[^\d,-]*-?[\d.,]+(?:e-?\d+)?\s*/i,"").trim();
      let wert=null; if(ausdr){ try{ wert=elioRkRechne(ausdr,V); }catch(x){ note=`Nicht nachrechenbar (${esc0(x.message)})`; } }
      if(wert!=null){ if(name) V[elioRkName(name)]=wert; if(isFinite(ez)&&Math.abs(ez-wert)>Math.max(1e-9,Math.abs(wert)*.005)) note=`Nachgerechnet – Elio hatte ${esc0(rest)}`; }
      else if(name&&isFinite(ez)) V[elioRkName(name)]=ez;
      return `<div class="rk-e${note&&wert!=null?" rk-korr":""}">${name?elioFormel(name)+" = ":""}${wert!=null?elioRkFmt(wert)+(einh?" "+elioFormel(einh):""):elioFormel(rest)}</div>${note?`<div class="rk-note">${note}</div>`:""}`; };
    const st=K.schritte.map((x,n)=>{ let h="", ausdr="";
      x.z.forEach(([k,w])=>{ if(k==="formel"||k==="einsetzen") h+=`<div class="rk-f">${elioFormel(w)}</div>`; else if(k==="rechne") ausdr=w; else if(k==="ergebnis"){ h+=ergebnis(w,ausdr); ausdr=""; } else if(k==="hinweis") h+=`<div class="rk-hw">${elioFormel(w)}</div>`; });
      return `<div class="rk-s"><div class="rk-n">${n+1}</div><div class="rk-i">${x.titel?`<div class="rk-t">${elioFormel(x.titel)}</div>`:""}${h}</div></div>`; }).join("");
    const fz=K.fazit?`<div class="rk-erg rk-${K.fazit.st}"><span class="rk-dot"></span><div><b>${elioFormel(K.fazit.text)}</b>${K.fazit.unter?`<small>${elioFormel(K.fazit.unter)}</small>`:""}</div></div>`:"";
    return `<div class="rk">${K.titel?`<div class="rk-kopf"><b>${elioFormel(K.titel)}</b>${K.unter?`<span>${elioFormel(K.unter)}</span>`:""}</div>`:""}${K.gegeben.length?`<div class="rk-geg">${K.gegeben.map(g=>`<span>${elioFormel(g)}</span>`).join("")}</div>`:""}${st}${fz}${offen&&!fz?`<div class="rk-bau">Rechnung wird aufgebaut …</div>`:""}</div>`; }
  const ELIO_RK_REGEL=`\n\nRECHNEN: Rechnest du etwas (Elektrotechnik, Leistung, Spannungsfall, Widerstände, Kosten …), zeig es als Rechenkarte – ein Block, Zeile für Zeile „schlüssel: wert“:
\`\`\`rechnung
titel: Spannungsfall | Wechselstrom, Kupfer
gegeben: l = 25 m; A = 2,5 mm^2; I = 16 A; U = 230 V; \\kappa = 56 m/(Ω·mm^2)
schritt: Leitungswiderstand
formel: R = \\frac{2 \\cdot l}{\\kappa \\cdot A}
einsetzen: R = \\frac{2 \\cdot 25 m}{56 \\cdot 2,5 mm^2}
rechne: 2*25/(56*2.5)
ergebnis: R = 0,357142857 Ω
schritt: Spannungsfall
formel: \\Delta U = I \\cdot R
einsetzen: \\Delta U = 16 A \\cdot 0,357142857 Ω
rechne: 16*R
ergebnis: \\Delta U = 5,714285714 V
fazit: ok | \\Delta U ≈ 5,71 V | unter 3 % – passt
\`\`\`
Formeln: \\frac{}{}, \\sqrt{}, \\sqrt[3]{}, Index mit _ (U_B, I_{\\Delta n}, R_{ISO}), Hochzahl mit ^ (U^2), \\cdot, \\eta, \\varphi, \\cos, \\Delta, \\Omega, \\kappa, \\omega, \\pi, \\approx, \\le. Dezimalkomma in formel/einsetzen/ergebnis.
„rechne:“ ist der Ausdruck für den Rechner der App: Zahlen mit Punkt, + - * / ^, Klammern, sqrt(), sin/cos/tan/arccos… in Grad, ln, log, pi; Namen aus „gegeben“ und frühere Ergebnisse (R, ΔU, P_zu, cosφ – Namen ohne Klammern/Backslash) sind erlaubt, aber gegebene Namen stehen für die Zahl, wie sie dasteht (7,5 kW → 7.5). Die App rechnet selbst nach und zeigt ihren Wert.
Ein Schritt darf mehrere Zeilen formel/einsetzen/rechne/ergebnis hintereinander haben (rechne gilt für das nächste ergebnis). Zwischenergebnisse ungerundet, erst im Fazit runden. fazit: ok | warn | nein, dann Ergebnis | kurzer Satz. Danach höchstens ein, zwei Sätze Text.`;
