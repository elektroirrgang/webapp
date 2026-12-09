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
    <circle cx="36" cy="${y+16}" r="10" class="${z[3]?"nrg-pe-f":"nrg-gr-f"}"/><text x="36" y="${y+20}" class="nrg-t nrg-nr" text-anchor="middle">${z[0]}</text>
    <text x="54" y="${y+14}" class="nrg-t">${z[1]}</text><text x="54" y="${y+27}" class="nrg-t nrg-k">${z[2]}</text>
    ${i<4?`<line x1="36" y1="${y+32}" x2="36" y2="${y+40}" class="nrg-hl"/>`:""}</g>`; };
  const svg=`<svg viewBox="0 0 360 214" role="img" aria-label="Prüfschritte an Maschinen in fester Reihenfolge">
  ${Z.map(zeile).join("")}
  <circle cx="290" cy="20" r="6" class="nrg-pe-f"/><text x="302" y="24" class="nrg-t nrg-k">immer</text>
  <rect x="284" y="54" width="12" height="12" rx="3" class="nrg-bl nrg-dash"/><text x="302" y="64" class="nrg-t nrg-k">je nach</text><text x="302" y="77" class="nrg-t nrg-k">Maschine</text>
  <text x="284" y="128" class="nrg-t nrg-k">Erstprüfung:</text><text x="284" y="141" class="nrg-t nrg-b2">Hersteller</text>
  <text x="284" y="170" class="nrg-t nrg-k">Wiederholung:</text><text x="284" y="183" class="nrg-t nrg-b2">Betreiber</text>
</svg>`;
  return nrgFig(svg,"Die Prüfschritte an einer Maschine – grün immer, gestrichelt je nach Maschine."); }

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
