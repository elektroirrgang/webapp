/* ===== KNX-Katalog: eigene Gerätesymbole (1.60.0, Max 01.12.2026 – Variante A „Gerät schematisch“) =====
   Alles selbst gezeichnet, keine Herstellerbilder. Hutschienengeräte maßstäblich nach TE-Breite auf der Schiene,
   mit dem Piktogramm der Geräteart; Taster, Melder, Regler & Co. als Draufsicht. Gefüllte Flächen, keine Rahmen. */
const KXS_G={   /* Piktogramme 48×48, C = Farbe */
  Schaltaktor:'<path d="M8 34h10M30 34h10" stroke-width="5"/><path d="M18 34 32 20" stroke-width="5"/><circle cx="18" cy="34" r="3.5" fill="C" stroke="none"/>',
  Jalousieaktor:'<rect x="9" y="9" width="30" height="5" rx="2" fill="C" stroke="none"/><path d="M10 20h28M10 27h28M10 34h28" stroke-width="4"/><path d="m24 41-5-5h10z" fill="C" stroke="none"/>',
  Dimmaktor:'<path d="M24 7a12 12 0 0 0-7 21.7V32h14v-3.3A12 12 0 0 0 24 7z" fill="C" stroke="none"/><path d="M18 37h12M20 42h8" stroke-width="4"/>',
  Heizungsaktor:'<path d="M12 10v28M20 10v28M28 10v28M36 10v28M8 36h32" stroke-width="5"/>',
  Binäreingang:'<path d="M5 24h20" stroke-width="5"/><path d="m22 15 10 9-10 9z" fill="C" stroke="none"/><rect x="34" y="10" width="9" height="28" rx="3" fill="C" stroke="none"/>',
  Analogmodul:'<path d="M5 24c4-12 8-12 12 0s8 12 12 0 8-12 14 0" stroke-width="5"/>',
  "DALI-Gateway":'<text x="24" y="30" font-size="15" font-weight="800" text-anchor="middle" fill="C" stroke="none" font-family="system-ui,sans-serif">DALI</text>',
  Spannungsversorgung:'<path d="M27 6 13 27h10l-3 15 15-22H25z" fill="C" stroke="none"/>',
  Koppler:'<path d="M8 17h28M8 31h28" stroke-width="5"/><path d="m34 10 8 7-8 7zM14 24l-8 7 8 7z" fill="C" stroke="none"/>',
  Schnittstelle:'<rect x="6" y="28" width="36" height="12" rx="4" fill="C" stroke="none"/><path d="M14 22a14 14 0 0 1 20 0M9 16a21 21 0 0 1 30 0" stroke-width="4.5"/>',
  Logik:'<path d="M10 10h12a14 14 0 0 1 0 28H10z" fill="C" stroke="none"/><path d="M4 18h6M4 30h6M36 24h8" stroke-width="4"/>',
  Visualisierung:'<rect x="6" y="9" width="36" height="24" rx="4" fill="C" stroke="none"/><path d="M18 40h12M24 33v7" stroke-width="4"/>',
  Energiezähler:'<rect x="8" y="7" width="32" height="34" rx="5" fill="C" stroke="none" opacity=".3"/><rect x="13" y="12" width="22" height="10" rx="2" fill="C" stroke="none"/><path d="M15 31h18M15 36h10" stroke-width="3.5"/>',
  Taster:'<rect x="9" y="9" width="30" height="30" rx="7" fill="C" stroke="none" opacity=".3"/><rect x="15" y="15" width="18" height="18" rx="4" fill="C" stroke="none"/>',
  Tasterschnittstelle:'<rect x="14" y="10" width="20" height="28" rx="4" fill="C" stroke="none"/><path d="M6 16h8M6 24h8M6 32h8" stroke-width="3.5"/>',
  Präsenzmelder:'<path d="M8 28a16 16 0 0 1 32 0z" fill="C" stroke="none"/><path d="m14 35-3 6M24 35v7M34 35l3 6" stroke-width="4"/>',
  Bewegungsmelder:'<path d="M10 8v32" stroke-width="5"/><path d="M12 12a16 16 0 0 1 0 24z" fill="C" stroke="none"/><path d="m33 16 6-3M34 24h7M33 32l6 3" stroke-width="4"/>',
  Raumtemperaturregler:'<rect x="17" y="6" width="10" height="26" rx="5" stroke-width="4.5"/><circle cx="22" cy="36" r="7" fill="C" stroke="none"/><path d="M33 14h7M33 22h7" stroke-width="4"/>',
  Display:'<rect x="8" y="8" width="32" height="32" rx="6" fill="C" stroke="none" opacity=".3"/><rect x="13" y="13" width="22" height="16" rx="3" fill="C" stroke="none"/>',
  Anzeige:'<circle cx="14" cy="17" r="4" fill="C" stroke="none"/><circle cx="24" cy="17" r="4" fill="C" stroke="none"/><circle cx="34" cy="17" r="4" fill="C" stroke="none"/><circle cx="14" cy="31" r="4" fill="C" stroke="none"/><circle cx="24" cy="31" r="4" fill="C" stroke="none" opacity=".35"/><circle cx="34" cy="31" r="4" fill="C" stroke="none"/>',
  Sensor:'<circle cx="24" cy="24" r="6" fill="C" stroke="none"/><path d="M14 14a14 14 0 0 0 0 20M34 14a14 14 0 0 1 0 20" stroke-width="4"/>',
  Wetterstation:'<circle cx="18" cy="18" r="8" fill="C" stroke="none"/><path d="M14 38h20a7 7 0 0 0 0-14 10 10 0 0 0-19 3 6 6 0 0 0-1 11z" fill="C" stroke="none" opacity=".55"/>',
  Zubehör:'<circle cx="16" cy="24" r="5" fill="C" stroke="none"/><circle cx="32" cy="24" r="5" fill="C" stroke="none"/><path d="M21 24h6" stroke-width="4"/>',
  Sonstiges:'<rect x="10" y="10" width="28" height="28" rx="6" fill="C" stroke="none" opacity=".5"/>'};
const kxsIco=(k,c,gr=48)=>`<svg viewBox="0 0 48 48" width="${gr}" height="${gr}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round">${(KXS_G[k]||KXS_G.Sonstiges).replaceAll('"C"','"'+c+'"')}</svg>`;
/* Hutschienengerät auf der Schiene, Breite nach TE */
function kxsReg(e){ const te=+e.te||2, h=104, w0=te*18*1.16, sc=Math.min(1,150/w0), w=w0*sc, x=(200-w)/2, y=23, n=Math.max(1,Math.round(te)), r=Math.min(4,w/n/3);
  let sch=""; for(let i=0;i<n;i++){ const cx=(x+w*(i+.5)/n).toFixed(1); sch+=`<circle cx="${cx}" cy="${y+11}" r="${r.toFixed(1)}" fill="#a3a3ab"/><circle cx="${cx}" cy="${y+h-11}" r="${r.toFixed(1)}" fill="#a3a3ab"/>`; }
  const gi=Math.min(34,w-14);
  return `<rect x="0" y="66" width="200" height="18" fill="#dcdce1"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#ececf0"/>
    <rect x="${x}" y="${y}" width="${w}" height="22" rx="5" fill="#d7d7dd"/><rect x="${x}" y="${y+h-22}" width="${w}" height="22" rx="5" fill="#d7d7dd"/>${sch}
    <g transform="translate(${(100-gi/2).toFixed(1)} ${y+30}) scale(${(gi/48).toFixed(3)})">${kxsIco(e.kat,"#3a3a42")}</g>
    <circle cx="${x+w-9}" cy="${y+h-32}" r="3" fill="#2e7d32"/><circle cx="${x+w-9}" cy="${y+h-41}" r="3" fill="#c62828"/>`; }
/* Draufsicht der Geräte außerhalb des Verteilers */
const kxsPlatte=inn=>`<rect x="52" y="27" width="96" height="96" rx="12" fill="#ececf0"/>${inn}`;
function kxsExt(e){ const k=e.kat;
  if(k==="Taster"){ const n=+e.kan||4, sp=n<=1?1:2, ze=Math.max(1,Math.ceil(Math.min(n,8)/sp)), bw=(80-(sp-1)*4)/sp, bh=(80-(ze-1)*4)/ze; let t="";
    for(let r=0;r<ze;r++) for(let c=0;c<sp;c++) t+=`<rect x="${60+c*(bw+4)}" y="${35+r*(bh+4)}" width="${bw}" height="${bh}" rx="7" fill="#dedee4"/><circle cx="${60+c*(bw+4)+bw/2}" cy="${35+r*(bh+4)+7}" r="2.4" fill="#7b7b84"/>`;
    return kxsPlatte(t); }
  if(k==="Präsenzmelder") return `<circle cx="100" cy="75" r="50" fill="#ececf0"/><circle cx="100" cy="75" r="27" fill="#dcdce2"/><circle cx="100" cy="75" r="12" fill="#c9c9d0"/><circle cx="82" cy="104" r="3" fill="#2e7d32"/>`;
  if(k==="Bewegungsmelder") return kxsPlatte(`<path d="M70 92a30 30 0 0 1 60 0z" fill="#dcdce2"/><path d="M84 92a16 16 0 0 1 32 0z" fill="#c9c9d0"/><circle cx="100" cy="106" r="3" fill="#2e7d32"/>`);
  if(k==="Raumtemperaturregler") return kxsPlatte(`<rect x="64" y="40" width="72" height="40" rx="6" fill="#2b2b31"/><text x="100" y="67" fill="#fff" font-size="18" font-weight="700" text-anchor="middle" font-family="system-ui,sans-serif">21,5°</text><circle cx="80" cy="99" r="8" fill="#dedee4"/><circle cx="120" cy="99" r="8" fill="#dedee4"/>`);
  if(k==="Display"||k==="Visualisierung") return kxsPlatte(`<rect x="60" y="35" width="80" height="62" rx="6" fill="#2b2b31"/><rect x="68" y="44" width="28" height="18" rx="3" fill="#4a4a54"/><rect x="104" y="44" width="28" height="18" rx="3" fill="#4a4a54"/><rect x="68" y="68" width="64" height="20" rx="3" fill="#4a4a54"/><circle cx="100" cy="110" r="4" fill="#dedee4"/>`);
  if(k==="Anzeige") return kxsPlatte([0,1,2,3].map(r=>`<circle cx="70" cy="${45+r*20}" r="4" fill="${r===1?"#c62828":"#2e7d32"}"/><rect x="82" y="${41+r*20}" width="50" height="8" rx="4" fill="#dedee4"/>`).join(""));
  if(k==="Wetterstation") return `<rect x="62" y="44" width="76" height="62" rx="10" fill="#ececf0"/><path d="M58 50a42 22 0 0 1 84 0z" fill="#dcdce2"/><circle cx="100" cy="36" r="10" fill="#c9c9d0"/><rect x="96" y="106" width="8" height="22" rx="3" fill="#c9c9d0"/>`;
  if(k==="Sensor") return `<circle cx="100" cy="75" r="40" fill="#ececf0"/><g transform="translate(80 55) scale(.83)">${kxsIco(k,"#3a3a42")}</g>`;
  /* Unterputz-/Aufputz-Einsatz (Tasterschnittstelle, Aktor UP, LED-Controller …): Kästchen mit Klemmen und Piktogramm */
  const ap=e.mont==="AP", w=ap?112:100, h=ap?96:88, x=100-w/2, y=75-h/2;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#ececf0"/>${[0,1,2,3].map(i=>`<rect x="${x+6}" y="${y+12+i*(h-24)/3-4}" width="10" height="9" rx="2.5" fill="#a3a3ab"/>`).join("")}
    <g transform="translate(${100-22} ${75-24}) scale(1)">${kxsIco(k,"#3a3a42")}</g><circle cx="${x+w-12}" cy="${y+h-12}" r="3.4" fill="#2e7d32"/>`; }
/* klein (Listenzeilen): nur das Piktogramm – die Zeichnung wäre in 56 px nicht lesbar */
function kxkSymbolKlein(e){ return e?`<svg class="kxs klein" viewBox="-14 -8 76 64" role="img" aria-label="${esc(e.kat||"KNX-Gerät")}">${(KXS_G[e.kat]||KXS_G.Sonstiges).replaceAll('"C"','"#3a3a42"').replace(/^/,'<g fill="none" stroke="#3a3a42" stroke-linecap="round" stroke-linejoin="round">')}</g></svg>`:""; }
function kxkSymbol(e,cls){ if(!e) return ""; return `<svg class="kxs${cls?" "+cls:""}" viewBox="0 0 200 150" role="img" aria-label="${esc(e.kat||"KNX-Gerät")}">${e.art==="reg"?kxsReg(e):kxsExt(e)}</svg>`; }
