/* ===== Normen & Regeln: Schaubilder und Messschaltungen (08.12.2026) =====
   Eigene Zeichnungen (keine Normbilder). Im Artikeltext steht der Platzhalter allein in einer Zeile,
   z. B. „[[ableitstrom]]“ – hbMd setzt dann das Bild ein (HB_BILD, nur Kleinbuchstaben im Namen).
   Farben kommen aus CSS-Variablen (.nrg in felder.css), damit Hell- und Dunkelmodus stimmen:
   L = Text-Farbe, PE = grün, N = blau, Strompfade = rot. */

const nrgPfeil=(id,kl)=>`<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" class="${kl}-f"/></marker>`;
const nrgFig=(svg,titel,txt)=>`<figure class="hbx nrg">${svg}<figcaption><b>${titel}</b>${txt?`<span>${txt}</span>`:""}</figcaption></figure>`;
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
  return nrgFig(svg,"Betriebsbedingte Ableitströme","Der Netzfilter hat zwischen L und PE sowie zwischen N und PE je einen Kondensator. Über beide fließt im normalen Betrieb ein kleiner Strom zum Schutzleiter. Schaltnetzteile und Umrichter erzeugen hochfrequente Anteile, die das noch verstärken. Ist der PE unterbrochen, sucht sich dieser Strom den Weg über das Gehäuse und den Menschen."); }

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
  return nrgFig(svg,"Prüfung 1: Schutzleiter durchgängig?","Gemessen wird bei ausgeschalteter Maschine von der PE-Klemme der Einspeisung zu jedem relevanten Körper (Messpunkte 1, 2, 3 …). Der Messstrom fließt nur über den Schutzleiter. Der Messwert muss zu Länge und Querschnitt des Schutzleiters passen."); }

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
  return nrgFig(svg,"Prüfung 2: Schaltet die Absicherung schnell genug ab?","Die rote Schleife ist der Weg des Fehlerstroms: von der Verteilung über den Außenleiter bis zum Fehler und über den Schutzleiter zurück. Gemessen wird unter Spannung zwischen L und PE an der ungünstigsten Stelle, und zwar erst, wenn Prüfung 1 bestanden ist."); }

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
  return nrgFig(svg,"Isolationswiderstand der Hauptstromkreise","Die Maschine ist freigeschaltet, Sicherungen sind gezogen und der N ist aufgetrennt. Alle aktiven Leiter werden gebrückt und mit 500 V DC gegen das Schutzleitersystem gemessen. Bauteile, die diese Spannung nicht vertragen, werden vorher abgeklemmt."); }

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
  return nrgFig(svg,"Differenzstrom: Messung mit der Zange im laufenden Betrieb","Die Zange umfasst alle aktiven Leiter, also L1, L2, L3 und N, aber nicht den PE. Hin- und Rückstrom heben sich auf. Angezeigt wird nur, was über PE oder Erde abfließt. Steigt dieser Wert von Prüfung zu Prüfung, lässt die Isolation nach."); }

Object.assign(HB_BILD,{ableitstrom:nrgAbleitstrom,maschinepe:nrgMaschinePe,maschineschleife:nrgMaschineSchleife,maschineiso:nrgMaschineIso,maschinezange:nrgMaschineZange});
