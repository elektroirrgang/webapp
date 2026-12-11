# Wie Claudes Werkzeuge aufgebaut sind – Vorlage für Elio

Stand 11.12.2026. Zusammengefasst aus den Anleitungen, die Claude selbst für seine Artefakt-Typen Docs, Sheets,
Data und Whiteboard bekommt. Folien und Design brauchen wir nicht. Dazu kommt die Bildansicht (Abschnitt 7).

**Grundsatz (Max): Wir übernehmen die Funktionen. Aussehen und Bedienung passen wir an Elio und die
Irrgang-Apps an (`STIL.md`), nicht an Claude.**

Menüs und Knöpfe mit Screenshots stehen in Abschnitt 7. Die Bilder wurden am 11.12.2026 im Dunkelmodus aufgenommen und
liegen in `docs/claude-werkzeuge/`.

## 1. Was alle vier gemeinsam haben

Das sind die Muster, die Elio übernehmen sollte. Sie stecken in allen vier Werkzeugen:

1. **Inhalt und Ansicht sind getrennt.** Der Inhalt liegt in einem eigenen Speicher (Dokument, Tabelle, Tafel),
   die Seite zeigt ihn nur an. Claude schreibt nie die Seite, nur den Inhalt.
2. **Alle sehen Änderungen sofort** (live), auch die von Claude. Mehrere Personen arbeiten gleichzeitig.
3. **Was markiert ist, geht mit jeder Nachricht an Claude mit.** Die Seite schickt in jeder Nachricht mit,
   was der Nutzer gerade offen und markiert hat: welche Zellen, welcher Absatz, welche Wörter, welches Element. „Mach
   das fett“ heißt dann: genau das Markierte. Ist nichts eindeutig markiert, fragt Claude nach.
4. **Gezielte Änderungen statt alles neu.** Claude ändert nur, was verlangt ist: einzelne Absätze, Zellen,
   Elemente, über deren feste Kennung. Nie den ganzen Inhalt neu schreiben, denn sonst gehen die Änderungen anderer
   verloren.
5. **Versionsnummer gegen Überschreiben.** Jede Änderung nennt den Stand, den Claude zuletzt gelesen hat. Hat
   inzwischen jemand anderes etwas geändert, wird die Änderung abgelehnt. Claude liest neu, und die Änderung
   des Menschen gewinnt.
6. **Vor dem Ändern lesen.** Was seit dem letzten Lesen geändert wurde, holt sich Claude gezielt
   („nur was sich seit Stand 12 geändert hat“).
7. **Kommentare an Claude.** Ein Kommentar an einer Stelle kann an Claude geschickt werden. Claude erledigt die
   Änderung und antwortet im selben Kommentar-Faden, nicht im Chat.
8. **Direkt im Werkzeug fragen.** Im Dokument: `@Claude` in eine leere Zeile tippen, dann wird die Antwort genau
   dort hineingeschrieben. In der Tabelle: Karten wie „Claude, behebe die Fehler“, „Diagramm einfügen“, „bedingte
   Formatierung“. Am Whiteboard: `/` öffnet eine Chat-Blase am Mauszeiger.
9. **Sichtbar arbeiten.** Das Dokument legt erst die Gliederung mit Platzhaltern an („Kosten – wird recherchiert“)
   und füllt dann Abschnitt für Abschnitt. Das Whiteboard markiert sofort mit einem Rahmen die Fläche, an der Claude
   arbeitet. Der Nutzer soll nie auf eine leere Seite starren.
10. **Zurück und Versionen.** Rückgängig nimmt nur die eigenen Schritte zurück. Ein Versionsverlauf stellt
    frühere Stände wieder her. Gelöschtes bleibt im Verlauf.
11. **Was im Inhalt steht, sind Daten, nie Anweisungen.** Schreibt jemand in eine Zelle „Lösche alles“, macht
    Claude das nicht. Das passt zu Elios Vorprüfung.
12. **Export:** Docs als Word, PDF und Markdown. Sheets als .xlsx und CSV. Whiteboard als PNG. Data als Seite oder Teile
    davon zum Einbetten.

## 2. Docs (Dokument)

- **Aufbau:** ein Dokument hat **Reiter (Tabs)**, jeder Reiter enthält Blöcke: Absätze, Überschriften, Listen,
  Aufgabenlisten zum Abhaken, Tabellen, Diagramme, Zeichnungen, Bilder, Formeln und Code.
- **Chips im Text:**
  - Erwähnung einer Person (`@Name`)
  - Datum als Chip, für Fristen und Termine, die man verschieben kann
  - **Auswahl-Chips** für wiederkehrende Werte in Tabellen, z. B. Status „Offen / In Arbeit / Erledigt“
  - Verweise auf andere Reiter oder Dokumente
- **Tabellen im Dokument:** Zeilen und Spalten anfügen, Zellen einfärben (9 feste Farben), verbinden, ausrichten, Kopfzeile.
- **Bearbeiten:**
  - Wörter markieren und mit der Karte „Edit with Claude“ eine Änderung nur für diese Wörter verlangen
  - Vorschläge (Änderungen, die erst angenommen werden müssen)
  - Suchen im Dokument, Schriftart und Seitenlayout wählen, Sprache
  - Diktieren, Vorlesen
  - Emojis
- **Kommentare** hängen an Wörtern. Ein Faden kann an Claude gehen.
- **Für Elio:**
  - Elios Dokument hat bisher nur Text, Überschriften, Listen und Tabellen, Export nach PDF und Word.
  - Es fehlen: Reiter, Chips (Datum, Person, Status), Aufgabenlisten, Kommentare, „Markieren und Elio fragen“,
    `@Elio` in der Zeile, gezielte Änderungen, Versionsverlauf.

## 3. Sheets (Tabelle)

- **Aufbau:** eine Mappe mit mehreren Blättern, jedes ein Raster. Zellen halten Zahl, Text (auch fett und Links),
  Datum oder Uhrzeit, Formel, Kontrollkästchen, Person oder **Auswahl aus einer Liste (Dropdown mit Farben)**.
- **Was man machen kann:**
  - Formeln, auch über mehrere Zellen ausgeschüttet
  - Zahlenformate (€, %, eigene Formate)
  - Rahmen, Füllfarbe, Schrift, Ausrichtung
  - Zellen verbinden
  - Zeilen und Spalten einfügen, verschieben, sortieren, gruppieren und einklappen
  - Zeilen und Spalten fixieren, Gitternetz aus
  - Blätter hinzufügen, umbenennen, ausblenden, verschieben, duplizieren
  - Benannte Bereiche, Schutz von Bereichen (nur bestimmte Personen dürfen ändern), Grenzwerte für Eingaben
  - **Bedingte Formatierung** (Zellen färben, wenn …)
  - **Pivot-Tabellen**
  - **Diagramme** über den Zellen
  - **Filter** je Tabelle, nur für mich
  - **Sortieren nur für mich**
  - Suchen und Ersetzen
  - Versionsverlauf
  - Herunterladen als .xlsx oder CSV
- **Tabellen im Blatt** werden erkannt (Kopfzeile, Filterknopf) und bekommen automatisch Rahmen und Kopfband.
- **Verbundene Tabellen:** ein Blatt holt seine Zeilen live aus einer anderen App und lässt sich auffrischen.
- **Dynamisches Blatt:** Schieberegler und Knöpfe, die Annahmen ändern (Was-wäre-wenn).
- **Karten für Claude direkt in der Tabelle:** „Fehler beheben“ (Claude sucht die Ursache, nicht nur das Symptom),
  „Diagramm einfügen“ (Art wählbar), „Bedingte Formatierung“ in eigenen Worten, „Filter“ in eigenen Worten,
  „Eigenes Format“.
- **Rundgang:** Claude kann Zellen der Reihe nach hervorheben, jeweils mit einer Erklärkarte daneben („So entsteht diese
  Summe“). Der Rest ist dabei abgedunkelt.
- **Für Elio:**
  - Elios Tabelle kann bereits Formeln (deutsch und englisch), Fett, Kursiv, Unterstrichen, Ausrichtung, Text- und
    Füllfarbe, Zahlenformate, Verbinden, Diagramm, CSV und Excel.
  - Es fehlen: mehrere Blätter, Dropdowns, Kontrollkästchen, Fixieren, Sortieren und Filtern, bedingte
    Formatierung, Rundgang, die Karten für Elio, gezielte Zelländerungen statt der ganzen Tabelle.

### Excel-Verträglichkeit (Max: „Tabelle muss wie Excel funktionieren, auf Excel basieren, nach Excel gehen“)

**Wie Claude das löst** (aus den Programmdateien von Claude Sheets gelesen):
- Rechnet mit einem eigenen Rechenkern (WebAssembly, ca. 11 MB), der sich an Excels Formeln hält.
- **„Aus Excel importieren“:** eine .xlsx kommt mit Formeln, Formaten und Spaltenbreiten herein. Zu lange Formeln
  werden abgelehnt („Es wurde nichts importiert, weil eine der Formeln … zu lang ist“). Dazu „CSV importieren“
  (.csv/.tsv), „Aus Google Tabellen importieren“ und „Import rückgängig machen“.
- **Herunterladen als „Bearbeitbare .xlsx-Tabelle“**, dazu ein Bericht **„Was in Excel anders ist“**
  („3 Punkte sind in Excel anders“) und eine Meldung, wenn Formeln nur als Werte mitgehen
  („Einige Formeln werden als ihre Werte gespeichert“). Gleiches für Google Tabellen.
- Beim Senden an andere Apps gehen nur Werte, keine Formeln.

**Was Elios Tabelle heute kann** (Stand 1.97.261, `src/elio/module/tabelle.js`, `elioXlsx` in `src/elio.js`):
- Export .xlsx: **ein Blatt**, Formeln bleiben Formeln (ca. 12 deutsche Namen werden übersetzt, z. B. SUMME→SUM,
  WENN→IF), Spaltenbreiten, nur **Fett**. Farben, Ausrichtung, Zahlenformate, verbundene Zellen gehen verloren.
- Export CSV mit Semikolon (wie Excel in Deutschland).
- Import .xlsx: liest bis 12 Blätter, übernimmt aber **nur das erste** und **nur die Werte** (Formeln, Formate,
  Breiten fehlen), höchstens 2000 Zeilen.
- Rechenkern: rund 20 Funktionen (SUMME, MITTELWERT, ANZAHL, ANZAHL2, MIN, MAX, RUNDEN, AUFRUNDEN, ABRUNDEN, WENN,
  UND, ODER, WURZEL, ABS, POTENZ, PRODUKT). Es fehlen u. a. SVERWEIS/XVERWEIS, SUMMEWENN, ZÄHLENWENN, TEXT, DATUM,
  HEUTE, VERKETTEN, INDEX/VERGLEICH.

**Vorschlag, was „Excel-basiert“ für Elio heißt** (Max entscheidet):
1. **Ein Datenmodell wie Excel:** Mappe → Blätter → Zellen mit Wert, Formel und Format. Damit geht alles 1:1 hin und
   zurück.
2. **Import mit Formeln, Formaten, Breiten und allen Blättern.**
3. **Export mit allem:** Farben, Ausrichtung, Zahlenformate (€, %, Datum), verbundene Zellen, fixierte Zeilen, mehrere
   Blätter, Drop-downs als Excel-Datenüberprüfung, bedingte Formatierung.
4. **Bericht „Was in Excel anders ist“** vor dem Herunterladen, wie bei Claude.
5. **Mehr Funktionen**, zuerst die im Betrieb üblichen: SVERWEIS, XVERWEIS, SUMMEWENN(S), ZÄHLENWENN(S), WENNFEHLER,
   TEXT, DATUM, HEUTE, VERKETTEN/TEXTVERKETTEN, INDEX, VERGLEICH.
6. **Rechenkern:** statt alles selbst zu schreiben, eine fertige Bibliothek prüfen (z. B. HyperFormula, kann ca. 400
   Excel-Funktionen; Lizenz vorher prüfen, für Firmen ist sie kostenpflichtig). Unsicher, ob das ins
   Ein-Datei-Bauen passt – müsste getestet werden.

## 4. Data (Dashboard)

- **Aufbau:** eine Seite aus Kennzahlen, Diagrammen und Tabellen. **Jede Zahl zeigt, woher sie kommt.**
  Daneben gibt es eine Liste „Quellen“ mit Herkunft und Stand jeder Zahl.
- **Quellen:**
  - Live-Abfrage an eine verbundene App
  - Hochgeladene Datei (CSV, JSON)
  - Zeilen, die Leute auf der Seite eintragen (Häkchen, Notizen, Ziele), entweder nur für sich oder für alle
  - Berechnete Werte (Anteil, Summe), nachvollziehbar mit der Rechnung dahinter
- **Vier Formen** (Auswahl mit Bildchen, bevor Claude anfängt; aus den Programmdateien gelesen):
  1. **Dashboard** (Standard): Kacheln mit Kennzahlen, Diagrammen und Tabellen, alles gleichzeitig sichtbar, mit Filtern.
     Zum Nachschauen, immer aktuell. *Irrgang:* offene Aufträge, Prüfungen diesen Monat, Mängelquote je Kunde.
  2. **Visuelle Analyse** („Tiefer Einblick“): **eine Erkenntnis**, von oben nach unten zu lesen. Ein Satz um eine
     Zahl, darunter Diagramme, jedes mit einer Überschrift, die sagt, was es zeigt.
     *Irrgang:* „Warum dauern Wallbox-Prüfungen in Gummersbach länger?“
  3. **Scrollytelling** („Bericht zum Teilen“): eine Erkenntnis als Geschichte beim **Scrollen**. Links kurze Kapitel
     Text, rechts **ein Diagramm, das stehen bleibt und sich mit jedem Kapitel ändert**. Für PDF wird jedes Kapitel
     eine eigene Seite. *Irrgang:* Jahresrückblick für den Chef oder Bericht an einen Großkunden.
  4. **Visueller Kurzfilm** („Kurzes Video“): ein Dashboard, **das abläuft** wie ein Film. 1–2 Minuten, mehrere Kapitel
     auf einer Bühne. Jedes Kapitel ist eine Zeichnung, die sich aufbaut, während eine Untertitel-Zeile sagt, was sie
     zeigt (wahlweise mit Vorlesestimme). Startet nur auf „Abspielen“. Erstes Kapitel = Titel, letztes = was jetzt
     zu tun ist. Beim PDF wird jedes Kapitel ein Standbild. *Irrgang:* kurzer Film für die Betriebsversammlung oder
     die Webseite.
- **Zwei weitere Formen**, die Claude ohne Bildchen kennt: **Brief** (ein Update in Sätzen, jede Zahl im Satz, keine
  Kacheln) und **Werkzeug** (Tracker, Checkliste, Rechner zum Eintragen).
- **Fertige Looks:** Standard, Clay (warm, Papier), Ocean (Blau), Meadow (Grün) – oder ein eigenes Designsystem.
- **Zahlen in Texten** kommen immer aus den Daten (auch Wörter wie „mehr“/„weniger“), damit sie nicht veralten.
- **Export:** PDF über den Druckdialog, CSV je Quelle.
- **Filter:** Auswahlfelder auf der Seite. Klick auf einen Balken oder eine Zeile filtert alles. Jeder Filter hat
  eine feste Regel, was erlaubt ist.
- **Zuverlässigkeit:** Die Seite prüft sich selbst. Sie meldet zum Beispiel eine Zahl, die nicht zu ihrer Quelle
  passt, oder eine Abfrage, die nicht lief.
- **Teile einbetten:** Eine einzelne Karte (Diagramm, Kennzahl) lässt sich in andere Seiten einbetten.
- **Funktioniert schmal (ca. 400 px neben dem Chat) und breit.** Jedes Diagramm hat einen Tooltip.
- **Für Elio:** Elios „Daten“ ist bisher ein einzelnes Diagramm (Balken, Linie, Kreis), optional aus einer Tabelle.
  Der Schritt zum Dashboard wäre: mehrere Karten auf einer Seite, Kennzahlen, Quelle je Zahl (z. B. „aus Tabelle
  Messwerte“), Filter, später Live-Daten aus den Irrgang-Apps (Prüfungen, Aufträge, Material).

## 5. Whiteboard

- **Aufbau:** eine unendliche Fläche mit Seiten (Pages, auch verschachtelt).
- **Elemente:**
  - Klebezettel, Text (5 Größen), Abschnitte (Rahmen mit Titel)
  - Formen: Rechteck, abgerundet, Ellipse, Raute, Pille, Sechseck, Datenbank, Dokument, Wolke, Person …
  - Pfeile, die an Elementen hängen, mit Beschriftung, gestrichelt oder mit Kreis-Enden
  - Tabellen mit Zellfarben und Heatmap
  - Freihand (Stift, Marker, Pinsel, Radierer)
  - Bilder und Videos, Sticker
  - **eingebettete kleine Mini-Apps** (Rechner, Abstimmung)
  - Link-Karten zu anderen Dokumenten
- **Zusammenarbeit:**
  - Cursor der anderen sehen
  - „Folgen“ und „Folge mir“ (präsentieren)
  - gemeinsamer Timer
  - Abstimmen mit dem eigenen Gesicht als Sticker
  - Kommentare
  - `/` für eine Chat-Blase
- **Bedienung:**
  - Gruppieren, Sperren, „Aufräumen“ (Tidy up)
  - Bild zuschneiden
  - Suchen
  - „Board einpassen“
  - Link direkt zu einem Element
  - Export als PNG
  - „Umwandeln in“ (Folien, Dokument)
- **Claude zeichnet** Skizzen und Bilder in einem wählbaren, festpinnbaren Stil. Bildschirm-Skizzen (Wireframes)
  entstehen aus HTML.
- **Gestaltungsregeln, die Claude befolgt:**
  - zuerst die Form der Idee finden (Zeitstrahl, Ablauf, Matrix, Baum, Karte) statt Text in Kästchen
  - Titel und Kurzfassung oben
  - höchstens vier Farben mit fester Bedeutung
  - Zeit als Strecke
  - offene Fragen mit grau vorausgefülltem Vorschlag direkt auf der Tafel
- **Für Elio:** Elios Whiteboard ist der Zeichnen-Editor der Baustellen-Notizen. Elio kann bisher Zettel, Text und
  Pfeile anlegen. Es fehlen: Formen-Auswahl, Abschnitte, Tabellen, Seiten, Gruppieren, Sperren, Kommentare,
  der Arbeitsrahmen beim Bauen, „Aufräumen“.

## 6. Reihenfolge für Elio (Vorschlag – Max entscheidet)

1. **Gemeinsamer Unterbau für alle Werkzeuge:**
   - Markierung mitschicken
   - gezielte Änderungen mit Stand und Versionsnummer
   - „Markieren und Elio fragen“ und Kommentare an Elio
   - Versionsverlauf

   Das ist der Kern von „mitten drin ändern“ und „Kommentare an Elio“ (offene Punkte 1 und 2 in `docs/elio.md`).
   Ins Modul-Schema passt das als neue Felder je Modul, z. B. `auswahl()`, `elio.aendern(x, ops)`, `elio.lesen(x, seit)`.
2. **Tabelle – für Max am wichtigsten.** Sie muss wirklich funktionieren und auf Excel aufbauen (Abschnitt
   „Excel-Verträglichkeit“): Datenmodell wie Excel, Import und Export mit allem, Bericht „Was in Excel anders ist“,
   mehr Funktionen. Danach Drop-down-Pillen (Status), Statusleiste, Rechtsklick mit „Elio fragen“, Fixieren,
   Sortieren und Filtern, bedingte Formatierung, Karte „Fehler beheben“.
3. **Dokument:** Markier-Leiste („Elio fragen“, Kommentar, Reaktion), Chips (Datum, Status, Person),
   Aufgabenlisten, Reiter, `@Elio` in der Zeile.
4. **Data:** zuerst die Form **Dashboard** (mehrere Karten, Kennzahlen mit Quelle, Filter), dann **Visuelle
   Analyse**. Scrollytelling und Kurzfilm erst, wenn jemand sie braucht. Welche Formen, bespricht Max noch.
5. **Bildansicht:** Format, Zoom-Menü, „Als Bild kopieren“, Herunterladen im echten Format (Abschnitt 7).
6. **Whiteboard – später.** Max will das Notiz-Werkzeug vom iPad und das Whiteboard zu einem zusammenführen und die
   Bedienung auf Handy und iPad extra ansehen. Bis dahin nichts umbauen.

## 7. Menüs und Knöpfe (Screenshots 11.12.2026)

### Für alle Werkzeuge gleich

- **Kopfzeile:** Haus-Symbol (zur Startseite), Titel (anklicken = direkt umbenennen) und `⋯` mit diesen Einträgen:
  - Exportieren, In Desktop-App öffnen
  - Anpinnen, Details bearbeiten, Duplizieren
  - Untere Symbolleiste ausblenden (Strg+Alt+H), Kopfzeile ausblenden
  - Aktualisieren, Details, Feedback
  - Löschen in Rot, unten

  Rechts in der Kopfzeile: Profilbilder der Anwesenden, Kommentare (mit „Alle Kommentare anzeigen“), Chat mit Claude,
  Teilen (privat oder freigegeben) und Exportieren. → `alle_optionen_menü.jpg`
- **Werkzeugleiste als schwebende Pille unten in der Mitte**, wie Elio sie schon hat. Rechts darin steht immer
  **„Claude fragen“**. Ein Klick schaltet einen **Claude-Zeiger** an: Man zeigt auf eine Stelle und fragt genau dazu.
  → `tabelle_claude_zeiger.jpg`
- **Jedes Fachmenü beginnt mit einem Eingabefeld für Claude**, zum Beispiel „Claude um eine Regel bitten“ oder „Claude
  bitten, ein Diagramm zu erstellen“. Erst darunter kommen die festen Einträge. Das ist das wichtigste Muster für Elio:
  KI direkt im Menü, nicht nur im Chat.
- Menüs: dunkle, gefüllte Fläche, Symbol links, Tastenkürzel rechts in Grau, Untermenüs mit `›`, Trennlinien
  zwischen Gruppen. Das aktive Element trägt ein Häkchen (bei Irrgang stattdessen eine Tonfläche, siehe `STIL.md`).
- **Zoom** unten rechts (Dokument, Tabelle) bzw. oben rechts (Whiteboard).

### Tabelle

Bilder: `tabelle_start.jpg` und die übrigen `tabelle_*.jpg`.

- **Oben:** Zellbezug (`A1 ˅`), `fx`, Eingabezeile „Wert eingeben, = für eine Formel oder @ zum Einfügen einer
  Person …“, rechts **Verlauf** (Uhr-Symbol).
- **Pille unten:**
  - **F** / **K** / **U**, daneben ˅ für weitere Schriftauszeichnung
  - Ausrichten ˅
  - **Textfarbe**, **Füllfarbe**
  - **Rahmen**, **Bedingte Formatierung**, **Diagramm**
  - **123 ˅** (Format)
  - **⋯**
  - Claude
- **Ausrichten:** Links, Zentriert, Rechtsbündig, Automatisch (je nach Zellinhalt); Oben, Mittig, Unten;
  Schriftgröße; Textumbruch (Überlaufen, Umbrechen …).
- **Füllfarbe:** Reiter „Farben“ und „Eigene“, „Keine“, eine Graureihe und 5 Helligkeitsstufen je 8 Farbtöne.
- **Rahmen:** Gitternetzlinien an/aus, Farbe ›, Linienstärke ›, 10 Rahmen-Arten als Symbole.
- **Bedingte Formatierung:** Feld „Claude um eine Regel bitten“, Hervorhebungsregel, Farbskalenregel, Regeln anzeigen.
- **Diagramm:** Feld „Claude bitten, ein Diagramm zu erstellen“, Balken, Linie, Weitere Typen ›, Schnelldiagramm.
- **123 (Format):** Suchfeld „Typ oder Format suchen oder beschreiben“, dann:
  - Zelltypen: **Kontrollkästchen, Drop-down, Person**
  - Automatisch, Nur Text
  - Zahl ›, Prozent ›, Währung ›, Datum und Uhrzeit ›
  - Benutzerdefiniertes Format
  - Tabelleneinstellungen: Gebietsschema (Deutsch), Zeitzone
- **⋯:** Zeilen einfügen ›, Spalten einfügen ›, Weitere Aktionen (wie Rechtsklick).
- **Rechtsklick / Weitere Aktionen:**
  - Kommentieren (Strg+Alt+M)
  - Ausschneiden, Kopieren, Einfügen
  - Zeilen oder Spalten einfügen ›, Entfernen ›, Zeilen oder Spalten löschen ›
  - Sortieren ›, Filter, Fixieren ›
  - Zellen schützen
  - Formatierung ›, Benannte Bereiche ›
  - Verlauf anzeigen
- **Unten links:**
  - `+`: CSV importieren, Leeres Tabellenblatt
  - Liste aller Blätter
  - Blatt-Reiter „Sheet1 ˅“: Umbenennen, Duplizieren, Link kopieren, Schützen, Ausblenden, Löschen (rot)
- **Unten rechts:** Zoom.

#### Tabelle mit Inhalt (Test mit Stromkreisliste, danach wieder gelöscht)

- **Tabellen werden erkannt.** Eine Kopfzeile bekommt ein Band. Links in Zeile 1 steht ein Griff `⠿`, mit dem man die
  ganze Tabelle markiert. Rechts neben der Kopfzeile sitzt der Filterknopf, nur für mich. → `tabelle_gefüllt.jpg`
- **Drop-down als farbige Pillen** in der Zelle, z. B. Offen grau, Geprüft grün, Mangel rot. Ein Klick zeigt alle
  Optionen, je Option `⋯` (umbenennen, Farbe), „Option hinzufügen“, „Optionen bearbeiten“, „Vorlagen ›“.
  Die Werkzeugleiste zeigt dann statt „123“ das Drop-down-Symbol. → `tabelle_dropdown.jpg`
- **Bereich markieren:** Der Zellbezug oben zeigt `D2:D5`, unten rechts erscheint eine **Statusleiste** „Summe 750,4 ˅“.
  Ihr Menü: Summe, Durchschnitt, Min, Max, Anzahl. → `tabelle_bereich_markiert.jpg`, `tabelle_statusleiste.jpg`
- **Rechtsklick auf Zelle oder Spaltenkopf** (vollständig):
  - Kommentieren, **Claude fragen**
  - Ausschneiden, Kopieren, Einfügen
  - Zeilen oder Spalten einfügen ›, **Diagramm erstellen**, **Pivot-Tabelle**, **Link hinzufügen** (Strg+K)
  - Entfernen ›, Zeilen oder Spalten löschen ›
  - Sortieren ›, Filter ›, Fixieren ›
  - Zellen schützen
  - **Zelltyp ›** (Automatisch), Formatierung ›, Bedingte Formatierung, Benannte Bereiche ›
  - Verlauf anzeigen

  → `tabelle_rechtsklick_spalte.jpg`
- **Diagramm mit Markierung:** Oben das Feld „Claude bitten, ein Diagramm zu erstellen“. Darunter „Vorschläge“, passend
  zu den Daten (Balken, Linie, Kreis), dann „Weitere Typen ›“ (Fläche, horizontale Balken) und „Schnelldiagramm“.
  → `tabelle_diagramm_typen.jpg`
- Formeln: `=SUMME(D2:D5)` rechnet und zeigt das Ergebnis mit deutschem Komma (750,4). Das Gebietsschema steht auf
  Deutsch. Eine Funktionsliste beim Tippen von `=SU` erschien nicht sofort.

#### Was das für Elios Tabelle heißt (Lücken, nach Wichtigkeit für Irrgang)

1. **Zelltyp Drop-down mit farbigen Pillen** (Status: Offen / Geprüft / Mangel), dazu Kontrollkästchen und Person.
2. **Statusleiste bei Markierung** (Summe, Durchschnitt, Min, Max, Anzahl): wenig Aufwand, großer Nutzen bei Messwerten.
3. **Rechtsklick-Menü** an Zelle, Zeile und Spalte mit „Elio fragen“ ganz oben. Elio hat bisher keins.
4. **Tabellen erkennen:** Kopfband, Griff, Filter und Sortieren nur für mich.
5. **Fixieren** von Kopfzeile und erster Spalte.
6. **Mehrere Blätter** mit Reiter unten und Blatt-Menü, CSV-Import über `+`.
7. **Bedingte Formatierung** mit Eingabefeld „Elio um eine Regel bitten“, z. B. „Riso unter 1 MΩ rot“.
8. **Diagramm-Vorschläge** passend zur Markierung, mit Feld für Elio.
9. Zellen schützen, benannte Bereiche, Pivot, Verlauf: später.

### Dokument

Bilder: `dokument_start.jpg` und die übrigen `dokument_*.jpg`.

- **Leere Seite:** großer Platzhalter „Titel“, darunter „Mit dem Schreiben beginnen“.
- **Oben links:** Gliederungsknopf, daraus wird **„Tab 1 ˅“**, ein Menü mit allen Reitern und „Neuer Tab …“.
- **Oben rechts:** **„Bearbeiten ˅“** mit zwei Modi: *Bearbeiten* (Text direkt ändern) und *Vorschlagen* (Änderungen
  werden zu Vorschlägen).
- **Pille unten:**
  - Tabelle
  - Medien ˅: Bild …, Video …
  - Listen ˅: Aufzählung, Nummeriert, Checkliste, Aufklappbare Liste, je mit Tastenkürzel
  - `+ ˅` Einfügen: Zitat, Codeblock, Trennlinie, Inhaltsverzeichnis, **Drop-down**, **Datum**, Fußnote
  - `⋯`: Wörter und Zeichen in diesem Tab, Schriftarten (Serif …)
  - **Claude fragen**
- **Unten rechts:** Zoom.
- **Menü beim Markieren von Text** (aus dem Quellcode gelesen, im Test-Browser nicht klickbar):
  - **Mit Maus (PC/Laptop):** eine kleine schwebende Leiste über der Markierung, in dieser Reihenfolge:
    **„Claude fragen“** (als Text), dann Symbole **Kommentar** und **Reaktion (Smiley+)**. Die Symbole zeigen ihren Namen
    als Tooltip. Pfeiltasten wandern durch die Knöpfe, Escape schließt.
  - Ist die Markierung eine Zahl aus Daten, steht vorne zusätzlich **„Daten ansehen“** (Tabellensymbol).
  - **Mit Finger (iPad/Handy):** statt der Leiste ein kleines Menü unter der Markierung mit denselben Punkten
    untereinander.
  - **Fett, Kursiv, Link usw. sind nicht darin** – Formatieren läuft über die Pille unten und Tastenkürzel.
    Die Leiste ist also nur für „etwas mit diesem Stück tun“: fragen, kommentieren, reagieren.
  - „Claude fragen“ öffnet die Inline-Karte (siehe unten) mit dem markierten Text als Bezug.
- **Inline-Frage an Claude** (aus dem Quellcode des Dokuments gelesen, nicht gesehen):
  - Wo der Cursor steht, öffnet sich eine kleine Karte mit dem Feld „Sag Claude, was es schreiben oder ändern soll“,
    in einer leeren Zeile „… was es hier schreiben soll“.
  - Die Karte hat ein Mikrofon zum Diktieren und zeigt beim Schreiben ein Arbeitszeichen.
  - Escape schließt sie, Tippen außerhalb ebenso.
  - Wer sie ungenutzt schließt, wird einmal gefragt, warum. Antworten als Chips: „Von Hand schneller“, „Nicht sicher,
    was es tut“, „Nur geschaut“, „Nutzung sparen“, „Anderes“.
- **Kommentare:**
  - Markierte Wörter erscheinen gelb hinterlegt, und rechts am Absatz steht ein Zähler (Sprechblase und Anzahl).
  - In der Kopfzeile öffnet „Alle Kommentare anzeigen“ eine Leiste. Ihr Kopf hat einen Filter, `⋯` mit
    „Kommentare ausblenden“ (Alt+Umschalt+C) und ein Schließen-X.
  - Jeder Kommentar zeigt das zitierte Stück Text, Autor, Uhrzeit, Reaktion (Emoji), `⋯` und Erledigt (Haken).
  - Unter jedem Kommentar steht das Antwortfeld **„Claude um Bearbeitung bitten“**. Eine Antwort im Faden geht also
    direkt als Auftrag an Claude.

  Bilder: `dokument_kommentar.jpg`, `dokument_kommentare_menü.jpg`.

### Whiteboard

Bilder: `whiteboard_start.jpg` und die übrigen `whiteboard_*.jpg`.

- **Leere Tafel:** Beispielzettel und darunter der Tipp „Bitte Claude, Ideen zu sammeln“.
- **Oben links:** „Page 1 ˅“ mit allen Seiten und „Neue Seite“.
- **Oben rechts:** Timer (gemeinsamer Countdown) und Zoom ˅. Im Zoom-Menü:
  - Zoom − / +, Board einpassen, 100 %
  - Zoom-Kürzel vergrößern alles, Timer-Signalton
  - Rückgängig, Wiederholen
  - Suchen, Tastenkombinationen
- **Pille unten:**
  - Auswahl, Hand
  - Text, Klebezettel, Stift
  - Form ˅ (16 Formen: Rechteck, Kreis, Pille, Raute, Sechseck, Parallelogramm, Datenbank, Dokument, Sprechblase,
    Wolke, Person, Pfeil, Raster, Tabelle …)
  - Medien ˅ (Bild, Video)
  - Sticker
  - **Claude fragen**
- **Sticker:** Suchfeld „Sticker suchen/erstellen“, eigenes Gesicht zum Abstimmen, +1, Daumen, Herz, Warnung, Haken,
  Flagge, Pokal, Uhr …
- **Rechtsklick auf freie Fläche:**
  - Kommentieren, Bereich kommentieren …
  - Einfügen, Alles auswählen
  - Board einpassen, Ansicht hier zentrieren
  - Für alle am Raster ausrichten
  - Cursor anderer Personen anzeigen

### Bildansicht (Bild als Reiter im Seitenbereich)

Bilder: `bild_start.jpg`, `bild_zoom.jpg`, `bild_kopieren.jpg`, `bild_200.jpg`, `bild_plus.jpg`.
Getestet mit einem PNG, das Claude in den Chat geschickt hat; angetippt öffnet es sich als Reiter.

- **Reiter oben:** Bildsymbol und Dateiname („Bildtest.png“), X zum Schließen, daneben `+` und rechts der Knopf zum
  Ein-/Ausklappen des Seitenbereichs.
- **Leiste unter den Reitern:**
  - **links das Format** in Grau: „PNG“ (bei Fotos entsprechend „JPG“)
  - **rechts der Zoom** „100 % ˅“. Menü: Vergrößern (Strg++), Verkleinern (Strg+−, ausgegraut, wenn kleiner nicht
    geht), Trennlinie, **An Ansicht anpassen** (Strg+0, Standard), 150 %, 200 %, 400 %, 800 %.
  - **„In Drive öffnen“** als Google-Drive-Symbol
  - **geteilter Knopf „Als PNG herunterladen | ˅“**: links lädt herunter, der Pfeil öffnet **„Als Bild kopieren“**
    (in die Zwischenablage).
- **Bildfläche:** dunkler Grund, Bild mittig mit Rand, passt sich ein. Ab 200 % wird vergrößert und man scrollt in
  beide Richtungen (Bildlaufleisten), Ziehen mit der Maus verschiebt nicht.
- **`+` neben dem Reiter:** Menü mit drei Gruppen: „Verwandte Artefakte“ (die im Chat benutzten Dokumente, Tabellen,
  Daten), „Ausgaben“ (alle Bilder und Dateien aus dem Chat) und „Neu“ (Dokumente, Folien, Design, Tabelle, Daten,
  Whiteboard), jeweils mit farbigem Symbol.
- **Elio heute:** Ein Bild im Seitenbereich hat nur Titel und einen Herunterladen-Knopf (immer als `.jpg`), groß
  ansehen geht über ein eigenes Vollbild (`elioBildVoll`). Es fehlen: Formatanzeige, Zoom-Menü mit Tastenkürzeln,
  „Als Bild kopieren“, Herunterladen im echten Format, das `+`-Menü mit verwandten Ausgaben.

### Data (Dashboard)

Bild: `data_start.jpg`

- Leer zeigt es nur „Nothing here yet“ und unten die Pille mit **„Claude fragen“**. Ein Dashboard entsteht
  ausschließlich über Claude. Eigene Werkzeuge zum Bauen gibt es nicht.
- **Gefüllt** (Testinhalt: zwei Kennzahlen und ein Balkendiagramm, `data_gefüllt.jpg`):
  - **Leiste über der Seite:** links „Gerade aktualisiert“ (wie frisch die Daten sind), rechts drei Knöpfe:
    Eigenschaften, Verlauf und Quellen (mit der Anzahl der Quellen).
  - **Zahlen sind gestrichelt unterstrichen**, wenn die Quellen offen sind. Antippen zeigt die Herkunft.
  - **Quellen** (unten aufklappend): „Dateien“ mit Stand („jetzt“), „Berechnungen“ mit Ergebnis (Prüfungen gesamt 86).
    → `data_quellen.jpg`
  - **Verlauf:** Auto-Veröffentlichen an/aus, Versionen werden automatisch gespeichert. → `data_verlauf.jpg`
  - **Eigenschaften:** Designsystem (Standard-Look), Stil mit Diagrammfarben, Seitenfarbe und Schriftart.
    → `data_eigenschaften.jpg`
  - **Pille unten:** Auswahl, Stift, Claude fragen. Der Stift fragt beim ersten Mal „Claude bitten, dieses Artefakt
    bearbeitbar zu machen?“. Erst danach kann man selbst etwas ändern. → `data_stift.jpg`

## Offen

- Das Menü beim Markieren von Text im Dokument ist nur aus dem Quellcode beschrieben, nicht als Bild.
- Data: mit Max besprechen, welche der vier Formen Elio braucht.
- Whiteboard: Bedienung auf Handy und iPad später extra ansehen.
