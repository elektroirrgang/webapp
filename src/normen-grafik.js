/* ===== Normen & Vorschriften: Schaubilder und Messschaltungen (08.12.2026) =====
   Eigene Zeichnungen (keine Normbilder). Im Artikeltext steht der Platzhalter allein in einer Zeile,
   z. B. „[[ableitstrom]]“ – hbMd setzt dann das Bild ein (HB_BILD, nur Kleinbuchstaben im Namen).
   Farben kommen aus CSS-Variablen (.nrg in felder.css), damit Hell- und Dunkelmodus stimmen:
   L = Text-Farbe, PE = grün, N = blau, Strompfade = rot. */

const nrgPfeil=(id,kl)=>`<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" class="${kl}-f"/></marker>`;
/* Bild oben, darunter EINE kurze Bildunterschrift – erklärt wird im Artikel darunter (Max 08.12.2026) */
const nrgFig=(svg,kurz)=>`<figure class="hbx nrg">${svg}<figcaption>${kurz}</figcaption></figure>`;
/* Messgerät-Kasten: x,y = links oben */
const nrgGeraet=(x,y,w,zeile1,zeile2)=>`<g class="nrg-mg"><rect x="${x}" y="${y}" width="${w}" height="44" rx="9"/><text x="${x+w/2}" y="${y+19}" class="nrg-mg-t">${zeile1}</text><text x="${x+w/2}" y="${y+35}" class="nrg-mg-k">${zeile2}</text></g>`;

/* 1 · Betriebsbedingte Ableitströme (nach der Flipchart-Skizze aus dem Lehrgang) */
function nrgAbleitstrom(){ const P="nrgA";
  const svg=`<svg viewBox="0 0 360 250" role="img" aria-label="Netzfilter leitet Ableitströme über Y-Kondensatoren zum Schutzleiter ab">
  <defs>${nrgPfeil(P+"r","nrg-a")}</defs>
  <rect x="74" y="22" width="272" height="196" rx="14" class="nrg-geh"/>
  <text x="340" y="236" class="nrg-t nrg-k-t" text-anchor="end">Gehäuse (Körper)</text>
  <!-- Leiter -->
  <line x1="18" y1="62" x2="262" y2="62" class="nrg-l"/><circle cx="18" cy="62" r="3.5" class="nrg-l-f"/><text x="12" y="52" class="nrg-t nrg-b">L</text>
  <line x1="18" y1="140" x2="150" y2="140" class="nrg-pe"/><circle cx="18" cy="140" r="3.5" class="nrg-pe-f"/><text x="10" y="130" class="nrg-t nrg-b nrg-pe-t">PE</text>
  <circle cx="74" cy="140" r="3.5" class="nrg-pe-f"/>
  <line x1="18" y1="196" x2="262" y2="196" class="nrg-n"/><circle cx="18" cy="196" r="3.5" class="nrg-n-f"/><text x="12" y="186" class="nrg-t nrg-b nrg-n-t">N</text>
  <!-- Netzfilter: je ein Kondensator L–PE und N–PE -->
  <line x1="150" y1="62" x2="150" y2="94" class="nrg-l"/><line x1="134" y1="94" x2="166" y2="94" class="nrg-c"/><line x1="134" y1="104" x2="166" y2="104" class="nrg-c"/><line x1="150" y1="104" x2="150" y2="152" class="nrg-pe"/>
  <line x1="134" y1="152" x2="166" y2="152" class="nrg-c"/><line x1="134" y1="162" x2="166" y2="162" class="nrg-c"/><line x1="150" y1="162" x2="150" y2="196" class="nrg-n"/>
  <circle cx="150" cy="62" r="3.5" class="nrg-l-f"/><circle cx="150" cy="140" r="3.5" class="nrg-pe-f"/><circle cx="150" cy="196" r="3.5" class="nrg-n-f"/>
  <text x="96" y="238" class="nrg-t nrg-k">Netzfilter</text><line x1="118" y1="226" x2="138" y2="174" class="nrg-hl"/>
  <!-- Ableitströme: über beide Kondensatoren zum PE, dann über PE hinaus -->
  <path d="M176 72 L176 128" class="nrg-a" marker-end="url(#${P}r)"/>
  <path d="M176 186 L176 152" class="nrg-a" marker-end="url(#${P}r)"/>
  <path d="M140 150 L34 150" class="nrg-a" marker-end="url(#${P}r)"/>
  <text x="186" y="134" class="nrg-t nrg-a-t">Ableit-</text><text x="186" y="149" class="nrg-t nrg-a-t">ströme</text>
  <text x="22" y="170" class="nrg-t nrg-k nrg-a-t">fließen über PE ab</text>
  <!-- Schaltnetzteil / Umrichter -->
  <rect x="244" y="40" width="92" height="172" rx="10" class="nrg-bl"/>
  <circle cx="262" cy="62" r="3.5" class="nrg-l-f"/><circle cx="262" cy="196" r="3.5" class="nrg-n-f"/>
  <text x="290" y="90" class="nrg-t nrg-k" text-anchor="middle">Schaltnetzteil</text><text x="290" y="104" class="nrg-t nrg-k" text-anchor="middle">oder Umrichter</text>
  <line x1="290" y1="114" x2="290" y2="144" class="nrg-l"/><line x1="272" y1="129" x2="290" y2="129" class="nrg-l"/><path d="M290 134 L304 148" class="nrg-l" marker-end="url(#${P}r)"/>
  <path d="M268 182 l5 -10 l0 10 l5 -10 l0 10 l5 -10 l0 10 l5 -10 l0 10 l5 -10 l0 10" class="nrg-a-w"/>
  <text x="290" y="166" class="nrg-t nrg-k nrg-a-t" text-anchor="middle">hochfrequent</text>
</svg>`;
  return nrgFig(svg,"Der Netzfilter leitet im Betrieb ständig einen kleinen Strom über den PE ab."); }

/* 2 · Prüfung 1: Durchgängigkeit des Schutzleitersystems an einer Maschine */
function nrgMaschinePe(){ const P="nrgP";
  const svg=`<svg viewBox="0 0 360 250" role="img" aria-label="Niederohm-Messung von der PE-Klemme der Einspeisung zu den Körpern der Maschine">
  <defs>${nrgPfeil(P+"r","nrg-a")}</defs>
  <rect x="14" y="20" width="332" height="150" rx="14" class="nrg-geh"/><text x="340" y="36" class="nrg-t nrg-k-t" text-anchor="end">Maschine (ausgeschaltet)</text>
  <!-- Einspeisung -->
  <rect x="26" y="44" width="70" height="112" rx="8" class="nrg-bl"/><text x="61" y="60" class="nrg-t nrg-k" text-anchor="middle">Schaltschrank</text>
  <circle cx="61" cy="136" r="5" class="nrg-pe-f"/><text x="61" y="152" class="nrg-t nrg-k nrg-pe-t" text-anchor="middle">PE-Klemme</text>
  <!-- Schutzleiter zu den Körpern -->
  <line x1="61" y1="136" x2="61" y2="104" class="nrg-pe"/><line x1="61" y1="104" x2="300" y2="104" class="nrg-pe"/>
  <line x1="170" y1="104" x2="170" y2="80" class="nrg-pe"/><line x1="300" y1="104" x2="300" y2="80" class="nrg-pe"/><line x1="238" y1="104" x2="238" y2="132" class="nrg-pe"/>
  <circle cx="170" cy="66" r="15" class="nrg-bl"/><text x="170" y="71" class="nrg-t nrg-b" text-anchor="middle">M</text>
  <circle cx="300" cy="66" r="15" class="nrg-bl"/><text x="300" y="71" class="nrg-t nrg-b" text-anchor="middle">M</text>
  <rect x="214" y="132" width="48" height="22" rx="5" class="nrg-bl"/><text x="238" y="147" class="nrg-t nrg-k" text-anchor="middle">Gestell</text>
  <!-- Messpunkte -->
  <g class="nrg-mp"><circle cx="186" cy="56" r="8"/><text x="186" y="60">1</text><circle cx="316" cy="56" r="8"/><text x="316" y="60">2</text><circle cx="270" cy="143" r="8"/><text x="270" y="147">3</text></g>
  <!-- Messgerät -->
  ${nrgGeraet(110,192,140,"R<tspan class='nrg-sub' dy='3'>LO</tspan><tspan dy='-3'> · 0,2 bis 10 A</tspan>","Quelle 24 V (SELV)")}
  <path d="M120 192 C 90 180 61 176 61 141" class="nrg-ml"/><path d="M240 192 C 300 190 320 120 318 64" class="nrg-ml"/>
  <path d="M74 108 L150 108" class="nrg-a" marker-end="url(#${P}r)"/><path d="M182 108 L284 108" class="nrg-a" marker-end="url(#${P}r)"/>
</svg>`;
  return nrgFig(svg,"Prüfung 1: von der PE-Klemme der Einspeisung zu jedem Körper messen."); }

/* 3 · Prüfung 2: Fehlerschleifenimpedanz */
function nrgMaschineSchleife(){ const P="nrgS";
  const svg=`<svg viewBox="0 0 360 250" role="img" aria-label="Messung der Fehlerschleifenimpedanz zwischen Außenleiter und Schutzleiter am entferntesten Punkt">
  <defs>${nrgPfeil(P+"r","nrg-a")}</defs>
  <!-- Verteilung -->
  <rect x="14" y="30" width="78" height="150" rx="10" class="nrg-bl"/><text x="53" y="48" class="nrg-t nrg-k" text-anchor="middle">Verteilung</text>
  <rect x="32" y="62" width="42" height="28" rx="5" class="nrg-c-r"/><text x="53" y="81" class="nrg-t nrg-b" text-anchor="middle">C20</text>
  <!-- Leitungen zur Maschine -->
  <line x1="74" y1="76" x2="300" y2="76" class="nrg-l"/><text x="100" y="71" class="nrg-t nrg-k">L1</text>
  <line x1="92" y1="104" x2="300" y2="104" class="nrg-l nrg-l2"/><text x="100" y="98" class="nrg-t nrg-k">L2, L3</text>
  <line x1="92" y1="132" x2="300" y2="132" class="nrg-n"/><text x="100" y="126" class="nrg-t nrg-k nrg-n-t">N</text>
  <line x1="92" y1="160" x2="300" y2="160" class="nrg-pe"/><text x="100" y="154" class="nrg-t nrg-k nrg-pe-t">PE</text>
  <rect x="226" y="40" width="120" height="140" rx="14" class="nrg-geh"/><text x="340" y="56" class="nrg-t nrg-k-t" text-anchor="end">Maschine</text>
  <circle cx="300" cy="76" r="4" class="nrg-l-f"/><circle cx="300" cy="160" r="4" class="nrg-pe-f"/><text x="286" y="122" class="nrg-t nrg-k nrg-a-t" text-anchor="end">Körperschluss</text>
  <!-- Fehlerschleife -->
  <path d="M74 88 L292 88 L292 170 L60 170 L60 96" class="nrg-a" fill="none" marker-end="url(#${P}r)"/>
  ${nrgGeraet(196,196,150,"Z<tspan class='nrg-sub' dy='3'>S</tspan><tspan dy='-3'> L–PE messen</tspan>","Gerät nach DIN EN 61557-3")}
  <path d="M300 80 C 352 96 352 178 330 196" class="nrg-ml"/><path d="M300 164 C 296 178 280 188 270 196" class="nrg-ml"/>
  <text x="18" y="214" class="nrg-t nrg-b">Z<tspan class="nrg-sub" dy="3">S</tspan><tspan dy="-3"> ≤ ⅔ · U</tspan><tspan class="nrg-sub" dy="3">0</tspan><tspan dy="-3"> / I</tspan><tspan class="nrg-sub" dy="3">a</tspan></text>
  <text x="18" y="232" class="nrg-t nrg-k">C20: ⅔ · 230 V / 200 A = 0,77 Ω</text>
</svg>`;
  return nrgFig(svg,"Prüfung 2: Der Fehlerstrom läuft über L hin und über PE zurück."); }

/* 4 · Isolationswiderstand an der Maschine */
function nrgMaschineIso(){ const P="nrgI";
  const svg=`<svg viewBox="0 0 360 240" role="img" aria-label="Isolationsmessung zwischen den zusammengefassten aktiven Leitern und dem Schutzleiter">
  <rect x="140" y="22" width="206" height="150" rx="14" class="nrg-geh"/><text x="340" y="38" class="nrg-t nrg-k-t" text-anchor="end">Maschine (spannungsfrei)</text>
  <line x1="60" y1="56" x2="250" y2="56" class="nrg-l"/><text x="18" y="60" class="nrg-t nrg-b">L1</text>
  <line x1="60" y1="80" x2="250" y2="80" class="nrg-l nrg-l2"/><text x="18" y="84" class="nrg-t nrg-b">L2</text>
  <line x1="60" y1="104" x2="250" y2="104" class="nrg-l nrg-l3"/><text x="18" y="108" class="nrg-t nrg-b">L3</text>
  <line x1="60" y1="128" x2="250" y2="128" class="nrg-n"/><text x="18" y="132" class="nrg-t nrg-b nrg-n-t">N</text>
  <line x1="60" y1="152" x2="300" y2="152" class="nrg-pe"/><text x="18" y="156" class="nrg-t nrg-b nrg-pe-t">PE</text>
  <!-- Trennstellen -->
  <g class="nrg-x"><path d="M96 48 l14 16 M110 48 l-14 16"/><path d="M96 72 l14 16 M110 72 l-14 16"/><path d="M96 96 l14 16 M110 96 l-14 16"/><path d="M96 120 l14 16 M110 120 l-14 16"/></g>
  <text x="104" y="40" class="nrg-t nrg-k" text-anchor="middle">getrennt</text>
  <!-- Brücke -->
  <line x1="170" y1="56" x2="170" y2="128" class="nrg-ml nrg-br"/><circle cx="170" cy="56" r="3.5" class="nrg-l-f"/><circle cx="170" cy="80" r="3.5" class="nrg-l-f"/><circle cx="170" cy="104" r="3.5" class="nrg-l-f"/><circle cx="170" cy="128" r="3.5" class="nrg-n-f"/>
  <text x="176" y="94" class="nrg-t nrg-k">gebrückt</text>
  <!-- Elektronik abgeklemmt -->
  <rect x="256" y="48" width="78" height="88" rx="8" class="nrg-bl nrg-dash"/><text x="295" y="84" class="nrg-t nrg-k" text-anchor="middle">Umrichter,</text><text x="295" y="98" class="nrg-t nrg-k" text-anchor="middle">Elektronik:</text><text x="295" y="114" class="nrg-t nrg-k nrg-a-t" text-anchor="middle">abklemmen</text>
  ${nrgGeraet(60,186,180,"R<tspan class='nrg-sub' dy='3'>ISO</tspan><tspan dy='-3'> · 500 V DC</tspan>","Sollwert mindestens 1 MΩ")}
  <path d="M110 186 C 120 170 170 160 170 132" class="nrg-ml"/><circle cx="300" cy="152" r="4" class="nrg-pe-f"/><path d="M190 186 C 220 176 300 178 300 156" class="nrg-ml"/>
</svg>`;
  return nrgFig(svg,"Aktive Leiter gebrückt und mit 500 V DC gegen das Schutzleitersystem gemessen."); }

/* 5 · Differenzstrom mit der Zange (Ersatz für die Isolationsmessung im Betrieb) */
function nrgMaschineZange(){ const P="nrgZ";
  const svg=`<svg viewBox="0 0 360 240" role="img" aria-label="Differenzstromzange umfasst alle aktiven Leiter, nicht den Schutzleiter">
  <defs>${nrgPfeil(P+"r","nrg-a")}</defs>
  <line x1="18" y1="60" x2="256" y2="60" class="nrg-l"/><text x="18" y="52" class="nrg-t nrg-b">L1</text>
  <line x1="18" y1="80" x2="256" y2="80" class="nrg-l nrg-l2"/><text x="40" y="74" class="nrg-t nrg-k">L2</text>
  <line x1="18" y1="100" x2="256" y2="100" class="nrg-l nrg-l3"/><text x="62" y="94" class="nrg-t nrg-k">L3</text>
  <line x1="18" y1="120" x2="256" y2="120" class="nrg-n"/><text x="84" y="114" class="nrg-t nrg-k nrg-n-t">N</text>
  <line x1="18" y1="168" x2="256" y2="168" class="nrg-pe"/><text x="18" y="160" class="nrg-t nrg-b nrg-pe-t">PE</text>
  <!-- Zange -->
  <ellipse cx="150" cy="90" rx="22" ry="48" class="nrg-zange"/><text x="150" y="30" class="nrg-t nrg-b" text-anchor="middle">Zange</text>
  <text x="150" y="196" class="nrg-t nrg-k nrg-pe-t" text-anchor="middle">PE bleibt außerhalb</text>
  <!-- Maschine mit Ableitstrom -->
  <rect x="256" y="40" width="90" height="140" rx="14" class="nrg-geh"/><text x="301" y="58" class="nrg-t nrg-k-t" text-anchor="middle">Maschine</text><text x="301" y="74" class="nrg-t nrg-k-t" text-anchor="middle">läuft</text>
  <circle cx="256" cy="168" r="4" class="nrg-pe-f"/>
  <path d="M300 100 C 300 140 290 160 262 164" class="nrg-a" marker-end="url(#${P}r)"/><text x="306" y="132" class="nrg-t nrg-k nrg-a-t">Ableit-</text><text x="306" y="145" class="nrg-t nrg-k nrg-a-t">strom</text>
  <path d="M230 172 L 40 172" class="nrg-a" marker-end="url(#${P}r)"/>
  ${nrgGeraet(176,198,170,"I<tspan class='nrg-sub' dy='3'>Δ</tspan><tspan dy='-3'> = 3,2 mA</tspan>","Zange nach DIN EN 61557-13")}
</svg>`;
  return nrgFig(svg,"Die Zange umfasst L1, L2, L3 und N – der PE bleibt draußen."); }

Object.assign(HB_BILD,{ableitstrom:nrgAbleitstrom,maschinepe:nrgMaschinePe,maschineschleife:nrgMaschineSchleife,maschineiso:nrgMaschineIso,maschinezange:nrgMaschineZange});

/* 6 · Prüfablauf an Maschinen (Überblick) */
function nrgMaschineAblauf(){ const P="nrgU";
  const Z=[["1","Dokumentation prüfen","Schaltplan, Schilder",1],["2","Prüfung 1: Schutzleiter","durchgängig?",1],["3","Prüfung 2: Abschaltung","Schleife, Abschaltzeit",1],["4","Weitere Prüfungen","Isolation, Spannung, Restspannung",0],["5","Funktionsprüfung","Not-Halt, Verriegelungen",1]];
  const zeile=(z,i)=>{ const y=8+i*40; return `<g><rect x="18" y="${y}" width="250" height="32" rx="10" class="nrg-bl${z[3]?"":" nrg-dash"}"/>
    <circle cx="36" cy="${y+16}" r="10" class="${z[3]?"nrg-num":"nrg-gr-f"}"/><text x="36" y="${y+20}" class="nrg-t nrg-nr" text-anchor="middle">${z[0]}</text>
    <text x="54" y="${y+14}" class="nrg-t">${z[1]}</text><text x="54" y="${y+27}" class="nrg-t nrg-k">${z[2]}</text>
    ${i<4?`<line x1="36" y1="${y+32}" x2="36" y2="${y+40}" class="nrg-hl"/>`:""}</g>`; };
  const svg=`<svg viewBox="0 0 360 214" role="img" aria-label="Prüfschritte an Maschinen in fester Reihenfolge">
  ${Z.map(zeile).join("")}
  <circle cx="290" cy="20" r="6" class="nrg-num"/><text x="302" y="24" class="nrg-t nrg-k">immer</text>
  <rect x="284" y="54" width="12" height="12" rx="3" class="nrg-bl nrg-dash"/><text x="302" y="64" class="nrg-t nrg-k">je nach</text><text x="302" y="77" class="nrg-t nrg-k">Maschine</text>
  <text x="284" y="128" class="nrg-t nrg-k">Erstprüfung:</text><text x="284" y="141" class="nrg-t nrg-b2">Hersteller</text>
  <text x="284" y="170" class="nrg-t nrg-k">Wiederholung:</text><text x="284" y="183" class="nrg-t nrg-b2">Betreiber</text>
</svg>`;
  return nrgFig(svg,"Die Prüfschritte an einer Maschine – durchgezogen immer, gestrichelt je nach Maschine."); }

/* 7 · Restspannung: Entladekurven */
function nrgRestspannung(){ const P="nrgR"; const X=t=>50+t*35, Y=u=>190-u*0.4;
  const pfad=(pts)=>"M"+pts.map(([t,u])=>X(t).toFixed(1)+" "+Y(u).toFixed(1)).join(" L");
  const gut=[[0,400],[0.25,311.5],[0.5,242.6],[0.75,189],[1,147.2],[1.5,89.3],[2,54.1],[3,19.9],[4,7.3],[5,2.7],[8,0.1]];
  const lang=[[0,400],[1,338.6],[2,286.6],[3,242.6],[4,205.4],[5,173.9],[6,147.2],[8,105.4]];
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="Spannung nach dem Ausschalten über der Zeit, Grenze 60 V nach 1 s bzw. 5 s">
  <line x1="50" y1="30" x2="50" y2="190" class="nrg-hl"/><line x1="50" y1="190" x2="336" y2="190" class="nrg-hl"/>
  ${[0,100,200,300,400].map(u=>`<text x="44" y="${Y(u)+4}" class="nrg-t nrg-k" text-anchor="end">${u}</text>`).join("")}<text x="12" y="22" class="nrg-t nrg-k">Volt</text>
  ${[0,1,2,3,4,5,6,7,8].map(t=>`<text x="${X(t)}" y="206" class="nrg-t nrg-k" text-anchor="middle">${t}</text>`).join("")}<text x="336" y="222" class="nrg-t nrg-k" text-anchor="end">Sekunden nach dem Ausschalten</text>
  <line x1="50" y1="${Y(60)}" x2="336" y2="${Y(60)}" class="nrg-a nrg-strich"/><text x="334" y="${Y(60)-5}" class="nrg-t nrg-k nrg-a-t" text-anchor="end">60 V</text>
  <line x1="${X(1)}" y1="30" x2="${X(1)}" y2="190" class="nrg-hl nrg-strich"/><text x="${X(1)+4}" y="40" class="nrg-t nrg-k">1 s: Stecker</text>
  <line x1="${X(5)}" y1="30" x2="${X(5)}" y2="190" class="nrg-hl nrg-strich"/><text x="${X(5)+4}" y="40" class="nrg-t nrg-k">5 s: allgemein</text>
  <path d="${pfad(gut)}" class="nrg-ok"/><text x="${X(1.6)}" y="${Y(120)}" class="nrg-t nrg-k nrg-pe-t">schnell entladen</text>
  <path d="${pfad(lang)}" class="nrg-a"/><text x="${X(5.6)}" y="${Y(190)}" class="nrg-t nrg-k nrg-a-t">Umrichter: Warnschild</text>
</svg>`;
  return nrgFig(svg,"Nach dem Ausschalten muss die Spannung rechtzeitig unter 60 V fallen."); }

/* 8 · Stopp-Kategorien 0, 1, 2 */
function nrgStopp(){ const P="nrgK";
  const reihe=(y,kat,bew,ene,txt,rot)=>`<g><text x="14" y="${y+16}" class="nrg-t nrg-b">Kat. ${kat}</text>${txt.split("|").map((z,i)=>`<text x="14" y="${y+31+i*13}" class="nrg-t nrg-k${rot?" nrg-a-t":""}">${z}</text>`).join("")}
    <line x1="110" y1="${y+44}" x2="340" y2="${y+44}" class="nrg-hl"/><line x1="160" y1="${y+2}" x2="160" y2="${y+46}" class="nrg-hl nrg-strich"/>
    <path d="${ene}" class="nrg-l nrg-dick"/><path d="${bew}" class="nrg-a"/></g>`;
  const svg=`<svg viewBox="0 0 360 238" role="img" aria-label="Stopp-Kategorien: Verlauf von Bewegung und Energie nach dem Not-Halt">
  <line x1="110" y1="12" x2="130" y2="12" class="nrg-l nrg-dick"/><text x="134" y="16" class="nrg-t nrg-k">Energie</text>
  <line x1="196" y1="12" x2="216" y2="12" class="nrg-a"/><text x="220" y="16" class="nrg-t nrg-k">Bewegung</text>
  <text x="160" y="232" class="nrg-t nrg-k" text-anchor="middle">Not-Halt gedrückt</text>
  ${reihe(24,"0","M110 34 L160 34 C200 34 220 66 300 66","M110 30 L160 30 L160 66 L340 66","Energie|sofort weg")}
  ${reihe(92,"1","M110 102 L160 102 L214 134 L340 134","M110 98 L214 98 L214 134 L340 134","erst bremsen,|dann weg")}
  ${reihe(160,"2","M110 170 L160 170 L214 202 L340 202","M110 166 L340 166","Energie bleibt:|nicht für|Not-Halt!",1)}
</svg>`;
  return nrgFig(svg,"Was nach dem Not-Halt passiert: Kategorie 0 und 1 sind erlaubt, 2 nicht."); }

/* 9 · Wiederholungsprüfung: Schnittstelle Anlage / Maschine */
function nrgSchnittstelle(){ const P="nrgW";
  const svg=`<svg viewBox="0 0 360 232" role="img" aria-label="Schnittstelle zwischen Gebäudeinstallation und Maschine am Hauptschalter">
  <defs>${nrgPfeil(P+"r","nrg-a")}</defs>
  <rect x="12" y="34" width="92" height="120" rx="10" class="nrg-bl"/><text x="58" y="54" class="nrg-t nrg-k" text-anchor="middle">Verteilung</text><text x="58" y="68" class="nrg-t nrg-k" text-anchor="middle">Gebäude</text>
  <line x1="104" y1="94" x2="150" y2="94" class="nrg-l nrg-dick"/>
  <line x1="150" y1="18" x2="150" y2="170" class="nrg-a nrg-strich"/><text x="150" y="12" class="nrg-t nrg-k nrg-a-t" text-anchor="middle">Hauptschalter = Schnittstelle</text>
  <rect x="160" y="34" width="188" height="136" rx="14" class="nrg-geh"/><text x="342" y="50" class="nrg-t nrg-k-t" text-anchor="end">Maschine</text>
  <line x1="150" y1="94" x2="196" y2="94" class="nrg-l nrg-dick"/><line x1="196" y1="70" x2="196" y2="134" class="nrg-l nrg-dick"/>
  <line x1="196" y1="70" x2="244" y2="70" class="nrg-l"/><rect x="244" y="58" width="40" height="24" rx="5" class="nrg-c-r"/><text x="264" y="74" class="nrg-t nrg-k" text-anchor="middle">FU</text>
  <line x1="284" y1="70" x2="300" y2="70" class="nrg-l"/><circle cx="316" cy="70" r="14" class="nrg-bl"/><text x="316" y="75" class="nrg-t nrg-b" text-anchor="middle">M</text>
  <line x1="196" y1="134" x2="300" y2="134" class="nrg-l"/><circle cx="316" cy="134" r="14" class="nrg-bl"/><text x="316" y="139" class="nrg-t nrg-b" text-anchor="middle">M</text>
  <path d="M110 186 L240 186" class="nrg-a" marker-end="url(#${P}r)"/><text x="110" y="180" class="nrg-t nrg-k">mit FU: Schleife bis FU-Eingang</text>
  <path d="M110 214 L300 214" class="nrg-a" marker-end="url(#${P}r)"/><text x="110" y="208" class="nrg-t nrg-k">ohne FU: Schleife bis zum Motor</text>
  <text x="12" y="176" class="nrg-t nrg-k">Anlage:</text><text x="12" y="189" class="nrg-t nrg-k">VDE 0105-100</text>
</svg>`;
  return nrgFig(svg,"Erst die Schnittstelle festlegen, dann weiß jeder, was zur Maschine gehört."); }

/* 10 · Ableitstrom über 10 mA: verstärkter Schutzleiter */
function nrgPe10(){ const P="nrgV";
  const geraet=(x)=>`<rect x="${x}" y="70" width="70" height="86" rx="10" class="nrg-bl"/><text x="${x+35}" y="100" class="nrg-t nrg-k" text-anchor="middle">Verbraucher</text><text x="${x+35}" y="114" class="nrg-t nrg-k nrg-a-t" text-anchor="middle">&gt; 10 mA</text>
    <path d="M${x+35} 124 l10 18 h-20z" class="nrg-warn"/><text x="${x+35}" y="140" class="nrg-t nrg-ws" text-anchor="middle">!</text>`;
  const svg=`<svg viewBox="0 0 360 210" role="img" aria-label="Zwei Lösungen: Schutzleiter mindestens 10 Quadratmillimeter oder zweiter Schutzleiter">
  <text x="90" y="24" class="nrg-t nrg-b" text-anchor="middle">Lösung 1</text><text x="90" y="40" class="nrg-t nrg-k" text-anchor="middle">PE ≥ 10 mm² Cu</text>
  <rect x="14" y="70" width="40" height="86" rx="8" class="nrg-bl"/><text x="34" y="176" class="nrg-t nrg-k" text-anchor="middle">PE-Schiene</text>
  <line x1="54" y1="113" x2="106" y2="113" class="nrg-pe nrg-pe-dick"/><circle cx="106" cy="113" r="4" class="nrg-pe-f"/>
  ${geraet(106)}
  <line x1="190" y1="14" x2="190" y2="182" class="nrg-hl"/>
  <text x="270" y="24" class="nrg-t nrg-b" text-anchor="middle">Lösung 2</text><text x="270" y="40" class="nrg-t nrg-k" text-anchor="middle">zweiter PE, eigene Klemme</text>
  <rect x="200" y="70" width="40" height="86" rx="8" class="nrg-bl"/>
  <line x1="240" y1="100" x2="278" y2="100" class="nrg-pe"/><line x1="240" y1="126" x2="278" y2="126" class="nrg-pe"/><circle cx="278" cy="100" r="4" class="nrg-pe-f"/><circle cx="278" cy="126" r="4" class="nrg-pe-f"/>
  ${geraet(278)}
  <text x="180" y="200" class="nrg-t nrg-k" text-anchor="middle">Schild: „Hoher Ableitstrom – zuerst Schutzleiter anschließen“</text>
</svg>`;
  return nrgFig(svg,"Bei mehr als 10 mA Ableitstrom darf der Schutzleiter auf keinen Fall abreißen."); }

/* 11 · Potentialausgleich: fremdes leitfähiges Teil */
function nrgPotential(){ const P="nrgQ";
  const svg=`<svg viewBox="0 0 360 230" role="img" aria-label="Maschine, Schutzzaun am Gestell und Druckluftleitung aus einem anderen Gebäude">
  <defs>${nrgPfeil(P+"r","nrg-pe")}</defs>
  <line x1="10" y1="176" x2="350" y2="176" class="nrg-hl"/>
  <rect x="30" y="86" width="104" height="90" rx="10" class="nrg-bl"/><text x="82" y="122" class="nrg-t nrg-b" text-anchor="middle">Maschine</text>
  <circle cx="44" cy="160" r="4" class="nrg-pe-f"/><text x="52" y="164" class="nrg-t nrg-k nrg-pe-t">PE</text>
  <!-- Schutzzaun am Gestell -->
  <g class="nrg-zaun"><line x1="134" y1="100" x2="196" y2="100"/><line x1="134" y1="140" x2="196" y2="140"/>${[144,158,172,186].map(x=>`<line x1="${x}" y1="92" x2="${x}" y2="176"/>`).join("")}</g>
  <text x="166" y="72" class="nrg-t nrg-k" text-anchor="middle">Schutzzaun</text><text x="166" y="84" class="nrg-t nrg-k" text-anchor="middle">am Gestell</text>
  <text x="166" y="196" class="nrg-t nrg-k" text-anchor="middle">gleiches Potential:</text><text x="166" y="209" class="nrg-t nrg-k" text-anchor="middle">nicht extra nötig</text>
  <!-- Druckluftleitung von woanders -->
  <line x1="300" y1="40" x2="300" y2="176" class="nrg-rohr"/><line x1="230" y1="40" x2="350" y2="40" class="nrg-rohr"/>
  <text x="346" y="30" class="nrg-t nrg-k" text-anchor="end">Druckluft aus Halle B</text><text x="346" y="196" class="nrg-t nrg-k nrg-a-t" text-anchor="end">fremdes Potential:</text><text x="346" y="209" class="nrg-t nrg-k nrg-a-t" text-anchor="end">einbinden!</text>
  <path d="M296 150 C 260 150 240 166 60 166" class="nrg-pe nrg-strich" marker-end="url(#${P}r)"/>
  <!-- 2,5 m -->
  <path d="M134 60 L300 60" class="nrg-hl"/><line x1="134" y1="54" x2="134" y2="66" class="nrg-hl"/><line x1="300" y1="54" x2="300" y2="66" class="nrg-hl"/>
  <text x="217" y="54" class="nrg-t nrg-k" text-anchor="middle">unter 2,5 m</text>
</svg>`;
  return nrgFig(svg,"Eingebunden wird, was ein fremdes Potential an die Maschine heranführen kann."); }

Object.assign(HB_BILD,{maschineablauf:nrgMaschineAblauf,restspannung:nrgRestspannung,stoppkategorie:nrgStopp,schnittstelle:nrgSchnittstelle,schutzleiterzehn:nrgPe10,potentialausgleich:nrgPotential});

/* ===== Kapitel „Messen & Prüfen“ (09.12.2026) ===== */
const nrgErde=(x,y,kl="nrg-pe nrg-voll")=>`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+10}" class="${kl}"/><line x1="${x-11}" y1="${y+10}" x2="${x+11}" y2="${y+10}" class="${kl}"/><line x1="${x-7}" y1="${y+15}" x2="${x+7}" y2="${y+15}" class="${kl}"/><line x1="${x-3}" y1="${y+20}" x2="${x+3}" y2="${y+20}" class="${kl}"/>`;
const nrgSteckdose=(x,y)=>`<g><rect x="${x-20}" y="${y-20}" width="40" height="40" rx="9" class="nrg-c-r"/><circle cx="${x}" cy="${y}" r="13" class="nrg-bl"/><circle cx="${x-5}" cy="${y}" r="2.2" class="nrg-sym-f"/><circle cx="${x+5}" cy="${y}" r="2.2" class="nrg-sym-f"/><line x1="${x}" y1="${y-13}" x2="${x}" y2="${y-9}" class="nrg-pe nrg-voll"/><line x1="${x}" y1="${y+9}" x2="${x}" y2="${y+13}" class="nrg-pe nrg-voll"/></g>`;
const nrgTrafo=(x,y)=>`<circle cx="${x}" cy="${y-9}" r="13" class="nrg-c-r"/><circle cx="${x}" cy="${y+9}" r="13" class="nrg-c-r"/>`;

/* 12 · Prüfablauf: Besichtigen – Erproben – Messen – Protokoll (Max 09.12.2026: untereinander, mehr Platz, Nummern neutral) */
function nrgPruefdrei(){ const P="nrg3";
  const S=[["1","Besichtigen","Anlage aus: anschauen","auge"],["2","Erproben","Schalter, Prüftaste","hand"],["3","Messen","ohne, dann mit Spannung","mess"],["4","Protokoll","Werte, Mängel, Urteil","doc"]];
  const ic=(t,cx,cy)=>t==="auge"?`<path d="M${cx-14} ${cy} Q${cx} ${cy-12} ${cx+14} ${cy} Q${cx} ${cy+12} ${cx-14} ${cy}z" class="nrg-sym"/><circle cx="${cx}" cy="${cy}" r="4.5" class="nrg-sym-f"/>`
    :t==="hand"?`<rect x="${cx-14}" y="${cy-7}" width="28" height="14" rx="7" class="nrg-sym"/><circle cx="${cx+7}" cy="${cy}" r="4.5" class="nrg-sym-f"/>`
    :t==="mess"?`<path d="M${cx-13} ${cy+6} A14 14 0 0 1 ${cx+13} ${cy+6}" class="nrg-sym"/><line x1="${cx}" y1="${cy+6}" x2="${cx+7}" y2="${cy-5}" class="nrg-a"/><circle cx="${cx}" cy="${cy+6}" r="2.5" class="nrg-sym-f"/>`
    :`<rect x="${cx-9}" y="${cy-12}" width="18" height="24" rx="3" class="nrg-sym"/><line x1="${cx-4}" y1="${cy-4}" x2="${cx+4}" y2="${cy-4}" class="nrg-hl"/><line x1="${cx-4}" y1="${cy+1}" x2="${cx+4}" y2="${cy+1}" class="nrg-hl"/><line x1="${cx-4}" y1="${cy+6}" x2="${cx+2}" y2="${cy+6}" class="nrg-hl"/>`;
  const Y=i=>10+i*52;
  const klammer=(y1,y2,t,rot)=>`<path d="M256 ${y1} h8 V${y2} h-8" class="${rot?"nrg-a":"nrg-hl"}" fill="none"/>${t.map((z,i)=>`<text x="272" y="${(y1+y2)/2+4-(t.length-1)*7+i*14}" class="nrg-t nrg-k${rot?" nrg-a-t":""}">${z}</text>`).join("")}`;
  const svg=`<svg viewBox="0 0 360 216" role="img" aria-label="Vier Schritte untereinander: Besichtigen, Erproben, Messen, Protokoll">
  ${S.map((s,i)=>{ const y=Y(i); return `<rect x="6" y="${y}" width="240" height="44" rx="12" class="nrg-bl"/>
    <circle cx="28" cy="${y+22}" r="11" class="nrg-num"/><text x="28" y="${y+26}" class="nrg-t nrg-nr" text-anchor="middle">${s[0]}</text>
    ${ic(s[3],64,y+22)}<text x="90" y="${y+19}" class="nrg-t nrg-b2">${s[1]}</text><text x="90" y="${y+35}" class="nrg-t nrg-k">${s[2]}</text>`; }).join("")}
  ${klammer(Y(0)+6,Y(0)+38,["vor dem","Einschalten"],1)}${klammer(Y(1)+6,Y(2)+38,["Anlage in","Betrieb"],0)}${klammer(Y(3)+6,Y(3)+38,["zum","Schluss"],0)}
</svg>`;
  return nrgFig(svg,"Erst anschauen, dann ausprobieren, dann messen – und alles aufschreiben."); }

/* 13 · Reihenfolge der Messungen */
function nrgMessreihe(){ const P="nrgM";
  const z=(x,y,n,t,s,an)=>`<rect x="${x}" y="${y}" width="144" height="38" rx="10" class="nrg-c-r"/><circle cx="${x+18}" cy="${y+19}" r="10" class="nrg-num"/><text x="${x+18}" y="${y+23}" class="nrg-t nrg-nr" text-anchor="middle">${n}</text><text x="${x+34}" y="${y+16}" class="nrg-t">${t}</text><text x="${x+34}" y="${y+30}" class="nrg-t nrg-k">${s}</text>`;
  const svg=`<svg viewBox="0 0 360 230" role="img" aria-label="Erst spannungsfrei Schutzleiter und Isolation, dann unter Spannung Schleife, RCD, Drehfeld">
  <rect x="4" y="12" width="164" height="208" rx="16" class="nrg-bl"/><text x="86" y="34" class="nrg-t nrg-b2" text-anchor="middle">spannungsfrei</text>
  ${z(14,50,"1","Schutzleiter","Niederohm, ≥ 0,2 A")}${z(14,98,"2","Isolation","500 V DC gegen PE")}
  <text x="86" y="166" class="nrg-t nrg-k" text-anchor="middle">Findet Unterbrechungen</text><text x="86" y="180" class="nrg-t nrg-k" text-anchor="middle">und Kurzschlüsse, bevor</text><text x="86" y="194" class="nrg-t nrg-k" text-anchor="middle">Spannung draufkommt.</text>
  <path d="M186 82 L171 110 L180 110 L174 136 L190 104 L181 104 L187 82 Z" class="nrg-warn"/>
  <rect x="192" y="12" width="164" height="208" rx="16" class="nrg-bl"/><text x="274" y="34" class="nrg-t nrg-b2 nrg-a-t" text-anchor="middle">unter Spannung</text>
  ${z(202,50,"3","Schleife Z<tspan class='nrg-sub' dy='3'>S</tspan>","LS löst aus?",1)}${z(202,98,"4","RCD","Strom und Zeit",1)}${z(202,146,"5","Drehfeld","und Spannung",1)}
</svg>`;
  return nrgFig(svg,"Erst ohne Spannung messen, dann einschalten und weitermessen."); }

/* 14 · Niederohm: Schutzleiter durchgängig (Installation) */
function nrgNiederohm(){ const P="nrgN";
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="Messung von der Haupterdungsschiene zum Schutzkontakt jeder Steckdose">
  <defs>${nrgPfeil(P+"r","nrg-a")}</defs>
  <rect x="12" y="24" width="96" height="140" rx="10" class="nrg-bl"/><text x="60" y="42" class="nrg-t nrg-k" text-anchor="middle">Verteilung</text>
  <rect x="22" y="118" width="76" height="14" rx="3" class="nrg-pe-f"/><text x="50" y="182" class="nrg-t nrg-k nrg-pe-t" text-anchor="middle">Haupterdungs-</text><text x="50" y="195" class="nrg-t nrg-k nrg-pe-t" text-anchor="middle">schiene</text>
  <line x1="98" y1="125" x2="300" y2="125" class="nrg-pe"/><line x1="200" y1="125" x2="200" y2="92" class="nrg-pe"/><line x1="300" y1="125" x2="300" y2="92" class="nrg-pe"/>
  ${nrgSteckdose(200,70)}${nrgSteckdose(300,70)}
  <text x="200" y="38" class="nrg-t nrg-k" text-anchor="middle">Küche</text><text x="300" y="38" class="nrg-t nrg-k" text-anchor="middle">Bad</text>
  <g class="nrg-mp"><circle cx="92" cy="104" r="8"/><text x="92" y="108">A</text><circle cx="226" cy="56" r="8"/><text x="226" y="60">1</text><circle cx="326" cy="56" r="8"/><text x="326" y="60">2</text></g>
  <path d="M112 132 L190 132" class="nrg-a" marker-end="url(#${P}r)"/><text x="150" y="146" class="nrg-t nrg-k nrg-a-t" text-anchor="middle">≥ 0,2 A</text>
  ${nrgGeraet(110,178,150,"R<tspan class='nrg-sub' dy='3'>LO</tspan><tspan dy='-3'> · Prüfstrom ≥ 0,2 A</tspan>","Messleitung vorher nullen")}
  <path d="M110 196 C 100 190 92 150 92 112" class="nrg-ml"/><path d="M250 178 C 310 176 330 110 326 64" class="nrg-ml"/>
</svg>`;
  return nrgFig(svg,"Von der Haupterdungsschiene zum Schutzkontakt jeder Steckdose messen."); }

/* 15 · Isolationswiderstand in der Installation */
function nrgIsoAnlage(){ const P="nrgJ";
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="Isolationsmessung eines Stromkreises: L und N gebrückt gegen PE, Verbraucher getrennt">
  <rect x="12" y="24" width="86" height="140" rx="10" class="nrg-bl"/><text x="55" y="42" class="nrg-t nrg-k" text-anchor="middle">Verteilung</text>
  <rect x="30" y="56" width="50" height="26" rx="5" class="nrg-c-r"/><text x="55" y="74" class="nrg-t nrg-k" text-anchor="middle">LS aus</text>
  <line x1="80" y1="69" x2="270" y2="69" class="nrg-l"/><text x="108" y="63" class="nrg-t nrg-b">L</text>
  <line x1="98" y1="101" x2="270" y2="101" class="nrg-n"/><text x="108" y="95" class="nrg-t nrg-b nrg-n-t">N</text>
  <line x1="98" y1="133" x2="270" y2="133" class="nrg-pe"/><text x="108" y="127" class="nrg-t nrg-b nrg-pe-t">PE</text>
  <!-- Brücke L–N -->
  <line x1="160" y1="69" x2="160" y2="101" class="nrg-br nrg-ml"/><circle cx="160" cy="69" r="3.5" class="nrg-l-f"/><circle cx="160" cy="101" r="3.5" class="nrg-n-f"/><text x="166" y="89" class="nrg-t nrg-k">gebrückt</text>
  <!-- Verbraucher -->
  <g class="nrg-x"><path d="M222 60 l14 16 M236 60 l-14 16"/><path d="M222 92 l14 16 M236 92 l-14 16"/></g><text x="229" y="52" class="nrg-t nrg-k nrg-a-t" text-anchor="middle">getrennt</text>
  <rect x="270" y="50" width="78" height="96" rx="10" class="nrg-bl nrg-dash"/><text x="309" y="84" class="nrg-t nrg-k" text-anchor="middle">Geräte,</text><text x="309" y="98" class="nrg-t nrg-k" text-anchor="middle">Leuchten,</text><text x="309" y="112" class="nrg-t nrg-k" text-anchor="middle">Ableiter</text>
  ${nrgGeraet(70,180,190,"R<tspan class='nrg-sub' dy='3'>ISO</tspan><tspan dy='-3'> · 500 V DC</tspan>","Mindestwert 1 MΩ")}
  <path d="M110 180 C 120 160 160 150 160 106" class="nrg-ml"/><circle cx="200" cy="133" r="4" class="nrg-pe-f"/><path d="M220 180 C 220 164 200 156 200 137" class="nrg-ml"/>
</svg>`;
  return nrgFig(svg,"Stromkreis aus, Verbraucher ab, L und N gemeinsam gegen PE messen."); }

/* 16 · Fehlerschleife im TN-Netz */
function nrgFehlerschleife(){ const P="nrgF";
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="Fehlerstrom fließt vom Trafo über L zum Gerät, über den Körperschluss in den PE und zurück zum Trafo">
  <defs>${nrgPfeil(P+"r","nrg-a")}</defs>
  ${nrgTrafo(36,90)}<text x="36" y="52" class="nrg-t nrg-k" text-anchor="middle">Trafo</text>
  <line x1="49" y1="81" x2="132" y2="81" class="nrg-l"/><rect x="132" y="70" width="40" height="22" rx="5" class="nrg-c-r"/><text x="152" y="85" class="nrg-t nrg-k" text-anchor="middle">B16</text>
  <line x1="172" y1="81" x2="270" y2="81" class="nrg-l"/><text x="110" y="100" class="nrg-t nrg-b">L</text>
  <line x1="36" y1="112" x2="36" y2="150" class="nrg-pe"/>${nrgErde(36,150)}
  <line x1="36" y1="140" x2="270" y2="140" class="nrg-pe"/><text x="110" y="134" class="nrg-t nrg-b nrg-pe-t">PE</text>
  <rect x="250" y="56" width="96" height="104" rx="14" class="nrg-geh"/><text x="340" y="72" class="nrg-t nrg-k-t" text-anchor="end">Gerät</text>
  <path d="M270 81 l6 8 l-10 6 l10 6 l-10 6 l10 6 l-6 8" class="nrg-a-w"/><text x="282" y="112" class="nrg-t nrg-k nrg-a-t">Körper-</text><text x="282" y="125" class="nrg-t nrg-k nrg-a-t">schluss</text>
  <circle cx="270" cy="81" r="4" class="nrg-l-f"/><circle cx="270" cy="140" r="4" class="nrg-pe-f"/>
  <path d="M56 70 L258 70" class="nrg-a" marker-end="url(#${P}r)"/><path d="M258 150 L56 150" class="nrg-a" marker-end="url(#${P}r)"/>
  <text x="18" y="200" class="nrg-t nrg-b">Z<tspan class="nrg-sub" dy="3">S</tspan><tspan dy="-3"> = Trafo + L + PE</tspan></text>
  <text x="18" y="220" class="nrg-t nrg-k">B16: 230 V / 80 A = 2,875 Ω, mit ⅔-Regel 1,9167 Ω</text>
</svg>`;
  return nrgFig(svg,"Je kleiner Z_s, desto größer der Fehlerstrom und desto schneller fällt der LS."); }

/* 17 · RCD: Summenstromwandler (Max 09.12.2026: neu gezeichnet – Wandler, Auslöser, Kontakte, Verbraucher) */
function nrgRcd(){ const P="nrgD";
  const svg=`<svg viewBox="0 0 360 250" role="img" aria-label="RCD: L und N laufen durch den Summenstromwandler; fehlt Strom, weil er über PE abfließt, öffnet der Auslöser die Kontakte">
  <defs>${nrgPfeil(P+"r","nrg-a")}</defs>
  <rect x="44" y="20" width="144" height="172" rx="14" class="nrg-bl"/><text x="56" y="38" class="nrg-t nrg-b2">RCD</text>
  <ellipse cx="96" cy="84" rx="13" ry="40" class="nrg-ring"/><text x="56" y="174" class="nrg-t nrg-k">Summen-</text><text x="56" y="185" class="nrg-t nrg-k">stromwandler</text>
  <line x1="14" y1="62" x2="150" y2="62" class="nrg-l"/><line x1="14" y1="106" x2="150" y2="106" class="nrg-n"/>
  <text x="14" y="54" class="nrg-t nrg-b">L</text><text x="14" y="98" class="nrg-t nrg-b nrg-n-t">N</text>
  <!-- Kontakte -->
  <circle cx="150" cy="62" r="3" class="nrg-sym-f"/><line x1="150" y1="62" x2="172" y2="62" class="nrg-sym"/><circle cx="172" cy="62" r="3" class="nrg-sym-f"/>
  <circle cx="150" cy="106" r="3" class="nrg-sym-f"/><line x1="150" y1="106" x2="172" y2="106" class="nrg-sym"/><circle cx="172" cy="106" r="3" class="nrg-sym-f"/>
  <!-- Auslöser -->
  <path d="M108 112 Q124 120 124 132 L124 164 L132 164" class="nrg-sym"/>
  <rect x="132" y="154" width="52" height="22" rx="5" class="nrg-c-r"/><text x="158" y="169" class="nrg-t nrg-k" text-anchor="middle">Auslöser</text>
  <line x1="161" y1="154" x2="161" y2="54" class="nrg-ml"/>
  <!-- Verbraucher im Gerät -->
  <line x1="172" y1="62" x2="280" y2="62" class="nrg-l"/><line x1="280" y1="62" x2="280" y2="74" class="nrg-l"/>
  <line x1="172" y1="106" x2="280" y2="106" class="nrg-n"/><line x1="280" y1="96" x2="280" y2="106" class="nrg-n"/>
  <rect x="268" y="74" width="24" height="22" rx="3" class="nrg-c-r"/>
  <rect x="250" y="36" width="98" height="160" rx="14" class="nrg-geh"/><text x="342" y="52" class="nrg-t nrg-k-t" text-anchor="end">Gerät</text>
  <path d="M292 86 l6 -6 l6 12 l6 -12 l6 12 l6 -6 l0 14" class="nrg-a-w"/><circle cx="328" cy="100" r="3.5" class="nrg-a-f"/>
  <line x1="328" y1="100" x2="328" y2="196" class="nrg-pe nrg-voll"/><line x1="14" y1="196" x2="328" y2="196" class="nrg-pe"/><text x="14" y="188" class="nrg-t nrg-b nrg-pe-t">PE</text>
  <!-- Ströme -->
  <path d="M194 50 L242 50" class="nrg-a" marker-end="url(#${P}r)"/><text x="192" y="42" class="nrg-t nrg-k">I<tspan class="nrg-sub" dy="2">L</tspan><tspan dy="-2"> 10,03 A</tspan></text>
  <path d="M242 120 L194 120" class="nrg-hl" marker-end="url(#${P}k)"/><text x="192" y="134" class="nrg-t nrg-k">I<tspan class="nrg-sub" dy="2">N</tspan><tspan dy="-2"> 10,00 A</tspan></text>
  <path d="M316 208 L40 208" class="nrg-a" marker-end="url(#${P}r)"/><text x="178" y="224" class="nrg-t nrg-k nrg-a-t" text-anchor="middle">30 mA laufen über PE am RCD vorbei</text>
  <text x="14" y="244" class="nrg-t nrg-b2">10,03 A − 10,00 A = 0,03 A = 30 mA → aus</text>
  <defs>${nrgPfeil(P+"k","nrg-hl")}</defs>
</svg>`;
  return nrgFig(svg,"Der RCD vergleicht hin und zurück – fehlt Strom, öffnet er die Kontakte."); }

/* 18 · Drehfeld: Zeiger und Sinus (Max 09.12.2026: Strangspannung, Phasenverschiebung genauer erklären) */
function nrgDrehfeld(){ const P="nrgH"; const cx=76, cy=96, r=54; const pt=a=>[cx+r*Math.sin(a*Math.PI/180),cy-r*Math.cos(a*Math.PI/180)];
  const [a1,a2,a3]=[0,120,240].map(pt);
  const X=g=>176+g*0.48, Y=(v)=>96-v*40;   /* 0…360° auf 176…348 */
  const welle=(ph,k)=>{ let d=""; for(let g=0;g<=360;g+=6){ d+=(g?" L":"M")+X(g).toFixed(1)+" "+Y(Math.sin((g-ph)*Math.PI/180)).toFixed(1); } return `<path d="${d}" class="nrg-l${k}"/>`; };
  const svg=`<svg viewBox="0 0 360 250" role="img" aria-label="Drei Außenleiter, je 120 Grad versetzt. Strangspannung 230 Volt, Außenleiterspannung 400 Volt">
  <defs>${nrgPfeil(P+"r","nrg-a")}</defs>
  ${[[a1,"L1",""],[a2,"L2"," nrg-l2"],[a3,"L3"," nrg-l3"]].map(([p,t,k])=>`<line x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" class="nrg-l${k}"/><text x="${t==="L1"?cx+14:(cx+(p[0]-cx)*1.28).toFixed(1)}" y="${t==="L1"?cy-r+8:(cy+(p[1]-cy)*1.28+5).toFixed(1)}" class="nrg-t nrg-b" text-anchor="middle">${t}</text>`).join("")}
  <line x1="${a1[0].toFixed(1)}" y1="${a1[1].toFixed(1)}" x2="${a2[0].toFixed(1)}" y2="${a2[1].toFixed(1)}" class="nrg-hl nrg-strich"/>
  <circle cx="${cx}" cy="${cy}" r="4" class="nrg-n-f"/><text x="${cx-8}" y="${cy-2}" class="nrg-t nrg-b nrg-n-t" text-anchor="end">N</text>
  <path d="M${cx+10.4} ${cy+6} A12 12 0 0 1 ${cx-10.4} ${cy+6}" class="nrg-hl" fill="none"/><text x="${cx}" y="${cy+30}" class="nrg-t nrg-k" text-anchor="middle">120°</text>
  <text x="${cx-5}" y="${cy-30}" class="nrg-t nrg-k" text-anchor="end">230 V</text><text x="${((a1[0]+a2[0])/2+12).toFixed(0)}" y="${((a1[1]+a2[1])/2+12).toFixed(0)}" class="nrg-t nrg-k">400 V</text>
  <path d="M12 ${cy-14} A64 64 0 0 1 ${cx-34} ${cy-58}" class="nrg-a" marker-end="url(#${P}r)"/><text x="6" y="22" class="nrg-t nrg-k nrg-a-t">dreht rechts</text>
  <!-- Sinus -->
  <line x1="${X(0)}" y1="${Y(0)}" x2="${X(360)+4}" y2="${Y(0)}" class="nrg-hl"/><line x1="${X(0)}" y1="${Y(1)-8}" x2="${X(0)}" y2="${Y(-1)+8}" class="nrg-hl"/>
  ${welle(0,"")}${welle(120," nrg-l2")}${welle(240," nrg-l3")}
  <text x="${X(90)}" y="${Y(1)-6}" class="nrg-t nrg-k" text-anchor="middle">L1</text><text x="${X(210)}" y="${Y(1)-6}" class="nrg-t nrg-k" text-anchor="middle">L2</text><text x="${X(330)}" y="${Y(1)-6}" class="nrg-t nrg-k" text-anchor="middle">L3</text>
  <path d="M${X(90)} ${Y(-1)+16} L${X(210)} ${Y(-1)+16}" class="nrg-hl"/><line x1="${X(90)}" y1="${Y(-1)+11}" x2="${X(90)}" y2="${Y(-1)+21}" class="nrg-hl"/><line x1="${X(210)}" y1="${Y(-1)+11}" x2="${X(210)}" y2="${Y(-1)+21}" class="nrg-hl"/>
  <text x="${X(150)}" y="${Y(-1)+33}" class="nrg-t nrg-k" text-anchor="middle">120° = ⅓ Periode = 6,67 ms</text>
  
  <!-- Rechnung -->
  <text x="6" y="200" class="nrg-t nrg-k">Strangspannung (L – N): U<tspan class="nrg-sub" dy="2">Str</tspan><tspan dy="-2"> = 230 V</tspan></text>
  <text x="6" y="218" class="nrg-t nrg-k">Außenleiterspannung (L – L): U = √3 · U<tspan class="nrg-sub" dy="2">Str</tspan></text>
  <text x="6" y="238" class="nrg-t nrg-b2">√3 · 230 V = 398,37 V ≈ 400 V</text>
</svg>`;
  return nrgFig(svg,"Drei Spannungen, je 120° versetzt – zwischen zwei Außenleitern liegen deshalb 400 V statt 460 V."); }

/* 19 · Netzformen TN-S und TT */
function nrgNetzformen(){ const P="nrgT";
  const teil=(x,tt)=>`<g>
    ${nrgTrafo(x+24,60)}<line x1="${x+24}" y1="82" x2="${x+24}" y2="150" class="nrg-pe"/>${nrgErde(x+24,150)}
    <line x1="${x+37}" y1="51" x2="${x+150}" y2="51" class="nrg-l"/><text x="${x+46}" y="45" class="nrg-t nrg-k">L</text>
    <line x1="${x+24}" y1="94" x2="${x+150}" y2="94" class="nrg-n"/><text x="${x+46}" y="88" class="nrg-t nrg-k nrg-n-t">N</text>
    ${tt?"":`<line x1="${x+24}" y1="122" x2="${x+150}" y2="122" class="nrg-pe"/><text x="${x+46}" y="116" class="nrg-t nrg-k nrg-pe-t">PE</text>`}
    <rect x="${x+112}" y="36" width="52" height="102" rx="10" class="nrg-geh"/><text x="${x+138}" y="31" class="nrg-t nrg-k" text-anchor="middle">Kunde</text>
    ${tt?`<line x1="${x+150}" y1="122" x2="${x+150}" y2="160" class="nrg-pe"/>${nrgErde(x+150,160)}<text x="${x+124}" y="196" class="nrg-t nrg-k nrg-pe-t" text-anchor="middle">eigener Erder</text>`:""}
    <path d="${tt?`M${x+142} 128 L${x+142} 170 Q${x+90} 196 ${x+36} 170 L${x+32} 100`:`M${x+142} 128 L${x+36} 128 L${x+32} 100`}" class="nrg-a" marker-end="url(#${P}r)"/></g>`;
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="TN-S: Fehlerstrom zurück über den Schutzleiter. TT: Fehlerstrom zurück über das Erdreich">
  <defs>${nrgPfeil(P+"r","nrg-a")}</defs>
  <text x="40" y="20" class="nrg-t nrg-b" text-anchor="middle">TN-S</text><text x="220" y="20" class="nrg-t nrg-b" text-anchor="middle">TT</text>
  ${teil(8,0)}<line x1="182" y1="12" x2="182" y2="206" class="nrg-hl"/>${teil(188,1)}
  <text x="90" y="216" class="nrg-t nrg-k" text-anchor="middle">über PE: großer Strom,</text><text x="90" y="229" class="nrg-t nrg-k" text-anchor="middle">LS schaltet ab</text>
  <text x="270" y="216" class="nrg-t nrg-k nrg-a-t" text-anchor="middle">über Erde: kleiner Strom,</text><text x="270" y="229" class="nrg-t nrg-k nrg-a-t" text-anchor="middle">RCD muss abschalten</text>
</svg>`;
  return nrgFig(svg,"Der Rückweg des Fehlerstroms entscheidet, welcher Schutz wirkt."); }

/* 20 · Spannungsfall */
function nrgSpannungsfall(){ const P="nrgG"; const X=m=>70+m*9.6, Y=u=>160-(u-222)*12;
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="Spannung sinkt entlang einer 25 Meter langen Leitung von 230 auf 224,29 Volt">
  <rect x="4" y="16" width="62" height="40" rx="8" class="nrg-bl"/><text x="35" y="40" class="nrg-t nrg-k" text-anchor="middle">Verteiler</text>
  <line x1="66" y1="36" x2="${X(25)}" y2="36" class="nrg-l nrg-dick"/><text x="${X(12.5)}" y="28" class="nrg-t nrg-k" text-anchor="middle">25 m NYM 3 × 2,5 mm², 16 A</text>
  <rect x="${X(25)}" y="16" width="44" height="40" rx="8" class="nrg-bl"/><text x="${X(25)+22}" y="40" class="nrg-t nrg-k" text-anchor="middle">Gerät</text>
  <line x1="70" y1="${Y(230)-6}" x2="70" y2="${Y(222)}" class="nrg-hl"/><line x1="70" y1="${Y(222)}" x2="${X(25)+10}" y2="${Y(222)}" class="nrg-hl"/>
  ${[224,226,228,230].map(u=>`<text x="62" y="${Y(u)+4}" class="nrg-t nrg-k" text-anchor="end">${u} V</text><line x1="66" y1="${Y(u)}" x2="70" y2="${Y(u)}" class="nrg-hl"/>`).join("")}
  <line x1="70" y1="${Y(230)}" x2="${X(25)}" y2="${Y(224.29)}" class="nrg-a"/>
  <circle cx="70" cy="${Y(230)}" r="4" class="nrg-l-f"/><circle cx="${X(25)}" cy="${Y(224.29)}" r="4" class="nrg-a-f"/>
  <text x="${X(25)-4}" y="${Y(224.29)+20}" class="nrg-t nrg-a-t" text-anchor="end">224,29 V</text>
  <text x="${X(8)}" y="${Y(222)+16}" class="nrg-t nrg-k" text-anchor="middle">Leitungslänge →</text>
  <text x="18" y="200" class="nrg-t nrg-b2">ΔU = 2 · 25 m · 16 A / (56 · 2,5 mm²) = 5,7143 V</text>
  <text x="18" y="220" class="nrg-t nrg-k">5,7143 V / 230 V = 2,4845 % – unter 3 %, passt</text>
</svg>`;
  return nrgFig(svg,"Auf dem Weg zum Gerät geht Spannung verloren – je länger und dünner, desto mehr."); }

/* 21 · Messgerät richtig nutzen */
function nrgMessgeraet(){ const P="nrgE";
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="Messgerät mit Kalibrierplakette, Messspitze nach GS38 mit höchstens 4 Millimeter blanker Spitze">
  <rect x="18" y="26" width="120" height="176" rx="18" class="nrg-bl"/><rect x="32" y="42" width="92" height="46" rx="8" class="nrg-c-r"/>
  <text x="78" y="72" class="nrg-t nrg-b" text-anchor="middle">0,00 Ω</text>
  <circle cx="78" cy="128" r="24" class="nrg-c-r"/><line x1="78" y1="128" x2="92" y2="112" class="nrg-sym"/>
  <rect x="34" y="166" width="88" height="22" rx="6" class="nrg-num"/><text x="78" y="181" class="nrg-t nrg-nr" text-anchor="middle">bis 03/2027</text>
  <path d="M138 150 C 180 150 170 90 210 90" class="nrg-ml"/>
  <!-- Messspitze GS38 -->
  <rect x="210" y="80" width="80" height="20" rx="8" class="nrg-bl"/><rect x="288" y="74" width="8" height="32" rx="2" class="nrg-c-r"/>
  <rect x="296" y="86" width="26" height="8" rx="2" class="nrg-c-r"/><rect x="322" y="88" width="14" height="4" rx="1" class="nrg-sym-f"/>
  <line x1="322" y1="110" x2="336" y2="110" class="nrg-a"/><line x1="322" y1="105" x2="322" y2="115" class="nrg-a"/><line x1="336" y1="105" x2="336" y2="115" class="nrg-a"/>
  <text x="329" y="130" class="nrg-t nrg-k nrg-a-t" text-anchor="middle">max.</text><text x="329" y="143" class="nrg-t nrg-k nrg-a-t" text-anchor="middle">4 mm</text>
  <text x="292" y="66" class="nrg-t nrg-k" text-anchor="middle">Fingerschutz</text>
  <text x="250" y="120" class="nrg-t nrg-k" text-anchor="middle">Messspitze GS38</text>
  <text x="160" y="180" class="nrg-t nrg-k">Vor dem Messen:</text>
  <text x="160" y="196" class="nrg-t nrg-k">· Frist auf der Plakette prüfen</text>
  <text x="160" y="210" class="nrg-t nrg-k">· Leitungen ansehen, Isolierung heil</text>
  <text x="160" y="224" class="nrg-t nrg-k">· Messleitung nullen</text>
</svg>`;
  return nrgFig(svg,"Gültige Kalibrierung, heile Leitungen, kurze Messspitzen."); }

/* 22 · Das Prüfprotokoll */
function nrgProtokoll(){ const P="nrgO";
  const pfeil=(y,t)=>`<line x1="198" y1="${y}" x2="214" y2="${y}" class="nrg-hl"/><text x="220" y="${y+4}" class="nrg-t nrg-k">${t}</text>`;
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="Aufbau eines Prüfprotokolls"><g transform="translate(-28 0)">
  <rect x="40" y="10" width="180" height="218" rx="8" class="nrg-c-r"/>
  <rect x="52" y="22" width="156" height="26" rx="4" class="nrg-bl"/><text x="60" y="39" class="nrg-t nrg-k">Kunde · Anlage · Datum</text>
  <rect x="52" y="54" width="156" height="18" rx="4" class="nrg-bl"/><text x="60" y="67" class="nrg-t nrg-k">Prüfer · Messgerät</text>
  <line x1="52" y1="86" x2="208" y2="86" class="nrg-hl"/>
  <text x="56" y="100" class="nrg-t nrg-k">Messung</text><text x="132" y="100" class="nrg-t nrg-k">Wert</text><text x="172" y="100" class="nrg-t nrg-k">Grenze</text>
  ${[0,1,2,3].map(i=>`<line x1="52" y1="${108+i*16}" x2="208" y2="${108+i*16}" class="nrg-gr"/><rect x="56" y="${111+i*16}" width="60" height="8" rx="2" class="nrg-gr-f"/><rect x="132" y="${111+i*16}" width="26" height="8" rx="2" class="nrg-gr-f"/><rect x="172" y="${111+i*16}" width="26" height="8" rx="2" class="nrg-gr-f"/>`).join("")}
  <rect x="52" y="178" width="70" height="18" rx="4" class="nrg-a-f" opacity=".2"/><text x="58" y="191" class="nrg-t nrg-k nrg-a-t">Mängel</text>
  <rect x="128" y="178" width="80" height="18" rx="4" class="nrg-pe-f" opacity=".2"/><text x="134" y="191" class="nrg-t nrg-k nrg-pe-t">bestanden</text>
  <path d="M60 216 q10 -12 20 0 t20 0 t20 -4" class="nrg-sym"/><line x1="52" y1="220" x2="208" y2="220" class="nrg-hl"/></g>
  ${pfeil(35,"wer, wo, wann")}${pfeil(63,"womit gemessen")}${pfeil(132,"jeder Wert mit Grenzwert")}${pfeil(187,"Urteil, nächste Frist")}${pfeil(216,"Unterschrift")}
</svg>`;
  return nrgFig(svg,"Ohne Protokoll keine Prüfung – jeder Wert steht neben seinem Grenzwert."); }

/* 23 · Schutzklassen I, II, III */
function nrgSchutzklassen(){ const P="nrgK1";
  const nsub=s=>s.replace(/_([A-Z]+)/,"<tspan class='nrg-sub' dy='3'>$1</tspan><tspan dy='-3'></tspan>");
  const sp=(x,t,ic,z)=>`<rect x="${x}" y="14" width="108" height="210" rx="14" class="nrg-bl"/><text x="${x+54}" y="38" class="nrg-t nrg-b" text-anchor="middle">${t}</text>${ic}${z.map((s,i)=>`<text x="${x+54}" y="${136+i*15}" class="nrg-t nrg-k" text-anchor="middle">${nsub(s)}</text>`).join("")}`;
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="Symbole der Schutzklassen I, II und III mit den wichtigsten Grenzwerten">
  ${sp(6,"SK I",`<circle cx="60" cy="82" r="27" class="nrg-sym nrg-sk"/><line x1="60" y1="64" x2="60" y2="82" class="nrg-sym nrg-sk"/><line x1="44" y1="82" x2="76" y2="82" class="nrg-sym nrg-sk"/><line x1="49" y1="90" x2="71" y2="90" class="nrg-sym nrg-sk"/><line x1="54" y1="98" x2="66" y2="98" class="nrg-sym nrg-sk"/>`,["Schutzleiter","Schuko-Stecker","R_PE ≤ 0,3 Ω","R_ISO ≥ 1 MΩ","I_PE ≤ 3,5 mA"])}
  ${sp(126,"SK II",`<rect x="154" y="56" width="52" height="52" class="nrg-sym nrg-sk"/><rect x="166" y="68" width="28" height="28" class="nrg-sym nrg-sk"/>`,["schutzisoliert","Eurostecker","R_ISO ≥ 2 MΩ","I_B ≤ 0,5 mA",""])}
  ${sp(246,"SK III",`<path d="M300 52 L330 82 L300 112 L270 82z" class="nrg-sym nrg-sk"/><path d="M287 70 H313 M287 94 H313 M292 70 V94 M300 70 V94 M308 70 V94" class="nrg-sym nrg-sk"/>`,["Schutzklein-","spannung","R_ISO ≥ 0,25 MΩ","",""])}
</svg>`;
  return nrgFig(svg,"Am Typenschild-Symbol erkennst du, wie das Gerät geschützt ist und was du misst."); }

/* 24 · Messverfahren für Ableitströme */
function nrgAbleitverfahren(){ const P="nrgV2";
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="Direktes Verfahren, Differenzstromverfahren und Ersatz-Ableitstromverfahren im Vergleich">
  <defs>${nrgPfeil(P+"r","nrg-a")}</defs>
  ${[["Direkt","Gerät isoliert aufstellen,|Strom im PE messen"],["Differenzstrom","Zange um L und N,|Gerät läuft an Netzspannung"],["Ersatz-Ableitstrom","kleine Prüfspannung,|L und N gebrückt"]].map(([t,s],i)=>{ const y=14+i*74;
    return `<rect x="6" y="${y}" width="348" height="66" rx="12" class="nrg-bl"/><text x="18" y="${y+22}" class="nrg-t nrg-b2">${t}</text>${s.split("|").map((z,j)=>`<text x="18" y="${y+40+j*14}" class="nrg-t nrg-k">${z}</text>`).join("")}
    <rect x="290" y="${y+10}" width="52" height="46" rx="8" class="nrg-geh"/>
    <line x1="206" y1="${y+22}" x2="290" y2="${y+22}" class="nrg-l"/><line x1="206" y1="${y+36}" x2="290" y2="${y+36}" class="nrg-n"/><line x1="206" y1="${y+50}" x2="290" y2="${y+50}" class="nrg-pe"/>
    ${i===0?`<circle cx="240" cy="${y+50}" r="9" class="nrg-c-r"/><text x="240" y="${y+54}" class="nrg-t nrg-k" text-anchor="middle">A</text>`
      :i===1?`<ellipse cx="240" cy="${y+29}" rx="9" ry="16" class="nrg-zange"/>`
      :`<line x1="226" y1="${y+22}" x2="226" y2="${y+36}" class="nrg-br nrg-ml"/><circle cx="252" cy="${y+43}" r="9" class="nrg-c-r"/><text x="252" y="${y+47}" class="nrg-t nrg-k" text-anchor="middle">~</text>`}`; }).join("")}
</svg>`;
  return nrgFig(svg,"Drei Wege zum Ableitstrom – das Verfahren steht mit im Protokoll."); }

/* 25 · Geräteprüfung Schritt für Schritt */
function nrgGeraeteablauf(){ const P="nrgW2";
  const Z=["Besichtigen","Schutzleiter","Isolation","Schutzleiterstrom","Berührungsstrom","Sichere Trennung","Aufschriften","Funktion","Bewerten, Protokoll"], bed=[0,1,0,1,1,1,0,0,0];
  const z=(t,i)=>{ const sp=i<5?0:1, j=i<5?i:i-5, x=sp?186:8, y=8+j*42; return `<rect x="${x}" y="${y}" width="166" height="34" rx="10" class="nrg-bl${bed[i]?" nrg-dash":""}"/>
    <circle cx="${x+18}" cy="${y+17}" r="10" class="${bed[i]?"nrg-gr-f":"nrg-num"}"/><text x="${x+18}" y="${y+21}" class="nrg-t nrg-nr" text-anchor="middle">${i+1}</text><text x="${x+36}" y="${y+21}" class="nrg-t">${t}</text>`; };
  const svg=`<svg viewBox="0 0 360 226" role="img" aria-label="Neun Prüfschritte der Geräteprüfung">
  ${Z.map(z).join("")}
  <circle cx="196" cy="186" r="6" class="nrg-num"/><text x="208" y="190" class="nrg-t nrg-k">immer</text>
  <rect x="190" y="202" width="12" height="12" rx="3" class="nrg-bl nrg-dash"/><text x="208" y="212" class="nrg-t nrg-k">je nach Gerät</text>
</svg>`;
  return nrgFig(svg,"Neun Schritte, immer in dieser Reihenfolge – fällt einer durch, ist das Gerät durch."); }

/* 26 · Netzverbund: Parallelweg über den Schirm */
function nrgNetzverbund(){ const P="nrgX";
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="Der Schirm der Netzwerkleitung bildet einen Parallelweg zum Schutzleiter">
  <defs>${nrgPfeil(P+"r","nrg-a")}</defs>
  <rect x="110" y="40" width="100" height="90" rx="12" class="nrg-geh"/><text x="160" y="60" class="nrg-t nrg-k-t" text-anchor="middle">PC (SK I)</text>
  <rect x="262" y="56" width="78" height="44" rx="8" class="nrg-bl"/><text x="301" y="82" class="nrg-t nrg-k" text-anchor="middle">Switch</text>
  <line x1="326" y1="100" x2="326" y2="140" class="nrg-pe"/>${nrgErde(326,140)}<text x="334" y="124" class="nrg-t nrg-k nrg-pe-t">PE</text>
  <line x1="210" y1="78" x2="262" y2="78" class="nrg-l nrg-dick"/><text x="240" y="70" class="nrg-t nrg-k" text-anchor="middle">LAN</text>
  <line x1="40" y1="110" x2="110" y2="110" class="nrg-pe"/><g class="nrg-x"><path d="M68 102 l14 16 M82 102 l-14 16"/></g><text x="75" y="96" class="nrg-t nrg-k nrg-a-t" text-anchor="middle">PE ab!</text>
  <rect x="14" y="96" width="26" height="28" rx="6" class="nrg-c-r"/><text x="27" y="88" class="nrg-t nrg-k" text-anchor="middle">Stecker</text>
  <path d="M214 90 L256 90" class="nrg-a nrg-strich" marker-end="url(#${P}r)"/><text x="216" y="112" class="nrg-t nrg-k nrg-a-t">Parallelweg</text><text x="216" y="125" class="nrg-t nrg-k nrg-a-t">über den Schirm</text>
  ${nrgGeraet(40,176,180,"R<tspan class='nrg-sub' dy='3'>PE</tspan><tspan dy='-3'> = 0,12 Ω ?</tspan>","sieht gut aus – ist es nicht")}
  <path d="M60 176 C 40 160 27 150 27 126" class="nrg-ml"/><path d="M200 176 C 210 160 190 140 170 128" class="nrg-ml"/>
</svg>`;
  return nrgFig(svg,"Erst alle Daten- und Signalleitungen abziehen, dann den Schutzleiter messen."); }

/* 27 · Besichtigen: worauf schauen */
function nrgBesichtigen(){ const P="nrgB";
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="Unterverteilung mit markierten Prüfpunkten für die Besichtigung">
  <rect x="14" y="14" width="168" height="208" rx="12" class="nrg-bl"/>
  ${[0,1,2].map(r=>`<rect x="26" y="${40+r*48}" width="144" height="34" rx="4" class="nrg-c-r"/>${[0,1,2,3,4,5].map(i=>`<rect x="${32+i*23}" y="${44+r*48}" width="17" height="26" rx="2" class="nrg-gr-f"/>`).join("")}<rect x="26" y="${76+r*48}" width="144" height="6" rx="2" class="nrg-hl" fill="none"/>`).join("")}
  <rect x="118" y="${44+48}" width="17" height="26" rx="2" fill="#7A3E1D"/>
  <rect x="26" y="186" width="144" height="12" rx="3" class="nrg-pe-f"/><rect x="26" y="202" width="144" height="10" rx="3" class="nrg-n-f"/>
  <g class="nrg-mp"><circle cx="176" cy="79" r="8"/><text x="176" y="83">1</text><circle cx="140" cy="100" r="8"/><text x="140" y="104">2</text><circle cx="176" cy="192" r="8"/><text x="176" y="196">3</text><circle cx="20" cy="30" r="8"/><text x="20" y="34">4</text><circle cx="98" cy="30" r="8"/><text x="98" y="34">5</text></g>
  ${[["1","Stromkreise beschriftet?"],["2","Verfärbt, verschmort?"],["3","PE und N fest, markiert?"],["4","Abdeckung vollständig?"],["5","Plan und letztes Protokoll da?"]].map(([n,t],i)=>`<g class="nrg-mp"><circle cx="204" cy="${44+i*36}" r="8"/><text x="204" y="${48+i*36}">${n}</text></g><text x="218" y="${48+i*36}" class="nrg-t nrg-k">${t}</text>`).join("")}
</svg>`;
  return nrgFig(svg,"Die meisten Mängel findet man mit den Augen, bevor ein Messgerät dran ist."); }

/* 28 · Prüffristen DGUV V3 */
function nrgFristen(){ const P="nrgZ2"; const X=m=>140+m*4.3;
  const B=[["Anlagen, ortsfest","4 Jahre",48,0],["besondere Räume","1 Jahr",12,0],["Geräte, Richtwert","6 Monate",6,1],["Geräte auf Baustellen","3 Monate",3,1],["RCD-Taste, stationär","6 Monate",6,2]];
  const svg=`<svg viewBox="0 0 360 236" role="img" aria-label="Prüffristen als Balken: 4 Jahre, 1 Jahr, 6 Monate, 3 Monate">
  ${[0,12,24,36,48].map(m=>`<line x1="${X(m)}" y1="20" x2="${X(m)}" y2="196" class="nrg-gr"/><text x="${X(m)}" y="212" class="nrg-t nrg-k" text-anchor="middle">${m/12} J</text>`).join("")}
  ${B.map(([t,f,m,k],i)=>{ const y=28+i*34; return `<text x="132" y="${y+15}" class="nrg-t nrg-k" text-anchor="end">${t}</text><rect x="${X(0)}" y="${y}" width="${(m*4.3).toFixed(1)}" height="22" rx="6" class="${k===0?"nrg-num":k===1?"nrg-gr-f":"nrg-a-f"}"/>${m>=24?`<text x="${X(m)-8}" y="${y+15}" class="nrg-t nrg-b2" style="fill:var(--surface)" text-anchor="end">${f}</text>`:`<text x="${X(m)+6}" y="${y+15}" class="nrg-t nrg-b2">${f}</text>`}`; }).join("")}
  <text x="12" y="232" class="nrg-t nrg-k">Richtwerte nach DGUV V3 – die Frist legt der Unternehmer fest.</text>
</svg>`;
  return nrgFig(svg,"Wie oft geprüft wird – Anlagen selten, Geräte auf Baustellen oft."); }

Object.assign(HB_BILD,{pruefdrei:nrgPruefdrei,messreihe:nrgMessreihe,niederohm:nrgNiederohm,isoanlage:nrgIsoAnlage,fehlerschleife:nrgFehlerschleife,rcd:nrgRcd,drehfeld:nrgDrehfeld,netzformen:nrgNetzformen,spannungsfall:nrgSpannungsfall,messgeraet:nrgMessgeraet,protokoll:nrgProtokoll,schutzklassen:nrgSchutzklassen,ableitverfahren:nrgAbleitverfahren,geraeteablauf:nrgGeraeteablauf,netzverbund:nrgNetzverbund,besichtigen:nrgBesichtigen,fristen:nrgFristen});
